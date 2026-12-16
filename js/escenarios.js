// ================= ESCENARIOS =================
// Cancha: coliseo, gimnasio, noche, azotea · Playa: día, atardecer
const ARENAS={sala:[['coliseo','Coliseo'],['gimnasio','Gimnasio'],['estadio','Estadio'],['pabellon','Pabellón'],['noche','Cancha de noche'],['azotea','Azotea']],playa:[['playa','Playa de día'],['atardecer','Atardecer']]};
const ARN={sala:'coliseo',playa:'playa'};try{Object.assign(ARN,JSON.parse(localStorage.getItem('v3d_arn')||'{}'))}catch(e){}
Object.keys(ARENAS).forEach(k=>{if(!ARENAS[k].some(x=>x[0]===ARN[k]))ARN[k]=ARENAS[k][0][0]});
const AR_W=ARENA.slice(0,4),AR_ADS=ARENA.slice(4,8),AR_DOTS=ARENA.filter(o=>o.isPoints),AR_STANDS=ARENA.slice(9).filter(o=>!(o.geometry&&o.geometry.type==='PlaneGeometry')),AR_BAN=ARENA.filter(o=>o.geometry&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===14);
const HEMI=scene.children.find(o=>o.isHemisphereLight),BGC=new THREE.Color(0x141a33),SEA=BEACH[0];
const cvTex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);return t};
const skyTex=(stops)=>cvTex(4,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);stops.forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,w,h)});
const SKY={azotea:skyTex([[0,'#2c2a6e'],[.45,'#8a4fa8'],[.75,'#ff8a6b'],[1,'#ffc27a']]),atardecer:skyTex([[0,'#3b3f9a'],[.5,'#ff7a7a'],[.8,'#ffb36b'],[1,'#ffe08a']])};
const WOOD=cvTex(256,256,(x,w,h)=>{x.fillStyle='#c98f55';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle=i%2?'#c48a50':'#cf9860';x.fillRect(0,i*32,w,31);x.fillStyle='rgba(90,50,20,.25)';x.fillRect(0,i*32+31,w,1);x.fillRect((i*97)%w,i*32,1,32)}});
WOOD.wrapS=WOOD.wrapT=THREE.RepeatWrapping;WOOD.repeat.set(10,14);
const winTex=(lit)=>{const t=cvTex(64,128,(x,w,h)=>{x.fillStyle='#1c2036';x.fillRect(0,0,w,h);for(let y=6;y<h;y+=12)for(let k=4;k<w;k+=12){x.fillStyle=Math.random()<lit?(Math.random()<.5?'#ffe7a1':'#9fd8ff'):'#2b3150';x.fillRect(k,y,7,7)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const PROPS={gimnasio:[],noche:[],azotea:[]};
const pAdd=(k,m)=>{m.visible=false;scene.add(m);PROPS[k].push(m);return m};
// gimnasio: tableros de basket en las paredes del fondo y franjas en las paredes
{[-1,1].forEach(s=>{const g=new THREE.Group();const bd=new THREE.Mesh(new THREE.BoxGeometry(3.2,2,.12),new THREE.MeshLambertMaterial({color:0xffffff}));bd.position.set(0,7,0);g.add(bd);
   const sq=new THREE.Mesh(new THREE.BoxGeometry(1.2,.9,.14),new THREE.MeshBasicMaterial({color:0xe0413a,wireframe:true}));sq.position.set(0,6.7,0);g.add(sq);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(.45,.04,6,20),new THREE.MeshLambertMaterial({color:0xff6a1a}));rim.rotation.x=Math.PI/2;rim.position.set(0,6.1,-s*.5);g.add(rim);
   g.position.set(0,0,s*21.9);pAdd('gimnasio',g)});
 [-1,1].forEach(s=>{const b=new THREE.Mesh(new THREE.PlaneGeometry(56,1.2),new THREE.MeshBasicMaterial({color:0x3a6df0}));b.position.set(s*17.95,4,0);b.rotation.y=-s*Math.PI/2;pAdd('gimnasio',b)});}
// noche: postes de luz, reja y ciudad iluminada
{const poleM=new THREE.MeshLambertMaterial({color:0x5a6278}),lampM=new THREE.MeshBasicMaterial({color:0xfff3c4}),coneM=new THREE.MeshBasicMaterial({color:0xfff3c4,transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide});
 [[-9,-12],[9,-12],[-9,12],[9,12]].forEach(([x,z])=>{const g=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,9,8),poleM);p.position.y=4.5;p.userData.old=1;g.add(p);g.userData.pole=1;
   const hd=new THREE.Mesh(new THREE.BoxGeometry(1.4,.35,.6),lampM);hd.position.set(-Math.sign(x)*.5,9,0);hd.userData.old=1;g.add(hd);
   const cn=new THREE.Mesh(new THREE.ConeGeometry(4.2,9,20,1,true),coneM);cn.position.set(-Math.sign(x)*2.2,4.5,-Math.sign(z)*1.5);cn.rotation.z=Math.sign(x)*.25;g.add(cn);g.position.set(x,0,z);pAdd('noche',g)});
 const fen=cvTex(64,64,(x,w,h)=>{x.strokeStyle='#9aa6c0';x.lineWidth=3;x.beginPath();x.moveTo(0,0);x.lineTo(w,h);x.moveTo(w,0);x.lineTo(0,h);x.stroke()});fen.wrapS=fen.wrapT=THREE.RepeatWrapping;
 const fm=(len)=>{const t=fen.clone();t.needsUpdate=true;t.repeat.set(len/1.2,3);return new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4,side:THREE.DoubleSide})};
 [[0,-15,26,0],[0,15,26,0],[-13,0,30,1],[13,0,30,1]].forEach(([x,z,l,r])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(l,3.6),fm(l));m.position.set(x,1.8,z);if(r)m.rotation.y=Math.PI/2;pAdd('noche',m)});
 const wl=new THREE.MeshBasicMaterial({map:winTex(.45),fog:false});
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2,r=rnd(34,46),h=rnd(8,26),w=rnd(4,8),m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),wl);m.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r);m.userData.oldCity=1;pAdd('noche',m)}}
// azotea: baranda, edificios alrededor (más bajos y más altos), tanque de agua
{const rm=new THREE.MeshLambertMaterial({color:0xd9dde6});
 [[0,-17.5,27,0],[0,17.5,27,0],[-13.5,0,35,1],[13.5,0,35,1]].forEach(([x,z,l,r])=>{const g=new THREE.Group();const top=new THREE.Mesh(new THREE.BoxGeometry(l,.1,.1),rm);top.position.y=1.1;g.add(top);
   for(let k=-l/2;k<=l/2;k+=1.5){const s=new THREE.Mesh(new THREE.BoxGeometry(.07,1.1,.07),rm);s.position.set(k,.55,0);g.add(s)}g.position.set(x,0,z);if(r)g.rotation.y=Math.PI/2;pAdd('azotea',g)});
 const wb=new THREE.MeshLambertMaterial({map:winTex(.25)});
 for(let i=0;i<30;i++){const a=i/30*Math.PI*2+rnd(-.05,.05),r=rnd(30,48),h=rnd(14,40),w=rnd(5,9),top=rnd(-14,9),m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w*rnd(.8,1.3)),wb);m.position.set(Math.cos(a)*r,top-h/2,Math.sin(a)*r);m.userData.oldCity=1;pAdd('azotea',m)}
 const tk=new THREE.Group();const tb=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,2.2,16),new THREE.MeshLambertMaterial({color:0x8a6a4a}));tb.position.y=3.3;tk.add(tb);
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,2.2,6),rm);l.position.set(a*.9,1.1,b*.9);tk.add(l)});tk.position.set(-17,0,-12);pAdd('azotea',tk);
 [[16,10],[17,-8]].forEach(([x,z])=>{const ac=new THREE.Mesh(new THREE.BoxGeometry(2,1.2,1.6),rm);ac.position.set(x,.6,z);pAdd('azotea',ac)});}
