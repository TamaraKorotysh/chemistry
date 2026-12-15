/* Объёмные рисунки к урокам. Имена те же, что в pics.js: если здесь есть сцена с таким именем, урок покажет её,
   а плоский рисунок останется запасным. Холст один на все рисунки, он останавливается, когда его не видно.
   Новая сцена: функция в SCENES. Получает kit (шары-атомы, молекулы, пузырь, луч, тень) и возвращает
   {alt, cap, len, re (есть что показать ещё раз), labels, fit(ширина:высота, ширина в пикселях) → {w,h,y,floor}, at(t,clock,yaw) → места подписей}. Картинка зависит только от t, clock и yaw. */
const Pics3D=(()=>{
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const pop=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)))-1;return 1+2.4*x*x*x+1.4*x*x};

const J=i=>{const x=Math.sin(i*127.1+3.7)*43758.5;return x-Math.floor(x)};
const rad=e=>(Pics.C[e]?.[1]||24)/25;

// ---------- молекулы: [знак, x, y, z], единица — радиус атома кислорода ----------
const MOL=(()=>{const M={},d=(a,b)=>.8*(rad(a)+rad(b)),R=Math.PI/180;
  const mid=q=>{for(const i of[1,2,3]){const s=i===3?0:(Math.min(...q.map(a=>a[i]-rad(a[0])))+Math.max(...q.map(a=>a[i]+rad(a[0]))))/2;q.forEach(a=>a[i]-=s)}return q};
  for(const e of'C S Mg Zn Fe H O N Cl'.split(' '))M[e]=[[e,0,0,0]];
  const two=(a,b)=>[[a,-d(a,b)/2,0,0],[b,d(a,b)/2,0,0]];
  for(const[f,a,b]of[['H2','H','H'],['O2','O','O'],['N2','N','N'],['Cl2','Cl','Cl'],['F2','F','F'],['Br2','Br','Br'],['I2','I','I'],['NO','N','O'],['CO','C','O'],['HCl','H','Cl'],['MgO','Mg','O'],['FeS','Fe','S']])M[f]=two(a,b);
  const line=(c,e)=>[[c,0,0,0],[e,-d(c,e),0,0],[e,d(c,e),0,0]];M.CO2=line('C','O');M.MgCl2=line('Mg','Cl');M.ZnCl2=line('Zn','Cl');
  const bent=(c,e,g)=>{const l=d(c,e),a=g/2*R;return[[c,0,0,0],[e,-l*Math.sin(a),-l*Math.cos(a),0],[e,l*Math.sin(a),-l*Math.cos(a),0]]};
  M.H2O=bent('O','H',104.5);M.O3=bent('O','O',117);M.SO2=bent('S','O',119);M.H2S=bent('S','H',92);M.NO2=bent('N','O',134);
  {const l=d('S','O');M.SO3=[['S',0,0,0],...[90,210,330].map(a=>['O',l*Math.cos(a*R),l*Math.sin(a*R),0])]}
  {const l=d('N','H');M.NH3=[['N',0,0,0],...[20,140,260].map(a=>['H',l*.93*Math.cos(a*R),-l*.37,l*.93*Math.sin(a*R)])]}
  {const l=d('C','H');M.CH4=[['C',0,0,0],['H',0,l,0],...[25,145,265].map(a=>['H',l*.943*Math.cos(a*R),-l/3,l*.943*Math.sin(a*R)])]}
  {const l=d('P','P')*.64;M.P4=[['P',0,l,0],...[40,160,280].map(a=>['P',l*.943*Math.cos(a*R),-l/3,l*.943*Math.sin(a*R)])]}
  {const l=d('S','S');M.S8=[...Array(8)].map((_,i)=>['S',l*1.25*Math.cos(i*Math.PI/4),i%2?.4:-.4,l*1.25*Math.sin(i*Math.PI/4)])}
  {const o=d('O','O')/2,h=d('O','H'),f=34.5*R;M.H2O2=[['O',-o,0,0],['O',o,0,0],['H',-o-h*.1,h*Math.cos(f),h*Math.sin(f)],['H',o+h*.1,-h*Math.cos(f),h*Math.sin(f)]]}
  for(const f in M)mid(M[f]);
  for(const f in Org.MOLS)M[f]??=Org.shape(Org.MOLS[f][0],(a,b,o)=>d(a,b)*(o>1?.9:1)).a;return M})();// органика: форма из org.js
const lab=f=>Pics.sub(Org.MOLS[f]?.[2]||f);
const TILT={S8:.85,P4:.15,CH4:.1,NH3:.12};// наклон к зрителю, чтобы форма была видна
const ext=f=>{const a=(TILT[f]||.05)+.17;return MOL[f].reduce((m,[e,x,y,z])=>[Math.max(m[0],Math.hypot(x,z)+rad(e)),Math.max(m[1],Math.abs(y)*Math.cos(a)+Math.hypot(x*.5,z)*Math.sin(a)+rad(e))],[0,0])};
const eq=a=>a.split('=').map(s=>s.split('+').map(q=>{const m=q.match(/^(\d*)(.+)$/);return[+m[1]||1,m[2]]}));
const side=q=>q.map(([n,f])=>(n>1?n:'')+lab(f)).join(' + ');

// поле рисунка: ширина всегда 10, u — сколько в одном пикселе, top и bot — где кончается место; cap — подпись сверху, от неё зависит число строк
const field=(a,w,cap)=>{const H=10/a,u=10/w;return{w:10,h:H,y:0,floor:-H*.36,u,top:H/2-(cap?(w<420?18+21*Math.ceil(String(cap).length*8.6/(w-80)):26+25*Math.ceil(String(cap).length*10.4/(w-84)))*u:.35),bot:-H/2+.2,W:10}};
// разложить n предметов [ширина, высота] в клетки так, чтобы они вышли крупнее
const grid=(n,ex,W,H,lab=0,min=0)=>{let b=null;for(let c=1;c<=n;c++){if(c>1&&W/c<min)break;const r=Math.ceil(n/c),cw=W/c,ch=H/r,s=Math.min(...ex.map(e=>Math.min(cw*.46/e[0],(ch-lab)*.44/e[1])))*(n===2&&c===2&&W>6?1.3:1);if(!b||s>b.s*1.04)b={s,c,r,cw,ch}}
  if(n===2&&b.c===2&&W>6)b.s/=1.3;// два предмета лучше рядом
  b.at=i=>{const r=Math.floor(i/b.c),m=r===b.r-1?n-r*b.c:b.c;return[(i%b.c-(m-1)/2)*b.cw,H/2-(r+.5)*b.ch]};return b};

