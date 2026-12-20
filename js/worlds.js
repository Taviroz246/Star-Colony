// ================= STAR COLONY 3.5: Living Worlds, part 1 (Stage 4): Ceres, Venus, Orbital Relays =================
// Ceres (planet 6, Settlement): low gravity (buildings cost 20% fewer minerals: costOf in js/engine.js), the richest
// crystals (Graviton Ore mined 50% faster, deposits hold twice as much), meteor showers twice as often.
// Venus (planet 7, Metropolis): a sea of acid clouds. Buildings stand on Platforms, laid one tile at a time or by
// press-and-drag (the total cost shows while dragging; release builds them). Corrosion: every Venus building pays
// double upkeep (js/difficulty.js). Solar +50%.
// Orbital Relay (Metropolis): crystals beamed into it go up to the Orbital Relay it is linked to on another world;
// there it beams them into the buildings those crystals feed (+25%, like a local feed).
// Planets are stored by index: Ceres 6 and Venus 7 come after the first six, so older saves just gain two planets (Proxima b, the ninth world, is planet 8: js/gate.js).
// The tabs show them in route order.
const PORDER=[0,1,6,2,3,4,7,5];
Object.assign(RN,{grav:'Graviton Ore',sulf:'Cloud Sulfur'});UNI.push('grav','sulf');
Object.assign(SELL,{grav:8,sulf:10});
Object.assign(FEED,{6:'cargo',7:'reactor'});
Object.assign(I,{
 grav:'<circle cx="16" cy="16" r="7" fill="#7a6a9a"/><circle cx="14" cy="14" r="3" fill="#b9a6e8"/><ellipse cx="16" cy="16" rx="13" ry="4.5" fill="none" stroke="#c9a6ff" stroke-width="2" transform="rotate(-20 16 16)"/><circle cx="27" cy="12" r="2" fill="#e8d8ff"/>',
 sulf:'<path d="M16 3l8 9-8 17-8-17z" fill="#ffe14a"/><path d="M16 3l8 9h-8z" fill="#fff6a6"/><path d="M8 12h16l-8 17z" fill="#e8b820"/><path d="M12 12l4 13" stroke="#fff" stroke-width="1.5"/>'});
// which building each crystal feeds (on any world it reaches)
const FEEDK={lq:'lab',rm:'factory',ice:'oxy',mag:'drill',he:'reactor',bio:'farm',grav:'cargo',sulf:'reactor'};
// plus cross-planet feeds that are not a crystal's usual building (js/links.js): Cryo Ice cools Io's Magma Taps
const XFEEDK={magx:['ice']};
const FEEDABLE=new Set([...Object.values(FEEDK),...Object.keys(XFEEDK)]);
const feedsOf=t=>[...Object.keys(FEEDK).filter(k=>FEEDK[k]===t),...(XFEEDK[t]||[])];

// ---------- new save fields: Orbital Relay links, goals ----------
function worlds35(s){if(!Array.isArray(s.olinks))s.olinks=[];for(const k of['grav','sulf'])if(s[k]===undefined)s[k]=0;if(s.pl[7]&&!s.pl[7].plat)s.pl[7].plat={};return s}
const _newState44=newState;newState=function(){const s=worlds35(_newState44());s.gv=2;return s};
// goals for the new worlds; saves from before them keep their place
const GOAL_NEW=[['Ship home 40 Rare Metals',['Colonize Ceres',()=>S.pl[6].col,{cr:1200,mi:150}]],
 ['Build a Magma Tap and a Cargo Port on Io',['Colonize Venus',()=>S.pl[7].col,{cr:6000,mi:800}]],
 ['Colonize Venus',['Link two worlds with Orbital Relays',()=>S.olinks.length>0,{cr:5000,mi:600}]]];
const GOAL_AT=[];for(const[after,g]of GOAL_NEW){const i=GOALS.findIndex(m=>m[0]===after)+1;GOALS.splice(i,0,g);GOAL_AT.push(i)}
function goalsV2(s){if((s.gv||0)<2){let m=s.mis;for(const f of[...GOAL_AT].sort((a,b)=>a-b))if(m>=f)m++;s.mis=m;s.gv=2}return s}
const _upgradeSave44=upgradeSave;upgradeSave=function(s){const g0=s&&s.gv;const r=_upgradeSave44(s);if(r&&g0===undefined&&!r.gv)r.gv=0;return goalsV2(worlds35(r))};
worlds35(S);goalsV2(S);

