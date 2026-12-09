// ================= EFECTOS (se replican al invitado) =================
let ac=null,VIB=true,SND=true;try{VIB=localStorage.getItem('v3d_vib')!=='0'}catch(e){}const netQ=[];
function beep(f,d,type='triangle',v=.18){if(!ac||!SND)return;try{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
function runFx(a){const k=a[0];
  if(k==='f'){if(forMe(a[2])){const f=$('flash');f.textContent=a[1];f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}}
  else if(k==='b')beep(a[1],a[2],a[3],a[4]);
  else if(k==='s'){crowdEv(a[1]);snd(a[1],a[2])}
  else if(k==='c')comShow(a[1]);
  else if(k==='pw')powFx(a[1],a[2],a[3],a[4],a[5]);
  else if(k==='met')metFx(a[1],a[2],a[3],a[4],a[5],a[6]);
  else if(k==='mimp')metImpact(a[1],a[2]);
  else if(k==='p')spawn(a[1],a[2],a[3],a[4],a[5],a[6]);
  else if(k==='r')spawnRing(a[1],a[2],a[3],a[4],a[5],a[6]);
  else if(k==='w'){const w=$('wf');w.classList.remove('go');void w.offsetWidth;w.classList.add('go')}
  else if(k==='k')shake=Math.max(shake,a[1]);
  else if(k==='v'){if(VIB&&forMe(a[2])&&navigator.vibrate)try{navigator.vibrate(a[1])}catch(e){}}
}
function fx(...a){runFx(a);if(mode==='host')netQ.push(a.map(v=>typeof v==='number'?r2(v):v))}
const say=(t,team)=>fx('f',t,team==null||team<0?-1:100+team);
const sayH=(t,h)=>fx('f',t,h?h.id:-1);
function forMe(c){return c===-1||c===MYHID||c===100+LT}
