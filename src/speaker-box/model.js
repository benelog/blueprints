// 스피커 상자의 3D 모형. 앞면이 +z를 향한다. 치수는 data.js의 D에서 읽는다.
// pose(q)는 100Hz, 상자의 공명 주파수, 35Hz를 차례로 넣었을 때 진동판과 포트 공기의 움직임을 보여 준다. 크기와 위상은 SPK.solve의 결과이고, 진동판은 2.5배, 포트는 0.5배로 그린다.
function boxBuild(){
  const MDF=mat('#c69a63',{roughness:.9}),SEE=mat('#c69a63',{transparent:true,opacity:.24,depthWrite:false}),PLY=mat('#d8b578',{roughness:.85}),PLY2=mat('#c7a265',{roughness:.88}),PVC=mat('#8397a3',{roughness:.5}),FELT=mat('#e9e7dc',{roughness:1}),THIN=mat('#e9e7dc',{transparent:true,opacity:.3,depthWrite:false}),FOAM=mat('#35342c',{roughness:1}),BLK=mat('#24231d',{roughness:.7}),ALU=mat('#3b3d40',{metalness:.4,roughness:.4}),RUB=mat('#17160f',{roughness:.95}),MAG=mat('#8a8d90',METAL),parts={};
  const{W,H,T,t,ply,spk:s,port:p,term:m}=D,back=-T,z0=-2*ply,zc=z0-D.di/2,FY=s.y,g0=D.gasket.tc;
  const hole=(P,x=0,y=0)=>{const h=new THREE.Path();[...P].reverse().forEach(([a,b],i)=>i?h.lineTo(a+x,b+y):h.moveTo(a+x,b+y));h.closePath();return h};
  // 두께 방향이 z인 판. 앞면이 z에 온다
  const board=(sh,d,mt,z)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:32});g.translate(0,0,z-d);return mesh(g,mt)};
  const rect=(w,h,holes)=>{const r=shapeOf([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]]);r.holes=holes;return r};
  parts.BK=group('',board(rect(W,H,[-1,1].map(k=>circleHole(k*m.x,m.y,m.hole/2))),t,MDF,back+t));
  const side=(k,mt)=>{const b=block(t,H,D.di,mt,k*(W/2-t/2),H/2,zc);if(mt===SEE)b.castShadow=false;return group('',b)};
  parts.SL=side(-1,MDF);parts.SR=side(1,SEE);parts.TU=group('',block(D.wi,t,D.di,MDF,0,H-t/2,zc));parts.TD=group('',block(D.wi,t,D.di,MDF,0,t/2,zc));
  const pil=()=>D.scr.map(([x,y])=>circleHole(x,FY+y,D.pilot/2)),ph=()=>circleHole(0,p.y,p.hole/2);
  parts.FI=group('',board(rect(W,H,[hole(D.clover,0,FY),ph(),...pil()]),ply,PLY2,-ply));
  parts.FO=group('',board(rect(W,H,[hole(D.ring,0,FY),ph(),...pil()]),ply,PLY,0));
  parts.PT=group('',ring3(p.od/2,p.id/2,p.L,PVC,0,p.y,-p.L/2));
  const f=D.felt,fz=back+t;parts.WD=group('',block(112,f.h,f.t,FELT,0,f.y,fz+f.t/2),...[-1,1].map(k=>block(f.t,f.h,f.d,k>0?THIN:FELT,k*(D.wi/2-f.t/2),f.y,fz+f.t+f.d/2)));
  {const sh=shapeOf(D.flange.map(([x,y])=>[x,y+FY]));sh.holes=[hole(D.ring,0,FY),...D.scr.map(([x,y])=>circleHole(x,y+FY,s.hole/2))];parts.GK=group('',board(sh,g0,FOAM,g0))}
  // 유닛: 원점은 테두리의 뒷면 가운데
  const U=new THREE.Group(),cone=new THREE.Group(),lathe=(P,mt,seg=64)=>{const o=mesh(new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(...q)),seg),mt);o.rotation.x=Math.PI/2;return o},DS={side:THREE.DoubleSide};
  {const sh=shapeOf(D.flange);sh.holes=[circleHole(0,0,37),...D.scr.map(([x,y])=>circleHole(x,y,s.hole/2))];U.add(board(sh,s.ft,BLK,s.ft))}
  U.add(ring3(37.9,36.9,2.5,BLK,0,0,-1.25));
  // 창이 있는 테두리. 살 네 개가 변의 가운데 방향에 있고, 단자가 달린 아래쪽 살이 넓다
  for(const[a,w]of[[0,11],[90,11],[180,11],[270,24]]){const q=new THREE.Shape(),c=a*Math.PI/180,d=w*Math.PI/180;q.absarc(0,0,37.9,c-d,c+d,false);q.absarc(0,0,36.9,c+d,c-d,true);q.closePath();const g=new THREE.ExtrudeGeometry(q,{depth:13.5,bevelEnabled:false,curveSegments:12});g.translate(0,0,-16);U.add(mesh(g,BLK))}
  U.add(ring3(37.9,30.4,2.6,BLK,0,0,-17.3),ring3(30.4,29.4,10.6,BLK,0,0,-23.8),ring3(29.5,12,1.4,BLK,0,0,-29.6),ring3(s.magnet/2,5,s.rear-30.3,MAG,0,0,-(s.rear+30.3)/2));
  U.add(...[-1,1].flatMap(k=>[block(8,1.2,17.3,BRASS(),k*11,-(s.tab.y-.7),-(s.tab.z[0]+s.tab.z[1])/2)]),block(30,.7,8,BLK,0,-37.9,-9));
  // 진동판과 엣지: 명세서의 단면대로 가운데가 9mm 들어간 접시 모양
  cone.add(lathe([[0,-9],[5,-8.9],[9,-8.1],[15,-5.8],[20,-3.4],[23.5,-1.3],[26.5,1.3]],mat('#3b3d40',{metalness:.4,roughness:.4,...DS})),lathe(Array.from({length:13},(_,i)=>{const a=Math.PI*(1-i/12);return[31.6+5.2*Math.cos(a),1.3+4.6*Math.sin(a)]}),mat('#1b1a15',{roughness:.85,...DS})),ring3(12.4,11.6,14,mat('#b98a3a'),0,0,-15));
  U.add(cone);U.position.set(0,FY,g0);parts.SP=group('',U);
  const hz=g0+s.ft;parts.SC=group('',...D.scr.map(([x,y])=>group('',rod(D.screw.d/2,D.screw.len,STEEL(),x,y+FY,hz-D.screw.len/2),rod(3.4,2,STEEL(),x,y+FY,hz+1,'z',2.4),block(3.6,.8,.3,'#4a483e',x,y+FY,hz+2.02),block(.8,3.6,.3,'#4a483e',x,y+FY,hz+2.02))));
  // 단자: 안쪽부터 머리, 고리 단자, 와셔, 뒤판, 와셔, 너트, 와셔 두 장, 나비너트
  const zi=back+t;parts.TM=group('',...[-1,1].map(k=>{const x=k*m.x,y=m.y,w=z=>ring3(4.5,2.1,.8,BRASS(),x,y,z),n=nut3(4,x,y,back-.8-1.6);const wing=group('',ring3(3.8,2,4.4,BRASS()),...[-1,1].map(q=>{const a=slab([[3.2*q,-1.2],[3.2*q,2],[9*q,5],[9.6*q,2.6],[6.6*q,-1.2]],1.6,BRASS());a.rotation.x=-Math.PI/2;return a}));wing.position.set(x,y,back-4-1.8-2.2);
    return group('',rod(2,m.len,BRASS(),x,y,zi+1.6-m.len/2),rod(4,2.6,BRASS(),x,y,zi+1.6+1.3,'z',3),w(zi+.4),w(back-.4),n,w(back-4.4),w(back-5.4),wing,ring3(5.4,4.5,.9,k<0?'#c8201c':'#24231d',x,y,back-.45))}));
  // 단자의 극: 뒤에서 볼 때 오른쪽(앞에서 볼 때 왼쪽)이 +
  parts.WR=group('',...[-1,1].map(k=>{const c=k<0?'#d3271f':'#3a382f',x=k*m.x;return group('',ring3(4,2.1,.8,BRASS(),x,m.y,zi+1.2),tube([V3(x,m.y+4,zi+1.4),V3(x,m.y+9,zi+7),V3(k*20,78,-128),V3(k*20,83,-80),V3(k*14,90,-42),V3(k*11,FY-s.tab.y+.4,-24)],1.3,mat(c)),rod(2,7,mat(c),k*11,FY-s.tab.y+.7,-25))}));
  parts.FT=group('',...[-1,1].flatMap(k=>D.foot.z.map(z=>rod(D.foot.d/2,D.foot.h,RUB,k*D.foot.x,-D.foot.h/2,z,'y',D.foot.d/2-1))));
  {const g=group('',rod(D.plug.d/2,D.plug.len,mat('#d9a75a',{roughness:.8}),0,0,0),ring3(p.id/2,D.plug.d/2,D.plug.ins-3,FOAM,0,0,-D.plug.len/2+(D.plug.ins-3)/2+1));g.position.set(30,H+p.id/2,-45);parts.PL=g}
  // 포트 안의 공기: 얇은 판 여덟 개. 작동할 때만 나타난다
  const NA=8,red=mat('#e0241c',{emissive:'#e0241c',emissiveIntensity:.55,transparent:true,opacity:.8}),air=Array.from({length:NA},()=>{const o=rod(p.id/2-1,1,red,0,p.y,0);o.castShadow=false;return o}),extra=new THREE.Group(),col=new THREE.Group();col.add(...air);extra.add(col);
  let lit=false;const up=col.updateMatrixWorld;col.updateMatrixWorld=function(f){const h=parts.PT.parent;col.visible=lit&&!!h&&h.visible&&h.position.length()<.5;up.call(this,f)};
  const V=D.volt(D.Prms),M=[100,D.fb,35].map(f=>{const r=SPK.solve(f,D.u,D.box.vented,{V});return{c:r.x*2.5,a:r.v*1000/(2*Math.PI*f)*.5,dp:r.dp}}),SEG=3.6;
  return{parts,params:{},extra,pose(q){q=Math.max(0,q);lit=q>0;const u=q%SEG,k=M[Math.floor(q/SEG)%3],env=lit?Math.min(1,u/.4,(SEG-u)/.4):0,ph=u*7;
    cone.position.z=k.c*env*Math.cos(ph);air.forEach((o,i)=>o.position.z=-(i+.5)/NA*p.L+k.a*env*Math.cos(ph+k.dp))}};
}
