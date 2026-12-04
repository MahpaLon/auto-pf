const C='auto-pf-v3';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Rede primeiro (3 s); sem sinal ou lenta, usa a cópia guardada. Assim, arquivos novos entram sozinhos quando há internet.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    try{
      const r=await Promise.race([fetch(e.request,{cache:'no-cache'}),new Promise((_,j)=>setTimeout(j,3000))]);
      if(r&&r.ok)c.put(e.request,r.clone());
      return r;
    }catch{
      return (await c.match(e.request,{ignoreSearch:true}))||Response.error();
    }
  })());
});
