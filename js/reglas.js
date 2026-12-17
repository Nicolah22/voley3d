// ================= FLUJO DEL PARTIDO =================
const DIFS={facil:{react:[.28,.42],dive:.3,err:1.5,spd:4.8,blkTry:.45,blk:.4,strong:.5,sFail:.18,sFx:.05},
  normal:{react:[.12,.26],dive:.55,err:1,spd:5.5,blkTry:.72,blk:.55,strong:.78,sFail:.1,sFx:.15},
  dificil:{react:[.04,.1],dive:.86,err:.5,spd:6.3,blkTry:.9,blk:.72,strong:.93,sFail:.04,sFx:.3}};
// compañeros CPU de un humano: en Fácil te ayudan mucho; en Difícil juegan igual que el rival (así la pelea es pareja)
const MATE={facil:{...DIFS.normal,react:[.05,.09],dive:.75,spd:6.2,err:.6,dev:.6,strong:.82},normal:{...DIFS.normal,react:[.07,.13],dive:.68,spd:6.0,err:.8,dev:.75,strong:.82},
  dificil:{...DIFS.dificil,dev:.8}};
let difficulty='normal';const dif=t=>{const k=(mode==='cpu'||(mode==='host'&&TOR.active))?difficulty:'normal';return teamHas(t)?MATE[k]:DIFS[k]};
// ---- presión y racha ----
// presión: desde 20-20 (o 10-10 en sets a 15) y en punto de set/partido; la barra va más rápido y la zona perfecta se achica.
// racha: 2 o más saques buenos seguidos agrandan la zona perfecta (🔥). Un saque malo la corta.
function pressLv(){if(tut||mode==='menu'||st==='over')return 0;const tg=setTarget(),lo=Math.min(score[0],score[1]),hi=Math.max(score[0],score[1]);
  if(hi>=tg-1&&hi>lo)return 2;return lo>=tg-5?1:0}
function gzOf(h,kind){const pl=pressLv(),r=h?h.racha||0:0;return GZ[kind]*(pl===2?.68:pl?.78:1)*(r>=4?1.4:r>=2?1.25:1)}
function spOf(h,kind){const pl=pressLv();return SP[kind]*(pl===2?1.22:pl?1.14:1)}
const SE={fuerte:.24,suave:.07,globo:.03},SFX={top:.22,flot:.3,sky:.1},GZ={fuerte:.07,suave:.11,globo:.13},SP={fuerte:1.5,suave:1.0,globo:.85};
function blockerFor(t,X){if(tut&&tut.L.id==='amague')return null;const c=T[t].filter(p=>!isH(p)&&!(p.fooled>gt));if(!c.length)return null;const fr=c.filter(p=>Math.abs(p.base.z)<3.2);return nearest(fr.length?fr:c,V(X,0,0))}
function startDash(p,dx,dz){const l=Math.hypot(dx,dz)||1;p.dashT=.32;p.dashV.set(dx/l*6.6*VK,0,dz/l*6.6*VK);p.dashCd=clsIs(p,'lib')?.55:.9;fx('s','dash');if(isH(p))fx('v',25,p.hum.id);fx('p',p.pos.x,.1,p.pos.z,6,'s',2)}
let lastTouchT=0,lastBestNm='',SQ=null,PRESS=0,beatT=0,badRun=[0,0],srvRot=[0,0],SRVM='turnos',srvIdx=[0,0],srvDone=[false,false],srvPrev=-1;try{SRVM=localStorage.getItem('v3d_srvm')||'turnos'}catch(e){}
// rotación real: todos sacan en orden (IA incluida); el que saca sigue mientras su equipo gane; al recuperar el saque rota al siguiente
// ---- rotación real de posiciones: al recuperar el saque todo el equipo gira una posición en sentido horario
// (adelante derecha → atrás derecha → atrás izquierda → adelante izquierda...). Saca el que queda atrás a la derecha.
function rotOrder(t){const F=FORMS[FORM[t]],n=T[t].length,a=[];for(let i=0;i<n;i++){const b=F.bases[i]||[0,4.5];a.push([i,Math.atan2(4.5-b[1],b[0])])}return a.sort((x,y)=>y[1]-x[1]).map(x=>x[0])}
function srvSlot(t){const F=FORMS[FORM[t]];let best=0,bv=-9;T[t].forEach((_,i)=>{const b=F.bases[i]||[0,4.5],an=Math.atan2(4.5-b[1],b[0]);const v=an<=0?an:-9+an*.01;if(v>bv){bv=v;best=i}});return best}
function rotTeam(t){const n=T[t].length;if(n<2)return;const o=rotOrder(t),old=T[t].slice();for(let k=0;k<n;k++)T[t][o[(k+1)%n]]=old[o[k]];
  setForm(t,FORM[t]);const F=FORMS[FORM[t]];
  HU.forEach(h=>{if(!h.active||h.team!==t||!h.p)return;const s=T[t].indexOf(h.p);if(s<0)return;h.slot=s;try{sayH('🔄 Rotación: ahora juegas '+(F.pos[s]||'otra posición').toLowerCase(),h)}catch(e){}})}
const SRVORD=n=>n===2?[1,0]:n===3?[1,0,2]:n===4?[1,0,3,2]:[1,4,2,3,0,5];
function setupServe(team){
  if(SRVM==='real'&&!tut&&srvPrev>=0&&srvPrev!==team){rotTeam(team);srvPrev=-2-team}
  SQ=null;serveTeam=team;st='serve';fx('s','whi');rallyN=0;rallyHum=-1;HU.forEach(h=>h.ask=0);if(WXK==='viento'&&Math.random()<.5){newWind();updWindUI()}B.on=false;B.dead=false;roles.resp=roles.hitter=roles.pt=roles.spot=roles.tempo=null;lastP=null;blockWatch=null;
  T.forEach(t=>t.forEach(p=>{p.pos.copy(p.base);p.y=p.vy=0;p.tgt=p.base.clone();p.jumpAt=0;p.dashT=p.recT=0;p.b.rotation.x=0;p.hitT=0}));
  bindHumans();
  HU.forEach(h=>{if(!h.active||!h.p)return;const t=h.team;h.mine=false;h.charging=false;h.savedPow=0;h.attackPow=0;h.hitBuf=0;h.meterT=0;h.aimUsed=false;h.sAim.set(0,0,t?5.8:-5.8);h.fxPos=Math.random()<.5?rnd(.05,.12):rnd(.88,.95)});
  let sh=null;
  if(SRVM==='real'&&!tut){srvDone[team]=true;srvPrev=team;
    server=T[team][srvSlot(team)]||T[team][0];sh=server.hum&&server.hum.active?server.hum:null;
    if(!sh&&teamHas(team))say('Saca '+(NAMES[team][server.slot]||'la IA')+' (rotación)',team)}
  else{const hs=humansOf(team);if(hs.length){sh=hs[srvRot[team]%hs.length];srvRot[team]++}server=sh?sh.p:T[team][0]}
  server.pos.set(server.base.x,0,team?-9.8:9.8);server.tgt=server.pos.clone();
  {const pl=pressLv(),tg=setTarget(),lead=score[0]>score[1]?0:1,mp=pl===2&&sets[lead]+1>=setsNeed();
    if(pl===2)say(mp?'⚠️ ¡PUNTO DE PARTIDO!':'⚠️ ¡PUNTO DE SET!',-1);else if(pl&&score[0]===score[1])say('😰 '+score[0]+'–'+score[1]+' · ¡Momento de presión!',-1);PRESS=pl;beatT=0}
  pause=sh?0:2.4;setBall(server.hum&&server.hum.cus?server.hum.cus.ball||0:tut?(CUS.ball||0):0);
}
function specAdd(p,v){if(!isH(p)||tut)return;if(clsIs(p,'rem'))v*=1.3;const h=p.hum,was=(h.spec||0)>=1;h.spec=Math.min(1,(h.spec||0)+v);if(!was&&h.spec>=1){sayH('⚡ ¡ESPECIAL LISTO! Toca ⚡',h);fx('s','sel')}}
// el balón y el jugador se juntan en el contacto: así en partido y en la repetición se ve que lo toca
function meetBall(p,pose){if(!B||!B.p||pose==='serve')return;const up=pose==='swing'||pose==='block'||pose==='set',dx0=B.p.x-p.pos.x,dz0=B.p.z-p.pos.z,dl=Math.hypot(dx0,dz0)||1;
  const tx=up?p.pos.x:p.pos.x+dx0/dl*Math.min(.45,dl),tz=up?p.pos.z+(pose==='set'?0:(p.team?.25:-.25)):p.pos.z+dz0/dl*Math.min(.45,dl),ty=p.y+(up?(pose==='set'?1.85:2.0):.75);
  let ex=B.p.x-tx,ez=B.p.z-tz,ey=B.p.y-ty;const eh=Math.hypot(ex,ez);if(eh>1.6){ex*=1.6/eh;ez*=1.6/eh}
  const pm=.6;p.pos.x+=ex*pm;p.pos.z+=ez*pm;const sg=p.team?-1:1;if(sg*p.pos.z<.3)p.pos.z=sg*.3;// sin pasar la red
  if(p.y>.05)p.y=Math.max(.05,p.y+clamp(ey*.5,-.45,.45));
  B.p.x-=ex*(1-pm);B.p.z-=ez*(1-pm);if(sg*B.p.z<.2)B.p.z=sg*.2;B.p.y=Math.max(R+.05,B.p.y-ey*(p.y>.05?.5:.85))}
