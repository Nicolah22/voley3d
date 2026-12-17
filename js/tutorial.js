// ================= TUTORIAL =================
const LES=[
 {id:'recv',slot:1,goal:3,name:'Recepción perfecta',sub:'Toca GOLPE justo a tiempo',txt:'La CPU te saca a ti. Párate dentro del círculo azul y toca GOLPE justo cuando la pelota te llegue a los brazos (ni antes ni después).'},
 {id:'set',slot:2,goal:4,name:'Colocar a voluntad',sub:'Elige a quién colocas',txt:''},
 {id:'auto',slot:1,goal:3,name:'Remate automático',sub:'Mantén GOLPE y listo',txt:'Cuando te coloquen, solo MANTÉN GOLPE presionado: tu jugador salta solo en el momento justo y remata cuando la pelota le llega. Mientras más lo mantienes, más fuerte.'},
 {id:'aim',slot:1,goal:3,name:'Apuntar el remate',sub:'Arrastra sobre GOLPE',txt:'Mantén GOLPE y, sin soltarlo, arrastra el dedo: la mira roja muestra a dónde va. Ponla en el círculo amarillo; el salto sale solo, no tienes que soltar a tiempo.'},
 {id:'power',slot:1,goal:3,name:'Remate cargado',sub:'Llena la barra y brilla',txt:'Mantén GOLPE hasta llenar la barra de fuerza: cuando pasa de 3/4 tu jugador se envuelve en un aura eléctrica y el remate sale CARGADO (rayo, más rápido y difícil de recibir). El salto sale solo.'},
 {id:'meteor',slot:1,goal:2,name:'Meteoro ⚡',sub:'El golpe especial',txt:''},
 {id:'tip',slot:1,goal:3,name:'Finta',sub:'Toque rápido sobre el bloqueo',txt:'Cuando te coloquen, da solo un TOQUE RÁPIDO a GOLPE (sin mantenerlo): saltas solo en el momento justo y la dejas caer corta detrás del bloqueo.'},
 {id:'rapida',slot:1,goal:3,name:'Rápida ⚡',sub:'Salta antes de la colocación',txt:'Quédate adelante cerca del colocador. Cuando tu compañero reciba, SALTA (botón SALTO) ANTES de que el colocador toque el balón: te lo pone directo en la mano y le pegas solo. Si saltas justo cuando sale el aviso, es RÁPIDA PERFECTA.'},
 {id:'setq',slot:2,goal:4,name:'Colocar la rápida ⚡',sub:'Tú decides: rápida o amague',txt:''},
 {id:'amague',slot:2,goal:3,name:'Leer el amague 🎭',sub:'¿Rápida o señuelo?',txt:'El central rival corre y salta junto al colocador. MIRA LA COLOCACIÓN: si sale bajita y rápida al central, es RÁPIDA: salta con él. Si sale ALTA hacia la punta, es AMAGUE: no saltes con el central, corre a la punta (joystick) y salta con el que remata.'},
 {id:'block',slot:2,goal:2,name:'Bloqueo dirigido',sub:'Tapa diagonal o línea',txt:''},
 {id:'serve',slot:1,goal:2,name:'Saque con efecto',sub:'La línea morada',txt:'Elige un saque y toca GOLPE justo cuando la aguja pase por la LÍNEA MORADA de la barra. Fuerte = con efecto, Pasito = flotado, Globo = al cielo.'},
 {id:'flot',slot:1,goal:3,name:'Recibir el flotado',sub:'Espera el quiebre',txt:'La CPU te saca FLOTADO: la pelota se mueve, el círculo de caída aparece tarde y al final puede quebrarse a un lado. No te quedes clavado: mírala, espera el quiebre y muévete hacia donde cae. Toca GOLPE al llegar.'},
 {id:'wind',slot:1,goal:3,name:'Jugar con viento',sub:'Sigue el círculo',txt:''},
 {id:'pos',slot:1,goal:2,name:'Cambiar de puesto',sub:'Dentro del partido',txt:''},
 {id:'dash',slot:1,goal:3,name:'Dash',sub:'Tírate por el balón',txt:'La pelota va a caer lejos de ti. Toca DASH apenas la veas (mejor con el joystick hacia la pelota) para tirarte y salvarla.'}];
