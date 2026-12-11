// ================= REMATE CARGADO (efecto especial) =================
// Aura eléctrica mientras tienes la fuerza llena, rayo + onda + pausa de impacto al rematar fuerte.
let hitStop=0,camPunch=0;
const chargeFull=h=>!!h&&((h.charging?chg(h):0)>=.75||h.savedPow>=.75||h.attackPow>=.75);
// aura: cilindro abierto brillante + anillo en el piso, uno por jugador (se crea al usarse)
const auraM=new THREE.MeshBasicMaterial({color:0x8fe8ff,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
const auraR=new THREE.MeshBasicMaterial({color:0xfff27a,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending});
// colores del remate cargado (se desbloquean en Personalizar → Efecto)
const PWC=[{n:'Eléctrico',core:0xffffff,glow:0x4fb8ff,ring:0xfff27a,pc:'c',pc2:'y'},{n:'Carmesí',core:0x0a0005,glow:0xff1030,ring:0xff2244,pc:'r',pc2:'k',dark:1},
  {n:'Esmeralda',core:0xeafff2,glow:0x22e07a,ring:0x7cf2a0,pc:'g',pc2:'w'},{n:'Violeta',core:0xffffff,glow:0xa04bff,ring:0xd9a8ff,pc:'v',pc2:'w'}];
const pwOf=p=>PWC[(p&&p.look&&p.look.pwc)|0]||PWC[0];
function auraOf(p){if(p.aura)return p.aura;const g=new THREE.Group();const c=new THREE.Group();g.add(c); // sin cilindro: solo el anillo en el piso para no tapar la vista
  const r=new THREE.Mesh(new THREE.RingGeometry(.6,.85,32),auraR.clone());r.rotation.x=-Math.PI/2;r.position.y=.04;g.add(r);g.visible=false;p.g.add(g);p.aura=g;return g}
function updAura(t){const S=mode==='guest'?gS.st:st;
  ALL.forEach(p=>{const on=p.g.visible&&S==='play'&&(mode==='guest'?!!p.cfull:chargeFull(p.hum));if(!on&&!p.aura)return;const a=auraOf(p);a.visible=on;
    if(on){const P=pwOf(p);a.children[1].material.color.setHex(P.ring);if(P.dark&&Math.random()<.35)spawn(p.g.position.x+rnd(-.5,.5),rnd(.1,.4),p.g.position.z+rnd(-.5,.5),1,Math.random()<.5?'r':'k',1.2);a.rotation.y=t*6;const k=1+Math.sin(t*18)*.06;a.scale.set(k,1,k);a.children[1].scale.setScalar(1+Math.sin(t*9)*.15)}});
  auraM.opacity=.4+Math.sin(t*20)*.12}
// rayo desde el golpe hasta donde cae el balón
const BOLTS=[];
function bolt(x,y,z,tx,tz,P){P=P||PWC[0];const pts=[],n=9,seg=(ax,ay,az,bx,by,bz,j)=>{let px=ax,py=ay,pz=az;for(let i=1;i<=n;i++){const s=i/n,nx=ax+(bx-ax)*s+(i<n?rnd(-j,j):0),ny=ay+(by-ay)*s+(i<n?rnd(-j,j)*.6:0),nz=az+(bz-az)*s+(i<n?rnd(-j,j):0);pts.push(px,py,pz,nx,ny,nz);px=nx;py=ny;pz=nz}};
  seg(x,y,z,tx,R,tz,.45);for(let k=0;k<2;k++){const s=rnd(.2,.6);seg(x+(tx-x)*s,y+(R-y)*s,z+(tz-z)*s,x+(tx-x)*s+rnd(-1.5,1.5),rnd(.3,1.5),z+(tz-z)*s+rnd(-1.5,1.5),.3)}
  const glowM=new THREE.MeshBasicMaterial({color:P.glow,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}),grp=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:P.core,transparent:true,opacity:1,blending:P.dark?THREE.NormalBlending:THREE.AdditiveBlending,depthWrite:false}),up=V(0,1,0),d=V();
  for(let i=0;i<pts.length;i+=6){const a=V(pts[i],pts[i+1],pts[i+2]),b2=V(pts[i+3],pts[i+4],pts[i+5]);d.subVectors(b2,a);const l=d.length();if(l<.01)continue;
    const q=new THREE.Quaternion().setFromUnitVectors(up,d.clone().normalize());[[P.dark?.09:.07,mat],[P.dark?.26:.2,glowM]].forEach(([r,m])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,l,6,1,true),m);c.position.copy(a).addScaledVector(d,.5);c.quaternion.copy(q);grp.add(c)})}
  scene.add(grp);BOLTS.push({m:grp,mat,glowM,l:.4})}
