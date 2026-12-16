// Сверка курса с химическим ядром. Запуск из любой папки: node tests/course-test.js (ключ -v печатает все опыты)
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const{Chem,Org,C,Labs,Terms,Pics,Pics3D}=new Function(['chem','org','terms','pics','pics3d','grade7','grade9','grade10','grade11','course','labs'].map(f=>rd(f+'.js')).join(';\n')+';return{Chem,Org,C:Course,Labs,Terms,Pics,Pics3D}')();
const V=process.argv.includes('-v'),say=(...x)=>V&&console.log(...x);
const rx=(a,b,h)=>C.own(a,b,h)||Chem.react(a,b,h),eq=r=>r.l.map(x=>(x[0]>1?x[0]:'')+x[1]).join('+')+'='+r.p.map(x=>(x[0]>1?x[0]:'')+x[1]).join('+');
let e=0,n=0;const bad=(...x)=>{e++;console.log('ОШИБКА',...x)},is=(ok,...x)=>{n++;if(!ok)bad(...x)},near=(a,b,d=1e-6)=>Math.abs(a-b)<d;
const by=Object.fromEntries(C.all.map(l=>[l.id,l])),text=l=>JSON.stringify(l.k||l.who);

// ---------- уроки ----------
const inf=f=>C.EX[f]||Chem.info(f),[G7,G8,G9,G10,G11]=C.grades.map(g=>g.ch.flatMap(c=>c.L)),txt=f=>String(f).replace(/<[^>]+>/g,'');
is(G7.filter(l=>l.p).map(l=>l.p).join()===Array.from({length:26},(_,i)=>i+1).join(),'7 класс: параграфы 1–26 по порядку');
is(G7.filter(l=>l.who).length===4&&G8.length===24,'состав курса',G7.length,G8.length);
is(G9.filter(l=>l.p).map(l=>l.p).join()===Array.from({length:50},(_,i)=>i+4).join(),'9 класс: параграфы 4–53 по порядку');
is(G9.filter(l=>l.who).length===C.grades[2].ch.length&&C.grades[2].ch.every(c=>c.L.at(-1).who),'9 класс: загадка в конце каждой главы');
is(G10.filter(l=>l.p).map(l=>l.p).join()===Array.from({length:48},(_,i)=>i+1).join(),'10 класс: параграфы 1–48 по порядку');
is(G10.filter(l=>l.who).length===8&&C.grades[3].ch.every(c=>c.L.at(-1).who),'10 класс: загадка в конце каждой главы');
is(G11.filter(l=>l.p).map(l=>l.p).join()===Array.from({length:53},(_,i)=>i+1).join(),'11 класс: параграфы 1–53 по порядку');
is(G11.filter(l=>l.who).length===8&&C.grades[4].ch.every(c=>c.L.at(-1).who),'11 класс: загадка в конце каждой главы');
is(new Set(C.all.map(l=>l.id)).size===C.all.length,'id повторяются');
for(const id of ['2-6','3-6','4-6','5-1','5-6','6-6','7-6','8-5','8-6'])is(by[id],'пропал прежний урок',id);
// рисунки и словарь
const pic=(p,...x)=>{const s=Pics.draw(p);if(/^(mols|rx|org|orb|poly|hb):/.test(p))is(Pics3D.has(p),'нет объёмной модели',p);is(s&&!/NaN|undefined/.test(s),'рисунок',p,...x)};
for(const[w,[g,d,s,p]]of Object.entries(Terms)){is([7,8,9,10,11].includes(g)&&d.length>15&&s.length>15&&d!==s,'термин',w);if(p)pic(p,w)}
// у каждого объёмного рисунка есть плоский запасной
for(const n of Pics3D.names)is((Pics.has(n)||Labs[n]?.d3)&&(/mols|rx|org/.test(n)||Pics3D.has(n)),'нет плоского рисунка',n);is(!Pics3D.has('tags:раз')&&!Pics3D.has(null)&&!Pics3D.has('toString'),'лишний объёмный рисунок');
for(const[f,q]of Object.entries(Pics3D.MOL))is(q.every(a=>a.length===4&&Pics.C[a[0]]&&a.slice(1).every(Number.isFinite))&&q.map(a=>a[0]).sort().join()===(Pics.LAY[f]||[]).map(a=>a[0]).sort().join(),'состав модели',f);
// карточки: вопрос первым, проверка последней, каждое слово есть в словаре и объяснено один раз
const seen={},seen9={},seen10={},seen11={};
for(const l of C.all.filter(l=>l.k)){const k=l.k;is(k[0].k==='ask'&&k.at(-1).k==='quiz'&&k.length<10,'порядок карточек',l.id,k.length);
 for(const c of k){if(c.pic)pic(c.pic,l.id);
  if(c.k==='ask'||c.k==='quiz')is(c.o.length>1&&c.a>=0&&c.a<c.o.length&&new Set(c.o).size===c.o.length&&(c.k==='ask'||c.y),'вопрос',l.id,c.q);
  else if(c.k==='term'){is(Terms[c.w],'нет термина',l.id,c.w);if(l.gr===7){is(!seen[c.w],'термин дважды',c.w,l.id);is(Terms[c.w]?.[0]===7,'термин не того класса',c.w)}if(l.gr===9){is(!seen9[c.w],'термин дважды',c.w,l.id);seen9[c.w]=1}if(l.gr===10){is(!seen10[c.w],'термин дважды',c.w,l.id);seen10[c.w]=1}if(l.gr===11){is(!seen11[c.w],'термин дважды',c.w,l.id);seen11[c.w]=1}is(Terms[c.w]?.[0]<=l.gr,'слово старшего класса',c.w,l.id);seen[c.w]=1}
  else if(c.k==='say')is(c.x.length&&c.x.every(x=>x&&txt(x).length<260),'длинный или пустой абзац',l.id,c.t,Math.max(...c.x.map(x=>txt(x).length)));
  else if(c.k==='lab')is(Labs[c.lab]&&c.g.length,'нет тренажёра',l.id,c.lab);
  else is(['do','mix'].includes(c.k),'неизвестная карточка',l.id,c.k)}}