const SETW=[['izq','Coloca a la IZQUIERDA: ponte en el círculo y ARRASTRA GOLPE hacia ← antes de que llegue la pelota'],['der','Coloca a la DERECHA: arrastra GOLPE hacia →'],['rapida','RÁPIDA al centro: arrastra GOLPE hacia ↑'],['pipe','PIPE de zaguero: arrastra GOLPE hacia ↓']];
const AIMT=[[-3,-7.4,'diagonal profunda'],[3.3,-6.8,'por la línea'],[-2.2,-3,'corta al centro'],[1.5,-8,'al fondo']];
let tut=null,tutDone={};try{tutDone=JSON.parse(localStorage.getItem('v3d_tut')||'{}')}catch(e){}
const tgtM=ring(0xffe14d,.95,1.3),tgtO=ring(0x3a2a00,.85,1.42);tgtO.material.opacity=.6;tgtO.position.y=.026;
function tutText(){const L=tut.L;
  if(L.id==='set')return SETW[tut.count%4][1];
  if(L.id==='setq')return tut.want==='rapida'?'Eres el COLOCADOR. Tu central va a saltar antes de que toques el balón. Ponte en el círculo y coloca con el joystick HACIA LA RED (↑): RÁPIDA directo a su mano.':'Eres el COLOCADOR. Tu central va a saltar como si fuera rápida… pero esta vez haz AMAGUE: coloca a un LADO (← o →) para el atacante de la punta.';
  if(L.id==='block')return `El rival va a rematar ${tut.blName}. Párate en la red frente a él, SALTA cuando él salte y mantén el joystick ${tut.blArrow} para tapar ese lado.`;
  if(L.id==='aim'&&tut.tgt)return L.txt+' Objetivo: '+tut.tgt[2]+'.';
  if(L.id==='meteor')return tut.armed?'¡ARMADO! Ahora mantén GOLPE y remata: sale un METEORO de fuego casi imposible de recibir.':'Tu barra ⚡ ya está llena (en partido se llena con recepciones perfectas y buenas jugadas). Toca el botón ⚡ (encima de GOLPE) para armar el METEORO.';
  if(L.id==='wind')return `Hay VIENTO ${WIND>0?'→':'←'} (mira el indicador 🌬 arriba). La pelota se va desviando mientras vuela; el círculo azul ya tiene en cuenta el viento: síguelo a él, no a la pelota, y toca GOLPE al llegar.`;
  if(L.id==='pos'){const nm=(FORMS[FORM[0]]||FORMS.Y).pos[tut.want]||'';return `Antes de cada saque puedes cambiar de puesto sin salir del partido: toca «${nm}» en la barra de arriba. (En partido también puedes cambiar la formación ahí mismo.)`}
  return L.txt}
function updTut(){if(!tut)return;
  if(tut.free){const m=1+Math.min(tut.streak>0?tut.streak-1:0,4)*.25;$('tutT').textContent=`${tut.name} · ⏱ ${Math.max(0,Math.ceil(tut.time))} s · ${tut.score} pts`;
    $('tutpr').innerHTML=tut.streak>1?`<span class="tsc">🔥 Racha ${tut.streak} · x${m.toFixed(2)}</span>`:'';$('tutX').textContent=document.body.classList.contains('kb')?kbText(tutText()):tutText();return}
  {const g=tut.goal||tut.L.goal;$('tutT').textContent=(tut.onb!=null?tut.name:tut.L.name)+' · '+Math.min(tut.count,g)+'/'+g}
  $('tutpr').innerHTML=Array.from({length:tut.goal||tut.L.goal},(_,i)=>`<i class="${i<tut.count?'ok':''}"></i>`).join('');$('tutX').textContent=document.body.classList.contains('kb')?kbText(tutText()):tutText()}
const NEWL=['rapida','amague','setq','power','meteor','flot','wind','pos'];
function buildLessons(){$('lesl').innerHTML=LES.map((l,i)=>`<button data-l="${i}" class="${tutDone[l.id]?'done':''}">${!tutDone[l.id]&&NEWL.includes(l.id)?'<i class="nw">NUEVO</i>':''}${l.name}<small>${l.sub}</small></button>`).join('');
  $('tutp').querySelector('h2').textContent=`Tutorial · ${LES.filter(l=>tutDone[l.id]).length}/${LES.length} lecciones completadas`}
$('lesl').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b)tutStart(+b.dataset.l)});

