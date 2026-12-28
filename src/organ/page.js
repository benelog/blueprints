{
// ── 회로도 ──
{
const {I,w,dot,gnd,t,lab,g,box,rv,cv,ch,up,rh,ledv,dh,npn,btn,pinL,pinR}=schematicKit(PARTS);
let s='';
s+=g('U1',box(480,90,150,190)+t(558,190,'U1','middle')+t(558,210,'NE555','middle','--soft',13)+pinL(480,130,'7')+pinL(480,180,'6')+pinL(480,225,'2')+pinR(630,170,'3')+t(520,108,'8','middle')+t(590,108,'4','middle')+t(520,274,'1','middle')+t(590,274,'5','middle'),480,90,150,190);
s+=up(520,76,'6V')+w([520,76],[520,90])+up(590,76,'6V')+w([590,76],[590,90])+w([520,280],[520,300])+gnd(520,300)+cv('C2','10nF',590,280,330)+gnd(590,330);
s+=up(410,60,'6V')+rv('R1','1kΩ',410,60,130)+dot(410,130)+w([410,130],[480,130])+w([410,130],[60,130],[60,400]);
s+=g('PEN1',w([60,400],[92,440])+`<path d="M92 440l20 26-28-14z" fill="var(--ink)"/>`+lab(92,392,'PEN1','펜'),40,370,110,100);
s+=w([480,180],[440,180],[440,372],[1010,372],[1010,540])+w([480,225],[440,225])+dot(440,225)+w([440,260],[330,260])+dot(440,260)+cv('C1','47nF',330,260,340)+gnd(330,340);
const X=[110,215,320,425,530,635,740,845];
X.forEach((x,i)=>{s+=w([x,480],[x,540])+dot(x,540)});
s+=g('KB1',X.map((x,i)=>`<rect x="${x-26}" y="462" width="52" height="18" fill="#c5662a" stroke="var(--ink)" stroke-width="2"/>`+t(x+(i?0:14),i?452:500,['낮은 도','레','미','파','솔','라','시','높은 도'][i],i?'middle':'start','--ink',14)).join('')+t(930,476,'KB1 건반','middle'),80,436,900,48);
['3.3kΩ','2.7kΩ','1.5kΩ','2.2kΩ','2.2kΩ','1.8kΩ','1kΩ'].forEach((v,i)=>{s+=rh('R'+(i+2),v,X[i],X[i+1],540).replace(/(<text[^>]*?) y="508"/,'$1 y="572"').replace(/(<text[^>]*?) y="526"/,'$1 y="590"')});
s+=rh('R9','10kΩ',845,925,540).replace(/(<text[^>]*?) y="508"/,'$1 y="572"').replace(/(<text[^>]*?) y="526"/,'$1 y="590"');
s+=g('RV1',w([925,540],[940,540])+box(940,532,46,16)+w([986,540],[1010,540])+w([963,518],[963,530])+`<path d="M963 532l-5-10h10z" fill="var(--ink)"/>`+w([963,518],[1010,518])+lab(963,572,'RV1','10kΩ','middle'),925,505,85,90)+dot(1010,518);
s+=w([630,170],[650,170])+ch('C3','100nF',650,710,170)+rh('R10','100kΩ',710,800,170)+w([800,170],[880,170],[880,190])+dot(820,170)+cv('C4','22nF',820,170,330)+gnd(820,330);
s+=g('VR1',box(872,190,16,60)+w([880,250],[880,330])+`<path d="M890 220l11-5v10z" fill="var(--ink)"/>`+lab(898,262,'VR1','10kΩ A'),866,180,90,110)+gnd(880,330)+w([890,220],[980,220]);
s+=g('U2',`<path ${I} d="M980 155L1130 240L980 325Z"/>`+t(988,226,'3 +')+t(988,268,'2 −')+t(1040,246,'U2','middle')+t(1046,264,'LM386','middle','--soft',13),980,155,150,170);
s+=w([980,262],[956,262],[956,330])+gnd(956,330)+up(1020,140,'6V')+w([1020,140],[1020,177])+t(1026,166,'6','start','--soft',13)+w([1020,303],[1020,330])+gnd(1020,330)+t(1026,322,'4','start','--soft',13);
s+=w([1130,240],[1150,240])+dot(1150,240)+rv('R11','10Ω',1150,240,310)+cv('C6','47nF',1150,310,356)+gnd(1150,356)+ch('C5','220µF',1150,1230,240,1)+w([1230,240],[1230,260])+g('SP1',box(1220,260,18,40)+`<path ${I} d="M1238 260l22-18v76l-22-18"/>`+lab(1262,196,'SP1','8Ω','middle'),1210,210,80,110)+w([1230,300],[1230,330])+gnd(1230,330);
s+=g('BT1',w([1060,480],[1060,510])+w([1042,510],[1078,510])+w([1051,520],[1069,520])+w([1060,520],[1060,560])+t(1040,504,'+','end')+lab(1046,540,'BT1','6V','end'),1036,470,70,95)+gnd(1060,560)+g('SW1',w([1060,480],[1060,440],[1076,440])+dot(1076,440)+w([1076,440],[1104,424])+dot(1110,440)+w([1110,440],[1130,440])+t(1094,462,'SW1','middle'),1055,414,80,55);
s+=w([1130,440],[1236,440])+up(1190,424,'6V')+w([1190,424],[1190,440])+dot(1190,440)+dot(1145,440)+cv('C8','100nF',1145,440,530)+gnd(1145,530)+cv('C7','100µF',1236,440,530,1)+gnd(1236,530);
$('sch').innerHTML=s;
}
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