function touch(p,pose){meetBall(p,pose);lastTouchT=gt;lastTeam=p.team;lastP=p;cool=.22;p.hitT=.3;p.lastPose=pose||'recv';if(isH(p)){rallyHum=rallyN;p.hum.ask=0}if(isH(p))fx('v',pose==='swing'?45:18,p.hum.id);
  fx('p',B.p.x,B.p.y,B.p.z,5,'w',2.2);fx('s',pose==='set'?'set':pose==='swing'?'tap':'rec')}
function sendOver(from){
  T[from].forEach(p=>{if(!isH(p))p.tgt=p.base.clone()});
  roles.resp=roles.hitter=roles.pt=roles.spot=roles.tempo=null;blockWatch=null;
  HU.forEach(h=>{h.mine=false;h.aimUsed=false;h.attackPow=0;h.autoJ=false;h.quick=0});T.forEach(t=>t.forEach(p=>p.jset=0));
  assignRecv(1-from);
}
function assignRecv(t){const L=B.land;
  if(!L||Math.abs(L.x)>4.8||Math.abs(L.z)>9.3){T[t].forEach(p=>{if(!isH(p)&&!p.jumpAt)p.tgt=p.base.clone()});roles.resp=roles.pt=null;humansOf(t).forEach(h=>h.mine=false);return}
  assignResp(t,V(L.x,0,L.z),null,'¡Tuya!',B.landS*B.T-B.t);
}
// cada quien cuida su zona; si el dueño acaba de tocar o no alcanza, va otro (apoyo)
function assignResp(t,pt,ex,msg,tArr){
  let o=T[t][zoneOf(t,pt.x,pt.z)];
  if(!o||o===ex)o=nearest(T[t].filter(p=>p!==ex),pt);
  {const ak=humansOf(t).find(h=>h.p&&h.p!==ex&&h.ask&&gt-h.ask<3.5&&Math.hypot(h.p.pos.x-pt.x,h.p.pos.z-pt.z)<4.5);if(ak&&!isH(o))o=ak.p} // la pediste
  const RF=rallyF(t);
  const late=p=>p.y>.3||Math.hypot(p.pos.x-pt.x,p.pos.z-pt.z)-1.3>(tArr-.05)*dif(t).spd*VK;
  if(!isH(o)&&late(o)){const alt=T[t].filter(p=>p!==ex&&p!==o&&!isH(p)&&!late(p));if(alt.length){o=nearest(alt,pt);if(teamHas(t))say('¡Apoyo!',t)}}
  roles.resp=o;roles.pt=pt;
  T[t].forEach(p=>{if(!isH(p)&&p!==o&&!p.jumpAt)p.tgt=p.base.clone()});
  humansOf(t).forEach(h=>h.mine=o===h.p);
  if(!isH(o)){const D=dif(t);o.tgt=V(pt.x,0,pt.z);o.react=rnd(D.react[0],D.react[1])+(1-RF)*.32;o.diveOK=Math.random()<D.dive*RF}else if(msg)sayH(msg,o.hum);
}
function doServe(h){if(SQ)return;
  const s=server,t=serveTeam,sg=t?-1:1;let kind,q,eff=null;
  if(h){kind=h.serveKind;q=Math.abs(h.meterV-.5);
    if(Math.abs(h.meterV-h.fxPos)<.032){eff={fuerte:'top',suave:'flot',globo:'sky'}[kind];q=0}
    else if(kind==='suave'&&q>=.25){eff='flot';q=Math.random()<.5?.2:.5}} // pasito en rojo: flotado, a veces se va
  else{const D=dif(t);kind=D.srvF&&Math.random()<D.srvF?'fuerte':['fuerte','suave','globo'][Math.random()*3|0];q=Math.random()<D.sFail*(pressLv()===2?1.8:pressLv()?1.5:1)?.4:Math.random()*.15;if(Math.random()<D.sFx){eff={fuerte:'top',suave:'flot',globo:'sky'}[kind];q=0}}
  let tx=h?h.sAim.x:rnd(-3.8,3.8),tz=h?h.sAim.z:-sg*rnd(2.5,8.3);
  if(tut&&!h){const me=LH().p,id=tut.L.id;kind=id==='flot'?'suave':id==='wind'?'globo':tut.count<2?'suave':'fuerte';q=.03;eff=id==='flot'?'flot':null;tx=clamp(me.pos.x+rnd(-.7,.7),id==='wind'?-2.4:-4,id==='wind'?2.4:4);tz=clamp(me.pos.z+rnd(-.6,.6),1.5,8.5);if(id==='wind')tx=clamp(tx-WIND*1.1,-3.2,3.2)}
  if(kind==='suave'&&!(tut&&!h))tz=-sg*clamp(Math.abs(tz),1.5,4.2);
  // saque fuerte = saque en salto de verdad: lanza el balón, carrerita, brazos atrás, salta y le pega arriba (la animación va en srvSeqTick)
  // SAQUE METEORO: con ⚡ armado se va bien atrás, el público hace "ooooo…", lanza alto, corre, salta y ¡LE!
  if(h&&h.specArm&&!tut&&!SQ){SQ={h,kind:'fuerte',q:0,eff:null,tx,tz,t:0,s,team:t,sg,zs0:s.pos.z,zs:s.pos.z+sg*2.6,z0:s.pos.z+sg*2.6,x0:s.pos.x,hit:false,met:true,pre:1.9};
    sayH('☄️ ¡SAQUE METEORO!',h);fx('s','ooo',3);crowdEv('hl');return}
  if((kind==='fuerte'||kind==='globo')&&!tut&&!SQ){SQ={h,kind,q,eff,tx,tz,t:0,s,team:t,sg,zs:s.pos.z,z0:s.pos.z+sg*(kind==='fuerte'?1.0:0),x0:s.pos.x,hit:false};return}
  serveLaunch(h,s,t,sg,kind,q,eff,tx,tz)}
