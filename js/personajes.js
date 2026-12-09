// ================= PERSONAJES (estilo chibi) =================
const SKIN=['#ffe6d2','#f8cba6','#e2a77a','#b97a4e','#7a4a2c'];
const HSTY=['Corto','Pinchos','Cola','Esponjado','Largo','Coletas','Moño','Lobo','Rastas','Lados rapados','Mohicano','Raya al lado','Calvo','Cresta alta'],ESTY=['Redondos','Brillantes','Serios','Puntitos'],ASTY=['Nada','Lazo','Gorra','Audífonos','Orejitas','Corbatín'];
// sombreado tipo caricatura (3 tonos) y contorno negro
const TG=(()=>{const t=new THREE.DataTexture(new Uint8Array([100,100,100,145,145,145,180,180,180]),3,1,THREE.RGBFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
const tmat=c=>new THREE.MeshToonMaterial({color:c,gradientMap:TG});
const OLM=new THREE.MeshBasicMaterial({color:0x241a30,side:THREE.BackSide});
const FW=256,FH=212;
function makeP(team,jersey,def){
  const g=new THREE.Group();
  const sm=tmat(SKIN[def.skin]),jm=tmat(jersey),hm=tmat(def.hair),am=tmat(def.accC),dk=tmat(0x2b2b3a),wh=tmat(0xf4f4f4);
  const add=(geo,m,x,y,z,ol,par,sc,rot)=>{const me=new THREE.Mesh(geo,m);me.position.set(x,y,z);if(sc)me.scale.set(sc[0],sc[1],sc[2]);if(rot)me.rotation.set(rot[0],rot[1],rot[2]);me.castShadow=true;(par||g).add(me);
    if(ol){const o=new THREE.Mesh(geo,OLM);o.scale.setScalar(1+.028/ol);me.add(o)}return me};
  const S=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b);
  // cuerpo pequeño
  [-1,1].forEach(k=>{add(S(.1,12,8),wh,k*.11,.06,.03,.1,0,[1,.6,1.35]);add(new THREE.CylinderGeometry(.07,.065,.22,10),sm,k*.11,.19,0,.07)});
  add(new THREE.CylinderGeometry(.2,.23,.14,16),dk,0,.33,0,.2);
  const body=add(S(.25,18,14),jm,0,.56,0,.25,0,[1,1.05,.82]);
  // cabeza grande con cara dibujada
  const head=add(S(.5,28,20),sm,0,1.18,0,.5,0,[1.04,.94,1]);
  const faceC=document.createElement('canvas');faceC.width=FW;faceC.height=FH;const faceT=new THREE.CanvasTexture(faceC);
  const face=new THREE.Mesh(new THREE.SphereGeometry(.503,24,16,Math.PI/2-.75,1.5,Math.PI/2-.62,1.24),new THREE.MeshBasicMaterial({map:faceT,transparent:true,depthWrite:false}));head.add(face);
  const hl=add(S(.1,12,10),sm,-.42,.72,.08,.1),hh=add(S(.1,12,10),sm,.42,.72,.08,.1);
  // peinados
  const hg=HSTY.map(()=>{const q=new THREE.Group();g.add(q);return q});
  const capG=new THREE.SphereGeometry(.535,26,16,0,Math.PI*2,0,Math.PI*.56),bangG=S(.14,12,8),lockG=S(.12,10,8);
  hg.forEach((q,i)=>{if(i<=8||i===11||i===13)add(capG,hm,0,1.18,0,.53,q,0,[i===8||i===11?-.6:-.9,0,0]);
    if(i<=7)[-.27,-.09,.09,.27].forEach(x=>add(bangG,hm,x,1.45-.06*Math.abs(x)*3-(i===7?.05:0),Math.sqrt(Math.max(.02,.25-x*x-.07))+.03,.14,q,[1,i===7?1.6:1.3,.55],[0,0,x*.9]));
    if(i===4||i===5)[-1,1].forEach(k=>add(lockG,hm,k*.47,i===4||i===5?1.0:1.08,.12,.12,q,[1,i===4||i===5?2.4:1.6,.9],[0,0,k*.12]))});
  {const q=hg[1],cg=new THREE.ConeGeometry(.12,.34,10);[[0,1.72,-.05,-.3,0],[-.25,1.64,-.1,-.3,.55],[.25,1.64,-.1,-.3,-.55],[0,1.58,-.4,-1.1,0],[-.38,1.42,-.2,-.4,1.1],[.38,1.42,-.2,-.4,-1.1]].forEach(([x,y,z,rx,rz])=>add(cg,hm,x,y,z,.12,q,0,[rx,0,rz]))}
  add(S(.16),hm,0,1.32,-.55,.16,hg[2]);add(S(.15),hm,0,1.02,-.62,.15,hg[2],[1,2,1]);
  add(S(.6,22,16),hm,0,1.36,-.1,.6,hg[3],[1.05,.88,.95]);
  add(S(.5,20,14),hm,0,.98,-.27,.5,hg[4],[1.05,1.25,.55]);
  [-1,1].forEach(k=>{add(S(.17),hm,k*.6,1.08,-.12,.17,hg[5],[1,1.9,1],[0,0,k*.25]);add(S(.07,8,6),am,k*.53,1.32,-.1,.07,hg[5])});
  add(S(.2),hm,0,1.74,-.14,.2,hg[6]);
  {const cd=new THREE.ConeGeometry(.12,.34,8);// lobo: capas desordenadas que caen
   for(let a=70;a<=290;a+=30){const r=a*Math.PI/180;add(cd,hm,Math.sin(r)*.5,.98+Math.abs(Math.cos(r))*.04,Math.cos(r)*.47,.12,hg[7],0,[Math.PI+Math.cos(r)*.35,0,-Math.sin(r)*.35])}}
  {const dg=new THREE.CylinderGeometry(.05,.045,1,8),tg=S(.05,8,6);// rastas
   for(let a=50,n=0;a<=310;a+=14,n++){const r=a*Math.PI/180,len=n%2?.52:.42,q=new THREE.Group();q.position.set(Math.sin(r)*.5,1.18,Math.cos(r)*.48);q.rotation.set(Math.cos(r)*.28,0,-Math.sin(r)*.28);hg[8].add(q);
     add(dg,hm,0,-len/2,0,.25,q,[1,len,1]);add(tg,hm,0,-len,0,.05,q)}
   add(S(.09,8,6),am,0,1.6,-.38,.09,hg[8])}
  add(new THREE.SphereGeometry(.54,24,10,0,Math.PI*2,0,Math.PI*.32),hm,0,1.18,0,.53,hg[9],0,[-.2,0,0]);add(S(.22),hm,0,1.6,.22,.22,hg[9],[1.4,.8,1.05]);
  {const cm=new THREE.ConeGeometry(.12,.4,8);for(let a=-110;a<=50;a+=26){const r=a*Math.PI/180;add(cm,hm,0,1.18+Math.cos(r)*.5,Math.sin(r)*.5,.12,hg[10],0,[r,0,0])}
   add(new THREE.TorusGeometry(.5,.09,8,24,Math.PI*.9),hm,0,1.18,0,.09,hg[10],[1,.94,1],[0,Math.PI/2,0])}
  add(S(.3),hm,.12,1.5,.27,.3,hg[11],[1.3,.55,.75],[.2,0,-.3]);
  {const q=hg[13];// cresta alta hacia arriba y adelante
   [[-.2,1.62,.2,.25],[0,1.72,.24,.05],[.2,1.64,.18,-.2],[-.1,1.7,0,.1],[.12,1.68,-.05,-.12]].forEach(([x,y,z,rz])=>add(S(.2),hm,x,y,z,.2,q,[1,1.9,.95],[.6,0,rz]));
   const cc=new THREE.ConeGeometry(.1,.38,8);[[-.12,1.98,.36,.9,.3],[.1,2.0,.34,.95,-.35],[0,2.02,.2,.5,0]].forEach(([x,y,z,rx,rz])=>add(cc,hm,x,y,z,.1,q,0,[rx,0,rz]))}
  // accesorios (color propio)
  const ag=ASTY.map(()=>{const q=new THREE.Group();g.add(q);return q});
  {const q=new THREE.Group();q.position.set(.33,1.6,.16);q.rotation.z=-.45;ag[1].add(q);[-1,1].forEach(k=>add(S(.1,10,8),am,k*.11,0,0,.1,q,[1.25,.85,.5]));add(S(.05,8,6),am,0,0,.02,.05,q)}
  add(new THREE.SphereGeometry(.565,24,12,0,Math.PI*2,0,Math.PI*.42),am,0,1.2,0,.56,ag[2],0,[-.15,0,0]);add(new THREE.CylinderGeometry(.27,.27,.035,20),am,0,1.44,.44,.27,ag[2],[1,1,.75],[.2,0,0]);
  add(new THREE.TorusGeometry(.565,.035,8,26,Math.PI),am,0,1.16,0,0,ag[3]);[-1,1].forEach(k=>add(new THREE.CylinderGeometry(.14,.14,.1,16),am,k*.55,1.12,0,.14,ag[3],0,[0,0,Math.PI/2]));
  [-1,1].forEach(k=>add(new THREE.ConeGeometry(.14,.28,10),hm,k*.3,1.66,0,.14,ag[4],0,[0,0,-k*.35]));
  {const q=new THREE.Group();q.position.set(0,.8,.21);ag[5].add(q);[-1,1].forEach(k=>add(S(.08,10,8),am,k*.09,0,0,.08,q,[1.3,.8,.5]));add(S(.04,8,6),am,0,0,.02,.04,q)}
  // número en la espalda y nombre
  const numC=document.createElement('canvas');numC.width=numC.height=64;const numT=new THREE.CanvasTexture(numC);
  const np=new THREE.Mesh(new THREE.PlaneGeometry(.24,.24),new THREE.MeshBasicMaterial({map:numT,transparent:true}));np.position.set(0,.58,-.215);np.rotation.y=Math.PI;g.add(np);
  const tagC=document.createElement('canvas');tagC.width=256;tagC.height=64;const tagT=new THREE.CanvasTexture(tagC);
  const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tagT,transparent:true,depthTest:false}));tag.scale.set(1.5,.375,1);tag.position.set(0,2.8,0);tag.visible=false;g.add(tag);
  g.rotation.order='YXZ';scene.add(g);
  const p={team,g,hl,hr:hh,body,head,hg,ag,hm,sm,am,def,look:def,faceC,faceT,fk:'',blinkAt:rnd(1,4),numC,numT,tagC,tagT,tag,pos:V(),base:V(),y:0,vy:0,tgt:null,react:0,jumpAt:0,face:team?0:Math.PI,hitT:0,dashT:0,recT:0,dashCd:0,dashV:V(),pose:'idle',lastPose:'idle',diveOK:true};
  setLook(p,def);return p;
}
function setLook(p,L){p.look=L;p.hm.color.set(L.hair);p.sm.color.set(SKIN[L.skin]||SKIN[1]);p.am.color.set(L.accC);
  p.hg.forEach((q,i)=>q.visible=i===(L.style||0));p.ag.forEach((q,i)=>q.visible=i===(L.acc||0));p.fk=''}
