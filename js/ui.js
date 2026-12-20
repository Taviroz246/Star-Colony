// ================= HUD =================
function renderPlanets(){
 $('planets').innerHTML=PLANETS.map((p,i)=>{const st=S.pl[i];let cls='pl',extra='';
  if(i===S.cur)cls+=' on';
  if(!st.col){if(S.stage>=p.st){cls+=' can';extra=st.scan?' · Colonize':' · Scan'}else{cls+=' lock';extra=` · ${STAGES[p.st].n}`}}
  return`<div class="${cls}" data-p="${i}"><span class="dot" style="background:${p.col}"></span>${p.n}${extra}${st.col?'<span class="inf">i</span>':''}</div>`}).join('');
}
// a resource card; bar = [share 0..1, 'ok' | 'warn' | 'bad'] draws a thin meter along its bottom edge; wide = a wider card
function card(icon,val,sub,cls,bar,wide){return`<div class="r panel${wide?' wide':''}" data-k="${icon}" title="Tap for details">${ic(icon)}<div class="tx"><b>${val}</b><i class="${cls||'mut'}">${sub}</i></div>${bar?`<span class="mbar ${bar[1]}"><i style="width:${(Math.max(0,Math.min(1,bar[0]))*100).toFixed(1)}%"></i></span>`:''}</div>`}
// a rate with an arrow: ▲ rising, ▼ falling, – steady
const arrowRate=v=>Math.abs(v)<.05?`– ${rate(0).slice(1)}`:(v>0?'▲ ':'▼ ')+rate(v);
// energy and housing numbers: one decimal when small and not whole (beams cost 0.5)
const efmt=n=>Math.abs(n%1)>.05&&Math.abs(n)<100?n.toFixed(1):fmt(Math.round(n));
function renderRes(){
 const c=S._c||calc(),R=S.rates||{},en=c.enP-c.enC,rc=k=>Math.abs(R[k]||0)<.05?'mut':(R[k]||0)>0?'pos':'neg';
 const ur=k=>card(k,fmt(S[k]),arrowRate(R[k]||0),rc(k));
 $('res').innerHTML=ur('cr')+ur('mi')+ur('fo')+ur('ox')
  // population: people / housing, with a bar (yellow from 85%, red when full)
  +(()=>{const k=c.cap?S.pop/c.cap:1,full=k>=.98;return card('pop',`${fmt(S.pop)}<small>/</small>${fmt(c.cap)}`,full?'Full':`${fmt(c.cap-S.pop)} free`,full?'neg':'mut',[k,full?'bad':k>=.85?'warn':'ok'],1)})()
  // energy: used / produced, with a bar (yellow from 85%, red when short)
  +(()=>{const k=c.enP?c.enC/c.enP:c.enC?2:0,short=en<-1e-6;return card('en',`${efmt(c.enC)}<small>/</small>${efmt(c.enP)}`,short?`Short ${efmt(-en)}`:`${S.flare>0?'Flare! ':''}${efmt(en)} spare`,short?'neg':k>=.85?'warn':'pos',[k,short?'bad':k>=.85?'warn':'ok'],1)})()
  +card('hap',Math.round(S.hap)+'%',S.hap>=70?'Great':S.hap>=50?'OK':S.hap>=35?'Grumpy':'Unrest',S.hap>=50?'pos':'neg')
  +ur('rs');
 $('uniq').innerHTML=UNI.filter(k=>S[k]>0||S.pl[PLANETS.findIndex(p=>p.u===k)].col).map(k=>`<div class="u panel" data-k="${k}">${ic(k)}${fmt(S[k])}${R[k]>0?` <i>${rate(R[k])}</i>`:''}</div>`).join('');
 $('stname').textContent=`${STAGES[S.stage].n} · ${Math.floor(S.t/60)}m`;
 const nx=STAGES[S.stage+1];
 if(nx){const parts=[`${fmt(nx.pop)} pop`];if(nx.rs)parts.push(`${fmt(nx.rs)} rs`);if(nx.pl)parts.push(`${nx.pl} worlds`);$('stnext').textContent=`Next: ${nx.n} · ${parts.join(', ')}`;
  let pr=Math.min(1,S.pop/nx.pop),n=1;if(nx.rs){pr+=Math.min(1,S.rs/nx.rs);n++}if(nx.pl){pr+=Math.min(1,colonized()/nx.pl);n++}$('prog').firstChild.style.width=(pr/n*100)+'%'}
 else{$('stnext').textContent=S.won?'Legendary civilization':'Open the Warp Gate';$('prog').firstChild.style.width='100%'}
 let g;const m=GOALS[S.mis];
 if(S._short)g=`${ic('fire')}<span class="neg">Colonists are starving or suffocating! Build farms and O2.</span>`;
 else if(S._r<1)g=`${ic('en')}<span class="neg">Not enough energy, buildings are slowing down.</span>`;
 else if(m)g=`${ic('goal')}<span>${m[0]} <span class="rw">${costHtml(m[2])}</span></span>`;
 else g=endGameGoal();
 $('goal').innerHTML=g;$('goal').classList.toggle('warn',!!(S._short||S._r<1));
 document.querySelectorAll('.bb[data-t]').forEach(b=>b.classList.toggle('no',!canPay(costOf(b.dataset.t))));
 renderTrack();
 const e=EXP.find(x=>x.size>paidSize(S.cur)),full=!!(P().col&&e&&mapFull(S.cur));
 $('bExp').innerHTML=P().col&&e?`<span class="xp">${ic('cr')}${fmt(e.cr*PD().fac)}</span>Expand`:`${ic('map')}${P().col?'Max':'—'}`;
 $('bExp').classList.toggle('full',full);
 const h=$('fullHint'),show=full&&!sel&&moving===null&&!layoutMode&&!document.body.classList.contains('exploring');h.style.display=show?'block':'none';
 if(show)h.textContent=S.stage<e.st?`Map full → Expand at ${STAGES[e.st].n}`:`Map full → Expand to ${e.size}×${e.size} (${fmt(e.cr*PD().fac)} credits)`;
}
// the paid map size (p.size is the whole 40x40 grid once the astronaut has explored), and whether no free tile is left to build on
const paidSize=pi=>S.pl[pi].core!==undefined?S.pl[pi].core:S.pl[pi].size;
function mapFull(pi){const p=S.pl[pi];for(let y=0;y<p.size;y++)for(let x=0;x<p.size;x++){const i=y*MW+x;if(!p.grid[i]&&(pi===7||!isVent(pi,i))&&!isDepo(pi,x,y)&&isOpen(pi,i))return false}return true}
function renderBuild(){
 let h='';
 for(const[k,d]of Object.entries(B)){
  if(d.pl&&d.pl!==PD().id)continue;if(d.noLuna&&S.cur===0)continue;
  if(d.st<=S.stage)h+=`<div class="bb panel${sel===k?' sel':''}" data-t="${k}">${img(k)}<div class="n">${d.n}</div><div class="c">${costHtml(costOf(k))}</div></div>`;
  else if(d.st===S.stage+1)h+=`<div class="bb panel lock" data-lock="${d.st}">${ic('lock','ic')}<div class="n">${d.n}</div><div class="c" style="color:#9aa6d6">${STAGES[d.st].n}</div></div>`;
 }
 const bd=$('build'),sl=bd.scrollLeft,st=bd.scrollTop;bd.innerHTML=h;bd.scrollLeft=sl;bd.scrollTop=st;
}
function renderBottom(){
 $('bMis').innerHTML=`${ic('goal')}Goals`;
 $('bLay').innerHTML=`${ic('map')}Layout`;$('bLay').classList.toggle('on',layoutMode);
 $('bSpd').innerHTML=paused?`${ic('pause')}Paused`:`${ic(speed>1?'ff':'play')}<span class="pill">${speed}x</span>`;
 $('bMenu').innerHTML=`${ic('gear')}Menu`;
}
function renderAll(){renderPlanets();renderBuild();renderRes();renderBottom();wKey='';parts=[];resetView();if(!P().col)showColonize(S.cur)}
function statsHtml(d,k,l,pi){const m=LM[l],a=[];
 if(d.cap)a.push(['pop',`+${fmt(d.cap*m*(pi===5?1.2:1))} housing`]);
 if(d.p)for(const r in d.p){const v=d.p[r]*(d.p[r]>0?m*pmod(pi,k)*kmod(pi,r):m);a.push([r,`${v>=0?'+':''}${Math.abs(v)<10?v.toFixed(1):fmt(v)}/s`])}
 if(d.en)a.push(['en',`${d.en>0?'+':''}${fmt(d.en*m*(d.en>0?enMod(pi)*(k==='solar'?pmod(pi,k):1):1))} energy`]);
 if(d.jobs)a.push(['jobs',`${d.jobs*Math.ceil(m)} jobs`]);
 if(d.hap)a.push(['hap',`${d.hap>0?'+':''}${Math.round(d.hap*(d.hap>0?m:1))} happy`]);
 if(k==='cargo')a.push(['rocket',`ships ${fmt(2*m)}/s`]);
 if(d.mine)a.push([PLANETS[pi].u,`mines ${(d.mine*m*kmod(pi,PLANETS[pi].u)).toFixed(1)}/s`]);
 if(d.store)a.push([PLANETS[pi].u,`holds ${STCAP[l]}`]);
 if(k==='relay'||k==='split')a.push(['scan',k==='split'?'4 beams':`${l} beam${l>1?'s':''}, 6 tiles`]);
 return`<div class="stats">${a.map(([i,t])=>`<div>${ic(i)}${t}</div>`).join('')}</div>`}

