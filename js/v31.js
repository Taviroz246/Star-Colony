// ================= STAR COLONY 3.1 FEATURES =================
// Crystal deposits, Star Ranks, Megaprojects, Track, Layout mode, Upgrade all,
// even map expansion, planet and resource info cards, export/import, what's new.

// ---------- crystal deposits: see js/v35.js (mining arrived in 3.5) ----------

// ---------- end game: Star Ranks and Megaprojects ----------
const MEGA=[
 {id:'swarm',n:'Dyson Swarm',d:'A cloud of solar collectors wrapped around the sun.',perk:'+25% energy from every source',
  st:[{cr:400000,mi:60000,rs:8000},{cr:800000,mi:120000,he:2000},{cr:1500000,mi:200000,he:4000,rs:20000}]},
 {id:'elev',n:'Space Elevator',d:'A cable from Luna\'s surface to orbit. Cheap launches forever.',perk:'+15% housing everywhere',
  st:[{cr:300000,mi:80000,rm:1500},{cr:700000,mi:150000,rm:3000,ice:1500},{cr:1400000,mi:250000,rm:5000,mag:2000}]},
 {id:'beacon',n:'Galactic Beacon',d:'A signal that calls travellers from across the galaxy.',perk:'+20 happiness for every colonist',
  st:[{cr:500000,rs:15000,bio:1500},{cr:1000000,rs:30000,bio:3000,mag:1500},{cr:2000000,rs:60000,bio:5000,ice:3000}]}
];
const megaDone=id=>S.mega[id]||0;
const megaStages=()=>MEGA.reduce((a,m)=>a+megaDone(m.id),0);
function prodBoost(){return 1+.03*(S.rank||0)+.04*megaStages()}
function capBoost(){return megaDone('elev')>=3?1.15:1}
function hapBoost(){return megaDone('beacon')>=3?20:0}
{const base=calc;calc=function(){const c=base();if(megaDone('swarm')>=3)c.enP*=1.25;return c}}
const rankNeed=r=>Math.round(20000*Math.pow(1.25,r));
function influenceRate(R){R=R||S.rates||{};return S.pop*.001+Math.max(0,R.cr||0)*.0005+Math.max(0,R.rs||0)*.02}
function rankCheck(){if(!S.won)return;const need=rankNeed(S.rank);if(S.infl>=need){S.infl-=need;S.rank++;sfx('stage');vibe([60,40,120]);
 toast(`<b>${ic('star').replace('<svg','<svg style="width:16px;height:16px;vertical-align:-3px"')} Star Rank ${S.rank}!</b><br>Permanent +3% production (now +${Math.round((prodBoost()-1)*100)}% total)`);save()}}
function endGameGoal(){if(!S.won)return`${ic('star')}<span>All goals complete! Keep growing.</span>`;
 const need=rankNeed(S.rank),pc=Math.min(99,Math.floor(S.infl/need*100));
 return`${ic('star')}<span>Star Rank ${S.rank} · ${pc}% to rank ${S.rank+1} <span class="rw" style="color:#c9b6ff">Tap Goals for Megaprojects</span></span>`}
function megaCost(m){const k=megaDone(m.id);return k<m.st.length?m.st[k]:null}
function endGameHtml(){if(!S.won)return'';const need=rankNeed(S.rank),eta=influenceRate()>0?Math.ceil((need-S.infl)/influenceRate()/60):0;
 let h=`<div class="sec">Star Rank ${S.rank}</div><p style="font-size:13px">Your civilization keeps rising. Every rank adds <b>+3% production</b> forever. Influence grows with population, income and research.</p>
 <div id="prog" style="height:6px"><div style="width:${Math.min(100,S.infl/need*100)}%"></div></div><p style="font-size:12px;color:#9aa6d6">${fmt(S.infl)} / ${fmt(need)} influence${eta?` · about ${eta} min to Rank ${S.rank+1}`:''}</p>
 <div class="sec">Megaprojects</div>`;
 for(const m of MEGA){const k=megaDone(m.id),c=megaCost(m);
  h+=`<div class="mega"><b>${m.n}</b><p>${m.d}</p><div class="dots">${m.st.map((_,i)=>`<i class="${i<k?'f':''}"></i>`).join('')}</div>
  <p>Each stage: +4% production. Finished: ${m.perk}.</p>
  ${c?`<p>Stage ${k+1} of ${m.st.length}:</p><div class="rw" style="display:flex;flex-wrap:wrap;gap:4px 8px;font-size:12px">${costHtml(c)}</div><div class="row2"><button class="btn g${canPay(c)?'':' dim'}" data-mfund="${m.id}">Build stage ${k+1}</button><button class="btn" data-mtrack="${m.id}">📌 Track</button></div>`:`<p style="color:#7dffb0"><b>Complete!</b></p>`}</div>`}
 return h+`<div class="sec">Colony goals</div>`}
