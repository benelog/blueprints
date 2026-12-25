// 금속 탐지기의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF가 모두 이 값에서 나온다.
// 손잡이 봉이 상자 뒤를 지나 코일까지 이어진다. 코일 쪽의 고정에는 나일론 볼트와 접착제만 쓴다.
const HOUSING={id:'metal-detector',name:'금속 탐지기',ban:'금속 가루나 탄소 섬유가 든 재료, 금속 도료, 금속판',mods:['bb','esp','btn','led'],
 params:{
  pb:{n:'보조배터리',m:'막대형 3,350mAh급, 95×23×23mm',p:{w:['굵기(가로)',23,20,26],t:['굵기(깊이)',23,12,24],l:['길이',95,70,100],u:['USB 플러그가 나온 길이',28,15,30]}},
  buz:{n:'수동형 압전 부저',p:{d:['지름',22,12,27],h:['두께',5,2.5,6]},d:'가정값입니다. 산 제품을 측정해 바꾸세요.'},
  rod:{n:'손잡이 봉',m:'나무나 PVC 파이프, 바깥지름 20mm',p:{d:['지름',20,16,25],l:['상자 아래로 나온 길이',290,260,400]}},
  coil:{n:'탐지 코일',m:'안지름 100mm로 40회 감은 뒤 테이프로 묶은 것',p:{d:['안지름',100,80,110],w:['묶음의 폭',6,4,8],h:['묶음의 높이',6,4,8]}}},
 make(p,B){
  const {bb,esp,pb,buz,rod,coil,box}=p,w=box.w,c=box.c,X=Housing;
  const off=Math.max(11.6,w+9.8),W=X.up(106,2*w+bb.h+2*c+4+pb.w+2*c+4+10),D=X.up(44,w+bb.t+1+22+buz.h+2.4+5.6),H=X.up(166,off+c+2+bb.w+2*c+4+esp.w+2*c+4.6+26,2*(11.6+pb.l+pb.u)-110);
  B.case({W,H,D,color:'#2c5729',panel:'#ffd21f',sec:-14});
  const by=-H/2,ty=H/2-w,lx=-W/2+w,rx=W/2-w,f=B.f;
  // 왼쪽 아래 브레드보드, 그 위에 가로로 놓은 ESP32, 오른쪽 보조배터리
  const bx=lx+c+2.6+bb.h/2,yb=by+off+c+2+bb.w/2;B.bb(bx,yb,{rot:true});
  const qx=rx-1.2-c-2-pb.w/2+1,qy=by+off+pb.l/2+c+2,g=pb.w/2+c,gz=f+Math.min(12,pb.t-3);
  for(const y of[qy-pb.l/2+8,qy+pb.l/2-20])for(const s of[-1,1])B.rib(qx+s*g,qx+s*(g+2),y,y+12,gz);B.rib(qx-g-2,qx+g+2,qy-pb.l/2-c-2,qy-pb.l/2-c,gz);
  B.seat('보조배터리',qx,qy,pb.w,pb.l,Math.min(12,pb.t-3));
  const ey=yb+bb.w/2+c+3+c+2+esp.w/2,ex=lx+2.5+c+esp.a+esp.l/2;B.esp(ex,ey,'r',18);
  B.ghost('BT1','보조배터리','#e9e7db',[X.box(qx-pb.w/2,qx+pb.w/2,qy-pb.l/2,qy+pb.l/2,f,f+pb.t)],[X.box(qx-8,qx+8,qy+pb.l/2,qy+pb.l/2+pb.u,f+pb.t/2-4,f+pb.t/2+4)],[0,0,40]);
  // 앞판: 위쪽 빈 줄에 버튼과 표시등, 가운데 부저
  const ry=(ey+esp.w/2+c+2+ty)/2;B.btn(12,ry,'SW1','영점 버튼');B.led(-14,ry,'LED1','#e0241c','탐지 표시등');
  const zy=yb+bb.w/2-20;B.hole('BZ1','부저 소리 구멍',X.grille(bx,zy,Math.min(buz.d-3,16),2.5,4.5));
  B.holder('부저 틀','buzzer-frame','부저 고정틀',bx,zy,{w:buz.d,h:buz.d,s:buz.h,L:2.5,side:'y',notch:[[-3,-buz.d/2-c-3,3,-buz.d/2+3]]});
  B.ghost('BZ1','부저','#22211a',[X.cyl('z',bx,zy,buz.d,-buz.h,0)],[],[0,0,125]);
  B.bore('r','코일 선',by+30,-9,5);
  // 손잡이 고정대: 바닥판을 지나는 M4 볼트 네 개로 봉을 상자 뒤에 눌러 붙인다
  const r=rod.d/2,rz=-D-r,e=r+9.5,ys=[by+w+5.3,ry],k=r+.2,z1=-D-.6,sad=[[-e-6,z1],[-k,z1],[-k,rz]];
  for(let i=0;i<=24;i++){const a=Math.PI+i/24*Math.PI;sad.push([Math.cos(a)*k,rz+Math.sin(a)*k])}
  sad.push([k,rz],[k,z1],[e+6,z1],[e+6,z1-7],[k+5,z1-7],[k+5,rz-k*.45],[k*.6,rz-k-5],[-k*.6,rz-k-5],[-k-5,rz-k*.45],[-k-5,z1-7],[-e-6,z1-7]);
  ys.forEach((y,i)=>{B.part({ref:'손잡이 고정대 '+(i+1),f:'rod-clamp',n:'손잡이 고정대',q:2,copy:i>0,up:'y',color:'#d8a514',ops:[['+',X.poly('y',[sad],y-5,y+5)],...[-1,1].map(s=>['-',X.cyl('z',s*e,y,4.4,z1-8,z1+1)])],ex:[0,0,-60],sec:-e,note:`봉 자리 Ø${X.fmt(2*k)}, 볼트 구멍 Ø4.4, 간격 ${X.fmt(2*e)}`});
    for(const s of[-1,1]){B.bore('f','손잡이 볼트',s*e,y,4.4);B.ghost('볼트','볼트 끝과 너트','#c3c6c8',[X.cyl('z',s*e,y,8.2,f,f+5.2)])}});
  B.screw('M4 둥근머리 볼트와 너트(손잡이)',X.boltFor(7.6+w+4.2),4);
  // 코일 하우징: 홈에 코일을 넣고 덮개를 접착한다. 가로대의 귀 두 개가 봉 끝을 나일론 볼트로 잡아 각도를 바꾼다
  const ri=coil.d/2-1,ro=coil.d/2+coil.w+1.5,cy=by-rod.l,hb=coil.h+1+2.4,z0=rz-r-3-hb,lug=r+.5,E=[['+',X.cyl('z',0,cy,2*ro+4.8,z0,z0+hb)],['-',X.cyl('z',0,cy,2*ro,z0+2.4,z0+hb+1)],['+',X.cyl('z',0,cy,2*ri,z0,z0+hb)],['-',X.cyl('z',0,cy,2*ri-4.8,z0-1,z0+hb+1)]];
  for(const x of[-lug-2.5,lug+2.5])E.push(['+',X.box(x-3,x+3,cy-Math.sqrt((ri-1.2)**2-(Math.abs(x)+3)**2),cy+Math.sqrt((ri-1.2)**2-(Math.abs(x)+3)**2),z0,z0+hb)]);
  E.push(['+',X.box(-lug-5.5,lug+5.5,cy-9,cy+9,z0,z0+5)],['+',X.box(-ri+1.2,ri-1.2,cy-5,cy+5,z0,z0+5)]);
  for(const s of[-1,1])E.push(['+',X.poly('x',[[[cy-9,z0+2],[cy+9,z0+2],[cy+9,rz],[cy+6.4,rz+6.4],[cy,rz+9],[cy-6.4,rz+6.4],[cy-9,rz]]],s>0?lug:-lug-5.5,s>0?lug+5.5:-lug)]);
  E.push(['-',X.cyl('x',cy,rz,6.4,-lug-7,lug+7)],['-',X.box(-3,3,cy+ri-6,cy+ri+1,z0+hb-3.5,z0+hb+1)]);
  B.part({ref:'코일 하우징',f:'coil-case',n:'코일 하우징',ops:E,color:'#e9e2cf',ex:[0,0,0],sec:lug+2.7,note:`코일 홈: 안지름 ${X.fmt(2*ri)}, 바깥지름 ${X.fmt(2*ro)}, 깊이 ${X.fmt(coil.h+1)}. 봉 자리 폭 ${X.fmt(2*lug)}, 볼트 구멍 Ø6.4`});
  const lid={k:'c'};B.part({ref:'코일 덮개',f:'coil-lid',n:'코일 덮개',ops:[['+',X.cyl('z',0,cy,2*ro+4.8,z0+hb,z0+hb+2)],['-',X.cyl('z',0,cy,2*ri-4.8,z0+hb-1,z0+hb+3)]],color:'#f4efdf',ex:[0,0,35],sec:0,note:`바깥지름 ${X.fmt(2*ro+4.8)}, 안지름 ${X.fmt(2*ri-4.8)}, 두께 2`});
  B.screw('M6 나일론 볼트와 나일론 너트(코일)',X.boltFor(2*lug+11+6),1);
  B.ghost('L1','탐지 코일','#b8622b',[{k:'poly',ax:'z',p:[X.circ(0,cy,coil.d+2*coil.w),X.circ(0,cy,coil.d)],c0:z0+2.4,c1:z0+2.4+coil.h}],[],[0,0,18]);
  B.ghost('봉','손잡이 봉','#b98149',[X.poly('x',[[...Array.from({length:17},(_,i)=>{const a=Math.PI/2+i/16*Math.PI;return[cy+Math.cos(Math.PI/2+i/16*Math.PI)*r,rz+Math.sin(Math.PI/2+i/16*Math.PI)*r]}),[H/2+130,rz-r],[H/2+130,rz+r]]],-1,1),X.cyl('y',0,rz,rod.d,cy,H/2+130)]);
  B.rule('코일 바깥과 금속 나사, 배터리 사이',Math.min(...ys)-cy-ro-5,200);
 }};
if(typeof module!=='undefined')module.exports=HOUSING;
