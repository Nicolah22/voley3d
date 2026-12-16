// ================= RENDER Y CÁMARA =================
const UIc={};function setUI(id,prop,val){const k=id+'.'+prop;if(UIc[k]===val)return;UIc[k]=val;$(id).style[prop]=val}
function setTxt(id,t){const k=id+'#';t=String(t);if(UIc[k]===t)return;UIc[k]=t;$(id).textContent=t}
const camLook=V(0,.6,-1.5),tv2=V(),camP=V(0,7.6,16.8);cam.position.set(0,7.6,16.8);
// la cámara se calcula en coordenadas de la cancha y se lleva al mundo (en canchas grandes el mundo está escalado)
// con cámara que sigue, en canchas grandes la cámara queda más cerca del jugador (no se aleja con toda la cancha)
function camApply(win){const k=CS,near=!win&&CAMF&&k>1,hy=win?1:1+(k-1)*(near?.25:.75),kz=near?1+(k-1)*.35:k;cam.position.set(camP.x*k,camP.y*hy,camP.z*kz);cam.lookAt(camLook.x*k,camLook.y,camLook.z*k)}
function render(dt){
  const S=mode==='guest'?gS.st:st;
  // balón: giro, sombra y estela
  ball.rotation.x+=dt*9;ball.rotation.z+=dt*4;
  bsh.position.set(ball.position.x,.025,ball.position.z);const kk=clamp(1.4-ball.position.y*.12,.5,1.4);bsh.scale.set(kk,kk,1);
  const lastB=bHist[(bHn+15)%16];const spd=lastB.distanceTo(ball.position)/Math.max(dt,.001);bHist[bHn].copy(ball.position);bHn=(bHn+1)%16;
  {const met=(mode==='guest'?GB.special&&GB.on:B.special&&B.on)&&S==='play',pw=!met&&(mode==='guest'?GB.strong&&GB.on:B.strong&&B.on)&&S==='play',tk=met?2:pw?1:0;if(tk!==UIc.met){UIc.met=tk;trail.forEach((m,i)=>m.material.color.set(met?(i<3?0xffe14d:0xff5a1a):pw?(i%2?0x7fe0ff:0xffffff):0xfff1a8));ball.scale.set((met?1.25:1)/CS,met?1.25:1,(met?1.25:1)/CS);if(!met)trail.forEach(m=>m.scale.set(1/CS,1,1/CS))}
  trail.forEach((m,i)=>{const hp=bHist[(bHn+16-1-(i+1)*2)%16];m.visible=(spd>11||met)&&S==='play';if(m.visible){m.position.copy(hp);if(met){const k=1.3+Math.random()*.4;m.scale.set(k/CS,k,k/CS)}}})}
  updFx(dt);applyLooks();updFaces();sTick();updCrowd(dt);updWx(dt);updAura(performance.now()/1000);updBolts(dt);updFire(performance.now()/1000,dt);const ovOn=$('ov').style.display!=='none';$('kbl').classList.toggle('show',!ovOn&&mode!=='menu');$('kbSp').classList.toggle('show',!ovOn&&mode!=='menu');setUI('hud','display',tut||ovOn?'none':'flex');setUI('pauseB','display',(mode==='cpu'&&!tut)||mode==='host'||mode==='guest'?(($('ov').style.display==='none')?'block':'none'):'none');setUI('emoB','display',UIc['pauseB.display']==='block'?'block':'none');if(UIc['pauseB.display']!=='block')$('emoBar').classList.remove('on');
  applyView(mode==='guest'?gS.v:(LH()?viewFor(LH()):null),dt);
  setUI('repl','display',S==='replay'?'block':'none');
  {const on=(mode==='host'||mode==='guest')&&pingMs!=null;setUI('lat','display',on?'block':'none');if(on){setTxt('lat',pingMs+' ms');setUI('lat','color',pingMs<100?'#7dff9a':pingMs<200?'#ffe14d':'#ff8a7a')}}
  const sc=mode==='guest'?gS.sc:score;setTxt('sa',sc[LT]);setTxt('sb',sc[1-LT]);
  {const ss=mode==='guest'?gS.ss:sets,sn=mode==='guest'?gS.sn:setNo,multi=mode==='guest'?gS.mn>1:fmt.n>1;setUI('setl','display',multi&&mode!=='menu'?'inline':'none');if(multi)setTxt('setl',`Set ${sn} · ${ss[LT]}–${ss[1-LT]}`)}
  // cámara
  const por=innerWidth<innerHeight;cam.fov=(por?72:52)-(CS<1.2?(CS-1)*38:0); // cancha un poco más grande: un pelín de zoom para que la cámara no se sienta lejos
  cam.updateProjectionMatrix();
  if(WIN&&(S!=='over'||mode==='menu'))WIN=null;
  document.body.classList.toggle('winS',!!WIN);
  if(WIN){[selM,arrow,landM,landO,aimM,xM].forEach(m=>m.visible=false);const t=performance.now()/1000-WIN.t0,wp=T[WIN.w].filter(p=>!p.out),lp=T[1-WIN.w].filter(p=>!p.out),sz=WIN.w?-1:1,n=wp.length,zc=sz*4.2/CS;
    cam.fov=por?62:46;cam.updateProjectionMatrix();camP.lerp(tv.set(0,1.9,zc+sz*(por?7.5:5.2)/CS),Math.min(1,dt*2.5));camLook.lerp(tv2.set(0,.95,zc),Math.min(1,dt*3));
    wp.forEach((p,i)=>{const x=(i-(n-1)/2)*1.5/CS;p.g.position.x=x;p.g.position.z=zc;celebrate(p,p.look.cel||0,t+i*.37,Math.atan2(camP.x-x,camP.z-zc))});
    lp.forEach(p=>{p.g.position.set(p.pos.x,0,p.pos.z);sadPose(p,p.team?0:Math.PI)});camApply(1);renderer.render(scene,cam);return}
  // celebración en grupo al ganar el set: el equipo se junta en ronda, salta y choca las manos
  if(SCEL){const t=performance.now()/1000-SCEL.t0,dur=T[SCEL.w].some(p=>p.look&&p.look.cel===14)?3.4:2.1;if(t>dur||S==='over')SCEL=null;else{const wp=T[SCEL.w].filter(p=>!p.out),n=wp.length,cz=(SCEL.w?-1:1)*4.4/CS,R=(n>2?.85:.55)/CS,k=Math.min(1,t*3);
    wp.forEach((p,i)=>{const a=i/n*Math.PI*2+.4,x=Math.sin(a)*R,z=cz+Math.cos(a)*R,g=p.g;g.position.x+=(x-g.position.x)*k;g.position.z+=(z-g.position.z)*k;
      celebrate(p,t>1.1?1:0,t*1.2+i*.18,Math.atan2(-Math.sin(a),-Math.cos(a)));if(t>.25&&t<1.1){p.hl.position.set(-.18,1.55,.42);p.hr.position.set(.18,1.55,.42);updArms(p)}})}}
  if(S==='replay'){const b=ball.position,slow=!!(typeof repSpeed==='function'&&rep&&rep.best===1&&(rep.slowOn=rep.slowOn?repSpeed()<.6:repSpeed()<.3));// en la cámara lenta la cámara se acerca a la jugada
    camP.lerp(slow?tv.set(b.x*.5+6.2/CS,Math.max(2.2,b.y*.6+1.2),b.z*.85):tv.set(9.5/CS,3.4,b.z*.7),Math.min(1,dt*(slow?2:3)));camLook.lerp(tv2.set(b.x*(slow?.8:.4),slow?Math.max(1.2,b.y*.8):1.5,b.z),Math.min(1,dt*5));{const e=$('repl');if(e.classList.contains('slow')!==slow)e.classList.toggle('slow',slow)}}
  else{const s=LT?-1:1,v=mode==='guest'?gS.v:(LH()?viewFor(LH()):null),cp=v&&ALL[v.ci]?ALL[v.ci].g.position:null;
    const fol=CAMF&&cp&&S!=='menu',big=CS>1.2&&fol,dz=fol?clamp((Math.abs(cp.z)-5.5)*(big?.45+(CS-1)*1.6:.45),big?-2.8:-1.8,big?3:2.2):0;
    camX+=((cp?cp.x*(fol?(big?Math.min(.8,.6+(CS-1)*.8):.6):.35):0)-camX)*Math.min(1,dt*3);camS+=((v&&(v.ms||v.sv!=null)?(v.ms?1.75:1):0)-camS)*Math.min(1,dt*3);camZ+=(dz-camZ)*Math.min(1,dt*2.5);
    camP.lerp(tv.set(camX,(por?10.5:7.6)+camS*1.8,s*((por?19:16.8)+camS*4.5+camZ)),Math.min(1,dt*6));
    if(shake>0){shake-=dt;camP.x+=rnd(-.3,.3)*shake;camP.y+=rnd(-.3,.3)*shake}
    camLook.lerp(tv2.set(camX*(CAMF?(CS>1.2?.9:.65):.5),por?0:.6,s*((por?-.5:-1.5)+camZ*.55)),Math.min(1,dt*6))}
  if(cineT>0&&S==='play'){const b=ball.position,hp=cineP?cineP.g.position:b,s=LT?-1:1;camP.lerp(tv.set(hp.x+2.6*s,hp.y+1.6,hp.z+3.2*s),Math.min(1,dt*7));camLook.lerp(tv2.set(b.x,b.y,b.z),Math.min(1,dt*9))}
  camApply(0);decorTick(dt,performance.now()/1000); // decorado animado; lo del lado de la cámara se oculta
  if(camPunch>0){camPunch=Math.max(0,camPunch-dt*4);cam.fov-=8*camPunch;cam.updateProjectionMatrix()}
  document.body.classList.toggle('cv',mode==='menu'&&SCR==='custom');
  {const on=mode==='menu'&&$('ov').style.display!=='none';const o=on&&SCR==='online',c=on&&SCR==='create';if(document.body.classList.contains('onl')!==o)document.body.classList.toggle('onl',o);if(document.body.classList.contains('crt')!==c)document.body.classList.toggle('crt',c)}
  {const hm=mode==='menu'&&SCR==='home'&&innerWidth>innerHeight&&$('ov').style.display!=='none'&&!(document.getElementById('intro')&&$('intro').style.display==='grid');if(document.body.classList.contains('hm')!==hm)document.body.classList.toggle('hm',hm);
   if(hm){const p=TA[0][menuSlot]||TA[0][1],t=performance.now()/1000;gsc(p.g,1);p.b.rotation.set(0,0,0);setLegs(p,-.04,-.04,.08,.08);p.g.position.y=Math.abs(Math.sin(t*1.6))*.04;p.g.rotation.set(0,homeRot+(homeDrag?0:Math.sin(t*.5)*.3),0);czStage(p,true);
     const gp=p.g.getWorldPosition(tv2);cam.fov=34;cam.updateProjectionMatrix();cam.position.set(gp.x,1.35,gp.z+5.4);cam.lookAt(gp.x,.95,gp.z);renderer.render(scene,cam);return}}
  if(mode==='menu'&&SCR==='custom'){const p=TA[0][menuSlot]||TA[0][1],t=performance.now()/1000;
    if(czTab==='win'){p.g.position.set(p.pos.x,0,p.pos.z);celebrate(p,CUS.cel||0,t,custRot)}else{gsc(p.g,1);p.b.rotation.set(0,0,0);setLegs(p,-.04,-.04,.08,.08);p.g.rotation.set(0,custRot+Math.sin(t*.7)*.35,0)}czStage(p,true);
    if(czTab==='ball'){setBall(CUS.ball||0);ball.visible=true;ball.position.set(p.pos.x+.75,1.25+Math.abs(Math.sin(t*3.2))*.7,p.pos.z+.35)}
    const gp=p.g.getWorldPosition(tv2);cam.fov=por?50:34;cam.updateProjectionMatrix();cam.position.set(gp.x+(por?0:.85),por?1.45:1.3,gp.z+(por?6:5.1)); // altura fija: las celebraciones con salto no mueven la cámara
    cam.lookAt(gp.x+(por?0:.85),por?-.4:.98,gp.z)}else czStage(null,false);
  renderer.render(scene,cam);
}
let custRot=0,camZ=0,CAMF=true;try{CAMF=localStorage.getItem('v3d_cam')!=='0'}catch(e){}
let perfAcc=0,perfN=0,lowQ=0,perfWarm=0; // calidad automática por pasos: 0 normal, 1 menos resolución, 2 baja
let last=performance.now(),lastSend=0,snapN=0,gSnapN=0;
// ---- invitado: su jugador y el balón se calculan en su celular (sin esperar al anfitrión) ----
const GB={from:V(),to:V(),h:0,T:1,t:0,on:false,wob:0,wf:0},gPred=V();let gPredOK=false;
// búfer de interpolación: se dibuja un poquito en el pasado (~80-200 ms) entre dos fotos del anfitrión, así los paquetes que llegan a destiempo no se ven como tirones
const gBuf=[];let gJit=0,gLastAr=0;
function gBufPush(c){const now=performance.now();if(gLastAr){const d=now-gLastAr;gJit+=(Math.abs(d-33)-gJit)*.1}gLastAr=now;gBuf.push({t:now,c});if(gBuf.length>30)gBuf.shift()}
function gInterp(){const n=gBuf.length;if(n<2)return gS.c;const delay=clamp(70+gJit*2.2,70,200),rt=performance.now()-delay;
  let i=n-1;while(i>0&&gBuf[i-1].t>rt)i--;if(i===0)return gBuf[0].c;
  const A=gBuf[i-1],Bq=gBuf[i];if(rt>=Bq.t)return Bq.c;const f=(rt-A.t)/Math.max(1,Bq.t-A.t);
  const P=A.c.P.map((a,j)=>{const b=Bq.c.P[j];if(!b)return a;const o=a.map((v,k)=>k===15?b[k]:v+(b[k]-v)*f);let da=b[3]-a[3];da=Math.atan2(Math.sin(da),Math.cos(da));o[3]=a[3]+da*f;
    if(Math.hypot(b[0]-a[0],b[2]-a[2])>2.5)return b;return o});// saltos grandes (cambio de saque, reinicio) van directo
  return {P,b:A.c.b.map((v,k)=>v+(Bq.c.b[k]-v)*f)}}
