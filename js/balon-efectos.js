// ================= BALÓN, MARCADORES, EFECTOS =================
const bc=document.createElement('canvas');bc.width=256;bc.height=128;const bx=bc.getContext('2d');
['#ffd23f','#fff','#2f6fd6','#fff','#ffd23f','#fff','#2f6fd6','#fff'].forEach((c,i)=>{bx.fillStyle=c;bx.fillRect(0,i*16,256,16)});
const ball=new THREE.Mesh(new THREE.SphereGeometry(R,20,16),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(bc)}));ball.castShadow=true;scene.add(ball);
// la cancha (W) se estira en x/z; el balón se compensa con scale 1/CS. Con escala normal de three.js esa compensación se aplica ANTES del giro
// y el balón se ve ovalado según cómo esté girando. Aquí la escala se aplica DESPUÉS del giro, así siempre queda redondo.
{const _S=new THREE.Matrix4();ball.updateMatrix=function(){this.quaternion.setFromEuler(this.rotation);this.matrix.makeRotationFromQuaternion(this.quaternion);
  _S.makeScale(this.scale.x,this.scale.y,this.scale.z);this.matrix.premultiply(_S);this.matrix.setPosition(this.position);this.matrixWorldNeedsUpdate=true}}
const bsh=new THREE.Mesh(new THREE.CircleGeometry(R*1.1,20),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35}));bsh.rotation.x=-Math.PI/2;scene.add(bsh);
const trail=[];for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(R*(1-i*.1),10,8),new THREE.MeshBasicMaterial({color:0xfff1a8,transparent:true,opacity:.35-i*.045,depthWrite:false}));m.visible=false;scene.add(m);trail.push(m)}
const bHist=[];for(let i=0;i<16;i++)bHist.push(V());let bHn=0;
const ring=(c,a,b)=>{const m=new THREE.Mesh(new THREE.RingGeometry(a,b,36),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.03;m.visible=false;scene.add(m);return m};
const CY=0x2ef2ff;
const landO=ring(0x0a1030,.44,.72),setO=ring(0x0a1030,.32,.88);landO.material.opacity=.7;setO.material.opacity=.75;landO.position.y=setO.position.y=.026;
const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,3.2,24,1,true),new THREE.MeshBasicMaterial({color:CY,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));pillar.visible=false;scene.add(pillar);
const landM=ring(0xffffff,.5,.64),setM=ring(CY,.4,.78),aimM=ring(0xff4d6d,.32,.5),selM=ring(0xffe14d,.48,.6);
// X roja en el piso (multijugador): el que acaba de tocar el balón no puede volver a tocarlo
const xM=new THREE.Group();{const m=new THREE.MeshBasicMaterial({color:0xff2b2b,transparent:true,opacity:.9,depthWrite:false}),o=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthWrite:false});
  [1,-1].forEach(k=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(.26,1.7),m);b.rotation.set(-Math.PI/2,0,k*Math.PI/4);b.position.y=.004;b.renderOrder=2;xM.add(b);const s=new THREE.Mesh(new THREE.PlaneGeometry(.42,1.86),o);s.rotation.copy(b.rotation);xM.add(s)});xM.visible=false;scene.add(xM)}
const retO=ring(0x3a0000,.3,.62),retM=ring(0xff3b3b,.36,.52),retD=ring(0xff3b3b,0,.1);retO.material.opacity=.6;retO.position.y=.027;
const arrow=new THREE.Mesh(new THREE.ConeGeometry(.15,.3,12),new THREE.MeshBasicMaterial({color:0xffe14d}));arrow.rotation.x=Math.PI;scene.add(arrow);
// partículas y ondas
const pGeo=new THREE.SphereGeometry(.07,6,5),PM={w:0xffffff,y:0xffd23f,o:0xff7a3c,c:CY,s:0xf7d9a8,r:0xff5a5a,k:0x1a0008,g:0x4fe08a,v:0xb46bff};
Object.keys(PM).forEach(k=>PM[k]=new THREE.MeshBasicMaterial({color:PM[k],transparent:true}));
const PS=[],pool=[];
function spawn(x,y,z,n,c,sp){for(let i=0;i<n;i++){const m=pool.pop()||new THREE.Mesh(pGeo,PM.w);m.material=PM[c]||PM.w;m.position.set(x,y,z);m.visible=true;if(!m.parent)scene.add(m);
  const v=V(rnd(-1,1),rnd(-.2,1.2),rnd(-1,1)).normalize().multiplyScalar(sp*rnd(.35,1));const l=rnd(.35,.7);PS.push({m,v,l,l0:l})}}
const RG=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.3,.42,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,side:THREE.DoubleSide,depthWrite:false}));m.visible=false;scene.add(m);RG.push({m,l:0,flat:0,s:1})}
let rgI=0;
function spawnRing(x,y,z,c,flat,s){const r=RG[rgI++%RG.length];r.m.position.set(x,y,z);r.m.material.color.set(PM[c]?PM[c].color:0xffffff);r.l=.4;r.flat=flat;r.s=s||1;r.m.visible=true}
function updFx(dt){
  for(let i=PS.length-1;i>=0;i--){const q=PS[i];q.l-=dt;q.v.y-=9*dt;q.m.position.addScaledVector(q.v,dt);const k=Math.max(.01,q.l/q.l0);q.m.scale.setScalar(k);if(q.l<=0){q.m.visible=false;pool.push(q.m);PS.splice(i,1)}}
  RG.forEach(r=>{if(r.l<=0){r.m.visible=false;return}r.l-=dt;const k=1-r.l/.4,sc=(.6+k*3.2)*r.s;r.m.scale.set(sc,sc,sc);r.m.material.opacity=Math.max(0,.9*(1-k));
    if(r.flat){r.m.rotation.set(-Math.PI/2,0,0)}else r.m.lookAt(cam.position)});
}
