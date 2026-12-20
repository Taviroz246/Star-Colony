// ================= STAR COLONY 3.5 Stage 6b part 3: rare minerals, finds in the mist, planet boosts =================
// Every planet has one rare mineral (RARE[pi]). It is found only in the open world's rings (js/world.js), never in the
// 20x20 core: rare deposits (an ordinary Crystal Extractor mines one at a quarter of the usual rate), stray crystals
// (the astronaut picks them up by walking over them) and wrecks (tap one in Explore: the astronaut walks over and
// searches it). Outer rings hold more and richer finds; some only show when the astronaut comes close.
// Rare minerals travel by beam beside the ordinary crystal (g.rb in Extractors, Relays and Splitters) and are never
// lost on the way: a target that can't take them leaves them where they are. A Storage banks them into the colony
// stock (S[k], no cap); a Trade Hub sells them. Spent on that planet's boost (3 levels, that planet only) and on
// Warp Gate and megaproject stages 3-5 (a stage's `pay`, taken when it starts: stages already started are not touched).
// Save: S[k] for each rare mineral, S.pb (boost level per planet), p.finds {tile: 1 seen, 2 taken}, p.rdep {key: left}.

const RARE=['msil','garn','pearl','lglass','amber','jade','viron','topaz','opal'];
Object.assign(RN,{msil:'Moonsilver',garn:'Ember Garnet',pearl:'Abyss Pearl',lglass:'Lava Glass',amber:'Haze Amber',jade:'Verdant Jade',viron:'Void Iron',topaz:'Acid Topaz',opal:'Twilight Opal'});
const RCOL={msil:['#ffffff','#b9ccff','#5f72d6'],garn:['#ffd6c8','#ff5a3c','#9a1f12'],pearl:['#ffffff','#cdeeff','#6fa8d0'],lglass:['#fff0a0','#ff8a2a','#7a2410'],
 amber:['#fff3c4','#f5b041','#9a5a12'],jade:['#d9ffe8','#3ccf7c','#137a43'],viron:['#e0e4ee','#7a8296','#2f3442'],topaz:['#fffbd0','#e8d84a','#8a7a12'],opal:['#ffe8ff','#c9a7ff','#6a4ac9']};
Object.assign(CRYCOL,RCOL);
for(const k of RARE){const[a,b,c]=RCOL[k];I[k]=`<path d="M9 4h14l7 8-14 17L2 12z" fill="${b}"/><path d="M9 4h14l-7 8z" fill="${a}"/><path d="M2 12h28L16 29z" fill="${c}"/><path d="M9 4l7 8-14 0z" fill="${a}" opacity=".7"/><path d="M16 12l-4 13" stroke="${a}" stroke-width="1.4" opacity=".8"/>`}
const RSELL=40;for(const k of RARE)SELL[k]=RSELL;                             // credits each at a Trade Hub
const RARE_RATE=.25,RD_REGEN=.02;
// per ring (1..4, inner to outer): how many of each find, and how rich
const RING_N={d:[1,1,2,2],w:[2,2,3,3],s:[5,6,6,7]};
const RD_MAX=[120,200,300,450],STRAY_AMT=[4,6,9,12];
const WRECK=[{cr:1500,mi:300,r:8},{cr:4000,mi:600,r:12},{cr:9000,circ:15,r:18},{cr:20000,hull:20,circ:10,r:25}];

