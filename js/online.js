// ================= EN LÍNEA (PeerJS) =================
// El anfitrión simula el partido; cada invitado se conecta a él (estrella). Hasta 6 en cancha, 4 en playa.
let peer=null,conn=null,uconn=null;const gS={c:null,st:'menu',sc:[0,0],ss:[0,0],sn:1,mn:1,v:null};
let prefTeam=-1;
const GUESTS=[];let nextHid=1,pingMs=null,joinTimer=0,lastCode='';
function nstat(t){$('nstat').textContent=t;$('rNote').textContent=t}
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']},
  {urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}]};
function peerOpts(){const ps=Q.get('ps');const o={config:ICE,debug:0};if(ps){const [host,port]=ps.split(':');Object.assign(o,{host,port:+port,path:'/',secure:false})}return o}
function keepAlive(){if(peer&&!peer.destroyed&&peer.disconnected){try{peer.reconnect()}catch(e){}}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)keepAlive()});setInterval(keepAlive,3000);
function newCode(){const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<6;i++)s+=a[Math.random()*a.length|0];return s}
// el modo en línea solo funciona en la página real (o la APK). Dentro de la vista de Claude se bloquea la conexión
const SITE='https://nicolah22.github.io/voley3d/';
const netHostOK=()=>/nicolah22\.github\.io$|^localhost$|^127\.0\.0\.1$|^$/.test(location.hostname)||location.protocol==='file:';
function netOK(){if(!navigator.onLine){nstat('Sin internet: puedes jugar contra la CPU, el torneo, entrenar o el tutorial.');return false}
  if(!netHostOK()){nstat('Para jugar en línea abre el juego en nicolah22.github.io/voley3d o en la APK: aquí dentro no se puede conectar con tus amigos.');try{window.open(SITE,'_blank')}catch(e){}return false}
  if(!window.Peer){if(window.loadPeer)loadPeer();nstat('Cargando el modo en línea… espera un segundo y vuelve a tocar.');return false}return true}
function netAll(m){GUESTS.forEach(gu=>{if(gu.c&&gu.c.open)try{gu.c.send(m)}catch(e){}})}
const maxPer=()=>NOF(menuGame);
// ---- sala de espera (pantalla completa) ----
let LOBPS=[],LOBG={g:'sala',fm:[3,15]};
function lobbyList(){return HU.filter(h=>h.active).map(h=>({id:h.id,n:h.cus&&h.cus.name||'Jugador',t:h.team,s:h.slot,f:h.form,cap:isCap(h)?1:0,rd:h.local||h.ready?1:0,j:h.cus&&h.cus.jersey||'',nu:h.cus?h.cus.num:'',hs:h.local?1:0}))}
function lobbyChanged(){if(!lobby||lobby.role!=='host'){return}LOBPS=lobbyList();LOBG={g:menuGame,fm:[fmt.n,fmt.pts],sv:SRVM,tm:TORM?1:0,ra:RAST};
  netAll({t:'lob',ps:LOBPS,g:menuGame,fm:LOBG.fm,sv:SRVM,tm:TORM?1:0,ra:RAST,code:lobby.code,qm:lobby.qm?1:0});renderLobby();looksKey=''}
