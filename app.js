/* Экраны: путь, урок, лаборатория, справочник. Химия в chem.js, уроки в course.js, особые опыты в labs.js */
{
const $=i=>document.getElementById(i),{R,SH,react,ionic}=Chem,EX=Course.EX,info=f=>EX[f]||Chem.info(f),sub=f=>R[f]||EX[f];
const F=f=>f.replace(/([A-Za-z)\]])(\d+)/g,'$1<sub>$2</sub>');
const low=s=>s[0].toLowerCase()+s.slice(1);
let mem={done:[],log:[]};try{const m=JSON.parse(localStorage.himlab||'');if(Array.isArray(m.done)&&Array.isArray(m.log))mem=m;mem.log=mem.log.filter(x=>R[x[0]]&&(!x[1]||R[x[1]]))}catch(e){}
if(!Array.isArray(mem.course))mem.course=[];
const save=()=>{try{localStorage.himlab=JSON.stringify(mem)}catch(e){}};
let a='CuSO4',b='NaOH',heat=false,tab='salt',quiz=null,score=[0,0];

// сколько всего реакций в лаборатории
const names=Object.keys(R),sig=r=>r.l.map(x=>x[1]).sort().join('+')+'='+r.p.map(x=>x[1]).sort().join('+');
const ALL=new Set(),YES=[],NO=[];
names.forEach((x,i)=>{for(let j=i;j<names.length;j++){const y=j===i?null:names[j],c=react(x,y,false),h=react(x,y,true);
  for(const r of[c,h])if(r.ok)ALL.add(sig(r));
  if(y&&(c.ok||h.ok))YES.push([x,y]);else if(y&&!c.out&&!c.ind&&R[x].k!=='ind'&&R[y].k!=='ind')NO.push([x,y])}});

const num=n=>n>1?n:'';
function eqHTML(r){
  const gasIn=r.l.some(x=>info(x[1]).st==='g'),dry=!r.aq;
  const s=(q,p)=>q.map(([n,f])=>{let m='';if(p){const st=info(f).st;if((st==='g'||f==='HCl'&&dry)&&!gasIn)m='↑';else if(st==='s'&&r.aq)m='↓'}return`<span>${num(n)}${F(f)}${m}</span>`}).join(' + ');
  return s(r.l)+' '+(r.rev?'⇄':'→')+' '+s(r.p,1);
}
const ionHTML=s=>s.map(([n,f,z])=>`<span style="white-space:nowrap">${num(n)}${F(f)}${z?`<sup>${Math.abs(z)>1?Math.abs(z):''}${z>0?'+':'−'}</sup>`:''}</span>`).join(' + ');

