// Offline support: the app shell and its assets are cached on install; pages try the network first,
// everything else (hashed assets, fonts) is served from cache and refreshed in the background.
const CACHE = 'tree-v1'

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE)
    const html = await (await fetch('./', { cache: 'reload' })).text()
    const assets = [...new Set([...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1]))]
    await cache.put('./', new Response(html, { headers: { 'Content-Type': 'text/html' } }))
    await cache.addAll(assets)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => {
      caches.open(CACHE).then((c) => c.put('./', res.clone()))
      return res
    }, () => caches.match('./')))
    return
  }
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req, { ignoreVary: true })
    const net = fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone())
      return res
    }, () => hit)
    return hit ?? net
  }))
})
