// ================= DECORADO EXTRA DE LOS ESCENARIOS =================
// árbitro en su silla, bancas, marcadores gigantes, luces, banderines, estrellas, gaviotas, nubes y sol.
PROPS.all=[];PROPS.sala=[];PROPS.coliseo=[];PROPS.beach=[];PROPS.dia=[];PROPS.tarde=[];
const CAMSIDE=[],UNI=[],DECO={gulls:[],bulbs:[],beams:[],boards:[],clouds:[]};
const dM=c=>new THREE.MeshLambertMaterial({color:c}),dB=c=>new THREE.MeshBasicMaterial({color:c});
const dAdd=(k,o,uni)=>{pAdd(k,o);if(uni)UNI.push(o);return o};
// ---- árbitro en su silla (todas las canchas) ----
{const g=new THREE.Group(),gm=dM(0x7d8596),stripe=cvTex(32,32,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#1b1b24';for(let i=0;i<w;i+=8)x.fillRect(i,0,4,h)});
 [[-.35,-.35],[.35,-.35],[-.35,.35],[.35,.35]].forEach(([a,b])=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2,6),gm);l.position.set(a,1,b);g.add(l)});
 const pl=new THREE.Mesh(new THREE.BoxGeometry(.9,.08,.9),gm);pl.position.y=2;g.add(pl);for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.7),gm);r.position.set(.47,.35+i*.35,0);g.add(r)}
 const t=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,.6,12),new THREE.MeshLambertMaterial({map:stripe}));t.position.y=2.5;g.add(t);
 const hd=new THREE.Mesh(new THREE.SphereGeometry(.24,14,10),dM(0xf2c9a0));hd.position.y=3.05;g.add(hd);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.25,14,8,0,Math.PI*2,0,Math.PI*.45),dM(0x1b1b24));cap.position.y=3.08;g.add(cap);
 [-1,1].forEach(k=>{const a=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.5,6),dM(0xf2c9a0));a.position.set(.1,2.55,k*.28);a.rotation.x=k*.5;g.add(a)});
 g.rotation.y=Math.PI/2;g.position.set(-6.1,0,0);g.userData.ref=true;g.traverse(m=>m.castShadow=true);dAdd('all',g,true)}
// ---- bancas con botellas y toallas (canchas) ----
{[-1,1].forEach(s=>{const g=new THREE.Group(),bm=dM(0x3b4a7a);const seat=new THREE.Mesh(new THREE.BoxGeometry(.5,.1,3.2),bm);seat.position.y=.5;g.add(seat);
   const back=new THREE.Mesh(new THREE.BoxGeometry(.1,.6,3.2),bm);back.position.set(.25,.85,0);g.add(back);[-1.4,1.4].forEach(z=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.4,.5,.1),dM(0x22283f));l.position.set(0,.25,z);g.add(l)});
   [-.9,-.3,.6].forEach((z,i)=>{const bt=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.26,8),dM([0x3fbfff,0x7cf29a,0xffd23f][i]));bt.position.set(-.1,.68,z);g.add(bt)});
   const tw=new THREE.Mesh(new THREE.BoxGeometry(.4,.04,.5),dM(s<0?0x8fd3f5:0xff8a7a));tw.position.set(0,.57,1.1);g.add(tw);
   g.position.set(6.6,0,s*5.2);dAdd('sala',g,true)})}
// ---- marcador gigante en las paredes del fondo (coliseo y gimnasio) ----
function scoreCv(){const c=document.createElement('canvas');c.width=512;c.height=200;return c}
function mkBoard(k,x){[-1,1].forEach(s=>{const c=scoreCv(),t=new THREE.CanvasTexture(c),g=new THREE.Group();
  const fr=new THREE.Mesh(new THREE.BoxGeometry(7.6,3.2,.3),dM(0x14182c));g.add(fr);const sc=new THREE.Mesh(new THREE.PlaneGeometry(7.2,2.8),new THREE.MeshBasicMaterial({map:t}));sc.position.z=-s*.17;sc.rotation.y=s>0?Math.PI:0;g.add(sc);
  g.position.set(x,7.6,s*21.75);g.userData.cv=c;g.userData.tx=t;dAdd(k,g);CAMSIDE.push(g);DECO.boards.push(g)})}
mkBoard('coliseo',10.5);mkBoard('gimnasio',-9);
let boardKey='';
function drawBoards(){const sc=mode==='guest'?gS.sc:score;if(!sc)return;const ss=mode==='guest'?gS.ss:sets,sn=mode==='guest'?gS.sn:setNo,la=$('la').textContent,lb=$('lb').textContent,key=sc+'|'+ss+'|'+sn+'|'+la+lb+mode;
  if(key===boardKey)return;boardKey=key;DECO.boards.forEach(g=>{if(!g.visible&&!g.userData.on)return;const c=g.userData.cv,x=c.getContext('2d'),W=c.width,H=c.height;
    x.fillStyle='#0b0e1c';x.fillRect(0,0,W,H);x.strokeStyle='#ffe14d';x.lineWidth=6;x.strokeRect(5,5,W-10,H-10);x.textAlign='center';x.textBaseline='middle';
    if(mode==='menu'){x.fillStyle='#ffe14d';x.font='900 italic 64px sans-serif';x.fillText('VOLEY 3D',W/2,H/2);g.userData.tx.needsUpdate=true;return}
    x.font='800 30px sans-serif';x.fillStyle='#8fd3f5';x.fillText(la,W*.2,48);x.fillStyle='#ff8a7a';x.fillText(lb,W*.8,48);
    x.font='900 92px sans-serif';x.fillStyle='#fff';x.fillText(sc[LT],W*.2,128);x.fillText(sc[1-LT],W*.8,128);x.fillStyle='#ffe14d';x.font='800 26px sans-serif';
    x.fillText('SET '+(sn||1),W/2,62);if(ss)x.fillText(ss[LT]+' – '+ss[1-LT],W/2,108);x.font='900 60px sans-serif';x.fillText('–',W/2,150);g.userData.tx.needsUpdate=true})}
