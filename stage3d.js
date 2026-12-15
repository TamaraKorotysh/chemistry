/* 3D-стакан. plan() переводит результат Chem.react в сценарий, create() рисует его на three.js.
   Вся картинка зависит от времени t, нагрева hot и поворота, поэтому сцену можно открыть в любой момент. */
const Stage3D=(()=>{
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
const CLR='#dfeff2',WH='#f6f8fa',NOCOL='#d3ebf7',BROWN='#a8642a';
const LUMPS=['K','Na','Ca','CaCO3','CaC2'],STRIP=['Mg','Al','Zn','Fe','Cu','Ag'],OX2=['Na2O','CaO','BaO','MgO','CuO','Fe2O3','Al2O3','ZnO'];
const avg=cs=>{if(!cs.length)return WH;const v=[0,0,0];cs.forEach(c=>{for(let i=0;i<3;i++)v[i]+=parseInt(c.slice(1+i*2,3+i*2),16)/cs.length});return'#'+v.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')};
const FLAME={K:'#b06cff',Na:'#ffc21a',Ca:'#ff5a26',Mg:'#eef4ff',Al:'#f4f7ff',Zn:'#b9f0e0',Fe:'#ff9a2e',Cu:'#3fe08a',S:'#3f6bff',P:'#fff0b0',H2:'#a9c4ff',C:'#ff6a1c'};

// ---------- сценарий: что лежит в стакане и что с ним происходит ----------
function plan(r,a,b,Chem){
  const{R,info}=Chem;if(!a)return{key:'empty',len:1,mixed:0,heatAt:0,view:'near',at:()=>({})};
  const xs=[a,b].filter(Boolean).map(f=>R[f]),ok=!!r.ok,has=f=>a===f||b===f,solo=!b;
  const wet=ok?r.aq||solo&&a==='HNO3':xs.some(x=>x.st==='aq'||x.st==='l');
  const ind=x=>x.k==='ind',met=x=>x.k==='met';
  const tint=x=>ind(x)?(x.f==='фенолфталеин'?CLR:x.col):x.cw?x.col:CLR;
  const powCol=x=>x.col===NOCOL?WH:x.col;
  const P=ok?r.p.map(x=>({n:x[0],...info(x[1])})).filter(x=>!(r.mirror&&x.f==='Ag')):[],pg=P.filter(x=>(x.st==='g'||x.f==='HCl'&&!wet)&&!r.quiet?.includes(x.f)),prod=f=>P.some(x=>x.f===f);
  const gasV=[...new Set(pg.map(x=>x.f))];
  const base={key:ok?P.map(x=>x.f).join('+')+(wet?'~':'.'):r.ind?'ind'+r.col:'no'+(wet?'~':'.'),wet,ok};

  if(wet){
    let L=xs.filter(x=>x.st==='aq'||x.st==='l');const S=xs.filter(x=>x.st==='s'),G=xs.filter(x=>x.st==='g')[0];
    if(L[1]&&ind(L[0])&&!ind(L[1]))L=[L[1],L[0]];
    if(ok&&r.org&&L[1]&&L[1].cw&&!L[0].cw)L=[L[1],L[0]];// окрашенный реактив стоит в стакане: видно, как он бледнеет
    if(!L.length)L=[R.H2O];const pour=L[1]?{col:tint(L[1])}:null,few=pour&&ind(L[1]),s=S[0];
    const lv0=pour?few?1.5:1.25:1.6,lv1=pour?few?1.62:1.75:1.6;
    const own=xs.filter(x=>x.st==='aq'&&x.cw).map(x=>x.col),c0=tint(L[0]);
    const pc=P.filter(x=>x.st==='aq'&&x.cw).map(x=>x.col);
    const c1=ok?r.tint?r.tint:prod('I2')?BROWN:pc.length?avg(pc):CLR:r.ind?r.col===NOCOL?CLR:r.col:L.some(ind)?avg(L.filter(ind).map(tint)):own.length?avg(own):c0;
    const kind=!s?'':LUMPS.includes(s.f)?'lump':STRIP.includes(s.f)?'strip':'powder';
    const float=s&&(s.f==='K'||s.f==='Na')&&!xs.some(x=>x.k==='org'),alive=ok||r.ind;
    const dm=ok?P.find(x=>x.st==='s'&&R[x.f]?.k==='met'&&s&&met(s)):null;             // вытесненный металл
    const ps=P.filter(x=>x.st==='s'&&x.f!=='I2'&&x!==dm),hasP=ps.length>0;
    const pcol=hasP?avg((ps.filter(x=>x.col!==WH).length?ps.filter(x=>x.col!==WH):ps).map(x=>x.col)):WH;
    const gold=prod('PbI2'),gel=ps.some(x=>/OH|SiO3|AgCl|CO3/.test(x.f));
    const late=ok&&r.heat&&(r.org||!(pour&&!s));const R0=late?6.5:pour?2.1:G?2.6:2.1,R1=R0+(s?(float?8:10):7);
    const scol=s?powCol(s):WH,goes=ok&&s?.f!=='дрожжи'||r.ind&&s&&(r.eat||OX2.includes(s.f)||s.f==='P2O5'||met(s)); // твёрдое расходуется
    const left=ok&&r.slow?.5:dm?.72:0,white=ok&&r.slow;
    const steam=ok&&s&&(s.f==='CaO'||s.f==='P2O5'||s.f==='BaO')&&L[0].f==='H2O'||ok&&has('SO3');
    const boom=float&&ok&&L[0].k==='acid';
    const fizz=ok&&gasV.length||float&&alive||r.ind&&s&&s.f==='Ca';
    const src=s&&kind!=='powder'?'obj':'all';
    const brown=gasV.includes('NO2')?.9:gasV.includes('NO')?.42:0,haze=gasV.includes('NH3')?.12:0,chl=gasV.includes('Cl2')?.6:0;
    const gcol=G&&G.cw?G.col:null;
    const bub=[];if(fizz)bub.push({src,n:float?60:kind==='strip'?260:src==='obj'?300:240,t0:R0+(src==='obj'?.2:.1),t1:R1-.4});
    if(G)bub.push({src:'tube',n:90,t0:1.7,t1:9.5,col:gcol});
    const objs=[];
    if(kind==='lump'){if(float)objs.push({shape:2,r:s.f==='K'?.2:.23,float:1,metal:1,col:s.col});
      else(s.f==='Na'?[[.1,.2,.28,.5]]:[[-.42,.3,.3,.5],[.36,.12,.36,.75],[-.02,-.38,.27,1]]).forEach(([x,z,rr,t0])=>objs.push({shape:0,x,z,r:s.f==='Ca'?rr*.72:rr,t0,metal:met(s)?1:0,col:s.f==='CaCO3'?'#fbf6ea':s.col}))}
    if(kind==='strip')objs.push({shape:1,x:.1,z:0,tilt:.3,metal:1,col:s.col,coatC:dm?dm.col:WH,fuzz:dm?1:.35});
    return{...base,pour,gasIn:G?{t0:.3,t1:10}:null,objs,bub,gold,lv0,lv1,boom,grains:kind==='powder'?{col:scol,t0:.4,t1:1.9}:null,
      len:gold?16:R1+2,mixed:late?5.6:pour||G?4.5:3.2,heatAt:late?5.4:3.4,view:'near',flameOn:float&&alive&&s.f==='K',
      at(t){
        const eat=goes&&s?(1-left)*sm(R0+(float?.6:.8),R1,t):0,o={};
        o.lv=pour?mix(lv0,lv1,sm(1.9,4.3,t)):lv1+(s?.07*sm(1.2,2.2,t):0);
        const cs=ok||r.ind?pour&&!late?sm(2.4,r.ind?4.6:8,t):sm(R0,R1-1,t):sm(2.2,5,t);
        o.tint=[c0,c1,pour||G||s?cs:0];
        // муть и осадок
        let fog=0,sed=0,ck=0,sk=0,top=1;
        if(kind==='powder'){const f=sm(1.1,2.2,t),st=sm(2.6,late?6:7.5,t);fog=f*(.75-.7*st)*(goes?1-eat:1);sed=.34*f*sm(1.5,3.2,t)*(1-eat);top=mix(1,.25,st)}
        if(hasP){const k=s?sm(R0+.3,R1-1,t):pour&&!late?sm(2.1,4.6,t):sm(R0,R0+3.5,t),z=s?sm(R1-2,R1+3,t):sm(5.5,13.5,t);
          const f=k*(white?.35:.95)*(1-.82*z);fog=Math.max(fog,f);sed=Math.max(sed,(gold?.13:white?.1:.4)*k*sm(R0+1.5,R1+3,t));if(f>0)top=mix(1,.2,z);ck=s?k:1;sk=ck}
        if(dm)sed=.07*sm(R0+3,R1+1,t);
        if(kind==='lump'&&ok&&!float)fog=Math.max(fog,.1*sm(R0,R0+2,t)*(1-sm(R1-3,R1+2,t)));
        o.fog=fog;o.top=top;o.sed=sed;o.fogC=[scol,pcol,ck];o.sedC=dm?[dm.col,dm.col,0]:[scol,pcol,sk];o.clump=gold?.25:gel?1:.35;
        const pl=pour?sm(2.05,2.8,t)*(1-sm(4.3,6,t)):kind==='powder'?sm(.9,1.4,t)*(1-sm(2,3.6,t)):0;
        o.plume=pour&&!hasP?0:pl;o.depth=pour?sm(2.05,3.6,t):sm(.9,2,t);
        o.eat=eat;o.coat=dm?sm(R0,R1-1,t):white&&kind==='strip'?.8*sm(R0+1,R1-2,t):0;
        o.churn=(fizz?.04*sm(R0,R0+1,t)*(1-sm(R1-2,R1,t)):0)+(G?.02*sm(1.7,2,t)*(1-sm(9,9.6,t)):0);
        // газы над жидкостью
        o.inC=brown?'#a8480f':chl?'#b4d62e':gcol||'#e9f1f5';o.inA=(brown||chl)*sm(R0+.5,R0+4,t)*(1-.55*sm(R1,R1+6,t))+(gcol?.55*sm(2.5,6,t)*(1-(ok||r.ind?.7*sm(8,12,t):0)):0)+haze*sm(R0,R0+3,t);
        o.outC=brown?'#a8480f':'#eef3f7';o.outA=brown*.35*sm(R0+2,R0+5,t)*(1-sm(R1-2,R1+2,t))+(steam?.6*sm(R0+.4,R0+2,t)*(1-sm(R1-3,R1+1,t)):0)+(float&&alive?.22*sm(R0,R0+.6,t)*(1-sm(R1-1,R1,t)):0);
        if(float&&alive){const live=sm(R0+.1,R0+.7,t)*(1-sm(R1-.9,R1-.3,t));o.fire=s.f==='K'||boom?live:0;o.fireC=FLAME[s.f];o.fireAt='obj';o.fw=.26;o.fh=.95;
          o.flash=s.f==='K'||boom?.5*Math.exp(-((t-R1+.6)**2)*28):0;o.flashC=o.fireC;o.spark=[R1-.75,R1-.5,s.f==='K'||boom?70:16];if(boom){o.flash+=.8*Math.exp(-((t-R0-.5)**2)*24);o.spark2=[R0+.4,R0+.7,90]}}
        if(r.mirror&&ok)o.mirror=sm(R0+.5,R1-.5,t);
        return o}};
  }

  // ---------- сухой опыт ----------
  const G=xs.filter(x=>x.st==='g'),vap=xs.filter(x=>x.st==='l'),sol=xs.filter(x=>x.st==='s'||x.st==='aq');
  const loneS=has('S')&&(has('Cu')||has('Ag')),asStrip=x=>STRIP.includes(x.f)&&(sol.length<2||sol.every(met)||loneS),asLump=x=>['K','Na','Ca'].includes(x.f)||x.f==='CaCO3'&&!(sol.length>1);
  const strips=sol.filter(asStrip),lumps=sol.filter(x=>!asStrip(x)&&asLump(x)),pow=sol.filter(x=>!strips.includes(x)&&!lumps.includes(x));
  const heat=ok&&r.heat,R0=heat?5.6:3.2,R1=R0+(heat?5:5);
  const pS=P.filter(x=>x.st==='s'||x.st==='aq'&&x.f!=='HCl'),pM=pS.find(x=>R[x.f]?.k==='met'),drops=ok&&P.some(x=>x.f==='H2O');
  const tarn=ok&&(has('Cu')&&(has('O2')||has('S'))||has('Ag'));                         // налёт на металле вместо порошка
  const oxid=has('O2')||has('Cl2')||has('CO2'),act=['Mg','Al','Zn','Fe','K','Na','Ca'].find(has);
  const therm=ok&&act&&sol.length>1&&(has('CuO')||has('Fe2O3')||has('ZnO')||has('SiO2')||has('S'))&&!(has('Fe')&&has('Fe2O3'));
  const pop=ok&&has('H2')&&has('O2');
  let fuel=ok&&(therm?act:(oxid||has('S'))&&!tarn||has('Cu')&&has('Cl2'))?(therm?act:['K','Na','Ca','Mg','Al','Zn','Fe','Cu','P','S','C','H2'].find(has)):null;if(has('N2')||has('C')&&has('CO2')||has('C')&&has('S')||has('SO2')&&has('O2')||pop||r.org)fuel=null;if(ok&&r.burn)fuel='org';
  const fcol=r.burn||FLAME[fuel];
  const big={Mg:1,Al:1,Zn:.75,Fe:.5,K:.7,Na:.7,Ca:.75,Cu:.5,P:.95,S:.6,C:.3,H2:.6,org:.7}[fuel]||0;
  const flash=pop?1:fuel&&(fuel==='Mg'||fuel==='Al')?1:therm?.6:0;
  const sparks=!fuel?0:has('Al')&&has('Fe2O3')?420:fuel==='Fe'&&oxid?300:therm&&!has('S')?240:therm?90:fuel==='C'?50:0;
  const smoke=!ok?null:r.burn?r.soot?['#15161a',r.soot]:null:has('P')&&has('O2')?[WH,1.5]:has('Fe')&&has('Cl2')?['#a4562a',1]:has('NH4Cl')||prod('HCl')?[WH,.7]:has('Zn')&&has('O2')?[WH,.9]:has('Cl2')&&fuel?[WH,.7]:fuel==='Mg'||fuel==='Al'?[WH,.55]:vap.length?[WH,.5]:fuel?['#cfd5dc',.22]:null;
  const gp=pg.find(x=>x.cw),brown=gp?.f==='NO2'?1.1:prod('NO')?.5:0;
  const glow=!heat?0:therm&&!has('S')?1.5:fuel?1:has('C')||has('S')||has('P')?.8:solo?.12:gasV.length||sol.length>1?.4:.35;
  const gone=ok&&!pS.length;                                                            // всё улетело
  const objs=[];strips.forEach((x,i)=>objs.push({shape:1,x:strips.length>1?(i?.42:-.36):.06,z:i?-.1:.05,tilt:strips.length>1?(i?.2:-.2):.3,metal:1,col:x.col,late:i,coatC:tarn?pS[0].col:'#3a3a3e',fuzz:.5}));
  lumps.forEach(x=>(x.f==='CaCO3'||x.f==='Ca'&&sol.length<2?[[-.42,.3,.3,.1],[.36,.12,.36,.3],[-.02,-.38,.27,.5]]:[[lumps.length+strips.length>1?(x===lumps[0]?.45:-.4):0,0,.42,.2]]).forEach(([X,Z,rr,t0])=>objs.push({shape:0,x:X,z:Z,r:x.f==='Ca'?rr*.8:rr,t0,metal:met(x)?1:0,col:x.f==='CaCO3'?'#fbf6ea':x.col,coatC:pS[0]?.col===NOCOL?WH:pS[0]?.col||WH,sit:pow.length>0})));
  const stay=lumps.some(x=>x.f==='CaCO3');
  const pc=pS.map(powCol),cA=pow[0]?powCol(pow[0]):pc[0]||WH,cB=pow[1]?powCol(pow[1]):cA,mA=pow[0]&&met(pow[0])?1:0,mB=pow[1]&&met(pow[1])?1:0;
  const h0=pow.length?pow.length>1?.36:.42:0,h1=pow.length>1?.72:h0,hP=gone?.015:tarn?h1*.8:pow.length?h1*(fuel?.7:.85):stay?0:pS.length?.3:0;
  const gIn=G.length?G[G.length-1]:null,vis=G.find(x=>x.cw),gasA=vis?.95:G.length?.13:0;
  const ok2=ok&&R1;
  return{...base,pour:null,gasIn:gIn&&(b||solo)?{t0:.2,t1:3.6}:null,objs,bub:[],dry:1,
    grains:pow.length?{col:pow.length>1?cB:cA,t0:.3,t1:pow.length>1?1.9:1.6,heap:1}:null,drops,len:R1+3,mixed:4.4,heatAt:4.2,view:fuel||smoke||pop||brown?'far':'near',
    at(t){
      const k=ok?sm(R0,R1,t):0,o={lv:null},hot=ok?sm(R0-1,R0+.6,t)*(1-sm(R1-.8,R1+2.5,t)):0;
      const in1=pow.length>1?sm(.4,2,t):0,h=pow.length?(pow.length>1?mix(h0,h1,in1):h0*sm(.2,1.5,t)):0;
      o.heap={h:mix(h,hP,k),cA,cB,mA,mB,fB:pow.length>1?.5:0,lay:in1,mix:pow.length>1?sm(2.3,3.8,t):0,pr:tarn?.35*k:k,p1:pM?.col||pc[0]||cA,p2:pc.find(c=>c!==(pM?.col||pc[0]))||pc[0]||cA,glow:glow*hot,mP:pM?1:0};
      o.eat=ok&&!tarn&&!stay&&objs.length?sm(R0+.2,R1-.3,t):0;o.coat=tarn?k:stay?0:ok&&objs.length?sm(R0-.6,R0+1,t)*.6:0;o.objGlow=hot*(tarn?.55:fuel?1.4:glow);
      const arrive=G.length>1||solo&&G.length?.45+.55*sm(.8,3.4,t):sm(.8,3.4,t);
      const used=ok?1-k*(vis&&prod('HCl')?1:.9):1;
      o.inC=brown?'#a8480f':vis&&used>.02?vis.col:smoke?smoke[0]:'#e3edf2';
      o.inA=gasA*arrive*used+brown*sm(R0+.8,R1,t)*(1-.4*sm(R1,R1+6,t))+(smoke?.42*smoke[1]*sm(R0+.6,R1-1,t)*(1-.75*sm(R1,R1+6,t)):0);
      const burn=ok?sm(R0,R0+.5,t)*(1-sm(R1-1.4,R1,t)):0;
      o.outC=brown?'#a8480f':smoke?smoke[0]:'#e9eef2';o.outA=(brown*.5+(smoke?smoke[1]*.75:0))*sm(R0+.5,R0+2,t)*(1-sm(R1,R1+3,t))+(drops?.3*burn:0)+(vap.length?.35*sm(1,2,t)*(1-sm(R1-1,R1+1,t)):0);
      o.fire=fuel?burn*big*(r.burn&&!r.soot&&/^#[0-7]/.test(r.burn)?.5:1):0;o.fireC=fcol||'#ff9a2e';o.fireAt='heap';o.fw=fuel==='C'?.8:.5;o.fh=fuel==='C'?.5:1.1+1.1*big;
      const ft=R0+.45;o.flash=flash*(t<ft?Math.exp(-((t-ft)**2)*40):pop?Math.exp(-(t-ft)*5):Math.exp(-(t-ft)*1.1));if(!ok)o.flash=0;o.flashC=pop?'#ffd9a0':fcol||'#ffd9a0';
      if(sparks)o.spark=[R0+.3,R1-1.6,sparks];if(pop)o.spark=[ft,ft+.12,60];
      o.drops=drops?sm(R0+1,R1+1,t):0;
      return o}};
}

// ---------- рисование ----------
async function create(host,opt={}){
const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js');
const canvas=document.createElement('canvas');canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Трёхмерный стакан с опытом. Поворачивается пальцем, мышью или стрелками влево и вправо');
const R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
if(!R.capabilities.isWebGL2)throw Error('нужен WebGL 2');
R.debug.onShaderError=(gl,p,v,f)=>{stage.bad=true;console.error('шейдер',gl.getProgramInfoLog(p),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f))};
const stage={canvas};

// общий GLSL
const L=new THREE.Vector3(.3,1,-.8).normalize();
const STUDIO=`
const vec3 LD=vec3(${L.x.toFixed(4)},${L.y.toFixed(4)},${L.z.toFixed(4)});
uniform float uNight; // 0 солнечный день, 1 приглушённый свет, чтобы было видно пламя
uniform vec3 uBg,uBgL;uniform vec2 uRes; // цвет страницы: как на экране и для расчёта света
float edge(){vec2 e=min(gl_FragCoord.xy,uRes-gl_FragCoord.xy)/uRes;return smoothstep(0.,.14,e.x)*smoothstep(0.,.1,e.y);}
// при пламени темнеет только середина, у краёв цвет тот же, что у страницы
float gloom(){vec2 u=(gl_FragCoord.xy/uRes-.5)*2.;return uNight*.72*smoothstep(1.,.25,length(u))*edge();}
vec3 page(){return mix(uBg,vec3(.07,.07,.2),gloom());}
vec3 seen(vec3 P,vec3 d){return uBgL*mix(1.,.3,uNight);}
// сквозь бесцветную жидкость фон бледнее: иначе вода казалась бы голубым раствором
vec3 pale(vec3 P,vec3 d){vec3 c=seen(P,d);float g=dot(c,vec3(.3,.5,.2));return mix(c,vec3(g)*vec3(.94,1.03,1.1),.8)*1.2;}
vec3 room(vec3 d){float a=atan(d.x,d.z);
  float l=smoothstep(.10,.05,abs(a+1.13))*smoothstep(.62,.5,abs(d.y-.2));
  float r=smoothstep(.08,.03,abs(a-1.08))*smoothstep(.55,.45,abs(d.y-.2));
  float b=smoothstep(.5,.58,d.y)*smoothstep(.84,.76,d.y)*step(d.z,0.);
  return vec3(1.)*l*4.+vec3(1.,.93,.85)*r*2.2+b*9.*mix(1.,.5,uNight)+mix(vec3(.045,.06,.075),vec3(.045,.06,.075),uNight);}
vec3 fin(vec3 c){c=max(c,0.);float p=max(c.r,max(c.g,c.b));if(p>.76){float n=1.-.24*.24/(p+.24-.76);c*=n/p;c=mix(c,vec3(n),.35*(1.-1./(.15*(p-n)+1.)));}
  return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
uniform sampler2D tN;
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=i.xy+vec2(37.,17.)*i.z+f.xy;vec2 r=textureLod(tN,(u+.5)/256.,0.).yx;return mix(r.x,r.y,f.z);}`;
const VS='varying vec3 vW,vN,vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vL=position;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}';
const nd=new Uint8Array(256*256*4),nr=new Uint8Array(65536);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
for(let i=0;i<65536;i++)nr[i]=rnd()*256;
for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;nd[i]=nr[y*256+x];nd[i+1]=nr[((y-17)&255)*256+((x-37)&255)];nd[i+3]=255}
const tN=new THREE.DataTexture(nd,256,256);tN.wrapS=tN.wrapT=THREE.RepeatWrapping;tN.minFilter=tN.magFilter=THREE.LinearFilter;tN.needsUpdate=true;

R.outputColorSpace=THREE.LinearSRGBColorSpace;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,1,80);
const U={tN:{value:tN},uT:{value:0},uNight:{value:0},uBg:{value:new THREE.Vector3(1,.76,.1)},uBgL:{value:new THREE.Color('#ffc21a')},uRes:{value:new THREE.Vector2(1,1)}},col=h=>new THREE.Color(h),V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),V4=()=>new THREE.Vector4(0,0,0,0);
const shader=(u,fs,o={})=>new THREE.ShaderMaterial({uniforms:{...U,...u},vertexShader:o.vs||VS,fragmentShader:'varying vec3 vW,vN,vL;'+STUDIO+fs,...o.m});
const PRE={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};

// форма посуды
const BASE=.32,RI=1.17,RO=1.25,HT=3.35,H=Math.PI/2;
const lathe=(p,n=72)=>new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(a[0],a[1])),n);
const arc=(cx,cy,r,a,b,n=7)=>[...Array(n+1)].map((_,i)=>{const k=a+(b-a)*i/n;return[cx+r*Math.cos(k),cy+r*Math.sin(k)]});
const spout=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=sm(HT-.6,HT,y);if(k>0){const a=Math.atan2(z,-x),r=Math.hypot(x,z),q=r+.26*k*Math.exp(-a*a/.05);p.setXYZ(i,x/r*q,y-.04*k*Math.exp(-a*a/.05),z/r*q)}}g.computeVertexNormals();return g};
const spin=new THREE.Group();S.add(spin);