// inicio: arrastra sobre el jugador para girarlo
let homeRot=0,homeDrag=null;
addEventListener('pointerdown',e=>{if(!document.body.classList.contains('hm'))return;const t=e.target;if(t.closest&&t.closest('button,#pbadge,#onbB,#intro'))return;homeDrag={x:e.clientX,r:homeRot}},{passive:true});
addEventListener('pointermove',e=>{if(homeDrag)homeRot=homeDrag.r+(e.clientX-homeDrag.x)*.012},{passive:true});
['pointerup','pointercancel'].forEach(ev=>addEventListener(ev,()=>{homeDrag=null},{passive:true}));
function guestFrame(dt){
  if(!gS.c)return;const v=gS.v,me=v?v.ci:-1,p=ALL[me];
  const replay=gS.st==='replay';
  applyCap(replay?gS.c:gInterp(),replay?Math.min(1,dt*20):Math.min(1,dt*30),replay?-1:me,!replay&&GB.on);
  // balón: trayectoria local
  if(!replay&&GB.on){GB.t+=dt;const s=GB.t/GB.T,o=ball.position;o.lerpVectors(GB.from,GB.to,s);o.y=Math.max(R,GB.from.y+(GB.to.y-GB.from.y)*s+4*GB.h*s*(1-s));if(GB.wob&&s<1)o.x+=GB.wob*Math.sin(Math.PI*GB.wf*s)*Math.sin(Math.PI*s);if(GB.brk)o.x-=GB.brk*(1-brkS(s));if(GB.wx)o.x+=GB.wx*s*s}
  // jugador propio: se mueve ya con el joystick y se corrige suave hacia lo que dice el anfitrión
  if(p&&!replay){const a=gS.c.P[me],g=p.g;
    if(!gPredOK){gPred.set(a[0],0,a[2]);gPredOK=true}
    const diving=Math.abs(a[4])>.4,serving=v&&v.sv!=null;
    const sm=LT?-1:1;let mx=sm*inp.x,mz=sm*inp.z;const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}
    if(!diving&&!serving&&gS.st==='play'||gS.st==='serve'&&!serving){const spd=6.2*VK*(a[1]>.2?.6:1);gPred.x+=mx*spd*dt;gPred.z+=mz*spd*dt}
    const ex=a[0]-gPred.x,ez=a[2]-gPred.z,err=Math.hypot(ex,ez),kc=err>1.6||diving||serving?1:Math.min(1,dt*3.5);
    gPred.x+=ex*kc;gPred.z+=ez*kc;gPred.x=clamp(gPred.x,-7,7);gPred.z=LT?clamp(gPred.z,-11,-.35):clamp(gPred.z,.35,11);
    g.position.x=gPred.x;g.position.z=gPred.z;
    const face=l>.25&&a[1]<.15&&!diving?Math.atan2(mx,mz):a[3];g.rotation.y=lerpAng(g.rotation.y,face,Math.min(1,dt*12));
  }else gPredOK=false;
}
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000,dt=Math.min(.033,raw);last=now;
  if(lowQ<2&&QUAL==='auto'&&(st==='play'||mode==='guest')&&(perfWarm+=raw)>5&&raw<.1){perfAcc+=raw;if(++perfN>=180){if(perfAcc/perfN>.027){lowQ++;applyQ();perfWarm=0;if(lowQ===2)try{prToast('Calidad baja automática para que vaya fluido · cámbiala en Opciones')}catch(e){}}perfAcc=0;perfN=0}}
  if(hitStop>0){hitStop-=raw}else if(mode==='cpu'||mode==='host'){if(st!=='over'&&!paused){
      {const lh=LH();if(lh&&lh.mine)try{mouseAim(lh)}catch(e){}if(lh){const s=lh.team?-1:1;lh.inp.x=s*inp.x;lh.inp.z=s*inp.z;lh.aim.x=aimV.x;lh.aim.y=aimV.y;if(aimV.used)lh.aimUsed=true}}
      step(dt*TS)}}
  else if(mode==='guest'){gt+=dt;guestFrame(dt*TS)}
  else{gt+=dt;ALL.forEach(p=>updP(p,dt))}
  render(dt);
  if(now-lastSend>33){lastSend=now;
    if(mode==='host'&&GUESTS.length){const base={t:'s',n:++snapN,c:cap(),st,sc:score,gm:GAME,ar:ARN[arenaKey(GAME)],bf:BFLIP?1:0,bl:ballK,ss:sets,sn:setNo,mn:fmt.n,
        bt:B.on&&st==='play'?[r2(B.from.x),r2(B.from.y),r2(B.from.z),r2(B.to.x),r2(B.to.y),r2(B.to.z),r2(B.h),r2(B.T),Math.round(B.t*1000)/1000,r2(B.wob),B.wf,B.special?1:0,r2(B.brk||0),r2(B.wx||0),B.strong?1:0]:0,cf:ALL.filter(p=>p.hum&&chargeFull(p.hum)).map(p=>p.idx),fa:ALL.filter(p=>p.hum&&p.hum.specArm).map(p=>p.idx),wx:[WXK,r2(WIND)]};
      const fxq=netQ.length?{t:'fx',a:netQ.splice(0)}:null;
      GUESTS.forEach(gu=>{if(!gu.c||!gu.c.open)return;const fast=gu.u&&gu.u.open?gu.u:gu.c;base.v=viewFor(gu.h);try{fast.send(base);if(fxq)gu.c.send(fxq)}catch(e){}})}
    else if(mode==='guest'&&conn&&conn.open){if(gS.v&&gS.v.am)try{mouseAim({team:gS.v.tm,p:1})}catch(e){}const fast=uconn&&uconn.open?uconn:conn;fast.send({t:'i',x:r2(inp.x),z:r2(inp.z),ax:r2(aimV.x),ay:r2(aimV.y),au:aimV.used?1:0})}}
}
function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
// iPhone/iPad: al girar, Safari avisa antes de tener el tamaño final; se repite el ajuste un par de veces
{const late=()=>{resize();setTimeout(resize,250);setTimeout(resize,700)};addEventListener('orientationchange',late);if(window.visualViewport)visualViewport.addEventListener('resize',late);addEventListener('pageshow',late)}
// Safari ignora user-scalable=no: se bloquea el zoom con dos dedos y con doble toque (al tocar rápido los botones)
{['gesturestart','gesturechange','gestureend'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault(),{passive:false}));
  let lastTE=0;document.addEventListener('touchend',e=>{const n=performance.now(),t=e.target;if(n-lastTE<350&&!(t&&t.closest&&t.closest('button,a,input,textarea,select,label,[data-mgo]')))e.preventDefault();lastTE=n},{passive:false});
  document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false})}
