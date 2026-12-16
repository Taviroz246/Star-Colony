// ================= STAR COLONY 3.5: mini-games (Stage 5b) =================
// Visitors sometimes offer a short mini-game instead of a request (pilot: Safe Landing from Colony; astronaut: Meteor
// Defense from Settlement; trader: Crystal Rain from Star City). It opens full screen and pauses the colony: a
// how-to card with a big Start button, 3-2-1, about 25-30 seconds of play, then a
// results card with a medal. Bronze, silver and gold give credits scaled to the stage (gold also a production boost)
// and reputation. A low score has no penalty; saying "Not now" to a mini-game costs 1 reputation.
// Phone first (whole-screen touch, big targets); every game also plays with mouse and keyboard on PC. Each game lists
// its controls in GAMES[].tips and .keys (shown on the how-to card). Esc quits. Scientist: Power Grid from Metropolis.
const GAMES={land:{n:'Safe Landing',by:'pilot',st:1,len:30,tiers:[120,300,480],
 how:'Land your craft softly on the yellow pad, 3 times in 30 seconds.',
 tips:[['Hold anywhere','fires the engine'],['Hold left or right of the craft','steers it there'],['Slow and centred','scores the most']],
 keys:'Space / ↑ fire · ← → steer'},
 meteor:{n:'Meteor Defense',by:'astro',st:2,len:25,tiers:[250,500,800],
 how:'Meteors are falling on your colony! Blast them before they land.',
 tips:[['Tap a meteor','blasts it (big ones take 2)'],['Quick hits in a row','build a combo'],['3 shields','each meteor that lands costs one']],
 keys:'click a meteor · Space blasts the lowest'},
 rain:{n:'Crystal Rain',by:'trader',st:3,len:25,tiers:[200,380,560],
 how:'Crystals are raining down! Catch them in your collector and dodge the rocks.',
 tips:[['Hold and drag','moves the collector'],['Catches in a row','build a streak (up to +10 each)'],['3 hull','each rock you catch costs one']],
 keys:'← → (A D) move · or drag'},
 grid:{n:'Power Grid',by:'sci',st:4,len:30,tiers:[120,280,520],
 how:'Turn the wire tiles to link the generator to every building. 3 grids in 30 seconds.',
 tips:[['Tap a tile','turns it clockwise'],['Glowing wires','carry power'],['Few taps, quick finish','score the most']],
 keys:'arrows / WASD move · Space turns · Q turns back · right-click turns back'}};
// best score per game (saved in S.mg on Collect); shown on the how-to card, "New best!" on the results card
const mgBest=id=>(S.mg&&S.mg[id])||0;
const MEDAL=[['No medal','#64748b'],['Bronze','#cd7f32'],['Silver','#cbd5e1'],['Gold','#ffd447']];
const gameFor=kind=>Object.keys(GAMES).find(g=>GAMES[g].by===kind&&S.stage>=GAMES[g].st);
const mgReward=tier=>{if(!tier)return{};const base=150*(S.stage+1);const r={cr:base*tier,rep:tier};if(tier===3)r.boost='prod';return r};
const mgRewTxt=r=>[r.cr&&`${ic('cr')}${fmt(r.cr)}`,r.boost&&`${ic('star')}+15% production for 5 min`,r.rep&&`+${r.rep} reputation`].filter(Boolean).join(' · ')||'No reward this time (no penalty)';

// ---------- visitors offer games (js/visitors.js) ----------
// half of the visitors who have a game offer it instead of a request (force 'game': always, for tests)
function gameOffer(kind,force){const g=gameFor(kind);return g&&(force==='game'||(force!==true&&Math.random()<.5))?{game:g}:null}
const _visWindow48=visWindow;
visWindow=function(){const v=S.vis;if(!v||!v.offer.game)return _visWindow48();const G=GAMES[v.offer.game],d=VK[v.kind];
 modal(`<h2>${ic('rocket')}<span>${d.n} ${v.name}<br><span style="font-size:12px;color:#94A3B8;font-weight:600">Reputation ${Math.round(S.rep)} · leaves in ${mmss(Math.max(0,v.until-S.t))}</span></span></h2>
 <p>"Fancy a round of <b>${G.n}</b>? ${G.how}"</p>
 <div class="brk mgtiers">${[1,2,3].map(t=>`<div><span class="mdot" style="background:${MEDAL[t][1]}"></span><span>${MEDAL[t][0]} · ${fmt(G.tiers[t-1])}+ points</span><span class="v">${mgRewTxt(mgReward(t))}</span></div>`).join('')}</div>
 <p style="font-size:12px;color:#94A3B8">About ${G.len} seconds; the colony waits. A low score costs nothing. "Not now": −1 reputation.</p>
 <div class="row2"><button class="btn g" id="vPlay">${ic('play')}Play</button><button class="btn red" id="vNo">Not now</button></div><div class="row2"><button class="btn" data-close>Later</button></div>`);
 $('vPlay').onclick=()=>{closeModal();mgOpen(v.offer.game)};
 $('vNo').onclick=()=>{closeModal();S.rep=Math.max(0,S.rep-1);sfx('del');toast(`${d.n} ${v.name} shrugs and leaves · −1 reputation`);visLeave('no')}};
const visLine=v=>v.offer.game?`Wants to play ${GAMES[v.offer.game].n}`:`${fmt(v.offer.need)} ${RN[v.offer.k]} within ${mmss(v.offer.T)}`;

