// ================= PERSONAJES =================
const SKIN=[0xffd9b8,0xe8b48a,0xc98d5c];
function makeP(team,jersey,hair,skin){
  const g=new THREE.Group();
  const add=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
  const leg=new THREE.CylinderGeometry(.1,.1,.42,8);add(leg,0x2b2b3a,-.13,.21,0);add(leg,0x2b2b3a,.13,.21,0);
  const body=add(new THREE.CylinderGeometry(.27,.33,.56,14),jersey,0,.68,0);
  add(new THREE.SphereGeometry(.42,20,16),skin,0,1.3,0);
  const hm=mat(hair),hg=[0,1,2,3].map(()=>{const q=new THREE.Group();g.add(q);return q});
  const capG=new THREE.SphereGeometry(.455,20,12,0,Math.PI*2,0,Math.PI*.55);
  hg.forEach(q=>{const m=new THREE.Mesh(capG,hm);m.position.set(0,1.36,-.05);m.rotation.x=-.25;m.castShadow=true;q.add(m)});
  {const c=new THREE.Mesh(new THREE.ConeGeometry(.15,.42,10),hm);c.position.set(0,1.9,-.02);c.rotation.x=-.25;hg[1].add(c);const c2=c.clone();c2.position.set(0,1.78,-.24);c2.rotation.x=-.95;hg[1].add(c2)}
  {const s=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),hm);s.position.set(0,1.45,-.48);hg[2].add(s);const s2=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),hm);s2.position.set(0,1.22,-.56);hg[2].add(s2)}
  {const a=new THREE.Mesh(new THREE.SphereGeometry(.5,18,14),hm);a.position.set(0,1.52,-.13);hg[3].add(a)}
  hg.forEach((q,i)=>q.visible=i===0);
  const eye=new THREE.SphereGeometry(.055,8,8);add(eye,0x111111,-.14,1.3,.39);add(eye,0x111111,.14,1.3,.39);
  const hand=new THREE.SphereGeometry(.13,12,10);const hl=add(hand,skin,-.42,.72,.08),hh=add(hand,skin,.42,.72,.08);
  const numC=document.createElement('canvas');numC.width=numC.height=64;const numT=new THREE.CanvasTexture(numC);
  const np=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshBasicMaterial({map:numT,transparent:true}));np.position.set(0,.74,-.318);np.rotation.y=Math.PI;g.add(np);
  const tagC=document.createElement('canvas');tagC.width=256;tagC.height=64;const tagT=new THREE.CanvasTexture(tagC);
  const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tagT,transparent:true,depthTest:false}));tag.scale.set(1.5,.375,1);tag.position.set(0,2.8,0);tag.visible=false;g.add(tag);
  g.rotation.order='YXZ';scene.add(g);
  return {team,g,hl,hr:hh,body,hg,hm,hair0:hair,numC,numT,tagC,tagT,tag,pos:V(),base:V(),y:0,vy:0,tgt:null,react:0,jumpAt:0,face:team?0:Math.PI,hitT:0,dashT:0,recT:0,dashCd:0,dashV:V(),pose:'idle',lastPose:'idle',diveOK:true};
}
const T=[[],[]];
const hairs=[[0x6b3b1f,0x1b1b1b,0xf2c94c],[0x3fbf7f,0x8b5cf6,0x2b2b2b]];
// formaciones en coordenadas locales de cada equipo (x a la derecha del jugador, d = distancia a la red)
const FORMS={
 Y:{name:'Y',desc:'1 colocador adelante en el centro; 2 atrás reciben y rematan.',bases:[[-2.4,5.5],[2.4,5.5],[0,1.9]],pos:['Atrás izq.','Atrás der.','Colocador'],
    zone:(x,d)=>Math.abs(x)<4.5*(1-d/5)?2:x<0?0:1,pass:[0,1.8],lines:[[0,5,4.5,0],[0,5,-4.5,0],[0,5,0,9]],t1:[[0,5],[4.5,0],[4.5,9],[0,9]],t2:[[0,5],[4.5,0],[-4.5,0]]},
 IY:{name:'Y invertida',desc:'2 adelante bloquean; 1 atrás recibe todo el fondo (zona en triángulo).',bases:[[-2.3,1.6],[2.3,1.6],[0,6.6]],pos:['Bloqueo izq.','Bloqueo der.','Fondo'],
    zone:(x,d)=>d>4&&Math.abs(x)<4.5*(d-4)/5?2:x<0?0:1,pass:[-1.3,1.8],lines:[[0,4,4.5,9],[0,4,-4.5,9],[0,4,0,0]],t1:[[0,0],[4.5,0],[4.5,9],[0,4]],t2:[[0,4],[4.5,9],[-4.5,9]]},
 T:{name:'T',desc:'1 adelante bloquea de lado a lado y coloca; 2 atrás reciben y rematan.',bases:[[-2.4,6],[2.4,6],[0,1.5]],pos:['Atrás izq.','Atrás der.','Bloqueo'],
    zone:(x,d)=>d<3?2:x<0?0:1,pass:[0,1.8],lines:[[-4.5,3,4.5,3],[0,3,0,9]],t1:[[0,3],[4.5,3],[4.5,9],[0,9]],t2:[[-4.5,0],[4.5,0],[4.5,3],[-4.5,3]]},
 P:{name:'Playa',desc:'2 contra 2: cada uno cuida su mitad; el que no recibe coloca.',bases:[[-2.1,5],[2.1,5]],pos:['Izquierda','Derecha'],
    zone:(x,d)=>x<0?0:1,pass:[0,1.9],lines:[[0,0,0,9]],t1:[[0,0],[4.5,0],[4.5,9],[0,9]],t2:[[0,0],[4.5,0],[4.5,9],[0,9]]},
 IT:{name:'T invertida',desc:'2 adelante bloquean; 1 atrás recibe toda la franja del fondo.',bases:[[-2.3,1.6],[2.3,1.6],[0,7.2]],pos:['Adelante izq.','Adelante der.','Fondo'],
    zone:(x,d)=>d>5.5?2:x<0?0:1,pass:[-1.3,1.8],lines:[[-4.5,5.5,4.5,5.5],[0,5.5,0,0]],t1:[[0,0],[4.5,0],[4.5,5.5],[0,5.5]],t2:[[-4.5,5.5],[4.5,5.5],[4.5,9],[-4.5,9]]}};
