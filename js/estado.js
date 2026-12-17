// ================= ESTADO =================
const NAMES=[['Andrés','Bruno','Camilo','Daniel','Iván','Julián'],['Diego','Esteban','Felipe','Gabriel','Hugo','Kevin']];
const STAT=Array.from({length:12},()=>({k:0,b:0,a:0,rp:0,e:0,m:0,c:0}));let blockP=null;
let fmt={n:3,pts:15},sets=[0,0],setNo=1,firstSrv=0;
const setTarget=()=>fmt.n===3&&setNo===3?15:fmt.pts,setsNeed=()=>fmt.n===3?2:1;
let lastSet='alta',mode='menu',LT=0,st='menu',score=[0,0],poss=0,touches=0,lastTeam=0,lastKind='',lastP=null,lastPow=.7,lastServe='suave',gt=0,pause=0,serveTeam=0,server=null,cool=0,nextW=0,hlType=null,blockWatch=null;
let shake=0,camX=0,camS=0,flashT=0,wfT=0;
const roles={resp:null,hitter:null,pt:null,spot:null};
const HU=[];let MYHID=0,lobby=null;
const MYCID=(()=>{try{let c=localStorage.getItem('v3d_cid');if(!c){c=Math.random().toString(36).slice(2,10);localStorage.setItem('v3d_cid',c)}return c}catch(e){return Math.random().toString(36).slice(2,10)}})();
const isH=p=>!!(p&&p.hum);
const teamHas=t=>HU.some(h=>h.active&&h.team===t);
const humansOf=t=>HU.filter(h=>h.active&&h.team===t);
const LH=()=>HU.find(h=>h.local)||null;
const isCap=h=>humansOf(h.team)[0]===h;
function bindHumans(){ALL.forEach(p=>p.hum=null);const used=[{},{}];
  HU.forEach(h=>{if(!h.active){h.p=null;return}const n=T[h.team].length;let s=Math.min(h.slot,n-1);if(used[h.team][s]){for(let k=0;k<n;k++)if(!used[h.team][k]){s=k;break}}h.slot=s;used[h.team][s]=1;h.p=T[h.team][s];h.p.hum=h})}
function mkH(team,local,id){return {id:id||0,active:true,cid:'',cus:null,team,local,slot:1,form:'Y',p:null,inp:{x:0,z:0},aim:{x:0,y:0},aimUsed:false,charging:false,chargeT:0,savedPow:0,savedT:0,hitBuf:0,hitPow:.5,attackPow:0,jumpBuf:0,dashBuf:0,mine:false,recvT:-9,serveKind:'fuerte',meterT:0,meterV:.5,sAim:V()}}
const chg=h=>Math.min(1,h.chargeT/.7);
const B={from:V(),to:V(),h:0,T:1,t:0,on:false,dead:false,land:null,landS:1,p:V(),prev:V(),wob:0,wf:0};let lastSfx=null;

function posAt(s,o){o.lerpVectors(B.from,B.to,s);o.y=B.from.y+(B.to.y-B.from.y)*s+4*B.h*s*(1-s);if(B.wob&&s<1)o.x+=B.wob*Math.sin(Math.PI*B.wf*s)*Math.sin(Math.PI*s);if(B.brk)o.x-=B.brk*(1-brkS(s));if(B.wx)o.x+=B.wx*s*s;return o}
// quiebre tardío del flotado: va hacia un lado y al final se cae hacia el otro
const brkS=s=>{const u=clamp((s-.5)/.5,0,1);return u*u*(3-2*u)};
function launch(f,t,peak,dur){
  B.from.copy(f);B.to.copy(t);B.h=Math.max(.05,peak-Math.max(f.y,t.y));B.T=dur*DK;B.t=0;B.on=true;B.wob=0;B.wf=0;B.brk=0;B.special=false;B.strong=false;B.lt=gt;B.p.copy(f);B.prev.copy(f);B.wx=windShift(B.T);
  const v=V();B.land=null;B.landS=1;for(let s=.3;s<4;s+=.004){posAt(s,v);if(v.y<=R){B.land={x:v.x,z:v.z};B.landS=s;break}}
}
function clearPeak(f,t,cap=Math.abs(f.z)>2.5?1.8:.55){const s0=f.z/(f.z-t.z);if(!(s0>0&&s0<1))return Math.max(f.y,t.y)+.15;
  const yl=f.y+(t.y-f.y)*s0,h=clamp((NET+R+.12-yl)/(4*s0*(1-s0)),.12,cap);return Math.max(f.y,t.y)+h}
const hd=p=>Math.hypot(p.pos.x-B.p.x,p.pos.z-B.p.z);
const hand=p=>V(p.pos.x,p.y+2.0,p.pos.z+(p.team?.25:-.25));
const nearest=(arr,v)=>arr.reduce((a,p)=>Math.hypot(p.pos.x-v.x,p.pos.z-v.z)<Math.hypot(a.pos.x-v.x,a.pos.z-v.z)?p:a);
const reach=p=>(p.dashT>0||p.recT>.2?1.45*(typeof clsIs==='function'&&clsIs(p,'lib')?1.25:1):1.05)/CS;
