// 블루투스 스피커를 상자에 넣은 모습
function speakerBuild(S){
  const X=box3(S,{w:270,h:116,d:70,r:16,color:'#2b2a26',side:'#8a5a2b',holes:[...holeGrid(-86,4,5,6.2,2.1),...holeGrid(86,4,5,6.2,2.1)]}),{shell,front,C,F,tag}=X;
  for(const x of[-96,96])shell.add(block(28,4,56,'#17160f',x,-60,-34));
  const B=board3d(PARTS,LAYOUT);B.group.position.set(16,-22,-62);shell.add(B.group);
  const ex=-70,ey=10,ez=-66,{esp,pin}=esp32Board(ex,ey,ez);shell.add(esp);
  shell.add(group('J1',block(18,14,1.6,'#1f221f',104,-38,-64),block(7.4,9,3.4,mat('#c3c6c8',METAL),104,-46,-61.6)));
  shell.add(tube([V3(104,-52,-61.6),V3(104,-58,-66),V3(120,-58,-90),V3(180,-58,-96)],2,mat('#22211a')));
  for(const[r,x]of[['SP1',-86],['SP2',86]]){const s=speaker3(34,24,r);s.position.set(x,4,-3);front.add(s,mesh(new THREE.TorusGeometry(37,2,10,64),mat('#c98a2d',METAL),x,4,3))}
  const kn=knob3(15,13,'VR1');kn.position.set(0,-14,3);front.add(kn,group('VR1',rod(8.5,9,mat('#8d8f90',METAL),0,-14,-6),block(13,9,1.6,'#7a4b22',0,-24,-6)));
  front.add(group('LED1',rod(3.2,1.6,'#17160f',0,30,3.4),mesh(new THREE.SphereGeometry(2.6,18,12),mat('#2f7be0',{emissive:'#2f7be0',emissiveIntensity:.9}),0,30,4.2)));
  const T={'J1.+':C(100,-32,-61),'J1.-':C(108,-32,-61),'VR1.1':F(5,-28,-6),'VR1.2':F(0,-28,-6),'VR1.3':F(-5,-28,-6),'SP1.+':F(-72,-22,-10),'SP1.-':F(-76,-24,-10),'SP2.+':F(72,-22,-10),'SP2.-':F(76,-24,-10)};
  for(const n in pin)T['U1.'+n]=C(...pin[n]);
  const out=(x,y)=>()=>B.group.localToWorld(V3(x,y,14));
  for(const[r,x]of[['U2',-24.13],['U3',-1.27]]){T[r+'.OUT+']=out(x-2.4,-10.2);T[r+'.OUT-']=out(x+2.4,-10.2)}
  return{front,floor:-62,edge:10,open:X.open,wires:X.wires(B,LAYOUT,PARTS,T),
   tags:[...B.tags,tag('U1','ESP32',C(ex,ey+12,-54)),tag('SP1','왼쪽 스피커',F(-86,4,-22)),tag('SP2','오른쪽 스피커',F(86,4,-22)),tag('VR1','볼륨',F(0,-10,-12)),tag('J1','USB-C 전원',C(104,-34,-58)),{ref:'U2',text:'기판',at:C(24,-2,-50),set:'case'}]};
}
function bt3d(el,pick){viewer3d(el,{pick,start:'open',build:speakerBuild,
 views:{done:{target:[0,0,0],from:[-150,90,540],open:0},open:{target:[124,0,20],from:[-50,170,680],open:1},board:{target:[16,-22,-60],from:[-12,-62,150],open:1}}})}