$('tutQ').addEventListener('click',()=>tutExit(false));$('tutL').addEventListener('click',()=>tutExit(false));
function tutStart(i,free){initAudio();const L=LES[i];setGame('sala');mode='cpu';LT=0;MYHID=0;HU.length=0;const th=mkH(0,true,0);th.cus=CUS;th.form='Y';th.slot=L.slot;HU.push(th);
  setForm(0,'Y');setForm(1,'Y');tut={L,count:0,round:0,next:0,ok:false,done:false,pend:null,prevDif:difficulty,free:!!free,time:60,score:0,streak:0,name:free?(TRAIN.find(x=>x[0]===L.id)||[0,L.name])[1]:L.name};difficulty='facil';tut.wx=[WXK,WIND];WXK=L.id==='wind'?'viento':'sol';WIND=0;resetMatch();applyArena();
  hideMenu();$('tut').style.display='block';$('lb').textContent='CPU';$('tutL').textContent=free?'Otro ejercicio':'Otra lección';tutRound()}
function tutExit(done){if(!tut)return;if(tut.onb!=null&&onbExit(done))return;difficulty=tut.prevDif;WXK=tut.wx[0];WIND=tut.wx[1];const fr=tut.free,res=tut.res;tut=null;$('tut').style.display='none';tgtM.visible=tgtO.visible=false;
  mode='menu';st='menu';HU.length=0;B.on=false;menuPreview();applyArena();$('ov').style.display='grid';scr(fr?'train':'tutorial');
  if(done)$('ovP').textContent=fr?(res||'¡Buen entrenamiento!'):'¡Lección completada!'}
function tutAtk(){const L=tut.L,h=LH(),me=h.p;st='play';const s=T[0][2];s.pos.set(0,0,1.2);me.pos.set(2.4,0,3.4);
    launch(V(0,2,1.2),V(2.6,2.95,1.0),4.9,1.55);touches=2;poss=0;lastTeam=0;lastP=s;lastKind='set';roles.hitter=me;roles.spot={x:2.6,z:1};h.mine=true;h.aimUsed=false;h.attackPow=0;
    if(L.id==='aim'){tut.tgt=tut.free?[rnd(-3.6,3.6),-rnd(2.6,8.2),'donde está el círculo']:AIMT[tut.round%AIMT.length];[tgtM,tgtO].forEach(m=>{m.visible=true;m.position.x=tut.tgt[0];m.position.z=tut.tgt[1]})}
    if(L.id!=='aim'&&L.id!=='auto'){const bl=blockerFor(1,2.6);if(bl){bl.pos.set(2.4,0,-.8);bl.tgt=V(2.6,0,-.6);bl.react=0;bl.jumpAt=gt+1.55-.32}}
  T[0].forEach(p=>{if(!isH(p)&&p!==lastP)p.tgt=p.base.clone()})}
