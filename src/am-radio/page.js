{
// ── 회로도 ── 좌표와 그림은 circuit.js에 있다
$('sch').innerHTML=drawSchematic(PARTS);
drawBoard(PARTS,LAYOUT);
drawSolder(LAYOUT);
drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'am-radio-parts','8핀 IC 소켓, 바리콘·볼륨 손잡이');
const pick=setupPick(PARTS,'U1');
radio3d($('v3'),pick);
partPictures(partStudio(PARTS,LAYOUT,radioBuild));
housingPage(HOUSING);
// ── 선국 다이얼: L=333µH, C=10~266pF + 배선 용량 15pF ──
const L=333e-6,F=c=>1/(2*Math.PI*Math.sqrt(L*c*1e-12))/1e3,X=f=>345+(Math.log(f/520)/Math.log(1760/520))*268;
$('scale').innerHTML=`<path d="M345 176h268" stroke="#17160f" stroke-width="3"/>`+[531,700,900,1200,1602].map(f=>`<path d="M${X(f)} 160v16" stroke="#17160f" stroke-width="3"/><text x="${X(f)}" y="150">${f}</text>`).join('')+'<text x="479" y="206">kHz</text>';
const cities={'서울':711,'춘천':657,'원주':1152,'강릉':864,'대전':882,'청주':1062,'부산':891,'대구':738,'광주':747,'목포':1467,'제주':963};
$('city').innerHTML='<option value="">직접 맞춤</option>'+Object.entries(cities).map(([k,v])=>`<option value="${v}">${k} ${v}kHz</option>`).join('');
const tune=()=>{const c=281-$('dial').value/1000*256,f=F(c),x=X(f);$('fr').textContent=Math.round(f)+'kHz';$('needle').setAttribute('transform',`translate(${x})`);$('knob').setAttribute('transform',`rotate(${-135+$('dial').value*.27} 548 292)`);
 $('cap').textContent=`바리콘 ${Math.round(c-15)}pF + 배선 용량 15pF, 코일 333µH일 때의 공진 주파수입니다.`};
$('dial').oninput=()=>{$('city').value='';tune()};
$('dial').step='any';$('city').value='711';
const go=()=>{const f=+$('city').value;const c=1/((2*Math.PI*f*1e3)**2*L)*1e12;$('dial').value=(281-c)/256*1000;tune()};
$('city').onchange=()=>$('city').value&&go();go();
// ── 코일 계산 ──
const calc=()=>{const a=+$('cmax').value,b=+$('cmin').value;if(!(a>b&&b>0)){$('cres').textContent='최대 용량을 최소 용량보다 크게 넣으세요.';return}
 const l=1/((2*Math.PI*520e3)**2*(a+15)*1e-12),hi=1/(2*Math.PI*Math.sqrt(l*(b+15)*1e-12))/1e3;
 $('cres').textContent=`약 ${Math.round(l*1e6)}µH, ${Math.round(60*Math.sqrt(l*1e6/330))}회. 위쪽 끝 ${Math.round(hi)}kHz${hi<1602?' (1602kHz까지는 닿지 않음)':''}`};
$('cmax').oninput=$('cmin').oninput=calc;calc();
// ── 파형 ──
const N=520,env=t=>1+.7*Math.sin(t*Math.PI*4),car=t=>Math.sin(t*Math.PI*56);
const W=[['안테나에 닿은 전파','여러 방송과 잡음이 뒤섞여 있습니다.',t=>.25*env(t)*car(t)+.25*Math.sin(t*173)*(1+.5*Math.sin(t*9))+.2*Math.sin(t*97+1)],
['L1과 VC1이 고른 전파','한 방송만 남습니다. 포락선이 소리의 파형입니다.',t=>.55*env(t)*car(t)],
['U1의 검파 출력','반송파 성분이 제거되고 포락선만 남습니다. 크기는 수십 mV 이하입니다.',t=>.28*Math.sin(t*Math.PI*4)],
['U2의 증폭 출력','모양은 같고 크기만 커져 스피커를 밀고 당깁니다.',t=>.95*Math.sin(t*Math.PI*4)]];
$('waves').innerHTML=W.map(([h,d,f],i)=>`<div><svg viewBox="0 0 260 150" aria-hidden="true"><path d="M10 75h240" stroke="var(--line)"/>${i==1?`<path d="M${Array.from({length:61},(_,k)=>`${10+k*4} ${75-.55*env(k/60)*62}`).join('L')}" fill="none" stroke="var(--red)" stroke-width="3"/>`:''}<path d="M${Array.from({length:N+1},(_,k)=>`${(10+k/N*240).toFixed(1)} ${(75-f(k/N)*62).toFixed(1)}`).join('L')}" fill="none" stroke="var(${i>1?'--red':'--ink'})" stroke-width="${i>1?3.5:1.4}"/></svg><h3>${h}</h3><p>${d}</p></div>`).join('');
}