// ---------- the frame: overlay, input, loop, results ----------
let MG=null;
function mgOpen(id){if(MG)return;const G=GAMES[id],was=paused;paused=true;sel=null;renderBuild();
 const el=document.createElement('div');el.id='mg';el.innerHTML=`<div class="mgbox"><canvas width="150" height="242"></canvas>
  <div class="mghud"><span id="mgL"></span><span id="mgT"></span><span id="mgS"></span></div><div class="mgfuel"><i id="mgF"></i></div><div class="mgspd" id="mgV"></div>
  <button class="mgx" id="mgX" aria-label="Quit">✕</button><div class="mgcard" id="mgC"></div></div>`;
 document.body.appendChild(el);const cv=el.querySelector('canvas');
 MG={id,G,was,el,cv,x:cv.getContext('2d'),W:150,H:242,state:'intro',t:0,left:G.len,score:0,hold:false,hx:null,keys:{},last:performance.now(),fx:[],msg:null};
 mgSize();mgCard(`<h3>${G.n}</h3><p>${G.how}</p><div class="mgtips">${G.tips.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>
  ${mgBest(id)?`<p class="mgbest">Best: ${fmt(mgBest(id))}</p>`:''}<p class="mgkeys">PC: ${G.keys}</p><button class="btn g mgbig" id="mgGo">Start</button>`);
 $('mgGo').onclick=e=>{e.stopPropagation();mgCount()};$('mgX').onclick=e=>{e.stopPropagation();mgEnd(true)};
 const box=el.querySelector('.mgbox'),pt=e=>{const r=cv.getBoundingClientRect();return(e.clientX-r.left)*MG.W/r.width},ptY=e=>{const r=cv.getBoundingClientRect();return(e.clientY-r.top)*MG.H/r.height};
 box.addEventListener('pointerdown',e=>{if(!MG||MG.state!=='fly'||e.target.closest('button'))return;e.preventDefault();MG.hold=true;MG.hx=pt(e);const F=GAMEFN[MG.id];if(F.tap)F.tap(MG,pt(e),ptY(e),e);try{box.setPointerCapture(e.pointerId)}catch(_){}});
 box.addEventListener('pointermove',e=>{if(MG&&MG.hold)MG.hx=pt(e)});
 const up=()=>{if(MG){MG.hold=false;MG.hx=null}};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 el.addEventListener('contextmenu',e=>e.preventDefault());
 MG.raf=requestAnimationFrame(mgFrame);GAMEFN[id].init(MG)}
function mgSize(){if(!MG)return;const h=Math.min(innerHeight*.94,820),w=Math.min(innerWidth*.98,h*MG.W/MG.H),hh=w*MG.H/MG.W;MG.cv.style.width=w+'px';MG.cv.style.height=hh+'px';MG.el.querySelector('.mgbox').style.width=w+'px'}
addEventListener('resize',mgSize);
function mgCard(h){const c=$('mgC');if(!c)return;c.innerHTML=h;c.style.display=h?'flex':'none'}
function mgCount(){mgCard('');MG.state='count';MG.t=3;sfx('click')}
const MGK={Space:'fire',ArrowUp:'fire',KeyW:'fire',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{if(!MG)return;if(e.code==='Escape'){mgEnd(true);return}if(MG.state==='intro'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();mgCount();return}
 if(MG.state==='done'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();const b=$('mgOk');if(b)b.click();return}const k=MGK[e.code];if(k){MG.keys[k]=true;e.preventDefault()}},true);
addEventListener('keyup',e=>{if(MG){const k=MGK[e.code];if(k)MG.keys[k]=false}},true);
function mgFrame(now){if(!MG)return;MG.raf=requestAnimationFrame(mgFrame);const dt=Math.min(.05,(now-MG.last)/1000);MG.last=now;
 if(MG.state==='count'){const p=Math.ceil(MG.t);MG.t-=dt;if(Math.ceil(MG.t)!==p&&MG.t>0){tone(520,.08,'square',.08)}if(MG.t<=0){MG.state='fly';tone(880,.12,'square',.1)}}
 else if(MG.state==='fly'){MG.left-=dt;GAMEFN[MG.id].step(MG,dt);if(MG.left<=0){MG.left=0;mgFinish()}}
 else if(MG.state==='pause'){MG.t-=dt;if(MG.t<=0)GAMEFN[MG.id].next(MG)}
 for(const p of MG.fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt;p.life-=dt}MG.fx=MG.fx.filter(p=>p.life>0);
 GAMEFN[MG.id].draw(MG);mgHud()}
function mgHud(){const s=GAMEFN[MG.id].hud(MG);$('mgL').textContent=s.l;$('mgT').textContent=`⏱ ${Math.ceil(MG.left)}s`;$('mgS').textContent=`★ ${MG.score}`;
 const f=$('mgF');f.parentElement.style.display=s.fuel===undefined?'none':'block';if(s.fuel!==undefined){f.style.width=(100*s.fuel)+'%';f.className=s.fuel<.25?'low':''}const v=$('mgV');v.textContent=s.v||'';v.className='mgspd '+(s.vok?'ok':'bad');v.style.display=s.v?'block':'none'}
function mgFinish(){if(MG.state==='done')return;MG.state='done';MG.hold=false;const G=MG.G,tier=G.tiers.filter(t=>MG.score>=t).length,r=mgReward(tier);MG.tier=tier;MG.rew=r;
 if(tier===3&&typeof fanfare==='function')fanfare();else sfx(tier?'good':'click');vibe(tier?[30,40,30]:20);
 mgCard(`<div class="medal" style="--m:${MEDAL[tier][1]}"><span>${tier?'★':'·'}</span></div><h3>${MEDAL[tier][0]}${tier?'!':''}</h3>${MG.endNote?`<p class="mgnote">${MG.endNote}</p>`:''}<p class="mgpts">${fmt(MG.score)} points</p>${MG.score>mgBest(MG.id)?'<p class="mgnew">New best!</p>':''}
  <p>${mgRewTxt(r)}</p><button class="btn g mgbig" id="mgOk">Collect</button>`);
 $('mgOk').onclick=e=>{e.stopPropagation();mgEnd(false)}}
function mgEnd(quit){if(!MG)return;if(quit&&MG.state!=='done'){if(MG.state==='intro'){mgClose();return}mgFinish();return}
 const r=MG.rew||{};if(r.cr)S.cr+=r.cr;if(r.rep)S.rep=Math.min(100,S.rep+r.rep);if(r.boost)S.boosts.push({k:r.boost,until:S.t+300});
 S.mg=S.mg||{};const b=S.mg[MG.id]||0;if(MG.score>b)S.mg[MG.id]=MG.score;
 if(r.cr)toast(`<b>${MG.G.n}: ${MEDAL[MG.tier][0]}</b><br>${mgRewTxt(r)}`);mgClose()}