function bindEndGame(){document.querySelectorAll('[data-mfund]').forEach(b=>b.onclick=()=>{const m=MEGA.find(x=>x.id===b.dataset.mfund),c=megaCost(m);if(!c)return;if(!canPay(c)){sfx('err');toast('Not enough resources');return}
  pay(c);S.mega[m.id]=megaDone(m.id)+1;sfx('stage');vibe([60,40,120]);if(S.track&&S.track.m===m.id)S.track=null;
  toast(`<b>${m.n}: stage ${S.mega[m.id]} complete!</b><br>${S.mega[m.id]>=m.st.length?m.perk:'+4% production'}`);save();$('bMis').onclick()});
 document.querySelectorAll('[data-mtrack]').forEach(b=>b.onclick=()=>{S.track={m:b.dataset.mtrack};closeModal();renderTrack();toast('Pinned! Its cost stays on screen.')})}

// ---------- Track: pin a cost on screen ----------
let trackReady=false;
function trackTarget(){const t=S.track;if(!t)return null;
 if(t.b){const d=B[t.b];if(!d||(d.wonder&&count(t.b))){S.track=null;return null}return{name:d.n,img:img(t.b),cost:costOf(t.b)}}
 if(t.m){const m=MEGA.find(x=>x.id===t.m),c=m&&megaCost(m);if(!c){S.track=null;return null}return{name:`${m.n} · stage ${megaDone(m.id)+1}`,img:ic('star'),cost:c}}
 return null}
function renderTrack(){const el=$('track'),T=trackTarget();if(!T){el.className='panel';el.innerHTML='';trackReady=false;return}
 let eta=0,ready=true;const rows=Object.entries(T.cost).map(([k,v])=>{const have=S[k],ok=have>=v;if(!ok){ready=false;const r=(S.rates||{})[k]||0;eta=r>0?Math.max(eta,(v-have)/r):Infinity}
  return`<div class="ti ${ok?'ok':'no'}" data-k="${k}">${ic(k)}<span>${fmt(Math.min(have,v))}/${fmt(v)}</span><span class="bar"><i style="width:${Math.min(100,have/v*100)}%"></i></span>${ok?'✓':''}</div>`}).join('');
 const etaTxt=ready?'<b style="color:#7dffb0">Ready to build!</b>':eta===Infinity?'Some resources aren\'t being produced yet. Tap one to see what makes it.':`Ready in about ${eta<60?Math.ceil(eta)+' s':eta<3600?Math.ceil(eta/60)+' min':(eta/3600).toFixed(1)+' h'} at your current income`;
 el.className='panel on'+(ready?' ready':'');
 el.innerHTML=`<div class="th">📌 ${T.img}<span>${T.name}</span><button class="x" data-untrack title="Stop tracking">✕</button></div><div class="tl">${rows}</div><div class="eta">${etaTxt}</div>`;
 if(ready&&!trackReady){sfx('goal');vibe([40,30,40])}trackReady=ready}
$('track').addEventListener('click',e=>{if(e.target.closest('[data-untrack]')){S.track=null;renderTrack();save();return}const r=e.target.closest('.ti');if(r)resInfo(r.dataset.k)});

