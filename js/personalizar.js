// ================= PERSONALIZAR (vitrina con tarjetas) =================
const CZT=[{k:'hair',n:'Peinado',i:'💇'},{k:'eye',n:'Ojos',i:'👀'},{k:'acc',n:'Accesorio',i:'🎀'},{k:'skin',n:'Piel',i:'✋'},{k:'jersey',n:'Camiseta',i:'👕'},{k:'ropa',n:'Ropa',i:'👟'},{k:'ball',n:'Balón',i:'🏐'},{k:'pwr',n:'Efecto',i:'⚡'},{k:'win',n:'Celebración',i:'🏆'},{k:'name',n:'Nombre',i:'🏷️'}];
const CZC={pwr:['#ff3355','#8a0a1e'],ball:['#3fd0ff','#1f6fb8'],ropa:['#ff8a5c','#d1431f'],win:['#ffd23f','#d18a12'],hair:['#4f7bff','#2340c8'],eye:['#3fd17a','#1f8a4a'],acc:['#b56bff','#6a2bd1'],skin:['#ffc94d','#e08a12'],jersey:['#4fc8ff','#1f74d1']};
let czTab='hair';
// ---- escenario: fondo azul y podio con anillos (solo en esta pantalla) ----
const czBg=(()=>{const c=document.createElement('canvas');c.width=512;c.height=384;const x=c.getContext('2d');
  let g=x.createRadialGradient(256,170,20,256,190,340);g.addColorStop(0,'#5f86ff');g.addColorStop(.55,'#2d4fe6');g.addColorStop(1,'#1a2690');x.fillStyle=g;x.fillRect(0,0,512,384);
  x.strokeStyle='rgba(160,190,255,.35)';x.lineWidth=6;[[120,40,200,300],[400,30,330,290],[40,200,230,250],[480,180,300,260]].forEach(([a,b,cc,d])=>{x.beginPath();x.moveTo(a,b);x.lineTo(cc,d);x.stroke()});
  x.strokeStyle='rgba(120,160,255,.25)';x.lineWidth=14;for(let r=120;r<400;r+=70){x.beginPath();x.arc(256,200,r,0,7);x.stroke()}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(18,13.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),fog:false}));m.visible=false;scene.add(m);return m})();
const czPod=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
  const g=x.createRadialGradient(256,256,0,256,256,256);g.addColorStop(0,'#4a2fd0');g.addColorStop(1,'#7a3bf0');x.fillStyle=g;x.fillRect(0,0,512,512);
  x.strokeStyle='rgba(30,10,110,.55)';x.lineWidth=7;[35,66,105,150,200,250].forEach(r=>{x.beginPath();x.arc(256,256,r,0,7);x.stroke()});
  const m=new THREE.Mesh(new THREE.CircleGeometry(10,64),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),fog:false}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);return m})();
let czOn=false;
// luz neutra en la vitrina (si el escenario elegido es de noche o atardecer, la piel se vería gris o naranja)
function czLights(){sun.intensity=.85;sun.color.set(0xffffff);if(HEMI)HEMI.intensity=.75}
function czStage(p,on){
  if(on){czLights();czBg.visible=czPod.visible=true;const gp=p.g.position;czBg.position.set(gp.x,3,gp.z-2.7);czPod.position.set(gp.x,.015,gp.z-.4);
    ALL.forEach(q=>{if(q!==p)q.g.visible=false});p.tag.visible=false;ball.visible=false;if(typeof bsh!=='undefined')bsh.visible=false;if(zoneG)zoneG.visible=false;czOn=true}
  else if(czOn){czOn=false;looksKey='';applyArena();czBg.visible=czPod.visible=false;ALL.forEach(q=>q.g.visible=!q.out);ball.visible=true;ball.position.copy(B.p);if(typeof bsh!=='undefined')bsh.visible=true;if(zoneG)zoneG.visible=true}}
