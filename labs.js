/* Особые опыты внутри уроков. Данные урока лежат в course.js, химия в chem.js.
   Опыт: start(урок) → состояние; act(состояние, команда, урок) меняет его; ui(состояние, урок) → кнопки;
   msg(состояние, урок) → что видно; ok(состояние, условие, урок) → выполнен ли шаг; pic(состояние, урок) → SVG 360×340.
   Кнопки опыта несут команду в data-x.
   frac    доли элементов   sets наборы элементов; условие f формула
   weigh   весы             sub вещества, by шаги в граммах; условие f, n моль
   gas     шары             sub газы; условие f, n моль
   stoich  без остатка      rx [a, b, масса a, масса b]; условие r номер реакции, m масса продукта
   atom    сборка атома     условие p, n (электронов столько же, сколько протонов)
   shells  слои             els элементы; условие f элемент
   table   таблица          условие z номер
   pairs   общие пары       els элементы; условие f элемент
   pull    кто тянет        els элементы; условие k: np неполярная, p полярная, i ионная
   ions    передача         pairs [металл, неметалл]; условие f формула
   crystal решётки          sub вещества; условие d список [вещество, действие] */
const Labs=(()=>{
// ---------- числа ----------
const AR={H:1,C:12,N:14,O:16,Na:23,Mg:24,Al:27,Si:28,P:31,S:32,Cl:35.5,K:39,Ca:40,Fe:56,Cu:64,Zn:65,Ag:108,Ba:137};
const M=f=>Object.entries(Chem.atoms(f)).reduce((s,[e,n])=>s+AR[e]*n,0);
const VM=22.4,r2=x=>Math.round(x*100)/100,ru=x=>String(r2(x)).replace('.',','),near=(a,b)=>Math.abs(a-b)<1e-6;
const appr=x=>near(x,r2(x))?'= '+ru(x):'≈ '+ru(x);
const pl=(n,o)=>o[n%10===1&&n%100!==11?0:n%10>1&&n%10<5&&(n%100<10||n%100>20)?1:2];
const F=f=>f.replace(/([A-Za-z)\]])(\d+)/g,'$1<sub>$2</sub>');
const up=s=>s[0].toUpperCase()+s.slice(1);
// первые 20 элементов: знак, имя, нейтроны в самом частом изотопе
const EL=[['H','водород',0],['He','гелий',2],['Li','литий',4],['Be','бериллий',5],['B','бор',6],['C','углерод',6],['N','азот',7],['O','кислород',8],['F','фтор',10],['Ne','неон',10],['Na','натрий',12],['Mg','магний',12],['Al','алюминий',14],['Si','кремний',14],['P','фосфор',16],['S','сера',16],['Cl','хлор',18],['Ar','аргон',22],['K','калий',20],['Ca','кальций',20]];
const Z=s=>EL.findIndex(e=>e[0]===s)+1,nm=s=>(EL[Z(s)-1]||[])[1]||Chem.info(s).name;
const METAL=['Li','Be','Na','Mg','Al','K','Ca'];
const layers=z=>{const o=[];for(const c of[2,8,8,2]){if(z<=0)break;o.push(Math.min(c,z));z-=c}return o};
const outer=s=>layers(Z(s)).at(-1);

