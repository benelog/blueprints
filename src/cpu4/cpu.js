// 명령의 형식, 어셈블러, CPU의 동작 모형, 예제 프로그램, 전기 계산. 화면이 없어도 돌아가서 tools/logic-check.mjs가 같은 코드로 점검한다.
// 명령 8비트 = D7 D6 저장할 곳 | D5 D4 더할 값의 출처 | D3~D0 숫자. 모든 명령은 '저장할 곳 ← 출처 + 숫자'이다.
//   저장할 곳: 00 A, 01 B, 10 OUT, 11 PC(분기). 출처: 00 A, 01 B, 10 입력 스위치, 11 0
//   저장할 곳이 PC이면 출처는 항상 0이고, D4가 1이면 무조건, 0이면 C가 0일 때만 이동한다. D5는 쓰지 않는다
const REGS=['A','B','OUT','PC'],SRCS=['A','B','IN','0'];
const OPS=[['ADD A','A','A'],['MOV A,B','A','B'],['IN A','A','IN'],['LDI A','A','0'],['MOV B,A','B','A'],['ADD B','B','B'],['IN B','B','IN'],['LDI B','B','0'],['OUT A','OUT','A'],['OUT B','OUT','B'],['OUT IN','OUT','IN'],['OUT','OUT','0'],['JNC','PC','0'],['JMP','PC','0']];
const NEEDS=/^(ADD|LDI|JNC|JMP|OUT$)/; // 숫자를 꼭 써야 하는 명령
const bin=(v,n=4)=>v.toString(2).padStart(n,'0');
// 기계어 → 명령
const decode=v=>{const op=v>>4,im=v&15,j=op>>2===3,o=OPS[j?12+(op&1):op],name=o[0];
  return{op,im,name,dst:o[1],src:o[2],text:NEEDS.test(name)?name+(/ /.test(name)?','+im:' '+im):im?name+(/ /.test(name)?',':' ')+im:name}};
