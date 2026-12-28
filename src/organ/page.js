{
// ── 회로도 ── 좌표와 그림은 circuit.js에 있다
$('sch').innerHTML=drawSchematic(PARTS);
drawBoard(PARTS,LAYOUT);
drawSolder(LAYOUT);
drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'organ-parts','볼륨 손잡이, 고무줄이나 펜 고리');
const pick=setupPick(PARTS,'U1');
organ3d($('v3'),pick);
partPictures(partStudio(PARTS,LAYOUT,organBuild));
housingPage(HOUSING);

// ── 건반: 배선도의 저항 값으로 음을 계산한다. RV1은 4.2kΩ ──
const N='도레미파솔라시도'.split(''),STEP=[3300,2700,1500,2200,2200,1800,1000],RB=N.map((_,i)=>14200+STEP.slice(i).reduce((a,b)=>a+b,0)),HZ=RB.map(r=>1/(Math.log(2)*(1000+2*r)*47e-9));
$('kb').innerHTML=N.map((n,i)=>`<button data-n="${i}" aria-label="${i===0?'낮은 ':i===7?'높은 ':''}${n}">${n}</button>`).join('');
document.querySelectorAll('[data-hz]').forEach(e=>e.textContent=Math.round(HZ[e.dataset.hz]));
// 첫 화면의 소리와 주파수는 결과표와 같은 시뮬레이션 값(spice.json의 기준 조건)이다. 읽기 전이거나 읽지 못하면 식의 값(HZ)을 쓴다
let ac,sim,key=5;const hz=i=>(sim||HZ)[i],tell=()=>{$('say').textContent=`${key===0?'낮은 ':key===7?'높은 ':''}${N[key]}: 저항 ${(RB[key]/1000).toFixed(1)}kΩ, 1초에 ${Math.round(hz(key))}번 진동합니다(${sim?'시뮬레이션 값':'식의 값'}).`};
const show=i=>{key=i;tell();
 const p=150-i*11,y0=132,y1=186;let d=`M246 ${y1}`,x=246,k=0;while(x<614){k^=1;const nx=Math.min(614,x+p/3.2);d+=`V${k?y0:y1}H${nx}`;x=nx}$('wv').innerHTML=`<path d="${d}" fill="none" stroke="#ffd21f" stroke-width="5"/>`;
 $('hk').innerHTML=N.map((n,j)=>`<rect data-n="${j}" x="${66+j*72}" y="246" width="62" height="114" rx="5" fill="${j===i?'#ff9a52':'#c5662a'}" style="cursor:pointer"/><text x="${97+j*72}" y="346" text-anchor="middle" font-size="22" font-weight="700" fill="#17160f" pointer-events="none">${n}</text>`).join('');
 const X=97+i*72;$('pn').innerHTML=`<path d="M${X} 292l10 -34 12 6z" fill="#c9ccd0"/><path d="M${X+16} 262L${X+58} 150" stroke="#0e6f6a" stroke-width="20" stroke-linecap="round"/>`};
const play=i=>{show(i);try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),n=ac.currentTime;o.type='square';o.frequency.value=hz(i);f.type='lowpass';f.frequency.value=1800;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(.09,n+.01);g.gain.setValueAtTime(.09,n+.3);g.gain.linearRampToValueAtTime(0,n+.36);o.connect(f).connect(g).connect(ac.destination);o.start(n);o.stop(n+.4)}catch{}};
$('kb').onclick=$('hk').onclick=e=>{const i=e.target.dataset.n;if(i!==undefined)play(+i)};show(key);
spiceTable().then(J=>{if(J){const x=J.cases.find(c=>c.id==='nominal').x;sim=N.map((_,i)=>x[i?'f'+(i+1):'f']);tell()}});
}
