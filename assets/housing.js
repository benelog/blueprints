// 하우징 공용 코드. 제품 폴더의 housing.js가 치수 데이터(HOUSING)를 정하고, 여기서 같은 데이터로 3D 미리보기, STL, DXF, 치수 도면, 1:1 구멍 도면, 주문 사양서를 만든다.
// 단위는 mm. x는 오른쪽, y는 위쪽, z는 앞쪽이고 앞판의 뒷면이 z=0이다. 몸체는 z가 -D에서 0까지다.
//   const HOUSING={id,name,ban,mods:['bb','esp',...],set:{esp:{w:28}},params:{own:{n,p}},make(p,B){...}}
//   ban은 주문 사양서에 넣을 금지 재료, mods는 MODS에서 쓸 기준 제품, params는 이 제품에만 있는 치수, make는 배치. p.bb.w처럼 읽는다.
// 앞의 Housing은 화면 없이도 돌아가므로 tools/housing.mjs가 같은 코드를 검사한다. 뒤의 housingPage가 화면을 만든다.
const Housing=(()=>{
// ── 기준 제품의 치수 ── [이름, 기준값, 최소, 최대]
const MODS={
  box:{n:'상자',p:{w:['벽과 바닥 두께',2.5,2,4],t:['앞판 두께',3,2,5],c:['끼움 여유(한쪽)',.3,.15,.5],s:['M3 나사 밑구멍 지름',2.7,2.4,4.1]},d:'황동 인서트를 쓰면 밑구멍을 4.0으로 바꿉니다.'},
  bb:{n:'하프 브레드보드',m:'BusBoard BB400',u:'https://www.busboard.com/documents/datasheets/BPS-DAT-(BB400)-Datasheet.pdf',p:{w:['긴 변',84,80,86],h:['짧은 변',54.3,52,56],t:['두께',8.5,8,10]}},
  esp:{n:'ESP32 개발 보드',m:'Espressif ESP32-DevKitC V4',u:'https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html',p:{w:['폭',27.94,25,29],l:['길이(안테나 제외)',48.26,46,55],a:['안테나가 나온 길이',6.04,0,7]},d:'이름이 같은 호환 보드는 폭과 길이가 다릅니다.'},
  oled:{n:'OLED 화면 0.96인치',m:'Joy-IT SBC-OLED01',u:'https://joy-it.net/files/files/Produkte/SBC-OLED01/SBC-OLED01_Datasheet_2022-01-06.pdf',p:{w:['기판 폭',27.4,24,30],h:['기판 높이',27.8,24,30],s:['기판 뒷면에서 유리 앞면까지',3.2,2.4,4.5],a:['창 폭',25,23,27],b:['창 높이',14,12,16],o:['창 중심이 핀 쪽으로 치우친 거리',2.4,0,4]}},
  scd:{n:'CO₂ 센서 모듈',m:'Adafruit SCD-41 (5190)',u:'https://learn.adafruit.com/adafruit-scd-40-and-scd-41/downloads',p:{w:['기판 폭',25.4,20,30],h:['기판 높이',22.86,20,30],a:['나사 구멍 간격(가로)',20.32,14,25],b:['나사 구멍 간격(세로)',17.78,14,25],k:['기판에서 센서 윗면까지',6.5,5,9]}},
  spk:{n:'스피커 50mm',m:'Visaton K 50 (8Ω)',u:'https://asset.conrad.com/media10/add/160267/c1/-/de/000710690DS01/datasheet-710690-visaton-2901-mini-loudspeaker-noise-emission-83-db-2-w-1-pcs.pdf',p:{d:['테두리 지름',50,40,58],b:['뒤쪽 틀 지름',45,34,54],f:['테두리 높이',2.7,1.5,5],h:['전체 깊이',17,10,24]}},
  pot:{n:'볼륨',m:'Alpha RV16AF 16mm',u:'https://static.rapidonline.com/pdf/571100_v1.pdf',p:{d:['나사부 구멍 지름',7.4,6.2,8.2],b:['몸통 지름',17,9,24],h:['앞판 뒤쪽 깊이',9.1,6,14]}},
  sw:{n:'토글 스위치',m:'MTS-102',u:'https://store.comet.bg/download-file.php?id=28224',p:{d:['나사부 구멍 지름',6.2,5,12.4],w:['몸통 폭',13.2,8,20],l:['몸통 높이',7.9,7,14],h:['단자까지의 깊이',15.8,10,22]}},
  btn:{n:'누름 버튼(패널형)',m:'12mm 구멍, 누르는 동안만 붙는 제품',p:{d:['구멍 지름',12.2,6.2,16.2],n:['너트 지름',17.5,10,21],h:['앞판 뒤쪽 깊이',25,10,28]},d:'깊이는 제품마다 달라 넉넉히 정한 가정값입니다.'},
  led:{n:'LED 5mm',m:'지름 5mm, 턱 지름 5.9mm',p:{d:['구멍 지름',5.2,5,8.2]}},
  usb:{n:'USB-C 전원 단자 기판',m:'Adafruit USB-C 브레이크아웃(4090)',u:'https://www.adafruit.com/product/4090',p:{w:['기판 폭',20.4,14,24],l:['기판 깊이',14.2,10,24],h:['단자를 포함한 두께',5,4,6]}},
  aa:{n:'AA 4구 홀더',m:'NTE 23-BH2-8 (한 면에 4개)',p:{w:['가로',62.6,60,66],h:['세로',57.3,56,60],t:['두께',15.8,14,18]}},
};
const DUP=20,EAR=9,NUT=[6.6,4.6]; // 점퍼선 커넥터(14mm)와 구부릴 공간, 볼트 자리의 길이, M3 너트의 지름과 볼트 끝까지의 길이

// ── 도형 데이터 ── 축에 수직인 평면의 좌표: x축은 (y,z), y축은 (x,z), z축은 (x,y)
const box=(x0,x1,y0,y1,z0,z1)=>({k:'box',a:[Math.min(x0,x1),Math.min(y0,y1),z0],b:[Math.max(x0,x1),Math.max(y0,y1),z1]});
const rb=(ax,u,v,w,h,r,c0,c1)=>({k:'poly',ax,p:[rrect(u,v,w,h,r)],c0,c1});
const cyl=(ax,u,v,d,c0,c1,d2)=>({k:'cyl',ax,u,v,d,d2,c0,c1});
const poly=(ax,p,c0,c1)=>({k:'poly',ax,p,c0,c1});
const seg=d=>Math.max(24,Math.min(120,8*Math.ceil(d*Math.PI/7.2)));
const circ=(x,y,d)=>{const n=seg(d);return Array.from({length:n},(_,i)=>{const a=i/n*2*Math.PI;return[x+Math.cos(a)*d/2,y+Math.sin(a)*d/2]})};
function rrect(x,y,w,h,r=0){if(!r)return[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
  r=Math.min(r,w/2-.01,h/2-.01);const P=[],n=Math.max(3,Math.ceil(r*1.3));[[1,-1,-90],[1,1,0],[-1,1,90],[-1,-1,180]].forEach(([i,j,a])=>{for(let k=0;k<=n;k++){const t=(a+90*k/n)*Math.PI/180;P.push([x+i*(w/2-r)+Math.cos(t)*r,y+j*(h/2-r)+Math.sin(t)*r])}});return P}
const loopOf=h=>h.k==='c'?circ(h.x,h.y,h.d):rrect(h.x,h.y,h.w,h.h,h.r);
// 가운데에서 시작하는 육각 배열. 원 안에 들어오는 구멍만 남긴다
const grille=(x,y,D,d=3,gap=5)=>{const o=[],n=Math.ceil(D/gap);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const u=(i+j/2)*gap,v=j*gap*Math.sqrt(3)/2;if(Math.hypot(u,v)+d/2<=D/2)o.push({k:'c',x:x+u,y:y+v,d})}return o};
const up=(...v)=>Math.ceil(Math.max(...v)-1e-6); // 바깥 치수는 1mm 단위로 올린다
const BOLT=[6,8,10,12,16,20,25,30,35,40,45,50,55,60],boltFor=l=>BOLT.find(b=>b>=l-.01)||Math.ceil(l/5)*5;

// ── 배치 ── 제품의 make가 이 객체에 모듈을 놓으면 몸체, 앞판, 고정 부품에 필요한 형상이 함께 생긴다
class Builder{
  constructor(p){this.p=p;this.parts=[];this.ghosts=[];this.holes=[];this.open=[];this.seats=[];this.fast=[];this.rules=[];this.add=[];this.cut=[];this.w=p.box.w;this.t=p.box.t;this.c=p.box.c}
  // 뚜껑이 앞판인 상자. outer는 앞판에서 본 바깥 크기, D는 앞판을 뺀 깊이
  case({W,H,D,r=8,mat='PLA 또는 PETG',color='#1d7a5a',panel='#e4dfcc',sec=0}){Object.assign(this,{W,H,D,r,f:-D+this.w,ix:W/2-this.w,iy:H/2-this.w,sec,mat,color,panelColor:panel});
    for(const i of[-1,1])for(const j of[-1,1])this.boss(i*(W/2-6.5),j*(H/2-6.5));return this}
  boss(x,y){this.add.push(cyl('z',x,y,9,this.f-1,0));this.cut.push(cyl('z',x,y,this.p.box.s,-12,1));(this.screws??=[]).push([x,y])}
  hole(ref,n,items){this.holes.push({ref,n,items:[].concat(items)})}
  part(o){this.parts.push({q:1,mat:this.mat,color:'#c98a2d',ex:[0,0,40],...o})}
  ghost(ref,n,color,s,keep=[],ex=[0,0,0]){this.ghosts.push({ref,n,color,s,keep,ex})}
  screw(n,l,q){const f=this.fast.find(f=>f.n===n&&f.l===l);f?f.q+=q:this.fast.push({n,l,q})}
  seat(n,x,y,w,h,d){this.seats.push({n,x,y,w,h,d})}
  rule(n,v,min,unit='mm'){this.rules.push({n,v,min,unit,ok:v>=min-1e-6})}
  nut(x,y,z,ex){this.ghost('볼트','볼트 끝과 너트','#c3c6c8',[cyl('z',x,y,NUT[0],z-NUT[1],z)],[],ex)}
  // 바닥에서 솟은 모서리 가이드. 모듈의 네 모서리를 잡는다
  corners(x,y,w,h,z,arm=12){const c=this.c;for(const i of[-1,1])for(const j of[-1,1]){const X=x+i*(w/2+c),Y=y+j*(h/2+c);this.add.push(box(X-i*arm,X+i*2,Y,Y+j*2,this.f-1,this.f+z),box(X,X+i*2,Y-j*arm,Y+j*2,this.f-1,this.f+z))}}
  rib(x0,x1,y0,y1,top){this.add.push(box(x0,x1,y0,y1,this.f-1,top))}
  // 벽의 구멍. wall은 l, r, t, b(앞에서 본 왼쪽, 오른쪽, 위, 아래), f(바닥판). at은 벽을 따라간 위치, z는 깊이
  port(wall,n,at,z,w,h,r=1.5){const[ax,a,b]=this.span(wall);this.cut.push(rb(ax,at,z,w,h,r,a,b));this.open.push({wall,n,at,z,s:`${fmt(w)}×${fmt(h)}`})}
  bore(wall,n,at,z,d){const[ax,a,b]=this.span(wall);this.cut.push(cyl(ax,at,z,d,a,b));this.open.push({wall,n,at,z,s:'Ø'+fmt(d)})}
  span(k){const{W,H,D,w}=this,e=.5;return k==='l'?['x',-W/2-e,-W/2+w+e]:k==='r'?['x',W/2-w-e,W/2+e]:k==='t'?['y',H/2-w-e,H/2+e]:k==='b'?['y',-H/2-e,-H/2+w+e]:['z',-D-e,-D+w+e]}
  // 폭 2.5mm 통풍 틈을 6mm 간격으로 낸다. 틈의 긴 쪽이 z 방향이라 받침 없이 출력된다
  vents(wall,from,to,z0,z1){const n=Math.floor((to-from-2.5)/6)+1,s=(from+to)/2-(n-1)*3,[ax,a,b]=this.span(wall);for(let i=0;i<n;i++)this.cut.push(rb(ax,s+i*6,(z0+z1)/2,2.5,z1-z0,1.2,a,b));this.open.push({wall,n:`통풍 틈 ${n}개, 6mm 간격`,at:(from+to)/2,z:(z0+z1)/2,s:`2.5×${fmt(z1-z0)}`})}

  // ── 모듈 ──
  bb(x,y,{rot=false,base=this.f,corners=true}={}){const m=this.p.bb,w=rot?m.h:m.w,h=rot?m.w:m.h,z=base+m.t+1;if(corners)this.corners(x,y,w,h,6);this.seat('하프 브레드보드',x,y,w,h,6);
    this.ghost('기판','브레드보드','#eceadf',[box(x-w/2,x+w/2,y-h/2,y+h/2,base,z)],[box(x-w/2+1.5,x+w/2-1.5,y-h/2+1.5,y+h/2-1.5,z,z+DUP+2)]);return z+DUP+2}
  // 부품 면이 바닥, 핀이 앞을 향한다. 은색 덮개를 받침대에 양면테이프로 붙이고 가장자리 가이드가 USB를 꽂는 힘을 받는다. dir은 USB가 향하는 쪽
  esp(x,y,dir,plug=22){const m=this.p.esp,L=m.l/2,V=m.w/2,c=this.c,f=this.f,R={l:(u,v)=>[u,v],r:(u,v)=>[-u,-v],d:(u,v)=>[-v,u],u:(u,v)=>[v,-u]}[dir];
    const b=(u0,u1,v0,v1,z0,z1)=>{const[a,s]=R(u0,v0),[d,e]=R(u1,v1);return box(x+a,x+d,y+s,y+e,f+z0,f+z1)},A=this.add,g=(...a)=>A.push(b(...a));
    g(L-17,L-4,-7,7,-1,3);for(const s of[-1,1]){g(-L+2,L-21,s*(V-2.3),s*(V-.3),-1,4.4);g(-L+5,L-5,s*(V+c),s*(V+c+2),-1,8.2);g(L+c,L+c+2,s*9.7,s*(V+c+2),-1,8.2);g(-L-c-2,-L-c,s*7.5,s*(V+c+2),-1,8.2);g(L-5.1,L+c+2,s*(V+c),s*(V+c+2),-1,8.2);g(-L-c-2,-L+5.1,s*(V+c),s*(V+c+2),-1,8.2)}
    this.seat('ESP32 보드',x,y,...(dir==='l'||dir==='r'?[m.l,m.w]:[m.w,m.l]),8.2);
    this.ghost('U1','ESP32 보드','#2a4d3a',[b(-L,L,-V,V,6.1,7.7),b(L-19.5,L+m.a,-9,9,3,6.1),b(-L-1,-L+5,-4,4,3.3,6.1),...[-1,1].flatMap(s=>[b(-L+.1,L-.1,s*(V-2.5),s*(V-.1),7.7,10.2),b(-L+.5,L-.5,s*(V-2),s*(V-.6),4.6,6.1)])],
      [b(-L+.2,L-.2,-V+.2,V-.2,10.2,10.2+DUP),...(plug?[b(-L-plug,-L-1,-6,6,.6,8.8)]:[])]);
    return{top:f+10.2+DUP,usb:f+4.7,ant:R(L+m.a/2,0).map((v,i)=>v+[x,y][i])}}
  aa(x,y,{rot=false}={}){const m=this.p.aa,w=rot?m.h:m.w,h=rot?m.w:m.h;this.corners(x,y,w,h,8);this.seat('AA 4구 홀더',x,y,w,h,8);this.ghost('BT1','AA 건전지 4개','#2b2b2b',[box(x-w/2,x+w/2,y-h/2,y+h/2,this.f,this.f+m.t+.5)]);return this.f+m.t+.5}
  pot(x,y,ref='VR1',n='볼륨'){const m=this.p.pot;this.hole(ref,n+' 축',{k:'c',x,y,d:m.d});this.hole(ref,n+' 돌림 방지 턱',{k:'c',x:x-7.8,y,d:3.2});
    this.ghost(ref,n,'#8d8f90',[cyl('z',x,y,m.b,-m.h,0),box(x-7,x+7,y-15.5,y,-4.5,-1),cyl('z',x,y,m.d-.4,0,this.t+3.4),cyl('z',x,y,6,this.t+3.4,this.t+12)],[box(x-8,x+8,y-17,y-6,-12,-.5)],[0,0,125]);return m.h+4}
  sw(x,y){const m=this.p.sw;this.hole('SW1','전원 스위치',{k:'c',x,y,d:m.d});this.ghost('SW1','전원 스위치','#1f6fd1',[box(x-m.w/2,x+m.w/2,y-m.l/2,y+m.l/2,-m.h+6.3,0),...[-4.7,0,4.7].map(d=>box(x+d-.6,x+d+.6,y-.6,y+.6,-m.h,-m.h+6.4)),cyl('z',x,y,m.d-.2,0,this.t+5.8),cyl('z',x,y,3,this.t+5.8,this.t+16)],[box(x-m.w/2,x+m.w/2,y-m.l/2,y+m.l/2,-m.h-7,-m.h)],[0,0,150])}
  btn(x,y,ref='SW1',n='누름 버튼'){const m=this.p.btn;this.hole(ref,n,{k:'c',x,y,d:m.d});this.ghost(ref,n,'#ffd21f',[cyl('z',x,y,m.d-.2,-m.h,0),cyl('z',x,y,m.n,-3.5,0),cyl('z',x,y,m.n,this.t,this.t+2),cyl('z',x,y,m.d-4,this.t+2,this.t+7)],[cyl('z',x,y,m.d-1,-m.h-6,-m.h)],[0,0,150])}
  led(x,y,ref,color,n){const d=this.p.led.d;this.hole(ref,n,{k:'c',x,y,d});this.ghost(ref,n,color,[cyl('z',x,y,d+.7,-1,0),cyl('z',x,y,d-.2,0,this.t+2),cyl('z',x,y,d-.2,this.t+2,this.t+4.4,d*.45)],[cyl('z',x,y,5,-14,-1)],[0,0,150])}
  // 모듈의 가장자리를 뒤에서 눌러 앞판에 붙이는 틀. 모듈의 나사 구멍을 쓰지 않아 호환 제품에도 맞추기 쉽다. s는 앞판에서 모듈 뒷면까지, side는 볼트가 놓이는 방향
  holder(ref,f,n,x,y,{w,h,s,L=1.8,side='x',notch=[],back=2.4}){const c=this.c,W=w+2*c+4.8,H=h+2*c+4.8,z=-s-back,e=(side==='x'?W:H)/2+EAR/2-.4,o=[['+',rb('z',x,y,W,H,2,z,0)]],P=side==='x'?[[x-e,y],[x+e,y]]:[[x,y-e],[x,y+e]];
    P.forEach(([a,b])=>o.push(['+',rb('z',a,b,side==='x'?EAR+1:10,side==='x'?10:EAR+1,3,z,0)]));P.forEach(([a,b])=>o.push(['-',cyl('z',a,b,3.4,z-1,1)]));
    o.push(['-',rb('z',x,y,w+2*c,h+2*c,0,-s,1)],['-',rb('z',x,y,w-2*L,h-2*L,1,z-1,1)],...notch.map(([a,b,d,g,q])=>['-',box(x+a,x+d,y+b,y+g,z-1,q??1)]));
    this.part({ref,f,n,ops:o,ex:[0,0,85],sec:x+w/4,note:`안쪽 ${fmt(w+2*c)}×${fmt(h+2*c)}, 깊이 ${fmt(s)}. 볼트 구멍 Ø3.4, 간격 ${fmt(2*e)}`});
    this.hole(ref,n+' 볼트',P.map(([a,b])=>({k:'c',x:a,y:b,d:3.4})));P.forEach(([a,b])=>this.nut(a,b,z,[0,0,55]));this.screw('M3 둥근머리 볼트와 너트',boltFor(this.t-z+3.2),2);return-z}
  // 스피커의 테두리를 뒤에서 누르는 고리. 볼트 4개로 앞판에 고정한다
  speaker(x,y,ref='SP1',n='스피커',open=.86){const m={...this.p.spk,b:Math.min(this.p.spk.b,this.p.spk.d-3)}, /* 뒤쪽 틀은 테두리보다 작다 */c=this.c,R=m.d/2+c+2.4,z=-m.f-2.6,e=R+3,a=[45,135,225,315].map(t=>[x+e*Math.cos(t*Math.PI/180),y+e*Math.sin(t*Math.PI/180)]);
    this.part({ref:'고정 고리 '+ref,f:'ring-'+ref.toLowerCase(),n:n+' 고정 고리',ops:[['+',cyl('z',x,y,2*R,z,0)],...a.map(([u,v])=>['+',cyl('z',u,v,9,z,0)]),...a.map(([u,v])=>['-',cyl('z',u,v,3.4,z-1,1)]),['-',cyl('z',x,y,m.d+2*c,-m.f,1)],['-',cyl('z',x,y,Math.min(m.b+1.2,m.d-2),z-1,1)]],ex:[0,0,80],sec:x,note:`테두리 자리 Ø${fmt(m.d+2*c)}, 깊이 ${fmt(m.f)}. 볼트 구멍 Ø3.4, 중심에서 ${fmt(e)}`});
    this.hole(ref,n+' 소리 구멍',grille(x,y,m.d*open));this.hole(ref,n+' 고정 볼트',a.map(([u,v])=>({k:'c',x:u,y:v,d:3.4})));a.forEach(([u,v])=>this.nut(u,v,z,[0,0,80]));this.screw('M3 둥근머리 볼트와 너트',boltFor(this.t-z+3.2),4);
    this.ghost(ref,n,'#4a4a46',[cyl('z',x,y,m.d,-m.f,0),cyl('z',x,y,m.b,-m.h*.55,-m.f),cyl('z',x,y,m.b*.7,-m.h,-m.h*.55)],[cyl('z',x,y,m.b*.7,-m.h-5,-m.h)],[0,0,125]);return m.h+5}
  // USB-C 단자 기판을 바닥에 눕히고 벽의 구멍으로 플러그가 들어온다. 뒤쪽 턱이 꽂는 힘을 받는다
  usb(wall,at){const m=this.p.usb,c=this.c,s=wall==='l'?-1:1,X=s*this.ix,f=this.f,w=m.w/2,u=d=>X-s*d;
    this.add.push(box(u(1.5),u(m.l-1),at-w+3,at+w-3,f-1,f+2),box(u(m.l+c+.3),u(m.l+c+2.3),at-w-c-2,at+w+c+2,f-1,f+5),...[-1,1].map(j=>box(u(1),u(m.l+c+2.3),at+j*(w+c),at+j*(w+c+2),f-1,f+5)));
    this.seat('USB-C 단자 기판',u(m.l/2+.3),at,m.l,m.w,5);const z=f+2+1.6+(m.h-1.6)/2;this.port(wall,'USB-C 플러그',at,z,13,7.5);
    this.ghost('J1','USB-C 단자 기판','#26352c',[box(u(.3),u(m.l+.3),at-w,at+w,f+2,f+3.6),box(u(.3),u(7.6),at-4.5,at+4.5,f+3.6,f+2+m.h)],[box(u(8),u(m.l),at-w+1,at+w-1,f+3.6,f+3.6+DUP)])}

  done(){const{W,H,D,w,t,r,f}=this;
    const outer=rb('z',0,0,W,H,r,-D,0),inner=rb('z',0,0,W-2*w,H-2*w,Math.max(1,r-w),f,1);
    // 더하는 형상은 상자 바깥으로 나가지 않게 자른 뒤 껍데기와 합친다
    const body={ref:'몸체',f:'body',n:'몸체',q:1,mat:this.mat,color:this.color,ex:[0,0,0],sec:this.sec,wide:1,ops:[...this.add.map(s=>['+',s]),['&',outer],['+',{k:'shell',o:outer,i:inner}],...this.cut.map(s=>['-',s])],note:`바깥 ${fmt(W)}×${fmt(H)}×${fmt(D)}, 벽과 바닥 ${fmt(w)}, 모서리 R${fmt(r)}`};
    this.holes.push({ref:'나사',n:'몸체 고정 나사',items:this.screws.map(([x,y])=>({k:'c',x,y,d:3.4}))});this.fast.unshift({n:'M3 플라스틱용 태핑 나사(몸체 고정)',l:boltFor(t+8),q:this.screws.length});
    this.holes.forEach((h,i)=>h.id=String.fromCharCode(65+i%26)+(i>25?Math.floor(i/26):''));
    const items=this.holes.flatMap(h=>h.items),outline={k:'r',x:0,y:0,w:W,h:H,r};
    const panel={ref:'앞판',f:'front',n:'앞판',q:1,mat:this.panelMat||'PLA 또는 PETG 출력, 아크릴이나 합판 레이저 절단',color:this.panelColor,ex:[0,0,150],flat:1,ops:[['+',poly('z',[loopOf(outline),...items.map(loopOf)],0,t)]],note:`${fmt(W)}×${fmt(H)}, 두께 ${fmt(t)}, 모서리 R${fmt(r)}`};
    this.panel={outline,holes:this.holes,t};this.flats={'앞판':{outline,items},...(this.flats||{})};this.parts.unshift(body,panel);for(const o of[...this.parts,...this.ghosts])if(o.ex[2]>=80)o.ex=[o.ex[0],o.ex[1]-H*.5,o.ex[2]]; // 분해하면 앞판 쪽을 아래로도 내려 몸체 안이 보이게 한다
    return this}
}
const fmt=v=>String(+(+v).toFixed(2));

// ── 계산 ──
const defaults=spec=>{const o={};for(const k of['box',...spec.mods])o[k]=Object.fromEntries(Object.entries(MODS[k].p).map(([a,v])=>[a,spec.set?.[k]?.[a]??v[1]]));for(const k in spec.params||{})o[k]=Object.fromEntries(Object.entries(spec.params[k].p).map(([a,v])=>[a,v[1]]));return o};
const groups=spec=>[...['box',...spec.mods].map(k=>[k,MODS[k]]),...Object.entries(spec.params||{})];
const design=(spec,p=defaults(spec))=>{const B=new Builder(p);spec.make(p,B);return B.done()};

// 도형을 Manifold 입체로 바꾼다. K는 manifold-3d 모듈
function maker(K){const{Manifold:M,CrossSection:C}=K,bin=[],keep=o=>(bin.push(o),o),AX={x:[0,1,0,0,0,0,1,0,1,0,0,0,0,0,0,1],y:[1,0,0,0,0,0,1,0,0,-1,0,0,0,0,0,1]};
  const along=(o,ax,c)=>{const m=keep(o.translate(0,0,ax==='y'?-c[1]:c[0]));return ax==='z'?m:keep(m.transform(AX[ax]))}; // y축은 z를 -y로 돌리므로 구간을 뒤집는다
  const shape=s=>{if(s.k==='box')return keep(keep(M.cube(s.b.map((v,i)=>v-s.a[i]))).translate(s.a));
    if(s.k==='shell')return keep(shape(s.o).subtract(shape(s.i)));
    const l=s.c1-s.c0;if(s.k==='cyl'){let c=keep(M.cylinder(l,(s.ax==='y'?s.d2??s.d:s.d)/2,(s.ax==='y'?s.d:s.d2??s.d)/2,seg(s.d)));c=keep(c.translate(s.u,s.v,0));return along(c,s.ax,[s.c0,s.c1])}
    return along(keep(keep(C.evenOdd(s.p)).extrude(l)),s.ax,[s.c0,s.c1])};
  const union=l=>l.length>1?keep(M.union(l)):l[0];
  const solid=ops=>{let cur=null,i=0;while(i<ops.length){const k=ops[i][0],l=[];while(i<ops.length&&ops[i][0]===k)l.push(shape(ops[i++][1]));const u=union(l);cur=!cur?u:keep(k==='+'?cur.add(u):k==='-'?cur.subtract(u):cur.intersect(u))}return cur};
  return{solid,shape,union,keep,free(){bin.forEach(o=>o.delete());bin.length=0}}}

// 축에 수직으로 자른 단면의 윤곽선. x축은 (y,z), y축은 (x,z), z축은 (x,y) 좌표로 돌려준다
const slice=(T,m,ax,c)=>{let r=m;if(ax==='x')r=T.keep(m.transform([0,0,1,0,1,0,0,0,0,1,0,0,0,0,0,1]));if(ax==='y')r=T.keep(m.transform([1,0,0,0,0,0,-1,0,0,1,0,0,0,0,0,1]));const q=T.keep(r.slice(ax==='y'?-c:c));return q.toPolygons()};
const levels=ops=>{const s=new Set();for(const[,o]of ops){const a=o.k==='shell'?[o.o.c0,o.o.c1,o.i.c0]:o.k==='box'?[o.a[2],o.b[2]]:o.ax==='z'?[o.c0,o.c1]:[];a.forEach(v=>s.add(+v.toFixed(3)))}return[...s].sort((a,b)=>a-b)};

function compute(K,B,{views=true}={}){const T=maker(K),out={parts:[],ghosts:[],hits:[]};
  try{const P=B.parts.map(p=>({p,m:T.solid(p.ops)})),G=B.ghosts.map(g=>({g,m:T.union(g.s.map(T.shape)),k:g.keep.length?T.union(g.keep.map(T.shape)):null}));
    for(const{p,m}of P){const b=m.boundingBox(),o={ref:p.ref,mesh:mesh(m),vol:m.volume(),min:b.min,max:b.max,pieces:m.decompose().map(T.keep).length,status:m.status()};
      if(views){const l=levels(p.ops).filter(v=>v>=b.min[2]-.001&&v<=b.max[2]+.001);const mid=i=>(b.min[i]+b.max[i])/2,flip=L=>L.map(l=>l.map(([a,b])=>[b,a]));
        // front는 정면의 윤곽(뒤에서 앞 순서), sec는 cut에서 자른 단면. 가로로 뽑은 부품(up이 x나 y)은 뽑은 방향에서 본다. u, v, t는 정면의 가로, 세로와 두께의 축이다
        if(p.up==='x'||p.up==='y'){const y=p.up==='y',c=p.sec??mid(y?0:1);Object.assign(o,{front:[slice(T,m,p.up,mid(y?1:0))],sec:slice(T,m,y?'x':'y',c),cut:c,u:y?0:1,v:2,t:y?1:0})}
        else{const c=p.sec??mid(0);Object.assign(o,{front:[],sec:flip(slice(T,m,'x',c)),cut:c,u:0,v:1,t:2});for(let i=0;i+1<l.length;i++)if(l[i+1]-l[i]>.05)o.front.push(slice(T,m,'z',(l[i]+l[i+1])/2))}
        if(p.ref==='몸체'){const w=B.w/2;o.walls={};for(const k of new Set(B.open.map(o=>o.wall)))o.walls[k]=k==='f'?slice(T,m,'z',-B.D+w):slice(T,m,k==='l'||k==='r'?'x':'y',k==='l'?-B.W/2+w:k==='r'?B.W/2-w:k==='t'?B.H/2-w:-B.H/2+w)}}
      out.parts.push(o)}
    for(const{g,m}of G)out.ghosts.push({ref:g.ref,mesh:mesh(m)});
    const near=(a,b)=>{const p=a.boundingBox(),q=b.boundingBox();return[0,1,2].every(i=>p.min[i]<q.max[i]-.001&&q.min[i]<p.max[i]-.001)};
    const hit=(a,b,n,k)=>{if(!near(a,b))return;const v=T.keep(a.intersect(b)).volume();if(v>.01)out.hits.push({n,v,k})};
    P.forEach((a,i)=>P.slice(i+1).forEach(b=>hit(a.m,b.m,[a.p.n,b.p.n],'부품')));
    G.forEach((a,i)=>{P.forEach(b=>{hit(a.m,b.m,[a.g.n,b.p.n],'모듈');if(a.k)hit(a.k,b.m,[a.g.n+'의 배선 공간',b.p.n],'배선')});G.forEach((b,j)=>{if(j>i)hit(a.m,b.m,[a.g.n,b.g.n],'모듈');if(j!==i&&a.k)hit(a.k,b.m,[a.g.n+'의 배선 공간',b.g.n],'배선')})});
    return out}finally{T.free()}}
const mesh=m=>{const g=m.getMesh();if(g.numProp===3)return{v:g.vertProperties,t:g.triVerts};const n=g.vertProperties.length/g.numProp,v=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)v[i*3+k]=g.vertProperties[i*g.numProp+k];return{v,t:g.triVerts}};

// 구멍과 구멍, 구멍과 바깥선 사이의 가장 얇은 살
function web({outline,items}){const L=items.map(loopOf),bb=l=>l.reduce((a,[x,y])=>[Math.min(a[0],x),Math.min(a[1],y),Math.max(a[2],x),Math.max(a[3],y)],[1e9,1e9,-1e9,-1e9]),B=L.map(bb),O=loopOf(outline);let best=1e9;
  const sd=([px,py],a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy)};
  const d=(p,q)=>{for(const a of p)for(let i=0;i<q.length;i++)best=Math.min(best,sd(a,q[i],q[(i+1)%q.length]))};
  L.forEach((p,i)=>{const b=B[i];if(Math.min(b[0]-outline.x+outline.w/2,b[1]-outline.y+outline.h/2,outline.x+outline.w/2-b[2],outline.y+outline.h/2-b[3])<outline.r+best)d(p,O);for(let j=i+1;j<L.length;j++){const c=B[j];if(Math.max(c[0]-b[2],b[0]-c[2],c[1]-b[3],b[1]-c[3])<Math.min(best,12)){d(p,L[j]);d(L[j],p)}}});return best}