// ---- coliseo: haces de luz de colores desde el techo ----
{const cols=[0x6bd0ff,0xff7ad1,0xffe14d,0x7cf29a];[[-14,-16],[14,-16],[-14,16],[14,16]].forEach(([x,z],i)=>{
  const m=new THREE.MeshBasicMaterial({color:cols[i],transparent:true,opacity:.08,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
  const c=new THREE.Mesh(new THREE.ConeGeometry(2.8,15,18,1,true),m),L=new THREE.Vector3(x*.6,11,z*.6),d=L.clone().sub(new THREE.Vector3(x*.15,0,z*.15)).normalize();c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().negate());c.position.copy(L).addScaledVector(d,-7.5);c.userData.ph=i*1.7;dAdd('coliseo',c);c.userData.off=1;DECO.beams.push(c)})}
// ---- gimnasio: banderines en las paredes y ventanas altas ----
{[-1,1].forEach(s=>{
   for(let z=-16;z<=16;z+=8){const w=new THREE.Mesh(new THREE.PlaneGeometry(4.5,2.2),new THREE.MeshBasicMaterial({color:0xe8f6ff,fog:false}));w.position.set(s*15.9,8.5,z);w.rotation.y=-s*Math.PI/2;dAdd('gimnasio',w)}})}
// ---- noche: estrellas y luna ----
{const n=420,pos=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,e=rnd(.12,1.35),r=95;pos[i*3]=Math.cos(a)*Math.cos(e)*r;pos[i*3+1]=Math.sin(e)*r;pos[i*3+2]=Math.sin(a)*Math.cos(e)*r}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));const st=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,fog:false}));dAdd('noche',st);
 const mc=cvTex(128,128,(x,w,h)=>{const gr=x.createRadialGradient(64,64,20,64,64,64);gr.addColorStop(0,'rgba(255,250,225,1)');gr.addColorStop(.55,'rgba(255,250,225,1)');gr.addColorStop(.62,'rgba(255,250,225,.25)');gr.addColorStop(1,'rgba(255,250,225,0)');x.fillStyle=gr;x.fillRect(0,0,w,h);x.fillStyle='rgba(200,200,190,.5)';[[50,52,9],[78,70,6],[60,84,5]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,7);x.fill()})});
 const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:mc,fog:false,depthWrite:false}));moon.scale.set(14,14,1);moon.position.set(-38,42,-70);dAdd('noche',moon)}
// ---- azotea: guirnalda de bombillos alrededor de la cancha y matas ----
{const cm=dM(0x2a2a30),pm=dM(0xb5653a),lf=dM(0x3f9a4f);[[-10,-14],[10,-14],[10,14],[-10,14]].forEach(([x,z])=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,6.5,6),cm);p.position.set(x,3.25,z);p.userData.az=1;dAdd('azotea',p)});
 const cn=[[-10,-14],[10,-14],[10,14],[-10,14],[-10,-14]];for(let i=0;i<4;i++){const[a,b]=cn[i],[c,d]=cn[i+1],L=Math.hypot(c-a,d-b),n=Math.round(L/1.1);
   for(let j=0;j<=n;j++){const t=j/n,x=a+(c-a)*t,z=b+(d-b)*t,y=6.4-Math.sin(t*Math.PI)*1.1;const bl=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:[0xfff0b0,0xffc46b,0xff9ad5,0x9fe6ff][j%4],fog:false}));bl.position.set(x,y,z);bl.userData.ph=Math.random()*6;bl.userData.az=1;dAdd('azotea',bl);DECO.bulbs.push(bl)}}
 [[-12.3,-16.3],[12.3,-16.3],[-12.3,16.3],[12.3,16.3],[-12.5,0],[12.5,0]].forEach(([x,z])=>{const g=new THREE.Group();const pot=new THREE.Mesh(new THREE.CylinderGeometry(.55,.4,.8,10),pm);pot.position.y=.4;g.add(pot);
   [[0,1.2,0,.6],[.3,1.5,.1,.42],[-.3,1.45,-.1,.45],[0,1.8,0,.38]].forEach(([a,b,c,r])=>{const l=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),lf);l.position.set(a,b,c);g.add(l)});g.position.set(x,0,z);dAdd('azotea',g,true)})}
// ---- playa: sombrillas, toallas, castillo de arena, nevera, gaviotas, nubes y sol del atardecer ----
{// sombrilla de playa: gajos de dos colores, borde con flecos, palo de dos tonos y algo inclinada; al lado una silla playera y una toalla
 const um=(x,z,c)=>{const g=new THREE.Group(),c2=0xffffff,N=12,R=1.75,H=.62;
   const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.9,8),dM(0xf4f4f4));pole.position.y=1.45;g.add(pole);
   const pb=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.9,8),dM(c));pb.position.y=.45;g.add(pb);
   const can=new THREE.Group();can.position.y=2.85;g.add(can);
   for(let i=0;i<N;i++){const a0=i/N*Math.PI*2,a1=(i+1)/N*Math.PI*2,geo=new THREE.BufferGeometry();
     geo.setAttribute('position',new THREE.Float32BufferAttribute([0,H,0,Math.cos(a1)*R,0,Math.sin(a1)*R,Math.cos(a0)*R,0,Math.sin(a0)*R],3));geo.computeVertexNormals();
     const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color:i%2?c2:c,side:THREE.DoubleSide}));m.castShadow=true;can.add(m);
     const fr=new THREE.Mesh(new THREE.ConeGeometry(.09,.16,4),dM(i%2?c:c2));fr.position.set(Math.cos((a0+a1)/2)*R*.97,-.08,Math.sin((a0+a1)/2)*R*.97);fr.rotation.x=Math.PI;can.add(fr)}
   const knob=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),dM(c));knob.position.y=H+.05;can.add(knob);
   g.rotation.set(rnd(-.12,.12),Math.random()*6,rnd(.08,.16));
   const ch=new THREE.Group(),fm=dM(0xffffff),cm=dM(c);const seat=new THREE.Mesh(new THREE.BoxGeometry(.7,.06,1.3),cm);seat.position.set(0,.32,0);ch.add(seat);
   const back=new THREE.Mesh(new THREE.BoxGeometry(.7,.06,.75),cm);back.position.set(0,.55,-.85);back.rotation.x=.75;ch.add(back);
   [[-.33,-.55],[.33,-.55],[-.33,.55],[.33,.55]].forEach(([a,b])=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.32,5),fm);l.position.set(a,.16,b);ch.add(l)});
   ch.position.set(x+1.4,0,z+.6);ch.rotation.y=Math.random()*1.2-.6;
   const tw=new THREE.Mesh(new THREE.BoxGeometry(1,.025,1.9),dM(c===0xff5d5d?0x3fbfff:0xffd23f));tw.position.set(x-1.1,.015,z+.5);tw.rotation.y=rnd(-.4,.4);
   g.position.set(x,0,z);[g,ch,tw].forEach(o=>dAdd('beach',o,true))};
 um(-9,-6,0xff5d5d);um(9.5,7,0x3fbfff);um(-10,9,0xffd23f);um(10,-9,0x7cf29a);um(-11,-16,0xff9ad5);um(12,-18,0xffa040);
 {const g=new THREE.Group(),sm=dM(0xe2c084);const b=new THREE.Mesh(new THREE.BoxGeometry(1.4,.5,1.4),sm);b.position.y=.25;g.add(b);[[-.55,-.55],[.55,-.55],[-.55,.55],[.55,.55]].forEach(([a,c])=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.2,.24,.85,8),sm);t.position.set(a,.42,c);g.add(t);const r=new THREE.Mesh(new THREE.ConeGeometry(.24,.3,8),sm);r.position.set(a,1,c);g.add(r)});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(.3,.2),new THREE.MeshBasicMaterial({color:0xff5d5d,side:THREE.DoubleSide}));fl.position.set(.7,1.3,.55);g.add(fl);g.position.set(-8.2,0,13);dAdd('beach',g,true)}
 {const g=new THREE.Group();const c=new THREE.Mesh(new THREE.BoxGeometry(.9,.6,.6),dM(0x3fbfff));c.position.y=.3;g.add(c);const l=new THREE.Mesh(new THREE.BoxGeometry(.92,.12,.62),dM(0xffffff));l.position.y=.65;g.add(l);
  const bb=new THREE.Mesh(new THREE.SphereGeometry(.35,14,10),new THREE.MeshLambertMaterial({map:cvTex(64,32,(x,w,h)=>{['#ff5d5d','#ffd23f','#3fbfff','#fff'].forEach((col,i)=>{x.fillStyle=col;x.fillRect(i*w/4,0,w/4,h)})})}));bb.position.set(1,.35,.6);g.add(bb);g.position.set(8.4,0,-13);dAdd('beach',g,true)}
 const gm=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});for(let i=0;i<4;i++){const g=new THREE.Group();[-1,1].forEach(k=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(.9,.18),gm);w.position.x=k*.42;w.rotation.z=k*.3;w.userData.k=k;g.add(w)});
   g.userData={r:rnd(14,26),y:rnd(11,17),sp:rnd(.15,.3)*(i%2?1:-1),a:Math.random()*6};dAdd('beach',g);DECO.gulls.push(g)}
 const cm=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x555555});for(let i=0;i<6;i++){const g=new THREE.Group();for(let j=0;j<4;j++){const s=new THREE.Mesh(new THREE.SphereGeometry(rnd(2,3.4),10,8),cm);s.position.set(j*2.6-4,rnd(-.6,.8),rnd(-1,1));g.add(s)}
   const a=-Math.PI/2+rnd(-1.1,1.1);g.position.set(Math.cos(a)*rnd(55,75),rnd(22,32),Math.sin(a)*rnd(55,75));g.userData.sp=rnd(.3,.7);dAdd('dia',g);DECO.clouds.push(g)}
 const sc=cvTex(128,128,(x,w,h)=>{const gr=x.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'rgba(255,240,180,1)');gr.addColorStop(.5,'rgba(255,190,110,1)');gr.addColorStop(.62,'rgba(255,150,90,.35)');gr.addColorStop(1,'rgba(255,120,80,0)');x.fillStyle=gr;x.fillRect(0,0,w,h)});
 const sunS=new THREE.Sprite(new THREE.SpriteMaterial({map:sc,fog:false,depthWrite:false}));sunS.scale.set(26,26,1);sunS.position.set(10,9,-90);dAdd('tarde',sunS)}
