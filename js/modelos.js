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
    if(N.mesh!=null)J.meshes[N.mesh].primitives.forEach(P=>{const G=new THREE.BufferGeometry(),A=P.attributes;
      [['POSITION','position'],['NORMAL','normal'],['TEXCOORD_0','uv']].forEach(([k,n])=>{if(A[k]!=null){const a=acc(A[k]);G.setAttribute(n,new THREE.BufferAttribute(a.arr,a.n))}});
      if(P.indices!=null){const a=acc(P.indices);G.setIndex(new THREE.BufferAttribute(a.arr,1))}if(!A.NORMAL)G.computeVertexNormals();
      const m=new THREE.Mesh(G,mats[P.material]||tmat(0xcccccc));m.castShadow=true;g.add(m)});
    (N.children||[]).forEach(c=>g.add(mk(c)));return g};
  const root=new THREE.Group();J.scenes[J.scene||0].nodes.forEach(n=>root.add(mk(n)));return root})}
const altoDe=o=>{const b=new THREE.Box3().setFromObject(o);return b.max.y-b.min.y};
// Palmera de Quaternius (CC0): reemplaza las palmeras hechas con código en la playa
loadGLB('assets/modelos/palmera.glb').catch(()=>loadGLB('https://nicolah22.github.io/voley3d/assets/modelos/palmera.glb')).then(M=>{const h=altoDe(M)||1;PALMS.forEach((gp,i)=>{const s=gp.userData.s||1,m=M.clone();m.scale.multiplyScalar(6.2*s/h);m.rotation.y=i*1.3;
  gp.children.forEach(c=>c.visible=false);gp.add(m)})}).catch(e=>console.warn('palmera',e));

// ---- Ciudad de KayKit (City Builder Bits, CC0) alrededor de la cancha de noche ----
const glbUrl=f=>loadGLB('assets/modelos/'+f,{emis:0x4a4a5c,nofog:true}).catch(()=>loadGLB('https://nicolah22.github.io/voley3d/assets/modelos/'+f,{emis:0x4a4a5c,nofog:true}));
let cityDone=false;const CITY=[];
function cityLoad(){if(cityDone)return;cityDone=true;Promise.all([1,2,3,4,5,6,7,8].map(i=>glbUrl('ciudad/edificio'+i+'.glb')).concat(['tanque','arbusto','farol','banca'].map(n=>glbUrl('ciudad/'+n+'.glb')))).then(L=>{
  const B=L.slice(0,8),[tank,bush,lamp,bench]=L.slice(8),put=(M,x,z,h,ry)=>{const m=M.clone(),k=h/(altoDe(M)||1);m.scale.multiplyScalar(k);m.position.set(x,-.05,z);m.rotation.y=ry;m.userData.p0=[x,z];pAdd('noche',m);CITY.push(m);return m};
  // fuera la ciudad vieja de cajas: se reemplaza por edificios de verdad
  PROPS.noche.filter(o=>o.userData.oldCity).forEach(o=>{scene.remove(o);o.visible=false;PROPS.noche.splice(PROPS.noche.indexOf(o),1)});
  // anillo cercano: edificios de altura normal mirando a la cancha
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2+.08,r=27+(i%3)*1.8;put(B[(i*5)%8],Math.cos(a)*r,Math.sin(a)*r,rnd(10,14),-a-Math.PI/2)}
  // anillo lejano: edificios altos (estirados) que hacen de rascacielos
  for(let i=0;i<30;i++){const a=i/30*Math.PI*2+.2,r=37+(i%4)*3,m=put(B[(i*3+1)%8],Math.cos(a)*r,Math.sin(a)*r,rnd(14,20),-a-Math.PI/2);m.scale.y*=rnd(1.4,2.3)}
  [[-21,-22],[22,21],[23,-20],[-24,19]].forEach(([x,z])=>put(tank,x,z,6,Math.random()*6));
  for(let x=-15;x<=15;x+=5)[-1,1].forEach(s=>put(bush,x+rnd(-1,1),s*(19.5+rnd(0,1)),1.4,Math.random()*6));
  [[-6,-18.5,0],[6,-18.5,0],[-6,18.5,Math.PI],[6,18.5,Math.PI]].forEach(([x,z,r])=>put(bench,x,z,1.1,r));
  // postes de luz: el modelo de farol reemplaza el poste de cilindro (el haz de luz se queda)
  PROPS.noche.filter(o=>o.userData.pole).forEach(g=>{g.children.forEach(c=>{if(c.userData.old)c.visible=false});const m=lamp.clone(),k=9.6/(altoDe(lamp)||1);m.scale.multiplyScalar(k);
    m.rotation.y=Math.atan2(-g.position.x,-g.position.z)+Math.PI/2;g.add(m)});
  applyArena()}).catch(e=>console.warn('ciudad',e))}
// se descarga solo cuando se usa la cancha de noche
{const _aa=applyArena;applyArena=function(){_aa();if(GAME!=='playa'&&ARN[arenaKey(GAME)]==='noche')cityLoad();
  const add=Math.max(0,CS-1.1)*13;CITY.forEach(m=>{const[x,z]=m.userData.p0,r=Math.hypot(x,z),k=(r+add)/r;m.position.x=x*k;m.position.z=z*k})}} // en canchas grandes la ciudad se abre
