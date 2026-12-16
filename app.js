/* Экраны: приветствие, главная, урок по карточкам, лаборатория, словарь.
   Химия в chem.js, уроки в grade7.js, course.js, grade9.js, grade10.js и grade11.js, органика в org.js, термины в terms.js, рисунки в pics.js и pics3d.js, тренажёры в labs.js, 3D-стакан в stage3d.js.
   Память (ключ himlab): log журнал, done задания, course пройденные уроки, gr класс, at [урок, карточка, прогноз], hi приветствие показано, look вид (dark тёмный, иначе светлый),
   rev вопросы на повторение {урок|метка: {d день, когда показать, s верных подряд}}, ct лучший итог проверки главы {класс-глава: [верно, всего]},
   bd значки {значок: день получения}, days дни занятий (последние 40), snd звук включён (1). */
{
const $=i=>document.getElementById(i),{R,SH,react,ionic}=Chem,EX=Course.EX,info=f=>EX[f]||Chem.info(f),sub=f=>R[f]||EX[f];
// общие формулы: CnH2n+2 → CₙH₂ₙ₊₂ (индекс целиком внизу), потом обычные числа внизу
const F=f=>f.replace(/CnH(2n(?:[+−-]\d)?|n)(?![A-Za-z0-9])/g,'C<sub>n</sub>H<sub>$1</sub>').replace(/([A-Za-z)\]])(\d+)/g,'$1<sub>$2</sub>').replace(/\)n(?![a-z])/g,')<sub>n</sub>').replace(/\bMr\b|\bAr(?=\()/g,m=>m[0]+'<sub>r</sub>').replace(/\bVm\b/g,'V<sub>m</sub>').replace(/\bNA\b/g,'N<sub>A</sub>').replace(/([mD])(практ\.|теор\.|возд\.)(?=\()|(ω)(\d)(?=[ =])/g,(_,a,b,c,d)=>a?a+'<sub>'+b+'</sub>':c+'<sub>'+d+'</sub>').replace(/\((р|в|к)-(ра|ва|ты)\)/g,'($1\u2011$2)').replace(/(\d) (?=(?:г|кг|мг|моль|дм³|см³|м³|л|мл|%|°C|кПа|нм)(?![а-яёА-ЯЁA-Za-z]))/g,'$1\u00a0');
const lb=f=>F(EX[f]?.l??f);// подпись вещества: у органики она бывает своей
const low=s=>s[0].toLowerCase()+s.slice(1);
let mem={done:[],log:[]};try{const m=JSON.parse(localStorage.himlab||'');if(Array.isArray(m.done)&&Array.isArray(m.log))mem=m;mem.log=mem.log.filter(x=>R[x[0]]&&(!x[1]||R[x[1]]))}catch(e){}
if(!Array.isArray(mem.course))mem.course=[];
const save=()=>{try{localStorage.himlab=JSON.stringify(mem)}catch(e){}};
let a=null,b=null,heat=false,tab='salt',quiz=null,score=[0,0];

// сколько всего реакций в лаборатории
const names=Object.keys(R),sig=r=>r.l.map(x=>x[1]).sort().join('+')+'='+r.p.map(x=>x[1]).sort().join('+');
const ALL=new Set(),YES=[],NO=[];
names.forEach((x,i)=>{for(let j=i;j<names.length;j++){const y=j===i?null:names[j],c=react(x,y,false),h=react(x,y,true);
  for(const r of[c,h])if(r.ok)ALL.add(sig(r));
  if(y&&(c.ok||h.ok))YES.push([x,y]);else if(y&&!c.out&&!c.ind&&R[x].k!=='ind'&&R[y].k!=='ind')NO.push([x,y])}});

const num=n=>n>1||typeof n==='string'?n:'';
function eqHTML(r){
  const gasIn=r.l.some(x=>info(x[1]).st==='g'),dry=!r.aq;
  const s=(q,p)=>q.filter(x=>x[1]!==r.cat).map(([n,f])=>{let m='';if(p){const st=info(f).st;if((st==='g'||f==='HCl'&&dry)&&!gasIn&&!r.quiet?.includes(f))m='↑';else if(st==='s'&&r.aq)m='↓'}return`<span>${num(n)}${F(f)}${m}</span>`}).join(' + ');
  // знак как в учебниках: «=», у органических реакций 10 класса (Колевич) — «→»
  const org=L?.gr===10&&[...r.l,...r.p].some(x=>EX[x[1]]?.k==='org'||/C\d*H/.test(x[1]));
  return s(r.l)+' '+(r.rev?'⇄':org?'→':'=')+' '+s(r.p,1);
}
const ionHTML=s=>s.map(([n,f,z])=>`<span style="white-space:nowrap">${num(n)}${F(f)}${z?`<sup>${Math.abs(z)>1?Math.abs(z):''}${z>0?'+':'−'}</sup>`:''}</span>`).join(' + ');

function seeText(r){
  if(r.org)return r.see+'.';
  const out=[];if(r.see)out.push(r.see);
  const has=f=>r.see.includes(f.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]))||r.see.includes('осад');
  const gi=r.l.some(x=>info(x[1]).st==='g');
  for(const[,f]of r.p){const i=info(f);
    if(i.st==='s'){if(r.aq){if(!has(f)&&R[f]?.k!=='met'&&!r.slow)out.push(`Выпадает ${i.cw} осадок ${F(f)}`)}else if(!r.see)out.push(`Получается твёрдое вещество: ${i.name}, цвет ${i.cw}`)}
    else if(i.st==='g')out.push(`Выделяется ${F(f)}: ${i.sm}`);
    else if(f==='HCl'&&!r.aq)out.push(`Выделяется HCl: ${i.sm}`);
    else if(i.st==='aq'&&i.cw&&!/раствор/i.test(r.see))out.push(`Раствор ${i.cw}`)}
  if(!out.length)out.push('Внешне почти ничего не заметно');
  return out.join('. ')+'.';
}

// ---------- рисунок стакана ----------
function scene(r,a,b){
  const xs=[a,b].filter(f=>f&&f!=='лучинка').map(sub);let liq=null,sed=[],gas=null,bub=false;
  const wet=r.ok?r.aq:xs.some(x=>x.st==='aq'||x.st==='l'&&x.f!=='SO3');
  if(r.ok){const p=r.p.map(x=>info(x[1]));
    if(wet){const c=p.find(x=>x.st==='aq'&&x.cw),i2=r.p.some(x=>x[1]==='I2');liq=r.tint?r.tint:i2?'#a8642a':c?c.col:'#cfe8f7'}
    sed=p.filter(x=>x.st==='s'&&x.f!=='I2').map(x=>x.col);
    const g=p.filter(x=>x.st==='g');bub=g.length>0;gas=g.find(x=>x.cw)?.col||(g.length?'#dbeaf3':null);
    if(!wet&&p.some(x=>x.st==='l'))liq=null;
    if(r.quiet)bub=false;if(r.mirror)sed=[];
  }else{
    if(wet){const c=xs.find(x=>x.k==='ind')||xs.find(x=>x.st==='aq'&&x.cw);liq=r.ind?r.col:c?c.col:'#cfe8f7'}
    sed=xs.filter(x=>x.st==='s').map(x=>x.col);const g=xs.find(x=>x.st==='g');gas=g?g.col:null;
  }
  return{liq,sed,gas,bub,wet,dropw:r.ok&&!wet&&r.p.some(x=>x[1]==='H2O')};
}
const rnd=(i,k)=>{const x=Math.sin(i*91.7+k*47.3)*9999;return x-Math.floor(x)};
// el: куда рисуем; own: своя картинка вместо расчёта (загадки)
function paint(el,r,a,b,heat,own){
  const s=own||scene(r,a,b),B=292,id='in-'+el.id;let h=Pics.fond('',heat?318:252);
  h+=`<defs><clipPath id="${id}"><path d="M91 52V274Q91 ${B} 109 ${B}H251Q269 ${B} 269 274V52Z"/></clipPath></defs>`;
  h+=`<ellipse cx="184" cy="${heat?362:304}" rx="124" ry="8" fill="#5b3413" opacity=".25"/>`;
  if(heat)h+=`<path d="M62 300H298M84 300L66 364M276 300L294 364" stroke="#7d93ab" stroke-width="5" stroke-linecap="round" fill="none"/><g class="fl"><path d="M180 298C156 318 154 334 162 352H198C206 334 204 318 180 298Z" fill="#ff9d1f"/><path d="M180 318C168 330 168 340 172 352H188C192 340 192 330 180 318Z" fill="#fff1a8"/></g><path d="M166 350H194V366H166Z" fill="#8fa3b5"/>`;
  h+=`<path d="M91 52V274Q91 ${B} 109 ${B}H251Q269 ${B} 269 274V52Z" fill="#f4f9fd"/><g clip-path="url(#${id})">`;
  if(s.gas)h+=`<rect x="88" y="66" width="186" height="${s.wet?90:228}" fill="${s.gas}" opacity="${s.gas==='#dbeaf3'?.6:.75}"/>`;
  if(s.wet)h+=`<path d="M88 150Q134 144 180 150T272 150V296H88Z" fill="${s.liq}" style="transition:fill .5s"/><path d="M88 150Q134 144 180 150T272 150" stroke="#ffffffb0" stroke-width="4" fill="none"/>`;
  s.sed.forEach((c,i)=>{const n=s.sed.length;
    if(s.wet&&(r.ok||s.low)){const y=B-38*(n-i)/n*1.15;h+=`<g class="sed"><path d="M88 ${y}Q120 ${y-12} 150 ${y-2}T214 ${y-4}T274 ${y}V296H88Z" fill="${c}" stroke="#00000026" stroke-width="1.5"/>${[...Array(12)].map((_,k)=>`<circle cx="${102+rnd(k,i)*156}" cy="${y-14-rnd(k,i+5)*64}" r="${2+rnd(k,i+9)*3.5}" fill="${c}" stroke="#00000026"/>`).join('')}</g>`}
    else{const cx=n>1?140+i*76:180,w=n>1?46:74;h+=`<path d="M${cx-w} 294Q${cx-w*.5} ${n>1?262:246} ${cx} ${n>1?252:232}Q${cx+w*.5} ${n>1?262:246} ${cx+w} 294Z" fill="${c}" stroke="#00000033" stroke-width="1.5"/><path d="M${cx+6} ${n>1?253:233}Q${cx+w*.5} ${n>1?262:246} ${cx+w} 294H${cx+w*.3}Z" fill="#00000018"/>`}});
  if(s.bub)h+=[...Array(13)].map((_,k)=>`<circle class="bub" style="animation-delay:${-rnd(k,3)*2.2}s" cx="${106+rnd(k,1)*148}" cy="${270-rnd(k,2)*20}" r="${3+rnd(k,4)*5}" fill="#ffffffa8" stroke="#6d8ba466"/>`).join('');
  const al=r.ok&&s.wet&&[a,b].find(f=>f==='Na'||f==='K');
  if(al)h+=`<g class="run">${al==='K'?'<path d="M180 148C162 132 168 112 180 92C192 112 198 132 180 148Z" fill="#a45cff"/><path d="M180 146C172 136 174 126 180 114C186 126 188 136 180 146Z" fill="#f0dcff"/>':''}<circle cx="180" cy="147" r="11" fill="${sub(al).col}" stroke="#5d6b78" stroke-width="2"/><circle cx="176" cy="143" r="3" fill="#fff"/></g>`;
  if(r.ok&&r.burn)h+=`<path d="M180 80C120 150 112 200 140 244H220C248 200 240 150 180 80Z" fill="${r.burn}" opacity=".85"/><path d="M180 140C150 184 150 214 164 244H196C210 214 210 184 180 140Z" fill="#fffbe6"/>`+(r.soot?[[150,76,15],[188,58,20],[222,80,13],[176,92,10]].map(([x,y,q])=>`<circle cx="${x}" cy="${y}" r="${q}" fill="#22242a" opacity=".8"/>`).join(''):'');
  if(r.top)h+='<rect x="88" y="146" width="186" height="58" fill="#ffe08a" opacity=".3"/><path d="M88 204H274" stroke="#fff" stroke-width="4"/>';
  if(r.ok&&r.mirror)h+='<rect x="88" y="146" width="186" height="152" fill="#b9c3cf"/><path d="M112 150L150 290M140 150L162 230M226 150L250 290" stroke="#f4f8fc" stroke-width="9"/>';
  if(s.dropw)h+=[[104,120],[120,92],[254,108],[246,146],[110,160]].map(([x,y])=>`<path d="M${x} ${y}q7 11 0 15q-7 -4 0 -15Z" fill="#7cc0ea"/>`).join('');
  h+=`</g><path d="M78 46Q91 48 91 62V274Q91 ${B} 109 ${B}H251Q269 ${B} 269 274V62Q269 48 278 46Z" fill="none" stroke="#7fa1c6" stroke-width="6" stroke-linejoin="round"/><path d="M106 74V258" stroke="#ffffffcc" stroke-width="7" stroke-linecap="round"/>`;
  h+=[110,150,190,230].map((y,i)=>`<path d="M${i%2?244:236} ${y}H262" stroke="#4a6f92" stroke-width="2.5" opacity=".55"/>`).join('');
  if(b==='лучинка')h+=`<path d="M${heat?'214 118L300 8':'222 104L308 -6'}" stroke="#b98a52" stroke-width="7" stroke-linecap="round"/>`+(heat?'<path d="M214 122C190 108 194 84 212 58C232 84 238 108 214 122Z" fill="#ffb42b"/><path d="M214 118C204 110 206 98 213 86C222 98 224 110 214 118Z" fill="#fff6cf"/>':'<circle cx="222" cy="104" r="6" fill="#ff6a1c"/>');
  el.setAttribute('viewBox',innerWidth>640?'0 0 360 372':heat?'0 34 360 338':'0 34 360 282');el.innerHTML=h;
}
// звук опыта: бульканье, потом шипение газа или хлопок горения
const fx=(r,x,y,h)=>{const S=typeof Extra!=='undefined'?Extra.sound:null;if(!S?.on)return;S.play('pour');if(!r?.ok)return;
  let k='';try{k=r.burn||[x,y].includes('лучинка')||h&&!r.aq&&r.l?.some(q=>q[1]==='O2')?'pop':r.p?.some(q=>info(q[1])?.st==='g')?'fizz':''}catch(e){}if(k)setTimeout(()=>S.play(k),380)};