// ---------- mode hint (top-left of the map) with a Track button while building ----------
let mhKey='';
function updateModeHint(){const mh=$('modehint');let key='',html='';
 if(layoutMode)key='lay';else if(moving!==null){key='mv';html='Moving: tap an empty tile'}else if(sel){key='b'+sel+(S.track&&S.track.b===sel?1:0);html=`Building: ${B[sel].n} <button id="mhTrack">${S.track&&S.track.b===sel?'📌 Tracked':'📌 Track'}</button>`}
 if(key===mhKey)return;mhKey=key;
 if(!html){mh.style.display='none';return}mh.style.display='flex';mh.innerHTML=html;
 const t=$('mhTrack');if(t)t.onclick=e=>{e.stopPropagation();S.track={b:sel};mhKey='';renderTrack();save();toast(`Pinned <b>${B[sel].n}</b>. Its cost stays on screen.`)}}

// ---------- planet info ----------
function planetInfo(i){const p=PLANETS[i],st=S.pl[i],tr=st.scan?p.traits.find(t=>t[0]===st.scan):null;
 const dot=`<span style="display:inline-block;width:32px;height:32px;border-radius:50%;background:${p.col};flex:none;box-shadow:inset -5px -5px 8px rgba(0,0,0,.45)"></span>`;
 const only=Object.entries(B).filter(([k,d])=>d.pl===p.id).map(([k,d])=>`<div>${img(k)}${d.n}</div>`).join('');
 const nB=countOn(i);
 modal(`<h2>${dot}${p.n}</h2>
 <div class="sec">Bonuses</div><p>${p.d}</p>
 <div class="sec">Scan trait</div>${tr?`<div class="trait"><b>${tr[1]}</b><br>${tr[2]}</div>`:'<p style="color:#9aa6d6;font-size:13px">Not scanned.</p>'}
 ${p.u?`<div class="sec">Crystal</div><div class="brk"><div>${ic(p.u)}${RN[p.u]}<span class="v">${fmt(st.stock)} in Storage</span></div>${i===0?`<div>${ic('lq')}Luna's Storages are your total</div>`:`<div>${ic('rocket')}Shipping home<span class="v">${S.ship[i]?rate(S.ship[i]):'no Cargo Port'}</span></div>`}</div>`:''}
 ${only?`<div class="sec">Only on ${p.n}</div><div class="brk">${only}</div>`:''}
 <div class="sec">Colony</div><p style="font-size:13px">${st.size}×${st.size} land · ${nB} building${nB===1?'':'s'}</p>
 <div class="row2"><button class="btn" data-close>Close</button></div>`)}

// ---------- resource info: who makes it, who uses it ----------
const RES_INFO={cr:'Credits pay for almost everything.',mi:'Minerals are needed for bigger buildings.',fo:'Colonists eat food. Run out and they leave.',ox:'Colonists breathe oxygen. Run out and they leave.',rs:'Research unlocks stages, scans and advanced buildings.',
 pop:'Colonists move in while there is free housing and they\'re happy. They also fill jobs.',en:'Most buildings need energy. Too little and everything slows down.',hap:'Happy colonists grow faster and pay more taxes.',
 rm:'Mined on Mars, shipped home by Cargo Ports.',ice:'Cut on Europa, shipped home by Cargo Ports.',mag:'Tapped on Io, shipped home by Cargo Ports.',he:'Extracted on Titan, shipped home by Cargo Ports.',bio:'Grown on Gaia, shipped home by Cargo Ports.'};
