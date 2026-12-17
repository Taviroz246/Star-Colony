// ================= STAR COLONY 3.5: the Warp Gate and Proxima b (Stage 6, part 2) =================
// The Warp Gate (from Interplanetary, the start of chapter 5) is placed once on Luna on a free 2x2 space and built in
// 5 stages. Each stage: pay its credits and parts from stock to start it, then its crystals arrive by beam (Lunar
// Quartz from Luna's Storages; other worlds' crystals go up by Orbital Relay to a relay on Luna, which beams them in).
// Stages 1-4 can be started from Interplanetary; the last, Ignition, needs the Galactic Hub. The Gate grows on the map
// stage by stage. When Ignition is done the Gate opens: chapter 5 is complete, Star Ranks begin, and Proxima b, the
// ninth world, can be colonized.
// Proxima b (planet 8) is tidally locked: the day side (left half of the full map) has solar x2 and is too hot for
// farms; the night side (right half) has no solar, double upkeep, and the only Starlight Shard deposits. Shards feed
// Labs (+25%, like other feeds) and are needed by the endless megaprojects.
// Costs are data (GATE_STAGES): a stage's `pay` is taken from stock when it starts, its `need` arrives by beam, so
// later materials (the 6b rare minerals) can be added to either.
// Saved: S.gate {stage (stages done, 0-5), on (the current stage is started), got {crystal: delivered}}, S.shd.
const PROX=8,GATE_N=5;
const GATE_STAGES=[
 {n:'Foundation',what:'A plinth and four pylons',pay:{cr:60000,circ:100},need:{lq:500}},
 {n:'Frame',what:'The lower half of the ring',pay:{cr:120000,hull:150},need:{rm:800,grav:600}},
 {n:'Coolant loop',what:'The full ring and its cooling pipes',pay:{cr:200000,cryo:150},need:{ice:800,sulf:500}},
 {n:'Power core',what:'Four fusion nodes on the ring',pay:{cr:300000,circ:200,hull:100},need:{he:1000,mag:800}},
 {n:'Ignition',what:'The portal opens',pay:{cr:400000,circ:100,hull:100,cryo:100},need:{bio:600},req:()=>S.stage>=6,reqTxt:()=>`Needs the ${STAGES[6].n} stage`}];
const gateIsOpen=()=>!!S.gate&&S.gate.stage>=GATE_N;

// ---------- Starlight Shards ----------
Object.assign(RN,{shd:'Starlight Shards'});UNI.push('shd');Object.assign(SELL,{shd:14});FEED[PROX]='lab';FEEDK.shd='lab';
CRYCOL.shd=['#ffffff','#ffd6f0','#c9a0ff'];
I.shd='<path d="M16 2l5 10 9 4-9 4-5 10-5-10-9-4 9-4z" fill="#e9d5ff"/><path d="M16 2l5 10-5 4z" fill="#ffffff"/><path d="M16 16l5 4-5 10z" fill="#b48cff"/><circle cx="16" cy="16" r="2.4" fill="#fff6fb"/>';
// deposits only on the night side (right half of the full 20x20 map), one inside the first 6x6 map
{const o=mapOff(6),L=new Set([(o+4)+','+(o+3)]);const sh=(MW-MW0)/2;for(let k=0;L.size<7&&k<300;k++){const x=MW0/2+Math.floor(h01(PROX*911+k*37)*MW0/2),y=Math.floor(h01(PROX*577+k*53)*MW0);L.add((Math.min(MW0-1,x)+sh)+','+(y+sh))}DEPOS[PROX]=L}
PORDER.push(PROX);   // the Proxima b tab comes last
const proxDay=i=>{const[x]=tileXY(i);return x+mapOff(S.pl[PROX].size)<MW/2};

// ---------- save fields ----------
function gate35(s){if(!s.gate||typeof s.gate!=='object')s.gate={stage:0,on:false,got:{}};if(!s.gate.got)s.gate.got={};if(s.shd===undefined)s.shd=0;if(s.won&&!s.gate.stage)s.gate.stage=GATE_N;return s}   // won with the old one-piece Gate: it stays open
const _newState61=newState;newState=function(){return gate35(_newState61())};
const _upgradeSave61=upgradeSave;upgradeSave=function(s){const r=_upgradeSave61(s);return r&&gate35(r)};
gate35(S);