// ---- playa, lado de tierra (detrás del jugador que juega del otro lado, p. ej. el invitado en línea):
// dunas con pasto, paseo de madera con barandas, casetas de colores, kiosko de jugos, torre de salvavidas,
// palmeras, edificios y hoteles de colores y cerros al fondo. Va en CAMSIDE: el que mira hacia el mar no lo ve ----
{const L=c=>new THREE.MeshLambertMaterial({color:c}),G=new THREE.Group();G.position.z=1;
 const bx=(w,h,d,m,x,y,z,ry)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;G.add(o);return o};
 // dunas con matas de pasto
 const sand=L(0xeed49a),grass=L(0x6dbb4a);
 [[-26,30,9],[-9,33,7],[8,31,8],[25,34,10],[40,30,7],[-42,32,8]].forEach(([x,z,r],i)=>{const d=new THREE.Mesh(new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,Math.PI/2),sand);d.scale.y=.28;d.position.set(x,-.1,z);G.add(d);
   for(let k=0;k<5;k++){const t=new THREE.Mesh(new THREE.ConeGeometry(.35,1.3,5),grass);const a=k*1.3+i;t.position.set(x+Math.cos(a)*r*.5,r*.28*.75,z+Math.sin(a)*r*.4);G.add(t)}});
 // paseo de madera con barandas
 const wood=L(0xa8743f),wood2=L(0x7d5530);bx(140,.35,5,wood,0,.6,40);for(let x=-68;x<=68;x+=4){bx(.18,1.2,.18,wood2,x,1.3,37.6);bx(.18,1.2,.18,wood2,x,1.3,42.4)}bx(140,.14,.14,wood2,0,1.9,37.6);bx(140,.14,.14,wood2,0,1.9,42.4);
 // casetas de playa de colores
 const hutC=[0xff6b6b,0x4dabf7,0xffd43b,0x69db7c,0xb197fc,0xff922b];hutC.forEach((c,i)=>{const x=-32+i*12.5;bx(3.2,3,3,L(c),x,2.3,45.5);bx(3.4,.25,3.4,L(0xffffff),x,3.9,45.5);
   const rf=new THREE.Mesh(new THREE.ConeGeometry(2.6,1.6,4),L(0xf1f3f5));rf.rotation.y=Math.PI/4;rf.position.set(x,4.8,45.5);G.add(rf);bx(1.1,1.9,.08,L(0xffffff),x,1.75,43.96)});
 // kiosko de jugos con toldo a rayas
 {const aw=cvTex(64,32,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#ffffff':'#ff4d6d';x.fillRect(i*w/8,0,w/8,h)}}),sg=cvTex(128,32,(x,w,h)=>{x.fillStyle='#1fb5a5';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 20px sans-serif';x.textAlign='center';x.fillText('JUGOS',w/2,h/2+7)});
  bx(6,2.6,3,L(0xfff3bf),20,2.1,46);const t=new THREE.Mesh(new THREE.BoxGeometry(6.8,.2,2.2),new THREE.MeshLambertMaterial({map:aw}));t.position.set(20,3.6,44.2);t.rotation.x=-.35;G.add(t);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(4,1),new THREE.MeshBasicMaterial({map:sg}));s.position.set(20,4.6,44.5);s.rotation.y=Math.PI;G.add(s)}
 // torre de salvavidas
 {const tw=L(0xffffff),rd=L(0xe03131);[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].forEach(([a,b])=>bx(.18,3.2,.18,tw,-20+a,1.6,24+b));bx(2.6,1.6,2.6,rd,-20,3.9,24);const r=new THREE.Mesh(new THREE.ConeGeometry(2.2,1.2,4),tw);r.rotation.y=Math.PI/4;r.position.set(-20,5.3,24);G.add(r)}
 // palmeras (copias de las del mar)
 if(PALMS[0])[[-38,36,1.1],[-15,37,1.3],[3,36,1],[30,37,1.2],[48,36,1.1],[-50,44,1.2],[58,44,1]].forEach(([x,z,k])=>{const p=PALMS[0].clone();p.position.set(x,0,z);p.scale.setScalar(k);G.add(p)});
 // edificios y hoteles de colores con ventanas
 const win=cvTex(64,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='rgba(60,110,160,.55)';for(let r=0;r<10;r++)for(let c=0;c<4;c++)x.fillRect(4+c*15,5+r*12.5,10,7)});win.wrapS=win.wrapT=THREE.RepeatWrapping;
 [[-60,70,14,22,0xffc9c9],[-42,76,12,30,0xd0ebff],[-25,68,16,16,0xfff3bf],[-6,80,14,36,0xe5dbff],[13,70,12,20,0xd3f9d8],[30,78,16,28,0xffe8cc],[50,70,12,18,0xc5f6fa],[68,76,14,26,0xffdeeb]].forEach(([x,z,w,h,c])=>{
   const m=new THREE.MeshLambertMaterial({color:c,map:win.clone()});m.map.repeat.set(Math.round(w/4),Math.round(h/6));m.map.needsUpdate=true;bx(w,h,10,m,x,h/2,z);bx(w+.6,.6,10.6,L(0xffffff),x,h+.3,z)});
 // cerros verdes al fondo
 [[-70,140,40,30],[-20,150,50,38],[35,145,45,32],[85,140,40,26]].forEach(([x,z,r,h])=>{const c=new THREE.Mesh(new THREE.ConeGeometry(r,h,10),L(0x5b9b4c));c.position.set(x,h/2-2,z);G.add(c)});
 dAdd('beach',G);CAMSIDE.push(G)}
