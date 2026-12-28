{
// ── 회로도 ──
{
const {I,w,dot,gnd,t,lab,g,box,rv,cv,ch,up,rh,ledv,dh,npn,btn,pinL,pinR}=schematicKit(PARTS);
let s='';
s+=g('U1',box(330,80,230,400)+t(445,270,'U1','middle')+t(445,292,'ESP32-WROOM-32E','middle','--soft',14)+pinR(560,120,'27')+pinR(560,160,'26')+pinR(560,200,'22')+pinL(330,200,'34')+pinL(330,380,'19')+t(400,100,'5V','middle')+t(490,100,'3V3','middle')+t(445,472,'GND','middle'),330,80,230,400);
s+=up(400,66,'5V')+w([400,66],[400,80])+up(490,66,'3.3V')+w([490,66],[490,80])+w([445,480],[445,500])+gnd(445,500);
s+=up(180,130,'3.3V')+g('VR1',w([180,130],[180,170])+box(172,170,16,60)+w([180,230],[180,260])+`<path d="M190 200l11-5v10z" fill="var(--ink)"/>`+lab(160,196,'VR1','10kΩ B','end'),80,150,116,100)+gnd(180,260)+w([190,200],[330,200]);
s+=w([330,380],[310,380])+rh('R1','330Ω',210,310,380)+w([210,380],[150,380])+ledv('LED1','연결 표시',150,380,440).replace(/x="190"/g,'x="196"')+gnd(150,440);
s+=g('U2',box(790,80,160,190)+t(880,180,'U2','middle')+t(880,200,'왼쪽 앰프','middle','--soft',13)+pinL(790,120,'LRC')+pinL(790,160,'BCLK')+pinL(790,200,'DIN')+pinL(790,245,'SD')+pinR(950,130,'OUT+')+pinR(950,220,'OUT−')+t(870,100,'VIN','middle')+t(870,262,'GND','middle'),790,80,160,190);
s+=g('U3',box(790,380,160,190)+t(880,480,'U3','middle')+t(880,500,'오른쪽 앰프','middle','--soft',13)+pinL(790,420,'LRC')+pinL(790,460,'BCLK')+pinL(790,500,'DIN')+pinL(790,545,'SD')+pinR(950,430,'OUT+')+pinR(950,520,'OUT−')+t(870,400,'VIN','middle')+t(870,562,'GND','middle'),790,380,160,190);
[[120,620],[160,650],[200,680]].forEach(([y,x])=>{s+=w([560,y],[790,y])+dot(x,y)+w([x,y],[x,y+300],[790,y+300])});
s+=up(740,236,'5V')+w([740,236],[740,245],[790,245])+up(640,536,'5V')+w([640,536],[640,545])+rh('R2','470kΩ',640,760,545).replace(/(<text[^>]*?) y="513"/,'$1 y="578"').replace(/(<text[^>]*?) y="531"/,'$1 y="596"')+w([760,545],[790,545]);
for(const y of[80,380])s+=up(870,y-14,'5V')+w([870,y-14],[870,y])+w([870,y+190],[870,y+206])+gnd(870,y+206);
[['SP1',80],['SP2',380]].forEach(([r,y])=>{s+=w([950,y+50],[1040,y+50],[1040,y+75])+w([950,y+140],[1040,y+140],[1040,y+115])+g(r,box(1030,y+75,20,40)+`<path ${I} d="M1050 ${y+75}l26-20v80l-26-20"/>`+lab(1086,y+92,r,'8Ω'),1024,y+50,110,90)});
s+=g('J1',box(60,550,150,64)+t(135,578,'J1','middle')+t(135,598,'USB-C 5V','middle','--soft',13),60,550,150,64)+w([135,614],[135,626])+gnd(135,626)+w([210,570],[520,570])+up(250,556,'5V')+w([250,556],[250,570])+dot(250,570)+dot(310,570)+cv('C1','470µF',310,570,626,1)+gnd(310,626)+dot(415,570)+cv('C3','100nF',415,570,626)+gnd(415,626)+cv('C2','100nF',520,570,626)+gnd(520,626);
$('sch').innerHTML=s;
}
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
