// ================= PROGRESO: NIVEL, MONEDAS, DESBLOQUEOS, MISIONES Y LOGROS =================
// Todo se guarda en este celular (localStorage 'v3d_prog').
const PROGD={xp:0,lvl:1,coins:150,own:{},st:{},ach:{},day:null,last:null,init:false};
let PROG=JSON.parse(JSON.stringify(PROGD));try{Object.assign(PROG,JSON.parse(localStorage.getItem('v3d_prog')||'{}'))}catch(e){}
function progSave(){try{localStorage.setItem('v3d_prog',JSON.stringify(PROG))}catch(e){}}
const xpNeed=l=>100+40*(l-1);

// ---- Desbloqueos: qué cosas vienen gratis y cuánto cuesta el resto ----
const LOCKS={style:{v:()=>HSTY.map((_,i)=>i),free:6,fv:[12]},beard:{v:()=>BSTY.map((_,i)=>i),free:3},eye:{v:()=>ESTY.map((_,i)=>i),free:3},
  acc:{v:()=>[0,...ACC_HEAD],free:4,fv:[40]},accF:{v:()=>[0,...ACC_FACE],free:2},accB:{v:()=>[0,...ACC_BODY],free:2},
  pat:{v:()=>JPAT.map((_,i)=>i),free:3},top:{v:()=>TOPS.map((_,i)=>i),free:3},bot:{v:()=>BOTS.map((_,i)=>i),free:3},shoe:{v:()=>FSTY.map((_,i)=>i),free:2},knee:{v:()=>KNEE.map((_,i)=>i),free:2},sock:{v:()=>SOCK.map((_,i)=>i),free:2},
  ball:{v:()=>BALLS.map((_,i)=>i),free:3},cel:{v:()=>CEL.map((_,i)=>i),free:2,fv:[6,7,8,9,10,11,12,13,14,15,16,17]},
  pwc:{v:()=>PWC.map((_,i)=>i),free:1,pr:[400,150,200],lv:[8,3,5]}};
// devuelve null si ya es tuyo, o {p:precio,l:nivel mínimo}
function lockOf(k,v){const L=LOCKS[k];if(!L||PROG.creator)return null;if(L.fv&&L.fv.includes(+v))return null;const vs=L.v(),j=vs.indexOf(+v)-L.free;if(j<0)return null;
  if((PROG.own[k]||[]).includes(+v))return null;return {p:L.pr?L.pr[j]:Math.round((50+18*j)/5)*5,l:L.lv?L.lv[j]:Math.min(1+j,20)}}
const owned=(k,v)=>!lockOf(k,v);
// Al estrenar el sistema, todo lo que ya tienes puesto queda tuyo
if(!PROG.init){Object.keys(LOCKS).forEach(k=>{if(CUS[k]!=null&&lockOf(k,CUS[k])){(PROG.own[k]=PROG.own[k]||[]).push(+CUS[k])}});PROG.init=true;progSave()}
// para el botón Aleatorio: cambia lo que no tengas por algo tuyo
function prFix(){Object.keys(LOCKS).forEach(k=>{if(CUS[k]!=null&&!owned(k,CUS[k])){const ok=LOCKS[k].v().filter(v=>owned(k,v));CUS[k]=ok[Math.random()*ok.length|0]}})}
let buyAsk=null;
function prBuy(k,v){const lk=lockOf(k,v);if(!lk)return true;
  if(PROG.lvl<lk.l){prToast(`🔒 Se desbloquea en el nivel ${lk.l}`);return false}
  if(PROG.coins<lk.p){prToast(`Te faltan ${lk.p-PROG.coins} 🪙 (cuesta ${lk.p})`);return false}
  if(!buyAsk||buyAsk.k!==k||buyAsk.v!==+v){buyAsk={k,v:+v};prToast(`¿Comprar por ${lk.p} 🪙? Toca otra vez para confirmar`);custUI();return false}
  buyAsk=null;PROG.coins-=lk.p;(PROG.own[k]=PROG.own[k]||[]).push(+v);progSave();fx('s','sel');prToast('¡Desbloqueado! 🎉');prHud();return true}
