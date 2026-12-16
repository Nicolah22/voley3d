// ================= VISTA DE CADA HUMANO (marcadores, textos) =================
function hintFor(h){if(!h||!h.p)return '';const t=h.team;
  if(st==='serve')return serveTeam===t?(server===h.p?'GOLPE en lo verde · línea morada = efecto':'Tu equipo saca…'):'El rival va a sacar…';
  if(st==='replay')return 'Toca para saltar la repetición';
  if(st!=='play')return '';
  if(h.noT)return 'Ya la tocaste: deja que la toque un compañero (X roja)';
  if(poss!==t)return h.mine?'¡Es tuya! Ve al círculo y toca GOLPE cuando llegue':'Bloqueo: salta en la red; joystick ← → tapa ese lado';
  if(touches===0)return h.mine?'Párate en el círculo y toca GOLPE justo cuando llegue':'Tu compañero recibe…';
  if(touches===1)return h.mine?'¡Colócala tú! Muévete con el joystick y ARRASTRA GOLPE para elegir':'Tu compañero coloca…';
  if(touches===2)return h.mine?'Mantén GOLPE y arrastra para apuntar: el salto sale solo':'Remata tu compañero…';
  return '';
}
// modo Pro: el círculo va debajo del balón (no dice dónde cae). En línea manda lo que eligió quien creó la sala
const astPro=()=>!tut&&(mode==='host'?RAST:AST)==='pro';
function viewFor(h){if(!h||!h.p)return null;const t=h.team;
  const v=viewFor0(h);v.h=hintFor(h);return v}// la pista va después: depende de si ves la X roja
