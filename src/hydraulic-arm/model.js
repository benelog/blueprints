// 주사기 유압 로봇 팔의 3D 모형. x가 팔이 뻗는 방향, y가 위, z가 앞이다. 회전판에 실린 부품은 y축을 중심으로 함께 회전한다.
// 합판 부품의 윤곽은 도면(index.html)과 함께 쓴다
const arc=(cx,cy,r,a,b,n=10)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*Math.PI/180;return[cx+r*Math.cos(t),cy+r*Math.sin(t)]});
const SHAPE={
  // 기둥판: 원점은 어깨 축
  TW:{p:[[-35,-D.H],[35,-D.H],[44,-88],...arc(55,-58,11,-60,60,6),[34,-34],...arc(0,0,14,20,180,12),[-35,-78]],h:[[0,0,2.6],[...D.sh.A,2.1],[-25,-D.H+10,2],[21,-D.H+10,2]]},
  // 위팔판: 원점은 어깨 축. 팔꿈치 축은 (160,0)
  UA:{p:[...arc(0,0,16,90,270,12),...arc(D.arm.L,0,16,-90,90,12),[D.arm.L+D.el.A[0]+26,16],...arc(D.arm.L+D.el.A[0],D.el.A[1],12,50,130,6),[D.arm.L+D.el.A[0]-26,16]],h:[[0,0,2.6],[D.arm.L,0,2.6],[...D.sh.B,2.1],[D.arm.L+D.el.A[0],D.el.A[1],2.1],[80,-9,2.1]]},
  // 아래팔판: 원점은 팔꿈치 축
  FA:{p:[...arc(0,0,14,90,215,10),...arc(...D.el.B,7.5,215,325,6),[42,-13],[134,-13],[146,-18],[164,-18],[168,-14],[168,14],[164,18],[146,18],[134,13],[60,13],[40,14]],h:[[0,0,2.6],[...D.el.B,2.1],[D.grip.piv[0],10,2.1],[D.grip.piv[0],-10,2.1]]},
  // 주사기 지지대: 원점은 회전 구멍, 날개 쪽이 +x
  CR:{p:[[D.cradle.t-D.cradle.len,-8],[D.cradle.t,-8],[D.cradle.t,8],[D.cradle.t-D.cradle.len,8]],h:[[0,0,2.1]]},
  // 회전 레버: 원점은 회전축, 주사기 쪽이 −y
  RL:{p:[...arc(0,0,13,-10,190,12),...arc(0,-26,7,200,340,8)],h:[[0,0,4.1],[0,-26,2.1]]},
  // 가로 막대: 원점은 핀 두 개의 가운데
  XH:{p:[[-19,-6],[-5,-6],[-5,-32],[4,-32],[4,32],[-5,32],[-5,6],[-19,6]],h:[[0,D.grip.pin,1.6],[0,-D.grip.pin,1.6],[-15.5,0,1.6],[-9,0,1.6]]},
  // 위쪽 손가락: 원점은 회전 구멍, 닫힌 자세
  FG:{p:[[-7,-4],[0,-7.5],[10,-9],[52,-9],[52,-2],[44,3],[8,7.5],[-.9,11.1],[-14.2,33.4],[-23.4,28],[-9.5,5.9]],h:[[0,0,2.1]]}};