function seeText(r){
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
    if(wet){const c=p.find(x=>x.st==='aq'&&x.cw),i2=r.p.some(x=>x[1]==='I2');liq=i2?'#a8642a':c?c.col:'#cfe8f7'}
    sed=p.filter(x=>x.st==='s'&&x.f!=='I2').map(x=>x.col);
    const g=p.filter(x=>x.st==='g');bub=g.length>0;gas=g.find(x=>x.cw)?.col||(g.length?'#dbeaf3':null);
    if(!wet&&p.some(x=>x.st==='l'))liq=null;
  }else{
    if(wet){const c=xs.find(x=>x.k==='ind')||xs.find(x=>x.st==='aq'&&x.cw);liq=r.ind?r.col:c?c.col:'#cfe8f7'}
    sed=xs.filter(x=>x.st==='s').map(x=>x.col);const g=xs.find(x=>x.st==='g');gas=g?g.col:null;
  }
  return{liq,sed,gas,bub,wet,dropw:r.ok&&!wet&&r.p.some(x=>x[1]==='H2O')};
}
const rnd=(i,k)=>{const x=Math.sin(i*91.7+k*47.3)*9999;return x-Math.floor(x)};
// el: куда рисуем; own: своя картинка вместо расчёта (загадки)
function paint(el,r,a,b,heat,own){
  const s=own||scene(r,a,b),B=292,id='in-'+el.id;let h='';
  h+=`<defs><clipPath id="${id}"><path d="M91 52V274Q91 ${B} 109 ${B}H251Q269 ${B} 269 274V52Z"/></clipPath></defs>`;
  h+=`<ellipse cx="184" cy="${heat?362:304}" rx="124" ry="8" fill="#00000030"/>`;
  if(heat)h+=`<path d="M62 300H298M84 300L66 364M276 300L294 364" stroke="#d7e2ec" stroke-width="5" stroke-linecap="round" fill="none"/><g class="fl"><path d="M180 298C156 318 154 334 162 352H198C206 334 204 318 180 298Z" fill="#ff9d1f"/><path d="M180 318C168 330 168 340 172 352H188C192 340 192 330 180 318Z" fill="#fff1a8"/></g><path d="M166 350H194V366H166Z" fill="#8fa3b5"/>`;
  h+=`<path d="M91 52V274Q91 ${B} 109 ${B}H251Q269 ${B} 269 274V52Z" fill="#f4f9fd"/><g clip-path="url(#${id})">`;
  if(s.gas)h+=`<rect x="88" y="66" width="186" height="${s.wet?90:228}" fill="${s.gas}" opacity="${s.gas==='#dbeaf3'?.6:.75}"/>`;
  if(s.wet)h+=`<path d="M88 150Q134 144 180 150T272 150V296H88Z" fill="${s.liq}" style="transition:fill .5s"/><path d="M88 150Q134 144 180 150T272 150" stroke="#ffffffb0" stroke-width="4" fill="none"/>`;
  s.sed.forEach((c,i)=>{const n=s.sed.length;
    if(s.wet&&(r.ok||s.low)){const y=B-38*(n-i)/n*1.15;h+=`<g class="sed"><path d="M88 ${y}Q120 ${y-12} 150 ${y-2}T214 ${y-4}T274 ${y}V296H88Z" fill="${c}" stroke="#00000026" stroke-width="1.5"/>${[...Array(12)].map((_,k)=>`<circle cx="${102+rnd(k,i)*156}" cy="${y-14-rnd(k,i+5)*64}" r="${2+rnd(k,i+9)*3.5}" fill="${c}" stroke="#00000026"/>`).join('')}</g>`}
    else{const cx=n>1?140+i*76:180,w=n>1?46:74;h+=`<path d="M${cx-w} 294Q${cx-w*.5} ${n>1?262:246} ${cx} ${n>1?252:232}Q${cx+w*.5} ${n>1?262:246} ${cx+w} 294Z" fill="${c}" stroke="#00000033" stroke-width="1.5"/><path d="M${cx+6} ${n>1?253:233}Q${cx+w*.5} ${n>1?262:246} ${cx+w} 294H${cx+w*.3}Z" fill="#00000018"/>`}});
  if(s.bub)h+=[...Array(13)].map((_,k)=>`<circle class="bub" style="animation-delay:${-rnd(k,3)*2.2}s" cx="${106+rnd(k,1)*148}" cy="${270-rnd(k,2)*20}" r="${3+rnd(k,4)*5}" fill="#ffffffa8" stroke="#6d8ba466"/>`).join('');
  const al=r.ok&&s.wet&&[a,b].find(f=>f==='Na'||f==='K');
  if(al)h+=`<g class="run">${al==='K'?'<path d="M180 148C162 132 168 112 180 92C192 112 198 132 180 148Z" fill="#a45cff"/><path d="M180 146C172 136 174 126 180 114C186 126 188 136 180 146Z" fill="#f0dcff"/>':''}<circle cx="180" cy="147" r="11" fill="${sub(al).col}" stroke="#5d6b78" stroke-width="2"/><circle cx="176" cy="143" r="3" fill="#fff"/></g>`;
  if(s.dropw)h+=[[104,120],[120,92],[254,108],[246,146],[110,160]].map(([x,y])=>`<path d="M${x} ${y}q7 11 0 15q-7 -4 0 -15Z" fill="#7cc0ea"/>`).join('');
  h+=`</g><path d="M78 46Q91 48 91 62V274Q91 ${B} 109 ${B}H251Q269 ${B} 269 274V62Q269 48 278 46Z" fill="none" stroke="#d9ecfb" stroke-width="6" stroke-linejoin="round"/><path d="M106 74V258" stroke="#ffffffcc" stroke-width="7" stroke-linecap="round"/>`;
  h+=[110,150,190,230].map((y,i)=>`<path d="M${i%2?244:236} ${y}H262" stroke="#4a6f92" stroke-width="2.5" opacity=".55"/>`).join('');
  if(b==='лучинка')h+=`<path d="M${heat?'214 118L300 8':'222 104L308 -6'}" stroke="#b98a52" stroke-width="7" stroke-linecap="round"/>`+(heat?'<path d="M214 122C190 108 194 84 212 58C232 84 238 108 214 122Z" fill="#ffb42b"/><path d="M214 118C204 110 206 98 213 86C222 98 224 110 214 118Z" fill="#fff6cf"/>':'<circle cx="222" cy="104" r="6" fill="#ff6a1c"/>');
  el.setAttribute('viewBox',innerWidth>640?'0 0 360 372':heat?'0 34 360 338':'0 34 360 282');el.innerHTML=h;
}
const draw=r=>{paint($('svg'),r,a,b,heat);push3(lab3,r,a,b,heat)};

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
const CHECK=d=>`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10.5" stroke="var(--hot)" stroke-width="2" ${d?'fill="var(--hot)"':''}/>${d?'<path d="M7 12.5l3.5 3.5L17 9" stroke="var(--onhot)" stroke-width="2.5"/>':''}</svg>`;
function tasks(){$('tasks').innerHTML=TASKS.map(([id,t,h])=>{const d=mem.done.includes(id);return`<li class="${d?'done':''}">${CHECK(d)}<div><span>${F(t)}</span>${d?'':`<details><summary>Подсказка</summary><p>${F(h)}</p></details>`}</div></li>`}).join('')}

// ---------- журнал ----------
const found=()=>new Set(mem.log.map(x=>{const r=react(...x);return r.ok?sig(r):''}).filter(Boolean)).size;
const plural=(n,o)=>o[n%10===1&&n%100!==11?0:n%10>1&&n%10<5&&(n%100<10||n%100>20)?1:2];
function log(){const n=found();$('count').textContent=`Открыто реакций: ${n} из ${ALL.size}`;
  $('logn').textContent=`${n} ${plural(n,['реакция открыта','реакции открыты','реакций открыто'])} из ${ALL.size}. Нажми на уравнение, чтобы повторить опыт.`;
  $('log').innerHTML=mem.log.slice(0,24).map((x,i)=>{const r=react(...x);return r.ok?`<li><button data-i="${i}">${eqHTML(r)}</button></li>`:''}).join('')}

