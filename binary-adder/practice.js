// 4비트 덧셈기 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
assemblyPractice({
  id:'binary-adder',title:'4비트 덧셈기',view:[0,8,230],
  after:'실제로 만들 때는 한 자리를 완성할 때마다 덧셈을 시험하세요. 틀린 결과가 나오면 그 자리의 점퍼선만 확인하면 됩니다.',
  fx:({led})=>({
    truth:(b,ok)=>{let k=-1;b.innerHTML='<button id="fx1">다음 줄 시험하기</button><p class="big" id="fxt"></p>';$('fx1').onclick=()=>{k=(k+1)%8;const[a,x,c]=[k>>2&1,k>>1&1,k&1],s=a+x+c;led(false);if(s&1)led(true,'LED1');if(s>1)led(true,'LED5');$('fxt').textContent=`A ${a}, B ${x}, Cin ${c} → 자리올림 ${s>>1}, 합 ${s&1}`;if(k===7)ok()}},
    add:(b,ok,c)=>{b.innerHTML=`<p>${c.q}</p><button id="fx1">스위치 올리기</button><p class="big" id="fxt"></p>`;$('fx1').onclick=()=>{led(false);for(let i=0;i<5;i++)if(c.sum>>i&1)led(true,'LED'+(i+1));$('fxt').textContent=`LED ${c.sum.toString(2).padStart(5,'0')} = ${c.sum}`;ok()}}}),
  stages:[
    {name:'전원과 입력 스위치',items:STEPS[0].add,check:{text:'스위치를 하나씩 올리며 신호 열의 전압을 측정했습니다. 올리면 5V, 내리면 0V입니다.'}},
    {name:'전가산기 한 자리',items:STEPS[1].add,check:{text:'1의 자리만 완성했습니다. 진리표 8줄을 차례로 시험하세요. Cin은 j27의 점퍼선을 + 레일로 옮겨 1로 만들고, 자리올림은 44열에서 50열로 임시 점퍼선을 꽂아 LED5로 봅니다.',fx:'truth',done:'8줄이 모두 맞습니다. Cin 점퍼선을 GND로 되돌리고 임시 점퍼선을 뽑습니다.',off:1}},
    {name:'둘째 자리',items:STEPS[2].add,check:{text:'두 자리까지 연결했습니다.',fx:'add',q:'A 스위치 2와 1(3), B 스위치 1을 올립니다. 3 + 1은?',sum:4,done:'4의 자리는 아직 없어 LED3은 꺼져 있습니다. 실제로는 임시 점퍼선으로 확인합니다.',off:1}},
    {name:'넷째 자리까지',items:STEPS[3].add,check:{text:'네 자리가 모두 이어졌습니다.',fx:'add',q:'스위치 여덟 개를 모두 올립니다. 15 + 15는?',sum:30,done:'11110, 30입니다. 덧셈기가 완성됐습니다.'}},
  ],
  pads:{'J1.+':'USB +','J1.-':'USB −'},
  devices:[{ref:'J1',name:'USB-C 전원',at:[-80,50],tag:[0,14],pads:{'J1.+':[14,-4],'J1.-':[22,-4]}}],
},PARTS,LAYOUT,adderBuild,el=>adder3d(el,()=>{}));