// ---- playa: 50/50 hacia dónde mira cada equipo (mar o tierra). Todo el decorado de playa va en un grupo que se gira 180° ----
let BFLIP=false;const BEACHG=new THREE.Group();scene.add(BEACHG);
// ---- visibilidad por escenario + escala correcta en canchas grandes ----
{const _aa=applyArena;applyArena=function(){_aa();const pl=GAME==='playa',a=ARN[arenaKey(GAME)]||(pl?'playa':'coliseo');
  const vis={all:true,sala:!pl,coliseo:!pl&&a==='coliseo',beach:pl,dia:pl&&a==='playa',tarde:pl&&a==='atardecer'};
  Object.entries(vis).forEach(([k,v])=>PROPS[k].forEach(m=>m.visible=v));
  // los objetos del decorado están en coordenadas del mundo: se acomodan al tamaño de la cancha
  UNI.forEach(o=>{if(o.userData.p0==null)o.userData.p0=[o.position.x,o.position.z];const[x0,z0]=o.userData.p0;
    if(o.userData.ref)o.position.x=-(4.5*CS+1.6);else if(PROPS.sala.includes(o))o.position.set(4.5*CS+2.1,0,z0);else{const k=Math.max(1,CS/1.2);o.position.x=x0*k;o.position.z=z0*k}});
  {const k=Math.max(1,CS/1.3);PROPS.azotea.forEach(o=>{if(!o.userData.az)return;if(o.userData.p0==null)o.userData.p0=[o.position.x,o.position.z];o.position.x=o.userData.p0[0]*k;o.position.z=o.userData.p0[1]*k})}
  [...BEACH,...PROPS.beach,...PROPS.dia,...PROPS.tarde].forEach(o=>{if(o.parent===scene)BEACHG.add(o)});BEACHG.rotation.y=pl&&BFLIP?Math.PI:0;
  CAMSIDE.forEach(o=>o.userData.on=o.visible);PROPS.gimnasio.slice(0,2).forEach(o=>{if(!CAMSIDE.includes(o))CAMSIDE.push(o);o.userData.on=o.visible});boardKey=''}}
function decorTick(dt,t){if(!cam)return;
  const lowG=QUAL==='baja'||(QUAL==='auto'&&lowQ>=1);CAMSIDE.forEach(o=>{if(o.userData.on)o.visible=Math.sign(o.position.z)*(o.parent===BEACHG&&BEACHG.rotation.y?-1:1)!==Math.sign(cam.position.z)&&!(lowG&&DECO.beams.includes(o))});
  if(DECO.boards.some(g=>g.visible))drawBoards();
  if(PROPS.coliseo[0]&&PROPS.coliseo[0].visible)DECO.beams.forEach(c=>{c.material.opacity=.05+.05*(1+Math.sin(t*.8+c.userData.ph))/2;0});
  if(DECO.bulbs[0]&&DECO.bulbs[0].visible)DECO.bulbs.forEach(b=>{const k=.75+.25*Math.sin(t*2+b.userData.ph);b.scale.setScalar(k)});
  if(PROPS.beach[0]&&PROPS.beach[0].visible){DECO.gulls.forEach(g=>{const u=g.userData;u.a+=u.sp*dt;g.position.set(Math.cos(u.a)*u.r,u.y+Math.sin(t+u.a)*.6,Math.sin(u.a)*u.r);g.rotation.y=-u.a+(u.sp>0?0:Math.PI);
      g.children.forEach(w=>w.rotation.z=w.userData.k*(.3+Math.sin(t*6+u.a)*.35))});
    DECO.clouds.forEach(c=>{c.position.x+=c.userData.sp*dt;if(c.position.x>90)c.position.x=-90})}}
applyArena();

// ---- playa de verdad: arena hacia todos lados y el mar solo al fondo (detrás del rival), con orilla y espuma ----
const SHORE=-31;{const sm=new THREE.MeshLambertMaterial({color:0xcfa76a}),sand=new THREE.Mesh(new THREE.PlaneGeometry(420,330),sm);sand.rotation.x=-Math.PI/2;sand.position.set(0,-.07,SHORE+165);sand.receiveShadow=true;sand.userData.base=1;BEACH.push(sand);scene.add(sand);
 const wet=new THREE.Mesh(new THREE.PlaneGeometry(420,5),new THREE.MeshLambertMaterial({color:0xb8925a}));wet.rotation.x=-Math.PI/2;wet.position.set(0,-.05,SHORE+2.5);BEACH.push(wet);scene.add(wet);
 const shal=new THREE.Mesh(new THREE.PlaneGeometry(420,14),new THREE.MeshBasicMaterial({color:0x5fd6dc,fog:false}));shal.rotation.x=-Math.PI/2;shal.position.set(0,-.12,SHORE-7);BEACH.push(shal);scene.add(shal);
 const fm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,depthWrite:false});DECO.foam=[0,1,2].map(i=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(420,.9),fm.clone());f.rotation.x=-Math.PI/2;f.position.set(0,-.03,SHORE-1);f.userData.ph=i*2.1;BEACH.push(f);scene.add(f);return f});
 DECO.sand=sm;DECO.shal=shal;
 // botecitos a lo lejos en el mar
 DECO.boats=[[-30,-75],[22,-95],[55,-70]].map(([x,z],i)=>{const g=new THREE.Group(),h=new THREE.Mesh(new THREE.BoxGeometry(3,.8,1.2),dM(0xffffff));h.position.y=.3;g.add(h);
   const sl=new THREE.Mesh(new THREE.ConeGeometry(1.1,3.2,3),dM([0xff5d5d,0xffd23f,0x3fbfff][i]));sl.position.set(.2,2.1,0);sl.scale.z=.15;g.add(sl);g.position.set(x,0,z);g.userData.ph=i;BEACH.push(g);scene.add(g);return g})}
{const _aa=applyArena;applyArena=function(){_aa();if(GAME==='playa'){DECO.sand.color.copy(floorM.material.color);const a=ARN[arenaKey(GAME)];DECO.shal.material.color.set(a==='atardecer'?0x8a8fc8:0x5fd6dc)}}}
{const _dt=decorTick;decorTick=function(dt,t){_dt(dt,t);if(GAME!=='playa'||!DECO.foam)return;
  DECO.foam.forEach(f=>{const k=((t*.25+f.userData.ph/6.3)%1);f.position.z=SHORE-3+k*3.4;f.material.opacity=Math.sin(k*Math.PI)*.8;f.scale.y=1+k});
  DECO.boats.forEach(b=>{b.position.y=Math.sin(t*1.2+b.userData.ph)*.15;b.rotation.z=Math.sin(t*.9+b.userData.ph)*.06})}}

