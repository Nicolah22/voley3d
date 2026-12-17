// ---- MODO HISTORIA: del colegio al Mundial, 5 capítulos con diálogos, equipos jefe con estilo propio y premios ----
const SPK={vale:['👩‍🏫','Entrenadora Vale'],andres:['🧑','Andrés'],yo:['⭐','Tú'],nar:['🎙️','Narrador']};
const STORYC=[
  {id:'colegio',t:'Intercolegial',sub:'Capítulo 1',game:'sala',arena:'gimnasio',base:'facil',fmt:{n:1,pts:15},tr:{},coins:150,
   rival:{rival:'Colegio San Martín',e:'🏫',col:'#9be15d',alt:'#2f6b1f',cap:'Tomás'},
   pre:[['nar','Gimnasio del colegio. Hoy empieza el Intercolegial y nadie da un peso por nuestro equipo…'],['vale','¡Bienvenido al equipo! Soy Vale, tu entrenadora. Hoy jugamos contra el Colegio San Martín.'],
    ['andres','Dicen que no han perdido en todo el año… pero yo remato duro. ¡Pásamela!'],['rival','¿Ustedes? Vuelvan cuando sepan recibir un saque.'],
    ['vale','No le hagas caso. Recibe bien, coloca y remata. Lo básico gana partidos.']],
   win:[['vale','¡Lo lograron! ¡Campeones del Intercolegial!'],['andres','¿Viste la cara de Tomás? ¡Nos invitaron al Regional!'],['nar','Un equipo pequeño acaba de hacer ruido. Y esto apenas empieza.']],
   lose:[['vale','Tranquilo, levántate. Hoy aprendimos algo. Vamos otra vez.']]},
  {id:'regional',t:'Torneo Regional',sub:'Capítulo 2',game:'sala',arena:'coliseo',base:'normal',fmt:{n:1,pts:15},tr:{muro:1},coins:250,
   rival:{rival:'Muro de Acero',e:'🧱',col:'#7d8ea3',alt:'#2c3440',cap:'Bruna'},
   pre:[['nar','El Coliseo está lleno. Al frente, el equipo con el mejor bloqueo de la región.'],['rival','Nadie pasa nuestro bloqueo. Nadie. Ni tú.'],
    ['andres','Son altísimos… ¿cómo les vamos a ganar?'],['vale','Con cabeza. Usen amagues y rápidas, y rematen a las esquinas. Si rematan siempre de frente, se lo comen.']],
   win:[['rival','…¿Cómo pasaron nuestro muro?'],['vale','¡Así se juega con inteligencia! Campeones regionales.'],['nar','El Muro de Acero se derrumbó. Siguiente parada: el Nacional.']],
   lose:[['vale','El muro es duro, pero tiene huecos. Busca las esquinas y engáñalos con amagues.']]},
  {id:'nacional',t:'Campeonato Nacional',sub:'Capítulo 3',game:'sala',arena:'pabellon',base:'normal',fmt:{n:1,pts:15},tr:{saque:1},coins:350,
   rival:{rival:'Los Cañoneros',e:'💣',col:'#e0413a',alt:'#5a1010',cap:'Rocco'},
   pre:[['nar','Pabellón Nacional, transmisión en vivo para todo el país.'],['rival','Mis saques son misiles. Ni van a ver el balón.'],
    ['vale','Sus saques son lo más peligroso. Ponte un poco más atrás y recibe con tiempo: si recibes bien, el resto es nuestro.'],['andres','Y si tienes el meteoro listo… ¡devuélveles uno a ellos!']],
   win:[['rival','Nadie me había recibido así…'],['vale','¡CAMPEONES NACIONALES! Ahora vamos a representar al país.'],['nar','¡Qué partido! Este equipo ya juega en otra liga.']],
   lose:[['vale','Recibir sus saques es la clave. Atrás, piernas dobladas y GOLPE a tiempo.']]},
  {id:'inter',t:'Copa Internacional',sub:'Capítulo 4',game:'sala',arena:'estadio',base:'dificil',fmt:{n:3,pts:11},tr:{rapido:1},coins:500,
   rival:{rival:'Relámpago',e:'⚡',col:'#ffd23f',alt:'#2b2b3a',cap:'Kenji'},
   pre:[['nar','Estadio internacional. Los Relámpago no le han dado tiempo a nadie de pensar.'],['rival','Cuando parpadees, ya habremos rematado.'],
    ['vale','Juegan con rápidas todo el tiempo. Fíjate en su central: si salta antes de la colocación, ¡salta a bloquearlo!'],['andres','Es al mejor de 3 sets. Paciencia y aguante.']],
   win:[['rival','Fueron más rápidos que nosotros… increíble.'],['vale','¡Lo hicieron! Clasificamos al Mundial.'],['andres','¡EL MUNDIAL! Pellízcame.']],
   lose:[['vale','Mira al central rival: cuando salte temprano, viene la rápida. ¡Bloquéalo!']]},
  {id:'mundial',t:'Final del Mundial',sub:'Capítulo 5',game:'sala',arena:'pabellon',base:'dificil',fmt:{n:3,pts:15},tr:{muro:1,saque:1,rapido:1},coins:1000,
   rival:{rival:'Las Leyendas',e:'👑',col:'#8b5cf6',alt:'#2a1060',cap:'Aurora'},
   pre:[['nar','La final del Mundial. Millones mirando. Al frente, el equipo que nunca ha perdido una final.'],['rival','Llegaron lejos. Hasta aquí.'],
    ['andres','Desde el gimnasio del colegio hasta aquí… no me lo creo.'],['vale','Bloquean como el Muro, sacan como los Cañoneros y son rápidos como Relámpago. Pero ustedes ya les ganaron a todos. Jueguen como saben.']],
   win:[['nar','¡¡SE ACABÓ!! ¡¡CAMPEONES DEL MUNDO!!'],['rival','…Fue un honor. Ahora las leyendas son ustedes.'],['andres','¡SOMOS CAMPEONES DEL MUNDO! ¡AAAAAH!'],['vale','Estoy muy orgullosa. Del colegio al mundo. Gracias por creer.']],
   lose:[['vale','Estuvimos cerca. Una final se gana con calma: recibe bien y usa el meteoro en el momento justo.']]}];
