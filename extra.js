/* Дополнения: звуки (Web Audio, без файлов), значки наград (рисунки) и код переноса прогресса.
   Здесь нет ничего про память и уроки: это делает app.js. Если этот файл не загрузился, app.js работает без звука и значков. */
const Extra=(()=>{
// ---------- звуки: тихие и короткие, собираются из простых волн и шума ----------
let ac=null,on=false,noise=null;
const ctx=()=>{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A()}if(ac.state==='suspended')ac.resume().catch(()=>{});return ac};
const VOL=.22;// общий уровень: тихо
function tone(c,t,f1,f2,d,type='sine',g=.5){const o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g*VOL,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(c.destination);o.start(t);o.stop(t+d+.02)}
function hiss(c,t,d,kind,freq,g=.5){if(!noise){noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const x=noise.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}
  const s=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();s.buffer=noise;f.type=kind;f.frequency.value=freq;
  v.gain.setValueAtTime(g*VOL,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(v).connect(c.destination);s.start(t);s.stop(t+d+.02)}
const S={
  ok:(c,t)=>{tone(c,t,660,0,.13,'sine',.5);tone(c,t+.09,880,0,.2,'sine',.5)},
  bad:(c,t)=>{tone(c,t,240,170,.24,'triangle',.45)},
  // бульканье: несколько пузырьков, каждый быстро поднимается по высоте
  pour:(c,t)=>{for(let i=0;i<4;i++){const f=280+Math.random()*260;tone(c,t+i*.075+Math.random()*.02,f,f*1.9,.07,'sine',.42)}},
  fizz:(c,t)=>{hiss(c,t,.9,'highpass',3200,.35)},
  pop:(c,t)=>{hiss(c,t,.16,'lowpass',900,1);tone(c,t,150,55,.18,'sine',.6)},
  badge:(c,t)=>{[523,659,784,1047].forEach((f,i)=>tone(c,t+i*.09,f,0,i===3?.4:.16,'triangle',.4))}};
const sound={get on(){return on},set(b){on=!!b},play(n){if(!on||!S[n])return;try{const c=ctx();if(c)S[n](c,c.currentTime+.01)}catch(e){}}};

// ---------- значки: рисунок в кружке ----------
const P={
  star:'<path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="currentColor"/>',
  book:'<path d="M3 5.6C6 4.2 9 4.2 12 6.2c3-2 6-2 9-.6v13.2c-3-1.3-6-1.3-9 .7-3-2-6-2-9-.7Z" fill="currentColor"/><path d="M12 6.4v13" stroke="var(--bdc)" stroke-width="1.6"/>',
  flame:'<path d="M12 2.2c1.2 4 6.3 5.8 6.3 12a6.3 6.3 0 0 1-12.6 0c0-3.2 1.9-5 3.1-6.2.1 2 1 3.2 2.2 3.4-.2-4.2-.6-6.4 1-9.2Z" fill="currentColor"/>',
  flask:'<path d="M9 3h6M10 3v6.2L4.6 18.4A2 2 0 0 0 6.3 21.4h11.4a2 2 0 0 0 1.7-3L14 9.2V3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M7.2 15h9.6l2 3.6a1 1 0 0 1-.9 1.5H6.1a1 1 0 0 1-.9-1.5Z" fill="currentColor"/>',
  bolt:'<path d="M13.2 2 4.5 13.6h6.6L10 22l9-12h-6.8Z" fill="currentColor"/>',
  list:'<path d="M4 6.5l1.7 1.7L9 5M4 12.5l1.7 1.7L9 11M4 18.5l1.7 1.7L9 17M12 7h8M12 13h8M12 19h8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  check:'<path d="M4.5 12.5l5 5L19.5 7" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
  cap:'<path d="M12 4 1.5 9 12 14l8.5-4v6h2V9Z" fill="currentColor"/><path d="M6 12v4.6c3.3 2.6 8.7 2.6 12 0V12l-6 2.9Z" fill="currentColor"/>',
  cup:'<path d="M7 3.5h10v4a5 5 0 0 1-10 0ZM7 5H3.5v1a3.6 3.6 0 0 0 3.6 3.6M17 5h3.5v1a3.6 3.6 0 0 1-3.6 3.6M10.5 12.5h3v3.5h3v3.5h-9V16h3Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
  ask:'<path d="M8.6 8.4a3.6 3.6 0 1 1 5.2 3.2c-1.2.6-1.8 1.4-1.8 2.8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="19.2" r="1.9" fill="currentColor"/>',
  again:'<path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.5 3.5v4.2h-4.2" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  lock:'<path d="M7.5 10.5V8a4.5 4.5 0 0 1 9 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/>'};
// i: имя рисунка или короткий текст (число)
const icon=i=>P[i]?`<svg viewBox="0 0 24 24" aria-hidden="true">${P[i]}</svg>`:`<span aria-hidden="true">${i}</span>`;

// ---------- код переноса: JSON → сжатие (если браузер умеет) → base64url ----------
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=s=>{const t=atob(s.replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(t,c=>c.charCodeAt(0))};
const pipe=async(u,S)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
const Z=typeof CompressionStream!=='undefined';
async function pack(o){const u=new TextEncoder().encode(JSON.stringify(o));
  if(Z)try{return'HZ'+b64(await pipe(u,new CompressionStream('deflate-raw')))}catch(e){}
  return'HJ'+b64(u)}
// любой мусор на входе → null, без исключений
async function unpack(s){try{s=String(s||'').replace(/\s+/g,'');const k=s.slice(0,2),body=s.slice(2);if(!body||!/^[A-Za-z0-9_-]+$/.test(body))return null;
  let u=unb64(body);if(k==='HZ'){if(typeof DecompressionStream==='undefined')return null;u=await pipe(u,new DecompressionStream('deflate-raw'))}else if(k!=='HJ')return null;
  const o=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(u));return o&&typeof o==='object'&&!Array.isArray(o)?o:null}catch(e){return null}}

return{sound,icon,pack,unpack}})();
