// 숫자 인식기를 상자에 넣은 모습. 상자와 부품의 위치는 housing.js의 기준 치수에서 가져온다
const DIGIT_PIN=['VCC','GND','CS','RESET','DC','SDI','SCK','LED','SDO','T_CLK','T_CS','T_DIN','T_DO','T_IRQ'];
function digitBuild(S){
  const p=Housing.defaults(HOUSING),L=HOUSING.place(p),{W,H,D,f}=L,m=p.tft,t=p.box.t,[sx,sy]=L.tft,wy=sy+m.o;
  const win=roundRect(m.a,m.b,1.5),hole=new THREE.Path(win.getPoints(10).map(q=>new THREE.Vector2(q.x+sx,q.y+wy)).reverse());
  const X=box3(S,{w:W,h:H,d:D-3,r:8,color:'#f0ead8',side:'#5b3a8c',holes:[hole,...L.btn.map(b=>circleHole(...b,p.btn.d/2)),...[-1,1].map(s=>circleHole(sx+s*(m.w/2+p.box.c+6.5),sy,1.7))]}),{shell,front,C,F,tag}=X;
  const B=board3d(PARTS,LAYOUT);B.group.position.set(L.bb[0],L.bb[1],f+p.bb.t);shell.add(B.group);
  // ESP32는 USB 단자가 오른쪽 벽을 향한다
  const[ex,ey]=L.esp,ez=f+7,{esp,pin}=esp32Board(0,0,0);esp.rotation.z=Math.PI/2;esp.position.set(ex,ey,ez);shell.add(esp);
  shell.add(block(18,11,7,'#22211a',ex+38,ey,ez+2.3),tube([V3(ex+47,ey,ez+2.3),V3(ex+62,ey,ez+2),V3(ex+76,ey-14,ez+10),V3(ex+92,-H/2+2,ez+40)],2,mat('#22211a')));
  for(const x of[-1,1])shell.add(block(18,2,30,'#22211a',x*(W/2-20),-H/2-1,-D/2));
  // 터치 화면: 유리의 앞면이 앞판의 뒷면(z=0)에 닿는다
  const z=-m.s,g=sy+m.h/2-6.4-34.6,gold=mat('#d9b64a',METAL),pic=label3('',43.2,57.6,{draw:digitPicture});pic.position.set(sx,wy,.05);pic.castShadow=false;
  const tft=group('U2',plate(m.w,m.h,1.6,2,mat('#1b3f8a'),sx,sy,z),block(m.w-.2,69.2,-z-1.7,'#17160f',sx,g,z/2+.75),pic,block(15,31,2.1,mat('#c3c6c8',METAL),sx-16.7,sy+3.5,z-1.1),block(35.6,2.5,2.5,'#17160f',sx,sy-m.h/2+2,z-1.3));
  const px=i=>sx-16.51+i*2.54,py=sy-m.h/2+2;for(let i=0;i<14;i++)tft.add(block(.64,.64,8,gold,px(i),py,z-4));front.add(tft);
  // 고정틀
  const c=p.box.c,ow=m.w+2*c+4.8,oh=m.h+2*c+4.8,frame=roundRect(ow,oh,2);frame.holes=[new THREE.Path(roundRect(m.w+2*c,m.h+2*c,.2).getPoints(4).reverse())];
  const back=roundRect(ow,oh,2);back.holes=[new THREE.Path(roundRect(m.w-3.6,m.h-8,1).getPoints(6).reverse())];const amber='#c98a2d';
  front.add(group('화면 틀',mesh(new THREE.ExtrudeGeometry(frame,{depth:m.s,bevelEnabled:false}),amber,sx,sy,z),mesh(new THREE.ExtrudeGeometry(back,{depth:2.4,bevelEnabled:false}),amber,sx,sy,z-2.4),...[-1,1].map(s=>plate(9,10,m.s+2.4,2,mat(amber),sx+s*(ow/2+4.2),sy,z-2.4,[circleHole(0,0,1.7)]))));
  for(const s of[-1,1]){const x=sx+s*(m.w/2+c+6.5);front.add(rod(2.7,2,mat('#c3c6c8',METAL),x,sy,t+1),rod(3,2.4,mat('#c3c6c8',METAL),x,sy,z-3.6))}
  ['SW1','SW2'].forEach((r,i)=>{const[x,y]=L.btn[i];front.add(group(r,rod(p.btn.n/2,2,'#22211a',x,y,t+1),rod(p.btn.d/2-2,4,i?'#1f6fd1':'#c8201c',x,y,t+4),rod(p.btn.d/2-.1,p.btn.h,'#3a382f',x,y,-p.btn.h/2)))});
  const T={};for(const n in pin){const[a,b,q]=pin[n];T['U1.'+n]=C(ex-b,ey+a,ez+q)}
  DIGIT_PIN.forEach((n,i)=>T['U2.'+n]=F(px(i),py,z-8));
  return{front,floor:-H/2-2,edge:8,open:X.open,wires:X.wires(B,LAYOUT,PARTS,T),
   tags:[...B.tags,tag('U1','ESP32',C(ex,ey+6,f+22)),tag('U2','터치 화면',F(sx,sy+20,z-4)),tag('SW1','지우기',F(...L.btn[0],-12)),tag('SW2','입력 보기',F(...L.btn[1],-12)),{ref:'C1',text:'기판',at:C(L.bb[0],L.bb[1],f+18),set:'case'}]};
}
// 화면에 표시되는 그림: 쓴 글씨, 판정, 점수의 막대
function digitPicture(x,W,H){const k=W/240;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.strokeStyle=x.fillStyle='#17160f';x.lineWidth=2*k;x.strokeRect(7*k,7*k,226*k,226*k);x.lineWidth=17*k;x.lineCap=x.lineJoin='round';
  for(const s of SAMPLES[3]){x.beginPath();s.forEach(([a,b],i)=>x[i?'lineTo':'moveTo']((a+8)*k,(b+8)*k));x.stroke()}
  x.font=`700 ${84*k}px sans-serif`;x.fillText('3',37*k,284*k);for(let i=0;i<10;i++){const h=i===3?60:1;x.fillStyle=i===3?'#d3271f':'#7b7b7b';x.fillRect((74+i*16)*k,(304-h)*k,12*k,h*k);x.fillStyle='#17160f';x.font=`${11*k}px sans-serif`;x.fillText(i,(80+i*16)*k,313*k)}}
function digit3d(el,pick){const L=HOUSING.place(Housing.defaults(HOUSING));viewer3d(el,{pick,start:'open',build:digitBuild,
 views:{done:{target:[4,0,0],from:[-110,130,370],open:0},open:{target:[86,0,16],from:[-50,90,470],open:1},board:{target:[L.bb[0],L.bb[1],-30],from:[0,-46,172],open:1}}})}
