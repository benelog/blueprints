// 블루투스 스피커의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF가 모두 이 값에서 나온다.
// 칸막이 두 개로 좌우 스피커 방을 나누고 회로는 가운데 칸에 둔다. 테두리와 칸막이 위에 폼 테이프를 붙여 공기가 새지 않게 한다.
const HOUSING={id:'bt-speaker',name:'블루투스 스피커',ban:'금속 가루나 탄소 섬유가 든 재료, 금속 도료, 금속판',mods:['bb','esp','spk','pot','led','usb'],
 params:{room:{n:'스피커 방',p:{w:['방의 안쪽 폭',84,68,84]},d:'폭을 줄이면 용적이 줄어 저음이 약해집니다.'}},
 make(p,B){
  const {bb,esp,spk,usb,box,room}=p,w=box.w,c=box.c,X=Housing,pw=2.4,half=Math.max(46,bb.w/2+c+3.2);
  const W=X.up(2*(half+pw+room.w+w)),H=X.up(116,2*w+bb.h+esp.w+4*c+27),D=70;
  B.case({W,H,D,color:'#8a5a2b',panel:'#3a3833',r:10,sec:0});
  const by=-H/2+w,ty=H/2-w,f=B.f;
  for(const s of[-1,1]){B.rib(s*half,s*(half+pw),by-1,ty+1,0);B.boss(s*(half+pw/2),H/2-6.5);B.boss(s*(half+pw/2),-H/2+6.5);B.cut.push(X.cyl('x',ty-18,-D+w+44,5,Math.min(s*(half-2),s*(half+pw+2)),Math.max(s*(half-2),s*(half+pw+2))))}
  // 가운데 칸: 아래 브레드보드, 가운데 ESP32, 위 USB-C 단자
  const yb=by+1+bb.h/2;B.bb(0,yb);
  const ey=yb+bb.h/2+c+3+c+2+esp.w/2,ex=8;B.esp(ex,ey,'l',22);
  // USB-C 기판을 세워 끼우는 홈. 플러그는 바닥판(뒷면)으로 들어온다
  const uy=ty-9,g=usb.w/2+c;for(const s of[-1,1])B.add.push(X.box(s*(g-2),s*(g+2.4),uy-3.4,uy+3.4,f-1,f+usb.l-2));B.cut.push(X.box(-g,g,uy-.95,uy+.95,f,f+usb.l));
  B.seat('USB-C 단자 기판(세움)',0,uy,usb.w,1.6-.0,usb.l-2);const uz=uy+.8+(usb.h-1.6)/2;B.port('f','USB-C 플러그',0,uz,13,7.5);
  B.ghost('J1','USB-C 단자 기판','#26352c',[X.box(-usb.w/2,usb.w/2,uy-.8,uy+.8,f,f+usb.l),X.box(-4.5,4.5,uy+.8,uy-.8+usb.h,f,f+7.4)],[X.box(-usb.w/2+3,usb.w/2-3,uy-3,uy+3,f+usb.l,f+usb.l+20)]);
  // 앞판
  const sx=half+pw+room.w/2;B.speaker(-sx,0,'SP1','왼쪽 스피커');B.speaker(sx,0,'SP2','오른쪽 스피커');
  const r=B.parts.filter(q=>q.ref.startsWith('고정 고리'));Object.assign(r[0],{n:'스피커 고정 고리',f:'speaker-ring',q:2});Object.assign(r[1],{n:'스피커 고정 고리',copy:true});
  B.pot(0,-14);B.led(0,24,'LED1','#2f7be0','연결 표시등');
  const L=room.w*(H-2*w)*(D-w)/1e6-spk.d*spk.d*.785*spk.h*.6/1e6;B.rule('스피커 방 하나의 용적',L,.35,'L');
  B.rule('ESP32 안테나와 스피커 자석 사이',sx-spk.b*.35-(ex+esp.l/2+esp.a),20);
 }};
if(typeof module!=='undefined')module.exports=HOUSING;
