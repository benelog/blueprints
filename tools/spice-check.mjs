// 아날로그 회로가 설명대로 동작하는지 ngspice로 점검한다. 제품 하나에 1분 안에 끝난다. 실패가 있으면 종료 코드가 1이다.
//   node tools/spice-check.mjs                    모든 제품
//   node tools/spice-check.mjs desk-fan organ     이름을 준 폴더만
//   node tools/spice-check.mjs --write            넷리스트(<폴더>.cir)와 결과(spice.json)를 제품 폴더에 저장한다
//   node tools/spice-check.mjs --mutate           부품을 빼거나 다리를 전원에 잘못 연결했을 때 점검이 실패하는지 확인한다
// ngspice는 sudo apt install ngspice로 설치한다. 다른 곳에 있으면 NGSPICE=경로로 지정한다. 사이트를 만들 때는 필요하지 않다.
// 넷리스트는 제품의 연결 정보(NETS)와 부품값(PARTS)에서 만든다. 저장한 파일은 고치지 말고 --write로 다시 만든다.
// 연결 정보가 회로도, 배선도와 같은지는 circuit-check.mjs가 확인한다.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn} from 'node:child_process';
import {root,read} from './lib/circuit.mjs';
const NG=process.env.NGSPICE||'ngspice',JOBS=Math.max(1,os.availableParallelism()>>1);

// ── 부품 모델 ──
// BC547B: onsemi 데이터시트(BC546/D Rev. 8)의 25°C 대표값에 맞춘 Gummel-Poon 모델. 제조사의 모델 파일은 재배포가 제한되어 쓰지 않는다.
// 데이터시트에 없는 값은 가정이다: VAF(얼리 전압), BR, NE, XTB, 접합의 기울기. hFE는 2mA에서의 증폭도이고, 바꾸면 모든 전류에서 같은 비율로 바뀐다
const bc547=(hFE=290)=>{const k=hFE/290,n=x=>+x.toPrecision(4);return`.model BC547B NPN(IS=1.65e-14 BF=${n(338*k)} IKF=0.115 ISE=${n(5.7e-14/k)} NE=1.5 VAF=70 BR=1.5 RB=10 RC=1 RE=0.1 CJE=11.9p VJE=0.7 MJE=0.33 CJC=4.4p VJC=0.6 MJC=0.33 TF=0.45n TR=50n XTB=1.5)`};
// NE555: 5kΩ 저항 3개의 분압기, 비교기 2개, SR 플립플롭, 방전 트랜지스터로 만든 모델. TI 데이터시트(SLFS022K)의 25°C 대표값에 맞췄다.
// 비교기는 전압을 비교하는 스위치이고, 플립플롭은 L 노드의 전압을 스스로 유지하는 회로다. 두 입력이 함께 켜지면 실제 부품처럼 2번 핀(세트)이 우선한다.
// 근사한 부분: 응답 시간은 입력의 기울기와 관계없이 하나의 값(td, 2번 핀에서 3번 핀까지 약 0.5µs)이고 6번 핀에도 같은 값을 쓴다. 데이터시트에는 2번 핀의 값만 있다.
//   출력 전류가 1mA보다 작을 때의 HIGH 전압은 데이터시트에 없어 다이오드 두 개의 특성으로 연장했다. LOW는 19Ω 저항으로 나타내며 40mA까지 맞다.
//   소비 전류와 출력이 바뀔 때 전원에 흐르는 순간 전류는 넣지 않았다. RA는 분압기의 위쪽 저항이고, 판정 전압의 편차를 만들 때 바꾼다
// 서브회로의 노드 이름을 GND로 쓰면 ngspice가 중괄호가 있는 줄에서 0으로 바꾸지 않으므로 VSS로 쓴다
const NE555=`.subckt NE555 VSS TRIG OUT RESET CONT THRES DISCH VCC td=0.42u ra=5k
* voltage divider, input bias currents
R1 VCC CONT {ra}
R2 CONT LOW 5k
R3 LOW VSS 5k
BIT VSS TRIG I=0.25u*(1+tanh(V(LOW,TRIG)/50m))
BIH THRES VSS I=15n*(1+tanh(V(THRES,CONT)/50m))
CIN THRES VSS 1p
* two comparators (SS, SR), reset input (SE) and the SR flip-flop (node L)
VH ONE VSS 1
SS ONE L LOW TRIG SET
SR L VSS THRES CONT RST
SE L VSS VSS RESET ENA
BK K VSS V=0.5+0.5*tanh(20*(V(L,VSS)-0.5))
RK K L 1Meg
CL L VSS 20p
* propagation delay
BD D VSS V=0.5+0.5*tanh(20*(V(L,VSS)-0.5))
RD D Q 1k
CQ Q VSS {td/693}
* output stage: 100 ns edges, two junctions below VCC when high, 19 ohms when low
BP P VSS V=V(VCC,VSS)*(0.5+0.5*tanh(20*(V(Q,VSS)-0.5)))
RP P H 1k
CH H VSS 65p
BH X VSS V=V(H,VSS)
D1 X M DVBE
D2 M OUT DVBE
BL OUT VSS I=uramp(V(OUT,X))/19
* discharge transistor
BB VSS B I=0.85m*(1-tanh(20*(V(Q,VSS)-0.5)))
RB B VSS 1k
Q1 DISCH B VSS NDIS
.model SET SW(VT=0 VH=0 RON=100 ROFF=1T)
.model RST SW(VT=0 VH=0 RON=1k ROFF=1T)
.model ENA SW(VT=-0.7 VH=0 RON=10 ROFF=1T)
.model DVBE D(IS=2.3e-14 RS=0.8)
.model NDIS NPN(IS=1e-14 BF=100 BR=2 RC=12)
.ends NE555`;
// 다이오드는 Vishay 데이터시트(81857, 88525)의 대표 곡선, IRLZ44N은 Infineon 데이터시트(Rev. 2.1)의 그림 1, 5, 6에서 읽은 대표값에 맞췄다
const D4148='.model D1N4148 D(IS=4.9n N=1.93 RS=0.4 CJO=4p TT=5n BV=100)',D5819='.model D1N5819 D(IS=19.5u N=1.15 RS=0.06 CJO=365p VJ=0.4 M=0.5 EG=0.69 XTI=2 BV=40)';
const MOS='.model IRLZ44N VDMOS(VTO=2.02 KP=37.7 RD=7m RS=3m RG=2 CGDMAX=3.7n CGDMIN=0.14n A=1.5 CGS=1.6n CJO=1.3n VJ=0.8 M=0.5 IS=1e-12 RB=5m BV=55)';
const bjtDeck=()=>`* BC547B at the datasheet test conditions
${bc547()}
.temp 25
${[1e-5,2e-3,.01,.1].map((i,k)=>`Q${k} c${k} b${k} e${k} BC547B\nVC${k} c${k} 0 5\nVB${k} b${k} 0 DC 0 AC 1\nIE${k} e${k} 0 ${i}\nCE${k} e${k} 0 1`).join('\n')}
${[[10,.5],[100,5]].map(([c,b])=>`Qs${c} s${c} d${c} 0 BC547B\nIC${c} 0 s${c} ${c}m\nIB${c} 0 d${c} ${b}m`).join('\n')}
.control
op
let h10u=i(vc0)/i(vb0)
let h2m=i(vc1)/i(vb1)
let h100m=i(vc3)/i(vb3)
let vbe=-v(e1)
let sat10=v(s10)
let sat100=v(s100)
print h10u h2m h100m vbe sat10 sat100
ac lin 1 100meg 100meg
let ft=100*mag(i(vc2)/i(vb2))
print ft
.endc
.end
`;
const u555=(n,trig,reset,load)=>`XT${n} 0 ${trig} o${n} ${reset} c${n} ${trig} d${n} vcc NE555\n${load}`;
const deck555=()=>`* NE555 at the datasheet test conditions, 5 V
${NE555}
.temp 25
VCC vcc 0 5
VHI hi 0 5
VLO lo 0 0
${u555(1,'lo','vcc','I1 o1 0 1m')}
${u555(2,'lo','vcc','I2 o2 0 10m')}
${u555(3,'hi','vcc','I3 0 o3 5m\nI3D 0 d3 8m')}
${u555(4,'hi','vcc','I4 0 o4 8m')}
* RESET low overrides TRIG
${u555(5,'lo','lo','R5 o5 0 10k')}
* slow ramp for the comparator levels, fast pulse for the delay from TRIG to OUT
VR ramp 0 PWL(0 1 100u 1 1100u 4 2100u 1)
${u555(6,'ramp','vcc','R6 o6 0 100k')}
VP trig 0 PULSE(5 1.6 5u 10n 10n 20u)
XT7 0 trig o7 vcc c7 lo d7 vcc NE555
C7 o7 0 15p
R7 o7 0 3.3k
.control
op
let voh1m=v(o1)
let voh10m=v(o2)
let vol5m=v(o3)
let vol8m=v(o4)
let dis8m=v(d3)
let cont=v(c1)
let reset=v(o5)
print voh1m voh10m vol5m vol8m dis8m cont reset
tran 50n 2.1m 0 0.5u
meas tran thres FIND v(ramp) WHEN v(o6)=2 FALL=1
meas tran trigger FIND v(ramp) WHEN v(o6)=2 RISE=LAST
tran 5n 12u 0 5n
meas tran tpd TRIG v(trig) VAL=1.667 FALL=1 TARG v(o7) VAL=1.8 RISE=1
meas tran trise TRIG v(o7) VAL=0.74 RISE=1 TARG v(o7) VAL=2.96 RISE=1
.endc
.end
`;
const diodeDeck=(m,l)=>()=>`* ${m} forward voltage
${m==='D1N4148'?D4148:D5819}
.temp 25
${l.map(([n,i])=>`I${n} 0 a${n} ${i}\nD${n} a${n} 0 ${m}`).join('\n')}
.control
op
${l.map(([n])=>`let vf_${n}=v(a${n})\nprint vf_${n}`).join('\n')}
.endc
.end
`;
const mosDeck=()=>`* IRLZ44N at points read from the datasheet curves
${MOS}
.temp 25
${[[3,5],[4,5]].map(([g,d])=>`VG${g} g${g} 0 ${g}\nVD${g} x${g} 0 ${d}\nM${g} x${g} g${g} 0 IRLZ44N`).join('\n')}
IR 0 xr 4.4
MR xr g4 0 IRLZ44N
${[1,4,25].map(d=>`VC${d} y${d} 0 DC ${d} AC 1\nVK${d} k${d} 0 0\nMC${d} y${d} k${d} 0 IRLZ44N`).join('\n')}
VON gon 0 DC 8 AC 1
MON 0 gon 0 IRLZ44N
.control
op
let id3=-i(vd3)
let id4=-i(vd4)
let ron4=v(xr)/4.4
print id3 id4 ron4
ac lin 1 1meg 1meg
let crss1=mag(i(vk1))/6.2832e6
let crss4=mag(i(vk4))/6.2832e6
let crss25=mag(i(vk25))/6.2832e6
let con=mag(i(von))/6.2832e6
print crss1 crss4 crss25 con
.endc
.end
`;
// 모델을 데이터시트의 시험 조건에서 확인한다: 측정 이름 → [대표값, 허용 비율]. BC547B의 VBE는 데이터시트의 범위가 0.55~0.7V다
// NE555의 HIGH는 1mA와 10mA에서 전원보다 1.3V, 1.4V 낮다(그림 5-4). 응답 시간은 2번 핀이 판정 전압까지만 내려갈 때의 값이다(그림 5-8)
const MODEL={
  BC547B:[bjtDeck,{h10u:[150,.15],h2m:[290,.03],h100m:[180,.15],vbe:[.625,.12],sat10:[.09,.3],sat100:[.2,.3],ft:[300,.15]}],
  NE555:[deck555,{voh1m:[3.7,.02],voh10m:[3.6,.02],vol5m:[.1,.1],vol8m:[.15,.05],dis8m:[.15,.1],cont:[3.33,.01],thres:[3.33,.01],trigger:[1.67,.01],tpd:[.5e-6,.05],trise:[1e-7,.2],reset:[0,.05]}],
  '1N4148':[diodeDeck('D1N4148',[['10u','10u'],['100u','100u'],['1m','1m'],['10m','10m']]),{vf_10u:[.38,.03],vf_100u:[.495,.03],vf_1m:[.61,.03],vf_10m:[.725,.03]}],
  '1N5819':[diodeDeck('D1N5819',[['100m','100m'],['1a','1']]),{vf_100m:[.26,.05],vf_1a:[.4,.05]}],
  IRLZ44N:[mosDeck,{id3:[18,.15],id4:[60,.1],ron4:[.023,.15],crss1:[7.3e-10,.35],crss4:[3.7e-10,.15],crss25:[1.5e-10,.3],con:[5.5e-9,.1]}],
};

