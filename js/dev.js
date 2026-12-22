// ================= STAR COLONY 3.5: playtest jump saves (dev only) =================
// On localhost (or with ?dev=1, except on the live site) the Menu gets a "Dev" button that loads a ready-made colony:
//   Star City start  Mars + Europa colonized, crystal chains with beams, some Glass and Alloy
//   Metropolis start Io colonized too, Refineries on four worlds, Fabricators running
//   Mid-disaster     the Star City colony with a meteor shower warning about to hit Luna
//   Open world       Metropolis, with Luna, Mars and Io explored (rings 1-2), rare deposits mined into Storage, rare
//                    minerals in stock, a Luna boost, a Merger with a Reinforced beam and a Superconducting beam
// Jump saves only ever go into the PREVIEW save (starcolony35p_save): the live save is never written. From the main
// game the button writes the preview save and opens preview/; inside the preview it just reloads.
const DEV_KEY='starcolony35p_save',DEV_FLAG='sc_dev_disaster';
const DEV=(()=>{const h=location.hostname,q=new URLSearchParams(location.search).get('dev')==='1';
 return /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(h)||(q&&!/github\.io$/.test(h))})();
const IN_PREVIEW=typeof SAVE_KEY!=='undefined'&&SAVE_KEY===DEV_KEY;