// ---------- planet tabs in route order ----------
const _renderPlanets44=renderPlanets;
renderPlanets=function(){_renderPlanets44();const el=$('planets');for(const i of PORDER){const c=el.querySelector(`.pl[data-p="${i}"]`);if(c)el.appendChild(c)}};

// ---------- Ceres: meteor showers twice as often ----------
Object.defineProperty(DZ.meteor,'w',{get:()=>4+(S.pl[6].col&&!trait(6,'quiet')?3:0)});
const _dzPlan44=dzPlan;
dzPlan=function(k){if(k==='meteor'&&S.pl[6].col&&!trait(6,'quiet')&&blds(6).length>=2&&Math.random()<.5){const c=rnd(blds(6));return{pi:6,c,tiles:around(6,c,1)}}return _dzPlan44(k)};

// ---------- Venus: Platforms ----------
const VENUS=7,PLAT_COST=()=>costOf('plat').cr||50;
const isCloud=(pi,i)=>pi===VENUS&&!(S.pl[VENUS].plat&&S.pl[VENUS].plat[i]);
const PLAT=spr32(32,null,r=>{
 r(3,28,26,3,'rgba(0,0,0,.25)');r(8,26,3,5,'#5a5f6e');r(21,26,3,5,'#5a5f6e');r(9,26,1,5,'#7a8090');                    // struts
 r(1,3,30,24,'#3a3f4e');r(2,4,28,22,'#8a93a8');r(2,4,28,1,'#c4ccdc');r(2,25,28,1,'#5a6378');
 for(let y=8;y<25;y+=6)r(3,y,26,1,'#6f7890');for(let x=9;x<30;x+=8)r(x,5,1,20,'#7a8399');                          // deck plates
 for(const[x,y]of[[4,6],[27,6],[4,23],[27,23]]){r(x,y,1,1,'#e8ecf4')}r(1,3,30,1,'#2a2e3a');
 r(0,14,1,4,'#ffd447');r(31,14,1,4,'#ffd447')});
SPR.plat=PLAT;
// soft cloud billows over Venus's ground tiles, so it reads as a cloud sea rather than sand
TILES[VENUS].forEach((c,v)=>{const x=c.getContext('2d');let s=v*97+11;const rn=()=>(s=(s*9301+49297)%233280)/233280;
 for(let k=0;k<5;k++){const cx=Math.floor(rn()*32),cy=Math.floor(rn()*32),rx=4+Math.floor(rn()*6),ry=2+Math.floor(rn()*2);
  for(let y=-ry;y<=ry;y++)for(let X=-rx;X<=rx;X++){if((X*X)/(rx*rx)+(y*y)/(ry*ry)>1)continue;x.fillStyle=y<0?'rgba(255,252,240,.5)':'rgba(255,248,228,.3)';x.fillRect((cx+X+32)%32,(cy+y+32)%32,1,1)}}});
// the colony starts on a 3x3 deck around the landing tile, plus its nearest deposit
function onColonize(pi){if(pi!==VENUS)return;const p=S.pl[VENUS];p.plat=p.plat||{};for(const i of around(VENUS,START,1))p.plat[i]=1;
 let best=null,bd=1e9;for(let y=0;y<p.size;y++)for(let x=0;x<p.size;x++){if(!isDepo(VENUS,x,y))continue;const d=tdist(START,y*MW+x);if(d<bd){bd=d;best=y*MW+x}}if(best!==null)p.plat[best]=1}
// lay platforms on cloud tiles (all or nothing)
function platLay(tiles){const p=S.pl[VENUS],L=tiles.filter(i=>isCloud(VENUS,i)),c=PLAT_COST()*L.length;
 if(!L.length){toast('Those tiles already have Platforms');return 0}
 if(S.cr<c){sfx('err');toast(`<b>Not enough credits</b><br>${L.length} Platform${L.length>1?'s':''} cost ${fmt(c)}`);return 0}
 S.cr-=c;for(const i of L){p.plat[i]=1;const[x,y]=tileXY(i);spawn('spark',x*TS+TS/2,TOP+y*TS+TS/2,4)}
 sfx('build');vibe(20);toast(`<b>${L.length} Platform${L.length>1?'s':''} built</b> · ${fmt(c)} credits`);renderRes();checkProgress();save();return L.length}
