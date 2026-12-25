// 기어 감속 윈치의 3D 모형. 축은 z 방향이고, 줄은 오른쪽(+x)으로 내려온다. 양의 회전(반시계 방향)이 들어 올리는 방향이다.
function winchBuild(){
  const WOOD=mat('#d9b47c',{roughness:.85}),PLY=mat('#e3c794',{roughness:.85}),O='#e9a21b',T='#1f7a86',P=D.plate,z=D.gap/2,[A,B,C]=D.axes,parts={};
  const frame=(zc,holes)=>{const o=plate(P.x1-P.x0,P.y1-P.y0,P.t,6,PLY,0,0,0,holes.map(([x,y,r])=>circleHole(x-(P.x0+P.x1)/2,y-(P.y0+P.y1)/2,r)));o.position.set((P.x0+P.x1)/2,(P.y0+P.y1)/2,zc);return o};
  const H=[...D.axes.map(([x,y])=>[x,y,D.hole/2]),...D.spacer.map(([x,y])=>[x,y,2.25])];
  parts.PB=frame(-z-P.t,H);parts.PF=frame(z,[...H,[...D.pawl,2.25]]);
  parts.BD=block(D.board.x1-D.board.x0,D.board.t,D.gap,WOOD,(D.board.x0+D.board.x1)/2,P.y0+D.board.t/2,0);
  parts.SP=group('',...D.spacer.map(([x,y])=>ring3(4,2.2,D.gap,mat('#b9babb',METAL),x,y,0)));
  const shaft=([x,y],a,b)=>rod(D.shaft/2,b-a,STEEL(),x,y,(a+b)/2);
  parts.SA=shaft(A,-46,62);parts.SB=shaft(B,-46,46);parts.SC=shaft(C,-46,62);
  const at=(o,[x,y],zc=0)=>{const g=group('',o);g.position.set(x,y,zc);return g};
  const g1=gear3({m:D.m,z:D.z1,w:10,bore:D.hole,color:T});g1.add(ring3(8,D.hole/2,8,T,0,0,-9));parts.G1=at(g1,A,24);
  const g2=gear3({m:D.m,z:D.z2,w:8,bore:D.hole,color:O,lighten:6,hubR:15});const pin=slab(gearPoints(D.m,D.z1),15,O,[[0,0,D.hole/2]]);pin.position.z=-11.5;g2.add(pin);parts.G2=at(g2,B,24);
  const g3=gear3({m:D.m,z:D.z2,w:8,bore:D.hole,color:T,lighten:6,hubR:19});g3.add(ring3(D.drum,D.hole/2,31,T,0,0,-19.5),ring3(17,D.hole/2,3,T,0,0,-36.5));parts.G3=at(g3,C,10);
  parts.BT=group('',...D.spacer.flatMap(([x,y])=>[bolt3(4,85,x,y,z+P.t),nut3(4,x,y,-z-P.t-2)]),...[-55,15].flatMap(x=>[z+P.t,-z-P.t].map(q=>rod(3.5,2,STEEL(),x,P.y0+9,q+Math.sign(q)*1))));
  parts.RW=at(slab(ratchetPoints(D.ratchet.r,D.ratchet.z,D.ratchet.h),8,'#c8201c',[[0,0,D.hole/2]]),C,46);
  const pw=group('',slab([[-1,5],[5,1],[4,-4],[-10.5,-28.5],[-15.5,-26.5],[-6,2]],8,'#e8e5d5',[[0,0,2.25]]),bolt3(4,20,0,0,5));parts.PW=at(pw,D.pawl,46);
  const L=D.crank,arm=group('',slab([[-9,-6],[-6,-9],[L+4,-7],[L+7,-4],[L+7,4],[L+4,7],[-6,9],[-9,6]],10,T,[[0,0,D.hole/2],[L,0,2.25]]));parts.CR=at(arm,A,50);
  const kn=ring3(8,2.3,28,'#c8201c',0,0,0),knob=group('',kn,bolt3(4,42,0,0,14));parts.KN=at(knob,A,70);
  parts.CL=group('',...[A,B,C].map(([x,y])=>collar3(6,x,y,-41.5)),collar3(6,B[0],B[1],41.5));
  const rope=link3(D.rope/2,mat('#f4f1e2')),coil=new THREE.Group(),hook=mesh(new THREE.TorusGeometry(7,1.6,10,30,Math.PI*1.5),STEEL());for(let i=0;i<9;i++)coil.add(mesh(new THREE.TorusGeometry(D.re,D.rope/2,8,30),mat('#f4f1e2'),C[0],C[1],-20+i*2.1));
  const load=group('',rod(17,46,'#2c6fbb',0,-37,0,'y'),rod(8,8,'#17160f',0,-10,0,'y'));parts.RP=group('',coil,rope,hook,load);
  // 멈춤쇠가 톱니의 윗면을 따라 오르내리는 각도
  const lift=c=>{const u=((c-Math.PI*5/6)/TAU*D.ratchet.z%1+1)%1;return u<.04?0:(u-.04)/.96*D.ratchet.h/30};
  return{parts,params:{},floor:-250,extra:block(150,16,150,mat('#8c6a42',{roughness:.9}),-40,P.y0-8.2,0),pose(q){
    const a=q,b=meshAngle(D.z1,D.z2,0,a),c=meshAngle(D.z1,D.z2,0,b),turn=a/D.ratio;
    parts.G1.rotation.z=parts.SA.rotation.y=a;parts.CR.rotation.z=a;parts.KN.position.set(A[0]+Math.cos(a)*L,A[1]+Math.sin(a)*L,70);parts.G2.rotation.z=b;parts.G3.rotation.z=c;parts.RW.rotation.z=turn;parts.PW.rotation.z=-lift(turn);
    const y=-190+((turn*D.re)%60+60)%60;setLink(rope,[C[0]+D.re,C[1],-3],[C[0]+D.re,y,-3]);hook.position.set(C[0]+D.re,y-7,-3);load.position.set(C[0]+D.re,y-6,-3)}};
}
