// 태양열 조리기의 3D 모형. x는 좌우, y는 위, z는 앞(태양 쪽)이다. 경사면의 부품은 data.js의 (s, n) 좌표로 놓는다.
function cookerBuild(){
  const PLY='#e3c794',PLY6='#ecd7ae',PINE='#cfa468',WOOL='#c4b86c',ALU=mat('#cdd3d8',METAL),BLACK=mat('#1c1b1a',{roughness:.85}),RUB='#c8472f',GLASS=mat('#a9dbe0',{transparent:true,opacity:.24,roughness:.08,depthWrite:false}),FILM=mat('#e4eef6',{metalness:.35,roughness:.12});
  const parts={},I=D.in,o=D.out,N=D.n,hw=I.w/2,rad=Math.PI/180,E=D.lid.s0,F=D.lid.s1;
  // 옆에서 본 다각형 [[z,y],...]을 x0~x1로 늘인 입체
  const prism=(P,x0,x1,m)=>{const g=new THREE.ExtrudeGeometry(shapeOf(P),{depth:x1-x0,bevelEnabled:false}),e=mesh(g,m,x1,0,0);e.rotation.y=-Math.PI/2;return e};
  const box=(x0,x1,y0,y1,z0,z1,m)=>block(x1-x0,y1-y0,z1-z0,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  // 경사면 좌표계. 안쪽에서는 x, y=−s, z=n이다
  const slope=(...c)=>{const g=group('',...c);g.position.set(0,I.hr,0);g.rotation.x=(D.beta-90)*rad;return g};
  const sbox=(x0,x1,s0,s1,n0,n1,m)=>block(x1-x0,s1-s0,n1-n0,m,(x0+x1)/2,-(s0+s1)/2,(n0+n1)/2);
  // 가운데가 뚫린 판. 바깥 [x,s0,s1], 구멍 [x,s0,s1]
  const ringS=([a,s0,s1],[b,t0,t1],n0,n1,m)=>{const R=(x,p,q)=>[[-x,-q],[x,-q],[x,-p],[-x,-p]],s=shapeOf(R(a,s0,s1));s.holes=[new THREE.Path(R(b,t0,t1).reverse().map(([x,y])=>new THREE.Vector2(x,y)))];return mesh(new THREE.ExtrudeGeometry(s,{depth:n1-n0,bevelEnabled:false}),m,0,0,n0)};
  // 덮개, 반사판, 팔과 함께 도는 묶음. 자세를 바꿀 때 각도를 준다
  const lids=[],refs=[],arms=[],piv=(l,[s,n],c)=>{const g=new THREE.Group();g.position.set(0,-s,n);const q=group('',...c);q.position.set(0,s,-n);g.add(q);l.push(g);return g};
  const lid=(...c)=>slope(piv(lids,D.lidPin,c)),ref=(...c)=>lid(piv(refs,D.pin,c));

  // ── 바깥 상자 ──
  const yB=o.y0,ti=o.x-D.ply,tz=z=>D.top(z),side=[[o.z0,yB],[o.z1,yB],[o.z1,tz(o.z1)],[o.z0,tz(o.z0)]],b=D.batten;
  parts.BP=box(-ti,ti,yB,yB+D.ply,-D.ins,I.d+D.ins,mat(PLY));
  parts.SL=prism(side,-o.x,-ti,mat(PLY));parts.SR=prism(side,ti,o.x,mat(PLY));
  parts.RP=box(-ti,ti,yB,yB+D.rp,o.z0,-D.ins,mat(PLY));parts.FP=box(-ti,ti,yB,yB+D.fp,I.d+D.ins,o.z1,mat(PLY));
  const wd=mat(PINE),yb=-D.ins;
  parts.CB=group('',...[-1,1].flatMap(q=>{const x=[q*ti,q*(ti-b)].sort((a,c)=>a-c);return[slope(sbox(...x,...D.cb.s,-D.ply-b,-D.ply,wd)),box(...x,yb,yb+b,-D.ins+b,I.d+D.ins-b,wd),box(...x,yb,yb+D.cb.rear,-D.ins,-D.ins+b,wd),box(...x,yb,yb+D.cb.front,I.d+D.ins-b,I.d+D.ins,wd)]}));
  parts.FT=group('',...[-1,1].flatMap(q=>[0,1].map(k=>rod(14,D.foot,'#2b2a26',q*(ti-30),yB-D.foot/2,k?I.d+D.ins-30:-D.ins+30,'y',17))));
  const grip=q=>group('',...[-50,50].map(k=>rod(5,26,'#2b2a26',q*(o.x+13),D.hs.y,D.hs.z+k,'x')),rod(8,124,'#2b2a26',q*(o.x+30),D.hs.y,D.hs.z,'z'));parts.HS=group('',grip(-1),grip(1));

  // ── 단열재, 입구 테, 내부 상자 ──
  const wool=mat(WOOL,{roughness:1}),xi=ti-b,low=-D.ply-b,w0=-D.ins,w1=I.d+D.ins;
  parts.IN=group('',box(-xi,xi,yb,0,w0,w1,wool),...[-1,1].flatMap(q=>{const s=(a,c)=>[q*a,q*c].sort((x,y)=>x-y);return[box(...s(xi,ti),yb+b,0,w0+b,w1-b,wool),prism([[0,0],[I.d,0],[I.d,tz(I.d)],[0,tz(0)]],...s(hw,xi),wool),prism([[w0+b,0],[w1-b,0],[w1-b,D.top(w1-b,low)],[w0+b,D.top(w0+b,low)]],...s(xi,ti),wool)]}),
    prism([[w0,0],[0,0],[0,tz(0)],[w0,tz(w0)]],-xi,xi,wool),prism([[I.d,0],[w1,0],[w1,tz(w1)],[I.d,tz(I.d)]],-xi,xi,wool));
  const m=D.rmHole,L=D.L;parts.RM=slope(ringS([o.x,D.rim.s0,D.rim.s1],[hw+m,-m,L+m],-D.ply,0,mat(PLY)));
  const t=D.al,f=D.flange;parts.IB=group('',box(-hw,hw,0,t,0,I.d,ALU),box(-hw,hw,t,I.hr,0,t,ALU),box(-hw,hw,t,I.hf,I.d-t,I.d,ALU),...[-1,1].map(q=>prism([[t,t],[I.d-t,t],[I.d-t,I.hf],[t,I.hr-t]],...[q*hw,q*(hw-t)].sort((a,c)=>a-c),ALU)),slope(ringS([hw+f,-f,L+f],[hw,0,L],0,t,ALU)));
  const g=2;parts.AP=box(-hw+g,hw-g,t,t+D.plate,g,I.d-g,BLACK);

  // ── 덮개 ──
  const gs=(L-D.gl.l)/2,ge=gs+D.gl.l,gx=D.gl.w/2,p=D.gasket.pane,k=D.gasket.w,lip=D.win.lip,q6=mat(PLY6);
  parts.LF=lid(ringS([o.x,E,F],[hw,0,L],N.lf,N.bar,q6));
  parts.LB=lid(...[[E,E+D.bar.end],[F-D.bar.end,F]].map(([a,c])=>sbox(-o.x,o.x,a,c,N.bar,N.uf,wd)),...[[-o.x,-o.x+D.bar.side],[o.x-D.bar.side,o.x]].map(([a,c])=>sbox(a,c,E+D.bar.end,F-D.bar.end,N.bar,N.uf,wd)));
  const pack=(n0,n1)=>ringS([gx-2,gs+2,ge-2],[gx-2-k,gs+2+k,ge-2-k],n0,n1,mat(RUB)),pane=n=>sbox(-gx,gx,gs,ge,n,n+D.glass.t,GLASS);
  parts.G1=lid(pane(N.g1),pack(N.bar,N.g1));parts.G2=lid(pane(N.g2),pack(N.g2+D.glass.t,N.uf));
  parts.SP=lid(ringS([gx-2,gs+2,ge-2],[gx-14,gs+14,ge-14],N.sp,N.g2,ALU));
  parts.UF=lid(ringS([o.x,E,F],[hw+lip,-lip,L+lip],N.uf,N.top,q6));
  const hn=N.bar+D.bar.h/2,gr=mat('#2b2a26');parts.HL=lid(...[-50,50].map(x=>rod(5,26,gr,x,-F-13,hn,'y')),rod(8,124,gr,0,-F-30,hn,'x'));
  const gc=hw+D.rmHole+7;parts.GK=slope(ringS([gc+k/2,hw-gc-k/2,L+gc-hw+k/2],[gc-k/2,hw-gc+k/2,L+gc-hw-k/2],D.al,N.lf,mat(RUB)));
  const [lz,ly]=D.zy(...D.lidPin),hx=[-220,220],rx=[-120,120],st=STEEL();
  parts.HG=group('',lid(...hx.flatMap(x=>[sbox(x-25,x+25,E-1.5,E,D.lidPin[1]+2.5,26,st),rod(3,50,st,x,-D.lidPin[0],D.lidPin[1],'x')])),...hx.map(x=>box(x-25,x+25,ly-34,ly-2,o.z0-1.5,o.z0,st)));
  // 사슬: 덮개의 고리와 상자의 고리를 잇는 두 도막. 덮개를 닫으면 늘어진다
  const cx=-o.x-13,eye=(x,y,z)=>rod(2.2,16,st,x,y,z,'x'),ch=[link3(1.6,st),link3(1.6,st)],[cz,cy]=D.chain.box;
  parts.CH=group('',eye(-o.x-8,cy,cz),lid(eye(-o.x-8,-D.chain.lid[0],D.chain.lid[1])),...ch);

  // ── 반사판 ── 덮었을 때의 자리로 만들고 경첩을 중심으로 돌린다
  const rb=D.rib;parts.RF=ref(sbox(-o.x,o.x,E,F,N.rf,N.rib,mat(PLY6)),sbox(-o.x+1,o.x-1,E+1,F-1,N.rf-.4,N.rf,FILM),...[[-o.x,-o.x+rb],[o.x-rb,o.x]].map(([a,c])=>sbox(a,c,E,F,N.rib,N.rib+rb,wd)));
  parts.RH=group('',lid(...rx.flatMap(x=>[sbox(x-25,x+25,E-1.5,E,18,D.pin[1]-2.5,st),rod(3,50,st,x,-D.pin[0],D.pin[1],'x')])),ref(...rx.map(x=>sbox(x-25,x+25,E+1,E+32,N.rib,N.rib+1.5,st))));
  const A=D.arm,Q=[D.pin[0]+A.Q[0],D.pin[1]+A.Q[1]],Pb=[D.pin[0]+A.P[0],D.pin[1]+A.P[1]];
  const armG=x0=>{const e=slab(A.shape,A.t,PLY6,[[0,0,A.hole/2],[0,-A.ear,A.hole/2],...A.holes.map(h=>[h,0,A.hole/2])]);e.geometry.applyMatrix4(new THREE.Matrix4().makeBasis(V3(0,-1,0),V3(0,0,1),V3(-1,0,0)));e.position.set(x0,-Q[0],Q[1]);return e};
  const bolt=(x,[s,n],r,m)=>{const q=Math.sign(x);return[rod(3,24,st,q*(o.x-5),-s,n,'x'),rod(r,8,m,q*(A.x+A.t+4),-s,n,'x')]};
  parts.AR=group('',ref(piv(arms,Q,[-1,1].map(q=>armG(q*(A.x+A.t/2)))),...[-1,1].flatMap(q=>bolt(q,Q,7,st))),lid(...[-1,1].flatMap(q=>bolt(q,Pb,11,'#c8201c'))));

  // ── 용기, 온도계, 조준자 ──
  const pt=D.pot,y0=t+D.plate,pz=pt.z;parts.PT=group('',rod(pt.r,pt.h,BLACK,0,y0+pt.h/2,pz,'y'),rod(pt.r+3,4,BLACK,0,y0+pt.h+2,pz,'y'),rod(pt.r*.8,8,BLACK,0,y0+pt.h+8,pz,'y',pt.r*.35),rod(14,12,'#3a3930',0,y0+pt.h+18,pz,'y'),...[-1,1].map(q=>block(26,8,50,BLACK,q*(pt.r+12),y0+pt.h*.72,pz)));
  const T=(x,s,n)=>{const[z,y]=D.zy(s,n);return V3(x,y,z)},cab=mat('#e8e5d5');
  parts.TM=group('',box(o.x,o.x+18,5,85,300,350,mat('#f4f1e2')),box(o.x+18,o.x+18.6,45,75,306,344,mat('#8fae7c')),tube([V3(o.x+8,85,325),V3(o.x+7,110,310),T(o.x+6,335,2),T(o.x-10,335,2),T(hw+25,335,2),T(hw+4,335,2),T(hw-14,335,-3),V3(150,122,190),V3(100,126,150),V3(72,124,pz+5)],1.2,cab),rod(1.8,90,st,72,y0+pt.h-20,pz+5,'y'));
  const G=D.sg;parts.SG=lid(sbox(G.x,G.x+G.w,G.s,G.s+G.l,N.top,N.top+G.t,mat('#fff6d6')),rod(3,G.h,'#c8201c',G.x+G.w/2,-G.s-G.pin,N.top+G.t+G.h/2,'z'),...G.marks.map(v=>sbox(G.x+8,G.x+G.w-8,G.s+G.pin-v-.6,G.s+G.pin-v+.6,N.top+G.t,N.top+G.t+.3,mat('#1550a8'))));

  // ── 자세와 햇빛 ──
  const RAY=new THREE.MeshBasicMaterial({color:'#e8a400'}),rays=new THREE.Group(),bar=()=>{const e=link3(2.2,RAY);e.castShadow=false;rays.add(e);return e},dr=[-150,0,150].map(x=>[x,bar()]),rr=[-150,0,150].map(x=>[x,bar(),bar()]);rays.visible=false;
  const W=(x,s,n)=>{const[z,y]=D.zy(s,n);return[x,y,z]};
  const sun=(alt,phi)=>{const th=alt+D.beta*rad,d=[Math.cos(th),Math.sin(th)],far=620,M=D.mirror,e=2*phi*rad-th-Math.PI;
    dr.forEach(([x,o],i)=>{const s=90+i*110;setLink(o,W(x,s,N.top),W(x,s+d[0]*far,N.top+d[1]*far))});
    rr.forEach(([x,a,c],i)=>{const h=D.turn([M.pin[0]+M.off[0]+150+i*130,M.pin[1]+M.off[1]-2],M.pin,phi*rad),l=(h[1]-N.top)/-Math.sin(e),hit=[h[0]+Math.cos(e)*l,N.top];setLink(a,W(x,...h),W(x,h[0]+d[0]*far,h[1]+d[1]*far));setLink(c,W(x,...h),W(x,...hit));c.visible=a.visible=e<0&&hit[0]>0&&hit[0]<D.L})};
  const lerp=(a,c,u)=>a+(c-a)*Math.min(1,Math.max(0,u)),ease=u=>{u=Math.min(1,Math.max(0,u));return u*u*(3-2*u)};
  const set=(phi,open)=>{lids.forEach(e=>e.rotation.x=-open*rad);refs.forEach(e=>e.rotation.x=-phi*rad);const h=A.at(phi),to=phi>=89.9?Math.atan2(A.P[1]-h[1],A.P[0]-h[0])/rad-phi:0;
    let r=to;if(phi<89.9){const h9=A.at(90),r9=Math.atan2(A.P[1]-h9[1],A.P[0]-h9[0])/rad-90;r=lerp(0,r9,ease(phi/89.9))}arms.forEach(e=>e.rotation.x=-r*rad);
    const[z,y]=D.zy(...D.turn(D.chain.lid,D.lidPin,open*rad)),dist=Math.hypot(z-cz,y-cy),sag=Math.sqrt(Math.max(0,D.chain.len**2-dist**2))/2,mid=[cx,(y+cy)/2-sag,(z+cz)/2];setLink(ch[0],[cx,y,z],mid);setLink(ch[1],mid,[cx,cy,cz])};
  // 한 바퀴 26초: 3월의 9시에서 15시까지 각도를 바꾸고, 반사판을 덮고, 덮개를 열었다 닫는다
  const phiAt=h=>{const best=x=>bestPhi(sunAt(SKY[0].dec,x).alt);return(best(h-.15)+best(h-.05)+best(h+.05)+best(h+.15))/4},P0=phiAt(10);
  return{parts,params:{},floor:yB-D.foot,extra:rays,pose(q){const u=((q%26)+26)%26,day=u>0&&u<14,h=10+Math.min(u,14)/14*5;
    const phi=u<14?phiAt(h):u<16.5?lerp(phiAt(15),0,ease((u-14)/2.5)):u<23.5?0:lerp(0,P0,ease((u-23.5)/2.5)),op=u<16.5?0:u<19?ease((u-16.5)/2.5)*D.open:u<21?D.open:u<23.5?(1-ease((u-21)/2.5))*D.open:0;
    set(phi,op);rays.visible=day;parts.SG.visible=phi>60;if(day)sun(sunAt(SKY[0].dec,h).alt,phi)}};
}
