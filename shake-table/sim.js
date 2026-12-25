// 시험대와 건물 모형의 운동 계산. 길이는 m, 질량은 kg, 힘은 N이다.
// 건물은 층마다 질량 하나를 두고 기둥을 양 끝이 회전하지 않는 보로 본다. 기둥의 강성에서 위층의 무게가 줄이는 몫(6P/5h)을 뺀다.
const DEVICES={none:'없음',brace:'가새',tmd:'동조 질량 감쇠기',iso:'면진 받침'};
const colK=({E=MAT.E,b=D.col.b,t=D.col.t,h=D.h,n=4}={})=>n*12*E*(b*t**3/12)/h**3*1e3;                 // 층 하나의 기둥 강성(N/m)
const buckle=({E=MAT.E,b=D.col.b,t=D.col.t,h=D.h,n=4}={})=>n*Math.PI**2*E*(b*t**3/12)/h**2;           // 한 층의 기둥이 좌굴하는 하중(N). 위 끝이 옆으로 움직이는 경우
const cordK=()=>{const c=2*D.cord.x/D.cord.l;return 4*MAT.cordEA/D.cord.l*c*c*1e3};                   // 당긴 대각 줄 네 가닥의 수평 강성(N/m)
// 층의 질량, 층간 강성, 층간 축력. mt는 꼭대기에 매단 추의 질량
function storeys(n,{m,k,h=D.h,brace=false,mt=0}={}){
  const M=Array.from({length:n},(_,i)=>m??(i===n-1?MASS.roof:MASS.floor)),K=[],P=[];let W=mt*MAT.g;
  for(let i=n-1;i>=0;i--){W+=M[i]*MAT.g;P[i]=W;K[i]=(k??colK())-1.2*W/(h/1e3)+(brace?cordK():0)}
  return{M,K,P};
}
const chain=K=>K.map((_,i)=>K.map((_,j)=>i===j?K[i]+(K[i+1]||0):Math.abs(i-j)===1?-K[Math.max(i,j)]:0));
// 대칭 행렬의 고유값과 고유 벡터 (야코비 회전). 돌려주는 모드는 진동수가 낮은 순서다
function modes(M,K){
  const n=M.length,A=K.map((r,i)=>r.map((v,j)=>v/Math.sqrt(M[i]*M[j]))),V=A.map((_,i)=>A.map((_,j)=>+(i===j)));
  for(let s=0;s<60;s++){let off=0;for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){off+=A[p][q]**2;if(Math.abs(A[p][q])<1e-14)continue;
    const th=.5*Math.atan2(2*A[p][q],A[q][q]-A[p][p]),c=Math.cos(th),s=Math.sin(th);
    for(let k=0;k<n;k++){const a=A[k][p],b=A[k][q];A[k][p]=c*a-s*b;A[k][q]=s*a+c*b}for(let k=0;k<n;k++){const a=A[p][k],b=A[q][k];A[p][k]=c*a-s*b;A[q][k]=s*a+c*b}
    for(let k=0;k<n;k++){const a=V[k][p],b=V[k][q];V[k][p]=c*a-s*b;V[k][q]=s*a+c*b}}if(off<1e-20)break}
  return A.map((_,i)=>{const v=V.map((r,k)=>r[i]/Math.sqrt(M[k])),t=v[n-1]||1;return{f:Math.sqrt(Math.max(0,A[i][i]))/(2*Math.PI),v:v.map(x=>x/t)}}).sort((a,b)=>a.f-b.f);
}
// 검산용: 운동 방정식 m·x″ + k·x = 0을 시간에 따라 직접 풀어(룽게·쿠타) 꼭대기가 0을 지나는 간격으로 1차 고유 진동수를 구한다
function freeRun(n,{T=20,dt=2e-4,...o}={}){
  const s=storeys(n,o),K=chain(s.K),acc=x=>K.map((r,i)=>-r.reduce((a,k,j)=>a+k*x[j],0)/s.M[i]),add=(a,b,h)=>a.map((v,i)=>v+b[i]*h);let x=s.M.map((_,i)=>Math.sin((i+1)/n*Math.PI/2)),v=s.M.map(()=>0),first=0,last=0,c=0;
  for(let t=0;t<T;t+=dt){const y=x[n-1],a1=acc(x),v2=add(v,a1,dt/2),a2=acc(add(x,v,dt/2)),v3=add(v,a2,dt/2),a3=acc(add(x,v2,dt/2)),v4=add(v,a3,dt),a4=acc(add(x,v3,dt));x=x.map((q,i)=>q+dt/6*(v[i]+2*v2[i]+2*v3[i]+v4[i]));v=v.map((q,i)=>q+dt/6*(a1[i]+2*a2[i]+2*a3[i]+a4[i]));if(y<0&&x[n-1]>=0){const z=t+dt*y/(y-x[n-1]);if(!first)first=z;else c++;last=z}}
  return c/(last-first);
}
const natural=(n,o={})=>{const s=storeys(n,o);return modes(s.M,chain(s.K))};
// 1차 모드의 등가 질량(꼭대기의 변위를 1로 본 값)과 자극 계수
const modal=(n,o={})=>{const s=storeys(n,o),{f,v}=modes(s.M,chain(s.K))[0],m=s.M.reduce((a,x,i)=>a+x*v[i]**2,0);return{f,v,m,part:s.M.reduce((a,x,i)=>a+x*v[i],0)/m}};
// 감쇠기의 조정: 바닥이 흔들릴 때의 최적값 f = √(1−μ/2)/(1+μ) (Connor의 식). 줄의 길이는 추의 가운데까지
const tune=n=>{const q=modal(n,{mt:MASS.tmd}),mu=MASS.tmd/q.m,f=q.f*Math.sqrt(1-mu/2)/(1+mu);return{f1:q.f,mu,f,L:MAT.g/(2*Math.PI*f)**2,zopt:Math.sqrt(mu*(3-mu/2)/(8*(1+mu)*(1-mu/2)))}};
const isoFreq=()=>Math.sqrt(MAT.g/(D.iso.Leff/1e3))/(2*Math.PI);
// 전체 운동 방정식. 자유도는 [받침틀(면진일 때)], 층…, [추(감쇠기일 때)]. C는 점성 감쇠, eta는 건물의 감쇠비 × 2(복소 강성)
function system(n,dev,zeta=MAT.zeta){
  const mt=dev==='tmd'?MASS.tmd:0,s=storeys(n,{brace:dev==='brace',mt});let M=[...s.M],K=chain(s.K),H=K.map(r=>r.map(v=>v*2*zeta)),C=K.map(r=>r.map(()=>0)),i0=0;
  const grow=(A,top)=>{const m=A.length+1,B=Array.from({length:m},()=>Array(m).fill(0));A.forEach((r,i)=>r.forEach((v,j)=>B[i+top][j+top]=v));return B};
  if(dev==='iso'){i0=1;const mb=MASS.frame+MASS.upper,W=(mb+M.reduce((a,b)=>a+b,0))*MAT.g,kb=W/(D.iso.Leff/1e3),cb=2*MAT.zIso*Math.sqrt(kb*W/MAT.g);[K,H,C]=[K,H,C].map(A=>grow(A,1));M=[mb,...M];const k=s.K[0];K[0][0]=k+kb;K[0][1]=K[1][0]=-k;H[0][0]=2*zeta*k;H[0][1]=H[1][0]=-2*zeta*k;C[0][0]=cb}
  if(mt){const t=tune(n),kd=mt*(2*Math.PI*t.f)**2,cd=2*MAT.zTmd*Math.sqrt(kd*mt),e=M.length;[K,H,C]=[K,H,C].map(A=>grow(A,0));M=[...M,mt];for(const[A,v]of[[K,kd],[C,cd]]){A[e][e]+=v;A[e-1][e-1]+=v;A[e][e-1]-=v;A[e-1][e]-=v}}
  return{M,K,H,C,i0,n};
}
// 바닥이 진폭 X(m), 진동수 f(Hz)로 흔들릴 때의 정상 상태. 바닥에 대한 상대 변위의 복소 진폭 [실수, 허수]를 돌려준다
function steadyU(S,f,X){
  const w=2*Math.PI*f,n=S.M.length,A=S.M.map((m,i)=>[...S.M.map((_,j)=>[S.K[i][j]-(i===j?m*w*w:0),S.H[i][j]+w*S.C[i][j]]),[m*w*w*X,0]]);
  const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],div=(a,b)=>{const d=b[0]**2+b[1]**2;return[(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d]};
  for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.hypot(...A[r][i])>Math.hypot(...A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];for(let r=0;r<n;r++)if(r!==i){const q=div(A[r][i],A[i][i]);for(let c=i;c<=n;c++){const t=mul(q,A[i][c]);A[r][c]=[A[r][c][0]-t[0],A[r][c][1]-t[1]]}}}
  return A.map((r,i)=>div(r[n],r[i]));
}
// 한 조건의 결과(mm): 층마다의 절대 변위 진폭, 층간 변위의 최댓값, 받침과 추의 상대 변위
function respond(n,dev,f,e,zeta){
  const S=system(n,dev,zeta),X=e/1e3,u=steadyU(S,f,X),abs=u.map(([a,b])=>Math.hypot(a+X,b)*1e3),fl=u.slice(S.i0,S.i0+n),lo=[S.i0?u[0]:[0,0],...fl];
  return{u,S,floors:abs.slice(S.i0,S.i0+n),drift:Math.max(...fl.map((a,i)=>Math.hypot(a[0]-lo[i][0],a[1]-lo[i][1])*1e3)),iso:S.i0?Math.hypot(...u[0])*1e3:0,tmd:dev==='tmd'?Math.hypot(u[n][0]-u[n-1][0],u[n][1]-u[n-1][1])*1e3:0};
}
// 크랭크: 회전각 a(rad)에서 시험대의 변위(mm)와 가속도(mm/s², 각속도 w)
const slider=(a,e,L=D.crank.L)=>e*Math.cos(a)+Math.sqrt(L*L-(e*Math.sin(a))**2)-L;
const sliderAcc=(a,e,w,L=D.crank.L)=>{const s=Math.sin(a),c=Math.cos(a),q=Math.sqrt(L*L-e*e*s*s);return -w*w*(e*c+(e*e*(c*c-s*s))/q+(e**4*s*s*c*c)/q**3)};
// 크랭크 축에 필요한 토크의 최댓값(N·m): 움직이는 질량 m(kg), 마찰력 F(N)
function crankTorque({e,f,m,F=4,L=D.crank.L}){const w=2*Math.PI*f;let T=0;for(let i=0;i<720;i++){const a=i*Math.PI/360,h=1e-4,v=(slider(a+h,e,L)-slider(a-h,e,L))/(2*h);T=Math.max(T,Math.abs((m*sliderAcc(a,e,w,L)/1e3+Math.sign(v)*F)*v/1e3))}return T}
// 기준 모터(37D, 30:1)의 회전수와 토크 직선. 12V에서 무부하 330rpm, 구속 토크 1.37N·m
const MOTOR={rpm:330,stall:140*MAT.g/1e3,amp:5.5,v:12,limit:100*MAT.g/1e3};
const VM=11.5; // 퓨즈와 다이오드를 지난 뒤 모터에 걸리는 전압
const motorRpm=(duty,T=0)=>Math.max(0,MOTOR.rpm*(duty*VM/MOTOR.v-T/MOTOR.stall));