// ---------- where the finds are (made once per planet, when its world has opened) ----------
const FD={};
const worldOpen=pi=>S.pl[pi].core!==undefined&&S.pl[pi].size===MW;
function finds(pi){if(!worldOpen(pi))return null;if(FD[pi])return FD[pi];
 const L=[],at=new Map(),byKey={},c=(MW-1)/2,taken=[];
 const ok=(x,y)=>{const i=y*MW+x;if(DEPOS[pi].has(x+','+y)||(pi!==7&&isVent(pi,i)))return false;return!taken.some(([a,b])=>Math.abs(a-x)<=1&&Math.abs(b-y)<=1)};
 for(let r=1;r<=4;r++){const T=[];for(let y=0;y<MW;y++)for(let x=0;x<MW;x++)if(ringOf(x,y)===r)T.push([x,y,Math.atan2(y-c,x-c)]);
  // the kinds, mixed so each kind is spread around the ring
  const K=[];for(const k of['d','w','s'])for(let j=0;j<RING_N[k][r-1];j++)K.push(k);
  const key=K.map((q,j)=>h01(pi*911+r*37+j*13));K.forEach((q,j)=>K[j]=[q,key[j]]);K.sort((a,b)=>a[1]-b[1]);K.forEach((q,j)=>K[j]=q[0]);
  const n=K.length,seen={d:0,w:0,s:0},rot=h01(pi*53+r*7)*2*Math.PI;
  K.forEach((k,j)=>{const a0=((j+.5)/n)*2*Math.PI-Math.PI+rot;let best=null,bd=1e9;
   for(const[x,y,a]of T){if(!ok(x,y))continue;let d=Math.abs(((a-a0)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);d+=h01(pi*7+x*131+y*17+j)*.3;if(d<bd){bd=d;best=[x,y]}}
   if(!best)return;const[x,y]=best,i=y*MW+x,q=seen[k]++;taken.push(best);
   const f={i,x,y,r,k,hid:k==='s'?q%3===2:k==='w'?r>=3&&q===RING_N.w[r-1]-1:false};L.push(f);at.set(i,f);if(k==='d')byKey['R'+x+','+y]=f})}
 return FD[pi]={L,at,byKey}}
const PF=pi=>S.pl[pi].finds||(S.pl[pi].finds={});
const findAt=(pi,ax,ay)=>{const F=finds(pi);return F?F.at.get(ay*MW+ax)||null:null};
const shown=(pi,f)=>PF(pi)[f.i]!==2&&isOpen(pi,f.i)&&(!f.hid||PF(pi)[f.i]>=1);
// a found rare deposit counts as a deposit (Extractors stand on it; js/v35.js mines it as rare: its key starts with R)
const _depKey68=depKey;
depKey=function(pi,x,y){const k=_depKey68(pi,x,y);if(k||!worldOpen(pi))return k;const f=findAt(pi,x,y);return f&&f.k==='d'&&PF(pi)[f.i]>=1?'R'+x+','+y:null};
const rdMax=(pi,k)=>{const F=finds(pi),f=F&&F.byKey[k];return f?RD_MAX[f.r-1]:RD_MAX[0]};
const rdAmt=(pi,k)=>{const d=S.pl[pi].rdep||(S.pl[pi].rdep={});return d[k]===undefined?rdMax(pi,k):d[k]};

// ---------- mining (called from js/v35.js mineTick for an Extractor on a rare deposit) ----------
function rareMine(g,pi,k,w,r,dt){const d=B[g.t],nm=RN[RARE[pi]];g.rb=g.rb||0;const cap=bufCap(g);
 if(g.rb>=cap-1e-6){g._idle=outsOf(g.id).length?'Its beams can\'t take more':`Full: link a beam to move its ${nm}`;g._rate=0;return}
 const want=d.mine*LM[g.l]*w*(d.en<0?r:1)*(1+(S.netb||0))*(g._xm||1)*(g._adj||1)*RARE_RATE*dt,amt=rdAmt(pi,k),got=Math.max(0,Math.min(want,amt,cap-g.rb));
 S.pl[pi].rdep[k]=amt-got;g.rb+=got;g._rate=got/dt;if(amt<.05)g._idle='Rare deposit empty: it refills slowly'}
function rareLines(g,pi,k,line){const u=RARE[pi],nm=RN[u];
 line(u,`${nm} deposit ${fmt(rdAmt(pi,k))} / ${rdMax(pi,k)} · refills ${RD_REGEN}/s`);
 line(u,`Mining ${(g._rate||0).toFixed(2)} ${nm}/s (rare: a quarter of the usual rate) · holds ${fmt(g.rb||0)} / ${bufCap(g)}`);
 line('scan','Beam it to a Storage (kept), a Relay or Splitter, or a Trade Hub (sold)')}
// beams: after the ordinary crystals, every source with rare mineral sends it on. Only what fits is sent.
function rarePulse(){const src=[];each((g,pi)=>{if(g.dis<=0&&(g.rb||0)>1e-6&&(isMiner(g)||isHub(g)))src.push({g,pi})});
 src.sort((a,b)=>(isHub(a.g)?1:0)-(isHub(b.g)?1:0));
 const room=t=>t.t==='market'||isStore(t)?1e9:isHub(t)?Math.max(0,bufCap(t)-(t.buf||0)-(t.rb||0)):0;
 for(const{g,pi}of src){const outs=outsOf(g.id).filter(b=>!beamProblem(b)&&room(IX[b.t].g)>1e-6);if(!outs.length)continue;const k=RARE[pi],cap=perPulse(g),share=g.rb/outs.length;
  for(const b of outs){const t=IX[b.t].g,s=Math.min(share,cap*BT[b.tier||1],room(t));if(s<=1e-6)continue;g.rb-=s;
   if(isStore(t)){S[k]=(S[k]||0)+s;S._rIn=(S._rIn||0)+s}else if(isHub(t))t.rb=(t.rb||0)+s;else{const c=s*RSELL*HUBMUL[t.l||1];S.cr+=c;S._soldIn=(S._soldIn||0)+c}
   b._got=(b._got||0)+s;b._t=wt;b._ok=1;b._fl=(b._fl||0)+s/PULSE*.6}}}
const _pulse68=pulse;pulse=function(){_pulse68();rarePulse()};

// ---------- planet boosts ----------
const PB_COST=[40,120,300],PB_F=[0,.4,.7,1];                                // a level's share of the full boost
const pc=v=>Math.round(v);
const PB=[f=>`Storages on Luna hold +${pc(25*f)}%`,f=>`Refineries on Mars +${pc(15*f)}%`,f=>`Hydro Farms and O2 Generators on Europa +${pc(10*f)}%`,
 f=>`Energy on Io +${pc(10*f)}% · eruptions ${pc(30*f)}% rarer`,f=>`Titan's haze takes ${pc(15*f)}% less from solar`,f=>`Housing on Gaia +${pc(8*f)}%`,
 f=>`Beam range on Ceres +${+(f).toFixed(1)} tiles`,f=>`Platforms on Venus ${pc(20*f)}% cheaper · corrosion ${pc(20*f)}% slower`,f=>`Night-side upkeep on Proxima b ${pc(15*f)}% lower`];
const pbL=pi=>(S.pb&&S.pb[pi])||0,pbF=pi=>PB_F[pbL(pi)];
function pbBuy(pi){const L=pbL(pi),k=RARE[pi];if(L>=3)return false;const c=PB_COST[L];
 if((S[k]||0)<c){sfx('err');toast(`Needs ${c} ${RN[k]}`);return false}
 S[k]-=c;S.pb=S.pb||RARE.map(()=>0);S.pb[pi]=L+1;sfx('up');vibe(30);toast(`<b>${PLANETS[pi].n} boost, level ${L+1}</b><br><span style="font-size:12px">${PB[pi](PB_F[L+1])}</span>`);renderRes();save();return true}
// the effects: transient multipliers set every tick (Luna Storages, Mars Refineries, Ceres range before the beams;
// Europa, Io, Titan after the others are set), plus Gaia housing (calc), Io eruptions, Venus Platforms and upkeep
const _mineTick68=mineTick;
mineTick=function(dt,w,r){const fL=pbF(0),fM=pbF(1),fC=pbF(6);
 each((g,pi)=>{if(g._sm||fL)g._sm=pi===0&&g.t==='store'&&fL?1+.25*fL:undefined;if(g._pb||fM)g._pb=pi===1&&g.t==='refin'&&fM?1+.15*fM:undefined;if(g._rx||fC)g._rx=pi===6&&fC?fC:undefined});
 S.pl.forEach((p,pi)=>{const d=p.rdep;if(!d)return;for(const k in d){d[k]+=RD_REGEN*dt;if(d[k]>=rdMax(pi,k))delete d[k]}});
 _mineTick68(dt,w,r);
 const fE=pbF(2),fI=pbF(3),fT=pbF(4);if(!fE&&!fI&&!fT)return;
 each((g,pi)=>{if(pi===2&&fE&&(g.t==='farm'||g.t==='oxy'))g._xm=(g._xm||1)*(1+.1*fE);
  else if(pi===3&&fI&&B[g.t].en>0)g._xm=(g._xm||1)*(1+.1*fI);
  else if(pi===4&&fT&&g.t==='solar'){const m0=pmod(4,'solar');if(m0>0)g._xm=(g._xm||1)*(1-(1-m0)*(1-.15*fT))/m0}})};
const _calc68=calc;
calc=function(){const c=_calc68(),f=pbF(5);if(f&&S.pl[5].col)S.pl[5].grid.forEach(g=>{if(!g||g.dis>0)return;const d=B[g.t];if(d.cap)c.cap+=d.cap*LM[g.l]*1.2*capBoost()*(g._adj||1)*.08*f});return c};
const _dzPlan68=dzPlan;dzPlan=function(k){if(k==='erupt'&&Math.random()<.3*pbF(3))return null;return _dzPlan68(k)};
const _costOf68=costOf;costOf=function(t,pi){const c=_costOf68(t,pi);if(t!=='plat'||!pbF(7))return c;return Object.assign({},c,{cr:Math.ceil((c.cr||0)*(1-.2*pbF(7)))})};
const _upkeepOf68=upkeepOf;
upkeepOf=function(g,pi){let u=_upkeepOf68(g,pi);if(!u)return u;
 if(pi===7&&pbF(7)){const c=trait(7,'still')?1.5:2;u=u/c*(1+(c-1)*(1-.2*pbF(7)))}
 else if(pi===8&&pbF(8)){const i=S.pl[8].grid.indexOf(g);if(i>=0&&!proxDay(i))u*=1-.15*pbF(8)}return u};

// ---------- the Warp Gate and megaprojects: stages 3-5 also take rare minerals (when the stage starts) ----------
Object.assign(GATE_STAGES[2].pay,{pearl:30});Object.assign(GATE_STAGES[3].pay,{lglass:40});Object.assign(GATE_STAGES[4].pay,{msil:60});
for(const t in MEGAS){const k=RARE[MEGAS[t].pi];[2,3,4].forEach((s,j)=>{MEGAS[t].stages[s].pay[k]=[20,35,60][j]})}

// ---------- the astronaut finds things ----------
const FX=[];                                                                   // floating words on the map
function fxAt(f,txt,col){FX.push({x:f.x*TS+TS/2,y:TOP+f.y*TS,t:wt,txt,col:col||'#fff3a6'})}

function findTick(dt){const pi=S.cur;if(!S.pl[pi].col)return;const F=finds(pi);if(!F)return;const st=PF(pi),k=RARE[pi],nm=RN[k];
 const A=exploring&&AST&&AST.pi===pi&&!arrive&&AST.state!=='hidden'?AST:null;let told=false;
 for(const f of F.L){if(st[f.i]===2)continue;const open=isOpen(pi,f.i);if(!open)continue;
  if(f.k==='d'){if(!st[f.i]){st[f.i]=1;GC=null;S._rdep=1;S.found=(S.found||0)+1;fxAt(f,'Found! '+nm+' deposit',RCOL[k][1]);if(!told){told=true;sfx('scan');toast(`<b>Found! A ${nm} deposit</b><br><span style="font-size:12px">Build a Crystal Extractor on it</span>`)}}continue}
  const near=A?Math.hypot(A.x-f.x,A.y-f.y):99;
  if(f.hid&&!st[f.i]){if(near>1.6)continue;st[f.i]=1;fxAt(f,f.k==='w'?'A buried wreck!':'Something glints here!');sfx('scan')}
  if(f.k==='w')S._wkSeen=1;
  if(f.k==='s'&&near<=1.05){const a=STRAY_AMT[f.r-1];S[k]=(S[k]||0)+a;st[f.i]=2;S.found=(S.found||0)+1;fxAt(f,`+${a} ${nm}`,RCOL[k][1]);sfx('coin');spawn('spark',f.x*TS+TS/2,TOP+f.y*TS+TS/2,8)}
  if(f.k==='w'&&A&&(near<.5||(A._wreck===f.i&&!A.path.length&&near<=1.6)))searchWreck(pi,f)}}
function searchWreck(pi,f){const W=WRECK[f.r-1],k=RARE[pi],st=PF(pi),got=[];st[f.i]=2;if(AST)AST._wreck=null;S.found=(S.found||0)+1;S.wrecks=(S.wrecks||0)+1;
 for(const q in W){const key=q==='r'?k:q;S[key]=(S[key]||0)+W[q];got.push(`${ic(key)}${fmt(W[q])}`)}
 fxAt(f,'Wreck searched!');sfx('good');vibe(20);spawn('smoke',f.x*TS+TS/2,TOP+f.y*TS+TS/2,10);
 toast(`<b>Wreck searched</b><br><span style="font-size:12px">${got.join(' ')}</span>`);renderRes();save()}
let ringT=0;
function ringCleared(pi,r){let a=0,b=0;for(let y=0;y<MW;y++)for(let x=0;x<MW;x++)if(ringOf(x,y)===r&&(pi===7||!isVent(pi,y*MW+x))){b++;if(!fogged(pi,x,y))a++}return b&&a>=b*.9}
const _worldTick68=worldTick;worldTick=function(dt){_worldTick68(dt);if(!started||!S)return;findTick(dt);
 if(!S.exR1&&exploring&&(ringT+=dt)>1){ringT=0;if(worldOpen(S.cur)&&ringCleared(S.cur,1))S.exR1=1}};
// a visible wreck can't be walked through; tapping one walks next to it and searches it
const _walkable68=walkable;
walkable=function(pi,ax,ay){if(!_walkable68(pi,ax,ay))return false;const f=findAt(pi,ax,ay);return!(f&&f.k==='w'&&shown(pi,f))};
const _walkTo68=walkTo;
walkTo=function(ax,ay){if(AST)AST._wreck=null;const ok=_walkTo68(ax,ay);if(ok&&AST){const f=findAt(AST.pi,ax,ay);if(f&&f.k==='w'&&shown(AST.pi,f))AST._wreck=f.i}return ok};
// nothing gets built on (or moved onto, also in Layout: js/v31.js) a wreck that hasn't been searched
function wreckAt(pi,x,y){if(!worldOpen(pi))return false;const f=findAt(pi,x,y);return!!f&&f.k==='w'&&PF(pi)[f.i]!==2&&isOpen(pi,y*MW+x)}
const _tileClick68=tileClick;
tileClick=function(i){if(!exploring&&(sel||moving!==null)&&worldOpen(S.cur)){const[x,y]=tileXY(i),f=findAt(S.cur,x,y);
  if(f&&f.k==='w'&&PF(S.cur)[f.i]!==2&&isOpen(S.cur,i)&&!P().grid[i]){sfx('err');toast(shown(S.cur,f)?'A wreck lies here: search it in Explore first':'Something is buried here: explore it first');return}}
 return _tileClick68(i)};window.__SC.tileClick=tileClick;

// ---------- drawing (world px; called from js/explore.js under the astronaut) ----------
function drawFinds(pi){const F=finds(pi);if(!F)return;const k=RARE[pi],c=RCOL[k],st=PF(pi),p=S.pl[pi];
 for(const f of F.L){if(!shown(pi,f))continue;const X=f.x*TS,Y=TOP+f.y*TS,bob=Math.round(Math.sin(wt*2+f.i));
  if(f.k==='d'){if(p.grid[f.i]){R_(X+23,Y+23,6,6,'#0f1424');R_(X+24,Y+24,4,4,c[1]);R_(X+24,Y+24,2,2,c[0]);continue}
   wx.globalAlpha=.3+.15*Math.sin(wt*2.4+f.i);R_(X+2,Y+4,28,24,c[1]);wx.globalAlpha=1;
   {const a=(Math.sin(wt*3+f.i)+1)/2,q=Math.round(a*2);for(const[cx,cy,dx,dy]of[[X,Y,1,1],[X+TS,Y,-1,1],[X,Y+TS,1,-1],[X+TS,Y+TS,-1,-1]]){R_(cx+(dx<0?-6:0)+dx*q,cy+(dy<0?-2:0)+dy*q,6,2,c[0]);R_(cx+(dx<0?-2:0)+dx*q,cy+(dy<0?-6:0)+dy*q,2,6,c[0])}}
   R_(X+7,Y+9,7,15,'#0f1424');R_(X+8,Y+10,5,13,c[2]);R_(X+9,Y+10,2,13,c[0]);
   R_(X+14,Y+4,7,20,'#0f1424');R_(X+15,Y+5,5,18,c[1]);R_(X+16,Y+5,2,18,c[0]);
   R_(X+20,Y+11,6,13,'#0f1424');R_(X+21,Y+12,4,11,c[2]);R_(X+21,Y+12,1,11,c[1]);
   if((wt*.9+f.i*.31)%2.2<.3){R_(X+16,Y+3,5,1,'#ffffff');R_(X+18,Y+1,1,5,'#ffffff')}continue}
  if(f.k==='s'){R_(X+9,Y+24,14,3,'rgba(0,0,0,.3)');
   R_(X+12,Y+11+bob,6,13,'#0f1424');R_(X+13,Y+12+bob,4,11,c[1]);R_(X+13,Y+12+bob,2,11,c[0]);
   R_(X+18,Y+16+bob,4,8,'#0f1424');R_(X+18,Y+17+bob,3,6,c[2]);R_(X+8,Y+18+bob,4,6,'#0f1424');R_(X+9,Y+19+bob,3,5,c[2]);
   if((wt*1.3+f.i*.37)%2<.3){R_(X+13,Y+9+bob,5,1,'#ffffff');R_(X+15,Y+7+bob,1,5,'#ffffff')}continue}
  // a wreck: a crashed pod, a broken fin, a wisp of smoke, and a glint of the rare mineral
  R_(X+2,Y+24,28,4,'rgba(0,0,0,.35)');R_(X+4,Y+12,23,13,'#0f1424');R_(X+5,Y+13,21,11,'#7b88a6');R_(X+5,Y+13,21,2,'#a9b4cc');R_(X+5,Y+19,21,2,'#ff9f43');
  R_(X+19,Y+15,5,3,'#1e3a5f');R_(X+20,Y+15,2,1,'#7dd3fc');R_(X+1,Y+9,6,5,'#0f1424');R_(X+2,Y+10,4,3,'#5d647e');R_(X+26,Y+22,4,3,'#5d647e');R_(X+0,Y+23,3,2,'#5d647e');
  R_(X+9,Y+16,3,3,'#3a3f55');R_(X+13,Y+21,2,2,'#3a3f55');
  for(let q=0;q<2;q++){const ph=(wt*.45+q*.5+f.i*.13)%1;wx.globalAlpha=.45*(1-ph);R_(Math.round(X+9+ph*5),Math.round(Y+10-ph*14),3,3,'#aab3c8');wx.globalAlpha=1}
  R_(X+14,Y+3+bob,5,5,'#0f1424');R_(X+15,Y+4+bob,3,3,c[1]);R_(X+15,Y+4+bob,1,1,'#ffffff')}
 // floating words
 for(let j=FX.length-1;j>=0;j--){const e=FX[j],a=(wt-e.t)/2.2;if(a>=1||a<0){FX.splice(j,1);continue}
  wx.save();wx.globalAlpha=Math.min(1,(1-a)*1.6);wx.font='bold 9px ui-monospace,Menlo,Consolas,monospace';wx.textAlign='center';wx.textBaseline='bottom';
  const y=Math.round(e.y-4-a*22),w=wx.measureText(e.txt).width;wx.fillStyle='rgba(5,8,16,.8)';wx.fillRect(Math.round(e.x-w/2-3),y-11,Math.ceil(w)+6,12);wx.fillStyle=e.col;wx.fillText(e.txt,Math.round(e.x),y);wx.restore()}}

// ---------- the planet card: its rare mineral, what has been found, the boost ----------
const _planetInfo68=planetInfo;
planetInfo=function(i){_planetInfo68(i);const p=S.pl[i];if(!p.col)return;const box=$('mbox'),k=RARE[i],L=pbL(i),F=finds(i),st=PF(i);
 const sec=[...box.querySelectorAll('.sec')].find(e=>e.textContent==='Colony');
 if(p.core!==undefined&&sec&&sec.nextElementSibling)sec.nextElementSibling.innerHTML=sec.nextElementSibling.innerHTML.replace(/\d+×\d+ land/,`${p.core}×${p.core} land · world ${MW}×${MW}`);
 const cnt=q=>{let a=0,b=0;if(F)for(const f of F.L)if(f.k===q){b++;if(q==='d'?st[f.i]>=1:st[f.i]===2)a++}return`${a}/${b}`};
 const h=`<div class="sec">Rare mineral</div><div class="brk"><div>${ic(k)}${RN[k]}<span class="v">${fmt(S[k]||0)} held</span></div>`+
  (F?`<div>${ic('scan')}Found<span class="v">deposits ${cnt('d')} · wrecks ${cnt('w')} · crystals ${cnt('s')}</span></div>`:`<div>${ic('scan')}<span>Explore the mist around ${PLANETS[i].n} to find it</span></div>`)+`</div>`+
  `<div class="sec">Planet boost · level ${L}/3</div><p style="font-size:13px">${L?PB[i](PB_F[L]):'Not boosted yet.'}${L<3?`<br><span style="color:#9aa6d6">Next: ${PB[i](PB_F[L+1])}</span>`:''}</p>`+
  (L<3?`<div class="row2"><button class="btn g${(S[k]||0)>=PB_COST[L]?' ready':' dim'}" id="pbBuy">${ic(k)}Boost · ${fmt(PB_COST[L])} ${RN[k]}</button></div>`:'');
 box.querySelector('h2').insertAdjacentHTML('afterend',h);   // at the top: the boost button shows without scrolling
 const b=$('pbBuy');if(b)b.onclick=()=>{if(pbBuy(i))planetInfo(i)}};

// ---------- the chips row and resource info ----------
const _renderRes68=renderRes;
renderRes=function(){_renderRes68();pbBadges();const u=$('uniq');if(!u||!S)return;for(const k of RARE)if((S[k]||0)>=1)u.insertAdjacentHTML('beforeend',`<div class="u panel" data-k="${k}">${ic(k)}${fmt(S[k])}</div>`)};
// a small badge on a planet's tab while a boost level is affordable
const pbReady=pi=>S.pl[pi].col&&pbL(pi)<3&&(S[RARE[pi]]||0)>=PB_COST[pbL(pi)];
function pbBadges(){if(!S)return;for(let pi=0;pi<RARE.length;pi++){const t=document.querySelector(`#planets .pl[data-p="${pi}"]`);if(!t)continue;const b=t.querySelector('.pbb'),ok=pbReady(pi);
 if(ok&&!b)t.insertAdjacentHTML('beforeend','<span class="badge pbb" title="A planet boost is ready">▲</span>');else if(!ok&&b)b.remove()}}
const _renderPlanets68=renderPlanets;renderPlanets=function(){_renderPlanets68();pbBadges()};
const _resInfo68=resInfo;
resInfo=function(k){if(!RARE.includes(k))return _resInfo68(k);const pi=RARE.indexOf(k);
 modal(`<h2>${ic(k)}${RN[k]}</h2><p>${PLANETS[pi].n}'s rare mineral. You have <b>${fmt(S[k]||0)}</b>.</p>
 <div class="sec">Where it comes from</div><p style="font-size:13px">Only in the mist around ${PLANETS[pi].n}: rare deposits (a Crystal Extractor mines a quarter as fast as usual; beam it to a Storage), stray crystals and wrecks your astronaut finds in Explore. Outer rings hold more.</p>
 <div class="sec">What it is for</div><p style="font-size:13px">${PLANETS[pi].n}'s planet boost (in its planet card), Warp Gate and megaproject stages, or sell it at a Trade Hub for ${RSELL} credits each.</p>
 <div class="row2"><button class="btn" data-close>Close</button></div>`)};

// ---------- guides ----------
const rareHere=()=>RN[RARE[S.cur]];
TUTS.rareDep={n:'Rare deposits',when:()=>!!S._rdep,steps:[
 {get text(){return`You found a <b>${rareHere()}</b> deposit: ${PLANETS[S.cur].n}'s rare mineral. Build a <b>Crystal Extractor</b> on it. It mines a quarter as fast as usual. Beam it to a <b>Storage</b> to keep it, or to a <b>Trade Hub</b> to sell it (${RSELL} credits each).`},at:()=>null,btn:'Got it'}]};
TUTS.wreck={n:'Wrecks and stray crystals',when:()=>exploring&&!!S._wkSeen,steps:[
 {get text(){return`A <b>wreck</b>! Tap it: your astronaut walks over and searches it for credits, minerals or parts, and some ${rareHere()}. Glinting <b>stray crystals</b> are picked up just by walking over them. The outer rings hold more, and some finds only show up close.`},at:()=>null,btn:'Got it'}]};
const boostReady=()=>RARE.findIndex((k,pi)=>S.pl[pi].col&&(S[k]||0)>=PB_COST[0]&&!pbL(pi));
TUTS.boost={n:'Planet boosts',when:()=>boostReady()>=0,steps:[
 {get text(){const pi=Math.max(0,boostReady());return`You have enough <b>${RN[RARE[pi]]}</b> for a <b>planet boost</b>. Open ${PLANETS[pi].n}'s card (tap its tab while it's selected) and buy one: it helps ${PLANETS[pi].n} only. ${PB[pi](1)} at level 3.`},
  at:()=>{const pi=boostReady();return pi>=0?document.querySelector(`#planets .pl[data-p="${pi}"]`):null},btn:'Got it'}]};

// ---------- save ----------
function rare68(s){for(const k of RARE)if(typeof s[k]!=='number')s[k]=0;if(!Array.isArray(s.pb))s.pb=RARE.map(()=>0);while(s.pb.length<RARE.length)s.pb.push(0);
 for(const p of s.pl){if(!p.finds||typeof p.finds!=='object')p.finds={};if(!p.rdep||typeof p.rdep!=='object')p.rdep={}}return s}
const _newState68=newState;newState=function(){return rare68(_newState68())};
const _upgradeSave68=upgradeSave;upgradeSave=function(s){return rare68(_upgradeSave68(s))};
rare68(S);

window.__SC.rare={ringCleared,wreckAt,pbReady,pbBadges,RARE,RN_:k=>RN[k],RING_N,RD_MAX,STRAY_AMT,WRECK,PB_COST,PB_F,PB,finds,findAt,shown,PF,rdAmt,rdMax,pbBuy,pbL,pbF,findTick,searchWreck,FD};
