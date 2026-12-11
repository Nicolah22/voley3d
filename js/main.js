// arranque: escena de fondo en el menú
// todo lo del juego pasa al grupo W (se escala en canchas grandes); el estadio y los escenarios quedan fijos
{const keep=new Set([...ARENA,...BEACH,...Object.values(PROPS).flat(),floorM,W,sun.target,RAIN,GUST]);scene.children.slice().forEach(o=>{if(!o.isLight&&!keep.has(o))W.add(o)});
 const add0=scene.add.bind(scene),rm0=scene.remove.bind(scene);scene.add=(...o)=>{W.add(...o);return scene};scene.remove=(...o)=>{o.forEach(x=>{if(x&&x.parent)(x.parent===scene?rm0(x):x.parent.remove(x))});return scene}}
setForm(0,'Y');setForm(1,'Y');ALL.forEach(p=>{p.pos.copy(p.base);p.tgt=p.base.clone()});B.p.set(0,1.2,0);ball.position.copy(B.p);
if(Q.get('debug'))window.__g={B,HU,T,roles,get mode(){return mode},get LT(){return LT},get MYHID(){return MYHID},get st(){return st},get tut(){return tut},get touches(){return touches}};
scr(Q.get('sala')?'online':'home');try{if(QUAL!=='auto')applyQ()}catch(e){}
requestAnimationFrame(loop);

// sin internet: guarda el juego para poder jugar contra la CPU (no aplica al abrirlo como archivo local)
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});
