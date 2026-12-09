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
const CF={ace:['¡ACE! Nadie la tocó','¡Saque imparable!','¡Qué saque, señoras y señores!'],block:['¡Muro en la red!','¡Bloqueo monstruoso!','¡Por ahí no pasa nada!'],
  meteor:['¡METEORO! Eso fue de otro planeta','¡Imposible de recibir!'],spike:['¡Qué cañonazo!','¡Remate demoledor!','¡La clavó!'],rally:['¡Qué rally tan largo!','¡Puntazo después de un peloteo increíble!'],
  setp:['¡Punto de set!'],matchp:['¡Punto de partido! Todo se define aquí'],tie:['¡Empatados! Esto se pone bueno','¡Remontada completa!'],out:['Se le fue larga…','Afuera por poquito'],net:['A la red…','Se quedó en la malla'],
  slip:['¡Resbaló con la lluvia!'],wind:['¡El viento se la llevó!']};
let comT=0,rallyN=0,maxDef=[0,0];
function comSay(k){const l=CF[k];if(!l)return;fx('c',l[Math.random()*l.length|0])}
function comShow(t){if(COM==='no')return;const el=$('com');el.textContent='🎙️ '+t;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');
  if(COM==='voz'&&window.speechSynthesis){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/[¡!…]/g,''));u.lang='es-ES';u.rate=1.12;u.pitch=1.05;speechSynthesis.speak(u)}catch(e){}}}
// se llama en cada punto (solo quien manda el partido: CPU o anfitrión)
function comPoint(w,inb,met){if(tut)return;if(score[0]+score[1]<=1)maxDef=[0,0];const now=performance.now();if(now-comT<2500&&!met)return;let k=null;
  const def=score[1-w]-score[w];maxDef[1-w]=Math.max(maxDef[1-w],-def);maxDef[w]=Math.max(maxDef[w],def);
  if(met&&w===lastTeam)k='meteor';else if(lastKind==='serve'&&w===lastTeam&&inb&&!B.dead)k='ace';else if(lastKind==='block'&&w===lastTeam)k='block';
  else if(rallyN>=7)k='rally';else if(lastKind==='spike'&&w===lastTeam&&lastPow>.75&&Math.random()<.5)k='spike';
  else if(score[0]===score[1]&&maxDef[w]>=3&&score[w]>4){k='tie';maxDef=[0,0]}
  else if(B.dead&&Math.random()<.4)k='net';else if(!inb&&Math.random()<.35)k=WXK==='viento'&&Math.abs(WIND)>.6?'wind':'out';
  const tgt=setTarget();for(let t=0;t<2;t++)if(score[t]>=tgt-1&&score[t]>score[1-t]){k=k||(sets[t]===setsNeed()-1?'matchp':'setp');if(!k)k='setp'}
  if(k){comT=now;comSay(k)}}
