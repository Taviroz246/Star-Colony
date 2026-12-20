// ================= STAR COLONY 3.5: Living Worlds, part 2 (Stage 4): cross-planet effects, neighbour bonuses =================
// Cross-planet effects are bonuses only, delivered by Orbital Relay (js/worlds.js) into a building on another world:
//   Lunar Quartz (Luna)    -> Research Labs anywhere: +25% (the usual feed)
//   Bio-Spores (Gaia)      -> Mars Hydro Farms: "fix the soil": no -40% Mars penalty, plus the +25% feed
//   Cryo Ice (Europa)      -> Io Magma Taps: cooled, +50% (mining and energy)
//   Cloud Sulfur (Venus)   -> Titan Fusion Reactors: +50% (instead of the usual +25%)
//   Graviton Ore (Ceres)   -> Cargo Ports anywhere: +25% shipping; while any is fed, colony ships cost 25% less
// Neighbour bonuses: the 4 tiles beside a building (not diagonals), at most +30% per building. While placing, every
// free tile shows what that spot adds (+% for the building and the neighbours it helps); on PC, lines to them.
// Buildings carry two transient multipliers: g._xm (cross-planet) and g._adj (neighbours), used in js/engine.js
// (production, housing, energy), js/v35.js (mining) and js/v31.js (the breakdowns).
const XFX=[
 {t:'lab',k:'lq',on:pi=>pi!==0,gain:'+25% research',ok:'Fed with Lunar Quartz from Luna'},
 {t:'farm',k:'bio',on:pi=>pi===1,gain:'no −40%, +25% food',ok:'Soil fixed with Bio-Spores from Gaia',xm:()=>1/PLANETS[1].mod.farm},
 {t:'magx',k:'ice',on:pi=>pi===3,gain:'+50%',ok:'Cooled with Cryo Ice from Europa',xm:()=>1.5},
 {t:'reactor',k:'sulf',on:pi=>pi===4,gain:'+50% energy',ok:'Boosted by Cloud Sulfur from Venus',xm:()=>1.25},
 {t:'cargo',k:'grav',on:pi=>pi!==6,gain:'+25% shipping, colony ships −25%',ok:'Graviton Ore from Ceres'}];
const xfxOf=(t,pi)=>XFX.find(x=>x.t===t&&x.on(pi));
const fromPl=k=>PLANETS.findIndex(p=>p.u===k);
const xActive=(g,pi)=>{const x=xfxOf(g.t,pi);return x&&g._fed&&g.fk===x.k?x:null};
const gravFed=()=>{let f=false;each(g=>{if(g.t==='cargo'&&g._fed&&g.fk==='grav')f=true});return f};
// colony ships (js/ui.js showColonize)
function shipCost(p){if(!gravFed())return p.cost;const o={};for(const k in p.cost)o[k]=Math.ceil(p.cost[k]*.75);return o}

// ---------- neighbour bonuses ----------
const HOMES=new Set(['hab','arc','spire','ring']),MINERS=new Set(Object.keys(B).filter(t=>B[t].mine));
const ADJ=[
 {a:t=>t==='farm',n:t=>t==='oxy',b:.1,l:'O2 Generator'},
 {a:t=>t==='oxy',n:t=>t==='farm',b:.1,l:'Hydro Farm'},
 {a:t=>t==='lab',n:t=>t==='uni'||t==='qins',b:.2,l:'Star Academy or Quantum Institute'},
 {a:t=>HOMES.has(t),n:t=>t==='park',b:.1,l:'Bio Dome Park'},
 {a:t=>MINERS.has(t),n:t=>t==='store',b:.2,l:'Storage'},
 {a:t=>t==='stall',n:t=>HOMES.has(t),b:.2,l:'homes'},
 {a:t=>t==='factory',n:t=>t==='mine'||t==='drill',b:.15,l:'Asteroid Mine or Core Drill'}];
