// 풍량, 청정화 능력(CADR), 방의 먼지 농도 계산. 첫 화면, 계산기, 본문의 숫자가 모두 이 함수를 쓴다.
// 단위: 풍량 m³/h, 압력 Pa, 농도 µg/m³, 시간 h
const CFM=1.699011,MMH2O=9.80665;
// 팬의 풍량-정압 곡선: ARCTIC P14 Pro 데이터시트의 P/Q 곡선(12V, PWM 100%)에서 읽은 점 [CFM, mmH2O]
const FAN={pq:[[0,5.2],[11.68,4.575],[25.96,3.967],[44.93,3.308],[63.65,2.808],[77.32,2.308],[96.39,1.458],[110.9,0]].map(([q,p])=>[q*CFM,p*MMH2O]),
  rpm:[[0,0],[5,0],[6,430],[10,500],[20,720],[30,940],[40,1160],[50,1385],[60,1610],[70,1820],[80,2050],[90,2270],[100,2480]],  // PWM(%)에 따른 회전수. 제조사의 시험 성적(12V)
  watt:[[0,.02],[5,.2],[20,.32],[30,.42],[40,.58],[50,.8],[60,1.1],[70,1.48],[80,1.95],[90,2.5],[100,3.15]],                        // PWM(%)에 따른 소비 전력(W, 12V)
  perVolt:174,n0:2480};                                                                                                               // 전압이 1V 낮아질 때 최고 회전수가 줄어드는 양(7V와 12V의 시험값)
const lerp=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0]){const[a,b]=T[i-1],[c,d]=T[i];return b+(d-b)*(x-a)/(c-a)}return T[T.length-1][1]};
const rpmOf=(pwm,v=12)=>Math.min(lerp(FAN.rpm,pwm),FAN.n0-FAN.perVolt*(12-v));
// 회전수가 바뀌면 풍량은 회전수에, 정압은 회전수의 제곱에 비례한다(팬의 상사 법칙)
const fanP=(Q,n)=>{const s=n/FAN.n0;if(s<=0)return 0;const q=Q/s,T=FAN.pq,l=T[T.length-1];return q>=l[0]?0:s*s*lerp(T,q)};
// 필터와 통로의 압력 손실: a·Q + b·Q². a는 필터의 여재(층류), b는 구멍과 보호망(난류)
const SYS={a:.145,b:1e-4};
const sysP=(Q,dirt=1,s=SYS)=>s.a*dirt*Q+s.b*Q*Q;
// 두 곡선이 만나는 동작점. 이분법으로 푼다
function operate(pwm,{v=12,dirt=1,sys=SYS}={}){const n=rpmOf(pwm,v);let lo=0,hi=200;if(n<=0)return{n:0,Q:0,P:0};for(let i=0;i<50;i++){const m=(lo+hi)/2;fanP(m,n)>sysP(m,dirt,sys)?lo=m:hi=m}return{n,Q:lo,P:sysP(lo,dirt,sys)}}
const EFF=.9;                                  // 통과한 공기 가운데 실제로 정화에 쓰이는 비율(여과 효율, 틈 누설, 나온 공기의 재흡입을 합친 가정)
const cadrOf=Q=>Q*EFF;
const areaOf=cadr=>7.92*cadr/60;               // 한국공기청정협회 단체표준의 적용면적(m²). CADR은 m³/h로 받는다
const dutyOf=a=>18.7+76.4*a;                   // 조절기의 회전 비율(0~1)에 따른 PWM 듀티(%). 타이머 회로를 시간 영역에서 계산한 값의 직선 근사
const VSUP=11.5;                               // 퓨즈와 다이오드를 지나 팬에 걸리는 전압(V)

// 방의 농도: V·dC/dt = λ·V·Co − (λ + kd)·V·C − CADR·C. 방 안의 공기는 고르게 섞인다고 본다
const ROOM={h:2.4,kd:.3};                      // 천장 높이(m), 자연 침착 속도(1/h)
const roomK=(V,cadr,ach,kd=ROOM.kd)=>{const k=ach+kd+cadr/V;return k};
function roomExact(t,{V,cadr,ach,out,c0,kd=ROOM.kd}){const k=roomK(V,cadr,ach,kd),cs=k?ach*out/k:c0;return cs+(c0-cs)*Math.exp(-k*t)}
// 같은 식을 짧은 시간으로 나눠 푼 값. 해석해를 검산하고 첫 화면의 점을 그린다
function roomSteps(T,dt,{V,cadr,ach,out,c0,kd=ROOM.kd}){const L=[c0];let c=c0;for(let i=0,n=Math.round(T/dt);i<n;i++){c+=dt*(ach*out-(ach+kd)*c-cadr*c/V);L.push(c)}return L}
const timeTo=(goal,p)=>{const k=roomK(p.V,p.cadr,p.ach,p.kd),cs=p.ach*p.out/k;return p.c0<=goal?0:cs>=goal?Infinity:Math.log((p.c0-cs)/(goal-cs))/k};
const at=a=>operate(dutyOf(a),{v:VSUP});         // 조절기 위치의 동작점
