// Star Colony offline cache. Bump VERSION when you upload a new game version.
const VERSION='star-colony-v3.0.3';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','favicon.ico','favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Serve from cache right away (works offline), and refresh the cache in the background when online.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||e.request.url.includes('status.json'))return;
  e.respondWith(caches.open(VERSION).then(c=>c.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
    return hit||net;
  })));
});
