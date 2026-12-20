// ================= DN LABS SPLASH =================
// Shown once per cold start (a page load), over the start screen: the community logo fades in with "A DN Labs Game",
// about 3.75 s in all (0.9 s fade in, 2.5 s hold, 0.35 s fade out); tap or click to skip. Coming back from the background doesn't reload the page, so it isn't shown
// again. Not in the Test Lab (?lab=1), whose "splash" scenario replays it with showSplash().
// Loaded first thing in <body>, so the start screen never flashes before it.
function showSplash(){if(document.getElementById('splash'))return;
 const d=document.createElement('div');d.id='splash';
 d.innerHTML='<div class="spIn"><img src="assets/dnlabs.webp" alt="DN Labs"><p>A DN Labs Game</p></div>';
 document.body.appendChild(d);
 let timers=[];const end=()=>{timers.forEach(clearTimeout);d.remove()};
 d.addEventListener('click',end);
 const img=d.querySelector('img');let going=false;
 const go=()=>{if(going||!d.isConnected)return;going=true;d.classList.add('on');timers.push(setTimeout(()=>d.classList.add('off'),3400),setTimeout(end,3750))};
 if(img.complete&&img.naturalWidth)go();else{img.onload=go;img.onerror=end;timers.push(setTimeout(go,800))}}   // a slow or missing picture never holds the game
if(!/[?&]lab=1/.test(location.search))showSplash();
