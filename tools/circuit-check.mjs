// 전자 제품의 회로도, 연결 정보, 배선도, 프로그램이 서로 맞는지 점검한다. Node.js만 있으면 되고 몇 초 안에 끝난다. 실패가 있으면 종료 코드가 1이다.
//   node tools/circuit-check.mjs                 모든 제품 (논리 회로 제품은 tools/logic-check.mjs가 맡는다)
//   node tools/circuit-check.mjs am-radio        이름을 준 폴더만
//   node tools/circuit-check.mjs --mutate        연결을 하나씩 바꿔 가며 점검이 실패하는지 확인한다
// 회로도는 화면에 나오는 SVG에서 읽는다. 부품 밖의 선, 접점, 전원 기호, 상자 안의 핀 이름에서 연결을 뽑아
// 연결 정보(NETS)와 비교하고, 배선도는 부품과 점퍼선을 꽂은 구멍에서 연결을 뽑아 비교한다.
// 제품마다 다른 점은 아래의 PRODUCT에만 있다. 새 전자 제품은 여기에 항목을 추가한다.
import {read,boardNets,diff,readSchematic,unionFind,WIRED} from './lib/circuit.mjs';import {program as ino} from './lib/source.mjs';

// ── 제품별 설정 ──
//   js      데이터를 읽을 파일(기본 parts.js)
//   draw    회로도를 그리는 코드. 파일 이름이면 그 안에서 schematicKit을 쓰는 블록을 꺼내 실행한다. 'function'은 drawSchematic(),
//           'logic'은 assets/logic.js의 logicKit으로 그리는 drawSchematic(), 'art'는 circuitArt.sch()
//   pins    상자와 표준 기호가 아닌 부품의 핀 좌표. 부품 그림에 닿아 있어야 한다. 데이터 파일에 핀 좌표(SCHEM, SCH)가 있으면 그것을 쓴다
//   name    상자 안의 이름표를 핀 이름으로 바꾼다 (부품 기호, 글자, x, y). 기본은 '기호.첫 낱말'
//   inner   부품 안에서 이어진 두 점. 연결 정보에 없는 전원 스위치나 가변저항의 다리
//   cable   회로도에는 있고 연결 정보에는 없는 연결 (USB 케이블, 센서의 전선)
//   open    일부러 비워 둔 핀. one은 핀의 수가 보통보다 적은 부품(다리가 둘인 포토트랜지스터, 전선 하나인 펜)
//   same    모듈 안에서 이어진 핀. bare는 그 가운데 배선도에서 선을 연결하지 않은 핀
//   part    회로의 기호와 부품 목록의 기호가 다를 때의 대응
//   label   배선도에서 기판 밖 선의 이름표 끝 낱말이 핀 이름과 다를 때
//   board   LAYOUT이 없는 제품의 배선도: 핀의 자리, 구멍, 땜납 선, 전선의 좌표. bom은 부품 목록에서 한 줄로 묶은 부품
//           false이면 배선도가 없는 제품이고, 회로도와 연결 정보만 비교한다
//   ino     프로그램의 핀 상수가 연결되어야 할 핀. 저항 하나를 거쳐도 된다. 배열은 순서대로, null은 보드 안의 핀
//   bus     상수 없이 라이브러리의 기본값으로 쓰는 핀
const USB=[['U1.USB','BT1.OUT']],LM386=['U2.1','U2.7','U2.8'];
const two=(r,a,b,p='+-')=>({[r+'.'+p[0]]:a,[r+'.'+p[1]]:b});
const TB={PWMA:'U1.PWMA',AIN1:'U1.AIN1',AIN2:'U1.AIN2',PWMB:'U1.PWMB',BIN1:'U1.BIN1',BIN2:'U1.BIN2',STBY:'U1.STBY',LED:null};
const TBGND={'U1.GND':['U1.GND2','U1.GND3']}; // SparkFun의 연결 안내: all GND pins are connected
const PRODUCT={
  'air-monitor':{draw:'page.js',pins:{'BT1.OUT':[700,510]},cable:USB,
    ino:{SDA_PIN:'U2.SDA',SCL_PIN:'U2.SCL',GREEN:'LED1',YELLOW:'LED2',RED:'LED3',BUTTON:'SW1'}},
  'am-radio':{js:['radio.js'],draw:'page.js',
    pins:{...two('LED1',[560,120],[560,205],'AK'),'RV1.3':[440,120],'RV1.2':[440,128],'RV1.1':[440,195],'VC1.A':[80,300],'VC1.G':[80,470],'L1.a':[190,300],'L1.b':[190,400],...two('R1',[270,400],[360,400],'12'),
      'U1.2':[300,300],'U1.3':[392,300],'U1.1':[346,338],'VR1.3':[690,318],'VR1.1':[690,470],'VR1.2':[704,348],
      'U2.3':[800,348],'U2.2':[800,392],'U2.6':[840,306],'U2.4':[840,434],'U2.1':[880,328],'U2.8':[920,349],'U2.7':[900,402],'U2.5':[960,370],...two('SP1',[1160,390],[1160,434]),...two('BT1',[1170,40],[1170,130])},
    inner:{RV1:[[440,120],[440,128]],SW1:[[1090,40],[1170,40]]},label:{'L1.b':'아래','L1.a':'위'}},
  'bt-speaker':{draw:'page.js',pins:{'VR1.3':[180,130],'VR1.1':[180,260],'VR1.2':[190,200],...two('J1',[210,570],[135,614]),...two('SP1',[1040,155],[1040,195]),...two('SP2',[1040,455],[1040,495])},
    ino:{BCLK:'U2.BCLK',LRC:'U2.LRC',DIN:'U2.DIN',LED:'LED1',VOLUME:'VR1.2'}},
  'desk-fan':{draw:'page.js',pins:{'VR1.1':[110,200],'VR1.3':[110,290],'VR1.2':[122,245],'Q1.G':[770,240],'Q1.D':[804,190],'Q1.S':[804,300],...two('M1',[804,96],[804,148]),...two('D3',[900,176],[900,70],'AK'),
      ...two('J1',[270,490],[195,540]),...two('F1',[440,490],[496,490],'12')},inner:{SW1:[[320,490],[400,490]]}},
  'digit-reader':{draw:'page.js',bus:{18:'U2.SCK',19:'U2.T_DO',23:'U2.SDI'}, // SPI의 기본 핀
    ino:{LCD_CS:'U2.CS',LCD_DC:'U2.DC',LCD_RST:'U2.RESET',LCD_LED:'U2.LED',TOUCH_CS:'U2.T_CS',CLEAR:'SW1',VIEW:'SW2'}},
  'game-console':{js:['nets.js','parts.js','schematic.js'],draw:'logic',label:{'SW5.2':'스위치'},
    ino:{SDA_PIN:'U3.SDA',SCL_PIN:'U3.SCL',BUZZER:'BZ1.1',BUTTONS:['SW1','SW2','SW4','SW3']}},
  'light-link':{draw:'page.js',one:['Q1'],label:{'LED1.A':'+','LED1.K':'-'},ino:{SENSOR:'Q1.E',TX_LED:'LED1',OK_LED:'LED2',RETRY_LED:'LED3',BUTTON:'SW1'}},
  'metal-detector':{draw:'page.js',pins:{...two('L1',[140,110],[248,110],'12'),'BT1.OUT':[1060,480],...two('BZ1',[1220,146],[1220,166])},cable:USB,
    ino:{SIGNAL:'Q2.C',BUZZER:'BZ1.+',LED:'LED1',BUTTON:'SW1'}},
  organ:{draw:'page.js',pins:{'PEN1.1':[60,400],...Object.fromEntries([110,215,320,425,530,635,740,845].map((x,i)=>['KB1.'+(i+1),[x,480]])),'RV1.3':[925,540],'RV1.1':[1010,540],'RV1.2':[1010,518],'VR1.3':[880,190],'VR1.1':[880,330],'VR1.2':[890,220],
      'U2.3':[980,220],'U2.2':[980,262],'U2.6':[1020,177],'U2.4':[1020,303],'U2.5':[1130,240],...two('SP1',[1230,260],[1230,300]),...two('BT1',[1060,480],[1060,560])},
    inner:{SW1:[[1060,480],[1130,440]]},open:LM386,one:['PEN1'],label:{'PEN1.1':'펜',...Object.fromEntries(['도','레','미','파','솔','라','시','도'].map((n,i)=>['KB1.'+(i+1),n]))}},
  'plant-waterer':{draw:'page.js',ino:{GATE1:'Q1.G',GATE2:'Q2.G',SOIL_POWER:'U2.VCC',SOIL:'U2.AOUT',PUMP_NODE:'R3',LEVEL:'FS1',LED:'LED1',BUTTON:'SW1'}},
  'walkie-talkie':{draw:'page.js',pins:{'VR1.3':[340,275],'VR1.1':[340,372],'VR1.2':[352,325],...two('SW1',[400,415],[316,415],'12'),...two('SP1',[1110,150],[1110,190]),...two('R1',[740,415],[820,415],'12'),...two('LED1',[870,415],[870,474],'AK'),'BT1.OUT':[700,520]},cable:USB,
    ino:{MIC_SCK:'MIC1.SCK',MIC_WS:'MIC1.WS',MIC_SD:'MIC1.SD',AMP_BCLK:'U2.BCLK',AMP_LRC:'U2.LRC',AMP_DIN:'U2.DIN',AMP_SD:'U2.SD',PTT:'SW1',LED:'LED1',VOLUME:'VR1.2'}},
  'shake-table':{js:['data.js','circuit.js'],draw:'function',open:['K1.6','K1.11','U1.7']},
  thermostat:{js:['data.js','circuit.js'],draw:'function',ino:{SENSOR:'TH.1',KNOB:'RV.2',CLK:'DS.CLK',DIO:'DS.DIO',HEATER:'Q1.G'}},
  'wind-tunnel':{js:['data.js','circuit.js'],draw:'function',part:{J2:'FN'},label:{'HX.SCK1':'SCK','HX.SCK2':'SCK','HX.VCC1':'VCC','HX.VCC2':'VCC','HX.GND1':'GND','HX.GND2':'GND'},
    name:(r,t,x,y)=>r==='FN'?'J2.'+t:r==='HX'?'HX.'+t+(y<220?1:2):r+'.'+t,
    // 로드셀의 전선 네 가닥은 모듈의 단자에 바로 연결한다
    pins:Object.fromEntries([['CL',90],['CD',240]].flatMap(([r,y])=>['E+','E-','A-','A+'].map((n,i)=>[r+'.'+n,[1110,y+30*i]]))),cable:['E+','E-','A-','A+'].flatMap(n=>[['HX.'+n+'1','CL.'+n],['HX.'+n+'2','CD.'+n]]),
    ino:{TACH:'J2.3',SCK_PIN:'HX.SCK1',DT_LIFT:'HX.DT1',DT_DRAG:'HX.DT2',FAN:'Q1.G',KNOB:'RV.2'},bus:{A4:'DP.SDA',A5:'DP.SCL'}},
  satellite:{js:['data.js','circuit.js'],draw:'function',part:{'LD\\d':'LD',S2:'S1'},same:TBGND,
    name:(r,t,x,y)=>r==='U1'&&t==='GND'&&x>800?'U1.GND'+(y<412?2:3):r==='UN'&&t==='GND'&&y>370?'UN.GND4':r+'.'+t,
    label:{'LED1.A':'+','LED1.K':'-','LED2.A':'+','LED2.K':'-'},
    ino:{ENC_A:'M1.A',ENC_B:'M1.B',BUTTON1:'S1',BUTTON2:'S2',STBY:'U1.STBY',BIN1:'U1.BIN1',BIN2:'U1.BIN2',PWMB:'U1.PWMB',GREEN:'LED1',RED:'LED2',LIGHT:['LD1','LD2','LD3','LD4'],VBAT:'R6'},bus:{A4:'IM.SDA',A5:'IM.SCL'}},
  'wind-turbine':{js:['data.js','circuit.js'],draw:'function',board:false,part:{'R1[a-d]':'R1','L1[a-d]':'L1'},name:(r,t,x,y)=>r+'.'+(t==='~'?t+(y<(r==='D1'?140:330)?1:2):t)},
  // 다음 셋은 연결 정보가 없으므로 회로도의 그림과 배선도의 좌표를 바로 비교한다
  'air-purifier':{js:['data.js','circuit.js'],draw:'art',open:['J2.3'],part:{J2:'FN'},bom:{'R\\d':'RS','C\\d':'CP','D\\d':'DD'},
    name:(r,t)=>(r==='FN'?'J2':r)+'.'+({RESET:4,VDD:8,TRIG:2,THRES:6,CONT:5,OUT:3,DISCH:7,GND:1}[t]||t),
    board:M=>{const at=n=>M.BX(...M.BRD.pin[n]);return{pins:{...Object.fromEntries(Object.keys(M.BRD.pin).map(n=>[n,at(n)])),...M.BRD.out},holes:grid(M.BX,20,14),pad:n=>/^(IN|LED)[+-]$|^(P|W1\.)\d$/.test(n),
      trace:M.BRD.tr.map(t=>t.p.map(p=>M.BX(...p))),wire:[...M.LEADS.map(l=>l.p),...M.BRD.jump.map(j=>j.map(at))]}}},
  'balancing-robot':{js:['data.js','circuit.js'],draw:'art',part:{BT:'BH','M\\d':'MT',R2:'R1',C3:'C2'},same:TBGND,bare:['U1.GND2'],
    name:(r,t,x,y)=>r==='MT'?(y<540?'M2.':'M1.')+({GND:'G',Vcc:'V'}[t]||t):r==='U1'&&x===880&&t==='GND'?'U1.GND'+(y<600?2:3):r+'.'+t,
    board:M=>({pins:{...M.WIR.pin,...Object.fromEntries(Object.entries(M.WIR.hole).filter(([n])=>/^M/.test(n)).map(([n,h])=>['구멍 '+n,M.PCB(...h)]))},holes:[...grid(M.PCB,24,18),...Object.values(M.UH)],pad:n=>/^(구멍 |UN\.)/.test(n),
      trace:M.WIR.tr.map(t=>t.p.map(p=>M.PCB(...p))),wire:[...M.WIR.w.map(l=>l.p),...M.WIR.top.map(l=>l.p.map(p=>M.PCB(...p)))],join:[['GND','GND1','GND4'].map(n=>M.UH[n])]}),
    ino:{...TB,ENC_LA:'M1.A',ENC_RA:'M2.A',ENC_LB:'M1.B',ENC_RB:'M2.B',VBAT:'R1.2',BUTTON:'S1'},bus:{A4:'IM.SDA',A5:'IM.SCL'}},
  'line-tracer':{js:['data.js','circuit.js'],draw:'art',part:{BT:'BH','M\\d':'MT','Q\\d':'QS','R\\d+':'RS','F1|C2|C3':'WR'},same:TBGND,bare:['U1.GND3'],
    name:(r,t,x,y)=>r==='U1'&&x===980&&t==='GND'?'U1.GND'+(y<600?2:3):r+'.'+t,
    board:M=>{const col=(c,s)=>[...s].map(r=>M.BB(r+c)),cols=Array.from({length:17},(_,i)=>i+1);return{pins:{...M.WIR.pin,'S1 다리':M.BB('f13'),'S1 다리2':M.BB('f15')},holes:[...grid(M.PCB,28,6),...cols.flatMap(c=>col(c,'abcdefghij')),...Object.values(M.UH)],pad:n=>/^UN\./.test(n),
      trace:M.WIR.tr.map(t=>t.p.map(p=>M.PCB(...p))),wire:M.WIR.w.map(l=>l.p),join:[...cols.flatMap(c=>[col(c,'abcde'),col(c,'fghij')]),['GND','GND1','GND4'].map(n=>M.UH[n]),['e13','f13'].map(M.BB),['e15','f15'].map(M.BB)]}},
    ino:{...TB,SENSOR:['Q1.C','Q2.C','Q3.C','Q4.C','Q5.C'],BUTTON:'S1'}},
};
const grid=(at,w,h)=>Array.from({length:w*h},(_,i)=>at(i%w+1,(i/w|0)+1));

