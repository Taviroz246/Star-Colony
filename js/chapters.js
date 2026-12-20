// ================= STAR COLONY 3.5: chapters (Stage 6, part 1) =================
// The colony's story in 5 chapters, a layer over the stages: a chapter ends when its stage is reached (chapter 5 when
// the Warp Gate opens). The planet unlocks follow the chapters (js/data.js): Mars, Europa and Ceres at Settlement, Io
// and Titan at Star City, Venus and Gaia at Metropolis; Proxima b, the ninth world, lies beyond the Warp Gate.
// - The Goals list is reordered into the chapters, with a few new goals, and shown in chapter groups with progress.
// - Reaching a chapter's stage plays the chapter-complete celebration (instead of the stage one) with its numbers and
//   Share; when the game is free again, the next chapter's title card shows its worlds, what is new and its key goals.
// - Menu -> Chapters lists all five; tap a reached chapter to see its card again.
// Saved: S.chap (the last chapter whose card was shown; -1 before the first), S.chs[c] = {t} (when chapter c began),
// S.vhelp (visitors helped: a request delivered or a mini-game medal), S.gv 3 (the goal order below), S.gskip (names
// of goals that a newer goal list put before an older save's place: shown as "skipped", not done; see goalSkipped).
const CHAPTERS=[
 {n:'First Light',w:[0],end:2,intro:'Your lander has touched down on Luna. Find the crystal deposits, mine them and beam the crystals home.',
  sys:'Crystal Extractors, Storage and beams',goals:['Build a Crystal Extractor on a deposit','Build a Storage near your Extractor','Have 3 beams running','Reach the Settlement stage']},
 {n:'Red & Ice',w:[1,2,6],end:3,intro:'Luna is thriving. Reach out to red Mars, icy Europa and the asteroid Ceres, and link it all with beams.',
  sys:'Beam networks, Relay Towers and Splitters, each world\'s own crystal, visitors, exploring the first ring',goals:['Colonize Mars','Colonize Ceres','Colonize Europa','Build a Relay Tower and a Splitter','Build a Merger','Help a visitor','Reach the Star City stage']},
 {n:'Fire & Forge',w:[3,4],end:4,intro:'Volcanic Io and hazy Titan bring heat and fuel. Refine crystals into materials, build parts, and shield your colony from disasters.',
  sys:'Crafting (Refinery, Fabricator, parts), disasters and the Shield Generator',goals:['Explore your first ring','Build a Refinery on Mars and make Alloy','Make 8 Circuits in a Fabricator','Colonize Io','Colonize Titan','Build a Shield Generator','Reach the Metropolis stage']},
 {n:'Living Worlds',w:[7,5],end:5,intro:'Float a city over the acid clouds of Venus, grow green Gaia, and make your worlds help each other.',
  sys:'Orbital Relays, cross-planet bonuses, neighbour bonuses and districts',goals:['Buy a Planet Boost','Colonize Venus','Link two worlds with Orbital Relays','Colonize Gaia','Found a district','Reach the Interplanetary stage']},
 {n:'Beyond',w:[],end:'gate',wl:'All worlds, then Proxima b',intro:'Build the Warp Gate on Luna, stage by stage, fed by supply lines from every world. You can place it and start its first four stages now; the last, Ignition, needs the Galactic Hub. Your first megaproject, the Space Elevator, can start now too. Beyond the Gate waits Proxima b.',
  sys:'The Warp Gate in 5 stages fed by supply lines (beams and Orbital Relays), then Proxima b, megaprojects and endless play',goals:['Place the Warp Gate on Luna','Space Elevator stage 1: Anchor','Warp Gate stage 2: Frame','Warp Gate stage 4: Power core','Reach the Galactic Hub stage','Open the Warp Gate (Ignition)']}];

// ---------- the goal order, by chapter (names from js/engine.js, js/craft.js, js/worlds.js) ----------
const GOAL_OLD=GOALS.map(m=>m[0]);
const GOAL_ADD={
 'Build a Relay Tower and a Splitter':[()=>count('relay')&&count('split'),{cr:600,mi:80}],
 'Help a visitor':[()=>(S.vhelp||0)>=1,{cr:500}],
 'Build a Shield Generator':[()=>count('shield'),{cr:2000}],
 'Found a district':[()=>{let f=0;each(g=>{if(g.dst)f=1});return!!f},{cr:6000,mi:800}],
 // Stage 6b (js/explore.js, js/rare.js, js/beams.js)
 'Build a Merger':[()=>count('merge')>0,{cr:800,mi:100}],
 'Upgrade a beam':[()=>(S.net.btier||0)>=1,{cr:700,mi:80}],
 'Explore your first ring':[()=>!!S.exR1,{cr:3000,mi:400}],
 'Search a wreck':[()=>(S.wrecks||0)>=1,{cr:2500,mi:300}],
 'Buy a Planet Boost':[()=>Array.isArray(S.pb)&&S.pb.some(v=>v>0),{cr:8000,mi:1000}]};
