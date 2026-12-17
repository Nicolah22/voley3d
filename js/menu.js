// ================= MENÚ / INICIO / FIN =================
let menuForm='Y',menuSlot=1;
function statData(){return ALL.filter(p=>!p.out).map(p=>({t:p.team,s:p.slot,hu:isH(p)?1:0,hid:p.hum?p.hum.id:-1,n:p.hum&&p.hum.cus?p.hum.cus.name:'',...STAT[p.idx]}))}
function gameOver(w){st='over';const sd=statData();
  if(mode==='host')netAll({t:'over',w,sc:score,ss:sets,mn:fmt.n,sd});
  showOver(w===LT,score,sets,fmt.n,sd);
}
function statsHTML(sd){
  const nm=r=>r.hu?(r.hid===MYHID?'Tú':(r.n||'Jugador')):NAMES[r.t][r.s],val=r=>r.k+r.b*1.2+r.a+r.rp*.3-r.e*.5;
  let mvp=sd[0];sd.forEach(r=>{if(val(r)>val(mvp))mvp=r});
  const row=r=>`<tr class="${r.hid===MYHID?'me':''}"><td><i class="dot2" style="background:${r.t?'#ff8a7a':'#8fd3f5'}"></i>${nm(r)}${r===mvp?'<span class="mvp">MVP</span>':''}</td><td>${r.k+r.b+r.a}</td><td>${r.k}</td><td>${r.b}</td><td>${r.a}</td><td>${r.rp}</td><td>${r.e}</td></tr>`;
  const tot=t=>{const a=sd.filter(r=>r.t===t),s=k=>a.reduce((x,r)=>x+r[k],0);return `<tr class="tot"><td>${t===LT?'Tu equipo':'Rival'}</td><td>${s('k')+s('b')+s('a')}</td><td>${s('k')}</td><td>${s('b')}</td><td>${s('a')}</td><td>${s('rp')}</td><td>${s('e')}</td></tr>`};
  const order=[...sd.filter(r=>r.t===LT),...sd.filter(r=>r.t!==LT)];
  return `<table><thead><tr><th>Jugador</th><th>Pts</th><th>Remates</th><th>Bloq.</th><th>Aces</th><th>Rec. perf.</th><th>Errores</th></tr></thead><tbody>${order.filter(r=>r.t===LT).map(row).join('')}${tot(LT)}${order.filter(r=>r.t!==LT).map(row).join('')}${tot(1-LT)}</tbody></table>`;
}
function showOver(won,sc,ss,mn,sd){snd(won?'win':'lose');crowdEv('win');try{comWin(won?LT:1-LT)}catch(e){}if(STORY.active&&mode==='cpu')stResult(won);const wc=TOR.champ;if(TOR.active&&(mode==='cpu'||mode==='host'))torResult(won);if(TOR.active&&!wc&&TOR.champ)PROG.st.tw=(PROG.st.tw||0)+1;if(LIGA.active&&mode==='cpu')lgResult(won);try{prMatch(won,sd)}catch(e){console.error(e)}WIN={w:won?LT:1-LT,t0:performance.now()/1000};$('ov').style.display='none';
  const tk=WIN;if(WIN&&won&&CMATE&&mode==='cpu'){const me=LH()&&LH().p,mc=me&&me.look?me.look.cel:null;if(mc!=null)T[WIN.w].forEach(p=>{if(!isH(p)&&p.look)p.look.cel=mc})}
  const nd=WIN?T[WIN.w].filter(p=>!p.out&&p.look&&p.look.cel===14).length:0;setTimeout(()=>{if(WIN===tk)showOver2(won,sc,ss,mn,sd)},nd>1?6400:nd?5000:4200)}
function showOver2(won,sc,ss,mn,sd){
  $('ovT').textContent=won?'¡Ganaste!':'Perdiste';
  $('ovP').textContent=mn>1?`Sets ${ss[LT]}–${ss[1-LT]} · último set ${sc[LT]}–${sc[1-LT]}`:`Marcador final ${sc[LT]} – ${sc[1-LT]}`;
  if(sd){$('stats').innerHTML=`<p style="margin:0 0 4px;font-weight:800">${$('ovP').textContent}</p>`+statsHTML(sd)}else $('stats').innerHTML='';$('stats').insertAdjacentHTML('afterbegin',prOverHTML());
  $('ov').style.display='grid';scr('over');
  $('again').style.display=mode==='guest'?'none':'';$('again').textContent=TOR.active||LIGA.active||STORY.active?'CONTINUAR':mode==='host'?'REVANCHA':'OTRA VEZ';$('toroom').style.display=lobby?'':'none';
  if(mode==='guest')$('stats').insertAdjacentHTML('beforeend','<p style="margin-top:6px">Esperando la revancha del anfitrión…</p>');
}
function initAudio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
  try{const el=document.documentElement;if(document.fullscreenElement||document.webkitFullscreenElement)return;const fs=el.requestFullscreen||el.webkitRequestFullscreen,r=fs&&fs.call(el);if(r&&r.then)r.then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}}
