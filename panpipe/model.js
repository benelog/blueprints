// 팬파이프의 3D 모형. 연주자 쪽(z가 +)에서 본 모습이고 낮은 음이 왼쪽이다.
// pose(q)는 관을 차례로 골라 마개를 움직여 조율한 뒤, 공기 기둥의 진동을 얇은 판의 움직임으로 보여 준다.
function panBuild(){
  const PVC=mat('#5f9fc4',{transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide}),WOOD=mat('#d9b47c',{roughness:.85}),DOWEL=mat('#c98a2d',{roughness:.8}),FOAM=mat('#35342c',{roughness:1}),PTFE=mat('#fbfaf5',{roughness:.5}),parts={};
  const r=D.od/2,a=D.a,b=D.bar,zf=r+D.foam.tc,zb=zf+b.t,wt=D.washer.t,Y=(o,y)=>{o.rotation.x=-Math.PI/2;o.position.y=y;return o};
  // 관: 입구의 안쪽 모서리 0.5mm, 바깥쪽 모서리 1mm를 다듬은 단면을 돌린다
  D.N.forEach((o,i)=>{const P=[[a,-o.cut],[r,-o.cut],[r,-D.lipOut],[r-D.lipOut,0],[a+D.lipIn,0],[a,-D.lipIn],[a,-o.cut]].map(p=>new THREE.Vector2(...p));const m=mesh(new THREE.LatheGeometry(P,48),PVC,o.x,0,0);m.castShadow=m.receiveShadow=false;parts['P'+(i+1)]=group('',m)});
  const bars=s=>group('',...b.y.map(y=>{const m=plate(b.w,b.h,b.t,0,WOOD,0,y,s>0?zf:-zb,b.x.map(x=>circleHole(x,0,b.hole/2)));return m}));
  parts.BP=bars(1);parts.BA=bars(-1);
  const foam=s=>group('',...b.y.flatMap(y=>[-1,1].map(q=>block(D.foam.len,D.foam.h,D.foam.tc,FOAM,q*(D.foam.x0+D.foam.len/2),y,s*(r+D.foam.tc/2)))));
  parts.E1=foam(1);parts.E2=foam(-1);
  const at=f=>group('',...b.y.flatMap(y=>b.x.map(x=>f(x,y)))),ringZ=(x,y,z)=>ring3(D.washer.r,D.bolt.d/2+.15,wt,STEEL(),x,y,z);
  parts.BT=at((x,y)=>group('',rod(D.bolt.d/2,D.bolt.len,STEEL(),x,y,zb+wt-D.bolt.len/2),rod(4,2.8,STEEL(),x,y,zb+wt+1.4,'z',3),block(4.6,.9,.3,'#4a483e',x,y,zb+wt+2.75),block(.9,4.6,.3,'#4a483e',x,y,zb+wt+2.75),ringZ(x,y,zb+wt/2)));
  parts.WN=at((x,y)=>{const g=group('',ring3(3.8,D.bolt.d/2,4.4,BRASS(),0,0,-2.2),...[-1,1].map(s=>{const w=slab([[3.3*s,-1],[3.3*s,-4],[9.5*s,-9],[10*s,-6.5],[7*s,-1.2]],1.6,BRASS());w.rotation.x=Math.PI/2;return w}));const o=group('',g,ring3(D.washer.r,D.bolt.d/2+.15,wt,STEEL(),0,0,wt/2));o.position.set(x,y,-zb-wt);return o});
  // 마개와 테이프. 원점은 안쪽 끝면
  const s=D.stop,t=D.tape,S=[],each=(f)=>group('',...D.N.map((o,i)=>{const g=group('',f());g.position.set(o.x,-o.L,0);(S[i]??=[]).push(g);return g}));
  parts.ST=each(()=>rod(s.d/2,s.len,DOWEL,0,-s.len/2,0,'y'));
  parts.TP=each(()=>Y(ring3(a-.05,s.d/2,t.w,PTFE),-t.from-t.w/2));
  // 공기 기둥: 얇은 판 14개. 작동 중인 관에만 나타난다
  const NA=14,air=Array.from({length:NA},()=>{const m=rod(a-.6,.7,mat('#e0241c',{emissive:'#e0241c',emissiveIntensity:.6}),0,0,0,'y');m.castShadow=false;return m}),extra=new THREE.Group(),col=new THREE.Group();col.add(...air);extra.add(col);
  let lit=false;const up=col.updateMatrixWorld;col.updateMatrixWorld=function(f){const h=['P1','P8','ST'].map(k=>parts[k].parent);col.visible=lit&&h.every(p=>p&&p.visible&&p.position.length()<.5);up.call(this,f)};
  return{parts,params:{},extra,pose(q){
    q=Math.max(0,q);const W=2.4,n=Math.floor(q/W)%8,u=q%W,o=D.N[n],ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};lit=q>0;
    // 처음 0.9초: 마개를 7mm 밖에서 설계 위치로 밀어 넣는다. 그다음 공기 기둥이 진동한다
    const d=q>0?7*(1-ease((u-.15)/.7))*ease(u/.12):0;
    S.forEach((g,i)=>g.forEach(m=>m.position.y=-D.N[i].L-(i===n?d:0)));
    const L=o.L+d,Le=L+SND.END*a,amp=u>.9?4.2*ease((u-.9)/.2)*ease((W-u)/.2)*Math.sin((u-.9)*22):0;
    air.forEach((m,j)=>{const y=(j+.5)/NA*L;m.position.set(o.x,-y-amp*Math.sin(Math.PI/2*(L-y)/Le),0)})}};
}
