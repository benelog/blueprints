// 온도 조절기의 3D 모형. x가 오른쪽, y가 위, z가 앞이다. 치수는 data.js의 D, 배선은 circuit.js의 LAYOUT에서 읽는다.
function thermoBuild(){
  const parts={},hp=Math.PI/2,pm=[-1,1],ST=()=>mat('#c3c6c8',METAL),AL=mat('#c5cace',{metalness:.45,roughness:.4}),PLY=mat('#e3c794',{roughness:.85}),WOOD=mat('#cfa468',{roughness:.9}),FOAM=mat('#4a4d52',{roughness:1}),BLK='#22211a',PCB='#0f7a80';
  // 작동할 때 안이 보이도록 투명하게 바꾸는 단열판의 재료. 다른 부품과 함께 쓰지 않는다
  const xps=()=>new THREE.MeshStandardMaterial({color:'#eaa9b8',roughness:.95}),see=[xps(),xps(),xps()],XPS=xps();
  const {in:I,xps:X,bf:B,hp:H,hr:R,fan:N,ts:S,tf:Q,th:T,tp:P,uno:U,jack:J}=D,w2=I.w/2,d2=I.d/2,fl=D.floor;
  const rectP=(a,b,c,d)=>{const p=new THREE.Path();[[a,b],[c,b],[c,d],[a,d]].forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p},box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  const ext=(o,t,m,holes,cuts=[])=>{const s=shapeOf(o);s.holes=[...holes.map(q=>circleHole(...q)),...cuts.map(q=>rectP(...q))];return mesh(new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:24}),m)};
  // 윤곽을 z, y, x 방향으로 밀어낸 판. 시작 위치와 두께, 구멍 [가로, 세로, 반지름], 네모난 구멍
  const xy=(o,z,t,m,holes=[],cuts)=>{const g=ext(o,t,m,holes,cuts);g.position.z=z;return g};
  const xz=(o,y,t,m,holes=[],cuts=[])=>{const g=ext(o.map(([a,b])=>[a,-b]).reverse(),t,m,holes.map(([a,b,r])=>[a,-b,r]),cuts.map(([a,b,c,d])=>[a,-d,c,-b]));g.rotation.x=-hp;g.position.y=y;return g};
  const zy=(o,x,t,m,holes=[])=>{const g=ext(o.map(([a,b])=>[-a,b]).reverse(),t,m,holes.map(([a,b,r])=>[-a,b,r]));g.rotation.y=hp;g.position.x=x;return g};
  // 볼트: 머리의 아랫면이 (x,y,z)에 놓이고 나사는 dir 방향을 향한다
  const bolt=(d,l,dir,x,y,z)=>{const b=bolt3(d,l);b.position.set(x,y,z);if(dir==='-y')b.rotation.x=-hp;if(dir==='+y')b.rotation.x=hp;return b},nutZ=(d,x,y,z)=>nut3(d,x,y,z-d*.4),nutY=(d,x,y,z)=>{const n=nut3(d,x,y+d*.4,z);n.rotation.x=hp;return n};
  const cable=(p,r,c)=>tube(p.map(a=>V3(...a)),r,mat(c,{roughness:.7}));
  // ── 바닥판과 단열 상자 ──
  const[bx0,bx1]=D.base.x,[bz0,bz1]=D.base.z,sp=pm.flatMap((a,i)=>pm.map((b,j)=>[P.x[i]-a*P.in,P.z[j]-b*P.in]));
  parts.BD=group('',xz(box(bx0,bz0,bx1,bz1),fl-D.base.t,D.base.t,PLY,sp.map(([x,z])=>[x,z,1.7])),...[bx0+40,bx1-40].flatMap(x=>[bz0+14,bz1-14].map(z=>rod(9,D.feet,'#2b2a24',x,fl-D.base.t-D.feet/2,z,'y',10))));
  parts.X1=group('',block(2*D.X,X.t,2*D.Z,XPS,0,-X.t/2,0));
  parts.X2=group('',block(X.t,D.wallH,2*D.Z,XPS,-w2-X.t/2,D.wallH/2,0),zy(box(-D.Z,0,D.Z,D.wallH),w2,X.t,see[2],[[D.wire.z,D.wire.y,D.wire.d/2]]));
  parts.X3=group('',block(I.w,D.wallH,X.t,XPS,0,D.wallH/2,-d2-X.t/2));
  parts.X4=group('',block(I.w,D.wallH,X.t,see[0],0,D.wallH/2,d2+X.t/2));
  parts.FT=group('',block(I.w-1,I.h-2,.2,mat('#d9dcde',{metalness:.7,roughness:.3}),0,I.h/2,-d2+.1));
  const rs=D.rail.s,rg=D.rail.gap;parts.RL=group('',...pm.flatMap(a=>[B.z+rg+rs/2,D.bz-rg-rs/2].map(z=>block(rs,D.rail.h,rs,WOOD,a*(w2-rs/2),D.rail.h/2,z))));
  // ── 히터 모듈 ── 방열판의 부품은 뒷면에 달린다
  const c4=(u,v,y=0)=>pm.flatMap(a=>pm.map(b=>[a*u,y+b*v])),hs=c4(H.at[0],H.h/2-H.at[1],D.py),fs=c4(N.p/2,N.p/2,N.y),zb=D.pz-H.t,rh=c4(R.p[0]/2,R.p[1]/2,D.py),tsh=pm.map(q=>[S.x,D.py+q*S.p/2]);
  parts.BF=group('',xy(box(-B.w/2,0,B.w/2,B.h),D.bz,B.t,PLY,[[0,N.y,N.hole/2],...fs.map(([x,y])=>[x,y,N.screw/2]),...hs.map(([x,y])=>[x,y,1.7]),[T.x,T.y,T.hole/2]]));
  const hot=new THREE.MeshStandardMaterial({color:'#c5cace',metalness:.45,roughness:.4,emissive:'#ff3a10',emissiveIntensity:0});
  parts.HP=group('',xy(box(-H.w/2,H.y,H.w/2,H.y+H.h),zb,H.t,hot,[...[...hs,...rh,...tsh].map(([x,y])=>[x,y,1.6]),[Q.clip,D.py,1.6]]),...hs.flatMap(([x,y])=>[ring3(3,1.6,H.gap,ST(),x,y,D.pz+H.gap/2),bolt(3,25,'-z',x,y,B.z),nutZ(3,x,y,zb)]));
  const gold=mat('#c99a2e',{metalness:.5,roughness:.4});
  parts.HR=group('',xy(box(-R.l/2,D.py-R.w/2,R.l/2,D.py+R.w/2),zb-2.4,2.4,gold,rh.map(([x,y])=>[x,y,1.6])),block(R.l,15,R.h-2.4,gold,0,D.py,zb-2.4-(R.h-2.4)/2),...[-2,0,2].map(k=>block(R.l,.8,1,gold,0,D.py+k*2.4,zb-R.h-.5)),...pm.flatMap(q=>[rod(3,4,'#e8e4d6',q*(R.l/2+2),D.py,zb-8,'x'),block(6,3,.6,ST(),q*(R.all/2-3),D.py,zb-8)]),...rh.flatMap(([x,y])=>[bolt(3,12,'-z',x,y,D.pz),nutZ(3,x,y,zb-2.4)]));
  parts.TS=group('',xy([[S.x-4,D.py-15.5],[S.x+4,D.py-15.5],[S.x+4,D.py+15.5],[S.x-4,D.py+15.5]],zb-.8,.8,ST(),tsh.map(([x,y])=>[x,y,1.6])),rod(S.d/2,4,ST(),S.x,D.py,zb-2.8),rod(S.d/2-1,8,BLK,S.x,D.py,zb-8.8),...pm.map(q=>block(6.3,.8,6.2,BRASS(),S.x,D.py+q*3.5,zb-S.h+3.1)),...tsh.flatMap(([x,y])=>[bolt(3,10,'-z',x,y,D.pz),nutZ(3,x,y,zb-.8)]));
  const tz=zb-3.4;parts.TF=group('',rod(2.7,22,mat('#efe9d8',{roughness:1}),Q.x,D.py,tz,'y'),...pm.map(q=>rod(.5,8,ST(),Q.x,D.py+q*15,tz,'y')),...pm.map(q=>rod(1.4,7,'#c8201c',Q.x,D.py+q*22,tz,'y')),(o=>{o.rotation.x=hp;o.position.set(Q.x,D.py,tz);return o})(ring3(3.4,2.75,6,BLK)),block(Q.clip+4-Q.x-3,6,.8,BLK,(Q.clip+4+Q.x+3)/2,D.py,zb-.4),bolt(3,10,'-z',Q.clip,D.py,D.pz),nutZ(3,Q.clip,D.py,zb-.8));
  // ── 팬, 보호망, 센서 ──
  const rot=new THREE.Group(),fz=D.bz-N.t,fd='#26272b',sq=(a,y)=>box(-a,y-a,a,y+a),circ=(r,x,y,n=48)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*TAU),y+r*Math.sin(i/n*TAU)]);
  {const holes=[[0,N.y,28],...fs.map(([x,y])=>[x,y,2.2])],g=group('',xy(sq(30,N.y),fz,3,fd,holes),xy(sq(30,N.y),D.bz-3,3,fd,holes),xy(circ(29.6,0,N.y),fz+3,N.t-6,fd,[[0,N.y,28]]),...[0,1,2,3].map(i=>{const b=block(2.4,17,2.5,fd,0,19.5,0),o=group('',b);o.rotation.z=i*hp+.4;o.position.set(0,N.y,fz+1.3);return o}),rod(12.5,2.5,fd,0,N.y,fz+1.3));
    rot.add(rod(12,9.6,'#1b1c1f',0,0,0));const bm=mat('#8b9096',{side:THREE.DoubleSide,roughness:.5});
    for(let k=0;k<7;k++){const V=[],G=[],n=6;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const r=11+(27-11)*i/n,a=k/7*TAU+.2*i/n+(j/n-.5)*.72;V.push(r*Math.cos(a),r*Math.sin(a),(j/n-.5)*9)}for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;G.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(V,3));o.setIndex(G);o.computeVertexNormals();rot.add(mesh(o,bm))}
    rot.position.set(0,N.y,fz+8.5);g.add(rot,...fs.flatMap(([x,y])=>[bolt(4,30,'-z',x,y,B.z+D.guard),nutZ(4,x,y,fz)]));parts.FN=g}
  {const g=new THREE.Group(),m=ST(),z=B.z+1;for(const r of[7,14,21,28])g.add(mesh(new THREE.TorusGeometry(r,.8,8,48),m,0,N.y,z+(r<25?1:0)));
    for(const[a,b]of c4(1,1)){const p=(r,k)=>V3(a*r/Math.SQRT2,N.y+b*r/Math.SQRT2,k);g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p(5,z+1),p(20,z+1),p(28,z),p(31,z)]),16,.8,8),m),mesh(new THREE.TorusGeometry(3,.8,8,20),m,a*N.p/2,N.y+b*N.p/2,z))}parts.GD=g}
  {const z=B.z+T.out,g=mesh(new THREE.SphereGeometry(1.9,18,14),'#9aa0a4',T.x,T.y,z);g.scale.z=1.25;const gr=ring3(4.2,.9,1.4,BLK);gr.position.set(T.x,T.y,B.z+.7);const g2=ring3(2.95,.9,B.t,BLK);g2.position.set(T.x,T.y,B.z-B.t/2);
    parts.TH=group('',g,mesh(new THREE.SphereGeometry(.7,10,8),'#1550a8',T.x,T.y+1.6,z),...pm.map(q=>rod(.35,T.out+B.t+2,ST(),T.x+q*.5,T.y,B.z+T.out-2-(T.out+B.t+2)/2+.6)),...pm.map(q=>rod(.45,6,'#17160f',T.x+q*.5,T.y,B.z+T.out-5)),gr,g2)}
  // ── 제어부 ──
  parts.SP=group('',...sp.flatMap(([x,z])=>[mesh(new THREE.CylinderGeometry(3,3,P.up,6),BRASS(),x,fl+P.up/2,z),bolt(3,16,'+y',x,fl-D.base.t,z),bolt(3,8,'-y',x,D.tpy+P.t,z)]));
  const cx=U.x+U.w/2,cz=U.z+U.l/2,by=fl+U.y,ut=by+1.6;
  {const l=label3('UNO',16,7,{bg:PCB,fg:'#fff',size:60}),h=U.l/2,v=U.w/2;l.rotation.x=-hp;l.rotation.z=Math.PI;l.position.set(4,ut+.06,-4);const g=group('',block(U.w,1.6,U.l,PCB,0,by+.8,0),block(12,11,16,ST(),-v+16,ut+5.5,h-2),block(9,11,14,BLK,v-9,ut+5.5,h-6),block(2.5,8.5,46,BLK,-v+2.5,ut+4.25,-h+27),block(2.5,8.5,38,BLK,v-2.5,ut+4.25,-h+23),block(9,4,34,BLK,v-14,ut+2,-h+24),l,...pm.flatMap(a=>pm.map(b=>rod(2.8,U.y,'#f4f1e2',a*22,fl+U.y/2,b*26,'y'))));g.rotation.y=Math.PI;g.position.set(cx,0,cz);parts.UN=group('',g)}
  const top=fl+8.55,at=h=>{const p=holeAt(h);return[D.pb.x+p.x,top,D.pb.z-p.y]};
  {const g=group('',boardBase(),...LAYOUT.filter(c=>!/^(ext|direct)$/.test(c.k)).map(c=>comp3d(c,byRef(COMP))));g.rotation.x=-hp;g.position.set(D.pb.x,top,D.pb.z);parts.PB=group('',g)}
  const jy=fl+J.h/2,jf=J.z-J.l/2,jb=J.z+J.l/2;parts.JK=group('',block(J.w,J.h,J.l-12,BLK,J.x,jy,J.z-6),block(J.w,J.h-3,12,'#2f8f4e',J.x,jy-1.5,jb-6),...pm.map(q=>rod(1.9,1,ST(),J.x+q*3.5,fl+J.h-2.9,jb-6,'y')),rod(2.9,.3,'#0c0b08',J.x,jy,jf),rod(.95,.5,ST(),J.x,jy,jf-.05));
  const dw=D.disp.win,dp=D.disp.pcb,tb=D.tpy,tt=tb+P.t;
  parts.TP=group('',xz(box(P.x[0],P.z[0],P.x[1],P.z[1]),tb,P.t,PLY,[...sp.map(([x,z])=>[x,z,P.hole/2]),[D.dial.x,D.dial.z,D.dial.hole/2],[D.led.x,D.led.z,D.led.hole/2],[D.sw.x,D.sw.z,D.sw.hole/2]],[[D.disp.x-dw[0]/2,D.disp.z-dw[1]/2,D.disp.x+dw[0]/2,D.disp.z+dw[1]/2]]));
  {const{x,z}=D.sw;parts.SW=group('',block(8,10,13.2,'#1f6fd1',x,tb-5,z),rod(2.95,9,ST(),x,tb+4.5,z,'y'),nutY(6,x,tt,z),(o=>{o.rotation.x=.3;o.position.set(x,tt+10,z+2.6);return o})(rod(1.2,11,ST(),0,0,0,'y',1.7)),...[-4.7,0,4.7].map(d=>block(3,5,.8,BRASS(),x,tb-12.5,z+d)))}
  {const{x,z,r}=D.dial,l=label3('',2*r+14,2*r+14,{bg:'#ffd21f',draw(c,W){const k=W/(2*r+14);c.translate(W/2,W/2);c.lineCap='butt';dialMarks((t,a,big)=>{const s=Math.sin(a),o=-Math.cos(a);c.lineWidth=big?6:3;c.beginPath();c.moveTo(s*(r-12)*k,o*(r-12)*k);c.lineTo(s*(r-(big?5:8))*k,o*(r-(big?5:8))*k);c.stroke();if(big){c.font='700 52px sans-serif';c.fillText(t,s*r*k,o*r*k)}})}});
    l.geometry.dispose();l.geometry=new THREE.CircleGeometry(r+6,64);l.rotation.x=-hp;l.position.set(x,tt+.08,z);l.castShadow=false;
    parts.RV=group('',rod(8.2,9,ST(),x,tb-4.5,z,'y'),rod(3.4,9,ST(),x,tb+4.5,z,'y'),l,nutY(7,x,tt+.15,z),rod(3,8,ST(),x,tt+9,z,'y'),rod(8,13,'#1c1b16',x,tt+13.5,z,'y',9),block(1.4,.4,7,'#fff',x,tt+20.1,z-4),...[-5,0,5].map(d=>block(2,.8,7,BRASS(),x+d,tb-7,z+11)))}
  {const{x,z}=D.disp,lit=mat('#ff4a30',{emissive:'#ff2a10',emissiveIntensity:.9}),dim=mat('#3a1512'),g=group('',block(dp[0],1.6,dp[1],'#1b3f86',x,tb-7.8,z),block(30,8.6,14,'#17160f',x,tt-1.3-4.3,z),block(9,2.5,2.5,BLK,x,tb-9.9,z-9.5));
    // 28.3C를 표시한다. 세그먼트의 순서는 위, 오른쪽 위, 오른쪽 아래, 아래, 왼쪽 아래, 왼쪽 위, 가운데
    [0x5B,0xFF,0x4F,0x39].forEach((v,i)=>{const X0=x-10.8+i*7.2,y=tt-1.25,s=[[0,-4,3.4,.8],[1.9,-2,.8,3.2],[1.9,2,.8,3.2],[0,4,3.4,.8],[-1.9,2,.8,3.2],[-1.9,-2,.8,3.2],[0,0,3.4,.8]];s.forEach(([a,b,c,d],k)=>g.add(block(c,.2,d,v>>k&1?lit:dim,X0+a,y,z+b)));g.add(block(.8,.2,.8,v&128?lit:dim,X0+3.3,y,z+4))});parts.DS=g}
  const glow=new THREE.MeshStandardMaterial({color:'#ff3a28',emissive:'#ff1a08',emissiveIntensity:.15,transparent:true,opacity:.92,roughness:.25}),lx=D.led.x,lz=D.led.z;
  parts.L1=group('',rod(2.9,1,glow,lx,tb-.6,lz,'y'),rod(2.45,5.4,glow,lx,tb+2.6,lz,'y'),mesh(new THREE.SphereGeometry(2.45,20,12),glow,lx,tb+5.3,lz),...pm.map(q=>rod(.3,9,ST(),lx+q*1.27,tb-5.5,lz,'y')));
  // ── 배선 ──
  const hole=(h,k=0)=>{const p=at(h);return[p[0],p[1]+k,p[2]]},dig=k=>[U.x+U.w-2.5,ut+9,U.z+U.l-6-k*2.54],ana=k=>[U.x+2.5,ut+9,U.z+U.l-6-k*2.54],red='#c8201c',bk='#22211a',wy=D.wire.y,wz=D.wire.z,ho=[[0,0],[4.2,0],[-4.2,0],[2.1,3.8],[-2.1,3.8],[2.1,-3.8],[-2.1,-3.8]];
  const L=(c,h,...p)=>cable([hole(h,-3),hole(h,6),...p],.6,c);
  // 상자 안으로 가는 선: 브레드보드의 구멍 → 옆판의 구멍의 i번째 자리 → 안쪽의 점
  const into=(i,r,c,h,...p)=>{const[a,b]=ho[i],q=hole(h),dy=i*1.6;return cable([[q[0],q[1]-3,q[2]],[q[0],q[1]+7,q[2]],[Math.min(q[0]-14,196-i*4),q[1]+12+dy,q[2]-14],[178-i*2,q[1]+10+dy,-30-i*3],[166,wy+b,wz+a+6],[158,wy+b,wz+a],[w2-6,wy+b,wz+a],...p],r,c)};
  const W=[into(0,.95,red,'B+16',[104,30,-112],[84,84,-112],[S.x+8,112,-113],[S.x,D.py-3.5,zb-S.h-1]),
    into(1,.95,red,'j23',[96,20,-120],[60,74,-121],[48,112,-115],[R.all/2-2,D.py,zb-9]),
    into(2,.95,bk,'j19',[90,24,-114],[0,78,-118],[-44,90,-114],[-R.all/2-2,D.py-6,zb-10],[-R.all/2+2,D.py,zb-9]),
    into(3,.55,red,'B+28',[80,16,-104],[44,14,-103],[29,16,-92]),into(4,.55,bk,'T-27',[80,20,-100],[44,18,-99],[29,19,-89]),
    into(5,.5,'#6b3fa0','b6',[90,12,-98],[60,30,-92],[T.x+3,T.y,-88],[T.x+.5,T.y,D.bz-1]),into(6,.5,'#8d8f90','T-11',[90,9,-94],[58,34,-88],[T.x+2,T.y-3,-86],[T.x-.5,T.y,D.bz-1]),
    // 바이메탈에서 온도 퓨즈로, 온도 퓨즈에서 히터로
    cable([[S.x,D.py+3.5,zb-S.h-1],[S.x-6,D.py+20,-117],[20,D.py+30,-118],[-40,D.py+34,-112],[Q.x,D.py+32,tz-1],[Q.x,D.py+24,tz]],.95,red),
    cable([[Q.x,D.py-24,tz],[Q.x+2,D.py-31,tz-2],[-40,D.py-36,-112],[20,D.py-32,-117],[R.all/2+3,D.py-10,zb-13],[R.all/2-2,D.py,zb-10]],.95,red),
    // 조작판과 보드
    cable([[J.x-3.5,fl+7,jb],[J.x-4,fl+14,jb+12],[D.sw.x+14,2,-50],[D.sw.x,tb-17,D.sw.z-4.7],[D.sw.x,tb-13,D.sw.z-4.7]],.95,red),
    cable([[J.x+3.5,fl+7,jb],[J.x+5,fl+11,jb+20],[292,-14,-10],[286,-14,70],[214,-13,66],[hole('B-4')[0]+3,-13,58],hole('B-4',6),hole('B-4',-3)],.95,bk),
    cable([[D.sw.x,tb-13,D.sw.z],[D.sw.x-4,-2,-8],[196,-6,20],[hole('j2')[0]-2,-12,40],hole('j2',6),hole('j2',-3)],.95,red),
    L(red,'j10',[196,-12,60],[186,-12,-20],[196,-6,ana(7)[2]],ana(7)),L(red,'T+2',[hole('T+2')[0]-4,-10,-20],[200,-3,ana(10)[2]],ana(10)),L(bk,'T-3',[hole('T-3')[0]-2,-9,-16],[203,-5,ana(8)[2]],ana(8)),L('#1d9a55','d6',[hole('d6')[0]-3,-8,-10],[208,-4,-55],ana(5)),L('#e0b020','j14',[270,-10,48],[280,-8,-20],[266,-3,dig(9.5)[2]],dig(9.5)),
    cable([[D.dial.x,tb-7,D.dial.z+15],[D.dial.x-8,0,D.dial.z+16],[190,-4,90],[188,-6,-20],[202,-3,ana(4)[2]],ana(4)],.6,'#8a4fb5'),
    L(red,'T+14',[hole('T+14')[0]+3,-8,-2],[272,-2,30],[262,2,104],[D.dial.x+5,2,D.dial.z+17],[D.dial.x+5,tb-7,D.dial.z+15]),L(bk,'T-16',[hole('T-16')[0]+3,-9,-1],[276,-4,34],[252,-2,108],[D.dial.x-5,0,D.dial.z+18],[D.dial.x-5,tb-7,D.dial.z+15]),
    ...[[red,'T+19',1.5],[bk,'T-22',.5]].map(([c,h,k])=>L(c,h,[hole(h)[0]-3,-6,14],[D.disp.x+k*2.54,2,D.disp.z-12],[D.disp.x+k*2.54,tb-12,D.disp.z-9.5])),
    ...[['#1550a8',2,-.5],['#e87511',3,-1.5]].map(([c,p,k])=>cable([dig(p),[dig(p)[0]+3,-1,dig(p)[2]+4],[250-p*4,1,-20],[D.disp.x+k*2.54,0,D.disp.z-16],[D.disp.x+k*2.54,tb-12,D.disp.z-9.5]],.6,c)),
    L(red,'j27',[hole('j27')[0]+8,-4,42],[lx+1.27,2,lz+3],[lx+1.27,tb-9,lz]),L(bk,'h19',[hole('h19')[0]+16,-6,47],[lx-1.27,0,lz+5],[lx-1.27,tb-9,lz])];
  parts.WR=group('',...W);
  // ── 문풍지, 그릇, 뚜껑, 어댑터 ──
  const ga=D.X-7.5,gz=D.Z-7.5;parts.GK=group('',xz(box(-ga,-gz,ga,gz),D.wallH,D.gasket,FOAM,[],[[-ga+15,-gz+15,ga-15,gz-15]]));
  {const b=D.bowl,k=1,pr=[[0,0],[b.r2,0],[b.r-3,b.h],[b.r,b.h],[b.r,b.h-1],[b.r-2,b.h-1.4],[b.r2+1,k],[0,k]].map(([x,y])=>new THREE.Vector2(Math.max(x,.01),y)),o=mesh(new THREE.LatheGeometry(pr,64),mat('#cfd3d6',{metalness:.6,roughness:.3,side:THREE.DoubleSide}),0,0,b.z),dough=mesh(new THREE.SphereGeometry(1,40,20,0,TAU,0,hp),mat('#f3e3c0',{roughness:.95}),0,36,b.z);dough.scale.set(66,34,66);
    const under=mesh(new THREE.CylinderGeometry(67,56.5,34,48),mat('#f3e3c0',{roughness:.95}),0,19,b.z),film=mesh(new THREE.CylinderGeometry(b.r-.5,b.r-.5,.3,64),mat('#dfe9ee',{transparent:true,opacity:.28,roughness:.1,depthWrite:false}),0,b.h+.2,b.z);film.castShadow=false;parts.BW=group('',o,under,dough,film)}
  parts.LD=group('',block(2*D.X,X.t,2*D.Z,see[1],0,I.h+X.t*1.5,0),block(D.plug.w,X.t,D.plug.d,see[1],0,I.h+X.t/2,0),block(100,20,20,WOOD,0,D.top+10,0));
  {const y=fl-D.base.t-D.feet;parts.AD=group('',rod(4.8,16,BLK,J.x,jy,jf-8.4),rod(2.7,9,ST(),J.x,jy,jf+4.2),cable([[J.x,jy,jf-16],[J.x,jy-2,jf-32],[J.x-3,y+4,jf-46],[J.x-20,y+2.4,jf-54],[J.x-48,y+8,jf-60],[J.x-60,y+14,jf-66]],1.8,BLK),block(80,30,46,'#2b2c30',J.x-98,y+15,jf-74),(l=>{l.rotation.x=-hp;l.position.set(J.x-98,y+30.1,jf-74);return l})(label3('12V 3A',60,18,{bg:'#e8e5d5',size:110})))}
  // ── 공기의 흐름 ── 작동할 때만 보인다. 팬 → 방열판의 앞뒤 → 칸막이 위 → 그릇 위 → 앞쪽과 옆쪽 → 팬
  const way=[[-72,N.y,24],[-97,N.y,24],[-113,62,40],[-112,120,85],[-104,170,95],[-92,187,98],[-60,188,100],[20,170,100],[95,140,102],[118,90,104],[112,40,106],[60,16,108],[0,20,108],[-50,34,70],[-72,N.y,24]],leg=[0];way.slice(1).forEach((p,i)=>leg.push(leg[i]+Math.hypot(p[0]-way[i][0],p[1]-way[i][1],p[2]-way[i][2])));
  const extra=new THREE.Group(),ball=new THREE.SphereGeometry(2,8,6),warm=mat('#e0401c'),cool=mat('#e8a020'),rnd=i=>{const v=Math.sin(i*127.1+7)*43758.5453;return v-Math.floor(v)};
  const dots=Array.from({length:240},(_,i)=>{const o=mesh(ball,cool);o.castShadow=o.receiveShadow=false;o.userData={x:rnd(i)*2-1,t:(i*.61803)%1,k:rnd(i+.4)*8-4};extra.add(o);return o});extra.visible=false;
  return{parts,extra,params:{},floor:fl-D.base.t-D.feet,pose(q){const on=q>0;rot.rotation.z=-q*7;const u=on?.5-.5*Math.cos(q*.9):0;hot.emissiveIntensity=on?.1+.4*u:0;glow.emissiveIntensity=on?.2+1.3*u:.15;extra.visible=on;
    see.forEach((m,i)=>{const t=on;if(m.transparent!==t){m.transparent=t;m.needsUpdate=true}m.opacity=t?.16:1;m.depthWrite=!t});if(!on)return;
    const S0=leg[leg.length-1];for(const o of dots){const s=((o.userData.t+q*.06)%1)*S0;let i=1;while(leg[i]<s)i++;const f=(s-leg[i-1])/(leg[i]-leg[i-1]),a=way[i-1],b=way[i],m=k=>a[k]+(b[k]-a[k])*f,low=i>=9&&i<=13,xs=o.userData.x;
      o.position.set(low?Math.sign(xs)*(m(2)-Math.abs(xs)*8):xs*m(2),m(1)+(i>3?o.userData.k:0),m(0)+(i>2&&i<13?o.userData.k*.5:0));o.material=i>=3&&i<=8?warm:cool}}};
}
// 조절기 눈금: f(온도, 위쪽에서 시계 방향으로 잰 각도, 숫자를 쓰는 눈금인지)
function dialMarks(f){const[a,b]=D.range,s=D.dial.sweep*Math.PI/180;for(let t=a;t<=b+1e-9;t+=.5)f(t,-s/2+s*(t-a)/(b-a),Number.isInteger(t)&&(t-a)%1===0)}
// 회로 부품 하나의 모형. 부품 목록의 그림에 쓴다. 브레드보드의 좌표를 가운데로 옮기고 위쪽이 y가 되게 세운다
function compModel(ref){
  const o=comp3d(LAYOUT.find(c=>c.ref===ref&&c.k!=='ext'),byRef(COMP)),w=group('',o);
  o.position.sub(new THREE.Box3().expandByObject(w).getCenter(V3()));w.rotation.x=-Math.PI/2;return group('',w);
}
