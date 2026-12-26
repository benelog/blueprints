// 급수기 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다. 물의 양은 water.js로 계산한다
{const U=['VCC','GND','3V3','25','26','36','17','4','13','35','34'],cup=()=>{const q=PW.y;return WATER.flow({V:WATER.pumpV(4.5),lift:(q.out-q.max)/1e3,up:(q.vent-q.max)/1e3}).Q*5e6};
assemblyPractice({
  id:'plant-waterer',title:'자동 화분 급수기',view:[2,4,268],
  after:'실제로 조립할 때는 받침 용기 위에서 물을 넣고, 하루 이상 지켜본 뒤 집을 비우세요. 센서와 보드의 핀 순서는 제품마다 다르므로 기판에 인쇄된 이름을 보고 연결합니다.',
  stages:[
    {name:'프로그램 넣기',items:[],check:{text:'배선하기 전에 USB로 프로그램부터 넣습니다. 건전지는 아직 연결하지 않습니다.',fx:'upload',say:'쉼: 건전지 전압이 낮음',done:'건전지가 없으므로 이 글이 나오면 정상입니다. 프로그램이 절전 모드로 들어갔습니다.'}},
    {name:'건전지와 보드의 전원',items:STEPS[0].add,check:{text:'빨간 막대를 T+에, 검은 막대를 T−에 댔습니다. 4.5V 근처이고 5V보다 낮아야 합니다. 보드의 3V3 핀은 3.3V입니다.',done:'전원이 정상입니다.'}},
    {name:'토양 수분 센서',items:STEPS[1].add,check:{text:'버튼이 아직 없으므로 보드의 4번 핀을 GND에 잠깐 대어 깨운 뒤 직렬 모니터에 s를 입력합니다. 센서의 선을 뽑아도 봅니다.',fx:'soilwire',done:'정상값과 단선을 구분합니다.'}},
    {name:'수위 스위치',items:STEPS[2].add,check:{text:'플로트를 손으로 올리고 내리며 s를 입력합니다. 선 하나를 뽑아도 봅니다.',fx:'level',done:'물이 없을 때와 선이 끊어졌을 때 모두 물통이 빈 것으로 판단합니다.'}},
    {name:'이중 차단 회로',items:STEPS[3].add,check:{text:'펌프를 연결하기 전에 s를 입력합니다. 11열은 펌프를 거쳐야 4.5V가 됩니다.',fx:'press',label:'s 입력하기',say:'건전지 0.00V, 상태 건전지 전압이 낮음, 24시간 급수 0번',done:'펌프가 없으므로 0V가 정상입니다. 4V를 넘으면 D1의 방향이 반대입니다.'}},
    {name:'상태 LED와 버튼',items:STEPS[4].add,check:{text:'버튼을 눌러 절전 모드에서 깨웁니다.',fx:'wake',done:'두 번 깜박임은 건전지 전압이 낮다는 뜻입니다. 펌프를 연결하면 바뀝니다.'}},
    {name:'펌프',items:STEPS[5].add,check:{text:'펌프를 물에 담그고 플로트를 올린 채 s와 p를 차례로 입력합니다. 플로트가 내려가 있으면 펌프가 켜지지 않습니다.',fx:'pump',done:'전압 측정, 두 MOSFET, 펌프가 모두 작동합니다.'}},
    {name:'관의 높이와 사이펀',items:[],check:{text:'펌프를 끈 뒤에도 물이 흐르는지 확인합니다. 관의 끝 높이와 사이펀 방지 구멍을 바꿔 보세요.',fx:'siphon',done:'관의 끝이 수면보다 높고 구멍도 열려 있어 두 가지 방법으로 막습니다.'}},
    {name:'센서 보정',items:[],check:{text:'센서를 마른 채로 공기 중에 두고 d, 경고선까지 물에 담그고 w를 입력합니다.',fx:'calib',done:'두 값을 0%와 100%로 저장했습니다.'}},
    {name:'유량 측정과 급수량',items:[],check:{text:'관의 끝을 계량컵에 넣고 f를 입력합니다. 5초 동안 나온 양을 읽어 m 뒤에 입력합니다.',fx:'cup',done:'80mL에 맞는 작동 시간을 정했습니다.'}},
    {name:'고장 시험',items:[],check:{text:'고장을 하나씩 만들어 물이 멈추는지 확인합니다. 네 가지를 모두 해 보세요.',fx:'faults',done:'어느 고장에서도 하루 한도를 넘지 않았습니다.'}},
  ],
  fx:({tone,led,onQuiet})=>{const $=i=>document.getElementById(i),later=[],after=(f,ms)=>later.push(setTimeout(f,ms)),stop=()=>later.splice(0).forEach(clearTimeout),pick=(b,ok,html,need,f)=>{const seen=new Set;b.innerHTML=html;b.onclick=e=>{const m=e.target.dataset.m;if(!m)return;seen.add(m);f(m);if(seen.size>=need)ok()};onQuiet(()=>{stop();b.onclick=null})};return{
    soilwire:(b,ok)=>pick(b,ok,'<div class="btns"><button data-m="on">센서 연결</button><button data-m="off">AOUT 선 뽑기</button></div><p id="fxt"></p>',2,m=>{$('fxt').textContent=m==='on'?'센서 2487mV, 수분 1%':'센서 4mV, 수분 200% (범위 밖)';tone(m==='on'?880:330,0,.12)}),
    level:(b,ok)=>pick(b,ok,'<div class="btns"><button data-m="up">플로트 올리기</button><button data-m="down">플로트 내리기</button><button data-m="cut">올린 채 선 뽑기</button></div><p id="fxt"></p>',3,m=>{$('fxt').textContent={up:'34번 핀 3.3V. 물통 물 있음',down:'34번 핀 0V. 물통 빔',cut:'34번 핀 0V. 물통 빔'}[m];tone(m==='up'?880:330,0,.12)}),
    wake:(b,ok)=>{b.innerHTML='<button id="fx1">버튼 누르기</button><p id="fxt"></p>';$('fx1').onclick=()=>{stop();[0,450].forEach(t=>{after(()=>{led(true);tone(660,0,.08)},t);after(()=>led(false),t+150)});after(()=>{$('fxt').textContent='LED가 두 번 깜박였습니다.';ok()},950)};onQuiet(stop)},
    pump:(b,ok)=>pick(b,ok,'<div class="btns"><button data-m="s">s 입력하기</button><button data-m="p">p 입력하기</button></div><p id="fxt"></p>',2,m=>{$('fxt').textContent=m==='s'?'건전지 4.50V, 상태 정상':'급수 80mL, 24시간 동안 1번째';if(m==='p')tone(110,0,.9,.06,'sawtooth')}),
    siphon:(b,ok)=>{const d=Math.round(PW.y.out-PW.y.max);b.innerHTML=`<label for="fx1">수면에서 관의 끝까지의 높이<input type="range" id="fx1" min="-60" max="60" step="2" value="-40"></label><label><input type="checkbox" id="fx2"> 사이펀 방지 구멍 열기</label><p class="big" id="fxt"></p><p id="fxd"></p>`;
      const f=()=>{const h=+$('fx1').value,on=$('fx2').checked,q=on?0:WATER.siphon(-h/1e3)*6e7;$('fxt').textContent=q>0?`1분에 ${Math.round(q)}mL가 계속 흐릅니다`:'물이 멈췄습니다';$('fxd').textContent=`${h>0?'+':''}${h}mm. `+(h<=0&&on?'구멍으로 공기가 들어가 물기둥이 끊어집니다.':h>0?`이 설계는 +${d}mm입니다.`:'물통의 수면이 관의 끝과 같아질 때까지 흐릅니다.');if(h>=30&&on)ok()};$('fx1').oninput=$('fx2').onchange=f;f()},
    calib:(b,ok)=>{const v={};pick(b,ok,'<div class="btns"><button data-m="d">공기 중에서 d</button><button data-m="w">물에 담그고 w</button></div><p id="fxt"></p>',2,m=>{v[m]=1;$('fxt').textContent=(m==='d'?'건조 값 2510mV 저장':'젖은 값 1240mV 저장')+(v.d&&v.w?'. 흙에서 2050mV이면 (2510 − 2050) ÷ (2510 − 1240) = 36%입니다.':'');tone(m==='d'?660:880,0,.12)})},
    cup:(b,ok)=>{const ml=Math.round(cup());b.innerHTML='<button id="fx1">f 입력하기</button><p id="fxt"></p>';$('fx1').onclick=()=>{$('fx1').disabled=true;tone(110,0,.9,.06,'sawtooth');let n=0;const step=()=>{n++;$('fxt').textContent=`계량컵 ${Math.round(ml*n/5)}mL`;if(n<5)after(step,220);else{$('fxt').textContent=`계량컵 ${ml}mL. m ${ml}을 입력하면 유량 ${(ml/5).toFixed(1)}mL/s가 저장되고, ${PW.set.dose}mL에는 ${(PW.set.dose/(ml/5)).toFixed(1)}초가 걸립니다.`;ok()}};step()};onQuiet(stop)},
    faults:(b,ok)=>pick(b,ok,'<div class="btns"><button data-m="air">센서를 공기 중에 두기</button><button data-m="wire">센서 선 뽑기</button><button data-m="tank">뚜껑 들어 올리기</button><button data-m="fet">Q1을 단락시키기</button></div><p id="fxt"></p>',4,m=>{led(true);tone(220,0,.2,.06,'square');after(()=>led(false),250);$('fxt').textContent={air:`세 번(${3*PW.set.dose}mL) 준 뒤 값이 오르지 않아 잠갔습니다.`,wire:'센서값이 보정 범위를 벗어나 물을 주지 않습니다.',tank:'플로트가 내려가 물통이 빈 것으로 판단하고 펌프를 켜지 않습니다. LED는 20초마다 두 번 깜박입니다.',fet:'Q2만 켰을 때 펌프 쪽 전압이 0V가 되어 MOSFET 고장으로 잠갔습니다.'}[m]}),
  }},
  pads:{...Object.fromEntries(U.map(n=>['U1.'+n,'ESP32 '+n])),'FS1.1':'수위 스위치 1','FS1.2':'수위 스위치 2','U2.VCC':'센서 VCC','U2.GND':'센서 GND','U2.AOUT':'센서 AOUT','M1.+':'펌프 +','M1.-':'펌프 −','BT1.+':'건전지 +','BT1.-':'건전지 −'},
  devices:[
    {ref:'U1',name:'ESP32',at:[2,64],rot:[Math.PI,0,0],up:1,tag:[0,18],pads:Object.fromEntries(U.map((n,i)=>['U1.'+n,[-33+i*6.6,-21]]))},
    {ref:'U2',name:'토양 수분 센서',at:[86,-2],tag:[0,54],pads:Object.fromEntries(['VCC','GND','AOUT'].map((n,i)=>['U2.'+n,[-20,8-i*9]]))},
    {ref:'FS1',name:'수위 스위치',at:[44,-64],turn:Math.PI/2,tag:[0,-19],pads:{'FS1.1':[-38,4],'FS1.2':[-38,-4]}},
    {ref:'BT1',name:'건전지',at:[-82,34],tag:[0,29],pads:{'BT1.+':[34,6],'BT1.-':[34,-4]}},
    {ref:'M1',name:'펌프',at:[-78,-28],tag:[0,-25],pads:{'M1.+':[22,6],'M1.-':[22,-4]}},
  ],
},PARTS,LAYOUT,waterBuild,el=>water3d(el,()=>{}))}