function lockHTML(k,v){const lk=lockOf(k,v);if(!lk)return '';const ask=buyAsk&&buyAsk.k===k&&buyAsk.v===+v;
  return `<b class="lkb${PROG.lvl<lk.l?' lv':''}">${ask?'¿Comprar?':PROG.lvl<lk.l?'🔒 Nv '+lk.l:'🪙 '+lk.p}</b>`}

// ---- Misiones del día ----
const MPOOL=[['win','Gana {n} partidos',2,60],['play','Juega {n} partidos',3,40],['k','Haz {n} puntos de remate',10,50],['b','Haz {n} bloqueos punto',3,60],
  ['a','Haz {n} aces de saque',2,60],['rp','Haz {n} recepciones perfectas',8,50],['m','Anota {n} meteoros',2,70],['c','Haz {n} remates cargados',5,50],
  ['mvp','Sé el MVP de {n} partido',1,70],['big','Juega {n} partido de 4 vs 4 o 6 vs 6',1,40],['beach','Gana {n} partido en la playa',1,60]];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function dayCheck(){const t=today();if(PROG.day&&PROG.day.d===t)return;
  let s=0;for(const ch of t)s=(s*31+ch.charCodeAt(0))>>>0;const r=()=>(s=(s*1103515245+12345)>>>0)/4294967296;
  const pool=MPOOL.slice(),ms=[];while(ms.length<3){const m=pool.splice(r()*pool.length|0,1)[0];ms.push({id:m[0],t:m[1],n:m[2],r:m[3],p:0,c:false})}
  PROG.day={d:t,ms,bonus:false};progSave()}
// ---- Logros (para siempre) ----
const ACH=[['win1','Primer triunfo','Gana tu primer partido','win',1,50],['win10','Ganador','Gana 10 partidos','win',10,150],['win50','Leyenda','Gana 50 partidos','win',50,400],
  ['play25','Veterano','Juega 25 partidos','play',25,150],['k50','Rematador','50 puntos de remate','k',50,120],['k250','Cañonero','250 puntos de remate','k',250,300],
  ['b20','Muralla','20 bloqueos punto','b',20,150],['a15','As del saque','15 aces','a',15,150],['rp50','Manos de seda','50 recepciones perfectas','rp',50,150],
  ['m10','Lluvia de meteoros','10 meteoros','m',10,200],['c25','Eléctrico','25 remates cargados','c',25,150],['mvp5','Figura','Sé MVP 5 veces','mvp',5,200],
  ['tw1','Campeón','Gana un torneo','tw',1,300],['lg1','Rey de la liga','Gana una liga','lg',1,300],['st5','Imparable','Gana 5 partidos seguidos','best',5,250],['w6','Equipo completo','Gana un partido 6 vs 6','w6',1,120],['lv10','Nivel 10','Llega al nivel 10','lvl',10,300],['lv25','Nivel 25','Llega al nivel 25','lvl',25,600]];
const achVal=a=>a[3]==='lvl'?PROG.lvl:(PROG.st[a[3]]||0);
const claimable=()=>{dayCheck();return PROG.day.ms.filter(m=>m.p>=m.n&&!m.c).length+(PROG.day.ms.every(m=>m.c)&&!PROG.day.bonus?1:0)+ACH.filter(a=>achVal(a)>=a[4]&&!PROG.ach[a[0]]).length};

