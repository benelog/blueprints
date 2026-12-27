// 물 로켓과 발사대의 3D 모형. 발사관의 축이 y축이고 바닥이 y=0이다. 로켓은 -x 쪽으로 눕히고, 조작하는 사람은 +x 쪽에 선다.
// pose(q)는 안전핀을 뽑고, 줄을 당겨 잠금 고리를 내리고, 케이블 타이가 벌어져 로켓이 떠나는 순서를 실제보다 훨씬 느리게 보여 준다.
function waterRocketBuild(){
  const PLY=mat('#e3c794',{roughness:.85}),WOOD=mat('#cfa468',{roughness:.9}),ORG='#e9782b',TEAL='#1f7a86',RED='#c8201c',ZN=mat('#c3c6c8',METAL),BR=BRASS(),parts={};
  const PET=mat('#8fc9dd',{transparent:true,opacity:.34,roughness:.15,side:THREE.DoubleSide,depthWrite:false}),SHELL=mat('#f3f7f8',{roughness:.4,side:THREE.DoubleSide});
  const T=D.yT,M=D.yM,H=D.holder,S=D.side,C=D.cheek,b=D.bottle,Q=Math.PI/180;
  // 회전체: P는 [반지름, y]의 목록
  const lathe=(P,m,y=0,seg=56)=>{const g=new THREE.LatheGeometry(P.map(([r,h])=>new THREE.Vector2(r,h)),seg);return mesh(g,m,0,y,0)};
  // 속이 빈 원통(축은 y). 아래 끝이 y0, 위 끝이 y1
  const pipe=(ro,ri,y0,y1,m,x=0,z=0,holes=[])=>{const s=new THREE.Shape();s.absarc(0,0,ro,0,TAU);s.holes=[...(ri?[circleHole(0,0,ri)]:[]),...holes];const g=new THREE.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false,curveSegments:44});g.rotateX(-Math.PI/2);return mesh(g,m,x,y0,z)};
  const up=(r,y0,y1,m,x=0,z=0,seg=36)=>rod(r,y1-y0,m,x,(y0+y1)/2,z,'y',r,seg);
  // 옆에서 본 모양 [x,y]를 두께 t로 만들어 z 자리에 세운다
  const wall=(P,t,m,z,holes=[])=>{const o=slab(P,t,m,holes);o.position.z=z;return o};
  // ── 발사대 틀 ──
  const B=D.base,F=D.foot;
  parts.BB=block(B.x[1]-B.x[0],B.h,B.w,WOOD,(B.x[0]+B.x[1])/2,F.t+B.h/2,0);
  parts.FT=group('',...F.x.map(x=>{const o=plate(F.w,F.len,F.t,3,WOOD,0,0,0,[-1,1].map(k=>circleHole(0,k*F.pegZ,F.peg/2)));o.rotation.x=-Math.PI/2;o.position.set(x,0,0);return o}));
  const sideP=sidePoints().map(([x,y])=>[x,y+S.pivot]),sh=[...S.screws.map(([x,y])=>[x,y+S.pivot,S.screw/2]),[0,S.pivot,S.hole/2],...indexHoles().map(([x,y])=>[x,y+S.pivot,S.hole/2])];
  parts.SP=group('',...[-1,1].flatMap(k=>[wall(sideP,S.t,PLY,k*(S.z+S.t/2),sh),...S.screws.map(([x,y])=>rod(4,2,ZN,x,y+S.pivot,k*(S.z+S.t+1)))]));
  const ck=cheekPoints().map(([x,y])=>[x,y+S.pivot]),ch=[[0,S.pivot,S.hole/2],[D.index.x,S.pivot+D.index.y,S.hole/2]];
  parts.CK=group('',...[-1,1].map(k=>wall(ck,C.t,mat('#c98f4e',{roughness:.85}),k*(C.z+C.t/2),ch)));
  const t=D.top,tp=slab([[-t.x,-t.z],[t.x,-t.z],[t.x,t.z],[-t.x,t.z]],t.t,PLY,topHoles());
  {const s=shapeOf([[-t.x,-t.z],[t.x,-t.z],[t.x,t.z],[-t.x,t.z]]);s.holes=[...topHoles().map(([x,y,r])=>circleHole(x,y,r)),...topSlots().map(([x,y,w,h])=>{const p=new THREE.Path();p.moveTo(x,y);p.lineTo(x,y+h);p.lineTo(x+w,y+h);p.lineTo(x+w,y);p.closePath();return p})];
   tp.geometry.dispose();tp.geometry=new THREE.ExtrudeGeometry(s,{depth:t.t,bevelEnabled:false,curveSegments:24});tp.geometry.rotateX(-Math.PI/2)}
  tp.position.y=T-t.t;parts.TP=group('',tp);
  const hexN=(d,h,x,y,z)=>{const o=nut3(d,0,0,0);o.scale.z=h/(d*.8);o.position.set(x,y,z);return o};
  parts.PV=group('',...[-1,1].flatMap(k=>{const g=bolt3(8,40,0,0,S.z+S.t);const h=group('',g,ring3(8,4.2,1.5,ZN,0,0,S.z-.75),hexN(8,6.4,0,0,S.z-1.5-3.2),ring3(8,4.2,1.4,ZN,0,0,C.z+C.t+.8),hexN(8,8,0,0,C.z-4));h.position.y=S.pivot;h.rotation.y=k>0?0:Math.PI;return[h]}));
  {const x=D.index.x,y=S.pivot+D.index.y,r=mesh(new THREE.TorusGeometry(9,1.6,10,30),ZN,x,y,103);r.rotation.y=Math.PI/2;parts.IP=group('',rod(4,190,ZN,x,y,0),r)}
  // ── 발사관과 배관 ──
  const U=D.tube;parts.LT=group('',pipe(U.d/2,U.d/2-U.t,T-U.below,M+U.top,ZN));
  parts.SC=group('',pipe(D.shaftCollar.d/2,8,T,T+D.shaftCollar.w,mat('#4d5258',METAL)),rod(2.6,3,mat('#17160f'),D.shaftCollar.d/2,T+6.5,0,'x'));
  const az=Math.PI/4,E=T-65,el=group('',up(14,T-29,T-15,BR,0,0,6),up(12.5,T-49,T-29,BR),up(10,T-57,T-49,BR,0,0,6),block(16,16,16,'#2b3036',0,E,0),rod(6.5,14,'#2b3036',0,E,13));el.rotation.y=az;parts.AF=group('',el);
  // ── 고정대, 케이블 타이, 밀봉 ──
  const hb='#2b7f8c',ft=D.top,at4=[45,135,225,315].map(a=>[ft.bolt*Math.cos(a*Q),ft.bolt*Math.sin(a*Q)]),slotPath=k=>{const a=45*k*Q,c=Math.cos(a),s=Math.sin(a),r0=H.col/2+.02,r1=r0+H.slotT,w=H.slotW/2,q=(r,u)=>[r*c-u*s,r*s+u*c],p=new THREE.Path();[[r0,-w],[r0,w],[r1,w],[r1,-w]].map(([r,u])=>q(r,u)).forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();return p};
  parts.HB=group('',pipe(H.foot/2,H.cav/2,T,T+H.footH,hb,0,0,[...at4.map(([x,y])=>circleHole(x,y,ft.bd/2)),...[-1,1].flatMap(k=>[circleHole(0,k*ft.post,ft.bd/2),circleHole(k*ft.post,0,ft.cord/2)])]),pipe(H.skirt/2,H.cav/2,T+H.footH,T+H.cavH,hb),pipe(H.skirt/2,H.bore/2,T+H.cavH,T+H.roof,hb,0,0,[...Array(8).keys()].map(slotPath)),pipe(H.col/2,H.bore/2,T+H.roof,M,hb),pipe(H.stem/2,H.bore/2,M,M+H.stemH,hb));
  const R=D.collar,tie=D.tie,[hw,hh,ht]=tie.head,TIE=mat('#2a2a28',{roughness:.5}),arms=[],y0=M+b.ringY[1];
  parts.CT=group('',...[...Array(tie.n).keys()].map(k=>{const a=45*k*Q,g=new THREE.Group(),arm=new THREE.Group(),r=tie.r+tie.t/2,yp=M+R.top-R.drop-.5,L=y0+hh-yp;
    g.add(block(tie.t,yp-(T+14),tie.w,TIE,r,(yp+T+14)/2,0),block(ht,hh,hw,TIE,tie.r-.4+ht/2,T+H.cavH-hh/2-.05,0));
    arm.position.set(r,yp,0);arm.add(block(tie.t,L,tie.w,TIE,0,L/2,0),block(ht,hh,hw,TIE,tie.t/2-ht/2,L-hh/2+.05,0));g.add(arm);arms.push(arm);g.rotation.y=-a;return g}));
  {const o=mesh(new THREE.TorusGeometry((U.d+D.oring.h-.55)/2,(D.oring.h-.55)/2,16,48),mat('#17160f',{roughness:.5}),0,M+H.stemH+D.oring.h/2,0);o.rotation.x=Math.PI/2;parts.OR=group('',o)}
  parts.RR=group('',pipe(D.ring2.d/2,D.ring2.id/2,M+H.stemH+D.oring.h,M+H.stemH+D.oring.h+D.ring2.h,'#35a0ae'));
  // ── 잠금 고리와 발사 줄 ──
  const cy=M+R.top-R.h,nutH=4,springs=[];
  parts.GP=group('',...[-1,1].flatMap(k=>{const z=k*ft.post,s=spring3(D.spring.d/2-D.spring.w/2,cy-(T+H.footH+nutH),D.spring.n,.4,ZN);s.position.set(0,T+H.footH+nutH,z);springs.push(s);const y=T-ft.t;return[up(2.5,y,y+D.post.len,ZN,0,z),up(4.4,y-3.5,y,ZN,0,z,6),up(4.6,T+H.footH,T+H.footH+nutH,ZN,0,z,6),up(4.6,cy+R.lug,cy+R.lug+5,ZN,0,z,6),s]}),...at4.flatMap(([x,z])=>[up(2.5,T-ft.t-6,T+H.footH,ZN,x,z),up(4.4,T+H.footH,T+H.footH+3.5,ZN,x,z,6),up(4.6,T-ft.t-4,T-ft.t,ZN,x,z,6)]));
  const lug=k=>{const hole=k%2?ft.bd/2:2.1,o=slab([[R.d/2-2.6,-R.lugW/2],[R.lugR,-R.lugW/2],[R.lugR,R.lugW/2],[R.d/2-2.6,R.lugW/2]],R.lug,ORG,[[ft.post,0,hole]]);o.rotation.x=-Math.PI/2;const g=group('',o);g.position.y=cy+R.lug/2;g.rotation.y=k*Math.PI/2;return g};
  parts.RC=group('',pipe(R.d/2,R.id/2,cy,cy+R.h,ORG),lug(0),lug(1),lug(2),lug(3));
  const pin=group('',rod(D.pin/2,52,ZN,9.5+26,0,0,'x'),mesh(new THREE.TorusGeometry(9,1.5,10,30),ZN,70,0,0),block(26,.6,12,RED,92,0,0));pin.position.y=T+H.pinY;const pinG=group('',pin);pinG.rotation.y=-Math.PI/8;parts.LP=group('',pinG);
  const CORD=mat('#f0c419'),ey=F.t+B.h,links=[0,1,2,3,4].map(()=>link3(1,CORD)),rg=mesh(new THREE.TorusGeometry(6,1.5,10,28),ZN,225,ey+9,0);rg.rotation.x=Math.PI/2;
  const eye=(x,z)=>{const o=mesh(new THREE.TorusGeometry(4.5,1.3,10,26),ZN,x,ey+9,z);o.rotation.y=Math.PI/2;return[o,up(1.3,ey-14,ey+4.5,ZN,x,z)]};
  parts.CD=group('',...eye(-ft.post,-5),...eye(ft.post,5),rg,...links);
  const cords=d=>{const yl=cy-d,x=225+d;rg.position.x=x;setLink(links[0],[-ft.post,yl,0],[-ft.post,ey+9,-5]);setLink(links[1],[ft.post,yl,0],[ft.post,ey+9,5]);setLink(links[2],[-ft.post,ey+9,-5],[x-6,ey+9,-5]);setLink(links[3],[ft.post,ey+9,5],[x-6,ey+9,5]);setLink(links[4],[x+6,ey+9,0],[x+90,3,-40])};cords(0);
  // ── 조작반 ── 실제로는 호스와 줄의 길이만큼(10m) 떨어뜨려 놓는다
  const P=D.panel,px=430,pz=70;parts.CB=block(P.w,P.t,P.h,WOOD,px,P.t/2,pz);const my=P.t+16;
  parts.MF=group('',block(110,26,26,mat('#aeb4ba',METAL),px,my,pz-10),...[-40,40].map(x=>block(12,3,40,ZN,px+x,P.t+1.5,pz-10)));
  parts.TV=group('',rod(7,12,BR,px+61,my,pz-10,'x',7,6),rod(4,26,BR,px+80,my,pz-10,'x'),rod(4.6,8,'#17160f',px+94,my,pz-10,'x'));
  {const gx=px-34,gy=my+13+16+25,f=label3('',46,46,{draw(x,W,h){x.fillStyle='#fff';x.fillRect(0,0,W,h);const c=W/2,A=v=>(135+v/6*270)*Q;x.lineWidth=26;for(const[a,z,k]of[[0,3.5,'#2e9e5b'],[3.5,4,'#f0b21a'],[4,6,'#d3271f']]){x.strokeStyle=k;x.beginPath();x.arc(c,c,W*.4,A(a),A(z));x.stroke()}x.fillStyle='#17160f';x.font='700 54px sans-serif';for(let v=0;v<=6;v++)x.fillText(v,c+Math.cos(A(v))*W*.28,c+Math.sin(A(v))*W*.28);x.strokeStyle='#17160f';x.lineWidth=10;x.beginPath();x.moveTo(c,c);x.lineTo(c+Math.cos(A(3.5))*W*.34,c+Math.sin(A(3.5))*W*.34);x.stroke();x.font='36px sans-serif';x.fillText('bar',c,h*.8)}});
   f.geometry.dispose();f.geometry=new THREE.CircleGeometry(23,48);f.position.set(gx,gy,pz-10+9.2);parts.GA=group('',up(6.5,my+13,my+31,BR,gx,pz-10,6),rod(26,18,'#2b3036',gx,gy,pz-10),f)}
  {const x=px+6,z=pz-10;parts.SV=group('',up(8,my+13,my+27,BR,x,z,6),up(7,my+27,my+47,BR,x,z),up(4,my+47,my+53,ZN,x,z),(()=>{const r=mesh(new THREE.TorusGeometry(7,1.2,10,28),ZN,x,my+60,z);return r})())}
  {const x=px+38,z=pz-10;parts.BV=group('',up(7,my+13,my+24,BR,x,z,6),up(9,my+24,my+42,BR,x,z),up(6,my+42,my+56,BR,x,z,6),rod(3,10,ZN,x,my+33,z+12),block(8,40,3,RED,x,my+22,z+18.5))}
  {const p=(x,y,z)=>V3(x,y,z),q=[Math.sin(az)*20,Math.cos(az)*20];parts.HS=group('',rod(7,14,'#2b3036',px-62,my,pz-10,'x'),tube([p(q[0]-6,E,q[1]-6),p(q[0]+4,E-2,q[1]+4),p(34,E-18,32),p(62,E-46,44),p(110,ey+10,46),p(190,ey+9,48),p(250,ey+4,52),p(285,32,56),p(325,my,pz-10),p(px-62,my,pz-10)],D.hose.d/2,mat('#2c6fbb',{roughness:.4})))}
  // ── 로켓 ── 병의 윤곽은 data.js의 bottleR을 그대로 쓴다
  const prof=(f,a,z,n)=>[...Array(n+1).keys()].map(i=>{const y=a+(z-a)*i/n;return[f(y),y]});
  parts.BT=group('',lathe([[b.bore/2,0],[b.root/2,0],[b.root/2,b.ringY[0]],[b.ring/2,b.ringY[0]+.6],[b.ring/2,b.ringY[1]-.2],[b.shank/2,b.ringY[1]],...prof(bottleR,b.neck,b.base,60),...prof(bottleR,b.base,b.len,14),[0,b.len-8]],PET,M,72),...[4.5,7.3,10].map(y=>{const o=mesh(new THREE.TorusGeometry(b.root/2+.4,1.1,8,48),PET,0,M+y,0);o.rotation.x=Math.PI/2;return o}));
  const rs=b.d/2;parts.FS=group('',pipe(rs+.7,rs+.05,M+D.fs.y[0],M+D.fs.y[1],mat('#f0b21a',{roughness:.5})));
  const Fn=D.fin,fr=rs+.7;parts.FN=group('',...[...Array(Fn.n).keys()].map(k=>{const o=slab(finPoints(fr),Fn.t,mat(RED,{roughness:.7})),g=group('',o);g.position.y=M;g.rotation.y=Math.PI/4+k*Math.PI/2;return g}));
  const by=D.bay;parts.BY=group('',pipe(by.r+.5,by.r,M+by.y[0],M+by.y[1],SHELL),pipe(by.r,rs+.05,M+by.y[0]+2,M+by.y[0]+14,mat('#7a8b5a',{roughness:.9})));
  parts.PC=group('',up(29,M+b.len+1,M+b.len+37,mat('#e9782b',{roughness:.9})),...[-9,9].map(y=>{const o=mesh(new THREE.TorusGeometry(29.2,1,8,40),mat('#fff'),0,M+b.len+19+y,0);o.rotation.x=Math.PI/2;return o}));
  const n=D.nose,nr=D.noseR,st=n.stop;parts.NC=group('',lathe([[rs-.6,D.rim-n.skirt],[rs,D.rim-n.skirt],[rs,D.rim],...prof(nr,D.rim,D.noseTop-.01,40),[D.cutR-.6,D.noseTop]],mat('#e9eef0',{transparent:true,opacity:.62,roughness:.3,side:THREE.DoubleSide}),M,64),pipe(rs+st.w,rs+.05,M+D.rim,M+D.rim+st.h,mat('#2b3036',{roughness:.9})));
  {const y0=D.clay.y0,y1=D.clay.y1,r=y=>nr(y)-.8;parts.CW=group('',lathe([[0,y0],...prof(r,y0,y1,8),[0,y1]],mat('#8a6b52',{roughness:.95}),M,40))}
  parts.NB=group('',mesh(new THREE.SphereGeometry(n.ball/2,40,28),mat('#f0b21a',{roughness:.95}),0,M+D.ballY,0));
  // ── 작동 ── 병 속의 물과 분출하는 물은 작동할 때만 보인다
  const extra=new THREE.Group(),WAT=mat('#3f8fd0',{transparent:true,opacity:.55,roughness:.2,depthWrite:false}),lv=[...Array(9).keys()].map(i=>{const y=waterLevel(D.water*(1-i/8.4)),P=[[8,1],...prof(q=>innerR(q)-.4,D.holder.stemH+14,Math.max(24,y),24),[0,Math.max(24,y)]];return lathe(P,WAT,M,40)}),jet=lathe([[9,0],[15,-90],[26,-200],[0,-200]],WAT,M,30);extra.add(...lv,jet);extra.traverse(o=>{o.castShadow=false;o.receiveShadow=false});
  const rocket=['BT','FS','FN','BY','PC','NC','CW','NB'],ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};let lit=false;const um=extra.updateMatrixWorld;
  extra.updateMatrixWorld=function(v){const h=Object.values(parts).map(p=>p.parent);this.visible=lit&&h.every(p=>p&&p.visible&&p.position.length()<.5);um.call(this,v)};
  return{parts,params:{},floor:0,extra,pose(q){lit=q>0;const t=q%9,out=ease((t-.6)/.5)-ease((t-8.2)/.6),drop=ease((t-1.4)/.5)-ease((t-7.4)/.6),u=Math.max(0,(t-1.9)/1.7),rise=t<1.9?0:t<3.6?520*u*u:t<5?520:520*(1-ease((t-5)/2.2)),open=Math.max(0,Math.min(1,(drop-.5)*2));
    pin.position.x=out*55;parts.RC.position.y=-drop*R.drop;arms.forEach(a=>a.rotation.z=-open*.12);springs.forEach(s=>s.scale.y=1-drop*R.drop/(cy-(T+H.footH+nutH)));cords(drop*R.drop);rocket.forEach(r=>parts[r].position.y=rise);
    const f=t<1.9?0:t<3.6?u*1.15:t<6.8?1.2:0,i=Math.min(8,Math.floor(f*9));lv.forEach((o,k)=>{o.visible=f<1&&k===i;o.position.y=M+rise});jet.visible=t>2.05&&t<3.35;jet.position.y=M+rise;jet.scale.y=Math.min(1,(rise+60)/200)}};
}
