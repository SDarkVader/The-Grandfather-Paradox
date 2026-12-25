const build='f85270d5de3a',prefix='meridian-works-pages-v1-',cacheName=prefix+build
const assets=['index.html','app.webmanifest','title/touch.png','title/icon192.png','title/icon512.png']
const here=self.registration.scope
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const files=await Promise.all(assets.map(async path=>{
  const response=await fetch(here+path+'?build='+build,{cache:'no-store'})
  if(!response.ok)throw Error('Missing '+path)
  if(path==='index.html'&&!(await response.clone().text()).includes('data-release="'+build+'"'))throw Error('Pages still updating')
  // Use a canonical URL even for the versioned network request.
  return [here+path,new Response(await response.blob(),{headers:{'Content-Type':response.headers.get('Content-Type')}})]
 }))
 const cache=await caches.open(cacheName)
 await Promise.all(files.map(([url,r])=>cache.put(url,r)))
 // Switch only after every asset is cached. Running games keep their in-memory document.
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const old=(await caches.keys()).filter(n=>n.startsWith(prefix)&&n!==cacheName)
 await Promise.all(old.map(n=>caches.delete(n)))
 await self.clients.claim()
})()))
self.addEventListener('message',event=>{
 if(event.data==='activate')event.waitUntil(self.skipWaiting())
 if(event.data==='version')event.ports[0]?.postMessage(build)
})
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||!url.href.startsWith(here))return
 const part=url.pathname.slice(new URL(here).pathname.length)||'index.html'
 if(!assets.includes(part))return
 event.respondWith(caches.open(cacheName).then(c=>c.match(here+part)).then(hit=>hit||fetch(event.request)))
})