function updBolts(dt){for(let i=BOLTS.length-1;i>=0;i--){const b=BOLTS[i];b.l-=dt;const f=Math.max(0,b.l/.4)*(Math.random()<.3?.35:1);b.mat.opacity=f;b.glowM.opacity=f*.4;if(b.l<=0){b.m.parent&&b.m.parent.remove(b.m);b.m.children.forEach(c=>c.geometry.dispose());b.mat.dispose();b.glowM.dispose();BOLTS.splice(i,1)}}}
function powFx(x,y,z,tx,tz,idx){const P=pwOf(ALL[idx]);bolt(x,y,z,tx,tz,P);if(P.dark){bolt(x,y,z,tx,tz,P);hitStop=Math.max(hitStop,.1)}camPunch=P.dark?1.4:1;spawnRing(x,y,z,P.pc,0,P.dark?2.4:1.8);spawn(x,y,z,P.dark?30:22,P.pc,5);spawn(x,y,z,P.dark?14:6,P.pc2,4);snd('pow')}
// ================= METEORO (golpe especial que se llena con buenas jugadas) =================
// Aura de fuego al tenerlo activado, cámara lenta cinemática al golpear, bola de fuego y cráter al caer.
let TS=1,slowT=0,cineT=0,cineP=null;
const fireM=new THREE.MeshBasicMaterial({color:0xff6a1a,transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
const fireR=new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending});
function fauraOf(p){if(p.faura)return p.faura;const g=new THREE.Group();
  for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.75-i*.12,2.3-i*.3,18,1,true),fireM);c.position.y=1.1;g.add(c)}
  const r=new THREE.Mesh(new THREE.RingGeometry(.55,.95,32),fireR);r.rotation.x=-Math.PI/2;r.position.y=.04;g.add(r);g.visible=false;p.g.add(g);p.faura=g;return g}
function updFire(t,dt){const S=mode==='guest'?gS.st:st;
  ALL.forEach(p=>{const on=p.g.visible&&(S==='play'||S==='serve')&&(mode==='guest'?!!p.farm:!!(p.hum&&p.hum.specArm));if(!on&&!p.faura)return;const a=fauraOf(p);a.visible=on;
    if(on){a.children.forEach((c,i)=>{if(i<3){c.rotation.y=t*(4+i*2)*(i%2?-1:1);c.scale.set(1,1+Math.sin(t*14+i)*.12,1)}});if(Math.random()<.5)spawn(p.g.position.x+rnd(-.4,.4),rnd(.2,1.6),p.g.position.z+rnd(-.4,.4),1,'o',2)}});
  fireM.opacity=.5+Math.sin(t*25)*.15;
  // bola de fuego: deja llamas
  const met=(mode==='guest'?GB.special&&GB.on:B.special&&B.on)&&S==='play';if(met){const b=ball.position;spawn(b.x,b.y,b.z,2,'o',1.2)}
  if(slowT>0){slowT-=dt;TS=slowT>0?.22:1}if(cineT>0)cineT-=dt;
  for(let i=SCORCH.length-1;i>=0;i--){const s=SCORCH[i];s.l-=dt;s.m.material.opacity=Math.min(.75,s.l/2*.75);s.w.scale.setScalar(1+(3-s.l)*4);s.w.material.opacity=Math.max(0,(s.l-2.4)/.6);if(s.l<=0){[s.m,s.w].forEach(o=>{o.parent&&o.parent.remove(o);o.material.dispose()});SCORCH.splice(i,1)}}}
// al golpear el meteoro
function metFx(x,y,z,tx,tz,pi){slowT=.75;TS=.22;cineT=.75;cineP=ALL[pi]||null;camPunch=1;
  const el=$('metB');el.classList.remove('go');void el.offsetWidth;el.classList.add('go');const w=$('wf');w.style.background='rgba(255,120,30,.55)';w.classList.remove('go');void w.offsetWidth;w.classList.add('go');setTimeout(()=>w.style.background='',600);
  spawnRing(x,y,z,'o',0,2.4);spawn(x,y,z,30,'o',6)}
// cráter y onda al caer
const SCORCH=[],scorchG=new THREE.CircleGeometry(1.1,28),waveG=new THREE.RingGeometry(.8,1,40);
function metImpact(x,z){const m=new THREE.Mesh(scorchG,new THREE.MeshBasicMaterial({color:0x1a0a04,transparent:true,opacity:.75,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.035,z);scene.add(m);
  const w=new THREE.Mesh(waveG,new THREE.MeshBasicMaterial({color:0xffa53a,transparent:true,opacity:1,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));w.rotation.x=-Math.PI/2;w.position.set(x,.06,z);scene.add(w);
  SCORCH.push({m,w,l:3});spawn(x,.2,z,40,'o',7);spawn(x,.2,z,20,'s',5);shake=Math.max(shake,.9);snd('boom')}
