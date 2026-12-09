// ================= JUGADORES: MOVIMIENTO Y POSES =================
const POSE={idle:[[-.42,.72,.08],[.42,.72,.08]],recv:[[-.12,.8,.42],[.12,.8,.42]],set:[[-.2,1.98,.2],[.2,1.98,.2]],block:[[-.26,2.22,.14],[.26,2.22,.14]],
  wind:[[-.3,1.75,.3],[.34,2.08,-.34]],swing:[[-.3,1.15,.25],[.3,1.5,.58]],jump:[[-.32,1.7,.05],[.32,1.7,.05]],dive:[[-.16,.85,.62],[.16,.85,.62]],
  toss:[[-.3,1.55,.32],[.42,.72,.08]],serve:[[-.3,1.1,.2],[.3,2.0,.4]]};
function poseOf(p){
  if(p.dashT>0||p.recT>0)return 'dive';
  if(p.hitT>0)return p.lastPose;
  const h=p.hum,hum=isH(p);
  if(p.y>.15){if(p===roles.hitter||(hum&&(h.charging||h.attackPow>0||h.savedPow>0)))return 'wind';return Math.abs(p.pos.z)<1.8?'block':'jump'}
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
  if(p.dashT>0){p.dashT-=dt;mv.copy(p.dashV);if(p.dashT<=0)p.recT=.45}
  else if(p.recT>0){p.recT-=dt}
  else if(hum){if(!(st==='serve'&&server===p)){mv.set(h.inp.x,0,h.inp.z);const l=mv.length();if(l>1)mv.multiplyScalar(1/l);mv.multiplyScalar(6.2*VK*(p.y>0?.6:1))}}
  else if(p.tgt){
    if(p.react>0)p.react-=dt;
    else{const dx=p.tgt.x-p.pos.x,dz=p.tgt.z-p.pos.z,l=Math.hypot(dx,dz),sp=(teamHas(p.team)?6.2:dif(p.team).spd)*VK;if(l>.04){const k=Math.min(sp,l/dt)/l;mv.set(dx*k,0,dz*k)}
      if(p===roles.resp&&p.diveOK&&B.on&&st==='play'&&touches<2&&p.y===0&&!p.dashCd&&l>1.0&&l<2.3){const tl=touches===0?B.landS*B.T-B.t:B.T-B.t;if(tl<.38&&tl>.12)startDash(p,dx,dz)}}
  }
  p.pos.addScaledVector(mv,dt);
  p.pos.x=clamp(p.pos.x,-7,7);p.pos.z=p.team?clamp(p.pos.z,-11,-.35):clamp(p.pos.z,.35,11);
  if(p.jumpAt&&gt>=p.jumpAt){p.jumpAt=0;if(p.y===0)p.vy=JV}
  if(p.y>0||p.vy>0){p.vy+=GR*dt;p.y+=p.vy*dt;if(p.y<=0){p.y=0;p.vy=0;fx('p',p.pos.x,.05,p.pos.z,3,'s',1)}}
  const sp=mv.length();let face=p.team?0:Math.PI;if(sp>.6&&p.y===0)face=Math.atan2(mv.x,mv.z);
  p.face=lerpAng(p.face,face,Math.min(1,dt*12));
  const dive=p.dashT>0||p.recT>0,tilt=p.dashT>0?1.25:p.recT>.12?1.25:0;
  p.g.rotation.x+=(tilt-p.g.rotation.x)*Math.min(1,dt*(tilt?22:10));
  if(p.powT>0){p.powT-=dt;const u=1-Math.max(0,p.powT)/.42;p.g.rotation.x=u<.25?-.55*(u/.25):u<.6?-.55+(u-.25)/.35:.45*(1-(u-.6)/.4)}
  const run=sp>.6&&p.y===0&&!dive;
  p.g.position.set(p.pos.x,p.y+(run?Math.abs(Math.sin(gt*14))*.07:0),p.pos.z);p.g.rotation.y=p.face;
  p.hitT=Math.max(0,p.hitT-dt);
  const ps=poseOf(p),P=POSE[ps]||POSE.idle,k=Math.min(1,dt*18),sw=run&&ps==='idle'?Math.sin(gt*14)*.18:0;
  const lean=ps==='block'&&hum?(p.team?h.inp.x:-h.inp.x)*.38:0;
  p.hl.position.lerp(tv.set(P[0][0]+lean,P[0][1],P[0][2]+sw),k);p.hr.position.lerp(tv.set(P[1][0]+lean,P[1][1],P[1][2]-sw),k);
}