const SCENES={
// капля → молекула → атом: каждый следующий предмет вырастает из предыдущего, будто его приблизили
zoom(k){
  const{THREE,root,v}=k,dropC=v(),spot=v(),bubC=v(),O=v(),atC=v();let P;
  const drop=k.drop();root.add(drop);
  const specks=new THREE.Group();[[0,0],[.55,.35],[-.5,.42],[.1,-.62],[-.6,-.25],[.62,-.3]].forEach(([x,y],i)=>{const m=k.mol('H2O',.15);m.position.set(x,y,0);m.rotation.set(i,i*2,i*1.3);specks.add(m)});k.above(specks);root.add(specks);
  const ring=k.ring(),lens=k.bubble(),mol=k.mol('H2O',1),atom=k.atom('O',1),b1=k.beam(),b2=k.beam();root.add(ring,lens,mol,atom,b1,b2);
  const sh=[k.shadow(),k.shadow(),k.shadow()];root.add(...sh);
  return{alt:'Капля воды, внутри неё молекула воды, в молекуле атом кислорода',cap:'Увеличиваем всё сильнее',len:5,re:1,
    labels:[{t:'капля'},{t:'молекула'},{t:'атом'},{t:'O',c:'sym'}],
    fit(a){P=a<1.2?{w:8.5,h:9.3,y:.35,floor:-3.1,d:[-2.65,-1.05,0,1.3],b:[.1,2.15,0,1.75],a:[2.75,-1.05,0,1.3]}
      :{w:10.2,h:6.1,y:-.1,floor:-2,d:[-3.65,-.05,0,1.28],b:[-.1,.3,0,1.6],a:[3.65,.1,0,1.2]};return P},
    at(t,c,yaw){
      const bob=i=>.05*Math.sin(c*1.3+i*2),[dx,dy,dz,dr]=P.d,s0=Math.max(pop(0,.7,t),.001),k1=sm(1.1,2.6,t),k2=sm(3.2,4.5,t);
      dropC.set(dx,dy+bob(0),dz);const w=.018*Math.sin(c*2.1);drop.position.copy(dropC);drop.scale.set(dr*s0*(1+w),dr*s0*(1-w),dr*s0*(1+w));
      spot.set(dx+dr*.3,dropC.y-dr*.2,dr*.86);const on=sm(.7,1.05,t),r0=dr*.24;
      specks.position.copy(spot);specks.scale.setScalar(r0*Math.max(on,.001));ring.position.copy(spot);ring.scale.setScalar(r0*Math.max(on,.001));
      const go=(A,B,q,out)=>{out.copy(A).lerp(B,q);out.y+=Math.sin(q*Math.PI)*.35;return out},B=v(P.b[0],P.b[1]+bob(1),0),br=mix(r0,P.b[3],k1);
      go(spot,B,k1,bubC);lens.position.copy(bubC);lens.scale.setScalar(br);lens.visible=mol.visible=b1.visible=k1>0;
      mol.position.copy(bubC);mol.scale.setScalar(br*.5);mol.rotation.set(.12*Math.sin(c*.7),yaw+.55*Math.sin(c*.45),0);
      k.setBeam(b1,spot,r0,bubC,br,.9*k1);
      mol.updateMatrixWorld(true);mol.userData.O.getWorldPosition(O);const or=br*.5*mol.userData.O.userData.r,ar=mix(or,P.a[3],k2);
      go(O,v(P.a[0],P.a[1]+bob(2),0),k2,atC);atom.position.copy(atC);atom.scale.setScalar(ar);atom.visible=b2.visible=k2>0;k.setBeam(b2,O,or,atC,ar,.9*k2);
      [[dropC,dr*s0,1],[bubC,br,k1*.45],[atC,ar,k2]].forEach(([p,r,a],i)=>k.setShadow(sh[i],p,r,a,P.floor));
      const under=(p,r)=>v(p.x,p.y-r-.5,p.z);
      return[[v(dx,dy-dr-.5,0),sm(.4,.8,t)],[under(B,P.b[3]),sm(2.3,2.8,t)],[under(v(P.a[0],P.a[1],0),P.a[3]),sm(4.2,4.7,t)],[atC,sm(4,4.5,t),ar]]}}},
// одна-четыре модели молекул с названиями
mols(k,a){const f=a.split(','),ms=f.map(x=>k.mol(x,1,{sign:1})),sh=f.map(()=>k.shadow()),ex=f.map(ext);let G,F;k.root.add(...ms,...sh);
  return{alt:'Модели молекул: '+f.map(x=>`${x}${Pics.NM[x]?', '+Pics.NM[x]:''}`).join('; '),len:2,labels:f.map(x=>({t:lab(x),s:Pics.NM[x]})),
    fit(as,w){F=field(as,w);F.lab=64*F.u;G=grid(f.length,ex,9.5,F.top-F.bot,F.lab,122*F.u);G.s=Math.min(G.s,F.h*.17,1.5);return F},
    at(t,c,yaw){return ms.map((m,i)=>{const[x,y0]=G.at(i),y=y0+(F.top+F.bot)/2+F.lab/2,s=Math.max(G.s*pop(i*.15,i*.15+.6,t),.001);
      m.position.set(x,y+.05*Math.sin(c*1.2+i*2),0);m.scale.setScalar(s);m.rotation.set((TILT[f[i]]||.05)+.07*Math.sin(c*.7+i),yaw+.55*Math.sin(c*.5+i*1.3),0);
      k.setShadow(sh[i],m.position,G.s*ex[i][0]*.8,y0<-.5||G.r===1?1:.35,F.floor);
      return[k.v(x,f.length===1?y-G.s*ex[i][1]-F.lab*.75:y0+(F.top+F.bot)/2-G.ch/2+F.lab*.55,0),sm(i*.15+.2,i*.15+.6,t)]})}}},
// реакция: копии атомов слева перелетают направо и собираются в новые вещества
rx(k,a){const{v}=k,S=eq(a).map(q=>q.flatMap(([n,f])=>Array(n).fill(f))),L=S[0].map(f=>k.mol(f,1,{sign:1})),arr=k.arrow();k.root.add(...L,arr);
  const pool=S[0].flatMap((f,i)=>MOL[f].map((q,j)=>({e:q[0],i,j}))),fly=[];
  S[1].forEach((f,i)=>MOL[f].forEach(q=>{const n=pool.findIndex(p=>p.e===q[0]&&!p.u);if(n<0)return;pool[n].u=1;const m=k.atom(q[0],rad(q[0]),1);k.sign(m,q[0]);k.root.add(m);fly.push({m,from:pool[n],i,q:v(q[1],q[2],q[3])})}));
  let F,G,s,yc;const P=v(),Q=v(),R=new k.THREE.Object3D(),len=1.4+S[1].length*.6+1.5,ex=S.map(x=>x.map(ext));
  const put=(o,d,i,c,yaw)=>{const[x,y]=G[d].at(i);o.position.set((d?1:-1)*2.95+x,yc+y+.04*Math.sin(c*1.3+i*2+d),0);o.rotation.set((TILT[S[d][i]]||.05)+.05*Math.sin(c*.7+i),yaw+.28*Math.sin(c*.5+i+d*2),0)},all=pool.every(p=>p.u);// при лишних атомах подпись была бы неправдой
  return{alt:'Реакция в моделях молекул: '+a.replace('=',' → '),len,re:1,cap:all?'Атомы те же, соседи новые':'',labels:eq(a).map(q=>({t:side(q)})),
    fit(as,w){F=field(as,w,this.cap);const lab=48*F.u,b=F.bot+lab;G=ex.map((e,d)=>grid(e.length,e,3.9,F.top-b));s=Math.min(G[0].s,G[1].s,.95);yc=(F.top+b)/2;F.ly=F.bot+lab*.5;arr.position.set(0,yc,0);return F},
    at(t,c,yaw){L.forEach((m,i)=>{put(m,0,i,c,yaw);m.scale.setScalar(Math.max(s*pop(i*.12,i*.12+.6,t),.001));m.updateMatrixWorld(true)});
      arr.scale.set(Math.max(sm(.8,1.2,t),.001),1,1);
      for(const{m,from,i,q}of fly){const g=sm(1.3+i*.6,2.7+i*.6,t);L[from.i].children[from.j].getWorldPosition(P);put(R,1,i,c,yaw);R.scale.setScalar(s);R.updateMatrix();Q.copy(q).applyMatrix4(R.matrix);
        m.visible=g>0;m.position.copy(P).lerp(Q,g);m.position.z+=Math.sin(g*Math.PI)*2.2;m.position.y+=Math.sin(g*Math.PI)*.5;m.scale.setScalar(s*m.userData.r)}
      return[[v(-2.95,F.ly,0),sm(.2,.6,t)],[v(2.95,F.ly,0),sm(len-1,len-.4,t)]]}}},
// частицы в стеклянной коробке: одинаковые или разные
crowd(k,a){const mx=a==='mix',n=18,g=new k.THREE.Group(),box=k.box(),ms=[...Array(n)].map((_,i)=>k.mol(mx&&[1,4,6,9,11,14,16].includes(i)?(i%3?'O2':'CO2'):'H2O',1,{low:1})),sh=k.shadow();g.add(box,...ms);k.root.add(g,sh);let F,D,s;
  return{alt:mx?'В коробке молекулы трёх веществ вперемешку':'В коробке только молекулы воды',cap:mx?'Смесь: частицы разных веществ':'Чистое вещество: частицы одинаковые',len:1.5,labels:[],
    fit(as,w){F=field(as,w,this.cap);const h=Math.min(F.top-F.bot-.9,7);D=[Math.min(h*1.25,7.6),h,Math.min(h*.8,4)];box.userData.set(...D);s=Math.min(D[0]/3,D[1]/3)*.235;g.position.y=(F.top+F.bot)/2+.1;return F},
    at(t,c,yaw){g.rotation.y=.6*Math.tanh(yaw)-.3+.14*Math.sin(c*.35);g.scale.setScalar(Math.max(pop(0,.7,t),.001));
      ms.forEach((m,i)=>{const q=[i%3-1,1-Math.floor(i/3)%3,i<9?.25:-.25],w=x=>.1*Math.sin(c*(.5+J(i+x)*.5)+J(i+x+9)*6);m.scale.setScalar(s);
        m.position.set(...q.map((x,j)=>(x*(j<2?.31:1)+(J(i*3+j)-.5)*.07+w(j)*.4)*D[j]));m.rotation.set(J(i)*6+c*.2,J(i+40)*6+c*.3,J(i+80)*6)});
      k.setShadow(sh,k.v(0,g.position.y,0),D[0]*.42,1,F.floor);return[]}}},
// лёд, вода и пар: молекулы одни и те же, расположены по-разному
state(k){const T=['лёд','вода','пар'],N=[18,18,5],B=T.map((_,j)=>{const g=new k.THREE.Group(),box=k.box(),ms=[...Array(N[j])].map(()=>k.mol('H2O',1,{low:1})),sh=k.shadow();g.add(box,...ms);k.root.add(g,sh);return{g,box,ms,sh}});let F,h,s,z=1;const w0=2.55;
  const tri=x=>{x=x-Math.floor(x);return x<.5?4*x-1:3-4*x};
  return{alt:'Молекулы воды: во льду стоят рядами, в воде двигаются вплотную, в паре летают далеко друг от друга',cap:'Молекулы везде одни и те же: H₂O',len:1.5,labels:T.map(t=>({t})),
    fit(as,w){F=field(as,w,this.cap);F.lab=40*F.u;const q=F.top-F.bot-F.lab-.2;h=Math.min(Math.max(q,3.3),6.4);z=Math.min(1,q/3.3);s=.215;F.c=F.bot+F.lab+.15+q/2;B.forEach(b=>b.box.userData.set(w0,h,2));return F},
    at(t,c,yaw){B.forEach(({g,ms,sh},j)=>{g.position.set((j-1)*3.12,F.c,0);g.rotation.y=.8*Math.tanh(yaw)+.16*Math.sin(c*.4+j)-.1;g.scale.setScalar(Math.max(z*pop(j*.15,j*.15+.6,t),.001));
        ms.forEach((m,i)=>{m.scale.setScalar(s*(j===2?1.15:1));const x=i%3-1,y=Math.floor(i/3)%3,z=i<9?.45:-.45,o=.02*Math.sin(c*9+i*2.4);
          if(j===0){m.position.set(x*.8+o,-h/2+.55+y*.84,z+o);m.rotation.set(0,z>0?0:.5,(x+y)%2?Math.PI:0)}
          else if(j===1){const f=q=>Math.sin(c*(.5+J(i+q)*.5)+J(i+q+20)*6);m.position.set(x*.76+(J(i)-.5)*.3+f(1)*.16,-h/2+.5+y*.68+(J(i+7)-.5)*.3+f(2)*.12,z+f(3)*.2);m.rotation.set(J(i+3)*6+c*.4*f(4)*.3,J(i+5)*6+c*.3,J(i+6)*6)}
          else{const R=[w0/2-.45,h/2-.45,.5];m.position.set(...R.map((r,q)=>r*tri(J(i*3+q+31)+c*(.1+J(i+q*7)*.07))));m.rotation.set(J(i)*6+c*.8,J(i+2)*6+c,J(i+4)*6)}});
        k.setShadow(sh,k.v(g.position.x,F.c-h*z/2+z,0),1.1*z,1,F.floor)});
      return T.map((_,j)=>[k.v((j-1)*3.12,F.bot+F.lab*.55,0),sm(j*.15+.2,j*.15+.6,t)])}}},
// алмаз и графит из одних и тех же атомов
allo(k){const D=k.diamond(1.5,1.5,1.5),g=new k.THREE.Group(),Ls=[0,1,2].map(i=>{const l=k.graphene();l.position.y=(1-i)*1.75;g.add(l);return l}),sh=[k.shadow(),k.shadow()];k.root.add(D.g,g,...sh);let F,y,s;
  return{alt:'Слева алмаз: каждый атом углерода держится за соседей со всех сторон. Справа графит: атомы лежат слоями, слои скользят',cap:'Атомы одни и те же: углерод',len:1.5,labels:[{t:'алмаз',s:'очень твёрдый'},{t:'графит',s:'слои скользят'}],
    fit(as,w){F=field(as,w,this.cap);F.lab=58*F.u;const h=F.top-F.bot-F.lab;s=Math.min(1,h/5.3);y=F.bot+F.lab+h/2;return F},
    at(t,c,yaw){D.g.position.set(-2.55,y,0);D.g.rotation.set(.22,yaw+.4+.45*Math.sin(c*.35),0);D.g.scale.setScalar(Math.max(s*.92*pop(0,.6,t),.001));
      g.position.set(2.45,y,0);g.rotation.set(.15,yaw+.3+.3*Math.sin(c*.35+1),0);g.scale.setScalar(Math.max(s*.8*pop(.2,.8,t),.001));Ls.forEach((l,i)=>l.position.x=(i===1?.55:-.35)*Math.sin(c*.8)+(i%2?.35:0));
      k.setShadow(sh[0],D.g.position,1.6*s,1,F.floor);k.setShadow(sh[1],g.position,1.8*s,1,F.floor);
      return[-2.5,2.5].map((x,i)=>[k.v(x,F.bot+F.lab*.55,0),sm(.3+i*.2,.7+i*.2,t)])}}},
// фуллерен: мячик из 60 атомов углерода, его можно крутить
c60(k){const g=new k.THREE.Group(),sh=k.shadow(),P=Pics.C60.p.map(q=>k.v(...q).multiplyScalar(.5));P.forEach(p=>{const m=k.ball3(Pics.C.C[0],.25);m.position.copy(p);g.add(m)});Pics.C60.b.forEach(([i,j])=>g.add(k.stick(P[i],P[j],.085,'#e6eef6')));k.root.add(g,sh);let F,s;
  return{alt:'Фуллерен: 60 атомов углерода соединены в полый мячик из пятиугольников и шестиугольников',cap:'60 атомов углерода',len:1.5,labels:[{t:'фуллерен C₆₀'}],
    fit(as,w){F=field(as,w,this.cap);F.lab=44*F.u;s=Math.min((F.top-F.bot-F.lab-.2)/5.6,1.1);g.position.y=F.bot+F.lab+.1+2.75*s;return F},
    at(t,c,yaw){g.rotation.set(.3+.1*Math.sin(c*.4),yaw+c*.25,0);g.scale.setScalar(Math.max(s*pop(0,.7,t),.001));k.setShadow(sh,g.position,2.3*s,1,F.floor);return[[k.v(0,F.bot+F.lab*.55,0),sm(.4,.8,t)]]}}},
// ионы металла и общие электроны; в сплаве есть чужие атомы
metal(k,a){const mx=a==='mix',M=k.metal(5,4,3,mx?[7,16,22,31,38,45,52]:[]),sh=k.shadow();k.root.add(M.g,sh);let F,s;
  return{alt:mx?'Сплав: среди ионов металла стоят чужие атомы крупнее':'Ионы металла стоят рядами, между ними бегают общие электроны',cap:mx?'Сплав: чужие атомы мешают слоям скользить':'Голубые точки — общие электроны',len:1.5,labels:[{t:mx?'поэтому сплав твёрже':'ионы металла'}],
    fit(as,w){F=field(as,w,this.cap);F.lab=40*F.u;const h=F.top-F.bot-F.lab;s=Math.min(h/5.2,1.4);M.g.position.y=F.bot+F.lab+h/2+.05;return F},
    at(t,c,yaw){M.g.rotation.set(.12,yaw-.42+.16*Math.sin(c*.35),0);M.g.scale.setScalar(Math.max(s*pop(0,.7,t),.001));M.run(c,0);k.setShadow(sh,M.g.position,2.5*s,1,F.floor);return[[k.v(0,F.bot+F.lab*.5,0),sm(.4,.8,t)]]}}},
// соль в воде: молекулы воды окружают ион и уводят его
dis(k){const{v,THREE}=k,g=new THREE.Group(),W=[],out=[];k.root.add(g);
  for(let i=0;i<27;i++){const p=[i%3,Math.floor(i/3)%3,Math.floor(i/9)],na=(p[0]+p[1]+p[2])%2===0,m=k.ion(na?'Na⁺':'Cl⁻',na?.4:.54);m.position.set(p[0]-1,p[1]-1,p[2]-1);const o=i===26?0:i===23?1:-1;
    if(o<0)g.add(m);else{out[o]={m,r:na?.4:.54,home:m.position.clone(),na};k.root.add(m)}}
  out.forEach((o,j)=>[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].forEach((d,i)=>{const m=k.mol('H2O',1,{low:1});k.root.add(m);W.push({m,o,d:v(...d).applyEuler(new THREE.Euler(.5,.6,.3)),i:i+j*6})}));
  const sh=[k.shadow(),k.shadow(),k.shadow()];k.root.add(...sh);let F,s,y,E;const A=v(),B=v(),dir=v(),q=new THREE.Quaternion(),U=v(0,1,0);
  return{alt:'Слева кристалл соли. Молекулы воды окружили ионы натрия и хлора и увели их в раствор',cap:'Молекулы воды растаскивают ионы',len:4.6,re:1,labels:[{t:'кристалл соли'},{t:'ионы в воде'}],
    fit(as,w){F=field(as,w,this.cap);F.lab=40*F.u;const h=F.top-F.bot-F.lab;y=F.bot+F.lab+h/2;const st=as<1.7;s=Math.min(.95,h/(st?5.4:4.2));E=st?[v(2.7,y+h/4,0),v(2.7,y-h/4,0)]:[v(1.25,y,0),v(3.75,y,0)];return F},
    at(t,c,yaw){g.position.set(-2.75,y,0);g.rotation.set(.2,.6*Math.tanh(yaw)-.4+.08*Math.sin(c*.4),0);g.scale.setScalar(Math.max(s*pop(0,.6,t),.001));g.updateMatrixWorld(true);
      out.forEach((o,j)=>{A.copy(o.home).applyMatrix4(g.matrixWorld);const e=sm(1.9+j*.5,3.7+j*.5,t);B.copy(E[j]);B.y+=.06*Math.sin(c+j*2);o.m.position.copy(A).lerp(B,e);o.m.position.z+=Math.sin(e*Math.PI)*1.2;o.m.scale.setScalar(Math.max(g.scale.x*mix(1,1.25,e)*o.r,.001))});
      for(const{m,o,d,i}of W){const j=o.na?0:1,n=sm(.7+j*.5,2+j*.5,t);dir.copy(d).applyAxisAngle(U,yaw+.35*Math.sin(c*.5+j));const ws=.31*s,R=o.m.scale.x+ws*(o.na?1.75:1.65);
        A.set(E[j].x+(J(i)-.5)*2.6,E[j].y+(J(i+9)-.5)*2,J(i+5)-.5);B.copy(o.m.position).addScaledVector(dir,R);m.position.copy(A).lerp(B,n);
        q.setFromUnitVectors(U,dir.clone().multiplyScalar(o.na?-1:1));m.quaternion.setFromEuler(new THREE.Euler(i,i*2,i*3)).slerp(q,n);m.scale.setScalar(Math.max(ws*pop(.2+i*.03,.8+i*.03,t),.001))}
      k.setShadow(sh[0],g.position,1.9*s,1,F.floor);E.forEach((p,j)=>k.setShadow(sh[j+1],p,1.1*s,.6*sm(2,3.6,t),F.floor));
      return[[v(-2.75,F.bot+F.lab*.5,0),sm(.3,.7,t)],[v(E[0].x<2?2.5:2.7,F.bot+F.lab*.5,0),sm(3.2,3.8,t)]]}}},
// «руки» атомов: сколько связей может держать атом
arms(k,a){const{v,THREE}=k,deg=Math.PI/180,DIR={1:[[1,0,0]],2:[[-1,0,0],[1,0,0]],3:[90,210,330].map(x=>[Math.cos(x*deg),Math.sin(x*deg),0]),4:[[1,1,.6],[-1,1,-.6],[-1,-1,.6],[1,-1,-.6]]},HAND='#7350ee';
  const one=(e,ds)=>{const g=new THREE.Group(),r=rad(e),m=k.atom(e,r);k.sign(m,e);g.add(m);for(const d of ds){const n=v(...d).normalize(),h=k.dot(HAND,.27);h.position.copy(n).multiplyScalar(r+.85);g.add(k.stick(n.clone().multiplyScalar(r*.8),h.position,.15,Pics.C[e][0]),h)}return g};
  if(a==='O'){const E=['H','O','N','C'],nm=['водород','кислород','азот','углерод'],g=E.map((e,i)=>one(e,DIR[i+1])),sh=E.map(()=>k.shadow());k.root.add(...g,...sh);let F,G;
    return{alt:'У водорода одна рука, у кислорода две, у азота три, у углерода четыре',cap:'Руки = валентность',len:1.6,labels:nm.map(t=>({t})),
      fit(as,w){F=field(as,w,this.cap);F.lab=38*F.u;G=grid(4,[[2.1,1.75]],9.4,F.top-F.bot,F.lab,100*F.u);G.s=Math.min(G.s,1);return F},
      at(t,c,yaw){return g.map((m,i)=>{const[x,y0]=G.at(i),yy=y0+(F.top+F.bot)/2,y=yy+F.lab/2;m.position.set(x-(i?0:G.s*.45),y+.04*Math.sin(c*1.2+i*2)-(i===2?G.s*.2:0),0);m.scale.setScalar(Math.max(G.s*pop(i*.15,i*.15+.6,t),.001));m.rotation.set(0,yaw+.4*Math.sin(c*.5+i),0);
        k.setShadow(sh[i],m.position,G.s*1.2,y0<-.3||G.r===1?1:.3,F.floor);return[v(x,yy-G.ch/2+F.lab*.5,0),sm(i*.15+.2,i*.15+.6,t)]})}}}
  // H O H: водороды подходят и берут кислород за руки
  const d=[-1,1].map(q=>v(q*Math.sin(52.25*deg),-Math.cos(52.25*deg),0));
  const g=new THREE.Group(),O=one('O',d.map(q=>q.toArray())),H=d.map(q=>one('H',[q.clone().negate().toArray()])),sh=k.shadow(),D=(1+.85)+(rad('H')+.85)-.16;g.add(O,...H);k.root.add(g,sh);let F,s;
  return{alt:'Два атома водорода держат кислород за обе руки, свободных рук нет',len:3,re:1,labels:[{t:'все руки заняты'}],
    fit(as,w){F=field(as,w,this.cap);F.lab=44*F.u;const h=F.top-F.bot-F.lab;s=Math.min(h/4.6,.95);g.position.y=F.bot+F.lab+h/2+s*.95;return F},
    at(t,c,yaw){g.rotation.y=yaw+.35*Math.sin(c*.45);g.scale.setScalar(Math.max(s*pop(0,.6,t),.001));H.forEach((m,i)=>m.position.copy(d[i]).multiplyScalar(D+1.1*(1-sm(1+i*.6,1.9+i*.6,t))));k.setShadow(sh,k.v(0,g.position.y-s,0),2.2*s,1,F.floor);return[[v(0,F.bot+F.lab*.5,0),sm(2.4,2.9,t)]]}}},
// уголь с порами: чужие молекулы залетают и застревают
pores(k){const g=new k.THREE.Group(),C=k.coal(),sh=k.shadow();g.add(C.g);k.root.add(g,sh);const ms=C.holes.map(([x,y,r],i)=>{const f=i%2?'NH3':'SO2',m=k.mol(f,1,{low:1});g.add(m);return{m,x,y,s:r*.46/Math.max(...ext(f))*1.75}});let F,s;
  return{alt:'Кусок угля с порами. В каждой поре застряла молекула газа',cap:'Чужие молекулы застряли в порах угля',len:3.4,re:1,labels:[],
    fit(as,w){F=field(as,w,this.cap);const h=F.top-F.bot-.5;s=Math.min(h/5.7,1.12);g.position.y=F.bot+.45+h/2;return F},
    at(t,c,yaw){g.rotation.set(.05,yaw*.9-.22+.2*Math.sin(c*.4),0);g.scale.setScalar(Math.max(s*pop(0,.6,t),.001));
      ms.forEach(({m,x,y,s:q},i)=>{const e=sm(.8+i*.25,2.1+i*.25,t),o=2.3*(1-e);m.visible=t>.5;m.position.set(x*(1+o*.5)+o*.2,y*(1+o*.5)+Math.sin(e*Math.PI)*.4,.35+o*1.6);m.scale.setScalar(q);m.rotation.set(i+(1-e)*5+.12*Math.sin(c*2+i),i*2+(1-e)*4+.12*Math.sin(c*1.7+i),0)});
      k.setShadow(sh,g.position,2.9*s,1,F.floor);return[]}}},
// тренажёр «кристаллы»: crystal:вещество:испытание
crystal(k,a){const[f,act]=a.split(':'),{v,THREE}=k,g=new THREE.Group(),sh=k.shadow(),T0=.9,hit=act==='hit',heat=act==='heat',cur=act==='cur',P=[];k.root.add(g,sh);
  let run=null,n;const half=[new THREE.Group(),new THREE.Group()];
  if(f==='NaCl'){n=[5,4,3];for(let i=0;i<60;i++){const x=i%5,y=Math.floor(i/5)%4,z=Math.floor(i/20),na=(x+y+z)%2===0,m=k.ball3(na?'#c9a6ff':'#a9dc5b',na?.36:.5);k.sign(m,na?'+':'−');m.position.set(x-2,y-1.5,z-1);half[y>1?1:0].add(m)}g.add(...half)}
  else if(f==='Cu'){n=[5,4,3];const M=k.metal(5,4,3,[]);g.add(M.g);run=M;P.push(...M.ions)}
  else if(f==='H2O'){n=[5,4,2.6];for(let i=0;i<40;i++){const x=i%5,y=Math.floor(i/5)%4,z=Math.floor(i/20),m=k.mol('H2O',.25,{low:1}),r=new THREE.Euler(0,z*.5,(x+y)%2?Math.PI:0);m.userData.h=v((x-2)*1.02,(y-1.5)*1.02,(z-.5)*1.1);m.userData.r=r;m.userData.up=y>1;P.push(m);g.add(m)}}
  else{n=[4.6,4,3];const D=k.diamond(1.5,1.5,1.5,.75);g.add(D.g);half[0]=D.lo;half[1]=D.hi}
  const ham=hit&&k.hammer(),fl=heat?[-1.4,0,1.4].map(()=>k.flame()):[],lamp=cur&&k.lamp(f==='Cu');if(ham)k.root.add(ham.g);if(fl.length)k.root.add(...fl);if(lamp)k.root.add(lamp.g);const tray=heat&&k.tray();if(tray)k.root.add(tray);
  const glow=heat&&f!=='H2O'&&k.glow(g,f==='Cu'?'#ff5a1c':f==='C'?'#ff5210':'#ff7a3c',f==='Cu'?.75:f==='C'?.42:.16);
  let F,s,y;const NM={NaCl:'соль',Cu:'медь',H2O:'лёд',C:'алмаз'}[f],DO={hit:'удар молотком',heat:'нагрев горелкой',cur:'включён ток'}[act];
  return{alt:`Кристалл: ${NM}${DO?', '+DO:''}`,cap:NM[0].toUpperCase()+NM.slice(1),len:act?3.6:1.2,from:T0-.1,same:f,re:act?1:0,labels:[],
    fit(as,w){F=field(as,w,this.cap);const h=F.top-F.bot;s=Math.min(h*(act?.5:.62)/n[1],1.15);y=F.bot+h*(heat?.62:cur?.4:.46);lamp&&lamp.set(y,s,Math.min(F.top-.35,y+s*n[1]/2+2.2),n[0]/2*s);return F},
    at(t,c,yaw){const e=sm(T0+.35,T0+1.1,t),e2=sm(T0+1,T0+1.9,t);g.position.set(0,y,0);g.scale.setScalar(Math.max(s*pop(0,.7,t),.001));
      g.rotation.set(.12,(cur?.5*Math.tanh(yaw)-.12:yaw-.42)+.12*Math.sin(c*.35),0);const jig=heat&&f!=='H2O'?.03*sm(T0,T0+1.5,t):0;
      if(f==='NaCl'||f==='C'){const sx=f==='NaCl'?1:.2;half[1].position.set(hit?sx*e+.15*e2:0,hit?(f==='NaCl'?.75:.7)*(f==='NaCl'?e2:e):0,0);half[1].rotation.z=hit?-.1*e2:0;half[0].position.y=hit?-.25*e2:0;g.position.x=hit&&f==='NaCl'?-.4*s*e:0;if(jig){g.position.x+=jig*Math.sin(c*31);g.position.y+=jig*Math.sin(c*37)}}
      if(f==='Cu'){run.run(c,cur?1:0);for(const p of P){const h=p.userData.h;p.position.set(h.x+(hit?-h.y*.55*e:0)+jig*Math.sin(c*30+h.x*9+h.y*5),h.y*(hit?1-.22*e:1)+(hit?-.35*e:0)+jig*Math.sin(c*33+h.z*7+h.x*3),h.z)}run.squash=hit?e:0}
      if(f==='H2O')P.forEach((m,i)=>{const h=m.userData.h,q=sm(T0+.5+(h.y+1.5)*-.12+J(i)*.5,T0+1.7+J(i)*.7,t)*(heat?1:0),fx=x=>Math.sin(c*(.5+J(i+x)*.4)+J(i+x+20)*6);const u=hit&&m.userData.up;
        m.position.set(h.x+(hit?(u?.35:-.2)*e:0),h.y+(hit?(u?.75*e:-.15*e):0),h.z);m.rotation.copy(m.userData.r);if(u)m.position.y-=h.x*.12*e;
        if(q){m.position.lerp(v((J(i+3)-.5)*6.6+fx(1)*.15,-1.75+J(i+60)*1.05+fx(2)*.08,(J(i+90)-.5)*2.6+fx(3)*.15),q);m.rotation.set(q*(J(i+3)*6+c*.2),q*J(i+5)*6,m.userData.r.z+q*J(i+6)*5)}});
      if(ham){const back=sm(T0+.4,T0+1.2,t);ham.set(.2*s,y+s*(n[1]/2+.02)+back*s*1.1,s*.85,.75*(1-sm(T0-.2,T0+.3,t))+.2*back)}
      if(tray){tray.position.set(0,y-s*(n[1]/2+.12),0);tray.scale.set(s*(n[0]+1.2),.09,s*(n[2]+.6))}
      fl.forEach((m,i)=>{m.position.set((i-1)*1.5*s,y-s*(n[1]/2+1.05),.3*s);const z=1.7*s*sm(T0-.2,T0+.3,t)*(1+.07*Math.sin(c*11+i*2));m.scale.set(Math.max(z*.78,.001),Math.max(z*(1.2+.12*Math.sin(c*8+i)),.001),1)});
      glow&&glow(sm(T0,T0+1.8,t));lamp&&lamp.on(sm(T0,T0+.4,t),c);
      k.setShadow(sh,g.position,(n[0]/2+.3)*s,1,F.floor);return[]}}},
// ---------- 10 класс ----------
// модели «шары и палочки»: org:ключ,ключ или org:~запись@имя; двойная и тройная связь видны как две и три палочки
org(k,a){const f=a[0]==='~'?[a]:a.split(','),M=f.map(Org.mol),ms=M.map(m=>k.sticks(m.s)),sh=f.map(()=>k.shadow());k.root.add(...ms.map(m=>m.g),...sh);let F,G;
  return{alt:'Модели молекул, шары и палочки: '+M.map(m=>m.l+(m.n?', '+m.n:'')).join('; '),len:2,labels:M.map(m=>({t:Pics.sub(m.l),s:m.n})),
    fit(as,w){F=field(as,w);F.lab=64*F.u;G=grid(f.length,ms.map(m=>m.ext),9.5,F.top-F.bot,F.lab,(w<420?150:140)*F.u);G.s=Math.min(G.s,1.75);return F},
    at(t,c,yaw){return ms.map((m,i)=>{const[x,y0]=G.at(i),y=y0+(F.top+F.bot)/2+F.lab/2;m.g.position.set(x,y+.04*Math.sin(c*1.2+i*2),0);m.g.scale.setScalar(Math.max(G.s*pop(i*.15,i*.15+.6,t),.001));m.g.rotation.set(.2+.06*Math.sin(c*.7+i),yaw+.38+.5*Math.sin(c*.5+i*1.3),0);
      k.setShadow(sh[i],m.g.position,G.s*m.ext[0]*.7,y0<-.5||G.r===1?1:.35,F.floor);
      return[k.v(x,f.length===1?Math.max(y-G.s*m.ext[1]-F.lab*.7,F.bot+F.lab*.5):y0+(F.top+F.bot)/2-G.ch/2+F.lab*.55,0),sm(i*.15+.2,i*.15+.6,t)]})}}},
// электронные облака
orb(k,a){const{v,THREE}=k,g=new THREE.Group(),sh=k.shadow(),B='#3a62ff',R='#ff5f8f',mv=[],kc=(c,o=.55)=>k.cloud(c,Math.min(.88,o*1.55));k.root.add(g,sh);let hx=1.6,hy=1.6;
  const at=(m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m},C=(x,y,z)=>{const m=k.atom('C',.5);k.sign(m,'C');return at(m,x,y,z)},core=()=>at(k.dot('#ffd447',.13),0,0,0);
  const lobe=(c,d,l,w,o)=>{const m=kc(c,o),n=v(...d).normalize();m.scale.set(w,l,w);m.quaternion.setFromUnitVectors(v(0,1,0),n);m.position.copy(n).multiplyScalar(l*.98);g.add(m);return m};
  const T={s:['s-орбиталь: шар','Облако, где чаще всего бывает электрон'],p:['p-орбиталь: объёмная восьмёрка','Две половинки, ядро посередине'],sp3:['угол между облаками 109°','Четыре одинаковых облака углерода'],sigma:['σ-связь','Облака встретились на линии между атомами'],pi:['π-связь','Второе облако лежит над линией и под ней'],triple:['одна σ-связь и две π-связи','Тройная связь'],benz:['облако над кольцом и под ним','Шесть электронов общие на всё кольцо']}[a];
  if(a==='s'){at(kc(B,.4),0,0,0).scale.setScalar(1.75);at(kc(B,.5),0,0,0).scale.setScalar(.95);core();hx=hy=1.8}
  else if(a==='p'){lobe(B,[0,1,0],1.15,.75);lobe(R,[0,-1,0],1.15,.75);core();hx=1.1;hy=2.3}
  else if(a==='sp3'){[[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]].forEach(d=>lobe(B,d,.98,.55));core();hx=1.95;hy=1.8}
  else if(a==='benz'){const P=[0,1,2,3,4,5].map(i=>[1.7*Math.cos(i*Math.PI/3),0,1.7*Math.sin(i*Math.PI/3)]);P.forEach((p,i)=>{C(...p);g.add(k.stick(v(...p),v(...P[(i+1)%6]),.1,'#e6eef6'))});for(const y of[.82,-.82]){const m=new THREE.Mesh(new THREE.TorusGeometry(1.7,.36,20,60),kc(B,.45).material);m.rotation.x=Math.PI/2;at(m,0,y,0)}hx=2.3;hy=1.7}
  else{C(-1.15,0,0);C(1.15,0,0);g.add(k.stick(v(-1.15,0,0),v(1.15,0,0),.09,'#e6eef6'));
    if(a==='sigma'){mv.push(at(kc(B,.5),0,0,0),at(kc(B,.5),0,0,0));mv.forEach(m=>m.scale.set(1.0,.55,.55));hy=1.2}
    else{at(kc(B,.35),0,0,0).scale.set(1.05,.3,.3);for(const s of[1,-1]){at(kc(R,.55),0,s*.95,0).scale.set(1.5,.36,.5);if(a==='triple')at(kc('#5fd08a',.55),0,0,s*.95).scale.set(1.5,.5,.36)}hy=1.5}
    hx=2}
  let F,s;return{alt:T[1]+'. '+T[0],cap:T[1],len:mv.length?2.6:1.5,re:mv.length?1:0,labels:[{t:T[0]}],
    fit(as,w){F=field(as,w,this.cap);F.lab=42*F.u;const h=F.top-F.bot-F.lab;s=Math.min(h*.46/hy,4.4/hx,1.35);g.position.y=F.bot+F.lab+h/2;return F},
    at(t,c,yaw){g.rotation.set(a==='benz'?.42:.14,yaw+(a==='sp3'?.5:.35)+.4*Math.sin(c*.45),0);g.scale.setScalar(Math.max(s*pop(0,.7,t),.001));mv.forEach((m,i)=>m.position.x=(i?1:-1)*mix(1.9,.5,sm(.8,2.2,t)));
      k.setShadow(sh,g.position,hx*s*.8,1,F.floor);return[[v(0,F.bot+F.lab*.5,0),sm(.4,.8,t)]]}}},
// мономеры сцепляются в цепь полимера: двойная связь раскрывается
poly(k,a){const{v,THREE}=k,X=a==='PVC'?'Cl':'H',N=5,U=[],g=new THREE.Group(),sh=[k.shadow(),k.shadow()],BC='#e6eef6';k.root.add(g,...sh);
  for(let i=0;i<N;i++){const u=new THREE.Group(),C=[-.42,.42].map(x=>{const m=k.atom('C',.36);m.position.x=x;u.add(m);return m}),H=[0,1,2,3].map(j=>{const m=k.atom(j===3?X:'H',j===3&&X==='Cl'?.4:.23);u.add(m);return m}),st=Array.from({length:7},()=>{const m=k.stick(v(),v(0,1,0),.07,BC);u.add(m);return m});g.add(u);U.push({u,C,H,st})}
  const link=Array.from({length:N+1},()=>{const m=k.stick(v(),v(0,1,0),.07,BC);g.add(m);return m}),Y=v(0,1,0),set=(m,A,B)=>{const d=v().subVectors(B,A);m.position.copy(A).add(B).multiplyScalar(.5);m.scale.y=Math.max(d.length(),.001);m.quaternion.setFromUnitVectors(Y,d.normalize())};let F,s;
  return{alt:(X==='Cl'?'Молекулы винилхлорида':'Молекулы этилена')+' раскрывают двойную связь и соединяются в длинную цепь',cap:'Двойные связи раскрываются, звенья сцепляются',len:4.6,re:1,labels:[{t:X==='Cl'?'поливинилхлорид':'полиэтилен'}],
    fit(as,w){F=field(as,w,this.cap);F.lab=42*F.u;const h=F.top-F.bot-F.lab;s=Math.min(1.06,h/3.2);g.position.y=F.bot+F.lab+h/2;return F},
    at(t,c,yaw){g.rotation.set(.22,.5*Math.tanh(yaw)+.12*Math.sin(c*.4),0);g.scale.setScalar(Math.max(s*pop(0,.6,t),.001));const E=[];
      U.forEach(({u,C,H,st},i)=>{const e=sm(1+i*.45,2+i*.45,t);u.position.set((i-2)*1.82,(i%2?-.75:.75)*(1-e),0);u.rotation.z=(i%2?.35:-.3)*(1-e);
        const zig=.22*e;C[0].position.y=zig;C[1].position.y=-zig;
        H.forEach((m,j)=>{const q=j<2?0:1,z=j%2?1:-1,sx=q?1:-1,f=v(sx*.45,z*.62,0),o=v(sx*.06,q?-.42:.42,z*.58);m.position.copy(C[q].position).add(f.lerp(o,e));set(st[j],C[q].position,m.position)});
        set(st[4],C[0].position,C[1].position);const w=v(0,.11,0);set(st[5],C[0].position.clone().add(w),C[1].position.clone().add(w));st[5].scale.x=st[5].scale.z=.07*Math.max(1-e,.001);st[6].visible=false;st[4].position.y-=.05*(1-e);
        u.updateMatrix();E.push({e,a:C[0].position.clone().applyMatrix4(u.matrix),b:C[1].position.clone().applyMatrix4(u.matrix)})});
      link.forEach((m,i)=>{const L=E[i-1],Q=E[i],e=Math.min(L?L.e:1,Q?Q.e:1);m.visible=e>.5;const A=L?L.b:Q.a.clone().add(v(-.6,-.2,0)),B=Q?Q.a:L.b.clone().add(v(.6,.2,0));const mid=A.clone().lerp(B,sm(.5,1,e));set(m,A,mid)});
      sh.forEach((m,i)=>k.setShadow(m,v(i?2.4:-2.4,g.position.y,0),2.1*s,.8,F.floor));return[[v(0,F.bot+F.lab*.5,0),sm(3.6,4.2,t)]]}}},
// водородные связи между молекулами спирта или воды
hb(k,a){const{v}=k,w3=a==='H2O',m0=Org.mol(a),n=3,ms=Array.from({length:n},()=>w3?{g:k.mol('H2O',.5),ext:[.9,.8]}:k.sticks(m0.s)),dots=Array.from({length:12},()=>k.dot('#ffd447',.075)),sh=ms.map(()=>k.shadow());k.root.add(...ms.map(m=>m.g),...dots,...sh);let F,s;const O=v(),H=v();
  const find=g=>{let o=null,h=null;g.traverse(m=>{if(m.userData.e==='O')o=m});if(w3)return[g.children[0],g.children[1]];let d=9;g.traverse(m=>{if(m.userData.e==='H'){const q=m.position.distanceTo(o.position);if(q<d){d=q;h=m}}});return[o,h]},E=ms.map(m=>find(m.g));
  // группа OH каждой молекулы смотрит на кислород следующей
  return{alt:'Молекулы притягиваются группами OH: водород одной молекулы тянется к кислороду другой',cap:'Жёлтые точки: водородные связи',len:2.6,re:0,labels:[],
    fit(as,w){F=field(as,w,this.cap);const h=F.top-F.bot;s=Math.min(h/5.6,.95);return F},
    at(t,c,yaw){const y=(F.top+F.bot)/2,e=sm(.5,1.9,t),T=.35*Math.tanh(yaw);ms.forEach((m,i)=>{const x=((i-1)*mix(3.6,2.9,e)+.35)*s;m.g.scale.setScalar(Math.max(s*1.05*pop(i*.12,i*.12+.6,t),.001));m.g.rotation.set(0,0,0);m.g.position.set(0,0,0);
        // вектор от O к H поворачиваем вправо
        const d=E[i][1].position.clone().sub(E[i][0].position),ang=Math.atan2(d.y,d.x);m.g.rotation.set(0,T+.1*Math.sin(c*.6+i),-ang+(i%2?.35:-.35));m.g.updateMatrixWorld(true);E[i][0].getWorldPosition(O);m.g.position.set(x-O.x,y+(i%2?-.75:.1)*s-O.y+.04*Math.sin(c+i),-O.z);k.setShadow(sh[i],v(x,y,0),1.2*s,.8,F.floor)});
      k.root.updateMatrixWorld(true);dots.forEach((p,i)=>{const j=Math.floor(i/6);E[j][1].getWorldPosition(H);E[j+1][0].getWorldPosition(O);const q=(i%6+1.6)/8.2;p.position.copy(H).lerp(O,q);p.visible=e>.75;p.scale.setScalar(.075*(1+.25*Math.sin(c*4-i)))});return[]}}},
// белок: спираль из остатков аминокислот разворачивается и путается
helix(k){const{v,THREE}=k,N=34,g=new THREE.Group(),sh=k.shadow(),CL=['#ff8fb8','#ffd447','#7fd8ff','#8fdc6a','#c9a6ff','#ff9d45'],B=Array.from({length:N},(_,i)=>{const m=k.ball3(CL[i*5%6],.24);g.add(m);return m}),S=B.slice(1).map(()=>{const m=k.stick(v(),v(0,1,0),.07,'#e6eef6');g.add(m);return m}),Y=v(0,1,0);k.root.add(g,sh);let F,s;
  const A=B.map((_,i)=>v(.98*Math.cos(i*.95),(i-N/2+.5)*.125,.98*Math.sin(i*.95))),Z=[];{const p=v(-1.7,.4,0);for(let i=0;i<N;i++){Z.push(p.clone());let q;for(let n=0;n<9;n++){const a=J(i*7+n)*6.283,z=J(i*7+n+300)*2-1,r=Math.sqrt(1-z*z);q=p.clone().add(v(r*Math.cos(a),z,r*Math.sin(a)).multiplyScalar(.62));if(Math.abs(q.x)<2.1&&Math.abs(q.y)<1.35&&Math.abs(q.z)<1.1&&Z.every(o=>o.distanceTo(q)>.4))break}p.copy(q)}}
  return{alt:'Белок: цепь аминокислот свёрнута спиралью. От нагрева спираль разворачивается и путается',cap:'Каждая бусина: остаток аминокислоты',len:5,re:1,labels:[{t:'живой белок: спираль'},{t:'свернулся: форма потеряна'}],
    fit(as,w){F=field(as,w,this.cap);F.lab=42*F.u;const h=F.top-F.bot-F.lab;s=Math.min(h/4.9,1.25);g.position.y=F.bot+F.lab+h/2;return F},
    at(t,c,yaw){const e=sm(2.2,4.3,t);g.rotation.set(.12,yaw+c*.15,0);g.scale.setScalar(Math.max(s*pop(0,.7,t),.001));B.forEach((m,i)=>{m.position.copy(A[i]).lerp(Z[i],e);const q=.16*Math.sin(Math.PI*e);m.position.x+=q*Math.sin(c*9+i*2);m.position.y+=q*Math.cos(c*8+i*3)});
      S.forEach((m,i)=>{const a=B[i].position,b=B[i+1].position,d=v().subVectors(b,a);m.position.copy(a).add(b).multiplyScalar(.5);m.scale.y=Math.max(d.length(),.001);m.quaternion.setFromUnitVectors(Y,d.normalize())});
      k.setShadow(sh,g.position,1.7*s,1,F.floor);return[[v(0,F.bot+F.lab*.5,0),sm(.4,.8,t)*(1-sm(2.2,2.7,t))],[v(0,F.bot+F.lab*.5,0),sm(3.8,4.3,t)]]}}},
};