// ---------- goals (js/chapters.js puts them in chapter 5) ----------
{const i=GOALS.findIndex(m=>m[0]==='Build the Warp Gate');if(i>=0)GOALS.splice(i,1)}
GOALS.push(['Place the Warp Gate on Luna',()=>count('gate')>0,{cr:10000,mi:1500}],
 ...GATE_STAGES.slice(0,4).map((s,k)=>[`Warp Gate stage ${k+1}: ${s.n}`,()=>S.gate.stage>=k+1,[{cr:20000},{cr:30000},{cr:40000,mi:5000},{cr:50000,mi:6000}][k]]),
 ['Open the Warp Gate (Ignition)',()=>gateIsOpen(),{cr:100000}],
 ['Colonize Proxima b',()=>S.pl[PROX].col,{cr:50000,mi:8000}]);

// ---------- big structures (the Gate here, megaprojects in js/mega.js): a footprint, deliveries by beam ----------
// BIG[t] = {n: size (n x n), need(k): crystal k still wanted, got(k,a): deliver a, check(): finish a stage when it is all in}.
// A big structure stands on its bottom-left tile and also covers the tiles to its right and above (no buildings there).
const BIG={};
const bigFoot=(t,i)=>{const n=BIG[t].n,L=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)L.push(i+x-y*MW);return L};
const bigOn=pi=>{const L=[];if(S.pl[pi])S.pl[pi].grid.forEach((g,i)=>{if(g&&BIG[g.t])L.push({g,i})});return L};
function bigReserved(pi,i){for(const e of bigOn(pi))if(e.i!==i&&bigFoot(e.g.t,e.i).includes(i))return e.i;return null}
const bigSize=t=>`${BIG[t].n}×${BIG[t].n}`;
function bigSpaceWhy(t,pi,i){const p=S.pl[pi],n=BIG[t].n,[x,y]=tileXY(i),sz=bigSize(t),name=B[t].n;
 if(x+n-1>=p.size||y-(n-1)<0)return`The ${name} needs a ${sz} space: this tile, the ${n-1===1?'one':'tiles'} to its right and the rows above. It doesn't fit here.`;
 for(const j of bigFoot(t,i)){const[a,b]=tileXY(j);if(p.grid[j]||bigReserved(pi,j)!==null)return`Something already stands in its ${sz} space (this tile, to its right and above).`;
  if(depKey(pi,a,b))return`Its ${sz} space covers a crystal deposit.`;
  if(isVent(pi,j))return pi===7?`Lay Platforms under all of its ${sz} space first.`:`Its ${sz} space covers a vent.`}return''}
// deliveries: local beams (the planet's own crystal) and beams from an Orbital Relay on the same planet (other worlds')
const _craftTakes61=craftTakes;craftTakes=function(g,pi){return !!BIG[g.t]||_craftTakes61(g,pi)};
const _roomOf61=roomOf;roomOf=function(g){if(BIG[g.t]){const e=IX[g.id];return e?BIG[g.t].need(crystalOf(e.pi)):0}return _roomOf61(g)};
const _put61=put;put=function(g,a,pi){if(BIG[g.t]){BIG[g.t].got(crystalOf(pi),a);return}_put61(g,a,pi)};
const _orbPulse61=orbPulse;
orbPulse=function(){_orbPulse61();each((g,pi)=>{if(!isOrb(g)||g.dis>0||!g.in)return;
  for(const bm of outsOf(g.id).filter(b=>!beamProblem(b))){const t=IX[bm.t].g,X=BIG[t.t];if(!X)continue;let got=0;
   for(const k in g.in){const s=Math.min(g.in[k],perPulse(g)-got,X.need(k));if(s<=1e-6)continue;g.in[k]-=s;X.got(k,s);got+=s}
   if(got>0){bm._got=(bm._got||0)+got;bm._t=wt;bm._amt=got;bm._ok=(bm._ok??1)*.8+.2;bm._fl=(bm._fl||0)+got/PULSE*.6}}});
 for(const t in BIG)BIG[t].check()};
