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
 const s=DEV_SAVES[k][2]();reindex();s.when=Date.now();s.v=SAVE_V;
 if(k==='dz'){s.tut=Object.fromEntries(Object.keys(TUTS).map(q=>[q,1]));delete s.tut.disaster}
 localStorage.setItem(DEV_KEY,saveJSON(s));localStorage.removeItem(DEV_KEY+'_backup');
 if(k==='dz')sessionStorage.setItem(DEV_FLAG,'1');else sessionStorage.removeItem(DEV_FLAG);
 if(IN_PREVIEW)location.reload();else location.href='preview/'+(location.search.includes('dev=1')?'?dev=1':'')}
function devPage(){modal(`<h2>${ic('gear')} Dev: jump saves</h2><p style="font-size:13px">Loads a ready-made colony into the <b>preview</b> save${IN_PREVIEW?'':' and opens the preview build'}. Your real save is never touched.</p>
 <div class="brk">${Object.entries(DEV_SAVES).map(([k,[n,d]])=>`<div class="tap" data-dev="${k}"><span><b>${n}</b><br><span style="font-size:12px;color:#94A3B8">${d}</span></span><span class="v">Load</span></div>`).join('')}</div>
 ${typeof GAMES!=='undefined'?`<div class="sec">Mini-games</div><div class="row2 devrow">${Object.keys(GAMES).map(g=>`<button class="btn g" data-devplay="${g}">${ic('play')}Play: ${GAMES[g].n}</button>`).join('')}</div>`:''}
 ${typeof VK!=='undefined'?`<div class="sec">Spawn visitor</div><div class="row2 devrow">${Object.keys(VK).map(k=>`<button class="btn" data-devvis="${k}">${VK[k].n}</button>`).join('')}</div>
 <div class="row2"><label style="font-size:13px;display:flex;gap:8px;align-items:center"><span>Offer:</span><select id="devOffer" style="font-size:13px"><option value="req">a request</option><option value="game">a mini-game (if that visitor has one)</option></select></label></div>`:''}
 <div class="row2"><button class="btn" data-close>Close</button></div>`);
 document.querySelectorAll('[data-dev]').forEach(b=>b.onclick=()=>devLoad(b.dataset.dev));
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
  S.cur=0;renderAll();S._dz={k:'meteor',pi:0,c:best,tiles:around(0,best,1),at:S.t+10};const[x,y]=tileXY(best);view.cx=x*TS+TS/2;view.cy=TOP+y*TS;clampView();dzBanner()},200)}
window.__SC.dev={DEV,IN_PREVIEW,DEV_SAVES,devLoad,devStarCity,devMetropolis};
