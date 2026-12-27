// 퀴즈 버저 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
assemblyPractice({
  id:'quiz-buzzer',title:'퀴즈 버저',view:[0,-6,300],
  after:'실제로 만들 때는 버튼을 연결하기 전에 멀티미터로 A와 B의 출력이 모두 0V인지 확인하세요. 버튼의 두 선은 서로 바뀌어도 됩니다.',
  fx:({tone})=>({race:(b,ok)=>{let w='';b.innerHTML='<div class="btns"><button data-b="A">A 누르기</button><button data-b="B">B 누르기</button><button data-b="R">초기화</button></div><p class="big" id="fxt">둘 다 꺼짐</p>';const seen=new Set;
    b.onclick=e=>{const k=e.target.dataset.b;if(!k)return;if(k==='R'){w='';$('fxt').textContent='둘 다 꺼짐'}else if(!w){w=k;seen.add(k);tone(880,0,.25);$('fxt').textContent=k+' LED만 켜짐'}else $('fxt').textContent=`${w} LED 유지. ${k===w?'이미 켜져 있습니다.':k+'는 늦어서 바뀌지 않습니다.'}`;if(seen.size>1)ok()}}}),
  stages:[
    {name:'전원 레일',items:STEPS[0].add,check:{text:'멀티미터의 빨간 막대를 T+에, 검은 막대를 T−에 댔습니다. 5.0V가 나옵니다.'}},
    {name:'래치와 LED',items:STEPS[1].add,check:{text:'3번 핀(14열)과 8번 핀(18열)의 전압을 측정했습니다. 전원을 켠 직후에는 어느 쪽이든 켜져 있을 수 있습니다. 다음 단계의 초기화 버튼으로 끕니다.'}},
    {name:'버튼',items:STEPS[2].add,check:{text:'두 버튼을 번갈아 먼저 눌러 보세요. 다시 겨루려면 초기화를 누릅니다.',fx:'race',done:'먼저 누른 쪽만 켜지고 그대로 유지됩니다.'}},
    {name:'부저',items:STEPS[3].add,check:{text:'다이오드 두 개가 OR 회로를 이뤄, 누가 눌러도 부저가 울립니다.',fx:'press',label:'A 버튼 누르기',notes:[2000,2000],say:'삐. 초기화할 때까지 소리가 이어집니다.',done:'퀴즈 버저가 완성됐습니다.'}},
  ],
  pads:{'J1.+':'USB +','J1.-':'USB −','SW1.1':'A 버튼 1','SW1.2':'A 버튼 2','SW2.1':'B 버튼 1','SW2.2':'B 버튼 2','SW3.1':'초기화 1','SW3.2':'초기화 2','LED1.A':'A LED +','LED1.K':'A LED −','LED2.A':'B LED +','LED2.K':'B LED −','BZ1.+':'부저 +','BZ1.-':'부저 −'},
  devices:[
    {ref:'J1',name:'USB-C 전원',at:[-62,48],tag:[0,14],pads:{'J1.+':[13,3],'J1.-':[13,-6]}},
    {ref:'LED2',name:'B LED',at:[14,52],tag:[0,12],pads:{'LED2.K':[-4,-10],'LED2.A':[4,-10]}},
    {ref:'BZ1',name:'부저',at:[60,50],tag:[0,17],pads:{'BZ1.+':[-5,-16],'BZ1.-':[5,-16]}},
    {ref:'SW1',name:'A 버튼',at:[-82,-56],up:1,tag:[0,-23],pads:{'SW1.1':[-6,22],'SW1.2':[6,22]}},
    {ref:'LED1',name:'A LED',at:[-46,-52],up:1,tag:[0,-12],pads:{'LED1.K':[-4,11],'LED1.A':[4,11]}},
    {ref:'SW3',name:'초기화',at:[8,-54],up:1,tag:[0,-15],pads:{'SW3.1':[-6,14],'SW3.2':[6,14]}},
    {ref:'SW2',name:'B 버튼',at:[74,-50],up:1,tag:[0,-23],pads:{'SW2.1':[6,22],'SW2.2':[-6,22]}},
  ],
},PARTS,LAYOUT,buzzerBuild,el=>buzzer3d(el,()=>{}));
