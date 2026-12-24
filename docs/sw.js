// 断网也能打开：联网时总是先取最新的页面，取不到再用上次存下的
const P='riichi-scorebook-', C=P+'8669f23b3f', FILES=['./','tiles.css?v=78cb1967f4','demo.js','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!=C&&x!=P+'fonts').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=(n,q,r)=>{if(r&&(r.ok||r.type=='opaque')){const c=r.clone();caches.open(n).then(x=>x.put(q,c))}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET')return;
  if(q.mode=='navigate'){if(u.origin==location.origin)e.respondWith(Promise.race([fetch(q),new Promise((_,j)=>setTimeout(j,4000))]).then(r=>keep(C,'./',r)).catch(()=>caches.match('./').then(r=>r||fetch(q))));return}
  if(/(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.match(q).then(r=>{const f=fetch(q).then(x=>keep(P+'fonts',q,x));if(r){f.catch(()=>{});return r}return f}));
  if(u.origin==location.origin)e.respondWith(caches.match(q).then(r=>r||fetch(q).then(x=>keep(C,q,x))))});
