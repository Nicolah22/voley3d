// ================= MODELOS 3D (.glb) =================
// Lector mínimo de archivos GLB (malla + textura), sin librerías extra. Si un modelo no carga, se queda el decorado hecho con código.
function loadGLB(url,opt){opt=opt||{};return fetch(url).then(r=>{if(!r.ok)throw new Error(url);return r.arrayBuffer()}).then(buf=>{
  const dv=new DataView(buf),jl=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),bin=20+jl+8;
  const view=i=>{const v=J.bufferViews[i];return{off:bin+(v.byteOffset||0),len:v.byteLength}};
  const acc=i=>{const a=J.accessors[i],v=view(a.bufferView),n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType];
    return{arr:new T(buf,v.off+(a.byteOffset||0),a.count*n),n}};
  const texs=(J.textures||[]).map(t=>{const im=J.images[t.source],v=view(im.bufferView),img=new Image(),tx=new THREE.Texture(img);tx.flipY=false;
    img.onload=()=>{tx.needsUpdate=true};img.src=URL.createObjectURL(new Blob([new Uint8Array(buf,v.off,v.len)],{type:im.mimeType}));return tx});
  const mats=(J.materials||[]).map(m=>{const pb=m.pbrMetallicRoughness||{},c=pb.baseColorFactor||[1,1,1,1],o={color:new THREE.Color(c[0],c[1],c[2]),gradientMap:TG};
    if(pb.baseColorTexture)o.map=texs[pb.baseColorTexture.index];if(opt.emis&&o.map){o.emissive=new THREE.Color(opt.emis);o.emissiveMap=o.map}if(opt.nofog)o.fog=false;return new THREE.MeshToonMaterial(o)});
  const mk=ni=>{const N=J.nodes[ni],g=new THREE.Group();if(N.translation)g.position.fromArray(N.translation);if(N.rotation)g.quaternion.fromArray(N.rotation);if(N.scale)g.scale.fromArray(N.scale);
    if(N.mesh!=null)J.meshes[N.mesh].primitives.forEach(P=>{if(opt.only&&!opt.only.includes((J.materials[P.material]||{}).name))return;const G=new THREE.BufferGeometry(),A=P.attributes;
      [['POSITION','position'],['NORMAL','normal'],['TEXCOORD_0','uv']].forEach(([k,n])=>{if(A[k]!=null){const a=acc(A[k]);G.setAttribute(n,new THREE.BufferAttribute(a.arr,a.n))}});
      if(P.indices!=null){const a=acc(P.indices);G.setIndex(new THREE.BufferAttribute(a.arr,1))}if(!A.NORMAL)G.computeVertexNormals();
      const m=new THREE.Mesh(G,mats[P.material]||tmat(0xcccccc));m.castShadow=true;g.add(m)});
    (N.children||[]).forEach(c=>g.add(mk(c)));return g};
  const root=new THREE.Group();J.scenes[J.scene||0].nodes.forEach(n=>root.add(mk(n)));return root})}
const altoDe=o=>{const b=new THREE.Box3().setFromObject(o);return b.max.y-b.min.y};
// Palmera de Quaternius (CC0): reemplaza las palmeras hechas con código en la playa
loadGLB('assets/modelos/palmera.glb').catch(()=>loadGLB('https://nicolah22.github.io/voley3d/assets/modelos/palmera.glb')).then(M=>{const h=altoDe(M)||1;PALMS.forEach((gp,i)=>{const s=gp.userData.s||1,m=M.clone();m.scale.multiplyScalar(6.2*s/h);m.rotation.y=i*1.3;
  gp.children.forEach(c=>c.visible=false);gp.add(m)})}).catch(e=>console.warn('palmera',e));