function hideMenu(){$('ov').style.display='none'}
function startCPU(){initAudio();if(Q.get('pts'))fmt.pts=+Q.get('pts');mode='cpu';LT=0;setGame(menuGame);const pl=GAME==='playa';
  MYHID=0;HU.length=0;const me=mkH(0,true,0);me.cus=CUS;me.form=pl?'P':FL(GAME).includes(menuForm)?menuForm:FL(GAME)[0];me.slot=Math.min(menuSlot,T[0].length-1);HU.push(me);
  setForm(0,me.form);const cf=pickF(GAME);setForm(1,cf);resetMatch();panel('ovL');$('lb').textContent='CPU';
  pickWx();setupServe(0);hideMenu();if(!pl)say('CPU juega en '+FORMS[cf].name,0);else say('¡Playa 2 vs 2!',0)}
function startHostMatch(){mode='host';setGame(menuGame);const pl=GAME==='playa',me=LH();LT=me.team;MYHID=me.id;me.cus=CUS;
  HU.forEach(h=>{if(pl)h.slot=Math.min(h.slot,1)});
  for(let t=0;t<2;t++){const cap=humansOf(t)[0];setForm(t,pl?'P':(cap&&FL(GAME).includes(cap.form)?cap.form:pickF(GAME)))}
  srvRot=[0,0];resetMatch();pickWx();showRoom(false);HU.forEach(x=>{if(!x.local)x.ready=false});$('lb').textContent=teamHas(1-LT)?'RIVAL':'CPU';setupServe(0);hideMenu();looksKey='';
  GUESTS.forEach(gu=>{if(gu.c&&gu.c.open)gu.c.send({t:'go',g:GAME,wx:[WXK,WIND],a:ARN[arenaKey(GAME)],rv:TOR.active?TROUNDS[TOR.round].rival.toUpperCase():null})})}
{const _c=startCPU;startCPU=function(){BFLIP=Math.random()<.5;return _c.apply(this,arguments)};const _h=startHostMatch;startHostMatch=function(){BFLIP=Math.random()<.5;return _h.apply(this,arguments)}}// playa: a veces se juega mirando al mar y a veces hacia tierra
$('go').addEventListener('click',()=>startCPU());
$('again').addEventListener('click',()=>{if(STORY.active&&mode==='cpu'){stAfter();return}if(LIGA.active&&mode==='cpu'){$('ov').style.display='grid';scr('league');return}if(TOR.active&&(mode==='cpu'||mode==='host')){$('ov').style.display='grid';scr('tour');if(mode==='host')netAll({t:'tor',s:torState(),show:1});return}if(mode==='host'){startHostMatch();return}if(mode==='cpu')startCPU()});
$('tomenu').addEventListener('click',toMenu);
$('toroom').addEventListener('click',()=>{if(!lobby){toMenu();return}
  if(lobby.role==='host'){mode='menu';st='menu';B.on=false;
    GUESTS.slice().forEach(gu=>{if(!gu.h.active||!gu.c){GUESTS.splice(GUESTS.indexOf(gu),1);const i=HU.indexOf(gu.h);if(i>=0)HU.splice(i,1)}});netAll({t:'room'});lobbyChanged()}
  else{mode='menu';GB.on=false}
  showRoom(true)});
function toMenu(){torExit();lgExit();stExit();if(lobby||mode==='host'||mode==='guest')leaveLobby();if(tut){tutExit(false)}mode='menu';st='menu';HU.length=0;B.on=false;paused=false;$('pm').style.display='none';
  $('ov').style.display='grid';menuPreview();scr('home')}

