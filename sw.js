const CACHE_NAME = 'travel-concierge-v500-refresh1-audit1-guide1-full1-read2-safe3-trip1';
const CORE_ASSETS = ['./index.html', './travel.css', './travel.js', './saved.html', './style.css', './app.js', './planner.js', './navigation.js', './manifest.webmanifest', './kotora-192.png', './kotora-512.png', './journey.png', './journal.png'];
const scope = self.registration.scope;
const assets = new Set(CORE_ASSETS.map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  const requests = [...assets].map(url => new Request(url, {cache: 'reload'}));
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(requests)));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys
      .filter(key => key.startsWith('travel-concierge-') && key !== CACHE_NAME)
      .map(key => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  url.search = '';
  // The directory and index.html share one offline copy.
  const key = url.href === scope ? new URL('index.html', scope).href : url.href;
  if (!assets.has(key)) return;
  event.respondWith((async () => {
    let response;
    try {
      response = await fetch(request, {cache: 'no-cache'});
    } catch {
      return (await caches.match(key, {cacheName: CACHE_NAME})) || Response.error();
    }
    if (response.status === 200 && !response.redirected) {
      const copy = response.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(key, copy)).catch(() => {}));
    }
    return response;
  })());
});
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting();});
