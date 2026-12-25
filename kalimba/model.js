// 칼림바의 3D 모형. 울림판의 윗면이 y=0이고 연주자는 z가 +인 쪽에 있다.
// pose(q)는 건반을 차례로 골라 4mm 밀어 넣어 조율한 뒤, 계산한 진동 모양으로 휘게 한다. 진폭은 크게, 속도는 느리게 그린다.
function kalBuild(){
  const PLY=mat('#e3c794',{roughness:.85}),PINE=mat('#d9b47c',{roughness:.85}),BEECH=mat('#b9794a',{roughness:.8}),ALU=mat('#b9babb',METAL),SPR=mat('#8fa3b8',{metalness:.6,roughness:.3}),B=D.box,parts={};
  const flat=(o,y)=>{const g=group('',o);g.rotation.x=-Math.PI/2;g.position.y=y;return g},hole=(x,z,r)=>circleHole(x,-z,r),bolts=r=>D.bar.x.map(x=>hole(x,D.zb,r));
  // 울림통. 판의 좌표는 (x, −z)이고 두께 방향이 위쪽이다
  parts.SB=flat(plate(B.w,B.l,D.top,B.r,PLY,0,0,0,[...bolts(D.bar.hole/2),hole(0,D.hole.z,D.hole.d/2)]),-D.top);
  {const k=D.block,m=plate(k.w,k.l,k.h,.01,PINE,0,-k.z,0,D.bar.x.map(x=>circleHole(x,-(D.zb-k.z),D.tnut.hole/2)));parts.BK=flat(m,-D.top-k.h)}
  const y1=-D.top-D.block.h,t=D.tnut,ringY=(r,ri,h,m,x,y,z)=>{const o=ring3(r,ri,h,m,x,y+h/2,z);o.rotation.x=-Math.PI/2;return o};
  parts.TN=group('',...D.bar.x.flatMap(x=>[ringY(t.r,D.bolt.d/2,t.t,STEEL(),x,y1-t.t,D.zb),ringY(t.d/2,D.bolt.d/2,t.len-t.t,STEEL(),x,y1,D.zb),...[0,1,2,3].map(i=>{const a=(i+.5)*Math.PI/2,o=block(2.2,4,.7,STEEL(),x+6.4*Math.cos(a),y1+2,D.zb+6.4*Math.sin(a));o.rotation.y=Math.PI/2-a;o.userData.embed=1;return o})]));
  const yb=-D.top-B.h,side=s=>{const a=B.w/2,i=a-B.t,l=B.l/2,r=B.r,p=[[i,-l]];for(let k=0;k<=6;k++){const u=-Math.PI/2+k*Math.PI/12;p.push([a-r+r*Math.cos(u),-l+r+r*Math.sin(u)])}for(let k=0;k<=6;k++){const u=k*Math.PI/12;p.push([a-r+r*Math.cos(u),l-r+r*Math.sin(u)])}p.push([i,l]);return flat(slab(p.map(([x,y])=>[s*x,y]),B.h,PINE),yb+B.h/2)};
  parts.SD=group('',side(-1),side(1));
  parts.EN=group('',...[-1,1].map(s=>block(B.w-2*B.t,B.h,B.t,PINE,0,yb+B.h/2,s*(B.l-B.t)/2)));
  parts.BP=flat(plate(B.w,B.l,D.back,B.r,PLY),yb-D.back);
  // 받침
  const R=D.rail,rails=z=>group('',...[-1,1].map(s=>block(R.len,R.h,R.w,BEECH,0,R.h/2,z+s*(R.gap+R.w)/2)));
  parts.WF=rails(D.zf);parts.WR=rails(D.zr);const bar=z=>group('',rod(D.rod.d/2,D.rod.len,STEEL(),0,D.rodY,z,'x'));parts.RF=bar(D.zf);parts.RR=bar(D.zr);
  // 누름대와 볼트
  const b=D.bar,yt=D.barY+b.h+D.washer.t;
  {const s=new THREE.Shape([[-b.len/2,-b.w/2],[b.len/2,-b.w/2],[b.len/2,b.w/2],[-b.len/2,b.w/2]].map(p=>new THREE.Vector2(...p)));s.holes=b.x.map(x=>circleHole(x,0,b.hole/2));const g=new THREE.ExtrudeGeometry(s,{depth:b.h,bevelEnabled:false,curveSegments:14}),m=mesh(g,ALU,0,-D.zb,0);parts.PB=flat(m,D.barY)}
  parts.BT=group('',...b.x.flatMap(x=>[ringY(D.washer.r,D.bolt.d/2+.15,D.washer.t,STEEL(),x,yt-D.washer.t,D.zb),rod(D.bolt.d/2,D.bolt.len,STEEL(),x,yt-D.bolt.len/2,D.zb,'y'),rod(D.bolt.head/2,D.bolt.hh,mat('#4a4d52',METAL),x,yt+D.bolt.hh/2,D.zb,'y'),rod(1.7,.2,'#17160f',x,yt+D.bolt.hh+.05,D.zb,'y',1.7,6)]));
  // 건반: 길이 방향으로 나눈 상자의 꼭짓점을 휜 모양에 맞춘다. s는 앞 받침봉에서 잰 거리
  const T=D.tine,NZ=60,K=D.N.map((o,i)=>{const g=new THREE.BoxGeometry(T.b,T.h,1,2,1,NZ),p=g.attributes.position,st=[],m=BEAM.solve({...TINE,L:o.L}),mode=[];
    for(let j=0;j<p.count;j++){const u=Math.round((p.getZ(j)+.5)*NZ),s=u<=NZ-10?o.L-o.cut+(o.cut-T.R)*u/(NZ-10):o.L-T.R+T.R*Math.sin((u-NZ+10)/10*Math.PI/2),e=Math.max(0,s-(o.L-T.R)),w=T.b/2-(T.R-Math.sqrt(T.R*T.R-e*e));
      p.setX(j,Math.sign(p.getX(j))*w);p.setZ(j,D.zf+s);st.push([s,p.getY(j)+T.h/2]);
      const c=Math.max(0,Math.min(m.x.length-2,m.x.findLastIndex(v=>v<=s+1e-9))),q=(s-m.x[c])/(m.x[c+1]-m.x[c]);mode.push(m.w[0][c]*(1-q)+m.w[0][c+1]*q)}
    const o3=mesh(g,SPR,o.x,0,0);parts['K'+(i+1)]=group('',o3);return{g,p,st,mode,o3,key:''}});
  const bend=(k,d,a)=>{const key=d.toFixed(2)+a.toFixed(2);if(k.key===key)return;k.key=key;k.st.forEach(([s,y],j)=>k.p.setY(j,D.rodTop+restY(s+d)+y+a*k.mode[j]));k.p.needsUpdate=true;k.g.computeVertexNormals();k.g.computeBoundingSphere();k.g.computeBoundingBox();k.o3.position.z=d};
  K.forEach(k=>bend(k,0,0));
  return{parts,params:{},floor:yb-D.back,pose(q){
    q=Math.max(0,q);const W=2.6,n=Math.floor(q/W)%8,u=q%W,ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
    const d=q>0?4*(1-ease((u-.2)/.7))*ease(u/.15):0,v=u-1,a=q>0&&v>0?-6*Math.min(1,v/.15)*(v<.15?1:Math.cos((v-.15)*26)*Math.exp(-(v-.15)*2.2))*ease((W-u)/.15):0;
    K.forEach((k,i)=>bend(k,i===n?d:0,i===n?a:0))}};
}
