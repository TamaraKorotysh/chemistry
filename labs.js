/* Особые опыты внутри уроков. Данные урока лежат в course.js, химия в chem.js.
   Опыт: start(урок) → состояние; act(состояние, команда, урок) меняет его; ui(состояние, урок) → кнопки;
   msg(состояние, урок) → что видно; ok(состояние, условие, урок) → выполнен ли шаг; pic(состояние, урок) → SVG 360×340.
   Кнопки опыта несут команду в data-x.
   frac    доли элементов   sets наборы элементов, sub настоящие вещества каждого набора; условие f формула, p нужная доля первого элемента в %
   weigh   весы             sub вещества, by шаги в граммах; условие f, n моль
   gas     шары             sub газы; условие f, n моль
   stoich  без остатка      rx [a, b, масса a, масса b]; условие r номер реакции, m масса продукта
   atom    сборка атома     условие p, n (электронов столько же, сколько протонов)
   shells  слои             els элементы; условие f элемент
   table   таблица          условие z номер
   pairs   общие пары       els элементы; условие f элемент
   pull    кто тянет        els элементы; условие k: np неполярная, p полярная, i ионная
   ions    передача         pairs [металл, неметалл]; условие f формула
   build   молекула из атомов  atoms кнопки, goals f формула, mass показать массу   val  «руки» атомов: pairs; условие f
   bal     уравнение       eq список схем; условие r номер   hbal  весы с водородом: els; условие f элемент
   states  лёд, вода, пар  условие d что попробовать
   sol     соль в воде     условие p массовая доля в %, sat насыщенный, un снова ненасыщенный (после насыщенного)
   cur     ток в растворе  sub что проверить; условие f (any: сейчас в стакане)
   ionq    ионные уравнения rx пары веществ; условие r номер реакции
   corr    ржавчина        условие lv насколько заржавел, p защита, иначе: цел в воде без защиты
   crystal решётки          sub вещества; условие d список [вещество, действие]
   mol     сборка молекулы  s длина в начале, max самая длинная, bond порядки связи, grp группы, br веточки; условие f название
   orbs    электроны по ячейкам  els элементы; условие f      homo  ряд алканов: условие n атомов углерода
   cis     цис и транс     условие k                          elem  формула по долям: q [C %, H %, M]; условие r номер
   dist    перегонка нефти условие f фракция                  tit   титрование: v объёмы щёлочи; условие r номер колбы
   way     цепочка превращений  from начало, rs реактивы; условие f вещество    pept  аминокислоты: условие n или f
   11 класс:
   decay   распад ядер      условие f ядро распалось, n сколько периодов полураспада прошло у иода
   cfg     электроны после аргона  условие z номер        fly   шар с газом, плотность по воздуху: условие f
   geom    форма молекулы  условие f                      ebal  электронный баланс: rx ключи из R; условие r номер
   heat    тепло реакции   условие r номер                rate  скорость: m 'met' металл a и кислота b, иначе мел: max или min секунд
   eqm     равновесие      sys N аммиак, S оксид серы(VI); условие min, max доля в %, k катализатор включён
   conc    молярная концентрация  условие c               ph    шкала pH: условие p
   cell    батарейка       условие a и b металлы          melt  ток через соль: f расплав под током, dry ток через твёрдую
   fert    азот в удобрении  условие f и n кг азота */
const Labs=(()=>{
// ---------- числа ----------
const AR={H:1,C:12,N:14,O:16,Na:23,Mg:24,Al:27,Si:28,P:31,S:32,Cl:35.5,K:39,Ca:40,Fe:56,Cu:64,Zn:65,Ag:108,Ba:137};
const M=f=>Object.entries(Chem.atoms(f)).reduce((s,[e,n])=>s+AR[e]*n,0);
const VM=22.4,r2=x=>Math.round(x*100)/100,ru=x=>String(r2(x)).replace('.',','),near=(a,b)=>Math.abs(a-b)<1e-6;
const appr=x=>near(x,r2(x))?'= '+ru(x):'≈ '+ru(x);
const pl=(n,o)=>o[n%10===1&&n%100!==11?0:n%10>1&&n%10<5&&(n%100<10||n%100>20)?1:2];
const F=f=>f.replace(/([A-Za-z)\]])(\d+)/g,'$1<sub>$2</sub>');
const up=s=>s[0].toUpperCase()+s.slice(1);
const F_=f=>Pics.sub(f),ru4=x=>String(Math.round(x*1e5)/1e5).replace('.',',');
// первые 20 элементов: знак, имя, нейтроны в самом частом изотопе
const EL=[['H','водород',0],['He','гелий',2],['Li','литий',4],['Be','бериллий',5],['B','бор',6],['C','углерод',6],['N','азот',7],['O','кислород',8],['F','фтор',10],['Ne','неон',10],['Na','натрий',12],['Mg','магний',12],['Al','алюминий',14],['Si','кремний',14],['P','фосфор',16],['S','сера',16],['Cl','хлор',18],['Ar','аргон',22],['K','калий',20],['Ca','кальций',20]];
const Z=s=>EL.findIndex(e=>e[0]===s)+1,nm=s=>(EL[Z(s)-1]||[])[1]||Chem.info(s).name;
const METAL=['Li','Be','Na','Mg','Al','K','Ca'];
const layers=z=>{const o=[];for(const c of[2,8,8,2]){if(z<=0)break;o.push(Math.min(c,z));z-=c}return o};
const outer=s=>layers(Z(s)).at(-1);

