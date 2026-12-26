// 밸런싱 로봇의 운동 모형, 제어 프로그램의 계산, 회복할 수 있는 최대 기울기. 화면에 의존하지 않으므로 Node에서도 실행된다.
// 기울기 a는 앞으로 기울면 양수(rad), v는 구동축의 속도(m/s, 앞이 양수), wh는 바퀴의 회전 속도(rad/s)다. 치수와 질량은 data.js의 값이다.
const G0=9.81,DEG=Math.PI/180;
// 모터: Pololu 4863(20.4:1, MP 12V)의 12V 무부하 380rpm 0.10A, 정지 3.2kg·cm 1.8A에서 구한 값
// R 권선 저항(Ω), kt 출력축의 토크 상수(N·m/A), ke 역기전력 상수(V·s/rad), tf 기어와 브러시의 마찰 토크(N·m), J 출력축으로 환산한 회전자의 관성(Jr는 가정)
const motorOf=({V,rpm,i0,is,ts,n,Jr=5e-7})=>{const R=V/is,kt=ts/(is-i0);return{V,rpm,i0,is,ts,n,Jr,R,kt,ke:(V-i0*R)/(rpm*2*Math.PI/60),tf:kt*i0,J:Jr*n**2}};
const MOTOR=motorOf({V:12,rpm:380,i0:.1,is:1.8,ts:3.2*.0980665,n:(22*22*22*23)/(12*10*10*10)});
const PACK={V:9.6,cell:8*.025,fuse:.07,wire:.05,drv:.5};       // 전지 8개의 내부 저항, PTC 퓨즈, 전선, 드라이버의 저항(Ω)
PACK.Rx=PACK.drv+2*(PACK.cell+PACK.fuse+PACK.wire);             // 모터 하나에서 본 저항. 두 모터의 전류가 함께 지나는 저항은 두 배로 작용한다
// 전류(A, 모터 하나). V는 명령 전압, w는 차체에 대한 바퀴의 회전 속도
const current=(V,w,m=MOTOR)=>(V-m.ke*w)/(m.R+PACK.Rx);
// 운동 방정식의 계수
function coef(B=BODY,mot=MOTOR,r=D.wheel.r/1000){const Iw=2*.7*D.mw*r*r,JR=2*mot.J,M=B.m+2*D.mw;return{mot,r,Iw,JR,M,C:B.m*B.l,J:B.I+B.m*B.l*B.l,W:M*G0,B}}
// 상태 s=[a, 기울기의 속도, v, wh, 위치 x]. 바퀴와 바닥의 마찰력은 미끄러지는 속도로 정한다. mu가 무한대이면 미끄러지지 않는다
function accel(s,V,k,mu){
  const[a,da,v,wh]=s,c=Math.cos(a),n=Math.sin(a),rel=wh-da,i=current(V,rel,k.mot),T=2*(k.mot.kt*i-k.mot.tf*Math.max(-1,Math.min(1,rel/.1)));
  if(mu===Infinity){ // 미지수: v', a''
    const A=k.M+(k.Iw+k.JR)/k.r**2,H=k.C*c-k.JR/k.r,E=k.J+k.JR,F=k.C*n*da*da+T/k.r,Q=k.C*G0*n-T,d=A*E-H*H,av=(E*F-H*Q)/d,aa=(A*Q-H*F)/d;
    return{aa,av,aw:av/k.r,i,T,f:k.M*av+k.C*(c*aa-n*da*da),N:k.W-k.C*(n*aa+c*da*da)}}
  // 미지수: v', a'', wh'. 마찰력 f = mu·N·포화(미끄럼 속도)
  const sl=wh*k.r-v,z=Math.max(-1,Math.min(1,sl/.01))*mu,h=k.C;
  // M v' + C(c a'' − n da²) = f,  J a'' + C c v' = C g n − T + JR(wh' − a''),  (Iw+JR) wh' − JR a'' = T − f r,  f = z(W − C(n a'' + c da²))
  const N0=k.W-h*c*da*da,m11=k.M,m12=h*c+z*h*n,b1=h*n*da*da+z*N0,I=k.Iw+k.JR;
  // wh' = (T − f r + JR a'')/I
  const m21=h*c,m22=k.J+k.JR-k.JR*k.JR/I-k.JR/I*k.r*z*h*n,b2=h*G0*n-T+k.JR/I*(T-k.r*z*N0),d=m11*m22-m12*m21,av=(m22*b1-m12*b2)/d,aa=(m11*b2-m21*b1)/d,N=N0-h*n*aa,f=z*N;
  return{aa,av,aw:(T-f*k.r+k.JR*aa)/I,i,T,f,N}
}
function plant(s,V,k,mu,h){const q=accel(s,V,k,mu);s[1]+=q.aa*h;s[2]+=q.av*h;s[3]=mu===Infinity?s[2]/k.r:s[3]+q.aw*h;s[0]+=s[1]*h;s[4]+=s[2]*h;return q}

