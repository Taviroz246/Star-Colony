// ================= STAR COLONY 3.5: problems shown on the buildings (Stage 2, part 2B) =================
// One visual language for every problem: every affected building dims or slows down, and a small bobbing pixel badge
// marks the 3 most recently built affected buildings per problem type and planet (the newest gets a bigger, glowing
// one). Tapping a badge, or opening any affected building, explains it with a one-tap fix.
//   en    energy short: buildings that use energy dim, lights off, animations slow
//   jobs  not enough workers: buildings with jobs run slower
//   food / ox  colonists starving or suffocating: shown on homes, colonists walk slowly
//   house housing full: shown on homes
//   cry   crystals stuck: Extractor full or deposit empty, Storage full, Relay/Splitter can't pass on
// While a building is being placed, a hint shows what it will do (energy, jobs, housing) before it is built.

// ---------- what is wrong, per building (every tick) ----------
const PROB_ORDER=['ruin','dmg','en','upk','full','jobs','food','ox','cry','house'];
const BADGES=3;                                  // badges per problem type and planet (the newest ones)
let probN={},probNewest={};                     // how many buildings have each problem; 'planet:problem' -> newest id
function probScan(){const c=S._c||calc(),short=c.enC-c.enP>1e-6,noWork=c.jobs>S.pop+.5,houseFull=c.cap>0&&S.pop>=c.cap*.98;
 const food=S.fo<=0,ox=S.ox<=0,by={};probN={};probNewest={};
 each((g,pi,i)=>{const d=B[g.t];let p=null;
  if(g.ruin)p='ruin';else if(g.dmg)p='dmg';
  else if(g.dis<=0){
   if(short&&d.en<0)p='en';
   else if(S._broke&&typeof upkeepOf==='function'&&upkeepOf(g,pi)>0)p='upk';
   else if(noWork&&d.jobs)p='jobs';
   else if(d.cap&&(food||ox))p=food?'food':'ox';
   else if(g._idle&&(isMiner(g)||isStore(g)||isHub(g)||g.t==='refin'||g.t==='fab'||g.t==='orb'))p='cry';
   else if(typeof fullOf==='function'&&fullOf(g,pi))p='full';
   else if(d.cap&&houseFull)p='house'}
  g._prob=p;g._dim=p==='en';g._badge=false;
  if(p){probN[p]=(probN[p]||0)+1;(by[pi+':'+p]=by[pi+':'+p]||[]).push(g)}});
 for(const k in by){const L=by[k].sort((a,b)=>b.id-a.id).slice(0,/:(dmg|ruin)$/.test(k)?999:BADGES);L.forEach(g=>g._badge=true);probNewest[k]=L[0].id}}
const _mineTick37=mineTick;
mineTick=function(dt,w,r){_mineTick37(dt,w,r);probScan()};

// ---------- the badges (world px) ----------
// 7x7 glyphs, one per problem: '#' = the problem colour, '+' = light
const GLY={en:['...##..','..##...','.#####.','...##..','..##...','.#.....','.......'],
 jobs:['..###..','.#+++#.','#######','..#.#..','..###..','.#...#.','.#...#.'],
 food:['...#...','..#....','.###+#.','#####+#','#######','.#####.','..###..'],
 ox:['.......','.##....','#++#.#.','#..##+#','.##.##.','....#..','.......'],
 house:['...#...','..###..','.#####.','#######','.##.##.','.##.##.','.#####.'],
 cry:['...#...','..#+#..','.#++##.','.#+###.','.#####.','..###..','...#...']};