async function create(host,opt={}){
const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js');
const canvas=document.createElement('canvas');canvas.tabIndex=0;canvas.setAttribute('role','img');
const R=new THREE.WebGLRenderer({canvas,antialias:true});let bad=false;
if(!R.capabilities.isWebGL2)throw Error('нужен WebGL 2');
R.debug.onShaderError=(gl,p)=>{bad=true;console.error('шейдер',gl.getProgramInfoLog(p))};

const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,1,90),v=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const grad=(g,a,s)=>{s.forEach(([k,c])=>a.addColorStop(k,c));return a};

// игрушечная студия: фон — цвет страницы вокруг рисунка, свет от мягких панелей, настоящая тень на полу
R.shadowMap.enabled=true;R.shadowMap.type=THREE.VSMShadowMap;S.background=new THREE.Color('#ffbe14');
{const e=new THREE.Scene();e.background=new THREE.Color(.62,.62,.66);const p=(x,y,z,w,h,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(i,i,i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 p(-5,6,4,4,4,7);p(6,3,3,1.6,5,4);p(0,8,-2,8,2,3);p(0,1,9,3,1.2,2);const g=new THREE.PMREMGenerator(R);S.environment=g.fromScene(e,.02).texture;g.dispose();S.environmentIntensity=.5}
const sun=new THREE.DirectionalLight('#fff3e0',1.9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:34});sun.shadow.radius=7;sun.shadow.blurSamples=12;sun.shadow.bias=-.0005;S.add(sun,sun.target,new THREE.HemisphereLight('#ffffff','#ffe6da',.75));
const floor_=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShadowMaterial({color:'#161c4a',opacity:.27}));// у краёв холста тень тает, чтобы рисунок не обрывался рамкой
const uRes={value:new THREE.Vector2(1,1)};floor_.material.onBeforeCompile=s=>{s.uniforms.uRes=uRes;s.fragmentShader=s.fragmentShader.replace('void main() {','uniform vec2 uRes;void main() {').replace(/}\s*$/,'vec2 e_=min(gl_FragCoord.xy,uRes-gl_FragCoord.xy)/uRes;gl_FragColor.a*=smoothstep(0.,.14,e_.x)*smoothstep(0.,.1,e_.y);}')};
floor_.rotation.x=-Math.PI/2;floor_.receiveShadow=true;floor_.renderOrder=-2;S.add(floor_);