// фон и стол
const back=new THREE.Mesh(new THREE.PlaneGeometry(160,70),shader({},'void main(){gl_FragColor=vec4(page(),1.);}'));back.position.set(0,10,-14);S.add(back);
const uS={uLvl:{value:1},uCast:{value:col('#fff')},uDim:{value:0},uHeat:{value:0},uLit:{value:V3()}};
const table=new THREE.Mesh(new THREE.PlaneGeometry(120,34),shader(uS,`uniform float uLvl,uDim,uHeat,uT;uniform vec3 uCast,uLit;
float caus(vec2 uv,float t){vec2 p=mod(uv*6.2831853,6.2831853)-250.,i=p;float c=1.;for(int n=0;n<3;n++){float tt=t*(1.-3.5/float(n+1));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/.005),p.y/(cos(i.y+tt)/.005)));}return pow(abs(1.17-pow(c/3.,1.4)),8.);}
void main(){vec3 V=normalize(cameraPosition-vW);
  vec2 lh=normalize(LD.xz),q=vW.xz;float al=-dot(q,lh),lat=abs(q.x*lh.y-q.y*lh.x)/${RO.toFixed(2)};
  float bow=sqrt(max(1.-lat*lat,0.))*${RO.toFixed(2)},h=(al-bow*.2)*LD.y/length(LD.xz),w=.1+.12*max(al,0.);
  float in_=smoothstep(1.+w,1.-w,lat)*smoothstep(-1.3,-.6,al),liq=in_*smoothstep(uLvl+w*2.,uLvl-w*2.,h),gl=in_*smoothstep(${HT.toFixed(2)}+w*3.,${HT.toFixed(2)}-w*3.,h);
  float ca=min(caus(vW.xz*.4,uT*.5),2.5),e=edge(),d=length(q),far=smoothstep(4.6,1.4,al);
  vec3 c=page();c=mix(c,c*vec3(.42,.45,.62),1.2*(.2*gl*mix(1.,.6,smoothstep(.8,.2,lat))*far+.26*exp(-max(d-1.62,0.)*2.6))*e);
  vec3 pool=pow(clamp(uCast,0.,1.),vec3(.4545));c=mix(c,pool*(.86+.16*ca),liq*far*mix(.5,.3,uDim)*e);
  c+=(uLit*.8*exp(-d*.5)+vec3(1.,.3,.06)*uHeat*.4*exp(-max(d-1.6,0.)*1.6))*e;
  gl_FragColor=vec4(c,1.);}`));
