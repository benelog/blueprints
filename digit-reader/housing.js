// 숫자 인식기의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF가 모두 이 값에서 나온다.
// 왼쪽에 화면, 오른쪽 위에 브레드보드, 그 아래에 버튼 두 개와 ESP32를 둔다. 오른손으로 쓸 때 손을 오른쪽 앞판에 올릴 수 있다.
const HOUSING={id:'digit-reader',name:'손글씨 숫자 인식기',mods:['bb','esp','btn'],
 params:{tft:{n:'2.8인치 터치 화면',m:'LCDWIKI MSP2807',u:'https://www.lcdwiki.com/res/MSP2807/MSP2807_Size.pdf',p:{w:['기판 폭',50,49.4,52],h:['기판 높이',86,82,88],s:['기판 뒷면에서 유리 앞면까지',5.6,4.8,6.6],a:['창 폭',46.4,44,47],b:['창 높이',60.6,58,61],o:['창 중심이 핀의 반대쪽으로 치우친 거리',4.8,3,6]},d:'핀 줄이 아래로 가게 놓습니다. 나사 구멍의 위치는 쓰지 않으므로 달라도 됩니다.'}},
 // 부품의 위치. 3D 모습(digit3d.js)도 이 값을 쓴다
 place(p){const{bb,esp,btn,tft,box}=p,w=box.w,c=box.c,hold=tft.w+2*c+4.8+17.2,step=Math.max(btn.n,btn.d)+3,low=esp.l+esp.a+2*c+6+2*step+5; // 화면 틀의 폭, 아래 줄의 폭
  const W=Housing.up(186,2*w+hold+Math.max(bb.w+2*c+10,low)+8),H=Housing.up(110,11.4+esp.w+bb.h+4*c+8+3+w+1,tft.h+2*c+4.8+2*w+4),D=Housing.up(42,w+bb.t+1+22+4,btn.h+6+w+4,tft.s+34+w);
  const left=-W/2+w,right=W/2-w,lo=-(H/2-11.4-c-2-esp.w/2),sx=left+1+hold/2,ex=right-1.6-esp.l/2,edge=ex-esp.l/2-esp.a-c-2;
  return{W,H,D,f:-D+w,tft:[sx,0],bb:[right-9-c-bb.w/2,H/2-w-1-2-c-bb.h/2],esp:[ex,lo],btn:[[edge-1.5-step*1.5,lo],[edge-1.5-step/2,lo]]}},
 make(p,B){const X=Housing,q=HOUSING.place(p),m=p.tft,[sx,sy]=q.tft;
  B.case({W:q.W,H:q.H,D:q.D,color:'#5b3a8c',panel:'#f0ead8',sec:sx});
  B.bb(...q.bb);const E=B.esp(...q.esp,'r',0);B.port('r','USB 플러그',q.esp[1],E.usb,13,9.5);
  B.btn(...q.btn[0],'SW1','지우기 버튼');B.btn(...q.btn[1],'SW2','입력 보기 버튼');
  // 화면: 유리가 앞판 뒷면에 닿고, 고정틀이 기판의 뒤쪽 가장자리를 누른다. 핀 줄과 SD 카드 단자 자리는 비운다
  const wy=sy+m.o,x0=sx-m.w/2,x1=sx+m.w/2,y0=sy-m.h/2,y1=sy+m.h/2,z=-m.s,g=y1-6.4;
  B.hole('U2','화면 창',{k:'r',x:sx,y:wy,w:m.a,h:m.b,r:1.5});
  B.holder('화면 틀','screen-frame','화면 고정틀',sx,sy,{w:m.w,h:m.h,s:m.s,notch:[[-20,-m.h/2-3.4,20,-m.h/2+7],[-m.w/2-.2,-14,-m.w/2+3,21,-m.s]]});
  B.ghost('U2','터치 화면','#1b3f8a',[X.box(x0,x1,y0,y1,z,z+1.6),X.box(x0+.1,x1-.1,g-69.2,g,z+1.6,0),X.box(x0+.6,x0+16,sy-12,sy+19,z-2.2,z),X.box(sx-17.8,sx+17.8,y0+.7,y0+3.3,z-2.54,z)],[X.box(sx-17.8,sx+17.8,y0+.7,y0+3.3,z-2.54-X.DUP,z-2.54)],[0,0,125]);
  B.vents('t',q.bb[0]-30,q.bb[0]+30,-B.D+12,-12);
  B.rule('화면 창과 터치 막의 가장자리 사이',(m.w-m.a)/2,1.4);
  B.rule('버튼 두 개의 너트 사이',q.btn[1][0]-q.btn[0][0]-p.btn.n,2);
 }};
if(typeof module!=='undefined')module.exports=HOUSING;