// ---- fotos de las tarjetas: se dibuja el personaje en una textura aparte ----
const czRT=new THREE.WebGLRenderTarget(192,192),czCam=new THREE.PerspectiveCamera(30,1,.1,50),czPix=new Uint8Array(192*192*4),czCache={};
const czCv=document.createElement('canvas');czCv.width=czCv.height=192;const czCx=czCv.getContext('2d');
function czPrev(){return TA[0][menuSlot]||TA[0][1]}
function czSnap(look,jersey,full,pose){czLights();
  const key=JSON.stringify([look,jersey,full,pose]);if(czCache[key])return czCache[key];
  const p=czPrev(),gp=p.g.position.clone(),keep=[],rot=p.g.rotation.clone(),jb=p.jBase,L0=p.look,hl0=p.hl.position.clone(),hr0=p.hr.position.clone();
  [...scene.children,...W.children].forEach(o=>{if(o!==p.g&&o!==W&&!o.isLight&&o.visible){keep.push(o);o.visible=false}});const gw=p.g.getWorldPosition(V());const bg=scene.background,fg=scene.fog;scene.background=null;scene.fog=null;
  p.jBase=jersey;setLook(p,look);drawFace(p,pose!=null?'h':'n');p.g.rotation.set(0,full?.25:.45,0);p.b.rotation.set(0,0,0);if(pose!=null){CELMUTE=true;try{celebrate(p,pose,[.11,.3,.08,.26,.31,.2,.22,.1,.5,.2,2,.5,2.2,1.8,.7,.5,.5,2][pose],.25)}finally{CELMUTE=false}}updArms(p);
  if(full){const k=pose!=null;czCam.position.set(gw.x,gw.y+(k?1.15:.95),gw.z+(k?3.9:3.3));czCam.lookAt(gw.x,gw.y+(k?1.05:.85),gw.z)}else{czCam.position.set(gw.x,gw.y+1.55,gw.z+2.9);czCam.lookAt(gw.x,gw.y+1.3,gw.z)}
  renderer.setRenderTarget(czRT);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(scene,czCam);renderer.readRenderTargetPixels(czRT,0,0,192,192,czPix);renderer.setRenderTarget(null);renderer.setClearColor(0x000000,1);
  scene.background=bg;scene.fog=fg;keep.forEach(o=>o.visible=true);p.g.rotation.copy(rot);p.g.position.copy(gp);p.g.userData.cx=p.g.userData.cz=null;gsc(p.g,1);p.hl.position.copy(hl0);p.hr.position.copy(hr0);p.jBase=jb;setLook(p,L0);p.fk='';
  const im=czCx.createImageData(192,192);for(let y=0;y<192;y++)im.data.set(czPix.subarray((191-y)*768,(192-y)*768),y*768);czCx.putImageData(im,0,0);
  return czCache[key]=czCv.toDataURL()}
