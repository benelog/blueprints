// 논리 회로 제품을 점검한다. Node.js만 있으면 되고 몇 초 안에 끝난다. 실패가 있으면 종료 코드가 1이다.
//   node tools/logic-check.mjs               모든 제품과 전자 기초의 논리 실험
//   node tools/logic-check.mjs code-lock     이름을 준 폴더만
// 제품마다 회로도(그린 선의 좌표), 연결 정보(NETS), 배선도(구멍의 위치)를 서로 독립된 방법으로 읽어 대조하고,
// 배선도에서 뽑은 연결로 논리 시뮬레이션을 돌려 입력의 모든 조합과 순서를 기대값과 비교한다.
import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),want=process.argv.slice(2).map(a=>a.replace(/\/$/,'')),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const {GATE}=new Function('module',read('assets/logic.js')+';return{GATE}')(undefined);
let bad=0;const ok=(n,v,x='')=>{if(v)console.log('ok  ',n);else{bad++;console.log('FAIL',n,x)}};
const load=d=>new Function('document','module',['assets/diagram.js','assets/logic.js',d+'/parts.js',d+'/schematic.js'].map(read).join('\n')+';return{PARTS,NETS,LAYOUT,STEPS,CHIPS,GATE,logicSim,logicKit,readSchematic,drawSchematic,drawLogic,findItem,cols:boardCols(),CODE:typeof CODE==="undefined"?null:CODE}')({getElementById:()=>({})},undefined);

// ── 배선도에서 연결을 뽑는다 ──
const hole=h=>{const m=h.match(/^(T[+-]|B[+-]|[a-j])(\d+)$/);return m&&{r:m[1],c:+m[2]}},strip=h=>{const{r,c}=hole(h);return r.length>1?r:('abcde'.includes(r)?'위':'아래')+c};
function boardNets(M){
  const uf={},f=x=>uf[x]===undefined||uf[x]===x?x:uf[x]=f(uf[x]),u=(a,b)=>{uf[f(a)]=f(b)},used={},err=[],pins=[];
  const take=(h,who)=>{const p=hole(h);if(!p||p.c<1||p.c>M.cols)return err.push('없는 구멍 '+h);if(used[h])err.push(`구멍 하나에 둘 ${h}: ${used[h]}, ${who}`);used[h]=who};
  for(const c of M.LAYOUT){const e=Object.entries(c.p);for(const[k,h]of e){take(h,c.ref?c.ref+'.'+k:'점퍼선');if(c.ref)pins.push([c.ref+'.'+k,strip(h)])}
    if(c.k==='wire')u(strip(c.p[0]),strip(c.p[1]));
    // 택트 스위치는 홈을 걸친 두 다리가 안에서 이어져 있다. 대각선 두 개만 적혀 있으므로 나머지 두 구멍도 쓴 것으로 본다
    if(c.k==='tact'){const a=hole(c.p[1]),b=hole(c.p[2]);take(b.r+a.c,c.ref);take(a.r+b.c,c.ref);u('위'+a.c,'아래'+a.c);u('위'+b.c,'아래'+b.c);if(a.r!=='e'||b.r!=='f')err.push(c.ref+'이 홈을 걸치지 않음')}
    // IC는 홈을 걸치고 1번 핀이 왼쪽 아래다. 반대쪽 핀은 같은 열에 있다
    if(c.k==='dip'){const n=e.length;for(let i=1;i<=n/2;i++){const a=hole(c.p[i]),b=hole(c.p[n+1-i]);if(a.r!=='f'||b.r!=='e'||a.c!==b.c||a.c!==hole(c.p[1]).c+i-1)err.push(`${c.ref} 핀 위치 ${i}`)}
      const P=M.PARTS.find(p=>p.ref===c.ref);if(P.chip&&M.CHIPS[P.chip].n!==n)err.push(c.ref+' 핀 수')}}
  const g={};for(const[p,s]of pins)(g[f(s)]??=[]).push(p);
  return{groups:Object.values(g),err,strips:Object.fromEntries(pins)};
}
// 두 연결 정보의 차이. 핀 하나짜리 묶음은 연결이 없는 것이라 뺀다
const key=g=>[...new Set(g)].sort().join(' '),diff=(A,B)=>{const a=new Set(A.filter(g=>g.length>1).map(key)),b=new Set(B.filter(g=>g.length>1).map(key));return[...a].filter(x=>!b.has(x)).map(x=>'− '+x).concat([...b].filter(x=>!a.has(x)).map(x=>'+ '+x))};