function mgClose(){cancelAnimationFrame(MG.raf);MG.el.remove();const was=MG.was;MG=null;paused=was;if(S.vis&&S.vis.offer.game)visLeave('ok');renderRes();renderBottom();save()}
// a tiny pixel font for the in-game words ("SOFT!", "CRASH")
const mgText=(x,t,X,Y,col,s=2)=>{if(typeof PXF==='undefined')return;t=t.toUpperCase();const wOf=s=>{let w=0;for(const c of t)w+=((PXF[c]||PXF[' ']).split(' ')[0].length+1)*s;return w};while(s>1&&wOf(s)>x.canvas.width-8)s--;const w=wOf(s);let ox=Math.round(X-w/2);
 for(const c of t){const g=(PXF[c]||PXF[' ']).split(' ');g.forEach((row,y)=>[...row].forEach((v,xx)=>{if(v==='#'){x.fillStyle='#0b101b';x.fillRect(ox+xx*s+1,Y+y*s+1,s,s);x.fillStyle=col;x.fillRect(ox+xx*s,Y+y*s,s,s)}}));ox+=(g[0].length+1)*s}};
const mgBurst=(M,x,y,n,cols,sp=40,g=60)=>{for(let k=0;k<n;k++){const a=Math.random()*Math.PI*2,v=sp*(.3+Math.random());M.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,g,life:.5+Math.random()*.6,c:cols[k%cols.length]})}};
const mgFx=(M)=>{for(const p of M.fx){M.x.globalAlpha=Math.min(1,p.life*2);M.x.fillStyle=p.c;M.x.fillRect(Math.round(p.x),Math.round(p.y),2,2)}M.x.globalAlpha=1};

// ---------- 1. Safe Landing ----------
const GAMEFN={};
GAMEFN.land={
 init(M){M.n=0;M.stars=[...Array(40)].map(()=>[Math.random()*M.W,Math.random()*M.H*.7,Math.random()]);M.gy=M.H-30;this.next(M,true)},
 next(M,first){if(!first)M.n++;if(M.n>=3){mgFinish();return}const W=M.W;M.pad={x:26+Math.random()*(W-52),w:36};
  M.L={x:M.pad.x+(Math.random()<.5?-1:1)*(30+Math.random()*34),y:24,vx:(Math.random()-.5)*36,vy:8,fuel:1,flame:0,side:0};M.L.x=Math.max(14,Math.min(W-14,M.L.x));
  M.state=first?M.state:'fly';M.msg=null},
 step(M,dt){const L=M.L;if(!L)return;const G=46,MAIN=105,SIDE=42;let up=false,side=0;
  if(L.fuel>0){if(M.hold||M.keys.fire)up=true;if(M.keys.l)side=-1;else if(M.keys.r)side=1;else if(M.hold&&M.hx!==null&&Math.abs(M.hx-L.x)>8)side=M.hx<L.x?-1:1}
  if(up){L.vy-=MAIN*dt;L.fuel-=.17*dt}if(side){L.vx+=side*SIDE*dt;L.fuel-=.06*dt}L.fuel=Math.max(0,L.fuel);
  L.vy+=G*dt;L.vx*=1-.15*dt;L.x+=L.vx*dt;L.y+=L.vy*dt;L.flame=up?1:Math.max(0,L.flame-dt*6);L.side=side;
  if(L.x<6){L.x=6;L.vx=Math.abs(L.vx)*.4}if(L.x>M.W-6){L.x=M.W-6;L.vx=-Math.abs(L.vx)*.4}if(L.y<8){L.y=8;L.vy=Math.max(0,L.vy)}
  if(up&&Math.random()<.9)M.fx.push({x:L.x+(Math.random()-.5)*3,y:L.y+7,vx:(Math.random()-.5)*16,vy:40+Math.random()*30,life:.25,c:Math.random()<.5?'#ffd447':'#ff7a3d'});
  if(L.y>=M.gy-7){L.y=M.gy-7;const off=Math.abs(L.x-M.pad.x),onPad=off<=M.pad.w/2-3,soft=L.vy<=30&&Math.abs(L.vx)<=22;
   if(onPad&&soft){const k=1-L.vy/30,c=1-off/(M.pad.w/2),pts=Math.round(60+90*k+50*c);M.score+=pts;M.msg=[k>.6&&c>.6?'Perfect!':'Soft!',`+${pts}`,'#7dffb0'];
    tone(660,.1,'square',.1);tone(990,.15,'square',.1,.08);vibe(25);mgBurst(M,L.x,M.gy,14,['#c9b8a6','#9a8f86','#ffffff'],30,40)}
   else{M.msg=['Crash',onPad?'Too fast':'Missed the pad','#ff6b6b'];tone(110,.35,'sawtooth',.14);vibe([60,30,60]);mgBurst(M,L.x,L.y,30,['#ffd447','#ff7a3d','#ff3b3b','#ffffff'],70,80);L.dead=1}
   M.state='pause';M.t=.9;M.L=L.dead?null:L}},
 draw(M){const x=M.x,W=M.W,H=M.H,pd=PLANETS[S.cur]||PLANETS[0];x.fillStyle='#070b1c';x.fillRect(0,0,W,H);
  for(const[a,b,c]of M.stars){x.fillStyle=c>.8?'#ffffff':'#7f8ab8';x.fillRect(Math.round(a),Math.round(b),1,1)}
  x.fillStyle=pd.col;x.beginPath();x.arc(W-30,40,14,0,7);x.fill();x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(W-26,44,14,0,7);x.fill();
  x.fillStyle=pd.t.cliff[1];x.fillRect(0,M.gy,W,H-M.gy);x.fillStyle=pd.t.a;x.fillRect(0,M.gy,W,4);x.fillStyle=pd.t.sp[1];for(let k=0;k<W;k+=9)x.fillRect(k+(k*7)%5,M.gy+8+(k*13)%14,3,2);
  const P=M.pad;if(P){x.fillStyle='#3a3f4e';x.fillRect(Math.round(P.x-P.w/2),M.gy-3,P.w,4);x.fillStyle='#ffd447';x.fillRect(Math.round(P.x-P.w/2),M.gy-3,P.w,1);
   const on=Math.floor(performance.now()/300)%2;x.fillStyle=on?'#7dffb0':'#2f6b4a';x.fillRect(Math.round(P.x-P.w/2),M.gy-5,2,2);x.fillRect(Math.round(P.x+P.w/2-2),M.gy-5,2,2)}
  const L=M.L;if(L&&M.state!=='intro'){const lx=Math.round(L.x),ly=Math.round(L.y);
   if(M.state==='fly'){x.fillStyle='rgba(125,255,176,.25)';for(let yy=ly+10;yy<M.gy-3;yy+=6)x.fillRect(lx,yy,1,3)}
   x.fillStyle='#0b101b';x.fillRect(lx-6,ly-7,12,11);x.fillStyle='#e8edf6';x.fillRect(lx-5,ly-6,10,8);x.fillStyle='#9aa6bd';x.fillRect(lx+2,ly-6,3,8);
   x.fillStyle='#38bdf8';x.fillRect(lx-3,ly-4,4,3);x.fillStyle='#e6ffff';x.fillRect(lx-3,ly-4,1,1);x.fillStyle='#ffd447';x.fillRect(lx-5,ly+1,10,1);
   x.fillStyle='#4d5772';x.fillRect(lx-6,ly+2,1,5);x.fillRect(lx+5,ly+2,1,5);x.fillRect(lx-7,ly+6,3,1);x.fillRect(lx+4,ly+6,3,1);
   if(L.flame>0){const f=2+Math.round(Math.random()*4*L.flame);x.fillStyle='#ff7a3d';x.fillRect(lx-2,ly+4,4,f);x.fillStyle='#ffd447';x.fillRect(lx-1,ly+4,2,Math.max(1,f-2))}
   if(L.side){x.fillStyle='#ffd447';x.fillRect(L.side<0?lx+6:lx-8,ly-3,2,2)}}
  mgFx(M);
  if(M.state==='count')mgText(x,String(Math.ceil(M.t)),W/2,H/2-30,'#ffd447',5);
  if(M.msg&&M.state==='pause'){mgText(x,M.msg[0],W/2,H/2-40,M.msg[2],3);mgText(x,M.msg[1],W/2,H/2-12,'#e2e8f0',2)}},
 hud(M){const L=M.L;return{l:`Landing ${Math.min(3,M.n+1)}/3`,fuel:L?L.fuel:0,v:L&&M.state==='fly'?`↓ ${Math.max(0,Math.round(L.vy))}`:'',vok:L&&L.vy<=30}}};