function serveLaunch(h,s,t,sg,kind,q,eff,tx,tz){
  const from=SQ&&SQ.from?SQ.from.clone():V(s.pos.x+(kind==='fuerte'&&!tut?0:.3*sg),kind==='fuerte'?3.1:2.5,s.pos.z),G=h?gzOf(h,kind):GZ[kind];
  touch(s,'serve');if(kind==='fuerte'&&s.y===0&&tut){s.vy=JV}
  const met=SQ&&SQ.met;
  if(met){const to=V(clamp(tx,-4.2,4.2),R,-sg*clamp(Math.abs(tz),3,8.4));launch(from,to,clearPeak(from,to,1.1),.62);B.special=true;if(h){h.specArm=false;h.spec=0}
    say('☄️ ¡SAQUE METEORO!');spikeFx(1);fx('r',from.x,from.y,from.z,'o',0,2.6);fx('p',from.x,from.y,from.z,26,'o',6);fx('k',.6);fx('s','meteor');fx('s','ole');crowdEv('meteor');if(h)fx('v',[50,30,110],h.id)}
  else if(q>=.25&&eff!=='flot'){if(Math.random()<.5)launch(from,V(tx,R,-sg*2),from.y+.02,1.0);else launch(from,V(clamp(tx*1.4+rnd(-1,1),-7,7),R,-sg*rnd(10.3,12)),kind==='globo'?9:4.5,kind==='globo'?2.4:1.3)}
  else if(q>=.25){launch(from,V(clamp(tx+rnd(-2.5,2.5),-6.5,6.5)*1.3,R,-sg*rnd(9.6,11)),3.8,1.4);B.wob=rnd(.5,.8)*(Math.random()<.5?-1:1);B.wf=3} // flotado que se va
  else{if(q>=G){tx+=rnd(-1.3,1.3);tz+=rnd(-1.2,1.2)}const to=V(tx,R,tz);
    if(eff==='top')launch(from,to,clearPeak(from,to,2.4),.82);
    else if(eff==='flot'){launch(from,to,clearPeak(from,to,4)+.45,1.4);B.wob=rnd(.5,.85)*(Math.random()<.5?-1:1);B.wf=Math.random()<.5?2:3;
      if(Math.random()<.6||(tut&&tut.L.id==='flot'&&!h)){const d=rnd(.9,1.9)*(Math.random()<.5?-1:1),nx=clamp(B.to.x+d,-5.3,5.3);B.brk=nx-B.to.x;B.to.x=nx;if(B.land)B.land.x+=B.brk;T[1-t].forEach(p=>{if(!isH(p))p.react+=.15})}}
    else if(eff==='sky')launch(from,V(tx,R,-sg*clamp(Math.abs(tz)+1.2,3,8.6)),11.5,3.0);
    else if(kind==='fuerte')launch(from,to,clearPeak(from,to,3),1.0);else if(kind==='suave')launch(from,to,clearPeak(from,to,4)+.5,1.25);else launch(from,to,9,2.5)}
  if(eff)say({top:'¡Saque con efecto!',flot:'Saque flotado',sky:'¡Globo al cielo!'}[eff],-1);
  if(tut&&h)setTimeout(()=>tutEv('serve',eff),10);
  else if(h){const was=h.racha||0;h.racha=q<.25?was+1:0;
    if(q<G)fx('v',[18,30,45],h.id);
    sayH(q<G?(h.racha>=2?'🔥 ¡PERFECTO! Racha x'+h.racha:'¡PERFECTO!'):q<.25?(h.racha===2?'🔥 ¡En racha! La zona perfecta se agranda':'Bien'):(was>=2?'¡Uy! Se cortó la racha':'¡Uy!'),h)}
  if(kind==='fuerte'){fx('r',from.x,from.y,from.z,eff==='top'?'o':'w',0,1);fx('k',eff==='top'?.18:.1)}
  fx('s','srv',kind==='fuerte'?.9:kind==='globo'?.3:.55);
  st='play';poss=t;touches=3;lastKind='serve';lastServe=kind;lastSfx=eff;lastTeam=t;s.tgt=s.base.clone();sendOver(t);
  if(eff==='flot')T[1-t].forEach(p=>{if(!isH(p))p.react+=.22});
  if(tut&&!h&&B.land){const me=LH().p;roles.resp=me;roles.pt=V(B.land.x-(tut.L.id==='flot'?B.brk||0:0),0,B.land.z);LH().mine=true;T[0].forEach(p=>{if(p!==me)p.tgt=p.base.clone()})}
}
function updBall(dt){
  B.prev.copy(B.p);B.t+=dt;posAt(B.t/B.T,B.p);
  const a=B.prev.z,b=B.p.z;
  if(a!==0&&(a>0)!==(b>0)&&!B.dead){
    const f=a/(a-b),yc=B.prev.y+(B.p.y-B.prev.y)*f,xc=B.prev.x+(B.p.x-B.prev.x)*f;
    if(Math.abs(xc)<5.2&&yc<NET+R)netHit(a>0?0:1);else cross(b>0?0:1,xc,yc);
  }
  if(B.on&&B.p.y<=R){B.p.y=R;landed()}
}
function netHit(side){const sg=side?-1:1;B.p.z=sg*.3;fx('p',B.p.x,B.p.y,0,8,'w',2);
  launch(B.p.clone(),V(B.p.x+rnd(-.5,.5),R,sg*rnd(.8,1.6)),Math.max(B.p.y,.5)+.1,.5);B.dead=true;say('¡Red!');fx('s','net')}
