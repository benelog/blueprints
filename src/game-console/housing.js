// 휴대용 게임기의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF가 모두 이 값에서 나온다.
// 하우징은 두 가지다. HOUSING은 브레드보드를 그대로 넣는 것이고, HOUSING_SLIM은 인쇄 기판(board.js)을 넣는 얇은 것이다.
// ── 브레드보드용 ──
// 바닥에는 위에 브레드보드, 아래 왼쪽에 건전지, 아래 오른쪽에 USB가 아래를 향한 ESP32를 둔다. 화면, 버튼, 부저, 전원 스위치는 앞판에 붙는다.
// 버튼은 브레드보드 실습과 같은 6×6mm 택트 스위치를 만능기판에 납땜하고, 출력한 버튼 캡으로 누른다.
const HOUSING={id:'game-console',case:'wide',name:'휴대용 게임기',mods:['bb','esp','oled','aa','sw'],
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

// ── 얇은 하우징 ── 위쪽 뒤에 건전지 홀더, 앞에 화면을 겹치고 아래쪽에 인쇄 기판을 둔다. 기판의 앞면에 버튼, 부저, 전원 스위치, 뒷면에 ESP32가 있다.
// 건전지 홀더는 열린 쪽이 뒤를 향한다. 뒷면의 덮개는 위쪽 갈고리 두 개와 아래쪽 M3 나사 하나로 고정한다. 덮개는 뒷면에서 LID만큼 나온다.
const HOUSING_SLIM={id:'game-console-slim',case:'slim',name:'얇은 휴대용 게임기',mods:['esp','oled','aa'],
 params:{
  key:{n:'기판과 버튼',m:'인쇄 기판과 6×6mm 택트 스위치',u:'https://omronfs.omron.com/en_US/ecb/products/pdf/en-b3f.pdf',p:{t:['기판 두께',1.6,1,2],k:['기판에서 스위치 끝까지의 높이',5,4.3,6]},d:'기판의 가로, 세로와 구멍 위치는 거버 파일과 같아 바꿀 수 없습니다.'},
  cap:{n:'버튼 캡',p:{d:['앞판 밖으로 나온 지름',10.6,9,11],h:['앞판에서 나온 높이',2,1.5,4]}},
  bz:{n:'피에조 부저',m:'TDK PS1240P02BT',u:'https://cdn-shop.adafruit.com/product-files/160/160_ds.pdf',p:{d:['지름',12.2,11.5,12.8],s:['핀을 뺀 높이',6.5,3.5,8]}},
  sl:{n:'슬라이드 스위치',m:'E-Switch EG1218',u:'https://sten-eswitch-13110800-production.s3.amazonaws.com/system/asset/product_line/data_sheet/119/EG.pdf',p:{w:['몸통 폭',4,3.5,5],l:['몸통 길이',11.6,8,12],h:['기판에서 몸통 윗면까지',5.4,3.5,6],a:['몸통에서 나온 손잡이',2,1.5,4]},d:'핀 세 개의 간격이 2.5mm이고 가운데가 공통인 제품을 씁니다.'},
  el:{n:'전해 커패시터 C1',m:'16V 100µF, 지름 6.3mm 이하',p:{d:['지름',6.3,5,6.5],h:['높이',11.5,7,12]}}},
 make(p,B){
  const {esp,oled,aa,key,cap,bz,sl,el,box}=p,w=box.w,c=box.c,X=Housing,b=(u0,u1,v0,v1,z0,z1)=>X.box(px(u0),px(u1),py(v0),py(v1),z0,z1),px=u=>u-BOARD.w/2,py=v=>top-v,at=(r,n)=>{const f=footOf(r),q=n?f.pads.find(a=>a[0]===n):[0,0,0];return[px(f.x+q[1]),py(f.y+q[2])]};
  const LID=2,LIP=2,GAP=.4,face=Math.max(2.2+key.k,bz.s+.3,sl.h+.3),FL=face-.2-key.k,back=face+key.t; // 덮개 두께, 홀더가 걸리는 턱의 두께, 화면과 홀더 사이, 앞판에서 기판의 앞면과 뒷면까지, 버튼 캡의 턱 두께
  const hs=2.5,can=hs+1.6+3.1,scr=oled.s+2.4; // ESP32 핀 헤더의 높이, 기판 뒷면에서 ESP32 덮개까지, 화면 고정틀의 깊이
  const D=X.up(scr+GAP+aa.t+LIP,w+back+can+1,w+back+el.h+.8),W=X.up(BOARD.w+2*(.9+11),2*(BOARD.w/2+(esp.l-48.26)/2+.5+11),2*(aa.w/2+c+1+9+w+1)),H=X.up(2*w+9.4+aa.h+2+BOARD.h+1.5);
  B.case({W,H,D,color:'#2f3f8f',panel:'#e8e3d2',sec:0});const f=B.f,rear=-D;
  const top=-H/2+w+1.5+BOARD.h,ay=top+2+aa.h/2,hb=ay-aa.h/2,ht=ay+aa.h/2,zb=rear+LIP+aa.t; // 기판의 위쪽 끝, 홀더의 가운데와 아래쪽, 위쪽 끝, 홀더 바닥의 z
  // 건전지 홀더: 뒤판의 턱에 얹고 앞에서 누름대 두 개로 조인다
  B.corners(0,ay,aa.w,aa.h,8);if(w>LIP)B.cut.push(X.box(-aa.w/2-c,aa.w/2+c,hb-c,ht+c,rear+LIP,f+1));
  const ow=aa.w-2*LIP,oh=aa.h-2*LIP;B.cut.push(X.rb('z',0,ay,ow,oh,1.5,rear-1,f+1));B.open.push({wall:'f',n:'건전지를 넣고 빼는 구멍',at:0,z:ay,s:`${X.fmt(ow)}×${X.fmt(oh)}`});
  B.seat('AA 4구 홀더',0,ay,aa.w,aa.h,8);B.ghost('BT1','AA 건전지 4개','#2b2b2b',[X.box(-aa.w/2,aa.w/2,hb,ht,rear+LIP,zb)],[],[0,0,-45]);
  const cx=aa.w/2+c+1+4.5,cl=[-12,12];
  for(const i of[-1,1])for(const y of cl){B.add.push(X.cyl('z',i*cx,ay+y,9,f-1,zb-.2));B.cut.push(X.cyl('z',i*cx,ay+y,box.s,zb-12,zb+1))}
  [-1,1].forEach((i,k)=>B.part({ref:'누름대'+(k?' 2':''),f:'holder-clamp',n:'홀더 누름대',q:k?0:2,copy:!!k,ops:[['+',X.rb('z',i*(aa.w/2-3.5+cx+4.5)/2,ay,cx+4.5-aa.w/2+3.5,33,2,zb,zb+2.4)],...cl.map(y=>['-',X.cyl('z',i*cx,ay+y,3.4,zb-1,zb+4)])],ex:[0,0,60],sec:i*cx,note:`두께 2.4. 볼트 구멍 Ø3.4, 간격 ${cl[1]-cl[0]}. 홀더의 가장자리를 3.5만큼 덮습니다`}));
  // 덮개: 위쪽 갈고리를 틈에 넣고 위로 2.2 밀면 뒤판 안쪽에 걸린다
  const y0=ht+2.4,sy=hb-6.1,ly0=sy-6,ly1=ht+9,hk=[-12,12],hw=10;
  for(const x of hk){B.cut.push(X.box(x-hw/2-.3,x+hw/2+.3,y0,y0+4.6,rear-1,f+1));B.open.push({wall:'f',n:'덮개 갈고리 틈',at:x,z:y0+2.3,s:`${X.fmt(hw+.6)}×4.6`})}
  const seat=f+1,hex=[...Array(6).keys()].map(i=>{const a=i*Math.PI/3;return[Math.cos(a)*5.7/Math.sqrt(3),sy+Math.sin(a)*5.7/Math.sqrt(3)]});
  B.add.push(X.cyl('z',0,sy,11,f-1,seat+3.2));B.cut.push(X.poly('z',[hex],seat,seat+5),X.cyl('z',0,sy,3.4,rear-1,seat+1));B.open.push({wall:'f',n:'덮개 나사',at:0,z:sy,s:'Ø3.4'});
  const lw=aa.w+4,rib=ow/2-.5;
  B.part({ref:'덮개',f:'battery-lid',n:'건전지 덮개',color:'#e8e3d2',ops:[['+',X.rb('z',0,(ly0+ly1)/2,lw,ly1-ly0,4,rear-LID,rear)],...[-1,1].map(i=>['+',X.box(i*rib,i*(rib-2),hb+LIP+3,ht-LIP-.5,rear-1,rear+1.2)]),
    ...hk.map(x=>['+',X.box(x-hw/2,x+hw/2,y0+2.4,y0+4.4,rear-1,rear+w+.2)]),...hk.map(x=>['+',X.poly('x',[[[y0+2.4,rear+w+.2],[y0+4.4,rear+w+.2],[y0+6.4,rear+w+2.3],[y0+6.4,rear+w+3.3],[y0+2.4,rear+w+3.3]]],x-hw/2,x+hw/2)]),
    ['-',X.cyl('z',0,sy,6,rear-LID-.01,rear-LID+1.4,3.4)],['-',X.cyl('z',0,sy,3.4,rear-LID-1,rear+1)]],ex:[0,0,-95],sec:hk[1],note:`바깥 ${X.fmt(lw)}×${X.fmt(ly1-ly0)}, 두께 ${LID}. 갈고리 폭 ${hw}, 걸리는 길이 2. 나사 구멍 Ø3.4, 바깥쪽 Ø6 접시 자리`});
  B.fast.push({n:'M3 접시머리 볼트와 너트(덮개)',l:X.boltFor(LID+w+1+2.4+.5),q:1});
  // 화면: 고정틀의 귀에 태핑 나사를 박으므로 뒤로 나온 너트가 없다. 핀은 건전지 홀더의 위쪽 바깥에 온다
  const pt=ht+3.2,oy=pt-oled.h/2,z=-oled.s,fw=oled.w+2*c+4.8,fh=oled.h+2*c+4.8,e=fw/2+4.1,ear=[-e,e];
  B.hole('U3','화면 창',{k:'r',x:0,y:oy+oled.o,w:oled.a,h:oled.b,r:1});
  B.part({ref:'화면 틀',f:'screen-frame',n:'화면 고정틀',ops:[['+',X.rb('z',0,oy,fw,fh,2,-scr,0)],...ear.map(x=>['+',X.rb('z',x,oy,10,10,3,-scr,0)]),...ear.map(x=>['-',X.cyl('z',x,oy,box.s,-scr-1,1)]),['-',X.rb('z',0,oy,oled.w+2*c,oled.h+2*c,0,-oled.s,1)],['-',X.rb('z',0,oy,oled.w-3.6,oled.h-3.6,1,-scr-1,1)],['-',X.box(-7,7,pt-4.5,pt+c+3,-scr-1,1)]],ex:[0,0,85],sec:oled.w/4,note:`안쪽 ${X.fmt(oled.w+2*c)}×${X.fmt(oled.h+2*c)}, 깊이 ${X.fmt(oled.s)}. 나사 밑구멍 Ø${X.fmt(box.s)}, 간격 ${X.fmt(2*e)}`});
  B.hole('화면 틀','화면 고정틀 나사',ear.map(x=>({k:'c',x,y:oy,d:3.4})));
  B.ghost('U3','OLED 화면','#1b3f8a',[X.box(-oled.w/2,oled.w/2,oy-oled.h/2,pt,z,z+1.6),X.box(-Math.min(13.35,oled.w/2),Math.min(13.35,oled.w/2),pt-23.2,pt-4,z+1.6,0),X.box(-5.1,5.1,pt-2.8,pt-.3,z-2.5,z)],[X.box(-5.1,5.1,pt-2.8,pt-.3,z-8.5,z-2.5)],[0,0,125]);
  // 태핑 나사의 길이: 화면 틀은 뒤로 나오지 않게, 누름대는 기둥에 6mm 이상 들어가게 정한다
  const tap='M3 플라스틱용 태핑 나사',ol=[10,8,6].find(l=>l<=B.t+scr)||6;B.screw(tap+'(화면 고정틀)',ol,2);B.screw(tap+'(홀더 누름대)',10,4);
  // 기판과 받침. 앞에서 넣은 볼트 세 개가 앞판, 받침, 기판을 함께 조인다
  const bolt=BOARD.holes.map(([u,v])=>[px(u),py(v)]),U=BOARD.w,V=BOARD.h;
  B.part({ref:'기판 받침',f:'board-spacer',n:'기판 받침',ops:[['+',b(0,U,0,2,-face,0)],['+',b(0,2,0,V,-face,0)],['+',b(U-2,U,0,15,-face,0)],...bolt.map(([x,y])=>['+',X.cyl('z',x,y,8,-face,0)]),['-',b(15,43.5,-1,3,-face-1,-face+3)],...bolt.map(([x,y])=>['-',X.cyl('z',x,y,3.4,-face-1,1)])],ex:[0,0,80],sec:bolt[0][0],note:`높이 ${X.fmt(face)}, 벽 2. 볼트 구멍 Ø3.4 3개`});
  B.hole('기판 받침','기판 고정 볼트',bolt.map(([x,y])=>({k:'c',x,y,d:3.4})));bolt.forEach(([x,y])=>B.nut(x,y,-back,[0,0,60]));B.screw('M3 둥근머리 볼트와 너트',X.boltFor(B.t+back+3.2),3);
  const name=['왼쪽 버튼','오른쪽 버튼','B 버튼','A 버튼'],col=['#2b2b2b','#2b2b2b','#c8201c','#c8201c'],keys=[1,2,3,4].map(i=>at('SW'+i));
  keys.forEach(([x,y],i)=>{B.hole('SW'+(i+1),name[i],{k:'c',x,y,d:cap.d+2*c});
    B.part({ref:'버튼 캡'+(i?' '+(i+1):''),f:'button-cap',n:'버튼 캡',q:i?0:4,copy:!!i,color:col[i],ops:[['+',X.cyl('z',x,y,14,-FL,0)],['+',X.cyl('z',x,y,cap.d,-FL,B.t+cap.h)]],ex:[0,0,115],sec:x,note:`턱 Ø14×${X.fmt(FL)}, 기둥 Ø${X.fmt(cap.d)}, 전체 높이 ${X.fmt(FL+B.t+cap.h)}`})});
  const bp=at('BZ1'),sp=at('SW5'),cp=at('C1'),ep=[at('U1','3V3')[0]+22.86,at('U1','3V3')[1]-12.7],er=ep[0]+esp.l/2,el0=er-esp.l,zc=-back-hs-1.6,zu=zc-1.35;
  B.hole('BZ1','부저 소리 구멍',{k:'c',x:bp[0],y:bp[1],d:5});B.hole('SW5','전원 스위치',{k:'r',x:sp[0],y:sp[1],w:6,h:10,r:1});
  const low=(u0,u1,v0,v1,h)=>b(u0,u1,v0,v1,-face,-face+h),tr=(r,h)=>{const f=footOf(r),[a,d,m,n]=f.body;return low(f.x+a,f.x+a+m,f.y+d,f.y+d+n,h)};
  B.ghost('기판','인쇄 기판과 부품','#175a39',[X.cyl('z',...bp,bz.d,-face,-face+bz.s),b(0,U,0,V,-back,-face),...keys.flatMap(([x,y])=>[X.box(x-3,x+3,y-3,y+3,-face,-face+3.5),X.cyl('z',x,y,3.5,-face+3.5,-FL-.2)]),X.box(sp[0]-sl.w/2,sp[0]+sl.w/2,sp[1]-sl.l/2,sp[1]+sl.l/2,-face,-face+sl.h),X.box(sp[0]-1,sp[0]+1,sp[1]-2.25,sp[1]+2.25,-face+sl.h,-face+sl.h+sl.a),tr('D1',2.7),tr('R1',2.5),tr('C2',5),X.cyl('z',cp[0]+1.27,cp[1],el.d,-back-el.h-.3,-back)],
   [b(16,42,1,6,-back-3,-back)],[0,0,60]);
  B.ghost('U1','ESP32 보드','#2a4d3a',[X.box(el0,er,ep[1]-esp.w/2,ep[1]+esp.w/2,-back-hs-1.6,-back-hs),X.box(el0-esp.a,el0-esp.a+25.5,ep[1]-9,ep[1]+9,zc-3.1,zc),X.box(er-5,er+1,ep[1]-4,ep[1]+4,zc-2.7,zc),...[-1,1].map(i=>X.box(ep[0]-24.1,ep[0]+24.1,ep[1]+i*12.7-1.25,ep[1]+i*12.7+1.25,-back-hs,-back))],[X.box(er+1,er+20,ep[1]-6,ep[1]+6,zu-4,zu+4)],[0,0,20]);
  B.port('r','USB 플러그',ep[1],zu,13,9.5);B.rib(el0+14,el0+16,ep[1]-7,ep[1]+7,zc-3.1-.5); // 앞판을 누를 때 ESP32가 뒤로 밀리지 않게 받치는 벽
  B.total=B.t+D+LID;B.at={ay,oy,pt,top,face,back,FL,keys,bp,sp,cp,ep,er,el0,zc,zu,zb,rear,sy,ly0,ly1,lw,ow,oh,hk,hw,y0,cx,cl,bolt,ear,scr,LID,LIP,hs,fw,fh,GAP,oled,aa,cap,key,bz,sl,el,esp};
  // 두께의 구성. 앞에서 뒤로 [이름, 두께, 구분]. 구분은 틈(gap)과 회로 보드(mcu)에만 쓴다. 화면과 건전지가 겹치는 곳, 기판과 ESP32가 겹치는 곳
  B.stack=[['앞판',B.t],['화면과 고정틀',scr],['틈',D-LIP-aa.t-scr,'gap'],['AA 건전지와 홀더',aa.t],['뒤판의 턱',LIP],['건전지 덮개',LID]];
  B.stack2=[['앞판',B.t],['버튼과 부저',face],['인쇄 기판',key.t],['핀 헤더',hs],['ESP32 보드',can-hs,'mcu'],['틈',D-w-back-can,'gap'],['뒤판',w]];
  B.rule('화면 고정틀과 건전지 홀더 사이',D-LIP-aa.t-scr,.3);B.rule('ESP32의 덮개와 뒤판 사이',D-w-back-can,.5);B.rule('C1의 끝과 뒤판 사이',D-w-back-el.h-.3,.3);
  B.rule('건전지 구멍과 덮개 나사 사이의 플라스틱',hb+LIP-sy-1.7,5);
 }};
const HOUSINGS=[HOUSING,HOUSING_SLIM];
if(typeof module!=='undefined')module.exports=HOUSINGS;
