// ================= ESCENA =================
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x141a33);scene.fog=new THREE.Fog(0x141a33,32,62);
const cam=new THREE.PerspectiveCamera(52,1,.35,200);// near .35: más precisión de profundidad, menos parpadeo en el piso
// Mundo del juego (cancha, red, jugadores, balón, marcas). En las canchas grandes se escala en x/z;
// los jugadores y el balón se contra-escalan para no deformarse.
const W=new THREE.Group();scene.add(W);let CS=1,VK=1,DK=1;
const GCFG={sala:{N:3,S:1.12,n:'Cancha 3 vs 3'},grande:{N:3,S:1.36,n:'Cancha grande 3 vs 3'},cuatro:{N:4,S:1.24,n:'Cancha 4 vs 4'},seis:{N:6,S:1.9,vk:-.5,n:'Cancha grande 6 vs 6'},playa:{N:2,S:1.08,n:'Playa 2 vs 2'}};
const isBeach=g=>g==='playa',arenaKey=g=>g==='playa'?'playa':'sala',NOF=g=>(GCFG[g]||GCFG.sala).N,FL=g=>g==='playa'?['P']:g==='cuatro'?['C','D']:g==='seis'?['S','W6']:['Y','IY','T','IT'],pickF=g=>{const l=FL(g);return l[Math.random()*l.length|0]};
function gsc(g,k){g.scale.set(k/CS,k,k/CS)}
scene.add(new THREE.HemisphereLight(0xffffff,0x3a4a77,.75));
const sun=new THREE.DirectionalLight(0xffffff,.85);sun.position.set(6,16,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:40});scene.add(sun);
const mat=c=>new THREE.MeshLambertMaterial({color:c});
const plane=(w,d,c,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),typeof c==='number'?mat(c):c);m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;scene.add(m);return m};
const floorM=plane(44,60,0x29a3c7,0),courtM=plane(9,18,0xf2873a,.01);
const lineM=new THREE.MeshBasicMaterial({color:0xffffff});
const atkL=[];[[9.1,.08,0,9],[9.1,.08,0,-9],[.08,18,4.5,0],[.08,18,-4.5,0],[9,.08,0,0],[9,.06,0,3],[9,.06,0,-3]].forEach(([w,d,x,z],i)=>{const m=plane(w,d,lineM,.02);m.position.x=x;m.position.z=z;if(i>=5)atkL.push(m)});
const nc=document.createElement('canvas');nc.width=nc.height=64;const nx=nc.getContext('2d');nx.strokeStyle='#111';nx.lineWidth=5;nx.strokeRect(0,0,64,64);
const nt=new THREE.CanvasTexture(nc);nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.repeat.set(42,4);
const net=new THREE.Mesh(new THREE.PlaneGeometry(10,1),new THREE.MeshBasicMaterial({map:nt,transparent:true,alphaTest:.3,side:THREE.DoubleSide}));net.position.set(0,NET-.5,0);scene.add(net);
const box=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m};
box(10,.09,.05,0xffffff,0,NET,0);box(10,.05,.04,0xffffff,0,NET-1,0);
[-5.3,5.3].forEach(x=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,NET+.3,10),mat(0xdddddd));p.position.set(x,(NET+.3)/2,0);p.castShadow=true;scene.add(p)});
[-4.5,4.5].forEach(x=>{const a=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.9,6),mat(0xff3355));a.position.set(x,NET+.45,0);scene.add(a)});
const ARENA=[box(46,12,4,0x20274a,0,6,-24),box(46,12,4,0x20274a,0,6,24),box(4,10,56,0x20274a,-18,5,0),box(4,10,56,0x20274a,18,5,0),
box(26,.8,.2,0x1f8f5a,0,.4,-13),box(26,.8,.2,0x1f8f5a,0,.4,13),box(.2,.8,26,0x1f8f5a,-11,.4,0),box(.2,.8,26,0x1f8f5a,11,.4,0)];
{const n=1100,pos=new Float32Array(n*3),col=new Float32Array(n*3),pal=[0xffe14d,0xff6b9a,0x6bf0ff,0x8dff6b,0xffffff,0xff9a3c].map(c=>new THREE.Color(c));
 for(let i=0;i<n;i++){const s=i%4;if(s<2){pos.set([rnd(-22,22),rnd(.5,12),s?21.9:-21.9],i*3)}else{pos.set([s===2?-15.9:15.9,rnd(.5,10),rnd(-26,26)],i*3)}const c=pal[i%pal.length];col.set([c.r,c.g,c.b],i*3)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
 const pts=new THREE.Points(g,new THREE.PointsMaterial({size:3,sizeAttenuation:false,vertexColors:true}));scene.add(pts);ARENA.push(pts);}
// playa: mar, palmeras y sombrillas (ocultos en cancha)
const BEACH=[],PALMS=[];
{const sea=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshBasicMaterial({color:0x2a9fd6,fog:false}));sea.rotation.x=-Math.PI/2;sea.position.y=-.2;scene.add(sea);BEACH.push(sea);
 const palm=(x,z,s)=>{const gp=new THREE.Group();const tr=new THREE.Mesh(new THREE.CylinderGeometry(.18*s,.28*s,5*s,8),mat(0x8a5a2b));tr.position.y=2.5*s;tr.rotation.z=.12;gp.add(tr);
   for(let i=0;i<6;i++){const l=new THREE.Mesh(new THREE.ConeGeometry(.35*s,2.6*s,4),mat(0x2f9e44));l.position.set(Math.cos(i)*1.1*s+.3,5*s,Math.sin(i)*1.1*s);l.rotation.set(Math.sin(i)*1.2,0,Math.PI/2+Math.cos(i)*1.2);gp.add(l)}
   gp.position.set(x,0,z);gp.userData.s=s;gp.traverse(m=>m.castShadow=true);scene.add(gp);BEACH.push(gp);PALMS.push(gp)};
 palm(-12,-14,1.1);palm(13,-12,1);palm(-14,8,.95);palm(12,15,1.1);palm(16,-2,.9);
 const umb=(x,z,c)=>{const gu=new THREE.Group();const st=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.4,6),mat(0xffffff));st.position.y=1.2;gu.add(st);
   const top=new THREE.Mesh(new THREE.ConeGeometry(1.4,.6,10),mat(c));top.position.y=2.5;gu.add(top);gu.position.set(x,0,z);scene.add(gu);BEACH.push(gu)};
 BEACH.forEach(o=>o.visible=false);}