// ---------- building a colony (the builders use the game's own functions, on a throwaway state) ----------
function devFree(pi,want){const p=S.pl[pi],n=p.size,L=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*MW+x;if(p.grid[i]||isVent(pi,i))continue;const d=isDepo(pi,x,y);if(want==='dep'?d:!d)L.push(i)}return L}
function devPut(pi,t,l=1,at){const i=at!==undefined?at:devFree(pi,B[t].dep?'dep':'no')[0];if(i===undefined)return null;S.pl[pi].grid[i]={t,l,dis:0};return i}
const devNear=(pi,i)=>{const[x,y]=tileXY(i);for(const[dx,dy]of[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const X=x+dx,Y=y+dy,j=Y*MW+X,p=S.pl[pi];if(X<0||Y<0||X>=p.size||Y>=p.size||p.grid[j]||isVent(pi,j)||isDepo(pi,X,Y))continue;return j}return undefined};
// a crystal chain: miner on a deposit -> Storage next to it -> (Refinery next to the Storage)
function devChain(pi,miner,l,refine){const d=devFree(pi,'dep')[0];if(d===undefined)return;S.pl[pi].grid[d]={t:miner,l,dis:0};const s=devNear(pi,d);if(s===undefined)return;
 S.pl[pi].grid[s]={t:'store',l:2,dis:0,st:60};const r=refine?devNear(pi,s):undefined;if(r!==undefined)S.pl[pi].grid[r]={t:'refin',l:1,dis:0,feed:5};
 reindex();const id=j=>S.pl[pi].grid[j].id;S.beams.push({f:id(d),t:id(s)});if(r!==undefined)S.beams.push({f:id(s),t:id(r)})}
// a Refinery next to a Storage already on that world (or a new chain with one)
function devRefine(pi,miner){const p=S.pl[pi];for(let i=0;i<p.grid.length;i++){const g=p.grid[i];if(!g||g.t!=='store')continue;const r=devNear(pi,i);if(r===undefined)continue;
  p.grid[r]={t:'refin',l:1,dis:0,feed:5};reindex();S.beams.push({f:g.id,t:p.grid[r].id});return}devChain(pi,miner,2,true)}
// enough homes, food, oxygen and power for the target population, spread over the colony's worlds
// food and oxygen end with a margin (per second) so a short random dip in a test or a demo doesn't start a shortage
const DEV_M=15;
function devBalance(popGoal){const home=S.pl.map((p,i)=>i).filter(i=>S.pl[i].col);let k=0;const next=()=>home[(k++)%home.length];
 for(let n=0;n<400;n++){const c=calc();if(c.cap>=popGoal*1.08)break;devPut(next(),'hab',3)}
 S.pop=popGoal;for(let n=0;n<200;n++){const c=calc();if(c.enP>=c.enC*1.15+5)break;devPut(0,'reactor',3)||devPut(next(),'reactor',3)}
 for(let n=0;n<300;n++){S.fo=S.ox=400;tick(.1);const R=S.rates;if(R.fo>DEV_M&&R.ox>DEV_M)break;if(R.fo<=DEV_M)devPut(next(),'farm',3);if(R.ox<=DEV_M)devPut(next(),'oxy',3)}
 for(let n=0;n<200;n++){const c=calc();if(c.enP>=c.enC*1.15+5)break;devPut(0,'reactor',3)||devPut(next(),'reactor',3)}
 for(let n=0;n<200;n++){const c=calc();if(c.jobs<=S.pop*.95)break;devPut(next(),'hab',3)}
 // colonists grow up to the housing: food and oxygen must hold at full housing too
 for(let n=0;n<300;n++){S.pop=calc().cap;S.fo=S.ox=400;tick(.1);const R=S.rates;if(R.fo>DEV_M&&R.ox>DEV_M)break;if(R.fo<=DEV_M)devPut(next(),'farm',3);if(R.ox<=DEV_M)devPut(next(),'oxy',3)}
 for(let n=0;n<200;n++){const c=calc();if(c.enP>=c.enC*1.15+5)break;devPut(0,'reactor',3)||devPut(next(),'reactor',3)}
 S.pop=Math.min(popGoal,calc().cap*.95)}
const devGoal=n=>{const i=GOALS.findIndex(m=>m[0]===n);return i<0?0:i+1};
function devStarCity(){const s=newState();S=s;
 Object.assign(s,{seen:window.GAME_VERSION,stage:3,t:3600,cr:8000,mi:2500,fo:500,ox:500,rs:260,lq:80,rm:120,ice:60,glass:24,alloy:18,music:false,nextEv:s.t+400,gv:GOAL_V,mis:devGoal('Reach the Star City stage')});
 s.tut=Object.fromEntries(Object.keys(TUTS).map(k=>[k,1]));delete s.tut.refinery;delete s.tut.fabricator;
 s.pl[0].size=10;s.pl[1].col=true;s.pl[1].size=8;s.pl[1].scan='rich';s.pl[2].col=true;s.pl[2].size=8;s.pl[2].scan='deep';
 s.pl[1].grid[START]={t:'hab',l:1,dis:0};s.pl[2].grid[START]={t:'hab',l:1,dis:0};
 devChain(0,'ext',2,false);devChain(0,'ext',2,false);devChain(1,'rmx',2,false);devChain(2,'ext',2,false);
 for(const[pi,t,l]of[[0,'lab',3],[0,'lab',3],[0,'lab',2],[0,'market',2],[0,'stall',1],[0,'park',2],[0,'mine',3],[0,'drill',2],[0,'factory',2],[1,'cargo',2],[2,'cargo',2],[2,'ice',2],[0,'med',1]])if(B[t])devPut(pi,t,l);
 devBalance(520);s.t=3600;return s}
function devMetropolis(){const s=devStarCity();
 Object.assign(s,{stage:4,t:7200,cr:30000,mi:8000,rs:1100,glass:60,alloy:60,cool:40,cer:30,circ:30,hull:10,cryo:8,mag:60,nextEv:s.t+400,mis:devGoal('Reach the Metropolis stage')});
 s.pl[3].col=true;s.pl[3].size=8;s.pl[3].scan='hot';s.pl[3].grid[START]={t:'hab',l:1,dis:0};
 // Refineries on Luna, Mars, Europa and Io, each fed by its own chain; Fabricators on Luna
 devRefine(0,'ext');devRefine(1,'rmx');devRefine(2,'ext');devRefine(3,'ext');
 for(const[pi,t,l,rec]of[[0,'fab',2,'circ'],[0,'fab',1,'cryo'],[0,'fab',1,'hull'],[3,'cargo',2],[3,'magx',1],[0,'arc',2],[0,'port',1],[0,'uni',1],[0,'wh',2]]){if(!B[t])continue;const i=devPut(pi,t,l);if(i!==null&&rec)S.pl[pi].grid[i].rec=rec}
 s.tut=Object.fromEntries(Object.keys(TUTS).map(k=>[k,1]));delete s.tut.shield;
 devBalance(1850);s.t=7200;return s}
// Stage 6b: the open world. Luna, Mars and Io: the world opened, rings 1-2 cleared, every rare deposit found, two thirds
// of the stray crystals and wrecks taken; on Luna and Mars an Extractor on each found rare deposit beams into a Storage.
function devOpen(){const s=devMetropolis();const R=window.__SC.rare;
 Object.assign(s,{t:9000,cr:60000,lq:400,rm:300,mag:200,nextEv:s.t+400});
 const core=(pi,i)=>{const[x,y]=tileXY(i);return ringOf(x,y)===0};
 const freeCore=pi=>{const p=s.pl[pi];for(let i=0;i<MW*MW;i++){const[x,y]=tileXY(i);if(core(pi,i)&&!p.grid[i]&&!isVent(pi,i)&&!isDepo(pi,x,y)&&devNear(pi,i)!==undefined)return i}};
 reindex();const link=(a,b,tier)=>{reindex();const o={f:s.pl[a[0]].grid[a[1]].id,t:s.pl[b[0]].grid[b[1]].id};if(tier>1)o.tier=tier;s.beams.push(o)};
 for(const pi of[0,1,3]){openWorld(pi);const p=s.pl[pi];
  for(let y=0;y<MW;y++)for(let x=0;x<MW;x++){const r=ringOf(x,y);if(r===1||r===2)clearMist(pi,x,y,0)}
  const F=R.finds(pi).L,st=R.PF(pi);let n=0;
  for(const f of F){if(f.r>2)continue;if(f.k==='d'){st[f.i]=1;continue}if((n++)%3===2)continue;st[f.i]=2;
   if(f.k==='s')s[R.RARE[pi]]+=R.STRAY_AMT[f.r-1];else{s.wrecks=(s.wrecks||0)+1;s[R.RARE[pi]]+=R.WRECK[f.r-1].r}}
  const[ax,ay]=landSpot(pi);p.astro={x:ax,y:ay};
  if(pi!==3)for(const f of F)if(f.k==='d'&&f.r<=2&&!p.grid[f.i]){p.grid[f.i]={t:'ext',l:2,dis:0};const j=devNear(pi,f.i);if(j===undefined)continue;p.grid[j]={t:'store',l:2,dis:0};link([pi,f.i],[pi,j],f.r===2?3:1)}}
 // a Merger on Luna: three Storages in (6 a pulse each), one Storage out along a Reinforced beam
 const m=freeCore(0);if(m!==undefined){s.pl[0].grid[m]={t:'merge',l:1,dis:0};const ins=[];for(let k=0;k<3;k++){const j=devNear(0,m);if(j===undefined)break;s.pl[0].grid[j]={t:'store',l:1,dis:0,st:80};ins.push(j)}
  const o=devNear(0,m);if(o!==undefined){s.pl[0].grid[o]={t:'store',l:3,dis:0};for(const j of ins)link([0,j],[0,m],1);reindex();if(tdist(m,o)<=6)link([0,m],[0,o],2)}}
 s.msil+=60;s.pb[0]=1;s.exR1=1;s.found=40;s.net.btier=3;
 s.tut=Object.fromEntries(Object.keys(TUTS).map(k=>[k,1]));s.mis=devGoal('Reach the Metropolis stage');s.t=9000;return s}
const DEV_SAVES={star:['Star City start','Mars + Europa colonized, crystal chains and beams, some Glass and Alloy',devStarCity],
 metro:['Metropolis start','Io colonized too, Refineries on four worlds, Fabricators running',devMetropolis],
 dz:['Mid-disaster','The Star City colony, with a meteor shower about to hit Luna',devStarCity],
 open:['Open world start','Metropolis with Luna, Mars and Io explored (rings 1–2), rare deposits mined, rare minerals in stock, a Luna boost, a Merger and upgraded beams',devOpen]};
function devLoad(k){save=()=>{};                                        // the running game must not save over anything now
 const s=DEV_SAVES[k][2]();reindex();s.when=Date.now();s.v=SAVE_V;s.nextEv=s.t+300;   // the builders set nextEv before the clock: no random event in the first minutes
 if(k==='dz'){s.tut=Object.fromEntries(Object.keys(TUTS).map(q=>[q,1]));delete s.tut.disaster}
 localStorage.setItem(DEV_KEY,saveJSON(s));localStorage.removeItem(DEV_KEY+'_backup');
 if(k==='dz')sessionStorage.setItem(DEV_FLAG,'1');else sessionStorage.removeItem(DEV_FLAG);
 if(IN_PREVIEW)location.reload();else location.href='preview/'+(location.search.includes('dev=1')?'?dev=1':'')}
function devPage(){modal(`<h2>${ic('gear')} Dev: jump saves</h2>
 <div class="row2"><button class="btn g" id="devLab">${ic('target')}Test Lab: ready-made scenarios</button></div><p style="font-size:13px">Loads a ready-made colony into the <b>preview</b> save${IN_PREVIEW?'':' and opens the preview build'}. Your real save is never touched.</p>
 <div class="brk">${Object.entries(DEV_SAVES).map(([k,[n,d]])=>`<div class="tap" data-dev="${k}"><span><b>${n}</b><br><span style="font-size:12px;color:#94A3B8">${d}</span></span><span class="v">Load</span></div>`).join('')}</div>
 ${typeof GAMES!=='undefined'?`<div class="sec">Mini-games</div><div class="row2 devrow">${Object.keys(GAMES).map(g=>`<button class="btn g" data-devplay="${g}">${ic('play')}Play: ${GAMES[g].n}</button>`).join('')}</div>`:''}
 ${typeof VK!=='undefined'?`<div class="sec">Spawn visitor</div><div class="row2 devrow">${Object.keys(VK).map(k=>`<button class="btn" data-devvis="${k}">${VK[k].n}</button>`).join('')}</div>
 <div class="row2"><label style="font-size:13px;display:flex;gap:8px;align-items:center"><span>Offer:</span><select id="devOffer" style="font-size:13px"><option value="req">a request</option><option value="game">a mini-game (if that visitor has one)</option></select></label></div>`:''}
 <div class="row2"><button class="btn" data-close>Close</button></div>`);
 document.querySelectorAll('[data-dev]').forEach(b=>b.onclick=()=>devLoad(b.dataset.dev));$('devLab').onclick=labPage;
 document.querySelectorAll('[data-devplay]').forEach(b=>b.onclick=()=>{closeModal();mgOpen(b.dataset.devplay)});
 document.querySelectorAll('[data-devvis]').forEach(b=>b.onclick=()=>{const k=b.dataset.devvis,want=$('devOffer').value;closeModal();devVisitor(k,want)})}
// a visitor of the chosen kind, now (replacing any waiting one); the request falls back to a small one if nothing fits
function devVisitor(kind,want){const g=want==='game'&&typeof gameFor==='function'?gameFor(kind):null;
 const offer=g?{game:g}:(reqPick(kind)||{k:'mi',need:50,T:300,rew:{cr:200}});
 S.vis={kind,name:VNAMES[Math.floor(Math.random()*VNAMES.length)],offer,until:S.t+V_STAY};vw=null;sfx('good');
 toast(`<b>Dev: a ${VK[kind].n.toLowerCase()} arrives</b><br><span style="font-size:12px">${g?'Offers '+GAMES[g].n:want==='game'?'No mini-game for this visitor yet: a request instead':'With a request'}</span>`);renderBottom();save()}
if(DEV){const _menu43=$('bMenu').onclick;
 $('bMenu').onclick=()=>{_menu43();const r=$('mReset')&&$('mReset').closest('.row2');if(r)r.insertAdjacentHTML('beforebegin',`<div class="row2"><button class="btn" id="mDev">${ic('gear')}Dev</button></div>`);const b=$('mDev');if(b)b.onclick=devPage}}
// the mid-disaster jump: once the game has started, a meteor shower warning hits Luna's busiest spot in 10s
if(DEV&&IN_PREVIEW&&sessionStorage.getItem(DEV_FLAG)){sessionStorage.removeItem(DEV_FLAG);
 const iv=setInterval(()=>{if(typeof started==='undefined'||!started)return;clearInterval(iv);let best=null,bn=-1;
  S.pl[0].grid.forEach((g,i)=>{if(!g)return;const n=around(0,i,1).filter(j=>S.pl[0].grid[j]).length;if(n>bn){bn=n;best=i}});
  S.cur=0;renderAll();S._dz={k:'meteor',pi:0,c:best,tiles:around(0,best,1),at:S.t+10};const[x,y]=tileXY(best);view.cx=x*TS+TS/2;view.cy=TOP+y*TS;if(true){const L=zoomSteps();view.z=L[L.length-2]}clampView();dzBanner()},200)}

// ================= Test Lab =================
// Ready-made scenarios that jump straight into a situation, each with a one-line "what to check". A scenario is built
// here (on a throwaway state, nothing is saved from this page), written into the LAB save (sclab_save: js/engine.js
// switches every save key with ?lab=1) and opened at ./?lab=1 (the folder address: see labURL). Your own save (starcolony_save) and the preview
// save are never read or written by a scenario. A bar at the top names the scenario and what to check; Leave goes back.
// Adding a feature or a balance change: add its scenario to LABS (id: [group, name, what to check, build, after start]).
const LAB_CUR='sclab_cur',LAB_GO='sclab_go';
// "Show guides as a new player" (Test Lab toggle, Boss 17 Dec 2026): the guides each scenario is about stay unseen, so they appear
// just in time as for a new player; the rest count as seen (a mid-game scenario would otherwise queue every guide at once).
// Fresh start and chapter 1 show every guide.
const labGuides=()=>localStorage.getItem('sclab_guides')==='1';
const LAB_TUT={open:['explore','rareDep','wreck','boost'],farbuild:['explore','rareDep'],shut:['explore','mist'],ring1:['explore','mist','rareDep'],venus:['venus'],merge:['merger','btier','split'],
 meteor:['disaster','shield'],dz:['disaster','shield'],damaged:['shield'],vis:['visitor','request'],megalq:['mega'],ch2:['beam','refinery'],ch3:['refinery','fabricator','district','adjacency'],ch4:['orbital','venus','district'],ch5:['gate','mega','orbital'],away:['away'],
 calm:[],demolish:[],steps:[],gatebio:['orbital'],orbjam:['orbital'],tf:[],tfdone:[],gate:[],gatepearl:['explore'],gatelq:[],trader:[],refill:[],pace:['adjacency'],hap:[],arch:[],skip:[],mg_land:[],mg_meteor:[],mg_rain:[],mg_grid:[]};
function devSettlement(){const s=newState();S=s;
 Object.assign(s,{seen:window.GAME_VERSION,stage:2,t:1500,cr:2500,mi:400,fo:300,ox:300,rs:60,music:false,nextEv:s.t+400,mis:devGoal('Reach the Settlement stage')+1});
 s.tut=Object.fromEntries(Object.keys(TUTS).map(k=>[k,1]));s.pl[0].size=8;devChain(0,'ext',1,false);devChain(0,'ext',1,false);
 for(const[pi,t,l]of[[0,'lab',2],[0,'mine',2],[0,'drill',1],[0,'park',1],[0,'market',1],[0,'stall',2],[0,'stall',2]])devPut(pi,t,l);devBalance(160);s.t=1500;return s}
// the astronaut scenario: Luna, Mars, Europa and Venus already have theirs; Ceres, Titan and Gaia still wait for the ship
function devAstro(){const s=devInterplanetary(),S0=S;S=s;try{for(const pi of[0,1,2,7]){openWorld(pi);const[x,y]=landSpot(pi);s.pl[pi].astro={x,y};clearMist(pi,x,y,3)}s.exp=1}finally{S=S0}return s}
function devInterplanetary(){const s=devMetropolis();
 Object.assign(s,{stage:5,t:14000,cr:150000,mi:30000,rs:3200,glass:150,alloy:150,cool:100,cer:100,circ:120,hull:80,cryo:60,he:300,sulf:200,bio:150,grav:300,nextEv:s.t+400,mis:devGoal('Reach the Interplanetary stage')});
 for(const pi of[0,1,2,3])s.pl[pi].size=Math.max(s.pl[pi].size,12);
 for(const[pi,sz,tr]of[[4,8,'seas'],[5,8,'lush'],[6,8,'dense'],[7,12,'still']]){s.pl[pi].col=true;s.pl[pi].size=sz;s.pl[pi].scan=tr;if(pi!==7)s.pl[pi].grid[START]={t:'hab',l:1,dis:0}}
 // Venus: a block of Platforms with a Habitat on one
 for(let y=1;y<6;y++)for(let x=1;x<6;x++)s.pl[7].plat[y*MW+x]=1;s.pl[7].grid[2*MW+2]={t:'hab',l:1,dis:0};
 for(const[pi,t,l]of[[0,'spire',3],[0,'spire',3],[1,'spire',3],[2,'spire',2],[0,'terra',2],[2,'terra',2],[0,'gex',1],[0,'qins',2],[3,'reactor',3],[3,'reactor',3]])if(B[t])devPut(pi,t,l);
 devChain(4,'ext',2,false);devChain(5,'ext',2,false);devChain(6,'ext',2,false);for(const pi of[4,5,6])devPut(pi,'cargo',2);
 s.tut=Object.fromEntries(Object.keys(TUTS).map(k=>[k,1]));devBalance(5200);s.t=14000;return s}
// the Warp Gate placed on Luna: k stages done, the next one started with some of its crystals in
function devGate(s,k,got){const p=s.pl[0];for(let y=1;y<p.size;y++)for(let x=0;x+1<p.size;x++){const i=y*MW+x;if(bigSpaceWhy('gate',0,i))continue;p.grid[i]={t:'gate',l:1,dis:0};
  s.gate={stage:k,on:true,got:got||{}};return i}return null}
// the Gate waiting on another world: 1 = Ignition under way, Gaia's relay fed but not linked to Luna; 2 = Coolant loop to start, no Abyss Pearl
function devSupply(n){const s=devInterplanetary(),S0=S;S=s;try{let id=Math.max(0,...s.pl.flatMap(p=>p.grid.filter(Boolean).map(g=>g.id||0)))+1;const gi=devGate(s,n===1?4:2,{});s.pl[0].grid[gi].id=id++;
 if(n===1){s.stage=6;s.mis=devGoal('Open the Warp Gate (Ignition)');s.cr=Math.max(s.cr,5e5);const lu=devPut(0,'orb',3),ga=devPut(5,'orb',2);const L=s.pl[0].grid[lu],G=s.pl[5].grid[ga];L.id=id++;G.id=id++;
  const x=s.pl[5].grid.find(g=>g&&g.t==='ext');if(x){if(!x.id)x.id=id++;s.beams.push({f:x.id,t:G.id})}s.beams.push({f:L.id,t:s.pl[0].grid[gi].id})}
 else{s.gate.on=false;s.mis=devGoal('Warp Gate stage 3: Coolant loop');Object.assign(s,{cr:Math.max(s.cr,4e5),cryo:300,pearl:0})}return s}finally{S=S0}}
// the open world on Luna with a patch of ring 2 still in mist (rings 1-2 are explored in devOpen), for the closed-tile reasons
function devShut(){const s=devOpen(),S0=S;S=s;try{const a=fogA(0).slice(),cx=MW/2+13,cy=MW/2;for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++)a[y*MW+x]=0;fogSave(0,a);s.cur=0;return s}finally{S=S0}}
function labShut(){S.cur=0;renderAll();const L=zoomSteps();view.z=L[0];view.cx=mapW()/2;view.cy=mapH()/2;clampView();sel='hab';moving=null;renderBuild()}
// Io from the open-world start, with the astronaut beside the farthest explored deposit nobody has built on
function devFarBuild(){const s=devOpen(),S0=S;S=s;try{s.cur=3;const F=window.__SC.rare.finds(3).L.filter(f=>f.k==='d'&&f.r===2&&!s.pl[3].grid[f.i]);let best=F[0],bd=-1;
 for(const f of F){const[x,y]=tileXY(f.i),d=Math.abs(x-MW/2)+Math.abs(y-MW/2);if(d>bd){bd=d;best=f}}
 if(best){const[x,y]=tileXY(best.i);s.pl[3].astro={x:x-1,y};s.labFar=best.i}return s}finally{S=S0}}
