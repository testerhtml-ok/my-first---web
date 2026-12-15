const V="kgk-run-v1.0-r39",TILES="kgk-tiles-v1";
const CORE=["./","index.html","manifest.webmanifest","icon-kgk-192.png","icon-kgk-512.png","icon-kgk-maskable-512.png",
"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js","https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!==TILES).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
const STATIC=/^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
async function trim(name,max){const c=await caches.open(name),k=await c.keys();if(k.length>max)await c.delete(k[0])}
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(r.mode==="navigate"){e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(V).then(c=>c.put("index.html",y));return x}).catch(()=>caches.match("index.html").then(m=>m||caches.match("./"))));return}
 if(u.origin===location.origin||STATIC.test(u.hostname)){
  e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>{const f=fetch(r).then(x=>{if(x&&(x.ok||x.type==="opaque"))c.put(r,x.clone());return x}).catch(()=>m);return m||f})));return}
 if(/tile\.openstreetmap\.org$/.test(u.hostname)){
  e.respondWith(caches.open(TILES).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok){c.put(r,x.clone());trim(TILES,400)}return x}).catch(()=>m))))}
});
self.addEventListener("notificationclick",e=>{if(e.notification.tag!=="kgk-log")return;e.notification.close();
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow("./")}))});