const SCRP={home:'homeart',help:'ovL',play:'',online:'netp',create:'createp',tutorial:'tutp',custom:'custp',options:'optp',over:'stats',tour:'tourp',train:'trainp',missions:'misp',league:'ligp',career:'carp',story:'storyp',cls:'clsp'};let SCR='home';
function scr(n){SCR=n;document.body.classList.toggle('mz',n==='modes'||n==='arenas');document.body.classList.toggle('mwide',n==='tutorial'||n==='train');if(n==='modes'||n==='arenas')setTimeout(modesUI,0);document.querySelectorAll('.scr').forEach(e=>e.style.display=e.dataset.s.split(' ').includes(n)?'block':'none');
  const pn=SCRP[n];['ovL','netp','tutp','custp','stats','optp','homeart','createp','tourp','trainp','misp','ligp','carp','storyp','clsp'].forEach(id=>{$(id).style.display=id===pn?'block':'none'});
  if(n==='missions')misUI();if(n==='league')ligaUI();if(n==='story')storyUI();if(n==='cls')clsUI();if(n==='play')clsBtnUI();if(n==='career')careerUI();if(n==='home'||n==='missions')prHud();$('pbadge').style.display=n==='home'||n==='missions'?'flex':'none';$('opts').style.display=n==='play'?'flex':'none';if(n==='create'){$('forms').style.display='none'}
  if(n!=='over'){$('ovT').textContent='Voley 3D';$('ovP').textContent={home:'Arcade de voley para el celular',create:'Configura tu partida',play:(GCFG[menuGame]||GCFG.sala).n+' · '+((ARENAS[arenaKey(menuGame)].find(a=>a[0]===ARN[arenaKey(menuGame)])||[0,''])[1])+' · contra la CPU',online:'Juega con amigos',tutorial:'Elige qué practicar',custom:'Tu jugador',options:'Ajustes',help:'Cómo se juega',story:'Modo Historia',cls:'Tu clase en 6 vs 6'}[n]||''}
  if(n==='play')$('psum').innerHTML='<b>'+(GCFG[menuGame]||GCFG.sala).n+'</b> · '+((ARENAS[arenaKey(menuGame)].find(a=>a[0]===ARN[arenaKey(menuGame)])||[0,''])[1])+' <span>· formación y posición se eligen dentro del partido</span>';
  if(n==='tour')tourUI();if(n==='train')trainUI();
  if(n==='tutorial')buildLessons();if(n==='custom')custUI();if(n==='options'){optUI();if(typeof ctlUI==='function')ctlUI();rebind=null;keysUI()}
  if(n==='online'&&!lobby)nstat('Partida rápida, o crea una sala y pasa el código.')}
function panel(id){const m={ovL:'home',netp:'online',tutp:'tutorial',custp:'custom',stats:'over',optp:'options'};scr(m[id]||'home')}
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>scr(b.dataset.go)));
document.querySelectorAll('.bk').forEach(b=>b.addEventListener('click',()=>{if(lobby)leaveLobby();scr(SCR==='play'?'arenas':'home')}));
let menuGame='sala';
const curMF=()=>menuGame==='playa'?'P':menuForm;
function menuPreview(){if(mode!=='menu')return;setGame(menuGame);setForm(0,curMF());setForm(1,FL(menuGame)[0]);ALL.forEach(p=>{if(!p.out){p.pos.copy(p.base);p.tgt=p.base.clone()}});zoneKey='';drawZones(0,curMF(),menuSlot);looksKey=''}
function pickMenuForm(f){menuForm=f;if(lobby)lobbyAct('f',f);document.querySelectorAll('#forms [data-f]').forEach(b=>b.classList.toggle('sel',b.dataset.f===f));
  const F=FORMS[curMF()];document.querySelectorAll('#slots [data-s]').forEach(b=>{const l=F.pos[+b.dataset.s];b.textContent=l||'';b.style.display=l?'':'none'});$('fdesc').textContent=F.desc;menuPreview()}
function pickMenuSlot(n){menuSlot=n;if(lobby)lobbyAct('s',n);document.querySelectorAll('#slots [data-s]').forEach(b=>b.classList.toggle('sel',+b.dataset.s===n));menuPreview()}
let fromHost=false;
function pickGame(gm){if(lobby&&lobby.role==='guest'&&!fromHost)return;
  if(lobby&&lobby.role==='host'&&(humansOf(0).length>NOF(gm)||humansOf(1).length>NOF(gm))){nstat('En '+GCFG[gm].n+' caben máximo '+NOF(gm)+' por equipo: que alguien cambie de equipo o salga.');return}
  menuGame=gm;arenaUI();document.querySelectorAll('#modes [data-g]').forEach(b=>b.classList.toggle('sel',b.dataset.g===gm));$('forms').style.display=gm==='playa'?'none':'flex';
  document.querySelectorAll('#forms [data-f]').forEach(b=>b.style.display=FL(gm).includes(b.dataset.f)?'':'none');if(!FL(gm).includes(menuForm)&&gm!=='playa')menuForm=FL(gm)[0];
  if(menuSlot>=NOF(gm))pickMenuSlot(1);pickMenuForm(menuForm);if(lobby&&lobby.role==='host'){HU.forEach(x=>{if(x.slot>=NOF(gm)){const used=humansOf(x.team).filter(y=>y!==x).map(y=>y.slot);x.slot=[0,1,2,3,4,5].find(s=>!used.includes(s)&&s<NOF(gm))}if(gm!=='playa'&&!FL(gm).includes(x.form))x.form=FL(gm)[0]});lobbyChanged()}}
