'use strict';
/* Bei jeder Änderung an der App VERSION hier und in app.js erhöhen und oben in neuigkeiten.js eintragen. */
const VERSION='4',PREFIX='freischalten-',CACHE=PREFIX+VERSION,ROOT=new URL('./',self.registration.scope).href;
const DATEIEN=['./','index.html','stil.css','fuchsfenster.css','fuchsfenster.js','neuigkeiten.js','fuchs.webp','kern.js','apps.js','app.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 try{await c.addAll(DATEIEN.map(u=>new Request(u,{cache:'reload'})))}catch(x){await caches.delete(CACHE);throw x}
 // Fassung 1 und 2 haben noch kein Update-Fenster: dort wie bisher sofort übernehmen. Sonst entscheidet das Fenster.
 if((await caches.keys()).some(k=>k==='freischalten-1'||k==='freischalten-2'))await self.skipWaiting();
})()));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const alt=(await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE);
 // Bisherige Version merken, damit die App danach „von … auf …“ zeigen kann. Die kleinste war aktiv, größere wurden nur geladen.
 const von=alt.map(k=>k.slice(PREFIX.length)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}))[0];
 if(von)await (await caches.open(CACHE)).put(ROOT+'vorher',new Response(von));
 for(const k of alt)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