function freezeMates(){T[0].forEach(p=>{if(!isH(p)){p.tgt=p.pos.clone();p.react=99}})}
function tutRound(){const L=tut.L,h=LH();tut.ok=false;tut.next=0;tut.pend=null;tut.round++;tgtM.visible=tgtO.visible=false;
  setupServe(1);pause=99;const me=h.p;
  if(L.id==='recv'){pause=1.0}
  else if(L.id==='serve'){setupServe(0)}
  else if(L.id==='set'){st='play';const pas=T[0][0];pas.pos.set(-2.2,0,5.5);me.pos.set(0,0,1.9);
    launch(V(pas.pos.x,1,pas.pos.z),V(rnd(-.3,.3),2,2.1),4.4,1.5);touches=1;poss=0;lastTeam=0;lastP=pas;lastKind='pass';
    roles.resp=me;roles.pt=V(B.to.x,0,B.to.z);h.mine=true;tut.want=SETW[tut.count%4][0]}
  else if(L.id==='aim'||L.id==='power'||L.id==='tip'||L.id==='auto')tutAtk();
  else if(L.id==='amague'){st='play';freezeMates();const s1=T[1][2],cen=T[1][0],out=T[1][1];[s1,cen,out].forEach(p=>{p.react=0});s1.pos.set(0,0,-1.2);s1.tgt=s1.pos.clone();cen.pos.set(1.2,0,-3);cen.tgt=cen.pos.clone();out.pos.set(-3.3,0,-3.2);out.tgt=out.pos.clone();me.pos.set(0,0,.9);
    {const hs=tut.rh||(tut.rh=[]);let r=Math.random()<.45;if(hs.length>=2&&hs[hs.length-1]===hs[hs.length-2])r=!hs[hs.length-1];hs.push(r);tut.real=r}/* al azar, sin repetir lo mismo 3 veces seguidas */roles.tempo=null;
    launch(V(1.5,1,-6),V(0,2,-1.2),4.6,1.7);touches=1;poss=1;lastTeam=1;lastP=T[1][1];lastKind='pass';roles.resp=s1;roles.passQ=.1;roles.pt=V(0,0,-1.2);s1.jset=0}
  else if(L.id==='setq'){st='play';const pas=T[0][0];pas.pos.set(-2.2,0,5.5);me.pos.set(0,0,1.9);roles.tempo=null;
    {const hs=tut.qh||(tut.qh=[]);let w=Math.random()<.5?'rapida':'amague';if(hs.length>=2&&hs[hs.length-1]===hs[hs.length-2])w=hs[hs.length-1]==='rapida'?'amague':'rapida';hs.push(w);tut.want=w}
    launch(V(pas.pos.x,1,pas.pos.z),V(rnd(-.3,.3),2,2.1),4.4,1.6);touches=1;poss=0;lastTeam=0;lastP=pas;lastKind='pass';roles.passQ=.1;
    roles.resp=me;roles.pt=V(B.to.x,0,B.to.z);h.mine=true}
  else if(L.id==='rapida'){st='play';const pas=T[0][0],s=T[0][2];freezeMates();pas.pos.set(-2.2,0,6);s.pos.set(0,0,1.2);s.tgt=s.pos.clone();s.react=0;me.pos.set(1.5,0,1.9);
    launch(V(pas.pos.x,1,pas.pos.z),V(0,2,1.2),4.6,1.6);touches=1;poss=0;lastTeam=0;lastP=pas;lastKind='pass';roles.resp=s;roles.passQ=.1;roles.pt=V(0,0,1.2);s.jset=0;tut.qp=null}
  else if(L.id==='meteor'){h.spec=1;h.specArm=false;tut.armed=false}
  else if(L.id==='pos'){const c=[0,1,2].filter(i=>i!==h.slot&&(FORMS[FORM[0]]||FORMS.Y).pos[i]);tut.want=c[tut.round%c.length]}
  else if(L.id==='flot'||L.id==='wind'){pause=1.0;server.pos.x=0;server.tgt=server.pos.clone();tut.srvW=0;if(L.id==='wind'){WIND=rnd(.8,1)*(tut.round%2?1:-1);updWindUI()}}
  else if(L.id==='block'){st='play';me.pos.set(0,0,1.2);const s=T[1][2],hit=T[1][tut.round%2],X=hit.base.x>0?2.6:-2.6,diag=tut.round%3!==1;
    s.pos.set(0,0,-1.5);hit.pos.set(X,0,-3.2);launch(V(0,2,-1.5),V(X,2.95,-1),4.8,1.7);touches=2;poss=1;lastTeam=1;lastP=s;lastKind='set';
    roles.hitter=hit;hit.tgt=V(X,0,-1.35);hit.react=0;hit.jumpAt=gt+1.7-.37;
    tut.blTo=diag?-Math.sign(X)*rnd(2.2,3.5):Math.sign(X)*rnd(3.4,4.1);tut.blName=diag?'en DIAGONAL':'por la LÍNEA';tut.blArrow=tut.blTo>X?'→':'←'}
  else if(L.id==='dash'){st='play';me.pos.set(0,0,4.6);freezeMates();T[0].forEach(p=>{if(!isH(p))p.pos.set(p.base.x>0?4.2:-4.2,0,8.6)});
    const sd=tut.round%2?1:-1,tx=clamp(me.pos.x+sd*rnd(2.7,3.3),-4.2,4.2),tz=me.pos.z+rnd(-.5,.5);
    {const f=V(rnd(-2,2),2.6,-3),to=V(tx,R,tz);launch(f,to,clearPeak(f,to,3)+.45,1.25)}touches=3;poss=1;lastTeam=1;lastKind='free';lastP=T[1][0];roles.resp=me;roles.pt=V(tx,0,tz);h.mine=true}
  if(L.id!=='dash'&&L.id!=='serve'&&L.id!=='meteor'&&L.id!=='pos')T[0].forEach(p=>{if(!isH(p)&&p!==lastP)p.tgt=p.base.clone()});
  updTut();
}
function tutRes(ok,msg,pts){if(!tut||tut.ok)return;
  if(tut.free){tut.ok=true;if(tut.end)return;if(ok){tut.streak++;tut.count++;const g=Math.round((pts||10)*(1+Math.min(tut.streak-1,4)*.25));tut.score+=g;msg+=' +'+g}else tut.streak=0;
    say(msg,0);fx('b',ok?880:200,.15,'triangle',.15);if(ok)fx('v',[20,30,20],0);updTut();tut.next=ok?.9:1.3;return}
  tut.ok=true;if(ok)tut.count++;say(msg,0);fx('b',ok?880:200,.15,'triangle',.15);if(ok)fx('v',[20,30,20],0);updTut();
  tut.next=ok?1.3:1.7;if(tut.count>=(tut.goal||tut.L.goal)){tut.done=true;tut.next=1.8;tutDone[tut.L.id]=1;try{localStorage.setItem('v3d_tut',JSON.stringify(tutDone))}catch(e){}}}
