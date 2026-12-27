// CO₂ 측정기의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF가 모두 이 값에서 나온다.
// 위쪽 줄은 왼쪽부터 ESP32, 화면, 센서이고 아래쪽 줄은 LED와 버튼, 브레드보드다. 센서 자리는 칸막이로 막아 ESP32의 열을 피한다.
const HOUSING={id:'air-monitor',name:'CO₂·온습도 측정기',mods:['bb','esp','oled','scd','btn','led'],
 make(p,B){
  const {bb,esp,oled,scd,box}=p,w=box.w,c=box.c,ho=oled.w+2*c+4.8+17.2,hs=scd.w+2*c+4.8+17.2; // 화면과 센서 틀의 볼트 자리까지의 폭
  const W=Housing.up(176,bb.w+92,2*w+esp.l+esp.a+ho+hs+15),H=Housing.up(110,2*w+bb.h+esp.w+4*c+20.6),D=Housing.up(44,w+bb.t+1+22+8);
  B.case({W,H,D,color:'#1d7a5a',panel:'#d9d4bf',sec:-W/2+w+10});
  const top=H/2-w,left=-W/2+w,right=W/2-w;
  // 아래쪽 줄
  const bx=W/2-11.4-bb.w/2,by=-top+1+bb.h/2;B.bb(bx,by);
  const lx=[-W/2+18,-W/2+36,-W/2+54],ly=by+7;
  B.led(lx[0],ly,'LED1','#2fae4e','초록 LED');B.led(lx[1],ly,'LED2','#e9b800','노랑 LED');B.led(lx[2],ly,'LED3','#e0241c','빨강 LED');
  B.btn(lx[1],ly-22,'SW1','화면 전환 버튼');
  // 위쪽 줄. ESP32의 USB 단자가 왼쪽 벽의 구멍을 향한다
  const ey=H/2-11.4-c-2-esp.w/2,ex=left+1.6+esp.l/2,E=B.esp(ex,ey,'l',0);B.port('l','USB 플러그',ey,E.usb,13,9.5);
  const ox=ex+esp.l/2+esp.a+ho/2-2.5,oy=top-3-(oled.h+2*c+4.8)/2,sx=right-3-hs/2,sy=oy;
  B.hole('U3','화면 창',{k:'r',x:ox,y:oy+oled.o,w:oled.a,h:oled.b,r:1});
  B.holder('화면 틀','screen-frame','화면 고정틀',ox,oy,{w:oled.w,h:oled.h,s:oled.s,notch:[[-7,oled.h/2-4.5,7,oled.h/2+c+3]]});
  const z=-oled.s,pt=oy+oled.h/2;
  B.ghost('U3','OLED 화면','#1b3f8a',[Housing.box(ox-oled.w/2,ox+oled.w/2,oy-oled.h/2,pt,z,z+1.6),Housing.box(ox-Math.min(13.35,oled.w/2),ox+Math.min(13.35,oled.w/2),pt-23.2,pt-4,z+1.6,0),Housing.box(ox-5.1,ox+5.1,pt-2.8,pt-.3,z-2.5,z)],[Housing.box(ox-5.1,ox+5.1,pt-2.8,pt-.3,z-2.5-Housing.DUP,z-2.5)],[0,0,125]);
  // 센서 틀: 앞판의 구멍 뒤에 센서만 들어가는 방을 만들고 뒤쪽은 센서 기판이 막는다
  const s=scd.k+.8,sw=scd.w+2*c,sh=scd.h+2*c,e=sw/2+2.4+4.1,ops=[['+',Housing.rb('z',sx,sy,sw+4.8,sh+4.8,2,-s-1.6,0)]];
  for(const i of[-1,1])ops.push(['+',Housing.rb('z',sx+i*e,sy,10,10,3,-s-1.6,0)]);
  for(const i of[-1,1])ops.push(['-',Housing.cyl('z',sx+i*e,sy,3.4,-s-3,1)]);
  ops.push(['-',Housing.rb('z',sx,sy,sw,sh,0,-s-3,1)]);
  const post=[-1,1].flatMap(i=>[-1,1].map(j=>[i,j]));
  post.forEach(([i,j])=>ops.push(['+',Housing.box(sx+i*(scd.a/2-3),sx+i*(sw/2+.5),sy+j*(scd.b/2-3),sy+j*(sh/2+.5),-s,0)]));
  post.forEach(([i,j])=>ops.push(['-',Housing.cyl('z',sx+i*scd.a/2,sy+j*scd.b/2,2.1,-s-1,-s+5.3)]));
  B.part({ref:'센서 틀',f:'sensor-frame',n:'센서 고정틀',ops,up:'flip',ex:[0,0,85],sec:sx-scd.a/2,note:`안쪽 ${Housing.fmt(sw)}×${Housing.fmt(sh)}, 앞판에서 기판까지 ${Housing.fmt(s)}. 볼트 구멍 Ø3.4, 간격 ${Housing.fmt(2*e)}. 기판 나사 밑구멍 Ø2.1`});
  B.hole('U2','센서 통풍구',Housing.grille(sx,sy,Math.min(sw,sh)-3,3,5));B.hole('센서 틀','센서 고정틀 볼트',[-1,1].map(i=>({k:'c',x:sx+i*e,y:sy,d:3.4})));
  for(const i of[-1,1])B.nut(sx+i*e,sy,-s-1.6,[0,0,85]);
  B.screw('M3 둥근머리 볼트와 너트',Housing.boltFor(B.t+s+1.6+3.2),2);B.screw('M2.5 플라스틱용 태핑 나사(센서 기판)',6,4);
  B.ghost('U2','CO₂ 센서 모듈','#5b2a86',[Housing.box(sx-scd.w/2,sx+scd.w/2,sy-scd.h/2,sy+scd.h/2,-s-1.6,-s),Housing.box(sx-5.05,sx+5.05,sy-4.3,sy+5.8,-s,-s+scd.k),Housing.box(sx-6.3,sx+6.3,sy-scd.h/2+1.3,sy-scd.h/2+3.8,-s-4.1,-s-1.6)],[Housing.box(sx-6.3,sx+6.3,sy-scd.h/2+1.3,sy-scd.h/2+3.8,-s-4.1-Housing.DUP,-s-4.1)],[0,0,125]);
  // 센서 칸막이. 가로 칸막이의 앞쪽 홈으로 센서 선이 지나간다
  const vx=Math.max(ox+ho/2-6.5,sx-hs/2-4.4),hy=by+bb.h/2+c+3.4;
  B.rib(vx,vx+2.4,hy,top+1,-1);B.rib(vx,right+1,hy,hy+2.4,-1);B.cut.push(Housing.box(sx-8,sx+8,hy-1,hy+3.4,-11,0));
  B.vents('t',left+14,vx-6,-B.D+14,-14);B.vents('t',vx+6,right-10,-B.D+14,-14);B.vents('r',hy+6,top-11,-B.D+14,-14);B.vents('l',-top+12,ey-esp.w/2-8,-B.D+14,-14);
  B.rule('ESP32 은색 덮개의 가운데와 센서 사이',Math.hypot(sx-(ex+esp.l/2-10),sy-ey),60);
  B.rule('화면 창과 센서 통풍구 사이',sx-ox-oled.a/2-12,20);
 }};
if(typeof module!=='undefined')module.exports=HOUSING;
