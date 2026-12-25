// 공기청정기의 3D 모형. 바닥이 y=0이고 단위는 mm다. 치수는 모두 data.js의 D에서 읽는다.
const WOOD3=()=>mat('#dcc094',{roughness:.9}),FOAM=()=>mat('#4a4d52',{roughness:1}),DARK='#22211a';
const flat3=(s,y,t)=>{s.rotation.x=-Math.PI/2;s.position.y=y+t/2;return s};  // 평면의 y가 −z가 되도록 눕힌다
const roundSq=(w,r)=>{const P=[],h=w/2;for(const[a,b,k]of[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])for(let i=0;i<=6;i++){const u=(k+i/6)*Math.PI/2;P.push([a*(h-r)+r*Math.cos(u),b*(h-r)+r*Math.sin(u)])}return P};
const plate3=(y,holes)=>flat3(slab(roundSq(D.plate.w,D.plate.r),D.plate.t,WOOD3(),holes),y,D.plate.t);
const ringY=(r,ri,y,t,m,x=0,z=0)=>{const o=ring3(r,ri,t,m);flat3(o,y,t);o.position.x=x;o.position.z=z;return o};
const nutY=(d,x,y,z)=>{const n=nut3(d);n.rotation.x=Math.PI/2;n.position.set(x,y,z);return n};
const cableOf=(pts,r,c)=>tube(pts.map(a=>V3(...a)),r,mat(c,{roughness:.7}));

