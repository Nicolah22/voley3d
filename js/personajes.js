// ================= PERSONAJES (estilo chibi) =================
const SKIN=['#ffe6d2','#f8cba6','#e2a77a','#b97a4e','#7a4a2c'];
const HSTY=['Corto','Pinchos','Cola','Esponjado','Largo','Coletas','Moño','Lobo','Rastas','Lados rapados','Mohicano','Raya al lado','Calvo','Cresta alta','Trenzas','Bob','Chongos','Melena','Rapado','Súper puntas','Coleta alta','Flequillo recto','Ondas','Media cola','Trenza larga','Tupé','Mullet','Pompones','Coleta baja','Ondas hacia atrás','Cresta rapada'],ESTY=['Redondos','Brillantes','Serios','Puntitos','Felices','Estrellas','Gato','Corazones','Rasgados','Dormilones'],ASTY=['Nada','Lazo','Gorra','Audífonos','Orejitas','Corbatín','Gafas de sol','Lentes','Diadema','Sombrero','Corona','Gorro de lana','Cinta deportiva','Cuernitos','Halo','Flor','Antenitas','Gorro de fiesta','Visera','Bufanda','Muñequeras','Capa','Gorro de osito','Venda en los ojos','Banda ninja','Parche','Máscara de zorro','Gafas en la frente','Bandana','Gorro de pescador','Boina','Pinza de pelo','Gafas redondas','Tapabocas','Collar','Mochila','Alitas','Implante de espalda','Monóculo','Máscara dorada','Rueda dorada'];
const BSTY=['Sin barba','Barba completa','Bigote','Chivo','Barba de 3 días','Patillas largas'];
const ACC_FACE=[6,7,23,25,32,33,38,39],ACC_BODY=[5,19,20,21,34,35,36],ACC_GONE=[37],ACC_HEAD=ASTY.map((_,i)=>i).filter(i=>i&&!ACC_FACE.includes(i)&&!ACC_BODY.includes(i));
// un accesorio guardado en el espacio equivocado (versiones viejas) se pasa a su espacio
function normAcc(L){if(ACC_GONE.includes(L.acc))L.acc=0;if(ACC_GONE.includes(L.accB))L.accB=0;if(ACC_GONE.includes(L.accF))L.accF=0;const a=L.acc||0;if(ACC_FACE.includes(a)){if(!L.accF){L.accF=a;L.accFC=L.accFC||L.accC}L.acc=0}else if(ACC_BODY.includes(a)){if(!L.accB){L.accB=a;L.accBC=L.accBC||L.accC}L.acc=0}return L}
const JPAT=['Lisa','Rayas','Franjas','Mitad','Banda','Degradado','Puntos','Cuadros','Zigzag','Estrellas','Llamas'],FSTY=['Tenis','Botas','Medias largas','Sandalias'],CEL=['Saltitos','Brazos arriba','Voltereta','Baile','Fuerza','Giro','No me ves','67','A dormir','Carcajada','Corona','Trono','Jackpot','Baile urbano','Expansión oscura','Detener el tiempo','El chasquido','Bastón'];
const TOPS=['Camiseta','Sin mangas','Manga larga','Buzo con capucha','Chaqueta reflectiva'],BOTS=['Short','Pantalón','Falda','Bermuda','Licra','Short con franja'],KNEE=['Sin rodilleras','Rodilleras','Rodilleras largas'],SOCK=['Medias cortas','Medias largas','Medias con franja'];
const LDEF={accF:0,accB:0,accFC:'#1b1b1b',accBC:'#e0413a',beard:0,top:0,bot:0,pat:0,patC:'#ffffff',shC:'#2b2b3a',shoeC:'#f4f4f4',shoe:0,cel:0,knee:0,kneeC:'#1b1b1b',sock:0,sockC:'#f4f4f4'};
// sombreado tipo caricatura (3 tonos) y contorno negro
const TG=(()=>{const t=new THREE.DataTexture(new Uint8Array([100,100,100,145,145,145,180,180,180]),3,1,THREE.RGBFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t})();
const tmat=c=>new THREE.MeshToonMaterial({color:c,gradientMap:TG});
const OLM=new THREE.MeshBasicMaterial({color:0x241a30,side:THREE.BackSide});
const FW=256,FH=212;
// torso más cuadrado-ovalado (como un buzo), no una bola: esfera deformada a "superelipsoide" (lados más planos,
// bordes redondeados), un poco más ancha en los hombros que en la cintura
const TORSO=(()=>{const g=new THREE.SphereGeometry(.25,36,28),P=g.attributes.position,v=new THREE.Vector3(),C=(a,e)=>Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),e),Sn=(a,e)=>Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),e);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();const et=Math.asin(Math.max(-1,Math.min(1,v.y))),om=Math.atan2(v.z,v.x),e1=.62,e2=.5;// superelipsoide paramétrico: lados planos, bordes redondeados y sin ondas
    const y=Sn(et,e1),sh=1+.09*y;P.setXYZ(i,C(et,e1)*C(om,e2)*.25*sh,y*.25,C(et,e1)*Sn(om,e2)*.25)}
  g.computeVertexNormals();return g})();
