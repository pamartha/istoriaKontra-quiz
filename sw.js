// Κόντρα Ιστορία — offline cache, revision 18. Increase revision when deploying new content.
const PREFIX='istoriaKontra-quiz-'+self.registration.scope+'-';
const CACHE=PREFIX+'pwa-v18';
const BASE=new URL('./',self.registration.scope);
const url=p=>new URL(p,BASE).href;
const INDEX=url('index.html');
const FILES=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','icon-maskable.png','commissioner-greek-wght-normal.woff2','commissioner-latin-wght-normal.woff2'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(FILES.map(p=>new Request(url(p),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==BASE.origin||!u.pathname.startsWith(BASE.pathname))return;
  const relative=u.pathname.slice(BASE.pathname.length);
  const page=req.mode==='navigate'&&(relative===''||relative==='index.html');
  if(!page&&!FILES.includes(relative))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE),key=page?INDEX:url(relative);
    try{
      const response=await fetch(req,{cache:'no-cache'});
      if(response.ok){await cache.put(key,response.clone());return response;}
      return (await cache.match(key))||response;
    }catch(error){return (await cache.match(key))||Response.error();}
  })());
});