// ---- cara: ojos grandes, cachetes y expresiones ----
function drawFace(p,ex){const c=p.faceC.getContext('2d'),L=p.look,W=FW,H=FH,ol='#241a30';c.clearRect(0,0,W,H);c.lineCap=c.lineJoin='round';
  c.fillStyle='rgba(255,120,150,.42)';[.16,.84].forEach(x=>{c.beginPath();c.ellipse(W*x,H*.75,24,13,0,0,7);c.fill()});
  const es=L.eye||0,ic=L.eyeC||'#6b5cff';
  [.29,.71].forEach((x,k)=>{const cx=W*x,cy=H*.57,rx=es===3?13:40,ry=es===3?17:46;c.strokeStyle=ol;c.lineWidth=7;
    if(ex==='b'){c.beginPath();c.arc(cx,cy-6,26,.2*Math.PI,.8*Math.PI);c.stroke();return}
    if(ex==='h'){c.beginPath();c.arc(cx,cy+14,26,1.15*Math.PI,1.85*Math.PI);c.stroke();return}
    if(ex==='s'){const d=k?-1:1;c.beginPath();c.moveTo(cx-18*d,cy-20);c.lineTo(cx+16*d,cy);c.lineTo(cx-18*d,cy+20);c.stroke();return}
    if(es===3){c.fillStyle=ol;c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(cx-4,cy-6,5,0,7);c.fill()}
    else{c.fillStyle='#fff';c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,7);c.fill();
      const ir=es===1?19:17,iy=cy+4;c.fillStyle=ic;c.beginPath();c.arc(cx,iy,ir,0,7);c.fill();
      c.strokeStyle=ol;c.lineWidth=5;c.beginPath();c.arc(cx,iy,ir,-Math.PI/2+.28,Math.PI*1.5-.28);c.stroke();
      if(es===1){c.fillStyle='#fff';c.beginPath();c.arc(cx-6,iy-6,4.5,0,7);c.fill()}
      if(es===2){c.fillStyle=SKIN[L.skin]||SKIN[1];c.beginPath();c.rect(cx-rx-4,cy-ry-4,rx*2+8,ry*.85);c.fill()}
      c.strokeStyle=ol;c.lineWidth=7;c.beginPath();if(es===2){c.moveTo(cx-rx,cy-ry*.15);c.lineTo(cx+rx,cy-ry*.15)}else c.ellipse(cx,cy,rx,ry,0,0,7);c.stroke();
      if(es===2){c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,Math.PI);c.stroke()}}
    if(ex==='f'){const d=k?-1:1;c.lineWidth=6;c.beginPath();c.moveTo(cx-24*d,cy-ry-12);c.lineTo(cx+20*d,cy-ry+2);c.stroke()}});
  const mx=W/2,my=H*.83;c.strokeStyle=ol;c.lineWidth=5;c.beginPath();
  if(ex==='h'){c.fillStyle='#8a2c40';c.moveTo(mx-15,my-5);c.quadraticCurveTo(mx,my+22,mx+15,my-5);c.closePath();c.fill();c.stroke();c.fillStyle='#ff8fa3';c.beginPath();c.arc(mx,my+6,5,0,7);c.fill()}
  else if(ex==='s'){c.moveTo(mx-14,my+4);c.quadraticCurveTo(mx-7,my-4,mx,my+3);c.quadraticCurveTo(mx+7,my-4,mx+14,my+4);c.stroke()}
  else if(ex==='f'){c.moveTo(mx-9,my);c.lineTo(mx+9,my);c.stroke()}
  else{c.moveTo(mx-9,my-2);c.quadraticCurveTo(mx,my+7,mx+9,my-2);c.stroke()}
  p.faceT.needsUpdate=true}