const ADJ_MAX=.3;
const n4=(pi,i)=>{const[x,y]=tileXY(i),n=S.pl[pi].size,L=[];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<n&&Y<n)L.push(Y*MW+X)}return L};
// the bonus a building of type t gets at tile i: {b, L: labels, from: tiles}
function adjOf(pi,i,t){const G=S.pl[pi].grid,R={b:0,L:[],from:[]};
 for(const r of ADJ){if(!r.a(t))continue;const hit=n4(pi,i).filter(j=>G[j]&&!G[j].ruin&&r.n(G[j].t));if(hit.length){R.b+=r.b;R.L.push(`${r.l} +${Math.round(r.b*100)}%`);R.from.push(...hit)}}
 R.b=Math.min(ADJ_MAX,R.b);return R}
const hasAdj=t=>ADJ.some(r=>r.a(t)||r.n(t));
// what a new building of type t at tile i adds, in percentage points: its own bonus + what it gives its neighbours
function adjGain(pi,i,t){const G=S.pl[pi].grid;if(G[i])return null;const own=adjOf(pi,i,t);let give=0;const to=[];
 const before=n4(pi,i).map(j=>G[j]&&!G[j].ruin?adjOf(pi,j,G[j].t).b:0);G[i]={t,l:1,dis:0};
 n4(pi,i).forEach((j,k)=>{if(!G[j]||G[j].ruin||G[j]===G[i])return;const d=adjOf(pi,j,G[j].t).b-before[k];if(d>1e-9){give+=d;to.push(j)}});G[i]=null;
 return{pts:Math.round((own.b+give)*100),from:[...new Set([...own.from,...to])]}}

// ---------- every tick: the multipliers ----------
const _mineTick45=mineTick;
mineTick=function(dt,w,r){each((g,pi,i)=>{const a=adjOf(pi,i,g.t);g._adj=1+a.b;g._adjB=a.b;g._adjL=a.L;const x=xActive(g,pi);g._xm=x&&x.xm?x.xm():1});
 _mineTick45(dt,w,r)};

// ---------- placing: "+%" on every free tile that helps, lines on the hovered tile (PC) ----------
let adjCache={k:'',at:-1,L:[]};
const _drawV45=drawV35;
drawV35=function(pi){_drawV45(pi);if(!sel||!B[sel]||!hasAdj(sel)||moving!==null||layoutMode||beamMode)return;const p=S.pl[pi],key=sel+':'+pi;
 if(adjCache.k!==key||wt-adjCache.at>.4){const L=[];for(let y=0;y<p.size;y++)for(let x=0;x<p.size;x++){const i=y*MW+x;if(p.grid[i]||isVent(pi,i)||(!!B[sel].dep!==isDepo(pi,x,y)))continue;const g=adjGain(pi,i,sel);if(g&&g.pts>0)L.push([i,g])}adjCache={k:key,at:wt,L}}
 wx.save();wx.font='bold 7px ui-monospace,Menlo,Consolas,monospace';wx.textAlign='center';wx.textBaseline='middle';
 for(const[i,g]of adjCache.L){const[x,y]=tileXY(i),X=x*TS+TS/2,Y=TOP+y*TS+TS-7,t='+'+g.pts+'%',w=wx.measureText(t).width;
  wx.fillStyle='rgba(6,40,24,.88)';wx.fillRect(Math.round(X-w/2-3),Y-5,Math.ceil(w)+6,10);wx.fillStyle='#7dffb0';wx.fillText(t,Math.round(X),Y+.5)}
 wx.restore();
 const h=typeof hoverTile!=='undefined'?hoverTile:null,hit=h!==null&&adjCache.L.find(([i])=>i===h);
 if(hit){const[hx,hy]=tileXY(h),a=.55+.3*Math.sin(wt*6);wx.globalAlpha=a;for(const j of hit[1].from){const[x,y]=tileXY(j);line2(hx*TS+TS/2,TOP+hy*TS+TS/2,x*TS+TS/2,TOP+y*TS+TS/2)}wx.globalAlpha=1}};
