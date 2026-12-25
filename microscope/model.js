// 스마트폰 현미경의 3D 모형. 원점은 스마트폰 받침판의 윗면과 광축이 만나는 점이다. x는 가로, y는 위, z는 앞쪽.
// pose(t)는 초점 손잡이를 돌려 재물대의 앞쪽을 올리고 내리며, 슬라이드를 좌우로 옮긴다.
function microBuild(){
  const PLY=mat('#e3c794',{roughness:.85}),DARK=mat('#35342c',{roughness:.8}),OR='#e9a21b',RED='#c8201c',TEAL='#1f7a86',FOAM=mat('#17160f',{roughness:1}),PAD=mat('#5b8f6b',{roughness:1});
  const GLASS=mat('#9fdcf0',{transparent:true,opacity:.55,roughness:.08,depthWrite:false,side:THREE.DoubleSide}),parts={},P=D.plate,B=P.base,W=D.washer,N=D.nut;
  // 축이 y인 관과 판. 판은 위에서 본 모양(x, z)을 윗면 y에서 아래로 두께만큼 늘인다
  const pipe=(r,ri,y0,y1,m,x=0,z=0)=>{const o=ring3(r,ri,y1-y0,m,x,(y0+y1)/2,z);o.rotation.x=Math.PI/2;return o};
  const flat=(shape,y1,t,m,x=0,z=0)=>{const o=mesh(new THREE.ExtrudeGeometry(shape,{depth:t,bevelEnabled:false,curveSegments:28}),m,x,y1,z);o.rotation.x=Math.PI/2;return o};
  // STL을 출력 방향으로 저장한다. 뷰어는 가장 바깥 묶음의 회전을 빼고 저장하므로 화면의 모습은 그대로다. up이 1이면 윗면이 위, -1이면 윗면이 바닥
  const forPrint=(up,...c)=>{const i=group('',...c),o=group('',i);i.rotation.x=up*Math.PI/2;o.rotation.x=-up*Math.PI/2;return o};
  const board=(p,hole,y1,extra=[])=>{const zc=(p.z[0]+p.z[1])/2,s=roundRect(p.x*2,p.z[1]-p.z[0],p.r);s.holes=[...D.rods.map(([x,z])=>[x,z,hole]),...extra].map(([x,z,r])=>circleHole(x,z-zc,r));return flat(s,y1,p.t,PLY,0,zc)};
  const hexS=(R,ri)=>{const s=new THREE.Shape();for(let i=0;i<6;i++){const a=i/6*TAU;s[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}s.closePath();if(ri)s.holes=[circleHole(0,0,ri)];return s};
  const R6=N.s/Math.sqrt(3),hex=(y0,h,x,z)=>flat(hexS(R6,3),y0+h,h,STEEL(),x,z),wash=(y0,x,z)=>pipe(W.d/2,W.di/2,y0,y0+W.t,STEEL(),x,z);
  // 받침대
  parts.BP=board(P,P.hole,B);
  parts.FT=group('',...D.feet.at.map(([x,z])=>rod(D.feet.r,D.feet.h,DARK,x,B-P.t-D.feet.h/2,z,'y')));
  parts.RD=group('',...D.rods.map(([x,z])=>rod(3,D.rod.len,STEEL(),x,D.rod.top-D.rod.len/2,z,'y')));
  parts.NB=group('',...D.rods.flatMap(([x,z])=>[wash(B,x,z),hex(B+W.t,N.h,x,z),wash(B-P.t-W.t,x,z),hex(B-P.t-W.t-N.h,N.h,x,z)]));
  // 조명
  const L=D.lamp,top=B+L.h;parts.LT=group('',rod(L.r,L.h-6,'#e8e5d5',0,B+(L.h-6)/2,0,'y'),rod(L.r-3,6,mat('#fffbe8',{emissive:'#fff4c0',emissiveIntensity:.55}),0,top-3,0,'y'));
  parts.IR=group('',pipe(D.iris.r,0,top,top+.2,mat('#fdfcf4',{emissive:'#fff4c0',emissiveIntensity:.4})),pipe(D.iris.r,D.iris.hole,top+.2,top+.6,FOAM));
  // 재물대와 너트
  const S=D.stage,Yt=D.stageY,Yb=Yt-S.t,Yw=Yb-W.t,[rx,rz]=[45,D.rods[0][1]],fz=D.rods[2][1];
  const wing=x=>{const g=group('',pipe(D.wing.d/2,3,Yw-D.wing.m,Yw,BRASS(),x,rz));for(const s of[-1,1]){const w=block(D.wing.e/2-D.wing.d/2+1,D.wing.h-4,2.2,BRASS(),x+s*(D.wing.e/2+D.wing.d/2-1)/2,Yw-4-(D.wing.h-4)/2,rz);g.add(w)}return g};
  parts.WN=group('',wing(-rx),wing(rx));
  const k=D.knob,grip=[];for(let i=0;i<k.n*8;i++){const a=i/(k.n*8)*TAU,r=k.r-.9*(1-Math.cos(a*k.n))/2;grip.push([Math.cos(a)*r,Math.sin(a)*r])}
  const lower=shapeOf(grip),upper=shapeOf(grip);lower.holes=[circleHole(0,0,k.hole)];const hp=new THREE.Path();for(let i=0;i<6;i++){const a=i/6*TAU,R=k.trap/Math.sqrt(3);hp[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}hp.closePath();upper.holes=[hp];
  const knob=group('',flat(upper,0,N.h,mat(RED)),flat(lower,-N.h,k.h-N.h,mat(RED)));const kn=hex(-N.h,N.h,0,0);kn.userData.nostl=1;knob.add(kn);knob.position.set(0,Yw,fz);parts.FK=forPrint(1,knob);
  const wt=new THREE.Group();wt.position.set(0,Yb,rz);wt.add(...D.rods.map(([x,z])=>wash(-W.t,x,z-rz)));parts.WS=group('',wt);
  const stage=board(S,S.hole,Yt,[[0,0,S.light]]),tilt=new THREE.Group();tilt.position.set(0,Yb,rz);stage.position.y-=Yb;stage.position.z-=rz;tilt.add(stage);parts.ST=group('',tilt);
  // 스마트폰 받침
  parts.TN=group('',...D.rods.flatMap(([x,z])=>[wash(-P.t-W.t,x,z),hex(D.limitY,D.thin.h,x,z)]));
  parts.PP=board(P,P.hole,0,[[0,0,P.bore]]);
  const cap=(x,z)=>{const y=W.t,c=group('',hex(y,7.7,x,z),flat(hexS(R6,0),y+8.7,1,STEEL(),x,z));const d=mesh(new THREE.SphereGeometry(4.75,28,14,0,TAU,0,Math.PI/2),STEEL(),x,y+8.7,z);d.scale.y=(D.cap.h-8.7)/4.75;c.add(d);return c};
  parts.CN=group('',...D.rods.flatMap(([x,z])=>[wash(0,x,z),cap(x,z)]));
  // 렌즈부
  const H=D.holder,m=mat(OR);parts.LH=forPrint(-1,pipe(H.flange,D.stop.d/2,D.stop.y[0],D.stop.y[1],m),pipe(H.flange,H.open,0,D.stop.y[0],m),pipe(H.r,H.open,H.seat,0,m),pipe(H.r,H.pocket,H.boreY,H.seat,m),pipe(H.r,H.bore,H.y[0],H.boreY,m));
  const l=D.lens,v=[],n=18;for(let i=0;i<=n;i++){const r=l.d/2*i/n;v.push(new THREE.Vector2(r,D.lensY-sag(l.R,r)))}v.push(new THREE.Vector2(l.d/2,D.flatY),new THREE.Vector2(0,D.flatY));
  const lens=mesh(new THREE.LatheGeometry(v.reverse(),56),GLASS);lens.castShadow=false;parts.LN=group('',lens);
  parts.RT=forPrint(1,pipe(D.ring.r,D.ring.ri,D.flatY-D.ring.h,D.flatY,mat(TEAL)));
  parts.EV=group('',pipe(D.pad.r,D.pad.ri,1.2,1.2+D.pad.t,FOAM));
  // 슬라이드. 재물대와 함께 기울고 좌우로 움직인다
  const q=D.slide,slide=group('',block(q.w,q.t,q.d,GLASS,0,q.t/2,0),block(12,.05,8,mat('#8b3f8f'),0,q.t+.025,0),block(q.cover,q.ct,q.cover,GLASS,0,q.t+.05+q.ct/2,0)),st=new THREE.Group();st.position.set(0,Yb,rz);slide.position.set(0,S.t,-rz);st.add(slide);parts.SL=group('',st);
  const y0=1.2+D.pad.t,back=y0+D.phone.bump,p=D.prop;parts.PD=group('',...Array.from({length:p.n},(_,i)=>block(p.w,p.t-.02,p.d,PAD,p.x,p.t*(i+.5),D.phone.z)));
  // 스마트폰. 화면에는 시료의 상을 그리고, 초점에서 벗어난 만큼 흐리게 한다
  const f=D.phone,body=plate(f.w,f.d,f.h,9,DARK);body.rotation.x=Math.PI/2;body.position.set(f.x,back+f.h,f.z);
  const cv=document.createElement('canvas');cv.width=512;cv.height=232;const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;
  const scr=mesh(new THREE.PlaneGeometry(f.w-8,f.d-6),new THREE.MeshStandardMaterial({color:'#000000',emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:.95,roughness:.5}),f.x,back+f.h+.08,f.z);scr.rotation.x=-Math.PI/2;scr.userData.nostl=1;
  parts.PH=group('',body,pipe(11,0,y0,back,mat('#4a493f')),pipe(4,0,y0+.01,y0+.4,GLASS),scr);
  const show=(blur,dx)=>{const c=cv.getContext('2d');if(!c)return;c.fillStyle='#17160f';c.fillRect(0,0,512,232);c.save();c.beginPath();c.arc(256,116,112,0,TAU);c.clip();c.fillStyle='#f6efd8';c.fillRect(0,0,512,232);c.filter=blur>.4?`blur(${blur.toFixed(1)}px)`:'none';c.strokeStyle='#8b3f8f';c.lineWidth=3;
    for(let j=-1;j<9;j++)for(let i=-3;i<9;i++){const x=dx+100+i*74+(j%2)*37,y=j*30,w=74;c.beginPath();c.moveTo(x+9,y);c.lineTo(x+w+9,y);c.lineTo(x+w,y+15);c.lineTo(x+w+9,y+30);c.lineTo(x+9,y+30);c.lineTo(x,y+15);c.closePath();c.stroke();c.fillStyle='#8b3f8f';c.beginPath();c.arc(x+38,y+15,4,0,TAU);c.fill()}
    c.restore();tx.needsUpdate=true};
  const span=fz-rz;
  return{parts,params:{},floor:B-P.t-D.feet.h,pose(t){
    const h=1.5*Math.sin(t),a=Math.asin(h/span),dx=5*Math.sin(t*.37);           // h는 앞쪽 너트의 높이 변화
    knob.position.y=Yw+h;knob.rotation.y=h/D.rod.pitch*TAU;for(const o of[tilt,st,wt]){o.rotation.x=-a;o.position.y=Yb+W.d/2*Math.abs(Math.sin(a))} // 기울어진 와셔는 가장자리로 너트에 닿는다
    slide.position.x=dx;
    show(Math.abs(h*D.ratio)*14,dx*18)}};
}