function viewFor0(h){const t=h.team;const v={h:'',tm:t,cp:isCap(h)?1:0,ci:h.p.idx,f:FORM[t],sl:h.slot,st,sc:[score[0],score[1]],fb:st==='serve'?1:0,sk:h.serveKind,sp:r2(h.spec||0),sa:h.specArm?1:0,ms:SQ&&SQ.met&&SQ.team===t?1:0};
  const hideFl=lastKind==='serve'&&lastSfx==='flot'&&B.t/B.T<.62;
  if(st==='play'&&B.on&&!B.dead&&B.land&&!hideFl){let pt=touches<2&&roles.pt&&roles.pt.x!=null?roles.pt:B.land,ours=t?pt.z<0:pt.z>0;
    // tutorial del flotado: el círculo se corre junto con el quiebre y termina justo donde cae
    if(tut&&tut.L.id==='flot'&&B.brk&&lastKind==='serve'&&pt===roles.pt)pt={x:roles.pt.x+B.brk*brkS(B.t/B.T),z:roles.pt.z};
    // multijugador: si tú acabas de tocarla, ves una X roja (no puedes tocarla dos veces seguidas)
    const noT=(mode==='host'||mode==='guest'||humansOf(t).length>1)&&lastP===h.p&&poss===t&&lastTeam===t&&touches>0&&touches<3;h.noT=noT;
    if(astPro()&&!noT){pt=B.p;ours=t?B.land.z<0:B.land.z>0}
    v.lm=[r2(pt.x),r2(pt.z),noT?3:ours?(h.mine?2:1):0,astPro()?r2(B.p.y):-1]}else h.noT=false;
  if(st==='play'&&h.mine&&touches===2&&poss===t&&roles.spot){v.sm=[r2(roles.spot.x),r2(roles.spot.z)];const a=aimTarget(h);v.rt=[r2(a.x),r2(a.z)]}
  if(st==='play'&&h.mine&&poss===t&&touches===1)v.sd=1;
  if(st==='play'&&h.mine&&poss===t&&touches===2)v.ad=1;
  if(st==='serve'&&server===h.p&&!SQ){v.am=[r2(h.sAim.x),r2(h.sAim.z)];v.sv=r2(h.meterV);v.fp=r2(h.fxPos);v.gz=r2(gzOf(h,h.serveKind)*1000)/1000;v.spm=r2(spOf(h,h.serveKind)/SP[h.serveKind]);v.rch=h.racha||0;v.pr=pressLv()}
  if(st==='play'&&(h.charging||h.savedPow>0)&&!(poss===t&&touches===1&&h.mine)&&!(poss===t&&touches===2&&roles.hitter!==h.p))v.cg=[r2(h.charging?Math.max(chg(h),h.savedPow):h.savedPow),h.charging?1:0];
  return v;
}
let VW=null,lastHint='',uiKey='';
let gMeterT=0;
function applyView(v,dt){
  if(!v){[xM,landM,landO,setM,setO,pillar,retM,retO,retD,aimM,selM,arrow].forEach(m=>m.visible=false);setHint('');setUI('srv','display','none');setUI('chg','display','none');setUI('fbar','display','none');return}
  setHint(v.h);{const p=Math.round((v.sp||0)*100);if(UIc.spP!==p||UIc.spA!==v.sa){UIc.spP=p;UIc.spA=v.sa;const b=$('bSp');b.style.setProperty('--p',p+'%');b.classList.toggle('full',p>=100);b.classList.toggle('arm',!!v.sa);const k=$('kbSp');if(k){$('kbSpF').style.width=p+'%';k.classList.toggle('full',p>=100&&!v.sa);k.classList.toggle('arm',!!v.sa);$('kbSpT').textContent=v.sa?'¡ARMADO! Remata con ['+kName(KEYS.hit)+']':p>=100?'¡LISTO! Pulsa ['+kName(KEYS.sp)+']':'METEORO '+p+'%'}}}
  xM.visible=!!(v.lm&&v.lm[2]===3);if(xM.visible){xM.position.set(v.lm[0],.032,v.lm[1]);const s=1+Math.sin(gt*8)*.07;xM.scale.set(s,1,s)}
  if(v.lm&&v.lm[2]!==3){landM.visible=true;landM.position.set(v.lm[0],.03,v.lm[1]);landM.material.color.set(v.lm[2]===2?CY:v.lm[2]===1?0xffffff:0xffb3a8);const hy=v.lm[3]!=null&&v.lm[3]>=0?v.lm[3]:-1,s=hy>=0?.8+Math.min(1.6,hy*.16):1+Math.sin(gt*10)*.08;landM.scale.set(s,s,1);landM.material.opacity=hy>=0?Math.max(.6,1-hy*.05):1;landM.material.transparent=true;if(hy>=0){const bp=new THREE.Vector3();ball.getWorldPosition(bp);const pp=landM.parent?landM.parent.worldToLocal(bp):bp;landM.position.x=pp.x;landM.position.z=pp.z}// Pro: pegado al balón que se ve (suave también para los invitados)
    landO.visible=v.lm[2]===2;landO.position.set(landM.position.x,.026,landM.position.z);landO.scale.copy(landM.scale)}else landM.visible=landO.visible=false;
  if(v.sm){setM.visible=setO.visible=pillar.visible=true;setM.position.set(v.sm[0],.03,v.sm[1]);setO.position.set(v.sm[0],.026,v.sm[1]);pillar.position.set(v.sm[0],1.6,v.sm[1]);
    const k=1+Math.sin(gt*10)*.1;setM.scale.set(k,k,1);pillar.material.opacity=.14+Math.abs(Math.sin(gt*6))*.12}else setM.visible=setO.visible=pillar.visible=false;
  if(v.rt){[retM,retO,retD].forEach(m=>{m.visible=true;m.position.x=v.rt[0];m.position.z=v.rt[1]})}else retM.visible=retO.visible=retD.visible=false;
  if(v.am){aimM.visible=true;aimM.position.set(v.am[0],.03,v.am[1])}else aimM.visible=false;
  // saque
  if(v.sv!=null){setUI('srv','display','flex');setUI('mx','left',(v.fp*100)+'%');let mvv=v.sv;if(mode==='guest'){gMeterT+=dt;mvv=1-Math.abs(((gMeterT*SP[v.sk]*(v.spm||1))%2)-1);gMeter=mvv}
    setUI('needle','left',(Math.round(mvv*200)/2)+'%')}else{setUI('srv','display','none');gMeterT=0}
  // fuerza
  if(v.cg){setUI('chg','display','flex');setUI('chgf','width',Math.round(v.cg[0]*100)+'%');setTxt('chgl',v.cg[1]?'Fuerza':'Fuerza lista')}else setUI('chg','display','none');
  // barra de formación + selección
  setUI('fbar','display',v.fb&&(!tut||tut.L.id==='pos')?'flex':'none');
  const key=v.f+v.sl+v.sk+v.cp;if(key!==uiKey){uiKey=key;
    document.querySelectorAll('#fbar [data-f]').forEach(b=>{b.classList.toggle('sel',b.dataset.f===v.f);b.style.display=FL(GAME).includes(b.dataset.f)?'':'none'});
    document.querySelectorAll('#fbar [data-s]').forEach(b=>{const l=FORMS[v.f].pos[+b.dataset.s];b.textContent=l||'';b.style.display=l?'':'none';b.classList.toggle('sel',+b.dataset.s===v.sl)});
    $('fbar').firstElementChild.style.display=v.f==='P'||v.cp===0||tut?'none':'flex';
    document.querySelectorAll('.kinds button').forEach(b=>b.classList.toggle('sel',b.dataset.k===v.sk));$('mg').style.width=((v.gz||GZ[v.sk])*200)+'%';$('srv').classList.toggle('hot',(v.rch||0)>=2);$('srv').classList.toggle('pres',!!v.pr)}
  drawZones(LT,v.f,v.sl);
  setUI('setc','display',v.sd?'grid':'none');setUI('aimc','display',v.ad?'block':'none');
  if(v.sd){const ax=aimV.used?aimV.x:0,ay=aimV.used?aimV.y:0,sel=ay>.45?'d':ay<-.45?'u':ax<-.35?'l':ax>.35?'r':'';if(sel!==UIc.setSel){UIc.setSel=sel;document.querySelectorAll('#setc [data-c]').forEach(e=>e.classList.toggle('on',e.dataset.c===sel))}}
  const p=ALL[v.ci];if(p){selM.visible=arrow.visible=true;selM.position.set(p.g.position.x,.03,p.g.position.z);arrow.position.set(p.g.position.x,p.g.position.y+2.35+Math.abs(Math.sin(gt*5))*.15,p.g.position.z)}
}
let gMeter=.5;
// textos del tutorial y ayudas en computador: los botones se cambian por las teclas ([J], [Espacio], flechas…)
function kbText(t){const K=k=>k==='hit'?'['+kName(KEYS.hit)+' o clic]':'['+kName(KEYS[k])+']',AR='el mouse (o '+'['+kName(KEYS.aup)+kName(KEYS.aleft)+kName(KEYS.adown)+kName(KEYS.aright)+'])';
  return t.replace(/ARRASTRA GOLPE/g,'apunta con '+AR).replace(/arrastra GOLPE hacia ([←↑→↓])/g,(m,a)=>'mantén '+K('hit')+' y pulsa '+({'↑':K('aup'),'↓':K('adown'),'←':K('aleft'),'→':K('aright')})[a])
   .replace(/GOLPE hacia ([←↑→↓])/g,(m,a)=>K('hit')+' + '+({'↑':K('aup'),'↓':K('adown'),'←':K('aleft'),'→':K('aright')})[a])
   .replace(/y, sin soltarlo, arrastra el dedo/g,'y, sin soltarlo, apunta con '+AR).replace(/arrastra para apuntar/g,'apunta con '+AR).replace(/Arrastra sobre GOLPE/g,'Apunta con '+AR)
   .replace(/Toca el botón ⚡ \(encima de GOLPE\)/g,'Pulsa '+K('sp')).replace(/el botón ⚡/g,'el poder ⚡ ('+K('sp')+')').replace(/\(botón SALTO\)/g,'('+K('jump')+')')
   .replace(/GOLPE/g,K('hit')).replace(/DASH/g,K('dash')).replace(/\bSALTO\b/g,K('jump')).replace(/\bPIDE\b/g,K('ask'))}
function setHint(t){if(document.body.classList.contains('kb')&&t)t=kbText(t);
  if(t===lastHint)return;lastHint=t;const h=$('hint');h.textContent=t;h.style.display=t?'block':'none'}
