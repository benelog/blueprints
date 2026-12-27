// 빛 통신기의 규격값과 계산. 화면에 의존하지 않으므로 Node.js에서 그대로 검산할 수 있다.
// 프로그램의 상수(CHIP_US, PER_CHIP 등)는 light_link.ino와, 차광통의 치수는 housing.js와 같다.
const LINK={
  // ── 회로와 부품 ──
  vdd:3.3,rLed:100,rPin:16.5,                 // V, Ω. 핀의 저항은 3.3V에서 40mA를 흘릴 때 2.64V가 남는 데이터시트의 값에서 구했다
  rLoad:10e3,rBias:100e3,cFilt:1e-9,          // R2, R3, C1
  led:{ // 20mA에서의 광도(cd)와 약 10mA에서의 순방향 전압. 광도는 전류에 비례한다고 본다(데이터시트의 그림 2)
    min:{cd:8.2,vf:2.3},typ:{cd:15,vf:2.0},max:{cd:32.9,vf:1.8}},
  half:7.5,                                   // LED의 반치각(°). 전체 15°의 절반
  sensor:{ // 표준 광원 A 1lx마다 흐르는 전류(µA). 규격은 20lx에서 25~226.8µA, 100lx에서 표준 630µA다
    min:25/20,typ:630/100,max:226.8/20},
  red:{min:.45,typ:.53,max:.65},              // 같은 조도의 624nm 적색 빛에 대한 감도의 비율. 분광 감도 그래프를 읽어 적분한 값
  sensorHalf:20,                              // 센서의 반치각(°)
  tau:100,                                    // 센서와 부하 저항의 시정수(µs). 데이터시트에 없어 가정한 값이다
  adcMax:2450,adcStep:2450/3000,              // mV. 감쇠 11dB의 유효 범위와 눈금 하나
  // ── 프로그램 ──
  chipUs:1000,perChip:5,skip:2,minSwing:12,maxData:12,maxTries:8,turn:10,wait:40,rest:[10,150],syncWrong:1,
  sync:[1,1,1,1,1,0,0,1,1,0,1,0,1],
  HELLO:1,DATA:2,ACK:3,

  // ── 빛에서 전압까지 ──
  get rNode(){return this.rLoad*this.rBias/(this.rLoad+this.rBias)},       // 센서에서 본 부하(Ω)
  get bias(){return this.vdd*this.rLoad/(this.rLoad+this.rBias)*1000},     // 어두울 때의 전압(mV)
  ledMa(k){const l=this.led[k];return(this.vdd-l.vf)/(this.rLed+this.rPin)*1000},
  cd(k){return this.led[k].cd*this.ledMa(k)/20},
  lux(d,k='typ',off=0){return this.cd(k)*2**-((off/this.half)**2)/d**2},   // d는 m, off는 축에서 벗어난 각도(°)
  uA(d,k='typ',off=0){return this.lux(d,k,off)*this.red[k]*this.sensor[k]*2**-((off/this.sensorHalf)**2)},
  swing(d,k='typ',off=0){return this.uA(d,k,off)*this.rNode/1000},         // 밝을 때와 어두울 때의 차이(mV)
  reach(mv,k='typ'){return Math.sqrt(this.swing(1,k)/mv)},                 // 차이가 mv가 되는 거리(m)
  // 차광통: 반지름 a인 렌즈에서 거리 L에 있는 반지름 b의 입구. 센서가 보는 각도와 주변광의 비율
  hood({bore,lens,len}){const b=bore/2,a=lens/2,n=Math.log(.5)/Math.log(Math.cos(this.sensorHalf*Math.PI/180)),bare=2/(n+1),h=b*b/(b*b+len*len);
    return{full:Math.atan((a+b)/len)*180/Math.PI,half:Math.atan(b/len)*180/Math.PI,bare,hood:h,times:bare/h}},
  ambient(lx,share,k='typ'){return lx*share*this.sensor[k]*this.rNode/1000}, // 주변광이 만드는 전압(mV)
  flicker(mv,ripple,f=120){return 2*mv*ripple*Math.abs(Math.sin(Math.PI*f*this.chipUs*1e-6))}, // 반 비트 사이에 바뀌는 주변광(mV)

  // ── 잡음에서 비트 오류율까지 ──
  Q(z){ // 표준 정규 분포의 꼬리 확률
    if(z<0)return 1-this.Q(-z);const x=z/Math.SQRT2,t=1/(1+x/2);
    return .5*t*Math.exp(-x*x-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))))},
  get used(){return this.perChip-this.skip},
  settle(tau=this.tau){let s=0;for(let i=this.skip;i<this.perChip;i++)s+=Math.exp(-(i+.5)*this.chipUs/this.perChip/tau);return 1-2*s/this.used}, // 바로 앞이 반대 밝기일 때 남는 차이의 비율
  z(mv,noise,tau){return mv*this.settle(tau)/(noise*Math.sqrt(2/this.used))},
  ber(mv,noise,tau){return this.Q(this.z(mv,noise,tau))},
  syncOk(mv,noise,tau){const n=this.sync.length,on=this.sync.filter(v=>v).length,off=n-on,a=mv*this.settle(tau)*Math.sqrt(this.used)/2/noise,m=(1/on+1/off)/4;
    const q1=this.Q(a/Math.sqrt(1+m-1/on)),q0=this.Q(a/Math.sqrt(1+m-1/off)),none=(1-q1)**on*(1-q0)**off,one=none*(on*q1/(1-q1)+off*q0/(1-q0));
    return(none+one)*(1-this.Q((mv-this.minSwing*this.adcStep)/(noise*Math.sqrt((1/on+1/off)/this.used))))},

  // 조명이 깜박일 때의 프레임 성공률. 비트마다 더해지는 차이 fl·sin의 위상을 24가지로 바꿔 평균한다
  okFlicker(mv,noise,fl,n,tau=this.tau,f=120){const s=noise*Math.sqrt(2/this.used),A=mv*this.settle(tau),w=2*Math.PI*f*2*this.chipUs*1e-6,sync=this.sync,on=sync.filter(v=>v).length,off=sync.length-on;let sum=0;
    for(let q=0;q<24;q++){const p0=2*Math.PI*q/24,amp=fl/2/Math.abs(Math.sin(w/4)),r=k=>amp*Math.sin(p0+(k-sync.length)*w/2);let ok=1;
      for(let i=0;i<this.bits(n);i++){const d=r(sync.length+2*i+1)-r(sync.length+2*i);ok*=1-this.Q((A-Math.abs(d))/s)*.5-this.Q((A+Math.abs(d))/s)*.5}
      // 시작 표시의 13칸을 가운데 전압과 비교한다. 1칸까지 틀려도 된다
      const c=sync.map((b,k)=>(b?A:0)+r(k)),hi=c.reduce((a,v,k)=>a+(sync[k]?v:0),0)/on,lo=c.reduce((a,v,k)=>a+(sync[k]?0:v),0)/off,m=(hi+lo)/2;let none=1,one=0;c.forEach((v,k)=>{const e=this.Q((sync[k]?v-m:m-v)/(noise/Math.sqrt(this.used)));one=one*(1-e)+none*e;none*=1-e});
      sum+=ok*(none+one)*(1-this.Q((hi-lo-this.minSwing*this.adcStep)/(noise*Math.sqrt((1/on+1/off)/this.used))))}
    return sum/24},

  // ── 프레임과 재전송 ──
  crc8(b){let c=0;for(const v of b){c^=v;for(let i=0;i<8;i++)c=(c&128?c<<1^0x107:c<<1)&255}return c},
  frame(type,seq,data){const b=[type<<6|seq<<5|16|data.length,...data];return[...b,this.crc8(b)]},
  chips(bytes){return[...this.sync,...bytes.flatMap(b=>Array.from({length:8},(_,i)=>b>>7-i&1).flatMap(v=>[1-v,v]))]},
  bits:n=>8*(n+2),                                                         // 머리와 CRC를 더한 비트 수
  frameMs(n){return(this.sync.length+2*this.bits(n))*this.chipUs/1000},
  exchange(n){return this.frameMs(n)+this.turn+this.frameMs(0)},           // 한 번에 성공했을 때의 시간(ms)
  failed(n){return this.frameMs(n)+this.wait+(this.rest[0]+this.rest[1])/2},
  // 비트 오류율 p와 시작 표시를 찾을 확률 s에서 구한 성공률, 평균 시도 횟수, 실제 속도(bit/s)
  arq(p,n,s=1){const ok=s*(1-p)**this.bits(n),ack=s*(1-p)**this.bits(0),both=ok*ack,tries=1/both;return{ok,ack,both,tries,ms:this.exchange(n)+(tries-1)*this.failed(n),rate:8*n*1000/(this.exchange(n)+(tries-1)*this.failed(n)),lost:(1-both)**this.maxTries}},

  // ── 파형 모의실험 ── 프로그램과 같은 방법으로 측정하고 판정한다
  rng(seed){let s=seed>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
  gauss(r){return Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r())},
  // 받은 전압의 측정값(mV). cover(t)가 참인 동안 빛이 가려진다. t는 프레임이 시작된 뒤의 시간(ms)
  receive(bytes,{mv,noise,rnd,tau=this.tau,base=this.bias,ripple=0,cover}){const c=this.chips(bytes),dt=this.chipUs/this.perChip/1000,lead=8,ph=rnd()*dt,k=this.chipUs/1000,o=[];let v=0,last=0;const w=rnd()*6.283,decay=t=>Math.exp(-t*1000/tau);
    const N=lead+c.length*this.perChip+this.perChip+3;for(let i=0;i<N;i++){const t=(i-lead)*dt+ph; // 측정 사이에 바뀐 칸을 차례로 반영한다
      let a=Math.max(last,0);while(a<t){const j=Math.floor(a/k+1e-9),b=Math.min(t,(j+1)*k),g=c[j]&&!cover?.(a)?mv:0;v=g+(v-g)*decay(b-a);a=b}last=t;
      o.push(Math.max(0,Math.min(4095*this.adcStep,Math.round((base+v+ripple*Math.sin(w+2*Math.PI*.12*t)+noise*this.gauss(rnd))/this.adcStep)*this.adcStep)))}
    return{v:o,lead,dt,ph}},
  decode(v){const P=this.perChip,S=this.sync,n=S.length,sum=s=>{let a=0;for(let i=this.skip;i<P;i++)a+=v[s+i]??0;return a/this.used};
    const sync=e=>{const s=e-n*P;if(s<0||e>v.length)return 0;const c=S.map((_,k)=>sum(s+k*P));let hi=0,lo=0,on=0;S.forEach((b,k)=>{if(b){hi+=c[k];on++}else lo+=c[k]});hi/=on;lo/=n-on;const m=(hi+lo)/2;if(hi-lo<this.minSwing*this.adcStep)return 0;return S.reduce((w,b,k)=>w+((c[k]>m)!==(b===1)),0)>this.syncWrong?0:hi-lo};
    for(let e=n*P;e<=v.length;e++){let best=sync(e);if(!best)continue;let at=e;for(let i=1;i<P;i++){const s=sync(e+i);if(s>best){best=s;at=e+i}}
      let p=at,margin=1e9;const byte=()=>{let b=0;for(let i=0;i<8;i++){const d=sum(p+P)-sum(p);b=b<<1|(d>0?1:0);margin=Math.min(margin,Math.abs(d));p+=2*P}return b},h=byte(),len=h&15,bytes=[h];
      if(!(h&16)||len>this.maxData)return{state:'head',bytes,at,swing:best};
      for(let i=0;i<=len;i++)bytes.push(byte());return{state:this.crc8(bytes.slice(0,-1))===bytes.at(-1)?'ok':'crc',bytes,at,swing:best,margin}}
    return{state:'none',bytes:[]}},
};
if(typeof module!=='undefined')module.exports=LINK;
