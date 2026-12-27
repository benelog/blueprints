// 아날로그 회로가 설명대로 동작하는지 ngspice로 점검한다. 1분 안에 끝난다. 실패가 있으면 종료 코드가 1이다.
//   node tools/spice-check.mjs                    모든 제품
//   node tools/spice-check.mjs metal-detector     이름을 준 폴더만
//   node tools/spice-check.mjs --write            넷리스트(<폴더>.cir)와 결과(spice.json)를 제품 폴더에 저장한다
//   node tools/spice-check.mjs --mutate           부품을 빼거나 다리를 전원에 잘못 연결했을 때 점검이 실패하는지 확인한다
// ngspice는 sudo apt install ngspice로 설치한다. 다른 곳에 있으면 NGSPICE=경로로 지정한다. 사이트를 만들 때는 필요하지 않다.
// 넷리스트는 제품의 연결 정보(NETS)와 부품값(PARTS)에서 만든다. 저장한 파일은 고치지 말고 --write로 다시 만든다.
// 연결 정보가 회로도, 배선도와 같은지는 circuit-check.mjs가 확인한다.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn} from 'node:child_process';
import {root,read} from './circuit.mjs';
const NG=process.env.NGSPICE||'ngspice',JOBS=Math.max(1,os.availableParallelism()>>1);

// ── 부품 모델 ──
// BC547B: onsemi 데이터시트(BC546/D Rev. 8)의 25°C 대표값에 맞춘 Gummel-Poon 모델. 제조사의 모델 파일은 재배포가 제한되어 쓰지 않는다.
// 데이터시트에 없는 값은 가정이다: VAF(얼리 전압), BR, NE, XTB, 접합의 기울기. hFE는 2mA에서의 증폭도이고, 바꾸면 모든 전류에서 같은 비율로 바뀐다
const bc547=(hFE=290)=>{const k=hFE/290,n=x=>+x.toPrecision(4);return`.model BC547B NPN(IS=1.65e-14 BF=${n(338*k)} IKF=0.115 ISE=${n(5.7e-14/k)} NE=1.5 VAF=70 BR=1.5 RB=10 RC=1 RE=0.1 CJE=11.9p VJE=0.7 MJE=0.33 CJC=4.4p VJC=0.6 MJC=0.33 TF=0.45n TR=50n XTB=1.5)`};
// 모델을 데이터시트의 시험 조건에서 확인한다: 측정 이름 → [대표값, 허용 비율]. VBE의 데이터시트 범위는 0.55~0.7V
const BJT={h10u:[150,.15],h2m:[290,.03],h100m:[180,.15],vbe:[.625,.12],sat10:[.09,.3],sat100:[.2,.3],ft:[300,.15]};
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