const fmtTxt=fm=>fm[0]===1?'1 set a '+fm[1]:'3 sets a '+fm[1];
function renderLobby(){if(!lobby)return;const me=LOBPS.find(p=>p.id===MYHID),pl=LOBG.g==='playa',mx=NOF(LOBG.g),F=FORMS[FL(LOBG.g)[0]];
  $('rTitle').textContent=lobby.qm?'Partida rápida':'Partida personalizada';
  $('rMode').textContent=(GCFG[LOBG.g]||GCFG.sala).n+(LOBG.tm?'':' · '+fmtTxt(LOBG.fm))+(LOBG.sv==='real'?' · rotación real':'')+(LOBG.tm?' · 🏆 Torneo vs CPU':'')+(LOBG.ra==='pro'?' · 🎯 Recepción Pro':'');
  $('rCode').textContent=lobby.qm?'—':(lobby.code||'····');$('rCopy').style.visibility=$('rShare').style.visibility=lobby.qm?'hidden':'visible';
  $('rCount').textContent=LOBPS.length+'/'+mx*2;
  $('rList').innerHTML=[0,1].map(t=>{const ps=LOBPS.filter(p=>p.t===t),capF=(ps.find(q=>q.cap)||{}).f;
    const rows=ps.map(p=>`<div class="rp ${p.id===MYHID?'me':''}"><div class="rav" style="background:${p.j||(t?'#ff8a7a':'#8fd3f5')}">${p.hs?'<i>♛</i>':''}${esc(p.nu)}</div><span class="rn">${esc(p.n)}${p.id===MYHID?' (tú)':''}</span><span class="rpos">${(pl?F:FORMS[capF]&&FL(LOBG.g).includes(capF)?FORMS[capF]:F).pos[p.s]||''}</span><span class="rok ${p.rd?'on':''}">✓</span></div>`);
    for(let i=ps.length;i<mx;i++)rows.push('<div class="rp empty">Lugar libre · lo juega la IA</div>');
    return `<div class="rteam"><i class="dot ${t?'b':'a'}"></i>${t?'Equipo rojo':'Equipo azul'}</div>`+rows.join('')}).join('');
  $('tmA').classList.toggle('sel',!!me&&me.t===0);$('tmB').classList.toggle('sel',!!me&&me.t===1);
  document.querySelectorAll('#rPos [data-rs]').forEach(b=>{const l=(pl?F:FORMS[(LOBPS.find(q=>me&&q.t===me.t&&q.cap)||{}).f||'Y']||F).pos[+b.dataset.rs];b.textContent=l||'';b.style.display=l?'':'none';b.classList.toggle('sel',!!me&&me.s===+b.dataset.rs)});
  $('rForm').style.display=!pl&&me&&me.cap?'flex':'none';document.querySelectorAll('#rForm [data-rf]').forEach(b=>b.classList.toggle('sel',!!me&&me.f===b.dataset.rf));
  const n=LOBPS.length,rd=LOBPS.filter(p=>p.rd).length;$('rReady').textContent=rd+'/'+n;
  if(lobby.role==='host'){$('rEdit').style.display=lobby.qm?'none':'';$('rPlay').textContent='Jugar';$('rPlay').className='rb yel';$('rPlay').disabled=n<2||rd<n;
    if(!/equipo (rojo|azul)|lleno/.test($('rNote').textContent)||n<2)nstat(lobby.qm?(n<2?'Buscando rival… deja esta pantalla abierta.':'¡Rival encontrado!'):(n<2?'Sala lista. Comparte el código y espera a que entren.':rd<n?'Esperando a que todos marquen LISTO.':'¡Todos listos! Toca JUGAR.'))}
  else{$('rEdit').style.display='none';const r=me&&me.rd;$('rPlay').disabled=!(conn&&conn.open);$('rPlay').textContent=r?'Listo ✓':'Listo';$('rPlay').className='rb '+(r?'grn':'yel');
    if(!/equipo (rojo|azul)|lleno/.test($('rNote').textContent))nstat(conn&&conn.open?(r?'Esperando a que el anfitrión toque JUGAR.':'Elige equipo y posición, y toca LISTO.'):'Conectando…')}
  $('rPing').textContent=conn&&conn.open&&pingMs!=null?`Señal ${pingMs} ms`:'';
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function showRoom(on){$('room').style.display=on?'flex':'none';if(on){$('ov').style.display='none';renderLobby()}}
function showLobby(role,code,qm){lobby={role,code,qm:!!qm};lastCode=qm?'':code||lastCode;LOBG={g:menuGame,fm:[fmt.n,fmt.pts],sv:SRVM};showRoom(true)}
function leaveLobby(){if(TORM||TOR.solo){torOnlineEnd();TORM=false}lobby=null;pingMs=null;LOBPS=[];GUESTS.forEach(gu=>{try{gu.c&&gu.c.close()}catch(e){}});GUESTS.length=0;
  try{uconn&&uconn.close()}catch(e){}uconn=null;try{conn&&conn.close()}catch(e){}conn=null;try{peer&&peer.destroy()}catch(e){}peer=null;
  if(mode!=='cpu'){mode='menu';HU.length=0}MYHID=0;LT=0;showRoom(false);$('ov').style.display='grid';scr('online');nstat('');menuPreview()}
setInterval(()=>{const ts=performance.now();if(conn&&conn.open)conn.send({t:'ping',ts});},1500);
function roomLink(){return location.origin+location.pathname+'?sala='+lobby.code}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){}
  const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();return ok}
