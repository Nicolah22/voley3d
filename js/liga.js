// ================= LIGA: temporada de 5 fechas contra 5 equipos de la CPU =================
// tú + 5 equipos al azar del grupo de equipos; la fuerza va de menor a mayor
const LSTR=[.35,.5,.58,.68,.82];
const LTEAMS=new Proxy({},{get(_,k){const i=+k;if(isNaN(i))return undefined;if(i===0)return {rival:'Tu equipo',e:'⭐',col:COMP.col,f:0};if(!LIGA.ids||LIGA.ids.length<5){LIGA.ids=pickTeams(5);try{lgSave()}catch(e){}}return teamFor(LIGA.ids[i-1],{f:LSTR[i-1]})}});
const LARN=['pabellon','pabellon','pabellon','pabellon','pabellon'];
const lgDif=f=>f<.45?'facil':f<.7?'normal':'dificil';
let LIGA={season:1,fecha:0,tab:null,sched:null,last:null,done:false,titles:0,active:false,prev:null,cur:null};
try{Object.assign(LIGA,JSON.parse(localStorage.getItem('v3d_liga')||'{}'));LIGA.active=false;LIGA.prev=null}catch(e){}
function lgSave(){try{const{active,prev,cur,...s}=LIGA;localStorage.setItem('v3d_liga',JSON.stringify(s))}catch(e){}}
function lgNew(){const ids=[0,1,2,3,4,5],sched=[];let r=ids.slice(1);
  for(let f=0;f<5;f++){const a=[0,...r],pairs=[];for(let i=0;i<3;i++)pairs.push([a[i],a[5-i]]);sched.push(pairs);r=[r[4],...r.slice(0,4)]} // método del círculo
  const riv=P=>{const x=P.find(q=>q.includes(0));return x[0]===0?x[1]:x[0]};sched.sort((A,B)=>riv(A)-riv(B)); // de menor a mayor dificultad
  LIGA.ids=pickTeams(5);LIGA.tab=ids.map(()=>({pj:0,pg:0,pp:0,pf:0,pc:0,pts:0}));LIGA.sched=sched;LIGA.fecha=0;LIGA.last=null;LIGA.done=false;lgSave()}
if(!LIGA.tab)lgNew();
const lgRival=()=>{const p=LIGA.sched[LIGA.fecha].find(x=>x.includes(0));return p[0]===0?p[1]:p[0]};
// el torneo pinta la camiseta del rival con torRival(): en liga devolvemos el equipo de la fecha
{const tr0=torRival;torRival=function(){if(LIGA.active&&mode==='cpu')return LIGA.cur;return tr0()}}
function lgPlay(){if(LIGA.done)return;const id=lgRival(),R=LTEAMS[id];
  if(!LIGA.prev)LIGA.prev={dif:difficulty,fmt:{...fmt},arena:ARN.sala,game:menuGame};
  LIGA.active=true;LIGA.cur={...R,id};difficulty=lgDif(R.f);fmt={n:1,pts:15};ARN.sala=LARN[LIGA.fecha];menuGame='sala';startCPU();
  $('lb').textContent=R.rival.toUpperCase();looksKey='';say('Fecha '+(LIGA.fecha+1)+' vs '+R.rival+' '+R.e,0)}
function lgExit(){if(LIGA.prev){difficulty=LIGA.prev.dif;fmt=LIGA.prev.fmt;ARN.sala=LIGA.prev.arena;menuGame=LIGA.prev.game;LIGA.prev=null}LIGA.active=false}
function lgRec(a,b,sa,sb){const A=LIGA.tab[a],B=LIGA.tab[b];A.pj++;B.pj++;A.pf+=sa;A.pc+=sb;B.pf+=sb;B.pc+=sa;if(sa>sb){A.pg++;B.pp++;A.pts+=3}else{B.pg++;A.pp++;B.pts+=3}}
const lgOrder=()=>LIGA.tab.map((t,i)=>({...t,i})).sort((x,y)=>y.pts-x.pts||y.pg-x.pg||(y.pf-y.pc)-(x.pf-x.pc)||x.i-y.i);
function lgResult(won){if(!LIGA.active||LIGA.done)return null;const me=score[LT],ot=score[1-LT],id=LIGA.cur.id,res=[];
  lgRec(0,id,me,ot);res.push([0,id,me,ot]);
  LIGA.sched[LIGA.fecha].forEach(([a,b])=>{if(a===0||b===0)return;const fa=LTEAMS[a].f,fb=LTEAMS[b].f,wa=Math.random()<clamp(.5+(fa-fb)*.9,.15,.85),l=Math.round(rnd(6,13));
    const sa=wa?15:l,sb=wa?l:15;lgRec(a,b,sa,sb);res.push([a,b,sa,sb])});
  LIGA.last={f:LIGA.fecha,res,won};LIGA.fecha++;let champ=false;
  if(LIGA.fecha>=5){LIGA.done=true;LIGA.fecha=4;if(lgOrder()[0].i===0){champ=true;LIGA.titles++;PROG.st.lg=(PROG.st.lg||0)+1;PROG.coins+=400;progSave()}}
  LIGA.last.champ=champ;lgSave();return LIGA.last}
