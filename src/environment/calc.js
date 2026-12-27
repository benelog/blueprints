// 환경·에너지 기초의 계산. 화면과 떼어 두어 따로 검산할 수 있다. 단위는 SI이고, 다르면 주석에 쓴다.
const PI=Math.PI,G0=9.81;
const solve=(f,lo,hi,n=60)=>{for(let i=0;i<n;i++){const m=(lo+hi)/2;f(m)>0?hi=m:lo=m}return(lo+hi)/2}; // f가 증가함수일 때 f=0인 점

// ── 섬유 여과지 ── 섬유 하나의 포집 효율(Lee와 Liu의 확산·차단 식, 관성 충돌)과 Davies의 압력 손실 식. 정전기는 넣지 않았다
const MU=1.81e-5;                                                    // 20℃ 공기의 점도(Pa·s)
function fiber(dp,{df,U,t,al=.08}){
  const Kn=2*.066e-6/dp,Cc=1+Kn*(1.257+.4*Math.exp(-1.1/Kn)),Ku=-Math.log(al)/2-.75+al-al*al/4,g=(1-al)/Ku;
  const Pe=U*df*3*PI*MU*dp/(1.38e-23*293*Cc),R=dp/df,Stk=1000*dp*dp*Cc*U/(18*MU*df),J=R<.4?(29.6-28*al**.62)*R*R-27.5*R**2.8:2;
  const E=Math.min(1,1.6*Math.cbrt(g)*Pe**(-2/3)+.6*g*R*R/(1+R)+J*Stk/(2*Ku*Ku));
  return 1-Math.exp(-4*al*E*t/(PI*(1-al)*df));
}
const fiberDP=({df,U,t,al=.08})=>64*MU*U*t*al**1.5*(1+56*al**3)/(df*df);
const worst=m=>{let b=[1,0];for(let i=0;i<=120;i++){const d=.02e-6*200**(i/120),e=fiber(d,m);if(e<b[0])b=[e,d]}return b};      // [가장 낮은 효율, 그 입자의 지름]

// ── 태양전지 ── 36셀 10W급 패널의 단일 다이오드 모형. 기준 조건(1000W/m², 셀 25℃)에서 Voc 21.6V, Isc 0.62A
const PV={Ns:36,Voc:21.6,Isc:.62,n:1.3,Rs:.9,tv:-.0030,ti:.0005,noct:45};
function pv(G,Ta){
  const T=Ta+(PV.noct-20)/800*G,a=PV.Ns*PV.n*1.380649e-23*(T+273.15)/1.602177e-19,Voc=PV.Voc*(1+PV.tv*(T-25)),Is=PV.Isc*(1+PV.ti*(T-25)),I0=Is/(Math.exp(Voc/a)-1),IL=Is*G/1000;
  const I=V=>{if(IL<=0)return 0;const f=i=>i-IL+I0*(Math.exp((V+i*PV.Rs)/a)-1);return Math.max(0,solve(f,-1,IL+.01))};
  const voc=IL>0?a*Math.log(IL/I0+1):0;let m=[0,0];for(let i=0;i<=400;i++){const v=voc*i/400,p=v*I(v);if(p>m[1])m=[v,p]}
  return{T,I,voc,isc:I(0),vmp:m[0],pmax:m[1]};
}
// 맑은 날의 일사량(W/m²). 춘분·추분, 북위 37.5°, 남쪽으로 기울인 패널. cloud는 구름의 양 0~1
function sun(h,cloud=0,tilt=35){const H=(h-12)*PI/12,ph=37.5*PI/180,s=Math.cos(ph)*Math.cos(H);if(s<=.01)return{alt:Math.asin(s),G:0};
  const deg=Math.asin(s)*180/PI,AM=1/(s+.50572*(6.07995+deg)**-1.6364),D=1353*.7**(AM**.678),c=Math.max(0,Math.cos(ph-tilt*PI/180)*Math.cos(H));return{alt:Math.asin(s),G:(D*c+.1*D)*(1-.75*cloud**3.4)}}