table.rotation.x=-H;table.position.set(0,0,11);S.add(table);

const plate=new THREE.Mesh(lathe([[0,.15],[1.16,.15],[1.2,.15],[1.56,.2],...arc(1.6,.1,.1,H,-H,10)]),shader({uHeat:uS.uHeat},`uniform float uHeat;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;float r=length(vW.xz);
 vec3 c=vec3(1.08,1.09,1.16)*(.62+.2*max(dot(N,LD),0.)+.3*max(dot(N,vec3(-.45,.5,.74)),0.))*mix(1.,.45,uNight)+room(reflect(-V,N))*(.015+.12*pow(1.-max(dot(N,V),0.),4.));
 float ring=smoothstep(.06,.0,abs(r-1.38));c+=ring*mix(vec3(-.1),vec3(3.2,.55,.08),uHeat)*step(.14,vW.y);c+=vec3(1.4,.2,.03)*uHeat*smoothstep(1.6,1.,r)*.6;
 gl_FragColor=vec4(fin(c),1.);}`,{m:{side:THREE.DoubleSide}}));S.add(plate);
const foot=new THREE.Mesh(lathe([...arc(RO-.12,.15+.12,.12,-H,0),[RO,BASE],[0,BASE]]),shader({uCast:uS.uCast,uHeat:uS.uHeat},`uniform vec3 uCast;uniform float uHeat;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;float nv=dot(N,V);
 vec3 c=seen(vW,refract(-V,N,.66))*.55+uCast*(.12+.5*pow(nv,2.))*.6;c*=mix(vec3(.12,.2,.22),vec3(1.),smoothstep(0.,.55,nv));c=mix(c,vec3(.95,.97,1.)*mix(1.,.45,uNight),.5);c+=room(reflect(-V,N))*(.04+.7*pow(1.-nv,5.))*.5+vec3(1.,.2,.03)*uHeat*.5;gl_FragColor=vec4(fin(c),1.);}`));spin.add(foot);

// твёрдые предметы: кусочек, пластинка, шарик. Одна и та же форма видна и в жидкости, и над ней
const NB=3,uO={uBl:{value:[0,1,2].map(V4)},uBk:{value:[0,1,2].map(V4)},uBd:{value:[0,1,2].map(V4)},uBc:{value:[0,1,2].map(()=>col('#fff'))},uBe:{value:[0,1,2].map(()=>col('#fff'))},uBm:{value:[0,1,2].map(()=>new THREE.Matrix3())}};
const OBJ=`uniform vec4 uBl[3],uBk[3],uBd[3];uniform vec3 uBc[3],uBe[3];uniform mat3 uBm[3]; // Bl: центр и радиус; Bk: вид, налёт, накал, металл; Bd: полуразмеры и пушистость
float sdf(vec3 X,int k){vec4 m=uBk[k];float r=uBl[k].w,kk=float(k);
  if(m.x<.5){float l=length(X);vec3 n=X/max(l,1e-4);vec3 a=abs(n);float bx=1./max(a.x*.95+a.y*.35,max(a.y*1.15+a.z*.3,a.z*.9+a.x*.4));return l-r*min(bx*.78,1.)*(.8+.28*ns(n*2.6+kk*7.)+.08*ns(n*9.+kk));}
  if(m.x<1.5){X.z+=.06*sin(X.y*1.6);vec3 q=abs(X)-uBd[k].xyz;float d=length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.018;
    if(m.y>.01&&d<.2)d-=m.y*uBd[k].w*(.02+.12*pow(ns(X*11.+kk),2.)+.03*ns(X*26.));return d*.8;}
  return length(X)-r*.93;}
vec3 paint(vec3 X,vec3 rd,int k){vec4 m=uBk[k];vec2 e=vec2(m.x>.5&&m.x<1.5?.012:.02*uBl[k].w+.002,0.);
  vec3 n=normalize(vec3(sdf(X+e.xyy,k)-sdf(X-e.xyy,k),sdf(X+e.yxy,k)-sdf(X-e.yxy,k),sdf(X+e.yyx,k)-sdf(X-e.yyx,k))*uBm[k]);
  float co=smoothstep(0.,.22,m.y*1.5-ns(X*5.+float(k)*3.)*.95-.12*ns(X*19.)),mt=m.w*(1.-.75*co);
  vec3 b=mix(uBc[k],uBe[k],co);b*=mix(1.,.72+.5*ns(X*vec3(14.,3.,14.)),m.w);
  vec3 c=b*(.26+.8*max(dot(n,LD),0.)+.34*max(dot(n,vec3(-.5,.2,.84)),0.)-.1*ns(X*14.));
  c+=mt*b*min(room(reflect(rd,n)),vec3(2.5))*.55;
  float g=m.z*(.7+.6*ns(X*6.+uT*.6));return c+vec3(3.2,.75,.12)*g*g+vec3(1.2,.9,.6)*pow(g,4.)*.6;}`;