function makeP(team,jersey,def){def=Object.assign({},LDEF,def);
  const g=new THREE.Group();g.userData.isP=1;
  const jC=document.createElement('canvas');jC.width=128;jC.height=64;const jT=new THREE.CanvasTexture(jC);
  const sm=tmat(SKIN[def.skin]),jm=tmat(0xffffff),hm=tmat(def.hair),am=tmat(def.accC),amF=tmat(def.accFC||'#1b1b1b'),amB=tmat(def.accBC||def.accC),dk=tmat(def.shC),wh=tmat(def.shoeC),ink=tmat(0x1a1a2a);jm.map=jT;
  const add=(geo,m,x,y,z,ol,par,sc,rot)=>{const me=new THREE.Mesh(geo,m);me.position.set(x,y,z);if(sc)me.scale.set(sc[0],sc[1],sc[2]);if(rot)me.rotation.set(rot[0],rot[1],rot[2]);me.castShadow=true;(par||g).add(me);
    if(ol){const o=new THREE.Mesh(geo,OLM);o.scale.setScalar(1+.028/ol);me.add(o)}return me};
  const S=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b);
  // cuerpo pequeño
  const legs=[-1,1].map(k=>add(new THREE.CylinderGeometry(.07,.065,.22,10),sm,k*.11,.19,0,.07));
  // calzado: tenis, botas, medias largas, sandalias
  const fg=FSTY.map(()=>{const q=new THREE.Group();g.add(q);return q});
  [-1,1].forEach(k=>{const x=k*.11,sh=S(.1,12,8);
    add(sh,wh,x,.06,.03,.1,fg[0],[1,.6,1.35]);
    add(sh,wh,x,.06,.03,.1,fg[1],[1.05,.65,1.4]);add(new THREE.CylinderGeometry(.085,.09,.17,10),wh,x,.15,0,.085,fg[1]);
    add(sh,tmat(0xf4f4f4),x,.06,.03,.1,fg[2],[1,.6,1.35]);add(new THREE.CylinderGeometry(.076,.072,.2,10),wh,x,.2,0,.076,fg[2]);
    add(new THREE.CylinderGeometry(.09,.09,.025,12),wh,x,.015,.03,.09,fg[3],[1,1,1.45]);add(S(.075,10,8),sm,x,.06,.04,.075,fg[3],[1,.6,1.3]);add(new THREE.BoxGeometry(.03,.03,.12),wh,x,.07,.08,0,fg[3])});
  const shorts=add(new THREE.CylinderGeometry(.165,.23,.14,24),dk,0,.33,0,.2),skirt=add(new THREE.CylinderGeometry(.165,.33,.24,24),dk,0,.29,0,.2),berm=add(new THREE.CylinderGeometry(.165,.25,.25,24),dk,0,.28,0,.21);
  const body=add(TORSO,jm,0,.58,0,.25,0,[1.0,1.14,.8]);
  // cabeza grande con cara dibujada
  const head=add(S(.5,28,20),sm,0,1.18,0,.5,0,[1.05,.95,.97]);
  const faceC=document.createElement('canvas');faceC.width=FW;faceC.height=FH;const faceT=new THREE.CanvasTexture(faceC);
  const face=new THREE.Mesh(new THREE.SphereGeometry(.503,24,16,Math.PI/2-.75,1.5,Math.PI/2-.62,1.24),new THREE.MeshBasicMaterial({map:faceT,transparent:true,depthWrite:false}));head.add(face);
  const hl=add(S(.1,12,10),sm,-.42,.72,.08,.1),hh=add(S(.1,12,10),sm,.42,.72,.08,.1);
  // brazos: van del hombro a la mano (se orientan cada cuadro)
  const armG=new THREE.CylinderGeometry(.055,.05,1,8),armO=new THREE.CylinderGeometry(.077,.072,1.02,8),arms=[-1,1].map(k=>{const a=new THREE.Mesh(armG,sm);a.castShadow=true;a.add(new THREE.Mesh(armO,OLM));g.add(a);a.userData.sl=add(S(.095,12,8),jm,k*.21,.74,0,.095,0,[1,.85,1]);const rs=new THREE.Mesh(new THREE.CylinderGeometry(.064,.064,.08,8,1,true),new THREE.MeshBasicMaterial({color:0xf4fbff}));rs.position.y=.12;a.add(rs);a.userData.rs=rs;return a});
  const jack=new THREE.Group();g.add(jack);{const wm=new THREE.MeshBasicMaterial({color:0xf4fbff});add(new THREE.SphereGeometry(.275,18,14,Math.PI/2+.32,Math.PI*2-.64),jm,0,.58,0,.27,jack,[1.13,1.22,.95]);
   add(new THREE.TorusGeometry(.17,.05,8,18,Math.PI*1.4),jm,0,.79,-.02,0,jack,[1,1,1],[Math.PI/2,0,Math.PI*.8]);[-1,1].forEach(k=>{add(new THREE.BoxGeometry(.09,.035,.02),wm,k*.12,.58,.215,0,jack,0,[0,k*.35,0]);add(new THREE.BoxGeometry(.03,.2,.02),wm,k*.07,.5,.225,0,jack,0,[0,k*.3,0])})}
  const hood=new THREE.Group();g.add(hood);add(new THREE.SphereGeometry(.27,16,10,0,Math.PI*2,0,Math.PI*.55),jm,0,.86,-.17,.27,hood,[1.15,.8,.9],[-1.25,0,0]);add(new THREE.BoxGeometry(.24,.11,.04),jm,0,.47,.2,.06,hood);
  // peinados
  const hg=HSTY.map(()=>{const q=new THREE.Group();g.add(q);return q});
  const lockG=S(.12,10,8);// los peinados se arman solo cuando se usan (ver setLook)
  // accesorios (color propio)
  const ag=ASTY.map(()=>{const q=new THREE.Group();g.add(q);return q});
  {const q=new THREE.Group();q.position.set(.33,1.6,.16);q.rotation.z=-.45;ag[1].add(q);[-1,1].forEach(k=>add(S(.1,10,8),am,k*.11,0,0,.1,q,[1.25,.85,.5]));add(S(.05,8,6),am,0,0,.02,.05,q)}
  add(new THREE.SphereGeometry(.565,24,12,0,Math.PI*2,0,Math.PI*.42),am,0,1.2,0,.56,ag[2],0,[-.15,0,0]);add(new THREE.CylinderGeometry(.27,.27,.035,20),am,0,1.44,.44,.27,ag[2],[1,1,.75],[.2,0,0]);
  add(new THREE.TorusGeometry(.565,.035,8,26,Math.PI),am,0,1.16,0,0,ag[3]);[-1,1].forEach(k=>add(new THREE.CylinderGeometry(.14,.14,.1,16),am,k*.55,1.12,0,.14,ag[3],0,[0,0,Math.PI/2]));
  [-1,1].forEach(k=>add(new THREE.ConeGeometry(.14,.28,10),hm,k*.3,1.66,0,.14,ag[4],0,[0,0,-k*.35]));
  {const q=new THREE.Group();q.position.set(0,.8,.21);ag[5].add(q);[-1,1].forEach(k=>add(S(.08,10,8),am,k*.09,0,0,.08,q,[1.3,.8,.5]));add(S(.04,8,6),am,0,0,.02,.04,q)}
  {const q=ag[6],lg=new THREE.CylinderGeometry(.11,.11,.03,20);[-1,1].forEach(k=>add(lg,ink,k*.16,1.14,.52,.11,q,[1,1,.82],[Math.PI/2,0,0]));add(new THREE.BoxGeometry(.1,.025,.025),ink,0,1.17,.53,0,q)}
  {const q=ag[7],rg=new THREE.TorusGeometry(.105,.018,6,22);[-1,1].forEach(k=>add(rg,am,k*.16,1.13,.53,0,q));add(new THREE.BoxGeometry(.1,.022,.022),am,0,1.15,.54,0,q)}
  add(new THREE.TorusGeometry(.55,.04,6,28,Math.PI),am,0,1.18,0,0,ag[8],[1.02,.96,1],[.45,0,0]);
  add(new THREE.CylinderGeometry(.9,.9,.03,32),am,0,1.62,0,.9,ag[9],0,[-.08,0,0]);add(new THREE.CylinderGeometry(.42,.5,.32,24),am,0,1.78,-.02,.45,ag[9],0,[-.08,0,0]);add(new THREE.CylinderGeometry(.505,.505,.07,24),tmat(0xffffff),0,1.67,-.01,0,ag[9],0,[-.08,0,0]);
  // más accesorios
  {const q=ag[10];add(new THREE.CylinderGeometry(.3,.27,.16,14,1,true),am,0,1.76,-.02,0,q);[0,1,2,3,4].forEach(i=>{const a=i/5*Math.PI*2;add(new THREE.ConeGeometry(.06,.16,6),am,Math.sin(a)*.28,1.9,Math.cos(a)*.28-.02,0,q);add(S(.035,8,6),tmat(0xe0413a),Math.sin(a)*.3,1.76,Math.cos(a)*.3-.02,0,q)})}
  {const q=ag[11];add(new THREE.SphereGeometry(.56,24,12,0,Math.PI*2,0,Math.PI*.45),am,0,1.2,0,.56,q,0,[-.12,0,0]);add(new THREE.TorusGeometry(.5,.07,8,28),am,0,1.36,.03,.07,q,0,[Math.PI/2-.12,0,0]);add(S(.12,10,8),tmat(0xffffff),0,1.8,-.08,.12,q)}
  add(new THREE.TorusGeometry(.5,.05,8,28),am,0,1.42,.03,0,ag[12],0,[Math.PI/2-.18,0,0]);
  [-1,1].forEach(k=>add(new THREE.ConeGeometry(.07,.24,8),am,k*.22,1.66,.1,.07,ag[13],0,[0,0,-k*.45]));
  add(new THREE.TorusGeometry(.28,.035,8,28),tmat(0xffe58a),0,2.02,0,0,ag[14],0,[Math.PI/2,0,0]);
  {const q=new THREE.Group();q.position.set(.33,1.56,.24);q.rotation.set(-.4,.5,0);ag[15].add(q);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(S(.065,8,6),am,Math.cos(a)*.08,Math.sin(a)*.08,0,.065,q,[1,1,.45])}add(S(.05,8,6),tmat(0xffd23f),0,0,.02,.05,q)}
  [-1,1].forEach(k=>{add(new THREE.CylinderGeometry(.015,.015,.32,6),ink,k*.14,1.8,0,0,ag[16],0,[0,0,-k*.3]);add(S(.06,8,6),am,k*.19,1.95,0,.06,ag[16])});
  add(new THREE.ConeGeometry(.2,.5,16),am,.1,1.92,0,.2,ag[17],0,[0,0,-.22]);add(S(.07,8,6),tmat(0xffffff),.16,2.17,0,.07,ag[17]);
  add(new THREE.TorusGeometry(.52,.035,6,28,Math.PI*1.2),am,0,1.42,0,0,ag[18],0,[Math.PI/2-.1,0,Math.PI*-.1-Math.PI*.1]);add(new THREE.CylinderGeometry(.27,.27,.03,20),am,0,1.42,.45,.27,ag[18],[1,1,.75],[.25,0,0]);
  {const q=ag[19];add(new THREE.TorusGeometry(.2,.07,8,22),am,0,.8,0,.07,q,[1.1,1,1],[Math.PI/2,0,0]);add(new THREE.BoxGeometry(.12,.32,.06),am,.12,.62,.21,.06,q,0,[0,0,.15])}
  const wb=[hl,hh].map(hn=>{const m=new THREE.Mesh(new THREE.TorusGeometry(.085,.04,8,18),am);m.rotation.x=Math.PI/2;m.position.y=.04;hn.add(m);m.visible=false;return m});
  const capeM=tmat(def.accC);capeM.side=THREE.DoubleSide;add(new THREE.CylinderGeometry(.24,.42,.72,14,1,true,Math.PI/2,Math.PI),capeM,0,.6,-.04,0,ag[21]);
  // accesorios estilo anime / series (genéricos)
  {const q=ag[22];add(new THREE.SphereGeometry(.585,24,14,0,Math.PI*2,0,Math.PI*.6),am,0,1.18,0,.58,q,0,[-.75,0,0]);[-1,1].forEach(k=>{add(S(.14,10,8),am,k*.33,1.74,-.04,.14,q);add(S(.11,10,8),am,k*.5,.95,.08,.11,q,[1,2.2,.9],[0,0,k*.1])})}
  add(new THREE.TorusGeometry(.525,.07,8,30),am,0,1.14,.02,0,ag[23],[1,1,1.9],[Math.PI/2+.06,0,0]);
  {const q=ag[24];add(new THREE.TorusGeometry(.51,.05,8,28),am,0,1.43,.02,0,q,0,[Math.PI/2-.16,0,0]);add(new THREE.BoxGeometry(.3,.13,.035),tmat(0xb8c2cc),0,1.45,.5,.03,q,0,[-.2,0,0])}
  {const q=ag[25];add(S(.1,12,8),ink,.16,1.14,.5,0,q,[1,1.05,.3]);add(new THREE.TorusGeometry(.52,.014,6,28),ink,0,1.26,0,0,q,0,[Math.PI/2-.35,0,-.25])}
  {const q=new THREE.Group();q.position.set(.44,1.38,.12);q.rotation.set(0,1.05,-.25);ag[26].add(q);add(S(.2,14,10),tmat(0xffffff),0,0,0,.2,q,[1,1.1,.45]);
   [-1,1].forEach(k=>{add(new THREE.ConeGeometry(.07,.16,6),tmat(0xffffff),k*.12,.23,0,.07,q,0,[0,0,-k*.3]);add(new THREE.BoxGeometry(.09,.025,.02),am,k*.08,.02,.09,0,q,0,[0,0,k*.4])});add(S(.03,6,6),ink,0,-.08,.09,0,q)}
  {const q=ag[27];add(new THREE.TorusGeometry(.51,.035,6,28),am,0,1.45,.02,0,q,0,[Math.PI/2-.2,0,0]);[-1,1].forEach(k=>{add(new THREE.CylinderGeometry(.1,.1,.06,18),tmat(0x9fd8ff),k*.14,1.55,.44,.1,q,0,[Math.PI/2-.7,0,0])})}
  // barbas (color del pelo)
  const bd=BSTY.map(()=>{const q=new THREE.Group();g.add(q);return q});
  add(new THREE.SphereGeometry(.522,24,12,Math.PI*.18,Math.PI*.64,Math.PI*.6,Math.PI*.3),hm,0,1.18,0,0,bd[1],[1.04,.94,1]);
  [-1,1].forEach(k=>add(S(.07,10,8),hm,k*.055,.985,.475,.07,bd[2],[1.2,.45,.5],[0,0,k*.3]));
  add(new THREE.ConeGeometry(.07,.16,10),hm,0,.86,.42,.07,bd[3],0,[Math.PI-.35,0,0]);
  [-1,1].forEach(k=>add(lockG,hm,k*.5,1.06,.06,.12,bd[5],[.6,1.6,.8]));
  add(new THREE.SphereGeometry(.56,24,12,0,Math.PI*2,0,Math.PI*.4),am,0,1.19,-.02,.55,ag[28],0,[-.35,0,0]);add(new THREE.ConeGeometry(.1,.22,8),am,0,1.15,-.6,.1,ag[28],0,[-.6,0,0]);
  add(new THREE.SphereGeometry(.57,24,12,0,Math.PI*2,0,Math.PI*.42),am,0,1.3,0,.56,ag[29],[1,1.12,1]);add(new THREE.CylinderGeometry(.5,.72,.12,24),am,0,1.55,0,0,ag[29]);
  add(S(.5,20,12),am,.08,1.6,-.02,.5,ag[30],[1.15,.32,1.1],[0,0,-.18]);add(S(.05,8,6),am,.02,1.77,-.02,.05,ag[30]);
  {const q=new THREE.Group();q.position.set(-.34,1.56,.2);q.rotation.z=.6;ag[31].add(q);add(new THREE.BoxGeometry(.24,.06,.06),am,0,0,0,.06,q);add(S(.05,8,6),am,.13,0,0,.05,q)}
  {const q=ag[32],rg=new THREE.TorusGeometry(.12,.022,6,22);[-1,1].forEach(k=>add(rg,am,k*.17,1.13,.53,0,q));add(new THREE.TorusGeometry(.05,.016,6,12,Math.PI),am,0,1.14,.55,0,q)}
  add(S(.28,16,10),am,0,.9,.36,.28,ag[33],[1.25,.6,.5]);
  {const q=ag[34];add(new THREE.TorusGeometry(.22,.025,6,22),am,0,.86,0,0,q,[1.05,1,1],[Math.PI/2+.2,0,0]);add(new THREE.OctahedronGeometry(.07),am,0,.7,.24,.06,q)}
  {const q=ag[35];add(new THREE.BoxGeometry(.42,.48,.2),am,0,.6,-.33,.1,q);add(new THREE.BoxGeometry(.32,.2,.08),am,0,.5,-.45,.06,q);[-1,1].forEach(k=>add(new THREE.BoxGeometry(.05,.5,.05),am,k*.15,.64,-.05,0,q,0,[.2,0,0]))}
  {const q=ag[36];[-1,1].forEach(k=>{const w=new THREE.Group();w.position.set(k*.14,.72,-.24);w.rotation.set(0,k*.5,k*.35);q.add(w);add(S(.2,12,8),am,k*.18,.05,0,.06,w,[1.2,.75,.18]);add(S(.14,10,8),am,k*.3,-.14,0,.05,w,[1.1,.6,.16])})}
  {const q=ag[37],nm=new THREE.MeshBasicMaterial({color:0x3ff0ff});for(let j=0;j<6;j++){const y=.82-j*.085,w=.16-j*.012;add(new THREE.BoxGeometry(w,.06,.05),am,0,y,-.215+j*.004,.04,q);add(new THREE.BoxGeometry(w*.45,.025,.02),nm,0,y,-.245+j*.004,0,q)}
   add(new THREE.BoxGeometry(.1,.14,.05),am,0,.95,-.2,.04,q);[-1,1].forEach(k=>add(new THREE.BoxGeometry(.06,.24,.04),am,k*.12,.6,-.2,.03,q,0,[0,0,k*.35]))}
  {const q=ag[38];add(new THREE.TorusGeometry(.13,.024,6,24),am,.17,1.13,.535,0,q);add(new THREE.CircleGeometry(.12,20),new THREE.MeshBasicMaterial({color:0xcfeeff,transparent:true,opacity:.25}),.17,1.13,.53,0,q);
   for(let j=1;j<6;j++)add(S(.018,6,4),am,.28+j*.02,1.08-j*.07,.5-j*.03,0,q)}
  // rueda dorada flotando sobre la cabeza: aro con 8 rayos, centro y 8 esferas alrededor; gira despacio
  {const q=new THREE.Group();q.position.set(0,1.98,-.05);q.rotation.x=.5;ag[40].add(q);const gm=tmat(0xc8913a);
    add(new THREE.TorusGeometry(.3,.035,8,32),gm,0,0,0,0,q,0,[Math.PI/2,0,0]);add(S(.075,12,10),gm,0,0,0,.075,q);
    const spG=new THREE.CylinderGeometry(.018,.018,.42,6),bG=S(.085,12,10);
    for(let i=0;i<8;i++){const r=new THREE.Group();r.rotation.y=i/8*Math.PI*2;q.add(r);add(spG,gm,.21,0,0,0,r,0,[0,0,Math.PI/2]);add(bG,gm,.5,0,0,.085,r)}
    q.traverse(o=>{if(o.isMesh)o.onBeforeRender=()=>{q.rotation.y=performance.now()/1000*.5}})}
  {const q=ag[39],gm=tmat(0xd9a520),dg=tmat(0xa8780f),bk=tmat(0x0d0a12);add(new THREE.SphereGeometry(.54,28,18,Math.PI/2-1.2,2.4,Math.PI*.16,Math.PI*.56),gm,0,1.18,.01,.5,q,[1.04,.95,1.03]);
   add(new THREE.ConeGeometry(.17,.22,14),gm,0,.86,.36,.17,q,[1.4,1,.7],[Math.PI+.45,0,0]);
   // ojos angulosos (rectángulos inclinados), sin líneas en la boca ni en el centro
   [-1,1].forEach(k=>add(new THREE.BoxGeometry(.22,.085,.06),bk,k*.165,1.15,.535,0,q,0,[0,k*.32,k*.3]))}
  ACC_FACE.forEach(i=>ag[i].traverse(m=>{if(m.material===am)m.material=amF}));ACC_BODY.forEach(i=>ag[i].traverse(m=>{if(m.material===am)m.material=amB}));wb.forEach(m=>m.material=amB);
  // número en la espalda y nombre
  const numC=document.createElement('canvas');numC.width=numC.height=64;const numT=new THREE.CanvasTexture(numC);
  const np=new THREE.Mesh(new THREE.PlaneGeometry(.24,.24),new THREE.MeshBasicMaterial({map:numT,transparent:true}));np.position.set(0,.58,-.215);np.rotation.y=Math.PI;g.add(np);
  const tagC=document.createElement('canvas');tagC.width=256;tagC.height=64;const tagT=new THREE.CanvasTexture(tagC);
  const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tagT,transparent:true,depthTest:false}));tag.scale.set(1.5,.375,1);tag.position.set(0,2.55,0);tag.visible=false;g.add(tag);
  // cabeza más pequeña y ovalada: todo lo de la cabeza (pelo, cara, barba, accesorios de cabeza y cara) va en un pivote en el cuello
  {const hp=new THREE.Group();hp.position.y=.8;const mv=o=>{o.position.y-=.8;hp.add(o)};mv(head);hg.forEach(mv);bd.forEach(mv);ag.forEach((q,i)=>{if(!ACC_BODY.includes(i)&&!ACC_GONE.includes(i))mv(q)});
   hp.scale.set(.86,.8,.86);g.add(hp)}
  // ---- piernas articuladas (cadera y rodilla) y torso más alto: menos cabezón, con piernas que corren, se agachan y se encogen al saltar ----
  const up=new THREE.Group();up.position.y=LEGX;[...g.children].forEach(c=>{if(!legs.includes(c)&&!fg.includes(c))up.add(c)});g.add(up);legs.forEach(l=>g.remove(l));
  const lm=legs[0].material,kneeM=tmat(def.kneeC||'#1b1b1b'),sockM=tmat(def.sockC||'#f4f4f4'),LR=[],legM=[],knees=[[],[],[]],socks=[[],[],[]],sub=FSTY.map(()=>[null,null]);
  [-1,1].forEach((k,si)=>{const hip=new THREE.Group();hip.position.set(k*.11,HIPY,0);g.add(hip);const kn=new THREE.Group();kn.position.y=-THL;hip.add(kn);LR.push([hip,kn]);
    legM.push(add(new THREE.CylinderGeometry(.078,.07,THL+.02,10),lm,0,-THL/2,0,.075,hip),add(S(.07,10,8),lm,0,0,0,0,kn),add(new THREE.CylinderGeometry(.068,.06,SHL-.05,10),lm,0,-(SHL-.05)/2,0,.066,kn));
    // rodilleras: cortas y largas
    add(new THREE.CylinderGeometry(.084,.084,.1,12),kneeM,0,-.01,.008,.084,kn,[1,1,1.12]);knees[1].push(kn.children[kn.children.length-1]);
    add(new THREE.CylinderGeometry(.084,.08,.2,12),kneeM,0,-.06,.006,.084,kn,[1,1,1.1]);knees[2].push(kn.children[kn.children.length-1]);
    // medias largas y con franja
    add(new THREE.CylinderGeometry(.069,.064,.15,10),sockM,0,-SHL+.13,0,.068,kn);socks[1].push(kn.children[kn.children.length-1]);
    {const q=new THREE.Group();kn.add(q);add(new THREE.CylinderGeometry(.069,.064,.15,10),sockM,0,-SHL+.13,0,.068,q);[.035,.065].forEach(y=>add(new THREE.CylinderGeometry(.071,.071,.016,10),p0jm(),0,-SHL+.13+y,0,0,q));socks[2].push(q)}
    // calzado: cada pie pasa a su rodilla
    fg.forEach((q,i)=>{const sg=new THREE.Group();sg.position.set(-k*.11,-(HIPY-THL)+LEGX*0,0);kn.add(sg);sub[i][si]=sg})});
  function p0jm(){return jm}
  fg.forEach((q,i)=>{[...q.children].forEach(m=>{const si=m.position.x<0?0:1;sub[i][si].add(m)});g.remove(q)});
  // el pie queda a la altura de antes (el calzado se armó con el piso en y=0)
  sub.forEach(pr=>pr.forEach(sg=>{sg.position.y=-(HIPY-THL)}));
  const fgP=sub.map(pr=>({set visible(v){pr[0].visible=pr[1].visible=v},get visible(){return pr[0].visible}}));
  // licra y short con franja
  const licra=add(new THREE.CylinderGeometry(.165,.215,.1,24),dk,0,.36,0,.2,up),stripe=new THREE.Group();up.add(stripe);
  [shorts,skirt,berm,licra].forEach(m=>m.scale.z=.86);stripe.scale.z=.86;// cintura ovalada como el torso nuevo (antes sobresalía adelante y atrás)
  add(new THREE.CylinderGeometry(.215,.24,.17,16),dk,0,.32,0,.21,stripe);[-1,1].forEach(k=>add(new THREE.BoxGeometry(.03,.17,.07),jm,k*.228,.32,0,0,stripe,0,[0,0,k*.07]));
  // número chico adelante (como en las camisetas de voleibol)
  {const nf=new THREE.Mesh(new THREE.PlaneGeometry(.13,.13),new THREE.MeshBasicMaterial({map:numT,transparent:true}));nf.position.set(.09,.66,.228);nf.rotation.x=-.12;up.add(nf)}
  g.rotation.order='YXZ';scene.add(g);
  const p={team,g,hl,hr:hh,body,head,hg,ag,fg:fgP,arms,wb,legs:legM,LR,up,knees,socks,kneeM,sockM,licra,stripe,lA:[0,0],lK:[0,0],shorts,skirt,berm,hood,jack,ink,jm,capeM,bd,amF,amB,jC,jT,jk:'',dk,wh,hm,sm,am,def,look:def,faceC,faceT,fk:'',blinkAt:rnd(1,4),numC,numT,tagC,tagT,tag,pos:V(),base:V(),y:0,vy:0,tgt:null,react:0,jumpAt:0,face:team?0:Math.PI,hitT:0,dashT:0,recT:0,dashCd:0,dashV:V(),pose:'idle',lastPose:'idle',diveOK:true};
  // cuerpo dentro de un grupo propio: las inclinaciones (lanzarse, celebrar) se aplican aquí y no se deforman en canchas grandes
  const b=new THREE.Group();[...g.children].forEach(c=>b.add(c));g.add(b);p.b=b;
  p.jBase='#'+jersey.toString(16).padStart(6,'0');setLook(p,def);return p;
}
// lo que no se usa se saca del personaje (no solo se esconde): así el celular no tiene que recorrer miles de piezas cada cuadro
function shw(q,v){if(v){if(!q.parent&&q.userData.par)q.userData.par.add(q)}else if(q.parent){q.userData.par=q.parent;q.parent.remove(q)}q.visible=v}
function setLook(p,L){L=normAcc(Object.assign({},LDEF,L));p.look=L;p.hm.color.set(L.hair);p.sm.color.set(SKIN[L.skin]||SKIN[1]);p.am.color.set(L.accC);p.dk.color.set(L.shC);p.wh.color.set(L.shoeC);p.fg.forEach((q,i)=>q.visible=i===(L.shoe||0));if(p.jBase)drawJersey(p,p.jBase);
  p.hg.forEach((q,i)=>{const on=i===(L.style||0);if(on&&!q.userData.b){buildHair(q,i,p.hm,p.am,OLM);q.userData.b=1}shw(q,on)});p.ag.forEach((q,i)=>shw(q,!!(i&&(i===L.acc||i===L.accF||i===L.accB))));p.wb.forEach(m=>m.visible=L.accB===20);p.amF.color.set(L.accFC);p.amB.color.set(L.accBC);if(p.capeM)p.capeM.color.set(L.accBC);
  p.bd.forEach((q,i)=>shw(q,i===(L.beard||0)));
  const tp=L.top||0,bt=L.bot||0;p.arms.forEach(a=>{a.userData.sl.visible=tp!==1;a.material=tp>=2?p.jm:p.sm;a.userData.rs.visible=tp===4});p.hood.visible=tp===3;p.jack.visible=tp===4;p.body.material=tp===4?p.ink:p.jm;
  p.shorts.visible=bt<=1;p.skirt.visible=bt===2;p.berm.visible=bt===3;p.licra.visible=bt===4;p.stripe.visible=bt===5;p.legs.forEach((l,i)=>l.material=bt===1||(bt===4&&i%3!==2)?p.dk:p.sm);
  p.knees.forEach((a,i)=>a.forEach(m=>m.visible=i===(L.knee||0)));p.socks.forEach((a,i)=>a.forEach(m=>m.visible=i&&i===(L.sock||0)&&bt!==1));p.kneeM.color.set(L.kneeC||'#1b1b1b');p.sockM.color.set(L.sockC||'#f4f4f4');setLegs(p,-.04,-.04,.08,.08);p.fk=''}

