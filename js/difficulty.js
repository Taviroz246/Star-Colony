// ================= STAR COLONY 3.5: difficulty (Stage 3) =================
// Rising cost: each extra building of a type costs 6% more (3% for homes, Solar Arrays, Market Stalls): costOf() in
//   js/engine.js. Upkeep: tier-3+ buildings (not wonders) cost credits every second; with no credits left they run
//   at half speed until there is money again (nothing is lost). Warehouse caps: minerals and refined materials /
//   parts have a generous cap that grows with the stage; Warehouses add room. From 90% a problem badge warns before
//   anything is lost. Colonists need 10% more food and oxygen per stage (needMul() in js/engine.js). Metropolis and
//   later stages need more colonists and research, plus parts delivered (STAGES in js/data.js).
const UPK_DIV=1500;                                                  // upkeep per second = cost / 1500, +50% per level
// Venus corrosion: every building there pays double (x1.5 with the Still winds trait), tier 1-2 included
function upkeepOf(g,pi){const d=B[g.t];if(!d||d.wonder||g.ruin)return 0;const u=(d.cost.cr||0)/UPK_DIV*(1+.5*(g.l-1));if(pi===7)return u*(trait(7,'still')?1.5:2);return d.st<3?0:u}
const WH_MI=[0,1500,4000,10000],WH_M=[0,300,800,2000];              // Warehouse room by level: minerals, materials
const CAPK=['mi',...CRAFT];
function capOf(k){let c=k==='mi'?2000+3000*S.stage:200+200*S.stage;const W=k==='mi'?WH_MI:WH_M;each(g=>{if(g.t==='wh'&&g.dis<=0)c+=W[g.l]});return c}
// which capped resource a building makes, when that stock is 90%+ full
function fullOf(g,pi){const d=B[g.t];let k=null;
 if(d.p&&d.p.mi>0)k='mi';else if(g.t==='refin')k=REFINE[PLANETS[pi].u]||null;else if(g.t==='fab')k=g.rec||'circ';
 g._fullK=k&&S[k]>=capOf(k)*.9?k:null;return g._fullK}

// ---------- every tick: upkeep, slow-down when broke, caps ----------
const _tick42=tick;
tick=function(dt){let U=0;each((g,pi)=>{const u=g.dis>0?0:upkeepOf(g,pi);U+=u;g._slow=!!(S._broke&&u>0)});
 const prev={};for(const k of CAPK)prev[k]=S[k];
 _tick42(dt);
 S.cr-=U*dt;if(S.rates)S.rates.cr=(S.rates.cr||0)-U;S._upk=U;
 if(S.cr<0){S.cr=0;S._broke=true}else if(S._broke&&S.cr>U*10)S._broke=false;
 for(const k of CAPK){const c=capOf(k);if(S[k]>c&&S[k]>prev[k])S[k]=Math.max(prev[k],c)}};
// the away catch-up respects the caps too
const _offlineRun42=offlineRun;
offlineRun=function(sec){const prev={};for(const k of CAPK)prev[k]=S[k];const R=_offlineRun42(sec);for(const k of CAPK){const c=capOf(k);if(S[k]>c&&S[k]>prev[k])S[k]=Math.max(prev[k],c)}return R};

// ---------- problem badges: out of credits for upkeep, stock nearly full ----------
Object.assign(GLY,{upk:['..###..','.#+++#.','#+#.#+#','#++#++#','#+#.#+#','.#+++#.','..###..'],
 full:['...#...','..###..','.#####.','...#...','#######','#+++++#','#######']});
Object.assign(PCOL,{upk:['#facc15','#fef9c3'],full:['#c084fc','#f3e8ff']});
const _fixers42=fixers;
fixers=function(kind,pi){if(kind==='full')return[['wh',`+${fmt(WH_MI[1])} minerals, +${WH_M[1]} materials room`]];
 if(kind==='upk')return[['stall',`+${B.stall.p.cr} credits/s`],...(count('market')?[]:[['market','sells crystals']])].filter(([t])=>B[t].st<=S.stage);return _fixers42(kind,pi)};
const _probText42=probText;
probText=function(g,i){if(g._prob==='upk')return['Out of credits for upkeep',`Upkeep is ${fmt(S._upk||0)} credits/s. Until there are credits again, buildings with upkeep run at half speed. Earn more credits:`];
 if(g._prob==='full'){const k=g._fullK||'mi',c=capOf(k),pct=Math.min(100,Math.floor(100*S[k]/c));return[`${RN[k]} ${pct}% full (${fmt(S[k])} / ${fmt(c)})`,`At the cap, new ${RN[k]} is lost. Build or upgrade a Warehouse for more room:`]}
 return _probText42(g,i)};

// ---------- the building card: next cost, upkeep, Warehouse room ----------
const _bcardNotes42=bcardNotes;
bcardNotes=function(t){const L=_bcardNotes42(t),d=B[t],n=count(t);
 if(n&&!d.wonder)L.push(`${ic('cr')}You have ${n}: each extra one costs ${Math.round(100*(RISE[t]??RISE_DEF))}% more`);
 const u=upkeepOf({t,l:1},S.cur);if(u)L.push(`${ic('cr')}Upkeep ${u<10?u.toFixed(1):fmt(u)} credits/s`);
 if(t==='wh')L.push(`${ic('mi')}Room: +${fmt(WH_MI[1])} minerals, +${WH_M[1]} of each material (more per level)`);
 return L};
// the Minerals card shows how full it is from 75%
const _renderRes42=renderRes;
renderRes=function(){_renderRes42();const c=capOf('mi'),k=S.mi/c,el=document.querySelector('#res .r[data-k="mi"] i');
 if(el&&k>=.75){el.textContent=`${Math.floor(100*k)}% full`;el.className=k>=.9?'neg':'warn'}
 document.querySelectorAll('#uniq .u[data-k]').forEach(u=>{const q=u.dataset.k;if(CAPK.includes(q))u.classList.toggle('nearcap',S[q]>=capOf(q)*.9)})};
window.__SC.diff={upkeepOf,capOf,fullOf,costOf,WH_MI,WH_M};