// жидкость: луч проходит сквозь неё, муть и осадок считаются в объёме
const LIQ=`uniform vec3 uB,uA;uniform float uRad,uLevel,uT;uniform vec4 uRing;uniform vec2 uSl;uniform float uMen;
float fromAxis(vec3 P){vec3 q=P-uB;return length(q-dot(q,uA)*uA);}
float surfY(vec3 P){vec3 q=P-uB;float r=length(P.xz-uRing.xy);
 return uLevel+uRing.z*sin(r*12.-uT*17.)/(1.+r*3.)+dot(q.xz,uSl)+uRing.w*(ns(vec3(q.xz*9.,uT*7.))-.5)+uMen*exp(min(fromAxis(P)-uRad,0.)/.07);}`;
function liquid(geo,rad,vol){
  const u={uB:{value:V3()},uA:{value:V3(0,1,0)},uRad:{value:rad},uMen:{value:vol?.045:0},uLevel:{value:1},uRing:{value:V4()},uSl:{value:new THREE.Vector2()},uTint:{value:col('#fff')},
    uCC:{value:col('#fff')},uSC:{value:col('#fff')},uFog:{value:0},uTop:{value:1},uSed:{value:0},uPl:{value:V4()},uClump:{value:0},uSpin:{value:0},...(vol?uO:{})};
  const m=new THREE.Mesh(geo,shader(u,`uniform mat4 projectionMatrix;uniform vec3 uTint,uCC,uSC;uniform float uFog,uTop,uSed,uClump,uSpin;uniform vec4 uPl;${LIQ}
  vec3 rot(vec3 q){float a=-uSpin-uT*.05,c=cos(a),s=sin(a);return vec3(c*q.x+s*q.z,q.y,c*q.z-s*q.x);}
  ${vol?`float dens(vec3 P){vec3 q=P-uB;float H=uLevel-uB.y,y=q.y/H;vec3 r=rot(q);
    vec3 w=r*2.1+vec3(0.,uT*.22,0.);float n=ns(w+1.4*ns(w*.7+3.));n=.62*n+.38*ns(w*2.7+vec3(uT*.15));
    float edge=uTop+.22*(n-.5);
    float fog=uFog*smoothstep(edge+.07,edge-.07,y)*mix(1.,smoothstep(.36,.62,n)*2.2,uClump);
    float d=length(q.xz-uPl.xy*mix(1.,.3,1.-y))/(.16+.75*(1.-y)*uPl.w),pl=uPl.z*smoothstep(1.,.35,d+(n-.5)*1.1)*smoothstep(1.-uPl.w-.1,1.-uPl.w+.1,y+(n-.5)*.25);
    return 3.4*fog+9.*pl*smoothstep(.25,.6,n);}
  float sedH(vec3 q){vec3 r=rot(q);return uSed*(.78+.5*ns(vec3(r.xz*2.2,2.))+.16*ns(vec3(r.xz*8.,5.)))-.02;}${OBJ}`:''}
  vec3 through(vec3 P,vec3 d,out float len){
    vec3 T=vec3(1.),own=vec3(0.);len=0.;
    for(int i=0;i<2;i++){
      vec3 q=P-uB;float qa=dot(q,uA),da=dot(d,uA);vec3 qp=q-qa*uA,dp=d-da*uA;
      float aa=max(dot(dp,dp),1e-5),bb=dot(qp,dp),t=(-bb+sqrt(max(bb*bb-aa*(dot(qp,qp)-uRad*uRad),0.)))/aa;bool fl=false,up=false;
      if(da<0.&&-qa/da<t){t=max(-qa/da,0.);fl=true;}
      if(d.y>0.){float tt=(surfY(P)-P.y)/d.y;if(tt<t){t=max(tt,0.);up=true;fl=false;}}
      ${vol?`int bl=-1;for(int k=0;k<3;k++){vec4 s=uBl[k];if(s.w<.01)continue;vec3 oc=P-s.xyz;float ob=dot(oc,d),h=ob*ob-dot(oc,oc)+s.w*s.w;if(h>0.){float tt=max(-ob-sqrt(h),0.),te=-ob+sqrt(h),D=1.;for(int m=0;m<26;m++){D=sdf(uBm[k]*(oc+d*tt),k);if(D<.005||tt>te)break;tt+=max(D*.8,.006);}if(D<.012&&tt<t){t=tt;bl=k;}}}
      if(uFog+uPl.z+uSed>.004){float dt=t/16.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        for(int s=0;s<16;s++){vec3 X=P+d*dt*(float(s)+j);vec3 qx=X-uB;
          float sh=sedH(qx);if(uSed>.004&&qx.y<sh){vec2 e=vec2(.05,0.);vec3 n=normalize(vec3(sedH(qx-e.xyy)-sedH(qx+e.xyy),.1,sedH(qx-e.yyx)-sedH(qx+e.yyx)));
            float l=.3+.6*max(dot(n,LD),0.)+.42*ns(rot(qx)*9.)*ns(rot(qx)*21.)*2.+.25*smoothstep(sh-.25,sh,qx.y);return own+T*uSC*l;}
          float a=dens(X);if(a>.01){float b=dens(X+LD*.22);float al=1.-exp(-a*dt);vec3 lit=uCC*(.42+.95*exp(-b*.55));own+=T*al*lit;T*=1.-al;}
          T*=pow(uTint,vec3(dt));if(max(T.r,max(T.g,T.b))<.02)break;}
      }else T*=pow(uTint,vec3(t));`:'T*=pow(uTint,vec3(t));'}
      own+=T*(1.-exp(-1.2*t))*uTint*uTint*.16;len+=t;P+=d*t;
      ${vol?`if(bl>=0)return own+T*paint(uBm[bl]*(P-uBl[bl].xyz),d,bl);`:''}
      if(up){d.y=-d.y;P.y-=.006;continue;}
      if(fl)return own+T*(pale(P,d)*.9+uTint*.04);
      vec3 n=normalize(P-uB-dot(P-uB,uA)*uA);float sq=abs(dot(d,n)),st=smoothstep(.05,0.,abs(abs(n.x)-.62))*step(n.z,0.);
      return own+T*(pale(P,d)*1.3*(.45+.55*sq)+.4*st);
    }return own+T*pale(P,d);}
  void main(){if(vW.y>surfY(vW))discard;
    vec3 E=cameraPosition,rd=normalize(vW-E),P=vW,N=normalize(vN);float len;bool top=!gl_FrontFacing;gl_FragDepth=gl_FragCoord.z;
    if(top){float t=(uLevel+(uMen>0.?.05+length(uSl)*uRad:0.)-E.y)/rd.y,sl=uMen>0.?.22+length(uSl):0.;for(int i=0;i<10;i++){vec3 Q=E+rd*t;t+=(Q.y-surfY(Q))/(sl*length(rd.xz)-rd.y);}P=E+rd*t;
      if(fromAxis(P)>uRad*1.01)discard;vec2 e=vec2(.015,0.);N=normalize(vec3(surfY(P-e.xyy)-surfY(P+e.xyy),2.*e.x,surfY(P-e.yyx)-surfY(P+e.yyx)));
      vec4 cl=projectionMatrix*viewMatrix*vec4(P,1.);gl_FragDepth=cl.z/cl.w*.5+.5;}
    float nv=max(dot(N,-rd),0.);vec3 c=through(P-N*3e-3,refract(rd,N,.75),len);
    if(top)c=mix(c,seen(P,reflect(rd,N))+min(room(reflect(rd,N)),vec3(2.))*.5,.02+.98*pow(1.-nv,5.));
    else{float un=surfY(vW)-vW.y;c*=(.6+.5*pow(nv,1.5))*(1.06-.16*smoothstep(0.,2.2,un));c=mix(c*(1.-.25*smoothstep(.09,.03,un)),vec3(1.15),.7*smoothstep(.028,.008,un));}
    gl_FragColor=vec4(fin(c),1.);}`,{m:{side:THREE.DoubleSide}}));
  m.frustumCulled=false;m.userData.u=u;S.add(m);return m;
}
const bg=new THREE.CylinderGeometry(RI-.005,RI-.005,HT-BASE-.1,72,1);bg.translate(0,(HT-BASE-.1)/2,0);
const beakL=liquid(bg,RI-.005,true);beakL.position.y=BASE;const bu=beakL.userData.u;bu.uB.value.set(0,BASE,0);

// предметы над жидкостью и в сухом стакане
const objG=new THREE.IcosahedronGeometry(1,4),objM=[0,1,2].map(i=>{const m=new THREE.Mesh(objG,shader(uO,`uniform mat4 projectionMatrix;uniform float uT;${OBJ}void main(){vec3 E=cameraPosition,d=normalize(vW-E);vec4 s=uBl[${i}];vec3 oc=E-s.xyz;float b=dot(oc,d),h=b*b-dot(oc,oc)+s.w*s.w*1.05;if(h<0.)discard;float t=-b-sqrt(h),te=-b+sqrt(h),D=1.;
  for(int m=0;m<44;m++){D=sdf(uBm[${i}]*(oc+d*t),${i});if(D<.004||t>te)break;t+=max(D*.8,.005);}if(D>.012)discard;vec3 P=E+d*t;vec4 cl=projectionMatrix*viewMatrix*vec4(P,1.);gl_FragDepth=cl.z/cl.w*.5+.5;gl_FragColor=vec4(fin(paint(uBm[${i}]*(P-s.xyz),d,${i})),1.);}`));m.frustumCulled=false;S.add(m);return m});

