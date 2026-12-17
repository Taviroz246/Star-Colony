// ================= Star Colony balance bot: the brain (dev only, never loaded by the game) =================
// Injected into the real game page by dev/tests/balance.mjs. It plays a fresh colony with the game's own code: it
// builds through tileClick (the same costs and rules as a tap), upgrades, expands, scans and colonizes through the
// same windows, links beams with the game's beam rules, and the simulation runs the real tick() 10 times a second.
// It only decides like a player would; it never edits resources, except what the game itself would give for an
// action it can't press here (exploring a ring by walking: the mist and finds are cleared after the time a test
// player needs; a mini-game: a medal reward after the time a round takes).
//
// Profiles:
//   active  looks every 5 s, up to 2 actions; keeps happiness up; upgrades; plays every mini-game (silver medal)
//   casual  looks every 20 s, 1 action; reacts to happiness only below 40; declines mini-games; plays in sessions
//           (40 min on, then 3 h away: the game's own "While you were away" catch-up, which counts up to 2 h)
// Everything is game time (S.t) at 1x speed. Play time = time with the game open.
(()=>{
const BOT={dt:.1,perf:{tick:0,look:0,other:0}};const now=()=>performance.now();let P0,nextLook=0,play=0,sessT=0,busyUntil=0,log=[],ms=[],snaps=[],stuck={},lastSnap=-1e9;
const PROF={
 active:{look:8,acts:1,hap:60,upg:true,games:true,beamUp:true,sess:0,away:0,react:1},
 casual:{look:20,acts:1,hap:40,upg:false,games:false,beamUp:false,sess:2400,away:10800,react:.6}};
const say=m=>{log.push(`${(S.t/3600).toFixed(2)}h ${m}`);if(log.length>4000)log.shift()};
const col=()=>S.pl.map((p,i)=>i).filter(i=>S.pl[i].col);
// ---------- the map ----------
const nb8=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
function free(pi,i,dep){const p=S.pl[pi],[x,y]=tileXY(i);if(x>=p.size||y>=p.size||x<0||y<0)return false;if(p.grid[i])return false;
 if(p.core!==undefined&&!isOpen(pi,i))return false;if(pi!==7&&isVent(pi,i))return false;if(bigReserved(pi,i)!==null)return false;
 const d=isDepo(pi,x,y);return dep?d:!d}
// tiles next to a deposit are kept for its Storage while there are others
const nearDep=(pi,i)=>{const[x,y]=tileXY(i);return nb8.some(([a,b])=>isDepo(pi,x+a,y+b))};
function spot(pi,opt={}){const p=S.pl[pi],n=p.size,c=n/2;let best=null,bd=1e9;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*MW+x;if(!free(pi,i,opt.dep))continue;if(pi===8&&opt.t==='farm'&&proxDay(i))continue;
  let d=opt.near!==undefined?tdist(i,opt.near):Math.hypot(x+.5-c,y+.5-c);if(!opt.dep&&opt.near===undefined&&nearDep(pi,i))d+=50;if(pi===7&&!S.pl[7].plat[i])d+=3;
  if(opt.max!==undefined&&opt.near!==undefined&&tdist(i,opt.near)>opt.max)continue;if(d<bd){bd=d;best=i}}return best}
const freeN=pi=>{const p=S.pl[pi];let n=0;for(let y=0;y<p.size;y++)for(let x=0;x<p.size;x++){const i=y*MW+x;if(free(pi,i,false)&&(pi!==7||S.pl[7].plat[i]))n++}return n};
// ---------- actions (each one a player's tap or two) ----------
let acts=0,keep=0;const did=m=>{acts++;say(m)};
const spare=c=>canPay(c)&&S.cr-(c.cr||0)>=keep;          // growth may spend only what is not being saved up
const saveUp=cr=>{keep=Math.max(keep,cr||0)};
function canBuild(t,pi){const d=B[t];if(!d||!S.pl[pi].col||d.st>S.stage)return false;if(d.pl&&d.pl!==PLANETS[pi].id)return false;if(d.noLuna&&pi===0)return false;
 if(d.wonder&&count(t))return false;if(t==='market'&&countOn(pi,'market'))return false;return true}
const afford=(t,pi)=>{const c=costOf(t,pi);if(pi===7&&t!=='plat')c.cr=(c.cr||0)+PLAT_COST();return canPay(c)};
function build(t,pi,opt={}){if(!canBuild(t,pi)||!afford(t,pi))return null;const i=opt.at!==undefined?opt.at:spot(pi,{dep:!!B[t].dep,near:opt.near,max:opt.max,t});if(i===null||i===undefined)return null;
 const c0=S.cur;S.cur=pi;if(pi===7&&!S.pl[7].plat[i])platLay([i]);sel=t;moving=null;tileClick(i);sel=null;S.cur=c0;closeModal();
 const g=S.pl[pi].grid[i];if(!g||g.t!==t)return null;reindex();did(`build ${B[t].n} on ${PLANETS[pi].n}`);return i}
function link(pi,a,b){reindex();const A={g:S.pl[pi].grid[a],pi,i:a},E={g:S.pl[pi].grid[b],pi,i:b};if(!A.g||!E.g)return false;
 if(outsOf(A.g.id).length>=linkCap(A.g))return false;if(beamOk(A,E,true)!==true)return false;S.beams.push({f:A.g.id,t:E.g.id});checkProgress();did(`beam ${B[A.g.t].n} -> ${B[E.g.t].n} on ${PLANETS[pi].n}`);return true}
// while the Warp Gate or a megaproject stage still needs Lunar Quartz, upgrades that cost quartz wait (it goes to the structure)
function lqHeld(){const n=(S.gate&&S.gate.on&&GATE_STAGES[S.gate.stage]?Math.max(0,(GATE_STAGES[S.gate.stage].need.lq||0)-(S.gate.got.lq||0)):0)+Object.keys(S.mp||{}).reduce((a,t)=>a+(typeof megaNeed==='function'?megaNeed(t,'lq'):0),0);return n>0}
function upgrade(pi,i){const g=S.pl[pi].grid[i],d=B[g.t];if(d.wonder||g.l>=3||g.dmg||g.ruin)return false;const uc=upCost(d,g.l);if(!canPay(uc))return false;if(uc.lq&&!MINING.has(g.t)&&lqHeld())return false;pay(uc);if(uc.lq)lunaSync();g.l++;checkProgress();did(`upgrade ${d.n} to ${g.l} on ${PLANETS[pi].n}`);return true}
function expand(pi){const p=S.pl[pi],e=EXP.find(x=>x.size>(p.core!==undefined?p.core:p.size));if(!e||S.stage<e.st)return false;const cost=Math.round(e.cr*PLANETS[pi].fac);if(S.cr<cost){saveUp(cost);return false}
 S.cr-=cost;if(p.core!==undefined)p.core=e.size;else expandEven(pi,e.size);checkProgress();did(`expand ${PLANETS[pi].n} to ${e.size}`);return true}
const expCost=pi=>{const p=S.pl[pi],e=EXP.find(x=>x.size>(p.core!==undefined?p.core:p.size));return!e||S.stage<e.st?null:Math.round(e.cr*PLANETS[pi].fac)};
function scan(pi){const st=S.pl[pi],p=PLANETS[pi];if(st.scan||S.stage<p.st)return false;const c=Math.round(40*p.fac*p.fac);if(S.rs<c+50)return false;S.cur=pi;showColonize(pi);const b=$('cS');if(b)b.onclick();closeModal();S.cur=0;if(st.scan){did(`scan ${p.n}: ${st.scan}`);return true}return false}
function colonize(pi){const st=S.pl[pi],p=PLANETS[pi];if(st.col||S.stage<p.st)return false;const pc=typeof shipCost==='function'?shipCost(p):p.cost;if(!canPay(pc)){saveUp(pc.cr);return false}
 S.cur=pi;showColonize(pi);$('cY').onclick();closeModal();S.cur=0;if(st.col){did(`colonize ${p.n}`);return true}return false}
const shipC=pi=>typeof shipCost==='function'?shipCost(PLANETS[pi]):PLANETS[pi].cost;
// a crystal chain: a miner on a free deposit, a Storage next to it, a beam (and a Cargo Port off Luna)
function minerFor(pi){const adv=Object.keys(B).find(t=>B[t].dep&&B[t].pl===PLANETS[pi].id);return adv&&canBuild(adv,pi)&&afford(adv,pi)&&S.cr>costOf(adv,pi).cr*1.5?adv:'ext'}
function chain(pi,to){const d=spot(pi,{dep:true});if(d===null)return false;const t=minerFor(pi);
 if(!afford(t,pi)||!afford(to||'store',pi))return false;const m=build(t,pi,{at:d});if(m===null)return false;
 const s=build(to||'store',pi,{near:m,max:3.9});if(s===null)return true;link(pi,m,s);return true}
// ---------- what the colony has ----------
const blds=(pi,t)=>{const L=[];S.pl[pi].grid.forEach((g,i)=>{if(g&&(!t||g.t===t))L.push(i)});return L};
const linked=(pi,i)=>{reindex();const g=S.pl[pi].grid[i];return S.beams.some(b=>b.f===g.id||b.t===g.id)};
// a Storage with a free beam slot (its outs < level), for a new consumer
function storeWithSlot(pi){reindex();for(const i of blds(pi,'store')){const g=S.pl[pi].grid[i];if(outsOf(g.id).length<linkCap(g)&&S.beams.some(b=>b.t===g.id))return i}return null}
// connect a consumer (Refinery, Orbital Relay, Gate, megaproject) to a crystal source on that planet: a Storage with a
// free slot in range, or a new chain built next to it
function feed(pi,i,need){reindex();const g=S.pl[pi].grid[i];if(S.beams.some(b=>b.t===g.id))return true;
 for(const j of blds(pi,'store')){const s=S.pl[pi].grid[j];if(outsOf(s.id).length<linkCap(s)&&tdist(i,j)<=4&&S.beams.some(b=>b.t===s.id)&&link(pi,j,i))return true}
 for(const j of blds(pi,'store')){const s=S.pl[pi].grid[j];if(tdist(i,j)<=4&&S.beams.some(b=>b.t===s.id)&&s.l<3&&upgrade(pi,j)&&link(pi,j,i))return true}
 // a new chain: a miner on a free deposit and a Storage next to it that reaches this building
 const d=spot(pi,{dep:true});if(d===null||!afford('ext',pi)||!afford('store',pi))return false;
 let s=null;for(let r=1;r<=3&&s===null;r++){const c=spot(pi,{near:d,max:r+.5});if(c!==null&&tdist(c,i)<=4)s=c}
 if(s===null){if(tdist(d,i)<=4){const m=build(minerFor(pi),pi,{at:d});if(m!==null)return link(pi,m,i)}return false}
 const m=build(minerFor(pi),pi,{at:d});if(m===null)return false;const st=build('store',pi,{at:s});if(st===null)return false;link(pi,m,st);return link(pi,st,i)}
// ---------- needs ----------
function wants(){const c=calc(),R=S.rates||{},nm=needMul(),L=[];const pop=S.pop,cap=c.cap,grow=Math.max(pop*1.15,Math.min(cap,pop+50));
 const fo=R.fo||0,ox=R.ox||0,marg=Math.max(1,pop*.01);
 if(fo<marg||S.fo<40)L.push(['food',1]);if(ox<marg||S.ox<40)L.push(['oxy',1]);
 if(c.enP<c.enC*1.08+2)L.push(['power',1]);
 if((R.mi||0)<Math.max(1,S.stage*3)||S.mi<60*(S.stage+1))L.push(['minerals',1]);
 if(c.jobs<pop*.95)L.push(['jobs',.8]);
 if(cap<grow||pop>cap*.85)L.push(['house',.9]);
 return{c,L}}
const powerT=pi=>{if(pi===3&&canBuild('magx',3))return null;return canBuild('anti',pi)&&S.he>200?'anti':canBuild('reactor',pi)&&S.cr>1500?'reactor':'solar'};
// where generic buildings go: Luna until full, then the colonized world with the most room (never Venus or Proxima b)
function homeFor(t,res=3){const L=col().filter(pi=>pi!==7&&pi!==8&&canBuild(t,pi)&&!(t==='farm'&&pi===1)&&!(t==='solar'&&(pi===2||pi===4)));
 if(L.includes(0)&&freeN(0)>res)return 0;let best=null,bn=res;for(const pi of L){if(!pi)continue;const n=freeN(pi);if(n>bn){bn=n;best=pi}}return best}
// a new world when every map is full and can't grow yet
function colonizeNext(){const pi=PLANETS.map((p,i)=>i).filter(i=>!S.pl[i].col&&S.stage>=PLANETS[i].st&&i!==8&&i!==7).sort((a,b)=>shipC(a).cr-shipC(b).cr)[0];if(pi===undefined)return false;if(!S.pl[pi].scan)scan(pi);return colonize(pi)}
// the last way to make room for something a goal needs: demolish the cheapest small building there (+50% back)
function demolishOne(pi){let best=null,bv=1e9;for(const i of blds(pi)){const g=S.pl[pi].grid[i];if(!['stall','solar','hab','park','mine'].includes(g.t))continue;const v=(B[g.t].cost.cr||0)*LM[g.l];if(v<bv){bv=v;best=i}}
 if(best===null)return false;const g=S.pl[pi].grid[best],d=B[g.t];for(const k in d.cost)if(k==='cr'||k==='mi')S[k]+=d.cost[k]*.5;S.pl[pi].grid[best]=null;did(`demolish ${d.n} on ${PLANETS[pi].n}`);return true}
// more room: expand the world where it is cheapest (not Venus or Proxima b)
// a beam from a Storage into a Research Lab (feeding, +25%): a beam a full Luna still has room for
function feedLab(){reindex();const L=blds(0,'lab').filter(j=>!S.beams.some(b=>b.t===S.pl[0].grid[j].id));for(const j of L)if(feed(0,j))return true;return false}
function room(){const L=col().filter(pi=>pi!==7&&pi!==8&&expCost(pi)!==null).sort((a,b)=>expCost(a)-expCost(b));if(!L.length){stuck.room=(stuck.room||0)+1;return colonizeNext()}return expand(L[0])}
function put(t,res=3){let pi=homeFor(t,res);if(pi===null&&(room()||colonizeNext()))pi=homeFor(t,res);
 if(pi===null&&res===0&&canBuild(t,0)&&afford(t,0)&&demolishOne(0))pi=homeFor(t,0);if(pi===null)return null;return build(t,pi)}
const put0=t=>put(t,0);
// food, oxygen, power, homes, jobs: upgrade an existing one when that is cheaper per unit, else build
function grow(kind,crit){const T={food:['terra','farm'],oxy:['terra','oxy'],house:['ring','spire','arc','hab'],power:['anti','reactor','solar'],jobs:['gex','qins','uni','port','med','factory','market','stall'],minerals:['quant','harv','drill','mine']}[kind].filter(t=>B[t]&&!(t==='factory'&&(S.rates.mi||0)<5)&&!(kind==='jobs'&&B[t].hap<0&&S.hap<P0.hap));   // a player who watches happiness skips the gloomy job buildings
 const per={terra:35,farm:3,oxy:3,ring:600,spire:200,arc:60,hab:10,anti:250,reactor:25,solar:5,gex:14,qins:12,uni:8,med:3,port:10,factory:6,market:3,stall:2,quant:60,harv:15,drill:4,mine:1.2};
 // best value: units per credit (parts count as 100 credits each, rare crystals as 20)
 const val=c=>Object.entries(c).reduce((a,[k,v])=>a+v*(k==='cr'?1:k==='mi'?2:['circ','hull','cryo'].includes(k)?150:20),0);
 const tile=pi=>freeN(pi)<10?300*(S.stage+1):20;
 // with credits to spare (cost under 2% of them) a player picks by what one tap gives, not by price
 const W=want().parts,gp=goalParts(),okParts=c=>['circ','hull','cryo'].every(k=>!c[k]||S[k]-c[k]>=(W[k]||0)+(gp[k]||0));
 const V=(u,c,pi)=>!['circ','hull','cryo'].some(k=>c[k])&&val(c)<S.cr*.02?1e6+u-(pi!==undefined&&freeN(pi)<10?u*.5:0):u/(val(c)+(pi!==undefined?tile(pi):0));
 const cand=[];for(const t of T){const pi=homeFor(t);if(pi===null)continue;if(t==='anti'&&S.he<300)continue;if(t==='solar'&&S.stage>=3)continue;cand.push({t,pi,v:V(per[t],costOf(t,pi),pi),c:costOf(t,pi)})}
 if(P0.upg||homeFor(T[T.length-1])===null)for(const pi of col())for(const i of blds(pi)){const g=S.pl[pi].grid[i];if(!T.includes(g.t)||g.l>=3||g.dmg||g.ruin)continue;const uc=upCost(B[g.t],g.l);cand.push({up:[pi,i],v:V(per[g.t]*(LM[g.l+1]-LM[g.l]),uc),c:uc})}
 cand.sort((a,b)=>b.v-a.v);for(const k of cand.filter(k=>okParts(k.c)).slice(0,8)){if(!(crit?canPay(k.c):spare(k.c)))continue;if(k.up?upgrade(...k.up):build(k.t,k.pi)!==null)return true}
 if(!cand.length)return room();// no room: expand; nothing affordable: wait (saving), but count it
 stuck[kind]=(stuck[kind]||0)+1;return false}
// ---------- the current goal ----------
const GDO={
 'Build an O2 Generator and a Hydro Farm':()=>(count('oxy')||put('oxy'),count('farm')||put('farm')),
 'Build a Crystal Extractor on a deposit':()=>chain(0),'Build a Storage near your Extractor':()=>chain(0),'Link your first beam':()=>chain(0),
 'Have 3 Habitat Pods':()=>put0('hab'),'Build an Asteroid Mine':()=>put0('mine'),'Build a Research Lab':()=>put0('lab'),'Build a Core Drill':()=>put0('drill'),
 'Expand Luna to 8×8':()=>expand(0),'Build a Bio Dome Park':()=>put0('park'),'Upgrade any building to level 2':()=>{for(const t of['farm','oxy','hab','solar']){const i=blds(0,t)[0];if(i!==undefined&&upgrade(0,i))return true}},
 'Have 3 beams running':()=>chain(0)||feedLab()||chain(col().find(pi=>pi&&spot(pi,{dep:true})!==null)??0),
 'Build a Fusion Reactor':()=>put0('reactor'),'Scan Mars':()=>scan(1),'Colonize Mars':()=>colonize(1),'Build a Rare Metal Drill on Mars':()=>chainAdv(1),
 'Build a Cargo Port on Mars':()=>build('cargo',1),'Build a Nano Factory':()=>put0('factory'),'Reach 70% happiness':()=>hapUp(true),
 'Colonize Ceres':()=>colonize(6),'Colonize Europa':()=>colonize(2),'Build an Ice Harvester and a Cargo Port on Europa':()=>chainAdv(2)||build('cargo',2),
 'Build a Relay Tower and a Splitter':()=>count('relay')?put0('split'):put0('relay'),'Build a Merger':()=>merger(),'Upgrade a beam':()=>beamUpOne(),
 'Help a visitor':()=>false,'Explore your first ring':()=>explore(),'Search a wreck':()=>explore(),
 'Build a Refinery on Mars and make Alloy':()=>refinery(1),'Build a Refinery on Luna and make Glass':()=>refinery(0),'Make 8 Circuits in a Fabricator':()=>fab('circ'),
 'Build an Arcology':()=>put0('arc'),'Colonize Io':()=>colonize(3),'Build a Magma Tap and a Cargo Port on Io':()=>chainAdv(3)||build('cargo',3),
 'Build a Shield Generator':()=>put0('shield'),'Build a Spaceport':()=>put0('port'),'Colonize Titan':()=>colonize(4),'Build a He-3 Extractor and a Cargo Port on Titan':()=>chainAdv(4)||build('cargo',4),
 'Build a Star Academy':()=>put0('uni'),'Build an Asteroid Harvester':()=>put0('harv'),'Buy a Planet Boost':()=>boost()||explore()||col().some(pi=>pi!==7&&pi!==8&&spot(pi,{dep:true})!==null&&chain(pi)),'Build a Sky Spire':()=>put0('spire'),
 'Colonize Venus':()=>colonize(7),'Link two worlds with Orbital Relays':()=>orbLink(),'Colonize Gaia':()=>colonize(5),'Build a Spore Garden and a Cargo Port on Gaia':()=>chainAdv(5)||build('cargo',5),
 'Found a district':()=>district(),'Build a Galactic Exchange':()=>put0('gex'),'Build a Quantum Institute':()=>put0('qins'),'Build an Orbital Ring':()=>put0('ring'),'Build an Antimatter Plant':()=>put0('anti'),
 'Upgrade 15 buildings to level 3':()=>upAny(3),'Place the Warp Gate on Luna':()=>bigPlace('gate'),'Space Elevator stage 1: Anchor':()=>bigStage('elev'),
 'Warp Gate stage 1: Foundation':()=>bigStage('gate'),'Warp Gate stage 2: Frame':()=>bigStage('gate'),'Warp Gate stage 3: Coolant loop':()=>bigStage('gate'),'Warp Gate stage 4: Power core':()=>bigStage('gate'),
 'Open the Warp Gate (Ignition)':()=>bigStage('gate')};
function chainAdv(pi){const t=Object.keys(B).find(k=>B[k].dep&&B[k].pl===PLANETS[pi].id);if(!t||count(t)&&countOn(pi,t))return pi&&!countOn(pi,'cargo')?build('cargo',pi):false;
 const d=spot(pi,{dep:true});if(d===null)return false;if(!afford(t,pi))return false;const m=build(t,pi,{at:d});if(m===null)return false;const s=build('store',pi,{near:m,max:3.9});if(s!==null)link(pi,m,s);
 if(pi&&!countOn(pi,'cargo'))build('cargo',pi);return true}
function hapUp(force){if(!force&&S.hap>=P0.hap)return false;const c=calc();const T=S.stage>=2?['med','park']:['park'];
 for(const pi of col())for(const i of blds(pi)){const g=S.pl[pi].grid[i];if(T.includes(g.t)&&g.l<3&&P0.upg&&upgrade(pi,i))return true}
 for(const t of T)if(put(t)!==null)return true;return false}
function merger(){if(count('merge'))return false;const pi=0,m=build('merge',pi);if(m===null)return false;let n=0;for(const j of blds(pi,'store')){if(tdist(j,m)<=4&&link(pi,j,m))n++;if(n>=2)break}
 const o=build('store',pi,{near:m,max:5.9});if(o!==null)link(pi,m,o);return true}
function beamUpOne(){reindex();const b=S.beams.find(b=>{const a=IX[b.f];return a&&(b.tier||1)<2&&canPay(tierCost(b,a.pi))});if(!b)return false;if(beamUp(b)){did('upgrade a beam');return true}return false}
// Off Luna a Cargo Port empties the planet's Storages faster than one miner fills them, so a Refinery or Orbital
// Relay fed from a Storage there gets nothing: the bot feeds them straight from their own miner (as a player learns to)
function direct(pi,t){let d=spot(pi,{dep:true});if(d===null&&expCost(pi)!==null&&expand(pi))d=spot(pi,{dep:true});
 if(d===null){// no free deposit: a second beam from a miner that is there (upgraded for it)
  reindex();for(const j of blds(pi).filter(j=>isMiner(S.pl[pi].grid[j]))){const g=S.pl[pi].grid[j];if(outsOf(g.id).length>=linkCap(g)&&!(g.l<3&&upgrade(pi,j)))continue;const i=build(t,pi,{near:j,max:3.9});if(i!==null){link(pi,j,i);return i}}return null}const mt=minerFor(pi);if(!afford(mt,pi)||!afford(t,pi))return null;
 const c=spot(pi,{near:d,max:3.9});if(c===null)return null;const m=build(mt,pi,{at:d});if(m===null)return null;const i=build(t,pi,{at:c});if(i===null)return null;link(pi,m,i);return i}
function refinery(pi){if(!S.pl[pi].col)return false;const R=blds(pi,'refin'),fed=R.filter(j=>linked(pi,j));
 if(R.length>fed.length){const j=R.find(j=>!linked(pi,j));const d=spot(pi,{dep:true,near:j,max:3.9});if(d!==null){const m=build(minerFor(pi),pi,{at:d});if(m!==null)return link(pi,m,j)}}
 if(R.length>=2+Math.max(0,S.stage-3))return false;return direct(pi,'refin')!==null}
function fab(rec){const L=[];col().forEach(pi=>blds(pi,'fab').forEach(i=>L.push(S.pl[pi].grid[i])));if(!L.length||L.length<want().fabs){const i=put('fab');if(i===null)return false}return true}
function boost(){for(let pi=0;pi<9;pi++){const k=window.__SC.rare.RARE[pi],L=window.__SC.rare.pbL(pi);if(L<3&&(S[k]||0)>=window.__SC.rare.PB_COST[L]){if(window.__SC.rare.pbBuy(pi)){did(`planet boost ${PLANETS[pi].n} ${L+1}`);return true}}}return false}
// Orbital Relays: one on Luna takes in, one on each supplying world sends (fed from a Storage there)
function feedOrb(pi,o){const d=spot(pi,{dep:true,near:o,max:3.9});if(d!==null){const m=build(minerFor(pi),pi,{at:d});if(m!==null)return link(pi,m,o)}return feed(pi,o)}
// a beam from a (an Orbital Relay) to b; out of range: move the relay next to b (as a player would in Layout; its
// orbital links stay, beams it can no longer reach go); a full relay drops a beam that isn't to b
function bridge(pi,a,b){const p=S.pl[pi],ga=p.grid[a];if(outsOf(ga.id).length>=linkCap(ga)&&!upgrade(pi,a)){const o=S.beams.find(x=>x.f===ga.id&&x.t!==p.grid[b].id);if(o)S.beams.splice(S.beams.indexOf(o),1)}
 if(link(pi,a,b))return true;const rg=rangeOf(ga);let best=null,bd=1e9;
 for(let j=0;j<MW*MW;j++){if(!free(pi,j,false))continue;const d=tdist(j,b);if(d<=rg&&d<bd){bd=d;best=j}}
 if(best===null){let bc=1e18;for(let j=0;j<MW*MW;j++){const g=p.grid[j];if(!g||j===a||j===b||tdist(j,b)>rg)continue;if(B[g.t].wonder||BIG[g.t]||g.t==='orb'||S.beams.some(x=>x.f===g.id||x.t===g.id))continue;const c=B[g.t].cost.cr||0;if(c<bc){bc=c;best=j}}
  if(best===null)return false;did(`pull down a ${B[p.grid[best].t].n} on ${PLANETS[pi].n} to make room`);p.grid[best]=null}
 p.grid[best]=ga;p.grid[a]=null;reindex();
 S.beams=S.beams.filter(x=>{const A=IX[x.f],E=IX[x.t];return !(A&&E&&A.pi===pi&&E.pi===pi&&(x.f===ga.id||x.t===ga.id)&&tdist(A.i,E.i)>rangeOf(A.g)+.01)});
 did(`move the ${B[ga.t].n} on ${PLANETS[pi].n} next to the ${B[p.grid[b].t].n}`);return link(pi,best,b)}
// a receiving Orbital Relay holds what other worlds send in one shared buffer: crystals none of its beams' buildings
// take fill it and block the rest. As a player would: unlink those worlds, and beam what is stuck into a building that uses it
function unclog(pi,a,extra=[]){reindex();const lg=S.pl[pi].grid[a],want=new Set(extra);
 // beams from the relay into other buildings that take what the structure needs: they would get it first
 if(extra.length){const n0=S.beams.length;S.beams=S.beams.filter(x=>{if(x.f!==lg.id)return true;const e=IX[x.t];return !(e&&!BIG[e.g.t]&&feedsOf(e.g.t).some(q=>extra.includes(q)))});if(S.beams.length<n0){did(`stop relay beams that took the ${extra.map(k=>RN[k]).join(' and ')} the structure needs`);return true}}for(const bm of S.beams.filter(b=>b.f===lg.id)){const e=IX[bm.t];if(e)for(const q of feedsOf(e.g.t))want.add(q)}
 let did1=false;S.olinks=S.olinks.filter(o=>{if(o.t!==lg.id)return true;const e=IX[o.f],k=e&&crystalOf(e.pi);if(!e||want.has(k))return true;did(`unlink ${PLANETS[e.pi].n} from the ${PLANETS[pi].n} relay (nothing there takes ${RN[k]})`);did1=true;return false});
 for(const k in (lg.in||{})){if(want.has(k)||lg.in[k]<1)continue;const p=S.pl[pi];let best=null,bd=1e9;
  for(let j=0;j<MW*MW;j++){const g=p.grid[j];if(!g||!FEEDABLE.has(g.t)||!feedsOf(g.t).includes(k)||feedsOf(g.t).some(q=>want.has(q)))continue;const d=tdist(a,j);if(d<=rangeOf(lg)&&d<bd){bd=d;best=j}}
  if(best!==null){if(outsOf(lg.id).length>=linkCap(lg)&&!upgrade(pi,a))continue;if(link(pi,a,best))return true}
  stuck.orbClog=(stuck.orbClog||0)+1}
 return did1}
function orbOn(pi){return blds(pi,'orb')[0]}
function orbLink(src){const dst=0;let a=orbOn(dst);if(a===undefined){a=build('orb',dst);if(a===null)return false}
 const L=src!==undefined?[src]:col().filter(pi=>pi&&pi!==dst&&pi!==8);for(const pi of L){let o=orbOn(pi);if(o===undefined){o=direct(pi,'orb');if(o===null)o=build('orb',pi);if(o===null)return false}
  reindex();const go=S.pl[pi].grid[o],gd=S.pl[dst].grid[a];if(!S.olinks.some(q=>q.f===go.id)){S.olinks.push({f:go.id,t:gd.id});did(`orbital link ${PLANETS[pi].n} -> Luna`)}
  if(!S.beams.some(b=>b.t===go.id))feedOrb(pi,o);if(src!==undefined)return true}
 return true}
function district(){const D=window.__SC.dist;for(const pi of col()){const C=D.distCands(pi);if(C.length&&canPay(D.distCost())){if(D.distFound(C[0])){did('found a district');return true}}}
 // four Habitat Pods in a free 2x2 square on Luna
 const p=S.pl[0];for(let y=0;y<p.size-1;y++)for(let x=0;x<p.size-1;x++){const T=[y*MW+x,y*MW+x+1,(y+1)*MW+x,(y+1)*MW+x+1];if(T.every(i=>free(0,i,false))&&S.cr>costOf('hab').cr*5+D.distCost().cr){T.forEach(i=>build('hab',0,{at:i}));return true}}return false}
function upAny(l){for(const pi of col())for(const i of blds(pi)){const g=S.pl[pi].grid[i];if(g.l===l-1&&!B[g.t].wonder&&['hab','farm','oxy','lab','stall','park','solar','mine'].includes(g.t)&&upgrade(pi,i))return true}return false}
// ---------- the Warp Gate and the first megaproject ----------
const bigAt=t=>{let r=null;S.pl[0].grid.forEach((g,i)=>{if(g&&g.t===t)r=i});return r};
function bigPlace(t){if(bigAt(t)!==null||!canBuild(t,0)||!afford(t,0))return false;const p=S.pl[0],n=BIG[t].n;
 for(let y=n-1;y<p.size;y++)for(let x=0;x+n-1<p.size;x++){const i=y*MW+x;if(bigSpaceWhy(t,0,i))continue;if(!bigFoot(t,i).every(j=>free(0,j,false)))continue;
  if(build(t,0,{at:i})!==null)return true}
 // no free spot: clear a 3x3 of cheap one-tile buildings (Habitats, Solar, stalls, Storage without beams), as a player would
 {const CHEAP=new Set(['hab','solar','stall','o2','farm','park']);let best=null;
  for(let y=n-1;y<p.size;y++)for(let x=0;x+n-1<p.size;x++){const i=y*MW+x;const ft=bigFoot(t,i);let ok=true,k=0;
   for(const j of ft){const g=p.grid[j];if(!g){if(!free(0,j,false)){ok=false;break}continue}if(B[g.t].wonder||BIG[g.t]||g.t==='orb'||g.t==='gate'||S.beams.some(b=>b.f===g.id||b.t===g.id)){ok=false;break}k+=(CHEAP.has(g.t)?1:3)*(1+(B[g.t].cost.cr||0)/1e4)}
   if(ok&&(!best||k<best[1]))best=[i,k]}
  if(best){const ft=bigFoot(t,best[0]),old=ft.map(j=>p.grid[j]);for(const j of ft)p.grid[j]=null;if(!bigSpaceWhy(t,0,best[0])&&build(t,0,{at:best[0]})!==null){did(`clear room for the ${B[t].n}`);return true}ft.forEach((j,q)=>p.grid[j]=old[q])}}
 stuck.bigPlace=(stuck.bigPlace||0)+1;if((p.core!==undefined||expCost(0)!==null)&&expand(0))return true;return explore()}
function bigStage(t){const at=bigAt(t);if(at===null)return bigPlace(t);const gate=t==='gate',o=gate?S.gate:S.mp[t],ST=gate?GATE_STAGES:MEGAS[t].stages;
 if(o.stage>=ST.length)return false;const st=ST[o.stage];
 if(!o.on){if(st.req&&!st.req())return false;if(!canPay(st.pay)){stuck.bigPay=(stuck.bigPay||0)+1;saveUp(st.pay.cr);return false}pay(st.pay);o.on=true;o.got={};did(`start ${B[t].n} stage ${o.stage+1}`);return true}
 // deliveries: Lunar Quartz from a Storage on Luna; other crystals by Orbital Relay to Luna's relay, beamed in
 reindex();const g=S.pl[0].grid[at],ins=S.beams.filter(b=>b.t===g.id).map(b=>IX[b.f]&&IX[b.f].g.t);
 for(const k in st.need){if((o.got[k]||0)>=st.need[k])continue;
  if(k==='lq'){if(S.lq>=20&&(gate?window.__SC.gate.gateTake():window.__SC.mega.megaTake(t))){closeModal();did('take Lunar Quartz from Storage into the '+B[t].n);return true}
   if(!ins.includes('store')){const fp=bigFoot(t,at);let ok=false;for(const j of blds(0,'store')){const s=S.pl[0].grid[j];if(S.beams.some(b=>b.t===s.id)&&fp.some(q=>tdist(q,j)<=4)){if(outsOf(s.id).length>=linkCap(s)&&!upgrade(0,j))continue;if(link(0,j,at)){ok=true;break}}}
    if(!ok){const d=spot(0,{dep:true});if(d!==null){const m=build(minerFor(0),0,{at:d});if(m!==null){const s=build('store',0,{near:at,max:3.5});if(s!==null){link(0,m,s);link(0,s,at)}}}}return true}
   if(P0.beamUp){const b=S.beams.find(b=>b.t===g.id&&IX[b.f]&&IX[b.f].g.t==='store'&&(b.tier||1)<3);if(b&&canPay(tierCost(b,0))&&beamUp(b)){did('upgrade the Gate beam');return true}}continue}
  const src=PLANETS.findIndex(p=>p.u===k);if(src<0||!S.pl[src].col)continue;
  let a=orbOn(0);if(a===undefined){a=build('orb',0,{near:at,max:3.9});if(a===null)return false}
  if(!S.beams.some(b=>b.f===S.pl[0].grid[a].id&&b.t===g.id)){if(bridge(0,a,at))return true;stuck.bigLink=(stuck.bigLink||0)+1;return false}
  if(unclog(0,a,Object.keys(st.need)))return true;
  reindex();const so=orbOn(src);if(so===undefined||!S.olinks.some(q=>q.f===S.pl[src].grid[so].id))return orbLink(src);
  const nIn=S.beams.filter(b=>b.t===S.pl[src].grid[so].id).length;if(!nIn)return feedOrb(src,so);
  {const og=S.pl[src].grid[so],la=S.pl[0].grid[a];if(og.l<3&&upgrade(src,so))return true;if(la.l<3&&upgrade(0,a))return true
   for(const bm of S.beams.filter(b=>b.t===og.id)){const e=IX[bm.f];if(e&&e.pi===src&&e.g.l<3&&upgrade(src,e.i)){did(`upgrade the ${B[e.g.t].n} feeding the ${PLANETS[src].n} relay`);return true}}}
  if(nIn<3&&st.need[k]-(o.got[k]||0)>150&&S.t-(o._fed||0)>120){o._fed=S.t;const dd=spot(src,{dep:true,near:so,max:3.9}),mm=dd===null?null:build(minerFor(src),src,{at:dd});if(mm!==null&&link(src,mm,so)){did(`more supply for the ${B[t].n}: another feeder on ${PLANETS[src].n}`);return true}}}
 return false}
// ---------- what to aim at next ----------
// parts the current goal's building needs ("Build a Shield Generator": 10 Hull Plates)
function goalParts(){const g=GOALS[S.mis];if(!g)return{};
 // a Warp Gate or megaproject stage: what starting it costs
 {const m=/^(Warp Gate|Space Elevator|[A-Z][a-z]+ [A-Z][a-z]+) stage (\d)/.exec(g[0]);if(m){const t=Object.keys(BIG).find(t=>B[t].n===m[1]);if(t){const ST=t==='gate'?GATE_STAGES:MEGAS[t].stages,o=t==='gate'?S.gate:S.mp[t],st=ST[+m[2]-1];if(st&&!(o&&o.on)){const r={};for(const k of['circ','hull','cryo'])if(st.pay[k])r[k]=st.pay[k];return r}return{}}}}const t=Object.keys(B).find(t=>B[t].n&&g[0].includes(B[t].n));if(!t)return{};const c=costOf(t),o={};for(const k of['circ','hull','cryo'])if(c[k])o[k]=c[k];return o}
function want(){const nx=STAGES[S.stage+1],parts={circ:0,hull:0,cryo:0};{const gp=goalParts();for(const k in gp)parts[k]+=gp[k]}if(nx&&nx.parts)for(const k in nx.parts)parts[k]+=nx.parts[k];
 if(S.stage>=5){const st=GATE_STAGES[S.gate.stage];if(st)for(const k of['circ','hull','cryo'])parts[k]+=st.pay[k]||0}
 const fabs=Math.max(1,Math.ceil((parts.circ+parts.hull+parts.cryo)/150));return{nx,parts,fabs}}
function stageStep(){const nx=STAGES[S.stage+1];if(!nx)return false;
 if(nx.pl&&colonized()<nx.pl){const pi=PLANETS.map((p,i)=>i).filter(i=>!S.pl[i].col&&S.stage>=PLANETS[i].st&&i!==8).sort((a,b)=>shipC(a).cr-shipC(b).cr)[0];if(pi!==undefined){if(!S.pl[pi].scan&&scan(pi))return true;return colonize(pi)}}
 if(S.rs<nx.rs){const need=(nx.rs-S.rs)/Math.max(.1,S.rates.rs||0);if(need>600){for(const t of['qins','uni','lab'])if(canBuild(t,0)&&put(t)!==null)return true}}
 if(nx.parts)for(const k in nx.parts)if(S[k]<nx.parts[k])return crafting(k);
 return false}
// materials -> parts: Refineries on the worlds that make the two materials, Fabricators on the right recipe
function crafting(k){const[a,b]=RECIPE[k],src={glass:0,alloy:1,cool:2,cer:3};
 for(const m of[a,b]){const pi=src[m];if(!S.pl[pi].col){if(colonize(pi))return true;continue}const R=blds(pi,'refin');if(!R.length||R.every(i=>linked(pi,i))&&S[m]<20&&R.length<2+S.stage-3){if(refinery(pi))return true}else if(R.some(i=>!linked(pi,i))&&refinery(pi))return true
  // its deposits are spent (they refill at 0.05/s): find fresh ones (grow the map, explore a ring) and refine there
  if(S[m]<20&&R.every(i=>!(S.pl[pi].grid[i]._craft>.1))){if(spot(pi,{dep:true})!==null){if(direct(pi,'refin')!==null)return true}else if(expCost(pi)!==null){if(expand(pi))return true}else if(explore())return true}}
 // a Fabricator per needed part kind, set to the part that is shortest
 const F=[];col().forEach(pi=>blds(pi,'fab').forEach(i=>F.push(S.pl[pi].grid[i])));const W=want();
 // a player follows the goals: the Fabricator comes with "Make 8 Circuits" (one built earlier eats the Alloy that "make Alloy" waits for)
 if(S.mis<window.__SC.ch.goalAt('Make 8 Circuits in a Fabricator'))return false;fabSet();
 if(F.length<W.fabs&&put('fab')!==null)return true;fabSet();return false}
function fabSet(){const F=[];col().forEach(pi=>blds(pi,'fab').forEach(i=>F.push(S.pl[pi].grid[i])));if(!F.length)return;const W=want().parts,gp=goalParts(),gk=Object.keys(gp).filter(k=>S[k]<gp[k]);
 if(gk.length){F.forEach((g,j)=>{g.rec=gk[j%gk.length]});return}   // the current goal's part first
 const short=Object.keys(RECIPE).filter(k=>W[k]>S[k]&&RECIPE[k].every(m=>S[m]>1||blds({glass:0,alloy:1,cool:2,cer:3}[m],'refin').length)).sort((x,y)=>(S[x]-W[x])-(S[y]-W[y]));
 F.forEach((g,j)=>{const r=short.length?short[j%short.length]:'circ';if(g.rec!==r){g.rec=r}})}
// income: the best building for credits per credit spent
function income(){const T=['gex','port','factory','market','stall'].filter(t=>homeFor(t)!==null&&!(t==='factory'&&(S.rates.mi||0)<3));for(const t of T){if(!spare(costOf(t,homeFor(t))))continue;const i=put(t);if(i!==null)return true}return false}
function minerals(){for(const t of['quant','harv','drill','mine'])if(homeFor(t)!==null&&spare(costOf(t,homeFor(t)))&&put(t)!==null)return true;return false}
// ---------- one look at the colony ----------
function look(){acts=0;keep=0;const{c,L}=wants();const has=k=>L.some(x=>x[0]===k),more=()=>acts<P0.acts;
 // disasters: repair what can be repaired
 if(window.__SC.dz){const D=window.__SC.dz,res=(want().parts.circ||0)+(goalParts().circ||0);for(const pi of col())for(const e of [...D.damagedOn(pi),...S.pl[pi].grid.map((g,i)=>g&&g.ruin?{i}:null).filter(Boolean)]){const g=S.pl[pi].grid[e.i];if(!g)continue;g._bd=g._bd||S.t;
   const rc=D.repairCost(g);if(rc.circ&&S.circ-rc.circ<res&&g.t!=='orb'&&!g.ruin){if(S.t-g._bd>180&&!B[g.t].wonder&&(B[g.t].cost.cr||0)<S.cr*.05){S.pl[pi].grid[e.i]=null;did(`pull down damaged ${B[g.t].n} on ${PLANETS[pi].n} (Circuits kept for goals)`);stuck.repairCirc=(stuck.repairCirc||0)+1}continue}
   if(D.fixBuilding(e.i,pi,true)){did(`repair ${B[g.t].n} on ${PLANETS[pi].n}`);delete g._bd}else if(S.t-g._bd>180&&!B[g.t].wonder){const d=B[g.t];for(const k in d.cost)if(k==='cr'||k==='mi')S[k]+=d.cost[k]*.5;S.pl[pi].grid[e.i]=null;did(`demolish damaged ${d.n} on ${PLANETS[pi].n}`)}
   if(!more())return}}
 // a random-event window: the merchant's offer, the pirates
 const m=$('modal');if(m.style.display==='flex'){const p=$('eP'),r=$('eR');if(p&&r){(S.cr>200000?p:r).onclick()}else closeModal()}
 // visitors: requests are accepted when they look doable; mini-games are played (active) or declined (casual)
 if(S.vis){const o=S.vis.offer;if(o.game){if(P0.games){busyUntil=S.t+45;const r=mgReward(2);S.cr+=r.cr;S.rep=Math.min(100,S.rep+r.rep);S.vhelp=(S.vhelp||0)+1;games++;visLeave('ok');did('play '+o.game+' (silver)')}else{visLeave('no')}}
  else if(S.reqs.length<2&&(S.rates[o.k]||0)*o.T*.8+S[o.k]>=o.need)visAccept();else visDecline()}
 for(const k of['food','oxy','power','minerals'])if(more()&&has(k))grow(k,true);
 if(!more())return;
 const g=GOALS[S.mis];if(g&&GDO[g[0]]){GDO[g[0]]();if(!more())return;const gp=goalParts();for(const k in gp)if(S[k]<gp[k]&&more())crafting(k);if(!more())return}
 if(stageStep()&&!more())return;
 if(c.jobs<S.pop*.85&&grow('jobs')&&!more())return;
 if(has('house')&&S.pop>c.cap*.9)grow('house');if(!more())return;
 if(has('jobs'))grow('jobs');if(!more())return;
 if(S.hap<P0.hap&&hapUp())return;
 // keep the crystal chains growing: Lunar Quartz pays for upgrades and Relays; other worlds' crystals for buildings
 if(blds(0,'store').length<2+S.stage&&spare({cr:300})&&chain(0))return;
 for(const pi of col())if(pi&&more()&&blds(pi,'store').length<1+Math.floor(S.stage/2)&&spare({cr:3000})&&chainAdv(pi))return;
 if(S.stage>=3&&Math.random()<.3)fabSet();
 // exploring when a new ring has opened
 if(S.stage>=2&&explore())return;
 if((S.rates.mi||0)<Math.max(2,S.stage*4)&&minerals())return;
 if(S.stage>=1&&(S.rates.rs||0)<S.stage*2&&spare(costOf('lab'))&&put(S.stage>=4?'qins':S.stage>=3?'uni':'lab')!==null)return;
 if(income())return;
 // room: expand the fullest world
 for(const pi of col()){if(pi===7||pi===8)continue;if(freeN(pi)<6){const e=expCost(pi);if(e!==null&&S.cr-e>=keep&&expand(pi))return}}
 if(S.mi>capOf('mi')*.9&&spare(costOf('wh'))&&put('wh')!==null)return}
// ---------- exploring: the astronaut walks each open ring (time a test player needs), then the finds ----------
let games=0;const RT=[45,55,50,55];   // seconds per ring: mist + collecting (Stage 6b test player: 32-49 s, plus walking there)
function explore(){const R=window.__SC.rare,W=window.__SC.world;for(const pi of col()){if(pi===7||pi===8)continue;const p=S.pl[pi];
  for(let r=1;r<=4;r++){if(!W.ringOpen(r))break;if(R.ringCleared(pi,r)&&(r>1||S.exR1))continue;
   if(p.core===undefined)W.openWorld(pi);
   for(let y=0;y<MW;y++)for(let x=0;x<MW;x++)if(W.ringOf(x,y)===r)W.clearMist(pi,x,y,0);
   const F=R.finds(pi);if(F){const st=R.PF(pi);for(const f of F.L){if(f.r!==r||st[f.i]===2)continue;if(f.k==='d'){if(!st[f.i]){st[f.i]=1;S.found=(S.found||0)+1}continue}
     if(f.k==='s'){S[R.RARE[pi]]=(S[R.RARE[pi]]||0)+R.STRAY_AMT[f.r-1];st[f.i]=2;S.found=(S.found||0)+1}else R.searchWreck(pi,f)}}
   if(r===1)S.exR1=1;busyUntil=S.t+RT[r-1];did(`explore ${PLANETS[pi].n} ring ${r}`);return true}}
 return false}
// ---------- the clock ----------
const CH=()=>window.__SC.ch;
// happiness terms (js/engine.js tick: 55 + parks - unemployment - power - shortage - crowding), averaged per snapshot
let HZ={n:0,park:0,unemp:0,pow:0,short:0,crowd:0};
function hz(){const c=S._c;if(!c)return;const r=c.enC?Math.min(1,c.enP/c.enC):1,u=c.jobs<S.pop?(S.pop-c.jobs)/Math.max(1,S.pop):0;HZ.n++;HZ.park+=c.hapB*(30/(30+S.pop*.03));HZ.unemp+=u*25;HZ.pow+=r<1?15:0;HZ.short+=(S.fo<=0||S.ox<=0)?30:0;HZ.crowd+=c.cap>0&&S.pop>c.cap*.98?5:0}
function mark(){hz();const st=S.stage,ch=CH().chNow();if(!ms.length||ms[ms.length-1].stage!==st||ms[ms.length-1].ch!==ch||ms[ms.length-1].won!==S.won)ms.push({t:S.t,play,stage:st,ch,won:S.won,mis:S.mis});
 if(S.t-lastSnap>=1800){lastSnap=S.t;const c=calc();let n=0;each(()=>n++);const hz=HZ.n||1,hp={parks:+(HZ.park/hz).toFixed(1),unemp:+(HZ.unemp/hz).toFixed(1),power:+(HZ.pow/hz).toFixed(1),short:+(HZ.short/hz).toFixed(1),crowd:+(HZ.crowd/hz).toFixed(1),jobs:Math.round(c.jobs),hapB:Math.round(c.hapB)};HZ={n:0,park:0,unemp:0,pow:0,short:0,crowd:0};
 snaps.push({hp,t:S.t,play,stage:S.stage,ch:CH().chNow(),pop:Math.round(S.pop),cap:Math.round(c.cap),hap:Math.round(S.hap),cr:Math.round(S.cr),crR:+(S.rates.cr||0).toFixed(1),rs:Math.round(S.rs),rsR:+(S.rates.rs||0).toFixed(2),
  mi:Math.round(S.mi),lq:Math.round(S.lq),bld:n,beams:S.beams.length,worlds:colonized(),mis:S.mis,goal:GOALS[S.mis]?GOALS[S.mis][0]:'-',parts:[S.circ,S.hull,S.cryo].map(Math.round),rare:window.__SC.rare.RARE.map(k=>Math.round(S[k]||0)),pb:(S.pb||[]).slice(),gate:S.gate.stage,games,rep:Math.round(S.rep),jobs:Math.round(c.jobs),unemp:c.jobs<S.pop,
  enP:Math.round(c.enP),enC:Math.round(c.enC),hapB:Math.round(c.hapB)})}}
BOT.init=(name,seed,from)=>{P0=PROF[name];let a=seed||1;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 S=from?upgradeSave(from()):newState();S.music=false;S.sfx=false;S.tut=Object.fromEntries(Object.keys(TUTS).map(k=>[k,1]));S.seen=window.GAME_VERSION;window.__SC.chQuiet=true;
 save=()=>{};window.celebOpen=celebOpen=()=>{};celebratePlanet=()=>{};started=false;closeModal();nextLook=0;play=0;sessT=0;reindex();mark()};
// run for sec seconds of game time; the casual player leaves after each session (the away catch-up runs)
BOT.run=sec=>{const end=S.t+sec;while(S.t<end&&!S.won){let t0=now();for(let k=0,n=Math.round(1/BOT.dt);k<n;k++)tick(BOT.dt);BOT.perf.tick+=now()-t0;t0=now();play+=1;sessT+=1;
  if(S.t>=S.nextEv&&S.t>100){randomEvent();const m=$('modal');if(m.style.display==='flex'){const p=$('eP'),r=$('eR'),a=$('eA'),cb=$('eC');if(cb){const o=window.__SC.trader.last;if(o&&S.cr>=3*o.price){cb.onclick();did(`buy ${o.n} ${RN[o.u]} from the trader for ${o.price}`)}else closeModal()}else if(p&&r)r.onclick();else if(a&&P0.react>.9&&S.mi<capOf('mi')*.5)a.onclick();else closeModal()}}
  checkProgress();if(S.t>=nextLook&&S.t>=busyUntil){nextLook=S.t+P0.look*(1+(Math.random()-.5)*.4);const t1=now();try{look()}catch(e){say('ERROR '+e.message+' '+(e.stack||'').split('\n')[1])}BOT.perf.look+=now()-t1;t0+=now()-t1}
  mark();BOT.perf.other+=now()-t0;
  if(P0.sess&&sessT>=P0.sess){sessT=0;const R=window.__SC.auto.offlineRun(P0.away);S.t+=P0.away;S.nextEv=S.t+60;window.__SC.auto.awayPending=null;say(`away ${P0.away/3600}h${R?'':' (nothing automated)'}`);for(const q of S.reqs)q.left=Math.max(q.left,1)}}
 // prog: the next stage's slowest requirement, as a share (0-1)
const bigProg=()=>{const L=[];if(S.gate&&S.gate.on){const st=GATE_STAGES[S.gate.stage];if(st)L.push([S.gate.got,st.need])}for(const t in (S.mp||{})){const m=S.mp[t];if(m.on&&MEGAS[t].stages[m.stage])L.push([m.got,MEGAS[t].stages[m.stage].need])}
  if(!L.length)return 0;return Math.max(...L.map(([g,n])=>{let a=0,b=0;for(const k in n){a+=Math.min(n[k],g[k]||0);b+=n[k]}return b?a/b:0}))};
 const nx=STAGES[S.stage+1],prog=nx?Math.min(1,...[[S.pop,nx.pop],[S.rs,nx.rs],[colonized(),nx.pl||0],...Object.entries(nx.parts||{}).map(([k,v])=>[S[k],v])].filter(a=>a[1]>0).map(a=>a[0]/a[1])):bigProg();
 return{prog,t:S.t,play,stage:S.stage,ch:CH().chNow(),won:S.won,mis:S.mis,goal:GOALS[S.mis]?GOALS[S.mis][0]:'-',pop:Math.round(S.pop),hap:Math.round(S.hap),cr:Math.round(S.cr),stuck:Object.keys(stuck).length?stuck:null}};
BOT.dbg={freeN,homeFor,expCost,expand,look,wants,spot,put,build,canBuild,afford,chain,grow};
BOT.report=()=>({gate:S.gate,mp:S.mp,lq:S.lq,orbs:S.pl.map((pl,pi)=>pl.grid.map((g,i)=>g&&g.t==='orb'?{pi,id:g.id,l:g.l,dis:g.dis,dmg:g.dmg,buf:g.buf,in:g.in,ins:S.beams.filter(b=>b.t===g.id).map(b=>IX[b.f]&&IX[b.f].g.t+IX[b.f].g.l)}:null).filter(Boolean)).flat(),olinks:S.olinks,perf:BOT.perf,ms,snaps,log:log.slice(-400),stuck,games,goalsDone:S.mis});
window.BOT=BOT})();
