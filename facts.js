/* «А ты знал?»: интересные факты о веществах. Тексты свои, факты сверены минимум по двум источникам.
   Ключ: вещество. at урок, где о нём впервые рассказывают, n название, f формула, pic рисунок карточки (можно без него,
   тогда остаётся прошлый рисунок), w слово в словаре (если есть), x факты (1–2 коротких), src ссылки для взрослых (детям не показываем).
   Список всех фактов с источниками: «Источники фактов.md». Карточка встаёт в урок перед первой проверкой. */
const Facts=(()=>{
const L={
'кислород':{at:'k7-14',n:'Кислород',f:'O2',pic:'mols:O2',
 x:['Кислород открыли почти одновременно несколько учёных. Англичанин Джозеф Пристли получил его в 1774 году и назвал «воздухом без флогистона». Привычное имя газу дал француз Антуан Лавуазье.',
    'В воздухе кислорода около пятой части: из каждых 100 литров воздуха на него приходится 21 литр.'],
 src:['https://www.acs.org/education/whatischemistry/landmarks/josephpriestleyoxygen.html','https://www.sciencehistory.org/education/scientific-biographies/joseph-priestley/','https://www.sciencehistory.org/stories/magazine/artificial-clouds-and-inflammable-air-the-science-and-spectacle-of-the-first-balloon-flights-1783/']},
'водород':{at:'k7-18',n:'Водород',f:'H2',pic:'mols:H2',
 x:['Водород первым подробно изучил англичанин Генри Кавендиш в 1766 году. Он получал газ из металла и кислоты и назвал его «горючим воздухом», потому что тот легко загорается.'],
 src:['https://www.sciencehistory.org/stories/magazine/artificial-clouds-and-inflammable-air-the-science-and-spectacle-of-the-first-balloon-flights-1783/','https://royalsocietypublishing.org/doi/10.1098/rsta.2014.0229']},
'алюминий':{at:'k9-49',n:'Алюминий',f:'Al',pic:'el:Al:Алюминий',
 x:['Алюминия в земной коре больше, чем любого другого металла. Но достать его из руды так трудно, что в XIX веке он был дорогой редкостью: им даже увенчали верхушку памятника Вашингтону в США.',
    'Дешёвым алюминий сделали француз Поль Эру и американец Чарльз Холл. В 1886 году они, не зная друг о друге, придумали добывать его электрическим током.'],
 src:['https://www.sciencehistory.org/education/scientific-biographies/paul-heroult-and-charles-m-hall/','https://www.sciencehistory.org/stories/magazine/aluminum-common-metal-uncommon-past/','https://www.acs.org/education/whatischemistry/landmarks/aluminumprocess.html']},
'бензол':{at:'k10-19',n:'Бензол',f:'C6H6',pic:'mols:C6H6',
 x:['Бензол первым выделил Майкл Фарадей в 1825 году. Он нашёл его в маслянистой жидкости, которая копилась в баллонах с газом для фонарей. Тот газ делали из китового жира.',
    'Кольцо в молекуле бензола предложил немецкий химик Август Кекуле в 1865 году. Сам он рассказывал, что идею ему подсказал сон про змею, которая кусает свой хвост.'],
 src:['https://www.rigb.org/explore-science/explore/collection/michael-faradays-sample-benzene','https://www.rigb.org/explore-science/explore/blog/tiny-vial-changed-world-benzene-200','https://pubs.rsc.org/en/content/articlehtml/2015/cs/c5cs90085a']},
'фуллерен':{at:'k11-16',n:'Фуллерен',f:'C60',pic:'c60',w:'Фуллерен',
 x:['Молекулу из 60 атомов углерода открыли в 1985 году Роберт Кёрл, Гарольд Крото и Ричард Смолли. Через 11 лет за неё дали Нобелевскую премию по химии.',
    'Она устроена как футбольный мяч: 12 пятиугольников и 20 шестиугольников. Название дали в честь архитектора Бакминстера Фуллера, который строил похожие купола.'],
 src:['https://www.nobelprize.org/prizes/chemistry/1996/press-release/','https://www.sciencehistory.org/education/scientific-biographies/richard-smalley-robert-curl-harold-kroto/']},
};
const BULB='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#ffd23f"/><path d="M24 9a11 11 0 0 0-6.5 19.9c1 .8 1.5 1.8 1.5 3.1h10c0-1.3.5-2.3 1.5-3.1A11 11 0 0 0 24 9Z" fill="#fff"/><rect x="19" y="34" width="10" height="3.4" rx="1.6" fill="#161c4a"/><rect x="20.5" y="38.6" width="7" height="2.8" rx="1.4" fill="#161c4a"/><path d="M21 27l3-5 3 5" fill="none" stroke="#f08a00" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CSS=`.fact{display:grid;gap:12px;margin-bottom:12px}.fact p{margin:0;background:light-dark(#fff,#233360);color:var(--ink);border-radius:24px;padding:14px 18px;box-shadow:var(--puff);font-size:19px;line-height:1.45}
.fhd{display:flex;align-items:center;gap:12px;margin-bottom:12px}.fhd svg{width:56px;height:56px;flex:none;border-radius:50%;box-shadow:var(--puff)}.fhd h2{margin:0!important}
.fwho{display:inline-block;background:light-dark(color-mix(in oklab,var(--cc) 24%,#fff),#2f4379);color:var(--ink);border-radius:14px;padding:3px 12px;font-weight:800;font-size:15px;margin-top:4px}
.dfact{margin:14px 0 6px;background:light-dark(#fff8d9,#2f4379);border-radius:20px;padding:10px 16px}.dfact h3{display:flex;align-items:center;gap:8px;margin:0 0 4px}.dfact h3 svg{width:28px;height:28px}.dfact p{margin:0 0 6px}
@media(min-width:1000px) and (min-height:700px){.fact p{font-size:22px;padding:18px 22px}.fhd svg{width:68px;height:68px}}
@media(max-width:700px){.fact p{font-size:17px;border-radius:20px}.fhd svg{width:46px;height:46px}}`;
if(typeof document!=='undefined'){const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)}
const byW=Object.fromEntries(Object.entries(L).filter(([,v])=>v.w).map(([k,v])=>[v.w,k]));
// карточка встаёт перед первой проверкой урока: объяснение уже было
function put(C){for(const[key,v]of Object.entries(L)){const l=C.all.find(l=>l.id===v.at);if(!l||!l.k||l.k.some(c=>c.k==='fact'))continue;
  const i=l.k.findIndex(c=>c.k==='quiz');l.k.splice(i<0?l.k.length:i,0,{k:'fact',key,pic:v.pic})}}
const card=(c,F=s=>s)=>{const v=L[c.key];return`<div class="fhd">${BULB}<div><h2>А ты знал?</h2><span class="fwho">${v.n}${v.f?' '+F(v.f):''}</span></div></div><div class="fact">${v.x.map(x=>`<p>${F(x)}</p>`).join('')}</div>`};
const dict=(w,F=s=>s)=>{const k=byW[w];if(!k)return'';return`<div class="dfact"><h3>${BULB}А ты знал?</h3>${L[k].x.map(x=>`<p>${F(x)}</p>`).join('')}</div>`};
if(typeof Course!=='undefined')put(Course);
return{L,put,card,dict}})();