$('rCopy').addEventListener('click',async()=>{if(!lobby||lobby.qm)return;const ok=await copyText(lobby.code);nstat(ok?'Código copiado: '+lobby.code:'Cópialo a mano: '+lobby.code)});
$('rShare').addEventListener('click',async()=>{if(!lobby||lobby.qm)return;const url=roomLink(),text='¡Juguemos Voley 3D! Código de sala: '+lobby.code;
  if(navigator.share){try{await navigator.share({title:'Voley 3D',text,url})}catch(e){}return}
  const ok=await copyText(text+' '+url);nstat(ok?'Invitación copiada, pégala en el chat':'No se pudo copiar')});
$('rBack').addEventListener('click',leaveLobby);
$('rPlay').addEventListener('click',()=>{if(!lobby)return;
  if(lobby.role==='host'){if(TORM){if(LOBPS.every(p=>p.rd)){initAudio();TOR.last=null;$('room').style.display='none';torPlay()}}else if(LOBPS.length>1&&LOBPS.every(p=>p.rd)){initAudio();startHostMatch()}}
  else{const me=LOBPS.find(p=>p.id===MYHID);lobbyAct('ready',!(me&&me.rd))}});
$('tmA').addEventListener('click',()=>lobbyAct('team',0));$('tmB').addEventListener('click',()=>lobbyAct('team',1));
document.querySelectorAll('#rPos [data-rs]').forEach(b=>b.addEventListener('click',()=>{menuSlot=+b.dataset.rs;lobbyAct('s',+b.dataset.rs)}));
document.querySelectorAll('#rForm [data-rf]').forEach(b=>b.addEventListener('click',()=>{menuForm=b.dataset.rf;lobbyAct('f',b.dataset.rf)}));
// editar (solo anfitrión)
let edG='sala',edM='3-15';
let edS='turnos',edT=0;
function edUI(){document.querySelectorAll('[data-ety]').forEach(b=>b.classList.toggle('sel',+b.dataset.ety===edT));document.querySelectorAll('[data-esv]').forEach(b=>b.classList.toggle('sel',b.dataset.esv===edS));document.querySelectorAll('[data-eg]').forEach(b=>b.classList.toggle('sel',b.dataset.eg===edG));document.querySelectorAll('[data-em]').forEach(b=>b.classList.toggle('sel',b.dataset.em===edM))}
$('rEdit').addEventListener('click',()=>{edS=SRVM;edT=TORM?1:0;edG=menuGame;edM=fmt.n+'-'+fmt.pts;$('rEditN').textContent='';edUI();$('rEditM').style.display='grid'});
document.querySelectorAll('[data-eg]').forEach(b=>b.addEventListener('click',()=>{edG=b.dataset.eg;edUI()}));
document.querySelectorAll('[data-em]').forEach(b=>b.addEventListener('click',()=>{edM=b.dataset.em;edUI()}));
document.querySelectorAll('[data-esv]').forEach(b=>b.addEventListener('click',()=>{edS=b.dataset.esv;edUI()}));
document.querySelectorAll('[data-ety]').forEach(b=>b.addEventListener('click',()=>{edT=+b.dataset.ety;edUI()}));
$('rEditX').addEventListener('click',()=>$('rEditM').style.display='none');
$('rEditOk').addEventListener('click',()=>{if(humansOf(0).length>NOF(edG)||humansOf(1).length>NOF(edG)){$('rEditN').textContent='En '+GCFG[edG].n+' caben máximo '+NOF(edG)+' por equipo: que alguien cambie de equipo o salga.';return}
  const [n,p]=edM.split('-').map(Number);fmt={n,pts:p};document.querySelectorAll('#opts2 [data-m]').forEach(x=>x.classList.toggle('sel',x.dataset.m===edM));
  SRVM=edS;try{localStorage.setItem('v3d_srvm',SRVM)}catch(e){}srvUI();if(edG!==menuGame)pickGame(edG);if(!!edT!==TORM&&!setTorM(!!edT)){$('rEditN').textContent='Para el torneo todos van en el equipo azul: hay demasiados jugadores.';return}$('rEditM').style.display='none';lobbyChanged()});
