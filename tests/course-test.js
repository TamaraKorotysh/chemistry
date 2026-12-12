// Сверка курса с химическим ядром. Запуск из любой папки: node tests/course-test.js (ключ -v печатает все опыты)
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const{Chem,C,Labs}=new Function(rd('chem.js')+';'+rd('course.js')+';'+rd('labs.js')+';return{Chem,C:Course,Labs}')();
const V=process.argv.includes('-v'),say=(...x)=>V&&console.log(...x);
const rx=(a,b,h)=>C.own(a,b,h)||Chem.react(a,b,h),eq=r=>r.l.map(x=>(x[0]>1?x[0]:'')+x[1]).join('+')+'='+r.p.map(x=>(x[0]>1?x[0]:'')+x[1]).join('+');
let e=0,n=0;const bad=(...x)=>{e++;console.log('ОШИБКА',...x)},is=(ok,...x)=>{n++;if(!ok)bad(...x)},near=(a,b,d=1e-6)=>Math.abs(a-b)<d;
const by=Object.fromEntries(C.all.map(l=>[l.id,l])),text=l=>JSON.stringify(l);

// ---------- уроки ----------
is(C.S.length===8,'8 разделов');
is(C.S[0].L.length===9&&C.S[0].L.at(-1).who,'раздел 1: девять уроков, последний загадка');
is(C.S.slice(1).every(s=>s.L.length===6&&s.L[5].who),'разделы 2–8 по 6 уроков, последний загадка');
is(C.STAGES.flatMap(([,a,b])=>C.S.slice(a-1,b)).length===8,'этапы покрывают все разделы');
for(const l of C.all){say('\n'+l.id,l.t);
 if(l.terms){const SC=new Set(['bodies','props','pure','atom','molecule','states','react','formula','valence','eq']);
  is(l.terms.length&&l.terms.every(t=>t.term&&t.def&&t.plain&&SC.has(t.scene)),'термин',l.id);
  is(l.c&&l.c.a<l.c.o.length,'проверка',l.id);
  if(l.picks)l.picks.forEach(p=>is(p.a<p.o.length&&p.o.length>1,'задание',l.id,p.q));
  if(l.sh)for(const g of l.g){let hit=false;for(const[a,b]of g.p){for(const x of[a,b])if(x)is(l.sh.includes(x),'нет на полке',l.id,x);
   for(const h of g.h==null?[0,1]:[g.h]){const r=rx(a,b,!!h);hit||=!r.out;is(!r.out,'вне программы',l.id,a,b)}}is(hit,'шаг недостижим',l.id,g.t)}
  continue}
 if(l.who){const w=l.who,sg={};is(w.o.length>2,'мало вариантов',l.id);
  for(const u of w.o)for(const t of w.te){const o=w.obs[u+'|'+t];is(o,'нет наблюдения',l.id,u,t);(sg[u]??='');sg[u]+=o+'/';if(w.tools){is(w.tools[t],'нет прибора',t);continue}
   const r=rx(u,t,Array.isArray(w.h)?w.h.includes(t):!!w.h);say(' ',u,t,r.ok?eq(r):r.ind?'инд '+r.cw:'нет','|',o);
   // наблюдение не спорит с ядром
   const quiet=/^(Видимых изменений нет|Мел лежит на дне|Порошок лежит на дне|Цвет не появился|Ничего не загорелось|Раствор остался|С тёплой)/.test(o);
   is(!(quiet&&r.ok),'в ядре реакция есть, в тексте нет',l.id,u,t);is(quiet||r.ok||r.ind||l.id==='3-6','в ядре реакции нет, в тексте есть',l.id,u,t);
   if(r.ok&&/осадок|хлопья/.test(o))is(r.p.some(x=>Chem.info(x[1]).st==='s'),'нет осадка',l.id,u,t);
   if(r.ok&&/шип|газ/i.test(o)&&!/газа нет/.test(o))is(r.p.some(x=>Chem.info(x[1]).st==='g'),'нет газа',l.id,u,t)}
  is(new Set(Object.values(sg)).size===w.o.length,'неразличимы',l.id);continue}
 is(l.a<l.o.length&&l.c.a<l.c.o.length&&l.ex.length&&l.w.length&&l.g.length,'неполный урок',l.id);
 if(l.mix)continue;
 if(l.lab){is(Labs[l.lab],'нет опыта',l.lab);continue}
 for(const g of l.g){let hit=false;for(const[a,b]of g.p){for(const x of[a,b])if(x)is(l.sh.includes(x),'нет на полке',l.id,x);
  for(const h of g.h==null?[0,1]:[g.h]){const r=rx(a,b,!!h);hit||=!r.out;is(!r.out,'вне программы',l.id,a,b);say('  ',a,'+',b,h?'нагрев':'','→',r.ok?eq(r)+' ['+r.type+'] '+(r.see||''):r.ind?r.cw:r.need?'нужен нагрев':'нет реакции')}}is(hit,'шаг недостижим',l.id,g.t)}}