document.querySelectorAll('#modes [data-g]').forEach(b=>b.addEventListener('click',()=>pickGame(b.dataset.g)));
$('arenas').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const g=arenaKey(menuGame);ARN[g]=b.dataset.a;try{localStorage.setItem('v3d_arn',JSON.stringify(ARN))}catch(_){}if(mode==='menu')menuPreview();arenaUI();if(lobby&&lobby.role==='host')lobbyChanged()});
arenaUI();
document.querySelectorAll('#forms [data-f]').forEach(b=>b.addEventListener('click',()=>pickMenuForm(b.dataset.f)));
document.querySelectorAll('#slots [data-s]').forEach(b=>b.addEventListener('click',()=>pickMenuSlot(+b.dataset.s)));
pickMenuForm('Y');pickMenuSlot(1);
document.querySelectorAll('#opts [data-d]').forEach(b=>b.addEventListener('click',()=>{difficulty=b.dataset.d;document.querySelectorAll('#opts [data-d]').forEach(x=>x.classList.toggle('sel',x===b))}));
function srvUI(){document.querySelectorAll('#opts3 [data-sv]').forEach(b=>b.classList.toggle('sel',b.dataset.sv===SRVM))}
document.querySelectorAll('#opts3 [data-sv]').forEach(b=>b.addEventListener('click',()=>{SRVM=b.dataset.sv;try{localStorage.setItem('v3d_srvm',SRVM)}catch(e){}srvUI();if(lobby&&lobby.role==='host')lobbyChanged()}));srvUI();
document.querySelectorAll('#opts2 [data-m]').forEach(b=>b.addEventListener('click',()=>{const [n,p]=b.dataset.m.split('-').map(Number);fmt={n,pts:p};document.querySelectorAll('#opts2 [data-m]').forEach(x=>x.classList.toggle('sel',x===b))}));
// ---- panel de personalización ----
function saveCus(){try{localStorage.setItem('v3d_cus',JSON.stringify(CUS))}catch(e){}custUI();looksKey='';
  if(lobby&&lobby.role==='guest'&&conn&&conn.open)conn.send({t:'b',k:'cu',v:CUS});else if(LH()){LH().cus=CUS;lobbyChanged()}}

// ---- opciones ----
let QUAL='auto';try{SND=localStorage.getItem('v3d_snd')!=='0';QUAL=localStorage.getItem('v3d_q')||'auto'}catch(e){}
let CMATE=true;try{CMATE=localStorage.getItem('v3d_cmate')!=='0'}catch(e){}
let AST='normal';try{AST=localStorage.getItem('v3d_ast')==='pro'?'pro':'normal'}catch(e){}
function optUI(){document.querySelectorAll('[data-o]').forEach(b=>{const o=b.dataset.o,v=b.dataset.v;b.classList.toggle('sel',o==='snd'?(v==='1')===SND:o==='mus'?(v==='1')===MUS:o==='cam'?(v==='1')===CAMF:o==='com'?v===COM:o==='vib'?(v==='1')===VIB:o==='ast'?v===AST:o==='cmate'?(v==='1')===CMATE:v===QUAL)});
  $('pmS').textContent='Sonido: '+(SND?'sí':'no');$('pmV').textContent='Vibración: '+(VIB?'sí':'no')}
