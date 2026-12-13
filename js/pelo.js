// ================= PEINADOS =================
// Cada peinado = casco de pelo con entrada natural + mechones curvos y afilados (en vez de bolitas).
// Las geometrías se arman una sola vez por peinado y las comparten todos los jugadores.
const PEL=(()=>{
const PI=Math.PI,HCy=1.18,HR=[.525,.475,.485],HCv=new THREE.Vector3(0,HCy,0);
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
// punto sobre la cabeza: az 0 = frente, ±PI = nuca; el = altura (0 = ecuador, PI/2 = coronilla); r = 1 superficie
const hp=(az,el,r=1)=>v(Math.sin(az)*Math.cos(el)*HR[0]*r,HCy+Math.sin(el)*HR[1]*r,Math.cos(az)*Math.cos(el)*HR[2]*r);
const lerp=(a,b,t)=>a+(b-a)*t;
// casco: f/b/s = altura del borde (frente, nuca, lados), r = grosor, vol = volumen arriba, teeth = picos en la entrada
function capGeo(o,inf){const f=o.f??.42,b=o.b??-.32,s=o.s??.02,r=(o.r??1.075)+(inf||0),vol=o.vol??.03,th=o.teeth??0,NA=48,NT=12,pos=[],idx=[];
  for(let i=0;i<=NA;i++){const az=i/NA*PI*2-PI,c=Math.cos(az),wf=Math.max(0,c),wb=Math.max(0,-c),ws=1-Math.abs(c);
    let em=f*wf+b*wb+s*ws;if(th&&wf>.3&&i%2)em+=.07*th*wf;
    for(let j=0;j<=NT;j++){const t=j/NT,el=em+(PI/2-em)*Math.pow(t,.85),rr=r*(1+vol*Math.sin(t*PI)*(.6+.4*t)),p=hp(az,el,rr);pos.push(p.x,p.y,p.z)}}
  for(let i=0;i<NA;i++)for(let j=0;j<NT;j++){const a=i*(NT+1)+j,bb=(i+1)*(NT+1)+j;idx.push(a,bb,a+1,a+1,bb,bb+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
// mechón: curva suave con sección ovalada que se afila hacia la punta
const _T=v(0,0,0),_R=v(0,0,0),_S=v(0,0,0),_U=v(0,0,0),_P=v(0,0,0),_X=v(1,0,0),_Z=v(0,0,1);
function strandGeo(pts,w,fl,tp,inf,side){const c=new THREE.CatmullRomCurve3(pts),N=14,M=8,pos=[],idx=[];inf=inf||0;
  for(let i=0;i<=N;i++){const t=i/N;c.getPointAt(t,_P);c.getTangentAt(t,_T);
    if(side==='x')_S.crossVectors(_T,_X);else{_R.copy(_P).sub(HCv).normalize();_S.crossVectors(_T,_R)}
    if(_S.lengthSq()<1e-4)_S.crossVectors(_T,Math.abs(_T.x)<.9?_X:_Z);_S.normalize();_U.crossVectors(_S,_T).normalize();
    const k=Math.pow(Math.max(.03,1-t*tp),.7),rw=w*k+inf,rt=w*fl*k+inf;
    for(let j=0;j<M;j++){const a=j/M*PI*2,cx=Math.cos(a)*rw,cy=Math.sin(a)*rt;pos.push(_P.x+_S.x*cx+_U.x*cy,_P.y+_S.y*cx+_U.y*cy,_P.z+_S.z*cx+_U.z*cy)}}
  // punta cerrada
  const e=pos.length/3;c.getPointAt(1,_P);c.getTangentAt(1,_T);pos.push(_P.x+_T.x*w*.15,_P.y+_T.y*w*.15,_P.z+_T.z*w*.15);
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;idx.push(a,a+M,b,b,a+M,b+M)}
  for(let j=0;j<M;j++)idx.push(N*M+j,e,N*M+(j+1)%M);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
// cresta continua del mohicano: una aleta sólida de la frente a la nuca, más alta en el medio
function crestGeo(inf){const N=40,pos=[],idx=[],sec=[];
  for(let i=0;i<=N;i++){const t=i/N,th=.38+t*2.45,h=.1+.24*Math.pow(Math.sin(t*PI*.92+.1),.8),w=.085*(1-.35*Math.abs(t-.45))+inf,r0=.9,
    ry=HR[1],rz=HR[2],dy=Math.sin(th),dz=Math.cos(th),y0=HCy+dy*ry*r0,z0=dz*rz*r0,lean=-.1*h;
    const yi=y0-inf,zi=z0,yo=HCy+dy*(ry*r0+h+inf)+0,zo=dz*(rz*r0+h+inf)+lean;
    pos.push(-w,yi,zi, w,yi,zi, w*.55,yo,zo, -w*.55,yo,zo)}
  for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;idx.push(a,a+4,b,b,a+4,b+4)}
  const e0=0,e1=N*4;idx.push(e0,e0+1,e0+2,e0,e0+2,e0+3,e1,e1+2,e1+1,e1,e1+3,e1+2);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
const SG=new THREE.SphereGeometry(1,14,10);
function build(i){const P=[];
  const cap=o=>P.push({g:capGeo(o),o:capGeo(o,.032)});
  const str=(pts,w,fl=.5,tp=1,m,side)=>P.push({g:strandGeo(pts,w,fl,tp,0,side),o:strandGeo(pts,w,fl,tp,.016,side),m});
  const ball=(p,r,sc,m)=>P.push({ball:1,p,r,sc:sc||[1,1,1],m});
  // piezas que se repiten
  const bangs=(list,w=.1,lo=.34)=>list.forEach(([a0,a1,l])=>str([hp(a0*.6,1.12,.97),hp(lerp(a0,a1,.45),.78,1.13),hp(a1,lo+(l||0),1.08)],w,.42,.95));
  const sweep=(n,from,to,w=.11)=>{const L=[];for(let k=0;k<n;k++){const t=k/(n-1),a=lerp(from[0],from[1],t);L.push([a,a+to,(k%2)*.04])}bangs(L,w)};
  const sides=(len=.0,w=.085)=>[-1,1].forEach(k=>str([hp(k*1.2,.5,1),hp(k*1.33,.18,1.08),hp(k*1.42,-.12-len,1.04)],w,.45,.95));
  const spike=(az,el,len,w,up=.35,fl=.55)=>{const r=hp(az,el,.93),d=hp(az,el,1).sub(HCv).normalize().lerp(v(0,1,0),up).normalize();
    const m=r.clone().addScaledVector(d,len*.55).add(v(0,len*.08,0)),t=r.clone().addScaledVector(d,len).add(v(0,len*.12,0));str([r,m,t],w,fl,1)};
  const hang=(az,top,yB,out=1.12,w=.12,wave=0,fl=.45)=>{const R=v(Math.sin(az)*HR[0]*out,0,Math.cos(az)*HR[2]*out),p0=hp(az,top,.98),p1=hp(az,top-.32,1.12);
    const pts=[p0,p1];const y1=Math.min(p1.y-.08,1.05);for(let s=1;s<=3;s++){const y=lerp(y1,yB,s/3),wv=wave*(s%2?1:-1);pts.push(v(R.x*(1+wv)+Math.cos(az)*wv*.3,y,R.z*(1+wv)-Math.sin(az)*wv*.3))}
    str(pts,w,fl,.9)};
  const sheet=(a0,a1,n,top,yB,out,w,wave)=>{for(let k=0;k<n;k++){const a=lerp(a0,a1,k/(n-1));hang(a,top,yB+(k%2)*.04,out,w,wave)}};
  const braid=(x,y,z,n,dx,dz,r=.075,m)=>{for(let j=0;j<n;j++)ball(v(x+(j%2?r*.35:-r*.35)+dx*j,y-j*r*1.45,z+dz*j),r*(1-j*.03),[1,1.25,.95]);ball(v(x+dx*n,y-n*r*1.45+.02,z+dz*n),r*.62,[1,1,1],'a');
    str([v(x+dx*n,y-n*r*1.45,z+dz*n),v(x+dx*n,y-n*r*1.45-.1,z+dz*n),v(x+dx*n,y-n*r*1.45-.2,z+dz*n+.02)],r*.9,.8,1)};
  const tail=(pts,w=.14,n=3)=>{for(let k=0;k<n;k++){const o=(k-(n-1)/2)*w*.55;str(pts.map((p,j)=>j?p.clone().add(v(o,-Math.abs(o)*.6,o*.3)):p),w*(k===(n-1)/2?1:.8),.7,1)}};
  switch(i){
  case 0:cap({teeth:.6});sweep(5,[-.62,.42],.18);sides();
    [-2.6,-2.9,PI,2.9,2.6].forEach(a=>hang(a,.05,1.0,1.06,.09));break;
  case 1:cap({f:.47,b:-.25,teeth:1});
    [[0,1.25,.4],[.75,1.05,.38],[-.75,1.05,.38],[1.6,.85,.34],[-1.6,.85,.34],[2.35,.8,.36],[-2.35,.8,.36],[PI,.78,.36],[1.2,.45,.26],[-1.2,.45,.26],[2.1,.3,.28],[-2.1,.3,.28],[PI,.25,.28]].forEach(([a,e,l])=>spike(a,e,l,.11,.3));
    [-.35,0,.35].forEach(a=>str([hp(a*.5,1.0,.97),hp(a,.75,1.15),hp(a*1.15,.42,1.12)],.1,.45,1));break;
  case 2:cap({f:.44,b:-.3});sweep(4,[-.55,.25],.35);sides(.05);
    {const t=hp(PI,.25,1.04);ball(t,.07,[1,1,.8],'a');tail([t,t.clone().add(v(0,-.08,-.16)),t.clone().add(v(.02,-.36,-.2)),t.clone().add(v(-.02,-.62,-.12))],.13)}break;
  case 3:cap({f:.42,b:-.32,r:1.08});
    for(let e=0;e<=1.45;e+=.3){const n=Math.max(1,Math.round(13*Math.cos(e)));for(let k=0;k<n;k++){const a=-PI+(k+.5+(e*3%1))/n*PI*2;if(Math.abs(a)<1.0&&e<.6)continue;ball(hp(a,e,1.15),.165-e*.02,[1,.95,1])}}
    [-.6,-.3,0,.3,.6].forEach(a=>ball(hp(a,.62,1.14),.115));ball(v(0,1.76,-.05),.18);break;
  case 4:cap({f:.42,b:-.38,r:1.08});[-1,1].forEach(k=>str([hp(k*.08,1.12,.97),hp(k*.62,.62,1.13),hp(k*1.1,.15,1.1),v(k*.62,.86,-.03)],.13,.42,.95));
    sheet(1.25,PI,6,.48,.66,1.12,.13,.02);sheet(-1.25,-PI+.2,5,.48,.66,1.12,.13,.02);break;
  case 5:cap({teeth:.4});sweep(5,[-.58,.42],.16);
    [-1,1].forEach(k=>{const t=hp(k*1.72,.5,1.06);ball(t,.065,[1,1,1],'a');tail([t,t.clone().add(v(k*.13,-.1,-.05)),t.clone().add(v(k*.19,-.38,-.06)),t.clone().add(v(k*.12,-.62,0))],.12,2)});break;
  case 6:cap({f:.5,b:-.3,vol:.01});[-.3,-.1,.1,.3].forEach(x=>str([v(x,1.42,.37),v(x*1.1,1.68,.12),v(x*.5,1.74,-.12)],.05,.4,.4));
    ball(v(0,1.75,-.2),.2,[1,.9,1]);P.push({tor:1,p:v(0,1.75,-.2),r:.16,t:.05,rot:[1.1,0,0]});ball(v(0,1.62,-.22),.05,[2.6,.6,1.2],'a');break;
  case 7:cap({f:.4,b:-.35,r:1.08});bangs([[-.6,-.75,.02],[-.35,-.38,-.03],[-.1,-.02,.05],[.15,.28,-.02],[.4,.55,.04],[.62,.8]],.1);
    for(const lay of [[.32,-.32,1.22],[.62,.02,1.2]])for(let a=1.0;a<=3.0;a+=.36)[-1,1].forEach(k=>{const az=k*a;str([hp(az,lay[0],1.0),hp(az,lay[0]-.25,1.12),hp(az+k*.15,lay[1],lay[2])],.1,.45,1)});break;
  case 8:cap({f:.44,b:-.3});for(let a=-2.95;a<=2.96;a+=.27){if(Math.abs(a)<.75)continue;const top=Math.abs(a)<1.3?.75:.5;str([hp(a,top,.98),hp(a,top-.3,1.13),v(Math.sin(a)*.6,1.0,Math.cos(a)*.56),v(Math.sin(a)*.62,.74,Math.cos(a)*.6)],.045,1,.25)}
    [-.45,-.15,.15,.45].forEach(a=>str([hp(a,.75,.98),hp(a*1.3,.95,1.14),hp(a*1.5,1.2,1.16)],.045,1,.25));ball(v(0,1.62,-.38),.09,[2.6,.5,1.6],'a');break;
  case 9:cap({f:.45,b:-.42,s:-.05,r:1.015,vol:0});
    [-.27,-.14,0,.14,.27].forEach((x,k)=>str([v(x,1.38,.4),v(x*1.08,1.68,.22+(k%2)*.03),v(x*1.05,1.72,-.12),v(x,1.56,-.38)],.1,.6,.85));break;
  case 10:P.push({g:crestGeo(0),o:crestGeo(.016)});break;
  case 11:cap({f:.44,b:-.3});[.55,.75,.95,1.15].forEach(e=>str([hp(.55,e,.98),hp(0,e+.22,1.14),hp(-.75,e-.05,1.1)],.11,.45,.9));
    str([hp(.5,.52,.98),hp(-.15,.6,1.15),hp(-.78,.3,1.09)],.12,.45,.95);sides(.02);break;
  case 12:break;
  case 13:cap({f:.47,b:-.3});[-.2,-.07,.07,.2].forEach((x,k)=>str([v(x,1.44,.36),v(x*1.2,1.8,.36),v(x*1.15,1.94,.1),v(x*.9,1.84,-.12)],.11,.65,.9));sides(-.05);break;
  case 14:cap({f:.42,b:-.3});[-1,1].forEach(k=>str([hp(k*.08,1.12,.97),hp(k*.6,.65,1.13),hp(k*1.0,.32,1.08)],.12,.42,.95));
    [-1,1].forEach(k=>{const s=hp(k*1.7,.12,1.08);braid(s.x,s.y,s.z,6,k*.005,.02)});break;
  case 15:cap({f:.42,b:-.15,s:-.2,r:1.09,vol:.04});bangs([[-.55,-.6],[-.27,-.3],[0,0],[.27,.3],[.55,.6]],.12,.36);
    for(let a=.95;a<=PI+.01;a+=.31)[-1,1].forEach(k=>str([hp(k*a,.45,1.04),hp(k*a,.05,1.15),hp(k*a*.98,-.42,1.08)],.13,.45,.6));break;
  case 16:cap({teeth:.4});sweep(5,[-.58,.42],.16);sides();
    [-1,1].forEach(k=>{const c=v(k*.3,1.7,-.08);ball(c,.16);P.push({tor:1,p:c,r:.12,t:.045,rot:[1.3,0,k*.3]});ball(v(k*.3,1.57,-.08),.04,[2.4,.6,2.4],'a')});break;
  case 17:cap({f:.42,b:-.4,r:1.09,vol:.05});[-1,1].forEach(k=>str([hp(k*.1,1.1,.97),hp(k*.65,.6,1.14),hp(k*1.12,.12,1.13),v(k*.66,.88,-.03)],.14,.42,.9));
    for(let a=1.05;a<=PI;a+=.27)[-1,1].forEach(k=>hang(k*a,.5,.68,1.22,.13,.06));break;
  case 18:cap({f:.45,b:-.36,r:1.012,vol:0,teeth:.3});break;
  case 19:cap({f:.46,b:-.25,teeth:1});
    [[0,1.2,.66,.5],[.7,1.0,.62,.4],[-.7,1.0,.62,.4],[1.5,.8,.56,.3],[-1.5,.8,.56,.3],[2.3,.75,.58,.35],[-2.3,.75,.58,.35],[PI,.7,.6,.3],[1.2,.4,.4,.15],[-1.2,.4,.4,.15]].forEach(([a,e,l,u])=>spike(a,e,l,.15,u));
    [-.4,0,.4].forEach(a=>str([hp(a*.4,1.0,.97),hp(a*.9,.7,1.16),hp(a*1.25,.28,1.14)],.11,.45,1));break;
  case 20:cap({f:.48,b:-.35});{const t=v(0,1.68,-.3);ball(t,.075,[1,1,1],'a');tail([t,v(0,1.84,-.46),v(0,1.66,-.74),v(0,1.25,-.78),v(0,.98,-.64)],.15)}sides();break;
  case 21:cap({f:.42,b:-.4,r:1.08});for(let k=0;k<8;k++){const a=-.78+k/7*1.56;str([hp(a*.6,1.1,.97),hp(a,.75,1.13),hp(a,.36,1.09)],.1,.4,.25)}
    [-1,1].forEach(k=>str([hp(k*1.15,.5,1.0),hp(k*1.25,.15,1.1),v(k*.47,.86,.18)],.1,.45,.3));sheet(1.4,PI,5,.48,.66,1.12,.13,0);sheet(-1.4,-PI+.2,4,.48,.66,1.12,.13,0);break;
  case 22:cap({f:.42,b:-.38,r:1.08});sweep(4,[-.5,.3],.4,.12);for(let a=1.0;a<=PI;a+=.32)[-1,1].forEach(k=>hang(k*a,.48,.9,1.18,.12,.1));break;
  case 23:cap({f:.42,b:-.38,r:1.08});[-1,1].forEach(k=>str([hp(k*.08,1.12,.97),hp(k*.62,.62,1.13),hp(k*1.1,.15,1.1),v(k*.62,.88,-.03)],.12,.42,.95));
    sheet(1.3,PI,5,.45,.78,1.12,.12,.03);sheet(-1.3,-PI+.2,4,.45,.78,1.12,.12,.03);{const t=v(0,1.55,-.44);ball(t,.065,[1,1,1],'a');tail([t,v(0,1.5,-.56),v(0,1.3,-.62)],.1,2)}break;
  case 24:cap({f:.47,b:-.32});sweep(3,[-.4,.1],.45,.11);braid(0,1.04,-.56,9,0,-.004,.09);break;
  case 25:cap({f:.5,b:-.32});[-.24,-.12,0,.12,.24].forEach(x=>str([v(x,1.4,.38),v(x*1.05,1.62,.5),v(x*.95,1.76,.26),v(x*.8,1.7,-.08)],.11,.7,.75));sides(-.05);break;
  case 26:cap({f:.42,b:-.3,teeth:.8});sweep(4,[-.5,.4],.12,.1);sides(-.05);
    for(let a=1.9;a<=PI+.01;a+=.24)[-1,1].forEach(k=>hang(k*a,.2,.8,1.1,.11,.04));break;
  case 27:cap({teeth:.4});sweep(5,[-.58,.42],.16);
    [-1,1].forEach(k=>{const c=v(k*.5,1.56,-.06);ball(c,.15);for(let j=0;j<7;j++){const a=j/7*PI*2;ball(c.clone().add(v(k*.08,Math.cos(a)*.15,Math.sin(a)*.15)),.1)}ball(v(k*.4,1.5,-.04),.05,[1,1,1],'a')});break;
  case 28:cap({f:.44,b:-.32});sweep(4,[-.55,.25],.35);{const t=hp(1.95,-.05,1.05);ball(t,.065,[1,1,1],'a');tail([t,t.clone().add(v(.07,-.14,.1)),t.clone().add(v(.1,-.38,.2)),t.clone().add(v(.04,-.6,.24))],.13)}break;
  case 29:cap({f:.48,b:-.38,r:1.08});[-.32,-.16,0,.16,.32].forEach((x,k)=>str([v(x*1.05,1.42,.4),v(x*1.15,1.68,.24),v(x*1.18+(k%2?.03:-.03),1.7,-.14),v(x*1.12,1.48,-.44),v(x*1.05+(k%2?-.03:.03),1.22,-.54)],.1,.6,.85));
    [-1,1].forEach(k=>{str([hp(k*1.1,.5,1.0),hp(k*1.5,.35,1.12),hp(k*2.2,.18,1.14),hp(k*2.6,-.1,1.12)],.12,.45,.9)});break;
  case 30:cap({f:.45,b:-.4,s:-.1,r:1.014,vol:0});
    for(let k=0;k<6;k++){const th=.55+k*.3,p=v(0,HCy+Math.sin(th)*HR[1]*.95,Math.cos(th)*HR[2]*.95),d=p.clone().sub(HCv).normalize();
      [-.09,.09].forEach(x=>{const q=p.clone().add(v(x,0,0));str([q,q.clone().addScaledVector(d,.12).add(v(x*.4,0,-.02)),q.clone().addScaledVector(d,.22).add(v(x,0,-.08))],.08,.45,1)})}break;
  }
  return P}
const CACHE=[];
// todo el peinado se une en una sola geometría por material (pelo / liga) y otra para el borde: 2-4 dibujos en vez de ~40
function mergeG(list){let nv=0,ni=0;list.forEach(([g])=>{nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count});
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),idx=new Uint32Array(ni),v=new THREE.Vector3(),nm=new THREE.Matrix3();let ov=0,oi=0;
  list.forEach(([g,m])=>{if(!g.attributes.normal)g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal;nm.getNormalMatrix(m);
    for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k).applyMatrix4(m);pos.set([v.x,v.y,v.z],(ov+k)*3);v.fromBufferAttribute(N,k).applyMatrix3(nm).normalize();nor.set([v.x,v.y,v.z],(ov+k)*3)}
    if(g.index)for(let k=0;k<g.index.count;k++)idx[oi+k]=g.index.getX(k)+ov;else for(let k=0;k<P.count;k++)idx[oi+k]=k+ov;ov+=P.count;oi+=g.index?g.index.count:P.count});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setIndex(new THREE.BufferAttribute(idx,1));return g}
function merged(i){const P=build(i),L={h:[[],[]],a:[[],[]]},I=new THREE.Matrix4(),SGl=new THREE.SphereGeometry(1,12,9);
  P.forEach(h=>{const k=h.m==='a'?'a':'h';
    if(h.ball){const m=new THREE.Matrix4().compose(h.p,new THREE.Quaternion(),new THREE.Vector3(h.r*h.sc[0],h.r*h.sc[1],h.r*h.sc[2]));const f=1+.028/h.r*.5;
      L[k][0].push([SGl,m]);L[k][1].push([SGl,m.clone().multiply(new THREE.Matrix4().makeScale(f,f,f))])}
    else if(h.tor){const tg=new THREE.TorusGeometry(h.r,h.t,8,20),m=new THREE.Matrix4().compose(h.p,new THREE.Quaternion().setFromEuler(new THREE.Euler(...h.rot)),new THREE.Vector3(1,1,1));
      L[k][0].push([tg,m]);L[k][1].push([tg,m.clone().multiply(new THREE.Matrix4().makeScale(1.06,1.06,1.06))])}
    else{L[k][0].push([h.g,I]);if(h.o)L[k][1].push([h.o,I])}});
  const out={};['h','a'].forEach(k=>{if(L[k][0].length)out[k]={g:mergeG(L[k][0]),o:L[k][1].length?mergeG(L[k][1]):null}});return out}
return {parts:i=>CACHE[i]||(CACHE[i]=merged(i)),SG};
})();
// pone las piezas del peinado i en el grupo q (pelo = hm, ligas/moños = am)
function buildHair(q,i,hm,am,OLM){const M=PEL.parts(i);[['h',hm],['a',am]].forEach(([k,mt])=>{const d=M[k];if(!d)return;
  const me=new THREE.Mesh(d.g,mt);me.castShadow=true;q.add(me);if(d.o){const o=new THREE.Mesh(d.o,OLM);q.add(o)}})}
