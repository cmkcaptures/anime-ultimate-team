// Retired 2026-12-11: the caching service worker could stall page loads (only a hard refresh got past it).
// This version clears its caches and unregisters itself; pages also unregister any worker on load.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k)
  await self.registration.unregister()
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url)
})()))