// ── 회로도 읽기 ──
// 표준 기호를 그릴 때 두 다리의 좌표를 표시로 남긴다. 이 표시 말고는 그림에서 읽는다
const KIT=`{const kit=schematicKit;schematicKit=P=>{const k=kit(P),pin=(r,p,x,y)=>'<pin at="'+r+'.'+p+' '+x+' '+y+'"/>',two=(f,ends)=>(r,v,...a)=>{const[[p,x,y],[q,z,w]]=ends(...a);return f(r,v,...a)+pin(r,p,x,y)+pin(r,q,z,w)};
  return{...k,rv:two(k.rv,(x,a,b)=>[[1,x,a],[2,x,b]]),rh:two(k.rh,(a,b,y)=>[[1,a,y],[2,b,y]]),cv:two(k.cv,(x,a,b,e)=>e?[['+',x,a],['-',x,b]]:[[1,x,a],[2,x,b]]),ch:two(k.ch,(a,b,y,e)=>e?[['+',a,y],['-',b,y]]:[[1,a,y],[2,b,y]]),
    ledv:two(k.ledv,(x,a,b)=>[['A',x,a],['K',x,b]]),dh:two(k.dh,(a,b,y,rev)=>[[rev?'K':'A',a,y],[rev?'A':'K',b,y]]),btn:two(k.btn,(a,b,y)=>[[1,a,y],[2,b,y]]),
    npn:(r,v,x,y)=>k.npn(r,v,x,y)+pin(r,'B',x-34,y)+pin(r,'C',x+14,y-44)+pin(r,'E',x+14,y+44)}}}`;
