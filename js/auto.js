// ================= STAR COLONY 3.5: automation rewards (Stage 2, part 2A) =================
// 1. "While you were away": after a break only the automated chains keep running (mining, beams, Storage, feeding,
//    selling at Trade Hubs, contract deliveries, Cargo Port shipping), capped at 2 hours; then a short honest report.
// 2. Trade Hub contracts: up to 3 offers; accept one, then deliver crystals (by beam into a Trade Hub, or from stock)
//    before the timer runs out for credits and a bonus.
// 3. Network milestones: rewards for a growing, healthy beam network (credits, beam colours, an extractor boost).
// Save fields (safe defaults, see auto35): net {moved (beam hops, for milestones), arrived (crystals that reached
// Storage, a fed building or a Trade Hub, each counted once), sold, mined, cons}, ms {milestone: 1}, skin, netb, con, offers,
// free {building: count}, cid, nextOffer.

const OFF_CAP=2*3600,OFF_MIN=60;                         // offline: at most 2 h, nothing under a minute
const CON_MAX=3;                                          // offers shown at once (and active at once)
function auto35(s){const d={net:{moved:0,arrived:0,sold:0,mined:0,cons:0},ms:{},skin:'cyan',netb:0,con:[],offers:[],free:{},cid:0,nextOffer:0};
 for(const k in d)if(s[k]===undefined)s[k]=d[k];for(const k in d.net)if(s.net[k]===undefined)s.net[k]=0;return s}
// new games and loaded saves get the fields (the 3.1 code made S before this file loaded)
const _newState35=newState;newState=function(){return auto35(_newState35())};
const _upgradeSave35=upgradeSave;upgradeSave=function(s){return auto35(_upgradeSave35(s))};
auto35(S);

// ---------- counting what the network does ----------
const _pulse35=pulse;
pulse=function(){S._arr=0;_pulse35();let moved=0;for(const b of S.beams)moved+=b._got||0;S.net.moved+=moved;S.net.arrived+=S._arr;S.net.sold+=S._soldIn||0;
 // a planet with 3+ working beams and no overflow keeps a "clean" clock (milestone)
 S.pl.forEach((p,pi)=>{if(!p.col){p._clean=0;return}const n=S.beams.filter(b=>{const a=IX[b.f];return a&&a.pi===pi&&!beamProblem(b)}).length;
  p._clean=n>=3&&(p._loss||0)<1e-3?(p._clean||0)+PULSE:0})};
const _sell35=sellCrystal;sellCrystal=function(k,n,l){const c=_sell35(k,n,l);S.net.sold+=c||0;return c};

// ---------- 1. while you were away ----------
// Runs the automated chains for `sec` seconds in pulse-sized steps, with today's workers and energy. Normal production
// (colonists, labs, taxes ...) does not run offline. Returns what happened.
function offlineRun(sec){sec=Math.min(OFF_CAP,sec);const steps=Math.floor(sec/PULSE);if(steps<1||!S.beams.length)return null;
 const c=calc(),w=c.jobs?Math.min(1,S.pop/c.jobs):1,r=c.enC?Math.min(1,c.enP/c.enC):1;
 const n0={...S.net},cr0=S.cr,st0=UNI.map(k=>S[k]),con0=S.con.map(q=>q.got);let mined=0,lost=0,fed=new Set();
 for(let k=0;k<steps;k++){mineTick(PULSE,w,r);
  each((g,pi)=>{if(isMiner(g))mined+=(g._rate||0)*PULSE;if(g._fed)fed.add(g.id)});
  S.pl.forEach(p=>{lost+=(p._loss||0)*PULSE});
  const R={};for(const u of UNI)R[u]=0;shipCrystals(R,PULSE);for(const u of UNI)S[u]+=R[u]*PULSE}
 lunaSync();
 return{sec:steps*PULSE,capped:sec>=OFF_CAP,mined,moved:S.net.moved-n0.moved,arrived:S.net.arrived-n0.arrived,sold:S.cr-cr0,fed:fed.size,lost,
  got:UNI.map((k,j)=>[k,S[k]-st0[j]]).filter(([,v])=>v>=1),con:S.con.reduce((a,q,j)=>a+Math.max(0,q.got-(con0[j]||0)),0)}}