function line2(x0,y0,x1,y1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/2;for(let k=0;k<=n;k++){const x=x0+(x1-x0)*k/n,y=y0+(y1-y0)*k/n;R_(Math.round(x)-1,Math.round(y)-1,2,2,'#7dffb0')}}

// ---------- the building window and card ----------
const _openTile45=openTile;
openTile=function(i){_openTile45(i);const g=P().grid[i];if(!g)return;const mv=$('tMove');if(!mv)return;const pi=S.cur,x=xfxOf(g.t,pi);let h='';
 if(g._adjL&&g._adjL.length)h+=`<div class="xfx on">${ic('star')}<span><b>Neighbour bonus +${Math.round((g._adjB||0)*100)}%</b><br>${g._adjL.join(' · ')}</span></div>`;
 if(x){const on=xActive(g,pi),fp=fromPl(x.k),orbI=P().grid.findIndex(q=>q&&q.t==='orb');
  h+=on?`<div class="xfx on">${ic(x.k)}<span><b>${x.ok} ✓</b><br>${x.gain}</span></div>`
   :`<div class="xfx">${ic(x.k)}<span><b>Bring ${RN[x.k]} from ${PLANETS[fp].n}: ${x.gain}</b><br>${S.stage<B.orb.st?`Orbital Relays arrive at ${STAGES[B.orb.st].n}.`:'Send it here with an Orbital Relay, then beam it into this building.'}</span>${S.stage>=B.orb.st?(orbI>=0?`<button class="btn" id="xOrb">Open the relay</button>`:`<button class="btn g" data-pfix="orb">${img('orb')}Build one</button>`):''}</div>`}
 if(!h)return;mv.closest('.row2').insertAdjacentHTML('beforebegin',h);if(typeof probBind==='function')probBind();
 const xo=$('xOrb');if(xo)xo.onclick=()=>{const j=P().grid.findIndex(q=>q&&q.t==='orb');if(j>=0)openTile(j)}};
const _bcardNotes45=bcardNotes;
bcardNotes=function(t){const L=_bcardNotes45(t),pi=S.cur;
 for(const r of ADJ){if(r.a(t))L.push(`${ic('star')}Next to ${r.l}: +${Math.round(r.b*100)}%`)}
 const giv=ADJ.filter(r=>r.n(t)&&!r.a(t)).map(r=>Object.keys(B).find(q=>r.a(q))).filter(Boolean);if(giv.length)L.push(`${ic('star')}Helps neighbouring ${[...new Set(giv)].map(q=>B[q].n).join(', ')}`);
 const x=xfxOf(t,pi);if(x)L.push(`${ic(x.k)}${RN[x.k]} from ${PLANETS[fromPl(x.k)].n} by Orbital Relay: ${x.gain}`);
 return L};

// ---------- colony ships: shown with the Graviton discount ----------
const _showColonize45=showColonize;
showColonize=function(i){_showColonize45(i);if(!gravFed()||S.pl[i].col)return;const h=document.querySelector('#mbox .stats');if(h)h.insertAdjacentHTML('afterend',`<p class="pos" style="font-size:12.5px">${ic('grav')} Graviton Ore in a Cargo Port: 25% off</p>`)};

// ---------- guide ----------
TUTS.adjacency={n:'Neighbour bonuses',when:()=>!!sel&&B[sel]&&hasAdj(sel)&&adjCache.L.length>0&&countOn(S.cur)>=6,steps:[
 {text:'Neighbours help each other! The green <b>+%</b> labels show how much a spot adds, for this building and the ones it helps (up to +30% each).',at:()=>null,btn:'Got it'}]};
window.__SC.links={XFX,ADJ,adjOf,adjGain,xActive,gravFed,shipCost};