// ---------- 2. Meteor Defense ----------
GAMEFN.meteor={
 init(M){M.stars=[...Array(40)].map(()=>[Math.random()*M.W,Math.random()*M.H*.75,Math.random()]);M.gy=M.H-36;M.met=[];M.sp=0;M.shields=3;M.combo=0;M.lastHit=-9;M.cool=0;M.shake=0;M.rings=[];M.age=0;
  M.sky=[...Array(9)].map((_,k)=>({x:6+k*16+Math.random()*4,h:8+Math.floor(Math.random()*10),c:['#e8edf6','#cfd6e4','#ffd447','#7dd3fc'][k%4],dome:k%3===1}))},
 spawn(M){const r=Math.random(),big=r<.18,fast=!big&&r<.4,gold=M.age>6&&Math.random()<.05,x=10+Math.random()*(M.W-20),tx=Math.max(8,Math.min(M.W-8,x+(Math.random()-.5)*60)),sp=gold?95:fast?62:big?28:40,dy=M.gy-(-8),T=dy/sp;
  M.met.push({x,y:-8,vx:(tx-x)/T,vy:sp*(1+M.age/60),r:gold?4:big?8:fast?4:6,hp:big?2:1,pts:gold?50:fast?15:big?25:10,gold,rot:Math.random()*6})},
 hitAt(M,x,y,R){let best=null,bd=1e9;for(const m of M.met){const d=Math.hypot(m.x-x,m.y-y);if(d<=m.r+R&&d<bd){bd=d;best=m}}return best},
 blast(M,m){m.hp--;if(m.hp>0){mgBurst(M,m.x,m.y,6,['#c9b8a6','#ffffff'],30,20);tone(330,.06,'square',.08);m.r=6;return}
  M.met.splice(M.met.indexOf(m),1);const now=M.age;M.combo=now-M.lastHit<.7?M.combo+1:0;M.lastHit=now;const bonus=Math.min(20,M.combo*5),pts=m.pts+bonus;M.score+=pts;
  mgBurst(M,m.x,m.y,m.gold?22:14,m.gold?['#ffd447','#fff6a6','#ffffff']:['#ff7a3d','#ffd447','#9a8f86','#ffffff'],50,30);M.pops=(M.pops||[]).concat([{x:m.x,y:m.y,t:.7,s:'+'+pts+(M.combo>0?' x'+(M.combo+1):''),c:m.gold?'#ffd447':'#7dffb0'}]);
  tone(m.gold?1200:700+M.combo*60,.07,'square',.09);if(m.gold)tone(1600,.1,'square',.08,.06);vibe(12)},
 tap(M,x,y){const m=this.hitAt(M,x,y,9);if(m){this.blast(M,m);return}M.rings.push({x,y,t:.35})},
 step(M,dt){M.age+=dt;M.sp-=dt;if(M.sp<=0){this.spawn(M);M.sp=Math.max(.42,.95-M.age*.022)*(.7+Math.random()*.6)}
  M.cool-=dt;if(M.keys.fire&&M.cool<=0&&M.met.length){M.cool=.45;const low=M.met.reduce((a,b)=>a.y>b.y?a:b);M.rings.push({x:low.x,y:low.y,t:.2,k:1});this.blast(M,low)}
  for(const m of[...M.met]){m.x+=m.vx*dt;m.y+=m.vy*dt;m.rot+=dt*3;if(Math.random()<.6)M.fx.push({x:m.x-m.vx*.05+(Math.random()-.5)*m.r,y:m.y-m.r,vx:0,vy:-12,life:.3,c:m.gold?'#fff6a6':Math.random()<.5?'#ff7a3d':'#ffd447'});
   if(m.y>=M.gy-2){M.met.splice(M.met.indexOf(m),1);if(m.gold)continue;M.shields--;M.shake=.35;M.combo=0;mgBurst(M,m.x,M.gy,24,['#ff3b3b','#ff7a3d','#ffd447'],60,70);tone(90,.3,'sawtooth',.14);vibe([50,30,50]);
    if(M.shields<=0){M.endNote='Three meteors hit the colony';M.left=Math.min(M.left,.01)}}}
  for(const r of M.rings)r.t-=dt;M.rings=M.rings.filter(r=>r.t>0);for(const p of M.pops||[])p.t-=dt;M.pops=(M.pops||[]).filter(p=>p.t>0);M.shake=Math.max(0,M.shake-dt)},
 next(M){},
 draw(M){const x=M.x,W=M.W,H=M.H,pd=PLANETS[S.cur]||PLANETS[0],sx=M.shake?Math.round((Math.random()-.5)*4):0;x.save();x.translate(sx,0);
  x.fillStyle='#070b1c';x.fillRect(-4,0,W+8,H);for(const[a,b,c]of M.stars){x.fillStyle=c>.8?'#ffffff':'#7f8ab8';x.fillRect(Math.round(a),Math.round(b),1,1)}
  x.fillStyle='rgba(125,211,252,'+(.06+.04*M.shields)+')';x.fillRect(0,M.gy-30,W,30);x.fillStyle='rgba(125,211,252,.5)';if(M.shields>0)for(let k=0;k<W;k+=3)x.fillRect(k,M.gy-30+Math.round(Math.sin(k*.3+performance.now()/300)*1.5),2,1);
  for(const b of M.sky){const y=M.gy-b.h;x.fillStyle='#0b101b';x.fillRect(Math.round(b.x)-1,y-1,12,b.h+1);x.fillStyle=b.c;if(b.dome){x.fillRect(Math.round(b.x)+1,y+2,8,b.h-2);x.fillRect(Math.round(b.x)+2,y,6,2)}else x.fillRect(Math.round(b.x),y,10,b.h);
   x.fillStyle='#38bdf8';x.fillRect(Math.round(b.x)+3,y+4,2,2);x.fillRect(Math.round(b.x)+6,y+4,2,2)}
  x.fillStyle=pd.t.cliff[1];x.fillRect(0,M.gy,W,H-M.gy);x.fillStyle=pd.t.a;x.fillRect(0,M.gy,W,3);
  for(const m of M.met){const r=m.r;x.fillStyle=m.gold?'#fff6a6':'#ff7a3d';x.globalAlpha=.35;x.beginPath();x.arc(m.x,m.y,r+3,0,7);x.fill();x.globalAlpha=1;
   x.fillStyle='#0b101b';x.beginPath();x.arc(m.x,m.y,r+1,0,7);x.fill();x.fillStyle=m.gold?'#ffd447':m.hp>1?'#8a7a6a':'#9a8f86';x.beginPath();x.arc(m.x,m.y,r,0,7);x.fill();
   x.fillStyle=m.gold?'#fff6a6':'#c9b8a6';x.fillRect(Math.round(m.x-r/2),Math.round(m.y-r/2),Math.max(1,Math.round(r/2)),Math.max(1,Math.round(r/2)));x.fillStyle='#5a4e44';x.fillRect(Math.round(m.x+r/4),Math.round(m.y),2,2)}
  for(const r of M.rings){x.strokeStyle=r.k?'rgba(125,255,176,'+(r.t*4)+')':'rgba(226,232,240,'+(r.t*2.5)+')';x.lineWidth=1;x.beginPath();x.arc(r.x,r.y,(r.k?4:6)+(.35-r.t)*20,0,7);x.stroke()}
  mgFx(M);for(const p of M.pops||[])mgText(x,p.s,p.x,Math.round(p.y-20+p.t*12),p.c,1);x.restore();
  if(M.state==='count')mgText(x,String(Math.ceil(M.t)),W/2,H/2-30,'#ffd447',5);
},
 hud(M){return{l:'Shields '+'♥'.repeat(Math.max(0,M.shields))+'♡'.repeat(3-Math.max(0,M.shields))}}};