const draw=r=>Bk.show(r.ok===undefined?null:r,a,b,heat);
// ---------- 3D-стакан: один на весь сайт, переезжает с экрана на экран; если 3D недоступно, рисуем плоский ----------
const Bk=(()=>{const host=$('beaker'),svg=$('svg'),park=$('park');const calm=matchMedia('(prefers-reduced-motion:reduce)');// без лишнего движения: сразу показываем итог опыта
  let st=null,state='',cur=null;
  const R3={R:{...R,...EX},info};
  const fall=()=>{st=null;state='off';host.classList.remove('is3d');again()};
  const again=()=>{if(!cur)return;const[r,a,b,h]=cur,two=a==='лучинка'||b==='лучинка';host.classList.toggle('is3d',!!st&&!two);
    if(st&&!two){st.set(r||{},a,b,h);if(calm.matches)st.show(14)}else if(a)paint(svg,r||{ok:false},a,b,h);else paint(svg,{ok:false},null,null,false,{sed:[],wet:false})};
  const load=()=>{if(state)return;state='wait';Stage3D.create(host,{chem:R3,onFail:fall}).then(s=>{st=s;state='on';again()}).catch(e=>{console.warn('3D недоступно:',e.message);fall()})};
  $('rep').onclick=()=>st?.replay();$('stir').onclick=()=>st?.stir();
  return{put(el){(el||park).append(host);if(el)load()},show(...x){cur=x;again()},get stage(){return st}}})();

// ---------- объёмные рисунки: один холст на сайт; живёт в уроке, а в словаре переезжает в открытое слово.
// Пока холст не готов или не запустился, виден плоский рисунок (flat) ----------
const P3=(()=>{const host=$('l3d'),calm=matchMedia('(prefers-reduced-motion:reduce)'),home=host.parentElement;let st=null,state='',cur=null,fl=$('lsvg');
  const sync=()=>{if(!st||!cur)return;host.hidden=false;fl.style.display='none';try{const re=st.show(cur,calm.matches);$('zre').hidden=calm.matches||!re}catch(e){st.destroy();off(e)}};
  const off=e=>{st=null;state='off';if(e)console.warn('3D-рисунок недоступен:',e.message||e);host.hidden=true;if(cur)fl.style.display=''};
  // into(место, плоский рисунок): перенести холст; без аргументов — домой, в урок
  const into=(box=home,flat=$('lsvg'))=>{if(host.parentElement===box&&fl===flat)return;cur=null;host.hidden=true;st?.stop();if(fl!==flat)fl.style.display='';box.append(host);fl=flat};
  const load=()=>{if(state)return;state='wait';Pics3D.create(host,{onFail:off}).then(s=>{st=s;state='on';sync()}).catch(off)};
  $('zre').onclick=()=>st?.replay();
  return{load,into,show(s){if(!Pics3D.has(s)||cur===s)return;cur=s;load();sync()},on:s=>cur===s,hide(){cur=null;host.hidden=true;st?.stop()},get box(){return host.parentElement},get stage(){return st}}})();

// ---------- задания ----------
const P=(r,f)=>r.ok&&r.p.some(x=>x[1]===f),inL=(r,f)=>r.ok&&r.l.some(x=>x[1]===f);
const TASKS=[
['cu','Получи голубой осадок Cu(OH)2','Нужны растворимая соль меди и щёлочь.',r=>P(r,'Cu(OH)2')],
['co2','Добудь углекислый газ с помощью кислоты','Карбонаты «шипят» от кислот. Мел — тоже карбонат.',r=>P(r,'CO2')&&r.l.some(x=>R[x[1]]?.k==='acid')],
['neu','Проведи нейтрализацию','Кислота и основание дают соль и воду.',r=>r.ok&&/нейтр/.test(r.type)],
['h2','Вытесни водород из кислоты металлом','Металл должен стоять левее водорода. Азотная кислота не подойдёт.',r=>P(r,'H2')&&r.l.some(x=>R[x[1]]?.k==='acid')],
['ag','Вытесни серебро из его соли','Подойдёт металл, который активнее серебра.',r=>P(r,'Ag')&&inL(r,'AgNO3')&&r.l.length>1],
['lime','Погаси известь','Негашёная известь — это CaO. Гасят её водой.',r=>inL(r,'CaO')&&inL(r,'H2O')],
['phth','Окрась фенолфталеин в малиновый','Он меняет цвет только в щелочной среде.',r=>r.ind&&r.cw==='малиновый'],
['salt','Окрась лакмус в красный раствором соли','Ищи соль слабого основания и сильной кислоты.',r=>r.ind&&r.cw==='красный'&&[a,b].includes('лакмус')&&[a,b].some(x=>R[x]?.k==='salt')],
['gold','Устрой «золотой дождь» PbI2','Одно вещество с ионами свинца, другое с иодид-ионами.',r=>P(r,'PbI2')],
['so4','Докажи, что в растворе есть сульфат-ион','Реактив на сульфаты — растворимая соль бария.',r=>P(r,'BaSO4')&&r.aq],
['amph','Раствори Al(OH)3 в щёлочи','Он амфотерный. Горелка не нужна, иначе будет сплавление.',r=>inL(r,'Al(OH)3')&&r.p.some(x=>x[1].includes('['))],
['therm','Получи железо с помощью алюминия','Возьми оксид железа и включи горелку.',r=>P(r,'Fe')&&inL(r,'Al')&&inL(r,'Fe2O3')],
];
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="var(--hot)"/></svg>';
const CHECK=d=>`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10.5" stroke="var(--hot)" stroke-width="2" ${d?'fill="var(--hot)"':''}/>${d?'<path d="M7 12.5l3.5 3.5L17 9" stroke="var(--onhot)" stroke-width="2.5"/>':''}</svg>`;
function tasks(){$('tasks').innerHTML=TASKS.map(([id,t,h])=>{const d=mem.done.includes(id);return`<li class="${d?'done':''}">${CHECK(d)}<div><span>${F(t)}</span>${d?'':`<details><summary>Подсказка</summary><p>${F(h)}</p></details>`}</div></li>`}).join('')}

// ---------- журнал ----------
const found=()=>new Set(mem.log.map(x=>{const r=react(...x);return r.ok?sig(r):''}).filter(Boolean)).size;
const plural=(n,o)=>o[n%10===1&&n%100!==11?0:n%10>1&&n%10<5&&(n%100<10||n%100>20)?1:2];
function log(){const n=found();$('count').textContent=`Открыто реакций: ${n} из ${ALL.size}`;
  $('logn').textContent=`${n} ${plural(n,['реакция открыта','реакции открыты','реакций открыто'])} из ${ALL.size}. Нажми на уравнение, чтобы повторить опыт.`;
  $('log').innerHTML=mem.log.slice(0,24).map((x,i)=>{const r=react(...x);return r.ok?`<li><button data-i="${i}">${eqHTML(r)}</button></li>`:''}).join('')}

function record(r,a,b,heat){const s=sig(r);mem.log=mem.log.filter(x=>{const y=react(...x);return y.ok&&sig(y)!==s});mem.log.unshift([a,b,heat]);act();save();log();award()}

