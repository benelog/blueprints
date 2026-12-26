// 지진 흔들림 시험대의 3D 모형. x가 흔들리는 방향, y가 위, z가 앞이다. 치수는 data.js의 D에서 가져온다.
// 도면(page.js)과 함께 쓰는 윤곽
const OUT={
  // 연결봉: 원점이 시험대 쪽 핀, 오른쪽 끝이 크랭크 핀
  rod(){const r=D.rod.eye,h=D.rod.h/2,a=Math.asin(h/r),P=[],n=20;for(let i=0;i<=n;i++){const t=a+(TAU-2*a)*i/n;P.push([r*Math.cos(t),r*Math.sin(t)])}for(let i=0;i<=n;i++){const t=Math.PI+a+(TAU-2*a)*i/n;P.push([D.crank.L+r*Math.cos(t),r*Math.sin(t)])}return P},
  // 면진 레일의 가운데 부분: 원점이 레일의 가운데 아랫면. 원호 홈 두 개와 멈춤 턱
  rail(){const I=D.iso,g=x=>I.bot+I.R-Math.sqrt(I.R**2-x*x),w=I.run+Math.sqrt((I.rod/2)**2-(I.rod/2-I.lip)**2),top=I.bot+I.lip,P=[[-I.xf,0],[I.xf,0],[I.xf,top]];
    for(const c of[I.x,-I.x]){P.push([c+w,top]);for(let i=0;i<=24;i++){const x=w*(1-i/12);P.push([c+x,g(x)])}P.push([c-w,top])}P.push([-I.xf,top]);return P},
  // 원판의 층. notch=[각도(도), 폭, 안쪽 끝의 반지름]이면 옆에서 홈을 낸다
  disc(r,notch){const P=[];if(!notch){for(let i=0;i<48;i++)P.push([r*Math.cos(i/48*TAU),r*Math.sin(i/48*TAU)]);return P}
    const[a,w,ri]=notch,t=a*Math.PI/180,q=Math.asin(w/2/r),at=(x,y)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)];for(let i=0;i<=46;i++){const s=q+(TAU-2*q)*i/46;P.push(at(r*Math.cos(s),r*Math.sin(s)))}P.push(at(ri,-w/2),at(ri,w/2));return P}
};
const M3HEX=k=>[Math.cos(k*Math.PI/3)*D.mot.pcd/2,Math.sin(k*Math.PI/3)*D.mot.pcd/2+D.mot.off]; // 모터 고정 나사(회전축 기준)
// 제어 기판의 부품. 기판의 윗면이 z=0이다. comp3d에 없는 릴레이는 여기서 만든다
function boardComp(c){
  if(c.ref!=='K1')return comp3d(c,byRef(COMP));
  const a=holeAt(c.p[1]),b=holeAt(c.p[8]),x=(a.x+b.x)/2;return group('',block(20.5,10.1,11.5,'#e8c33a',x,0,6.3),block(1.2,7,.2,'#22211a',x-8,0,12.1),...Object.values(c.p).map(holeAt).map(h=>block(.6,.5,2,mat('#b9babb',METAL),h.x,h.y,.4)));
}
function tableBuild(){
  const PLY=mat('#e3c794',{roughness:.85}),MDF=mat('#c79a62',{roughness:.9}),ST=()=>mat('#c3c6c8',METAL),AL=mat('#aeb6bc',{metalness:.5,roughness:.45}),DK=mat('#4a4f55',{metalness:.4,roughness:.5}),O='#e9a21b',T='#1f7a86',RED='#c8201c',BLK='#22211a',LINE=mat('#f4f1e2'),parts={},hp=Math.PI/2,I=D.iso,C=D.crank,Y=D.y;
  // 눕힌 판. y는 아랫면, holes는 [x,z,r](판의 가운데 기준)
  const flat=(w,d,t,r,m,x,y,z,holes=[])=>{const o=plate(w,d,t,r,m,0,0,0,holes.map(([a,b,q])=>circleHole(a,-b,q)));o.rotation.x=-hp;o.position.set(x,y,z);return o};
  // 윤곽 [x,y]를 z 방향으로 두께 w만큼, 또는 윤곽 [z,y]를 x 방향으로 밀어낸 판. 두께의 가운데를 준다. 윤곽은 반시계 방향이다(구멍의 면 방향을 맞춘다)
  const xy=(P,w,m,z,holes)=>{const o=slab(P,w,m,holes);o.position.z=z;return o},zy=(P,w,m,x,holes=[])=>{const o=slab(P.map(([z,y])=>[-z,y]).reverse(),w,m,holes.map(([z,y,r])=>[-z,y,r]));o.rotation.y=hp;o.position.x=x;return o};
  const box4=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],no=o=>{o.traverse(m=>m.userData.nostl=1);return o};
  const bx=(d,l,s,x,y,z)=>{const b=bolt3(d,l);b.rotation.y=s*hp;b.position.set(x,y,z);return no(b)},by=(d,l,s,x,y,z)=>{const b=bolt3(d,l);b.rotation.x=-s*hp;b.position.set(x,y,z);return no(b)},ny=(d,x,y,z)=>{const n=nut3(d);n.rotation.x=hp;n.position.set(x,y+d*.4,z);return no(n)},nx=(d,x,y,z)=>{const n=nut3(d);n.rotation.y=hp;n.position.set(x,y,z);return no(n)};
  const screw=(x,y,z,r=3.6)=>no(rod(r,2.2,ST(),x,y+1.1,z,'y',r*.7)),flush=(x,y,z)=>no(rod(4,.5,ST(),x,y-.25,z,'y'));
  const pm=[1,-1],quad=(a,b,f)=>pm.flatMap(s=>pm.map(q=>f(s*a,q*b,s,q)));
  // ── 시험대 ──
  const B=D.base;parts.BD=block(B.x1-B.x0,B.t,2*B.z,MDF,(B.x0+B.x1)/2,-B.t/2,0);
  const S=D.sk,ry=D.rail.y,rz=D.rail.z;parts.SK=group('',...quad(S.x,rz,(x,z)=>group('',zy([[-S.w/2,0],[S.w/2,0],[S.w/2,S.foot],[S.boss/2,S.foot],[S.boss/2,S.h],[-S.boss/2,S.h],[-S.boss/2,S.foot],[-S.w/2,S.foot]].map(([a,b])=>[z+a,b]),S.l,AL,x,[[z,ry,D.rail.d/2]]),screw(x,S.foot,z-S.hole/2),screw(x,S.foot,z+S.hole/2))));
  parts.SF=group('',...pm.map(s=>rod(D.rail.d/2,D.rail.len,mat('#cfd3d6',{metalness:.6,roughness:.25}),0,ry,s*rz,'x')));
  const K=D.sc,mv=[],onT=o=>{mv.push(o);return o};
  parts.SC=onT(group('',...quad(K.x,rz,(x,z)=>group('',zy(box4(z-K.w/2,ry+K.low-K.h,z+K.w/2,ry+K.low),K.l,mat('#d5dade',{metalness:.35,roughness:.5}),x,[[z,ry,7.5]]),...pm.map(s=>{const o=ring3(7.45,D.rail.d/2+.1,1.6,BLK);o.rotation.y=hp;o.position.set(x+s*(K.l/2-1.4),ry,z);return o})))));
  const scr=quad(K.x,rz,(x,z)=>quad(K.px/2,K.pz/2,(a,b)=>[x+a,z+b])).flat(),padH=quad(K.px/2,K.pz/2,(a,b)=>[a,b,2.25]);
  parts.SP=onT(group('',...quad(K.x,rz,(x,z)=>flat(K.l,K.w,D.pad,1,PLY,x,ry+K.low,z,padH))));
  const W=D.table,L=D.link,lx=(L.x0+L.x1)/2,pin=C.x-C.L,lb=quad(L.bolt[0],L.bolt[1],(a,b)=>[lx+a,b]),fh=quad(D.frame.hx,D.frame.hz,(a,b)=>[a,b]);
  parts.TP=onT(group('',flat(W.w,W.d,W.t,W.r,PLY,0,Y.plate,0,[...scr.map(([x,z])=>[x,z,2.25]),...lb.map(([x,z])=>[x,z,2.25]),...fh.map(([x,z])=>[x,z,2.75])]),...[...scr,...lb].map(([x,z])=>flush(x,Y.top,z))));
  // ── 크랭크 구동부 ──
  parts.LK=onT(group('',flat(L.x1-L.x0,2*L.z,L.ty,2,O,lx,Y.plate-L.ty,0,lb.map(([x,z])=>[x-lx,z,2.25])),...pm.map(s=>{const P=[[pin-L.r-4,Y.plate-L.ty],[pin-L.r,C.y]];for(let i=0;i<=16;i++){const a=Math.PI*(1+i/16);P.push([pin+L.r*Math.cos(a),C.y+L.r*Math.sin(a)])}P.push([pin+L.r+4,Y.plate-L.ty]);return xy(P,L.cheek[1]-L.cheek[0],O,s*(L.cheek[0]+L.cheek[1])/2,[[pin,C.y,2.6]])}),...lb.map(([x,z])=>ny(4,x,Y.plate-L.ty-3.2,z)),
    no(bolt3(5,30,pin,C.y,L.cheek[1])),no(nut3(5,pin,C.y,-L.cheek[1]-2)),no(ring3(5,2.6,3,ST(),pin,C.y,2.5)),no(ring3(5,2.6,1,ST(),pin,C.y,-3.5))));
  const m=D.mb,Mo=D.mot,cy=C.y+Mo.off,fz=Mo.face+m.t/2,hw=m.w/2;
  const foot=flat(...m.foot.slice(0,2),m.foot[2],2,T,C.x,0,Mo.face+m.t-m.foot[1]/2,quad(m.screw[0],1,(a,b)=>[a,m.screw[1][b>0?0:1]-(Mo.face+m.t-m.foot[1]/2),2.1]));
  parts.MB=group('',xy(box4(C.x-hw,m.foot[2],C.x+hw,m.h),m.t,T,fz,[[C.x,C.y,6.5],...[0,1,2,3,4,5].map(k=>[C.x+M3HEX(k)[0],C.y+M3HEX(k)[1],1.65])]),foot,...pm.map(s=>zy([[Mo.face,m.foot[2]],[Mo.face,m.h],[Mo.face-14,m.h],[Mo.face-48,m.foot[2]]],4,T,C.x+s*(hw-2))),...quad(m.screw[0],1,(a,b)=>screw(C.x+a,m.foot[2],m.screw[1][b>0?0:1])));
  const sh=rod(Mo.shaft[0]/2,Mo.shaft[1]-Mo.boss[1],ST(),0,0,Mo.face+Mo.boss[1]+(Mo.shaft[1]-Mo.boss[1])/2),flatS=block(1.2,.3,10,DK,0,2.9,Mo.face+Mo.shaft[1]-6),spin=group('',sh,flatS);spin.position.set(C.x,C.y,0);
  parts.GM=group('',rod(Mo.d/2,Mo.l,mat('#b9babb',METAL),C.x,cy,Mo.face-Mo.l/2),rod(Mo.d2/2,Mo.l2,mat('#6d665e',{metalness:.5,roughness:.4}),C.x,cy,Mo.face-Mo.l-Mo.l2/2),rod(Mo.boss[0]/2,Mo.boss[1],ST(),C.x,C.y,Mo.face+Mo.boss[1]/2),spin,...pm.map(s=>block(3,.6,5,BRASS(),C.x+s*8,cy,Mo.face-Mo.l-Mo.l2-2.5)),...[0,1,2,3,4,5].map(k=>{const[a,b]=M3HEX(k);return bolt3(3,8,C.x+a,C.y+b,Mo.face+m.t+.5)}));
  // 원판: 앞에서부터 볼트 구멍, 너트 홈, 자석 홈, 축 구멍. 핀은 각도 0에 있다
  const disc=e=>{const g=new THREE.Group(),lay=(a,b,P,h)=>{const o=slab(P,a-b,RED,h);o.position.z=(a+b)/2;g.add(o)},z1=C.z0-C.t,n0=C.nut[0],n1=n0-C.nut[1],mz=C.mag+2.6,pz=[[e,0,2.6]],h0=C.hole[0],ax=[[0,0,C.hole[1]/2+.05]];
    lay(C.z0,n0,OUT.disc(C.r),pz);lay(n0,n1,OUT.disc(C.r,[0,8.2,e-4.7]),[]);lay(n1,h0+.5,OUT.disc(C.r),pz);lay(h0+.5,h0,OUT.disc(C.r),[]);lay(h0,mz,OUT.disc(C.r),ax);lay(mz,mz-5.2,OUT.disc(C.r,[180,5.2,13]),ax);lay(mz-5.2,z1,OUT.disc(C.r),ax);
    const mag=no(rod(2.5,3,ST(),-14.4,0,C.mag,'x')),st=no(rod(1.5,8,DK,0,9,C.mag-6,'y'));g.add(mag,st);const nut=no(nut3(5,e,0,n0-2));nut.scale.set(1,1,.98);nut.rotation.z=0;g.add(nut,no(bolt3(5,16,e,0,1)));return g};
  const d5=disc(C.e[1]),d1=disc(C.e[0]),turn=[d5,d1];d5.position.set(C.x,C.y,0);d1.position.set(C.x+40,C.y,0); // STL에서는 두 원판을 나란히 놓고, 화면에서는 pose가 하나만 보여 준다
  const spare=group('',disc(C.e[0]),disc(C.e[1]));spare.traverse(o=>{if(o.isMesh)o.userData.nostl=1});spare.rotation.x=hp;spare.position.set(-131,C.z0,-100);
  spare.children.forEach(g=>{g.children.filter(o=>o.children?.length).forEach(o=>o.visible=false)});parts.CD=group('',d5,d1,spare);
  // 연결봉: 뒤쪽은 베어링 자리, 앞쪽은 베어링을 막는 턱
  const R=D.rod,z0=-R.t/2,rodG=group('',xy(OUT.rod(),R.bw,O,z0+R.bw/2,[0,C.L].map(x=>[x,0,R.bore/2+.05])),xy(OUT.rod(),R.t-R.bw,O,z0+R.bw+(R.t-R.bw)/2,[0,C.L].map(x=>[x,0,R.lip])),...[0,C.L].map(x=>{const b=no(bearing3(5,R.bore,R.bw));b.position.set(x,0,z0+R.bw/2);return b}));const wash=no(ring3(5,2.6,1,ST(),C.L,0,-3.5));rodG.add(wash);parts.CR=group('',rodG);
  const H=D.hall,hx=H.x+H.t/2,hz=C.mag;parts.HS=group('',zy(box4(hz-H.w/2,0,hz+H.w/2,H.h),H.t,T,hx,[[hz,C.y,H.d/2+.15]]),flat(H.foot,H.w,5,1,T,H.x+H.t+H.foot/2,0,hz,[[1,0,2.1]]),screw(H.x+H.t+H.foot/2+1,5,hz),
    no(rod(H.d/2,H.l,mat('#c9a83e',METAL),C.x+C.r+H.gap+H.l/2,C.y,hz,'x')),no(rod(5.4,.8,BLK,C.x+C.r+H.gap-.3,C.y,hz,'x')),nx(12,H.x-2.6,C.y,hz),nx(12,H.x+H.t+2.6,C.y,hz));
  parts.HS.children.slice(5).forEach(n=>n.scale.set(.86,.86,.5));
  const V=D.cover,CLR=mat('#cfe6ea',{transparent:true,opacity:.38,roughness:.2,depthWrite:false}),vx=(V.x0+V.x1)/2,vz=(V.z0+V.z1)/2,vw=V.x1-V.x0,vd=V.z1-V.z0,[sw,s0,s1]=V.slot,[tl,tt]=V.tab,[n0,n1,nh]=V.notch,wall=[[V.z0+V.t,0],[-sw/2,0],[-sw/2,s1],[sw/2,s1],[sw/2,0],[V.z1-V.t,0],[V.z1-V.t,V.h-V.t],[V.z0+V.t,V.h-V.t]];
  parts.CV=group('',flat(vw,vd,V.t,3,CLR,vx,V.h-V.t,vz),zy(wall,V.t,CLR,V.x0+V.t/2),zy(box4(V.z0+V.t,0,V.z1-V.t,V.h-V.t),V.t,CLR,V.x1-V.t/2),xy(box4(V.x0,0,V.x1,V.h-V.t),V.t,CLR,V.z0+V.t/2),xy([[V.x0,0],[n0,0],[n0,nh],[n1,nh],[n1,0],[V.x1,0],[V.x1,V.h-V.t],[V.x0,V.h-V.t]],V.t,CLR,V.z1-V.t/2),
    ...V.tabX.flatMap(x=>[[V.z1+tl/2,0],[V.z0-tl/2,0]].map(([z])=>group('',flat(12,tl,tt,1,CLR,x,0,z,[[0,0,2.1]]),screw(x,tt,z,3.4)))));
  // ── 제어 상자 ──
  const Q=D.box,qx=(Q.x0+Q.x1)/2,qz=(Q.z0+Q.z1)/2,qw=Q.x1-Q.x0,qd=Q.z1-Q.z0,top=Q.h,[px,pz]=Q.pcb,lie=o=>{o.rotation.x=-hp;o.position.set(px,6.6,pz);return group('',o)};
  const wires=LAYOUT.filter(c=>c.k==='wire'),onB=LAYOUT.filter(c=>!['wire','ext'].includes(c.k));
  parts.PC=group('',block(84,1.6,55,'#2e7d4f',px,5.8,pz),...quad(38,24,(a,b)=>rod(2.6,5,BRASS(),px+a,2.5,pz+b,'y')),lie(group('',...onB.map(boardComp),...wires.map(c=>comp3d({...c,h:c.p[0][0]===c.p[1][0]&&!/^[TB]/.test(c.p[1])?3:0},{})))));
  parts.PC.traverse(o=>{if(o.isMesh)o.userData.nostl=1});
  const rect=(cx,cz,w,d)=>{const p=new THREE.Path();[[-1,-1],[-1,1],[1,1],[1,-1]].forEach(([a,b],i)=>p[i?'lineTo':'moveTo'](cx-qx+a*w/2,-(cz-qz)+b*d/2));p.closePath();return p};
  const lid=plate(qw,qd,Q.t,3,T,0,0,0,[Q.stop,Q.start,Q.pot,Q.led].map(([x,z,d])=>circleHole(x-qx,-(z-qz),d/2)).concat(rect(...Q.tach)));lid.rotation.x=-hp;lid.position.set(qx,top-Q.t,qz);
  parts.CB=group('',lid,zy(box4(Q.z0+Q.t,0,Q.z1-Q.t,top-Q.t),Q.t,T,Q.x0+Q.t/2),zy([[Q.z0+Q.t,0],[qz-10,0],[qz-10,16],[qz+4,16],[qz+4,0],[Q.z1-Q.t,0],[Q.z1-Q.t,top-Q.t],[Q.z0+Q.t,top-Q.t]],Q.t,T,Q.x1-Q.t/2),xy([[Q.x0,0],[n0,0],[n0,nh],[n1,nh],[n1,0],[Q.x1,0],[Q.x1,top-Q.t],[Q.x0,top-Q.t]],Q.t,T,Q.z0+Q.t/2),xy(box4(Q.x0,0,Q.x1,top-Q.t),Q.t,T,Q.z1-Q.t/2),
    ...pm.flatMap(s=>pm.map(q=>group('',flat(Q.tab,14,3,1,T,s>0?Q.x1+Q.tab/2:Q.x0-Q.tab/2,0,qz+q*26+4,[[0,0,2.1]]),screw(s>0?Q.x1+Q.tab/2:Q.x0-Q.tab/2,3,qz+q*26+4,3.4)))));
  parts.CB.traverse(o=>{if(o.isMesh&&o.material.metalness>.4)o.userData.nostl=1});
  const at=([x,z],...o)=>{const g=group('',...o);g.position.set(x,top,z);return g};
  parts.ES=at(Q.stop,rod(15,3,'#e9c400',0,1.5,0,'y'),rod(9,12,BLK,0,8,0,'y'),rod(20,9,RED,0,18,0,'y',17),rod(10.9,10,'#6d7076',0,-5,0,'y'),block(30,34,30,BLK,0,-27,0));
  parts.ST=at(Q.start,rod(8.5,2.5,ST(),0,1.25,0,'y'),rod(5.5,5,'#1d9a55',0,4,0,'y'),rod(5.9,20,BLK,0,-10,0,'y'));
  parts.RV=at(Q.pot,rod(10,14,BLK,0,8.5,0,'y',8.5),block(1.4,.4,8,'#fff',0,15.6,4),rod(3.4,6,ST(),0,-1,0,'y'),rod(8.2,8,ST(),0,-7,0,'y'));
  const lcd=label3('',42,18,{draw(x,w,h){x.fillStyle='#1a0504';x.fillRect(0,0,w,h);x.fillStyle='#ff3a2c';x.font='700 '+Math.round(h*.78)+'px monospace';x.fillText('0096',w/2,h*.54)}});lcd.rotation.x=-hp;lcd.position.y=2.3;
  parts.TM=at(Q.tach,block(50,2.2,30,BLK,0,1.1,0),lcd,block(45,20,26,BLK,0,-10,0));
  parts.LD=at(Q.led,rod(3.6,1.4,ST(),0,.7,0,'y'),rod(2.5,6,mat('#35d06a',{emissive:'#1f9c49',emissiveIntensity:.6}),0,.5,0,'y'),mesh(new THREE.SphereGeometry(2.5,16,10),mat('#35d06a',{emissive:'#1f9c49',emissiveIntensity:.6}),0,3.5,0));
  const ln=(p,r,c)=>tube(p.map(a=>V3(...a)),r,mat(c)),b0=(h,y=7)=>{const v=holeAt(h);return[px+v.x,y,pz-v.y]},mzE=Mo.face-Mo.l-Mo.l2-4;
  const hole=(h,to,c)=>{const a=b0(h);return ln([a,[a[0],16,a[2]],[(a[0]+to[0])/2,Math.max(26,to[1]-4),(a[2]+to[2])/2],to],.8,c)};
  parts.WR=group('',ln([[C.x+8,cy,mzE],[C.x+18,cy-8,mzE],[236,5,-96],[258,4,-80],[262,4,-20],[256,4,10],[252,4,30],[251,8,44],[248,12,66],b0('B+29',12),b0('B+29')],1.7,'#3a3930'),ln([[C.x+C.r+H.gap+H.l,C.y,hz],[257,14,hz+2],[253,5,6],[247,4,30],[245,12,48],[Q.tach[0]+24,34,Q.tach[1]+6],[Q.tach[0]+18,42,Q.tach[1]+8]],1.5,'#5b6470'),
    hole('b13',[Q.stop[0]-8,18,Q.stop[1]-6],RED),hole('a16',[Q.stop[0]-8,18,Q.stop[1]+4],'#e08a1a'),hole('j13',[Q.start[0]-3,40,Q.start[1]],'#1d9a55'),hole('j4',[Q.start[0]+3,40,Q.start[1]],'#8a4fb5'),hole('j14',[Q.pot[0]-4,49,Q.pot[1]],'#1550a8'),hole('j22',[Q.pot[0]+4,49,Q.pot[1]],'#fff6d6'),hole('c30',[Q.led[0],56,Q.led[1]],'#1d9a55'));
  const ad=group('',block(46,30,76,BLK,0,15,0),label3('12V 3A',30,14,{bg:'#22211a',fg:'#f4f1e2',size:90}));ad.children[1].rotation.x=-hp;ad.children[1].position.y=30.2;ad.position.set(352,-B.t,60);parts.PW=group('',ad,ln([[329,-6,60],[316,-2,66],[302,5,72],[291,6,72],[284,6,72],[272,6,94],[252,14,107],[236,27,100],[b0('a14')[0]+4,29,b0('a14')[2]+6],b0('a14',18),b0('a14')],2,BLK));
  // ── 면진 받침 ── 아래 레일은 시험대와, 위 레일은 건물과 함께 움직인다
  const rail=()=>group('',xy(OUT.rail(),I.w,T,0,[]),...pm.map(s=>flat(I.x1-I.xf,I.w,I.flange,1,T,s*(I.x1+I.xf)/2,0,0,[[s*(D.frame.hx-(I.x1+I.xf)/2),0,2.75]])));
  const lowR=new THREE.Group(),upR=new THREE.Group(),rol=new THREE.Group(),bIso=new THREE.Group(),bDir=new THREE.Group();
  pm.forEach((s,i)=>{const a=rail(),b=rail();a.position.set(0,Y.top,s*I.z);b.rotation.x=Math.PI;b.position.set(0,I.H,s*I.z);if(i)no(a);no(b);lowR.add(a);upR.add(b)});
  fh.forEach(([x,z])=>{lowR.add(by(5,25,1,x,Y.top+I.flange,z),ny(5,x,Y.plate-4,z));bIso.add(by(5,25,-1,x,I.H-I.flange,z),ny(5,x,I.H+D.frame.t,z));bDir.add(by(5,25,1,x,D.frame.t,z),ny(5,x,-D.table.t-4,z))});
  const roll=pm.map(s=>{const g=group('',rod(I.rod/2,I.rodL,mat('#d5d8da',{metalness:.6,roughness:.25}),0,0,0),...pm.map(q=>ring3(I.collar[0]/2,I.rod/2,I.collar[1],ST(),0,0,q*(I.z+I.w/2+1+I.collar[1]/2))),block(.8,.8,I.rodL+.2,RED,0,I.rod/2-.3,0));no(g);rol.add(g);return g});
  lowR.name='low';parts.IS=group('',onT(lowR),group('',upR,bIso),rol);const isoUp=parts.IS.children[1];
  // ── 건물 모형 ── 원점은 받침틀의 아랫면
  const F=D.frame,bm=D.beam,fl=D.floor,k0=k=>F.t+bm.h/2+D.pitch*k,bolts=[D.bolt[0],D.bolt[1],-D.bolt[1]],GR=mat('#7d8790',{metalness:.55,roughness:.4});
  const beams=y=>pm.map(s=>zy(box4(-bm.l/2,y-bm.h/2,bm.l/2,y+bm.h/2),bm.w,MDF,s*(bm.x+bm.w/2),bolts.map(z=>[z,y,2.25])));
  // 보에 나사못으로 고정하는 판(p는 D.frame이나 D.floor, y는 아랫면). 접시머리 자리의 깊이 sk에서 두 층으로 나눈다. 자리는 up이면 윗면, 아니면 아랫면에 있고, 나사못의 머리(90도)는 그 면보다 hy만큼 안쪽에 있다
  const sunk=(p,r,y,up,holes)=>{const at=quad(bm.x+bm.w/2,p.screw[0],(x,z)=>[x,z]),sd=p.screw[1]/2,hr=p.head/2,sk=p.sink/2-sd,hy=p.sink/2-hr,m=(hy+sk)/2,lay=(a,t,q)=>flat(p.w,p.d,t,r,PLY,0,y+a,0,[...holes,...at.map(([x,z])=>[x,z,q])]);
    return[lay(up?p.t-sk:0,sk,p.sink/2),lay(up?0:sk,p.t-sk,sd),...at.map(([x,z])=>no(rod(up?sd:hr,sk-hy,ST(),x,y+(up?p.t-m:m),z,'y',up?hr:sd)))]};
  const bf=group('',...sunk(F,4,0,false,fh.map(([x,z])=>[x,z,2.75])),...beams(k0(0)),bDir);parts.BF=group('',bf);
  const lev=[[],[],[],[]],on=(k,o)=>{lev[k].push(o);return o};
  const bar=(k,first)=>{const g=on(k,new THREE.Group());for(const s of pm){const a=zy(box4(-D.bar.l/2,k0(k)-D.bar.h/2,D.bar.l/2,k0(k)+D.bar.h/2),D.bar.t,O,s*D.cord.x,[...bolts.map(z=>[z,k0(k),2.25]),...pm.map(q=>[q*D.bar.ear,k0(k),D.bar.hole/2])]);if(!first||s<0)no(a);g.add(a);const xo=D.cord.x+D.bar.t/2;bolts.forEach(z=>g.add(bx(4,30,s,s*xo,k0(k),z),nx(4,s*(bm.x-2.6),k0(k),z)))}return g};
  parts.KB=group('',...[0,1,2,3].map(k=>bar(k,!k)));
  const shim=(k,lo)=>on(k,group('',...pm.map(s=>block(D.col.t,D.end,bm.l,'#f4f1e2',s*(D.bx+D.col.t/2),k0(k)+(lo?-1:1)*(D.butt+D.end/2),0))));parts.SM=group('',shim(0,1),shim(3,0));
  parts.FL=group('',...[1,2,3].map(k=>on(k,group('',...sunk(fl,2,k0(k)+bm.h/2,true,pm.map(s=>[0,s*D.plate.at,2.25])),...beams(k0(k))))));
  parts.WT=group('',...[1,2,3].map(k=>on(k,group('',flat(D.plate.w,D.plate.d,D.plate.t,1,GR,0,k0(k)+bm.h/2+fl.t,0,pm.map(s=>[0,s*D.plate.at,2.25])),...pm.map(s=>by(4,k===3?30:20,1,0,k0(k)+bm.h/2+fl.t+D.plate.t,s*D.plate.at)),...pm.map(s=>ny(4,0,k0(k)+bm.h/2-(k===3?D.tmd.block[1]:0)-3.2,s*D.plate.at))))));
  // 기둥: 양 끝은 보에 고정되고 가운데 구간이 S자로 휜다
  const cols=[1,2,3].map(k=>{const y0=k0(k-1)+D.butt,g=new THREE.Group();pm.forEach(s=>pm.forEach(q=>{const geo=new THREE.BoxGeometry(D.col.t,D.col.l,D.col.b,1,28,1),o=mesh(geo,mat('#d9dde0',{metalness:.55,roughness:.3}),0,y0+D.col.l/2,q*D.col.z);o.userData.x=s*(D.bx+D.col.t/2);o.userData.p=geo.attributes.position.array.slice();o.position.x=o.userData.x;g.add(o)}));return g});parts.RU=group('',...cols);
  const bend=(g,a,b)=>g.children.forEach(o=>{const A=o.geometry.attributes.position,p=o.userData.p,d=b-a;o.position.x=o.userData.x+a;for(let i=0;i<A.count;i++){const s=Math.min(1,Math.max(0,(p[i*3+1]+D.h/2)/D.h));A.array[i*3]=p[i*3]+d*s*s*(3-2*s)}A.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();o.geometry.computeBoundingBox()});
  // 대각 줄: 느슨하면 아래로 처지고, 당기면 곧다
  const NS=7,cords=[1,2,3].flatMap(k=>pm.flatMap(q=>pm.map(s=>({k,q,s,seg:Array.from({length:NS},()=>link3(1,s>0?LINE:mat('#e9c400'))),kn:rod(2.6,5,s>0?RED:'#1550a8',0,0,0,'y')}))));
  parts.CO=group('',...cords.flatMap(c=>[...c.seg,c.kn]));
  const L0=D.cord.l+D.cord.slack,sag=(dx,dy,len)=>{const f=d=>{let s=0,p=0;for(let i=1;i<=NS;i++){const u=i/NS,y=4*d*u*(1-u);s+=Math.hypot(dx/NS,dy/NS-(y-p));p=y}return s};if(f(0)>=len)return 0;let a=0,b=160;for(let i=0;i<18;i++){const m=(a+b)/2;f(m)<len?a=m:b=m}return a};
  const setCord=(c,xa,xb,tight)=>{const X=D.cord.x,A=[xa-c.s*X,k0(c.k-1)],E=[xb+c.s*X,k0(c.k)],z=c.q*D.bar.ear,dx=E[0]-A[0],dy=E[1]-A[1],d=tight?0:sag(dx,dy,L0),P=u=>[A[0]+dx*u,A[1]+dy*u-4*d*u*(1-u),z+c.s*c.q*.9*Math.sin(Math.PI*u)];c.seg.forEach((o,i)=>setLink(o,P(i/NS),P((i+1)/NS)));c.kn.position.set(...P(.72));const g=P(.76),h=P(.68);c.kn.rotation.z=Math.atan2(g[1]-h[1],g[0]-h[0])-hp};
  // 동조 질량 감쇠기
  const td=D.tmd,pv=k0(3)-bm.h/2+bm.h-td.block[1],Lt=tune(3).L*1e3;
  parts.HG=group('',on(3,group('',flat(td.block[0],td.block[2],td.block[1],1,T,0,pv,0,[[0,20,2.25],[0,-20,2.25],[0,td.z,1],[0,-td.z,1]]),...pm.map(s=>no(group('',rod(1.5,8,ST(),0,pv+5,s*(td.block[2]/2+1)),block(1.6,9,3,ST(),0,pv+5,s*(td.block[2]/2+6))))))));
  const bob=group('',rod(td.d/2,td.l,GR,0,0,0),...pm.map(s=>ring3(td.d/2+.5,td.d/2,3,LINE,0,0,s*td.z))),str=pm.map(()=>link3(.6,LINE));parts.TD=group('',bob,...str);
  // ── 운동 ── q는 시간(초). dev는 장치, e는 편심, f는 진동수
  const bodies=['BF','RU','KB','SM','FL','WT','CO','HG','TD'].map(r=>parts[r]);let memo='',st;
  const params={dev:'all',e:D.crank.e[1],f:2};
  return{parts,params,floor:-B.t,pose(q,p){
    const iso=p.dev==='iso'||p.dev==='all',key=[p.dev,p.e,p.f].join();if(key!==memo){memo=key;const r=respond(3,p.dev==='all'?'iso':p.dev,p.f,p.e);st={r,k:Math.min(1,D.drift/Math.max(1e-6,r.drift))}}
    const th=hp+TAU*p.f*q,ramp=Math.min(1,q/1.2),c=Math.cos(th),s=Math.sin(th),big=p.e===C.e[1],{r,k}=st,re=u=>(u[0]*c-u[1]*s)*1e3*ramp*k;
    d5.visible=big;d1.visible=!big;spare.children[0].visible=big;spare.children[1].visible=!big;turn.forEach(g=>{g.position.x=C.x;g.rotation.z=th});spin.rotation.z=th;
    const cx=C.x+p.e*c,cyy=C.y+p.e*s,X=cx-Math.sqrt(C.L**2-(p.e*s)**2)-pin;mv.forEach(o=>o.position.x=X);
    rodG.position.set(pin+X,C.y,0);rodG.rotation.z=Math.atan2(cyy-C.y,cx-pin-X);
    const ub=iso?re(r.u[0]):0,fx=[X+ub,...[0,1,2].map(i=>X+re(r.u[r.S.i0+i]))],ro=I.R-I.rod/2,lift=ro-Math.sqrt(ro*ro-(ub/2)**2),y0=Y.top+(iso?I.H+2*lift:0);
    parts.IS.visible=iso;isoUp.position.set(X+ub,Y.top+2*lift,0);roll.forEach((g,i)=>{g.position.set(X+ub/2+pm[i]*I.x,Y.top+I.bot+I.rod/2+lift,0);g.rotation.z=-ub/2/(I.rod/2)});
    bDir.visible=!iso;bodies.forEach(o=>o.position.y=y0);bf.position.x=fx[0];lev.forEach((l,k)=>l.forEach(o=>o.position.x=fx[k]));cols.forEach((g,i)=>bend(g,fx[i],fx[i+1]));cords.forEach(o=>setCord(o,fx[o.k-1],fx[o.k],p.dev==='brace'));
    const td_=p.dev==='tmd'?re([r.u[3][0]-r.u[2][0],r.u[3][1]-r.u[2][1]]):0,by_=pv-Math.sqrt(Lt*Lt-Math.min(td_*td_,900));bob.position.set(fx[3]+td_,by_,0);str.forEach((o,i)=>setLink(o,[fx[3],pv,pm[i]*td.z],[fx[3]+td_,by_,pm[i]*td.z]))}};
}