// ================= INPUT =================
$('planets').addEventListener('click',e=>{const el=e.target.closest('.pl');if(!el)return;const i=+el.dataset.p;if(i===S.cur&&S.pl[i].col){planetInfo(i);return}S.cur=i;sel=null;moving=null;exitLayout(true);renderAll()});
function showColonize(i){const p=PLANETS[i],st=S.pl[i];
 const dot=`<span style="display:inline-block;width:32px;height:32px;border-radius:50%;background:${p.col};flex:none;box-shadow:inset -5px -5px 8px rgba(0,0,0,.45)"></span>`;
 if(S.stage<p.st){modal(`<h2>${dot}${p.n}</h2><p>${p.d}</p><p>Reach <b>${STAGES[p.st].n}</b> to send a colony ship.</p><div class="row2"><button class="btn" data-close>OK</button></div>`);return}
 const scanCost=Math.round(40*p.fac*p.fac);
 const tr=st.scan?p.traits.find(t=>t[0]===st.scan):null;
 modal(`<h2>${dot}${p.n}</h2><p>${p.d}</p>
 ${tr?`<div class="trait"><b>Scan result: ${tr[1]}</b><br>${tr[2]}</div>`:`<p style="font-size:13px;color:#9aa6d6">Scan first to reveal a random trait for this world. You can also colonize unscanned, without a trait.</p>`}
 <p>Colony ship cost:</p><div class="stats">${Object.entries(typeof shipCost==='function'?shipCost(p):p.cost).map(([k,v])=>`<div>${ic(k)}${fmt(v)} ${RN[k]}</div>`).join('')}</div>
 <div class="row2">${tr?'':`<button class="btn" id="cS">${ic('scan')}Scan · ${fmt(scanCost)} research</button>`}<button class="btn g" id="cY">Launch ship</button></div>
 <div class="row2"><button class="btn" data-close>Later</button></div>`);
 if(!tr)$('cS').onclick=()=>{if(S.rs<scanCost){sfx('err');toast('Not enough research');return}S.rs-=scanCost;const t=p.traits[Math.floor(Math.random()*3)];st.scan=t[0];if(t[0]==='ruins'){const b={1:200,2:300,4:500,6:250,7:400,8:800}[i]||0;S.rs+=b}sfx('scan');renderPlanets();checkProgress();showColonize(i);save()};
 $('cY').onclick=()=>{const pc=typeof shipCost==='function'?shipCost(p):p.cost;if(!canPay(pc)){sfx('err');toast('Not enough resources');return}pay(pc);st.col=true;if(typeof onColonize==='function')onColonize(i);st.grid[START]={t:'hab',l:1,dis:0};popAt[i+':'+START]=wt;sfx('launch');vibe([40,40,40,40,120]);closeModal();renderAll();if(typeof celebratePlanet==='function')celebratePlanet(i);else toast(`<b>Welcome to ${p.n}!</b><br>Your first colonists landed with a free Habitat Pod.`);checkProgress();save()};
}
$('build').addEventListener('click',e=>{const b=e.target.closest('.bb');if(!b)return;
 if(layoutMode)exitLayout(true);
 if(b.dataset.lock){sfx('err');toast(`Unlocks at the ${STAGES[b.dataset.lock].n} stage`);return}
 const t=b.dataset.t;moving=null;
 if(sel===t)sel=null;else sel=t;                                      // what it does: the docked card (js/feel.js)
 renderBuild();renderRes()});