// moved goals get rewards that suit their new place
const GOAL_REW={'Colonize Europa':{cr:1500,mi:200},'Build an Ice Harvester and a Cargo Port on Europa':{cr:1000},'Colonize Io':{cr:4000,mi:500},'Build a Magma Tap and a Cargo Port on Io':{cr:3000},
 'Colonize Titan':{cr:5000,mi:700},'Build a He-3 Extractor and a Cargo Port on Titan':{cr:4000},'Colonize Gaia':{cr:12000,mi:2000},'Build a Spore Garden and a Cargo Port on Gaia':{cr:9000}};
// the goal order of goal-list version 3 (Stage 6 part 2), for moving those saves to the current order
const GOAL_ORDER3=[...GOAL_OLD.slice(0,GOAL_OLD.indexOf('Reach the Settlement stage')+1),
 'Build a Fusion Reactor','Scan Mars','Colonize Mars','Build a Rare Metal Drill on Mars','Build a Cargo Port on Mars','Ship home 40 Rare Metals','Colonize Ceres','Build a Relay Tower and a Splitter',
 'Colonize Europa','Build an Ice Harvester and a Cargo Port on Europa','Help a visitor','Build a Nano Factory','Reach 70% happiness','Reach the Star City stage',
 'Build a Refinery on Mars and make Alloy','Build a Refinery on Luna and make Glass','Make 8 Circuits in a Fabricator','Build an Arcology','Colonize Io','Build a Magma Tap and a Cargo Port on Io',
 'Build a Shield Generator','Build a Spaceport','Colonize Titan','Build a He-3 Extractor and a Cargo Port on Titan','Build a Star Academy','Build an Asteroid Harvester','Reach the Metropolis stage',
 'Build a Sky Spire','Colonize Venus','Link two worlds with Orbital Relays','Colonize Gaia','Build a Spore Garden and a Cargo Port on Gaia','Found a district','Build a Galactic Exchange','Build a Quantum Institute','Reach the Interplanetary stage',
 'Build an Orbital Ring','Build an Antimatter Plant','Place the Warp Gate on Luna','Warp Gate stage 1: Foundation','Build the Dyson Ring','Warp Gate stage 2: Frame',
 'Upgrade 15 buildings to level 3','Warp Gate stage 3: Coolant loop','Warp Gate stage 4: Power core','Reach the Galactic Hub stage','Open the Warp Gate (Ignition)',
 'Colonize Proxima b'];
const GOAL_ORDER4=[...GOAL_OLD.slice(0,GOAL_OLD.indexOf('Reach the Settlement stage')+1),
 'Build a Fusion Reactor','Scan Mars','Colonize Mars','Build a Rare Metal Drill on Mars','Build a Cargo Port on Mars','Ship home 40 Rare Metals','Colonize Ceres','Build a Relay Tower and a Splitter',
 'Colonize Europa','Build an Ice Harvester and a Cargo Port on Europa','Help a visitor','Build a Nano Factory','Reach 70% happiness','Reach the Star City stage',
 'Build a Refinery on Mars and make Alloy','Build a Refinery on Luna and make Glass','Make 8 Circuits in a Fabricator','Build an Arcology','Colonize Io','Build a Magma Tap and a Cargo Port on Io',
 'Build a Shield Generator','Build a Spaceport','Colonize Titan','Build a He-3 Extractor and a Cargo Port on Titan','Build a Star Academy','Build an Asteroid Harvester','Reach the Metropolis stage',
 'Build a Sky Spire','Colonize Venus','Link two worlds with Orbital Relays','Colonize Gaia','Build a Spore Garden and a Cargo Port on Gaia','Found a district','Build a Galactic Exchange','Build a Quantum Institute','Reach the Interplanetary stage',
 'Build an Orbital Ring','Build an Antimatter Plant','Place the Warp Gate on Luna','Warp Gate stage 1: Foundation','Space Elevator stage 1: Anchor','Warp Gate stage 2: Frame',
 'Upgrade 15 buildings to level 3','Warp Gate stage 3: Coolant loop','Warp Gate stage 4: Power core','Reach the Galactic Hub stage','Open the Warp Gate (Ignition)',
 // after the Gate (no chapter): the ninth world, then Star Ranks and megaprojects (js/mega.js)
 'Colonize Proxima b','Dyson Swarm stage 1: Collector works','Galactic Beacon stage 1: Mast','Starlight Array stage 1: Lens','Complete a megaproject'];
