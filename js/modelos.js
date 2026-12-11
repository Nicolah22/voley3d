// ================= MODELOS 3D (.glb) =================
// Lector mínimo de archivos GLB (malla + textura), sin librerías extra. Si un modelo no carga, se queda el decorado hecho con código.
function loadGLB(url){return fetch(url).then(r=>{if(!r.ok)throw new Error(url);return r.arrayBuffer()}).then(buf=>{
  const dv=new DataView(buf),jl=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),bin=20+jl+8;
  const view=i=>{const v=J.bufferViews[i];return{off:bin+(v.byteOffset||0),len:v.byteLength}};
  const acc=i=>{const a=J.accessors[i],v=view(a.bufferView),n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType];
    return{arr:new T(buf,v.off+(a.byteOffset||0),a.count*n),n}};
  const texs=(J.textures||[]).map(t=>{const im=J.images[t.source],v=view(im.bufferView),img=new Image(),tx=new THREE.Texture(img);tx.flipY=false;
    img.onload=()=>{tx.needsUpdate=true};img.src=URL.createObjectURL(new Blob([new Uint8Array(buf,v.off,v.len)],{type:im.mimeType}));return tx});
  const mats=(J.materials||[]).map(m=>{const pb=m.pbrMetallicRoughness||{},c=pb.baseColorFactor||[1,1,1,1],o={color:new THREE.Color(c[0],c[1],c[2]),gradientMap:TG};
    if(pb.baseColorTexture)o.map=texs[pb.baseColorTexture.index];return new THREE.MeshToonMaterial(o)});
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