// ---- camiseta con diseño (color del equipo + color del diseño) ----
function drawJersey(p,base){p.jBase=base;const L=p.look,pat=L.pat||0,pc=L.patC||'#ffffff',key=base+pat+pc;if(key===p.jk)return;p.jk=key;
  const c=p.jC.getContext('2d'),W=128,H=64;c.fillStyle=base;c.fillRect(0,0,W,H);c.fillStyle=pc;
  if(pat===1)for(let y=10;y<H;y+=14)c.fillRect(0,y,W,6);
  else if(pat===2)for(let x=0;x<W;x+=16)c.fillRect(x,0,6,H);
  else if(pat===3)c.fillRect(0,0,W/2,H);
  else if(pat===4){c.beginPath();[[.1,.1],[.2,.1],[.42,.92],[.32,.92]].forEach(([u,v],i)=>i?c.lineTo(u*W,v*H):c.moveTo(u*W,v*H));c.fill();c.beginPath();[[.58,.1],[.68,.1],[.9,.92],[.8,.92]].forEach(([u,v],i)=>i?c.lineTo(u*W,v*H):c.moveTo(u*W,v*H));c.fill()}
  else if(pat===5){const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,base);gr.addColorStop(1,pc);c.fillStyle=gr;c.fillRect(0,0,W,H)}
  else if(pat===6)for(let y=8;y<H;y+=12)for(let x=(y/12%2)*8;x<W;x+=16){c.beginPath();c.arc(x,y,3,0,7);c.fill()}
  else if(pat===7){c.globalAlpha=.55;for(let x=0;x<W;x+=16)c.fillRect(x,0,8,H);for(let y=0;y<H;y+=16)c.fillRect(0,y,W,8);c.globalAlpha=1}
  else if(pat===8){c.lineWidth=5;c.strokeStyle=pc;[22,42].forEach(y0=>{c.beginPath();for(let x=0;x<=W;x+=12)c.lineTo(x,y0+(x/12%2?-7:7));c.stroke()})}
  else if(pat===9){const st=(x,y,r)=>{c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.fill()};[[20,22],[64,40],[108,20],[40,52],[90,54]].forEach(([x,y])=>st(x,y,8))}
  else if(pat===10){c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=16){c.lineTo(x+8,H*.38+(x/16%2)*10);c.lineTo(x+16,H*.75)}c.lineTo(W,H);c.fill()}
  if(pat)c.fillRect(0,0,W,4);p.jT.needsUpdate=true}
