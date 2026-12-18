const V="kgk-run-v1.0-r53",TILES="kgk-tiles-v1",PAGE="kgk-page";
const CORE=["./","index.html","manifest.webmanifest","icon-kgk-192.png","icon-kgk-512.png","icon-kgk-maskable-512.png",
"https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js","https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
/* เดิมเคยกันไม่ให้ลบแคชหน้าเว็บ (PAGE) ตอนอัปเดตเวอร์ชัน ทำให้ขึ้นเวอร์ชันใหม่แล้วแต่ยังเห็นไฟล์เก่าค้างอยู่
   ตอนนี้ล้าง PAGE ทิ้งทุกครั้งที่มีเวอร์ชันใหม่มา activate ด้วย เพื่อบังคับให้ดึงไฟล์ล่าสุดจากเน็ตรอบถัดไป */
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!==TILES).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
const STATIC=/^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/;
async function trim(name,max){const c=await caches.open(name),k=await c.keys();if(k.length>max)await c.delete(k[0])}
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET"||r.cache==="no-store")return;const u=new URL(r.url);
 /* คำขอเช็กเวอร์ชัน (?v=) ไม่ต้องเก็บลงแคช */
 if(r.mode!=="navigate"&&u.origin===location.origin&&u.searchParams.has("v")&&/(\/|\.html)$/.test(u.pathname))return;
 /* เปิดจากสำเนาในเครื่อง จะได้ไฟล์ใหม่เมื่อกดปุ่มอัปเดตแอป */
 if(r.mode==="navigate"){e.respondWith(caches.open(PAGE).then(c=>c.match("index.html").then(m=>m||fetch(r).then(x=>{if(x.ok)c.put("index.html",x.clone());return x}).catch(()=>caches.match("index.html").then(o=>o||caches.match("./"))))));return}
 if(u.origin===location.origin||STATIC.test(u.hostname)){
  e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>{const f=fetch(r).then(x=>{if(x&&(x.ok||x.type==="opaque"))c.put(r,x.clone());return x}).catch(()=>m);return m||f})));return}
 if(/tile\.openstreetmap\.org$/.test(u.hostname)){
  e.respondWith(caches.open(TILES).then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok){c.put(r,x.clone());trim(TILES,1500)}return x}).catch(()=>m))))}
});
self.addEventListener("notificationclick",e=>{if(e.notification.tag!=="kgk-log")return;e.notification.close();
 e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));return c?c.focus():self.clients.openWindow("./")}))});