// ---------- 3. Crystal Rain ----------
// The collector glides toward the held finger / mouse (fast but not instant), or moves with ← → / A D.
// A crystal is 10 points + a streak bonus (+1 per catch in a row, max +10), a gold crystal 40; a caught rock costs
// 1 of 3 hull and the streak, and a missed crystal ends the streak. Rocks have a red light so they read at a glance.
GAMEFN.rain={
 init(M){M.stars=[...Array(36)].map(()=>[Math.random()*M.W,Math.random()*M.H*.8,Math.random()]);M.gy=M.H-28;M.it=[];M.sp=.3;M.hull=3;M.streak=0;M.best=0;M.age=0;M.shake=0;M.hurt=0;M.pops=[];
  M.C={x:M.W/2,w:28,y:M.gy-6,tilt:0};M.col=(typeof CRYCOL!=='undefined'&&CRYCOL[typeof crystalOf==='function'?crystalOf(S.cur):'lq'])||['#ffffff','#e8ecff','#b6bfe8']},
 spawn(M){const rock=Math.random()<Math.min(.4,.24+M.age*.006),gold=!rock&&M.age>4&&Math.random()<.07,x=10+Math.random()*(M.W-20);
  if(!rock)M.nc=(M.nc||0)+1;M.it.push({x,y:-8,vx:(Math.random()-.5)*10,vy:(rock?62:52)*(1+M.age/45)*(.85+Math.random()*.3),r:rock?6:5,rock,gold,wob:Math.random()*6})},
 step(M,dt){M.age+=dt;M.sp-=dt;if(M.sp<=0){this.spawn(M);M.sp=Math.max(.34,.62-M.age*.011)*(.75+Math.random()*.5)}
  const C=M.C,lim=C.w/2+2;let v=0;if(M.keys.l)v=-165;else if(M.keys.r)v=165;else if(M.hold&&M.hx!==null){const d=M.hx-C.x;v=Math.abs(d)<1?0:Math.sign(d)*Math.min(260,Math.abs(d)*14)}
  C.x=Math.max(lim,Math.min(M.W-lim,C.x+v*dt));C.tilt+=((v/165)-C.tilt)*Math.min(1,dt*10);
  for(const m of[...M.it]){m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.x<6||m.x>M.W-6)m.vx=-m.vx;
   if(m.y>=C.y-5&&m.y<=C.y+5&&Math.abs(m.x-C.x)<=C.w/2+m.r*.6){M.it.splice(M.it.indexOf(m),1);this.grab(M,m);continue}
   if(m.y>=M.gy+2){M.it.splice(M.it.indexOf(m),1);if(!m.rock){M.streak=0;mgBurst(M,m.x,M.gy,5,[M.col[1],M.col[2]],20,40)}else mgBurst(M,m.x,M.gy,6,['#6b6f7e','#9a8f86'],25,50)}}
  for(const p of M.pops)p.t-=dt;M.pops=M.pops.filter(p=>p.t>0);M.shake=Math.max(0,M.shake-dt);M.hurt=Math.max(0,M.hurt-dt)},
 grab(M,m){const C=M.C;if(m.rock){M.hull--;M.streak=0;M.shake=.35;M.hurt=.5;mgBurst(M,m.x,C.y,22,['#ff3b3b','#ff7a3d','#9a8f86','#ffffff'],60,60);M.pops.push({x:m.x,y:C.y-6,t:.7,s:'Ouch',c:'#ff6b6b'});
   tone(100,.3,'sawtooth',.14);vibe([50,30,50]);if(M.hull<=0){M.endNote='Three rocks smashed the collector';M.left=Math.min(M.left,.01)}return}
  M.got=(M.got||0)+1;M.streak++;M.best=Math.max(M.best,M.streak);const pts=(m.gold?40:10)+Math.min(10,M.streak-1);M.score+=pts;
  M.pops.push({x:m.x,y:C.y-6,t:.7,s:'+'+pts,c:m.gold?'#ffd447':'#7dffb0'});mgBurst(M,m.x,C.y-3,m.gold?16:8,m.gold?['#ffd447','#fff6a6','#ffffff']:M.col,35,40);
  tone(m.gold?1100:600+Math.min(12,M.streak)*45,.07,'square',.09);if(m.gold)tone(1500,.12,'square',.08,.06);vibe(10)},
 next(M){},
 draw(M){const x=M.x,W=M.W,H=M.H,pd=PLANETS[S.cur]||PLANETS[0],sx=M.shake?Math.round((Math.random()-.5)*4):0;x.save();x.translate(sx,0);
  x.fillStyle='#070b1c';x.fillRect(-4,0,W+8,H);for(const[a,b,c]of M.stars){x.fillStyle=c>.8?'#ffffff':'#7f8ab8';x.fillRect(Math.round(a),Math.round(b),1,1)}
  x.fillStyle=pd.col;x.beginPath();x.arc(W-14,30,13,0,7);x.fill();x.fillStyle='rgba(7,11,28,.6)';x.beginPath();x.arc(W-9,34,13,0,7);x.fill();
  x.fillStyle=pd.t.cliff[1];x.fillRect(-4,M.gy,W+8,H-M.gy);x.fillStyle=pd.t.a;x.fillRect(-4,M.gy,W+8,3);x.fillStyle=pd.t.sp[1];for(let k=0;k<W;k+=11)x.fillRect(k+(k*7)%5,M.gy+8+(k*13)%12,3,2);
  for(const m of M.it){const X=Math.round(m.x),Y=Math.round(m.y);
   if(m.rock){x.fillStyle='#0b101b';x.beginPath();x.arc(X,Y,m.r+1,0,7);x.fill();x.fillStyle='#5c5f6e';x.beginPath();x.arc(X,Y,m.r,0,7);x.fill();x.fillStyle='#7d8091';x.fillRect(X-3,Y-3,3,2);
    x.fillStyle='#3a3c47';x.fillRect(X+1,Y+1,3,2);x.fillStyle='#ff6b6b';x.fillRect(X-1,Y-m.r-4,2,2);continue}
   const c=m.gold?['#fff6a6','#ffd447','#a07a10']:M.col,r=m.r,h=Math.round(r*1.4);x.globalAlpha=.16+.08*Math.sin(performance.now()/200+m.wob);x.fillStyle=c[1];x.beginPath();x.arc(X,Y,r+3,0,7);x.fill();x.globalAlpha=1;
   x.fillStyle='#0b101b';x.beginPath();x.moveTo(X,Y-h-1);x.lineTo(X+r+1,Y);x.lineTo(X,Y+h+1);x.lineTo(X-r-1,Y);x.fill();
   x.fillStyle=c[2];x.beginPath();x.moveTo(X,Y-h);x.lineTo(X+r,Y);x.lineTo(X,Y+h);x.lineTo(X-r,Y);x.fill();
   x.fillStyle=c[1];x.beginPath();x.moveTo(X,Y-h);x.lineTo(X,Y+h);x.lineTo(X-r,Y);x.fill();x.fillStyle=c[0];x.fillRect(X-2,Y-3,1,3);
   if(Math.sin(performance.now()/120+m.wob)>.7){x.fillStyle='#ffffff';x.fillRect(X+1,Y-h+1,1,1)}}
  const C=M.C,cx=Math.round(C.x),cy=Math.round(C.y),hw=C.w/2,t=Math.round(C.tilt*2);
  x.fillStyle='#0b101b';x.fillRect(cx-hw-1,cy-5,C.w+2,9);x.fillStyle=M.hurt&&Math.floor(M.hurt*12)%2?'#ff6b6b':'#e8edf6';x.fillRect(cx-hw,cy-4,C.w,7);
  x.fillStyle='#9aa6bd';x.fillRect(cx-hw,cy+1,C.w,2);x.fillStyle='#ffd447';x.fillRect(cx-hw,cy-4,2,3);x.fillRect(cx+hw-2,cy-4,2,3);x.fillStyle='#38bdf8';x.fillRect(cx-hw+3,cy-3,C.w-6,1);
  for(let k=0;k<Math.min(6,M.streak);k++){x.fillStyle=M.col[k%2];x.fillRect(cx-hw+4+k*4,cy-2,3,2)}
  x.fillStyle='#4d5772';x.fillRect(cx-hw+3-t,cy+4,4,2);x.fillRect(cx+hw-7-t,cy+4,4,2);
  if(M.state==='fly'&&Math.random()<.7)M.fx.push({x:cx+(Math.random()-.5)*C.w*.6,y:cy+6,vx:0,vy:22,life:.2,c:Math.random()<.5?'#7dd3fc':'#38bdf8'});
  mgFx(M);for(const p of M.pops)mgText(x,p.s,p.x,Math.round(p.y-20+p.t*12),p.c,1);
  if(M.streak>=3&&M.state==='fly')mgText(x,'Streak '+M.streak,W/2,14,'#7dffb0',1);x.restore();
  if(M.state==='count')mgText(x,String(Math.ceil(M.t)),W/2,H/2-30,'#ffd447',5)},
 hud(M){return{l:'Hull '+'♥'.repeat(Math.max(0,M.hull))+'♡'.repeat(3-Math.max(0,M.hull))}}};

