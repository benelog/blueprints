// 금속 탐지기. 손잡이 위에 회로 상자, 아래 끝에 코일이 있다.
function detectorBuild(S){
  const X=box3(S,{w:104,h:166,d:42,r:12,color:'#3f7d3a',side:'#2c5729',holes:holeGrid(0,58,3,3.6,1.2)}),{shell,front,C,F,tag}=X;
  const B=board3d(PARTS,LAYOUT);B.group.rotation.z=Math.PI/2;B.group.position.set(14,-34,-34);shell.add(B.group);
  const ex=-28,ey=38,ez=-36,{esp,pin}=esp32Board(ex,ey,ez);shell.add(esp);
  shell.add(group('BT1',plate(26,70,12,4,mat('#e9e7db'),32,46,-41)));
  shell.add(tube([V3(ex,ey-28,ez+3),V3(ex,ey-36,ez+4),V3(4,-2,ez+8),V3(32,4,-34),V3(32,11,-35)],1.6,mat('#22211a')));
  // 손잡이와 코일
  const wood=mat('#b98149',{roughness:.8});
  shell.add(rod(9,60,wood,0,112,-22,'y'),rod(9,70,wood,0,-118,-22,'y'));
  const cy=-196,coil=group('L1',mesh(new THREE.CylinderGeometry(58,58,7,64),mat('#e9e2cf'),0,cy,-22));coil.children[0].rotation.x=Math.PI/2;
  for(let i=0;i<7;i++)coil.add(mesh(new THREE.TorusGeometry(50,.7,8,80),mat('#b8622b',{metalness:.5,roughness:.4}),0,cy,-18.6+(i%2)*1.1),mesh(new THREE.TorusGeometry(48+i*.8,.55,8,80),mat('#c5702f',{metalness:.5,roughness:.4}),0,cy,-18));
  shell.add(coil);
  // 앞판
  front.add(group('BZ1',rod(12,4,'#17160f',0,58,-3)));
  front.add(group('LED1',rod(4.4,1.8,'#17160f',-22,20,3.6),mesh(new THREE.SphereGeometry(3.6,20,14),mat('#ff2a20',{emissive:'#c01008',emissiveIntensity:.8}),-22,20,4.6)));
  front.add(group('SW1',rod(8,2.4,'#17160f',22,20,3.6),rod(6,3,'#ffd21f',22,20,5.6)));
  const l=label3('',72,16,{bg:'#ffd21f',draw(x,W,H){x.fillStyle='#ffd21f';x.fillRect(0,0,W,H);x.fillStyle='#17160f';x.font='700 72px sans-serif';x.fillText('금속 탐지기',W/2,H*.52)}});l.position.set(0,-30,3.3);front.add(l);
  const T={'L1.1':C(-3,-80,-22),'L1.2':C(3,-80,-22),'BZ1.+':F(5,52,-6),'BZ1.-':F(-5,52,-6)};for(const n in pin)T['U1.'+n]=C(...pin[n]);
  const W=X.wires(B,LAYOUT,PARTS,T,()=>[[C(-3,-80,-22)(),C(-11,cy+48,-16)(),'#b8622b',.6],[C(3,-80,-22)(),C(11,cy+48,-16)(),'#b8622b',.6]]);
  return{front,floor:-262,edge:8,open:X.open,wires:W,
   tags:[...B.tags,tag('L1','탐지 코일',C(0,cy,-14)),tag('U1','ESP32',C(ex,ey+12,-26)),tag('BT1','보조배터리',C(32,50,-26)),tag('BZ1','부저',F(0,58,-8)),{ref:'Q1',text:'기판',at:C(16,-24,-20),set:'case'}]};
}
function detector3d(el,pick){viewer3d(el,{pick,start:'done',build:detectorBuild,
 views:{done:{target:[0,-52,-10],from:[-280,130,700],open:0},open:{target:[44,-50,10],from:[-80,130,760],open:1},board:{target:[14,-34,-32],from:[-26,-60,205],open:1}}})}
