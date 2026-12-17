// ================= STAR COLONY 3.5: megaprojects (Stage 6, part 3) =================
// Four giant 3x3 structures built on the map in 5 stages each, fed like the Warp Gate (js/gate.js): credits and parts
// from stock start a stage, then its crystals arrive by beam (the planet's own crystal from a Storage, other worlds'
// through an Orbital Relay on that planet). Every stage adds pieces you can see and a lasting bonus:
//  Space Elevator  (Luna, from Interplanetary)    +3% housing everywhere, colony ships 5% cheaper, per stage
//  Dyson Swarm     (Venus, from the Galactic Hub)  +5% energy per stage (the old Dyson Ring building is retired)
//  Galactic Beacon (Proxima b, after the Gate)     +2 happiness and visitors 8% sooner, per stage
//  Starlight Array (Proxima b, after the Gate)     +5% research per stage; it runs on Starlight Shards
// Costs are data (MEGAS[t].stages: `pay` from stock, `need` by beam) so later materials can be added to either.
// The 3.1 megaproject funding menu is gone; Goals lists the megaprojects and takes you to them.
// Saved: S.mp {t: {stage, on, got}}. (S.mega, the 3.1 funding, is no longer used.)
const MEGA_N=5;
const MEGAS={
 elev:{n:'Space Elevator',pl:'luna',pi:0,st:5,H:190,col:'#7dd3fc',where:'Luna',d:'A cable from Luna\'s surface to orbit.',
  perk:s=>`+${3*s}% housing everywhere · colony ships ${5*s}% cheaper`,each:'+3% housing everywhere and colony ships 5% cheaper',
  stages:[{n:'Anchor',what:'A heavy anchor block on the surface',pay:{cr:50000,hull:60},need:{lq:600}},
   {n:'Tether',what:'The cable, all the way up',pay:{cr:90000,circ:80},need:{lq:800,rm:500}},
   {n:'Climber',what:'A cargo climber and its guide rails',pay:{cr:140000,hull:100,cryo:60},need:{grav:600,ice:500}},
   {n:'Support towers',what:'Two braced towers steady the cable',pay:{cr:200000,hull:150},need:{lq:1200,mag:600}},
   {n:'Orbital port',what:'A station at the top, with solar wings',pay:{cr:300000,circ:150,cryo:100},need:{he:800,bio:400}}]},
 swarm:{n:'Dyson Swarm',pl:'venus',pi:7,st:6,H:130,col:'#ffc42e',where:'Venus',d:'A cloud of solar collectors launched from Venus.',
  perk:s=>`+${5*s}% energy`,each:'+5% energy',
  stages:[{n:'Collector works',what:'A factory and a hangar for the collectors',pay:{cr:150000,circ:100},need:{sulf:800}},
   {n:'Launch rail',what:'A rail and the first mirrors in the sky',pay:{cr:220000,hull:120},need:{sulf:1000,lq:600}},
   {n:'Swarm ring',what:'A ring of mirrors around the sun',pay:{cr:300000,cryo:150},need:{sulf:1200,mag:800}},
   {n:'Power beams',what:'Beams carry the sunlight down',pay:{cr:400000,circ:200},need:{he:1000,grav:800}},
   {n:'Full swarm',what:'A second ring and a blazing core',pay:{cr:550000,circ:150,hull:150,cryo:150},need:{sulf:2000,bio:600}}]},
 beacon:{n:'Galactic Beacon',pl:'proxima',pi:8,st:6,H:150,col:'#f0abfc',where:'Proxima b',d:'A signal that calls travellers from across the galaxy.',
  perk:s=>`+${2*s} happiness · visitors ${8*s}% sooner`,each:'+2 happiness and visitors 8% sooner',
  stages:[{n:'Mast',what:'A lattice mast',pay:{cr:250000,hull:150},need:{shd:400}},
   {n:'Dish',what:'A great dish at the top',pay:{cr:350000,circ:150},need:{shd:600,rm:800}},
   {n:'Amplifier',what:'Three coils around the mast',pay:{cr:450000,cryo:200},need:{shd:800,ice:1000}},
   {n:'Signal core',what:'A glowing core at the base',pay:{cr:600000,circ:250},need:{shd:1000,bio:800}},
   {n:'Broadcast',what:'The signal goes out',pay:{cr:800000,circ:200,hull:200,cryo:200},need:{shd:1500,he:1200}}]},
 starl:{n:'Starlight Array',pl:'proxima',pi:8,st:6,H:112,col:'#93c5fd',where:'Proxima b',d:'Mirrors that gather starlight for your scientists.',
  perk:s=>`+${5*s}% research`,each:'+5% research',
  stages:[{n:'Lens',what:'A great lens on a round platform',pay:{cr:250000,circ:150},need:{shd:600}},
   {n:'West mirrors',what:'Three mirrors on the left',pay:{cr:350000,hull:150},need:{shd:800,lq:1000}},
   {n:'East mirrors',what:'Three mirrors on the right',pay:{cr:450000,cryo:150},need:{shd:1000,grav:1000}},
   {n:'Collector tower',what:'A tower that gathers the light',pay:{cr:600000,circ:250},need:{shd:1200,mag:1000}},
   {n:'Starlight',what:'The array lights up',pay:{cr:800000,circ:200,hull:200,cryo:200},need:{shd:2000,sulf:1200}}]}};
