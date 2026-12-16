// ================= STAR COLONY 3.5 Stage 6b part 4: the Merger and beam tiers =================
// Merger (js/data.js 'merge', from Settlement with the Splitter): up to 4 beams in, one beam out (6 tiles) carrying their
// sum, 10 a pulse on a Basic beam. Beam tiers (b.tier): Basic x1, Reinforced x2 (a thicker line), Superconducting x4
// (a bright core). Upgrading a beam costs credits and that planet's own crystal (Lunar Quartz on Luna, ...), like the
// Merger itself (Boss's decision: rare minerals stay for planet boosts, the Warp Gate and megaprojects).
// When more comes into a Merger than its beam carries, the Merger gets a badge ("Upgrade beam") and its beam flickers
// amber (js/v35.js pulse sets g._weak). The rest waits in the Merger; once it is full, what arrives is lost.
// Save: b.tier on each beam (default 1). S.net.merged / S.net.mgLost count what passed / was lost (away report).

const TIER_N=['','Basic','Reinforced','Superconducting'];
const TIER_UP=[null,null,{cr:600,n:40},{cr:3000,n:150}];                   // to tier 2, to tier 3: credits + the planet's crystal
const MERGE_CRY=20;
const tierCost=(b,pi)=>{const t=(b.tier||1)+1,c=TIER_UP[t];return c?{cr:c.cr,[crystalOf(pi)]:c.n}:null};
// the Merger costs some of the planet's crystal too
const _costOf69=costOf;
costOf=function(t,pi=S.cur){const c=_costOf69(t,pi);if(t!=='merge'||!crystalOf(pi))return c;return Object.assign({},c,{[crystalOf(pi)]:MERGE_CRY})};

function beamUp(b){reindex();const a=IX[b.f];if(!a)return false;const c=tierCost(b,a.pi);if(!c)return false;
 if(!canPay(c)){sfx('err');toast('Not enough resources');return false}
 pay(c);if(c.lq)lunaSync();b.tier=(b.tier||1)+1;S.net.btier=(S.net.btier||0)+1;sfx('up');vibe(25);
 toast(`<b>Beam upgraded: ${TIER_N[b.tier]}</b><br><span style="font-size:12px">It now carries ×${BT[b.tier]}</span>`);renderRes();save();return true}
const perSec=(g,b)=>perPulse(g)*BT[b.tier||1]/PULSE;

// the source's beam list (js/v35.js panel35): its tier and a button to the beam window
function beamTierBtn(b,k){const tr=b.tier||1;return`<span class="btier t${tr}">${TIER_N[tr]}</span>${tr<3?`<button class="btn g" style="padding:3px 8px" data-btier="${k}">${ic('scan')}Upgrade</button>`:''}`}
const _bind3569=bind35;
bind35=function(g,i){_bind3569(g,i);document.querySelectorAll('[data-btier]').forEach(x=>x.onclick=()=>{const b=outsOf(g.id)[+x.dataset.btier];if(b){modalAt=-1e9;beamInfo(b)}})};
// the beam window: what it carries, its tier and the upgrade
const _beamInfo69=beamInfo;
beamInfo=function(b){_beamInfo69(b);const a=IX[b.f],t=IX[b.t];if(!a||!t)return;const tr=b.tier||1,c=tierCost(b,a.pi),weak=a.g.t==='merge'&&a.g._weak;
 const h=`<div class="sec">Beam tier · ${TIER_N[tr]}</div><p style="font-size:13px">Carries up to ${+perSec(a.g,b).toFixed(1)}/s (×${BT[tr]})${tr<3?`. ${TIER_N[tr+1]}: up to ${+(perPulse(a.g)*BT[tr+1]/PULSE).toFixed(1)}/s (×${BT[tr+1]})`:''}.</p>`+
  (weak?`<p class="neg" style="font-size:13px">Too weak: more comes into this Merger than the beam carries. Upgrade it, or the Merger fills up and crystals are lost.</p>`:'')+
  (c?`<div class="row2"><button class="btn g${canPay(c)?'':' dim'}" id="bmUp">${ic('scan')}Upgrade beam · ${Object.entries(c).map(([k,v])=>ic(k)+fmt(v)).join(' ')}</button></div>`:'');
 const r=$('bmDel').closest('.row2');r.insertAdjacentHTML('beforebegin',h);
 const u=$('bmUp');if(u)u.onclick=()=>{if(beamUp(b))beamInfo(b)}};