const STORY={prog:0,stars:{},active:false,ch:0,cur:null,prev:null,last:null};
try{Object.assign(STORY,JSON.parse(localStorage.getItem('v3d_story')||'{}'),{active:false,prev:null,cur:null})}catch(e){}
const stSave=()=>{try{localStorage.setItem('v3d_story',JSON.stringify({prog:STORY.prog,stars:STORY.stars}))}catch(e){}};
// el rival de la historia pinta su camiseta (como en torneo y liga)
{const tr0=torRival;torRival=function(){if(STORY.active&&mode==='cpu')return STORY.cur;return tr0()}}
// ---- diálogos tipo novela: toca para seguir ----
let DLG=null;
function stDialog(lines,ch,done){let d=$('sdlg');if(!d){d=document.createElement('div');d.id='sdlg';d.innerHTML='<div class="sdb"><div class="sdp"></div><div class="sdt"><b></b><p></p><small>Toca para seguir ▸</small></div></div><button class="sdskip">Saltar ⏭</button>';document.body.appendChild(d);
    d.addEventListener('click',e=>{if(e.target.classList.contains('sdskip')){stDlgEnd();return}stDlgNext()})}
  DLG={lines,ch,i:-1,done,typing:0};d.style.display='flex';stDlgNext()}
function stDlgNext(){if(!DLG)return;const d=$('sdlg'),p=d.querySelector('p');
  if(DLG.typing){clearInterval(DLG.typing);DLG.typing=0;p.textContent=DLG.full;return}// primer toque: termina de escribir
  DLG.i++;if(DLG.i>=DLG.lines.length){stDlgEnd();return}
  const [who,txt]=DLG.lines[DLG.i],R=DLG.ch.rival,sp=who==='rival'?[R.e,R.cap+' · '+R.rival]:SPK[who];
  d.querySelector('.sdp').textContent=sp[0];d.querySelector('b').textContent=sp[1];d.dataset.w=who;
  const sb=d.querySelector('.sdb');sb.classList.remove('in');void sb.offsetWidth;sb.classList.add('in');
  DLG.full=txt;let n=0;p.textContent='';try{snd('tick')}catch(e){}
  DLG.typing=setInterval(()=>{n+=2;p.textContent=txt.slice(0,n);if(n>=txt.length){clearInterval(DLG.typing);DLG.typing=0}},22)}