// two Orbital Relays: Europa's (fed by its Ice Harvester) linked to Luna's, which is full of Rare Metals nothing there takes
function devOrbJam(s){const S0=S;S=s;try{const lu=devPut(0,'orb',3),eu=devPut(2,'orb',1),h=s.pl[2].grid.findIndex(g=>g&&g.t==='ice');let id=Math.max(0,...s.pl.flatMap(p=>p.grid.filter(Boolean).map(g=>g.id||0)))+1;
 const L=s.pl[0].grid[lu],E=s.pl[2].grid[eu];L.id=id++;E.id=id++;L.in={rm:90};E.buf=30;s.olinks=[{f:E.id,t:L.id}];if(h>=0){const H=s.pl[2].grid[h];if(!H.id)H.id=id++;s.beams.push({f:H.id,t:E.id})}return{lu,eu,h}}finally{S=S0}}
// a megaproject placed on Luna with its first stage under way
function devMega(s,t){const p=s.pl[0];for(let y=2;y<p.size;y++)for(let x=0;x+2<p.size;x++){const i=y*MW+x;if(bigSpaceWhy(t,0,i))continue;p.grid[i]={t,l:1,dis:0};s.mp=s.mp||{};s.mp[t]={stage:0,on:true,got:{}};return i}return null}
const labCard=c=>s=>{s.chap=c-1;s.tut=s.tut||{};s.tut.chapters=1;return s};
const LABS={
 splash:['Opening','DN Labs splash','After you tap to begin, the splash plays again: the logo fades in with "A DN Labs Game", about 3.75 s; tap or click skips it. (On a real start it comes before the start screen, and not when you return from the background.) Open the scenario again to replay',()=>{const s=devSettlement();return s},()=>{showSplash()}],
 intro:['Opening','New game intro','A clean new game: 3 short screens (Next, Skip), no 3.1 line; then the first guide "Your first Extractor" straight away, with no other card in between',()=>{const s=newState();S=s;return s}],
 intro31:['Opening','New game intro with a 3.1 colony','The first screen also says "Your 3.1 colony is saved in Menu → 3.1 archive."; Menu → 3.1 archive shows the old colony',()=>{const s=newState();S=s;s._v31=1;return s}],
 quartz:['Mining','One Extractor keeps one Lab fed','Chapter 1: the deposit is already empty, its level 1 Extractor beams into a level 1 Research Lab. Over a few minutes the Lab stays "Fed by beam: +25%". Open the Trade Hub: most offers ask for Minerals, Food or Oxygen, not Lunar Quartz',()=>{const s=newState();S=s;Object.assign(s,{seen:window.GAME_VERSION,stage:1,t:900,cr:1500,mi:300,fo:600,ox:600,rs:100,music:false,nextEv:1300,nextOffer:902,mis:devGoal('Build a Research Lab')+1});const e=devPut(0,'ext',1),l=devNear(0,e);s.pl[0].grid[l]={t:'lab',l:1,dis:0,feed:2};s.pl[0].grid[e].id=1;s.pl[0].grid[l].id=2;s.beams.push({f:1,t:2});const[x,y]=tileXY(e);s.pl[0].dep={[depKey(0,x,y)]:0};for(const t of['solar','hab','farm','oxy','market'])devPut(0,t);return s}],
 mapfull:['World','Map full → Expand','A Colony whose 6×6 Luna is full, after exploring: the bottom button says "Expand" with its price (not "Max") and is lit; a "Map full → Expand" chip sits on the map; either one opens the Expand window. Tap the goal banner at Colony for how to raise research',()=>{const s=newState();S=s;Object.assign(s,{seen:window.GAME_VERSION,stage:1,t:900,cr:3000,mi:300,fo:300,ox:300,rs:340,music:false,nextEv:1300,mis:devGoal('Expand Luna to 8×8')-1});const K=['hab','solar','farm','oxy'],p=s.pl[0];let n=0;for(let y=0;y<p.size;y++)for(let x=0;x<p.size;x++){const i=y*MW+x;if(!p.grid[i]&&!isDepo(0,x,y))p.grid[i]={t:K[n++%4],l:1,dis:0}}openWorld(0);return s}],
 calm:['World','Calmer screen at the start (4.0.4)','A fresh Outpost: the resource cards show only Credits, Minerals, Food, Oxygen, colonists and energy (Research, Happiness and Lunar Quartz come later); the build bar ends with one "Next: …" card instead of every locked building; no Layout button yet; Goals has no Visitors, Offers or Network sections yet',()=>{const s=newState();s.seen=window.GAME_VERSION;S=s;return s}],
 demolish:['World','Demolish many at once (4.0.3)','A full Colony on Luna: tap Layout, tap a few buildings, then Demolish. The button asks once more with the count and the credits back; the second tap removes them all. The Warp Gate and megaprojects are never removed',()=>{const s=newState();S=s;Object.assign(s,{seen:window.GAME_VERSION,stage:1,t:900,cr:3000,mi:300,fo:300,ox:300,rs:340,music:false,nextEv:1300,mis:devGoal('Expand Luna to 8×8')-1});const K=['hab','solar','farm','oxy'],p=s.pl[0];let n=0;for(let y=0;y<p.size;y++)for(let x=0;x<p.size;x++){const i=y*MW+x;if(!p.grid[i]&&!isDepo(0,x,y))p.grid[i]={t:K[n++%4],l:1,dis:0}}return s}],
 steps:['Chapters','One target: steps to the next stage (4.0.3)','Early Colony: the stage bar says "Next stage: Settlement" and the goal banner starts with "Step x/y to Settlement". On the "Reach the Settlement stage" goal it says "Last step to Settlement" with the requirements under it',()=>{const s=newState();S=s;Object.assign(s,{seen:window.GAME_VERSION,stage:1,t:900,cr:1500,mi:300,fo:600,ox:600,rs:100,music:false,nextEv:1300,mis:devGoal('Build a Research Lab')});return s}],
 track:['Events','Long requests in Track','Two visitor requests with long names and big amounts are running: in the Track panel (bottom left on PC) each timer stays inside the panel, on phone and PC',()=>{const s=devStarCity();s.rm=4200;s.mag=80;s.rid=2;s.reqs=[{id:1,kind:'sci',name:VNAMES[0],k:'rm',need:12500,left:540,T:600,rew:{cr:900}},{id:2,kind:'trader',name:VNAMES[1],k:'mag',need:25000,left:3599,T:3600,rew:{cr:900}}];return s}],
 ch1:['Chapters','Chapter 1 start (new game)','The new game intro, then the guides; the first guides lead to an O2 Generator and a Hydro Farm',()=>{const s=newState();s.seen=window.GAME_VERSION;S=s;return s}],
 ch2:['Chapters','Chapter 2 start (Settlement)','The chapter 2 card "Red & Ice" shows; Mars, Europa and Ceres can be scanned and colonized; Relay, Splitter, Merger in the build bar; Explore opens ring 1',()=>labCard(1)(devSettlement())],
 ch3:['Chapters','Chapter 3 start (Star City)','The chapter 3 card "Fire & Forge"; Refinery and Fabricator can be built',()=>labCard(2)(devStarCity())],
 ch4:['Chapters','Chapter 4 start (Metropolis)','The chapter 4 card "Living Worlds"; Venus and Gaia can be colonized; Orbital Relay, districts, Planet Boost',()=>labCard(3)(devMetropolis())],
 ch5:['Chapters','Chapter 5 start (Interplanetary)','The chapter 5 card "Beyond"; the Warp Gate and the Space Elevator can be placed on Luna',()=>labCard(4)(devInterplanetary())],
 open:['World','Open world (Metropolis)','Explore (E): the astronaut walks, mist clears; rare deposits mined; a Merger on Luna; the Luna boost is on',()=>devOpen()],
 farbuild:['World','Build where you explored','On Io the astronaut stands far out in the explored ring, next to a rare deposit (Explore is on). Press Explore to leave: the camera stays with the astronaut. Then pick Crystal Extractor and build it on the deposit right there',()=>devFarBuild(),()=>{enterExplore()}],
 shut:['World','Why can\'t I build here?','Placing a Habitat Pod on Luna, zoomed out. Closed ground is tinted by reason: amber = Expand the map, red = a ring that opens at a later stage, blue = mist (explore it first). Tap a tinted tile (or hover it on PC): it says why',()=>devShut(),()=>labShut()],
 venus:['World','Venus platforms','On Venus: tap Platform, press and drag over the clouds (a cost label follows); buildings stand only on Platforms; upkeep is doubled',()=>{const s=devInterplanetary();s.cur=7;s.cr=60000;return s}],
 merge:['Beams','Merger with a too-weak beam','The Merger on Luna has a badge "output beam too weak"; tap its beam, Upgrade it: more gets through and the badge goes',()=>{const s=devStarCity();s.lq=300;const p=s.pl[0],ok=(x,y)=>x>=0&&y>=0&&x<p.size&&y<p.size&&!p.grid[y*MW+x]&&!isDepo(0,x,y);   // a free spot with 5 free tiles around it
   const m=(()=>{for(let i=0;i<MW*MW;i++){const[x,y]=tileXY(i);if(ok(x,y)&&[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]].filter(([a,b])=>ok(x+a,y+b)).length>=5)return i}})();if(m===undefined)return s;
   s.pl[0].grid[m]={t:'merge',l:1,dis:0};const ins=[];for(let k=0;k<4;k++){const j=devNear(0,m);if(j===undefined)break;s.pl[0].grid[j]={t:'store',l:3,dis:0,st:300};ins.push(j)}const o=devNear(0,m);
   if(o!==undefined)s.pl[0].grid[o]={t:'store',l:3,dis:0,st:0};reindex();for(const j of ins)s.beams.push({f:s.pl[0].grid[j].id,t:s.pl[0].grid[m].id});if(o!==undefined)s.beams.push({f:s.pl[0].grid[m].id,t:s.pl[0].grid[o].id});return s}],
 meteor:['Events','Meteor shower hits now','About 3 s after you start, a meteor shower lands on Luna\'s busiest spot, close up: meteors fall with fiery trails, then a flash, a ring, a short shake, scorch marks and the damage badges',()=>devStarCity(),()=>labDisaster(3,true)],
 damaged:['Events','Damaged buildings','Three buildings on Luna were just hit by meteors, close up: each is cracked and smoking with a wrench badge. Tap a badge: Damaged by meteors: needs repair, with a Repair button',()=>devStarCity(),()=>labDamaged()],
 dz:['Events','A disaster about to hit','About 10 s after you start: a red zone on Luna\'s busiest spot and a countdown; move buildings off it, or repair them after (badges)',()=>devStarCity(),()=>labDisaster()],
 vis:['Events','A visitor with a request','A trader arrives (Goals shows "!"): tap them, Accept; the request shows in Track and pays out when you have the amount',()=>devStarCity(),()=>devVisitor('trader','req')],
 ...Object.fromEntries((typeof GAMES!=='undefined'?Object.keys(GAMES):[]).map(g=>['mg_'+g,['Mini-games','Mini-game: '+GAMES[g].n,'It opens straight away: intro card, countdown, play, results with a medal and the reward',()=>GAMES[g].st>=3?devMetropolis():devStarCity(),()=>mgOpen(g)]])),
 gate:['Warp Gate','The Warp Gate at stage 4','The Gate on Luna is on stage 4 (Power core): above it on the map a panel shows Helium-3 400 / 1,000 with a bar and a green ✓ Magma Crystals 800 (complete); a megaproject shows the same. Tap the Gate for its window: Ignition needs the Galactic Hub',()=>{const s=devInterplanetary();devGate(s,3,{he:400,mag:800});return s},()=>{const e=gateAt();if(!e)return;const[x,y]=tileXY(e.i);view.cx=x*TS+TS;view.cy=TOP+y*TS-20;const L=zoomSteps();view.z=L[Math.max(0,L.length-2)];clampView()}],
 away:['Saves','A fresh "While you were away" report','Tap to begin: the "While you were away" window (1 h 30 min away) lists what the chains mined and made; then the away guide',()=>{const s=devStarCity();s.tut=Object.fromEntries(Object.keys(TUTS).map(k=>[k,1]));s.tut.away=0;s._away=5400;return s}],
 arch:['Saves','A 3.1 save being archived','A new game starts (intro); Menu → 3.1 archive shows the old colony (stage, colonists, time) with Copy code / Download',()=>{const s=newState();s.seen=window.GAME_VERSION;S=s;s._v31=1;return s}],
 refill:['Mining','Deposit refill by Extractor level','Luna: two Extractors on empty deposits, one level 3 and one level 1. Tap each: the level 3 one says "refills 0.34/s", the level 1 one "0.2/s (level 2: 0.26/s)"; its deposit gauge climbs slower',()=>{const s=devStarCity();let n=0;s.pl[0].grid.forEach((g,i)=>{if(g&&g.t==='ext'){g.l=n++?1:3;const[x,y]=tileXY(i);const k=depKey(0,x,y);if(k)s.pl[0].dep[k]=0}});return s}],
 trader:['Events','The crystal trader','A "Crystal Trader" window: one batch of one world\'s crystal for a high price, delivered into that world\'s Storages. Buy: credits drop and the Storages fill; No thanks closes it. It comes at most once every 40 minutes, from Star City',()=>{const s=devStarCity();s.cr=60000;s.pl[0].grid.forEach(g=>{if(g&&g.t==='store')g.st=0});s.lq=0;return s},()=>window.__SC.trader.crystalTrader(true)],
 gatebio:['Warp Gate','Gate needs a crystal from another world','Galactic Hub; the Gate\'s last stage (Ignition) is under way and needs Bio-Spores. Gaia has an Orbital Relay fed by its Extractor, but it is not linked to Luna. Tap the Gate: "Where it comes from" says to link Gaia\'s relay to Luna, and Go to Gaia takes you to the relay',()=>devSupply(1)],
 gatepearl:['Warp Gate','Gate needs a rare mineral','The Gate\'s stage 3 (Coolant loop) is ready to start but you have no Abyss Pearl. Tap the Gate: "Where it comes from" says it is found by exploring Europa\'s rings, and Explore Europa takes you there with the astronaut out',()=>devSupply(2)],
 gatelq:['Warp Gate','Gate Foundation from Storage','Gate stage 1 (Foundation) is under way and needs 500 Lunar Quartz. Tap the Gate: "Take … from Storage" moves the quartz in Luna\'s Storages into it at once (the Lunar Quartz count at the top drops); beams still work too',()=>{const s=devInterplanetary();devGate(s,0,{});s.pl[0].grid.forEach(g=>{if(g&&g.t==='store')g.st=Math.min(stCap(g),150)});return s}],
 pace:['Balance','Early pacing (Colony stage)','An 8x8 Luna at Colony. Tap the map edge / Expand: 10x10 is offered already (2,500 credits). The stage bar: Settlement needs 250 colonists and 2,500 research. Tap Credits: taxes and buildings earn 25% less until Metropolis',()=>{const s=devSettlement();Object.assign(s,{stage:1,cr:3000,rs:300,mis:devGoal('Reach the Colony stage')+1});return s}],
 placing:['World','Placing on phone','A Settlement short of energy and workers, Research Lab selected. On a phone: one line at the top of the map (icon, name, cost in red because you cannot pay, "⚡ short" and "👷 unfilled" in red), never on the tiles; "Building" hint and Day clock are gone while it shows. Tap the line: the whole card opens (with Track); tap it again, or tap the map (nothing gets built), to close. Pick Solar Array (green), Habitat Pod, Crystal Extractor; ✕ cancels. On PC the card stays at the bottom right as before',()=>{const s=devSettlement();S=s;s.cr=120;return s},()=>{const g=S.pl[0].grid;for(let i=0;i<g.length&&calc().enP-calc().enC>-3;i++)if(g[i]&&B[g[i].t].en>0)g[i]=null;reindex();S.pop=Math.min(S.pop,12);S._c=calc();renderAll();sel='lab';renderBuild();bcardShow()}],
 astronaut:['World','Astronaut: every pose','Explore is on at Luna: it wakes (light blinks, stretch), stands, and walks where you tap. Tap Explore to sit it down ("zzz", light dim), again to wake it. Mars and Europa: it is already there. Venus: jet pack. Titan, Gaia or Ceres: the first Explore there shows the ship landing and the drop',()=>devAstro(),()=>{enterExplore()}],
 ring1:['Balance','Ring 1 at Settlement','Settlement colony: tap Explore. The astronaut can walk into ring 1 around the 8x8 core now (before: Star City); its deposits and rare finds are there. Ring 2 still says "Reach Metropolis"',()=>devSettlement()],
 megalq:['Warp Gate','Space Elevator quartz from Storage','The Space Elevator (Luna) has stage 1, Anchor, under way: 0 / 600 Lunar Quartz. Tap it: "Take … from Storage" moves the quartz in Luna\'s Storages in at once',()=>{const s=devInterplanetary();devMega(s,'elev');s.pl[0].grid.forEach(g=>{if(g&&g.t==='store')g.st=Math.min(stCap(g),200)});return s}],
 hap:['Balance','Happiness causes','A Metropolis colony with too few jobs. Tap Happiness: "Lowers it" shows the causes in points (Not enough jobs, x% out of work, −N) and "Heading for N%". Crowding (−5) only counts when nothing else is wrong',()=>devMetropolis(),()=>resInfo('hap')],
 fresh:['Balance','Fresh start (pacing test)','A new game in the lab save, for timing real play. The lab bar shows the minutes of play to Settlement and Star City (time away or paused doesn\'t count). To carry on another day, open localhost:8765/?lab=1&dev=1: the lab save is kept until you open another scenario',()=>{const s=newState();s.seen=window.GAME_VERSION;S=s;return s}],
 tf:['Terraforming','Terraform Mars','A Metropolis colony with 40 M credits, on Mars. Tap Mars\'s i (on its tab): "Terraforming · stage 0/3" and a button "Terraform stage 1 · 2M · 10 min". Tap it: 2 M credits go, "Stage 1 under way · done in 10 min" with a bar',()=>{const s=devMetropolis();s.cr=4e7;s.cur=1;return s}],
 tfdone:['Terraforming','Terraforming finishes','Mars at stage 2 of 3, with stage 3 finishing 20 s after the game starts. The Mars ground is already greener; after 20 s a toast "Mars terraformed: stage 3/3", the ground greener still, and Mars\'s i says dust storms and meteor showers are 75% weaker',()=>{const s=devMetropolis();s.cur=1;s.tf={1:{k:2,end:0}};return s},()=>{S.tf[1].end=Date.now()+20000;planetInfo(1)}],
 orbjam:['Mining','Orbital Relay with a stuck crystal','Interplanetary: Luna\'s Orbital Relay is full of Rare Metals (90) that nothing on Luna uses, and Europa\'s relay (fed by its Ice Harvester) is linked to it. Tap the Luna relay: Cryo Ice still arrives (before: a full relay blocked every other crystal)',()=>{const s=devInterplanetary();devOrbJam(s);return s}],
 skip:['Saves','Goals skipped by an update (older save)','Goals: the 6b goals before "Colonize Venus" show "SKIPPED" (grey, not ✓); build a Merger and its row turns ✓',()=>{const s=devMetropolis();s.gv=4;s.mis=GOAL_ORDER4.indexOf('Colonize Venus');delete s.gskip;s.pl[0].grid.forEach((g,i)=>{if(g&&g.t==='merge')s.pl[0].grid[i]=null});return s}]};