// ---- gimnasio estilo coliseo escolar: piso de madera también en la cancha, líneas rojas de basket, franja roja alrededor,
// paredes claras con colchonetas rojas, tableros de vidrio colgados del techo, gradas rojas y un carrito de balones ----
const GYM={W:[],S:[]};
{const red=new THREE.MeshBasicMaterial({color:0xc81e28}),gw=o=>{o.visible=false;W.add(o);GYM.W.push(o);return o},fl=(geo,x,z,y,rz)=>{const m=new THREE.Mesh(geo,red);m.rotation.x=-Math.PI/2;if(rz)m.rotation.z=rz;m.position.set(x,y||.017,z);return gw(m)};
 // franja roja alrededor de la zona de juego
 [[17,1.6,0,-12.3],[17,1.6,0,12.3],[1.6,26.2,-7.7,0],[1.6,26.2,7.7,0]].forEach(([w,d,x,z])=>fl(new THREE.PlaneGeometry(w,d),x,z,.008));
 // líneas de basket en rojo (debajo de las blancas del voley)
 fl(new THREE.RingGeometry(1.75,1.85,40),0,0);[-1,1].forEach(s=>{fl(new THREE.RingGeometry(6.2,6.32,48,1,s>0?Math.PI:0,Math.PI),0,s*10.4);
   [[4.9,.1,0,s*(10.4-5.8)],[.1,5.8,-2.45,s*(10.4-2.9)],[.1,5.8,2.45,s*(10.4-2.9)]].forEach(([w,d,x,z])=>fl(new THREE.PlaneGeometry(w,d),x,z));fl(new THREE.RingGeometry(1.75,1.85,32,1,s>0?Math.PI:0,Math.PI),0,s*(10.4-5.8))});
 // carrito de balones (bolsa negra sobre patas cruzadas) al lado de la cancha
 {const g=new THREE.Group(),mt=new THREE.MeshLambertMaterial({color:0xc9ccd4});[[-1,-1],[1,-1]].forEach(([a])=>{[-1,1].forEach(b=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.25,5),mt);l.position.set(a*.3,.5,0);l.rotation.x=b*.6;g.add(l)})});
  const bag=new THREE.Mesh(new THREE.CylinderGeometry(.62,.45,.4,6,1,true),new THREE.MeshLambertMaterial({color:0x15151c,side:THREE.DoubleSide}));bag.position.y=1.05;bag.scale.z=.7;g.add(bag);
  const bt=cvTex(32,32,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#d8343c';x.fillRect(0,0,w,h/3);x.fillStyle='#2346a8';x.fillRect(0,h*2/3,w,h/3)});
  [[-.25,0],[.2,.08],[0,-.18],[.05,.2]].forEach(([a,b])=>{const ba=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshLambertMaterial({map:bt}));ba.position.set(a,1.22,b);ba.rotation.set(Math.random()*3,Math.random()*3,0);g.add(ba)});
  g.position.set(-6.6,0,-4.5);gw(g)}
 // colchonetas rojas en las paredes del fondo y una puerta
 const pad=new THREE.MeshLambertMaterial({color:0x8f1620});[-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(7,2.6,.2),pad);p.position.set(4,1.4,s*21.85);dAdd('gimnasio',p);
   const d=new THREE.Mesh(new THREE.BoxGeometry(2.2,3.2,.2),new THREE.MeshLambertMaterial({color:0x9aa0ab}));d.position.set(-6,1.6,s*21.85);dAdd('gimnasio',d)});
 // tableros: vidrio con marco, cuadro y aro naranja, red blanca y estructura colgando del techo
 PROPS.gimnasio.slice(0,2).forEach(g=>{const s=Math.sign(g.position.z);g.children.slice().forEach(c=>g.remove(c));
   const glass=new THREE.Mesh(new THREE.BoxGeometry(3.2,2.1,.06),new THREE.MeshLambertMaterial({color:0xe8f4ff,transparent:true,opacity:.55}));glass.position.set(0,6.9,0);g.add(glass);
   const fr=new THREE.MeshLambertMaterial({color:0xe04a1a});[[3.3,.1,0,7.95],[3.3,.1,0,5.85],[.1,2.1,-1.6,6.9],[.1,2.1,1.6,6.9]].forEach(([w,h,x,y])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.1),fr);b.position.set(x,y,0);g.add(b)});
   [[1.2,.06,0,7.0],[1.2,.06,0,6.3],[.06,.76,-.6,6.65],[.06,.76,.6,6.65]].forEach(([w,h,x,y])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,.08),fr);b.position.set(x,y,-s*.04);g.add(b)});
   const rim=new THREE.Mesh(new THREE.TorusGeometry(.42,.035,6,22),new THREE.MeshLambertMaterial({color:0xff5a10}));rim.rotation.x=Math.PI/2;rim.position.set(0,6.05,-s*.5);g.add(rim);
   const net=new THREE.Mesh(new THREE.CylinderGeometry(.42,.26,.6,12,3,true),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true}));net.position.set(0,5.72,-s*.5);g.add(net);
   const bk=new THREE.MeshLambertMaterial({color:0x1d1f26});const v=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,4.2,6),bk);v.position.set(0,10.1,s*.25);g.add(v);
   [-1,1].forEach(k=>{const d=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,4.6,5),bk);d.position.set(k*1.1,10.2,s*.6);d.rotation.z=k*.5;g.add(d)})});}