// ── 회복할 수 있는 최대 기울기 ──
// 계산 1: 선형화한 운동 방정식의 불안정한 고유 모드. 전압이 V로 제한될 때 정지 상태에서 되돌릴 수 있는 기울기의 상한
function modeOf(B=BODY,mot=MOTOR,rw){
  const k=coef(B,mot,rw),R=mot.R+PACK.Rx,A=k.M+(k.Iw+k.JR)/k.r**2,H=k.C-k.JR/k.r,E=k.J+k.JR,d=A*E-H*H,g=k.C*G0,c=2*mot.kt*mot.ke/R,b=2*mot.kt/R;
  // a'' = (A(g a − T) − H T/r)/d,  v' = (E T/r − H(g a − T))/d,  T = b V − c(v/r − a')
  const pa=(A+H/k.r)/d,pv=(E/k.r+H)/d,m=[[0,1,0],[A*g/d,-pa*c,pa*c/k.r],[-H*g/d,pv*c,-pv*c/k.r]];
  // 특성 방정식 λ³ + p λ² + q λ + s = 0의 양의 근
  const p=-(m[1][1]+m[2][2]),q=m[1][1]*m[2][2]-m[1][2]*m[2][1]-m[1][0],s=m[1][0]*m[2][2]-m[1][2]*m[2][0],f=x=>((x+p)*x+q)*x+s;let lo=0,hi=60;for(let i=0;i<60;i++){const x=(lo+hi)/2;f(x)>0?hi=x:lo=x}
  const L=(lo+hi)/2,w1=1,w0=L-m[1][1]-m[2][1]*m[1][2]/(L-m[2][2]),w2=m[1][2]/(L-m[2][2]); // 왼쪽 고유 벡터
  return{L,m,w:[w0,w1,w2],B:[0,-pa*b,pv*b],tilt:V=>Math.abs((-pa*b+w2*pv*b)*Math.max(0,V-mot.tf/b*2))/(L*w0)}}
// 계산 2: 비선형 운동 방정식에 최대 전압을 주어 되돌아오는 가장 큰 기울기를 이분법으로 찾는다
function fullTilt({B=BODY,V=PACK.V,delay=0,mu=.8,h=.0002,mot=MOTOR,r}={}){const k=coef(B,mot,r);let lo=0,hi=80*DEG;
  for(let i=0;i<22;i++){const a=(lo+hi)/2,s=[a,0,0,0,0];let t=0,back=null;while(back===null&&t<6){const q=plant(s,t<delay?0:V,k,mu,h);t+=h;if(s[0]<=0)back=true;else if(s[0]>85*DEG||q.N<0)back=false}back?lo=a:hi=a}
  return lo}

// ── 제어 ── balancing_robot.ino의 control()과 같은 식, 단위, 주기를 쓴다
const CTRL={DT:.005,TAU:1,TV:.05,REFMAX:10,IMAX:3,CUT:40,CPR:24*MOTOR.n,FRIC:.55};
const GAIN={kp:1,ki:6,kd:.03,ks:14,kx:8};                       // V/°, V/(°·s), V·s/°, °/(m/s), °/m
const SENSE={delay:.007,gyro:.05,acc:.02,bias:.3};             // 필터와 읽기의 지연(s), 자이로 잡음(°/s), 가속도 잡음(g), 남은 영점 오차(°/s)
const newCtrl=a=>({a,i:0,v:0,x:0,off:false});
const cl=(v,m)=>Math.max(-m,Math.min(m,v));
// gyro °/s, acc °, dc 두 바퀴의 평균 인코더 변화(카운트)
function control(c,gyro,acc,dc,g,vb,T=CTRL.DT,cut=CTRL.CUT){
  const k=CTRL.TAU/(CTRL.TAU+T);c.a=k*(c.a+gyro*T)+(1-k)*acc;
  const dx=dc/CTRL.CPR*2*Math.PI*D.wheel.r/1000+gyro*DEG*T*D.wheel.r/1000;c.x+=dx;c.v+=(dx/T-c.v)*T/(CTRL.TV+T);   // 바퀴는 차체에 대해 회전하므로 차체의 회전을 더한다
  const ref=-cl(g.ks*c.v+g.kx*c.x,CTRL.REFMAX),e=c.a-ref;
  const pd=g.kp*e+g.kd*gyro;if(Math.abs(pd+c.i)<vb)c.i=cl(c.i+g.ki*e*T,CTRL.IMAX);
  let u=pd+c.i;u+=CTRL.FRIC*cl(u/.3,1);const lim=vb;if(Math.abs(c.a)>cut)c.off=true;
  return{u:c.off?0:cl(u,lim),e,ref,p:g.kp*e,i:c.i,d:g.kd*gyro}}
