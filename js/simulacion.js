// ================= PASO DE SIMULACIÓN =================
function step(dt){
  if(tut&&tut.hold)return;// esperando que lea la instrucción
  if(st==='replay'){updReplay(dt);return}
  gt+=dt;cool=Math.max(0,cool-dt);
  if(tut)tutTick(dt);
  HU.forEach(h=>h.active&&preHuman(h,dt));
  if(st==='serve'){
    const h=server.hum;
    if(PRESS){beatT-=dt;if(beatT<=0){beatT=PRESS===2?.62:.8;fx('s','beat',PRESS);fx('v',PRESS===2?26:16,-1)}}
    if(h){h.meterT+=dt;h.meterV=1-Math.abs(((h.meterT*spOf(h,h.serveKind))%2)-1);
      h.sAim.x=clamp(h.sAim.x+h.inp.x*6*dt,-4.2,4.2);h.sAim.z=serveTeam?clamp(h.sAim.z+h.inp.z*6*dt,2,8.6):clamp(h.sAim.z+h.inp.z*6*dt,-8.6,-2)}
    else{pause-=dt;if(pause<=0)doServe(null)}
    if(st==='serve'){const sg=serveTeam?-1:1;B.p.set(server.pos.x+.3*sg,1.5+Math.abs(Math.sin(gt*4))*.5,server.pos.z-.3*sg)}
  }else if(st==='play'&&B.on){updBall(dt);contacts();HU.forEach(h=>h.active&&st==='play'&&humanHit(h,dt))}
  else if(st==='point'&&!tut){pause-=dt;if(pause<=0){if(!nextAfter)bestCheck();if(nextAfter){nextAfter=false;afterPoint()}else if(hlType)startReplay();else afterPoint()}}
  if(st==='replay')return;
  ALL.forEach(p=>updP(p,dt));
  sepPlayers();
  if(st==='play'&&B.on)quickTick();
  if(SQ)srvSeqTick(dt);
  ball.position.copy(B.p);
  if((st==='play'||st==='point')&&((recSkip=!recSkip)||gt-lastTouchT<.02)){REC.push({t:gt,c:cap()});while(REC.length&&REC[0].t<gt-4)REC.shift()}
}

// ---- choque entre compañeros: nadie se atraviesa; si dos saltan a bloquear quedan uno al lado del otro ----
function sepPlayers(){const R=.64;
  for(let t=0;t<2;t++){const tm=T[t];for(let i=0;i<tm.length;i++)for(let j=i+1;j<tm.length;j++){const a=tm[i],b=tm[j];if(a.out||b.out)continue;
    if(Math.abs(a.y-b.y)>1.3)continue;let dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,d=Math.hypot(dx,dz);if(d>=R)continue;
    if(d<1e-4){dx=(a.idx<b.idx?1:-1);dz=0;d=1}const nx=dx/d,nz=dz/d,ov=R-Math.min(d,R);
    // el que saca en plena animación no se mueve; el que está en el aire se mueve menos (ya despegó)
    let wa=(SQ&&SQ.s===a)?0:a.y>0?.5:1,wb=(SQ&&SQ.s===b)?0:b.y>0?.5:1;if(!wa&&!wb)continue;const k=ov/(wa+wb);
    a.pos.x-=nx*k*wa;a.pos.z-=nz*k*wa;b.pos.x+=nx*k*wb;b.pos.z+=nz*k*wb}
    // cada uno se queda en su lado de la red
    const s0=t?-1:1;tm.forEach(p=>{if(p.pos.z*s0<.22)p.pos.z=.22*s0})}}

// ---- colocación en salto y aviso de la rápida ----
const TEMPO_T=[0,0];// la CPU no repite la rápida del central seguido (mínimo 25 s entre una y otra)
function quickTick(){if(touches!==1||(tut&&tut.L.id!=='rapida'&&tut.L.id!=='amague'&&tut.L.id!=='setq'))return;const s=roles.resp;if(!s||s.team!==poss)return;const left=B.T-B.t;
  // el colocador de la CPU salta para colocar cuando el pase es bueno y está cerca de la red
  if(!isH(s)&&!s.jset&&(roles.passQ||0)<.5&&s.y===0&&Math.abs(s.pos.z)<3.3&&left<=.3&&left>.12){s.jset=1;s.vy=JV*.62}
  // la CPU arma la rápida con su central: corre junto al colocador y salta ANTES de la colocación (rápida real o amague)
  const ta=tut&&tut.L.id==='amague';
  const tsq=tut&&tut.L.id==='setq',hs=isH(s)&&(!tut||tsq);
  if((!tut||ta||tsq)&&(!isH(s)||hs)&&!roles.tempo&&(roles.passQ||0)<(hs?.86:.72)&&(ta||tsq||hs||gt>(TEMPO_T[poss]||0))&&left<.78&&left>.5){const sg=poss?-1:1,D=difficulty;
    const fr=T[poss].filter(p=>p!==s&&!isH(p)&&!(p.y>0)&&Math.hypot(p.pos.x-s.pos.x,p.pos.z-s.pos.z)<4.6);
    if((fr.length||ta)&&(ta||tsq||(hs?Math.random()<.7:Math.random()<(STQ&&!teamHas(poss)?STQ.p:({facil:.04,normal:.067,dificil:.1}[D]||.067))))){if(!ta&&!tsq)TEMPO_T[poss]=gt+(STQ&&!teamHas(poss)?STQ.cd:15);const cen=ta?T[poss][0]:tsq?T[poss].find(p=>!isH(p)&&p!==lastP&&p!==s):nearest(fr,s.pos);roles.tempo=cen;
      cen.tgt=V(clamp(s.pos.x+(s.pos.x>0?-.9:.9),-4,4),0,sg*.95);cen.react=0;cen.jumpAt=gt+left-.32;
      if(hs&&!tsq){const h=s.hum;if((h.tHint||0)<3){h.tHint=(h.tHint||0)+1;sayH('⚡ Tu central va a la rápida: coloca ↑ para dársela, o a un lado y es amague',h)}}
      // el bloqueo rival puede irse con él (en fácil casi siempre, en difícil lo piensan más)
      if(!ta){const bl=blockerFor(1-poss,cen.tgt.x);if(bl&&Math.random()<({facil:.7,normal:.5,dificil:.35}[D]||.5)){bl.tgt=V(cen.tgt.x,0,-sg*.6);bl.react=0;bl.jumpAt=gt+left-.26;bl.fooled=gt+2.2}}}}
  // aviso para aprender la rápida (las primeras veces de cada partido)
  if(left<.52&&left>.4&&(roles.passQ||0)<=.86)humansOf(poss).forEach(h=>{const p=h.p;if(!p||p===s||p.y>0||(!tut&&(h.qHint||0)>=2)||Math.abs(p.pos.z)>3.4||Math.hypot(p.pos.x-s.pos.x,p.pos.z-s.pos.z)>3)return;
    h.qHint=(h.qHint||0)+1;sayH('⚡ ¡Salta YA para la rápida!',h)})}