function record(r,a,b,heat){const s=sig(r);mem.log=mem.log.filter(x=>{const y=react(...x);return y.ok&&sig(y)!==s});mem.log.unshift([a,b,heat]);save();log()}

// ---------- полка ----------
function shelf(){
  const q=$('q').value.trim().toLowerCase(),hint=$('hint').checked&&a;
  $('tabs').innerHTML=SH.map(([k,n])=>`<button role="tab" id="t-${k}" data-k="${k}" aria-selected="${!q&&k===tab}">${n}</button>`).join('');
  const g=q?names.filter(f=>{const i=R[f];return f.toLowerCase().includes(q)||i.name.includes(q)||i.sub.includes(q)||SH.find(s=>s[0]===i.g)[1].toLowerCase().includes(q)||({met:'металл',non:'неметалл',acid:'кислота',base:'основание',salt:'соль',ox:'оксид'}[i.g]||'').includes(q)}):names.filter(f=>R[f].g===tab);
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
    const n=ionic(r);if(n)$('ion').innerHTML='<h3>Ионный вид</h3>'+(n.same?'':`<p class="ion"><b>Полное:</b> ${ionHTML(n.full[0])} → ${ionHTML(n.full[1])}</p>`)+`<p class="ion"><b>Сокращённое:</b> ${ionHTML(n.net[0])} → ${ionHTML(n.net[1])}</p>`;
    record(r,a,b,heat);
  }else if(r.ind){st.textContent='Индикатор';$('eq').innerHTML=pair;$('see').textContent=r.med?`Цвет: ${r.cw}. Среда ${r.med}.`:'Раствор обесцветился.'}
  else if(r.need){st.className='heat';st.textContent='Нужен нагрев';$('eq').innerHTML=pair;$('see').textContent='Пока ничего не происходит. Включи горелку.'}
  else if(r.out){st.textContent='Вне школьной программы';$('eq').innerHTML=pair;$('see').textContent='Для этой пары нет надёжного школьного ответа.'}
  else if(!b){st.textContent='В стакане одно вещество';$('eq').innerHTML=`<span>${F(a)}</span>`;const i=R[a];$('see').textContent=i.name[0].toUpperCase()+i.name.slice(1)+(i.sm?': '+i.sm:i.cw?', цвет: '+i.cw:'')+'.'}
  else{st.textContent='Реакция не идёт';$('eq').innerHTML=pair;$('see').textContent='Вещества просто остаются рядом, новых не образуется.'}
  if(fresh){const t=TASKS.find(t=>!mem.done.includes(t[0])&&t[3](r));if(t){mem.done.push(t[0]);save();tasks();$('goal').innerHTML='Задание выполнено: '+F(low(t[1]));$('goal').hidden=false}}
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
  render(true);shelf();if(a&&b)up();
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
  score[1]++;if(i===t)score[0]++;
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
$('q').oninput=shelf;$('hint').onchange=shelf;
$('slots').onclick=e=>{const t=e.target.closest('[data-x]');if(t){if(t.dataset.x==='0'){a=b;b=null}else b=null;render();shelf()}};
$('heat').onclick=()=>{heat=!heat;render(true)};
$('clr').onclick=()=>{a=b=null;heat=false;render();shelf()};
$('rnd').onclick=()=>{const p=YES[Math.floor(Math.random()*YES.length)];load(p[0],p[1],!react(p[0],p[1],false).ok)};
$('prod').onclick=e=>{const t=e.target.closest('[data-p]');if(t){a=t.dataset.p;b=null;heat=false;tab=R[a].g;render();shelf()}};
$('log').onclick=e=>{const t=e.target.closest('[data-i]');if(t)load(...mem.log[t.dataset.i])};
$('qa').onclick=e=>{const t=e.target.closest('[data-a]');if(t&&!t.disabled)answer(+t.dataset.a)};
$('toshelf').onclick=()=>$('shelf').scrollIntoView({behavior:'smooth'});
$('count').onclick=()=>{go('lab');$('journal').scrollIntoView({behavior:'smooth'})};