// a0는 처음 기울기(°), push는 [시각(s), 충격량(N·s), 높이(mm, 구동축 기준)]. 기록은 5ms마다 한 줄이다
function run({B=BODY,g=GAIN,mot=MOTOR,a0=0,T=6,V=PACK.V,mu=.8,push=null,sense=SENSE,offset=0,h=.0002,seed=7,stop=false,dt=CTRL.DT,cut=CTRL.CUT}={}){
  const k=coef(B,mot),s=[a0*DEG,0,0,0,0],c=newCtrl(a0),log=[],buf=[],n=Math.round(dt/h),nd=Math.max(1,Math.round(sense.delay/h));let u=0,q={i:0,aa:0,av:0},rel=0,cnt=0,down=null,o={e:0,ref:0,p:0,i:0,d:0},sd=seed;
  const rnd=()=>{let x=0;for(let i=0;i<6;i++)x+=(sd=sd*16807%2147483647)/2147483647;return(x-3)*1.414},hi=(D.top[0]+D.imu.sp-D.ax)/1000;
  for(let j=0;j*dt<T;j++){const t=j*dt;
    for(let i=0;i<n;i++){ // 센서가 보는 값: 자이로와, 센서 자리의 가속도에서 구한 기울기
      if(i===0){const z=buf.length>=nd?buf[buf.length-nd]:[s[1]/DEG,s[0]/DEG],now=Math.floor(rel/(2*Math.PI)*CTRL.CPR);o=control(c,z[0]+sense.bias+sense.gyro*rnd(),z[1]+Math.atan(sense.acc*rnd())/DEG+offset,now-cnt,g,V,dt,cut);cnt=now;u=o.u;
        log.push({t,a:s[0]/DEG,w:s[1]/DEG,v:s[2],x:s[4],wh:s[3],th:(log.length?log[log.length-1].th+s[3]*dt:0),u,cur:q.i,est:c.a,acc:z[1]+offset,gyro:z[0]+sense.bias,...o,mu:Math.abs(q.f||0)/(q.N||1)});if(c.off&&down===null)down=t}
      if(push&&t<=push[0]&&t+dt>push[0]&&i===0){const[,J,H]=push,A=k.M,C=k.C*Math.cos(s[0]),E=k.J,d=A*E-C*C,hh=H/1000*Math.cos(s[0]);s[1]+=(A*J*hh-C*J)/d;s[2]+=(E*J-C*J*hh)/d;}
      if(Math.abs(s[0])<88*DEG){q=plant(s,u,k,mu,h);rel+=(s[3]-s[1])*h}else{s[0]=Math.sign(s[0])*88*DEG;s[1]=0;s[2]*=.98;s[3]*=.98}
      const ax=q.av*Math.cos(s[0])+hi*q.aa,az=q.av*Math.sin(s[0])-hi*s[1]*s[1];
      buf.push([s[1]/DEG,Math.atan2(G0*Math.sin(s[0])-ax,G0*Math.cos(s[0])+az)/DEG]);if(buf.length>4*nd)buf.splice(0,2*nd)}
    if(stop&&down!==null)break}
  return{log,down,max:log.reduce((m,z)=>Math.max(m,Math.abs(z.a)),0),run:log.reduce((m,z)=>Math.max(m,Math.abs(z.x)),0)}}
// 이 이득으로 정지 상태에서 회복하는 가장 큰 기울기(°). 바퀴가 미끄러지면 큰 기울기에서 회복하고 작은 기울기에서 실패하기도 하므로,
// 2°씩 올려 처음 실패하는 구간을 찾은 뒤 이분법으로 좁힌다. 모터를 정지하는 각도는 75°로 늘려 계산한다
function pidTilt(o={}){const ok=a=>{const z=run({...o,a0:a,T:2,stop:true,cut:75}),e=z.log[z.log.length-1];return z.down===null&&Math.abs(e.a)<15&&z.max<a+20};
  let hi=2;while(hi<70&&ok(hi))hi+=2;let lo=hi-2;for(let i=0;i<6;i++){const a=(lo+hi)/2;ok(a)?lo=a:hi=a}return lo}
