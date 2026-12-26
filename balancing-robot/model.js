// 밸런싱 로봇의 3D 모형. 로봇 좌표(r 오른쪽, f 앞쪽)를 x=−r, z=f로 옮긴다. 바닥이 y=0이다.
let runLog=null;const robotRun=()=>runLog??=(()=>{const a=run({a0:14,T:4,offset:0}).log,b=run({a0:0,T:4,push:[.6,-.3,100],offset:0,seed:11}).log,x0=a[a.length-1].x,t0=a[a.length-1].th;return[...a,...b.map(z=>({...z,x:z.x+x0,th:z.th+t0}))]})(); // 3D의 움직임은 시뮬레이션의 기록을 그대로 쓴다
function robotBuild(){
  const hp=Math.PI/2,W=D.wheel,M=D.mot,P=D.plate,B=D.brk,parts={},bodies=[],O='#e9a21b',K='#22211a',GOLD=mat('#d9b64a',METAL),WOOD=mat('#d8b98a',{roughness:.9}),TIN=()=>mat('#b9babb',METAL);
  const at=(o,r,y,f)=>{o.position.set(-r,y,f);return o},no=o=>{o.traverse(q=>q.userData.nostl=1);return o},cable=(pts,r,m)=>tube(pts.map(([a,b,c])=>V3(-a,b,c)),r,m);
  // 구동축을 중심으로 기울어지는 부품. 조립된 자리의 좌표로 만든 물체를 받는다
  const body=(ref,...o)=>{const inner=group('',...o),g=group('',inner);inner.position.y=-D.ax;g.position.y=D.ax;bodies.push(g);parts[ref]=g;return g};
  const vb=(d,l,r,y,f,up=1)=>{const b=bolt3(d,l);b.rotation.x=-hp*up;return at(b,r,y,f)},vn=(d,r,y,f)=>{const n=nut3(d);n.rotation.x=hp;return at(n,r,y,f)}; // 위를 향한 볼트(up=−1이면 아래에서 위로), 너트
  // ── 판 ── 평면의 y가 −f인 판을 눕힌다
  const plate3=i=>{const w=P.w/2,l=P.l/2,s=new THREE.Shape(),R=P.R;s.moveTo(-w+R,-l);s.lineTo(w-R,-l);s.absarc(w-R,-l+R,R,-hp,0);s.lineTo(w,l-R);s.absarc(w-R,l-R,R,0,hp);s.lineTo(-w+R,l);s.absarc(-w+R,l-R,R,hp,Math.PI);s.lineTo(-w,-l+R);s.absarc(-w+R,-l+R,R,Math.PI,3*hp);
    s.holes=[...D.holes[i].map(([r,f,d])=>circleHole(-r,-f,d/2)),...D.slots[i].map(([r,f,a,b])=>{const h=new THREE.Path();h.moveTo(-r-a/2,-f-b/2);h.lineTo(-r-a/2,-f+b/2);h.lineTo(-r+a/2,-f+b/2);h.lineTo(-r+a/2,-f-b/2);h.closePath();return h})];
    const g=new THREE.ExtrudeGeometry(s,{depth:P.t,bevelEnabled:false,curveSegments:20});g.translate(0,0,-P.t/2);const m=mesh(g,WOOD);m.rotation.x=-hp;m.position.y=P.y[i]+P.t/2;return m};
  // ── 모터 고정대 ── 벽의 바깥면이 z=0, 안쪽이 +z, y는 벽의 아래 끝에서 잰 높이
  const bh=P.y[0]-B.y0,wo=M.face+B.t,bracket=()=>{const h=bh,w=B.w/2,a=D.ax-B.y0,c=8,o=group('',slab([[-w+c,0],[w-c,0],[w,c],[w,h],[-w,h],[-w,c]],B.t,O,[[0,a,B.bore/2],[0,a+M.hole,1.7],[0,a-M.hole,1.7]]));o.children[0].position.z=B.t/2;
    const L=wo-B.in,fl=slab([[-w,-L],[w,-L],[w,-B.t],[-w,-B.t]],B.ft,O,B.hole.flatMap(([r,f])=>[[f,r-wo,1.7],[-f,r-wo,1.7]]));fl.rotation.x=-hp;fl.position.y=h-B.ft/2;o.add(fl); // 판에 닿는 플랜지
    for(const q of[1,-1]){const s=slab([[B.t,h-B.ft],[L,h-B.ft],[B.t,h-B.ft-L+B.t+4]],B.rib,O);s.rotation.y=-hp;s.position.x=q*(w-B.rib/2);o.add(s)}return o};
  const flat=(d,l)=>group('',rod(d/2,l,STEEL(),0,0,-l/2),rod(d*.95,d*.55,STEEL(),0,0,-d*.275+.02,'z',d*.5)); // 접시머리 볼트: 머리의 윗면이 z=0, 나사가 −z
  const side=(q,make)=>{const g=group('',make());g.rotation.y=q*hp;return at(g,q*wo,B.y0,0)};
  parts.MB=null;{const l=no(side(-1,bracket)),r=side(1,bracket),o=[r,l];for(const q of[1,-1])for(const[a,f]of B.hole)for(const s of[1,-1]){const b=flat(3,10);b.rotation.x=-hp;o.push(no(at(b,q*a,D.top[0],s*f)),no(vn(3,q*a,P.y[0]-B.ft-1.2,s*f)))}body('MB',...o)}
  // ── 모터 ── 앞면이 바깥쪽을 향한다
  const motor=q=>{const g=group('',rod(M.d/2,M.gear,mat('#c9ccd0',METAL),0,0,M.gear/2),ring3(M.d/2+.05,M.d/2-.6,.5,'#7b7f83',0,0,M.gear*.6),rod(12.2,M.can,mat('#8f8a80',METAL),0,0,M.gear+M.can/2),rod(M.d/2,M.enc,K,0,0,M.gear+M.can+M.enc/2),rod(M.boss[0]/2,M.boss[1],GOLD,0,0,-M.boss[1]/2),rod(M.shaft[0]/2,M.shaft[1],STEEL(),0,0,-M.shaft[1]/2),block(15.2,5,6,'#f4f1e2',0,11.5,M.gear+M.can+7));
    for(const s of[1,-1]){const b=flat(3,8);b.rotation.y=Math.PI;b.position.set(0,s*M.hole,-B.t);g.add(b)}
    // 인코더 쪽의 전선 여섯 가닥이 앞쪽 구멍으로 올라간다
    g.rotation.y=q*hp;return at(g,q*M.face,D.ax,0)};
  const leads=q=>{const C=['#c8201c',K,'#1d9a55','#1550a8','#d9b400','#efece0'],hr=q*D.slot.r,col=q>0?16:2;return C.map((c,i)=>{const u=(i-2.5)*2.4,[r,f]=D.grid(q>0?col+i:col+5-i,3);return cable([[q*11.5+u*.5,D.ax+12,3+i*.4],[q*11.5+u*.8,D.ax+13.5,15],[hr+u,53,27],[hr+u,P.y[0]+1,D.slot.f],[hr+u,D.top[0]+18,D.slot.f+1],[(hr+u)*.4+r*.6,D.top[0]+31,f+6],[r,D.top[0]+31,f+1],[r,D.top[0]+22,f]],.65,c)})};
  body('MT',motor(1),motor(-1),...leads(1),...leads(-1),...[2,16].map(c=>{const[r,f]=D.grid(c+2.5,3);return at(block(15.4,14,2.6,K,0,0,0),r,D.top[0]+D.pcb.sp+1.6+2.5+7,f)}));
  body('P1',plate3(0));
  // ── 구동 기판 ──
  const G=D.pcb,gy=D.top[0]+G.sp,gt=gy+G.t,dots=(w,h,bg,fn)=>{const o=label3('',w,h,{draw(x,X,Y){x.fillStyle=bg;x.fillRect(0,0,X,Y);fn(x)}});o.rotation.x=-hp;o.castShadow=false;return o},hole=(c,r,y=gt)=>{const[a,f]=D.grid(c,r);return[a,y,f]};
  {const l=dots(G.w,G.l,'#d9b77a',x=>{for(let c=1;c<=24;c++)for(let r=1;r<=18;r++){const[a,f]=D.grid(c,r),X=(G.w/2-(a-G.r))*12,Y=(G.l/2+f)*12;x.fillStyle='#c98a4b';x.beginPath();x.arc(X,Y,10,0,7);x.fill();x.fillStyle='#5b3a16';x.beginPath();x.arc(X,Y,5,0,7);x.fill()}});
    body('PC',at(block(G.w,G.t,G.l,'#c9a35c',0,0,0),G.r,gy+G.t/2,0),at(l,G.r,gt+.05,0),...G.hole.flatMap(([r,f])=>[at(rod(2.75,G.sp,'#f4f1e2',0,0,0,'y',2.75,6),r,D.top[0]+G.sp/2,f),vb(3,16,r,P.y[0],f,-1),vn(3,r,gt+1.2,f)]),cable([hole(14,2),[hole(14,2)[0],gt+3,hole(14,3)[2]],[hole(14,7)[0],gt+3,hole(14,6)[2]],hole(14,7)],.6,'#c8201c'),cable([hole(16,12),[hole(17,12)[0],gt+2.4,hole(17,12)[2]],[hole(19,12)[0],gt+2.4,hole(19,12)[2]],hole(20,12)],.6,'#e08a1a'))}
  {const[r,,f]=hole(11.5,11),g=group('',block(20.32,1.6,20.32,'#a3231c',0,11.8,0),block(8,1.6,6,K,0,13.4,0),block(3,1.8,1.6,'#b98a4a',5.5,13.4,4));for(const z of[7.62,-7.62]){g.add(block(20.3,8.5,2.4,K,0,4.25,z),block(20.3,2.5,2.4,K,0,9.75,z));for(let i=0;i<8;i++)g.add(rod(.75,.5,GOLD,(i-3.5)*2.54,12.8,z,'y'))}body('U1',at(g,r,gt,f))}
  body('CN',...[2,16].flatMap(c=>{const[r,,f]=hole(c+2.5,3);return[at(block(15.2,2.5,2.5,K,0,1.25,0),r,gt,f),...Array.from({length:6},(_,i)=>at(rod(.32,8.5,GOLD,0,4.25,0,'y'),hole(c+i,3)[0],gt,f))]}));
  {const[r,,f]=hole(17,9);body('C1',at(group('',rod(4,11.5,'#1550a8',0,6,0,'y'),rod(3.5,.3,mat('#c9ccd0',METAL),0,11.9,0,'y'),block(.3,11,3,'#dfe8f5',-4,6,0)),r,gt,f))}
  {const[r,,f]=hole(21,10);body('F1',at(group('',rod(5.7,3,'#e0b020',0,10,0),...[1,-1].map(q=>rod(.4,5.5,TIN(),q*2.54,2.6,0,'y'))),r,gt,f))}
  {const res=(c0,row,bands)=>{const a=hole(c0,row),b=hole(c0+4,row),y=gt+1.6,g=group('',rod(1.15,6.3,'#8fb7d9',0,0,0,'x'),...bands.map((c,i)=>rod(1.22,.6,c,[2.4,1.2,0,-1.2,-2.4][i],0,0,'x')));return[at(g,(a[0]+b[0])/2,y,a[2]),cable([a,[a[0],y,a[2]],[b[0],y,b[2]],b],.3,TIN())]};
    body('R1',...res(20,13,['#c8201c',K,K,'#c8201c','#7a4219']),...res(20,15,['#7a4219',K,K,'#c8201c','#7a4219']))}
  body('C2',...[[16,14],[22,16]].flatMap(([c,r])=>{const a=hole(c,r),b=hole(c+2,r),m=[(a[0]+b[0])/2,gt+3.4,a[2]];return[at(rod(2.4,2.2,'#d9801c',0,0,0),...m),cable([a,[a[0],gt+1.4,a[2]],[m[0]-1.4,gt+2.2,a[2]]],.3,TIN()),cable([b,[b[0],gt+1.4,b[2]],[m[0]+1.4,gt+2.2,b[2]]],.3,TIN())]}));
  // ── 관성 측정 장치 ── 핀 줄(VIN)이 앞쪽, X 화살표가 앞쪽
  {const U=D.imu,y=D.top[0]+U.sp,b=group('',block(U.w,U.t,U.l,'#17324f',0,U.t/2,0),block(4,.9,4,K,0,U.t+.45,0),block(4,2.9,6,'#f4f1e2',10.2,U.t+1.45,0),block(4,2.9,6,'#f4f1e2',-10.2,U.t+1.45,0),...Array.from({length:6},(_,i)=>rod(.9,.3,GOLD,(i-2.5)*2.54,U.t+.1,U.hole[1],'y')),block(1,.2,4,'#fff',4,U.t+.1,3));
    body('IM',at(b,U.r,y,0),...[1,-1].flatMap(p=>[1,-1].flatMap(q=>{const r=U.r+p*U.hole[0],f=q*U.hole[1];return[at(rod(2.2,U.sp,'#f4f1e2',0,0,0,'y',2.2,6),r,D.top[0]+U.sp/2,f),vb(2.5,16,r,P.y[0],f,-1),vn(2.5,r,y+U.t+1,f)]})))}
  // ── 지지봉 ──
  {const S=D.post,o=[];for(const p of[1,-1])for(const q of[1,-1]){const r=p*S.r,f=q*S.f;o.push(vb(3,8,r,P.y[0],f,-1));for(const k of[0,1])o.push(at(rod(3.17,S.h,BRASS(),0,0,0,'y',3.17,6),r,D.top[k]+S.h/2,f),at(rod(1.5,S.stud,BRASS(),0,0,0,'y'),r,D.top[k]+S.h+S.stud/2,f))}body('PB',...o)}
  body('P2',plate3(1));
  // ── 제어 보드 ── USB가 왼쪽, 디지털 핀이 앞쪽. ub의 x는 USB 쪽 모서리, y는 아날로그 핀 쪽 모서리에서 잰 거리
  const U=D.uno,uy=D.top[1]+U.sp,ur=x=>x-U.w/2,uz=y=>y-U.l/2,ub=(w,h,d,m,x,y)=>at(block(w,h,d,m,0,0,0),ur(x),uy+1.6+h/2,uz(y));
  body('UN',at(block(U.w,1.6,U.l,'#12707a',0,0,0),0,uy+.8,0),ub(16,10.8,12,mat('#c3c6c8',METAL),1.8,38),ub(14,11,9,K,5.2,7.6),ub(35.5,4,7,K,45.5,20),ub(25.6,8.5,2.5,K,30.2,50.8),ub(20.5,8.5,2.5,K,54.6,50.8),ub(20.5,8.5,2.5,K,36.8,2.5),ub(15.4,8.5,2.5,K,57.2,2.5),ub(6,3.4,6,'#c8201c',7,49),
    ...U.hole.flatMap(([r,f])=>[at(rod(2.75,U.sp,'#f4f1e2',0,0,0,'y',2.75,6),r,D.top[1]+U.sp/2,f),vb(3,16,r,P.y[1],f,-1),vn(3,r,uy+2.8,f)]));
  // ── 위 판, 스위치, 버튼 ──
  body('P3',plate3(2),...[1,-1].flatMap(p=>[1,-1].map(q=>vn(3,p*D.post.r,D.top[2]+1.2,q*D.post.f))));
  body('SW',at(group('',block(8,10,13.2,'#1f6fd1',0,-5.1,0),block(8,.6,13.4,mat('#c3c6c8',METAL),0,-.35,0),rod(2.9,9,mat('#c3c6c8',METAL),0,4.4,0,'y'),(n=>{n.rotation.x=hp;n.position.y=4.2;return n})(ring3(4.4,3,2,STEEL())),(l=>{l.position.set(0,12,-1.6);l.rotation.x=-.25;return l})(rod(1.2,9,STEEL(),0,0,0,'y',1.5)),...[-4.7,0,4.7].map(z=>block(2,4,.8,GOLD,0,-12,z))),D.sw.r,P.y[2],D.sw.f));
  body('S1',at(group('',rod(3.4,18,K,0,-9.5,0,'y'),rod(5,2,K,0,1,0,'y'),rod(3,4,'#c8201c',0,4,0,'y'),(n=>{n.rotation.x=hp;n.position.y=-P.t-1.2;return n})(ring3(5,3.5,2,STEEL())),...[1.6,-1.6].map(z=>block(1.6,4,.5,GOLD,0,-20,z))),D.btn.r,D.top[2],D.btn.f));
  // ── 전지 ── AA 네 개씩 두 층, 전지의 축은 r 방향
  {const b=D.bat,y0=D.top[2]+b.pad,g=group('',block(50,b.pad,40,'#3a3930',0,-b.pad/2,0),block(b.w,2.4,b.l,K,0,b.h/2,0),block(2.4,b.h,b.l,K,b.w/2-1.2,b.h/2,0),block(2.4,b.h,b.l,K,-b.w/2+1.2,b.h/2,0));
    for(const s of[0,1])for(let i=0;i<4;i++){const y=s?b.h-7.3:7.3,z=(i-1.5)*14.1,q=(i+s)%2?1:-1;g.add(rod(6.95,50,'#eef0f2',0,y,z,'x'),rod(6.97,12,'#1550a8',q*18,y,z,'x'),rod(2.6,1.4,STEEL(),q*25.6,y,z,'x'))}body('BH',at(g,0,y0,0))}
  // ── 배선 ──
  {const w=[],J=['#1550a8','#1d9a55','#8a4fb5','#c9860a','#1f7a86','#b5566b','#5b6b7a'],hd=uy+1.6+8.5,HR=D.wire.r,p1=P.y[1]-3,dig=n=>[ur(n>7?18.8+(13-n)*2.54+2.54:45.7+(7-n)*2.54),hd,uz(50.8)],ana=x=>[ur(x),hd,uz(2.5)];
    // 구동 기판의 구멍에서 가운데 판의 큰 구멍을 지나 Uno의 핀으로
    let k=0;const up=(a,b,m,r=.6)=>{const i=k++,u=i/16*TAU*1.6,d=1.2+i%3*1.9,hr=HR+Math.cos(u)*d,hf=Math.sin(u)*d,front=b[2]>0,s=front?1:-1;w.push(cable([a,...(a[2]<-15&&a[0]<40?[[a[0]+.5,gt+6+i%4,a[2]-1],[a[0]+4,gt+8+i%4,a[2]-2.5],[40,gt+10+i%4,-17.5]]:[[a[0]+1,gt+9+i%4,a[2]]]),[hr-3,p1-7,hf],[hr,P.y[1]+1,hf],[hr-1,D.top[1]+14,hf+s*3],[Math.min(44,b[0]+10),hd+9+i%4*1.2,b[2]*.85],[b[0]+2,hd+8,b[2]],b],r,m))};
    ['10','12','11','6','7','8','9'].forEach((n,i)=>up(hole(9+i,16),dig(+n),J[i]));
    up(hole(20,5),dig(3),'#d9b400');up(hole(21,5),dig(5),'#efece0');up(hole(3,5),dig(2),'#d9b400');up(hole(2,5),dig(4),'#efece0');
    const pw=n=>ana(27.9+n*2.54+2.54),an=n=>ana(50.8+n*2.54);up(hole(22,1),pw(3),'#c8201c',.75);up(hole(19,17),pw(4),K,.75);up(hole(20,8),pw(6),'#e08a1a',.75);up(hole(23,14),an(0),'#5b6b7a');
    // 관성 측정 장치: 전원은 구동 기판, 신호는 Uno
    const im=i=>[D.imu.r+(2.5-i)*2.54,D.top[0]+D.imu.sp+1.6,D.imu.hole[1]];for(const[i,h,m]of[[0,hole(3,1),'#c8201c'],[2,hole(3,8),K]]){const a=im(i);w.push(cable([a,[a[0],gt+7,a[2]+1],[-8+i*2,gt+10+i,a[2]+3],[h[0]-3,gt+6,h[2]],h],.65,m))}
    for(const[i,n,m]of[[3,5,'#1f7a86'],[4,4,'#8a4fb5']]){const a=im(i),j=i-3;w.push(cable([a,[a[0],gt+9+j*2,a[2]],[-10,gt+16+j*2,2],[30,p1-9-j*2,-1],[HR-4,p1-3,-2+j*2],[HR-4,P.y[1]+2,-2+j*2],[HR-6,D.top[1]+14,-8],[an(n)[0]+8,hd+10,uz(2.5)-3],[an(n)[0],hd+8,uz(2.5)-1],an(n)],.6,m))}
    // 시작 버튼, 전지, 스위치
    const bt=[D.btn.r,D.top[2]-21,D.btn.f];w.push(cable([[bt[0],bt[1],bt[2]+1.6],[42,P.y[2]-26,-18],[an(1)[0]+8,hd+9,uz(2.5)-2],[an(1)[0],hd+7,uz(2.5)-1],an(1)],.6,'#7a5230'),cable([[bt[0],bt[1],bt[2]-1.6],[58,P.y[2]-28,-22],[57,D.top[1]+12,0],[40,hd+12,18],[dig(13)[0]+4,hd+9,uz(50.8)],[ur(18.8),hd+7,uz(50.8)],[ur(18.8),hd,uz(50.8)]],.6,K));
    const y0=D.top[2]+D.bat.pad;w.push(cable([[31,y0+22,8],[36,y0+18,8],[44,y0+6,4],[HR-1,D.top[2]+2,1],[HR-1,P.y[2]-8,2],[D.sw.r,P.y[2]-18,D.sw.f-6],[D.sw.r,P.y[2]-14,D.sw.f-4.7]],.95,'#c8201c'),
      cable([[D.sw.r,P.y[2]-14,D.sw.f],[D.sw.r+4,P.y[2]-20,D.sw.f+2],[HR+6,D.top[1]+16,6],[HR+4,P.y[1]+1,3],[HR+3,p1-6,4],[hole(22,8)[0]+1,gt+16,hole(22,8)[2]],hole(22,8)],.95,'#e08a1a'),
      cable([[31,y0+8,-8],[36,y0+7,-7],[45,y0+3,-3],[HR-1,D.top[2]+1,-2],[HR+1,P.y[2]-10,-3],[HR+6,D.top[1]+18,-4],[HR+4,P.y[1]+1,-3],[HR+1,p1-7,-6],[hole(17,17)[0]+2,gt+10,hole(17,17)[2]],hole(17,17)],.95,K));
    // 전지를 묶는 끈
    const s=D.strap,yt=D.top[2]+D.bat.pad+D.bat.h+.7,yb=P.y[2]-.7,q=s.f,strip=(l,y,z,rx)=>{const b=block(s.w-2,1.2,l,mat('#3a3930',{roughness:.95}),0,0,0);b.rotation.x=rx;return at(b,0,y,z)};w.push(strip(2*D.bat.l/2+1,yt,0,0),strip(2*q,yb,0,0));for(const e of[1,-1]){const z1=D.bat.l/2+.4,h=yt-yb,len=Math.hypot(h,q-z1);w.push(strip(len,(yt+yb)/2,e*(q+z1)/2,e*Math.atan2(h,q-z1)))}
    body('WR',...w)}
  // ── 바퀴 ──
  const wheel=q=>{const R=W.r,g=group('',ring3(R,R-3.4,W.w,'#1d1d1b'),ring3(R-3.4,R-6.6,W.w-1,'#3a3930'),ring3(W.hub,2.05,6,'#3a3930',0,0,q*1),...Array.from({length:6},(_,i)=>{const s=new THREE.Group();s.add(block(1.6,R-14,4,'#3a3930',2.4,(R+W.hub-5)/2,0),block(1.6,R-14,4,'#3a3930',-2.4,(R+W.hub-5)/2,0));s.rotation.z=i*TAU/6;return s}),...Array.from({length:36},(_,i)=>{const s=new THREE.Group();s.add(block(1.2,.5,W.w-1.5,'#33322a',0,R-.1,0));s.rotation.z=i*TAU/36;return s}),...[0,1,2].map(i=>{const a=i*TAU/3+.5;return rod(2.6,1.6,STEEL(),6.9*Math.cos(a),6.9*Math.sin(a),4.3)}));const o=group('',g);o.rotation.y=-q*hp;at(o,q*W.x,W.r,0);o.userData.g=g;return o},wr=wheel(1),wl=wheel(-1);parts.WH=group('',wr,wl);
  // ── 바닥 ── 작동할 때만 보인다. 50mm 간격의 눈금으로 이동 거리를 표시한다
  const paper=mesh(new THREE.PlaneGeometry(260,560),mat('#fdfdfb',{roughness:.95}),0,.02,0);paper.rotation.x=-hp;paper.castShadow=false;const extra=group('',paper,...Array.from({length:11},(_,i)=>{const b=block(i===5?250:230,.1,i===5?3:1.4,i===5?'#c8201c':'#b9b5a0',0,.07,(i-5)*50);b.castShadow=false;return b}));extra.visible=false;
  return{parts,extra,params:{},floor:0,pose(q){extra.visible=q>0;let a=0,x=0,th=0;if(q>0){const L=robotRun(),z=L[Math.floor(q/CTRL.DT)%L.length];a=z.a*DEG;x=z.x*1000;th=z.th}
    for(const b of bodies){b.rotation.x=a;b.position.z=x}for(const o of[wr,wl])o.position.z=x;wr.userData.g.rotation.z=-th;wl.userData.g.rotation.z=th}};
}