// gimnasio: igual que el coliseo, todo lo del fondo (tableros, puertas, panel rojo, gradas) se estira a lo largo para llegar
// justo a la pared del fondo en cualquier tamaño de cancha (antes quedaba flotando por dentro en las esquinas)
const GYMG=new THREE.Group();scene.add(GYMG);
{const _aa=applyArena;applyArena=function(){_aa();const gym=GAME!=='playa'&&ARN[arenaKey(GAME)]==='gimnasio';PROPS.gimnasio.forEach(o=>{if(o.parent===scene)GYMG.add(o)});
  {const bx=new THREE.Box3(),ps=new THREE.Vector3();AR_W[0].updateMatrixWorld(true);GYMG.parent.updateMatrixWorld(true);GYMG.parent.getWorldScale(ps);const endZ=Math.abs(bx.setFromObject(AR_W[0]).max.z);GYMG.scale.set(1/ps.x,1,endZ/(21.95*ps.z));
   AR_STANDS.forEach(o=>{if(o.isInstancedMesh||o.isPoints)return;if(o.userData.z0==null){o.userData.z0=o.position.z;o.userData.sz0=o.scale.z}const f=Math.max(1,(endZ-.3)/22);o.position.z=o.userData.z0*f;o.scale.z=o.userData.sz0*f})}// las gradas llegan hasta el fondo
  GYM.W.forEach(o=>o.visible=gym);courtM.material.map=gym?WOOD:null;if(gym)courtM.material.color.set(0xe6c49a);courtM.material.needsUpdate=true;
  AR_STANDS.forEach((o,i)=>{if(!o.material||!o.material.color||o.isInstancedMesh||!o.geometry||o.geometry.type!=='BoxGeometry')return;if(o.userData.c0==null)o.userData.c0=o.material.color.getHex();o.material.color.setHex(gym?(i%2?0xb3202a:0xd02a34):o.userData.c0)});
  AR_ADS.forEach(o=>{if(o.userData.c0==null)o.userData.c0=o.material.color.getHex();o.material.color.setHex(gym?0x8f1620:o.userData.c0)});
  PROPS.gimnasio.forEach(o=>{if(o.geometry&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===56)o.material.color.set(0xc81e28)})}}

// ---- coliseo estilo gimnasio de colegio japonés: piso de madera color miel, paredes de madera naranja, ventanas bajas,
// balcón con baranda a los lados, ventanales altos con cortinas blancas, techo en arco con vigas de metal y escenario con telón al fondo.
// Sin gradas ni público: es un gimnasio de entrenamiento. ----
const COL={W:[]};
const HONEY=cvTex(256,256,(x,w,h)=>{x.fillStyle='#e3a95e';x.fillRect(0,0,w,h);for(let i=0;i<32;i++){x.fillStyle=i%2?'#dfa458':'#e8b066';x.fillRect(0,i*8,w,7);x.fillStyle='rgba(120,70,20,.16)';for(let k=(i*53)%96;k<w;k+=96)x.fillRect(k,i*8,1,7)}});
HONEY.wrapS=HONEY.wrapT=THREE.RepeatWrapping;HONEY.repeat.set(5,5);
const PANEL=cvTex(128,128,(x,w,h)=>{x.fillStyle='#e39a52';x.fillRect(0,0,w,h);x.fillStyle='rgba(110,50,10,.22)';for(let k=0;k<w;k+=32)x.fillRect(k,0,2,h);x.fillStyle='rgba(255,220,170,.12)';for(let k=8;k<w;k+=32)x.fillRect(k,0,10,h)});
PANEL.wrapS=PANEL.wrapT=THREE.RepeatWrapping;PANEL.repeat.set(12,3);
const CURT=(c1,c2)=>cvTex(128,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);for(let i=0;i<=8;i++)g.addColorStop(i/8,i%2?c1:c2);x.fillStyle=g;x.fillRect(0,0,w,h)});
{const add=(o,cs)=>{dAdd('coliseo',o);if(cs)CAMSIDE.push(o);return o},L=c=>new THREE.MeshLambertMaterial({color:c}),B=(w,h,d,m,x,y,z,cs)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return add(o,cs)};
 const trim=L(0x6b3a1e),gray=L(0x8d939e),steel=L(0x4a4f5a),glass=new THREE.MeshBasicMaterial({color:0xeef6ff}),dark=new THREE.MeshBasicMaterial({color:0x1d2230});
 // zócalo oscuro abajo de las paredes
 [-1,1].forEach(s=>{B(.2,.5,56,trim,s*15.85,.25,0);B(32,.5,.2,trim,0,.25,s*21.85)});
 // ventanas bajas (marco oscuro con vidrios) y puertas grises a los lados
 [-1,1].forEach(s=>{for(let z=-18;z<=18;z+=7){if(Math.abs(z)===4)continue;const f=B(.12,1.1,3,dark,s*15.9,2.3,z);for(let k=-1;k<=1;k++)B(.13,.85,.8,glass,s*15.88,2.3,z+k*.95)}
   [-4,4].forEach(z=>B(.15,2.6,1.8,gray,s*15.85,1.3,z))});
 // balcón a los lados con su baranda
 [-1,1].forEach(s=>{B(1.8,.25,44,L(0xb7bcc6),s*15,5.4,0);for(let z=-21;z<=21;z+=1.2)B(.05,1,.05,steel,s*14.15,6,z);B(.08,.08,44,steel,s*14.15,6.5,0)});
 // ventanales altos con cortinas blancas
 const cw=new THREE.MeshLambertMaterial({map:CURT('#2f9a80','#22735f'),side:THREE.DoubleSide});
 [-1,1].forEach(s=>{for(let z=-18;z<=18;z+=6){const c=new THREE.Mesh(new THREE.PlaneGeometry(4.6,3.6),cw);c.position.set(s*15.85,8.1,z);c.rotation.y=-s*Math.PI/2;add(c);B(.14,.15,4.8,steel,s*15.85,10,z);if(z<18){B(.06,3.4,1.25,glass,s*15.9,8.1,z+3);B(.08,3.4,.08,dark,s*15.86,8.1,z+3);B(.08,.08,1.3,dark,s*15.86,8.6,z+3)}}});
 // techo en arco: lámina gris y vigas curvas de metal
 const R=16,rise=5.5,ky=rise/R;{const roof=new THREE.Mesh(new THREE.CylinderGeometry(R,R,50,28,1,true,-Math.PI/2,Math.PI),new THREE.MeshLambertMaterial({color:0xe2cfa4,emissive:0x4a3a20,side:THREE.DoubleSide}));
   roof.rotation.x=-Math.PI/2;roof.scale.set(1,1,ky);roof.position.y=10;const rg=new THREE.Group();rg.add(roof);add(rg)}
 for(let z=-22;z<=22;z+=4){const rib=new THREE.Mesh(new THREE.TorusGeometry(R-.2,.24,6,28,Math.PI),L(0x7a4a26));rib.scale.set(1,ky,1);rib.position.set(0,10,z);add(rib);
   const tie=new THREE.Mesh(new THREE.BoxGeometry(2*R-.4,.1,.1),steel);tie.position.set(0,10.05,z);add(tie)}
 // lámparas colgantes
 for(let z=-16;z<=16;z+=8)[-6,6].forEach(x=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.35,.55,.4,10),new THREE.MeshBasicMaterial({color:0xfff6d8}));l.position.set(x,12.6,z);add(l)});
 // fondo: escenario con telón y cenefa, reloj y parlantes (en los dos fondos; el del lado de la cámara se oculta)
 [-1,1].forEach(s=>{const z=s*21.8,g=new THREE.Group();g.position.z=z;g.rotation.y=s>0?Math.PI:0;
   const st=new THREE.Mesh(new THREE.BoxGeometry(14,1.3,2.2),trim);st.position.set(0,.65,1.1);g.add(st);
   const fr=new THREE.Mesh(new THREE.BoxGeometry(15,6.2,.3),L(0x8a4a22));fr.position.set(0,4.4,.05);g.add(fr);
   const cu=new THREE.Mesh(new THREE.PlaneGeometry(13.4,4.6),new THREE.MeshLambertMaterial({map:CURT('#c9b48a','#a8916a')}));cu.position.set(0,4.05,.25);g.add(cu);
   const va=new THREE.Mesh(new THREE.PlaneGeometry(13.4,.9),new THREE.MeshLambertMaterial({map:CURT('#9a2a32','#7a1e26')}));va.position.set(0,6.7,.27);g.add(va);
   {const gold=new THREE.Mesh(new THREE.BoxGeometry(13.4,.08,.04),new THREE.MeshLambertMaterial({color:0xd8b048}));gold.position.set(0,6.22,.3);g.add(gold);const rd=new THREE.MeshLambertMaterial({map:CURT('#a52a33','#7e1d25'),side:THREE.DoubleSide});[-1,1].forEach(k=>{const d=new THREE.Mesh(new THREE.PlaneGeometry(1.6,5),rd);d.position.set(k*6,4.1,.3);g.add(d)});
    const pm=new THREE.MeshLambertMaterial({color:0xd9a060});for(let i=0;i<7;i++){const pn=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.05,.06),pm);pn.position.set(-5.85+i*1.95,.62,2.23);g.add(pn)}}
   const ck=new THREE.Mesh(new THREE.CircleGeometry(.45,20),new THREE.MeshBasicMaterial({color:0xffffff}));ck.position.set(8.8,5.8,.24);g.add(ck);
   const hd=new THREE.Mesh(new THREE.BoxGeometry(.04,.32,.02),dark);hd.position.set(8.8,5.88,.26);g.add(hd);const hm=new THREE.Mesh(new THREE.BoxGeometry(.24,.04,.02),dark);hm.position.set(8.9,5.8,.26);g.add(hm);
   [-1,1].forEach(k=>{const sp=new THREE.Mesh(new THREE.BoxGeometry(.6,1,.4),L(0xe7e7ea));sp.position.set(k*8.2,4.6,.3);g.add(sp);const dr=new THREE.Mesh(new THREE.BoxGeometry(1.8,2.6,.15),gray);dr.position.set(k*11.5,1.3,.1);g.add(dr)});
   add(g,true)});
 // tablero de basket colgado del techo, recogido
 [-1,1].forEach(s=>{const g=new THREE.Group(),bd=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.5,.06),new THREE.MeshLambertMaterial({color:0xe8f4ff,transparent:true,opacity:.6}));bd.position.set(0,11.6,0);g.add(bd);
   [-.9,.9].forEach(x=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,3,5),steel);r.position.set(x,13.6,0);g.add(r)});g.position.z=s*18;add(g,true)});
 // postes de la red rojos y acolchados
 COL.posts=[-5.3,5.3].map(x=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,1.6,12),L(0xc8202a));p.position.set(x,.8,0);p.visible=false;W.add(p);COL.W.push(p);return p})}
