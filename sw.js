const version = '2.1.0'
const prefix = 'slovko-' + self.registration.scope + '-'
const current = prefix + version
const files = ['./','./app.js','./lessons.js','./audio.js','./engine.js','./style.css','./updates.js','./192.png','./512.png','./app.webmanifest']
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(current)
  await cache.addAll(files.map(path => new Request(path,{cache:'reload'})))
})()))
self.addEventListener('message', event => {
  if (event.data === 'activate') event.waitUntil(self.skipWaiting())
})
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim()
  for(const name of await caches.keys()) if(name.startsWith(prefix) && name !== current) await caches.delete(name)
})()))
self.addEventListener('fetch', event => {
  const req = event.request
  if(req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return
  event.respondWith((async () => {
    const cache = await caches.open(current)
    const hit = await cache.match(req.mode === 'navigate' ? './' : req)
    return hit || fetch(req)
  })())
})
