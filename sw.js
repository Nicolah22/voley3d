// Voley 3D: permite jugar sin internet (contra la CPU, torneo, entrenamiento, tutorial).
// Estrategia "primero la red": con internet siempre se usa la versión nueva; sin internet, la última guardada.
const C='voley3d-v1';
const EXT=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(C);
  try{const r=await fetch('./',{cache:'no-store'});const html=await r.clone().text();await c.put('./',r);
    const urls=[...html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)].map(m=>m[1]).concat(['manifest.json','icon-192.png','icon-512.png']);
    await Promise.all(urls.map(u=>fetch(u).then(x=>x.ok&&c.put(u,x)).catch(()=>{})));
    await Promise.all(EXT.map(u=>fetch(u,{mode:'no-cors'}).then(x=>c.put(u,x)).catch(()=>{})))}catch(err){}})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await self.clients.claim()})())});
const mine=u=>u.origin===location.origin||/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host);
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||!mine(u))return;
  e.respondWith((async()=>{const c=await caches.open(C);
    try{const net=await fetch(r);if(net&&(net.ok||net.type==='opaque'))c.put(r,net.clone());return net}
    catch(err){return (await c.match(r))||(await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await c.match('./'):undefined)||Response.error()}})())});