// ---------- полка ----------
const known=()=>new Set(Course.grades.filter(g=>g.n<=(mem.gr||7)).flatMap(g=>g.ch.flatMap(c=>c.L.flatMap(l=>(l.k||[]).flatMap(k=>k.k==='do'?k.sh:[])))));
function shelf(){
  const q=$('q').value.trim().toLowerCase(),hint=$('hint').checked&&a,kn=$('allr').checked?null:known();
  $('tabs').innerHTML=SH.map(([k,n])=>`<button role="tab" id="t-${k}" data-k="${k}" aria-selected="${!q&&k===tab}">${n}</button>`).join('');
  const g=q?names.filter(f=>{const i=R[f];return f.toLowerCase().includes(q)||i.name.includes(q)||i.sub.includes(q)||SH.find(s=>s[0]===i.g)[1].toLowerCase().includes(q)||({met:'металл',non:'неметалл',acid:'кислота',base:'основание',salt:'соль',ox:'оксид'}[i.g]||'').includes(q)}):names.filter(f=>R[f].g===tab&&(!kn||kn.has(f)||f===a||f===b));
  $('grid').innerHTML=g.map(f=>{const i=R[f],on=f===a||f===b;let c=on?'on':'';if(hint&&f!==a){const r=react(a,f,true),r2=react(a,f,false);c+=r.ok||r2.ok||r.ind?' can':' off'}if(/[а-я]/.test(f))c+=' w';
    return`<button draggable="true" class="${c}" data-f="${f}" aria-pressed="${on}" style="--c:${i.col}"><b>${F(f)}</b><small>${i.name}${i.sub?', '+i.sub:''}</small></button>`}).join('')||'<p>Ничего не нашлось. Попробуй формулу латиницей или русское название.</p>';
}

// ---------- показ результата ----------
function render(fresh){
  const r=a?react(a,b,heat):null;
  $('slots').innerHTML=[a,b].map((f,i)=>f?`<button data-x="${i}" aria-label="Убрать ${f}"><span style="all:unset">${F(f)}</span><i>×</i></button>`:`<span>${i?'+ второе':'вещество'}</span>`).join('');
  $('heat').setAttribute('aria-pressed',heat);$('heat').textContent=heat?'Горелка включена':'Включить горелку';
  $('goal').hidden=true;$('prod').innerHTML='';$('ion').innerHTML='';
  if(!r){draw({ok:false,why:''});$('st').className='';$('st').textContent='Стакан пуст';$('eq').textContent='Выбери вещество';$('see').textContent='Нажми на реактив на полке или перетащи его в стакан.';$('whyband').hidden=true;hl();return}
  $('whyband').hidden=false;draw(r);
  const pair=[a,b].filter(Boolean).map(f=>`<span>${F(f)}</span>`).join(' + ');
  const st=$('st');st.className='';
  $('ty').textContent='Почему так';$('why').innerHTML=r.why;
  if(r.ok){st.className='ok';st.textContent='Реакция идёт';$('eq').innerHTML=eqHTML(r);$('see').innerHTML=seeText(r);$('ty').textContent=r.type+(r.rev?', обратимая':'')+(r.heat&&heat?', при нагревании':'');
    $('prod').innerHTML=r.p.map(([,f])=>{const i=info(f),c=`<i class="sw" style="background:${i.col}"></i><span><b>${F(f)}</b><br>${i.name}${R[f]?'<br><em>взять в новый опыт</em>':''}</span>`;return R[f]?`<button data-p="${f}">${c}</button>`:`<div>${c}</div>`}).join('');
    const n=ionic(r);if(n)$('ion').innerHTML='<h3>Ионный вид</h3>'+(n.same?'':`<p class="ion"><b>Полное:</b> ${ionHTML(n.full[0])} = ${ionHTML(n.full[1])}</p>`)+`<p class="ion"><b>Сокращённое:</b> ${ionHTML(n.net[0])} = ${ionHTML(n.net[1])}</p>`;
    record(r,a,b,heat);
  }else if(r.ind){st.textContent='Индикатор';$('eq').innerHTML=pair;$('see').textContent=r.med?`Цвет: ${r.cw}. Среда ${r.med}.`:'Раствор обесцветился.'}
  else if(r.need){st.className='heat';st.textContent='Нужен нагрев';$('eq').innerHTML=pair;$('see').textContent='Пока ничего не происходит. Включи горелку.'}
  else if(r.out){st.textContent='Вне школьной программы';$('eq').innerHTML=pair;$('see').textContent='Для этой пары нет надёжного школьного ответа.'}
  else if(!b){st.textContent='В стакане одно вещество';$('eq').innerHTML=`<span>${F(a)}</span>`;const i=R[a];$('see').textContent=i.name[0].toUpperCase()+i.name.slice(1)+(i.sm?': '+i.sm:i.cw?', цвет: '+i.cw:'')+'.'}
  else{st.textContent='Реакция не идёт';$('eq').innerHTML=pair;$('see').textContent='Вещества просто остаются рядом, новых не образуется.'}
  if(fresh){const t=TASKS.find(t=>!mem.done.includes(t[0])&&t[3](r));if(t){mem.done.push(t[0]);save();tasks();award();$('goal').innerHTML='Задание выполнено: '+F(low(t[1]));$('goal').hidden=false}}
  hl();
}
function hl(){
  const cs=[a,b].flatMap(f=>{const k=Chem.ION[f];return k?[k[0]]:R[f]?.k==='met'?[f==='Fe'?'Fe2':f]:[]});
  const ms=cs.map(c=>Chem.CAT[c][0]);
  $('act').innerHTML=Chem.ACT.map((m,i)=>`<span class="${m==='H'?'h':i>9?'r':''} ${ms.includes(m)?'cur':''}">${m}</span>`).join('');
  const AN=Object.entries(Chem.AN),q=z=>z>1?z:'';
  $('sol').innerHTML='<thead><tr><th></th>'+AN.map(([f,[z]])=>`<th>${F(f)}<sup>${q(z)}−</sup></th>`).join('')+'</tr></thead><tbody>'+Object.entries(Chem.CAT).filter(c=>c[0]!=='H').map(([c,[s,z]])=>`<tr class="${cs.includes(c)?'cur':''}"><th>${F(s)}<sup>${q(z)}+</sup></th>${AN.map(([n])=>{const v=Chem.sol(c,n);return`<td class="${v==='–'?'x':v}">${v}</td>`}).join('')}</tr>`).join('')+'</tbody>';
}
const up=()=>{if($('bench').getBoundingClientRect().top<-90)$('bench').scrollIntoView({behavior:'smooth'})};
function add(f){
  if(!R[f])return;
  if(f===a){a=b;b=null}else if(f===b)b=null;else if(!a)a=f;else b=f;
  render(true);shelf();if(a&&b)up();if(a)fx(react(a,b,heat),a,b,heat)
}
function load(x,y,h){if(view!=='lab')go('lab');a=x;b=y;heat=!!h;render(true);shelf();up()}

// ---------- тренажёр ----------
const ANS=['Идёт сразу','Идёт при нагревании','Не идёт'];
function ask(){const w=Math.random();
  const p=w<.36?NO:YES.filter(([x,y])=>react(x,y,false).ok===(w<.72));
  quiz=p[Math.floor(Math.random()*p.length)];if(Math.random()<.5)quiz=[quiz[1],quiz[0]];
  $('qp').innerHTML=F(quiz[0])+' + '+F(quiz[1]);$('qr').innerHTML='';
  $('qa').innerHTML=ANS.map((t,i)=>`<button data-a="${i}">${t}</button>`).join('')}
function answer(i){
  const[x,y]=quiz,c=react(x,y,false),h=react(x,y,true),t=c.ok?0:h.ok?1:2,r=t===0?c:h;
  score[1]++;if(i===t)score[0]++;beep(i===t);
  [...$('qa').children].forEach((e,k)=>{e.disabled=true;if(k===t)e.className='y';else if(k===i)e.className='n'});
  $('qs').textContent=`Верно ${score[0]} из ${score[1]}.`;
  $('qr').innerHTML=`<p><b>${i===t?'Верно.':'Нет.'}</b> ${r.ok?eqHTML(r)+'. ':''}${r.why}</p><div class="ctl"><button class="btn" id="qn">Следующая пара</button><button class="btn" id="qb">Показать в стакане</button></div>`;
  $('qn').onclick=ask;$('qb').onclick=()=>load(x,y,t===1)}

// ---------- события ----------
$('grid').onclick=e=>{const t=e.target.closest('[data-f]');if(t)add(t.dataset.f)};
$('grid').ondragstart=e=>{const t=e.target.closest('[data-f]');if(t)e.dataTransfer.setData('text/plain',t.dataset.f)};
const D=$('drop');D.ondragover=e=>{e.preventDefault();D.classList.add('over')};D.ondragleave=()=>D.classList.remove('over');
D.ondrop=e=>{e.preventDefault();D.classList.remove('over');const f=e.dataTransfer.getData('text/plain');if(f!==a&&f!==b)add(f)};
$('tabs').onclick=e=>{const t=e.target.closest('[data-k]');if(t){tab=t.dataset.k;$('q').value='';shelf();$('t-'+tab).focus({preventScroll:true})}};
$('q').oninput=shelf;$('allr').onchange=shelf;$('hint').onchange=shelf;
$('slots').onclick=e=>{const t=e.target.closest('[data-x]');if(t){if(t.dataset.x==='0'){a=b;b=null}else b=null;render();shelf()}};
$('heat').onclick=()=>{heat=!heat;render(true)};
$('clr').onclick=()=>{a=b=null;heat=false;render();shelf()};
$('rnd').onclick=()=>{const k=known(),Y=$('allr').checked?YES:YES.filter(p=>k.has(p[0])&&k.has(p[1])),p=Y[Math.floor(Math.random()*Y.length)];load(p[0],p[1],!react(p[0],p[1],false).ok)};
$('prod').onclick=e=>{const t=e.target.closest('[data-p]');if(t){a=t.dataset.p;b=null;heat=false;tab=R[a].g;render();shelf()}};
$('log').onclick=e=>{const t=e.target.closest('[data-i]');if(t)load(...mem.log[t.dataset.i])};
$('qa').onclick=e=>{const t=e.target.closest('[data-a]');if(t&&!t.disabled)answer(+t.dataset.a)};
$('toshelf').onclick=()=>$('shelf').scrollIntoView({behavior:'smooth'});