let ptW=-1,ptUntil=0,scP=[0,0];
function updFaces(){const now=performance.now()/1000,S=mode==='guest'?gS.st:st,sc=mode==='guest'?gS.sc:score;
  if(S!=='menu'){if(sc[0]>scP[0]){ptW=0;ptUntil=now+1.6}else if(sc[1]>scP[1]){ptW=1;ptUntil=now+1.6}}scP=[sc[0],sc[1]];
  ALL.forEach(p=>{if(!p.g.visible)return;let ex='n';
    if(now<ptUntil&&S!=='menu')ex=p.team===ptW?'h':'s';else if(p.hitT>0||p.g.position.y>.35||p.dashT>0)ex='f';
    if(now>p.blinkAt){if(now>p.blinkAt+.13)p.blinkAt=now+rnd(2,5);else if(ex==='n'||ex==='f')ex='b'}
    if(ex!==p.fk){p.fk=ex;drawFace(p,ex)}})}
const T=[[],[]];
const PRE=[[{hair:'#6b3b1f',style:0,skin:1,eye:0,eyeC:'#3f7be0',acc:0,accC:'#e0413a'},{hair:'#1b1b1b',style:4,skin:2,eye:1,eyeC:'#8b5cf6',acc:1,accC:'#ff7ab6'},{hair:'#f2c94c',style:9,skin:0,eye:2,eyeC:'#3fbf7f',acc:3,accC:'#2b2b3a'}],
 [{hair:'#3fbf7f',style:5,skin:0,eye:1,eyeC:'#e0413a',acc:0,accC:'#ffffff'},{hair:'#8b5cf6',style:2,skin:3,eye:0,eyeC:'#f2a33c',acc:5,accC:'#e0413a'},{hair:'#2b2b2b',style:8,skin:3,eye:3,eyeC:'#1b1b1b',acc:4,accC:'#ffffff'}]];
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
for(let i=0;i<3;i++)for(let t=0;t<2;t++){const p=makeP(t,t?0xff8a7a:0x8fd3f5,PRE[t][i]);p.slot=i;p.num0=[[3,10,6],[8,11,2]][t][i];T[t].push(p)}
const TA=[[...T[0]],[...T[1]]];
// ---- apariencia ----
let CUS={name:'Jugador',jersey:'#8fd3f5',hair:'#6b3b1f',style:0,num:7,skin:1,eye:0,eyeC:'#3f7be0',acc:0,accC:'#e0413a'};try{Object.assign(CUS,JSON.parse(localStorage.getItem('v3d_cus')||'{}'))}catch(e){}
const EYEC=['#3f7be0','#8b5cf6','#3fbf7f','#e0413a','#f2a33c','#6b3b1f','#1b1b1b','#ff7ab6'],ACCC=['#e0413a','#ff7ab6','#ffd23f','#3a6df0','#3fbf7f','#ffffff','#2b2b3a','#c77dff'];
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
    drawNum(p,c?c.num:p.num0,lum(j)>.62);setLook(p,c?Object.assign({},p.def,c):p.def);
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
