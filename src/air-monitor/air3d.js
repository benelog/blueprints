// CO2 측정기를 상자에 넣은 모습
function airBuild(S){
  const X=box3(S,{w:176,h:110,d:44,r:12,color:'#d9d4bf',side:'#1d7a5a',holes:[...holeGrid(52,18,3,5.2,1.7)]}),{shell,front,C,F,tag}=X;
  // 옆면 통풍 구멍과 받침
  for(let i=0;i<5;i++)for(const s of[-1,1])shell.add(block(.6,14,3,'#0f4634',s*88,-6,-10-i*6));
  for(const x of[-60,60])shell.add(block(26,4,36,'#22211a',x,-57,-20));
  const B=board3d(PARTS,LAYOUT);B.group.position.set(40,-22,-36);shell.add(B.group);
  const ex=-52,ey=0,ez=-38,{esp,pin}=esp32Board(ex,ey,ez);shell.add(esp);
  shell.add(group('BT1',block(12,20,7,'#22211a',ex,ey-36,ez+4),tube([V3(ex,ey-44,ez+4),V3(ex,ey-54,ez+4),V3(ex-6,ey-57,-10),V3(-120,-57,30),V3(-150,-57,60)],2,mat('#22211a'))));
  // 화면
  const scr=label3('',24,12.6,{draw(x,W,H){x.fillStyle='#0a0f14';x.fillRect(0,0,W,H);x.fillStyle='#bfe9ff';x.textAlign='left';x.font='700 76px sans-serif';x.fillText('742',10,H*.36);x.font='700 26px sans-serif';x.fillText('ppm',160,H*.5);x.fillText('좋음',222,H*.2);x.font='24px sans-serif';x.fillText('23.4°C   41%',10,H*.84)}});scr.position.set(-34,18,1.9);
  front.add(plate(34,22,1,3,mat('#17160f'),-34,17,3),group('U3',block(27,27,1.2,'#1b3f8a',-34,17,-3),block(26,15,1.6,'#0a0f14',-34,18,-1.6),scr));scr.position.z=4.2;
  front.add(group('U2',block(24,20,1.6,'#5b2a86',52,18,-6),block(10,10,6,mat('#dfe1e2',METAL),52,18,-2.6),block(6,6,.5,'#f7f7f2',52,18,.6)));
  // LED와 버튼 (브레드보드의 같은 부품을 앞판으로 뺀 모습)
  [['LED1','#2fae4e'],['LED2','#e9b800'],['LED3','#ff2a20']].forEach(([r,c],i)=>front.add(group(r,rod(4,2,'#22211a',-56+i*22,-26,3.4),mesh(new THREE.SphereGeometry(3.2,20,14),mat(c,{emissive:c,emissiveIntensity:i?.12:.8,roughness:.3}),-56+i*22,-26,4.4))));
  front.add(group('SW1',rod(6,2.4,'#22211a',52,-26,3.6),rod(4.4,2.6,'#1d7a5a',52,-26,5.4)));
  const T={};for(const n in pin)T['U1.'+n]=C(...pin[n]);
  ['GND','VCC','SCL','SDA'].forEach((n,i)=>T['U3.'+n]=F(-37.8+i*2.54,29,-5));['VDD','GND','SCL','SDA'].forEach((n,i)=>T['U2.'+n]=F(48+i*2.54,7,-8));
  return{front,floor:-59,edge:8,open:X.open,wires:X.wires(B,LAYOUT,PARTS,T,()=>[]),
   tags:[...B.tags,tag('U1','ESP32',C(ex,ey+12,-26)),tag('U3','화면',F(-34,18,-6)),tag('U2','CO₂ 센서',F(52,22,-8)),tag('BT1','USB 전원',C(ex,ey-42,-28)),{ref:'C1',text:'기판',at:C(48,-6,-24),set:'case'}]};
}
function air3d(el,pick){viewer3d(el,{pick,start:'open',build:airBuild,
 views:{done:{target:[0,0,0],from:[-130,80,360],open:0},open:{target:[78,0,20],from:[-40,110,430],open:1},board:{target:[40,-22,-34],from:[-12,-62,150],open:1}}})}
