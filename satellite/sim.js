// 인공위성 자세 제어 실험대의 운동 모형과 제어 프로그램의 계산. 화면에 의존하지 않으므로 Node에서도 실행된다.
// th 몸체의 각도(rad, 위에서 보아 반시계 방향이 양수), w 몸체의 회전 속도(rad/s), r 몸체에 대한 휠의 회전 속도(rad/s). 치수와 질량은 data.js의 값이다.
const G0=9.81,DEG=Math.PI/180,RPM=Math.PI/30;
// 모터: Pololu 4861(4.4:1, MP 12V)의 12V 무부하 1800rpm 0.10A, 정지 7.1kg·mm 1.8A에서 구한 값
// R 권선 저항(Ω), kt 출력축의 토크 상수(N·m/A), ke 역기전력 상수(V·s/rad), tf 기어와 브러시의 마찰 토크(N·m), Jr 회전자의 관성(가정)
const MOTOR=(({V,rpm,i0,is,ts,n,Jr})=>{const R=V/is,kt=ts/(is-i0);return{V,rpm,i0,is,ts,n,Jr,R,kt,ke:(V-i0*R)/(rpm*RPM),tf:kt*i0}})({V:12,rpm:1800,i0:.1,is:1.8,ts:7.1*G0/1000,n:4.4,Jr:5e-7});
const PACK={V:9.6,Rx:8*.025+.15+.05+.5};                         // 전지 8개, PTC 퓨즈, 전선, 드라이버의 저항(Ω)
const FRIC=.001;                                                 // 회전대의 마찰 토크(N·m). 베어링 두 개의 가정값이며 프로그램으로 측정한다
const cl=(v,m)=>Math.max(-m,Math.min(m,v));
// 상태 s=[th,w,r]. T는 모터의 전류가 만드는 토크, 회전자는 몸체에 대해 r의 n배로 돈다
function plant(s,V,k,h){const{I,J,tau,ext=0}=k,m=MOTOR,Jr=m.Jr,n=m.n,i=(V-m.ke*s[2])/(m.R+PACK.Rx),T=m.kt*i-m.tf*cl(s[2]/.3,1);
  // 전체: (I+J+Jr) w' + (J+n Jr) r' = 바깥의 토크,  휠: (J+n Jr) w' + (J+n² Jr) r' = T
  const a=I+J+Jr,b=J+n*Jr,c=J+n*n*Jr,d=a*c-b*b,go=Tx=>[(c*Tx-b*T)/d,(a*T-b*Tx)/d];
  let f=0,q;
  if(s[1]===0){const hold=b*T/c-ext;if(Math.abs(hold)<=tau*k.stick){s[2]+=T/c*h;return{i,T,f:hold,dw:0}}f=-Math.sign(-hold)*tau;q=go(ext+f)}
  else{f=-Math.sign(s[1])*tau;q=go(ext+f)}
  const w=s[1]+q[0]*h;s[2]+=q[1]*h;if(s[1]!==0&&Math.sign(w)!==Math.sign(s[1]))s[1]=0;else s[1]=w;s[0]+=s[1]*h;return{i,T,f,dw:q[0]}}
const momentum=(s,k)=>k.I*s[1]+k.J*(s[1]+s[2])+MOTOR.Jr*(s[1]+MOTOR.n*s[2]);       // 전체 각운동량(N·m·s)
const condOf=({n=D.whl.n,I=BODY.I,J=WHEEL(n).J,tau=FRIC,ext=0}={})=>({I,J,tau,ext,stick:1.3});

// ── 제어 ── satellite.ino의 control()과 같은 식, 단위, 주기를 쓴다
const CTRL={DT:.01,TV:.03,RATE:90,TMAX:.012,RMAX:900,BAND:1,DUMP:.3,CPR:48*MOTOR.n,I:BODY.I,J:WHEEL().J,FR:FRIC};
const GAIN={kp:2.5,kw:8,ki:1};                                   // (°/s)/°, 1/s, 1/s²
const SENSE={delay:.007,gyro:.05,bias:.03};                      // 필터와 읽기의 지연(s), 자이로 잡음(°/s), 남은 영점 오차(°/s)
const newCtrl=()=>({a:0,v:0,z:0,dv:0,sat:false,hold:false});
// gyro °/s, err °(목표 − 현재), dc 인코더의 변화(카운트), vb 전지 전압. 돌려주는 값은 모터 전압
function control(c,gyro,err,dc,vb,g=GAIN){const T=CTRL.DT,m=MOTOR,Rt=m.R+PACK.Rx;
  c.v+=(dc/CTRL.CPR*2*Math.PI/T-c.v)*T/(CTRL.TV+T);
  const calm=Math.abs(err)<CTRL.BAND*(c.hold?2:1)&&Math.abs(gyro)<2;c.hold=calm;
  let tq;                                                        // 몸체에 줄 토크(N·m)
  if(calm){c.z=0;tq=CTRL.DUMP*CTRL.FR*cl(c.v/2,1)}                 // 정지: 베어링의 마찰보다 작은 토크로 휠을 천천히 감속한다
  else{const ref=cl(g.kp*err,CTRL.RATE),e=ref-gyro;c.z=cl(c.z+g.ki*e*T,30);tq=CTRL.I*DEG*g.kw*(e+c.z)+CTRL.FR*cl(ref/3,1)}
  tq=cl(tq,CTRL.TMAX);
  c.sat=tq*c.v<0&&Math.abs(c.v)>(c.sat?.8:1)*CTRL.RMAX*RPM;if(c.sat)tq=CTRL.DUMP*CTRL.FR*Math.sign(c.v);   // 포화: 휠을 더 빠르게 하는 토크는 줄 수 없다. 80%로 느려질 때까지 천천히 감속한다
  const w=-tq;                                                   // 휠에 줄 토크는 반대 방향이다
  return cl(Rt/m.kt*(w+m.tf*cl(c.v/.5+w/m.tf*4,1))+m.ke*c.v,vb)}
