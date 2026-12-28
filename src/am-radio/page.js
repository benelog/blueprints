{
// ── 회로도 ──
{
const {I,w,dot,gnd,t,lab,g,box,rv,cv,ch}=schematicKit(PARTS);
let s='';
// 전원선
s+=w([440,40],[1090,40])+t(446,30,'+6V','start','--red',16);
s+=rv('R2','2.2kΩ',440,40,120)+dot(440,120)+w([440,120],[650,120])+dot(560,120);
s+=g('LED1',w([560,120],[560,150])+`<path ${I} d="M546 150h28l-14 22zM546 172h28M579 150l12-9M583 160l12-9"/>`+w([560,172],[560,205])+lab(600,160,'LED1','1.8V'),540,120,60,85)+gnd(560,205);
s+=cv('C4','100µF',670,120,205,1)+w([650,120],[670,120])+gnd(670,205);
s+=g('RV1',w([440,120],[440,137])+box(432,137,16,40)+w([440,177],[440,195])+w([408,157],[430,157])+`<path d="M432 157l-10-5v10z" fill="var(--ink)"/>`+w([408,157],[408,128],[440,128])+lab(400,150,'RV1','5kΩ','end'),350,122,104,70)+dot(440,128);
s+=rv('R3','1kΩ',440,195,300)+dot(440,300);
// 동조부
s+=w([80,300],[300,300])+dot(190,300);
s+=g('VC1',w([80,300],[80,375])+w([62,375],[98,375])+w([62,386],[98,386])+w([80,386],[80,470])+w([56,404],[104,358])+`<path d="M104 358l-12 3 9 9z" fill="var(--ink)"/>`+lab(56,340,'VC1','266pF','end').replace(/x="56"/g,'x="70"'),20,300,90,170)+gnd(80,470);
s+=g('L1',`<path ${I} d="M190 300v10${'a10 10 0 0 1 0 20'.repeat(4)}v10"/>`+w([172,306],[172,394])+w([165,306],[165,394])+lab(210,346,'L1','330µH'),158,300,110,100)+dot(190,400);
s+=cv('C1','10nF',190,400,470)+gnd(190,470);
s+=w([190,400],[270,400])+g('R1',w([270,400],[290,400])+box(290,392,46,16)+w([336,400],[360,400])+lab(313,430,'R1','100kΩ','middle'),270,385,90,65)+w([360,400],[440,400],[440,300]);
s+=g('U1',box(300,262,92,76)+t(346,295,'U1','middle')+t(346,315,'TA7642','middle')+t(296,290,'2 IN','end','--soft',13)+t(396,290,'3','start','--soft',13)+t(352,353,'1','start','--soft',13),300,262,92,76)+w([346,338],[346,360])+gnd(346,360);
s+=w([392,300],[545,300])+dot(520,300)+cv('C2','22nF',520,300,470)+gnd(520,470);
s+=ch('C3','100nF',545,640,300)+w([640,300],[690,300],[690,318]);
s+=g('VR1',box(682,318,16,60)+w([690,378],[690,470])+`<path d="M700 348l11-5v10z" fill="var(--ink)"/>`+lab(674,346,'VR1','10kΩ A','end'),610,318,102,70)+gnd(690,470)+w([704,348],[800,348]);
// 앰프
s+=g('U2',`<path ${I} d="M800 285L960 370L800 455Z"/>`+t(808,354,'3 +')+t(808,398,'2 −')+t(868,376,'U2','middle')+t(880,394,'LM386','middle','--soft',13),800,285,160,170);
s+=w([800,392],[770,392],[770,470])+gnd(770,470);
s+=dot(840,40)+w([840,40],[840,306])+t(846,296,'6','start','--soft',13);
s+=w([840,434],[840,470])+gnd(840,470)+t(846,452,'4','start','--soft',13);
s+=w([880,328],[880,230])+w([920,349],[920,230])+t(875,318,'1','end','--soft',13)+t(926,338,'8','start','--soft',13);
s+=ch('C5','10µF',880,920,230,1);
s+=w([900,402],[900,412])+t(907,412,'7','start','--soft',13)+cv('C6','10µF',900,412,470,1)+gnd(900,470);
s+=w([960,370],[1040,370])+t(964,362,'5','start','--soft',13)+dot(1010,370);
s+=rv('R4','10Ω',1010,370,430)+cv('C8','47nF',1010,430,474)+gnd(1010,474);
s+=ch('C7','220µF',1040,1120,370,1)+w([1120,370],[1160,370],[1160,390]);
s+=g('SP1',box(1150,390,18,44)+`<path ${I} d="M1168 390l24-18v80l-24-18"/>`+lab(1160,350,'SP1','','middle')+t(1198,418,'8Ω','start','--soft',14.5),1150,340,75,115)+w([1160,434],[1160,470])+gnd(1160,470);
s+=dot(960,40)+cv('C10','100nF',960,40,130)+gnd(960,130)+dot(1050,40)+cv('C9','100µF',1050,40,130,1)+gnd(1050,130);
s+=g('SW1',w([1090,40],[1112,40])+dot(1112,40)+w([1112,40],[1142,24])+dot(1148,40)+w([1148,40],[1170,40])+t(1130,64,'SW1','middle'),1090,14,80,55);
s+=g('BT1',w([1170,40],[1170,88])+w([1152,88],[1188,88])+w([1161,98],[1179,98])+w([1170,98],[1170,130])+t(1150,82,'+','end')+lab(1194,92,'BT1','6V'),1140,70,96,60)+gnd(1170,130);
$('sch').innerHTML=s;
}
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