// PC support: mouse wheel and click-drag scroll the horizontal bars
function hscroll(el){
 el.addEventListener('wheel',e=>{if(el.scrollWidth<=el.clientWidth)return;if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){el.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 let d=null,block=false;
 el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;d={x:e.clientX,sl:el.scrollLeft,moved:false}});
 addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x;if(!d.moved&&Math.abs(dx)>6){d.moved=true;el.style.cursor='grabbing'}if(d.moved)el.scrollLeft=d.sl-dx});
 addEventListener('pointerup',()=>{if(d&&d.moved){block=true;setTimeout(()=>block=false,0)}d=null;el.style.cursor=''});
 el.addEventListener('click',e=>{if(block){e.stopPropagation();e.preventDefault();block=false}},true);
}
['build','planets','uniq'].forEach(id=>hscroll(document.getElementById(id)));
function tileClick(i){const p=P(),g=p.grid[i];
 if(!p.col){showColonize(S.cur);return}
 if(layoutMode){layoutTap(i);return}
 if(!g&&!sel&&moving===null&&isDepo(S.cur,...tileXY(i))){sfx('scan');toast('<b>Unknown crystal deposit</b><br><span style="font-size:12px">Scientists are studying it. Mining arrives in 4.0!</span>');return}
 if(moving!==null){if(!g&&!isVent(S.cur,i)){p.grid[i]=p.grid[moving];p.grid[moving]=null;delete popAt[S.cur+':'+moving];moving=null;popAt[S.cur+':'+i]=wt;sfx('build');vibe(20);floatAt(i,'Moved!');wKey='';save()}else{moving=null;toast('Move cancelled')}return}
 if(!g){
  if(isVent(S.cur,i)){toast('A lava vent. Nothing can be built here.');return}
  if(!sel){toast('Pick a building from the bar below');return}
  const d=B[sel];
  if(d.wonder&&count(sel)){sfx('err');toast(`Only one ${d.n} allowed`);return}
  const cc=costOf(sel);if(!canPay(cc)){sfx('err');vibe(30);toast('Not enough resources');return}
  pay(cc);p.grid[i]={t:sel,l:1,dis:0};popAt[S.cur+':'+i]=wt;sfx('build');vibe(20);
  const[x,y]=tileXY(i);spawn('spark',x*TS+TS/2,TOP+y*TS+10*U,6);
  floatAt(i,d.n+' built!');renderRes();
  if(d.wonder){sel=null;renderBuild()}
  checkProgress();save();return;
 }
 openTile(i)}
