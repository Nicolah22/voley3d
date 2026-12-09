// ================= TUTORIAL =================
const LES=[
 {id:'recv',slot:1,goal:3,name:'Recepción perfecta',sub:'Toca GOLPE justo a tiempo',txt:'La CPU te saca a ti. Párate dentro del círculo azul y toca GOLPE justo cuando la pelota te llegue a los brazos (ni antes ni después).'},
 {id:'set',slot:2,goal:4,name:'Colocar a voluntad',sub:'Elige a quién colocas',txt:''},
 {id:'auto',slot:1,goal:3,name:'Remate automático',sub:'Mantén GOLPE y listo',txt:'Cuando te coloquen, solo MANTÉN GOLPE presionado: tu jugador salta solo en el momento justo y remata cuando la pelota le llega. Mientras más lo mantienes, más fuerte.'},
 {id:'aim',slot:1,goal:3,name:'Apuntar el remate',sub:'Arrastra sobre GOLPE',txt:'Mantén GOLPE y, sin soltarlo, arrastra el dedo: la mira roja muestra a dónde va. Ponla en el círculo amarillo; el salto sale solo, no tienes que soltar a tiempo.'},
 {id:'power',slot:1,goal:3,name:'Remate fuerte',sub:'Carga la barra',txt:'Mantén GOLPE hasta llenar la barra de fuerza (puedes seguir manteniéndolo): el salto sale solo en el momento justo. Barra llena = remate fuerte.'},
 {id:'tip',slot:1,goal:3,name:'Finta',sub:'Toque rápido sobre el bloqueo',txt:'Cuando te coloquen, da solo un TOQUE RÁPIDO a GOLPE (sin mantenerlo): saltas solo en el momento justo y la dejas caer corta detrás del bloqueo.'},
 {id:'block',slot:2,goal:2,name:'Bloqueo dirigido',sub:'Tapa diagonal o línea',txt:''},
 {id:'serve',slot:1,goal:2,name:'Saque con efecto',sub:'La línea morada',txt:'Elige un saque y toca GOLPE justo cuando la aguja pase por la LÍNEA MORADA de la barra. Fuerte = con efecto, Pasito = flotado, Globo = al cielo.'},
 {id:'dash',slot:1,goal:3,name:'Dash',sub:'Tírate por el balón',txt:'La pelota va a caer lejos de ti. Toca DASH apenas la veas (mejor con el joystick hacia la pelota) para tirarte y salvarla.'}];
const SETW=[['izq','Coloca a la IZQUIERDA: ponte en el círculo y ARRASTRA GOLPE hacia ← antes de que llegue la pelota'],['der','Coloca a la DERECHA: arrastra GOLPE hacia →'],['rapida','RÁPIDA al centro: arrastra GOLPE hacia ↑'],['pipe','PIPE de zaguero: arrastra GOLPE hacia ↓']];
const AIMT=[[-3,-7.4,'diagonal profunda'],[3.3,-6.8,'por la línea'],[-2.2,-3,'corta al centro'],[1.5,-8,'al fondo']];
let tut=null,tutDone={};try{tutDone=JSON.parse(localStorage.getItem('v3d_tut')||'{}')}catch(e){}
const tgtM=ring(0xffe14d,.95,1.3),tgtO=ring(0x3a2a00,.85,1.42);tgtO.material.opacity=.6;tgtO.position.y=.026;
function tutText(){const L=tut.L;
  if(L.id==='set')return SETW[tut.count%4][1];
  if(L.id==='block')return `El rival va a rematar ${tut.blName}. Párate en la red frente a él, SALTA cuando él salte y mantén el joystick ${tut.blArrow} para tapar ese lado.`;
  if(L.id==='aim'&&tut.tgt)return L.txt+' Objetivo: '+tut.tgt[2]+'.';
  return L.txt}