// ---------- главная ----------
// карточки «А ты знал?» вставляет сам app.js: если браузер взял старый app.js из кэша, а facts.js уже новый, урок не сломается
if(typeof Facts!=='undefined')Facts.put(Course);
const {grades,SOON,all}=Course,byId=Object.fromEntries(all.map(l=>[l.id,l])),done=l=>mem.course.includes(l.id),UR=['урок','урока','уроков'];
const G=()=>grades.find(g=>g.n===mem.gr)||grades[0],lessons=g=>g.ch.flatMap(c=>c.L);
const nextL=()=>lessons(G()).find(l=>!done(l));
const name=l=>l.p?`§ ${l.p}. ${F(l.t)}`:F(l.t);
let openCh=null;
function path(){
  const g=G(),L=lessons(g),n=nextL(),cnt=L.filter(done).length,r=mem.at&&byId[mem.at[0]],go_=r&&r.gr===g.n&&!done(r)?r:n;
  $('v-path').style.setProperty('--cc',(go_||L[0]).ch.c);
  $('hook').innerHTML=go_?`<p class="step">${cnt||r?'Продолжаем':'Первый урок'} · ${g.n} класс</p><h2>${F(go_.t)}</h2><button class="go" data-l="${go_.id}">${r===go_&&mem.at[1]>0?'Продолжить урок':'Начать урок'}</button><div class="bar1" role="img" aria-label="Пройдено ${cnt} из ${L.length}"><i style="width:${cnt/L.length*100}%"></i></div><p class="cnt">Пройдено ${cnt} из ${L.length}</p>`
    :`<p class="step">${g.n} класс пройден</p><h2>Все ${L.length} ${plural(L.length,UR)} позади!</h2><button class="go" data-v="lab">Открыть лабораторию</button>`;
  $('grs').innerHTML=grades.map(x=>`<button data-gr="${x.n}" aria-pressed="${x===g}">${x.n} класс</button>`).join('');
  if(openCh==null||openCh>=g.ch.length)openCh=Math.max(0,g.ch.indexOf((go_||L[0]).ch));
  const dn=due().length;
  $('chs').innerHTML=(dn?`<section class="band ch rv" style="--cc:#c3b4ff"><div class="rvb"><span><b>Повторение</b><small>Вопросы, где была ошибка, возвращаются через 1, 3 и 7 дней${dn>PER?`. За один раз ${PER}`:''}.</small></span><button class="go" data-v="rev">Повторить ${dn} ${plural(dn,QC)}</button></div></section>`:'')+g.ch.map((c,i)=>{const k=c.L.filter(done).length,o=i===openCh;return`<section class="band ch" style="--cc:${c.c}"><div><button class="cht" data-ch="${i}" aria-expanded="${o}"><span><b>${c.n}. ${c.t}</b><small>${c.d}</small></span><em>${k} из ${c.L.length}</em></button>${o?`<ol>${c.L.map(l=>`<li><button data-l="${l.id}" class="${done(l)?'done':l===go_?'now':''}">${CHECK(done(l))}<span>${name(l)}${done(l)?'<span class="sr">, пройден</span>':''}</span></button></li>`).join('')}<li><button data-v="t-${g.n}-${i}" class="ct">${STAR}<span>Проверь себя<small>${mem.ct[g.n+'-'+i]?`Лучший итог: ${mem.ct[g.n+'-'+i].join(' из ')}`:`${tN(g,i)} ${plural(tN(g,i),QC)} по главе`}</small></span></button></li><li><button data-pr="${i}" class="pr">${PRN}<span>Распечатать главу<small>Новые слова и вопросы на листке</small></span></button></li></ol>`:''}</div></section>`}).join('');
  badges();$('soonb').hidden=!SOON.length;$('soon').innerHTML=SOON.map(([n,t])=>`<li><b>${n} класс</b> ${t.join(', ')}</li>`).join('');
  Bk.put($('herobk'));const x=react('CuSO4','NaOH',false);Bk.show(x,'CuSO4','NaOH',false)}

// ---------- урок: одна карточка на экране ----------
const rx=(a,b,h)=>Course.own(a,b,h)||react(a,b,h);
let L=null,ci=0,guess=null,ok_=[],A=null,B=null,H=false,fresh=false,who=null,M=null,X=null,miss=[],right=false,last='',lastP='',lastB=null,seenTerms=[];
const say=r=>r.ok?seeText(r):r.ind?`Цвет: ${r.cw}.`:r.say||(r.need?'Пока ничего не происходит. Попробуй включить горелку.':'Новых веществ не появилось.');
const btn=(d,t,c='')=>`<button ${d} class="${c}">${t}</button>`;
const card=()=>L.k?L.k[ci]:null;
const net=r=>{const n=ionic(r);return n&&!n.same?`<p class="ion"><b>Кратко, в ионах:</b> ${ionHTML(n.net[0])} = ${ionHTML(n.net[1])}</p>`:''};
function open_(id,from0){L=byId[id];guess=null;last=lastP='';lastB=null;if(L.who?.pic==='crystal'||Labs.who.d3[L.who?.pic]||L.k?.some(c=>c.k==='mix'||Pics3D.has(picOf(c))||Labs[c.lab]?.d3))P3.load();who=L.who?newWho():null;ci=0;
  if(!from0&&L.k&&mem.at&&mem.at[0]===id&&!done(L)&&mem.at[1]<L.k.length){ci=mem.at[1];guess=mem.at[2]??null}
  enter()}
function enter(){const c=card();ok_=[];A=B=null;H=false;fresh=false;miss=[];right=false;X=M=null;
  if(L.drill){if(ci>=L.k.length)drillDone()}
  else if(L.k){if(ci<L.k.length)mem.at=[L.id,ci,guess];else{if(!done(L))mem.course.push(L.id);mem.at=null}act();save();if(ci>=L.k.length)award()}
  if(c?.k==='lab')X=Labs[c.lab].start(c);if(c?.k==='mix')M={fe:1,sand:1,salt:1,w:0,f:0,n:'Всё перемешано. С чего начнёшь?'};lesson()}
function step_(d){ci=Math.max(0,ci+d);enter();$('lc').focus({preventScroll:true});scrollTo(0,0)}
const eqOn=()=>L.gr>7||L.p>=11;// до § 11 уравнений ещё не было
const goalsUI=c=>{const n=c.g.findIndex((g,i)=>!ok_[i]);return`<ol class="goals">${c.g.map((g,i)=>`<li class="${ok_[i]?'done':i===n?'now':''}">${CHECK(ok_[i])}<span data-n="Шаг ${i+1} из ${c.g.length}.">${F(g.t)}${ok_[i]?'<span class="sr">, сделано</span>':''}</span></li>`).join('')}</ol>`};
const allOk=()=>card().g.every((g,i)=>ok_[i]);
// порядок ответов: у каждого вопроса свой, но всегда один и тот же
const mixO=c=>{const h=[...c.q].reduce((s,x)=>(s*31+x.charCodeAt(0))%997,7),n=c.o.length,r=c.o.map((_,i)=>(i+h)%n);return h&8?r.reverse():r};
const CARD={
 ask:c=>`<h2>${F(c.q)}</h2><p class="note">Как думаешь? Ошибиться не страшно, скоро проверим.</p><div class="opts">${mixO(c).map(k=>btn(`data-g="${k}" aria-pressed="${guess===k}"`,F(c.o[k]))).join('')}</div>`,
 say:c=>`<h2>${F(c.t)}</h2>${c.x.map(x=>`<p class="big">${F(x)}</p>`).join('')}`,
 term(c){const[,d,s]=Terms[c.w];return`<h2>${c.w}</h2><div class="def"><h3>Определение</h3><p>${F(d)}</p></div><div class="simple"><h3>Простыми словами</h3><p>${F(s)}</p></div>`},
 do(c){const r=A?rx(A,B,H):null,g=c.g.find(g=>hit(g)),all_=allOk();
  return`<h2>${F(c.t)}</h2>${goalsUI(c)}<div class="out" aria-live="polite">${r?`${r.ok&&eqOn()?`<p class="eqs">${eqHTML(r)}</p>${r.cond?`<p class="note">Условия: ${F(r.cond)}</p>`:''}${c.ion?net(r):''}`:''}<p>${g?.s?F(g.s):B||r.ok||r.say?say(r):`В стакане ${sub(A).name}.`}</p>${c.ox?Labs.redoxHTML(r):''}`:`<p>${all_?'Готово!':'Нажми на вещество, и оно попадёт в стакан.'}</p>`}</div>
  <div class="mini" role="group" aria-label="Вещества для опыта">${c.sh.map(f=>btn(`data-f="${f}" aria-pressed="${f===A||f===B}" style="--c:${sub(f).col}"`,`<i></i><span><b>${sub(f).name}</b>${f==='лучинка'?'':' '+lb(f)}</span>`)).join('')}</div>
  <div class="ctl">${c.g.some(g=>g.h)?btn(`data-h aria-pressed="${H}"`,H?'Горелка горит':'Включить горелку'):''}${btn('data-e','Вылить всё')}</div>`},
 lab(c){const b=Labs[c.lab];return`<h2>${F(c.t)}</h2>${goalsUI(c)}<div class="out" aria-live="polite">${b.msg(X,c)}</div><div class="lab">${b.ui(X,c)}</div>`},
 mix(){const m=M,e=mixed();return`<h2>Раздели смесь</h2><ol class="goals">${[['fe','Железо отдельно'],['sand','Песок отдельно'],['salt','Соль отдельно']].map(([k,t])=>`<li class="mx ${m[k]===2?'done':''}">${CHECK(m[k]===2)}<span>${t}</span></li>`).join('')}</ol><div class="out" aria-live="polite"><p>${m.n}</p></div><div class="mini">${[['mag','Поднести магнит'],['wat','Налить воду'],['fil','Профильтровать'],['eva','Выпарить воду']].map(([k,t])=>btn(`data-m="${k}" ${e?'disabled':''}`,`<span><b>${t}</b></span>`)).join('')}</div><div class="ctl">${btn('data-m="new"','Перемешать заново')}</div>`},
 fact:c=>Facts.card(c,F),// «А ты знал?» из facts.js
 dq(c){const r=c.ans!=null,y=c.y?' '+F(c.y):'';return`<p class="step">${c.src.gr} класс · ${name(c.src)}</p><h2>${F(c.q)}</h2><div class="opts">${mixO(c).map(k=>btn(`data-dq="${k}" ${r?'disabled':''}`,F(c.o[k]),r&&k===c.a?'y':r&&k===c.ans?'n':'')).join('')}</div><div class="out" aria-live="polite">${r?c.ans===c.a?`<p><b>Верно!</b>${y||` Ответ: «${F(c.o[c.a])}».`}</p>`:`<p><b>Не то.</b> Верно: «${F(c.o[c.a])}».${y}</p>`:'<p>Выбери ответ. Его можно дать только один раз.</p>'}</div>`},
 quiz:c=>`<h2>${F(c.q)}</h2><div class="opts">${mixO(c).map(k=>btn(`data-c="${k}" ${miss.includes(k)||right?'disabled':''}`,F(c.o[k]),right&&k===c.a?'y':miss.includes(k)?'n':'')).join('')}</div><div class="out" aria-live="polite">${right?`<p><b>Верно!</b> ${F(c.y)}</p>`:miss.length?'<p><b>Не то.</b> Попробуй ещё раз.</p>':''}</div>`};
const nxt=()=>{const s=lessons(grades.find(g=>g.n===L.gr));return s[s.indexOf(L)+1]};
function endUI(){const q=L.k.find(c=>c.k==='ask'),t=L.k.filter(c=>c.k==='term').map(c=>c.w),n=nxt();
  return`<h2>Урок пройден!</h2>${guess==null?'':`<p class="big">${guess===q.a?`Твой прогноз подтвердился: «${F(q.o[q.a])}».`:`В начале ты думал иначе: «${F(q.o[guess])}». А на деле верно «${F(q.o[q.a])}».`.replace('ты думал иначе','прогноз был другим')}</p>`}${t.length?`<h3>Новые слова</h3><div class="chips">${t.map(w=>btn(`data-w0="${w}"`,w)).join('')}</div>`:''}${endBtns(n)}`}