// a 3.1 colony as the 3.1 game saved it (format 1)
function lab31(){const pl=[0,1,2,3,4,5].map(i=>({grid:new Array(400).fill(null),size:i?6:12,col:i<2,stock:0,scan:null}));pl[0].grid[42]={t:'hab',l:3,dis:0};pl[0].grid[43]={t:'reactor',l:2,dis:0};pl[1].grid[42]={t:'hab',l:1,dis:0};
 return{v:1,ver:'3.1.2',cr:42000,mi:5100,fo:900,ox:900,rs:2100,pop:1650,hap:71,pl,cur:0,stage:3,mis:24,t:5*3600+1200,when:Date.now()-86400000,rank:0,mega:{},won:false}}
function labLoad(k){if(started&&!LAB)save();save=()=>{};   // keep the real colony as it is now, then nothing more is saved from this page
 const L=LABS[k],s=L[3]();reindex();s.v=SAVE_V;if(!/^(ch|intro)/.test(k)){s.chap=window.__SC.ch.chNow();if(k!=='away')s.tut=Object.fromEntries(Object.keys(TUTS).map(q=>[q,1]))}
 if(labGuides()){const own=k==='fresh'||k==='ch1'||/^intro/.test(k)?Object.keys(TUTS):(LAB_TUT[k]||[]);s.tut=Object.fromEntries(Object.keys(TUTS).filter(q=>!own.includes(q)).map(q=>[q,1]))}   // the toggle: this scenario's own guides show, as for a new player   // only the chapter scenarios show a chapter card
s.nextEv=s.t+300;s.vNext=k==='vis'?0:s.t+150;   // no random event or visitor in the first minutes
s.when=Date.now()-(s._away||0)*1000;const v31=s._v31;delete s._away;delete s._v31;
 for(const q of['sclab_save','sclab_save_backup','sclab_save_31','sclab_save_v2map'])localStorage.removeItem(q);
 localStorage.setItem('sclab_save',v31?JSON.stringify(lab31()):saveJSON(s));
 localStorage.setItem(LAB_CUR,k);sessionStorage.setItem(LAB_GO,k);
 location.href=labURL(true)}
