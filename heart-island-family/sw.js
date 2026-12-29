const cacheName='heart-family-aa21703-v1',base=self.registration.scope
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(base)||req.cache==='no-store')return
 const path=req.url.slice(base.length).split('?')[0]
 if(!/^(?:index\.html|book\.pdf|\d+\.webp|heart\/\d+\.mp3|icon-\d+\.png|manifest\.webmanifest)?$/.test(path))return
 event.respondWith((async()=>{
  if(!path||path==='index.html'){
   try{const live=await fetch(req);if(live.ok)return live}catch{}
  }
  const cache=await caches.open(cacheName)
  const hit=await cache.match(base+(path||'index.html'))
  if(!hit)return fetch(req)
  const range=req.headers.get('range')
  if(!range)return hit
  const m=/^bytes=(\d*)-(\d*)$/.exec(range)
  if(!m)return hit
  const blob=await hit.blob(),size=blob.size
  const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]))
  const end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
  return new Response(blob.slice(start,end+1,blob.type),{status:206,headers:{
   'Content-Type':blob.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),
   'Content-Range':'bytes '+start+'-'+end+'/'+size}})
 })())
})