// ── 제품별 설정 ──
//   js      연결 정보와 부품을 읽을 파일(기본 parts.js)
//   part    부품 목록의 값만으로 만들 수 없는 부품: (핀 이름 → 노드, 조건) → 넷리스트의 줄. null은 회로에 전기로 연결되지 않은 부품
//   set     조건의 기준값. 부품값은 부품 기호로 바꾼다
//   cards   해석과 측정(.tran, .meas)
//   cases   [이름, 기준에서 바꿀 값, 종류]. 'limit'은 정상 범위 밖에서 한계를 찾는 조건, 'stop'은 그 가운데 동작하지 않아야 하는 조건
//   alive   회로가 멈춰도 나오는 측정값. 없으면 해석이 실패한 것이다
//   show    화면에 보여 줄 한 줄. supply는 --mutate에서 잘못 연결할 전원
//   judge   측정값의 잘못을 목록으로 돌려준다. x는 측정값, v는 부품값과 조건
//   says    페이지에 쓴 숫자: [파일, 문구, 문구가 결과와 맞는지]. 함수가 없으면 judge가 근거로 삼은 문구다. n은 기준 조건, R은 조건의 이름 → 측정값, all은 정상 조건
//   blind   --mutate에서 찾지 못하는 것이 당연한 변경과 이유
const spiceValue=new Function(read('assets/spice.js')+';return spiceValue')();
const ratio=(a,b)=>Math.abs(a/b-1),near=(x,y,e=.05)=>Math.abs(x-y)<=e+1e-9;
const PRODUCT={
  'metal-detector':{
    set:{V:3.3,T:25,hFE:290,RL:2},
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
};

// ── 넷리스트 ──
const UNIT={M:1e6,k:1e3,m:1e-3,'µ':1e-6,n:1e-9,p:1e-12},num=s=>{const m=s?.match(/([\d.]+)\s*([Mkmµnp]?)(?:Ω|F|H)/);return m&&+(m[1]*(UNIT[m[2]]||1)).toPrecision(6)};
const eng=x=>{if(typeof x!=='number'||!x)return x;const[k,u]=[[1e6,'Meg'],[1e3,'k'],[1,''],[1e-3,'m'],[1e-6,'u'],[1e-9,'n'],[1e-12,'p']].find(([k])=>Math.abs(x)>=k*.9999)||[1e-12,'p'];return+(x/k).toPrecision(5)+u};
const load=(d,c)=>new Function('document','module',['assets/diagram.js',...(c.js||['parts.js']).map(f=>d+'/'+f)].map(read).join('\n')+'\nreturn{PARTS,NETS}')({getElementById:()=>({})},undefined);
// 조건 하나의 넷리스트. 노드 이름은 연결 정보의 이름이고 GND는 0이다. drop은 뺄 부품, move는 [핀, 옮겨 연결할 신호]
function netlist(d,c,M,set={},{drop,move}={}){
  const N={};for(const n in M.NETS)for(const p of M.NETS[n])N[p]=n==='GND'?'0':n;if(move)N[move[0]]=move[1]==='GND'?'0':move[1];
  const v={...c.set},used=new Set,out=[];for(const p of M.PARTS)if(/^[RCL]\d+$/.test(p.ref))v[p.ref]=num(p.s);Object.assign(v,set);const w=Object.fromEntries(Object.entries(v).map(([k,x])=>[k,/^[RCL]\w+$/.test(k)?eng(x):x]));
  for(const{ref:r,n}of M.PARTS){if(r==='공통'||c.part[r]===null)continue;
    const p=k=>{const q=r+'.'+k;if(!(q in N))throw Error(`${d}: 연결 정보에 없는 핀 ${q}`);used.add(q);return N[q]};let l;
    if(c.part[r])l=c.part[r](p,w);
    else if(/^R\d/.test(r))l=[`${r} ${p(1)} ${p(2)} ${w[r]}`];
    else if(/^C\d/.test(r)){const[a,b]=r+'.+'in N?['+','-']:[1,2];l=[`${r} ${p(a)} ${p(b)} ${w[r]}`]}
    else if(/^Q\d/.test(r))l=[`${r} ${p('C')} ${p('B')} ${p('E')} ${M.PARTS.find(q=>q.ref===r).s.split(' ')[0]}`];
    else throw Error(`${d}: 넷리스트로 만들 방법이 없는 부품 ${r}`);
    if(l.some(x=>/undefined|NaN/.test(x)))throw Error(`${d}: ${r}의 값을 읽지 못함`);if(r!==drop)out.push(...l)}
  const miss=Object.keys(N).filter(q=>!used.has(q));if(miss.length)throw Error(`${d}: 넷리스트에 빠진 핀 ${miss}`);
  return{v,text:[`* ${d}: generated from the wiring data by tools/spice-check.mjs, do not edit`,`* run: ngspice -b ${d}.cir`,...c.models(w),...out,`.temp ${w.T}`,...c.cards,'.end',''].join('\n')};
}

// ── 실행 ── 컴퓨터가 느려지지 않게 CPU 코어 수의 절반까지만 동시에 실행한다
let live=0;const queue=[];
const next=()=>{while(live<JOBS&&queue.length){live++;queue.shift()()}};
const spice=text=>new Promise((done,fail)=>{queue.push(()=>{
  const p=spawn(NG,['-b'],{cwd:os.tmpdir(),timeout:6e4});let o='';const end=()=>{live--;next()};
  p.stdout.on('data',b=>o+=b);p.stderr.on('data',b=>o+=b);p.stdin.on('error',()=>{});p.on('error',e=>{end();fail(e)});
  p.on('close',(code,sig)=>{end();if(sig)return fail(Error('ngspice가 60초 안에 끝나지 않음'));const m={};for(const[,k,x]of o.matchAll(/^(\w+)\s+=\s+([-+\d.e]+)/gm))m[k]=+x;m.log=o;done(m)});p.stdin.end(text)});next()});
const pick=m=>Object.fromEntries(Object.entries(m).filter(([,x])=>Number.isFinite(x)).map(([k,x])=>[k,+x.toPrecision(5)]));
// 측정이 하나도 없으면 회로가 멈춘 것이 아니고 해석이 실패한 것이다
async function run(d,c,M,set,change){const{v,text}=netlist(d,c,M,set,change),m=await spice(text);if(!Number.isFinite(m[c.alive]))return{v,text,x:{},err:['해석이 실패함\n'+m.log.trim().split('\n').slice(-5).join('\n')],crash:true};const x=c.result(m,v),gap=x.f>0?Object.keys(x).filter(k=>!Number.isFinite(x[k])):[];return{v,text,x:pick(x),err:gap.length?['측정하지 못한 값 '+gap]:c.judge(x,v),crash:gap.length>0}}

const args=process.argv.slice(2),want=args.filter(a=>a[0]!=='-').map(a=>a.replace(/\/$/,''));let bad=0;const t0=Date.now();
const ok=(n,l)=>{if(l.length)bad++;console.log((l.length?'FAIL ':'ok   ')+n+l.map(x=>'\n  '+x).join(''))};
let version;try{version=(await new Promise((d,f)=>{const p=spawn(NG,['-v']);let o='';p.stdout.on('data',b=>o+=b);p.on('error',f);p.on('close',()=>d(o))})).match(/ngspice-(\S+)/)?.[1]}catch{console.log(`FAIL ngspice를 실행할 수 없음 (${NG}). sudo apt install ngspice로 설치하거나 NGSPICE=경로로 지정하세요.`);process.exit(1)}

{const m=await spice(bjtDeck());ok(`BC547B 모델 = 데이터시트 (${Object.keys(BJT).map(k=>k+' '+(+m[k]?.toPrecision(3))).join(', ')})`,Object.entries(BJT).filter(([k,[a,r]])=>!(ratio(m[k],a)<=r)).map(([k,[a]])=>`${k} ${m[k]}, 데이터시트 ${a}`))}

for(const d of want.length?want:Object.keys(PRODUCT)){
  const c=PRODUCT[d];if(!c){ok(d+' 점검 항목이 없음',['PRODUCT에 추가하세요']);continue}
  const M=load(d,c);
  if(args.includes('--mutate')){
    // 부품을 하나씩 빼고, 다리를 하나씩 GND와 전원에 잘못 연결한다. 기준 조건의 판정이 실패해야 한다
    const good=await run(d,c,M,{});if(good.err.length){ok(`${d} 기준 조건`,[...good.err,'기준 조건이 실패하면 변경을 찾았는지 판정할 수 없음']);continue}
    const refs=M.PARTS.map(p=>p.ref).filter(r=>/^[RCLQ]\d/.test(r)),jobs=[...refs.map(r=>[`${r} 제거`,{drop:r}]),
      ...Object.entries(M.NETS).flatMap(([n,g])=>g.filter(p=>refs.includes(p.split('.')[0])).flatMap(p=>['GND',c.supply].filter(t=>t!==n).map(t=>[`${p} → ${t}`,{move:[p,t]}])))];
    const R=await Promise.all(jobs.map(async([n,ch])=>[n,(await run(d,c,M,{},ch)).err.length>0])),why=n=>c.blind.find(([re])=>re.test(n))?.[1],miss=R.filter(r=>!r[1]).map(r=>r[0]);
    ok(`${d} 바꾼 곳 ${R.length}개 가운데 찾은 것 ${R.length-miss.length}개`,miss.filter(n=>!why(n)).map(n=>'찾지 못함: '+n));
    for(const[re,w]of c.blind){const l=miss.filter(n=>re.test(n));if(l.length)console.log(`     시뮬레이션으로 찾을 수 없음. ${w}: ${l.join(', ')}`);else ok(`${d} blind의 ${re}`,['해당하는 변경이 없음'])}
    continue}
  const R=await Promise.all(c.cases.map(async([n,set,kind])=>({n,set,kind,stop:kind==='stop',...await run(d,c,M,set)})));
  for(const r of R){const e=r.stop?(r.crash?r.err:r.x.f>0?['발진이 멈춰야 하는 조건에서 발진함']:[]):r.err;ok(`${d} ${r.n.padEnd(14)} ${r.x.f>0===!r.stop&&!r.crash?c.show(r.x,r.v):JSON.stringify(r.x)}`,e)}
  // 페이지에 쓴 숫자와, 결과에서 읽어 표시하는 값(data-spice)
  const X=Object.fromEntries(R.map(r=>[r.n,r.x])),v0=netlist(d,c,M).v,all=R.filter(r=>!r.kind).map(r=>r.x),J={formula:c.formula(v0),cases:R.map(r=>({id:r.n,limit:!!r.kind,x:r.x}))};
  ok(`${d} 페이지에 쓴 숫자 = 결과 (${c.says.length}곳)`,c.says.flatMap(([f,t,is])=>!read(`${d}/${f}`).includes(t)?[`${f}에 없는 문구 '${t}'`]:is&&!is(X.nominal,X,all,c,v0)?[`${f}의 '${t}'가 결과와 다름`]:[]));
  const spec=[...read(d+'/index.html').matchAll(/data-spice="([^"]*)"/g)].map(m=>m[1]);ok(`${d} 결과에서 읽는 값 ${spec.length}개`,spec.flatMap(s=>{try{spiceValue(J,s);return[]}catch(e){return[e.message]}}));
  // 저장한 넷리스트와 결과가 지금의 회로에서 나온 것인지
  const base=R.find(r=>!Object.keys(r.set).length),cir=`${d}/${d}.cir`,json=`${d}/spice.json`,data={ngspice:version,formula:+c.formula(base.v).toPrecision(5),cases:R.map(({n,set,kind,x})=>({id:n,set,...(kind&&{limit:true}),x}))};
  if(args.includes('--write')){if(bad){console.log('실패가 있어 저장하지 않음');continue}fs.writeFileSync(path.join(root,cir),base.text);fs.writeFileSync(path.join(root,json),`{"ngspice":"${version}","formula":${data.formula},"cases":[\n${data.cases.map(x=>JSON.stringify(x)).join(',\n')}\n]}\n`);console.log(`저장함 ${cir}, ${json}`)}
  const has=f=>fs.existsSync(path.join(root,f)),old=has(json)?JSON.parse(read(json)):null,hint=' (--write로 다시 만들기)';
  ok(`${d} 저장한 넷리스트 = 연결 정보`,has(cir)&&read(cir)===base.text?[]:[cir+'이 다르거나 없음'+hint]);
  // ngspice의 버전에 따라 끝자리가 다를 수 있으므로 1% 또는 0.02까지는 같은 것으로 본다
  const same=(a,b)=>Math.abs(a-b)<=Math.max(.02,Math.abs(b)*.01),shape=o=>JSON.stringify(o?.cases.map(({id,set,limit,x})=>[id,set,limit,Object.keys(x)]));
  ok(`${d} 저장한 결과 = 지금의 결과`,!old||shape(old)!==shape(data)?[json+'의 조건이 다르거나 없음'+hint]:data.cases.flatMap((r,i)=>Object.keys(r.x).filter(k=>!same(old.cases[i].x[k],r.x[k])).map(k=>`${r.id} ${k}: 저장 ${old.cases[i].x[k]}, 지금 ${r.x[k]}`+hint)));
}
console.log(`${bad?`실패 ${bad}건`:'모두 통과'} (${((Date.now()-t0)/1e3).toFixed(1)}초)`);process.exit(bad?1:0);