// ---------- путь ----------
const {S,STAGES,NEXT,all}=Course,byId=Object.fromEntries(all.map(l=>[l.id,l])),done=l=>mem.course.includes(l.id),sec=l=>S[parseInt(l.id)-1],UR=['урок','урока','уроков'];
const nextL=()=>all.find(l=>!done(l));
const jar=(s,k,n)=>{const y=168-128*Math.max(.07,k);return`<svg viewBox="0 0 150 190" aria-hidden="true"><defs><clipPath id="j${s.n}"><path d="M20 26V158Q20 172 34 172H116Q130 172 130 158V26Z"/></clipPath></defs><path d="M20 26V158Q20 172 34 172H116Q130 172 130 158V26Z" fill="#ffffff26"/><g clip-path="url(#j${s.n})"><path d="M16 ${y}Q46 ${y-6} 75 ${y}T134 ${y}V178H16Z" fill="${s.c}"/><path d="M16 ${y}Q46 ${y-6} 75 ${y}T134 ${y}" fill="none" stroke="#ffffffc0" stroke-width="3"/>${[[46,30,5],[96,46,7],[70,62,4],[110,84,5]].map(([x,d,r])=>y+d<166?`<circle cx="${x}" cy="${y+d}" r="${r}" fill="#ffffff80"/>`:'').join('')}</g><path d="M11 18Q20 20 20 32V158Q20 172 34 172H116Q130 172 130 158V32Q130 20 139 18" fill="none" stroke="#e6f2fc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 44V148" stroke="#ffffffb0" stroke-width="5" stroke-linecap="round"/><path d="M112 70H126M118 95H126M112 120H126" stroke="#ffffffb0" stroke-width="2.5"/></svg>`};
function path(){
  const n=nextL(),cnt=all.filter(done).length;
  $('hook').innerHTML=n?`<p class="step">${cnt?'Дальше':'Начни отсюда'}: раздел ${sec(n).n}, «${sec(n).t}»</p><h2>${F(n.q||'Определи вещество в пробирке без подписи')}</h2><button class="go" data-l="${n.id}">${cnt?'Продолжить':'Провести первый опыт'}</button>`
    :`<p class="step">${STAGES.length} ${plural(STAGES.length,['этап','этапа','этапов'])} пройдено</p><h2>${all.length} ${plural(all.length,UR)} позади. Теперь лаборатория твоя</h2><button class="go" data-v="lab">Открыть лабораторию</button>`;
  $('jars').innerHTML=STAGES.map(([t,x,y])=>`<div class="stage"><p>${t}</p><div>${S.slice(x-1,y).map(s=>{const k=s.L.filter(done).length;return`<button data-s="${s.n}">${jar(s,k/s.L.length)}<b>${s.t}</b><span>${k?`${k} из ${s.L.length}`:`${s.L.length} ${plural(s.L.length,UR)}`}</span></button>`}).join('')}</div></div>`).join('');
  $('secs').innerHTML=S.map(s=>`<section class="band sec" id="s${s.n}"><div><div><h2>${s.n}. ${s.t}</h2><p>${s.d}</p></div><ol>${s.L.map(l=>`<li><button data-l="${l.id}" class="${done(l)?'done':l===n?'now':''}">${CHECK(done(l))}<span>${F(l.t)}${done(l)?'<span class="sr">, пройден</span>':''}</span></button></li>`).join('')}</ol></div></section>`).join('');
}
$('next').innerHTML=NEXT.map(([t,l])=>`<div><h3>${t}</h3><ul>${l.map(([x,d])=>`<li><b>${x}</b><br>${d}</li>`).join('')}</ul></div>`).join('');

// ---------- урок ----------
const rx=(a,b,h)=>Course.own(a,b,h)||react(a,b,h);
const STEPS=['Прогноз','Опыт','Объяснение','Проверка'];
let L=null,st=0,top_=0,guess=null,ok_=[],A=null,B=null,H=false,who=null,M=null,X=null,res=null,miss=[],ti=0,pi=0,pickBad=false;
const say=r=>r.ok?seeText(r):r.ind?`Цвет: ${r.cw}.`:r.say||(r.need?'Пока ничего не происходит.':'Новых веществ не появилось.');
function open_(id){L=byId[id];st=top_=ti=pi=0;pickBad=false;guess=null;ok_=[];A=B=null;H=false;miss=[];res=null;who=L.who?newWho():null;M=L.mix?{fe:1,sand:1,salt:1,w:0,f:0,n:'Всё перемешано. С чего начнёшь?'}:null;X=L.lab?Labs[L.lab].start(L):null;lesson()}
const btn=(d,t,c='')=>`<button ${d} class="${c}">${t}</button>`;
function lesson(){
  const s=sec(L),W=L.who,i=all.indexOf(L),nx=all[i+1];
  $('lt').innerHTML=`<button data-v="path" class="back">Раздел ${s.n}. ${s.t}</button><h2>${F(L.t)}</h2>`;
  const steps=L.terms?['Определение','Своими словами',L.mix||L.sh?'Опыт':'Задание','Вопрос']:STEPS;
  $('dots').innerHTML=W?'':steps.map((t,k)=>`<li><button data-st="${k}" ${k>top_?'disabled':''} aria-current="${k===st?'step':'false'}">${t}</button></li>`).join('');$('dots').hidden=!!W;
  const c=$('lc');let h='';
  if(W)h=riddle();
  else if(L.terms&&st===0)h=defUI();
  else if(L.terms&&st===1)h=plainUI();
  else if(st===0)h=`<p class="ask">${F(L.q)}</p><p class="note">Как думаешь? Ошибиться не страшно: опыт покажет.</p><div class="opts">${L.o.map((t,k)=>btn(`data-g="${k}" aria-pressed="${guess===k}"`,F(t))).join('')}</div>`;
  else if(st===(L.terms?2:1))h=L.mix?mixUI():L.terms&&L.picks?pickUI():X?labUI():expUI();
  else if(st===2)h=`<p class="verd">${guess===L.a?'Твой прогноз подтвердился.':`Прогноз был другим: «${F(L.o[guess??0])}». Опыт показал, что верно «${F(L.o[L.a])}».`}</p>${L.ex.map(x=>`<p>${F(x)}</p>`).join('')}<dl>${L.w.map(([t,d])=>`<div><dt>${F(t)}</dt><dd>${F(d)}</dd></div>`).join('')}</dl>${btn('data-n="3"','К проверке','go')}`;
  else{const g=res===L.c.a;h=`<p class="ask">${F(L.c.q)}</p><div class="opts">${L.c.o.map((t,k)=>btn(`data-c="${k}" ${miss.includes(k)||g?'disabled':''}`,F(t),g&&k===L.c.a?'y':miss.includes(k)?'n':'')).join('')}</div><div aria-live="polite">${g?`<p class="verd">Верно. ${F(L.c.y)}</p>${fin(nx)}`:miss.length?'<p class="verd">Не то. Попробуй ещё раз.</p>':''}</div>`}
  c.innerHTML=h;$('v-lesson').style.setProperty('--sc',s.c);pic();
}
const fin=nx=>`<p class="won">Урок пройден</p><div class="ctl">${nx?btn(`data-l="${nx.id}"`,'Дальше: '+F(nx.t),'go'):btn('data-v="path"','Все уроки пройдены','go')}${btn('data-v="path"','К пути')}</div>`;
function mark(){if(!done(L)){mem.course.push(L.id);save();path()}}
const goals=()=>{const need=L.g.findIndex((g,i)=>!ok_[i]);return`<ol class="goals">${L.g.map((g,i)=>`<li class="${ok_[i]?'done':i===need?'now':''}">${CHECK(ok_[i])}<span>${F(g.t)}${ok_[i]?'<span class="sr">, сделано</span>':''}</span></li>`).join('')}</ol>`};
const allOk=()=>L.g.every((g,i)=>ok_[i]);
// особый опыт из labs.js
function defUI(){const t=L.terms[ti],last=ti===L.terms.length-1;
  return`<article class="defcard"><p class="kicker">Запомнить</p><h3 class="term">${F(t.term)}</h3><p class="def">${F(t.def)}</p></article>${t.cap?`<p class="note">${F(t.cap)}</p>`:''}<div class="ctl">${ti?btn('data-ti="-1"','Предыдущее слово'):''}${btn(last?'data-n="1"':'data-ti="1"',last?'Своими словами':'Следующее слово','go')}</div>`}