document.querySelectorAll('#pteam [data-t]').forEach(b=>b.addEventListener('click',()=>{prefTeam=+b.dataset.t;document.querySelectorAll('#pteam [data-t]').forEach(x=>x.classList.toggle('sel',x===b))}));
function lobbyAct(k,v){if(!lobby)return;if(lobby.role==='host'){const me=LH();if(me)act(me,k,v)}else if(conn&&conn.open)conn.send({t:'b',k,v})}
addEventListener('pointerdown',()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}},{passive:true});

// ---- ANFITRIÓN ----
function hostSetup(code,qm,onFail){st='menu';B.on=false;if(peer)try{peer.destroy()}catch(e){}conn=null;GUESTS.length=0;HU.length=0;nextHid=1;MYHID=0;LT=0;
  if(qm)TORM=false;if(TORM&&menuGame==='playa')pickGame('sala');
  const me=mkH(prefTeam===1&&!TORM?1:0,true,0);me.cus=CUS;me.slot=Math.min(menuSlot,NOF(menuGame)-1);me.form=menuForm;me.cid=MYCID;HU.push(me);
  showLobby('host',null,qm);if(!qm)nstat('Abriendo la sala…');if(TORM)torOnlineInit();
  peer=new Peer((qm?'vly3d-qm-':'vly3d-')+code,peerOpts());
  peer.on('open',()=>{lobby.code=code;lastCode=qm?'':code;if(!qm)nstat('Sala lista: comparte el código con tus amigos');lobbyChanged()});
  peer.on('disconnected',()=>{nstat('Reconectando la sala…');setTimeout(keepAlive,500)});
  peer.on('connection',c=>{const md=c.metadata||{};
    if(md.ch==='u'){const gu=GUESTS.find(x=>x.cid===md.cid);if(gu){gu.u=c;c.on('data',d=>hostData(gu,d))}else c.close();return}
    c.on('data',d=>{if(d&&d.t==='join')hostJoin(c,d);else{const gu=GUESTS.find(x=>x.c===c);if(gu)hostData(gu,d)}});
    c.on('close',()=>hostLeft(c));c.on('error',()=>{});
  });
  peer.on('error',e=>{if(e.type==='unavailable-id'){if(onFail)onFail();else $('mk').click();return}
    if(e.type==='network'||e.type==='server-error'||e.type==='socket-error'){nstat('Se perdió la conexión con el servidor, reintentando…');setTimeout(keepAlive,1500);return}
    if(e.type==='peer-unavailable')return;
    nstat('Error de conexión ('+e.type+'). Si estás en el chat de Claude, abre nicolah22.github.io/voley3d')});
}
function hostJoin(c,d){
  // ¿vuelve alguien que se cayó? (mismo celular)
  const old=HU.find(h=>h.cid===d.cid&&!h.local);
  if(old&&(mode==='host'||st!=='menu')){const gu0=GUESTS.find(x=>x.h===old);if(gu0&&gu0.c&&gu0.c!==c)try{gu0.c.close()}catch(e){}
    const gu={c,u:null,h:old,cid:d.cid,seen:performance.now()};GUESTS.splice(GUESTS.indexOf(gu0)>=0?GUESTS.indexOf(gu0):GUESTS.length,1,gu);old.active=true;if(d.cus)old.cus=d.cus;bindHumans();looksKey='';
    c.send({t:'hi',hid:old.id,team:old.team});c.send({t:'go',g:GAME,a:ARN[arenaKey(GAME)]});fx('nt','✅ '+(old.cus&&old.cus.name||'Un jugador')+' volvió a la partida',1);return}
  if(mode==='host'){c.send({t:'busy',why:'El partido ya empezó.'});setTimeout(()=>c.close(),300);return}
  const n=HU.filter(h=>h.active).length,cap=lobby&&lobby.qm?2:TORM?maxPer():maxPer()*2;
  if(n>=cap){c.send({t:'busy',why:'La sala está llena.'});setTimeout(()=>c.close(),300);return}
  const auto=humansOf(0).length<=humansOf(1).length&&!(lobby&&lobby.qm)?0:1,t=(d.team===0||d.team===1)&&!(lobby&&lobby.qm)?d.team:auto,team=TORM?0:humansOf(t).length<maxPer()?t:1-t;
  const used=humansOf(team).map(x=>x.slot),h=mkH(team,false,nextHid++);h.cid=d.cid;h.cus=d.cus||null;h.form=d.form||'Y';
  h.slot=[d.slot,1,0,2,3,4,5].find(s=>s!=null&&!used.includes(s)&&s<NOF(menuGame));HU.push(h);
  const gu={c,u:null,h,cid:d.cid,seen:performance.now()};GUESTS.push(gu);c.send({t:'hi',hid:h.id,team});lobbyChanged();
  if(lobby&&lobby.qm&&HU.filter(x=>x.active).length>=2)setTimeout(()=>{if(lobby&&mode!=='host'&&LOBPS.length>=2){initAudio();startHostMatch()}},1800);
}
function hostLeft(c){const gu=GUESTS.find(x=>x.c===c);if(!gu)return;const h=gu.h;
  if(mode==='host'&&st!=='menu'){h.active=false;bindHumans();T[h.team].forEach(p=>{if(!isH(p))p.tgt=p.base.clone()});looksKey='';
    fx('nt','📴 '+(h.cus&&h.cus.name||'Un jugador')+' se desconectó · lo maneja la IA',0);gu.c=null;gu.u=null}
  else{GUESTS.splice(GUESTS.indexOf(gu),1);HU.splice(HU.indexOf(h),1);lobbyChanged()}}