// ── STL ── up은 출력할 때 바닥에 놓을 방향. 바닥이 z=0이 되게 옮긴다
const TURN={flip:(x,y,z)=>[x,-y,-z],x:(x,y,z)=>[y,z,x],y:(x,y,z)=>[z,x,y]};
function stl(m,up){const f=TURN[up]||((...a)=>a),n=m.v.length/3,P=[];let lo=1e9;for(let i=0;i<n;i++){const q=f(m.v[i*3],m.v[i*3+1],m.v[i*3+2]).map(Math.fround);P.push(q);lo=Math.min(lo,q[2])}P.forEach(q=>q[2]=Math.fround(q[2]-lo));
  const N=m.t.length/3,b=new DataView(new ArrayBuffer(84+N*50));'maker-blueprints housing, unit mm'.split('').forEach((c,i)=>b.setUint8(i,c.charCodeAt(0)));b.setUint32(80,N,true);
  for(let i=0;i<N;i++){const[a,c,d]=[0,1,2].map(k=>P[m.t[i*3+k]]),u=[0,1,2].map(k=>c[k]-a[k]),w=[0,1,2].map(k=>d[k]-a[k]),r=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...r)||1;[r.map(v=>v/l),a,c,d].forEach((q,k)=>q.forEach((v,j)=>b.setFloat32(84+i*50+k*12+j*4,v,true)))}
  return b.buffer}
