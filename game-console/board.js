// 얇은 하우징에 넣는 인쇄 기판의 치수와 부품의 자리. 단위는 mm이고 앞(버튼 쪽)에서 본 왼쪽 위가 원점, x는 오른쪽, y는 아래쪽이다.
// 거버 파일(gerber.js), 기판 그림, 얇은 하우징(housing.js), 3D(slim3d.js)가 모두 이 값을 쓴다. 배선은 node tools/pcb.mjs route game-console이 tracks.js에 만든다.
// 자리는 배선 격자 0.635mm의 배수이거나 그 가까이에 있다.
const BOARD={name:'game-console',w:76.2,h:44.45,t:1.6,r:1.5,hole:3.2,holes:[[3.81,3.81],[72.39,3.81],[3.81,40.64]],
  sig:.4,pow:.8,clr:.2,via:.8,viaHole:.4,ring:.05,pour:.3,edge:.8}; // 신호선과 전원선의 폭, 간격, 비아의 지름과 구멍, 솔더 마스크 여유, 동박면과의 간격, 테두리 여유
// ESP32-DevKitC V4의 핀. 기판 뒷면에 붙이므로 앞에서 보면 USB가 오른쪽이고 윗줄이 3V3에서 5V까지다
const U1_TOP=['3V3','EN','VP','VN','34','35','32','33','25','26','27','14','12','GND2','13','D2','D3','CMD','5V'],U1_BOT=['GND','23','22','TX','RX','21','GND3','19','18','5','17','16','4','0','2','15','D1','D0','CLK'];
// 발자국: 핀마다 [이름, x, y, 랜드 지름, 구멍 지름]. body는 외곽선 [x, y, 폭, 높이], round는 원 [x, y, 반지름]
const line=(names,d,h,pitch=2.54)=>names.map((n,i)=>[n,i*pitch,0,d,h]);
const FOOT={
  esp:()=>({pads:[...line(U1_TOP,1.7,1),...line(U1_BOT,1.7,1).map(([n,x,,d,h])=>[n,x,25.4,d,h])],body:[-1.29,-1.27,48.26,27.94]}),
  tact:()=>({pads:[['1',-3.25,-2.25,1.8,1],['1b',3.25,-2.25,1.8,1],['2b',-3.25,2.25,1.8,1],['2',3.25,2.25,1.8,1]],body:[-3,-3,6,6]}),
  oled:()=>({pads:line(['GND','VCC','SCL','SDA'],1.8,1),body:[-1.27,-1.27,10.16,2.54]}),
  wires:()=>({pads:[['+',0,0,2.2,1.3],['-',5.08,0,2.2,1.3]],body:[-1.4,-1.4,7.88,2.8]}),
  slide:()=>({pads:[['1',0,-2.5,1.7,1],['2',0,0,1.7,1],['3',0,2.5,1.7,1]],body:[-2,-5.8,4,11.6]}),
  diode:()=>({pads:[['A',0,0,2,1.1],['K',10.16,0,2,1.1]],body:[2.48,-1.35,5.2,2.7]}),
  res:()=>({pads:[['1',0,0,1.6,.8],['2',10.16,0,1.6,.8]],body:[1.78,-1.25,6.6,2.5]}),
  cap:()=>({pads:[['1',0,0,1.6,.8],['2',5.08,0,1.6,.8]],body:[.04,-1.25,5,2.5]}),
  elec:()=>({pads:[['+',0,0,1.6,.8],['-',2.54,0,1.6,.8]],round:[1.27,0,3.15]}),
  buzzer:()=>({pads:[['1',-2.54,0,1.8,.9],['2',2.54,0,1.8,.9]],round:[0,0,6.1]}),
};
// 자리: 기호 → [발자국, x, y, 뒷면이면 1]. x, y는 발자국의 원점(첫 핀이나 가운데)이다
const PLACE={U1:['esp',29.21,17.78,1],SW1:['tact',12.7,10.795],SW2:['tact',27.94,10.795],SW3:['tact',48.26,10.795],SW4:['tact',63.5,10.795],
  BT1:['wires',17.78,3.81],U3:['oled',34.29,3.81],C2:['cap',35.56,10.16],SW5:['slide',7.62,26.67],D1:['diode',7.62,35.56],C1:['elec',13.97,24.13,1],R1:['res',49.53,22.86],BZ1:['buzzer',54.61,33.02]};
const footOf=r=>{const[k,x,y,back]=PLACE[r];return{k,x,y,back:!!back,...FOOT[k]()}};
// 모든 랜드: {ref, pin, x, y, d, h, net}. 연결 정보에 없는 핀은 net이 비어 있다
function boardPads(NETS){const of={};for(const n in NETS)for(const p of NETS[n])of[p]=n;
  return Object.keys(PLACE).flatMap(ref=>{const f=footOf(ref);return f.pads.map(([pin,x,y,d,h])=>({ref,pin,x:f.x+x,y:f.y+y,d,h,net:of[ref+'.'+pin]}))})}
if(typeof module!=='undefined')module.exports={BOARD,PLACE,footOf,boardPads};