function tutEv(k,d){if(!tut||tut.ok)return;const id=tut.L.id;
  if(id==='set'&&k==='set'){const ok=d===tut.want,nm={izq:'izquierda (←)',der:'derecha (→)',rapida:'rápida (↑)',pipe:'pipe (↓)',none:'ninguna: no moviste el joystick'};tutRes(ok,ok?'¡Bien colocada!':'Colocaste '+nm[d])}
  else if(id==='aim'&&k==='spike'){if(d.tip){tutRes(false,'Eso fue finta: mantén GOLPE');return}const dd=Math.hypot(B.land.x-tut.tgt[0],B.land.z-tut.tgt[1]);tutRes(dd<1.9,dd<1?'¡En el centro!':dd<1.9?'¡Justo ahí!':'Quedó a '+dd.toFixed(1)+' m del objetivo',dd<1?20:10)}
  else if(id==='auto'&&k==='spike')tutRes(true,d.tip?'¡Bien! (eso fue finta; mantenlo más para rematar)':'¡Remate automático!')
  else if(id==='meteor'&&k==='arm'){tut.armed=true;tutAtk();updTut()}
  else if(id==='meteor'&&k==='spike')tutRes(!!d.met,d.met?'☄️ ¡METEORO!':d.tip?'Eso fue finta: MANTÉN GOLPE':'Sin meteoro: arma ⚡ antes de rematar')
  else if(id==='pos'&&k==='pos'){const nm=(FORMS[FORM[0]]||FORMS.Y).pos[d]||'';tutRes(d===tut.want,d===tut.want?'¡Ahora juegas de '+nm+'!':'Ese no: busca «'+((FORMS[FORM[0]]||FORMS.Y).pos[tut.want]||'')+'»')}
  else if(id==='power'&&k==='spike')tutRes(d.pw>.75,d.pw>.75?'⚡ ¡Remate cargado!':d.tip?'Eso fue finta: mantén GOLPE más tiempo':'Te faltó carga: llena la barra antes de soltar')
  else if(id==='amague'&&k==='amague')tutRes(d.ok,d.ok?(d.real?'¡Bien! Era rápida y saltaste con el central':'🎭 ¡Leíste el amague! Saltaste con el de la punta'):d.real?'Era RÁPIDA de verdad: la colocación fue bajita al central, ahí sí había que saltar con él':d.jumped?'🎭 Te comiste el amague: la colocación fue alta a la punta':'Era amague: corre a la punta y salta con el que remata',d.real?10:20)
  else if(id==='setq'&&k==='set'){const ok=tut.want==='rapida'?d==='rapida':(d==='izq'||d==='der');tutRes(ok,ok?(tut.want==='rapida'?'⚡ ¡Rápida al central!':'🎭 ¡Amague! El central engañó al bloqueo'):tut.want==='rapida'?'Era rápida: coloca con el joystick HACIA LA RED (↑)':'Era amague: coloca a un LADO (← o →), no hacia la red')}
  else if(id==='rapida'&&k==='quick')tut.qp=d
  else if(id==='rapida'&&k==='rq')tutRes(false,d==='early'?'Saltaste muy temprano: salta cuando el balón ya esté por llegarle al colocador':'No saltaste antes: salta ANTES de que el colocador toque el balón')
  else if(id==='rapida'&&k==='spike')tutRes(tut.qp!=null,tut.qp===2?'⚡ ¡RÁPIDA PERFECTA!':tut.qp===1?'⚡ ¡Rápida! (salta un pelín más tarde para la perfecta)':'Eso no fue rápida: salta antes de la colocación',tut.qp===2?20:10)
  else if(id==='tip'&&k==='spike')tutRes(d.tip,d.tip?'¡Finta!':'Eso fue remate: solo un toque rápido')
  else if(id==='block'&&k==='block')tutRes(true,'¡Bloqueado!')
  else if(id==='serve'&&k==='serve')tutRes(!!d,d?'¡Saque con efecto!':'Sin efecto: para la aguja en la línea morada')
}
function tutRecv(perf,pressed,dash){if(!tut)return;const id=tut.L.id;
  if(id==='recv'){tut.pend={t:gt,perf,early:pressed&&!perf}}
  else if(id==='flot'||id==='wind')tut.pend={t:gt,perf,any:id}
  else if(id==='dash')tutRes(dash,dash?'¡Salvada con dash!':'La alcanzaste sin dash; la próxima usa DASH')}