function load(d){
  const c=PRODUCT[d],js=c.js||['parts.js'],page=/\./.test(c.draw)?read(d+'/'+c.draw):'';
  const block=page&&page.match(/\{\s*const ?\{[^}]*\}=schematicKit\(PARTS\)[\s\S]*?\$\('sch'\)\.innerHTML=s;?\s*\}/)?.[0];if(page&&!block)throw Error(`${d}/${c.draw}에서 회로도를 그리는 코드를 찾지 못함`);
  const draw={art:'circuitArt.sch()',function:"drawSchematic([...PARTS,...(typeof COMP==='undefined'?[]:COMP)])",logic:'null'}[c.draw]||`(()=>{${block}return $('sch').innerHTML})()`;
  const names=['PARTS','COMP','NETS','LAYOUT','STEPS','SCHEM','SCH','BRD','BX','LEADS','WIR','PCB','BB','UH'],src=['assets/diagram.js','assets/logic.js',...js.map(f=>d+'/'+f)].map(read).join('\n'),els={};
  return new Function('document','module',`${src}\n${c.draw==='logic'?'':KIT}\nreturn{${names.map(n=>`${n}:typeof ${n}==='undefined'?null:${n}`).join()},cols:boardCols(),svg:${draw},rec:${c.draw==='logic'?'(K=>(drawSchematic(K),K.rec))(logicKit(PARTS))':'null'}}`)({getElementById:i=>els[i]??={}},undefined);
}
// SVG의 path를 꼭짓점의 목록으로 바꾼다. 곡선은 끝점만 쓴다
function subpaths(d){
  const out=[];let x=0,y=0,p;
  for(const[,c,a]of d.matchAll(/([MLHVZACQ])([^MLHVZACQ]*)/gi)){const n=(a.match(/-?\d*\.?\d+/g)||[]).map(Number),rel=c>'Z',C=c.toUpperCase();
    if(C==='Z'){p.push(p[0]);[x,y]=p[0];continue}
    const k={M:2,L:2,H:1,V:1,A:7,C:6,Q:4}[C];for(let i=0;i<n.length;i+=k){const X=C==='V'?null:n[i+(C==='H'?0:k-2)],Y=C==='H'?null:n[i+k-1];if(X!==null)x=rel?x+X:X;if(Y!==null)y=rel?y+Y:Y;if(C==='M'&&!i)out.push(p=[]);p.push([x,y])}}
  return out;
}
const near=(a,b,e=1)=>Math.abs(a[0]-b[0])<=e&&Math.abs(a[1]-b[1])<=e;
const distSeg=([x,y],[a,b],[c,d])=>{const u=c-a,v=d-b,l=u*u+v*v,t=l?Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/l)):0;return Math.hypot(x-a-t*u,y-b-t*v)};
const minus=s=>s.replace(/−/g,'-');
// 그림에서 선, 접점, 전원 기호, 부품마다의 모양과 핀을 읽는다. known은 있어야 할 핀의 이름
function readSvg(svg,c,at,known){
  const out=[],body={},pins=[],err=[],refs=[];
  for(const[,end,tag,attr,text]of svg.matchAll(/<(\/?)(\w+)([^>]*)>([^<]*)/g)){
    if(tag==='g'){if(end)refs.pop();else refs.push(attr.match(/data-ref="([^"]+)"/)?.[1]||refs.at(-1)||null);continue}if(end)continue;
    const A=n=>attr.match(new RegExp(`(?:^|\\s)${n}="([^"]*)"`))?.[1],v=n=>+A(n),ref=refs.at(-1);
    if(tag==='pin'){const[p,x,y]=A('at').split(' ');pins.push([p,+x,+y]);continue}
    const e=tag==='path'?{t:'path',sub:subpaths(A('d')),fill:A('fill')}:tag==='circle'?{t:'circle',x:v('cx'),y:v('cy'),r:v('r'),fill:A('fill')}:tag==='rect'&&A('fill')!=='transparent'?{t:'rect',x:v('x'),y:v('y'),w:v('width'),h:v('height')}:tag==='text'?{t:'text',x:v('x'),y:v('y'),a:A('text-anchor')||'start',s:minus(text)}:null;
    if(e)ref?(body[ref]??=[]).push(e):out.push(e)}
  // 부품 밖의 그림: 전원 기호, 이름표, 접점을 골라내고 남은 선이 전선이다
  const segs=[],dots=[],tags=[],nc=[],one=(e,n=2)=>e?.t==='path'&&e.sub.length===1&&e.sub[0].length===n?e.sub[0]:null,bar=(p,x,y,w)=>p&&near(p[0],[x-w,y],.1)&&near(p[1],[x+w,y],.1),head=(p,x,y)=>p?.length===3&&near(p[0],[x-7,y-7],.1)&&near(p[1],[x,y-15],.1)&&near(p[2],[x+7,y-7],.1);
  const label=(i,x,y)=>{for(let k=i;k<i+3&&k<out.length;k++)if(out[k].t==='text'){tags.push([out[k].s,x,y]);return}err.push(`이름이 없는 전원 기호 (${x},${y})`)};
  for(let i=0;i<out.length;i++){const e=out[i],p=one(e);
    if(e.t==='circle'){if(e.r>4.4&&e.r<4.7&&e.fill==='var(--ink)')dots.push([e.x,e.y]);else if(e.fill==='var(--blue)')label(i+1,e.x,e.y);continue}if(e.t!=='path')continue;
    if(p){const x=(p[0][0]+p[1][0])/2,y=p[0][1],q=one(out[i+1]);
      if(bar(p,x,y,13)&&bar(q,x,y+6,8)&&bar(one(out[i+2]),x,y+12,3)){tags.push(['GND',x,y]);i+=2;continue}
      if(near(p[1],[p[0][0],y-14],.1)&&head(one(out[i+1],3),p[0][0],y)){label(i+2,p[0][0],y);i++;continue}
      if(q&&near(p[0],[p[1][0]-12,p[1][1]-12],.1)&&near(q[0],[p[0][0],p[1][1]],.1)){nc.push([x,(p[0][1]+p[1][1])/2]);i++;continue}} // ×는 비워 둔 핀
    const s=e.sub,[x,y]=s[0][0];
    if(s.length===4&&s[0].length===2){const h=s[0][1][1];if(bar(s[1],x,h,13)&&bar(s[2],x,h+6,8)&&bar(s[3],x,h+12,3)){tags.push(['GND',x,y]);continue}}
    if(s.length===2&&s[0].length===2&&head(s[1],x,y)){label(i+1,x,y);continue}
    if(s.length===1&&s[0].length===6&&near(s[0][0],s[0][5],.1)){const q=s[0];q[0][0]===q[4][0]?label(i+1,x,(y+q[4][1])/2):label(i+1,x,y);continue} // 화살표 모양의 이름표
    if(e.fill==='none')segs.push(...s)}
  // 여러 개를 한 줄로 묶은 부품은 기호가 같으므로 표시의 자리로 구분한다
  const partOf=r=>{for(const m of[c.part,c.bom])for(const k in m||{})if(new RegExp(`^(${k})$`).test(r))return m[k];return r};
  for(const p of pins)if(!known.has(p[0])){const[r,k]=p[0].split('.'),n=Object.keys(at).find(n=>n.split('.')[1]===k&&partOf(n.split('.')[0])===r&&near(at[n],[p[1],p[2]]));if(n)p[0]=n}
  // 상자의 변에 붙은 글자가 핀의 이름이다
  const has=new Set(pins.map(p=>p[0])),ends=[...segs.flatMap(s=>[s[0],s.at(-1)]),...tags.map(t=>[t[1],t[2]]),...pins.map(p=>[p[1],p[2]])];
  for(const ref in body){const box=body[ref].filter(e=>e.t==='rect');for(const e of body[ref]){if(e.t!=='text')continue;
    for(const b of box){const Y=e.y-5,q=e.a==='start'&&e.x-b.x>=6&&e.x-b.x<=11&&Y>=b.y&&Y<=b.y+b.h?[b.x,Y]:e.a==='end'&&b.x+b.w-e.x>=6&&b.x+b.w-e.x<=11&&Y>=b.y&&Y<=b.y+b.h?[b.x+b.w,Y]:e.a==='middle'&&e.x>b.x&&e.x<b.x+b.w?e.y-b.y>=16&&e.y-b.y<=24?[e.x,b.y]:b.y+b.h-e.y>=5&&b.y+b.h-e.y<=11?[e.x,b.y+b.h]:null:null;if(!q)continue;
      const word=e.s.split(/\s+/)[0];if(word===ref)continue;const n=(c.name||((r,t)=>r+'.'+t))(ref,word,...q);
      if(!known.has(n)){if(ends.some(p=>near(p,q)))err.push(`모르는 핀 이름 ${n} (${q})`);continue}
      if(at[n]){if(!near(at[n],q,14))err.push(`${n}의 이름표(${q})와 핀(${at[n]})의 자리가 다름`);continue}
      if(has.has(n))err.push('이름표가 둘인 핀 '+n);has.add(n);pins.push([n,...q])}}}
  // 나머지 부품의 핀은 주어진 좌표를 쓰고, 그 자리에 부품이 그려져 있는지 확인한다
  const touch=(r,q)=>(body[partOf(r)]||[]).some(e=>e.t==='path'?e.sub.some(s=>s.some((a,i)=>i&&distSeg(q,s[i-1],a)<4)):e.t==='rect'?[[0,0,1,0],[1,0,1,1],[1,1,0,1],[0,1,0,0]].some(k=>distSeg(q,[e.x+k[0]*e.w,e.y+k[1]*e.h],[e.x+k[2]*e.w,e.y+k[3]*e.h])<4):e.t==='circle'&&Math.abs(Math.hypot(q[0]-e.x,q[1]-e.y)-e.r)<4);
  for(const n in at)if(!has.has(n)){pins.push([n,...at[n]]);if(!touch(n.split('.')[0],at[n]))err.push(`${n}의 자리(${at[n]})에 부품이 없음`)}
  for(const r in c.inner||{}){segs.push(c.inner[r]);for(const q of c.inner[r])if(!touch(r,q))err.push(`${r}의 자리(${q})에 부품이 없음`)}
  return{rec:{segs,dots,tags,pins},nc,err};
}
function schematic(M,c,known){
  if(M.rec)return{rec:M.rec,nc:[],err:[]};
  const at={...(M.SCHEM?.pins||M.SCH?.pin),...c.pins},R=readSvg(M.svg,c,at,known),swap={A:'+',K:'-','+':'A','-':'K'};
  for(const p of R.rec.pins)if(!known.has(p[0])){const[r,k]=p[0].split('.');if(known.has(r+'.'+swap[k]))p[0]=r+'.'+swap[k]}
  return R;
}
// 선의 끝이 비었거나, 셋 이상이 만나는데 점이 없는 곳. 접점의 점이 없으면 지나가는 선과 구분되지 않는다
function drawn({segs,dots,pins,tags},nc,group,free){
  const err=[],P=[...pins.map(([,x,y])=>[x,y]),...tags.map(([,x,y])=>[x,y])],E=segs.flatMap((s,i)=>[[s[0],i],[s.at(-1),i]]),seen=[];
  for(const[p,i]of E){if(seen.some(q=>near(p,q,.6)))continue;seen.push(p);
    const way=new Set(E.filter(([q])=>near(p,q,.6)).map(([q,j])=>{const s=segs[j],b=q===s[0]?s[1]:s.at(-2);return Math.sign(Math.round(b[0]-q[0]))+','+Math.sign(Math.round(b[1]-q[1]))})),n=way.size+P.filter(q=>near(p,q,.6)).length,on=segs.some((s,j)=>j!==i&&s.some((a,k)=>k&&distSeg(p,s[k-1],a)<.6)),dot=dots.some(q=>near(p,q,.6));
    if(n===1&&!on&&!nc.some(q=>near(p,q))&&!free(group(i)))err.push(`끝이 빈 선 (${p})`);if(n>2&&!dot)err.push(`점이 없는 접점 (${p})`)}
  return err;
}
// 1과 2의 구분이 없는 부품(저항, 스위치)은 회로도에 그린 방향이 정해져 있지 않다. 이웃한 핀이 연결 정보와 더 많이 겹치는 쪽으로 정한다
function orient(groups,want,skip){
  const ref=p=>p.split('.')[0],all=want.flat(),ks={};for(const p of all)(ks[ref(p)]??=[]).push(p.split('.')[1]);
  const sym=new Set(Object.keys(ks).filter(r=>!skip.test(r)&&ks[r].slice().sort().join()==='1,2')),flat=g=>new Set(g?.map(p=>sym.has(ref(p))?ref(p):p)),of=(G,p)=>flat(G.find(g=>g.includes(p))),hit=(a,b)=>[...a].filter(x=>b.has(x)).length-Math.abs(a.size-b.size)/100,turn={};
  for(const r of sym){const[a,b]=[1,2].map(k=>of(groups,r+'.'+k)),[x,y]=[1,2].map(k=>of(want,r+'.'+k));if(hit(a,y)+hit(b,x)>hit(a,x)+hit(b,y)){turn[r+'.1']=r+'.2';turn[r+'.2']=r+'.1'}}
  return groups.map(g=>g.map(p=>turn[p]||p));
}

// ── 배선도 읽기 ── 만능기판과 전선의 그림. 땜납 선은 지나가는 구멍을 모두 잇고, 전선은 양 끝만 잇는다
function wiringNets({pins,holes,pad,trace,wire,join=[]}){
  const{f,u}=unionFind(),k=p=>p.map(v=>Math.round(v)).join(),H=new Set(holes.map(k)),used={},err=[],outside=new Set;
  const take=(p,who)=>{if(!H.has(k(p)))return;if(used[k(p)])err.push(`구멍 하나에 둘 (${k(p)}): ${used[k(p)]}, ${who}`);used[k(p)]=who};
  for(const n in pins){u('핀'+n,k(pins[n]));if(!H.has(k(pins[n])))outside.add(k(pins[n]));if(!pad(n))take(pins[n],n)}
  for(const l of wire){for(const p of[l[0],l.at(-1)]){if(!H.has(k(p))&&!outside.has(k(p)))err.push(`없는 구멍에 꽂은 전선 (${k(p)})`);take(p,'전선')}u(k(l[0]),k(l.at(-1)))}
  for(const l of trace)l.forEach((q,i)=>{if(!H.has(k(q)))err.push(`구멍을 벗어난 땜납 선 (${k(q)})`);if(i)for(const h of holes)if(distSeg(h,l[i-1],q)<1)u(k(h),k(q))});
  for(const g of join)g.forEach(p=>u(k(p),k(g[0])));
  const g={};for(const n in pins)(g[f('핀'+n)]??=[]).push(n);return{groups:Object.values(g),err};
}

// ── 점검 ── 잘못을 목록으로 돌려준다. M과 rec를 바꿔 다시 부를 수 있다
const POWER=/^(5V|3V3|GND\d?|VIN|VCC|USB)$/;
function check(d,M=load(d),change){
  const c=PRODUCT[d],err=[],add=(t,l)=>{for(const x of l)err.push(`${t}: ${x}`)},open=c.open||[],cable=c.cable||[];
  const spec=c.board&&c.board(M),B=spec?wiringNets(spec):c.board===false?null:boardNets(M);if(!B&&M.LAYOUT)err.push('배선도가 없는 제품(board: false)에 배치(LAYOUT)가 있음');
  // 부품 안에서 이어진 핀은 한 묶음으로 본다. 그 전에 핀마다 선이 있는지 확인한다
  const join=G=>{for(const p in c.same||{}){const all=[p,...c.same[p]],on=G.filter(g=>all.some(q=>g.includes(q)));G=[...G.filter(g=>!on.includes(g)),on.flat()]}return G},lone=(G,t)=>add(t+'에서 연결되지 않은 핀',G.filter(g=>g.length<2&&known.has(g[0])&&!open.includes(g[0])).flat());
  const nets=M.NETS?Object.values(M.NETS):null,known=new Set([...(nets?nets.flat():Object.keys(M.SCH.pin)),...open,...cable.flat()]);
  const S=schematic(M,c,known);change?.(S.rec);const R=readSchematic(S.rec);lone(R.groups.filter(g=>!g.tags.size).map(g=>g.pins),'회로도');if(B)lone(B.groups.filter(g=>!c.bare?.includes(g[0])),'배선도');
  const board=join(B?.groups||[]).map(g=>g.filter(p=>known.has(p))).filter(g=>g.length),want=nets||board;
  // 연결 정보
  if(nets){const all=nets.flat();add('연결 정보에 두 번 나오는 핀',all.filter((p,i)=>all.indexOf(p)!==i));add('연결되지 않은 핀',nets.filter(g=>g.length<2&&!open.includes(g[0])).flat())}
  const pins=[...new Set(want.flat())],count={};for(const p of new Set([...pins,...open]))(count[p.split('.')[0]]??=[]).push(p);
  add('빠진 핀이 있는 부품',Object.keys(count).filter(r=>!(c.one||[]).includes(r)&&count[r].length<(/^(Q|VR|RV)\d*$/.test(r)&&!count[r].includes(r+'.A')?3:2)));
  // 회로도
  const sch=orient(join(R.groups.map(g=>g.pins)),want,/^M\d/);add('회로도',S.err);add('회로도',R.warn);add('회로도',drawn(S.rec,S.nc,i=>R.groups.find(g=>g.pins.includes(R.segGroup(i)))?.pins,g=>g?.every(p=>open.includes(p))));
  add(nets?'연결 정보(−)와 회로도(+)':'배선도(−)와 회로도(+)',diff(want.concat(cable),sch));
  const drawnPins=new Set(sch.flat());add('회로도에 없는 핀',[...known].filter(p=>!drawnPins.has(p)&&!open.includes(p)));
  // 전원 기호의 이름은 전선 하나에만 붙는다
  for(const g of R.groups){const t=[...g.tags];if(t.length>1)err.push('회로도: 이름이 둘인 전선 '+t.join(', '))}
  // 배선도
  if(B){add('배선도',B.err);if(nets)add('연결 정보(−)와 배선도(+)',diff(nets,B.groups));
    const placed=new Set(B.groups.flat());add('배선도에 없는 핀',[...known].filter(p=>!placed.has(p)&&!open.includes(p)&&!cable.flat().includes(p)))}
  if(M.LAYOUT){
    // 화면의 글자: 기판 밖 선의 이름표와 꽂을 위치
    const owner={};for(const x of M.LAYOUT){if(x.k==='ext'){const p=x.ref+'.'+Object.keys(x.p)[0],w=minus(x.l).split(' '),e=c.label?.[p]||p.split('.')[1];if(w.at(-1)!==e)err.push(`배선도의 이름표와 핀이 다름: '${x.l}', ${p}`);if(w.length>1&&!c.label?.[p]&&(owner[w[0]]??=x.ref)!==x.ref)err.push(`두 부품이 함께 쓰는 배선도의 이름표: '${x.l}' (${owner[w[0]]}, ${x.ref})`)}
      if(x.txt){const h=x.txt.match(/\b[a-jTB][+-]?\d+\b/g)||[],p=Object.values(x.p);if(h.some(q=>!p.includes(q))||!x.txt.includes('~')&&p.some(q=>!h.includes(q)))err.push(`${x.ref}의 꽂을 위치가 배치와 다름: '${x.txt}'`)}}}
  // 조립 순서와 부품 목록
  const parts=[...M.PARTS,...(M.COMP||[])],refs=new Set(parts.map(p=>p.ref)),steps=M.STEPS.flatMap(s=>s.add);let items=steps;
  if(steps.some(s=>s.includes(':'))){items=[];for(const s of steps){const[t,k]=s.includes(':')?s.split(':'):['p',s],x=M.LAYOUT.find(x=>t==='w'?x.k==='wire'&&x.p[0]===k:t==='x'?x.k==='ext'&&x.ref+'.'+Object.keys(x.p)[0]===k:t==='d'?x.k==='direct'&&x.p[1]===k:x.ref===k&&x.k!=='ext'&&x.k!=='direct');x?items.push(x):err.push('배치에 없는 조립 순서 '+s)}
    add('조립 순서에 빠진 배치',M.LAYOUT.filter(x=>!items.includes(x)).map(x=>(x.ref||'점퍼선')+' '+Object.values(x.p).join()))}
  else add('조립 순서에 빠진 부품',M.PARTS.filter(p=>!steps.includes(p.ref)).map(p=>p.ref));
  add('조립 순서에 두 번 나오는 배치',items.filter((x,i)=>items.indexOf(x)!==i).map(x=>x.ref||x.p||x));
  const inBom=r=>{if(refs.has(r))return r;for(const m of[c.bom,c.part])for(const k in m||{})if(new RegExp(`^(${k})$`).test(r))return m[k];return r},bom={};for(const r in count)(bom[inBom(r)]??=[]).push(r);
  add('부품 목록에 없는 부품',Object.keys(bom).filter(r=>!refs.has(r)));add('부품 목록과 수량이 다름',parts.filter(p=>p.q&&bom[p.ref]?.some(r=>r!==p.ref)&&bom[p.ref].length!==p.q).map(p=>`${p.ref} ${p.q}개, 회로에 ${bom[p.ref].join()}`));
  add('회로에 없는 부품',parts.map(p=>p.ref).filter(r=>/^(R|C|D|Q|U|LED|SW|VR|RV|F|L|K)\d+$/.test(r)&&!bom[r]&&!c.inner?.[r]));
  const io=program(d,c,want);add('프로그램',io.err);
  return{err,text:`회로도의 선 ${S.rec.segs.length}개, 신호 ${want.filter(g=>g.length>1).length}개, 핀 ${pins.length}개${B?`, ${M.LAYOUT?'배치':'배선도의 선'} ${M.LAYOUT?M.LAYOUT.length:spec.wire.length+spec.trace.length}개`:''}${io.n?`, 프로그램의 핀 ${io.n}개`:''}`,rec:S.rec,M,spec};
}
// 프로그램(.ino)의 핀 상수가 연결하려는 부품에 이어지는지, 회로에서 쓰는 핀이 프로그램에도 있는지
let source=ino;
function program(d,c,want){
  const src=source(d),err=[];if(!src){if(c.ino)err.push('.ino 파일이 없음');return{err,n:0}}if(!c.ino)return{err:['핀 상수의 설정(ino)이 없음'],n:0};
  const mcu=want.some(g=>g.some(p=>p.startsWith('UN.')))?'UN':'U1',uno=mcu==='UN',pinName=v=>uno&&/^\d+$/.test(v)?'D'+v:v,rail=g=>g.some(p=>p.startsWith(mcu+'.')&&POWER.test(p.split('.')[1])),net=p=>want.find(g=>g.includes(p));
  const used=new Set,to=(v,target,who)=>{const p=mcu+'.'+pinName(v);if(used.has(p))err.push(`${who}: 두 번 쓴 핀 ${p}`);used.add(p);const g=net(p);if(!g)return err.push(`${who}: 회로에 없는 핀 ${p}`);
    const hit=n=>n&&!rail(n)&&n.some(q=>q===target||q.split('.')[0]===target),far=g.filter(q=>/^R\d+\.[12]$/.test(q)).map(q=>net(q.slice(0,-1)+(3-q.at(-1))));if(!hit(g)&&!far.some(hit))err.push(`${who} = ${v}: ${p}에서 ${target}까지 연결이 없음`)};
  const value=n=>{const v=src.match(new RegExp(`\\b${n}(?:\\[\\d*\\])?\\s*=\\s*(\\{[^}]*\\}|GPIO_NUM_\\d+|A?\\d+)`))?.[1];return v?.match(/A?\d+/g)};
  for(const n in c.ino){const v=value(n),t=[].concat(c.ino[n]);if(!v){err.push(`없는 핀 상수 ${n}`);continue}if(v.length!==t.length){err.push(`${n}의 핀은 ${t.length}개여야 함`);continue}if(c.ino[n])v.forEach((x,i)=>to(x,t[i],n))}
  for(const p in c.bus||{})to(p,c.bus[p],'기본 핀');
  // 핀을 받는 함수에 쓴 상수가 설정에 빠지지 않았는지
  for(const[,a]of src.matchAll(/\b(?:pinMode|digitalWrite|digitalRead|analogRead(?:MilliVolts)?|ledcAttach|tone)\(\s*([A-Z]\w*)/g))if(!(a in c.ino)&&value(a))err.push(`설정에 없는 핀 상수 ${a}`);
  err.push(...want.flat().filter(p=>p.startsWith(mcu+'.')&&!POWER.test(p.split('.')[1])&&!used.has(p)).map(p=>'프로그램이 쓰지 않는 핀 '+p));
  return{err:[...new Set(err)],n:used.size};
}

// ── 점검의 점검 ── 회로도의 선을 하나씩 지우고, 배선을 한 칸씩 옮기고, 핀 상수를 하나씩 바꿔 모두 실패하는지 본다.
// 배선도가 없는 제품은 배선 대신 연결 정보의 핀을 하나씩 다른 신호로 옮기고, 극성이 있는 부품의 두 핀을 맞바꾼다
function mutate(d){
  const base=check(d),miss=[],n=PRODUCT[d].board===false?{선:0,연결:0,극성:0}:{선:0,배선:0,핀:0},{M,spec,rec}=base,c=PRODUCT[d],fails=(M,change)=>check(d,M,change).err.length>0,step=(k,name,...tries)=>{n[k]++;if(!tries.some(t=>t()))miss.push(name)};
  const R=readSchematic(rec),used=i=>{const p=R.segGroup(i),g=R.groups.find(g=>g.pins.includes(p));return!g?.pins.every(q=>c.open?.includes(q))&&!rec.segs.some((t,j)=>j!==i&&rec.segs[i].every(q=>t.some((a,k)=>k&&distSeg(q,t[k-1],a)<.1)))}; // 비워 둔 핀의 선과, 다른 선에 겹친 선은 뺀다
  rec.segs.forEach((s,i)=>used(i)&&step('선','회로도의 선 '+s.join(' '),()=>fails(load(d),r=>r.segs.splice(i,1))));
  // 옆 칸이 같은 신호이면 반대쪽으로도 옮겨 본다. 레일의 구멍은 반대 극의 레일로 옮긴다
  const move=(i,k,by)=>()=>{const N=load(d),x=N.LAYOUT[i],h=x.p[k];x.p[k]=x.k==='direct'?'X.1':h.replace(/\d+$/,v=>/^[TB]/.test(h)?v:+v+by).replace(/^([TB])([+-])/,(_,r,s)=>r+(s==='+'?'-':'+'));return fails(N)};
  if(M.LAYOUT)M.LAYOUT.forEach((x,i)=>Object.keys(x.p).forEach(k=>step('배선',`배선도의 ${x.ref||'점퍼선'} ${k} ${x.p[k]}`,move(i,k,1),move(i,k,-1))));
  else if(c.board===false){const swap=(a,b)=>()=>{const N=load(d);for(const g of Object.values(N.NETS))g.forEach((p,i)=>{if(p===a)g[i]=b;else if(p===b)g[i]=a});return fails(N)},all=Object.values(M.NETS).flat();
    Object.values(M.NETS).forEach((g,i,l)=>g.forEach(p=>step('연결','연결 정보의 '+p,()=>{const N=load(d),G=Object.values(N.NETS);G[i].splice(G[i].indexOf(p),1);G[(i+1)%l.length].push(p);return fails(N)})));
    for(const p of all)for(const[a,b]of['+-','AK'])if(p.endsWith('.'+a)&&all.includes(p.slice(0,-1)+b))step('극성','극성 '+p,swap(p,p.slice(0,-1)+b))}
  else{const make=c.board;for(const w of['wire','trace'])spec[w].forEach((l,i)=>step('배선','배선도의 선 '+l.join(' '),()=>{c.board=M=>{const s=make(M);s[w].splice(i,1);return s};const f=fails(load(d));c.board=make;return f}))}
  const old=source,src=source(d);for(const k in c.ino||{})if(c.ino[k])step('핀','핀 상수 '+k,()=>{source=()=>src.replace(new RegExp(`(\\b${k}(?:\\[\\d*\\])?\\s*=\\s*\\{?(?:GPIO_NUM_|A)?)(\\d+)`),(_,a,v)=>a+(+v+1));const f=fails(load(d));source=old;return f});
  return{n,miss};
}

const args=process.argv.slice(2),want=args.filter(a=>a[0]!=='-').map(a=>a.replace(/\/$/,''));let bad=0;
for(const d of want.length?want:Object.keys(PRODUCT)){
  if(!PRODUCT[d]){bad++;console.log(`FAIL ${d} 점검 항목이 없음`);continue}
  let r;try{r=check(d)}catch(e){bad++;console.log(`FAIL ${d} ${e.stack.split('\n').slice(0,3).join('\n')}`);continue}
  if(r.err.length){bad++;console.log(`FAIL ${d}\n  ${r.err.join('\n  ')}`);continue}
  if(!args.includes('--mutate')){console.log(`ok   ${d} 회로도 = ${PRODUCT[d].board===false?'연결 정보 (배선도 없음)':(r.M.NETS?'연결 정보 = ':'')+'배선도'} (${r.text})`);continue}
  const{n,miss}=mutate(d);if(miss.length)bad++;console.log(`${miss.length?'FAIL':'ok  '} ${d} 바꾼 곳 ${Object.entries(n).map(([k,v])=>k+' '+v).join(', ')}개 가운데 찾지 못한 것 ${miss.length}개${miss.map(m=>'\n  '+m).join('')}`);
}
// 회로가 있는 제품이 이 도구나 logic-check.mjs에 빠지지 않았는지
if(!want.length){
  for(const d of WIRED)if(!PRODUCT[d]){bad++;console.log(`FAIL ${d} 점검 항목이 없음`)}}
console.log(bad?`실패 ${bad}건`:'모두 통과');process.exit(bad?1:0);
