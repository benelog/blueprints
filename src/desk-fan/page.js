{
// ── 회로도 ──
{
const {I,w,dot,gnd,t,lab,g,box,rv,cv,ch,up,rh,ledv,dh,npn,btn,pinL,pinR}=schematicKit(PARTS);
let s='';
s+=g('U1',box(430,110,150,220)+t(508,215,'U1','middle')+t(508,235,'NE555','middle','--soft',13)+pinL(430,150,'7')+pinL(430,240,'6')+pinL(430,290,'2')+pinR(580,240,'3')+t(470,128,'8','middle')+t(540,128,'4','middle')+t(470,324,'1','middle')+t(540,324,'5','middle'),430,110,150,220);
s+=up(470,96,'5V')+w([470,96],[470,110])+up(540,96,'5V')+w([540,96],[540,110])+w([470,330],[470,350])+gnd(470,350)+cv('C2','10nF',540,330,390)+gnd(540,390);
s+=up(370,70,'5V')+rv('R1','1kΩ',370,70,150)+dot(370,150)+w([370,150],[430,150])+w([370,150],[270,150])+dot(270,150);
s+=dh('D1','1N4148',160,270,150,1)+w([160,150],[110,150],[110,200])+g('VR1',box(102,200,16,90)+`<path d="M120 245l11-5v10z" fill="var(--ink)"/>`+t(94,204,'1','end','--soft',13)+t(94,292,'3','end','--soft',13)+lab(88,240,'VR1','100kΩ B','end'),20,195,110,100)+w([110,290],[110,350],[160,350])+dh('D2','1N4148',160,270,350)+w([270,350],[270,150]);
s+=w([122,245],[330,245],[330,240],[430,240])+dot(330,240)+cv('C1','330pF',330,240,350)+gnd(330,350)+w([430,290],[395,290],[395,240])+dot(395,240);
s+=w([580,240],[610,240])+rh('R2','100Ω',610,700,240)+w([700,240],[770,240])+dot(720,240)+rv('R3','10kΩ',720,240,350)+gnd(720,350);
s+=g('Q1',w([770,218],[770,262])+w([780,214],[780,228])+w([780,233],[780,247])+w([780,252],[780,266])+w([780,221],[804,221],[804,190])+w([780,259],[804,259],[804,300])+w([780,240],[804,240],[804,259])+`<path d="M782 240l11-5v10z" fill="var(--ink)"/>`+lab(816,244,'Q1','IRLZ44N'),762,195,130,105)+w([804,300],[804,350])+gnd(804,350)+t(796,204,'D','end','--soft',13)+t(796,292,'S','end','--soft',13)+t(758,234,'G','end','--soft',13);
s+=up(804,50,'5V')+w([804,50],[804,96])+g('M1',`<circle cx="804" cy="122" r="26" ${I}/>`+t(804,128,'M','middle')+t(790,92,'+','end')+lab(770,118,'M1','모터','end'),730,92,102,60)+w([804,148],[804,190]);
s+=w([804,70],[1010,70])+dot(804,70)+w([804,176],[1010,176])+dot(804,176)+g('D3',w([900,70],[900,112])+`<path ${I} d="M888 134h24l-12 -22zM888 112h24"/>`+w([900,134],[900,176])+lab(920,122,'D3','1N5819'),884,70,100,106)+dot(900,70)+dot(900,176)+cv('C3','100nF',1010,70,176);
s+=g('J1',box(120,470,150,70)+t(195,500,'J1','middle')+t(195,520,'USB-C 5V','middle','--soft',13),120,470,150,70)+w([195,540],[195,556])+gnd(195,556)+w([270,490],[320,490])+g('SW1',w([320,490],[340,490])+dot(340,490)+w([340,490],[372,472])+dot(380,490)+w([380,490],[400,490])+t(360,514,'SW1','middle'),318,464,84,56);
s+=w([400,490],[440,490])+g('F1',box(440,480,56,20)+w([432,508],[448,508],[488,472],[504,472])+t(468,460,'F1','middle')+t(468,528,'0.75A','middle','--soft',13),430,446,80,90)+w([496,490],[760,490])+up(580,474,'5V')+w([580,474],[580,490])+dot(580,490)+dot(650,490)+cv('C4','220µF',650,490,556,1)+gnd(650,556)+cv('C5','100nF',760,490,556)+gnd(760,556);
$('sch').innerHTML=s;
}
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