// порошок в сухом стакане
const uH={uH:{value:0},uLay:{value:0},uMx:{value:0},uFB:{value:0},uPr:{value:0},uGl:{value:0},uM3:{value:V3()},uCA:{value:col('#fff')},uCB:{value:col('#fff')},uP1:{value:col('#fff')},uP2:{value:col('#fff')},uFr:{value:V3()}};
const HF=`uniform float uH,uT;float hh(vec2 p){float r=length(p);return uH*(.42+.75*pow(max(1.-r*r/${(RI*RI).toFixed(3)},0.),1.4))*(.86+.34*ns(vec3(p*2.3,3.))+.06*ns(vec3(p*9.,6.)));}`;
const heapG=lathe([...Array.from({length:22},(_,i)=>[(RI-.008)*i/21+1e-4,1]),[RI-.007,0]],72);
const heap=new THREE.Mesh(heapG,shader(uH,`${HF}uniform float uLay,uMx,uFB,uPr,uGl;uniform vec3 uCA,uCB,uP1,uP2,uM3,uFr;varying float vS;
 void main(){float y=vL.y;vec3 N;if(vS<.97)N=normalize(vec3(vW.x,0.,vW.z));else{vec2 e=vec2(.03,0.);N=normalize(vec3(hh(vL.xz-e.xy)-hh(vL.xz+e.xy),.06,hh(vL.xz-e.yx)-hh(vL.xz+e.yx)));}
 vec3 V=normalize(cameraPosition-vW);vec3 g=vec3(vL.x,y,vL.z);float a=ns(g*46.),b=ns(g*23.+9.),c3=ns(g*7.);float gr=.5*a+.5*b;N=normalize(N+(vec3(a,b,ns(g*40.+5.))-.5)*.75);
 float top=hh(vL.xz),un=1.-y/max(top,.001);
 float lay=uLay>0.?smoothstep(.06,-.06,un-.55+(c3-.5)*.5):0.,sp=smoothstep(.46,.54,gr+(uFB-.5)+.12*(c3-.5));float kb=uFB>0.?mix(lay,sp,uMx):0.;
 vec3 c=mix(uCA,uCB,kb);float mt=mix(uM3.x,uM3.y,kb);
 float fr=uPr*1.5-.45*length(vL.xz)/1.17-.35*c3-.15*a+.0,p=smoothstep(0.,.14,fr)*step(.001,uPr);vec3 pc=mix(uP1,uP2,smoothstep(.44,.6,.6*b+.4*c3));c=mix(c,pc,p);mt=mix(mt,uM3.z*(1.-smoothstep(.44,.6,.6*b+.4*c3)),p);
 float dl=max(dot(N,LD),0.);vec3 o=c*(.3+.85*dl+.3*max(dot(N,vec3(-.5,.3,.8)),0.))*(.72+.5*gr);o+=mt*c*min(room(reflect(-V,N)),vec3(3.))*.35+c*uFr*.8*max(N.y,.2);
 float edge=smoothstep(.5,.0,abs(fr-.1)),gg=uGl*(.35+.9*c3+.6*edge)*(.8+.3*ns(g*5.+vec3(0.,uT*.8,0.)));o+=vec3(2.6,.5,.06)*gg*gg+vec3(1.,.8,.45)*pow(gg,4.)*.35;
 gl_FragColor=vec4(fin(o),1.);}`,{vs:`varying vec3 vW,vN,vL;varying float vS;uniform sampler2D tN;float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=i.xy+vec2(37.,17.)*i.z+f.xy;vec2 r=textureLod(tN,(u+.5)/256.,0.).yx;return mix(r.x,r.y,f.z);}${HF}
 void main(){vec3 p=position;vS=p.y;p.y*=hh(p.xz);vL=p;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}`,m:{side:THREE.DoubleSide}}));
heap.position.y=BASE+.004;heap.frustumCulled=false;spin.add(heap);

// стекло
const glassMat=(side,dt=true)=>shader({},`void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;float nv=dot(N,V),f=.04+.96*pow(1.-nv,5.);
  float a=.62*pow(1.-nv,3.2)+.03;vec3 c=room(reflect(-V,N))*min(f*.9,.42);
  gl_FragColor=vec4(fin(c)*(1.-.15*a)+vec3(.9,.95,1.)*mix(1.,.5,uNight)*a,a);}`,{m:{side,depthTest:dt,...PRE}});
const gM=[glassMat(THREE.BackSide),glassMat(THREE.FrontSide)],gX=[glassMat(THREE.BackSide,false),glassMat(THREE.FrontSide,false)];
function glassObj(g,par,ord,ms=gM){ms.forEach((m,i)=>{const o=new THREE.Mesh(g,m);o.renderOrder=ord+i*5;par.add(o)})}
const rim=new THREE.Mesh(spout(lathe(arc(RO+.04,HT,.105,0,H*4,18),96)),shader({},`void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;
 vec3 c=vec3(1.08,1.09,1.16)*(.6+.24*max(N.y,0.)+.24*max(dot(N,vec3(-.45,.5,.74)),0.))*mix(1.,.45,uNight)+min(room(reflect(-V,N)),vec3(3.))*.05;gl_FragColor=vec4(fin(c),1.);}`));spin.add(rim);
glassObj(spout(lathe([[RO,.28],...Array.from({length:14},(_,i)=>[RO,.4+i*(HT-.75)/13]),[RO,HT-.2],[RO+.02,HT-.1],[RO+.08,HT-.03],...arc(RO+.06,HT,.035,-.6,Math.PI,8),[RI+.02,HT-.08],[RI,HT-.2],[RI,BASE]],96)),spin,1);
{const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#fff';x.shadowColor='rgba(22,28,74,.8)';x.shadowBlur=10;x.lineCap='round';x.textBaseline='middle';
 const hh=2.5;for(let i=1;i<=10;i++){const y=1024-i/10.5*1024,b=i%2===0;x.lineWidth=b?18:13;x.beginPath();x.moveTo(300,y);x.lineTo(b?470:400,y);x.stroke();if(b){x.font='900 84px Nunito,Arial,sans-serif';x.textAlign='right';x.fillText(i*25,270,y+4)}}
 const tx=new THREE.CanvasTexture(c);tx.anisotropy=8;const g=new THREE.CylinderGeometry(RO+.006,RO+.006,hh,24,1,true,-.62,.95);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.95,depthWrite:false}));m.position.y=BASE+hh/2;m.renderOrder=8;spin.add(m)}

// пробирка, струя, газоотводная трубка
const TL=2.7,TR=.36,tube=new THREE.Group();S.add(tube);
glassObj(lathe([...arc(0,TR+.05,TR+.05,-H,0,10),[TR+.05,TL-.12],[TR+.07,TL-.05],...arc(TR+.07,TL,.04,-1,Math.PI,6),[TR,TL-.1],[TR,TR+.05],...arc(0,TR+.05,TR,0,-H,10)],40),tube,12);
const tubeL=liquid(lathe([...arc(0,TR+.05,TR-.01,-H,0,10),[TR-.01,TL-.03],[0,TL-.03]],40),TR-.01,false),tu=tubeL.userData.u;
const pipe=new THREE.Group();S.add(pipe);glassObj(lathe([[.065,0],[.09,0],[.09,6],[.065,6],[.065,0]],20),pipe,3,gX);
const uJ={uP:{value:V3()},uV:{value:V3()},uS:{value:new THREE.Vector2()},uTint:{value:col('#e4f2f6')}};
const sg=new THREE.CylinderGeometry(1,1,1,12,40,true);sg.translate(0,.5,0);
const jet=new THREE.Mesh(sg,shader(uJ,`uniform vec3 uTint;void main(){vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=dot(N,V);
 vec3 c=uTint*(.12+1.05*seen(vW,refract(-V,N,.75)))*(.45+.6*nv)+min(room(reflect(-V,N)),vec3(6.))*(.03+.5*pow(1.-nv,4.));gl_FragColor=vec4(fin(c),1.);}`,
 {vs:`varying vec3 vW,vN,vL;uniform vec3 uP,uV;uniform vec2 uS;uniform float uT;void main(){vL=position;float s=mix(uS.x,uS.y,position.y);vec3 c=uP+uV*s+vec3(0.,-11.*s*s,0.),t=normalize(uV+vec3(0.,-22.*s-.01,0.)),b=vec3(0.,0.,1.),n=normalize(cross(b,t));
 float r=(.085/sqrt(1.+s*5.))*(1.+.12*sin(s*40.-uT*30.))*smoothstep(-.01,.03,uS.y-uS.x);vN=n*position.x+b*position.z;vW=c+vN*r;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`}));jet.frustumCulled=false;S.add(jet);

// газ, дым, пар и пламя: один объём
const YT=6.4,FR=1.75,uF={uIC:{value:col('#fff')},uOC:{value:col('#fff')},uFC:{value:col('#fff')},uIA:{value:0},uOA:{value:0},uFA:{value:0},uLo:{value:1},uFP:{value:V3()},uFS:{value:new THREE.Vector2(.5,1)}};
const fg=new THREE.CylinderGeometry(FR,FR,YT-BASE,32,1);fg.translate(0,(YT+BASE)/2,0);
const fume=new THREE.Mesh(fg,shader(uF,`uniform vec3 uIC,uOC,uFC,uFP;uniform vec2 uFS;uniform float uIA,uOA,uFA,uLo,uT;void main(){vec3 d=normalize(vW-cameraPosition),P=vW;
 float A=max(dot(d.xz,d.xz),1e-4),B=dot(P.xz,d.xz),t1=(-B+sqrt(max(B*B-A*(dot(P.xz,P.xz)-${(FR*FR).toFixed(4)}),0.)))/A;if(d.y>0.)t1=min(t1,(${YT.toFixed(2)}-P.y)/d.y);else t1=min(t1,(${BASE.toFixed(2)}-P.y)/d.y);
 float dt=t1/18.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float T=1.;vec3 own=vec3(0.),em=vec3(0.);
 for(int i=0;i<18;i++){vec3 X=P+d*dt*(float(i)+j);float r=length(X.xz);if(X.y<uLo||X.y<${HT.toFixed(2)}&&r>${RI.toFixed(2)})continue;
  float n=ns(vec3(X.x*1.5,X.y*1.1-uT*.8,X.z*1.5)+.8*ns(X*1.1+uT*.2)),n2=ns(vec3(X.x*3.7,X.y*2.6-uT*2.1,X.z*3.7));
  float in_=uIA*smoothstep(${(HT+.1).toFixed(2)},${(HT-.9).toFixed(2)},X.y+.8*(n-.5))*(.45+1.1*n);
  float up=X.y-uLo,w=.62+.2*up,ou=uOA*smoothstep(w,w*.25,r+(n-.5)*1.1)*smoothstep(0.,.4,up)*smoothstep(${YT.toFixed(2)},${(YT-2.8).toFixed(2)},X.y)*smoothstep(.28,.7,.6*n+.4*n2)*1.9;
  float a=in_+ou;if(a>.003){float al=1.-exp(-a*dt*1.5);own+=T*al*(uIC*in_+uOC*ou)/a*(.55+.55*n2);T*=1.-al;}
  if(uFA>.003){vec3 q=X-uFP;float h=q.y/uFS.y;if(h>0.&&h<1.){q.xz+=(vec2(ns(vec3(X.xz*2.2,uT*2.6-X.y*1.6)),ns(vec3(X.zx*2.2+7.,uT*2.6-X.y*1.6)))-.5)*1.1*h*uFS.x*1.6;
    float rr=length(q.xz)/(uFS.x*(1.08-h)*(.55+.45*smoothstep(0.,.25,h))),e=smoothstep(1.,.15,rr)*smoothstep(0.,.08,h)*(.45+1.1*ns(vec3(X.x*4.,X.y*3.-uT*6.5,X.z*4.)));em+=T*dt*uFA*e*mix(uFC,vec3(1.,.96,.88),.55*smoothstep(.55,0.,rr)*(1.-h))*(4.2/ (.35+uFS.x));}}
 }float a=1.-T;gl_FragColor=vec4((a>.001?fin(own/a)*a:vec3(0.))+fin(em),a);}`,{m:{...PRE,depthTest:false}}));