// ── 제품별 설정 ──
//   js      연결 정보와 부품을 읽을 파일(기본 parts.js)
//   model   쓰는 모델(MODEL의 이름). models는 넷리스트에 넣을 모델의 줄
//   part    부품 목록의 값만으로 만들 수 없는 부품: (핀 이름 → 노드, 조건) → 넷리스트의 줄. null은 회로에 전기로 연결되지 않은 부품
//   set     조건의 기준값. 부품값은 부품 기호로 바꾼다
//   derive  다른 값에서 정해지는 값을 채운다
//   cards   해석과 측정(.tran, .meas). 조건에 따라 달라지면 함수로 쓴다
//   cases   [이름, 기준에서 바꿀 값, 종류, 회로의 변경]. 변경은 {drop:부품}이고, 판정이 잘못을 찾아야 한다. 'limit'은 정상 범위 밖에서 한계를 찾는 조건, 'stop'은 그 가운데 동작하지 않아야 하는 조건
//   result  측정값을 페이지에 쓰는 값으로 바꾼다. f는 발진 주파수이고, 없으면 발진하지 않은 것이다
//   alive   회로가 멈춰도 나오는 측정값. 없으면 해석이 실패한 것이다
//   show    화면에 보여 줄 한 줄. supply는 --mutate에서 잘못 연결할 전원
//   judge   측정값의 잘못을 목록으로 돌려준다. x는 측정값, v는 부품값과 조건
//   says    페이지에 쓴 숫자: [파일, 문구, 문구가 결과와 맞는지]. 함수가 없으면 judge가 근거로 삼은 문구다. n은 기준 조건, R은 조건의 이름 → 측정값, all은 정상 조건
//   brief   --mutate에서 해석이 오래 걸릴 때 주파수만 구하는 짧은 해석과 정상 범위(lo~hi)
//   blind   --mutate에서 찾지 못하는 것이 당연한 변경과 이유
const spiceValue=new Function(read('assets/spice.js')+';return spiceValue')();
const ratio=(a,b)=>Math.abs(a/b-1),near=(x,y,e=.05)=>Math.abs(x-y)<=e+1e-9;
// 조건에서 바꾼 값의 최솟값과 최댓값이 페이지에 쓴 범위와 같은지: [값의 이름, 최소, 최대]
const swept=(c,l)=>l.every(([k,a,b])=>{const x=c.cases.filter(x=>!x[2]&&k in x[1]).map(x=>x[1][k]),eq=(p,q)=>Math.abs(p-q)<=Math.abs(q)*1e-3;return x.length>0&&eq(Math.min(...x),a)&&eq(Math.max(...x),b)});
const PRODUCT={
  'metal-detector':{
    model:['BC547B'],set:{V:3.3,T:25,hFE:290,RL:2},
    models:v=>[bc547(v.hFE),'.model RED D(IS=1e-18 N=1.9 RS=5)'],
    part:{
      L1:(p,v)=>[`L1 ${p(1)} L1x ${v.L1}`,`RL1 L1x ${p(2)} ${v.RL}`],
      U1:(p,v)=>['* ESP32 board: 3.3 V supply, buzzer and LED pins low, button pin with its internal pull-up, input pin 27',`V33 ${p('3V3')} ${p('GND')} PWL(0 0 100u ${v.V})`,`VBZ ${p(25)} 0 0`,`VLD ${p(26)} 0 0`,`RPU ${p('3V3')} ${p(23)} 45k`,`RIN ${p(27)} 0 1G`],
      BZ1:p=>[`CBZ1 ${p('+')} ${p('-')} 20n`],LED1:p=>[`DLED1 ${p('A')} ${p('K')} RED`],SW1:p=>[`RSW1 ${p(1)} ${p(2)} 1G`],BT1:null,
    },
    cards:['.tran 0.1u 25m 0 0.1u',
      '* 200 periods of the square wave at the ESP32 pin and of the oscillator','.meas tran t_sig TRIG v(SIG) VAL=1.65 TD=20m RISE=1 TARG v(SIG) VAL=1.65 TD=20m RISE=201','.meas tran t_col TRIG v(COL) VAL=1.5 TD=20m RISE=1 TARG v(COL) VAL=1.5 TD=20m RISE=201',
      '* 100th edge after power-on','.meas tran start WHEN v(SIG)=1.65 RISE=100',
      ...['col','sig'].flatMap(n=>['min','max','avg'].map(k=>`.meas tran ${n}_${k} ${k.toUpperCase()} v(${n.toUpperCase()}) FROM=20m TO=25m`)),
      '.meas tran early PP v(COL) FROM=16m TO=18m','.meas tran late PP v(COL) FROM=23m TO=25m',
      '* emitter current = voltage across R3','.meas tran em_avg AVG v(EM) FROM=20m TO=25m',
      '* reverse voltage of the base-emitter junctions (limit 6 V)','BVEB1 VEB1 0 V=V(EM)-V(BASE)','.meas tran veb1 MAX v(VEB1) FROM=0 TO=25m','.meas tran veb2 MIN v(B2) FROM=0 TO=25m'],
    result:(m,v)=>({f:200/m.t_sig,f_osc:200/m.t_col,start_ms:m.start*1e3,col_min:m.col_min,col_max:m.col_max,col_avg:m.col_avg,sig_min:m.sig_min,sig_max:m.sig_max,q1_mA:m.em_avg/v.R3*1e3,veb:Math.max(m.veb1,-m.veb2),drift:m.late/m.early-1}),
    formula:v=>1/(2*Math.PI*Math.sqrt(v.L1*v.C1*v.C2/(v.C1+v.C2))),
    cases:[
      ['nominal',{}],
      // 페이지에 쓴 범위: 증폭도 110~700, 코일 180~420µH. 코일 저항은 조립할 때 확인하는 1~3Ω
      ...[110,700].flatMap(hFE=>[180e-6,420e-6].flatMap(L1=>[1,3].map(RL=>[`hfe${hFE}_l${Math.round(L1*1e6)}_r${RL}`,{hFE,L1,RL}]))),
      ...[200,450].map(hFE=>['hfe'+hFE,{hFE}]),...[0,40].map(T=>['t'+T,{T}]),...[3,3.2,3.4].map(V=>['v'+V,{V}]),
      ['c_low',{C1:47e-9*.9,C2:47e-9*.9}],['c_high',{C1:47e-9*1.1,C2:47e-9*1.1}],['c_split',{C1:47e-9*.9,C2:47e-9*1.1}],
      ['r_low',{R1:950,R2:95e3,R3:95,R4:9500,R5:4465,R6:209e3}],['r_high',{R1:1050,R2:105e3,R3:105,R4:10500,R5:4935,R6:231e3}],
      ['worst',{hFE:110,L1:180e-6,RL:3,V:3,T:0,R1:950,R3:105}],
      // 코일의 손실을 늘려 발진이 멈추는 곳을 찾는다
      ['coil10',{RL:10},'limit'],['coil15',{RL:15},'limit'],['coil40',{RL:40},'stop']],
    judge(x,v){const e=[],is=(ok,t)=>ok||e.push(t),F=this.formula(v);
      if(!(x.f_osc>0))return['발진하지 않음'];if(!(x.f>0))return['사각파가 나오지 않음'];
      is(x.f>4e4&&x.f<8e4,`주파수 ${x.f.toFixed(0)}Hz가 4만~8만Hz를 벗어남`);
      is(ratio(x.f,F)<.01,`주파수 ${x.f.toFixed(0)}Hz와 식의 값 ${F.toFixed(0)}Hz의 차이가 1%를 넘음`);
      is(ratio(x.f,x.f_osc)<1e-3,'사각파와 발진의 주파수가 다름');
      is(Math.abs(x.drift)<.02,'진폭이 아직 변하고 있음');
      // ESP32 데이터시트: HIGH는 전원의 75% 이상, LOW는 25% 이하, 입력의 최대는 전원 + 0.3V
      is(x.sig_max>.75*v.V&&x.sig_min<.25*v.V,`사각파 ${x.sig_min.toFixed(2)}~${x.sig_max.toFixed(2)}V가 ESP32의 입력 기준에 맞지 않음`);is(x.sig_max<v.V+.3&&x.sig_min>-.3,'ESP32 핀의 전압 한계를 넘음');
      is(x.col_avg>1.2&&x.col_avg<2.3,`7열의 평균 전압 ${x.col_avg.toFixed(2)}V가 조립 순서의 1.2~2.3V를 벗어남`);
      is(x.veb<6,`베이스의 역전압 ${x.veb.toFixed(2)}V가 6V를 넘음`);is(x.start_ms<10,'시작이 늦음');return e},
    says:[['index.html','4만~8만'],['index.html','40~80kHz'],['index.html','1.2~2.3V'],
      ['index.html','증폭도 290, 코일 320µH와 2Ω, 25°C, 전원 3.3V',(n,R,all,c,v)=>c.set.hFE===290&&v.L1===320e-6&&c.set.RL===2&&c.set.T===25&&c.set.V===3.3],
      ['index.html','증폭도 110~700, 코일 180~420µH와 1~3Ω, C1과 C2 ±10%, 저항 ±5%, 0~40°C, 전원 3.0~3.4V',(n,R,all,c,v)=>[['hFE',110,700],['L1',180e-6,420e-6],['RL',1,3],['C1',v.C1*.9,v.C1*1.1],['C2',v.C2*.9,v.C2*1.1],['R1',950,1050],['R5',4465,4935],['T',0,40],['V',3,3.4]].every(([k,a,b])=>{const l=c.cases.filter(x=>!x[2]&&k in x[1]).map(x=>x[1][k]);return ratio(Math.min(...l)||1e-9,a||1e-9)<1e-6&&ratio(Math.max(...l),b)<1e-6})],
      ['index.html','15Ω에서는 발진하고 40Ω에서는 멈춥니다',(n,R)=>R.coil15.f>0&&!R.coil40.f],
      ['index.html','약 0.7~3.4V',n=>near(n.col_min,.7)&&near(n.col_max,3.4)],['lessons.js','약 0.7~3.4V',n=>near(n.col_min,.7)&&near(n.col_max,3.4)],
      ['index.html','핀의 한계인 3.6V를 넘을 수',(n,R,all)=>all.some(x=>x.col_max>3.6)],['lessons.js','10Ω이면 약 2.2V',(n,R)=>near(R.coil10.col_max,2.2)],
      ['lessons.js','420µH에 1Ω이면 약 3.7V',(n,R)=>near(R.hfe110_l420_r1.col_max,3.7)&&near(R.hfe700_l420_r1.col_max,3.7)],['lessons.js','약 0.1V와 3.2V',n=>near(n.sig_min,.1)&&near(n.sig_max,3.2)],
      ['index.html','약 2V입니다',n=>near(n.col_avg,2)],['practice.js','약 2V입니다',n=>near(n.col_avg,2)],['parts.js','"약 2V"',n=>near(n.col_avg,2)],['lessons.js','직류 약 2V',n=>near(n.col_avg,2)],
      ['parts.js','평균 약 1.3mA',n=>near(n.q1_mA,1.3)],['lessons.js','진폭 약 1.35V',n=>near((n.col_max-n.col_min)/2,1.35,.01)],['lessons.js','최대 약 135µA',(n,R,all,c,v)=>near((n.col_max-n.col_min)/2/v.R4*1e6,135,2)],
      // 설계 방법 페이지의 시뮬레이션 절. 기준의 숫자는 판정이 바뀌는 곳과 맞는지 확인한다
      ...[['주파수 40~80kHz','f',[],[39e3,81e3]],['평균 전압 1.2~2.3V','col_avg',[1.21,2.29],[1.19,2.31]],['HIGH는 전원 전압의 75% 이상','sig_max',[3.3*.76],[3.3*.74]],['LOW는 25% 이하','sig_min',[3.3*.24],[3.3*.26]],['역전압 6V 이하','veb',[5.9],[6.1]]]
        .map(([t,k,good,bad])=>['../design/index.html',t,(n,R,all,c,v)=>good.every(x=>!c.judge({...n,[k]:x},v).length)&&bad.every(x=>c.judge({...n,[k]:x},v).length)]),
      ...['L1 COL L1x 320u','RL1 L1x TANK 2','C2 COL 0 47n','Q1 COL BASE EM BC547B','.tran 0.1u 25m 0 0.1u','.meas tran col_avg AVG v(COL) FROM=20m TO=25m'].map(l=>['../design/index.html',`<code>${l}</code>`,()=>read('metal-detector/metal-detector.cir').split('\n').includes(l)]),
      ['../design/index.html','발진 주파수는 58.1kHz이고 공진 식으로 계산한 값은 58.0kHz',(n,R,all,c,v)=>near(n.f/1e3,58.1)&&near(c.formula(v)/1e3,58)],['../design/index.html','정상 범위의 조건 22개',(n,R,all)=>all.length===22],['../design/design.js','정상 범위의 조건 22개'],
      ['../design/index.html','증폭도 110~700, 코일 180~420µH와 1~3Ω, C1과 C2 ±10%, 저항 ±5%, 0~40°C, 전원 3.0~3.4V'],['../design/index.html','1.2~1.9V로 쓰여',n=>n.col_avg>1.9],['../design/index.html','평균이 약 2.0V',n=>near(n.col_avg,2)],
      ['../design/index.html','발진하지 않을 때의 전압은 약 1.5V',(n,R)=>near(R.coil40.col_avg,1.5)],['../design/index.html','2Ω일 때 2.7V, 15Ω일 때 1.1V',(n,R)=>near(n.col_max-n.col_min,2.7)&&near(R.coil15.col_max-R.coil15.col_min,1.1)],
      ['../design/index.html','15Ω에서는 발진하고 40Ω에서는 멈춥니다',(n,R)=>R.coil15.f>0&&!R.coil40.f],['../design/index.html','최댓값의 5배까지 발진',(n,R,all,c)=>R.coil15.f>0&&Math.max(...c.cases.filter(x=>!x[2]&&x[1].RL).map(x=>x[1].RL))*5===15]],
    alive:'col_avg',supply:'V33',show:x=>x.f?`${(x.f/1e3).toFixed(2)}kHz, 7열 ${x.col_min.toFixed(2)}~${x.col_max.toFixed(2)}V 평균 ${x.col_avg.toFixed(2)}V, 사각파 ${x.sig_min.toFixed(2)}~${x.sig_max.toFixed(2)}V, Q1 ${x.q1_mA.toFixed(2)}mA, 역전압 ${x.veb.toFixed(2)}V, 시작 ${x.start_ms.toFixed(1)}ms`:`발진하지 않음, 7열 ${x.col_avg?.toFixed(2)}V, Q1 ${x.q1_mA?.toFixed(2)}mA`,
    blind:[[/^C[56]/,'전원을 내부 저항이 없는 3.3V로 계산하므로 전원 커패시터의 효과가 나타나지 않음'],[/^R[78]/,'부저와 LED의 핀을 LOW로 두고 계산하므로 발진에 영향이 없음'],
      [/^C[12]\.2 → V33/,'3.3V와 GND는 교류로 같은 점이라 발진이 같음'],[/^(R2\.1|R6\.1|Q1\.E) →/,'기준 조건에서는 그대로 동작하고 부품 편차에 대한 여유만 달라짐']]},
  // P는 볼륨의 위치(0~1)이고 1이면 켜진 시간이 가장 길다. EMF는 모터가 돌 때의 역기전력이며 0이면 날개가 막혀 멈춘 상태다. RM, LM은 모터의 저항과 인덕턴스
  // td는 NE555의 응답 시간. 25°C에서 0.5µs, 0°C와 40°C는 데이터시트의 그림 5-8에서 읽었다
  'desk-fan':{
    model:['NE555','1N4148','1N5819','IRLZ44N'],set:{V:5,T:25,P:.5,RM:10,LM:1e-3,EMF:0,td:.42e-6,RA:5e3,RF:.2},
    models:()=>[NE555,D4148,D5819,MOS],
    part:{
      U1:(p,v)=>[`XU1 ${[1,2,3,4,5,6,7,8].map(p).join(' ')} NE555 td=${v.td} ra=${v.RA}`],
      VR1:(p,v)=>[`* speed control at position ${v.P}`,`RVRA ${p(1)} ${p(2)} {${v.VR1}*${v.P}+1}`,`RVRB ${p(2)} ${p(3)} {${v.VR1}*${+(1-v.P).toFixed(4)}+1}`],
      Q1:p=>['* VSQ1 measures the current of Q1',`MQ1 ${p('D')} ${p('G')} SQ1 IRLZ44N`,`VSQ1 SQ1 ${p('S')} 0`,`BPQ1 PQ1 0 V=V(${p('D')},${p('S')})*I(VSQ1)`],
      M1:(p,v)=>['* motor: winding inductance and resistance, back EMF (0 = blocked blade)',`LM1 ${p('+')} MX ${v.LM}`,`RM1 MX MY ${v.RM}`,`VEMF MY ${p('-')} ${v.EMF}`],
      J1:(p,v)=>['* USB supply',`VUSB ${p('+')} ${p('-')} PWL(0 0 100u ${v.V})`],F1:(p,v)=>[`RF1 ${p(1)} ${p(2)} ${v.RF}`],SW1:null,FAN1:null,
    },
    cards:['.options method=gear','.tran 0.1u 4m 0 0.1u',
      '* 10 periods of the timing capacitor','.meas tran t_c1 TRIG v(TH) VAL=2.5 TD=2.5m RISE=1 TARG v(TH) VAL=2.5 TD=2.5m RISE=11',
      '* internal state of the NE555: first rising and falling edge after 2.5 ms','.meas tran q_on WHEN v(xu1.q)=0.5 TD=2.5m RISE=1','.meas tran q_off WHEN v(xu1.q)=0.5 TD=2.5m FALL=1',
      '.meas tran out_avg AVG v(OUT) FROM=2.5m TO=4m','.meas tran gate_max MAX v(GATE) FROM=2.5m TO=4m','.meas tran gate_min MIN v(GATE) FROM=2.5m TO=4m',
      '.meas tran drain_max MAX v(DRAIN) FROM=0 TO=4m','.meas tran drain_min MIN v(DRAIN) FROM=2.5m TO=4m','* loss and peak current of Q1, average motor current','.meas tran q1_w AVG v(PQ1) FROM=2.5m TO=4m','.meas tran q1_pk MAX i(VSQ1) FROM=2.5m TO=4m','.meas tran motor AVG i(LM1) FROM=2.5m TO=4m',
      '* voltage across R2: divided by R2 it is the output current of the NE555','BVR2 VR2 0 V=V(OUT)-V(GATE)','.meas tran r2_max MAX v(VR2) FROM=2.5m TO=4m','.meas tran r2_min MIN v(VR2) FROM=2.5m TO=4m'],
    result:(m,v)=>{const T=m.t_c1/10;return{f:1/T,duty:((m.q_off-m.q_on)%T+T)%T/T,out_avg:m.out_avg,gate_max:m.gate_max,gate_min:m.gate_min,drain_max:m.drain_max,drain_min:m.drain_min,q1_mW:(m.q1_w??0)*1e3,q1_pk:m.q1_pk??0,motor:m.motor,out_mA:Math.max(m.r2_max,-m.r2_min)/v.R2*1e3}},
    brief:{cards:['.options method=gear','.tran 20n 0.4m 0 20n','.meas tran t_brief TRIG v(TH) VAL=2.5 TD=0.3m RISE=1 TARG v(TH) VAL=2.5 TD=0.3m RISE=11'],lo:26e3,hi:34e3},
    // 페이지에 쓴 식: 다이오드의 전압을 0.6V로 보고, NE555의 응답 시간은 넣지 않는다
    formula:v=>1/(Math.log((v.V*2/3-.6)/(v.V/3-.6))*(v.R1+v.VR1)*v.C1),
    // 시뮬레이션과 따로 계산한 값: 다이오드의 전압을 실제 전류에서 구하고, 판정 뒤에도 응답 시간만큼 충전과 방전이 이어진다고 본다
    expect(v){const n=1.93*8.617e-5*(v.T+273.15),IS=4.9e-9*Math.exp((v.T-25)*.072/1.93),td=v.td+.03e-6,V=v.V,hi=V*1e4/(v.RA+1e4),lo=hi/2,mid=(hi+lo)/2;
      // 켜지거나 꺼진 시간 t가 응답 시간과 비슷하게 짧으면 지연 회로(RD, CQ)가 끝까지 충전되지 않아 다음 응답이 빨라진다.
      const wait=t=>(td-.03e-6)/Math.LN2*Math.log(Math.max(1,2*(1-Math.exp(-(t+td)*Math.LN2/(td-.03e-6)))))+.03e-6;
      const vf=(R,U)=>{let x=.45;for(let i=0;i<60;i++)x=(x+n*Math.log(Math.max(U-x,1e-3)/R/IS+1))/2;return x},Rc=v.R1+v.VR1*v.P+1,Rd=v.VR1*(1-v.P)+16,Vc=V-vf(Rc,V-mid),Vd=vf(Rd,mid-.05)+.05;
      let top=hi,bot=lo,on,off;for(let i=0;i<20;i++){const a=Rc*v.C1*Math.log((Vc-bot)/(Vc-hi)),b=Rd*v.C1*Math.log((top-Vd)/(lo-Vd)),p=wait(a),q=wait(b);on=a+p;off=b+q;top=Vc-(Vc-hi)*Math.exp(-p/Rc/v.C1);bot=Vd+(lo-Vd)*Math.exp(-q/Rd/v.C1)}return{f:1/(on+off),duty:on/(on+off)}},
    cases:[
      ['nominal',{}],...[10,25,75,90].map(p=>['p'+p,{P:p/100}]),
      // 부품 편차: C1 ±10%, 볼륨 저항 ±20%. 저항 ±5%, 온도, 전원 전압, NE555의 응답 시간, 모터
      ...[['fast',.9,.8],['slow',1.1,1.2]].flatMap(([n,c,r])=>[.1,.5,.9].map(P=>[`${n}_p${P*100}`,{C1:+(330e-12*c).toPrecision(4),VR1:1e5*r,P}])),
      ['r_low',{R1:950,R2:95,R3:9500}],['r_high',{R1:1050,R2:105,R3:10500}],['t0',{T:0,td:.36e-6}],['t40',{T:40,td:.48e-6}],['v4.75',{V:4.75}],['v5.25',{V:5.25}],['td0.2',{td:.2e-6}],['td1',{td:1e-6}],
      // 모터: 페이지에서 허용한 가장 큰 구속 전류 1A(5Ω), 도는 상태(역기전력 2V), 인덕턴스가 큰 것
      ['m5',{RM:5}],['m5_p90',{RM:5,P:.9}],['run',{EMF:2}],['lm3',{LM:3e-3}],
      // 편차가 겹친 조건: 게이트 전압이 가장 낮은 것, 주파수가 가장 낮은 것, Q1의 발열이 가장 큰 것
      ['gate_low',{C1:297e-12,VR1:8e4,P:.1,R2:105,V:4.75,T:0,td:.36e-6}],['f_low',{C1:363e-12,VR1:1.2e5,P:.1,V:4.75,T:0,td:1e-6}],['q1_hot',{C1:297e-12,VR1:8e4,P:.9,RM:5}],
      // 볼륨의 양 끝: 555의 출력 폭이 너무 짧아 Q1이 거의 꺼져 있거나 계속 켜져 있다
      ['p0',{P:0},'limit'],['p100',{P:1},'limit'],['slow_p0',{C1:363e-12,VR1:1.2e5,P:0},'limit'],['slow_p100',{C1:363e-12,VR1:1.2e5,P:1},'limit'],
      // D3이 없을 때, NE555의 판정 전압이 데이터시트의 한계(5V에서 2.6V와 4V)일 때
      ['no_d3',{},'limit',{drop:'D3'}],['no_d3_c3',{},'limit',{drop:['D3','C3']}],['cont_low',{RA:9231},'limit'],['cont_high',{RA:2500},'limit'],['cont_slow',{RA:2500,C1:363e-12,VR1:1.2e5,P:.9},'limit']],
    judge(x,v){const e=[],is=(ok,t)=>ok||e.push(t),E=this.expect(v);
      if(!(x.f>0))return['발진하지 않음'];
      is(ratio(x.f,E.f)<.05,`주파수 ${x.f.toFixed(0)}Hz와 따로 계산한 값 ${E.f.toFixed(0)}Hz의 차이가 5%를 넘음`);is(near(x.duty,E.duty,.02),`켜진 시간의 비율 ${x.duty.toFixed(3)}과 따로 계산한 값 ${E.duty.toFixed(3)}의 차이가 0.02를 넘음`);
      // 귀에 들리지 않게 부품 편차가 겹쳐도 20kHz 이상이어야 한다. NE555의 판정 전압이 데이터시트의 한계인 조건만 예외다
      const[lo,hi]=v.RA!==5e3?[15e3,40e3]:v.C1===330e-12&&v.VR1===1e5?[26e3,34e3]:[20e3,46e3];is(x.f>lo&&x.f<hi,`주파수 ${x.f.toFixed(0)}Hz가 ${lo}~${hi}Hz를 벗어남`);
      // IRLZ44N은 게이트가 3V이면 18A까지 흘린다(데이터시트 그림 1). 정격은 게이트 16V, 드레인 55V
      if(v.P>=.1){is(x.gate_max>3,`게이트의 HIGH ${x.gate_max.toFixed(2)}V가 3V보다 낮음`);is(x.drain_min<.1,`Q1이 켜졌을 때의 전압 ${x.drain_min.toFixed(2)}V가 0.1V를 넘음`)}
      is(v.P>.9||x.gate_min<1,`게이트의 LOW ${x.gate_min.toFixed(2)}V가 1V를 넘음`);is(x.gate_max<16,'게이트의 전압 한계를 넘음');
      // NE555의 출력 전류는 권장 동작 조건에서 200mA까지다(데이터시트 5.3절). LOW 모델은 40mA까지 맞으므로 그보다 크면 계산값을 믿을 수 없다
      is(x.out_mA<40,`NE555의 출력 전류 ${x.out_mA.toFixed(0)}mA가 모델의 범위 40mA를 넘음(정격 200mA)`);
      // 1N5819의 순방향 전압은 1A에서 최대 0.6V
      is(x.drain_max<v.V+.6,`드레인 전압 ${x.drain_max.toFixed(1)}V가 D3이 제한하는 ${v.V+.6}V를 넘음`);
      // 방열판이 없을 때 62°C/W이므로 0.3W에서 약 19°C 오른다
      is(x.q1_mW<300,`Q1의 발열 ${x.q1_mW.toFixed(0)}mW가 0.3W를 넘음`);is(x.motor>1e-3,'모터에 전류가 흐르지 않음');
      is(v.P>.9||x.drain_max>v.V,'Q1이 꺼지지 않음');
      return e},
    says:[...[['index.html','약 32kHz'],['parts.js','1초에 약 3만 2천 번'],['lessons.js','32kHz의 변화']].map(l=>[...l,(n,R,all,c,v)=>near(c.formula(v)/1e3,32,.5)]),['index.html','약 32~33kHz입니다',(n,R)=>[R.p10,R.p25,n,R.p75,R.p90].every(x=>x.f>31.5e3&&x.f<33.5e3)],
      ['index.html','31.9kHz이고, 시뮬레이션의 기준 조건은 32.7kHz',(n,R,all,c,v)=>near(c.formula(v)/1e3,31.9)&&near(n.f/1e3,32.7)],
      ['index.html','약 25~55µA로 작아 1N4148의 전압이 약 0.45V',(n,R,all,c,v)=>{const i=u=>(v.V-.45-u)/(v.R1+v.VR1/2)*1e6;return near(i(v.V/3),55,3)&&near(i(v.V*2/3),25,3)&&near(1.93*.0257*Math.log(40e-6/4.9e-9),.45,.01)}],
      ['index.html','식의 결과는 34.8kHz',(n,R,all,c,v)=>near(1e-3/(Math.log((v.V*2/3-.447)/(v.V/3-.447))*(v.R1+v.VR1)*v.C1),34.8)],['index.html','한 주기가 약 1.9µs 길어집니다',n=>near(1e6/n.f-1e3/34.83,1.9,.1)],
      ['index.html','주파수가 27~28kHz로',(n,R)=>near(R.p0.f/1e3,28,.5)&&near(R.p100.f/1e3,27,.5)],['index.html','0%에서는 모터에 약 0.03A만 흐르고 100%에서는 계속',(n,R)=>near(R.p0.motor,.03,.005)&&R.p100.gate_min>3],
      ['index.html','볼륨 50%, 날개가 막혀 멈춘 모터(10Ω, 1mH), 25°C, 전원 5V',(n,R,all,c)=>c.set.P===.5&&c.set.EMF===0&&c.set.RM===10&&c.set.LM===1e-3&&c.set.T===25&&c.set.V===5],
      ['index.html','볼륨 10~90%, C1 ±10%와 볼륨 저항 ±20%, 저항 ±5%, 0~40°C, 전원 4.75~5.25V, NE555의 응답 시간 0.2~1µs, 5Ω 모터, 도는 모터, 3mH 모터',(n,R,all,c,v)=>swept(c,[['P',.1,.9],['C1',v.C1*.9,v.C1*1.1],['VR1',v.VR1*.8,v.VR1*1.2],['R1',950,1050],['R3',9500,10500],['T',0,40],['V',4.75,5.25],['td',.2e-6,1e-6],['RM',5,5],['EMF',2,2],['LM',3e-3,3e-3]])],
      ['index.html','가장 낮은 조건에서도 약 22kHz입니다',(n,R,all)=>near(R.f_low.f/1e3,22,.3)&&all.every(x=>x.f>=R.f_low.f)],['index.html','볼륨을 100%로 돌리면 약 20.7kHz입니다',(n,R)=>near(Math.min(R.slow_p0.f,R.slow_p100.f)/1e3,20.7)],
      // 응답 시간이 항상 같으면 C1이 D2의 전압 가까이까지 방전된 뒤 다시 충전된다. D2의 전압은 전류 C1 × dV/dt에서 구한다. 꺼진 시간에 1mH의 전류가 줄어드는 양을 모터 전류와 비교한다
      ['index.html','이때도 0.5µs로 가정하면 약 19kHz이지만, Q1이 꺼지는 시간이 짧아 모터 전류는 1%도',(n,R,all,c,v)=>{const C=363e-12,t=c.set.td+.03e-6,w=1.93*.0257,bot=.04+w*Math.log(C*w/t/4.9e-9),on=(v.R1+1.2e5)*C*Math.log((v.V-.45-bot)/(v.V/3-.45))+t;return near(1e-3/(on+t),19,.5)&&5.3*t/c.set.LM/R.slow_p100.motor<.01}],
      // 겹친 조건 셋이 각각 정상 조건의 최솟값과 최댓값인지. 설명에 쓴 부품의 편차와도 맞춘다
      ['index.html','게이트 전압이 가장 낮은 조건(작은 C1과 볼륨 저항, 큰 R2, 4.75V, 0°C), 주파수가 가장 낮은 조건(큰 C1과 볼륨 저항, 4.75V, 0°C, 응답 시간 1µs), Q1의 발열이 가장 큰 조건(작은 C1과 볼륨 저항, 5Ω 모터, 볼륨 90%)',(n,R,all,c,v)=>{const s=k=>JSON.stringify(c.cases.find(x=>x[0]===k)[1]),eq=(k,o)=>s(k)===JSON.stringify(o);return all.every(x=>x.gate_max>=R.gate_low.gate_max&&x.q1_mW<=R.q1_hot.q1_mW)&&eq('gate_low',{C1:297e-12,VR1:8e4,P:.1,R2:105,V:4.75,T:0,td:.36e-6})&&eq('f_low',{C1:363e-12,VR1:1.2e5,P:.1,V:4.75,T:0,td:1e-6})&&eq('q1_hot',{C1:297e-12,VR1:8e4,P:.9,RM:5})}],
      ['index.html','한 번에 약 0.031ms',n=>near(1e3/n.f,.031,.001)],['index.html','C1의 표시가 331인지'],['index.html','<code>100Ω × 5.5nF</code> = 0.55µs',(n,R,all,c,v)=>near(v.R2*5.5e-3,.55,.001)],
      ['index.html','약 2.9~4.6µs이고',(n,R)=>near(R.fast_p10.duty/R.fast_p10.f*1e6,2.9)&&near(R.slow_p10.duty/R.slow_p10.f*1e6,4.6)],['index.html','<code>(5 − 1.3) ÷ 100</code> = 37mA 이하이고',(n,R,all,c,v)=>near((v.V-1.3)/v.R2*1e3,37)&&all.every(x=>x.out_mA<37)],
      ['index.html','드레인 전압이 약 14V까지 오르고, C3까지 빼면 Q1의 정격인 55V',(n,R)=>near(R.no_d3.drain_max,14,.5)&&near(R.no_d3_c3.drain_max,55,1)],['index.html','주파수가 25~38kHz로 달라집니다. C1과 볼륨 저항의 오차까지 겹치면 약 16kHz까지',(n,R)=>near(R.cont_high.f/1e3,25,.5)&&near(R.cont_low.f/1e3,38,.5)&&near(R.cont_slow.f/1e3,16,.5)],
      ['index.html','F1의 저항 0.2Ω',(n,R,all,c)=>c.set.RF===.2],['index.html','0.1V 근처에서 3.7V 근처',(n,R)=>R.p0.out_avg<.15&&near(R.p100.out_avg,3.7)],['parts.js','"0.1~3.7V"'],['practice.js','약 0.1V에서 3.7V까지'],
      ['lessons.js','32.7kHz가 나옵니다',n=>near(n.f/1e3,32.7)],['lessons.js','330pF</code> = 31.4µs, 주파수는 약 31.9kHz',(n,R,all,c,v)=>near(1e6/c.formula(v),31.4)&&near(c.formula(v)/1e3,31.9)],['lessons.js','무시하면 43kHz로',(n,R,all,c,v)=>near(1e-3/(Math.LN2*(v.R1+v.VR1)*v.C1),43,.5)],['lessons.js','0.3 × 16µs ÷ 220µF</code> = 0.02V',(n,R,all,c,v)=>near(5e5/c.formula(v),16,.5)&&near(.3*16e-6/v.C4,.02,.005)],['lessons.js','약 1.3V 낮은 3.7V이므로 비율이 50%이면 약 1.8V',n=>near(n.gate_max,3.7)&&near(n.out_avg,1.8)],
      ['lessons.js','× 32.7kHz</code> = 약 46mW',(n,R,all,c,v)=>near(.5*v.C3*5.3**2*32.7e3*1e3,46,.5)&&near(n.drain_max,5.3)],['lessons.js','전체 발열은 약 0.06W이고 발열이 가장 큰 조건에서도 약 0.15W',(n,R,all)=>near(n.q1_mW,60,5)&&near(Math.max(...all.map(x=>x.q1_mW)),150,5)],['lessons.js','약 0.3V를 더한 5.3V',n=>near(n.drain_max,5.3)]],
    alive:'out_avg',supply:'V5',show:x=>`${(x.f/1e3).toFixed(2)}kHz, 켜진 비율 ${(x.duty*100).toFixed(1)}%, 출력 평균 ${x.out_avg.toFixed(2)}V, 게이트 ${x.gate_min.toFixed(2)}~${x.gate_max.toFixed(2)}V, 드레인 ${x.drain_min.toFixed(3)}~${x.drain_max.toFixed(2)}V, Q1 ${x.q1_mW.toFixed(0)}mW 최대 ${x.q1_pk.toFixed(2)}A, 모터 ${(x.motor*1e3).toFixed(0)}mA, 555 출력 ${x.out_mA.toFixed(0)}mA`,
    blind:[[/^C[45]/,'USB 전원과 케이블의 인덕턴스를 넣지 않으므로 전원 커패시터의 효과가 나타나지 않음'],[/^C3/,'모터의 브러시에서 생기는 잡음을 넣지 않으므로 잡음을 줄이는 효과가 나타나지 않음'],[/^R3/,'555의 신호가 있는 동안에는 영향이 없고, 신호가 빠졌을 때 게이트를 0V로 내리는 역할이라 이 조건에서는 나타나지 않음'],
      [/^C1\.2 → V5/,'5V와 GND는 교류로 같은 점이라 발진이 같음'],[/^C2/,'기준 전압에 섞이는 잡음을 넣지 않으므로 효과가 나타나지 않음']],
  },
  // 펜을 낮은 도부터 차례로 12.5ms씩 대고 마지막에 뗀다. f, f2~f8은 건반 여덟 개의 주파수다. RVS는 RV1의 저항이다. 정하지 않은 조건에서는 만드는 사람이 조율하는 것처럼 높은 도가 낮은 도의 두 배가 되는 값을 식(expect)으로 구한다. VOL은 볼륨의 위치
  'organ':{
    model:['NE555'],set:{V:6,T:25,VOL:1,td:.42e-6,RA:5e3},
    derive(v){if(v.RVS)return;let a=0,b=v.RV1;for(let i=0;i<40;i++){v.RVS=(a+b)/2;if(this.expect(v,7)>2*this.expect(v,0))a=v.RVS;else b=v.RVS}v.RVS=Math.round(v.RVS)},
    models:()=>[NE555,'.model PEN SW(VT=0.5 VH=0.1 RON=0.1 ROFF=1G)'],
    part:{
      U1:(p,v)=>[`XU1 ${[1,2,3,4,5,6,7,8].map(p).join(' ')} NE555 td=${v.td} ra=${v.RA}`],
      RV1:(p,v)=>[`* tuning trimmer: ${v.RVS} of ${v.RV1}`,`RRVA ${p(1)} ${p(2)} {${v.RV1}-${v.RVS}}`,`RRVB ${p(2)} ${p(3)} ${v.RVS}`],
      PEN1:p=>['* the pen touches the keys one after another, then is lifted',`RPEN ${p(1)} PEN 0.01`],
      KB1:p=>[1,2,3,4,5,6,7,8].flatMap(k=>[`VK${k} K${k} 0 PULSE(0 1 ${(k-1)*14+1}m 1u 1u 12.5m)`,`SK${k} PEN ${p(k)} K${k} 0 PEN`]),
      VR1:(p,v)=>[`RVRA ${p(1)} ${p(2)} {${v.VR1}*${v.VOL}}`,`RVRB ${p(2)} ${p(3)} {${v.VR1}*${1-v.VOL}+1}`],
      U2:p=>['* LM386: only the 50k input resistance. The amplifier is not simulated',`RU2 ${p(3)} ${p(2)} 50k`,`RU2S ${p(6)} ${p(4)} 1.5k`,`BU2 ${p(5)} ${p(4)} V=V(${p(6)},${p(4)})/2`],
      SP1:p=>[`RSP1 ${p('+')} ${p('-')} 8`],BT1:(p,v)=>[`VBT1 ${p('+')} ${p('-')} PWL(0 0 100u ${v.V})`],SW1:null,
    },
    cards:v=>['.options method=gear','.tran 20u 135m 0 20u',...[1,2,3,4,5,6,7,8].flatMap(k=>{const a=(k-1)*14+5;return[`* key ${k}: 2 periods of the timing capacitor, then the NE555 state`,`.meas tran t${k} TRIG v(THR) VAL=${v.V/2} TD=${a}m RISE=1 TARG v(THR) VAL=${v.V/2} TD=${a}m RISE=3`,...(k===1||k===8?[`.meas tran on${k} WHEN v(xu1.q)=0.5 TD=${a}m RISE=1`,`.meas tran off${k} WHEN v(xu1.q)=0.5 TD=${a}m FALL=1`,`.meas tran s${k} PP v(WIPER) FROM=${a}m TO=${a+8}m`]:[])]}),
      '* output while a key is pressed and after the pen is lifted at 111.5 ms','.meas tran out_max MAX v(OUT) FROM=5m TO=13m','.meas tran out_min MIN v(OUT) FROM=5m TO=13m','.meas tran dis_min MIN v(DIS) FROM=103m TO=111m','.meas tran s_avg AVG v(WIPER) FROM=5m TO=111m','.meas tran lift PP v(THR) FROM=113m TO=135m'],
    result:m=>{const f=[1,2,3,4,5,6,7,8].map(k=>2/m['t'+k]),ct=(a,b)=>1200*Math.log2(a/b),duty=k=>{const T=m['t'+k]/2;return((m['off'+k]-m['on'+k])%T+T)%T/T},ET=[0,200,400,500,700,900,1100,1200],c=f.map((x,i)=>ct(x,f[0])-ET[i]);
      return{f:f[0],...Object.fromEntries(f.slice(1).map((x,i)=>['f'+(i+2),x])),...Object.fromEntries(c.slice(1).map((x,i)=>['c'+(i+2),x])),worst:Math.max(...c.map(Math.abs)),pitch:ct(f[0],523.251),duty:duty(1),duty8:duty(8),out_max:m.out_max,out_min:m.out_min,dis_min:m.dis_min,sig:m.s1,sig8:m.s8,sig_dc:m.s_avg,lift:m.lift}},
    brief:{cards:['.options method=gear','.tran 50n 1.4m 0 50n','.meas tran t_brief TRIG v(THR) VAL=3 TD=1.2m RISE=1 TARG v(THR) VAL=3 TD=1.2m RISE=11'],lo:480,hi:1080},
    // 페이지에 쓴 식으로 계산한 낮은 도의 주파수. RB는 건반 저항, R9, RV1의 합
    rb:(v,k)=>[v.R2,v.R3,v.R4,v.R5,v.R6,v.R7,v.R8].slice(k).reduce((a,b)=>a+b,0)+v.R9+v.RVS,
    formula(v){return 1/(Math.LN2*(v.R1+2*this.rb(v,0))*v.C1)},
    // 시뮬레이션과 따로 계산한 값: 방전 트랜지스터의 전압과 NE555의 응답 시간을 넣는다
    expect(v,k){const A=(v.R1+this.rb(v,k))*v.C1,B=this.rb(v,k)*v.C1,hi=v.V*1e4/(v.RA+1e4),lo=hi/2,vd=.03+12*(v.V/v.R1)*1.05,td=v.td+.03e-6,top=v.V-(v.V-hi)*Math.exp(-td/A),bot=vd+(lo-vd)*Math.exp(-td/B);return 1/(A*Math.log((v.V-bot)/(v.V-hi))+B*Math.log((top-vd)/(lo-vd))+2*td)},
    cases:[
      ['nominal',{}],
      ['c_low',{C1:47e-9*.95}],['c_high',{C1:47e-9*1.05}],
      ['v4.8',{V:4.8}],['v6.4',{V:6.4}],['t0',{T:0,td:.36e-6}],['t40',{T:40,td:.48e-6}],['td0.2',{td:.2e-6}],['td1',{td:1e-6}],
      ['r1_low',{R1:950}],['r1_high',{R1:1050}],
      // 저항 하나의 편차, 조율하지 않은 상태, NE555의 판정 전압이 데이터시트의 한계(5V에서 2.6V와 4V)일 때
      ['r2_high',{R2:3465,RVS:4189},'limit'],['rv5.2k',{RVS:5200},'limit'],['cont_low',{RA:9231},'limit'],['cont_high',{RA:2500},'limit']],
    tuned(v){const w={...v,RVS:0};this.derive(w);return w.RVS===v.RVS},
    judge(x,v){const e=[],is=(ok,t)=>ok||e.push(t);
      if(!(x.f>0))return['낮은 도가 나지 않음'];
      for(let k=0;k<8;k++){const f=k?x['f'+(k+1)]:x.f,E=this.expect(v,k);is(ratio(f,E)<.01,`건반 ${k+1}의 주파수 ${f.toFixed(1)}Hz와 따로 계산한 값 ${E.toFixed(1)}Hz의 차이가 1%를 넘음`)}
      const std=v.RA===5e3&&v.R2===3300&&this.tuned(v);
      if(std){is(Math.abs(x.c8)<2,`낮은 도와 높은 도의 간격이 한 옥타브에서 ${x.c8.toFixed(1)}센트 벗어남`);is(x.worst<14.5,`음 간격의 오차 ${x.worst.toFixed(1)}센트가 약 14센트를 넘음`);is(near(x.pitch,1200*Math.log2(47e-9/v.C1)-40,5),`낮은 도가 기준보다 ${x.pitch.toFixed(0)}센트 벗어남`)}
      is(near(x.duty,.5,.02)&&near(x.duty8,.5,.02)||v.RA!==5e3,'켜진 시간과 꺼진 시간의 비율이 다름');
      is(x.sig/v.V>.06&&x.sig/v.V<.072&&x.sig8/v.V<.062&&Math.abs(x.sig_dc)<.1,`볼륨에 전달되는 신호 ${x.sig.toFixed(2)}V, ${x.sig8.toFixed(2)}V, 평균 ${x.sig_dc.toFixed(2)}V가 설명과 다름`);is(x.out_max>v.V-1.5&&x.out_min<.1,'555의 출력 전압이 설명과 다름');
      is(x.lift<.5,'펜을 떼도 발진이 멈추지 않음');
      return e},
    says:[['index.html','약 14센트 이내입니다',(n,R,all)=>all.every(x=>x.worst<14.5)],['index.html','약 14센트 이내</td>'],
      ['index.html','약 2%(36센트) 낮습니다',(n,R,all,c,v)=>near(1200*Math.log2(n.f/c.formula(v)),-36,1)&&near(1200*Math.log2(n.f8/(1/(Math.LN2*(v.R1+2*c.rb(v,7))*v.C1))),-36,1.5)],['index.html','전압이 약 0.11V에 머뭅니다',n=>near(n.dis_min,.11,.01)],
      ['index.html','방전 시간이 약 4% 길어집니다',(n,R,all,c,v)=>near(Math.log((v.V*2/3-n.dis_min)/(v.V/3-n.dis_min))/Math.LN2,1.04,.005)],['index.html','영향은 약 0.1%입니다',(n,R,all,c,v)=>[0,7].every(k=>near(1-c.expect(v,k)/c.expect({...v,td:-.03e-6},k),.001,.0006))],
      ['index.html','약 40센트 낮으므로 용량이 47nF보다 2%쯤 작은',n=>near(n.pitch,-40,1)&&near(1-2**(n.pitch/1200),.02,.005)],['index.html','(약 4.2kΩ), 25°C, 전원 6V, 볼륨 최대',(n,R,all,c,v)=>near(v.RVS,4200,50)&&c.set.T===25&&c.set.V===6&&c.set.VOL===1],['parts.js','약 4.2kΩ에서 맞습니다',(n,R,all,c,v)=>near(v.RVS,4200,50)],
      ['index.html','C1 ±5%, R1 ±5%, 0~40°C, 전원 4.8~6.4V, NE555의 응답 시간 0.2~1µs',(n,R,all,c,v)=>swept(c,[['C1',v.C1*.95,v.C1*1.05],['R1',950,1050],['T',0,40],['V',4.8,6.4],['td',.2e-6,1e-6]])],
      ['index.html','약 400~620Hz로 크게 달라지지만, RV1을 다시 맞추면 음 간격의 오차는 약 14센트',(n,R)=>near(R.cont_high.f,400,5)&&near(R.cont_low.f,620,5)&&[R.cont_low,R.cont_high].every(x=>near(x.worst,14,.5))],
      ['lessons.js','1,023Hz가 나옵니다',n=>near(n.f8,1023,1.5)],['lessons.js','약 0.11V에 머물러',n=>near(n.dis_min,.11,.01)],['lessons.js','0V와 약 5V를 오갑니다',n=>near(n.out_max,5,.1)&&n.out_min<.1],['parts.js','0V와 약 5V를 오가는',n=>near(n.out_max,5,.1)],['lessons.js','약 0.38V입니다',n=>near(n.sig,.38,.03)],
      ['lessons.js','약 50~51%여서',n=>near(n.duty,.5,.01)&&near(n.duty8,.51,.01)],['lessons.js','가장 큰 오차는 시의 −14센트',n=>near(n.c7,-14,.5)&&near(n.worst,14,.5)],['lessons.js','낮은 도가 약 10센트 낮아집니다',(n,R)=>near(n.pitch-R.r2_high.pitch,10,1)],['lessons.js','1,144센트로 좁아집니다',(n,R)=>near(1200+R['rv5.2k'].c8,1144,2)],
      ['lessons.js','건전지가 소모되어도 주파수는 거의 그대로',(n,R)=>Math.abs(R['v4.8'].pitch-R['v6.4'].pitch)<5]],
    alive:'out_max',supply:'V6',show:(x,v)=>`${[x.f,x.f2,x.f3,x.f4,x.f5,x.f6,x.f7,x.f8].map(f=>f.toFixed(1)).join(' ')}Hz, RV1 ${v.RVS}Ω, 음정 오차 ${[2,3,4,5,6,7,8].map(k=>x['c'+k].toFixed(1)).join(' ')}센트, 낮은 도 ${x.pitch.toFixed(1)}센트, 켜진 비율 ${(x.duty*100).toFixed(1)}~${(x.duty8*100).toFixed(1)}%, 출력 ${x.out_min.toFixed(2)}~${x.out_max.toFixed(2)}V, 7번 핀 ${x.dis_min.toFixed(2)}V, 볼륨 ${x.sig.toFixed(2)}~${x.sig8.toFixed(2)}V, 펜을 뗀 뒤 ${x.lift.toFixed(3)}V`,
    blind:[[/^(C[56]|R11)/,'LM386을 입력 저항으로만 나타내므로 앰프의 출력 쪽은 계산하지 않음'],[/^C[78]/,'건전지를 내부 저항이 없는 전원으로 계산하므로 전원 커패시터의 효과가 나타나지 않음'],
      [/^C[14]\.2 → V6/,'6V와 GND는 교류로 같은 점이라 동작이 같음'],[/^C2/,'기준 전압에 섞이는 잡음을 넣지 않으므로 효과가 나타나지 않음']],
  },
};

