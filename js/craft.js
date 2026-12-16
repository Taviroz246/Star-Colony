// ================= STAR COLONY 3.5: crafting (Stage 3, chapter 3 "Fire & Forge") =================
// Refinery: fed by beam with its planet's crystal, it refines 2 crystals into 1 material, which goes to the colony's
// stock (like credits): Luna Lunar Quartz -> Glass, Mars Rare Metals -> Alloy, Europa Cryo Ice -> Coolant,
// Io Magma Crystals -> Ceramics. Fabricator: one chosen recipe, from colony stock: Circuits = Glass + Alloy,
// Hull Plates = Alloy + Ceramics, Cryo Cores = Coolant + Glass. Parts are needed by tier-3/4 buildings and the Warp Gate.
// Both run with the automated chains, so they also work during the "While you were away" catch-up.
const REFINE={lq:'glass',rm:'alloy',ice:'cool',mag:'cer'};                 // crystal -> material
const RECIPE={circ:['glass','alloy'],hull:['alloy','cer'],cryo:['cool','glass']};   // part -> its two materials
const MATS=['glass','alloy','cool','cer'],PARTS=['circ','hull','cryo'],CRAFT=[...MATS,...PARTS];
Object.assign(RN,{glass:'Glass',alloy:'Alloy',cool:'Coolant',cer:'Ceramics',circ:'Circuits',hull:'Hull Plates',cryo:'Cryo Cores'});
Object.assign(I,{
 glass:'<path d="M6 22L16 6l10 16z" fill="#bfefff" opacity=".85"/><path d="M16 6l10 16H16z" fill="#7fd8f0"/><path d="M10 20l5-8" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
 alloy:'<path d="M4 20l6-7h18l-6 7z" fill="#e2e8f0"/><path d="M4 20h18v6H4z" fill="#a8b4c8"/><path d="M22 20l6-7v6l-6 7z" fill="#6f7d96"/><path d="M8 16h10" stroke="#fff" stroke-width="1.5"/>',
 cool:'<path d="M16 3q9 11 9 17a9 9 0 0 1-18 0q0-6 9-17z" fill="#5fe0ff"/><path d="M12 20a4 4 0 0 0 4 4" stroke="#e6ffff" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
 cer:'<rect x="5" y="9" width="22" height="16" rx="2" fill="#e8a06a"/><path d="M5 15h22M5 20h22M12 9v16M20 9v16" stroke="#9a5a2e" stroke-width="1.6"/><path d="M5 9h22v3H5z" fill="#ffc890"/>',
 circ:'<rect x="6" y="6" width="20" height="20" rx="2" fill="#2f8f5a"/><rect x="11" y="11" width="10" height="10" fill="#1d3a2a"/><path d="M3 10h3M3 16h3M3 22h3M26 10h3M26 16h3M26 22h3M10 3v3M16 3v3M22 3v3M10 26v3M16 26v3M22 26v3" stroke="#ffd447" stroke-width="2"/>',
 hull:'<path d="M4 8h24v16H4z" fill="#9aa6bd"/><path d="M4 8h24v4H4z" fill="#d6dce8"/><circle cx="8" cy="18" r="1.6" fill="#4d5772"/><circle cx="24" cy="18" r="1.6" fill="#4d5772"/><path d="M4 24h24" stroke="#4d5772" stroke-width="2"/>',
 cryo:'<circle cx="16" cy="16" r="11" fill="#1e5a8a"/><circle cx="16" cy="16" r="7" fill="#5fe0ff"/><circle cx="16" cy="16" r="3" fill="#e6ffff"/><path d="M16 3v4M16 25v4M3 16h4M25 16h4" stroke="#bfefff" stroke-width="2"/>'});
// new save fields (safe defaults): the materials and parts
function craft35(s){for(const k of CRAFT)if(s[k]===undefined)s[k]=0;return s}
const _newState40=newState;newState=function(){return craft35(_newState40())};
const _upgradeSave40=upgradeSave;upgradeSave=function(s){return craft35(_upgradeSave40(s))};
craft35(S);
// parts in the costs of tier-3/4 buildings: Star City ones use Circuits / Cryo Cores (Luna, Mars, Europa); from
// Metropolis on Hull Plates too (they need Io's Ceramics); the Warp Gate needs all three
const PARTCOST={arc:{circ:8},port:{circ:12},uni:{circ:10},harv:{circ:15},terra:{cryo:15},spire:{circ:30,hull:15},gex:{circ:40,hull:10},
 qins:{circ:30,cryo:20},quant:{hull:25,cryo:25},ring:{hull:50,cryo:30},anti:{hull:40,cryo:40},dyson:{hull:100,circ:80,cryo:60},gate:{circ:150,hull:150,cryo:150}};