const sizeOf=(o,up)=>{const d=[0,1,2].map(i=>o.max[i]-o.min[i]);return up==='x'?[d[1],d[2],d[0]]:up==='y'?[d[2],d[0],d[1]]:d};

// ── DXF ── R12 형식. 원은 CIRCLE, 모서리가 둥근 사각형은 원호를 포함한 닫힌 POLYLINE이다. 왼쪽 아래 모서리가 원점이다
function dxf({outline:o,items}){const L=[],g=(...a)=>{for(let i=0;i<a.length;i+=2)L.push(a[i],typeof a[i+1]==='number'&&a[i]>=10&&a[i]<60?a[i+1].toFixed(4):a[i+1])},X=o.w/2-o.x,Y=o.h/2-o.y,B=Math.tan(Math.PI/8);
  g(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$INSUNITS',70,4,9,'$MEASUREMENT',70,1,9,'$EXTMIN',10,0,20,0,30,0,9,'$EXTMAX',10,o.w,20,o.h,30,0,0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,2,0,'LAYER',2,'OUTLINE',70,0,62,5,6,'CONTINUOUS',0,'LAYER',2,'HOLES',70,0,62,1,6,'CONTINUOUS',0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
  const put=(h,l)=>{const x=h.x+X,y=h.y+Y;if(h.k==='c')return g(0,'CIRCLE',8,l,10,x,20,y,30,0,40,h.d/2);const a=h.w/2,b=h.h/2,r=Math.min(h.r||0,a,b);g(0,'POLYLINE',8,l,66,1,70,1,10,0,20,0,30,0);
    const v=(p,q,k)=>g(0,'VERTEX',8,l,10,x+p,20,y+q,30,0,42,k);if(r)[[-a+r,-b,0],[a-r,-b,B],[a,-b+r,0],[a,b-r,B],[a-r,b,0],[-a+r,b,B],[-a,b-r,0],[-a,-b+r,B]].forEach(q=>v(...q));else[[-a,-b],[a,-b],[a,b],[-a,b]].forEach(q=>v(...q,0));g(0,'SEQEND',8,l)};
  put(o,'OUTLINE');items.forEach(h=>put(h,'HOLES'));g(0,'ENDSEC',0,'EOF');return L.join('\r\n')+'\r\n'}

const WALLS={l:'왼쪽 벽',r:'오른쪽 벽',t:'위쪽 벽',b:'아래쪽 벽',f:'바닥판'};
const txt=h=>{const a=h.items[0],n=h.items.length;return(a.k==='c'?'Ø'+fmt(a.d):`${fmt(a.w)}×${fmt(a.h)}${a.r?` R${fmt(a.r)}`:''}`)+(n>1?` ${n}개`:'')};
return{MODS,WALLS,up,box,rb,cyl,poly,circ,rrect,grille,loopOf,boltFor,fmt,defaults,groups,design,compute,maker,web,stl,sizeOf,dxf,txt,DUP};
})();
if(typeof module!=='undefined')module.exports=Housing;

