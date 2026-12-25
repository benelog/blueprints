// 탁상 선풍기의 하우징 치수. 단위는 mm이고 원점은 앞판의 가운데다. 도면, 3D, STL, DXF가 모두 이 값에서 나온다.
// 회로 상자 위에 기둥을 세우고, 기둥이 뒤 보호판과 날개 틀을 긴 볼트 4개로 함께 잡는다. 앞은 기성품 120mm 팬 보호망으로 막는다.
const HOUSING={id:'desk-fan',name:'탁상 선풍기',mods:['bb','pot','sw','usb'],set:{pot:{h:9.1}},
 params:{
  motor:{n:'모터',m:'Mabuchi RF-300CA-11400 (1.2~6V, 3V에서 막혔을 때 0.3A)',u:'https://static.chipdip.ru/lib/092/DOC006092869.pdf',p:{d:['지름',24.4,20,30],l:['몸통 길이',12.3,10,32],s:['축이 나온 길이',6.05,5,12]},d:'이 틀은 둥근 몸통의 모터에 맞습니다.'},
  fan:{n:'날개',p:{d:['지름',100,60,100],l:['앞뒤 길이',18,8,22]},d:'부드러운 재질, 축 구멍 2mm. 허브 지름은 19mm 이하입니다.'},
  net:{n:'앞 보호망',m:'120mm 팬용 금속망, 나사 간격 105mm (Sunon FG-12급)',p:{p:['나사 구멍 간격',105,104,106],t:['두께',5.5,1.5,8]}}},
 make(p,B){
  const {bb,usb,box,motor,fan,net}=p,w=box.w,c=box.c,X=Housing;
  const W=X.up(152,2*w+bb.w+usb.l+46),H=X.up(80,2*w+bb.h+21),D=72;
  B.case({W,H,D,color:'#0f6f7c',panel:'#e3decb',sec:0});
  const bx=W/2-w-4.5-bb.w/2;B.bb(bx,0);B.usb('l',-H/2+w+14.5+usb.w/2);
  const px=-W/2+w+32;B.pot(px,10);B.sw(px,-20);
  // 팬 머리. zp는 뒤 보호판의 앞면, 날개 틀은 그 앞으로 L만큼 나온다
  const L=fan.l+10,A=120,q=net.p/2,t=3,zp=-D/2-L/2+6,cy=H/2+8+A/2,mr=motor.d/2+c,ring=mr+3,R=56,m4=4.4,hs=[-1,1].flatMap(i=>[-1,1].map(j=>[i*q,cy+j*q]));
  // 뒤 보호판: 폭 7.5mm의 원호 틈과 폭 5mm의 살 4개. 틈으로 손가락이 들어가지 않는다
  const ops=[['+',X.rb('z',0,cy,A,A,8,zp-t,zp)],['+',X.cyl('z',0,cy,2*ring,zp-t-motor.l,zp)]],sect=(a,b)=>[0,1,2,3].map(i=>{const P=[],n=16,e=r=>Math.asin(2.5/r);for(let k=0;k<=n;k++){const t=i*Math.PI/2+e(b)+(Math.PI/2-2*e(b))*k/n;P.push([Math.cos(t)*b,cy+Math.sin(t)*b])}for(let k=n;k>=0;k--){const t=i*Math.PI/2+e(a)+(Math.PI/2-2*e(a))*k/n;P.push([Math.cos(t)*a,cy+Math.sin(t)*a])}return P});
  const lug=ring+3.2;for(const s of[-1,1])ops.push(['+',X.cyl('z',s*lug*Math.SQRT1_2,cy+s*lug*Math.SQRT1_2,8.5,zp-t-motor.l,zp)]);
  for(let r=R-1-7.5;r>=lug+5;r-=9.7)ops.push(['-',X.poly('z',sect(r,r+7.5),zp-t-1,zp+1)]);
  ops.push(['-',X.cyl('z',0,cy,2*mr,zp-t-motor.l-1,zp-t+.01)],['-',X.cyl('z',0,cy,Math.min(20,motor.d-4),zp-t-1,zp+1)],...hs.map(([x,y])=>['-',X.cyl('z',x,y,m4,zp-t-1,zp+1)]));
  for(const s of[-1,1])ops.push(['-',X.cyl('z',s*lug*Math.SQRT1_2,cy+s*lug*Math.SQRT1_2,box.s,zp-t-motor.l-1,zp-t-motor.l+9)]);
  B.part({ref:'뒤 보호판',f:'rear-guard',n:'뒤 보호판과 모터 자리',mat:'PETG 또는 ABS',ops,up:'flip',color:'#0b5560',ex:[0,45,0],sec:0,note:`모터 자리 Ø${X.fmt(2*mr)}, 깊이 ${X.fmt(motor.l)}. 볼트 구멍 Ø4.4, 간격 ${X.fmt(net.p)}. 원호 틈 폭 7.5`});
  B.part({ref:'모터 덮개',f:'motor-cap',n:'모터 덮개',mat:'PETG 또는 ABS',color:'#0b5560',ops:[['+',X.cyl('z',0,cy,2*ring,zp-t-motor.l-2.4,zp-t-motor.l)],...[-1,1].map(s=>['+',X.cyl('z',s*lug*Math.SQRT1_2,cy+s*lug*Math.SQRT1_2,8.5,zp-t-motor.l-2.4,zp-t-motor.l)]),['-',X.cyl('z',0,cy,motor.d-7,zp-t-motor.l-4,zp)],['-',X.box(-4,4,cy-ring-1,cy,zp-t-motor.l-4,zp)],...[-1,1].map(s=>['-',X.cyl('z',s*lug*Math.SQRT1_2,cy+s*lug*Math.SQRT1_2,3.4,zp-t-motor.l-4,zp)])],ex:[0,45,-45],note:'나사 구멍 Ø3.4, 아래 틈으로 모터 선이 나옵니다'});
  B.screw('M3 플라스틱용 태핑 나사(모터 덮개)',10,2);
  // 날개 틀: 두께 2.5mm의 원통과 볼트가 지나는 모서리 4곳
  const sh=[['+',X.cyl('z',0,cy,2*R+5,zp,zp+L)]];for(const[x,y]of hs){const a=Math.atan2(y-cy,x),d=Math.hypot(x,y-cy),n=[-Math.sin(a)*4,Math.cos(a)*4],u=[Math.cos(a),Math.sin(a)];sh.push(['+',X.cyl('z',x,y,10,zp,zp+L)],['+',X.poly('z',[[[u[0]*(R+1)+n[0],cy+u[1]*(R+1)+n[1]],[u[0]*(R+1)-n[0],cy+u[1]*(R+1)-n[1]],[u[0]*d-n[0],cy+u[1]*d-n[1]],[u[0]*d+n[0],cy+u[1]*d+n[1]]]],zp,zp+L)])}
  sh.push(['-',X.cyl('z',0,cy,2*R,zp-1,zp+L+1)],...hs.map(([x,y])=>['-',X.cyl('z',x,y,m4,zp-1,zp+L+1)]));
  B.part({ref:'날개 틀',f:'fan-ring',n:'날개 틀',ops:sh,color:'#e3decb',ex:[0,45,70],note:`안지름 ${2*R}, 두께 2.5, 길이 ${X.fmt(L)}. 볼트 구멍 Ø4.4`});
  // 모터 기둥: 뒤 보호판 뒤에서 아래쪽 볼트 두 개로 붙고 발은 상자 위에 나사로 고정한다
  const zy=zp-t-8,yb=H/2,zf=[zy,zy+44],foot=[[-34,zy+18],[34,zy+18],[-34,zy+38],[34,zy+38]],col=[[-60,cy-q-7],[60,cy-q-7],[60,cy-q+7],[40,cy-q+7],[26,cy-q+3],[-26,cy-q+3],[-40,cy-q+7],[-60,cy-q+7]];
  B.part({ref:'모터 기둥',f:'stand',n:'모터 기둥',color:'#0f6f7c',ops:[['+',X.poly('z',[col],zy,zy+8)],['+',X.box(-42,42,yb,cy-q,zy,zy+8)],['+',X.box(-42,42,yb,yb+5,...zf)],['-',X.rb('y',0,zy+15,12,8,2,yb-1,yb+6)],...hs.slice().filter(h=>h[1]<cy).map(([x,y])=>['-',X.cyl('z',x,y,m4,zy-1,zy+9)]),...foot.map(([x,z])=>['-',X.cyl('y',x,z,3.4,yb-1,yb+6)])],ex:[0,20,-60],sec:0,note:'기둥 두께 8, 발 84×44×5. 발의 나사 구멍 Ø3.4'});
  foot.forEach(([x,z])=>{B.bore('t','기둥 나사',x,z,3.4);B.ghost('볼트','볼트 끝과 너트','#c3c6c8',[X.cyl('y',x,z,6.6,yb-w-4.6,yb-w)])});B.bore('t','모터 선',0,zy+15,8);
  B.screw('M3 둥근머리 볼트와 너트(기둥 발)',X.boltFor(5+w+3.2),4);B.screw('M4 볼트와 너트(위쪽 2개)',X.boltFor(t+L+net.t+4.5),2);B.screw('M4 볼트와 너트(아래쪽 2개, 기둥까지)',X.boltFor(t+L+net.t+8+4.5),2);
  B.ghost('M1','모터','#c3c6c8',[X.cyl('z',0,cy,motor.d,zp-t-motor.l,zp-t),X.cyl('z',0,cy,2,zp-t,zp-t+motor.s)],[X.box(-3,3,cy-9,cy-6,zp-t-motor.l-9,zp-t-motor.l)],[0,45,-25]);
  B.ghost('FAN1','날개','#ff7a4d',[X.poly('z',[X.circ(0,cy,fan.d),X.circ(0,cy,2.6)],zp+4,zp+4+fan.l)],[],[0,45,35]);
  B.ghost('앞 보호망','앞 보호망','#c9ced2',[...[14,26,38,50].map(r=>({k:'poly',ax:'z',p:[X.circ(0,cy,2*r),X.circ(0,cy,2*r-3)],c0:zp+L,c1:zp+L+net.t})),X.box(-1,1,cy-52,cy+52,zp+L,zp+L+net.t),X.box(-52,52,cy-1,cy+1,zp+L,zp+L+net.t)],[],[0,45,110]);
  B.rule('날개 끝과 날개 틀 사이',R-fan.d/2,5);B.rule('날개와 앞 보호망 사이',L-4-fan.l,5);
 }};
if(typeof module!=='undefined')module.exports=HOUSING;