for(const t in PARTCOST)Object.assign(B[t].cost,PARTCOST[t]);

// ---------- what each building may take by beam, and its rate ----------
const refinedHere=pi=>REFINE[PLANETS[pi].u];
function craftTakes(g,pi){return g.t==='refin'&&!!refinedHere(pi)}          // used by canTake (js/v35.js)
const REF_IN=.6,FAB_RATE=.15;                                               // crystals in /s (2 -> 1), parts /s, at level 1
// every tick (with the automated chains): refineries turn their crystal into material, fabricators make parts
function craftTick(dt,w,r){each((g,pi)=>{if(g.dis>0)return;const d=B[g.t],k=LM[g.l]*w*(d.en<0?r:1)*(g._slow?.5:1)*(g._pb||1);   // _pb: Mars planet boost (js/rare.js)
 if(g.t==='refin'){const mat=refinedHere(pi);if(!mat){g._idle='Nothing to refine on '+PLANETS[pi].n;return}
  g.feed=g.feed||0;const use=Math.min(g.feed,REF_IN*k*dt);if(use<=1e-9){g._idle=`Needs ${RN[PLANETS[pi].u]} by beam`;g._craft=0;return}
  g.feed-=use;S[mat]+=use/2;g._craft=use/2/dt;S.net.refined=(S.net.refined||0)+use/2}
 else if(g.t==='fab'){const rec=RECIPE[g.rec||'circ'],[a,b]=rec,want=FAB_RATE*k*dt,can=Math.min(want,S[a],S[b]);
  if(can<=1e-9){g._idle=`Needs ${RN[a]} and ${RN[b]}`;g._craft=0;return}
  S[a]-=can;S[b]-=can;S[g.rec||'circ']+=can;g._craft=can/dt}})}
// after the beams, then the problem badges again so a refinery or fabricator that can't work shows one
const _mineTick40=mineTick;
mineTick=function(dt,w,r){_mineTick40(dt,w,r);craftTick(dt,w,r);probScan()};

// ---------- placing: a Refinery needs a crystal it can refine ----------
const _tileClick40=tileClick;
tileClick=function(i){if(sel==='refin'&&!P().grid[i]&&moving===null&&!layoutMode&&!beamMode&&!refinedHere(S.cur)){sfx('err');
  toast(`<b>Nothing to refine on ${PD().n} yet</b><br><span style="font-size:12px">Refineries work on Luna (Glass), Mars (Alloy), Europa (Coolant) and Io (Ceramics).</span>`);return}
 _tileClick40(i)};
window.__SC.tileClick=tileClick;

// ---------- the building window: recipe, input, output, recipe choice ----------
const _openTile40=openTile;
openTile=function(i){_openTile40(i);const g=P().grid[i];if(!g||(g.t!=='refin'&&g.t!=='fab'))return;const mv=$('tMove');if(!mv)return;const pi=S.cur;let h='';
 if(g.t==='refin'){const u=PLANETS[pi].u,m=refinedHere(pi);
  h=m?`<div class="sec">Refining</div><div class="brk"><div>${ic(u)}<span>${RN[u]} → ${RN[m]} (2 → 1)</span><span class="v">${ic(m)}${(g._craft||0).toFixed(2)}/s</span></div>
   <div>${ic(u)}<span>Waiting to refine: ${fmt(g.feed||0)} / ${feedCap(g)}</span></div><div>${ic(m)}<span>Colony stock: ${fmt(S[m])} ${RN[m]}</span></div></div>
   <p style="font-size:12.5px;color:#94A3B8">Beam ${RN[u]} into it from a Storage or an Extractor.</p>`:`<p class="neg">Nothing to refine on ${PLANETS[pi].n}.</p>`}
 else{const cur=g.rec||'circ';
  h=`<div class="sec">Recipe</div><div class="row2 recs">${PARTS.map(p=>`<button class="btn${p===cur?' g':''}" data-rec="${p}">${ic(p)}${RN[p]}</button>`).join('')}</div>
   <div class="brk"><div>${ic(RECIPE[cur][0])}${ic(RECIPE[cur][1])}<span>${RN[RECIPE[cur][0]]} + ${RN[RECIPE[cur][1]]} → ${RN[cur]}</span><span class="v">${ic(cur)}${(g._craft||0).toFixed(2)}/s</span></div>
   <div>${ic(RECIPE[cur][0])}<span>${fmt(S[RECIPE[cur][0]])} ${RN[RECIPE[cur][0]]} · ${fmt(S[RECIPE[cur][1]])} ${RN[RECIPE[cur][1]]} in stock</span></div><div>${ic(cur)}<span>Colony stock: ${fmt(S[cur])} ${RN[cur]}</span></div></div>`}
 mv.closest('.row2').insertAdjacentHTML('beforebegin',h);
 document.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>{g.rec=b.dataset.rec;sfx('click');save();openTile(i)})};

