{
// 부품을 위에서 끼우되, 받침판의 아래에서 끼우는 부품은 앞쪽에서 가져온다
const from={FT:[0,-30,60],LT:[0,20,120],IR:[0,20,120],LN:[-30,-6,60],RT:[-30,-6,60],SL:[-90,0,0]};
mechPractice({id:'microscope',title:'스마트폰 현미경',dir:[-.7,.42,1],rate:.7,parts:PARTS.map(p=>({...p,ex:from[p.ref]||[0,70,0]})),steps:STEPS,build:microBuild,after:'실제로 만들 때는 스마트폰 받침판 아랫면과 재물대 윗면의 간격이 6.7mm인지 먼저 확인하세요. 지름 6mm 렌즈는 어린이의 손이 닿지 않는 곳에 보관합니다.'})
}
