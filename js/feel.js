// ================= STAR COLONY 3.5: playtest feedback package (stage requirements, building card, Trade Hub, offer
// notifications, celebrations) =================

// ---------- stage requirements: what the next stage needs, in full words, with progress ----------
const REQ_TXT={
 pop:['Colonists','New colonists arrive while there is free housing, enough food and oxygen, and happiness is 35% or more.'],
 rs:['Research','Research Labs make research. Beam Lunar Quartz into a Lab for +25%.'],
 pl:['Worlds','Scan and colonize more worlds from the planet tabs at the top.']};
function stageReqs(k){const st=STAGES[k];if(!st)return[];const L=[{id:'pop',have:S.pop,need:st.pop}];
 if(st.rs)L.push({id:'rs',have:S.rs,need:st.rs});if(st.pl)L.push({id:'pl',have:colonized(),need:st.pl});
 return L.map(r=>({...r,label:REQ_TXT[r.id][0],ok:r.have>=r.need}))}
const reqLine=k=>stageReqs(k).map(r=>`<span class="req${r.ok?' ok':''}">${r.ok?'✓ ':''}${r.label} ${fmt(Math.min(r.have,r.need))} / ${fmt(r.need)}</span>`).join('<span class="reqdot"> · </span>');
// which stage a goal is about ("Reach the Settlement stage"), or -1
const goalStage=m=>{const r=m&&/^Reach the (.+) stage$/.exec(m[0]);return r?STAGES.findIndex(s=>s.n===r[1]):-1};
const _renderRes38=renderRes;
renderRes=function(){_renderRes38();const nx=STAGES[S.stage+1];
 if(nx){const parts=[`${fmt(nx.pop)} colonists`];if(nx.rs)parts.push(`${fmt(nx.rs)} research`);if(nx.pl)parts.push(`${nx.pl} worlds`);$('stnext').textContent=`Next: ${nx.n} · ${parts.join(', ')}`}
 const m=GOALS[S.mis],k=goalStage(m);
 if(k>0&&!S._short&&!(S._r<1))$('goal').innerHTML=`${ic('goal')}<span>${m[0]} <span class="rw">${costHtml(m[2])}</span><br><span class="reqs">${reqLine(k)}</span></span>`};
// tap the goal banner: how to get there (or, during a shortage, how to fix it)
function stageHelp(k){const st=STAGES[k],pi=S.cur,btn=t=>B[t]&&B[t].st<=S.stage&&(!B[t].pl||B[t].pl===PLANETS[pi].id)?`<button class="btn g" data-pfix="${t}">${img(t)}${B[t].n}</button>`:'';
 const how={pop:()=>fixers('house',pi).map(([t])=>btn(t)).join('')+btn('farm')+btn('oxy'),rs:()=>btn('lab')+btn('uni')+btn('qins')+(pi===0?btn('ext'):''),pl:()=>`<button class="btn g" id="gPl">${ic('map')}Planets</button>`};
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
function bcardHtml(t,locked){const d=B[t],pi=S.cur,m=1,mk=[],us=[],nt=[];const chip=(i,s,c)=>`<span class="bc${c?' '+c:''}">${ic(i)}${s}</span>`;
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
 if(fk!==undefined)nt.push(+fk===pi?`${ic(PLANETS[pi].u)}Feed with ${RN[PLANETS[pi].u]} by beam: +25%`:`${ic(PLANETS[+fk].u)}Fed with ${RN[PLANETS[+fk].u]} on ${PLANETS[+fk].n} only`);
 if(d.dep)nt.push(`${ic('ext')}Must stand on a crystal deposit`);
 if(d.pl)nt.push(`${ic('map')}${PLANETS.find(p=>p.id===d.pl).n} only`);
 if(d.noLuna)nt.push(`${ic('map')}Not on Luna`);
 if(d.wonder)nt.push(`${ic('star')}Wonder: only one`);
 if(typeof bcardNotes==='function')nt.push(...bcardNotes(t));
 const free=S.free&&S.free[t]>0,cost=free?`<span class="pos">Free ×${S.free[t]}</span>`:Object.entries(d.cost).map(([k,v])=>`<span class="${S[k]>=v?'':'neg'}">${ic(k)}${fmt(v)}</span>`).join('');
 const ef=locked?null:effectOf(t,pi);
 return`<div class="bh">${img(t)}<span class="bn"><b>${d.n}</b><span class="bd">${d.d.match(/^[^.]*\.?/)[0]}</span></span>${locked?'':'<button class="bx" id="bcX" aria-label="Cancel">✕</button>'}</div>
 ${mk.length?`<div class="bl"><span class="bk">Makes</span>${mk.join('')}</div>`:''}${us.length?`<div class="bl"><span class="bk">Uses</span>${us.join('')}</div>`:''}
 ${nt.length?`<div class="bl bnote">${nt.map(x=>`<span>${x}</span>`).join('')}</div>`:''}
 <div class="bl"><span class="bk">Cost</span><span class="bcost">${cost}</span></div>
 ${locked?`<div class="bl bwarn">${ic('lock')}Unlocks at the ${STAGES[d.st].n} stage</div>`:ef&&ef.html?`<div class="bl ${ef.bad?'bwarn':'bok'}"><span class="bk">Here</span>${ef.html}</div>`:''}
 ${locked?'':`<div class="bhint">Tap an empty tile to build${d.dep?' (on a deposit)':''} · right-click or ✕ to cancel</div>`}`}
let bcHover=null,bcKey='';
function bcardShow(){let h=$('bcard');if(!h){h=document.createElement('div');h.id='bcard';h.className='panel';$('gridwrap').appendChild(h)}
 const t=bcHover||sel,show=started&&t&&B[t]&&!beamMode&&!layoutMode&&moving===null&&!modalOpen()&&!tut;   // a guide explains it itself
 if(!show){if(h.style.display!=='none'){h.style.display='none';bcKey=''}return}
 const locked=bcHover&&B[bcHover].st>S.stage,html=bcardHtml(t,locked),key=t+'|'+html;if(key===bcKey&&h.style.display==='block')return;bcKey=key;
 h.innerHTML=html;h.className='panel'+(locked?' locked':'');h.style.display='block';const x=$('bcX');if(x)x.onclick=()=>{sel=null;renderBuild();bcardShow()}}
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
tileClick=function(i){if(sel==='market'&&!P().grid[i]&&moving===null&&!layoutMode&&!beamMode&&countOn(S.cur,'market')>=1){sfx('err');vibe(30);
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
