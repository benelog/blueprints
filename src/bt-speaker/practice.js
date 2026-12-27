// 블루투스 스피커 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
assemblyPractice({
  id:'bt-speaker',title:'블루투스 스피커',view:[0,2,278],
  after:'실제로 만들 때 프로그램을 다시 넣으려면 ESP32의 5V 선을 먼저 뽑으세요. USB 전원 두 개가 만나는 일을 막기 위해서입니다.',
  stages:[
    {name:'프로그램 넣기',items:[],check:{text:'배선하기 전에 ESP32에 프로그램부터 넣습니다. 끝나면 컴퓨터에서 뽑습니다.',fx:'upload',say:"준비 완료: 휴대전화에서 '내가 만든 스피커'를 찾으세요",done:'ESP32가 정상으로 시작했습니다.'}},
    {name:'전원',items:STEPS[0].add,check:{text:'멀티미터의 빨간 막대를 T+에, 검은 막대를 T−에 댔습니다. 5.0V가 나옵니다.'}},
    {name:'왼쪽 앰프',items:STEPS[1].add,check:{text:'SD 핀을 5V에 연결했으므로 이 앰프는 왼쪽 소리만 냅니다.',fx:'press',label:'USB 전원 꽂기',notes:[660],say:'왼쪽 스피커에서 한 음이 났습니다.',done:'왼쪽이 정상입니다.'}},
    {name:'오른쪽 앰프',items:STEPS[2].add,check:{text:'R2가 앰프 안의 저항과 전압을 나눠 SD 핀이 약 1V가 됐습니다. 오른쪽 소리만 고르라는 뜻입니다.',fx:'press',label:'USB 전원 다시 꽂기',notes:[660,880],say:'왼쪽에서 낮은 음, 오른쪽에서 높은 음이 났습니다.',done:'스테레오가 맞습니다.'}},
    {name:'표시등과 볼륨',items:STEPS[3].add,check:{text:'이제 휴대전화의 블루투스 설정에서 스피커를 찾아 연결하세요.',fx:'pair',done:'음악이 나옵니다.'}},
  ],
  pads:{...Object.fromEntries(['3V3','5V','GND','27','26','22','34','19'].map(n=>['U1.'+n,'ESP32 '+n])),'J1.+':'USB 전원 +','J1.-':'USB 전원 −','VR1.1':'볼륨 1','VR1.2':'볼륨 2','VR1.3':'볼륨 3','SP1.+':'왼쪽 스피커 +','SP1.-':'왼쪽 스피커 −','SP2.+':'오른쪽 스피커 +','SP2.-':'오른쪽 스피커 −','U2.OUT+':'왼쪽 앰프 +','U2.OUT-':'왼쪽 앰프 −','U3.OUT+':'오른쪽 앰프 +','U3.OUT-':'오른쪽 앰프 −'},
  devices:[
    {ref:'U1',name:'ESP32',at:[2,62],turn:Math.PI/2,tag:[0,18],pads:Object.fromEntries(['27','26','22','3V3','34','19','5V','GND'].map((n,i)=>['U1.'+n,[-28+i*8,-20]]))},
    {ref:'J1',name:'USB-C 전원',at:[-62,54],tag:[0,15],pads:{'J1.+':[-5,-15],'J1.-':[5,-15]}},
    {ref:'VR1',name:'볼륨',at:[62,58],tag:[0,17],pads:{'VR1.1':[-8,-19],'VR1.2':[0,-19],'VR1.3':[8,-19]}},
    {ref:'SP1',name:'왼쪽 스피커',at:[-86,-22],pads:{'SP1.+':[36,2],'SP1.-':[36,-7]}},
    {ref:'SP2',name:'오른쪽 스피커',at:[86,-22],pads:{'SP2.+':[-36,2],'SP2.-':[-36,-7]}},
  ],
  extraPads:{'U2.OUT+':[-26.53,-10.2,14],'U2.OUT-':[-21.73,-10.2,14],'U3.OUT+':[-3.67,-10.2,14],'U3.OUT-':[1.13,-10.2,14]},
},PARTS,LAYOUT,speakerBuild,el=>bt3d(el,()=>{}));