const PCOL={en:['#F87171','#fde047'],jobs:['#fb923c','#fed7aa'],food:['#F87171','#fecaca'],ox:['#38BDF8','#e0f2fe'],house:['#60a5fa','#dbeafe'],cry:['#F59E0B','#fef3c7']};
let probHits=[];                                 // where the badges were drawn: [world x, y, radius, building id]
function drawBadge(x,y,p,big){const G=GLY[p],[c,l]=PCOL[p],k=big?2:1,gw=G[0].length,gh=G.length,s=(Math.max(gw,gh)+2)*k,X=Math.round(x-s/2),Y=Math.round(y-s),ox=Math.floor((Math.max(gw,gh)-gw)/2)*k,oy=Math.floor((Math.max(gw,gh)-gh)/2)*k;   // glyphs 7x7, or taller (the wrench)
 if(big){wx.globalAlpha=.35+.25*Math.sin(wt*6);R_(X-3,Y-3,s+6,s+6,c);wx.globalAlpha=1}
 R_(X,Y,s,s,C32.o);R_(X+k,Y+k,s-2*k,s-2*k,'#0B101B');if(gw<=7)R_(X+k,Y+k,s-2*k,k,c);else{R_(X,Y,s,k,c);R_(X,Y+s-k,s,k,c);R_(X,Y,k,s,c);R_(X+s-k,Y,k,s,c)}   // the wrench gets a coloured frame: a top stripe over it read as a "7"
 for(let j=0;j<gh;j++)for(let q=0;q<gw;q++){const ch=G[j][q];if(ch!=='.')R_(X+k+ox+q*k,Y+k+oy+j*k,k,k,ch==='+'?l:c)}
 R_(X+s/2-k,Y+s,2*k,k,C32.o)}
const _drawV37=drawV35;
drawV35=function(pi){_drawV37(pi);probHits=[];
 for(const id in IX){const e=IX[id];if(e.pi!==pi||!e.g._badge)continue;const g=e.g,[x,y]=tileXY(e.i),sp=SPR[g.t],dy=TOP+y*TS+TS-sp.height,big=probNewest[pi+':'+g._prob]===g.id;
  const s=(big?2:1)*(GLY[g._prob]?Math.max(GLY[g._prob][0].length,GLY[g._prob].length)+2:9),X0=x*TS+TS-s-4,Y0=TOP+y*TS+5+Math.round(Math.sin(wt*3+g.id)*1.5);drawBadge(X0+s/2,Y0+s,g._prob,big);probHits.push([X0+s/2,Y0+s/2,big?11:7,g.id])}
 placeLabel()};
