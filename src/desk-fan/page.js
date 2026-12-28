{
// ── 회로도 ── 좌표와 그림은 circuit.js에 있다
$('sch').innerHTML=drawSchematic(PARTS);
drawBoard(PARTS,LAYOUT);
drawSolder(LAYOUT);
drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'desk-fan-parts','속도 조절 손잡이, 보호망 고정용 나사나 케이블타이');
const pick=setupPick(PARTS,'Q1');
fan3d($('v3'),pick);
partPictures(partStudio(PARTS,LAYOUT,fanBuild));
housingPage(HOUSING);
spiceTable();

// ── 켜진 시간의 비율과 날개 ──
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let a=0,v=0,last=0;
const show=()=>{const d=+$('duty').value/100;$('du').textContent=Math.round(d*100)+'%';$('fk').setAttribute('transform',`rotate(${-135+d*270} 130 360)`);
 let p='M396 240';for(let i=0;i<4;i++){const x=396+i*64;p+=`V140H${x+64*d}V240H${x+64}`}
 $('pw').innerHTML=`<text x="396" y="122" font-size="16" fill="#fff6d6">Q1이 켜진 시간</text><path d="M396 ${240-100*d}H652" stroke="#ff9a52" stroke-width="4" stroke-dasharray="9 7"/><path d="${p}" fill="none" stroke="#ffd21f" stroke-width="5"/><text x="396" y="284" font-size="18" fill="#ff9a52">평균 ${(5*d).toFixed(1)}V</text><text x="652" y="284" text-anchor="end" font-size="16" fill="#fff6d6">한 번에 약 0.031ms</text>`;
 $('say').textContent=d<.25?'평균 힘이 약해 멈춰 있던 모터는 돌지 못할 수 있습니다.':d<.7?'평균 전압에 맞춰 중간 속도로 돕니다.':'거의 계속 켜져 있어 센 바람이 나옵니다.'};
$('duty').oninput=show;show();
const spin=n=>{const dt=Math.min(50,n-last);last=n;v+=(Math.max(0,$('duty').value-20)*.011-v)*.03;a=(a+v*dt)%360;$('fb').setAttribute('transform',`rotate(${a} 195 150)`);requestAnimationFrame(spin)};if(!calm)requestAnimationFrame(spin);
}