// rallies largos sin que toque un humano: la defensa de la CPU se vuelve menos perfecta para que el punto se defina
function rallyF(t){if(tut)return 1;const n=rallyN-(rallyHum>=0?rallyHum:0);return n<=3?1:Math.max(.3,1-(n-3)*.16)}
let rallyHum=-1;
function cross(side,xc,yc){rallyN++;
  if(lastKind==='spike'){
    let bl=null,ch=0;
    for(const p of T[side]){if(!(p.y>.35&&Math.abs(p.pos.z)<1.6&&p.y+2.25>yc))continue;const bw=clsIs(p,'blo');let tol=bw?1.3:.95,c=isH(p)?(bw?.93:.82):dif(side).blk;
      if(isH(p)){const ix=lx(side,p.hum.inp.x),dir=lx(side,B.to.x-xc);if(Math.abs(ix)>.35){if(Math.sign(ix)===Math.sign(dir)){tol=1.35;c=.95}else{tol=.7;c=.35}}}
      if(Math.abs(p.pos.x-xc)<tol){bl=p;ch=c;break}}
    if(bl&&B.special)ch*=.35;if(bl&&lastP&&clsIs(lastP,'rem')&&lastPow>.75)ch*=.6;// el Rematador rompe más bloqueos
    const bOK=bl&&Math.random()<ch;
    if(bl&&!bOK){const sg=side?-1:1;bl.hitT=.3;bl.lastPose='block';bl.pos.x+=(xc-bl.pos.x)*.5;fx('p',xc,yc,0,8,'w',2.2);fx('s','tap');
      if(Math.random()<.45){launch(V(xc,yc,sg*.25),V(clamp(xc+(xc>=0?1:-1)*rnd(2.2,4),-7,7),R,sg*rnd(9.8,12)),yc+1.2,.95);lastTeam=side;lastP=bl;lastKind='block';poss=side;touches=0;cool=.15;say('¡Toque de bloqueo y afuera!');return}
      launch(V(xc,yc,sg*.25),V(clamp(B.to.x+rnd(-1.4,1.4),-4.3,4.3),R,sg*clamp(Math.abs(B.to.z)*rnd(.7,1)+.6,1.2,8.6)),yc+.9,.85);say('Rozó el bloqueo');lastP=bl}
    if(bOK){
      const as=1-side,asg=as?-1:1;bl.hitT=.3;bl.lastPose='block';let ts;
      if(lastPow>.6){ts=as;launch(V(xc,yc,asg*.25),V(clamp(xc+rnd(-1,1),-4.4,4.4),R,asg*rnd(.4,1.8)),yc+.05,.38);say('¡BLOQUEO! Para abajo');fx('k',.3)}
      else{ts=Math.random()<.6?side:as;const tsg=ts?-1:1;launch(V(xc,yc,tsg*.25),V(clamp(xc+rnd(-2,2),-4.2,4.2),R,tsg*rnd(1.5,5)),yc+2.8,1.3);say('Toque de bloqueo');fx('k',.12)}
      fx('r',xc,yc,0,'c',0,1.4);fx('p',xc,yc,0,14,'c',4);fx('s','blk');blockP=bl;if(isH(bl)){fx('v',70,bl.hum.id);if(tut)tutEv('block',1)}
      poss=ts;touches=0;lastTeam=side;lastP=null;lastKind='block';cool=.15;
      assignRecv(ts);if(lastPow>.6&&ts!==side)T[ts].forEach(p=>{if(!isH(p)){p.react=Math.max(p.react,rnd(.3,.5));p.diveOK=Math.random()<.3}});return;
    }
  }
  poss=side;touches=0;
}
function landed(){
  B.on=false;const x=B.p.x,z=B.p.z,inb=Math.abs(x)<=4.5+R&&Math.abs(z)<=9+R,side=z>0?0:1;
  if(B.special)fx('mimp',r2(x),r2(z));
  if(tut){fx('p',x,.12,z,8,'s',2.4);tutLanded(inb,side);return}
  const w=B.dead?1-lastTeam:inb?1-side:1-lastTeam;
  score[w]++;
  {const lp=lastP;if(w===lastTeam){if((lastKind==='spike'||lastKind==='tip')&&lp){STAT[lp.idx].k++;specAdd(lp,.34)}else if(lastKind==='block'&&blockP){STAT[blockP.idx].b++;specAdd(blockP,.4)}else if(lastKind==='serve'&&lp){STAT[lp.idx].a++;specAdd(lp,.34)}}
   else if(lp&&lp.team===lastTeam)STAT[lp.idx].e++;}
  if(teamHas(w))fx('v',[30,40,30],100+w);
  fx('p',x,.12,z,inb?12:6,'s',2.6);fx('r',x,.04,z,'w',1,1.1);
  hlType=null;
  if(lastKind==='block'&&w===lastTeam&&!B.dead)hlType='Bloqueo';
  else if(lastKind==='serve'&&w===lastTeam&&inb&&!B.dead)hlType='Ace';
  else if(lastKind==='spike'&&w===lastTeam&&inb&&lastPow>.68&&Math.random()<.6)hlType='Remate';
  const msg=B.dead?'Red':inb?(hlType==='Ace'?'¡ACE!':''):'Afuera';
  for(let t=0;t<2;t++)if(teamHas(t))say((w===t?'¡PUNTO!':'Punto rival')+(msg?' · '+msg:''),t);
  // puntaje de "mejor punto": variado (no siempre el meteoro ni el último) y con el momento clave para la cámara lenta
  {ptN++;let sc=0,nm='';const atk=lastKind==='spike'&&w===lastTeam&&inb;
   if(atk&&lastSet==='rapida'){sc=4.2;nm='Rápida'}else if(atk&&roles.tempo&&roles.hitter!==roles.tempo&&T[1-w].some(p=>p.fooled>gt-1)){sc=4.4;nm='Amague'}
   else if(B.special&&w===lastTeam){sc=3.6;nm='Meteoro'}else if(hlType==='Bloqueo'){sc=4;nm='Bloqueo'}else if(hlType==='Ace'){sc=3.4;nm='Ace'}
   else if(atk&&lastPow>.68){sc=2.6;nm='Remate'}
   if(rallyN>=4){const r=rallyN*.45;if(r>sc){sc=r;nm='Rally de '+rallyN+' pasadas'}else sc+=.4}
   if(nm&&nm===lastBestNm)sc-=1.2;if(teamHas(w))sc+=.3;sc+=Math.random()*.6;
   ptInfo={sc,name:nm,n:ptN,key:hlType==='Ace'?gt-.3:lastTouchT}}
  fx('s','pt',w);if(hlType)fx('s','hl');if(PRESS)fx('s','roar',PRESS===2?1:.7);comPoint(w,inb,B.special);
  if(!tut&&Math.random()<.3){const cw=T[w].filter(p=>!isH(p)),cl=T[1-w].filter(p=>!isH(p));if(Math.random()<.6&&cw.length)emote(cw[Math.random()*cw.length|0],[0,0,0,2,4,5][Math.random()*6|0]);else if(cl.length&&!teamHas(w))emote(cl[Math.random()*cl.length|0],3)}
  st='point';pause=hlType?.8:1.7;nextW=w;
}
function afterPoint(){const w=nextW;
  if(score[w]>=setTarget()&&score[w]-score[1-w]>=2){if(!setRepDone&&!tut){setRepDone=true;bestCheck();if(startBest())return}setRepDone=false;bestRep=null;sets[w]++;if(sets[w]<setsNeed())comSet(w);
    if(sets[w]>=setsNeed()){gameOver(w);return}
    for(let t=0;t<2;t++)if(teamHas(t))say((w===t?'¡Ganaste el set ':'Set para el rival ')+sets[t]+'–'+sets[1-t]+'!',t);
    if(!teamHas(0)&&!teamHas(1))say('Set');
    fx('sc',w);fx('v',[60,40,60,40,140],100+w);fx('s','roar',1);
    setNo++;score=[0,0];firstSrv=1-firstSrv;setupServe(firstSrv);pause=Math.max(pause,2.4);return}
  if(mode==='cpu'&&GAME!=='playa'&&!tut&&Math.random()<.4){const o=FL(GAME).filter(x=>x!==FORM[1]),nf=o[Math.random()*o.length|0];setForm(1,nf);say('CPU cambia a '+FORMS[nf].name,0)}
  setupServe(w);
}
function resetMatch(){setTimeout(comStart,0);badRun=[0,0];srvIdx=[0,0];srvDone=[false,false];srvPrev=-1;score=[0,0];sets=[0,0];setNo=1;firstSrv=0;bestRep=null;ptInfo=null;setRepDone=false;STAT.forEach(s=>{s.k=s.b=s.a=s.rp=s.e=s.m=s.c=0});REC=[]}
function contacts(){
  if(B.dead||cool>0||touches>=3)return;const side=B.p.z>0?0:1;if(side!==poss)return;
  const desc=B.p.y<B.prev.y,team=T[side];
  if(touches===2){
    const h=roles.hitter;
    if(h&&!isH(h)&&h.y>.25&&hand(h).distanceTo(B.p)<1.2){attack(h);return}
    if(desc&&B.p.y<1.4)for(const p of team)if(p!==lastP&&hd(p)<Math.max(.95,reach(p)-.1)){freeBall(p);return}
    return;
  }
  const lo=touches===0?.21:.6,hi=touches===0?1.5:2.7;
  if(!desc||B.p.y<lo||B.p.y>hi)return;
  const r=roles.resp;let p=r&&r.team===side&&r!==lastP&&hd(r)<reach(r)?r:null;
  // cualquier jugador humano (menos el que acaba de tocar) puede tocarla aunque no sea "para él": si apretó GOLPE y llega, se la queda
  for(const q of team)if(isH(q)&&q!==lastP&&q!==p&&gt-q.hum.recvT<.45&&hd(q)<reach(q)){p=q;break}
  if(!p)for(const q of team)if(q!==lastP&&hd(q)<(isH(q)?reach(q):reach(q)>1.1?1.45:.7)){p=q;break}
  if(!p)return;
  if(touches===0)receive(p);else doSet(p);
}
function receive(p){
  const side=p.team,sg=side?-1:1,q=Math.min(1,hd(p)/reach(p)),F=FORMS[FORM[side]],h=p.hum,hum=isH(p),hasT=teamHas(side);
  const sfx=lastKind==='serve'&&lastSfx?SFX[lastSfx]:0;
  const err=hum?0:(!hasT?(.08+(lastKind==='spike'?.2:0)+(lastKind==='serve'?SE[lastServe]:0)+sfx+q*.12)*dif(side).err+(rallyN>=5?Math.min(.15,(rallyN-4)*.03):0):(.06+sfx*.5)*dif(side).err);
  touch(p,'recv');
  let shank=false,perf=false;
  let dev=.35+q*1.3+(lastKind==='spike'?.3+lastPow*.9:0)+(lastKind==='serve'&&lastServe==='fuerte'?.6:0)+(Math.random()<.2?1.1:0);
  if(sfx)dev+=.5;
  if(hasT&&!hum)dev*=dif(side).dev||1; // tus compañeros pasan más limpio
  const met=B.special;if(met)dev+=1.3;
  if(hum){perf=gt-h.recvT<clsRecv(p);if(perf){dev=.15;STAT[p.idx].rp++;specAdd(p,astPro()?.32:.2);if(!tut)sayH('¡Recepción perfecta! Colocada limpia',h);fx('p',B.p.x,B.p.y,B.p.z,10,'c',3)}
    else{dev+=.9;if((lastKind==='spike'&&lastPow>.6||sfx)&&Math.random()<(met?.65:.3))shank=true}
    if(tut)tutRecv(perf,h.recvT>(B.lt||0),p.dashT>0||p.recT>0)}
  if(WXK==='lluvia'&&!tut){dev+=.35;if(!perf&&Math.random()<.12){shank=true;if(hum)sayH('¡Resbaló con la lluvia!',h)}}
  const bad=Math.random()<err+(met&&!hum?.45:0)||shank;roles.passQ=bad?1:clamp((dev-.15)/1.8,0,1);
  const spot=bad?V(rnd(-3.5,3.5),2,sg*rnd(2.5,5.5)):V(clamp(lx(side,F.pass[0])+rnd(-1,1)*dev,-4,4),2,sg*clamp(F.pass[1]+rnd(-.2,1)*dev,1,7));
  launch(B.p.clone(),spot,bad?3.6:4.3,1.15);touches=1;lastKind='pass';
  if(bad&&hasT)say('Pase malo: el ataque será difícil',side);else if(!bad&&hasT&&roles.passQ>.55)say('Pase impreciso',side);
  assignResp(side,V(spot.x,0,spot.z),p,'¡Colócala tú!',1.15);
}
// balón directo a la mano del central que ya está en el aire (rápida de verdad)
function tempoSet(s,tm,side){const yA=tm.y+tm.vy*.3+.5*GR*.09;const to=V(tm.pos.x,Math.max(2.6,yA+2.0),tm.pos.z+(side?.25:-.25));
  launch(B.p.clone(),to,Math.max(B.p.y,to.y)+.25,.3);touches=2;lastKind='set';lastSet='rapida';roles.hitter=tm;roles.spot={x:to.x,z:to.z};s.tgt=s.base.clone()}