// ── 넷리스트 ──
const UNIT={M:1e6,k:1e3,m:1e-3,'µ':1e-6,n:1e-9,p:1e-12},num=s=>{const m=s?.match(/([\d.]+)\s*([Mkmµnp]?)(?:Ω|F|H)/);return m&&+(m[1]*(UNIT[m[2]]||1)).toPrecision(6)};
const eng=x=>{if(typeof x!=='number'||!x)return x;const[k,u]=[[1e6,'Meg'],[1e3,'k'],[1,''],[1e-3,'m'],[1e-6,'u'],[1e-9,'n'],[1e-12,'p']].find(([k])=>Math.abs(x)>=k*.9999)||[1e-12,'p'];return+(x/k).toPrecision(5)+u};
const load=(d,c)=>new Function('document','module',['assets/diagram.js',...(c.js||['parts.js']).map(f=>d+'/'+f)].map(read).join('\n')+'\nreturn{PARTS,NETS}')({getElementById:()=>({})},undefined);
// 조건 하나의 넷리스트. 노드 이름은 연결 정보의 이름이고 GND는 0이다. drop은 뺄 부품, move는 [핀, 옮겨 연결할 신호]
function netlist(d,c,M,set={},{drop,move}={},cards=c.cards){
  const N={};for(const n in M.NETS)for(const p of M.NETS[n])N[p]=n==='GND'?'0':n;if(move)N[move[0]]=move[1]==='GND'?'0':move[1];
  const v={...c.set},used=new Set,out=[];for(const p of M.PARTS)if(/^([RCL]|VR|RV)\d+$/.test(p.ref))v[p.ref]=num(p.s);Object.assign(v,set);c.derive?.(v);const w=Object.fromEntries(Object.entries(v).map(([k,x])=>[k,/^([RCL]|VR)\w+$/.test(k)?eng(x):x]));
  for(const{ref:r,n}of M.PARTS){if(r==='공통'||c.part[r]===null)continue;
    const p=k=>{const q=r+'.'+k;if(!(q in N))throw Error(`${d}: 연결 정보에 없는 핀 ${q}`);used.add(q);return N[q]};let l;
    if(c.part[r])l=c.part[r](p,w);
    else if(/^R\d/.test(r))l=[`${r} ${p(1)} ${p(2)} ${w[r]}`];
    else if(/^C\d/.test(r)){const[a,b]=r+'.+'in N?['+','-']:[1,2];l=[`${r} ${p(a)} ${p(b)} ${w[r]}`]}
    else if(/^D\d/.test(r))l=[`${r} ${p('A')} ${p('K')} D${M.PARTS.find(q=>q.ref===r).s}`];
    else if(/^Q\d/.test(r))l=[`${r} ${p('C')} ${p('B')} ${p('E')} ${M.PARTS.find(q=>q.ref===r).s.split(' ')[0]}`];
    else throw Error(`${d}: 넷리스트로 만들 방법이 없는 부품 ${r}`);
    if(l.some(x=>/undefined|NaN/.test(x)))throw Error(`${d}: ${r}의 값을 읽지 못함`);if(![drop].flat().includes(r))out.push(...l)}
  const miss=Object.keys(N).filter(q=>!used.has(q));if(miss.length)throw Error(`${d}: 넷리스트에 빠진 핀 ${miss}`);
  return{v,text:[`* ${d}: generated from the wiring data by tools/spice-check.mjs, do not edit`,`* run: ngspice -b ${d}.cir`,...c.models(w),...out,`.temp ${w.T}`,...(typeof cards==='function'?cards(v):cards),'.end',''].join('\n')};
}

