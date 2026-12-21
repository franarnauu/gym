const C='gym-v54';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const fonts=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
  if(u.origin!==location.origin&&!fonts)return;
  if(fonts){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{const cp=x.clone();caches.open(C).then(c=>c.put(r,cp));return x})));return}
  /* Primero lo guardado (abre al instante aunque la señal sea mala) y en segundo plano se busca la versión nueva. */
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:r.mode==='navigate'}).then(m=>{
    const net=fetch(r,{cache:'no-cache'}).then(async x=>{
      if(x.ok){const page=r.mode==='navigate'||/index\.html$/.test(u.pathname),old=m&&page?await m.clone().text():null;await c.put(r,x.clone());
        if(old!==null){const nw=await x.clone().text();if(nw!==old){const cl=await self.clients.matchAll({type:'window'});cl.forEach(k=>k.postMessage({t:'update'}))}}}
      return x}).catch(()=>m||c.match('index.html'));
    e.waitUntil(net.then(()=>{}).catch(()=>{}));
    return m||net})));
});