for(const w in Terms)is((Terms[w][0]!==9||seen9[w])&&(Terms[w][0]!==10||seen10[w])&&(Terms[w][0]!==11||seen11[w]),'термин нигде не показан',w);
for(const w in Terms)if(!seen[w])console.log('нет в уроках (только в словаре):',w);

for(const l of C.all){say('\n'+l.id,l.t);
 if(l.who){const w=l.who,sg={};is(w.o.length>2,'мало вариантов',l.id);for(const x of[...w.o,...w.te.filter(t=>!w.tools?.[t])])is((Chem.R[x]||C.EX[x])?.name,'нет вещества в загадке',l.id,x);
  for(const u of w.o)for(const t of w.te){const o=w.obs[u+'|'+t];is(o,'нет наблюдения',l.id,u,t);(sg[u]??='');sg[u]+=o+'/';if(w.tools){is(w.tools[t],'нет прибора',t);continue}
   const r=rx(u,t,Array.isArray(w.h)?w.h.includes(t):!!w.h);say(' ',u,t,r.ok?eq(r):r.ind?'инд '+r.cw:'нет','|',o);
   // наблюдение не спорит с ядром
   const quiet=/^(Видимых изменений нет|Мел лежит на дне|Порошок лежит на дне|Цвет не появился|Ничего не загорелось|Раствор остался|С тёплой)/.test(o);
   is(!(quiet&&r.ok),'в ядре реакция есть, в тексте нет',l.id,u,t);is(quiet||r.ok||r.ind||l.id==='3-6','в ядре реакции нет, в тексте есть',l.id,u,t);
   if(r.ok&&/осадок|хлопья/.test(o))is(r.p.some(x=>inf(x[1]).st==='s'),'нет осадка',l.id,u,t);
   if(r.ok&&/шип|газ/i.test(o)&&!/газа нет/.test(o))is(r.p.some(x=>inf(x[1]).st==='g'),'нет газа',l.id,u,t)}
  is(new Set(Object.values(sg)).size===w.o.length,'неразличимы',l.id);continue}
 for(const c of l.k.filter(c=>c.k==='do'))
 for(const g of c.g){let hit=false;for(const[a,b]of g.p){for(const x of[a,b])if(x)is(c.sh.includes(x),'нет на полке',l.id,x);for(const x of c.sh)is((Chem.R[x]||C.EX[x])?.name,'нет вещества',l.id,x);
  for(const h of g.h==null?[0,1]:[g.h]){const r=rx(a,b,!!h);hit||=!r.out;is(!r.out,'вне программы',l.id,a,b);say('  ',a,'+',b,h?'нагрев':'','→',r.ok?eq(r)+' ['+r.type+'] '+(r.see||''):r.ind?r.cw:r.need?'нужен нагрев':'нет реакции')}}is(hit,'шаг недостижим',l.id,g.t)}}

