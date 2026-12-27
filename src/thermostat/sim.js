// 온도 조절기의 열 모형과 제어기. 첫 화면, 계산기, 표, 본문의 숫자가 모두 이 함수를 쓴다. 치수는 data.js의 D에서 읽는다.
// 단위: 온도 ℃, 온도 차이 K, 동력 W, 열용량 J/K, 열전도 W/K, 시간 초. 재료의 값과 가정은 M에 모았다.
const Heat=(()=>{
const M={k:.029,kw:.13,hi:8,ho:8,leak:.1,                 // 압출법 단열재와 합판의 열전도율 W/(m·K), 안쪽과 바깥쪽 표면의 열전달 계수 W/(m²·K), 틈으로 새는 열의 비율
  V:12,drop:.6,R:18,fan:.7,                               // 어댑터의 전압, 퓨즈와 다이오드와 배선에서 낮아지는 전압, 히터의 저항, 팬의 소비 전력
  hf:9,hn:6,                                              // 방열판의 열전달 계수: 팬이 회전할 때, 멈췄을 때
  al:[2700,900],ply:[600,1600],xps:[35,1400],air:[1.2,1005],hr:27,etc:45,  // [밀도, 비열], 히터 저항과 그 밖의 부품의 열용량
  dough:2800,bowl:220,gm:.7,ts:15};                       // 반죽의 비열 J/(kg·K), 그릇의 열용량, 공기와 반죽 사이의 열전도, 센서의 시정수
const P=Math.pow(M.V-M.drop,2)/M.R;
// 상자의 열전도. 면마다 안쪽 표면, 단열재, 바깥 표면의 열저항을 더한다. 넓이는 안쪽과 바깥쪽의 기하 평균을 쓴다
function box(t=D.xps.t){
  const[w,d,h]=[D.in.w,D.in.d,D.in.h].map(v=>v/1000),e=t/1000,g=(a,b,x)=>Math.sqrt(a*b*(a+2*x)*(b+2*x));
  const face=(a,b,x,more=0)=>{const o=(a+2*x)*(b+2*x);return 1/(1/(M.hi*a*b)+x/(M.k*g(a,b,x))+more/o+1/(M.ho*o))};
  const wall=2*face(w,h,e)+2*face(d,h,e),lid=face(w,d,2*e),floor=face(w,d,e,D.base.t/1000/M.kw),ua=wall+lid+floor;
  return{wall,lid,floor,leak:ua*M.leak,ua:ua*(1+M.leak)};
}
// 열용량: 방열판, 공기와 함께 빨리 변하는 부분, 반죽과 그릇
function caps(kg=.8){
  const mm=1e-9,h=D.hp,b=D.bf,vol=D.in.w*D.in.d*D.in.h*mm,A=2*(D.in.w*D.in.d+D.in.w*D.in.h+D.in.d*D.in.h)*1e-6;
  return{plate:h.w*h.h*h.t*mm*M.al[0]*M.al[1]+M.hr,air:vol*M.air[0]*M.air[1]+b.w*b.h*b.t*mm*M.ply[0]*M.ply[1]+A*.01*M.xps[0]*M.xps[1]+M.etc,food:kg?kg*M.dough+M.bowl:0};
}
const area=()=>(2*D.hp.w*D.hp.h+2*(D.hr.l+D.hr.w)*D.hr.h)*1e-6;     // 방열판의 양면과 히터 저항의 옆면
const gp=fan=>(fan?M.hf:M.hn)*area();
// 켜 둔 채로 오래 지났을 때의 온도. duty는 히터 출력의 비율, uk는 열전도의 배수(계산의 오차를 넣어 볼 때 쓴다)
function steady({t,room=20,duty=1,fan=true,uk=1,p=P}={}){const ua=box(t).ua*uk,air=room+(p*duty+(fan?M.fan:0))/ua;return{ua,air,plate:air+p*duty/gp(fan)}}
// 제어기. 프로그램(thermostat.ino)과 같은 계산이다. 1초마다 부른다. 이득의 단위는 %/℃, %/(℃·초), %·초/℃, 필터의 시정수는 초
const GAIN={Kp:40,Ki:.04,Kd:2000,tf:20};
function hyst(width){let on=false;return(target,T)=>{if(T<=target-width/2)on=true;else if(T>=target+width/2)on=false;return on?100:0}}
function pid({Kp,Ki,Kd,tf}=GAIN){let I=0,last=null,s=0;return(target,T,dt=1)=>{const e=target-T;if(last===null)last=T;s+=(-(T-last)/dt-s)*dt/(tf+dt);last=T;
  const u=Kp*e+I+Kd*s;if((u<100||e<0)&&(u>0||e>0))I=Math.max(0,Math.min(100,I+Ki*e*dt));return Math.max(0,Math.min(100,u))}}
// 시간에 따른 온도. ctl은 (목표, 센서값) → 출력 %. safe가 true이면 바이메탈, fuse가 true이면 온도 퓨즈가 작동한다. every는 기록 간격
function run({t,room=20,target=28,kg=.8,hours=4,ctl=pid(),dt=1,start=room,fan=true,uk=1,safe=true,fuse=true,every=10,event}={}){
  const ua=box(t).ua*uk,C=caps(kg),G=gp(fan);let p=start,a=start,f=start,s=start,cut=true,blown=false,u=0,E=0,sw=0,was=0;const L=[],n=Math.round(hours*3600/dt);
  for(let i=0;i<=n;i++){const now=i*dt;if(event)a+=event(now)||0;u=ctl(target,s,dt);
    if(safe){if(cut&&p>=D.cut.open)cut=false;else if(!cut&&p<=D.cut.reset)cut=true}if(fuse&&p>=D.cut.fuse)blown=true;
    const q=cut&&!blown?P*u/100:0;if(u>0&&!was)sw++;was=u>0;E+=q*dt;
    if(i%Math.round(every/dt)===0)L.push([now,s,f,p,u,q>0||u===0,a]);
    const qp=G*(p-a),qf=kg?M.gm*(a-f):0;p+=(q-qp)/C.plate*dt;a+=(qp-qf-ua*(a-room)+(fan?M.fan:0))/C.air*dt;if(kg)f+=qf/C.food*dt;s+=(a-s)/M.ts*dt}
  return{L,ua,E,sw,blown,C}}
// 1차 모형: 전체 열용량을 하나로 본다
const first=({t,kg=.8,room=20,duty=1}={})=>{const ua=box(t).ua,c=caps(kg),C=c.plate+c.air+c.food;return{ua,C,tau:C/ua,end:room+(P*duty+M.fan)/ua}};
// 히스테리시스의 켜짐과 꺼짐 시간. end는 계속 켰을 때, off는 계속 껐을 때의 최종 온도
const cycle=(tau,end,off,target,w)=>{const lo=target-w/2,hi=target+w/2;return end<=hi||off>=lo?null:{on:tau*Math.log((end-lo)/(end-hi)),off:tau*Math.log((hi-off)/(lo-off))}};
return{M,P,box,caps,area,gp,steady,GAIN,hyst,pid,run,first,cycle}})();
