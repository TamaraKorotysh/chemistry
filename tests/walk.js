// Проход всех уроков и проверок глав кликами. В консоли страницы: (0,eval)(await(await fetch("tests/walk.js")).text());await walk() — все классы, await walk(10) — один класс
// Засчитывает все уроки, поэтому запускать только на чистой копии сайта и потом очистить localStorage.himlab.
window.walk=async gr=>{
const C_=(0,eval)('Course'),q=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),t_=await(await fetch('tests/course-test.js',{cache:'reload'})).text(),i_=t_.indexOf('const R=(x,n)'),ROUTE=new Function(t_.slice(i_,t_.indexOf('};',i_)+2)+'return ROUTE')();
const out=[],lim=40;const bad=(...x)=>out.push(x.join(' '));let cards=0;
// ошибки страницы тоже считаются: запоминаем урок, где они появились
const er=e=>bad(location.hash,'ошибка',e.message),ce=console.error;addEventListener('error',er);console.error=(...x)=>{bad(location.hash,'журнал',String(x[0]).slice(0,80));ce(...x)};
const look=id=>{cards++;const de=document.documentElement;if(de.scrollWidth>de.clientWidth)bad(id,'ширина',de.scrollWidth);
 for(const e of document.querySelectorAll('#lc *'))if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&e.clientWidth&&!e.closest('svg')&&!e.classList.contains('sr'))bad(id,'вылезает',e.tagName,e.className,e.textContent.slice(0,30));
 for(const b of document.querySelectorAll('#v-lesson button')){const r=b.getBoundingClientRect();if(r.width&&(r.height<43||r.width<30))bad(id,'мелкая кнопка',b.textContent.slice(0,20),Math.round(r.width),Math.round(r.height))}
 const t=q('#lc').textContent;if(/undefined|NaN(?!O)|null/.test(t))bad(id,'мусор',t.slice(0,60));
 if(q('#lbk').hidden&&!q('#lsvg').innerHTML)bad(id,'нет рисунка')};
const click=(s,id)=>{const b=q('#v-lesson '+s);if(!b||b.disabled||b.hidden){bad(id,'нет кнопки',s);return false}b.click();return true};
for(const l of C_.all.filter(l=>!gr||l.gr===gr)){const h='#l-'+l.id;if(location.hash!==h)await new Promise(r=>{addEventListener('hashchange',r,{once:true});location.hash=h});await w(90);
 if(l.who){look(l.id);for(const t of l.who.te){click(`[data-t="${t}"]`,l.id)}look(l.id);for(const f of l.who.o){if(q('.ends'))break;click(`[data-w="${f}"]`,l.id)}if(!q('.ends'))bad(l.id,'не разгадана');look(l.id);continue}
 for(let i=0;i<l.k.length;i++){const c=l.k[i],id=l.id+'#'+i+c.k;look(id);
  if(c.k==='ask'){click('[data-g="0"]',id);continue}
  if(c.k==='do'){if(!q('#nx').disabled)bad(id,'дальше открыто сразу');for(const g of c.g){const n=c.g.indexOf(g),li=()=>document.querySelectorAll('#lc .goals li')[n];if(li().classList.contains('done'))continue;
    const on=()=>q('[data-h]')?.getAttribute('aria-pressed')==='true';
    const p=g.p[0].filter(Boolean);const have=()=>[...document.querySelectorAll('#lc .mini [aria-pressed=true]')].map(b=>b.dataset.f);
    // как ученик: просто нажимает нужные вещества по порядку
    for(const f of p)if(!(have().every(x=>p.includes(x))&&have().includes(f)))click(`[data-f="${f}"]`,id);
    if(!li().classList.contains('done')&&g.h!=null&&on()!==!!g.h)click('[data-h]',id);
    if(!li().classList.contains('done')){bad(id,'шаг не засчитан',g.t,[...document.querySelectorAll('#lc .mini [aria-pressed=true]')].map(b=>b.dataset.f),on());}look(id)}}
  if(c.k==='lab'){for(const x of ROUTE[l.id])click(`[data-x="${x}"]`,id);look(id)}
  if(c.k==='mix'){for(const m of['mag','wat','fil','eva'])click(`[data-m="${m}"]`,id);look(id)}
  if(c.k==='quiz'){for(const k of c.o.keys())if(k!==c.a)click(`[data-c="${k}"]`,id);click(`[data-c="${c.a}"]`,id);look(id)}
  if(q('#nx').disabled||q('#nx').hidden){bad(id,'застряли');break}q('#nx').click()}
 if(!q('.ends'))bad(l.id,'нет конца');look(l.id+' конец')}
// проверь себя: каждая глава, отвечаем первым вариантом, в конце должен быть итог
for(const g of C_.grades.filter(g=>!gr||g.n===gr))for(let i=0;i<g.ch.length;i++){const h=`#t-${g.n}-${i}`;await new Promise(r=>{addEventListener('hashchange',r,{once:true});location.hash=h});await w(90);
 let n=0;while(q('#lc [data-dq]')&&n<12){look(h+'#'+n);click('[data-dq="0"]',h);look(h+'#'+n+' ответ');if(!click('#nx',h))break;n++}
 if(n<Math.min(8,g.ch[i].L.length*2))bad(h,'мало вопросов',n);if(!q('.ends'))bad(h,'нет итога');look(h+' итог')}
removeEventListener('error',er);console.error=ce;
// главная и словарь: страница не шире экрана (сравниваем с clientWidth: innerWidth на телефоне растягивается вместе со страницей)
const go=async h=>{await new Promise(r=>{addEventListener("hashchange",r,{once:true});location.hash=h});await w(200)},wide=n=>{const d=document.documentElement;if(d.scrollWidth>d.clientWidth)bad(n,"ширина",d.scrollWidth)};
await go("#path");for(const g of C_.grades){q(`[data-gr="${g.n}"]`).click();await w(60);wide("главная "+g.n)}await go("#ref");wide("словарь");
const m=JSON.parse(localStorage.himlab);return JSON.stringify({cards,пройдено:m.course.length,bad:out.length,out:out.slice(0,lim)})};