function tutLanded(inb,side){if(!tut)return;st='point';pause=99;
  if(!tut.ok){const id=tut.L.id;
    const m={auto:'No le pegaste: mantén GOLPE desde que te colocan y párate en el círculo azul',recv:'No llegaste: párate dentro del círculo azul',set:'No llegaste a la pelota',aim:'No le pegaste: suelta GOLPE para saltar a tiempo',power:'No le pegaste: suelta GOLPE para saltar a tiempo',
      tip:'No le pegaste: un toque rápido a GOLPE cuando venga',block:'No lo bloqueaste: salta cuando él salte, frente a él',dash:'Se cayó: toca DASH apenas la veas',serve:'Intenta otra vez',
      meteor:'No le pegaste: mantén GOLPE apenas te coloquen',rapida:'Salta ANTES de que el colocador toque el balón, cerca de él',setq:'No llegaste a colocar: ponte en el círculo azul',amague:'Mira la colocación: bajita al central = rápida; alta a la punta = amague',flot:'Se quebró y no llegaste: espera el quiebre y muévete hacia donde cae',wind:'El viento la movió: sigue el círculo azul, no la pelota',pos:'Intenta otra vez'}[id];
    if(id==='serve'){tut.next=1.2}else tutRes(false,m)}
  if(!tut.next)tut.next=1.3}
function tutTick(dt){
  if(tut.free&&!tut.end){tut.time-=dt;if((tut.tk=(tut.tk||0)+dt)>.25){tut.tk=0;updTut()}
    if(tut.time<=0){tut.end=true;tut.done=true;tut.next=2.4;const id=tut.L.id,rec=tut.score>(trBest[id]||0);if(rec){trBest[id]=tut.score;try{localStorage.setItem('v3d_trb',JSON.stringify(trBest))}catch(e){}}
      tut.res=`${tut.name}: ${tut.score} pts`+(rec&&tut.score?' · ¡NUEVO RÉCORD!':'');say('¡Tiempo! '+tut.score+' pts'+(rec&&tut.score?' · ¡RÉCORD!':''),0);fx('s',rec&&tut.score?'win':'whi');updTut()}}
  if(tut.pend&&gt-tut.pend.t>.5){const p=tut.pend;tut.pend=null;
    if(p.any){const fl=p.any==='flot';tutRes(true,p.perf?(fl?'¡Perfecta contra el flotado!':'¡Perfecta con viento!'):(fl?'¡La sacaste!':'¡Bien leída!')+' (toca GOLPE justo al llegar para que sea perfecta)');return}
    tutRes(p.perf,p.perf?'¡Recepción perfecta!':p.late?'Muy tarde: toca GOLPE un poquito antes':p.early?'Muy pronto: espera a que llegue':'Te faltó tocar GOLPE al llegar')}
  if(tut.next>0){tut.next-=dt;if(tut.next<=0){if(tut.done)tutExit(true);else tutRound()}}
}

