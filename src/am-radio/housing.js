// AM 라디오의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF가 모두 이 값에서 나온다.
// 막대 안테나는 오른쪽 위에 두어 스피커 자석과 건전지에서 50mm 이상 떨어뜨린다. 금속 상자와 금속 고정 띠는 쓸 수 없다.
const HOUSING={id:'am-radio',name:'AM 라디오',ban:'금속 가루나 탄소 섬유가 든 재료, 금속 도료, 금속판',mods:['bb','aa','spk','pot','sw'],set:{pot:{h:9.1}},
 params:{
  bar:{n:'페라이트 막대 안테나',p:{d:['막대 지름',10,8,12],l:['막대 길이',100,75,100]},d:'종이를 감았으면 감은 뒤의 지름을 넣습니다.'},
  var:{n:'폴리 바리콘',m:'266pF 소형, 21×21mm급',p:{w:['몸통 폭',21,18,26],h:['몸통 높이',21,18,26],s:['몸통 깊이',16.5,10,19],d:['축과 목의 구멍 지름',8.5,6,12]},d:'제품마다 크기가 다릅니다. 판매처 자료로 정한 가정값이므로 반드시 측정해 바꾸세요.'}},
 make(p,B){
  const {bb,aa,spk,box,bar}=p,v=p.var,w=box.w,c=box.c,X=Housing,pocket=v.h+2*c+4.8;
  const L=Math.max(bb.w,84),W=X.up(212,2*w+aa.w+c+8+L+47),D=X.up(62.5,w+bb.t+1+22+v.s+2.4+9);
  // 막대의 높이: 브레드보드 위로 올리고 건전지에서 50mm 이상 떨어뜨린다. 상자의 높이는 여기서 정해진다
  const gapX=W-w-1.8-bar.l-11.6-c-2-aa.w,gapZ=Math.max(0,36-bar.d/2-aa.t),up=Math.max(w+19.2+bb.h+c+3+bar.d/2+14,w+1.9+aa.h+Math.sqrt(Math.max(0,50.3**2-gapX**2-gapZ**2))),H=X.up(128,up+bar.d/2+w+8);
  B.case({W,H,D,color:'#a81a16',panel:'#e8ddc4',sec:W/2-w-15.8});
  const lx=-W/2,rx=W/2,by=-H/2;
  // 왼쪽 아래 건전지, 오른쪽 가운데 브레드보드
  const ax=lx+11.6+c+2+aa.w/2,ay=by+w+1.9+aa.h/2;B.aa(ax,ay);
  const bx=rx-w-9.6-bb.w/2,yb=by+w+19.2+bb.h/2;B.bb(bx,yb);
  // 안테나 받침: 바닥에서 솟은 판의 U자 홈에 막대를 얹고, 홈 양옆의 구멍에 플라스틱 케이블타이를 걸어 묶는다
  const rx1=rx-w-1.8,rl=bar.l,ry=by+up,rz=-D+w+36;
  for(const x of[rx1-rl+14,rx1-14]){const h=bar.d/2;B.rib(x-2.5,x+2.5,ry-h-8,ry+h+8,rz+h);B.cut.push(X.cyl('x',ry,rz,bar.d+.6,x-4,x+4),X.box(x-4,x+4,ry-h-.3,ry+h+.3,rz,rz+bar.d),...[-1,1].map(i=>X.box(x-4,x+4,ry+i*(h+2.3),ry+i*(h+5.8),rz-5,rz-1)))}
  B.ghost('L1','막대 안테나와 코일','#5a4a40',[X.cyl('x',ry,rz,bar.d,rx1-rl,rx1),X.cyl('x',ry,rz,bar.d+2.5,rx1-rl/2-18,rx1-rl/2+18)]);
  // 앞판
  const sx=lx+w+11+spk.d/2+c+6,sy=Math.min(H/2-w-6-spk.d/2-c-3,ry-48);B.speaker(sx,sy);
  const kx=rx-w-15-pocket/2-6,ky=by+w+13+pocket/2+3;
  B.hole('VC1','바리콘 축',{k:'c',x:kx,y:ky,d:v.d});
  B.holder('바리콘 틀','tuner-frame','바리콘 고정틀',kx,ky,{w:v.w,h:v.h,s:v.s,L:2.2,side:'x',notch:[[-7,-v.h/2-c-3,7,-v.h/2+2.5,-4]]});
  B.ghost('VC1','바리콘','#e9e7db',[X.box(kx-v.w/2,kx+v.w/2,ky-v.h/2,ky+v.h/2,-v.s,0),X.cyl('z',kx,ky,v.d-.5,0,B.t),X.cyl('z',kx,ky,Math.min(6,v.d-1),B.t,B.t+8)],[X.box(kx-6,kx+6,ky-6,ky+6,-v.s-8,-v.s)],[0,0,125]);
  const px=kx-pocket/2-EARS(v,c)-26;
  B.pot(px,ky+4);B.sw((px+kx)/2-6,by+w+9);
  B.rule('막대 안테나 끝과 스피커 자석 사이',Math.hypot(Math.max(0,rx1-rl-sx),ry-sy,rz+spk.h*.8)-spk.b*.35,50);
  B.rule('막대 안테나 끝과 건전지 사이',Math.hypot(Math.max(0,rx1-rl-ax-aa.w/2),Math.max(0,ry-ay-aa.h/2),Math.max(0,rz-bar.d/2+D-w-aa.t)),50);
 }};
function EARS(v,c){return(v.w-v.h)/2+9}
if(typeof module!=='undefined')module.exports=HOUSING;