// beams meet a big structure in the middle of its footprint, not at the top of a tall sprite
const _spriteTop61=spriteTop;spriteTop=function(e){if(!BIG[e.g.t])return _spriteTop61(e);const[x,y]=tileXY(e.i),n=BIG[e.g.t].n;return{x:x*TS+n*TS/2,y:TOP+(y+1)*TS-Math.min(SPR[e.g.t].height,n*TS)+10}};
// placing, tapping its other tiles, Proxima b's farms
const _tileClick61=tileClick;
tileClick=function(i){const p=P(),g=p.grid[i];
 if(!g){const a=bigReserved(S.cur,i);if(a!==null){if(sel||moving!==null){sfx('err');toast(`That space belongs to the ${B[p.grid[a].t].n}`);return}return _tileClick61(a)}}
 if(!g&&sel&&BIG[sel]&&!(B[sel].wonder&&count(sel))){const w=bigSpaceWhy(sel,S.cur,i);if(w){sfx('err');toast(w);return}}
 if(!g&&S.cur===PROX&&(sel==='farm'||(moving!==null&&p.grid[moving]&&p.grid[moving].t==='farm'))&&proxDay(i)){sfx('err');toast('Too hot for farms on the day side: build them on the night side (right half)');return}
 return _tileClick61(i)};
window.__SC.tileClick=tileClick;
// Layout mode: big structures stay put, and nothing moves onto their space
const _layoutTap61=layoutTap;
layoutTap=function(i){const L0=bigOn(S.cur);if(!L0.length)return _layoutTap61(i);for(const e of L0)lsel.delete(e.i);const g=P().grid[i];
 if(g&&BIG[g.t]){sfx('err');toast(`The ${B[g.t].n} is too big to move`);renderLBar();return}
 if(!g&&lsel.size){const L=[...lsel].map(j=>tileXY(j)),mx=Math.min(...L.map(a=>a[0])),my=Math.min(...L.map(a=>a[1])),[tx,ty]=tileXY(i);
  const hit=L.map(([x,y])=>(y+ty-my)*MW+x+tx-mx).find(j=>bigReserved(S.cur,j)!==null);
  if(hit!==undefined){sfx('err');vibe(30);toast(`That space belongs to the ${B[P().grid[bigReserved(S.cur,hit)].t].n}`);return}}
 return _layoutTap61(i)};

// ---------- the Gate's deliveries ----------
const gateNeed=k=>{const G=S.gate;if(!G.on||gateIsOpen())return 0;const n=GATE_STAGES[G.stage].need[k]||0;return Math.max(0,n-(G.got[k]||0))};
BIG.gate={n:2,need:gateNeed,got:(k,a)=>{S.gate.got[k]=Math.min(GATE_STAGES[S.gate.stage]?.need[k]||0,(S.gate.got[k]||0)+a)},check:()=>gateCheck()};
FEEDABLE.add('gate');
for(const k of['circ','hull','cryo'])delete B.gate.cost[k];   // js/craft.js gave the one-piece Gate parts; the stages ask for them now
function gateCheck(){const G=S.gate;if(!G.on||gateIsOpen())return;const st=GATE_STAGES[G.stage];if(Object.entries(st.need).some(([k,n])=>(G.got[k]||0)<n-1e-6))return;
 G.on=false;G.got={};G.stage++;gateSprite();sfx('goal');vibe([40,30,80]);
 const e=gateAt();if(e){const[x,y]=tileXY(e.i);spawn('gold',x*TS+TS,TOP+y*TS-20,24)}
 if(G.stage<GATE_N)toast(`<b>Warp Gate: ${st.n} complete!</b><br>Stage ${G.stage} of ${GATE_N} done${GATE_STAGES[G.stage].req&&!GATE_STAGES[G.stage].req()?' · '+GATE_STAGES[G.stage].reqTxt():''}`);
 checkProgress();save()}
// Lunar Quartz can also come straight from Luna's Storages (Boss, 17 Dec 2026): the Take button moves what is there
function gateTake(){const a=Math.min(Math.floor(S.lq),gateNeed('lq'));if(a<1){sfx('err');return 0}S.lq-=a;lunaSync();BIG.gate.got('lq',a);sfx('coin');gateCheck();renderRes();save();gateWindow();return a}
const gateAt=()=>{let r=null;S.pl[0].grid.forEach((g,i)=>{if(g&&g.t==='gate')r={g,i}});return r};
const gateFoot=i=>bigFoot('gate',i);
const gateReserved=(pi,i)=>bigReserved(pi,i);
const gateSpaceWhy=i=>bigSpaceWhy('gate',0,i);