// ---------- 4. Power Grid ----------
// Wire tiles are bit masks (N 1, E 2, S 4, W 8). A puzzle is made from a known answer: a random spanning tree grown from
// the cell next to the generator (left edge), 2-3 of its leaves (paths of at most PGL.max cells) become buildings, and only the wires on their paths
// are kept (plus a few loose decoy pieces). The kept tiles are then turned at random. Buildings never turn.
// Par = the fewest clockwise taps back to the answer, tile by tile; a straight tile looks the same after 2 turns, so it
// needs at most 1. A start needs at least PGL.min taps and has no building powered, so it is never (nearly) solved.
// Score: 100 / 150 / 200 per grid, +20 at or under par; all 3 done: +5 per second left; time out: +20 per lit building.
const PGD=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];   // dx, dy, own bit, the neighbour's facing bit
const pgRot=m=>((m<<1)|(m>>3))&15,pgRotL=m=>((m>>1)|(m<<3))&15;
const pgDist=(a,b)=>{for(let r=0;r<4;r++){if(a===b)return r;a=pgRot(a)}return 99};
const PGL=[{n:4,b:2,min:4,max:7,pts:100,dec:0},{n:5,b:2,min:6,max:9,pts:150,dec:2},{n:5,b:3,min:8,max:11,pts:200,dec:3}];   // max: cells on the answer's wires
function pgPow(P){const n=P.n,T=P.T,on=new Array(n*n).fill(0),q=[];if(T[P.g*n].m&8){on[P.g*n]=1;q.push(P.g*n)}
 while(q.length){const c=q.shift(),x=c%n,y=(c/n)|0;for(const[dx,dy,bit,op]of PGD){const a=x+dx,b=y+dy,d=b*n+a;if(a<0||b<0||a>=n||b>=n||on[d])continue;if((T[c].m&bit)&&(T[d].m&op)){on[d]=1;q.push(d)}}}
 let lit=0,nb=0;T.forEach((t,c)=>{if(t.b){nb++;if(on[c])lit++}});return{on,lit,nb}}