fume.renderOrder=5;fume.frustumCulled=false;S.add(fume);
const uX={uC:{value:col('#fff')},uI:{value:0}};
const flare=new THREE.Mesh(new THREE.PlaneGeometry(16,16),shader(uX,`uniform vec3 uC;uniform float uI;void main(){float r=length(vL.xy);gl_FragColor=vec4(fin(uC*uI*(1.6*exp(-r*r*1.1)+.55*exp(-r*.75))),0.);}`,{m:{...PRE,depthTest:false}}));flare.renderOrder=20;S.add(flare);

// частицы: 0 чешуйка, 1 пузырёк, 2 искра, 3 крупинка, 4 капля
const NP=760,pg=new THREE.BufferGeometry(),pp=new Float32Array(NP*3),pd=new Float32Array(NP*3),pc=new Float32Array(NP*3);
pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('d',new THREE.BufferAttribute(pd,3));pg.setAttribute('c',new THREE.BufferAttribute(pc,3));
const uP={uPx:{value:1}};
const pts=new THREE.Points(pg,new THREE.ShaderMaterial({uniforms:uP,...PRE,depthTest:false,
 vertexShader:'attribute vec3 d,c;varying vec3 vD,vC;uniform float uPx;void main(){vD=d;vC=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=d.x>0.?projectionMatrix*m:vec4(2.,2.,2.,1.);gl_PointSize=max(d.x*uPx/-m.z,1.5);}',
 fragmentShader:`varying vec3 vD,vC;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);
 if(vD.y<.5){float a=vD.z,c=cos(a*.37),s=sin(a*.37);p=mat2(c,-s,s,c)*p;float tilt=sin(a);p.y/=max(abs(tilt),.16);vec2 q=abs(p);float hx=max(q.x*.866+q.y*.5,q.y);float k=smoothstep(.95,.75,hx);
  float g=pow(abs(sin(a*1.3+.6)),14.);vec3 col=mix(vec3(.82,.5,.02),vec3(1.,.86,.25),.5+.5*tilt)+g*vec3(1.,.9,.6);gl_FragColor=vec4(min(col,1.)*k,k*.95);}
 else if(r>1.)discard;
 else if(vD.y<1.5){float ring=smoothstep(.55,.92,r)*smoothstep(1.,.93,r),hl=smoothstep(.3,.08,length(p-vec2(-.35,-.4))),lo=smoothstep(.45,.1,length(p-vec2(.25,.4)));float a=ring*.5+.1+hl*.8+lo*.2;gl_FragColor=vec4(vC*(ring*.42+.1+hl*.85+lo*.2),a*.8);}
 else if(vD.y<2.5){float k=exp(-r*r*5.)-.0067;gl_FragColor=vec4(min(vC*k*1.6+vec3(1.,.95,.8)*exp(-r*r*26.),1.)*vD.z,0.);}
 else if(vD.y<3.5){float k=smoothstep(1.,.7,r);gl_FragColor=vec4(vC*(.75-.35*p.y)*k,k);}
 else{p.y=p.y*.75-.12;float q=length(vec2(p.x*(1.25+.55*max(-p.y,0.)),p.y)),k=smoothstep(.8,.68,q),h=smoothstep(.25,.05,length(p-vec2(-.2,-.2)));gl_FragColor=vec4((vec3(.75,.88,.96)*(.18+.4*smoothstep(.35,.78,q))+h*.9)*k,k*(.3+.5*h))*vD.z;}}`}));
pts.frustumCulled=false;pts.renderOrder=7;S.add(pts);
sd=99;const PR=Array.from({length:460},()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);

// ---------- состояние ----------
let Pn=plan({},null,null,opt.chem),cur=0,clock=0,hot=0,heat=false,yaw=.35,vyaw=0,pitch=.2,slosh=[0,0],sv=[0,0],stirAt=-99,goldD=0,goldT=0,zoom=null,w=1,h=1,q=Math.min(devicePixelRatio||1,2),calm=!!opt.reduce,night=0,nightAt=0,ids=[null,null];
const lip=V3(.86,4.05,0),ca=col('#fff'),cb=col('#fff'),cc=col('#fff'),SRGB=THREE.SRGBColorSpace;
const lerpC=(out,[a,b,k])=>out.copy(ca.set(a)).lerp(cb.set(b),k);
// насыщенный, но прозрачный цвет раствора: самый яркий канал пропускает почти всё
const tintOf=(out,h)=>{out.set(h);if(h===CLR)return out;const m=Math.max(out.r,out.g,out.b);for(const k of['r','g','b'])out[k]=.94*Math.pow(Math.max(out[k]/m,.01),.75);return out};
const MA=new THREE.Matrix4(),MB=new THREE.Matrix4();
const dispCol=h=>{cc.set(h);const c=cc.getRGB({},SRGB);return[c.r,c.g,c.b]};

// серебряное зеркало: налёт на стекле изнутри, по высоте жидкости
const uM={uK:{value:0},uLv:{value:1}},mirror=new THREE.Mesh(new THREE.CylinderGeometry(RI+.012,RI+.012,1,72,1,true),shader(uM,`uniform float uK,uLv;void main(){vec3 N=normalize(vec3(vN.x,0.,vN.z)),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;
 float a=smoothstep(1.-uK*1.15,1.15-uK*1.15,.25+.55*ns(vL*vec3(3.,5.,3.))+.2*ns(vL*11.))*smoothstep(uLv+.02,uLv-.05,vW.y);
 vec3 r=reflect(-V,N);float g=atan(N.x,N.z)*3.4,b=smoothstep(-.35,.95,sin(g+.5)+.35*sin(g*2.7+1.)),hz=smoothstep(-.1,.16,r.y+.05*sin(g*2.));vec3 c=mix(vec3(.07,.085,.11),vec3(.86,.9,.95),b)*mix(vec3(.78,.7,.62),vec3(1.),hz)+min(room(r),vec3(2.))*.35;gl_FragColor=vec4(fin(c)*a,a);}`,{m:{...PRE,side:THREE.DoubleSide}}));
mirror.renderOrder=2.5;mirror.visible=false;S.add(mirror);
// два слоя: лёгкая жидкость лежит на воде (r.top)
const flm=(c,o)=>new THREE.MeshBasicMaterial({color:c,opacity:o,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}),film=new THREE.Group(),band=new THREE.Mesh(new THREE.CylinderGeometry(RI+.012,RI+.012,1,72,1,true),flm('#ffe08a',0)),seam=new THREE.Mesh(new THREE.TorusGeometry(RI+.012,.014,8,96),flm('#ffffff',0)),pan=new THREE.Mesh(new THREE.CircleGeometry(RI,72),flm('#fff3c8',0));
seam.rotation.x=pan.rotation.x=H;film.add(band,seam,pan);for(const m of film.children)m.renderOrder=2.5;film.visible=false;S.add(film);