function hostData(gu,d){if(!d||!d.t)return;const h=gu.h;gu.seen=performance.now();
  if(d.t==='ping'){try{gu.c.send({t:'pong',ts:d.ts})}catch(e){}return}
  if(d.t==='i'){const s=h.team?-1:1;h.inp.x=s*d.x;h.inp.z=s*d.z;h.aim.x=d.ax;h.aim.y=d.ay;if(d.au)h.aimUsed=true;return}
  if(d.t==='b')act(h,d.k,d.v);
}

// ---- INVITADO ----
function guestJoin(id,label,onBusy){if(peer)try{peer.destroy()}catch(e){}conn=null;uconn=null;
  peer=new Peer(undefined,peerOpts());
  peer.on('open',()=>{nstat('Buscando '+label+'…');const c=peer.connect(id,{reliable:true,serialization:'json'});conn=c;
    c.on('open',()=>{clearTimeout(joinTimer);c.send({t:'join',cid:MYCID,cus:CUS,slot:menuSlot,form:menuForm,team:prefTeam});
      try{uconn=peer.connect(id,{reliable:false,serialization:'json',metadata:{ch:'u',cid:MYCID}});uconn.on('data',guestData)}catch(e){uconn=null}renderLobby()});
    c.on('data',d=>{if(d&&d.t==='busy'){if(onBusy){onBusy();return}nstat(d.why+' Toca Salir.');return}guestData(d)});
    c.on('close',guestLost);c.on('error',()=>{});
    clearTimeout(joinTimer);joinTimer=setTimeout(()=>{if(!c.open){if(onBusy){onBusy();return}nstat('No se pudo conectar con la sala. La sala sí existe, pero la red no deja unir los celulares (pasa mucho con datos móviles). Prueben los dos en el mismo wifi, y quien creó la sala debe tener el juego abierto en pantalla.')}},onBusy?7000:15000)});
  peer.on('error',e=>{clearTimeout(joinTimer);if(onBusy&&e.type==='peer-unavailable'){onBusy();return}
    nstat(e.type==='peer-unavailable'?'No encuentro esa sala. Revisa el código y que el anfitrión la tenga abierta.':'Error de conexión ('+e.type+').')});
}
let lastRx=0;
function guestData(d){if(!d||!d.t)return;lastRx=performance.now();
  if(d.t==='note'){nstat(d.m);return}
  if(d.t==='pong'){pingMs=Math.round(performance.now()-d.ts);if(st==='menu'||mode!=='guest')renderLobby();return}
  if(d.t==='hi'){MYHID=d.hid;LT=d.team;return}
  if(d.t==='lob'){LOBPS=d.ps;LOBG={g:d.g||'sala',fm:d.fm||[3,15],sv:d.sv,tm:d.tm,ra:d.ra};const me=d.ps.find(p=>p.id===MYHID);if(me)LT=me.t;if(d.g&&d.g!==menuGame){fromHost=true;pickGame(d.g);fromHost=false}if(lobby&&d.code&&!lobby.qm)lobby.code=d.code;renderLobby();return}
  if(d.t==='lk'){gLooks=d.d;looksKey='';return}
  if(d.t==='s'){if(d.n<=gSnapN)return;gSnapN=d.n;{const cf=d.cf||[],fa=d.fa||[];ALL.forEach(p=>{p.cfull=cf.includes(p.idx);p.farm=fa.includes(p.idx)})}if(d.bl!=null)setBall(d.bl);if(d.wx&&(d.wx[0]!==WXK||d.wx[1]!==WIND)){const ch=d.wx[0]!==WXK;WXK=d.wx[0];WIND=d.wx[1];if(ch)applyArena();updWindUI();$('windI').style.display=WXK==='viento'?'block':'none'}if(d.gm&&d.gm!==GAME)setGame(d.gm);if(d.ar&&d.ar!==ARN[arenaKey(GAME)]){ARN[arenaKey(GAME)]=d.ar;applyArena()}if(d.bf!=null&&!!d.bf!==BFLIP){BFLIP=!!d.bf;applyArena()}gS.c=d.c;gBufPush(d.c);gS.st=d.st;gS.sc=d.sc;gS.ss=d.ss||[0,0];gS.sn=d.sn||1;gS.mn=d.mn||1;gS.v=d.v;if(d.v)LT=d.v.tm;
    if(d.bt){const b=d.bt,same=GB.on&&Math.abs(GB.from.x-b[0])<.01&&Math.abs(GB.from.z-b[2])<.01&&Math.abs(GB.T-b[7])<.01,tt=b[8]+(pingMs||60)/2000;
      if(!same){GB.from.set(b[0],b[1],b[2]);GB.to.set(b[3],b[4],b[5]);GB.h=b[6];GB.T=b[7];GB.t=tt;GB.wob=b[9]||0;GB.wf=b[10]||0;GB.special=!!b[11];GB.brk=b[12]||0;GB.wx=b[13]||0;GB.strong=!!b[14]}else if(Math.abs(GB.t-tt)>.12)GB.t=tt;GB.on=true}else GB.on=false;return}
  if(d.t==='fx'){d.a.forEach(runFx);return}
  if(d.t==='go'){if(d.a)ARN[arenaKey(d.g||'sala')]=d.a;if(d.wx){WXK=d.wx[0];WIND=d.wx[1]}setGame(d.g||'sala');mode='guest';gSnapN=0;$('lb').textContent=d.rv||'RIVAL';hideMenu();showRoom(false);return}
  if(d.t==='room'){mode='menu';gS.st='menu';GB.on=false;showRoom(true);return}
  if(d.t==='tor'){torOnlineInit();Object.assign(TOR,d.s);if(d.show){$('ov').style.display='grid';scr('tour')}return}
  if(d.t==='over'){showOver(d.w===LT,d.sc,d.ss||[0,0],d.mn||1,d.sd)}
}
function guestLost(){const inGame=mode==='guest';conn=null;pingMs=null;try{uconn&&uconn.close()}catch(e){}uconn=null;gSnapN=0;GB.on=false;
  if(inGame){mode='menu';st='menu';showRoom(false);$('ovT').textContent='Se cortó la conexión';$('ovP').textContent='Puedes volver al mismo partido: tu jugador lo maneja la IA mientras tanto.';
    $('ov').style.display='grid';scr('online');
    if(lastCode){$('code').value=lastCode;nstat('Toca Unirse para volver al partido con el código '+lastCode+'.')}lobby=null}
  else if(lobby){nstat('Se cortó la conexión con la sala. Toca Salir e intenta de nuevo.')}}

