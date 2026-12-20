// 3.5 Stage 7: how long a real player takes to each stage (Boss's real-play pacing test, 17 Dec 2026).
// S.pace = {s: seconds of real play (the game open and running; time away doesn't count), at: {<stage>: s when reached}, st: last stage seen}.
// Kept in every save (it's small); the Test Lab's "Fresh start" scenario shows it in the lab bar.
function pace35(s){if(!s.pace)s.pace={s:0,at:{}};return s}
const _newStatePace=newState;newState=function(){return pace35(_newStatePace())};
const _upgradeSavePace=upgradeSave;upgradeSave=function(s){return pace35(_upgradeSavePace(s))};
pace35(S);
let paceLast=0;
const _tickPace=tick;tick=function(dt){_tickPace(dt);const now=performance.now(),d=paceLast?(now-paceLast)/1000:0;paceLast=now;
 pace35(S);if(d>0&&d<2)S.pace.s+=d;                                                  // a gap over 2 s: the tab was hidden or the game paused
 const P=S.pace;if(P.st===undefined)P.st=S.stage;for(let k=P.st+1;k<=S.stage;k++)if(P.at[k]===undefined)P.at[k]=Math.round(P.s);P.st=S.stage};   // stage-ups outside tick count too
const paceFmt=s=>{const m=Math.round(s/60);return m>=60?`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')} min`:`${m} min`};
// "Settlement after 41 min · Star City: 1 h 05 min so far"
function paceLine(){pace35(S);const P=S.pace,L=[];for(const k of[2,3]){const a=P.at[k];if(a!==undefined)L.push(`${STAGES[k].n} after ${paceFmt(a)}`);else{L.push(`${STAGES[k].n}: ${paceFmt(P.s)} so far`);break}}return L.join(' · ')}
if(typeof LAB_ON!=='undefined'&&LAB_ON&&localStorage.getItem(LAB_CUR)==='fresh')setInterval(()=>{const e=document.querySelector('#labbar .lt');if(e&&S)e.innerHTML=`Fresh start · <i>${paceLine()}</i>`},2000);
window.__SC.pace={paceLine,paceFmt};