function updTut(){if(!tut)return;
  if(tut.free){const m=1+Math.min(tut.streak>0?tut.streak-1:0,4)*.25;$('tutT').textContent=`${tut.name} · ⏱ ${Math.max(0,Math.ceil(tut.time))} s · ${tut.score} pts`;
    $('tutpr').innerHTML=tut.streak>1?`<span class="tsc">🔥 Racha ${tut.streak} · x${m.toFixed(2)}</span>`:'';$('tutX').textContent=document.body.classList.contains('kb')?kbText(tutText()):tutText();return}
  $('tutT').textContent=tut.L.name+' · '+Math.min(tut.count,tut.L.goal)+'/'+tut.L.goal;
  $('tutpr').innerHTML=Array.from({length:tut.L.goal},(_,i)=>`<i class="${i<tut.count?'ok':''}"></i>`).join('');$('tutX').textContent=document.body.classList.contains('kb')?kbText(tutText()):tutText()}
function buildLessons(){$('lesl').innerHTML=LES.map((l,i)=>`<button data-l="${i}" class="${tutDone[l.id]?'done':''}">${l.name}<small>${l.sub}</small></button>`).join('')}
$('lesl').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b)tutStart(+b.dataset.l)});

$('tutQ').addEventListener('click',()=>tutExit(false));$('tutL').addEventListener('click',()=>tutExit(false));
function tutStart(i,free){initAudio();const L=LES[i];setGame('sala');mode='cpu';LT=0;MYHID=0;HU.length=0;const th=mkH(0,true,0);th.cus=CUS;th.form='Y';th.slot=L.slot;HU.push(th);
  setForm(0,'Y');setForm(1,'Y');tut={L,count:0,round:0,next:0,ok:false,done:false,pend:null,prevDif:difficulty,free:!!free,time:60,score:0,streak:0,name:free?(TRAIN.find(x=>x[0]===L.id)||[0,L.name])[1]:L.name};difficulty='facil';resetMatch();
  hideMenu();$('tut').style.display='block';$('lb').textContent='CPU';$('tutL').textContent=free?'Otro ejercicio':'Otra lección';tutRound()}
function tutExit(done){if(!tut)return;difficulty=tut.prevDif;const fr=tut.free,res=tut.res;tut=null;$('tut').style.display='none';tgtM.visible=tgtO.visible=false;
  mode='menu';st='menu';HU.length=0;B.on=false;menuPreview();$('ov').style.display='grid';scr(fr?'train':'tutorial');
  if(done)$('ovP').textContent=fr?(res||'¡Buen entrenamiento!'):'¡Lección completada!'}