// ── 실행 ── 컴퓨터가 느려지지 않게 CPU 코어 수의 절반까지만 동시에 실행한다
let live=0;const queue=[];
const next=()=>{while(live<JOBS&&queue.length){live++;queue.shift()()}};
const spice=(text,limit=60)=>new Promise((done,fail)=>{queue.push(()=>{
  const p=spawn(NG,['-b'],{cwd:os.tmpdir(),timeout:limit*1e3});let o='';const end=()=>{live--;next()};
  p.stdout.on('data',b=>o+=b);p.stderr.on('data',b=>o+=b);p.stdin.on('error',()=>{});p.on('error',e=>{end();fail(e)});
  p.on('close',(code,sig)=>{end();if(sig)return fail(Error(`ngspice가 ${limit}초 안에 끝나지 않음`));const m={};for(const[,k,x]of o.matchAll(/^(\w+)\s+=\s+([-+\d.e]+)/gm))m[k]=+x;m.log=o;done(m)});p.stdin.end(text)});next()});
const pick=m=>Object.fromEntries(Object.entries(m).filter(([,x])=>Number.isFinite(x)).map(([k,x])=>[k,+x.toPrecision(5)]));
// 측정이 하나도 없으면 회로가 멈춘 것이 아니고 해석이 실패한 것이다
async function run(d,c,M,set,change,limit){const{v,text}=netlist(d,c,M,set,change),m=await spice(text,limit);if(!Number.isFinite(m[c.alive]))return{v,text,x:{},err:['해석이 실패함\n'+m.log.trim().split('\n').slice(-5).join('\n')],crash:true};const x=c.result(m,v),gap=x.f>0?Object.keys(x).filter(k=>!Number.isFinite(x[k])):[];return{v,text,x:pick(x),err:gap.length?['측정하지 못한 값 '+gap]:c.judge(x,v),crash:gap.length>0}}