function resInfo(k){const c=S._c||calc(),w=c.jobs?Math.min(1,S.pop/c.jobs):1,r=c.enC?Math.min(1,c.enP/c.enC):1;
 const make={},use={},add=(o,key,v,label,ico)=>{const e=o[key]||(o[key]={v:0,n:0,label,ico});e.v+=v;e.n++};
 const many=PLANETS.filter((_,i)=>S.pl[i].col).length>1;
 each((g,pi,i)=>{if(g.dis>0)return;const d=B[g.t],m=LM[g.l],tag=d.n+(many&&(UNI.includes(k)||d.pl)?` (${PLANETS[pi].n})`:'');
  if(k==='en'){if(d.en>0){let v=d.en*m*enMod(pi)*(g._xm||1);if(g.t==='solar')v*=pmod(pi,'solar')*(S.flare>0?.5:1)*(S.dust>0&&pi===1?0:1);if(megaDone('swarm')>=3)v*=1.25;add(make,g.t,v,d.n,g.t)}else if(d.en<0)add(use,g.t,-d.en*m,d.n,g.t);return}
  if(k==='pop'){if(d.cap)add(make,g.t,d.cap*m*(pi===5?1.2:1)*capBoost()*(g._adj||1),d.n,g.t);return}
  if(k==='hap'){if(d.hap)add(d.hap>0?make:use,g.t,Math.abs(d.hap*(d.hap>0?m:1)),d.n,g.t);return}
  if(!d.p||d.p[k]===undefined)return;for(const q in d.p)if(d.p[q]<0&&S[q]<1)return;
  const v=d.p[k];if(v<0){add(use,g.t,-v*m,tag,g.t);return}
  add(make,g.t+pi,v*m*w*(d.en<0?r:1)*pmod(pi,g.t)*prodBoost()*kmod(pi,k)*(g._slow?.5:1)*(g._xm||1)*(g._adj||1),tag,g.t)});
 const unit=k==='pop'?' housing':k==='hap'?'':k==='en'?'':'/s';
 const val=v=>(v<10&&k!=='pop'&&k!=='hap'?v.toFixed(1):fmt(v))+unit;
 const row=(e,neg)=>`<div>${e.ico.length<8&&SPR[e.ico]?img(e.ico):ic(e.ico)}${e.label}${e.n>1?` ×${e.n}`:''}<span class="v ${neg?'neg':'pos'}">${neg?'−':'+'}${val(e.v)}</span></div>`;
 let extraMake='',extraUse='';
 if(k==='fo'||k==='ox')extraUse+=`<div>${ic('pop')}Colonists (${fmt(S.pop)})<span class="v neg">−${(S.pop*.04*needMul()).toFixed(1)}/s</span></div>`;
 if(k==='cr'&&S._upk)extraUse+=`<div>${ic('cr')}Upkeep (big buildings)${S._broke?' · running at half speed':''}<span class="v neg">−${S._upk.toFixed(1)}/s</span></div>`;
 if(k==='cr')extraMake+=`<div>${ic('pop')}Colonist taxes<span class="v pos">+${(S.pop*.03*(S.hap/60)*crMul()).toFixed(1)}/s</span></div>`;
 if(k==='lq')extraMake+=`<div>${ic('ext')}Mined on Luna, beamed into Storage<span class="v">${fmt(S.lq)} stored</span></div>`+`<div>${img('market')}Sell at a Trade Hub<span class="v">3 credits each</span></div>`;
 else if(UNI.includes(k)){const pi=PLANETS.findIndex(p=>p.u===k);if(S.pl[pi].col)extraMake+=`<div>${ic('rocket')}Shipped home by Cargo Ports<span class="v pos">${S.ship[pi]?'up to '+rate(S.ship[pi]):'none built'}</span></div><div>${ic(k)}In Storage on ${PLANETS[pi].n}<span class="v">${fmt(S.pl[pi].stock)}</span></div>`}
 if(k==='hap'){if(S.pl[5].col)extraMake+=`<div>${ic('hap')}Gaia's garden world<span class="v pos">+${10+(trait(5,'kind')?5:0)}</span></div>`;if(hapBoost())extraMake+=`<div>${ic('star')}Galactic Beacon<span class="v pos">+${hapBoost()}</span></div>`;
  // the causes in points (js/engine.js hapTerms), so the player sees what pulls it down
  const H=hapTerms(c,r,S.fo<=0||S.ox<=0);extraMake+=`<div>${ic('hap')}Buildings above, together<span class="v pos">+${Math.round(H.bonus)}</span></div>`;
  if(H.u>=.5)extraUse+=`<div>${ic('jobs')}Not enough jobs (${Math.round(H.un*100)}% out of work)<span class="v neg">−${Math.round(H.u)}</span></div>`;if(H.p)extraUse+=`<div>${ic('en')}Energy shortage<span class="v neg">−15</span></div>`;if(H.sh)extraUse+=`<div>${ic('fire')}Food or oxygen shortage<span class="v neg">−30</span></div>`;if(H.cw)extraUse+=`<div>${ic('pop')}Crowded: housing full<span class="v neg">−5</span></div>`;
  extraUse+=`<div style="color:#9aa6d6">Heading for ${Math.round(H.target)}% (55 to start)</div>`}
 const M=Object.values(make).sort((a,b)=>b.v-a.v),U=Object.values(use).sort((a,b)=>b.v-a.v);
 let net='';if(k==='en'){const e=c.enP-c.enC;net=`${e>=0?'+':''}${fmt(e)} spare energy`}else if(k==='pop')net=`${fmt(S.pop)} of ${fmt(c.cap)} housing used`;else if(k==='hap')net=`${Math.round(S.hap)}% happiness`;else net=rate((S.rates||{})[k]||0)+' overall';
 const bad=k==='en'?c.enP<c.enC:k==='hap'?S.hap<50:k==='pop'?false:((S.rates||{})[k]||0)<0;
 // buildings you can build that make more
 const can=Object.entries(B).filter(([t,d])=>d.st<=S.stage&&(!d.pl||d.pl===PD().id)&&!(d.noLuna&&S.cur===0)&&!(d.wonder&&count(t))&&(k==='en'?d.en>0:k==='pop'?d.cap:k==='hap'?d.hap>0:d.p&&d.p[k]>0));
 modal(`<h2>${ic(k)}${RN[k]||{pop:'Colonists',en:'Energy',hap:'Happiness'}[k]}</h2><p style="font-size:13px">${RES_INFO[k]||''}</p>
 <p><b class="${bad?'neg':'pos'}">${net}</b>${bad?' · <span class="neg">needs attention!</span>':''}</p>
 <div class="sec">${k==='pop'?'Housing':k==='hap'?'Raises it':'Made by'}</div><div class="brk">${M.map(e=>row(e,false)).join('')}${extraMake}${!M.length&&!extraMake?'<div style="color:#9aa6d6">Nothing yet</div>':''}</div>
 ${U.length||extraUse?`<div class="sec">${k==='hap'?'Lowers it':'Used by'}</div><div class="brk">${U.map(e=>row(e,true)).join('')}${extraUse}</div>`:''}
 ${can.length?`<div class="sec">Build more${UNI.includes(k)&&!can.length?'':''}</div><div class="brk">${can.map(([t,d])=>`<div class="tap" data-pick="${t}">${img(t)}${d.n}<span class="v">${costHtml(costOf(t)).replace(/<svg/g,'<svg style="width:12px;height:12px"')}</span></div>`).join('')}</div>`:UNI.includes(k)?`<p style="font-size:12.5px;color:#9aa6d6">Switch to ${PLANETS.find(p=>p.u===k).n} to build what makes it.</p>`:''}
 <div class="row2"><button class="btn" data-close>Close</button></div>`);
 document.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{sel=b.dataset.pick;moving=null;exitLayout(true);closeModal();renderBuild();toast(`<b>${B[sel].n}</b> selected. Tap an empty tile to build.`)})}
