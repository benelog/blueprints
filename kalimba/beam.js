// 건반의 진동 계산. 오일러-베르누이 보의 유한 요소법으로 고유 진동수와 진동 모양을 구한다. 길이는 mm, 주파수는 Hz.
// 좌표 x는 앞 받침봉이 0, 자유단 쪽이 +이다. 절점마다 처짐과 기울기 두 값을 갖는다.
//   BEAM.solve({L,h,b,E,rho,R,sup:[[x,k],…],tail,clamp}) → {f:[3개],x,w:[3개의 진동 모양],react:[받침의 반력 N/진폭 mm]}
//     sup은 받침의 위치와 스프링 상수(N/m, 생략하면 단단한 받침), clamp가 있으면 그 자리에서 처짐과 기울기가 모두 0
const BEAM=(()=>{
  const BL=[1.8751040687,4.6940911330,7.8547574382];                             // 외팔보의 βL. cos βL × cosh βL = −1의 해
  const ideal=(L,{h,E,rho},n=0)=>BL[n]**2/(2*Math.PI)*h/1000/Math.sqrt(12)*Math.sqrt(E*1e9/rho)/(L/1000)**2;
  const idealLen=(f,o)=>1000*Math.sqrt(BL[0]**2/(2*Math.PI)*o.h/1000/Math.sqrt(12)*Math.sqrt(o.E*1e9/o.rho)/f);
  // 끝 모서리를 반지름 R로 둥글린 건반의 폭 비율. s는 자유단까지의 거리
  const width=(s,b,R)=>s>=R?1:1-2*(R-Math.sqrt(Math.max(0,R*R-(R-s)**2)))/b;
  const solve=({L,h,b,E,rho,R=0,sup=[],tail=0,clamp=null,seg=12})=>{
    const cut=[...new Set([-tail,...sup.map(s=>s[0]),...(clamp===null?[]:[clamp]),0,L-R,L])].sort((p,q)=>p-q),x=[];
    cut.slice(0,-1).forEach((a,i)=>{const z=cut[i+1],n=a>=L-R-1e-9&&R?4:a>=0?seg:2;for(let k=0;k<n;k++)x.push(a+(z-a)*k/n)});x.push(cut.at(-1));
    const N=x.length*2,EI=E*1e9*b*1e-3*(h*1e-3)**3/12,mu=rho*b*h*1e-6,K=Array.from({length:N},()=>new Float64Array(N)),M=Array.from({length:N},()=>new Float64Array(N));
    for(let e=0;e<x.length-1;e++){const l=(x[e+1]-x[e])/1000,g=width(L-(x[e]+x[e+1])/2,b,R),k=EI*g/l**3,m=mu*g*l/420,
      ke=[[12,6*l,-12,6*l],[6*l,4*l*l,-6*l,2*l*l],[-12,-6*l,12,-6*l],[6*l,2*l*l,-6*l,4*l*l]],me=[[156,22*l,54,-13*l],[22*l,4*l*l,13*l,-3*l*l],[54,13*l,156,-22*l],[-13*l,-3*l*l,-22*l,4*l*l]];
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){K[2*e+i][2*e+j]+=k*ke[i][j];M[2*e+i][2*e+j]+=m*me[i][j]}}
    const at=p=>x.findIndex(v=>Math.abs(v-p)<1e-9),HARD=1e13,ks=sup.map(([p,k])=>[at(p),k??HARD]);ks.forEach(([i,k])=>K[2*i][2*i]+=k);
    if(clamp!==null){const i=at(clamp);K[2*i][2*i]+=HARD;K[2*i+1][2*i+1]+=HARD*1e-4}
    // 띠 행렬의 촐레스키 분해 후 부분 공간 반복. 가장 낮은 진동 세 개를 구한다
    const W=3,C=K.map(r=>r.slice());for(let i=0;i<N;i++)for(let j=Math.max(0,i-W);j<=i;j++){let s=C[i][j];for(let q=Math.max(0,i-W);q<j;q++)s-=C[i][q]*C[j][q];C[i][j]=i===j?Math.sqrt(s):s/C[j][j]}
    const inv=v=>{const y=v.slice();for(let i=0;i<N;i++){for(let q=Math.max(0,i-W);q<i;q++)y[i]-=C[i][q]*y[q];y[i]/=C[i][i]}for(let i=N-1;i>=0;i--){for(let q=i+1;q<=Math.min(N-1,i+W);q++)y[i]-=C[q][i]*y[q];y[i]/=C[i][i]}return y};
    const mul=v=>{const y=new Float64Array(N);for(let i=0;i<N;i++)for(let j=Math.max(0,i-W);j<=Math.min(N-1,i+W);j++)y[i]+=M[i][j]*v[j];return y},dot=(p,q)=>{let s=0;for(let i=0;i<N;i++)s+=p[i]*q[i];return s};
    let V=Array.from({length:5},(_,n)=>Float64Array.from({length:N},(_,i)=>i%2?0:Math.cos(n*Math.PI*(x[i>>1]-L)/(L+tail||L)))),lam=[];
    for(let it=0;it<8;it++){lam=[];const U=[];for(const v of V){const mv=mul(v),y=inv(mv);for(const u of U){const c=dot(y,mul(u));for(let i=0;i<N;i++)y[i]-=c*u[i]}const n=Math.sqrt(dot(y,mul(y)));for(let i=0;i<N;i++)y[i]/=n;U.push(y);lam.push(1/n)}V=U}
    const f=V.slice(0,3).map(v=>{let e=0;for(let i=0;i<N;i++)for(let j=Math.max(0,i-W);j<=Math.min(N-1,i+W);j++)e+=v[i]*K[i][j]*v[j];return Math.sqrt(e)/2/Math.PI});
    const tip=V.slice(0,3).map(v=>v[N-2]),w=V.slice(0,3).map((v,n)=>x.map((_,i)=>v[2*i]/tip[n]));
    return{f,x,w,react:ks.map(([i,k])=>-k*V[0][2*i]/tip[0]/1000)}};
  // 원하는 기본 진동수가 되는 길이. 주파수가 길이의 제곱에 거의 반비례하는 성질로 빠르게 수렴한다
  const len=(f,o)=>{let L=idealLen(f,o)*.9;for(let i=0;i<5;i++)L*=Math.pow(solve({...o,L}).f[0]/f,.55);return L};
  return{BL,ideal,idealLen,solve,len};
})();