// press-and-drag: a rectangle of tiles; single tap = one tile
let paint=null;
const tileAtPt=(cx,cy)=>{const[qx,qy]=toCv(cx,cy),X=(qx-view.ox)/view.s,Y=(qy-view.oy)/view.s-TOP,n=P().size;return[Math.max(0,Math.min(n-1,Math.floor(X/TS))),Math.max(0,Math.min(n-1,Math.floor(Y/TS))),X>=0&&Y>=0&&X<n*TS&&Y<n*TS]};
const paintTiles=()=>{if(!paint)return[];const L=[];for(let y=Math.min(paint.y0,paint.y1);y<=Math.max(paint.y0,paint.y1);y++)for(let x=Math.min(paint.x0,paint.x1);x<=Math.max(paint.x0,paint.x1);x++)L.push(y*MW+x);return L};
const platMode=()=>started&&sel==='plat'&&S.cur===VENUS&&S.pl[VENUS].col&&!modalOpen()&&!beamMode&&!layoutMode;
wc.addEventListener('pointerdown',e=>{if(!platMode()||(e.pointerType==='mouse'&&e.button!==0))return;if(paint){paint=null;return}   // a second finger: cancel
 const[x,y,inside]=tileAtPt(e.clientX,e.clientY);if(!inside)return;e.stopImmediatePropagation();e.preventDefault();
 paint={x0:x,y0:y,x1:x,y1:y,id:e.pointerId};try{wc.setPointerCapture(e.pointerId)}catch(_){}},true);
wc.addEventListener('pointermove',e=>{if(!paint||e.pointerId!==paint.id)return;e.stopImmediatePropagation();const[x,y]=tileAtPt(e.clientX,e.clientY);paint.x1=x;paint.y1=y},true);
wc.addEventListener('pointerup',e=>{if(!paint||e.pointerId!==paint.id)return;e.stopImmediatePropagation();const L=paintTiles();paint=null;platLay(L)},true);
wc.addEventListener('pointercancel',()=>{paint=null},true);
// a tap on open cloud explains what to do; the Platform card never places a building
const _tileClick44=tileClick;
tileClick=function(i){if(S.cur===VENUS&&S.pl[VENUS].col&&!layoutMode){if(sel==='plat'){platLay([i]);return}
  if(isCloud(VENUS,i)&&!P().grid[i]){sfx('err');toast(`<b>Open cloud</b><br><span style="font-size:12px">${moving!==null?'Move it onto a Platform.':'Lay a Platform here first: pick <b>Platform</b> in the build bar, then tap or drag.'}</span>`);if(moving!==null)moving=null;return}}
 if(sel==='plat'){sel=null;renderBuild();toast('Platforms are for Venus');return}
 _tileClick44(i)};
window.__SC.tileClick=tileClick;
// Venus has no map expansion: Platforms instead
const _bExp44=$('bExp').onclick;
$('bExp').onclick=()=>{if(S.cur===VENUS&&S.pl[VENUS].col){toast('<b>Venus has no ground to expand</b><br><span style="font-size:12px">Lay Platforms over the clouds instead (build bar).</span>');return}_bExp44()};
// on the cloud tiles: a cloud instead of a lava vent (isVent covers Venus clouds), deposits float in it
const _drawVent44=drawVent;
drawVent=function(x0,y0,i){if(S.cur!==VENUS)return _drawVent44(x0,y0,i);const[x,y]=tileXY(i);if(isDepo(VENUS,x,y)){wx.globalAlpha=.7;wx.drawImage(DEPO,x0,y0-3+Math.round(Math.sin(wt*1.5+i)*1.5));wx.globalAlpha=1}};

