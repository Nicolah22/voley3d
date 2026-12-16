// ================= ¡A JUGAR! (elegir modo con tarjetas) =================
const MODES=[
 {g:'sala',t:'Cancha 3 vs 3',d:'El clásico: rápido y con mucha acción',tags:[['Clásico','m'],['3 vs 3','m'],['En línea','o']],ar:'coliseo',c:['#ff5ab4','#7a3cff']},
 {g:'grande',t:'Cancha grande',d:'3 vs 3 con mucho espacio que cubrir',tags:[['Nuevo','m'],['3 vs 3','m'],['En línea','o']],ar:'azotea',c:['#ff9a3c','#ff4f6d']},
 {g:'cuatro',t:'4 vs 4',d:'Un jugador más por equipo',tags:[['Equipo','m'],['4 vs 4','m'],['En línea','o']],ar:'gimnasio',c:['#3fd0ff','#3a6df0']},
 {g:'seis',t:'6 vs 6',d:'Como el voley de verdad, cancha gigante',tags:[['Especial','m'],['6 vs 6','m'],['En línea','o']],ar:'noche',c:['#7cf29a','#1f8a8a']},
 {g:'playa',t:'Playa 2 vs 2',d:'Arena, sol y mucho viento',tags:[['Playa','m'],['2 vs 2','m'],['En línea','o']],ar:'playa',c:['#ffd23f','#ff8a3c']}];
const ARTAG={pabellon:[['Profesional','m'],['Hinchadas','o']],estadio:[['Miles de fans','m'],['Reflectores','o']],coliseo:[['Público','m'],['Clásico','o']],gimnasio:[['Bajo techo','m'],['Madera','o']],noche:[['Noche','m'],['Luces','o']],azotea:[['Atardecer','m'],['Ciudad','o']],playa:[['Sol','m'],['Arena','o']],atardecer:[['Atardecer','m'],['Mar','o']]};
const ARDESC={pabellon:'Pabellón profesional bajo techo: cancha naranja, zona verde agua y la hinchada con los colores de cada equipo',estadio:'Estadio lleno de noche, con reflectores y pantallas gigantes',coliseo:'Gimnasio de colegio con escenario',gimnasio:'Piso de madera y tableros de basket',noche:'Postes de luz y la ciudad encendida',azotea:'En lo alto de un edificio al atardecer',playa:'Arena, palmeras y sombrillas',atardecer:'El sol cayendo sobre el mar'};
const ARC={pabellon:['#e98a6c','#2fb3a4'],estadio:['#2a66c9','#0a1030'],coliseo:['#5f7bff','#2a3a9a'],gimnasio:['#ffb15c','#c86a1e'],noche:['#3a4f9a','#121a40'],azotea:['#ff8a6b','#7a3ca8'],playa:['#7fd6ff','#ffcf6b'],atardecer:['#ff9a6b','#5a4fc4']};
const MART={};let martBusy=false;
const mRT=new THREE.WebGLRenderTarget(420,300),mCam=new THREE.PerspectiveCamera(42,420/300,.1,200),mPix=new Uint8Array(420*300*4),mCv=document.createElement('canvas');mCv.width=420;mCv.height=300;
// foto de la cancha de cada modo (con sus jugadores y su escenario)
function modeArt(M){const ak=arenaKey(M.g),a0=ARN[ak],g0=GAME;ARN[ak]=M.ar;setGame(M.g);setForm(0,FL(M.g)[0]);setForm(1,FL(M.g)[0]);
  ALL.forEach(p=>{if(!p.out){p.pos.copy(p.base);p.g.position.set(p.pos.x,0,p.pos.z);p.g.rotation.set(0,p.team?0:Math.PI,0);p.b.rotation.set(0,0,0)}});
  const k=CS,hid=[];[czBg,czPod,RAIN,GUST,selM,arrow,landM,landO,zoneG].forEach(o=>{if(o&&o.visible){hid.push(o);o.visible=false}});
  mCam.position.set(9*k,6.5,13*k);mCam.lookAt(0,.4,1.5*k);renderer.setRenderTarget(mRT);renderer.clear();renderer.render(scene,mCam);renderer.readRenderTargetPixels(mRT,0,0,420,300,mPix);renderer.setRenderTarget(null);
  hid.forEach(o=>o.visible=true);ARN[ak]=a0;
  const x=mCv.getContext('2d'),im=x.createImageData(420,300);for(let y=0;y<300;y++)im.data.set(mPix.subarray((299-y)*1680,(300-y)*1680),y*1680);x.putImageData(im,0,0);
  return mCv.toDataURL('image/jpeg',.85)}
// tarjetas: en "modes" se elige el modo; en "arenas", el escenario de ese modo
function modesUI(){const tg=([n,c])=>`<span class="mtag ${c}">${n}</span>`,ar=SCR==='arenas',ak=arenaKey(menuGame);
  $('mzTitle').textContent=ar?'¡ELIGE ESCENARIO!':'¡A JUGAR!';$('mzSub').textContent=ar?'Escenarios · '+GCFG[menuGame].n:'Modos de juego';document.querySelector('#mz .mzDisc').style.display=ar?'none':'';
  const items=ar?ARENAS[ak].map(([a,n])=>({k:menuGame+'|'+a,M:{g:menuGame,ar:a},v:a,t:n,d:ARDESC[a],tags:ARTAG[a],c:ARC[a],sel:ARN[ak]===a})):MODES.map(M=>({k:M.g,M,v:M.g,t:M.t,d:M.d,tags:M.tags,c:M.c,sel:menuGame===M.g}));
  $('mzCards').innerHTML=items.map(it=>`<button class="mcard ${it.sel?'sel':''}" data-mv="${it.v}" data-mk="${it.k}" style="--c1:${it.c[0]};--c2:${it.c[1]}"><div class="mart"${MART[it.k]?` style="background-image:url(${MART[it.k]})"`:''}></div><div class="mtags">${it.tags.map(tg).join('')}</div><div class="mtit"><b>${it.t}</b><small>${it.d}</small></div></button>`).join('');
  const todo=items.filter(it=>!MART[it.k]);if(!martBusy&&todo.length){martBusy=true;let i=0;const next=()=>{const it=todo[i++];if(!it){martBusy=false;menuPreview();return}
    if(!MART[it.k]){MART[it.k]=modeArt(it.M);const el=document.querySelector(`.mcard[data-mk="${it.k}"] .mart`);if(el)el.style.backgroundImage=`url(${MART[it.k]})`}requestAnimationFrame(next)};requestAnimationFrame(next)}}
$('mzCards').addEventListener('click',e=>{const b=e.target.closest('[data-mv]');if(!b)return;
  if(SCR==='arenas'){ARN[arenaKey(menuGame)]=b.dataset.mv;try{localStorage.setItem('v3d_arn',JSON.stringify(ARN))}catch(_){}menuPreview();arenaUI();scr('play')}
  else{pickGame(b.dataset.mv);scr('arenas')}});
document.querySelectorAll('#mz [data-mgo]').forEach(b=>b.addEventListener('click',()=>scr(b.dataset.mgo)));
$('mzBack').addEventListener('click',()=>scr(SCR==='arenas'?'modes':'home'));