// ---- Al terminar un partido ----
function addXp(x){PROG.xp+=x;const ups=[];while(PROG.xp>=xpNeed(PROG.lvl)){PROG.xp-=xpNeed(PROG.lvl);PROG.lvl++;const c=40+10*PROG.lvl;PROG.coins+=c;ups.push([PROG.lvl,c])}return ups}
function prMatch(won,sd){if(tut)return null;dayCheck();
  const me=(sd||[]).find(r=>r.hu&&r.hid===MYHID)||{k:0,b:0,a:0,rp:0,e:0,m:0,c:0};
  const val=r=>r.k+r.b*1.2+r.a+r.rp*.3-r.e*.5;let mvp=null;(sd||[]).forEach(r=>{if(!mvp||val(r)>val(mvp))mvp=r});const isMvp=mvp===me&&val(me)>0;
  const g={win:won?1:0,play:1,k:me.k|0,b:me.b|0,a:me.a|0,rp:me.rp|0,m:me.m|0,c:me.c|0,mvp:isMvp?1:0,big:GAME==='cuatro'||GAME==='seis'?1:0,beach:won&&GAME==='playa'?1:0,
    w6:won&&GAME==='seis'?1:0,tw:0};
  ['win','play','k','b','a','rp','m','c','mvp','w6','tw'].forEach(k=>PROG.st[k]=(PROG.st[k]||0)+g[k]);
  PROG.st.cur=won?(PROG.st.cur||0)+1:0;PROG.st.best=Math.max(PROG.st.best||0,PROG.st.cur);if(won&&GAME)PROG.st['w_'+GAME]=(PROG.st['w_'+GAME]||0)+1;
  const done=[];PROG.day.ms.forEach(m=>{if(m.p>=m.n)return;m.p=Math.min(m.n,m.p+(g[m.id]||0));if(m.p>=m.n)done.push(m.t.replace('{n}',m.n))});
  const xp=40+(won?35:0)+4*(g.k+g.b+g.a)+2*g.rp+10*g.m+(isMvp?15:0),co=20+(won?25:0)+2*(g.k+g.b+g.a)+(isMvp?10:0);
  PROG.coins+=co;const ups=addXp(xp);PROG.last={xp,co,ups,done,mvp:isMvp};progSave();prHud();return PROG.last}
function prOverHTML(){const L=PROG.last;if(!L)return '';PROG.last=null;
  return `<div class="prw"><span>+${L.xp} XP</span><span>+${L.co} 🪙</span>${L.mvp?'<span>⭐ MVP</span>':''}`+
   `<div class="xpb"><i style="width:${Math.round(PROG.xp/xpNeed(PROG.lvl)*100)}%"></i><em>Nivel ${PROG.lvl}</em></div>`+
   L.ups.map(([l,c])=>`<div class="lvup">⬆️ ¡Subiste a nivel ${l}! +${c} 🪙</div>`).join('')+
   L.done.map(t=>`<div class="mdone">✅ Misión completada: ${t}</div>`).join('')+'</div>'}

// ---- Interfaz ----
function prToast(t){const e=$('ptoast');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
function prHud(){try{$('pNm').textContent=(CUS&&CUS.name)||'Jugador'}catch(e){}$('pLv').textContent=(PROG.creator?'👑 ':'')+'Nv '+PROG.lvl;$('pXp').style.width=Math.round(PROG.xp/xpNeed(PROG.lvl)*100)+'%';$('pCo').textContent='🪙 '+PROG.coins;
  $('czCo').textContent='🪙 '+PROG.coins+' · Nv '+PROG.lvl;const n=claimable();$('misb').classList.toggle('ndot',n>0)}
function misUI(){dayCheck();const D=PROG.day,bar=(p,n)=>`<div class="mbar"><i style="width:${Math.round(p/n*100)}%"></i><em>${p}/${n}</em></div>`;
  const btn=(ok,c,id,r)=>c?'<button class="sm mcl done" disabled>✓</button>':`<button class="sm mcl${ok?' go':''}" data-cl="${id}" ${ok?'':'disabled'}>+${r} 🪙</button>`;
  const all=D.ms.every(m=>m.c);
  $('misp').innerHTML=`<h2>Misiones de hoy</h2><p class="msub">Se renuevan cada día. Completa las 3 para el bono.</p>`+
    D.ms.map((m,i)=>`<div class="mis"><div><b>${m.t.replace('{n}',m.n)}</b>${bar(m.p,m.n)}</div>${btn(m.p>=m.n,m.c,'d'+i,m.r)}</div>`).join('')+
    `<div class="mis bonus"><div><b>🎁 Bono del día</b><small>Reclama las 3 misiones</small></div>${btn(all,D.bonus,'bonus',150)}</div>`+
    `<h2 style="margin-top:12px">Logros · ${ACH.filter(a=>PROG.ach[a[0]]).length}/${ACH.length}</h2><div class="achs">`+
    ACH.map(a=>{const v=Math.min(achVal(a),a[4]);return `<div class="ach${PROG.ach[a[0]]?' got':''}"><b>${a[1]}</b><small>${a[2]}</small>${bar(v,a[4])}${btn(v>=a[4],PROG.ach[a[0]],'a'+a[0],a[5])}</div>`}).join('')+'</div>'}
$('misp').addEventListener('click',e=>{const b=e.target.closest('[data-cl]');if(!b)return;const id=b.dataset.cl;let r=0;
  if(id==='bonus'){if(!PROG.day.ms.every(m=>m.c)||PROG.day.bonus)return;PROG.day.bonus=true;r=150}
  else if(id[0]==='d'){const m=PROG.day.ms[+id.slice(1)];if(!m||m.c||m.p<m.n)return;m.c=true;r=m.r}
  else{const a=ACH.find(a=>a[0]===id.slice(1));if(!a||PROG.ach[a[0]]||achVal(a)<a[4])return;PROG.ach[a[0]]=1;r=a[5]}
  PROG.coins+=r;progSave();fx('s','sel');prToast(`+${r} 🪙`);misUI();prHud()});
dayCheck();prHud();

// ---- Respaldo: todo lo guardado (v3d_*) en un código para copiar y restaurar en otro celular ----
function bkMake(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('v3d_')&&k!=='v3d_cid')o[k]=localStorage.getItem(k)}
  return 'V3D1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function bkRead(c){c=(c||'').trim().replace(/\s+/g,'');const i=c.indexOf('V3D1:');if(i<0)throw 0;const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(i+5)))));
  if(typeof o!=='object'||!o.v3d_prog)throw 0;return o}