// no cloud puffs drawn over a Platform deck
const _decor44=decor;
decor=function(pi,x0,y0,v){if(pi===VENUS){const x=Math.floor(x0/TS),y=Math.floor((y0-TOP)/TS),p=S.pl[VENUS];if(x>=0&&y>=0&&x<p.size&&y<p.size&&p.plat&&p.plat[y*MW+x])return}_decor44(pi,x0,y0,v)};
// ---------- Orbital Relays ----------
const isOrb=g=>g&&g.t==='orb',ORB_CAP=g=>30*g.l,ORB_RATE=g=>g.l;                 // crystals held, crystals per second up
const inSum=g=>Object.values(g.in||{}).reduce((a,v)=>a+v,0);
const olinksOf=id=>S.olinks.filter(o=>o.f===id);
const _put44=put;put=function(g,a,pi){if(isOrb(g)){g.buf=(g.buf||0)+a;return}if(!isStore(g)&&!isHub(g)&&g.t!=='market')g.fk=crystalOf(pi);_put44(g,a,pi)};
const _roomOf44=roomOf;roomOf=function(g){if(isOrb(g))return ORB_CAP(g)-(g.buf||0);return _roomOf44(g)};
// beams from an Orbital Relay go to buildings that the crystals it receives can feed
const _beamOk44=beamOk;
beamOk=function(a,e,quiet){if(isOrb(a.g)&&e.pi===a.pi&&e.g.id!==a.g.id){const why=t=>quiet?false:t;
  if(!FEEDABLE.has(e.g.t))return why(`An Orbital Relay beams other worlds' crystals into the buildings they feed: ${[...FEEDABLE].map(t=>B[t].n).join(', ')}.`);
  if(tdist(a.i,e.i)>rangeOf(a.g)+.01)return why(`Out of range: ${rangeOf(a.g)} tiles from the Orbital Relay.`);
  if(S.beams.some(b=>b.f===a.g.id&&b.t===e.g.id))return why('These two are already linked.');return quiet?true:''}
 return _beamOk44(a,e,quiet)};
// every beam pulse: relays send crystals up to their linked relay, and beam what they received into buildings
function orbPulse(){reindex();S.olinks=S.olinks.filter(o=>IX[o.f]&&IX[o.t]&&IX[o.f].pi!==IX[o.t].pi);
 for(const o of S.olinks){const a=IX[o.f],b=IX[o.t];if(a.g.dis>0||b.g.dis>0)continue;const k=crystalOf(a.pi),n=olinksOf(o.f).length;
  const amt=Math.min(a.g.buf||0,ORB_RATE(a.g)*PULSE/n,ORB_CAP(b.g)-((b.g.in||{})[k]||0));if(amt<=1e-6)continue;   // room per crystal: one that nothing here takes can't block the others (17 Dec 2026)
  a.g.buf-=amt;b.g.in=b.g.in||{};b.g.in[k]=(b.g.in[k]||0)+amt;a.g._up=wt;b.g._down=wt;S.net.orb=(S.net.orb||0)+amt}
 each((g,pi)=>{if(!isOrb(g)||g.dis>0||!g.in)return;const outs=outsOf(g.id).filter(b=>!beamProblem(b));
  for(const bm of outs){const t=IX[bm.t].g;bm._got=0;for(const k of feedsOf(t.t)){const have=g.in[k]||0;if(have<=1e-6)continue;
    const room=Math.max(0,feedCap(t)-(t.feed||0)),s=Math.min(have,perPulse(g),room);if(s<=1e-6)continue;
    g.in[k]-=s;t.feed=(t.feed||0)+s;t.fk=k;bm._got+=s;bm._t=wt;bm._amt=s;bm._ok=(bm._ok??1)*.8+.2;S._arr=(S._arr||0)+s}
   bm._fl=(bm._fl||0)*.4+bm._got/PULSE*.6}
  for(const k in g.in)if(g.in[k]<1e-6)delete g.in[k]})}
const _pulse44=pulse;pulse=function(){_pulse44();orbPulse()};
// the relay's own problems: nothing linked, nothing to send
const _mineTick44=mineTick;
mineTick=function(dt,w,r){_mineTick44(dt,w,r);each((g,pi)=>{if(!isOrb(g)||g.dis>0)return;const out=olinksOf(g.id).length,inc=S.olinks.some(o=>o.t===g.id);
  if(!out&&!inc)g._idle='Not linked to another world';else if(inc&&g.in&&Object.values(g.in).some(v=>v>=ORB_CAP(g)-.5)&&!outsOf(g.id).length)g._idle='Full: beam its crystals into a building';
  else if(out&&(g.buf||0)<.01&&!S.beams.some(b=>b.t===g.id))g._idle='Beam crystals into it to send them'});
 if(typeof probScan==='function')probScan()};