function pgMake(k){const L=PGL[k],n=L.n,N=n*n,rnd=a=>a[Math.floor(Math.random()*a.length)];
 for(let tries=0;;tries++){const g=Math.floor(Math.random()*n),root=g*n,par=new Array(N).fill(-1),seen=new Array(N).fill(0),dep=new Array(N).fill(0),fr=[];seen[root]=1;
  // randomized Prim: a bushy tree with short branches, so the answer paths stay short
  const grow=c=>{const x=c%n,y=(c/n)|0;for(const[dx,dy]of PGD){const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<n&&b<n&&!seen[b*n+a])fr.push([c,b*n+a])}};grow(root);
  while(fr.length){const[c,d]=fr.splice(Math.floor(Math.random()*fr.length),1)[0];if(seen[d])continue;seen[d]=1;par[d]=c;dep[d]=dep[c]+1;grow(d)}
  const kids=new Array(N).fill(0);par.forEach(p=>{if(p>=0)kids[p]++});
  const leaves=[...Array(N).keys()].filter(c=>c!==root&&!kids[c]&&dep[c]>=(tries<500?2:1)).sort(()=>Math.random()-.5);if(leaves.length<L.b)continue;
  const bs=leaves.slice(0,L.b),on=new Set();for(const b of bs)for(let c=b;c>=0;c=par[c])on.add(c);
  if(on.size>L.max&&tries<2000)continue;
  const sol=new Array(N).fill(0);for(const c of on){const p=par[c];if(p<0)continue;const[dx,dy,bit,op]=PGD.find(([dx,dy])=>c%n+dx===p%n&&((c/n)|0)+dy===((p/n)|0));sol[c]|=bit;sol[p]|=op}
  sol[root]|=8;
  const T=[...Array(N)].map((_,c)=>({sol:on.has(c)?sol[c]:0,m:on.has(c)?sol[c]:0,b:bs.includes(c),an:0}));
  T.map((t,c)=>t.m?-1:c).filter(c=>c>=0).sort(()=>Math.random()-.5).slice(0,L.dec).forEach(c=>{T[c].m=rnd([5,3,6,12]);T[c].decoy=1});
  let parT=0;for(const t of T){if(t.b||!t.m)continue;for(let r=Math.floor(Math.random()*4);r>0;r--)t.m=pgRot(t.m);if(!t.decoy)parT+=pgDist(t.m,t.sol)}
  const P={n,g,T,par:parT,taps:0,k};if((parT<L.min||pgPow(P).lit>0)&&tries<2000)continue;return P}}
