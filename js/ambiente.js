// ================= AMBIENTE: CLIMA Y COMENTARISTA =================
// Clima: despejado, lluvia (el balón resbala en la recepción) o viento (desvía el balón de lado; más a los globos).
const WXS=[['sol','Despejado'],['lluvia','Lluvia'],['viento','Viento'],['azar','Al azar']];
let WXSEL='sol',WXK='sol',WIND=0;try{WXSEL=localStorage.getItem('v3d_wx')||'sol'}catch(e){}
function pickWx(){WXK=WXSEL==='azar'?['sol','lluvia','viento'][Math.random()*3|0]:WXSEL;newWind();applyArena()}

function newWind(){WIND=WXK==='viento'?rnd(.45,1)*(Math.random()<.5?-1:1):0}
// lluvia: líneas que caen alrededor de la cancha (coordenadas del mundo)
const RAIN_=(()=>{const n=900,pos=new Float32Array(n*6);for(let i=0;i<n;i++){const x=rnd(-16,16),y=rnd(0,15),z=rnd(-20,20);pos.set([x,y,z,x+.04,y+.45,z],i*6)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xaecbff,transparent:true,opacity:.45,depthWrite:false}));m.visible=false;m.frustumCulled=false;return m})();
const RAIN=RAIN_;scene.add(RAIN);
// viento: puntitos (arena / hojas) que cruzan de lado
const GUST_=(()=>{const n=160,pos=new Float32Array(n*3);for(let i=0;i<n;i++)pos.set([rnd(-18,18),rnd(.3,6),rnd(-20,20)],i*3);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xfff2c8,size:3,sizeAttenuation:false,transparent:true,opacity:.7}));m.visible=false;m.frustumCulled=false;return m})();
const GUST=GUST_;scene.add(GUST);
// se llama al final de applyArena (que deja las luces base del escenario)
function applyWx(){
  if(WXK==='lluvia'){sun.intensity*=.62;if(HEMI)HEMI.intensity*=.8;scene.fog.far*=.7;scene.fog.near*=.7}
  const el=$('windI');if(el){el.style.display=WXK==='viento'&&mode!=='menu'?'block':'none';updWindUI()}}
function updWindUI(){const el=$('windI');if(!el||WXK!=='viento')return;const s=Math.abs(WIND),n=s>.8?3:s>.6?2:1,ar=(WIND>0)===(LT===0)?'→':'←';el.textContent='🌬 '+ar.repeat(n)}
function updWx(dt){const on=(mode!=='menu'||SCR==='play'||SCR==='create')&&!czOn&&!WIN;RAIN.visible=on&&WXK==='lluvia';GUST.visible=on&&WXK==='viento';
  if(RAIN.visible){const a=RAIN.geometry.attributes.position,p=a.array,cx=cam.position.x*.5,cz=cam.position.z*.5;for(let i=0;i<p.length;i+=6){let y=p[i+1]-dt*20;if(y<0){y+=15;const x=cx+rnd(-16,16),z=cz+rnd(-20,20)*.8;p[i]=x;p[i+2]=z;p[i+3]=x+.04+WIND*.3;p[i+5]=z}p[i+1]=y;p[i+4]=y+.45}a.needsUpdate=true}
  if(GUST.visible){const a=GUST.geometry.attributes.position,p=a.array,v=(WIND||.5)*9*dt;for(let i=0;i<p.length;i+=3){p[i]+=v*(.6+(i%7)*.08);if(p[i]>18)p[i]=-18;else if(p[i]<-18)p[i]=18;p[i+1]+=Math.sin(performance.now()/400+i)*.005}a.needsUpdate=true}}
// cuánto desvía el viento el balón en un vuelo (coordenadas de la cancha)
const windShift=T=>WXK==='viento'?WIND*.5*Math.pow(Math.min(T,2.2),1.5):0;
function wxUI(){document.querySelectorAll('#owx [data-wx]').forEach(b=>b.classList.toggle('sel',b.dataset.wx===WXSEL))}
// ---- comentarista ----
let COM='texto';try{COM=localStorage.getItem('v3d_com')||'texto'}catch(e){}
const CF={ace:['¡ACE de {n}! Nadie la tocó','¡Saque imparable de {n}!','¡Qué saque, señoras y señores!','¡{n} la puso donde nadie llegaba!'],
  block:['¡Muro en la red! Bloqueo de {n}','¡Bloqueo monstruoso de {n}!','¡Por ahí no pasa nada!','¡{n} dijo NO en la red!'],
  meteor:['¡METEORO de {n}! Eso fue de otro planeta','¡Imposible de recibir! ¡Meteoro!','¡Se prendió fuego la cancha!'],
  spike:['¡Qué cañonazo de {n}!','¡Remate demoledor de {n}!','¡{n} la clavó!','¡Bombazo de {n}! Ni la vieron'],
  rally:['¡Rally de {r} toques! ¡Qué puntazo!','¡Puntazo después de un peloteo increíble!','¡{r} toques! ¡Esto es voleibol de verdad!'],
  setp:['¡Punto de set para {t}!','¡{t} está a un punto del set!'],matchp:['¡Punto de partido para {t}! Todo se define aquí','¡Un punto más y {t} lo gana!'],
  tie:['¡Empatados! Esto se pone bueno','¡Remontada completa de {t}!'],deuce:['¡Empate en {s}! Hay que ganar por dos','¡Ventaja, empate, ventaja… qué nervios!'],
  streak:['¡{t} encadena {k} puntos seguidos!','¡Racha de {k} para {t}! No los paran','¡{k} al hilo! {t} está imparable'],
  out:['Se le fue larga…','Afuera por poquito','¡Uy! Por centímetros'],net:['A la red…','Se quedó en la malla'],
  slip:['¡Resbaló con la lluvia!'],wind:['¡El viento se la llevó!'],
  start:['¡Bienvenidos! Arranca el partido: {a} contra {b}','¡Rueda el balón! {a} y {b}, ¡a jugar!','¡Buenas, buenas! Hoy se enfrentan {a} y {b}'],
  setw:['¡Set para {t}!','¡{t} se queda con el set!'],win:['¡SE ACABÓ! ¡Victoria para {t}!','¡Partido terminado! {t} se lleva la victoria','¡Final! ¡{t} gana el partido!']};
