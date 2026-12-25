// 펜 플로터의 3D 모형. x는 오른쪽, y는 위, z는 앞쪽. 출력 부품은 판의 평면을 xy, 적층 방향을 z로 두고 만든 뒤 눕혀서, STL이 출력 자세에 가깝게 나온다.
// 출력 부품의 형상: 층마다 사각형([x0,y0,x1,y1])과 구멍([x,y,r])을 준다. 평면의 y는 −z(뒤쪽이 양수)다. 도면(index.html)도 이 값을 쓴다
const SOLID=(()=>{
  const N=8,c=D.car,w=c.w/2,d=c.d/2,xs=D.xr.s/2,ys=D.yr.s/2,R=D.lm.od/2,[y0,y1,y2,y3]=c.y,mid=(y1+y2)/2,bolts=[1,-1].flatMap(a=>[1,-1].map(b=>[a*c.bolt[0],b*c.bolt[1],1.7])),ib=[1,-1].flatMap(a=>[1,-1].map(b=>[a*D.idl,b*D.idl,2.6]));
  const cut=(yc,lo,hi,f)=>{const o=[];for(let i=0;i<N;i++){const a=lo+(hi-lo)*i/N,b=lo+(hi-lo)*(i+1)/N,m=(a+b)/2-yc,g=Math.sqrt(Math.max(0,R*R-m*m));o.push([a,b,...f(g)])}return o};
  // 홈이 x 방향이면 가로 띠, z 방향이면 세로 띠로 나눈다
  const rowX=g=>[[-w,xs+g,w,d],[-w,-xs+g,w,xs-g],[-w,-d,w,-xs-g]],colZ=g=>[[-w,-d,-ys-g,d],[-ys+g,-d,ys-g,d],[ys+g,-d,w,d]],full=[[-w,-d,w,d]],win=[[-w,22,w,d],[-w,-d,w,-22],[-w,-22,-22,22],[22,-22,w,22]],winX=g=>[[-w,xs+g,w,d],[-w,22,w,xs-g],[-w,-xs+g,w,-22],[-w,-22,-22,22],[22,-22,w,22],[-w,-d,w,-xs-g]];
  const T=D.mot.top,f=D.xr.face,s=18,out=46,X=x=>f+x,fr=D.rod/2+.1;
  const sock=z=>{const g=Math.sqrt(Math.max(0,fr*fr-(z-D.xr.y)**2));return g>.3?[[X(0),xs+g,X(s),out],[X(0),-xs+g,X(s),xs-g],[X(0),-out,X(s),-xs-g],[X(15),xs-g,X(s),xs+g],[X(15),-xs-g,X(s),-xs+g]]:[[X(0),-out,X(s),out]]};
  const legs=[[X(s),21.7,X(64),26],[X(s),-26,X(64),-21.7]],feet=[[X(s),26,X(38),out],[X(s),-out,X(38),-26]],set=[[X(7),xs,1.4],[X(7),-xs,1.4]],EB=[[0,6,[...sock(3),...legs,...feet],[[X(29),36,2.1],[X(29),-36,2.1]]]];
  EB.push([6,D.xr.y-fr,[...sock(8),...legs]]);for(let i=0;i<N;i++){const a=D.xr.y-fr+2*fr*i/N,b=a+2*fr/N;EB.push([a,b,[...sock((a+b)/2),...legs],(a+b)/2>D.xr.y?set:[]])}
  EB.push([D.xr.y+fr,42,[...sock(40),...legs],set],[42,T,[[X(0),-out,X(s),out],[X(s),-26,X(64),26]],[...set,[D.m,0,11.4],...[15.5,-15.5].flatMap(a=>[15.5,-15.5].map(b=>[D.m+a,b,1.7]))]]);
  // 머리와 뒤 고정대: 평면의 y=0이 뒷면, 앞쪽이 −y
  const h=D.head.w/2,t=D.head.t,[h0,h1]=D.head.y,ry=D.yr.y,p=D.head.pen,rod=(q,dep)=>{const g=Math.sqrt(Math.max(0,fr*fr-(q-ry)**2));return[[-h,-t,-ys-g,0],[-ys+g,-t,ys-g,0],[ys+g,-t,h,0],...(dep<t?[[-ys-g,-t,-ys+g,-dep],[ys-g,-t,ys+g,-dep]]:[])]},setY=[[ys,-7,1.4],[-ys,-7,1.4]];
  const PH=[],RC=[],lug=[[-20,-33,-6.7,-18],[6.7,-33,20,-18],[-6.7,-20.4,6.7,-18]],pin=[[13,-p,1.55],[-13,-p,1.55]],srv=[[-31,-34,-28,-18]],post=[[-20,-18,-10,-14],[10,-18,20,-14]];
  PH.push([12,16,[...lug,[-34,-18,20,-14]],pin],[16,18,[[-34,-18,20,-14]]],[18,D.srv.y-6.2,[[-34,-18,20,-14],...srv]],[D.srv.y-6.2,h0,[[-34,-18,20,-14],[-31,-34,-28,-33.1],[-31,-20.9,-28,-18]]]);
  const win2=[[-31,-34,-28,-33.1],[-31,-20.9,-28,-18]],hy=h1-(ry+fr);
  PH.push([h0,ry-fr,[[-h,-t,h,0],...win2],[[0,-D.head.idler,2.6]]]);for(let i=0;i<N;i++){const a=ry-fr+2*fr*i/N,b=a+2*fr/N;PH.push([a,b,[...rod((a+b)/2,15),...(b<=47?win2:srv)],[[0,-D.head.idler,2.6],...((a+b)/2>ry?setY:[])]])}
  PH.push([ry+fr,h1,[[-h,-t,h,0],...srv],[[0,-D.head.idler,2.6],...setY]],[h1,52.5,post],[52.5,56.5,[...post,...lug.slice(0,2)],pin]);
  RC.push([h0,ry-fr,[[-h,-t,h,0]]]);for(let i=0;i<N;i++){const a=ry-fr+2*fr*i/N,b=a+2*fr/N;RC.push([a,b,rod((a+b)/2,99),(a+b)/2>ry?[[ys,-9,1.4],[-ys,-9,1.4]]:[]])}
  const r=D.r;RC.push([ry+fr,h1,[[-h,-t,h,0]],[[ys,-9,1.4],[-ys,-9,1.4]]],[h1,61,[[-15,-t,-r-1.3,0],[-r+1.3,-t,r-1.3,0],[r+1.3,-t,15,0]]]);
  // 슬라이더: 원점은 펜 축, 아랫면이 0
  const ZS=[[0,9,[[-18,-8,18,8]]],[9,12,[[-18,-8,18,8],[-22.8,-14,-18,7]]],[12,20,[[-18,-8,18,8]]]].map(l=>[...l,[[0,0,5.6],[13,0,1.6],[-13,0,1.6]]]);
  return{
    CL:[[y0,y1-R,win,bolts],...cut(y1,y1-R,y1-.15,g=>[winX(g),bolts])],
    CM:[...cut(y1,y1+.15,y1+R,g=>[rowX(g),[...bolts,...(g>5?ib.map(([a,b])=>[a,b,4.6]):ib)]]),[y1+R,y2-R,full,[...bolts,...ib]],...cut(y2,y2-R,y2-.15,g=>[colZ(g),[...bolts,...ib]])],
    CT:[...cut(y2,y2+.15,y2+R,g=>[colZ(g),[...bolts,...ib]]),[y2+R,y3,full,[...bolts,...ib]]],EB,PH,RC,ZS};
})();
function plotBuild(){
  const O='#e9a21b',T='#1f7a86',K='#22211a',MDF=mat('#d8b98a',{roughness:.9}),BAR=()=>mat('#cfd3d6',{metalness:.6,roughness:.25}),parts={},hp=Math.PI/2;
  const solid=(k,color)=>{const g=new THREE.Group();for(const[a,b,rects,holes=[]]of SOLID[k])for(const[x0,y0,x1,y1]of rects){if(x1-x0<.05||y1-y0<.05)continue;const o=slab([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],b-a,color,holes.filter(([x,y,r])=>x-r>x0&&x+r<x1&&y-r>y0&&y+r<y1));o.position.z=(a+b)/2;g.add(o)}return g};
  const lay=o=>{o.rotation.x=-hp;return o},zup=o=>{o.rotation.x=hp;return lay(group('',o))},vb=(d,l,x,y,z)=>{const b=bolt3(d,l);b.rotation.x=-hp;b.position.set(x,y,z);return b},vn=(d,x,y,z)=>{const n=nut3(d);n.rotation.x=hp;n.position.set(x,y,z);return n},vr=(r,ri,h,m,x,y,z)=>{const o=ring3(r,ri,h,m);o.rotation.x=hp;o.position.set(x,y,z);return o};
  // ── 바닥과 X축 ──
  const B=D.board;parts.BD=block(2*B.x,B.t,B.z1-B.z0,MDF,0,-B.t/2,(B.z0+B.z1)/2);
  const er=solid('EB',O),el=solid('EB',O);el.rotation.z=Math.PI;el.traverse(o=>o.userData.nostl=1);parts.EB=lay(group('',er,el));
  const mot=x=>{const g=group('',plate(D.mot.w,D.mot.w,D.mot.h-18,4,K,0,0,11.5),plate(D.mot.w,D.mot.w,10,4,mat('#b9babb',METAL),0,0,1.5),plate(D.mot.w,D.mot.w,8.5,4,mat('#b9babb',METAL),0,0,33.5),rod(11,2,mat('#b9babb',METAL),0,0,43),rod(2.5,24,STEEL(),0,0,54),block(16,6,10,'#f4f1e2',0,D.mot.w/2+2,8));g.rotation.x=-hp;g.position.x=x;return g};
  parts.MT=group('',mot(-D.m),mot(D.m),...[-1,1].flatMap(q=>[15.5,-15.5].flatMap(a=>[15.5,-15.5].map(b=>vb(3,8,q*D.m+a,D.mot.top,b)))));
  parts.XR=group('',...[1,-1].map(q=>rod(4,D.xr.len,BAR(),0,D.xr.y,q*D.xr.s/2,'x')));
  const lm=()=>group('',ring3(7.5,4.1,24,mat('#aeb3b7',METAL)),ring3(7.56,7.4,1,K,0,0,9),ring3(7.56,7.4,1,K,0,0,-9),ring3(7,4.05,24.2,'#5b5f63'));
  const lx=[1,-1].flatMap(a=>[1,-1].map(b=>{const o=lm();o.rotation.y=hp;o.position.set(a*D.lm.x,D.xr.y,b*D.xr.s/2);return o})),ly=[1,-1].flatMap(a=>[1,-1].map(b=>{const o=lm();o.position.set(a*D.yr.s/2,D.yr.y,b*D.lm.z);return o}));
  const car=[],arm=[],onCar=o=>{car.push(o);return o},onArm=o=>{arm.push(o);return o};
  parts.LB=onCar(group('',...lx));parts.LY=onCar(group('',...ly));
  // ── 캐리지와 팔 ── 팔의 원점은 머리의 뒷면
  parts.CL=onCar(lay(solid('CL',T)));parts.CM=onCar(lay(solid('CM',O)));parts.CT=onCar(zup(group('',lay(solid('CT',T)),...[1,-1].flatMap(a=>[1,-1].flatMap(b=>[vb(3,42,a*D.car.bolt[0],D.car.y[3],b*D.car.bolt[1]),vn(3,a*D.car.bolt[0],D.car.y[0]-1.3,b*D.car.bolt[1])].map(o=>(o.traverse(m=>m.userData.nostl=1),o)))))));
  parts.YR=onArm(group('',...[1,-1].map(q=>rod(4,D.yr.len,BAR(),q*D.yr.s/2,D.yr.y,15-D.yr.len/2))));
  parts.PH=onArm(lay(solid('PH',O)));
  const rc=lay(solid('RC',T));rc.position.z=-D.head.gap-D.head.t;parts.RC=onArm(zup(group('',rc,...[1,-1].map(q=>{const b=bolt3(3,8);b.rotation.y=q*hp;b.position.set(q*15,57,-D.head.gap-9);b.traverse(m=>m.userData.nostl=1);return b}))));
  // ── 벨트 전동 ──
  const pul=()=>{const g=group('',rod(8,1,mat('#b9babb',METAL),0,0,-4),rod(8,1,mat('#b9babb',METAL),0,0,4),rod(8,7,mat('#b9babb',METAL),0,0,8),slab(Array.from({length:40},(_,i)=>{const a=i/40*TAU,r=i%2?5.4:6.1;return[r*Math.cos(a),r*Math.sin(a)]}),7,mat('#d5d8da',METAL)),block(1.6,6,.4,'#c8201c',0,5,11.7));g.rotation.x=-hp;return g},pA=pul(),pB=pul();pA.position.set(-D.m,D.belt,0);pB.position.set(D.m,D.belt,0);parts.PL=group('',pA,pB);
  const idler=(teeth)=>group('',vr(9,2.5,1,STEEL(),0,3.75,0),vr(9,2.5,1,STEEL(),0,-3.75,0),vr(teeth?5.8:6,2.5,7,teeth?'#d5d8da':STEEL(),0,0,0),vr(4.5,2.5,1,BRASS(),0,-4.75,0));
  parts.IB=onCar(group('',...[1,-1].flatMap(a=>[1,-1].map(b=>{const g=group('',idler(0),vb(5,40,0,4.3,0),vn(5,0,-30.5,0));g.position.set(a*D.idl,D.belt,b*D.idl);return g}))));
  const fi=group('',idler(1),vb(5,35,0,4.3,0),vn(5,0,-28.8,0));fi.position.set(0,D.belt,D.head.idler);parts.IF=onArm(group('',fi));
  // 벨트는 움직일 때마다 경로를 다시 계산해 띠로 만든다
  const belt=mesh(new THREE.BufferGeometry(),mat('#1b1b1b',{roughness:.8,side:THREE.DoubleSide}));belt.frustumCulled=false;parts.GB=group('',belt);
  const setBelt=(cx,hb)=>{const r=D.r,q=D.idl,zc=hb-D.head.gap-16,P=[],a=(x,z,s,e,n=8,R=r)=>{for(let i=0;i<=n;i++){const t=(s+(e-s)*i/n)*Math.PI/180;P.push([x+R*Math.cos(t),z+R*Math.sin(t)])}};
    P.push([cx-r,zc]);a(cx-q,-q,0,90);a(-D.m,0,-90,-270,14);a(cx-q,q,-90,0);a(cx,hb+D.head.idler,180,0,14);a(cx+q,q,180,270);a(D.m,0,90,-90,14);a(cx+q,-q,90,180);P.push([cx+r,zc]);
    const V=[],I=[],n=P.length;P.forEach(([x,z],i)=>{const[u,v]=P[Math.max(0,i-1)],[s,t]=P[Math.min(n-1,i+1)],l=Math.hypot(s-u,t-v)||1,nx=-(t-v)/l*.7,nz=(s-u)/l*.7;V.push(x+nx,D.belt+3,z+nz,x-nx,D.belt+3,z-nz,x-nx,D.belt-3,z-nz,x+nx,D.belt-3,z+nz);if(i<n-1)for(let k=0;k<4;k++){const A=i*4+k,B=i*4+(k+1)%4;I.push(A,B,A+4,B,B+4,A+4)}});
    belt.geometry.dispose();belt.geometry=new THREE.BufferGeometry();belt.geometry.setAttribute('position',new THREE.Float32BufferAttribute(V,3));belt.geometry.setIndex(I);belt.geometry.computeVertexNormals()};
  // ── 펜 승강부 ──
  const p=D.head.pen;parts.ZP=onArm(group('',...[13,-13].map(x=>rod(1.5,45,BAR(),x,34.3,p,'y'))));
  const zs=lay(solid('ZS','#c8201c')),lift=[];zs.position.z=p;const thumb=group('',bolt3(3,8),rod(5,3,K,0,0,3.4));thumb.position.set(0,14,p+8);thumb.traverse(m=>m.userData.nostl=1);const zg=group('',zs,thumb);lift.push(zg);parts.ZS=onArm(zup(group('',zg)));
  const blue=mat('#2c6fd1',{transparent:true,opacity:.85}),horn=group('',rod(3.4,3,'#f4f1e2',0,0,0,'x'),(o=>{o.rotation.y=-hp;return o})(slab([[0,-3.2],[14,-2.5],[16,-1.6],[16.5,0],[16,1.6],[14,2.5],[0,3.2]],2.4,'#f4f1e2')));
  horn.position.set(21.3,D.srv.y,p);const sv=group('',block(22.5,22.7,11.8,blue,38.25+.0,D.srv.y+5.45,p),block(2.5,32.2,11.8,blue,32.25,D.srv.y+5.45,p),rod(5.9,4,blue,25,D.srv.y,p,'x'),rod(2.3,3,'#f4f1e2',22.5,D.srv.y,p,'x'),...[-13.9,13.9].map(y=>rod(1.6,1.4,STEEL(),34.2,D.srv.y+5.45+y,p,'x')),horn);sv.scale.x=-1;parts.SV=onArm(group('',sv)); // 왼쪽 벽에 달아야 펄스가 길어질 때 혼이 내려간다
 
  const pen=group('',rod(5,112,'#1550a8',0,76,p,'y'),rod(5,12,'#e8e5d5',0,14,p,'y',2.2+2.8),rod(.6,8,K,0,4,p,'y'),mesh(new THREE.CylinderGeometry(5,1.2,8,20),'#e8e5d5',0,8,p),rod(5.2,6,K,0,133,p,'y'));pen.children[1].position.y=15;lift.push(pen);parts.PN=onArm(group('',pen));
  // ── 전자 부품 ── 보드의 가운데 (222,−84), 긴 변이 z 방향
  const U=[224,-84],ub=group('',block(53.4,1.6,68.6,'#12707a',0,8.8,0),block(12,11,16,mat('#c3c6c8',METAL),-13,15,-29),block(9,11,14,K,17,15,-29),block(7,4,35,K,6,11.6,4),block(2.6,8.5,46,K,-24,13.8,8),block(2.6,8.5,38,K,24,13.8,10),...[[-22,-28],[22,-28],[-22,28],[22,28]].map(([x,z])=>rod(3,8,'#f4f1e2',x,4,z,'y')));ub.position.set(U[0],0,U[1]);parts.UN=group('',ub);
  const sb=group('',block(53.4,1.6,68.6,'#b3231b',0,19,0),block(18,10,8,'#2c6fbb',-14,24.8,30),...[-13,11].flatMap(x=>[-14,12].flatMap(z=>[-6.4,6.4].map(d=>block(2.5,8.5,20,K,x+d,24,z)))),...[-13,11].flatMap(x=>[-14,12].map(z=>block(2.5,8,10,'#f4f1e2',x+(x<0?-10.5:10.8),23.8,z))),...[-20,-8,8,20].map(x=>block(2.4,9,2.4,mat('#d9b64a',METAL),x,24,-31)));sb.position.set(U[0],0,U[1]);parts.SH=group('',sb);
  parts.DR=group('',...[-14,12].map(z=>{const g=group('',block(15.2,1.6,20.3,'#8a1f6b',0,30,0),block(5,1.4,5,K,0,31.5,-1),block(8.5,5.5,8.5,mat('#b9babb',METAL),0,35,-1),rod(1.6,1.2,mat('#d9b64a',METAL),4,31.4,7.5,'y'));g.position.set(U[0]-13,0,U[1]+z);return g}));
  const ad=group('',block(46,30,76,K,0,6,0),label3('12V 3A',30,14,{bg:'#22211a',fg:'#f4f1e2',size:90}));ad.children[1].rotation.x=-hp;ad.children[1].position.y=21.2;ad.position.set(330,-B.t+9,-90);parts.PW=group('',ad,tube([V3(307,2,-90),V3(292,2,-80),V3(276,4,-30),V3(258,14,-30),V3(236,24,-44),V3(214,25,-50)],2,K));
  const wa=mesh(new THREE.BufferGeometry(),mat('#e08a1a'));const cable=(pts,r,m)=>tube(pts.map(a=>V3(...a)),r,m);
  const cap=group('',rod(4,11,'#1550a8',0,0,0,'y'),rod(3.6,.4,mat('#c9ccd0',METAL),0,5.7,0,'y'));cap.position.set(U[0]+20,30,U[1]-26);
  parts.WR=group('',cable([[D.m,8,-24],[D.m+8,9,-34],[D.m+30,10,-52],[D.m+28,20,-80],[D.m+14,27,-84],[U[0]-2,28,-72]],1.8,'#2e9e5b'),cable([[-D.m,8,-24],[-D.m,5,-44],[-D.m+30,2.5,-104],[-60,2.5,-114],[120,2.5,-114],[184,6,-112],[194,20,-104],[200,28,-98]],1.8,'#2e9e5b'),wa,cap);
  const pa=block(297,.2,210,'#fdfdfb',0,.15,D.penZ(105));const tape=[1,-1].flatMap(a=>[1,-1].map(b=>{const t=block(26,.25,12,'#e5d9a8',a*146,.3,D.penZ(105)+b*103);t.rotation.y=a*b*.785;return t}));
  // 그린 선: 펜이 지나간 만큼만 보인다
  const path=toolpath('rose',120),seg=[];let L=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],l=Math.hypot(b.x-a.x,b.y-a.y);seg.push({a,b,l,s:L,up:b.up});L+=l}
  const pts=[];seg.forEach(({a,b,up})=>{if(!up)pts.push(a.x-148.5,.45,D.penZ(a.y),b.x-148.5,.45,D.penZ(b.y))});const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));lg.setDrawRange(0,0);const ink=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#1550a8'}));ink.frustumCulled=false;ink.userData.nostl=1;parts.PA=group('',pa,...tape,ink);
  const V=45,t1=L/V,start=path[0],home={x:60,y:190},dh=Math.hypot(start.x-home.x,start.y-home.y)/90,cyc=dh*2+t1+2.4;
  return{parts,params:{},floor:-B.t,pose(q){
    // home → 이동 → 펜 내림 → 그리기 → 펜 올림 → home
    const t=q%cyc,mix=(a,b,k)=>({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k});let P,u=1,n=0;
    if(t<dh)P=mix(home,start,t/dh);else if(t<dh+.5){P=start;u=1-(t-dh)/.5}else if(t<dh+.5+t1){const s=(t-dh-.5)*V;n=seg.findIndex(g=>g.s+g.l>=s);if(n<0)n=seg.length-1;const g=seg[n];P=mix(g.a,g.b,Math.min(1,(s-g.s)/(g.l||1)));u=0;n=seg.slice(0,n).filter(g=>!g.up).length}else{const e=path[path.length-1],k=t-dh-.5-t1;n=pts.length/6;if(k<.5){P=e;u=k/.5}else P=mix(e,home,Math.min(1,(k-.5)/dh))}
    const cx=P.x-148.5,hb=D.hb0-P.y;ink.geometry.setDrawRange(0,n*2);car.forEach(g=>g.position.x=cx);arm.forEach(g=>g.position.set(cx,0,hb));
    const[A,Bm]=motors(P.x,P.y);pA.rotation.z=-A/D.r;pB.rotation.z=-Bm/D.r;setBelt(cx,hb);
    const y=penLift(u);lift.forEach(g=>g.position.y=y+(g===zg?19.5:0));horn.rotation.x=-(D.srv.down+(D.srv.up-D.srv.down)*u)*Math.PI/180;
    // 서보 케이블: 머리에서 팔을 따라 뒤로 간 뒤 보드로 내려간다
    const zr=hb-D.head.gap-20,C=[[cx-49,36,hb+p],[cx-57,48,hb+12],[cx-46,64,hb-24],[cx-34,74,hb-90],[cx+(200-cx)*.3,84,Math.min(-60,hb-160)],[(cx+3*200)/4,72,-128],[214,46,-124],[226,30,-113]];
    wa.geometry.dispose();wa.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(C.map(a=>V3(...a)),false,'centripetal'),60,1.5,7)}};
}