// ---------- детали, из которых собираются сцены ----------
const ball=new THREE.SphereGeometry(1,56,40),ball2=new THREE.SphereGeometry(1,28,20),tube=new THREE.CylinderGeometry(1,1,1,14,1),cube=new THREE.BoxGeometry(1,1,1),flat=new THREE.PlaneGeometry(1,1),mats={},signs={},keep=new Set([ball,ball2,tube,cube,flat]);
const elm=new THREE.MeshStandardMaterial({color:'#35b6ff',emissive:'#1f9bff',emissiveIntensity:.55,roughness:.3});
const flameT=paint(128,192,g=>{const f=(x,y,w,h,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-h);g.bezierCurveTo(x-w*.55,y-h*.55,x-w*1.05,y-h*.4,x-w*.5,y-h*.04);g.quadraticCurveTo(x,y+h*.05,x+w*.5,y-h*.04);g.bezierCurveTo(x+w*1.05,y-h*.4,x+w*.55,y-h*.55,x,y-h);g.fill()};f(64,180,62,172,'rgba(255,122,24,.92)');f(64,178,40,116,'#ffb72e');f(64,176,22,66,'#fff3b8')});
const haloT=paint(128,128,g=>{g.fillStyle=grad(g,g.createRadialGradient(64,64,6,64,64,64),[[0,'rgba(255,226,110,.95)'],[.4,'rgba(255,214,80,.45)'],[1,'rgba(255,214,80,0)']]);g.fillRect(0,0,128,128)});
const FONT=getComputedStyle(document.body).fontFamily||'sans-serif';await Promise.race([document.fonts?.load('800 60px '+FONT).catch(()=>0),new Promise(r=>setTimeout(r,1500))]);
const RIM='varying vec3 n,e;void main(){vec4 w=modelViewMatrix*vec4(position,1.);e=normalize(-w.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*w;}';
// полупрозрачная поверхность, у которой виден край
const rim=(c,a,b,p,c0=c)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{c:{value:new THREE.Color(c)},c0:{value:new THREE.Color(c0)},k:{value:1}},vertexShader:RIM,
  fragmentShader:`uniform vec3 c,c0;uniform float k;varying vec3 n,e;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(e))),${p.toFixed(1)});gl_FragColor=vec4(mix(c0,c,smoothstep(.15,.6,f)),k*(${a.toFixed(2)}+${b.toFixed(2)}*f));\n#include <colorspace_fragment>\n}`});
