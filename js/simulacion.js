// ================= PASO DE SIMULACIÓN =================
function step(dt){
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
  if(SQ)srvSeqTick(dt);
  ball.position.copy(B.p);
  if((st==='play'||st==='point')&&(recSkip=!recSkip)){REC.push({t:gt,c:cap()});while(REC.length&&REC[0].t<gt-4)REC.shift()}
}