// si alguien deja de responder (cerró la app, se quedó sin señal) se detecta en pocos segundos
setInterval(()=>{const now=performance.now();
  if(mode==='host'||(lobby&&lobby.role==='host'))GUESTS.slice().forEach(gu=>{if(gu.c&&gu.h.active&&gu.seen&&now-gu.seen>(mode==='host'?5000:9000)){const c=gu.c;try{c.close()}catch(e){}hostLeft(c)}});
  if(mode==='guest'&&lastRx&&now-lastRx>6000){lastRx=0;try{conn&&conn.close()}catch(e){}guestLost()}},1000);
// ---- botones ----
$('mk').addEventListener('click',()=>{if(!netOK())return;scr('create')});
$('mkGo').addEventListener('click',()=>{if(!netOK())return;initAudio();hostSetup(newCode(),false)});
$('mkBack').addEventListener('click',()=>scr('online'));
// sala normal: se crea al instante con los ajustes de siempre
$('mkN').addEventListener('click',()=>{if(!netOK())return;initAudio();const c=s=>{const b=document.querySelector(s);if(b)b.click()};c('#modes [data-g=sala]');c('#opts2 [data-m="3-15"]');c('#opts3 [data-sv=turnos]');c('#owx [data-wx=sol]');c('#otype [data-ty="0"]');c('#oast [data-ra=normal]');hostSetup(newCode(),false)});
$('mkRst').addEventListener('click',()=>{const c=s=>{const b=document.querySelector(s);if(b)b.click()};c('#modes [data-g=sala]');c('#opts2 [data-m="3-15"]');c('#opts3 [data-sv=turnos]');c('#owx [data-wx=sol]');c('#otype [data-ty="0"]');c('#oast [data-ra=normal]');nstat('Valores restablecidos')});
$('jn').addEventListener('click',()=>{if(!netOK())return;const code=$('code').value.trim().toUpperCase();if(code.length<4){nstat('Escribe el código de la sala.');return}
  initAudio();showLobby('guest',code,false);lastCode=code;nstat('Conectando…');guestJoin('vly3d-'+code,'la sala '+code)});