// the folder's own address, never index.html: some local servers (npx serve) redirect index.html to / for good and drop ?lab=1,
// and the browser keeps that redirect even after switching servers (Boss, 17 Dec 2026: scenarios opened his normal game)
function labURL(lab){const d=new URLSearchParams(location.search).get('dev')==='1';return location.pathname.replace(/[^/]*$/,'')+(lab?'?lab=1'+(d?'&dev=1':''):(d?'?dev=1':''))}
function labPage(){const G={};for(const[k,v]of Object.entries(LABS))(G[v[0]]=G[v[0]]||[]).push([k,v]);
 modal(`<h2>${ic('target')} Test Lab</h2><p style="font-size:13px">Each scenario opens in the lab's own save. Your real save is never touched; Leave (top bar) goes back to it.</p>
 <div class="row2"><button class="btn${labGuides()?' g':''}" id="labGd">${labGuides()?'✓ ':''}Show guides as a new player: ${labGuides()?'On':'Off'}</button></div><p style="font-size:12px;color:#94A3B8">On: the guides a scenario is about appear just in time, one at a time (Fresh start and Chapter 1: every guide). Off: no guides.</p>
 ${Object.entries(G).map(([g,L])=>`<div class="sec">${g}</div><div class="brk">${L.map(([k,v])=>`<div class="tap" data-lab="${k}"><span><b>${v[1]}</b><br><span style="font-size:12px;color:#94A3B8">Check: ${v[2]}</span></span><span class="v">Open</span></div>`).join('')}</div>`).join('')}
 <div class="row2">${LAB_ON?'<button class="btn red" id="labLeave">Leave the lab</button>':''}<button class="btn" data-close>Close</button></div>`);
 document.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>labLoad(b.dataset.lab));$('labGd').onclick=()=>{localStorage.setItem('sclab_guides',labGuides()?'0':'1');labPage()};const lv=$('labLeave');if(lv)lv.onclick=labLeave}