// ожидаемые уравнения этапа 2, выписаны вручную
const WANT=`6-1 Na2O+H2O=2NaOH;6-1 SO3+H2O=H2SO4;6-1 BaO+SO3=BaSO4;6-2 Fe2O3+6HCl=2FeCl3+3H2O;6-2 H2SO4+BaCl2=BaSO4+2HCl;6-2 2HCl+Na2CO3=2NaCl+CO2+H2O;6-3 FeCl3+3NaOH=Fe(OH)3+3NaCl;6-3 FeSO4+2NaOH=Fe(OH)2+Na2SO4;6-3 2Fe(OH)3=Fe2O3+3H2O;6-4 Cu+2AgNO3=Cu(NO3)2+2Ag;6-4 -;6-4 Na2SO4+BaCl2=2NaCl+BaSO4;6-5 2Cu+O2=2CuO;6-5 CuO+H2SO4=CuSO4+H2O;6-5 CuSO4+2NaOH=Cu(OH)2+Na2SO4;6-5 Cu(OH)2=CuO+H2O;6-5 H2+CuO=Cu+H2O;7-4 2Na+2H2O=2NaOH+H2;7-4 -;7-4 -;7-5 AlCl3+3NaOH=Al(OH)3+3NaCl;7-5 3HCl+Al(OH)3=AlCl3+3H2O;7-5 Al(OH)3+NaOH=Na[Al(OH)4];8-5 Fe+CuSO4=FeSO4+Cu;8-5 H2+CuO=Cu+H2O;8-5 HCl+NaOH=NaCl+H2O`.split(';').map(x=>x.split(' '));
const norm=s=>s.split('=').map(x=>x.split('+').sort().join('+')).join('=');
for(const id of new Set(WANT.map(x=>x[0]))){const w=WANT.filter(x=>x[0]===id),g=by[id].g;is(w.length===g.length,'число шагов',id);g.forEach((s,i)=>{const[a,b]=s.p[0],r=rx(a,b,!!(s.h??0)),got=r.ok?norm(eq(r)):'-';is(got===(w[i][1]==='-'?'-':norm(w[i][1])),id,s.t,got)})}

