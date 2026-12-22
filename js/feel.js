// ================= STAR COLONY 3.5: playtest feedback package (stage requirements, building card, Trade Hub, offer
// notifications, celebrations) =================

// ---------- stage requirements: what the next stage needs, in full words, with progress ----------
const REQ_TXT={
 pop:['Colonists','New colonists arrive while there is free housing, enough food and oxygen, and happiness is 35% or more.'],
 rs:['Research','Research Labs make research: build more Labs, or tap one and upgrade it. Beam Lunar Quartz into a Lab for +25%.'],
 pl:['Worlds','Scan and colonize more worlds from the planet tabs at the top.'],
 circ:['Circuits','Delivered when the stage is reached. Fabricators make them from Glass and Alloy.'],hull:['Hull Plates','Delivered when the stage is reached. Fabricators make them from Alloy and Ceramics.'],
 cryo:['Cryo Cores','Delivered when the stage is reached. Fabricators make them from Coolant and Glass.']};
function stageReqs(k){const st=STAGES[k];if(!st)return[];const L=[{id:'pop',have:S.pop,need:st.pop}];
 if(st.rs)L.push({id:'rs',have:S.rs,need:st.rs});if(st.pl)L.push({id:'pl',have:colonized(),need:st.pl});if(st.parts)for(const q in st.parts)L.push({id:q,have:S[q]||0,need:st.parts[q]});
 return L.map(r=>({...r,label:REQ_TXT[r.id][0],ok:r.have>=r.need}))}
const reqLine=k=>stageReqs(k).map(r=>`<span class="req${r.ok?' ok':''}">${r.ok?'✓ ':''}${r.label} ${fmt(Math.min(r.have,r.need))} / ${fmt(r.need)}</span>`).join('<span class="reqdot"> · </span>');
// which stage a goal is about ("Reach the Settlement stage"), or -1
const goalStage=m=>{const r=m&&/^Reach the (.+) stage$/.exec(m[0]);return r?STAGES.findIndex(s=>s.n===r[1]):-1};
const _renderRes38=renderRes;
// 4.0.3: one target. The stage bar names the next stage; the goal banner is "step x/y" on the way there
// (the goals between two "Reach the X stage" goals), so players see one path, not two main goals.
function goalStep(){const i=S.mis;if(!GOALS[i])return null;let a=i-1;while(a>=0&&goalStage(GOALS[a])<1)a--;let b=i;while(b<GOALS.length&&goalStage(GOALS[b])<1)b++;
 if(b>=GOALS.length)return null;return{n:i-a,of:b-a,to:STAGES[goalStage(GOALS[b])].n}}
renderRes=function(){_renderRes38();const nx=STAGES[S.stage+1];
 if(nx)$('stnext').textContent=`Next stage: ${nx.n}`;
 const m=GOALS[S.mis],k=goalStage(m),st=goalStep();
 if(S._short||S._r<1)return;
 const pre=st?`<span class="step">${st.n===st.of?`Last step to ${st.to}`:`Step ${st.n}/${st.of} to ${st.to}`}</span>`:'';
 if(k>0)$('goal').innerHTML=`${ic('goal')}<span>${pre}${m[0]} <span class="rw">${costHtml(m[2])}</span><br><span class="reqs">${reqLine(k)}</span></span>`;
 else if(m)$('goal').innerHTML=`${ic('goal')}<span>${pre}${m[0]} <span class="rw">${costHtml(m[2])}</span></span>`};
// tap the goal banner: how to get there (or, during a shortage, how to fix it)
function stageHelp(k){const st=STAGES[k],pi=S.cur,btn=t=>B[t]&&B[t].st<=S.stage&&(!B[t].pl||B[t].pl===PLANETS[pi].id)?`<button class="btn g" data-pfix="${t}">${img(t)}${B[t].n}</button>`:'';
 const how={pop:()=>fixers('house',pi).map(([t])=>btn(t)).join('')+btn('farm')+btn('oxy'),rs:()=>btn('lab')+btn('uni')+btn('qins')+(pi===0?btn('ext'):''),pl:()=>`<button class="btn g" id="gPl">${ic('map')}Planets</button>`,circ:()=>btn('fab'),hull:()=>btn('fab'),cryo:()=>btn('fab')};
 modal(`<h2>${ic('goal')}<span>Reach ${st.n}<br><span style="font-size:12px;color:#94A3B8;font-weight:600">${stageReqs(k).filter(r=>r.ok).length} of ${stageReqs(k).length} done</span></span></h2>
 ${stageReqs(k).map(r=>`<div class="reqbox${r.ok?' ok':''}"><div class="rh"><b>${r.ok?'✓ ':''}${r.label}</b><span>${fmt(Math.min(r.have,r.need))} / ${fmt(r.need)}</span></div><div class="cbar"><i style="width:${Math.min(100,100*r.have/r.need).toFixed(1)}%"></i></div>${r.ok?'':`<p>${REQ_TXT[r.id][1]}</p><div class="row2">${how[r.id]()}</div>`}</div>`).join('')}
 <div class="row2"><button class="btn" data-close>Close</button></div>`);
 probBind();const g=$('gPl');if(g)g.onclick=()=>{closeModal();const i=PLANETS.findIndex((p,j)=>!S.pl[j].col&&S.stage>=p.st);showColonize(i>=0?i:S.cur)}}