const blob=paint(128,128,g=>{g.fillStyle=grad(g,g.createRadialGradient(64,64,4,64,64,64),[[0,'rgba(22,28,74,.3)'],[.45,'rgba(22,28,74,.16)'],[1,'rgba(22,28,74,0)']]);g.fillRect(0,0,128,128)});
const U=v(0,1,0);
const kit={THREE,v,root:null,tags:[],FONT,
  mat:e=>mats[e]??=new THREE.MeshPhysicalMaterial({color:e[0]==='#'?e:(Pics.C[e]||['#ccc'])[0],emissive:e[0]==='#'?e:(Pics.C[e]||['#ccc'])[0],emissiveIntensity:.2,roughness:.28,clearcoat:1,clearcoatRoughness:.06}),
  atom(e,r=1,low){const m=new THREE.Mesh(low?ball2:ball,kit.mat(e));m.scale.setScalar(r);m.userData.r=r;return m},
  ball3(c,r){const m=new THREE.Mesh(ball2,kit.mat(c));m.scale.setScalar(r);m.userData.r=r;return m},
  mol(f,s=1,o={}){const g=new THREE.Group();for(const[e,x,y,z]of MOL[f]){const m=kit.atom(e,rad(e),o.low||MOL[f].length>3);m.position.set(x,y,z);if(o.sign)kit.sign(m,e);g.add(m);g.userData[e]??=m}g.scale.setScalar(s);return g},
  // шары и палочки по записи из org.js; ext — ширина и высота, единица — ангстрем
  sticks(spec){const{a,b}=Org.shape(spec),g=new THREE.Group(),Q=a.map(q=>v(q[1],q[2],q[3])),rr={H:.27,Cl:.46,Br:.52},A=a.map(([e],i)=>{const m=kit.atom(e,rr[e]||.38,a.length>8);m.position.copy(Q[i]);m.userData.e=e;kit.sign(m,e);g.add(m);return m}),mid=v();
    const rg=b.filter(q=>q[2]===1.5);rg.forEach(q=>mid.add(Q[q[0]]).add(Q[q[1]]));if(rg.length)mid.multiplyScalar(.5/rg.length);
    for(const[i,j,o]of b){const d=v().subVectors(Q[j],Q[i]).normalize(),n=Math.ceil(o);let w=v();
      if(o===1.5)w.copy(mid).sub(Q[i].clone().add(Q[j]).multiplyScalar(.5));else if(n>1){const c=b.find(q=>(q[0]===i||q[1]===i||q[0]===j||q[1]===j)&&!(q[0]===i&&q[1]===j));if(c){const at=c.includes(i)&&(c[0]===i||c[1]===i)?i:j,z=c[0]===at?c[1]:c[0];w.subVectors(Q[z],Q[at])}}
      w.addScaledVector(d,-w.dot(d));if(w.length()<1e-3)w.set(0,0,1).cross(d);w.normalize();
      for(let u=0;u<n;u++){const s=w.clone().multiplyScalar(o===1.5?u*.17:(u-(n-1)/2)*(n===3?.17:.2)),cut=o===1.5&&u?.22:0;g.add(kit.stick(Q[i].clone().lerp(Q[j],cut).add(s),Q[j].clone().lerp(Q[i],cut).add(s),n>1?.055:.085,n===1?'#e6eef6':n===3?'#ff8fb8':'#ffc934'))}}
    return{g,A,ext:a.reduce((m,[e,x,y,z])=>[Math.max(m[0],Math.abs(x)*.96+Math.abs(z)*.5+.25),Math.max(m[1],Math.abs(y)+Math.abs(z)*.25+.25)],[0,0])}},
  cloud(c,o=.55){const m=new THREE.Mesh(ball2,new THREE.MeshPhysicalMaterial({color:c,transparent:true,opacity:o,depthWrite:false,roughness:.35,clearcoat:.4}));m.renderOrder=3;return m},
  // знак на шаре: всегда повёрнут к зрителю, сосед спереди его закрывает
  sign(m,t){const s=new THREE.Sprite(signs[t]??=new THREE.SpriteMaterial({map:paint(256,256,g=>{g.font=`800 ${t.length>2?104:t.length>1?126:/[+−]/.test(t)?190:156}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=t==='C'?'#fff':'#12203c';g.fillText(t,128,134)}),depthWrite:false,toneMapped:false}));s.renderOrder=1;kit.root.add(s);kit.tags.push([m,s])},
  ion(t,r){const m=kit.ball3(t.includes('⁻')?'#8fd6ff':'#ffc44d',r);kit.sign(m,t);return m},
  dot(c,r){return kit.ball3(c,r)},
  stick(a,b,r,c){const m=new THREE.Mesh(tube,kit.mat(c)),d=v().subVectors(b,a);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(U,d.clone().normalize());m.scale.set(r,d.length(),r);return m},
  arrow(){const g=new THREE.Group(),c='#4d6bff',h=new THREE.Mesh(new THREE.ConeGeometry(.36,.55,28),kit.mat(c));h.rotation.z=-Math.PI/2;h.position.x=.5;g.add(kit.stick(v(-.7,0,0),v(.3,0,0),.13,c),h);return g},
  box(){const g=new THREE.Group(),f=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false})),E=[];f.renderOrder=2;g.add(f);
    const m=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.2,emissive:'#ffffff',emissiveIntensity:.35});for(let i=0;i<12;i++){const e=new THREE.Mesh(tube,m);E.push(e);g.add(e)}
    for(let i=0;i<8;i++){const e=new THREE.Mesh(ball2,m);e.scale.setScalar(.055);E.push(e);g.add(e)}
    g.userData.set=(w,h,d)=>{f.scale.set(w,h,d);const D=[w,h,d];for(let i=0;i<12;i++){const a=Math.floor(i/4),b=(a+1)%3,c=(a+2)%3,p=[0,0,0];p[b]=(i&1?1:-1)*D[b]/2;p[c]=(i&2?1:-1)*D[c]/2;E[i].position.set(...p);E[i].scale.set(.045,D[a],.045);E[i].rotation.set(a===2?Math.PI/2:0,0,a===0?Math.PI/2:0)}
      for(let i=0;i<8;i++)E[12+i].position.set((i&1?1:-1)*w/2,(i&2?1:-1)*h/2,(i&4?1:-1)*d/2)};return g},
  // решётка алмаза nx×ny×nz ячеек; cut — высота, на которой кристалл раскалывается
  diamond(nx,ny,nz,cut){const a=3.9/Math.max(nx,ny),g=new THREE.Group(),lo=new THREE.Group(),hi=new THREE.Group(),A=[];
    for(let x=0;x<=nx*4;x++)for(let y=0;y<=ny*4;y++)for(let z=0;z<=nz*4;z++){const e=x%2===0&&y%2===0&&z%2===0&&(x+y+z)%4===0,o=x%2&&y%2&&z%2&&(x+y+z)%4===3;if(e||o)A.push([x/4,y/4,z/4])}
    // атомы с одной связью по краям убираем, чтобы каркас читался
    for(let n=-1;n!==A.length;){n=A.length;for(let i=n-1;i>=0;i--)if(A.filter(q=>Math.hypot(q[0]-A[i][0],q[1]-A[i][1],q[2]-A[i][2])<.44).length<3)A.splice(i,1)}
    const P=A.map(([x,y,z])=>v((x-nx/2)*a,(y-ny/2)*a,(z-nz/2)*a)),up=i=>cut!=null&&A[i][1]>cut;
    P.forEach((p,i)=>{const m=kit.ball3(cut!=null?'#8fa3b8':Pics.C.C[0],.115*a);m.position.copy(p);(up(i)?hi:lo).add(m)});
    for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(P[i].distanceTo(P[j])<a*.44){if(up(i)===up(j))(up(i)?hi:lo).add(kit.stick(P[i],P[j],.04*a,'#e6eef6'));else{const m=P[i].clone().add(P[j]).multiplyScalar(.5);(up(i)?hi:lo).add(kit.stick(P[i],m,.04*a,'#e6eef6'));(up(j)?hi:lo).add(kit.stick(P[j],m,.04*a,'#e6eef6'))}}
    g.add(lo,hi);return{g,lo,hi}},
  // слой графита: семь шестиугольников
  graphene(){const g=new THREE.Group(),l=.72,A=[];for(const[cx,cz]of[[0,0],...[0,1,2,3,4,5].map(i=>[Math.sqrt(3)*l*Math.cos(i*Math.PI/3),Math.sqrt(3)*l*Math.sin(i*Math.PI/3)])])for(let i=0;i<6;i++){const p=v(cx+l*Math.cos(Math.PI/6+i*Math.PI/3),0,cz+l*Math.sin(Math.PI/6+i*Math.PI/3));if(!A.some(q=>q.distanceTo(p)<.05))A.push(p)}
    A.forEach((p,i)=>{const m=kit.ball3(Pics.C.C[0],.2);m.position.copy(p);g.add(m);for(let j=0;j<i;j++)if(p.distanceTo(A[j])<l*1.1)g.add(kit.stick(p,A[j],.06,'#e6eef6'))});return g},
  // металл: ионы рядами, электроны бегут по промежуткам между ними
  metal(nx,ny,nz,odd){const g=new THREE.Group(),n=[nx,ny,nz],ions=[],el=[];for(let i=0;i<nx*ny*nz;i++){const o=odd.includes(i),m=kit.ball3(o?'#ffd447':'#d9814f',o?.47:.37);kit.sign(m,'+');m.position.set(i%nx-(nx-1)/2,Math.floor(i/nx)%ny-(ny-1)/2,Math.floor(i/nx/ny)-(nz-1)/2);m.userData.h=m.position.clone();ions.push(m);g.add(m)}
    for(let i=0;i<34;i++){const m=new THREE.Mesh(ball2,elm);m.scale.setScalar(.105);el.push(m);g.add(m)}
    const M={g,ions,squash:0,run(c,cur){el.forEach((m,i)=>{const a=cur?0:i%3,L=n[a]+.7,p=[0,0,0];for(let j=0;j<3;j++)p[j]=j===a?((c*(cur?1.5:.35+J(i)*.35)*(cur||i%2?1:-1)+i*.618*L)%L+L)%L-L/2:j===2&&i%2?nz/2:j===1?1+Math.floor(J(i*3+j+7)*(n[1]-1))-n[1]/2:Math.floor(J(i*3+j+7)*(n[j]+1))-n[j]/2;
      const q=M.squash;m.position.set(p[0]-p[1]*.55*q,p[1]*(1-.22*q)-.35*q,p[2])})}};return M},
  coal(){const g=new THREE.Group(),pt=[[70,92],[128,52],[206,52],[268,86],[304,142],[304,212],[250,262],[170,272],[96,250],[50,172]].map(([x,y])=>new THREE.Vector2((x-178)/52,(162-y)/52)),holes=[[112,118,27],[188,98,24],[254,144,29],[152,180,30],[226,212,28],[96,200,23]].map(([x,y,r])=>[(x-178)/52,(162-y)/52,r/52]);
    const S=()=>{const s=new THREE.Shape();s.setFromPoints(new THREE.SplineCurve([...pt,pt[0]]).getPoints(70));return s},s=S();for(const[x,y,r]of holes){const h=new THREE.Path();h.absarc(x,y,r,0,Math.PI*2,true);s.holes.push(h)}
    const o={bevelEnabled:true,bevelSize:.07,bevelThickness:.1,bevelSegments:3,curveSegments:28},m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.78,metalness:.1});
    const A=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{...o,depth:.75}),m('#4b525d')),B=new THREE.Mesh(new THREE.ExtrudeGeometry(S(),{...o,depth:.2}),m('#23272e'));A.position.z=-.2;B.position.z=-.5;g.add(A,B);return{g,holes}},
  // молоток: качается вокруг конца ручки, при угле 0 боёк лежит на высоте y
  hammer(){const g=new THREE.Group(),q=new THREE.Group(),b=(w,h,d,c,y)=>{const m=new THREE.Mesh(cube,new THREE.MeshStandardMaterial({color:c,roughness:.3,metalness:.55}));m.scale.set(w,h,d);m.position.set(-3.2,y,0);q.add(m)};
    b(.8,1.1,.8,'#a9b7c6',.63);b(.92,.18,.92,'#c4d0dc',.09);q.add(kit.stick(v(-2.9,.7,0),v(.3,.7,0),.13,'#c08a4e'));g.add(q);return{g,set(x,y,s,up){g.position.set(x+3.2*s,y,0);g.scale.setScalar(s);q.rotation.z=-up}}},
  tray(){return new THREE.Mesh(cube,new THREE.MeshStandardMaterial({color:'#b4c1ce',roughness:.35,metalness:.5}))},
  flame(){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameT,depthWrite:false,toneMapped:false}));s.center.set(.5,.5);s.renderOrder=4;return s},
  // лампочка на проводах
  lamp(ok){const g=new THREE.Group(),W=[],wm='#f4f8fc',bulb=new THREE.Mesh(ball2,new THREE.MeshStandardMaterial({color:ok?'#ffe27a':'#dfe8f0',roughness:.15,emissive:'#ffc41f',emissiveIntensity:0})),halo=new THREE.Sprite(new THREE.SpriteMaterial({map:haloT,depthWrite:false,toneMapped:false,opacity:0}));g.add(bulb,halo);
    const cap=kit.stick(v(0,-.3,0),v(0,0,0),.2,'#8fa3b5');g.add(cap);
    return{g,set(y,s,top,hx){for(const w of W)g.remove(w);W.length=0;const r=.42,x=Math.min(hx+1.05,4.5),b=top-.75,q=[[-hx+.1*s,y],[-x,y],[-x,b],[-.12,b]];for(const z of[1,-1])for(let i=0;i<3;i++){const A=v(q[i][0]*z,q[i][1],0),B=v(q[i+1][0]*z,q[i+1][1],0);W.push(kit.stick(A,B,.055,wm));const d=kit.ball3(wm,.055);d.position.copy(B);W.push(d)}
      for(const z of[-1,1]){const p=new THREE.Mesh(cube,kit.mat('#8fa3b5'));p.scale.set(.16,s*3.4,s*2.2);p.position.set(z*(hx+.12),y,0);W.push(p)}
      g.add(...W);bulb.scale.setScalar(r);bulb.position.set(0,b+.5,0);cap.position.y=b+.08;halo.position.set(0,b+.5,.1);halo.scale.setScalar(2.6)},
    on(q,c){if(ok){bulb.material.emissiveIntensity=1.1*q;halo.material.opacity=q*(.85+.05*Math.sin(c*5))}}}},
  // раскалить предмет: свои копии материалов, общие не трогаем
  glow(g,c,k){const M=new Map(),C=new THREE.Color(c);g.traverse(m=>{if(m.isMesh&&m.material!==elm){if(!M.has(m.material)){const n=m.material.clone();n.emissive=C;n.userData.c=n.color.clone();M.set(m.material,n)}m.material=M.get(m.material)}});return q=>{for(const n of M.values()){n.emissiveIntensity=q*k;n.color.copy(n.userData.c).lerp(C,q*k)}}},
  // предметы перед каплей: рисуются после неё, иначе капля исказила бы их
  above(g){g.traverse(m=>{if(m.material){m.material=m.material.clone();m.material.transparent=true}})},
  drop(){const p=[...Array(61)].map((_,i)=>{const a=Math.PI*i/60,q=Math.sin(a/2);return new THREE.Vector2(Math.max(Math.sin(a)*Math.pow(q,1.15)*1.16,0),Math.cos(a)*(a<Math.PI/2?1.5:1))});p.reverse();
    return new THREE.Mesh(new THREE.LatheGeometry(p,72),kit.mat('#4db8ff'))},
  bubble(){const m=new THREE.Mesh(ball,rim('#ffffff',.2,.8,2.6));m.renderOrder=3;return m},
  ring(){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.09,12,48),new THREE.MeshBasicMaterial({color:'#ffd447',toneMapped:false,transparent:true}));return m},
  // луч увеличения: конус, который касается двух шаров; видна дальняя половина, чтобы он не закрывал сами шары
  beam(){const N=48,g=new THREE.BufferGeometry(),ix=[];for(let i=0;i<N;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);for(const a of['position','normal'])g.setAttribute(a,new THREE.BufferAttribute(new Float32Array((N+1)*6),3));
    const m=new THREE.Mesh(g,rim('#ffc21a',.16,.9,2.6,'#ffffff'));m.material.side=THREE.BackSide;m.renderOrder=2;m.frustumCulled=false;return m},
  setBeam(m,A,ra,B,rb,o){const d=v().subVectors(B,A),l=d.length();m.material.uniforms.k.value=o;if(l<=Math.abs(rb-ra)+.01){m.visible=false;return}d.divideScalar(l);
    const x=v().crossVectors(d,U).normalize(),y=v().crossVectors(x,d),s=(rb-ra)/l,c=Math.sqrt(1-s*s),p=m.geometry.attributes.position,n=m.geometry.attributes.normal;
    for(let i=0;i<p.count/2;i++){const a=i/(p.count/2-1)*Math.PI*2,N=v().addScaledVector(x,Math.cos(a)*c).addScaledVector(y,Math.sin(a)*c).addScaledVector(d,-s);
      [[A,ra],[B,rb]].forEach(([C,r],j)=>{p.setXYZ(i*2+j,C.x+N.x*r,C.y+N.y*r,C.z+N.z*r);n.setXYZ(i*2+j,N.x,N.y,N.z)})}p.needsUpdate=n.needsUpdate=true},
  shadow(){const m=new THREE.Mesh(flat,new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.renderOrder=-1;return m},
  // запасная тень-пятно: нужна, только если настоящая выключена на слабом устройстве
  setShadow(m,p,r,a,y){if(m.visible=!sun.castShadow,!m.visible)return;const h=Math.max(p.y-r-y,0);m.position.set(p.x+.15,y+.01,p.z-.1);m.scale.setScalar(r*(2.7+h*.25));m.material.opacity=a/(1+h*.45)}};

// ---------- показ ----------
const lay=document.createElement('div');lay.className='p3l';lay.setAttribute('aria-hidden','true');
let sc=null,name='',F=null,els=[],t=0,clock=0,yaw=0,vy=0,pitch=.17,w=0,h=0,q=Math.min(devicePixelRatio||1,2),raf=0,last=0,seen=false,on=false,calm=false,dead=false,drag=null,acc=0,fr=0,slow=0,low=0;
const shared=new Set([elm]),free=o=>o.traverse(m=>{if(m.isSprite){if(!Object.values(signs).includes(m.material))m.material.dispose();return}if(m.geometry&&!keep.has(m.geometry))m.geometry.dispose();if(m.material?.userData.own)m.material.map?.dispose();if(m.material&&!shared.has(m.material)&&!Object.values(mats).includes(m.material))m.material.dispose()});
const P_=v(),Q_=v(),W_=v();
function frame(){if(dead||!sc||!F)return;
  const cy=.42*Math.tanh(yaw),a=w/h,D=22;// камера всегда на одном расстоянии, меняется только угол: иначе на низком экране шары искажаются
  cam.fov=2*Math.atan(Math.max(F.h/2,F.w/2/a)/D)*180/Math.PI;
  cam.aspect=a;cam.position.set(D*Math.sin(cy)*Math.cos(pitch),F.y+D*Math.sin(pitch),D*Math.cos(cy)*Math.cos(pitch));cam.lookAt(0,F.y,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  floor_.position.y=F.floor-.01;R.getDrawingBufferSize(uRes.value);sun.position.set(-4.2,F.y+14,7);sun.target.position.set(0,F.y,0);sun.target.updateMatrixWorld();
  const L=sc.at(t,clock,yaw);
  S.updateMatrixWorld(true);for(const[m,s]of kit.tags){let on=1;for(let o=m;o;o=o.parent)on&=o.visible;P_.setFromMatrixPosition(m.matrixWorld);const r=W_.setFromMatrixScale(m.matrixWorld).x;s.visible=!!on&&r>.01;s.position.copy(P_).add(Q_.subVectors(cam.position,P_).setLength(r*1.08));s.scale.setScalar(r*1.75)}
  L.forEach(([p,o,r],i)=>{P_.copy(p).project(cam);const e=els[i];e.style.opacity=o;e.style.transform=`translate(${((P_.x+1)/2*w).toFixed(1)}px,${((1-P_.y)/2*h).toFixed(1)}px) translate(-50%,-50%)`;
    if(r){Q_.copy(p);Q_.y+=r;Q_.project(cam);e.style.fontSize=Math.max((Q_.y-P_.y)*h/2*.95,1).toFixed(1)+'px'}});
  R.render(S,cam)}
function size(){const r=host.getBoundingClientRect();if(!r.width||!r.height||dead)return;w=r.width;h=r.height;R.setPixelRatio(q);R.setSize(w,h,false);if(sc){F=sc.fit(w/h,w);frame()}}
const kick=()=>{if(!raf&&!dead&&on&&seen&&!calm)raf=requestAnimationFrame(tick)};
function tick(now){raf=0;if(dead||!on||!seen||calm)return;kick();const raw=(now-last)/1000;last=now;if(raw<=0)return;const dt=Math.min(raw,.1);t+=dt;clock+=dt;if(!drag){yaw+=vy*dt;vy*=Math.exp(-dt*2.2)}frame();
  if(raw>.6){acc=fr=0;return}acc+=raw;fr++;if(acc>1){const f=fr/acc;if(f<27&&!document.hidden){if(q>.65){if(++slow>1){if(sun.castShadow)sun.castShadow=false;else q=Math.max(.65,q*.78);slow=0;size()}}else if(f<14&&++low>4)fail('медленно')}else slow=low=0;acc=fr=0}}
function destroy(){dead=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();canvas.remove();lay.remove();R.dispose();R.forceContextLoss()}
function fail(why){if(!dead){destroy();opt.onFail?.(why)}}
const ro=new ResizeObserver(size),io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;kick()});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('context')});
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];yaw+=dx*.01;vy=calm?0:dx*.5;if(e.pointerType==='mouse')pitch=Math.min(.5,Math.max(.02,pitch+dy*.004));if(calm)frame()};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
canvas.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();if(calm){yaw+=d*.3;frame()}else vy=d*2};
function build(s){if(sc){S.remove(kit.root);free(kit.root)}kit.tags=[];const i=s.indexOf(':');kit.root=new THREE.Group();S.add(kit.root);sc=SCENES[i<0?s:s.slice(0,i)](kit,i<0?'':s.slice(i+1));name=s;kit.root.traverse(m=>{const a=m.material;if(m.isMesh&&!m.userData.flat&&!a.isShaderMaterial&&!a.isMeshBasicMaterial&&!a.transparent&&!a.transmission)m.castShadow=m.receiveShadow=true});
  lay.textContent='';els=sc.labels.map(l=>{const e=document.createElement('b');e.textContent=l.t;if(l.s){const q=document.createElement('small');q.textContent=l.s;e.append(q);e.classList.add('two_')}if(l.c)e.className=l.c;lay.append(e);return e});
  if(sc.cap){const p=document.createElement('p');p.textContent=sc.cap;lay.append(p)}canvas.setAttribute('aria-label',`${sc.alt}. Рисунок можно повернуть пальцем, мышью или стрелками влево и вправо`)}
// цвет страницы под рисунком
const bgOf=()=>{let e=host,c='';while(e&&(!c||/^rgba\(.*, 0\)$|transparent/.test(c))){c=getComputedStyle(e).backgroundColor;e=e.parentElement}if(c)S.background.setStyle(c);guard()};
// цвет страницы на рисунке не повторяем: похожий предмет темнеет, жёлтый уходит в оранжевый
const H0={},H1={},C0=new THREE.Color();
function guard(){if(!kit.root)return;const bg=S.background,b=bg.getHSL(H0),dark=b.l<.3;kit.root.traverse(m=>{const a=m.material;if(!m.isMesh||!a||!a.color||a.isShaderMaterial||a.isMeshBasicMaterial||a.isShadowMaterial)return;
  const u=a.userData;if(!u.c0?.isColor){u.c0=a.color.clone();u.e0=a.emissive?.clone()}a.color.copy(u.c0);a.emissive?.copy(u.e0);const c=u.c0.getHSL(H1),dh=Math.min(Math.abs(c.h-b.h),1-Math.abs(c.h-b.h)),d=Math.hypot(u.c0.r-bg.r,u.c0.g-bg.g,u.c0.b-bg.b);
  if(dark||!(d<.2||c.s>.35&&b.s>.35&&dh<.045&&Math.abs(c.l-b.l)<.2))return;const y=c.h>.09&&c.h<.19;C0.setHSL(y?c.h-.06:c.h,Math.min(1,c.s+.1),Math.max(.2,c.l-(y?.08:.24)));a.color.copy(C0);if(a.emissive&&u.e0.getHex()===u.c0.getHex())a.emissive.copy(C0)})}
const st={
  tint(){bgOf();frame()},
  // still: без движения, сразу готовый рисунок
  show(s,still=false){calm=still;bgOf();const was=on&&sc?.same&&name.split(':')[0]+sc.same;if(s!==name){build(s);guard()}const go=was&&was===s.split(':')[0]+sc.same;on=true;t=still?sc.len:go?sc.from:0;if(!go){clock=0;yaw=vy=0;pitch=.17}last=0;size();kick();return!!sc.re},
  replay(){t=calm?sc.len:0;last=0;frame();kick()},
  stop(){on=false},seek(x){calm=true;t=x;frame()},turn(x){yaw=x;frame()},destroy,get state(){return{name,t,on,seen,q,w,h,run:!!raf}}};
host.prepend(canvas,lay);ro.observe(host);io.observe(host);
// пробный кадр: если шейдеры не собрались, останется плоский рисунок
build('zoom');F=sc.fit(1,64);w=h=64;R.setSize(64,64,false);t=sc.len;frame();
if(bad){destroy();throw Error('шейдеры не собрались')}
return st}
// есть ли объёмная сцена и знает ли она все вещества из задания
const has=s=>{if(!s)return false;const[n,a='']=s.split(':');return Object.hasOwn(SCENES,n)&&(!OK[n]||OK[n](a))&&(n!=='org'||(a[0]==='~'?[a]:a.split(',')).every(f=>Org.mol(f)))&&(n!=='mols'&&n!=='rx'||a.split(/[,+=]/).every(f=>Object.hasOwn(MOL,n==='rx'?f.replace(/^\d+/,''):f)))};
const OK={},add=(n,f,ok)=>{SCENES[n]=f;OK[n]=ok};
return{has,MOL,get names(){return Object.keys(SCENES)},create,add,h:{sm,pop,field,grid,J,rad,lab,use:(n,k,a)=>SCENES[n](k,a)}};
})();
