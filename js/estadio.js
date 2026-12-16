// ================= ESTADIO =================
// Estadio grande de noche: tribunas altas en los 4 lados llenas de gente (miles, con InstancedMesh),
// torres de reflectores con haces de luz y pantallas gigantes con el marcador.
PROPS.estadio=[];const BEAMS=[];
{const ADD=o=>{dAdd('estadio',o);return o},L=c=>new THREE.MeshLambertMaterial({color:c});
 const TIERS=15,TD=1.0,TH=.62,X0=13.2,Z0=22.6,XL=46,ZL=28;
 const stepC=[0x2a2f4a,0x323858],seatC=[0xe0413a,0x1e5bd6];
 // una tribuna = grupo con escalones (cajas largas) + bandas de asientos; las del fondo van en CAMSIDE
 function stand(len,side,axis){const g=new THREE.Group();
   for(let i=0;i<TIERS;i++){const h=(i+1)*TH,d=i*TD+TD/2;
     const b=new THREE.Mesh(new THREE.BoxGeometry(axis==='x'?TD:len,h,axis==='x'?len:TD),L(stepC[i%2]));b.position.set(axis==='x'?side*d:0,h/2,axis==='x'?0:side*d);b.receiveShadow=true;g.add(b);
     const s=new THREE.Mesh(new THREE.BoxGeometry(axis==='x'?TD*.86:len,.08,axis==='x'?len:TD*.86),L(seatC[(i>>2)%2]));s.position.set(b.position.x,h+.04,b.position.z);g.add(s)}
   // pared de atrás alta y techo/visera
   const H=(TIERS+1)*TH,bk=new THREE.Mesh(new THREE.BoxGeometry(axis==='x'?.6:len+2,H+3,axis==='x'?len+2:.6),L(0x1a1e33));bk.position.set(axis==='x'?side*(TIERS*TD+.3):0,(H+3)/2,axis==='x'?0:side*(TIERS*TD+.3));g.add(bk);
   const rf=new THREE.Mesh(new THREE.BoxGeometry(axis==='x'?7:len+2,.35,axis==='x'?len+2:7),L(0x2b3050));rf.position.set(axis==='x'?side*(TIERS*TD-2.5):0,H+3.2,axis==='x'?0:side*(TIERS*TD-2.5));g.add(rf);
   // banda de luces led en el borde de la visera
   const led=new THREE.Mesh(new THREE.BoxGeometry(axis==='x'?.12:len+2,.18,axis==='x'?len+2:.12),new THREE.MeshBasicMaterial({color:0xffe7a8}));led.position.set(axis==='x'?side*(TIERS*TD-6):0,H+3,axis==='x'?0:side*(TIERS*TD-6));g.add(led);
   // muro de abajo con publicidad genérica de colores
   const cv=document.createElement('canvas');cv.width=512;cv.height=64;const x=cv.getContext('2d');const cols=['#ff5a7a','#ffd23f','#3fd0ff','#7cf29a'];for(let k=0;k<4;k++){x.fillStyle=cols[k];x.fillRect(k*128,0,128,64);x.fillStyle='#10142a';x.font='900 30px sans-serif';x.textAlign='center';x.fillText(['VOLEY 3D','¡VAMOS!','⚡ SMASH','VOLEY 3D'][k],k*128+64,43)}
   const tx=new THREE.CanvasTexture(cv);tx.wrapS=THREE.RepeatWrapping;tx.repeat.set(len/14,1);const ad=new THREE.Mesh(new THREE.PlaneGeometry(len,.9),new THREE.MeshBasicMaterial({map:tx}));ad.position.set(axis==='x'?side*-.02:0,.45,axis==='x'?0:side*-.02);ad.rotation.y=axis==='x'?(side>0?-Math.PI/2:Math.PI/2):(side>0?Math.PI:0);g.add(ad);
   return g}
 const sides=[];
 [-1,1].forEach(s=>{const g=stand(XL,s,'x');g.position.set(s*X0,0,0);ADD(g);sides.push({g,s,axis:'x'})});
 [-1,1].forEach(s=>{const g=stand(ZL,s,'z');g.position.set(0,0,s*Z0);ADD(g);CAMSIDE.push(g);sides.push({g,s,axis:'z'})});
 const CORN=[];
 // esquinas (bloques escalonados simples para cerrar el anillo)
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{const g=new THREE.Group();for(let i=0;i<TIERS;i+=2){const h=(i+2)*TH,w=TD*2;const b=new THREE.Mesh(new THREE.BoxGeometry(w+i*TD,h,w+i*TD),L(stepC[(i/2)%2]));b.position.set(sx*(i*TD/2+w/2),h/2,sz*(i*TD/2+w/2));g.add(b)}
   g.position.set(sx*(X0+.5),0,sz*(Z0+.5));ADD(g);if(sz)CAMSIDE.push(g);CORN.push({g,sx,sz})});
 // ---- público: miles de personas, un InstancedMesh por tribuna (las del fondo se esconden con la cámara) ----
 const SH=['#ff5a7a','#3fd0ff','#ffd23f','#7cf29a','#c77dff','#ff9a3c','#ffffff','#3a6df0','#e0413a','#1b1b1b'],HC=['#1b1b1b','#6b3b1f','#f2c94c','#e0413a','#8b5cf6','#2b2b2b'],col=new THREE.Color();
 const bodyG=new THREE.SphereGeometry(.3,6,4),headG=new THREE.SphereGeometry(.27,7,5),hairG=new THREE.SphereGeometry(.285,7,3,0,Math.PI*2,0,Math.PI*.55);
 const ST={sets:[],o:new THREE.Object3D(),acc:0,ph:0};
 sides.forEach(({g,s,axis})=>{const len=axis==='x'?XL:ZL,seats=[];
   for(let i=0;i<TIERS;i++)for(let u=-len/2+.5;u<=len/2-.5;u+=.78){if(Math.random()<.07)continue;const d=i*TD+TD/2+rnd(-.08,.08);
     seats.push({x:axis==='x'?s*d:u+rnd(-.12,.12),y:(i+1)*TH,z:axis==='x'?u+rnd(-.12,.12):s*d,f:rnd(5,9),ph:rnd(0,7),k:rnd(.6,1.2),flag:Math.random()<.05})}
   const N=seats.length,mk=(geo)=>{const m=new THREE.InstancedMesh(geo,tmat('#ffffff'),N);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.castShadow=false;m.frustumCulled=false;g.add(m);return m};
   const B=mk(bodyG),H=mk(headG),R=mk(hairG);seats.forEach((p,i)=>{B.setColorAt(i,col.set(SH[(i*7+s*3)%SH.length]));H.setColorAt(i,col.set(SKIN[i*3%SKIN.length]));R.setColorAt(i,col.set(HC[i*5%HC.length]))});
   [B,H,R].forEach(m=>{if(m.instanceColor)m.instanceColor.needsUpdate=true});
   const ry=axis==='x'?(s>0?-Math.PI/2:Math.PI/2):(s>0?Math.PI:0);ST.sets.push({g,seats,B,H,R,ry,dirty:true})});
 // público también en las esquinas: así el estadio queda rodeado por completo
 CORN.forEach(({g,sx,sz})=>{const seats=[];for(let i=0;i<TIERS;i+=2){const m=i+1,y=(i+2)*TH;
     for(let u=.4;u<=m+.01;u+=.78){[[m,u],[u,m]].forEach(([a,b],k)=>{if(k&&u>m-.5)return;if(Math.random()<.07)return;seats.push({x:sx*(a+rnd(-.1,.1)),y,z:sz*(b+rnd(-.1,.1)),f:rnd(5,9),ph:rnd(0,7),k:rnd(.6,1.2)})})}}
   const N=seats.length,mk=geo=>{const m=new THREE.InstancedMesh(geo,tmat('#ffffff'),N);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;g.add(m);return m};
   const B=mk(bodyG),H=mk(headG),R=mk(hairG);seats.forEach((p,i)=>{B.setColorAt(i,col.set(SH[(i*7)%SH.length]));H.setColorAt(i,col.set(SKIN[i*3%SKIN.length]));R.setColorAt(i,col.set(HC[i*5%HC.length]))});
   [B,H,R].forEach(m=>{if(m.instanceColor)m.instanceColor.needsUpdate=true});ST.sets.push({g,seats,B,H,R,ry:Math.atan2(-sx,-sz),dirty:true})});
 ST.paint=function(c0,c1){const A=new THREE.Color(c0),Bc=new THREE.Color(c1),W=new THREE.Color('#ffffff');
   ST.sets.forEach(S=>{S.seats.forEach((p,i)=>{const wz=S.g.position.z+p.z,mine=wz>0,base=mine?A:Bc,r=(i*37+(mine?3:11))%10;// el equipo 0 (tú) juega del lado z+
     S.B.setColorAt(i,r<7?col.copy(base):r<9?col.copy(base).lerp(W,.45):col.set(SH[i%SH.length]));S.R.setColorAt(i,r<5?col.copy(base):col.set(HC[i*5%HC.length]))});S.B.instanceColor.needsUpdate=true;S.R.instanceColor.needsUpdate=true})};// camiseta y gorra/peluca del color de su equipo
 ST.unpaint=function(){ST.sets.forEach((S,k)=>{const sd=k<2?(k?1:-1):(k===2?-1:1);for(let i=0;i<S.seats.length;i++){S.B.setColorAt(i,col.set(SH[(i*7+sd*3)%SH.length]));S.R.setColorAt(i,col.set(HC[i*5%HC.length]))}S.B.instanceColor.needsUpdate=true;S.R.instanceColor.needsUpdate=true})};
 ST.upd=function(dt,t){ST.acc+=dt;let low=false;try{low=QUAL==='baja'||(QUAL==='auto'&&lowQ>=1)}catch(e){}if(ST.acc<(low?.14:.05))return;ST.acc=0;const o=ST.o;
   ST.sets.forEach(S=>{if(!S.g.visible)return;const hype=crowdHype,n=low?Math.ceil(S.seats.length/2):S.seats.length;[S.B,S.H,S.R].forEach(m=>m.count=n);// calidad baja: la mitad del público
     S.seats.forEach((p,i)=>{if(i>=n)return;const hy=hype*p.k,b=Math.abs(Math.sin(t*p.f*(hy>.15?1:.22)+p.ph))*(.025+hy*.3),y=p.y+b;
       o.rotation.set(0,S.ry,0);o.scale.set(1,1.1,.9);o.position.set(p.x,y+.3,p.z);o.updateMatrix();S.B.setMatrixAt(i,o.matrix);
       o.scale.set(1,1,1);o.position.set(p.x,y+.78,p.z);o.updateMatrix();S.H.setMatrixAt(i,o.matrix);S.R.setMatrixAt(i,o.matrix)});
     [S.B,S.H,S.R].forEach(m=>m.instanceMatrix.needsUpdate=true)})};
 // ---- torres de reflectores en las 4 esquinas ----
 const beamM=new THREE.MeshBasicMaterial({color:0xfff3c4,transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide});
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{const g=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,26,8),L(0x5a6078));pole.position.y=13;g.add(pole);
   const pan=new THREE.Mesh(new THREE.BoxGeometry(5,3.2,.5),L(0x2b3050));pan.position.set(0,26.5,0);pan.lookAt(-sx*20,0,-sz*20);g.add(pan);
   for(let a=0;a<3;a++)for(let b=0;b<4;b++){const l=new THREE.Mesh(new THREE.CircleGeometry(.42,12),new THREE.MeshBasicMaterial({color:0xfffbe8}));l.position.set(-1.6+b*1.07,-.95+a*.95,.27);pan.add(l)}
   const beam=new THREE.Mesh(new THREE.ConeGeometry(7,28,20,1,true),beamM);beam.position.set(0,26.5,0);const tgt=new THREE.Vector3(-sx*(X0+2),0,-sz*(Z0-2));g.add(beam);beam.userData.tgt=tgt;BEAMS.push(beam);
   g.position.set(sx*(X0+TIERS*TD+3),0,sz*(Z0+TIERS*TD+3));ADD(g);g.userData.outdoor=1;if(sz)CAMSIDE.push(g)});
 scene.updateMatrixWorld(true);BEAMS.forEach(b=>{const wp=new THREE.Vector3();b.parent.updateMatrixWorld(true);b.getWorldPosition(wp);const d=b.userData.tgt.clone().sub(wp).normalize();b.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),d);b.position.addScaledVector(d,14)});
 // ---- pantallas gigantes con el marcador, sobre las tribunas del fondo ----
 [-1,1].forEach(s=>{const c=scoreCv(),t=new THREE.CanvasTexture(c),g=new THREE.Group();const fr=new THREE.Mesh(new THREE.BoxGeometry(13,6.4,.6),L(0x15182a));g.add(fr);
   const sc=new THREE.Mesh(new THREE.PlaneGeometry(12.2,5.8),new THREE.MeshBasicMaterial({map:t}));sc.position.z=.32;g.add(sc);
   const leg=new THREE.Mesh(new THREE.BoxGeometry(.6,8,.6),L(0x3a3f58));leg.position.set(0,-7,0);g.add(leg);
   g.position.set(0,(TIERS+1)*TH+10,s*(Z0+TIERS*TD+1));g.rotation.y=s>0?Math.PI:0;g.userData.cv=c;g.userData.tx=t;ADD(g);CAMSIDE.push(g);DECO.boards.push(g)});
 // cielo con estrellas (puntos) arriba del estadio
 {const n=300,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=rnd(30,90);pos.set([Math.cos(a)*r,rnd(28,60),Math.sin(a)*r],i*3)}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));ADD(new THREE.Points(gg,new THREE.PointsMaterial({color:0xffffff,size:.35,fog:false}))).userData.outdoor=1}
 // ---- pabellón: calcomanías en la zona libre (marcas inventadas) y techo cerrado ----
 {const dec=(t,bg,fg)=>{const c=cvTex(256,64,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font='italic 900 40px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,h/2+2)});return new THREE.MeshBasicMaterial({map:c,transparent:true,opacity:.92,depthWrite:false})};
  [['VOLEY 3D','#e0413a','#fff',0,13.2,0],['¡SMASH!','#ffffff','#e0413a',-8.6,-12.6,Math.PI],['JUGOS PUNTO','#ff8c2a','#fff',8.6,-12.6,Math.PI],['VOLEY 3D','#e0413a','#fff',-9.8,4,Math.PI/2],['METEORO','#1f2f6b','#ffd23f',9.8,-4,-Math.PI/2]].forEach(([t,b,f,x,z,r])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5),dec(t,b,f));m.rotation.set(-Math.PI/2,0,r);m.position.set(x,.013,z);m.userData.pab=1;m.userData.base=1;ADD(m)});
  const roof=new THREE.Mesh(new THREE.PlaneGeometry(90,110),new THREE.MeshLambertMaterial({color:0x1a1f33,side:THREE.DoubleSide}));roof.rotation.x=Math.PI/2;roof.position.y=(TIERS+1)*TH+3.4;roof.userData.pab=1;ADD(roof)}
 // ---- integración ----
 CROWD.forEach(c=>c.old=true);
 const _uc=updCrowd;updCrowd=function(dt){if(estOn){if(pabOn){const k=(TA[0][0].jBase||'')+'|'+(TA[1][0].jBase||'');if(k!==paintKey){paintKey=k;ST.paint(TA[0][0].jBase||'#8fd3f5',TA[1][0].jBase||'#ff8a7a')}}crowdHype=Math.max(0,crowdHype-dt*.45);ST.upd(dt,performance.now()/1000);return}return _uc(dt)};
 let estOn=false,pabOn=false,paintKey='';
 const _aa=applyArena;applyArena=function(){_aa();const a=GAME!=='playa'?ARN[arenaKey(GAME)]:'';pabOn=a==='pabellon';estOn=a==='estadio'||pabOn;
   // el público viejo (de las gradas del gimnasio) solo en el gimnasio; aquí va el del estadio
   CROWD.forEach(c=>[c.bodyM,c.headM,c.hairM,c.armM].forEach(m=>{if(m)m.visible=a==='gimnasio'}));
   if(estOn){crowdOn=true;floorM.material.map=null;floorM.material.color.set(pabOn?0x1d8a80:0x16324f);floorM.material.needsUpdate=true;courtM.material.map=null;courtM.material.color.set(pabOn?0xd9704f:0x2a66c9);
     PROPS.estadio.forEach(o=>{o.visible=o.userData.outdoor?!pabOn:o.userData.pab?pabOn:true});// todas las tribunas (también las de los lados) se ven en el estadio y el pabellón
     if(!pabOn&&paintKey){paintKey='';ST.unpaint()}courtM.material.needsUpdate=true;lineM.color.set(0xffffff);
     AR_W.forEach(o=>o.visible=false);AR_STANDS.forEach(o=>o.visible=false);AR_BAN.forEach(o=>o.visible=false);AR_DOTS.forEach(o=>o.visible=false);
     CAMSIDE.forEach(o=>{if(PROPS.estadio.includes(o))o.userData.on=o.userData.outdoor?!pabOn:o.userData.pab?pabOn:true});ST.upd(1,performance.now()/1000)}
   else PROPS.estadio.forEach(o=>{o.visible=false;o.userData.on=false})}}// fuera del estadio sus tribunas y esquinas no deben asomarse en otros escenarios