// une varias geometrías en una sola malla (menos llamadas de dibujo)
function mergeD(list){let nv=0,ni=0;list.forEach(([g])=>{nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count});
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),idx=new Uint32Array(ni),v=new THREE.Vector3(),nm=new THREE.Matrix3();let ov=0,oi=0;
  list.forEach(([g,m])=>{if(!g.attributes.normal)g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal;nm.getNormalMatrix(m);
    for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k).applyMatrix4(m);pos.set([v.x,v.y,v.z],(ov+k)*3);v.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();nor.set([v.x,v.y,v.z],(ov+k)*3)}
    if(g.index)for(let k=0;k<g.index.count;k++)idx[oi+k]=g.index.getX(k)+ov;else for(let k=0;k<P.count;k++)idx[oi+k]=k+ov;ov+=P.count;oi+=g.index?g.index.count:P.count});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(new THREE.BufferAttribute(idx,1));return g}
// ---- coliseo (más detalle según las fotos de referencia): techo con correas y cruces de metal, piso brillante con reflejos
// y rayos de sol de las ventanas, postes acolchados con franjas, pancarta en el balcón, carrito de balones y salida con letrero verde ----
{const add=(o,cs)=>{dAdd('coliseo',o);if(cs)CAMSIDE.push(o);return o},L=c=>new THREE.MeshLambertMaterial({color:c}),steel=L(0x4a4f5a);
 const TR=[],R=16,ky=5.5/R,yOf=x=>10+ky*Math.sqrt(Math.max(0,R*R-x*x))-.25;
 // correas a lo largo del techo y cruces de metal entre las vigas
 [-13,-9.5,-5.5,0,5.5,9.5,13].forEach(x=>{const o=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,44),steel);o.position.set(x,yOf(x),0);o.rotation.z=Math.atan(-ky*x/Math.sqrt(R*R-x*x)*1);o.updateMatrix();TR.push([o.geometry,o.matrix.clone()])});
 for(let z=-22;z<22;z+=4)[[-9.5,-5.5],[-5.5,0],[0,5.5],[5.5,9.5]].forEach(([a,b])=>{const ya=yOf(a),yb=yOf(b);[[a,z,b,z+4],[a,z+4,b,z]].forEach(([x1,z1,x2,z2])=>{const y1=x1===a?ya:yb,y2=x2===a?ya:yb,dx=x2-x1,dy=y2-y1,dz=z2-z1,l=Math.hypot(dx,dy,dz);
   const o=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,l),steel);o.position.set((x1+x2)/2,(y1+y2)/2-.05,(z1+z2)/2);o.lookAt(x2,y2-.05,z2);o.updateMatrix();TR.push([o.geometry,o.matrix.clone()])})});
 add(new THREE.Mesh(mergeD(TR),steel));// todas las correas y cruces en una sola pieza (rinde mejor en celulares)
 // reflejos del piso brillante (las ventanas se reflejan cerca de las paredes) y rayos de sol que entran en diagonal
 const fade=cvTex(64,64,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.25,'rgba(255,255,255,1)');g.addColorStop(.75,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
   const v=x.createLinearGradient(0,0,0,h);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.5,'rgba(0,0,0,.0)');x.globalCompositeOperation='destination-in';const m=x.createLinearGradient(0,0,0,h);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(.3,'rgba(0,0,0,1)');m.addColorStop(.7,'rgba(0,0,0,1)');m.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=m;x.fillRect(0,0,w,h)});
 const refM=new THREE.MeshBasicMaterial({map:fade,transparent:true,opacity:.28,depthWrite:false,color:0xfff8ea}),sunM=new THREE.MeshBasicMaterial({map:fade,transparent:true,opacity:.2,depthWrite:false,color:0xfff0c8,blending:THREE.AdditiveBlending});
 [-1,1].forEach(s=>{for(let z=-18;z<=18;z+=7){if(Math.abs(z)===4)continue;const r=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.6),refM);r.rotation.x=-Math.PI/2;r.position.set(s*14.6,.015,z);r.userData.base=1;add(r)}});
 for(let z=-15;z<=15;z+=6){const r=new THREE.Mesh(new THREE.PlaneGeometry(2.2,7.5),sunM);r.rotation.x=-Math.PI/2;r.rotation.z=.55;r.position.set(-9.5,.02,z+1.5);r.userData.base=1;add(r)}
 // pancarta negra colgada del balcón
 {const bt=cvTex(512,128,(x,w,h)=>{x.fillStyle='#14161c';x.fillRect(0,0,w,h);x.strokeStyle='#e9e9e9';x.lineWidth=4;x.strokeRect(10,10,w-20,h-20);x.fillStyle='#f4f4f4';x.font='italic 900 78px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('¡A VOLAR!',w/2,h/2+4)});
  const bn=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5),new THREE.MeshLambertMaterial({map:bt,side:THREE.DoubleSide}));bn.position.set(-14.05,5.75,-3);bn.rotation.y=Math.PI/2;add(bn)}
 // carrito azul con balones y unos balones sueltos en el piso
 {const bm=cvTex(64,32,(x,w,h)=>{['#ffd23f','#2f6fd6','#ffffff','#2f6fd6','#ffd23f','#ffffff'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,i*h/6,w,h/6+1)})}),ballM=new THREE.MeshLambertMaterial({map:bm}),bg=new THREE.SphereGeometry(.21,12,9),g=new THREE.Group();
  const bl=L(0x2f6fd6),cart=new THREE.Mesh(new THREE.BoxGeometry(1.4,.6,.9),bl);cart.position.y=.95;g.add(cart);[[-.6,-.35],[.6,-.35],[-.6,.35],[.6,.35]].forEach(([x,z])=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.05,.7,.05),steel);l.position.set(x,.35,z);g.add(l)});
  for(let i=0;i<6;i++){const b=new THREE.Mesh(bg,ballM);b.position.set(-.45+(i%3)*.45,1.35+(i>2?.3:0),(i>2?0:(i%2?.18:-.18)));b.rotation.set(i,i*2,0);g.add(b)}
  g.position.set(-10.5,0,7.5);add(g);[[-9.2,6.2],[-8.6,8.4],[-11.4,9.6],[10.8,-8.2],[11.6,-7.4]].forEach(([x,z],i)=>{const b=new THREE.Mesh(bg,ballM);b.position.set(x,.21,z);b.rotation.set(i*1.3,i,0);add(b)})}
 // letrero verde de salida sobre las puertas del fondo
 {const ex=cvTex(64,32,(x,w,h)=>{x.fillStyle='#1fa35a';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 16px sans-serif';x.textAlign='center';x.fillText('SALIDA',w/2,h/2+6)});const em=new THREE.MeshBasicMaterial({map:ex});
  [-1,1].forEach(s=>[-11.5,11.5].forEach(x=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(.8,.4),em);o.position.set(x,2.95,s*21.6);o.rotation.y=s>0?Math.PI:0;add(o,true)}))}
 // franjas oscuras en los postes acolchados
 COL.posts.forEach(p=>{[.35,.8,1.25].forEach(y=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(.205,.205,.12,12),L(0x8a1218));r.position.y=y-.8;p.add(r)})})}