// ожидаемые уравнения этапа 2, выписаны вручную
const WANT=`6-1 Na2O+H2O=2NaOH;6-1 SO3+H2O=H2SO4;6-1 BaO+SO3=BaSO4;6-2 Fe2O3+6HCl=2FeCl3+3H2O;6-2 H2SO4+BaCl2=BaSO4+2HCl;6-2 2HCl+Na2CO3=2NaCl+CO2+H2O;6-3 FeCl3+3NaOH=Fe(OH)3+3NaCl;6-3 FeSO4+2NaOH=Fe(OH)2+Na2SO4;6-3 2Fe(OH)3=Fe2O3+3H2O;6-4 Cu+2AgNO3=Cu(NO3)2+2Ag;6-4 -;6-4 Na2SO4+BaCl2=2NaCl+BaSO4;6-5 2Cu+O2=2CuO;6-5 CuO+H2SO4=CuSO4+H2O;6-5 CuSO4+2NaOH=Cu(OH)2+Na2SO4;6-5 Cu(OH)2=CuO+H2O;6-5 H2+CuO=Cu+H2O;7-4 2Na+2H2O=2NaOH+H2;7-4 -;7-4 -;7-5 AlCl3+3NaOH=Al(OH)3+3NaCl;7-5 3HCl+Al(OH)3=AlCl3+3H2O;7-5 Al(OH)3+NaOH=Na[Al(OH)4];8-5 Fe+CuSO4=FeSO4+Cu;8-5 H2+CuO=Cu+H2O;8-5 HCl+NaOH=NaCl+H2O`.split(';').map(x=>x.split(' '));
const norm=s=>s.split('=').map(x=>x.split('+').sort().join('+')).join('=');
for(const id of new Set(WANT.map(x=>x[0]))){const w=WANT.filter(x=>x[0]===id),g=by[id].g;is(w.length===g.length,'число шагов',id);g.forEach((s,i)=>{const[a,b]=s.p[0],r=rx(a,b,!!(s.h??0)),got=r.ok?norm(eq(r)):'-';is(got===(w[i][1]==='-'?'-':norm(w[i][1])),id,s.t,got)})}

// ---------- особые опыты: каждый шаг достижим кнопками ----------
const ROUTE={'5-1':['0+','s1','0+','1+','1+'],'5-2':['m10','m1','m1','fFe',...Array(5).fill('m10'),...Array(6).fill('m1'),'fH2O','m10','m10','m-1','m-1'],
'5-3':['m10','m10','m10','m10','m-1','m-1','m-1','m-1','fNaCl',...Array(6).fill('m10'),'m-1','m-0.5','fCaCO3',...Array(5).fill('m10')],
'5-4':['n0.25','n0.25','n0.25','n0.25','fCO2','n0.25','n0.25','n0.25','n0.25','fO2','n0.25','n0.25'],'5-5':['1-1','1-1','1-1','go','s1','0-1','0-1',...Array(8).fill('1+1'),'go'],
'7-1':[...Array(5).fill(['p+','n+','e+']).flat(),'n+','n+','n+','p+','n-','e+'],'7-2':['a0','a1','fNa','a0','a1','a2','fK','a0','a1','a2','a3'],'7-3':['11','9','18'],
'8-1':['+','fO','+','+','fN','+','+','+','fHe','+'],'8-2':['bH','bCl','aNa'],'8-3':['go','s1','c+','go','go','s2','a+','go','go'],'8-4':['hit','fCu','hit','cur','fH2O','heat','fC','heat']};
for(const l of C.all.filter(l=>l.lab)){const b=Labs[l.lab],s=b.start(l),ok=[];is(ROUTE[l.id],'нет маршрута',l.id);
 is(!l.g.some(g=>b.ok(s,g,l)),'шаг выполнен ещё до опыта',l.id);
 for(const x of ROUTE[l.id]||[]){const ui=b.ui(s,l),m=ui.match(new RegExp(`<button data-x="${x.replace(/[+.]/g,'\\$&')}"[^>]*>`));is(m&&!/ disabled/.test(m[0]),'нет кнопки',l.id,x);b.act(s,x,l);
  const p=b.pic(s,l),t=b.msg(s,l);is(!/NaN|undefined|Infinity/.test(p+t+ui),'мусор в выводе',l.id,x);l.g.forEach((g,i)=>{if(b.ok(s,g,l))ok[i]=1})}
 is(l.g.every((g,i)=>ok[i]),'шаг недостижим',l.id,l.g.filter((g,i)=>!ok[i]).map(g=>g.t))}