// ---- Barrio de KayKit (City Builder Bits, CC0) alrededor de la cancha de noche ----
// la cancha queda en medio de una manzana: andén, calle con carros y semáforos, y casas alrededor en cuadrado
const glbUrl=f=>loadGLB('assets/modelos/'+f,{emis:0x4a4a5c,nofog:true}).catch(()=>loadGLB('https://nicolah22.github.io/voley3d/assets/modelos/'+f,{emis:0x4a4a5c,nofog:true}));
const CM={};let cityState=0,barrio=null,barrioAdd=-1;const CARS=[];
function cityLoad(){if(cityState)return;cityState=1;const n=['edificio1','edificio2','edificio3','edificio4','edificio5','edificio6','edificio7','edificio8','tanque','arbusto','farol','banca','taxi','patrulla','camioneta','carro','semaforo','hidrante','contenedor'];
  Promise.all(n.map(k=>glbUrl('ciudad/'+k+'.glb').then(m=>CM[k]=m))).then(()=>{cityState=2;
    PROPS.noche.filter(o=>o.userData.oldCity).forEach(o=>{scene.remove(o);o.visible=false;PROPS.noche.splice(PROPS.noche.indexOf(o),1)});
    PROPS.noche.filter(o=>o.userData.pole).forEach(g=>{g.children.forEach(c=>{if(c.userData.old)c.visible=false});const m=CM.farol.clone();m.scale.multiplyScalar(9.6/(altoDe(CM.farol)||1));m.rotation.y=Math.atan2(-g.position.x,-g.position.z)+Math.PI/2;g.add(m)});
    applyArena()}).catch(e=>{cityState=0;console.warn('ciudad',e)})}
