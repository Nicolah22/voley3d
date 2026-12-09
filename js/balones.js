// ================= BALONES PERSONALIZADOS =================
// Cada jugador elige su balón; en el partido se usa el del que saca.
const BALLS=[['Clásico'],['Playa'],['Fuego'],['Dorado'],['Arcoíris'],['Galaxia'],['Sandía'],['Hielo'],['Neón']];
const ballCv=k=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),W=256,H=128;
  if(k===0)['#ffd23f','#fff','#2f6fd6','#fff','#ffd23f','#fff','#2f6fd6','#fff'].forEach((cl,i)=>{x.fillStyle=cl;x.fillRect(0,i*16,W,16)});
  else if(k===1){['#e0413a','#ffd23f','#3fbf7f','#3a6df0','#ff7ab6','#ffffff'].forEach((cl,i)=>{x.fillStyle=cl;x.fillRect(i*W/6,0,W/6+1,H)});x.fillStyle='#fff';x.fillRect(0,0,W,10);x.fillRect(0,H-10,W,10)}
  else if(k===2){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffe14d');g.addColorStop(.5,'#ff7a1a');g.addColorStop(1,'#c81e1e');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='rgba(255,240,150,.7)';for(let i=0;i<10;i++){const cx=i*26+8;x.beginPath();x.moveTo(cx,H*.75);x.quadraticCurveTo(cx+14,H*.3,cx+6,H*.1);x.quadraticCurveTo(cx+24,H*.4,cx+20,H*.75);x.fill()}}
  else if(k===3){const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fff3b0');g.addColorStop(.4,'#ffc83d');g.addColorStop(.7,'#d69a12');g.addColorStop(1,'#ffe48a');x.fillStyle=g;x.fillRect(0,0,W,H);x.strokeStyle='rgba(140,90,0,.5)';x.lineWidth=3;for(let i=1;i<4;i++){x.beginPath();x.moveTo(0,i*32);x.lineTo(W,i*32);x.stroke()}}
  else if(k===4)['#e0413a','#ff9a3c','#ffd23f','#3fbf7f','#3a6df0','#8b5cf6','#ff7ab6','#e0413a'].forEach((cl,i)=>{x.fillStyle=cl;x.fillRect(0,i*16,W,16)});
  else if(k===5){const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#1a1040');g.addColorStop(.5,'#4b2a8a');g.addColorStop(1,'#14204a');x.fillStyle=g;x.fillRect(0,0,W,H);for(let i=0;i<70;i++){x.fillStyle=Math.random()<.2?'#ff9ef0':'#fff';x.fillRect(Math.random()*W,Math.random()*H,2,2)}}
  else if(k===6){x.fillStyle='#2f9e44';x.fillRect(0,0,W,H);x.fillStyle='#1e6e2e';for(let i=0;i<W;i+=22){x.fillRect(i,0,9,H)}x.fillStyle='#9fe07a';x.fillRect(0,0,W,8);x.fillRect(0,H-8,W,8)}
  else if(k===7){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#bfe9ff');g.addColorStop(1,'#6ec6ff');x.fillStyle=g;x.fillRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2;for(let i=0;i<14;i++){x.beginPath();const a=Math.random()*W,b=Math.random()*H;x.moveTo(a,b);x.lineTo(a+rnd(-20,20),b+rnd(-20,20));x.stroke()}}
  else if(k===8){x.fillStyle='#14142a';x.fillRect(0,0,W,H);['#39ff88','#ff3ccf','#3cf0ff','#fff53c'].forEach((cl,i)=>{x.fillStyle=cl;x.fillRect(0,12+i*30,W,7)})}
  return c};
const BTEX=BALLS.map((_,i)=>null);const ballTex=k=>BTEX[k]||(BTEX[k]=new THREE.CanvasTexture(ballCv(k)));
let ballK=-1;
function setBall(k){k=clamp(k|0,0,BALLS.length-1);if(k===ballK)return;ballK=k;ball.material.map=ballTex(k);ball.material.emissive=ball.material.emissive||new THREE.Color();ball.material.emissive.set(k===2?0x551800:k===8?0x111133:k===3?0x221500:0);ball.material.needsUpdate=true}
// miniatura para las tarjetas: una pelota dibujada en 2D con su textura
function ballThumb(k){const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),src=ballCv(k);
  x.save();x.beginPath();x.arc(80,80,62,0,7);x.clip();x.drawImage(src,-40,10,240,140);const g=x.createRadialGradient(60,55,10,80,80,70);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.6,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=g;x.fillRect(0,0,160,160);x.restore();
  x.lineWidth=5;x.strokeStyle='#241a30';x.beginPath();x.arc(80,80,62,0,7);x.stroke();return c.toDataURL()}
const BTH=[];const ballThumbC=k=>BTH[k]||(BTH[k]=ballThumb(k));
setBall(0);