// 한 줄 → {v} 또는 {err}. err는 bad(모르는 명령), num(숫자 없음), range(0~15 밖). 숫자는 10진수, 0x 16진수, 0b 2진수
function assemble(line){
  const s=line.replace(/[;#].*$/,'').trim().toUpperCase().replace(/\s*,\s*/g,',').replace(/\s+/g,' ');if(!s)return null;
  const num=t=>/^(0X[0-9A-F]+|0B[01]+|\d+)$/.test(t)?Number(t.toLowerCase()):NaN,cand=OPS.map((o,i)=>[o[0],i]).sort((a,b)=>b[0].length-a[0].length);
  for(const[n,i]of cand){let rest;if(s===n)rest='';else if(s.startsWith(n+(/ /.test(n)?',':' ')))rest=s.slice(n.length+1);else continue;
    if(n==='OUT'&&/^(A|B|IN)(,|$)/.test(rest))continue;
    if(!rest){if(NEEDS.test(n))return{err:'num'};return{v:i<<4}}
    const k=num(rest);if(Number.isNaN(k))return{err:'num'};if(k>15)return{err:'range'};return{v:i<<4|k}}
  return{err:'bad'};
}
const OP=(t)=>{const r=assemble(t);if(!r||r.err!==undefined)throw Error(t);return r.v};
// 클록 한 번. s={a,b,out,pc,c}. 플래그 C는 명령마다 덧셈의 자리올림으로 바뀐다
function stepCpu(s,rom,input){
  const d=decode(rom[s.pc]&255),src=d.dst==='PC'?0:{A:s.a,B:s.b,IN:input,0:0}[d.src],sum=src+d.im,y=sum&15,n={...s,c:sum>>4,pc:s.pc+1&15};
  if(d.dst==='A')n.a=y;else if(d.dst==='B')n.b=y;else if(d.dst==='OUT')n.out=y;else if(d.op&1||!s.c)n.pc=y;
  return n;
}
const RESET={a:0,b:0,out:0,pc:0,c:0};
const pack=l=>Array.from({length:16},(_,i)=>l[i]===undefined?0:OP(l[i]));
// 예제 프로그램. input은 권하는 입력 스위치의 값
const PROGRAMS=[
  {id:'shift',name:'LED 이동',input:0,d:'켜진 LED가 왼쪽 끝까지 갔다가 돌아옵니다. 출력할 숫자를 순서대로 쓰고 JMP로 반복합니다.',src:['OUT 1','OUT 2','OUT 4','OUT 8','OUT 4','OUT 2','JMP 0']},
  {id:'timer',name:'타이머',input:12,d:'입력 스위치의 수 × 15클록을 셉니다. 1Hz에서 12를 입력하면 약 3분입니다. 남은 수를 표시하고, 끝나면 LED 네 개를 깜박입니다.',src:['IN A','OUT A','ADD A,15','JNC 8','LDI B,11','ADD B,1','JNC 5','JMP 1','OUT 15','OUT 0','JMP 8']},
  {id:'double',name:'두 배 곱셈',input:5,d:'입력한 수를 1씩 줄이면서 B에 2를 더합니다. 입력이 7 이하이면 두 배가 표시됩니다.',src:['LDI B,0','IN A','ADD A,15','JNC 6','ADD B,2','JMP 2','OUT B','JMP 7']},
  {id:'compare',name:'크기 비교',input:9,d:'입력이 9 이상이면 LED 네 개를 켜고, 작으면 1번 LED만 켭니다. 7을 더할 때의 자리올림으로 비교합니다.',src:['IN A,7','JNC 4','OUT 15','JMP 0','OUT 1','JMP 0']},
].map(p=>({...p,rom:pack(p.src)}));

// ── 전기 계산 ── 지연은 데이터시트의 전원 4.5V, 25°C, 부하 50pF의 최댓값(ns)
const DELAY={clkQ:41,addr:36,buf:20,dec:36,inv:25,strobe:19,sel:30,or:20,add:42,cout:39,suD:30,suLoad:27,suFF:20};
const VIH=3.15,VIL=1.35;
// 메모리의 데이터선이 풀업 저항으로 올라가는 시간(ns). R kΩ, C pF. 앞 명령에서 0.9V였다가 3.15V까지 오르는 시간
const riseTime=(R,C,V=4.5,V0=.9)=>R*C*Math.log((V-V0)/(V-VIH));
// 가장 긴 경로: PC → 주소 해독 → 데이터선 → 버퍼 → 명령 해독 → 인버터 → 선택기 → 덧셈기 → 레지스터의 준비 시간
function clockLimit(R=10,C=104){
  const D=DELAY,rise=riseTime(R,C),fetch=D.clkQ+D.addr+rise+D.buf,paths={calc:fetch+D.dec+D.inv+D.strobe+D.add+D.suD,select:fetch+D.sel+D.add+D.suD,flag:fetch+D.dec+D.inv+D.strobe+D.cout+D.suFF,jump:fetch+D.dec+D.or+D.suLoad},T=Math.max(...Object.values(paths));
  return{rise,fetch,paths,T,f:1e9/T};
}
// 슈미트 트리거 발진기의 주기(초). R kΩ, C µF. VT+와 VT−는 전원 4.5V의 값
const oscPeriod=(R,C,hi=2.5,lo=1.6,V=4.5)=>R*C*1e-3*(Math.log((V-lo)/(V-hi))+Math.log(hi/lo));
// 전원 전압과 전류. usb는 V, on은 켜진 LED의 수(전원 LED 포함), ones는 읽는 명령에서 1인 비트의 수
function supply(on=27,ones=8,usb=5){
  const Vd=.3,Rf=1.95,VF=1.9,Ro=50;let V=usb-Vd,I=0; // 1N5819의 전압(100mA에서 대표값으로 가정), 퓨즈의 최대 저항에 가까운 값, LED의 전압, 74HC 출력의 저항
  for(let k=0;k<20;k++){const led=(V-VF)/(1000+Ro)*1e3;I=on*led+ones*(V-.75)/10+3.5;V=usb-Vd-I*Rf/1e3}
  const led=(V-VF)/(1000+Ro)*1e3;return{V,I,led,word:ones*(V-.75)/10};
}
if(typeof module!=='undefined')module.exports={REGS,SRCS,OPS,bin,decode,assemble,stepCpu,RESET,PROGRAMS,DELAY,riseTime,clockLimit,oscPeriod,supply};