function frame(t){
  const s=Pn.at(t),wet=s.lv!=null;U.uT.value=clock;
  const st=clock-stirAt,stir=st<40?Math.exp(-st*.42)*sm(0,.5,st):0,shake=st<40?Math.exp(-st*2.2)*sm(0,.15,st):0;
  const boil=wet?sm(.45,1,hot):0,eat=s.eat||0,lev=wet?BASE+s.lv:BASE+(s.heap?s.heap.h*.8:0);
  beakL.visible=wet;heap.visible=!wet&&!!s.heap&&s.heap.h>.012;tube.visible=tubeL.visible=jet.visible=false;
  spin.rotation.y=yaw;spin.position.x=wet?0:shake*.09*Math.sin(clock*26);
  const cyw=Math.cos(yaw),syw=Math.sin(yaw),ro=(x,z)=>[x*cyw+z*syw,-x*syw+z*cyw];

  // предметы
  const fl=Pn.boom?.8:.62,fp=[fl*Math.sin(clock*1.9),fl*Math.cos(clock*2.7+1)];let O=[];
  for(let i=0;i<NB;i++){const o=Pn.objs?.[i],B=uO.uBl.value[i],M=objM[i];B.w=0;M.visible=false;if(!o)continue;
    let x,y,z,r,hx=0,hy=0,hz=0,tilt=0,inn=false;
    if(o.shape===1){const k=1-sm(.2+(o.late||0)*.8,1.6+(o.late||0)*.8,t);hx=.27*(1-.45*eat);hy=.95*(1-.72*eat);hz=.028*(1-.6*eat);tilt=o.tilt;r=hy+.17;[x,z]=ro(o.x,o.z);y=BASE+.03+hy*Math.cos(tilt)+hx*Math.abs(Math.sin(tilt))+k*k*4.2;if(eat>.985)continue}
    else{const sc=Math.pow(Math.max(1-eat,0),.55);r=o.r*sc;if(r<.012)continue;
      if(o.float){const k=t-.8;if(k<0)continue;const fy=5-8*k*k,y0=lev+r*.25;const on=fy<y0;x=on&&Pn.key!=='no~'?fp[0]*sm(1.4,2.4,t):0;z=on&&Pn.key!=='no~'?fp[1]*sm(1.4,2.4,t):0;y=on?y0:fy}
      else{const k=t-(o.t0||0);if(k<0)continue;const ground=BASE+r*.82+(o.sit&&s.heap?s.heap.h*.75*(1-eat):0);y=5-9*k*k;if(wet&&y<lev){const ti=Math.sqrt(Math.max(5-lev,0)/9);y=lev-1.5*(k-ti)}y=Math.max(y,ground);[x,z]=ro(o.x,o.z)}}
    inn=wet&&y-r<lev;
    B.set(x,y,z,r);uO.uBk.value[i].set(o.shape,s.coat||0,s.objGlow||0,o.metal||0);uO.uBd.value[i].set(hx,hy,hz,o.fuzz||0);uO.uBc.value[i].set(o.col);uO.uBe.value[i].set(o.coatC||WH);
    MA.makeRotationZ(-tilt);MB.makeRotationY(-yaw-(o.float?clock*3:0));MA.multiply(MB);uO.uBm.value[i].setFromMatrix4(MA);
    M.visible=true;M.position.set(x,y,z);M.scale.setScalar(r*1.08);O.push({x,y,z,r,in:inn&&(!o.float||y<lev+r),hx,hy,tilt,shape:o.shape,float:o.float})}

  if(wet){
    bu.uLevel.value=lev;let pouring=0,lx=0;
    if(Pn.pour){const P0=1.7,P1=4.3;pouring=sm(P0+.3,P0+.5,t)*(1-sm(P1-.1,P1+.15,t));
      const inn=sm(.4,1.6,t),out=sm(4.5,5.6,t);
      const th=mix(mix(.5,1.12,sm(.9,P0+.1,t)),1.68,Math.min(1,Math.max(0,(t-P0-.1)/(P1-P0))))-.9*out,off=(1-inn)*4.5+out*5,ax=V3(-Math.sin(th),Math.cos(th),0);
      const ed=V3(-Math.cos(th),-Math.sin(th),0).multiplyScalar(TR),lp=lip.clone().add(V3(off,off*.45,0)),base=lp.clone().sub(ed).addScaledVector(ax,-TL);
      tube.position.copy(base);tube.rotation.z=th;tubeL.position.copy(base);tubeL.rotation.z=th;
      tu.uB.value.copy(base).addScaledVector(ax,.06);tu.uA.value.copy(ax);tintOf(tu.uTint.value,Pn.pour.col);tu.uLevel.value=t>P1+.1?-9:Math.min(base.y+1.75*ax.y,lp.y+.015);
      tube.visible=tubeL.visible=off<4.4&&t>.4;uJ.uP.value.copy(lp);uJ.uV.value.set(-.95,-.1,0);const fall=Math.sqrt((lp.y-lev)/11);
      uJ.uS.value.set(Math.min(fall,Math.max(0,t-P1+.05)),Math.min(fall,Math.max(0,t-P0-.2)));jet.visible=uJ.uS.value.y>uJ.uS.value.x+.005;tintOf(uJ.uTint.value,Pn.pour.col);lx=lp.x-.95*fall}
    const F=O.find(o=>o.float),spl=Pn.objs?.length?Pn.objs.reduce((n,o)=>{const k=t-(o.t0||.5)-.65;return n+(k>0?Math.exp(-k*2.5):0)},0):0;
    if(F&&s.churn)bu.uRing.value.set(F.x,F.z,.018,.05*shake+.03);else bu.uRing.value.set(lx,0,.03*pouring+.022*Math.min(spl,1.4),.05*pouring+.1*shake+(s.churn||0)+.05*boil);
    bu.uPl.value.set(lx,0,s.plume||0,s.depth||0);
    bu.uSl.value.set(slosh[0]+shake*.16*Math.sin(clock*13),slosh[1]+shake*.1*Math.cos(clock*11));
    tintOf(bu.uTint.value,s.tint[0]).lerp(tintOf(cb,s.tint[1]),s.tint[2]);
    lerpC(bu.uCC.value,s.fogC);lerpC(bu.uSC.value,s.sedC);
    const g=Pn.gold?1-goldD:1,fogN=s.fog*g,sed=s.sed*g+(Pn.gold?.2*sm(3,13,goldT):0),can=sed>.02;
    bu.uFog.value=Math.max(fogN,can?stir*.95*(Pn.gold&&goldT>0?.15:1):0);bu.uTop.value=can?mix(s.top,1,Math.min(1,stir*1.6)):s.top;bu.uSed.value=sed*(1-.85*stir);
    bu.uClump.value=s.clump;bu.uSpin.value=yaw+(st<40?2.5*(1-Math.exp(-st*.5)):0);
    uS.uLvl.value=lev;uS.uDim.value=Math.min(1,bu.uFog.value*.85+sed*.8);
    const c=bu.uTint.value;uS.uCast.value.setRGB(c.r**2.2,c.g**2.2,c.b**2.2).lerp(bu.uCC.value,uS.uDim.value*.8);
  }else{uS.uLvl.value=-3;uS.uDim.value=0;uS.uCast.value.set('#cfdbe4').multiplyScalar(.5);
    if(s.heap){const e=s.heap,mx=e.fB?Math.max(e.mix,stir>.02?Math.min(1,stir*2):0):0;uH.uH.value=e.h;uH.uLay.value=e.lay;uH.uMx.value=mx;uH.uFB.value=e.fB;uH.uPr.value=e.pr;uH.uGl.value=e.glow;uH.uM3.value.set(e.mA,e.mB,e.mP);uH.uCA.value.set(e.cA);uH.uCB.value.set(e.cB);uH.uP1.value.set(e.p1);uH.uP2.value.set(e.p2)}}
  uS.uHeat.value=hot;

  // газоотводная трубка
  mirror.visible=wet&&s.mirror>.01;if(mirror.visible){uM.uK.value=s.mirror;uM.uLv.value=lev;mirror.scale.y=lev-BASE;mirror.position.y=(lev+BASE)/2}
  const fk=wet&&Pn.top?sm(2.5,5.5,t):0;film.visible=fk>.01;if(film.visible){const y0=mix(lev,BASE+(lev-BASE)*.62,fk);band.scale.y=lev-y0;band.position.y=(lev+y0)/2;seam.position.y=pan.position.y=y0;band.material.opacity=.13*fk;seam.material.opacity=.75*fk;pan.material.opacity=.16*fk}
  let pipeY=0;if(Pn.gasIn){const g=Pn.gasIn,k=sm(g.t0,g.t0+1.1,t)*(1-sm(g.t1,g.t1+1,t));pipeY=mix(6.6,wet?BASE+.45:BASE+1.15,k);pipe.visible=k>.002;pipe.position.set(.45,pipeY,.1)}else pipe.visible=false;

  // дым, пар, пламя, вспышка
  const still=calm&&!playing;lerpC(uF.uIC.value,[s.inC||WH,s.inC||WH,0]);uF.uOC.value.set(s.outC||WH);uF.uIA.value=s.inA||0;
  const steam=.22*boil*sm(0,2,t);uF.uOA.value=(s.outA||0)+steam;if(steam>(s.outA||0))uF.uOC.value.set('#eef3f7');
  const flick=1+.12*Math.sin(clock*17)+.08*Math.sin(clock*29+1);uF.uFA.value=(s.fire||0)*flick;uF.uFC.value.set(s.fireC||'#fff');uF.uFS.value.set(s.fw||.5,s.fh||1);
  const f0=O[0];if(s.fireAt==='obj'&&f0)uF.uFP.value.set(f0.x,f0.y+f0.r*.3,f0.z);else uF.uFP.value.set(0,lev+(f0&&!wet?.3*(1-eat):0)-.05,0);
  if(s.fireAt==='obj'&&!f0)uF.uFA.value=0;
  uF.uLo.value=lev;fume.visible=uF.uIA.value>.004||uF.uOA.value>.004||uF.uFA.value>.004;
  const fi=(calm?0:(s.flash||0))+(uF.uFA.value*.16);flare.visible=fi>.004;uX.uC.value.set(s.flash>.05?s.flashC:s.fireC||'#fff');uX.uI.value=fi;
  flare.position.set(uF.uFP.value.x,uF.uFP.value.y+.35,uF.uFP.value.z);
  uS.uLit.value.set(uX.uC.value.r,uX.uC.value.g,uX.uC.value.b).multiplyScalar(Math.min(fi*1.1+uF.uFA.value*.25,1.4));uH.uFr.value.copy(uS.uLit.value);

  // свет гаснет чуть раньше вспышки и плавно возвращается
  const s2=Pn.at(t+.9),dark=Math.min(1,Math.max(s.fire||0,s2.fire||0)*1.3+Math.max(s.flash||0,s2.flash||0)+hot*.22);
  night+=(dark-night)*(playing?1-Math.exp(-Math.min(Math.max(clock-nightAt,0),.1)*(dark>night?7:1.6)):1);nightAt=clock;U.uNight.value=night;

  // частицы
  let n=0;const put=(x,y,z,sz,kd,ph,c)=>{if(n>=NP)return;const i=n*3;pp[i]=x;pp[i+1]=y;pp[i+2]=z;pd[i]=sz;pd[i+1]=kd;pd[i+2]=ph;pc[i]=c?c[0]:1;pc[i+1]=c?c[1]:1;pc[i+2]=c?c[2]:1;n++},BC=[.93,.97,1];
  if(Pn.gold&&goldT>0&&wet){const ft=goldT,lift=st<40?st:1e3;
    for(const q of PR){const born=q[0]*7;if(ft<born)continue;const a0=q[1]*6.283,r=.96*Math.sqrt(q[2]),v=.13+.2*q[3];
      const fly=Math.min(ft-born,lift+(lift<1e3?-q[4]*1.2:0)),HH=lev-BASE-.12,from=lift<1e3?HH*(.25+.75*q[0])*sm(-1.2,.6,fly):HH;
      let y=from-v*Math.max(0,fly);const floor=.04+.17*q[4]*sm(3,12,goldT),rest=y<floor;if(rest)y=floor;
      const sw=a0-yaw+(rest?0:.14*Math.sin(clock*.6+q[4]*9))+(lift<1e3?3*(1-Math.exp(-lift*.5)):0);
      put(Math.cos(sw)*r,BASE+y,Math.sin(sw)*r,(.045+.05*q[3])*sm(0,1.2,ft-born),0,rest?q[1]*40+yaw*2:q[1]*40+clock*(1.6+2.4*q[2]))}}
  for(const b of[...(Pn.bub||[]),...(boil>0&&wet?[{src:'boil',n:70*boil,t0:0,t1:1e9}]:[])]){if(!wet||t<b.t0)continue;const c=b.col?dispCol(b.col).map(x=>.35+.65*x):BC;
    for(let i=0;i<b.n;i++){const q=PR[i%460],fade=b.t1<1e8?1-sm(b.t1-3,b.t1,t):1;if(q[4]>fade)continue;
      const tb=b.src==='tube',ob=b.src==='obj'?O.filter(o=>o.in):null;let ox=0,oy=BASE,oz=0,rr=1.02*Math.sqrt(q[3]);const a0=q[2]*6.283;
      const rise=1.1+.9*q[0],per=2.2/rise,ph=(t-b.t0)/per+q[1]*1.3,cyc=Math.floor(ph);if(cyc<0||t<b.t0+q[1]*.8||b.src==='boil'&&hot<.6)continue;const age=(ph-cyc)*per,a=a0+cyc*3.88;
      if(tb){ox=.45;oz=.1;oy=BASE+.47;rr=.05;if(pipeY>lev)continue}
      else if(ob){const o=ob[i%Math.max(ob.length,1)];if(!o)continue;
        if(o.shape===1){const e=(q[3]*2-1)*o.hy,f=((q[2]*7+cyc*.37)%1*2-1)*o.hx,X=f*Math.cos(o.tilt)-e*Math.sin(o.tilt);ox=o.x+X*cyw;oz=o.z-X*syw;oy=o.y+f*Math.sin(o.tilt)+e*Math.cos(o.tilt);rr=.04}
        else if(o.float){const a2=a+clock*2;put(o.x+Math.cos(a2)*(o.r+.12*q[3]),lev+.01,o.z+Math.sin(a2)*(o.r+.12*q[3]),.04+.06*q[0],1,0,BC);continue}
        else{ox=o.x;oz=o.z;oy=o.y+o.r*(.2+.7*q[3]);rr=o.r*.8*Math.sqrt(1-Math.min(.9,q[3]*q[3]))}}
      const y=oy+(b.src==='all'?q[1]*.9*(s.lv||1):0)+rise*age*(.6+.4*Math.min(1,age*2));
      if(y>lev-.02){if(y<lev+.1&&oy<lev){const r2=tb?Math.min(1,.1+.4*q[4]):Math.min(1.08,.25+.9*q[4]),a2=a*3.1;put((tb?.4:0)+Math.cos(a2)*r2*(tb?.7:1),lev+.015,Math.sin(a2)*r2,.05+.07*q[0],1,0,c)}continue}
      const sp=rr+age*.1;let X=ox+Math.cos(a)*sp+.035*Math.sin(clock*6+i),Z=oz+Math.sin(a)*sp;const R2=Math.hypot(X,Z);if(R2>1.08){X*=1.08/R2;Z*=1.08/R2}
      put(X,y,Z,(tb?.07+.1*q[0]:.03+.065*q[0])*(.6+.4*Math.min(1,age)),1,0,c)}}
  if(Pn.grains){const g=Pn.grains;if(t<g.t1+.8){const c=dispCol(g.col);for(let i=0;i<260;i++){const q=PR[i],k=t-g.t0-q[0]*(g.t1-g.t0);if(k<0)continue;const y=5.4-9*k*k;if(y<lev)continue;const r=.2*Math.sqrt(q[2])*(1+k*.8),a=q[1]*6.283,v=.75+.35*q[3];put(Math.cos(a)*r,y,Math.sin(a)*r,.035+.045*q[4],3,0,c.map(x=>x*v))}}
    if(!wet&&shake>.05){const c=dispCol(s.heap.cA);for(let i=0;i<60;i++){const q=PR[i],a=q[1]*6.283;put(Math.cos(a)*q[2],lev+.05+.5*q[0]*Math.abs(Math.sin(clock*9+q[3]*6))*shake,Math.sin(a)*q[2],.04,3,0,c)}}}
  for(const sp of[s.spark,s.spark2])if(sp){const hotC=s.fireC?dispCol(s.fireC):[1,.7,.3],c=[.4+.6*hotC[0],.25+.55*hotC[1],.08+.5*hotC[2]],ox=uF.uFP.value.x,oz=uF.uFP.value.z,oy=uF.uFP.value.y+.1,long=sp[1]-sp[0]>1;
    for(let i=0;i<sp[2];i++){const q=PR[i%460],life=.7+.7*q[0],start=sp[0]+(long?0:q[1]*(sp[1]-sp[0])),ph=(t-start)/life+(long?q[1]:0),cyc=Math.floor(ph);if(t<start||(long?cyc<(t-start<life?0:0)||t-((ph-cyc)*life)>sp[1]||t-((ph-cyc)*life)<sp[0]:cyc!==0))continue;
      const A=(q[2]+cyc*.618)*6.283,v=(long?3.6:3)+3.4*q[3],sx=.5+1.7*q[4];
      for(let e=0;e<(i<130?3:1);e++){const k=Math.max((ph-cyc)*life-e*.022,0);let x=Math.cos(A)*sx*k,z=Math.sin(A)*sx*k;const y=oy+v*k-5.5*k*k;if(y<lev)continue;const rr=Math.hypot(x+ox,z+oz);let X=x+ox,Z=z+oz;if(y<HT&&rr>1.1){X*=1.1/rr;Z*=1.1/rr}put(X,y,Z,(.1+.09*q[1])*(1-e*.22),2,(1-(ph-cyc))*(1-e*.3),c)}}}
  if(s.drops>0)for(let i=0;i<46;i++){const q=PR[i+40],a=q[1]*6.283-yaw,k=sm(q[0]*.8,q[0]*.8+.2,s.drops);if(k<=0)continue;const bk=Math.sin(a)<0?.5:1;put(Math.cos(a)*1.16,BASE+1+1.85*q[2]-.12*Math.max(0,s.drops-.6)*q[3],Math.sin(a)*1.16,(.09+.09*q[4])*k,4,bk)}
  for(let i=n;i<NP;i++)pd[i*3]=0;for(const k of['position','d','c'])pg.attributes[k].needsUpdate=true;pg.setDrawRange(0,Math.max(n,1));pts.visible=n>0;

  // камера
  const far=Pn.view==='far',tall=Pn.pour?1-sm(4.4,7.5,t):Pn.grains||Pn.objs?.length||Pn.gasIn?1-sm(1.8,4,t):0,z=still?0:tall;
  const vh=mix(far?5.4:4.85,5.8,z),vw=mix(3.95,4.2,z),cy=mix(far?2.1:1.62,2.4,z),need=Math.max(vh,vw*h/w),D=13;
  cam.position.set(0,cy+D*Math.sin(pitch),D*Math.cos(pitch));cam.lookAt(0,cy,0);cam.fov=2*Math.atan(need/2/D)*180/Math.PI;cam.aspect=w/h;cam.updateProjectionMatrix();
  flare.quaternion.copy(cam.quaternion);uP.uPx.value=h*R.getPixelRatio()/(2*Math.tan(cam.fov*Math.PI/360));
  R.render(S,cam);
}