// ── 제어 기판의 부품 ── 위치는 circuit.js의 구멍 번호에서 읽는다
function boardComps(){
  const top=D.y.t1+D.pcb.sp+D.pcb.t,LEG=()=>mat('#b9babb',METAL),at=n=>{const[x,z]=D.holeXZ(...BRD.pin[n]);return V3(x,top,z)},mid=(a,b)=>a.clone().add(b).multiplyScalar(.5),pin=(p,h,r=.3)=>rod(r,h+3.4,LEG(),p.x,top+(h-3.4)/2,p.z,'y');
  const bent=(a,b,h)=>tube([V3(a.x,top-3,a.z),V3(a.x,top+h*.7,a.z),V3(a.x+(b.x-a.x)*.14,top+h,a.z+(b.z-a.z)*.14),V3(b.x-(b.x-a.x)*.14,top+h,b.z-(b.z-a.z)*.14),V3(b.x,top+h*.7,b.z),V3(b.x,top-3,b.z)],.3,LEG());
  // a에서 b로 눕힌 원통. 띠의 위치는 a에서 b로 -0.5~0.5
  const lying=(a,b,r,l,c,bands,h)=>{const g=group('',rod(r,l,c,0,0,0,'z'),...bands.map(([u,k,w])=>rod(r+.06,w,k,0,0,u*l,'z')));g.position.copy(mid(a,b)).setY(top+h);g.lookAt(b.x,top+h,b.z);return g};
  const res=(n,c)=>{const a=at(n+'.2'),b=at(n+'.1');return[bent(a,b,1.6),lying(a,b,1.2,6.3,'#e3c48c',c.map((k,i)=>[[-.36,-.18,.02,.36][i],k,.6]),1.6)]};
  const dio=(n,big)=>{const a=at(n+'.A'),b=at(n+'.K');return[bent(a,b,1.6),lying(a,b,big?1.35:.95,big?5.2:4,big?'#1c1b16':'#c8622b',[[.36,big?'#e8e5d5':'#17160f',.8]],1.6)]};
  const cer=(n,c)=>{const a=at(n+'.1'),b=at(n+'.2'),m=mid(a,b),v=Math.abs(a.x-b.x)>.1;return[pin(a,3),pin(b,3),block(v?6.4:2.5,6,v?2.5:6.4,c,m.x,top+5.4,m.z)]};
  const u=['U1.1','U1.5'].map(at),uc=mid(...u),label=label3('TLC555',7,2.4,{bg:'#1c1b16',fg:'#d8d4c0',size:20});label.rotation.set(-Math.PI/2,0,Math.PI/2*-1);label.position.set(uc.x,top+7.75,uc.z);
  const c1=mid(at('C1.+'),at('C1.-')),j=mid(at('J2.1'),at('J2.4'));
  return{
    U1:group('',block(10.1,4,10.2,'#3a3a36',uc.x,top+2,uc.z),block(6.4,3.4,9.6,'#1c1b16',uc.x,top+5.8,uc.z),...[1,2,3,4,5,6,7,8].map(i=>{const p=at('U1.'+i);return block(.4,4.2,1.2,LEG(),p.x,top+4,p.z)}),rod(.6,.1,'#cfcab2',at('U1.1').x+1.6,top+7.5,at('U1.1').z-.2,'y'),label),
    DD:group('',...dio('D1',1),...dio('D2'),...dio('D3')),
    RS:group('',...res('R1',['#c8201c','#c8201c','#c8201c','#d9b64a']),...res('R2',['#e9c400','#8a4fb5','#7a4219','#d9b64a']),...res('R3',['#e9c400','#8a4fb5','#c8201c','#d9b64a'])),
    CP:group('',rod(3.15,11,'#1550a8',c1.x,top+6.3,c1.z,'y'),rod(2.7,.2,LEG(),c1.x,top+11.85,c1.z,'y'),block(3,10,.3,'#dfe8f5',c1.x-0,top+6.3,c1.z).translateX(-3.05).rotateY(Math.PI/2),pin(at('C1.+'),1),pin(at('C1.-'),1),...cer('C2','#e08a1e'),...cer('C3','#6fb98f'),...cer('C4','#e08a1e')),
    F1:group('',...(()=>{const a=at('F1.1'),b=at('F1.2'),m=mid(a,b);return[pin(a,3),pin(b,3),block(3,9,7.4,'#e0b020',m.x,top+6.6,m.z)]})()),
    J2:group('',block(3.4,3.2,10.2,'#f4f1e2',j.x,top+1.6,j.z),block(1,11,5.2,'#f4f1e2',j.x,top+5.5,at('J2.2').z-2.6).translateZ(0),...[1,2,3,4].map(i=>{const p=at('J2.'+i);return rod(.32,14.5,mat('#d9b64a',METAL),p.x,top+4.2,p.z,'y')}))};
}
function boardBase3(){
  const {pcb:B,y:Y}=D,top=Y.t1+B.sp+B.t,l=label3('',B.w,B.l,{draw(x,X,Z){x.fillStyle='#d9b77a';x.fillRect(0,0,X,Z);for(let c=1;c<=B.cols;c++)for(let r=1;r<=B.rows;r++){const[a,b]=D.holeXZ(c,r);x.fillStyle='#5b3a16';x.beginPath();x.arc(X/2+(a-B.x)*12,Z/2+(b-B.z)*12,5.5,0,7);x.fill()}}});
  l.rotation.x=-Math.PI/2;l.position.set(B.x,top+.05,B.z);l.castShadow=false;const at=n=>{const[x,z]=D.holeXZ(...BRD.pin[n]);return[x,z]},[a,b]=[at('W1.1'),at('W1.2')];
  return group('',block(B.w,B.t,B.l,'#c9a35c',B.x,top-B.t/2,B.z),l,...B.screw.flatMap(z=>[ringY(3,1.6,Y.t1,B.sp,'#f4f1e2',B.x,z),rod(2.8,1.4,STEEL(),B.x,top+.8,z,'y',2.2),rod(1.4,14,STEEL(),B.x,top-7,z,'y')]),
    cableOf([[a[0],top-1,a[1]],[a[0],top+1.2,a[1]],[a[0],top+9.2,a[1]+3],[b[0],top+9.2,b[1]-6],[b[0],top+1.2,b[1]],[b[0],top-1,b[1]]],.6,'#8a4fb5'));
}
// 상자의 벽. 원점은 상자 가운데의 윗판 윗면
function boxShell(){
  const B=D.box,C=D.ctl,hx=B.w/2,hz=B.l/2,t=B.t,M=mat('#3f7f8a',{transparent:true,opacity:.5,roughness:.5}),g=new THREE.Group(),X=x=>x-B.x;
  const add=(P,w,holes,f)=>{const s=slab(P,w,M,holes);f(s);g.add(s)};
  // 윗면: 조절기, 스위치, LED 구멍
  add([[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]],t,[[X(C.pot[0]),-C.pot[1],3.6],[X(C.sw[0]),-C.sw[1],3.1],[X(C.led[0]),-C.led[1],2.6]],s=>flat3(s,B.h-t,t));
  // 앞벽(잭 구멍)과 뒷벽
  add([[-hx,0],[hx,0],[hx,B.h-t],[-hx,B.h-t]],t,[[0,C.jack,4.1]],s=>s.position.z=hz-t/2);
  add([[-hx,0],[hx,0],[hx,B.h-t],[-hx,B.h-t]],t,[],s=>s.position.z=-hz+t/2);
  // 바깥 벽과 팬 쪽 벽(전선 홈). 벽의 가로가 z
  add([[-hz+t,0],[hz-t,0],[hz-t,B.h-t],[-hz+t,B.h-t]],t,[],s=>{s.rotation.y=-Math.PI/2;s.position.x=hx-t/2});
  const[z,w,h]=C.slot;add([[-hz+t,0],[z-w/2,0],[z-w/2,h],[z+w/2,h],[z+w/2,0],[hz-t,0],[hz-t,B.h-t],[-hz+t,B.h-t]],t,[],s=>{s.rotation.y=-Math.PI/2;s.position.x=-hx+t/2});
  [1,-1].forEach(q=>add([[-hx,0],[hx,0],[hx,B.tab],[-hx,B.tab]],3,[[0,q>0?B.tabAt-hz:B.tab-(B.tabAt-hz),B.hole/2]],s=>{s.rotation.x=Math.PI/2;s.position.set(0,1.5,q>0?hz:-hz-B.tab)}));
  g.position.set(B.x,D.y.t1,0);return g;
}

