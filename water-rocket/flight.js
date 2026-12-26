// 물 로켓의 추력과 비행 계산. 단위는 m, kg, s, Pa, rad이고 압력은 게이지압(대기압과의 차이)으로 받는다.
// 병 속의 공기는 열이 드나들지 않는 단열 팽창(지수 1.4)으로 계산한다. 물이 분출하는 동안 수면의 높이와 가속도가 만드는 수압은 무시한다.
const Rocket=(()=>{
const g=9.81,rhoW=998,rhoA=1.2,pa=101325,R=287,gam=1.4,T0=293;
// 물의 분출 속도(m/s). cv는 노즐에서 잃는 속도를 나타내는 계수
const jet=(p,cv=1)=>cv*Math.sqrt(2*Math.max(0,p)/rhoW);
// 물 vw를 넣고 게이지압 p로 가압한 병의 압력. v는 공기가 차지하는 부피
const airP=(p,v0,v)=>(p+pa)*(v0/v)**gam-pa;
// 물이 모두 나간 뒤의 공기 분출. 절대 압력 q, 온도 T인 병에서 넓이 A로 나가는 질량 유량과 추력
const gas=(q,T,A)=>{if(q<=pa*1.0005)return[0,0];const k=gam,rc=(2/(k+1))**(k/(k-1));
  if(pa/q<=rc)return[A*q*Math.sqrt(k/(R*T))*(2/(k+1))**((k+1)/(2*(k-1))),A*(2*(2/(k+1))**(1/(k-1))*q-pa)];
  const Te=T*(pa/q)**((k-1)/k),ve=Math.sqrt(2*k*R/(k-1)*(T-Te)),m=pa/(R*Te)*ve*A;return[m,m*ve]};
// 압축 공기에 저장된 에너지(J). 대기압까지 단열 팽창할 때 하는 일이며 병이 터질 때의 위험을 비교하는 데 쓴다
const stored=(p,v)=>(p+pa)*v/(gam-1)*(1-(pa/(p+pa))**((gam-1)/gam));
// c: {V 병의 부피, Vw 물의 부피, p 게이지압, A 병목의 넓이, At 발사관의 단면적, seal O링이 닿아 있는 거리, tube 발사관을 벗어나는 거리,
//     m 물을 뺀 질량, Cd, S 정면 넓이, ang 지면에서 측정한 발사각, wind 맞바람이 -인 바람, chute 낙하산의 항력 넓이, late 펴지는 데 걸리는 시간, cv}
function fly(c,{dt=1e-4,coast=2e-3,tmax=60,every=1}={}){
  const cv=c.cv??1,V0=c.V-c.Vw,q0=c.p+pa,ma0=q0*V0/(R*T0),dir=[Math.cos(c.ang),Math.sin(c.ang)],w=c.wind||0,P=[];
  // 상태: [x, y, vx, vy, 물의 부피, 공기의 질량]. rail은 발사관을 따라 움직인 거리
  let s=[0,0,0,0,c.Vw,ma0],t=0,phase=c.tube>0?'tube':'water',tw=null,tb=null,ta=null,out=null,vmax=0,amax=0,imp=0,qe=null,n=0;
  const drag=(vx,vy,k)=>{const u=vx-w,V=Math.hypot(u,vy),D=.5*rhoA*V*k;return[-D*u,-D*vy]};
  const f=(s,open)=>{const[x,y,vx,vy,vw,ma]=s,rail=Math.hypot(x,y),V=Math.hypot(vx,vy),onRail=c.tube>0&&rail<c.tube&&!tb;let F=0,dw=0,dm=0;
    if(vw>0){const pg=airP(c.p,V0,c.V-vw),u=jet(pg,cv);if(pg>0){if(onRail&&rail<c.seal)F=pg*c.A;else{const Ae=onRail?c.A-c.At:c.A;dw=-Ae*u;F=rhoW*Ae*u*u+(onRail?pg*c.At:0)}}}
    else if(!tb){const r=(ma/c.V)/(ma0/V0),q=q0*r**gam,T=T0*r**(gam-1),Ae=onRail?c.A-c.At:c.A,z=gas(q,T,Ae);dm=-z[0];F=z[1]+(onRail?(q-pa)*c.At:0)}
    const m=c.m+Math.max(0,vw)*rhoW+ma,e=onRail||V<.5?dir:[vx/V,vy/V],d=drag(vx,vy,open?open:c.Cd*c.S);let ax=(F*e[0]+d[0])/m,ay=(F*e[1]+d[1])/m-g;
    if(onRail){const a=Math.max(0,ax*dir[0]+ay*dir[1]);ax=a*dir[0];ay=a*dir[1]}
    return{d:[vx,vy,ax,ay,dw,dm],F,m,a:Math.hypot(ax,ay)}};
  const go=(s,k,u)=>s.map((v,i)=>v+u*k[i]),pg=()=>s[4]>0?airP(c.p,V0,c.V-s[4]):tb?0:q0*((s[5]/c.V)/(ma0/V0))**gam-pa;
  const keep=(F,m)=>P.push({t,x:s[0],y:s[1],vx:s[2],vy:s[3],vw:Math.max(0,s[4]),F,m,p:pg(),phase});
  while(t<tmax){const open=out!==null&&t>=out&&c.chute?c.chute:0,k=f(s,open),h=tb===null?dt:open?Math.min(coast,2e-3):coast;
    if(n++%(tb===null?every:Math.max(1,every))===0)keep(k.F,k.m);vmax=Math.max(vmax,Math.hypot(s[2],s[3]));amax=Math.max(amax,k.a);imp+=k.F*h;
    const b=f(go(s,k.d,h/2),open),d=f(go(s,b.d,h/2),open),e=f(go(s,d.d,h),open),o=s;s=s.map((v,i)=>v+h/6*(k.d[i]+2*b.d[i]+2*d.d[i]+e.d[i]));t+=h;
    if(phase==='tube'&&Math.hypot(s[0],s[1])>=c.tube)phase='water';
    if(o[4]>0&&s[4]<=0){s[4]=0;tw=t;qe=q0*(V0/c.V)**gam-pa;phase='air'}
    if(tb===null&&((s[4]<=0&&pg()<=pa*.0006)||(s[4]>0&&pg()<=0))){tb=t;phase='coast'}
    if(ta===null&&tb!==null&&s[3]<=0){ta={t,x:s[0],y:s[1]};out=t+(c.late||0);phase='fall'}
    if(tb!==null&&s[1]<=0){const u=o[1]/(o[1]-s[1]);s=s.map((v,i)=>o[i]+u*(v-o[i]));t+=h*(u-1);s[1]=0;break}}
  keep(0,c.m);return{P,apogee:ta||{t,x:s[0],y:s[1]},range:s[0],time:t,vland:Math.hypot(s[2],s[3]),vmax,amax,imp,tw,tb,pe:qe}}
return{g,rhoW,rhoA,pa,R,gam,T0,jet,airP,gas,stored,fly}})();
