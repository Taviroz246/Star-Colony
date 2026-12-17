// 3.5 Stage 7: Terraforming, a late-game credit sink (Boss, 17 Dec 2026). Each colonized world has 3 stages, from
// Metropolis. A stage costs credits and takes real time (it finishes while you're away too). Each stage makes that world's
// hazards 25% weaker (75% at stage 3; never gone): meteor showers on every world, plus Mars dust storms, Europa ice
// cracks, Io eruptions, Venus corrosion (the extra upkeep) and Proxima b's night-side upkeep. The ground turns a little
// greener each stage (its tiles are tinted; buildings keep their colours).
// Saved as S.tf = {<world index>: {k: stages done, end: when the running stage finishes (ms, 0 = none)}}.
const TF_N=3,TF_ST=4,TF_COST=[2e6,8e6,30e6],TF_MIN=[10,30,60],TF_W=.25;
const TF_TINT={2:'#4a9fb0',3:'#7a9a3a',5:'#3f9f5f',7:'#5fa07f'};   // the others: a soft green
const TF_HZ={1:'dust storms',2:'ice cracks',3:'eruptions',7:'corrosion (the extra upkeep)',8:'night-side upkeep'};
const tfOf=pi=>(S.tf&&S.tf[pi])||{k:0,end:0};
const tfK=pi=>tfOf(pi).k||0;
const tfHaz=pi=>(TF_HZ[pi]?TF_HZ[pi]+' and ':'')+'meteor showers';
function tf35(s){if(!s.tf)s.tf={};return s}
const _newStateTF=newState;newState=function(){return tf35(_newStateTF())};
const _upgradeSaveTF=upgradeSave;upgradeSave=function(s){return tf35(_upgradeSaveTF(s))};
tf35(S);

// ---------- the hazards, weaker ----------
// a disaster planned on a terraformed world is called off with chance 25% per stage
const _dzPlanTF=dzPlan;dzPlan=function(k){const r=_dzPlanTF(k);if(r&&r.pi!=null&&Math.random()<TF_W*tfK(r.pi))return null;return r};
// Venus and Proxima b: the part of the upkeep above the normal rate shrinks 25% per stage
const _upkeepOfTF=upkeepOf;upkeepOf=function(g,pi){const u=_upkeepOfTF(g,pi),k=(pi===7||pi===PROX)?tfK(pi):0;if(!k||!u)return u;
 const d=B[g.t],n=(d.cost.cr||0)/UPK_DIV*(1+.5*(g.l-1));return u>n?n+(u-n)*(1-TF_W*k):u};

// ---------- the ground, greener: the world's 4 ground tiles tinted (the originals kept), the ground cache redrawn ----------
const TF_ORIG={};
function tfPaint(pi){const k=tfK(pi),o=TF_ORIG[pi];if((o?o.k:0)===k)return;
 if(!o)TF_ORIG[pi]={c:TILES[pi].map(c=>{const d=document.createElement('canvas');d.width=d.height=32;d.getContext('2d').drawImage(c,0,0);return d}),k:0};
 TILES[pi].forEach((c,v)=>{const x=c.getContext('2d');x.clearRect(0,0,32,32);x.drawImage(TF_ORIG[pi].c[v],0,0);if(k){x.globalAlpha=.16*k;x.fillStyle=TF_TINT[pi]||'#5a9a50';x.fillRect(0,0,32,32);x.globalAlpha=1}});
 TF_ORIG[pi].k=k;if(typeof GC!=='undefined')GC=null}
function tfSync(){for(let pi=0;pi<PLANETS.length;pi++)tfPaint(pi)}

// ---------- starting a stage, and finishing it (checked in tick; real time, so it also finishes while away) ----------
function tfCan(pi){const t=tfOf(pi);return S.pl[pi].col&&S.stage>=TF_ST&&t.k<TF_N&&!t.end}
function tfStart(pi){if(!tfCan(pi))return false;const t=tfOf(pi),c=TF_COST[t.k];if(S.cr<c){sfx('err');toast('Not enough credits');return false}
 S.cr-=c;S.tf[pi]={k:t.k,end:Date.now()+TF_MIN[t.k]*60000};sfx('build');renderRes();save();return true}
function tfCheck(){if(!S.tf)return;const now=Date.now();for(const pi in S.tf){const t=S.tf[pi];if(!t.end||now<t.end)continue;
 t.k=Math.min(TF_N,t.k+1);t.end=0;const p=PLANETS[pi];sfx('good');
 toast(`<b>${p.n} terraformed: stage ${t.k}/${TF_N}</b><br>${tfHaz(+pi)[0].toUpperCase()+tfHaz(+pi).slice(1)} ${Math.round(TF_W*t.k*100)}% weaker; the ground is greener.`);save()}
 tfSync()}
const _tickTF=tick;tick=function(dt){_tickTF(dt);tfCheck()};
const tfLeft=ms=>{const m=Math.ceil(ms/60000);return m>=60?`${Math.floor(m/60)} h ${m%60} min`:`${m} min`};

// ---------- the world window (the i on a world's tab): a Terraforming section ----------
const _planetInfoTF=planetInfo;
planetInfo=function(i){_planetInfoTF(i);if(!S.pl[i].col)return;const box=$('mbox'),t=tfOf(i),k=t.k;
 let h=`<div class="sec">Terraforming · stage ${k}/${TF_N}</div><p style="font-size:13px">Each stage makes ${tfHaz(i)} on ${PLANETS[i].n} 25% weaker and turns its ground a little greener.${k?` Now: <b>${Math.round(TF_W*k*100)}% weaker</b>.`:''}</p>`;
 if(t.end){const left=Math.max(0,t.end-Date.now()),tot=TF_MIN[k]*60000;h+=`<div class="brk"><div>${ic('star')}Stage ${k+1} under way<span class="v">done in ${tfLeft(left)}</span></div></div><div class="chbar"><i style="width:${Math.min(100,100*(1-left/tot)).toFixed(1)}%"></i></div>`}
 else if(k<TF_N)h+=S.stage<TF_ST?`<p style="font-size:13px;color:#9aa6d6">From ${STAGES[TF_ST].n}.</p>`
  :`<div class="row2"><button class="btn g${S.cr>=TF_COST[k]?' ready':' dim'}" id="tfGo">Terraform stage ${k+1} · ${ic('cr')}${fmt(TF_COST[k])} · ${tfLeft(TF_MIN[k]*60000)}</button></div>`;
 const rows=box.querySelectorAll('.row2'),last=rows[rows.length-1];(last||box).insertAdjacentHTML(last?'beforebegin':'beforeend',`<div id="tfSec">${h}</div>`);
 const b=$('tfGo');if(b)b.onclick=()=>{if(tfStart(i))planetInfo(i)}};
tfSync();
window.__SC.tf={TF_COST,TF_MIN,TF_N,TF_ST,tfK,tfOf,tfStart,tfCheck,tfSync,tfCan};
