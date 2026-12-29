// Generated with a static allowlist. Never cache credentials, OAuth callbacks or API responses.
const scope = self.registration.scope
const prefix = 'folio-offline:' + scope + ':'
const cacheName = prefix + version
const urls = new Set(files.map(file=>new URL(file,scope).href))
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName)
  await cache.addAll([...urls].map(url=>new Request(url,{cache:'reload',credentials:'omit'})))
  await cache.put(new URL('folio-installed',scope),new Response(String(Date.now())))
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
    // Revalidate the app shell online. Keep the installed HTML and its matching
    // bundles together for offline use until the next worker has fully installed.
    if (request.mode === 'navigate' && url === scope + 'index.html') {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 4000)
      try {
        const latest = await fetch(url, { cache:'no-cache', credentials:'omit', signal:controller.signal })
        if (latest.ok && !latest.redirected && latest.headers.get('content-type')?.includes('text/html')) {
          return latest
        }
        if (!stored) return latest
      } catch (error) {
        if (!stored) throw error
      } finally {
        clearTimeout(timer)
      }
    }
    if (stored) return stored
    const response = await fetch(request)
    if (response.ok && !response.redirected) await cache.put(url,response.clone())
    return response
  })())
})
self.addEventListener('message',event=>{
  const port=event.ports[0]
  if (!port) return
  event.waitUntil((async()=>{
    try {
      if (event.data==='activate') {
        const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true})
        if (tabs.filter(tab=>tab.url.startsWith(scope)).length>1) throw Error()
        await self.skipWaiting()
        port.postMessage(true)
        return
      }
      const cache=await caches.open(cacheName)
      const installed=await cache.match(new URL('folio-installed',scope))
      const date=Number(await installed?.text()) || null
      const items=await Promise.all([...urls].map(async url=>{
        let res=await cache.match(url)
        if (!res && event.data===url) {
          await cache.add(new Request(url,{cache:'reload',credentials:'omit'}))
          res=await cache.match(url)
        }
        return {url,date,bytes:res?(await res.blob()).size:null}
      }))
      port.postMessage(items)
    } catch {port.postMessage(false)}
  })())
})