const LEGX=.12,HIPY=.31+LEGX,THL=.2,SHL=HIPY-THL;
// ángulos de pierna: a = cadera (negativo = hacia adelante), k = rodilla (positivo = dobla); el cuerpo baja lo justo para que el pie toque el piso
function setLegs(p,aL,aR,kL,kR,air){p.lA[0]=aL;p.lA[1]=aR;p.lK[0]=kL;p.lK[1]=kR;p.LR.forEach(([h,kn],i)=>{h.rotation.x=p.lA[i];kn.rotation.x=p.lK[i]});
  const f=i=>THL*Math.cos(p.lA[i])+SHL*Math.cos(p.lA[i]+p.lK[i]);p.b.position.y=air?0:-(HIPY-Math.max(f(0),f(1)))}
function legsTo(p,aL,aR,kL,kR,air,k){setLegs(p,p.lA[0]+(aL-p.lA[0])*k,p.lA[1]+(aR-p.lA[1])*k,p.lK[0]+(kL-p.lK[0])*k,p.lK[1]+(kR-p.lK[1])*k,air)}
const _up=V(0,1,0),_d=V(),_s=V();
function updArms(p){p.arms.forEach((a,k)=>{const h=k?p.hr:p.hl;_s.set(k?.21:-.21,.76,0);_d.subVectors(h.position,_s);const l=Math.max(.02,_d.length()-.07);_d.normalize();
  a.position.copy(_s).addScaledVector(_d,l/2);a.quaternion.setFromUnitVectors(_up,_d);a.scale.set(1,l,1)})}
// ---- celebraciones ----
const _cv=V();
// adornos de las celebraciones nuevas: los números 6 y 7 en las manos y los 💤; se apagan solos cuando termina
function celSpr(p,kind,t){const now=performance.now();p.celSprT=now;
  if(kind==='67'){if(!p.c67)p.c67=[['6','#ff4d6d',p.hl],['7','#2f6fd6',p.hr]].map(([n,c,hd])=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:numTex(n,c),depthTest:false,transparent:true}));sp.scale.set(.55,.55,.55);sp.position.set(0,.42,0);sp.renderOrder=9;sp.onBeforeRender=()=>{sp.material.opacity=performance.now()-p.celSprT<120&&p.celKind==='67'?1:0};hd.add(sp);return sp})}
  else{if(!p.cZz){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:zzTex(),depthTest:false,transparent:true}));sp.renderOrder=9;sp.onBeforeRender=()=>{sp.material.opacity=performance.now()-p.celSprT<120&&p.celKind==='zz'?Math.min(1,(1-p.zzK)*3):0};p.g.add(sp);p.cZz=sp}
    const k=(t%1.4)/1.4;p.zzK=k;p.cZz.position.set(.38+Math.sin(k*6)*.1+k*.2,1.55+k*.7,0);const sc=.4+k*.3;p.cZz.scale.set(sc,sc,sc)}
  p.celKind=kind}
// corona dorada con picos y gemas; se ve solo mientras dura la celebración
let CROWNG=null;
function celCrown(p,d,t){p.celSprT=performance.now();p.celKind='crown';
  if(!p.cCrown){if(!CROWNG){const gold=new THREE.MeshLambertMaterial({color:0xffc93c,emissive:0x5a3a00,side:THREE.DoubleSide}),gem=new THREE.MeshLambertMaterial({color:0xe0413a,emissive:0x400000}),gemB=new THREE.MeshLambertMaterial({color:0x2f6fd6,emissive:0x001040});
      CROWNG={band:[new THREE.CylinderGeometry(.27,.24,.17,16,1,true),gold],spike:[new THREE.ConeGeometry(.065,.17,6),gold],ball:[new THREE.SphereGeometry(.035,8,6),gold],gem:[new THREE.SphereGeometry(.045,8,6),gem],gemB:[new THREE.SphereGeometry(.04,8,6),gemB]}}
    const c=new THREE.Group(),M=k=>new THREE.Mesh(CROWNG[k][0],CROWNG[k][1]);c.add(M('band'));
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2,sp=M('spike');sp.position.set(Math.sin(a)*.25,.16,Math.cos(a)*.25);c.add(sp);const bl=M('ball');bl.position.set(Math.sin(a)*.25,.26,Math.cos(a)*.25);c.add(bl);
      const gm=M(i%2?'gemB':'gem');gm.position.set(Math.sin(a+.52)*.26,0,Math.cos(a+.52)*.26);c.add(gm)}
    c.traverse(o=>{if(o.isMesh)o.onBeforeRender=()=>{c.visible=performance.now()-p.celSprT<120&&p.celKind==='crown'}});p.g.add(c);p.cCrown=c}
  const c=p.cCrown;c.visible=true;c.position.set(0,1.66+(1-d)*(1-d)*1.6,0);c.rotation.set(-.12,(1-d)*4,d>=1?Math.sin(t*3)*.06:0)}
// trono dorado con cojín rojo y un libro abierto que le pasa las hojas
function celThrone(p,t){p.celSprT=performance.now();p.celKind='throne';
  if(!p.cThr){const gold=new THREE.MeshLambertMaterial({color:0xf2b632,emissive:0x4a2e00}),red=new THREE.MeshLambertMaterial({color:0xb3182c,emissive:0x2a0006}),
      cov=new THREE.MeshLambertMaterial({color:0x8b5cf6,emissive:0x2a1060}),pag=new THREE.MeshLambertMaterial({color:0xfff6e0,side:THREE.DoubleSide});
    const B=(w,h,d,m,x,y,z,par)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(par||th).add(o);return o};
    const th=new THREE.Group(),sy=SHL+.02;
    B(.78,.1,.62,gold,0,sy-.05,-.06);B(.7,.05,.54,red,0,sy+.02,-.06);// asiento y cojín
    B(.78,sy-.1,.56,gold,0,(sy-.1)/2,-.06);// base
    B(.8,1.35,.1,gold,0,sy+.62,-.4);B(.62,1.1,.04,red,0,sy+.58,-.34);// respaldo
    [-1,1].forEach(sx=>{B(.1,.32,.6,gold,sx*.42,sy+.16,-.06);const k=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),gold);k.position.set(sx*.42,sy+.36,.22);th.add(k);
      const c=new THREE.Mesh(new THREE.ConeGeometry(.07,.2,6),gold);c.position.set(sx*.32,sy+1.4,-.4);th.add(c)});
    const top=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),gold);top.position.set(0,sy+1.38,-.4);th.add(top);
    const gem=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshLambertMaterial({color:0x2fd6a0,emissive:0x003020}));gem.position.set(0,sy+1.12,-.33);th.add(gem);
    // libro abierto
    const bk=new THREE.Group();bk.position.set(0,.9,.5);bk.rotation.x=-2.05;bk.scale.setScalar(1.45);th.add(bk);// páginas hacia su cara: lo está leyendo
    [-1,1].forEach(sx=>{const cv=B(.2,.27,.02,cov,sx*.1,0,-.012,bk);cv.rotation.y=sx*-.12;const pg=B(.18,.25,.02,pag,sx*.095,0,.004,bk);pg.rotation.y=sx*-.12});
    const fl=new THREE.Group();bk.add(fl);const lf=new THREE.Mesh(new THREE.PlaneGeometry(.18,.25),pag);lf.position.x=.09;fl.add(lf);fl.position.z=.018;p.cFlip=fl;
    th.traverse(o=>{if(o.isMesh)o.onBeforeRender=()=>{th.visible=performance.now()-p.celSprT<120&&p.celKind==='throne'}});p.g.add(th);p.cThr=th}
  p.cThr.visible=true;const ph=(t%2.2)/2.2;p.cFlip.rotation.y=ph>.75?-Math.PI*Math.min(1,(ph-.75)/.2):0;p.cFlip.visible=ph>.75}
// jackpot holográfico: tres rodillos de neón flotando en el aire giran, paran en 7-7-7 y explota energía celeste
let JKS=null;
function jkGlyph(t,red){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
  x.font=t==='BAR'?'900 40px sans-serif':'900 86px sans-serif';x.lineWidth=5;x.shadowBlur=18;x.shadowColor=red?'#ff2a3a':'#2ff3ff';x.strokeStyle=red?'#ff5a64':'#7ff7ff';x.strokeText(t,64,68);x.shadowBlur=8;x.strokeText(t,64,68);
  if(red){x.fillStyle='#ff1f33';x.shadowBlur=14;x.fillText(t,64,68);x.lineWidth=3;x.strokeStyle='#ffd0d4';x.strokeText(t,64,68)}return new THREE.CanvasTexture(c)}
function celJack(p,ph){p.celSprT=performance.now();p.celKind='jack';
  if(!JKS){const sp=document.createElement('canvas');sp.width=sp.height=64;const y=sp.getContext('2d'),rg=y.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.35,'rgba(140,250,255,.8)');rg.addColorStop(1,'rgba(40,220,255,0)');y.fillStyle=rg;y.fillRect(0,0,64,64);
    JKS={g:['7','★','BAR','♦','♣'].map((t,i)=>jkGlyph(t,i===0)),spark:new THREE.CanvasTexture(sp)}}
  if(!p.cJk){const g=new THREE.Group(),add={transparent:true,blending:THREE.AdditiveBlending,depthWrite:false};
    const rimM=new THREE.MeshBasicMaterial({color:0x2ff3ff,...add}),shM=new THREE.MeshBasicMaterial({color:0x1aa8c0,opacity:.18,side:THREE.DoubleSide,...add}),redM=new THREE.MeshBasicMaterial({color:0xff2a3a,opacity:.55,...add});
    const reels=[-1,0,1].map(i=>{const r=new THREE.Group();r.position.x=i*.34;g.add(r);
      [-1,1].forEach(sx=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.23,.012,8,40),rimM);t.rotation.y=Math.PI/2;t.position.x=sx*.13;r.add(t)});
      const sh=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.24,28,1,true),shM);sh.rotation.z=Math.PI/2;r.add(sh);
      const band=new THREE.Mesh(new THREE.TorusGeometry(.215,.006,6,40),redM);band.rotation.y=Math.PI/2;r.add(band);
      const sp=new THREE.Group();r.add(sp);JKS.g.forEach((tx,k)=>{const a=k/5*Math.PI*2,m=new THREE.Mesh(new THREE.PlaneGeometry(.22,.22),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
        m.position.set(0,Math.sin(a)*.215,Math.cos(a)*.215);m.rotation.x=-a;sp.add(m)});return sp});
    const sparks=[];for(let k=0;k<34;k++){const s2=new THREE.Sprite(new THREE.SpriteMaterial({map:JKS.spark,...add}));s2.userData.v=[(Math.random()-.5)*2.6,Math.random()*2.2-.2,(Math.random()-.5)*2.6,Math.random()*.25];g.add(s2);sparks.push(s2)}
    const aura=new THREE.Mesh(new THREE.CylinderGeometry(.55,.75,2.2,24,1,true),new THREE.MeshBasicMaterial({color:0x7ff7ff,opacity:.0,side:THREE.DoubleSide,...add}));aura.position.y=-1.0;g.add(aura);
    g.position.set(0,2.14,.12);
    g.traverse(o=>{if(o.isMesh||o.isSprite)o.onBeforeRender=()=>{g.visible=performance.now()-p.celSprT<400&&p.celKind==='jack'}});p.g.add(g);p.cJk={g,reels,sparks,aura}}
  const J=p.cJk;J.g.visible=true;const app=Math.min(1,ph/.35);J.g.scale.setScalar(.85*(.4+.6*(1-Math.pow(1-app,3))));
  J.reels.forEach((r,i)=>{const stop=.85+i*.38;if(ph<stop)r.rotation.x=-ph*16-i;else{const d=ph-stop;r.rotation.x=-Math.PI*2*Math.ceil((stop*16+i)/(Math.PI*2))+Math.sin(d*18)*.25*Math.exp(-d*7)}});// para en el 7 con un rebote
  const win=ph>1.75,w=ph-1.75;J.reels.forEach(r=>{const sc=win?1+Math.max(0,.3-w)*1.2+Math.sin(w*9)*.03:1;r.parent.scale.setScalar(sc)});
  J.sparks.forEach(s2=>{const [vx,vy,vz,d]=s2.userData.v,tt=w-d;s2.visible=win&&tt>0&&tt<1.6;if(s2.visible){s2.position.set(vx*tt,-1+vy*tt+1.2*tt*tt*.3,vz*tt);const sc=.18*(1-tt/1.6)+.05;s2.scale.set(sc,sc,1)}});
  J.aura.material.opacity=win?Math.max(0,.2-w*.06)*(.8+Math.sin(w*20)*.2):0;J.aura.scale.set(1+(win?Math.min(.4,w*.5):0),1,1+(win?Math.min(.4,w*.5):0));
  if(win&&w<.08&&!p.jkF&&!CELMUTE){p.jkF=1;jkFlash()}if(!win)p.jkF=0;
  const n=performance.now();if(win&&(!p.jkT||n-p.jkT>3800)){p.jkT=n;try{snd('jackpot')}catch(e){}}}