// ── 화면 ── 제품 페이지의 #housing-app에 미리보기, 내려받기, 설정, 도면, 주문 사양서를 만든다. sheet()는 mechdraw.js에 있다
const housingSrc=typeof document==='undefined'?'':document.currentScript.src;
function housingPage(spec,el=document.getElementById('housing-app')){
  const H=Housing,{fmt}=H,KEY='housing-'+spec.id,base=H.defaults(spec);let p=structuredClone(base),K=null,B=null,O=null,seq=0;
  try{const v=JSON.parse(localStorage.getItem(KEY)||'{}');for(const a in p)for(const b in p[a])if(Number.isFinite(v[a]?.[b]))p[a][b]=v[a][b]}catch{}
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'),n1=v=>String(+v.toFixed(1)),$=s=>el.querySelector(s);
  if(!document.getElementById('hs-css'))document.head.insertAdjacentHTML('beforeend',`<style id="hs-css">.hs h3{margin-top:36px;font-size:22px}.hs .v3bar .chk{flex:0 0 auto}.hs table.files td,.hs table.files th{padding:9px 14px 9px 0;vertical-align:middle}.hs table.files button{margin:2px 6px 2px 0}.hsp{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:18px 28px}.hsp fieldset{border:0;border-top:3px solid var(--ink);padding:8px 0 0;margin:0}.hsp legend{font-weight:700;padding:0 10px 0 0}.hsp label{display:grid;grid-template-columns:minmax(0,1fr) 104px;gap:10px;align-items:center;padding:3px 0;font-size:15.5px;line-height:1.4}.hsp input{width:100%;padding:4px 8px}.hsp .chg{font-weight:700}.hsp .chg input{border-color:var(--red)}.hs pre{white-space:pre-wrap;background:var(--board);border:1px solid var(--line);border-radius:8px;padding:16px;font:15px/1.6 "IBM Plex Sans KR","Noto Sans KR",sans-serif;max-height:460px;overflow:auto;margin:14px 0}.hschk{border-left:6px solid #2f8f46;padding:8px 0 8px 14px;margin:16px 0}.hschk.bad{border-color:#d3271f}.hschk ul{margin:6px 0 0;padding-left:20px}.hsf{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:end}.hsf label{display:grid;gap:2px}.hsf input{width:110px}.hs .sheet.wide svg{max-height:none}@media(max-width:640px){.hs table.files thead{display:none}.hs table.files tr{display:block;padding:10px 0;border-bottom:1px solid var(--line)}.hs table.files td{display:block;border:0;padding:1px 0}}</style>`);
  el.classList.add('hs');
  const used=H.groups(spec);
  el.innerHTML=`<div class="v3" role="img" aria-label="${esc(spec.name)} 하우징의 3D 미리보기"></div><div class="v3bar"><button data-h="0">조립 모습</button><button data-h="1">분해 모습</button><button data-h="p" aria-pressed="false">앞판 숨기기</button><button data-z=".85" aria-label="확대">＋</button><button data-z="1.18" aria-label="축소">－</button><label>분해 정도<input type="range" min="0" max="1" step=".01" value="0"></label><label class="chk"><input type="checkbox" data-c="g" checked>모듈</label><label class="chk"><input type="checkbox" data-c="t">이름표</label></div>
<div class="pickbox hspick" aria-live="polite"></div><div class="hschk" aria-live="polite"></div>
<h3>제작 파일 내려받기</h3><p>STL은 출력할 방향으로 놓여 있고 단위는 mm입니다. DXF는 레이저 절단용 윤곽선이고 절단 폭(kerf)은 보정하지 않았습니다.</p><table class="files"><thead><tr><th>부품</th><th>크기</th><th>부피</th><th>재료</th><th>파일</th></tr></thead><tbody></tbody></table>
<h3>모듈 치수 바꾸기</h3><p>가진 모듈을 버니어 캘리퍼스로 측정해 입력하세요. 3D 모형, 도면, STL, DXF가 함께 바뀌고 이 브라우저에 저장됩니다. 굵은 글씨는 기준값과 다른 항목입니다.</p>
<div class="hsp">${used.map(([k,g])=>`<fieldset><legend>${g.n}</legend>${g.m?`<p class="note">기준: ${g.u?`<a href="${g.u}">${g.m}</a>`:g.m}</p>`:''}${Object.entries(g.p).map(([a,[n,v,lo,hi]])=>`<label>${n}<input type="number" inputmode="decimal" step="0.1" min="${lo}" max="${hi}" data-k="${k}.${a}" aria-label="${g.n} ${n} (mm)"></label>`).join('')}${g.d?`<p class="note">${g.d}</p>`:''}</fieldset>`).join('')}</div><p style="margin-top:14px"><button data-a="reset">기준값으로 되돌리기</button></p>
<h3>치수 도면</h3><p>앞판의 구멍 위치는 왼쪽 아래 모서리를 원점으로 표시합니다. 회색은 잘린 면입니다.</p><div class="sheets"></div>
<h3>판의 구멍 표</h3><div class="scroll" tabindex="0"><table class="holes" style="min-width:520px"><thead><tr><th>기호</th><th>용도</th><th>모양과 크기(mm)</th><th>위치 x, y(mm)</th></tr></thead><tbody></tbody></table></div>
<h3>벽의 구멍과 모듈 자리</h3><div class="two seats"></div>
<h3>주문 사양서</h3><div class="hsf"><label>제작 방식<select data-o="how"><option value="all">모두 3D 프린팅</option><option value="cut">앞판은 레이저 절단, 나머지는 3D 프린팅</option></select></label><label>출력 재료<select data-o="mat"><option>FDM PETG</option><option>FDM PLA</option><option>FDM ABS 또는 ASA</option><option>SLA 레진</option><option>MJF PA12 나일론</option></select></label><label>앞판 재료(레이저)<select data-o="cut"><option>투명 아크릴</option><option>검정 아크릴</option><option>흰색 아크릴</option><option>자작나무 합판</option></select></label><label>출력 색상<select data-o="col"><option>검정</option><option>흰색</option><option>회색</option><option>업체 재고 색상</option></select></label><label>수량(세트)<input type="number" min="1" max="999" value="1" data-o="q"></label></div><pre class="order" tabindex="0"></pre><button data-a="copy">주문 사양서 복사</button>`;
  const V=viewer($('.v3'),$('.v3bar')),list=()=>B.parts.map((d,i)=>[d,i]).filter(([d])=>!d.copy);

  // ── 도면 ──
  const path=(L,ox,oy,s)=>L.map(l=>'M'+l.map(([a,b])=>((ox+a)*s).toFixed(1)+' '+((oy-b)*s).toFixed(1)).join('L')+'z').join('');
  const draw=(s,k,L,ox,oy,fill)=>s.raw(`<path d="${path(L,ox,oy,k)}" fill="${fill}" fill-rule="evenodd" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/>`);
  const cap=(s,x,y,t)=>s.text(x,y,t,{z:16,w:700});
  const flatSheet=(f,name,holes)=>{const o=f.outline,W=o.w,Hh=o.h,k=Math.max(2.6,Math.min(5,980/(W+44))),L=30/k+14,s=sheet({w:W+L+16,h:Hh+L+18,k}),X=x=>L+x-o.x+W/2,Y=y=>16+Hh/2-(y-o.y),b=16+Hh;
    s.rect(L,16,W,Hh,o.r||0,'var(--panel)');for(const h of f.items)h.k==='c'?s.circle(X(h.x),Y(h.y),h.d/2,'var(--board)'):s.rect(X(h.x-h.w/2),Y(h.y+h.h/2),h.w,h.h,h.r||0,'var(--board)');
    for(const h of f.items.filter(h=>h.k==='c'&&h.d>5))s.cross(X(h.x),Y(h.y),h.d/2+3);
    for(const h of holes){const m=h.items.length>2?h.items.slice(0,h.n.includes('고정')?1:undefined):[h.items[0]],g=h.items.length>8,x=g?m.reduce((a,b)=>a+b.x,0)/m.length:m[0].x,y=g?m.reduce((a,b)=>a+b.y,0)/m.length:m[0].y,r=g?0:m[0].k==='c'?m[0].d/2:0;if(g){s.text(X(x),Y(y)+5/k,h.id,{z:17,w:700,c:'var(--red)',an:'middle'});continue}
      // 글자는 구멍 둘레의 자리 가운데 다른 구멍과 바깥선에 닿지 않는 첫 자리에 쓴다
      const j=m[0],hw=j.k==='c'?r:j.w/2,hh=j.k==='c'?r:j.h/2,q=8/k,e=q+3/k,free=([u,v])=>Math.abs(u-o.x)+q<W/2&&Math.abs(v-o.y)+q<Hh/2&&f.items.every(i=>Math.abs(u-i.x)>(i.d||i.w)/2+q||Math.abs(v-i.y)>(i.d||i.h)/2+q);
      const spots=[[x+hw*.7+e,y+hh*.7+e],[x-hw*.7-e,y+hh*.7+e],[x,y+hh+e],[x,y-hh-e],[x+hw+e,y],[x-hw-e,y]],[u,v]=j.k==='r'&&j.h*k>24?[x,y]:spots.find(free)||spots[0];s.text(X(u),Y(v)+6/k,h.id,{z:17,w:700,c:'var(--red)',an:'middle'})}
    s.dimH(L,L+W,b+34/k,b);s.dimV(16,b,L-34/k,L);s.text(L-6/k,b+16/k,'원점 (0, 0)',{z:13,c:'var(--red)',an:'end'});return s};
  const bodySheet=o=>{const{W,H:Hh,D,w,f}=B,k=Math.max(2,Math.min(4,1060/(W+D+90))),m=46/k+6,g=64/k+4,ks=[...new Set(B.open.map(o=>o.wall))].filter(k=>k!=='f').sort((a,b)=>'lrtb'.indexOf(a)-'lrtb'.indexOf(b)),rows=ks.map(k=>k==='l'||k==='r'?Hh:W),wide=m+Math.max(W+g+D+m,...rows.map(v=>v+6)),y2=m+Hh+m+6;
    let h=y2+2,place=[];{let x=m,y=y2+24/k;for(let i=0;i<ks.length;i++){if(x>m&&x+rows[i]>wide){x=m;y+=D+44/k}place.push([x,y]);x+=rows[i]+30/k;h=y+D+20/k}}
    const s=sheet({w:wide+4,h,k}),cx=m+W/2,cy=m+Hh/2,sx=m+W+g+D;
    cap(s,cx,16/k,'정면 (앞판을 뗀 모습)');for(const L of o.front)draw(s,k,L,cx,cy,'var(--board)');
    s.center(cx+B.sec,m-10/k,cx+B.sec,m+Hh+8/k);s.text(cx+B.sec,m-12/k,'A',{z:15,w:700,c:'var(--red)'});
    const[x1,y1]=B.screws[0],[x2]=B.screws[2],[,y3]=B.screws[1];s.dimH(cx+x1,cx+x2,m+Hh+20/k,cy-y1);s.dimH(m,m+W,m+Hh+42/k,m+Hh);s.dimV(cy-y3,cy-y1,m-14/k,cx+x1);s.dimV(m,m+Hh,m-36/k,m);
    cap(s,sx-D/2,16/k,'단면 A-A');draw(s,k,o.sec,sx,cy,'var(--line)');
    s.dimH(sx-D,sx,m+Hh+20/k,m+Hh);s.dimH(sx-D,sx-D+w,m-10/k,m);s.dimV(m+Hh-w,m+Hh,sx+12/k,sx);
    ks.forEach((q,i)=>{const[x,y]=place[i],l=rows[i];s.text(x,y-8/k,`${H.WALLS[q]} 단면 (${q==='l'||q==='r'?'왼쪽이 아래':'왼쪽이 왼쪽'}, 위쪽이 앞판)`,{z:14,w:700,an:'start'});draw(s,k,o.walls[q],x+l/2,y,'var(--line)')});return s};
  const partSheet=(q,o)=>{const I=[o.u,o.v,o.t],[a,b]=[o.min,o.max].map(q=>I.map(i=>q[i])),W=b[0]-a[0],Hh=b[1]-a[1],D=b[2]-a[2],k=Math.max(1.4,Math.min(7,560/(W+D+30))),m=44/k+2,g=60/k,s=sheet({w:m+W+g+D+m,h:28/k+Hh+44/k,k}),y0=28/k,cx=m-a[0],cy=y0+b[1],sx=m+W+g-a[2];
    cap(s,m+W/2,16/k,'정면');cap(s,sx+(a[2]+b[2])/2,16/k,'단면');for(const L of o.front)draw(s,k,L,cx,cy,'var(--board)');draw(s,k,o.sec,sx,cy,'var(--line)');
    s.dimH(m,m+W,y0+Hh+22/k,y0+Hh);s.dimV(y0,y0+Hh,m-14/k,m);s.dimH(sx+a[2],sx+b[2],y0+Hh+22/k,y0+Hh);s.center(cx+o.cut,y0-4/k,cx+o.cut,y0+Hh+4/k);return s};
  // 실제 크기의 구멍 도면. 종이에 인쇄해 기성품 상자의 뚜껑에 붙이고 십자 위치를 펀치로 찍는다
  const punch=(f,holes)=>{const o=f.outline,W=o.w,Hh=o.h,s=sheet({w:W+4,h:Hh+4,k:4}),X=x=>2+x-o.x+W/2,Y=y=>2+Hh/2-(y-o.y);s.rect(2,2,W,Hh,o.r||0);for(const h of f.items){if(h.k==='c'){s.circle(X(h.x),Y(h.y),h.d/2);s.cross(X(h.x),Y(h.y),h.d/2+(h.d>3.1?2:.4))}else{s.rect(X(h.x-h.w/2),Y(h.y+h.h/2),h.w,h.h,h.r||0);s.cross(X(h.x),Y(h.y),Math.min(h.w,h.h)/2+2)}}
    for(const h of holes){const i=h.items[0],g=h.items.length>8,r=i.k==='c'?i.d/2:i.h/2,x=g?h.items.reduce((a,b)=>a+b.x,0)/h.items.length:i.x,up=i.y-r-7<o.y-Hh/2||(i.k==='c'&&i.d<3.3&&h.items.length<3),y=g?Math.min(...h.items.map(a=>a.y))-5:up?i.y+r+2.8:i.y-r-4.8;s.text(X(x),Y(y),`${h.id} ${H.txt({items:[i]})}`,{z:11,c:'var(--blue)'})}return s};
  // A4에 인쇄한다. real이면 1:1, 아니면 종이에 맞춘다
  const print=(svg,name,real)=>{const v=svg.cloneNode(true),[w,h]=v.dataset.mm.split(' ').map(Number),land=w>h,big=real&&(Math.max(w,h)>281||Math.min(w,h)>180);v.style.cssText=real?`width:${w}mm;height:${h}mm;min-width:0;max-height:none`:`width:100%;height:auto;min-width:0;max-height:${land?165:250}mm`;
    const f=document.createElement('iframe');f.className='hsprint';f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.append(f);const D=f.contentDocument;D.open();
    D.write(`<!DOCTYPE html><html lang="ko"><title>${esc(name)}</title><style>@page{size:${big?'A3':'A4'} ${land?'landscape':'portrait'};margin:8mm}:root{--ink:#000;--blue:#1550a8;--red:#c8201c;--board:#fff;--panel:#fff;--line:#d5d5d5;--sign:#ffd21f;--onsign:#000}body{margin:0;font:11px sans-serif}p{margin:1mm 0}svg{display:block}</style>${v.outerHTML}<p>${esc(spec.name)} ${esc(name)}. 단위 mm.${real?` 배율 100%(실제 크기)로 인쇄하고 아래 선이 50mm인지 자로 확인합니다.${big?' 종이는 A3입니다.':''}`:''}</p>${real?'<svg style="width:52mm;height:3mm" viewBox="-1 0 52 3"><path d="M0 0v3M50 0v3M0 1.5h50" stroke="#000" stroke-width=".3"/></svg>':''}`);D.close();
    setTimeout(()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),60000)},300)};
  const sheets=()=>{const L=[];for(const[k,f]of Object.entries(B.flats)){const q=B.parts.find(p=>p.ref===k),hs=k==='앞판'?B.holes:f.holes||[];L.push({n:q.n+' 치수 도면',d:q.note,s:flatSheet(f,q.n,hs),wide:1},{n:q.n+' 1:1 구멍 도면',d:'기성품 상자를 가공하거나 출력 전에 부품을 대 볼 때 씁니다.',s:punch(f,hs),real:1,wide:1})}
    if(O)list().forEach(([q,i])=>{if(q.flat)return;const o=O.parts[i];L.push(q.ref==='몸체'?{n:'몸체 치수 도면',d:q.note+`. 나사 기둥 Ø9, 밑구멍 Ø${fmt(p.box.s)} 깊이 12`,s:bodySheet(o),wide:1}:{n:q.n+(q.q>1?` ${q.q}개`:''),d:q.note,s:partSheet(q,o)})});
    $('.sheets').innerHTML=L.map((d,i)=>`<figure class="sheet${d.wide?' wide':''}"><div class="scroll" tabindex="0">${d.s.svg(d.n)}</div><figcaption><b>${d.n}</b><button data-p="${i}"${d.real?' data-real':''}>${d.real?'1:1로 인쇄':'인쇄'}</button>${d.d?`<p class="note">${d.d}</p>`:''}</figcaption></figure>`).join('')+(O?'':'<p class="note">몸체와 고정 부품의 도면은 3D 계산이 끝나면 나타납니다.</p>')};

  // ── 표와 사양서 ── 같은 부품을 여러 개 쓰면 두 번째부터는 copy로 표시되어 목록에서 빠진다
  const order=()=>{const v=k=>$(`[data-o=${k}]`).value,cut=v('how')==='cut',q=Math.max(1,Math.round(+v('q'))||1),chg=[];for(const[k,g]of used)for(const a in g.p)if(p[k][a]!==base[k][a])chg.push(`${g.n} ${g.p[a][0]} ${fmt(p[k][a])}`);
    const lines=list().map(([d,i],k)=>{const o=O?.parts[i],s=o?H.sizeOf(o,d.up).map(n1).join('×'):'계산 중',c=(d.flat&&cut);return`${k+1}. ${d.n}: ${s}, 세트마다 ${d.q}개, 파일 ${spec.id}-${d.f}.${c?'dxf':'stl'}${c?`, 두께 ${fmt(o?o.max[2]-o.min[2]:B.t)} ${v('cut')} 레이저 절단`:''}${o&&!c?`, 부피 ${n1(o.vol/1000)}cm³`:''}`});
    return`[제작 견적 요청] ${spec.name} 하우징\n단위: mm (STL의 1은 1mm, DXF는 1:1)\n수량: ${q}세트\n\n부품\n${lines.join('\n')}\n\n재료와 색상\n- 출력: ${v('mat')}, ${v('col')}${cut?`\n- 레이저 절단: ${v('cut')}, 두께 ${fmt(B.t)}`:''}${spec.ban?`\n- 쓰지 않을 재료: ${spec.ban}`:''}\n\n두께와 공차\n- 몸체의 벽과 바닥 ${fmt(B.w)}, 앞판 ${fmt(B.t)}, 가장 얇은 가이드 2.0\n- 모듈 자리와 구멍의 공차 ±0.3. 업체의 기본 공차가 더 크면 알려 주세요.\n- 앞판의 휨은 대각선 방향 0.5 이하\n\n출력 조건\n- 방향: 파일에 놓인 방향 그대로. 서포트 없이 출력하도록 설계했습니다. 필요하다고 판단되면 위치를 알려 주세요.\n- FDM이면 층 높이 0.2, 외벽 3줄 이상, 내부 채움 20% 이상\n- 나사 구멍과 모듈 자리의 서포트와 거스러미 제거${cut?'\n- 레이저: 절단 폭을 보정해 도면 치수에 맞춤, 보호 필름을 붙인 채 납품':''}\n\n진행 순서\n- 앞판 1개를 먼저 제작해 구멍 위치를 확인한 뒤 나머지를 제작\n\n견적에 포함할 항목\n- 부품별 단가, 기본료, 후가공비, 배송비, 부가세\n- 제작 기간, 최소 두께와 공차, 불량일 때의 재제작 조건${chg.length?`\n\n기준값에서 바꾼 치수\n- ${chg.join('\n- ')}`:''}\n\n실물로 검증하지 않은 설계입니다. 제작이 어려운 부분이 있으면 먼저 알려 주세요.`};
  const tables=()=>{$('.files tbody').innerHTML=list().map(([d,i])=>{const o=O?.parts[i];return`<tr><td><b>${d.n}</b>${d.q>1?` ${d.q}개`:''}</td><td>${o?H.sizeOf(o,d.up).map(n1).join(' × ')+' mm':'계산 중'}</td><td>${o?n1(o.vol/1000)+' cm³':''}</td><td>${d.mat}</td><td><button data-stl="${i}"${o?'':' disabled'}>STL</button>${B.flats[d.ref]?`<button data-dxf="${d.ref}">DXF</button>`:''}</td></tr>`}).join('');
    const rows=(o,holes)=>{const X=h=>`${fmt(h.x-o.x+o.w/2)}, ${fmt(h.y-o.y+o.h/2)}`;return holes.map(h=>{const n=h.items.length,g=n>8,c=g?{x:h.items.reduce((a,b)=>a+b.x,0)/n,y:h.items.reduce((a,b)=>a+b.y,0)/n}:0;return`<tr><td><b>${h.id}</b></td><td>${h.n}</td><td>${H.txt(h)}${g?`, ${n1(Math.min(...h.items.slice(1).map(b=>Math.hypot(b.x-h.items[0].x,b.y-h.items[0].y))))} 간격 육각 배열`:''}</td><td>${g?'중심 '+X(c):h.items.map(X).join(' / ')}</td></tr>`}).join('')};
    $('.holes tbody').innerHTML=Object.entries(B.flats).map(([k,f])=>(k==='앞판'?'':`<tr><th colspan="4">${k}</th></tr>`)+rows(f.outline,k==='앞판'?B.holes:f.holes)).join('');
    const at=q=>q.wall==='l'||q.wall==='r'?`아래에서 ${fmt(q.at+B.H/2)}`:`왼쪽에서 ${fmt(q.at+B.W/2)}`;
    $('.seats').innerHTML=`${B.open.length?'':'<p>벽에 뚫는 구멍은 없습니다.</p>'}<table${B.open.length?'':' hidden'}><thead><tr><th>벽</th><th>구멍</th><th>크기</th><th>중심 위치</th></tr></thead><tbody>${B.open.map(q=>`<tr><td>${H.WALLS[q.wall]}</td><td>${q.n}</td><td>${q.s}</td><td>${at(q)}, ${q.wall==='f'?`아래에서 ${fmt(q.z+B.H/2)}`:`앞쪽 끝에서 ${fmt(-q.z)}`}</td></tr>`).join('')}</tbody></table><table><thead><tr><th>모듈 자리</th><th>안쪽 크기</th><th>중심 x, y</th></tr></thead><tbody>${B.seats.map(q=>`<tr><td>${q.n}</td><td>${fmt(q.w+2*B.c)}×${fmt(q.h+2*B.c)}, 가이드 높이 ${fmt(q.d)}</td><td>${fmt(q.x+B.W/2)}, ${fmt(q.y+B.H/2)}</td></tr>`).join('')}<tr><td colspan="3"><b>나사</b><br>${B.fast.map(f=>`${f.n} 길이 ${f.l}mm ${f.q}개`).join('<br>')}</td></tr></tbody></table>`;
    $('.order').textContent=order();el.querySelectorAll('[data-k]').forEach(i=>{const[a,b]=i.dataset.k.split('.');if(document.activeElement!==i)i.value=fmt(p[a][b]);i.parentElement.classList.toggle('chg',p[a][b]!==base[a][b])})};
  const check=()=>{const c=$('.hschk');if(!O){c.innerHTML='부품 사이의 간섭을 계산하고 있습니다.';return}
    const thin=Math.min(...Object.values(B.flats).map(H.web)),bad=[...new Set(O.hits.map(h=>`${h.n[0]}과(와) ${h.n[1]}: ${h.k==='배선'?'배선 공간이 부족합니다':`${h.v.toFixed(1)}mm³ 겹칩니다`}`)),...B.rules.filter(r=>!r.ok).map(r=>`${r.n}: ${n1(r.v)}${r.unit} (기준 ${fmt(r.min)}${r.unit} 이상)`)];if(thin<1.95)bad.push(`판의 구멍 사이 살이 ${n1(thin)}mm입니다 (기준 2mm 이상)`);
    const{W,H:h}=B;if(W>281||h>281)bad.push('앞판이 A4보다 커서 1:1 도면은 A3 종이에 인쇄해야 합니다');
    c.classList.toggle('bad',bad.length>0);c.innerHTML=bad.length?`<b>고칠 곳이 있습니다. 모듈 치수를 확인하세요.</b><ul>${bad.map(b=>`<li>${b}</li>`).join('')}</ul>`:`<b>부품, 모듈, 배선 공간 사이의 간섭이 없습니다.</b> 구멍 사이의 가장 얇은 살은 ${n1(thin)}mm입니다.${B.rules.length?`<ul>${B.rules.map(r=>`<li>${r.n}: ${n1(r.v)}${r.unit} (기준 ${fmt(r.min)}${r.unit} 이상)</li>`).join('')}</ul>`:''}`};
  const update=async()=>{const me=++seq;try{B=H.design(spec,p)}catch(e){$('.hschk').textContent='이 치수로는 도면을 만들 수 없습니다. 값을 확인하세요.';$('.hschk').classList.add('bad');return}O=null;check();
    if(!K){tables();sheets();return}await new Promise(r=>setTimeout(r,20));if(me!==seq)return;O=H.compute(K,B);check();tables();sheets();V?.set(B,O)};
  // 3D 계산 모듈(약 0.7MB)은 화면이 가까워질 때 읽는다
  const load=async()=>{if(load.on)return;load.on=1;try{const m=await import(new URL('vendor/manifold/manifold.js',housingSrc));K=await m.default();K.setup();await update()}catch(e){console.warn(e);load.on=0;$('.hschk').classList.add('bad');$('.hschk').textContent='3D 계산 모듈을 읽지 못했습니다. 앞판 도면과 DXF는 쓸 수 있습니다. 페이지를 새로고침하면 다시 시도합니다.'}};

  const save=(data,name,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)};
  let timer;el.addEventListener('input',e=>{const i=e.target;if(i.dataset.k){const v=parseFloat(i.value),[a,b]=i.dataset.k.split('.');if(!(v>=+i.min&&v<=+i.max)){i.setCustomValidity(`${i.min}~${i.max}mm 사이의 값을 넣으세요`);return}i.setCustomValidity('');p[a][b]=v;try{localStorage.setItem(KEY,JSON.stringify(p))}catch{}clearTimeout(timer);timer=setTimeout(update,350)}else if(i.dataset.o)$('.order').textContent=order()});
  el.addEventListener('change',e=>{const i=e.target;if(i.dataset.k){const[a,b]=i.dataset.k.split('.');if(!i.checkValidity())i.reportValidity();i.setCustomValidity('');i.value=fmt(p[a][b])}});
  el.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.stl){const q=B.parts[d.stl];save(H.stl(O.parts[d.stl].mesh,q.up),`${spec.id}-${q.f}.stl`,'model/stl')}
    if(d.dxf)save(H.dxf(B.flats[d.dxf]),`${spec.id}-${B.parts.find(q=>q.ref===d.dxf).f}.dxf`,'application/dxf');
    if(d.p){const f=b.closest('figure');print(f.querySelector('svg'),f.querySelector('b').textContent,'real'in d)}
    if(d.a==='reset'){p=structuredClone(base);try{localStorage.removeItem(KEY)}catch{}update()}
    if(d.a==='copy'){const s=$('.order').textContent;try{await navigator.clipboard.writeText(s)}catch{const r=document.createRange();r.selectNodeContents($('.order'));getSelection().removeAllRanges();getSelection().addRange(r);document.execCommand('copy')}b.textContent='복사했습니다';setTimeout(()=>b.textContent='주문 사양서 복사',1800)}});
  new IntersectionObserver((l,o)=>{if(l.some(x=>x.isIntersecting)){o.disconnect();load()}},{rootMargin:'700px'}).observe(el);
  update();el.housing={get state(){return{B,O,p}},load,order};return el.housing;

  // ── 3D 미리보기 ──
  function viewer(el,bar){if(!window.THREE)return null;let R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{el.innerHTML='<p style="padding:24px">이 브라우저에서는 3D(WebGL)를 표시할 수 없습니다. 아래 도면을 이용하세요.</p>';return null}
    R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(2,devicePixelRatio));el.append(R.domElement);
    const S=new THREE.Scene(),G=new THREE.Group(),cam=new THREE.PerspectiveCamera(30,1,5,6000),ctl=new THREE.OrbitControls(cam,R.domElement);S.add(G,new THREE.HemisphereLight('#ffffff','#8b8778',.62));ctl.enableZoom=ctl.enablePan=false;R.domElement.style.touchAction='pan-y';
    const sun=new THREE.DirectionalLight('#fff',.68),fill=new THREE.DirectionalLight('#dfe8ff',.28);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.5;fill.position.set(250,60,200);S.add(sun,sun.target,fill);
    const info={},rng=bar.querySelector('[type=range]'),box=c=>bar.querySelector(`[data-c=${c}]`),tags=[];let ex=0,hide=false,cur='',first=true,q=false;
    const draw=()=>{if(!q){q=true;requestAnimationFrame(frame)}},place=()=>{G.children.forEach(o=>{o.position.set(...o.userData.ex).multiplyScalar(ex);o.visible=!(hide&&o.userData.ref==='앞판')&&(box('g').checked||!o.userData.ghost)});rng.value=ex};
    const ball=()=>{const b=new THREE.Box3();G.children.forEach(o=>o.visible&&b.expandByObject(o));return b.getBoundingSphere(new THREE.Sphere())};
    const fit=(dir,now)=>{G.updateMatrixWorld(true);const s=ball(),d=dir||cam.position.clone().sub(ctl.target).normalize(),k=Math.min(1,cam.aspect),to=s.center.clone().add(d.multiplyScalar(s.radius/Math.sin(cam.fov*Math.PI/360)/k*1.02)),a=ctl.target.clone(),b=cam.position.clone(),t=performance.now(),z=s.radius;
      Object.assign(sun.shadow.camera,{left:-z,right:z,top:z,bottom:-z,near:1,far:z*6});sun.shadow.camera.updateProjectionMatrix();sun.position.copy(s.center).add(new THREE.Vector3(-1.2*z,1.6*z,2.4*z));sun.target.position.copy(s.center);
      const f=n=>{const u=now||matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.min(1,(n-t)/600),e=u*u*(3-2*u);ctl.target.lerpVectors(a,s.center,e);cam.position.lerpVectors(b,to,e);ctl.update();draw();if(u<1)requestAnimationFrame(f)};f(t)};
    const frame=()=>{q=false;R.render(S,cam);const W=el.clientWidth,h=el.clientHeight,used=[];for(const t of tags){const v=t.o.visible&&(box('t').checked||t.o.userData.ref===cur);t.e.style.display=v?'':'none';if(!v)continue;t.e.classList.toggle('on',t.o.userData.ref===cur);const c=new THREE.Box3().setFromObject(t.o).getCenter(new THREE.Vector3()).project(cam),w=t.e.offsetWidth,x=Math.max(2,Math.min(W-w-2,(c.x+1)/2*W-w/2));let y=Math.max(2,Math.min(h-26,(1-c.y)/2*h-11));const y0=y,bad=y=>used.some(b=>x<b[0]+b[2]+2&&x+w+2>b[0]&&Math.abs(y-b[1])<23);for(let i=1;i<80&&bad(y);i++){const u=y0+(i%2?1:-1)*Math.ceil(i/2)*8;if(u>=2&&u<=h-26)y=u}used.push([x,y,w]);t.e.style.transform=`translate(${x}px,${y}px)`}};
    const goEx=v=>{const a=ex,t=performance.now();ex=v;place();fit();const f=n=>{const u=Math.min(1,(n-t)/600);ex=a+(v-a)*u;place();draw();if(u<1)requestAnimationFrame(f)};ex=a;place();requestAnimationFrame(f)};
    const show=r=>{cur=r;const i=info[r];document.querySelector('.hspick').innerHTML=i?`<h3>${esc(i.n)}</h3><p>${esc(i.d)}</p>`:'<p>끌어서 돌려 보세요. 부품이나 모듈을 누르면 이름과 치수가 나옵니다.</p>';draw()};
    bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.z){cam.position.sub(ctl.target).multiplyScalar(+b.dataset.z).add(ctl.target);ctl.update();draw()}else if(b.dataset.h==='p'){hide=!hide;b.setAttribute('aria-pressed',hide);place();draw()}else goEx(+b.dataset.h)});
    bar.addEventListener('input',e=>{if(e.target===rng)ex=+rng.value;place();draw()});ctl.addEventListener('change',draw);
    let d;R.domElement.addEventListener('pointerdown',e=>d=[e.clientX,e.clientY]);R.domElement.addEventListener('pointerup',e=>{if(!d||Math.hypot(e.clientX-d[0],e.clientY-d[1])>6)return;const r=R.domElement.getBoundingClientRect(),c=new THREE.Raycaster();c.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=c.intersectObjects(G.children.filter(o=>o.visible))[0];if(h)show(h.object.userData.ref)});
    new ResizeObserver(()=>{const W=el.clientWidth,h=el.clientHeight;if(!W)return;R.setSize(W,h);cam.aspect=W/h;cam.updateProjectionMatrix();if(!first)fit(null,true);draw()}).observe(el);
    return{set(B,O){G.children.slice().forEach(o=>{G.remove(o);o.geometry.dispose()});tags.splice(0).forEach(t=>t.e.remove());for(const k in info)delete info[k];
      const put=(d,m,ghost)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(m.v,3));g.setIndex(new THREE.BufferAttribute(m.t,1));const f=g.toNonIndexed();g.dispose();f.computeVertexNormals();const o=new THREE.Mesh(f,new THREE.MeshStandardMaterial({color:d.color,roughness:ghost?.5:.7}));o.castShadow=o.receiveShadow=true;Object.assign(o.userData,{ref:d.ref,ex:d.ex,ghost});G.add(o);
        if(d.ref!=='볼트'){const e=document.createElement('span');e.className='tag';e.textContent=d.n;el.append(e);tags.push({o,e})}info[d.ref]={n:d.n,d:ghost?(d.ref==='볼트'?'고정틀을 앞판에 조이는 M3 볼트의 끝과 너트가 들어갈 자리입니다.':'하우징에 들어가는 모듈입니다. 크기와 배선 공간을 간섭 계산에 넣었습니다.'):`${d.note||''}. 재료: ${d.mat}`}};
      B.parts.forEach((d,i)=>put(d,O.parts[i].mesh));B.ghosts.forEach((d,i)=>put(d,O.ghosts[i].mesh,true));place();G.updateMatrixWorld(true);if(first){first=false;ex=.75;place();fit(new THREE.Vector3(-.85,.5,1).normalize(),true)}show(info[cur]?cur:'')}}}
}
