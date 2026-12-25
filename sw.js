const C='gonit-v2';
const F=["./", "style.css", "app.js", "manifest.json", "arithmetic-0001.js", "algebra-0001.js", "icon-192.png", "favicon.png", "digit-700.woff2", "digit-500.woff2", "hind-700.woff2", "en-700.woff2", "en-500.woff2", "hind-400.woff2"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gonit-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||Response.error())))});
