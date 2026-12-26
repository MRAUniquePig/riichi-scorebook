// 断网也能打开：联网时总是先取最新的页面，取不到再用上次存下的。
// 页面和贴图是一套的，只在装新版时一起换。平时取到的新页面不单独存：贴图还没跟上时断网，打开就是坏的
const P='riichi-scorebook-', C=P+'1d3aa5d09e', FILES=['./','tiles.css?v=f9184e92f9','more.css?v=ca2834aeba','rest.css?v=7105b41b2f','demo.js','manifest.webmanifest','icon-192.png'];
// 带 ?v= 的文件内容不会变：上一版存过、或者页面刚存下的，直接拿来用，不再下载
const take=async(c,f)=>{const r=/\?v=/.test(f)&&await caches.match(f);return r?c.put(f,r):c.addAll([new Request(new URL(f,location),{cache:'reload'})])};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>take(c,f)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(P)&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=(n,q,r)=>{if(r&&(r.ok||r.type=='opaque')){const c=r.clone();caches.open(n).then(x=>x.put(q,c))}return r};
// 缓存三秒没回应就去网上取，免得贴图一直等着，页面出不来
const soon=q=>Promise.race([caches.match(q),new Promise(r=>setTimeout(r,3000))]).catch(()=>{});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET')return;
  if(q.mode=='navigate'){if(u.origin==location.origin)e.respondWith(Promise.race([fetch(q),new Promise((_,j)=>setTimeout(j,4000))])
    .catch(()=>caches.match('./').then(r=>r||fetch(q))));return}
  if(u.origin==location.origin)e.respondWith(soon(q).then(r=>r||fetch(q).then(x=>keep(C,q,x)).catch(()=>caches.match(q))))});
