// ================= SONIDO (todo generado por código, sin archivos) =================
let MUS=true;try{MUS=localStorage.getItem('v3d_mus')!=='0'}catch(e){}
let sEnvS=null,sEnvG=null,sEnvK=null,sRain=null,sRainG=null,sMaster=null,sNoise=null,sAmb=null,sAmbG=null,sMusG=null,sMusT=0,sMusStep=0,sMusOn=false;
function sInit(){if(!ac||sMaster)return!!sMaster;
  sMaster=ac.createGain();sMaster.gain.value=.9;sMaster.connect(ac.destination);
  const n=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;sNoise=n;
  sMusG=ac.createGain();sMusG.gain.value=0;sMusG.connect(sMaster);return true}
const sNow=()=>ac.currentTime;
function sEnv(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function sOsc(type,f0,f1,t,d,v,dest){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+d);sEnv(g,t,.004,v,d);o.connect(g).connect(dest||sMaster);o.start(t);o.stop(t+d+.05);return o}
function sNz(t,d,v,ft,f0,f1,q,dest){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=sNoise;s.loop=true;f.type=ft;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+d);f.Q.value=q||1;
  sEnv(g,t,.003,v,d);s.connect(f).connect(g).connect(dest||sMaster);s.start(t,Math.random());s.stop(t+d+.05);return g}
function sWhistle(t,d){const g=ac.createGain(),f=ac.createBiquadFilter(),lfo=ac.createOscillator(),lg=ac.createGain();f.type='bandpass';f.frequency.value=2900;f.Q.value=3;
  lfo.frequency.value=38;lg.gain.value=180;lfo.connect(lg);[2850,2930].forEach(fr=>{const o=ac.createOscillator();o.type='square';o.frequency.value=fr;lg.connect(o.frequency);o.connect(f);o.start(t);o.stop(t+d+.05)});
  lfo.start(t);lfo.stop(t+d+.05);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+.02);g.gain.setValueAtTime(.16,t+d-.05);g.gain.exponentialRampToValueAtTime(.0001,t+d);f.connect(g).connect(sMaster)}
function sCrowd(t,v,d,down){// gente gritando: ruido filtrado que sube y baja + aplausos
  const g=sNz(t,d,v,'bandpass',down?1100:700,down?420:1300,.8);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.25);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  if(!down)for(let i=0;i<Math.round(d*14);i++)sNz(t+.1+Math.random()*d*.8,.05,v*.5,'highpass',1800+Math.random()*1500,0,.7)}
// carcajada "¡JA JA JA JA!": voz de sierra con formantes de la vocal A, cada sílaba con su "h" de aire y el tono bajando
function sLaugh(t,pm){const out=ac.createGain();out.gain.value=.9;out.connect(sMaster);
  const f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter();f1.type=f2.type='bandpass';f1.frequency.value=820;f1.Q.value=5;f2.frequency.value=1250;f2.Q.value=6;f1.connect(out);f2.connect(out);
  for(let i=0;i<7;i++){const ts=t+i*.155+Math.random()*.02,d=.11,f=(320-i*14)*pm;
    const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*1.12,ts);o.frequency.exponentialRampToValueAtTime(f*.88,ts+d);
    g.gain.setValueAtTime(.0001,ts);g.gain.linearRampToValueAtTime(.55-i*.04,ts+.025);g.gain.exponentialRampToValueAtTime(.0001,ts+d);o.connect(g);g.connect(f1);g.connect(f2);o.start(ts);o.stop(ts+d+.05);
    sNz(ts-.03,.05,.22,'bandpass',1800,0,1.2,out)}}