function stDlgEnd(){const d=$('sdlg');if(d)d.style.display='none';if(!DLG)return;if(DLG.typing)clearInterval(DLG.typing);const f=DLG.done;DLG=null;if(f)f()}
// ---- pantalla de capítulos ----
function storyUI(){const P=$('storyp');if(!P)return;
  P.innerHTML='<h2>Modo Historia</h2><p class="stsub">Del gimnasio del colegio a la final del Mundial</p><div class="stl">'+STORYC.map((c,i)=>{const done=i<STORY.prog,cur=i===STORY.prog,lk=i>STORY.prog;
    return `<button class="stc${done?' done':''}${cur?' cur':''}${lk?' lk':''}" data-ch="${i}" ${lk?'disabled':''}><span class="ste">${lk?'🔒':c.rival.e}</span><span class="stx"><small>${c.sub}${done?' · ✅ superado':''}</small><b>${c.t}</b><em>vs ${lk?'???':c.rival.rival}${lk?'':' · '+(GCFG[c.game]||GCFG.sala).n+' · '+(c.fmt.n>1?'mejor de 3':'1 set')}</em></span><span class="stg">${lk?'':cur?'JUGAR ▶':'Repetir'}</span></button>`}).join('')+'</div>'+
    (STORY.prog>=STORYC.length?'<p class="stend">🏆 ¡Campeón del Mundo! Puedes repetir cualquier capítulo.</p>':'')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ch]');if(!b||b.disabled)return;stPlay(+b.dataset.ch)});
function stPlay(i){const c=STORYC[i];if(!c)return;STORY.ch=i;stDialog(c.pre,c,()=>stStart(i))}
function stStart(i){const c=STORYC[i];
  if(!STORY.prev)STORY.prev={dif:difficulty,fmt:{...fmt},arena:ARN.sala,game:menuGame};
  // dificultad del capítulo con el estilo del equipo jefe
  DIFS.story={...DIFS[c.base]};MATE.story={...MATE[c.base]};
  if(c.tr.muro)Object.assign(DIFS.story,{blkTry:.97,blk:Math.max(DIFS.story.blk,.84)});
  if(c.tr.saque)Object.assign(DIFS.story,{srvF:.8,sFx:Math.max(DIFS.story.sFx,.45),sFail:Math.min(DIFS.story.sFail,.05)});
  STQ=c.tr.rapido?{p:.22,cd:5,real:.7}:null;
  STORY.active=true;STORY.last=null;STORY.cur={...c.rival};difficulty='story';fmt={...c.fmt};ARN.sala=c.arena;menuGame=c.game;startCPU();
  $('lb').textContent=c.rival.rival.toUpperCase();looksKey='';say(c.sub+' · '+c.t+' vs '+c.rival.rival+' '+c.rival.e,0)}
let STQ=null;// equipo de rápidas: el central salta más seguido y más veces es de verdad
function stExit(){if(STORY.prev){difficulty=STORY.prev.dif;fmt=STORY.prev.fmt;ARN.sala=STORY.prev.arena;menuGame=STORY.prev.game;STORY.prev=null}STORY.active=false;STQ=null}
function stResult(won){if(!STORY.active)return;STORY.last=won;const i=STORY.ch,c=STORYC[i];
  if(won&&i===STORY.prog){STORY.prog++;PROG.coins+=c.coins;progSave();prHud();setTimeout(()=>prToast(`📖 ¡${c.t} superado! +${c.coins} 🪙`),400)}stSave()}
// después del partido: diálogo de victoria o derrota y vuelta a los capítulos
function stAfter(){const c=STORYC[STORY.ch],won=STORY.last;stExit();toMenu();stDialog(won?c.win:c.lose,c,()=>{$('ov').style.display='grid';scr('story')})}
