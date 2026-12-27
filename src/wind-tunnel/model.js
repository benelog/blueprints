// 소형 풍동의 3D 모형. x가 바람이 흐르는 방향, y가 위, z가 앞이다. 치수는 data.js의 D, 배선은 circuit.js의 LAYOUT에서 읽는다.
// 모서리가 둥근 정사각형의 둘레 [z,y]. h는 반폭, r은 모서리의 반지름. 점의 수가 늘 같으므로 단면끼리 이을 수 있다
const roundSq=(h,r,k=8)=>{const P=[];r=Math.max(r,.3);for(const[a,b,q]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=k;i++){const t=(q+i/k)*Math.PI/2;P.push([a*(h-r)+r*Math.cos(t),b*(h-r)+r*Math.sin(t)])}return P};
// 단면 [x, 둘레]를 차례로 잇고 마지막과 처음을 이어 닫힌 관을 만든다. 안쪽 면을 흐름 방향으로, 바깥쪽 면을 반대 방향으로 준다
function loft(rings,m){const R=rings.map(([x,P])=>P.map(([z,y])=>[x,D.yc+y,z])),n=R[0].length,V=[];for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length];for(let j=0;j<n;j++){const k=(j+1)%n;V.push(...a[j],...a[k],...b[k],...a[j],...b[k],...b[j])}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.computeVertexNormals();return mesh(g,m)}
function tunnelBuild(){
  const parts={},hp=Math.PI/2,ST=()=>mat('#c3c6c8',METAL),AL=mat('#b4bbc1',{metalness:.5,roughness:.4}),PLY=mat('#e3c794',{roughness:.85}),MDF=mat('#c79a62',{roughness:.9}),PLA=mat('#4d97a6',{roughness:.55}),BAL=mat('#e87511'),YEL=mat('#ffd21f'),BLK='#22211a',CLEAR=mat('#bfe3ea',{transparent:true,opacity:.26,roughness:.1,depthWrite:false}),FOAM=mat('#4a4d52',{roughness:1});
  const {test:T,con:C,dif:F,fan:N,cell:L,by:Y,dial:A,bm:B,hb:H,cp:Q,sdp:S}=D,w=D.wall,no=o=>{o.traverse(m=>m.userData.nostl=1);return o},pm=[-1,1];
  // 윤곽 [z,y]를 x 방향으로, [x,z]를 y 방향으로 밀어낸 판. 뒤의 값은 시작 위치와 두께. holes는 [a,b,r], cut은 안쪽을 뚫는 윤곽
  const pathOf=P=>{const p=new THREE.Path();P.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p},ext=(P,t,m,holes,cut)=>{const s=shapeOf(P);s.holes=[...holes.map(q=>circleHole(...q)),...(cut?[pathOf(cut)]:[])];return mesh(new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:20}),m)};
  const zy=(P,x,t,m,holes=[],cut)=>{const o=ext(P.map(([a,b])=>[-a,b]).reverse(),t,m,holes.map(([a,b,r])=>[-a,b,r]),cut&&cut.map(([a,b])=>[-a,b]));o.rotation.y=hp;o.position.x=x;return o};
  const xz=(P,y,t,m,holes=[],cut)=>{const o=ext(P.map(([a,b])=>[a,-b]).reverse(),t,m,holes.map(([a,b,r])=>[a,-b,r]),cut&&cut.map(([a,b])=>[a,-b]));o.rotation.x=-hp;o.position.y=y;return o};
  const xy=(P,z,t,m,holes=[])=>{const o=ext(P,t,m,holes);o.position.z=z;return o},box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],up=P=>P.map(([a,b])=>[a,b+D.yc]);
  // 볼트: 머리가 (x,y,z)에 놓이고 나사는 dir 방향을 향한다
  const bolt=(d,l,dir,x,y,z)=>{const b=bolt3(d,l);b.position.set(x,y,z);if(dir==='+x')b.rotation.y=-hp;if(dir==='-x')b.rotation.y=hp;if(dir==='+z')b.rotation.y=Math.PI;if(dir==='-y')b.rotation.x=-hp;return no(b)};
  const nutX=(d,x,y,z)=>{const n=nut3(d,x+d*.4,y,z);n.rotation.y=hp;return no(n)},nutZ=(d,x,y,z)=>no(nut3(d,x,y,z)),wash=(x,y,z)=>{const o=ring3(4.5,2.2,1,ST());o.rotation.y=hp;o.position.set(x+.5,y,z);return no(o)};
  const cable=(p,r,c)=>no(tube(p.map(a=>V3(...a)),r,mat(c,{roughness:.7})));
  // ── 바닥과 받침 ──
  const bw=D.board.w/2,[bx0,bx1]=D.board.x;
  parts.BD=group('',block(bx1-bx0,D.board.t,D.board.w,MDF,(bx0+bx1)/2,-D.board.t/2,0),...pm.flatMap(a=>pm.map(b=>rod(10,D.feet,mat('#2b2a24',{roughness:1}),(bx0+bx1)/2+a*((bx1-bx0)/2-20),-D.board.t-D.feet/2,b*(bw-20),'y',9))));
  parts.ST=group('',...D.stand.map(s=>zy(D.standPts(s),s.x-D.ply/2,D.ply,PLY,s.holes.map(([a,b,d])=>[a,b,d/2]))));
  parts.LB=group('',...D.stand.flatMap(s=>pm.map(q=>{const f=s.x+s.side*D.ply/2,l=D.lb,z=q*s.lb;return group('',block(l.t,l.l,l.w,ST(),f+s.side*l.t/2,l.l/2,z),block(l.l-l.t,l.t,l.w,ST(),f+s.side*(l.t+(l.l-l.t)/2),l.t/2,z),bolt(3,12,s.side>0?'-x':'+x',f+s.side*l.t,l.at,z),nutX(3,s.side>0?f-D.ply-2.4:f+D.ply,l.at,z),rod(3.4,2,ST(),f+s.side*l.at,l.t+1,z,'y',2.4))})));
  // ── 정류통, 격자, 망, 수축부 ──
  const x0=D.setX-D.set.l,mid=[C.bolt,0,-C.bolt],ring8=mid.flatMap(a=>mid.map(b=>[a,b])).filter(([a,b])=>a||b),flange=(x,h,r,cut,holes)=>zy(up(roundSq(h,r)),x,D.fl,PLA,holes.map(([a,b])=>[a,b+D.yc,2.25]),up(cut));
  parts.SC=group('',loft([[x0,roundSq(C.h0,.3)],[D.setX,roundSq(C.h0,.3)],[D.setX,roundSq(C.h0+w,w)],[x0,roundSq(C.h0+w,w)]],PLA),flange(D.setX-D.fl,C.flange,4,roundSq(C.h0+w/2,1),ring8));
  const grid=(W,step,line,bg,fg)=>label3('',W,W,{draw(x,a,b){if(bg){x.fillStyle=bg;x.fillRect(0,0,a,b)}else x.clearRect(0,0,a,b);x.strokeStyle=fg;x.lineWidth=line*12;for(let i=0;i<=W;i+=step){x.beginPath();x.moveTo(i*12,0);x.lineTo(i*12,b);x.moveTo(0,i*12);x.lineTo(a,i*12);x.stroke()}}}),face=(o,x)=>{o.rotation.y=-hp;o.position.set(x,D.yc,0);o.castShadow=false;return no(o)};
  parts.HC=group('',block(D.set.hc,2*C.h0,2*C.h0,mat('#dfe5e8',{roughness:.8}),x0+D.set.hc/2,D.yc,0),face(grid(2*C.h0,4,.7,'#51606a','#eef3f5'),x0-.1));
  {const m=face(grid(200,2,.35,null,'#33383c'),D.setX+D.set.screen/2);m.material.transparent=true;m.material.side=THREE.DoubleSide;parts.MS=group('',m)}
  const xs=Array.from({length:25},(_,i)=>C.x1+(C.x2-C.x1)*i/24),sk=T.x+T.sock,si=D.h+T.t+T.gap,so=D.sock2,inner=x=>roundSq(D.conH(x),.3),outer=x=>roundSq(D.conH(x)+w,w);
  parts.CN=group('',loft([[C.x0,inner(C.x0)],...xs.map(x=>[x,inner(x)]),[-sk,roundSq(D.h,.3)],[-sk,roundSq(si,.3)],[-T.x,roundSq(si,.3)],[-T.x,roundSq(so,w)],[-sk,roundSq(so,w)],[-sk-4,outer(0)],...[...xs].reverse().map(x=>[x,outer(x)]),[C.x0,outer(C.x0)]],PLA),flange(C.x0,C.flange,4,roundSq(C.h0+w/2,1),ring8),
    ...C.taps.map(x=>{const y=D.yc-D.conH(x)-w,o=ring3(2.3,.75,11,PLA);o.rotation.x=hp;o.position.set(x,y-4.5,0);return o}));
  const m4=(xa,xb,y,z,l)=>[wash(xa-1,y,z),bolt(4,l,'+x',xa-1,y,z),wash(xb,y,z),nutX(4,xb+1,y,z)];
  parts.B1=group('',...ring8.flatMap(([z,y])=>y<0?m4(D.setX-D.fl,C.x0+D.fl+D.ply,D.yc+y,z,20):m4(D.setX-D.fl,C.x0+D.fl,D.yc+y,z,16)));
  // ── 시험부와 확산부 ──
  const in_=D.h,out=D.h+T.t,G=D.sheet,sl=(a,b,hz,y,hole)=>xz(box(a,-hz,b,hz),y,T.t,CLEAR,hole?[[0,0,T.hole/2]]:[]);
  parts.TS=group('',sl(-sk,sk,out,D.floor-T.t,1),...pm.map(q=>block(2*sk,2*in_,T.t,CLEAR,0,D.yc,q*(in_+T.t/2))),...pm.map(q=>sl(q<0?-sk:sk-G.end[0],q<0?-sk+G.end[0]:sk,out,D.yc+in_)));
  parts.LD=group('',sl(-G.lid[0]/2,G.lid[0]/2,out,D.yc+in_));
  const di=x=>{const{h,r}=D.difH(x);return roundSq(h,r)},dO=x=>{const{h,r}=D.difH(x);return roundSq(h+w,r+w)},span=(a,b,n=12)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),q4=b=>pm.flatMap(a=>pm.map(c=>[a*b,c*b]));
  parts.DA=group('',loft([[T.x,roundSq(si,.3)],[F.x0,roundSq(si,.3)],...span(F.x0,F.xm).map(x=>[x,di(x)]),...span(F.xm,F.x0+4).map(x=>[x,dO(x)]),[F.x0,roundSq(so,w)],[T.x,roundSq(so,w)]],PLA),flange(F.xm-D.fl,F.flange,6,(({h,r})=>roundSq(h+w/2,r+w/2))(D.difH(F.xm-D.fl)),q4(F.bolt)));
  parts.DB=group('',loft([...span(F.xm,F.x1).map(x=>[x,di(x)]),...span(F.x1,F.xm).map(x=>[x,dO(x)])],PLA),flange(F.xm,F.flange,6,(({h,r})=>roundSq(h+w/2,r+w/2))(D.difH(F.xm+D.fl)),q4(F.bolt)),flange(F.x1-D.fl,N.w/2,8,(({h,r})=>roundSq(h+w/2,r+w/2))(D.difH(F.x1)),q4(N.p/2)));
  parts.B2=group('',...q4(F.bolt).flatMap(([z,y])=>m4(F.xm-D.fl,F.xm+D.fl,D.yc+y,z,16)));
  // ── 팬과 보호망 ──
  const circle=(r,n=64)=>Array.from({length:n},(_,i)=>[r*Math.cos(i/n*TAU),r*Math.sin(i/n*TAU)]);
  parts.GK=group('',zy(up(roundSq(N.w/2,8)),F.x1,D.gasket,FOAM,q4(N.p/2).map(([a,b])=>[a,b+D.yc,2.5]),up(circle(D.guard.hole))));
  const guard=(x,s)=>{const g=new THREE.Group(),m=ST(),bump=r=>x+(r<62?s*3.2:0);for(const r of D.guard.rings){const o=mesh(new THREE.TorusGeometry(r,1,8,64),m,bump(r),D.yc,0);o.rotation.y=hp;g.add(o)}
    for(const[a,b]of q4(1)){const p=(r,x)=>V3(x,D.yc+b*r/Math.SQRT2,a*r/Math.SQRT2);g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p(12,x+s*3.2),p(40,x+s*3.2),p(59,x+s*3.2),p(67,x),p(85,x)]),24,1,8),m));const o=mesh(new THREE.TorusGeometry(3.4,1,8,20),m,x,D.yc+b*N.p/2,a*N.p/2);o.rotation.y=hp;g.add(o)}return g};
  parts.GD=group('',guard(F.x1+1,-1),guard(D.outX+1,1));
  const rot=new THREE.Group();
  {const m='#26272b',sq=up(roundSq(N.w/2,8)),h=q4(N.p/2).map(([a,b])=>[a,b+D.yc,N.hole/2]),c=up(circle(N.r)),g=group('',zy(sq,D.fanX,4,m,h,c),zy(sq,D.outX-4,4,m,h,c),zy(up(circle(N.r+1.8)),D.fanX+4,N.t-8,m,[],c),...q4(N.p/2).map(([z,y])=>zy(circle(5.5,24).map(([a,b])=>[a+z,b+y+D.yc]),D.fanX+4,N.t-8,m,[[z,y+D.yc,N.hole/2]])));
    for(let i=0;i<4;i++){const s=block(3,N.r-N.hub+4,5,m,0,(N.r+N.hub)/2,0),o=group('',s);o.rotation.x=i*hp+.5;o.position.set(D.outX-1.6,D.yc,0);g.add(o)}g.add(rod(N.hub+1,3,m,D.outX-1.6,D.yc,0,'x'));
    rot.add(rod(N.hub,18,'#1b1c1f',0,0,0,'x'));const bm=mat('#8b9096',{side:THREE.DoubleSide,roughness:.5});
    for(let k=0;k<5;k++){const V=[],I=[],n=8;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const r=N.hub-1+(N.r-3-N.hub)*i/n,a=k/5*TAU+.25*i/n+(j/n-.5)*1.05;V.push((j/n-.5)*(17-3*i/n),r*Math.sin(a),r*Math.cos(a))}for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(V,3));o.setIndex(I);o.computeVertexNormals();rot.add(mesh(o,bm))}
    rot.position.set(D.fanX+12.5,D.yc,0);g.add(rot);parts.FN=g}
  parts.B3=group('',...q4(N.p/2).flatMap(([z,y])=>m4(y<0?F.x1-D.fl-D.ply:F.x1-D.fl,D.outX+D.guard.t,D.yc+y,z,50)));
  // ── 저울 ── 로드셀: 길이는 y, 폭은 x, 두께는 z. 전선은 아래쪽 끝에서 나온다
  const cell=()=>{const e=L.end,m=L.l-2*e,sk='#e8e4d6',end=(y,holes)=>xy(box(-L.w/2,y,L.w/2,y+e),-L.t/2,L.t,AL,holes);return group('',end(0,pm.map(q=>[q*L.pitch/2,L.hole,1.5])),end(L.l-e,pm.map(q=>[q*L.pitch/2,L.l-L.hole,1.6])),...pm.map(q=>block(9,m,1.2,sk,0,L.l/2,q*2.4)),...pm.map(q=>block(9,6,3.6,sk,0,L.l/2+q*(m/2-3),0)))};
  const hy=[Y.d0+L.hole,Y.d1-L.hole],ly=[Y.l0+L.hole,Y.l1-L.hole],hx=q=>q*L.pitch/2,b=D.lk/2,px=D.cx-L.t/2,hxm=pm.map(q=>q*20); // hxm: 증폭기 모듈의 가운데
  parts.BM=group('',xz(box(-B.w/2,-B.d/2,B.w/2,B.d/2),0,B.t,BAL,pm.map(q=>[q*B.screw,0,1.8])),zy(box(-B.post[1]/2,B.t-.5,B.post[1]/2,Y.d0+L.end),px-B.post[0],B.post[0],BAL,pm.map(q=>[hx(q),hy[0],1.6])),...pm.map(q=>no(rod(3.4,2,ST(),q*B.screw,B.t+1,0,'y',2.4))));
  const lead=(from,x,z,s)=>['#c8201c','#22211a','#f4f1e2','#1d9a55'].map((c,i)=>cable([from.map((v,k)=>v+(k===2?i*.9*s:0)),[from[0]+4,from[1]-3,from[2]+4+i*.9],[x-6+i*2.5,9,z-14],[x-3.8+i*2.54,6.8,z-9.5]],.4,c));
  {const c=cell();c.rotation.y=hp;c.position.set(D.cx,Y.d0,0);parts.CD=group('',c,...pm.map(q=>bolt(3,16,'+x',px-B.post[0],hy[0],hx(q))),...lead([D.cx+3.2,Y.d0+3,4],hxm[0],25,-1))}
  parts.LK=group('',zy(box(-b,Y.d1-L.end,b,59),-b,D.lk,BAL,pm.map(q=>[hx(q),hy[1],1.65])),xy(box(-b,58.9,b,Y.l0+L.end),-b,D.lk,BAL,pm.map(q=>[hx(q),ly[0],1.65])),...pm.flatMap(q=>[bolt(3,25,'+x',px,hy[1],hx(q)),nutX(3,b,hy[1],hx(q))]));
  {const c=cell();c.position.set(0,Y.l0,D.cz);parts.CL=group('',c,...pm.map(q=>bolt(3,20,'+z',hx(q),ly[0],-b)),...['#c8201c','#22211a','#f4f1e2','#1d9a55'].map((c,i)=>cable([[2+i*.9,Y.l0+1,D.cz+3.3],[9+i*.9,52,D.cz+6],[13+i,22,15],[hxm[1]-5+i*2.5,9,13],[hxm[1]-3.8+i*2.54,6.8,15.5]],.4,c)))}
  parts.HX=group('',...hxm.map((x,i)=>{const l=label3(i?'HX 1 양력':'HX 2 항력',18,5,{bg:'#1d7a45',fg:'#fff',size:32});l.rotation.x=-hp;l.position.set(x,6.72,31);l.castShadow=false;return group('',block(33,1,20,FOAM,x,B.t+.5,25),block(34,1.6,21,'#1d7a45',x,5.8,25),block(10,1.7,4,BLK,x+4,7.4,24),...[-3.8,-1.27,1.27,3.8].map(d=>rod(.9,.3,BRASS(),x+d,6.7,15.8,'y')),l)}));
  {const[z0,z1]=D.hz,h=H.w/2,r=A.rod/2+.1,[aw,ah,az]=H.arm,sq=box(-h,z0,h,z1),ay=Y.dial-2-ah,k=1.35,a0=Math.asin(k/r),C2=[[h,z0],[h,-k],...Array.from({length:33},(_,i)=>{const t=-a0-(TAU-2*a0)*i/32;return[r*Math.cos(t),r*Math.sin(t)]}),[h,k],[h,z1],[-h,z1],[-h,z0]],hole=[[0,0,r]];
    // 조임 볼트가 지나는 높이에는 강철봉의 구멍에서 옆면까지 이어진 네모난 홈을 둔다
    parts.HB=group('',xy(box(-h,Y.hb,h,Y.rod),z0,H.w,BAL,pm.map(q=>[hx(q),ly[1],1.65])),xz(sq,Y.rod,H.clamp-k-Y.rod,BAL,hole),xz(C2,H.clamp-k,2*k,BAL),xz(sq,H.clamp+k,Y.dial-H.clamp-k,BAL,hole),block(aw,ah,az-4-z1+1,BAL,0,ay+ah/2,(az-4+z1-1)/2),block(1.2,Y.dial+A.t-ay,4,BAL,0,(ay+Y.dial+A.t)/2,az-2),block(aw,ah,4,BAL,0,ay+ah/2,az-2),
      ...pm.flatMap(q=>[bolt(3,30,'-z',hx(q),ly[1],D.cz+L.t/2),nutZ(3,hx(q),ly[1],z0-1.2)]),bolt(3,10,'-x',A.rod/2+10,H.clamp,0))}
  // ── 다이얼과 날개 ── 회전축이 원점이 되게 묶어 함께 회전시킨다. 받음각이 양수이면 앞전과 양력이 뒤쪽(−z)을 향한다
  {const r=A.stem,top=Y.rod+A.rl,s0=D.floor-13,s=A.slot/2,k=1.6,half=(q,a,b)=>{const x0=Math.sqrt(r*r-s*s),P=[];for(let i=0;i<=24;i++){const x=a+(b-a)*i/24;P.push([Math.max(-x0,Math.min(x0,x)),q*Math.sqrt(Math.max(s*s,r*r-x*x))])}P.push([Math.min(x0,b),q*s],[Math.max(-x0,a),q*s]);return q<0?P:P.reverse()};
    const pr=(q,a,b,y,t)=>xz(half(q,a,b),y,t,YEL),l=label3('',2*A.r,2*A.r,{bg:'#ffd21f',draw(x,W){x.translate(W/2,W/2);x.lineCap='butt';for(let d=-40;d<=40;d++){const a=d*Math.PI/180,q=d%10?d%5?22:34:46,R=W/2;x.lineWidth=d%5?3:5;x.beginPath();x.moveTo(R*Math.sin(a),R*Math.cos(a));x.lineTo((R-q)*Math.sin(a),(R-q)*Math.cos(a));x.stroke();if(d%10===0){x.save();x.rotate(-a);x.font='700 48px sans-serif';x.fillText(Math.abs(d),0,R-78);x.restore()}}}});
    l.geometry.dispose();l.geometry=new THREE.CircleGeometry(A.r,64);l.rotation.x=-hp;l.position.y=Y.dial+A.t+.05;l.castShadow=false;no(l);
    parts.DL=group('',xz(circle(A.r,72),Y.dial,A.t,YEL,[[0,0,A.rod/2]]),xz(circle(r,40),Y.dial+A.t-.1,top-Y.dial-A.t+.1,YEL,[[0,0,A.rod/2]]),xz(circle(r,40),top-.1,s0-top+.1,YEL),...pm.flatMap(q=>[pr(q,-r,r,s0-.1,A.bolt-k-s0+.1),pr(q,-r,-k,A.bolt-k,2*k),pr(q,k,r,A.bolt-k,2*k),pr(q,-r,r,A.bolt+k,D.floor-A.bolt-k)]),no(rod(A.rod/2,A.rl,ST(),0,Y.rod+A.rl/2,0,'y')),l);
    const y0=D.floor+D.wing.gap;parts.WG=group('',xy(D.wingPts.map(([x,y])=>[x,y+y0]),-D.wing.t/2,D.wing.t,AL,[[0,A.bolt,1.6]]),bolt(3,16,'-z',0,A.bolt,r),nutZ(3,0,A.bolt,-r-1.2))}
  // ── 차압 센서와 튜브 ──
  const cx=S.x-S.d/2,[pz,pxo,pl]=S.port,pxx=cx-pxo,py=S.y+S.h,tap=C.taps.map(x=>D.yc-D.conH(x)-w-10);
  parts.DP=group('',block(S.d,S.h,S.w,'#e6e4da',cx,S.y+S.h/2,0),...pm.flatMap(q=>[rod(2,pl,'#e6e4da',pxx,py+pl/2,q*pz,'y'),rod(4,1.2,'#e6e4da',pxx,py+3,q*pz,'y'),rod(2.6,4,'#e6e4da',pxx,py+pl-4,q*pz,'y',1.8),bolt(2.5,25,'+x',S.x-S.d,S.y+S.up,q*S.holes)]),...[-3,-1,1,3].map(z=>rod(.35,3,BRASS(),cx+3,S.y-1.5,z,'y')),
    ...['#e0b020','#c8201c','#22211a','#1550a8'].map((c,i)=>cable([[cx+3,S.y-3,i*2-3],[cx+4,70,-8-i],[S.x-6,14,-30-i*2],[S.x,7,D.slot.z+3-i*2],[-40,4,-44+i*1.6],[60,4,-44+i*1.6],[D.stand[2].x+3,6,D.slot.z+3-i*2],[D.stand[2].x+12,6,-26+i*2]],.6,c)));
  const hose=p=>tube(p.map(a=>V3(...a)),3,mat('#e8eef2',{transparent:true,opacity:.75,roughness:.3}));
  parts.TB=group('',hose([[C.taps[0],tap[0]+7,0],[C.taps[0],tap[0]-6,0],[C.taps[0]+16,80,-1],[-215,79,-3],[-165,96,-5],[-128,130,-6.3],[-109,139,-6.3],[pxx,132,-6.3],[pxx,py+4,-pz]]),hose([[C.taps[1],tap[1]+7,0],[C.taps[1],tap[1]-1,0],[pxx,py+20,pz-1],[pxx,py+4,pz]]));
  // ── 제어 보드, 브레드보드, 조작판 ──
  {const U=D.uno,x=U.x+U.w/2,z=U.z+U.l/2,l=label3('UNO',16,7,{bg:'#0f7a80',fg:'#fff',size:60}),t=U.y+1.6;l.rotation.x=-hp;l.position.set(x-4,t+.06,z+4);parts.UN=group('',block(U.w,1.6,U.l,'#0f7a80',x,U.y+.8,z),block(12,11,16,ST(),U.x+16,t+5.5,U.z+U.l-2),block(9,11,14,BLK,U.x+U.w-9,t+5.5,U.z+U.l-6),block(2.5,8.5,45,BLK,U.x+2.5,t+4.25,U.z+25),block(2.5,8.5,38,BLK,U.x+U.w-2.5,t+4.25,U.z+22),block(9,4,34,BLK,U.x+U.w-14,t+2,U.z+22),...pm.flatMap(a=>pm.map(b=>rod(2.8,U.y,'#f4f1e2',x+a*22,U.y/2,z+b*26,'y'))),l)}
  const at=h=>{const p=holeAt(h);return[D.pb.x+p.x,8.55,D.pb.z-p.y]};
  {const g=group('',boardBase(),...LAYOUT.filter(c=>!/^(ext|direct|hdr)$/.test(c.k)).map(c=>comp3d(c,byRef(COMP))));g.rotation.x=-hp;g.position.set(D.pb.x,8.55,D.pb.z);const j=LAYOUT.find(c=>c.k==='hdr').p,q=[1,2,3,4].map(i=>at(j[i]));parts.PB=group('',g,block(10.2,2.5,2.5,BLK,(q[0][0]+q[3][0])/2,9.75,q[0][2]),...q.map(p=>block(.64,11,.64,BRASS(),p[0],12,p[2])))}
  {const x=Q.x,c=x+Q.w/2,zb=Q.z-Q.t,g=q=>[[zb+.1,0],[zb+.1,Q.h-4],[zb-3,Q.h-4],[zb-Q.foot,Q.t],[zb-Q.foot,0]],y=Q.y;
    parts.CP=group('',xy(box(x,0,x+Q.w,Q.h),zb,Q.t,PLA,Q.at.map((d,i)=>[x+d,y,Q.hole[i]/2])),xz(box(x,zb-Q.foot,x+Q.w,zb+.1),0,Q.t,PLA,Q.screw.map(d=>[x+d,zb-Q.foot/2,1.8])),...[x,x+Q.w-2.4].map(v=>zy(g(),v,2.4,PLA)),...Q.screw.map(d=>no(rod(3.2,2,ST(),x+d,Q.t+1,zb-Q.foot/2,'y',2.2))));
    const[jx,sx,rx]=Q.at.map(d=>x+d),nz=(d,x)=>nutZ(d,x,y,Q.z+d*.4),tab=(x,y,z)=>block(.6,3,5,BRASS(),x,y,z);
    parts.JK=group('',rod(3.95,9,ST(),jx,y,zb+4),rod(5.4,8,BLK,jx,y,zb-4),nz(8,jx),rod(2.8,.4,BLK,jx,y,Q.z+5.2-.4),...pm.map(q=>tab(jx+q*2.6,y,zb-10.5)));
    parts.SW=group('',block(13.2,8,10,'#1f6fd1',sx,y,zb-5),rod(2.95,10,ST(),sx,y,zb+5),nz(6,sx),(l=>{l.rotation.x=hp-.3;l.position.set(sx,y+2.4,Q.z+11);return l})(rod(1.2,11,ST(),0,0,0,'y',1.6)),...[-4.7,0].map(d=>tab(sx+d,y,zb-12.5)));
    parts.RV=group('',rod(8.2,8,ST(),rx,y,zb-4),rod(3.4,9,ST(),rx,y,zb+4.5),nz(7,rx),rod(7.5,13,'#1c1b16',rx,y,Q.z+13,'z',7),block(1.2,6,.4,'#fff',rx,y+3.4,Q.z+19.6),...[-5,0,5].map(d=>block(2,7,.6,BRASS(),rx+d,y-10.5,zb-7)));
    // 배선: 조작판, 브레드보드, 제어 보드, 저울 사이
    const hole=(h,k=0)=>{const p=at(h);return[p[0],p[1]+k,p[2]]},wire=(c,h,...p)=>cable([hole(h,-3),hole(h,5),...p],.6,c),U=D.uno,ul=(k)=>[U.x+U.w-2.5,U.y+10,U.z+6+k*2.54],uld=k=>[U.x+U.w-2.5,U.y+16,U.z+6+k*2.54],red='#c8201c',bk='#22211a',ux=(c,h,k)=>wire(c,h,[hole(h)[0]-8,20,hole(h)[2]-1],[U.x+U.w+8,21,U.z+8+k*2.54],uld(k),ul(k)),zf=zb-13;
    const W=[cable([[jx-2.6,y,zf],[jx-1,y+9,zf-3],[sx-6,y+7,zf-4],[sx-4.7,y,zb-15]],.8,red),wire(red,'j2',[hole('j2')[0]+4,19,98],[260,14,92],[sx-8,12,92],[sx,18,zf-5],[sx,y,zb-15]),wire(bk,'B-5',[hole('B-5')[0]+5,18,100],[260,12,93],[jx-6,8,92],[jx+2,14,zf-6],[jx+2.6,y-.5,zf]),
      wire('#e0b020','T+25',[hole('T+25')[0]+6,22,48],[282,24,74],[rx+6,10,88],[rx+5,y-15,zb-8]),wire(bk,'T-27',[hole('T-27')[0]+6,20,46],[286,20,70],[rx-8,9,87],[rx-5,y-15,zb-8]),
      cable([[rx,y-15,zb-7.5],[rx-4,7,84],[300,5,34],[200,4,28],[U.x+U.w+6,14,U.z-6],uld(12),ul(12)],.6,'#8a4fb5'),
      ux(red,'T+2',1),ux(bk,'T-2',2),ux('#1550a8','c5',9),ux('#e0b020','c10',10),ux('#e87511','c13',11),ux('#1d9a55','j17',4),ux(red,'j15',0),ux('#6b3fa0','j22',5),
      ...['#1d9a55','#e87511','#f4f1e2','#c8201c'].flatMap((c,i)=>hxm.map((x,q)=>cable([[x+(q?17:-17)-(q?1.5:-1.5),7,20+i*2.54],[x+(q?22:-21),8,18+i*2],q?[48,4,-18-i*1.4]:[-44,4,-14-i*1.4],...(q?[]:[[-46,3,-34-i*1.4],[-36,2.5,-46+i*1.4],[48,3,-47.5+i*1.4]]),[D.stand[2].x+3,q?10:3,D.slot.z+8-i*3],[D.stand[2].x+16,q?12:6,-10+i*2],q?[U.x+U.w+4,18,U.z-4+i]:[U.x+U.w+5,14,U.z-6+i],[U.x+U.w+9+i,20,U.z+6+i*3]],.45,c))),
      ...['SDA','VDD','GND','SCL'].map((n,i)=>wire(['#1550a8',red,bk,'#e0b020'][i],LAYOUT.find(c=>c.ref==='DP'&&c.p[n]).p[n],[hole('a'+(4+i*2))[0]-10,26,36],[172,14,14],[120,7,-18+i*2],[D.stand[2].x+12,6,-26+i*2]))];
    // 팬 전선: 테두리에서 나와 3번 받침 판의 옆을 지나 핀 헤더까지
    {const j=LAYOUT.find(c=>c.k==='hdr').p,p=[1,2,3,4].map(i=>at(j[i])),m=(p[0][0]+p[3][0])/2;parts.FN.add(block(10.2,13,5.8,BLK,m,17.6,p[0][2]),...[bk,'#c9860a','#1d9a55','#1550a8'].map((c,i)=>cable([[D.fanX+10,D.yc-55,71],[D.fanX+4,120,88+i],[D.fanX-16,60,90+i*1.2],[340,12,76+i*1.2],[280,8,60+i*1.2],[p[i][0]+16,32,p[i][2]+1],[p[i][0],30,p[i][2]],[p[i][0],24,p[i][2]]],.6,c)))}
    parts.WR=group('',...W);
    // 어댑터: 책상 위에 놓인다
    const ty=-D.board.t-D.feet;parts.AD=group('',rod(4.8,16,BLK,jx,y,Q.z+13.4),rod(2.7,6,ST(),jx,y,Q.z+2.4),rod(3.2,12,BLK,jx,y,Q.z+27,'z',2),cable([[jx,y,Q.z+31],[jx,y-2,Q.z+46],[jx+2,y-26,Q.z+58],[jx+6,ty+3,Q.z+66],[jx+22,ty+2.4,Q.z+70],[jx+40,ty+8,Q.z+66],[jx+52,ty+14,Q.z+64]],1.8,BLK),block(80,30,46,'#2b2c30',jx+91,ty+15,Q.z+62),(l=>{l.rotation.x=-hp;l.position.set(jx+91,ty+30.1,Q.z+62);return l})(label3('12V 2A',60,18,{bg:'#e8e5d5',size:110})))}
  // ── 공기의 흐름 ── 작동할 때만 보인다. 속도는 단면적에 반비례하고 실제보다 약 40배 느리다
  const xA=-460,xB=520,half=x=>x<x0?C.h0*(1+((x0-x)/110)**2*.55):x<C.x0?C.h0:x<F.x0?D.conH(x):x<F.x1?D.difH(x).h*.94:F.r*.94*(1+(x-F.x1)/900),tt=[[0,xA]];for(let x=xA,t=0;x<xB;x+=2){t+=2*(half(x)/D.h)**2/165;tt.push([t,x+2])}
  const Tm=tt[tt.length-1][0],xAt=t=>{let a=0,b=tt.length-1;while(b-a>1){const m=a+b>>1;tt[m][0]>t?b=m:a=m}const[p,u]=tt[a],[q,v]=tt[b];return u+(v-u)*(t-p)/(q-p)},rnd=i=>{const v=Math.sin(i*127.1+7)*43758.5453;return v-Math.floor(v)},ball=new THREE.SphereGeometry(2,8,6),air=mat('#1b6fc2'),extra=new THREE.Group();
  const dots=Array.from({length:420},(_,i)=>{const o=mesh(ball,air);o.castShadow=o.receiveShadow=false;o.userData={y:rnd(i)*1.7-.85,z:rnd(i+.37)*1.7-.85,t:(i*.61803)%1};extra.add(o);return o});extra.visible=false;
  return{parts,extra,params:{},floor:-D.board.t-D.feet,pose(q){rot.rotation.x=q*6;const a=q?(6-6*Math.cos(q*.7))*Math.PI/180:0;parts.DL.rotation.y=parts.WG.rotation.y=-a;extra.visible=q>0;if(!q)return;
    for(const o of dots){const{y,z,t}=o.userData,x=xAt((t+q/Tm)%1*Tm),h=half(x),k=x>F.x0?Math.min(1,(x-F.x0)/150):0,n=Math.max(1,Math.hypot(y,z)/.9);o.visible=x<x0-3||Math.abs(x)<T.x||x>D.outX+8;let zz=z*h/(1+k*(n-1));if(Math.abs(x)<D.h&&y*h<30)zz+=a*26*Math.max(0,Math.min(1,(x+9)/36))*Math.exp(-Math.abs(zz)/22);o.position.set(x,D.yc+y*h/(1+k*(n-1)),zz)}}};
}
// 회로 부품 하나의 모형. 부품 목록의 그림에 쓴다. 브레드보드의 좌표를 가운데로 옮기고 위쪽이 y가 되게 세운다
function compModel(ref){
  const c=LAYOUT.find(c=>c.ref===ref&&c.k!=='ext'),o=c.k==='hdr'?group('',block(10.2,2.5,2.5,'#22211a',0,0,1.25),...[-3.81,-1.27,1.27,3.81].map(x=>block(.64,.64,11,mat('#d9b64a',METAL),x,0,3.5))):comp3d(c,byRef(COMP)),w=group('',o);
  o.position.sub(new THREE.Box3().expandByObject(w).getCenter(V3()));w.rotation.x=-Math.PI/2;return group('',w);
}
