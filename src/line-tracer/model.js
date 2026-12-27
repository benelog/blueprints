// 라인 트레이서의 3D 모형. 로봇 좌표(r 오른쪽, f 앞쪽)를 x=−r, z=f로 옮긴다. 바닥이 y=0이다.
let runLog=null;const tracerRun=()=>runLog??=drive({kp:4,ki:3,kd:.4,base:110,T:20}).log; // 3D의 움직임은 주행 시뮬레이션의 기록을 그대로 쓴다
function tracerBuild(){
  const hp=Math.PI/2,W=D.wheel,M=D.mot,P=D.plate,B=D.brk,C=D.cas,Q=D.sen,U=D.uno,parts={},O='#e9a21b',T='#1f7a86',K='#22211a',GOLD=mat('#d9b64a',METAL),WOOD=mat('#d8b98a',{roughness:.9});
  const at=(o,r,y,f)=>{o.position.set(-r,y,f);return o},no=o=>{o.traverse(q=>q.userData.nostl=1);return o},cable=(pts,r,m)=>tube(pts.map(([a,b,c])=>V3(-a,b,c)),r,m);
  // 위를 향한 볼트와 너트, 접시머리 볼트
  const vb=(d,l,r,y,f,up=1)=>{const b=bolt3(d,l);b.rotation.x=-hp*up;return at(b,r,y,f)},vn=(d,r,y,f)=>{const n=nut3(d);n.rotation.x=hp;return at(n,r,y,f)},flat=(l,r,f)=>at(group('',rod(1.5,l,STEEL(),0,-l/2,0,'y'),rod(1.6,1.7,STEEL(),0,-.85+.05,0,'y',2.9)),r,D.top,f);
  // ── 섀시 ── 평면의 y가 −f인 판을 눕힌다
  {const w=P.w/2,s=slab([[-w,-P.f[1]],[w,-P.f[1]],[w,-P.f[0]],[-w,-P.f[0]]],P.t,WOOD,D.holes.map(([r,f,d])=>[-r,-f,d/2]));s.rotation.x=-hp;s.position.y=P.y+P.t/2;parts.CH=group('',s)}
  // 모터 고정대: 벽의 바깥면을 z=0에 두고 안쪽이 +z. 가운데가 모터의 고정 구멍이다
  const wallR=M.x-M.w/2,bracket=()=>{const h=P.y-B.y0,a=W.r-B.y0,f=(B.f[1]-B.f[0])/2,g=(B.fl[1]-B.fl[0])/2,o=group('',slab([[-f,0],[f,0],[f,h],[-f,h]],B.t,O,[-1,1].map(q=>[0,a+q*M.hole[1],1.7])));o.children[0].position.z=B.t/2;
    const l=wallR-B.in,z=wallR-B.hole[0][0],c=B.gap/2;[-1,1].forEach(q=>{const a=Math.min(q*c,q*g),b=Math.max(q*c,q*g),fl=slab([[a,-l],[b,-l],[b,0],[a,0]],B.ft,O,[[q*9,-z,1.7]]);fl.rotation.x=-hp;fl.position.y=h-B.ft/2;o.add(fl)});return o};
  const br=bracket(),bl=no(bracket());br.rotation.y=hp;bl.rotation.y=-hp;at(br,wallR,B.y0,M.hole[0]);at(bl,-wallR,B.y0,M.hole[0]);parts.MB=group('',br,bl,...[1,-1].flatMap(q=>B.hole.flatMap(([r,f])=>[no(flat(12,q*r,f)),no(vn(3,q*r,P.y-B.ft-1.2,f))])));
  // TT 모터: 원점은 바퀴 축, 바깥쪽이 −x
  const motor=q=>{const g=group('',block(M.w,M.h,M.gear-M.back,'#f0c419',0,0,(M.gear+M.back)/2),block(M.w-1,M.h-.6,38-M.gear,'#f0c419',0,0,(38+M.gear)/2),block(3,5,M.tab,'#f0c419',0,0,M.back-M.tab/2),rod(M.shaft[0]/2,M.shaft[1],'#f4f1e2',0,0,0,'x'),rod(2,M.w+3.5,'#f0c419',0,0,11,'x'));
    const can=plate(15,20,14,6,mat('#b9babb',METAL),0,0,37);can.rotation.z=0;g.add(can,block(6,8,1.6,K,0,0,51.8),block(M.w+3.8,3,1.5,'#f4f1e2',0,0,32),block(M.w+1.2,12,20,mat('#eef0f2',{transparent:true,opacity:.55}),0,0,43));
    for(const s of[-1,1]){const b=bolt3(3,30);b.rotation.y=-q*hp;b.position.set(-q*M.w/2,s*M.hole[1],M.hole[0]);const n=nut3(3);n.rotation.y=hp;n.position.set(q*(M.w/2+B.t+1.2),s*M.hole[1],M.hole[0]);g.add(b,n)}
    return at(g,q*M.x,W.r,0)};
  parts.MT=group('',motor(1),motor(-1));
  // 캐스터: 플랜지가 출력판에 닿는 자세로 만들고 뒤집는다
  const arcRing=(R,ri,a,b)=>{const s=new THREE.Shape();s.absarc(0,0,R,a,b,false);s.absarc(0,0,ri,b,a,true);return s},cb=new THREE.Group(),lay=(z0,z1,shapes)=>shapes.forEach(s=>{const g=new THREE.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false,curveSegments:16});g.translate(0,0,z0);cb.add(mesh(g,T))});
  {const w=C.w/2,d=C.d/2,f=slab([[-w,-d],[w,-d],[w,d],[-w,d]],C.ft,T,[[C.hole,0,1.7],[-C.hole,0,1.7]]);f.position.z=C.ft/2;cb.add(f);const z=y=>P.y-y,top=C.ball+C.cav;const full=new THREE.Shape();full.absarc(0,0,C.R,0,TAU);lay(C.ft,z(top),[full]);
    const N=40;for(let i=0;i<N;i++){const y1=top-(top-C.lip)*i/N,y0=top-(top-C.lip)*(i+1)/N,m=(y0+y1)/2-C.ball,q=Math.max(0,Math.abs(m)-(y1-y0)/2),ri=Math.max(Math.sqrt(Math.max(.01,C.cav**2-m*m)),Math.sqrt(Math.max(0,C.ball**2-q*q))+.05),gap=m<5.5?C.slot/C.R/2:0;lay(z(y1),z(y0),gap?[0,1,2,3].map(k=>arcRing(C.R,ri,k*hp+gap+.785,(k+1)*hp-gap+.785)):[0,1].map(k=>arcRing(C.R,ri,k*Math.PI,(k+1)*Math.PI)))}}
  cb.rotation.x=hp;at(cb,0,P.y,C.f);parts.CB=group('',cb,...[1,-1].flatMap(q=>[no(flat(12,q*C.hole,C.f)),no(vn(3,q*C.hole,P.y-C.ft-1.2,C.f))]));
  const ball=at(group('',mesh(new THREE.SphereGeometry(C.ball,32,24),mat('#5aa0d8',{roughness:.15})),rod(1.2,2*C.ball+.1,'#e8f2fb',0,0,0,'y')),0,C.ball,C.f);parts.BL=group('',ball);
  const wheel=q=>{const g=group('',ring3(W.r,W.r-6,W.w,'#1d1d1b'),ring3(W.r-6,W.r-9,W.w-2,'#f0c419'),ring3(6,2.7,W.w-4,'#f0c419'),...Array.from({length:5},(_,i)=>{const s=new THREE.Group();s.add(block(5,18.5,8,'#f0c419',0,14.5,0));s.rotation.z=i*TAU/5;return s}),...Array.from({length:24},(_,i)=>{const s=new THREE.Group();s.add(block(1.4,.5,W.w-3,'#3a3930',0,W.r-.1,0));s.rotation.z=i*TAU/24;return s}));const o=group('',g);o.rotation.y=-q*hp;at(o,q*W.x,W.r,0);o.userData.g=g;return o},wr=wheel(1),wl=wheel(-1);parts.WH=group('',wr,wl);
  // ── 센서 기판 ── 열 c(1~28)는 왼쪽부터, 줄 1이 앞쪽
  const by=P.y-Q.gap,col=c=>(c-14.5)*2.54,rowf=r=>Q.pf+(3.5-r)*2.54,CC=[6,10,14,18,22];
  const dots=(w,h,bg,fn)=>{const o=label3('',w,h,{draw(x,X,Y){x.fillStyle=bg;x.fillRect(0,0,X,Y);fn(x,(r,f)=>[X/2-r*12,Y/2-f*12*-1])}});o.rotation.x=-hp;return o};
  {const [w,d,t]=Q.pcb,b=block(w,t,d,'#c9a35c',0,0,0),l=dots(w,d,'#d9b77a',(x,q)=>{for(let c=1;c<=28;c++)for(let r=1;r<=6;r++){const[a,e]=q(col(c),rowf(r)-Q.pf);x.fillStyle='#c98a4b';x.beginPath();x.arc(w*12-a,d*12-e,10,0,7);x.fill();x.fillStyle='#5b3a16';x.beginPath();x.arc(w*12-a,d*12-e,5,0,7);x.fill()}});at(b,0,by-t/2,Q.pf);at(l,0,by+.05,Q.pf);l.castShadow=false;parts.PC=group('',b,l)}
  const under=by-Q.pcb[2];parts.QS=group('',...CC.map(c=>{const g=group('',block(Q.w,3.6,Q.l,K,0,-1.8,0),block(Q.w-1.4,1.6,Q.l-2,K,0,-4.4,0),block(4.4,Q.h-1,.9,K,0,-(Q.h+1)/2,0),mesh(new THREE.SphereGeometry(2,20,14),mat('#bcd6f2',{roughness:.15}),0,-4.4,2.45),mesh(new THREE.SphereGeometry(2,20,14),mat('#12100c',{roughness:.2}),0,-4.4,-2.45));return at(g,col(c+.5),under,Q.f)}));
  const wireM=()=>mat('#b9babb',METAL),body=(axis,h)=>group('',rod(1.15,6.3,'#e3c48c',0,0,0,axis),...h.map((c,i)=>axis==='y'?rod(1.22,.6,c,0,[2.2,.9,-.4,-2.2][i],0,'y'):rod(1.22,.6,c,0,0,[2.2,.9,-.4,-2.2][i],'z')));
  parts.RS=group('',...CC.flatMap(c=>{const a=at(body('y',['#e07a1e','#e07a1e','#7a4219','#d9b64a']),col(c+2),by+4.2,rowf(1)),b=at(body('z',['#7a4219','#17160f','#e07a1e','#d9b64a']),col(c+3),by+1.6,rowf(3));
    return[a,b,cable([[col(c+2),by+7,rowf(1)],[col(c+2),by+8.4,rowf(1)-.8],[col(c+2),by+7,rowf(2)],[col(c+2),by-2.4,rowf(2)]],.3,wireM()),cable([[col(c+3),by-2.4,rowf(1)],[col(c+3),by+1.2,rowf(1)],[col(c+3),by+1.6,rowf(1)-1],[col(c+3),by+1.6,rowf(5)+1],[col(c+3),by+1.2,rowf(5)],[col(c+3),by-2.4,rowf(5)]],.3,wireM())]}));
  parts.SP=group('',...[1,-1].flatMap(q=>[at(rod(3.2,Q.gap,BRASS(),0,0,0,'y',3.2,6),q*Q.hole,by+Q.gap/2,Q.f),vb(3,8,q*Q.hole,D.top,Q.f),vb(3,6,q*Q.hole,under,Q.f,-1)]));
  // ── 제어 보드 ── USB가 로봇의 오른쪽, 아날로그 핀이 앞쪽
  const uy=D.top+U.sp,uf=(U.f[0]+U.f[1])/2,ur=x=>U.w/2-x,uz=y=>U.f[1]-y,ub=(w,h,d,m,x,y)=>at(block(w,h,d,m,0,0,0),ur(x),uy+1.6+h/2,uz(y));
  parts.UN=group('',at(block(U.w,1.6,U.f[1]-U.f[0],'#12707a',0,0,0),0,uy+.8,uf),ub(16,10.8,12,mat('#c3c6c8',METAL),1.8,38),ub(14,11,9,K,5.2,7.6),ub(35.5,4,7,K,45.5,20),ub(25.6,8.5,2.5,K,30.2,50.8),ub(20.5,8.5,2.5,K,54.6,50.8),ub(20.5,8.5,2.5,K,36.8,2.5),ub(15.4,8.5,2.5,K,57.2,2.5),ub(6,3.4,6,'#c8201c',7,49),
    ...U.hole.flatMap(([r,f])=>[at(rod(3,U.sp,'#f4f1e2',0,0,0,'y'),r,D.top+U.sp/2,f),vb(3,20,r,P.y,f,-1),vn(3,r,uy+2.8,f)]));
  // ── 브레드보드와 드라이버 ── 1열이 로봇의 왼쪽, a열이 앞쪽
  const bbf=(D.bb.f[0]+D.bb.f[1])/2,bt=D.top+D.bb.h,BC=c=>(c-9)*2.54,BR={a:13.97,b:11.43,c:8.89,d:6.35,e:3.81,f:-3.81,g:-6.35,h:-8.89,i:-11.43,j:-13.97},hole=n=>[BC(+n.slice(1)),bt,bbf+BR[n[0]]];
  {const l=dots(D.bb.w,34.5,'#f3f1e8',(x,q)=>{x.fillStyle='#d8d4c4';x.fillRect(0,34.5*6-18,1e4,36);x.fillStyle='#4a483e';for(let c=1;c<=17;c++)for(const k in BR){const[a,e]=q(BC(c),BR[k]);x.fillRect(a-5,34.5*12-e-5,10,10)}});at(l,0,bt+.05,bbf);l.castShadow=false;parts.BB=group('',at(block(D.bb.w,D.bb.h,34.5,'#eceadf',0,0,0),0,D.top+D.bb.h/2,bbf),l)}
  {const g=group('',block(20.32,1.6,20.32,'#a3231c',0,3.3,0),block(8,1.6,6,K,0,4.9,0),block(3,1.8,1.6,'#b98a4a',5.5,4.9,4),block(3,1.8,1.6,'#b98a4a',-6,4.9,-4));for(const f of[7.62,-7.62]){g.add(block(20.3,2.5,2.4,K,0,1.25,f));for(let i=0;i<8;i++)g.add(rod(.75,.5,GOLD,(i-3.5)*2.54,4.2,f,'y'))}parts.U1=group('',at(g,BC(4.5),bt,bbf+1.27))}
  {const[r,y,f]=hole('f11'),g=group('',rod(4,11.5,'#1550a8',0,7.4,0,'y'),rod(3.5,.3,mat('#c9ccd0',METAL),0,13.3,0,'y'),block(.3,11,3,'#dfe8f5',-4,7.4,0),rod(.3,3,wireM(),2.54,.6,0,'y'),rod(.3,3,wireM(),-2.54,.6,0,'y'));parts.C1=group('',at(g,r,y,f))}
  parts.S1=group('',at(group('',block(6,3.5,6,K,0,2.2,0),rod(1.75,1.6,'#c8201c',0,4.7,0,'y'),...[1,-1].flatMap(a=>[1,-1].map(b=>block(.7,2.4,.3,wireM(),a*2.54,.6,b*3.5)))),BC(14),bt,bbf));
  parts.SW=group('',at(group('',block(8,10,13.2,'#1f6fd1',0,-5.1,0),block(8,.6,13.4,mat('#c3c6c8',METAL),0,-.35,0),rod(2.9,9,mat('#c3c6c8',METAL),0,4.4,0,'y'),(n=>{n.rotation.x=hp;n.position.y=6;return n})(ring3(4.4,3,2,STEEL())),(l=>{l.position.set(0,12,-1.6);l.rotation.x=-.25;return l})(rod(1.2,9,STEEL(),0,0,0,'y',1.5)),...[-4.7,0,4.7].map(z=>block(2,4,.8,GOLD,0,-12,z))),D.sw.r,P.y,D.sw.f));
  // ── 전원 ──
  {const f0=(D.bat.f[0]+D.bat.f[1])/2,y0=D.top+D.bat.pad,h=D.bat.h,g=group('',block(50,D.bat.pad,30,'#3a3930',0,-D.bat.pad/2,0),block(D.bat.w,3,48,K,0,h/2,0),block(2.5,h,48,K,D.bat.w/2-1.25,h/2,0),block(2.5,h,48,K,-D.bat.w/2+1.25,h/2,0));
    for(const s of[0,1])for(const i of[-1,0,1]){const y=s?h-6.4:6.4,z=i*15.5,q=(i+s)%2?1:-1;g.add(rod(6.3,48.6,'#2e8b57',0,y,z,'x'),rod(6.32,8,'#f4f1e2',q*18,y,z,'x'),rod(2.4,1.6,STEEL(),q*25.1,y,z,'x'))}parts.BH=group('',at(g,0,y0,f0))}
  // ── 배선 ──
  {const w=[],J=['#1550a8','#1d9a55','#8a4fb5','#c9860a','#1f7a86','#b5566b','#5b6b7a'],hd=uy+1.6+8.5,dig=x=>[ur(x),hd,uz(50.8)],ana=x=>[ur(x),hd,uz(2.5)],end=[P.w/2-10,D.top+26];
    CC.forEach((c,i)=>{const a=[col(c+2),by,rowf(5)],b=ana(63.5-2.54*(i+1));w.push(cable([a,[a[0],by+7,a[2]-1],[a[0]*.9,by+12,112],[a[0]*.6+b[0]*.4,D.top+8,114],[b[0],hd+7,103],[b[0],hd+6,b[2]+1],b],.75,J[i]))});
    const lead=(a,b,m,x=0)=>w.push(cable([a,[a[0],by+6,a[2]],[a[0]+x,by+14,113],[a[0]+x,D.top+8,115],[b[0],hd+7,104],[b[0],hd+6,b[2]+1],b],.75,m));lead([col(25),by,rowf(6)],ana(43.2),K,6);
    w.push(cable([[col(26),by,rowf(1)],[36,by+5,rowf(1)],[41,by+16,108],[42,D.top+4,111],[43,hd-2,98],[42,hd,30],[38,hd,0],[18,bt+16,-30],[-10,bt+13,bbf-13],hole('j2')],.75,'#c8201c'));
    // D9 D8 D7 D6 D11 D12 D10 → a1~a7. 건전지의 왼쪽으로 돌아간다
    [[39.1],[41.7],[45.7],[48.3],[34],[31.5],[36.6]].forEach(([x],i)=>{const a=dig(x),b=hole('a'+(i+1)),k=i*1.2;w.push(cable([a,[a[0],hd+7,a[2]-1],[-27-k*.6,hd+8,39],[-33-k*.7,hd+5+k*.5,30],[-33-k*.7,hd+2+k*.5,0],[-32-k*.7,hd+2+k*.5,-14],[b[0],bt+13,b[2]+3],b],.7,J[i]))});
    {const a=dig(58.4),b=hole('a13');w.push(cable([a,[a[0],hd+8,a[2]-1],[-20,hd+18,37],[-20,96,30],[0,97,8],[14,90,-12],[b[0],bt+14,b[2]+2],b],.7,'#7a5230'))}
    [[38.1,'i2','#c8201c',2],[45.7,'h10','#e08a1a',0],[40.6,'h12',K,1]].forEach(([x,h,m,k])=>{const a=ana(x),b=hole(h);w.push(cable([a,[a[0],hd+7,a[2]-1],[24,hd+9,80],[38+k*1.6,hd+3,68],[36+k*1.6,hd+4,34],[34+k*1.6,hd+3,4],[31,hd+4,-15],[b[0]+6,bt+19,b[2]+3],[b[0],bt+13,b[2]],b],.75,m))});
    w.push(cable([hole('a8'),[BC(9),bt+6,hole('a8')[2]+1],[BC(14),bt+6,hole('a8')[2]+1],hole('a15')],.7,K),cable([hole('j1'),[BC(2),bt+7,bbf-15],[BC(9),bt+7,bbf-15],hole('j10')],.7,'#e08a1a'),cable([hole('i3'),[BC(4),bt+9,bbf-12],[BC(11),bt+9,bbf-11],hole('i12')],.7,K));
    // 모터 전선: 판의 아래를 지나 왼쪽 뒤 구멍으로 올라온다
    const[hr,hf]=D.wire.hole[0];[[1,'j7','j6'],[-1,'j4','j5']].forEach(([q,...h])=>h.forEach((n,i)=>{const b=hole(n),s=i?1:-1;w.push(cable([[q*(M.x-5),W.r+s*5,53],[q*27,W.r+s*3,55],[q*20,38+s,46],[q*8,40+s*.9,30],[q*7-2,43+s*.8,0],[-12,44+s*.8,-24],[hr+q*1.5+s,47,hf+q*1.6],[hr+q*1.5+s,58,hf+q*1.6],[hr+8,bt+9,-53],[b[0],bt+7,b[2]-2],b],.7,i?'#1d9a55':'#1550a8'));}),);
    [1,-1].forEach(q=>w.push(at(rod(2.6,2.2,'#d9801c',0,0,0,'x'),q*(M.x-7),W.r,55.5)));
    // 건전지 → 퓨즈 → 스위치 → 브레드보드
    const y0=D.top+D.bat.pad;w.push(cable([[29,y0+22,-10],[33,y0+18,-15],[34,y0+6,-20],[42,D.top+4,-22],[50,50,-36],[44,38,-40],[36,35,-42.7]],.9,'#c8201c'),at(block(7,8.5,3,'#e0b020',0,0,0),38,y0+5,-21),cable([[36,35,-38],[28,34,-38],[0,42,-44],[hr+3,46,hf-2],[hr+3,58,hf-2],[-20,bt+10,-55],[0,bt+10,-55],hole('i10')],.9,'#c8201c'),cable([[29,y0+8,-10],[31,y0+8,-15],[27,bt+12,-30],[14,bt+10,-46],hole('j12')],.9,K));
    parts.WR=group('',...w)}
  // ── 바닥의 선 ── 작동할 때만 보인다. 로봇을 기준으로 선을 다시 그린다
  const paper=mesh(new THREE.CircleGeometry(230,72),mat('#fdfdfb',{roughness:.95}),0,.02,40);paper.rotation.x=-hp;paper.castShadow=false;const tape=mesh(new THREE.BufferGeometry(),mat('#17160f',{side:THREE.DoubleSide,roughness:.7}));tape.frustumCulled=false;tape.castShadow=false;const extra=group('',paper,tape);extra.visible=false;
  return{parts,extra,params:{},floor:0,pose(q){
    const L=tracerRun(),i=Math.min(L.length-1,Math.floor((q%(L.length*CTRL.DT))/CTRL.DT)),z=L[i];extra.visible=q>0;wr.userData.g.rotation.z=-z.qr;wl.userData.g.rotation.z=z.ql;ball.rotation.x=(z.ql+z.qr)/2*W.r/C.ball;
    if(!q)return;const c=Math.cos(z.a),s=Math.sin(z.a),n0=nearest(COURSE,z.x+c*D.L/2,z.y+s*D.L/2).s,V=[],I=[];let n=0;
    for(let k=-320;k<=320;k+=8){const[x,y,a]=pointAt(COURSE,n0+k),g=e=>{const dx=x-Math.sin(a)*e-z.x,dy=y+Math.cos(a)*e-z.y;return[dx*c+dy*s,-dx*s+dy*c]},A=g(-LINE/2),B=g(LINE/2);if(Math.hypot(A[0]-40,A[1])>224||Math.hypot(B[0]-40,B[1])>224){n=0;continue}V.push(-A[1],.12,A[0],-B[1],.12,B[0]);const m=V.length/3;if(n)I.push(m-4,m-3,m-2,m-3,m-1,m-2);n=1}
    tape.geometry.dispose();tape.geometry=new THREE.BufferGeometry();tape.geometry.setAttribute('position',new THREE.Float32BufferAttribute(V,3));tape.geometry.setIndex(I);tape.geometry.computeVertexNormals()}};
}
