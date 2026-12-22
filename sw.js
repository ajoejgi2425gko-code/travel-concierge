const CACHE_NAME='travel-concierge-v500';
const FILES=['./','./index.html','./style.css','./app.js','./planner.js','./navigation.js','./manifest.webmanifest','./kotora-192.png','./kotora-512.png','./journey.png','./journal.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(FILES)));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('travel-concierge-')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;const url=new URL(e.request.url);if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html',{cacheName:CACHE_NAME})));return;}e.respondWith(caches.match(e.request,{cacheName:CACHE_NAME}).then(cached=>cached||fetch(e.request)));});