const args=process.argv.slice(2),want=args.filter(a=>a[0]!=='-').map(a=>a.replace(/\/$/,''));let bad=0;const t0=Date.now();
const ok=(n,l)=>{if(l.length)bad++;console.log((l.length?'FAIL ':'ok   ')+n+l.map(x=>'\n  '+x).join(''))};
let version;try{version=(await new Promise((d,f)=>{const p=spawn(NG,['-v']);let o='';p.stdout.on('data',b=>o+=b);p.on('error',f);p.on('close',()=>d(o))})).match(/ngspice-(\S+)/)?.[1]}catch{console.log(`FAIL ngspice를 실행할 수 없음 (${NG}). sudo apt install ngspice로 설치하거나 NGSPICE=경로로 지정하세요.`);process.exit(1)}

const list=want.length?want:Object.keys(PRODUCT);
for(const n of Object.keys(MODEL).filter(n=>list.some(d=>PRODUCT[d]?.model.includes(n)))){const[deck,B]=MODEL[n],m=await spice(deck());ok(`${n} 모델 = 데이터시트 (${Object.keys(B).map(k=>k+' '+(+m[k]?.toPrecision(3))).join(', ')})`,Object.entries(B).filter(([k,[a,r]])=>!(a?ratio(m[k],a)<=r:Math.abs(m[k])<=r)).map(([k,[a]])=>`${k} ${m[k]}, 데이터시트 ${a}`))}

