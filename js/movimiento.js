// ================= JUGADORES: MOVIMIENTO Y POSES =================
const POSE={idle:[[-.42,.72,.08],[.42,.72,.08]],recv:[[-.12,.8,.42],[.12,.8,.42]],set:[[-.2,1.98,.2],[.2,1.98,.2]],block:[[-.26,2.22,.14],[.26,2.22,.14]],
  wind:[[-.3,1.75,.3],[.34,2.08,-.34]],swing:[[-.3,1.15,.25],[.3,1.5,.58]],jump:[[-.32,1.7,.05],[.32,1.7,.05]],dive:[[-.16,.85,.62],[.16,.85,.62]],
  toss:[[-.3,1.55,.32],[.42,.72,.08]],serve:[[-.3,1.1,.2],[.3,2.0,.4]],ready:[[-.28,.6,.3],[.28,.6,.3]],cheer:[[-.36,1.9,.1],[.36,1.9,.1]],sad:[[-.3,.5,.16],[.3,.5,.16]],
  clap:[[-.05,1.25,.45],[.05,1.25,.45]],clap2:[[-.3,1.25,.4],[.3,1.25,.4]],taunt:[[-.52,1.5,.12],[.52,1.5,.12]],taunt2:[[-.46,1.62,.2],[.46,1.62,.2]],angry:[[-.3,.92,.36],[.3,.92,.36]],angry2:[[-.3,1.02,.3],[.3,1.02,.3]]};
// ---- IA viva: cuando no le toca, se acomoda según dónde está el balón, se prepara y da pasitos ----
const idleOf=p=>!isH(p)&&p!==roles.resp&&p!==roles.hitter&&!p.jumpAt&&p.tgt&&(p.tgt===p.lt||Math.abs(p.tgt.x-p.base.x)+Math.abs(p.tgt.z-p.base.z)<.05);
function liveTarget(p,dt){const lt=p.lt||(p.lt=V());p.ltT=(p.ltT||0)-dt;
  if(p.ltT>0)return lt;p.ltT=.18;
  const away=p.team?-1:1,front=Math.abs(p.base.z)<3.2,bx=B.on?B.p.x:(server?server.pos.x:0),ownSide=B.on?(B.p.z>0)===(p.team===0):serveTeam!==p.team;
  if((p.jT=(p.jT||0)-.18)<=0){p.jT=rnd(.7,1.5);p.jx=rnd(-.28,.28);p.jz=rnd(-.2,.2)}
  let dx=clamp((bx-p.base.x)*.22,-1,1),dz=0;
  if(st==='play'&&B.on){
    if(poss!==p.team&&touches>=1){// el rival arma el ataque
      if(front){const sx=roles.spot?roles.spot.x:bx;dx=clamp(sx-p.base.x,-2.6,2.6)*.75;dz=-(Math.abs(p.base.z)-1.0)*.6}
      else{dz=.55;dx=clamp(((roles.spot?roles.spot.x:bx)-p.base.x)*.3,-1.2,1.2)}}
    else if(poss===p.team&&touches>=1&&roles.spot){// cubrir al que remata
      const hx=roles.spot.x;dx=clamp((hx-p.base.x)*.3,-1.4,1.4);if(!front)dz=-.6}
    else if(ownSide&&!front)dz=.25}
  else if(st==='serve'&&!ownSide){dz=front?0:.3}
  lt.set(p.base.x+dx+p.jx,0,p.base.z+away*(dz+p.jz));return lt}