// coro de público: muchas voces (hombres y mujeres) con su propio vibrato, filtradas como la vocal O o E, más aire de multitud
function sChant(t,d,v){const out=ac.createGain(),F=v==='o'?[[450,5,1],[800,6,.7],[2800,8,.15]]:[[420,5,1],[2000,7,.8],[2700,8,.3]];
  if(v==='o'){out.gain.setValueAtTime(.0001,t);out.gain.linearRampToValueAtTime(.18,t+.5);out.gain.linearRampToValueAtTime(.6,t+d*.92);out.gain.linearRampToValueAtTime(.25,t+d)}
  else{out.gain.setValueAtTime(.0001,t);out.gain.linearRampToValueAtTime(.7,t+.04);out.gain.exponentialRampToValueAtTime(.0001,t+d)}
  const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;out.connect(lp);lp.connect(sMaster);
  const fs=F.map(([f,q,g])=>{const b=ac.createBiquadFilter(),gg=ac.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;gg.gain.value=g*2.2;b.connect(gg);gg.connect(out);return b});
  for(let i=0;i<22;i++){const fem=i%3===0,base=(fem?250:135)*(1+(Math.random()-.5)*.16),o=ac.createOscillator(),vib=ac.createOscillator(),vg=ac.createGain(),g=ac.createGain();
    o.type=i%2?'triangle':'sawtooth';const up=v==='o'?1.18:1;o.frequency.setValueAtTime(base*(v==='e'?1.3:1),t);o.frequency.linearRampToValueAtTime(base*up*(v==='e'?1.25:1),t+d);
    vib.frequency.value=4.5+Math.random()*2;vg.gain.value=base*.018;vib.connect(vg);vg.connect(o.frequency);
    g.gain.value=(i%2?.09:.035)*(.6+Math.random()*.6);o.connect(g);fs.forEach(b=>g.connect(b));
    const st=t+Math.random()*(v==='o'?.25:.03);o.start(st);vib.start(st);o.stop(t+d+.05);vib.stop(t+d+.05)}
  sNz(t,d,v==='o'?.35:.5,'bandpass',F[0][0]+200,F[1][0],1.5,out)}