function wiring(d,M,slow){
  const nets=Object.values(M.NETS),all=nets.flat(),B=boardNets(M);
  ok(`${d} 연결 정보에 같은 핀이 두 번 나오지 않음 (핀 ${all.length}개)`,new Set(all).size===all.length);
  ok(`${d} 배선도의 구멍과 IC 핀 위치 (점퍼선 ${M.LAYOUT.filter(c=>c.k==='wire').length}개, ${M.cols}열)`,!B.err.length,B.err.join('\n'));
  const x=diff(nets,B.groups);ok(`${d} 배선도 = 연결 정보`,!x.length,'\n'+x.join('\n'));
  const K=M.logicKit(M.PARTS);M.drawSchematic(K);const S=M.readSchematic(K.rec),y=diff(nets,S.groups.map(g=>g.pins));
  ok(`${d} 회로도 = 연결 정보 (선 ${K.rec.segs.length}개)`,!y.length&&!S.warn.length,'\n'+[...y,...S.warn].join('\n'));
  const nameOf=p=>Object.keys(M.NETS).find(n=>M.NETS[n].includes(p)),wrong=S.groups.flatMap(g=>[...g.tags].filter(t=>g.pins.some(p=>nameOf(p)!==t)));ok(`${d} 회로도의 이름표`,!wrong.length,wrong.join());
  const have=new Set(all.map(p=>p.split('.')[0])),miss=M.PARTS.filter(p=>p.ref!=='공통'&&!have.has(p.ref)).map(p=>p.ref);ok(`${d} 부품 목록의 모든 부품이 회로에 있음`,!miss.length,miss.join());
  // 조립 순서가 배치를 한 번씩 모두 쓰는지
  const items=M.STEPS.flatMap(s=>s.add).map(i=>M.findItem(M.LAYOUT,i).c);ok(`${d} 조립 순서가 모든 배치를 한 번씩 씀 (${items.length}개)`,new Set(items).size===items.length&&items.length===M.LAYOUT.length,M.LAYOUT.length+'');
  // 전원 핀 옆의 100nF
  const col=s=>+s.match(/\d+/)?.[0],far=M.PARTS.filter(p=>p.chip).filter(p=>{const v=M.LAYOUT.find(c=>c.ref===p.ref).p[M.CHIPS[p.chip].vcc];return!M.LAYOUT.some(c=>c.k==='cap'&&M.PARTS.find(q=>q.ref===c.ref).s==='100nF'&&Object.keys(c.p).every(k=>['V5','GND'].includes(nameOf(c.ref+'.'+k)))&&Math.abs(col(c.p[1])-col(v))<=2)});
  ok(`${d} IC마다 전원 핀에서 두 열(5mm) 안에 100nF`,!far.length,far.map(p=>p.ref).join());
  // 시뮬레이션은 배선도에서 뽑은 연결로 돌린다
  const N={};for(const g of B.groups){const n=nameOf(g[0])||'_'+g[0];N[n]=(N[n]||[]).concat(g)}
  const mk=()=>M.logicSim(M.PARTS,N,{slow});return{sim:mk(),mk,N};
}
// 상태 하나를 확인한다: 떠 있는 입력, 출력끼리의 충돌, 발진
const sane=(s,o)=>{const f=s.floating();if(f.length)o.add('떠 있는 입력 '+f);if(s.clash.length)o.add('출력 충돌 '+s.clash)};

// ── 전류 ──
// 게이트 출력에서 LED와 트랜지스터로 나가는 전류. 74HC의 HIGH는 4mA에서 4.3V(대표값, 4.5V 전원), CD4017은 5V에서 0.51mA까지 보장한다
const VOH=4.8,led=(R,Vf=1.9,V=VOH)=>(V-Vf)/R*1e3,base=(R,diode,V=VOH)=>(V-.7-(diode?.6:0))/R*1e3;