const endBtns=n=>{const t=L.ch.L.at(-1)===L;return`<div class="ends">${t?btn(`data-v="t-${tOf(L)}"`,'Проверь себя: итог главы','go'):''}${n?btn(`data-l="${n.id}"`,'Дальше: '+F(n.t),t?'ghost':'go'):btn('data-v="path"','На главную',t?'ghost':'go')}${n?btn('data-v="path"','На сегодня хватит','ghost'):''}</div>`};
// ---------- повторение ошибок ----------
// Вопрос (ask или quiz) с ошибкой попадает в mem.rev и возвращается через 1 день; верный ответ откладывает его на 3, потом на 7 дней, после третьего верного подряд он уходит.
// Повторение и проверка главы идут на экране урока: L.drill = 'rev' или 't', карточки dq, прогресс уроков они не трогают.
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)},GAP=[1,3,7],PER=10;
const qkey=(l,c)=>l.id+'|'+[...c.q].reduce((h,x)=>(h*31+x.charCodeAt(0))>>>0,7).toString(36);
const QS=Object.fromEntries(all.flatMap(l=>(l.k||[]).filter(c=>c.k==='ask'||c.k==='quiz').map(c=>[qkey(l,c),[l,c]])));
if(!mem.rev||typeof mem.rev!=='object'||Array.isArray(mem.rev))mem.rev={};for(const k in mem.rev)if(!QS[k]||!(mem.rev[k]?.d>0))delete mem.rev[k];
function mark(l,c,ok){const k=qkey(l,c);if(!QS[k])return;const r=mem.rev[k];
  if(!ok)mem.rev[k]={d:today()+GAP[0],s:0};
  else if(r&&L.drill==='rev'){r.s++;if(r.s>=GAP.length)delete mem.rev[k];else r.d=today()+GAP[r.s]}
  save()}
const due=()=>Object.keys(mem.rev).filter(k=>mem.rev[k].d<=today()).sort((x,y)=>mem.rev[x].d-mem.rev[y].d);
// карточка для повторения: рисунок свой, иначе вопроса из того же урока, иначе любой из урока
const dq=(l,c)=>({k:'dq',q:c.q,o:c.o,a:c.a,y:c.y,src:l,from:c,pic:c.pic||l.k.find(x=>x.k==='ask'&&x.pic)?.pic||l.k.map(picOf).find(Boolean)||null});
const QC=['вопрос','вопроса','вопросов'];
function revL(){const d=due().slice(0,PER);return d.length?{id:'rev',drill:'rev',title:'Повторение ошибок',gr:mem.gr||7,ch:{c:'#c3b4ff',t:'Повторение'},k:d.map(k=>dq(...QS[k]))}:null}
// ---------- проверь себя: итог главы ----------
// 8–10 случайных вопросов главы; если в главе их меньше восьми, добавляем из предыдущих глав того же класса.
if(!mem.ct||typeof mem.ct!=='object'||Array.isArray(mem.ct))mem.ct={};
const qOf=l=>(l.k||[]).filter(c=>c.k==='ask'||c.k==='quiz').map(c=>[l,c]);
function tpool(g,i){const p=g.ch[i].L.flatMap(qOf);for(let j=i-1;j>=0&&p.length<8;j--)p.push(...g.ch[j].L.flatMap(qOf).slice(0,8-p.length));return p}
const tN=(g,i)=>Math.min(10,tpool(g,i).length);
const tOf=l=>{const g=grades.find(g=>g.n===l.gr);return`${g.n}-${g.ch.indexOf(l.ch)}`};
function testL(v){const[,n,i]=v.split('-').map(Number),g=grades.find(g=>g.n===n),ch=g?.ch[i];if(!ch)return null;
  const p=tpool(g,i);for(let j=p.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[p[j],p[k]]=[p[k],p[j]]}
  return{id:v,drill:'t',tk:`${n}-${i}`,title:`Проверь себя · ${ch.t}`,gr:n,ch,k:p.slice(0,10).map(x=>dq(...x))}}
function drillDone(){if(L.saved)return;L.saved=1;const n=L.k.filter(c=>c.ans===c.a).length;act();
  if(L.drill==='rev'){if(n===L.k.length&&!mem.bd.rv){mem.bd.rv=today();save();cheer('rv')}return}
  const b=mem.ct[L.tk];if(!b||n/L.k.length>=b[0]/b[1])mem.ct[L.tk]=[n,L.k.length];save();award()}
function drillEnd(){const k=L.k,n=k.filter(c=>c.ans===c.a).length,bad=[...new Set(k.filter(c=>c.ans!==c.a).map(c=>c.src))],m=due().length,g=grades.find(g=>g.n===L.gr),nc=L.drill==='t'&&g.ch[g.ch.indexOf(L.ch)+1]?.L[0];
  const say=L.drill==='rev'?n===k.length?'Все ответы верные. Эти вопросы вернутся позже, чтобы знание закрепилось.':'Верные ответы вернутся позже. Вопросы с ошибкой вернутся завтра.':n===k.length?'Всё верно! Глава усвоена.':n>=k.length*.7?'Хороший итог. Загляни в уроки ниже, чтобы закрепить.':'Повтори уроки ниже и попробуй ещё раз. Ошибки попадут в «Повторение».';
  return`<p class="step">${L.title}</p><h2>${n} из ${k.length}</h2><p class="big">${say}</p>${bad.length?`<h3>Стоит повторить</h3><div class="opts redo">${bad.map(l=>btn(`data-l="${l.id}"`,`<span>${l.gr} класс</span> ${name(l)}`)).join('')}</div>`:''}<div class="ends">${L.drill==='t'?btn(`data-v="${L.id}"`,'Пройти ещё раз',n<k.length?'go':'ghost')+(nc?btn(`data-l="${nc.id}"`,'Дальше: '+F(nc.t),n<k.length?'ghost':'go'):btn('data-v="path"','На главную',n<k.length?'ghost':'go')):L.drill==='rev'&&m?btn('data-v="rev"',`Повторить ещё ${m} ${plural(m,QC)}`,'go'):btn('data-v="path"','На главную','go')}${L.drill==='rev'&&m?btn('data-v="path"','На сегодня хватит','ghost'):''}</div>`}
function drill(v){const D=v==='rev'?revL():testL(v);if(!D)return false;L=D;guess=null;last=lastP='';lastB=null;who=null;ci=0;if(L.k.some(c=>Pics3D.has(picOf(c))))P3.load();enter();return true}
// ---------- листок для печати: слова главы, вопросы с местом для ответа, ответы в конце ----------
const PRN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3.5h10V9M7 17H4.5A1.5 1.5 0 0 1 3 15.5v-5A1.5 1.5 0 0 1 4.5 9h15a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H17M7 13.5h10V21H7Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
const ABC='абвгдеж';
function printCh(g,i){const c=g.ch[i];if(!c)return;const ws=[...new Set(c.L.flatMap(l=>(l.k||[]).filter(x=>x.k==='term'&&Terms[x.w]).map(x=>x.w)))],qs=c.L.flatMap(qOf);
  $('print').innerHTML=`<header><p>Школьная химлаборатория · ${g.n} класс</p><h1>Глава ${c.n}. ${c.t}</h1><p>${c.d}</p><p class="who">Имя ______________________________ &nbsp; Дата ____________</p></header>`
   +(ws.length?`<h2>Новые слова</h2><dl>${ws.map(w=>{const[,d,s]=Terms[w];return`<div><dt>${w}</dt><dd><b>Определение.</b> ${F(d)}</dd><dd><b>Простыми словами.</b> ${F(s)}</dd></div>`}).join('')}</dl>`:'')
   +(qs.length?`<h2>Вопросы</h2><ol class="pq">${qs.map(([l,q])=>`<li><p>${F(q.q)}</p><ul>${mixO(q).map((k,j)=>`<li>${ABC[j]}) ${F(q.o[k])}</li>`).join('')}</ul><p class="ln">Ответ: ________________________________________________</p></li>`).join('')}</ol>
   <section class="pa"><h2>Ответы</h2><ol>${qs.map(([l,q])=>`<li>${ABC[mixO(q).indexOf(q.a)]}) ${F(q.o[q.a])}${q.y?`. <span>${F(q.y)}</span>`:''}</li>`).join('')}</ol></section>`:'');
  print()}
document.addEventListener('click',e=>{const t=e.target.closest('[data-pr]');if(t)printCh(G(),+t.dataset.pr)});
// ---------- значки ----------
// Значок получают один раз, он хранится в mem.bd. Проверка идёт после пройденного урока, загадки, опыта, задания и проверки главы.
// Тем, у кого прогресс уже был, значки при первом открытии выдаются тихо, без окошка.
if(!mem.bd||typeof mem.bd!=='object'||Array.isArray(mem.bd))mem.bd={};
if(!Array.isArray(mem.days))mem.days=[];mem.days=mem.days.filter(Number.isInteger);
const EXT=typeof Extra!=='undefined'?Extra:null;// extra.js не загрузился — работаем без значков на полке и без звука
function act(){const d=today();if(!mem.days.includes(d)){mem.days.push(d);mem.days=mem.days.slice(-40)}}
const streak=()=>{const s=new Set(mem.days);let n=0,d=today();while(s.has(d)){n++;d--}return n};
const allCh=grades.flatMap(g=>g.ch),chDone=()=>allCh.filter(c=>c.L.every(done)).length,nL=()=>all.filter(done).length;
// [id, название, рисунок, цвет, как получить, за что получен, проверка]
const BD=[
 ['l1','Первый урок','book','#43b9ff','Пройди любой урок до конца','Пройден первый урок',()=>nL()>=1],
 ['c1','Первая глава','star','#ffb21a','Пройди все уроки одной главы','Пройдена целая глава',()=>chDone()>=1],
 ['c5','Пять глав','5','#ff8a3d','Пройди пять глав','Пройдено пять глав',()=>chDone()>=5],
 ['l50','50 уроков','50','#2fd39a','Пройди 50 уроков','Пройдено 50 уроков',()=>nL()>=50],
 ...grades.map(g=>['g'+g.n,`${g.n} класс`,'cap',g.ch[0].c,`Пройди все уроки ${g.n} класса`,`Пройдены все уроки ${g.n} класса`,()=>lessons(g).every(done)]),
 ['all','Все главы','cup','#ffc21a',`Пройди все ${allCh.length} глав с 7 по 11 класс`,'Пройден весь курс',()=>chDone()===allCh.length],
 ['d3','3 дня подряд','flame','#ff6a4d','Занимайся три дня подряд','Три дня занятий подряд',()=>streak()>=3],
 ['d5','5 дней подряд','flame','#ff4f7b','Занимайся пять дней подряд','Пять дней занятий подряд',()=>streak()>=5],
 ['d10','10 дней подряд','flame','#c33bd6','Занимайся десять дней подряд','Десять дней занятий подряд',()=>streak()>=10],
 ['r1','Первая реакция','bolt','#7350ee','Проведи реакцию в стакане','Проведена первая реакция',()=>mem.log.length>0],
 ['tk','Все задания','list','#ff86b4',`Выполни все ${TASKS.length} заданий в лаборатории`,'Выполнены все задания лаборатории',()=>TASKS.every(t=>mem.done.includes(t[0]))],
 ['t0','Без ошибок','check','#22b35e','Ответь верно на все вопросы в «Проверь себя»','Проверка главы без единой ошибки',()=>Object.values(mem.ct).some(x=>Array.isArray(x)&&x[1]>0&&x[0]===x[1])],
 ['who','Сыщик','ask','#b491ff','Разгадай загадку в конце главы','Разгадана загадка',()=>all.some(l=>l.who&&done(l))],
 ['rv','Работа над ошибками','again','#3aa0ff','Ответь верно на все вопросы в «Повторении»','Все ошибки повторены верно',()=>false]];