GAMEFN.grid={
 init(M){M.k=0;M.kb=0;M.solved=0;M.stars=[...Array(30)].map(()=>[Math.random()*M.W,Math.random()*M.H,Math.random()]);this.load(M)},
 load(M){const P=M.P=pgMake(M.k);P.ts=P.n===4?32:26;P.x0=Math.round((M.W-P.n*P.ts)/2)+4;P.y0=Math.round((M.H-P.n*P.ts)/2)+6;M.cur=[0,P.g];M.pw=pgPow(P);M.msg=null},
 cell(M,x,y){const P=M.P,i=Math.floor((x-P.x0)/P.ts),j=Math.floor((y-P.y0)/P.ts);return i>=0&&j>=0&&i<P.n&&j<P.n?j*P.n+i:-1},
 tap(M,x,y,e){const c=this.cell(M,x,y);if(c<0)return;M.kb=0;M.cur=[c%M.P.n,(c/M.P.n)|0];this.turn(M,c,!!e&&e.button===2)},
 turn(M,c,ccw){const P=M.P,t=P.T[c];if(M.state!=='fly'||!t||!t.m||t.b)return;t.m=ccw?pgRotL(t.m):pgRot(t.m);t.an=ccw?-1:1;P.taps++;tone(ccw?420:480,.04,'square',.06);
  const pw=pgPow(P);if(pw.lit>M.pw.lit){tone(780,.08,'square',.08);vibe(10)}M.pw=pw;if(pw.lit===pw.nb)this.done(M)},
 done(M){const P=M.P,L=PGL[M.k],bon=P.taps<=P.par?20:0,pts=L.pts+bon;M.score+=pts;M.solved++;
  P.T.forEach((t,c)=>{if(t.b)mgBurst(M,P.x0+(c%P.n+.5)*P.ts,P.y0+(((c/P.n)|0)+.5)*P.ts,14,['#ffd447','#7dffb0','#ffffff'],45,30)});
  tone(660,.1,'square',.1);tone(880,.1,'square',.1,.08);tone(1320,.16,'square',.1,.16);vibe([20,30,20]);
  if(M.k>=PGL.length-1){const b=5*Math.ceil(M.left);M.score+=b;M.all=1;M.endNote=`All 3 grids online! +${b} time bonus`;M.left=Math.min(M.left,.01);return}
  M.msg=['Grid online!',`+${pts}${bon?' par':''}`,'#7dffb0'];M.state='pause';M.t=1},
 next(M){M.k++;this.load(M);M.state='fly'},
 step(M){if(M.left<=0&&!M.fin&&!M.all){M.fin=1;const l=M.pw.lit;if(l){M.score+=20*l;M.endNote=`Time! ${l} building${l>1?'s':''} powered: +${20*l}`}}},
 draw(M){const x=M.x,W=M.W,H=M.H,P=M.P,n=P.n,ts=P.ts,pw=M.pw,w=Math.round(ts*.22),hw=ts/2,now=performance.now();
  x.fillStyle='#070b1c';x.fillRect(0,0,W,H);for(const[a,b,c]of M.stars){x.fillStyle=c>.8?'#ffffff':'#3b4470';x.fillRect(Math.round(a),Math.round(b),1,1)}
  x.fillStyle='#0b101b';x.fillRect(P.x0-3,P.y0-3,n*ts+6,n*ts+6);x.fillStyle='#2a3350';x.fillRect(P.x0-2,P.y0-2,n*ts+4,1);
  P.T.forEach((t,c)=>{const i=c%n,j=(c/n)|0,X=P.x0+i*ts,Y=P.y0+j*ts;x.fillStyle=(i+j)%2?'#121a2c':'#172036';x.fillRect(X,Y,ts,ts);x.fillStyle='#0b101b';x.fillRect(X,Y+ts-1,ts,1);x.fillRect(X+ts-1,Y,1,ts);
   if(!t.m)return;const lit=pw.on[c];x.save();x.translate(X+hw,Y+hw);if(t.an){x.rotate(-t.an*Math.PI/2);t.an*=.7;if(Math.abs(t.an)<.03)t.an=0}
   const arm=(col,e)=>{x.fillStyle=col;for(const[dx,dy,bit]of PGD){if(!(t.m&bit))continue;if(dx)x.fillRect(dx>0?-e:-hw,-w/2-e,hw+e,w+2*e);else x.fillRect(-w/2-e,dy>0?-e:-hw,w+2*e,hw+e)}x.fillRect(-w/2-e-1,-w/2-e-1,w+2*e+2,w+2*e+2)};
   arm('#0b101b',1);arm(lit?'#7dffb0':'#4d5772',0);x.fillStyle=lit?'#eafff2':'#6b7590';for(const[dx,dy,bit]of PGD)if(t.m&bit){if(dx)x.fillRect(dx>0?0:-hw,-1,hw,1);else x.fillRect(-1,dy>0?0:-hw,1,hw)}
   if(t.b){const s=Math.round(ts*.3);x.fillStyle='#0b101b';x.fillRect(-s-1,-s+2,2*s+2,2*s);x.fillStyle=lit?'#e8edf6':'#8a94aa';x.fillRect(-s,-s+3,2*s,2*s-2);
    x.fillStyle=lit?'#ff9f43':'#5a4e44';x.fillRect(-s-1,-s,2*s+2,4);x.fillStyle=lit?(Math.floor(now/400)%2?'#ffd447':'#fff6a6'):'#1e293b';x.fillRect(-s+3,-s+6,4,4);x.fillRect(s-7,-s+6,4,4);x.fillStyle='#4d5772';x.fillRect(-2,s-5,4,4)}
   x.restore()});
  const gy=P.y0+P.g*ts+hw,gx=P.x0-13,gl=pw.on[P.g*n];x.fillStyle='#0b101b';x.fillRect(gx-1,gy-9,12,18);x.fillStyle='#ffd447';x.fillRect(gx,gy-8,10,16);x.fillStyle='#a07a10';x.fillRect(gx,gy+5,10,3);
  x.fillStyle=Math.floor(now/250)%2?'#ffffff':'#0b101b';x.fillRect(gx+5,gy-6,2,4);x.fillRect(gx+3,gy-3,4,2);x.fillRect(gx+3,gy-1,2,4);
  x.fillStyle=gl?'#7dffb0':'#ffd447';x.fillRect(gx+10,gy-w/2,P.x0-gx-10,w);
  if(M.kb&&M.state==='fly'){x.strokeStyle='#ffd447';x.lineWidth=2;x.strokeRect(P.x0+M.cur[0]*ts+1,P.y0+M.cur[1]*ts+1,ts-2,ts-2)}
  mgText(x,`${pw.lit} of ${pw.nb} powered`,W/2,P.y0-18,pw.lit?'#7dffb0':'#94a3b8',1);
  mgFx(M);
  if(M.state==='count')mgText(x,String(Math.ceil(M.t)),W/2,H/2-30,'#ffd447',5);
  if(M.msg&&M.state==='pause'){mgText(x,M.msg[0],W/2,P.y0-44,M.msg[2],2);mgText(x,M.msg[1],W/2,P.y0-30,'#e2e8f0',1)}},
 hud(M){return{l:`Grid ${Math.min(3,M.k+1)}/3`}}};
// keyboard: a cursor over the tiles (it appears once a key is used; a tap hides it again)
addEventListener('keydown',e=>{if(!MG||MG.id!=='grid'||MG.state!=='fly')return;const M=MG,P=M.P,c=M.cur,
 mv={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[e.code];
 if(mv){e.preventDefault();if(M.kb){c[0]=Math.max(0,Math.min(P.n-1,c[0]+mv[0]));c[1]=Math.max(0,Math.min(P.n-1,c[1]+mv[1]))}M.kb=1;return}
 if(e.repeat)return;if(e.code==='Space'||e.code==='Enter'||e.code==='KeyQ'){e.preventDefault();M.kb=1;GAMEFN.grid.turn(M,c[1]*P.n+c[0],e.code==='KeyQ'||(e.code==='Space'&&e.shiftKey))}});

// ---------- test hooks ----------
window.__SC.vis.visWindow=visWindow;
window.__SC.mg={GAMES,mgOpen,mgEnd,mgFinish,gameFor,mgReward,visLine,get st(){return MG},mgBest,pg:{make:pgMake,pow:pgPow,dist:pgDist,rot:pgRot,rotL:pgRotL,L:PGL}};