for(const d of list){
  const c=PRODUCT[d];if(!c){ok(d+' 점검 항목이 없음',['PRODUCT에 추가하세요']);continue}
  const M=load(d,c);
  if(args.includes('--mutate')){
    // 부품을 하나씩 빼고, 다리를 하나씩 GND와 전원에 잘못 연결한다. 기준 조건의 판정이 실패해야 한다
    const good=await run(d,c,M,{});if(good.err.length){ok(`${d} 기준 조건`,[...good.err,'기준 조건이 실패하면 변경을 찾았는지 판정할 수 없음']);continue}
    const refs=M.PARTS.map(p=>p.ref).filter(r=>/^([RCLQD]|VR|RV)\d/.test(r)),jobs=[...refs.map(r=>[`${r} 제거`,{drop:r}]),
      ...Object.entries(M.NETS).flatMap(([n,g])=>g.filter(p=>refs.includes(p.split('.')[0])).flatMap(p=>['GND',c.supply].filter(t=>t!==n).map(t=>[`${p} → ${t}`,{move:[p,t]}])))];
    // 전원 단락처럼 해석이 끝나지 않는 변경은 10초에 멈추고 따로 표시한다
    const lost=[],R=await Promise.all(jobs.map(async([n,ch])=>{const x=await run(d,c,M,{},ch,10).catch(async e=>{
      // 타이밍 커패시터가 없으면 주파수가 수백 kHz가 되어 계산이 오래 걸린다. 처음의 짧은 구간에서 주파수만 구해 판정한다
      const b=c.brief,T=b&&(await spice(netlist(d,c,M,{},ch,b.cards).text,10).catch(()=>({}))).t_brief,f=10/T;return f>0?{err:f<b.lo||f>b.hi?[`주파수 ${f.toFixed(0)}Hz`]:[]}:{err:[e.message],crash:true}});if(x.crash)lost.push(n);return[n,x.err.length>0]})),why=n=>c.blind.find(([re])=>re.test(n))?.[1],miss=R.filter(r=>!r[1]).map(r=>r[0]);
    ok(`${d} 바꾼 곳 ${R.length}개 가운데 찾은 것 ${R.length-miss.length}개`,miss.filter(n=>!why(n)).map(n=>'찾지 못함: '+n));
    if(lost.length)console.log(`     찾은 것 가운데 판정이 아니라 해석의 실패로 드러난 것: ${lost.join(', ')}`);
    for(const[re,w]of c.blind){const l=miss.filter(n=>re.test(n));if(l.length)console.log(`     시뮬레이션으로 찾을 수 없음. ${w}: ${l.join(', ')}`);else ok(`${d} blind의 ${re}`,['해당하는 변경이 없음'])}
    continue}
  const R=await Promise.all(c.cases.map(async([n,set,kind,change])=>({n,set,kind,change,stop:kind==='stop',...await run(d,c,M,set,change)})));
  for(const r of R){const e=r.change?r.crash?r.err:r.err.length?[]:['부품을 뺀 조건인데 잘못을 찾지 못함']:r.stop?(r.crash?r.err:r.x.f>0?['발진이 멈춰야 하는 조건에서 발진함']:[]):r.err;ok(`${d} ${r.n.padEnd(14)} ${r.x.f>0===!r.stop&&!r.crash?c.show(r.x,r.v):JSON.stringify(r.x)}`,e)}
  // 페이지에 쓴 숫자와, 결과에서 읽어 표시하는 값(data-spice)
  const X=Object.fromEntries(R.map(r=>[r.n,r.x])),v0=netlist(d,c,M).v,all=R.filter(r=>!r.kind).map(r=>r.x),J={formula:c.formula(v0),cases:R.map(r=>({id:r.n,limit:!!r.kind,x:r.x}))};
  ok(`${d} 페이지에 쓴 숫자 = 결과 (${c.says.length}곳)`,c.says.flatMap(([f,t,is])=>!read(`${d}/${f}`).includes(t)?[`${f}에 없는 문구 '${t}'`]:is&&!is(X.nominal,X,all,c,v0)?[`${f}의 '${t}'가 결과와 다름`]:[]));
  const spec=[...read(d+'/index.html').matchAll(/data-spice="([^"]*)"/g)].map(m=>m[1]);ok(`${d} 결과에서 읽는 값 ${spec.length}개`,spec.flatMap(s=>{try{spiceValue(J,s);return[]}catch(e){return[e.message]}}));
  // 저장한 넷리스트와 결과가 지금의 회로에서 나온 것인지
  const base=R.find(r=>!Object.keys(r.set).length),cir=`${d}/${d}.cir`,json=`${d}/spice.json`,data={ngspice:version,formula:+c.formula(base.v).toPrecision(5),cases:R.map(({n,set,kind,change,x})=>({id:n,set,...change,...(kind&&{limit:true}),x}))};
  if(args.includes('--write')){if(bad){console.log('실패가 있어 저장하지 않음');continue}fs.writeFileSync(path.join(root,cir),base.text);fs.writeFileSync(path.join(root,json),`{"ngspice":"${version}","formula":${data.formula},"cases":[\n${data.cases.map(x=>JSON.stringify(x)).join(',\n')}\n]}\n`);console.log(`저장함 ${cir}, ${json}`)}
  const has=f=>fs.existsSync(path.join(root,f)),old=has(json)?JSON.parse(read(json)):null,hint=' (--write로 다시 만들기)';
  ok(`${d} 저장한 넷리스트 = 연결 정보`,has(cir)&&read(cir)===base.text?[]:[cir+'이 다르거나 없음'+hint]);
  // ngspice의 버전에 따라 끝자리가 다를 수 있으므로 1% 또는 0.02까지는 같은 것으로 본다
  const same=(a,b)=>Math.abs(a-b)<=Math.max(.02,Math.abs(b)*.01),shape=o=>JSON.stringify(o?.cases.map(({id,set,drop,limit,x})=>[id,set,drop,limit,Object.keys(x)]));
  ok(`${d} 저장한 결과 = 지금의 결과`,!old||shape(old)!==shape(data)?[json+'의 조건이 다르거나 없음'+hint]:data.cases.flatMap((r,i)=>Object.keys(r.x).filter(k=>!same(old.cases[i].x[k],r.x[k])).map(k=>`${r.id} ${k}: 저장 ${old.cases[i].x[k]}, 지금 ${r.x[k]}`+hint)));
}
console.log(`${bad?`실패 ${bad}건`:'모두 통과'} (${((Date.now()-t0)/1e3).toFixed(1)}초)`);process.exit(bad?1:0);
