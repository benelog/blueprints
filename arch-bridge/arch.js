// 쐐기 블록 아치의 해석. 단위는 mm, N. x는 오른쪽, y는 위쪽이고 원점은 아치의 원호 중심이다.
// 가정: 블록은 변형하지 않는 강체, 이음면은 인장력을 받지 못한다.
//   archGeom({L,f,t,n,b,rho}) 안지름 쪽 꼭짓점의 지간 L, 라이즈 f, 두께 t, 블록 수 n(홀수), 폭 b, 밀도 rho(kg/m³)
//   이음면 j=0..n은 왼쪽 받침에서 오른쪽 받침 순서이고, I[j]는 안쪽(아래) 모서리, O[j]는 바깥쪽(위) 모서리다.
function archGeom({L,f,t,n,b,rho}){
  const R=(L*L/4+f*f)/(2*f),phi=Math.asin(L/2/R),a=2*phi/n,h=t/Math.cos(a/2),th=Array.from({length:n+1},(_,j)=>-phi+j*a),at=r=>th.map(q=>[r*Math.sin(q),r*Math.cos(q)]),I=at(R),O=at(R+h),w=[],xc=[],yc=[];
  for(let i=0;i<n;i++){const P=[I[i],I[i+1],O[i+1],O[i]];let A=0,X=0,Y=0;P.forEach(([x,y],k)=>{const[u,v]=P[(k+1)%4],c=x*v-u*y;A+=c/2;X+=(x+u)*c/6;Y+=(y+v)*c/6});xc.push(X/A);yc.push(Y/A);w.push(Math.abs(A)*b*1e-9*rho*9.81)}
  return{L,f,t,n,b,rho,R,phi,a,h,th,I,O,w,xc,yc,mid:th.slice(1).map(q=>q-a/2),weight:w.reduce((s,v)=>s+v,0)};
}
// 하중 W(N)가 놓인 블록과 세로선의 위치. 블록 k의 윗면 가운데에 높이가 2e인 하중봉을 놓는다
const loadOn=(G,k,e=0)=>({k,x:(G.R*Math.cos(G.a/2)+G.t+e)*Math.sin(G.mid[k])});
// 이음면 j의 왼쪽에 있는 세로 하중의 합과 원점에 대한 모멘트
const loadsLeft=(G,W,l)=>{const S=[0],M=[0];for(let i=0;i<G.n;i++){const q=i===l.k?W:0;S.push(S[i]+G.w[i]+q);M.push(M[i]+G.w[i]*G.xc[i]+q*l.x)}return{S,M}};
// 이음면의 가운데에서 두께의 s배 안을 지나는 추력선이 있는지 찾는다. 미지수는 왼쪽 받침의 수평력 H, 수직력 V, 원점에 대한 모멘트 M.
// 부등식은 이음면마다 두 개이고 미지수에 대해 일차식이므로, 부등식 세 개가 등호인 꼭짓점을 모두 조사한다
function feasible(G,Q,s,mu=0){
  const c=[];if(mu)G.th.forEach((q,j)=>{const S=Math.sin(q),C=Math.cos(q);for(const g of[1,-1])c.push([g*S-mu*C,g*C+mu*S,0,(g*C+mu*S)*Q.S[j]])}); // |T| <= mu·N
  for(let j=0;j<=G.n;j++)for(const g of[1,-1]){const u=(1-g*s)/2,x=G.I[j][0]+(G.O[j][0]-G.I[j][0])*u,y=G.I[j][1]+(G.O[j][1]-G.I[j][1])*u;c.push([g*y,-g*x,g,g*(Q.M[j]-x*Q.S[j])])} // c·(H,V,M) <= c3
  const ok=[],m=c.length;
  for(let a=0;a<m;a++)for(let b=a+1;b<m;b++){const A=c[a],B=c[b],px=A[1]*B[2]-A[2]*B[1],py=A[2]*B[0]-A[0]*B[2],pz=A[0]*B[1]-A[1]*B[0];
    for(let d=b+1;d<m;d++){const C=c[d],D=px*C[0]+py*C[1]+pz*C[2];if(Math.abs(D)<1e-9)continue;
      const r0=A[3],r1=B[3],r2=C[3],H=(r0*(B[1]*C[2]-B[2]*C[1])-A[1]*(r1*C[2]-B[2]*r2)+A[2]*(r1*C[1]-B[1]*r2))/D;if(!(H>0))continue;
      const V=(A[0]*(r1*C[2]-B[2]*r2)-r0*(B[0]*C[2]-B[2]*C[0])+A[2]*(B[0]*r2-r1*C[0]))/D,M=(A[0]*(B[1]*r2-r1*C[1])-A[1]*(B[0]*r2-r1*C[0])+r0*(B[0]*C[1]-B[1]*C[0]))/D;
      let f=true;for(const q of c)if(q[0]*H+q[1]*V+q[2]*M>q[3]+1e-6*(Math.abs(q[2]*M)+Math.abs(q[3])+1)*1e-1){f=false;break}if(f)ok.push([H,V,M])}}
  return ok}