// ---------- особые опыты: каждый шаг достижим кнопками ----------
const R=(x,n)=>Array(n).fill(x),ROUTE={'k7-3':['8','6','11'],'k7-4':[...R('4',3),'fO',...R('4',4)],'k7-5':['O+','O+','O+','O-','O-','O-','N+','N+'],'k7-7':['H+','H+','O+','H-','H-','C+','O+','O-','O-',...R('H+',4)],'k7-8':['H+','H+','O+','H-','H-','C+','O+'],
'k7-9':['a+','s1','s2','a+','c+','c+'],'k7-10':['лёд','пар'],'k7-12':['0+','2+','s1','0+','2+','s2','1+','1+','2+'],
'5-1':['fH2O','s1','fFeO','fFe2O3'],'5-2':['m10','m1','m1','fFe',...Array(5).fill('m10'),...Array(6).fill('m1'),'fH2O','m10','m10','m-1','m-1'],
'5-3':['m10','m10','m10','m10','m-1','m-1','m-1','m-1','fNaCl',...Array(6).fill('m10'),'m-1','m-0.5','fCaCO3',...Array(5).fill('m10')],
'5-4':['n0.25','n0.25','n0.25','n0.25','fCO2','n0.25','n0.25','n0.25','n0.25','fO2','n0.25','n0.25'],'5-5':['1-1','1-1','1-1','go','s1','0-1','0-1',...Array(8).fill('1+1'),'go'],
'7-1':[...Array(5).fill(['p+','n+','e+']).flat(),'n+','n+','n+','p+','n-','e+'],'7-2':['a0','a1','fNa','a0','a1','a2','fK','a0','a1','a2','a3'],'7-3':['11','9','18'],
'8-1':['+','fO','+','+','fN','+','+','+','fHe','+'],'8-2':['bH','bCl','aNa'],'8-3':['go','s1','c+','go','go','s2','a+','go','go'],'8-4':['hit','fCu','hit','cur','fH2O','heat','fC','heat'],
'k9-5':['s25','s25','w100'],'k9-6':['s25','w100','w25'],'k9-7':['w','sd','sa','su'],'k9-8':['ac','al','ve'],'k9-9':['xNa:1','xCl:-1','s1','xNa:1','xCl:-1','s2','xNa:1','xCl:-1'],
'k9-12':['17','8','7'],'k9-40':['go','s1','c+','go','go','s2','go','go'],'k9-41':['hit','cur','fNaCl','hit'],'k10-2':['fC','a0','a0','a1','a1','a2','a2','fO','a0','a0','a1','a1','a2','a2','a2','a2'],'k10-3':['bH','bCl','aNa'],'k10-4':['+','fO','+','+','fN','+','+','+'],'k10-6':['n+','n+','n-','m2','n-','m2','m2'],'k10-8':['1','1','1','1','5','5','1','1'],
'k10-9':['n+','n+','m3','n-','m2','m2','m3','m3'],'k10-11':['h+','h+','h+','s1','c+','h+','h+','h+','s2','c+','c+','c+',...R('h+',9)],'k10-13':['n+','n+','p2','n-','m2'],'k10-14':['r','s','s'],'k10-21':['-50','-50','-50','-50','-50','-50','-50'],
'k10-22':['n+','n+','o2'],'k10-26':['rt','rH2O','rHCl'],'k10-29':['n+','n+','n+','n-','m2'],'k10-32':['n+','n+','m2'],'k10-34':['0+','2+'],'k10-36':['5','5','5','s1','5','1','1','1'],'k10-37':['rH2O','rCuO','rO2','rC2H5OH'],'k10-47':['ag','aa','0','aa','ag','aa'],
'k11-4':['m10','m-1','fCaCO3','m10','m10','m1','m1','m1','m1','m1','fS','m10','m10','m10','m1','m1'],'k11-5':['1-1','1-1','go','s1','1+1','1+1','1+1','1+1','go'],'k11-6':['He','CO2'],'k11-7':['n+','n+','p+','e+'],'k11-8':['α','fC','β','fI','t','t'],
'k11-9':['a0','a0','a1','a1','a2','a2','a2','fF','a0','a0','a1','a1','a2','a2','a2','a2','a2'],'k11-10':['4s','4s','3d'],'k11-11':['3','9','19'],'k11-12':['13','8','20'],'k11-14':['H2O','NH3','CO2'],'k11-15':['S+','H+','H+','H-','H-','O+','O+','O+'],'k11-16':['hit','fH2O','heat','fNaCl','heat'],
'k11-18':['0+','0+','0+','1+','1+','s1','0+','0+','0+','1+','1+','1+','1+'],'k11-19':['b','m','s1','b','m'],'k11-20':['aMg','aFe','bу'],'k11-21':['z1','c2','z0','c1','t-'],'k11-22':['p+','p+','t-','t-','k'],'k11-24':['n+','n+','n+','n+','n+','v+'],'k11-26':['a','d','d','b','d'],'k11-27':['xNO3:-1','xNa:1','s1','xSO4:-2','xNa:1','s2','xNa:1','xCl:-1'],
'k11-28':['18','16','9'],'k11-33':['0+'],'k11-34':['t-','t-','t-','p+','k'],'k11-38':['1+','s1','0+','0+','1+'],'k11-40':['10','10','10','10','fCO(NH2)2','10','10','10'],'k11-43':['hit','cur'],'k11-44':['aZn','aMg','bAg'],'k11-45':['c','h'],'k11-49':['w','pZn','go','pCu','s','go'],
'k9-51':['w','go','s','pCu','go','pZn','go','pno','a','go']};
for(const l of C.all.flatMap(l=>(l.k||[]).filter(c=>c.k==='lab').map(c=>({...c,id:l.id})))){const b=Labs[l.lab],s=b.start(l),ok=[];is(ROUTE[l.id],'нет маршрута',l.id);
 is(!l.g.some(g=>b.ok(s,g,l)),'шаг выполнен ещё до опыта',l.id);
 for(const x of ROUTE[l.id]||[]){const ui=b.ui(s,l),m=ui.match(new RegExp(`<button data-x="${x.replace(/[+.()]/g,'\\$&')}"[^>]*>`));is(m&&!/ disabled/.test(m[0]),'нет кнопки',l.id,x);b.act(s,x,l);
  const p=b.pic(s,l),t=b.msg(s,l);is(!/NaN(?!O)|undefined|Infinity/.test(p+t+ui),'мусор в выводе',l.id,x);l.g.forEach((g,i)=>{if(b.ok(s,g,l))ok[i]=1})}
 is(l.g.every((g,i)=>ok[i]),'шаг недостижим',l.id,l.g.filter((g,i)=>!ok[i]).map(g=>g.t))}
