// 3.5 Stage 7: how long a real player takes to each stage (Boss's real-play pacing test, 17 Dec 2026).
// S.pace.log also records chapter starts and goals completed in real play time; the Fresh start lab bar has a Copy pace button (text).
// S.pace = {s: seconds of real play (the game open and running; time away doesn't count), at: {<stage>: s when reached}, st: last stage seen}.
// Kept in every save (it's small); the Test Lab's "Fresh start" scenario shows it in the lab bar.
function pace35(s){if(!s.pace)s.pace={s:0,at:{}};return s}
const _newStatePace=newState;newState=function(){return pace35(_newStatePace())};
const _upgradeSavePace=upgradeSave;upgradeSave=function(s){return pace35(_upgradeSavePace(s))};
pace35(S);
let paceLast=0;
// S.pace.log: [real seconds of play, game seconds, kind ('stage'|'chapter'|'goal'), name]; kept to the last 300 entries
const paceLog=(P,k,n)=>{(P.log=P.log||[]).push([Math.round(P.s),Math.round(S.t||0),k,n]);if(P.log.length>300)P.log.shift()};
const _tickPace=tick;tick=function(dt){_tickPace(dt);const now=performance.now(),d=paceLast?(now-paceLast)/1000:0;paceLast=now;
 pace35(S);if(d>0&&d<2)S.pace.s+=d;                                                  // a gap over 2 s: the tab was hidden or the game paused
 const P=S.pace;if(P.st===undefined)P.st=S.stage;for(let k=P.st+1;k<=S.stage;k++){if(P.at[k]===undefined)P.at[k]=Math.round(P.s);paceLog(P,'stage',STAGES[k].n)}P.st=S.stage;   // stage-ups outside tick count too
 // chapters begin (S.chs[c] is set when chapter c begins) and goals are completed (S.mis goes up): logged from now on, never a backlog from an older save
 const nc=Array.isArray(S.chs)?S.chs.length:0;if(P.ch===undefined)P.ch=nc;for(let c=P.ch;c<nc;c++)if(S.chs[c]&&typeof CHAPTERS!=='undefined'&&CHAPTERS[c])paceLog(P,'chapter',`${c+1}. ${CHAPTERS[c].n}`);P.ch=Math.max(P.ch,nc);
 if(P.mis===undefined)P.mis=S.mis;for(let i=P.mis;i<S.mis;i++)if(GOALS[i])paceLog(P,'goal',GOALS[i][0]);P.mis=Math.max(P.mis,S.mis)};
const paceFmt=s=>{const m=Math.round(s/60);return m>=60?`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')} min`:`${m} min`};
// "Settlement after 41 min · Star City: 1 h 05 min so far"
function paceLine(){pace35(S);const P=S.pace,L=[];for(const k of[2,3]){const a=P.at[k];if(a!==undefined)L.push(`${STAGES[k].n} after ${paceFmt(a)}`);else{L.push(`${STAGES[k].n}: ${paceFmt(P.s)} so far`);break}}return L.join(' · ')}
if(typeof LAB_ON!=='undefined'&&LAB_ON&&localStorage.getItem(LAB_CUR)==='fresh')setInterval(()=>{const e=document.querySelector('#labbar .lt');if(e&&S)e.innerHTML=`Fresh start · <i>${paceLine()}</i>`},2000);
// the whole log as text, for Boss to paste back (Test Lab -> Fresh start: the "Copy pace" button in the lab bar)
const hms=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return`${h}:${String(m).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
function paceText(){pace35(S);const P=S.pace,L=[`Star Colony ${window.GAME_VERSION||''} pace log`,`Real play ${hms(Math.round(P.s))} (game open and running; time away doesn't count) · game time ${hms(Math.round(S.t||0))}`,paceLine(),'','real  | game  | what'];
 for(const[s,t,k,n]of P.log||[])L.push(`${hms(s)} | ${hms(t)} | ${k==='stage'?'STAGE':k==='chapter'?'CHAPTER':'goal'} ${n}`);return L.join('\n')}
if(typeof LAB_ON!=='undefined'&&LAB_ON&&localStorage.getItem(LAB_CUR)==='fresh'){const bar=document.getElementById('labbar'),b=document.createElement('button');b.id='labP';b.textContent='Copy pace';
 b.onclick=async()=>{const t=paceText();try{await navigator.clipboard.writeText(t);toast('Pace log copied')}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();let ok=0;try{ok=document.execCommand('copy')}catch(e2){}a.remove();toast(ok?'Pace log copied':'Could not copy')}};
 if(bar)bar.insertBefore(b,document.getElementById('labS'))}
window.__SC.pace={paceLine,paceFmt,paceText};
