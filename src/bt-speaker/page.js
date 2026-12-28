{
// ── 회로도 ── 좌표와 그림은 circuit.js에 있다
$('sch').innerHTML=drawSchematic(PARTS);
drawBoard(PARTS,LAYOUT);
drawSolder(LAYOUT);
drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'bt-speaker-parts','볼륨 손잡이, 스피커 고정용 나사');
const pick=setupPick(PARTS,'U1');
bt3d($('v3'),pick);
partPictures(partStudio(PARTS,LAYOUT,speakerBuild));
housingPage(HOUSING);
$('cc').onclick=async()=>{const s=$('src').textContent;try{await navigator.clipboard.writeText(s)}catch{const r=document.createRange();r.selectNodeContents($('src'));getSelection().removeAllRanges();getSelection().addRange(r);document.execCommand('copy')}$('cc').textContent='복사했습니다';setTimeout(()=>$('cc').textContent='프로그램 복사',1800)};
// ── 소리의 위치 ──
let ac,pn,tm;const show=()=>{const p=+$('pan').value/100,L=Math.cos((p+1)*Math.PI/4),R=Math.sin((p+1)*Math.PI/4);
 $('sp').innerHTML=[[176,L],[524,R]].map(([x,k])=>[0,1,2].map(i=>`<circle cx="${x}" cy="272" r="${94+i*13*k+4}" fill="none" stroke="#ffd21f" stroke-width="${6*k}" opacity="${(.9-i*.27)*k}"/>`).join('')+`<circle cx="${x}" cy="272" r="88" fill="#17160f"/><circle cx="${x}" cy="272" r="72" fill="#3a382f"/><circle cx="${x}" cy="272" r="28" fill="#17160f"/>`).join('');
 $('say').textContent=`왼쪽 ${Math.round(L*100)}, 오른쪽 ${Math.round(R*100)}의 크기로 들립니다. ${Math.abs(p)<.15?'소리가 두 스피커의 가운데에서 나는 듯합니다.':p<0?'왼쪽에 치우쳐 들립니다.':'오른쪽에 치우쳐 들립니다.'}`;if(pn)pn.pan.value=p};
$('pan').oninput=show;show();
const N=[523,659,784,1047,784,659],bar=()=>N.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.2;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.15,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(pn);o.start(t);o.stop(t+.4)});
$('ply').onclick=()=>{if(tm){clearInterval(tm);tm=0}else{try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();if(!pn){pn=ac.createStereoPanner();pn.connect(ac.destination)}show();bar();tm=setInterval(bar,1200)}catch{}}$('ply').setAttribute('aria-pressed',!!tm);$('ply').textContent=tm?'소리 끄기':'소리 켜기'};
}
