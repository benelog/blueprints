// 진자시계의 3D 모형. q는 시간(초)이다. 이스케이프 휠의 각도에서 기어열과 바늘의 각도를 거꾸로 계산한다.
function clockBuild(){
  const WOOD=mat('#c79a5f',{roughness:.85}),PL=mat('#e8e2cf',{roughness:.6}),TEAL='#1f7a86',GOLD='#e9a21b',RED='#c8201c',DARK='#2f3338',G=D.gap,t=D.t,[ex,ey]=D.E,[ax,ay]=D.A,[px,py]=D.P,parts={};
  const cut=(P,w,m,polys=[],circles=[])=>{const s=shapeOf(P);s.holes=[...polys.map(p=>{const h=new THREE.Path();p.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.closePath();return h}),...circles.map(([x,y,r])=>circleHole(x,y,r))];const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:20});g.translate(0,0,-w/2);return mesh(g,m)};
  const z=(o,a,b)=>{o.position.z=(a+b)/2;return o},at=(o,x,y)=>{o.position.x=x;o.position.y=y;return o},tubeZ=(r,ri,a,b,m,x=0,y=0)=>ring3(r,ri,b-a,m,x,y,(a+b)/2),shaft=(x,y,a,b)=>rod(D.shaft/2,b-a,STEEL(),x,y,(a+b)/2);
  // 뒷받침
  const PI=D.pillar,wb=cut(roundP(-70,-66,70,174,6),7,WOOD,[],[...PI.map(([x,y])=>[x,y,2.2]),[-40,164,3],[40,164,3]]);parts.BW=group('',z(cut(roundP(-70,-66,70,174,6),5,WOOD,[],[...PI.map(([x,y])=>[x,y,4.6]),[-40,164,3],[40,164,3]]),-47,-42),z(wb,-42,-35));
  parts.RD=group('',...PI.map(([x,y])=>rod(2,y<0?132:116,STEEL(),x,y,y<0?22:14)));
  parts.RS=group('',...PI.map(([x,y])=>tubeZ(5,2.2,-35,-t,DARK,x,y)));parts.PL=group('',...PI.map(([x,y])=>tubeZ(5,2.2,0,G,DARK,x,y)));
  const holes=(r)=>[...PI.map(([x,y])=>[x,y,2.2]),[ax,ay,1.6],[ex,ey,1.6],[0,0,r],[px,py,r]],extra=[[0,-D.mot.a,1.6],[-54,35,1.6],[54,35,1.6]];
  parts.BP=group('',z(cut(SHAPE.plate,4,PL,SHAPE.win,holes(5)),-4,0),z(cut(SHAPE.plate,1,PL,SHAPE.win,holes(3.2)),-5,-4));
  parts.FP=group('',z(cut(SHAPE.plate,4,PL,SHAPE.win,[...holes(5),...extra]),G,G+4),z(cut(SHAPE.plate,1,PL,SHAPE.win,[...holes(3.2),...extra]),G+4,G+5));
  const brg=zc=>group('',...[[0,0],[px,py]].map(([x,y])=>{const b=bearing3(3,10,4);b.position.set(x,y,zc);return b}));parts.BR=brg(-2);parts.BF=brg(G+2);
  // 축
  parts.AM=shaft(0,0,-5,93);parts.AA=shaft(ax,ay,-5,67);parts.AE=shaft(ex,ey,-5,67);parts.AP=shaft(px,py,-26,67);
  const sl=(x,y,a,b)=>tubeZ(2.5,1.6,a,b,'#8fb7bd',x,y);parts.SA=group('',sl(0,0,.6,17),sl(ax,ay,.6,12),sl(ax,ay,28,61.4));parts.SB=group('',sl(ex,ey,18,61.4),sl(px,py,8.5,61.4));
  // 기어열
  const big=shiftGear(D.m,D.z1,-D.shift),pin=shiftGear(D.m,D.z2,D.shift);
  parts.W1=group('',z(slab(big,4,TEAL,[[0,0,1.55],...LIGHT]),22,26),tubeZ(7,1.55,17,22,TEAL),tubeZ(5,1.55,26,26.8,TEAL));
  parts.CK=group('',z(slab(SHAPE.click,4,RED),27,31),z(slab([[30,18],[42,18],[42,30],[30,30]],1,RED),26,27),...[21,27].map(y=>rod(2.2,1.6,STEEL(),36,y,31.8)));
  parts.DR=group('',z(slab(ratchetPoints(RATCHET.r,RATCHET.z,RATCHET.h),4,GOLD,[[0,0,1.7]]),27,31),tubeZ(16,1.7,31,57.5,GOLD),tubeZ(20.5,16,48,49.5,GOLD),tubeZ(20.5,1.7,57.5,59,GOLD),tubeZ(3,1.7,59,61.4,GOLD));
  parts.W2=at(group('',z(slab(big,4,GOLD,[[0,0,1.55],...LIGHT]),12,16),z(slab(pin,12,GOLD,[[0,0,1.55]]),16,28)),ax,ay);
  parts.EW=at(group('',z(slab(ESC.wheel,4,RED,[[0,0,1.55],...LIGHTE]),4,8),z(slab(pin,10,RED,[[0,0,1.55]]),8,18),tubeZ(3,1.55,.6,4,RED)),ex,ey);
  parts.AN=at(group('',z(slab(ESC.anchor,5,DARK,[[0,0,1.55]]),3.5,8.5),tubeZ(3,1.55,.6,3.5,DARK)),px,py);
  // 분침과 시침
  const M=D.mot,g15=shiftGear(M.m,M.z[0],0),g45=shiftGear(M.m,M.z[1],0),g12=shiftGear(M.m,M.z[2],M.s),g48=shiftGear(M.m,M.z[3],-M.s);
  parts.MC=group('',tubeZ(4,1.5,67.3,69,GOLD),z(slab(g15,4,GOLD,[[0,0,1.5]]),69,73),tubeZ(3.5,1.5,73,90.5,GOLD));
  parts.MI=at(group('',z(slab(g45,4,TEAL,[[0,0,1.65],...[0,1,2,3,4].map(i=>[13*Math.cos(i*TAU/5),13*Math.sin(i*TAU/5),4.5])]),69,73),z(slab(g12,7,TEAL,[[0,0,1.65]]),73,80)),0,-M.a);
  parts.HW=group('',z(slab(g48,4,RED,[[0,0,3.7],...[0,1,2,3,4].map(i=>[14.5*Math.cos(i*TAU/5),14.5*Math.sin(i*TAU/5),5])]),75,79),tubeZ(5,3.7,79,86.5,RED));
  const ms=bolt3(3,25);ms.rotation.y=Math.PI;ms.position.z=62;parts.MS=at(group('',ms,nut3(3,0,0,82)),0,-M.a);
  const ring=arcRing(D.dial.R),rin=arcRing(D.dial.r),post=[[-52,-44],[52,-44],[-54,35],[54,35]],dl=group('',z(cut(ring,3,mat('#fbfaf5'),[rin],post.map(([x,y])=>[x,y,y<0?2.2:1.6])),80,83),...post.map(([x,y])=>tubeZ(5,y<0?2.2:1.6,67,80,mat('#fbfaf5'),x,y)));
  for(let i=0;i<60;i++){const a=i*6*RAD,b=block(i%5?1:2.2,i%5?4:9,.4,'#17160f',0,0,83.2),r=i%5?72:69.5;b.position.x=r*Math.sin(a);b.position.y=r*Math.cos(a);b.rotation.z=-a;if(post.some(([x,y])=>Math.hypot(x-b.position.x,y-b.position.y)<5.5))continue;dl.add(b)}parts.DL=dl;
  const m4=(x,y,zc)=>nut3(4,x,y,zc);parts.NT=group('',...PI.flatMap(([x,y])=>[m4(x,y,-43.8),m4(x,y,y<0?84.8:68.8)]),...[-54,54].flatMap(x=>[bolt3(3,25,x,35,83),nut3(3,x,35,60.6)]));
  parts.HH=group('',z(slab(SHAPE.hour,2,DARK,[[0,0,5]].map(()=>[0,0,4.98])),84.2,86.2));parts.MH=group('',z(slab(SHAPE.minute,2,DARK,[[0,0,3.48]]),88.2,90.2));
  // 진자. 원점은 P축
  const zp=D.pend.z,R=D.rod,lb=D.lb,pend=(...c)=>{const g=group('',...c);g.position.set(px,py,0);return g};
  const cl=(P,a,b)=>z(cut(P,b-a,RED,[],[[0,0,1.55]]),zp+a,zp+b);parts.PC=pend(cl(SHAPE.clamp,-5,-2.7),cl(SHAPE.clampIn,-2.7,2.7),cl(SHAPE.clamp,2.7,5));
  parts.RO=pend(rod(2.5,R.len,'#22252a',0,-R.top-R.len/2,zp,'y'),rod(1.4,R.stud[1]-R.top-R.len,STEEL(),0,-(R.stud[1]+R.top+R.len)/2,zp,'y'));
  const BM=mat('#d9b64a',METAL),bo=(polys,ho,a,b)=>polys.map(P=>{const o=z(cut(P,b-a,BM,ho?ho:[]),zp-10+a,zp-10+b);o.position.y=-lb;return o}),dee=(r,x)=>{const t=Math.acos(x/r)/RAD,p=Array.from({length:25},(_,i)=>{const a=(-t+2*t*i/24)*RAD;return[r*Math.cos(a),r*Math.sin(a)]});return p},neg=P=>P.map(([x,y])=>[-x,-y]),full=arcRing(35),cav=dee(33,4.5),half=dee(35,2.7);
  parts.BO=pend(...bo([full],null,0,1.6),...bo([full],[arcRing(33)],1.6,5.7),...bo([full],[cav,neg(cav)],5.7,7.3),...bo([half],[cav],7.3,12.7),...bo([neg(half)],[neg(cav)],7.3,12.7),...bo([full],[cav,neg(cav)],12.7,14.3),...bo([full],[arcRing(33)],14.3,18.4));
  parts.BL=pend(...bo([full],null,18.4,20),ring3(29,25,.6,mat('#a8842a',METAL),0,-lb,zp+10.3));
  const ny=(o,y)=>{o.rotation.x=Math.PI/2;o.position.set(0,y,zp);return o},hex=[0,1,2,3,4,5].map(i=>[3.25*Math.cos(i*TAU/6),3.25*Math.sin(i*TAU/6)]),k12=Array.from({length:48},(_,i)=>{const r=i%4<2?10:9.2,a=i/48*TAU;return[r*Math.cos(a),r*Math.sin(a)]});parts.RN=pend(ny(cut(k12,5.4,RED,[],[[0,0,1.7]]),-lb-35-2.8),ny(cut(k12,2.6,RED,[hex]),-lb-35-6.8),(()=>{const n=ny(nut3(3),-lb-35-6.8);n.userData.nostl=1;return n})());
  // 끈과 추
  const CORD=mat('#f4f1e2'),re=D.re,zc=45,coil=(z0,n,p)=>Array.from({length:n},(_,i)=>mesh(new THREE.TorusGeometry(re,.5,6,40),CORD,0,0,z0+i*p)),top=-62;
  parts.CD=group('',...coil(31.8,13,1.02),rod(.5,-top,CORD,re,top/2,zc,'y'),...coil(50.2,2,1.1),rod(.5,250,CORD,-re,-125,53.5,'y'),rod(4,12,RED,-re,-256,53.5,'y'));
  parts.WT=group('',mesh(new THREE.TorusGeometry(4,1,8,24),STEEL(),re,top-3,zc),rod(24,165,'#5a6470',re,top-8-87.5,zc,'y'),rod(25,5,GOLD,re,top-8-2.5,zc,'y'),rod(25,5,GOLD,re,top-8-172.5,zc,'y'));
  const thA=Math.atan2(ay,ax),thE=Math.atan2(ey-ay,ex-ax),e0=meshAngle(D.z1,D.z2,thE,meshAngle(D.z1,D.z2,thA,0)),ratio=(D.z1/D.z2)**2,m0=(90-10*6)*RAD,h0=(90-(10+10/60)*30)*RAD;let a0;
  const spin=(o,v)=>{(o.isMesh?o.rotation:null)&&(o.rotation.y=v)};
  return{parts,params:{},floor:-420,pose(t,p={}){
    const s=escapeAt(t,p),b=s.b*RAD,w=s.wheel*RAD,a=(w-e0)/ratio;a0??=a;const d=a-a0,mid=meshAngle(D.z1,D.z2,thA,a),mi=meshAngle(M.z[0],M.z[1],-Math.PI/2,d),hw=meshAngle(M.z[2],M.z[3],Math.PI/2,mi),hw0=meshAngle(M.z[2],M.z[3],Math.PI/2,meshAngle(M.z[0],M.z[1],-Math.PI/2,0));
    spin(parts.AM,a);spin(parts.AA,mid);spin(parts.AE,w);spin(parts.AP,b);
    for(const k of['W1','CK','DR'])parts[k].rotation.z=a;parts.W2.rotation.z=mid;parts.EW.rotation.z=w;
    for(const k of['AN','PC','RO','BO','BL','RN'])parts[k].rotation.z=b;
    parts.MC.rotation.z=d;parts.MI.rotation.z=mi;parts.HW.rotation.z=hw;parts.MH.rotation.z=m0+d;parts.HH.rotation.z=h0+hw-hw0;
  }};
}
function arcRing(r){return Array.from({length:90},(_,i)=>[r*Math.cos(i*4*RAD),r*Math.sin(i*4*RAD)])}