const TEST={
  'quiz-buzzer'(M){const d='quiz-buzzer',{sim:s,mk}=wiring(d,M,[]),e=new Set;
    // 버튼 세 개를 누르고 떼는 모든 순서를 상태 공간 탐색으로 확인한다. 기대값: 초기화 뒤 먼저 누른 사람만 켜지고, 초기화할 때까지 유지
    const snap=x=>[x.on('SW1'),x.on('SW2'),x.on('SW3'),x.net('QA'),x.net('QB')].map(Number).join('');
    const seen=new Set,todo=[[]];let n=0;while(todo.length){const h=todo.pop(),x=mk();x.sw('SW3',1);x.settle();x.sw('SW3',0);x.settle();for(const b of h){x.sw(b,!x.on(b));if(x.settle()===Infinity)e.add('발진 '+h)}
      sane(x,e);const k=snap(x);if(seen.has(k))continue;seen.add(k);n++;
      const L=x.lit(),qa=x.net('QA'),qb=x.net('QB');if(L.LED1!==(qa===1)||L.LED2!==(qb===1)||L.BZ1!==(qa===1||qb===1))e.add('표시 '+h);if(!x.on('SW3')&&qa&&qb)e.add('둘 다 켜짐 '+h);
      for(const b of['SW1','SW2','SW3']){const y=mk();y.sw('SW3',1);y.settle();y.sw('SW3',0);y.settle();for(const c of h){y.sw(c,!y.on(c));y.settle()}const a=[y.net('QA'),y.net('QB')],R=y.on('SW3');y.sw(b,!y.on(b));y.settle();const c=[y.net('QA'),y.net('QB')],now=y.on('SW3');
        if(!now&&!R){ // 초기화하지 않는 동안
          if(a[0]||a[1]){if(c+''!==a+'')e.add('유지 실패 '+[...h,b])}else if(b==='SW1'&&y.on('SW1')){if(c+''!=='1,0')e.add('A '+[...h,b])}else if(b==='SW2'&&y.on('SW2')){if(c+''!=='0,1')e.add('B '+[...h,b])}else if(c[0]||c[1])e.add('저절로 켜짐 '+[...h,b])}
        if(now&&!y.on('SW1')&&!y.on('SW2')&&(c[0]||c[1]))e.add('초기화 실패 '+[...h,b]);
        if(h.length<8)todo.push([...h,b])}}
    ok(`${d} 버튼을 누르고 떼는 모든 순서 (서로 다른 상태 ${n}개)`,!e.size,[...e].slice(0,5).join('\n'));
    // 게이트 한 단(약 9ns)보다 늦게 누르면 진다
    const race=lag=>{const x=mk();x.sw('SW3',1);x.settle();x.sw('SW3',0);x.settle();x.sw('SW1',1);for(let i=0;i<lag;i++)x.tick();x.sw('SW2',1);x.settle();return x.net('QA')+''+x.net('QB')};
    ok(`${d} 동시에 누르면 둘 다 켜지고, 게이트 한 단만 늦어도 먼저 누른 쪽만 켜짐`,race(0)==='11'&&race(1)==='10'&&race(5)==='10',[0,1,2,5].map(race).join());
    const I=led(1000)+base(4700,1);ok(`${d} 74HC00 출력 전류 ${I.toFixed(2)}mA ≤ 4mA`,I<=4);
    // 참가자를 늘린 회로: 래치 n개와, 모든 Q를 OR한 잠금선. 게이트 한 단씩 지연시켜 누르는 순서를 모두 확인한다
    for(const n of[3,4]){const er=[];const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
      for(const p of perm([...Array(n).keys()])){let Q=Array(n).fill(0),N=Array(n).fill(1),o1=[0,0],lock=0;const on=Array(n).fill(false),step=()=>{const S=on.map(b=>b?lock:1),q=Q.map((_,i)=>GATE.nand([S[i],N[i]])),m=Q.map(x=>GATE.nand([x,1])),a=[Q[0]|Q[1],(Q[2]||0)|(Q[3]||0)],l=o1[0]|o1[1];Q=q;N=m;o1=a;lock=l};
        for(const i of p){on[i]=true;for(let k=0;k<20;k++)step()}if(Q.join('')!==Array.from({length:n},(_,i)=>+(i===p[0])).join(''))er.push(p.join())}
      ok(`${d} ${n}명으로 늘린 회로에서 누르는 순서 전부`,!er.length,er.join(' '))}
  },
  'binary-adder'(M){const d='binary-adder',{sim:s,mk,N}=wiring(d,M,[]),e=new Set;
    const ch={A:[4,3,2,1],B:[8,7,6,5]},set=(x,k,v)=>ch[k].forEach((c,i)=>x.sw('DSW1:'+c,v>>i&1)),sum=x=>['S0','S1','S2','S3','CY4'].reduce((a,n,i)=>a+x.net(n)*2**i,0);
    for(let a=0;a<16;a++)for(let b=0;b<16;b++){set(s,'A',a);set(s,'B',b);if(s.settle()===Infinity)e.add('발진');sane(s,e);if(sum(s)!==a+b)e.add(`${a}+${b}=${sum(s)}`);const L=s.lit(),v=[1,2,3,4,5].reduce((t,i)=>t+(L['LED'+i]?2**(i-1):0),0);if(v!==a+b)e.add(`LED ${a}+${b}=${v}`)
      for(let i=0;i<4;i++){const A=a>>i&1,B=b>>i&1,C=(a%2**i+b%2**i)>>i&1;for(const[n,w]of[['P'+i,A^B],['G'+i,A&B],['T'+i,(A^B)&C],['S'+i,A^B^C],['CY'+(i+1),A+B+C>1?1:0]])if(s.net(n)!==w)e.add(n+' '+a+'+'+b)}}
    ok(`${d} 두 수의 조합 256개: 합, 게이트 20개의 출력, LED`,!e.size,[...e].slice(0,5).join('\n'));
    // 조립 2단계의 시험: 자리올림 입력을 GND에서 떼어 0과 1을 준다
    const N2=JSON.parse(JSON.stringify(N)),P=['U3.2','U4.2'];N2.GND=N2.GND.filter(p=>!P.includes(p));N2.CY0=P;const x=M.logicSim(M.PARTS,N2),t=[];
    for(let k=0;k<8;k++){const[a,b,c]=[k>>2&1,k>>1&1,k&1];set(x,'A',a);set(x,'B',b);x.force('CY0',c);x.settle();if(x.net('S0')!==(a^b^c)||x.net('CY1')!==(a&b|c&(a^b)))t.push([a,b,c].join(''))}
    ok(`${d} 전가산기 진리표 8줄`,!t.length,t.join());
    // 지연: 입력이 바뀌는 65,536가지 경우 모두. 빠른 정수 배열로 옮겨 돌린다
    const id={},of=p=>{const n=Object.keys(N).find(n=>N[n].includes(p));return id[n]??=Object.keys(id).length},G=[];for(const p of M.PARTS)if(p.chip)M.CHIPS[p.chip].gates.forEach(([t,a,y])=>{G.push([t,of(p.ref+'.'+a[0]),of(p.ref+'.'+a[1]),of(p.ref+'.'+y)])});
    const n=Object.keys(id).length,F=G.map(g=>g[0]==='and'?0:g[0]==='or'?1:2),X=G.map(g=>g[1]),Y=G.map(g=>g[2]),Z=G.map(g=>g[3]),gnd=id.GND,inp=['A','B'].flatMap(k=>[0,1,2,3].map(i=>id[k+i])),O=['S0','S1','S2','S3','CY4'].map(k=>id[k]);
    let max=0,arg='',wrong=0,v=new Uint8Array(n),w=new Uint8Array(n);const st=[];
    const run=(v0,ab)=>{v=v0.slice();for(let i=0;i<8;i++)v[inp[i]]=ab>>i&1;v[gnd]=0;let k=0,last=0;for(;k<30;k++){w.set(v);let c=0;for(let i=0;i<G.length;i++){const a=v[X[i]],b=v[Y[i]],r=F[i]===0?a&b:F[i]===1?a|b:a^b;if(r!==v[Z[i]]){c=1;w[Z[i]]=r}}if(!c)break;last=k+1;const q=v;v=w;w=q}return last};
    for(let ab=0;ab<256;ab++){run(new Uint8Array(n),ab);st.push(v.slice())}
    for(let p=0;p<256;p++)for(let q=0;q<256;q++){const k=run(st[p],q);if(O.reduce((t,o,i)=>t+v[o]*2**i,0)!==(q&15)+(q>>4))wrong++;if(k>max){max=k;arg=`${p&15}+${p>>4} → ${q&15}+${q>>4}`}}
    ok(`${d} 입력이 바뀌는 65,536가지에서 결과가 맞고 가장 긴 경로는 게이트 ${max}단 (예: ${arg})`,!wrong&&max===8,wrong+' '+max);
    const I=led(1000);ok(`${d} 74HC 출력 전류 ${I.toFixed(2)}mA ≤ 4mA`,I<=4);
  },
  'electronic-dice'(M){const d='electronic-dice',{sim:s,mk}=wiring(d,M,[]),e=new Set;
    const FACE=[['LED7'],['LED1','LED2'],['LED1','LED2','LED7'],['LED1','LED2','LED3','LED4'],['LED1','LED2','LED3','LED4','LED7'],['LED1','LED2','LED3','LED4','LED5','LED6']],lit=x=>Object.entries(x.lit()).filter(a=>a[1]).map(a=>a[0]).sort().join();
    const pulse=x=>{x.force('CLK',1);const k=x.settle();x.force('CLK',0);x.settle();return k};
    s.force('CLK',0);s.settle();s.sw('SW1',1);s.settle();
    // 0~9의 어떤 상태에서 켜져도 여섯 상태로 들어가는지, 그 뒤 1~6이 반복되는지
    for(let k=0;k<10;k++){s.setState([k]);s.settle();let c=s.state()[0];if(k===6&&c!==0)e.add('6에서 초기화되지 않음');for(let i=0;i<20;i++){sane(s,e);if(c<6&&lit(s)!==FACE[c].slice().sort().join())e.add(`눈 ${c+1}: ${lit(s)}`);const q=c<6?(c+1)%6:c+1>9||c+1===6?0:c+1;if(pulse(s)===Infinity)e.add('발진');c=s.state()[0];if(c!==q)e.add(`${k}에서 시작, ${i}번째: ${c} != ${q}`)}if(c>5)e.add('여섯 상태로 들어가지 못함 '+k)}
    ok(`${d} 카운터의 상태 10개에서 시작해 클록 20번씩, LED 7개의 진리표`,!e.size,[...e].slice(0,5).join('\n'));
    // 버튼을 떼면 멈추고, 클록이 HIGH일 때 눌러도 한 칸만 움직인다
    const h=[];for(let c=0;c<6;c++){s.sw('SW1',0);s.settle();s.setState([c]);s.settle();for(let i=0;i<7;i++)pulse(s);if(s.state()[0]!==c)h.push('멈추지 않음 '+c);s.force('CLK',1);s.settle();s.sw('SW1',1);s.settle();const m=s.state()[0];if(m!==(c+1)%6)h.push('CLK HIGH에서 누름 '+c+m);s.force('CLK',0);s.settle();s.sw('SW1',0)}
    ok(`${d} 버튼을 떼면 멈춤`,!h.length,h.join());
    // 확률: 한 번에 클록이 몇 번 들어가는지는 누른 시간이 정한다. 손의 시간 오차를 정규분포로 놓고 눈마다의 확률을 두 방법으로 구한다
    const f=1.44/((1e3+2e4)*47e-9),T=6/f,erf=x=>{const t=1/(1+.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x<0?-y:y},cdf=(x,m,q)=>.5*(1+erf((x-m)/q/Math.SQRT2));
    const prob=(q,m)=>{const p=Array(6).fill(0),t=T/6;for(let i=0;i*t<m+9*q;i++)p[i%6]+=cdf((i+1)*t,m,q)-cdf(i*t,m,q);return p},dev=q=>{let w=0;for(let k=0;k<60;k++)w=Math.max(w,...prob(q,.5+k*T/60).map(p=>Math.abs(p*6-1)));return w};
    const w10=dev(.01),w1=dev(.001),th=q=>{const x=Math.PI/6;return 2*Math.exp(-2*Math.PI**2*(q/T)**2)*Math.sin(x)/x};
    ok(`${d} 클록 ${Math.round(f)}Hz: 시간 오차 10ms면 눈마다 확률의 치우침 ${(w10*100).toExponential(1)}%, 1ms면 ${(w1*100).toFixed(0)}% (푸리에 계산 ${(th(.001)*100).toFixed(0)}%)`,w10<1e-3&&Math.abs(w1-th(.001))<.03,w10+' '+w1+' '+th(.001));
    // 초기화에 걸리는 시간만큼 눈 1이 짧다
    ok(`${d} 초기화 지연(최대 650+530ns)에 따른 눈 1의 손실 ${(1.18e-6*f*100).toFixed(2)}%`,1.18e-6*f<.01);
    const I5=base(22000,1,5)+base(22000,0,5);ok(`${d} CD4017 출력 전류의 최댓값(눈 6) ${I5.toFixed(2)}mA ≤ 0.51mA`,I5<=.51);
    const pair=(5-3.8-.1)/180*1e3,one=(5-1.9-.1)/470*1e3;ok(`${d} LED 전류: 두 개 직렬 ${pair.toFixed(1)}mA, 하나 ${one.toFixed(1)}mA, 트랜지스터의 필요 증폭도 ${(pair/base(22000,1,5)).toFixed(0)} < 110`,Math.abs(pair-one)<1&&pair/base(22000,1,5)<110);
  },
  'code-lock'(M){const d='code-lock',{sim:s,mk}=wiring(d,M,['KC','WC']),e=new Set,C=M.CODE,press=(x,k)=>{const a=[].concat(k);a.forEach(i=>x.sw('SW'+i,1));if(x.settle()===Infinity)e.add('발진');sane(x,e);a.forEach(i=>x.sw('SW'+i,0));x.settle();sane(x,e)};
    const now=x=>['ST1','ST2','ST3','ST4'].map(n=>x.net(n)).join('');
    // 기대하는 동작: 맞으면 한 단계 진행, 틀리면 처음으로. 첫 숫자는 어느 상태에서 눌러도 1단계다
    const next=(q,k)=>{const o=[0,0,0,0];C.forEach((c,i)=>{if(c===k&&(i===0||q[i-1]==='1'))o[i]=1});return o.join('')};
    for(let q=0;q<16;q++)for(let k=1;k<=6;k++){const a=[q>>3&1,q>>2&1,q>>1&1,q&1];s.setState(a);s.settle();const b=now(s);press(s,k);if(now(s)!==next(b,k))e.add(`${b} + ${k}번 → ${now(s)}, 기대 ${next(b,k)}`)}
    ok(`${d} 플립플롭의 상태 16개 × 버튼 6개`,!e.size,[...e].slice(0,5).join('\n'));
    // 네 번 누르는 1,296가지와 여섯 번 누르는 46,656가지. 전이표는 위에서 실제 회로로 얻은 것을 쓴다
    const tab={};const go=(q,k)=>tab[q+k]??=(s.setState(q.split('').map(Number)),s.settle(),press(s,k),now(s));
    for(const len of[4,6]){let n=0,err=0;for(let i=0;i<6**len;i++){let q='0000',h=[],v=i;for(let j=0;j<len;j++){const k=v%6+1;v=v/6|0;h.push(k);q=go(q,k)}const open=q[3]==='1';n+=open;if(open!==(h.slice(-4).join()===C.join()))err++}ok(`${d} ${len}번 누르는 ${(6**len).toLocaleString()}가지 가운데 마지막 넷이 ${C.join('-')}인 ${n}가지에서만 열림`,!err&&n===6**(len-4),err+' '+n)}
    const L=[];s.setState([0,0,0,0]);s.settle();L.push(s.lit());for(const k of C)press(s,k);L.push(s.lit());ok(`${d} 잠김과 열림의 LED, 구동 신호`,L[0].LED2&&!L[0].LED1&&L[1].LED1&&!L[1].LED2&&s.net('OUT')===1,JSON.stringify(L));
    // 여러 버튼을 함께 누르는 경우: 틀린 버튼이 섞이면 언제나 처음으로
    const b=[];for(let q=0;q<16;q++)for(let m=1;m<64;m++){const ks=[1,2,3,4,5,6].filter(k=>m>>(k-1)&1);if(ks.length<2)continue;s.setState([q>>3&1,q>>2&1,q>>1&1,q&1]);s.settle();press(s,ks);if(ks.some(k=>!C.includes(k))&&now(s)!=='0000')b.push(q+':'+ks)}ok(`${d} 틀린 버튼이 섞인 동시 누름은 모두 초기화`,!b.length,b.slice(0,5).join(' '));
    s.setState([0,0,0,0]);s.settle();let k=0;while(now(s)[3]!=='1'&&k<9){press(s,C);k++}ok(`${d} 알려진 한계: 비밀번호 버튼 네 개를 한꺼번에 네 번 누르면 열림 (실측 ${k}번)`,k===4,k);
    // 채터링: 접점이 튀는 시간을 바꿔 가며 RC 회로를 0.02ms 간격으로 계산한다
    const VT=[[1.55,.9],[2.5,1.6],[3.13,2.45]].map(v=>v.map(x=>x/4.5*5));let seed=1;const rnd=()=>(seed=seed*48271%2147483647)/2147483647;
    const rc=(vt,bounce,hold)=>{let v=0,out=0,edges=0,first=0,rel=0,on=false;const dt=2e-5,end=hold+.12;for(let t=0;t<end;t+=dt){const inB=t<bounce||(t>=hold&&t<hold+bounce);if(inB){if(rnd()<.06)on=!on}else on=t<hold;const K=on?4.4:0,tau=on?1e-2:2e-2;v+=(K-v)*dt/tau;if(!out&&v>vt[0]){out=1;edges++;first||=t}if(out&&v<vt[1]){out=0;rel=t-hold}}return[edges,first,rel]};
    const r=[];let dmin=9,dmax=0,rmax=0,runs=0;for(const vt of VT)for(const bn of[0,1e-3,3e-3,5e-3])for(let i=0;i<60;i++){runs++;const[n,f,q]=rc(vt,bn,.08);if(n!==1||f<bn)r.push(`${n}회 ${(f*1e3).toFixed(1)}ms 튐 ${bn*1e3}ms`);dmin=Math.min(dmin,f);dmax=Math.max(dmax,f);rmax=Math.max(rmax,q)}
    ok(`${d} 접점이 5ms까지 튀어도 한 번 누를 때 클록 한 번, 튐이 끝난 뒤에 나감 (${runs}회, 지연 ${(dmin*1e3).toFixed(1)}~${(dmax*1e3).toFixed(1)}ms, 뗀 뒤 최대 ${(rmax*1e3).toFixed(0)}ms)`,!r.length,r.slice(0,5).join('\n'));
    const I=led(1000)+0;ok(`${d} 74HC 출력 전류 ${I.toFixed(2)}mA ≤ 4mA`,I<=4);
  },
  basics(){const f='basics/logic-lab.js';if(!fs.existsSync(path.join(root,f)))return;
    const M=new Function('document','module',read('assets/logic.js')+'\n'+read(f)+';return LOGIC')(null,undefined);
    // 카르노 맵: 입력 네 개로 만들 수 있는 함수 65,536개를 모두 간소화해 원래 진리표와 비교한다
    let e=0,big=0;for(let t=0;t<65536;t++){const g=M.simplify(t,4);let v=0;for(let i=0;i<16;i++)if(g.some(([m,x])=>(i&m)===x))v|=1<<i;if(v!==t)e++;
      // 묶음마다 더 넓힐 수 없고, 하나라도 빼면 모자란다
      for(const[m,x]of g){for(let b=1;b<16;b<<=1)if(m&b){let all=true;for(let i=0;i<16;i++)if((i&(m&~b))===(x&~b)&&!(t>>i&1))all=false;if(all)big++}
        let need=false;for(let i=0;i<16;i++)if((i&m)===x&&!g.some(([n,y])=>(n!==m||y!==x)&&(i&n)===y))need=true;if(!need)big++}}
    ok('basics 카르노 맵 간소화: 4변수 함수 65,536개가 원래 진리표와 같고 줄일 묶음이 없음',!e&&!big,e+' '+big);
    let q=[];for(let k=0;k<8;k++){const a=k>>2&1,b=k>>1&1,c=k&1;if(M.demorgan(a,b)[0]!==M.demorgan(a,b)[1])q.push('드모르간');if(M.cmosNand(a,b)!==(a&b?0:1))q.push('트랜지스터 NAND');const x=M.nandXor(a,b);if(x.y!==(a^b))q.push('NAND XOR');const n=M.fullAdder(a,b,c);if(n.s+2*n.co!==a+b+c)q.push('전가산기')}ok('basics 드모르간, 트랜지스터 NAND, NAND로 만든 XOR, 전가산기의 진리표',!q.length,q.join());
    let z=0;for(let i=0;i<256;i++){const s=i>127?i-256:i;if(M.signed(i,8)!==s||M.signed(M.negate(i,8),8)!==(i===128?-128:-s))z++}ok('basics 8비트 2의 보수 256개',!z,z);
  },
};
const {BLUEPRINTS}=new Function(read('assets/blueprints.js')+';return{BLUEPRINTS}')(),logic=BLUEPRINTS.filter(b=>b.category==='논리').map(b=>b.path.split('/')[0]);
for(const d of logic)if(!TEST[d])ok(d+' 점검 항목이 있음',false);
for(const d of want.length?want:Object.keys(TEST)){if(!TEST[d]){ok(d+' 점검 항목이 있음',false);continue}TEST[d](d==='basics'?null:load(d))}
console.log(bad?`실패 ${bad}건`:'모두 통과');process.exit(bad?1:0);
