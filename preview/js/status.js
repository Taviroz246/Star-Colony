// Checks status.json online: shows a maintenance notice, or offers an update when a newer version is live.
(function(){const ME=window.GAME_VERSION||'3.1.0';let shown='';
function box(id,html){if(shown===id)return;shown=id;let d=document.getElementById('scNote');if(!d){d=document.createElement('div');d.id='scNote';document.body.appendChild(d)}d.style.display='block';d.innerHTML=html}
function ver(a){return String(a).split('.').map(Number).reduce((s,x)=>s*100+(x||0),0)}
async function check(){if(!navigator.onLine)return;try{const r=await fetch('status.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const s=await r.json();
 if(s.maintenance){box('mnt','<b>🛠️ Under maintenance</b><br>'+(s.message||'Star Colony is being upgraded. Your colony is saved.')+'<br><button class="btn" onclick="this.parentNode.style.display=\'none\'">OK</button>')}
 else if(s.version&&ver(s.version)>ver(ME)){box('upd','<b>🚀 Star Colony '+s.version+' is here!</b><br>Your colony is saved and comes with you.<br><button class="btn g" id="scUp">Update now</button>');document.getElementById('scUp').onclick=()=>{try{window.__saveNow&&window.__saveNow()}catch(e){}location.reload()}}
}catch(e){}}
setTimeout(check,1500);setInterval(check,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});})();