for(const t in MEGAS){const m=MEGAS[t];B[t]={n:m.n,cost:{cr:[20000,40000,60000,60000][Object.keys(MEGAS).indexOf(t)],mi:[3000,6000,9000,9000][Object.keys(MEGAS).indexOf(t)]},st:m.st,wonder:1,pl:m.pl,
 d:`Megaproject: ${m.d} Built in 5 stages on a free 3×3 space. Each stage: ${m.each}.`}}
B.dyson.pl='retired';   // the Dyson Ring is now the Dyson Swarm megaproject; one already built keeps working
MEGA.length=0;          // the 3.1 funding menu (js/v31.js) lists nothing any more

// ---------- save ----------
function mega35(s){if(!s.mp||typeof s.mp!=='object')s.mp={};for(const t in MEGAS){const m=s.mp[t];if(!m||typeof m!=='object')s.mp[t]={stage:0,on:false,got:{}};else if(!m.got)m.got={}}return s}
const _newState62=newState;newState=function(){return mega35(_newState62())};
const _upgradeSave62=upgradeSave;upgradeSave=function(s){const r=_upgradeSave62(s);return r&&mega35(r)};
mega35(S);
const mpS=t=>S.mp&&S.mp[t]?S.mp[t].stage:0;

// ---------- goals (js/chapters.js places them) ----------
GOALS.push(['Space Elevator stage 1: Anchor',()=>mpS('elev')>=1,{cr:20000,mi:3000}],
 ['Dyson Swarm stage 1: Collector works',()=>mpS('swarm')>=1,{cr:60000,mi:8000}],
 ['Galactic Beacon stage 1: Mast',()=>mpS('beacon')>=1,{cr:80000}],
 ['Starlight Array stage 1: Lens',()=>mpS('starl')>=1,{cr:80000}],
 ['Complete a megaproject',()=>Object.keys(MEGAS).some(t=>mpS(t)>=MEGA_N),{cr:250000,mi:30000}]);

// ---------- bonuses (replace the 3.1 ones: Star Ranks keep +3% production each) ----------
// wrapped, so other bonuses (districts) stay; the 3.1 megaproject parts (js/v31.js) read S.mega, which 3.5 no longer fills
const _capBoost62=capBoost;capBoost=function(){return _capBoost62()*(1+.03*mpS('elev'))};
const _hapBoost62=hapBoost;hapBoost=function(){return _hapBoost62()+2*mpS('beacon')};
const _calc62=calc;calc=function(){const c=_calc62();c.enP*=1+.05*mpS('swarm');return c};
const _shipCost62=shipCost;shipCost=function(p){const c=_shipCost62(p),k=1-.05*mpS('elev');if(k>=1)return c;const o={};for(const r in c)o[r]=Math.ceil(c[r]*k);return o};
const _visLeave62=visLeave;visLeave=function(...a){const r=_visLeave62.apply(this,a),s=mpS('beacon');if(s&&S.vNext>S.t)S.vNext=S.t+(S.vNext-S.t)*(1-.08*s);return r};
const _tick62=tick;tick=function(dt){const r0=S.rs;_tick62(dt);const s=mpS('starl');if(s&&S.rs>r0)S.rs+=(S.rs-r0)*.05*s};