['res','uniq'].forEach(id=>$(id).addEventListener('click',e=>{const r=e.target.closest('[data-k]');if(r)resInfo(r.dataset.k)}));
$('res').addEventListener('mouseover',e=>{const r=e.target.closest('[data-k]');if(r&&!r.title.includes('·'))r.title='Tap to see what makes and uses '+(RN[r.dataset.k]||{pop:'colonists',en:'energy',hap:'happiness'}[r.dataset.k])});

// ---------- Layout mode: select several buildings, move them together ----------
function renderLBar(){const b=$('lbar');if(!layoutMode){b.className='panel';b.innerHTML='';return}b.className='panel on';
 b.innerHTML=`<span>${lsel.size?`<b>${lsel.size}</b> selected · tap where the top-left goes`:'Tap buildings to select'}</span><button data-l="all">All</button>${lsel.size?'<button data-l="clr">Clear</button>':''}${lsel.size?`<button class="red" data-l="del">${lDelArm?`Tap again: demolish ${lsel.size} (+${fmt(lDelRefund().cr)})`:'Demolish'}</button>`:''}<button class="g" data-l="done">Done</button>`}
// 4.0.3: demolish every selected building at once (same rules as one building: +50% of its base cost back, wonders stay)
let lDelArm=false;
const lKeep=t=>B[t].wonder||(typeof MEGAS!=='undefined'&&MEGAS[t]);   // Warp Gate, Dyson and megaprojects are never demolished
function lDelRefund(){const p=P(),r={cr:0,mi:0};lsel.forEach(i=>{const g=p.grid[i];if(!g)return;if(lKeep(g.t))return;const d=B[g.t];for(const k in d.cost)if(k==='cr'||k==='mi')r[k]+=d.cost[k]*.5});return r}
function layoutDemolish(){const p=P(),r=lDelRefund();let n=0,w=0;
 lsel.forEach(i=>{const g=p.grid[i];if(!g)return;if(lKeep(g.t)){w++;return}p.grid[i]=null;n++;const[x,y]=tileXY(i);spawn('stone',x*TS+TS/2,TOP+y*TS+10*U,6)});
 S.cr+=r.cr;S.mi+=r.mi;lsel.clear();lDelArm=false;sfx('del');wKey='';renderLBar();renderRes();save();
 toast(`Demolished <b>${n}</b> building${n===1?'':'s'} · +${fmt(r.cr)} credits${r.mi?` · +${fmt(r.mi)} minerals`:''}${w?`<br><span style="font-size:12px">Big structures stay: ${w} kept.</span>`:''}`)}
