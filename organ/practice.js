// 전자 오르간 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
assemblyPractice({
  id:'organ',title:'전자 오르간',view:[0,-6,280],
  after:'건반 저항은 값이 비슷해 헷갈리기 쉽습니다. 실제로 만들 때는 색띠를 읽고 멀티미터로 한 번 더 확인하면서 꽂으세요.',
  stages:[
    {name:'전원 레일',items:STEPS[0].add,check:{text:'멀티미터의 빨간 막대를 T+에, 검은 막대를 T−에 댔습니다. 6.2V가 나옵니다.'}},
    {name:'앰프',items:STEPS[1].add,check:{text:'U2의 5번 핀(11열)이 3.1V, 전원의 절반입니다. 볼륨 3번 단자를 손가락으로 만져 보세요.',fx:'hum',done:'웅! 앰프와 스피커가 정상입니다.'}},
    {name:'발진기',items:STEPS[2].add,check:{text:'555와 저항, 커패시터로 음을 만드는 회로가 완성됐습니다. 아직 건반이 없으니 펜을 27열에 직접 대 보세요.',fx:'pen',done:'높은 도가 났습니다. 펜이 닿을 때만 회로가 이어집니다.'}},
    {name:'건반',items:STEPS[3].add,check:{text:'낮은 도와 높은 도를 번갈아 들으며 RV1을 돌려, 높은 도의 주파수가 낮은 도의 정확히 두 배가 되게 맞추세요.',fx:'octave',done:'한 옥타브가 맞았습니다. 나머지 음은 저절로 맞습니다.'}},
    {name:'연주하기',items:[],check:{text:'건반을 눌러 작은 별을 연주해 보세요.',fx:'keys',done:'첫 연주 성공입니다.'}},
  ],
  pads:{'BT1.+':'스위치','BT1.-':'건전지 −','SP1.+':'스피커 +','SP1.-':'스피커 −','VR1.1':'볼륨 1','VR1.2':'볼륨 2','VR1.3':'볼륨 3','PEN1.1':'펜',...Object.fromEntries('낮은 도,레,미,파,솔,라,시,높은 도'.split(',').map((n,i)=>['KB1.'+(i+1),`건반 ${n}`]))},
  devices:[
    {ref:'BT1',name:'AA 건전지 4개',at:[-98,4],pads:{'BT1.-':[36,16]}},
    {ref:'SW1',name:'전원 스위치',at:[-66,50],tag:[0,9],pads:{'BT1.+':[13,-5]}},
    {ref:'VR1',name:'볼륨',at:[-28,58],tag:[24,0],pads:{'VR1.1':[-8,-18],'VR1.2':[0,-18],'VR1.3':[8,-18]}},
    {ref:'PEN1',name:'펜',at:[44,52],tag:[0,8],pads:{'PEN1.1':[-20,-9]}},
    {ref:'SP1',name:'스피커',at:[86,2],pads:{'SP1.+':[-34,16],'SP1.-':[-34,7]}},
    {ref:'KB1',name:'구리 테이프 건반',at:[0,-68],up:1,tag:[0,-28],pads:Object.fromEntries(Array.from({length:8},(_,i)=>['KB1.'+(i+1),[-91+i*26,28]]))},
  ],
  cables:[[[-70,30,2],[-74,46,-3],'#d3271f']],
},PARTS,LAYOUT,organBuild,el=>organ3d(el,()=>{}));