// ---------- deliveries (the footprint and beams are in js/gate.js) ----------
const megaAt=t=>{const pi=MEGAS[t].pi;let r=null;if(S.pl[pi])S.pl[pi].grid.forEach((g,i)=>{if(g&&g.t===t)r={g,i,pi}});return r};
const megaNeed=(t,k)=>{const m=S.mp[t];if(!m||!m.on||m.stage>=MEGA_N)return 0;return Math.max(0,(MEGAS[t].stages[m.stage].need[k]||0)-(m.got[k]||0))};
for(const t in MEGAS){BIG[t]={n:3,need:k=>megaNeed(t,k),got:(k,a)=>{const m=S.mp[t],st=MEGAS[t].stages[m.stage];m.got[k]=Math.min(st?st.need[k]||0:0,(m.got[k]||0)+a)},check:()=>megaCheck(t)};FEEDABLE.add(t)}
function megaCheck(t){const m=S.mp[t],M=MEGAS[t];if(!m.on||m.stage>=MEGA_N)return;const st=M.stages[m.stage];if(Object.entries(st.need).some(([k,n])=>(m.got[k]||0)<n-1e-6))return;
 m.on=false;m.got={};m.stage++;megaSprite(t);sfx('goal');vibe([40,30,80]);
 const e=megaAt(t);if(e&&e.pi===S.cur){const[x,y]=tileXY(e.i);spawn('gold',x*TS+48,TOP+y*TS-30,30)}
 if(m.stage<MEGA_N)toast(`<b>${M.n}: ${st.n} complete!</b><br>Stage ${m.stage} of ${MEGA_N} · now ${M.perk(m.stage)}`);
 else setTimeout(()=>celebOpen({kind:'stage',title:M.n.toUpperCase(),sub:'Megaproject complete',col:M.col,glow:'#ffffff',share:`${M.n} complete`,
  cards:`<div class="ccard">${img(t)}<span>${M.perk(MEGA_N)}</span></div><div class="ccard">${ic('star')}<span>Star Rank ${S.rank||0}</span></div>`}),400);
 checkProgress();save()}