function freezeMates(){T[0].forEach(p=>{if(!isH(p)){p.tgt=p.pos.clone();p.react=99}})}
function tutRound(){const L=tut.L,h=LH();tut.ok=false;tut.next=0;tut.pend=null;tut.round++;tgtM.visible=tgtO.visible=false;
  setupServe(1);pause=99;const me=h.p;
  if(L.id==='recv'){pause=1.0}
  else if(L.id==='serve'){setupServe(0)}
  else if(L.id==='set'){st='play';const pas=T[0][0];pas.pos.set(-2.2,0,5.5);me.pos.set(0,0,1.9);
    launch(V(pas.pos.x,1,pas.pos.z),V(rnd(-.3,.3),2,2.1),4.4,1.5);touches=1;poss=0;lastTeam=0;lastP=pas;lastKind='pass';
    roles.resp=me;roles.pt=V(B.to.x,0,B.to.z);h.mine=true;tut.want=SETW[tut.count%4][0]}
  else if(L.id==='aim'||L.id==='power'||L.id==='tip'||L.id==='auto'){st='play';const s=T[0][2];s.pos.set(0,0,1.2);me.pos.set(2.4,0,3.4);
    launch(V(0,2,1.2),V(2.6,2.95,1.0),4.9,1.55);touches=2;poss=0;lastTeam=0;lastP=s;lastKind='set';roles.hitter=me;roles.spot={x:2.6,z:1};h.mine=true;h.aimUsed=false;h.attackPow=0;
    if(L.id==='aim'){tut.tgt=tut.free?[rnd(-3.6,3.6),-rnd(2.6,8.2),'donde está el círculo']:AIMT[tut.round%AIMT.length];[tgtM,tgtO].forEach(m=>{m.visible=true;m.position.x=tut.tgt[0];m.position.z=tut.tgt[1]})}
    if(L.id!=='aim'&&L.id!=='auto'){const bl=blockerFor(1,2.6);if(bl){bl.pos.set(2.4,0,-.8);bl.tgt=V(2.6,0,-.6);bl.react=0;bl.jumpAt=gt+1.55-.32}}}
  else if(L.id==='block'){st='play';me.pos.set(0,0,1.2);const s=T[1][2],hit=T[1][tut.round%2],X=hit.base.x>0?2.6:-2.6,diag=tut.round%3!==1;
    s.pos.set(0,0,-1.5);hit.pos.set(X,0,-3.2);launch(V(0,2,-1.5),V(X,2.95,-1),4.8,1.7);touches=2;poss=1;lastTeam=1;lastP=s;lastKind='set';
    roles.hitter=hit;hit.tgt=V(X,0,-1.35);hit.react=0;hit.jumpAt=gt+1.7-.37;
    tut.blTo=diag?-Math.sign(X)*rnd(2.2,3.5):Math.sign(X)*rnd(3.4,4.1);tut.blName=diag?'en DIAGONAL':'por la LÍNEA';tut.blArrow=tut.blTo>X?'→':'←'}
  else if(L.id==='dash'){st='play';me.pos.set(0,0,4.6);freezeMates();T[0].forEach(p=>{if(!isH(p))p.pos.set(p.base.x>0?4.2:-4.2,0,8.6)});
    const sd=tut.round%2?1:-1,tx=clamp(me.pos.x+sd*rnd(2.7,3.3),-4.2,4.2),tz=me.pos.z+rnd(-.5,.5);
    {const f=V(rnd(-2,2),2.6,-3),to=V(tx,R,tz);launch(f,to,clearPeak(f,to,3)+.45,1.25)}touches=3;poss=1;lastTeam=1;lastKind='free';lastP=T[1][0];roles.resp=me;roles.pt=V(tx,0,tz);h.mine=true}
  if(L.id!=='dash'&&L.id!=='serve')T[0].forEach(p=>{if(!isH(p)&&p!==lastP)p.tgt=p.base.clone()});
  updTut();
}
function tutRes(ok,msg,pts){if(!tut||tut.ok)return;
  if(tut.free){tut.ok=true;if(tut.end)return;if(ok){tut.streak++;tut.count++;const g=Math.round((pts||10)*(1+Math.min(tut.streak-1,4)*.25));tut.score+=g;msg+=' +'+g}else tut.streak=0;
    say(msg,0);fx('b',ok?880:200,.15,'triangle',.15);if(ok)fx('v',[20,30,20],0);updTut();tut.next=ok?.9:1.3;return}
  tut.ok=true;if(ok)tut.count++;say(msg,0);fx('b',ok?880:200,.15,'triangle',.15);if(ok)fx('v',[20,30,20],0);updTut();
  tut.next=ok?1.3:1.7;if(tut.count>=tut.L.goal){tut.done=true;tut.next=1.8;tutDone[tut.L.id]=1;try{localStorage.setItem('v3d_tut',JSON.stringify(tutDone))}catch(e){}}}
