{
const live=liveLogic($('live'),PARTS,NETS,drawLogic),sim=logicSim(PARTS,NETS),SWS={A:[4,3,2,1],B:[8,7,6,5]};
const show=()=>{const v={};for(const k of['A','B']){v[k]=+$('i'+k).value;SWS[k].forEach((c,i)=>sim.sw('DSW1:'+c,v[k]>>i&1));$('o'+k).textContent=v[k]}sim.settle();live(sim);const L=sim.lit();let s=0;
  [['S0','LED1'],['S1','LED2'],['S2','LED3'],['S3','LED4'],['CY4','LED5']].forEach(([n,r],i)=>{setLed($('live').querySelector(`[data-led="${n}"]`),L[r],n==='CY4'?'#e02a24':'#2e9e5b');if(L[r])s+=2**i});
  const b=(x,n)=>x.toString(2).padStart(n,'0');$('sum').textContent=`${v.A} + ${v.B} = ${s}`;const c=[1,2,3,4].filter(i=>sim.net('CY'+i)).length;$('say').textContent=`${b(v.A,4)} + ${b(v.B,4)} = ${b(s,5)}. 자리올림이 생긴 자리는 ${c}곳입니다.`};
const flip=e=>{const g=e.target.closest('[data-in]');if(!g)return;const k=g.dataset.in[0];$('i'+k).value=+$('i'+k).value^(1<<+g.dataset.in[1]);show()};
$('live').onclick=flip;$('live').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip(e)}};$('iA').oninput=$('iB').oninput=show;show();
const calc=()=>{const n=Math.min(64,Math.max(1,Math.round(+$('cN').value||0))),[a,o,x]=$('cT').value.split(',').map(Number),c=n*(a+o),s=(n-1)*(a+o)+x;$('cO').textContent=`마지막 자리올림 ${c}ns, 맨 윗자리의 합 ${n>1?s:2*x}ns`;$('cO2').textContent=`게이트 ${2*n}단을 지납니다. 결과가 정해진 뒤 다음 덧셈을 시작한다면 1초에 약 ${Math.round(1e3/Math.max(c,s)*10)/10}백만 번 더할 수 있습니다.`};$('cN').oninput=$('cT').onchange=calc;calc();
logicPage({key:'binary-adder-parts',extra:'점퍼선 여분 10개',first:'U1',build:adderBuild,view:adder3d});
}
