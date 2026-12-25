// 투석기의 3D 모형. 공은 +x로 날아가고, 팔은 z축을 중심으로 회전한다. be는 팔이 수직에서 뒤로 기운 각도이다.
function catBuild(){
  const PINE=mat('#d9b47c',{roughness:.85}),PLY=mat('#dfc48c',{roughness:.85}),ARM=mat('#c98a2d',{roughness:.7}),WOOD=mat('#fff1cf',{roughness:.8}),RUB=mat('#c8201c'),parts={},H=D.H,rad=d=>d*Math.PI/180,A0=45,B0=105;
  const b=D.beam,P=D.plate;
  parts.BM=group('',...[1,-1].map(s=>block(b.x1-b.x0,b.s,b.s,PINE,(b.x0+b.x1)/2,b.s/2,s*(b.z+b.s/2))));
  parts.CB=group('',...[b.x0+b.s/2,b.x1-b.s/2].map(x=>block(b.s,b.s,2*b.z,PINE,x,b.s/2,0)));
  const holes=[[0,0,4.1],[...D.bar,4.1],...[...D.stop,...D.latch].map(a=>[...D.at(D.arc,a),4.1]),D.win,[-60,-115,2],[30,-115,2]];
  parts.SP=group('',...[1,-1].map(s=>{const o=slab(D.outline,P.t,PLY,holes);o.position.set(0,H,s*(P.in+P.t/2));return o}));
  // 팔 좌표: 회전축이 원점, 팔이 +y로 뻗고 앞면이 +x이다
  const arm=(...c)=>{const g=group('',...c);g.position.set(0,H,0);return g},A=D.arm;
  parts.AM=arm(slab([[-A.t/2,-A.tail],[A.t/2,-A.tail],[A.t/2,A.tip],[-A.t/2,A.tip]],A.w,ARM,[[0,0,4.25],[0,D.peg.r,3]]));
  parts.PG=arm(rod(3,D.peg.l,WOOD,0,D.peg.r,0));
  const cup=group('',ring3(D.cup.d/2,D.cup.ri,D.cup.h-2,'#2c6fbb',0,0,1),ring3(D.cup.d/2,0,2,'#2c6fbb',0,0,-D.cup.h/2+1));cup.rotation.y=Math.PI/2;cup.position.set(A.t/2+D.cup.h/2,A.R,0);parts.CP=arm(cup);
  parts.PD=arm(block(D.pad,20,A.w,'#2a2925',A.t/2+D.pad/2,77,0));
  parts.SL=group('',...[1,-1].map(s=>ring3(6,5.4,14.5,'#4aa3d8',0,H,s*12.5)));
  parts.AX=rod(4,56,WOOD,0,H,0);parts.GB=rod(4,56,WOOD,D.bar[0],H+D.bar[1],0);
  const s=D.at(D.arc,A0),l=D.at(D.arc,B0),oring=z=>mesh(new THREE.TorusGeometry(4.6,1.2,8,24),'#2a2925',s[0],H+s[1],z);
  parts.SB=group('',rod(4,70,WOOD,s[0],H+s[1],0),oring(26.4),oring(-26.4));
  const pin=group('',rod(4,80,mat('#e9a21b'),0,0,13),mesh(new THREE.TorusGeometry(4.3,1,8,20),'#1f7a86',0,0,48),tube([V3(0,-4,48),V3(-3,-20,54),V3(-10,-50,60),V3(-14,-84,64),V3(-30,-103.6,74),V3(-66,-103.6,86)],1,mat('#1f7a86')));pin.position.set(l[0],H+l[1],0);parts.LP=group('',pin);
  const ball=mesh(new THREE.SphereGeometry(D.ball,36,24),'#fdfdf8');parts.BL=group('',ball);
  const G=[D.bar[0],H+D.bar[1]],bands=[],eyes=[];parts.RB=group('');for(const z of[-14,-9,9,14]){for(const e of[1,-1]){const o=link3(1,RUB);bands.push([o,z,e]);parts.RB.add(o)}parts.RB.add(mesh(new THREE.TorusGeometry(4.9,1,8,24),RUB,...G,z));const e=mesh(new THREE.TorusGeometry(3.9,1,8,24),RUB,0,0,z);eyes.push(e);parts.RB.add(e)}
  const setArm=th=>{const be=rad(th)+D.lead;for(const k of['AM','PG','CP','PD'])parts[k].rotation.z=be;const p=[-D.peg.r*Math.sin(be),H+D.peg.r*Math.cos(be)],d=[G[0]-p[0],G[1]-p[1]],L=Math.hypot(...d),n=[-d[1]/L,d[0]/L];
    bands.forEach(([o,z,e])=>setLink(o,[p[0]+n[0]*3.9*e,p[1]+n[1]*3.9*e,z],[G[0]+n[0]*4.9*e,G[1]+n[1]*4.9*e,z]));eyes.forEach(e=>e.position.set(p[0],p[1],e.position.z))};
  // 발사는 실제보다 느리게 보여 준다. slow는 느린 배율
  const r=throwBall({a:A0,b:B0}),Ts=.6,slow=r.w/(2*rad(B0-A0)/Ts),v=r.v*1e3/slow,out=62,t={o:.5,d:1,p:2.5,h:3,f:4,s:4.3,e:4.3+Ts,i:5.7,b:6.3,T:6.8},E=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
  return{parts,params:{},floor:0,slow,pose(q){
    const c=q%t.T;let th=A0;if(c>t.d&&c<t.p)th=A0+(B0-A0)*E((c-t.d)/(t.p-t.d));else if(c>=t.p&&c<t.s)th=B0;else if(c>=t.s&&c<t.e)th=B0-(B0-A0)*((c-t.s)/Ts)**2;else if(c>=t.e&&c<t.e+.7)th=A0+5*Math.exp(-(c-t.e)*6)*Math.abs(Math.sin((c-t.e)*14));
    setArm(th);pin.position.z=out*(c<t.p?E((c-t.o)/(t.d-t.o)):c<t.f?1-E((c-t.p)/(t.h-t.p)):c<t.i?E((c-t.f)/(t.s-t.f)):1-E((c-t.i)/(t.b-t.i)));
    const fly=c-t.e;if(fly<0||c>t.b){const p=D.at(D.Rb,th);ball.position.set(p[0],H+p[1],0);ball.visible=true}else{const p=D.at(D.Rb,A0);ball.position.set(p[0]+v*Math.cos(rad(A0))*fly,H+p[1]+v*Math.sin(rad(A0))*fly-.5*9810*(fly/slow)**2,0);ball.visible=fly<1.1}}};
}