function tutEv(k,d){if(!tut||tut.ok)return;const id=tut.L.id;
  if(id==='set'&&k==='set'){const ok=d===tut.want,nm={izq:'izquierda (←)',der:'derecha (→)',rapida:'rápida (↑)',pipe:'pipe (↓)',none:'ninguna: no moviste el joystick'};tutRes(ok,ok?'¡Bien colocada!':'Colocaste '+nm[d])}
  else if(id==='aim'&&k==='spike'){if(d.tip){tutRes(false,'Eso fue finta: mantén GOLPE');return}const dd=Math.hypot(B.land.x-tut.tgt[0],B.land.z-tut.tgt[1]);tutRes(dd<1.9,dd<1?'¡En el centro!':dd<1.9?'¡Justo ahí!':'Quedó a '+dd.toFixed(1)+' m del objetivo',dd<1?20:10)}
  else if(id==='auto'&&k==='spike')tutRes(true,d.tip?'¡Bien! (eso fue finta; mantenlo más para rematar)':'¡Remate automático!')
  else if(id==='power'&&k==='spike')tutRes(d.pw>.75,d.pw>.75?'¡Remate fuerte!':d.tip?'Eso fue finta: mantén GOLPE más tiempo':'Te faltó carga: llena la barra antes de soltar')
  else if(id==='tip'&&k==='spike')tutRes(d.tip,d.tip?'¡Finta!':'Eso fue remate: solo un toque rápido')
  else if(id==='block'&&k==='block')tutRes(true,'¡Bloqueado!')
  else if(id==='serve'&&k==='serve')tutRes(!!d,d?'¡Saque con efecto!':'Sin efecto: para la aguja en la línea morada')
}
function tutRecv(perf,pressed,dash){if(!tut)return;const id=tut.L.id;
  if(id==='recv'){tut.pend={t:gt,perf,early:pressed&&!perf}}
  else if(id==='dash')tutRes(dash,dash?'¡Salvada con dash!':'La alcanzaste sin dash; la próxima usa DASH')}
function tutLanded(inb,side){if(!tut)return;st='point';pause=99;
  if(!tut.ok){const id=tut.L.id;
    const m={auto:'No le pegaste: mantén GOLPE desde que te colocan y párate en el círculo azul',recv:'No llegaste: párate dentro del círculo azul',set:'No llegaste a la pelota',aim:'No le pegaste: suelta GOLPE para saltar a tiempo',power:'No le pegaste: suelta GOLPE para saltar a tiempo',
      tip:'No le pegaste: un toque rápido a GOLPE cuando venga',block:'No lo bloqueaste: salta cuando él salte, frente a él',dash:'Se cayó: toca DASH apenas la veas',serve:'Intenta otra vez'}[id];
    if(id==='serve'){tut.next=1.2}else tutRes(false,m)}
  if(!tut.next)tut.next=1.3}
function tutTick(dt){
  if(tut.free&&!tut.end){tut.time-=dt;if((tut.tk=(tut.tk||0)+dt)>.25){tut.tk=0;updTut()}
    if(tut.time<=0){tut.end=true;tut.done=true;tut.next=2.4;const id=tut.L.id,rec=tut.score>(trBest[id]||0);if(rec){trBest[id]=tut.score;try{localStorage.setItem('v3d_trb',JSON.stringify(trBest))}catch(e){}}
      tut.res=`${tut.name}: ${tut.score} pts`+(rec&&tut.score?' · ¡NUEVO RÉCORD!':'');say('¡Tiempo! '+tut.score+' pts'+(rec&&tut.score?' · ¡RÉCORD!':''),0);fx('s',rec&&tut.score?'win':'whi');updTut()}}
  if(tut.pend&&gt-tut.pend.t>.5){const p=tut.pend;tut.pend=null;
    tutRes(p.perf,p.perf?'¡Recepción perfecta!':p.late?'Muy tarde: toca GOLPE un poquito antes':p.early?'Muy pronto: espera a que llegue':'Te faltó tocar GOLPE al llegar')}
  if(tut.next>0){tut.next-=dt;if(tut.next<=0){if(tut.done)tutExit(true);else tutRound()}}
}