// ---------- the structures on the map: 96 px wide, a new piece each stage ----------
const QK='#0b101b',QW='#e8edf6',QM='#cfd6e4',QG='#9aa6bd',QD='#6b7790',QS='#4d5772';
function megaCanvas(t,k,on){const M=MEGAS[t],W=96,H=M.H,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),r=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),w,h)};
 const line=(x0,y0,x1,y1,col,w=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let s=0;s<=n;s++)r(x0+(x1-x0)*s/n,y0+(y1-y0)*s/n,w,w,col)};
 const disc=(cx,cy,rx,ry,f)=>{for(let yy=-ry;yy<=ry;yy++)for(let xx=-rx;xx<=rx;xx++){const d=(xx/rx)**2+(yy/ry)**2;if(d<=1)r(cx+xx,cy+yy,1,1,f(d,xx,yy))}};
 const lights=[],glow=[];
 // the building pad (always): a slab with corner markers
 r(3,H-9,90,7,QS);r(3,H-9,90,2,QG);for(const px of[3,89])r(px,H-11,4,2,'#ffd447');
 if(t==='elev'){
  if(k>=4){for(const px of[12,80]){r(px,H-104,4,96,QG);r(px+3,H-104,1,96,QD);for(let yy=H-100;yy<H-12;yy+=10){line(px,yy,px+3,yy+8,QW)}}r(12,H-106,72,4,QM);r(12,H-106,72,1,QW);lights.push([13,H-110,2,2],[81,H-110,2,2])}
  if(k>=2){r(47,10,2,H-54,QM);r(49,10,1,H-54,QG);for(let yy=16;yy<H-50;yy+=18)r(46,yy,4,1,QW)}
  if(k>=3){r(43,10,1,H-54,QS);r(53,10,1,H-54,QS);r(40,78,16,15,QW);r(40,78,16,3,'#ffd447');r(54,81,2,12,QG);r(43,84,3,3,'#38bdf8');r(50,84,3,3,'#38bdf8');lights.push([43,84,3,3],[50,84,3,3])}
  if(k>=1){r(22,H-36,52,27,QM);r(22,H-36,52,3,QW);r(68,H-36,6,27,QG);r(38,H-46,20,10,QD);r(38,H-46,20,2,QG);for(let q=0;q<5;q++){r(27+q*8,H-26,4,3,'#38bdf8');lights.push([27+q*8,H-26,4,3])}}
  if(k>=5){r(2,3,22,8,'#1e3a8a');r(72,3,22,8,'#1e3a8a');for(let q=0;q<4;q++){r(4+q*5,3,1,8,'#60a5fa');r(74+q*5,3,1,8,'#60a5fa')}r(24,6,48,2,QG);r(30,0,36,12,QM);r(30,0,36,2,QW);r(62,0,4,12,QG);r(36,5,3,3,'#fde047');r(44,5,3,3,'#fde047');r(52,5,3,3,'#fde047');lights.push([36,5,3,3],[44,5,3,3],[52,5,3,3])}}
 if(t==='swarm'){const cx=48,cy=40;
  if(k>=3)for(let q=0;q<16;q++){const a=q/16*Math.PI*2,px=cx+Math.cos(a)*42,py=cy+Math.sin(a)*14;if(Math.sin(a)<0){r(px-2,py-2,4,4,'#c98a10');r(px-2,py-2,4,1,'#ffe9a0')}}
  if(k>=5)disc(cx,cy,9,9,d=>d<.3?'#ffffff':d<.6?'#fff3b0':'#ffc42e');
  if(k>=3)for(let q=0;q<16;q++){const a=q/16*Math.PI*2,px=cx+Math.cos(a)*42,py=cy+Math.sin(a)*14;if(Math.sin(a)>=0){r(px-2,py-2,5,5,'#ffc42e');r(px-2,py-2,5,1,'#ffffff')}}
  if(k>=5)for(let q=0;q<10;q++){const a=q/10*Math.PI*2+.3,px=cx+Math.cos(a)*26,py=cy+Math.sin(a)*9;r(px-1,py-1,3,3,'#ffe9a0')}
  if(k>=2){line(62,H-30,90,H-76,QG,2);line(64,H-30,92,H-76,QS);for(const[px,py]of[[80,18],[64,10],[90,30]]){r(px,py,5,5,'#ffc42e');r(px,py,5,1,'#ffffff')}}
  if(k>=1){r(10,H-40,44,30,QM);r(10,H-40,44,3,QW);r(48,H-40,6,30,QG);r(16,H-50,8,10,QD);r(16,H-50,8,2,QG);r(26,H-24,12,14,QS);for(let q=0;q<3;q++){r(14+q*12,H-34,6,3,'#fde047');lights.push([14+q*12,H-34,6,3])}
   r(56,H-30,32,20,QG);r(56,H-30,32,3,QM);r(60,H-24,24,14,QS)}
  if(k>=4)for(const[px,py]of[[14,36],[48,54],[82,36]])glow.push([px,py,32,H-40])}
 if(t==='beacon'){const mx=48;
  if(k>=1){r(30,H-18,36,9,QG);r(30,H-18,36,2,QM);r(mx-4,30,8,H-48,QD);r(mx-4,30,2,H-48,QG);for(let yy=34;yy<H-20;yy+=8){line(mx-4,yy,mx+3,yy+7,QW)}}
  if(k>=3)for(const yy of[64,84,104]){r(mx-12,yy,24,5,'#a855f7');r(mx-12,yy,24,2,'#e9d5ff');lights.push([mx-10,yy+1,3,2],[mx+7,yy+1,3,2])}
  if(k>=4){r(28,H-44,40,26,'#1e1b4b');r(28,H-44,40,3,'#4c1d95');disc(mx,H-31,8,8,d=>d<.35?'#ffffff':d<.7?'#f0abfc':'#c026d3');r(18,H-34,10,16,QG);r(68,H-34,10,16,QG);r(18,H-34,10,2,QM);r(68,H-34,10,2,QM);lights.push([mx-3,H-34,6,6])}
  if(k>=2){for(let xx=-24;xx<=24;xx++){const yy=Math.round(16+(xx*xx)/48);r(mx+xx,yy,1,30-yy,xx<-14?QG:QM);r(mx+xx,yy,1,1,QW)}r(mx-1,4,2,14,QG);r(mx-3,2,6,4,'#f0abfc');lights.push([mx-2,3,4,2])}}
 if(t==='starl'){const cx=48;
  if(k>=1){r(28,H-22,40,13,QG);r(28,H-22,40,3,QM);r(cx-3,H-40,6,18,QD);disc(cx,H-48,11,11,d=>d<.25?'#ffffff':d<.6?'#bfdbfe':'#60a5fa');lights.push([cx-2,H-50,4,4])}
  const panel=(px)=>{r(px+6,H-30,2,21,QG);r(px,H-44,15,12,'#1e3a8a');r(px,H-44,15,2,'#bfdbfe');for(let q=1;q<3;q++)r(px+q*5,H-44,1,12,'#60a5fa')};
  if(k>=2)for(const px of[2,14,26])panel(px-(px===26?4:0));
  if(k>=3)for(const px of[56,68,80])panel(px+(px===56?4:0));
  if(k>=4){r(cx-3,14,6,H-62,QM);r(cx+1,14,2,H-62,QG);disc(cx,14,9,5,d=>d<.4?QW:QG);lights.push([cx-1,12,2,2])}
  if(k>=5)for(const px of[9,21,29,63,75,87])glow.push([px,H-44,cx,14])}
 // scaffolding while a stage is being built
 if(on&&k<MEGA_N){const top=Math.max(4,H-120);for(const px of[0,93]){r(px,top,3,H-top-9,'#a07a10');r(px+1,top,1,H-top-9,'#ffd447');for(let yy=top+4;yy<H-10;yy+=10)r(px,yy,3,2,'#6b4f0a')}r(0,top,96,2,'#a07a10');r(1,top,94,1,'#ffd447')}
 outline32(c);
 // light beams after the outline (they glow, no black edge)
 for(const[a,b,cx2,cy2]of glow){x.globalAlpha=.7;line(a,b,cx2,cy2,t==='swarm'?'#ffe9a0':'#dbeafe');x.globalAlpha=1}
 if(t==='beacon'&&k>=5){x.globalAlpha=.8;for(const rr of[10,18,26]){for(let q=-8;q<=8;q++){const a=-Math.PI/2+q*.09;r(48+Math.cos(a)*rr,2+Math.sin(a)*rr*.5+rr*.4,1,1,'#f0abfc')}}x.globalAlpha=1}
 c.lights=lights;c.fx=null;c.core=null;return c}
