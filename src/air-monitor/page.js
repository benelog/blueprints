{
// ── 회로도 ── 좌표와 그림은 circuit.js에 있다
$('sch').innerHTML=drawSchematic(PARTS);
drawBoard(PARTS,LAYOUT);
drawSolder(LAYOUT);
drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'air-monitor-parts','핀 헤더, 상자 고정용 나사나 양면테이프');
const pick=setupPick(PARTS,'U2');
air3d($('v3'),pick);
partPictures(partStudio(PARTS,LAYOUT,airBuild));
housingPage(HOUSING);
$('cc').onclick=async()=>{const s=$('src').textContent;try{await navigator.clipboard.writeText(s)}catch{const r=document.createRange();r.selectNodeContents($('src'));getSelection().removeAllRanges();getSelection().addRange(r);document.execCommand('copy')}$('cc').textContent='복사했습니다';setTimeout(()=>$('cc').textContent='프로그램 복사',1800)};
// ── 두 시간 동안의 CO2 계산: 30m³, 한 사람 18L/h, 바깥 430ppm ──
let air=.3;const calc=()=>{const n=+$('ppl').value,eq=430+n*600/air,f=h=>eq+(600-eq)*Math.exp(-air*h),v=Math.round(f(2)),k=v<1000?0:v<1500?1:2;
 $('pplo').textContent=n+'명';document.querySelectorAll('#win button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.a===air));
 const top=Math.max(1600,v*1.1),Y=c=>300-(c-300)/(top-300)*100,X=h=>92+h*194;
 $('scr').innerHTML=`<text x="96" y="160" font-size="66" font-weight="700" fill="#bfe9ff" font-family="sans-serif">${v}</text><text x="300" y="160" font-size="26" fill="#bfe9ff">ppm</text><text x="476" y="128" text-anchor="end" font-size="28" fill="#bfe9ff">${['좋음','환기','나쁨'][k]}</text><path d="M92 ${Y(1000)}H480" stroke="#bfe9ff" stroke-width="2" stroke-dasharray="4 7"/><path d="M${Array.from({length:49},(_,i)=>`${X(i/24).toFixed(1)} ${Y(f(i/24)).toFixed(1)}`).join('L')}" stroke="#bfe9ff" stroke-width="5" fill="none"/>`;
 $('lamps').innerHTML=['#2fae4e','#ffd21f','#ff4a3a'].map((c,i)=>(i===k?`<circle cx="${130+i*80}" cy="352" r="26" fill="${c}" opacity=".35"/>`:'')+`<circle cx="${130+i*80}" cy="352" r="15" fill="${c}" opacity="${i===k?1:.35}"/>`).join('');
 const hit=eq>1000?Math.log((eq-600)/(eq-1000))/air*60:Infinity;$('say').textContent=hit<=120?`600ppm에서 시작하면 약 ${Math.round(hit)}분 뒤 1,000ppm을 넘습니다.`:'두 시간 동안 1,000ppm을 넘지 않습니다.'};
$('ppl').oninput=calc;$('win').onclick=e=>{if(e.target.dataset.a){air=+e.target.dataset.a;calc()}};calc();
}
