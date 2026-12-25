// 전자 오르간을 상자에 넣은 모습. 건반은 앞판에 붙인 구리 테이프다.
function organBuild(S){
  const X=box3(S,{w:236,h:128,d:42,r:12,color:'#e0a81c',side:'#b8322b',holes:holeGrid(-74,26,5,6,2)}),{shell,front,C,F,tag}=X;
  for(const x of[-85,85])shell.add(block(26,4,34,'#22211a',x,-66,-19));
  const B=board3d(PARTS,LAYOUT);B.group.position.set(56,8,-34);shell.add(B.group);
  const bat=group('BT1',block(64,60,3,'#22211a',-66,6,-38),block(64,2,14,'#22211a',-66,36,-31),block(64,2,14,'#22211a',-66,-24,-31));
  for(let i=0;i<4;i++){const x=-89.5+i*15.6,up=i%2?1:-1;bat.add(rod(7,48,'#2b2b2b',x,6,-29,'y'),rod(7.06,15,mat('#c98a2d',METAL),x,6+up*16.5,-29,'y'),rod(2.6,2,mat('#cfd0d0',METAL),x,6+up*25,-29,'y'))}shell.add(bat);
  const sp=speaker3(30,18);sp.position.set(-74,26,-3);front.add(sp,mesh(new THREE.TorusGeometry(32,1.5,10,60),mat('#22211a'),-74,26,3));
  // 건반: 낮은 도가 왼쪽
  const keys=group('KB1',plate(212,46,1.2,4,mat('#fffdf4'),0,-37,3));
  '도레미파솔라시도'.split('').forEach((n,i)=>{const x=-91+i*26,l=label3(n,10,9,{bg:'#fffdf4',size:80});l.position.set(x,-52.5,4.4);keys.add(block(20,28,.5,mat('#c5662a',{metalness:.6,roughness:.35}),x,-32,4.4),l)});front.add(keys);
  // 펜은 앞판 위 고리에 걸어 둔다
  front.add(group('PEN1',rod(3,62,'#0e6f6a',34,48,8,'x'),rod(2.2,12,mat('#cfd0d0',METAL),-3,48,8,'x',1),block(4,10,8,'#22211a',22,48,5),block(4,10,8,'#22211a',52,48,5)));
  const vol=knob3(11,10,'VR1');vol.position.set(-18,14,3);front.add(vol,group('VR1',rod(8.5,9,mat('#8d8f90',METAL),-18,14,-6),block(13,9,1.6,'#7a4b22',-18,4,-6)));
  front.add(group('SW1',block(16,7,2,'#22211a',94,20,3.6),block(5,4.5,3,'#d8d4c4',91,20,5.4),block(18,7,7,mat('#8d8f90',METAL),94,20,-4)));
  const T={'BT1.+':F(97,20,-8),'BT1.-':C(-42,36,-24),'SP1.+':F(-62,4,-8),'SP1.-':F(-66,2,-8),'VR1.1':F(-13,0,-6),'VR1.2':F(-18,0,-6),'VR1.3':F(-23,0,-6),'PEN1.1':F(66,48,5)};
  for(let i=1;i<=8;i++)T['KB1.'+i]=F(-91+(i-1)*26,-17,-2);
  return{front,floor:-68,edge:8,open:X.open,wires:X.wires(B,LAYOUT,PARTS,T,()=>[[C(-89,36,-24)(),F(91,20,-8)(),'#d3271f',.7,F(91,20,-18)()]]),
   tags:[...B.tags,tag('SP1','스피커',F(-74,26,-18)),tag('KB1','구리 테이프 건반',F(0,-28,-4)),tag('VR1','볼륨',F(-18,18,-12)),tag('PEN1','펜',F(50,52,-4)),tag('SW1','전원 스위치',F(94,14,-10)),tag('BT1','AA 건전지 4개',C(-66,6,-18)),{ref:'U1',text:'기판',at:C(60,30,-22),set:'case'}]};
}
function organ3d(el,pick){viewer3d(el,{pick,start:'done',build:organBuild,
 views:{done:{target:[0,0,0],from:[-90,60,480],open:0},open:{target:[108,0,20],from:[-50,130,560],open:1},board:{target:[56,8,-32],from:[-12,-62,150],open:1}}})}
