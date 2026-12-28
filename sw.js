// download everything on first open, so the app works offline
const V='farsi-529124c7b0',FILES=["./", "app.css", "app.js", "audio.js", "b_birds.jpg", "b_bowl.jpg", "b_carpet.jpg", "b_dervish.jpg", "b_mihrab.jpg", "b_siyavush.jpg", "b_zahhak.jpg", "data.js", "dict.json", "end.jpg", "garamond.woff2", "grammar.js", "hero.jpg", "icon-192.png", "icon-512.png", "index.html", "k_bahram.jpg", "k_birds.jpg", "k_bowl.jpg", "k_carpet.jpg", "k_dervish.jpg", "k_mihrab.jpg", "k_pers.jpg", "k_rostam.jpg", "k_shirin.jpg", "k_siyavush.jpg", "k_zahhak.jpg", "k_zal.jpg", "lib.js", "manifest.webmanifest", "masc.js", "mini.jpg", "sentences.json", "vazirmatn.woff2"];
addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('farsi-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(async c=>{const m=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('./'):null);if(!m)return fetch(r);
    const g=r.headers.get('range');if(!g)return m; // Safari asks for audio in ranges
    const b=await m.arrayBuffer(),x=/bytes=(\d+)-(\d*)/.exec(g),a=+x[1],z=x[2]?Math.min(+x[2],b.byteLength-1):b.byteLength-1;
    return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':m.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':z-a+1,'Accept-Ranges':'bytes'}})}))});