// destello celeste en toda la pantalla al salir el 777
function jkFlash(){let el=$('jkFx');if(!el){el=document.createElement('div');el.id='jkFx';document.body.appendChild(el)}el.classList.remove('go');void el.offsetWidth;el.classList.add('go')}

// expansión oscura: una esfera negra sale del jugador y se traga todo; queda él solo sobre un piso oscuro con cielo rojo
let DOMT={},DOMACT=0,DOMTEAM=-1;
const DOMC=[['#8a0f12','rgba(160,25,30,.85)','rgba(60,180,200,.55)'],['#123f9a','rgba(40,110,230,.85)','rgba(120,200,255,.55)'],['#6a12a0','rgba(170,60,230,.85)','rgba(230,150,255,.5)']];
function domTex(ci){if(DOMT[ci])return DOMT[ci];const C=DOMC[ci];const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,'#000');gr.addColorStop(.32,'#0a0005');gr.addColorStop(.46,C[0]);gr.addColorStop(.5,'#120208');gr.addColorStop(.56,'#000');gr.addColorStop(1,'#000');x.fillStyle=gr;x.fillRect(0,0,4,256);
  const f=document.createElement('canvas');f.width=f.height=256;const y=f.getContext('2d'),rg=y.createRadialGradient(128,128,4,128,128,128);
  rg.addColorStop(0,C[2]);rg.addColorStop(.18,'rgba(10,30,45,.9)');rg.addColorStop(.7,'rgba(2,6,12,1)');rg.addColorStop(1,'rgba(0,0,0,1)');y.fillStyle=rg;y.fillRect(0,0,256,256);
  y.strokeStyle=C[1];y.lineWidth=3;[40,70,100].forEach(r=>{y.beginPath();y.arc(128,128,r,0,7);y.stroke()});
  return DOMT[ci]={sky:new THREE.CanvasTexture(c),flr:new THREE.CanvasTexture(f)}}
// quiénes del equipo ganador tienen la expansión (en la pantalla de victoria); en la vista previa es uno solo
function domUsers(p){return (typeof WIN!=='undefined'&&WIN&&mode!=='menu')?T[p.team].filter(q=>!q.out&&q.look&&q.look.cel===14):[p]}
// expansión oscura: esfera que sale del jugador y se traga todo; si son varios, cada uno con su color y el cielo repartido
function celDomain(p,ph){p.celSprT=performance.now();p.celKind='dom';DOMACT=performance.now();DOMTEAM=p.team;
  const us=domUsers(p),n=Math.max(1,us.length),i=Math.max(0,us.indexOf(p)),key=n+':'+i;
  if(p.cDom&&p.cDom.key!==key){p.g.remove(p.cDom.sp);p.g.remove(p.cDom.fl);p.cDom=null}
  if(!p.cDom){const tx=domTex(i%3),pl=n===1?Math.PI*2:Math.PI/n,ps=n===1?0:Math.PI*2-pl*(i+1);// varios: cada color en una porción de la mitad de atrás (la que se ve)
    const sp=new THREE.Mesh(new THREE.SphereGeometry(1,32,20,ps-(n>1?.02:0),pl+(n>1?.04:0)),new THREE.MeshBasicMaterial({map:tx.sky,side:THREE.DoubleSide,depthTest:false,depthWrite:false,fog:false}));sp.renderOrder=50;sp.frustumCulled=false;
    const fl=new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({map:tx.flr,depthTest:false,depthWrite:false,fog:false}));fl.rotation.x=-Math.PI/2;fl.position.y=.01;fl.renderOrder=51;fl.frustumCulled=false;
    if(n>1&&i===0){const fr=new THREE.Mesh(new THREE.SphereGeometry(.99,24,16,0,Math.PI),new THREE.MeshBasicMaterial({color:0x000000,side:THREE.DoubleSide,depthTest:false,depthWrite:false,fog:false}));fr.renderOrder=50;fr.frustumCulled=false;sp.add(fr);fr.userData.dom=1}
    [sp,fl].forEach(o=>{o.userData.dom=1;o.onBeforeRender=()=>{const on=performance.now()-p.celSprT<400&&p.celKind==='dom';sp.visible=fl.visible=on}});p.g.add(sp);p.g.add(fl);p.cDom={sp,fl,key}}
  const D=p.cDom,e=ph<.45?0:Math.min(1,(ph-.45)/1.1),r=(e<.7?Math.pow(e/.7,1.5)*3.2:3.2+Math.pow((e-.7)/.3,2)*80)+.01;D.sp.visible=D.fl.visible=e>0;D.sp.scale.setScalar(r);if(n>1){const ref=us[Math.floor(n/2)];D.sp.rotation.y=ref.g.rotation.y-p.g.rotation.y;const w=new THREE.Vector3();ref.g.getWorldPosition(w);p.g.worldToLocal(w);D.sp.position.set(w.x,0,w.z)}else D.sp.position.set(0,0,0)// porciones del cielo alineadas entre todos (sin huecos)D.fl.scale.setScalar(Math.min(n>1?2.2:7,r*.6));
  // los ojos de todos antes de expandir (cuando son 2 o 3)
  if(n>1&&us[0]===p&&WIN&&!WIN.eyes){WIN.eyes=1;setTimeout(()=>domEyes(us),90)}/* un instante después: ya están ubicados y mirando a la cámara */}
// todos los jugadores se dibujan encima de la oscuridad mientras dure cualquier expansión
function domRaise(p,on){if(on===!!p.domOn)return;p.domOn=on;p.g.traverse(o=>{if(o.userData.dom)return;if(on&&(o.isMesh||o.isSprite)){o.userData.ro0=o.renderOrder;o.renderOrder=60+o.renderOrder}else if(!on&&o.userData.ro0!=null){o.renderOrder=o.userData.ro0;delete o.userData.ro0}})}
function domOff(p){const act=performance.now()-DOMACT<400;domRaise(p,act&&p.team===DOMTEAM);if(p.tag){const L=act&&p.team!==DOMTEAM?5:0;if(p.tag.layers.mask!==(1<<L))p.tag.layers.set(L)}}// solo el equipo que celebra se ve; los rivales quedan en la oscuridad
// lo transparente del escenario (calcomanías, reflejos, brillos) se dibuja aparte y se colaría sobre la oscuridad: se esconde mientras dure
let DOMSC=false,DOMHID=[];
function domScene(){const on=performance.now()-DOMACT<400;if(on===DOMSC)return;DOMSC=on;
  if(on){DOMHID=[];scene.traverse(o=>{if(o.userData.dom)return;let q=o,inP=false;while(q){if(q.userData&&q.userData.isP){inP=true;break}q=q.parent}if(inP)return;
    const m=o.material;if((o.isMesh||o.isSprite||o.isPoints)&&m&&(Array.isArray(m)?m.some(x=>x.transparent):m.transparent)){o.layers.set(5);DOMHID.push(o)}})}
  else{DOMHID.forEach(o=>o.layers.set(0));DOMHID=[]}}
// franjas con los ojos de cada uno (render de cerca de cada cara) que entran deslizándose
let eyeRT=null,eyeCam=null;
function domEyes(us){try{if(!eyeRT){eyeRT=new THREE.WebGLRenderTarget(640,192);eyeCam=new THREE.PerspectiveCamera(19,640/192,.05,20)}
  const cv=document.createElement('canvas');cv.width=640;cv.height=192;const cx=cv.getContext('2d'),px=new Uint8Array(640*192*4),urls=[];
  us.forEach(p=>{drawFace(p,'f');p.fk='f';const hid=[p.hl,p.hr,...(p.arms||[])].filter(o=>o&&o.visible);hid.forEach(o=>o.visible=false);const hp=new THREE.Vector3();p.g.updateMatrixWorld(true);p.g.localToWorld(hp.set(0,1.15,0));const fw=new THREE.Vector3(0,1.16,1.75);p.g.localToWorld(fw);/* a la altura de los ojos, con un poco más de aire */
    eyeCam.position.copy(fw);eyeCam.lookAt(hp.x,hp.y+.02,hp.z);eyeCam.updateMatrixWorld();renderer.setRenderTarget(eyeRT);renderer.clear();renderer.render(scene,eyeCam);renderer.readRenderTargetPixels(eyeRT,0,0,640,192,px);renderer.setRenderTarget(null);hid.forEach(o=>o.visible=true);
    const im=cx.createImageData(640,192);for(let y=0;y<192;y++)im.data.set(px.subarray((191-y)*2560,(192-y)*2560),y*2560);cx.putImageData(im,0,0);urls.push(cv.toDataURL('image/jpeg',.85))});
  let el=document.getElementById('eyesFx');if(el)el.remove();el=document.createElement('div');el.id='eyesFx';
  el.innerHTML=urls.map((u,k)=>`<i style="background-image:url(${u});animation-delay:${k*.12}s" class="${k%2?'r':'l'}"></i>`).join('');document.body.appendChild(el);
  try{snd('tstop')}catch(e){}setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),400)},1500)}catch(e){}}
// detener el tiempo: colores invertidos un instante y luego todo gris y quieto (filtro sobre la imagen del juego)
let TSTOP=0,TSOWN=null;
function celTime(p,ph){p.celSprT=performance.now();p.celKind='time';if(WIN&&T[p.team].find(q=>!q.out&&q.look&&q.look.cel===15)!==p)return;TSOWN=p;TSTOP=performance.now();const cv=renderer.domElement;
  const f=CELMUTE?'':ph<.8?'':ph<1.15?'invert(1) hue-rotate(180deg) contrast(1.3)':ph<4.4?'grayscale(1) sepia(.35) contrast(1.15) brightness(.95)':'';if(cv.style.filter!==f)cv.style.filter=f;
  const n=performance.now();if(ph>.78&&(!p.tsT||n-p.tsT>4000)){p.tsT=n;try{snd('snap');snd('tstop')}catch(e){}}}
function timeOff(){if(TSTOP&&performance.now()-TSTOP>600){TSTOP=0;TSOWN=null;renderer.domElement.style.filter=''}}
// el chasquido: los rivales se vuelven polvo que se lleva el viento, uno tras otro
// el chasquido... que sale mal: el que chasquea se deshace en polvo que se lleva el viento y luego vuelve
function celSnap(p,ph){p.celSprT=performance.now();p.celKind='snap';const n=performance.now(),q=p;q.snapT=n;
  if(ph>.75&&(!p.snT||n-p.snT>4000)){p.snT=n;try{snd('snap')}catch(e){}}
  const on=ph>1.5&&ph<4.5;
  if(on&&!q.dust){const wp=new THREE.Vector3();q.g.getWorldPosition(wp);const N=420,pos=new Float32Array(N*3),vel=[];
    for(let j=0;j<N;j++){pos[j*3]=wp.x+(Math.random()-.5)*.7;pos[j*3+1]=wp.y+Math.random()*1.7;pos[j*3+2]=wp.z+(Math.random()-.5)*.5;vel.push([1+Math.random()*1.6,.4+Math.random()*.9,(Math.random()-.5)*.6,(pos[j*3+1]-wp.y)/1.7*.6+Math.random()*.3])}
    const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const pt=new THREE.Points(gm,new THREE.PointsMaterial({color:0x5a4636,size:.16,transparent:true,depthWrite:false}));pt.frustumCulled=false;scene.add(pt);q.dust={pt,vel,base:pos.slice(),t0:n}}
  if(q.dust){const D=q.dust,tt=(n-D.t0)/1000,a=D.pt.geometry.attributes.position;
    for(let j=0;j<D.vel.length;j++){const v=D.vel[j],k2=Math.max(0,tt-v[3]);a.array[j*3]=D.base[j*3]+v[0]*k2;a.array[j*3+1]=D.base[j*3+1]+v[1]*k2;a.array[j*3+2]=D.base[j*3+2]+v[2]*k2}
    a.needsUpdate=true;D.pt.material.opacity=Math.max(0,1-tt/2);q.g.visible=tt<.35&&Math.random()<.6}
  if(!on&&q.dust){scene.remove(q.dust.pt);q.dust.pt.geometry.dispose();q.dust=null;q.g.visible=true}}