// las paredes del fondo se alejan en canchas más grandes (z = 24+(CS-1)*26): todo el coliseo se estira a lo largo
// para que escenario, zócalo, balcón, ventanas y techo lleguen justo a la pared (antes quedaban flotando por dentro)
const COLG=new THREE.Group();scene.add(COLG);PROPS.coliseo.forEach(o=>{if(o.parent===scene)COLG.add(o)});
{const _aa=applyArena;applyArena=function(){_aa();const col=GAME!=='playa'&&ARN[arenaKey(GAME)]==='coliseo';{const bx=new THREE.Box3(),ps=new THREE.Vector3();AR_W.forEach(o=>o.updateMatrixWorld(true));COLG.parent.updateMatrixWorld(true);COLG.parent.getWorldScale(ps);const side=Math.abs(bx.setFromObject(AR_W[2]).max.x),end=Math.abs(bx.setFromObject(AR_W[0]).max.z);COLG.scale.set(side/(15.95*ps.x),1,end/(21.95*ps.z))}if(col){AR_BAN.forEach(o=>o.visible=false);AR_DOTS.forEach(o=>o.visible=false)}
  COL.W.forEach(o=>o.visible=col);DECO.beams.forEach(c=>c.visible=false);
  if(col){floorM.material.map=HONEY;floorM.material.color.set(0xf2c58c);floorM.material.needsUpdate=true;courtM.material.map=HONEY;courtM.material.color.set(0xf2c58c);courtM.material.needsUpdate=true;lineM.color.set(0xffffff);
    AR_W.forEach(o=>{o.material.map=PANEL;o.material.color.set(0xffffff);if(o.material.emissive)o.material.emissive.set(0x4a2a10);o.material.needsUpdate=true});
    [AR_STANDS,AR_ADS,AR_BAN,AR_DOTS].forEach(l=>l.forEach(o=>o.visible=false));crowdOn=false}
  else{AR_W.forEach(o=>{if(o.material.emissive)o.material.emissive.set(0);if(o.material.map){o.material.map=null;o.material.needsUpdate=true}});[courtM,floorM].forEach(m=>{if(m.material.map===HONEY){m.material.map=null;m.material.needsUpdate=true}})}}}

// ---- anti-parpadeo: todo lo que va pegado al piso (líneas, franjas, calles, cebras, sombras, marcadores) se dibuja con un
// pequeño desplazamiento de profundidad según su altura, así no pelea con el piso ni entre sí al mover la cámara ----
function antiZ(){const bb=new THREE.Box3();scene.updateMatrixWorld(true);
  scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o===floorM||o.userData.base||!o.geometry)return;const mt=o.material;if(!mt||Array.isArray(mt)||mt.side===THREE.BackSide)return;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    if(bb.max.y-bb.min.y>.03||bb.max.y>.1||bb.max.y<-.12)return;const u=2+Math.round((bb.max.y+.12)*250);
    if(mt.polygonOffset&&mt.polygonOffsetUnits<=-u)return;mt.polygonOffset=true;mt.polygonOffsetFactor=-1;mt.polygonOffsetUnits=-u;mt.needsUpdate=true})}
{const _aa=applyArena;applyArena=function(){_aa();try{antiZ()}catch(e){}}}
setInterval(()=>{if(mode!=='menu')try{antiZ()}catch(e){}},4000);