function megaSprite(t){SPR[t]=megaCanvas(t,mpS(t),!!(S.mp[t]&&S.mp[t].on));if(typeof DIM!=='undefined')delete DIM[t]}
for(const t in MEGAS){megaSprite(t);THUMB[t]=megaCanvas(t,MEGA_N,false).toDataURL()}
// the finished Beacon sends out rings; the finished Swarm glints
const _drawV62=drawV35;
drawV35=function(pi){_drawV62(pi);
 for(const t in MEGAS){if(MEGAS[t].pi!==pi||mpS(t)<MEGA_N)continue;const e=megaAt(t);if(!e)continue;const[x,y]=tileXY(e.i),X=x*TS,Y=TOP+(y+1)*TS-MEGAS[t].H;
  if(t==='beacon')for(let q=0;q<3;q++){const k=(wt*.5+q/3)%1,rr=8+k*40;wx.globalAlpha=(1-k)*.6;for(let s=-10;s<=10;s++){const a=-Math.PI/2+s*.08;R_(Math.round(X+48+Math.cos(a)*rr),Math.round(Y+2+Math.sin(a)*rr*.5),1,1,'#f0abfc')}wx.globalAlpha=1}
  if(t==='swarm'){const a=wt*.7;for(let q=0;q<3;q++){const b=a+q*2.1;R_(Math.round(X+48+Math.cos(b)*42),Math.round(Y+40+Math.sin(b)*14),2,2,'#ffffff')}}}};

