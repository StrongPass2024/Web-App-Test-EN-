// Generated with a static allowlist. Never cache credentials, OAuth callbacks or API responses.
const scope = self.registration.scope
const prefix = 'folio-offline:' + scope + ':'
const cacheName = prefix + version
const urls = new Set(files.map(file=>new URL(file,scope).href))
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName)
  await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload',credentials:'omit'})))
})()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || request.headers.has('authorization')) return
  const address = new URL(request.url)
  address.hash = ''
  const url = address.href === scope ? scope + 'index.html' : address.href
  if (!urls.has(url)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    const stored = await cache.match(url)
    if (stored) return stored
    const response = await fetch(request)
    if (response.ok && !response.redirected) await cache.put(url,response.clone())
    return response
  })())
})