// 힘의 평형식으로 구한 추력선. 편심이 가장 작은(두께의 가운데에 가장 가까운) 선을 고른다. s<=1이면 아치 안에 들어온다
function thrustEq(G,W,l,it=26){
  const Q=loadsLeft(G,W,l);let lo=0,hi=1,best=feasible(G,Q,1);while(!best.length&&hi<64){lo=hi;hi*=2;best=feasible(G,Q,hi)}if(!best.length)return null;
  for(let i=0;i<it;i++){const m=(lo+hi)/2,r=feasible(G,Q,m);if(r.length){hi=m;best=r}else lo=m}
  const[H,V,M]=[0,1,2].map(k=>best.reduce((s,v)=>s+v[k],0)/best.length);return{s:hi,...thrustFrom(G,Q,H,V,M)}}
// 받침력을 알 때 이음면마다 합력이 지나는 점, 편심 e(바깥쪽이 +), 수직력 N, 전단력 T
const thrustFrom=(G,Q,H,V,M)=>({H,V,M,Q,p:G.th.map((q,j)=>{const Fy=V-Q.S[j],m=M-Q.M[j],s=Math.sin(q),c=Math.cos(q),N=H*c-Fy*s,T=H*s+Fy*c,r=-m/N,e=r-G.R-G.h/2;return{x:r*s,y:r*c,r,e,N,T,mu:Math.abs(T)/N}})});
// 도해법: 하중선과 극점으로 힘의 다각형을 그리고, 같은 기울기의 선분을 하중의 작용선마다 이어 붙인 연력도와 이음면의 교점을 구한다
function thrustGraph(G,W,l,H,V,start){
  const F=[];for(let i=0;i<G.n;i++){const v=[[G.xc[i],G.w[i],i]];if(i===l.k)v.push([l.x,W,i]);v.sort((a,b)=>a[0]-b[0]);F.push(...v)}
  const line=[start],rays=[[H,V]];let[x,y]=start,v=V;const seg=[];
  for(const[u,p]of F){y+=(u-x)*v/H;seg.push([x,line.at(-1)[1],u,y,v/H]);x=u;line.push([u,y]);v-=p;rays.push([H,v])}
  seg.push([x,y,x+1e4,y+1e4*v/H,v/H]);
  // 이음면 j에서 왼쪽 블록까지의 힘을 모두 합친 선분의 연장선과 만나는 점
  let c=0;const pts=G.th.map((q,j)=>{while(c<F.length&&F[c][2]<j)c++;const[x0,y0,,,m]=seg[c],s=Math.sin(q),co=Math.cos(q),r=(y0-m*x0)/(co-m*s);return[r*s,r*co]});
  return{line,rays,pts,loads:F}}
// 붕괴 기구: 네 이음면의 안쪽과 바깥쪽 모서리에 번갈아 힌지가 생긴다. 가상 일의 원리로 기구마다 하중을 구하고 가장 작은 값을 고른다
function collapse(G,l,{cut=0}={}){
  const pt=(j,out)=>{const u=out?1-cut/G.h:cut/G.h;return[G.I[j][0]+(G.O[j][0]-G.I[j][0])*u,G.I[j][1]+(G.O[j][1]-G.I[j][1])*u]};let best={W:Infinity};
  for(let a=0;a<G.n-2;a++)for(let b=a+1;b<G.n-1;b++)for(let c=b+1;c<G.n;c++)for(let d=c+1;d<=G.n;d++)for(const o of[false,true]){
    const P=[pt(a,o),pt(b,!o),pt(c,o),pt(d,!o)],r=mechOf(P,o?1:-1);if(!r)continue;
    // 힌지가 있는 모서리의 반대쪽이 벌어지는 방향으로 돌아야 한다
    const w=[0,r[0].w,r[1].w,r[2].w,0],sg=o?1:-1;if(![0,1,2,3].every(i=>(w[i+1]-w[i])*(i%2?-sg:sg)>1e-12))continue;
    const v=i=>i<a||i>=d?null:i<b?r[0]:i<c?r[1]:r[2],dy=(i,x)=>{const q=v(i);return q?q.w*(x-q.c[0]):0};
    let U=0;for(let i=a;i<d;i++)U+=G.w[i]*dy(i,G.xc[i]);const q=-dy(l.k,l.x);if(q<=1e-9)continue;const W=U/q;if(W>0&&W<best.W)best={W,j:[a,b,c,d],out:[o,!o,o,!o],P,rot:r}}
  return best}
