/* PacePath: tetap terbuka tanpa internet. Halaman: jaringan dulu (maks. 3 detik), lalu simpanan. Selalu tanya server (no-cache), karena tab yang dipulihkan memakai simpanan browser tanpa bertanya. Berkas statis: simpanan dulu. */
const C='pacepath-0bcff19b87';
const PRE=['/','/app/','/manifest.webmanifest','/fonts/archivo.woff2','/fonts/jakarta.woff2','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PRE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname==='/sw.js')return;
  if(r.mode==='navigate'){
    const key=u.pathname.startsWith('/app')?'/app/':'/';
    e.respondWith((async()=>{
      const c=await caches.open(C),hit=await c.match(key);
      const net=fetch(r.url,{cache:'no-cache',redirect:'manual',credentials:'same-origin'}).then(x=>{if(x.ok&&(u.pathname==='/'||u.pathname==='/app/'))c.put(key,x.clone());return x;});
      if(!hit)return net;
      return Promise.race([net.catch(()=>hit),new Promise(res=>setTimeout(()=>res(hit),3000))]);
    })());return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(x=>{if(x.ok&&x.status===200){const cp=x.clone();caches.open(C).then(c=>c.put(r,cp));}return x;})));
});