// the problem badge's "Upgrade beam" button (js/problems.js)
const _probBind69=probBind;
probBind=function(){_probBind69();document.querySelectorAll('[data-pbup]').forEach(x=>x.onclick=()=>{reindex();const g=P().grid[+x.dataset.pbup],b=g&&outsOf(g.id)[0];if(b){modalAt=-1e9;beamInfo(b)}})};
// a Merger's card: what comes in and what goes out
const _panel3569=panel35;
panel35=function(g,i){let h=_panel3569(g,i);if(g.t!=='merge')return h;reindex();const ins=S.beams.filter(b=>b.t===g.id).length,o=outsOf(g.id)[0];
 const L=`<div class="brk"><div>${ic('scan')}<span>${ins} of ${MERGE_IN} beams in · ${o?`out: ${TIER_N[o.tier||1]}, up to ${+perSec(g,o).toFixed(1)}/s`:'no beam out yet'}</span></div>${g._weak?`<div>${ic('fire')}<span class="neg">Its beam is too weak for what comes in: upgrade it</span></div>`:''}</div>`;
 return L+h};

// ---------- the "While you were away" report ----------
const _offlineRun69=offlineRun;
offlineRun=function(sec){const m0=S.net.merged||0,l0=S.net.mgLost||0,r0={};for(const k of RARE)r0[k]=S[k]||0;const R=_offlineRun69(sec);if(!R)return R;
 R.merged=(S.net.merged||0)-m0;R.mgLost=(S.net.mgLost||0)-l0;R.rare=RARE.map(k=>[k,(S[k]||0)-r0[k]]).filter(([,v])=>v>=1);return R};
const _awayRows69=awayRows;
awayRows=function(R,row){_awayRows69(R,row);for(const[k,v]of R.rare||[])row(ic(k),`${RN[k]} banked`,`+${fmt(v)}`);
 if(R.merged>=1)row(img('merge'),'Passed through Mergers',fmt(R.merged));
 if(R.mgLost>=1)row(ic('fire'),'Lost at Mergers whose beam is too weak',`<span class="neg">${fmt(R.mgLost)}</span>`)};

// ---------- guides ----------
TUTS.merger={n:'Mergers',when:()=>count('merge')>0,steps:[
 {text:'A <b>Merger</b> takes up to <b>4 beams</b> in and sends their sum along <b>one beam</b> (6 tiles). Tap it, then <b>Beam</b>, to link its output.',at:()=>{reindex();for(const id in IX){const e=IX[id];if(e.pi===S.cur&&e.g.t==='merge')return e.i}return null},btn:'Got it'},
 {text:'One Basic beam carries 10 every pulse. When more comes in, upgrade the beam: <b>Reinforced</b> carries ×2, <b>Superconducting</b> ×4.',at:()=>null,btn:'Got it'}]};
TUTS.btier={n:'Beam tiers',when:()=>{let w=false;each((g,pi)=>{if(g.t==='merge'&&g._weak&&pi===S.cur)w=true});return w},steps:[
 {text:'A Merger\'s beam is <b>too weak</b> (it flickers amber): more comes in than it carries. Tap the beam, or the Merger, and <b>Upgrade beam</b>. It costs credits and this planet\'s crystal. Reinforced carries ×2 and Superconducting ×4.',at:()=>null,btn:'Got it'}]};

window.__SC.beams={TIER_N,TIER_UP,MERGE_CRY,tierCost,beamUp,perSec};
window.__SC.auto.offlineRun=offlineRun;