function snapOff(q){if(q.dust&&performance.now()-q.snapT>1200){scene.remove(q.dust.pt);q.dust.pt.geometry.dispose();q.dust=null;q.g.visible=true}}
// bastón negro con cabeza roja de gota y gema brillante; círculo rojo en el piso al salir
function celStaff(p,ph){p.celSprT=performance.now();p.celKind='staff';
  if(!p.cStf){const g=new THREE.Group(),blk=new THREE.MeshLambertMaterial({color:0x15151a}),red=new THREE.MeshLambertMaterial({color:0xd7192e,emissive:0x3a0008,side:THREE.DoubleSide}),
      gem=new THREE.MeshBasicMaterial({color:0xff2a3a});
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.034,1.75,10),blk);pole.position.y=.875;g.add(pole);
    const foot=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.04,14),blk);foot.position.y=.02;g.add(foot);
    const col=new THREE.Mesh(new THREE.CylinderGeometry(.06,.045,.08,12),blk);col.position.y=1.78;g.add(col);
    const sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(.2,.03,.25,.22,.18,.36);sh.quadraticCurveTo(.1,.5,0,.62);sh.quadraticCurveTo(-.1,.5,-.18,.36);sh.bezierCurveTo(-.25,.22,-.2,.03,0,0);
    const ho=new THREE.Path();ho.moveTo(0,.07);ho.bezierCurveTo(.14,.09,.17,.22,.12,.32);ho.quadraticCurveTo(.06,.42,0,.5);ho.quadraticCurveTo(-.06,.42,-.12,.32);ho.bezierCurveTo(-.17,.22,-.14,.09,0,.07);sh.holes.push(ho);
    const head=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.06,bevelEnabled:true,bevelThickness:.015,bevelSize:.012,bevelSegments:2,curveSegments:16}),red);head.position.set(0,1.8,-.03);g.add(head);
    const orb=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),gem);orb.position.set(0,2.06,0);g.add(orb);const halo=new THREE.Mesh(new THREE.SphereGeometry(.15,16,12),new THREE.MeshBasicMaterial({color:0xff3344,transparent:true,opacity:.3,depthWrite:false}));orb.add(halo);
    const cc=document.createElement('canvas');cc.width=cc.height=128;const x=cc.getContext('2d'),rg=x.createRadialGradient(64,64,4,64,64,64);rg.addColorStop(0,'rgba(255,40,50,.9)');rg.addColorStop(.5,'rgba(160,0,20,.6)');rg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=rg;x.fillRect(0,0,128,128);
    x.strokeStyle='rgba(255,80,80,.9)';x.lineWidth=3;x.beginPath();x.arc(64,64,44,0,7);x.stroke();for(let i=0;i<8;i++){const a=i/8*Math.PI*2;x.beginPath();x.moveTo(64+Math.cos(a)*30,64+Math.sin(a)*30);x.lineTo(64+Math.cos(a)*58,64+Math.sin(a)*58);x.stroke()}
    const ring=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cc),transparent:true,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(.39,.02,.3);
    const all=[g,ring];all.forEach(o=>o.traverse(m=>{if(m.isMesh)m.onBeforeRender=()=>{const on=performance.now()-p.celSprT<400&&p.celKind==='staff';g.visible=on;ring.visible=on&&ring.userData.on}}));p.g.add(g);p.g.add(ring);p.cStf={g,ring,orb,halo}}
  const S=p.cStf,rise=Math.min(1,ph/1.05),e=1-Math.pow(1-rise,3);S.g.visible=true;
  S.g.position.set(.39,-1.9*(1-e)-(ph>2.4&&ph<2.7?.1:0),.3);S.g.rotation.set(0,ph<1.15?(1-e)*9:-.15,ph>1.15?-.05:0);
  S.ring.userData.on=ph<1.6||(ph>2.4&&ph<3.1);S.ring.visible=S.ring.userData.on;const rs=ph<1.6?Math.min(1,ph*3):1+(ph-2.4)*2;S.ring.scale.setScalar(rs);S.ring.material.opacity=ph<1.6?Math.max(0,1.6-ph)/.6:Math.max(0,3.1-ph)/.7;
  S.halo.scale.setScalar(1+Math.sin(performance.now()/120)*.15);
  const n=performance.now();if(ph>2.4&&(!p.stT||n-p.stT>4000)){p.stT=n;try{snd('tstop')}catch(e){}}}
// cada celebración apaga los objetos de las demás (si no, en las miniaturas se mezclaban trono, rodillos, 💤, etc.)
let CELMUTE=false;// true mientras se dibujan miniaturas: sin sonidos ni destellos
function celHide(p,k){const K={7:'67',8:'zz',10:'crown',11:'thr',12:'jack',14:'dom',17:'staff'}[k];
  const P={'67':p.c67,zz:p.cZz&&[p.cZz],crown:p.cCrown&&[p.cCrown],thr:p.cThr&&[p.cThr],jack:p.cJk&&[p.cJk.g],dom:p.cDom&&[p.cDom.sp,p.cDom.fl],staff:p.cStf&&[p.cStf.g,p.cStf.ring]};
  for(const n in P){if(n===K||!P[n])continue;P[n].forEach(o=>{if(!o)return;o.visible=false;if(o.isSprite&&n==='67')o.material.opacity=0})}}
function celebrate(p,k,t,face){celHide(p,k);if(k!==7&&k!==8&&k!==10&&k!==11&&k!==12&&k!==14&&k!==15&&k!==16&&k!==17)p.celKind='';const g=p.g,bx=g.position.x,bz=g.position.z,s=Math.sin;let y=0,rx=0,rz=0,ry=face,L=[-.4,.75,.1],R=[.4,.75,.1];
  if(k===0){y=Math.abs(s(t*7))*.35;L=[-.42,.7+.12*s(t*14),.12];R=[.42,.7+.12*s(t*14),.12]}
  else if(k===1){y=Math.abs(s(t*4.5))*.6;const w=s(t*12)*.1;L=[-.34+w,1.85,.05];R=[.34-w,1.85,.05]}
  else if(k===3){const b=s(t*6);y=Math.abs(b)*.08;rz=b*.22;ry=face+s(t*3)*.45;L=[-.42,.95+.45*b,.2];R=[.42,.95-.45*b,.2]}
  else if(k===4){const b=Math.max(0,s(t*5));y=0;rx=-.08;L=[-.5,1.12+b*.08,.05];R=[.5,1.12+b*.08,.05];gsc(g,1+b*.05)}
  else if(k===5){y=Math.abs(s(t*3))*.3;ry=face+t*9;L=[-.6,.95,0];R=[.6,.95,0]}
  else if(k===6){const w=s(t*7);y=Math.abs(s(t*3.5))*.06;L=[-.42,.72,.1];R=[.06+w*.2,1.2,.6]}// "no me ves"
  else if(k===7){const w=s(t*9)*.17;y=Math.abs(s(t*4.5))*.05;L=[-.36,.82+w,.42];R=[.36,.82-w,.42];celSpr(p,'67',t)}// 67 con los números en las manos
  else if(k===8){rz=.14;L=[.16,1.02,.38];R=[.34,1.14,.3];p.celFaceU=performance.now()/1000+.15;p.celFace='b';celSpr(p,'zz',t)}// a dormir
  else if(k===9){const w=s(t*30)*.05;rx=-.12+s(t*15)*.05;y=Math.abs(s(t*15))*.04;L=[-.2,.55+w,.4];R=[.2,.55-w,.4];p.celFaceU=performance.now()/1000+.15;p.celFace='h';
    const n=performance.now();if(!p.lolT||n-p.lolT>2600){p.lolT=n;try{snd('laugh',.85+(p.idx*37%10)/30)}catch(e){}}}// carcajada con sonido
  else if(k===10){const d=Math.min(1,(t%4)/.8),b=s(t*5);y=d>=1?Math.abs(b)*.05:0;rx=-.06;L=[-.46,.58,-.02];R=d>=1&&(t%4)>1.6?[.3,1.9+.06*b,.08]:[.46,.58,-.02];p.celFaceU=performance.now()/1000+.15;p.celFace='h';celCrown(p,d,t)}// corona: le cae en la cabeza y levanta el puño
  else if(k===11){L=[-.17,.78,.42];R=[.17,.78,.42];celThrone(p,t)}// trono: sentado leyendo un libro
  else if(k===12){const ph=t%4.2,win=ph>1.7,b=s(t*8);y=win?Math.abs(b)*.12:0;L=win?[-.55,1.55+.08*b,.08]:[-.42,.72,.1];R=win?[.55,1.55-.08*b,.08]:[.42,.72,.1];p.celFaceU=performance.now()/1000+.15;p.celFace=win?'h':'n';celJack(p,ph)}// jackpot en la cabeza
  else if(k===13){const ph=t%4.4,P=Math.PI;let LG;// baile urbano: patadas, rebote en cuclillas, running man y bajada a la rodilla
    if(ph<1.2){const a=s(ph*P*4);LG=[-1.2*Math.max(0,a),-1.2*Math.max(0,-a),.2,.2];y=Math.abs(a)*.08;ry=face+s(ph*P*2)*.65;L=[-.42,.85+.3*a,.25];R=[.42,.85-.3*a,.25]}
    else if(ph<2.4){const b=Math.abs(s(ph*P*4)),a=s(ph*P*2);LG=[-.8-b*.25,-.8-b*.25,1.4+b*.4,1.4+b*.4];ry=face+a*.55;rx=.12;L=[-.2,1.0,.45+Math.max(0,a)*.25];R=[.2,1.0,.45+Math.max(0,-a)*.25]}
    else if(ph<3.4){const a=s(ph*P*5);LG=[-.75*a,.75*a,.55+.3*Math.max(0,a),.55+.3*Math.max(0,-a)];y=Math.abs(a)*.08;rx=-.05;L=[-.4,.9-.35*a,.2+.2*a];R=[.4,.9+.35*a,.2-.2*a]}
    else{const d=Math.min(1,(ph-3.4)/.25);LG=[-1.45*d,.35*d,1.55*d,2.0*d];rx=.1*d;L=[-.3,.75,.4];R=[.3,.9+d*1.0,.15]}
    p.celLegs=LG}
  else if(k===14){const us=domUsers(p),ph=us.length>1&&WIN?Math.max(0,t-1.6):t%5,hi=Math.max(0,us.indexOf(p))%3;rx=ph<.5?ph*.25:.12;
    // cada uno con su propio gesto de manos: palmas juntas, brazos cruzados en X, mano tapando un ojo
    if(hi===0){L=[-.035,1.12,.56];R=[.035,1.12,.56]}else if(hi===1){L=[.17,.98,.52];R=[-.17,1.04,.56]}else{L=[-.42,.72,.12];R=[.13,1.22,.56]}p.celFaceU=performance.now()/1000+.15;p.celFace=ph>.4?'b':'n';celDomain(p,ph)}// expansión oscura
  else if(k===15){const ph=t%5;// detener el tiempo: chasquea, la pantalla se invierte y queda congelada; solo él camina
    if(ph<.8){R=[.28,1.35+Math.min(1,ph/.6)*.25,.42];L=[-.42,.72,.1]}else{const w=s(ph*5);R=[.42,.72+.08*w,.1];L=[-.42,.72-.08*w,.1];y=Math.abs(w)*.03;p.celLegs=[-.45*w,.45*w,.25,.25];rx=-.04}
    if(ph<.8)p.celLegs=null;celTime(p,ph)}
  else if(k===16){const ph=t%5;// el chasquido: chasquea y los rivales se deshacen en polvo
    R=ph<1.1?[.28,1.35+Math.min(1,ph/.6)*.25,.42]:[.42,.72,.1];L=[-.42,.72,.1];rx=ph>1.1?-.06:0;p.celFaceU=performance.now()/1000+.15;p.celFace=ph>.9?'s':'n';celSnap(p,ph)}
  else if(k===17){const ph=t%5,gr=ph>1.15;// bastón: sale del suelo girando, lo agarra y golpea el piso
    R=gr?[.36,ph>2.4&&ph<2.7?.9:1.0,.3]:[.42,.72,.1];L=gr?[-.36,.62,-.02]:[-.42,.72,.1];ry=face+(gr?-.15:0);p.celFaceU=performance.now()/1000+.15;p.celFace=gr?'h':'n';celStaff(p,ph)}
  if(k!==4)gsc(g,1);
  if(k===2){const ph=(t%1.5)/1.5,j=ph<.7?ph/.7:1,a=j<1?-j*Math.PI*2:0,c=.75;y=j<1?s(j*Math.PI)*1.3:0;
    L=[-.3,j<1?1.0:.75,.25];R=[.3,j<1?1.0:.75,.25];g.rotation.set(0,ry,0);p.b.rotation.set(a,0,0);
    _cv.set(0,c*Math.cos(a),c*Math.sin(a)).applyAxisAngle(_up,ry);g.position.set(bx,y+c-_cv.y,bz);g.position.x-=_cv.x;g.position.z-=_cv.z;g.userData.cx=bx;g.userData.cz=bz}
  else{const cx=g.userData.cx!=null?g.userData.cx:bx,cz=g.userData.cz!=null?g.userData.cz:bz;g.userData.cx=g.userData.cz=null;g.position.set(cx,y,cz);g.rotation.set(0,ry,0);p.b.rotation.set(rx,0,rz)}
  {const air=g.position.y>.08;(k===13||k===15)&&p.celLegs?setLegs(p,...p.celLegs):k===11?setLegs(p,-1.45,-1.45,1.45,1.45):air?setLegs(p,-.7,-.45,1.2,.9,true):k===3?setLegs(p,-.25*Math.sin(t*6),.25*Math.sin(t*6),.3,.3):k===4?setLegs(p,-.35,.35,.5,.5):setLegs(p,-.04,-.04,.08,.08)}
  p.hl.position.set(...L);p.hr.position.set(...R)}