// ---------- the Gate on the map: a 64 px sprite that grows stage by stage ----------
function gateCanvas(k,on){const W=64,H=86,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 const cx=32,cy=44,R=25;
 // base slab
 r(1,75,62,11,'#0b101b');r(2,76,60,3,'#e8edf6');r(2,79,60,4,'#9aa6bd');r(2,83,60,2,'#4d5772');r(6,80,4,2,'#38bdf8');r(54,80,4,2,'#38bdf8');
 if(k>=1){r(8,69,48,7,'#0b101b');r(9,70,46,2,'#e8edf6');r(9,72,46,3,'#9aa6bd');for(const px of[4,16,44,56]){r(px-1,56,6,20,'#0b101b');r(px,57,4,18,'#cfd6e4');r(px+3,57,1,18,'#8a94aa');r(px+1,59,2,2,'#38bdf8')}}
 // the ring: lower half (Frame), full (Coolant loop)
 if(k>=2)for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){const dx=xx+.5-cx,dy=yy+.5-cy,d=Math.hypot(dx,dy);if(d<R-3||d>R+2)continue;if(k<3&&dy<0)continue;
  const lit=-.6*dx/R-.7*dy/R;x.fillStyle=d>R+1||d<R-2?'#0b101b':lit>.35?'#ffffff':lit>-.2?'#cfd6e4':'#8a94aa';x.fillRect(xx,yy,1,1)}
 if(k>=3){r(10,66,44,2,'#0b101b');r(11,66,42,1,'#38bdf8');r(cx-R-3,cy+4,3,24,'#38bdf8');r(cx+R+1,cy+4,3,24,'#38bdf8');r(cx-R-3,cy+4,1,24,'#bfe6ff')}
 if(k>=4)for(const[a,b]of[[cx,cy-R],[cx+R,cy],[cx,cy+R],[cx-R,cy]]){r(a-4,b-4,8,8,'#0b101b');r(a-3,b-3,6,6,'#ffd447');r(a-2,b-2,2,2,'#fff6a6')}
 if(k>=5)for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){const d=Math.hypot(xx+.5-cx,yy+.5-cy);if(d>=R-3)continue;const t=d/(R-3);x.fillStyle=t<.3?'#ffffff':t<.55?'#e0ccff':t<.8?'#b48cff':'#7a4fe0';x.fillRect(xx,yy,1,1)}
 // scaffolding while a stage is being built
 if(on&&k<5){for(const px of[1,60]){r(px,20,3,56,'#0b101b');r(px+1,21,1,54,'#ffd447');for(let yy=24;yy<74;yy+=8)r(px,yy,3,2,'#a07a10')}r(1,20,62,2,'#a07a10');r(2,20,60,1,'#ffd447')}
 c.lights=k>=1?[[5,59,2,2],[57,59,2,2]]:[];c.fx=null;c.core=null;return c}
function gateSprite(){SPR.gate=gateCanvas(S.gate?S.gate.stage:0,!!(S.gate&&S.gate.on));if(typeof DIM!=='undefined')delete DIM.gate}
THUMB.gate=gateCanvas(GATE_N,false).toDataURL();   // the build card and window icon show the finished Gate
gateSprite();
// the open portal shimmers; on Proxima b the night side is dark and the day side warm
const _drawV61=drawV35;
drawV35=function(pi){_drawV61(pi);
 if(pi===0&&gateIsOpen()){const e=gateAt();if(e){const[x,y]=tileXY(e.i),cx=x*TS+32,cy=TOP+y*TS+TS-86+44;for(let k=0;k<14;k++){const a=wt*1.6+k*.45,rr=(k*3.7+wt*9)%20;wx.globalAlpha=.7;R_(Math.round(cx+Math.cos(a)*rr),Math.round(cy+Math.sin(a)*rr),1,1,k%3?'#ffffff':'#f0abfc');wx.globalAlpha=1}}}
 // over the whole 40x40 world (Stage 6b): the left half of the world is day, the right half night
 if(pi===PROX&&S.pl[PROX].col){const p=S.pl[PROX],o=mapOff(p.size),X0=-o*TS,Y=TOP-o*TS,Hh=MW*TS,h=MW/2;
  wx.globalAlpha=.07;R_(X0,Y,h*TS,Hh,'#ff9a6a');wx.globalAlpha=.32;R_(X0+h*TS,Y,h*TS,Hh,'#0a0e28');wx.globalAlpha=1;
  for(let yy=0;yy<Hh;yy+=6)R_(X0+h*TS-1,Y+yy,2,3,'rgba(255,210,170,.45)');
  for(let k=0;k<60;k++){const sx=X0+h*TS+((k*53)%(h*TS)),sy=Y+((k*97)%Hh);wx.globalAlpha=.35+.3*Math.sin(wt*2+k);R_(sx,sy,1,1,'#ffffff');wx.globalAlpha=1}}};

