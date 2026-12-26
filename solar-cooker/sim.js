// 태양열 조리기의 계산. 화면과 떼어 두어 따로 검산할 수 있다. 치수는 data.js의 D를 쓴다. 단위는 SI이고, 각도는 라디안, 길이는 mm인 곳을 이름이나 주석에 쓴다.
const RAD=Math.PI/180,SIG=5.670e-8,LAT=37.57;
const root=(f,lo,hi,n=50)=>{for(let i=0;i<n;i++){const m=(lo+hi)/2;f(m)>0?hi=m:lo=m}return(lo+hi)/2}; // 증가함수 f가 0이 되는 점

// ── 태양 ── dec은 적위(도), h는 태양시. az는 남쪽에서 서쪽으로 잰 방위각
const sunAt=(dec,h)=>{const d=dec*RAD,p=LAT*RAD,H=(h-12)*15*RAD,s=Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(H),alt=Math.asin(s);
  return{alt,az:Math.atan2(Math.cos(d)*Math.sin(H),Math.sin(p)*Math.cos(d)*Math.cos(H)-Math.cos(p)*Math.sin(d))}};

// ── 유리와 반사판을 지나 상자로 들어가는 햇빛 ── 조리기가 태양의 방위를 향한다고 보고 옆에서 본 2차원으로 계산한다
// 원점은 유리면의 위쪽 끝(반사판 쪽), s는 유리면을 따라 내려가는 방향, n은 유리면에 수직인 방향. th는 유리면과 햇빛 사이의 각도(= 태양 고도 + 유리의 기울기)
const OPT={n:1.526,K:16,rho:.85,abs:.85};                           // 굴절률, 유리의 흡수 계수(1/m), 반사 필름의 반사율, 상자 안의 흡수율(가정)
// 두께 tg(m)인 유리 두 장의 투과율. i는 입사각
function trans2(i,tg=D.glass.t/1000){i=Math.min(Math.abs(i),89.9*RAD);const r=Math.asin(Math.sin(i)/OPT.n),
  R=i<.001?[((OPT.n-1)/(OPT.n+1))**2,((OPT.n-1)/(OPT.n+1))**2]:[(Math.sin(r-i)/Math.sin(r+i))**2,(Math.tan(r-i)/Math.tan(r+i))**2],a=Math.exp(-OPT.K*tg/Math.cos(r));
  return R.map(x=>(1-x)/(1+3*x)).reduce((p,q)=>p+q)/2*a*a}
// 위쪽 창(높이 T, UF의 구멍)과 아래쪽 창(높이 0, 상자의 입구)을 모두 지나는 빛의 폭(mm). [a,b]는 높이 0에서 빛이 놓인 구간, d는 빛이 나아가는 각도
const slot=(a,b,d)=>{const{L,lip,top}=D.win,sh=top/Math.tan(d);return Math.max(0,Math.min(b,L,L+lip-sh)-Math.max(a,0,-lip-sh))};
function optics(alt,phi){const th=alt+D.beta*RAD,p=phi*RAD,m=D.mirror,out={th,direct:0,mirror:0,ti:0,tr:0,wd:0,wr:0};
  if(alt<=0)return out;
  // 직접 들어오는 빛. 반사판이 햇빛을 가리면(th > phi) 그만큼 뺀다
  const at=r=>D.turn([m.pin[0]+m.off[0]+r,m.pin[1]+m.off[1]],m.pin,p),drop=([s,n],d)=>s-n/Math.tan(d);             // 점을 지나 각도 d로 나아가는 빛이 높이 0과 만나는 곳
  let lo=-1e4;if(th>p)lo=Math.max(drop(at(0),th),drop(at(m.L),th));
  out.wd=slot(lo,1e4,th);out.direct=out.wd/D.win.L*Math.sin(th);out.ti=trans2(Math.PI/2-th);
  // 반사된 빛. 나아가는 각도는 2φ − θ − 180°
  const e=2*p-th-Math.PI;if(th<p&&e<0&&e>-Math.PI){const q=[drop(at(0),e),drop(at(m.L),e)].sort((a,b)=>a-b);out.wr=slot(q[0],q[1],e);out.mirror=out.wr/D.win.L*Math.abs(Math.sin(e))*OPT.rho;out.tr=trans2(Math.PI/2-Math.abs(e<-Math.PI/2?Math.PI+e:e));out.e=e}
  return out}
const TD=trans2(60*RAD);                                             // 하늘에서 고르게 오는 산란광은 입사각 60°로 계산한다
// 상자 안에서 흡수하는 동력(W). phi가 null이면 반사판이 없는 상태, dni와 dhi는 W/m²
function absorbed(alt,phi,dni,dhi){const o=optics(alt,phi??179),A=D.win.L*D.win.w*1e-6;if(phi==null)o.mirror=0;
  const b=dni*o.direct*o.ti,r=dni*o.mirror*o.tr,d=dhi*(1+Math.cos(D.beta*RAD))/2*TD;return{...o,A,G:dni*(o.direct+o.mirror)+dhi*(1+Math.cos(D.beta*RAD))/2,qb:b*A*OPT.abs,qr:r*A*OPT.abs,qd:d*A*OPT.abs,q:(b+r+d)*A*OPT.abs}}