function doSet(s){
  const side=s.team,sg=side?-1:1,h=s.hum;touch(s,'set');humansOf(side).forEach(x=>x.mine=false);roles.resp=roles.pt=null;
  let q=clamp((roles.passQ||0)+(s.dashT>0||s.recT>0?.35:0),0,1);if(clsIs(s,'col'))q*=.3;roles.setQ=q;
  let wild=false;
  if(!isH(s)&&q>.85&&!tut){badRun[side]++;
    if(badRun[side]>3&&Math.random()<.5){wild=true;if(teamHas(side)||teamHas(1-side))say('¡La intenta colocar igual!',-1)}
    else{say('No se pudo armar el ataque',side);freeBall(s);return}}
  else if(!isH(s))badRun[side]=0;
  const c=T[side].filter(p=>p!==s);let hit=null,type='alta';
  const front=c.reduce((a,p)=>Math.abs(p.base.z)<Math.abs(a.base.z)?p:a),backP=c.reduce((a,p)=>Math.abs(p.base.z)>Math.abs(a.base.z)?p:a);
  if(isH(s)){ // colocas tú: ← → alta, ↑ rápida, ↓ pipe
    let ix,iz;if(h.aimUsed){ix=h.aim.x;iz=h.aim.y}else{ix=lx(side,h.inp.x);iz=side?-h.inp.z:h.inp.z}h.aimUsed=false;
    if(iz>.45){type='pipe';hit=backP}else if(iz<-.45){type='rapida';hit=front}
    else if(Math.abs(ix)>.35){const w=Math.sign(ix);hit=c.find(p=>Math.sign(lx(side,p.base.x))===w)||nearest(c,V(lx(side,w*2.6),0,sg))}
    if(hit&&!tut)sayH(type==='rapida'?'¡Rápida al centro!':type==='pipe'?'Pipe de zaguero':ix<0?'Colocada a la izquierda':'Colocada a la derecha',h);
    if(tut)tutEv('set',hit?(type==='alta'?(ix<0?'izq':'der'):type):'none');
    // colocas tú y tu central ya está en el aire: ↑ = rápida directo a su mano; a otro lado = amague
    {const tm=roles.tempo;if((!tut||tut.L.id==='setq')&&tm&&tm.team===side&&!isH(tm)&&tm.y>.05&&q<=.86){
      if(type==='rapida'){tempoSet(s,tm,side);if(!tut)sayH('⚡ ¡Rápida al central!',h);return}
      if(hit&&hit!==tm&&T[1-side].some(p=>p.fooled>gt))sayH('🎭 ¡Amague! El bloqueo se fue con el central',h)}}
  }
  // RÁPIDA DE VERDAD: si un humano de adelante ya está en el aire cerca del colocador cuando este toca, el balón va directo a su mano
  const tq=tut&&tut.L.id==='rapida';
  if(!hit&&(!tut||tq)&&q<=.86){let qc=c.filter(p=>isH(p)&&p.y>.05&&Math.abs(p.pos.z)<3.4&&Math.hypot(p.pos.x-s.pos.x,p.pos.z-s.pos.z)<3.2)[0];
    // el colocador no siempre te la da: a veces prefiere otra jugada (más seguido si ya te dio la anterior)
    if(qc&&!tq&&c.length>1){const hh=qc.hum,pr=Math.max(.25,.55-(hh.qStreak||0)*.15);if(Math.random()>pr){hh.qStreak=0;sayH('El colocador eligió otra jugada',hh);c.splice(c.indexOf(qc),1);qc=null}else hh.qStreak=(hh.qStreak||0)+1}
    if(qc){const hh=qc.hum,ta=.3,yA=qc.y+qc.vy*ta+.5*GR*ta*ta,tp=Math.max(0,qc.vy)/-GR;
      if(yA>.3){const perf=Math.abs(tp-ta)<.13,to=V(qc.pos.x,yA+2.0,qc.pos.z+(side?.25:-.25));
        launch(B.p.clone(),to,Math.max(B.p.y,to.y)+.25,ta);touches=2;lastKind='set';lastSet='rapida';roles.hitter=qc;roles.spot={x:to.x,z:to.z};s.tgt=s.base.clone();
        hh.mine=true;hh.aimUsed=false;hh.attackPow=0;hh.autoJ=false;hh.quick=perf?2:1;STAT[qc.idx]&&0;
        sayH(perf?'⚡ ¡RÁPIDA PERFECTA!':'⚡ Rápida',hh);if(tq)tutEv('quick',perf?2:1);if(perf){fx('v',[20,20,40],hh.id);fx('s','sel')}
        // el bloqueo casi no alcanza: con la perfecta nadie llega, con la normal a veces uno tarde
        if(!perf){const bl=blockerFor(1-side,to.x);if(bl&&Math.random()<.4){bl.tgt=V(to.x+rnd(-.5,.5),0,-sg*.6);bl.react=.3;blockWatch=bl}}
        return}
      else{hit=qc;type='alta';if(tq){tutEv('rq','early')}else sayH('Saltaste muy temprano: va alta',hh)}}
    if(tq&&!qc)tutEv('rq','none')}
  // CENTRAL EN EL AIRE (rápida de la CPU): a veces se la ponen de verdad, a veces es AMAGUE y va a la punta
  let decoy=false;const tm=roles.tempo;
  if(!hit&&tm&&tm.team===side&&!isH(s)&&tm.y>.05){const ta=tut&&tut.L.id==='amague'?tut.real:Math.random()<(STQ&&teamHas(side)===false?STQ.real:.35);
    if(ta){tempoSet(s,tm,side);return}
    if(c.length>1&&c.includes(tm)){decoy=true;c.splice(c.indexOf(tm),1)}else{tempoSet(s,tm,side);return}}
  if(decoy&&tut&&tut.L.id==='amague'){hit=c.reduce((a,p)=>Math.abs(p.pos.x)>Math.abs(a.pos.x)?p:a);type='alta'}
  if(!hit){const r=Math.random(),fd=Math.hypot(front.pos.x-s.pos.x,front.pos.z-s.pos.z);
    if(r<.06&&q<.35&&fd<3.2&&Math.abs(front.pos.z)<3){type='rapida';hit=front}
    else if(r<.3&&q<.5&&Math.abs(backP.base.z)>3.5){type='pipe';hit=backP}
    else{const hc=c.filter(isH),ak=hc.filter(p=>p.hum.ask&&gt-p.hum.ask<4);
      if(ak.length){hit=ak[0];type='alta';sayH('¡Ahí va! Te la colocan',hit.hum)}
      else hit=(hc.length&&Math.random()<.65)?hc[Math.random()*hc.length|0]:c[Math.random()*c.length|0]}}
  if(!hit||!hit.base){hit=c[0]||T[side].find(p=>p!==s)||s;type='alta'}// seguro: nunca quedarse sin rematador
  if(q>.6&&type!=='alta'){type='alta';sayH('Con ese pase solo se puede colocar alta',h)}
  const bxl=lx(side,hit.base.x),sxl=lx(side,s.pos.x);
  let spl,tT,pk;
  if(type==='rapida'){spl=[clamp(sxl+(sxl>0?-.8:.8),-1.6,1.6),.85];tT=.62;pk=3.35;
    if(isH(hit)&&!tut){const hx=lx(side,hit.pos.x);spl[0]=clamp(hx,sxl-1.8,sxl+1.8);tT=.74;pk=3.45}}// a ti te la pone donde estás, con un pelín más de tiempo
  else if(type==='pipe'){spl=[rnd(-.5,.5),4.4];tT=1.25;pk=5.1}
  else{const fxl=bxl<-.5?-2.6:bxl>.5?2.6:(sxl>0?-1.6:1.6);spl=[fxl+rnd(-.35,.35),rnd(.9,1.2)];tT=1.2;pk=4.8}
  // si rematas tú, el colocador te la manda hacia donde vienes (por ejemplo, abierta a la antena si entras desde afuera)
  if(type==='alta'&&isH(hit)&&!tut&&!wild){const hx=lx(side,hit.pos.x);spl[0]=clamp(spl[0]+(hx-spl[0])*.75,-3.9,3.9)}
  if(q>.15){spl[0]=clamp(spl[0]+rnd(-1,1)*q*1.4,-4,4);spl[1]=clamp(spl[1]+rnd(0,1)*q*1.3,.8,6);tT+=q*.15}
  // colocación forzada con un mal pase: o se va muy desplazada o se queda corta
  if(wild){if(Math.random()<.5){spl[0]=clamp(spl[0]+(Math.random()<.5?-1:1)*rnd(2,3.4),-5.4,5.4);spl[1]=clamp(spl[1]+rnd(.6,2.6),.8,7.5);say('Colocación muy desviada',-1)}
    else{spl=[sxl+(spl[0]-sxl)*rnd(.2,.45),Math.max(.6,lx(side,0)*0+Math.abs(s.pos.z)*rnd(.4,.7))];tT*=.8;pk=Math.max(2.6,pk-1.4);say('¡Le quedó corta!',-1)}}
  const X=lx(side,spl[0]),Z=sg*spl[1];
  launch(B.p.clone(),V(X,2.95,Z),pk,tT);touches=2;lastKind='set';lastSet=type;roles.hitter=hit;roles.spot={x:X,z:Z};s.tgt=s.base.clone();
  const blP=(type==='rapida'?.25:type==='pipe'?.35:.72)+q*.2;
  if(isH(hit)){const hh=hit.hum;hh.mine=true;hh.aimUsed=false;hh.attackPow=0;hh.autoJ=false;if(decoy&&T[1-side].some(p=>p.fooled>gt))sayH('🎭 ¡Amague! El bloqueo se fue con el central',hh);if(type!=='alta')sayH(type==='rapida'?'⚡ ¡Rápida! Mantén GOLPE: saltas y rematas solo':'¡Pipe! Remata de zaguero',hh);
    const bl=blockerFor(1-side,X);if(bl&&Math.random()<(type==='alta'?1:.5)){bl.tgt=V(X+rnd(-.6,.6),0,-sg*.6);bl.react=type==='alta'?.2:.35;blockWatch=bl}}
  else{hit.tgt=V(X,0,Z+sg*.35);hit.react=0;hit.jumpAt=gt+tT-.37;
    const bl=blockerFor(1-side,X);if(bl&&Math.random()<blP*dif(1-side).blkTry/.72){bl.tgt=V(X+rnd(-.25,.25),0,-sg*.6);bl.react=0;bl.jumpAt=gt+tT-.3;
      // bloqueo de 2 o 3: los de adelante que estén cerca se ponen al lado y saltan a la vez (3 solo con 6 jugadores)
      {const D=difficulty,mx=T[1-side].length>=6?3:T[1-side].length>=3?2:1,p2={facil:.15,normal:.45,dificil:.65}[D]||.45,p3={facil:.1,normal:.5,dificil:.75}[D]||.5;
       const o=T[1-side].filter(p=>p!==bl&&!isH(p)&&!(p.fooled>gt)&&Math.abs(p.base.z)<3.2&&Math.abs(p.pos.x-X)<3.6).sort((u,w)=>Math.abs(u.pos.x-X)-Math.abs(w.pos.x-X));
       const slots=X>0?[-.68,.68]:[.68,-.68];let n=1;
       for(const q of o){if(n>=mx||Math.random()>(n===1?p2:p3))break;q.tgt=V(clamp(bl.tgt.x+slots[n-1],-4.3,4.3),0,-sg*.6);q.react=0;q.jumpAt=gt+tT-.3+.02*n;n++}}}}
}
function spikeFx(pw){const b=B.p;fx('r',b.x,b.y,b.z,'y',0,.8+pw);fx('p',b.x,b.y,b.z,8+Math.round(pw*14),pw>.7?'o':'y',3+pw*4);if(pw>.75)fx('w',.3);fx('k',.1+.28*pw);fx('s','spk',r2(pw))}
function attack(hp){ // remate de la IA
  if(tut&&tut.L.id==='amague'){const me=LH().p;tutEv('amague',{ok:me.y>.25&&Math.abs(me.pos.x-hp.pos.x)<1.5,jumped:me.y>.25||me.vy>0,real:hp===roles.tempo})}
  touch(hp,'swing');const t1=hp.team?1:-1,r=tut?0:Math.random();let to,pk,t;
  if(tut&&tut.L.id==='block'){const pw=.85;to=V(tut.blTo,R,t1*rnd(5,7.5));t=.7;lastKind='spike';lastPow=pw;pk=clearPeak(B.p,to);spikeFx(pw)}
  else if(roles.setQ>.7&&Math.random()<.4){to=V(rnd(-4,4),R,t1*rnd(4,8));t=1.3;lastKind='free';pk=4.5;say('Colocada mala: pasa de regalo')}
  else if(r<.78){const pw=Math.random()<Math.min(.95,dif(hp.team).strong*(1-(roles.setQ||0)*.7)+(1-rallyF(1-hp.team))*.6)?rnd(.68,1):rnd(.2,.6);to=V(rnd(-4,4),R,t1*rnd(1.5,8.5));t=rnd(.62,.85)*(1.2-.4*pw);lastKind='spike';lastPow=pw;pk=clearPeak(B.p,to);spikeFx(pw);say(pw>.75?'¡Remate fuerte!':'¡Remate!')}
  else if(r<.88){to=V(rnd(-3.5,3.5),R,t1*rnd(1,3));t=.95;lastKind='tip';lastPow=0;pk=Math.max(B.p.y,NET)+.9;say('Finta')}
  else{to=V(rnd(-4,4),R,t1*rnd(5,8.5));t=1.3;lastKind='free';pk=4.5}
  launch(B.p.clone(),to,pk,t);touches=3;sendOver(hp.team);
}
function aimTarget(h){ // destino del remate en el mundo
  const p=h.p,t=h.team,sg=t?-1:1;let ax,ay,lxT;
  if(h.aimUsed){ax=h.aim.x;ay=h.aim.y;lxT=clamp(ax*4.3,-4.2,4.2)}
  else{ax=lx(t,h.inp.x);ay=t?-h.inp.z:h.inp.z;lxT=clamp(lx(t,p.pos.x)+ax*4.5,-4.2,4.2)}
  const depth=clamp(5.5-ay*4,1.5,8.6);/* hacia abajo: diagonal corta pegada a la red */return {x:lx(t,lxT),z:-sg*depth};
}
function spike(h,pw){
  const p=h.p,t=h.team,sg=t?-1:1,tg=aimTarget(h);
  touch(p,'swing');h.savedPow=0;h.attackPow=0;h.charging=false;
  if(pw<.2){const to=V(clamp(tg.x,-4,4),R,-sg*rnd(1.2,2.6));launch(B.p.clone(),to,Math.max(B.p.y,NET)+.7,.85);lastKind='tip';lastPow=0;say('Finta');fx('p',B.p.x,B.p.y,B.p.z,6,'c',2)}
  else if(h.specArm){h.specArm=false;h.spec=0;const to=V(clamp(tg.x,-4.2,4.2),R,tg.z);launch(B.p.clone(),to,clearPeak(B.p,to),(.5+Math.abs(tg.z)*.035)*.55);B.special=true;lastKind='spike';lastPow=1;
    STAT[p.idx].m++;say('☄️ ¡REMATE METEORO!');if(isH(p))fx('v',[50,30,110],p.hum.id);spikeFx(1);const b=B.p;fx('r',b.x,b.y,b.z,'o',0,2.6);fx('p',b.x,b.y,b.z,26,'o',6);fx('k',.6);fx('s','meteor');fx('met',r2(b.x),r2(b.y),r2(b.z),r2(B.land?B.land.x:to.x),r2(B.land?B.land.z:to.z),p.idx);if(isH(p))fx('v',[60,30,90],h.id)}
  else{const to=V(tg.x,R,tg.z);launch(B.p.clone(),to,clearPeak(B.p,to),(.5+Math.abs(tg.z)*.035)*(1.25-.5*pw)*clsPow(p));lastKind='spike';lastPow=pw;
    say(pw>.75?'⚡ ¡REMATE CARGADO!':pw<.35?'Remate suave':'¡REMATE!');spikeFx(pw);
    if(pw>.75){STAT[p.idx].c++;B.strong=true;p.powT=.42;hitStop=.07;fx('pw',r2(B.p.x),r2(B.p.y),r2(B.p.z),r2(B.land?B.land.x:to.x),r2(B.land?B.land.z:to.z),p.idx)}}
  touches=3;sendOver(t);if(tut)tutEv('spike',{pw,tip:pw<.2,met:!!B.special});
}
function freeBall(p){
  const sg=p.team?-1:1,h=p.hum;touch(p,'recv');
  const tx=isH(p)?clamp(p.pos.x+h.inp.x*4,-4,4):rnd(-4,4);
  launch(B.p.clone(),V(tx,R,-sg*rnd(4,8)),Math.max(B.p.y,2)+2.6,1.35);touches=3;lastKind='free';sendOver(p.team);
}