// light going up / coming down above a relay that just sent or received
const _drawV44=drawV35;
drawV35=function(pi){const p=S.pl[pi];
 if(pi===VENUS){for(let k=0;k<10;k++){const x=((k*137+wt*(8+k%4*3))%(p.size*TS+80))-40,y=TOP+((k*61)%(p.size*TS));wx.globalAlpha=.18;R_(Math.floor(x),Math.floor(y),22+k%3*8,3,'#fff4d0');R_(Math.floor(x)+6,Math.floor(y)-2,12,2,'#fff4d0');wx.globalAlpha=1}
  if(sel==='plat'){const pu=.25+.2*Math.sin(wt*5);for(let y=0;y<p.size;y++)for(let x=0;x<p.size;x++){const i=y*MW+x;if(isCloud(VENUS,i)){wx.globalAlpha=pu;R_(x*TS+2,TOP+y*TS+2,TS-4,TS-4,'rgba(255,255,255,.25)');wx.globalAlpha=1}}}
  if(paint){const L=paintTiles(),n=L.filter(i=>isCloud(VENUS,i)).length,c=n*PLAT_COST(),ok=S.cr>=c;
   for(const i of L){const[x,y]=tileXY(i);wx.globalAlpha=.55;R_(x*TS,TOP+y*TS,TS,TS,isCloud(VENUS,i)?(ok?'#7dffb0':'#ff6b6b'):'#94a3b8');wx.globalAlpha=1}
   const t=`${n} Platform${n===1?'':'s'} · ${fmt(c)} credits`,[x,y]=tileXY(L[0]);wx.save();wx.font='bold 8px ui-monospace,Menlo,Consolas,monospace';wx.textAlign='center';
   const X=(Math.min(paint.x0,paint.x1)+Math.max(paint.x0,paint.x1)+1)/2*TS,Y=TOP+Math.min(paint.y0,paint.y1)*TS-4,w=wx.measureText(t).width;
   wx.fillStyle='rgba(5,8,16,.9)';wx.fillRect(Math.round(X-w/2-4),Y-10,Math.ceil(w)+8,12);wx.fillStyle=ok?'#bdf3ff':'#ff8a8a';wx.fillText(t,Math.round(X),Y);wx.restore()}}
 _drawV44(pi);
 for(const id in IX){const e=IX[id];if(e.pi!==pi||!isOrb(e.g))continue;const g=e.g,[x,y]=tileXY(e.i),top=TOP+y*TS+TS-SPR.orb.height,cx=x*TS+16;
  for(const[t,up]of[[g._up,1],[g._down,0]]){if(t===undefined||wt-t>.9)continue;const k=(wt-t)/.9,h=90;wx.globalAlpha=1-k;
   const y0=up?top+2-k*h:top-h+k*h;R_(cx-1,Math.min(y0,top),2,Math.abs(top-y0)+1,up?'#9ff6ff':'#ffd27a');R_(cx-2,y0-2,4,4,'#ffffff');wx.globalAlpha=1}}};

// ---------- the Orbital Relay window ----------
const _openTile44=openTile;
openTile=function(i){_openTile44(i);const g=P().grid[i];if(!isOrb(g))return;const mv=$('tMove');if(!mv)return;reindex();const pi=S.cur,u=crystalOf(pi),outs=olinksOf(g.id),ins=S.olinks.filter(o=>o.t===g.id);
 const nm=id=>{const e=IX[id];return e?`${PLANETS[e.pi].n}`:'?'};
 let h=`<div class="sec">Orbital Relay</div><div class="brk">
  <div>${ic(u)}<span>To send: ${fmt(g.buf||0)} / ${ORB_CAP(g)} ${RN[u]}</span><span class="v">${ORB_RATE(g)}/s up</span></div>
  ${outs.map((o,k)=>`<div>${ic('rocket')}<span>Sends to ${nm(o.t)}</span><button class="btn" style="margin-left:auto;padding:3px 10px" data-ounl="${S.olinks.indexOf(o)}">Unlink</button></div>`).join('')}
  ${ins.map(o=>`<div>${ic('rocket')}<span>Receives from ${nm(o.f)}</span></div>`).join('')}
  ${Object.entries(g.in||{}).map(([k,v])=>`<div>${ic(k)}<span>Arrived: ${fmt(v)} ${RN[k]} → feeds ${[FEEDK[k],...Object.keys(XFEEDK).filter(t=>XFEEDK[t].includes(k))].map(t=>B[t].n).join(' or ')}</span></div>`).join('')}</div>
  <p style="font-size:12.5px;color:#94A3B8">Beam ${RN[u]} into it to send it up. What arrives here is beamed into the buildings it feeds.</p>
  <div class="row2">${outs.length<g.l?`<button class="btn g" id="oLink">${ic('rocket')}Link to another world</button>`:''}<button class="btn" id="oBeam">${ic('scan')}Beam to a building</button></div>`;
 mv.closest('.row2').insertAdjacentHTML('beforebegin',h);
 document.querySelectorAll('[data-ounl]').forEach(b=>b.onclick=()=>{S.olinks.splice(+b.dataset.ounl,1);sfx('del');save();openTile(i)});
 const lb=$('oLink');if(lb)lb.onclick=()=>orbChooser(i);
 $('oBeam').onclick=()=>beamStart(i)};