function plainUI(){return L.terms.map(t=>`<p class="plain">${F(t.plain)}</p><div class="stripdef"><b>${F(t.term)}.</b><span>${F(t.def)}</span></div>`).join('')+btn('data-n="2"',L.mix||L.sh?'К опыту':'К заданию','go')}
function pickUI(){if(pi>=L.picks.length)return`<p class="verd">Верно.</p>${btn('data-n="3"','К вопросу','go')}`;
  const p=L.picks[pi];return`<p class="ask">${F(p.q)}</p><div class="opts">${p.o.map((t,k)=>btn(`data-pk="${k}"`,F(t))).join('')}</div>${pickBad?'<p class="verd">Не то. Посмотри на определение и картинку ещё раз.</p>':''}`}
function labUI(){const b=Labs[L.lab];return`${goals()}<div class="lab">${b.ui(X,L)}</div><div class="out" aria-live="polite">${b.msg(X,L)}${allOk()?btn('data-n="2"','Что это значит?','go'):''}</div>`}
function labDo(x){const b=Labs[L.lab];b.act(X,x,L);L.g.forEach((g,i)=>{if(b.ok(X,g,L))ok_[i]=true});if(allOk())top_=Math.max(top_,2);keep(`[data-x="${x}"]`)}
function expUI(){
  const r=A?rx(A,B,H):null,all_=allOk();
  return`${goals()}
  <div class="mini" role="group" aria-label="Вещества для опыта">${L.sh.map(f=>btn(`data-f="${f}" aria-pressed="${f===A||f===B}" style="--c:${sub(f).col}"`,`<i></i><span><b>${F(f)}</b> ${f==='лучинка'?sub(f).name:sub(f).name}</span>`)).join('')}</div>
  <div class="ctl">${btn(`data-h aria-pressed="${H}"`,H?'Горелка включена':'Включить горелку')}${btn('data-e','Вылить')}</div>
  <div class="out" aria-live="polite">${r?`<p class="eqs">${r.ok?eqHTML(r):[A,B].filter(Boolean).map(F).join(' + ')}</p><p>${B||r.ok||r.say?say(r):`${sub(A).name[0].toUpperCase()+sub(A).name.slice(1)}.`}</p>${L.ox?Labs.redoxHTML(r):''}`:'<p>Стакан пуст. Выбери вещество.</p>'}${all_?btn(`data-n="${L.terms?3:2}"`,L.terms?'К вопросу':'Что это значит?','go'):''}</div>`}
function check(){if(!A)return;const r=rx(A,B,H),x=[A,B].filter(Boolean).sort().join('|');
  L.g.forEach((g,i)=>{if((g.h==null||!!g.h===H)&&g.p.some(p=>p.filter(Boolean).sort().join('|')===x))ok_[i]=true});
  if(r.ok&&!EX[A]&&!EX[B])record(r,A,B,H);if(allOk())top_=Math.max(top_,2)}