// ---- animación del saque en salto (como en el video de referencia) ----
// 0.00 lanza el balón alto y adelante con una mano · 0.30 carrerita de 2 pasos · 0.62 brazos atrás y se agacha
// 0.80 salta subiendo los brazos · 0.92 arma el brazo (arco) · 1.06 le pega arriba y el balón sale · cae solo con la física
const SQT={toss:.3,run:.62,load:.8,cock:.92,hit:1.06};
function srvSeqTick(dt){const q=SQ,s=q.s;if(!s||server!==s){SQ=null;return}if(q.kind==='globo')return globoTick(dt);
  // saque meteoro: primero camina hacia atrás de espaldas a su cancha, se queda quieto con el balón y respira
  if(q.met&&q.pre>0){q.pt=(q.pt||0)+dt;const t=q.pt,fz=-q.sg,face=fz<0?Math.PI:0,k=Math.min(1,t/1.1),e=k*k*(3-2*k);
    s.pos.set(q.x0,0,q.zs0+(q.z0-q.zs0)*e);s.y=0;s.vy=0;s.face=face;s.g.rotation.y=face;s.g.position.set(s.pos.x,0,s.pos.z);
    const w=k<1?Math.sin(t*11):0,bo=t>1.15?Math.abs(Math.sin((t-1.15)*7)):0;
    s.hl.position.set(-.3,.9,.3);s.hr.position.set(.3,.9,.3);updArms(s);s.b.rotation.x=.08;setLegs(s,-.45*w,.45*w,.25,.25,false);
    B.p.set(s.pos.x,1.05-bo*.75,s.pos.z+fz*.42);ball.position.copy(B.p);
    if(t>=q.pre){q.pre=0;q.t=0}return}q.t+=dt;const t=q.t,fz=-q.sg,face=fz<0?Math.PI:0;
  const L=(a,b,k)=>a+(b-a)*Math.max(0,Math.min(1,k)),ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
  // posición: quieto, carrerita (1.2 m) y vuelo hacia adelante (.5 m)
  const run=ease((t-SQT.toss)/(SQT.load-SQT.toss)),fly=ease((t-SQT.load)/(SQT.hit-SQT.load));s.pos.z=t<SQT.toss?L(q.zs,q.z0,ease(t/SQT.toss)):q.z0+fz*(run*1.2+fly*.5);s.pos.x=q.x0;
  const tH=SQT.hit-SQT.load,peak=.95;let y=0;if(t>SQT.load&&!q.hit){const k=(t-SQT.load)/tH;y=peak*(1-(1-k)*(1-k))}s.y=q.hit?s.y:y;if(!q.hit)s.vy=0;
  s.face=face;s.g.rotation.y=face;s.g.position.set(s.pos.x,s.y,s.pos.z);
  // balón: sale de la mano hacia arriba y adelante, y baja justo al punto de golpe
  const hx=s.pos.x,hz=q.z0+fz*1.7,hy=3.1;
  if(!q.hit){const k=Math.min(1,t/SQT.hit),sx=q.x0+.25,sz=q.z0+fz*.35,sy=1.6,apex=Math.max(hy,sy)+(q.met?2.8:1.6);
    B.p.set(L(sx,hx,k),sy+(hy-sy)*k+4*(apex-(sy+hy)/2)*k*(1-k),L(sz,hz,k));ball.position.copy(B.p)}
  // pose: manos (x lado, y alto, z adelante), cuerpo y piernas
  let Lh,Rh,bx=0,lg;
  if(t<SQT.toss){const k=t/SQT.toss;Lh=[-.38,.75,.12];Rh=[.22,L(1.2,2.05,k),L(.3,.38,k)];lg=[-.06,-.06,.12,.12]}
  else if(t<SQT.run){const ph=(t-SQT.toss)/(SQT.run-SQT.toss),sw=Math.sin(ph*Math.PI*2);Lh=[-.38,.8,.25*sw];Rh=[.38,.8,-.25*sw];bx=.12;lg=[-.75*sw,.75*sw,.25+.9*Math.max(0,Math.cos(ph*Math.PI*2)),.25+.9*Math.max(0,-Math.cos(ph*Math.PI*2))]}
  else if(t<SQT.load){const k=ease((t-SQT.run)/(SQT.load-SQT.run));Lh=[-.32,L(.8,.55,k),L(.1,-.45,k)];Rh=[.32,L(.8,.55,k),L(.1,-.45,k)];bx=L(.12,.42,k);lg=[L(-.2,-.75,k),L(-.2,-.75,k),L(.4,1.35,k),L(.4,1.35,k)]}
  else if(t<SQT.cock){const k=ease((t-SQT.load)/(SQT.cock-SQT.load));Lh=[-.26,L(.55,2.05,k),L(-.45,.3,k)];Rh=[.26,L(.55,2.0,k),L(-.45,.28,k)];bx=L(.42,-.05,k);lg=[L(-.75,.15,k),L(-.75,.1,k),L(1.35,.25,k),L(1.35,.2,k)]}
  else if(t<SQT.hit){const k=ease((t-SQT.cock)/(SQT.hit-SQT.cock));Lh=[-.2,2.1,.38];Rh=[L(.26,.32,k),L(2.0,1.78,k),L(.28,-.38,k)];bx=L(-.05,-.28,k);lg=[L(.15,.35,k),L(.1,.3,k),L(.25,1.25,k),L(.2,1.2,k)]}
  else{const k=ease((t-SQT.hit)/.25);Lh=[L(-.2,-.32,k),L(2.1,.9,k),L(.38,.3,k)];Rh=[L(.15,-.12,k),L(2.25,.95,k),L(.5,.42,k)];bx=L(.3,.15,k);lg=[L(-.5,-.3,k),L(-.4,-.25,k),L(.6,.5,k),L(.6,.5,k)]}
  s.hl.position.set(...Lh);s.hr.position.set(...Rh);updArms(s);s.b.rotation.x=bx;setLegs(s,lg[0],lg[1],lg[2],lg[3],s.y>0);
  // golpe: el balón sale desde la mano y el jugador cae con la física normal
  if(!q.hit&&t>=SQT.hit){q.hit=true;s.y=peak;s.vy=0;B.p.set(hx,hy,hz);serveLaunch(q.h,s,q.team,q.sg,q.kind,q.q,q.eff,q.tx,q.tz);s.hitT=0}
  if(q.hit&&t>=SQT.hit+.3)SQ=null}

