// 스털링 엔진의 3D 모형. 축은 z 방향이고, 반시계 방향(앞에서 볼 때)으로 돈다. q는 피스톤 핀의 각도이며 디스플레이서 핀이 90도 앞선다.
const standPoints=()=>[[-26,D.top],[26,D.top],[26,D.top+5],[13,D.top+5],[9.5,D.S-6],[9.8,D.S+2],[7,D.S+7.2],[0,D.S+10],[-7,D.S+7.2],[-9.8,D.S+2],[-9.5,D.S-6],[-13,D.top+5],[-26,D.top+5]];
// 크랭크 각도 a에서 각 부품의 높이
const seKin=a=>{const b=a+Math.PI/2,x=D.rd*Math.cos(b),j=D.S+D.rd*Math.sin(b)-Math.sqrt(D.link**2-x*x),u=D.rp*Math.cos(a),k=D.S+D.rp*Math.sin(a)-Math.sqrt(D.prod**2-u*u);return{b,x,j,dp:j-D.joint+D.mid,u,k,tilt:-Math.asin(u/D.prod)}};
function stirlingBuild(){
  const AL=mat('#c9ced2',{metalness:.5,roughness:.42}),T='#1f7a86',O='#e9a21b',RED='#c8201c',parts={},Y=(o,y)=>{o.rotation.x=-Math.PI/2;o.position.y=y;return o};
  const flat=(y,holes)=>{const o=plate(D.plate,D.plate,D.t,3,AL,0,0,0,holes.map(([x,z,r])=>circleHole(x,-z,r)));return Y(o,y)};
  const corners=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z])=>[x*D.bolt,z*D.bolt]);
  const lie=(r,ri,h,m,y)=>Y(ring3(r,ri,h,m),y+h/2); // 세로 관. y는 아래 끝
  parts.BP=flat(-D.t,corners.map(c=>[...c,2.2]));
  parts.TP=flat(D.H,[...corners.map(c=>[...c,2.2]),[0,0,1.6],[0,D.cyl.z,D.cyl.port/2],[-D.stand.screw,17,1.6],[D.stand.screw,17,1.6]]);
  parts.TB=lie(D.ringO/2,D.ringI/2,D.H,mat('#bfe3ee',{transparent:true,opacity:.32,roughness:.1}),0);
  parts.DP=group('',lie(D.dp.d/2,D.dp.hub/2,D.dp.h,'#f2b8c2',D.mid-5),lie(D.dp.hub/2,1,D.dp.h,T,D.mid-5));
  const eye=[-1,1].map(s=>block(6,9,1.8,T,0,D.joint-.5,s*2.6));
  parts.DR=group('',rod(1,D.joint-6-D.mid+5,STEEL(),0,(D.joint-6+D.mid-5)/2,0,'y'),block(6,3,7,T,0,D.joint-6.5,0),...eye,rod(1,9,STEEL(),0,D.joint,0));
  parts.GD=group('',lie(D.guide.d/2,1.5,D.guide.h,O,D.top),lie(1.5,1.05,D.guide.h+3,BRASS(),D.top-1.5));
  parts.TR=group('',...corners.map(([x,z])=>{const g=group('',lie(2,0,30,'#f1efe4',D.top-30),rod(3.5,3,'#f1efe4',0,D.top+1.5,0,'y',3.5,6),lie(3.8,2,3.2,'#f1efe4',-D.t-3.2));g.position.set(x,0,z);return g}));
  const zs=(D.stand.z0+D.stand.z1)/2,st=slab(standPoints(),16,O,[[0,D.S,D.bb.D/2]]);st.position.z=zs;const slot=[-1,1].map(s=>rod(2.8,2.4,STEEL(),s*D.stand.screw,D.top+6.2,zs,'y',2.8,6));
  parts.ST=group('',st,ring3(D.bb.D/2,3.6,7.6,O,0,D.S,zs),...slot);
  const cy=group('',lie(D.cyl.ro,D.cyl.ri,D.cyl.h,O,D.top),lie(D.cyl.flange,D.cyl.ri,2,O,D.top));cy.position.z=D.cyl.z;parts.CY=cy;
  parts.BB=group('',...[D.stand.z0+2,D.stand.z1-2].map(z=>{const b=bearing3(D.bb.d,D.bb.D,D.bb.w);b.position.set(0,D.S,z);return b}));
  parts.SH=rod(D.shaft/2,D.hub.z2-D.dc.z0,STEEL(),0,D.S,(D.hub.z2+D.dc.z0)/2);
  const at=(g,z=0)=>{g.position.set(0,D.S,z);return g},w=D.dc.z1-D.dc.z0,dz=(D.dc.z1+D.dc.z0)/2;
  parts.DC=at(group('',ring3(D.dc.r,1.5,w,T,0,0,dz),ring3(3,1.5,1.3,T,0,0,D.dc.z1+.65),rod(1,8,STEEL(),0,D.rd,-1)));
  parts.FH=at(group('',ring3(D.hub.r,1.5,D.hub.z1-D.hub.z0,T,0,0,(D.hub.z0+D.hub.z1)/2),ring3(3,1.5,.9,T,0,0,D.hub.z0-.45),ring3(D.hub.boss,1.5,D.hub.z2-D.hub.z1,T,0,0,(D.hub.z1+D.hub.z2)/2)));
  const cds=[0,1,2,3].map(i=>ring3(D.cd.r,D.cd.ri,1.1,mat(i%2?'#aab4c4':'#d5dbe6',{metalness:.7,roughness:.22}),0,0,D.hub.z1+.6+i*D.cd.t)),rim=ring3(20,17,.3,'#8c97aa',0,0,D.hub.z1+4.95);parts.FW=at(group('',...cds,rim));
  parts.FP=at(group('',ring3(D.face.r,0,5,RED,0,0,39.5),ring3(2.2,1,1.2,RED,D.rp,0,42.6),rod(1,9,STEEL(),D.rp,0,43)));
  const cw=Math.atan2(32,9)+Math.PI;parts.BW=at(group('',nut3(4,D.nut*Math.cos(cw),D.nut*Math.sin(cw),D.hub.z1+6.6)));
  const L=D.link,bar=slab([[-3.6,3],[-2,4.5],[2,4.5],[3.6,3],[2.4,-3],[2.2,-L+3],[2.8,-L-1.5],[1.5,-L-3],[-1.5,-L-3],[-2.8,-L-1.5],[-2.2,-L+3],[-2.4,-3]],3,O,[[0,0,1.05],[0,-L,1.05]]);parts.DL=group('',bar);
  // 막: 실린더 둘레에 고정된 부분과 움직이는 원뿔면
  const RUB=mat('#5b6fd6',{side:THREE.DoubleSide,roughness:.7}),cone=mesh(new THREE.CylinderGeometry(D.disk/2,D.cyl.ri,1,40,1,true),RUB,0,D.rim,D.cyl.z),low=lie(D.disk/2,1,1.5,T,0),skirt=mesh(new THREE.CylinderGeometry(D.cyl.ro+.15,D.cyl.ro+.15,5,40,1,true),RUB,0,D.rim-2.5,D.cyl.z),lip=lie(D.cyl.ro+.15,D.cyl.ri,.2,RUB,D.rim),oring=mesh(new THREE.TorusGeometry(D.cyl.ro+1,1,10,48),'#22211a');
  lip.position.z=D.cyl.z;oring.rotation.x=Math.PI/2;oring.position.set(0,D.rim-3,D.cyl.z);const under=group('',low);under.position.z=D.cyl.z;parts.DM=group('',cone,skirt,lip,oring,under);
  const arm=group('',Y(ring3(D.disk/2,1,1.5,O),1),rod(4,6,O,0,5.5,0,'y',2.6),block(5,D.prod-8,3,O,0,D.prod/2+1,0),ring3(4,1.05,3,O,0,D.prod,0));arm.position.z=D.cyl.z;parts.PR=arm;
  // 뜨거운 물이 담긴 컵(부품 목록에 없는 배경)
  const cup=group('',lie(45,41,88,'#e8e5d5',-D.t-88),lie(41,0,3,'#cfcab2',-D.t-88),lie(41,0,.6,mat('#4c9fc4',{transparent:true,opacity:.75}),-D.t-22)),ear=mesh(new THREE.TorusGeometry(22,5,12,30,Math.PI),'#e8e5d5',45,-46,0);ear.rotation.z=-Math.PI/2;cup.add(ear);
  // 컵은 아래판을 따라 움직이고, 아래판을 끼우기 전에는 보이지 않는다
  const upd=cup.updateMatrixWorld;cup.updateMatrixWorld=function(f){const h=parts.BP.parent;if(h){cup.position.y=h.position.y;cup.visible=h.visible}upd.call(cup,f)};
  // 금속 부품은 STL에서 뺀다
  for(const r of['GD','ST','DR','DC','FP'])parts[r].traverse(o=>{if(o.isMesh&&o.material.metalness>.4)o.userData.nostl=1});
  return{parts,params:{},floor:-D.t-88,extra:group('',cup),pose(q){
    const k=seKin(q),dy=k.dp-D.mid;parts.DC.rotation.z=k.b-Math.PI/2;for(const r of['FH','FW','FP','BW'])parts[r].rotation.z=q;parts.SH.rotation.y=q;
    parts.DP.position.y=dy;parts.DR.position.y=dy;parts.DL.position.set(k.x,D.S+D.rd*Math.sin(k.b),0);parts.DL.rotation.z=Math.atan2(k.x,D.link)*-1;
    const h=k.k-D.rim;parts.PR.position.set(0,k.k,D.cyl.z);parts.PR.rotation.z=k.tilt;under.position.y=k.k-1.6;under.rotation.z=k.tilt;cone.scale.y=Math.abs(h)<.02?.02:h;cone.position.y=D.rim+h/2}};
}
