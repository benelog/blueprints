{
const live=liveLogic($('live'),PARTS,NETS,drawLogic),sim=logicSim(PARTS,NETS),el=$('live'),GROUP={Q1:['LED1','LED2'],OA:['LED7'],OC:['LED3','LED4'],Q5:['LED5','LED6']};
$('tt').tBodies[0].innerHTML=[0,1,2,3,4,5].map(i=>`<tr><td>${i+1}</td><td>Q${i}</td>${[i>0,i%2===0,i>2,i===5].map(v=>`<td>${+v}</td>`).join('')}</tr>`).join('');
const show=()=>{live(sim);const L=sim.lit();for(const r in L)setLed(el.querySelector(`[data-led="${r}"]`),L[r],'#e02a24');
  for(const g in GROUP){const p=el.querySelector(`[data-g="${g}"]`),h=L[GROUP[g][0]];p.setAttribute('stroke',h?'#d3271f':'#17160f');p.setAttribute('stroke-width',h?4:2.4)}
  const k=sim.state()[0];$('face').textContent='눈 '+(k+1);[...$('tt').tBodies[0].rows].forEach((r,i)=>r.classList.toggle('now',i===k))};
const pulse=()=>{sim.force('CLK',1).settle();sim.force('CLK',0).settle()};
sim.force('CLK',0).sw('SW1',1);sim.setState([0]).settle();show();$('say').textContent='①~④는 함께 켜지는 LED의 묶음입니다.';
$('one').onclick=()=>{pulse();show()};$('zero').onclick=()=>{sim.setState([0]).settle();show()};
// 화면에서는 60ms마다 그리되 카운터는 실제 주파수로 흐른 시간만큼 진행한다
let t0=0,tm;const down=()=>{if(tm)return;t0=performance.now();$('say').textContent='카운터가 돌고 있습니다. 실제 회로에서는 일곱 개가 모두 흐리게 켜져 보입니다.';const step=()=>{const n=performance.now(),c=Math.floor((n-t0)*1.46);t0+=c/1.46;for(let i=0;i<c%6;i++)pulse();show()};tm=setInterval(step,60)},up=()=>{if(!tm)return;clearInterval(tm);tm=0;const c=Math.floor((performance.now()-t0)*1.46);for(let i=0;i<c%6;i++)pulse();show();$('say').textContent=`멈췄습니다. 눈은 ${sim.state()[0]+1}입니다.`};
const R=$('roll');R.onpointerdown=down;R.onpointerup=R.onpointerleave=R.onblur=up;R.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();down()}};R.onkeyup=e=>{if(e.key===' '||e.key==='Enter')up()};
// 확률: 누른 시간을 정규분포로 놓고 멈추는 눈의 확률을 구한다
const cdf=x=>{const t=1/(1+.3275911*Math.abs(x)/Math.SQRT2),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x/2);return x<0?(1-y)/2:(1+y)/2};
const prob=()=>{const f=Math.max(1,+$('pf').value||1),s=Math.max(.1,+$('ps').value||.1)/1e3,t=1/f;let p=Array(6).fill(1/6),top=0;/* 누르는 평균 시간을 한 바퀴 안에서 옮기며 가장 치우친 경우를 찾는다 */if(s/t<=40)for(let k=0;k<60;k++){const m=Math.max(.5,9*s)+k*t/10,q=Array(6).fill(0);for(let i=Math.max(0,Math.floor((m-9*s)/t));i*t<m+9*s;i++)q[i%6]+=cdf(((i+1)*t-m)/s)-cdf((i*t-m)/s);const d=Math.max(...q.map(v=>Math.abs(v*6-1)));if(d>top){top=d;p=q}}
  const w=Math.max(...p.map(x=>Math.abs(x*6-1)))*100;$('pb').innerHTML=`<path d="M40 200H540" stroke="var(--ink)" stroke-width="2"/><path d="M40 ${200-160/2}H540" stroke="var(--line)" stroke-dasharray="6 5"/><text x="34" y="125" text-anchor="end" font-size="14" fill="var(--soft)">1/6</text>`+p.map((x,i)=>{const h=Math.min(185,x*480);return`<rect x="${56+i*82}" y="${200-h}" width="54" height="${h}" fill="var(--red)"/><text x="${83+i*82}" y="224" text-anchor="middle" font-size="16" fill="var(--ink)">${i+1}</text><text x="${83+i*82}" y="${190-h<14?14:194-h}" text-anchor="middle" font-size="14" fill="var(--ink)">${(x*100).toFixed(1)}%</text>`}).join('');
  $('pt').textContent=`한 바퀴 ${(6/f*1e3).toPrecision(3)}ms, 가장 큰 치우침 ${w<.01?'0.01% 미만':w.toFixed(w<1?2:0)+'%'}`;$('pd').textContent=w<1?'눈마다의 확률이 사실상 같습니다.':w<10?'많이 굴려야 드러나는 작은 차이입니다.':'누르는 시간을 맞춰 원하는 눈을 낼 수 있을 만큼 치우칩니다.'};
$('pf').oninput=$('ps').oninput=prob;prob();
logicPage({key:'electronic-dice-parts',extra:'반투명 플라스틱 판',first:'U2',build:diceBuild,view:dice3d});
}
