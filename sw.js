// Star Colony offline cache. Bump VERSION on every release.
// Game files load from the network first (so updates show up right away) and fall back to the cache offline.
const VERSION='star-colony-v4.0.4';
const FILES=['./','index.html','style.css','js/data.js','js/art.js','js/engine.js','js/ui.js','js/v31.js','js/v35.js','js/auto.js','js/problems.js','js/feel.js','js/craft.js','js/disaster.js','js/difficulty.js','js/worlds.js','js/links.js','js/districts.js','js/visitors.js','js/minigames.js','js/gate.js','js/mega.js','js/chapters.js','js/away.js','js/world.js','js/explore.js','js/rare.js','js/beams.js','js/terraform.js','js/supply.js','js/guides.js','js/dev.js','js/pace.js','js/splash.js','js/intro.js','js/status.js','js/calm.js','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','favicon.ico','favicon-32.png','logo.png','assets/dnlabs.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('star-colony-v')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('status.json'))return;
  e.respondWith(caches.open(VERSION).then(c=>fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>c.match(e.request,{ignoreSearch:true}).then(h=>h||c.match('index.html')))));
});