for(const l of C.all.filter(l=>l.who?.pic))for(const u of l.who.o)for(const t of[null,...l.who.te])for(const w of[0,1])is(!/NaN|undefined/.test(Labs.who[l.who.pic](u,t?[t]:[],t,w)),'картинка загадки',l.id,u,t);

// ---------- органика: каждое уравнение уравнено, у каждого вещества есть описание, состав молекул сходится с формулой ----------
const balanced=(l,p,id)=>{const o={};for(const[q,s]of[[l,1],[p,-1]])for(const[n,f]of q)for(const[e,k]of Object.entries(Org.atoms(f)))o[e]=(o[e]||0)+s*Org.num(n)*k;is(Object.values(o).every(v=>v===0),'не уравнено',id,JSON.stringify(o))};
for(const r of Org.RX){const id=r.l.map(x=>x.join('')).join('+')+'='+r.p.map(x=>x.join('')).join('+');for(const[,f]of[...r.l,...r.p])is(inf(f)?.name&&inf(f).st,'нет вещества',f,id);if(!/[а-я]/.test(id))balanced(r.l,r.p,id);is(r.type&&r.see&&!/[.]$/.test(r.see),'реакция без вида или описания',id)}
const side=s=>s.split('+').map(x=>{const m=x.match(/^(\d*)(.+)$/);return[+m[1]||1,m[2]]});
for(const[k,[q]]of Object.entries(Labs.way.W)){const[l,p]=q.split('=').map(side);balanced(l,p,'цепочка '+k);is(Org.mol(Labs.way.W[k][1])&&Labs.way.W[k][1]===p[0][1],'цепочка ведёт не туда',k)}
for(const p of new Set([...Object.values(Terms).filter(t=>t[0]>=10).map(t=>t[3]),...[...G10,...G11].flatMap(l=>(l.k||[]).map(c=>c.pic))]))if(/^rx:/.test(p)){const[l,q]=p.slice(3).split('=').map(side);balanced(l,q,p)}
for(const[f,[s,n,l]]of Object.entries(Org.MOLS)){const c=Org.count(Org.graph(s).A);is(Object.entries(Chem.atoms(l||f)).every(([e,k])=>c[e]===k)&&Object.keys(c).length===Object.keys(Chem.atoms(l||f)).length,'состав молекулы',f,JSON.stringify(c));is(n.length>3,'нет названия',f)}
for(const w of[{n:4,m:{},bond:[2,2]},{n:3,m:{2:2},bond:null}])is(Org.naming(w).length>4&&Org.formula(Org.spell(w)),'название',JSON.stringify(w));
for(const[a,b]of[[{n:4,m:{2:1}},'2-метилбутан'],[{n:4,m:{3:1}},'2-метилбутан'],[{n:4,m:{},bond:[3,2]},'бутен-1'],[{n:3,m:{},g:[2,'OH']},'пропанол-2'],[{n:3,m:{2:1},g:[3,'COOH']},'2-метилпропановая кислота']])is(Org.naming(a)===b,'название',b,Org.naming(a));

