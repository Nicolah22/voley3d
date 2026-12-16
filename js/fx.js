// ================= EFECTOS (se replican al invitado) =================
let ac=null,VIB=true,SND=true,SCEL=null;try{VIB=localStorage.getItem('v3d_vib')!=='0'}catch(e){}const netQ=[];
function beep(f,d,type='triangle',v=.18){if(!ac||!SND)return;try{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function runFx(a){const k=a[0];
  if(k==='f'){if(forMe(a[2])){const f=$('flash');f.textContent=a[1];f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}}
  else if(k==='nt')netNote(a[1],a[2]);
  else if(k==='b')beep(a[1],a[2],a[3],a[4]);
  else if(k==='s'){crowdEv(a[1]);snd(a[1],a[2])}
  else if(k==='c')comShow(a[1]);
  else if(k==='pw')powFx(a[1],a[2],a[3],a[4],a[5],a[6]);
  else if(k==='met')metFx(a[1],a[2],a[3],a[4],a[5],a[6]);
  else if(k==='mimp')metImpact(a[1],a[2]);
  else if(k==='emo')emoFx(a[1],a[2]);
  else if(k==='p')spawn(a[1],a[2],a[3],a[4],a[5],a[6]);
  else if(k==='r')spawnRing(a[1],a[2],a[3],a[4],a[5],a[6]);
  else if(k==='w'){const w=$('wf');w.classList.remove('go');void w.offsetWidth;w.classList.add('go')}
  else if(k==='k')shake=Math.max(shake,a[1]);
  else if(k==='sc'){SCEL={w:a[1],t0:performance.now()/1000}}
  else if(k==='v'){if(VIB&&forMe(a[2])&&navigator.vibrate)try{navigator.vibrate(a[1])}catch(e){}}
}
function fx(...a){runFx(a);if(mode==='host')netQ.push(a.map(v=>typeof v==='number'?r2(v):v))}
const say=(t,team)=>fx('f',t,team==null||team<0?-1:100+team);
const sayH=(t,h)=>fx('f',t,h?h.id:-1);
function forMe(c){return c===-1||c===MYHID||c===100+LT}

// ---- emotes: globo con emoji sobre la cabeza + gesto del jugador ----
const EMO=['🎉','👏','😜','😠','👋','67','😴','🤣'],EMOD=[1.8,1.8,1.8,1.8,2.6,2.6,3,2],emoTex=EMO.map(e=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.fillStyle='#fff';x.strokeStyle='#241a30';x.lineWidth=6;x.beginPath();x.arc(64,58,50,0,7);x.fill();x.stroke();x.beginPath();x.moveTo(52,104);x.lineTo(64,124);x.lineTo(76,104);x.fill();
  x.textAlign='center';x.textBaseline='middle';if(e==='67'){x.font='900 54px sans-serif';x.fillStyle='#ff4d6d';x.fillText('6',46,62);x.fillStyle='#2f6fd6';x.fillText('7',82,62)}else{x.font='62px sans-serif';x.fillText(e,64,62)}const t=new THREE.CanvasTexture(c);return t});
let _zz=null;const zzTex=()=>{if(_zz)return _zz;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='96px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('💤',64,68);return _zz=new THREE.CanvasTexture(c)};
const _nt={};function numTex(n,c){if(_nt[n])return _nt[n];const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.font='900 104px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle='#fff';x.strokeText(n,64,70);x.fillStyle=c;x.fillText(n,64,70);return _nt[n]=new THREE.CanvasTexture(cv)}
function emote(p,i){if(!p||!emoTex[i])return;p.emo=i;p.emoU=gt+EMOD[i];fx('emo',p.idx,i)}
function emoFx(idx,i){const p=ALL[idx];if(!p||!emoTex[i])return;if(mode==='guest'){p.emo=i;p.emoU=gt+EMOD[i]}const dur=EMOD[i]*1000;
  // 67: salen los números en las manos (el 6 en una y el 7 en la otra)
  // risa: carcajada con sonido (un poco más aguda o grave según el jugador)
  if(i===7)try{snd('laugh',.85+(idx*37%10)/30)}catch(e){}
  // dormir: salen 💤 flotando desde la cabeza
  if(i===6){for(let k=0;k<4;k++)setTimeout(()=>{if(!p.g.parent)return;const z=new THREE.Sprite(new THREE.SpriteMaterial({map:zzTex(),depthTest:false,transparent:true}));z.renderOrder=9;z.position.set(.35,1.75,0);p.g.add(z);const t1=performance.now();
    const up=()=>{const k2=(performance.now()-t1)/1400;if(k2>=1){p.g.remove(z);return}z.position.set(.35+Math.sin(k2*6)*.15+k2*.3,1.75+k2*1.1,0);const sc=.35+k2*.4;z.scale.set(sc,sc,sc);z.material.opacity=k2>.7?(1-k2)/.3:1;requestAnimationFrame(up)};up()},k*650)}
  if(p.e67)p.e67.forEach(o=>o.parent&&o.parent.remove(o));p.e67=null;if(i===5)p.e67=[['6','#ff4d6d',p.hl],['7','#2f6fd6',p.hr]].map(([n,c,hd])=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:numTex(n,c),depthTest:false,transparent:true}));s.scale.set(.55,.55,.55);s.position.set(0,.42,0);s.renderOrder=9;hd.add(s);setTimeout(()=>{if(s.parent)s.parent.remove(s)},dur);return s});
  if(p.emoS){p.g.remove(p.emoS);clearTimeout(p.emoTO)}const s=new THREE.Sprite(new THREE.SpriteMaterial({map:emoTex[i],depthTest:false,transparent:true}));
  s.scale.set(1.25,1.25,1.25);s.position.set(0,2.75,0);s.renderOrder=9;p.g.add(s);p.emoS=s;let t0=performance.now();
  const up=()=>{if(p.emoS!==s)return;const k=(performance.now()-t0)/dur;if(k>=1){p.g.remove(s);p.emoS=null;return}s.position.y=2.75+Math.min(k*4,1)*.25;s.material.opacity=k>.8?(1-k)*5:1;requestAnimationFrame(up)};up()}

// aviso grande cuando alguien se va o vuelve a una partida en línea (lo ven todos)
function netNote(t,ok){let e=$('netN');if(!e){e=document.createElement('div');e.id='netN';document.body.appendChild(e)}e.textContent=t;e.className=ok?'ok':'';void e.offsetWidth;e.classList.add('go');try{beep(ok?660:220,.25,'sine',.15)}catch(x){}}
