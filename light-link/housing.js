// 빛 통신기의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF와 원리 절의 차광통 계산이 모두 이 값에서 나온다.
// 위에는 브레드보드와 그 앞의 차광통과 LED, 아래에는 ESP32와 버튼을 둔다. 두 대를 마주 놓으면 한쪽의 LED가 상대의 차광통과 같은 축에 온다.
const HOUSING={id:'light-link',name:'빛 통신기',ban:'투명하거나 반투명한 재료(차광통)',mods:['bb','esp','btn','led'],
 params:{sen:{n:'포토트랜지스터와 차광통',m:'Vishay TEPT5600',u:'https://www.vishay.com/docs/84768/tept5600.pdf',p:{d:['몸통 지름',5,4.8,5.4],f:['테두리 지름',5.9,5.6,6.2],l:['테두리 앞의 길이',7.6,6.6,8.6],o:['차광통이 앞판 밖으로 나온 길이',22,18,40]},d:'지름 5mm인 다른 포토트랜지스터도 이 네 값을 맞추면 들어갑니다.'}},
 // 부품의 위치. 3D 모습(light3d.js)도 이 값을 쓴다
 place(p){const {bb,esp,box}=p,w=box.w,c=box.c,W=Housing.up(112,bb.w+2*c+4+22),H=Housing.up(110,11.4+esp.w+bb.h+4*c+8+3+w+1),D=Housing.up(52,w+bb.t+1+22+18),low=-(H/2-11.4-c-2-esp.w/2);
  return{W,H,D,f:-D+w,bb:[0,H/2-w-1-2-c-bb.h/2],esp:[-W/2+w+1.6+esp.l/2,low],btn:[W/2-26,low],ok:[-W/2+22,low],re:[-W/2+42,low],hood:[-20,22],led:[20,22]}},
 // 차광통의 안지름, 바깥지름, 센서의 렌즈 끝에서 입구까지의 길이
 hood(p){const s=p.sen,z=-1.8+s.l;return{bore:s.d+.3,od:s.d+.3+5.6,lens:s.d,tip:z,len:p.box.t+s.o-z}},
 make(p,B){
  const X=Housing,q=HOUSING.place(p),h=HOUSING.hood(p),s=p.sen,[hx,hy]=q.hood,t=p.box.t,e=14;
  B.case({W:q.W,H:q.H,D:q.D,color:'#274690',panel:'#f0c419',sec:-q.W/2+20});
  B.bb(...q.bb);
  const E=B.esp(...q.esp,'l',0);B.port('l','USB 플러그',q.esp[1],E.usb,13,9.5);
  B.led(...q.led,'LED1','#e0241c','송신 LED');B.led(...q.ok,'LED2','#2fae4e','초록 LED');B.led(...q.re,'LED3','#e9b800','노랑 LED');
  B.btn(...q.btn,'SW1','보내기 버튼');
  // 차광통: 앞판 뒤에서 끼우고 볼트 두 개로 고정한다. 센서는 뒤에서 밀어 넣는다
  B.part({ref:'차광통',f:'hood',n:'차광통',mat:'검은색 PLA 또는 PETG',color:'#22211a',ops:[['+',X.rb('z',hx,hy,2*e+12,16,3,-3,0)],['+',X.cyl('z',hx,hy,h.od,-3,t+s.o)],['-',X.cyl('z',hx,hy,h.bore,-4,t+s.o+1)],['-',X.cyl('z',hx,hy,s.f+.4,-4,-1.8)],...[-1,1].map(i=>['-',X.cyl('z',hx+i*e,hy,3.4,-4,1)])],ex:[0,0,85],sec:hx,
   note:`바깥지름 ${X.fmt(h.od)}, 안지름 ${X.fmt(h.bore)}. 센서의 렌즈 끝에서 입구까지 ${X.fmt(h.len)}. 볼트 구멍 Ø3.4, 간격 ${2*e}`});
  B.hole('차광통','차광통 구멍',{k:'c',x:hx,y:hy,d:h.od+.4});B.hole('차광통','차광통 고정 볼트',[-1,1].map(i=>({k:'c',x:hx+i*e,y:hy,d:3.4})));
  for(const i of[-1,1])B.nut(hx+i*e,hy,-3,[0,0,85]);B.screw('M3 둥근머리 볼트와 너트',X.boltFor(t+3+3.2),2);
  B.ghost('Q1','포토트랜지스터','#9db7d9',[X.cyl('z',hx,hy,s.f,-2.8,-1.8),X.cyl('z',hx,hy,s.d,-1.8,h.tip)],[X.cyl('z',hx,hy,5,-17,-2.8)],[0,0,125]);
  B.rule('송신 LED와 차광통의 축 사이',q.led[0]-hx,30);
  B.rule('센서의 렌즈 끝에서 차광통 입구까지',h.len,14);
 }};
if(typeof module!=='undefined')module.exports=HOUSING;