function goalHelp(){const m=GOALS[S.mis],k=goalStage(m),c=S._c||calc(),pi=S.cur;
 if(S._short||S._r<1){const kind=S._r<1?'en':S.fo<=0?'food':'ox',fx=fixers(kind,pi);
  modal(`<h2>${ic(kind==='en'?'en':'fire')}<span>${kind==='en'?`Short ${fmt(Math.ceil((c.enC-c.enP)*10)/10)} energy`:kind==='food'?'Colonists are starving':'Colonists are suffocating'}</span></h2>
  <p>${kind==='en'?'Buildings that need energy are slowing down. Build more power:':kind==='food'?'Food has run out. Build a farm:':'Oxygen has run out. Build an O2 Generator:'}</p>
  <div class="row2">${fx.map(([t,v])=>`<button class="btn g" data-pfix="${t}">${img(t)}${B[t].n} (${v})</button>`).join('')}</div><div class="row2"><button class="btn" data-close>Close</button></div>`);probBind();return}
 if(k>0){stageHelp(k);return}
 $('bMis').onclick()}
$('goal').addEventListener('click',()=>{if(started)goalHelp()});
// the Goals list: the current stage goal shows its requirements too
const _mis38=$('bMis').onclick;
$('bMis').onclick=()=>{_mis38();const c=document.querySelector('.ml.cur'),k=goalStage(GOALS[S.mis]);if(c&&k>0)c.querySelector('span:last-child').insertAdjacentHTML('beforeend',`<br><span class="reqs">${reqLine(k)}</span>`)};

