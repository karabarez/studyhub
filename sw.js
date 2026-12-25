// Network first, so published corrections appear immediately; cache is the offline fallback.
const CACHE = 'studyhub-v1'
const FILES = ['./', 'manifest.webmanifest', 'icon.svg']

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)))
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone()
          event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)))
        }
        return response
      })
      .catch(async () => {
        const cache = await caches.open(CACHE)
        const hit = await cache.match(request, { ignoreSearch: true })
        return hit || (request.mode === 'navigate' && await cache.match('./')) || Response.error()
      })
  )
})
