// ================= TORNEO Y ENTRENAMIENTO LIBRE =================
const TROUNDS=[
 {n:'Cuartos de final',rival:'Tiburones',e:'🦈',col:'#3fbf7f',dif:'facil',arena:'gimnasio',fmt:{n:1,pts:15}},
 {n:'Semifinal',rival:'Rayos',e:'⚡',col:'#ffd23f',dif:'normal',arena:'noche',fmt:{n:1,pts:15}},
 {n:'Gran final',rival:'Dragones',e:'🐉',col:'#e0413a',dif:'dificil',arena:'coliseo',fmt:{n:3,pts:11}}];
const TOR={round:0,active:false,last:null,champ:false,prev:null,trophies:0};
try{Object.assign(TOR,JSON.parse(localStorage.getItem('v3d_tor')||'{}'));TOR.active=false;TOR.prev=null;TOR.last=null}catch(e){}
function torSave(){try{localStorage.setItem('v3d_tor',JSON.stringify({round:TOR.round,champ:TOR.champ,trophies:TOR.trophies}))}catch(e){}}
function torRival(){return TOR.active&&mode==='cpu'?TROUNDS[Math.min(TOR.round,2)]:null}
function tourUI(){const r=TOR.round,ch=TOR.champ;
  const node=(R,i)=>{const done=i<r||ch,cur=i===r&&!ch,lost=cur&&TOR.last===false;
    return `<div class="trn ${done?'ok':cur?'cur':'lock'}" style="--rc:${R.col}"><div class="tre">${R.e}</div><div><b>${R.n}</b><small>vs ${R.rival} · CPU ${({facil:'fácil',normal:'normal',dificil:'difícil'})[R.dif]} · ${R.fmt.n>1?'3 sets a '+R.fmt.pts:'1 set a '+R.fmt.pts}</small></div><i>${done?'✔':lost?'✖':cur?'▶':'🔒'}</i></div>`};
  $('tourp').innerHTML=`<h2>Torneo</h2><div class="trb">${TROUNDS.map(node).join('<div class="trl"></div>')}<div class="trl"></div><div class="trn trophy ${ch?'ok':'lock'}"><div class="tre">🏆</div><div><b>${ch?'¡CAMPEÓN!':'Copa Voley 3D'}</b><small>${TOR.trophies?'Copas ganadas: '+TOR.trophies:'Gana la final para levantarla'}</small></div></div></div>`;
  $('trGo').textContent=ch?'¡CAMPEÓN! 🏆':TOR.last===false?'REINTENTAR':'JUGAR '+TROUNDS[r].n.toUpperCase();$('trGo').disabled=ch;
  $('ovT').textContent=ch?'¡Campeón!':'Torneo';$('ovP').textContent=ch?'Ganaste la Copa Voley 3D':TOR.last===true?'¡Pasaste de ronda! Sigue: '+TROUNDS[r].n:TOR.last===false?'Te eliminaron en '+TROUNDS[r].n+'. Inténtalo otra vez':'Elimina a 3 equipos para ser campeón'}
function torPlay(){if(TOR.champ)return;const R=TROUNDS[TOR.round];
  if(!TOR.prev)TOR.prev={dif:difficulty,fmt:{...fmt},arena:ARN.sala,game:menuGame};
  TOR.active=true;TOR.last=null;difficulty=R.dif;fmt={...R.fmt};ARN.sala=R.arena;menuGame='sala';startCPU();$('lb').textContent=R.rival.toUpperCase();looksKey='';say(R.n+' vs '+R.rival+' '+R.e,0)}
function torExit(){if(TOR.prev){difficulty=TOR.prev.dif;fmt=TOR.prev.fmt;ARN.sala=TOR.prev.arena;menuGame=TOR.prev.game;TOR.prev=null}TOR.active=false}
function torResult(won){if(!TOR.active)return;TOR.last=won;if(won){TOR.round++;if(TOR.round>=3){TOR.champ=true;TOR.round=2;TOR.trophies++}}torSave()}
$('trGo').addEventListener('click',torPlay);
$('trBack').addEventListener('click',()=>{if(TOR.active||mode!=='menu')toMenu();else{torExit();scr('home')}});
$('trNew').addEventListener('click',()=>{TOR.round=0;TOR.champ=false;TOR.last=null;torSave();tourUI()});
// ---- entrenamiento libre ----
const TRAIN=[['aim','Remates al objetivo','Apunta al círculo amarillo'],['recv','Recepciones perfectas','GOLPE justo a tiempo'],['power','Remates fuertes','Llena la barra'],['serve','Saques con efecto','Para la aguja en la línea morada'],['dash','Dash','Salva las pelotas lejanas'],['block','Bloqueos','Tapa el remate rival']];
let trBest={};try{trBest=JSON.parse(localStorage.getItem('v3d_trb')||'{}')}catch(e){}
function trainUI(){$('trl').innerHTML=TRAIN.map(([id,n,s])=>`<button data-t="${id}">${n}<small>${s}${trBest[id]?' · récord '+trBest[id]+' pts':''}</small></button>`).join('')}
$('trl').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)tutStart(LES.findIndex(l=>l.id===b.dataset.t),true)});