// ---------- расчёты ----------
const M=Labs.M,has=(id,s)=>is(text(by[id]).includes(s),'нет в тексте',id,s),ru=x=>String(Math.round(x*100)/100).replace('.',',');
for(const[f,m]of Object.entries({H2O:18,NaCl:58.5,CaCO3:100,CO2:44,O2:32,N2:28,H2:2,Fe2O3:160,FeS:88}))is(near(M(f),m),'M',f,M(f));
has('5-1','или '+ru(Math.round(2000/M('H2O'))/10)+' %');has('5-1','или '+ru(Math.round(16000/M('H2O'))/10)+' %');is(near(112/M('Fe2O3'),.7),'доля железа');is(by['5-1'].c.o[by['5-1'].c.a]===ru(Math.round(12000/M('CO2'))/10)+' %','5-1 проверка');
is(36/M('H2O')===2&&58.5/M('NaCl')===1&&.5*M('CaCO3')===50,'5-3');is(by['5-3'].c.o[0]===ru(8/M('O2'))+' моль','5-3 проверка');
is(by['5-4'].c.o[0]===ru(14/M('N2')*22.4)+' дм³','5-4 проверка');
is(near(7/56*32,4),'5-5');is(by['5-5'].c.o[by['5-5'].c.a]===M('CO2')+' г','5-5 проверка');
{const l=by['5-5'],b=Labs.stoich,c=b.calc({i:0,m:[7,7]},l);is(near(c.pm,11)&&near(c.lb,3)&&near(c.la,0),'7 г + 7 г');
 for(let i=0;i<2;i++)for(let x=1;x<=20;x++)for(let y=1;y<=20;y++){const q=b.calc({i,m:[x,y]},l);is(near(q.pm+q.la+q.lb,x+y)&&q.la>-1e-9&&q.lb>-1e-9,'масса не сохранилась',i,x,y)}}
for(const u of by['5-6'].who.o)is(by['5-6'].who.obs[u+'|весы'].includes(ru(M(u)*5.6/22.4)+' г'),'5-6',u);

// 7 класс: массы молекул и уравнения в тренажёре «Расставь цифры»
for(const[f,m]of Object.entries({H2O:18,CO2:44,CH4:16}))is(M(f)===m,'Mr',f);
is(by['k7-8'].k[0].o[by['k7-8'].k[0].a]===String(M('H2O')),'k7-8 ответ');is(M('C')===12&&M('O')===16,'k7-4 весы');

// ---------- атомы и электроны ----------
const SH='1 2 2,1 2,2 2,3 2,4 2,5 2,6 2,7 2,8 2,8,1 2,8,2 2,8,3 2,8,4 2,8,5 2,8,6 2,8,7 2,8,8 2,8,8,1 2,8,8,2'.split(' '),A='1 4 7 9 11 12 14 16 19 20 23 24 27 28 31 32 35 40 39 40'.split(' ');
Labs.EL.forEach((x,i)=>{is(Labs.layers(i+1).join()===SH[i],'слои',x[0]);is(i+1+x[2]===+A[i],'массовое число',x[0])});
for(const[z,l,o]of[[11,3,1],[9,2,7],[18,3,8]])is(Labs.layers(z).length===l&&Labs.layers(z).at(-1)===o,'7-3',z);
for(const u of by['7-6'].who.o){const w=by['7-6'].who.obs,z=Labs.EL.findIndex(x=>x[0]===u)+1;is(w[u+'|слои'].includes(Labs.layers(z).length)&&w[u+'|внешние'].includes(Labs.outer(u)),'7-6',u)}
// степени окисления: сумма по формуле ноль, отдано столько же, сколько принято
{const l=by['8-5'];let k=0;for(const a of l.sh)for(const b of l.sh)for(const h of[false,true]){const r=Chem.react(a,b,h);if(!r.ok)continue;k++;const q=Labs.redox(r);is(q,'не посчитано',eq(r));if(!q)continue;
 is(q.reduce((s,x)=>s+(x[2]>x[1]?x[3]:-x[3]),0)===0,'электроны не сошлись',eq(r),q);say(eq(r),JSON.stringify(q))}is(k>5,'мало реакций')}