function awayRows(R,row){}                                // more lines (js/away.js)
const dur=s=>s>=3600?`${Math.floor(s/3600)} h ${Math.round(s%3600/60)} min`:`${Math.max(1,Math.round(s/60))} min`;
function awayReport(R){const L=[];const row=(i,t,v)=>L.push(`<div>${i}<span>${t}</span><span class="v">${v}</span></div>`);
 if(R.mined>=1)row(ic('ext'),'Crystals mined',fmt(R.mined));
 if(R.arrived>=1)row(ic('scan'),'Delivered by beam to Storage, fed buildings and Trade Hubs',fmt(R.arrived));
 for(const[k,v]of R.got)row(ic(k),RN[k]+(k==='lq'?' in Storage':typeof CRAFT!=='undefined'&&CRAFT.includes(k)?' made':' shipped home'),'+'+fmt(v));
 if(R.sold>=1)row(img('market'),'Sold at Trade Hubs',`<span class="pos">+${fmt(R.sold)} credits</span>`);
 if(R.con>=1)row(ic('goal'),'Delivered to contracts',fmt(R.con));
 if(R.fed)row(ic('star'),'Buildings kept fed',R.fed);
 awayRows(R,row);
 if(R.lost>=1)row(ic('fire'),'Lost: Storage was full',`<span class="neg">${fmt(R.lost)}</span>`);
 if(!L.length)return;
 modal(`<h2>${ic('rocket')}<span>While you were away<br><span style="font-size:12px;color:#94A3B8;font-weight:600">${dur(R.sec)}${R.capped?' (the most that counts)':''}</span></span></h2>
 <p style="font-size:13px">Your beam network kept working:</p><div class="brk">${L.join('')}</div>
 <p style="font-size:12px;color:#94A3B8">Only automated chains (extractors, beams, Storage, Refineries, Fabricators, Orbital Relays, Trade Hubs, Cargo Ports, Gate and megaproject deliveries) run while you're away, for up to 2 hours. Visitors and their timers wait for you.</p>
 <div class="row2"><button class="btn g" data-close>Nice!</button></div>`);
 renderRes();save()}
let awayPending=null;
// the game was closed: catch up once from the last save, and show the report once the game is running
// (after every script has loaded, so later systems such as crafting take part in the catch-up)
document.addEventListener('DOMContentLoaded',()=>{if(S&&S.when&&S.t>0){const el=(Date.now()-S.when)/1000;if(el>=OFF_MIN)awayPending=offlineRun(el)}});
// the tab was hidden (phone locked, another tab): the game loop stopped, so catch up when it comes back
let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();return}
 if(!hiddenAt||!started)return;const el=(Date.now()-hiddenAt)/1000;hiddenAt=0;if(el>=OFF_MIN){const R=offlineRun(el);if(R)awayPending=R}});

// ---------- 2. Trade Hub contracts ----------
const BONUS=[[st=>st>=2,'relay'],[st=>st>=2,'split'],[()=>true,'store'],[()=>true,'mi'],[()=>true,'rs']];
function crystalsAvailable(){return UNI.filter((k,j)=>{const pi=PLANETS.findIndex(p=>p.u===k);return pi>=0&&S.pl[pi].col&&(countOn(pi,'ext')+S.pl[pi].grid.filter(g=>g&&B[g.t].mine).length>0||S[k]>=1)})}
// the best Trade Hub decides the offers: level 2 bigger ones, level 3 also rare ones
const hubLv=()=>{let l=0;each(g=>{if(g.t==='market'&&g.dis<=0)l=Math.max(l,g.l)});return l};
const skinOwned=k=>k==='cyan'||NETM.some(m=>S.ms[m.id]&&m.rew.skin===k)||!!S.ms['skin_'+k];
// 4.0: before Star City most offers that would ask for Lunar Quartz ask for minerals, food or oxygen instead (handed over from
// stock), so the Research Lab's feed isn't competing with the Trade Hub
const STOCKP={mi:1.5,fo:1,ox:1};
function newOffer(){const ks=crystalsAvailable();if(!ks.length)return null;let k=ks[Math.floor(Math.random()*ks.length)];const st=S.stage,lv=Math.max(1,hubLv()),big=lv>=2?1.5:1;
 if(k==='lq'&&st<3&&Math.random()<.75)k=Object.keys(STOCKP)[Math.floor(Math.random()*3)];
 const dur=Math.round((7+Math.random()*5)*60*(lv>=2?1.2:1)),rate=(S.rates||{})[k]||0;
 const need=STOCKP[k]?Math.round((Math.max(100+st*150,(S[k]||0)*.6)+Math.max(0,rate)*dur*.3)*big/10)*10:Math.max(30,Math.round((60+st*90)*(k==='lq'?1:.6)*big/10)*10);
 const rew={cr:Math.round((need*(STOCKP[k]||SELL[k]||3)*(STOCKP[k]?1.8:2.5)*(lv>=2?1.25:1)+120*(st+1))/10)*10};
 if(lv>=3&&Math.random()<.35){const R=[];if(st>=2)R.push({free:'relay'},{free:'split'});const sk=['violet','gold','green'].filter(s=>!skinOwned(s));if(sk.length)R.push({skin:sk[0]});R.push({big:1});
  const r=R[Math.floor(Math.random()*R.length)];if(r.big)rew.cr*=2;else Object.assign(rew,r);rew.rare=1}
 else{const opts=BONUS.filter(([ok,b])=>ok(st)&&!(b==='mi'&&k==='mi')),[,b]=opts[Math.floor(Math.random()*opts.length)];if(b==='mi')rew.mi=40*(st+1);else if(b==='rs')rew.rs=15*(st+1);else rew.free=b}
 return{id:++S.cid,k,need,dur,rew}}
