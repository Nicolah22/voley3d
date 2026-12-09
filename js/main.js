// arranque: escena de fondo en el menú
setForm(0,'Y');setForm(1,'Y');ALL.forEach(p=>{p.pos.copy(p.base);p.tgt=p.base.clone()});B.p.set(0,1.2,0);ball.position.copy(B.p);
if(Q.get('debug'))window.__g={B,HU,T,roles,get mode(){return mode},get LT(){return LT},get MYHID(){return MYHID},get st(){return st},get tut(){return tut},get touches(){return touches}};
scr(Q.get('sala')?'online':'home');try{if(QUAL!=='auto')applyQ()}catch(e){}
requestAnimationFrame(loop);