function labLeave(){save=()=>{};location.href=labURL(false)}
// three buildings on Luna's busiest spot damaged by meteors, close up
function labDamaged(){let best=null,bn=-1;S.pl[0].grid.forEach((g,i)=>{if(!g)return;const n=around(0,i,1).filter(j=>S.pl[0].grid[j]).length;if(n>bn){bn=n;best=i}});
 S.cur=0;renderAll();around(0,best,1).filter(j=>S.pl[0].grid[j]&&!B[S.pl[0].grid[j].t].wonder).slice(0,3).forEach(j=>{const g=S.pl[0].grid[j];g.dmg=1;g.hit='meteor';g.dis=1});
 const[x,y]=tileXY(best);view.cx=x*TS+TS/2;view.cy=TOP+y*TS;const L=zoomSteps();view.z=L[L.length-1];clampView();if(typeof probScan==='function')probScan()}
// the disaster scenario: once the game has started, a meteor shower warning hits Luna's busiest spot in 10 s
function labDisaster(sec=10,close=false){let best=null,bn=-1;S.pl[0].grid.forEach((g,i)=>{if(!g)return;const n=around(0,i,1).filter(j=>S.pl[0].grid[j]).length;if(n>bn){bn=n;best=i}});
 S.cur=0;renderAll();S._dz={k:'meteor',pi:0,c:best,tiles:around(0,best,1),at:S.t+10};const[x,y]=tileXY(best);view.cx=x*TS+TS/2;view.cy=TOP+y*TS;clampView();dzBanner()}