// ---- interfaz ----
const czLook=o=>Object.assign({beard:CUS.beard,top:CUS.top,bot:CUS.bot,hair:CUS.hair,style:CUS.style,skin:CUS.skin,eye:CUS.eye,eyeC:CUS.eyeC,acc:CUS.acc,accC:CUS.accC,accF:CUS.accF,accFC:CUS.accFC,accB:CUS.accB,accBC:CUS.accBC,pat:CUS.pat,patC:CUS.patC,shC:CUS.shC,shoeC:CUS.shoeC,shoe:CUS.shoe,knee:CUS.knee,kneeC:CUS.kneeC,sock:CUS.sock,sockC:CUS.sockC},o);
function czItems(){const J=CUS.jersey;
  if(czTab==='hair')return {cols:[['Color','hair',HAIRS]],secs:[{t:'Peinado',key:'style',list:HSTY.map((n,i)=>({n,v:i,img:czSnap(czLook({style:i,acc:0}),J)}))},{t:'Barba y bigote',key:'beard',list:BSTY.map((n,i)=>({n,v:i,img:czSnap(czLook({beard:i,acc:0}),J)}))}]};
  if(czTab==='eye')return {cols:[['Color','eyeC',EYEC]],list:ESTY.map((n,i)=>({n,v:i,img:czSnap(czLook({eye:i}),J)})),key:'eye'};
  if(czTab==='acc'){const cols=[];if(CUS.acc&&CUS.acc!==4)cols.push(['Cabeza','accC',ACCC]);if(CUS.accF&&![6,25].includes(CUS.accF))cols.push(['Cara','accFC',ACCC]);if(CUS.accB)cols.push(['Cuerpo','accBC',ACCC]);
    const it=(k,arr,full)=>[0,...arr].map(i=>({n:i?ASTY[i]:'Nada',v:i,img:czSnap(czLook({[k]:i}),J,full)}));
    const cl=k=>(cols.find(c=>c[1]===k)||null);
    return {cols:[],secs:[{t:'Cabeza',key:'acc',col:cl('accC'),list:it('acc',ACC_HEAD,false)},{t:'Cara',key:'accF',col:cl('accFC'),list:it('accF',ACC_FACE,false)},{t:'Cuerpo',key:'accB',col:cl('accBC'),list:it('accB',ACC_BODY,true)}]}}
  if(czTab==='skin')return {cols:[],list:SKIN.map((c,i)=>({n:'Tono '+(i+1),v:i,img:czSnap(czLook({skin:i}),J)})),key:'skin'};
  if(czTab==='jersey')return {cols:[['Camiseta','jersey',JERS],['Diseño','patC',PATC]],list:JPAT.map((n,i)=>({n,v:i,img:czSnap(czLook({pat:i}),J,true)})),key:'pat'};
  // cada color va junto a su sección para que la ropa se vea sin bajar tanto
  if(czTab==='ropa')return {cols:[],secs:[
    {t:'Parte de arriba',key:'top',list:TOPS.map((n,i)=>({n,v:i,img:czSnap(czLook({top:i}),J,true)}))},
    {t:'Parte de abajo',key:'bot',col:['Color','shC',SHC],list:BOTS.map((n,i)=>({n,v:i,img:czSnap(czLook({bot:i}),J,true)}))},
    {t:'Calzado',key:'shoe',col:['Color','shoeC',SHOC],list:FSTY.map((n,i)=>({n,v:i,img:czSnap(czLook({shoe:i}),J,true)}))},
    {t:'Rodilleras',key:'knee',col:CUS.knee?['Color','kneeC',SHC]:null,list:KNEE.map((n,i)=>({n,v:i,img:czSnap(czLook({knee:i}),J,true)}))},
    {t:'Medias',key:'sock',col:CUS.sock?['Color','sockC',SHOC]:null,list:SOCK.map((n,i)=>({n,v:i,img:czSnap(czLook({sock:i}),J,true)}))}]};
  if(czTab==='ball')return {cols:[],list:BALLS.map(([n],i)=>({n,v:i,img:ballThumbC(i)})),key:'ball'};
  if(czTab==='pwr')return {cols:[],list:PWC.map((P,i)=>({n:P.n,v:i,img:pwThumb(i)})),key:'pwc'};
  if(czTab==='win')return {cols:[],list:CEL.map((n,i)=>({n,v:i,img:czSnap(czLook({}),J,true,i)})),key:'cel'};
  return null}
function custUI(){if(SCR!=='custom')return;const T=CZT.find(t=>t.k===czTab);$('czCat').textContent=T.n;
  $('czTabs').innerHTML=CZT.map(t=>`<button data-t="${t.k}" class="${t.k===czTab?'sel':''}" aria-label="${t.n}">${t.i}</button>`).join('');
  const d=czItems(),[c1,c2]=CZC[czTab]||CZC.hair;
  if(!d){$('czCol').innerHTML='';$('czGrid').innerHTML=`<div class="czName"><label>Nombre<input id="cname" maxlength="12" autocomplete="off"></label><label>Número de camiseta<input id="cnum" type="number" min="0" max="99" inputmode="numeric"></label><p style="opacity:.8;font-size:13px;margin:0">Tu equipo usa tu color de camiseta. Se guarda en este celular y tu rival lo ve en línea.</p></div>`;
    $('cname').value=CUS.name;$('cnum').value=CUS.num;
    $('cname').addEventListener('input',()=>{CUS.name=$('cname').value.trim().slice(0,12)||'Jugador';try{localStorage.setItem('v3d_cus',JSON.stringify(CUS))}catch(e){}looksKey='';$('czItem').textContent=CUS.name});
    $('cnum').addEventListener('change',()=>{CUS.num=clamp(parseInt($('cnum').value)||0,0,99);saveCus()});
    $('czItem').textContent=CUS.name;$('czSub').textContent='#'+CUS.num;return}
  const row=([lb,k,pal])=>`<div class="czRow"><b>${lb}</b>${pal.map(c=>`<button class="czSw${CUS[k]===c?' sel':''}" style="background:${c}" data-k="${k}" data-c="${c}" aria-label="${lb}"></button>`).join('')}</div>`;
  $('czCol').innerHTML=d.cols.map(row).join('');
  const secs=d.secs||[{key:d.key,list:d.list}],card=(k,it)=>`<button class="cd ${CUS[k]===it.v?'sel':''}" style="--c1:${c1};--c2:${c2}" data-k="${k}" data-c="${it.v}"><img src="${it.img}" alt=""><i>${it.n}</i>${lockHTML(k,it.v)}</button>`;
  $('czGrid').innerHTML=secs.map(s=>(s.t?`<h4 class="czH">${s.t}</h4>`:'')+(s.col?row(s.col).replace('class="czRow"','class="czRow czIn"'):'')+s.list.map(it=>card(s.key,it)).join('')).join('');
  const s0=secs[0],cur=s0.list.find(it=>it.v===CUS[s0.key]);$('czItem').textContent=cur&&cur.n||T.n;$('czSub').textContent=T.n}
