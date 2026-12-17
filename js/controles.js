// ================= CONTROLES DE CADA HUMANO =================
function canSpike(h){const p=h.p;return p&&p.y>.3&&st==='play'&&poss===h.team&&touches<3&&B.on&&!B.dead&&!cool&&lastP!==p&&B.p.y>2}
function onHumanJump(h){if(blockWatch&&blockWatch.team!==h.team&&poss===h.team&&touches===2){if(Math.random()<.65)blockWatch.jumpAt=gt+.12;blockWatch=null}}
function hitDown(h,mv){
  if(st==='replay'){skipReplay();return}
  if(tut&&tut.pend&&lastP===h.p&&gt-tut.pend.t<.6)tut.pend.late=true;
  if(st==='serve'&&serveTeam===h.team&&server===h.p){if(typeof mv==='number')h.meterV=mv;doServe(h);return}
  if(st!=='play'||!h.p)return;
  h.recvT=gt;
  if(h.p.y>.3){h.hitPow=h.savedPow;h.hitBuf=.18;return} // en el aire: golpea de una (sin carga = finta)
  h.charging=true;h.chargeT=0;
}
function hitUp(h){
  if(!h.charging)return;const c=chg(h),p=h.p;h.charging=false;
  if(p.y>.3){h.hitPow=Math.max(c,h.savedPow);h.hitBuf=.18;return}
  if(st==='play'&&poss===h.team&&touches===2&&roles.hitter===p){ // soltar = saltar a rematar
    h.attackPow=Math.max(c,h.savedPow,.01);h.autoJ=true;return} // el salto sale solo en el momento justo
  if(st==='play'&&poss===h.team&&touches===1&&h.mine)return; // estaba eligiendo a quién colocar
  if(c>.15){h.savedPow=c;h.savedT=4;fx('b',700,.08,'sine',.06);return}
  if(st==='play'&&poss===h.team&&touches===2&&lastP!==p&&hd(p)<1.1&&B.p.y<2.6&&B.p.y>.3)freeBall(p);
}
function note(h,m){if(h.local)nstat(m);else{const gu=GUESTS.find(x=>x.h===h);if(gu&&gu.c&&gu.c.open)gu.c.send({t:'note',m})}}
function act(h,k,v){if(!h)return;
  if(k==='sp'){if((h.spec||0)>=1&&!h.specArm&&(st==='play'||st==='serve')){h.specArm=true;sayH(st==='serve'&&server===h.p?'☄️ ¡Saque meteoro listo! Saca y escucha al público':'⚡ Tu próximo remate será METEORO',h);fx('s','sel');if(tut)tutEv('arm')}return}
  if(k==='emo'){const p=h.p;if(p&&gt>(h.emoCd||0)){h.emoCd=gt+1.3;emote(p,v|0)}return}
  if(k==='ask'){if(st==='play'||st==='serve'){h.ask=gt;h.p&&(h.p.askT=1.6);
      sayH('🙋 ¡MÍA! Te la van a pasar',h);fx('s','sel');
      if(st==='play'&&B.on&&poss===h.team&&touches===0&&roles.resp&&roles.resp!==h.p&&roles.pt&&!isH(roles.resp)){const hp=h.p;if(Math.hypot(hp.pos.x-roles.pt.x,hp.pos.z-roles.pt.z)<4.5){roles.resp.tgt=roles.resp.base.clone();roles.resp=hp;humansOf(h.team).forEach(x=>x.mine=x===h);sayH('¡Tuya!',h)}}}return}
  if(k==='j')h.jumpBuf=.12;else if(k==='d')h.dashBuf=.15;else if(k==='hd')hitDown(h,v);else if(k==='hu')hitUp(h);
  else if(k==='k'){if(GZ[v]!=null)h.serveKind=v}
  else if(k==='team'&&TORM&&v===1){note(h,'En el torneo todos juegan juntos en el equipo azul')}
  else if(k==='team'){if(mode==='menu'&&(v===0||v===1)&&v!==h.team&&humansOf(v).length>=NOF(menuGame)){note(h,'El equipo '+(v?'rojo':'azul')+' ya está lleno')}
   else if(mode==='menu'&&(v===0||v===1)&&v!==h.team){h.team=v;const used=humansOf(v).filter(x=>x!==h).map(x=>x.slot);h.slot=[1,0,2,3,4,5].find(s=>!used.includes(s)&&s<NOF(menuGame));note(h,'Ahora estás en el equipo '+(v?'rojo':'azul'));lobbyChanged()}}
  else if(k==='cu'){h.cus=v;looksKey='';lobbyChanged()}
  else if(k==='ready'){if(mode==='menu'){h.ready=!!v;lobbyChanged()}}
  else if(k==='f'&&mode==='menu'){if(FORMS[v]&&FL(menuGame).includes(v)&&v!=='P'&&isCap(h)){h.form=v;lobbyChanged()}}
  else if(k==='s'&&mode!=='menu'&&st==='serve'){if(v>=0&&v<T[h.team].length&&v!==h.slot){const wasSrv=server===h.p;const o=humansOf(h.team).find(x=>x!==h&&x.slot===v);if(o){if(server===o.p)return;o.slot=h.slot}h.slot=v;bindHumans();if(wasSrv){server=h.p;server.pos.set(server.base.x,0,h.team?-9.8:9.8);server.tgt=server.pos.clone()}T[h.team].forEach(p=>{if(p!==server){p.pos.copy(p.base);p.y=0;p.tgt=p.base.clone()}});sayH('Ahora juegas de '+FORMS[FORM[h.team]].pos[v],h);if(h.local)menuSlot=v;if(tut)tutEv('pos',v)}}
  else if(k==='s'&&mode==='menu'){if(v>=0&&v<NOF(menuGame)){const o=humansOf(h.team).find(x=>x!==h&&x.slot===v);if(o)o.slot=h.slot;h.slot=v;lobbyChanged()}}
  else if(k==='f'){if(st==='serve'&&FORMS[v]&&FL(GAME).includes(v)&&v!=='P'&&isCap(h)){h.form=v;setForm(h.team,v);T[h.team].forEach(p=>{if(p!==server){p.pos.copy(p.base);p.tgt=p.base.clone()}})}}
  else if(k==='s'){if(st==='serve'&&[0,1,2].includes(v)&&v<T[h.team].length){const o=humansOf(h.team).find(x=>x!==h&&x.slot===v);if(o)o.slot=h.slot;h.slot=v;const pz=pause;setupServe(serveTeam);pause=Math.max(pause,pz)}}
  else if(k==='x')skipReplay();
}
function preHuman(h,dt){
  const p=h.p;if(!p)return;
  if(h.savedT>0){h.savedT-=dt;if(h.savedT<=0)h.savedPow=0}
  if(h.charging)h.chargeT+=dt;
  if((h.autoJ||h.charging)&&st==='play'&&poss===h.team&&touches===2&&roles.hitter===p&&p.y===0&&!p.dashT&&!p.recT&&B.on&&B.T-B.t<=.4&&(!roles.spot||Math.hypot(p.pos.x-roles.spot.x,p.pos.z-roles.spot.z)<2.6)){p.vy=JV*clsJump(p);h.autoJ=false;onHumanJump(h)}
  if(h.jumpBuf>0){h.jumpBuf-=dt;if(p.y===0&&!p.dashT&&!p.recT&&!(st==='serve'&&server===p)&&(st==='play'||st==='serve')){p.vy=JV*clsJump(p);h.jumpBuf=0;onHumanJump(h);if(st==='play'&&poss===h.team&&touches===2&&roles.hitter===p&&!h.attackPow)h.attackPow=0}}
  if(h.dashBuf>0){h.dashBuf-=dt;if(st==='play'&&p.y===0&&!p.dashT&&!p.recT&&!p.dashCd){let dx=h.inp.x,dz=h.inp.z;
    if(Math.hypot(dx,dz)<.25){const own=h.team?B.p.z<0:B.p.z>0;if(B.on&&own){dx=B.p.x-p.pos.x;dz=B.p.z-p.pos.z}else{dx=0;dz=h.team?1:-1}}
    startDash(p,dx,dz);h.dashBuf=0}}
}
function humanHit(h,dt){
  if(!h.p)return;
  if(h.quick&&canSpike(h)&&hand(h.p).distanceTo(B.p)<1.4){const pw=Math.max(h.quick===2?.85:.55,h.charging?chg(h):0,h.savedPow,h.attackPow);h.quick=0;spike(h,pw);h.hitBuf=0;return}// rápida: le pega solo al llegar a la mano
  if(canSpike(h)&&(h.charging||h.savedPow>0||h.attackPow>0)&&hand(h.p).distanceTo(B.p)<(roles.hitter===h.p?1.3:1.15)){spike(h,Math.max(h.charging?chg(h):0,h.savedPow,h.attackPow));h.hitBuf=0;return}
  if(h.hitBuf>0){if(canSpike(h)&&hand(h.p).distanceTo(B.p)<1.25){spike(h,h.hitPow);h.hitBuf=0}else h.hitBuf-=dt}
}