const rewText=rw=>[rw.rare?'<span class="rare">★ Rare</span>':'',rw.cr?`${ic('cr')}${fmt(rw.cr)}`:'',rw.mi?`${ic('mi')}${fmt(rw.mi)}`:'',rw.rs?`${ic('rs')}${fmt(rw.rs)}`:'',rw.free?`${img(rw.free)}1 free ${B[rw.free].n}`:'',rw.skin?`${SKINS[rw.skin][2]} beams`:''].filter(Boolean).join(' ');
const left=c=>Math.max(0,c.end-S.t);
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
// crystals arriving at a Trade Hub go to active contracts for that crystal first; returns what is left to sell
function conDeliver(k,a){for(const c of S.con){if(a<=0)break;if(c.k!==k||c.done)continue;const take=Math.min(a,c.need-c.got);c.got+=take;a-=take;if(c.got>=c.need-1e-6)conDone(c)}return a}
let conQueue=[];
function conDone(c){c.done=true;c.got=c.need;const rw=c.rew;S.cr+=rw.cr||0;S.mi+=rw.mi||0;S.rs+=rw.rs||0;if(rw.free)S.free[rw.free]=(S.free[rw.free]||0)+1;if(rw.skin){S.ms['skin_'+rw.skin]=1;S.skin=rw.skin}S.net.cons++;conQueue.push(c)}
function conDeliverStock(id){const c=S.con.find(q=>q.id===id);if(!c||c.done)return;const amt=Math.floor(Math.min(S[c.k],c.need-c.got));
 if(amt<1){sfx('err');toast(`No ${RN[c.k]} in stock`);return}S[c.k]-=amt;if(c.k==='lq')lunaSync();conDeliver(c.k,amt);sfx('coin');toast(`Delivered <b>${fmt(amt)} ${RN[c.k]}</b>`);renderRes();save()}
function conAccept(id){const o=S.offers.find(q=>q.id===id);if(!o)return;if(S.con.filter(c=>!c.done).length>=CON_MAX){sfx('err');toast(`At most ${CON_MAX} contracts at once`);return}
 S.offers=S.offers.filter(q=>q!==o);S.con.push({...o,got:0,end:S.t+o.dur});sfx('good');toast(`Contract accepted: deliver <b>${fmt(o.need)} ${RN[o.k]}</b> within ${mmss(o.dur)}`);renderBottom();save()}
