// CO2 측정기 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
assemblyPractice({
  id:'air-monitor',title:'CO₂ 측정기',view:[-6,6,250],
  after:'실제 센서는 처음 켠 뒤 값이 자리를 잡는 데 몇 분이 걸립니다. 모듈마다 핀 순서가 다르니 기판에 인쇄된 이름을 보고 연결하세요.',
  stages:[
    {name:'프로그램 넣기',items:[],check:{text:'배선하기 전에 ESP32에 프로그램부터 넣습니다. 불량 보드를 먼저 걸러낼 수 있습니다.',fx:'upload',say:'시작 실패: SCD41. 센서를 아직 연결하지 않았으니 정상입니다.',done:'ESP32가 정상으로 시작했습니다.'}},
    {name:'3.3V 전원',items:STEPS[0].add,check:{text:'멀티미터의 빨간 막대를 T+에, 검은 막대를 T−에 댔습니다. 3.3V가 나옵니다. 5V가 나오면 ESP32의 다른 핀에 꽂은 것입니다.'}},
    {name:'화면',items:STEPS[1].add,check:{text:'8열이 SDA, 11열이 SCL입니다. 화면과 센서가 이 두 줄을 함께 씁니다.',fx:'press',label:'USB 꽂기',say:'화면: 센서가 없습니다. 배선 확인',done:'글자가 나오면 화면이 정상입니다.'}},
    {name:'CO₂ 센서',items:STEPS[2].add,check:{text:'센서를 이미 있는 두 줄에 더했습니다. 주소가 달라서 서로 섞이지 않습니다.',fx:'press',label:'USB 다시 꽂기',say:'화면: 742 ppm, 23.4°C, 41%',done:'5초 뒤 첫 측정값이 나왔습니다.'}},
    {name:'LED와 버튼',items:STEPS[3].add,check:{text:'사람의 날숨에는 CO₂가 약 4만 ppm 들어 있습니다. 입김을 불어 LED가 바뀌는지 보세요.',fx:'breath',done:'농도에 따라 초록, 노랑, 빨강이 차례로 켜졌습니다.'}},
  ],
  pads:{...Object.fromEntries(['3V3','GND','21','22','25','26','27','23'].map(n=>['U1.'+n,'ESP32 '+n])),...Object.fromEntries(['VDD','GND','SDA','SCL'].map(n=>['U2.'+n,'센서 '+n])),...Object.fromEntries(['GND','VCC','SCL','SDA'].map(n=>['U3.'+n,'화면 '+n]))},
  devices:[
    {ref:'U1',name:'ESP32',at:[24,62],turn:Math.PI/2,tag:[0,18],pads:Object.fromEntries(['3V3','GND','21','22','25','26','27','23'].map((n,i)=>['U1.'+n,[-23+i*6.6,-20]]))},
    {ref:'U2',name:'CO₂ 센서',at:[-62,56],tag:[0,14],pads:Object.fromEntries(['VDD','GND','SDA','SCL'].map((n,i)=>['U2.'+n,[-9.6+i*6.4,-16]]))},
    {ref:'U3',name:'화면',at:[-22,-54],up:1,tag:[26,0],pads:Object.fromEntries(['GND','VCC','SDA','SCL'].map((n,i)=>['U3.'+n,[-9.6+i*6.4,19]]))},
  ],
},PARTS,LAYOUT,airBuild,el=>air3d(el,()=>{}));
