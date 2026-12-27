// 빛 통신기를 상자에 넣은 모습. 상자와 부품의 위치는 housing.js의 기준 치수에서 가져온다
function lightBuild(S){
  const p=Housing.defaults(HOUSING),L=HOUSING.place(p),h=HOUSING.hood(p),t=p.box.t,out=p.sen.o,{W,H,D,f}=L;
  const tubeOf=(R,r,l,m,x,y,z)=>{const s=new THREE.Shape();s.absarc(0,0,R,0,Math.PI*2);s.holes=[circleHole(0,0,r)];return mesh(new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false,curveSegments:28}),m,x,y,z)};
  const X=box3(S,{w:W,h:H,d:D-3,r:8,color:'#f0c419',side:'#274690',holes:[circleHole(...L.hood,h.od/2+.2),circleHole(...L.led,p.led.d/2),circleHole(...L.ok,p.led.d/2),circleHole(...L.re,p.led.d/2),circleHole(...L.btn,p.btn.d/2)]}),{shell,front,C,F,tag}=X;
  const B=board3d(PARTS,LAYOUT);B.group.position.set(L.bb[0],L.bb[1],f+p.bb.t);shell.add(B.group);
  // ESP32는 USB 단자가 왼쪽 벽을 향한다
  const [ex,ey]=L.esp,ez=f+7,{esp,pin}=esp32Board(0,0,0);esp.rotation.z=-Math.PI/2;esp.position.set(ex,ey,ez);shell.add(esp);
  shell.add(block(18,11,7,'#22211a',ex-38,ey,ez+2.3),tube([V3(ex-47,ey,ez+2.3),V3(ex-62,ey,ez+2),V3(ex-80,ey-16,ez+10),V3(ex-100,-H/2+2,ez+40)],2,mat('#22211a')));
  for(const x of[-1,1])shell.add(block(18,2,30,'#22211a',x*(W/2-20),-H/2-1,-D/2));
  // 차광통과 센서, 송신 LED
  const black=mat('#22211a',{roughness:.9}),[hx,hy]=L.hood,[lx,ly]=L.led,leg=(x,y,z,l)=>rod(.3,l,mat('#b9babb',METAL),x,y,z-l/2);
  front.add(group('차광통',plate(40,16,3,3,black,hx,hy,-3,[circleHole(0,0,h.bore/2),circleHole(-14,0,1.7),circleHole(14,0,1.7)]),tubeOf(h.od/2,h.bore/2,t+out,black,hx,hy,0)));
  for(const s of[-1,1])front.add(rod(2.7,2,mat('#c3c6c8',METAL),hx+s*14,hy,t+1),rod(3,2.4,mat('#c3c6c8',METAL),hx+s*14,hy,-4.2));
  const clear=mat('#cfe0f2',{transparent:true,opacity:.75,roughness:.15}),red=mat('#ff2a20',{emissive:'#c01008',emissiveIntensity:.7,transparent:true,opacity:.9,roughness:.2}),s=p.sen;
  front.add(group('Q1',rod(s.f/2,1,clear,hx,hy,-2.3),rod(s.d/2,s.l-s.d/2,clear,hx,hy,-1.8+(s.l-s.d/2)/2),mesh(new THREE.SphereGeometry(s.d/2,24,16),clear,hx,hy,h.tip-s.d/2),block(1.2,1.2,.6,'#33342f',hx,hy,1.4),leg(hx-1.27,hy,-2.8,9),leg(hx+1.27,hy,-2.8,10.5)));
  front.add(group('LED1',rod(2.95,1,red,lx,ly,-.5),rod(2.5,5.1,red,lx,ly,2.55),mesh(new THREE.SphereGeometry(2.5,24,16),red,lx,ly,5.1),leg(lx-1.27,ly,-1,9),leg(lx+1.27,ly,-1,10.5)));
  // 기판의 버튼과 표시등을 앞판으로 뺀 모습
  for(const[r,q,c]of[['LED2',L.ok,'#2fae4e'],['LED3',L.re,'#e9b800']])front.add(group(r,rod(2.5,t+2,mat(c,{emissive:c,emissiveIntensity:.35,roughness:.3}),q[0],q[1],(t+2)/2),mesh(new THREE.SphereGeometry(2.5,20,14),mat(c,{emissive:c,emissiveIntensity:.35,roughness:.3}),q[0],q[1],t+2)));
  front.add(group('SW1',rod(p.btn.n/2,2,'#22211a',...L.btn,t+1),rod(p.btn.d/2-2,4,'#c8201c',...L.btn,t+4),rod(p.btn.d/2-.1,p.btn.h,'#3a382f',...L.btn,-p.btn.h/2)));
  const T={};for(const n in pin){const[a,b,c]=pin[n];T['U1.'+n]=C(ex+b,ey-a,ez+c)}
  T['Q1.C']=F(hx-1.27,hy,-11.6);T['Q1.E']=F(hx+1.27,hy,-13);T['LED1.K']=F(lx-1.27,ly,-9.8);T['LED1.A']=F(lx+1.27,ly,-11.3);
  return{front,floor:-H/2-2,edge:8,open:X.open,wires:X.wires(B,LAYOUT,PARTS,T),
   tags:[...B.tags,tag('U1','ESP32',C(ex,ey+6,f+22)),tag('Q1','포토트랜지스터',F(hx,hy+9,-10)),tag('LED1','송신 LED',F(lx,ly+9,-10)),tag('SW1','버튼',F(...L.btn,-12)),{ref:'C1',text:'기판',at:C(L.bb[0],L.bb[1],f+18),set:'case'}]};
}
function light3d(el,pick){const L=HOUSING.place(Housing.defaults(HOUSING));viewer3d(el,{pick,start:'open',build:lightBuild,
 views:{done:{target:[-6,0,0],from:[-150,90,330],open:0},open:{target:[44,0,16],from:[-34,84,345],open:1},board:{target:[L.bb[0],L.bb[1],-36],from:[0,-40,172],open:1}}})}