function ligaUI(){const o=lgOrder(),L=LIGA,nm=i=>LTEAMS[i].e+' '+(i===0?'TÚ':LTEAMS[i].rival);
  let h=`<h2>Liga · Temporada ${L.season}${L.done?' · terminada':' · Fecha '+(L.fecha+1)+' de 5'}</h2>`+colorPickHTML();
  h+=`<table class="lgt"><tr><th>#</th><th>Equipo</th><th>PJ</th><th>PG</th><th>PP</th><th>Dif</th><th>Pts</th></tr>`+
    o.map((t,k)=>`<tr class="${t.i===0?'me':''}"><td>${k+1}</td><td>${nm(t.i)}</td><td>${t.pj}</td><td>${t.pg}</td><td>${t.pp}</td><td>${t.pf-t.pc>0?'+':''}${t.pf-t.pc}</td><td><b>${t.pts}</b></td></tr>`).join('')+'</table>';
  if(L.last)h+=`<p class="lgr"><b>Resultados fecha ${L.last.f+1}:</b> `+L.last.res.map(([a,b,sa,sb])=>`${nm(a)} ${sa}–${sb} ${nm(b)}`).join(' · ')+'</p>';
  if(!L.done){const R=LTEAMS[lgRival()];h+=`<div class="lgn" style="--rc:${R.col}"><span>${R.e}</span><div><b>Próximo: vs ${R.rival}</b><small>CPU ${({facil:'fácil',normal:'normal',dificil:'difícil'})[lgDif(R.f)]} · 1 set a 15 · ${(ARENAS.sala.find(a=>a[0]===LARN[L.fecha])||['',''])[1]}</small></div></div>`}
  else h+=`<div class="lgn" style="--rc:#ffd23f"><span>${o[0].i===0?'🏅':'🏁'}</span><div><b>${o[0].i===0?'¡CAMPEÓN DE LIGA! +400 🪙':'Campeón: '+nm(o[0].i)}</b><small>Ligas ganadas: ${L.titles}. Empieza otra temporada cuando quieras.</small></div></div>`;
  $('ligp').innerHTML=h;$('lgGo').textContent=L.done?'NUEVA TEMPORADA':'JUGAR FECHA '+(L.fecha+1);
  $('ovT').textContent='Liga';$('ovP').textContent=L.done?(o[0].i===0?'¡Ganaste la liga!':'Temporada terminada'):L.last?(L.last.won?'¡Ganaste la fecha '+(L.last.f+1)+'!':'Perdiste la fecha '+(L.last.f+1)):'5 fechas contra 5 equipos. El primero de la tabla es campeón'}
$('lgGo').addEventListener('click',()=>{if(LIGA.done){LIGA.season++;lgNew();ligaUI();return}lgPlay()});
$('lgNew').addEventListener('click',()=>{if(!LIGA.done&&LIGA.fecha>0&&!$('lgNew').dataset.ok){$('lgNew').dataset.ok=1;$('lgNew').textContent='¿Seguro? Toca otra vez';return}
  delete $('lgNew').dataset.ok;$('lgNew').textContent='Reiniciar temporada';LIGA.season++;lgNew();ligaUI()});

// ================= CARRERA: estadísticas de por vida =================
function careerUI(){const s=PROG.st,v=k=>s[k]||0,pl=v('play'),wn=v('win'),pc=pl?Math.round(wn/pl*100):0;
  const T=(e,n,l)=>`<div class="cst"><i>${e}</i><b>${n}</b><small>${l}</small></div>`;
  const modes=[['sala','3 vs 3'],['grande','Grande'],['cuatro','4 vs 4'],['seis','6 vs 6'],['playa','Playa']];
  $('carp').innerHTML=`<h2>Tu carrera · Nivel ${PROG.lvl}</h2><div class="csg">`+
    T('🏐',pl,'Partidos')+T('🏆',wn,'Victorias')+T('📈',pc+'%','% de victorias')+T('🔥',v('cur'),'Racha actual')+T('⭐',v('best'),'Mejor racha')+T('🥇',v('mvp'),'Veces MVP')+
    T('💥',v('k'),'Puntos de remate')+T('🧱',v('b'),'Bloqueos punto')+T('🎯',v('a'),'Aces')+T('🙌',v('rp'),'Recepciones perfectas')+T('☄️',v('m'),'Meteoros')+T('⚡',v('c'),'Remates cargados')+
    T('🏆',TOR.trophies||0,'Copas de torneo')+T('🏅',LIGA.titles||0,'Ligas ganadas')+T('🪙',PROG.coins,'Monedas')+T('✅',ACH.filter(a=>PROG.ach[a[0]]).length+'/'+ACH.length,'Logros')+
    `</div><h2 style="margin-top:10px">Victorias por modo</h2><div class="csg">`+modes.map(([k,n])=>T('',v('w_'+k),n)).join('')+'</div>'}
$('lgBack').addEventListener('click',()=>{if(mode!=='menu')toMenu();else{lgExit();scr('home')}});
