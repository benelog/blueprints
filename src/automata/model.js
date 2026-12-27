// 오토마타의 3D 모형. 축은 z 방향, 손잡이가 앞(+z)에 있다. q는 손잡이의 각도(반시계 방향이 +).
function automataBuild(){
  const PLY=mat('#e3c794',{roughness:.85}),PLY2=mat('#d3b27a',{roughness:.85}),WOOD=mat('#c79a5f',{roughness:.85}),RED=mat('#c8201c',{roughness:.7}),BLUE=mat('#2c6fbb',{roughness:.7}),OWL=mat('#8a5a2b',{roughness:.8}),OWL2=mat('#c98a3d',{roughness:.8});
  const B=D.box,t=D.t,y0=D.shaft.y,zi=B.d/2-t,parts={},holeP=p=>{const h=new THREE.Path();p.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.closePath();return h};
  // 구멍이 다각형인 판
  const cut=(P,w,m,polys=[],circles=[])=>{const s=shapeOf(P);s.holes=[...polys.map(holeP),...circles.map(([x,y,r])=>circleHole(x,y,r))];const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:24});g.translate(0,0,-w/2);return mesh(g,m)};
  const box=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]],at=(o,x,y,z)=>{o.position.set(x,y,z);return o};
  parts.BK=at(cut(box(B.w,B.h),t,PLY,[],[[0,y0,D.shaft.hole/2]]),0,0,-zi-t/2);
  parts.FP=at(cut(box(B.w,B.h),t,PLY,SHAPE.win,[[0,y0,D.shaft.hole/2],...[-73,73].flatMap(x=>[[x,7,1.5],[x,137,1.5]])]),0,0,zi+t/2);
  const [sb0,sy0,sd]=D.stem.slot,slotted=(w,y)=>{const o=cut([[-w/2,-zi],[w/2,-zi],[w/2,zi],[-w/2,zi]],t,PLY2,[[D.wing.z,sy0],[D.body.z,sb0]].map(([z,sw])=>[[-sw/2,-z-sd/2],[sw/2,-z-sd/2],[sw/2,-z+sd/2],[-sw/2,-z+sd/2]]));o.rotation.x=-Math.PI/2;return at(o,0,y,0)};
  parts.GS=slotted(B.w-2*t,D.shelf+t/2);parts.TP=slotted(B.w,B.h-t/2);
  parts.BM=block(B.w,t,2*zi,PLY2,0,t/2,0);
  parts.SD=group('',...[-1,1].map(s=>block(t,B.h-2*t,2*zi,PLY2,s*(B.w-t)/2,B.h/2,0)));
  parts.SQ=group('',...[7,100,137].flatMap(y=>[-73,73].map(x=>block(8,8,2*zi,WOOD,x,y,0))));
  parts.SC=group('',...[-73,73].flatMap(x=>[7,137].map(y=>{const b=bolt3(2.6,12,x,y,zi+t);return b})));
  parts.YK=group('',cut(SHAPE.yoke,t,RED,[SHAPE.yokeIn]));
  const rodTop=D.hinge.y+14-y0-D.body.R,paper=[-1,1].map(s=>block(D.stem.w,34,D.shim,mat('#fff6d6'),0,rodTop-17,s*(t/2+D.shim/2)));parts.BR=group('',cut(SHAPE.rod,t,BLUE),...paper);
  parts.SH=rod(D.shaft.d/2,96,WOOD,0,y0,2);
  const cam=(P,e,m,z)=>{const g=group('',cut(P,D.camT,m,[],[[-e,0,D.shaft.d/2]]));g.children[0].position.x=e;const h=group('',g);h.position.set(0,y0,z);return h},disc=r=>arcP(0,0,r,0,354,59);
  parts.CW=cam(disc(D.wing.R),D.wing.e,mat('#e9a21b'),D.wing.z);
  const round=cam(disc(D.body.R),D.body.e,mat('#1f7a86'),D.body.z),oval=cam(SHAPE.oval,0,mat('#1f7a86'),D.body.z);oval.position.set(0,0,0);round.position.set(0,0,0);
  parts.CB=group('',round,oval);parts.CB.position.set(0,y0,D.body.z);round.children[0].position.z=oval.children[0].position.z=0;
  parts.WS=group('',ring3(12,4,t,WOOD,0,y0,zi+t+.3+t/2),ring3(12,4,t,WOOD,0,y0,-zi-t-.3-t/2));
  parts.CR=at(cut(SHAPE.crank,6,RED,[],[[0,0,4],[D.crank,0,4]]),0,y0,zi+t+6.5);
  parts.HN=rod(4,38,WOOD,0,y0,zi+t+3.5+19);
  const zw=D.wing.z,zb=D.body.z,hx=D.hinge.x,gap=t/2+D.shim;
  parts.XB=group('',cut([[-39,-5],[39,-5],[39,5],[-39,5]],t,RED,[],[[-D.bar.a,0,.8],[D.bar.a,0,.8]]));
  const bh=[[-hx,0,1.6],[hx,0,1.6]];parts.BB=group('',cut(SHAPE.body,t,OWL,[],bh));parts.BF=group('',cut(SHAPE.body,t,OWL2,[],bh));
  const face=parts.BF,z1=t/2;for(const s of[-1,1])face.add(rod(7.2,.6,'#fff6d6',s*9.5,24,z1+.3),rod(3.4,.6,'#17160f',s*9.5,24,z1+.9));face.add(at(cut([[-3.5,18],[3.5,18],[0,10]],1,mat('#e9a21b')),0,0,z1+.5));
  for(const y of[-4,-12])for(const x of y===-4?[-7,0,7]:[-3.5,3.5])face.add(at(cut([[-3,2],[3,2],[0,-3]],.4,mat('#8a5a2b')),x,y,z1+.2));
  parts.WT=group('',...[0,1].map(i=>ring3(D.wash.D/2,D.wash.d/2,D.wash.t,STEEL(),0,D.wash.y,-D.wash.t*(i+.5))));
  const wing=()=>group('',cut(SHAPE.wing,t,OWL,[],[[0,0,1.6],[D.arm,0,.8]]));
  parts.WR=group('',wing());parts.WL=group('',wing());parts.WL.children[0].rotation.y=Math.PI;
  parts.HB=group('',...[-hx,hx].flatMap(x=>[bolt3(3,16,x,0,zb+gap+t),nut3(3,x,0,zb-gap-t-1.3)]));
  const wire=()=>{const v=link3(.6,STEEL()),a=rod(.6,8.5,STEEL(),0,0,0),b=rod(.6,8.5,STEEL(),0,0,0);return{g:group('',v,a,b),v,a,b}},wR=wire(),wL=wire();parts.LK=group('',wR.g,wL.g);
  return{parts,params:{},floor:0,pose(q,p={}){
    const k=automataKin(q,p),f=q+(p.ph??D.phase)*Math.PI/180;
    parts.SH.rotation.y=q;parts.CR.rotation.z=q;parts.HN.position.set(D.crank*Math.cos(q),y0+D.crank*Math.sin(q),zi+t+22.5);
    parts.CW.rotation.z=q;parts.CB.rotation.z=f;round.visible=!p.oval;oval.visible=!!p.oval;
    parts.YK.position.set(0,y0+k.sw,zw);parts.XB.position.set(0,k.cy,zw+t);
    parts.BR.position.set(0,y0+D.body.R+k.sb,zb);parts.BB.position.set(0,k.hy,zb-gap-t/2);parts.BF.position.set(0,k.hy,zb+gap+t/2);parts.WT.position.set(0,k.hy,zb-gap-t);parts.HB.position.y=k.hy;
    parts.WR.position.set(hx,k.hy,zb);parts.WL.position.set(-hx,k.hy,zb);parts.WR.rotation.z=k.al;parts.WL.rotation.z=-k.al;
    const zv=zw+t+t/2+2;for(const[w,s]of[[wR,1],[wL,-1]]){const A=[s*D.bar.a,k.cy,zv],C=[s*k.hole[0],k.hole[1],zv];setLink(w.v,A,C);w.a.position.set(A[0],A[1],zv-3.7);w.b.position.set(C[0],C[1],zv+3.7)}
  }};
}