function snd(k,a){if(!SND||!ac||(typeof CELMUTE!=='undefined'&&CELMUTE)||!sInit())return;const t=sNow()+.005;try{
  if(k==='ooo'){sChant(t,a||3,'o');return}// el público: "ooooooo…" que va subiendo
  if(k==='ole'){sChant(t,.55,'e');sCrowd(t+.12,.35,1.8,false);return}// "¡LE!" de todo el público
  if(k==='tick'){sOsc('square',900,760,t,.025,.035);return}// letra de diálogo
  if(k==='snap'){sNz(t,.035,.9,'highpass',2500,0,1);sOsc('sine',1800,900,t,.03,.25);return}// chasquido de dedos
  if(k==='tstop'){sOsc('sawtooth',90,40,t+.05,.9,.18);sOsc('sine',220,55,t+.05,1.1,.3);sNz(t+.05,.8,.25,'lowpass',1200,150,1);for(let i=0;i<6;i++)sOsc('square',1200,0,t+1.3+i*.5,.02,.08);return}// el tiempo se detiene: golpe grave y tic-tac
  if(k==='jackpot'){[523,659,784,1047,1319].forEach((f,i)=>sOsc('square',f,0,t+i*.08,.14,.12));for(let i=0;i<14;i++)sOsc('triangle',1800+Math.random()*1600,0,t+.42+i*.06,.09,.09);return}// ¡jackpot!: arpegio y monedas tintineando
  if(k==='laugh'){sLaugh(t,a||1);return}
  if(k==='rec'){sOsc('sine',150,70,t,.14,.5);sNz(t,.05,.35,'lowpass',900,300)}// recepción: golpe sordo
  else if(k==='set'){sOsc('sine',520,380,t,.08,.28);sNz(t,.03,.22,'bandpass',2200,0,2)}// colocación: toque suave
  else if(k==='tap'){sOsc('sine',260,160,t,.07,.3);sNz(t,.03,.25,'bandpass',1500,0,1)}
  else if(k==='spk'){const p=a==null?.7:a;sNz(t,.12+p*.08,.35+p*.35,'bandpass',2400,700,.9);sOsc('sine',120,45,t,.22,.4+p*.4);sOsc('square',90,40,t,.05,.08)}// remate: chasquido + golpe
  else if(k==='srv'){const p=a==null?.6:a;sOsc('sine',180,80,t,.12,.45);sNz(t,.07,.25+p*.25,'bandpass',1800,600,1)}
  else if(k==='blk'){sOsc('sine',130,60,t,.12,.5);sOsc('sine',110,55,t+.06,.12,.35);sNz(t,.08,.4,'lowpass',1400,400)}
  else if(k==='net'){sNz(t,.35,.3,'lowpass',600,150,4);sOsc('sawtooth',70,50,t,.25,.08)}
  else if(k==='dash'){sNz(t,.22,.18,'bandpass',400,1800,2)}
  else if(k==='land'){sNz(t,.05,.12,'lowpass',300,0)}
  else if(k==='pow'){sNz(t,.18,.45,'highpass',3000,800,1.5);sOsc('square',1400,90,t,.18,.1);sOsc('sine',90,35,t,.4,.55);for(let i=0;i<5;i++)sNz(t+i*.035,.03,.25,'bandpass',4000+i*500,0,3)}
  else if(k==='boom'){sOsc('sine',60,22,t,.9,.8);sNz(t,.8,.5,'lowpass',1200,120,.8);sNz(t+.05,.5,.25,'bandpass',600,200,1);sCrowd(t+.15,.3,2.4,false)}
  else if(k==='meteor'){sNz(t,.5,.4,'bandpass',300,3200,1.2);sOsc('sine',70,28,t,.6,.6);sOsc('sawtooth',140,40,t,.35,.12);sCrowd(t+.1,.22,1.6,false)}
  else if(k==='whi')sWhistle(t,a||.28);
  else if(k==='pt'){sWhistle(t,.32);const mine=a===LT;sCrowd(t+.25,a==null?.12:.16,1.5,false);
    (mine?[523,659,784]:[392,330]).forEach((f,i)=>sOsc('triangle',f,0,t+.35+i*.09,.18,.12))}
  else if(k==='hl'){sCrowd(t,.26,2.2,false)}// jugada destacada: el público se emociona
  else if(k==='ooh'){sCrowd(t,.14,1.1,true)}
  else if(k==='win'){sWhistle(t,.6);sCrowd(t+.3,.3,3.2,false);[523,659,784,1047,784,1047].forEach((f,i)=>sOsc('triangle',f,0,t+.5+i*.13,i===5?.6:.16,.16))}
  else if(k==='lose'){sWhistle(t,.6);[392,349,330,262].forEach((f,i)=>sOsc('triangle',f,0,t+.6+i*.22,.3,.12))}
  else if(k==='click'){sOsc('sine',880,660,t,.05,.12)}
  else if(k==='squeak'){const v=a||.5;sOsc('sine',1900+Math.random()*500,2700+Math.random()*600,t,.06,.05*v);sOsc('sine',2300,3100,t+.05,.05,.035*v);sNz(t,.07,.04*v,'bandpass',3200,4200,4)}// zapatillas en la madera
  else if(k==='roar'){const v=a||.7;sCrowd(t,.22*v,1.8,false);sCrowd(t+.05,.12*v,2.2,false)}// el público explota
  else if(k==='horn'){[[392,.22],[330,.18]].forEach(([f,d],i)=>sOsc('square',f,0,t+i*.26,d,.025))}// pito lejano de carro
  else if(k==='beat'){const v=a===2?.75:.55;sOsc('sine',58,40,t,.13,v);sOsc('sine',54,38,t+.17,.12,v*.7)}// latido en los puntos de presión
  else if(k==='sel'){sOsc('sine',660,990,t,.08,.12)}
}catch(e){}}
// ---- público de fondo durante el partido y música del menú ----
const MCH=[[262,330,392],[220,262,330],[175,220,262],[196,247,294]],MBASS=[131,110,87,98];
function sTick(){if(!ac||!sInit())return;const t=sNow(),inMatch=mode!=='menu'&&!tut;
  if(SND&&inMatch&&!sAmb){sAmbG=ac.createGain();sAmbG.gain.value=0;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),f2=ac.createBiquadFilter();s.buffer=sNoise;s.loop=true;f.type='lowpass';f.frequency.value=480;f.Q.value=.3;f2.type='highpass';f2.frequency.value=110;s.connect(f).connect(f2).connect(sAmbG).connect(sMaster);s.start();sAmb=s}
  // murmullo del público: solo donde hay gradas, suave y ondulado (antes era un siseo fijo que sonaba a estática)
  if(sAmbG&&sAmb)sAmbG.gain.setTargetAtTime(!crowdOn?0:PRESS&&st==='serve'?.003:.016*(.7+.2*Math.sin(t*.8)+.1*Math.sin(t*2.3+1)),t,.35);
  else if(sAmb&&(!SND||!inMatch)){const s=sAmb;sAmbG.gain.linearRampToValueAtTime(0,t+.4);setTimeout(()=>{try{s.stop()}catch(e){}},500);sAmb=null}
  // ambiente de cada escenario: olas en la playa, tráfico en el barrio
  {const amb=SND&&inMatch?(GAME==='playa'?'mar':ARN[arenaKey(GAME)]==='noche'?'calle':null):null;
   if(amb!==sEnvK){if(sEnvS){const s0=sEnvS,g0=sEnvG;g0.gain.setTargetAtTime(0,t,.2);setTimeout(()=>{try{s0.stop()}catch(e){}},900);sEnvS=null}
     sEnvK=amb;if(amb){sEnvG=ac.createGain();sEnvG.gain.value=0;const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=sNoise;s.loop=true;f.type='lowpass';f.frequency.value=amb==='mar'?420:140;f.Q.value=.5;s.connect(f).connect(sEnvG).connect(sMaster);s.start();sEnvS=s}}
   if(sEnvS){if(sEnvK==='mar'){const w=.5+.5*Math.sin(t*2*Math.PI/6.5),w2=.5+.5*Math.sin(t*2*Math.PI/2.3+1);sEnvG.gain.setTargetAtTime(.015+.06*w*w+.01*w2,t,.15)}
     else{const w=Math.max(0,Math.sin(t*.45))**6+Math.max(0,Math.sin(t*.29+2))**6;sEnvG.gain.setTargetAtTime(.008+.045*w,t,.4);if(Math.random()<.0012)snd('horn')}}}
  const rainOn=SND&&inMatch&&(WXK==='lluvia'||WXK==='viento');
  if(rainOn&&!sRain){sRainG=ac.createGain();sRainG.gain.value=0;sRainG.gain.linearRampToValueAtTime(WXK==='lluvia'?.06:.04,t+1.2);const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=sNoise;s.loop=true;f.type=WXK==='lluvia'?'highpass':'lowpass';f.frequency.value=WXK==='lluvia'?2500:500;s.connect(f).connect(sRainG).connect(sMaster);s.start();sRain=s}
  else if(sRain&&!rainOn){const s=sRain;sRainG.gain.linearRampToValueAtTime(0,t+.4);setTimeout(()=>{try{s.stop()}catch(e){}},500);sRain=null}
  const musOn=SND&&MUS&&mode==='menu';
  if(musOn!==sMusOn){sMusOn=musOn;sMusG.gain.cancelScheduledValues(t);sMusG.gain.setValueAtTime(sMusG.gain.value,t);sMusG.gain.linearRampToValueAtTime(musOn?.5:0,t+.6);if(musOn&&sMusT<t)sMusT=t+.1}
  if(!sMusOn)return;const sp=60/116/2;// corcheas a 116 bpm
  while(sMusT<t+.25){const st=sMusStep%32,bar=(sMusStep>>3)%4,ch=MCH[bar];
    if(st%8===0||st%8===3||st%8===6)sOsc('triangle',MBASS[bar],0,sMusT,.22,.22,sMusG);
    sOsc('triangle',ch[st%3]*(st%4===3?2:1),0,sMusT,.12,.07,sMusG);
    if(st%2===1)sNz(sMusT,.03,.04,'highpass',7000,0,1,sMusG);
    if(st%8===4)sNz(sMusT,.08,.09,'bandpass',1800,0,1.2,sMusG);
    if(st%16===0)[ch[0]*2,ch[1]*2].forEach(f=>sOsc('sine',f,0,sMusT,.5,.035,sMusG));
    sMusT+=sp;sMusStep++}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.classList.contains('btn'))snd(b.closest('.czGrid,.czCol,.czTabs')?'sel':'click')},true);
