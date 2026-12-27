// 풍동의 풍속, 압력 손실, 날개의 힘, 유선 계산. 첫 화면, 계산기, 본문의 숫자가 모두 이 함수를 쓴다. 양력과 항력 계수는 aerospace/aero.js의 측정값을 쓴다.
// 단위: 길이 m, 속도 m/s, 압력 Pa, 풍량 m³/s, 힘 N
const Tun=(()=>{
const {rho,nu}=Aero,GF=.00980665,CFM=1.699011/3600,MM=9.80665;
const lerp=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0]){const[a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(x-a)/(c-a)}return T[T.length-1][1]};
// 팬: ARCTIC P14 Pro 데이터시트의 P/Q 곡선(12V, PWM 100%)과 제조사의 PWM 시험 성적에서 읽은 값
const PQ=[[0,5.2],[11.68,4.575],[25.96,3.967],[44.93,3.308],[63.65,2.808],[77.32,2.308],[96.39,1.458],[110.9,0]].map(([q,p])=>[q*CFM,p*MM]);
const RPM=[[0,0],[5,0],[6,430],[10,500],[20,720],[30,940],[40,1160],[50,1385],[60,1610],[70,1820],[80,2050],[90,2270],[100,2480]],N0=2480,VS=11.5;
const rpmOf=(duty,v=VS)=>Math.min(lerp(RPM,duty),N0-174*(12-v)),fanP=(Q,n)=>{const s=n/N0;if(s<=0)return 0;const q=Q/s;return q>=PQ[PQ.length-1][0]?0:s*s*lerp(PQ,q)};
const dutyOf=k=>k<.03?0:10+90*(k-.03)/.97;                       // 조절기의 위치(0~1)에 따른 PWM 듀티(%). 프로그램과 같다
// 압력 손실 계수. 시험부의 동압을 기준으로 한다. 식은 NASA TN D-8243, 정류 격자만 층류 관의 식을 쓴다. a는 시험부 안쪽의 한 변(m)
const LAM=.024,As=(2*D.con.h0/1000)**2,Af=Math.PI*(D.dif.r/1000)**2;
function losses(V,{a=D.test.w/1000,cd=.05}={}){
  const A=a*a,m=(A/As)**2,Vc=Math.max(.01,V*A/As/D.set.open),Re=Vc*D.set.cell/1000/nu,L=(D.dif.x1-D.dif.x0)/1000,AR=Af/A,th=Math.atan((D.dif.r/1000-a/Math.sqrt(Math.PI))/L),b=.66;
  return{Re,cone:2*th*180/Math.PI,AR,
    inlet:.5*m,honey:(57/Re*D.set.hc/D.set.cell+1.4)/D.set.open**2*m,screen:(1.5*1.3*(1-b)+(1/b-1)**2)*m,contract:.32*LAM*(D.con.x2-D.con.x1)/1000/a,test:LAM*(D.con.x2-D.dif.x0)/-1000/a,
    model:cd*D.S*1e-6/A,diffuser:(.2+LAM/(8*Math.sin(th))*(AR+1)/(AR-1))*((AR-1)/AR)**2,guard:2*.36*(A/Af)**2}}
const PART=['inlet','honey','screen','contract','test','model','diffuser','guard'],sum=l=>PART.reduce((s,k)=>s+l[k],0);
const sysP=(V,o)=>sum(losses(V,o))*(o?.extra||1)*.5*rho*V*V;
// 팬의 압력과 바람길의 손실이 같아지는 풍속
function solve(duty,o={}){const n=rpmOf(duty),A=(o.a||D.test.w/1000)**2;if(n<=0)return{n:0,V:0,Q:0,q:0,P:0,K:0};let lo=0,hi=25;for(let i=0;i<50;i++){const m=(lo+hi)/2;fanP(m*A,n)>sysP(m,o)?lo=m:hi=m}return{n,V:lo,Q:lo*A,q:.5*rho*lo*lo,P:sysP(lo,o),K:sum(losses(lo,o))*(o.extra||1)}}
// 시험 날개: 바닥을 거울로 보므로 폭이 두 배인 날개의 양력 기울기를 쓴다
const k=Aero.slope(D.ar)/Aero.slope(6),polar=deg=>Aero.polar(deg*Aero.D2R,k),S=D.S*1e-6;
// 벽의 영향: 양력이 있으면 벽이 흐름을 휘게 하여 받음각이 WALL × CL(°)만큼 커진 것과 같고, 힘의 방향도 그만큼 기운다. 상 와류법으로 구한 δ = 0.091
const DEL=.091,WALL=DEL*D.S/D.A/Aero.D2R;
const walled=deg=>{let e=deg,p;for(let i=0;i<30;i++){p=polar(e);e=deg+WALL*p.cl}return{...p,eff:e,cd:p.cd-p.cl*(e-deg)*Aero.D2R}};
// 조절기의 위치(0~1)와 다이얼의 각도(°)에서 예상되는 측정값. L과 D는 g, dp는 차압 센서의 값(Pa)
const at=(pot,deg)=>{const p=walled(deg),w=solve(dutyOf(pot),{cd:p.cd});return{...w,...p,Re:w.V*D.wing.c/1000/nu,L:w.q*S*p.cl/GF,D:w.q*S*p.cd/GF,dp:w.q*(1-1/D.CR**2)}};

