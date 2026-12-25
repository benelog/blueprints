// 라인 트레이서의 주행 시뮬레이션. 화면에 의존하지 않으므로 Node에서도 실행된다.
// 제어 부분(ctrl)은 line_tracer.ino의 control()과 같은 식, 단위, 주기를 쓴다. 치수와 질량은 data.js의 값이다.
// 평면 좌표는 mm, x는 오른쪽, y는 아래쪽, 방향각은 시계 방향이 양수다.
const CTRL={DT:.005,TF:.02,PITCH:D.sen.pitch,LOST:30,IMAX:60,LOSTMS:1000,RAMP:200,MAX:160};
// 모터와 기계의 모형. 모터 값은 Adafruit 3777의 측정값(3V 120rpm, 6V 250rpm)과 정지 토크 0.8kgf·cm에서 구했다
const MOT={ks:.8*.0980665/6,slope:(250-120)/3*2*Math.PI/60,r:D.wheel.r/1000};
MOT.kd=MOT.ks/MOT.slope;                                       // 회전 속도에 비례해 줄어드는 토크(N·m·s/rad)
MOT.v0=3-120/(250-120)*3;                                      // 무부하로 회전하기 시작하는 전압(V)
MOT.tf=MOT.ks*MOT.v0;                                          // 기어의 마찰 토크(N·m)
MOT.J=1.5e-7*48*48+.5*.035*MOT.r**2;                           // 바퀴 축으로 환산한 회전자와 바퀴의 관성(가정)
const LOAD={roll:.02*D.m*9.81,cas:.25*D.cas.load};             // 구름 저항, 구슬과 소켓의 마찰(N, 가정)
const BODY={m:D.m+2*MOT.J/MOT.r**2,J:D.J+D.m*(D.cg[1]/1000)**2+2*MOT.J/MOT.r**2*(D.b/2000)**2};  // 유효 질량, 구동축에 대한 유효 관성
BODY.tv=BODY.m*MOT.r**2/(2*MOT.kd);BODY.tw=BODY.J*MOT.r**2/(2*MOT.kd*(D.b/2000)**2); // 직진과 회전의 시정수(초)

// ── 코스 ── 직선은 [길이], 원호는 [반지름, 각도]. 각도가 양수이면 오른쪽으로 휜다
function track(list,x=0,y=0,a=0){
  const S=[];let s=0;for(const q of list){const[c,n]=[Math.cos(a),Math.sin(a)];
    if(q.length===1){S.push({x,y,a,l:q[0],s});x+=c*q[0];y+=n*q[0];s+=q[0]}
    else{const[R,deg]=q,t=deg*Math.PI/180,k=Math.sign(t)/R,l=R*Math.abs(t),cx=x-n/k,cy=y+c/k;S.push({x,y,a,l,s,k,cx,cy});a+=t;x=cx+Math.sin(a)/k;y=cy-Math.cos(a)/k;s+=l}}
  return{S,L:s,end:[x,y,a]};
}
const pointAt=(T,s)=>{s=((s%T.L)+T.L)%T.L;const g=T.S.findLast(q=>q.s<=s),u=s-g.s;if(!g.k)return[g.x+Math.cos(g.a)*u,g.y+Math.sin(g.a)*u,g.a];const a=g.a+g.k*u;return[g.cx+Math.sin(a)/g.k,g.cy-Math.cos(a)/g.k,a]};
// 점에서 선의 가운데까지의 거리와 그 위치. 거리는 선이 점의 오른쪽에 있으면 양수
function nearest(T,px,py){let b={d:1e9,s:0};
  for(const g of T.S){let u,d;if(!g.k){const c=Math.cos(g.a),n=Math.sin(g.a),dx=px-g.x,dy=py-g.y;u=Math.max(0,Math.min(g.l,dx*c+dy*n));const ex=dx-c*u,ey=dy-n*u,m=Math.hypot(ex,ey);d=-(ey*c-ex*n)<0?-m:m}
    else{const w=(Math.atan2(px-g.cx,-(py-g.cy))-g.a)*Math.sign(g.k)+(g.k<0?Math.PI:0),t=((w%(2*Math.PI))+2*Math.PI)%(2*Math.PI),q=Math.abs(g.k);const inside=t<=g.l*q;u=inside?t/q:(t-g.l*q<Math.PI-g.l*q/2?g.l:0);
      if(inside)d=(Math.hypot(px-g.cx,py-g.cy)-1/q)*Math.sign(g.k);else{const a=g.a+g.k*u,ex=px-(g.cx+Math.sin(a)/g.k),ey=py-(g.cy-Math.cos(a)/g.k),m=Math.hypot(ex,ey);d=-(ey*Math.cos(a)-ex*Math.sin(a))<0?-m:m}}
    if(Math.abs(d)<Math.abs(b.d))b={d,s:g.s+u}}
  return b}
const COURSE=track([[700],[250,90],[100],[250,90],[3.5897],[200,-60],[200,120],[200,-60],[3.5897],[250,90],[100],[250,90]],0,0,0);
const LINE=19;                                                 // 검은 테이프의 폭(mm)

