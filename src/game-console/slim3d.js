// 얇은 하우징에 넣은 게임기의 3D. 바깥 치수, 구멍, 부품의 위치는 housing.js(HOUSING_SLIM)와 board.js의 값을 그대로 쓴다.
// 기판과 화면은 앞판에 붙어 함께 열리고, 건전지와 덮개는 몸체에 있다.
const SLIM=Housing.design(HOUSING_SLIM);
// 기판에서 부품의 핀 자리. 이름을 빼면 부품의 원점이다
const slimPad=(r,n)=>{const f=footOf(r),q=n?f.pads.find(a=>a[0]===n):[0,0,0];return[f.x+q[1]-BOARD.w/2,SLIM.at.top-f.y-q[2]]};
// 부품마다 따로 만든 묶음. 모두 앞판을 닫은 상태의 자리에 놓인다. 제품 페이지의 3D(slimBuild)와 조립 실습(slim-practice.js)이 함께 쓴다
function slimParts(){
  const B=SLIM,A=B.at,D=B.D,w=B.w,rear=-D,blue='#2f3f8f',path=h=>h.k==='c'?circleHole(h.x,h.y,h.d/2):new THREE.Path(roundRect(h.w,h.h,h.r||.1).getPoints(4).map(p=>p.clone().add(new THREE.Vector2(h.x,h.y))).reverse());
  const ab=q=>block(q.b[0]-q.a[0],q.b[1]-q.a[1],q.b[2]-q.a[2],blue,(q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2,(q.a[2]+q.b[2])/2),green='#175a39',steel=mat('#c3c6c8',METAL),cream='#d2ccb6',tan='#c98a2d',K={};
  // 윤곽 s를 z0에서 z1까지 늘린 입체, 구멍 뚫린 기둥, 육각형, 너트, 둥근머리 나사
  const solid=(s,z0,z1,m,x=0,y=0)=>mesh(new THREE.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false,curveSegments:16}),typeof m==='string'?mat(m):m,x,y,z0),disc=(r,h)=>{const s=new THREE.Shape();s.absarc(0,0,r,0,Math.PI*2);s.holes=[h];return s},post=(x,y,r,ri,z0,z1,m)=>solid(disc(r,circleHole(0,0,ri)),z0,z1,m,x,y);
  const hexa=(r,T=THREE.Shape)=>new T([...Array(6).keys()].map(i=>new THREE.Vector2(Math.cos(i*Math.PI/3)*r,Math.sin(i*Math.PI/3)*r))),nut=(x,y,z)=>{const s=hexa(3.1);s.holes=[circleHole(0,0,1.5)];return solid(s,z,z+2.4,steel,x,y)};
  const pan=(x,y,z,l,r=2.9)=>group('',rod(1.45,l,steel,x,y,z-l/2),rod(r,1.7,steel,x,y,z+.85),rod(1.2,.2,'#33342f',x,y,z+1.7));
  // 몸체: 벽, 구멍 뚫린 뒤판, 기둥과 가이드
  const ring=roundRect(B.W,B.H,B.r);ring.holes=[new THREE.Path(roundRect(B.W-2*w,B.H-2*w,B.r-w).getPoints(16).reverse())];
  K.SHELL=group('',solid(ring,rear+w,0,blue),plate(B.W,B.H,w,B.r,mat(blue),0,0,rear,[path({k:'r',x:0,y:A.ay,w:A.ow,h:A.oh,r:1.5}),...A.hk.map(x=>path({k:'r',x,y:A.y0+2.3,w:A.hw+.6,h:4.6})),circleHole(0,A.sy,1.7)]),block(.4,13,9.5,'#17160f',B.W/2,A.ep[1],A.zu));
  for(const s of B.add)if(s.k==='box')K.SHELL.add(ab({a:[s.a[0],s.a[1],Math.max(s.a[2],rear+.1)],b:s.b}));
    else if(s.u===0){const z=B.f+1;K.SHELL.add(post(s.u,s.v,s.d/2,1.7,B.f,z,blue),solid(disc(s.d/2,hexa(5.7/Math.sqrt(3),THREE.Path)),z,s.c1,blue,s.u,s.v))} // 덮개 나사의 너트가 들어가는 육각 홈
    else K.SHELL.add(post(s.u,s.v,s.d/2,B.p.box.s/2,B.f,s.c1-.05,blue));
  K.LNUT=group('',nut(0,A.sy,B.f+1));
  // 건전지 홀더와 누름대
  const m=A.aa;K.HOLDER=group('BT1',block(m.w,m.h,1.3,'#22211a',0,A.ay,A.zb-.65),...[-1,1].flatMap(i=>[block(m.w,2,m.t-2,'#22211a',0,A.ay+i*(m.h/2-1),A.zb-m.t/2),block(2,m.h,m.t*.5,'#22211a',i*(m.w/2-1),A.ay,A.zb-m.t*.25)]));
  K.CELL=group('BT1',...[0,1,2,3].flatMap(i=>{const x=(i-1.5)*14.6,up=i%2?1:-1,z=A.zb-1.3-7.2;return[rod(7.1,48,'#2b2b2b',x,A.ay,z,'y'),rod(7.16,15,mat('#c98a2d',METAL),x,A.ay+up*16.5,z,'y'),rod(2.6,2,steel,x,A.ay+up*25,z,'y')]}));
  const cw=A.cx+4.5-m.w/2+3.5,cx=i=>i*(m.w/2-3.5+cw/2);
  K.CLAMP=group('',...[-1,1].map(i=>plate(cw,33,2.4,2,mat(cream),cx(i),A.ay,A.zb,A.cl.map(y=>circleHole(i*A.cx-cx(i),y,1.7)))));
  K.CTAP=group('',...[-1,1].flatMap(i=>A.cl.map(y=>pan(i*A.cx,A.ay+y,A.zb+2.4,10,2.8))));
  // 덮개
  const cy=(A.ly0+A.ly1)/2;
  K.LID=group('',plate(A.lw,A.ly1-A.ly0,A.LID,4,mat(cream),0,cy,rear-A.LID,[circleHole(0,A.sy-cy,1.7)]),...[-1,1].map(i=>block(2,m.h-9.5,1.2,cream,i*(A.ow/2-1.5),A.ay,rear+.6)),...A.hk.flatMap(x=>[block(A.hw,2,w+3.3,cream,x,A.y0+3.4,rear+(w+3.3)/2),block(A.hw,2,2,cream,x,A.y0+5.4,rear+w+2.3)]));
  K.LBOLT=group('',rod(2.75,1.6,steel,0,A.sy,rear-A.LID+.7,'z',1.5),rod(1.45,8.4,steel,0,A.sy,rear-A.LID+5.8));
  // 앞판, 버튼 캡, 나사. 볼트의 길이는 housing.js의 식과 같다
  K.PANEL=group('',plate(B.W,B.H,B.t,B.r,mat(cream),0,0,0,B.holes.flatMap(h=>h.items).map(path)));
  K.CAP=group('',...A.keys.map(([x,y],i)=>{const c=i<2?'#2b2b2b':'#c8201c',l=label3('',6,6,{draw(g,W,H){g.fillStyle=c;g.fillRect(0,0,W,H);g.fillStyle='#fff';g.font='700 52px sans-serif';g.fillText(['◀','▶','B','A'][i],W/2,H/2)}});l.position.set(x,y,B.t+A.cap.h+.1);return group('SW'+(i+1),rod(7,A.FL,c,x,y,-A.FL/2),rod(A.cap.d/2,B.t+A.cap.h,c,x,y,(B.t+A.cap.h)/2),l)}));
  K.PTAP=group('',...B.screws.map(([x,y])=>pan(x,y,B.t,Housing.boltFor(B.t+8))));K.FTAP=group('',...A.ear.map(x=>pan(x,A.oy,B.t,8)));
  K.BOLT=group('',...A.bolt.map(([x,y])=>pan(x,y,B.t,Housing.boltFor(B.t+A.back+3.2))));K.NUT=group('',...A.bolt.map(([x,y])=>nut(x,y,-A.back-2.4)));
  // 기판 받침
  const U=u=>u-BOARD.w/2,V=v=>A.top-v,F=A.face,bar=(u0,u1,v0,v1,z0,z1)=>block(u1-u0,v1-v0,z1-z0,tan,(U(u0)+U(u1))/2,(V(v0)+V(v1))/2,(z0+z1)/2);
  K.SPACER=group('',bar(0,BOARD.w,0,2,-F+3,0),bar(0,15,0,2,-F,-F+3),bar(43.5,BOARD.w,0,2,-F,-F+3),bar(0,2,2,BOARD.h,-F,0),bar(BOARD.w-2,BOARD.w,2,15,-F,0),...A.bolt.map(([x,y])=>post(x,y,4,1.7,-F,0,tan)));
  // 화면과 고정틀. 고정틀은 핀이 지나는 위쪽이 트여 있다
  const s=A.oled,win=label3('',s.a-3,(s.a-3)/2,{draw(x,W,H){x.fillStyle='#0a0f14';x.fillRect(0,0,W,H);x.fillStyle='#bfe9ff';const k=W/128;for(let j=0;j<64;j++)for(let i=0;i<128;i++)if(SCENE[(j>>3)*128+i]>>(j&7)&1)x.fillRect(i*k,j*k,k,k)}});win.position.set(0,A.oy+s.o,.25);
  const frame=(x,y)=>new THREE.Shape([[-A.fw/2,-A.fh/2],[A.fw/2,-A.fh/2],[A.fw/2,A.fh/2],[7,A.fh/2],[7,y],[x,y],[x,-y],[-x,-y],[-x,y],[-7,y],[-7,A.fh/2],[-A.fw/2,A.fh/2]].map(p=>new THREE.Vector2(...p)));
  K.FRAME=group('',solid(frame(s.w/2-1.8,s.h/2-1.8),-A.scr,-s.s,tan,0,A.oy),solid(frame(s.w/2+B.c,s.h/2+B.c),-s.s,0,tan,0,A.oy),...A.ear.map(x=>{const o=Math.sign(x)*.4;return plate(9.4,10,A.scr,.1,mat(tan),x+o,A.oy,-A.scr,[circleHole(-o,0,B.p.box.s/2)])}));
  K.U3=group('U3',block(s.w,s.h,1.6,'#1b3f8a',0,A.oy,-s.s+.8),block(26.7,19.2,1.5,'#0a0f14',0,A.pt-13.6,-.8),block(10.2,2.5,2.5,'#17160f',0,A.pt-1.6,-s.s-1.3),win);
  // 기판: 그림은 거버 파일과 같은 배선과 글자
  const tr=TRACK_LIST(TRACKS),pads=boardPads(NETS),face=side=>{const l=label3('',BOARD.w,BOARD.h,{draw(g,W,H){const k=12,X=x=>side?W-x*k:x*k;g.fillStyle=green;g.fillRect(0,0,W,H);g.lineCap='round';g.strokeStyle='#2c7a52';for(const t of tr[side]){g.lineWidth=t.w*k;g.beginPath();g.moveTo(X(t.s[0]),t.s[1]*k);g.lineTo(X(t.s[2]),t.s[3]*k);g.stroke()}
      const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(X(x),y*k,r*k,0,7);g.fill()};for(const p of pads){dot(p.x,p.y,p.d/2,'#dfc06a');dot(p.x,p.y,p.h/2,'#8d8f90')}for(const[x,y]of BOARD.holes)dot(x,y,1.6,'#e9eef5');
      g.strokeStyle='#fffdf0';g.lineWidth=2.4;for(const p of silk(side).lines){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(X(x),y*k):g.moveTo(X(x),y*k));g.stroke()}}});if(side)l.rotation.y=Math.PI;l.position.set(0,A.top-BOARD.h/2,side?-A.back-.03:-F+.03);return l};
  K.PCB=group('공통',plate(BOARD.w,BOARD.h,BOARD.t,BOARD.r,mat(green),0,A.top-BOARD.h/2,-A.back),face(0),face(1));
  K.SW=group('',...A.keys.map(([x,y],i)=>group('SW'+(i+1),block(6,6,3.5,'#22211a',x,y,-F+1.75),rod(1.75,1.5,'#8b8b86',x,y,-F+4.2))));
  const wire=(...p)=>tube(p.map(q=>V3(...q)),.28,mat('#b9babb',METAL)),[dx,dy]=slimPad('D1','A'),[rx,ry]=slimPad('R1','1'),[kx,ky]=slimPad('C2','1'),[ex,ey]=A.cp,[sx,sy]=A.sp,sl=A.sl,z0=-F;
  K.BZ1=group('BZ1',rod(A.bz.d/2,A.bz.s,'#22211a',...A.bp,z0+A.bz.s/2),rod(2,.1,'#5a5850',...A.bp,z0+A.bz.s+.05));
  K.SW5=group('SW5',block(sl.w,sl.l,sl.h,'#22211a',sx,sy,z0+sl.h/2),block(2,2,sl.a,'#cfcab2',sx,sy+1.25,z0+sl.h+sl.a/2));
  K.D1=group('D1',wire([dx,dy,z0],[dx+.4,dy,z0+1.5],[dx+5,dy,z0+1.5],[dx+9.8,dy,z0+1.5],[dx+10.16,dy,z0]),rod(1.35,5.2,'#1c1b16',dx+5.08,dy,z0+1.5,'x'),rod(1.4,.8,'#e8e5d5',dx+6.9,dy,z0+1.5,'x'));
  K.R1=group('R1',wire([rx,ry,z0],[rx+.4,ry,z0+1.4],[rx+5,ry,z0+1.4],[rx+9.8,ry,z0+1.4],[rx+10.16,ry,z0]),rod(1.2,6.4,'#e3c48c',rx+5.08,ry,z0+1.4,'x'),...['#e87511','#e87511','#7a4219','#b98a22'].map((c,i)=>rod(1.26,.6,c,rx+[2.5,3.9,5.3,7.7][i],ry,z0+1.4,'x')));
  K.C2=group('C2',rod(2.3,1.9,'#d9801c',kx+2.54,ky,z0+2.6,'y'),...[0,5.08].map(d=>wire([kx+d,ky,z0],[kx+d,ky,z0+1],[kx+2.54+(d?1:-1)*1.2,ky,z0+2.2])));
  K.C1=group('C1',rod(A.el.d/2,A.el.h,'#1550a8',ex+1.27,ey,-A.back-.3-A.el.h/2),rod(A.el.d/2-.5,.15,mat('#c9ccd0',METAL),ex+1.27,ey,-A.back-.4-A.el.h),block(.2,2.6,A.el.h-.6,'#e6edf7',ex+1.27+A.el.d/2,ey,-A.back-.3-A.el.h/2));
  // ESP32: 공용 모형은 안테나가 위, 부품 면이 앞이다. 안테나가 왼쪽, 부품 면이 뒤를 향하게 돌리고 핀 헤더를 기판 쪽으로 옮긴다
  const{esp}=esp32Board(0,0,0),[px,py]=slimPad('U1','3V3'),hold=group('',esp);esp.children.slice(-40).forEach(o=>{o.position.z*=o.geometry.parameters.depth>5?-.8:-1;if(o.geometry.parameters.depth>5)o.scale.z=.75});
  hold.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0,-1,0),V3(-1,0,0),V3(0,0,-1)));hold.position.set(px+21,py-12.7,-A.back-A.hs-.8);K.U1=hold;
  // 화면에서 기판으로 가는 선 네 가닥. 앞뒤로 포개어 고정틀의 귀(x 25.6까지)와 누름대(x 27.8부터) 사이를 지나고, 홀더와 기판 사이의 2mm 틈으로 넘어가 기판 뒤에서 납땜한다
  K.WIRE=group('',...['GND','VCC','SCL','SDA'].map((n,i)=>{const x=-3.81+i*2.54,[u,v]=slimPad('U3',n),e=(A.ear[1]+5.1+A.aa.w/2-3.5)/2,z=-1.2-i*1.35,gap=A.top+1,q=-A.back-1.8;
    return tube([[x,A.pt-1.6,-s.s-3],[x,A.pt+1.2+i*.3,-s.s-3],[e-6,A.pt+2.8,z-.7],[e-.4,A.pt-5,z],[e,A.pt-8,z],[e,A.oy,z],[e,A.oy-6,z],[e-1.5,A.oy-12,z],[e-2,A.ay-10,z],[e-3,gap+6,z],[e-8,gap+1.4,z],[u+6,gap+.2,z],[u+1.5,gap,z-.4],[u,gap,(z-A.back)/2],[u,gap-.6,q],[u,v+1.5,q],[u,v,q+.2],[u,v,-A.back]].map(p=>V3(...p)),.55,mat(['#3a382f','#d3271f','#e0a800','#2e9e5b'][i]))}));
  return K}