function poseOf(p){
  if(p.dashT>0||p.recT>0)return 'dive';
  if(p.hitT>0)return p.lastPose;
  const h=p.hum,hum=isH(p);
  if(p.y>.15){if(p===roles.hitter||p===roles.tempo||(hum&&(h.charging||h.attackPow>0||h.savedPow>0)))return 'wind';return Math.abs(p.pos.z)<1.8?'block':'jump'}
  if(p.emoU>gt&&!(st==='play'&&(p===roles.resp||p===roles.hitter))){const e=p.emo,a=Math.sin(gt*16)>0;if(e===4){const w=Math.sin(gt*7);POSE.ycsm=[[-.42,.72,.08],[.06+w*.2,1.2+Math.abs(w)*.04,.6]];return 'ycsm'}// "no me ves": mano abierta pasando frente a la cara
    if(e===6){POSE.zzz=[[.16,1.02,.38],[.34,1.14,.3]];return 'zzz'}// dormir: manos juntas como almohada junto a la cara
    if(e===7){const w=Math.sin(gt*30)*.05;POSE.lol=[[-.2,.55+w,.4],[.2,.55-w,.4]];return 'lol'}// carcajada: manos en la barriga temblando
        if(e===5){const w=Math.sin(gt*9)*.17;POSE.s67=[[-.36,.82+w,.42],[.36,.82-w,.42]];return 's67'}// 67: manos como balanza, una sube y la otra baja
    return e===1?(a?'clap':'clap2'):e===2?(a?'taunt':'taunt2'):e===3?(a?'angry':'angry2'):'cheer'}
  if(st==='play'&&p===roles.resp){if(touches===1&&poss===p.team)return hd(p)<3?'set':'idle';return 'recv'}
  if(st==='serve'&&p===server)return 'toss';
  return 'idle';
}
function lerpAng(a,b,t){let d=((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*t}
const tv=V();
function updP(p,dt){
  if(p.out)return;
  const mv=p._mv||(p._mv=V());mv.set(0,0,0);const h=p.hum,hum=isH(p);
  p.dashCd=Math.max(0,p.dashCd-dt);
  if(p.dashT>0){mv.copy(p.dashV);p.dashT=Math.max(0,p.dashT-dt);if(p.dashT===0){p.recT=.45;fx('p',p.pos.x,.05,p.pos.z,5,'s',1.4)}}
  else if(p.recT>0){p.recT=Math.max(0,p.recT-dt);const u=1-p.recT/.45;if(u<.72){const f=.62*Math.pow(1-u/.72,1.6);mv.copy(p.dashV).multiplyScalar(f)}}// al caer sigue deslizándose y frena poco a poco
  else if(hum){if(!(st==='serve'&&server===p)){mv.set(h.inp.x,0,h.inp.z);const l=mv.length();if(l>1)mv.multiplyScalar(1/l);mv.multiplyScalar(6.2*VK*clsSpd(p)*(p.y>0?.6:1))}}
  else if(p.tgt){
    const live=!tut&&(st==='play'||st==='serve')&&p!==server&&idleOf(p);if(live)p.tgt=liveTarget(p,dt);p.idleNow=live;
    if(p.react>0&&!live)p.react-=dt;
    else{const dx=p.tgt.x-p.pos.x,dz=p.tgt.z-p.pos.z,l=Math.hypot(dx,dz),sp=(live&&l<1.6?2.4:dif(p.team).spd)*VK;if(l>.04){const k=Math.min(sp,l/dt)/l;mv.set(dx*k,0,dz*k)}
      if(p===roles.resp&&p.diveOK&&B.on&&st==='play'&&touches<2&&p.y===0&&!p.dashCd&&l>1.0&&l<2.3){const tl=touches===0?B.landS*B.T-B.t:B.T-B.t;if(tl<.38&&tl>.12)startDash(p,dx,dz)}}
  }
  if(p.y>0&&p.dashT<=0){if(!p.air){p.air=true;const g=p._gv||(p._gv=V());p.airV=(p.airV||V()).copy(Math.abs(p.pos.z)<1.9?V():g).multiplyScalar(.8)}mv.copy(p.airV)}
  else{p.air=false;(p._gv||(p._gv=V())).copy(mv)}
  p.pos.addScaledVector(mv,dt);
  const XL=Math.min(7,11.4/CS);p.pos.x=clamp(p.pos.x,-XL,XL);p.pos.z=p.team?clamp(p.pos.z,-11,-.35):clamp(p.pos.z,.35,11);
  if(p.jumpAt&&gt>=p.jumpAt){p.jumpAt=0;if(p.y===0)p.vy=JV*clsJump(p)}
  if(p.y>0||p.vy>0){p.vy+=GR*dt;p.y+=p.vy*dt;if(p.y<=0){p.y=0;p.vy=0;fx('p',p.pos.x,.05,p.pos.z,3,'s',1)}}
  const sp=mv.length();let face=p.team?0:Math.PI;
  if((st==='play'||st==='serve')&&!(st==='serve'&&server===p)){const bp=B.on?B.p:(server?server.pos:null);if(bp){const fb=Math.atan2(bp.x-p.pos.x,bp.z-p.pos.z);let d=((fb-face+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;face+=clamp(d,-1.15,1.15)}}
  if(sp>(p.idleNow?3:.6)&&p.y===0)face=Math.atan2(mv.x,mv.z);
  p.face=lerpAng(p.face,face,Math.min(1,dt*12));
  const dive=p.dashT>0||p.recT>0;
  // plancha tipo "penguin dive": paso bajo con brazos al frente → se estira en el aire con la pierna de atrás arriba → cae sobre antebrazos y pecho y se desliza → se levanta
  const dvA=p.dashT>0?1-p.dashT/.32:0,dvB=p.dashT>0?0:p.recT>0?1-p.recT/.45:0,dph=!dive?'':p.dashT>0?(dvA<.35?'lunge':'fly'):(dvB<.7?'slide':'up');
  const tilt=dph==='lunge'?.8:dph==='fly'?1.38:dph==='slide'?1.5:dph==='up'?.35:0;
  p.b.rotation.x+=(tilt-p.b.rotation.x)*Math.min(1,dt*(dph==='up'?12:tilt?18:10));
  if(p.powT>0){p.powT-=dt;const u=1-Math.max(0,p.powT)/.42;p.b.rotation.x=u<.25?-.55*(u/.25):u<.6?-.55+(u-.25)/.35:.45*(1-(u-.6)/.4)}
  const run=sp>.6&&p.y===0&&!dive;
  const ready=!run&&p.y===0&&!dive&&((st==='play'&&B.on)||(st==='serve'&&p!==server));
  const cheer=st==='point'&&!tut&&p.y===0&&!dive,won=cheer&&p.team===nextW;
  p.g.position.set(p.pos.x,p.y+(run?Math.abs(Math.sin(gt*14))*.07:ready?Math.abs(Math.sin(gt*8+p.idx*1.7))*.035:won?Math.abs(Math.sin(gt*9+p.idx))*.22:0),p.pos.z);p.g.rotation.y=p.face;
  if(cheer&&!won)p.b.rotation.x+=(.18-p.b.rotation.x)*Math.min(1,dt*6);
  p.hitT=Math.max(0,p.hitT-dt);
  let ps=poseOf(p);if(ps==='idle'){if(cheer)ps=won?'cheer':'sad';else if(ready)ps='ready'}const P=POSE[ps]||POSE.idle,k=Math.min(1,dt*18),sw=run&&ps==='idle'?Math.sin(gt*14)*.18:0;
  const lean=ps==='block'&&hum?(p.team?h.inp.x:-h.inp.x)*.38:0;
  if(dph){const H=dph==='lunge'?[.13,.72,.55]:dph==='fly'?[.12,1.3,.42]:dph==='slide'?[.2,1.32,.12]:[.2,.9,.5];p.hl.position.lerp(tv.set(-H[0],H[1],H[2]),Math.min(1,dt*20));p.hr.position.lerp(tv.set(H[0],H[1],H[2]),Math.min(1,dt*20))}
  else{p.hl.position.lerp(tv.set(P[0][0]+lean,P[0][1],P[0][2]+sw),k);p.hr.position.lerp(tv.set(P[1][0]+lean,P[1][1],P[1][2]-sw),k);}
  // rechinar de zapatillas en piso de madera: al frenar en seco o cambiar de dirección corriendo
  {const sp=Math.hypot(mv.x,mv.z),ia=GAME!=='playa'&&/coliseo|gimnasio/.test(ARN[arenaKey(GAME)]||'');p.sqT=(p.sqT||0)-dt;
   if(ia&&p.y===0&&p.sqT<=0){const pv=p._pv||(p._pv=V(0,0,0)),dot=pv.x*mv.x+pv.z*mv.z,pl=Math.hypot(pv.x,pv.z);
     if((pl>3&&sp>3&&dot<pl*sp*.1)||(pl>4&&sp<.8)||p.dashT>.28){fx('s','squeak',isH(p)?.9:.45);p.sqT=.45}}
   (p._pv||(p._pv=V(0,0,0))).set(mv.x,0,mv.z)}
  // piernas: correr, agacharse listo para recibir, encogerse en el aire y estirarse al lanzarse
  {const kl=Math.min(1,dt*16);
   if(dive){const r=p.b.rotation.x;
     if(dph==='lunge')legsTo(p,-.95,.5,1.25,.25,false,Math.min(1,dt*22));
     else if(dph==='fly')legsTo(p,.15,.6,.3,1.25,true,Math.min(1,dt*20));
     else if(dph==='slide')legsTo(p,.2,.28,1.55,1.3,true,kl);
     else legsTo(p,-.7,-.5,1.3,1.1,false,Math.min(1,dt*14));
     // el cuerpo gira alrededor del centro (no de los pies) para no "caerse" hacia adelante como una tabla
     if(dph!=='lunge'&&dph!=='up'){const lift=dph==='fly'?.22*Math.sin(Math.PI*Math.min(1,(dvA-.35)/.65)):0;p.b.position.y=.1+lift}
     p.b.position.z=-.5*Math.sin(r)}
   else if(p.b.position.z)p.b.position.z*=Math.max(0,1-dt*12);
   if(dive){}
   else if(p.y>0)p.vy>0?legsTo(p,-1.0,-.35,1.45,.7,true,Math.min(1,dt*20)):legsTo(p,-.45,-.3,.75,.55,true,kl);
   else if(run){const f=gt*14+p.idx,s1=Math.sin(f);legsTo(p,-.7*s1,.7*s1,.2+1.0*Math.max(0,Math.cos(f)),.2+1.0*Math.max(0,-Math.cos(f)),false,Math.min(1,dt*24))}
   else if(ready||ps==='recv')legsTo(p,-.62,-.62,1.15,1.15,false,kl);
   else if(won)legsTo(p,-.04,-.04,.08,.08,false,kl);
   else legsTo(p,-.06,-.06,.12,.12,false,kl)}
}