const roadTex=cvTex(64,256,(x,w,h)=>{x.fillStyle='#2b2e38';x.fillRect(0,0,w,h);x.fillStyle='#f2c94c';for(let y=0;y<h;y+=64)x.fillRect(w/2-2,y,4,34)});roadTex.wrapS=roadTex.wrapT=THREE.RepeatWrapping;
const zebra=cvTex(64,64,(x,w,h)=>{x.fillStyle='#2b2e38';x.fillRect(0,0,w,h);x.fillStyle='#e8e8ee';for(let i=0;i<w;i+=16)x.fillRect(i+2,0,9,h)});zebra.wrapS=THREE.RepeatWrapping;
function buildBarrio(add){if(barrio){scene.remove(barrio);PROPS.noche.splice(PROPS.noche.indexOf(barrio),1)}CARS.length=0;
  const G=new THREE.Group(),A=add,ix=16+A,iz=18+A,RW=7,ox=ix+RW,oz=iz+RW,SW=2.5,fx=ox+SW,fz=oz+SW;
  const put=(M,x,z,h,ry,par)=>{const m=M.clone();m.scale.multiplyScalar(h/(altoDe(M)||1));m.position.set(x,0,z);m.rotation.y=ry||0;(par||G).add(m);return m};
  const plane=(w,d,x,z,mat,y)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y||.03,z);G.add(m);return m};
  const sw=new THREE.MeshLambertMaterial({color:0x8e93a3}),curb=new THREE.MeshLambertMaterial({color:0xb9bdc9});
  // calle: 4 tramos (los de los lados largos con la textura girada)
  const rm=(len,rot)=>{const t=roadTex.clone();t.needsUpdate=true;t.repeat.set(1,len/8);t.rotation=rot;t.center.set(.5,.5);return new THREE.MeshLambertMaterial({map:t})};
  plane(2*ox,RW,0,-(iz+RW/2),rm(2*ox,Math.PI/2));plane(2*ox,RW,0,iz+RW/2,rm(2*ox,Math.PI/2));plane(RW,2*iz,-(ix+RW/2),0,rm(2*iz,0));plane(RW,2*iz,ix+RW/2,0,rm(2*iz,0));
  // andenes (adentro y afuera de la calle) y cebras
  [[2*ix,1.6,0,-(iz-.8)],[2*ix,1.6,0,iz-.8],[1.6,2*iz,-(ix-.8),0],[1.6,2*iz,ix-.8,0],[2*fx,SW,0,-(oz+SW/2)],[2*fx,SW,0,oz+SW/2],[SW,2*oz,-(ox+SW/2),0],[SW,2*oz,ox+SW/2,0]].forEach(([w,d,x,z])=>{
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,.14,d),sw);b.position.set(x,.07,z);G.add(b)});
  [-1,1].forEach(s=>{plane(5,RW,0,s*(iz+RW/2),new THREE.MeshLambertMaterial({map:zebra}),.04);const zm=new THREE.MeshLambertMaterial({map:zebra.clone()});zm.map.needsUpdate=true;const m=plane(RW,5,s*(ix+RW/2),0,zm,.04);m.rotation.z=Math.PI/2});
  // casas alrededor, de frente a la calle; detrás una segunda fila más alta
  const B=[1,2,3,4,5,6,7,8].map(i=>CM['edificio'+i]);let bi=0;
  const row=(off,hMin,hMax,tall)=>{const H=(hMin+hMax)/2,w=H*1.2;
    const side=(len,fn)=>{const n=Math.max(1,Math.round(len/w));for(let i=0;i<n;i++){const t=-len/2+(i+.5)*len/n;fn(t,rnd(hMin,hMax))}};
    const L=2*(fx+off+w);side(L,(t,h)=>{const m=put(B[bi++%8],t,-(fz+off+h*.6),h,0);if(tall)m.scale.y*=rnd(1.3,2)});
    side(L,(t,h)=>{const m=put(B[bi++%8],t,fz+off+h*.6,h,Math.PI);if(tall)m.scale.y*=rnd(1.3,2)});
    side(2*(fz+off),(t,h)=>{const m=put(B[bi++%8],-(fx+off+h*.6),t,h,Math.PI/2);if(tall)m.scale.y*=rnd(1.3,2)});
    side(2*(fz+off),(t,h)=>{const m=put(B[bi++%8],fx+off+h*.6,t,h,-Math.PI/2);if(tall)m.scale.y*=rnd(1.3,2)})};
  row(0,12,15,false);row(19,17,21,true);
  // semáforos en las esquinas de adentro, mirando a la calle
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>put(CM.semaforo,a*(ix-.6),b*(iz-.6),4.2,Math.atan2(-a,-b)-Math.PI/4));
  // andén: faroles, hidrantes, contenedores, bancas y arbustos
  for(let x=-ix+5;x<=ix-5;x+=10)[-1,1].forEach(s=>put(CM.farol,x,s*(oz+1),5,s>0?0:Math.PI));
  put(CM.hidrante,-ox-.9,iz*.5,.9);put(CM.hidrante,ox+.9,-iz*.4,.9);put(CM.contenedor,fx-1.4,-fz+1.2,1.4,Math.PI/2);put(CM.contenedor,-fx+1.4,fz-1.2,1.4,-Math.PI/2);
  [[-6,-(iz-.8)],[6,iz-.8]].forEach(([x,z])=>put(CM.banca,x,z,1.1,z<0?0:Math.PI));
  for(let x=-ix+3;x<=ix-3;x+=6)[-1,1].forEach(s=>put(CM.arbusto,x,s*(iz-.8),1.3,Math.random()*6));
  [[-1,-1],[1,1]].forEach(([a,b])=>put(CM.tanque,a*(fx+20),b*(fz+20),9,Math.random()*6));
  // carros dando vueltas a la manzana
  const lane=[[-(ix+RW*.3),-(iz+RW*.3)],[ix+RW*.3,-(iz+RW*.3)],[ix+RW*.3,iz+RW*.3],[-(ix+RW*.3),iz+RW*.3]],per=2*(lane[1][0]-lane[0][0])+2*(lane[2][1]-lane[1][1]);
  ['taxi','patrulla','camioneta','carro'].forEach((k,i)=>{const c=put(CM[k],0,0,1.5,0);c.userData={s:i/4*per,v:rnd(6,9),lane,per};CARS.push(c)});
  G.userData.barrio=1;pAdd('noche',G);barrio=G;barrioAdd=add}
function carsTick(dt){if(!barrio||!barrio.visible)return;CARS.forEach(c=>{const u=c.userData;u.s=(u.s+u.v*dt)%u.per;let s=u.s;
  for(let i=0;i<4;i++){const a=u.lane[i],b=u.lane[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=L){const t=s/L;c.position.set(a[0]+(b[0]-a[0])*t,0,a[1]+(b[1]-a[1])*t);c.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);break}s-=L}})}
{const _dt=decorTick;decorTick=function(dt,t){_dt(dt,t);carsTick(Math.min(dt,.05))}}
{const _aa=applyArena;applyArena=function(){_aa();if(GAME!=='playa'&&ARN[arenaKey(GAME)]==='azotea'){cityLoad();if(cityState===2&&!azDone)buildAzotea()}
  if(GAME!=='playa'&&ARN[arenaKey(GAME)]==='noche'){cityLoad();if(cityState===2){const add=Math.round(Math.max(0,CS-1.05)*12*10)/10;if(add!==barrioAdd)buildBarrio(add);barrio.visible=true}}}}

