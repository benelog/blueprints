// 소형 풍력 발전기의 3D 모형. 회전축은 z 방향이고 바람은 앞(+z)에서 분다. 앞에서 볼 때 반시계 방향으로 돈다.
// 날개 한 개의 형상. 뿌리는 원통이고 반지름 36~56mm에서 원호 단면으로 바뀐다. 날개 길이 방향이 +y, 앞전이 -x
function bladeMesh(m){
  const B=D.blade,N=13,st=[12,24,36,40,44,48,52,56,70,85,100,115,130,145,160,175,190,200],pos=[],idx=[],n=N*2;
  for(const r of st){const c=chordAt(r),b=twistAt(r)*DEG,u=Math.min(1,Math.max(0,(r-B.mix[0])/(B.mix[1]-B.mix[0]))),w=u*u*(3-2*u),cs=Math.cos(b),sn=Math.sin(b);
    for(let i=0;i<n;i++){const up=i<N,s=up?i/(N-1):1-(i-N)/(N-1),e=Math.max(.2,Math.sqrt(Math.min(1,s*(1-s)*14))),h=4*B.camber*c*s*(1-s)-B.camber*c*.5+(up?1:-1)*B.t/2*e,p=(s-.45)*c,a=Math.PI*(up?1-s:1+s);
      const q=(1-w)*Math.cos(a)*B.shank+w*p,k=(1-w)*Math.sin(a)*B.shank+w*h;pos.push(q*cs-k*sn,r,-q*sn-k*cs)}}
  for(let j=0;j<st.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;idx.push(a,a+n,b,b,a+n,b+n)}
  for(const j of[0,st.length-1])for(let i=0;i<N-1;i++){const a=j*n+i,b=a+1,c=j*n+n-1-i,d=c-1;j?idx.push(a,c,b,b,c,d):idx.push(a,b,c,b,d,c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m);
}
// 허브 반쪽. 날개 뿌리가 들어가는 반원 홈을 1mm 층으로 쌓아 만든다. z=0이 두 허브가 만나는 면이고 -z 쪽으로 두껍다
function hubHalf(m,bore){
  const H=D.hub,g=group(''),L=1.15,cy=D.blade.collar+.2,rk=D.blade.shank+.1,bolts=[0,1,2].map(i=>{const a=(i*120+30)*DEG;return[H.bolt*Math.cos(a),H.bolt*Math.sin(a),2.15]});
  const slot=(w,wc)=>{const P=[],e=Math.sqrt(H.r**2-w*w);for(let i=0;i<3;i++){const t=(90+i*120)*DEG,at=(a,s)=>P.push([a*Math.cos(t)-s*Math.sin(t),a*Math.sin(t)+s*Math.cos(t)]);
    at(e,-w);at(18.2,-w);at(18.2,-wc);at(13.8,-wc);at(13.8,-w);at(11.8,-w);at(11.8,w);at(13.8,w);at(13.8,wc);at(18.2,wc);at(18.2,w);at(e,w);
    const a0=t+Math.asin(w/H.r),a1=t+120*DEG-Math.asin(w/H.r);for(let k=1;k<14;k++){const a=a0+(a1-a0)*k/14;P.push([H.r*Math.cos(a),H.r*Math.sin(a)])}}return P};
  const disc=[...Array(72)].map((_,i)=>[H.r*Math.cos(i/72*TAU),H.r*Math.sin(i/72*TAU)]),hb=bore?[[0,0,bore/2]]:[];
  for(let i=0;i<8;i++){const d=(i+.5)*L,e0=i*L,wc=Math.sqrt(Math.max(0,cy*cy-e0*e0)),w=e0<rk?Math.sqrt(rk*rk-e0*e0):0;let o;
    if(w>0)o=slab(slot(w,wc),L,m,[...hb,...bolts]);
    else{const s=shapeOf(disc);s.holes=[...hb,...bolts].map(h=>circleHole(...h));for(let k=0;k<3;k++){const t=(90+k*120)*DEG,p=new THREE.Path();[[13.8,-wc],[18.2,-wc],[18.2,wc],[13.8,wc]].forEach(([a,q],j)=>p[j?'lineTo':'moveTo'](a*Math.cos(t)-q*Math.sin(t),a*Math.sin(t)+q*Math.cos(t)));p.closePath();s.holes.push(p)}const e=new THREE.ExtrudeGeometry(s,{depth:L,bevelEnabled:false});e.translate(0,0,-L/2);o=mesh(e,m)}
    o.position.z=-d;g.add(o)}
  const f=H.w-8*L,o=slab(disc,f,m,[...hb,...bolts]);o.position.z=-8*L-f/2;g.add(o);return g;
}
function turbineBuild(){
  const W=mat('#dedbd0',{roughness:.55}),T='#1f7a86',O='#e9a21b',RED='#c8201c',WOOD=mat('#d9b47c',{roughness:.85}),PVC=mat('#8d979f',{roughness:.6}),BLK='#22211a',parts={},H=D.hub,M=D.motor,F=D.floor;
  const lie=(r,ri,h,m,y,x=0,z=0)=>{const o=ring3(r,ri,h,m,x,y+h/2,z);o.rotation.x=-Math.PI/2;return o}; // 세로 관. y는 아래 끝
  // 회로. 기판의 윗면이 y=py
  const py=F+8,pz=D.pcb.z,TIN=mat('#c9ccd0',METAL),stand=[-40,40].flatMap(x=>[-30,30].map(z=>lie(2.6,1.5,6.4,BRASS(),F,x,pz+z)));
  parts.PB=group('',block(D.pcb.w,1.6,D.pcb.d,'#2e7d4f',0,py-.8,pz),...stand,...[-18,18].flatMap(x=>[block(11,10,8,'#2c6fbb',x,py+5,pz-29),...[-2.6,2.6].map(d=>rod(1.6,.6,TIN,x+d,py+10.2,pz-29,'y'))]));
  const br=x=>group('',block(8.5,3.4,6.4,BLK,x,py+3,pz-13),...[-2.5,2.5].flatMap(a=>[-4,4].map(b=>block(.8,3,.8,TIN,x+a,py+1.5,pz-13+b))),block(1,.1,4,'#e8e5d5',x+3,py+4.75,pz-13));
  parts.D1=br(-18);parts.D2=br(18);
  parts.C1=group('',rod(6.4,20,'#1550a8',0,py+10.4,pz-10,'y'),rod(5.4,.3,TIN,0,py+20.5,pz-10,'y'),block(2.2,18,.5,'#dfe8f5',0,py+10.4,pz-3.5));
  const xs=[-30,-10,10,30];parts.R1=group('',...xs.flatMap(x=>[rod(2.2,10,'#e3c48c',x,py+2.6,pz+7),rod(.4,16,TIN,x,py+2.6,pz+7),...['#7a4a1c','#17160f','#c8201c'].map((c,i)=>rod(2.3,1,c,x,py+2.6,pz+4+i*2)),rod(2.3,1,'#d9b64a',x,py+2.6,pz+11)]));
  const LM=new THREE.MeshStandardMaterial({color:'#ff3a2c',emissive:'#ff1a08',emissiveIntensity:.1,transparent:true,opacity:.9,roughness:.2});
  parts.L1=group('',...xs.flatMap(x=>[rod(5.6,1.4,LM,x,py+4,pz+24,'y'),rod(5,8,LM,x,py+8.5,pz+24,'y'),mesh(new THREE.SphereGeometry(5,24,16),LM,x,py+12.5,pz+24),rod(.35,4,TIN,x-1.3,py+1.6,pz+24,'y'),rod(.35,4,TIN,x+1.3,py+1.6,pz+24,'y')]));
  // 지지대
  parts.BS=block(D.base.a,D.base.t,D.base.a,mat('#b98d56',{roughness:.9}),0,F-D.base.t/2,0);
  parts.BF=group('',lie(D.flange.d/2,16.2,6,T,F),lie(20,16.2,D.flange.h,T,F),...[0,1,2,3].map(i=>rod(3.6,2,TIN,34*Math.cos((i+.5)*Math.PI/2),F+7,34*Math.sin((i+.5)*Math.PI/2),'y')));
  parts.TW=lie(D.pipe.d/2,D.pipe.id/2,D.pipe.l,PVC,F);
  const Y=D.head;parts.TH=group('',lie(Y.r,16.2,34.8,T,Y.y0),lie(Y.r,11.05,2.7,T,-60.2),lie(Y.r,11.05,7,T,-57.5),lie(Y.r,9,14,T,-50.5),lie(Y.r,11.05,6.5,T,-36.5));
  const bb=y=>{const b=bearing3(8,22,7);b.rotation.x=Math.PI/2;b.position.y=y;return b};parts.BB=group('',bb(-33),bb(-54),lie(5.6,4.1,14,STEEL(),-50.5));
  // 나셀
  const n=D.nb,face=plate(44,50,n.face,3,O,0,0,0,[circleHole(0,3,11.3),...[-1,1].flatMap(a=>[-1,1].map(b=>circleHole(a*M.hole,3+b*M.hole,1.65)))]);face.position.set(0,-3,M.z0+M.l);
  const dk=plate(44,108,n.deck,3,O,0,0,0,[circleHole(0,6,4.15)]);dk.rotation.x=-Math.PI/2;dk.position.set(0,-28,-6);
  parts.NB=group('',face,dk,...[-1,1].map(s=>block(4,14,44,O,s*7.2,-15,-38)),...[-1,1].map(s=>block(3,10,34,O,s*20.5,-17,27)));
  parts.YB=group('',rod(4,50,STEEL(),0,-47,0,'y'),rod(7.5,5.3,STEEL(),0,-19.35,0,'y',7.5,6),lie(7,4,1.5,STEEL(),-29.5),lie(7,4,1.5,STEEL(),-59),(()=>{const o=nut3(8,0,-63,0);o.rotation.x=Math.PI/2;return o})());
  const mz=M.z0+M.l/2;parts.GM=group('',plate(42.3,42.3,M.l-16,4,'#2a2a2c',0,0,M.z0+8),plate(42.3,42.3,8,4,mat('#b9bdc2',METAL),0,0,M.z0),plate(42.3,42.3,8,4,mat('#b9bdc2',METAL),0,0,M.z0+M.l-8),ring3(11,2.6,2,mat('#b9bdc2',METAL),0,0,M.z0+M.l+1),block(16,5,6,'#f1efe4',0,-15,M.z0-3));
  const sh=rod(M.shaft/2,M.sl,STEEL(),0,0,M.z0+M.l+M.sl/2);parts.GM.add(sh);
  parts.MB=group('',...[-1,1].flatMap(a=>[-1,1].map(b=>bolt3(3,8,a*M.hole,b*M.hole,M.z0+M.l+n.face))));
  const zt=D.boom.z1-D.boom.l;parts.TL=group('',block(10,10,D.boom.l,WOOD,0,-17,D.boom.z1-D.boom.l/2),...[-28,-50].map(z=>{const b=group('',rod(1.5,22,STEEL(),0,0,0,'x'),rod(2.7,2.4,STEEL(),10.4,0,0,'x'),rod(2.8,2.4,STEEL(),-10.4,0,0,'x',2.8,6));b.position.set(0,-17,z);return b}));
  const fin=slab([[0,-50],[-70,-60],[-100,-60],[-100,60],[-55,60],[0,-8]],D.fin.t,RED);fin.rotation.y=-Math.PI/2;fin.position.set(6.5,-17,zt+D.fin.l);
  parts.FN=group('',fin,...[-22,-78].map(z=>{const b=group('',rod(1.5,17,STEEL(),1,0,0,'x'),rod(2.7,2.4,STEEL(),9.2,0,0,'x'),rod(2.8,2.4,STEEL(),-6.2,0,0,'x',2.8,6));b.position.set(0,-17,zt+D.fin.l+z);return b}));
  // 회전 날개
  const HBm=hubHalf(T,M.shaft+.1);HBm.position.z=H.z;HBm.add(ring3(H.boss,M.shaft/2+.05,H.bl,T,0,0,-H.w-H.bl/2));const nubs=[0,1].map(i=>{const a=i*Math.PI/2;const o=rod(1.6,3,STEEL(),10.5*Math.cos(a),10.5*Math.sin(a),-H.w-4);o.rotation.set(0,0,a-Math.PI/2);return o});HBm.add(...nubs);parts.HB=group('',HBm);
  const HFm=hubHalf(T,0);HFm.rotation.y=Math.PI;HFm.position.z=H.z;parts.HF=group('',HFm);
  const blades=[0,1,2].map(i=>{const b=group('',bladeMesh(W),rod(D.blade.collar,4,W,0,16,0,'y')),g=group('',b);b.position.y=0;g.position.z=H.z;g.rotation.z=i*TAU/3;g.userData.b=b;return g});parts.BL=group('',...blades);
  parts.HS=group('',...[0,1,2].map(i=>{const a=(i*120+30)*DEG,x=H.bolt*Math.cos(a),y=H.bolt*Math.sin(a);return group('',bolt3(4,30,x,y,H.z+H.w),nut3(4,x,y,H.z-H.w-1.7))}));
  const pts=[[2,-16,4],[14,-16,2],[27,-22,-6],[30,-50,-16],[25,-85,-16],[21,-130,-12],[20,-200,-10],[20,-290,-10],[25,-325,-4],[30,F+14,22],[22,F+12,40],[18,py+6,pz-32]].map(p=>V3(...p));parts.WR=group('',tube(pts,2.2,mat('#3a3930')),tube([V3(28,F+13,34),V3(0,F+10,42),V3(-16,F+12,46),V3(-18,py+6,pz-32)],1.4,mat('#3a3930')),...[-85,-190,-280].map(y=>{const o=lie(y<-94?17.6:21.4,y<-94?16.4:20.2,3,BLK,y);return o}));
  for(const r of['TH','NB','HB','HF','BF'])parts[r].traverse(o=>{if(o.isMesh&&o.material.metalness>.4)o.userData.nostl=1});
  return{parts,params:{pitch:D.pitch,led:.9},floor:F-D.base.t,pose(q,p){for(const r of['HB','HF','BL','HS'])parts[r].rotation.z=q;sh.rotation.y=q;blades.forEach(g=>g.userData.b.rotation.y=(p.pitch??D.pitch)*DEG);LM.emissiveIntensity=q?.15+(p.led??.9):.1}};
}