let crowdOn=true;
function fitProps(){const zmin=11.4*CS+1;[...PROPS.noche,...PROPS.azotea].forEach(o=>{if(o.userData.z0==null)o.userData.z0=o.position.z;const z0=o.userData.z0;if(Math.abs(z0)>=14&&Math.abs(o.position.x)<1)o.position.z=Math.sign(z0)*Math.max(Math.abs(z0),zmin)});
  [...PROPS.noche,...PROPS.azotea].forEach(o=>{if(o.userData.sx==null)o.userData.sx=o.scale.x;if(Math.abs(o.position.x)>=12&&Math.abs(o.position.z)<1)o.scale.x=o.userData.sx*Math.max(1,(2*zmin)/30)})}
function applyArena(){fitProps();const pl=GAME==='playa',ak=arenaKey(GAME);let a=ARN[ak];if(!(ARENAS[ak]||ARENAS.sala).some(x=>x[0]===a)){a=pl?'playa':'coliseo';ARN[ak]=a}// escenario guardado que ya no existe o de otro tipo de cancha
  Object.entries(PROPS).forEach(([k,l])=>l.forEach(m=>m.visible=!pl&&k===a));
  const show=(l,v)=>l.forEach(o=>o.visible=v);
  show(AR_W,!pl&&(a==='coliseo'||a==='gimnasio'));show(AR_ADS,!pl&&a!=='azotea');show(AR_DOTS,!pl&&a==='coliseo');show(AR_STANDS,!pl&&(a==='coliseo'||a==='gimnasio'));show(AR_BAN,!pl&&a==='coliseo');
  crowdOn=!pl&&(a==='coliseo'||a==='gimnasio');
  const fm=floorM.material;fm.map=a==='gimnasio'?WOOD:null;fm.needsUpdate=true;
  const T_={coliseo:{fl:0xf2c58c,ct:0xf2c58c,ln:0xffffff,bg:0xe9d6bf,fn:40,ff:95,sun:.85,sc:0xfff2dc,he:.75,w:0xffffff},
    gimnasio:{fl:0xd9c0a0,ct:0xc8783a,ln:0xffffff,bg:0xc9d3e4,fn:36,ff:80,sun:.75,sc:0xffffff,he:.75,w:0xd5d8de},
    pabellon:{fl:0x1d8a80,ct:0xd9704f,ln:0xffffff,bg:0x10142a,fn:60,ff:170,sun:.75,sc:0xfff6e8,he:.6,w:0x20274a},
    estadio:{fl:0x16324f,ct:0x2a66c9,ln:0xffffff,bg:0x070b1c,fn:50,ff:160,sun:.8,sc:0xe6eeff,he:.6,w:0x20274a},
    noche:{fl:0x262b3d,ct:0x2f6fd6,ln:0xffffff,bg:0x05070f,fn:30,ff:75,sun:.55,sc:0xc9d6ff,he:.5,w:0x20274a},
    azotea:{fl:0x8a909c,ct:0xd9503f,ln:0xffffff,bg:SKY.azotea,fg:0xff9a7a,fn:34,ff:95,sun:.95,sc:0xffc48a,he:.7,w:0x20274a},
    playa:{fl:0xcfa76a,ct:0xe2c084,ln:0x2f6fd6,bg:0x8fd6ff,fn:45,ff:120,sun:.9,sc:0xffffff,he:.75,sea:0x2a9fd6},
    atardecer:{fl:0xd9a26c,ct:0xe8b57c,ln:0x3a4fb0,bg:SKY.atardecer,fg:0xffa07a,fn:45,ff:130,sun:.85,sc:0xffb67a,he:.6,sea:0x4a5fb5}}[a];
  floorM.material.color.set(T_.fl);courtM.material.color.set(T_.ct);lineM.color.set(T_.ln);
  if(T_.bg.isTexture)scene.background=T_.bg;else{BGC.set(T_.bg);scene.background=BGC}
  scene.fog.color.set(T_.fg||T_.bg);scene.fog.near=T_.fn;scene.fog.far=T_.ff;sun.intensity=T_.sun;sun.color.set(T_.sc);if(HEMI)HEMI.intensity=T_.he;
  AR_W.forEach(w=>w.material.color.set(T_.w));if(T_.sea&&SEA)SEA.material.color.set(T_.sea);applyWx()}
function setArena(a){ARN[arenaKey(GAME)]=a;try{localStorage.setItem('v3d_arn',JSON.stringify(ARN))}catch(e){}applyArena();arenaUI()}
function arenaUI(){const g=typeof menuGame!=='undefined'?menuGame:GAME,el=$('arenas');if(!el)return;
  const ak=arenaKey(g);el.innerHTML='<span>Escenario</span>'+ARENAS[ak].map(([k,n])=>`<button data-a="${k}" class="${ARN[ak]===k?'sel':''}">${n}</button>`).join('')}
{const _sg=setGame;setGame=function(gm){_sg(gm);applyArena()}}