// ---------- the docked building card: what the selected building does, until it is placed or cancelled ----------
// Above the build bar on phone, next to the build list on PC; on PC hovering a build button shows that building.
// One-line purpose, what it makes and uses, cost (red where you can't pay), notes, and what it will do here
// (the placement warning: energy, workers).
function bcardHtml(t,locked,phone,open){const d=B[t],pi=S.cur,m=1,mk=[],us=[],nt=[];const chip=(i,s,c)=>`<span class="bc${c?' '+c:''}">${ic(i)}${s}</span>`;
 if(d.p)for(const r in d.p){const v=d.p[r];if(v>0)mk.push(chip(r,'+'+(v*m*pmod(pi,t)*kmod(pi,r)).toFixed(1)+'/s'));else us.push(chip(r,(v*m).toFixed(1)+'/s','neg'))}
 if(d.cap)mk.push(chip('pop','+'+fmt(d.cap*(pi===5?1.2:1))+' housing'));
 if(d.en>0)mk.push(chip('en','+'+fmt(d.en*enMod(pi)*(t==='solar'?pmod(pi,'solar'):1))+' energy'));
 if(d.mine)mk.push(chip(PLANETS[pi].u,'mines '+(d.mine*kmod(pi,PLANETS[pi].u)).toFixed(1)+'/s'));
 if(d.store)mk.push(chip(PLANETS[pi].u,'holds '+STCAP[1]));
 if(d.hap>0)mk.push(chip('hap','+'+d.hap+' happy'));else if(d.hap<0)us.push(chip('hap',d.hap+' happy','neg'));
 if(t==='relay'||t==='split')mk.push(chip('scan',t==='split'?'4 beams':'1 beam, 6 tiles'));
 if(t==='market')mk.push(chip('lq','sells crystals'));
 if(d.en<0)us.push(chip('en',d.en+' energy'));
 if(d.jobs)us.push(chip('jobs',d.jobs+' workers'));
 const fk=Object.keys(FEED).find(q=>FEED[q]===t);
 if(fk!==undefined)nt.push(+fk===pi?`${ic(PLANETS[pi].u)}Feed with ${RN[PLANETS[pi].u]} by beam: +25%`:(typeof xfxOf==='function'&&xfxOf(t,pi)?`${ic(PLANETS[+fk].u)}Feed with ${RN[PLANETS[+fk].u]}: ship it here from ${PLANETS[+fk].n} by Orbital Relay (Metropolis)`:`${ic(PLANETS[+fk].u)}Fed with ${RN[PLANETS[+fk].u]} on ${PLANETS[+fk].n} only`));
 if(d.dep)nt.push(`${ic('ext')}Must stand on a crystal deposit`);
 if(d.pl)nt.push(`${ic('map')}${PLANETS.find(p=>p.id===d.pl).n} only`);
 if(d.noLuna)nt.push(`${ic('map')}Not on Luna`);
 if(d.wonder)nt.push(`${ic('star')}Wonder: only one`);
 if(typeof bcardNotes==='function')nt.push(...bcardNotes(t));
 const free=S.free&&S.free[t]>0,cost=free?`<span class="pos">Free ×${S.free[t]}</span>`:Object.entries(costOf(t)).map(([k,v])=>`<span class="${S[k]>=v?'':'neg'}">${ic(k)}${fmt(v)}</span>`).join('');
 const ef=locked?null:effectOf(t,pi);
 const head=`<div class="bh">${img(t)}<span class="bn"><b>${d.n}</b><span class="bd">${d.d.match(/^[^.]*\.?/)[0]}</span></span>${locked?'':'<button class="bx" id="bcX" aria-label="Cancel">✕</button>'}</div>`;
 const body=`${mk.length?`<div class="bl"><span class="bk">Makes</span>${mk.join('')}</div>`:''}${us.length?`<div class="bl"><span class="bk">Uses</span>${us.join('')}</div>`:''}
 ${nt.length?`<div class="bl bnote">${nt.map(x=>`<span>${x}</span>`).join('')}</div>`:''}
 <div class="bl"><span class="bk">Cost</span><span class="bcost">${cost}</span></div>
 ${locked?`<div class="bl bwarn">${ic('lock')}Unlocks at the ${STAGES[d.st].n} stage</div>`:ef&&ef.html?`<div class="bl ${ef.bad?'bwarn':'bok'}"><span class="bk">Here</span>${ef.html}</div>`:''}
 ${locked?'':`<div class="bhint">Tap an empty tile to build${d.dep?' (on a deposit)':''} · right-click or ✕ to cancel</div>`}`;
 if(!phone||locked)return head+body;
 // phone (4.0.2): one line at the top of the map: icon, name, cost, what it does here, ✕. Tap it for the whole card.
 const efc=effectOf(t,pi,true),desc=d.d.match(/^[^.]*\.?/)[0],tr=S.track&&S.track.b===t;
 return`<div class="bq" id="bcQ">${img(t)}<b class="bqn">${d.n}</b><span class="bcost">${cost}</span>${efc.html?`<span class="bqe${efc.bad?' bad':efc.warn?' warn':''}">${efc.html}</span>`:''}<i class="bqc">${open?'▴':'▾'}</i><button class="bx" id="bcX" aria-label="Cancel">✕</button></div>`
  +(open?`<div class="bdesc">${desc}</div>${body}<div class="bl"><button class="btn" id="bcTrack">${tr?'📌 Tracked':'📌 Track'}</button></div>`:'')}
let bcHover=null,bcKey='',bcOpen=false,bcLastT=null,bcSwallow=0;
// the chip covers the top of the map: tell the camera (topPad, js/engine.js), so the top row of tiles can be moved out from under it
function bcPad(chip){let pad=0;if(chip){const q=$('bcQ');if(q){const r=q.getBoundingClientRect(),c=wc.getBoundingClientRect(),k=wc.height/c.height;pad=Math.max(0,(r.bottom-c.top)*k-G.y+4*k)}}
 if(Math.abs(pad-topPad)>1){topPad=pad;clampView()}}