// ── 유선 ── 폭 80mm인 통로 속의 얇은 판. 와류 12개를 판에 놓고 벽은 거울상으로 처리한다(쌍곡 코탄젠트의 식). 단위 mm, 풍속 1
const C=(a,b)=>[a,b],mul=(p,q)=>[p[0]*q[0]-p[1]*q[1],p[0]*q[1]+p[1]*q[0]],coth=([x,y])=>{if(Math.abs(x)>9)return[Math.sign(x),0];const d=Math.cosh(2*x)-Math.cos(2*y);return[Math.sinh(2*x)/d,-Math.sin(2*y)/d]};
function field(deg){
  const H=D.test.w,al=deg*Aero.D2R,c=D.wing.c,N=12,ct=Math.cos(al),st=Math.sin(al),pt=s=>[(s-.25)*c*ct,H/2-(s-.25)*c*st],h=Math.PI/(2*H),src=[],vor=[];
  // 실속하면 앞전에 소스를 놓아 떨어진 흐름이 차지하는 폭을 나타낸다
  const u=Math.max(0,Math.min(1,(Math.abs(deg)-6)/5)),m=u*c*Math.abs(st)*.9,le=pt(.01);
  const kern=(x,y,[a,b],sg)=>{const p=coth(C((x-a)*h,(y-b)*h)),q=coth(C((x-a)*h,(y+b)*h));return[p[0]+sg*q[0],p[1]+sg*q[1]]};
  const vel=(x,y,g,part)=>{let U=0,W=0;if(part!=='v'){U=1;if(m){const p=kern(x,y,le,1);U+=m/(4*H)*(p[0]+2);W+=-m/(4*H)*p[1]}}
    if(part!=='s')for(let i=0;i<N;i++){if(!g[i])continue;const p=kern(x,y,vor[i],-1);U+=g[i]/(4*H)*p[1];W+=g[i]/(4*H)*p[0]}return[U,W]};
  for(let i=0;i<N;i++)vor.push(pt((i+.25)/N));const nrm=[st,ct],A=[],B=[];
  for(let i=0;i<N;i++){const q=pt((i+.75)/N),r=[];for(let j=0;j<N;j++){const g=Array(N).fill(0);g[j]=1;const w=vel(...q,g,'v');r.push(w[0]*nrm[0]+w[1]*nrm[1])}const w=vel(...q,[],'s');A.push(r);B.push(-(w[0]*nrm[0]+w[1]*nrm[1]))}
  for(let i=0;i<N;i++){let p=i;for(let r=i;r<N;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[B[i],B[p]]=[B[p],B[i]];for(let r=i+1;r<N;r++){const f=A[r][i]/A[i][i];for(let j=i;j<N;j++)A[r][j]-=f*A[i][j];B[r]-=f*B[i]}}
  const g=Array(N).fill(0);for(let i=N-1;i>=0;i--){let s=B[i];for(let j=i+1;j<N;j++)s-=A[i][j]*g[j];g[i]=s/A[i][i]}
  // 좌표는 가운데가 0이고 위쪽이 양수. 앞전이 위로 들린 각도가 양수다
  const v=(x,y)=>vel(x,y+H/2,g),trace=(x,y,x1=82,ds=1)=>{const P=[[x,y]];for(let i=0;i<400&&x<x1;i++){let[a,b]=v(x,y),n=Math.hypot(a,b)||1,w=v(x+a/n*ds/2,y+b/n*ds/2);n=Math.hypot(...w)||1;x+=w[0]/n*ds;y+=w[1]/n*ds;y=Math.max(-H/2+.3,Math.min(H/2-.3,y));P.push([x,y])}return P};
  return{v,trace,m,gamma:g.reduce((s,x)=>s+x,0),pt:s=>{const q=pt(s);return[q[0],q[1]-H/2]}}}
return{rho,nu,GF,PQ,N0,rpmOf,dutyOf,fanP,losses,PART,sum,sysP,solve,polar,at,S,k,DEL,WALL,field,Af,As}})();
