// ================= TORNEO Y ENTRENAMIENTO LIBRE =================
// ---- equipos de la CPU para Torneo y Liga (salen al azar para no jugar siempre contra los mismos) ----
const TEAMS=[{rival:'Tiburones',e:'🦈',col:'#3fbf7f',alt:'#1f6f4a'},{rival:'Rayos',e:'⚡',col:'#ffd23f',alt:'#2b2b3a'},{rival:'Dragones',e:'🐉',col:'#e0413a',alt:'#7a1020'},
  {rival:'Halcones',e:'🦅',col:'#9b6bff',alt:'#4b2aa8'},{rival:'Volcanes',e:'🌋',col:'#ff7a3c',alt:'#5a2210'},{rival:'Lobos',e:'🐺',col:'#7d8ea3',alt:'#2c3440'},
  {rival:'Panteras',e:'🐆',col:'#2b2b3a',alt:'#ffd23f'},{rival:'Tormenta',e:'🌪️',col:'#4dabf7',alt:'#14406b'},{rival:'Cometas',e:'☄️',col:'#ff4d9d',alt:'#6b1440'},
  {rival:'Osos',e:'🐻',col:'#9a6234',alt:'#f1e3c8'},{rival:'Leones',e:'🦁',col:'#f2a33a',alt:'#6b3a0a'},{rival:'Delfines',e:'🐬',col:'#22b8cf',alt:'#ffffff'},
  {rival:'Fénix',e:'🔥',col:'#ff5722',alt:'#ffd23f'},{rival:'Toros',e:'🐂',col:'#a61e2d',alt:'#f1f3f5'},{rival:'Zorros',e:'🦊',col:'#e8590c',alt:'#ffffff'},
  {rival:'Búhos',e:'🦉',col:'#5f3dc4',alt:'#e5dbff'},{rival:'Cocodrilos',e:'🐊',col:'#2f9e44',alt:'#d3f9d8'},{rival:'Ninjas',e:'🥷',col:'#1b1b1b',alt:'#e0413a'},
  {rival:'Robots',e:'🤖',col:'#adb5bd',alt:'#1971c2'},{rival:'Pingüinos',e:'🐧',col:'#f1f3f5',alt:'#1b1b1b'}];