// смесь: железо, песок, соль
function mixUI(){const m=M,e=m.fe===2&&m.sand===2&&m.salt===2;
  return`<ol class="goals">${[['fe','Железо отдельно'],['sand','Песок отдельно'],['salt','Соль отдельно']].map(([k,t])=>`<li class="${m[k]===2?'done':''}">${CHECK(m[k]===2)}<span>${t}</span></li>`).join('')}</ol><div class="mini">${[['mag','Поднести магнит'],['wat','Налить воду'],['fil','Профильтровать'],['eva','Выпарить воду']].map(([k,t])=>btn(`data-m="${k}" ${e?'disabled':''}`,`<span><b>${t}</b></span>`)).join('')}</div><div class="ctl">${btn('data-m="new"','Перемешать заново')}</div><div class="out" aria-live="polite"><p>${m.n}</p>${e?btn(`data-n="${L.terms?3:2}"`,L.terms?'К вопросу':'Что это значит?','go'):''}</div>`}
function mix(k){const m=M;
  if(k==='new'){M={fe:1,sand:1,salt:1,w:0,f:0,n:'Всё снова перемешано.'}}
  else if(k==='mag'){if(m.fe===2)m.n='Железа в стакане больше нет.';else{m.fe=2;m.n=m.w?'Магнит вытянул железо и из воды.':'Опилки прыгнули на магнит. Песок и соль остались.'}}
  else if(k==='wat'){if(m.w)m.n='Вода уже в стакане.';else if(m.salt===2)m.n='Соль уже получена, вода не нужна.';else{m.w=1;m.n='Соль растворилась, её не видно.'+(m.sand===1?' Песок лёг на дно.':'')}}
  else if(k==='fil'){if(!m.w)m.n='Сухую смесь фильтр не разделит: всё останется на бумаге.';else if(m.sand===2)m.n='В воде уже нет песка.';else if(m.fe===1)m.n='На фильтре остались бы и песок, и железо. Сначала убери железо.';else{m.sand=2;m.n='Песок остался на бумаге, солёная вода прошла насквозь.'}}
  else if(k==='eva'){if(!m.w)m.n='Воды здесь нет, выпаривать нечего.';else if(m.sand===1||m.fe===1){m.w=0;m.n='Вода ушла, но соль снова перемешана с остальным. Сначала профильтруй.'}else{m.salt=2;m.w=0;m.n='Вода испарилась, на дне белая соль. Смесь разделена.'}}
  if(M.fe===2&&M.sand===2&&M.salt===2){ok_=[true];top_=Math.max(top_,2)}lesson()}
function mixPic(el){const m=M,g=(n,c,y0,h,k,s)=>[...Array(n)].map((_,i)=>`<circle cx="${102+rnd(i,k)*156}" cy="${y0-rnd(i,k+3)*h}" r="${s+rnd(i,k+6)*1.6}" fill="${c}"/>`).join('');
  paint(el,{ok:false},null,null,false,{liq:'#cfe8f7',sed:[],gas:null,bub:false,wet:!!m.w});
  const dry=!m.w,inn=`<g clip-path="url(#in-${el.id})">${m.sand===1?`<path d="M88 ${dry?258:268}Q140 ${dry?236:256} 180 ${dry?240:258}T272 ${dry?260:268}V296H88Z" fill="#dcc283"/>`+g(70,'#b99a55',288,38,11,1.4):''}${m.salt===1&&dry?g(90,'#fff',288,m.sand===1?42:16,21,2):''}${m.salt===2?'<path d="M92 294Q140 272 180 274T268 294Z" fill="#fff" stroke="#9fb3c4"/>':''}${m.fe===1?g(80,'#34383e',288,m.sand===1?44:20,31,1.9):''}</g>`;
  const pile=(x,c,t)=>`<g><ellipse cx="${x}" cy="352" rx="46" ry="9" fill="#ffffff40" stroke="#ffffff" stroke-width="2"/><path d="M${x-30} 350Q${x-10} 328 ${x} 328T${x+30} 350Z" fill="${c}"/><text x="${x}" y="322" text-anchor="middle" font-size="14" font-weight="600" fill="#fff">${t}</text></g>`;
  el.setAttribute('viewBox','0 30 360 340');el.innerHTML+=inn+(m.fe===2?pile(62,'#34383e','железо'):'')+(m.sand===2?pile(298,'#dcc283','песок'):'')}