// version 5 (Stage 6b): the Merger and beam tiers in chapter 2 (Settlement), exploring and wrecks in chapter 3 (Star City:
// the first ring opens), a planet boost at the start of chapter 4 (by then the first rings have given enough)
const GOAL_ORDER=GOAL_ORDER4.flatMap(n=>n==='Build a Relay Tower and a Splitter'?[n,'Build a Merger','Upgrade a beam']:n==='Reach the Star City stage'?[n,'Explore your first ring','Search a wreck']:n==='Reach the Metropolis stage'?[n,'Buy a Planet Boost']:[n]);
const GOAL_DROP=['Build the Dyson Ring'],GOAL_V=5,G6B=['Build a Merger','Upgrade a beam','Explore your first ring','Search a wreck','Buy a Planet Boost'];   // dropped goals (the Dyson Ring became the Dyson Swarm megaproject); goal-list version

{const by=Object.fromEntries(GOALS.map(m=>[m[0],m])),miss=GOAL_OLD.filter(n=>!GOAL_ORDER.includes(n)&&!GOAL_DROP.includes(n));
 if(miss.length)console.warn('chapters: goals not placed',miss);
 const L=[...GOAL_ORDER,...miss].map(n=>by[n]||(GOAL_ADD[n]&&[n,...GOAL_ADD[n]])).filter(Boolean);for(const m of L)if(GOAL_REW[m[0]])m[2]=GOAL_REW[m[0]];
 GOALS.length=0;GOALS.push(...L)}
const goalAt=n=>GOALS.findIndex(m=>m[0]===n);
// a save's place in an older goal list -> the same goal now (a dropped goal: the next one that still exists)
const goalMap=(list,i)=>{for(let j=i;j<list.length;j++){const a=goalAt(list[j]);if(a>=0)return a}return i>=list.length&&list.length?goalAt(list[list.length-1])+1:GOALS.length};
// the goals of chapter c: from just after the previous chapter's stage goal to its own (the last chapter: to the end)
function chRange(c){const endOf=k=>{const e=CHAPTERS[k].end;return e==='gate'?goalAt('Open the Warp Gate (Ignition)'):goalAt(`Reach the ${STAGES[e].n} stage`)};return[c?endOf(c-1)+1:0,endOf(c)]}
const chDone=c=>CHAPTERS[c].end==='gate'?!!S.won:S.stage>=CHAPTERS[c].end;
const chNow=()=>{let c=0;while(c<CHAPTERS.length-1&&chDone(c))c++;return c};
const chWorlds=c=>CHAPTERS[c].wl||CHAPTERS[c].w.map(i=>PLANETS[i].n).join(', ');

// ---------- save fields ----------
function chap35(s,had,sk){if(s.vhelp===undefined)s.vhelp=0;if(!Array.isArray(s.chs))s.chs=[];
 // goals that the newer list puts before the save's place were never done there: remember them as skipped
 let mv=false;const skip=old=>{mv=true;const o=new Set(old);s.gskip=[...new Set([...(s.gskip||[]),...GOALS.slice(0,s.mis).map(m=>m[0]).filter(n=>!o.has(n))])]};
 if((s.gv||0)<3){const done=GOAL_OLD.slice(0,s.mis);s.mis=GOAL_OLD[s.mis]===undefined?GOALS.length:goalMap(GOAL_OLD,s.mis);s.gv=GOAL_V;skip(done)}
 if(s.gv===3){const done=GOAL_ORDER3.slice(0,s.mis);s.mis=goalMap(GOAL_ORDER3,s.mis);s.gv=GOAL_V;skip(done)}   // goalMap gives today's place directly
 if(s.gv===4){const done=GOAL_ORDER4.slice(0,s.mis);s.mis=goalMap(GOAL_ORDER4,s.mis);s.gv=GOAL_V;skip(done)}
 // saves already moved to list 5 before skips were recorded (Stage 6b preview saves): the 6b goals before their place
 // that still aren't done count as skipped (once)
 if(!mv&&(sk===false||!Array.isArray(s.gskip))){const S0=S;S=s;try{s.gskip=G6B.filter(n=>{const i=goalAt(n);return i>=0&&i<s.mis&&!GOALS[i][1]()})}catch(e){s.gskip=[]}S=S0}
 // saves from before chapters: show the current chapter's card once (no celebration for what is already done)
 if(!had||s.chap===undefined){const S0=S;S=s;const c=chNow();S=S0;s.chap=c-1;s.chs[c]=s.chs[c]||{t:s.t}}return s}
