const C='auto-pf-v36',OC='auto-pf-ocr',AC='auto-pf-asr';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','manual.html','infracoes.json','transcricao-worker.js'];
// Pacote de transcrição automática: biblioteca e motor (jsDelivr) e modelo (Hugging Face)
const ASR=u=>(u.hostname=='cdn.jsdelivr.net'&&/\/npm\/(@huggingface\/transformers|onnxruntime-web)@/.test(u.pathname))||u.hostname=='huggingface.co'||u.hostname.endsWith('.huggingface.co')||u.hostname.endsWith('.hf.co');
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==OC&&x!==AC).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  // Transcrição automática: guardada no aparelho na instalação; depois funciona sem internet
  if(u.origin!==location.origin){
    if(!ASR(u))return;
    e.respondWith((async()=>{
      const c=await caches.open(AC),hit=await c.match(e.request);
      if(hit)return hit;
      const r=await fetch(e.request);
      if(r.ok||r.status===404)c.put(e.request,r.clone());
      return r;
    })());
    return;
  }
  // Leitor de documentos: arquivos baixados pelo próprio app e guardados no aparelho
  if(u.pathname.includes('/ocr/')){
    e.respondWith(caches.open(OC).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||new Response('',{status:404})));
    return;
  }
  // Demais arquivos: rede primeiro (3 s); sem sinal, usa a cópia guardada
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