function slimBuild(S){
  const B=SLIM,A=B.at,D=B.D,rear=-D,m=A.aa,F=A.face,K=slimParts(),shell=new THREE.Group(),door=door3(S,B.W/2,0),front=door.front,skin=new THREE.Group();S.add(shell);front.add(skin);
  shell.add(K.SHELL,K.LNUT,K.HOLDER,K.CELL,K.CLAMP,K.CTAP,K.LID,K.LBOLT);skin.add(K.PANEL,K.CAP,K.PTAP,K.FTAP,K.BOLT,K.SPACER);front.add(K.PCB,K.R1,K.D1,K.C2,K.SW5,K.BZ1,K.SW,K.U1,K.C1,K.U3,K.WIRE,K.FRAME,K.NUT);
  K.PTAP.children.forEach(s=>s.children[0].visible=false); // 앞판을 열려면 몸체에 박힌 나사를 먼저 뺀다
  const lid=K.LID,screw=K.LBOLT,cells=K.CELL,[dx,dy]=slimPad('D1','A'),[rx,ry]=slimPad('R1','1'),[px,py]=slimPad('U1','3V3'),[ex,ey]=A.cp,[sx,sy]=A.sp;
  const C=(...p)=>()=>shell.localToWorld(V3(...p)),Fz=door.at,tag=(ref,text,at,set='case')=>({ref,text,at,set}),lift=v=>{lid.position.set(v*84,0,-v*14);screw.position.z=-v*26;cells.position.z=-v*14};
  const wires=()=>[['+',-20,'#d3271f'],['-',-14,'#3a382f']].map(([n,x,c])=>{const[u,v]=slimPad('BT1',n);return[shell.localToWorld(V3(x,A.ay-m.h/2-.5,A.zb-3)),front.localToWorld(V3(u,v,-A.back)),c,.6,front.localToWorld(V3(u,v+3,-A.back-3))]});
  return{front:skin,floor:-B.H/2-3,edge:6,open:door.open,wires,onView:v=>lift(v==='back'?1:0),
    tags:[tag('U1','ESP32',Fz(px+20,py-12.7,-A.back-8)),tag('BT1','AA 건전지 4개',C(0,A.ay,A.zb)),tag('BT1','AA 건전지 4개',C(0,A.ay,rear-10),'back'),tag('LID','건전지 덮개',C(84,A.ay,rear-14),'back'),tag('LIDSCREW','덮개 나사',C(0,A.sy-6,rear-26),'back'),tag('U3','화면',Fz(0,A.oy,-8)),tag('C1','C1',Fz(ex,ey,-A.back-12)),...[['SW1','왼쪽'],['SW2','오른쪽'],['SW3','B'],['SW4','A']].map(([r,t],i)=>tag(r,t,Fz(...A.keys[i],-2),'board')),tag('SW5','전원 스위치',Fz(sx,sy,0),'board'),tag('BZ1','부저',Fz(...A.bp,0),'board'),tag('D1','D1',Fz(dx+5,dy,-3),'board'),tag('R1','R1',Fz(rx+5,ry,-3),'board'),tag('U3','화면',Fz(0,A.oy,0),'board')]};
}
function slim3d(el,pick){const y=SLIM.at.top-BOARD.h/2;viewer3d(el,{pick,start:'open',build:slimBuild,extra:[['back','뒤에서 덮개 열기']],
 views:{done:{target:[0,0,-10],from:[-110,70,300],open:0},open:{target:[46,0,0],from:[-30,90,370],open:1},board:{target:[0,y,-8],from:[-10,-40,150],open:0},back:{target:[38,0,-20],from:[-70,60,-330],open:0}}})}
