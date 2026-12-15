const fs=require('fs'),d=process.argv[2];const{Chem,St,Org}=new Function(fs.readFileSync(d+'/chem.js','utf8')+';'+fs.readFileSync(d+'/org.js','utf8')+';'+fs.readFileSync(d+'/stage3d.js','utf8')+';return{Chem,Org,St:Stage3D}')();
const n=Object.keys(Chem.R);let c=0,bad=0,none=0;const hex=/^#[0-9a-f]{6}$/;
const chk=(o,p,id)=>{for(const k in o){const v=o[k];if(v==null)continue;if(typeof v==='number'&&!Number.isFinite(v)||typeof v==='string'&&v[0]!=='#'&&k!=='fireAt'||typeof v==='string'&&v[0]==='#'&&!hex.test(v)){bad++;if(bad<9)console.log(id,p+k,v)}if(typeof v==='object')chk(v,p+k+'.',id)}};
for(let i=0;i<n.length;i++)for(let j=i;j<n.length;j++)for(const h of[false,true])for(const[a,b]of j==i?[[n[i],null]]:[[n[i],n[j]],[n[j],n[i]]]){const r=Chem.react(a,b,h),p=St.plan(r,a,b,Chem);c++;
 if(p.objs.length>3)console.log('objs',a,b);for(const t of[0,1,2.5,4,6,8,11,15,40])chk(p.at(t),'',a+'+'+b+(h?'*':''));
 const s=p.at(40);if(s.lv==null&&!(s.heap.h>.01)&&!p.objs.length&&!s.inA&&!s.drops){none++;if(none<9)console.log('пусто',a,b,h)}}
// органика: все пары, для которых есть реакция, цвет или текст
const E={KMnO4:{st:'s',name:'',col:'#4a1a4f',cw:'',f:'KMnO4'},MnO2:{st:'s',name:'',col:'#26221f',cw:'чёрный',f:'MnO2'}},C2={R:{...Chem.R,...Org.EX},info:f=>Org.EX[f]||E[f]||Chem.info(f)},K=Object.keys(C2.R);
for(const a of K)for(const b of[null,...K])for(const h of[false,true]){const r=Org.own(a,b,h);if(!r||!r.ok&&!r.ind&&!r.need&&/такая пара/.test(r.say||''))continue;const p=St.plan(r,a,b,C2);c++;for(const t of[0,1,2.5,4,6,8,11,15,40])chk(p.at(t),'',a+'+'+b+(h?'*':''));const s=p.at(40);if(s.lv==null&&!(s.heap?.h>.01)&&!p.objs.length&&!s.inA&&!s.drops){none++;console.log('пусто',a,b,h)}}
console.log({c,bad,none});
