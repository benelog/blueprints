// 전자 주사위 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
{
const FACE=[[7],[1,2],[1,2,7],[1,2,3,4],[1,2,3,4,7],[1,2,3,4,5,6]];
assemblyPractice({
  id:'electronic-dice',title:'전자 주사위',view:[0,8,230],
  after:'실제로 만들 때는 다이오드 여섯 개의 띠가 모두 오른쪽인지, 하나뿐인 BC557이 28열에 있는지 먼저 확인하세요.',
  fx:({led,tone,onQuiet})=>({
    group:(b,ok)=>{const n=[['LED1','LED2'],['LED3','LED4'],['LED5','LED6'],['LED7']],l=['44열(위)과 5V','57열(아래)과 GND','62열(위)과 GND','59열(아래)과 GND'];let k=0;b.innerHTML='<button id="fx1">다음 묶음에 점퍼선 대기</button><p id="fxt"></p>';$('fx1').onclick=()=>{led(false);n[k%4].forEach(r=>led(true,r));$('fxt').textContent=l[k%4]+'를 이었습니다. '+n[k%4].join(', ')+'이 켜집니다.';if(++k>=4)ok()}},
    roll:(b,ok)=>{b.innerHTML='<button id="fx1">누르고 있다가 떼기</button><p class="big" id="fxt"></p>';let t;$('fx1').onclick=()=>{clearInterval(t);let i=0;t=setInterval(()=>{const f=Math.floor(Math.random()*6);led(false);FACE[f].forEach(x=>led(true,'LED'+x));tone(400+f*60,0,.03,.03);if(++i>12){clearInterval(t);$('fxt').textContent='눈 '+(f+1);ok()}},70)};onQuiet(()=>clearInterval(t))}}),
  stages:[
    {name:'전원 레일',items:STEPS[0].add,check:{text:'멀티미터의 빨간 막대를 T+에, 검은 막대를 T−에 댔습니다. 5.0V가 나옵니다.'}},
    {name:'클록',items:STEPS[1].add,check:{text:'555의 출력(8열 아래쪽)에서 평균 전압 2.6V가 나옵니다. HIGH와 LOW를 1초에 약 1,460번 반복하고 있습니다. 숫자는 계산값입니다.'}},
    {name:'카운터와 버튼',items:STEPS[2].add,check:{text:'버튼을 뗀 상태에서 U2의 출력 3, 2, 4, 7, 10, 1번 핀 가운데 하나만 5V입니다. 버튼을 누르는 동안에는 여섯 핀 모두 평균 약 0.8V입니다.'}},
    {name:'주사위 눈',items:STEPS[3].add,check:{text:'아직 디코딩 회로가 없습니다. 점퍼선으로 LED 묶음을 하나씩 켜 보세요.',fx:'group',done:'일곱 개가 모두 켜집니다.',off:1}},
    {name:'디코딩',items:STEPS[4].add,check:{text:'다이오드와 트랜지스터가 카운터의 상태를 눈 모양으로 바꿉니다. 주사위를 굴려 보세요.',fx:'roll',done:'전자 주사위가 완성됐습니다.'}},
  ],
  pads:{'J1.+':'USB +','J1.-':'USB −'},
  devices:[{ref:'J1',name:'USB-C 전원',at:[-62,50],tag:[0,14],pads:{'J1.+':[-14,-4],'J1.-':[-14,-12]}}],
},PARTS,LAYOUT,diceBuild,el=>dice3d(el,()=>{}));
}
