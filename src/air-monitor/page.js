{
// ── 회로도 ──
{
const {I,w,dot,gnd,t,lab,g,box,rv,cv,ch,up,rh,ledv,dh,npn,btn,pinL,pinR}=schematicKit(PARTS);
let s='';
s+=g('U1',box(470,80,240,380)+t(590,260,'U1','middle')+t(590,282,'ESP32-WROOM-32E','middle','--soft',14)+pinL(470,150,'21')+pinL(470,200,'22')+pinL(470,400,'23')+pinR(710,130,'25')+pinR(710,250,'26')+pinR(710,370,'27')+t(590,100,'3V3','middle')+t(530,452,'GND','middle')+t(650,452,'USB','middle'),470,80,240,380);
s+=up(590,66,'3.3V')+w([590,66],[590,80])+w([530,460],[530,486])+gnd(530,486)+w([650,460],[650,510],[700,510])+g('BT1',box(700,486,150,48)+t(775,506,'BT1','middle')+t(775,525,'USB 충전기 5V','middle','--soft',13),700,486,150,48);
s+=g('U2',box(60,90,150,150)+t(120,160,'U2','middle')+t(120,180,'SCD41','middle','--soft',13)+pinR(210,150,'SDA')+pinR(210,200,'SCL')+t(100,110,'VDD','middle')+t(100,232,'GND','middle'),60,90,150,150)+up(100,76,'3.3V')+w([100,76],[100,90])+w([100,240],[100,256])+gnd(100,256);
s+=g('U3',box(60,350,150,150)+t(120,420,'U3','middle')+t(120,440,'OLED','middle','--soft',13)+pinR(210,400,'SDA')+pinR(210,450,'SCL')+t(100,370,'VCC','middle')+t(100,492,'GND','middle'),60,350,150,150)+up(100,336,'3.3V')+w([100,336],[100,350])+w([100,500],[100,516])+gnd(100,516);
s+=w([210,150],[470,150])+w([210,200],[470,200])+w([210,400],[270,400],[270,150])+dot(270,150)+w([210,450],[320,450],[320,200])+dot(320,200)+t(380,140,'SDA','middle','--soft',14)+t(380,190,'SCL','middle','--soft',14);
s+=btn('SW1','화면 전환·보정',360,470,400)+w([360,400],[352,400],[352,430])+gnd(352,430);
[['R1','LED1','초록',130],['R2','LED2','노랑',250],['R3','LED3','빨강',370]].forEach(([r,l,n,y])=>{s+=w([710,y],[740,y])+rh(r,'330Ω',740,850,y)+w([850,y],[890,y])+ledv(l,n,890,y,y+58)+gnd(890,y+58)});
s+=up(1110,130,'3.3V')+w([1110,130],[1110,150])+w([1050,150],[1160,150])+dot(1110,150)+cv('C2','100nF',1050,150,240)+gnd(1050,240)+cv('C1','100µF',1160,150,240,1)+gnd(1160,240);
$('sch').innerHTML=s;
}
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