function bcardShow(){let h=$('bcard');if(!h){h=document.createElement('div');h.id='bcard';h.className='panel';$('gridwrap').appendChild(h)}
 const t=bcHover||sel,show=started&&t&&B[t]&&!beamMode&&!layoutMode&&moving===null&&!modalOpen()&&!tut;   // a guide explains it itself
 if(!show){if(h.style.display!=='none'){h.style.display='none';bcKey=''}$('gridwrap').classList.remove('bchip');topPad=0;return}
 const locked=bcHover&&B[bcHover].st>S.stage,phone=!PC_LAYOUT.matches,chip=phone&&!locked;if(t!==bcLastT){bcLastT=t;bcOpen=false}
 const open=chip&&bcOpen,html=bcardHtml(t,locked,chip,open),key=t+'|'+html+'|'+chip;
 // phone: the chip sits under a disaster warning banner instead of behind it
 let top='';if(chip){const dw=$('dwarn');if(dw&&getComputedStyle(dw).display!=='none'&&!dw.classList.contains('after'))top=(dw.offsetTop+dw.offsetHeight+4)+'px'}
 if(h.style.top!==top)h.style.top=top;$('gridwrap').classList.toggle('bchip',chip);
 bcPad(chip);
 if(key===bcKey&&h.style.display==='block')return;bcKey=key;
 h.innerHTML=html;h.className='panel'+(locked?' locked':'')+(chip?' chip'+(open?' open':''):'');h.style.display='block';
 const x=$('bcX');if(x)x.onclick=e=>{e.stopPropagation();bcOpen=false;sel=null;renderBuild();bcardShow()};
 const q=$('bcQ');if(q)q.onclick=()=>{bcOpen=!bcOpen;bcKey='';bcardShow()};
 bcPad(chip);
 const k=$('bcTrack');if(k)k.onclick=()=>{S.track={b:t};mhKey='';renderTrack();save();toast(`Pinned <b>${B[t].n}</b>. Its cost stays on screen.`);bcKey='';bcardShow()}}
// phone: a tap on the map closes the open card and does nothing else (no building by accident)
wc.addEventListener('pointerdown',()=>{if(bcOpen){bcOpen=false;bcSwallow=performance.now()+500;bcKey='';bcardShow()}},true);
setInterval(bcardShow,250);
// and at once when the selection changes (the build bar re-renders then)
const _renderBuild38=renderBuild;renderBuild=function(){_renderBuild38();bcardShow()};
// PC: hovering a build button shows its card
$('build').addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const b=e.target.closest('.bb');const t=b&&(b.dataset.t||Object.keys(B).find(k=>B[k].n===(b.querySelector('.n')||{}).textContent));bcHover=t||null;bcardShow()});
$('build').addEventListener('pointerleave',e=>{if(e.pointerType!=='mouse')return;bcHover=null;bcardShow()});

// ---------- Trade Hub: one per planet; Market Stall: as many as you like ----------
function bcardNotes(t){if(t==='market')return[`${ic('cr')}One per planet. Level 2: +25% prices and bigger offers; level 3: +50% and rare offers`];
 if(t==='stall')return[`${ic('cr')}Build as many as you like`];return[]}
const _tileClick38=tileClick;
tileClick=function(i){if(performance.now()<bcSwallow){bcSwallow=0;return}if(sel==='market'&&!P().grid[i]&&moving===null&&!layoutMode&&!beamMode&&countOn(S.cur,'market')>=1){sfx('err');vibe(30);
  toast('<b>One Trade Hub per planet</b><br><span style="font-size:12px">Upgrade it instead: level 2 pays 25% more and brings bigger offers, level 3 pays 50% more and brings rare offers.</span>');return}
 _tileClick38(i)};
window.__SC.tileClick=tileClick;
const _renderBuild39=renderBuild;
renderBuild=function(){_renderBuild39();if(P().col&&countOn(S.cur,'market')>=1){const c=document.querySelector('.bb[data-t="market"]');if(c){c.classList.add('built');const q=c.querySelector('.c');if(q)q.innerHTML='<span class="mut">Built · upgrade it</span>'}}};

// ---------- offer notifications ----------
const hubOn=pi=>{const p=S.pl[pi];for(let i=0;i<p.grid.length;i++){const g=p.grid[i];if(g&&g.t==='market')return i}return null};
// a new offer: a trader ship lands at the Trade Hub, a "!" bobs over it, a toast, and "!" on Goals
function offerArrived(o){S.offerNew=true;sfx('coin');toast(`<b>New offer at the Trade Hub!</b><br><span style="font-size:12px">Deliver ${fmt(o.need)} ${RN[o.k]} · ${rewText(o.rew)}</span>`);renderBottom();
 const i=hubOn(S.cur);if(i!==null){const[x,y]=tileXY(i);rockets.push({pi:S.cur,x:x*TS+TS/2,y:TOP+y*TS+TS-6*U,t:0,dur:2.2,land:true,cb:()=>spawn('steam',x*TS+TS/2,TOP+y*TS+TS-6*U,5)})}}