function sadPose(p,face){p.g.rotation.set(0,face,0);p.b.rotation.set(.22,0,0);setLegs(p,-.15,-.15,.35,.35);p.g.position.y=0;gsc(p.g,1);p.hl.position.set(-.33,.5,.15);p.hr.position.set(.33,.5,.15)}
// ---- cara: ojos grandes, cachetes y expresiones ----
function drawFace(p,ex){const c=p.faceC.getContext('2d'),L=p.look,W=FW,H=FH,ol='#241a30';c.clearRect(0,0,W,H);c.lineCap=c.lineJoin='round';
  if(L.beard===4){c.fillStyle='rgba(60,40,30,.28)';c.beginPath();c.ellipse(W/2,H*.86,64,26,0,0,7);c.fill();c.beginPath();c.ellipse(W/2,H*.79,30,9,0,0,7);c.fill()}
  c.fillStyle='rgba(255,120,150,.42)';[.16,.84].forEach(x=>{c.beginPath();c.ellipse(W*x,H*.75,24,13,0,0,7);c.fill()});
  const es=L.eye||0,ic=L.eyeC||'#6b5cff';
  [.29,.71].forEach((x,k)=>{const cx=W*x,cy=H*.57,rx=es===3?13:40,ry=es===3?17:es===8?30:46;c.strokeStyle=ol;c.lineWidth=7;
    if(es===4&&!ex){c.lineWidth=8;c.beginPath();c.arc(cx,cy+14,26,1.15*Math.PI,1.85*Math.PI);c.stroke();return}
    if(ex==='b'){c.beginPath();c.arc(cx,cy-6,26,.2*Math.PI,.8*Math.PI);c.stroke();return}
    if(ex==='h'){c.beginPath();c.arc(cx,cy+14,26,1.15*Math.PI,1.85*Math.PI);c.stroke();return}
    if(ex==='s'){const d=k?-1:1;c.beginPath();c.moveTo(cx-18*d,cy-20);c.lineTo(cx+16*d,cy);c.lineTo(cx-18*d,cy+20);c.stroke();return}
    if(es===3){c.fillStyle=ol;c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(cx-4,cy-6,5,0,7);c.fill()}
    else{c.fillStyle='#fff';c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,7);c.fill();
      const ir=es===1?19:17,iy=cy+4;c.fillStyle=ic;
      if(es===5){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?ir*.5:ir*1.15;c.lineTo(cx+Math.cos(a)*r,iy+Math.sin(a)*r)}c.fill()}
      else if(es===6){c.beginPath();c.arc(cx,iy,ir+2,0,7);c.fill();c.fillStyle=ol;c.beginPath();c.ellipse(cx,iy,4.5,ir,0,0,7);c.fill()}
      else if(es===7){const r=ir*.62;c.beginPath();c.moveTo(cx,iy+r*1.5);c.bezierCurveTo(cx-r*2.1,iy+r*.2,cx-r*1.1,iy-r*1.5,cx,iy-r*.45);c.bezierCurveTo(cx+r*1.1,iy-r*1.5,cx+r*2.1,iy+r*.2,cx,iy+r*1.5);c.fill()}
      else{c.beginPath();c.arc(cx,iy,ir,0,7);c.fill();c.strokeStyle=ol;c.lineWidth=5;c.beginPath();c.arc(cx,iy,ir,-Math.PI/2+.28,Math.PI*1.5-.28);c.stroke()}
      if(es===9){c.fillStyle=SKIN[L.skin]||SKIN[1];c.beginPath();c.rect(cx-rx-4,cy-ry-4,rx*2+8,ry*1.05);c.fill()}
      if(es===1){c.fillStyle='#fff';c.beginPath();c.arc(cx-6,iy-6,4.5,0,7);c.fill()}
      if(es===2){c.fillStyle=SKIN[L.skin]||SKIN[1];c.beginPath();c.rect(cx-rx-4,cy-ry-4,rx*2+8,ry*.85);c.fill()}
      c.strokeStyle=ol;c.lineWidth=7;c.beginPath();if(es===2){c.moveTo(cx-rx,cy-ry*.15);c.lineTo(cx+rx,cy-ry*.15)}else if(es===9){c.moveTo(cx-rx,cy+ry*.01);c.lineTo(cx+rx,cy+ry*.01)}else c.ellipse(cx,cy,rx,ry,0,0,7);c.stroke();
      if(es===9){c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,Math.PI);c.stroke()}
      if(es===8){c.lineWidth=6;c.beginPath();c.moveTo(cx+(k?1:-1)*rx*.9,cy-ry*.6);c.lineTo(cx+(k?1:-1)*(rx+14),cy-ry*.95);c.stroke()}
      if(es===2){c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,Math.PI);c.stroke()}}
    if(ex==='f'){const d=k?-1:1;c.lineWidth=6;c.beginPath();c.moveTo(cx-24*d,cy-ry-12);c.lineTo(cx+20*d,cy-ry+2);c.stroke()}});
  const mx=W/2,my=H*.83;c.strokeStyle=ol;c.lineWidth=5;c.beginPath();
  if(ex==='h'){c.fillStyle='#8a2c40';c.moveTo(mx-15,my-5);c.quadraticCurveTo(mx,my+22,mx+15,my-5);c.closePath();c.fill();c.stroke();c.fillStyle='#ff8fa3';c.beginPath();c.arc(mx,my+6,5,0,7);c.fill()}
  else if(ex==='s'){c.moveTo(mx-14,my+4);c.quadraticCurveTo(mx-7,my-4,mx,my+3);c.quadraticCurveTo(mx+7,my-4,mx+14,my+4);c.stroke()}
  else if(ex==='f'){c.moveTo(mx-9,my);c.lineTo(mx+9,my);c.stroke()}
  else{c.moveTo(mx-9,my-2);c.quadraticCurveTo(mx,my+7,mx+9,my-2);c.stroke()}
  p.faceT.needsUpdate=true}
let ptW=-1,ptUntil=0,scP=[0,0],WIN=null;
function updFaces(){const now=performance.now()/1000,S=mode==='guest'?gS.st:st,sc=mode==='guest'?gS.sc:score;
  if(S!=='menu'){if(sc[0]>scP[0]){ptW=0;ptUntil=now+1.6}else if(sc[1]>scP[1]){ptW=1;ptUntil=now+1.6}}scP=[sc[0],sc[1]];
  timeOff();domScene();ALL.forEach(p=>{domOff(p);snapOff(p);if(!p.g.visible)return;let ex='n';
    if(WIN)ex=p.team===WIN.w?'h':'s';else if(now<ptUntil&&S!=='menu')ex=p.team===ptW?'h':'s';else if(p.hitT>0||p.g.position.y>.35||p.dashT>0)ex='f';
    if(p.celFaceU>now)ex=p.celFace;else if(p.emoU>gt&&p.emo===6)ex='b';else if(p.emoU>gt&&p.emo===7)ex='h';// dormido: ojos cerrados · carcajada: cara feliz
    else     if(now>p.blinkAt){if(now>p.blinkAt+.13)p.blinkAt=now+rnd(2,5);else if(ex==='n'||ex==='f')ex='b'}
    if(ex!==p.fk){p.fk=ex;drawFace(p,ex)}updArms(p)})}
