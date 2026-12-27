// 탁상 선풍기. 아래 상자에 회로를 넣고 위에 모터와 날개를 세운다.
function fanBuild(S){
  const X=box3(S,{w:150,h:78,d:62,r:12,color:'#e3decb',side:'#0f6f7c'}),{shell,front,C,F,tag}=X;
  for(const x of[-50,50])shell.add(block(26,4,56,'#22211a',x,-41,-30));
  const B=board3d(PARTS,LAYOUT);B.group.position.set(22,0,-54);shell.add(B.group);
  shell.add(group('J1',block(14,18,1.6,'#1f221f',-62,-14,-56),block(9,7.4,3.4,mat('#c3c6c8',METAL),-66,-14,-53.6)));
  shell.add(tube([V3(-72,-14,-53.6),V3(-96,-18,-54),V3(-120,-38,-50),V3(-160,-39,-10)],2,mat('#22211a')));
  // 기둥, 모터, 날개, 보호망
  shell.add(rod(7,64,'#0f6f7c',0,70,-32,'y',5.5),block(34,5,34,'#0b5560',0,41,-32));
  const hy=112,hz=-22;
  shell.add(group('M1',rod(12.5,26,mat('#c3c6c8',METAL),0,hy,hz-8),rod(13.4,8,'#22211a',0,hy,hz-20),rod(1,14,mat('#e2e3e3',METAL),0,hy,hz+11),block(2,5,3,mat('#d9b64a',METAL),-6,hy,hz-25),block(2,5,3,mat('#d9b64a',METAL),6,hy,hz-25)));
  const blade=group('FAN1',rod(8,9,'#e8542f',0,0,0,'z',6.5));
  for(let k=0;k<4;k++){const s=new THREE.Shape();s.moveTo(-4,5);s.bezierCurveTo(-20,18,-20,42,-2,45);s.bezierCurveTo(14,44,14,20,4,5);const m=mesh(new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:14}),mat('#ff7a4d',{side:THREE.DoubleSide}));const g=group('',m);m.rotation.y=.42;g.rotation.z=k*Math.PI/2;blade.add(g)}
  blade.position.set(0,hy,hz+18);shell.add(blade);
  const cage=new THREE.Group(),wireM=mat('#e9eef0',{metalness:.4,roughness:.4});
  for(const[r,z,t]of[[56,18,1.6],[56,4,1.6],[40,29,.7],[22,33,.7],[9,34,1.4]]){const m=mesh(new THREE.TorusGeometry(r,t,8,64),wireM,0,hy,hz+z);cage.add(m)}
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2,p=(r,z)=>V3(Math.cos(a)*r,hy+Math.sin(a)*r,hz+z);cage.add(tube([p(8,34),p(22,33),p(40,29),p(52,23),p(56,18),p(56,4),p(42,-8),p(14,-14)],.55,wireM))}
  shell.add(cage);
  // 앞판
  const kn=knob3(15,12,'VR1');kn.position.set(-28,2,3);front.add(kn,group('VR1',rod(8.5,9,mat('#8d8f90',METAL),-28,2,-6),block(13,9,1.6,'#7a4b22',-28,-8,-6)));
  const l=label3('약    바람    강',50,8,{bg:'#e3decb',size:72});l.position.set(-28,-24,3.2);front.add(l);
  front.add(group('SW1',block(16,7,2,'#22211a',38,2,3.6),block(5,4.5,3,'#d8d4c4',35,2,5.4),block(18,7,7,mat('#8d8f90',METAL),38,2,-4)));
  const T={'J1.+':F(41,2,-8),'J1.-':C(-56,-18,-54),'VR1.1':F(-23,-12,-6),'VR1.2':F(-28,-12,-6),'VR1.3':F(-33,-12,-6),'M1.+':C(6,hy,hz-26),'M1.-':C(-6,hy,hz-26)};
  const mid=C(0,44,-40),W=X.wires(B,LAYOUT,PARTS,T,()=>[[C(-56,-10,-54)(),F(35,2,-8)(),'#d3271f',.7,F(35,2,-18)()]]);
  return{front,floor:-43,edge:8,open:X.open,blade,
   wires:()=>W().flatMap(w=>w[1].y>90?[[w[0],mid(),w[2],.7],[mid(),w[1],w[2],.7,w[1].clone().add(V3(0,-8,-6))]]:[w]),
   tags:[...B.tags,tag('M1','모터',C(0,hy,hz-14)),tag('FAN1','부드러운 날개',C(24,hy+30,hz+20)),tag('VR1','속도 조절',F(-28,6,-12)),tag('SW1','전원 스위치',F(38,-4,-10)),tag('J1','USB-C 전원',C(-62,-6,-50)),{ref:'U1',text:'기판',at:C(26,14,-44),set:'case'}]};
}
function fan3d(el,pick){viewer3d(el,{pick,start:'done',build:fanBuild,
 views:{done:{target:[0,62,-20],from:[-190,70,470],open:0},open:{target:[56,60,0],from:[-60,130,560],open:1},board:{target:[22,0,-52],from:[-12,-62,150],open:1}}})}
