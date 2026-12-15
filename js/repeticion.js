// ================= REPETICIÓN =================
function cap(){return {P:ALL.map(p=>{const g=p.g;return [r2(g.position.x),r2(g.position.y),r2(g.position.z),r2(g.rotation.y),r2(p.b.rotation.x),r2(p.hl.position.x),r2(p.hl.position.y),r2(p.hl.position.z),r2(p.hr.position.x),r2(p.hr.position.y),r2(p.hr.position.z),r2(p.lA[0]),r2(p.lA[1]),r2(p.lK[0]),r2(p.lK[1]),+(g.position.y>.05),r2(p.b.position.z),r2(p.b.position.y)]}),
  b:[r2(ball.position.x),r2(ball.position.y),r2(ball.position.z)]}}
function applyCap(c,k,skip,noBall){c.P.forEach((a,i)=>{const p=ALL[i],g=p.g;
  if(i!==skip){g.position.x+=(a[0]-g.position.x)*k;g.position.z+=(a[2]-g.position.z)*k;g.rotation.y=lerpAng(g.rotation.y,a[3],k)}g.position.y+=(a[1]-g.position.y)*k;p.b.rotation.x+=(a[4]-p.b.rotation.x)*k;
  p.hl.position.x+=(a[5]-p.hl.position.x)*k;p.hl.position.y+=(a[6]-p.hl.position.y)*k;p.hl.position.z+=(a[7]-p.hl.position.z)*k;
  p.hr.position.x+=(a[8]-p.hr.position.x)*k;p.hr.position.y+=(a[9]-p.hr.position.y)*k;p.hr.position.z+=(a[10]-p.hr.position.z)*k;if(a.length>14)legsTo(p,a[11],a[12],a[13],a[14],!!a[15],k);if(a.length>16){p.b.position.z+=(a[16]-p.b.position.z)*k;if(a[17]>.05||a[16]<-.05)p.b.position.y+=(a[17]-p.b.position.y)*k}});
  if(noBall)return;const kb=Math.min(1,k*1.5);ball.position.x+=(c.b[0]-ball.position.x)*kb;ball.position.y+=(c.b[1]-ball.position.y)*kb;ball.position.z+=(c.b[2]-ball.position.z)*kb}
let REC=[],rep=null,recSkip=false;
// ---- mejor punto del set: se guarda el punto más vistoso y se repite al terminar el set ----
let bestRep=null,ptInfo=null,ptN=0,lastRepN=-1,setRepDone=false;
// el clip se arma alrededor del momento clave (2.2 s antes y 1.4 s después), no de los últimos segundos
function clipAt(key){const tEnd=REC.length?REC[REC.length-1].t:0;key=key||tEnd-1;return REC.filter(f=>f.t>=key-2.2&&f.t<=Math.min(tEnd,key+1.4))}
function bestCheck(){const P=ptInfo;ptInfo=null;if(!P||tut||P.sc<2.5)return;if(bestRep&&bestRep.sc>=P.sc)return;
  const fr=clipAt(P.key);if(fr.length<20)return;bestRep={fr,sc:P.sc,name:P.name,n:P.n,key:P.key}}
function startBest(){const B0=bestRep;bestRep=null;if(!B0||B0.n===lastRepN)return false;
  lastBestNm=B0.name;rep={fr:B0.fr,t:B0.fr[0].t,t1:B0.fr[B0.fr.length-1].t,i:0,name:B0.name,key:B0.key,best:1};st='replay';$('repl').textContent='⭐ MEJOR PUNTO · '+B0.name.toUpperCase();fx('s','hl');return true}
function startReplay(){lastRepN=ptN;$('repl').textContent='REPETICIÓN';const key=lastTouchT,fr=clipAt(key);if(fr.length<20){afterPoint();return}
  rep={fr,t:fr[0].t,t1:fr[fr.length-1].t,i:0,name:hlType,key};st='replay';hlType=null}
// cámara lenta: normal hasta acercarse al momento clave, muy lenta justo en el golpe, y vuelve
function repSpeed(){if(!rep||rep.key==null)return .5;const d=Math.abs(rep.t-rep.key);if(!rep.best)return d<.3?.3:.7;// repetición normal: corta, con un toque lento en el golpe
  return d<.45?.2:d<1?.2+(d-.45)/.55*.5:.8}
// la repetición mezcla dos fotos seguidas: el movimiento se ve continuo (sobre todo en cámara lenta) y el balón llega a la mano
function lerpCap(A,Bc,f){const P=A.P.map((a,j)=>{const b=Bc.P[j];if(!b)return a;const o=a.map((v,k)=>k===15?b[k]:v+(b[k]-v)*f);let da=b[3]-a[3];da=Math.atan2(Math.sin(da),Math.cos(da));o[3]=a[3]+da*f;return Math.hypot(b[0]-a[0],b[2]-a[2])>2.5?b:o});
  return {P,b:A.b.map((v,k)=>v+(Bc.b[k]-v)*f)}}
function updReplay(dt){rep.t+=dt*repSpeed();while(rep.i<rep.fr.length-1&&rep.fr[rep.i+1].t<=rep.t)rep.i++;
  const A=rep.fr[rep.i],Bf=rep.fr[rep.i+1];applyCap(Bf?lerpCap(A.c,Bf.c,clamp((rep.t-A.t)/Math.max(1e-4,Bf.t-A.t),0,1)):A.c,1);if(rep.t>=rep.t1)endReplay()}
function endReplay(){if(!rep)return;rep=null;st='point';pause=.01;nextAfter=true}
let nextAfter=false;
function skipReplay(){if(st==='replay')endReplay()}