$('lbar').addEventListener('click',e=>{const a=e.target.closest('[data-l]');if(!a)return;const k=a.dataset.l;
 if(k!=='del')lDelArm=false;
 if(k==='del'){if(!lDelArm){lDelArm=true;sfx('click');renderLBar();return}layoutDemolish();return}
 if(k==='done')exitLayout();else if(k==='clr'){lsel.clear();renderLBar()}else if(k==='all'){lsel.clear();bldList().forEach(i=>lsel.add(i));renderLBar()}});
function enterLayout(){layoutMode=true;sel=null;moving=null;lsel.clear();renderBuild();renderBottom();renderLBar();mhKey='';toast('<b>Layout mode</b><br><span style="font-size:12px">Tap buildings to select them, then tap a free spot to move the whole group. Tap <b>All</b> to move your entire layout.</span>')}
function exitLayout(quiet){if(!layoutMode)return;layoutMode=false;lsel.clear();renderBottom();renderLBar();mhKey='';if(!quiet)toast('Layout saved')}
$('bLay').onclick=()=>{if(!P().col){showColonize(S.cur);return}layoutMode?exitLayout():enterLayout()};
function layoutTap(i){const p=P(),g=p.grid[i];
 if(g){if(lsel.has(i))lsel.delete(i);else lsel.add(i);lDelArm=false;sfx('click');renderLBar();return}
 if(!lsel.size){toast('Tap buildings first to select them');return}
 const L=[...lsel].map(j=>tileXY(j)),mx=Math.min(...L.map(a=>a[0])),my=Math.min(...L.map(a=>a[1])),[tx,ty]=tileXY(i),dx=tx-mx,dy=ty-my,n=p.size;
 if(!dx&&!dy)return;
 const moves=L.map(([x,y])=>({from:y*MW+x,to:(y+dy)*MW+(x+dx),x:x+dx,y:y+dy}));
 const out=m=>m.x<0||m.y<0||m.x>=n||m.y>=n||(typeof isOpen==='function'&&!isOpen(S.cur,m.to));
 const wreck=m=>typeof wreckAt==='function'&&wreckAt(S.cur,m.x,m.y);   // an unsearched wreck (js/rare.js)
 const bad=moves.find(m=>out(m)||isVent(S.cur,m.to)||(p.grid[m.to]&&!lsel.has(m.to))||!!B[p.grid[m.from].t].dep!==isDepo(S.cur,m.x,m.y)||wreck(m));
 if(bad){sfx('err');vibe(30);toast(out(bad)?'The group doesn\'t fit there. Part of it would leave the open map.':wreck(bad)?'A wreck lies there: search it in Explore first.':!!B[p.grid[bad.from].t].dep!==isDepo(S.cur,bad.x,bad.y)?'Extractors must stay on crystal deposits, and only extractors can stand on them.':'Something is in the way there.');return}
 const objs=moves.map(m=>p.grid[m.from]);moves.forEach(m=>{p.grid[m.from]=null;delete popAt[S.cur+':'+m.from]});
 lsel.clear();moves.forEach((m,k)=>{p.grid[m.to]=objs[k];popAt[S.cur+':'+m.to]=wt;lsel.add(m.to)});
 sfx('build');vibe(20);wKey='';renderLBar();save()}

