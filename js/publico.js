// ================= GRADAS Y PÚBLICO (cancha) =================
// Gradas escalonadas a los dos lados y público chibi con InstancedMesh (pocas llamadas de dibujo).
const CROWD=[];let crowdHype=0;
{const TIERS=6,TD=.95,TH=.55,X0=12.2,ZL=30;
 // gradas
 for(let s of [-1,1])for(let i=0;i<TIERS;i++){const h=(i+1)*TH,x=s*(X0+TD/2+i*TD);
   const b=box(TD,h,ZL,i%2?0x2a3170:0x323a85,x,h/2,0);b.castShadow=false;b.receiveShadow=true;ARENA.push(b);
   const st=box(TD*.9,.06,ZL,i%2?0xff5a7a:0x3fd0ff,x,h+.03,0);st.castShadow=false;ARENA.push(st)}
 // baranda delante de las gradas
 for(let s of [-1,1]){const r=box(.08,.08,ZL,0xffffff,s*(X0-.05),1.05,0);ARENA.push(r);for(let z=-14;z<=14;z+=3.5){const pz=box(.06,1.05,.06,0xdddddd,s*(X0-.05),.52,z);ARENA.push(pz)}}
 // carteles de las paredes del fondo
 {const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');const gr=x.createLinearGradient(0,0,512,0);gr.addColorStop(0,'#ff5a7a');gr.addColorStop(.5,'#ffd23f');gr.addColorStop(1,'#3fd0ff');
  x.fillStyle=gr;x.fillRect(0,0,512,128);x.fillStyle='#1a1f3a';x.font='italic 900 78px "Baloo 2",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('VOLEY 3D',256,68);
  const tx=new THREE.CanvasTexture(c);[-1,1].forEach(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(14,3.5),new THREE.MeshBasicMaterial({map:tx}));m.position.set(0,6.5,s*21.95);m.rotation.y=s>0?Math.PI:0;scene.add(m);ARENA.push(m)})}
 // público
 const seats=[];for(let s of [-1,1])for(let i=0;i<TIERS;i++)for(let z=-14.2;z<=14.2;z+=1.0){if(Math.random()<.16)continue;seats.push({x:s*(X0+TD/2+i*TD)+rnd(-.08,.08),y:(i+1)*TH,z:z+rnd(-.18,.18),s,f:rnd(5,9),ph:rnd(0,7),k:rnd(.6,1.2)})}
 const N=seats.length,mk=(geo,c)=>{const m=new THREE.InstancedMesh(geo,tmat(c||0xffffff),N);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.castShadow=false;scene.add(m);ARENA.push(m);return m};
 const bodyM=mk(new THREE.SphereGeometry(.3,10,8)),headM=mk(new THREE.SphereGeometry(.3,12,10)),hairM=mk(new THREE.SphereGeometry(.315,12,8,0,Math.PI*2,0,Math.PI*.55)),armM=mk(new THREE.CylinderGeometry(.06,.06,.5,6));
 const SH=['#ff5a7a','#3fd0ff','#ffd23f','#7cf29a','#c77dff','#ff9a3c','#ffffff','#3a6df0','#e0413a'],HC=['#1b1b1b','#6b3b1f','#f2c94c','#e0413a','#8b5cf6','#2b2b2b','#3fbf7f'],col=new THREE.Color();
 seats.forEach((p,i)=>{bodyM.setColorAt(i,col.set(SH[i*7%SH.length]));headM.setColorAt(i,col.set(SKIN[i*3%SKIN.length]));hairM.setColorAt(i,col.set(HC[i*5%HC.length]));armM.setColorAt(i,col.set(SKIN[i*3%SKIN.length]))});
 [bodyM,headM,hairM,armM].forEach(m=>{if(m.instanceColor)m.instanceColor.needsUpdate=true});
 const o=new THREE.Object3D();let acc=0;
 CROWD.push({seats,bodyM,headM,hairM,armM,o,upd(dt,t){acc+=dt;if(acc<(lowQ||QUAL==='baja'?.1:.033))return;acc=0;
   seats.forEach((p,i)=>{const hy=crowdHype*p.k,b=Math.abs(Math.sin(t*p.f*(hy>.15?1:.25)+p.ph))*(.03+hy*.32),ry=p.s>0?-Math.PI/2:Math.PI/2,y=p.y+b;
     o.rotation.set(0,ry,0);o.scale.set(1,1.1,.9);o.position.set(p.x,y+.3,p.z);o.updateMatrix();bodyM.setMatrixAt(i,o.matrix);
     o.scale.set(1,.95,1);o.position.set(p.x,y+.82,p.z);o.updateMatrix();headM.setMatrixAt(i,o.matrix);
     o.rotation.set(-.35,ry,0);o.scale.set(1,1,1);o.updateMatrix();hairM.setMatrixAt(i,o.matrix);
     const up=hy>.25&&(i%3!==0);o.rotation.set(0,ry,up?Math.sin(t*10+p.ph)*.25:1.2);o.position.set(p.x,y+(up?.95:.35),p.z);o.scale.set(1,up?1.3:1,1);o.updateMatrix();armM.setMatrixAt(i,o.matrix)});
   [bodyM,headM,hairM,armM].forEach(m=>m.instanceMatrix.needsUpdate=true)}});
 // quitar los puntitos de público de los lados (ahora hay gradas); se quedan los del fondo
 {const pts=ARENA.find(o=>o.isPoints);if(pts){const a=pts.geometry.attributes.position;for(let i=0;i<a.count;i++)if(Math.abs(a.getX(i))>15)a.setXYZ(i,0,-200,0);a.needsUpdate=true}}
 // paredes laterales más afuera para que quepan las gradas
 ARENA.forEach(o=>{if(o.isMesh&&o.geometry.parameters&&o.geometry.parameters.width===4&&Math.abs(o.position.x)===18)o.position.x=Math.sign(o.position.x)*20});
}
function crowdEv(k){if(k==='pt')crowdHype=Math.max(crowdHype,.75);else if(k==='hl')crowdHype=Math.max(crowdHype,1.3);else if(k==='meteor')crowdHype=1.5;else if(k==='blk'||k==='spk')crowdHype=Math.max(crowdHype,.3);else if(k==='win'||k==='lose')crowdHype=1.4}
function updCrowd(dt){if(!crowdOn)return;crowdHype=Math.max(0,crowdHype-dt*.45);const t=performance.now()/1000;CROWD.forEach(c=>c.upd(dt,t))}
