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
    if(pb.baseColorTexture)o.map=texs[pb.baseColorTexture.index];if(opt.emis&&o.map){o.emissive=new THREE.Color(opt.emis);o.emissiveMap=o.map}return new THREE.MeshToonMaterial(o)});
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
const glbUrl=f=>loadGLB('assets/modelos/'+f,{emis:0x4a4a5c}).catch(()=>loadGLB('https://nicolah22.github.io/voley3d/assets/modelos/'+f,{emis:0x4a4a5c}));
let cityDone=false;const CITY=[];
function cityLoad(){if(cityDone)return;cityDone=true;Promise.all([1,2,3,4,5,6,7,8].map(i=>glbUrl('ciudad/edificio'+i+'.glb')).concat(['tanque','arbusto','farol','banca'].map(n=>glbUrl('ciudad/'+n+'.glb')))).then(L=>{
  const B=L.slice(0,8),[tank,bush,lamp,bench]=L.slice(8),put=(M,x,z,h,ry)=>{const m=M.clone(),k=h/(altoDe(M)||1);m.scale.multiplyScalar(k);m.position.set(x,-.05,z);m.rotation.y=ry;m.userData.p0=[x,z];pAdd('noche',m);CITY.push(m);return m};
  // anillo de edificios mirando a la cancha, con alturas variadas
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2+.08,r=27+(i%3)*2.2,x=Math.cos(a)*r,z=Math.sin(a)*r;put(B[(i*5)%8],x,z,rnd(10,15),-a-Math.PI/2)}
  [[-20,-21],[21,20],[22,-19]].forEach(([x,z])=>put(tank,x,z,6,Math.random()*6));
  for(let x=-15;x<=15;x+=5)[-1,1].forEach(s=>put(bush,x+rnd(-1,1),s*(19.5+rnd(0,1)),1.4,Math.random()*6));
  [[-17,-18],[17,-18],[-17,18],[17,18]].forEach(([x,z])=>put(lamp,x,z,5.5,Math.atan2(-x,-z)));
  [[-6,-18.5,0],[6,-18.5,0],[-6,18.5,Math.PI],[6,18.5,Math.PI]].forEach(([x,z,r])=>put(bench,x,z,1.1,r));
  applyArena()}).catch(e=>console.warn('ciudad',e))}
// se descarga solo cuando se usa la cancha de noche
{const _aa=applyArena;applyArena=function(){_aa();if(GAME!=='playa'&&ARN[arenaKey(GAME)]==='noche')cityLoad();
  const k=Math.max(1,CS/1.15);CITY.forEach(m=>{m.position.x=m.userData.p0[0]*k;m.position.z=m.userData.p0[1]*k})}} // en canchas grandes la ciudad se abre