is(Labs.ox('FeSO4').S===6&&Labs.ox('FeSO4').Fe===2&&Labs.ox('HCl').Cl===-1,'степени окисления');
// ---------- 11 класс: балансы, тепло, таблицы равновесия, шары и формы молекул ----------
for(const[k,[,x,,y,q]]of Object.entries(Labs.ebal.R)){const[l,p]=q.split('=').map(side);balanced(l,p,'баланс '+k);let ok=0;for(let a=1;a<7;a++)for(let b=1;b<7;b++){const s=Labs.ebal.q({i:0,m:[a,b]},{rx:[k]});if(s.ok){ok++;is(a*x===b*y,'электроны не сошлись',k)}}is(ok===1,'решение баланса не одно',k,ok)}
for(const[q]of Labs.heat.R){const[l,p]=q.split('=').map(side);balanced(l,p,q)}
is([0,1].map(i=>Labs.heat.e({i,p:2}).Q).join()==='184,-175','тепло реакций');
// выше давление — больше продукта, выше температура — меньше (обе реакции выделяют тепло, молекул газа становится меньше)
for(const d of Object.values(Labs.eqm.Y))d.Y.forEach((r,i)=>r.forEach((y,j)=>is((!j||y>r[j-1])&&(!i||y<d.Y[i-1][j]),'таблица равновесия против Ле Шателье',d.f,d.T[i],d.P[j])));
for(const[f,[m]]of Object.entries(Labs.fly.G))is(m===Object.entries(Chem.atoms(f)).reduce((s,[e,k])=>s+({He:4}[e]||Labs.AR[e])*k,0),'масса газа',f);
for(const f in Labs.geom.G){const q=Pics3D.MOL[f],v=q.slice(1,3).map(a=>a.slice(1).map((x,i)=>x-q[0][i+1])),a=Math.acos(Math.max(-1,v[0].reduce((s,x,i)=>s+x*v[1][i],0)/Math.hypot(...v[0])/Math.hypot(...v[1])))*180/Math.PI;is(near(a,+Labs.geom.G[f][0].replace('°','').replace(',','.'),2),'угол в модели',f,a)}
for(const[f,d]of Object.entries(Labs.fert.D)){const a=Chem.atoms(f);is(d[1]===14*a.N&&d[2]===M(f),'азот в удобрении',f,M(f))}
for(const[f,d]of Object.entries(Labs.decay.D))if(d[4])is(d[3]==='α'?d[1]-d[5]===2&&d[2]-d[6]===4:d[5]-d[1]===1&&d[2]===d[6],'распад',f);
for(const[,n,k]of Pics.draw('eff:H2 + Cl2|4|4;NaCl + H2SO4|9|2').matchAll(/(\d+) из (\d+)/g))is(+n<=+k,'атомная эффективность');
is(Pics.C60.p.length===60&&Pics.C60.b.length===90&&Pics.C60.p.every((_,i)=>Pics.C60.b.filter(b=>b.includes(i)).length===3),'фуллерен: 60 атомов, у каждого 3 соседа');
for(const[id,v]of[['k11-4',11/M('CO2')],['k11-5',12/6*4],['k11-24',.1/.5],['k11-21',8/2/2]])is(parseFloat(by[id].k.at(-1).o[by[id].k.at(-1).a].replace(',','.'))===v,'ответ проверки',id,v);

console.log('проверок',n,'ошибок',e,'уроков',C.all.length);process.exitCode=e?1:0;