// 힌지 네 개로 이어진 막대 세 개의 순간 회전 중심 c와 각속도 w(반시계 방향이 +). w1은 첫 막대의 각속도다
function mechOf([A,B,C,D],w1=1){
  const x=(p,q)=>p[0]*q[1]-p[1]*q[0],u=[B[0]-A[0],B[1]-A[1]],v=[C[0]-D[0],C[1]-D[1]],k=x(u,v);if(Math.abs(k)<1e-9)return null;
  const s=x([D[0]-A[0],D[1]-A[1]],v)/k,O=[A[0]+u[0]*s,A[1]+u[1]*s];
  const ratio=(P,X,Y)=>{const dx=P[0]-X[0],dy=P[1]-X[1],ex=P[0]-Y[0],ey=P[1]-Y[1];return Math.abs(ex)>Math.abs(ey)?dx/ex:dy/ey}; // w(Y)=w(X)*ratio
  const w2=w1*ratio(B,A,O),w3=w2*ratio(C,O,D),all=[[A,w1],[O,w2],[D,w3]];return all.every(q=>Number.isFinite(q[1]))?all.map(([c,w])=>({c,w})):null}
// 평형식만으로 구한 붕괴 하중(N): 두께 안에 추력선이 하나도 남지 않는 하중을 이분법으로 찾는다. 기구로 구한 값의 검산에 쓴다
const collapseEq=(G,l,top=1e4)=>{let a=0,b=top;const ok=W=>feasible(G,loadsLeft(G,W,l),1).length>0;if(ok(b))return Infinity;if(!ok(0))return 0;for(let i=0;i<34;i++){const m=(a+b)/2;ok(m)?a=m:b=m}return a};
// 미끄러지지 않는 데 필요한 가장 작은 마찰 계수. 추력선이 두께 안에 있다는 조건도 함께 만족해야 한다
const needMu=(G,W,l)=>{const Q=loadsLeft(G,W,l);let a=0,b=3;if(!feasible(G,Q,1,b).length)return null;for(let i=0;i<22;i++){const m=(a+b)/2;feasible(G,Q,1,m).length?b=m:a=m}return b};
// 붕괴 기구가 유한한 각도 q(rad)만큼 움직였을 때 블록마다의 회전각과 이동. [회전 중심 x, y, 옮겨 간 x, y, 회전각]
function sway(G,c,q){
  const[A,B,C,D]=c.P,s=Math.sign(c.rot[0].w),turn=(p,o,a)=>{const x=p[0]-o[0],y=p[1]-o[1];return[o[0]+x*Math.cos(a)-y*Math.sin(a),o[1]+x*Math.sin(a)+y*Math.cos(a)]},len=(p,r)=>Math.hypot(p[0]-r[0],p[1]-r[1]),ang=(p,r)=>Math.atan2(r[1]-p[1],r[0]-p[0]);
  const B1=turn(B,A,s*q),r1=len(B,C),r2=len(D,C),d=len(B1,D),u=(r1*r1-r2*r2+d*d)/(2*d),h=Math.sqrt(Math.max(0,r1*r1-u*u)),e=ang(B1,D),two=[1,-1].map(g=>[B1[0]+u*Math.cos(e)-g*h*Math.sin(e),B1[1]+u*Math.sin(e)+g*h*Math.cos(e)]),C1=two.sort((a,b)=>len(a,C)-len(b,C))[0];
  const a2=ang(B1,C1)-ang(B,C),a3=ang(D,C1)-ang(D,C);
  return{P:[A,B1,C1,D],at:i=>i<c.j[0]||i>=c.j[3]?[0,0,0,0,0]:i<c.j[1]?[...A,...A,s*q]:i<c.j[2]?[...B,...B1,a2]:[...D,...D,a3]}}
const moved=([x,y,u,v,a],[p,q])=>[u+(p-x)*Math.cos(a)-(q-y)*Math.sin(a),v+(p-x)*Math.sin(a)+(q-y)*Math.cos(a)];
