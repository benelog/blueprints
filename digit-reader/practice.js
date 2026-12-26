// 숫자 인식기 조립 실습 설정: 단계 확인과 작업대 배치. 꽂는 순서(STEPS)는 parts.js에 있다.
assemblyPractice({
  id:'digit-reader',title:'손글씨 숫자 인식기',view:[0,-12,300],
  after:'실제 화면은 핀 이름의 표기가 조금 다를 수 있습니다. 위치 대신 인쇄된 이름을 보고 연결하세요. 터치 보정은 처음 켤 때 한 번 하면 저장됩니다.',
  stages:[
    {name:'프로그램 넣기',items:[],check:{text:'배선하기 전에 ESP32에 프로그램부터 넣습니다. 저장된 숫자 열 개를 계산해 컴퓨터의 결과와 비교합니다.',fx:'upload',say:'자체 시험 10/10',done:'출력이 모두 같습니다. 신경망의 계산이 정상입니다.'}},
    {name:'5V 전원',items:STEPS[0].add,check:{text:'멀티미터의 빨간 막대를 T+에, 검은 막대를 T−에 댔습니다. 5.0V가 나옵니다. 확인한 뒤 USB를 뽑습니다.'}},
    {name:'화면',items:STEPS[1].add,check:{text:'USB를 꽂으면 터치 보정의 첫 십자가 나와야 합니다. 아직 터치를 연결하지 않아 눌러도 넘어가지 않습니다.',fx:'press',label:'USB 꽂기',say:'흰 화면에 십자 하나가 나왔습니다.',done:'화면과 백라이트가 정상입니다.'}},
    {name:'터치',items:STEPS[2].add,check:{text:'십자의 가운데를 차례로 누릅니다. 세 점으로 식을 구하고 네 번째 점에서 오차를 확인합니다.',fx:'touch',done:'터치의 전압을 화면 좌표로 바꾸는 식을 저장했습니다.'}},
    {name:'버튼',items:STEPS[3].add,check:{text:'같은 글씨를 쓴 그대로의 모습과 신경망에 들어간 모습으로 비교합니다.',fx:'look',done:'두 버튼이 모두 동작합니다.'}},
    {name:'숫자 쓰고 판정하기',items:[],check:{text:'숫자를 고르거나 직접 써서 판정을 확인합니다. 두 번 이상 판정해 보세요.',fx:'write',done:'장치와 같은 정수 계산으로 판정했습니다.'}},
    {name:'틀린 판정의 원인 찾기',items:[],check:{text:'견본 5를 조금씩 기울여 판정이 바뀌는 각도를 찾습니다.',fx:'tilt',done:'입력 그림은 바르게 들어갔고 신경망이 틀렸습니다. 학습한 기울기의 범위를 벗어났기 때문입니다.'}},
  ],
  fx:({tone,onQuiet})=>{const $=i=>document.getElementById(i),M=NET.load(MODEL);
    const paint=(cv,S)=>{const f=NET.fit(NET.draw(S)),r=NET.infer(M,f.out),x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,224,224);x.fillStyle=x.strokeStyle='#17160f';x.lineWidth=17;x.lineCap=x.lineJoin='round';for(const s of S){x.beginPath();s.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));if(s.length===1)x.lineTo(...s[0]);x.stroke()}return{...f,...r}};
    const cells=(cv,v)=>{const x=cv.getContext('2d');for(let i=0;i<784;i++){const g=255-v[i];x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(i%28*8,Math.floor(i/28)*8,8,8)}};
    const CV='<canvas id="fxc" width="224" height="224" style="width:min(100%,224px);display:block;margin:8px auto;border:2px solid currentColor;touch-action:none"></canvas>',say=r=>!r.side?'글씨가 너무 작습니다.':r.p[r.best]>=.8?`판정 ${r.best}, 점수 ${Math.min(99.9,r.p[r.best]*100).toFixed(r.p[r.best]>.995?1:0)}%`:`판정 보류 (가장 높은 점수 ${r.best})`;
    return{
    touch:(b,ok)=>{const P=[[24,40],[216,100],[110,290],[60,200]];let n=0;b.innerHTML='<svg id="fxs" viewBox="0 0 240 320" style="width:150px;display:block;margin:8px auto;background:#fff;border:2px solid currentColor;cursor:pointer" role="button" tabindex="0" aria-label="십자 누르기"></svg><div class="btns"><button id="fx1">십자 누르기</button></div><p id="fxt"></p>';
      const f=()=>{$('fxs').innerHTML=n<4?`<path d="M${P[n][0]-14} ${P[n][1]}h28M${P[n][0]} ${P[n][1]-14}v28" stroke="#17160f" stroke-width="3"/>`:'<path d="M8 8h224v224H8z" fill="none" stroke="#17160f" stroke-width="2"/>';$('fxt').textContent=n<4?`${n+1}번째 점`:'보정 오차 1.8화소'},go=()=>{if(n>3)return;tone(880+n*110,0,.08);n++;f();if(n>3)ok()};$('fxs').onclick=go;$('fxs').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}};$('fx1').onclick=go;f()},
    look:(b,ok)=>{b.innerHTML=CV+'<div class="btns"><button id="fx1">SW2 누르기</button><button id="fx2" disabled>SW1 누르기</button></div><p id="fxt"></p>';let v=0,S=SAMPLES[2],r=paint($('fxc'),S);$('fx1').onclick=()=>{v^=1;tone(660,0,.08);$('fx2').disabled=false;if(v)cells($('fxc'),r.out);else paint($('fxc'),S);$('fxt').textContent=v?'신경망에 들어간 28×28 그림입니다.':'쓴 그대로의 글씨입니다.'};$('fx2').onclick=()=>{v=0;S=[];tone(440,0,.08);r=paint($('fxc'),S);$('fxt').textContent='글씨를 지웠습니다.';ok()}},
    write:(b,ok)=>{let S=[],pen=null,n=0,own=false;b.innerHTML=CV+`<div class="btns">${SAMPLES.map((_,i)=>`<button data-n="${i}">${i}</button>`).join('')}<button id="fx2">지우기</button></div><p class="big" id="fxt">숫자를 쓰거나 고르세요</p>`;const c=$('fxc'),judge=()=>{const r=paint(c,S);$('fxt').textContent=S.length?say(r):'숫자를 쓰거나 고르세요';if(r.side){tone(r.p[r.best]>=.8?990:220,0,.12);if(++n>1)ok()}},at=e=>{const q=c.getBoundingClientRect();return[Math.max(0,Math.min(223,Math.round((e.clientX-q.left)/q.width*224))),Math.max(0,Math.min(223,Math.round((e.clientY-q.top)/q.height*224)))]};
      paint(c,S);c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);if(!own){S=[];own=true}pen=[at(e)];S.push(pen);paint(c,S)};c.onpointermove=e=>{if(pen){const p=at(e),l=pen.at(-1);if(Math.hypot(p[0]-l[0],p[1]-l[1])>=2){pen.push(p);paint(c,S)}}};c.onpointerup=c.onpointercancel=()=>{if(pen){pen=null;judge()}};
      const click=e=>{const k=e.target.dataset?.n;if(k!==undefined){S=SAMPLES[+k];own=false;judge()}else if(e.target.id==='fx2'){S=[];own=true;judge()}};b.onclick=click;onQuiet(()=>{b.onclick=null})},
    tilt:(b,ok)=>{b.innerHTML=CV+'<label for="fx1">기울기 <span id="fxa"></span><input type="range" id="fx1" min="0" max="90" step="5" value="0"></label><div class="btns"><button id="fx2">10° 더 기울이기</button></div><p class="big" id="fxt"></p>';const f=()=>{const a=+$('fx1').value,r=paint($('fxc'),NET.place(SAMPLES[5],{size:150,turn:a}));$('fxa').textContent=a+'°';$('fxt').textContent=say(r);if(r.best!==5){tone(220,0,.15);ok()}};$('fx1').oninput=f;$('fx2').onclick=()=>{$('fx1').value=+$('fx1').value+10;f()};f()},
  }},
  pads:{...Object.fromEntries(['5V','GND','18','23','5','22','21','4','19','17','32','33'].map(n=>['U1.'+n,'ESP32 '+n])),...Object.fromEntries(['VCC','GND','CS','RESET','DC','SDI','SCK','LED','T_CLK','T_CS','T_DIN','T_DO'].map(n=>['U2.'+n,'화면 '+n]))},
  devices:[
    {ref:'U1',name:'ESP32',at:[0,69],tag:[54,2],pads:Object.fromEntries(['5V','GND','18','23','19','17','32','33','5','22','21','4'].map((n,i)=>['U1.'+n,[-39+i*7.1,-26]]))},
    {ref:'U2',name:'터치 화면',at:[0,-86],turn:Math.PI/2,up:1,tag:[62,0],pads:Object.fromEntries(['CS','RESET','DC','LED','VCC','GND','SCK','T_CLK','SDI','T_DIN','T_DO','T_CS'].map((n,i)=>['U2.'+n,[-39+i*7.1,44]]))},
  ],
},PARTS,LAYOUT,digitBuild,el=>digit3d(el,()=>{}));
