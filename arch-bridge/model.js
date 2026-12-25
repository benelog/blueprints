// 아치교의 3D 모형. x는 다리의 길이 방향, y는 위쪽, z는 폭 방향이다. 원점은 바닥판 윗면의 가운데다.
// pose(q)는 시험 순서다. q초에 따라 쐐기를 밀어 틀을 내리고 빼낸 뒤, 가운데와 치우친 위치에 차례로 하중을 늘린다.
// 빨간 선은 추력선이고, 두 번째 위치에서 예상 붕괴 하중에 이르면 힌지 네 개를 중심으로 블록이 회전한다.
const LINES={};
const lineAt=(key,W)=>LINES[key+Math.round(W)]??=(()=>{const l=AT[key],r=thrustEq(ARCH,W,l,18),g=thrustGraph(ARCH,W,l,r.H,r.V,[r.p[0].x,r.p[0].y]);return[g.line[0],...g.line.slice(1).filter(p=>p[0]<r.p[ARCH.n].x),[r.p[ARCH.n].x,r.p[ARCH.n].y]].map(up)})();
function archBuild(){
  const WOOD=[mat('#dcb980',{roughness:.85}),mat('#cba46a',{roughness:.85})],GRIT=mat('#6a4a3a',{roughness:1}),PLY=mat('#e6d3a8',{roughness:.9}),BASE=mat('#a9793f',{roughness:.85}),BAR=mat('#8c5a2b',{roughness:.8}),CORD=mat('#f4f1e2'),b=D.b,parts={};
  const flat=(P,w,m,z=0)=>{const o=slab(P,w,m);o.position.z=z;return o},mirror=P=>P.map(([x,y])=>[-x,y]).reverse();
  // 받침
  const st=D.stand,rim=D.ring-45,low=rim-D.bucket.h,floor=low-D.drop-D.pad,sh=-D.base.t-floor;
  parts.ST=group('',...[-1,1].map(s=>block(st.l,sh,st.w,mat('#6d6a5c',{roughness:.95}),s*(D.gap/2+st.l/2),floor+sh/2,0)));
  parts.BP=block(D.base.l,D.base.t,D.base.w,BASE,0,-D.base.t/2,0);
  const q=ARCH.phi,skew=[[-D.toe,0],[-D.toe-D.ab.h*D.slope,D.ab.h]],gd=D.grit/Math.cos(q);
  parts.AB=group('',flat(abut(1),b,WOOD[1]),flat(abut(-1).reverse(),b,WOOD[1]),flat([[skew[0][0]-gd,0],skew[0],skew[1],[skew[1][0]-gd,D.ab.h]],b,GRIT));
  parts.SC=group('',...[-1,1].flatMap(s=>D.ab.sx.flatMap(x=>[-1,1].flatMap(z=>[rod(2,41,STEEL(),s*x,-D.base.t+24.5,z*D.ab.sz,'y'),mesh(new THREE.CylinderGeometry(2,4,4,24),STEEL(),s*x,-D.base.t+2,z*D.ab.sz)]))));
  // 가설 틀. 좌우 반쪽이 따로 움직인다
  const side=s=>P=>s>0?P:mirror(P),W1=[],HALF=[];
  const move=(o,s,list)=>{const g=group('',o);list.push([g,s]);return g};
  const Z=[-D.rib.z,D.rib.z];
  parts.WD=group('',...[-1,1].flatMap(s=>Z.flatMap(z=>[move(flat(side(s)(WEDGE[0]),D.wedge.w,mat('#b98a4a',{roughness:.9}),z),s,W1),move(flat(side(s)(WEDGE[1]),D.wedge.w,PLY,z),s,HALF)])));
  parts.FR=group('',...[-1,1].flatMap(s=>Z.map(z=>move(flat(side(s)(RIB),D.rib.t,PLY,z),s,HALF))));
  parts.CB=group('',...[-1,1].flatMap(s=>D.tie.x.map(x=>move(block(D.tie.s,D.tie.s,D.rib.gap,BAR,s*x,D.rib.y+D.tie.s/2,0),s,HALF))));
  // 아치 링. 블록마다 회전 기준을 원호 중심 좌표로 두어 sway의 결과를 그대로 쓴다
  const RING=[],blockAt=i=>{const g=group('',flat(blockWood(i),b,WOOD[i%2]),flat(blockGrit(i),b,GRIT));RING[i]=g;return g};
  parts.VL=group('',...[0,1,2,3,4].map(blockAt));parts.KS=blockAt(5);parts.VR=group('',...[6,7,8,9,10].map(blockAt));
  parts.KS.children[1].userData.nostl=true;
  const carry=(g,m)=>{const[x,y,u,v,a]=m,y0=y+D.yc,v0=v+D.yc;g.rotation.z=a;g.position.set(u-(x*Math.cos(a)-y0*Math.sin(a)),v0-(x*Math.sin(a)+y0*Math.cos(a)),0)};
  // 멈춤 띠: 9번 블록 윗면에서 하중봉의 아래쪽
  const tm=ARCH.mid[D.weak],face=ARCH.R*Math.cos(ARCH.a/2)+D.t,on=(q,r,u)=>[r*Math.sin(q)+u*Math.cos(q),r*Math.cos(q)-u*Math.sin(q)+D.yc],k=D.strip.s;
  const strip=block(k,k,b,mat('#c8201c'),...on(tm,face+k/2,D.bar.s/2+k/2),0);strip.rotation.z=-tm;const stripG=group('',strip);parts.TS=stripG;
  // 하중 시험 장치
  const pad=block(280,D.pad,220,mat('#6d86b3',{roughness:1}),0,floor+D.pad/2,0);parts.CU=pad;
  // 하중봉: 한 면에 끈 홈 두 곳, 반대 면에 고리 홈 한 곳. 위쪽 봉과 아래쪽 봉은 같은 부품이고 위아래를 뒤집어 쓴다
  const S=D.bar.s,L=D.bar.l,nz=D.bar.z,gw=5,gd2=D.bar.g,prof=[[-L/2,-S/2],[-gw/2,-S/2],[-gw/2,-S/2+gd2],[gw/2,-S/2+gd2],[gw/2,-S/2],[L/2,-S/2],[L/2,S/2],[nz+gw/2,S/2],[nz+gw/2,S/2-gd2],[nz-gw/2,S/2-gd2],[nz-gw/2,S/2],[-nz+gw/2,S/2],[-nz+gw/2,S/2-gd2],[-nz-gw/2,S/2-gd2],[-nz-gw/2,S/2],[-L/2,S/2]];
  const bar=flip=>{const o=slab(prof,S,BAR);o.rotation.set(flip?Math.PI:0,Math.PI/2,0,'XYZ');return group('',o)},topBar=bar(false),lowBar=bar(true);parts.LB=group('',topBar,lowBar);
  const r0=D.cord/2,seg=n=>Array.from({length:n},()=>link3(r0,CORD)),loops=[-1,1].map(()=>seg(6)),hang=seg(5),ring=mesh(new THREE.TorusGeometry(6,1.6,10,30),STEEL());parts.RP=group('',...loops.flat(),...hang,ring);
  const r=D.bucket.r,wall=mesh(new THREE.CylinderGeometry(r,r*.86,D.bucket.h,48,1,true),new THREE.MeshStandardMaterial({color:'#e9a21b',side:THREE.DoubleSide,transparent:true,opacity:.55,roughness:.5}),0,low+D.bucket.h/2,0),bottom=rod(r*.86,3,'#e9a21b',0,low+1.5,0,'y'),arc=[];wall.castShadow=false;
  for(let i=0;i<=16;i++){const a=Math.PI*i/16;arc.push(V3(Math.cos(a)*r,rim+Math.sin(a)*(D.ring-9-rim),0))}
  const sand=mesh(new THREE.CylinderGeometry(1,1,1,8),mat('#d8c08a',{roughness:1})),buck=group('',wall,bottom,sand,tube(arc,2,STEEL()));parts.BK=group('',buck);
  // 봉의 자리 (x,y,기울기)에 맞춰 끈, 아래쪽 봉, 양동이를 놓는다. 끈의 길이는 가운데 시험에서 정한 값으로 일정하다
  const yl0=-D.base.t-D.low-S/2,LONG=D.crown+S/2-yl0,c=S/2+r0,e=S/2-gd2+r0;
  const rig=(x,y,a)=>{const R=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)],P=[R(-c,-c),R(-c,e),R(c,e),R(c,-c)],yb=y-LONG,dy=yb-yl0,right=P[3][0]>P[2][0]-1e-6?P[3]:P[2];
    topBar.position.set(x,y,0);topBar.rotation.z=a;lowBar.position.set(x,yb,0);
    loops.forEach((l,i)=>{const z=(i?1:-1)*nz,B=[[x-c,yb-e],[x+c,yb-e]];[[P[0],B[0]],[right,B[1]],[P[0],P[1]],[P[1],P[2]],[P[2],right],[B[0],B[1]]].forEach(([p,q],k)=>setLink(l[k],[...p,z],[...q,z]))});
    const T=[[x-c,yb+e],[x+c,yb+e],[x-c,yb-c],[x+c,yb-c]],w=D.ring+4+dy;[[T[0],T[1]],[T[0],T[2]],[T[1],T[3]],[T[2],[x-3,w]],[T[3],[x+3,w]]].forEach(([p,q],k)=>setLink(hang[k],[...p,0],[...q,0]));
    ring.position.set(x,D.ring+dy,0);buck.position.set(x,dy,0);return dy};
  // 추력선과 힌지 표시
  const RED=new THREE.MeshStandardMaterial({color:'#e0241c',emissive:'#e0241c',emissiveIntensity:.5}),line=Array.from({length:14},()=>mesh(new THREE.CylinderGeometry(2,2,1,10),RED)),pins=FAIL.P.map(()=>mesh(new THREE.CylinderGeometry(5,5,4,24),mat('#17160f')));pins.forEach(p=>p.rotation.x=Math.PI/2);
  const marks=new THREE.Group();marks.add(...line,...pins);line.concat(pins).forEach(o=>o.castShadow=false);
  // 모래의 높이: 빈 양동이 1kg을 뺀 질량을 밀도 1.6kg/L로 나눈 부피가 원뿔대를 채운다
  const lev=kg=>{const V=Math.max(0,kg-1)/1.6*1e6,b0=r*.86,m=r*.14/D.bucket.h;let h=1;for(let i=0;i<30;i++)h=V/(Math.PI*(b0*b0+b0*m*h+m*m*h*h/3));return Math.max(1,h)};
  const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},zf=b/2+3;
  const pose=t0=>{const t=t0%20,slide=ease(t/1.5),out=ease((t-1.8)/1.6),drop=(D.wedge.b-D.wedge.a)/D.wedge.l*D.wedge.out;
    W1.forEach(([g,s])=>{g.position.set(-s*D.wedge.out*slide,0,out*260);g.visible=out<1});HALF.forEach(([g])=>{g.position.set(0,-drop*slide,out*260);g.visible=out<1});
    const w1=20*g9*Math.max(0,Math.min(1,(t-3.6)/3))*(1-ease((t-7.6)/.8)),go=ease((t-8.6)/1.2),w2=D.fail*Math.max(0,Math.min(1,(t-10)/4)),fall=ease((t-14.2)/1.6)*.229;
    const m=fall?sway(ARCH,FAIL,fall):null;RING.forEach((g,i)=>carry(g,m?m.at(i):[0,0,0,0,0]));carry(stripG,m?m.at(D.weak):[0,0,0,0,0]);
    let a=-tm*go,[x,y]=on(tm*go,face+S/2+6*Math.sin(Math.PI*go),0);if(m){const p=moved(m.at(D.weak),[x,y-D.yc]);x=p[0];y=p[1]+D.yc;a+=m.at(D.weak)[4]}
    const dy=rig(x,y,a);pad.position.x=x*(go>0?1:0);const h=lev((w1+w2)/g9);if(Math.abs(h-(sand.userData.h||0))>.5){sand.userData.h=h;sand.geometry.dispose();sand.geometry=new THREE.CylinderGeometry(r*(.86+.14*h/D.bucket.h)-2,r*.86-2,h,48);sand.position.y=low+3+h/2}
    const show=t>=3.6&&!m&&(go===0||go===1),P=show?lineAt(go?'weak':'mid',go?w2:w1):null;line.forEach((o,i)=>{o.visible=!!P&&i<P.length-1;if(o.visible)setLink(o,[...P[i],zf],[...P[i+1],zf])});
    pins.forEach((o,i)=>{o.visible=!!m;if(m)o.position.set(m.P[i][0],m.P[i][1]+D.yc,zf)});return{t,x,y,a,dy,w:w1+w2}};
  pose(0);return{parts,params:{},floor,extra:marks,pose};
}
