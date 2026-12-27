// 전자 오르간의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF가 모두 이 값에서 나온다.
// 건반 판은 앞판 위에 겹쳐 볼트로 고정한다. 구리 테이프의 위쪽 끝을 틈으로 넣어 안에서 납땜한다.
const HOUSING={id:'organ',name:'전자 오르간',ban:'건반 판과 앞판에 금속이나 탄소 섬유처럼 전기가 통하는 재료',mods:['bb','aa','spk','pot','sw'],
 params:{
  key:{n:'건반',p:{w:['구리 테이프 폭',20,10,21],l:['건반 길이',34,25,36]},d:'건반 사이의 간격은 26mm이고 틈은 테이프보다 2mm 넓습니다.'},
  pen:{n:'연주용 펜',p:{d:['지름',10,5,14]},d:'큰 못이나 멀티미터 탐침의 손잡이 지름입니다.'}},
 make(p,B){
  const {bb,aa,spk,box,key,pen}=p,w=box.w,c=box.c,X=Housing,N=8,P=26,kw=224,kh=key.l+11;
  const W=X.up(238,kw+14),D=X.up(46,w+aa.t+.5+spk.h+5+2,w+bb.t+1+22+11),H=X.up(136,kh+2*w+spk.d+2*c+4.8+33);
  B.case({W,H,D,color:'#b8322b',panel:'#e9b32a',sec:-W/2+50});
  const by=-H/2,ky=by+11.5+kh/2,kt=ky+kh/2,ty=H/2-w;
  // 건반: 구멍 위치를 앞판과 건반 판이 함께 쓴다
  const xs=Array.from({length:N},(_,i)=>(i-(N-1)/2)*P),sy=kt-4.6,slots=xs.map(x=>({k:'r',x,y:sy,w:key.w+2,h:2.5,r:1})),bolts=[-1,1].flatMap(i=>[kt-6,ky-kh/2+6].map(y=>({k:'c',x:i*(kw/2-4.8),y,d:3.4})));
  B.hole('KB1','건반 테이프가 지나는 틈',slots);B.hole('건반 판','건반 판 볼트',bolts);
  const o={k:'r',x:0,y:ky,w:kw,h:kh,r:3};B.flats={'건반 판':{outline:o,items:[...slots,...bolts],holes:[{id:'A',n:'건반 테이프가 지나는 틈',items:slots},{id:'B',n:'볼트',items:bolts}]}};
  B.part({ref:'건반 판',f:'keyboard',n:'건반 판',flat:1,color:'#fffdf4',mat:'흰색 아크릴 레이저 절단, PLA 또는 PETG 출력',ops:[['+',X.poly('z',[X.loopOf(o),...[...slots,...bolts].map(X.loopOf)],B.t,2*B.t)]],ex:[0,0,215],note:`${X.fmt(kw)}×${X.fmt(kh)}, 두께 ${X.fmt(B.t)}. 틈의 간격 ${P}, 구리 테이프 폭 ${X.fmt(key.w)}`});
  bolts.forEach(b=>B.nut(b.x,b.y,0,[0,0,120]));B.screw('M3 둥근머리 볼트와 너트',X.boltFor(2*B.t+3.2),4);
  B.ghost('KB1','구리 테이프 건반','#c5662a',xs.map(x=>X.box(x-key.w/2,x+key.w/2,sy-1-key.l,sy-1,2*B.t,2*B.t+.1)),xs.map(x=>X.box(x-key.w/2,x+key.w/2,sy-3,sy+3,-10,0)),[0,0,240]);
  // 위쪽 줄: 왼쪽 스피커와 건전지, 가운데 볼륨, 오른쪽 브레드보드
  const sx=-W/2+w+11+c+aa.w/2-1,ss=ty-5-spk.d/2-c-3;B.speaker(sx,ss);
  B.aa(sx,ty-3-aa.h/2-c);
  const bx=W/2-w-10-bb.w/2,yb=kt+1.8+bb.h/2+c;B.bb(bx,yb);
  const vx=(sx+spk.d/2+8+bx-bb.w/2)/2;B.pot(vx,yb-6);
  const hy=ty-14;B.sw(W/2-w-22,hy+4);
  // 펜 걸이 두 개. 아래가 막힌 J자 고리에 펜을 얹는다
  const T=B.t,r=pen.d,Z=T+3,y0=hy-9,prof=[[y0,T],[y0+22,T],[y0+22,Z],[y0+3,Z],[y0+3,Z+r+1],[y0+3+r*.6,Z+r+1],[y0+3+r*.6,Z+r+4],[y0,Z+r+4]],hx=[vx-22,vx+38];
  hx.forEach((x,i)=>B.part({ref:'펜 걸이 '+(i+1),f:'pen-hook',n:'펜 걸이',q:2,copy:i>0,up:'x',color:'#0e6f6a',ops:[['+',X.poly('x',[prof],x-6,x+6)],['-',X.cyl('z',x,y0+16.5,3.4,T-1,Z+1)]],ex:[0,20,215],note:`펜 지름 ${X.fmt(r)}, 볼트 구멍 Ø3.4`,sec:y0+16.5}));
  B.hole('펜 걸이','펜 걸이 볼트',hx.map(x=>({k:'c',x,y:y0+16.5,d:3.4})));hx.forEach(x=>B.nut(x,y0+16.5,0,[0,0,120]));B.screw('M3 둥근머리 볼트와 너트',X.boltFor(T+3+3.2),2);
  B.ghost('PEN1','연주용 펜','#0e6f6a',[X.cyl('x',y0+3+r/2,Z+.5+r/2,r,hx[0]-14,hx[1]+36)],[],[0,20,250]);
  B.rule('건반 테이프 사이',P-key.w,3);
 }};
if(typeof module!=='undefined')module.exports=HOUSING;
