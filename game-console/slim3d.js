// 얇은 하우징에 넣은 게임기의 3D. 바깥 치수, 구멍, 부품의 위치는 housing.js(HOUSING_SLIM)와 board.js의 값을 그대로 쓴다.
// 기판과 화면은 앞판에 붙어 함께 열리고, 건전지와 덮개는 몸체에 있다.
const SLIM=Housing.design(HOUSING_SLIM);
function slimBuild(S){
  const B=SLIM,A=B.at,D=B.D,w=B.w,rear=-D,path=h=>h.k==='c'?circleHole(h.x,h.y,h.d/2):new THREE.Path(roundRect(h.w,h.h,h.r||.1).getPoints(4).map(p=>p.clone().add(new THREE.Vector2(h.x,h.y))).reverse());
  const ab=q=>block(q.b[0]-q.a[0],q.b[1]-q.a[1],q.b[2]-q.a[2],'#2f3f8f',(q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2,(q.a[2]+q.b[2])/2),green='#175a39',steel=mat('#c3c6c8',METAL),gold=mat('#d9b64a',METAL),cream='#d2ccb6';
  // 몸체: 벽, 구멍 뚫린 뒤판, 기둥과 가이드
  const shell=new THREE.Group(),door=door3(S,B.W/2,0),front=door.front,skin=new THREE.Group();S.add(shell);front.add(skin);
  const ring=roundRect(B.W,B.H,B.r);ring.holes=[new THREE.Path(roundRect(B.W-2*w,B.H-2*w,B.r-w).getPoints(16).reverse())];
  shell.add(mesh(new THREE.ExtrudeGeometry(ring,{depth:D-w,bevelEnabled:false,curveSegments:16}),mat('#2f3f8f'),0,0,rear+w),
    plate(B.W,B.H,w,B.r,mat('#2f3f8f'),0,0,rear,[path({k:'r',x:0,y:A.ay,w:A.ow,h:A.oh,r:1.5}),...A.hk.map(x=>path({k:'r',x,y:A.y0+2.3,w:A.hw+.6,h:4.6})),circleHole(0,A.sy,1.7)]));
  for(const s of B.add)if(s.k==='box')shell.add(ab({a:[s.a[0],s.a[1],Math.max(s.a[2],rear+.1)],b:s.b}));else if(s.k==='cyl')shell.add(rod(s.d/2,s.c1-B.f-.05,'#2f3f8f',s.u,s.v,(s.c1+B.f)/2-.03));
  shell.add(rod(3.1,2.4,steel,0,A.sy,B.f+4.4,'z',3.1,6)); // 덮개 나사의 너트
  shell.add(block(.4,13,9.5,'#17160f',B.W/2,A.ep[1],A.zu));
  // 건전지 홀더와 누름대
  const m=A.aa,bat=group('BT1',block(m.w,m.h,1.3,'#22211a',0,A.ay,A.zb-.65),...[-1,1].flatMap(i=>[block(m.w,2,m.t-2,'#22211a',0,A.ay+i*(m.h/2-1),A.zb-m.t/2),block(2,m.h,m.t*.5,'#22211a',i*(m.w/2-1),A.ay,A.zb-m.t*.25)])),cells=group('BT1');
  for(let i=0;i<4;i++){const x=(i-1.5)*14.6,up=i%2?1:-1,z=A.zb-1.3-7.2;cells.add(rod(7.1,48,'#2b2b2b',x,A.ay,z,'y'),rod(7.16,15,mat('#c98a2d',METAL),x,A.ay+up*16.5,z,'y'),rod(2.6,2,steel,x,A.ay+up*25,z,'y'))}
  shell.add(bat,cells);for(const i of[-1,1])shell.add(block(A.cx+4.5-m.w/2+3.5,33,2.4,cream,i*(m.w/2-3.5+A.cx+4.5)/2,A.ay,A.zb+1.2),...A.cl.map(y=>rod(2.8,2,steel,i*A.cx,A.ay+y,A.zb+3.4)));
  // 덮개
  const lid=new THREE.Group(),cy=(A.ly0+A.ly1)/2;shell.add(lid);
  lid.add(plate(A.lw,A.ly1-A.ly0,A.LID,4,mat(cream),0,cy,rear-A.LID,[circleHole(0,A.sy-cy,1.7)]),...[-1,1].map(i=>block(2,m.h-9.5,1.2,cream,i*(A.ow/2-1.5),A.ay,rear+.6)),...A.hk.flatMap(x=>[block(A.hw,2,w+3.3,cream,x,A.y0+3.4,rear+(w+3.3)/2),block(A.hw,2,2,cream,x,A.y0+5.4,rear+w+2.3)]));
  const screw=group('',rod(2.75,1.6,steel,0,A.sy,rear-A.LID+.7,'z',1.5),rod(1.45,8.4,steel,0,A.sy,rear-A.LID+5.8));shell.add(screw);
  // 앞판, 버튼 캡, 볼트 머리
  skin.add(plate(B.W,B.H,B.t,B.r,mat(cream),0,0,0,B.holes.flatMap(h=>h.items).map(path)));for(const i of B.holes.flatMap(h=>h.items))if(i.d===3.4)skin.add(rod(2.9,1.7,steel,i.x,i.y,B.t+.85),rod(1.2,.2,'#33342f',i.x,i.y,B.t+1.7));
  A.keys.forEach(([x,y],i)=>{const c=i<2?'#2b2b2b':'#c8201c',l=label3('',6,6,{draw(g,W,H){g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='700 52px sans-serif';g.fillText(['◀','▶','B','A'][i],W/2,H/2)}});l.position.set(x,y,B.t+A.cap.h+.1);skin.add(group('SW'+(i+1),rod(7,A.FL,c,x,y,-A.FL/2),rod(A.cap.d/2,B.t+A.cap.h,c,x,y,(B.t+A.cap.h)/2),l))});
  // 기판 받침
  const U=u=>u-BOARD.w/2,V=v=>A.top-v,F=A.face,bar=(u0,u1,v0,v1,z0,z1)=>block(u1-u0,v1-v0,z1-z0,'#c98a2d',(U(u0)+U(u1))/2,(V(v0)+V(v1))/2,(z0+z1)/2);
  skin.add(bar(0,BOARD.w,0,2,-F+3,0),bar(0,15,0,2,-F,-F+3),bar(43.5,BOARD.w,0,2,-F,-F+3),bar(0,2,2,BOARD.h,-F,0),bar(BOARD.w-2,BOARD.w,2,15,-F,0),...A.bolt.map(([x,y])=>rod(4,F,'#c98a2d',x,y,-F/2)));
  // 화면과 고정틀
  const s=A.oled,fr=roundRect(A.fw,A.fh,2),win=label3('',s.a-3,(s.a-3)/2,{draw(x,W,H){x.fillStyle='#0a0f14';x.fillRect(0,0,W,H);x.fillStyle='#bfe9ff';const k=W/128;for(let j=0;j<64;j++)for(let i=0;i<128;i++)if(SCENE[(j>>3)*128+i]>>(j&7)&1)x.fillRect(i*k,j*k,k,k)}});
  fr.holes=[path({k:'r',x:0,y:0,w:s.w-3.6,h:s.h-3.6,r:1})];win.position.set(0,A.oy+s.o,.25);
  front.add(mesh(new THREE.ExtrudeGeometry(fr,{depth:A.scr-s.s,bevelEnabled:false}),mat('#c98a2d'),0,A.oy,-A.scr),...A.ear.map(x=>block(9.4,10,A.scr,'#c98a2d',x+Math.sign(x)*.4,A.oy,-A.scr/2)),
    group('U3',block(s.w,s.h,1.6,'#1b3f8a',0,A.oy,-s.s+.8),block(26.7,19.2,1.5,'#0a0f14',0,A.pt-13.6,-.8),block(10.2,2.5,2.5,'#17160f',0,A.pt-1.6,-s.s-1.3),win));
  // 기판: 그림은 거버 파일과 같은 배선과 글자
  const tr=TRACK_LIST(TRACKS),pads=boardPads(NETS),face=side=>{const l=label3('',BOARD.w,BOARD.h,{draw(g,W,H){const k=12,X=x=>side?W-x*k:x*k;g.fillStyle=green;g.fillRect(0,0,W,H);g.lineCap='round';g.strokeStyle='#2c7a52';for(const t of tr[side]){g.lineWidth=t.w*k;g.beginPath();g.moveTo(X(t.s[0]),t.s[1]*k);g.lineTo(X(t.s[2]),t.s[3]*k);g.stroke()}
      const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(X(x),y*k,r*k,0,7);g.fill()};for(const p of pads){dot(p.x,p.y,p.d/2,'#dfc06a');dot(p.x,p.y,p.h/2,'#8d8f90')}for(const[x,y]of BOARD.holes)dot(x,y,1.6,'#e9eef5');
      g.strokeStyle='#fffdf0';g.lineWidth=2.4;for(const p of silk(side).lines){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(X(x),y*k):g.moveTo(X(x),y*k));g.stroke()}}});if(side)l.rotation.y=Math.PI;l.position.set(0,A.top-BOARD.h/2,side?-A.back-.03:-F+.03);return l};
  const P=(r,n)=>{const f=footOf(r),q=n?f.pads.find(a=>a[0]===n):[0,0,0];return[U(f.x+q[1]),V(f.y+q[2])]};
  front.add(group('공통',plate(BOARD.w,BOARD.h,BOARD.t,BOARD.r,mat(green),0,A.top-BOARD.h/2,-A.back),face(0),face(1)),...A.bolt.map(([x,y])=>rod(3.1,2.4,steel,x,y,-A.back-1.2,'z',3.1,6)));
  A.keys.forEach(([x,y],i)=>front.add(group('SW'+(i+1),block(6,6,3.5,'#22211a',x,y,-F+1.75),rod(1.75,1.5,'#8b8b86',x,y,-F+4.2))));
  const wire=(...p)=>tube(p.map(q=>V3(...q)),.28,mat('#b9babb',METAL)),[dx,dy]=P('D1','A'),[rx,ry]=P('R1','1'),[kx,ky]=P('C2','1'),[ex,ey]=A.cp,[sx,sy]=A.sp,sl=A.sl,z0=-F;
  front.add(group('BZ1',rod(A.bz.d/2,A.bz.s,'#22211a',...A.bp,z0+A.bz.s/2),rod(2,.1,'#5a5850',...A.bp,z0+A.bz.s+.05)),
    group('SW5',block(sl.w,sl.l,sl.h,'#22211a',sx,sy,z0+sl.h/2),block(2,2,sl.a,'#cfcab2',sx,sy+1.25,z0+sl.h+sl.a/2)),
    group('D1',wire([dx,dy,z0],[dx+.4,dy,z0+1.5],[dx+5,dy,z0+1.5],[dx+9.8,dy,z0+1.5],[dx+10.16,dy,z0]),rod(1.35,5.2,'#1c1b16',dx+5.08,dy,z0+1.5,'x'),rod(1.4,.8,'#e8e5d5',dx+6.9,dy,z0+1.5,'x')),
    group('R1',wire([rx,ry,z0],[rx+.4,ry,z0+1.4],[rx+5,ry,z0+1.4],[rx+9.8,ry,z0+1.4],[rx+10.16,ry,z0]),rod(1.2,6.4,'#e3c48c',rx+5.08,ry,z0+1.4,'x'),...['#e87511','#e87511','#7a4219','#b98a22'].map((c,i)=>rod(1.26,.6,c,rx+[2.5,3.9,5.3,7.7][i],ry,z0+1.4,'x'))),
    group('C2',rod(2.3,1.9,'#d9801c',kx+2.54,ky,z0+2.6,'y'),...[0,5.08].map(d=>wire([kx+d,ky,z0],[kx+d,ky,z0+1],[kx+2.54+(d?1:-1)*1.2,ky,z0+2.2]))),
    group('C1',rod(A.el.d/2,A.el.h,'#1550a8',ex+1.27,ey,-A.back-.3-A.el.h/2),rod(A.el.d/2-.5,.15,mat('#c9ccd0',METAL),ex+1.27,ey,-A.back-.4-A.el.h),block(.2,2.6,A.el.h-.6,'#e6edf7',ex+1.27+A.el.d/2,ey,-A.back-.3-A.el.h/2)));
  // ESP32: 공용 모형은 안테나가 위, 부품 면이 앞이다. 안테나가 왼쪽, 부품 면이 뒤를 향하게 돌리고 핀 헤더를 기판 쪽으로 옮긴다
  const{esp}=esp32Board(0,0,0),[px,py]=P('U1','3V3'),hold=group('',esp);esp.children.slice(-40).forEach(o=>{o.position.z*=o.geometry.parameters.depth>5?-.8:-1;if(o.geometry.parameters.depth>5)o.scale.z=.75});
  hold.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0,-1,0),V3(-1,0,0),V3(0,0,-1)));hold.position.set(px+21,py-12.7,-A.back-A.hs-.8);front.add(hold);
  // 화면에서 기판으로 가는 선 네 가닥. 화면의 위쪽에서 나와 고정틀의 오른쪽을 돌아 기판 뒤에서 납땜한다
  ['GND','VCC','SCL','SDA'].forEach((n,i)=>{const x=-3.81+i*2.54,[u,v]=P('U3',n),e=A.ear[1]+6.2+i*.1,z=-1.2-i*1.35;front.add(tube([V3(x,A.pt-1.6,-s.s-3),V3(x,A.pt+1.2+i*.3,-s.s-3),V3(e-6,A.pt+2.8,z-1),V3(e,A.pt-5,z),V3(e,A.oy-10,z),V3(e-1,A.ay-24,z),V3(u+3,A.top+2,-7),V3(u,A.top+1.2,-A.back-1),V3(u,v,-A.back-1.8),V3(u,v,-A.back)],.55,mat(['#3a382f','#d3271f','#e0a800','#2e9e5b'][i])))});
  const C=(...p)=>()=>shell.localToWorld(V3(...p)),Fz=door.at,tag=(ref,text,at,set='case')=>({ref,text,at,set}),lift=v=>{lid.position.set(v*84,0,-v*14);screw.position.z=-v*26;cells.position.z=-v*14};
  const wires=()=>[['+',-20,'#d3271f'],['-',-14,'#3a382f']].map(([n,x,c])=>{const[u,v]=P('BT1',n);return[shell.localToWorld(V3(x,A.ay-m.h/2-.5,A.zb-3)),front.localToWorld(V3(u,v,-A.back)),c,.6,front.localToWorld(V3(u,v+3,-A.back-3))]});
  return{front:skin,floor:-B.H/2-3,edge:6,open:door.open,wires,onView:v=>lift(v==='back'?1:0),
    tags:[tag('U1','ESP32',Fz(px+20,py-12.7,-A.back-8)),tag('BT1','AA 건전지 4개',C(0,A.ay,A.zb)),tag('BT1','AA 건전지 4개',C(0,A.ay,rear-10),'back'),tag('LID','건전지 덮개',C(84,A.ay,rear-14),'back'),tag('LIDSCREW','덮개 나사',C(0,A.sy-6,rear-26),'back'),tag('U3','화면',Fz(0,A.oy,-8)),tag('C1','C1',Fz(ex,ey,-A.back-12)),...[['SW1','왼쪽'],['SW2','오른쪽'],['SW3','B'],['SW4','A']].map(([r,t],i)=>tag(r,t,Fz(...A.keys[i],-2),'board')),tag('SW5','전원 스위치',Fz(sx,sy,0),'board'),tag('BZ1','부저',Fz(...A.bp,0),'board'),tag('D1','D1',Fz(dx+5,dy,-3),'board'),tag('R1','R1',Fz(rx+5,ry,-3),'board'),tag('U3','화면',Fz(0,A.oy,0),'board')]};
}
function slim3d(el,pick){const y=SLIM.at.top-BOARD.h/2;viewer3d(el,{pick,start:'open',build:slimBuild,extra:[['back','뒤에서 덮개 열기']],
 views:{done:{target:[0,0,-10],from:[-110,70,300],open:0},open:{target:[46,0,0],from:[-30,90,370],open:1},board:{target:[0,y,-8],from:[-10,-40,150],open:0},back:{target:[38,0,-20],from:[-70,60,-330],open:0}}})}
