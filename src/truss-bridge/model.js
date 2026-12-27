// 트러스 다리의 3D 모형. x는 다리의 길이 방향, y는 위쪽, z는 폭 방향이다. 앞쪽 트러스가 +z에 있다.
// pose(q)는 하중 시험이다. q초에 따라 모래를 늘리고, 부재력을 색으로, 처짐을 20배로 나타내며, 예상 파괴 하중에서 위현재가 옆으로 휜다.
const SWAY=20;
function bridgeBuild(){
  const WOOD='#dcb980',CARD=mat('#b9b3a2',{roughness:.9}),BEAM=mat('#c79a5b',{roughness:.85}),X0=-D.span/2,z0=D.w/2,parts={},upd=[];
  const base=new THREE.Color(WOOD),RED=new THREE.Color('#d8281f'),BLU=new THREE.Color('#1f63c4'),peak=1.1547*D.fail/2;
  const tint=(c,N)=>c.copy(base).lerp(N>0?RED:BLU,Math.min(1,Math.abs(N)/peak)**.6);
  const at=(o,x,y,z)=>{o.position.set(x,y,z);return o};
  // 현재: 절점의 이동과 좌굴에 따라 꼭짓점을 옮긴다. 부재마다 색을 칠한다
  const chord=(x0,len,y,ids,mem,side)=>{const g=new THREE.BoxGeometry(len,D.a,D.a,Math.round(len/4),1,1).toNonIndexed(),p=g.attributes.position,B=Float32Array.from(p.array),C=new Float32Array(p.count*3),c=new THREE.Color();
    g.setAttribute('color',new THREE.BufferAttribute(C,3));const o=mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}));
    const px=ids.map(i=>TRUSS.nodes[i][0]),cell=x=>{let k=0;while(k<px.length-2&&x>=px[k+1])k++;return k};
    upd.push((N,U,bow)=>{for(let i=0;i<p.count;i++){const x=B[3*i]+x0+len/2,k=cell(x),u=Math.max(0,Math.min(1,(x-px[k])/D.p)),a=U[ids[k]],b=U[ids[k+1]];
        p.setXYZ(i,x+X0+a[0]*(1-u)+b[0]*u,B[3*i+1]+y+a[1]*(1-u)+b[1]*u,B[3*i+2]+(side&&(k===1||k===2)?bow*(k===1?1:-1)*Math.sin(Math.PI*u):0));tint(c,N[mem[k]]);C.set([c.r,c.g,c.b],3*i)}
      p.needsUpdate=g.attributes.color.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()});return o};
  const diag=k=>{const[i,j]=TRUSS.members[k],m=new THREE.MeshStandardMaterial({color:WOOD,roughness:.8}),o=mesh(new THREE.BoxGeometry(D.dl,D.a,D.a),m);
    upd.push((N,U)=>{const[a,b]=[i,j].map(n=>[TRUSS.nodes[n][0]+U[n][0],TRUSS.nodes[n][1]+U[n][1]]);o.position.set((a[0]+b[0])/2+X0,(a[1]+b[1])/2,0);o.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]);tint(m.color,N[k])});return o};
  const gussets=z=>group('',...TRUSS.nodes.map(([x,y],n)=>{const P=n===0?GUSB:n===4?GUSB.map(([a,b])=>[-a,b]).reverse():n<4?GUSA:GUSA.map(([a,b])=>[a,-b]).reverse(),o=slab(P,D.gus,CARD);upd.push((N,U)=>o.position.set(x+X0+U[n][0],y+U[n][1],z));return o}));
  const put=(o,z)=>{const g=group('',o);g.position.z=z;return g},gz=D.a/2+D.gus/2;
  const TOP=[0,1,2,3,4],BOT=[5,6,7,8];
  const plane=s=>({GI:gussets(-s*gz),TC:chord(-D.over,D.top,0,TOP,[0,1,2,3],1),BC:chord(D.p/2-D.reach,D.bot,-D.h,BOT,[4,5,6],0),DG:group('',...[7,8,9,10,11,12,13,14].map(diag)),GO:gussets(s*gz)});
  const F=plane(1),R=plane(-1);for(const k in F)parts[k]=put(F[k],z0);parts.T2=put(group('',...Object.values(R)),-z0);
  // 절점과 함께 내려가는 부품
  const ride=(o,n,x,y,z=0)=>{upd.push((N,U)=>o.position.set(x+X0+U[n][0],y+U[n][1],z));return o};
  const B=D.beam,yb=D.a/2+B.t/2,cross=()=>mesh(new THREE.BoxGeometry(B.b,B.t,B.l),BEAM);
  parts.XB=group('',...TOP.map(n=>ride(cross(),n,n*D.p,yb)));parts.BS=group('',...BOT.map(n=>ride(cross(),n,TRUSS.nodes[n][0],-D.h-yb)));
  const brace=(n,m,y)=>{const o=mesh(new THREE.BoxGeometry(D.brace.l,D.a,D.a),mat(WOOD,{roughness:.8})),a=TRUSS.nodes[n],b=TRUSS.nodes[m],yaw=-Math.atan2(2*D.brace.z,D.p);o.rotation.order='ZYX';
    upd.push((N,U)=>{o.position.set((a[0]+b[0])/2+X0,a[1]+y+(U[n][1]+U[m][1])/2,0);o.rotation.set(0,yaw,Math.atan2(U[m][1]-U[n][1],D.p))});return o};
  parts.TB=group('',...[0,1,2,3].map(i=>brace(i,i+1,0)));parts.BB=group('',...[[5,6],[7,8]].map(([a,b])=>brace(a,b,-D.a/2-B.t-D.a/2)));
  const K=D.deck,yd=D.a/2+B.t+K.t/2,L=D.p-K.g;
  parts.DK=group('',...[0,1,2,3].map(i=>{const r=i<2?1:-1,[c,w]=K.slot,o=slab([[-L/2,-K.w/2],[L/2,-K.w/2],[L/2,-w/2],[L/2-c,-w/2],[L/2-c,w/2],[L/2,w/2],[L/2,K.w/2],[-L/2,K.w/2]].map(([a,b])=>[a*r,b*r]),K.t,'#8fb3b8'),g=group('',o);o.rotation.x=-Math.PI/2;
    upd.push((N,U)=>{g.position.set((i+.5)*D.p+X0,yd+(U[i][1]+U[i+1][1])/2,0);g.rotation.z=Math.atan2(U[i+1][1]-U[i][1],D.p)});return g}));
  // 하중 시험 장치
  const S=D.bar.s,yl=D.a/2+B.t+K.t,rim=D.ring-45,low=rim-D.bucket.h,floor=low-D.drop-D.pad,sh=-D.a/2-floor;
  parts.ST=group('',...[-1,1].map(s=>block(60,sh,150,mat('#8c6a42',{roughness:.9}),s*(D.span/2+2+30),floor+sh/2,0)));
  parts.CU=block(300,D.pad,220,mat('#6d86b3',{roughness:1}),0,floor+D.pad/2,0);
  const bar=group('',block(S,S,46,BEAM,0,0,-27),block(S,S,46,BEAM,0,0,27),block(S,S-3,8,BEAM,0,-1.5,0));parts.LB=group('',ride(bar,2,D.span/2,yl+S/2));
  const cord=mat('#f4f1e2'),yt=yl+S-1.5,hx=S/2+1.5,hook=group('',tube([V3(-hx,yt,0),V3(-hx,yl,0),V3(-1.5,D.ring+4,0)],1.5,cord),tube([V3(hx,yt,0),V3(hx,yl,0),V3(1.5,D.ring+4,0)],1.5,cord),rod(1.5,hx*2,cord,0,yt,0,'x'));
  const ringO=mesh(new THREE.TorusGeometry(6,1.6,10,30),STEEL(),0,D.ring-3,0);hook.add(ringO);parts.RP=group('',ride(hook,2,D.span/2,0));
  const r=D.bucket.r,wall=mesh(new THREE.CylinderGeometry(r,r*.86,D.bucket.h,48,1,true),new THREE.MeshStandardMaterial({color:'#e9a21b',side:THREE.DoubleSide,transparent:true,opacity:.55,roughness:.5}),0,low+D.bucket.h/2,0),bottom=rod(r*.86,3,'#e9a21b',0,low+1.5,0,'y');
  const arc=[];for(let i=0;i<=16;i++){const a=Math.PI*i/16;arc.push(V3(Math.cos(a)*r,rim+Math.sin(a)*(D.ring-9-rim),0))}
  const sand=mesh(new THREE.CylinderGeometry(r*.85,r*.85,1,48),mat('#d8c08a',{roughness:1}));wall.castShadow=false;const buck=group('',wall,bottom,sand,tube(arc,2,STEEL()));parts.BK=group('',ride(buck,2,D.span/2,0));
  const one=forcesAt(D.span/2,1).N,move=trussMove({...TRUSS,loads:loadsAt(D.span/2,1)},MAT.E*D.a*D.a),full=D.fail/g9/1.6/(Math.PI*(r*.85)**2)*1e6;
  const pose=q=>{const t=q%14,s=Math.min(1,t/9),e=t<9?0:Math.min(1,(t-9)/.8),k=t>13?14-t:1,W=D.fail*s*k,N=one.map(v=>v*W),U=move.map(([a,b])=>[a*W*SWAY,b*W*SWAY]);upd.forEach(f=>f(N,U,10*(e*e*(3-2*e))*k));
    const h=Math.max(1,full*s*k);sand.scale.y=h;sand.position.y=low+3+h/2};
  pose(0);return{parts,params:{},floor,pose};
}
