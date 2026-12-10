// ================= AJUSTES DE CONTROLES TÁCTILES =================
// Tamaño y opacidad de botones, sensibilidad del joystick, modo zurdo y posición libre de cada botón.
const CTLD={sz:'n',op:'1',sen:'n',zurdo:false,lay:{},layZ:{}};
let CTL={...CTLD,lay:{},layZ:{}};try{Object.assign(CTL,JSON.parse(localStorage.getItem('v3d_ctl')||'{}'))}catch(e){}
const CTLB=[['joy','Joystick','jy'],['bDash','DASH','#b7f36b'],['bJump','SALTO','var(--a)'],['bHit','GOLPE','var(--b)'],['bSp','⚡','#ffb21c'],['bAsk','🙋','#ff8fc8']];
const JR=()=>({b:72,n:55,a:40})[CTL.sen]||55; // radio del joystick: menor = más sensible
const ctlLay=()=>CTL.zurdo?CTL.layZ:CTL.lay;
function ctlSave(){try{localStorage.setItem('v3d_ctl',JSON.stringify(CTL))}catch(e){}}
function joyHomePos(){const l=ctlLay().joy;if(l)return[l.x*innerWidth,l.y*innerHeight];return[CTL.zurdo?innerWidth-110:110,innerHeight-120]}
function applyCtl(){const r=document.documentElement.style;r.setProperty('--bs',({p:.82,n:1,g:1.2})[CTL.sz]||1);r.setProperty('--bo',CTL.op);
  document.body.classList.toggle('zurdo',!!CTL.zurdo);const lay=ctlLay();
  CTLB.forEach(([id])=>{if(id==='joy')return;const e=$(id),l=lay[id];if(!e)return;
    if(l){e.style.left=(l.x*100)+'%';e.style.top=(l.y*100)+'%';e.style.right=e.style.bottom='auto';e.style.translate='-50% -50%'}
    else{e.style.left=e.style.top=e.style.right=e.style.bottom=e.style.translate=''}});
  if(typeof joyHome==='function'&&typeof jid!=='undefined'&&jid===null)joyHome()}
function ctlUI(){document.querySelectorAll('[data-c]').forEach(b=>{const c=b.dataset.c,v=b.dataset.v;b.classList.toggle('sel',c==='zurdo'?(v==='1')===!!CTL.zurdo:String(CTL[c])===v)});
  const n=Object.keys(ctlLay()).length;$('ctlM').textContent=n?'Mover botones ('+n+' movidos)':'Mover botones'}
document.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.c,v=b.dataset.v;CTL[c]=c==='zurdo'?v==='1':v;ctlSave();applyCtl();ctlUI();try{fx('s','sel')}catch(e){}}));
$('ctlR').addEventListener('click',()=>{CTL={...CTLD,lay:{},layZ:{}};ctlSave();applyCtl();ctlUI()});
// ---- Editor: arrastrar los botones ----
{const E=$('layE');let G=[],kbWas=false;
 function ghosts(){E.querySelectorAll('.lg').forEach(g=>g.remove());G=CTLB.map(([id,lab,col])=>{let cx,cy,w;
     if(id==='joy'){[cx,cy]=joyHomePos();w=120}else{const r=$(id).getBoundingClientRect();w=r.width||60;cx=r.left+r.width/2;cy=r.top+r.height/2}
     const g=document.createElement('div');g.className='lg'+(col==='jy'?' jy':'');g.textContent=lab;if(col!=='jy')g.style.background=col;
     Object.assign(g.style,{width:w+'px',height:w+'px',left:(cx-w/2)+'px',top:(cy-w/2)+'px'});g.dataset.id=id;g.cx=cx;g.cy=cy;g.w=w;E.appendChild(g);return g})}
 function open(){kbWas=document.body.classList.contains('kb');document.body.classList.remove('kb');document.body.classList.add('led');applyCtl();E.style.display='block';requestAnimationFrame(ghosts)}
 function close(save){if(save){const lay=ctlLay();G.forEach(g=>{if(g.moved)lay[g.dataset.id]={x:+(g.cx/innerWidth).toFixed(4),y:+(g.cy/innerHeight).toFixed(4)}});ctlSave()}
   E.style.display='none';document.body.classList.remove('led');if(kbWas)document.body.classList.add('kb');applyCtl();ctlUI()}
 let drag=null,dx=0,dy=0;
 E.addEventListener('pointerdown',e=>{const g=e.target.closest('.lg');if(!g)return;e.preventDefault();drag=g;dx=e.clientX-g.cx;dy=e.clientY-g.cy;g.classList.add('dr');try{E.setPointerCapture(e.pointerId)}catch(_){}});
 E.addEventListener('pointermove',e=>{if(!drag)return;const h=drag.w/2;drag.cx=clamp(e.clientX-dx,h,innerWidth-h);drag.cy=clamp(e.clientY-dy,h+48,innerHeight-h);drag.moved=true;
   drag.style.left=(drag.cx-h)+'px';drag.style.top=(drag.cy-h)+'px'});
 const up=()=>{if(drag)drag.classList.remove('dr');drag=null};E.addEventListener('pointerup',up);E.addEventListener('pointercancel',up);
 $('ctlM').addEventListener('click',open);$('layOk').addEventListener('click',()=>close(true));$('layX').addEventListener('click',()=>close(false));
 $('layR').addEventListener('click',()=>{if(CTL.zurdo)CTL.layZ={};else CTL.lay={};ctlSave();applyCtl();requestAnimationFrame(ghosts)});
 addEventListener('resize',()=>{if(E.style.display==='block')requestAnimationFrame(ghosts)})}
applyCtl();ctlUI();