// ---------- Upgrade all of one type ----------
function upAllList(t,l){const L=[];each((g,pi,i)=>{if(g.t===t&&g.l===l&&!g.ruin&&!g.dmg)L.push({g,pi,i})});return L}
function upAllHtml(t,l){const d=B[t];if(d.wonder||l>=3)return'';const L=upAllList(t,l);if(L.length<2)return'';const c=upCost(d,l),tot={};for(const k in c)tot[k]=c[k]*L.length;
 return`<div class="row2"><button class="btn${canPay(c)?'':' dim'}" id="tUpAll">Upgrade all ${L.length} · Lv ${l} → ${l+1} · ${Object.entries(tot).map(([k,v])=>ic(k)+fmt(v)).join(' ')}</button></div>`}
function bindUpAll(i){const b=$('tUpAll');if(!b)return;b.onclick=()=>{const g=P().grid[i],d=B[g.t],l=g.l,L=upAllList(g.t,l),c=upCost(d,l);let n=0;
 for(const o of L){if(!canPay(c))break;pay(c);o.g.l++;n++;if(o.pi===S.cur){popAt[S.cur+':'+o.i]=wt;const[x,y]=tileXY(o.i);spawn(o.g.l===3?'gold':'spark',x*TS+TS/2,TOP+y*TS+6*U,8)}}
 if(!n){sfx('err');toast('Not enough resources');return}sfx('up');vibe(30);toast(n===L.length?`Upgraded all ${n} ${d.n}s to level ${l+1}!`:`Upgraded ${n} of ${L.length} ${d.n}s. Not enough resources for the rest.`);renderRes();checkProgress();save();openTile(P().grid[i]?i:L[0].i)}}

// ---------- even map expansion: grow on all sides so layouts stay centred ----------
function expandEven(pi,size){const p=S.pl[pi],d=Math.floor((size-p.size)/2),old=p.grid.slice();p.grid=new Array(MW*MW).fill(null);
 old.forEach((g,i)=>{if(!g)return;const[x,y]=tileXY(i),nx=x+d,ny=y+d;p.grid[ny*MW+nx]=g});
 const pa={};for(const k in popAt){const[a,b]=k.split(':');if(+a===pi){const[x,y]=tileXY(+b);pa[a+':'+((y+d)*MW+x+d)]=popAt[k]}else pa[k]=popAt[k]}popAt=pa;
 p.size=size;lsel.clear();shipT={}}

// ---------- export / import save ----------
const enc=o=>'SC35:'+btoa(unescape(encodeURIComponent(saveJSON(o))));
const dec=t=>{t=t.trim().replace(/\s+/g,'');if(/^SC3\d:/.test(t))t=t.slice(5);return JSON.parse(decodeURIComponent(escape(atob(t))))};
function exportSave(){save();const code=enc(saveData());
 modal(`<h2>Export save</h2><p style="font-size:13px">Copy this code and send it to yourself (WhatsApp, notes, email). On your other device, open Menu → <b>Import save</b> and paste it.</p>
 <textarea class="code" readonly id="xCode">${code}</textarea>
 <div class="row2"><button class="btn g" id="xCopy">Copy code</button><button class="btn" id="xFile">Download file</button></div><div class="row2"><button class="btn" data-close>Close</button></div>`);
 $('xCopy').onclick=async()=>{try{await navigator.clipboard.writeText(code);toast('Copied!')}catch(e){$('xCode').select();document.execCommand&&document.execCommand('copy');toast('Copied!')}};
 $('xFile').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download='star-colony-save.txt';document.body.appendChild(a);a.click();a.remove();toast('Save file downloaded')}}
