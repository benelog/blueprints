// 급수기의 계산: 펌프와 관의 유량, 사이펀, 전력, 흙의 수분과 급수 프로그램의 모의실험. 화면과 떼어 두어 따로 검산할 수 있다.
const WATER=(()=>{
const g=9.81,NU=1.0e-6,area=d=>Math.PI*d*d/4,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// ── 펌프 ── 판매처가 공개한 범위(3~6V, 80~120L/h, 0.4~1.1m, 130~220mA)를 전압에 따라 직선으로 나눴다. 양정과 유량의 관계도 직선으로 가정했다
const pump=V=>{const u=(V-3)/3;return{Q0:Math.max(0,80+40*u)/3.6e6,H0:Math.max(0,.4+.7*u),I:Math.max(0,.13+.09*u)}};
// 건전지에서 펌프까지의 저항(Ω): 건전지 3개의 내부 저항, 퓨즈 F1, MOSFET 두 개
const R={cell:.2,fuse:.77,fet:.05},pumpV=Vb=>{let V=Vb;for(let i=0;i<30;i++)V=Vb-pump(V).I*(3*R.cell+R.fuse+2*R.fet);return V};
// 관 마찰 계수. 환경·에너지 기초의 pipe와 같은 식이다
const fric=(Re,D)=>{const tur=R=>.25/Math.log10(1.5e-6/D/3.7+5.74/R**.9)**2;return Re<2300?64/Math.max(Re,1e-9):Re>4000?tur(Re):64/2300+(tur(4000)-64/2300)*(Re-2300)/1700};
const head=(Q,D,L,K)=>{const v=Q/area(D);return(fric(v*D/NU,D)*L/D+K)*v*v/(2*g)};
// 펌프 → 사이펀 방지 구멍 → 관의 끝. 높이와 길이는 m, 결과의 유량은 m³/s. lift는 수면에서 관의 끝까지, up은 수면에서 구멍까지
function flow({V=4.5,lift=.1,up=.05,len=.29,id=.006,vent=.0015,nozzle=.0047}={}){
  const P=pump(V),L1=Math.min(len,.14),L2=len-L1,jet=h=>vent>0&&h>0?.62*area(vent)*Math.sqrt(2*g*h):0;
  const at=Q=>{const down=lift-up+head(Q,id,L2,1.9),leak=jet(down),q=Q+leak,need=up+down+head(q,id,L1,0)+1.5*(q/area(nozzle))**2/(2*g);return{down,leak,q,need,have:P.H0*(1-q/P.Q0)}};
  let lo=0,hi=P.Q0;if(at(0).need>=at(0).have)return{Q:0,leak:0,head:P.H0,v:0,Re:0,P,at};
  for(let i=0;i<60;i++){const m=(lo+hi)/2,a=at(m);a.need>a.have?hi=m:lo=m}
  const a=at(lo),v=lo/area(id);return{Q:lo,leak:a.leak,head:a.need,v,Re:v*id/NU,loss:a.need-lift,P,at}}
// 펌프를 끈 뒤 사이펀으로 흐르는 유량(m³/s). 관의 끝이 수면보다 낮고 공기 구멍이 없을 때만 흐른다
const siphon=(drop,len=.29,id=.006)=>{if(drop<=0)return 0;let lo=0,hi=1e-3;for(let i=0;i<60;i++){const m=(lo+hi)/2;head(m,id,len,2.4)>drop?hi=m:lo=m}return lo};

// ── 전력 ── 하루의 사용량(mAh)과 건전지의 수명(일)
function power({sleep=14,every=30,awake=.72,active=40,pumpS=12,pumpA=.175,cap=1500}={}){const wakes=1440/every,s=sleep*24/1000,a=wakes*awake*active/3600,p=pumpS*(pumpA*1000+active)/3600,day=s+a+p;return{s,a,p,day,avg:day/24*1000,days:cap/day,wakes}}

// ── 흙 ── 체적 함수비 th(흙의 부피에서 물이 차지하는 비율). 배수된 뒤의 상한 .5, 식물이 쓸 수 없는 물 .15, 마른 흙으로 보는 값 .2, 센서의 표시값은 1.3 × 함수비(%)로 가정
const SOIL={cc:.5,dry:.15,wilt:.2,k:130,lag:12},potL=cm=>.43*(cm/10)**3; // 화분의 안지름(cm)에서 흙의 부피(L). 깊이는 지름의 0.75배
// 물통. tank는 최고 수위의 양(mL), alarm은 수위 스위치가 열리는 양(46mm). 판단 기준은 housing.js의 PW.set과 같다
const TANK={full:1000,alarm:430};
// 급수 프로그램(plant_waterer.ino)과 같은 규칙을 1분 간격으로 계산한다. 사람이 물을 주지 않는 조건이므로, 그 물이 섞인 묶음을 제외하는 규칙은 넣지 않았다
// fault: none, dry(센서가 건조한 값에 고정), drift(센서값이 하루에 5%p씩 내려감), wet(하루에 5%p씩 올라감), empty(물통을 다시 채우지 않음), nolimit(고정 + 한도 없음)
function grow({cm=18,on=35,off=45,dose=80,use=100,days=14,fault='none',from=3,th0=null,every=30,max=3,rise=2,maxLost=250,margin=.3,drift=5,firstNight=4,spare=.7,maxWetter=1}={}){
  const V=potL(cm)*1000,cap=d=>clamp((d-SOIL.dry)/.08,0,1);let th=th0??(on+off)/2/SOIL.k,seen=th*SOIL.k,water=false,before=null,gain=0,soak=0,most=0,tries=0,lock=null,why=null,given=[],dish=0,total=0,worst=0,low=1,last=null,dry=0,learned=0,usual=0,other=0,lost=0,tank=TANK.full,empty=null,sensor=null,dried=null;const L=[],D=[],at=1440/every,half=at/2;
  // 급수 없이 오르는 값을 평소의 밤과 비교한다. 프로그램의 driftsWet과 같다
  let C=[0],points=0,jump=false,nights=0,night=0,whole=0,top=-99,excess=-99,wetter=0;const newCurve=()=>{C=[0];points=0;jump=false;top=excess=-99;wetter=0};
  const driftsWet=(change,watered)=>{const j=watered||change>2;if(j||jump)change=0;jump=j;C.unshift(C[0]+change);C.length=Math.min(C.length,at+2);const n=++points;if(n<=half)return false;
    const up=C[0]-C[half];top=Math.max(top,up);if(nights<2&&up>firstNight)return true;if(n<=at)return false;const all=C[0]-C[at];if(nights)excess=Math.max(excess,Math.min(up-night,(all-whole)*.7));
    if(wetter+excess-spare>maxWetter)return true;if(n%at===half+1){if(nights)wetter=Math.max(0,wetter+excess-spare);const k=Math.min(++nights,10);night+=(top-night)/k;whole+=(all-whole)/k;top=excess=-99}return false};
  for(let m=0;m<=days*1440;m++){const h=m/60%24,sunny=Math.max(0,Math.sin((h-6)/12*Math.PI))*Math.PI;th-=use*sunny*cap(th)/1440/V;
    if(th>SOIL.cc){const x=(th-SOIL.cc)*V/8;th-=x/V;dish+=x}
    seen+=(th*SOIL.k-seen)/SOIL.lag;low=Math.min(low,th);if(th<SOIL.wilt)dried??=m/1440;const bad=fault!=='none'&&m>=from*1440,stuck=bad&&(fault==='dry'||fault==='nolimit'),pct=stuck?5:seen-(bad?(fault==='drift')-(fault==='wet'):0)*drift*(m/1440-from);
    if(m%10===0)L.push([m/1440,th*SOIL.k,pct,total]);if(!(bad&&fault==='empty'))tank=TANK.full; // 고장이 없으면 물통을 늘 채워 둔 것으로 본다
    if(m%every||lock!==null)continue;if(pct<-20||pct>120){sensor??=m/1440;newCurve();continue} // 보정 범위를 벗어남
    const watered=before!==null,change=last===null?0:pct-last;
    if(before!==null){gain+=pct-before;const rose=pct-before+Math.max(0,dry);soak+=rose;most=Math.max(most,rose);before=null;if(++tries===max){
        if(fault!=='nolimit'){if(learned<2?gain<rise:soak<Math.min(rise,usual/6)){lock=m/1440;why='norise';continue}
          if(learned<2){const a=Math.min(usual,soak),b=Math.max(usual,soak),rough=most>soak/2;if(!learned)usual=soak;else if(other){const lo=Math.min(usual,other),hi=Math.max(usual,other);usual=!rough&&soak>lo*(1-margin)&&lo>soak*(1-margin)?clamp(soak,lo,hi):hi}else if(a>b*(1-margin))usual=a;else if(rough)usual=b;else{other=soak;learned--}learned++}else{const miss=clamp(1-soak/usual,0,1);if(miss<margin)usual+=clamp((soak-usual)/16,-usual/100,usual/100);lost=Math.max(0,lost+(miss-margin)*max*dose);if(lost>=maxLost){lock=m/1440;why='runoff';continue}}}
        tries=gain=soak=most=0}}
    else if(last!==null)dry+=(clamp(last-pct,-1.5,1.5)-dry)/8;
    last=pct;if(tank<=TANK.alarm){empty??=m/1440;newCurve();continue}
    if(driftsWet(change,watered)&&fault!=='nolimit'){lock=m/1440;why='wet';continue}
    if(pct<on)water=true;if(pct>=off)water=false;if(!water)continue;
    given=given.filter(t=>m-t<=1440);if(given.length>=max&&fault!=='nolimit')continue;
    given.push(m);before=pct;th+=dose/V;total+=dose;tank-=dose;D.push([m/1440,dose]);worst=Math.max(worst,given.length*dose)}
  return{L,D,lock,why,empty,sensor,dried,lost,usual,dish,total,worst,th,low,V,tank}}
return{pump,pumpV,R,flow,head,siphon,power,SOIL,TANK,potL,grow,g,NU,area};
})();
if(typeof module!=='undefined')module.exports=WATER;