// ---------- кирпичики кнопок и рисунков ----------
const b=(x,t,o={})=>`<button data-x="${x}" ${o.on!=null?`aria-pressed="${o.on}"`:''} ${o.off?'disabled':''} ${o.l?`aria-label="${o.l}"`:''}>${t}</button>`;
const pick=(label,items)=>`<div class="ctl pick" role="group" aria-label="${label}">${items}</div>`;
// группа кнопок с подписью сверху: видно, что выбирает каждая группа
const pk=(t,items)=>`<p class="note">${t}:</p>`+pick(t,items);
const step=(t,v,k,lo,hi,l)=>`<div class="stp"><span>${t}</span>${b(k+'-','−',{off:v<=lo,l:'Меньше: '+l})}<b>${v}</b>${b(k+'+','+',{off:v>=hi,l:'Больше: '+l})}</div>`;
const P=(...a)=>a.filter(Boolean).map(x=>`<p>${x}</p>`).join('');
const txt=(x,y,s,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-size="${o.s||18}" font-weight="${o.w||600}" fill="${Pics.ink(o.c)}">${s}</text>`;
const sv=f=>f.replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
const AM='#f0a000',RO='#e0356f',LN='#5d80ab',YE='#ffd447',PI='#ff5ba3',BL='#8fc8ff',DK='#10202f';
const EC={H:'#ffffff',O:'#ff6b5e',Fe:'#9aa6b2',C:'#5a6068',N:'#7aa8ff',S:YE,Cl:'#a9dc5b',Na:'#c9a6ff',K:'#e39bff',Mg:'#9fe3c2',Ca:'#b8e0a8',He:'#ffe9b0'};
const ball=(x,y,r,s,c,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#00000040" stroke-width="1.5"/><circle cx="${x-r*.32}" cy="${y-r*.36}" r="${r*.2}" fill="#ffffffa0"/>${s?txt(x,y+r*.36,s,{s:r*(s.length>2?.72:1),c:c==='#5a6068'?'#fff':DK,w:700}):''}${o}`;
const el=(x,y,c=YE,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#4a3300" stroke-width="1.2"/>`;
// атом: ядро из p протонов и n нейтронов, электроны по слоям
function atomPic(x,y,R,p,n,ls,o={}){
  let h='';const t=p+n,r=Math.min(R*.1,8.5),sp=r*1.02;
  ls.forEach((k,i)=>{const q=R*(.42+.58*(ls.length===1?.5:i/(ls.length-1)));
    const cap=o.caps?o.caps[i]:0;
    h+=`<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="#5d80ab90" stroke-width="1.6" ${cap?'stroke-dasharray="4 5"':''}/><g class="orb" style="transform-origin:${x}px ${y}px;animation-duration:${14+i*6}s">`;
    const m=cap||k;for(let j=0;j<m;j++){const a=j/m*Math.PI*2-Math.PI/2+i*.4,X=x+q*Math.cos(a),Y=y+q*Math.sin(a);h+=j<k?el(X,Y,i===ls.length-1&&!cap?PI:YE,6.5):`<circle cx="${X}" cy="${Y}" r="5" fill="#fff" stroke="#5d80ab" stroke-width="1.5"/>`}
    h+='</g>'});
  if(o.hide)h+=ball(x,y,R*.26,'?','#fff');
  else if(o.sym)h+=ball(x,y,R*.26,o.sym,EC[o.sym]||'#dfeaf5');
  else{let pp=p,nn=n;for(let i=0;i<t;i++){const a=i*2.39996,d=sp*Math.sqrt(i)*1.05,isP=nn<=0||pp>0&&pp/(pp+nn)>=p/t;if(isP)pp--;else nn--;h+=`<circle cx="${x+d*Math.cos(a)}" cy="${y+d*Math.sin(a)}" r="${r}" fill="${isP?'#ff4f7d':'#c7d3de'}" stroke="#00000055"/>`}}
  return h}

// ---------- весы ----------
function scalePic(f,m,top){
  const i=f?Chem.info(f):null,k=Math.cbrt(m/120),w=26+k*88,h=18+k*96;
  return`<ellipse cx="180" cy="318" rx="140" ry="9" fill="#5b3413" opacity=".22"/><path d="M66 250H294L310 312Q310 318 302 318H58Q50 318 50 312Z" fill="#e9f1f8"/><path d="M66 250H294L299 270H61Z" fill="#c9d8e6"/><rect x="104" y="276" width="152" height="36" rx="6" fill="${DK}"/>${txt(180,302,ru(m)+' г',{s:25,w:700,c:'#8dffb9'})}<rect x="168" y="236" width="24" height="16" fill="#9db1c4"/><rect x="64" y="226" width="232" height="11" rx="5.5" fill="#f7fbff" stroke="#9db1c4" stroke-width="1.5"/>`
  +(m>0?(i.st==='l'?`<path d="M122 ${222-h}V216Q122 224 132 224H228Q238 224 238 216V${222-h}Z" fill="#8fd0f5"/><path d="M118 84V214Q118 225 130 225H230Q242 225 242 214V84" fill="none" stroke="#5d80ab" stroke-width="5" stroke-linecap="round"/>`
    :`<path d="M${180-w} 226Q${180-w*.5} ${226-h*.75} 180 ${226-h}Q${180+w*.5} ${226-h*.75} ${180+w} 226Z" fill="${i.col}" stroke="#00000033" stroke-width="1.5"/><path d="M${180+w*.1} ${227-h*.97}Q${180+w*.5} ${226-h*.75} ${180+w} 226H${180+w*.35}Z" fill="#00000018"/>`):'')
  +(top?txt(180,42,top,{s:27,w:800}):'')}
const balloon=(x,y,r,c)=>`<g class="flo"><path d="M${x} ${y+r*1.08}Q${x+10} ${y+r*1.08+26} ${x} ${y+r*1.08+46}" fill="none" stroke="#5b6b80" stroke-width="2"/><path d="M${x} ${y+r}l-7 12h14Z" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="${r*.93}" ry="${r}" fill="${c}"/><ellipse cx="${x-r*.35}" cy="${y-r*.4}" rx="${r*.14}" ry="${r*.24}" fill="#ffffff90" transform="rotate(28 ${x-r*.35} ${y-r*.4})"/></g>`;
const GC={H2:'#ff7a6b',CO2:'#8b7bd8',O2:'#49b6ff',N2:'#6fcf97'};
const by=f=>M(f)<10?96:M(f)<29?146:M(f)<40?188:212; // высота шара: воздух весит 29 г/моль
const floor='<ellipse class="floor" cx="180" cy="330" rx="150" ry="7" fill="#5b3413" opacity=".22"/>';
const bulb=(x,y,on)=>(on?`<circle cx="${x}" cy="${y}" r="42" fill="#ffd44755"/>`:'')+`<circle cx="${x}" cy="${y}" r="24" fill="${on?'#ffe27a':'#ffffffa8'}" stroke="#5d80ab" stroke-width="3"/><path d="M${x-8} ${y+6}L${x-4} ${y-6}L${x} ${y+4}L${x+4} ${y-6}L${x+8} ${y+6}" fill="none" stroke="${on?'#d96b00':'#8ba0bb'}" stroke-width="2.5"/><rect x="${x-9}" y="${y+23}" width="18" height="14" rx="3" fill="#9db1c4"/>`;
const flame=(x,y)=>`<g class="flm" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y-46}C${x-22} ${y-26} ${x-20} ${y-8} ${x-12} ${y}H${x+12}C${x+20} ${y-8} ${x+22} ${y-26} ${x} ${y-46}Z" fill="#ff9d1f"/><path d="M${x} ${y-26}C${x-10} ${y-16} ${x-9} ${y-6} ${x-5} ${y}H${x+5}C${x+9} ${y-6} ${x+10} ${y-16} ${x} ${y-26}Z" fill="#fff1a8"/></g>`;

const OXN={H2O:'вода',H2O2:'пероксид водорода',FeO:'оксид железа(II)',Fe2O3:'оксид железа(III)',Fe3O4:'железная окалина'};
// названия для тренажёра долей: «водород и кислород», «атомов водорода», 0,111 и 11,1 %
const setNm=e=>e.map(x=>up(nm(x))).join(' и ').replace(/ и (.)/,(_,c)=>' и '+c.toLowerCase()),gen=w=>/а$/.test(w)?w.slice(0,-1)+'ы':/ий$/.test(w)?w.slice(0,-1)+'я':/ь$/.test(w)?w.slice(0,-1)+'и':w.replace(/о$/,'')+'а',pc=x=>ru(Math.round(x*1000)/10),w3=x=>{const r=Math.round(x*1000)/1000;return(near(x,r)?'= ':'≈ ')+String(r).replace('.',',')};
// какая пара элементов из списка нужна для формулы
const pairOf=(ps,f)=>{const k=Object.keys(Chem.atoms(f)).sort().join();return ps.findIndex(p=>[...p].sort().join()===k)};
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
  return(bonds?`<path d="${bonds}" stroke="#5d80ab" stroke-width="5"/>`:'')+h}

const L={
frac:{
 // только настоящие вещества: карточки из sub; каждый атом — грузик со своей Ar, полоска массы делится на части
 start:l=>({i:0,f:null,d:[]}),
 act(s,x,l){if(x[0]==='s'){s.i=+x[1];s.f=null}else s.f=x.slice(1);l.g.forEach((g,i)=>{if(this.ok(s,g,l))s.d[i]=1})},
 // первый несделанный шаг и нужный для него набор элементов
 now(s,l){const n=l.g.findIndex((g,i)=>!s.d[i]);if(n<0)return null;const g=l.g[n];return{n,g,set:l.sub.findIndex(q=>q.includes(g.f))}},
 ui:(s,l)=>'<p class="note">Из каких элементов вещество:</p>'+pick('Из каких элементов вещество',l.sets.map((e,i)=>b('s'+i,setNm(e),{on:i===s.i})).join(''))+'<p class="note">Выбери вещество:</p>'+pick('Вещество',l.sub[s.i].map(f=>b('f'+f,`${F(f)} — ${OXN[f]}`,{on:f===s.f})).join('')),
 calc(s,l){const e=l.sets[s.i],f=s.f;if(!f)return{e,f};const a=Chem.atoms(f),c=e.map(x=>a[x]),m=e.map((x,k)=>AR[x]*c[k]);return{e,c,m,t:m[0]+m[1],f}},
 tip(s,l){const{e,m,t,f}=this.calc(s,l),N=this.now(s,l);if(!N)return'Все шаги сделаны!';
  if(N.set!==s.i)return`${N.n?'Шаг '+N.n+' сделан. ':''}Теперь нажми кнопку «${setNm(l.sets[N.set])}».`;
  if(!f)return'Нажми на вещество внизу.';
  if(f===N.g.f)return'';
  if(N.g.p!=null)return`Здесь на ${nm(e[0])} приходится ${pc(m[0]/t)} % массы, а нужно ${N.g.p} %. Попробуй другое вещество.`;
  return`Это ${OXN[f]}. Нажми на ${OXN[N.g.f]==='вода'?'воду':OXN[N.g.f]} ${F(N.g.f)}.`},
 msg(s,l){const{e,c,m,t,f}=this.calc(s,l),T=this.tip(s,l),[h,g]=AR[e[0]]>AR[e[1]]?[e[0],e[1]]:[e[1],e[0]],k=AR[h]/AR[g];
  if(!f)return`<p><b>${T}</b></p>`+P('Увидишь, какая часть массы вещества приходится на каждый элемент.');
  return(T?`<p><b>${T}</b></p>`:'')+`<p class="eqs">${F(f)} — ${OXN[f]}</p>`+P(
   'Ar — относительная атомная масса: показывает, во сколько раз масса атома химического элемента больше 1/12 части массы атома углерода.<br>'+F(`Ar(${e[0]}) = ${ru(AR[e[0]])}, Ar(${e[1]}) = ${ru(AR[e[1]])}: атом ${gen(nm(h))} в ${ru(k)} ${Number.isInteger(k)?pl(k,['раз','раза','раз']):'раза'} тяжелее атома ${gen(nm(g))}.`),
   'Mr — относительная молекулярная масса: показывает, во сколько раз масса одной молекулы вещества больше 1/12 части массы атома углерода. Она равна сумме относительных атомных масс всех элементов с учётом числа их атомов.<br>'+F(`Mr(${f}) = ${e.map((x,i)=>(c[i]>1?c[i]+' · ':'')+`Ar(${x})`).join(' + ')} = ${e.map((x,i)=>(c[i]>1?c[i]+' · ':'')+ru(AR[x])).join(' + ')} = ${t}: сложили массы всех атомов.`),
   'w — массовая доля атомов химического элемента: показывает, какая часть относительной молекулярной массы вещества приходится на атомы данного элемента.<br>'+e.map((x,i)=>F(`w(${x}) = ${m[i]} / ${t} ${w3(m[i]/t)}, или ${pc(m[i]/t)} %`)+` — такая часть массы приходится на ${nm(x)}.`).join('<br>'))},
 ok(s,g,l){return s.f===g.f},
 pic(s,l){const{e,c,m,t,f}=this.calc(s,l),N=this.now(s,l),R={H:17,O:24,Fe:28};if(!f)return txt(180,160,'Выбери вещество',{s:24,c:DK,w:800})+txt(180,192,'и увидишь, как делится его масса',{s:16,c:DK});let h='';
  // атомы: слева первый элемент, справа второй
  e.forEach((x,i)=>{const n=c[i],cx=i?265:95;for(let j=0;j<n;j++){const col=n>1?j%2:.5,row=n>2?j>>1:.5,X=cx+(col-.5)*68,Y=72+(row-.5)*80;h+=ball(X,Y,R[x],x,EC[x])}
   h+=txt(cx,184,`${c[i]} · ${ru(AR[x])} = ${ru(m[i])}`,{s:17,c:DK,w:800})+txt(cx,205,`${nm(x)} ${pc(m[i]/t)} %`,{s:15,c:DK})});
  // полоска массы: по кусочку на каждый атом
  let x0=20;e.forEach((x,i)=>{for(let j=0;j<c[i];j++){const w=320*AR[x]/t;h+=`<rect x="${x0}" y="242" width="${w}" height="44" fill="${EC[x]}" stroke="${LN}" stroke-width="2"/>`+(w>44?txt(x0+w/2,270,x+' '+ru(AR[x]),{s:15,c:DK,w:700}):w>12?txt(x0+w/2,270,x,{s:13,c:DK,w:700}):'');x0+=w}});
  h+=txt(180,234,`масса всего вещества: Mr = ${ru(t)}; кусочек — один атом`,{s:13,c:DK});
  if(N&&N.set===s.i&&N.g.p!=null){const X=20+3.2*N.g.p;h+=`<path d="M${X} 236V296" stroke="${RO}" stroke-width="4" stroke-dasharray="6 4"/>`+txt(X,316,`нужно ${N.g.p} %`,{s:15,c:RO,w:800})}
  return h}},
weigh:{
 start:l=>({f:l.sub[0],m:0}),
 act(s,x,l){if(x[0]==='f'){s.f=x.slice(1);s.m=0}else if(x==='0')s.m=0;else s.m=Math.min(200,Math.max(0,s.m+ +x.slice(1)))},
 nm:f=>up(Chem.info(f).name),
 liq:f=>Chem.info(f).st==='l', // жидкость наливают, твёрдое насыпают
 ui(s,l){return pk('Вещество на весах',l.sub.map(f=>b('f'+f,`${this.nm(f)} ${F(f)}`,{on:f===s.f})).join(''))+pk('Добавить или убрать',l.by.map(d=>b('m'+d,(d>0?'+':'−')+ru(Math.abs(d))+'&nbsp;г',{off:d<0&&s.m<=0})).join('')+b('0','Убрать всё',{off:!s.m}))},
 tip(s,g){if(s.f!==g.f)return`Нажми «${this.nm(g.f)} ${F(g.f)}».`;const n=s.m/M(s.f);const L=this.liq(s.f);if(!s.m)return`${L?'Налей жидкость в стакан на весах':'Насыпь вещество на весы'} кнопками «+». Нужно ${ru(g.n)} моль.`;return`Здесь n ${appr(n)} моль, а нужно ${ru(g.n)} моль. ${n<g.n?(L?'Долей ещё.':'Насыпь ещё.'):(L?'Отлей немного.':'Убери немного.')}`},
 msg(s,l){const n=s.m/M(s.f),w=s.f==='H2O'?'молекул':s.f==='NaCl'?'пар ионов Na⁺ и Cl⁻':s.f==='CaCO3'?'частиц CaCO3':'атомов',q=l.g11?'n — количество вещества (химическое количество): физическая величина, равная отношению числа структурных единиц, составляющих его порцию, к постоянной Авогадро. Единица — моль.':'n — химическое количество вещества: физическая величина, пропорциональная числу частиц (атомов или молекул), содержащихся в данной порции вещества. Единица — моль.';
  return s.m?`<p class="eqs">m = ${ru(s.m)} г, n ${appr(n)} моль</p>`+P(q,'M — молярная масса: величина, равная отношению массы порции вещества к его химическому количеству.<br>'+F(`M(${s.f}) = ${ru(M(s.f))} г/моль, n = m / M = ${ru(s.m)} г / ${ru(M(s.f))} г/моль ${appr(n)} моль.`),`N<sub>A</sub> — постоянная Авогадро: отношение числа частиц в порции вещества к его химическому количеству, N<sub>A</sub> = 6,02 · 10²³ моль⁻¹. Число частиц N = n · N<sub>A</sub> ${appr(n*6.02)} · 10²³ ${F(w)}.`):P(`Весы пусты. ${this.liq(s.f)?'Наливай':'Насыпай'} ${F(s.f)} и смотри, какое химическое количество получится.`.replace('химическое количество',l.g11?'количество вещества':'химическое количество'))},
 ok:(s,g)=>s.f===g.f&&near(s.m/M(s.f),g.n),
 pic:s=>scalePic(s.f,s.m,s.m?'n '+appr(s.m/M(s.f))+' моль':'')},

gas:{
 start:l=>({f:l.sub[0],n:0}),
 act(s,x){if(x[0]==='f'){s.f=x.slice(1);s.n=0}else s.n=Math.min(2,Math.max(0,s.n+ +x.slice(1)))},
 nm:f=>f==='CO2'?'Углекислый газ':up(Chem.info(f).name),
 ui(s,l){return pk('Газ в шаре',l.sub.map(f=>b('f'+f,`${this.nm(f)} ${F(f)}`,{on:f===s.f})).join(''))+pk('Сколько газа',[-.25,.25].map(d=>b('n'+d,(d>0?'Добавить ':'Выпустить ')+ru(Math.abs(d))+'&nbsp;моль',{off:d<0?s.n<=0:s.n>=2})).join(''))},
 tip(s,g){if(s.f!==g.f)return`Нажми «${this.nm(g.f)} ${F(g.f)}».`;if(near(s.n,g.n))return'';return`В шаре ${ru(s.n)} моль, а нужно ${ru(g.n)} моль. Нажми «${s.n<g.n?'Добавить':'Выпустить'} 0,25 моль».`},
 msg:s=>s.n?`<p class="eqs">n = ${ru(s.n)} моль, V = n · V<sub>m</sub> = ${ru(s.n*VM)} дм³</p>`+P('V<sub>m</sub> — молярный объём газа: отношение объёма порции газа к его химическому количеству. При нормальных условиях (н. у.) он одинаков для всех газов: V<sub>m</sub> = 22,4 дм³/моль.',`Масса газа m = n · M = ${ru(s.n)} моль · ${M(s.f)} г/моль = ${ru(s.n*M(s.f))} г. Воздух такого же объёма имел бы массу около ${ru(s.n*29)} г, поэтому шар ${M(s.f)<29?'летит вверх':'опускается'}.`):P('Шар пуст. Добавь газ.'),
 ok:(s,g)=>s.f===g.f&&near(s.n,g.n),
 pic(s){const r=s.n?58*Math.cbrt(s.n):0,y=s.n?Math.max(r+12,by(s.f)):0;
  return floor+(s.n?balloon(180,y,r,GC[s.f])+txt(180,y+2,sv(s.f),{s:Math.max(18,r*.42),w:800})+txt(180,y+r*.42+4,'V = '+ru(s.n*VM)+' дм³',{s:Math.max(14,r*.26)}):'<path d="M164 322Q150 292 170 286Q176 284 180 296Q186 286 194 290Q206 300 194 322Z" fill="'+GC[s.f]+'"/>')+txt(350,320,'m = '+ru(s.n*M(s.f))+' г',{s:22,a:'end',w:800})}},

stoich:{
 start:l=>({i:0,m:l.rx[0].slice(2),go:false}),
 act(s,x,l){if(x[0]==='s'){s.i=+x[1];s.m=l.rx[s.i].slice(2);s.go=false}else if(x==='go')s.go=true;else if(x==='re')s.go=false;else{s.m[+x[0]]+=+x.slice(1);s.go=false}},
 calc(s,l){const[x,y]=l.rx[s.i],r=Chem.react(x,y,true),co=f=>r.l.find(q=>q[1]===f)[0],na=s.m[0]/M(x)/co(x),nb=s.m[1]/M(y)/co(y),k=Math.min(na,nb),[pk,pf]=r.p[0];
  return{r,x,y,pf,pm:k*pk*M(pf),la:s.m[0]-k*co(x)*M(x),lb:s.m[1]-k*co(y)*M(y)}},
 ui(s,l){const[x,y]=l.rx[s.i];return pk('Реакция',l.rx.map(([p,q],i)=>b('s'+i,F(p)+' + '+F(q),{on:i===s.i})).join(''))+'<p class="note">Массы исходных веществ:</p>'+[x,y].map((f,k)=>step(`${up(Chem.info(f).name)} ${F(f)}, m в граммах`,s.m[k],k,1,20,f).replace(`data-x="${k}-"`,`data-x="${k}-1"`).replace(`data-x="${k}+"`,`data-x="${k}+1"`)).join('')+pick('Опыт',b(s.go?'re':'go',s.go?'Собрать заново':'Провести реакцию'))},
 tip(s,g,l){const[x,y]=l.rx[g.r];if(s.i!==g.r)return`Нажми «${F(x)} + ${F(y)}».`;if(!s.go)return'Подбери массы кнопками «+» и «−» и нажми «Провести реакцию».';const c=this.calc(s,l),le=[[c.x,c.la],[c.y,c.lb]].filter(q=>q[1]>1e-6);
  if(le.length)return`В избытке осталось: ${Chem.info(le[0][0]).name} ${F(le[0][0])} массой ${near(le[0][1],r2(le[0][1]))?'':'примерно '}${ru(le[0][1])} г. Уменьши массу этого вещества и снова нажми «Провести реакцию».`;return g.m!=null&&!near(c.pm,g.m)?`Получилось ${F(c.pf)} массой ${ru(c.pm)} г, а нужно ${g.m} г. Измени обе массы в одно и то же число раз.`:''},
 // химическое количество каждого исходного вещества и отношение по уравнению
 nn(s,l){const c=this.calc(s,l),co=f=>c.r.l.find(q=>q[1]===f)[0],n=[c.x,c.y].map((f,k)=>F(`n(${f}) = ${s.m[k]} г / ${M(f)} г/моль ${w3(s.m[k]/M(f))} моль`)).join(', ');return`${n}. По уравнению n(${F(c.x)}) : n(${F(c.y)}) = ${co(c.x)} : ${co(c.y)}.`},
 msg(s,l){const c=this.calc(s,l),eq=`<p class="eqs">${c.r.l.map(([n,f])=>`<span>${n>1?n:''}${F(f)}</span>`).join(' + ')} = <span>${c.r.p[0][0]>1?c.r.p[0][0]:''}${F(c.pf)}</span></p>`;
  if(!s.go)return eq+P(`Взяли ${F(c.x)} массой ${s.m[0]} г и ${F(c.y)} массой ${s.m[1]} г, всего ${s.m[0]+s.m[1]} г.`,this.nn(s,l));
  const le=[[c.x,c.la],[c.y,c.lb]].filter(q=>q[1]>1e-6);
  return eq+P(this.nn(s,l),`Образовался ${F(c.pf)} массой ${near(c.pm,r2(c.pm))?'':'примерно '}${ru(c.pm)} г.`,le.length?`В избытке: ${le.map(q=>F(q[0])+' массой '+(near(q[1],r2(q[1]))?'':'примерно ')+ru(q[1])+' г').join(', ')}.`:`Остатка нет. Всего ${s.m[0]+s.m[1]} г, как и было.`)},
 ok(s,g,l){if(!s.go||s.i!==g.r)return false;const c=this.calc(s,l);return near(c.la,0)&&near(c.lb,0)&&(g.m==null||near(c.pm,g.m))},
 pic(s,l){const c=this.calc(s,l),col=f=>f==='H2'?'#ffffff':f==='O2'?'#7fd0ff':f==='H2O'?'#4fb3ee':Chem.info(f).col,
   it=s.go?[[c.pf,c.pm,'получилось'],...[[c.x,c.la],[c.y,c.lb]].filter(q=>q[1]>1e-6).map(q=>[...q,'избыток'])]:[[c.x,s.m[0],''],[c.y,s.m[1],'']];
  const W=it.length>1?110:150,g=it.length>1?180/1:0,x0=180-(it.length-1)*g/2;
  return floor+`<path d="M30 284H330" stroke="#e9f1f8" stroke-width="10" stroke-linecap="round"/>`+it.map(([f,m,t],i)=>{const x=x0+i*g,h=Math.max(5,m*(s.go?5.4:9.5));return`<rect x="${x-W/2}" y="${279-h}" width="${W}" height="${h}" rx="5" fill="${col(f)}" stroke="#ffffffb0" stroke-width="2"/>`+txt(x,279-h-12,'m = '+ru(m)+' г',{s:20,w:800})+txt(x,314,sv(f)+(t?', '+t:''),{s:18})}).join('')}},

atom:{
 start:()=>({p:1,n:0,e:1}),
 act(s,x){s[x[0]]+=x[1]==='+'?1:-1},
 ui:s=>'<p class="note">Частицы атома:</p>'+step('Протоны, заряд +',s.p,'p',1,20,'протоны')+step('Нейтроны, без заряда',s.n,'n',0,22,'нейтроны')+step('Электроны, заряд −',s.e,'e',0,20,'электроны'),
 tip(s,g){for(const[k,v,t]of[['p',g.p,'Протонов'],['n',g.n,'Нейтронов'],['e',g.p,'Электронов']])if(s[k]!==v)return`${t} ${s[k]}, а нужно ${v}. Нажми «${s[k]<v?'+':'−'}» в строке «${{p:'Протоны',n:'Нейтроны',e:'Электроны'}[k]}».`;return''},
 msg(s){const e=EL[s.p-1],q=s.p-s.e,t=s.e?layers(s.e).join(', '):'нет';return`<p class="eqs">${up(e[1])}-${s.p+s.n}, знак ${e[0]}, № ${s.p}</p>`+P(`Массовое число A — общее число протонов Z и нейтронов N в ядре: A = Z + N = ${s.p} + ${s.n} = ${s.p+s.n}.`,q?`Протонов и электронов не поровну, заряд ${Math.abs(q)>1?Math.abs(q):''}${q>0?'+':'−'}. Это ион.`:'Протонов и электронов поровну, атом электронейтрален.',`Электроны по энергетическим уровням: ${t}.`)},
 ok:(s,g)=>s.p===g.p&&s.n===g.n&&s.e===g.p,
 pic:s=>atomPic(180,172,150,s.p,s.n,layers(s.e))},

shells:{
 start:l=>({f:l.els[0],a:[0,0,0,0],no:''}),
 act(s,x){if(x[0]==='f'){s.f=x.slice(1);s.a=[0,0,0,0];s.no='';return}if(x==='0'){s.a=[0,0,0,0];s.no='';return}
  const i=+x[1],cap=[2,8,8,2],left=Z(s.f)-s.a.reduce((p,q)=>p+q);s.no='';
  if(!left)s.no='Все электроны уже на местах.';else if(s.a[i]>=cap[i])s.no=`На уровне ${i+1} мест больше нет.`;else if(s.a.slice(0,i).some((v,j)=>v<cap[j]))s.no='Рано: сначала заполняется уровень ближе к ядру.';
  else s.a[i]+=x[0]==='a'?Math.min(left,cap[i]-s.a[i]):1},
 ui(s,l){const need=layers(Z(s.f)).length;return pk('Элемент',l.els.map(f=>b('f'+f,`${up(nm(f))} ${f}`,{on:f===s.f})).join(''))+'<p class="note">Электроны на энергетических уровнях:</p>'+[0,1,2,3].slice(0,Math.min(4,need+1)).map(i=>`<div class="stp"><span>Уровень ${i+1}</span><b>${s.a[i]}</b>${b('+'+i,'+1',{l:'Уровень '+(i+1)+': добавить электрон'})}${b('a'+i,'Заполнить',{l:'Уровень '+(i+1)+': заполнить'})}</div>`).join('')+pick('Начать заново',b('0','Сначала'))},
 tip(s,g){if(s.f!==g.f)return`Нажми «${up(nm(g.f))} ${g.f}».`;const i=[0,1,2,3].find(i=>s.a[i]<[2,8,8,2][i]);return`Нажми «Заполнить» у уровня ${i+1}.`},
 msg(s){const t=s.a.reduce((p,q)=>p+q),z=Z(s.f);return`<p class="eqs">${up(nm(s.f))}: ${s.a.filter((v,i)=>v||!i).join(', ')}</p>`+P('Энергетический уровень (электронный слой) — совокупность электронов с близкими значениями энергий.',s.no||(t<z?`Осталось расселить ${z-t} ${pl(z-t,['электрон','электрона','электронов'])} из ${z}.`:`Все ${z} на местах. На внешнем уровне ${outer(s.f)} ${pl(outer(s.f),['электрон','электрона','электронов'])}.`))},
 ok:(s,g)=>s.f===g.f&&s.a.reduce((p,q)=>p+q)===Z(g.f),
 pic(s){const k=Math.max(1,s.a.filter(Boolean).length),full=s.a.reduce((p,q)=>p+q)===Z(s.f),n=full?k:Math.min(4,s.a[k-1]>=[2,8,8,2][k-1]?k+1:k);return atomPic(180,172,150,0,0,s.a.slice(0,n),{sym:s.f,caps:full?null:[2,8,8,2]})}},

table:{
 start:()=>({z:1}),
 act(s,x){s.z=+x},
 ui(s){const c=z=>z===2?8:layers(z).at(-1),h=[];EL.forEach((e,i)=>{const z=i+1;h.push(`<button data-x="${z}" class="${METAL.includes(e[0])?'mt':''}" aria-pressed="${z===s.z}" aria-label="${z}, ${e[1]}" style="grid-area:${layers(z).length+1}/${c(z)+1}"><small>${z}</small>${e[0]}</button>`)});
  return`<div class="ptab" role="group" aria-label="Первые 20 элементов">${['I','II','III','IV','V','VI','VII','VIII'].map((g,i)=>`<span style="grid-area:1/${i+2}">${g}А</span>`).join('')}${[1,2,3,4].map(i=>`<span style="grid-area:${i+1}/1">${i}</span>`).join('')}${h.join('')}</div><p class="note">Жёлтым отмечены металлы. Слева номер периода, сверху группа.</p>`},
 msg(s,d){const e=EL[s.z-1],l=layers(s.z);if(d?.easy)return`<p class="eqs">${e[0]}, ${e[1]}</p>`+P(`Номер в таблице: ${s.z}. ${METAL.includes(e[0])?'Это металл.':'Это неметалл.'}`);return`<p class="eqs">${e[0]}, ${e[1]}, № ${s.z}</p>`+P(`${l.length} ${pl(l.length,['слой','слоя','слоёв'])}, на внешнем ${l.at(-1)} ${pl(l.at(-1),['электрон','электрона','электронов'])}. Всего: ${l.join(', ')}.`)},
 ok:(s,g)=>s.z===g.z,
 tip(s,g){if(!s._n)return'Нажми на клетку в таблице.';const e=EL[s.z-1];return`Это ${e[1]} ${e[0]}. Попробуй другую клетку.`},
 d3:(s,d)=>d?.easy&&`el:${EL[s.z-1][0]}:${up(EL[s.z-1][1])}`,
 pic:(s,d)=>d?.easy?Pics.ball(180,150,EL[s.z-1][0],4)+Pics.T(180,306,up(EL[s.z-1][1]),{s:30,w:900}):atomPic(180,172,150,0,0,layers(s.z),{sym:EL[s.z-1][0]})},

pairs:{
 start:l=>({f:l.els[0],k:0,no:0}),
 need:f=>(f==='H'||f==='He'?2:8)-outer(f),
 act(s,x){if(x[0]==='f'){s.f=x.slice(1);s.k=0;s.no=0}else if(x==='-'){s.k--;s.no=0}else if(s.k<this.need(s.f))s.k++;else s.no=1},
 ui:(s,l)=>pk('Какие два атома',l.els.map(f=>b('f'+f,`${f} и ${f}`,{on:f===s.f,l:`Два атома: ${nm(f)}`})).join(''))+pk('Общие электронные пары',b('+','Создать общую пару')+b('-','Разорвать пару',{off:!s.k})),
 tip(s,g){if(s.f!==g.f)return`Нажми «${g.f} и ${g.f}».`;return'Нажми «Создать общую пару».'},
 msg(s){const n=this.need(s.f),full=s.f==='H'||s.f==='He'?2:8,v=outer(s.f)+s.k;
  if(s.no)return P(s.f==='He'?'Не выходит: у гелия внешний уровень уже завершён, свободных мест нет.':'Больше не нужно: внешние уровни у обоих атомов уже завершены.');
  return(n&&s.k===n?`<p class="eqs">${F(s.f+'2')}</p>`:'')+P('Ковалентная связь — химическая связь, возникающая за счёт образования между атомами общих электронных пар.',`У каждого атома на внешнем уровне ${v} из ${full}.`+(s.k?` Общих пар: ${s.k}.`:''),n&&s.k===n?`Внешние уровни завершены, молекула готова. ${['','Одна пара — одинарная связь.','Две пары — двойная связь.','Три пары — тройная связь.'][n]}`:s.f==='He'?'':`Не хватает: ${full-v}.`)},
 ok(s,g){const n=this.need(g.f);return s.f===g.f&&(n?s.k===n:!!s.no)},
 pic(s){const R=80,d=s.k?54:89,y=170,o=outer(s.f);let h='';
  for(const q of[-1,1]){const x=180+q*d;h+=`<circle cx="${x}" cy="${y}" r="${R}" fill="${q<0?'#ffffffa8':'#ffffffa8'}" stroke="#5d80abb0" stroke-width="2"/>`;
   const own=o-s.k,un=this.need(s.f)-s.k;// одиночные смотрят на соседа, остальные парами снаружи
   const a0=q<0?Math.PI:0,prs=(own-un)/2;for(let i=0;i<prs;i++){const a=a0+(i-(prs-1)/2)*1.15;for(const t of[-.09,.09])h+=el(x+R*Math.cos(a+t),y+R*Math.sin(a+t),YE,7)}
   for(let i=0;i<un;i++){const a=Math.PI-a0+(i-(un-1)/2)*.55;h+=el(x+R*Math.cos(a),y+R*Math.sin(a),YE,7)}
   h+=ball(180+q*(d+14),y,26,s.f,EC[s.f])}
  for(let i=0;i<s.k;i++){const yy=y+(i-(s.k-1)/2)*30;h+=el(172,yy,PI,8)+el(188,yy,PI,8)}
  return h+(s.k?txt(180,308,`Общих пар: ${s.k}`,{s:20}):'')}},

pull:{
 start:()=>({a:'H',b:null}),
 act(s,x){s[x[0]]=x.slice(1)},
 BT:{np:'ковалентная неполярная связь',p:'ковалентная полярная связь',i:'ионная связь',m:'металлическая связь'},
 ui:(s,l)=>[['a','Первый атом'],['b','Второй атом']].map(([k,t])=>`<h3>${t}</h3>`+pick(t,l.els.map(f=>b(k+f,f,{on:s[k]===f,l:nm(f)})).join(''))).join(''),
 tip(s,g){if(!s.b)return'Выбери второй атом внизу.';const t=bond(s.a,s.b);return`Здесь ${this.BT[t]}, а нужна ${this.BT[g.k]}. Выбери другую пару атомов.`},
 msg(s){const D='ЭО — электроотрицательность: условная величина, характеризующая способность атомов химического элемента притягивать к себе общие электронные пары.';if(!s.b)return P('Выбери второй атом. Можно взять такой же, как первый.',D);const{a,b}=s,t=bond(a,b),w=EN[a]>EN[b]?a:b,o=w===a?b:a,f=PAIR[[a,b].sort().join('|')];
  return`<p class="eqs">ЭО(${a}) = ${ru(EN[a])}, ЭО(${b}) = ${ru(EN[b])}</p>`+P(D,{np:'Силы равны, пара стоит посередине. Связь ковалентная неполярная.',p:`Сильнее тянет ${nm(w)}, пара смещена к нему. Связь ковалентная полярная.`,i:`${up(nm(w))} забирает электрон почти полностью. Связь ионная: ${o} заряжен +, ${w} заряжен −.`,m:'Оба металла слабо держат электроны и отдают их в общее облако. Это металлическая связь.'}[t],f?`Пример вещества: ${F(f)}.`:'')},
 ok:(s,g)=>!!s.b&&bond(s.a,s.b)===g.k,
 pic(s){const{a,b}=s,y=170;if(!b)return ball(90,y,46,a,EC[a])+`<circle cx="270" cy="${y}" r="46" fill="none" stroke="#5d80ab" stroke-width="2.5" stroke-dasharray="6 7"/>`+txt(90,y+82,'ЭО '+ru(EN[a]),{s:22});
  const t=bond(a,b),d=EN[b]-EN[a],x=t==='i'?(d>0?212:148):180+Math.max(-1,Math.min(1,d))*(Math.abs(d)<.3?40:26)*(d?1:0);
  let h=`<path d="M136 ${y}H224" stroke="#5d80ab90" stroke-width="5" ${t==='i'?'stroke-dasharray="3 9"':''}/>`+ball(90,y,46,a,EC[a])+ball(270,y,46,b,EC[b]);
  if(t==='m')for(let i=0;i<8;i++)h+=el(60+i*34,y+(i%2?72:-66),YE,7);else h+=el(x-9,y,PI,9)+el(x+9,y,PI,9);
  const sg=t==='i'?['+','−']:t==='p'?['δ+','δ−']:null;if(sg)h+=txt(90,y-60,d>0?sg[0]:sg[1],{s:28,w:800})+txt(270,y-60,d>0?sg[1]:sg[0],{s:28,w:800});
  return h+(t==='m'?'':txt(90,y+82,'ЭО '+ru(EN[a]),{s:22})+txt(270,y+82,'ЭО '+ru(EN[b]),{s:22}))+txt(180,310,'ЭО — электроотрицательность',{s:16,w:500})}},

ions:{
 start:l=>({i:0,a:1,c:1,k:0,no:''}),
 lim(s,l){const[m,x]=l.pairs[s.i];return[s.a*outer(m),s.c*(8-outer(x))]},
 act(s,x,l){s.no='';if(x[0]==='s')Object.assign(s,{i:+x[1],a:1,c:1,k:0});else if(x==='go'){const[d,t]=this.lim(s,l);if(s.k<Math.min(d,t))s.k++;else s.no=d>t?'Электрон остался, но взять его некому. Добавь атом неметалла.':d<t?'Места ещё есть, но отдавать больше нечего. Добавь атом металла.':'Все электроны уже переданы.'}else{s[x[0]]+=x[1]==='+'?1:-1;s.k=0}},
 fin(s,l){const[d,t]=this.lim(s,l);return d===t&&s.k===d},
 f(s,l){const g=s.a===s.c?s.a:1;return fm(l.pairs[s.i],[s.a/g,s.c/g])},
 ui(s,l){const[m,x]=l.pairs[s.i];return pk('Пара элементов',l.pairs.map((p,i)=>b('s'+i,p.join(' и '),{on:i===s.i})).join(''))+'<p class="note">Сколько атомов:</p>'+step(`${up(nm(m))} ${m}`,s.a,'a',1,2,nm(m))+step(`${up(nm(x))} ${x}`,s.c,'c',1,2,nm(x))+pick('Опыт',b('go','Передать электрон'))},
 tip(s,g,l){const i=pairOf(l.pairs,g.f);if(i!==s.i)return`Нажми «${l.pairs[i].join(' и ')}».`;const[m,x]=l.pairs[s.i],[d,t]=this.lim(s,l);
  return d>t?`Атомы ${gen(nm(m))} отдают ${d} ${pl(d,['электрон','электрона','электронов'])}, а принять могут только ${t}. Добавь атом ${gen(nm(x))}.`:d<t?`Атомы ${gen(nm(x))} могут принять ${t}, а отдать могут только ${d}. Добавь атом ${gen(nm(m))}.`:'Нажми «Передать электрон», пока все электроны не перейдут.'},
 msg(s,l){const[m,x]=l.pairs[s.i],[d,t]=this.lim(s,l);if(this.fin(s,l))return`<p class="eqs">${F(this.f(s,l))}</p>`+P(`Готово. ${m} получил заряд ${outer(m)>1?outer(m):''}+ и стал катионом, ${x} получил заряд ${8-outer(x)>1?8-outer(x):''}− и стал анионом. Плюсы и минусы сошлись.`,'Ионы — заряженные частицы, которые образуются из атомов в результате отдачи или присоединения электронов. Ионная связь — химическая связь, осуществляемая за счёт электростатического взаимодействия противоположно заряженных ионов.');
  return P(s.no||`Отдать нужно ${d}, принять могут ${t}. Передано: ${s.k}.`)},
 ok(s,g,l){return this.fin(s,l)&&this.f(s,l)===g.f},
 pic(s,l){const[m,x]=l.pairs[s.i],vm=outer(m),vx=outer(x);let h='';const R=58,ys=n=>n===1?[170]:[90,250];
  const sup=(n,q)=>(n>1?n:'')+q,one=(X,Y,f,old,nw,ch)=>{h+=`<circle cx="${X}" cy="${Y}" r="${R}" fill="#ffffffa8" stroke="#5d80abb0" stroke-width="2"/>`;const t=old+nw;for(let i=0;i<t;i++){const a=(X<180?0:Math.PI)+i/Math.max(t,1)*Math.PI*2+(t>1?.39:0);h+=el(X+R*Math.cos(a),Y+R*Math.sin(a),i<nw?PI:YE,7)}h+=ball(X,Y,25,f,EC[f])+(ch?`<rect x="${X+(X<180?-78:40)}" y="${Y-72}" width="38" height="28" rx="8" fill="#fff"/>`+txt(X+(X<180?-59:59),Y-51,ch,{s:20,c:DK,w:800}):'')};
  let k=s.k;ys(s.a).forEach(Y=>{const g=Math.min(vm,k);k-=g;one(92,Y,m,vm-g,0,g?sup(g,'+'):'')});k=s.k;
  ys(s.c).forEach(Y=>{const g=Math.min(8-vx,k);k-=g;one(268,Y,x,vx,g,g?sup(g,'−'):'')});
  return h+`<path d="M162 170H196M188 161L198 170L188 179" stroke="#e0356f" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}},

build:{
 // только настоящие вещества: карточки из sub, у каждой молекулы видно, из каких атомов она состоит
 start:l=>({f:null}),
 act(s,x){s.f=x.slice(1)},
 ui:(s,l)=>pk('Выбери вещество',l.sub.map(f=>b('f'+f,F(f),{on:f===s.f,l:f})).join('')),
 at:f=>Object.entries(Chem.atoms(f)).map(([e,k])=>`${k} ${pl(k,['атом','атома','атомов'])} ${gen(nm(e))} ${e}`).join(' и '),
 tip(s,g,l){if(!s.f)return'Нажми на вещество внизу.';if(l.g.some((q,i)=>s._d[i]&&q.f===s.f))return`Теперь нажми на ${F(g.f)}.`;return`Это ${Pics.NM[s.f]} ${F(s.f)}, а нужно ${F(g.f)}. Нажми на другое вещество.`},
 msg(s,l){const f=s.f;if(!f)return P(l.mass?'Увидишь, из каких атомов состоит молекула и чему равна её относительная молекулярная масса.':'Увидишь, из каких атомов состоит молекула.');
  const a=Object.entries(Chem.atoms(f)),t=a.reduce((q,[e,k])=>q+AR[e]*k,0);
  return`<p class="eqs">${F(f)} — ${Pics.NM[f]}</p>`+P(`В молекуле ${this.at(f)}.`+(a.some(([,k])=>k>1)?' Маленькая цифра справа внизу — индекс: она показывает, сколько таких атомов в молекуле.':''),
   l.mass&&'Ar — относительная атомная масса: показывает, во сколько раз масса атома данного химического элемента больше 1/12 части массы атома углерода.<br>'+a.map(([e])=>`Ar(${e}) = ${AR[e]}`).join(', ')+'.',
   l.mass&&'Mr — относительная молекулярная масса: показывает, во сколько раз масса одной молекулы вещества больше 1/12 части массы атома углерода. Она равна сумме относительных атомных масс всех химических элементов с учётом числа их атомов в молекуле.<br>'+F(`Mr(${f}) = ${a.map(([e,k])=>(k>1?k+' · ':'')+`Ar(${e})`).join(' + ')} = ${a.map(([e,k])=>(k>1?k+' · ':'')+AR[e]).join(' + ')} = ${t}`)+'.')},
 ok(s,g){return s.f===g.f},
 d3(s,l){return s.f?(l.mass?'mrf:':'mols:')+s.f:''},
 pic(s,l){const f=s.f;if(!f)return Pics.T(180,160,'Выбери вещество',{s:24,w:800})+Pics.T(180,192,'и увидишь его молекулу',{s:16});const a=Object.entries(Chem.atoms(f));
  return Pics.mol(f,180,150,2.1)+Pics.T(180,280,Pics.sub(f)+' — '+Pics.NM[f],{s:26,w:900})+Pics.T(180,314,l.mass?'Mr = '+a.reduce((q,[e,k])=>q+AR[e]*k,0):a.map(([e,k])=>`${e}: ${k}`).join(', '),{s:20})}},

val:{
 V:{H:1,O:2,Mg:2,Al:3,C:4,Na:1,N:3},R:['','I','II','III','IV'],
 start:()=>({i:0,a:1,c:1}),
 act(s,x){if(x[0]==='s')Object.assign(s,{i:+x[1],a:1,c:1});else s[x[0]]+=x[1]==='+'?1:-1},
 h(s,l){const[p,q]=l.pairs[s.i];return[s.a*this.V[p],s.c*this.V[q]]},
 // во сколько раз можно уменьшить числа атомов: формулу пишут с наименьшими числами
 k(s){let a=s.a,c=s.c;while(c){[a,c]=[c,a%c]}return a},
 f(s,l){return fm(l.pairs[s.i],[s.a,s.c])},
 pn:p=>p.map(nm).map((x,k)=>k?x:up(x)).join(' и '),
 ui(s,l){return pk('Какие атомы соединить',l.pairs.map((p,i)=>b('s'+i,this.pn(p),{on:i===s.i})).join(''))+'<p class="note">Сколько атомов взять:</p>'+l.pairs[s.i].map((e,k)=>step(`${up(nm(e))} ${e}, валентность ${this.R[this.V[e]]}`,k?s.c:s.a,k?'c':'a',1,4,nm(e))).join('')},
 tip(s,g,l){const i=pairOf(l.pairs,g.f);if(i!==s.i)return`Нажми «${this.pn(l.pairs[i])}».`;
  const[x,y]=this.h(s,l),[p,q]=l.pairs[s.i],k=this.k(s);if(x===y)return k>1?`Руки заняты, но числа атомов можно уменьшить в ${k} ${pl(k,['раз','раза','раз'])}. Формулу пишут с наименьшими числами.`:'';
  return x<y?`У ${gen(nm(q))} остались свободные руки. Добавь атом ${gen(nm(p))} или убери атом ${gen(nm(q))}.`:`У ${gen(nm(p))} остались свободные руки. Добавь атом ${gen(nm(q))} или убери атом ${gen(nm(p))}.`},
 msg(s,l){const[x,y]=this.h(s,l),[p,q]=l.pairs[s.i],R=this.R,V=this.V,k=this.k(s);
  return(x===y&&k===1?`<p class="eqs">${F(this.f(s,l))}</p>`:'')+P('Валентность — мера способности атомов данного химического элемента соединяться с другими атомами. Её пишут римской цифрой. Простыми словами: сколько «рук» у атома.',
   `Общее число единиц валентности одного элемента равно общему числу единиц валентности другого:<br>${p}: ${R[V[p]]} · ${s.a} = ${x}, ${q}: ${R[V[q]]} · ${s.c} = ${y}.`+(x===y?k>1?' Поровну, но числа атомов можно уменьшить.':' Поровну: все руки заняты.':` Не поровну: ${x}`+(x<y?' меньше ':' больше ')+`${y}.`))},
 ok(s,g,l){const[x,y]=this.h(s,l);return x===y&&this.f(s,l)===g.f},
 d3:(s,l)=>`val:${l.pairs[s.i].join(':')}:${s.a}:${s.c}`,
 pic(s,l){const[p,q]=l.pairs[s.i],[x,y]=this.h(s,l),R=this.R,col=(e,n,X)=>Array.from({length:n},(_,i)=>{const k=n>3?.62:n>2?.78:n>1?.95:1.3,Y=24+236*(i+.5)/n;return`<g transform="translate(${X} ${Y}) scale(${k})">${Pics.at(e,0,0,this.V[e])}</g>`}).join('');
  return col(p,s.a,94)+col(q,s.c,266)+`<rect x="156" y="118" width="48" height="48" rx="24" fill="${x===y?'#7be08f':'#ffffffc0'}"/>`+Pics.T(180,151,x===y?'=':'≠',{s:30,w:900,c:x===y?'#12203c':''})+Pics.T(94,300,`${R[this.V[p]]} · ${s.a} = ${x}`,{s:21})+Pics.T(266,300,`${R[this.V[q]]} · ${s.c} = ${y}`,{s:21})+Pics.T(180,330,'единиц валентности',{s:15,w:600})}},

bal:{
 start:l=>({i:0,k:Array(l.eq[0].split(/[+=]/).length).fill(1)}),
 q:(s,l)=>{const[a,c]=l.eq[s.i].split('=').map(x=>x.split('+'));return{l:a,r:c,all:[...a,...c]}},
 act(s,x,l){if(x[0]==='s'){s.i=+x[1];s.k=Array(l.eq[s.i].split(/[+=]/).length).fill(1)}else s.k[+x[0]]+=x[1]==='+'?1:-1},
 cnt(s,l){const q=this.q(s,l),o={};q.all.forEach((f,i)=>{for(const[e,n]of Object.entries(Chem.atoms(f)))(o[e]??=[0,0])[i<q.l.length?0:1]+=n*s.k[i]});return o},
 eq(s,l){const q=this.q(s,l),w=(f,i)=>(s.k[i]>1?s.k[i]:'')+f;return q.l.map((f,i)=>w(f,i)).join('+')+'='+q.r.map((f,i)=>w(f,i+q.l.length)).join('+')},
 ui(s,l){const q=this.q(s,l);return(l.eq.length>1?pk('Уравнение',l.eq.map((e,i)=>b('s'+i,`${i+1}`,{on:i===s.i,l:'Уравнение '+(i+1)})).join('')):'')+'<p class="note">Коэффициенты:</p>'+q.all.map((f,i)=>step(`Перед ${F(f)}`,s.k[i],i,1,4,'коэффициент перед '+f)).join('')},
 // наименьшие коэффициенты: общий делитель больше 1 — можно уменьшить
 dv(s){let a=0;for(let x of s.k){let b_=a;while(x){[b_,x]=[x,b_%x]}a=b_}return a},
 tip(s,g,l){if(s.i!==g.r)return`Нажми «${g.r+1}» под словом «Уравнение».`;const o=Object.entries(this.cnt(s,l)).find(([,[x,y]])=>x!==y);
  if(o){const[a,[x,y]]=o;return`Атомов ${gen(nm(a))} ${a}: слева ${x}, справа ${y}. Увеличь коэффициент там, где их меньше.`}return this.dv(s)>1?'Атомов поровну, но все коэффициенты можно уменьшить. Их пишут наименьшими.':''},
 msg(s,l){const c=this.cnt(s,l),e=this.eq(s,l).split('='),ok=this.bal(s,l)&&this.dv(s)===1,eq=!l.arr&&ok;
  return`<p class="eqs">${e.map(x=>F(x.replace(/\+/g,' + '))).join(eq?' = ':' → ')}</p>`+P(Object.entries(c).map(([a,[x,y]])=>`${up(nm(a))} ${a}: слева ${x}, справа ${y}${x===y?' ✓':''}`).join('<br>'),
   'Коэффициент — число перед формулой: показывает число частиц (молекул или атомов). Коэффициент «1» не пишут.',
   l.arr?(ok?'Атомов поровну. Уравнение готово.':''):ok?'Атомов каждого элемента слева и справа поровну. Стрелку заменили знаком «=»: схема стала уравнением реакции.':'Пока атомов не поровну, это схема реакции: в ней стрелка «→».')},
 bal(s,l){return Object.values(this.cnt(s,l)).every(([x,y])=>x===y)},
 ok(s,g,l){return s.i===g.r&&this.bal(s,l)&&this.dv(s)===1},
 d3(s,l){return'rx:'+this.eq(s,l)},
 pic(s,l){return Pics.draw('rx:'+this.eq(s,l))}},

hbal:{
 start:l=>({f:l.els[0],n:0}),
 act(s,x){if(x[0]==='f'){s.f=x.slice(1);s.n=0}else s.n=Math.max(0,s.n+ +x)},
 ui:(s,l)=>pk('Что положить на левую чашу',l.els.map(f=>b('f'+f,`Атом: ${nm(f)} ${f}`,{on:f===s.f})).join(''))+pk('Атомы водорода на правую чашу',[-1,1,4].map(d=>b(d,(d>0?'+':'−')+Math.abs(d)+'&nbsp;H',{off:d<0?!s.n:s.n>=20,l:(d>0?'Добавить ':'Убрать ')+Math.abs(d)+' '+pl(Math.abs(d),['атом','атома','атомов'])+' водорода'})).join('')),
 tip(s,g){const m=AR[g.f];if(s.f!==g.f)return`Нажми «Атом: ${nm(g.f)} ${g.f}».`;return s.n<m?`Атом ${gen(nm(g.f))} тяжелее. Добавь атомы водорода: «+1&nbsp;H» или «+4&nbsp;H».`:`Водорода слишком много. Убери лишние: «−1&nbsp;H».`},
 msg(s){const m=AR[s.f],k=pl(s.n,['атом','атома','атомов']);return s.n===m?`<p class="eqs">Ar(${s.f}) = ${m}</p>`+P('Ar — относительная атомная масса: показывает, во сколько раз масса атома данного химического элемента больше 1/12 части массы атома углерода.',`Атом водорода весит почти столько же, сколько 1/12 часть атома углерода, поэтому Ar(H) = 1. Весы замерли: один атом ${gen(nm(s.f))} весит как ${m} ${pl(m,['атом','атома','атомов'])} водорода.`)
  :P(`На правой чаше ${s.n} ${k} водорода.`+(s.n<m?` Атом ${gen(nm(s.f))} всё ещё тяжелее.`:' Это уже больше, чем весит атом '+gen(nm(s.f))+'.'))},
 ok:(s,g)=>s.f===g.f&&s.n===AR[g.f],
 d3:s=>`hbal:${s.f}:${s.n}:${AR[s.f]}`,
 pic(s){const d=Math.max(-1,Math.min(1,(s.n-AR[s.f])/AR[s.f]))*34,pan=(x,y)=>`<path d="M${x} ${y-92}L${x-52} ${y}M${x} ${y-92}L${x+52} ${y}" stroke="#5d80ab" stroke-width="2.5"/><path d="M${x-58} ${y}H${x+58}Q${x+48} ${y+28} ${x} ${y+28}Q${x-48} ${y+28} ${x-58} ${y}Z" fill="#b9cbe0"/>`,yl=198-d,yr=198+d;
  return`<path d="M180 92V300M122 304H238" stroke="#5d80ab" stroke-width="9" stroke-linecap="round"/><path d="M84 ${yl-92}L276 ${yr-92}" stroke="#5d80ab" stroke-width="8" stroke-linecap="round"/><circle cx="180" cy="106" r="12" fill="#ffd447"/>`+pan(84,yl)+pan(276,yr)+Pics.ball(84,yl-29,s.f,1.15)+Array.from({length:s.n},(_,i)=>Pics.ball(240+(i%7)*12,yr-8-Math.floor(i/7)*14,'H',.42,0)).join('')+Pics.T(84,44,`1 атом ${s.f}`,{s:20})+Pics.T(276,44,`атомов H: ${s.n}`,{s:20})+(s.n===AR[s.f]?Pics.T(180,334,`Ar(${s.f}) = ${AR[s.f]}`,{s:22,w:900}):'')}},

states:{
 start:()=>({a:'вода',seen:[]}),
 A:{'лёд':['Заморозить','Молекулы встали ровными рядами и только дрожат на месте. Это лёд, тот же H2O.'],'вода':['Оставить в комнате','Молекулы рядом, но скользят друг мимо друга. Вода течёт.'],'пар':['Вскипятить','Молекулы разлетелись далеко друг от друга. Это пар, и его не видно.']},
 act(s,x){s.a=x;if(!s.seen.includes(x))s.seen.push(x)},
 ui(s){return pk('Что сделать с водой',Object.entries(this.A).map(([k,[t]])=>b(k,t,{on:s.a===k&&s.seen.length>0})).join(''))},
 tip(s,g){const x=g.d.find(x=>!s.seen.includes(x));return x?`Нажми «${this.A[x][0]}».`:''},
 msg(s){return P(s.seen.length?F(this.A[s.a][1]):'Перед тобой вода. Попробуй её заморозить и вскипятить.')},
 ok:(s,g)=>g.d.every(x=>s.seen.includes(x)),
 d3:s=>'st1:'+s.a,
 pic(s){const R=i=>{const x=Math.sin(i*91.7)*9999;return x-Math.floor(x)},n=s.a==='пар'?7:s.a==='лёд'?20:18,p=i=>s.a==='лёд'?[80+(i%5)*50,122+Math.floor(i/5)*48]:s.a==='вода'?[78+(i%6)*41+(R(i)-.5)*12,186+Math.floor(i/6)*44+(R(i+7)-.5)*14]:[76+R(i+3)*208,66+((i*.37)%1)*220];
  return`<rect x="42" y="30" width="276" height="276" rx="24" fill="#ffffffa8" stroke="#5d80ab" stroke-width="4"/>`+Array.from({length:n},(_,i)=>`<g class="${s.a==='лёд'?'':'flo'}" style="animation-delay:${-i*.4}s">${Pics.mol('H2O',...p(i),.66,0)}</g>`).join('')+(s.a==='пар'?[110,180,250].map(x=>flame(x,336)).join(''):'')}},

sol:{
 K:.36, // соль NaCl: 36 г на 100 г воды при 20 °C
 start:l=>({s:0,w:100,sat:0}),
 act(s,x){const d=+x.slice(1);if(x[0]==='s')s.s=Math.max(0,s.s+d);else if(x[0]==='w')s.w=Math.min(400,Math.max(25,s.w+d));else Object.assign(s,{s:0,w:100});if(this.c(s).rest>1e-6)s.sat=1},
 c(s){const d=Math.min(s.s,s.w*this.K);return{d,rest:s.s-d,m:d+s.w,p:d/(d+s.w)*100,full:near(d,s.w*this.K)}},
 ui:s=>pk('Соль',[-5,5,25].map(d=>b('s'+d,(d>0?'+':'−')+Math.abs(d)+'&nbsp;г соли',{off:d<0?!s.s:s.s+d>150})).join(''))+pk('Вода',[-25,25,100].map(d=>b('w'+d,(d>0?'+':'−')+Math.abs(d)+'&nbsp;г воды',{off:d<0?s.w<=25:s.w+d>400})).join(''))+pick('Начать заново',b('0','Сначала',{off:!s.s&&s.w===100})),
 tip(s,g){const c=this.c(s);if(g.sat)return'Нажимай «+25 г соли», пока соль не перестанет растворяться.';if(g.un)return s.sat?'Добавляй воду: «+25 г воды», пока соль на дне не растворится.':'Сначала сделай раствор насыщенным: сыпь соль.';
  if(c.rest>1e-6)return'Соль лежит на дне. Добавь воды.';if(!s.s)return`Насыпь соль. Нужно w(соли) = ${g.p} %.`;const p=Math.round(c.p*10)/10;return`Сейчас w(соли) ${near(p,c.p)?'=':'≈'} ${ru(p)} %, а нужно ${g.p} %. ${c.p<g.p?'Добавь соли или убери воду.':'Добавь воды или убери соль.'}`},
 msg(s){const c=this.c(s);if(!s.s)return P(`В стакане ${s.w} г чистой воды. Насыпай соль.`);const p=r2(c.p);
  return`<p class="eqs">w(соли) ${near(p,c.p)?'=':'≈'} ${ru(Math.round(c.p*10)/10)} %</p>`+P('Массовая доля растворённого вещества — величина, равная отношению массы растворённого вещества к массе раствора: w(в-ва) = m(в-ва) / m(р-ра).',`Растворилась соль массой ${ru(c.d)} г в воде массой ${s.w} г. m(р-ра) = m(соли) + m(H<sub>2</sub>O) = ${ru(c.d)} г + ${s.w} г = ${ru(c.m)} г. w(соли) = ${ru(c.d)} г / ${ru(c.m)} г ${w3(c.d/c.m)}, или ${ru(Math.round(c.p*10)/10)} %.`,c.rest>1e-6?`Раствор насыщенный: в нём соль при этой температуре больше не растворяется. Соль массой ${ru(c.rest)} г лежит на дне.`:c.full?'Раствор насыщенный: в нём соль при этой температуре больше не растворяется.':'Раствор ненасыщенный: соль ещё может растворяться.')},
 ok(s,g){const c=this.c(s);return g.sat?c.rest>1e-6:g.un?!!s.sat&&s.s>0&&!c.full:near(c.p,g.p)&&c.rest<1e-6},
 pic(s){const c=this.c(s),H=60+s.w/400*170,y=292-H,n=Math.round(c.p*2.2),R=i=>{const x=Math.sin(i*73.3+1)*9999;return x-Math.floor(x)};
  return floor+`<path d="M66 ${y}H294V276Q294 292 278 292H82Q66 292 66 276Z" fill="#8fd0f5"/>`+Array.from({length:n},(_,i)=>`<circle cx="${78+R(i)*204}" cy="${y+10+R(i+50)*(H-(c.rest>0?50:22))}" r="5" fill="#fff" stroke="#5b8fb5"/>`).join('')+(c.rest>1e-6?`<path d="M72 290Q110 ${280-Math.min(34,c.rest*.9)} 180 ${278-Math.min(34,c.rest*.9)}T288 290Z" fill="#fff" stroke="#9fb3c4"/>`:'')+`<path d="M66 40V276Q66 292 82 292H278Q294 292 294 276V40" fill="none" stroke="#5d80ab" stroke-width="6" stroke-linecap="round"/>`+txt(180,30,s.s?'w(соли) '+(near(Math.round(c.p*10)/10,c.p)?'= ':'≈ ')+ru(Math.round(c.p*10)/10)+' %':'чистая вода',{s:26,w:800})+txt(350,326,'m(р-ра) = '+ru(c.m)+' г',{s:18,a:'end',w:800})}},

cur:{
 // название, яркость лампочки, катион, анион, молекулы, пояснение
 V:{w:['Чистая вода',0,'','','H2O','Лампочка не горит. В чистой воде почти нет заряженных частиц.'],
  sd:['Сухая соль NaCl',0,'Na⁺','Cl⁻','','Лампочка не горит. Ионы есть, но они крепко сидят в кристалле.'],
  sa:['Раствор соли',1,'Na⁺','Cl⁻','','Лампочка горит ярко. Ионы соли свободно плывут и переносят заряд. Хлорид натрия — электролит.'],
  su:['Раствор сахара',0,'','','сахар','Лампочка не горит. Сахар растворился целыми молекулами, а у них нет заряда. Сахар — неэлектролит.'],
  ac:['Соляная кислота',1,'H⁺','Cl⁻','','Лампочка горит ярко. Почти все молекулы HCl распались на ионы.'],
  al:['Раствор щёлочи NaOH',1,'Na⁺','OH⁻','','Лампочка горит ярко. Щёлочь полностью распалась на ионы.'],
  ve:['Столовый уксус',.4,'H⁺','CH₃COO⁻','кислота','Лампочка горит тускло. На ионы H⁺ и CH₃COO⁻ распалась лишь малая часть молекул уксусной кислоты CH₃COOH. Это слабый электролит.']},
 EL:'Электролиты — вещества, водные растворы или расплавы которых проводят электрический ток. Неэлектролиты — вещества, водные растворы или расплавы которых не проводят ток.',
 start:()=>({f:null,seen:[]}),
 act(s,x){s.f=x;if(!s.seen.includes(x))s.seen.push(x)},
 ui(s,l){return pk('Что проверить',l.sub.map(k=>b(k,this.V[k][0],{on:s.f===k})).join(''))},
 tip(s,g){if(/^Найди/.test(g.t))return s.f?`Это не тот раствор. Нажми на другой и посмотри на лампочку.`:'Нажимай на растворы по очереди и смотри на лампочку.';return`Нажми «${this.V[g.f][0]}».`},
 msg(s){return P(s.f?this.V[s.f][5]:'Опусти электроды в стакан. Если ток проходит, лампочка загорится.',this.EL)},
 ok:(s,g)=>g.any?s.f===g.f:s.seen.includes(g.f),
 pic(s){const v=s.f?this.V[s.f]:null,on=v?.[1]||0,solid=s.f==='sd',wire=on?AM:'#8ba0bb';
  let h=floor+(v&&!solid?'<path d="M50 176H310V290Q310 306 294 306H66Q50 306 50 290Z" fill="#6fc3ff" opacity=".6"/>':'')+`<path d="M50 120V290Q50 306 66 306H294Q310 306 310 290V120" fill="none" stroke="#5d80ab" stroke-width="5" stroke-linecap="round"/><path d="M88 270V50H146M272 270V50H214" fill="none" stroke="${wire}" stroke-width="4"/>`
   +(on>.5?'<circle cx="180" cy="50" r="46" fill="#ffd44766"/>':on?'<circle cx="180" cy="50" r="30" fill="#ffd44733"/>':'')+`<circle cx="180" cy="50" r="26" fill="${on>.5?'#ffe27a':on?'#b98a3a':'#ffffffa8'}" stroke="#5d80ab" stroke-width="3"/><path d="M171 56l5 -12l4 10l4 -10l5 12" fill="none" stroke="${on?'#d96b00':'#8ba0bb'}" stroke-width="3"/>`
   +`<rect x="78" y="150" width="20" height="134" rx="4" fill="#59616b" stroke="#5d80ab"/><rect x="262" y="150" width="20" height="134" rx="4" fill="#59616b" stroke="#5d80ab"/>`+txt(66,112,'−',{s:30,w:800})+txt(294,112,'+',{s:30,w:800});
  if(!v)return h+txt(180,226,'пусто',{s:20,c:'#cfe0f5'});
  const q=(x,y,t,cls,r=16)=>`<g class="${cls}" ${t.includes('⁺')?'style="animation-direction:reverse"':''}>${Pics.ionB(x,y,t,r)}</g>`;
  if(solid){for(let i=0;i<15;i++)h+=Pics.ionB(124+(i%5)*28,216+Math.floor(i/5)*28,i%2?v[3]:v[2],14);return h+`<path d="M106 296H254" stroke="#5d80ab" stroke-width="0"/>`}
  const mol=(x,y)=>v[4]==='H2O'?Pics.mol('H2O',x,y,.5,0):v[4]==='сахар'?`<path d="M${x-15} ${y}l8 -12h14l8 12l-8 12h-14Z" fill="#fff" stroke="#9fb3c4" stroke-width="2"/>`:`<rect x="${x-24}" y="${y-10}" width="48" height="20" rx="10" fill="#e6ebf0"/>`+txt(x,y+4,'CH₃COOH',{s:10,c:DK,w:800});
  const at=[[130,200],[180,196],[230,200],[130,242],[180,238],[230,242],[130,282],[180,280],[230,282]];
  if(on===1){for(let i=0;i<12;i++)h+=q(130+(i%3)*50,198+Math.floor(i/3)*29,Math.floor(i/3)%2?v[3]:v[2],'drf',14);return h}
  at.forEach(([x,y],i)=>{const ion=on&&(i===3||i===5);h+=ion?q(x,y,i===5?v[3]:v[2],'drf'):mol(x,y)});return h}},

ionq:{
 sp(s,l){const[a,c]=l.rx[s.i],r=Chem.react(a,c,false),n=Chem.ionic(r),[L_,R_]=n.full;return{r,L:L_,R:R_,net:n.net,ions:L_.filter(x=>x[2]).map(x=>x[1]+':'+x[2]),out:L_.filter(x=>x[2]&&R_.some(y=>y[1]===x[1]&&y[2]===x[2])).map(x=>x[1]+':'+x[2])}},
 start:()=>({i:0,x:[],no:''}),
 act(s,x,l){if(x[0]==='s'){s.i=+x[1];s.x=[];s.no='';return}const k=x.slice(1),c=this.sp(s,l);if(s.x.includes(k))return;if(c.out.includes(k)){s.x.push(k);s.no=''}else{const[e]=k.split(':'),p=c.R.find(q=>!q[2]&&Object.keys(Chem.atoms(e)).some(a=>a in Chem.atoms(q[1])));s.no=`Ион ${this.t(k)} зачёркивать нельзя: справа его больше нет.${p?` Он ушёл в ${F(p[1])}.`:''}`}},
 t(k){const[e,z]=k.split(':');return F(e)+'<sup>'+(Math.abs(z)>1?Math.abs(z):'')+(z>0?'+':'−')+'</sup>'},
 pl(k){const[e,z]=k.split(':');return Pics.sub(e)+(Math.abs(z)>1?'²³'[Math.abs(z)-2]:'')+(z>0?'⁺':'⁻')},
 side(s,q,cut){return q.map(([n,f,z])=>{const k=f+':'+z,g=(n>1?n:'')+(z?this.t(k):F(f));return`<span>${cut&&z&&s.x.includes(k)?`<s>${g}</s>`:g}</span>`}).join(' + ')},
 fin(s,l){const c=this.sp(s,l);return c.out.every(k=>s.x.includes(k))},
 tip(s,g,l){const[a,d]=l.rx[g.r];if(s.i!==g.r)return`Нажми «${F(a)} + ${F(d)}».`;return'Нажми на ион, который есть и слева, и справа: он не изменился.'},
 ui(s,l){const c=this.sp(s,l);return pk('Реакция',l.rx.map(([a,d],i)=>b('s'+i,F(a)+' + '+F(d),{on:i===s.i})).join(''))+'<h3>Кто не изменился? Зачеркни</h3>'+pick('Ионы',c.ions.map(k=>b('x'+k,this.t(k),{on:s.x.includes(k),l:'Зачеркнуть ион '+this.pl(k)})).join(''))},
 msg(s,l){const c=this.sp(s,l),m=q=>q.map(([n,f])=>`<span>${n>1?n:''}${F(f)}</span>`).join(' + ');
  return`<p>Молекулярное уравнение:<br>${m(c.r.l)} = ${m(c.r.p)}</p><p>Полное ионное уравнение:</p><p class="ieq">${this.side(s,c.L,1)} = ${this.side(s,c.R,1)}</p>`+(this.fin(s,l)?`<p>Сокращённое ионное уравнение:</p><p class="eqs">${this.side(s,c.net[0])} = ${this.side(s,c.net[1])}</p>`+P('В нём только те частицы, которые реагируют.'):P(s.no||'Найди ионы, которые есть и слева, и справа.'))},
 ok(s,g,l){return s.i===g.r&&this.fin(s,l)},
 pic(s,l){const c=this.sp(s,l),fin=this.fin(s,l),col=(q,x)=>{const n=q.length;return q.map(([k,f,z],i)=>{const y=34+250*(i+.5)/n,key=f+':'+z,cut=s.x.includes(key)&&z,lab=z?this.pl(key):Pics.sub(f);return`<g opacity="${cut?.45:1}">${z?Pics.ionB(x,y,lab,27):`<rect x="${x-46}" y="${y-22}" width="92" height="44" rx="12" fill="#fff"/>`+txt(x,y+7,lab,{s:lab.length>6?17:21,c:DK,w:800})}</g>${k>1?txt(x-(z?40:58),y+7,k,{s:21,w:800}):''}${cut?`<path d="M${x-30} ${y+18}L${x+30} ${y-18}" stroke="#ff5ba3" stroke-width="5" stroke-linecap="round"/>`:''}`}).join('')};
  return col(c.L,88)+Pics.arrow(160,160,38)+col(c.R,280)+txt(88,24,'было',{s:17,c:'#cfe0f5'})+txt(280,24,'стало',{s:17,c:'#cfe0f5'})+(fin?txt(180,326,'Осталась сама реакция',{s:19,c:YE,w:800}):txt(180,326,'В стакане плавают ионы',{s:17,c:'#cfe0f5'}))}},

corr:{
 PR:{no:'Без защиты',paint:'Покрасить',Cu:'Прижать медь',Zn:'Прижать цинк'},
 start:()=>({w:0,a:1,s:0,p:'no',go:false}),
 act(s,x){if(x==='go')s.go=true;else{if(x[0]==='p')s.p=x.slice(1);else s[x]=s[x]?0:1;if(!s.w)s.s=0;s.go=false}},
 lv(s){if(!s.w||!s.a||s.p==='paint'||s.p==='Zn')return 0;return Math.min(3,1+s.s+(s.p==='Cu'?1:0))},
 tip(s,g){if(!s.go)return'Выбери условия и нажми «Подождать неделю».';const l=this.lv(s);
  if(g.lv)return l?'Ржавеет, но не быстрее всего. Попробуй другие условия или металл рядом.':'Гвоздь цел. Ржавчине нужны вода и кислород воздуха.';
  if(g.p)return s.p==='Cu'?'С медью гвоздь ржавеет даже быстрее. Попробуй другой металл.':'Оставь воду и воздух, выбери защиту металлом и подожди неделю.';
  return'Налей воду и не защищай гвоздь. Подумай, что ещё нужно ржавчине, и убери это.'},
 ui(s){const t=(k,y,n,o)=>b(k,s[k]?y:n,{on:!!s[k],off:o});return'<h3>Где лежит гвоздь</h3>'+pick('Условия',t('w','Вода есть','Налить воду')+t('a','Воздух есть','Пустить воздух')+t('s','Вода солёная','Посолить воду',!s.w))+'<h3>Защита</h3>'+pick('Защита',Object.entries(this.PR).map(([k,n])=>b('p'+k,n,{on:s.p===k})).join(''))+pick('Время',b('go','Подождать неделю',{off:s.go}))},
 msg(s){if(!s.go)return P('Выбери условия и нажми «Подождать неделю».');const l=this.lv(s);
  if(l)return`<p class="eqs">${['','Гвоздь заржавел','Гвоздь сильно заржавел','Гвоздь разрушается очень быстро'][l]}</p>`+P(l===1?'Гвоздь сделан из стали, а сталь почти целиком состоит из железа. Вода и кислород вместе превращают железо в ржавчину.':s.s&&s.p==='Cu'?'Соль помогает току, а медь ускоряет потерю электронов у железа.':s.s?'Соль распалась на ионы, раствор лучше проводит ток, и ржавление ускорилось.':'Медь менее активна. Рядом с ней железо теряет электроны быстрее.');
  return'<p class="eqs">Гвоздь цел</p>'+P(!s.w?'Воздух сухой. Без воды ржавчина почти не появляется.':!s.a?'В воде нет растворённого кислорода. Одной воды мало.':s.p==='paint'?'Краска не пускает к железу ни воду, ни кислород. Но царапать её нельзя.':'Цинк активнее железа. Он отдаёт электроны первым и разрушается вместо гвоздя.')},
 ok(s,g){return s.go&&(g.lv?this.lv(s)>=g.lv:g.p?s.p===g.p&&!!s.w&&!!s.a:this.lv(s)===0&&!!s.w&&s.p==='no')},
 pic(s){const l=s.go?this.lv(s):0,R=i=>{const x=Math.sin(i*51.7+2)*9999;return x-Math.floor(x)},c=['#8b9cb0','#a98068','#a5603a','#8a3c18'][l],cor=s.p==='Cu'||s.p==='Zn';
  let h=floor+(s.w?`<path d="M104 112H256V270Q256 310 216 310H144Q104 310 104 270Z" fill="${s.s?'#8fd8e0':'#6fc3ff'}" opacity=".6"/>`:'')+(s.w&&!s.a?'<path d="M104 92H256V114H104Z" fill="#ffd447" opacity=".85"/>'+txt(266,108,'масло',{a:'start',s:16}):'');
  h+=`<rect x="158" y="94" width="44" height="13" rx="4" fill="${s.p==='paint'?'#3fae8f':c}"/><path d="M171 107H189V262L180 288L171 262Z" fill="${s.p==='paint'?'#3fae8f':c}"/>`;
  if(cor)h+=`<rect x="189" y="150" width="20" height="76" rx="3" fill="${s.p==='Cu'?'#e08a5b':'#b5c4d2'}"/>`+(s.go&&s.w&&s.a&&s.p==='Zn'?[0,1,2,3,4,5].map(i=>`<circle cx="${206+R(i)*6}" cy="${156+i*13}" r="${4+R(i+4)*4}" fill="#6fb8de"/>`).join(''):'')+txt(231,146,s.p,{s:18,w:800});
  for(let i=0;i<l*12;i++)h+=`<circle cx="${170+R(i)*20}" cy="${112+R(i+30)*160}" r="${3+R(i+60)*(2+l*1.6)}" fill="${i%2?'#b2572a':'#8a3c18'}"/>`;
  if(l)for(let i=0;i<l*7;i++)h+=`<circle cx="${128+R(i+90)*104}" cy="${303-R(i+70)*10}" r="3.5" fill="#b2572a"/>`;
  if(s.a&&s.w)h+=[[130,166],[232,250],[130,236]].map(([x,y])=>Pics.mol('O2',x,y,.4,0)).join('');
  return h+`<path d="M94 60Q104 62 104 74V270Q104 310 144 310H216Q256 310 256 270V74Q256 62 266 60" fill="none" stroke="#5d80ab" stroke-width="5" stroke-linecap="round"/>`+txt(180,40,s.go?'Прошла неделя':'Сегодня',{s:21,w:800})+(s.s?txt(94,296,'соль',{a:'end',s:16}):'')}},

crystal:{
 start:l=>({f:l.sub[0],a:'',seen:[]}),
 d3:s=>`crystal:${s.f}:${s.a}`,// объёмная сцена из pics3d.js, pic остаётся запасным
 act(s,x){if(x[0]==='f'){s.f=x.slice(1);s.a=''}else{s.a=x;const k=s.f+x;if(!s.seen.includes(k))s.seen.push(k)}},
 ui:(s,l)=>(l.sub.length>1?pk('Кристалл',l.sub.map(f=>b('f'+f,`${up(CR[f][0])} ${F(f)}`,{on:f===s.f})).join('')):'')+pk('Испытание',Object.entries(ACTS).map(([k,t])=>b(k,t,{on:k===s.a})).join('')),
 tip(s,g){const[f,a]=g.d.find(([f,a])=>!s.seen.includes(f+a));return s.f!==f?`Нажми «${up(CR[f][0])} ${F(f)}».`:`Нажми «${ACTS[a]}».`},
 msg:s=>P(`${up(CR[s.f][0])} ${F(s.f)}: ${CR[s.f][1]}.`,s.a?CO[s.f][s.a]:'Выбери испытание.'),
 ok:(s,g)=>g.d.every(([f,a])=>s.seen.includes(f+a)),
 pic(s){const on=s.a==='cur';return lattice(s.f,s.a)+(s.a==='heat'?[120,180,240].map(x=>flame(x,334)).join(''):'')+(on?`<path d="M46 160H20V34H156M314 160H340V34H204" fill="none" stroke="${s.f==='Cu'?AM:'#8ba0bb'}" stroke-width="4"/>`+bulb(180,32,s.f==='Cu'):'')+(s.a==='hit'?`<g transform="rotate(-24 250 40)"><rect x="206" y="12" width="62" height="32" rx="5" fill="#cfd9e3" stroke="#00000040"/><rect x="268" y="22" width="84" height="12" rx="5" fill="#b98a52"/></g>`:'')}},

// ---------- 10 класс ----------
mol:{
 AKA:{'2-метилпропан':'изобутан','2,2-диметилпропан':'неопентан','2-метилбутадиен-1,3':'изопрен','этен':'этилен','этин':'ацетилен','пропен':'пропилен','метановая кислота':'муравьиная кислота','этановая кислота':'уксусная кислота'},
 start:l=>({n:l.s||1,m:{},bo:l.bond?.[0]||1,bp:1,g:l.grp?.[0]||'',gp:1,b0:l.bond?.length===1?l.bond[0]:0}),
 // сколько «рук» у атома i ещё свободно, если веточек нет
 free(s,i){let u=(i>1)+(i<s.n);if(s.bo>1&&(i===s.bp||i===s.bp+1))u+=s.bo-1;if(s.g&&this.gp(s)===i)u+={OH:1,NH2:1,CHO:2,COOH:3}[s.g];return 4-u},
 gp:s=>s.g==='COOH'||s.g==='CHO'?s.n:s.gp,
 fix(s){if(s.n<2)s.bo=1;else if(s.b0)s.bo=s.b0;s.bp=Math.min(s.bp,Math.max(1,s.n-1));s.gp=Math.min(s.gp,s.n);for(const i in s.m)if(+i<2||+i>s.n-1||s.m[i]>this.free(s,+i))delete s.m[i]},
 o:s=>({n:s.n,m:s.m,bond:s.bo>1?[s.bp,s.bo]:null,g:s.g?[L.mol.gp(s),s.g]:null}),
 spec(s){return Org.spell(this.o(s))},name(s){return Org.naming(this.o(s))},
 act(s,x){const k=x[0],v=+x.slice(1);if(x==='n+')s.n++;else if(x==='n-')s.n--;else if(k==='m'){const f=Math.min(2,this.free(s,v)),c=s.m[v]||0;if(c>=f)delete s.m[v];else s.m[v]=c+1}else if(k==='b')s.bo=v;else if(k==='p')s.bp=v;else if(k==='g')s.g=x.slice(1);else if(k==='o')s.gp=v;this.fix(s)},
 ui(s,l){const R=(a,z)=>Array.from({length:Math.max(0,z-a+1)},(_,i)=>a+i),BN={1:'одинарная',2:'двойная',3:'тройная'};
  return step('Атомов C в цепи',s.n,'n',1,l.max||6,'цепь')
   +(l.bond?.length>1?pk('Связь',l.bond.map(v=>b('b'+v,BN[v],{on:s.bo===v,off:v>1&&s.n<2})).join('')):'')
   +(s.bo>1&&s.n>2?`<h3>${up(BN[s.bo])} связь после атома</h3>`+pick('Место связи',R(1,s.n-1).map(i=>b('p'+i,'C-'+i,{on:s.bp===i,l:'Связь после атома '+i})).join('')):'')
   +(l.grp?.length>1?pk('Группа',l.grp.map(v=>b('g'+v,v?F(v):'нет',{on:s.g===v})).join('')):'')
   +((s.g==='OH'||s.g==='NH2')&&s.n>1?`<h3>Группа ${F(s.g)} у атома</h3>`+pick('Место группы',R(1,s.n).map(i=>b('o'+i,'C-'+i,{on:s.gp===i,l:'Группа у атома '+i})).join('')):'')
   +(l.br&&s.n>2?`<h3>Веточка CH<sub>3</sub> у атома</h3>`+pick('Веточки',R(2,s.n-1).map(i=>b('m'+i,`C-${i}${s.m[i]>1?': две':''}`,{on:!!s.m[i],off:this.free(s,i)<1,l:'Веточка у атома '+i})).join('')):'')},
 msg(s){const sp=this.spec(s),n=this.name(s),a=this.AKA[n];return`<p class="eqs">${F(Org.formula(sp))}: ${n}${a?` (${a})`:''}</p><svg viewBox="0 0 360 ${Object.keys(s.m).length?150:96}" width="100%" style="max-width:380px;background:#e4f3fd;border-radius:14px;margin-top:8px" role="img" aria-label="Структурная формула">${Pics.struct(sp,180,Object.keys(s.m).length?75:48,330,Object.keys(s.m).length?136:80)}</svg>`},
 ok(s,g){return this.name(s)===g.f},
 tip(s,g,l){const w=['число атомов C в цепи'];if(l.bond?.length>1)w.push('связь');if(s.bo>1&&s.n>2)w.push('место связи');if(l.grp?.length>1)w.push('группу');if((s.g==='OH'||s.g==='NH2')&&s.n>1)w.push('место группы');if(l.br)w.push('веточки CH<sub>3</sub>');return`Сейчас у тебя ${this.name(s)}, а нужно ${g.f}. Меняй ${w.join(', ')}.`},
 d3(s){return`org:~${this.spec(s)}@${this.name(s)}`},
 pic(s){return Pics.draw(this.d3(s))}},

orbs:{
 CAP:[2,2,6],N:['1s','2s','2p'],
 start:l=>({f:l.els[0],c:[0,0,0],no:''}),
 act(s,x){s.no='';if(x[0]==='f'){s.f=x.slice(1);s.c=[0,0,0]}else if(x==='0')s.c=[0,0,0];else{const i=+x[1],k=this.c(s);if(k.sum>=Z(s.f))s.no='Электроны кончились.';else if(s.c[i]>=this.CAP[i])s.no=`На ${this.N[i]} мест больше нет.`;else{const low=this.CAP.findIndex((q,j)=>j<i&&s.c[j]<q);if(low>=0)s.no=`Сначала заполни ${this.N[low]}: там энергия меньше.`;else s.c[i]++}}},
 c(s){const p=s.c[2];return{sum:s.c.reduce((a,b)=>a+b,0),un:s.c[0]%2+s.c[1]%2+(p<=3?p:6-p)}},
 cf:s=>s.c.map((n,i)=>n?['1s','2s','2p'][i]+'⁰¹²³⁴⁵⁶'[n]:'').join(''),
 ui(s,l){return pk('Атом',l.els.map(f=>b('f'+f,`${up(nm(f))} ${f}`,{on:f===s.f})).join(''))+pk('Куда поместить электрон',this.N.map((t,i)=>b('a'+i,'Электрон на '+t)).join(''))+pk('Начать заново',b('0','Убрать все',{off:!s.c[0]}))},
 tip(s,g){if(s.f!==g.f)return`Нажми «${up(nm(g.f))} ${g.f}».`;const i=this.CAP.findIndex((q,j)=>s.c[j]<q);return`Нажми «Электрон на ${this.N[i]}».`},
 msg(s){const c=this.c(s),left=Z(s.f)-c.sum;return(c.sum?`<p class="eqs">${s.f}: ${this.cf(s)}</p>`:'')+P(s.no||(left?`Осталось разместить: ${left} ${pl(left,['электрон','электрона','электронов'])}.`:`Все на местах. Неспаренных электронов: ${c.un}.`),c.sum?'':`В атоме ${gen(nm(s.f))} ${Z(s.f)} ${pl(Z(s.f),['электрон','электрона','электронов'])}. Каждый квадратик — атомная орбиталь, в ней не больше двух электронов.`,c.sum?'':'Атомная орбиталь — состояние электрона в атоме, характеризующееся определённым значением энергии и формой электронного облака.')},
 ok(s,g){return s.f===g.f&&this.c(s).sum===Z(g.f)},
 pic(s){return Pics.draw(`cells:1s${s.c[0]},2s${s.c[1]},2p${s.c[2]}`)+txt(326,324,s.f,{s:34,w:900,c:YE})}},

homo:{
 TK:[-162,-89,-42,-0.5,36,69,98,126,151,174,196,216,235,254,271,287,302,316,330,343],
 st:n=>n<5?'газ':n<17?'жидкость':'твёрдое вещество',
 NM:['метан','этан','пропан','бутан','пентан','гексан','гептан','октан','нонан','декан'],
 start:()=>({n:1}),act(s,x){s.n=Math.max(1,Math.min(20,s.n+ +x))},
 ui:s=>pk('Атомов углерода в молекуле',[-5,-1,1,5].map(d=>b(d,(d>0?'+':'−')+Math.abs(d)+' C',{off:d<0?s.n+d<1:s.n+d>20})).join('')),
 msg(s){const t=this.TK[s.n-1];return`<p class="eqs">${F(`C${s.n>1?s.n:''}H${2*s.n+2}`)}${this.NM[s.n-1]?': '+this.NM[s.n-1]:''}</p>`+P(`Кипит при ${t<0?'−':''}${ru(Math.abs(t))} °C. В комнате (при 20&nbsp;°C) это ${this.st(s.n)}.`,s.n>1?`От метана CH<sub>4</sub> отличается на ${s.n-1} ${pl(s.n-1,['группу','группы','групп'])} CH<sub>2</sub>.`:'',s.n>1?'Вещества, сходные по строению и химическим свойствам и отличающиеся по составу молекул на одну или несколько групп CH<sub>2</sub>, называются гомологами.':'')},
 tip(s,g){const O=['газ','жидкость','твёрдое вещество'],a=O.indexOf(this.st(s.n)),w=O.indexOf(this.st(g.n));return a<w?`Сейчас это ${O[a]}. Нажимай «+1 C» или «+5 C».`:a>w?`Сейчас это ${O[a]}. Нажимай «−1 C».`:`Это ${O[a]}, но есть алкан с цепью короче. Нажми «−1 C».`},
 ok:(s,g)=>s.n===g.n,
 pic(s){const n=s.n,t=this.TK[n-1],st=this.st(n),y=q=>286-(q+180)/540*236,W=Math.min(26,290/Math.max(n-1,1)),x0=180-W*(n-1)/2;
  return`<path d="${n>1?Array.from({length:n},(_,i)=>(i?'L':'M')+(x0+i*W)+' '+(i%2?34:52)).join(''):'M180 43h.1'}" fill="none" stroke="${AM}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`+Array.from({length:n},(_,i)=>`<circle cx="${x0+i*W}" cy="${n>1?i%2?34:52:43}" r="${n>12?5.5:7.5}" fill="#59616b" stroke="#fff" stroke-width="1.5"/>`).join('')
   +`<path d="M70 96V290Q70 312 92 312H208Q230 312 230 290V96" fill="#ffffffa8" stroke="#5d80ab" stroke-width="5"/>`+(st==='газ'?Array.from({length:14},(_,i)=>`<circle cx="${90+(i*47)%124}" cy="${116+(i*61)%176}" r="7" fill="#9fd4ff" opacity=".8"/>`).join(''):st==='жидкость'?'<path d="M73 190Q110 184 150 190T227 190V290Q227 309 208 309H92Q73 309 73 290Z" fill="#7fc4f2"/>':'<path d="M76 308Q80 214 118 210L188 204Q220 214 224 308Z" fill="#f4f1e4"/>')
   +txt(150,333,st,{s:17,w:800})+`<rect x="286" y="82" width="20" height="216" rx="10" fill="#ffffffa8" stroke="#5d80ab" stroke-width="3"/><rect x="290" y="${y(t)}" width="12" height="${294-y(t)}" rx="6" fill="#ff6b5e"/><path d="M272 ${y(20)}H318" stroke="${RO}" stroke-width="3"/>`+txt(268,y(20)+5,'20 °C',{a:'end',s:14,c:YE})+txt(296,328,(t<0?'−':'')+ru(Math.abs(t))+' °C',{s:17,w:800})}},

cis:{
 start:()=>({z:'транс',r:0,seen:0}),
 act(s,x){if(x==='r')s.r=1;else{s.r=0;s.z=s.z==='цис'?'транс':'цис';if(s.z==='цис')s.seen=1}s.l=x},
 tip:(s,g)=>g.k==='r'?'Нажми «Повернуть вокруг двойной связи».':'Нажми «Поменять H и CH<sub>3</sub> справа».',
 ui:()=>pk('Что сделать',b('r','Повернуть вокруг двойной связи')+b('s','Поменять H и CH<sub>3</sub> справа')),
 msg:s=>P(s.l==='r'?'Не поворачивается: π-связь держит обе половинки. Поэтому это два разных вещества.':s.z==='цис'?'Обе группы CH<sub>3</sub> по одну сторону двойной связи: это цис-изомер, цис-бутен-2. Кипит при 4 °C.':'Группы CH<sub>3</sub> по разные стороны двойной связи: это транс-изомер, транс-бутен-2. Кипит при 1 °C.'),
 ok:(s,g)=>g.k==='r'?!!s.r:g.k==='цис'?s.z==='цис':s.z==='транс'&&!!s.seen,
 d3:s=>`org:${s.z}-C4H8`,pic:s=>Pics.draw(`org:${s.z}-C4H8`)},

// формула по долям элементов: q список [доля C, доля H, M]
elem:{
 // только настоящие углеводороды: карточки из sub; решение как в учебнике: x : y = n(C) : n(H), потом сравнить M
 start:()=>({i:0,f:null}),
 act(s,x){if(x[0]==='s'){s.i=+x[1];s.f=null}else s.f=x.slice(1)},
 at:f=>{const a=Chem.atoms(f);return[a.C||0,a.H||0]},
 M(f){const[x,y]=this.at(f);return 12*x+y},
 wc(f){return 12*this.at(f)[0]/this.M(f)*100},
 // простейшее целочисленное соотношение x : y
 rat(c,h){const a=c/12,b=h,m=Math.min(a,b),p=a/m,q=b/m;for(let k=1;k<6;k++)if(Math.abs(p*k-Math.round(p*k))<.06&&Math.abs(q*k-Math.round(q*k))<.06)return{a,b,p,q,k,x:Math.round(p*k),y:Math.round(q*k)}},
 nm:f=>Org.mol(f)?.n||'',
 ui:(s,l)=>pk('Вещество из задачи',l.q.map((_,i)=>b('s'+i,'Вещество '+(i+1),{on:i===s.i})).join(''))+pk('Формула',l.sub.map(f=>b('f'+f,F(f),{on:f===s.f,l:f})).join('')),
 tip(s,g,l){if(s.i!==g.r)return`Нажми «Вещество ${g.r+1}».`;if(!s.f)return'Нажми на формулу внизу.';const m=l.q[s.i][2];if(this.M(s.f)!==m)return`У ${F(s.f)} M = ${this.M(s.f)} г/моль, а нужно ${m} г/моль. Выбери другую формулу.`;return'Выбери другую формулу.'},
 msg(s,l){const[c,h,m]=l.q[s.i],r=this.rat(c,h),f2=x=>x.toFixed(2).replace('.',','),sf=`C${r.x>1?r.x:''}H${r.y>1?r.y:''}`,ms=12*r.x+r.y,f=s.f;
  return`<p class="eqs">Дано: ω(C) = ${ru(c)}&nbsp;%, ω(H) = ${ru(h)}&nbsp;%, M = ${m}&nbsp;г/моль</p>`+P('Формула углеводорода — C<sub>x</sub>H<sub>y</sub>. Возьмём порцию массой 100 г: тогда m(C) = '+ru(c)+' г, m(H) = '+ru(h)+' г.',
   `x : y = n(C) : n(H) = ${ru(c)}/12 : ${ru(h)}/1 = ${ru(r.a)} : ${ru(r.b)} = ${f2(r.p)} : ${f2(r.q)}`+(r.k>1?` = ${f2(r.p*r.k)} : ${f2(r.q*r.k)}`:'')+`, или ${r.x} : ${r.y}.`,
   `Простейшая формула — ${F(sf)}, M(${F(sf)}) = ${ms} г/моль. ${m===ms?'Это и есть истинная формула.':`M(углеводорода) / M(${F(sf)}) = ${m} / ${ms} = ${m/ms}: индексы нужно увеличить в ${m/ms} раза.`}`,
   f&&`<b>${F(f)} — ${this.nm(f)}: M = ${this.M(f)} г/моль, ω(C) ≈ ${ru(Math.round(this.wc(f)*10)/10)} %.</b> `+(this.M(f)===m?'Подходит!':'Не подходит.'))},
 ok(s,g,l){const[c,,m]=l.q[g.r];return s.i===g.r&&!!s.f&&this.M(s.f)===m&&Math.abs(this.wc(s.f)-c)<.3},
 pic(s,l){const[c,h,m]=l.q[s.i],f=s.f,M=f?this.M(f):0,H=180,mx=Math.max(m,M),bar=(x,cm,hm,t)=>{const a=cm/mx*H,d=hm/mx*H;return`<rect x="${x}" y="${286-a}" width="84" height="${a}" rx="6" fill="#59616b" stroke="#fff" stroke-width="2"/><rect x="${x}" y="${286-a-d}" width="84" height="${Math.max(d,3)}" rx="6" fill="#fff"/>`+(a>24?txt(x+42,286-a/2+6,ru(Math.round(cm))+' г',{s:17,w:800,c:'#fff'}):'')+txt(x+42,276-a-d,'M = '+ru(cm+hm),{s:16,w:800,c:YE})+txt(x+42,318,t,{s:17,w:700})};
  return txt(180,34,f?F_(f)+' — '+this.nm(f):'Выбери формулу',{s:f?26:24,w:900,c:YE})+txt(180,60,'масса 1 моль: серым углерод, белым водород',{s:14})+bar(66,m*c/100,m*h/100,'по задаче')+(f?bar(210,12*this.at(f)[0],this.at(f)[1],F_(f)):'')+'<path d="M40 288H320" stroke="#5d80ab" stroke-width="3"/>'}},

dist:{
 FR:[['мазут',300,'длиннее C18','#59412c',20],['керосин',220,'от C12 до C18','#e2a24c',15],['лигроин',150,'от C8 до C14','#ffcf6e',11],['бензин',40,'от C5 до C11','#ffe98a',7],['газы',-99,'от C1 до C4','#bfe3ff',3]],
 start:()=>({t:370}),act(s,x){s.t+=+x},cur(s){return this.FR.findIndex(f=>s.t>=f[1])},
 ui:s=>pk('Высота в колонне',b('-50','Выше: холоднее на 50 °C',{off:s.t<=20})+b('50','Ниже: теплее на 50 °C',{off:s.t>=370})),
 tip(s,g){const k=this.cur(s),w=this.FR.findIndex(f=>f[0]===g.f);return k<w?'Нажми «Выше: холоднее на 50 °C».':'Нажми «Ниже: теплее на 50 °C».'},
 msg(s){const f=this.FR[this.cur(s)];return P(`Здесь ${s.t} °C.`,f[0]==='газы'?'Сюда долетают только газы: их цепочки самые короткие, '+F(f[2])+'.':f[0]==='мазут'?`Низ колонны. Мазут не испарился: в его молекулах больше 18 атомов углерода.`:`Пар остыл, и собирается ${f[0]==='бензин'?'бензиновая фракция':f[0]}: углеводороды ${F(f[2])}.`,'Фракция — смесь углеводородов, собранных в процессе перегонки нефти в определённом интервале температур.')},
 ok(s,g){return this.FR[this.cur(s)][0]===g.f},
 pic(s){const k=this.cur(s),y=288-(370-s.t)/350*236,n=this.FR[k][4];return`<rect x="40" y="24" width="120" height="284" rx="30" fill="#ffffffa8" stroke="#5d80ab" stroke-width="5"/>`+this.FR.map((f,i)=>{const yy=[240,176,140,76,28][i],h=[56,60,32,60,44][i];return`<rect x="48" y="${yy}" width="104" height="${h}" rx="8" fill="${f[3]}" opacity="${i===k?1:.35}"/>`+txt(172,yy+h/2+6,f[0],{a:'start',s:i===k&&f[0].length<12?19:16.5,w:i===k?900:600,c:i===k?YE:'#cfe0f5'})}).join('')
  +`<circle cx="100" cy="${y}" r="12" fill="#ff5b4d" stroke="#fff" stroke-width="3"/>`+Array.from({length:n},(_,i)=>`<circle cx="${180+(i%10)*17}" cy="${316+(i>9?16:0)-(i%2?6:0)}" r="6.5" fill="#59616b" stroke="#fff" stroke-width="1.3"/>`).join('')+flame(100,340)}},

// титрование: v[i] — объём щёлочи в мл, на котором кислота кончится
tit:{
 start:()=>({i:0,v:0}),act(s,x){if(x[0]==='s'){s.i=+x[1];s.v=0}else if(x==='0')s.v=0;else s.v+=+x},
 tip(s,g,l){const v=l.v[g.r];if(s.i!==g.r)return`Нажми «Колба ${g.r+1}».`;if(s.v>v)return'Щёлочи слишком много. Нажми «Сначала».';return'Раствор ещё бесцветный. Нажми «+1 см³ щёлочи» или «+5 см³ щёлочи».'},
 ui:(s,l)=>pk('Колба',l.v.map((_,i)=>b('s'+i,'Колба '+(i+1),{on:i===s.i})).join(''))+pk('Щёлочь NaOH',[5,1].map(d=>b(d,`+${d} см³ щёлочи`,{off:s.v>=25})).join('')+b('0','Сначала',{off:!s.v})),
 msg(s,l){const v=l.v[s.i],n=v*.1;return`<p class="eqs">V(NaOH) = ${s.v} см³</p>`+P(s.v<v?'Раствор бесцветный: кислота ещё осталась.':s.v===v?`Появился розовый цвет: кислота кончилась. n(NaOH) = c · V = 0,1 моль/дм³ · 0,0${v<10?'0':''}${v} дм³ = ${ru4(n/1000)} моль. n(кислоты) = n(NaOH).`:'Ярко-малиновый: щёлочи уже слишком много. Начни сначала.')},
 ok:(s,g,l)=>s.i===g.r&&s.v===l.v[g.r],
 pic(s,l){const d=s.v-l.v[s.i],c=d<0?'#d5ecf8':d===0?'#ffc2dc':'#e0187a',h=s.v/25*130;return`<path d="M316 26V322M316 60H196" stroke="#8fa3b5" stroke-width="9" stroke-linecap="round"/><rect x="166" y="14" width="28" height="158" rx="4" fill="#ffffffa8" stroke="#5d80ab" stroke-width="3"/><rect x="169" y="${24+h}" width="22" height="${146-h}" fill="#bfe3f7"/><path d="M174 172L178 194H182L186 172Z" fill="#e8f3ff"/>${s.v?'<path d="M180 198q8 12 0 18q-8 -6 0 -18Z" fill="#bfe3f7"/>':''}`+[0,5,10,15,20,25].map(q=>txt(156,30+q/25*130,q,{a:'end',s:13})).join('')+`<path d="M162 218V246L108 318Q104 330 118 330H242Q256 330 252 318L198 246V218" fill="#ffffffa8" stroke="#5d80ab" stroke-width="4" stroke-linejoin="round"/><path d="M144 274H216L247 318Q250 326 242 326H118Q110 326 113 318Z" fill="${c}"/>`}},

// цепочка превращений: from начало, rs реактивы на кнопках
way:{
 W:{'C2H6|Cl2':['C2H6+Cl2=C2H5Cl+HCl','C2H5Cl','свет'],'C2H6|t':['C2H6=C2H4+H2','C2H4','нагрев, катализатор Ni'],'C2H4|H2':['C2H4+H2=C2H6','C2H6','нагрев, катализатор Ni'],'C2H4|H2O':['C2H4+H2O=C2H5OH','C2H5OH','нагрев, H3PO4'],'C2H4|HCl':['C2H4+HCl=C2H5Cl','C2H5Cl',''],
  'C2H5Cl|NaOH':['C2H5Cl+NaOH=C2H5OH+NaCl','C2H5OH','раствор щёлочи в воде'],'C2H5OH|H2SO4':['C2H5OH=C2H4+H2O','C2H4','концентрированная H2SO4, выше 140 °C'],'C2H5OH|HCl':['C2H5OH+HCl=C2H5Cl+H2O','C2H5Cl','нагрев'],'C2H5OH|CuO':['C2H5OH+CuO=CH3CHO+Cu+H2O','CH3CHO','нагрев'],
  'CH3CHO|H2':['CH3CHO+H2=C2H5OH','C2H5OH','нагрев, катализатор Ni'],'CH3CHO|O2':['2CH3CHO+O2=2CH3COOH','CH3COOH','катализатор'],'CH3COOH|C2H5OH':['CH3COOH+C2H5OH=CH3COOC2H5+H2O','CH3COOC2H5','концентрированная H2SO4, нагрев'],'CH3COOC2H5|H2O':['CH3COOC2H5+H2O=CH3COOH+C2H5OH','CH3COOH','немного H2SO4, нагрев'],
  'CH4|t':['2CH4=C2H2+3H2','C2H2','1500 °C'],'C2H2|H2':['C2H2+H2=C2H4','C2H4','нагрев, катализатор'],'C2H2|H2O':['C2H2+H2O=CH3CHO','CH3CHO','соли ртути']},
 start:l=>({f:l.from,eq:'',no:0}),
 act(s,x,l){if(x==='0'){s.f=l.from;s.eq='';s.no=0}else{const w=this.W[s.f+'|'+x.slice(1)];s.no=!w;s.eq=w||'';if(w)s.f=w[1]}},
 ui:(s,l)=>pk('Что добавить',l.rs.map(r=>b('r'+r,r==='t'?'Сильно нагреть':'+ '+F(r))).join(''))+pk('Начать заново',b('0','Сначала',{off:s.f===l.from&&!s.no})),
 msg(s){const n=Org.mol(s.f).n;return(s.eq?`<p class="eqs">${F(s.eq[0]).replace(/\+/g,' + ').replace('=',' → ')}</p>`:'')+P(s.eq&&s.eq[2]?`Условия: ${F(s.eq[2])}.`:'',s.no?'С этим веществом нужного превращения нет. Попробуй другое.':'',`Сейчас у тебя ${n} ${F(s.f)}.`)},
 ok:(s,g)=>s.f===g.f&&!!s.eq,
 path(a,b,rs){const q=[[a,[]]],seen=new Set([a]);while(q.length){const[f,p]=q.shift();for(const r of rs){const w=this.W[f+'|'+r];if(!w)continue;if(w[1]===b)return[...p,r];if(!seen.has(w[1])){seen.add(w[1]);q.push([w[1],[...p,r]])}}}return null},
 tip(s,g,l){const nx=r=>r==='t'?'«Сильно нагреть»':`«+ ${F(r)}»`;if(s.f===g.f&&!s.eq)return'Начни заново и пройди дорогу: нажми «Сначала».';const p=this.path(s.f,g.f,l.rs);if(!p)return'Отсюда дороги нет. Нажми «Сначала».';return`Нажми ${nx(p[0])}.`},
 d3:s=>'org:'+s.f,pic:s=>Pics.draw('org:'+s.f)},

// аминокислоты сцепляются: каждая новая связь даёт молекулу воды
pept:{
 A:{g:['Гли','глицин',''],a:['Ала','аланин','(C)']},
 start:()=>({q:[]}),act(s,x){if(x==='0')s.q=[];else s.q.push(x[1])},
 spec(s){return s.q.map(k=>`NC${this.A[k][2]}C(=O)`).join('')+'O'},nm(s){return s.q.map(k=>this.A[k][0]).join('–')},
 tip(s,g){if(g.n)return s.q.length>g.n?'Нажми «Сначала».':'Нажми «Глицин» или «Аланин».';const w=g.f.split('–'),h=this.nm(s);if(h&&!g.f.startsWith(h))return`Нажми «Сначала»: нужна цепочка ${g.f}.`;const k=Object.keys(this.A).find(k=>this.A[k][0]===w[s.q.length]);return`Нажми «${up(this.A[k][1])}».`},
 ui:s=>pk('Добавить аминокислоту',Object.entries(L.pept.A).map(([k,a])=>b('a'+k,up(a[1]),{off:s.q.length>2})).join(''))+pk('Начать заново',b('0','Сначала',{off:!s.q.length})),
 msg(s){const n=s.q.length;return n?`<p class="eqs">${this.nm(s)}</p>`+P(n>1?`Пептидных связей: ${n-1}. Молекул воды выделилось: ${n-1}.`:'Пока это одна аминокислота. Добавь следующую.',n>1?'Связь между аминокислотными остатками называется пептидной, или амидной, связью.':''):P('Выбери первую аминокислоту.')},
 ok(s,g){return g.f?this.nm(s)===g.f:s.q.length===g.n},
 d3(s){return s.q.length?`org:~${this.spec(s)}@${this.nm(s)}`:'org:NH2CH2COOH,CH3CHNH2COOH'},pic(s){return Pics.draw(this.d3(s))}},

// ---------- 11 класс ----------
// распад ядер: i какое ядро, d распалось, t сколько периодов прошло
decay:{
 D:{Ra:['Радий-226',88,226,'α','Rn',86,222],C:['Углерод-14',6,14,'β','N',7,14],I:['Иод-131',53,131]},
 start:()=>({i:'Ra',d:0,t:0,no:''}),
 act(s,x){s.no='';if(x[0]==='f'){s.i=x.slice(1);s.d=s.t=0}else if(x==='t')s.t=Math.min(6,s.t+1);else if(x==='0')s.t=s.d=0;else if(x===this.D[s.i][3])s.d=1;else s.no=s.i==='Ra'?'Так радий не распадается. Его ядро слишком тяжёлое, ему нужно сбросить сразу четыре частицы.':'Так углерод-14 не распадается. У него просто лишний нейтрон: он превращается в протон.'},
 tip(s,g){const w=g.n?'I':g.f;if(s.i!==w)return`Нажми «${this.D[w][0]}».`;if(g.n)return s.t<g.n?'Нажми «Подождать 8 суток».':'Нажми «Сначала».';return'Выбери вид распада: «α-распад» или «β-распад».'},
 ui(s){return pk('Ядро',Object.entries(this.D).map(([k,d])=>b('f'+k,d[0],{on:k===s.i})).join(''))+(s.i==='I'?pk('Время',b('t','Подождать 8 суток',{off:s.t>5})+b('0','Сначала',{off:!s.t})):pk('Вид распада',b('α','α-распад',{off:!!s.d})+b('β','β-распад',{off:!!s.d})+b('0','Вернуть ядро',{off:!s.d})))},
 msg(s){const d=this.D[s.i];if(s.i==='I')return`<p class="eqs">Прошло ${s.t*8} ${pl(s.t*8,['сутки','суток','суток'])}</p>`+P(`Осталось ${ru(100/2**s.t)} % ядер иода-131.`,s.t?'За каждые 8 суток распадается половина ядер, которые ещё остались.':'','Период полураспада — это время, в течение которого распадается половина исходного количества ядер радиоактивного элемента. У иода-131 он около 8 суток.');
  const nu=(a,z,e)=>`<sup>${a}</sup><sub>${z}</sub>${e}`;return(s.d?`<p class="eqs">${nu(d[2],d[1],s.i)} → ${nu(d[6],d[5],d[4])} + ${s.i==='Ra'?nu(4,2,'He'):'e<sup>−</sup>'}</p>`:'')+P(s.no||(s.d?s.i==='Ra'?'Улетела α-частица: 2 протона и 2 нейтрона. Радий стал радоном.':'Нейтрон превратился в протон и выбросил электрон. Углерод стал азотом.':`В ядре ${d[1]} ${pl(d[1],['протон','протона','протонов'])} и ${d[2]-d[1]} ${pl(d[2]-d[1],['нейтрон','нейтрона','нейтронов'])}. Какую частицу оно выбросит?`))},
 ok:(s,g)=>g.n?s.i==='I'&&s.t===g.n:s.i===g.f&&!!s.d,
 pic(s){const d=this.D[s.i];if(s.i==='I'){const n=64/2**s.t;return Array.from({length:64},(_,i)=>{const on=(i*37)%64<n;return`<circle cx="${40+(i%8)*40}" cy="${32+Math.floor(i/8)*36}" r="13" fill="${on?'#c9a6ff':'#ffffff90'}" stroke="${on?'#fff':'#5d80ab80'}" stroke-width="1.5"/>`}).join('')+txt(180,330,s.t?`Из 64 атомов осталось ${n}`:'64 атома иода-131',{s:20,c:YE})}
  const Z=s.d?d[5]:d[1],A=s.d?d[6]:d[2],r=s.i==='Ra'?7:15;let pp=Z,nn=A-Z,h='';for(let i=0;i<A;i++){const g=i*2.39996,q=r*1.02*Math.sqrt(i),p=nn<=0||pp>0&&pp/(pp+nn)>=Z/A;if(p)pp--;else nn--;h+=`<circle cx="${(150+q*Math.cos(g)).toFixed(1)}" cy="${(158+q*Math.sin(g)).toFixed(1)}" r="${r}" fill="${p?'#ff4f7d':'#c7d3de'}" stroke="#00000055"/>`}
  return h+(s.d?s.i==='Ra'?[[0,0],[17,0],[0,17],[17,17]].map(([x,y],i)=>`<circle cx="${306+x}" cy="${60+y}" r="10" fill="${i%3?'#c7d3de':'#ff4f7d'}" stroke="#00000055"/>`).join('')+txt(314,122,'α'):el(318,70,YE,9)+txt(318,112,'e⁻'):'')+txt(150,318,s.d?{Rn:'Радон-222',N:'Азот-14'}[d[4]]:d[0],{s:24,w:900,c:YE})}},

// электроны после аргона: сначала 4s, потом 3d
cfg:{
 N:['Ar','K','Ca','Sc','Ti','V'],NM:['аргон','калий','кальций','скандий','титан','ванадий'],
 start:()=>({s:0,d:0,no:''}),z:s=>18+s.s+s.d,
 act(s,x){s.no='';if(x==='0'){s.s=s.d=0;return}if(this.z(s)>=23){s.no='Дальше порядок иногда нарушается. Остановимся на ванадии.';return}
  if(x==='4s'){if(s.s<2)s.s++;else s.no='На 4s уже двое, мест больше нет.'}else if(x==='3d'){if(s.s<2)s.no='Рано. Энергия 4s чуть ниже, чем 3d: сначала заполни 4s.';else s.d++}else s.no=s.s<2?'Рано. Сначала заполни 4s.':'Рано. После 4s идёт 3d, на нём 10 мест.'},
 tip(s,g){const z=this.z(s);if(z>g.z)return'Нажми «Вернуться к аргону».';return s.s<2?'Нажми «Электрон на 4s».':'Нажми «Электрон на 3d».'},
 ui:s=>pk('Куда поместить следующий электрон',['4s','3d','4p'].map(x=>b(x,'Электрон на '+x)).join(''))+pk('Начать заново',b('0','Вернуться к аргону',{off:!s.s})),
 cf:s=>'[Ar]'+(s.d?'3d'+'⁰¹²³'[s.d]:'')+(s.s?'4s'+'⁰¹²'[s.s]:''),
 msg(s){const z=this.z(s),i=z-18;return`<p class="eqs">№ ${z}, ${this.N[i]}: ${this.cf(s)}</p>`+P(s.no||(i?`Это ${this.NM[i]}. Последний электрон на ${s.d?'3d':'4s'}, значит, это ${s.d?'d':'s'}-элемент.`:'18 электронов аргона уже на местах. Куда пойдёт девятнадцатый?'))},
 ok(s,g){return this.z(s)===g.z},
 pic(s){const R=[['3s',1,262,2],['3p',3,222,6],['4s',1,164,s.s],['3d',5,112,s.d],['4p',3,60,0]];return R.map(([n,k,y,c])=>{const X={s:70,p:122,d:196}[n[1]];return txt(X-12,y+21,n,{a:'end',s:19,c:YE})+Array.from({length:k},(_,i)=>{const a=c>i,q=c>k+i,x=X+i*31;return`<rect x="${x}" y="${y}" width="28" height="30" rx="6" fill="${a?'#fff':'#ffffff80'}" stroke="#5d80ab" stroke-width="2"/>`+(a?`<path d="M${x+(k===1||n==='3p'?9:14)} ${y+25}V${y+6}m-4 5l4 -5l4 5" fill="none" stroke="#1577d1" stroke-width="2.6"/>`:'')+(q?`<path d="M${x+19} ${y+5}v19m-4 -5l4 5l4 -5" fill="none" stroke="#e0356f" stroke-width="2.6"/>`:'')}).join('')}).join('')+`<path d="M24 296V44m-8 12l8 -12l8 12" fill="none" stroke="#1577d1" stroke-width="4" stroke-linecap="round"/>`+txt(180,28,'выше — больше энергия',{s:16,c:BL})+txt(300,322,this.N[this.z(s)-18],{s:40,w:900,c:YE})}},

// шар с газом: плотность по воздуху
fly:{
 G:{H2:[2,'водород','горит'],He:[4,'гелий','не горит'],CH4:[16,'метан','горит'],N2:[28,'азот','не горит'],O2:[32,'кислород','не горит, но поддерживает горение'],CO2:[44,'углекислый газ','не горит'],SO2:[64,'сернистый газ','не горит, ядовит']},
 start:()=>({f:'N2'}),act(s,x){s.f=x},
 tip(s){return s._n?'Выбери другой газ: смотри на D и на то, горит ли газ.':'Нажми на газ внизу.'},
 ui(s){return pk('Чем надуть шар',Object.entries(this.G).map(([f,g])=>b(f,`${up(g[1])} ${F(f)}`,{on:f===s.f})).join(''))},
 msg(s){const g=this.G[s.f],D=g[0]/29;return`<p class="eqs">D<sub>возд</sub>(${F(s.f)}) = M(${F(s.f)}) / M(возд.) = ${g[0]} / 29 ≈ ${ru(D)}</p>`+P('D — относительная плотность газа по воздуху: показывает, во сколько раз газ тяжелее воздуха. Средняя молярная масса воздуха 29 г/моль.',D<.9?'Легче воздуха: шар летит вверх.':D<1.15?'Почти как воздух. Оболочка тянет вниз, шар лежит.':'Тяжелее воздуха: шар падает на пол.',`Этот газ ${g[2]}.`)},
 ok:(s,g)=>s.f===g.f,
 pic(s){const m=this.G[s.f][0],y=m<20?58+m*2.6:m<30?196:212+m*.3;return floor+`<path d="M20 322H340" stroke="#b98a52" stroke-width="10" stroke-linecap="round"/>`+balloon(150,y,48,{H2:'#ff8fb8',He:YE,CH4:'#7fd8ff',N2:'#9fb0ff',O2:'#ff9d85',CO2:'#b9c6d4',SO2:'#e0d36a'}[s.f])+txt(150,y+9,sv(s.f),{s:26,w:900,c:DK})+[40,120,200,280].map(q=>`<path d="M300 ${q}h16" stroke="#5d80ab90" stroke-width="3"/>`).join('')+(m<20?`<path d="M236 ${y+26}V${y-22}m-11 12l11 -12l11 12" fill="none" stroke="${RO}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`:m>30&&m!==32?`<path d="M236 ${y-26}V${y+22}m-11 -12l11 12l11 -12" fill="none" stroke="${RO}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`:'')}},

// форма молекул: угол и полюса
geom:{
 G:{CH4:['109,5°','тетраэдр: пирамидка с атомом в центре',0,'Связи слегка полярные, но тянут в разные стороны поровну. Полюсов нет.'],NH3:['107°','треугольная пирамида',1,'У азота осталась своя пара электронов. Молекула — диполь.'],H2O:['104,5°','уголок',1,'У кислорода две свои пары, они поджимают связи. Молекула — диполь.'],H2S:['92°','уголок, почти прямой',1,'Молекула — диполь, но слабее воды.'],CO2:['180°','прямая палочка',0,'Обе связи полярные, но тянут в противоположные стороны. Полюсов нет.']},
 start:()=>({f:'CH4'}),act(s,x){s.f=x},
 tip(s){return s._n?'Выбери другую молекулу и посмотри на валентный угол.':'Нажми на молекулу внизу.'},
 ui(s){return pk('Молекула',Object.keys(this.G).map(f=>b(f,`${up(Pics.NM[f]||f)} ${F(f)}`,{on:f===s.f})).join(''))},
 msg(s){const g=this.G[s.f];return`<p class="eqs">${F(s.f)}: валентный угол ${g[0]}</p>`+P(up(g[1])+'.',g[3],'Угол, образованный направлениями химических связей, исходящими из одного атома, называют валентным углом.')},
 ok:(s,g)=>s.f===g.f,d3:s=>'mols:'+s.f,pic:s=>Pics.draw('ang:'+s.f)},

// электронный баланс: сколько отдали и сколько приняли
ebal:{
 R:{'Al+O2':['Al⁰ − 3e⁻ = Al⁺³',3,'O₂⁰ + 4e⁻ = 2O⁻²',4,'4Al+3O2=2Al2O3','алюминий','кислород'],'Fe+Cl2':['Fe⁰ − 3e⁻ = Fe⁺³',3,'Cl₂⁰ + 2e⁻ = 2Cl⁻¹',2,'2Fe+3Cl2=2FeCl3','железо','хлор'],'NH3+O2':['N⁻³ − 5e⁻ = N⁺²',5,'O₂⁰ + 4e⁻ = 2O⁻²',4,'4NH3+5O2=4NO+6H2O','азот','кислород'],'H2S+SO2':['S⁻² − 2e⁻ = S⁰',2,'S⁺⁴ + 4e⁻ = S⁰',4,'2H2S+SO2=3S+2H2O','сера в H₂S','сера в SO₂'],'Cu+HNO3к':['Cu⁰ − 2e⁻ = Cu⁺²',2,'N⁺⁵ + e⁻ = N⁺⁴',1,'Cu+4HNO3=Cu(NO3)2+2NO2+2H2O','медь','азот'],'Cu+HNO3':['Cu⁰ − 2e⁻ = Cu⁺²',2,'N⁺⁵ + 3e⁻ = N⁺²',3,'3Cu+8HNO3=3Cu(NO3)2+2NO+4H2O','медь','азот']},
 start:()=>({i:0,m:[1,1]}),
 act(s,x){if(x[0]==='s'){s.i=+x[1];s.m=[1,1]}else{const i=+x[0];s.m[i]=Math.max(1,Math.min(6,s.m[i]+(x[1]==='+'?1:-1)))}},
 tip(s,g,l){if(s.i!==g.r)return`Нажми «Реакция ${g.r+1}».`;const{r,a,c}=this.q(s,l);return a<c?`Нажми «+» в строке ${r[0]}: отдано меньше, чем принято.`:a>c?`Нажми «+» в строке ${r[2]}: принято меньше, чем отдано.`:'Нажми «−» в обеих строках: числа можно сократить.'},
 ui(s,l){const r=this.R[l.rx[s.i]];return(l.rx.length>1?pk('Реакция',l.rx.map((q,i)=>b('s'+i,'Реакция '+(i+1),{on:i===s.i})).join('')):'')+`<p class="note">Сколько раз взять каждую строку:</p><div class="stps">${step(r[0],s.m[0],'0',1,6,'сколько раз отдаёт '+r[5])}${step(r[2],s.m[1],'1',1,6,'сколько раз берёт '+r[6])}</div>`},
 q(s,l){const r=this.R[l.rx[s.i]],a=r[1]*s.m[0],c=r[3]*s.m[1];return{r,a,c,ok:a===c&&!(s.m[0]%2===0&&s.m[1]%2===0)&&!(s.m[0]%3===0&&s.m[1]%3===0)}},
 msg(s,l){const{r,a,c,ok}=this.q(s,l);return(ok?`<p class="eqs">${F(r[4]).replace(/\+/g,' + ').replace('=',' = ')}</p>`:'')+P(`Восстановитель (${r[5]}) отдал электронов: ${a}. Окислитель (${r[6]}) принял: ${c}.`,ok?'Поровну! Это электронный баланс: сколько электронов отдал восстановитель, столько принял окислитель. Эти числа и стали коэффициентами.':a===c?'Поровну, но числа можно сократить.':'')},
 ok(s,g,l){return s.i===g.r&&this.q(s,l).ok},
 pic(s,l){const{a,c,ok,r}=this.q(s,l),t=Math.max(-12,Math.min(12,(a-c)*2)),pan=(x,n,d,col)=>{const y=150+d*t*2.6,k=Math.min(n,24);return`<path d="M${x} ${128+d*t*2}L${x-50} ${y+60}M${x} ${128+d*t*2}L${x+50} ${y+60}" stroke="#7d93ab" stroke-width="3"/><path d="M${x-62} ${y+60}H${x+62}Q${x+50} ${y+86} ${x} ${y+86}T${x-62} ${y+60}Z" fill="#8fa3b5"/>`+Array.from({length:k},(_,i)=>el(x-40+(i%6)*16,y+50-Math.floor(i/6)*14,col,6.5)).join('')};
  return`<path d="M180 70V300" stroke="#7d93ab" stroke-width="8"/><ellipse cx="180" cy="306" rx="60" ry="9" fill="#8fa3b5"/><path d="M90 ${128-t*2*-1}L270 ${128-t*2}" stroke="#7d93ab" stroke-width="7" stroke-linecap="round"/>`+pan(90,a,1,YE)+pan(270,c,-1,ok?'#a5e887':BL)+txt(90,40,'отдали: '+a,{s:20,c:YE})+txt(270,40,'приняли: '+c,{s:20,c:ok?'#a5e887':BL})}},

// тепло реакции: рвём старые связи, строим новые
heat:{
 R:[['H2+Cl2=2HCl',[['H–H',436,1],['Cl–Cl',242,1]],['H–Cl',431,2],'H2+Cl2','2HCl'],['N2+O2=2NO',[['N≡N',945,1],['O=O',494,1]],['N–O в молекуле NO',632,2],'N2+O2','2NO']],
 start:()=>({i:0,p:0}),act(s,x){if(x[0]==='s'){s.i=+x[1];s.p=0}else if(x==='0')s.p=0;else if(x==='b')s.p=1;else s.p=2},
 e(s){const r=this.R[s.i],A=r[1].reduce((q,x)=>q+x[1]*x[2],0),B=r[2][1]*r[2][2];return{r,A,B,Q:B-A}},
 tip(s,g){if(s.i!==g.r)return`Нажми «${F(this.R[g.r][0]).replace('=',' = ').replace('+',' + ')}».`;return s.p?'Нажми «Построить новые».':'Нажми «Разорвать старые связи».'},
 ui(s){return pk('Реакция',this.R.map((r,i)=>b('s'+i,F(r[0]).replace('=',' = ').replace('+',' + '),{on:i===s.i})).join(''))+pk('Шаги',b('b','Разорвать старые связи',{off:s.p>0})+b('m','Построить новые',{off:s.p!==1})+b('0','Сначала',{off:!s.p}))},
 msg(s){const{r,A,B,Q}=this.e(s),sg=q=>q<0?'−'+-q:'+'+q;return(s.p===2?`<p class="eqs">Q = Q<sub>1</sub> + Q<sub>2</sub> = −${A}&nbsp;кДж + ${B}&nbsp;кДж = ${sg(Q)}&nbsp;кДж</p><p class="eqs">${F(r[0]).replace(/\+/g,' + ').replace('=',' = ')} ${Q<0?'−':'+'} ${Math.abs(Q)}&nbsp;кДж</p>`:'')+P(s.p===0?'Молекулы целые. Чтобы началась реакция, старые связи надо разорвать.':s.p===1?`На разрыв связей затрачено ${r[1].map(x=>x[1]).join(' + ')} = ${A} кДж: Q<sub>1</sub> = −${A} кДж. Атомы свободны.`:`При образовании ${r[2][2]} моль связей ${r[2][0]} выделилось ${r[2][1]} · ${r[2][2]} = ${B} кДж: Q<sub>2</sub> = ${B} кДж. `+(Q>0?'Реакция экзотермическая: теплота выделяется.':'Реакция эндотермическая: теплота поглощается.'),s.p===2?'Тепловой эффект реакции — это количество теплоты Q, выделяющейся или поглощающейся в ходе превращения, если количества реагентов (моль) соответствуют стехиометрическим коэффициентам уравнения реакции.':'')},
 ok:(s,g)=>s.i===g.r&&s.p===2,
 pic(s){const{r,A,B,Q}=this.e(s),k=.145,bar=(x,v,c,t,on)=>`<rect x="${x-46}" y="${286-(on?v*k:0)}" width="92" height="${on?v*k:0}" rx="8" fill="${c}"/>`+(on?txt(x,276-v*k,v,{s:22,w:900}):'')+txt(x,310,t,{s:16}),at=s.p===1?r[1].flatMap(x=>x[0]==='H–H'?['H','H']:x[0]==='Cl–Cl'?['Cl','Cl']:x[0]==='N≡N'?['N','N']:['O','O']):[];
  return(s.p===0?Pics.mol(r[3].split('+')[0],90,120,1.35)+txt(176,130,'+',{s:30})+Pics.mol(r[3].split('+')[1],264,120,1.35):s.p===1?at.map((e,i)=>Pics.ball(300,60+i*62,e,.95)).join(''):[70,132].map(y=>Pics.mol(r[4].slice(1),300,y,1)).join('')+txt(300,206,(Q>0?'+':'−')+Math.abs(Q)+' кДж',{s:19,c:YE,w:900}))+(s.p?bar(70,A,'#ff8fb8','потратили',1)+bar(184,B,'#a5e887','получили',s.p===2):'')+`<path d="M20 288H${s.p?236:340}" stroke="#5d80ab" stroke-width="3"/>`}},

// скорость: m 'met' металл и кислота; иначе кусок мела в кислоте
rate:{
 T:{Mg:[12,90],Zn:[240,2700],Fe:[1200,14400]},
 start:l=>l.m==='met'?{a:'Zn',b:'HCl'}:{t:2,c:1,z:0},
 act(s,x){if(x[0]==='a')s.a=x.slice(1);else if(x[0]==='b')s.b=x.slice(1);else if(x==='t+')s.t++;else if(x==='t-')s.t--;else if(x[0]==='c')s.c=+x[1];else s.z=+x[1]},
 sec(s){return s.a?this.T[s.a][s.b==='HCl'?0:1]:600/2**(s.t-2)/s.c/(s.z?5:1)},
 tm(q){return q<60?`${ru(q)} ${pl(Math.round(q),['секунда','секунды','секунд'])}`:q<3600?`${ru(q/60)} мин`:`${ru(q/3600)} ч`},
 tip(s,g){if(g.a)return'Попробуй другие металл и кислоту и сравни время.';const q=this.sec(s);return g.max?`Сейчас мел исчезнет примерно за ${this.tm(q)}. Нужно быстрее: нагрей, возьми кислоту с большей концентрацией или мел крошкой.`:`Сейчас мел исчезнет примерно за ${this.tm(q)}. Нужно медленнее: охлади, возьми кислоту с меньшей концентрацией или мел куском.`},
 ui(s){return s.a?pk('Металл',Object.keys(this.T).map(f=>b('a'+f,`${up(Chem.info(f).name)} ${f}`,{on:f===s.a})).join(''))+pk('Кислота',b('bHCl','Соляная HCl',{on:s.b==='HCl'})+b('bу','Уксусная CH<sub>3</sub>COOH',{on:s.b!=='HCl'}))
  :`<div class="stps"><div class="stp"><span>Температура</span>${b('t-','−',{off:s.t<=0,l:'Холоднее на 10 градусов'})}<b>${s.t*10} °C</b>${b('t+','+',{off:s.t>=6,l:'Горячее на 10 градусов'})}</div></div>`+pk('Кислота',b('c1','Обычная кислота',{on:s.c===1})+b('c2','Концентрация вдвое больше',{on:s.c===2}))+pk('Мел',b('z0','Мел куском',{on:!s.z})+b('z1','Мел крошкой',{on:!!s.z}))},
 msg(s){const q=this.sec(s);return`<p class="eqs">${s.a?'Металл':'Мел'} исчезнет примерно за ${this.tm(q)}</p>`+P(s.a?s.b==='HCl'?'Соляная кислота сильная: в ней много ионов H⁺.':'Уксусная кислота слабая: ионов H⁺ мало, реакция ленивая.':`Мел: ${s.z?'крошкой':'куском'}. На каждые 10 °C эта реакция ускоряется вдвое.`,'Числа примерные, для сравнения.','Скорость химической реакции — это изменение концентрации вступающего в реакцию или образующегося в ней вещества в единицу времени.')},
 ok(s,g){const q=this.sec(s);return g.a?s.a===g.a&&s.b===g.b:g.max?q<=g.max:q>=g.min},
 pic(s){const q=this.sec(s),n=Math.max(2,Math.min(34,Math.round(46-Math.log2(q)*4))),c=s.a?{Mg:'#dfe6ec',Zn:'#aebccb',Fe:'#7f8b99'}[s.a]:'#fff';return floor+`<path d="M96 96V284Q96 306 118 306H242Q264 306 264 284V96" fill="#ffffffa8" stroke="#5d80ab" stroke-width="6" stroke-linecap="round"/><path d="M99 146H261V284Q261 303 242 303H118Q99 303 99 284Z" fill="${s.a?s.b==='HCl'?'#bfe3f7':'#e9efc8':s.c===2?'#9fd0f2':'#cfe8f7'}" opacity=".9"/>`+(s.a||!s.z?`<rect x="146" y="252" width="68" height="46" rx="${s.a?4:12}" fill="${c}" stroke="#0004" stroke-width="2"/>`:Array.from({length:20},(_,i)=>`<circle cx="${116+(i%10)*14}" cy="${296-Math.floor(i/10)*11}" r="6" fill="#fff" stroke="#0003"/>`).join(''))+Array.from({length:n},(_,i)=>`<circle class="bub" style="animation-delay:${-(i*.37)%2.2}s" cx="${112+(i*53)%136}" cy="${246-(i*71)%90}" r="${4+i%4}" fill="#ffffffc0" stroke="#6d8ba466"/>`).join('')+(s.a?txt(180,282,s.a,{s:22,c:DK,w:800}):s.t>2?flame(180,340):'')+txt(180,52,this.tm(q),{s:30,w:900,c:YE})+txt(180,78,'до конца реакции',{s:15})}},

// равновесие: доля продукта по таблицам для аммиака (%, смесь 1 : 3) и для SO3
eqm:{
 Y:{N:{T:[200,300,400,500,600],P:[10,50,100,300],Y:[[50.7,74.4,81.5,89.9],[14.7,39.4,52,71],[3.9,15.3,25.1,47],[1.2,5.6,10.6,26.4],[.5,2.3,4.5,13.8]],f:'NH3',eq:'N₂ + 3H₂ ⇄ 2NH₃ + Q',nm:'аммиака'},
  S:{T:[400,450,500,550,600],P:[1,5,10,25],Y:[[99.2,99.6,99.7,99.9],[97.5,98.9,99.2,99.5],[93.5,96.9,97.8,98.6],[85.6,92.9,94.9,96.7],[73.7,85.8,89.5,93.3]],f:'SO3',eq:'2SO₂ + O₂ ⇄ 2SO₃ + Q',nm:'оксида SO₃'}},
 start:()=>({t:3,p:0,k:0}),y(s,l){return this.Y[l.sys].Y[s.t][s.p]},
 act(s,x){if(x==='k')s.k=1-s.k;else s[x[0]]+=x[1]==='+'?1:-1},
 ui(s,l){const d=this.Y[l.sys];return`<div class="stps"><div class="stp"><span>Температура</span>${b('t-','−',{off:s.t<1,l:'Холоднее'})}<b>${d.T[s.t]} °C</b>${b('t+','+',{off:s.t>3,l:'Горячее'})}</div><div class="stp"><span>Давление, во сколько раз выше обычного</span>${b('p-','−',{off:s.p<1,l:'Меньше давление'})}<b>${d.P[s.p]}</b>${b('p+','+',{off:s.p>2,l:'Больше давление'})}</div></div>`+pk('Ускоритель',b('k','Катализатор',{on:!!s.k}))},
 tip(s,g,l){const d=this.Y[l.sys],y=this.y(s,l);if(g.min&&y<g.min)return`Сейчас доля ${d.nm} ${ru(y)} %, а нужно больше ${ru(g.min)} %. Меняй температуру и давление.`;return'Нажми «Катализатор».'},
 msg(s,l){const d=this.Y[l.sys],y=this.y(s,l);return`<p class="eqs">${d.eq}</p>`+P(`Объёмная доля ${d.nm} в смеси ${ru(y)} %. Давление в ${d.P[s.p]} ${pl(d.P[s.p],['раз больше','раза больше','раз больше'])} обычного.`.replace('Давление в 1 раз больше обычного.','Давление обычное.'),s.k?'Катализатор только приближает равновесие. Доля продукта та же. Катализаторы — это вещества, которые ускоряют химические реакции, но не входят в состав продуктов превращений.':s.t<3?'Без катализатора при такой температуре ждать придётся очень долго.':'','Химическое равновесие — это устойчивое состояние реакционной смеси, при котором прямая и обратная реакции протекают с одинаковой скоростью.')},
 ok(s,g,l){const y=this.y(s,l);return(!g.min||y>=g.min)&&(!g.max||y<=g.max)&&(!g.k||!!s.k)},
 pic(s,l){const d=this.Y[l.sys],y=this.y(s,l),n=Math.round(y/100*24),q=s.p*14;return`<path d="M84 60V300H276V60" fill="#ffffffa8" stroke="#5d80ab" stroke-width="6"/><rect x="88" y="${62+q}" width="184" height="20" rx="4" fill="#9fb0c2"/><rect x="170" y="14" width="20" height="${50+q}" fill="#9fb0c2"/>`+Array.from({length:24},(_,i)=>{const on=(i*7)%24<n;return`<circle cx="${110+(i%6)*28}" cy="${(112+q+Math.floor(i/6)*(150-q)/3).toFixed(1)}" r="10" fill="${on?YE:BL}" stroke="#0003"/>`}).join('')+(s.k?`<path d="M96 292h168" stroke="#2f9a4a" stroke-width="9" stroke-dasharray="10 5"/>`:'')+(s.t>2?flame(130,340)+flame(230,340):s.t>0?flame(180,340):'')+txt(318,130,ru(y)+' %',{s:20,w:900,c:YE})+txt(318,152,sv(d.f),{s:16,c:YE})+(s.k?txt(318,296,'катализ.',{s:13,c:'#a5e887'}):'')}},

// молярная концентрация: n моль медного купороса в объёме V
conc:{
 V:[.1,.2,.5,1],start:()=>({n:0,v:2}),act(s,x){if(x[0]==='v')s.v+=x[1]==='+'?1:-1;else s.n+=x[1]==='+'?1:-1},
 c(s){return s.n/10/this.V[s.v]},
 ui(s){return`<div class="stps"><div class="stp"><span>n(CuSO<sub>4</sub>), моль</span>${b('n-','−',{off:s.n<1,l:'Меньше соли'})}<b>${ru(s.n/10)}</b>${b('n+','+',{off:s.n>9,l:'Больше соли'})}</div><div class="stp"><span>V(р-ра), дм³</span>${b('v-','−',{off:s.v<1,l:'Меньше объём'})}<b>${ru(this.V[s.v])}</b>${b('v+','+',{off:s.v>2,l:'Больше объём'})}</div></div>`},
 msg(s){const c=this.c(s);return s.n?`<p class="eqs">c(CuSO<sub>4</sub>) = n(CuSO<sub>4</sub>) / V(р-ра) = ${ru(s.n/10)} моль / ${ru(this.V[s.v])} дм³ = ${ru(c)} моль/дм³</p>`+P(`Масса сульфата меди(II) CuSO<sub>4</sub>: m = n · M = ${ru(s.n/10)} моль · 160 г/моль = ${ru(s.n*16)} г.`,c>1.3?'Столько соли при комнатной температуре уже не растворится. Добавь объём.':'','Молярная концентрация c(X) вещества X — это величина, равная количеству этого вещества (моль) в единице объёма раствора.'):P('В колбе чистая вода. Добавь соль.')},
 tip(s,g){if(!s.n)return'Нажми «+» у n(CuSO<sub>4</sub>): добавь соль.';return`Сейчас c = ${ru(this.c(s))} моль/дм³, а нужно ${ru(g.c)} моль/дм³. Меняй n и V.`},
 ok(s,g){return near(this.c(s),g.c)},
 pic(s){const c=Math.min(this.c(s),1.4),h=[46,76,120,164][s.v],m=(a,d)=>Math.round(a+(d-a)*c/1.4);return floor+`<path d="M110 60V286Q110 308 132 308H228Q250 308 250 286V60" fill="#ffffffa8" stroke="#5d80ab" stroke-width="6" stroke-linecap="round"/><path d="M113 ${305-h}H247V286Q247 305 228 305H132Q113 305 113 286Z" fill="rgb(${m(207,20)},${m(232,104)},${m(247,206)})"/>`+[46,76,120,164].map((q,i)=>`<path d="M232 ${305-q}h15" stroke="#5d80ab" stroke-width="3"/>`+txt(262,311-q,ru(this.V[i]),{a:'start',s:15,c:i===s.v?YE:'#cfe0f5'})).join('')+txt(262,120,'дм³',{a:'start',s:15,c:'#cfe0f5'})+txt(180,40,s.n?ru(this.c(s))+' моль/дм³':'вода',{s:25,w:900,c:YE})}},

// шкала pH: кислота или щёлочь 0,1 моль/дм³, каждое разбавление в 10 раз
ph:{
 start:()=>({f:'w',k:0}),p:s=>s.f==='w'?7:s.f==='a'?Math.min(6,1+s.k):Math.max(8,13-s.k),
 act(s,x){if(x==='d')s.k++;else{s.f=x;s.k=0}},
 tip(s,g){const w=g.p<7?'a':'b',k=g.p<7?g.p-1:13-g.p;if(s.f!==w||s.k>k)return`Нажми «${w==='a'?'Соляная кислота':'Щёлочь NaOH'}».`;return'Нажми «Разбавить водой в 10 раз».'},
 ui:s=>pk('Что в стакане',b('w','Вода',{on:s.f==='w'})+b('a','Соляная кислота',{on:s.f==='a'})+b('b','Щёлочь NaOH',{on:s.f==='b'}))+pk('Разбавить',b('d','Разбавить водой в 10 раз',{off:s.f==='w'||s.k>4})),
 msg(s){const p=this.p(s);return`<p class="eqs">pH = ${p}</p>`+P(`c(H⁺) = 10<sup>−${p}</sup> моль/дм³.`,s.f==='w'?'Ионов H⁺ и OH⁻ поровну. Среда нейтральная.':s.f==='a'?'Ионов H⁺ больше, чем OH⁻. Среда кислая.':'Ионов OH⁻ больше, чем H⁺. Среда щелочная.',s.k?'Разбавили в 10 раз: pH сдвинулся на 1.':'','Водородный показатель pH — это мера концентрации в растворе катионов водорода H⁺, количественно выражающая кислотность раствора.')},
 ok(s,g){return this.p(s)===g.p},
 C:['#d7263d','#e8472f','#f46d25','#f99a1f','#fdc62b','#e6dc3c','#a9d14a','#5fbb57','#3fa38a','#3a8bb8','#3f6fc4','#4a55bd','#54429f','#5b3585','#5a2a6e'],
 pic(s){const p=this.p(s),X=q=>26+q*22;return`<path d="M110 50V206Q110 226 130 226H230Q250 226 250 206V50" fill="#ffffffa8" stroke="#5d80ab" stroke-width="6" stroke-linecap="round"/><path d="M113 96H247V206Q247 223 230 223H130Q113 223 113 206Z" fill="${this.C[p]}"/>`+txt(180,174,'pH '+p,{s:34,w:900,c:p>3&&p<7?DK:'#fff'})+this.C.map((c,i)=>`<rect x="${X(i)-11}" y="268" width="22" height="${i===p?36:26}" fill="${c}" stroke="${i===p?'#fff':'none'}" stroke-width="3"/>`).join('')+txt(X(p),258,'▼',{s:17,c:YE})+txt(22,326,'кислая',{a:'start',s:15})+txt(180,326,'нейтральная',{s:15})+txt(338,326,'щелочная',{a:'end',s:15})}},

// батарейка из двух металлов
cell:{
 E:{Mg:-2.37,Zn:-.76,Fe:-.44,Cu:.34,Ag:.8},start:()=>({a:'Cu',b:'Cu'}),act(s,x){s[x[0]]=x.slice(1)},
 U(s){return Math.abs(this.E[s.a]-this.E[s.b])},
 tip(s,g){if(g.a==='Zn')return'Нажми «Zn» у левой пластинки и «Cu» у правой.';return'Выбери два металла, которые дальше всего друг от друга в ряду активности.'},
 ui(s){return['a','b'].map((k,i)=>pk(i?'Правая пластинка':'Левая пластинка',Object.keys(this.E).map(f=>b(k+f,f,{on:s[k]===f,l:`${Chem.info(f).name}, ${i?'справа':'слева'}`})).join(''))).join('')},
 msg(s){const u=this.U(s),[m,n]=this.E[s.a]<this.E[s.b]?[s.a,s.b]:[s.b,s.a];return u?`<p class="eqs">Напряжение ${ru(u)} В</p>`+P(`${up(Chem.info(m).name)} активнее: отдаёт электроны и растворяется.`,`Электроны бегут по проводу к пластинке ${n}.`):P('Металлы одинаковые. Никто не отдаёт электроны другому, лампочка не горит.')},
 ok(s,g){const q=[s.a,s.b];return q.includes(g.a)&&q.includes(g.b)&&s.a!==s.b},
 pic(s){const u=this.U(s),C={Mg:'#dfe6ec',Zn:'#aebccb',Fe:'#7f8b99',Cu:'#d9814f',Ag:'#f2f6fa'},L={Cu:'#58aef0',Fe:'#bfe0b8'},c=(x,f,w)=>`<path d="M${x-52} 168H${x+52}V286Q${x+52} 302 ${x+36} 302H${x-36}Q${x-52} 302 ${x-52} 286Z" fill="${L[f]||'#cfe8f7'}" opacity=".9"/><path d="M${x-56} 134V286Q${x-56} 306 ${x-36} 306H${x+36}Q${x+56} 306 ${x+56} 286V134" fill="none" stroke="#5d80ab" stroke-width="5"/><rect x="${x-(w?9:15)}" y="104" width="${w?18:30}" height="170" rx="4" fill="${C[f]}" stroke="#0004" stroke-width="2"/>`+txt(x,330,f,{s:24,w:900,c:YE}),lo=this.E[s.a]<this.E[s.b];
  return`<path d="M88 104V56H156M272 104V56H204" fill="none" stroke="${u?AM:'#8ba0bb'}" stroke-width="5"/>`+(u?`<circle cx="180" cy="56" r="${28+u*14}" fill="#ffd447" opacity="${.2+u*.15}"/>`:'')+bulb(180,56,u>.3)+c(88,s.a,u&&lo)+c(272,s.b,u&&!lo)+`<path d="M134 214Q134 126 180 126T226 214" fill="none" stroke="#5d80ab" stroke-width="13" opacity=".75"/>`+(u?txt(lo?52:308,78,lo?'e⁻ →':'← e⁻',{s:20,c:BL}):'')}},

// ток через соль: твёрдую и расплавленную
melt:{
 D:{MgCl2:['Хлорид магния','Mg²⁺ + 2e⁻ = Mg','MgCl₂ = Mg + Cl₂','магний',714],NaCl:['Хлорид натрия','Na⁺ + e⁻ = Na','2NaCl = 2Na + Cl₂','натрий',801]},
 start:()=>({f:'MgCl2',h:0,c:0,dry:0}),act(s,x){if(x==='h')s.h=1-s.h;else if(x==='c'){s.c=1-s.c}else{s.f=x.slice(1);s.h=s.c=0}if(s.c&&!s.h)s.dry=1},
 tip(s,g){if(g.dry)return'Нажми «Включить ток», пока соль твёрдая.';if(s.f!==g.f)return`Нажми «${this.D[g.f][0]} ${F(g.f)}».`;return!s.h?'Нажми «Расплавить».':'Нажми «Включить ток».'},
 ui(s){return pk('Соль',Object.entries(this.D).map(([f,d])=>b('f'+f,`${d[0]} ${F(f)}`,{on:f===s.f})).join(''))+pk('Прибор',b('h',s.h?'Остудить':'Расплавить',{on:!!s.h})+b('c',s.c?'Выключить ток':'Включить ток',{on:!!s.c}))},
 msg(s){const d=this.D[s.f];return s.c&&s.h?`<p class="eqs">${d[2]}</p>`+P(`На катоде (−): ${d[1]}. Собирается ${d[3]}.`,'На аноде (+): 2Cl⁻ − 2e⁻ = Cl₂. Выделяется хлор.','Электролиз — это окислительно-восстановительный процесс, протекающий на электродах под действием постоянного электрического тока, проходящего через раствор или расплав электролита.'):P(s.c?'Соль твёрдая: ионы есть, но они стоят на местах. Тока нет.':s.h?`Соль расплавилась при ${d[4]} °C. Ионы свободны. Включи ток.`:'Твёрдая соль. Два стержня опущены в неё.')},
 ok:(s,g)=>g.dry?!!s.dry:s.f===g.f&&!!s.h&&!!s.c,
 pic(s){const on=s.c&&s.h,m=s.f.slice(0,2);return`<path d="M46 110V262Q46 282 66 282H294Q314 282 314 262V110" fill="none" stroke="#5d80ab" stroke-width="6"/><path d="M49 146H311V262Q311 279 294 279H66Q49 279 49 262Z" fill="${s.h?'#ff9d45':'#f2f6fa'}" opacity="${s.h?.75:.9}"/><path d="M96 112V48H150M264 112V48H210" fill="none" stroke="${on?AM:'#8ba0bb'}" stroke-width="4"/>${bulb(180,48,on)}<rect x="84" y="96" width="24" height="150" rx="4" fill="#59616b" stroke="#5d80ab"/><rect x="252" y="96" width="24" height="150" rx="4" fill="#59616b" stroke="#5d80ab"/>`+txt(70,100,'−',{s:30,c:BL})+txt(292,100,'+',{s:26,c:'#ff9d8a'})
  +(on?`<path d="M62 278Q96 232 130 278Z" fill="#e3e9ef" stroke="#0003"/>`+txt(96,273,m,{s:17,c:DK,w:800})+[0,1,2,3,4].map(i=>`<circle class="bub" style="animation-delay:${-i*.4}s" cx="${286+(i%2)*10}" cy="${230-i*18}" r="6" fill="#cfe87a"/>`).join('')+txt(330,160,'Cl₂',{s:17,c:'#cfe87a'}):'')+[[150,180],[206,214],[164,236]].map(([x,y])=>Pics.ionB(x,y,m+(m==='Mg'?'²⁺':'⁺'),16)).join('')+[[206,172],[152,208],[210,252]].map(([x,y])=>Pics.ionB(x,y,'Cl⁻',15)).join('')+(s.h?flame(120,338)+flame(240,338):'')+txt(180,312,s.h?'расплав':'твёрдая соль',{s:17})}},

// удобрения: сколько азота в мешке
fert:{
 D:{'NH4NO3':['Аммиачная селитра',28,80],'CO(NH2)2':['Карбамид',28,60],'(NH4)2SO4':['Сульфат аммония',28,132]},
 start:()=>({f:'NH4NO3',m:0}),act(s,x){if(x[0]==='f'){s.f=x.slice(1);s.m=0}else s.m=Math.max(0,Math.min(120,s.m+ +x))},n(s){const d=this.D[s.f];return s.m*d[1]/d[2]},
 tip(s,g){if(s.f!==g.f)return`Нажми «${this.D[g.f][0]}».`;const n=this.n(s);return`Сейчас азота ${ru(n)} кг, а нужно ${g.n} кг. Нажми «${n<g.n?'+':'−'}10 кг».`},
 ui(s){return pk('Удобрение',Object.entries(this.D).map(([f,d])=>b('f'+f,`${d[0]} ${F(f)}`,{on:f===s.f})).join(''))+pk('Сколько взять',[-10,10].map(x=>b(x,(x>0?'+':'−')+'10 кг',{off:x<0?!s.m:s.m>110})).join(''))},
 msg(s){const d=this.D[s.f],w=d[1]/d[2],w2=Math.round(w*100)/100,e=near(w,w2)?'=':'≈';return`<p class="eqs">ω(N) = 2 · Ar(N) / Mr(${F(s.f)}) = ${d[1]} / ${d[2]} ${e} ${ru(w2)}, или ${ru(w2*100)} %</p>`+P(`m(N) = m(удобрения) · ω(N) = ${s.m} кг · ${e==='='?ru(w2)+' =':d[1]+' / '+d[2]+' ≈'} ${ru(this.n(s))} кг.`,'ω(N) — массовая доля азота: какая часть массы удобрения приходится на азот.')},
 ok(s,g){return s.f===g.f&&near(this.n(s),g.n)},
 pic(s){const k=s.m/10,n=this.n(s),H=Math.min(190,n*9.5);return floor+Array.from({length:k},(_,i)=>{const x=30+(i%3)*62,y=276-Math.floor(i/3)*46;return`<rect x="${x}" y="${y}" width="56" height="42" rx="9" fill="#f2ead8" stroke="#c9b48a" stroke-width="2"/>`+txt(x+28,y+27,'10 кг',{s:14,c:DK})}).join('')+`<rect x="262" y="120" width="46" height="196" rx="10" fill="#ffffffa8" stroke="#5d80ab" stroke-width="4"/><rect x="265" y="${314-H}" width="40" height="${H}" rx="7" fill="#7aa8ff"/><path d="M254 ${314-133}h62" stroke="${RO}" stroke-width="4" stroke-dasharray="6 5"/>`+txt(285,104,'азот N',{s:17})+txt(250,314-128,'14',{a:'end',s:16,c:YE})+txt(130,40,s.m+' кг',{s:28,w:900,c:YE})}}
};

// ---------- рисунки загадок: u вещество, t выбранная проверка, win отгадано ----------
const who={
// углеводород: число атомов C и температура кипения
alk(u,log,t,win){const n=Chem.atoms(u.replace('изо-','')).C;return floor+`<path d="M150 60V120L92 286Q88 306 110 306H250Q272 306 268 286L210 120V60" fill="#ffffffa8" stroke="#5d80ab" stroke-width="5" stroke-linejoin="round"/><rect x="144" y="40" width="72" height="24" rx="8" fill="#b98a52"/>`+(win?`<g transform="translate(90 150) scale(.5)">${Pics.stick(Org.MOLS[u][0],180,130,250,200)}</g>`:txt(180,252,'?',{s:72,w:900}))+(t==='углерод'?txt(180,28,'атомов C: '+n,{s:20,w:800,c:YE}):t==='кипение'?`<rect x="300" y="90" width="16" height="200" rx="8" fill="#ffffffa8" stroke="#5d80ab" stroke-width="3"/><rect x="303" y="${{C3H8:240,'изо-C4H10':205,C4H10:186,C5H12:130}[u]}" width="10" height="${288-{C3H8:240,'изо-C4H10':205,C4H10:186,C5H12:130}[u]}" rx="5" fill="#ff6b5e"/>`:'')},
gas(u,log,t,win){const m={H2:.5,N2:7,O2:8,CO2:11}[u],lab=win?sv(u):'?';
  if(t==='шар'){const y=by(u);return floor+balloon(180,y,62,'#9fb4c9')+txt(180,y+16,lab,{s:40,w:800})}
  return floor+(t==='весы'?'':'<g transform="translate(0 92)">')+`<path d="M150 96Q150 82 164 78V56H196V78Q210 82 210 96V214Q210 226 198 226H162Q150 226 150 214Z" fill="#9fb4c9" stroke="#5d80ab" stroke-width="3"/><rect x="160" y="42" width="40" height="16" rx="4" fill="#5d7287"/>`+txt(180,168,lab,{s:lab.length>2?26:40,w:800})+(t==='весы'?scalePic(null,0).replace(/>0 г</,`>${ru(m)} г<`):'</g>')},
atom(u,log,t,win){u=u.replace('°','');const l=layers(Z(u)),a=log.includes('слои')||win,o=log.includes('внешние')||win;
  return a||o?atomPic(180,172,150,0,0,a?l.map((k,i)=>i===l.length-1?(o?k:0):win?k:0):[l.at(-1)],win?{sym:u}:{hide:1}):`<circle cx="180" cy="172" r="130" fill="#ffffffa8"/>`+ball(180,172,40,'?','#fff')},
// молекула прячется в облаке, проверки открывают угол, полюса и свободные пары
molec(u,log,t,win){const G={CH4:[109.5,0,0],NH3:[107,1,1],H2O:[104.5,1,2],CO2:[180,0,0]}[u],a=G[0]/2*Math.PI/180;if(win)return Pics.draw('ang:'+u);
  return floor+'<ellipse cx="180" cy="156" rx="122" ry="98" fill="#ffffffa8"/>'+(log.includes('полюса')?G[1]?txt(180,44,'δ−',{s:28,c:BL})+txt(180,292,'δ+',{s:28,c:'#ffc44d'}):txt(180,292,'полюсов нет',{s:18}):'')+(log.includes('угол')?`<path d="M${180-74*Math.sin(a)} ${140+74*Math.cos(a)}L180 140L${180+74*Math.sin(a)} ${140+74*Math.cos(a)}" fill="none" stroke="${RO}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`:'')+(log.includes('пары')?Array.from({length:G[2]},(_,i)=>{const x=180+(G[2]>1?i?26:-26:0);return el(x-7,100)+el(x+7,100)}).join(''):'')+ball(180,140,24,'?','#fff')},
// прозрачные растворы: лакмус красит, лампочка показывает, много ли ионов, мел шипит в кислоте
clear(u,log,t,win){const lit=t==='лакмус',c=lit?{HCl:'#e8404f',CH3COOH:'#e8404f',NaOH:'#4a62d8',NaCl:'#8a5fc0'}[u]:'#cfe8f7',weak=u==='CH3COOH',acid=weak||u==='HCl',n=weak?5:22,G=weak?.25:.6;
  return floor+`<path d="M96 160H264V296Q264 312 248 312H112Q96 312 96 296Z" fill="${c}" opacity=".9"/>`
  +(t==='лампочка'?`<path d="M134 246V44H156M226 246V44H204" fill="none" stroke="${AM}" stroke-width="5"/><circle cx="180" cy="46" r="${weak?32:46}" fill="#ffd447" opacity="${G}"/>`+`<g opacity="${weak?.55:1}">${bulb(180,46,1)}</g>`+[134,226].map(x=>`<rect x="${x-9}" y="132" width="18" height="140" rx="3" fill="#4a5563" stroke="#0004" stroke-width="2"/>`).join(''):'')
  +(t==='мел'?`<rect x="146" y="278" width="68" height="26" rx="7" fill="#fff" stroke="#9fb0c0" stroke-width="2"/>`+(acid?Array.from({length:n},(_,i)=>`<circle cx="${128+(i*37)%104}" cy="${268-(i*53)%104}" r="${3+i%4}" fill="#fff" stroke="#6ea8cc" stroke-width="1.5"/>`).join(''):''):'')
  +`<path d="M84 106Q96 110 96 126V296Q96 312 112 312H248Q264 312 264 296V126Q264 110 276 106" fill="none" stroke="#5d80ab" stroke-width="6" stroke-linecap="round"/><rect x="${win?118:151}" y="200" width="${win?124:58}" height="50" rx="9" fill="#fff"/>`+txt(180,win?234:238,win?sv(u):'?',{s:win?24:36,w:800,c:DK})},
crystal(u,log,t,win){const c=win?Chem.info(u).col:'#8d97a3',heap=(x,y,w,h)=>`<path d="M${x-w} ${y}Q${x-w*.5} ${y-h*.8} ${x} ${y-h}Q${x+w*.5} ${y-h*.8} ${x+w} ${y}Z" fill="${c}" stroke="#00000033" stroke-width="1.5"/>`,q=(x,y,c)=>txt(x,y,win?sv(u):'?',{s:win?22:38,w:800,c:c||(win?DK:'#fff')});
  if(t==='вода')return floor+`<path d="M96 120H264V296Q264 312 248 312H112Q96 312 96 296Z" fill="#cfe8f7"/><clipPath id="wcr"><path d="M96 120H264V296Q264 312 248 312H112Q96 312 96 296Z"/></clipPath><g clip-path="url(#wcr)">${u==='NaCl'?'':heap(180,314,80,56)}</g><path d="M84 66Q96 70 96 86V296Q96 312 112 312H248Q264 312 264 296V86Q264 70 276 66" fill="none" stroke="#5d80ab" stroke-width="6" stroke-linecap="round"/>`+(u==='NaCl'?'':q(180,302));
  if(t==='нагрев')return floor+flame(180,322)+`<path d="M92 262H268" stroke="#7d93ab" stroke-width="5"/>`+(u==='S'?`<path d="M104 232Q180 222 256 232Q262 258 236 259H124Q98 258 104 232Z" fill="${win?'#d9a51b':'#6f7a86'}"/>`:heap(180,258,84,76))+`<path d="M92 218Q94 260 124 260H236Q266 260 268 218" fill="none" stroke="#5d80ab" stroke-width="5" stroke-linecap="round"/>`+(u==='S'?'':q(180,244));
  if(t==='ток')return floor+`<path d="M116 236H48V72H156M244 236H312V72H204" fill="none" stroke="${u==='Cu'?AM:'#8ba0bb'}" stroke-width="5"/>`+bulb(180,72,u==='Cu')+`<rect x="116" y="196" width="128" height="80" rx="8" fill="${c}" stroke="#00000040" stroke-width="2"/>`+q(180,win?243:250);
  if(t==='магнит')return floor+heap(180,310,84,u==='Fe'?30:76)+(u==='Fe'?`<path d="M118 152Q136 190 150 156L148 132H120ZM212 152Q226 192 242 154L240 132H212Z" fill="${c}"/>`:'')+`<path d="M118 140V92A62 62 0 0 1 242 92V140H212V92A32 32 0 0 0 148 92V140Z" fill="#e8404f"/><path d="M118 118H148V140H118ZM212 118H242V140H212Z" fill="#e9f1f8"/>`+q(180,u==='Fe'?308:298);
  return floor+`<path d="M130 70H230V270Q230 320 180 320Q130 320 130 270Z" fill="#5d4630" stroke="#5d80ab" stroke-width="4"/><rect x="138" y="46" width="84" height="28" rx="6" fill="#3d4a57"/>`+q(180,210,'#fff')}};

// ---------- степени окисления ----------
const AL=['Na','K','Li','Ag'],AE=['Mg','Ca','Ba','Zn'];
function ox(f){const a=Chem.atoms(f),k=Object.keys(a),o={};if(k.length===1)return{[k[0]]:0};
  if(k[1]==='H'&&k.length===2&&['Na','K','Ca'].includes(k[0]))return{[k[0]]:a.H,H:-1};// гидриды
  const ion=Chem.ION[f];
  for(const e of k)if(AL.includes(e))o[e]=1;else if(AE.includes(e))o[e]=2;else if(e==='Al')o[e]=3;else if(e==='O')o[e]=-2;else if(e==='H')o[e]=1;else if((e==='Fe'||e==='Cu')&&ion)o[e]=Chem.CAT[ion[0]][1];
  const un=k.filter(e=>!(e in o));if(un.length>1)return null;
  const sum=k.reduce((s,e)=>e in o?s+o[e]*a[e]:s,0);if(un.length)o[un[0]]=-sum/a[un[0]];else if(sum)return null;return o}
// кто отдал и кто взял: [элемент, было, стало, сколько электронов всего]
function redox(r){const L_={},out=[];for(const[,f]of r.l){const o=ox(f);if(!o)return null;for(const e in o)(L_[e]??=new Set()).add(o[e])}
  for(const[n,f]of r.p){const o=ox(f);if(!o)return null;for(const e in o)if(!L_[e].has(o[e])){if(L_[e].size>1)return null;const w=[...L_[e]][0];out.push([e,w,o[e],Math.abs(o[e]-w)*n*Chem.atoms(f)[e]])}}
  // простое вещество, элемент которого есть и в другом исходном: в SO2 + O2 электроны берёт O2
  for(const[n,f]of r.l){const a=Chem.atoms(f),[e]=Object.keys(a);if(Object.keys(a).length>1||out.some(x=>x[0]===e))continue;const v=[...new Set(r.p.map(x=>ox(x[1])[e]).filter(x=>x!=null))];if(v.length===1&&v[0])out.push([e,0,v[0],Math.abs(v[0])*n*a[e]])}return out}
const sg=x=>x>0?'+'+x:x<0?'−'+-x:'0';
function redoxHTML(r){const q=r&&r.ok&&redox(r);if(!q)return'';return q.length?`<ul class="obs">${q.sort((a,b)=>(b[2]-b[1])-(a[2]-a[1])).map(([e,a,b])=>`<li><b>${e}: ${sg(a)} → ${sg(b)}.</b> ${b>a?'Отдаёт электроны, это восстановитель.':'Принимает электроны, это окислитель.'}</li>`).join('')}</ul>`:'<ul class="obs"><li>Степени окисления не изменились: электроны никто не отдавал.</li></ul>'}

// ---------- подсказка сверху: что сделать дальше ----------
// тренажёр сам помнит сделанные шаги (s._d), только что сделанный (s._j) и число нажатий (s._n); tip(s, шаг, урок) говорит, что нажать для первого несделанного шага
for(const k in L){const o=L[k];if(!o.tip||k==='frac')continue;const st=o.start,ac=o.act,ms=o.msg;
 o.start=l=>Object.assign(st.call(o,l),{_d:[],_j:-1,_n:0});
 o.act=function(s,x,l){ac.call(o,s,x,l);s._n++;s._j=-1;l.g.forEach((g,i)=>{if(!s._d[i]&&o.ok(s,g,l)){s._d[i]=1;s._j=i}})};
 o.msg=function(s,l){const n=l.g.findIndex((g,i)=>!s._d?.[i]);let t=n<0?'Все шаги сделаны!':o.tip(s,l.g[n],l)||'';if(n>=0&&s._j>=0)t=`Шаг ${s._j+1} сделан! `+(/^(Нажми|Выбери|Насыпь|Сыпь|Добавь|Подбери|Теперь|Сейчас|Налей|Оставь)/.test(t)?t:`Переходи к шагу ${n+1}.`);return(t?`<p><b>${t}</b></p>`:'')+ms.call(o,s,l)}}

// ---------- светлое поле под рисунком: где предмет стоит, внизу стол (край стола на этой высоте) ----------
const TABLE={weigh:262,gas:292,stoich:262,hbal:262,sol:250,cur:262,corr:262,homo:270,tit:276,fly:300,rate:262,eqm:262,conc:262,cell:262,melt:240,ebal:262,fert:262,states:290,crystal:296,elem:268,heat:270};
// объёмные сцены тренажёров: d3(состояние, урок) → имя сцены из toy.js; плоский pic остаётся запасным
{const j=(...a)=>a.join('|'),C=f=>Chem.info(f)?.col||'#cfd9e2',D3={
 frac(s,l){const{e,c,m,t,f}=this.calc(s,l),N=this.now(s,l);if(!f)return'';return'frac3:'+j(e.join(','),c.join(','),e.map(x=>ru(AR[x])).join(';'),m.map(x=>pc(x/t)).join(';'),N&&N.set===s.i&&N.g.p!=null?N.g.p:'')},
 weigh:s=>'weigh3:'+j(s.f,s.m,C(s.f),s.m?'n '+appr(s.m/M(s.f))+' моль':'',L.weigh.liq(s.f)?1:''),
 gas:s=>'gas3:'+j(s.f,s.n,GC[s.f]||'#9aa9bb',M(s.f)<29?1:0,'V = '+ru(s.n*VM)+' дм³',s.n?`n = ${ru(s.n)} моль, m = ${ru(s.n*M(s.f))} г`:''),
 stoich(s,l){const c=this.calc(s,l),it=s.go?[[c.pf,c.pm,'получилось'],...[[c.x,c.la],[c.y,c.lb]].filter(q=>q[1]>1e-6).map(q=>[...q,'избыток'])]:[[c.x,s.m[0],''],[c.y,s.m[1],'']];return'bars3:'+it.map(([f,m,t])=>[Pics.sub(f)+(t?', '+t:''),'m = '+ru(m)+' г',m,f==='H2'?'#ffffff':f==='H2O'?'#4fb3ee':C(f)].join('~')).join(';')},
 atom:s=>'atom3:'+j(s.p,s.n,layers(s.e).join(','),'',`протонов ${s.p}, нейтронов ${s.n}, электронов ${s.e}`),
 shells(s){const k=Math.max(1,s.a.filter(Boolean).length);return'atom3:'+j(0,0,s.a.slice(0,k).join(','),s.f,'электроны по уровням: '+s.a.slice(0,k).join(', '))},
 pairs(s){return'pairs3:'+j(s.f,s.k,outer(s.f),this.need(s.f))},
 pull(s){return'pull3:'+j(s.a,s.b||'',s.b?bond(s.a,s.b):'',s.b?EN[s.b]-EN[s.a]:0,EN[s.a],s.b?EN[s.b]:'',s.b?up(this.BT[bond(s.a,s.b)]):'')},
 ions(s,l){const[m,x]=l.pairs[s.i];return'give3:'+j(m,x,s.a,s.c,s.k,outer(m),outer(x),`передано электронов: ${s.k}`)},
 sol(s){const c=this.c(s),p=Math.round(c.p*10)/10;return'sol3:'+j(s.w,Math.round(c.p),Math.round(c.rest),s.s?`w(соли) ${near(p,c.p)?'=':'≈'} ${ru(p)} %`:'чистая вода',`m(р-ра) = ${ru(c.m)} г`)},
 cur(s){const v=s.f?this.V[s.f]:null;return'cur3:'+j(v?.[1]||0,s.f==='sd'?1:0,s.f?1:0,v?v[0]:'')},
 ionq(s,l){const c=this.sp(s,l),f=q=>q.map(([n,g,z])=>{const k=g+':'+z;return(z?this.pl(k):Pics.sub(g))+(z&&s.x.includes(k)?'*':'')}).join(',');return'ionq3:'+f(c.L)+'>'+f(c.R)},
 corr(s){return'corr3:'+j(s.w,s.a,s.s,s.p,s.go?this.lv(s):0)},
 orbs:s=>`cells:1s${s.c[0]},2s${s.c[1]},2p${s.c[2]}`,
 homo(s){return'homo3:'+j(s.n,this.TK[s.n-1],this.st(s.n))},
 elem(s,l){const m=l.q[s.i][2],f=s.f;return'bars3:'+[['по задаче','M = '+m+' г/моль',m,'#59616b'],...(f?[[Pics.sub(f)+' — '+this.nm(f),'M = '+this.M(f)+' г/моль',this.M(f),'#ff86b4']]:[])].map(x=>x.join('~')).join(';')},
 dist(s){return'dist3:'+this.cur(s)},
 tit(s,l){return'tit3:'+j(s.v,l.v[s.i])},
 decay:s=>'decay3:'+j(s.i,s.d,s.t),
 cfg(s){return'cfg3:'+j(s.s,s.d,this.N[s.s+s.d]||'')},
 fly(s){return'gas3:'+j(s.f,1,{H2:'#ff8fb8',He:'#ffd447',CH4:'#7fd8ff',N2:'#9fb0ff',O2:'#ff9d85',CO2:'#b9c6d4',SO2:'#e8c95a'}[s.f]||'#cfd9e2',this.G[s.f][0]<29?1:0,'D ≈ '+ru(this.G[s.f][0]/29),`${up(this.G[s.f][1])} ${Pics.sub(s.f)}: D ≈ ${ru(this.G[s.f][0]/29)}, ${this.G[s.f][0]<29?'легче':'тяжелее'} воздуха`)},
 ebal(s,l){const q=this.q(s,l);return'ebal3:'+j(q.a,q.c,q.r[5],q.r[6])},
 heat(s){const{r,A,B}=this.e(s);return'bars3:'+[['разрыв',s.p>=1?'Q₁ = −'+A+' кДж':'?',s.p>=1?A:0,'#ff86b4'],['новые связи',s.p>=2?'Q₂ = '+B+' кДж':'?',s.p>=2?B:0,'#8fe04f']].map(x=>x.join('~')).join(';')},
 rate(s){const q=this.sec(s);return'rate3:'+j(Math.max(2,Math.min(34,Math.round(46-Math.log2(q)*4))),s.a||'',this.tm(q))},
 eqm(s,l){return'eqm3:'+j(Math.round(this.y(s,l)),s.p,s.k)},
 conc(s){return'conc3:'+j(ru(this.c(s)),s.v)},
 ph(s){return'ph3:'+this.p(s)},
 cell(s){return'cell3:'+j(s.a,s.b,ru(this.U(s)))},
 melt:s=>'melt3:'+j(s.f,s.h,s.c),
 fert(s){return'fert3:'+j(s.m/10,ru(this.n(s)))}};
for(const k in D3)if(L[k])L[k].d3=D3[k]}
// объёмные сцены загадок: (вещество, проверки, последняя проверка, отгадано) → имя сцены из toy.js
who.d3={gas(u,log,t,win){const f=win?u:'?';return t==='шар'?'gas3:'+[f,1,'#9fb4c9',M(u)<29?1:0,''].join('|'):'rgas3:'+[f,t==='весы'?ru({H2:.5,N2:7,O2:8,CO2:11}[u]):''].join('|')},
 atom(u,log,t,win){u=u.replace('°','');const l=layers(Z(u)),a=log.includes('слои')||win,o=log.includes('внешние')||win,L_=a||o?(a?l.map((k,i)=>i===l.length-1?(o?k:0):win?k:0):[l.at(-1)]):[];return'atom3:'+[0,0,L_.join(','),win?u:'?'].join('|')},
 molec:(u,log,t,win)=>win?'ang:'+u:'molec3:'+[u,['угол','полюса','пары'].map(x=>log.includes(x)?1:0).join('')].join('|'),
 clear(u,log,t,win){const weak=u==='CH3COOH';return'clear3:'+[t==='лакмус'?{HCl:'#e8404f',CH3COOH:'#e8404f',NaOH:'#4a62d8',NaCl:'#8a5fc0'}[u]:'',t||'',weak?1:0,weak||u==='HCl'?1:0,win?Pics.sub(u):'?'].join('|')},
 alk:(u,log,t,win)=>'alk3:'+[u,t||'',win?1:0,Chem.atoms(u.replace('изо-','')).C,{C3H8:-42,'изо-C4H10':-12,C4H10:-1,C5H12:36}[u]??''].join('|')};
for(const k in L)if(L[k].pic){const p=L[k].pic,o=L[k];o.pic=(...x)=>{const h=p.apply(o,x);return h.includes('class="scn"')?h:Pics.fond(h,TABLE[k])}}
for(const k in who)if(typeof who[k]==='function'){const p=who[k];who[k]=(...x)=>{const h=p.apply(who,x);return h.includes('class="scn"')?h:Pics.fond(h,h.includes('class="floor"')?262:0)}}

return{...L,who,M,AR,EL,layers,outer,ox,redox,redoxHTML,EN,bond};
})();