// in the lab: the bar on top, and the scenario's start action once the game runs
const LAB_ON=LAB&&DEV;   // LAB: ?lab=1 (js/engine.js)
if(LAB_ON){const k=localStorage.getItem(LAB_CUR),L=LABS[k];
 const bar=document.createElement('div');bar.id='labbar';bar.innerHTML=`<b>TEST LAB</b><span class="lt">${L?`${L[1]} · <i>${L[2]}</i>`:'Lab save'}</span><button id="labS">Scenarios</button><button id="labL">Leave</button><button id="labX" aria-label="Fold">–</button>`;
 document.body.appendChild(bar);$('labS').onclick=labPage;$('labL').onclick=labLeave;$('labX').onclick=()=>bar.classList.toggle('fold');
 const go=sessionStorage.getItem(LAB_GO);sessionStorage.removeItem(LAB_GO);
 // a scenario just chosen starts at once, without the opening scene (sound wakes up on the first tap)
 if(go)addEventListener('load',()=>setTimeout(()=>{if(started)return;begin();const w=()=>{if(AC&&AC.state==='suspended')AC.resume()};addEventListener('pointerdown',w,{once:true});addEventListener('keydown',w,{once:true})},50));
 if(go&&LABS[go]&&LABS[go][4]){const iv=setInterval(()=>{if(typeof started==='undefined'||!started)return;clearInterval(iv);setTimeout(()=>{closeModal();LABS[go][4]()},600)},200)}}
window.__SC.dev={DEV,IN_PREVIEW,DEV_SAVES,devLoad,devStarCity,devMetropolis,devSettlement,devInterplanetary,LABS,labLoad,labPage,LAB_ON,lab31};