// ---------- Proxima b: solar by side, upkeep at night, the planet tab ----------
const _mineTick61=mineTick;
mineTick=function(dt,w,r){_mineTick61(dt,w,r);const p=S.pl[PROX];if(!p.col)return;p.grid.forEach((g,i)=>{if(g&&g.t==='solar')g._xm=(g._xm||1)*(proxDay(i)?(trait(PROX,'bright')?2.5:2):1e-4)})};
const _upkeepOf61=upkeepOf;
upkeepOf=function(g,pi){const u=_upkeepOf61(g,pi);if(pi!==PROX||!u)return u;const i=S.pl[PROX].grid.indexOf(g);return i>=0&&!proxDay(i)?u*(trait(PROX,'mild')?1.5:2):u};
const _renderPlanets61=renderPlanets;
renderPlanets=function(){_renderPlanets61();if(S.won||S.pl[PROX].col)return;const t=document.querySelector(`.pl[data-p="${PROX}"]`);
 if(t)t.outerHTML=`<div class="pl lock${S.cur===PROX?' on':''}" data-p="${PROX}"><span class="dot" style="background:${PLANETS[PROX].col}"></span>${PLANETS[PROX].n} · Warp Gate</div>`};
const _showColonize61=showColonize;
showColonize=function(i){if(i!==PROX||S.won)return _showColonize61(i);const p=PLANETS[i];
 modal(`<h2><span style="display:inline-block;width:32px;height:32px;border-radius:50%;background:${p.col};flex:none"></span>${p.n}</h2><p>${p.d}</p><p>Open the <b>Warp Gate</b> on Luna to reach it.</p><div class="row2"><button class="btn" data-close>OK</button></div>`)};

// ---------- the Gate window ----------
const gateSrc=k=>PLANETS.findIndex(p=>p.u===k);
function gateWindow(){const G=S.gate,k=G.stage,st=GATE_STAGES[k],e=gateAt(),beams=e?S.beams.filter(b=>b.t===e.g.id).length:0;
 const rows=GATE_STAGES.map((s,j)=>`<div class="gst ${j<k?'done':j===k?'cur':''}"><span class="k">${j<k?'✓':j+1}</span><span><b>${s.n}</b><br><span class="rw">${s.what}</span></span></div>`).join('');
 let body='';
 if(gateIsOpen())body=`<p>The Warp Gate is open. Proxima b waits on the other side${S.pl[PROX].col?'':': colonize it from its planet tab'}.</p><div class="row2"><button class="btn g" id="gGo">${ic('rocket')}Go to Proxima b</button></div>`;
 else if(!G.on){const ok=!st.req||st.req();
  body=`<div class="sec">Stage ${k+1} · ${st.n}</div><p class="gcost">Start it: ${costHtml(st.pay)}</p><p class="gcost" style="font-size:13px">Then beam in: ${Object.entries(st.need).map(([c,n])=>`${ic(c)}${fmt(n)} ${RN[c]}`).join(' · ')}</p>
  ${ok?'':`<p class="mgnote">${st.reqTxt()}</p>`}<div class="row2"><button class="btn g" id="gStart"${ok?'':' disabled'}>Start stage ${k+1}</button></div>`}
 else body=`<div class="sec">Stage ${k+1} · ${st.n} · supply lines</div>`+Object.entries(st.need).map(([c,n])=>{const got=G.got[c]||0,src=gateSrc(c);
  return`<div class="gneed"><span>${ic(c)}<b>${RN[c]}</b><span class="v">${fmt(got)} / ${fmt(n)}</span></span><div class="chbar"><i style="width:${Math.min(100,100*got/n)}%"></i></div>
  <span class="rw">${src===0?`Beam it in from a Storage on Luna, or take it from your Storages now.${S.lq>=1&&got<n?`</span><div class="row2"><button class="btn g" id="gTake">Take ${fmt(Math.min(Math.floor(S.lq),n-got))} from Storage</button></div><span>`:''}`:`Mined on ${PLANETS[src].n}: beam it into an Orbital Relay there, link it to an Orbital Relay on Luna, and beam from that relay into the Gate.`}</span></div>`}).join('')
  +`<p style="font-size:12px;color:#94A3B8">${beams?`${beams} beam${beams>1?'s':''} into the Gate.`:'No beams into the Gate yet: tap a Storage or an Orbital Relay on Luna, then Beam, then the Gate.'} Beam deliveries keep running while you're away (up to 2 hours), and a stage can finish then; starting the next stage waits for you.</p>`;
 modal(`<h2>${img('gate')}<span>Warp Gate<br><span style="font-size:12px;color:#94A3B8;font-weight:600">${gateIsOpen()?'Open':`Stage ${Math.min(GATE_N,k+1)} of ${GATE_N}${G.on?' · building':''}`}</span></span></h2>${rows}${body}<div class="row2"><button class="btn" data-close>Close</button></div>`);
 const b=$('gStart');if(b)b.onclick=()=>{if(st.req&&!st.req())return;if(!canPay(st.pay)){sfx('err');toast('Not enough resources');return}pay(st.pay);G.on=true;G.got={};gateSprite();sfx('up');vibe(30);renderRes();save();gateWindow()};
 const tk=$('gTake');if(tk)tk.onclick=()=>gateTake();
 const go=$('gGo');if(go)go.onclick=()=>{closeModal();S.cur=PROX;sel=null;renderAll();if(!S.pl[PROX].col)showColonize(PROX)}}