// a darker copy of each sprite, laid over buildings without power
const DIM={};
function dimOf(t){if(DIM[t])return DIM[t];const s=SPR[t],c=document.createElement('canvas');c.width=s.width;c.height=s.height;const x=c.getContext('2d');
 x.drawImage(s,0,0);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(4,8,22,.5)';x.fillRect(0,0,c.width,c.height);return DIM[t]=c}

// ---------- explanations and fixes ----------
// the buildings that would fix a problem on this planet, best first (unlocked, allowed here)
function fixers(kind,pi){const ok=t=>{const d=B[t];return d&&d.st<=S.stage&&(!d.pl||d.pl===PLANETS[pi].id)&&!(d.noLuna&&pi===0)};
 const en=t=>{const d=B[t];let k=d.en*enMod(pi);if(t==='solar')k*=pmod(pi,'solar');return k};
 if(kind==='en')return['solar','reactor','magx','anti'].filter(t=>ok(t)&&en(t)>0).map(t=>[t,`+${fmt(en(t))} energy`]).slice(0,2);
 if(kind==='jobs'||kind==='house')return['hab','arc','spire','ring'].filter(ok).slice(-2).reverse().map(t=>[t,`+${fmt(B[t].cap*(pi===5?1.2:1))} housing`]);
 if(kind==='food')return[['farm','+'+fmt(B.farm.p.fo*pmod(pi,'farm'))+' food/s']];
 if(kind==='ox')return[['oxy','+'+fmt(B.oxy.p.ox*pmod(pi,'oxy'))+' oxygen/s']];
 return[]}
function probText(g,i){const c=S._c||calc(),pi=S.cur;
 switch(g._prob){
  case'en':{const s=c.enC-c.enP;return[`Short ${fmt(Math.ceil(s*10)/10)} energy`,`Buildings that need energy are slowing down (${Math.round(100*c.enP/c.enC)}% speed). Build more power:`]}
  case'jobs':{const n=c.jobs-S.pop;return[`${fmt(Math.ceil(n))} jobs without workers`,`Buildings with jobs run at ${Math.round(100*S.pop/c.jobs)}%. New colonists arrive while there is free housing and happiness is 35% or more.`]}
  case'food':return['Colonists are starving','Food has run out: colonists are leaving and happiness drops. Build a farm:'];
  case'ox':return['Colonists are suffocating','Oxygen has run out: colonists are leaving and happiness drops. Build an O2 Generator:'];
  case'house':return[`Housing full (${fmt(S.pop)} / ${fmt(c.cap)})`,'No room for new colonists. Build homes:'];
  case'cry':return['Crystals are stuck',g._idle+'.']}
 return null}
function probFixHtml(g,i){const t=probText(g,i);if(!t)return'';const pi=S.cur,fx=fixers(g._prob,pi);let btn='';
 if(g._prob==='cry'){if(isMiner(g)&&/link a beam/.test(g._idle||''))btn=`<button class="btn g" data-pbeam="${i}">${ic('scan')}Beam</button>`;
  else if(isStore(g))btn=`<button class="btn g" data-pfix="store">${img('store')}Build another Storage</button>`;
  else if(g.t==='merge'&&g._weak)btn=`<button class="btn g" data-pbup="${i}">${ic('scan')}Upgrade beam</button>`}
 else btn=fx.map(([k,v])=>`<button class="btn g" data-pfix="${k}">${img(k)}${B[k].n} (${v})</button>`).join('');
 return`<div class="prob prob-${g._prob}"><b>${t[0]}</b><span>${t[1]}</span>${btn?`<div class="row2">${btn}</div>`:''}</div>`}
function probBind(){document.querySelectorAll('[data-pfix]').forEach(b=>b.onclick=()=>{const t=b.dataset.pfix;closeModal();sel=t;moving=null;renderBuild();renderRes();
  const c=document.querySelector(`.bb[data-t="${t}"]`);if(c)c.scrollIntoView({block:'nearest',inline:'center'});toast(`<b>${B[t].n}</b> selected: tap an empty tile to build it`)});
 document.querySelectorAll('[data-pbeam]').forEach(b=>b.onclick=()=>beamStart(+b.dataset.pbeam))}
function probWindow(id){reindex();const e=IX[id];if(!e)return;const g=e.g;
 modal(`<h2>${img(g.t)}<span>${B[g.t].n}<br><span style="font-size:12px;color:#94A3B8;font-weight:600">${probN[g._prob]>1?`${probN[g._prob]} buildings have this problem`:'Needs attention'}</span></span></h2>${probFixHtml(g,e.i)}
 <div class="row2"><button class="btn" id="pOpen">Open building</button><button class="btn" data-close>Close</button></div>`);
 probBind();$('pOpen').onclick=()=>{closeModal();openTile(e.i)}}
// the building's own window shows its problem first
const _openTile37=openTile;
openTile=function(i){_openTile37(i);const g=P().grid[i];if(!g||!g._prob)return;const h=document.querySelector('#mbox h2');if(h){h.insertAdjacentHTML('afterend',probFixHtml(g,i));probBind()}};
// a tap on a badge opens its explanation; anywhere else is a normal map tap
const _worldTap37=worldTap;
worldTap=function(cx,cy){if(started&&P().col&&!beamMode&&!sel&&moving===null&&!layoutMode&&probHits.length){const[qx,qy]=toCv(cx,cy),X=(qx-view.ox)/view.s,Y=(qy-view.oy)/view.s;
  let best=null,bd=1e9;for(const[x,y,r,id]of probHits){const d=Math.hypot(X-x,Y-y);if(d<=r+2&&d<bd){bd=d;best=id}}if(best!==null){sfx('click');probWindow(best);return}}
 _worldTap37(cx,cy)};

// ---------- placement preview: what a building will do, before it is built ----------
function effectOf(t,pi,chip){const d=B[t],c=S._c||calc(),L=[];let bad=false;
 // chip: the short form for the phone chip (js/feel.js): warnings first, red when it will not work, amber when it only just does
 if(chip){const W=[],O=[];let warn=false;
  if(d.en){const k=d.en*(d.en>0?enMod(pi)*(t==='solar'?pmod(pi,'solar'):1):1),spare=c.enP-c.enC+k;
   if(k<0){if(spare<-1e-6){bad=true;W.push(`<span class="neg">⚡ short ${fmt(Math.ceil(-spare*10)/10)}</span>`)}else if(spare<Math.max(2,c.enP*.1)){warn=true;W.push(`<span class="amb">⚡ ${fmt(spare)} spare</span>`)}else O.push(`⚡ ${fmt(k)}`)}
   else O.push(`<span class="pos">⚡ +${fmt(k)}</span>`)}
  if(d.jobs){const free=S.pop-c.jobs;if(free<d.jobs){bad=true;W.push(`<span class="neg">👷 ${fmt(Math.ceil(d.jobs-Math.max(0,free)))} unfilled</span>`)}else O.push(`👷 ${d.jobs}`)}
  if(d.cap)O.push(`<span class="pos">🏠 +${fmt(d.cap*(pi===5?1.2:1))}</span>`);
  if(d.dep)O.push('💎 deposit');
  return{html:[...W,...O].join(' '),bad,warn}}
 if(d.en){let k=d.en*(d.en>0?enMod(pi)*(t==='solar'?pmod(pi,'solar'):1):1);const spare=c.enP-c.enC+k;
  if(k<0){const tx=`⚡ ${fmt(k)}`;if(spare<-1e-6){bad=true;L.push(`<span class="neg">${tx} → short ${fmt(Math.ceil(-spare*10)/10)}</span>`)}else L.push(`${tx} → ${fmt(spare)} spare`)}
  else L.push(`<span class="pos">⚡ +${fmt(k)}</span>`)}
 if(d.jobs){const free=S.pop-c.jobs;L.push(free>=d.jobs?`👷 ${d.jobs} jobs`:`<span class="neg">👷 ${d.jobs} jobs → ${fmt(Math.ceil(d.jobs-Math.max(0,free)))} unfilled</span>`);if(free<d.jobs)bad=true}
 if(d.cap)L.push(`<span class="pos">🏠 +${fmt(d.cap*(pi===5?1.2:1))}</span>`);
 if(d.dep)L.push('💎 on a deposit');
 return{html:L.join(' · '),bad}}
let hoverTile=null;
wc.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!sel){hoverTile=null;return}const[qx,qy]=toCv(e.clientX,e.clientY),X=(qx-view.ox)/view.s,Y=(qy-view.oy)/view.s-TOP,tx=Math.floor(X/TS),ty=Math.floor(Y/TS),n=P().size;
 hoverTile=tx>=0&&ty>=0&&tx<n&&ty<n?ty*MW+tx:null});