const _newState60=newState;newState=function(){const s=_newState60();s.gv=GOAL_V;s.chap=-1;s.chs=[{t:0}];s.vhelp=0;s.gskip=[];return s};
// a goal before the current one that was skipped by a goal-list change and still isn't done (done later: it shows ✓)
const goalSkipped=i=>i<S.mis&&Array.isArray(S.gskip)&&S.gskip.includes(GOALS[i][0])&&(()=>{try{return!GOALS[i][1]()}catch(e){return true}})();
const SKIP_TIP='Skipped: this goal came with an update, after your colony had passed this point';
// sk: the save had its skipped goals worked out (upgradeSave fills missing fields from newState, so ask before it runs)
const _upgradeSave60=upgradeSave;upgradeSave=function(s){const had=!!s&&s.chap!==undefined,g0=s&&s.gv,sk=!!s&&Array.isArray(s.gskip),r=_upgradeSave60(s);if(r&&g0===undefined&&!r.gv)r.gv=0;return r&&chap35(r,had,sk)};
chap35(S,S.chap!==undefined&&S.t>0);if(S.t<1&&S.chap===undefined)S.chap=-1;

// ---------- visitors helped (a "Help a visitor" goal) ----------
const _reqDone60=reqDone;reqDone=function(q){S.vhelp=(S.vhelp||0)+1;return _reqDone60(q)};
const _mgEnd60=mgEnd;mgEnd=function(q){if(MG&&MG.state==='done'&&MG.tier>0&&!MG._helped){MG._helped=1;S.vhelp=(S.vhelp||0)+1}return _mgEnd60(q)};

// ---------- chapter complete: the celebration ----------
const _celebrateStage60=celebrateStage;
celebrateStage=function(k){const c=CHAPTERS.findIndex(h=>h.end===k);if(c<0)return _celebrateStage60(k);chComplete(c,k)};
function chStats(c){const s0=S.chs[c],dt=Math.max(0,S.t-(s0?s0.t:0));let n=0;each(()=>n++);
 return[[ic('goal'),`${dur(dt)} in this chapter`],[ic('pop'),`${fmt(S.pop)} colonists`],[img('hab'),`${n} buildings`],[ic('scan'),`${S.beams.length} beams running`],[ic('rocket'),`${colonized()} world${colonized()>1?'s':''} colonized`]]}
function chComplete(c,k){const h=CHAPTERS[c],bs=k!=null?Object.keys(B).filter(t=>B[t].st===k):[],ps=k!=null?PLANETS.filter(p=>p.st===k&&p.cost):[];
 const cards=chStats(c).map(([i,t])=>`<div class="ccard">${i}<span>${t}</span></div>`).join('')+(k!=null?`<div class="ccard"><span>${ic('star')}</span><span>${STAGES[k].n} reached</span></div>`:'')
  +bs.map(t=>`<div class="ccard">${img(t)}<span>${B[t].n}</span></div>`).join('')+ps.map(p=>`<div class="ccard"><span class="cdot" style="background:${p.col}"></span><span>${p.n} can be colonized</span></div>`).join('');
 celebOpen({kind:'stage',title:h.n.replace('&','and').toUpperCase(),sub:`Chapter ${c+1} of ${CHAPTERS.length} complete${bs.length||ps.length?' · new:':''}`,cards,col:'#fde047',glow:'#ffffff',share:`Chapter ${c+1}: ${h.n} complete`});
 const el=document.querySelector('#celeb .cbox');if(el)el.classList.add('chap')}

// ---------- chapter begins: the title card ----------
function chCard(c,again){const h=CHAPTERS[c],[a,b]=chRange(c),ks=h.goals.map(n=>[n,goalAt(n)]).filter(([,i])=>i>=0);
 modal(`<h2>${ic('star')}<span>Chapter ${c+1} · ${h.n}<br><span style="font-size:12px;color:#94A3B8;font-weight:600">${chWorlds(c)}</span></span></h2>
 <p>${h.intro}</p><div class="sec">New in this chapter</div><p style="font-size:13px">${h.sys}</p>
 <div class="sec">Key goals · ${Math.max(0,Math.min(S.mis,b+1)-a)} of ${b-a+1} chapter goals done</div><div class="brk chg">${ks.map(([n,i])=>goalSkipped(i)?`<div class="skip" title="${SKIP_TIP}"><span class="k">–</span><span>${n} <span class="skt">skipped</span></span></div>`:`<div><span class="k">${i<S.mis?'✓':'·'}</span><span>${n}</span></div>`).join('')}</div>
 <div class="row2"><button class="btn g" data-close>${again?'Close':'Let\'s go!'}</button></div>`);
 if(!again){S.chap=c;S.chs[c]=S.chs[c]||{t:S.t};save()}}