// ── 열 손실 ── 지름과 높이가 10cm인 원통 용기. 물과 벽의 온도 차이는 무시한다
const POT={d:.1,h:.1,k:.035},SB=5.670e-8;                            // k: 스티로폼의 열전도율 W/(m·K)
function heat(Tw,Ta,{t,eps,v}){
  const area=(d,h)=>PI*d*h+PI*d*d/2,Ai=area(POT.d,POT.h),D=POT.d+2*t,H=POT.h+2*t,Ao=area(D,H),Am=Math.sqrt(Ai*Ao);
  const conv=Ts=>{const dT=Math.abs(Ts-Ta),Tf=(Ts+Ta)/2+273.15,nu=1.516e-5*(Tf/293)**1.75,k=.0257*(Tf/293)**.8,Pr=.71,Ra=G0/Tf*dT*H**3/(nu*nu)*Pr,hn=k/H*(.68+.67*Ra**.25/(1+(.492/Pr)**(9/16))**(4/9));
    const Re=v*D/nu,hf=v>0?k/D*(.3+.62*Math.sqrt(Re)*Math.cbrt(Pr)/(1+(.4/Pr)**(2/3))**.25*(1+(Re/282000)**.625)**.8):0;return Math.cbrt(hn**3+hf**3)};
  const Qc=Ts=>conv(Ts)*Ao*(Ts-Ta),Qr=Ts=>eps*SB*Ao*((Ts+273.15)**4-(Ta+273.15)**4),Qk=Ts=>t>0?POT.k*Am/t*(Tw-Ts):Infinity;
  const Ts=t>0?solve(x=>Qc(x)+Qr(x)-Qk(x),Math.min(Ta,Tw),Math.max(Ta,Tw)):Tw;return{Ts,qc:Qc(Ts),qr:Qr(Ts),q:Qc(Ts)+Qr(Ts),h:conv(Ts),Ao};
}
const MASS=PI*.05**2*.1*1000;                                        // 물의 질량(kg)
function cool(T0,Ta,o,mins){const L=[T0];let T=T0;for(let i=0;i<mins;i++){T-=heat(T,Ta,o).q*60/(MASS*4186);L.push(T)}return L}

// ── 관의 흐름 ── 수면과 출구의 높이 차이 H로 흐르는 유량. 입구 손실 0.5와 출구의 속도 에너지 1을 더한다
const NUW=1.0e-6;                                                    // 20℃ 물의 동점도(m²/s)
const fric=(Re,D)=>{const lam=64/Math.max(Re,1e-9),tur=R=>.25/Math.log10(1.5e-6/D/3.7+5.74/R**.9)**2;return Re<2300?lam:Re>4000?tur(Re):64/2300+(tur(4000)-64/2300)*(Re-2300)/1700};
function pipe(H,D,L){const need=v=>(fric(v*D/NUW,D)*L/D+1.5)*v*v/(2*G0),v=H<=0?0:solve(x=>need(x)-H,0,60),Re=v*D/NUW,f=fric(Re,D);return{v,Re,Q:v*PI*D*D/4,hf:f*L/D*v*v/(2*G0),hk:.5*v*v/(2*G0),hv:v*v/(2*G0)}}

// ── 수위 제어 ── 켜는 수위와 끄는 수위를 따로 두는 켜고 끄기 제어. 부피 L, 유량 L/min, 1초 간격
function level({lo,hi,pump,use,cap=60,V0=30,mins=120,fail=false}){let V=V0,on=false,starts=0,over=0,dry=0;const L=[];
  for(let i=0;i<=mins*60;i++){if(!on&&V<=lo){on=true;starts++}else if(on&&V>=hi&&!fail)on=false;if(i%10===0)L.push([i/60,V,on]);V+=((on?pump:0)-use)/60;if(V>cap){over+=V-cap;V=cap}if(V<0){dry-=V;V=0}}return{L,starts,over,dry}}
// 켜짐과 꺼짐이 한 번 반복되는 시간(분)
const cycle=(gap,pump,use)=>gap/use+gap/(pump-use);
