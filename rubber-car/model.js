// 고무줄 자동차의 3D 모형. 차는 +x로 가므로 바퀴는 앞에서 보아 시계 방향(z축의 음의 회전)으로 돈다.
function carBuild(){
  const CARD=mat('#c99a5b',{roughness:.95}),CARD2=mat('#b98849',{roughness:.95}),RAIL=mat('#dfc48c',{roughness:.95}),RAIL2=mat('#cfb075',{roughness:.95}),WOOD=mat('#fff6d6',{roughness:.8}),RUB=mat('#c8201c'),parts={},r=D.rail,A=[0,D.ry],B=[D.base,D.fy],z0=r.in;
  const L=r.x1-r.x0,H=r.y1-r.y0,cx=(r.x0+r.x1)/2,cy=(r.y0+r.y1)/2,hole=(x,y,q)=>circleHole(x-cx,y-cy,q);
  const lay=(z,m)=>plate(L,H,5,1,m,cx,cy,z,[hole(...A,D.hole/2),hole(...B,D.hole/2),hole(D.anchor.x,D.anchor.y,D.ax/2)]);
  parts.RL=group('',lay(z0,RAIL2),lay(z0+5,RAIL),lay(-z0-5,RAIL2),lay(-z0-10,RAIL));
  parts.CB=group('',...D.cross.x.flatMap(x=>[-2.5,2.5].map((o,i)=>block(5,D.cross.h,2*z0,i?RAIL:RAIL2,x+o,D.cross.y,0))));
  parts.BP=block(D.pan.x1-D.pan.x0,D.pan.t,D.pan.w,CARD2,(D.pan.x0+D.pan.x1)/2,r.y0-D.pan.t/2,0);
  const bz=D.bush.z0+D.bush.l/2;parts.BU=group('',...[A,B].flatMap(([x,y])=>[1,-1].map(s=>ring3(3,2.8,D.bush.l,'#4aa3d8',x,y,s*bz))));
  const spin=(p,...c)=>{const g=group('',...c);g.position.set(p[0],p[1],0);return g};
  parts.AR=spin(A,rod(2.5,D.axle,WOOD,0,0,0));parts.AF=spin(B,rod(2.5,D.axle,WOOD,0,0,0));
  parts.PN=spin(A,rod(D.pin.d/2,D.pin.l,STEEL(),0,D.pin.out+2.5-D.pin.l/2,D.pin.z,'y'));
  const wheel=(d,mark)=>[1,-1].flatMap(s=>[ring3(d/2,2.5,5,CARD,0,0,s*(D.wz+2.5)),ring3(d/2,2.5,5,CARD2,0,0,s*(D.wz+7.5)),rod(4,.4,'#1550a8',0,mark,s*(D.wz+10.2))]);
  parts.WR=spin(A,...wheel(D.wheelR.d,37));parts.WF=spin(B,...wheel(D.wheelF.d,25));
  parts.TR=spin(A,...[1,-1].map(s=>ring3(D.ry,D.ry-D.tire,10,'#2a2925',0,0,s*(D.wz+5))));
  const hubs=p=>spin(p,...[1,-1].map(s=>ring3(D.hub.d/2,2.5,D.hub.t,CARD,0,0,s*(D.wz+12.5)))),h1=hubs(A),h2=hubs(B);parts.HB=group('',h1,h2);
  parts.HR=rod(2.5,D.anchor.l,WOOD,D.anchor.x,D.anchor.y,0);
  const cell=z=>group('',rod(7.25,49,'#22211a',34.75,r.y0+7.25,z,'x'),rod(7.3,12,'#d9801c',53.5,r.y0+7.25,z,'x'),rod(2.6,1.5,STEEL(),60,r.y0+7.25,z,'x'));parts.BT=group('',cell(7.4),cell(-7.4));
  // 고무줄: 당겨진 두 가닥, 축에 감긴 고리, 풀린 뒤 바닥판에 떨어진 모습
  const s1=link3(.8,RUB),s2=link3(.8,RUB),eye=mesh(new THREE.TorusGeometry(3.1,.7,8,20,Math.PI),RUB,D.anchor.x,D.anchor.y,0),rings=[],coil=new THREE.Group();eye.rotation.z=-Math.PI/2;
  const zk=k=>D.pin.z+k*5;for(let k=0;k<6;k++)for(const o of[-1.5,1.5]){const t=mesh(new THREE.TorusGeometry(3.2,.7,8,24),RUB,A[0],A[1],zk(k)+o);t.userData.k=k;rings.push(t);coil.add(t)}
  const Y=r.y0+15.4,slack=group('',...[1,-1].map(s=>tube([V3(D.anchor.x,D.anchor.y+s*3.1,0),V3(84,51+s,s),V3(70,44,s*3),V3(58,Y,s*4),V3(36,Y,s*5),V3(20,Y,s*3.5),V3(15.5,Y,0)],.8,RUB)));
  parts.RB=group('',s1,s2,eye,coil,slack);
  const hook=mesh(new THREE.TorusGeometry(1.5,.7,8,20,Math.PI),RUB);hook.rotation.x=Math.PI/2;parts.RB.add(hook);
  const N=5,t0=.6,t1=4.6,t2=5.2,Tu=2.4,U=N*TAU+Math.PI/2,al=2*U/Tu/Tu,w1=al*Tu,Tc=2*(7*TAU-Math.PI/2)/w1,T=t2+Tu+Tc+.8,ease=u=>u*u*(3-2*u);
  return{parts,params:{},floor:0,pose(q){
    const t=q%T;let a=0,free=false;
    if(t<t0)a=0;else if(t<t1)a=N*TAU*ease((t-t0)/(t1-t0));else if(t<t2)a=N*TAU;else if(t<t2+Tu)a=N*TAU-al*(t-t2)**2/2;else{const c=Math.min(Tc,t-t2-Tu);a=-Math.PI/2-w1*c+w1/Tc*c*c/2;free=t<T-.4}
    for(const k of['AR','PN','WR','TR'])parts[k].rotation.z=a;h1.rotation.z=a;h2.rotation.z=parts.AF.rotation.z=parts.WF.rotation.z=a*D.ry/D.fy;
    slack.visible=free;s1.visible=s2.visible=!free;hook.visible=false;const w=free?0:Math.max(0,a)/TAU,k=Math.min(5,Math.max(0,Math.ceil(w-.02)-1));rings.forEach(o=>o.visible=!free&&w>o.userData.k+.02);
    if(!free){const e=a<0&&a>-2?-a:0,x=A[0]+Math.sin(e)*3.3,y=A[1]+Math.cos(e)*3.3,z=zk(k);setLink(s1,[D.anchor.x,D.anchor.y+3.1,0],[x,y,z+1.5]);setLink(s2,[D.anchor.x,D.anchor.y-3.1,0],[x,y,z-1.5]);if(w<.02){hook.visible=true;hook.position.set(x,y,z);hook.rotation.set(Math.PI/2,0,Math.PI/2)}}}};
}
