// Проверка фактов «А ты знал?»: node tests/facts-test.js
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const{C,F,T,P,D}=new Function(['chem','org','terms','pics','pics3d','toy','grade7','grade9','grade10','grade11','course','facts','labs'].map(f=>rd(f+'.js')).join(';\n')+';return{C:Course,F:Facts,T:Terms,P:Pics3D,D:Pics}')();
let e=0,n=0;const is=(ok,...x)=>{n++;if(!ok){e++;console.log('ОШИБКА',...x)}};
F.put(C);F.put(C);// второй вызов ничего не должен добавить
const md=rd('Источники фактов.md'),seen=new Set();
for(const[k,v]of Object.entries(F.L)){const l=C.all.find(l=>l.id===v.at);
 is(l&&l.k,'нет урока',k,v.at);if(!l)continue;
 const i=l.k.findIndex(c=>c.k==='fact');is(i>0&&l.k[i].key===k,'карточка не в уроке',k);
 is(l.k.slice(0,i).every(c=>c.k!=='quiz')&&l.k.at(-1).k==='quiz','карточка не перед проверкой',k);
 is(l.k.filter(c=>c.k==='fact').length===1,'две карточки в уроке',v.at);is(!seen.has(v.at),'урок повторяется',v.at);seen.add(v.at);
 is(v.x.length>=1&&v.x.length<=2&&v.x.every(x=>x.length>20&&x.length<260),'факт пустой или длинный',k);
 is(v.src.length>=2&&v.src.every(u=>/^https?:\/\//.test(u)),'меньше двух источников',k);
 for(const u of v.src)is(md.includes(u),'ссылки нет в «Источники фактов.md»',k,u);
 is(md.includes(v.n),'вещества нет в «Источники фактов.md»',k);
 if(v.pic){is(P.has(v.pic),'нет объёмного рисунка',k,v.pic);is(D.draw(v.pic),'нет плоского запасного рисунка',k,v.pic)}
 if(v.w)is(T[v.w],'нет слова в словаре',k,v.w);
 is(F.card(l.k[i]).includes('А ты знал?'),'карточка не рисуется',k)}
is(C.all.flatMap(l=>l.k||[]).filter(c=>c.k==='fact').length===Object.keys(F.L).length,'карточка вставилась дважды');
console.log('фактов',Object.keys(F.L).length,'проверок',n,'ошибок',e);process.exitCode=e?1:0;
