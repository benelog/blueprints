// AM 라디오를 상자에 넣은 모습. 바깥 부품의 자리와 단자 위치를 정한다.
function radioBuild(S){
  const RED='#c8201c',shell=new THREE.Group(),door=door3(S,103,30),front=door.front,F=door.at;S.add(shell);
  // 뒤판과 옆판
  const ring=roundRect(206,120,14);const hole=new THREE.Path(roundRect(200,114,11).getPoints(16).reverse());ring.holes=[hole];
  shell.add(mesh(new THREE.ExtrudeGeometry(ring,{depth:60,bevelEnabled:false,curveSegments:16}),mat('#a81a16'),0,0,-31),plate(206,120,3,14,mat('#8f1512'),0,0,-34));
  shell.add(tube([V3(-55,58,0),V3(-52,76,0),V3(-30,80,0),V3(30,80,0),V3(52,76,0),V3(55,58,0)],3,mat('#22211a')));
  for(const x of[-80,80])shell.add(block(24,4,40,'#22211a',x,-62,-2));
  // 기판
  const B=board3d(PARTS,LAYOUT);B.group.position.set(48,-10,-22);shell.add(B.group);
  // 페라이트 안테나와 코일
  const coil=group('L1',rod(5,100,mat('#3b3a36',{roughness:.75}),46,45,-12,'x'),rod(5.7,36,'#efe3c2',46,45,-12,'x'),...Array.from({length:44},(_,i)=>{const t=mesh(new THREE.TorusGeometry(6,.36,6,28),mat('#b8622b',{metalness:.5,roughness:.4}),29.5+i*.76,45,-12);t.rotation.y=Math.PI/2;return t}));
  for(const x of[4,88])coil.add(block(5,18,14,'#d9d3bf',x,47,-22));shell.add(coil);
  // AA 건전지 4개
  const bat=group('BT1',block(64,60,3,'#22211a',-58,-25,-28),block(64,2,14,'#22211a',-58,4,-21),block(64,2,14,'#22211a',-58,-54,-21));
  for(let i=0;i<4;i++){const x=-81.5+i*15.6,up=i%2?1:-1;bat.add(rod(7,48,'#2b2b2b',x,-25,-19,'y'),rod(7.06,15,mat('#c98a2d',METAL),x,-25+up*16.5,-19,'y'),rod(2.6,2,mat('#cfd0d0',METAL),x,-25+up*25,-19,'y'))}
  shell.add(bat);
  // 앞판
  const grille=[];for(let r=0;r<5;r++){const n=r?r*6:1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;grille.push(circleHole(-55+Math.cos(a)*r*6.4,Math.sin(a)*r*6.4,2.3))}}
  front.add(plate(206,120,3,14,mat(RED),0,0,0,grille));
  const rim=mesh(new THREE.TorusGeometry(35,1.6,10,64),mat('#22211a'),-55,0,3);front.add(rim);
  const X=f=>-38+Math.log(f/520)/Math.log(1760/520)*76;
  const dial=label3('',92,34,{draw(x,W,H){x.fillStyle='#fff6d6';x.fillRect(0,0,W,H);x.fillStyle='#17160f';x.font='700 44px sans-serif';x.fillRect(W/2-39*12,H*.62,78*12,5);for(const f of[531,700,900,1200,1602]){x.fillText(f,W/2+X(f)*12,H*.3);x.fillRect(W/2+X(f)*12-3,H*.45,6,H*.17)}x.font='34px sans-serif';x.fillText('kHz',W/2,H*.83)}});
  dial.position.set(44,28,3.2);front.add(dial,block(1.4,30,.8,RED,44+X(711),28,3.8));
  const vol=knob3(12,11,'VR1');vol.position.set(14,-24,3);const tune=knob3(17,12,'VC1');tune.position.set(68,-24,3);front.add(vol,tune);
  front.add(group('SW1',block(16,7,2,'#22211a',41,-46,3.6),block(5,4.5,3,'#d8d4c4',38,-46,5.4),block(18,7,7,mat('#8d8f90',METAL),41,-46,-4)));
  const sp=speaker3(33,24);sp.position.set(-55,0,-3);front.add(sp);
  front.add(group('VR1',rod(8.5,9,mat('#8d8f90',METAL),14,-24,-6),block(13,9,1.6,'#7a4b22',14,-34,-6)));
  front.add(group('VC1',block(20,20,12,mat('#e9e7db',{transparent:true,opacity:.92}),68,-24,-7),block(16,16,.8,'#cfcab2',68,-24,-13.4)));
  // 단자 위치. F: 앞판에 붙은 것, C: 상자에 붙은 것
  const C=(x,y,z)=>()=>shell.localToWorld(V3(x,y,z));
  const T={'BT1.+':F(44,-46,-8),'BT1.-':C(-34,4,-14),'L1.b':C(29,39,-12),'L1.a':C(63,39,-12),'VC1.G':F(68,-13,-9),'VC1.A':F(62,-13,-9),'VR1.1':F(19,-38,-6),'VR1.2':F(14,-38,-6),'VR1.3':F(9,-38,-6),'SP1.+':F(-42,-22,-9),'SP1.-':F(-42,-17,-9)};
  for(const k of["BT1.+","VC1.G","VC1.A","VR1.1","VR1.2","VR1.3","SP1.+","SP1.-"])T[k].f=1;
  const col={BT1:'#3a382f',L1:'#b8622b',VC1:'#0e8a84',VR1:'#7a48b8',SP1:'#8a5a2b'};
  const tag=(ref,text,at)=>({ref,text,at,set:'case'});
  const pre=t=>t.f?front.localToWorld(front.worldToLocal(t()).add(V3(0,0,-10))):null; // 앞판 단자에서는 뒤쪽으로 뻗는다
  return{T,front,floor:-64,edge:12,open:door.open,
   wires:()=>[...LAYOUT.filter(c=>c.k==='ext').map(c=>{const k=Object.keys(c.p)[0],a=B.hole(c.p[k]);return[a,T[c.ref+'.'+k](),c.ref==='BT1'&&k==='+'?'#d3271f':col[c.ref],c.ref==='L1'?.35:.7,pre(T[c.ref+'.'+k])]}),[C(-81,4,-14)(),F(38,-46,-8)(),'#d3271f',.7,F(38,-46,-18)()]],
   tags:[...B.tags,tag('SP1','스피커',F(-55,0,-20)),tag('VR1','볼륨',F(14,-20,-14)),tag('VC1','바리콘',F(68,-20,-16)),tag('SW1','전원 스위치',F(41,-48,-10)),tag('L1','페라이트 안테나',C(46,54,-8)),tag('BT1','AA 건전지 4개',C(-58,-25,-8)),{ref:'U2',text:'기판',at:C(60,12,-12),set:'case'}]};
}

function radio3d(el,pick){
viewer3d(el,{pick,start:'open',
 views:{done:{target:[0,0,0],from:[-150,95,420],open:0},open:{target:[92,-2,40],from:[-55,130,490],open:1},board:{target:[48,-10,-20],from:[-12,-62,150],open:1}},build:radioBuild});
}
