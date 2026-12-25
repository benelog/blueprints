// 퀴즈 버저를 상자에 넣은 모습. 참가자 버튼과 LED는 앞판에, 회로는 상자 바닥의 브레드보드에 있다.
function buzzerBuild(S){
  const X=box3(S,{w:210,h:128,d:56,r:12,color:'#fff0b8',side:'#17436b',holes:holeGrid(0,38,3,4.2,1.7)}),{shell,front,C,F,tag}=X;
  for(const x of[-75,75])shell.add(block(26,4,46,'#22211a',x,-66,-28));
  const B=board3d(PARTS,LAYOUT);B.group.position.set(28,-6,-47.4);shell.add(B.group);
  shell.add(group('J1',block(16,18,1.6,'#1f221f',-88,-34,-54),block(9,8.9,3.4,mat('#c3c6c8',METAL),-94,-34,-51.6)),tube([V3(-103,-34,-51.6),V3(-118,-34,-52),V3(-136,-50,-52),V3(-160,-66,-30)],2,mat('#22211a')));
  const push=(ref,x,y,r,c)=>front.add(group(ref,rod(r+4,4,'#22211a',x,y,5),rod(r,9,c,x,y,9,'z',r*.94),rod(r-1,r>8?18:12,'#33312a',x,y,r>8?-9:-6),block(1,5,5,mat('#d9b64a',METAL),x-5,y,r>8?-20:-14),block(1,5,5,mat('#d9b64a',METAL),x+5,y,r>8?-20:-14)));
  push('SW1',-62,-18,13.5,'#d3271f');push('SW2',62,-18,13.5,'#1f6fd1');push('SW3',0,-34,6,'#0e8a84');
  const lamp=(ref,x,c)=>{const e=mat(c,{emissive:c,emissiveIntensity:.45,roughness:.25});front.add(group(ref,rod(4.6,2,'#22211a',x,34,4),rod(2.5,4,e,x,34,6),mesh(new THREE.SphereGeometry(2.5,20,14),e,x,34,8),rod(3,5,'#33312a',x,34,-3),rod(.3,14,mat('#b9babb',METAL),x-1.3,34,-10),rod(.3,14,mat('#b9babb',METAL),x+1.3,34,-10)))};
  lamp('LED1',-62,'#e02a24');lamp('LED2',62,'#e0a800');
  front.add(group('BZ1',rod(12,9,'#17160f',0,38,-5),rod(.4,8,mat('#b9babb',METAL),-3.8,38,-12),rod(.4,8,mat('#b9babb',METAL),3.8,38,-12)));
  for(const[t,x,y,w,h,z]of[['A',-62,12,14,12,110],['B',62,12,14,12,110],['초기화',0,-20,24,7,58]]){const l=label3(t,w,h,{bg:'#fff0b8',size:z});l.position.set(x,y,3.2);front.add(l)}
  const T={'J1.+':C(-81,-28,-53),'J1.-':C(-81,-40,-53),'SW1.1':F(-67,-18,-23),'SW1.2':F(-57,-18,-23),'SW2.1':F(57,-18,-23),'SW2.2':F(67,-18,-23),'SW3.1':F(-5,-34,-17),'SW3.2':F(5,-34,-17),
    'LED1.A':F(-63.3,34,-17),'LED1.K':F(-60.7,34,-17),'LED2.A':F(60.7,34,-17),'LED2.K':F(63.3,34,-17),'BZ1.-':F(-3.8,38,-16),'BZ1.+':F(3.8,38,-16)};
  return{front,floor:-68,edge:8,open:X.open,wires:X.wires(B,LAYOUT,PARTS,T),
    tags:[...B.tags,tag('SW1','A 버튼',F(-62,-18,-14)),tag('SW2','B 버튼',F(62,-18,-14)),tag('SW3','초기화 버튼',F(0,-34,-10)),tag('LED1','A LED',F(-62,34,-8)),tag('LED2','B LED',F(62,34,-8)),tag('BZ1','부저',F(0,38,-8)),tag('J1','USB-C 전원',C(-88,-22,-48)),{ref:'U1',text:'기판',at:C(28,8,-38),set:'case'}]};
}
function buzzer3d(el,pick){viewer3d(el,{pick,start:'done',build:buzzerBuild,
 views:{done:{target:[0,0,0],from:[-90,90,440],open:0},open:{target:[96,0,10],from:[-50,130,560],open:1},board:{target:[28,-6,-46],from:[-10,-62,160],open:1}}})}