const FORM=['Y','Y'];
for(let i=0;i<3;i++)for(let t=0;t<2;t++){const p=makeP(t,t?0xff8a7a:0x8fd3f5,hairs[t][i],SKIN[(i+t)%3]);p.slot=i;p.num0=[[3,10,6],[8,11,2]][t][i];T[t].push(p)}
const TA=[[...T[0]],[...T[1]]];
// ---- apariencia ----
let CUS={name:'Jugador',jersey:'#8fd3f5',hair:'#6b3b1f',style:0,num:7};try{Object.assign(CUS,JSON.parse(localStorage.getItem('v3d_cus')||'{}'))}catch(e){}
const JERS=['#8fd3f5','#7cf29a','#ffd23f','#c77dff','#ff9a3c','#ffffff','#3a6df0','#2b2b3a'],HAIRS=['#1b1b1b','#6b3b1f','#f2c94c','#e0413a','#3fbf7f','#8b5cf6','#f4f4f4','#ff7ab6'];
const lum=c=>{const n=parseInt(c.slice(1),16);return ((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11)/255};
function drawNum(p,n,dark){const c=p.numC.getContext('2d');c.clearRect(0,0,64,64);c.font='800 44px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=dark?'#1a1a2e':'#ffffff';c.fillText(String(n),32,36);p.numT.needsUpdate=true}
function drawTag(p,txt,col){const c=p.tagC.getContext('2d');c.clearRect(0,0,256,64);c.font='800 32px "Baloo 2",sans-serif';const w=Math.min(250,c.measureText(txt).width+30);
  c.fillStyle='rgba(10,14,32,.78)';c.beginPath();const x=128-w/2;c.moveTo(x+22,8);c.arcTo(x+w,8,x+w,56,22);c.arcTo(x+w,56,x,56,22);c.arcTo(x,56,x,8,22);c.arcTo(x,8,x+w,8,22);c.fill();
  c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,128,33);p.tagT.needsUpdate=true}
let looksKey='';
let gLooks=null;
function jerseys(c0,c1){const j0=c0?c0.jersey:'#8fd3f5';let j1=c1?c1.jersey:'#ff8a7a';if(j1===j0)j1=j0==='#ff8a7a'?'#7cf29a':'#ff8a7a';if(!c1&&['#ff9a3c','#ffd23f','#ff8a7a'].includes(j0))j1='#7cf29a';return [j0,j1]}
function looksDesc(){
  if(mode==='guest')return gLooks;
  if(mode==='menu'&&!(lobby&&lobby.role==='host'))return {j:jerseys(CUS,null),pc:{[(TA[0][menuSlot]||TA[0][1]).idx]:CUS}};
  const cap=[0,1].map(t=>{const h=humansOf(t)[0];return h&&h.cus||null}),pc={};
  if(mode==='menu'){HU.forEach(h=>{if(h.active&&h.cus){const p=T[h.team][Math.min(h.slot,T[h.team].length-1)];if(p)pc[p.idx]=h.cus}})}
  else HU.forEach(h=>{if(h.active&&h.p&&h.cus)pc[h.p.idx]=h.cus});
  return {j:jerseys(cap[0],cap[1]),pc}}
function applyLooks(force){const d=looksDesc();if(!d)return;const key=JSON.stringify(d);if(key===looksKey&&!force)return;looksKey=key;
  if(mode==='host')netAll({t:'lk',d});
  d.j.forEach((j,t)=>TA[t].forEach(p=>{p.body.material.color.set(j);const c=d.pc[p.idx];
    drawNum(p,c?c.num:p.num0,lum(j)>.62);p.hm.color.set(c?c.hair:p.hair0);const sty=c?c.style:0;p.hg.forEach((q,i)=>q.visible=i===sty);
    if(c){drawTag(p,c.name||'Jugador',j);p.tag.visible=true}else p.tag.visible=false}));
}
const ALL=[...T[0],...T[1]];ALL.forEach((p,i)=>p.idx=i);
const lx=(t,x)=>t?-x:x; // local <-> mundo (el equipo 1 está espejado)
function setForm(t,f){FORM[t]=f;const F=FORMS[f],m=t?-1:1;T[t].forEach((p,i)=>{if(F.bases[i])p.base.set(m*F.bases[i][0],0,m*F.bases[i][1])})}
function zoneOf(t,x,z){return FORMS[FORM[t]].zone(lx(t,x),Math.abs(z))}
const zm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.4}),ztm=new THREE.MeshBasicMaterial({color:0xffe14d,transparent:true,opacity:.16,depthWrite:false});
let zoneG=null,zoneKey='';
function drawZones(t,f,slot){
  const key=t+'|'+f+'|'+slot;if(key===zoneKey)return;zoneKey=key;if(zoneG)scene.remove(zoneG);zoneG=new THREE.Group();
  const F=FORMS[f],m=t?-1:1;
  F.lines.forEach(([a,b,c,d])=>{const x1=m*a,z1=m*b,x2=m*c,z2=m*d,l=Math.hypot(x2-x1,z2-z1),g=new THREE.Group(),me=new THREE.Mesh(new THREE.PlaneGeometry(.07,l),zm);me.rotation.x=-Math.PI/2;g.add(me);g.rotation.y=Math.atan2(-(x2-x1),-(z2-z1));g.position.set((x1+x2)/2,.025,(z1+z2)/2);zoneG.add(g)});
  const tp=slot===2?F.t2:slot===1?F.t1:F.t1.map(([x,z])=>[-x,z]);const sh=new THREE.Shape();
  tp.forEach(([x,z],i)=>{const X=m*x,Z=-(m*z);i?sh.lineTo(X,Z):sh.moveTo(X,Z)});sh.closePath();
  const zt=new THREE.Mesh(new THREE.ShapeGeometry(sh),ztm);zt.rotation.x=-Math.PI/2;zt.position.y=.022;zoneG.add(zt);scene.add(zoneG);
}