$('bkCopy').addEventListener('click',async()=>{const c=bkMake(),t=$('bkTxt');t.style.display='block';t.value=c;let ok=false;
  try{if(navigator.share){await navigator.share({title:'Respaldo Voley 3D',text:c});ok=true}}catch(e){}
  if(!ok){try{await navigator.clipboard.writeText(c);ok=true}catch(e){try{t.select();ok=document.execCommand('copy')}catch(_){}}}
  prToast(ok?'✅ Código copiado: guárdalo en WhatsApp o notas':'Copia el código de la caja de abajo')});
// ---- modo creador: escribe el código secreto en la caja de respaldo y toca Restaurar ----
const CRH=[4146991465,2791394868],crHash=c=>{let h=2166136261;for(const ch of c.trim().toUpperCase()){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h};
$('bkPaste').addEventListener('click',e=>{const t=$('bkTxt');if(t.style.display==='block'&&CRH.includes(crHash(t.value))){e.stopImmediatePropagation();PROG.creator=!PROG.creator;progSave();t.value='';
  prToast(PROG.creator?'👑 Modo creador: todo desbloqueado':'Modo creador desactivado');prHud();if(typeof custUI==='function')try{custUI()}catch(_){}}},true);
$('bkPaste').addEventListener('click',async()=>{const t=$('bkTxt');if(t.style.display!=='block'||!t.value.includes('V3D1:')){t.style.display='block';t.value='';
    try{const c=await navigator.clipboard.readText();if(c&&c.includes('V3D1:'))t.value=c}catch(e){}if(!t.value){t.focus();prToast('Pega tu código en la caja y toca Restaurar otra vez');return}}
  let o;try{o=bkRead(t.value)}catch(e){prToast('❌ Ese código no es válido');return}
  const P=JSON.parse(o.v3d_prog);if(!$('bkPaste').dataset.ok){$('bkPaste').dataset.ok=1;$('bkPaste').textContent='¿Restaurar nivel '+(P.lvl||1)+'? Toca otra vez';return}
  Object.keys(localStorage).filter(k=>k.startsWith('v3d_')&&k!=='v3d_cid').forEach(k=>localStorage.removeItem(k));Object.entries(o).forEach(([k,v])=>localStorage.setItem(k,v));
  prToast('✅ Progreso restaurado');setTimeout(()=>location.reload(),900)});
