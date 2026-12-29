const CACHE='fiches-palette-mobile-v16-0';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./mobile-tools.js?v=15','./base.dat'];
const cached=k=>caches.open(CACHE).then(c=>c.match(k));
self.addEventListener('install', e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate', e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('fiches-palette-mobile-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Page et base : réseau d'abord ; si le réseau du magasin ne répond pas à temps, copie locale.
async function fresh(req,key,delay){
  try{
    const r=await Promise.race([fetch(req),new Promise((_,ko)=>setTimeout(()=>ko(Error('délai')),delay))]);
    if(!r.ok)throw Error('réponse '+r.status);
    const copy=r.clone();caches.open(CACHE).then(c=>c.put(key,copy)).catch(()=>{});
    return r;
  }catch(e){return (await cached(key))||fetch(req);}
}
self.addEventListener('fetch', e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
  if(e.request.mode==='navigate'){e.respondWith(fresh(e.request,'./index.html',4000));return;}
  if(u.pathname.endsWith('/base.dat')){e.respondWith(fresh(e.request,'./base.dat',8000));return;}
  e.respondWith(cached(e.request).then(r=>r||fetch(e.request)));
});
