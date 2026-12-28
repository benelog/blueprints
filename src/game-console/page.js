{
$('sch').innerHTML=drawSchematic(logicKit(PARTS));
drawBoard(PARTS,LAYOUT);
drawSolder(LAYOUT);
drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'game-console-parts','핀 헤더, 하우징 고정 나사나 양면테이프');
const pick=setupPick(PARTS,'U1');
console3d($('v3'),pick);slimStart(pick);
partPictures(partStudio(PARTS,LAYOUT,consoleBuild));
housingPage(HOUSING);
const f=Housing.fmt,A=CASE.at;document.querySelectorAll('.dim').forEach(e=>e.textContent=`${f(CASE.W)}×${f(CASE.H)}×${f(CASE.D+CASE.t)}mm`);
$('lift').textContent=f(A.face-A.key.k-2);$('pitch').textContent=f(A.kx[1]-A.kx[0]);
$('cc').onclick=async()=>{const s=$('src').textContent;try{await navigator.clipboard.writeText(s)}catch{const r=document.createRange();r.selectNodeContents($('src'));getSelection().removeAllRanges();getSelection().addRange(r);document.execCommand('copy')}$('cc').textContent='복사했습니다';setTimeout(()=>$('cc').textContent='프로그램 복사',1800)};
}