const BDI=Object.fromEntries(BD.map(b=>[b[0],b]));for(const k in mem.bd)if(!BDI[k]||!Number.isInteger(mem.bd[k]))delete mem.bd[k];
const medal=(b,got)=>`<i class="bd${got?'':' no'}"${got?` style="--bdc:${b[3]}"`:''}>${EXT?EXT.icon(b[2]):''}</i>`;
function award(quiet){const n=BD.filter(b=>!mem.bd[b[0]]&&b[6]());if(!n.length)return;for(const b of n)mem.bd[b[0]]=today();save();if(!quiet)n.forEach(b=>cheer(b[0]));if(view==='path')badges()}
const DM=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],dayTxt=d=>{const x=new Date(d*864e5);return`${x.getUTCDate()} ${DM[x.getUTCMonth()]}`};
function badges(){if(!EXT){$('bdgs').hidden=true;return}const n=BD.filter(b=>mem.bd[b[0]]).length;
  $('bdn').textContent=n?`Получено ${n} из ${BD.length}. Серые ещё впереди: под каждым написано, как его получить.`:`Пока ни одного из ${BD.length}. Под каждым значком написано, как его получить.`;
  $('bds').innerHTML=[...BD].sort((x,y)=>!!mem.bd[y[0]]-!!mem.bd[x[0]]).map(b=>{const g=mem.bd[b[0]];return`<li class="${g?'got':''}">${medal(b,g)}<b>${b[1]}</b><small>${g?`${b[5]} · ${dayTxt(g)}`:b[4]}</small></li>`}).join('')}
// праздничное окошко: по одному значку, само закрывается через несколько секунд
const toastQ=[];let toastT=0;
function cheer(id){if(!EXT||!BDI[id])return;toastQ.push(id);if(toastQ.length===1)toast()}
function toast(){const id=toastQ[0],e=$('bdg');if(!id){e.hidden=true;return}const b=BDI[id];
  e.innerHTML=`<div class="bdin" style="--bdc:${b[3]}">${'<i class="cf"></i>'.repeat(10)}${medal(b,1)}<div><small>Новый значок!</small><b>${b[1]}</b><span>${b[5]}</span></div><button class="bdx" aria-label="Закрыть">×</button></div>`;
  e.hidden=false;e.classList.remove('in');void e.offsetWidth;e.classList.add('in');EXT.sound.play('badge');clearTimeout(toastT);toastT=setTimeout(next,4200)}
function next(){clearTimeout(toastT);toastQ.shift();toast()}
$('bdg').onclick=e=>{if(e.target.closest('.bdx'))next()};
// ---------- перенос прогресса: код без сервера и без личных данных ----------
// В коде: пройденные уроки, задания и журнал лаборатории, класс, повторение, итоги проверок, значки, дни занятий. Имени, почты, вида и звука нет.
const isI=Number.isInteger,obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
function clean(o){const c={},arr=x=>Array.isArray(x)?x:[];
  c.course=[...new Set(arr(o.c).filter(id=>typeof id==='string'&&byId[id]))];
  c.done=[...new Set(arr(o.d).filter(id=>TASKS.some(t=>t[0]===id)))];
  c.log=arr(o.l).filter(x=>Array.isArray(x)&&R[x[0]]&&(x[1]==null||R[x[1]])&&react(x[0],x[1]??null,!!x[2]).ok).slice(0,40).map(x=>[x[0],x[1]??null,!!x[2]]);
  c.rev={};if(obj(o.r))for(const k in o.r)if(QS[k]&&isI(o.r[k]?.d)&&isI(o.r[k]?.s))c.rev[k]={d:o.r[k].d,s:o.r[k].s};
  c.ct={};if(obj(o.t))for(const k in o.t){const v=o.t[k];if(/^\d+-\d+$/.test(k)&&Array.isArray(v)&&isI(v[0])&&isI(v[1])&&v[0]>=0&&v[0]<=v[1]&&v[1]<=20)c.ct[k]=[v[0],v[1]]}
  c.bd={};if(obj(o.b))for(const k in o.b)if(BDI[k]&&isI(o.b[k]))c.bd[k]=o.b[k];
  c.days=[...new Set(arr(o.y).filter(isI))].sort((a,b)=>a-b).slice(-40);
  c.gr=grades.some(g=>g.n===o.g)?o.g:null;
  c.n=c.course.length+c.done.length+c.log.length+Object.keys(c.rev).length+Object.keys(c.ct).length+Object.keys(c.bd).length;return c}
function take(c,how){if(how==='new'){Object.assign(mem,{course:c.course,done:c.done,log:c.log,rev:c.rev,ct:c.ct,bd:c.bd,days:c.days});if(c.gr)mem.gr=c.gr;mem.at=null}
  else{const u=(a,b)=>[...new Set([...a,...b])];mem.course=u(mem.course,c.course);mem.done=u(mem.done,c.done);mem.days=u(mem.days,c.days).sort((a,b)=>a-b).slice(-40);
    for(const x of c.log)if(!mem.log.some(y=>y[0]===x[0]&&y[1]===x[1]&&!!y[2]===x[2]))mem.log.push(x);
    for(const k in c.rev)if(!mem.rev[k]||c.rev[k].d<mem.rev[k].d)mem.rev[k]=c.rev[k];
    for(const k in c.ct){const a=c.ct[k],b=mem.ct[k];if(!b||a[0]/a[1]>b[0]/b[1])mem.ct[k]=a}
    for(const k in c.bd)if(!mem.bd[k]||c.bd[k]<mem.bd[k])mem.bd[k]=c.bd[k];if(!mem.gr&&c.gr)mem.gr=c.gr}
  save();award(true);tasks();log();if(view==='path'){openCh=null;path()}}
{const d=$('td'),st=$('tst'),out=$('tout'),inp=$('tin'),ask=$('task');let got=null;
 const say=(t,c='')=>{st.textContent=t;st.className=c};
 const open=()=>{say('');out.hidden=$('tcp').hidden=true;$('tshow').hidden=false;ask.hidden=true;inp.value='';got=null;d.showModal?d.showModal():d.setAttribute('open','')};
 $('mv').onclick=open;$('tx').onclick=()=>d.close?d.close():d.removeAttribute('open');d.addEventListener('click',e=>{if(e.target===d)d.close()});
 $('tshow').onclick=async()=>{if(!EXT)return say('Перенос не работает: файл сайта не загрузился. Обновите страницу.','bad');
  out.value=await EXT.pack({v:1,c:mem.course,d:mem.done,l:mem.log.slice(0,40),g:mem.gr||null,r:mem.rev,t:mem.ct,b:mem.bd,y:mem.days});out.hidden=$('tcp').hidden=false;$('tshow').hidden=true;out.select();
  say(`Код готов: ${out.value.length} знаков. Скопируйте его и вставьте на другом устройстве.`,'ok')};
 $('tcp').onclick=()=>{const ok=()=>say('Код скопирован. Теперь вставьте его на другом устройстве.','ok'),old=()=>{out.select();let r=false;try{r=document.execCommand('copy')}catch{}r?ok():say('Не вышло скопировать. Код выделен: скопируйте его вручную.','bad')};try{navigator.clipboard.writeText(out.value).then(ok,old)}catch{old()}};
 $('tgo').onclick=async()=>{ask.hidden=true;got=null;const v=inp.value.trim();if(!v){say('Вставьте код в поле.','bad');inp.focus();return}
  const o=EXT&&await EXT.unpack(v),c=o&&o.v===1?clean(o):null;
  if(!c||!c.n){say('Код не подходит. Проверьте, что он скопирован целиком, от первого до последнего знака.','bad');return}
  got=c;const L_=c.course.length,B_=Object.keys(c.bd).length;say(`В коде: ${L_} ${plural(L_,UR)}, значков: ${B_}, вопросов на повторение: ${Object.keys(c.rev).length}.`+(mem.course.length||Object.keys(mem.bd).length?' Что сделать с прогрессом на этом устройстве?':''),'ok');ask.hidden=false;$('tnew').focus()};
 ask.onclick=e=>{const t=e.target.closest('[data-how]');if(!t)return;if(t.dataset.how==='no'){ask.hidden=true;say('Ничего не изменилось.');return}if(!got)return;
  take(got,t.dataset.how);got=null;ask.hidden=true;inp.value='';say(t.dataset.how==='new'?'Готово: прогресс заменён прогрессом из кода.':'Готово: прогресс объединён, ничего не потерялось.','ok')}}
const ready=c=>!c||c.k==='ask'?false:c.k==='do'||c.k==='lab'?allOk():c.k==='mix'?mixed():c.k==='quiz'?right:c.k==='dq'?c.ans!=null:true;
function lesson(){
  const c=card(),W=L.who,n=L.k?.length||1;
  $('v-lesson').style.setProperty('--cc',L.ch.c);
  $('lt').textContent=L.drill?L.title:`${L.gr} класс · ${L.ch.t}`;
  $('prog').innerHTML=W?'':L.k.map((_,i)=>`<i class="${i<ci?'on':i===ci?'cur':''}"></i>`).join('');$('prog').setAttribute('aria-label',W?'Загадка':`Карточка ${Math.min(ci+1,n)} из ${n}`);
  $('lc').innerHTML=W?riddle():c?CARD[c.k](c):L.drill?drillEnd():endUI();$('lc').dataset.k=W?'who':c?c.k:'end';
  const bar=W||!c;$('foot').hidden=bar;$('bk').hidden=ci===0;
  const ne=$('nx');ne.hidden=c?.k==='ask';ne.disabled=!bar&&!ready(c);ne.textContent=c?.k==='quiz'&&ci===n-1?'Завершить урок':c?.k==='dq'&&ci===n-1?'Показать итог':'Дальше';
  pic()}
// ----- опыт -----
const same=p=>p.filter(Boolean).sort().join('|')===[A,B].filter(Boolean).sort().join('|');
const hit=g=>!!A&&(g.h==null||!!g.h===H)&&g.p.some(same);
function check(){if(!A)return;const c=card(),r=rx(A,B,H);c.g.forEach((g,i)=>{if(hit(g)){if(!ok_[i])fresh=true;ok_[i]=true}});if(r.ok&&!EX[A]&&!EX[B])record(r,A,B,H)}
function tap(f){const g=card().g.find((g,i)=>!ok_[i]);
  if(fresh&&!(g&&g.p.some(p=>p.includes(f)&&[A,B].filter(Boolean).every(x=>p.includes(x))))){A=B=null;if(g&&!g.h)H=false}fresh=false;
  if(f===A){A=B;B=null}else if(f===B)B=null;else if(!A)A=f;else if(!B)B=f;else{A=f;B=null}check();if(A===f||B===f)fx(rx(A,B,H),A,B,H)}