function importSave(){modal(`<h2>Import save</h2><p style="font-size:13px">Paste a save code, or choose a save file.</p>
 <textarea class="code" id="iCode" placeholder="SC31:…"></textarea>
 <div class="row2"><button class="btn" id="iFileB">Choose file</button><button class="btn g" id="iGo">Check save</button></div><input type="file" id="iFile" accept=".txt,.json,text/plain" style="display:none"><div id="iPrev"></div><div class="row2"><button class="btn" data-close>Cancel</button></div>`);
 $('iFileB').onclick=()=>$('iFile').click();
 $('iFile').onchange=async e=>{const f=e.target.files[0];if(f){$('iCode').value=await f.text();$('iGo').onclick()}};
 $('iGo').onclick=()=>{let s;try{const raw=dec($('iCode').value);if(raw&&Array.isArray(raw.pl)&&(raw.v||1)<2){localStorage.setItem(ARCH_KEY,JSON.stringify(raw));sfx('good');$('iPrev').innerHTML='<div class="trait">This is a <b>Star Colony 3.1</b> colony. 3.5 is a fresh start, so it was saved as your <b>3.1 archive</b> (Menu → 3.1 archive) instead of replacing this colony.</div>';return}s=upgradeSave(raw)}catch(e){sfx('err');$('iPrev').innerHTML='<p class="neg">That doesn\'t look like a Star Colony save code.</p>';return}
  const w=PLANETS.filter((_,i)=>s.pl[i].col).map(p=>p.n).join(', ');
  $('iPrev').innerHTML=`<div class="trait"><b>${STAGES[s.stage].n}</b> · ${fmt(s.pop)} colonists · ${Math.floor(s.t/60)} min played<br>Worlds: ${w}${s.when?`<br><span style="font-size:12px;color:#9aa6d6">Saved ${new Date(s.when).toLocaleString()}</span>`:''}</div><p style="font-size:12.5px;color:#ffb3b3">This replaces the colony on this device.</p><div class="row2"><button class="btn red" id="iOk">Replace my colony</button></div>`;
  $('iOk').onclick=()=>{const b=$('iOk');if(b.dataset.ok!=='1'){b.dataset.ok='1';b.textContent='Tap again to confirm';return}
   const m=S.music,f=S.sfx;S=s;S.music=m;S.sfx=f;S.seen=window.GAME_VERSION;sel=null;moving=null;popAt={};exitLayout(true);view.ready=false;save();closeModal();renderAll();sfx('stage');toast('<b>Colony imported!</b> Welcome back, Commander.')}}}

// ---------- the opening of a new game: three short screens, then straight into the guides ----------
const INTRO=[
 ['hab','Humanity\'s first colony','You lead the first human colony beyond Earth. Your lander has just touched down on <b>Luna</b>.'],
 ['ext','Mine and automate','Explore new worlds, mine their <b>crystals</b>, and link buildings with <b>beams</b> so the work runs itself.'],
 ['gate','Reach another star','Grow your colony until you can open the <b>Warp Gate</b> to another star.']];
function newIntro(){S.seen=window.GAME_VERSION;S.chap=Math.max(S.chap||0,0);S.chs[0]=S.chs[0]||{t:S.t};save();   // no other card between the intro and the first guide
 const old=!!localStorage.getItem(ARCH_KEY);
 const page=k=>{const[art,head,text]=INTRO[k],last=k===INTRO.length-1;
  modal(`<div class="intro"><div class="introArt">${img(art)}</div><h2>${head}</h2><p>${text}</p>
  ${old&&!k?'<div class="trait">Your 3.1 colony is saved in Menu → 3.1 archive.</div>':''}
  <div class="introDots">${INTRO.map((_,i)=>`<i class="${i===k?'on':''}"></i>`).join('')}</div>
  <div class="row2">${last?'<button class="btn g" data-close id="inGo">Start</button>':'<button class="btn" data-close id="inSkip">Skip</button><button class="btn g" id="inNext">Next</button>'}</div></div>`);
  const n=$('inNext');if(n)n.onclick=()=>{sfx('click');page(k+1)}};
 page(0)}
renderBottom();
