const $=id=>document.getElementById(id);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), r2=v=>Math.round(v*100)/100;
const NET=2.3,R=0.21,GR=-18,JV=6.6;
const Q=new URLSearchParams(location.search);
