// 빛 통신기 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
assemblyPractice({
  id:'light-link',title:'빛 통신기',view:[0,4,262],
  after:'빛 통신기는 두 대가 있어야 글자를 주고받습니다. 같은 순서로 한 대를 더 만드세요. 실제 보드는 핀 위치가 실습과 다르니 보드에 인쇄된 번호를 보고 연결하세요.',
  stages:[
    {name:'프로그램 넣기',items:[],check:{text:'배선하기 전에 ESP32에 프로그램부터 넣습니다. 시작할 때 CRC 함수를 시험한 결과가 나옵니다.',fx:'upload',say:'준비 완료: 500bit/s, CRC 시험 0xF4',done:'시험값 0xF4가 맞습니다. ESP32가 정상으로 시작했습니다.'}},
    {name:'전원과 수신 회로',items:STEPS[0].add,check:{text:'USB를 꽂고 직렬 모니터에 /level을 입력합니다. 센서가 아직 없으므로 R2와 R3가 나눈 전압만 나와야 합니다.',fx:'press',label:'/level 입력하기',say:'센서 300mV',done:'기준 전압이 맞습니다. 허용 범위는 240~360mV입니다.'}},
    {name:'포토트랜지스터',items:STEPS[1].add,check:{text:'센서를 손으로 가렸을 때와 손전등을 비췄을 때의 전압을 비교합니다.',fx:'flash',done:'빛을 비추자 전압이 올라갔습니다. C와 E가 바르게 연결되었습니다.'}},
    {name:'송신 LED',items:STEPS[2].add,check:{text:'/aim을 입력하면 시험 신호를 1초에 두세 번 보냅니다.',fx:'press',label:'/aim 입력하기',light:1,say:'LED1이 짧게 깜박입니다.',notes:[],done:'송신부가 정상입니다.'}},
    {name:'버튼과 표시등',items:STEPS[3].add,check:{text:'버튼을 누릅니다. 아직 상대가 없으므로 응답이 오지 않아야 정상입니다.',fx:'alone',done:'8번 보낸 뒤 멈췄습니다. 버튼, 노란 LED, 재전송이 모두 동작합니다.'}},
    {name:'차광통과 방향 맞추기',items:[],check:{text:'센서를 차광통에 넣고 두 대를 1m 떨어뜨렸습니다. 상대의 모니터를 보며 방향을 맞춥니다.',fx:'aim',done:'두 대가 마주 봅니다. 반대 방향도 같은 방법으로 맞춥니다.'}},
    {name:'글자 보내고 빛 가리기',items:[],check:{text:'그냥 보낸 결과와 빛을 가리고 보낸 결과를 비교합니다.',fx:'talk',done:'가려진 프레임을 다시 보내 문장이 한 번만 완성되었습니다.'}},
  ],
  fx:({tone,led,onQuiet})=>{const $=i=>document.getElementById(i),later=[],after=(f,ms)=>later.push(setTimeout(f,ms)),stop=()=>later.splice(0).forEach(clearTimeout);return{
    flash:(b,ok)=>{const seen=new Set;b.innerHTML='<div class="btns"><button data-m="dark">손으로 가리기</button><button data-m="light">손전등 비추기</button></div><p class="big">센서 <span id="fxt">410</span>mV</p>';b.onclick=e=>{const m=e.target.dataset.m;if(!m)return;seen.add(m);$('fxt').textContent=m==='dark'?'302':'2,890';tone(m==='dark'?330:990,0,.12);if(seen.size>1)ok()};onQuiet(()=>{b.onclick=null})},
    alone:(b,ok)=>{b.innerHTML='<button id="fx1">버튼 누르기</button><p id="fxt"></p>';$('fx1').onclick=()=>{$('fx1').disabled=true;for(let n=1;n<=LINK.maxTries;n++)after(()=>{led(false);led(true,'LED3');tone(220,0,.06,.05,'square');$('fxt').textContent=`응답 없음: ${n}번째 시도`;after(()=>led(false),120)},n*260);after(()=>{$('fxt').textContent='실패: 상대의 응답이 없습니다';ok()},LINK.maxTries*260+400)};onQuiet(stop)},
    aim:(b,ok)=>{b.innerHTML='<label for="fx1">방향<input type="range" id="fx1" min="-15" max="15" step="1" value="12"></label><p class="big">밝기 차이 <span id="fxt"></span></p><p id="fxd"></p>';const f=()=>{const a=+$('fx1').value,v=Math.round(LINK.swing(1,'typ',a)/LINK.adcStep);$('fxt').textContent=v;$('fxd').textContent=`축에서 ${Math.abs(a)}° 벗어남`;if(Math.abs(a)<=1)ok()};$('fx1').oninput=f;f()},
    talk:(b,ok)=>{const seen=new Set;b.innerHTML='<div class="btns"><button data-m="clear">그냥 보내기</button><button data-m="block">가리고 보내기</button></div><p id="fxt"></p>';b.onclick=e=>{const m=e.target.dataset.m;if(!m)return;stop();led(false);seen.add(m);if(m==='block'){$('fxt').textContent='응답 없음: 1번째 시도';led(true,'LED3');tone(220,0,.1,.05,'square');after(()=>{led(false);led(true,'LED2');tone(990,0,.1);$('fxt').textContent='보냄: 프레임 5개, 시도 6번. 상대의 화면에는 문장이 한 번만 나옵니다.';if(seen.size>1)ok()},700)}else{led(true,'LED2');tone(990,0,.1);$('fxt').textContent='보냄: 프레임 5개, 시도 5번.';if(seen.size>1)ok()}};onQuiet(()=>{stop();b.onclick=null})},
  }},
  pads:{...Object.fromEntries(['3V3','GND','34','19','23','21','22'].map(n=>['U1.'+n,'ESP32 '+n])),'Q1.C':'Q1 C(짧은 다리)','Q1.E':'Q1 E(긴 다리)','LED1.A':'LED1 +(긴 다리)','LED1.K':'LED1 −(짧은 다리)'},
  devices:[
    {ref:'U1',name:'ESP32',at:[4,62],up:1,tag:[0,25],pads:Object.fromEntries(['3V3','GND','34','19','23','21','22'].map((n,i)=>['U1.'+n,[-20+i*6.6,-22]]))},
    {ref:'Q1',name:'포토트랜지스터',at:[-68,6],up:1,tag:[0,24],pads:{'Q1.C':[-3.3,-11],'Q1.E':[3.3,-11]}},
    {ref:'LED1',name:'송신 LED',at:[70,6],up:1,tag:[0,24],pads:{'LED1.K':[-3.3,-11],'LED1.A':[3.3,-11]}},
  ],
  cables:[[[-24,62,-3],[-64,72,-3],'#22211a']],
},PARTS,LAYOUT,lightBuild,el=>light3d(el,()=>{}));
