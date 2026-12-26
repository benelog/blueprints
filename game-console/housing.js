// 휴대용 게임기의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF가 모두 이 값에서 나온다.
// 바닥에는 위에 브레드보드, 아래 왼쪽에 건전지, 아래 오른쪽에 USB가 아래를 향한 ESP32를 둔다. 화면, 버튼, 부저, 전원 스위치는 앞판에 붙는다.
// 버튼은 브레드보드 실습과 같은 6×6mm 택트 스위치를 만능기판에 납땜하고, 출력한 버튼 캡으로 누른다.
const HOUSING={id:'game-console',name:'휴대용 게임기',mods:['bb','esp','oled','aa','sw'],
 params:{
  key:{n:'버튼 기판',m:'3×7cm 만능기판과 6×6mm 택트 스위치',u:'https://omronfs.omron.com/en_US/ecb/products/pdf/en-b3f.pdf',p:{w:['기판 가로',70,70,72],h:['기판 세로',30,28,32],t:['기판 두께',1.6,1,2],k:['기판에서 스위치 끝까지의 높이',5,4.3,7.3]},d:'네 귀퉁이의 볼트 구멍은 버튼 틀을 대고 표시해 3.2mm로 뚫습니다.'},
  cap:{n:'버튼 캡',p:{d:['앞판 밖으로 나온 지름',10.6,9,11],h:['앞판에서 나온 높이',3,2,5]}},
  bz:{n:'피에조 부저',m:'TDK PS1240P02BT',u:'https://cdn-shop.adafruit.com/product-files/160/160_ds.pdf',p:{d:['지름',12.2,11.5,14.2],s:['핀을 뺀 높이',6.5,3.5,8]}}},
 make(p,B){
  const {bb,esp,oled,aa,sw,key,cap,bz,box}=p,w=box.w,c=box.c,X=Housing,g=c+2; // g는 가이드까지의 폭
  const FL=2,LIFT=.2,face=FL+LIFT+key.k,back=face+key.t; // 버튼 캡의 턱 두께, 스위치까지의 틈, 앞판에서 버튼 기판의 앞면과 뒷면까지
  const W=X.up(112,2*w+bb.w+2*g+17.6,2*w+aa.w+esp.w+4*g+3),low=Math.max(aa.h+2*g,esp.l+esp.a+2*g),H=X.up(136,2*w+bb.h+2*g+1+low+8.6);
  const D=X.up(47,w+10.2+X.DUP+back+5,w+bb.t+1+22+oled.s+2.4+4.6,w+aa.t+.5+sw.h+7,w+10.2+X.DUP+bz.s+2.4+4.6);
  B.case({W,H,D,color:'#2f3f8f',panel:'#e8e3d2',sec:-W/2+w+1+g+aa.w/2});
  const top=H/2-w,by=-top+8.6; // 아래쪽 줄은 나사 기둥 위에서 시작한다
  // 바닥
  const yb=top-g-bb.h/2;B.bb(0,yb);
  const ax=-W/2+w+1+g+aa.w/2,ay=by+g+aa.h/2;B.aa(ax,ay);
  const ex=W/2-w-1-g-esp.w/2,ey=by+g+esp.l/2,E=B.esp(ex,ey,'d',22);B.port('b','USB 플러그',ex,E.usb,13,9.5);
  // 화면
  const oy=top-5-(oled.h+2*c+4.8)/2,z=-oled.s,pt=oy+oled.h/2;
  B.hole('U3','화면 창',{k:'r',x:0,y:oy+oled.o,w:oled.a,h:oled.b,r:1});
  B.holder('화면 틀','screen-frame','화면 고정틀',0,oy,{w:oled.w,h:oled.h,s:oled.s,notch:[[-7,oled.h/2-4.5,7,oled.h/2+c+3]]});
  B.ghost('U3','OLED 화면','#1b3f8a',[X.box(-oled.w/2,oled.w/2,oy-oled.h/2,pt,z,z+1.6),X.box(-Math.min(13.35,oled.w/2),Math.min(13.35,oled.w/2),pt-23.2,pt-4,z+1.6,0),X.box(-5.1,5.1,pt-2.8,pt-.3,z-2.5,z)],[X.box(-5.1,5.1,pt-2.8,pt-.3,z-2.5-X.DUP,z-2.5)],[0,0,125]);
  // 버튼: 앞판 구멍 → 캡 → 스위치 → 만능기판 순서로 놓인다. 볼트 네 개가 틀과 기판을 함께 앞판에 조인다
  const ky=-top+34-w,kx=[-25.4,-10.16,10.16,25.4],name=['왼쪽 버튼','오른쪽 버튼','B 버튼','A 버튼'],col=['#2b2b2b','#2b2b2b','#c8201c','#c8201c'];
  const bolt=[-1,1].flatMap(i=>[-1,1].map(j=>[i*(key.w/2-4),ky+j*(key.h/2-4)])),ring=(d,r)=>X.rb('z',0,ky,key.w-d,key.h-d,r,-face,0);
  B.part({ref:'버튼 틀',f:'button-frame',n:'버튼 틀',ops:[['+',ring(0,2)],['-',{...ring(4,1),c0:-face-1,c1:1}],['+',X.cyl('z',...bolt[0],8,-face,0)],...bolt.slice(1).map(b=>['+',X.cyl('z',...b,8,-face,0)]),...bolt.map(b=>['-',X.cyl('z',...b,3.4,-face-1,1)])],ex:[0,0,80],sec:bolt[0][0],note:`바깥 ${X.fmt(key.w)}×${X.fmt(key.h)}, 높이 ${X.fmt(face)}. 볼트 구멍 Ø3.4, 간격 ${X.fmt(key.w-8)}×${X.fmt(key.h-8)}`});
  B.hole('버튼 틀','버튼 틀 볼트',bolt.map(([x,y])=>({k:'c',x,y,d:3.4})));bolt.forEach(([x,y])=>B.nut(x,y,-back,[0,0,60]));B.screw('M3 둥근머리 볼트와 너트',X.boltFor(B.t+back+3.2),4);
  kx.forEach((x,i)=>{B.hole('SW'+(i+1),name[i],{k:'c',x,y:ky,d:cap.d+2*c});
    B.part({ref:'버튼 캡'+(i?' '+(i+1):''),f:'button-cap',n:'버튼 캡',q:i?0:4,copy:!!i,color:col[i],ops:[['+',X.cyl('z',x,ky,14,-FL,0)],['+',X.cyl('z',x,ky,cap.d,-FL,B.t+cap.h)]],ex:[0,0,115],sec:x,note:`턱 Ø14×${X.fmt(FL)}, 기둥 Ø${X.fmt(cap.d)}, 전체 높이 ${X.fmt(FL+B.t+cap.h)}`})});
  B.ghost('버튼 기판','버튼 기판과 스위치','#8a5a2b',[X.box(-key.w/2,key.w/2,ky-key.h/2,ky+key.h/2,-back,-face),...kx.flatMap(x=>[X.box(x-3,x+3,ky-3,ky+3,-face,-face+3.5),X.cyl('z',x,ky,3.5,-face+3.5,-FL-LIFT)])],[X.box(-key.w/2+9,key.w/2-9,ky-key.h/2+1,ky+key.h/2-1,-back-5,-back)],[0,0,60]);
  // 전원 스위치와 부저. 건전지 위쪽 자리에 둔다
  const my=(ky+key.h/2+Math.min(ay+aa.h/2,yb-bb.h/2-g))/2;
  B.sw(ax+4,my);
  const zx=ax+4+sw.w/2+4+bz.d/2+c+2.4+9;B.hole('BZ1','부저 소리 구멍',{k:'c',x:zx,y:my,d:5});
  B.holder('부저 틀','buzzer-frame','부저 고정틀',zx,my,{w:bz.d,h:bz.d,s:bz.s});
  B.ghost('BZ1','피에조 부저','#22211a',[X.cyl('z',zx,my,bz.d,-bz.s,0)],[X.box(zx-3.5,zx+3.5,my-1.5,my+1.5,-bz.s-12,-bz.s)],[0,0,125]);
  B.at={ax,ay,ex,ey,yb,oy,ky,kx,my,sx:ax+4,zx,back,face,oled,cap,key,aa,bz};
  B.rule('버튼 기판 뒤쪽과 ESP32의 점퍼선 사이',D-w-10.2-X.DUP-back,5);
  B.rule('화면 고정틀 볼트와 브레드보드의 점퍼선 사이',D-w-bb.t-1-22-oled.s-2.4-4.6,0);
 }};
if(typeof module!=='undefined')module.exports=HOUSING;