// 각도 제어의 시뮬레이션. target은 목표 각도(°) 또는 시각의 함수
function slew({target=90,T=6,k=condOf(),g=GAIN,V=PACK.V,sense=SENSE,h=.0005,seed=7,r0=0}={}){
  const s=[0,0,r0],c=newCtrl(),log=[],buf=[],n=Math.round(CTRL.DT/h),nd=Math.max(1,Math.round(sense.delay/h));let u=0,q={i:0,f:0},ang=0,cnt=0,rel=0,sd=seed,a=0;
  const rnd=()=>{let x=0;for(let i=0;i<6;i++)x+=(sd=sd*16807%2147483647)/2147483647;return(x-3)*1.414},want=typeof target==='function'?target:()=>target;
  for(let j=0;j*CTRL.DT<T;j++){const t=j*CTRL.DT;
    const gy=(buf.length>=nd?buf[buf.length-nd]:s[1]/DEG)+sense.bias+sense.gyro*rnd();a+=gy*CTRL.DT;const now=Math.floor(rel/(2*Math.PI)*CTRL.CPR);u=control(c,gy,want(t)-a,now-cnt,V,g);cnt=now;
    log.push({t,a:s[0]/DEG,w:s[1]/DEG,r:s[2]/RPM,u,i:q.i,f:q.f,H:momentum(s,k),est:a,tg:want(t),sat:c.sat,hold:c.hold});
    for(let i=0;i<n;i++){q=plant(s,u,k,h);rel+=s[2]*h;buf.push(s[1]/DEG)}if(buf.length>4*nd)buf.splice(0,buf.length-2*nd)}
  return{log,k}}
// 휠을 회전수 rpm까지 돌렸을 때 몸체의 회전 속도(rad/s). 마찰이 없고 처음에 모두 정지했다면 전체 각운동량이 0이다
const bodyRate=(rpm,k=condOf())=>-(k.J+MOTOR.n*MOTOR.Jr)*rpm*RPM/(k.I+k.J+MOTOR.Jr);

// ── 빛 센서 ── GL5528: 10lux에서 15kΩ, 감마 0.6. 센서 네 개가 앞, 오른쪽, 뒤, 왼쪽을 향한다
const LDR={R10:15000,g:.6,Rd:10000,dir:[0,-90,180,90]};
const ldrAdc=lx=>{const R=LDR.R10*(Math.max(.1,lx)/10)**-LDR.g;return Math.round(1023*LDR.Rd/(LDR.Rd+R))}; // 5V를 광저항과 10kΩ이 나눈 값
const adcLux=a=>(Math.max(1,a)/Math.max(1,1023-a))**(1/LDR.g);                                            // 밝기에 비례하는 값
// lamp 몸체의 앞에서 본 램프의 각도(°, 반시계 방향이 양수), E 램프가 만드는 조도, amb 주변 조도, gain 센서마다의 감도
const sunRead=(lamp,E=500,amb=80,gain=[1,1,1,1])=>LDR.dir.map((d,i)=>ldrAdc(gain[i]*(amb+E*Math.max(0,Math.cos((lamp-d)*DEG)))));
const sunAngle=v=>{const[F,R,B,L]=v.map(adcLux),x=F-B,y=L-R;return{a:Math.atan2(y,x)/DEG,c:Math.hypot(x,y)/(F+R+B+L)}}; // 각도와 대비
// 각운동량 실험의 시뮬레이션: 0.5초 동안 rpm까지 가속하고 3초까지 유지한 뒤 멈춘다. satellite.ino의 experiment()와 같다
function spin({rpm=300,k=condOf(),T=6,h=.0005}={}){const s=[0,0,0],log=[],m=MOTOR,Rt=m.R+PACK.Rx;
  for(let i=0;i*h<T;i++){const t=i*h,want=(t<3?Math.min(t/.5,1):0)*rpm*RPM,tq=cl(CTRL.J*25*(want-s[2]),CTRL.TMAX),V=cl(Rt/m.kt*(tq+m.tf*cl(s[2]/.5+tq/m.tf*4,1))+m.ke*s[2],PACK.V);if(i%20===0)log.push({t,a:s[0]/DEG,w:s[1]/DEG,r:s[2]/RPM});plant(s,V,k,h)}
  const at=t=>log[Math.round(t/.01)],e=[...log].reverse().find(q=>q.t<=2.8&&q.t>1&&Math.abs(q.w)>20);return{log,at,tau:e?(k.I+k.J)*(Math.abs(at(.8).w)-Math.abs(e.w))/(e.t-.8)*DEG:null}}
