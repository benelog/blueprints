{
// ── 회로도 ── 좌표와 그림은 circuit.js에 있다
$('sch').innerHTML=drawSchematic(PARTS);
drawBoard(PARTS,LAYOUT);
drawSolder(LAYOUT);
drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'walkie-talkie-parts','(위 부품은 한 대 분량)');
const pick=setupPick(PARTS,'U1');
walkie3d($('v3'),pick);
partPictures(partStudio(PARTS,LAYOUT,walkieBuild));
housingPage(HOUSING);
$('cc').onclick=async()=>{const s=$('src').textContent;try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}$('cc').textContent='복사했습니다';setTimeout(()=>$('cc').textContent='프로그램 복사',1800)};
// ── 첫 그림: 패킷이 오간다 ──
let left=true;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sky=n=>{const k=still?.35:(n/1600)%1;let s='';for(let i=0;i<5;i++){const u=(k+i/5)%1,x=left?230+u*240:470-u*240,y=150-Math.sin(u*Math.PI)*46;s+=`<g transform="translate(${x} ${y})" opacity="${Math.min(1,Math.sin(u*Math.PI)*2.5)}"><rect x="-19" y="-13" width="38" height="26" rx="5" fill="#17160f"/><text y="5" text-anchor="middle" font-size="14" font-family="monospace" fill="#ffd21f">${['0110','1011','0011','1101','1000'][i]}</text></g>`}$('sky').innerHTML=s;if(!still)requestAnimationFrame(sky)};
const talk=l=>{left=l;$('ta').setAttribute('aria-pressed',l);$('tb').setAttribute('aria-pressed',!l);$('la').setAttribute('fill',l?'#ff5a4d':'#0b2a5c');$('lb').setAttribute('fill',l?'#0b2a5c':'#ff5a4d');$('pa').setAttribute('x',l?-7:-14);$('pb').setAttribute('x',l?156:149);
 $('snd').innerHTML=l?'<path d="M668 104a52 52 0 0 1 0 72M682 88a76 76 0 0 1 0 104"/>':'<path d="M32 104a52 52 0 0 0 0 72M18 88a76 76 0 0 0 0 104"/>';
 $('say').textContent=(l?'왼쪽':'오른쪽')+' 무전기가 버튼을 눌러 송신 중입니다. 표시등이 켜지고 자기 스피커는 꺼집니다. 반대쪽은 받은 숫자를 소리로 바꿉니다.'};
$('ta').onclick=()=>talk(true);$('tb').onclick=()=>talk(false);talk(true);sky(0);
// ── 지연 ──
const T=[['240개 모으기',15],['전파로 보내기',2.5],['패킷 4개 모으기',60],['앰프 대기열',90]],M=T.reduce((a,x)=>a+x[1],0);let at=0;
$('tl').innerHTML=T.map(([n,v])=>{const h=`<li><span>${n}, <strong>${v}ms</strong></span><i style="width:${v/M*100}%;margin-left:${at/M*100}%"></i></li>`;at+=v;return h}).join('');
}