function purifierBuild(){
  const Y=D.y,parts={},F=D.fan,R=D.rod,B=D.box,C=D.ctl,X=D.fil;
  const rods=D.pot.map(([x,z])=>[x,-z,R.hole/2]);
  parts.BP=group('',plate3(Y.b0,rods));
  parts.FT=group('',...[1,-1].flatMap(a=>[1,-1].map(b=>rod(D.foot.r,D.foot.h,mat('#2b2a24',{roughness:1}),a*D.foot.at,D.foot.h/2,b*D.foot.at,'y',D.foot.r-1.5))));
  parts.RD=group('',...D.pot.map(([x,z])=>rod(R.d/2,R.l,STEEL(),x,Y.rod+R.l/2,z,'y')));
  const N=D.nut,wash=(x,y,z)=>ringY(N.wr,R.d/2+.2,y,N.wash,STEEL(),x,z);
  parts.NB=group('',...D.pot.flatMap(([x,z])=>[wash(x,Y.b0-N.wash,z),nutY(6,x,Y.b0-N.wash-2.4,z),wash(x,Y.b1,z),nutY(6,x,Y.b1+N.wash+2.4,z),wash(x,Y.t0-N.wash,z),nutY(6,x,Y.t0-N.wash-2.4,z)]));
  parts.GB=group('',ringY(D.gas.r,D.gas.ri,Y.b1,D.gas.t,FOAM()));parts.GT=group('',ringY(D.gas.r,D.gas.ri,Y.t0-D.gas.t,D.gas.t,FOAM()));
  // 필터: 주름진 여재, 겉의 그물, 위아래의 마감 고리
  {const n=96,P=[];for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+.5)/n*TAU;P.push([98*Math.cos(a),98*Math.sin(a)],[88*Math.cos(b),88*Math.sin(b)])}
    const m=slab(P,X.h-16,mat('#f2f3ef',{roughness:.95}),[[0,0,X.ri+2]]);flat3(m,Y.f0+8,X.h-16);const net=label3('',12,12,{draw(x,W,H){x.clearRect(0,0,W,H);x.strokeStyle='#3b5f8f';x.lineWidth=12;x.beginPath();x.moveTo(0,0);x.lineTo(W,H);x.moveTo(W,0);x.lineTo(0,H);x.stroke()}}),k=net.material.map;k.wrapS=k.wrapT=THREE.RepeatWrapping;k.repeat.set(78,34);
    const skin=mesh(new THREE.CylinderGeometry(X.r-1,X.r-1,X.h-16,64,1,true),new THREE.MeshStandardMaterial({map:k,transparent:true,roughness:.9}),0,Y.f0+X.h/2,0);skin.castShadow=false;
    parts.FL=group('',m,skin,ringY(X.r,X.ri,Y.f0,8,'#2f5a96'),ringY(X.r,X.ri,Y.f1-8,8,'#2f5a96'),...[-30,0,30].map(h=>{const r=ringY(X.ri+2,X.ri+1,Y.f0+X.h/2+h*3,2,'#c9ccd0');return r}))}
  parts.TP=group('',plate3(Y.t0,[...rods,...D.fanAt.map(([x,z])=>[x,-z,D.bolt.hole/2]),[0,0,F.r]]));
  // 팬: 네모 테두리 두 장, 원통, 모서리 기둥, 지지대, 회전자
  {const m='#26272b',sq=roundSq(F.w,8),h=[...D.fanAt.map(([x,z])=>[x,-z,F.hole/2]),[0,0,F.r]],fl=y=>flat3(slab(sq,4,m,h),y,4),fr=group('',fl(Y.t1),fl(Y.fan-4),ringY(F.r+1.8,F.r,Y.t1+4,F.t-8,m),...D.fanAt.map(([x,z])=>ringY(5.5,F.hole/2,Y.t1+4,F.t-8,m,x,z)));
    for(let i=0;i<4;i++){const s=block(F.r-F.hub+4,3,5,m,(F.r+F.hub)/2,0,0),o=group('',s);o.rotation.y=i*Math.PI/2+.5;o.position.y=Y.fan-1.6;fr.add(o)}fr.add(rod(F.hub+1,3,m,0,Y.fan-1.6,0,'y'));
    const rot=new THREE.Group();rot.add(rod(F.hub,18,'#1b1c1f',0,0,0,'y'));const bm=mat('#8b9096',{side:THREE.DoubleSide,roughness:.5});
    for(let k=0;k<5;k++){const V=[],I=[],nu=8,nv=8;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const r=F.hub-1+(F.r-3-F.hub)*i/nu,sw=.25*(i/nu),ph=k/5*TAU+sw+(j/nv-.5)*1.05,y=(.5-j/nv)*(17-3*i/nu);V.push(r*Math.cos(ph),y,-r*Math.sin(ph))}
      for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j;I.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();rot.add(mesh(g,bm))}
    rot.position.y=Y.t1+13;fr.add(rot);fr.userData.rot=rot;
    // 팬 전선: 테두리에서 나와 상자의 홈을 지나 커넥터까지
    const top=Y.t1+D.pcb.sp+D.pcb.t,j=[1,2,3,4].map(i=>D.holeXZ(...BRD.pin['J2.'+i])),jx=j[0][0],jz=(j[1][1]);const col=['#17160f','#c9860a','#1d9a55','#1550a8'];
    fr.add(block(6,13,10.2,'#1c1b16',jx,top+10,(j[0][1]+j[3][1])/2),...col.map((c,i)=>cableOf([[62,Y.t1+13,14+i*.9],[69,Y.t1+8,12+i*1.1],[74,Y.t1+6,12+i*1.1],[79,Y.t1+8,12+i*1.1],[84,Y.t1+18,9],[jx-1,top+19,j[i][1]+4],[jx,top+16,j[i][1]]],.55,c)));
    parts.FN=fr}
  {const w=mat('#c3c6c8',METAL),y=Y.fan+1,g=new THREE.Group(),bump=r=>y+(r<62?3.2:0);for(const r of D.guard.rings){const m=mesh(new THREE.TorusGeometry(r,1,8,72),w,0,bump(r),0);m.rotation.x=Math.PI/2;g.add(m)}
    for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2,p=(r,h)=>V3(r*Math.cos(a),h,r*Math.sin(a));g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p(12,y+3.2),p(40,y+3.2),p(60,y+3.2),p(68,y),p(84,y)]),24,1,8),w))}D.fanAt.forEach(([x,z])=>{const m=mesh(new THREE.TorusGeometry(3.4,1,8,24),w,x,y,z);m.rotation.x=Math.PI/2;g.add(m)});parts.GD=g}
  parts.BT=group('',...D.fanAt.flatMap(([x,z])=>[rod(D.bolt.d/2,D.bolt.l,STEEL(),x,Y.t0+D.bolt.l/2,z,'y'),rod(D.bolt.head/2,2.6,STEEL(),x,Y.t0+1.3,z,'y',D.bolt.d/2),nutY(4,x,Y.fan+D.guard.t+1.7,z)]));
  // ── 제어부 ──
  const cs=boardComps();parts.PC=group('',boardBase3(),...Object.values(cs));
  parts.BX=group('',boxShell());[1,-1].forEach(q=>{const s=group('',rod(1.4,10,STEEL(),B.x,Y.t1-1.5,q*B.tabAt,'y'),rod(2.8,1.6,STEEL(),B.x,Y.t1+3.8,q*B.tabAt,'y',2));s.traverse(o=>o.userData.nostl=1);parts.BX.add(s)});
  const metal=()=>mat('#c3c6c8',METAL),jy=Y.t1+C.jack,front=B.l/2,inTop=Y.box-B.t;
  parts.JK=group('',ring3(3.97,2.85,5.7,metal(),B.x,jy,front-B.t+2.85),ring3(5.4,2.85,2.5,metal(),B.x,jy,front-B.t-1.25),rod(4.6,7.5,DARK,B.x,jy,front-B.t-6.2),(n=>{n.position.set(B.x,jy,front+1);return n})(nut3(8)),rod(1,7,metal(),B.x,jy,front-B.t+.6),block(2.8,.4,5.5,metal(),B.x,jy+3.6,front-B.t-12.7),block(2.8,.4,5.5,metal(),B.x,jy-4.4,front-B.t-12.7));
  {const[x,z]=C.sw;parts.SW=group('',block(8,10,13.2,'#1f6fd1',x,inTop-5,z),rod(2.95,9,metal(),x,inTop+4.5,z,'y'),nutY(6,x,Y.box+2.4,z),(l=>{l.position.set(x,inTop+13,z-1.8);l.rotation.x=-.25;return l})(rod(1.2,10,STEEL(),0,0,0,'y',1.6)),...[-4.7,0].map(d=>block(2,4,.8,mat('#d9b64a',METAL),x,inTop-12,z+d)))}
  {const[x,z]=C.pot;parts.RV=group('',rod(8.2,8,metal(),x,inTop-4,z,'y'),rod(3.4,7,metal(),x,inTop+3.5,z,'y'),nutY(7,x,Y.box+2,z),rod(7.5,14,'#1c1b16',x,Y.box+12,z,'y',7),block(1.2,.4,6,'#fff',x,Y.box+19.1,z+3.6),...[-5,0,5].map(d=>block(2,.5,7,mat('#d9b64a',METAL),x+d,inTop-7.5,z-10.5)))}
  {const[x,z]=C.led,m=mat('#35c95a',{emissive:'#1f8a3a',emissiveIntensity:.6,transparent:true,opacity:.9});parts.LD=group('',rod(2.5,6,m,x,Y.box-1,z,'y'),mesh(new THREE.SphereGeometry(2.5,20,14),m,x,Y.box+2,z),rod(2.9,1,m,x,inTop-1.2,z,'y'),rod(.3,9,STEEL(),x,inTop-6,z-1.27,'y'),rod(.3,8,STEEL(),x,inTop-5.5,z+1.27,'y'))}
  // ── 배선 ── 기판의 패드에서 단자까지
  {const top=Y.t1+D.pcb.sp+D.pcb.t,h=n=>{const[x,z]=D.holeXZ(...BRD.pin[n]);return[x,top,z]},up=(n,k,dx=0,dz=0)=>{const a=h(n);return[a[0]+dx,top+k,a[2]+dz]},[sx,sz]=C.sw,[px,pz]=C.pot,[lx,lz]=C.led,red='#c8201c',blk='#17160f',zj=front-B.t-14.5;
    const w=(c,r,...p)=>cableOf(p,r,c);
    parts.WR=group('',
      w(red,.9,[B.x,jy+3.6,zj],[B.x-2,jy+5,zj-3],[sx-3,inTop-15.5,sz+5],[sx,inTop-14,sz]),
      w(red,.9,[sx,inTop-14,sz-4.7],[sx+6,Y.t1+13,sz-8],[112.5,Y.t1+7,8],[113.6,top+4,0],[113.4,top+5,-20],[113,top+5,-42],up('IN+',4,2),h('IN+')),
      w(blk,.9,[B.x,jy-4.4,zj],[B.x-6,jy-8,zj-6],[80,Y.t1+4,26],[76.8,top+4,6],[77,top+5,-20],[77.4,top+4,-42],up('IN-',4),h('IN-')),
      w('#1d9a55',.7,[lx,inTop-10,lz-1.27],[lx+3,inTop-14,lz-8],[114,top+14,0],[113.6,top+12,-24],up('LED+',7,2,2),h('LED+')),
      w(blk,.7,[lx,inTop-9,lz+1.27],[lx-1,Y.t1+8,lz+5],[88,Y.t1+3.5,22],[79,top+8,6],[78,top+10,-20],up('LED-',6,-1.5,2),h('LED-')),
      w('#8a4fb5',.7,[px-5,inTop-7.5,pz-14],[px-6,inTop-11,pz-17],up('P1',7,0,1),h('P1')),
      w('#e08a1a',.7,[px,inTop-7.5,pz-14],[px,inTop-10,pz-18],up('P2',8,1,1),h('P2')),
      w('#1550a8',.7,[px+5,inTop-7.5,pz-14],[px+4,inTop-12,pz-17],up('P3',8,1,2),h('P3')))}
  // ── 마무리 ──
  parts.NT=group('',...D.pot.flatMap(([x,z])=>[wash(x,Y.t1,z),nutY(6,x,Y.t1+N.wash+2.4,z),mesh(new THREE.SphereGeometry(4.9,24,12,0,TAU,0,Math.PI/2),STEEL(),x,Y.t1+N.wash+4.6,z)]));
  {const z0=front+3.8;parts.AD=group('',rod(4.6,16,DARK,B.x,jy,z0+8.5),rod(2.75,5,metal(),B.x,jy,z0-1.6),rod(3.2,12,DARK,B.x,jy,z0+22,'z',2),cableOf([[B.x,jy,z0+27],[B.x,jy-1,z0+50],[B.x+2,jy-20,z0+72],[B.x+8,jy-90,z0+79],[B.x+30,140,z0+76],[B.x+52,40,z0+66],[B.x+66,9,z0+46],[165,12,90],[165,16,72]],1.8,DARK),block(48,32,82,'#2b2c30',165,16,30),(l=>{l.rotation.x=-Math.PI/2;l.position.set(165,32.1,30);return l})(label3('12V 2A',40,16,{bg:'#e8e5d5',size:90})))}
  // ── 공기의 흐름 ── 작동할 때만 보인다. 갈색은 먼지가 섞인 공기, 파란색은 필터를 지난 공기
  const rnd=i=>{const v=Math.sin(i*127.1+7)*43758.5;return v-Math.floor(v)},extra=new THREE.Group(),dirty=mat('#a06a35'),clean=mat('#3c8fe0'),ball=new THREE.SphereGeometry(2.6,10,8),dots=Array.from({length:110},(_,i)=>{const m=mesh(ball,dirty);m.castShadow=m.receiveShadow=false;m.userData={a:rnd(i)*TAU,h:rnd(i+.3),p:(i*.618)%1};extra.add(m);return m});extra.visible=false;
  const rot=parts.FN.userData.rot;
  return{parts,extra,params:{},floor:0,pose(q){rot.rotation.y=q*6;extra.visible=q>0;if(!q)return;
    for(const m of dots){const{a,h,p}=m.userData,u=(p+q*.16)%1,y0=Y.f0+20+h*(X.h-40);let r,y;if(u<.45){r=190-(190-104)*u/.45;y=y0;m.material=dirty}else if(u<.62){const k=(u-.45)/.17;r=104-60*k;y=y0+(Y.t0-y0)*k*k*.5;m.material=clean}else{const k=(u-.62)/.38,y1=y0+(Y.t0-y0)*.5;r=44+22*k;y=y1+(Y.fan+110-y1)*k;m.material=clean}
      m.visible=u<.44||y>Y.fan+8;const b=a+(u>.62?(u-.62)*3:0);m.position.set(r*Math.cos(b),y,-r*Math.sin(b))}}};
}
// 납땜 단계 그림에 쓰는 기판만의 모형
const boardBuild=()=>({parts:{PB:boardBase3(),...boardComps()},params:{}});