// 손가락의 긴 구멍: 닫힌 자세에서 핀의 방향으로 r 19.5~32.6
SHAPE.FG.slot=(()=>{const a=Math.atan2(D.grip.pin-10,D.grip.x0+D.grip.s-D.grip.piv[0]),at=(r,w)=>[r*Math.cos(a)-w*Math.sin(a),r*Math.sin(a)+w*Math.cos(a)];return[at(19.5,-1.65),at(32.6,-1.65),at(32.6,1.65),at(19.5,1.65)]})();
const HUE={ro:'#e0a800',sh:'#d2281c',el:'#1f66c9',gr:'#1d9a55'};
function armBuild(){
  const PLY=mat('#e3c794',{roughness:.85}),PLY2=mat('#d6b67c',{roughness:.85}),WOOD=mat('#c79c62',{roughness:.9}),AL=mat('#b9babb',METAL),TIE='#22211a',parts={},T=D.t,Y=D.yS;
  const CLEAR=mat('#dfeaf2',{transparent:true,opacity:.34,roughness:.15,depthWrite:false}),PLAS=mat('#f3f3ee',{roughness:.4}),RUB='#22211a';
  const ply=(k,m=PLY,flip)=>{const S=SHAPE[k];return slab(flip?S.p.map(([x,y])=>[x,-y]).reverse():S.p,T,m,S.h.map(([x,y,r])=>[x,flip?-y:y,r]))};
  const alongX=o=>{o.rotation.y=Math.PI/2;return o};
  // 주사기. 원점은 날개의 뒷면(피스톤 쪽이 +x), ext는 날개에서 연결점(eye)까지의 거리
  const syringe=(S,hue,{disc=true,eye0=disc?10:8}={})=>{
    const body=group('',alongX(ring3(S.od/2,S.d/2,S.len,CLEAR,-S.len/2,0,0)),alongX(ring3(S.od/2,2,1.6,CLEAR,-S.len-.8,0,0)),rod(2.1,S.tip,PLAS,-S.len-S.tip/2,0,0,'x'),block(2,S.od*.92,S.wing,PLAS,1,0,0));
    for(let i=1;i<6;i++)body.add(alongX(ring3(S.od/2+.06,S.od/2-.1,.5,'#3b4550',-S.len+2+i*S.len/8,0,0)));
    const L=S.len-2+eye0,pl=group('',rod(S.d/2-.15,6,RUB,-L+3,0,0,'x'),block(L-6+(disc?0:5),S.rod,1.6,PLAS,-(L-6)/2+(disc?0:2.5),0,0),block(L-6+(disc?0:5),1.6,S.rod,PLAS,-(L-6)/2+(disc?0:2.5),0,0));if(disc)pl.add(rod(9,2,PLAS,0,0,0,'x'));
    const water=link3(S.d/2-.25,mat(hue,{transparent:true,opacity:.75,roughness:.2})),g=group('',body,pl,water);
    return{g,set(ext){pl.position.x=ext;setLink(water,[-S.len+.2,0,0],[Math.max(-S.len+.6,ext-L),0,0])}};
  };
  // 지지대 두 장과 케이블 타이, 회전 핀. 원점을 회전 구멍으로 옮긴다
  // hi, lo는 [주사기 중심에서 받치는 판까지의 거리, 판의 두께]이고 각각 +z, −z 쪽이다
  const cradled=(hue,hi,lo=hi)=>{const s=syringe(D.syr,hue,{disc:false}),zi=D.syr.od/2,g=group('',s.g);s.g.position.x=D.cradle.t;
    for(const[q,[h,th]]of[[1,hi],[-1,lo]]){const c=ply('CR',PLY2),l=h+th+4-zi;c.position.z=q*(zi+T/2);g.add(c,rod(2,l,STEEL(),0,0,q*(zi+l/2)),nut3(4,0,0,q*(h+th+1.7)));if(h-zi-T>.4)g.add(ring3(4,2.1,h-zi-T,AL,0,0,q*(h+zi+T)/2))}
    for(const x of[D.cradle.t-10,D.cradle.t-58]){for(const q of[1,-1])g.add(block(3.5,17.4,1.2,TIE,x,0,q*(zi+T+.6)),block(3.5,1.2,D.syr.od+2*T+2.4,TIE,x,q*(D.syr.od/2+.5),0))}
    return{g,set:c=>s.set(c-D.cradle.t)}};
  const turn=[],up=(...c)=>{const g=group('',...c);turn.push(g);return g}; // 회전판에 실린 부품
  // ── 받침 ──
  const B=D.base,hole=plate(B.w,B.d,B.t,8,PLY,0,0,0,[circleHole(0,0,6.15)]);hole.rotation.x=-Math.PI/2;hole.position.y=B.leg;
  parts.BS=group('',hole,...[0,1,2,3,4,5].map(i=>rod(5,D.disc.pad,'#3f6b4d',50*Math.cos(i*TAU/6+.5),D.yBase+D.disc.pad/2,50*Math.sin(i*TAU/6+.5),'y')));
  parts.LG=group('',...[1,-1].flatMap(a=>[1,-1].map(b=>block(20,B.leg-.1,20,WOOD,a*(B.w/2-13),B.leg/2,b*(B.d/2-13)))));
  const flat=(o,y)=>{o.rotation.x=-Math.PI/2;o.position.y=y;return o};
  parts.TT=up(flat(ring3(D.disc.r,4.1,T,PLY),D.yBase+D.disc.pad+T/2));
  const yl=B.leg-4,pv=group('',rod(4,40,STEEL(),0,D.yDisc-18,0,'y'),rod(7.4,5,STEEL(),0,D.yDisc+4.1,0,'y',7.4,6),rod(9,1.6,STEEL(),0,D.yDisc+.8,0,'y'),flat(ring3(6,4,14.5,BRASS()),yl+7.25),rod(7.4,6,STEEL(),0,yl-T-4.6,0,'y',7.4,6),rod(9,1.6,STEEL(),0,yl-T-.8,0,'y'));parts.PV=up(pv);
  parts.RL=up(flat(ply('RL'),yl-T/2));
  const sr=cradled(HUE.ro,[14.5,T],[16,B.t]);sr.g.rotation.order='YXZ';sr.g.position.set(D.ro.A[0],29,-D.ro.A[1]);
  const pinR=group('',rod(2,20,STEEL(),0,33,0,'y'),rod(3.6,2.8,STEEL(),0,42.4,0,'y',3.6,6),rod(3.6,3,STEEL(),0,21,0,'y',3.6,6));parts.S1=group('',sr.g,pinR);
  parts.BB=group('',(o=>{o.rotation.x=-Math.PI/2;o.rotation.z=Math.PI/2;o.position.set(D.ro.A[0],9.5,-D.ro.A[1]);return o})(plate(60,20,T,4,PLY2,0,0,0,[circleHole(0,0,2.1)])),...[22,-22].flatMap(z=>[flat(ring3(3.6,2.1,30.5,AL),29.75),rod(2,46,STEEL(),0,31,0,'y'),rod(3.6,2.8,STEEL(),0,55.4,0,'y',3.6,6)].map(o=>{o.position.x=D.ro.A[0];o.position.z=-D.ro.A[1]+z;return o})));
  // ── 기둥과 팔 ──
  const gT=D.tower.gap/2+T/2,gU=D.arm.gap/2+T/2,gF=D.fore.gap/2+T/2,pair=(k,z,m)=>[1,-1].map(q=>{const o=ply(k,m);o.position.z=q*z;return o});
  parts.BK=up(block(22,20,D.tower.gap-.1,WOOD,-24,D.yDisc+10,0),block(22,20,D.tower.gap-.1,WOOD,22,D.yDisc+10,0));
  const tw=group('',...pair('TW',gT),...[-25,21].flatMap(x=>[1,-1].map(q=>rod(3.4,2,STEEL(),x,-D.H+10,q*(gT+T/2+1)))));tw.position.y=Y;parts.TW=up(tw);
  const S=o=>{const g=group('',o);g.position.y=Y;return g},ua=group('',...pair('UA',gU),bolt3(4,48,80,-9,20),nut3(4,80,-9,-21.8),ring3(4,2.1,30,AL,80,-9,0));parts.UA=up(S(ua));
  const ps=group('',bolt3(5,60,0,0,26.6),nut3(5,0,0,-28.2),ring3(5,2.6,30,BRASS()),...[1,-1].flatMap(q=>[ring3(5.5,2.6,.5,AL,0,0,q*20.25),ring3(5.5,2.6,1,AL,0,0,q*26.1)]));parts.PS=up(S(ps));
  const eyePin=(gap,l)=>group('',bolt3(4,l,0,0,gap/2+T),nut3(4,0,0,-gap/2-T-1.7),...[1,-1].map(q=>ring3(3.6,2.1,gap/2-6.6,AL,0,0,q*(gap/2+6.6)/2)));
  const ss=cradled(HUE.sh,[D.tower.gap/2,T]),pinS=eyePin(D.arm.gap,48),s2=group('',ss.g,pinS);ss.g.position.set(...D.sh.A,0);parts.S2=up(S(s2));
  // 위팔을 따라 움직이는 부품은 UAf, 아래팔을 따라 움직이는 부품은 FAf에 넣는다
  const armF=[],foreF=[],onArm=(...c)=>{const g=group('',...c),h=group('',g);armF.push(g);h.position.y=Y;return up(h)},onFore=(...c)=>{const e=group('',...c);e.position.x=D.arm.L;foreF.push(e);return onArm(e)};
  parts.FA=onFore(...pair('FA',gF));
  parts.PE=(()=>{const g=group('',bolt3(5,50,0,0,20.6),nut3(5,0,0,-22.6),ring3(5,2.6,18,BRASS()),...[1,-1].map(q=>ring3(5,2.6,1,AL,0,0,q*14.5)));g.position.x=D.arm.L;return onArm(g)})();
  const se=cradled(HUE.el,[D.arm.gap/2,T]),pinE=eyePin(D.fore.gap,34);se.g.position.set(D.arm.L+D.el.A[0],D.el.A[1],0);parts.S3=onArm(se.g,pinE);
  const sg=syringe(D.syr,HUE.gr,{disc:false}),G=D.grip;sg.g.rotation.x=Math.PI/2;sg.g.position.x=G.wing;
  const tie=[50,98].map(x=>group('',...[1,-1].flatMap(q=>[block(3.5,27,1.2,TIE,x,0,q*14.6),block(3.5,1.2,30.4,TIE,x,q*13.7,0)])));parts.S4=onFore(sg.g,...tie);
  const xo=ply('XH',PLY2);xo.position.z=3.5;const xh=group('',xo,...[1,-1].map(q=>bolt3(3,15,0,q*G.pin,6)),...[1,-1].map(q=>nut3(3,0,q*G.pin,-6.3)),bolt3(3,10,-15.5,0,6),bolt3(3,10,-9,0,6));parts.XH=onFore(xh);
  const finger=q=>{const f=SHAPE.FG,m=([x,y])=>[x,q*y],o=(()=>{const P=f.p.map(m),s=shapeOf(q>0?P:P.reverse());const h=new THREE.Path();f.slot.map(m).forEach(([x,y],i)=>h[i?'lineTo':'moveTo'](x,y));h.closePath();s.holes=[circleHole(0,0,2.1),h];const g=new THREE.ExtrudeGeometry(s,{depth:T,bevelEnabled:false});g.translate(0,0,-T);return mesh(g,PLY2)})();
    const g=group('',o,block(40,1,T,'#c8201c',31,q*-9.5,-T/2),bolt3(4,34,0,0,14),nut3(4,0,0,-15.8),ring3(4,2.1,8.8,AL,0,0,4.5),ring3(4,2.1,3.8,AL,0,0,-7));g.position.set(G.piv[0],q*G.piv[1],0);return g},fu=finger(1),fd=finger(-1);parts.FG=onFore(fu,fd);
  // ── 조작부 ──
  const X0=-330,ZM=[75,25,-25,-75],ym=29;parts.CB=block(160,9,230,PLY,-320,4.5,0);
  const cp=x=>{const o=plate(230,40,T,4,PLY2,0,0,0,ZM.map((z,i)=>circleHole(-z,0,i===3?7.5:9)));o.rotation.y=Math.PI/2;o.position.set(x,29,0);return group('',o,...[100,-100].map(z=>block(14,2,14,AL,x+(x<X0-1?-7:T+7),10,z)),...[100,-100].map(z=>block(2,14,14,AL,x+(x<X0-1?-1:T+1),17,z)))};
  parts.CP=group('',cp(X0-2-T-.2),cp(X0+.2),cp(X0+50));
  const master=(S,h,z)=>{const s=syringe(S,h);s.g.rotation.z=Math.PI;s.g.position.set(X0,ym,z);return s};
  const m=[master(D.syr,HUE.ro,75),master(D.syr,HUE.sh,25),master(D.syr,HUE.el,-25),master(D.syr5,HUE.gr,-75)];parts.MA=group('',m[0].g,m[1].g,m[2].g);parts.MB=group('',m[3].g);
  const hues=[HUE.ro,HUE.sh,HUE.el,HUE.gr],tb=hues.map(h=>mesh(new THREE.BufferGeometry(),mat(h,{transparent:true,opacity:.8,roughness:.25})));parts.TB=group('',...tb);
  const lens=[75,75,75,62];parts.CT=group('',...ZM.map((z,i)=>group('',block(15,3,14,'#f4f1e2',-205,ym+4.5,z),block(15,3,14,'#f4f1e2',-205,ym-4.5,z),block(3,12,14,'#f4f1e2',-213,ym,z))));
  const hose=(o,pts)=>{o.geometry.dispose();o.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V3(...p)),false,'centripetal'),72,3,8)};
  const K=['ro','sh','el'],mid=[D.ro.s*.5,D.sh.s*.55,D.el.s*.42,5];
  // 움직임의 순서: [시간, 회전, 어깨, 팔꿈치, 집게]의 작동 주사기 행정(mm)
  const lo=[D.ro.s*.9,D.sh.s*.08,D.el.s*.3,1],W=[[0,...mid],[1.6,D.ro.s*.9,D.sh.s*.5,D.el.s*.3,1],[3,...lo],[3.8,...lo.slice(0,3),9.5],[5.4,D.ro.s*.9,D.sh.s*.85,D.el.s*.6,9.5],[7.4,D.ro.s*.1,D.sh.s*.85,D.el.s*.6,9.5],[9,D.ro.s*.1,D.sh.s*.1,D.el.s*.32,9.5],[9.8,D.ro.s*.1,D.sh.s*.1,D.el.s*.32,1],[11.2,D.ro.s*.1,D.sh.s*.6,D.el.s*.4,1],[13,...mid]];
  const V=new THREE.Matrix4();
  return{parts,params:{},floor:0,pose(q){
    const t=q%13;let i=0;while(i<W.length-2&&t>=W[i+1][0])i++;const a=W[i],b=W[i+1],u=Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),k=u*u*(3-2*u),s=[1,2,3,4].map(j=>a[j]+(b[j]-a[j])*k);
    const[ps,t1,p]=K.map((n,j)=>angleOf(n,s[j])),cr=cyl('ro',ps),c1=cyl('sh',t1),c2=cyl('el',p),R=Math.PI/180;
    turn.forEach(g=>g.rotation.y=ps*R);ua.rotation.z=t1*R;armF.forEach(g=>g.rotation.z=t1*R);foreF.forEach(g=>g.rotation.z=p*R);
    const dir=(A,B)=>Math.atan2(B[1]-A[1],B[0]-A[0]);
    sr.g.rotation.set(Math.PI/2,dir(D.ro.A,cr.b),0);sr.set(cr.c);pinR.position.set(cr.b[0],0,-cr.b[1]);
    ss.g.rotation.z=dir(D.sh.A,c1.b);ss.set(c1.c);pinS.position.set(c1.b[0],c1.b[1],0);
    se.g.rotation.z=dir(D.el.A,c2.b);se.set(c2.c);pinE.position.set(D.arm.L+c2.b[0],c2.b[1],0);
    const px=G.x0+s[3];xh.position.x=px;sg.set(px-10-G.wing);const f=fingerAng(s[3])*R;fu.rotation.z=f;fd.rotation.z=-f;
    m[0].set(10+43.2-s[0]);m[1].set(10+40.3-s[1]);m[2].set(10+43.4-s[2]);m[3].set(10+23-s[3]*D.A10/D.A5);
    // 튜브: 조작용 주사기의 끝에서 작동용 주사기의 끝까지. 회전판에 실린 쪽은 함께 회전시킨다
    const rot=([x,y,z])=>{const c=Math.cos(ps*R),n=Math.sin(ps*R);return[x*c+z*n,y,-x*n+z*c]},st=i=>{const x=X0+lens[i]+2,z=ZM[i];return[[x,ym,z],[x+30,ym,z],[-205,ym,z],[-180,ym,z]]};
    const tail=(A,B)=>{const a=dir(A,B),L=D.cradle.t-D.syr.len-1.5;return[l=>[A[0]+(L-l)*Math.cos(a),A[1]+(L-l)*Math.sin(a)]][0]},wa=([x,y],z=0)=>{const v=rot2([x,y],t1);return rot([v[0],Y+v[1],z])};
    const e1=tail([D.ro.A[0],D.ro.A[1]],cr.b),g3=l=>{const w=e1(l);return[w[0],29,-w[1]]};hose(tb[0],[...st(0),[-160,29,50],g3(26),g3(12),g3(0)]);
    const e2=tail(D.sh.A,c1.b),g2=(l,z=0)=>{const w=e2(l);return rot([w[0],Y+w[1],z])};hose(tb[1],[...st(1),[-150,75,60],[-70,85,92],rot([20,74,64]),rot([66,66,50]),rot([84,68,20]),g2(13),g2(6),g2(0)]);
    const e3=tail([D.arm.L+D.el.A[0],D.el.A[1]],[D.arm.L+c2.b[0],c2.b[1]]);hose(tb[2],[...st(2),[-160,60,-50],[-110,130,-50],rot([-60,Y+20,-22]),wa([-10,52]),wa(e3(24)),wa(e3(12)),wa(e3(0))]);
    const wf=(x,y,z=0)=>{const v=rot2([x,y],p);return wa([D.arm.L+v[0],v[1]],z)},gx=G.wing-D.syr.len-1.5;hose(tb[3],[...st(3),[-150,80,-85],[-100,170,-85],rot([-50,Y+55,-48]),wa([20,70],-34),wa([84,74],-24),wa([138,86],-14),wf(-44,26,-5),wf(-18,21),wf(2,13),wf(gx-10,2.5),wf(gx-4,.5),wf(gx,0)]);
  }};
}
