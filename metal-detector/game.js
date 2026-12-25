// 금속 탐지기 조립 게임 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
assemblyGame({
  id:'metal-detector',title:'금속 탐지기',view:[-24,4,330],
  after:'실제 코일은 감은 모양이 흔들리면 금속이 없어도 소리가 납니다. 테이프로 단단히 묶고, 책상의 쇠다리에서 떨어진 곳에서 시험하세요.',
  stages:[
    {name:'프로그램 넣기',items:[],check:{text:'배선하기 전에 ESP32에 프로그램부터 넣습니다.',fx:'upload',say:'떨림이 없습니다: 코일을 아직 연결하지 않았으니 정상입니다.',done:'ESP32가 정상으로 시작했습니다.'}},
    {name:'3.3V 전원',items:STEPS[0].add,check:{text:'멀티미터의 빨간 막대를 T+에, 검은 막대를 T−에 댔습니다. 3.3V가 나옵니다.'}},
    {name:'떨림을 만드는 회로',items:STEPS[1].add,check:{text:'Q1의 C(10열)가 약 1.5V입니다. 0V나 3.3V에 붙어 있으면 Q1의 방향이나 R2를 다시 봅니다. 코일은 이제 1초에 약 5만 8천 번 떨리고 있습니다.'}},
    {name:'0과 1로 바꾸기',items:STEPS[2].add,check:{text:'떨림이 ESP32가 셀 수 있는 네모난 신호가 됐습니다. 시리얼 모니터를 열어 보세요.',fx:'press',label:'USB 꽂기',say:'기준 58,012.4 Hz (예시)',done:'떨림의 빠르기가 측정됩니다.'}},
    {name:'소리와 표시등',items:STEPS[3].add,check:{text:'세 가지를 모두 가까이 대 보세요.',fx:'metal',off:1,done:'금속만 골라냅니다.'}},
  ],
  pads:{...Object.fromEntries(['3V3','GND','27','25','26','23'].map(n=>['U1.'+n,'ESP32 '+n])),'L1.1':'코일 1','L1.2':'코일 2','BZ1.+':'부저 +','BZ1.-':'부저 −'},
  devices:[
    {ref:'U1',name:'ESP32',at:[26,64],turn:Math.PI/2,tag:[0,18],pads:Object.fromEntries(['3V3','GND','27','25','26','23'].map((n,i)=>['U1.'+n,[-22+i*8.4,-20]]))},
    {ref:'L1',name:'탐지 코일',at:[-108,-4],pads:{'L1.1':[62,10],'L1.2':[62,0]}},
    {ref:'BZ1',name:'부저',at:[76,38],tag:[0,17],pads:{'BZ1.+':[-14,-5],'BZ1.-':[-14,-13]}},
    {ref:'BT1',name:'보조배터리',at:[74,-20]},
  ],
},PARTS,LAYOUT,detectorBuild,el=>detector3d(el,()=>{}));
