// ================= ENTRADA LOCAL =================
const inp={x:0,z:0},aimV={x:0,y:0,used:false},keys={};let joyOn=false;
function send(k,v){if(mode==='guest'){if(conn&&conn.open)conn.send({t:'b',k,v})}else if(LH())act(LH(),k,v)}
const joy=$('joy'),knob=$('knob'),jz=$('jz');let jid=null,ox=0,oy=0;
function joyHome(){const[x,y]=typeof joyHomePos==='function'?joyHomePos():[110,innerHeight-120];joy.style.left=x+'px';joy.style.top=y+'px';knob.style.transform=''}
joyHome();addEventListener('resize',()=>{if(jid===null)joyHome()});
jz.addEventListener('pointerdown',e=>{e.preventDefault();if((mode==='guest'?gS.st:st)==='replay'){send('x');return}jid=e.pointerId;ox=e.clientX;oy=e.clientY;joy.style.left=ox+'px';joy.style.top=oy+'px';joyOn=true;try{jz.setPointerCapture(jid)}catch(_){}});
jz.addEventListener('pointermove',e=>{if(e.pointerId!==jid)return;let dx=e.clientX-ox,dy=e.clientY-oy;const l=Math.hypot(dx,dy),m=typeof JR==='function'?JR():55;if(l>m){dx*=m/l;dy*=m/l}
  knob.style.transform=`translate(${dx}px,${dy}px)`;inp.x=dx/m;inp.z=dy/m});
const jEnd=e=>{if(e.pointerId!==jid)return;jid=null;joyOn=false;inp.x=inp.z=0;joyHome()};
jz.addEventListener('pointerup',jEnd);jz.addEventListener('pointercancel',jEnd);
renderer.domElement.addEventListener('pointerdown',()=>{if((mode==='guest'?gS.st:st)==='replay')send('x')});
const press=(id,fn)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');fn()});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>b.classList.remove('on')))};
press('bJump',()=>send('j'));press('bDash',()=>send('d'));press('bSp',()=>send('sp'));press('bAsk',()=>send('ask'));
$('emoB').addEventListener('click',e=>{e.stopPropagation();$('emoBar').classList.toggle('on')});
$('emoBar').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;send('emo',+b.dataset.e);$('emoBar').classList.remove('on')});
// GOLPE: mantener = cargar, arrastrar = apuntar, soltar = saltar/rematar
{const b=$('bHit'),k=$('aimK');let hid=null,hx=0,hy=0;
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');hid=e.pointerId;hx=e.clientX;hy=e.clientY;aimV.x=aimV.y=0;aimV.used=false;try{b.setPointerCapture(hid)}catch(_){}
   send('hd',mode==='guest'&&gS.v&&gS.v.sv!=null?gMeter:undefined)});
 b.addEventListener('pointermove',e=>{if(e.pointerId!==hid)return;let dx=e.clientX-hx,dy=e.clientY-hy;const l=Math.hypot(dx,dy),m=70;if(l>m){dx*=m/l;dy*=m/l}
   aimV.x=dx/m;aimV.y=dy/m;if(l>16){aimV.used=true;k.style.display='block';k.style.left=(hx+dx)+'px';k.style.top=(hy+dy)+'px'}});
 const up=e=>{if(e.pointerId!==hid)return;hid=null;b.classList.remove('on');k.style.display='none';send('hu')};
 b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);}