function setOpt(o,v){try{if(o==='cmate'){CMATE=v;localStorage.setItem('v3d_cmate',v?'1':'0')}else if(o==='ast'){AST=v;localStorage.setItem('v3d_ast',v)}else if(o==='snd'){SND=v;localStorage.setItem('v3d_snd',v?'1':'0')}else if(o==='mus'){MUS=v;localStorage.setItem('v3d_mus',v?'1':'0')}else if(o==='cam'){CAMF=v;localStorage.setItem('v3d_cam',v?'1':'0')}else if(o==='com'){COM=v;localStorage.setItem('v3d_com',v);if(v!=='no')comShow(v==='voz'?'¡Hola! Así sueno durante el partido':'Así se ven los comentarios')}else if(o==='vib'){VIB=v;localStorage.setItem('v3d_vib',v?'1':'0');if(v&&navigator.vibrate)navigator.vibrate(30)}else{QUAL=v;localStorage.setItem('v3d_q',v);applyQ()}}catch(e){}optUI()}
document.querySelectorAll('[data-o]').forEach(b=>b.addEventListener('click',()=>{const o=b.dataset.o,v=b.dataset.v;setOpt(o,o==='q'||o==='com'||o==='ast'?v:v==='1')}));
document.querySelectorAll('#owx [data-wx]').forEach(b=>b.addEventListener('click',()=>{WXSEL=b.dataset.wx;try{localStorage.setItem('v3d_wx',WXSEL)}catch(e){}wxUI();WXK=WXSEL==='azar'?'sol':WXSEL;newWind();if(mode==='menu')applyArena()}));wxUI();
// calidad baja: menos píxeles, sombras simples, sin contornos, la mitad del público y de la lluvia
function applyQ(){const low=QUAL==='baja'||(QUAL==='auto'&&lowQ>=2);renderer.setPixelRatio(low?Math.min(devicePixelRatio,1):Math.min(devicePixelRatio,QUAL==='auto'&&lowQ>=1?1.5:2));
  OLM.visible=!low;sun.castShadow=!low;CROWD.forEach(c=>[c.bodyM,c.headM,c.hairM,c.armM].forEach(m=>m.count=low?Math.ceil(c.seats.length/2):c.seats.length));
  RAIN.geometry.setDrawRange(0,low?RAIN.geometry.attributes.position.count/2:Infinity);trail.forEach((m,i)=>m.visible=m.visible&&(!low||i<3));
  renderer.shadowMap.type=low?THREE.BasicShadowMap:THREE.PCFSoftShadowMap;sun.shadow.mapSize.set(low?512:1024,low?512:1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
  // al cambiar sombras hay que recompilar todos los materiales; algunos celulares dejaban el piso NEGRO si no
  scene.traverse(o=>{const m=o.material;if(!m)return;(Array.isArray(m)?m:[m]).forEach(x=>x.needsUpdate=true)});resize()}
// ---- pausa ----
let paused=false;
$('pauseB').addEventListener('click',()=>{paused=mode==='cpu';$('pmP').textContent=mode==='cpu'?(tut?'Tutorial en pausa':'Partido en pausa'):'En línea el partido sigue mientras miras este menú';
  $('pmR').style.display=mode==='cpu'&&!tut?'':'none';$('pmQ').textContent=mode==='host'?'Salir (termina el partido para todos)':'Salir al menú';optUI();$('pm').style.display='grid'});
$('pmC').addEventListener('click',()=>{paused=false;$('pm').style.display='none'});
// al salir de la app (o cambiar de pestaña) se calla el sonido y, contra la CPU, el partido queda en pausa
function appPause(){try{if(ac&&ac.state==='running')ac.suspend()}catch(e){}if(mode==='cpu'&&$('pauseB').style.display==='block'&&$('pm').style.display!=='grid')$('pauseB').click()}
function appResume(){try{if(ac&&ac.state==='suspended')ac.resume()}catch(e){}}
document.addEventListener('visibilitychange',()=>document.hidden?appPause():appResume());addEventListener('pagehide',appPause);addEventListener('pageshow',appResume);
$('pmR').addEventListener('click',()=>{paused=false;$('pm').style.display='none';startCPU()});
$('pmS').addEventListener('click',()=>setOpt('snd',!SND));$('pmV').addEventListener('click',()=>setOpt('vib',!VIB));
$('pmQ').addEventListener('click',toMenu);

// Opciones: al abrir una sección se cierran las demás
document.querySelectorAll('.osec').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('.osec').forEach(o=>{if(o!==d)o.open=false})}));

$('stBack').addEventListener('click',()=>{if(mode!=='menu')toMenu();else{stExit();scr('home')}});
$('stReset').addEventListener('click',()=>{if(!confirmReset())return;STORY.prog=0;STORY.stars={};stSave();storyUI()});
function confirmReset(){const b=$('stReset');if(b.dataset.ok){delete b.dataset.ok;b.textContent='Reiniciar historia';return true}b.dataset.ok=1;b.textContent='¿Seguro? Toca otra vez';setTimeout(()=>{delete b.dataset.ok;b.textContent='Reiniciar historia'},2500);return false}

$('clsBtn').addEventListener('click',()=>scr('cls'));$('clsBack').addEventListener('click',()=>scr('play'));
