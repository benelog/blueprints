// 인공위성 자세 제어 실험대의 3D 모형. 책상이 y=0이고 몸체 좌표 r, f가 x, z다. 앞(+z)에서 보아 오른쪽(+x)이 몸체의 왼쪽이다. 회전축은 x=z=0이다.
// 3D의 움직임은 시뮬레이션의 기록이다: 90° 회전 뒤 정지, 각운동량을 덜어낸 다음 −90° 회전
let runLog=null;const satRun=()=>runLog??=(()=>{const a=slew({target:t=>t<9?90:0,T:18}).log;let w=0;return a.map(z=>({...z,wh:w+=z.r*RPM*CTRL.DT}))})();
function satBuild(){
  const hp=Math.PI/2,P=D.plate,Y=D.y,parts={},bodies=[],O='#e9a21b',K='#22211a',GOLD=mat('#d9b64a',METAL),WOOD=mat('#d8b98a',{roughness:.9}),TIN=mat('#b9babb',METAL),BLUE='#1f5fb8';
  const at=(o,r,y,f)=>{o.position.set(r,y,f);return o},no=o=>{o.traverse(q=>q.userData.nostl=1);return o},cable=(p,r,m)=>tube(p.map(q=>V3(...q)),r,m);
  const body=(ref,...o)=>{const g=group('',...o);bodies.push(g);parts[ref]=g;return g};
  const vb=(d,l,r,y,f,up=1)=>{const b=bolt3(d,l);b.rotation.x=-hp*up;return at(b,r,y,f)},vn=(d,r,y,f)=>{const n=nut3(d);n.rotation.x=hp;return at(n,r,y,f)};
  const flat=(d,l,r,y,f)=>at(group('',rod(d/2,l,STEEL(),0,-l/2,0,'y'),rod(d*.95,d*.55,STEEL(),0,-d*.275+.02,0,'y',d*.5)),r,y,f); // 접시머리: 윗면이 y
  const rect=(s,w,h)=>{s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s};
  // ── 판 ── 도형의 y가 −f인 판을 눕힌다. y는 아랫면
  const lay=(s,t,m,y)=>{const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:24}),o=mesh(g,m);o.rotation.x=-hp;o.position.y=y;return o};
  const slot=([r,f,a,b])=>{const h=new THREE.Path();h.moveTo(r-a/2,-f-b/2);h.lineTo(r-a/2,-f+b/2);h.lineTo(r+a/2,-f+b/2);h.lineTo(r+a/2,-f-b/2);h.closePath();return h};
  const plate4=(i,m,y)=>{const s=roundRect(P.w,P.w,P.R);s.holes=[...D.holes[i].map(([r,f,d])=>circleHole(r,-f,d/2)),...D.slots[i].map(slot)];return lay(s,P.t,m,y)};
  const hollow=(ro,ri,h,m,y)=>{const o=ring3(ro,ri,h,m,0,y+h/2,0);o.rotation.x=hp;return o}; // 세운 고리. y는 아랫면
  // ── 회전대 ──
  {const s=roundRect(D.base.w,D.base.w,8);s.holes=[circleHole(0,0,4.1)];const c=label3('',2*98,2*98,{draw(x,X){const k=X/196,o=X/2;x.fillStyle='#fdfdfb';x.beginPath();x.arc(o,o,D.dial.ro*k,0,7);x.arc(o,o,20*k,0,7,true);x.fill();x.strokeStyle='#17160f';x.fillStyle='#17160f';x.textAlign='center';x.textBaseline='middle';
    for(let a=0;a<360;a+=5){const u=a*DEG,L=a%30===0?12:a%10===0?8:5,q=r=>[o+Math.sin(u)*r*k,o+Math.cos(u)*r*k];x.lineWidth=(a%30===0?.9:.45)*k;x.beginPath();x.moveTo(...q(D.dial.ri));x.lineTo(...q(D.dial.ri+L));x.stroke();if(a%30===0){x.save();x.translate(...q(D.dial.ri+20));x.rotate(-u);x.font=`bold ${7*k}px sans-serif`;x.fillText(a,0,0);x.restore()}}}});
   c.rotation.x=-hp;c.castShadow=false;c.material.transparent=true;c.position.y=Y.top+.15;
   parts.BS=group('',lay(s,D.base.t,WOOD,Y.base),c,...[1,-1].flatMap(a=>[1,-1].map(b=>rod(9,D.base.foot,K,a*D.base.fr,D.base.foot/2,b*D.base.fr,'y',7))));}
  {const A=D.ax,hex=(af,h,y)=>rod(af/Math.sqrt(3),h,STEEL(),0,y+h/2,0,'y',af/Math.sqrt(3),6);
   parts.AX=group('',rod(4,A.len,STEEL(),0,Y.head+A.len/2,0,'y'),hex(13,A.head,Y.head-A.head),hollow(8,4.2,A.wash[1],TIN,Y.head),hollow(8,4.2,A.wash[1],TIN,Y.top),hex(13,A.nut[1],Y.nut));}
  {const R=D.ring,r=(h,y)=>hollow(R.D/2,R.d/2,h,O,y),b=r(R.h[1],Y.r2);parts.SR=group('',b,r(R.h[0],Y.r1),r(R.h[0],Y.r3));}
  parts.BR=group('',...[Y.b1,Y.b2].map(y=>{const b=bearing3(8,22,7);b.rotation.x=hp;return at(b,0,y+3.5,0)}));
  {const H=D.hub,y0=Y.hub,pr=[[H.bore/2+.05,0],[H.r,0],[H.r,H.h-H.ft],[H.fr,H.h-H.ft],[H.fr,H.h],[H.bore/2+.05,H.h],[H.bore/2+.05,D.brg.w+H.ledge],[H.lip/2,D.brg.w+H.ledge],[H.lip/2,D.brg.w],[H.bore/2+.05,D.brg.w],[H.bore/2+.05,0]].map(p=>new THREE.Vector2(...p));
   // 플랜지는 구멍이 있는 고리, 몸통은 회전체로 나눠 만든다
   const s=new THREE.Shape();s.absarc(0,0,H.fr,0,TAU);const h=H.hole*Math.SQRT1_2;s.holes=[circleHole(0,0,H.bore/2+.05),...[1,-1].flatMap(a=>[1,-1].map(b=>circleHole(a*h,b*h,1.6)))];
   const low=[[H.bore/2+.05,0],[H.r,0],[H.r,H.h-H.ft],[H.bore/2+.05,H.h-H.ft],[H.bore/2+.05,D.brg.w+H.ledge],[H.lip/2,D.brg.w+H.ledge],[H.lip/2,D.brg.w],[H.bore/2+.05,D.brg.w],[H.bore/2+.05,0]].map(p=>new THREE.Vector2(...p));
   body('HU',at(mesh(new THREE.LatheGeometry(low,48),O),0,y0,0),lay(s,H.ft,O,y0+H.h-H.ft),no(rod(13/Math.sqrt(3),D.ax.lock[1],STEEL(),0,Y.lock+D.ax.lock[1]/2,0,'y',13/Math.sqrt(3),6)));}
  // ── 제어 칸 ──
  {const h=D.hub.hole*Math.SQRT1_2;body('P1',plate4(0,WOOD,Y.p1),...[1,-1].flatMap(a=>[1,-1].flatMap(b=>[flat(3,12,a*h,Y.p1+P.t,b*h),vn(3,a*h,Y.p1-D.hub.ft-1.2,b*h)])));}
  {const p=D.pt,s=new THREE.Shape(),y=Y.p1;[[p.f[0],0],[p.f[1],0],[p.f[1],-(y-p.y-3)],[p.tip,-(y-p.y)],[p.f[1]-p.t,-(y-p.y)],[p.f[1]-p.t,-p.t],[p.f[0],-p.t]].forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();
   const g=new THREE.ExtrudeGeometry(s,{depth:p.w,bevelEnabled:false});g.translate(0,0,-p.w/2);const o=mesh(g,'#e0241c');o.rotation.y=-hp;o.position.y=y;body('PT',o,...[1,-1].flatMap(a=>[no(vb(3,10,a*p.hole[0],y+P.t,p.hole[1])),no(vn(3,a*p.hole[0],y-p.t-1.2,p.hole[1]))]));}
  // 브레드보드: 1열이 왼쪽, a줄이 뒤쪽
  const B=D.bb,by=Y.p1+P.t,bt=by+B.h,hx=c=>(c-15.5)*2.54,ROW={'T+':-24.2,'T-':-21.7,a:-13.97,b:-11.43,c:-8.89,d:-6.35,e:-3.81,f:3.81,g:6.35,h:8.89,i:11.43,j:13.97,'B+':21.7,'B-':24.2},H=(h,y=0)=>{const m=h.match(/^(T[+-]|B[+-]|[a-j])(\d+)$/);return[hx(+m[2]),bt+y,ROW[m[1]]]};
  {const face=label3('',B.w,B.l,{draw(x,X,Z){const k=X/B.w;x.fillStyle='#f4f1e6';x.fillRect(0,0,X,Z);x.fillStyle='#d6d1be';x.fillRect(0,Z/2-1.6*k,X,3.2*k);x.fillStyle='#6d6a5c';for(const r in ROW)for(let c=1;c<=30;c++)x.fillRect((hx(c)+B.w/2-.45)*k,(ROW[r]+B.l/2-.45)*k,.9*k,.9*k);x.fillStyle='#d3271f';x.fillRect(2*k,1.6*k,X-4*k,.4*k);x.fillRect(2*k,(B.l/2+20)*k,X-4*k,.4*k);x.fillStyle='#1550a8';x.fillRect(2*k,(B.l/2-19.8)*k,X-4*k,.4*k);x.fillRect(2*k,Z-1.8*k,X-4*k,.4*k)}});
   face.rotation.x=-hp;face.position.y=bt+.05;face.castShadow=false;const o=[at(block(B.w,B.h,B.l,'#efece0',0,0,0),0,by+B.h/2,0),face];
   const mod=(r,w,l,c)=>{const d=DUO[r],x=(hx(d.c0)+hx(d.c0+d.up.length-1))/2,z=(ROW.c+ROW.g)/2;o.push(at(block(w,1.6,l,c,0,0,0),x,bt+3.3,z));d.up.forEach((_,i)=>[ROW.c,ROW.g].forEach(f=>o.push(rod(.8,2.5,K,hx(d.c0+i),bt+1.25,f,'y'),rod(.35,1.6,GOLD,hx(d.c0+i),bt+4.6,f,'y'))));return[x,z]};
   const[nx,nz]=mod('UN',43.2,17.8,'#12606a');o.push(block(7.5,3.9,7.6,TIN,nx-20.5,bt+6,nz),block(7,1,7,K,nx+2,bt+4.6,nz),block(5.2,1,5.2,K,nx-9,bt+4.6,nz),block(3.4,1.8,3.4,'#e8e5d5',nx+9.5,bt+4.9,nz));const[ux,uz]=mod('U1',20.3,17.8,'#a3231c');o.push(block(8,1.4,6,K,ux,bt+4.8,uz));
   for(const c of LAYOUT){if(c.k==='wire'){const a=H(c.p[0]),b=H(c.p[1]),z=c.via?-18-LAYOUT.filter(q=>q.via).indexOf(c)*1.3:0,y=bt+3;o.push(cable(c.via?[a,[a[0],y,a[2]],[a[0]+2,y+2,z],[b[0]-2,y+2,z],[b[0],y,b[2]],b]:[a,[a[0],y,a[2]],[(a[0]+b[0])/2,y+(Math.hypot(a[0]-b[0],a[2]-b[2])>30?10:1),(a[2]+b[2])/2],[b[0],y,b[2]],b],.6,c.c))}
     if(['res','cap','elec'].includes(c.k)){const[a,b]=Object.values(c.p).map(h=>H(h)),m=[(a[0]+b[0])/2,bt,(a[2]+b[2])/2],p=COMP.find(q=>q.ref===c.ref),h=c.k==='elec'?1:c.k==='cap'?4:2.6;o.push(cable([a,[a[0],bt+h,a[2]],[b[0],bt+h,b[2]],b],.3,TIN));
       if(c.k==='res'){const g=group('',rod(1.15,6.3,'#ecd3a0',0,0,0,'x'),...p.b.map((q,i)=>rod(1.22,.6,q,[-2.3,-1.2,0,2][i],0,0,'x')));g.rotation.y=Math.atan2(-(b[2]-a[2]),b[0]-a[0]);o.push(at(g,m[0],bt+h,m[2]))}
       else if(c.k==='cap')o.push(at(rod(2.8,2.4,p.col||'#e08a1e',0,0,0),m[0],bt+h+1,m[2]));else o.push(at(group('',rod(4,11.5,BLUE,0,6.5,0,'y'),rod(3.5,.3,TIN,0,12.4,0,'y')),m[0],bt,m[2]))}}
   body('BB',...o);}
  // ── 지지봉 ──
  {const S=D.post,ref=['PB','PC','PC','PD'],o={PB:[],PC:[],PD:[]},Z=[[Y.p1+P.t,S.a],[Y.p2+P.t,S.b[0]],[Y.p2+P.t+S.b[0],S.b[1]],[Y.p3+P.t,S.c]];for(const a of[1,-1])for(const b of[1,-1]){const r=a*S.p,f=b*S.p;o.PB.push(vb(3,8,r,Y.p1,f,-1));Z.forEach(([y,h],i)=>o[ref[i]].push(rod(S.af/Math.sqrt(3),h,BRASS(),r,y+h/2,f,'y',S.af/Math.sqrt(3),6),rod(1.5,S.stud-.4,BRASS(),r,y+h+S.stud/2-.2,f,'y')))}for(const k in o)body(k,...o[k])}
  // ── 전원과 센서 칸 ──
  body('P2',plate4(1,WOOD,Y.p2));const top=Y.p2+P.t;
  {const U=D.imu,y=top+U.sp;body('IM',at(group('',block(U.w,U.t,U.l,'#17324f',0,U.t/2,0),block(4,.9,4,K,0,U.t+.45,0),block(4,2.9,6,'#f4f1e2',10.2,U.t+1.45,0),block(4,2.9,6,'#f4f1e2',-10.2,U.t+1.45,0),...Array.from({length:6},(_,i)=>rod(.9,.3,GOLD,(i-2.5)*2.54,U.t+.1,-U.hole[1],'y'))),0,y,U.f),
    ...[1,-1].flatMap(p=>[1,-1].flatMap(q=>{const r=p*U.hole[0],f=U.f+q*U.hole[1];return[rod(2.2,U.sp,'#f4f1e2',r,top+U.sp/2,f,'y',2.2,6),vb(2.5,12,r,Y.p2,f,-1),vn(2.5,r,y+U.t+1,f)]})))}
  // 옆판: 도형의 가로가 f, 세로가 y. 두께의 가운데가 x=0
  const S=D.side,panel=holes=>{const s=new THREE.Shape(),w=S.w/2,T=P.t,p=[[-w,0]];for(const c of[-S.tp,S.tp])p.push([c-S.tab/2,0],[c-S.tab/2,-T],[c+S.tab/2,-T],[c+S.tab/2,0]);p.push([w,0],[w,S.h]);for(const c of[S.tp,-S.tp])p.push([c+S.tab/2,S.h],[c+S.tab/2,S.h+T],[c-S.tab/2,S.h+T],[c-S.tab/2,S.h]);p.push([-w,S.h]);p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));s.closePath();s.holes=holes.map(([x,y,d])=>circleHole(x,y,d/2));const g=new THREE.ExtrudeGeometry(s,{depth:S.t,bevelEnabled:false,curveSegments:20});g.translate(0,0,-S.t/2);return mesh(g,WOOD)};
  body('SP',...[1,-1].map(q=>{const o=panel([]);o.rotation.y=hp;return at(o,q*S.p,top,0)}));
  body('BT',...[1,-1].map(q=>{const b=D.bat,g=group('',block(2,b.h,b.w,K,q*(b.t/2-1),b.h/2,0),block(b.t,2,b.w,K,0,1,0),block(b.t,2,b.w,K,0,b.h-1,0));for(let i=0;i<4;i++){const z=(i-1.5)*14.2,u=i%2?1:-1;g.add(rod(6.95,50,'#eef0f2',-q*1,b.h/2,z,'y'),rod(6.97,12,'#1550a8',-q*1,b.h/2+u*18,z,'y'),rod(2.6,1.4,STEEL(),-q*1,b.h/2+u*25.6,z,'y'))}return at(g,q*(S.p-S.t/2-b.t/2),top+2,0)}));
  // 조작판: 바깥(뒤)에서 보면 좌우가 바뀐다. LED는 판에 끼운다
  const cz=-S.p,out=cz-S.t/2,sx=v=>-v;
  {const h=[D.sw,D.b1,D.b2].map(q=>[sx(q.x),q.y,q.d]).concat([1,-1].map(q=>[q*D.led.x,D.led.y,D.led.d])),o=panel(h);body('CP',at(o,0,top,cz),...[['#1d9a55',-1],['#e02a24',1]].map(([c,q])=>at(group('',rod(2.5,8,c,0,0,-1),rod(2.9,1,c,0,0,2.6)),sx(q*D.led.x),top+D.led.y,cz-1)));}
  {const x=sx(D.sw.x),y=top+D.sw.y,l=rod(1.2,9,STEEL(),0,3,-10,'z',1.5);l.rotation.x+=-.3;body('SW',at(group('',block(8,13.2,10,BLUE,0,0,S.t/2+5.1),rod(2.9,9,TIN,0,0,-S.t/2-3),ring3(4.4,3,2,STEEL(),0,0,-S.t/2-1.2),l,...[-4.7,0,4.7].map(q=>block(2,.8,4,GOLD,0,q,S.t/2+12))),x,y,cz));}
  body('S1',...[D.b1,D.b2].map((q,i)=>at(group('',rod(3.4,18,K,0,0,8),rod(5,2,K,0,0,-S.t/2-1),rod(3,4,i?'#e9c400':'#c8201c',0,0,-S.t/2-4),ring3(5,3.5,2,STEEL(),0,0,S.t/2+1.2),...[1.6,-1.6].map(z=>block(1.6,.5,4,GOLD,z,0,19))),sx(q.x),top+q.y,cz)));
  // ── 모터와 휠 칸 ──
  const pt=Y.p3+P.t;body('P3',plate4(2,WOOD,Y.p3));
  {const M=D.mot,y=Y.p3,C=['#c8201c',K,'#1d9a55','#1550a8','#d9b400','#efece0'];body('M1',rod(M.d/2,M.L,mat('#c9ccd0',METAL),0,y-M.L/2,0,'y'),rod(12.2,M.can,mat('#8f8a80',METAL),0,y-M.L-M.can/2,0,'y'),rod(M.d/2,M.enc,K,0,y-M.L-M.can-M.enc/2,0,'y'),rod(M.boss[0]/2,M.boss[1],GOLD,0,y+M.boss[1]/2,0,'y'),rod(2,M.shaft[1],STEEL(),0,y+M.shaft[1]/2,0,'y'),flat(3,8,0,pt,M.hole),flat(3,8,0,pt,-M.hole),
    ...C.map((c,i)=>{const u=(i-2.5)*2.2,g=[[22,'j'],[23,'j'],[16,'T-'],[20,'B+'],[11,'b'],[10,'b']][i===0?1:i===1?0:i],e=H(g[1]+g[0]),L=D.wire[i<3?1:0];return cable([[u,Y.mot+11,-9],[u,Y.mot+11,-17],[L[0]+u*.6,Y.mot+3,-27],[L[0]+u*.6,Y.p2+1,L[1]],[L[0]*.8+u*.6,Y.p2-6,L[1]+4],[e[0],bt+12,e[2]-(e[2]>0?4:2)],e],.6,c)}));}
  const wheelG=[];
  {const h=D.hb,s=new THREE.Shape();s.absarc(0,0,h.r,0,TAU);s.holes=[circleHole(0,0,2),...[0,1,2,3].map(i=>circleHole(h.pc*Math.cos(i*hp),h.pc*Math.sin(i*hp),1.3))];const g=group('',lay(s,h.h,mat('#c3c6c8',METAL),Y.hb));wheelG.push(g);parts.HB=group('',g);}
  {const w=D.whl,b=D.bolt6,y=Y.wh,rim=new THREE.Shape();rim.absarc(0,0,w.r,0,TAU);rim.holes=[circleHole(0,0,w.rib),...Array.from({length:w.n},(_,i)=>circleHole(w.pc*Math.cos(i*TAU/w.n),w.pc*Math.sin(i*TAU/w.n),3.2))];
   const disc=(ro,h)=>{const s=new THREE.Shape();s.absarc(0,0,ro,0,TAU);s.holes=[circleHole(0,0,w.bore),...[0,1,2,3].map(i=>circleHole(D.hb.pc*Math.cos(i*hp),D.hb.pc*Math.sin(i*hp),1.7))];return lay(s,h,O,y)};
   const mark=block(3,.3,12,'#e0241c',0,y+w.t+.1,-w.pc+0);mark.position.set(w.pc*Math.cos(TAU/16),y+w.t+.15,w.pc*Math.sin(TAU/16));mark.rotation.y=-TAU/16+hp;
   const g=group('',lay(rim,w.t,O,y),disc(w.rib+.02,w.web),disc(12,w.t),no(mark),...[0,1,2,3].map(i=>no(vb(3,10,D.hb.pc*Math.cos(i*hp),y+w.t,D.hb.pc*Math.sin(i*hp)))),
     ...Array.from({length:w.n},(_,i)=>{const r=w.pc*Math.cos(i*TAU/w.n),f=w.pc*Math.sin(i*TAU/w.n),q=b.af/Math.sqrt(3);return no(group('',rod(3,b.l,STEEL(),r,y+b.l/2,f,'y'),rod(q,b.head,STEEL(),r,y-b.head/2,f,'y',q,6),rod(q,b.nut,mat('#e2e4e6',METAL),r,y+w.t+b.nut/2,f,'y',q,6)))}));wheelG.push(g);parts.WH=group('',g);}
  {const g=D.gd,q=D.post.p,ear=s=>{const e=new THREE.Shape(),a=Math.PI/4,c=Math.SQRT1_2,m=g.ro-1,n=q*Math.SQRT2;// 덮개의 바깥면에서 지지봉까지 잇는 귀
     const pt=(u,v)=>[u*c-v*c,u*c+v*c];[[m,-g.ear],[n,-g.ear]].forEach((p,i)=>{const[x,y]=pt(...p);i?e.lineTo(x,y):e.moveTo(x,y)});for(let i=-4;i<=4;i++){const[x,y]=pt(n+g.ear*Math.cos(i*hp/4),g.ear*Math.sin(i*hp/4));e.lineTo(x,y)}{const[x,y]=pt(m,g.ear);e.lineTo(x,y)}e.closePath();e.holes=[circleHole(q,q,3.5)];const o=lay(e,g.et,'#3f6fb5',0);if(s<0)o.rotation.z=Math.PI;const w=group('',o);w.scale.z=1;return w};
   const e1=ear(1),e2=ear(-1);const k=group('',e1,e2);k.rotation.y=-hp;k.position.y=pt;body('GD',hollow(g.ro,g.ri,g.h,'#3f6fb5',pt),k);}
  // ── 위 판과 빛 센서 ──
  const ACR=new THREE.MeshStandardMaterial({color:'#bfe3ee',transparent:true,opacity:.3,roughness:.1,depthWrite:false});
  {const p=plate4(3,ACR,Y.p4);p.castShadow=false;body('P4',p,...[1,-1].flatMap(a=>[1,-1].map(b=>vn(3,a*D.post.p,Y.end+1.2,b*D.post.p))));}
  const EY=D.eye,DIR=[[0,0],[1,-hp],[2,Math.PI],[3,hp]]; // 앞, 오른쪽, 뒤, 왼쪽
  {const make=()=>group('',...[[EY.hole,EY.deep,EY.d/2-EY.deep],[EY.lead,EY.d-EY.deep,-EY.d/2]].map(([d,l,z])=>{const s=rect(new THREE.Shape(),EY.w,EY.h);s.holes=[circleHole(0,EY.z-EY.h/2,d/2)];return at(mesh(new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false,curveSegments:20}),O),0,EY.h/2,z)}));
   body('LD',...DIR.map(([i,a])=>{const h=make();if(i)no(h);const g=group('',h,no(rod(2.5,2,'#c98a4b',0,EY.z,EY.d/2-1.2)),no(block(3.4,.5,.3,'#7a2a1a',0,EY.z+.8,EY.d/2-.1)),no(block(3.4,.5,.3,'#7a2a1a',0,EY.z-.8,EY.d/2-.1)),no(vb(3,8,0,-P.t,EY.p-D.plate.w/2+EY.d/2,-1)));g.rotation.y=a;const r=P.w/2-EY.d/2;return at(g,Math.sin(a)*r,Y.end,Math.cos(a)*r)}));}
  // ── 배선 ──
  {const w=[],U=D.up.p,J=['#1550a8','#1d9a55','#8a4fb5','#c9860a'],ye=Y.end+EY.z,bk=P.w/2-EY.d-1;
   // 빛 센서: 신호선은 가까운 모서리의 구멍으로 내려간다. 5V는 네 센서를 차례로 잇는다
   const eye=[[1.7,bk],[-bk,1.7],[-1.7,-bk],[bk,-1.7]],c5=[[-1.7,bk],[-bk,-1.7],[1.7,-bk],[bk,1.7]];
   eye.forEach(([r,f],i)=>{const q=i>1?[U,-U]:[-U,U],k=(i%2?.9:-.9),L=D.wire[q[0]>0?1:0],e=H('h'+(4+i)),front=q[1]>0;
     w.push(cable([[r,ye,f],[r*.94,ye-3,f*.94],[r*.6+q[0]*.4,Y.end+2,f*.6+q[1]*.4],[q[0]+k,Y.end+1,q[1]],[q[0]+k,Y.p3-1,q[1]],[q[0]*.98+k,Y.p3-20,front?38:-38],...(front?[[-40+k,top+34,41],[-40+k,top+8,41],[-47+k,top-4,40],[-46+k,bt+14,30]]:[[36+k,top+20,-37],[L[0]+k,top+4,L[1]],[L[0]+k,Y.p2-3,L[1]],[L[0]+k*2,bt+12,-18]]),[e[0]+2,bt+12,e[2]+2],e],.55,J[i]))});
   for(const[a,b]of[[0,1],[1,2],[2,3]]){const p=c5[a],q=c5[b];w.push(cable([[p[0],ye,p[1]],[p[0]*.9,Y.end+3,p[1]*.9],[(p[0]+q[0])*.52,Y.end+1.5,(p[1]+q[1])*.52],[q[0]*.9,Y.end+3,q[1]*.9],[q[0],ye,q[1]]],.5,'#c8201c'))}
   {const p=c5[0],e=H('B+2');w.push(cable([[p[0],ye,p[1]],[-12,Y.end+3,p[1]*.96],[-U,Y.end+1.4,U-1.2],[-U,Y.p3-1,U-1.2],[-38,Y.p3-20,37],[-41,top+34,39.5],[-41,top+8,39.5],[-47,top-4,38],[-46,bt+13,28],[e[0],bt+8,e[2]+2],e],.5,'#c8201c'))}
   // 관성 측정 장치의 전선 네 가닥
   [['B+16','#c8201c'],['T-18',K],['j9','#8a4fb5'],['j8','#1f7a86']].forEach(([h,c],i)=>{const x=(2.5-[0,2,3,4][i])*-2.54,e=H(h),L=D.wire[2];w.push(cable([[x,top+D.imu.sp+1.6,D.imu.f-D.imu.hole[1]],[x+2,top+13,D.imu.f-9],[L[0]-3+i,top+9,22],[L[0]-2+i*1.3,top+3,L[1]],[L[0]-2+i*1.3,Y.p2-3,L[1]],[(L[0]+e[0])/2,bt+14,(L[1]+e[2])/2],[e[0],bt+8,e[2]+1.5],e],.55,c))});
   // 전지: 두 홀더를 직렬로 잇고 스위치를 지난다
   const in1=S.p-S.t/2-D.bat.t,yb=top+D.bat.h;w.push(cable([[in1+6,yb+1.5,-20],[in1,yb+3.4,-26],[10,yb+3.6,-30],[-10,yb+3.6,-30],[-in1,yb+3.4,-26],[-in1-6,yb+1.5,-20]],.8,K),
     cable([[-in1-5,yb+1.5,-10],[-in1+4,yb+3,-18],[-20,top+50,-24],[-26,top+16,-28],[-26,top+2,-33],[-26,Y.p2-4,-32],[H('T-25')[0]-30,bt+13,-26],[H('T-25')[0],bt+9,-23],H('T-25')],.8,K));
   const s0=sx(D.sw.x);w.push(cable([[in1+5,yb+1.5,-10],[in1-2,yb+2.5,-20],[s0,top+D.sw.y+9,-29],[s0,top+D.sw.y+4.7,cz+S.t/2+14]],.8,'#c8201c'),cable([[s0,top+D.sw.y,cz+S.t/2+14],[s0+1,top+30,-28],[26,top+8,-31],[25,Y.p2+1,-33],[27,Y.p2-5,-28],[H('j28')[0]+3,bt+15,-4],[H('j28')[0],bt+9,12],H('j28')],.8,'#e08a1a'));
   // 버튼과 LED
   [[sx(0)+1.6,D.b1.y,19,'b9','#7a5230'],[sx(D.b2.x)+1.6,D.b2.y,19,'b8','#5b6b7a'],[sx(0)-1.6,D.b1.y,19,'T-14',K],[sx(-D.led.x),D.led.y,4,'b3','#1d9a55'],[sx(-D.led.x)+1.4,D.led.y,4,'a27','#8b8b86'],[sx(D.led.x),D.led.y,4,'b2','#e02a24'],[sx(D.led.x)+1.4,D.led.y,4,'a29','#b5566b']].forEach(([x,y,d,h,c],i)=>{const e=H(h),L=D.wire[e[0]>0?1:0],k=(i-3)*1.2;w.push(cable([[x,top+y,cz+S.t/2+d],[x+(L[0]-x)*.4,top+y*.5+3,-27],[L[0]+k,top+4,L[1]+1],[L[0]+k,Y.p2-3,L[1]+1],[e[0]*.5+(L[0]+k)*.5,bt+15,-27],[e[0],bt+10,e[2]-2],e],.5,c))});
   w.push(cable([[sx(0)-1.6,top+D.b1.y,cz+S.t/2+19],[-11,top+D.b1.y+3,cz+S.t/2+21],[sx(D.b2.x)-1.6,top+D.b2.y,cz+S.t/2+19]],.5,K));
   body('WR',...w);}
  // ── 램프 ── 작동할 때만 보이는 목표 방향의 표시
  const goal=group('',(o=>{o.rotation.x=-hp;return o})(mesh(new THREE.ConeGeometry(7,20,3),new THREE.MeshStandardMaterial({color:'#1550a8',transparent:true,opacity:.8}),0,Y.top+4,D.dial.ro-12)));goal.visible=false;
  return{parts,extra:goal,params:{},floor:0,pose(q){goal.visible=q>0;let a=0,w=0;if(q>0){const L=satRun(),z=L[Math.floor(q/CTRL.DT)%L.length];a=z.a*DEG;w=z.wh;goal.rotation.y=z.tg*DEG}
    for(const b of bodies)b.rotation.y=a;for(const o of['HB','WH'])parts[o].rotation.y=a;for(const g of wheelG)g.rotation.y=w}};
}
// 회로 부품 하나의 모형. 부품 목록의 그림에 쓴다
function compArt(c){const w=(p,m=mat('#b9babb',METAL))=>tube(p.map(q=>V3(...q)),.3,m),K='#22211a',r=c.ref;
  if(DUO[r]){const d=DUO[r],n=d.up.length,L=n===15?43.2:20.3,g=group('',block(L,1.6,17.8,r==='UN'?'#12606a':'#a3231c',0,0,0));for(let i=0;i<n;i++)for(const z of[-7.62,7.62])g.add(rod(.32,11,mat('#d9b64a',METAL),(i-(n-1)/2)*2.54,-4,z,'y'),block(2.4,2.4,2.4,K,(i-(n-1)/2)*2.54,-2,z));if(r==='UN')g.add(block(7.5,3.9,7.6,mat('#c3c6c8',METAL),-20.5,2.7,0),block(7,1,7,K,2,1.3,0),block(5.2,1,5.2,K,-9,1.3,0),block(3.4,1.8,3.4,'#e8e5d5',9.5,1.6,0));else g.add(block(8,1.4,6,K,0,1.4,0));return g}
  if(c.b)return group('',rod(1.15,6.3,'#ecd3a0',0,0,0,'x'),...c.b.map((q,i)=>rod(1.22,.6,q,[-2.3,-1.2,0,2][i],0,0,'x')),w([[-12,0,0],[-3,0,0]]),w([[3,0,0],[12,0,0]]));
  if(/^LED/.test(r))return group('',rod(2.5,6,c.col||'#e02a24',0,3,0,'y'),mesh(new THREE.SphereGeometry(2.5,24,12),c.col||'#e02a24',0,6,0),rod(2.9,1,c.col||'#e02a24',0,.5,0,'y'),w([[-1.27,0,0],[-1.27,-16,0]]),w([[1.27,0,0],[1.27,-13,0]]));
  if(r==='C1')return group('',rod(4,11.5,'#1f5fb8',0,6,0,'y'),rod(3.5,.3,mat('#c9ccd0',METAL),0,11.9,0,'y'),w([[-1.7,0,0],[-1.7,-12,0]]),w([[1.7,0,0],[1.7,-9,0]]));
  return group('',rod(r==='F1'?4.5:2.6,2.4,c.col||'#e08a1e',0,r==='F1'?4:2.6,0),w([[-2.5,1,0],[-2.5,-10,0]]),w([[2.5,1,0],[2.5,-10,0]]))}
