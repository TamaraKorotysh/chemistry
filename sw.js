/* Работа без интернета. При установке кладём в кэш все файлы сайта, three.js и шрифт, потом отдаём их из кэша
   и тихо обновляем из сети. Пути относительные: сайт живёт в /chemistry/ на GitHub Pages.
   Выкладываешь новую версию — увеличь V: старый кэш удалится, файлы скачаются заново. */
const V='himlab-12';
const FILES=['./','index.html','chem.js','org.js','terms.js','pics.js','pics3d.js','toy.js','grade7.js','grade9.js','grade10.js','grade11.js','course.js','facts.js','extra.js','labs.js','stage3d.js','app.js',
  '3d/','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png'];
const THREE='https://cdn.jsdelivr.net/npm/three@0.180.0/build/';
const FAR=[THREE+'three.module.min.js',THREE+'three.core.min.js',
  'https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800;900;1000&display=swap',
  'https://fonts.googleapis.com/css2?family=Geologica:wght@500;700;800&family=Golos+Text:wght@400;500;600&display=swap'];
const good=r=>r&&(r.ok||r.type==='opaque');
// чужой файл: не получилось — не страшно, возьмём при первом показе
async function far(c,u){try{const r=await fetch(u,{mode:'cors'});if(!r.ok)return;await c.put(u,r.clone());
  if(u.includes('fonts.googleapis'))for(const m of(await r.text()).matchAll(/url\((https:[^)]+)\)/g))try{const f=await fetch(m[1],{mode:'cors'});if(f.ok)await c.put(m[1],f)}catch(e){}}catch(e){}}
async function fill(){const c=await caches.open(V);await c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})));await Promise.all(FAR.map(u=>far(c,u)))}
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
// страница при каждом открытии спрашивает: кэш на месте? Если его стёрли (очистка данных сайта), собираем заново
self.addEventListener('message',e=>{if(e.data==='fill')e.waitUntil((async()=>{const c=await caches.open(V);if(!await c.match('index.html'))await fill().catch(()=>{})})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('himlab-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(!/^https?:$/.test(u.protocol))return;
  const own=u.origin===location.origin;if(!own&&!/(^|\.)(jsdelivr\.net|googleapis\.com|gstatic\.com)$/.test(u.hostname))return;
  e.respondWith((async()=>{const c=await caches.open(V);
    const net=()=>fetch(q).then(r=>{if(good(r))c.put(q,r.clone()).catch(()=>{});return r});
    // явная просьба взять из сети (перезагрузка без кэша, проверки) — сначала сеть
    if(q.cache==='reload'||q.cache==='no-store')return net().catch(async()=>await c.match(q,{ignoreVary:true})||Response.error());
    const hit=await c.match(q,{ignoreVary:true,ignoreSearch:own&&q.mode==='navigate'});
    if(hit){if(own)e.waitUntil(net().catch(()=>{}));return hit}// своё обновляем тихо, чужое (three.js, шрифты) не меняется
    try{return await net()}catch(er){if(q.mode==='navigate')return await c.match('index.html')||Response.error();return Response.error()}})())});
