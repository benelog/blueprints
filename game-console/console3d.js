// 게임기를 하우징에 넣은 모습. 바깥 치수, 구멍, 부품의 위치는 housing.js의 값(기준값으로 계산한 B)을 그대로 쓴다.
const CASE=Housing.design(HOUSING);
// 화면에 표시할 장면: 게임을 자동으로 조작해 얻은 화면 메모리
const SCENE=(()=>{const g=new GapBounce({seed:5});for(let i=0;i<1500;i++){const c=(g.padX>>8)+GAME.PAD_W/2,b=(g.ballX>>8)+1+Math.round(Math.sin(i/23)*8);g.frame(g.state==='play'?(b<c-3?BUTTON.LEFT:b>c+3?BUTTON.RIGHT:0):i%3?0:BUTTON.A)}return g.fb})();
function consoleBuild(S){
  const B=CASE,A=B.at,D=B.D,fl=B.f,path=h=>h.k==='c'?circleHole(h.x,h.y,h.d/2):new THREE.Path(roundRect(h.w,h.h,h.r||.1).getPoints(4).map(p=>p.clone().add(new THREE.Vector2(h.x,h.y))).reverse());
  const X=box3(S,{w:B.W,h:B.H,d:D-3,r:B.r,color:'#d2ccb6',side:'#2f3f8f',holes:B.holes.flatMap(h=>h.items).map(path)}),{shell,front,C,F,tag}=X;
  for(const i of B.holes.flatMap(h=>h.items))if(i.d===3.4)front.add(rod(2.9,1.7,mat('#8d8f90',METAL),i.x,i.y,B.t+.85),rod(1.2,.2,'#33342f',i.x,i.y,B.t+1.7));
  // 바닥: 브레드보드, 건전지, ESP32
  const G=board3d(PARTS,LAYOUT);G.group.position.set(0,A.yb,fl+8.6);shell.add(G.group);
  const bz=fl+1,bat=group('BT1',block(A.aa.w,A.aa.h,1.6,'#22211a',A.ax,A.ay,bz),...[-1,1].map(s=>block(A.aa.w,2,12,'#22211a',A.ax,A.ay+s*(A.aa.h/2-1),bz+6)));
  for(let i=0;i<4;i++){const x=A.ax+(i-1.5)*A.aa.w/4,up=i%2?1:-1;bat.add(rod(7,48,'#2b2b2b',x,A.ay,bz+7.8,'y'),rod(7.06,15,mat('#c98a2d',METAL),x,A.ay+up*16.5,bz+7.8,'y'),rod(2.6,2,mat('#cfd0d0',METAL),x,A.ay+up*25,bz+7.8,'y'))}
  shell.add(bat);
  const {esp,pin}=esp32Board(A.ex,A.ey+2,fl+4);shell.add(esp);
  // 앞판 뒤: 화면, 버튼 기판, 부저, 전원 스위치
  const s=A.oled,py=A.oy+s.h/2,win=label3('',s.a-3,(s.a-3)/2,{draw(x,W,H){x.fillStyle='#0a0f14';x.fillRect(0,0,W,H);x.fillStyle='#bfe9ff';const k=W/128;for(let j=0;j<64;j++)for(let i=0;i<128;i++)if(SCENE[(j>>3)*128+i]>>(j&7)&1)x.fillRect(i*k,j*k,k,k)}});
  win.position.set(0,A.oy+s.o,.25);
  front.add(group('U3',block(s.w,s.h,1.6,'#1b3f8a',0,A.oy,-s.s+.8),block(26.7,19.2,1.5,'#0a0f14',0,py-13.6,-.8),block(10.2,2.5,2.5,'#17160f',0,py-1.6,-s.s-1.3),win));
  const bd=group('SW1',block(A.key.w,A.key.h,A.key.t,'#c98a4b',0,A.ky,-A.face-A.key.t/2));front.add(bd);
  A.kx.forEach((x,i)=>{const c=i<2?'#2b2b2b':'#c8201c';front.add(group('SW'+(i+1),block(6,6,3.5,'#22211a',x,A.ky,-A.face+1.75),rod(1.75,1.5,'#8b8b86',x,A.ky,-A.face+4.2),rod(7,2,c,x,A.ky,-1),rod(A.cap.d/2,B.t+A.cap.h,c,x,A.ky,(B.t+A.cap.h)/2)));
    const l=label3('',6,6,{draw(g,W,H){g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='700 52px sans-serif';g.fillText(['◀','▶','B','A'][i],W/2,H/2)}});l.position.set(x,A.ky,B.t+A.cap.h+.1);front.add(l)});
  front.add(group('BZ1',rod(A.bz.d/2,A.bz.s,'#22211a',A.zx,A.my,-A.bz.s/2),...[-2.5,2.5].map(d=>rod(.35,6,mat('#b9babb',METAL),A.zx+d,A.my,-A.bz.s-3))));
  const w=CASE.p.sw;front.add(group('SW5',block(w.w,w.l,w.h-6.3,'#1f6fd1',A.sx,A.my,-(w.h-6.3)/2),...[-4.7,0,4.7].map(d=>block(1.2,1.2,6.4,mat('#d9b64a',METAL),A.sx+d,A.my,-w.h+3.2)),rod(w.d/2-.1,B.t+5.8,mat('#c3c6c8',METAL),A.sx,A.my,(B.t+5.8)/2),rod(1.5,10,mat('#c3c6c8',METAL),A.sx+1.4,A.my,B.t+10)));
  const T={};for(const n in pin)T['U1.'+n]=C(...pin[n]);
  ['GND','VCC','SCL','SDA'].forEach((n,i)=>T['U3.'+n]=F(-3.8+i*2.54,py-1.6,-s.s-4));
  T['SW5.1']=F(A.sx-4.7,A.my,-w.h);T['SW5.2']=F(A.sx,A.my,-w.h);T['BZ1.1']=F(A.zx-2.5,A.my,-A.bz.s-6);T['BZ1.2']=F(A.zx+2.5,A.my,-A.bz.s-6);
  T['BT1.+']=C(A.ax-A.aa.w/2+4,A.ay+A.aa.h/2,bz+12);T['BT1.-']=C(A.ax-A.aa.w/2+10,A.ay+A.aa.h/2,bz+12);
  // 버튼 기판으로 가는 선 다섯 가닥: 신호 네 가닥과 함께 쓰는 GND
  const key=(h,x,c)=>{const z=-A.back-1,t=F(x,A.ky+4,z);return[G.hole(h),t(),c,.6,front.localToWorld(V3(x,A.ky+4,z-7))]};
  const more=()=>[...['e15','e19','e23','e27'].map((h,i)=>key(h,A.kx[i],['#e0a800','#2e9e5b','#1f6fd1','#d9d3bf'][i])),key('f17',0,'#3a382f')];
  return{front,floor:-B.H/2-3,edge:8,open:X.open,wires:X.wires(G,LAYOUT,PARTS,T,more),
   tags:[...G.tags,tag('U1','ESP32',C(A.ex,A.ey+14,fl+14)),tag('BT1','AA 건전지 4개',C(A.ax,A.ay,fl+20)),tag('U3','화면',F(0,A.oy,-10)),tag('SW1','버튼 기판',F(0,A.ky,-A.back-4)),tag('SW5','전원 스위치',F(A.sx,A.my,-20)),tag('BZ1','부저',F(A.zx,A.my,-12)),{ref:'R1',text:'기판',at:C(0,A.yb,fl+16),set:'case'}]};
}
function console3d(el,pick){viewer3d(el,{pick,start:'open',build:consoleBuild,
 views:{done:{target:[0,0,0],from:[-110,70,330],open:0},open:{target:[52,0,20],from:[-30,100,400],open:1},board:{target:[0,CASE.at.yb,CASE.f+9],from:[-10,-62,150],open:1}}})}
