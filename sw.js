// Speed Tie BR: deixa o site abrir sem internet.
// Página e dados: tenta a internet primeiro (pra pegar o relatório novo) e usa a cópia salva se estiver offline.
// Fontes, ícones e imagens: usa a cópia salva e só baixa se não tiver.
const CACHE='stbr-v2';
const CORE=['./','index.html','dex.json','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png',
'fonts/anton.woff2','fonts/archivo-black.woff2','fonts/bowlby-one-sc.woff2','fonts/bungee.woff2','fonts/permanent-marker.woff2',
'fonts/inter-400.woff2','fonts/inter-500.woff2','fonts/inter-600.woff2','fonts/inter-700.woff2','fonts/rubik-400.woff2','fonts/rubik-600.woff2','fonts/rubik-800.woff2','fonts/rubik-900.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
const fresh=r.mode==='navigate'||/\.(html|json|xml)$/.test(u.pathname)||u.pathname.endsWith('/');
if(fresh){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));return}
e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})))});