$('czTabs').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b){czTab=b.dataset.t;custUI();$('czGrid').scrollTop=0}});
['czCol','czGrid'].forEach(id=>$(id).addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k,v=b.dataset.c;if(LOCKS[k]&&!prBuy(k,v))return;CUS[k]=/^\d+$/.test(v)?+v:v;saveCus()}));
$('crnd').addEventListener('click',()=>{const pk=a=>a[Math.random()*a.length|0],ri=n=>Math.random()*n|0;Object.assign(CUS,{hair:pk(HAIRS),style:ri(HSTY.length),skin:ri(SKIN.length),eye:ri(ESTY.length),eyeC:pk(EYEC),acc:Math.random()<.6?pk(ACC_HEAD):0,accC:pk(ACCC),accF:Math.random()<.3?pk(ACC_FACE):0,accFC:pk(ACCC),accB:Math.random()<.35?pk(ACC_BODY):0,accBC:pk(ACCC),pat:ri(JPAT.length),patC:pk(PATC),shC:pk(SHC),shoeC:pk(SHOC),shoe:ri(FSTY.length),cel:ri(CEL.length),top:ri(TOPS.length),bot:ri(BOTS.length)});prFix();saveCus()});
$('czOk').addEventListener('click',()=>scr('home'));$('czBack').addEventListener('click',()=>scr('home'));
{let dx=null;$('cz').addEventListener('pointerdown',e=>{if(!e.target.closest('.czR,button,input'))dx=e.clientX});
 addEventListener('pointermove',e=>{if(dx!=null){custRot+=(e.clientX-dx)*.012;dx=e.clientX}});addEventListener('pointerup',()=>dx=null)}

// miniatura del color del remate cargado: rayo sobre fondo
function pwThumb(i){const P=PWC[i],c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),hx=n=>'#'+n.toString(16).padStart(6,'0');
  x.fillStyle=P.dark?'#14040a':'#101633';x.fillRect(0,0,128,128);const pts=[[70,8],[48,58],[68,60],[40,120],[92,48],[70,46],[86,8]];
  x.shadowColor=hx(P.glow);x.shadowBlur=22;x.fillStyle=hx(P.glow);x.beginPath();pts.forEach(([a,b],k)=>k?x.lineTo(a,b):x.moveTo(a,b));x.fill();
  x.shadowBlur=0;x.fillStyle=hx(P.core);x.save();x.translate(64,64);x.scale(.6,.6);x.translate(-64,-64);x.beginPath();pts.forEach(([a,b],k)=>k?x.lineTo(a,b):x.moveTo(a,b));x.fill();x.restore();
  if(P.dark){x.strokeStyle='#ff1030';x.lineWidth=3;[[10,30,40,50],[90,100,120,80],[20,100,44,88]].forEach(([a,b,cc,d])=>{x.beginPath();x.moveTo(a,b);x.lineTo(cc,d);x.stroke()})}
  x.strokeStyle=hx(P.ring);x.lineWidth=5;x.beginPath();x.ellipse(64,112,40,9,0,0,7);x.stroke();return c.toDataURL()}
