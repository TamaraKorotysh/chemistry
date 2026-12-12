/* Натюрморт к определению. Тот же three.js, что у стакана: тёмный стол, стекло, металл, шары.
   Формула и валентность сюда не входят — их набирает урок крупной надписью. */
const Still3D=(()=>{
const url=typeof document!=='undefined'&&document.currentScript?new URL('vendor/three.module.min.js',document.currentScript.src):null;
const scenes=['bodies','props','pure','atom','molecule','states','react'];

async function create(host,opt={}){
const THREE=await import(url);
const canvas=document.createElement('canvas');
canvas.className='still';canvas.tabIndex=0;
canvas.setAttribute('role','img');
canvas.setAttribute('aria-label','Предметы к определению. Можно повернуть пальцем, мышью или стрелками');
const R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
R.outputColorSpace=THREE.SRGBColorSpace;
R.toneMapping=THREE.ACESFilmicToneMapping;
R.toneMappingExposure=1.08;
R.shadowMap.enabled=true;
const S=new THREE.Scene();
S.background=new THREE.Color('#24384c');
const cam=new THREE.PerspectiveCamera(32,1,0.05,40);
S.add(new THREE.HemisphereLight('#d7e7f6','#2a333c',0.7));
const key=new THREE.DirectionalLight('#fff4e4',2.6);
key.position.set(-4,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);S.add(key);
const fill=new THREE.DirectionalLight('#9eb6d4',0.65);fill.position.set(5,2,3);S.add(fill);
const rim=new THREE.DirectionalLight('#ffffff',0.85);rim.position.set(0,4,-5);S.add(rim);
const pm=new THREE.PMREMGenerator(R);
const env=new THREE.Scene();env.background=new THREE.Color('#b7cbe0');
const lamp=new THREE.Mesh(new THREE.SphereGeometry(1.2,16,12),new THREE.MeshBasicMaterial({color:'#fff'}));
lamp.position.set(-4,6,3);env.add(lamp);
S.environment=pm.fromScene(env,0.04).texture;
const table=new THREE.Mesh(new THREE.CircleGeometry(6,64),new THREE.MeshStandardMaterial({color:'#3c4650',roughness:0.55,metalness:0.2}));
table.rotation.x=-Math.PI/2;table.receiveShadow=true;S.add(table);
const root=new THREE.Group();S.add(root);

const glass=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:0.04,transmission:1,thickness:0.15,ior:1.45,clearcoat:1,clearcoatRoughness:0.03,side:THREE.DoubleSide});
const metal=c=>new THREE.MeshStandardMaterial({color:c,metalness:1,roughness:0.22});
const soft=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.35,metalness:0.04});
const ball=(r,m)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,40,28),m);o.castShadow=true;return o};
const link=(len)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,len,12),soft('#e8eef2'));o.rotation.z=Math.PI/2;o.castShadow=true;return o};
function tumbler(){
  const g=new THREE.Group();
  const wall=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.36,1.15,48,1,true),glass);
  const inner=new THREE.Mesh(new THREE.CylinderGeometry(0.36,0.3,1.08,48,1,true),glass);inner.position.y=0.02;
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,0.05,32),glass);foot.position.y=0.03;
  const lip=new THREE.Mesh(new THREE.TorusGeometry(0.41,0.03,10,40),glass);lip.rotation.x=Math.PI/2;lip.position.y=0.56;
  const water=new THREE.Mesh(new THREE.CylinderGeometry(0.26,0.23,0.42,40),new THREE.MeshPhysicalMaterial({color:'#6aaee6',roughness:0.05,transmission:0.9,thickness:0.25,transparent:true}));
  water.position.y=0.32;
  g.add(wall,inner,foot,lip,water);g.position.y=0.58;return g;
}
function bottle(){
  const m=new THREE.MeshPhysicalMaterial({color:'#d2ebff',roughness:0.25,clearcoat:0.55,clearcoatRoughness:0.18,transmission:0.2,thickness:0.25});
  const pts=[[0.02,0],[0.28,0],[0.32,0.06],[0.32,0.7],[0.26,0.84],[0.14,0.96],[0.13,1.18],[0.16,1.24],[0.16,1.32],[0.1,1.32],[0.1,1.18],[0.12,0.96],[0.2,0.82],[0.26,0.7],[0.26,0.06],[0.02,0]].map(p=>new THREE.Vector2(p[0],p[1]));
  const body=new THREE.Mesh(new THREE.LatheGeometry(pts,40),m);body.castShadow=true;
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.16,0.14,28),soft('#f4f6f8'));cap.position.y=1.38;cap.castShadow=true;
  const g=new THREE.Group();g.add(body,cap);return g;
}
function bar(color,w,h,d){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),metal(color));o.castShadow=true;o.position.y=h/2;return o}
function dish(x,colors){
  const g=new THREE.Group();
  const bowl=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.48,0.12,32),soft('#d5dde4'));
  bowl.position.y=0.06;bowl.castShadow=true;bowl.receiveShadow=true;g.add(bowl);
  colors.forEach((c,i)=>{const s=ball(0.09,soft(c));const a=i/colors.length*6.28,rad=0.08+(i%5)*0.07;s.position.set(Math.cos(a)*rad,0.18+(i%3)*0.04,Math.sin(a)*rad);g.add(s)});
  g.position.x=x;return g;
}
function molecule(parts){
  const g=new THREE.Group(),H=soft('#f0c24a'),O=soft('#e23b78');
  parts.forEach(p=>{
    if(p.k==='b'){const L=link(p.w);L.position.set(p.x,0.28,0);g.add(L)}
    else{const s=ball(p.r,p.c==='O'?O:H);s.position.set(p.x,p.r,0);g.add(s)}
  });
  return g;
}
const built={
  bodies(){const g=tumbler();g.position.x=-0.82;g.scale.setScalar(0.86);const a=bar('#b7c2cc',0.26,0.96,0.16);a.position.x=0.18;a.rotation.y=0.55;const b=bottle();b.position.x=1.12;b.scale.setScalar(0.74);return[g,a,b]},
  props(){const cu=bar('#c4622d',0.7,0.42,0.42);cu.position.set(-0.7,0,0);const salt=new THREE.Group();
    [[0,0],[0.22,0.08],[-0.16,0.14],[0.05,-0.18],[0.28,-0.12]].forEach((p,i)=>{const s=new THREE.Mesh(new THREE.OctahedronGeometry(0.16+i%2*0.04),soft('#f7f4ee'));s.position.set(0.55+p[0],0.18,p[1]);s.castShadow=true;salt.add(s)});
    return[cu,salt]},
  pure(){return[dish(-0.85,Array(12).fill('#f4f7fb')),dish(0.85,['#f4f7fb','#e23b78','#f0c24a','#7eb6e8','#5c636a','#f4f7fb','#e23b78','#f0c24a','#7eb6e8','#f4f7fb','#5c636a','#f0c24a'])]},
  atom(){const one=ball(0.32,soft('#f0c24a'));one.position.set(-0.78,0,0);
    const row=new THREE.Group();[-0.15,0.38,0.9].forEach(x=>{const s=ball(0.26,soft('#f0c24a'));s.position.set(x,0,0);row.add(s)});
    return[one,row]},
  molecule(){return[
    molecule([{x:-0.92,r:0.18},{k:'b',x:-0.66,w:0.28},{x:-0.4,r:0.18}]),
    molecule([{x:0.22,r:0.14},{k:'b',x:0.46,w:0.24},{x:0.68,r:0.22,c:'O'},{k:'b',x:0.92,w:0.24},{x:1.14,r:0.14}])
  ]},
  states(){const ice=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.5,0.5),new THREE.MeshPhysicalMaterial({color:'#d7ecff',roughness:0.08,transmission:0.75,thickness:0.4}));
    ice.position.set(-0.72,0.26,0);ice.castShadow=true;
    const drop=ball(0.28,new THREE.MeshPhysicalMaterial({color:'#7eb6e8',roughness:0.08,transmission:0.8,thickness:0.45}));drop.position.set(0.08,0,0);
    const cloud=new THREE.Group();[[0,0.15],[0.2,0.05],[-0.18,0.02],[0.06,0.26]].forEach(p=>{const s=ball(0.15,soft('#f4f7fb'));s.position.set(0.82+p[0],0.32+p[1],0);cloud.add(s)});
    return[ice,drop,cloud]},
  react(){const a=bar('#8b939a',0.85,0.28,0.28);a.position.x=-0.7;const b=bar('#c4622d',0.9,0.32,0.34);b.position.x=0.75;b.material=new THREE.MeshStandardMaterial({color:'#c4622d',roughness:0.72,metalness:0.15});return[a,b]}
};
let yaw=0.12,vyaw=0,spin=0,drag=null,alive=true,raf=0,name='';
const calm=!!opt.reduce;
function clear(){while(root.children.length){const o=root.children.pop();o.traverse?.(n=>{n.geometry?.dispose()})} }
function set(scene){if(!built[scene]||scene===name&&root.children.length){if(!raf)kick();return}name=scene;clear();built[scene]().forEach(o=>root.add(o));if(!raf)kick()}
function frame(){
  raf=0;if(!alive)return;kick();
  if(!drag){yaw+=vyaw*0.016;vyaw*=calm?0:0.92;if(!calm&&Math.abs(vyaw)<0.02)spin+=0.004}
  root.rotation.y=yaw+Math.sin(spin)*0.28;
  const r=host.getBoundingClientRect();if(r.width&&r.height){R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.updateProjectionMatrix()}
  cam.position.set(0.2,1.55,4.05);cam.lookAt(0,0.45,0);
  R.render(S,cam);
}
function kick(){if(!raf&&alive)raf=requestAnimationFrame(frame)}
canvas.onpointerdown=e=>{drag=[e.clientX];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0];drag=[e.clientX];yaw+=dx*0.01;vyaw=calm?0:dx*0.01*60};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
canvas.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();yaw+=d*0.25};
host.prepend(canvas);
const stage={set,stop(){cancelAnimationFrame(raf);raf=0},destroy(){alive=false;cancelAnimationFrame(raf);canvas.remove();R.dispose()}};
try{R.compile(S,cam);R.render(S,cam)}catch(e){stage.destroy();opt.onFail?.(e);throw e}
return stage;
}
return{create,scenes};
})();