// ── 센서 ── 지름 5mm 범위에서 흰 바탕이 차지하는 비율로 전류를 정하고, 10kΩ으로 전압을 만든다
const SEN={spot:5,white:.6,black:.04,R:10,sat:.3,vary:[1.05,.92,1,1.1,.95]};
const cover=d=>Math.max(0,Math.min(1,(LINE/2+SEN.spot/2-Math.abs(d))/SEN.spot));
const adcOf=(d,i=2,n=0)=>{const w=1-cover(d),I=SEN.vary[i]*(SEN.black+(SEN.white-SEN.black)*w);return Math.round(Math.max(SEN.sat,5-I*SEN.R)/5*1023+n)};
const calib=()=>[0,1,2,3,4].map(i=>[adcOf(99,i),adcOf(0,i)]);
// 센서 값 다섯 개 → 선의 위치(mm). 프로그램의 readLine()
const readLine=(raw,cal)=>{let sum=0,mo=0;const val=raw.map((q,i)=>{let v=Math.max(0,Math.min(1000,Math.trunc((q-cal[i][0])*1000/(cal[i][1]-cal[i][0]))));if(v<80)v=0;sum+=v;mo+=v*(i-2)*CTRL.PITCH;return v});return{val,sum,mm:sum<300?null:mo/sum}};

// ── 제어 ── 프로그램의 control()
const lround=v=>Math.sign(v)*Math.round(Math.abs(v));
const newCtrl=()=>({integral:0,slope:0,last:0,speed:0,fresh:true,lost:0});
function ctrl(c,mm,G){
  let e=mm;if(mm!==null){c.lost=0;const raw=c.fresh?0:(e-c.last)/CTRL.DT;c.slope+=(raw-c.slope)*CTRL.DT/(CTRL.TF+CTRL.DT);c.integral=Math.max(-CTRL.IMAX,Math.min(CTRL.IMAX,c.integral+G.ki*e*CTRL.DT))}
  else{e=c.last>=0?CTRL.LOST:-CTRL.LOST;c.slope=0;c.lost+=CTRL.DT*1000}
  c.fresh=false;c.last=e;c.speed=Math.min(c.speed+CTRL.RAMP*CTRL.DT,G.base);
  const u=G.kp*e+c.integral+G.kd*c.slope,q=v=>Math.max(-CTRL.MAX,Math.min(CTRL.MAX,lround(v)));
  return{e,u,left:q(c.speed+u),right:q(c.speed-u),p:G.kp*e,i:c.integral,d:G.kd*c.slope};
}
// 물리 계산 한 걸음(h초). 모터의 전압에서 토크, 속도, 위치를 차례로 구한다
function plant(z,L,R,h,vb){
  const vv=[z.v+z.w*D.b/2000,z.v-z.w*D.b/2000],F=[L,R].map((p,i)=>{const om=vv[i]/MOT.r,T=MOT.ks*p/255*vb-MOT.kd*om,fr=Math.abs(om)>.02?-Math.sign(om)*MOT.tf:-Math.sign(T)*Math.min(Math.abs(T),MOT.tf);return(T+fr)/MOT.r});
  const cv=z.w*D.cas.f/1000,n=Math.hypot(z.v,cv),q=n>.004?1/n:n/1.6e-5;
  z.f=Math.max(Math.abs(F[0]),Math.abs(F[1]));
  z.v+=(F[0]+F[1]-LOAD.roll*(Math.abs(z.v)>.004?Math.sign(z.v):z.v/.004)-LOAD.cas*z.v*q)/BODY.m*h;
  z.w+=((F[0]-F[1])*D.b/2000-LOAD.cas*cv*q*D.cas.f/1000)/BODY.J*h;
  z.a+=z.w*h;z.x+=z.v*1000*Math.cos(z.a)*h;z.y+=z.v*1000*Math.sin(z.a)*h;z.ql+=vv[0]/MOT.r*h;z.qr+=vv[1]/MOT.r*h}
// 이득 G={kp,ki,kd,base}로 T초 동안 주행한다. 기록은 5ms마다 한 줄이고, e는 프로그램이 계산한 오차(mm)다
function drive({kp,ki,kd,base,vb=7.2,course=COURSE,T=20,start=[60,8,0],noise=1.5}){
  const G={kp,ki,kd,base},c=newCtrl(),cal=calib(),z={x:start[0],y:start[1],a:start[2],v:0,w:0,ql:0,qr:0},log=[];let seed=7,out=null,lap=null,far=0,prev=nearest(course,z.x,z.y).s,dist=0;const rnd=()=>(seed=seed*16807%2147483647)/2147483647*2-1;
  for(let k=0;k*CTRL.DT<T;k++){
    const ca=Math.cos(z.a),sa=Math.sin(z.a),raw=[],P=[];for(let i=0;i<5;i++){const o=(i-2)*CTRL.PITCH,px=z.x+ca*D.L-sa*o,py=z.y+sa*D.L+ca*o,q=nearest(course,px,py);P.push(q);raw.push(Math.max(0,Math.min(1023,adcOf(q.d,i,rnd()*noise))))}
    const r=readLine(raw,cal),o=ctrl(c,r.mm,G);
    let ds=P[2].s-prev;if(ds>course.L/2)ds-=course.L;if(ds<-course.L/2)ds+=course.L;prev=P[2].s;if(Math.abs(ds)<60)dist+=ds;
    log.push({t:k*CTRL.DT,x:z.x,y:z.y,a:z.a,v:z.v,w:z.w,...o,seen:r.mm!==null,val:r.val,ql:z.ql,qr:z.qr,f:z.f||0});
    if(lap===null&&dist>=course.L)lap=k*CTRL.DT;
    if(c.lost>=CTRL.LOSTMS){out=k*CTRL.DT;break}
    for(let j=0;j<5;j++)plant(z,o.left,o.right,.001,vb)}
  const use=log.filter(q=>q.t>1),rms=Math.sqrt(use.reduce((s,q)=>s+q.e*q.e,0)/Math.max(1,use.length)),max=use.reduce((m,q)=>Math.max(m,Math.abs(q.e)),0);
  return{log,out,lap,rms,max,dist,lostAny:log.some(q=>!q.seen)};
}
