// ================= STAR COLONY 3.5 Stage 6 part 4: offline lines =================
// The "While you were away" catch-up (js/auto.js offlineRun, at most 2 h) runs only the automated chains, in pulse-sized
// steps through mineTick: extractors, beams, Storage, beam-fed Refineries and Fabricators (js/craft.js), Orbital Relays
// (js/worlds.js), and beam deliveries into the Warp Gate and the megaprojects (js/gate.js BIG). A stage whose crystals
// all arrive finishes while you're away; starting the next one (credits and parts) waits for you.
// Not offline: colonists, labs, taxes, upkeep, visitors and request timers, contracts, disasters (they count S.t, which
// only the live game advances). Nothing is lost while away except overflow (full Storage, Warehouse caps).
// This file adds report lines for the relays and the big structures, keeps toasts and celebrations from firing during
// the catch-up (a celebration waits until the report is closed), and the first-report guide.
// Save field: S.awayN (reports shown, safe default 0).

// ---------- progress of a big structure's current stage (0..1) ----------
const awayBig=()=>[['gate','Warp Gate',S.gate,GATE_STAGES,GATE_N],...Object.keys(MEGAS).map(t=>[t,MEGAS[t].n,S.mp[t],MEGAS[t].stages,MEGA_N])];
function stageFrac(o,stages,N){if(!o||!o.on||o.stage>=N)return 0;const need=stages[o.stage].need;let a=0,b=0;
 for(const k in need){a+=Math.min(o.got[k]||0,need[k]);b+=need[k]}return b?a/b:0}
const bigSnap=()=>awayBig().map(([t,n,o,st,N])=>({t,n,st,N,stage:o?o.stage:0,on:!!(o&&o.on),f:stageFrac(o,st,N)}));

// ---------- the catch-up: quiet, then the new lines ----------
let offNow=false,celebHeld=[];
const _toast63=toast;toast=function(h){if(offNow)return;return _toast63(h)};
const _celebOpen63=celebOpen;celebOpen=function(o){if(offNow||awayPending||awayUp){celebHeld.push(o);return}return _celebOpen63(o)};
const _offlineRun63=offlineRun;
offlineRun=function(sec){const b0=bigSnap(),orb0=S.net.orb||0,c0={};for(const k of CAPK)c0[k]=S[k];offNow=true;let R;
 try{R=_offlineRun63(sec)}finally{offNow=false}
 if(!R)return R;R.orb=(S.net.orb||0)-orb0;R.big=[];
 // what a Warehouse cap took back (js/difficulty.js runs after the crafting lines were counted): show what was kept, and the loss
 R.capLost=0;R.got=R.got.map(([k,v])=>{if(!(k in c0))return[k,v];const kept=Math.max(0,S[k]-c0[k]);if(v>kept)R.capLost+=v-kept;return[k,Math.min(v,kept)]}).filter(([,v])=>v>=1);
 bigSnap().forEach((a,j)=>{const b=b0[j];
  for(let s=b.stage;s<a.stage;s++)R.big.push({t:a.t,done:true,text:`${a.n} stage ${s+1}: ${a.st[s].n} complete`});
  const gain=a.stage>b.stage?a.f:a.f-b.f;
  if(a.on&&gain>=.01)R.big.push({t:a.t,done:false,text:`${a.n} stage ${a.stage+1}: +${Math.round(gain*100)}%`,now:Math.round(a.f*100)})});
 return R};

// ---------- the report: extra rows, a count, and held celebrations after it ----------
let awayUp=false;
awayRows=function(R,row){if(R.capLost>=1)row(ic('fire'),'Lost: over the Warehouse cap',`<span class="neg">${fmt(R.capLost)}</span>`);
 if(R.orb>=1)row(ic('rocket'),'Sent between worlds by Orbital Relay',fmt(R.orb));
 for(const x of R.big||[])row(img(x.t),x.text,x.done?'<span class="pos">✓ done</span>':`now ${x.now}%`)};
const _awayReport63=awayReport;
awayReport=function(R){_awayReport63(R);if($('modal').style.display==='flex'){S.awayN=(S.awayN||0)+1;awayUp=true;save()}};
setInterval(()=>{if(awayUp&&$('modal').style.display!=='flex')awayUp=false;
 if(!awayUp&&!awayPending&&celebHeld.length&&started&&!celeb&&$('modal').style.display!=='flex')_celebOpen63(celebHeld.shift())},700);

// ---------- guide: after the first report ----------
TUTS.away={n:'While you were away',when:()=>(S.awayN||0)>0&&!awayPending&&!awayUp,steps:[
 {text:'While you were away, your <b>automated chains</b> kept working for up to 2 hours: extractors, beams and Storage, Refineries and Fabricators fed by beam, Orbital Relays, and beam deliveries to the Warp Gate and megaprojects.',at:()=>null,btn:'Got it'},
 {text:'Everything else <b>waits for you</b>: building, starting the next Gate or megaproject stage, visitors and their requests, contracts. Nothing is lost while you\'re away, except what doesn\'t fit: crystals in a full Storage, and materials or parts over the Warehouse cap.',at:()=>null,btn:'Got it'}]};

window.__SC.auto.offlineRun=offlineRun;   // the test hook gets the whole chain (crafting, caps, these lines)
window.__SC.away={stageFrac,bigSnap,get held(){return celebHeld},get awayUp(){return awayUp}};