wc.addEventListener('pointerleave',()=>{hoverTile=null});
// PC: a label on the tile under the mouse
function placeLabel(){if(!sel||hoverTile===null||P().grid[hoverTile])return;const ef=effectOf(sel,S.cur),[x,y]=tileXY(hoverTile),t=ef.html.replace(/<[^>]+>/g,'');if(!t)return;
 wx.save();wx.font='bold 7px ui-monospace,Menlo,Consolas,monospace';wx.textAlign='center';wx.textBaseline='bottom';const w=wx.measureText(t).width,X=x*TS+TS/2,Y=TOP+y*TS-2;
 wx.fillStyle='rgba(5,8,16,.85)';wx.fillRect(Math.round(X-w/2-3),Y-9,Math.ceil(w)+6,10);wx.fillStyle=ef.bad?'#F87171':'#bdf3ff';wx.fillText(t,Math.round(X),Y);wx.restore();
 wx.fillStyle=ef.bad?'rgba(248,113,113,.5)':'rgba(125,255,176,.5)';const X0=x*TS,Y0=TOP+y*TS;wx.fillRect(X0,Y0,TS,2);wx.fillRect(X0,Y0+TS-2,TS,2);wx.fillRect(X0,Y0,2,TS);wx.fillRect(X0+TS-2,Y0,2,TS)}
// phone and PC: a hint bar while a building is selected
function placeHint(){let h=$('placehint');if(!h){h=document.createElement('div');h.id='placehint';h.className='panel';$('gridwrap').appendChild(h)}
 if(!started||!sel||beamMode||layoutMode||moving!==null||modalOpen()){h.style.display='none';return}
 const ef=effectOf(sel,S.cur);h.className='panel'+(ef.bad?' bad':'');h.innerHTML=`${img(sel)}<span><b>${B[sel].n}</b> ${ef.html||''}</span>`;h.style.display='flex'}
// (the hint bar became part of the docked building card, js/feel.js)
window.__SC.prob={probScan,effectOf,probWindow,get probN(){return probN},get probNewest(){return probNewest},get probHits(){return probHits},fixers};
