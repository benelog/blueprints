// 손 던지기 글라이더의 3D 모형. 기수가 +x, 오른쪽 날개가 +z이고, 무게 중심의 x가 0이다.
// pose(q)는 종방향 3자유도 계산(aerospace/aero.js)으로 구한 자세와 경로의 방향을 보여 준다. 카메라는 무게 중심을 따라간다.
function gliderBuild(){
  const X=x=>D.cg-x,top=D.stickTop,w=D.wing,cy=D.total.y,BALSA=mat('#e2c88e',{roughness:.9}),PINE=mat('#c48a4a',{roughness:.8}),OR=mat('#e9a21b',{roughness:.8}),TEAL=mat('#1f7a86',{roughness:.8}),parts={};
  // 꼭짓점 여덟 개로 만든 육면체. a는 아래 네 점, b는 위 네 점이고 위에서 볼 때 반시계 방향이다
  const hexa=(a,b,m)=>{const v=[],q=(p,r,s,t)=>v.push(...p,...r,...s,...p,...s,...t);q(...b);q(...[...a].reverse());for(let i=0;i<4;i++){const j=(i+1)%4;q(a[i],a[j],b[j],b[i])}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return mesh(g,m)};
  // 옆면의 네 점 [x,y](앞 아래, 뒤 아래, 뒤 위, 앞 위)을 z0~z1로 늘인다. up은 z1 쪽 윗면이 높아지는 양
  const bar=([fa,ra,rb,fb],z0,z1,m,up0=0,up1=0)=>{const p=([x,y],z,d=0)=>[X(x),y+d,z];return hexa([p(fa,z0),p(fa,z1),p(ra,z1),p(ra,z0)].reverse(),[p(fb,z0,up0),p(fb,z1,up1),p(rb,z1,up1),p(rb,z0,up0)].reverse(),m)};
  const s=D.stick,r=D.saddle,S=D.brace,T=Math.tan(w.dih*RAD),b2=s.w/2,drop=x=>(r.front-r.rear)*x/r.len;
  parts.FU=group('',bar([[s.x[0],-top],[s.cut,-top],[s.cut,top],[s.x[0],top]],-b2,b2,PINE),bar([[s.cut,-top],[s.x[1],top-s.end],[s.x[1],top],[s.cut,top]],-b2,b2,PINE));
  const sd=(z0,z1,a,b)=>bar([[0,top],[r.len,top],[r.len,top+r.rear],[0,top+r.front]],z0,z1,OR,a,b);parts.SD=group('',sd(-b2,0,b2*T,0),sd(0,b2,0,b2*T));
  // 평판: 외곽점 [x,z]로 두께 t인 판을 만든다. 아랫면이 y=0이고 앞전이 +x를 향한다
  const sheet3=(P,t,m)=>{const g=new THREE.ExtrudeGeometry(shapeOf(P.map(([x,z])=>[-x,z])),{depth:t,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,t,0);return mesh(g,m)};
  const wing=k=>{const o=sheet3(outline(w).map(([x,z])=>[x,k*z]),w.t,BALSA),p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i))<.01&&p.getY(i)>.1)p.setZ(i,k*w.t*T);o.geometry.computeVertexNormals(); // 이음면을 상반각만큼 비스듬히 간 모양
    const dot=rod(1.6,.3,'#c8201c',-D.cg,-.12,k*28,'y'),h=group('',o,dot);h.rotation.x=-k*w.dih*RAD;const g=group('',h);g.position.set(X(0),top+r.front,0);g.rotation.z=D.iw;return g};
  parts.WR=wing(1);parts.WL=wing(-1);
  // 보강 띠. 윗면이 날개의 아랫면에 닿는다
  const under=(x,z)=>top+r.front-drop(x)+z*T,[x0,x1]=S.x,br=k=>{const z0=b2,z1=b2+S.w,y=x=>under(x,z0),q=[[x0,y(x0)-S.h],[x1,y(x1)-S.h],[x1,y(x1)],[x0,y(x0)]];return k>0?bar(q,z0,z1,TEAL,0,S.w*T):bar(q,-z1,-z0,TEAL,S.w*T,0)};parts.BR=group('',br(1),br(-1));
  // 꼬리날개. 뒷전의 아랫모서리를 중심으로 앞쪽을 조절판 두께만큼 든다
  const t=D.stab,h=D.shim,P=outline(t),tail=sheet3([...P,...P.slice(1,-1).reverse().map(([x,z])=>[x,-z])],t.t,BALSA),it=D.shimDeg*RAD;tail.position.x=t.root;
  const ht=group('',tail);ht.position.set(X(t.x+t.root),top,0);ht.rotation.z=it;parts.HT=ht;
  parts.SH=block(h.len,h.t,s.w,mat('#c8201c'),X(t.x+h.x+h.len/2),top+h.t/2,0);
  const yL=top+t.t+t.root*Math.sin(it),tp=[[t.x-12,top],[t.x-.5,top],[t.x-.4,yL],[t.x+t.root+.3,top+t.t],[t.x+t.root+.4,top],[t.x+t.root+12,top]].map(([x,y])=>[x,y+.05]);
  parts.TP=group('',...tp.slice(1).map((q,i)=>{const p=tp[i],e=Math.abs(q[0]-p[0])<1?[.25,0]:[0,.25];return bar([p,q,[q[0]-e[0],q[1]+e[1]],[p[0]-e[0],p[1]+e[1]]],-2.4,2.4,mat('#2c6fbb',{side:THREE.DoubleSide}))}));
  const f=D.fin,fin=sheet3(outline(f),f.t,BALSA);fin.rotation.x=-Math.PI/2;parts.VT=group('',fin);parts.VT.position.set(X(f.x),f.y,b2+f.t);
  // 추와 완충재
  const c=D.clay,hole=()=>{const p=new THREE.Path();p.moveTo(-b2,-top);p.lineTo(-b2,top);p.lineTo(b2,top);p.lineTo(b2,-top);p.closePath();return p};
  const cl=plate(c.w,c.h,c.x[1]-c.x[0],c.r,mat('#5f6b78',{roughness:.95}),X(c.x[1]),0,0,[hole()]);cl.rotation.y=Math.PI/2;parts.CL=group('',cl);
  const n=D.cap,cap=group('');for(let i=0;i<20;i++){const u=Math.max(0,(i+1)*n.len/20-(n.len-n.r))/n.r,e=n.r*(1-Math.sqrt(Math.max(0,1-u*u)))*.8,o=plate(n.w-2*e,n.h-2*e,n.len/20,Math.max(1,4-e/2),'#c8201c',X(s.x[0])+i*n.len/20,0,0);o.rotation.y=Math.PI/2;cap.add(o)}parts.NC=cap;
  const gx=D.grip.x;parts.GP=group('',...[-1,1].map(k=>block(gx[1]-gx[0],D.grip.h,.3,mat('#35342c',{roughness:1}),X((gx[0]+gx[1])/2),-.8,k*(b2+.15))));
  // 무게 중심을 중심으로 기체 전체를 돌린다
  const all=[];for(const k in parts){const a=parts[k],b=group('',a),o=group('',b);b.position.y=-cy;o.position.y=cy;parts[k]=o;all.push(o)}
  // 공기 흐름 선과 힘의 화살표
  const extra=new THREE.Group(),air=[],arrow=(col)=>{const m=mat(col,{emissive:col,emissiveIntensity:.35,depthTest:false,transparent:true}),l=link3(1.3,m),h=rod(4.2,11,m,0,0,0,'y',0,20),g=group('',l,h);l.renderOrder=h.renderOrder=9;extra.add(g);return(a,b)=>{const v=V3(...b).sub(V3(...a)),L=v.length();g.visible=L>12;v.normalize();setLink(l,a,V3(...b).addScaledVector(v,-8).toArray());h.position.copy(V3(...b).addScaledVector(v,-5));h.quaternion.setFromUnitVectors(V3(0,1,0),v)}};
  const lift=arrow('#1550a8'),weight=arrow('#c8201c'),drag=arrow('#d06a00');
  for(let i=0;i<30;i++){const o=link3(.55,mat('#5c88b8',{transparent:true,opacity:.75}));o.castShadow=o.receiveShadow=false;extra.add(o);air.push({o,z:-190+(i*137)%381,y:-70+(i*83)%170,s:(i*211)%560})}
  // 균형 속도의 80%로 출발해 속도와 자세가 주기적으로 바뀌다가 정상 활공에 가까워진다
  const C=craft(),q0=Aero.trim(C),F=Aero.fly(C,{V:q0.V*.8,gam:0,th:q0.a,h:60,tmax:9}),end=F[F.length-1].t;
  let lit=false;const up=extra.updateMatrixWorld;extra.updateMatrixWorld=function(v){const h=Object.values(parts).map(p=>p.parent);this.visible=lit&&h.every(p=>p&&p.visible&&p.position.length()<.5);up.call(this,v)};
  return{parts,params:{},floor:-95,extra,pose(time){lit=time>0;const T=time%end,i=Math.min(F.length-2,Math.floor(T/end*(F.length-1))),a=F[i],e=F[0],k=Math.max(0,(T-end+1)),m=k*k*(3-2*k),mix=n=>a[n]+(e[n]-a[n])*m,th=time?mix('th'):0,vx=mix('vx'),vy=mix('vy'),V=Math.hypot(vx,vy),g=Math.atan2(vy,vx);
    all.forEach(o=>o.rotation.z=th);if(!lit)return;
    const f=Aero.forces(C,vx,vy,th,0),K=90/(C.m*Aero.g),c=Math.cos(g),s=Math.sin(g),L=(-f.X*s+f.Y*c)*K,Dg=-(f.X*c+f.Y*s)*K;lift([0,cy,0],[-s*L,cy+c*L,0]);weight([0,cy,0],[0,cy-90,0]);drag([0,cy,0],[-c*Dg,cy-s*Dg,0]);
    for(const p of air){const u=280-((p.s+time*290)%560),l=16+V*5;setLink(p.o,[c*u-s*p.y,cy+s*u+c*p.y,p.z],[c*(u-l)-s*p.y,cy+s*(u-l)+c*p.y,p.z])}}};
}