function orbChooser(i){reindex();const g=P().grid[i],L=[];for(const id in IX){const e=IX[id];if(isOrb(e.g)&&e.pi!==S.cur&&!S.olinks.some(o=>o.f===g.id&&o.t===e.g.id))L.push(e)}
 modal(`<h2>${img('orb')}<span>Link to another world<br><span style="font-size:12px;color:#94A3B8;font-weight:600">${RN[crystalOf(S.cur)]} will go up from ${PD().n}</span></span></h2>
 ${L.length?`<div class="brk">${L.map(e=>`<div class="tap" data-oto="${e.g.id}">${img('orb')}<span>${PLANETS[e.pi].n} · Orbital Relay (level ${e.g.l})<br><span style="font-size:12px;color:#94A3B8">${RN[crystalOf(S.cur)]} feeds ${B[FEEDK[crystalOf(S.cur)]].n} there</span></span><span class="v">Link</span></div>`).join('')}</div>`
  :`<p>Build an Orbital Relay on another world first.</p>`}
 <div class="row2"><button class="btn" data-close>Back</button></div>`);
 document.querySelectorAll('[data-oto]').forEach(b=>b.onclick=()=>{S.olinks.push({f:g.id,t:+b.dataset.oto});sfx('build');vibe(20);closeModal();toast(`<b>Worlds linked!</b><br>${RN[crystalOf(S.cur)]} now goes up to ${PLANETS[IX[+b.dataset.oto].pi].n}`);checkProgress();save()})}
// the building card
const _bcardNotes44=bcardNotes;
bcardNotes=function(t){const L=_bcardNotes44(t);
 if(t==='orb')L.push(`${ic('rocket')}Link it to a relay on another world; beam crystals in to send them`);
 if(t==='plat')L.push(`${ic('map')}Tap a cloud tile, or press and drag for many`);
 if(S.cur===VENUS&&t!=='plat'&&B[t]&&!B[t].wonder)L.push(`${ic('cr')}Corrosion: buildings on Venus pay double upkeep`);
 if(S.cur===6&&B[t]&&B[t].cost.mi)L.push(`${ic('mi')}Low gravity: 20% fewer minerals on Ceres`);
 return L};

// ---------- guides ----------
TUTS.venus={n:'Venus platforms',when:()=>S.cur===VENUS&&S.pl[VENUS].col,steps:[
 {text:'Venus has no ground: buildings stand on <b>Platforms</b> over the clouds. Pick <b>Platform</b> in the build bar.',at:()=>$q('.bb[data-t="plat"]'),done:()=>sel==='plat'},
 {text:'Tap a cloud tile for one Platform, or press and drag for a whole area: the total cost shows while you drag. Watch out: corrosion doubles upkeep here.',at:()=>null,btn:'Got it'}]};
TUTS.orbital={n:'Orbital Relays',when:()=>S.stage>=B.orb.st&&count('orb')===0&&colonized()>=2,steps:[
 {text:'Send crystals between worlds: tap <b>Orbital Relay</b>.',at:()=>$q('.bb[data-t="orb"]'),done:()=>sel==='orb'||count('orb')>0},
 {text:'Build one on two worlds. Beam crystals into one, tap it → <b>Link to another world</b>. On the other world, beam them on into the buildings they feed (+25%).',at:()=>null,btn:'Got it'}]};
window.__SC.worlds={PORDER,FEEDK,isCloud,platLay,orbPulse,onColonize,get paint(){return paint}};