// colores para tu equipo en Torneo y Liga
const MYCOLS=['#8fd3f5','#2f6fd6','#1f2f6b','#22b8cf','#20c9b5','#3fbf7f','#9be15d','#ffd23f','#f2a33a','#ff8c2a','#e0413a','#8a1f3d','#ff6fb5','#8b5cf6','#f1f3f5','#2b2b3a'];
const COMP={col:'#8fd3f5'};try{Object.assign(COMP,JSON.parse(localStorage.getItem('v3d_comp')||'{}'))}catch(e){}
const compSave=()=>{try{localStorage.setItem('v3d_comp',JSON.stringify(COMP))}catch(e){}};
const colDist=(a,b)=>{const A=new THREE.Color(a),B=new THREE.Color(b);return Math.abs(A.r-B.r)+Math.abs(A.g-B.g)+Math.abs(A.b-B.b)};
// el rival usa su color o el alternativo si se parece demasiado al tuyo
const teamFor=(id,extra)=>{const T=TEAMS[id%TEAMS.length];return {...T,col:colDist(T.col,COMP.col)<.55?T.alt:T.col,id,...(extra||{})}};
const pickTeams=n=>{const ids=TEAMS.map((_,i)=>i);for(let i=ids.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[ids[i],ids[k]]=[ids[k],ids[i]]}return ids.slice(0,n)};
// selector de color de tu equipo (se pinta arriba en Torneo y Liga)
function colorPickHTML(){return `<div class="mycol${COMP.pick?'':' new'}"><span>${COMP.pick?'Color de tu equipo':'👉 Elige el color de tu equipo'}</span><div>${MYCOLS.map(c=>`<button data-mc="${c}" class="${c===COMP.col?'sel':''}" style="--c:${c}" aria-label="color"></button>`).join('')}</div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mc]');if(!b)return;COMP.col=b.dataset.mc;COMP.pick=1;compSave();looksKey='';try{if(SCR==='tour')tourUI();else if(SCR==='league')ligaUI()}catch(x){}});
const RMETA=[{n:'Cuartos de final',dif:'facil',arena:'pabellon',fmt:{n:1,pts:15}},{n:'Semifinal',dif:'normal',arena:'pabellon',fmt:{n:1,pts:15}},{n:'Gran final',dif:'dificil',arena:'pabellon',fmt:{n:3,pts:11}}];
const TROUNDS={get length(){return 3},map(f){return [0,1,2].map(i=>f(this[i],i))}};
[0,1,2].forEach(i=>Object.defineProperty(TROUNDS,i,{get(){if(!TOR.riv||TOR.riv.length<3){TOR.riv=pickTeams(3);try{torSave()}catch(e){}}return {...RMETA[i],...teamFor(TOR.riv[i])}}}));
const TOR={round:0,active:false,last:null,champ:false,prev:null,trophies:0};
try{Object.assign(TOR,JSON.parse(localStorage.getItem('v3d_tor')||'{}'));TOR.active=false;TOR.prev=null;TOR.last=null}catch(e){}
function torSave(){const s=TOR.solo||TOR;try{localStorage.setItem('v3d_tor',JSON.stringify({round:s.round,champ:s.champ,trophies:TOR.trophies,riv:TOR.riv}))}catch(e){}}
// ---- torneo con amigos: la sala juega junta (equipo azul) contra los equipos de la CPU ----
let TORM=false;
function torOnlineInit(){if(!TOR.solo){TOR.solo={round:TOR.round,champ:TOR.champ};TOR.round=0;TOR.champ=false;TOR.last=null}}
function torOnlineEnd(){torExit();if(TOR.solo){TOR.round=TOR.solo.round;TOR.champ=TOR.solo.champ;TOR.solo=null;TOR.last=null}}
const torState=()=>({round:TOR.round,last:TOR.last,champ:TOR.champ,riv:TOR.riv});
function setTorM(on){if(on&&lobby&&lobby.role==='host'){if(HU.filter(h=>h.active).length>NOF(menuGame==='playa'?'sala':menuGame)){nstat('Para el torneo todos van en el equipo azul: máximo '+NOF(menuGame==='playa'?'sala':menuGame)+' jugadores.');return false}
    if(menuGame==='playa')pickGame('sala');const used=[];HU.forEach(h=>{if(!h.active)return;h.team=0;if(used.includes(h.slot)||h.slot>=NOF(menuGame))h.slot=[1,0,2,3,4,5].find(s=>!used.includes(s)&&s<NOF(menuGame));used.push(h.slot)})}
  TORM=!!on;if(on)torOnlineInit();else torOnlineEnd();document.querySelectorAll('#otype [data-ty]').forEach(b=>b.classList.toggle('sel',+b.dataset.ty===(on?1:0)));if(lobby&&lobby.role==='host')lobbyChanged();return true}
document.querySelectorAll('#otype [data-ty]').forEach(b=>b.addEventListener('click',()=>{TORM=b.dataset.ty==='1';document.querySelectorAll('#otype [data-ty]').forEach(x=>x.classList.toggle('sel',x===b))}));
function torRival(){return TOR.active&&(mode==='cpu'||mode==='host')?TROUNDS[Math.min(TOR.round,2)]:null}
function tourUI(){const r=TOR.round,ch=TOR.champ,gst=lobby&&lobby.role==='guest';$('trGo').style.display=gst?'none':'';$('trNew').style.display=gst||TORM?'none':'';
  const node=(R,i)=>{const done=i<r||ch,cur=i===r&&!ch,lost=cur&&TOR.last===false;
    return `<div class="trn ${done?'ok':cur?'cur':'lock'}" style="--rc:${R.col}"><div class="tre">${R.e}</div><div><b>${R.n}</b><small>vs ${R.rival} · CPU ${({facil:'fácil',normal:'normal',dificil:'difícil'})[R.dif]} · ${R.fmt.n>1?'3 sets a '+R.fmt.pts:'1 set a '+R.fmt.pts}</small></div><i>${done?'✔':lost?'✖':cur?'▶':'🔒'}</i></div>`};
  $('tourp').innerHTML=`<h2>Torneo</h2>${gst?'':colorPickHTML()}<div class="trb">${TROUNDS.map(node).join('<div class="trl"></div>')}<div class="trl"></div><div class="trn trophy ${ch?'ok':'lock'}"><div class="tre">🏆</div><div><b>${ch?'¡CAMPEÓN!':'Copa Voley 3D'}</b><small>${TOR.trophies?'Copas ganadas: '+TOR.trophies:'Gana la final para levantarla'}</small></div></div></div>`;
  $('trGo').textContent=ch?'¡CAMPEÓN! 🏆':TOR.last===false?'REINTENTAR':'JUGAR '+TROUNDS[r].n.toUpperCase();$('trGo').disabled=ch;
  $('ovT').textContent=ch?'¡Campeón!':'Torneo';$('ovP').textContent=ch?'Ganaste la Copa Voley 3D':TOR.last===true?'¡Pasaste de ronda! Sigue: '+TROUNDS[r].n:TOR.last===false?'Te eliminaron en '+TROUNDS[r].n+'. Inténtalo otra vez':'Elimina a 3 equipos para ser campeón';if(gst)$('ovP').textContent+=' · Esperando al anfitrión…'}
function torPlay(){if(TOR.champ)return;const R=TROUNDS[TOR.round];
  if(!TOR.prev)TOR.prev={dif:difficulty,fmt:{...fmt},arena:ARN.sala,game:menuGame};
  TOR.active=true;TOR.last=null;difficulty=R.dif;fmt={...R.fmt};ARN.sala=R.arena;
  if(lobby&&lobby.role==='host'){if(menuGame==='playa')menuGame='sala';startHostMatch();netAll({t:'tor',s:torState()})}else{menuGame='sala';startCPU()}$('lb').textContent=R.rival.toUpperCase();looksKey='';say(R.n+' vs '+R.rival+' '+R.e,0)}
function torExit(){if(TOR.prev){difficulty=TOR.prev.dif;fmt=TOR.prev.fmt;ARN.sala=TOR.prev.arena;if(!lobby)menuGame=TOR.prev.game;TOR.prev=null}TOR.active=false}
function torResult(won){if(!TOR.active)return;TOR.last=won;if(won){TOR.round++;if(TOR.round>=3){TOR.champ=true;TOR.round=2;TOR.trophies++;TOR.riv=null}}torSave()}
$('trGo').addEventListener('click',torPlay);
$('trBack').addEventListener('click',()=>{if(lobby&&lobby.role==='host'){torExit();$('toroom').click();return}if(lobby&&lobby.role==='guest'){toMenu();return}if(TOR.active||mode!=='menu')toMenu();else{torExit();scr('home')}});
$('trNew').addEventListener('click',()=>{TOR.round=0;TOR.champ=false;TOR.last=null;TOR.riv=pickTeams(3);torSave();tourUI()});
// ---- entrenamiento libre ----
const TRAIN=[['aim','Remates al objetivo','Apunta al círculo amarillo'],['recv','Recepciones perfectas','GOLPE justo a tiempo'],['power','Remates fuertes','Llena la barra'],['serve','Saques con efecto','Para la aguja en la línea morada'],['dash','Dash','Salva las pelotas lejanas'],['block','Bloqueos','Tapa el remate rival']];
let trBest={};try{trBest=JSON.parse(localStorage.getItem('v3d_trb')||'{}')}catch(e){}
function trainUI(){$('trl').innerHTML=TRAIN.map(([id,n,s])=>`<button data-t="${id}">${n}<small>${s}${trBest[id]?' · récord '+trBest[id]+' pts':''}</small></button>`).join('')}
$('trl').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)tutStart(LES.findIndex(l=>l.id===b.dataset.t),true)});