function labDo(x){const c=card(),b=Labs[c.lab],n=ok_.filter(Boolean).length;b.act(X,x,c);c.g.forEach((g,i)=>{if(b.ok(X,g,c))ok_[i]=true});if(ok_.filter(Boolean).length>n)beep(true);keep(`[data-x="${x}"]`)}
// ----- смесь: железо, песок, соль -----
const mixed=()=>M.fe===2&&M.sand===2&&M.salt===2;
function mix(k){const m=M;
  if(k==='new'){M={fe:1,sand:1,salt:1,w:0,f:0,n:'Всё снова перемешано.'}}
  else if(k==='mag'){if(m.fe===2)m.n='Железа в стакане больше нет.';else{m.fe=2;m.n=m.w?'Магнит вытянул железо и из воды.':'Опилки прыгнули на магнит. Песок и соль остались.'}}
  else if(k==='wat'){if(m.w)m.n='Вода уже в стакане.';else if(m.salt===2)m.n='Соль уже получена, вода не нужна.';else{m.w=1;m.n='Соль растворилась, её не видно.'+(m.sand===1?' Песок лёг на дно.':'')}}
  else if(k==='fil'){if(!m.w)m.n='Сухую смесь фильтр не разделит: всё останется на бумаге.';else if(m.sand===2)m.n='В воде уже нет песка.';else if(m.fe===1)m.n='На фильтре остались бы и песок, и железо. Сначала убери железо.';else{m.sand=2;m.n='Песок остался на бумаге, солёная вода прошла насквозь.'}}
  else if(k==='eva'){if(!m.w)m.n='Воды здесь нет, выпаривать нечего.';else if(m.sand===1||m.fe===1){m.w=0;m.n='Вода ушла, но соль снова перемешана с остальным. Налей воду ещё раз и сначала профильтруй.'}else{m.salt=2;m.w=0;m.n='Вода испарилась, на дне белая соль. Смесь разделена.'}}
  lesson()}
function mixPic(el){const m=M,g=(n,c,y0,h,k,s)=>[...Array(n)].map((_,i)=>`<circle cx="${102+rnd(i,k)*156}" cy="${y0-rnd(i,k+3)*h}" r="${s+rnd(i,k+6)*1.6}" fill="${c}"/>`).join('');
  paint(el,{ok:false},null,null,false,{liq:'#cfe8f7',sed:[],gas:null,bub:false,wet:!!m.w});
  const dry=!m.w,inn=`<g clip-path="url(#in-${el.id})">${m.sand===1?`<path d="M88 ${dry?258:268}Q140 ${dry?236:256} 180 ${dry?240:258}T272 ${dry?260:268}V296H88Z" fill="#dcc283"/>`+g(70,'#b99a55',288,38,11,1.4):''}${m.salt===1&&dry?g(90,'#fff',288,m.sand===1?42:16,21,2):''}${m.salt===2?'<path d="M92 294Q140 272 180 274T268 294Z" fill="#fff" stroke="#9fb3c4"/>':''}${m.fe===1?g(80,'#34383e',288,m.sand===1?44:20,31,1.9):''}</g>`;
  const pile=(x,c,t)=>`<g><ellipse cx="${x}" cy="352" rx="46" ry="9" fill="#fff" stroke="#b9cbe0" stroke-width="2"/><path d="M${x-30} 350Q${x-10} 328 ${x} 328T${x+30} 350Z" fill="${c}"/><text x="${x}" y="322" text-anchor="middle" font-size="15" font-weight="800" fill="#14213a">${t}</text></g>`;
  el.setAttribute('viewBox','0 30 360 340');el.innerHTML+=inn+(m.fe===2?pile(62,'#34383e','железо'):'')+(m.sand===2?pile(298,'#dcc283','песок'):'')}
// ----- загадка -----
function newWho(){const o=L.who.o;let u;do u=o[Math.floor(Math.random()*o.length)];while(who&&o.length>1&&u===who.u);return{u,log:[],t:null,out:[],win:false}}
const tool=(W,t)=>W.tools?.[t],hotT=(W,t)=>Array.isArray(W.h)?W.h.includes(t):!!W.h;
function riddle(){const W=L.who,w=who;
  return`<p class="step">Загадка</p><h2>${W.ask||`В стакане ${W.it}. Что это?`}</h2><h3>1. Проверь</h3><div class="mini">${W.te.map(t=>btn(`data-t="${t}" aria-pressed="${w.t===t}" ${tool(W,t)?'':`style="--c:${sub(t).col}"`}`,tool(W,t)?`<span><b>${tool(W,t)[0]}</b> ${F(tool(W,t)[1])}</span>`:`<i></i><span><b>${sub(t).name}</b> ${lb(t)}${hotT(W,t)?', с нагревом':''}</span>`)).join('')}</div>
  <div class="out" aria-live="polite">${w.log.length?`<ul class="obs">${w.log.map(t=>`<li>${tool(W,t)?'':`<b>${lb(t)||sub(t).name}:</b> `}${F(W.obs[w.u+'|'+t])}</li>`).join('')}</ul>`:'<p>Здесь появятся твои наблюдения.</p>'}</div>
  <h3>2. Назови</h3><div class="opts row">${W.o.map(f=>btn(`data-w="${f}" ${w.win||w.out.includes(f)?'disabled':''}`,`${cap(sub(f).name)} ${lb(f)}`,w.win&&f===w.u?'y':w.out.includes(f)?'n':'')).join('')}</div><div aria-live="polite">${w.win?`<p class="big"><b>Верно, это ${sub(w.u).name}!</b> ${F(W.y)}</p>${endBtns(nxt())}${btn('data-again','Загадать ещё раз','ghost')}`:w.out.length?`<p class="big">${w.log.length?'Не сходится с наблюдениями. Посмотри на них ещё раз.':'Не угадал. Сначала проведи проверку.'.replace('Не угадал','Пока мимо')}</p>`:''}</div>`}
const cap=s=>s[0].toUpperCase()+s.slice(1);
// ----- рисунок урока -----
const picOf=c=>c.pic||c.k==='term'&&Terms[c.w][3];
function flat(svg,box='0 0 360 340'){const el=$('lsvg');P3.hide();$('lbk').hidden=true;el.style.display='';el.setAttribute('viewBox',box);if(svg!=null)el.innerHTML=svg;return el}
// рисунок по имени: плоский сразу, объёмный поверх него, если он есть
function art(s,svg=Pics.draw(s)){lastP=s;lastB=null;last=svg;if(P3.on(s))return;flat(svg);P3.show(s)}
function pic(){const c=card();
  if(who){const W=L.who;if(W.pic){const v=Labs.who[W.pic](who.u,who.log,who.t,who.win),z=W.pic==='crystal'?`jar:${who.u}:${who.t||''}:${who.win?1:''}`:Labs.who.d3[W.pic]?.(who.u,who.log,who.t,who.win);return z&&Pics3D.has(z)?art(z,v):flat(v)}
    const el=flat(null),t=who.t,u=who.u,liq=sub(u).st==='aq'||sub(u).st==='l',gas=sub(u).st==='g',hid=W.it.includes('тёмный')?'#34363a':'#8d97a3',r=t?rx(u,t,hotT(W,t)):{ok:false};
    if(!t)paint(el,r,null,null,false,{liq:'#cfe8f7',sed:liq||gas?[]:[hid],gas:gas?'#dbeaf3':null,bub:false,wet:liq});
    else{const s=scene(r,u,t);if(!r.ok&&!liq)s.sed=s.sed.map(c=>c===sub(u).col?hid:c);paint(el,r,u,t,hotT(W,t),s)}
    if(!who.win)el.innerHTML+=`<g><rect x="118" y="196" width="66" height="54" rx="6" fill="#fff" stroke="#0b3f86" stroke-width="2"/><text x="151" y="236" text-anchor="middle" font-size="36" font-weight="800" fill="#0b3f86">?</text></g>`;return}
  if(!c)return flat(Pics.draw('star'));
  if(c.k==='do'){lastB=[A?rx(A,B,H):null,A,B,H];return beak()}
  if(X){const b=Labs[c.lab],v=b.pic(X,c),z=b.d3?.(X,c);if(z&&Pics3D.has(z))return art(z,v);lastP='';lastB=null;return flat(last=v)}
  if(M){const e=$('lsvg');flat(null);mixPic(e);return P3.show(`sep:${M.fe},${M.sand},${M.salt},${M.w}`)}
  if(c.k==='dq'&&!c.pic){const k=c.src.k,p=k.find(x=>x.k==='lab'),d=k.find(x=>x.k==='do');// у вопроса нет рисунка: как в самом уроке, тренажёр или стакан урока
    if(p){const b=Labs[p.lab],x=b.start(p),v=b.pic(x,p),z=b.d3?.(x,p);if(z&&Pics3D.has(z))return art(z,v);lastP='';lastB=null;return flat(last=v)}if(d){const[a]=d.g[0].p[0];lastB=[rx(a,null,false),a,null,false];return beak()}return flat(Pics.draw('star'))}
  const s=picOf(c);if(s)return art(s);
  if(lastB)return beak();
  if(!last){const p=L.k.find(x=>x.k==='lab');last=p?Labs[p.lab].pic(Labs[p.lab].start(p),p):''}
  if(last)return lastP?art(lastP,last):flat(last);
  const d=L.k.find(x=>x.k==='do');if(d){const[a,b]=d.g[0].p[0];lastB=[null,null,null,false];const n=rx(a,null,false);lastB=[n,a,null,false];return beak()}
  const q=L.k.slice(0,ci).reverse().find(picOf);if(q)art(picOf(q))}// урок открыт с середины: берём рисунок одной из прошлых карточек
function beak(){P3.hide();$('lsvg').style.display='none';$('lbk').hidden=false;Bk.put($('lbk'));Bk.show(...lastB)}
$('v-lesson').onclick=e=>{const t=e.target.closest('button');if(!t||t.disabled)return;const d=t.dataset;
  if('dq'in d){const c=card();if(c.ans==null){c.ans=+d.dq;mark(c.src,c.from,c.ans===c.a);beep(c.ans===c.a)}lesson();$('nx').focus({preventScroll:true})}
  else if('g'in d){guess=+d.g;if(guess!==card().a)mark(L,card(),false);step_(1)}
  else if(t.id==='nx')step_(1);else if(t.id==='bk')step_(-1);
  else if('f'in d){tap(d.f);keep(`[data-f="${d.f}"]`)}
  else if('h'in d){H=!H;fresh=false;check();keep('[data-h]')}
  else if('e'in d){A=B=null;H=false;fresh=false;keep('[data-e]')}
  else if('x'in d)labDo(d.x);
  else if('m'in d){mix(d.m);$('lc').querySelector(`[data-m="${d.m}"]`)?.focus({preventScroll:true})}
  else if('c'in d){const k=+d.c;if(k===card().a)right=true;else{if(!miss.length)mark(L,card(),false);miss.push(k)}beep(k===card().a);lesson();if(right)$('nx').focus({preventScroll:true})}
  else if('t'in d){who.t=d.t;if(!who.log.includes(d.t))who.log.push(d.t);keep(`[data-t="${d.t}"]`)}
  else if('w'in d){beep(d.w===who.u);if(d.w===who.u){who.win=true;if(!done(L)){mem.course.push(L.id);act();save()}}else who.out.push(d.w);lesson();if(who.win)award()}
  else if('w0'in d){go('ref');word(d.w0)}
  else if('again'in d){who=newWho();lesson();scrollTo(0,0)}};