// seen: opening a Trade Hub
const _openTile39=openTile;
openTile=function(i){_openTile39(i);const g=P().grid[i];if(g&&g.t==='market'&&S.offerNew){S.offerNew=false;renderBottom()}};
// the "!" over the Trade Hub, and coins over Market Stalls
const _drawV39=drawV35;
drawV35=function(pi){_drawV39(pi);if(!S.offerNew)return;const i=hubOn(pi);if(i===null)return;const[x,y]=tileXY(i),sp=SPR.market,X=x*TS+TS/2,Y=TOP+y*TS+TS-sp.height-4+Math.round(Math.sin(wt*4)*2);
 wx.globalAlpha=.35+.25*Math.sin(wt*6);R_(X-7,Y-15,14,16,'#FACC15');wx.globalAlpha=1;
 R_(X-5,Y-13,10,12,C32.o);R_(X-4,Y-12,8,10,'#FACC15');R_(X-1,Y-11,2,5,C32.o);R_(X-1,Y-5,2,2,C32.o);R_(X-1,Y-1,2,1,C32.o)};
// accepted contracts in the Track panel: progress and timer; a green ✓ for a moment when done
let conDoneShow=[];
const _renderTrack39=renderTrack;
renderTrack=function(){_renderTrack39();const el=$('track'),act=S.con?S.con.filter(c=>!c.done):[];conDoneShow=conDoneShow.filter(d=>d.until>performance.now());
 if(!act.length&&!conDoneShow.length)return;if(!el.classList.contains('on'))el.className='panel on';
 el.insertAdjacentHTML('beforeend',`<div class="tcon">${act.map(c=>`<div class="tci">${ic(c.k)}<span class="tcn">${fmt(c.got)} / ${fmt(c.need)} ${RN[c.k]}</span><span class="cbar"><i style="width:${(100*c.got/c.need).toFixed(1)}%"></i></span><span class="tct">${mmss(left(c))}</span></div>`).join('')}${conDoneShow.map(d=>`<div class="tci done">${ic(d.c.k)}<span class="tcn">${fmt(d.c.need)} ${RN[d.c.k]}</span><span class="tok">✓ Done</span></div>`).join('')}</div>`)};
// a finished contract: a crystal burst and the reward floating over the Trade Hub, a short fanfare
function fanfare(){if(!AC||!S.sfx)return;[[523,0],[659,.09],[784,.18],[1047,.3]].forEach(([f,w])=>tone(f,.22,'square',.12,w));tone(1047,.5,'triangle',.18,.3)}
function conCelebrate(c){fanfare();vibe([30,40,30]);conDoneShow.push({c,until:performance.now()+2600});
 toast(`<b>Contract complete!</b><br>${rewText(c.rew)}`);
 const i=hubOn(S.cur);if(i===null)return;const[x,y]=tileXY(i),X=x*TS+TS/2,Y=TOP+y*TS+TS-SPR.market.height/2,col=(CRYCOL[c.k]||CRYCOL.lq);
 for(let k=0;k<26;k++){const a=Math.random()*Math.PI*2,v=(18+Math.random()*30)*U;parts.push({x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-12*U,g:40*U,life:1.1,max:1.1,c:col[k%2],kind:'gold',big:k%3===0})}
 floatAt(i,'+'+fmt(c.rew.cr||0),'#fcd34d')}

// ---------- big celebrations: a new stage, a new planet ----------
// A full-screen moment over the dimmed game: a big glowing pixel title, pixel fireworks (stage) or a rocket flying to
// the new planet, which then spins (planet), a short fanfare, what just unlocked, and Share. Tap anywhere to go on.
// Small goals keep their toast.
// pixel lettering: a hand-made 5x7 font (A-Z, 0-9), each letter lit from the top, with a dark outline; shown scaled up
const PXF={A:'.###. #...# #...# ##### #...# #...# #...#',B:'####. #...# #...# ####. #...# #...# ####.',C:'.#### #.... #.... #.... #.... #.... .####',D:'####. #...# #...# #...# #...# #...# ####.',
 E:'##### #.... #.... ####. #.... #.... #####',F:'##### #.... #.... ####. #.... #.... #....',G:'.#### #.... #.... #.### #...# #...# .####',H:'#...# #...# #...# ##### #...# #...# #...#',
 I:'##### ..#.. ..#.. ..#.. ..#.. ..#.. #####',J:'..### ...#. ...#. ...#. ...#. #..#. .##..',K:'#...# #..#. #.#.. ##... #.#.. #..#. #...#',L:'#.... #.... #.... #.... #.... #.... #####',
 M:'#.....# ##...## #.#.#.# #..#..# #.....# #.....# #.....#',N:'#...# ##..# #.#.# #..## #...# #...# #...#',O:'.###. #...# #...# #...# #...# #...# .###.',P:'####. #...# #...# ####. #.... #.... #....',
 Q:'.###. #...# #...# #...# #.#.# #..#. .##.#',R:'####. #...# #...# ####. #.#.. #..#. #...#',S:'.#### #.... #.... .###. ....# ....# ####.',T:'##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
 U:'#...# #...# #...# #...# #...# #...# .###.',V:'#...# #...# #...# #...# #...# .#.#. ..#..',W:'#.....# #.....# #.....# #..#..# #.#.#.# ##...## #.....#',X:'#...# #...# .#.#. ..#.. .#.#. #...# #...#',
 Y:'#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',Z:'##### ....# ...#. ..#.. .#... #.... #####',0:'.###. #..## #.#.# #.#.# ##..# #...# .###.',1:'..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
 2:'.###. #...# ....# ...#. ..#.. .#... #####',3:'####. ....# ....# .###. ....# ....# ####.',4:'#...# #...# #...# ##### ....# ....# ....#',5:'##### #.... ####. ....# ....# #...# .###.',
 6:'.###. #.... #.... ####. #...# #...# .###.',7:'##### ....# ...#. ..#.. .#... .#... .#...',8:'.###. #...# #...# .###. #...# #...# .###.',9:'.###. #...# #...# .#### ....# ....# .###.',
 '-':'..... ..... ..... .###. ..... ..... .....',' ':'..... ..... ..... ..... ..... ..... .....'};