const T=[[],[]];
const PRE=[[{hair:'#6b3b1f',style:0,skin:1,eye:0,eyeC:'#3f7be0',acc:0,accC:'#e0413a',cel:1},{hair:'#1b1b1b',style:4,skin:2,eye:1,eyeC:'#8b5cf6',acc:1,accC:'#ff7ab6',pat:1,cel:3,shoe:2,shoeC:'#ff7ab6'},{hair:'#f2c94c',style:9,skin:0,eye:2,eyeC:'#3fbf7f',acc:3,accC:'#2b2b3a',cel:4,shoe:1,shoeC:'#1b1b1b'},{hair:'#e0413a',style:7,skin:2,eye:0,eyeC:'#6b3b1f',acc:7,accC:'#1b1b1b',cel:5,pat:6},{hair:'#f2c94c',style:19,skin:3,eye:1,eyeC:'#3fbf7f',acc:12,accC:'#3a6df0',cel:3,top:1},{hair:'#8b5cf6',style:15,skin:0,eye:0,eyeC:'#8b5cf6',acc:0,accC:'#ff7ab6',beard:0,cel:0,bot:3}],
 [{hair:'#3fbf7f',style:5,skin:0,eye:1,eyeC:'#e0413a',acc:0,accC:'#ffffff',pat:2,cel:0},{hair:'#8b5cf6',style:2,skin:3,eye:0,eyeC:'#f2a33c',acc:5,accC:'#e0413a',cel:5,pat:4,patC:'#1b1b1b'},{hair:'#2b2b2b',style:8,skin:3,eye:3,eyeC:'#1b1b1b',acc:6,accC:'#ffffff',cel:2,shoe:3},{hair:'#f4f4f4',style:13,skin:1,eye:1,eyeC:'#3f7be0',acc:2,accC:'#3a6df0',cel:1,shoe:1},{hair:'#1b1b1b',style:18,skin:4,eye:2,eyeC:'#6b3b1f',acc:18,accC:'#e0413a',beard:1,cel:4},{hair:'#e0413a',style:20,skin:1,eye:1,eyeC:'#3f7be0',acc:15,accC:'#ff7ab6',cel:2,top:2}]];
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
 C:{name:'Cuadrado',desc:'2 adelante bloquean y colocan; 2 atrás reciben y rematan.',bases:[[-2.3,5.8],[2.3,5.8],[-2.1,1.8],[2.1,1.8]],pos:['Atrás izq.','Atrás der.','Adelante izq.','Adelante der.'],
    zone:(x,d)=>d<3.3?(x<0?2:3):(x<0?0:1),pass:[.6,1.8],lines:[[0,0,0,9],[-4.5,3.3,4.5,3.3]],tz:[[[0,3.3],[-4.5,3.3],[-4.5,9],[0,9]],[[0,3.3],[4.5,3.3],[4.5,9],[0,9]],[[0,0],[-4.5,0],[-4.5,3.3],[0,3.3]],[[0,0],[4.5,0],[4.5,3.3],[0,3.3]]]},
 D:{name:'Diamante',desc:'1 al fondo, 2 a los lados y 1 colocador en la red.',bases:[[0,7.1],[-3,4.4],[3,4.4],[0,1.7]],pos:['Fondo','Izquierda','Derecha','Colocador'],
    zone:(x,d)=>d>6?0:d<3?3:x<0?1:2,pass:[0,1.9],lines:[[-4.5,6,4.5,6],[-4.5,3,4.5,3],[0,3,0,6]],tz:[[[-4.5,6],[4.5,6],[4.5,9],[-4.5,9]],[[0,3],[-4.5,3],[-4.5,6],[0,6]],[[0,3],[4.5,3],[4.5,6],[0,6]],[[-4.5,0],[4.5,0],[4.5,3],[-4.5,3]]]},
 S:{name:'Clásica 3-3',desc:'3 adelante (izquierda, colocador al centro, derecha) y 3 atrás.',bases:[[-3,6.5],[3,6.5],[0,1.7],[-3,1.9],[3,1.9],[0,7]],pos:['Atrás izq.','Atrás der.','Colocador','Adelante izq.','Adelante der.','Atrás centro'],
    zone:(x,d)=>d<3.3?(x<-1.5?3:x>1.5?4:2):(x<-1.5?0:x>1.5?1:5),pass:[0,1.8],lines:[[-1.5,0,-1.5,9],[1.5,0,1.5,9],[-4.5,3.3,4.5,3.3]],
    tz:[[[-1.5,3.3],[-4.5,3.3],[-4.5,9],[-1.5,9]],[[1.5,3.3],[4.5,3.3],[4.5,9],[1.5,9]],[[-1.5,0],[1.5,0],[1.5,3.3],[-1.5,3.3]],[[-1.5,0],[-4.5,0],[-4.5,3.3],[-1.5,3.3]],[[1.5,0],[4.5,0],[4.5,3.3],[1.5,3.3]],[[-1.5,3.3],[1.5,3.3],[1.5,9],[-1.5,9]]]},
 W6:{name:'W',desc:'5 reciben formando una W y el colocador espera en la red.',bases:[[-3.2,6.2],[3.2,6.2],[0,1.6],[-2,3.9],[2,3.9],[0,7.6]],pos:['Atrás izq.','Atrás der.','Colocador','Medio izq.','Medio der.','Fondo'],
    zone:(x,d)=>d<2.8&&Math.abs(x)<1.8?2:d>=5.2?(Math.abs(x)<1.6?5:x<0?0:1):(x<0?3:4),pass:[0,1.8],lines:[[-4.5,5.2,4.5,5.2],[-1.6,5.2,-1.6,9],[1.6,5.2,1.6,9],[0,2.8,0,5.2],[-1.8,0,-1.8,2.8],[1.8,0,1.8,2.8],[-1.8,2.8,1.8,2.8]],
    tz:[[[-1.6,5.2],[-4.5,5.2],[-4.5,9],[-1.6,9]],[[1.6,5.2],[4.5,5.2],[4.5,9],[1.6,9]],[[-1.8,0],[1.8,0],[1.8,2.8],[-1.8,2.8]],[[0,2.8],[-1.8,2.8],[-1.8,0],[-4.5,0],[-4.5,5.2],[0,5.2]],[[0,2.8],[1.8,2.8],[1.8,0],[4.5,0],[4.5,5.2],[0,5.2]],[[-1.6,5.2],[1.6,5.2],[1.6,9],[-1.6,9]]]},
 IT:{name:'T invertida',desc:'2 adelante bloquean; 1 atrás recibe toda la franja del fondo.',bases:[[-2.3,1.6],[2.3,1.6],[0,7.2]],pos:['Adelante izq.','Adelante der.','Fondo'],
    zone:(x,d)=>d>5.5?2:x<0?0:1,pass:[-1.3,1.8],lines:[[-4.5,5.5,4.5,5.5],[0,5.5,0,0]],t1:[[0,0],[4.5,0],[4.5,5.5],[0,5.5]],t2:[[-4.5,5.5],[4.5,5.5],[4.5,9],[-4.5,9]]}};
const FORM=['Y','Y'];
for(let i=0;i<6;i++)for(let t=0;t<2;t++){const p=makeP(t,t?0xff8a7a:0x8fd3f5,PRE[t][i]);p.slot=i;p.num0=[[3,10,6,9,4,12],[8,11,2,5,7,1]][t][i];T[t].push(p)}
const TA=[[...T[0]],[...T[1]]];
// ---- apariencia ----
let CUS={name:'Jugador',jersey:'#8fd3f5',hair:'#6b3b1f',style:0,num:7,skin:1,eye:0,eyeC:'#3f7be0',acc:0,accC:'#e0413a',accF:0,accFC:'#1b1b1b',accB:0,accBC:'#e0413a',ball:0,beard:0,top:0,bot:0,pat:0,patC:'#ffffff',shC:'#2b2b3a',shoeC:'#f4f4f4',shoe:0,cel:0,knee:0,kneeC:'#1b1b1b',sock:0,sockC:'#f4f4f4'};try{Object.assign(CUS,JSON.parse(localStorage.getItem('v3d_cus')||'{}'))}catch(e){}
normAcc(CUS);
const EYEC=['#3f7be0','#8b5cf6','#3fbf7f','#e0413a','#f2a33c','#6b3b1f','#1b1b1b','#ff7ab6'],ACCC=['#e0413a','#ff7ab6','#ffd23f','#3a6df0','#3fbf7f','#ffffff','#2b2b3a','#c77dff'];
const PATC=['#ffffff','#1b1b1b','#ffd23f','#e0413a','#3a6df0','#3fbf7f','#ff7ab6','#8b5cf6'],SHC=['#2b2b3a','#ffffff','#3a6df0','#e0413a','#3fbf7f','#ffd23f','#8b5cf6','#ff7ab6'],SHOC=['#f4f4f4','#1b1b1b','#e0413a','#3a6df0','#ffd23f','#3fbf7f','#ff9a3c','#ff7ab6'];
const JERS=['#8fd3f5','#7cf29a','#ffd23f','#c77dff','#ff9a3c','#ffffff','#3a6df0','#2b2b3a'],HAIRS=['#1b1b1b','#6b3b1f','#f2c94c','#e0413a','#3fbf7f','#8b5cf6','#f4f4f4','#ff7ab6'];
const lum=c=>{const n=parseInt(c.slice(1),16);return ((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11)/255};
function drawNum(p,n,dark){const c=p.numC.getContext('2d');c.clearRect(0,0,64,64);c.font='800 44px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=dark?'#1a1a2e':'#ffffff';c.fillText(String(n),32,36);p.numT.needsUpdate=true}
function drawTag(p,txt,col){const c=p.tagC.getContext('2d');c.clearRect(0,0,256,64);c.font='800 32px "Baloo 2",sans-serif';const w=Math.min(250,c.measureText(txt).width+30);
  c.fillStyle='rgba(10,14,32,.78)';c.beginPath();const x=128-w/2;c.moveTo(x+22,8);c.arcTo(x+w,8,x+w,56,22);c.arcTo(x+w,56,x,56,22);c.arcTo(x,56,x,8,22);c.arcTo(x,8,x+w,8,22);c.fill();
  c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,128,33);p.tagT.needsUpdate=true}
let looksKey='';
let gLooks=null;
function jerseys(c0,c1){const comp=typeof COMP!=='undefined'&&((typeof TOR!=='undefined'&&TOR.active)||(typeof LIGA!=='undefined'&&LIGA.active));const j0=comp?COMP.col:c0?c0.jersey:'#8fd3f5';let j1=c1?c1.jersey:'#ff8a7a';if(j1===j0)j1=j0==='#ff8a7a'?'#7cf29a':'#ff8a7a';if(!c1&&['#ff9a3c','#ffd23f','#ff8a7a'].includes(j0))j1='#7cf29a';const tr=typeof torRival==='function'&&torRival();if(tr&&!c1)j1=tr.col===j0?'#2b2b3a':tr.col;return [j0,j1]}
function looksDesc(){
  if(mode==='guest')return gLooks;
  if(mode==='menu'&&!(lobby&&lobby.role==='host'))return {j:jerseys(CUS,null),pc:{[(TA[0][menuSlot]||TA[0][1]).idx]:CUS}};
  const cap=[0,1].map(t=>{const h=humansOf(t)[0];return h&&h.cus||null}),pc={};
  if(mode==='menu'){HU.forEach(h=>{if(h.active&&h.cus){const p=T[h.team][Math.min(h.slot,T[h.team].length-1)];if(p)pc[p.idx]=h.cus}})}
  else HU.forEach(h=>{if(h.active&&h.p&&h.cus)pc[h.p.idx]=h.cus});
  const comp=typeof COMP!=='undefined'&&((typeof TOR!=='undefined'&&TOR.active)||(typeof LIGA!=='undefined'&&LIGA.active));if(comp)for(const k in pc)if(TA[0].some(p=>p.idx===+k))pc[k]={...pc[k],jersey:COMP.col};// en Torneo/Liga todo tu equipo con tu color
  return {j:jerseys(cap[0],cap[1]),pc,uni:comp?1:0}}
function applyLooks(force){const d=looksDesc();if(!d)return;const key=JSON.stringify(d);if(key===looksKey&&!force)return;looksKey=key;
  if(mode==='host')netAll({t:'lk',d});
  const uni=d.uni,dk=j=>'#'+new THREE.Color(j).multiplyScalar(.42).getHexString();
  d.j.forEach((j,t)=>TA[t].forEach(p=>{const c=d.pc[p.idx];p.jBase=j;
    // en Torneo/Liga todos llevan el uniforme del equipo: camiseta lisa del color del equipo y pantaloneta a juego
    const L=Object.assign({},p.def,c||{},uni?{top:0,pat:0,shC:dk(j)}:{});
    drawNum(p,c?c.num:p.num0,lum(j)>.62);setLook(p,L);
    if(c){drawTag(p,c.name||'Jugador',j);p.tag.visible=true}else p.tag.visible=false}));
}
const ALL=[...T[0],...T[1]];ALL.forEach((p,i)=>p.idx=i);
const lx=(t,x)=>t?-x:x; // local <-> mundo (el equipo 1 está espejado)
function setForm(t,f){FORM[t]=f;const F=FORMS[f],m=t?-1:1;T[t].forEach((p,i)=>{if(F.bases[i])p.base.set(m*F.bases[i][0],0,m*F.bases[i][1])})}
function zoneOf(t,x,z){return FORMS[FORM[t]].zone(lx(t,x),Math.abs(z))}
const zm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.4}),ztm=new THREE.MeshBasicMaterial({color:0xffe14d,transparent:true,opacity:.16,depthWrite:false});
let zoneG=null,zoneKey='';
function drawZones(t,f,slot){
  const key=t+'|'+f+'|'+slot;if(key===zoneKey)return;zoneKey=key;if(zoneG&&zoneG.parent)zoneG.parent.remove(zoneG);zoneG=new THREE.Group();
  const F=FORMS[f],m=t?-1:1;
  F.lines.forEach(([a,b,c,d])=>{const x1=m*a,z1=m*b,x2=m*c,z2=m*d,l=Math.hypot(x2-x1,z2-z1),g=new THREE.Group(),me=new THREE.Mesh(new THREE.PlaneGeometry(.07,l),zm);me.rotation.x=-Math.PI/2;g.add(me);g.rotation.y=Math.atan2(-(x2-x1),-(z2-z1));g.position.set((x1+x2)/2,.025,(z1+z2)/2);zoneG.add(g)});
  const tp=F.tz?F.tz[Math.min(slot,F.tz.length-1)]:slot===2?F.t2:slot===1?F.t1:F.t1.map(([x,z])=>[-x,z]);const sh=new THREE.Shape();
  tp.forEach(([x,z],i)=>{const X=m*x,Z=-(m*z);i?sh.lineTo(X,Z):sh.moveTo(X,Z)});sh.closePath();
  const zt=new THREE.Mesh(new THREE.ShapeGeometry(sh),ztm);zt.rotation.x=-Math.PI/2;zt.position.y=.022;zoneG.add(zt);scene.add(zoneG);
}
