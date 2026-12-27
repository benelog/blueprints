// 무전기의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF가 모두 이 값에서 나온다.
// 아래에는 보조배터리와 그 위를 덮는 기판 받침판, 위에는 안테나가 위를 향한 ESP32를 둔다. 금속 상자는 쓸 수 없다.
const HOUSING={id:'walkie-talkie',name:'무전기',ban:'금속 가루나 탄소 섬유가 든 재료, 금속 도료, 금속판',mods:['bb','esp','spk','pot','btn','led'],
 params:{
  pb:{n:'보조배터리',m:'얇은 5,000mAh급, 62×95×14mm',p:{w:['가로',62,40,62],l:['세로',95,80,96],t:['두께',14,8,16],u:['USB 플러그가 나온 길이',28,15,30]},d:'짧은 플러그나 ㄱ자 플러그를 쓰면 여유가 생깁니다.'},
  mic:{n:'마이크 모듈',m:'INMP441 원형 모듈, 지름 14mm',p:{d:['지름',14,12,16],s:['두께',2.2,1.4,4]}}},
 make(p,B){
  const {bb,esp,spk,pb,mic,box}=p,w=box.w,c=box.c,X=Housing,trayW=bb.h+2*c+4.8;
  const W=X.up(86,2*w+trayW+21,pb.w+2*c+23),D=X.up(58,w+30.2+spk.h+5+2,w+pb.t+1.5+2.4+bb.t+1+22+2),H=X.up(194,2*w+pb.l+2*c+pb.u+esp.l+esp.a+16);
  B.case({W,H,D,color:'#123f86',panel:'#e9c21c',r:10,sec:-12});
  const by=-H/2+w,ty=H/2-w,f=B.f;
  // 보조배터리. 옆 가이드가 좌우를, 아래 벽이 바닥을 받친다
  const py=by+1+pb.l/2,pt=py+pb.l/2;for(const s of[-1,1])for(const y of[py-pb.l/2+14,pt-26])B.rib(s*(pb.w/2+c),s*(pb.w/2+c+2),y,y+12,f+Math.min(10,pb.t-2));
  B.seat('보조배터리',0,py,pb.w,pb.l,Math.min(10,pb.t-2));
  B.ghost('BT1','보조배터리','#e9e7db',[X.box(-pb.w/2,pb.w/2,py-pb.l/2,pt,f,f+pb.t)],[X.box(6,22,pt,pt+pb.u,f+pb.t/2-4,f+pb.t/2+4)],[0,0,20]);
  // 기판 받침판: 보조배터리 위로 띄우고 기둥 4개에 나사로 고정한다
  const tz=f+pb.t+1.5,bx=0,byy=by+27.5+bb.w/2,px=Math.max(trayW/2,pb.w/2+c)+4.2,pys=[byy-bb.w/2+16,byy+bb.w/2-14];
  for(const s of[-1,1])for(const y of pys){B.add.push(X.cyl('z',s*px,y,8,f-1,tz));B.cut.push(X.cyl('z',s*px,y,box.s,tz-10,tz+1))}
  const h=bb.h/2+c,l=bb.w/2+c,ops=[['+',X.rb('z',bx,byy,trayW,bb.w+2*c+4.8,2,tz,tz+2.4)]];
  for(const s of[-1,1])for(const y of pys)ops.push(['+',X.box(s*(h-1),s*(px+4),y-5,y+5,tz,tz+2.4)]);
  for(const i of[-1,1])for(const j of[-1,1])ops.push(['+',X.box(bx+i*(h-12),bx+i*(h+2.4),byy+j*l,byy+j*(l+2.4),tz,tz+8)],['+',X.box(bx+i*h,bx+i*(h+2.4),byy+j*(l-12),byy+j*(l+2.4),tz,tz+8)]);
  for(const s of[-1,1])for(const y of pys)ops.push(['-',X.cyl('z',s*px,y,3.4,tz-1,tz+3)]);
  for(const j of[-1,0,1])ops.push(['-',X.rb('z',bx,byy+j*26,bb.h-20,14,4,tz-1,tz+3)]);
  B.part({ref:'받침판',f:'board-tray',n:'기판 받침판',ops,ex:[0,0,45],note:`안쪽 ${X.fmt(bb.h+2*c)}×${X.fmt(bb.w+2*c)}, 가이드 높이 5.6. 나사 구멍 Ø3.4, 간격 ${X.fmt(2*px)}×${X.fmt(pys[1]-pys[0])}`});
  B.screw('M3 플라스틱용 태핑 나사(기판 받침판)',10,4);
  B.bb(bx,byy,{rot:true,base:tz+2.4,corners:false});B.ghosts.at(-1).ex=[0,0,65];
  // ESP32: 안테나가 위, USB가 아래
  const ex=-12,ey=ty-4.5-esp.a-esp.l/2,E=B.esp(ex,ey,'d',22);
  // 왼쪽 옆 송신 버튼. 엄지손가락으로 누르는 자리다
  const gap=[byy+bb.w/2,ey-esp.l/2],yb=(gap[0]+gap[1])/2,m=p.btn,zb=-D+w+Math.max(pb.t,9)+m.n/2+2.5;
  B.bore('l','송신 버튼',yb,zb,m.d);B.ghost('SW1','송신 버튼','#e02a24',[X.cyl('x',yb,zb,m.d-.2,-W/2,-W/2+w+m.h),X.cyl('x',yb,zb,m.n,-W/2+w,-W/2+w+3.5),X.cyl('x',yb,zb,m.n,-W/2-2,-W/2),X.cyl('x',yb,zb,m.d-3,-W/2-6,-W/2-2)],[X.cyl('x',yb,zb,m.d-1,-W/2+w+m.h,-W/2+w+m.h+5)]);
  // 위쪽 벽의 볼륨
  const q=p.pot,vr=Math.max(q.b/2,8),vx=Math.max(ex+esp.w/2+c+3+vr,ex+9+10.2+q.b/2,W/2-11.5-vr),vz=-D/2;
  B.bore('t','볼륨 축',vx,vz,q.d);B.bore('t','볼륨 돌림 방지 턱',vx,vz+7.8,3.2);
  B.ghost('VR1','볼륨','#8d8f90',[X.cyl('y',vx,vz,q.b,ty-q.h,ty),X.box(vx-7,vx+7,ty-4.5,ty-1,vz-15.5,vz),X.cyl('y',vx,vz,q.d-.4,ty,H/2+3.4),X.cyl('y',vx,vz,14,H/2+4,H/2+16)],[X.box(vx-8,vx+8,ty-12,ty-.5,vz-17,vz-6)]);
  // 앞판: 위 스피커, 가운데 표시등, 아래 마이크
  const sy=ty-9-spk.d/2-c-3;B.speaker(0,sy);
  const my=by+8.6+mic.d/2;B.hole('MIC1','마이크 소리 구멍',{k:'c',x:0,y:my,d:2.5});
  B.holder('마이크 틀','mic-frame','마이크 고정틀',0,my,{w:mic.d,h:mic.d,s:mic.s,L:1.6,notch:[[-mic.d/2-c,-4.2,mic.d/2+c,4.2,-mic.s+.5]]});
  B.ghost('MIC1','마이크 모듈','#243a78',[X.cyl('z',0,my,mic.d,-mic.s,0),...[-1,1].map(s=>X.box(s*3.8,s*6.2,my-3.8,my+3.8,-mic.s-2.5,-mic.s))],[...[-1,1].map(s=>X.box(s*3.8,s*6.2,my-3.8,my+3.8,-mic.s-22.5,-mic.s-2.5))],[0,0,125]);
  B.led(W/2-14,yb-6,'LED1','#e0241c','송신 표시등');
  B.rule('ESP32 안테나와 스피커 자석 사이',Math.hypot(Math.max(0,ey+esp.l/2-sy-spk.b*.35),D-w-6-spk.h),15);
  B.rule('ESP32 안테나와 볼륨 몸통 사이',vx-q.b/2-ex-9,10);
  B.rule('마이크와 스피커 가장자리 사이',sy-spk.d/2-my,80);
 }};
if(typeof module!=='undefined')module.exports=HOUSING;