function pixelText(t,col,glow){t=String(t).toUpperCase();const ch=[...t].map(c=>(PXF[c]||PXF[' ']).split(' ')),w=ch.reduce((a,g)=>a+g[0].length+1,0)+3,h=11,c=document.createElement('canvas');c.width=w;c.height=h;
 const x=c.getContext('2d'),on=new Uint8Array(w*h);let ox=2;ch.forEach(g=>{g.forEach((row,y)=>[...row].forEach((v,X)=>{if(v==='#')on[(y+2)*w+ox+X]=1}));ox+=g[0].length+1});
 const hx=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)],C=hx(col),L=hx(glow),O=[9,13,22],o=x.createImageData(w,h),q=o.data,put=(i,c)=>{q[i*4]=c[0];q[i*4+1]=c[1];q[i*4+2]=c[2];q[i*4+3]=255};
 const mid=C.map((v,i)=>Math.round((v+L[i])/2)),dk=C.map(v=>Math.round(v*.7));
 for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X;if(on[i])put(i,y<=3?L:y<=5?mid:y>=8?dk:C);else if((X>0&&on[i-1])||(X<w-1&&on[i+1])||(y>0&&on[i-w])||(y<h-1&&on[i+w])||(X>0&&y>0&&on[i-w-1]))put(i,O)}
 x.putImageData(o,0,0);return c}
let celeb=null;const toastQ=[];
const _toast40=toast;
toast=function(h){if(celeb){toastQ.push(h);return}_toast40(h)};
function celebOpen(o){celebClose();sfx('stage');vibe([60,40,120]);celebFanfare();
 const el=document.createElement('div');el.id='celeb';el.innerHTML=`<canvas class="fx"></canvas><div class="cbox${o.kind==='planet'?' planet':''}"><div class="ctitle"></div><div class="csub">${o.sub}</div>${o.cards?`<div class="ccards">${o.cards}</div>`:''}
  <div class="row2"><button class="btn g" id="cShare">${ic('rocket')}Share</button></div><div class="ctap">Tap anywhere to continue</div></div>`;
 document.body.appendChild(el);document.body.classList.add('celebOn');
 for(const t of [...document.querySelectorAll('#toast .toast')]){toastQ.push(t.innerHTML);t.remove()}   
const tc=pixelText(o.title,o.col||'#7dd3fc',o.glow||'#ffffff');tc.className='ptitle';tc.style.width='min(86vw,'+Math.max(4,o.title.length)*56+'px)';el.querySelector('.ctitle').appendChild(tc);
 const t0=performance.now();celeb={el,o,t0,parts:[],k:0};
 el.addEventListener('click',e=>{if(e.target.closest('#cShare'))return;if(performance.now()-t0<700)return;celebClose()});
 $('cShare').onclick=()=>shareCard(o.title,o.share);
 const cv=el.querySelector('.fx');requestAnimationFrame(function fr(){if(!celeb||celeb.el!==el)return;celebDraw(cv,o);requestAnimationFrame(fr)})}
function celebClose(){if(!celeb)return;celeb.el.remove();celeb=null;document.body.classList.remove('celebOn');
 const q=toastQ.splice(0);q.forEach((h,k)=>setTimeout(()=>toast(h),400+k*900))}
function celebFanfare(){if(!AC||!S.sfx)return;const n=[[392,0],[523,.15],[659,.3],[784,.45],[659,.65],[784,.8],[1047,1.0]];n.forEach(([f,w])=>tone(f,.28,'square',.11,w));
 [523,659,784,1047].forEach(f=>tone(f,1.3,'triangle',.08,1.25));tone(131,1.6,'sawtooth',.05,1.0)}