// ---------- кирпичики кнопок и рисунков ----------
const b=(x,t,o={})=>`<button data-x="${x}" ${o.on!=null?`aria-pressed="${o.on}"`:''} ${o.off?'disabled':''} ${o.l?`aria-label="${o.l}"`:''}>${t}</button>`;
const pick=(label,items)=>`<div class="ctl pick" role="group" aria-label="${label}">${items}</div>`;
const step=(t,v,k,lo,hi,l)=>`<div class="stp"><span>${t}</span>${b(k+'-','−',{off:v<=lo,l:'Меньше: '+l})}<b>${v}</b>${b(k+'+','+',{off:v>=hi,l:'Больше: '+l})}</div>`;
const P=(...a)=>a.filter(Boolean).map(x=>`<p>${x}</p>`).join('');
const txt=(x,y,s,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-size="${o.s||18}" font-weight="${o.w||600}" fill="${o.c||'#fff'}">${s}</text>`;
const sv=f=>f.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
const YE='#ffd447',PI='#ff5ba3',BL='#8fc8ff',DK='#10202f';
const EC={H:'#ffffff',O:'#ff6b5e',Fe:'#9aa6b2',C:'#5a6068',N:'#7aa8ff',S:YE,Cl:'#a9dc5b',Na:'#c9a6ff',K:'#e39bff',Mg:'#9fe3c2',He:'#ffe9b0'};
const ball=(x,y,r,s,c,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#00000040" stroke-width="1.5"/><circle cx="${x-r*.32}" cy="${y-r*.36}" r="${r*.2}" fill="#ffffffa0"/>${s?txt(x,y+r*.36,s,{s:r*(s.length>2?.72:1),c:c==='#5a6068'?'#fff':DK,w:700}):''}${o}`;
const el=(x,y,c=YE,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#4a3300" stroke-width="1.2"/>`;
// атом: ядро из p протонов и n нейтронов, электроны по слоям
function atomPic(x,y,R,p,n,ls,o={}){
  let h='';const t=p+n,r=Math.min(R*.1,8.5),sp=r*1.02;
  ls.forEach((k,i)=>{const q=R*(.42+.58*(ls.length===1?.5:i/(ls.length-1)));
    const cap=o.caps?o.caps[i]:0;
    h+=`<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#ffffff70" stroke-width="1.6" ${cap?'stroke-dasharray="4 5"':''}/><g class="orb" style="transform-origin:${x}px ${y}px;animation-duration:${14+i*6}s">`;
    const m=cap||k;for(let j=0;j<m;j++){const a=j/m*Math.PI*2-Math.PI/2+i*.4,X=x+q*Math.cos(a),Y=y+q*Math.sin(a);h+=j<k?el(X,Y,i===ls.length-1&&!cap?PI:YE,6.5):`<circle cx="${X}" cy="${Y}" r="5" fill="#0b4d9f" stroke="#ffffff90" stroke-width="1.5"/>`}
    h+='</g>'});
  if(o.hide)h+=ball(x,y,R*.26,'?','#fff');
  else if(o.sym)h+=ball(x,y,R*.26,o.sym,EC[o.sym]||'#dfeaf5');
  else{let pp=p,nn=n;for(let i=0;i<t;i++){const a=i*2.39996,d=sp*Math.sqrt(i)*1.05,isP=nn<=0||pp>0&&pp/(pp+nn)>=p/t;if(isP)pp--;else nn--;h+=`<circle cx="${x+d*Math.cos(a)}" cy="${y+d*Math.sin(a)}" r="${r}" fill="${isP?'#ff4f7d':'#c7d3de'}" stroke="#00000055"/>`}}
  return h}

// ---------- весы ----------
function scalePic(f,m,top){
  const i=f?Chem.info(f):null,k=Math.cbrt(m/120),w=26+k*88,h=18+k*96;
  return`<ellipse cx="180" cy="318" rx="140" ry="9" fill="#00000030"/><path d="M66 250H294L310 312Q310 318 302 318H58Q50 318 50 312Z" fill="#e9f1f8"/><path d="M66 250H294L299 270H61Z" fill="#c9d8e6"/><rect x="104" y="276" width="152" height="36" rx="6" fill="${DK}"/>${txt(180,302,ru(m)+' г',{s:25,w:700,c:'#8dffb9'})}<rect x="168" y="236" width="24" height="16" fill="#9db1c4"/><rect x="64" y="226" width="232" height="11" rx="5.5" fill="#f7fbff" stroke="#9db1c4" stroke-width="1.5"/>`
  +(m>0?(i.st==='l'?`<path d="M122 ${222-h}V216Q122 224 132 224H228Q238 224 238 216V${222-h}Z" fill="#8fd0f5"/><path d="M118 84V214Q118 225 130 225H230Q242 225 242 214V84" fill="none" stroke="#e6f2fc" stroke-width="5" stroke-linecap="round"/>`
    :`<path d="M${180-w} 226Q${180-w*.5} ${226-h*.75} 180 ${226-h}Q${180+w*.5} ${226-h*.75} ${180+w} 226Z" fill="${i.col}" stroke="#00000033" stroke-width="1.5"/><path d="M${180+w*.1} ${227-h*.97}Q${180+w*.5} ${226-h*.75} ${180+w} 226H${180+w*.35}Z" fill="#00000018"/>`):'')
  +(top?txt(180,42,top,{s:27,w:800}):'')}
const balloon=(x,y,r,c)=>`<g class="flo"><path d="M${x} ${y+r*1.08}Q${x+10} ${y+r*1.08+26} ${x} ${y+r*1.08+46}" fill="none" stroke="#fff" stroke-width="2"/><path d="M${x} ${y+r}l-7 12h14Z" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="${r*.93}" ry="${r}" fill="${c}"/><ellipse cx="${x-r*.35}" cy="${y-r*.4}" rx="${r*.14}" ry="${r*.24}" fill="#ffffff90" transform="rotate(28 ${x-r*.35} ${y-r*.4})"/></g>`;
const GC={H2:'#ff7a6b',CO2:'#8b7bd8',O2:'#49b6ff',N2:'#6fcf97'};
const by=f=>M(f)<10?96:M(f)<29?146:M(f)<40?188:212; // высота шара: воздух весит 29 г/моль
const floor='<ellipse cx="180" cy="330" rx="150" ry="7" fill="#00000030"/>';
const bulb=(x,y,on)=>(on?`<circle cx="${x}" cy="${y}" r="42" fill="#ffd44755"/>`:'')+`<circle cx="${x}" cy="${y}" r="24" fill="${on?'#ffe27a':'#ffffff30'}" stroke="#e6f2fc" stroke-width="3"/><path d="M${x-8} ${y+6}L${x-4} ${y-6}L${x} ${y+4}L${x+4} ${y-6}L${x+8} ${y+6}" fill="none" stroke="${on?'#d96b00':'#ffffff90'}" stroke-width="2.5"/><rect x="${x-9}" y="${y+23}" width="18" height="14" rx="3" fill="#9db1c4"/>`;
const flame=(x,y)=>`<g class="flm" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y-46}C${x-22} ${y-26} ${x-20} ${y-8} ${x-12} ${y}H${x+12}C${x+20} ${y-8} ${x+22} ${y-26} ${x} ${y-46}Z" fill="#ff9d1f"/><path d="M${x} ${y-26}C${x-10} ${y-16} ${x-9} ${y-6} ${x-5} ${y}H${x+5}C${x+9} ${y-6} ${x+10} ${y-16} ${x} ${y-26}Z" fill="#fff1a8"/></g>`;

const OXN={H2O:'вода',H2O2:'пероксид водорода',FeO:'оксид железа(II)',Fe2O3:'оксид железа(III)',Fe3O4:'железная окалина'};
const fm=(e,c)=>e.map((x,i)=>c[i]?x+(c[i]>1?c[i]:''):'').join('');
const EN={H:2.2,S:2.6,Cl:3.2,O:3.4,Na:.9,K:.8}; // электроотрицательность по Полингу, округлена до десятых
const PAIR={'H|H':'H2','O|O':'O2','Cl|Cl':'Cl2','H|O':'H2O','Cl|H':'HCl','H|S':'H2S','Cl|Na':'NaCl','Cl|K':'KCl','Na|O':'Na2O','K|O':'K2O','Na|S':'Na2S','K|S':'K2S','H|Na':'NaH','H|K':'KH','O|S':'SO2','Cl|O':'Cl2O','Cl|S':'SCl2','S|S':'S8'};
const bond=(x,y)=>{const a=METAL.includes(x),c=METAL.includes(y);return a&&c?'m':a||c?'i':x===y?'np':'p'};

const CR={NaCl:['соль','ионная решётка'],Cu:['медь','металлическая решётка'],H2O:['лёд','молекулярная решётка'],C:['алмаз','атомная решётка']};
const CO={NaCl:{hit:'Слой сдвинулся, одинаковые заряды встали рядом и оттолкнулись. Кристалл раскололся.',heat:'Горелка не справилась. Ионы держатся крепко: соль плавится только при 801 °C.',cur:'Лампочка не горит: ионы в кристалле сидят на своих местах. В растворе они двигались бы и проводили ток.'},
Cu:{hit:'Слои проскользнули, общие электроны удержали атомы вместе. Медь сплющилась, но не раскололась.',heat:'Медь раскалилась, но осталась твёрдой: она плавится при 1085 °C.',cur:'Лампочка горит: общие электроны свободно бегут по металлу.'},
H2O:{hit:'Лёд раскололся: молекулы слабо держатся друг за друга.',heat:'Лёд растаял уже при 0 °C. Молекулы остались целыми, только отпустили соседей.',cur:'Лампочка не горит: во льду нет свободных зарядов.'},
C:{hit:'Алмаз самый твёрдый, его не поцарапать. Но он хрупкий и от удара раскалывается.',heat:'Алмаз не расплавился. Связи между атомами очень прочные. В воздухе при очень сильном нагреве он скорее сгорит.',cur:'Лампочка не горит: все электроны заняты связями.'}};
const ACTS={hit:'Ударить молотком',heat:'Нагреть горелкой',cur:'Пустить ток'};
function lattice(f,a){
  const X0=66,Y0=80,D=f==='H2O'?46:38,nx=f==='H2O'?6:7,ny=f==='H2O'?4:5,R=f==='H2O'?10:15;let h='',bonds='';
  const J=i=>{const x=Math.sin(i*127.1)*43758;return x-Math.floor(x)-.5};
  const pos=(i,j)=>{let x=X0+i*D,y=Y0+j*D+(f==='H2O'?6:0);
    if(a==='hit'&&f==='Cu'){x+=(j-(ny-1)/2)*-16;y=Y0+30+j*D*.82}
    else if(a==='hit'){const s=j<ny/2-.4;x+=s?(f==='NaCl'?22:14):-14;y+=s?-18:12}
    if(a==='heat'&&f==='H2O'){const n=i+j*nx;x=70+(n%8)*31+J(n)*14;y=196+Math.floor(n/8)*28+J(n+50)*12}
    return[x,y]};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const[x,y]=pos(i,j),k=i+j*nx;
    if(f==='C'){if(i<nx-1){const q=pos(i+1,j);bonds+=`M${x} ${y}L${q[0]} ${q[1]}`}if(j<ny-1&&!(a==='hit'&&(j<ny/2-.4)!==(j+1<ny/2-.4))){const q=pos(i,j+1);bonds+=`M${x} ${y}L${q[0]} ${q[1]}`}}
    if(f==='NaCl'){const s=(i+j)%2;h+=`<circle cx="${x}" cy="${y}" r="${s?17:13}" fill="${s?'#a9dc5b':'#c9a6ff'}" stroke="#00000040"/>`+txt(x,y+7,s?'−':'+',{s:21,c:DK,w:800})}
    else if(f==='Cu')h+=`<circle cx="${x}" cy="${y}" r="${R}" fill="${a==='heat'?'#ff8a3c':'#d9814f'}" stroke="#00000040"/>`+txt(x,y+7,'+',{s:20,c:DK,w:800});
    else if(f==='C')h+=`<circle cx="${x}" cy="${y}" r="11" fill="${a==='heat'?'#c96a4a':'#dfe9f3'}" stroke="#00000050"/>`;
    else{const t=a==='heat'?J(k+9)*6:(i+j)%2*Math.PI;h+=[-.9,.9].map(d=>`<circle cx="${x+12*Math.cos(t+d)}" cy="${y+12*Math.sin(t+d)}" r="6" fill="#fff" stroke="#00000040"/>`).join('')+`<circle cx="${x}" cy="${y}" r="${R}" fill="#ff6b5e" stroke="#00000040"/>`}}
  if(f==='Cu')for(let k=0;k<22;k++)h+=`<g class="${a==='cur'?'drf':''}" style="animation-delay:${-k*.13}s">${el(72+((k*67)%224),Y0+(a==='hit'?42:18)+(k%4)*D*(a==='hit'?.82:1),YE,4.5)}</g>`;
  return(bonds?`<path d="${bonds}" stroke="#ffffffc0" stroke-width="5"/>`:'')+h}

const L={
frac:{
 start:l=>({i:0,c:[1,1]}),
 act(s,x,l){if(x[0]==='s'){s.i=+x[1];s.c=[1,1]}else s.c[+x[0]]+=x[1]==='+'?1:-1},
 ui:(s,l)=>pick('Набор элементов',l.sets.map((e,i)=>b('s'+i,e.map(x=>up(nm(x))).join(' и ').replace(/ и (.)/,(_,c)=>' и '+c.toLowerCase()),{on:i===s.i})).join(''))+l.sets[s.i].map((e,k)=>step(`${up(nm(e))} ${e}, масса атома ${AR[e]}`,s.c[k],k,1,4,nm(e))).join(''),
 calc(s,l){const e=l.sets[s.i],m=e.map((x,k)=>AR[x]*s.c[k]),t=m[0]+m[1];return{e,m,t,f:fm(e,s.c)}},
 msg(s,l){const{e,m,t,f}=this.calc(s,l);return`<p class="eqs">${F(f)}</p>`+P((OXN[f]?up(OXN[f])+'.':'Такого вещества в школьном курсе нет, но доли посчитать можно.')+` Масса формулы ${t}.`,e.map((x,k)=>`${x}: ${m[k]} : ${t} ${appr(m[k]/t)}, это ${Math.round(m[k]/t*100)} %`).join('<br>'))},
 ok(s,g,l){return this.calc(s,l).f===g.f},
 pic(s,l){const{e,m,t}=this.calc(s,l);let h=floor,y=40;
  const R={H:17,O:30,Fe:36};let k=0;e.forEach((x,i)=>{for(let j=0;j<s.c[i];j++){h+=ball(i?152:60,70+j*68,R[x],x,EC[x]);k++}});
  h+=`<path d="M224 34V318H322V34" fill="#ffffff22"/>`;e.forEach((x,i)=>{const H=284*m[i]/t;h+=`<rect x="224" y="${y-6}" width="98" height="${H}" fill="${EC[x]}"/>`+txt(273,y-6+H/2+8,`${x} ${Math.round(m[i]/t*100)} %`,{s:20,c:DK,w:700});y+=H});
  return h+`<rect x="224" y="34" width="98" height="284" fill="none" stroke="#e6f2fc" stroke-width="4"/>`+txt(106,24,'Атомы',{s:17})+txt(273,24,'Масса',{s:17})}},

weigh:{
 start:l=>({f:l.sub[0],m:0}),
 act(s,x,l){if(x[0]==='f'){s.f=x.slice(1);s.m=0}else if(x==='0')s.m=0;else s.m=Math.min(200,Math.max(0,s.m+ +x.slice(1)))},
 ui:(s,l)=>pick('Вещество на весах',l.sub.map(f=>b('f'+f,`${up(Chem.info(f).name)} ${F(f)}`,{on:f===s.f})).join(''))+pick('Насыпать или убрать',l.by.map(d=>b('m'+d,(d>0?'+':'−')+ru(Math.abs(d))+' г',{off:d<0&&s.m<=0})).join('')+b('0','Убрать всё',{off:!s.m})),
 msg(s){const n=s.m/M(s.f),w=s.f==='H2O'?'молекул':s.f==='NaCl'?'пар ионов Na⁺ и Cl⁻':s.f==='CaCO3'?'частиц CaCO3':'атомов';return s.m?`<p class="eqs">${ru(s.m)} г, это ${near(n,r2(n))?'':'≈ '}${ru(n)} моль</p>`+P(`Один моль ${F(s.f)} весит ${ru(M(s.f))} г. В порции ${near(n*6.02,r2(n*6.02))?'':'примерно '}${ru(n*6.02)} · 10²³ ${F(w)}.`):P(`Весы пусты. Насыпай ${F(s.f)} и следи за числом молей.`)},
 ok:(s,g)=>s.f===g.f&&near(s.m/M(s.f),g.n),
 pic:s=>scalePic(s.f,s.m,s.m?(near(s.m/M(s.f),r2(s.m/M(s.f)))?'':'≈ ')+ru(s.m/M(s.f))+' моль':'')},

gas:{
 start:l=>({f:l.sub[0],n:0}),
 act(s,x){if(x[0]==='f'){s.f=x.slice(1);s.n=0}else s.n=Math.min(2,Math.max(0,s.n+ +x.slice(1)))},
 ui:(s,l)=>pick('Газ в шаре',l.sub.map(f=>b('f'+f,`${f==='CO2'?'Углекислый газ':up(Chem.info(f).name)} ${F(f)}`,{on:f===s.f})).join(''))+pick('Сколько газа',[-.25,.25].map(d=>b('n'+d,(d>0?'Добавить ':'Выпустить ')+ru(Math.abs(d))+' моль',{off:d<0?s.n<=0:s.n>=2})).join('')),
 msg:s=>s.n?`<p class="eqs">${ru(s.n*VM)} л, это ${ru(s.n)} моль</p>`+P(`Газ весит ${ru(s.n*M(s.f))} г. Столько же воздуха весило бы около ${ru(s.n*29)} г, поэтому шар ${M(s.f)<29?'летит вверх':'опускается'}.`):P('Шар пуст. Добавь газ.'),
 ok:(s,g)=>s.f===g.f&&near(s.n,g.n),
 pic(s){const r=s.n?58*Math.cbrt(s.n):0,y=s.n?Math.max(r+12,by(s.f)):0;
  return floor+(s.n?balloon(180,y,r,GC[s.f])+txt(180,y+2,sv(s.f),{s:Math.max(18,r*.42),w:800})+txt(180,y+r*.42+4,ru(s.n*VM)+' л',{s:Math.max(15,r*.3)}):'<path d="M164 322Q150 292 170 286Q176 284 180 296Q186 286 194 290Q206 300 194 322Z" fill="'+GC[s.f]+'"/>')+txt(350,320,ru(s.n*M(s.f))+' г',{s:24,a:'end',w:800})}},

stoich:{
 start:l=>({i:0,m:l.rx[0].slice(2),go:false}),
 act(s,x,l){if(x[0]==='s'){s.i=+x[1];s.m=l.rx[s.i].slice(2);s.go=false}else if(x==='go')s.go=true;else if(x==='re')s.go=false;else{s.m[+x[0]]+=+x.slice(1);s.go=false}},
 calc(s,l){const[x,y]=l.rx[s.i],r=Chem.react(x,y,true),co=f=>r.l.find(q=>q[1]===f)[0],na=s.m[0]/M(x)/co(x),nb=s.m[1]/M(y)/co(y),k=Math.min(na,nb),[pk,pf]=r.p[0];
  return{r,x,y,pf,pm:k*pk*M(pf),la:s.m[0]-k*co(x)*M(x),lb:s.m[1]-k*co(y)*M(y)}},
 ui(s,l){const[x,y]=l.rx[s.i];return pick('Реакция',l.rx.map(([p,q],i)=>b('s'+i,F(p)+' + '+F(q),{on:i===s.i})).join(''))+[x,y].map((f,k)=>step(`${up(Chem.info(f).name)} ${F(f)}, граммы`,s.m[k],k,1,20,f).replace(`data-x="${k}-"`,`data-x="${k}-1"`).replace(`data-x="${k}+"`,`data-x="${k}+1"`)).join('')+pick('Опыт',b(s.go?'re':'go',s.go?'Собрать заново':'Провести реакцию'))},
 msg(s,l){const c=this.calc(s,l),eq=`<p class="eqs">${c.r.l.map(([n,f])=>`<span>${n>1?n:''}${F(f)}</span>`).join(' + ')} → <span>${c.r.p[0][0]>1?c.r.p[0][0]:''}${F(c.pf)}</span></p>`;
  if(!s.go)return eq+P(`Взяли ${s.m[0]} г ${F(c.x)} и ${s.m[1]} г ${F(c.y)}, всего ${s.m[0]+s.m[1]} г.`);
  const le=[[c.x,c.la],[c.y,c.lb]].filter(q=>q[1]>1e-6);
  return eq+P(`Получилось ${near(c.pm,r2(c.pm))?'':'примерно '}${ru(c.pm)} г ${F(c.pf)}.`,le.length?`Осталось лишним: ${le.map(q=>(near(q[1],r2(q[1]))?'':'примерно ')+ru(q[1])+' г '+F(q[0])).join(', ')}.`:`Остатка нет. Всего ${s.m[0]+s.m[1]} г, как и было.`)},
 ok(s,g,l){if(!s.go||s.i!==g.r)return false;const c=this.calc(s,l);return near(c.la,0)&&near(c.lb,0)&&(g.m==null||near(c.pm,g.m))},
 pic(s,l){const c=this.calc(s,l),col=f=>f==='H2'?'#ffffff':f==='O2'?'#7fd0ff':f==='H2O'?'#4fb3ee':Chem.info(f).col,
   it=s.go?[[c.pf,c.pm,'получилось'],...[[c.x,c.la],[c.y,c.lb]].filter(q=>q[1]>1e-6).map(q=>[...q,'лишнее'])]:[[c.x,s.m[0],''],[c.y,s.m[1],'']];
  const W=it.length>1?110:150,g=it.length>1?180/1:0,x0=180-(it.length-1)*g/2;
  return floor+`<path d="M30 284H330" stroke="#e9f1f8" stroke-width="10" stroke-linecap="round"/>`+it.map(([f,m,t],i)=>{const x=x0+i*g,h=Math.max(5,m*(s.go?5.4:9.5));return`<rect x="${x-W/2}" y="${279-h}" width="${W}" height="${h}" rx="5" fill="${col(f)}" stroke="#ffffffb0" stroke-width="2"/>`+txt(x,279-h-12,ru(m)+' г',{s:24,w:800})+txt(x,314,sv(f)+(t?', '+t:''),{s:18})}).join('')}},

atom:{
 start:()=>({p:1,n:0,e:1}),
 act(s,x){s[x[0]]+=x[1]==='+'?1:-1},
 ui:s=>step('Протоны, заряд +','p'in s?s.p:0,'p',1,20,'протоны')+step('Нейтроны, без заряда',s.n,'n',0,22,'нейтроны')+step('Электроны, заряд −',s.e,'e',0,20,'электроны'),
 msg(s){const e=EL[s.p-1],q=s.p-s.e,t=s.e?layers(s.e).join(', '):'нет';return`<p class="eqs">${up(e[1])}-${s.p+s.n}, знак ${e[0]}, № ${s.p}</p>`+P(`Массовое число ${s.p} + ${s.n} = ${s.p+s.n}. ${q?`Протонов и электронов не поровну, заряд ${Math.abs(q)>1?Math.abs(q):''}${q>0?'+':'−'}. Это ион.`:'Протонов и электронов поровну, атом нейтрален.'}`,`Электроны по слоям: ${t}.`)},
 ok:(s,g)=>s.p===g.p&&s.n===g.n&&s.e===g.p,
 pic:s=>atomPic(180,172,150,s.p,s.n,layers(s.e))},

shells:{
 start:l=>({f:l.els[0],a:[0,0,0,0],no:''}),
 act(s,x){if(x[0]==='f'){s.f=x.slice(1);s.a=[0,0,0,0];s.no='';return}if(x==='0'){s.a=[0,0,0,0];s.no='';return}
  const i=+x[1],cap=[2,8,8,2],left=Z(s.f)-s.a.reduce((p,q)=>p+q);s.no='';
  if(!left)s.no='Все электроны уже на местах.';else if(s.a[i]>=cap[i])s.no=`На слое ${i+1} мест больше нет.`;else if(s.a.slice(0,i).some((v,j)=>v<cap[j]))s.no='Рано: сначала заполняется слой ближе к ядру.';
  else s.a[i]+=x[0]==='a'?Math.min(left,cap[i]-s.a[i]):1},
 ui(s,l){const need=layers(Z(s.f)).length;return pick('Элемент',l.els.map(f=>b('f'+f,`${up(nm(f))} ${f}`,{on:f===s.f})).join(''))+[0,1,2,3].slice(0,Math.min(4,need+1)).map(i=>`<div class="stp"><span>Слой ${i+1}</span><b>${s.a[i]}</b>${b('+'+i,'+1',{l:'Слой '+(i+1)+': добавить электрон'})}${b('a'+i,'Заполнить',{l:'Слой '+(i+1)+': заполнить'})}</div>`).join('')+pick('Начать заново',b('0','Сначала'))},
 msg(s){const t=s.a.reduce((p,q)=>p+q),z=Z(s.f);return`<p class="eqs">${up(nm(s.f))}: ${s.a.filter((v,i)=>v||!i).join(', ')}</p>`+P(s.no||(t<z?`Осталось расселить ${z-t} ${pl(z-t,['электрон','электрона','электронов'])} из ${z}.`:`Все ${z} на местах. На внешнем слое ${outer(s.f)} ${pl(outer(s.f),['электрон','электрона','электронов'])}.`))},
 ok:(s,g)=>s.f===g.f&&s.a.reduce((p,q)=>p+q)===Z(g.f),
 pic(s){const k=Math.max(1,s.a.filter(Boolean).length),full=s.a.reduce((p,q)=>p+q)===Z(s.f),n=full?k:Math.min(4,s.a[k-1]>=[2,8,8,2][k-1]?k+1:k);return atomPic(180,172,150,0,0,s.a.slice(0,n),{sym:s.f,caps:full?null:[2,8,8,2]})}},

table:{
 start:()=>({z:1}),
 act(s,x){s.z=+x},
 ui(s){const c=z=>z===2?8:layers(z).at(-1),h=[];EL.forEach((e,i)=>{const z=i+1;h.push(`<button data-x="${z}" class="${METAL.includes(e[0])?'mt':''}" aria-pressed="${z===s.z}" aria-label="${z}, ${e[1]}" style="grid-area:${layers(z).length+1}/${c(z)+1}"><small>${z}</small>${e[0]}</button>`)});
  return`<div class="ptab" role="group" aria-label="Первые 20 элементов">${['I','II','III','IV','V','VI','VII','VIII'].map((g,i)=>`<span style="grid-area:1/${i+2}">${g}А</span>`).join('')}${[1,2,3,4].map(i=>`<span style="grid-area:${i+1}/1">${i}</span>`).join('')}${h.join('')}</div><p class="note">Жёлтым отмечены металлы. Слева номер периода, сверху группа.</p>`},
 msg(s){const e=EL[s.z-1],l=layers(s.z);return`<p class="eqs">${e[0]}, ${e[1]}, № ${s.z}</p>`+P(`${l.length} ${pl(l.length,['слой','слоя','слоёв'])}, на внешнем ${l.at(-1)} ${pl(l.at(-1),['электрон','электрона','электронов'])}. Всего: ${l.join(', ')}.`)},
 ok:(s,g)=>s.z===g.z,
 pic:s=>atomPic(180,172,150,0,0,layers(s.z),{sym:EL[s.z-1][0]})},

pairs:{
 start:l=>({f:l.els[0],k:0,no:0}),
 need:f=>(f==='H'||f==='He'?2:8)-outer(f),
 act(s,x){if(x[0]==='f'){s.f=x.slice(1);s.k=0;s.no=0}else if(x==='-'){s.k--;s.no=0}else if(s.k<this.need(s.f))s.k++;else s.no=1},
 ui:(s,l)=>pick('Атомы',l.els.map(f=>b('f'+f,`${f} и ${f}`,{on:f===s.f,l:`Два атома: ${nm(f)}`})).join(''))+pick('Связь',b('+','Создать общую пару')+b('-','Разорвать пару',{off:!s.k})),
 msg(s){const n=this.need(s.f),full=s.f==='H'||s.f==='He'?2:8,v=outer(s.f)+s.k;
  if(s.no)return P(s.f==='He'?'Не выходит: у гелия внешний слой уже полон, свободных мест нет.':'Больше не нужно: внешние слои у обоих атомов уже полные.');
  return(n&&s.k===n?`<p class="eqs">${F(s.f+'2')}</p>`:'')+P(`У каждого атома на внешнем слое ${v} из ${full}.`+(s.k?` Общих пар: ${s.k}.`:''),n&&s.k===n?`Слои полные, молекула готова. ${['','Одна пара — одинарная связь.','Две пары — двойная связь.','Три пары — тройная связь.'][n]}`:s.f==='He'?'':`Не хватает: ${full-v}.`)},
 ok(s,g){const n=this.need(g.f);return s.f===g.f&&(n?s.k===n:!!s.no)},
 pic(s){const R=80,d=s.k?54:89,y=170,o=outer(s.f);let h='';
  for(const q of[-1,1]){const x=180+q*d;h+=`<circle cx="${x}" cy="${y}" r="${R}" fill="${q<0?'#ffffff1c':'#ffffff1c'}" stroke="#ffffffa0" stroke-width="2"/>`;
   const own=o-s.k,un=this.need(s.f)-s.k;// одиночные смотрят на соседа, остальные парами снаружи
   const a0=q<0?Math.PI:0,prs=(own-un)/2;for(let i=0;i<prs;i++){const a=a0+(i-(prs-1)/2)*1.15;for(const t of[-.09,.09])h+=el(x+R*Math.cos(a+t),y+R*Math.sin(a+t),YE,7)}
   for(let i=0;i<un;i++){const a=Math.PI-a0+(i-(un-1)/2)*.55;h+=el(x+R*Math.cos(a),y+R*Math.sin(a),YE,7)}
   h+=ball(180+q*(d+14),y,26,s.f,EC[s.f])}
  for(let i=0;i<s.k;i++){const yy=y+(i-(s.k-1)/2)*30;h+=el(172,yy,PI,8)+el(188,yy,PI,8)}
  return h+(s.k?txt(180,308,`Общих пар: ${s.k}`,{s:20}):'')}},

pull:{
 start:()=>({a:'H',b:null}),
 act(s,x){s[x[0]]=x.slice(1)},
 ui:(s,l)=>[['a','Первый атом'],['b','Второй атом']].map(([k,t])=>`<h3>${t}</h3>`+pick(t,l.els.map(f=>b(k+f,f,{on:s[k]===f,l:nm(f)})).join(''))).join(''),
 msg(s){if(!s.b)return P('Выбери второй атом. Можно взять такой же, как первый.');const{a,b}=s,t=bond(a,b),w=EN[a]>EN[b]?a:b,o=w===a?b:a,f=PAIR[[a,b].sort().join('|')];
  return`<p class="eqs">${a} ${ru(EN[a])} и ${b} ${ru(EN[b])}</p>`+P({np:'Силы равны, пара стоит посередине. Связь ковалентная неполярная.',p:`Сильнее тянет ${nm(w)}, пара смещена к нему. Связь ковалентная полярная.`,i:`${up(nm(w))} забирает электрон почти полностью. Связь ионная: ${o} заряжен +, ${w} заряжен −.`,m:'Оба металла слабо держат электроны и отдают их в общее облако. Это металлическая связь.'}[t],f?`Пример вещества: ${F(f)}.`:'')},
 ok:(s,g)=>!!s.b&&bond(s.a,s.b)===g.k,
 pic(s){const{a,b}=s,y=170;if(!b)return ball(90,y,46,a,EC[a])+`<circle cx="270" cy="${y}" r="46" fill="none" stroke="#ffffff90" stroke-width="2.5" stroke-dasharray="6 7"/>`+txt(90,y+82,ru(EN[a]),{s:24});
  const t=bond(a,b),d=EN[b]-EN[a],x=t==='i'?(d>0?212:148):180+Math.max(-1,Math.min(1,d))*(Math.abs(d)<.3?40:26)*(d?1:0);
  let h=`<path d="M136 ${y}H224" stroke="#ffffff80" stroke-width="5" ${t==='i'?'stroke-dasharray="3 9"':''}/>`+ball(90,y,46,a,EC[a])+ball(270,y,46,b,EC[b]);
  if(t==='m')for(let i=0;i<8;i++)h+=el(60+i*34,y+(i%2?72:-66),YE,7);else h+=el(x-9,y,PI,9)+el(x+9,y,PI,9);
  const sg=t==='i'?['+','−']:t==='p'?['δ+','δ−']:null;if(sg)h+=txt(90,y-60,d>0?sg[0]:sg[1],{s:28,w:800})+txt(270,y-60,d>0?sg[1]:sg[0],{s:28,w:800});
  return h+(t==='m'?'':txt(90,y+82,ru(EN[a]),{s:24})+txt(270,y+82,ru(EN[b]),{s:24}))+txt(180,310,'Электроотрицательность',{s:16,w:500})}},

ions:{
 start:l=>({i:0,a:1,c:1,k:0,no:''}),
 lim(s,l){const[m,x]=l.pairs[s.i];return[s.a*outer(m),s.c*(8-outer(x))]},
 act(s,x,l){s.no='';if(x[0]==='s')Object.assign(s,{i:+x[1],a:1,c:1,k:0});else if(x==='go'){const[d,t]=this.lim(s,l);if(s.k<Math.min(d,t))s.k++;else s.no=d>t?'Электрон остался, но взять его некому. Добавь атом неметалла.':d<t?'Места ещё есть, но отдавать больше нечего. Добавь атом металла.':'Все электроны уже переданы.'}else{s[x[0]]+=x[1]==='+'?1:-1;s.k=0}},
 fin(s,l){const[d,t]=this.lim(s,l);return d===t&&s.k===d},
 f(s,l){const g=s.a===s.c?s.a:1;return fm(l.pairs[s.i],[s.a/g,s.c/g])},
 ui(s,l){const[m,x]=l.pairs[s.i];return pick('Пара элементов',l.pairs.map((p,i)=>b('s'+i,p.join(' и '),{on:i===s.i})).join(''))+step(`Атомы: ${nm(m)} ${m}`,s.a,'a',1,2,nm(m))+step(`Атомы: ${nm(x)} ${x}`,s.c,'c',1,2,nm(x))+pick('Опыт',b('go','Передать электрон'))},
 msg(s,l){const[m,x]=l.pairs[s.i],[d,t]=this.lim(s,l);if(this.fin(s,l))return`<p class="eqs">${F(this.f(s,l))}</p>`+P(`Готово. ${m} получил заряд ${outer(m)>1?outer(m):''}+, ${x} получил заряд ${8-outer(x)>1?8-outer(x):''}−. Плюсы и минусы сошлись.`);
  return P(s.no||`Отдать нужно ${d}, принять могут ${t}. Передано: ${s.k}.`)},
 ok(s,g,l){return this.fin(s,l)&&this.f(s,l)===g.f},
 pic(s,l){const[m,x]=l.pairs[s.i],vm=outer(m),vx=outer(x);let h='';const R=58,ys=n=>n===1?[170]:[90,250];
  const sup=(n,q)=>(n>1?n:'')+q,one=(X,Y,f,old,nw,ch)=>{h+=`<circle cx="${X}" cy="${Y}" r="${R}" fill="#ffffff1c" stroke="#ffffffa0" stroke-width="2"/>`;const t=old+nw;for(let i=0;i<t;i++){const a=(X<180?0:Math.PI)+i/Math.max(t,1)*Math.PI*2+(t>1?.39:0);h+=el(X+R*Math.cos(a),Y+R*Math.sin(a),i<nw?PI:YE,7)}h+=ball(X,Y,25,f,EC[f])+(ch?`<rect x="${X+(X<180?-78:40)}" y="${Y-72}" width="38" height="28" rx="8" fill="#fff"/>`+txt(X+(X<180?-59:59),Y-51,ch,{s:20,c:DK,w:800}):'')};
  let k=s.k;ys(s.a).forEach(Y=>{const g=Math.min(vm,k);k-=g;one(92,Y,m,vm-g,0,g?sup(g,'+'):'')});k=s.k;
  ys(s.c).forEach(Y=>{const g=Math.min(8-vx,k);k-=g;one(268,Y,x,vx,g,g?sup(g,'−'):'')});
  return h+`<path d="M162 170H196M188 161L198 170L188 179" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}},

crystal:{
 start:l=>({f:l.sub[0],a:'',seen:[]}),
 act(s,x){if(x[0]==='f'){s.f=x.slice(1);s.a=''}else{s.a=x;const k=s.f+x;if(!s.seen.includes(k))s.seen.push(k)}},
 ui:(s,l)=>pick('Кристалл',l.sub.map(f=>b('f'+f,`${up(CR[f][0])} ${F(f)}`,{on:f===s.f})).join(''))+pick('Испытание',Object.entries(ACTS).map(([k,t])=>b(k,t,{on:k===s.a})).join('')),
 msg:s=>P(s.a?CO[s.f][s.a]:`${up(CR[s.f][0])}: ${CR[s.f][1]}. Выбери испытание.`),
 ok:(s,g)=>g.d.every(([f,a])=>s.seen.includes(f+a)),
 pic(s){const on=s.a==='cur';return lattice(s.f,s.a)+(s.a==='heat'?[120,180,240].map(x=>flame(x,334)).join(''):'')+(on?`<path d="M46 160H20V34H156M314 160H340V34H204" fill="none" stroke="${s.f==='Cu'?YE:'#ffffff90'}" stroke-width="4"/>`+bulb(180,32,s.f==='Cu'):'')+(s.a==='hit'?`<g transform="rotate(-24 250 40)"><rect x="206" y="12" width="62" height="32" rx="5" fill="#cfd9e3" stroke="#00000040"/><rect x="268" y="22" width="84" height="12" rx="5" fill="#b98a52"/></g>`:'')}}
};

// ---------- рисунки загадок: u вещество, t выбранная проверка, win отгадано ----------
const who={
gas(u,log,t,win){const m={H2:.5,N2:7,O2:8,CO2:11}[u],lab=win?sv(u):'?';
  if(t==='шар'){const y=by(u);return floor+balloon(180,y,62,'#9fb4c9')+txt(180,y+16,lab,{s:40,w:800})}
  return floor+`<path d="M150 96Q150 82 164 78V56H196V78Q210 82 210 96V214Q210 226 198 226H162Q150 226 150 214Z" fill="#9fb4c9" stroke="#e6f2fc" stroke-width="3"/><rect x="160" y="42" width="40" height="16" rx="4" fill="#5d7287"/>`+txt(180,168,lab,{s:40,w:800})+(t==='весы'?scalePic(null,0).replace(/>0 г</,`>${ru(m)} г<`):'')},
atom(u,log,t,win){const l=layers(Z(u)),a=log.includes('слои')||win,o=log.includes('внешние')||win;
  return a||o?atomPic(180,172,150,0,0,a?l.map((k,i)=>i===l.length-1?(o?k:0):win?k:0):[l.at(-1)],win?{sym:u}:{hide:1}):`<circle cx="180" cy="172" r="130" fill="#ffffff26"/>`+ball(180,172,40,'?','#fff')},
crystal(u,log,t,win){const c=win?Chem.info(u).col:'#8d97a3',heap=(x,y,w,h)=>`<path d="M${x-w} ${y}Q${x-w*.5} ${y-h*.8} ${x} ${y-h}Q${x+w*.5} ${y-h*.8} ${x+w} ${y}Z" fill="${c}" stroke="#00000033" stroke-width="1.5"/>`,q=(x,y)=>txt(x,y,win?sv(u):'?',{s:win?22:38,w:800,c:win?DK:'#fff'});
  if(t==='вода')return floor+`<path d="M96 120H264V296Q264 312 248 312H112Q96 312 96 296Z" fill="#cfe8f7"/><clipPath id="wcr"><path d="M96 120H264V296Q264 312 248 312H112Q96 312 96 296Z"/></clipPath><g clip-path="url(#wcr)">${u==='NaCl'?'':heap(180,314,80,56)}</g><path d="M84 66Q96 70 96 86V296Q96 312 112 312H248Q264 312 264 296V86Q264 70 276 66" fill="none" stroke="#e6f2fc" stroke-width="6" stroke-linecap="round"/>`+(u==='NaCl'?'':q(180,302));
  if(t==='нагрев')return floor+flame(180,322)+`<path d="M92 262H268" stroke="#d7e2ec" stroke-width="5"/>`+(u==='S'?`<path d="M104 232Q180 222 256 232Q262 258 236 259H124Q98 258 104 232Z" fill="${win?'#d9a51b':'#6f7a86'}"/>`:heap(180,258,84,76))+`<path d="M92 218Q94 260 124 260H236Q266 260 268 218" fill="none" stroke="#e6f2fc" stroke-width="5" stroke-linecap="round"/>`+(u==='S'?'':q(180,244));
  if(t==='ток')return floor+`<path d="M116 236H48V72H156M244 236H312V72H204" fill="none" stroke="${u==='Cu'?YE:'#ffffff90'}" stroke-width="5"/>`+bulb(180,72,u==='Cu')+`<rect x="116" y="196" width="128" height="80" rx="8" fill="${c}" stroke="#00000040" stroke-width="2"/>`+q(180,win?243:250);
  return floor+`<path d="M130 70H230V270Q230 320 180 320Q130 320 130 270Z" fill="#5d4630" stroke="#e6f2fc" stroke-width="4"/><rect x="138" y="46" width="84" height="28" rx="6" fill="#3d4a57"/>`+q(180,210)}};

// ---------- степени окисления ----------
const AL=['Na','K','Li','Ag'],AE=['Mg','Ca','Ba','Zn'];
function ox(f){const a=Chem.atoms(f),k=Object.keys(a),o={};if(k.length===1)return{[k[0]]:0};
  const ion=Chem.ION[f];
  for(const e of k)if(AL.includes(e))o[e]=1;else if(AE.includes(e))o[e]=2;else if(e==='Al')o[e]=3;else if(e==='O')o[e]=-2;else if(e==='H')o[e]=1;else if((e==='Fe'||e==='Cu')&&ion)o[e]=Chem.CAT[ion[0]][1];
  const un=k.filter(e=>!(e in o));if(un.length>1)return null;
  const sum=k.reduce((s,e)=>e in o?s+o[e]*a[e]:s,0);if(un.length)o[un[0]]=-sum/a[un[0]];else if(sum)return null;return o}
// кто отдал и кто взял: [элемент, было, стало, сколько электронов всего]
function redox(r){const L_={},out=[];for(const[,f]of r.l){const o=ox(f);if(!o)return null;for(const e in o)(L_[e]??=new Set()).add(o[e])}
  for(const[n,f]of r.p){const o=ox(f);if(!o)return null;for(const e in o)if(!L_[e].has(o[e])){if(L_[e].size>1)return null;const w=[...L_[e]][0];out.push([e,w,o[e],Math.abs(o[e]-w)*n*Chem.atoms(f)[e]])}}return out}
const sg=x=>x>0?'+'+x:x<0?'−'+-x:'0';
function redoxHTML(r){const q=r&&r.ok&&redox(r);if(!q)return'';return q.length?`<ul class="obs">${q.sort((a,b)=>(b[2]-b[1])-(a[2]-a[1])).map(([e,a,b])=>`<li><b>${e}: ${sg(a)} → ${sg(b)}.</b> ${b>a?'Отдаёт электроны, это восстановитель.':'Принимает электроны, это окислитель.'}</li>`).join('')}</ul>`:'<ul class="obs"><li>Степени окисления не изменились: электроны никто не отдавал.</li></ul>'}

return{...L,who,M,AR,EL,layers,outer,ox,redox,redoxHTML,EN,bond};
})();
