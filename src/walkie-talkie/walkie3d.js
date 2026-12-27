// 무전기를 상자에 넣은 모습
function walkieBuild(S){
  const BLUE='#1550a8',shell=new THREE.Group(),door=door3(S,42,26),front=door.front,F=door.at;S.add(shell);
  const ring=roundRect(84,192,12);ring.holes=[new THREE.Path(roundRect(78,186,9).getPoints(16).reverse())];
  shell.add(mesh(new THREE.ExtrudeGeometry(ring,{depth:53,bevelEnabled:false,curveSegments:16}),mat('#123f86'),0,0,-27),plate(84,192,3,12,mat('#0e3270'),0,0,-30));
  // 보조배터리
  const pb=group('BT1',plate(62,95,14,5,mat('#e9e7db'),0,-42,-26),block(9,1.5,5,'#17160f',12,6,-19));
  for(let i=0;i<4;i++)pb.add(rod(.8,.4,mat('#3fd07a',{emissive:'#1c9a50'}),-20+i*4,0,-11.9));shell.add(pb);
  // 기판은 세로로 돌려 보조배터리 앞에 둔다
  const B=board3d(PARTS,LAYOUT);B.group.rotation.z=Math.PI/2;B.group.position.set(0,-42,-3);shell.add(B.group);
  // ESP32 보드. 안테나가 위로 간다
  const ex=-12,ey=57,ez=-17,{esp,pin}=esp32Board(ex,ey,ez);shell.add(esp);
  // USB 케이블
  shell.add(tube([V3(ex,ey-29,ez+2.3),V3(ex,ey-36,ez+3),V3(ex+8,17,ez+4),V3(12,15,-18),V3(12,7,-19)],1.7,mat('#22211a')),block(9,7,5,'#22211a',ex,ey-32,ez+2.5),block(9,6,5,'#22211a',12,9.5,-19));
  // 볼륨은 위쪽, 송신 버튼은 왼쪽 옆
  const kn=group('VR1',rod(7.5,8,mat('#8d8f90',METAL),25,86,2,'y'),rod(3,8,mat('#c3c6c8',METAL),25,95,2,'y'),rod(8,12,'#22211a',25,104,2,'y',7.2),block(1.6,.6,7,'#fff6d6',25,110.2,5));shell.add(kn);
  shell.add(group('SW1',plate(8,34,2,3,mat('#0b2a5c')),block(9,12,12,'#22211a',-35,34,4)));shell.children[shell.children.length-1].children[0].rotation.y=-Math.PI/2;shell.children[shell.children.length-1].children[0].position.set(-42,34,4);
  const ptt=group('SW1',mesh(new THREE.ExtrudeGeometry(roundRect(13,28,5),{depth:3,bevelEnabled:true,bevelSize:.8,bevelThickness:.8,bevelSegments:3}),mat('#e02a24'),-43.5,34,4));ptt.children[0].rotation.y=-Math.PI/2;shell.add(ptt);
  // 앞판
  const holes=[];for(let r=0;r<4;r++){const n=r?r*6:1;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;holes.push(circleHole(Math.cos(a)*r*5.6,50+Math.sin(a)*r*5.6,1.9))}}
  holes.push(circleHole(0,-76,1.5),circleHole(-20.6,-12.8,2.8));
  front.add(plate(84,192,3,12,mat(BLUE),0,0,0,holes));
  const rim=mesh(new THREE.TorusGeometry(24,1.3,10,60),mat('#22211a'),0,50,3);front.add(rim,plate(50,20,1,4,mat('#ffd21f'),0,-38,3));
  const name=label3('',46,16,{draw(x,W,H){x.fillStyle='#ffd21f';x.fillRect(0,0,W,H);x.fillStyle='#17160f';x.font='700 62px sans-serif';x.fillText('채널 6 · 1조',W/2,H*.52)}});name.position.set(0,-38,4.1);front.add(name);
  const sp=speaker3(22,17);sp.position.set(0,50,-3);front.add(sp);
  front.add(group('MIC1',rod(7,1.6,'#243a78',0,-76,-2),block(4,3,1.2,mat('#d9b64a',METAL),0,-76,-.9),...[-1,1].flatMap(s=>[-2.54,0,2.54].map(d=>block(.7,.7,6,mat('#d9b64a',METAL),s*5,-76+d,-5)))));
  const C=(x,y,z)=>()=>shell.localToWorld(V3(x,y,z)),Q=n=>C(...pin[n]);
  const mv={VDD:[5,-76],GND:[5,-73.5],'L/R':[-5,-78.5],SCK:[-5,-73.5],WS:[-5,-76],SD:[5,-78.5]};
  const T={'VR1.1':C(20,77,2),'VR1.2':C(25,77,2),'VR1.3':C(30,77,2),'SP1.+':F(9,34,-9),'SP1.-':F(4,33,-9)};
  T['SP1.+'].f=T['SP1.-'].f=1;for(const k in mv){T['MIC1.'+k]=F(...mv[k],-8);T['MIC1.'+k].f=1}
  for(const n in pin)T['U1.'+n]=Q(n);
  const local=(x,y)=>()=>B.group.localToWorld(V3(x,y,10));T['U2.OUT+']=local(-11.4-2.4,3.81-14);T['U2.OUT-']=local(-11.4+2.4,3.81-14);
  const pre=t=>t.f?front.localToWorld(front.worldToLocal(t()).add(V3(0,0,-8))):null;
  const col={'5V':'#d3271f','3V3':'#e87511',GND:'#3a382f',27:'#2e9e5b',26:'#e0a800',22:'#1f6fd1',21:'#8a5a2b',23:'#d9d3bf',19:'#a33',VDD:'#e87511','L/R':'#3a382f',1:'#3a382f',3:'#e87511'};
  const tag=(ref,text,at)=>({ref,text,at,set:'case'});
  return{T,front,floor:-97,edge:8,open:door.open,
   wires:()=>[...LAYOUT.filter(c=>c.k==='ext').map(c=>{const k=Object.keys(c.p)[0],t=T[c.ref+'.'+k];return[B.hole(c.p[k]),t(),col[k]||'#888',.55,pre(t)]}),
     ...LAYOUT.filter(c=>c.k==='direct').map(c=>{const t=T[c.p[1]];return[T[c.p[0]](),t(),c.c,.55,pre(t)]}),
     [B.hole('e18'),C(-31,30,4)(),'#d9d3bf',.55],[B.hole('f20'),C(-31,38,4)(),'#3a382f',.55]],
   tags:[...B.tags,tag('U1','ESP32',C(ex,ey+12,-8)),tag('BT1','보조배터리',C(0,4,-10)),tag('SW1','송신 버튼',C(-44,34,4)),tag('VR1','볼륨',C(25,104,4)),tag('SP1','스피커',F(0,50,-16)),tag('MIC1','마이크',F(0,-70,-6)),{ref:'U2',text:'기판',at:C(4,-30,8),set:'case'}]};
}

function walkie3d(el,pick){
viewer3d(el,{pick,start:'open',
 views:{done:{target:[0,4,0],from:[-190,90,480],open:0},open:{target:[42,2,20],from:[-60,90,540],open:1},board:{target:[0,-34,0],from:[-26,-60,205],open:1}},build:walkieBuild});
}