// the canvas behind the title: fireworks (stage) or a rocket flying to the planet, then the planet spinning
function celebDraw(cv,o){const s=4,W=Math.ceil(innerWidth/s),H=Math.ceil(innerHeight/s);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 const x=cv.getContext('2d'),t=(performance.now()-celeb.t0)/1000,P=celeb.parts;x.clearRect(0,0,W,H);
 if(o.kind==='stage'){if(t<4.5&&Math.random()<.09){const cx=W*(.15+Math.random()*.7),cy=H*(.12+Math.random()*.4),cols=['#7dd3fc','#fde047','#f0abfc','#86efac','#fdba74'],c=cols[Math.floor(Math.random()*cols.length)];
   for(let k=0;k<36;k++){const a=k/36*Math.PI*2,v=.35+Math.random()*.55;P.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c})}}}
 else{const pl=PLANETS[o.pi],k=Math.min(1,t/1.4),cx=W/2,cy=H*.2,r=Math.max(10,Math.min(W*.2,H*.13))*(.35+.65*Math.min(1,t/1.6));
  // the planet, turning: bands and spots drift across a lit sphere
  for(let y=-r;y<=r;y++)for(let X=-r;X<=r;X++){const d=(X*X+y*y)/(r*r);if(d>1)continue;const z=Math.sqrt(1-d),u=Math.asin(X/r/Math.max(.001,Math.sqrt(1-(y/r)**2)))||0,lon=u+t*.8,band=Math.sin(y/r*6+Math.sin(lon*3)*.6);
   const lit=.55+.45*(-.5*X/r-.6*y/r+.62*z);x.fillStyle=shade(band>.55?pl.glow:pl.col,(lit-1)*.8+(band<-.6?-.18:0));x.fillRect(cx+X,cy+y,1,1)}
  if(k<1){const ry=H*.95-(H*.95-cy-r)*k,rx=cx+Math.sin(k*3)*6;x.fillStyle='#eef2ff';x.fillRect(rx-1,ry-5,3,6);x.fillStyle='#ff6b6b';x.fillRect(rx-1,ry-6,3,1);x.fillStyle='#ffb347';x.fillRect(rx,ry+1,1,2+Math.floor(t*20)%2);
   P.push({x:rx,y:ry+3,vx:(Math.random()-.5)*.2,vy:.4,l:.6,c:'#ffd447'})}
  else if(!celeb.burst){celeb.burst=1;for(let n=0;n<40;n++){const a=Math.random()*Math.PI*2,v=.3+Math.random()*.6;P.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:pl.glow})}}}
 for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vy+=.012;p.l-=.012;x.globalAlpha=Math.max(0,p.l);x.fillStyle=p.c;x.fillRect(Math.round(p.x),Math.round(p.y),1,1)}x.globalAlpha=1;
 celeb.parts=P.filter(p=>p.l>0)}
// a new stage: title, what unlocked
function celebrateStage(k){const st=STAGES[k],bs=Object.keys(B).filter(t=>B[t].st===k),ps=PLANETS.filter(p=>p.st===k&&p.cost);
 const cards=bs.map(t=>`<div class="ccard">${img(t)}<span>${B[t].n}</span></div>`).join('')+ps.map(p=>`<div class="ccard"><span class="cdot" style="background:${p.col}"></span><span>${p.n} can be colonized</span></div>`).join('');
 celebOpen({kind:'stage',title:st.n.toUpperCase(),sub:`Stage ${k+1} of ${STAGES.length} reached${bs.length||ps.length?' · new:':''}`,cards,col:'#7dd3fc',glow:'#ffffff',share:`${st.n} reached`})}
// a new planet: rocket, the planet spinning, its name and crystal; its tab glows
function celebratePlanet(pi){const p=PLANETS[pi],u=p.u;
 celebOpen({kind:'planet',pi,title:p.n.toUpperCase(),sub:`${p.n}${u?' · '+RN[u]:''}`,cards:`<div class="ccard">${img('hab')}<span>First colonists landed with a free Habitat Pod</span></div>${u?`<div class="ccard">${ic(u)}<span>Mine ${RN[u]} on its deposits</span></div>`:''}`,col:p.glow,glow:'#ffffff',share:`${p.n} colonized`});
 const tab=document.querySelector(`.pl[data-p="${pi}"]`);if(tab){tab.classList.add('newpl');setTimeout(()=>{const t2=document.querySelector(`.pl[data-p="${pi}"]`);if(t2)t2.classList.remove('newpl')},6000)}}
