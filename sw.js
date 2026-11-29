const cacheName='orbital-v5'
const planets=['sun','mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','moon','io','europa','ganymede','callisto','titan','triton']
const assets=[
  './','./index.html','./style.css','./app.js','./scene.js','./data.js','./moons.js','./manifest.webmanifest',
  './assets/icon-192.png','./assets/icon-512.png',
  ...planets.flatMap(name=>['./assets/'+name+'.jpg','./assets/'+name+'-chip.webp'])
]
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('orbital-')&&key!==cacheName).map(key=>caches.delete(key))))
    .then(()=>self.clients.claim())
))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return
  if(event.request.mode==='navigate') {
    event.respondWith(fetch(event.request).catch(()=>caches.open(cacheName).then(cache=>cache.match('./index.html'))))
    return
  }
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(event.request)).then(match=>match||fetch(event.request)))
})