let comT=0,rallyN=0,maxDef=[0,0],comRun=[-1,0];
// nombres para las frases: el jugador que hizo la jugada y los equipos
function comName(p){if(!p)return '';if(isH(p))return p.hum.id===MYHID?'ti':(p.hum.cus&&p.hum.cus.name)||'Jugador';return (NAMES[p.team]&&NAMES[p.team][p.slot])||''}
function comTeam(t){const tr=typeof torRival==='function'&&torRival();if(mode==='cpu')return t===LT?'tu equipo':(tr&&tr.rival)||'la CPU';return t===0?'el equipo azul':'el equipo rojo'}
function comFill(x,c){return x.replace(/\{(\w)\}/g,(m,k)=>c[k]!=null?c[k]:'').replace(/^(¡?)(\p{Ll})/u,(m,a,b)=>a+b.toUpperCase())}
function comSay(k,c){c=c||{};let l=CF[k];if(!l)return;if(!c.n){const l2=l.filter(x=>!x.includes('{n}'));if(l2.length)l=l2}fx('c',comFill(l[Math.random()*l.length|0],c))}// sin nombre: solo frases que no lo usan
function comShow(t){if(COM==='no')return;const el=$('com');el.textContent='🎙️ '+t;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');
  if(COM==='voz'&&window.speechSynthesis){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[¡!…¿?]/g,''));u.lang='es-ES';
    const vs=speechSynthesis.getVoices().filter(v=>/^es/i.test(v.lang)),lat=vs.find(v=>/es[-_](MX|US|CO|419|AR)/i.test(v.lang));if(lat||vs[0]){u.voice=lat||vs[0];u.lang=(lat||vs[0]).lang}
    u.rate=1.15;u.pitch=1.05;speechSynthesis.speak(u)}catch(e){}}}
// presentación, sets y final
function comStart(){if(tut||!(mode==='cpu'||mode==='host'))return;comRun=[-1,0];setTimeout(()=>{if(st!=='menu')comSay('start',{a:comTeam(0),b:comTeam(1)})},900)}
function comSet(w){comSay('setw',{t:comTeam(w)});comT=performance.now()}
function comWin(w){if(tut)return;comSay('win',{t:comTeam(w)});comT=performance.now()}
// se llama en cada punto (solo quien manda el partido: CPU o anfitrión)
function comPoint(w,inb,met){if(tut)return;if(score[0]+score[1]<=1)maxDef=[0,0];comRun=comRun[0]===w?[w,comRun[1]+1]:[w,1];const now=performance.now();if(now-comT<2500&&!met)return;let k=null;const c={n:comName(lastP),t:comTeam(w),r:rallyN,k:comRun[1],s:score[w]};
  const def=score[1-w]-score[w];maxDef[1-w]=Math.max(maxDef[1-w],-def);maxDef[w]=Math.max(maxDef[w],def);
  if(met&&w===lastTeam)k='meteor';else if(lastKind==='serve'&&w===lastTeam&&inb&&!B.dead)k='ace';else if(lastKind==='block'&&w===lastTeam)k='block';
  else if(rallyN>=10&&Math.random()<.55)k='rally';else if(comRun[1]>=4&&comRun[1]%2===0)k='streak';else if(score[0]===score[1]&&score[0]>=setTarget()-1)k='deuce';else if(lastKind==='spike'&&w===lastTeam&&lastPow>.75&&Math.random()<.5)k='spike';
  else if(score[0]===score[1]&&maxDef[w]>=3&&score[w]>4){k='tie';maxDef=[0,0]}
  else if(B.dead&&Math.random()<.4)k='net';else if(!inb&&Math.random()<.35)k=WXK==='viento'&&Math.abs(WIND)>.6?'wind':'out';
  const tgt=setTarget();for(let t=0;t<2;t++)if(score[t]>=tgt-1&&score[t]>score[1-t]){k=k||(sets[t]===setsNeed()-1?'matchp':'setp');if(!k)k='setp'}
  if(k){comT=now;comSay(k,c)}}