// ---------- the megaproject window ----------
function megaWindow(t){const M=MEGAS[t],m=S.mp[t],k=m.stage,st=M.stages[k],e=megaAt(t),beams=e?S.beams.filter(b=>b.t===e.g.id).length:0;
 const rows=M.stages.map((s,j)=>`<div class="gst ${j<k?'done':j===k?'cur':''}"><span class="k">${j<k?'✓':j+1}</span><span><b>${s.n}</b><br><span class="rw">${s.what}</span></span></div>`).join('');
 let body=`<p style="font-size:13px">${k?`Now: <b>${M.perk(k)}</b>. `:''}${k<MEGA_N?`Each stage: ${M.each}.`:''}</p>`;
 if(k>=MEGA_N)body+=`<p>Complete! ${M.perk(MEGA_N)}.</p>`;
 else if(!m.on)body+=`<div class="sec">Stage ${k+1} · ${st.n}</div><p class="gcost">Start it: ${costHtml(st.pay)}</p><p class="gcost" style="font-size:13px">Then beam in: ${Object.entries(st.need).map(([c,n])=>`${ic(c)}${fmt(n)} ${RN[c]}`).join(' · ')}</p><div class="row2"><button class="btn g" id="mStart">Start stage ${k+1}</button></div>`;
 else body+=`<div class="sec">Stage ${k+1} · ${st.n} · supply lines</div>`+Object.entries(st.need).map(([c,n])=>{const got=m.got[c]||0,src=PLANETS.findIndex(p=>p.u===c);
  return`<div class="gneed"><span>${ic(c)}<b>${RN[c]}</b><span class="v">${fmt(got)} / ${fmt(n)}</span></span><div class="chbar"><i style="width:${Math.min(100,100*got/n)}%"></i></div>
  <span class="rw">${c==='lq'&&got<n&&S.lq>=1?`Beam it in, or take it from Luna's Storages now.</span><div class="row2"><button class="btn g" data-take="${t}">Take ${fmt(Math.min(Math.floor(S.lq),n-got))} from Storage</button></div><span>`:src===M.pi?`Beam it in from a Storage on ${M.where}.`:`Mined on ${PLANETS[src].n}: beam it into an Orbital Relay there, link it to an Orbital Relay on ${M.where}, and beam from that relay into the ${M.n}.`}</span></div>`}).join('')
  +`<p style="font-size:12px;color:#94A3B8">${beams?`${beams} beam${beams>1?'s':''} into the ${M.n}.`:`No beams in yet: tap a Storage or an Orbital Relay on ${M.where}, then Beam, then the ${M.n}.`} Beam deliveries keep running while you're away (up to 2 hours); starting the next stage waits for you.</p>`;
 modal(`<h2>${img(t)}<span>${M.n}<br><span style="font-size:12px;color:#94A3B8;font-weight:600">Megaproject · ${k>=MEGA_N?'Complete':`Stage ${k+1} of ${MEGA_N}${m.on?' · building':''}`}</span></span></h2>${rows}${body}<div class="row2"><button class="btn" data-close>Close</button></div>`);
 const tk=document.querySelector('[data-take]');if(tk)tk.onclick=()=>megaTake(t);
 const b=$('mStart');if(b)b.onclick=()=>{if(!canPay(st.pay)){sfx('err');toast('Not enough resources');return}pay(st.pay);m.on=true;m.got={};megaSprite(t);sfx('up');vibe(30);renderRes();save();megaWindow(t)}}
// Lunar Quartz straight from Luna's Storages, like the Warp Gate (Boss, 17 Dec 2026)
function megaTake(t){const a=Math.min(Math.floor(S.lq),megaNeed(t,'lq'));if(a<1){sfx('err');return 0}S.lq-=a;lunaSync();BIG[t].got('lq',a);sfx('coin');megaCheck(t);renderRes();save();megaWindow(t);return a}
const _openTile62=openTile;openTile=function(i){const g=P().grid[i];if(g&&MEGAS[g.t])return megaWindow(g.t);return _openTile62(i)};

// ---------- Goals: Star Rank, then the megaprojects (each row takes you there) ----------
const _endGameHtml62=endGameHtml;
endGameHtml=function(){if(!S.won&&S.stage<5)return'';
 const rows=Object.entries(MEGAS).map(([t,M])=>{const k=mpS(t),m=S.mp[t],placed=!!megaAt(t),lock=S.stage<M.st?`From ${STAGES[M.st].n}`:M.pi===PROX&&!S.pl[PROX].col?'After the Warp Gate, on Proxima b':'';
  const status=k>=MEGA_N?'Complete':lock?lock:!placed?`Not placed yet: build it on ${M.where} (3×3 space)`:m.on?`Stage ${k+1} · building`:`Stage ${k+1} ready to start`;
  return`<div class="mega tap" data-mgo="${t}"><b>${M.n}</b> <span class="rw">· ${M.where}</span><div class="dots">${[0,1,2,3,4].map(i=>`<i class="${i<k?'f':''}"></i>`).join('')}</div><p>${k?`Now: ${M.perk(k)}. `:''}Each stage: ${M.each}.</p><p class="rw">${status}</p></div>`}).join('');
 if(!S.won)return`<div class="sec">Megaprojects</div>${rows}<div class="sec">Colony goals</div>`;
 return _endGameHtml62().replace('<div class="sec">Megaprojects</div>',`<div class="sec">Megaprojects</div>${rows}`)};
const _bindEndGame62=bindEndGame;
bindEndGame=function(){_bindEndGame62();document.querySelectorAll('[data-mgo]').forEach(el=>el.onclick=()=>{const t=el.dataset.mgo,M=MEGAS[t],e=megaAt(t);
 if(S.stage<M.st||!S.pl[M.pi].col){sfx('err');toast(S.stage<M.st?`The ${M.n} opens at ${STAGES[M.st].n}`:`Colonize ${M.where} first`);return}
 closeModal();S.cur=M.pi;sel=null;moving=null;exitLayout(true);renderAll();
 if(e){const[x,y]=tileXY(e.i);view.cx=x*TS+48;view.cy=TOP+y*TS;if(typeof clampView==='function')clampView();megaWindow(t)}
 else{sel=t;renderBuild();toast(`Tap a free 3×3 space for the ${M.n}`)}})};

// ---------- guide: right after the first megaproject is placed ----------
const megaHere=()=>{for(const t in MEGAS)if(MEGAS[t].pi===S.cur){const e=megaAt(t);if(e)return e}return null};
TUTS.mega={n:'Megaprojects',when:()=>{const e=megaHere();return !!e&&!S.mp[e.g.t].on&&!S.mp[e.g.t].stage&&!sel},steps:[
 {text:'This is a <b>megaproject</b>: a giant structure built in 5 stages. Tap it to start a stage: you pay credits and parts, then beam in the crystals it asks for.',at:()=>{const e=megaHere();return e?e.i:null},btn:'Got it'},
 {text:'Every stage adds new pieces and a lasting bonus. Other worlds\' crystals come by Orbital Relay to a relay on this planet, then by beam. Goals lists all four megaprojects.',at:()=>$q('#bMis'),btn:'Got it'}]};

window.__SC.mega={megaTake,MEGAS,MEGA_N,mpS,megaAt,megaNeed,megaCheck,megaWindow,megaCanvas,megaSprite,megaHere,get S(){return S.mp}};
