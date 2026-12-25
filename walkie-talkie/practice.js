// 무전기 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
assemblyPractice({
  id:'walkie-talkie',title:'무전기',view:[-8,6,250],
  after:'무전기는 두 대가 있어야 통화할 수 있습니다. 같은 순서로 한 대를 더 만드세요. 실제 보드는 핀 위치가 실습과 다르니 보드에 인쇄된 번호를 보고 연결하세요.',
  stages:[
    {name:'프로그램 넣기',items:[],check:{text:'배선하기 전에 ESP32에 프로그램부터 넣습니다. 불량 보드를 먼저 걸러낼 수 있습니다.',fx:'upload',say:'준비 완료: 채널 6, 그룹 1',done:'ESP32가 정상으로 시작했습니다.'}},
    {name:'전원과 앰프',items:STEPS[0].add,check:{text:'보조배터리의 USB를 꽂아 앰프를 시험합니다. 프로그램이 시작하면서 두 음을 냅니다.',fx:'boot',done:'삐-삑! 앰프와 스피커가 정상입니다.'}},
    {name:'송신 버튼과 표시등',items:STEPS[1].add,check:{text:'버튼을 누르면 23번 핀이 0V가 되고, 프로그램이 19번 핀으로 LED를 켭니다.',fx:'led',off:1,done:'누르는 동안 LED가 켜집니다.'}},
    {name:'마이크와 볼륨',items:STEPS[2].add,check:{text:'아래쪽 + 레일이 3.3V입니다. 말을 하자 시리얼 모니터의 마이크 최댓값이 300에서 9,000으로 뛰었습니다. 숫자는 예시입니다.'}},
    {name:'통화하기',items:[],check:{text:'버튼을 누르고 말한 뒤 떼 보세요.',fx:'ptt',off:1,done:'통화 성공입니다.'}},
  ],
  pads:{'U1.5V':'ESP32 5V','U1.GND':'ESP32 GND','U1.3V3':'ESP32 3V3',...Object.fromEntries([27,26,22,21,23,19,32,25,33,34].map(n=>['U1.'+n,'ESP32 '+n])),'MIC1.VDD':'마이크 VDD','MIC1.GND':'마이크 GND','MIC1.L/R':'마이크 L/R','MIC1.SCK':'마이크 SCK','MIC1.WS':'마이크 WS','MIC1.SD':'마이크 SD','VR1.1':'볼륨 1','VR1.2':'볼륨 2','VR1.3':'볼륨 3','SP1.+':'스피커 +','SP1.-':'스피커 −','U2.OUT+':'앰프 +','U2.OUT-':'앰프 −'},
  devices:[
    {ref:'U1',name:'ESP32',at:[-6,62],turn:Math.PI/2,tag:[0,18],pads:Object.fromEntries(['3V3','5V','GND','32','25','33','27','26','22','21','34','23','19'].map((n,i)=>['U1.'+n,[-37+i*6.2,-20]]))},
    {ref:'BT1',name:'USB 보조배터리',at:[-88,0]},
    {ref:'MIC1',name:'마이크',at:[-22,-56],up:1,pads:{'MIC1.VDD':[-15.5,14],'MIC1.GND':[-9.3,14],'MIC1.L/R':[-3.1,14],'MIC1.SCK':[3.1,14],'MIC1.WS':[9.3,14],'MIC1.SD':[15.5,14]}},
    {ref:'VR1',name:'볼륨',rot:[Math.PI/2,0,0],at:[34,-58],up:1,pads:{'VR1.1':[-7,16],'VR1.2':[0,16],'VR1.3':[7,16]}},
    {ref:'SP1',name:'스피커',at:[76,-8],pads:{'SP1.+':[-27,8],'SP1.-':[-27,0]}},
  ],
  extraPads:{'U2.OUT+':[-13.8,-10.2,14],'U2.OUT-':[-9,-10.2,14]},
  cables:[[[-76,48,-3],[-33,62,-3],'#22211a']],
},PARTS,LAYOUT,walkieBuild,el=>walkie3d(el,()=>{}));
