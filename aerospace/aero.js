// 항공 계산: 얇은 평판 날개의 양력·항력 계수, 중립점, 정상 활공, 종방향 3자유도(전진, 상하, 피치) 운동. 항공 기초와 글라이더가 함께 쓴다.
// 단위는 m, kg, s, rad이다. 기체 좌표의 x는 날개 앞전에서 뒤쪽으로, z는 동체 중심선에서 위쪽으로 늘어난다.
const Aero=(()=>{
const rho=1.2,g=9.81,nu=1.5e-5,D2R=Math.PI/180;
// 가로세로비 6, 두께 1.8%인 평판 날개를 레이놀즈수 20,000에서 측정한 값 [받음각°, CL, CD].
// McArthur(2008) 박사 논문의 그림 5.2(b), 5.6(b), 5.8에서 읽었다. 그림을 읽은 값이므로 CL은 ±0.02, CD는 ±0.003쯤의 오차가 있다.
const TAB=[[0,0,.03],[1.3,.105,.032],[2.3,.19,.0375],[3.3,.28,.0474],[4.3,.365,.0594],[5.3,.445,.0752],[6.3,.515,.0925],[7.3,.56,.1105],[8.3,.57,.1263],[10.3,.56,.155],[12.3,.575,.1827],[14.3,.595,.2143],[16.3,.62,.2466],[18.3,.64,.28],[24.3,.69,.385]];
const CD0=TAB[0][2],aW=.445/(5.3*D2R),last=TAB[TAB.length-1];
// 24.3°를 넘으면 평판에 수직인 힘의 계수를 90°의 1.28(NASA)까지 sin α에 비례해 잇는다(가정)
const as=last[0]*D2R,cn0=last[1]*Math.cos(as)+last[2]*Math.sin(as),ca0=last[2]*Math.cos(as)-last[1]*Math.sin(as);
const base=a=>{const d=a/D2R;if(d<last[0]){let i=1;while(TAB[i][0]<d)i++;const[p,q]=[TAB[i-1],TAB[i]],u=(d-p[0])/(q[0]-p[0]);return[p[1]+u*(q[1]-p[1]),p[2]+u*(q[2]-p[2])]}
  const u=(Math.sin(a)-Math.sin(as))/(1-Math.sin(as)),n=cn0+(1.28-cn0)*u,t=ca0*(1-u);return[n*Math.cos(a)-t*Math.sin(a),n*Math.sin(a)+t*Math.cos(a)]};
// k는 가로세로비가 6이 아닌 날개의 양력 기울기 비율. 압력 중심 cp는 앞전에서의 위치(시위의 비율)로, 6°까지 0.25이고 20°에서 0.4, 90°에서 0.5로 옮겨 간다(가정)
const polar=(a,k=1)=>{a=Math.atan2(Math.sin(a),Math.cos(a));const s=Math.sign(a)||1;let b=Math.abs(a),m=1;if(b>Math.PI/2){b=Math.PI-b;m=-1}
  // k가 1보다 작으면 같은 양력을 더 큰 받음각에서 낸다. 24.3°를 넘으면 90°에서 같은 값이 되도록 잇는다
  const v=b*k<as?0:(b-as/k)/(Math.PI/2-as/k);let[cl,cd]=base(v?as+v*(Math.PI/2-as):b*k);cd=CD0+(cd-CD0)*(1/k+v*(1-1/k));
  const d=b/D2R;let cp=d<6?.25:d<20?.25+.15*(d-6)/14:.4+.1*(d-20)/70;if(m<0)cp=1-cp;return{cl:s*m*cl,cd,cp}};
// 양력 기울기와 내리흐름: MIT 16.unified의 설계 규칙 식 (5)
const slope=ar=>1/(1+2/ar),downwash=ar=>4/(ar+2);
const neutral=(ar,arh,vh)=>.25+slope(arh)/slope(ar)*(1-downwash(ar))*vh;
// 기체 c: {m,I,xcg,zcg,S,cm(평균 공력 시위),xle(그 앞전),zw,iw,ar, St,xt,zt,it,arh, cdp(꼬리날개와 동체의 추가 항력 계수, S 기준)}
const setup=c=>({k:slope(c.arh)/slope(c.ar),de:downwash(c.ar)/aW,...c});
// 속도 (vx,vy), 자세 th, 피치 각속도 q에서 무게 중심에 작용하는 힘과 모멘트(반시계 방향, 기수를 드는 쪽이 +)
function forces(c,vx,vy,th,q,eps){
  const C=Math.cos(th),S=Math.sin(th),uf=vx*C+vy*S,un=-vx*S+vy*C;let X=0,Y=0,M=0;
  const add=(d,h,area,inc,k,ex,cd0)=>{ // d: 무게 중심에서 뒤로, h: 위로 떨어진 거리
    const f=uf-h*q,n=un-d*q,V=Math.hypot(f,n),a=Math.atan2(-n,f)+inc-ex,p=polar(a,k),qS=.5*rho*V*V*area;return{V,a,p,qS,f,n,cd:p.cd+cd0}};
  const put=(r,d,h)=>{const L=r.qS*r.p.cl,D=r.qS*r.cd,e=[r.f/(r.V||1),r.n/(r.V||1)],Fx=-D*e[0]-L*e[1],Fn=-D*e[1]+L*e[0];X+=Fx*C-Fn*S;Y+=Fx*S+Fn*C;M+=-d*Fn-h*Fx};
  const hw=c.zw-c.zcg,w=add(c.xle+.25*c.cm-c.xcg,hw,c.S,c.iw,1,0,0);put(w,c.xle+w.p.cp*c.cm-c.xcg,hw);
  const e=eps===undefined?c.de*w.p.cl:eps,t=add(c.xt-c.xcg,c.zt-c.zcg,c.St,c.it,c.k,e,0);put(t,c.xt-c.xcg,c.zt-c.zcg);
  const V=Math.hypot(vx,vy),D=.5*rho*V*c.S*c.cdp;X-=D*vx;Y-=D*vy;M+=c.zcg*-(D*uf); // 동체의 항력은 동체 중심선에 작용한다
  return{X,Y,M,aw:w.a,at:t.a,cl:w.p.cl,eps:c.de*w.p.cl}}
// 기체 전체의 계수. a는 동체의 받음각
const total=(c,a)=>{const f=forces(c,1,0,a,0),Q=.5*rho*c.S;return{CL:f.Y/Q,CD:-f.X/Q,Cm:f.M/Q/c.cm,aw:f.aw,at:f.at,clw:f.cl}};
// 정상 활공: 모멘트가 0이고 기울기가 음수인 받음각을 -8°부터 찾는다. 없으면 null
function trim(c){
  let a0=-8*D2R,m0=total(c,a0).Cm;for(let d=-7.8;d<=22;d+=.2){const a=d*D2R,m=total(c,a).Cm;
    if(m0>0&&m<=0){let lo=a0,hi=a;for(let i=0;i<40;i++){const x=(lo+hi)/2;total(c,x).Cm>0?lo=x:hi=x}const r=total(c,(lo+hi)/2);if(r.CL<=.05)return null;
      const gam=Math.atan2(r.CD,r.CL),V=Math.sqrt(2*c.m*g/(rho*c.S*Math.hypot(r.CL,r.CD)));return{a:(lo+hi)/2,...r,gam,V,ld:r.CL/r.CD,sink:V*Math.sin(gam)}}
    a0=a;m0=m}return null}
// 4차 룽게-쿠타 적분. 상태는 [x,y,vx,vy,θ,q,ε]. 꼬리날개에 닿는 내리흐름은 거리 ÷ 속도만큼 늦다
function fly(c,{V,gam=0,th,h,tmax=12,dt=.004,every=5}){
  let s=[0,h,V*Math.cos(gam),V*Math.sin(gam),th,0,0],t=0,n=0;const lt=c.xt-c.xle-.25*c.cm,P=[];s[6]=forces(c,s[2],s[3],th,0).eps;
  const f=s=>{const F=forces(c,s[2],s[3],s[4],s[5],s[6]);return[s[2],s[3],F.X/c.m,F.Y/c.m-g,s[5],F.M/c.I,(F.eps-s[6])*Math.hypot(s[2],s[3])/lt]},go=(s,k,u)=>s.map((v,i)=>v+u*k[i]);
  const keep=()=>P.push({t,x:s[0],y:s[1],vx:s[2],vy:s[3],th:s[4],q:s[5],aw:forces(c,s[2],s[3],s[4],s[5],s[6]).aw});keep();
  while(t<tmax&&s[1]>0){const a=f(s),b=f(go(s,a,dt/2)),d=f(go(s,b,dt/2)),e=f(go(s,d,dt)),o=s;s=s.map((v,i)=>v+dt/6*(a[i]+2*b[i]+2*d[i]+e[i]));t+=dt;
    if(s[1]<=0){const u=o[1]/(o[1]-s[1]);s=s.map((v,i)=>o[i]+u*(v-o[i]));s[1]=0;t+=dt*(u-1);keep();break}if(++n%every===0)keep()}
  return P}
return{rho,g,nu,D2R,TAB,CD0,aW,polar,slope,downwash,neutral,setup,forces,total,trim,fly}})();