// загадка: вещество без подписи
function newWho(){const o=L.who.o;let u;do u=o[Math.floor(Math.random()*o.length)];while(who&&o.length>1&&u===who.u);return{u,log:[],t:null,out:[],win:false}}
const tool=(W,t)=>W.tools?.[t];
const hotT=(W,t)=>Array.isArray(W.h)?W.h.includes(t):!!W.h;
function riddle(){const W=L.who,w=who;
  return`<p class="ask">${W.ask||`В стакане ${W.it}. Что это?`}</p><p class="note">${W.tools?'Проведи проверку':'Добавь проверочное вещество'}, посмотри на результат и назови разгадку.</p><h3>Проверить</h3><div class="mini">${W.te.map(t=>btn(`data-t="${t}" aria-pressed="${w.t===t}" ${tool(W,t)?'':`style="--c:${sub(t).col}"`}`,tool(W,t)?`<span><b>${tool(W,t)[0]}</b> ${tool(W,t)[1]}</span>`:`<i></i><span><b>${F(t)}</b> ${sub(t).name}${hotT(W,t)?', с нагревом':''}</span>`)).join('')}</div>
  <div class="out" aria-live="polite">${w.log.length?`<ul class="obs">${w.log.map(t=>`<li>${tool(W,t)?'':`<b>${F(t)}:</b> `}${F(W.obs[w.u+'|'+t])}</li>`).join('')}</ul>`:'<p>Записей пока нет.</p>'}</div>
  <h3>Это…</h3><div class="opts row">${W.o.map(f=>btn(`data-w="${f}" ${w.win||w.out.includes(f)?'disabled':''}`,W.tools&&sub(f)?`${sub(f).name} ${F(f)}`:F(f),w.win&&f===w.u?'y':w.out.includes(f)?'n':'')).join('')}</div><div aria-live="polite">${w.win?`<p class="verd">Верно, это ${F(w.u)}. ${F(W.y)}</p>${fin(all[all.indexOf(L)+1])}<div class="ctl">${btn('data-again','Загадать ещё раз')}</div>`:w.out.length?`<p class="verd">${w.log.length?'Не сходится с наблюдениями. Посмотри на них ещё раз.':'Не угадал. Сначала проведи проверку.'}</p>`:''}</div>`}
const NOTE=new Set(['formula','valence','eq']);
let still=null,stillP=null,wantScene=null;
function showStill(scene){wantScene=scene;const host=$('lglass');host.classList.add('still');
  if(still){still.set(scene);return}
  if(stillP||typeof Still3D==='undefined')return;
  stillP=Still3D.create(host,{reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,onFail(){still=null;host.classList.remove('still')}}).then(s=>{still=s;if(wantScene)s.set(wantScene)}).catch(()=>{host.classList.remove('still')})}
function hideStill(){wantScene=null;$('lglass').classList.remove('still');if(still)still.stop()}
function holdBeaker(yes){if(!les3)return;if(yes)les3.pause();else les3.resume()}
function pic(){const el=$('lsvg'),box=$('lglass'),plate=$('lplate'),own=X?Labs[L.lab].pic(X,L):L.who?.pic?Labs.who[L.who.pic](who.u,who.log,who.t,who.win):null;
  const term=L.terms&&(st<2||st===2&&L.picks||st>2&&!L.sh&&!L.mix)?L.terms[Math.min(ti,L.terms.length-1)]:null,notation=term&&NOTE.has(term.scene);
  box.classList.toggle('plateon',!!notation);box.classList.toggle('still',!!(term&&!notation));
  if(notation||term)box.classList.remove('flat');
  if(notation){plate.hidden=false;plate.classList.toggle('long',(term.plate||'').length>8);plate.innerHTML=`<em>${F(term.plate||'').replaceAll('\n','<br>')}</em>`;hideStill();holdBeaker(true);el.innerHTML='';return}
  plate.hidden=true;if(term){showStill(term.scene);holdBeaker(true);return}hideStill();
  const flat=!!(own||who||M);box.classList.toggle('flat',flat);glassBox(box,!!les3);
  el.classList.toggle('big',!!own);
  if(own){el.setAttribute('viewBox','0 0 360 340');el.innerHTML=own}
  else if(who&&!sub(who.u)){box.classList.add('plateon');plate.classList.remove('long');plate.hidden=false;plate.innerHTML='<em>?</em>';el.innerHTML=''}
  else if(who){const W=L.who,t=who.t,u=who.u,liq=sub(u).st==='aq'||sub(u).st==='l',hid=W.it.includes('тёмный')?'#34363a':'#8d97a3',r=t?rx(u,t,hotT(W,t)):{ok:false};
    if(!t)paint(el,r,null,null,false,{liq:'#cfe8f7',sed:liq?[]:[hid],gas:null,bub:false,wet:liq});
    else{const s=scene(r,u,t);if(!r.ok&&!liq)s.sed=s.sed.map(c=>c===sub(u).col?hid:c);paint(el,r,u,t,hotT(W,t),s)}
    if(!who.win)el.innerHTML+=`<g><rect x="118" y="196" width="66" height="54" rx="6" fill="#fff" stroke="#0b3f86" stroke-width="2"/><text x="151" y="236" text-anchor="middle" font-size="36" font-weight="800" fill="#0b3f86">?</text></g>`}
  else if(M)mixPic(el);
  else if(st===0||!A){const x=sub(L.sh[0]);paint(el,{ok:false},null,null,false,st===0?{liq:x.col,sed:x.st==='s'?[x.col]:[],gas:x.st==='g'?x.col:null,bub:false,wet:x.st!=='s'&&x.st!=='g'}:{sed:[],wet:false})}
  else paint(el,rx(A,B,H),A,B,H);
  if(!flat){holdBeaker(false);if(st===0)push3(les3,{ok:false},L.sh[0],null,false);else if(!A)push3(les3,{ok:false},null,null,false);else push3(les3,rx(A,B,H),A,B,H)}
  else holdBeaker(true)}