// ---- Acantilados de la playa: rocas de "Little Private Beach" de Carson Lam (Poly Pizza, CC-BY) detrás de la cancha ----
loadGLB('assets/modelos/acantilado.glb',{only:['mat15','mat10']}).catch(()=>loadGLB('https://nicolah22.github.io/voley3d/assets/modelos/acantilado.glb',{only:['mat15','mat10']})).then(M=>{
  const b=new THREE.Box3().setFromObject(M),c=b.getCenter(new THREE.Vector3()),w=new THREE.Group();M.position.set(-c.x,-b.min.y-.0,-c.z);w.add(M);const h=b.max.y-b.min.y||1;
  [[-34,-30,8,Math.PI/2.2],[36,-28,7,-Math.PI/2.4]].forEach(([x,z,hh,ry])=>{const m=w.clone(),k=hh/h;m.scale.setScalar(k);m.position.set(x,-.6,z);m.rotation.y=ry;m.visible=GAME==='playa';scene.add(m);BEACH.push(m)});
  if(typeof applyArena==='function')applyArena()}).catch(e=>console.warn('acantilado',e));

// ---- Azotea: la cancha en el techo de un edificio, con edificios de KayKit alrededor (unos más bajos, otros más altos) ----
let azDone=false;
function buildAzotea(){azDone=true;
  PROPS.azotea.filter(o=>o.userData.oldCity).forEach(o=>{scene.remove(o);o.visible=false;PROPS.azotea.splice(PROPS.azotea.indexOf(o),1)});
  const G=new THREE.Group(),B=[1,2,3,4,5,6,7,8].map(i=>CM['edificio'+i]),wt=(rx,ry)=>{const t=winTex(.3);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return new THREE.MeshLambertMaterial({map:t,color:0xd8c9b8})},wall=wt(2,5),STREET=-42;
  // nuestro edificio: fachada debajo del techo, para que se note que estamos arriba
  const own=new THREE.Mesh(new THREE.BoxGeometry(44,40,60),wt(8,6));own.position.y=-20.05;G.add(own);
  const ledge=new THREE.Mesh(new THREE.BoxGeometry(44.6,.5,60.6),new THREE.MeshLambertMaterial({color:0xb8bcc6}));ledge.position.y=-.32;G.add(ledge);
  // edificios vecinos: el modelo de KayKit arriba y un cuerpo con ventanas hasta la calle
  const nb=(x,z,top,h)=>{const M=B[(Math.random()*8)|0],m=M.clone(),bx=new THREE.Box3().setFromObject(M),hh=bx.max.y-bx.min.y,ww=bx.max.x-bx.min.x,k=h/hh;
    m.scale.multiplyScalar(k);const base=top-h;m.position.set(x,base,z);m.rotation.y=Math.atan2(-x,-z);G.add(m);
    const w=ww*k*.98,body=new THREE.Mesh(new THREE.BoxGeometry(w,base-STREET,w),wall);body.position.set(x,(base+STREET)/2,z);body.rotation.y=m.rotation.y;G.add(body)};
  for(let i=0;i<26;i++){const a=i/26*Math.PI*2+rnd(-.05,.05),r=rnd(36,52);nb(Math.cos(a)*r,Math.sin(a)*r,rnd(-12,14),rnd(9,13))}
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2+.1,r=rnd(62,78);nb(Math.cos(a)*r,Math.sin(a)*r,rnd(4,24),rnd(12,16))}
  // en el techo: tanque de agua de KayKit y una antena
  const tk=CM.tanque.clone();tk.scale.multiplyScalar(6/(altoDe(CM.tanque)||1));tk.position.set(18,0,-14);G.add(tk);
  const an=new THREE.Mesh(new THREE.CylinderGeometry(.06,.1,7,6),new THREE.MeshLambertMaterial({color:0x8a8f9c}));an.position.set(-18,3.5,15);G.add(an);
  const bl=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),new THREE.MeshBasicMaterial({color:0xff3030}));bl.position.set(-18,7.1,15);G.add(bl);DECO.blink=bl;
  pAdd('azotea',G);applyArena()}
{const _dt=decorTick;decorTick=function(dt,t){_dt(dt,t);if(DECO.blink)DECO.blink.visible=(t%1.4)<.5}}
