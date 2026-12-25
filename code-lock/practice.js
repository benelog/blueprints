// 번호 자물쇠 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
assemblyPractice({
  id:'code-lock',title:'번호 자물쇠',view:[0,2,240],
  after:'비밀번호를 바꾸려면 버튼 열에서 20~23열로 가는 점퍼선만 옮기면 됩니다. 쓰지 않는 버튼은 19열로 모읍니다.',
  fx:({led,tone})=>({
    pad:(b,ok)=>{let q=[0,0,0,0];b.innerHTML=`<div class="btns">${[1,2,3,4,5,6].map(i=>`<button data-k="${i}">${i}</button>`).join('')}</div><p class="big" id="fxt">0000</p><p>3, 1, 6, 4 순서로 누르세요.</p>`;led(false);led(true,'LED2');
      b.onclick=e=>{const k=+e.target.dataset.k;if(!k)return;q=CODE.map((c,i)=>+(c===k&&(i===0||q[i-1])));tone(q.some(x=>x)?880:220,0,.08);led(false);led(true,q[3]?'LED1':'LED2');$('fxt').textContent=q.join('')+(q[3]?' 열림':'');if(q[3])ok()}}}),
  stages:[
    {name:'전원 레일',items:STEPS[0].add,check:{text:'멀티미터의 빨간 막대를 T+에, 검은 막대를 T−에 댔습니다. 5.0V가 나옵니다.'}},
    {name:'버튼',items:STEPS[1].add,check:{text:'버튼을 하나씩 누르며 신호 열의 전압을 측정했습니다. 누르면 5V, 떼면 0V입니다.'}},
    {name:'클록과 초기화',items:STEPS[2].add,check:{text:'3번 버튼을 누르고 있으면 34열 아래쪽(CLK)이 5V가 됩니다. 2번 버튼을 누르고 있으면 30열 아래쪽(CLR)이 0V가 됩니다.'}},
    {name:'플립플롭과 AND',items:STEPS[3].add,check:{text:'3번을 눌렀다 떼면 49열 아래쪽(첫째 Q)이 5V로 남습니다. 이어서 1번을 누르면 49열은 0V, 50열 위쪽(둘째 Q)은 5V가 됩니다.'}},
    {name:'출력',items:STEPS[4].add,check:{text:'빨간 LED가 켜져 있습니다. 비밀번호를 눌러 보세요.',fx:'pad',done:'초록 LED가 켜지고 구동 신호가 5V가 됩니다.'}},
  ],
  pads:{'J1.+':'USB +','J1.-':'USB −','J2.+':'구동 신호','J2.-':'구동 GND'},
  devices:[{ref:'J1',name:'USB-C 전원',at:[-58,50],tag:[0,14],pads:{'J1.+':[14,-3],'J1.-':[14,-11]}},{ref:'J2',name:'구동 신호 단자',at:[76,-48],up:1,tag:[-22,0],pads:{'J2.-':[-6,10],'J2.+':[4,10]}}],
},PARTS,LAYOUT,lockBuild,el=>lock3d(el,()=>{}));