// ---------- управление ----------
let playing=!calm,last=0,acc=0,fr=0,slow=0,low=0,raf=0,seen=true,dead=false,drag=null;
const draw1=()=>{if(!dead&&w>2)frame(cur)};
// цвет страницы под стаканом
function tint(){let e=host,c='';while(e&&(!c||/^rgba\(.*, 0\)$|transparent/.test(c))){c=getComputedStyle(e).backgroundColor;e=e.parentElement}if(!c)return;const k=U.uBgL.value.setStyle(c),z=k.clone().convertLinearToSRGB();U.uBg.value.set(z.r,z.g,z.b)}
function size(){const r=host.getBoundingClientRect();if(!r.width||!r.height)return;w=r.width;h=r.height;R.setPixelRatio(q);R.setSize(w,h,false);R.getDrawingBufferSize(U.uRes.value);tint();if(!playing)draw1()}
const ro=new ResizeObserver(size);ro.observe(host);
const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen)kick()});io.observe(host);
function goldStep(dt){if(!Pn.gold)return;if(hot>.5&&cur>6){goldT=Math.max(0,goldT-dt*5);goldD=Math.min(1,goldD+dt/3.2)}else if(goldD>.6&&!heat){goldD=1;goldT+=dt}}
function settle(){cur=Pn.len;hot=heat?1:0;if(Pn.gold){if(heat){goldD=1;goldT=0}else if(goldD>0)goldT=30}stirAt=-99}
function kick(){if(!raf&&!dead&&playing&&seen)raf=requestAnimationFrame(tick)}
function tick(now){raf=0;if(dead||!playing||!seen)return;kick();const raw=(now-last)/1000;last=now;if(raw>.6||raw<=0){acc=fr=0;return}const dt=Math.min(raw,.05);
  clock+=dt;cur+=dt;hot+=((heat&&cur>=Pn.heatAt?1:0)-hot)*(1-Math.exp(-dt*1.6));goldStep(dt);
  if(!drag){yaw+=vyaw*dt;vyaw*=Math.exp(-dt*2.2)}
  for(const i of[0,1]){sv[i]+=(-70*slosh[i]-2.6*sv[i])*dt;slosh[i]=Math.max(-.28,Math.min(.28,slosh[i]+sv[i]*dt))}
  frame(cur);
  if(calm&&cur>Pn.len+(Pn.gold&&goldT>0?20:0)&&clock-stirAt>6){playing=false;return}
  acc+=raw;fr++;if(acc>1){const f=fr/acc;stage.fps=f;if(f<27&&!document.hidden){if(q>.65){if(++slow>=2){q=Math.max(.65,q*.78);slow=0;size()}}else if(f<14&&++low>=5)fail('slow')}else{slow=0;low=0}acc=0;fr=0}}
function fail(why){if(dead)return;stage.destroy();opt.onFail?.(why)}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('context')});
canvas.style.touchAction='pan-y';
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];yaw+=dx*.009;vyaw=calm?0:dx*.009*60;if(e.pointerType==='mouse')pitch=Math.min(.62,Math.max(.1,pitch+dy*.004));if(!calm){sv[0]+=dx*.012;sv[1]+=dy*.008}if(!playing)draw1()};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
canvas.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();if(calm){yaw+=d*.3;if(!playing)draw1()}else{vyaw=d*2.4;sv[0]+=d*.5}};

stage.set=(r,a,b,ht)=>{
  const N=Object.assign(plan(r||{},a,b,opt.chem),{top:r?.top}),old=ids,set=[a,b].filter(Boolean),was=old.filter(Boolean),same=set.length===was.length&&set.every(x=>was.includes(x)),less=!same&&set.length&&set.length<was.length&&set.every(x=>was.includes(x));
  const go=N.key!==Pn.key||!same;tint();ids=[a,b];heat=!!ht;
  if(go){Pn=N;goldD=goldT=0;stirAt=-99;cur=same||less?N.mixed:0;if(!same&&!less)hot=0}
  if(calm){settle();playing=false;draw1()}else kick()};
stage.tint=()=>{tint();if(!playing)draw1()};
stage.replay=()=>{cur=0;hot=0;goldD=goldT=0;stirAt=-99;playing=true;last=0;kick()};
stage.stir=()=>{stirAt=clock;playing=true;last=0;kick()};
stage.destroy=()=>{dead=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();canvas.remove();R.dispose()};
stage.show=(t,o={})=>{playing=false;cur=t;clock=o.clock??t;hot=heat&&t>=Pn.heatAt+1?1:0;if(o.gold!=null){goldD=1;goldT=o.gold}if(o.yaw!=null)yaw=o.yaw;if(o.stir!=null)stirAt=clock-o.stir;size();frame(t)};
stage.bench=(n=20)=>{const g=R.getContext(),p=new Uint8Array(4),a=performance.now();for(let i=0;i<n;i++){clock+=.016;frame(cur);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,p)}return(performance.now()-a)/n};
host.prepend(canvas);size();
// пробный кадр: если хоть один шейдер не собрался, вернёмся к плоскому стакану
for(const o of[beakL,tube,tubeL,jet,pipe,fume,flare,pts,heap,mirror,...objM])o.visible=true;R.compile(S,cam);R.render(S,cam);
if(stage.bad){stage.destroy();throw Error('шейдеры не собрались')}
kick();return stage;
}
return{plan,create};
})();
