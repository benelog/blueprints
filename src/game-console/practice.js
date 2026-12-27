// 게임기 조립 실습. 주소의 ?case=로 하우징을 고르고, 진행 상태는 하우징의 id마다 따로 저장한다. 얇은 하우징의 설정은 slim-practice.js에 있다.
// 브레드보드 하우징: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
const widePractice=()=>assemblyPractice({
  id:HOUSING.id,title:'휴대용 게임기',view:[-4,4,262],
  after:'실제 모듈은 제품마다 핀 순서가 다르니 기판에 인쇄된 이름을 보고 연결하세요. USB를 꽂을 때는 건전지 스위치를 먼저 끕니다.',
  stages:[
    {name:'프로그램 넣기',items:[],check:{text:'배선하기 전에 ESP32에 프로그램부터 넣습니다. 시리얼 모니터에 결과가 나옵니다.',fx:'ask',load:1,button:'프로그램 넣기',say:'시작 실패: 화면이 응답하지 않음',
      q:'이 메시지는 무엇을 뜻할까요?',a:['ESP32가 고장 났다','프로그램은 실행 중이고 화면이 아직 연결되지 않았다','USB 케이블이 전원만 공급한다'],y:1,why:'글이 출력됐으므로 업로드와 실행은 정상입니다. 화면이 없으니 주소 0x3C에 응답이 없습니다.'}},
    {name:'3.3V와 화면',items:STEPS[0].add,check:{text:'USB를 꽂으면 T+와 T− 사이가 3.3V이고 화면에 게임의 제목이 나옵니다.',fx:'ask',button:'USB 꽂기',notes:[3500],say:'화면: GAP BOUNCE, PRESS A',
      q:'화면 메모리의 첫 번째 바이트를 0x01로 바꾸면 켜지는 화소는?',a:['왼쪽 위 모서리의 화소 하나','맨 윗줄의 화소 여덟 개','왼쪽 끝의 화소 여덟 개'],y:0,why:'한 바이트는 세로로 놓인 화소 여덟 개이고, 0번 비트가 그중 맨 위의 화소입니다. 0xFF이면 왼쪽 끝의 화소 여덟 개가 모두 켜집니다.'}},
    {name:'버튼 네 개',items:STEPS[1].add,check:{text:'버튼을 누르지 않으면 핀이 3.3V, 누르면 0V입니다.',fx:'ask',button:'A 버튼 누르기',notes:[3500],say:'화면: 받침대 위에 공이 나타남',
      q:'버튼을 누르지 않았을 때 핀을 3.3V로 유지하는 것은?',a:['브레드보드의 + 레일','ESP32 안의 풀업 저항','건전지'],y:1,why:'프로그램의 INPUT_PULLUP이 핀과 3.3V 사이에 약 45kΩ을 연결합니다. 그래서 버튼에는 GND만 연결합니다.'}},
    {name:'부저',items:STEPS[2].add,check:{text:'공이 부딪힐 때, 받침대에 맞을 때, 별을 얻을 때 서로 다른 음이 납니다.',fx:'ask',button:'소리 듣기',notes:[2400,3000,4000],say:'2,400Hz, 3,000Hz, 4,000Hz',
      q:'음을 높이려면 프로그램에서 무엇을 바꿀까요?',a:['핀의 전압','초당 켜고 끄는 횟수','저항 R1의 값'],y:1,why:'부저의 판은 핀을 켜고 끄는 횟수만큼 진동합니다. 초당 4,000번 반복하면 4,000Hz입니다.'}},
    {name:'건전지 전원',items:STEPS[3].add,check:{text:'USB를 뽑고 스위치를 켜면 B+와 B− 사이가 약 6.1V입니다. 새 건전지 4개의 6.4V에서 D1의 전압을 뺀 값입니다.',fx:'ask',button:'USB를 뽑고 스위치 켜기',notes:[3500],say:'B+와 B− 사이 6.1V, 화면 켜짐',
      q:'D1을 빼고 점퍼선으로 이으면 어떤 문제가 생길까요?',a:['화면이 어두워진다','USB를 꽂았을 때 전압이 낮은 건전지로 전류가 흘러 들어간다','건전지의 전압이 두 배가 된다'],y:1,why:'알칼리 건전지는 충전하면 새거나 부풀 수 있습니다. 다이오드는 보드에서 건전지 쪽으로 가는 전류를 막습니다.'}},
    {name:'게임 시험',items:[],check:{text:'완성한 게임기로 게임을 해 봅니다. 벽의 틈으로 공을 보내 별을 하나 얻으세요. 키보드의 화살표, Z(A 버튼), X(B 버튼)도 쓸 수 있습니다.',fx:'game',done:'화면, 버튼, 소리, 전원이 모두 정상입니다.'}},
  ],
  // 누름 단추 하나로 동작을 확인하고 문제를 푼다. 틀리면 다시 고를 수 있다
  fx:({tone,onQuiet})=>({
    ask:(b,ok,c)=>{b.innerHTML=`<button id="fx1">${c.button}</button>${c.load?'<div class="prog"><i id="fxp"></i></div>':''}<p id="fxt"></p><div id="fxq" hidden><p><strong>${c.q}</strong></p><div class="btns" style="display:grid">${c.a.map((a,i)=>`<button data-a="${i}">${a}</button>`).join('')}</div><p id="fxw" aria-live="polite"></p></div>`;
      const show=()=>{$('fxt').textContent=c.say;$('fxq').hidden=false};
      $('fx1').onclick=()=>{$('fx1').disabled=true;(c.notes||[]).forEach((f,i)=>tone(f,i*.22,.12,.05,'square'));if(!c.load)return show();let p=0;const k=setInterval(()=>{p+=5;$('fxp').style.width=p+'%';if(p>=100){clearInterval(k);show()}},50);onQuiet(()=>clearInterval(k))};
      $('fxq').onclick=e=>{const a=e.target.dataset.a;if(a===undefined)return;const right=+a===c.y;$('fxw').textContent=(right?'맞았습니다. ':'다시 골라 보세요. ')+(right?c.why:'');e.target.setAttribute('aria-pressed',right);if(right){tone(880,0,.1);tone(1320,.1,.15);ok()}else tone(150,0,.2,.08,'sawtooth')}},
    game:(b,ok)=>{b.innerHTML='<div id="fxg"></div><p id="fxt">A를 누르면 시작합니다.</p>';let done=false;const P=gamePad($('fxg'),{sound:(f,ms)=>tone(f,0,Math.max(.03,ms/1000),.05,'square'),onFrame:g=>{if(!done&&g.score>0){done=true;$('fxt').textContent='별을 얻었습니다.';ok()}else if(!done&&g.state==='play')$('fxt').textContent='틈이 오는 때에 맞춰 공을 보내세요. 받침대의 끝으로 받으면 비스듬히 튑니다.'}});onQuiet(()=>P.stop())},
  }),
  pads:{...Object.fromEntries(['3V3','5V','GND','21','22','32','33','26','25','27'].map(n=>['U1.'+n,'ESP32 '+n])),...Object.fromEntries(['GND','VCC','SCL','SDA'].map(n=>['U3.'+n,'화면 '+n])),'BZ1.1':'부저 1','BZ1.2':'부저 2','BT1.+':'건전지 +','BT1.-':'건전지 −','SW5.1':'스위치 1','SW5.2':'스위치 2'},
  devices:[
    {ref:'U1',name:'ESP32',at:[14,60],turn:Math.PI/2,tag:[0,23],pads:Object.fromEntries(['3V3','GND','21','22','32','33','26','25','27','5V'].map((n,i)=>['U1.'+n,[-28+i*6.2,-20]]))},
    {ref:'U3',name:'화면',at:[-58,58],tag:[0,24],pads:Object.fromEntries(['GND','VCC','SCL','SDA'].map((n,i)=>['U3.'+n,[-9.6+i*6.4,-19]]))},
    {ref:'BT1',name:'AA 건전지 4개',at:[-88,-14],tag:[0,-37],pads:{'BT1.+':[37,-12],'BT1.-':[37,-22]}},
    {ref:'SW5',name:'전원 스위치',at:[-34,-56],up:1,tag:[0,-11],pads:{'SW5.1':[-5,12],'SW5.2':[5,12]}},
    {ref:'BZ1',name:'부저',at:[16,-56],up:1,tag:[0,-11],pads:{'BZ1.1':[-5,12],'BZ1.2':[5,12]}},
  ],
},PARTS,LAYOUT,consoleBuild,el=>console3d(el,()=>{}));
{
  const want=new URLSearchParams(location.search).get('case'),now=HOUSINGS.some(h=>h.case===want)?want:HOUSINGS[0].case;
  LESSONS=LESSONS_BY[now];({wide:widePractice,slim:slimPractice})[now]();
  document.querySelector('.gh0').insertAdjacentHTML('afterend','<nav class="cases" aria-label="하우징 선택">'+[['wide','브레드보드 하우징'],['slim','얇은 하우징']].map(([k,t])=>`<a data-pickcase="${k}" href="practice.html?case=${k}"${k===now?' aria-current="true"':''}>${t}</a>`).join('')+'</nav>');
}
