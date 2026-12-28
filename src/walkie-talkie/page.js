{
// ── 회로도 ──
{
const {I,w,dot,gnd,t,lab,g,box,rv,cv}=schematicKit(PARTS);
const up=(x,y,s)=>w([x,y],[x,y-14])+w([x-7,y-7],[x,y-15],[x+7,y-7])+t(x,y-21,s,'middle','--red',15);
const pinL=(x,y,s)=>t(x+8,y+5,s),pinR=(x,y,s)=>t(x-8,y+5,s,'end');
let s='';
// ESP32
s+=g('U1',box(480,70,230,400)+t(595,250,'U1','middle')+t(595,272,'ESP32-WROOM-32E','middle','--soft',14)+[['32',110],['25',150],['33',190],['34',325],['23',415]].map(([n,y])=>pinL(480,y,n)).join('')+[['27',110],['26',150],['22',190],['21',230],['19',415]].map(([n,y])=>pinR(710,y,n)).join('')+t(550,90,'5V','middle')+t(640,90,'3V3','middle')+t(550,462,'GND','middle')+t(640,462,'USB','middle'),480,70,230,400);
s+=w([550,70],[550,58])+up(550,58,'5V')+w([640,70],[640,58])+up(640,58,'3.3V')+w([550,470],[550,500])+gnd(550,500);
s+=w([640,470],[640,520],[700,520])+g('BT1',box(700,496,150,48)+t(775,516,'BT1','middle')+t(775,535,'보조배터리 5V','middle','--soft',13),700,496,150,48);
// 마이크
s+=g('MIC1',box(130,80,150,160)+t(180,150,'MIC1','middle')+t(182,170,'INMP441','middle','--soft',13)+pinR(280,110,'SCK')+pinR(280,150,'WS')+pinR(280,190,'SD')+t(160,100,'VDD','middle')+t(160,232,'GND','middle')+t(220,232,'L/R','middle'),130,80,150,160);
s+=w([280,110],[480,110])+w([280,150],[480,150])+w([280,190],[480,190])+w([160,80],[160,66])+up(160,66,'3.3V')+w([160,240],[160,262])+w([220,240],[220,252],[160,252])+dot(160,252)+gnd(160,262);
// 볼륨
s+=g('VR1',w([340,275],[340,295])+box(332,295,16,60)+w([340,355],[340,372])+`<path d="M350 325l11-5v10z" fill="var(--ink)"/>`+lab(322,322,'VR1','10kΩ B','end'),250,275,112,97)+up(340,275,'3.3V')+gnd(340,372)+w([352,325],[480,325]);
// 송신 버튼
s+=w([480,415],[400,415])+g('SW1',w([400,415],[384,415])+dot(384,415)+w([332,415],[316,415])+dot(332,415)+w([328,400],[388,400])+w([358,400],[358,388])+lab(358,446,'SW1','누르면 송신','middle'),310,384,92,86)+w([316,415],[280,415],[280,440])+gnd(280,440);
// 앰프
s+=g('U2',box(880,80,150,180)+t(965,170,'U2','middle')+t(968,190,'MAX98357A','middle','--soft',13)+pinL(880,110,'LRC')+pinL(880,150,'BCLK')+pinL(880,190,'DIN')+pinL(880,230,'SD')+pinR(1030,120,'OUT+')+pinR(1030,220,'OUT−')+t(955,100,'VIN','middle')+t(955,252,'GND','middle'),880,80,150,180);
s+=w([710,110],[880,110])+w([710,150],[880,150])+w([710,190],[880,190])+w([710,230],[880,230])+w([955,80],[955,66])+up(955,66,'5V')+w([955,260],[955,280])+gnd(955,280);
s+=w([1030,120],[1110,120],[1110,150])+w([1030,220],[1110,220],[1110,190])+g('SP1',w([1110,150],[1110,152])+box(1100,150,20,40)+`<path ${I} d="M1120 150l26-20v80l-26-20"/>`+lab(1156,166,'SP1','8Ω'),1095,125,100,90);
// 표시등
s+=w([710,415],[740,415])+g('R1',w([740,415],[757,415])+box(757,407,46,16)+w([803,415],[820,415])+lab(780,382,'R1','330Ω','middle'),740,366,80,60)+w([820,415],[870,415]);
s+=g('LED1',w([870,415],[870,428])+`<path ${I} d="M856 428h28l-14 22zM856 450h28M889 428l12-9M893 438l12-9"/>`+w([870,450],[870,474])+lab(912,444,'LED1','송신 표시'),850,415,150,60)+gnd(870,474);
// 앰프 전원 커패시터
s+=up(1080,360,'5V')+w([1080,360],[1080,380])+w([1020,380],[1140,380])+dot(1080,380)+cv('C2','100nF',1020,380,460)+gnd(1020,460)+cv('C1','220µF',1140,380,460,1)+gnd(1140,460);
$('sch').innerHTML=s;
}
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
