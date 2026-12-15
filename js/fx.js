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
const EMO=['🎉','👏','😜','😠'],emoTex=EMO.map(e=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
  x.fillStyle='#fff';x.strokeStyle='#241a30';x.lineWidth=6;x.beginPath();x.arc(64,58,50,0,7);x.fill();x.stroke();x.beginPath();x.moveTo(52,104);x.lineTo(64,124);x.lineTo(76,104);x.fill();
  x.font='62px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,64,62);const t=new THREE.CanvasTexture(c);return t});
function emote(p,i){if(!p)return;p.emo=i;p.emoU=gt+1.8;fx('emo',p.idx,i)}
function emoFx(idx,i){const p=ALL[idx];if(!p||!emoTex[i])return;if(mode==='guest'){p.emo=i;p.emoU=gt+1.8}
  if(p.emoS){p.g.remove(p.emoS);clearTimeout(p.emoTO)}const s=new THREE.Sprite(new THREE.SpriteMaterial({map:emoTex[i],depthTest:false,transparent:true}));
  s.scale.set(1.25,1.25,1.25);s.position.set(0,2.75,0);s.renderOrder=9;p.g.add(s);p.emoS=s;let t0=performance.now();
  const up=()=>{if(p.emoS!==s)return;const k=(performance.now()-t0)/1800;if(k>=1){p.g.remove(s);p.emoS=null;return}s.position.y=2.75+Math.min(k*4,1)*.25;s.material.opacity=k>.8?(1-k)*5:1;requestAnimationFrame(up)};up()}

// aviso grande cuando alguien se va o vuelve a una partida en línea (lo ven todos)
function netNote(t,ok){let e=$('netN');if(!e){e=document.createElement('div');e.id='netN';document.body.appendChild(e)}e.textContent=t;e.className=ok?'ok':'';void e.offsetWidth;e.classList.add('go');try{beep(ok?660:220,.25,'sine',.15)}catch(x){}}