// ---------- materials and parts in the chips row under the top bar, once you have them ----------
const _renderRes40=renderRes;
renderRes=function(){_renderRes40();const u=$('uniq');if(!u)return;
 const made=new Set();each((g,pi)=>{if(g.t==='refin'&&refinedHere(pi))made.add(refinedHere(pi));if(g.t==='fab')made.add(g.rec||'circ')});
 for(const k of CRAFT)if(S[k]>=1||made.has(k))u.insertAdjacentHTML('beforeend',`<div class="u panel" data-k="${k}">${ic(k)}${fmt(S[k])}</div>`)};

// ---------- the building card: what the new buildings do ----------
const _bcardNotes40=bcardNotes;
bcardNotes=function(t){const L=_bcardNotes40(t);
 if(t==='refin'){const u=PLANETS[S.cur].u,m=refinedHere(S.cur);L.push(m?`${ic(u)}Beam ${RN[u]} in: 2 → 1 ${RN[m]} (colony stock)`:`${ic('map')}Nothing to refine on ${PD().n}`)}
 if(t==='fab')L.push(`${ic('circ')}Choose a recipe: Circuits, Hull Plates or Cryo Cores`);
 return L};

// ---------- guides: the first Refinery, the first Fabricator ----------
TUTS.refinery={n:'Refining Alloy on Mars',when:()=>S.stage>=B.refin.st&&S.pl[1].col&&countOn(1,'refin')===0,steps:[
 {text:'Star City buildings need <b>Circuits</b>, made from Glass (Luna) and Alloy (Mars). Start with Alloy: open <b>Mars</b>.',at:()=>$q('.pl[data-p="1"]'),done:()=>S.cur===1},
 {text:'Tap <b>Refinery</b> in the build bar.',at:()=>$q('.bb[data-t="refin"]'),done:()=>sel==='refin'||countOn(1,'refin')>0},
 {text:'Build it near your Rare Metal Drill and beam Rare Metals into it: 2 make 1 Alloy for the whole colony. Then do the same on Luna for Glass.',at:()=>null,btn:'Got it'}]};
// goals right after Star City: Alloy on Mars first, then Glass, then the first Circuits (before the Arcology needs them)
const SC_GOAL=GOALS.findIndex(m=>m[0]==='Reach the Star City stage');
GOALS.splice(SC_GOAL+1,0,
 ['Build a Refinery on Mars and make Alloy',()=>countOn(1,'refin')>0&&S.alloy>=1,{cr:1000,mi:150}],
 ['Build a Refinery on Luna and make Glass',()=>countOn(0,'refin')>0&&S.glass>=1,{cr:800,mi:100}],
 ['Make 8 Circuits in a Fabricator',()=>S.circ>=8,{cr:1200}]);
// saves from before these goals: anyone already past the Arcology goal keeps their place
function goalsV(s){if(!s.gv){if(s.mis>SC_GOAL+1)s.mis+=3;s.gv=1}return s}
const _newState42=newState;newState=function(){const s=_newState42();s.gv=1;return s};
// (upgradeSave fills missing fields from newState, so look at the save before that)
const _upgradeSave42=upgradeSave;upgradeSave=function(s){const had=!!(s&&s.gv),r=_upgradeSave42(s);if(r&&!had)r.gv=0;return goalsV(r)};
goalsV(S);
TUTS.fabricator={n:'Your first Fabricator',when:()=>count('refin')>0&&count('fab')===0&&S.stage>=B.fab.st,steps:[
 {text:'Turn materials into parts: tap <b>Fabricator</b>.',at:()=>$q('.bb[data-t="fab"]'),done:()=>sel==='fab'||count('fab')>0},
 {text:'Each Fabricator makes one part. Tap it to choose: Circuits, Hull Plates or Cryo Cores. Big buildings need parts.',at:()=>null,btn:'Got it'}]};
window.__SC.craft={REFINE,RECIPE,craftTick,PARTCOST};
// the away report also lists the materials and parts made while away
const _offlineRun40=offlineRun;
offlineRun=function(sec){const before=CRAFT.map(k=>S[k]),R=_offlineRun40(sec);if(R)CRAFT.forEach((k,j)=>{const d=S[k]-before[j];if(d>=1)R.got.push([k,d])});return R};
