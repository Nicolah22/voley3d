// ---- CLASES DE JUGADOR (6 vs 6): Rematador, Líbero, Colocador y Bloqueador ----
// Cada clase trae estadísticas base (salto, fuerza, recepción, velocidad) y una habilidad especial.
// Al subir de nivel ganas puntos para repartir. Solo cuentan en la cancha grande de 6 vs 6.
const CLS=[
  {id:'rem',n:'Rematador',e:'💥',hab:'Brazo de cañón',d:'Tus remates cargados atraviesan más el bloqueo y cargan más rápido el meteoro.',b:{s:6,f:7,r:3,v:5}},
  {id:'lib',n:'Líbero',e:'🧤',hab:'Imán',d:'Recepción perfecta mucho más fácil, llegas más lejos al tirarte y el dash se recarga rápido.',b:{s:2,f:2,r:8,v:7}},
  {id:'col',n:'Colocador',e:'🎯',hab:'Ojo de águila',d:'Tus colocaciones salen casi siempre perfectas, aunque la recepción venga mala.',b:{s:4,f:3,r:6,v:6}},
  {id:'blo',n:'Bloqueador',e:'🧱',hab:'Muro',d:'Bloqueas más remates y cubres más red al saltar.',b:{s:8,f:5,r:3,v:4}}];
const CST=[['s','Salto','🦘'],['f','Fuerza','💪'],['r','Recepción','🙌'],['v','Velocidad','👟']];
const clsPtsTotal=()=>Math.min(40,3+2*Math.max(0,(PROG.lvl||1)-1));
function clsSpent(c){c=c||CUS;const p=c.pts||{};return CST.reduce((a,[k])=>a+(p[k]||0),0)}
function clsStats(c){c=c||CUS;const C=CLS[c.cls||0],p=c.pts||{},o={};CST.forEach(([k])=>o[k]=Math.min(10,C.b[k]+(p[k]||0)));return o}
// clase de un jugador en el partido (solo humanos y solo en 6 vs 6)
function clsOf(p){if(!p||GAME!=='seis'||!isH(p))return null;const c=p.hum.cus;if(!c||c.cls==null)return null;return {id:CLS[c.cls].id,st:clsStats(c)}}
const clsK=(p,k)=>{const c=clsOf(p);return c?c.st[k]:5};// 5 = normal
const clsIs=(p,id)=>{const c=clsOf(p);return !!c&&c.id===id};
// multiplicadores (5 puntos = igual que antes)
const clsJump=p=>.9+.02*clsK(p,'s');            // 0.90 … 1.10
const clsSpd=p=>.88+.024*clsK(p,'v');           // 0.88 … 1.12
const clsRecv=p=>.37+.016*clsK(p,'r')+(clsIs(p,'lib')?.1:0);// ventana de recepción perfecta
const clsPow=p=>1.08-.016*clsK(p,'f');          // menos tiempo de vuelo = remate más rápido
// ---- pantalla para elegir clase y repartir puntos ----
function clsUI(){const P=$('clsp');if(!P)return;if(CUS.cls==null)CUS.cls=0;CUS.pts=CUS.pts||{};
  const tot=clsPtsTotal(),left=tot-clsSpent(),st=clsStats(),C=CLS[CUS.cls];
  P.innerHTML=`<h2>Clase · 6 vs 6</h2><p class="stsub">Solo cuenta en la cancha grande de 6 vs 6</p>
  <div class="clg">${CLS.map((c,i)=>`<button class="clc${i===CUS.cls?' sel':''}" data-cl="${i}"><span>${c.e}</span><b>${c.n}</b></button>`).join('')}</div>
  <div class="clh"><b>${C.e} ${C.hab}</b><p>${C.d}</p></div>
  <div class="clpts">Puntos para repartir: <b>${left}</b> <small>(ganas 2 por cada nivel)</small></div>
  <div class="cls">${CST.map(([k,n,e])=>{const v=st[k],base=C.b[k];return `<div class="clr"><span>${e} ${n}</span><div class="clbar">${Array.from({length:10},(_,i)=>`<i class="${i<base?'b':i<v?'u':''}"></i>`).join('')}</div><button data-cs="${k}" data-d="-1" ${(CUS.pts[k]||0)>0?'':'disabled'}>−</button><button data-cs="${k}" data-d="1" ${left>0&&v<10?'':'disabled'}>+</button></div>`}).join('')}</div>
  <button class="sm" id="clReset">Reiniciar puntos</button>`}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-cl],[data-cs],#clReset');if(!t||!$('clsp')||!$('clsp').contains(t))return;
  if(t.dataset.cl!=null){CUS.cls=+t.dataset.cl}
  else if(t.id==='clReset'){CUS.pts={}}
  else{const k=t.dataset.cs,d=+t.dataset.d,v=clsStats()[k];CUS.pts=CUS.pts||{};
    if(d>0&&clsPtsTotal()-clsSpent()>0&&v<10)CUS.pts[k]=(CUS.pts[k]||0)+1;else if(d<0&&(CUS.pts[k]||0)>0)CUS.pts[k]--}
  try{localStorage.setItem('v3d_cus',JSON.stringify(CUS))}catch(x){}try{snd('sel')}catch(x){}clsUI();clsBtnUI()});
function clsBtnUI(){const b=$('clsBtn');if(!b)return;const C=CLS[CUS.cls||0];b.style.display=menuGame==='seis'?'':'none';b.innerHTML=`${C.e} Tu clase: <b>${C.n}</b> · ${C.hab} ▸`}
// al empezar un 6 vs 6 te recuerda tu clase y su habilidad
{const s0=startCPU;startCPU=function(){const r=s0.apply(this,arguments);try{const c=clsOf(LH()&&LH().p);if(c){const C=CLS[CUS.cls||0];setTimeout(()=>{const h=LH();if(h)sayH(C.e+' '+C.n+' · '+C.hab,h)},1300)}}catch(e){}return r}}
