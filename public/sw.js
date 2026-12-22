// Caches only the app shell and public listings. Anything personal (/api/ except /api/public/) is never stored.
const V='zh-1',SHELL=['/','/app.css','/main.js','/app.js','/pages.js','/staff.js','/manifest.webmanifest','/icon.svg','/fonts/figtree-latin-wght-normal.woff2','/fonts/noto-nastaliq-urdu-arabic-400-normal.woff2','/fonts/noto-nastaliq-urdu-arabic-700-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;if(u.pathname.startsWith('/api/')&&!u.pathname.startsWith('/api/public/'))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(async()=>await caches.match(e.request)||(e.request.mode==='navigate'?caches.match('/'):Response.error())))});