const bestPhi=alt=>D.phis.reduce((a,b)=>{const f=p=>{const o=optics(alt,p);return o.direct*o.ti+o.mirror*o.tr};return f(b)>f(a)+1e-9?b:a});

// ── 열 손실 ── 온도는 ℃. ins는 단열재의 두께(mm), v는 풍속(m/s)
const TH={k:.044,kw:.12,hi:.5,ep:.9,eg:.88,F:.72,rim:.15,leak:.15}; // 미네랄울과 합판의 열전도율, 흡열면과 유리의 방사율, 흡열면과 유리 사이의 형태 계수, 테두리와 틈의 손실(W/K, 가정)
const air=T=>{const r=(T+273.15)/293;return{nu:1.516e-5*r**1.75,k:.0257*r**.8,Pr:.71,b:1/(T+273.15)}};
// 기울기 tilt, 간격 L(m)인 공기층의 대류 열전달 계수(Hollands 식)
function gapH(T1,T2,L,tilt){const a=air((T1+T2)/2),c=Math.cos(tilt),Ra=Math.max(1e-6,9.81*a.b*Math.abs(T1-T2)*L**3/a.nu**2*a.Pr*c),P=x=>Math.max(0,x);
  return a.k/L*(1+1.44*P(1-1708/Ra)*(1-1708*Math.sin(1.8*tilt)**1.6/Ra)+P(Math.cbrt(Ra/5830)-1))}
const K4=T=>(T+273.15)**4;
// 덮개로 나가는 열(W): 흡열면 → 아래 유리 → 위 유리 → 바깥. 두 유리의 온도를 열의 균형으로 구한다
function topLoss(Tp,Ta,v){const A=D.win.L*D.win.w*1e-6,b=D.beta*RAD,Ap=D.in.w*D.in.d*1e-6,e1=1/((1/TH.ep-1)*A/Ap+1/TH.F+1/TH.eg-1),e2=1/(2/TH.eg-1),hw=2.8+3*v,sky=.0552*(Ta+273.15)**1.5-273.15;
  const out=T=>hw*(T-Ta)+TH.eg*SIG*(.6*(K4(T)-K4(sky))+.4*(K4(T)-K4(Ta))),q1=T=>gapH(Tp,T,D.gapIn/1000,b/2)*(Tp-T)+e1*SIG*(K4(Tp)-K4(T)),q2=(a,c)=>gapH(a,c,D.glass.gap/1000,b)*(a-c)+e2*SIG*(K4(a)-K4(c));
  const lo=Math.min(Ta,Tp)-30,hi=Math.max(Ta,Tp)+5,up=g1=>root(T=>out(T)-q2(g1,T),lo,hi,34),g1=root(T=>q2(T,up(T))-q1(T),lo,hi,34),g2=up(g1);return{q:q1(g1)*A,g1,g2}}
// 단열재와 합판을 지나는 열의 전달 계수(W/K)
function wallUA(ins=D.ins,v=1){const t=ins/1000,w=D.in.w/1000,d=D.in.d/1000,a=D.in.hf/1000,b=D.in.hr/1000,p=D.ply/1000,A=(w,d,a,b)=>w*d+w*(a+b)+d*(a+b),Ai=A(w,d,a,b),e=2*(t+p),Ao=A(w+e,d+e,a+t+p,b+t+p),Am=Math.sqrt(Ai*Ao);
  return{Ai,Ao,ua:1/(1/(Ai*8)+(t?t/(TH.k*Am):0)+(p/TH.kw+1/(5+2.8+3*v))/Ao)}}
// 시간 적분에서는 덮개의 손실을 4℃ 간격의 표에 저장하고 직선으로 보간해 빨리 계산한다
const TAB={},topFast=(Tp,Ta,v)=>{const a=Math.round(Ta),k=a+'|'+v,t=TAB[k]??={},x=(Tp-a)/4,i=Math.floor(x),f=j=>t[j]??=topLoss(a+j*4,a,v).q;return f(i)+(f(i+1)-f(i))*(x-i)};
const lossFast=(Tp,Ta,{ins=D.ins,v=1}={})=>topFast(Tp,Ta,v)+(wallUA(ins,v).ua+TH.rim+TH.leak)*(Tp-Ta);
const loss=(Tp,Ta,{ins=D.ins,v=1}={})=>{const t=topLoss(Tp,Ta,v),w=wallUA(ins,v),qw=w.ua*(Tp-Ta),qe=(TH.rim+TH.leak)*(Tp-Ta);return{...t,top:t.q,wall:qw,edge:qe,q:t.q+qw+qe}};

