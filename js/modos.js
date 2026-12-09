// ================= ¡A JUGAR! (elegir modo con tarjetas) =================
const MODES=[
 {g:'sala',t:'Cancha 3 vs 3',d:'El clásico: rápido y con mucha acción',tags:[['Clásico','m'],['3 vs 3','m'],['En línea','o']],ar:'coliseo',c:['#ff5ab4','#7a3cff']},
 {g:'grande',t:'Cancha grande',d:'3 vs 3 con mucho espacio que cubrir',tags:[['Nuevo','m'],['3 vs 3','m'],['En línea','o']],ar:'azotea',c:['#ff9a3c','#ff4f6d']},
 {g:'cuatro',t:'4 vs 4',d:'Un jugador más por equipo',tags:[['Equipo','m'],['4 vs 4','m'],['En línea','o']],ar:'gimnasio',c:['#3fd0ff','#3a6df0']},
 {g:'seis',t:'6 vs 6',d:'Como el voley de verdad, cancha gigante',tags:[['Especial','m'],['6 vs 6','m'],['En línea','o']],ar:'noche',c:['#7cf29a','#1f8a8a']},
 {g:'playa',t:'Playa 2 vs 2',d:'Arena, sol y mucho viento',tags:[['Playa','m'],['2 vs 2','m'],['En línea','o']],ar:'playa',c:['#ffd23f','#ff8a3c']}];
const MART={};let martBusy=false;
const mRT=new THREE.WebGLRenderTarget(420,300),mCam=new THREE.PerspectiveCamera(42,420/300,.1,200),mPix=new Uint8Array(420*300*4),mCv=document.createElement('canvas');mCv.width=420;mCv.height=300;
// foto de la cancha de cada modo (con sus jugadores y su escenario)
function modeArt(M){const ak=arenaKey(M.g),a0=ARN[ak],g0=GAME;ARN[ak]=M.ar;setGame(M.g);setForm(0,FL(M.g)[0]);setForm(1,FL(M.g)[0]);
  ALL.forEach(p=>{if(!p.out){p.pos.copy(p.base);p.g.position.set(p.pos.x,0,p.pos.z);p.g.rotation.set(0,p.team?0:Math.PI,0)}});
  const k=CS,hid=[];[czBg,czPod,RAIN,GUST,selM,arrow,landM,landO,zoneG].forEach(o=>{if(o&&o.visible){hid.push(o);o.visible=false}});
  mCam.position.set(9*k,6.5,13*k);mCam.lookAt(0,.4,1.5*k);renderer.setRenderTarget(mRT);renderer.clear();renderer.render(scene,mCam);renderer.readRenderTargetPixels(mRT,0,0,420,300,mPix);renderer.setRenderTarget(null);
  hid.forEach(o=>o.visible=true);ARN[ak]=a0;
  const x=mCv.getContext('2d'),im=x.createImageData(420,300);for(let y=0;y<300;y++)im.data.set(mPix.subarray((299-y)*1680,(300-y)*1680),y*1680);x.putImageData(im,0,0);
  return mCv.toDataURL('image/jpeg',.85)}
function modesUI(){const tg=([n,c])=>`<span class="mtag ${c}">${n}</span>`;
  $('mzCards').innerHTML=MODES.map(M=>`<button class="mcard ${menuGame===M.g?'sel':''}" data-mg="${M.g}" style="--c1:${M.c[0]};--c2:${M.c[1]}"><div class="mart"${MART[M.g]?` style="background-image:url(${MART[M.g]})"`:''}></div><div class="mtags">${M.tags.map(tg).join('')}</div><div class="mtit"><b>${M.t}</b><small>${M.d}</small></div></button>`).join('');
  if(!martBusy&&MODES.some(M=>!MART[M.g])){martBusy=true;let i=0;const next=()=>{const M=MODES[i++];if(!M){martBusy=false;menuPreview();return}
    if(!MART[M.g]){MART[M.g]=modeArt(M);const el=document.querySelector(`.mcard[data-mg="${M.g}"] .mart`);if(el)el.style.backgroundImage=`url(${MART[M.g]})`}requestAnimationFrame(next)};requestAnimationFrame(next)}}
$('mzCards').addEventListener('click',e=>{const b=e.target.closest('[data-mg]');if(!b)return;pickGame(b.dataset.mg);scr('play')});
document.querySelectorAll('#mz [data-mgo]').forEach(b=>b.addEventListener('click',()=>scr(b.dataset.mgo)));
$('mzBack').addEventListener('click',()=>scr('home'));
