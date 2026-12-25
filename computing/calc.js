// 컴퓨터 기초의 계산. 화면에 의존하지 않으므로 Node.js에서 그대로 검산할 수 있다. 그림은 computing.js에 있다
const CP={
  // ── 정보의 표현 ──
  // 코드 포인트 하나를 UTF-8 바이트로 바꾼다. 쪼개진 서로게이트처럼 문자가 아닌 값은 U+FFFD로 바꾼다
  utf8(c){if(c>=0xD800&&c<=0xDFFF)c=0xFFFD;return c<0x80?[c]:c<0x800?[0xC0|c>>6,0x80|c&63]:c<0x10000?[0xE0|c>>12,0x80|c>>6&63,0x80|c&63]:[0xF0|c>>18,0x80|c>>12&63,0x80|c>>6&63,0x80|c&63]},
  // UTF-8 바이트마다 앞에 붙는 고정 비트의 수
  utf8Head:n=>n===1?[1]:[n+1,...Array(n-1).fill(2)],
  bin:(v,n=8)=>(v>>>0).toString(2).padStart(n,'0'),
  hex:(v,n=2)=>(v>>>0).toString(16).toUpperCase().padStart(n,'0'),
  // 전체 bits비트 가운데 frac비트가 소수부인 2의 보수 고정소수점. 범위를 넘으면 한계값으로 제한한다
  fixed(x,frac,bits=16){const s=2**frac,lo=-(2**(bits-1)),hi=-lo-1,r=Math.round(x*s),n=Math.max(lo,Math.min(hi,r));return{n,v:n/s,clip:n!==r,step:1/s,min:lo/s,max:hi/s}},
  // 32비트 부동소수점의 부호, 지수, 가수
  f32(x){const d=new DataView(new ArrayBuffer(4));d.setFloat32(0,x);const u=d.getUint32(0),e=u>>>23&255,m=u&0x7FFFFF;return{u,s:u>>>31,e,m,v:d.getFloat32(0),kind:e===255?(m?'nan':'inf'):e===0?(m?'sub':'zero'):'num'}},
  // 그림 한 장의 바이트 수. 한 줄의 남는 비트도 바이트 단위로 채운다
  image:(w,h,bpp)=>Math.ceil(w*bpp/8)*h,

  // ── CPU: 8비트 자료, 16칸 메모리. 명령은 앞 4비트가 동작, 뒤 4비트가 주소나 숫자다 ──
  OPS:{0:'NOP',1:'LDA',2:'ADD',3:'SUB',4:'STA',5:'LDI',6:'JMP',7:'JC',8:'JZ',14:'OUT',15:'HLT'},
  BARE:['NOP','OUT','HLT'],                                    // 뒤 4비트를 쓰지 않는 명령
  code(op,n=0){const k=Object.keys(CP.OPS).find(k=>CP.OPS[k]===op);if(k===undefined)throw Error('unknown op '+op);return +k<<4|n&15},
  asm(list){const m=Array(16).fill(0);for(const[a,op,n]of list)m[a]=op==='DB'?n&255:CP.code(op,n);return m},
  dis(v){const o=CP.OPS[v>>4];return o?o+(CP.BARE.includes(o)?'':' '+(v&15)):null},
  boot:mem=>({mem:[...mem],pc:0,ir:0,a:0,z:0,c:0,out:null,halt:false,phase:0,n:0,clk:0,at:null}),
  // 한 단계: 0 인출, 1 해독, 2 실행. 상태를 고치고, at에 이번에 접근한 메모리 주소를 남긴다
  tick(s){if(s.halt)return s;s.at=null;s.w=false;s.clk++;
    if(s.phase===0){s.at=s.pc;s.ir=s.mem[s.pc];s.pc=s.pc+1&15;s.phase=1;return s}
    if(s.phase===1){s.phase=2;return s}
    const op=CP.OPS[s.ir>>4]||'NOP',n=s.ir&15,add=(b,cin)=>{const r=s.a+b+cin;s.a=r&255;s.c=r>>8;s.z=+(s.a===0)};
    s.jump=false;s.phase=0;s.n++;
    if(op==='LDA'){s.at=n;s.a=s.mem[n]}else if(op==='ADD'){s.at=n;add(s.mem[n],0)}else if(op==='SUB'){s.at=n;add(~s.mem[n]&255,1)}
    else if(op==='STA'){s.at=n;s.w=true;s.mem[n]=s.a}else if(op==='LDI')s.a=n;else if(op==='JMP'||(op==='JC'&&s.c)||(op==='JZ'&&s.z)){s.pc=n;s.jump=true}
    else if(op==='OUT')s.out=s.a;else if(op==='HLT')s.halt=true;
    return s},
  PROGS:{
    add:[[0,'LDA',14],[1,'ADD',15],[2,'OUT'],[3,'HLT'],[14,'DB',28],[15,'DB',14]],
    down:[[0,'LDI',5],[1,'OUT'],[2,'SUB',15],[3,'JZ',5],[4,'JMP',1],[5,'OUT'],[6,'HLT'],[15,'DB',1]],
    mul:[[0,'LDA',14],[1,'ADD',12],[2,'STA',14],[3,'LDA',13],[4,'SUB',15],[5,'STA',13],[6,'JZ',8],[7,'JMP',0],[8,'LDA',14],[9,'OUT'],[10,'HLT'],[12,'DB',7],[13,'DB',6],[14,'DB',0],[15,'DB',1]],
    carry:[[0,'LDA',14],[1,'ADD',15],[2,'JC',5],[3,'OUT'],[4,'HLT'],[5,'LDI',0],[6,'OUT'],[7,'HLT'],[14,'DB',200],[15,'DB',100]]},

  // ── 메모리 ──
  // 직접 사상 캐시. seq는 접근할 주소, 결과는 접근마다 적중(1)이나 실패(0)
  cache(seq,lines,size){const tag=Array(lines).fill(-1);return seq.map(a=>{const b=Math.floor(a/size),i=b%lines;if(tag[i]===b)return 1;tag[i]=b;return 0})},
  walk(kind,n=16){const o=[];if(kind==='rand'){const r=CP.rng(7);for(let i=0;i<n*n;i++)o.push(Math.floor(r()*n*n));return o}
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)o.push(kind==='row'?i*n+j:j*n+i);return o},
  amat:(hit,th,tm)=>th+(1-hit)*tm,

  // ── 알고리즘 ──
  linear(a,x){let c=0;for(let i=0;i<a.length;i++){c++;if(a[i]===x)return{at:i,c};}return{at:-1,c}},
  binary(a,x){let l=0,h=a.length-1,c=0;const st=[];while(l<=h){const m=l+h>>1;c++;st.push([l,h,m]);if(a[m]===x)return{at:m,c,st};if(a[m]<x)l=m+1;else h=m-1}return{at:-1,c,st}},
  // 정렬. 비교와 쓰기를 순서대로 기록한다: ['c',i,j], ['w',i,값]
  SORT:{
    sel(a,cmp,put){for(let i=0;i<a.length-1;i++){let m=i;for(let j=i+1;j<a.length;j++)if(cmp(a[j],a[m],j,m)<0)m=j;if(m!==i){const t=a[i];put(i,a[m]);put(m,t)}}},
    ins(a,cmp,put){for(let i=1;i<a.length;i++){const x=a[i];let j=i-1;while(j>=0&&cmp(x,a[j],i,j)<0){put(j+1,a[j]);j--}if(j+1!==i)put(j+1,x)}},
    mrg(a,cmp,put){const go=(l,h)=>{if(h-l<2)return;const m=l+h>>1;go(l,m);go(m,h);const L=a.slice(l,m),R=a.slice(m,h);let i=0,j=0,k=l;while(i<L.length&&j<R.length)put(k++,cmp(R[j],L[i],m+j,l+i)<0?R[j++]:L[i++]);while(i<L.length)put(k++,L[i++]);while(j<R.length)put(k++,R[j++])};go(0,a.length)},
    // 맨 오른쪽 값을 기준으로 나누는 퀵 정렬
    qck(a,cmp,put){const sw=(i,j)=>{if(i!==j){const t=a[i];put(i,a[j]);put(j,t)}},go=(l,h)=>{if(l>=h)return;let p=l;for(let i=l;i<h;i++)if(cmp(a[i],a[h],i,h)<0)sw(i,p++);sw(p,h);go(l,p-1);go(p+1,h)};go(0,a.length-1)}},
  sort(kind,list){const a=[...list],log=[];let c=0,w=0;CP.SORT[kind](a,(x,y,i,j)=>{c++;log.push(['c',i,j]);return x-y},(i,v)=>{w++;a[i]=v;log.push(['w',i,v])});return{a,c,w,log}},
  // 비교 횟수의 이론값 [최소, 평균, 최대]. 값이 모두 다른 자료를 기준으로 한다
  sortBound(kind,n){const q=n*(n-1)/2,k=Math.ceil(Math.log2(n));let H=0,I=0;for(let i=1;i<=n;i++)H+=1/i;for(let i=2;i<=n;i++)I+=(i-1)/2+1-1/i;
    const T=f=>{const t=[0,0];for(let i=2;i<=n;i++)t[i]=t[i>>1]+t[i-(i>>1)]+f(i>>1,i-(i>>1));return t[n]};
    const Q=[0,0];for(let i=2;i<=n;i++)Q[i]=i-1+Q[i-1>>1]+Q[i-1-(i-1>>1)];
    return kind==='sel'?[q,q,q]:kind==='ins'?[n-1,I,q]:kind==='mrg'?[T(Math.min),T((a,b)=>a+b-a/(b+1)-b/(a+1)),n*k-2**k+1]:[Q[n],2*(n+1)*H-4*n,q]},
  order(kind,n,seed=3){const a=Array.from({length:n},(_,i)=>i+1);if(kind==='rev')return a.reverse();if(kind==='rand'){const r=CP.rng(seed);for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}}
    if(kind==='near')for(let i=1;i+1<n;i+=4)[a[i],a[i+1]]=[a[i+1],a[i]];return a},

  // ── 통신 ──
  // CRC. 비트마다 한 칸 밀고, 밀려난 비트가 1이면 생성 다항식을 XOR한다
  CRCS:{'CRC-8/SMBUS':{w:8,poly:7,init:0,ref:false,xor:0,check:0xF4},'CRC-8/NRSC-5':{w:8,poly:0x31,init:0xFF,ref:false,xor:0,check:0xF7},'CRC-16/IBM-3740':{w:16,poly:0x1021,init:0xFFFF,ref:false,xor:0,check:0x29B1},
    'CRC-16/MODBUS':{w:16,poly:0x8005,init:0xFFFF,ref:true,xor:0,check:0x4B37},'CRC-32/ISO-HDLC':{w:32,poly:0x04C11DB7,init:0xFFFFFFFF,ref:true,xor:0xFFFFFFFF,check:0xCBF43926}},
  crc(bytes,{w,poly,init,ref,xor}){const flip=(v,n)=>{let r=0n;for(let i=0;i<n;i++)if(v>>BigInt(i)&1n)r|=1n<<BigInt(n-1-i);return r},W=BigInt(w),top=1n<<W-1n,mask=(1n<<W)-1n;let r=BigInt(init);
    for(const b of bytes){r^=(ref?flip(BigInt(b),8):BigInt(b))<<W-8n;for(let i=0;i<8;i++)r=(r&top?r<<1n^BigInt(poly):r<<1n)&mask}
    if(ref)r=flip(r,w);return Number(r^BigInt(xor))},
  crc8:bytes=>CP.crc(bytes,CP.CRCS['CRC-8/SMBUS']),
  // 한 바이트의 나눗셈 과정: [남은 비트, 뺄 자리(없으면 null)]
  divide(byte){let r=byte<<8;const o=[];for(let i=15;i>=8;i--)if(r>>i&1){o.push([r,i-8]);r^=0x107<<i-8}o.push([r,null]);return o},
  parity:bytes=>bytes.reduce((s,b)=>{for(let i=0;i<8;i++)s^=b>>i&1;return s},0),
  sum:bytes=>bytes.reduce((s,b)=>s+b&255,0),
  // UART 한 프레임의 비트: 시작 0, 자료 8비트(낮은 자리부터), 패리티, 정지 1. par: n 없음, e 짝수, o 홀수
  uart(byte,par){const b=[0];for(let i=0;i<8;i++)b.push(byte>>i&1);if(par!=='n')b.push(CP.parity([byte])^(par==='o'?1:0));b.push(1);return b},
  // 수신 클록이 err만큼 빠를 때 비트마다 판정하는 시각(비트 길이 단위)과 읽은 값. 프레임 뒤에는 다음 프레임의 시작 비트가 바로 온다
  receive(bits,err,par){const line=t=>t<0?1:t<bits.length?bits[Math.floor(t)]:0,at=bits.map((_,k)=>(k+.5)/(1+err)),got=at.map(line);let v=0;for(let i=0;i<8;i++)v|=got[1+i]<<i;
    return{at,got,byte:v,frame:got[got.length-1]===1,parity:par==='n'?null:(CP.parity([v])^(par==='o'?1:0))===got[9]}},
  // 정지-대기 재전송. 비트 오류율 p, 자료와 부가 정보(바이트), 속도(bit/s), 응답 대기(초)
  arq(p,data,over,rate,wait){const L=(data+over)*8,ok=(1-p)**L,t=L/rate+wait;return{L,ok,tries:1/ok,t,eff:data*8*ok/t}},
  best(p,over,rate,wait,max=1024){let b=[1,0];for(let d=1;d<=max;d++){const e=CP.arq(p,d,over,rate,wait).eff;if(e>b[1])b=[d,e]}return b},
  // 프레임 n개를 보낼 때 성공할 때까지 시도한 횟수(기하 분포)
  arqRun(p,L,n,rnd){const no=1-(1-p)**L;return Array.from({length:n},()=>no>0?Math.min(1e9,1+Math.floor(Math.log(1-rnd())/Math.log(no))):1)},

  // ── 신경망 ──
  sig:z=>1/(1+Math.exp(-z)),
  // 뉴런 하나의 손실(교차 엔트로피의 평균)과 기울기. data는 [x1, x2, 정답]
  neuron(w,data){const e=1e-12;let L=0,g=[0,0,0];for(const[x1,x2,y]of data){const p=CP.sig(w[0]*x1+w[1]*x2+w[2]);L-=y?Math.log(p+e):Math.log(1-p+e);const d=p-y;g[0]+=d*x1;g[1]+=d*x2;g[2]+=d}return{L:L/data.length,g:g.map(v=>v/data.length)}},
  // 입력 2, 은닉층 하나, 출력 1인 신경망. W는 은닉 뉴런마다 [w1, w2, b], V는 출력 뉴런의 가중치와 편향
  net(h,seed){const r=CP.rng(seed),u=s=>(r()*2-1)*s;return{W:Array.from({length:h},()=>[u(1.2),u(1.2),u(.8)]),V:[...Array.from({length:h},()=>u(1)),0]}},
  act:{tanh:[Math.tanh,a=>1-a*a],relu:[z=>Math.max(0,z),a=>a>0?1:0]},
  predict(n,x1,x2,act='tanh'){const f=CP.act[act][0];let z=n.V[n.V.length-1];for(let i=0;i<n.W.length;i++)z+=n.V[i]*f(n.W[i][0]*x1+n.W[i][1]*x2+n.W[i][2]);return CP.sig(z)},
  // 역전파로 모든 가중치의 기울기를 구한다
  grad(n,data,act='tanh'){const[f,df]=CP.act[act],H=n.W.length,gW=n.W.map(()=>[0,0,0]),gV=Array(H+1).fill(0),N=data.length;let L=0;
    for(const[x1,x2,y]of data){const a=n.W.map(w=>f(w[0]*x1+w[1]*x2+w[2]));let z=n.V[H];for(let i=0;i<H;i++)z+=n.V[i]*a[i];const p=CP.sig(z),d=(p-y)/N;L-=(y?Math.log(p+1e-12):Math.log(1-p+1e-12))/N;
      gV[H]+=d;for(let i=0;i<H;i++){gV[i]+=d*a[i];const q=d*n.V[i]*df(a[i]);gW[i][0]+=q*x1;gW[i][1]+=q*x2;gW[i][2]+=q}}
    return{L,gW,gV}},
  train(n,data,lr,act='tanh'){const{L,gW,gV}=CP.grad(n,data,act);n.W.forEach((w,i)=>w.forEach((_,k)=>w[k]-=lr*gW[i][k]));n.V.forEach((_,i)=>n.V[i]-=lr*gV[i]);return L},
  // 두 부류의 점. 학습용과 시험용을 씨앗만 바꿔 만든다
  points(kind,n,seed){const r=CP.rng(seed),g=()=>(r()+r()+r()+r()-2)*.62,o=[];for(let i=0;i<n;i++){const y=i%2;
      if(kind==='two')o.push([(y?.85:-.85)+g(),(y?.6:-.6)+g(),y]);
      else if(kind==='mix')o.push([(y?.45:-.45)+g()*1.5,(y?.35:-.35)+g()*1.5,y]);
      else if(kind==='xor'){const q=i>>1&1,s=q?1:-1;o.push([s*.95+g()*.7,(y?-s:s)*.95+g()*.7,y])}
      else{const t=r()*2*Math.PI,R=y?r()*.65:1.25+r()*.5;o.push([R*Math.cos(t),R*Math.sin(t),y])}}return o},
  params:sizes=>sizes.slice(1).reduce((s,n,i)=>s+n*(sizes[i]+1),0),
  macs:sizes=>sizes.slice(1).reduce((s,n,i)=>s+n*sizes[i],0),

  // 같은 씨앗이면 같은 순서가 나오는 난수(0 이상 1 미만)
  rng(seed){let s=seed>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
};
if(typeof module!=='undefined')module.exports=CP;
