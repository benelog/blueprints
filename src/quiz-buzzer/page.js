{
const live=liveLogic($('live'),PARTS,NETS,drawLogic),sim=logicSim(PARTS,NETS);
const show=()=>{sim.settle();live(sim);const L=sim.lit(),a=L.LED1,b=L.LED2;setLed($('la'),a,'#e02a24');setLed($('lb'),b,'#e0a800');
  for(const x of document.querySelectorAll('[data-sw]'))x.setAttribute('aria-pressed',sim.on(x.dataset.sw));
  $('say').textContent=a&&b?'둘 다 켜졌습니다. 초기화를 누른 상태에서 두 버튼을 함께 누르고 있습니다.':a?'A가 먼저 눌렀습니다. B 버튼의 반대쪽이 1이라 B를 눌러도 바뀌지 않습니다.':b?'B가 먼저 눌렀습니다. A 버튼의 반대쪽이 1이라 A를 눌러도 바뀌지 않습니다.':'둘 다 꺼져 있습니다. 먼저 누르는 쪽이 켜집니다.'};
const set=(k,v)=>{sim.sw(k,v);show()};
sim.sw('SW3',1);sim.settle();sim.sw('SW3',0);show();
document.querySelectorAll('[data-sw]').forEach(b=>{const k=b.dataset.sw,off=()=>{if(!$('hold').checked&&sim.on(k))set(k,0)};
  b.onpointerdown=()=>set(k,$('hold').checked?!sim.on(k):1);b.onpointerup=b.onpointerleave=b.onblur=off;b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();set(k,$('hold').checked?!sim.on(k):1)}};b.onkeyup=e=>{if(e.key===' '||e.key==='Enter')off()}});
$('hold').onchange=()=>{if(!$('hold').checked){for(const k of['SW1','SW2','SW3'])sim.sw(k,0);show()}};
const calc=()=>{const r=+$('cR').value,f=+$('cF').value,i=(4.8-f)/r*1e3;$('cO').textContent=r>0?`(4.8 − ${f}) ÷ ${r} = ${i.toFixed(1)}mA. `+(i+.75>4?'부저 회로의 0.7mA를 더하면 4mA를 넘습니다. 저항을 키우세요.':i<1?'한도 안이지만 어둡습니다.':'부저 회로를 더해도 4mA 안입니다.'):'저항을 입력하세요.'};$('cF').onchange=$('cR').oninput=calc;calc();
logicPage({key:'quiz-buzzer-parts',extra:'악어클립 절연 덮개',first:'U1',build:buzzerBuild,view:buzzer3d});
}