$('v-lesson').onclick=e=>{const t=e.target.closest('button');if(!t||t.disabled)return;const d=t.dataset;
  if('ti'in d){ti=Math.max(0,Math.min(L.terms.length-1,ti+Number(d.ti)));lesson();focusL()}
  else if('pk'in d){if(+d.pk===L.picks[pi].a){pickBad=false;pi++;if(pi>=L.picks.length)top_=Math.max(top_,3)}else pickBad=true;lesson();focusL()}
  else if('g'in d){guess=+d.g;top_=Math.max(top_,1);st=1;lesson();focusL()}
  else if('st'in d){st=+d.st;lesson()}
  else if('n'in d){st=+d.n;top_=Math.max(top_,st);lesson();focusL()}
  else if('f'in d){const f=d.f;if(f===A){A=B;B=null}else if(f===B)B=null;else if(!A)A=f;else if(!B)B=f;else{A=f;B=null}check();keep(`[data-f="${f}"]`)}
  else if('h'in d){H=!H;check();keep('[data-h]')}
  else if('e'in d){A=B=null;H=false;keep('[data-e]')}
  else if('x'in d)labDo(d.x);
  else if('m'in d){mix(d.m);const x=$('lc').querySelector(`[data-m="${d.m}"]`);x&&x.focus({preventScroll:true})}
  else if('c'in d){const k=+d.c;if(k===L.c.a){res=k;mark()}else miss.push(k);lesson();if(res!=null)$('lc').querySelector('.go')?.focus({preventScroll:true})}
  else if('t'in d){who.t=d.t;if(!who.log.includes(d.t))who.log.push(d.t);keep(`[data-t="${d.t}"]`)}
  else if('w'in d){if(d.w===who.u){who.win=true;mark()}else who.out.push(d.w);lesson()}
  else if('again'in d){who=newWho();lesson();focusL()}};
const keep=q=>{lesson();$('lc').querySelector(q)?.focus({preventScroll:true})};
const focusL=()=>{const x=$('lc');x.focus({preventScroll:true});if($('v-lesson').getBoundingClientRect().top<-60)$('v-lesson').scrollIntoView()};

// ---------- экраны ----------
let view='path';
function show(v){
  const id=v.startsWith('l-')?v.slice(2):null;if(id&&!byId[id])v='path';else if(!id&&!['path','lab','ref'].includes(v))v='path';
  document.body.classList.toggle('inlab',v==='lab');view=v;for(const k of['path','lab','ref','lesson'])$('v-'+k).hidden=k!==(v.startsWith('l-')?'lesson':v);
  document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===(v.startsWith('l-')?'path':v)?'page':'false'));
  if(v.startsWith('l-'))open_(v.slice(2));else if(v==='path')path();else if(v==='lab')render();
}
function go(v){if('#'+v!==location.hash){history.pushState(null,'','#'+v)}show(v);scrollTo(0,0)}
addEventListener('hashchange',()=>{const v=location.hash.slice(1)||'path';if(v!==view)show(v)});addEventListener('popstate',()=>{const v=location.hash.slice(1)||'path';if(v!==view)show(v)});
document.addEventListener('click',e=>{const t=e.target.closest('[data-v],[data-l],[data-s]');if(!t)return;if(t.dataset.v)go(t.dataset.v);else if(t.dataset.l)go('l-'+t.dataset.l);else $('s'+t.dataset.s)?.scrollIntoView({behavior:'smooth'})});
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t)return;const s=t.closest('#lglass')?les3:lab3;if(!s)return;if(t.dataset.act==='replay')s.replay();else s.stir()});

// ---------- 3D-стакан ----------
const chem3={R:{...R,...EX},info};
let lab3=null,les3=null,booted=false;
function glassBox(host,on){host.classList.toggle('live',on);const svg=host.querySelector('svg'),c=host.querySelector('canvas'),show=on&&!host.classList.contains('flat');
  if(svg)svg.toggleAttribute('aria-hidden',show);if(c){c.toggleAttribute('aria-hidden',!show);c.tabIndex=show?0:-1}}
function push3(s,r,x,y,h){if(!s)return;try{s.set(x?r||{ok:false}:{ok:false},x||null,y||null,!!h)}catch(err){console.error(err);try{s.destroy()}catch(e){}if(s===lab3){lab3=null;$('glass').classList.remove('live')}else{les3=null;$('lglass').classList.remove('live')}}}
function boot3(){if(booted||typeof Stage3D==='undefined')return;booted=true;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const open=(host,slot,after)=>{Stage3D.create(host,{chem:chem3,reduce,onFail(){slot(null);host.classList.remove('live');glassBox(host,false)}}).then(s=>{slot(s);host.classList.add('live');glassBox(host,true);after(s)}).catch(e=>{console.error(e);host.classList.remove('live')})};
  open($('glass'),s=>{lab3=s},s=>{push3(s,a?react(a,b,heat):{ok:false},a,b,heat)});
  open($('lglass'),s=>{les3=s},()=>{if(view.startsWith('l-'))pic()})}

function start(s){if(s&&'a'in s){a=R[s.a]?s.a:null;b=R[s.b]?s.b:null;heat=!!s.heat;tab=s.tab||tab}
  tasks();log();shelf();ask();hl();show(location.hash.slice(1)||s?.view||'path');boot3()}
const Ho=window.claude?.hot;Ho?.snapshot?.(()=>({a,b,heat,tab,view}));
Ho?.ready?Ho.ready(start):start(Ho?.data??{});
}