const _renderPlanets39=renderPlanets;let newPl={};
renderPlanets=function(){_renderPlanets39();for(const i in newPl)if(newPl[i]>performance.now()){const t=document.querySelector(`.pl[data-p="${i}"]`);if(t)t.classList.add('newpl')}};
const _celebratePlanet39=celebratePlanet;celebratePlanet=function(pi){newPl[pi]=performance.now()+6000;_celebratePlanet39(pi)};
// Share: a clean card image (colony view, big name, logo, "Developed by DN Labs"); the share sheet where files can be
// shared (phones, iPad, Chrome / Edge on Windows), else a download
let logoImg=null;
function shareImage(title,line){const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1024');g.addColorStop(1,'#05060f');x.fillStyle=g;x.fillRect(0,0,W,H);
 const R=rng(7);for(let k=0;k<160;k++){x.fillStyle=`rgba(205,218,255,${(.3+R()*.6).toFixed(2)})`;const s=R()<.15?3:2;x.fillRect(Math.floor(R()*W),Math.floor(R()*H),s,s)}
 // the colony as it looks now: the map area of the view, cropped around it
 const bw=880,bh=620,bx=(W-bw)/2,by=270,ms=view.s;let X0=1e9,Y0=1e9,X1=-1e9,Y1=-1e9;
 P().grid.forEach((g,i)=>{if(!g)return;const[tx,ty]=tileXY(i),b=TOP+ty*TS+TS;X0=Math.min(X0,tx*TS);X1=Math.max(X1,tx*TS+TS);Y0=Math.min(Y0,b-SPR[g.t].height);Y1=Math.max(Y1,b)});
 if(X0>X1){X0=0;Y0=TOP;X1=mapW();Y1=mapH()}
 X0-=TS*.6;X1+=TS*.6;Y0-=TS*.6;Y1+=TS*.6;                                          // a little ground around the buildings
 let cw=(X1-X0)*ms,ch=(Y1-Y0)*ms,cx0=view.ox+X0*ms,cy0=view.oy+Y0*ms;              // in canvas px
 if(cw/ch<bw/bh){const n=ch*bw/bh;cx0-=(n-cw)/2;cw=n}else{const n=cw*bh/bw;cy0-=(n-ch)/2;ch=n}   // the frame's shape
 if(cw>wc.width){ch*=wc.width/cw;cw=wc.width}if(ch>wc.height){cw*=wc.height/ch;ch=wc.height}
 cx0=Math.max(0,Math.min(wc.width-cw,cx0));cy0=Math.max(0,Math.min(wc.height-ch,cy0));
 const dw=bw,dh=bh;
 x.fillStyle='#090D16';x.fillRect(bx-8,by-8,bw+16,bh+16);x.fillStyle='#1b2536';x.fillRect(bx-4,by-4,bw+8,bh+8);x.fillStyle='#05080f';x.fillRect(bx,by,bw,bh);
 x.drawImage(wc,cx0,cy0,cw,ch,bx,by,dw,dh);
 const tt=pixelText(title,'#7dd3fc','#ffffff'),s2=Math.min(12,Math.floor((W-120)/tt.width));x.drawImage(tt,Math.round((W-tt.width*s2)/2),60,tt.width*s2,tt.height*s2);
 x.fillStyle='#cbd5e1';x.font='600 40px system-ui,sans-serif';x.textAlign='center';x.fillText(line,W/2,232);
 if(logoImg&&logoImg.complete&&logoImg.naturalWidth){const lw=440,lh=lw*logoImg.naturalHeight/logoImg.naturalWidth;x.imageSmoothingEnabled=true;x.drawImage(logoImg,(W-lw)/2,by+bh+40,lw,Math.min(lh,H-(by+bh+40)-90))}
 x.fillStyle='#94A3B8';x.font='600 30px system-ui,sans-serif';x.fillText('Developed by DN Labs',W/2,H-44);
 return c}
function shareCard(title,line){if(!logoImg){logoImg=new Image();logoImg.src='logo.png'}
 const go=()=>shareImage(title,line).toBlob(async b=>{if(!b)return;const f=new File([b],`star-colony-${title.toLowerCase().replace(/[^a-z0-9]+/g,'-')}.png`,{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Star Colony',text:`${line} in Star Colony!`});return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;document.body.appendChild(a);a.click();a.remove();toast('Image saved')},'image/png');
 if(logoImg.complete)go();else{logoImg.onload=go;logoImg.onerror=go}}
window.__SC.celeb={celebrateStage,celebratePlanet,shareImage,shareCard,get open(){return !!celeb},close:celebClose};
