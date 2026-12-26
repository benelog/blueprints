// 인쇄 기판의 치수, 부품의 자리, 거버 파일. 단위는 mm이고 왼쪽 위가 원점, x는 오른쪽, y는 아래쪽이다.
// 부품의 자리는 2.54mm(P) 단위로 쓴다. 배선(TRACKS)은 tools/pcb.mjs route가 만들어 tracks.js에 넣는다.
const P=2.54;
const BOARD={w:200,h:132,t:1.6,r:3,hole:3.2,holes:[[4,4],[111,4],[196,4],[4,128],[111,128],[196,128]],
  sig:.3,pow:.5,clr:.2,via:.8,viaHole:.4,ring:.05,pour:.3,edge:.8}; // 신호선 폭, 전원선 폭, 간격, 비아의 지름과 구멍, 솔더 마스크 여유, 동박면과의 간격, 테두리 여유
// 발자국: 핀마다 [이름, x, y, 랜드 지름, 구멍 지름]. x, y는 mm. body는 실크 외곽선 [x, y, 폭, 높이](mm)
const FOOT={
  // 홈이 왼쪽인 DIP. 1번 핀이 왼쪽 아래이고 아랫줄이 1번부터, 윗줄은 오른쪽부터 이어진다
  dip:(n,d=1.6,h=.8)=>({pads:[...Array(n).keys()].map(i=>i<n/2?[i+1,i*P,3*P,d,h]:[i+1,(n-1-i)*P,0,d,h]),body:[-1.2,.7,(n/2-1)*P+2.4,3*P-1.4]}),
  dsw:n=>({...FOOT.dip(n*2),body:[(n-1)*P/2-(n*P+1.5)/2,-1.2,n*P+1.5,3*P+2.4]}),
  res:()=>({pads:[[1,0,0,1.6,.8],[2,4*P,0,1.6,.8]],body:[2*P-3.3,-1.25,6.6,2.5]}),
  diodeV:()=>({pads:[['K',0,0,1.6,.8],['A',0,3*P,1.6,.8]],body:[-.95,1.5*P-2,1.9,4]}),
  diodeH:()=>({pads:[['A',0,0,2,1.1],['K',4*P,0,2,1.1]],body:[2*P-2.6,-1.35,5.2,2.7]}),
  sip9:()=>({pads:[...Array(9).keys()].map(i=>[i+1,i*P,0,1.6,.8]),body:[-1.3,-1.25,8*P+2.6,2.5]}),
  led:()=>({pads:[['A',0,0,1.6,.8],['K',0,P,1.6,.8]],round:[0,P/2,1.5]}),
  cap:()=>({pads:[[1,0,0,1.6,.8],[2,0,2*P,1.6,.8]],body:[-1.25,P-2.5,2.5,5]}),
  capH:()=>({pads:[[1,0,0,1.6,.8],[2,2*P,0,1.6,.8]],body:[P-2.5,-1.25,5,2.5]}),
  elec:()=>({pads:[['+',0,0,1.6,.8],['-',P,0,1.6,.8]],round:[P/2,0,3.15]}),
  ptc:()=>({pads:[[1,0,0,1.6,.8],[2,2*P,0,1.6,.8]],body:[P-3.7,-1.55,7.4,3.1]}),
  term:()=>({pads:[['+',0,0,2.6,1.3],['-',2*P,0,2.6,1.3]],body:[P-5.08,-4,10.16,8]}),
  tact:()=>({pads:[[1,0,0,1.8,1],[2,6.5,0,1.8,1],[3,0,4.5,1.8,1],[4,6.5,4.5,1.8,1]],body:[.25,-.75,6,6]}),
  slide:()=>({pads:[[1,0,0,1.7,.9],[2,P,0,1.7,.9],[3,2*P,0,1.7,.9]],body:[P-4.3,-1.9,8.6,3.8]}),
  trim:()=>({pads:[[1,0,0,1.6,.8],[2,P,P,1.6,.8],[3,2*P,0,1.6,.8]],body:[P-4.765,-4.78,9.53,9.53]}),
};
// 자리: 기호 → [발자국, x, y, 인자]. x, y의 단위는 P
const PLACE={U10:['dip',6,3,16],U11:['dip',23,3,16],RN4:['sip9',5,42],U12:['dip',6,44,20],RN3:['sip9',24,47],
  J1:['term',72,3],F1:['ptc',66,3],D129:['diodeH',66,7],C18:['elec',62,3],LED19:['led',59,3],R3:['res',58,7],
  U4:['dip',47,6,16],U9:['dip',47,13,16],U13:['dip',58,13,14],U8:['dip',69,13,14],LED17:['led',74,9],R1:['res',68,10],
  U1:['dip',47,23,16],U2:['dip',58,23,16],U3:['dip',69,23,16],RN1:['sip9',49,21],RN2:['sip9',62,21],
  U5:['dip',47,30,16],U6:['dip',58,30,16],U7:['dip',69,30,16],
  U14:['dip',47,37,14],R4:['res',57,37],C15:['capH',63,37],R6:['res',57,39],VR1:['trim',65,40],C17:['elec',70,38],R5:['res',57,41],C16:['capH',71,41],LED18:['led',55,41],R2:['res',49,42],RN5:['sip9',66,44],
  SW3:['slide',47,47],SW1:['tact',53,47],SW2:['tact',60,47],SW4:['dsw',70,47,4]};
for(let i=1;i<=14;i++){const[,x,y]=PLACE['U'+i];PLACE['C'+i]=['cap',x-2,y]}
for(let k=0;k<4;k++)for(let b=0;b<4;b++)PLACE[`LED${k*4+b+1}`]=['led',[47,58,69,47][k]+(3-b)*2,k===3?2:18];
for(let b=0;b<8;b++)PLACE['LED'+(20+b)]=['led',21+(7-b)*2,43];
for(let a=0;a<16;a++){const x=4+10*(a>>2),y=9+8*(a%4);PLACE['M'+a]=['dsw',x,y,8];for(let b=0;b<8;b++)PLACE['D'+(a*8+b+1)]=['diodeV',x+7-b,y+4]}
const footOf=r=>{const[k,x,y,n]=PLACE[r],f=FOOT[k](n);return{k,x:x*P,y:y*P,n,...f}};
// 모든 랜드: {ref, pin, x, y, d, h, net}
function boardPads(NETS){
  const of={};for(const n in NETS)for(const p of NETS[n])of[p]=n;
  return Object.keys(PLACE).flatMap(ref=>{const f=footOf(ref);return f.pads.map(([pin,x,y,d,h])=>({ref,pin,x:f.x+x,y:f.y+y,d,h,net:of[ref+'.'+pin]}))});
}
if(typeof module!=='undefined')module.exports={P,BOARD,FOOT,PLACE,footOf,boardPads};
