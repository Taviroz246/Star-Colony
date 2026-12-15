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