for(const l of C.all.filter(l=>l.who?.pic))for(const u of l.who.o)for(const t of[null,...l.who.te])for(const w of[0,1])is(!/NaN|undefined/.test(Labs.who[l.who.pic](u,t?[t]:[],t,w)),'картинка загадки',l.id,u,t);

// ---------- расчёты ----------
const M=Labs.M,has=(id,s)=>is(text(by[id]).includes(s),'нет в тексте',id,s),ru=x=>String(Math.round(x*100)/100).replace('.',',');
for(const[f,m]of Object.entries({H2O:18,NaCl:58.5,CaCO3:100,CO2:44,O2:32,N2:28,H2:2,Fe2O3:160,FeS:88}))is(near(M(f),m),'M',f,M(f));
has('5-1',Math.round(200/M('H2O'))+' %');has('5-1','кислорода '+Math.round(1600/M('H2O'))+' %');is(near(112/M('Fe2O3'),.7),'доля железа');is(by['5-1'].c.o[by['5-1'].c.a]===Math.round(1200/M('CO2'))+' %','5-1 проверка');
is(36/M('H2O')===2&&58.5/M('NaCl')===1&&.5*M('CaCO3')===50,'5-3');is(by['5-3'].c.o[0]===ru(8/M('O2'))+' моль','5-3 проверка');
is(by['5-4'].c.o[0]===ru(14/M('N2')*22.4)+' л','5-4 проверка');
is(near(7/56*32,4),'5-5');is(by['5-5'].c.o[by['5-5'].c.a]===M('CO2')+' г','5-5 проверка');
{const l=by['5-5'],b=Labs.stoich,c=b.calc({i:0,m:[7,7]},l);is(near(c.pm,11)&&near(c.lb,3)&&near(c.la,0),'7 г + 7 г');
 for(let i=0;i<2;i++)for(let x=1;x<=20;x++)for(let y=1;y<=20;y++){const q=b.calc({i,m:[x,y]},l);is(near(q.pm+q.la+q.lb,x+y)&&q.la>-1e-9&&q.lb>-1e-9,'масса не сохранилась',i,x,y)}}
for(const u of by['5-6'].who.o)is(by['5-6'].who.obs[u+'|весы'].includes(ru(M(u)*5.6/22.4)+' г'),'5-6',u);

// ---------- атомы и электроны ----------
const SH='1 2 2,1 2,2 2,3 2,4 2,5 2,6 2,7 2,8 2,8,1 2,8,2 2,8,3 2,8,4 2,8,5 2,8,6 2,8,7 2,8,8 2,8,8,1 2,8,8,2'.split(' '),A='1 4 7 9 11 12 14 16 19 20 23 24 27 28 31 32 35 40 39 40'.split(' ');
Labs.EL.forEach((x,i)=>{is(Labs.layers(i+1).join()===SH[i],'слои',x[0]);is(i+1+x[2]===+A[i],'массовое число',x[0])});
for(const[z,l,o]of[[11,3,1],[9,2,7],[18,3,8]])is(Labs.layers(z).length===l&&Labs.layers(z).at(-1)===o,'7-3',z);
for(const u of by['7-6'].who.o){const w=by['7-6'].who.obs,z=Labs.EL.findIndex(x=>x[0]===u)+1;is(w[u+'|слои'].includes(Labs.layers(z).length)&&w[u+'|внешние'].includes(Labs.outer(u)),'7-6',u)}
// степени окисления: сумма по формуле ноль, отдано столько же, сколько принято
{const l=by['8-5'];let k=0;for(const a of l.sh)for(const b of l.sh)for(const h of[false,true]){const r=Chem.react(a,b,h);if(!r.ok)continue;k++;const q=Labs.redox(r);is(q,'не посчитано',eq(r));if(!q)continue;
 is(q.reduce((s,x)=>s+(x[2]>x[1]?x[3]:-x[3]),0)===0,'электроны не сошлись',eq(r),q);say(eq(r),JSON.stringify(q))}is(k>5,'мало реакций')}
is(Labs.ox('FeSO4').S===6&&Labs.ox('FeSO4').Fe===2&&Labs.ox('HCl').Cl===-1,'степени окисления');
console.log('проверок',n,'ошибок',e,'уроков',C.all.length);process.exitCode=e?1:0;