// ---- Bienvenida la primera vez que se abre el juego ----
const INTRO=[['🏐','¡Bienvenido a Voley 3D!','Voley arcade con solo dos botones principales. Juega de 2 vs 2 en la playa hasta 6 vs 6 en cancha gigante, contra la CPU o con amigos.'],
 ['🕹️','Muévete y recibe','El joystick (lado izquierdo de la pantalla) mueve a tu jugador. Párate en el círculo azul y toca GOLPE justo cuando llegue la pelota: pase perfecto.'],
 ['💥','Remata','Mantén GOLPE y arrastra para apuntar: el salto sale solo. Barra llena = remate cargado. Llena el botón ⚡ con buenas jugadas y lanza un METEORO.'],
 ['⚙️','A tu medida','En Opciones puedes agrandar o mover los botones, cambiar la sensibilidad del joystick o jugar en modo zurdo. ¿Practicamos primero?']];
let inI=0;
function introShow(i){inI=i;const[e,t,p]=INTRO[i];$('inE').textContent=e;$('inT').textContent=t;$('inP').textContent=p;
  $('inD').innerHTML=INTRO.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('');const last=i===INTRO.length-1;
  $('inN').textContent=last?'¡Jugar ya!':'Siguiente';$('inS').style.display=last?'none':'';$('intro').style.display='grid'}
function introEnd(go){$('intro').style.display='none';try{localStorage.setItem('v3d_intro','1')}catch(e){}if(go)scr(go)}
$('inN').addEventListener('click',()=>{initAudio();if(onbI===-2){$('intro').style.display='none';onbStep(0);return}if(inI<INTRO.length-1)introShow(inI+1);else introEnd('modes')});
$('inS').addEventListener('click',()=>{if(onbI===-2){$('intro').style.display='none';onbMark();onbI=-1;setTimeout(onbPoint,200);return}introEnd()});$('inTut').addEventListener('click',()=>{initAudio();introEnd('tutorial')});
// ---- PRIMEROS PASOS: tutorial corto para cada jugador nuevo ----
const ONB=[['recv',2],['serve',1],['power',1],['meteor',1],['block',1]];let onbI=-1;
function onbWelcome(){$('inE').textContent='🏐';$('inT').textContent='¡Bienvenido a Voley 3D!';$('inP').textContent='Te enseño lo básico en 5 pasos cortos: recepción perfecta, saque, remate cargado, meteoro y bloqueo. Toma un par de minutos.';
  $('inD').innerHTML=ONB.map(()=>'<i></i>').join('');$('inN').textContent='¡Vamos!';$('inS').textContent='Ahora no';$('inS').style.display='';$('inTut').style.display='none';$('intro').style.display='grid';onbI=-2}
function onbMark(){try{localStorage.setItem('v3d_onb','1');localStorage.setItem('v3d_intro','1')}catch(e){}}
function onbStep(i){onbI=i;const[id,g]=ONB[i],li=LES.findIndex(l=>l.id===id);tutStart(li);tut.onb=i;tut.goal=g;tut.name=`Paso ${i+1}/${ONB.length} · ${LES[li].name}`;try{updTut()}catch(e){}$('tutL').textContent='Saltar paso';try{tutShow&&tutShow()}catch(e){}}
// al terminar (o saltar) un paso pasa al siguiente; si sale con la ✕ se termina todo
function onbExit(done){const i=tut.onb,skip=!done&&tut._skip;if(!done&&!skip){tut.onb=null;onbMark();onbI=-1;return false}
  const prev=tut;tut.onb=null;tutExitRaw(prev);if(i+1<ONB.length){setTimeout(()=>onbStep(i+1),60);return true}
  onbMark();onbI=-1;mode='menu';$('ov').style.display='grid';scr('home');setTimeout(onbPoint,400);return true}
function tutExitRaw(){const t=tut;difficulty=t.prevDif;WXK=t.wx[0];WIND=t.wx[1];tut=null;$('tut').style.display='none';tgtM.visible=tgtO.visible=false;mode='menu';st='menu';HU.length=0;B.on=false;menuPreview();applyArena()}
// al final se señala el botón de Tutorial
function onbPoint(){const b=$('tutb');if(!b)return;b.classList.add('onbp');let d=$('onbB');if(!d){d=document.createElement('div');d.id='onbB';document.body.appendChild(d)}
  d.innerHTML='<b>🎉 ¡Ya sabes lo básico!</b><span>Aquí en <u>Tutorial</u> tienes más jugadas: rápidas, amagues, finta, flotado y más.</span><button>¡Entendido!</button>';
  const place=()=>{const r=b.getBoundingClientRect();const w=Math.min(260,innerWidth*.6);d.style.width=w+'px';let x=r.left-w-14,y=r.top+r.height/2;if(x<8){x=Math.max(8,r.left+r.width/2-w/2);d.style.top=(r.bottom+12)+'px';d.classList.add('dn')}else{d.style.top=Math.max(8,y-50)+'px';d.classList.remove('dn')}d.style.left=x+'px'};
  place();d.style.display='flex';const off=()=>{d.style.display='none';b.classList.remove('onbp');removeEventListener('resize',place)};addEventListener('resize',place);d.querySelector('button').onclick=off;b.addEventListener('click',off,{once:true})}