const keep=q=>{lesson();$('lc').querySelector(q)?.focus({preventScroll:true})};

// ---------- словарь ----------
function dict(){P3.into();const q=$('dq').value.trim().toLowerCase(),n=Object.keys(Terms).filter(w=>!q||w.toLowerCase().includes(q)).sort((a,b)=>a.localeCompare(b,'ru'));
  $('dl').innerHTML=n.map(w=>{const[g,d,s,p]=Terms[w];return`<details data-d="${w}" ${q&&n.length<4?'open':''}><summary><b>${w}</b><small>${g} класс</small></summary><div class="dd"><div><h3>Определение</h3><p>${F(d)}</p><h3>Простыми словами</h3><p class="big">${F(s)}</p>${typeof Facts!=='undefined'?Facts.dict(w,F):''}</div>${p?`<div class="dpic"><svg viewBox="0 0 360 340" role="img" aria-label="Рисунок: ${w}">${Pics.draw(p)}</svg></div>`:''}</div></details>`}).join('')||'<p>Такого слова нет. Попробуй короче, например «кисл».</p>'}
function word(w){$('dq').value='';dict();const e=[...$('dl').children].find(x=>x.dataset.d===w);if(e){e.open=true;e.scrollIntoView({block:'start'})}}
$('dq').oninput=dict;
// открытое слово получает объёмный рисунок; закрыли — холст уходит домой, остаётся плоский
$('dl').addEventListener('toggle',e=>{const d=e.target;if(d.tagName!=='DETAILS')return;const b=d.querySelector('.dpic'),p=Terms[d.dataset.d]?.[3];
  if(d.open&&b&&Pics3D.has(p)){P3.into(b,b.querySelector('svg'));P3.show(p)}else if(!d.open&&P3.box===b){P3.into();const o=[...$('dl').querySelectorAll('details[open]')].reverse().find(x=>x.querySelector('.dpic')&&Pics3D.has(Terms[x.dataset.d]?.[3]));if(o){const c=o.querySelector('.dpic');P3.into(c,c.querySelector('svg'));P3.show(Terms[o.dataset.d][3])}}},true);

// ---------- приветствие: один раз ----------
function hello(on){$('v-hi').hidden=!on;document.body.classList.toggle('lock',on);if(on)$('hi1').focus({preventScroll:true})}
function helloOff(gr){mem.hi=1;if(gr)mem.gr=gr;save();hello(false);if(view==='path'){openCh=null;path()}}
$('v-hi').onclick=e=>{const t=e.target.closest('button');if(!t)return;helloOff(+t.dataset.hg||0);if(t.dataset.hg&&t.dataset.go){const n=nextL();if(n)go('l-'+n.id)}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('v-hi').hidden)helloOff(0)});
$('again').onclick=()=>{scrollTo(0,0);hello(true)};
// ----- написать автору -----
// Письма идут через FormSubmit (formsubmit.co): первое письмо присылает автору ссылку «Activate Form», после неё письма приходят на MAIL.to.
// Если служба недоступна (на claude.ai запросы к чужим сайтам запрещены) — открываем почту человека с готовым письмом.
const MAIL={to:'tamarushka777@gmail.com',url:'https://formsubmit.co/ajax/tamarushka777@gmail.com'};
{const d=$('wd'),f=$('wf'),m=$('wm'),st=$('ws'),fb=$('wfb'),go_=$('wgo');let txt='';
 const say=(t,c='')=>{st.textContent=t;st.className=c};
 const letter=()=>{const n=$('wn').value.trim(),e=$('we').value.trim(),w=location.hash.slice(1)||'главная';return m.value.trim()+'\n\n— '+(n||'без имени')+', почта для ответа: '+e+'\nСтраница: '+w};
 $('wr').onclick=()=>{say('');fb.hidden=true;go_.disabled=false;d.showModal?d.showModal():d.setAttribute('open','');m.focus()};
 $('wx').onclick=()=>d.close?d.close():d.removeAttribute('open');
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 f.onsubmit=async e=>{e.preventDefault();if(!m.value.trim()){say('Напишите сообщение','bad');m.focus();return}
  const we=$('we');if(!we.value.trim()){say('Введите почту, чтобы автор мог ответить','bad');we.focus();return}if(!we.checkValidity()){say('Проверьте почту: похоже, в ней ошибка','bad');we.focus();return}
  txt=letter();$('wml').href='mailto:'+MAIL.to+'?subject='+encodeURIComponent('Химлаборатория: сообщение')+'&body='+encodeURIComponent(txt);
  if($('wbot').checked)return;const live=!!MAIL.url;if(live){go_.disabled=true;say('Отправляю…');const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),20000);try{const r=await fetch(MAIL.url,{signal:ac.signal,method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:$('wn').value.trim()||'без имени',email:$('we').value.trim(),message:txt,_subject:'Химлаборатория: сообщение',_replyto:$('we').value.trim(),_template:'box',_captcha:'false'})}),j=await r.json().catch(()=>({}));if(!r.ok||String(j.success)!=='true')throw 0;clearTimeout(tm);go_.disabled=false;say('Спасибо! Письмо отправлено. Автор ответит на вашу почту.','ok');m.value='';fb.hidden=true;return}catch(er){clearTimeout(tm);go_.disabled=false;if(ac.signal.aborted){say('Служба писем отвечает медленно. Письмо, скорее всего, дошло. Если сомневаетесь, отправьте его ещё и через свою почту:','ok');fb.hidden=false;return}say('Не получилось отправить отсюда. Открываю вашу почту с готовым письмом:','bad')}}
  const a=document.createElement('a');a.href='mailto:'+MAIL.to+'?subject='+encodeURIComponent('Химлаборатория: сообщение')+'&body='+encodeURIComponent(txt);a.target='_blank';a.rel='noopener';document.body.append(a);try{a.click()}catch{}a.remove();
  if(!live)say('Открываю почту с готовым письмом. Осталось нажать «Отправить» в почте.','ok');fb.hidden=false};
 $('wcp').onclick=()=>{const b=$('wcp'),ok=()=>{b.textContent='Письмо скопировано';setTimeout(()=>b.textContent='Скопировать письмо',3000)},
  old=()=>{const t=document.createElement('textarea');t.value=txt;t.setAttribute('readonly','');t.style.cssText='position:fixed;opacity:0';f.append(t);t.select();let r=false;try{r=document.execCommand('copy')}catch{}t.remove();r?ok():(b.textContent='Не вышло, выделите текст сообщения')};
  try{navigator.clipboard.writeText(txt).then(ok,old)}catch{old()}}}


// ---------- светлый и тёмный вид ----------
function look(){const d=mem.look==='dark',t=d?'Светлый вид':'Тёмный вид',h=document.documentElement;if(d)h.dataset.look='dark';else delete h.dataset.look;
  document.querySelectorAll('button[data-look]').forEach(b=>{b.setAttribute('aria-label','Включить '+t.toLowerCase());b.title=t;const s=b.querySelector('span');if(s)s.textContent=t})}
document.querySelectorAll('button[data-look]').forEach(b=>b.onclick=()=>{mem.look=mem.look==='dark'?'light':'dark';save();look();P3.stage?.tint();Bk.stage?.tint?.()});look();

// ---------- звук: по умолчанию выключен, включается только кнопкой ----------
const beep=ok=>{if(typeof Extra!=='undefined')Extra.sound.play(ok?'ok':'bad')};
function sndUI(){const on=!!mem.snd,E=typeof Extra!=='undefined';if(E)Extra.sound.set(on);
  document.querySelectorAll('button[data-snd]').forEach(b=>{b.hidden=!E;b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Выключить звук':'Включить звук');b.title=on?'Звук включён':'Звук выключен';const s=b.querySelector('span');if(s)s.textContent=on?'Звук вкл':'Звук выкл'})}
document.querySelectorAll('button[data-snd]').forEach(b=>b.onclick=()=>{mem.snd=mem.snd?0:1;save();sndUI();beep(true)});sndUI();

// ---------- экраны ----------
let view='path';
function show(v){
  const dr=v==='rev'||/^t-\d+-\d+$/.test(v),id=v.startsWith('l-')?v.slice(2):null;if(id&&!byId[id])v='path';else if(!id&&!dr&&!['path','lab','ref'].includes(v))v='path';
  const les=v.startsWith('l-')||dr;if(les)P3.into();document.body.dataset.v=les?'les':v;view=v;for(const k of['path','lab','ref','lesson'])$('v-'+k).hidden=k!==(les?'lesson':v);
  document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===(les?'path':v)?'page':'false'));
  if(dr){if(!drill(v)){if(location.hash==='#'+v)history.replaceState(null,'','#path');return show('path')}}
  else if(les){const l=byId[v.slice(2)];if(mem.gr!==l.gr){mem.gr=l.gr;openCh=null;save()}open_(l.id)}else if(v==='path'){openCh=null;path()}else if(v==='lab'){Bk.put($('drop3'));shelf();render()}else{Bk.put(null);dict()}
}
function go(v){if('#'+v!==location.hash){history.pushState(null,'','#'+v)}show(v);scrollTo(0,0)}
const nav_=()=>{const v=location.hash.slice(1)||'path';if(v!==view)show(v)};addEventListener('hashchange',nav_);addEventListener('popstate',nav_);
document.addEventListener('click',e=>{const t=e.target.closest('[data-v],[data-l],[data-gr],[data-ch]');if(!t||t===document.body)return;const d=t.dataset;
  if(d.l)go('l-'+d.l);else if(d.gr){mem.gr=+d.gr;save();openCh=null;path()}else if(d.ch){openCh=openCh===+d.ch?-1:+d.ch;path();document.querySelector(`[data-ch="${d.ch}"]`)?.focus({preventScroll:true})}else if(d.v)go(d.v)});

function start(s){if(s&&'a'in s){a=R[s.a]?s.a:null;b=R[s.b]?s.b:null;heat=!!s.heat;tab=s.tab||tab}
  award(true);tasks();log();shelf();ask();hl();const h=location.hash.slice(1);show(h||s?.view||'path');if(!mem.hi&&!h)hello(true)}
const Ho=window.claude?.hot;Ho?.snapshot?.(()=>({a,b,heat,tab,view}));
Ho?.ready?Ho.ready(start):start(Ho?.data??{});
}