const chFree=()=>started&&!celeb&&!MG&&$('modal').style.display!=='flex'&&!(window.__SC.v35&&window.__SC.v35.tut)&&!window.__SC.auto.awayPending&&!document.getElementById('intro');
setInterval(()=>{if(!S||window.__SC.chQuiet||!chFree())return;   // chQuiet: test hook (dev/tests/s2lib.mjs)
const c=chNow();if(c>S.chap)chCard(c)},1000);

// ---------- Goals: chapter groups with progress ----------
const _mis60=$('bMis').onclick;
$('bMis').onclick=()=>{_mis60();const L=[...document.querySelectorAll('#mbox .ml')];if(L.length!==GOALS.length)return;
 L.forEach((el,i)=>{if(!goalSkipped(i))return;el.classList.remove('done');el.classList.add('skip');el.title=SKIP_TIP;const k=el.querySelector('.k');if(k)k.textContent='–';
  const n=el.querySelector('span:last-child');if(n)n.insertAdjacentHTML('afterbegin','<span class="skt">skipped</span> ')});
 CHAPTERS.forEach((h,c)=>{const[a,b]=chRange(c),d=Math.max(0,Math.min(S.mis,b+1)-a),n=b-a+1,st=d>=n?'done':c===chNow()?'cur':'';
  if(c===CHAPTERS.length-1&&L[b+1])L[b+1].insertAdjacentHTML('beforebegin',`<div class="chhd${S.won?' cur':''}"><span><b>After the Gate</b><span class="rw">Proxima b, Star Ranks and megaprojects</span></span></div>`);
  L[a].insertAdjacentHTML('beforebegin',`<div class="chhd ${st}"><span><b>Chapter ${c+1} · ${h.n}</b><span class="rw">${chWorlds(c)}</span></span><span class="v">${d}/${n}</span><div class="chbar"><i style="width:${Math.round(100*d/n)}%"></i></div></div>`)})};

// ---------- Menu -> Chapters ----------
function chaptersPage(){const now=chNow();
 modal(`<h2>${ic('star')} Chapters</h2>`+CHAPTERS.map((h,c)=>{const[a,b]=chRange(c),d=Math.max(0,Math.min(S.mis,b+1)-a),n=b-a+1,done=chDone(c),open=c<=now;
  return`<div class="chrow ${done?'done':c===now?'cur':'lock'}" ${open?`data-chap="${c}"`:''}><span class="k">${done?'✓':c+1}</span><span><b>${open?h.n:'???'}</b><br><span class="rw">${open?chWorlds(c):`Reach ${c===CHAPTERS.length-1?'the Interplanetary stage':STAGES[CHAPTERS[c-1].end].n} to begin`}</span>
  ${open&&!done?`<div class="chbar"><i style="width:${Math.round(100*d/n)}%"></i></div>`:''}</span><span class="v">${open?`${d}/${n}`:''}</span></div>`}).join('')+'<div class="row2"><button class="btn" data-close>Close</button></div>');
 document.querySelectorAll('[data-chap]').forEach(r=>r.onclick=()=>chCard(+r.dataset.chap,true))}
const _menu60=$('bMenu').onclick;
$('bMenu').onclick=()=>{_menu60();const g=$('mGuide');if(!g)return;g.closest('.row2').insertAdjacentHTML('afterend',`<div class="row2"><button class="btn" id="mChap">${ic('star')}Chapters</button></div>`);$('mChap').onclick=chaptersPage};

// ---------- guide ----------
TUTS.chapters={n:'Chapters',when:()=>S.chap>=0&&S.mis>=2&&!sel&&moving===null&&chFree(),steps:[
 {text:'Your colony\'s story comes in <b>5 chapters</b>. <b>Goals</b> shows them in groups with progress, and Menu → <b>Chapters</b> lists them all.',at:()=>$('bMis'),btn:'Got it'}]};

window.__SC.ch={goalSkipped,G6B,GOAL_OLD,GOAL_ORDER3,goalMap,CHAPTERS,chNow,chDone,chRange,chCard,chComplete,chaptersPage,goalAt,GOAL_ORDER};