let GAME='sala';
function setGame(gm){if(!GCFG[gm])gm='sala';GAME=gm;const pl=gm==='playa',N=GCFG[gm].N;
  CS=GCFG[gm].S;VK=Math.pow(CS,GCFG[gm].vk||-.75);DK=Math.pow(CS,.3);W.scale.set(CS,1,CS);
  TA.forEach(a=>a.forEach(p=>gsc(p.g,1)));ball.scale.set(1/CS,1,1/CS);trail.forEach(m=>m.scale.set(1/CS,1,1/CS));
  [ARENA[4],ARENA[5]].forEach(b=>b.position.z=Math.sign(b.position.z)*13*Math.max(1,CS));[ARENA[0],ARENA[1]].forEach(b=>b.position.z=Math.sign(b.position.z)*(24+(CS-1)*26));ARENA.forEach(o=>{if(o.geometry&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===14)o.position.z=Math.sign(o.position.z)*(21.95+(CS-1)*26)});[ARENA[6],ARENA[7]].forEach(b=>b.scale.z=Math.max(1,CS));[ARENA[2],ARENA[3]].forEach(b=>b.scale.z=Math.max(1,(24+(CS-1)*26+2)/28));floorM.scale.y=Math.max(1,(24+(CS-1)*26+2)/30);// paredes de los lados tan largas como el salón (antes en 6 vs 6 quedaba un hueco en las esquinas)
  for(let t=0;t<2;t++){T[t]=TA[t].slice(0,N);TA[t].forEach((p,i)=>{const out=i>=N;p.out=out;p.g.visible=!out;if(out){p.pos.set(0,0,t?-30:30);p.g.position.copy(p.pos)}})}
  ARENA.forEach(o=>o.visible=!pl);BEACH.forEach(o=>o.visible=pl);atkL.forEach(m=>m.visible=!pl);
  floorM.material.color.set(pl?0xcfa76a:0x29a3c7);courtM.material.color.set(pl?0xe2c084:0xf2873a);lineM.color.set(pl?0x2f6fd6:0xffffff);
  scene.fog.color.set(pl?0x8fd6ff:0x141a33);scene.fog.near=pl?45:32;scene.fog.far=pl?120:62;sun.intensity=pl?.9:.85;
  zoneKey='';
}