function openTile(i){openIdx=i;const p=P(),g=p.grid[i],d=B[g.t],canUp=!d.wonder&&g.l<3&&!g.dmg,uc=canUp?upCost(d,g.l):null,fix=60+S.stage*60;
 const pu=PD().u,stockLine=pu&&(g.t==='cargo'||(d.p&&d.p[pu]))?`<p style="font-size:12.5px;color:#9aa6d6">${ic(pu).replace('<svg','<svg style="display:inline;width:14px;height:14px;vertical-align:-2px"')} ${fmt(p.stock)} ${RN[pu]} waiting on ${PD().n}${countOn(S.cur,'cargo')?'':' · build a Cargo Port to ship it'}</p>`:'';
 modal(`<h2>${img(g.t)}<span>${d.n}<br><span style="font-size:12px;color:${g.l===3?'#ffd36b':g.l===2?'#cfd6e4':'#9aa6d6'};font-weight:600">Level ${g.l}${g.l===3?' · Max':''}${d.wonder?' · Wonder':''}</span></span></h2><p>${d.d}</p>${statsHtml(d,g.t,g.l,S.cur)}${stockLine}
 ${g.dis>0&&!g.dmg?`<p class="neg">Damaged, back online in ${Math.ceil(g.dis)}s</p>`:''}
 ${canUp?`<p style="font-size:12.5px;color:#9aa6d6">At level ${g.l+1}:</p>${statsHtml(d,g.t,g.l+1,S.cur)}`:''}
 <div class="row2">${canUp?`<button class="btn g${canPay(uc)?'':' dim'}" id="tUp">Upgrade · ${Object.entries(uc).map(([k,v])=>ic(k)+fmt(v)).join(' ')}</button>`:''}</div>${canUp?upAllHtml(g.t,g.l):''}<div class="row2">${g.dis>0&&!g.dmg?`<button class="btn" id="tFix">Repair · ${ic('cr')}${fmt(fix)}</button>`:''}</div>
 <div class="row2"><button class="btn" id="tMove">Move</button><button class="btn red" id="tDel">Demolish (+50%)</button></div>
 <div class="row2"><button class="btn" data-close>Close</button></div>`);
 if(canUp)$('tUp').onclick=()=>{if(!canPay(uc)){sfx('err');toast('Not enough resources');return}pay(uc);g.l++;popAt[S.cur+':'+i]=wt;const[x,y]=tileXY(i);spawn(g.l===3?'gold':'spark',x*TS+TS/2,TOP+y*TS+6*U,12);sfx('up');vibe(30);renderRes();checkProgress();save();if($('modal').style.display==='flex'&&openIdx===i)openTile(i)};
 bindUpAll(i);
 if(g.dis>0&&!g.dmg)$('tFix').onclick=()=>{if(S.cr<fix){sfx('err');return}S.cr-=fix;g.dis=0;sfx('good');openTile(i)};
 $('tMove').onclick=()=>{moving=i;sel=null;closeModal();renderBuild();toast('Tap an empty tile to move it there<br><span style="font-size:11px;opacity:.7">Tap any building to cancel</span>')};
 $('tDel').onclick=()=>{if(d.wonder){sfx('err');toast('Wonders are forever');return}const b=$('tDel');if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Tap again to demolish';return}for(const k in d.cost)if(k==='cr'||k==='mi')S[k]+=d.cost[k]*.5;p.grid[i]=null;const[x,y]=tileXY(i);spawn('stone',x*TS+TS/2,TOP+y*TS+10*U,8);sfx('del');closeModal();wKey='';renderRes();save()};
}
$('bMis').onclick=()=>{
 modal(`<h2>${ic('goal')} Colony goals</h2>`+endGameHtml()+GOALS.map((m,i)=>`<div class="ml ${i<S.mis?'done':i===S.mis?'cur':''}"><span class="k">${i<S.mis?'✓':i+1}</span><span>${m[0]}<br><span class="rw">${costHtml(m[2])}</span></span></div>`).join('')+'<div class="row2"><button class="btn" data-close>Close</button></div>');
 bindEndGame();if(!S.won)setTimeout(()=>{const c=document.querySelector('.ml.cur');c&&c.scrollIntoView({block:'center'})},50)};
$('fullHint').onclick=()=>$('bExp').onclick();
$('bExp').onclick=()=>{const p=P(),pd=PD();if(!p.col){showColonize(S.cur);return}
 const e=EXP.find(x=>x.size>paidSize(S.cur));if(!e){toast(`${pd.n} is at maximum size`);return}
 if(S.stage<e.st){sfx('err');toast(`Reach ${STAGES[e.st].n} to expand to ${e.size}×${e.size}`);return}
 const cost=Math.round(e.cr*pd.fac);
 modal(`<h2>${ic('map')} Expand ${pd.n}</h2><p>Grow the build area to <b>${e.size}×${e.size}</b>.</p><div class="stats"><div>${ic('cr')}${fmt(cost)} credits</div></div><div class="row2"><button class="btn g" id="xY">Expand</button><button class="btn" data-close>Later</button></div>`);
 $('xY').onclick=()=>{if(S.cr<cost){sfx('err');toast('Not enough credits');return}S.cr-=cost;if(p.core!==undefined)p.core=e.size;else expandEven(S.cur,e.size);wKey='';resetView();sfx('stage');closeModal();renderRes();checkProgress();save()}};
$('bSpd').onclick=()=>{if(paused){paused=false;speed=1}else if(speed===1)speed=2;else if(speed===2)speed=3;else paused=true;renderBottom()};
$('bMenu').onclick=()=>{
 modal(`<h2>${ic('gear')} Menu</h2>
 <div class="row2"><button class="btn" id="mMus">Music: ${S.music?'On':'Off'}</button><button class="btn" id="mSfx">Sounds: ${S.sfx?'On':'Off'}</button></div>
 <div class="row2"><button class="btn" id="mExp">Export save</button><button class="btn" id="mImp">Import save</button></div>
 <p style="font-size:13px"><b>How to play</b></p>
 <p style="font-size:13px">Drag the map to look around, pinch or use + and − to zoom. On PC: drag with the mouse, scroll to zoom, arrow keys or WASD to move, 0 to recenter, Space to pause, Esc or right-click to cancel. Colonists need food and oxygen; most buildings need energy and workers. Tap a building to upgrade, move or demolish it. Each world produces a unique resource: build a Cargo Port there to ship it home. Scan worlds before colonizing for a random trait. Tap a resource at the top to see which buildings make and use it; tap the active planet tab for its bonuses. Layout mode lets you select several buildings and move them together. Pin any building with Track to keep its cost on screen. Export your save to move a colony between phone and PC.</p><p style="font-size:12px;color:#9aa6d6">Star Colony ${window.GAME_VERSION}</p>
 <p style="font-size:13px"><b>Planets</b><br>${PLANETS.map(p=>`${p.n}: ${p.d}`).join('<br>')}</p>
 <div class="row2"><button class="btn red" id="mReset">Restart</button><button class="btn" data-close>Close</button></div>`);
 $('mMus').onclick=()=>{S.music=!S.music;if(musG)musG.gain.value=S.music?.5:0;$('mMus').textContent='Music: '+(S.music?'On':'Off');save()};
 $('mSfx').onclick=()=>{S.sfx=!S.sfx;if(sfxG)sfxG.gain.value=S.sfx?.5:0;$('mSfx').textContent='Sounds: '+(S.sfx?'On':'Off');save()};
 $('mExp').onclick=exportSave;$('mImp').onclick=importSave;
 $('mReset').onclick=()=>{const b=$('mReset');if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Tap again to confirm';return}const m=S.music,f=S.sfx;S=newState();S.music=m;S.sfx=f;S.seen=window.GAME_VERSION;sel=null;moving=null;popAt={};exitLayout(true);save();closeModal();renderAll()};
};

// keyboard (PC): Esc cancels or closes, + − zoom, 0 recenters, arrows/WASD pan, Space pauses
addEventListener('keydown',e=>{if(!started||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key,open=$('modal').style.display==='flex';
 if(k==='Escape'){if(open)closeModal();else if(layoutMode)exitLayout();else if(moving!==null){moving=null;toast('Move cancelled')}else if(sel){sel=null;renderBuild()}return}
 if(open)return;
 if(k==='+'||k==='='){zoomBy(1);return}if(k==='-'||k==='_'){zoomBy(-1);return}if(k==='0'){resetView();return}
 if(k===' '){e.preventDefault();paused=!paused;renderBottom();toast(paused?'Paused':'Resumed');return}
 const step=4*TS,mv={ArrowLeft:[-1,0],a:[-1,0],A:[-1,0],ArrowRight:[1,0],d:[1,0],D:[1,0],ArrowUp:[0,-1],w:[0,-1],W:[0,-1],ArrowDown:[0,1],s:[0,1],S:[0,1]}[k];
 if(mv){e.preventDefault();view.cx+=mv[0]*step;view.cy+=mv[1]*step;clampView()}});
// ================= LOOP =================
let last=performance.now(),acc=0,uiT=0,saveT=0;
function loop(now){
 const dt=Math.min(.1,(now-last)/1000);last=now;
 if(started){
  if(!paused){acc+=dt*speed;while(acc>=.1){tick(.1);acc-=.1}if(S.t>=S.nextEv&&S.t>100)randomEvent()}
  uiT+=dt;saveT+=dt;
  if(uiT>.3){uiT=0;renderRes();checkProgress()}
  if(saveT>5){saveT=0;save()}
  worldTick(dt);
 }
 requestAnimationFrame(loop);
}
const saved=load();
S=saved||newState();
if(saved){$('bStart').textContent='Continue game';$('bNew').style.display='flex'}
{const l=$('logo').getContext('2d');l.imageSmoothingEnabled=false;l.drawImage(SPR.cargo,8,4,16,Math.round(16*SPR.cargo.height/SPR.cargo.width))}
function begin(){window.__introStop&&window.__introStop();initAudio();if(AC&&AC.state==='suspended')AC.resume();$('start').style.display='none';started=true;last=performance.now();resizeWorld();renderAll();sfx('stage');
if(loadNote)setTimeout(()=>toast(loadNote),900);
 if((S.seen||'').split('.').slice(0,2).join('.')!==window.GAME_VERSION.split('.').slice(0,2).join('.')){setTimeout(()=>whatsNew(!saved||S.t<1),400);return}
 if(!saved||S.t<1)setTimeout(()=>modal(`<h2>${img('hab')} Welcome, Commander</h2><p>Your lander touched down on <b>Luna</b> with 5 colonists, a habitat and a solar array.</p><p>Grow your colony, scan and settle <b>seven more worlds</b>, ship their unique resources home with Cargo Ports, and build the <b>Warp Gate</b> to reach the ninth.</p><p style="font-size:12px;color:#9aa6d6">Tip: drag the map to look around, pinch or use + and − to zoom, and tap a building to upgrade or move it.</p><div class="row2"><button class="btn g" data-close>Let's go!</button></div>`),400)}
$('bStart').onclick=begin;
$('bNew').onclick=()=>{const b=$('bNew');if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Tap again to erase save';return}S=newState();save();begin()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else if(AC&&AC.state==='suspended')AC.resume()});
new ResizeObserver(resizeWorld).observe($('gridwrap'));
renderBottom();
window.__SC={get S(){return S},set S(v){S=v},renderAll,view,zoomBy,resetView,tileClick,save,load,G,get lsel(){return lsel}};
requestAnimationFrame(loop);