// ── 최고 온도: 흡수한 열 = 손실이 되는 온도 ──
const Tmax=(q,Ta,o)=>root(T=>loss(T,Ta,o).q-q,Ta-20,400,60);
// 흡열면(상자 안)과 용기의 두 온도를 시간으로 적분한다. env(t초)는 {q,Ta,v}. m은 음식의 질량(kg)
const HC={box:3000,pot:600,cw:4186,G:4,share:.25};                  // 상자 안쪽(알루미늄, 단열재와 유리의 일부)의 열용량(J/K), 냄비의 열용량(J/K), 물의 비열, 흡열면과 냄비 사이의 열전달(W/K, 가정), 햇빛을 바로 받는 냄비의 비율(가정)
function step2(S,dt,{q,Ta,v=1,ins,m}){const C=m>0?HC.pot+m*HC.cw:0,f=m>0?HC.share:0,g=(p,w)=>{const x=m>0?HC.G*(p-w):0;return[(q*(1-f)-lossFast(p,Ta,{ins,v})-x)/HC.box,m>0?(q*f+x)/C:0]};
  const a=g(S.p,S.w),b=g(S.p+a[0]*dt/2,S.w+a[1]*dt/2);S.p+=b[0]*dt;S.w+=b[1]*dt;S.boil=0;if(m>0&&S.w>100){S.boil=(S.w-100)*C/dt;S.w=100}return S} // 물은 100℃에서 끓고, 남는 열은 증발에 쓰인다
function run(env,{m=1,T0=20,p0=T0,t0=0,t1=4*3600,dt=60,ins=D.ins}){const S={p:p0,w:T0},L=[[t0,S.p,S.w]];for(let t=t0;t<t1-1e-6;t+=dt){step2(S,dt,{...env(t+dt/2),ins,m});L.push([t+dt,S.p,S.w])}return L}
// 온도 X를 처음 넘는 시각(초). 넘지 않으면 null
const reach=(L,X,k=2)=>{for(let i=1;i<L.length;i++)if(L[i][k]>=X){const a=L[i-1],b=L[i];return a[k]>=X?a[0]:a[0]+(X-a[k])/(b[k]-a[k])*(b[0]-a[0])}return null};

// ── 서울의 맑은 날 ── NASA POWER 시간별 자료(북위 37.57°, 동경 126.98°, 2015~2024년)를 달과 시각마다 평균한 값
// dni는 구름이 없을 때의 직달 일사량, dhi는 산란 일사량(W/m²), Ta는 기온(℃). 자료의 5시~19시 값 15개다. dec은 그 달의 대표 적위(도)
// 자료의 시각은 UTC+8이고 값은 그 시각부터 한 시간의 평균이다. 서울의 태양시는 UTC+8.47이므로 5시의 값은 태양시 5.95시의 값으로 쓴다
const SKY=[
 {n:'봄 (3월)',m:3,dec:-2.4,dni:[6,156,370,514,615,674,673,676,642,555,463,279,37,0,0],dhi:[2,53,125,177,207,221,238,230,215,189,143,83,14,0,0],Ta:[1.0,2.0,3.6,5.5,7.4,8.8,9.7,10.2,10.3,10.1,9.4,7.9,5.6,4.6,3.9]},
 {n:'여름 (6월)',m:6,dec:23.1,dni:[152,302,411,497,564,606,605,603,583,537,461,351,194,27,0],dhi:[81,154,217,262,288,298,311,303,283,254,214,159,92,20,0],Ta:[18.4,19.6,21.3,22.8,24.0,24.9,25.5,25.9,26.0,25.9,25.4,24.7,23.5,21.7,20.4]},
 {n:'가을 (9월)',m:9,dec:2.2,dni:[26,227,397,519,610,655,711,702,667,590,476,273,36,0,0],dhi:[15,87,152,195,214,224,203,198,185,167,131,79,14,0,0],Ta:[17.8,19.0,20.3,22.0,23.3,24.2,24.8,25.2,25.4,25.3,24.9,24.1,22.5,21.4,20.8]},
 {n:'겨울 (12월)',m:12,dec:-23.0,dni:[0,5,192,402,525,592,650,630,566,440,215,1,0,0,0],dhi:[0,1,51,104,138,154,152,147,131,100,51,0,0,0,0],Ta:[-2.7,-2.8,-2.2,-0.9,0.4,1.6,2.4,2.9,3.1,2.7,1.6,0.3,-0.2,-0.5,-0.8]}];
const V0=2;                                                          // 조리기 높이의 풍속(m/s, 가정)
const skyAt=(k,h)=>{const s=SKY[k],x=h-5.95,i=Math.floor(x),u=x-i,g=(a,j)=>a[Math.min(14,Math.max(0,j))],f=a=>x<=0?a[0]:x>=14?a[14]:g(a,i)*(1-u)+g(a,i+1)*u;return{dni:Math.max(0,f(s.dni)),dhi:Math.max(0,f(s.dhi)),Ta:f(s.Ta)}};
// 계절 k, 태양시 h에 상자가 흡수하는 열. phi가 'auto'면 시각마다 알맞은 각도, null이면 반사판 없음
const seasonEnv=(k,phi='auto',v=V0,dn=1)=>t=>{const h=t/3600,s=sunAt(SKY[k].dec,h),w=skyAt(k,h),p=phi==='auto'?bestPhi(s.alt):phi;return{q:s.alt>.02?absorbed(s.alt,p,w.dni*dn,w.dhi).q:0,Ta:w.Ta,v}};
