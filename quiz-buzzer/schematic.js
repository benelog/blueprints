// 회로도(drawSchematic)와 첫 화면의 논리 그림(drawLogic). K는 assets/logic.js의 logicKit이다.
// NAND 두 개를 엇갈려 이은 SR 래치. 위 게이트의 출력이 Q, 아래가 Q̅다.
const latch=(K,x,y1,y2,g1,g2,swap)=>K.gate('U1',g1,x,y1,{swap})+K.gate('U1',g2,x,y2)
  +K.w([x+76,y1],[x+92,y1],[x+92,y1+32],[x-18,y2-32],[x-18,y2-10],[x,y2-10])
  +K.w([x+76,y2],[x+92,y2],[x+92,y2-32],[x-18,y1+32],[x-18,y1+10],[x,y1+10]);
function drawSchematic(K){
  const{w,dot,gnd,up,tag,t}=K;let s='';
  // 래치와 버튼
  [[150,270,0,1,false,'SW1','R1','QB','A 버튼'],[500,620,2,3,true,'SW2','R2','QA','B 버튼']].forEach(([y1,y2,a,b,sw,S,R,other,name])=>{const y=y1-10;
    s+=latch(K,430,y1,y2,a,b,sw)+tag(other,150,y,'r')+K.btn(S,name,150,270,y,[2,1])+w([270,y],[430,y])+dot(300,y)+K.rv(R,'10kΩ',300,y-90,y)+up(300,y-90)+w([430,y2+10],[370,y2+10])});
  s+=w([370,280],[370,630])+dot(370,340)+w([270,340],[370,340])+K.btn('SW3','초기화',150,270,340,[2,1])+w([150,340],[130,340],[130,352])+gnd(130,352)+dot(300,340)+K.rv('R3','10kΩ',300,245,340)+up(300,245);
  // 출력: LED와 다른 쪽 버튼
  s+=dot(522,150)+w([522,150],[640,150])+dot(600,150)+w([600,150],[600,108],[620,108])+tag('QA',620,108)+K.rh('R4','1kΩ',640,770,150)+w([770,150],[790,150])+K.ledv('LED1','A',790,150,235)+gnd(790,235);
  s+=dot(522,500)+w([522,500],[640,500])+dot(600,500)+w([600,500],[600,560],[620,560])+tag('QB',620,560)+K.rh('R5','1kΩ',640,770,500)+w([770,500],[790,500])+K.ledv('LED2','B',790,500,585)+gnd(790,585);
  // 다이오드 OR와 부저
  s+=w([600,150],[600,300],[640,300])+K.dh('D1','1N4148',640,740,300)+w([600,500],[600,400],[640,400])+K.dh('D2','1N4148',640,740,400)+w([740,300],[780,300],[780,400],[740,400])+dot(780,350)
    +K.rh('R6','4.7kΩ',780,890,350)+w([890,350],[900,350])+K.npn('Q1','BC547B',934,350)+w([948,394],[948,404])+gnd(948,404);
  K.pin('BZ1.+',948,190);K.pin('BZ1.-',948,280);
  s+=K.g('BZ1',`<path ${K.I} d="M948 190V215M948 255V280M926 215h44v40h-44z"/>`+t(948,240,'BZ','middle')+K.lab(982,232,'BZ1','5V'),920,190,110,90)+w([948,280],[948,306])+up(948,190);
  // 전원
  s+=K.power('U1','C1',1090,130)+K.ic('J1','USB-C 5V',1070,400,110,110,{R:[['+','5V',425],['-','GND',485]]})+w([1194,425],[1240,425])+w([1194,485],[1240,485])+K.cv('C2','47µF',1240,425,485,1)+up(1240,425)+gnd(1240,485);
  return s;
}
function drawLogic(K){
  const{w,dot,gnd,tag,bit,t}=K,x=236;let s='';
  [[90,200,0,1,false,'SW1','B의 Q','QB','SA','QA','QAN'],[340,450,2,3,true,'SW2','A의 Q','QA','SB','QB','QBN']].forEach(([y1,y2,a,b,sw,S,txt,other,SN,Q,QN])=>{const y=y1-10;
    s+=latch(K,x,y1,y2,a,b,sw)+tag(other,72,y,'r',txt)+K.btn(S,'',72,136,y,[2,1])+w([136,y],[x,y])+bit(SN,166,y)+w([x,y2+10],[196,y2+10])
      +dot(328,y1)+w([328,y1],[430,y1])+w([328,y2],[352,y2])+bit(Q,x+34,y1)+bit(QN,x+34,y2)});
  s=s.replaceAll('>SW1</text>','>A 버튼</text>').replaceAll('>SW2</text>','>B 버튼</text>');
  s+=w([196,210],[196,460])+dot(196,265)+w([136,265],[196,265])+K.btn('SW3','',72,136,265,[2,1])+w([72,265],[52,265],[52,275])+gnd(52,275)+bit('RN',166,265);
  s=s.replaceAll('>SW3</text>','>초기화</text>');
  for(const[n,y,c]of[['A',90,'a'],['B',340,'b']])s+=`<g id="l${c}"><circle cx="478" cy="${y}" r="62" fill="#ff5a48" class="halo" opacity="0"/><circle cx="478" cy="${y}" r="42" stroke="#17160f" stroke-width="3"/><text x="478" y="${y+13}" text-anchor="middle" font-size="36" font-weight="700">${n}</text></g>`;
  return s+t(362,206,'Q̅','start','--soft',17)+t(362,456,'Q̅','start','--soft',17)+t(396,82,'Q','start','--soft',17)+t(396,332,'Q','start','--soft',17);
}
if(typeof module!=='undefined')module.exports={drawSchematic,drawLogic};