// once a second: offers appear (a Trade Hub is needed), contracts expire, rewards pop up, milestones are checked
function conTick(){if(!started||!S)return;S.con=S.con.filter(c=>{if(c.done)return false;if(left(c)<=0){toast(`<b>Contract expired</b><br><span style="font-size:12px">${fmt(c.got)} of ${fmt(c.need)} ${RN[c.k]} delivered</span>`);return false}return true});
 if(count('market')){if(!S.nextOffer)S.nextOffer=S.t+15;if(S.offers.length<CON_MAX&&S.t>=S.nextOffer){const o=newOffer();if(o){S.offers.push(o);S.nextOffer=S.t+150;if(typeof offerArrived==='function')offerArrived(o)}}}
 msCheck();
 while(conQueue.length){const c=conQueue.shift();if(typeof conCelebrate==='function')conCelebrate(c);renderRes();renderBuild();renderBottom();save()}
 if(!modalOpen()&&!(typeof tut!=='undefined'&&tut)){
  if(awayPending&&performance.now()>2000){const R=awayPending;awayPending=null;awayReport(R)}}
 // live timers in an open window
 document.querySelectorAll('[data-ctime]').forEach(e=>{const c=S.con.find(q=>q.id===+e.dataset.ctime);if(c)e.textContent=mmss(left(c))});
 document.querySelectorAll('[data-cbar]').forEach(e=>{const c=S.con.find(q=>q.id===+e.dataset.cbar);if(c)e.style.width=(100*c.got/c.need).toFixed(1)+'%'})}
setInterval(conTick,1000);
function conHtml(withOffers){const act=S.con.filter(c=>!c.done);let h='';
 if(act.length)h+=`<div class="sec">Contracts</div><div class="brk">${act.map(c=>`<div class="con"><div class="ct">${ic(c.k)}<b>${fmt(c.need)} ${RN[c.k]}</b><span class="v" data-ctime="${c.id}">${mmss(left(c))}</span></div>
  <div class="cbar"><i data-cbar="${c.id}" style="width:${(100*c.got/c.need).toFixed(1)}%"></i></div><div class="ct"><span class="mut">${fmt(c.got)} / ${fmt(c.need)} · ${rewText(c.rew)}</span><button class="btn" data-cdel="${c.id}">Deliver from stock</button></div></div>`).join('')}</div>`;
 if(withOffers){h+=`<div class="sec">Offers</div>`;h+=S.offers.length?`<div class="brk">${S.offers.map(o=>`<div class="con"><div class="ct">${ic(o.k)}<b>Deliver ${fmt(o.need)} ${RN[o.k]}</b><span class="v">${mmss(o.dur)}</span></div><div class="ct"><span class="mut">${rewText(o.rew)}</span><button class="btn g" data-cacc="${o.id}">Accept</button></div></div>`).join('')}</div>`
  :`<p style="font-size:12.5px;color:#94A3B8">New offers arrive every few minutes${crystalsAvailable().length?'':' once you mine crystals'}.</p>`;
  h+=`<p style="font-size:12px;color:#94A3B8">Beam crystals into a Trade Hub: they count for contracts first, the rest is sold. Minerals, food and oxygen are handed over with "Deliver from stock".</p>`}
 return h}
function conBind(after){document.querySelectorAll('[data-cacc]').forEach(b=>b.onclick=()=>{conAccept(+b.dataset.cacc);after()});
 document.querySelectorAll('[data-cdel]').forEach(b=>b.onclick=()=>{conDeliverStock(+b.dataset.cdel);after()})}
// the Trade Hub window: contracts and offers
const _openTile36=openTile;
openTile=function(i){_openTile36(i);const g=P().grid[i];if(!g||g.t!=='market')return;const mv=$('tMove');if(!mv)return;
 mv.closest('.row2').insertAdjacentHTML('beforebegin',conHtml(true));conBind(()=>openTile(i))};
// a free building from a contract: building it costs nothing (shown on its card)
const _tileClick36=tileClick;
tileClick=function(i){const p=P(),t=sel;if(!t||!S.free[t]||p.grid[i]||moving!==null||layoutMode||beamMode){_tileClick36(i);return}
 const c=costOf(t);for(const k in c)S[k]+=c[k];_tileClick36(i);
 if(p.grid[i]&&p.grid[i].t===t){S.free[t]--;toast(`Free ${B[t].n} used`);renderBuild()}else for(const k in c)S[k]-=c[k]};
window.__SC.tileClick=tileClick;
const _renderBuild36=renderBuild;
renderBuild=function(){_renderBuild36();for(const k in S.free)if(S.free[k]>0){const c=document.querySelector(`.bb[data-t="${k}"] .c`);if(c)c.innerHTML=`<span class="pos">Free ×${S.free[k]}</span>`}};
const _renderBottom36=renderBottom;
renderBottom=function(){_renderBottom36();const n=S&&S.con?S.con.filter(c=>!c.done).length:0;if(S&&S.offerNew)$('bMis').insertAdjacentHTML('beforeend','<span class="badge">!</span>');else if(n)$('bMis').insertAdjacentHTML('beforeend',`<span class="badge">${n}</span>`)};

