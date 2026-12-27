// 4비트 CPU의 연결 정보. 회로도, 기판, 시뮬레이션, 점검이 모두 이 데이터를 쓴다. 핀 번호는 데이터시트의 번호다.
//   부품 기호: U IC, M0~M15 프로그램 스위치(번호가 주소), D1~D128 메모리 다이오드(주소×8+비트+1), D129 전원 다이오드,
//              RN 어레이 저항, LED, SW1 한 단계, SW2 리셋, SW3 자동/수동, SW4 입력
//   신호: A B O PC 레지스터의 출력, D0~D7 명령(1이 켜짐), N0~N7 메모리의 데이터선(뒤집힌 값), W0~W15 주소 선택(0이 선택),
//         Y 선택기의 출력, S 덧셈기의 합, CO 자리올림, C CN 플래그와 그 반대, LDA LDB LDO LDPC 저장 신호(0이면 저장),
//         JP 분기 명령(0이면 분기), MOFF 선택기 끄기, JA 이동 조건, NJA 그 반대, IN 입력 스위치
const NETS=(()=>{
  const N={},on=(n,...p)=>{(N[n]??=[]).push(...p)},r=n=>[...Array(n).keys()];
  // 전원. 입력 → 퓨즈 → 다이오드 → V5
  on('VIN','J1.+','F1.1');on('VF','F1.2','D129.A');on('V5','D129.K','C18.+','R3.1');on('GND','J1.-','C18.-');on('PLED','R3.2','LED19.A');on('GND','LED19.K');
  const pow={14:[14,7],16:[16,8],20:[20,10]},size={U8:14,U13:14,U14:14,U12:20};
  for(const i of r(14)){const u='U'+(i+1),[v,g]=pow[size[u]||16];on('V5',u+'.'+v,`C${i+1}.1`);on('GND',u+'.'+g,`C${i+1}.2`)}
  // 레지스터 A(U1), B(U2), OUT(U3), PC(U4): 74HC161
  [['U1','A','LDA',0],['U2','B','LDB',0],['U3','O','LDO',0],['U4','PC','LDPC',1]].forEach(([u,q,ld,count],k)=>{
    on('RST',u+'.1');on('CLK',u+'.2');on(ld,u+'.9');on(count?'V5':'GND',u+'.7',u+'.10');
    for(const b of r(4)){on('S'+b,`${u}.${3+b}`);on(q+b,`${u}.${14-b}`,`LED${k*4+b+1}.A`);on(`L${k*4+b+1}`,`LED${k*4+b+1}.K`,`RN${k<2?1:2}.${(k%2)*4+b+2}`)}});
  on('GND','RN1.1','RN2.1','RN3.1','RN5.1');
  // 선택기: 비트마다 A, B, IN, 0 가운데 하나
  for(const b of r(4)){const u=b<2?'U5':'U6',h=b%2;[['A'+b,h?10:6],['B'+b,h?11:5],['IN'+b,h?12:4],['GND',h?13:3]].forEach(([n,p])=>on(n,u+'.'+p));on('Y'+b,u+'.'+(h?9:7))}
  for(const u of['U5','U6']){on('D4',u+'.14');on('D5',u+'.2');on('MOFF',u+'.1',u+'.15')}
  // 덧셈기
  [[5,6,4],[3,2,1],[14,15,13],[12,11,10]].forEach(([a,b,s],i)=>{on('Y'+i,'U7.'+a);on('D'+i,'U7.'+b);on('S'+i,'U7.'+s)});on('GND','U7.7');on('CO','U7.9');
  // 자리올림 플래그. 쓰지 않는 둘째 플립플롭의 입력은 고정한다
  on('CO','U8.2');on('CLK','U8.3');on('RST','U8.1');on('V5','U8.4','U8.10','U8.13');on('GND','U8.11','U8.12');on('C','U8.5','LED17.A');on('CN','U8.6');on('L17','LED17.K','R1.1');on('GND','R1.2');
  // 명령 해독: D7 D6이 저장할 곳을 고른다
  on('D6','U9.1');on('D7','U9.2');on('GND','U9.3','U9.4','U9.5');on('V5','U9.6');on('LDA','U9.15');on('LDB','U9.14');on('LDO','U9.13');on('JP','U9.12');
  on('D4','U13.1');on('CN','U13.2');on('JA','U13.3','U14.13');on('NJA','U14.12','U13.5');on('JP','U13.4','U14.11');on('MOFF','U14.10');on('LDPC','U13.6');on('GND','U13.9','U13.10','U13.12','U13.13');
  // 프로그램 메모리
  for(const u of['U10','U11'])for(const b of r(3))on('PC'+b,`${u}.${b+1}`);
  on('PC3','U10.4','U11.6');on('V5','U10.6');on('GND','U10.5','U11.4','U11.5');
  for(const a of r(16)){on('W'+a,`${a<8?'U10':'U11'}.${[15,14,13,12,11,10,9,7][a%8]}`);
    for(const b of r(8)){const s=8-b,d='D'+(a*8+b+1);on('W'+a,`M${a}.${17-s}`);on(`K${a}_${b}`,`M${a}.${s}`,d+'.K');on('N'+b,d+'.A')}}
  for(const b of r(8)){on('N'+b,`U12.${9-b}`,`RN4.${9-b}`);on('D'+b,`U12.${11+b}`,`LED${20+b}.A`);on('L'+(20+b),`LED${20+b}.K`,`RN3.${9-b}`)}
  on('V5','RN4.1');on('GND','U12.1','U12.19');
  // 입력 스위치
  for(const b of r(4)){on('V5',`SW4.${5+b}`);on('IN'+b,`SW4.${4-b}`,`RN5.${5-b}`)}
  // 클록: 발진기(U14의 1, 2번 핀), 한 단계 버튼(3, 4번 핀), 자동/수동 스위치, 출력(5, 6번 핀)
  on('OSCO','U14.2','R6.1','SW3.1');on('VRN','R6.2','VR1.1');on('OSCI','VR1.2','VR1.3','C17.+','U14.1');on('GND','C17.-');
  on('V5','SW1.1','SW1.2');on('STB','SW1.3','SW1.4','R4.1','RN5.6');on('STC','R4.2','C15.1','U14.3');on('GND','C15.2');on('STEP','U14.4','SW3.3');
  on('SEL','SW3.2','U14.5','RN5.7');on('CLK','U14.6','LED18.A');on('L18','LED18.K','R2.1');on('GND','R2.2');
  // 리셋: 전원을 켤 때 C16이 충전되는 동안과 버튼을 누르는 동안 RST가 0이다
  on('V5','SW2.1','SW2.2','C16.1');on('RSB','SW2.3','SW2.4','R5.1');on('RSC','R5.2','C16.2','RN5.8','U14.9');on('RST','U14.8');
  return N;
})();
// 연결이 없는 핀: 자리올림 출력(161), 쓰지 않는 플립플롭과 게이트의 출력, 저장할 곳 해독기의 남은 출력, RN5의 남은 저항
const OPEN_PINS=['U1.15','U2.15','U3.15','U4.15','U8.8','U8.9','U9.11','U9.10','U9.9','U9.7','U13.8','U13.11','RN5.9'];
const IC={U1:'74HC161',U2:'74HC161',U3:'74HC161',U4:'74HC161',U5:'74HC153',U6:'74HC153',U7:'74HC283',U8:'74HC74',U9:'74HC138',U10:'74HC138',U11:'74HC138',U12:'74HC540',U13:'74HC32',U14:'74HC14'};
// 시뮬레이션(logic.js의 logicSim)이 읽는 부품. 어레이 저항과 스위치를 낱개로 나눈다. 전선의 이름은 그대로 두고 핀 이름만 바꾼다.
//   스위치: SWM주소_비트(메모리), SWI비트(입력), SW1 한 단계, SW2 리셋, SWA 자동(발진기 쪽), SWH 수동(버튼 쪽)
function simModel(nets){
  const of={};for(const n in nets)for(const p of nets[n])of[p]=n;
  const parts=[],out={},on=(n,p)=>{if(n!==undefined)(out[n]??=[]).push(p)};
  for(const n in nets)for(const p of nets[n])if(/^U/.test(p))on(n,p);
  for(const u in IC)parts.push({ref:u,chip:IC[u]});
  const two=(ref,a,b,pa=1,pb=2)=>{parts.push({ref,s:''});on(of[a],ref+'.'+pa);on(of[b],ref+'.'+pb)};
  for(let i=1;i<=6;i++)two('R'+i,`R${i}.1`,`R${i}.2`);
  for(let k=1;k<=5;k++)for(let p=2;p<=9;p++)if(of[`RN${k}.${p}`])two(`R${k}0${p}`,`RN${k}.1`,`RN${k}.${p}`);
  two('R9','VR1.1','VR1.2');
  for(let i=1;i<=128;i++)two('D'+i,`D${i}.A`,`D${i}.K`,'A','K');
  for(let i=1;i<=27;i++)two('LED'+i,`LED${i}.A`,`LED${i}.K`,'A','K');
  for(let a=0;a<16;a++)for(let b=0;b<8;b++)two(`SWM${a}_${b}`,`M${a}.${8-b}`,`M${a}.${9+b}`);
  for(let b=0;b<4;b++)two('SWI'+b,`SW4.${4-b}`,`SW4.${5+b}`);
  two('SW1','SW1.1','SW1.3');two('SW2','SW2.1','SW2.3');two('SWA','SW3.2','SW3.1');two('SWH','SW3.2','SW3.3');
  return{parts,nets:out};
}
// 발진기의 입력 OSCI는 커패시터 전압이라 논리값으로 다룰 수 없다. force('OSCI')로 정한다
const SLOW=['STC','RSC'];
if(typeof module!=='undefined')module.exports={NETS,OPEN_PINS,IC,simModel,SLOW};