$('tutL').addEventListener('pointerdown',()=>{if(tut&&tut.onb!=null)tut._skip=true});
setTimeout(()=>{let seen=false;try{seen=!!localStorage.getItem('v3d_onb')||!!localStorage.getItem('v3d_intro')||Object.keys(tutDone).length>0}catch(e){}if(!seen&&mode==='menu'&&SCR==='home'&&!navigator.webdriver)onbWelcome()},500);

// primero la instrucción en GRANDE (el juego espera); al tocar ¡Listo! el panel queda pequeño arriba (tócalo para volver a leer)
function tutFold(m){const e=$('tut');if(e)e.classList.toggle('min',m)}
function tutShow(){if(!tut)return;const t=tutText(),kb=document.body.classList.contains('kb');$('tutMT').textContent=tut.name||tut.L.name;$('tutMX').textContent=kb?kbText(t):t;
  $('tutMS').textContent=tut.free?'Entrenamiento: 60 segundos, haz todos los puntos que puedas':tut.round>1?'Cambia la instrucción':tut.onb!=null?'Primeros pasos · tutorial corto':'Lección '+(LES.indexOf(tut.L)+1)+' de '+LES.length;$('tutM').style.display='flex';tut.hold=true}
$('tutMG').addEventListener('click',e=>{e.stopPropagation();$('tutM').style.display='none';if(tut){tut.hold=false;tutFold(true)}});
$('tutH').addEventListener('click',e=>{e.stopPropagation();const e2=$('tut');tutFold(!e2.classList.contains('min'))});
{const _ts=tutStart;tutStart=function(...a){const r=_ts.apply(this,a);tutFold(true);tutShow();return r}}
{const _te=tutExit;tutExit=function(...a){$('tutM').style.display='none';return _te.apply(this,a)}}
// lo que hay que hacer en ESTE intento, corto, siempre visible en la etiqueta (aunque esté minimizada)
function tutShort(){const L=tut.L;
  if(L.id==='set')return {izq:'⬅ Coloca a la IZQUIERDA',der:'➡ Coloca a la DERECHA',rapida:'⬆ RÁPIDA al centro',pipe:'⬇ PIPE de zaguero'}[SETW[tut.count%4][0]];
  if(L.id==='setq')return tut.want==='rapida'?'⚡ RÁPIDA: coloca ↑':'🎭 AMAGUE: coloca a un lado';
  if(L.id==='block')return '🧱 Tapa '+tut.blName+' ('+tut.blArrow+')';
  if(L.id==='aim'&&tut.tgt)return '🎯 Objetivo: '+tut.tgt[2];
  if(L.id==='pos')return '🔁 Cámbiate a «'+((FORMS[FORM[0]]||FORMS.Y).pos[tut.want]||'')+'»';
  if(L.id==='wind')return '🌬 Viento '+(WIND>0?'→':'←')+': sigue el círculo';
  return ''}
{let lastD='';const _ut=updTut;updTut=function(...a){const r=_ut.apply(this,a);const d=tut&&!tut.free?tutShort():'',e=$('tutD');
  if(e){e.textContent=d;e.style.display=d?'block':'none';if(d&&d!==lastD&&lastD&&!tut.done){say(d,0);e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}}lastD=tut?d:'';return r}}// si cambia lo que hay que hacer: aviso corto, sin volver a pausar

// por si algo deja trabado al que saca en el tutorial: a los 4 s saca igual
{const _tt=tutTick;tutTick=function(dt){const r=_tt.apply(this,arguments);if(tut&&st==='serve'&&server&&!server.hum){tut.srvW=(tut.srvW||0)+dt;if(tut.srvW>4){tut.srvW=0;SQ=null;pause=0;doServe(null)}}else if(tut)tut.srvW=0;return r}}