// partida rápida: salas públicas conocidas vly3d-qm-0..7; te unes a una que espere o abres la tuya
$('qm').addEventListener('click',()=>{if(!netOK())return;initAudio();quickTry(0)});
function quickTry(i){if(i>=8){leaveLobby();panel('netp');nstat('No hay partidas libres ahora. Intenta de nuevo en un momento.');return}
  nstat('Buscando partida…');
  hostSetup(String(i),true,()=>{ // ya hay alguien esperando en esa sala: unirse
    if(peer)try{peer.destroy()}catch(e){}HU.length=0;showLobby('guest',null,true);guestJoin('vly3d-qm-'+i,'rival',()=>quickTry(i+1))});
}
// link compartido: ?sala=CODIGO
if(Q.get('sala')){scr('online');$('code').value=Q.get('sala').toUpperCase().slice(0,6);(function w(k){if(window.Peer)$('jn').click();else if(k<20)setTimeout(()=>w(k+1),500)})(0)}

// ayuda de recepción de la sala (la elige quien la crea; los invitados ven lo que manda el anfitrión)
let RAST='normal';
document.querySelectorAll('#oast [data-ra]').forEach(b=>b.addEventListener('click',()=>{RAST=b.dataset.ra;document.querySelectorAll('#oast [data-ra]').forEach(x=>x.classList.toggle('sel',x===b));if(lobby&&lobby.role==='host')lobbyChanged()}));