// ---------- 3. network milestones ----------
const activeBeams=()=>{reindex();return S.beams.filter(b=>!beamProblem(b)).length};
const SKINS={cyan:['56,189,248','186,240,255','Cyan'],violet:['168,85,247','233,213,255','Violet'],gold:['245,158,11','254,240,138','Gold'],green:['74,222,128','220,252,231','Green']};
const NETM=[
 {id:'flow',n:'First flow of 1 crystal/s on one beam',ok:()=>S.beams.some(b=>(b._fl||0)>=1),rew:{cr:300}},
 {id:'b5',n:'5 beams running',ok:()=>activeBeams()>=5,prog:()=>`${activeBeams()} / 5`,rew:{cr:400,mi:40}},
 {id:'sell',n:'Earn 500 credits selling crystals',ok:()=>S.net.sold>=500,prog:()=>`${fmt(S.net.sold)} / 500`,rew:{cr:300}},
 {id:'m1k',n:'Move 1,000 crystals by beam',ok:()=>S.net.moved>=1000,prog:()=>`${fmt(S.net.moved)} / 1,000`,rew:{cr:600,skin:'violet'}},
 {id:'con',n:'Complete a Trade Hub contract',ok:()=>S.net.cons>=1,rew:{cr:500}},
 {id:'clean',n:'A planet with 3+ beams and no overflow for 5 minutes',ok:()=>S.pl.some(p=>(p._clean||0)>=300),prog:()=>{const m=Math.max(0,...S.pl.map(p=>p._clean||0));return`${Math.floor(m/60)} / 5 min`},rew:{cr:800,skin:'gold'}},
 {id:'m10k',n:'Move 10,000 crystals by beam',ok:()=>S.net.moved>=1e4,prog:()=>`${fmt(S.net.moved)} / 10,000`,rew:{boost:.1,skin:'green'}}];
const msRew=r=>[r.cr?`${ic('cr')}${fmt(r.cr)}`:'',r.mi?`${ic('mi')}${fmt(r.mi)}`:'',r.skin?`${SKINS[r.skin][2]} beams`:'',r.boost?`Extractors +${r.boost*100}%`:''].filter(Boolean).join(' · ');
function msCheck(){for(const m of NETM){if(S.ms[m.id]||!m.ok())continue;S.ms[m.id]=1;const r=m.rew;S.cr+=r.cr||0;S.mi+=r.mi||0;if(r.boost)S.netb+=r.boost;if(r.skin)S.skin=r.skin;
 sfx('stage');toast(`<b>Network milestone!</b><br>${m.n}<br><span class="rw">${msRew(r)}</span>`);save()}}
function netHtml(){const done=NETM.filter(m=>S.ms[m.id]).length;
 return`<div class="sec">Network · ${done} / ${NETM.length}</div><div class="brk">${NETM.map(m=>`<div class="${S.ms[m.id]?'msd':''}"><span>${S.ms[m.id]?'✓':'○'}</span><span>${m.n}<br><span class="mut" style="font-size:11.5px">${msRew(m.rew)}${!S.ms[m.id]&&m.prog?' · '+m.prog():''}</span></span></div>`).join('')}</div>
 <div class="row2">${Object.entries(SKINS).filter(([k])=>skinOwned(k)).map(([k,v])=>`<button class="btn${S.skin===k?' g':''}" data-skin="${k}">${v[2]} beams</button>`).join('')}</div>`}
// Goals window: contracts and the network on top
const _mis36=$('bMis').onclick;
$('bMis').onclick=()=>{_mis36();const h2=document.querySelector('#mbox h2');if(!h2)return;h2.insertAdjacentHTML('afterend',conHtml(count('market')>0)+netHtml());S.offerNew=false;renderBottom();
 const rebind=()=>{conBind(()=>$('bMis').onclick());document.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{S.skin=b.dataset.skin;sfx('click');save();$('bMis').onclick()})};rebind()};
window.__SC.auto={offlineRun,newOffer,conAccept,conDeliver,conDeliverStock,conTick,msCheck,NETM,SKINS,get awayPending(){return awayPending},set awayPending(v){awayPending=v}};