const _openTile61=openTile;openTile=function(i){const g=P().grid[i];if(g&&g.t==='gate'&&S.cur===0)return gateWindow();return _openTile61(i)};

// ---------- the Gate opens ----------
function gateOpened(){gateSprite();const st=typeof chStats==='function'?chStats(4):[];
 const cards=st.map(([i,t])=>`<div class="ccard">${i}<span>${t}</span></div>`).join('')+`<div class="ccard">${ic('star')}<span>Star Ranks begin: +3% production each</span></div><div class="ccard"><span class="cdot" style="background:${PLANETS[PROX].col}"></span><span>Proxima b can be colonized</span></div>`;
 setTimeout(()=>{celebOpen({kind:'planet',pi:PROX,title:'WARP GATE OPEN',sub:`Chapter ${GATE_N} of ${GATE_N} complete · the ninth world is in reach`,cards,col:'#f0abfc',glow:'#ffffff',share:'The Warp Gate is open'});
  const el=document.querySelector('#celeb .cbox');if(el)el.classList.add('chap')},600);renderPlanets()}

// ---------- guide ----------
TUTS.gate={n:'The Warp Gate',when:()=>S.stage>=B.gate.st&&!count('gate')&&S.cur===0,steps:[
 {text:'Chapter 5: the <b>Warp Gate</b>. Place it on Luna (it needs a free 2×2 space), then tap it to start its first stage.',at:()=>$q('.bb[data-t="gate"]'),btn:'Got it'},
 {text:'Each stage asks for crystals by <b>beam</b>: Lunar Quartz from a Storage, other worlds\' crystals through Orbital Relays to a relay on Luna. Deliveries by beam keep running while you\'re away (up to 2 hours).',at:()=>null,btn:'Got it'}]};
TUTS.proxima={n:'Proxima b: day and night',when:()=>S.cur===PROX&&S.pl[PROX].col,steps:[
 {text:'Proxima b always shows the same face to its sun. The <b>day side</b> (left) doubles solar but is too hot for farms; the <b>night side</b> (right) has no solar and double upkeep, but it holds the <b>Starlight Shards</b>.',at:()=>null,btn:'Got it'}]};

window.__SC.gate={gateTake,GATE_STAGES,gateSprite,gateIsOpen,gateNeed,gateCheck,gateWindow,gateAt,gateFoot,gateReserved,gateSpaceWhy,gateOpened,proxDay,PROX,get S(){return S.gate}};