document.querySelectorAll('.kinds button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();send('k',b.dataset.k)}));
document.querySelectorAll('#fbar [data-f]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();send('f',b.dataset.f)}));
document.querySelectorAll('#fbar [data-s]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();send('s',+b.dataset.s)}));
// ---- TECLADO (computador), teclas configurables ----
const KDEF={up:'w',down:'s',left:'a',right:'d',hit:'j',jump:' ',dash:'shift',aup:'arrowup',adown:'arrowdown',aleft:'arrowleft',aright:'arrowright',s1:'1',s2:'2',s3:'3',sp:'e',ask:'q',e1:'z',e2:'x',e3:'c',e4:'v',pause:'escape'};
const KLAB={up:'Moverse adelante',down:'Moverse atrás',left:'Moverse a la izquierda',right:'Moverse a la derecha',hit:'GOLPE (mantener = cargar)',jump:'Salto / bloqueo',dash:'Dash',sp:'Golpe especial ⚡',ask:'Pedir la pelota 🙋',e1:'Emote 🎉',e2:'Emote 👏',e3:'Emote 😜',e4:'Emote 😠',
  aup:'Apuntar/colocar ↑ (rápida, fondo)',adown:'Apuntar/colocar ↓ (pipe, corto)',aleft:'Apuntar/colocar ←',aright:'Apuntar/colocar →',s1:'Saque fuerte',s2:'Saque pasito',s3:'Saque globo',pause:'Pausa'};
let KEYS={...KDEF};try{Object.assign(KEYS,JSON.parse(localStorage.getItem('v3d_keys')||'{}'))}catch(e){}
const kName=k=>({' ':'Espacio',arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',escape:'Esc',shift:'Shift',control:'Ctrl',alt:'Alt',enter:'Enter',tab:'Tab',backspace:'Borrar'})[k]||(k.length===1?k.toUpperCase():k[0].toUpperCase()+k.slice(1));
const KD={};let rebind=null;
const actOf=k=>{for(const a in KEYS)if(KEYS[a]===k)return a;return null};
function kbMode(on){document.body.classList.toggle('kb',on)}
// computador sin pantalla táctil: desde el inicio se usan teclas (sin botones en pantalla); si tocan la pantalla vuelven los botones
try{if(!(navigator.maxTouchPoints>0)&&!('ontouchstart' in window)&&!matchMedia('(any-pointer:coarse)').matches)kbMode(true)}catch(e){}
function keyAxes(){if(!joyOn){inp.x=(KD.right?1:0)-(KD.left?1:0);inp.z=(KD.down?1:0)-(KD.up?1:0)}
  const ax=(KD.aright?1:0)-(KD.aleft?1:0),ay=(KD.adown?1:0)-(KD.aup?1:0);if(ax||ay){aimV.x=ax;aimV.y=ay;aimV.used=true}}
function keysUI(){$('keyl').innerHTML=Object.keys(KDEF).map(a=>`<div class="kr"><span>${KLAB[a]}</span><button class="sm kb2${rebind===a?' on':''}" data-k="${a}">${rebind===a?'Presiona una tecla…':esc(kName(KEYS[a]))}</button></div>`).join('');
  const t=`${kName(KEYS.up)}${kName(KEYS.left)}${kName(KEYS.down)}${kName(KEYS.right)} moverse · ${kName(KEYS.hit)} o clic golpe · mouse apuntar · ${kName(KEYS.jump)} salto · ${kName(KEYS.dash)} dash · ${kName(KEYS.aup)}${kName(KEYS.aleft)}${kName(KEYS.adown)}${kName(KEYS.aright)} apuntar/colocar · ${kName(KEYS.pause)} pausa`;
  $('kbl').textContent=t;document.querySelectorAll('.kbhint').forEach(e=>e.textContent='PC: '+t)}
$('keyl').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;rebind=b.dataset.k;keysUI()});
$('keyr').addEventListener('click',()=>{KEYS={...KDEF};rebind=null;try{localStorage.removeItem('v3d_keys')}catch(e){}keysUI()});
const typing=e=>{const t=e.target;return !!(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))};// escribiendo en una caja: las teclas no son controles del juego
addEventListener('keydown',e=>{if(typing(e))return;const k=e.key.toLowerCase();
  if(rebind){e.preventDefault();const old=KEYS[rebind],other=actOf(k);if(other&&other!==rebind)KEYS[other]=old;KEYS[rebind]=k;rebind=null;try{localStorage.setItem('v3d_keys',JSON.stringify(KEYS))}catch(err){}keysUI();return}
  if(k==='enter'&&$('ov').style.display!=='none'&&mode==='menu'&&SCR==='play'){startCPU();return}
  const a=actOf(k);if(!a)return;e.preventDefault();kbMode(true);
  if(e.repeat&&a!=='up'&&a!=='down'&&a!=='left'&&a!=='right')return;KD[a]=true;
  if(a==='hit'){const held=KD.aup||KD.adown||KD.aleft||KD.aright;if(!held){aimV.used=false;aimV.x=aimV.y=0}else keyAxes();send('hd',mode==='guest'&&gS.v&&gS.v.sv!=null?gMeter:undefined)}
  else if(a==='jump')send('j');else if(a==='dash')send('d');else if(a==='sp')send('sp');else if(a==='ask')send('ask');else if(/^e[1-4]$/.test(a))send('emo',+a[1]-1);
  else if(a==='s1')send('k','fuerte');else if(a==='s2')send('k','suave');else if(a==='s3')send('k','globo');
  else if(a==='pause'){if($('pm').style.display==='grid')$('pmC').click();else if($('pauseB').style.display==='block')$('pauseB').click()}
  keyAxes()});
addEventListener('keyup',e=>{if(typing(e))return;const k=e.key.toLowerCase(),a=actOf(k);if(!a)return;KD[a]=false;if(a==='hit')send('hu');keyAxes()});
addEventListener('blur',()=>{for(const a in KD){if(KD[a]&&a==='hit')send('hu');KD[a]=false}keyAxes()});
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')kbMode(false)},{passive:true});
// ---- computador: el mouse apunta y el clic izquierdo es GOLPE (recibir, colocar, rematar y sacar, igual que la tecla) ----
const MA={x:0,y:0,on:false,down:false};
const inGame=()=>mode!=='menu'&&$('ov').style.display==='none'&&$('pm').style.display!=='grid'&&!(tut&&tut.hold);
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;MA.x=e.clientX/innerWidth*2-1;MA.y=-(e.clientY/innerHeight)*2+1;MA.on=true},{passive:true});
addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||!inGame())return;const t=e.target;if(t&&t.closest&&t.closest('button,a,input,#tut,#tutM,#hud,#pm,#ov'))return;
  if(!document.body.classList.contains('kb'))return;MA.down=true;KD.hit=true;const held=KD.aup||KD.adown||KD.aleft||KD.aright;if(!held){aimV.used=false;aimV.x=aimV.y=0}else keyAxes();send('hd',mode==='guest'&&gS.v&&gS.v.sv!=null?gMeter:undefined)});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'||e.button!==0||!MA.down)return;MA.down=false;KD.hit=false;send('hu')});
addEventListener('contextmenu',e=>{if(inGame()&&document.body.classList.contains('kb'))e.preventDefault()});
// punto de la cancha bajo el mouse → dirección de apuntado (la misma que usan las flechas o el dedo)
const _rc=new THREE.Raycaster(),_pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),_hp=new THREE.Vector3(),_mv=new THREE.Vector2();
function mouseAim(h){if(!MA.on||!h||!h.p||KD.aup||KD.adown||KD.aleft||KD.aright||!document.body.classList.contains('kb'))return false;
  _mv.set(MA.x,MA.y);_rc.setFromCamera(_mv,cam);if(!_rc.ray.intersectPlane(_pl,_hp))return false;W.worldToLocal(_hp);
  const t=h.team,sg=t?-1:1;if(-sg*_hp.z<.3)return false;// solo cuenta si el mouse está en la cancha rival
  aimV.x=clamp(lx(t,_hp.x)/4.3,-1,1);aimV.y=clamp((5.5-Math.abs(_hp.z))/4,-1,1);aimV.used=true;return true}
keysUI();
document.addEventListener('contextmenu',e=>e.preventDefault());