// ---- saque globo = saque por abajo (como en el video): pies separados con el izquierdo adelante, inclinado,
// balón en la mano izquierda a la altura de la cintura, brazo derecho de péndulo atrás y golpe por debajo con el puño ----
const SQG={set:.28,back:.62,hit:.76,end:1.15},_hv=new THREE.Vector3();
function globoTick(dt){const q=SQ,s=q.s;q.t+=dt;const t=q.t,fz=-q.sg,face=fz<0?Math.PI:0;
  const L=(a,b,k)=>a+(b-a)*Math.max(0,Math.min(1,k)),ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
  s.y=0;s.vy=0;s.face=face;s.g.rotation.y=face;s.pos.x=q.x0;s.pos.z=q.zs+fz*.3*ease((t-SQG.hit)/(SQG.end-SQG.hit));s.g.position.set(s.pos.x,0,s.pos.z);
  let Lh,Rh,bx,lg;
  if(t<SQG.set){const k=ease(t/SQG.set);Lh=[L(-.3,-.08,k),L(1.0,.52,k),L(.25,.5,k)];Rh=[.36,L(.8,.7,k),L(.15,.1,k)];bx=L(0,.42,k);lg=[L(-.06,-.45,k),L(-.06,.3,k),L(.12,.55,k),L(.12,.35,k)]}
  else if(t<SQG.back){const k=ease((t-SQG.set)/(SQG.back-SQG.set));Lh=[-.08,.52,.5];Rh=[L(.36,.3,k),L(.7,1.0,k),L(.1,-.6,k)];bx=L(.42,.5,k);lg=[-.45,.3,.55,.35]}
  else if(t<SQG.hit){const k=(t-SQG.back)/(SQG.hit-SQG.back),e=k*k;Lh=[L(-.08,-.12,k),L(.52,.5,k),.5];Rh=[L(.3,.06,e),L(1.0,.42,e),L(-.6,.46,e)];bx=L(.5,.38,k);lg=[-.45,L(.3,.05,k),.55,L(.35,.45,k)]}
  else{const k=ease((t-SQG.hit)/(SQG.end-SQG.hit));Lh=[L(-.12,-.4,k),L(.5,.75,k),L(.5,.15,k)];Rh=[L(.06,.1,k),L(.42,1.45,k),L(.46,.5,k)];bx=L(.38,.08,k);lg=[L(-.45,-.15,k),L(.05,-.3,k),L(.55,.2,k),L(.45,.35,k)]}
  s.hl.position.set(...Lh);s.hr.position.set(...Rh);updArms(s);s.b.rotation.x=bx;setLegs(s,lg[0],lg[1],lg[2],lg[3],false);
  // el balón va en la mano izquierda hasta el golpe
  if(!q.hit){s.g.updateMatrixWorld(true);s.hl.getWorldPosition(_hv);W.worldToLocal(_hv);B.p.set(_hv.x,_hv.y+.09,_hv.z+fz*.06);ball.position.copy(B.p)}
  if(!q.hit&&t>=SQG.hit){q.hit=true;q.from=B.p.clone();fx('s','tap');serveLaunch(q.h,s,q.team,q.sg,q.kind,q.q,q.eff,q.tx,q.tz);s.hitT=0}
  if(t>=SQG.end)SQ=null}
