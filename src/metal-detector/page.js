{
// ── 회로도 ──
{
const {I,w,dot,gnd,t,lab,g,box,rv,cv,ch,up,rh,ledv,dh,npn,btn,pinL,pinR}=schematicKit(PARTS);
let s='';
s+=up(350,76,'3.3V')+rv('R1','1kΩ',350,76,170)+dot(350,170)+npn('Q1','BC547',336,280)+w([350,170],[350,236]);
s+=w([350,170],[230,170])+rv('R2','100kΩ',230,170,280).replace(/x="246"/g,'x="214"').replace(/text-anchor="start"/g,'text-anchor="end"')+w([230,280],[302,280])+dot(230,280);
s+=ch('C3','100nF',110,190,280)+w([190,280],[230,280])+w([110,280],[70,280])+dot(70,280)+cv('C1','47nF',70,280,400)+gnd(70,400);
s+=w([70,280],[70,110],[140,110])+g('L1',`<path ${I} d="M140 110h10${'a11 11 0 0 1 22 0'.repeat(4)}h10"/>`+lab(194,68,'L1','320µH','middle'),140,50,110,70)+w([248,110],[290,110],[290,170])+dot(290,170);
s+=rv('R3','100Ω',350,324,410)+gnd(350,410)+w([350,170],[470,170])+dot(470,170)+cv('C2','47nF',470,170,300)+gnd(470,300);
s+=rh('R4','10kΩ',470,580,170)+ch('C4','10nF',580,670,170)+w([670,170],[740,170])+dot(690,170)+npn('Q2','BC547',774,170)+w([788,214],[788,300])+gnd(788,300);
s+=w([690,170],[690,100])+rh('R6','220kΩ',690,788,100)+dot(788,100)+w([788,100],[788,126])+up(788,28,'').replace(/<text[^>]*>[^<]*<\/text>/,'')+t(806,24,'3.3V','start','--red',15)+rv('R5','4.7kΩ',788,28,100)+w([788,110],[880,110],[880,170],[930,170])+dot(788,110);
s+=g('U1',box(930,90,170,330)+t(1015,250,'U1','middle')+t(1015,272,'ESP32','middle','--soft',14)+pinL(930,170,'27')+pinR(1100,130,'25')+pinR(1100,240,'26')+pinR(1100,350,'23')+t(1015,110,'3V3','middle')+t(970,412,'GND','middle')+t(1060,412,'USB','middle'),930,90,170,330)+up(1015,76,'3.3V')+w([1015,76],[1015,90])+w([970,420],[970,440])+gnd(970,440)+w([1060,420],[1060,480])+g('BT1',box(985,480,150,48)+t(1060,500,'BT1','middle')+t(1060,519,'보조배터리 5V','middle','--soft',13),985,480,150,48);
s+=rh('R7','330Ω',1100,1190,130)+w([1190,130],[1220,130],[1220,146])+g('BZ1',`<path ${I} d="M1200 146h40M1200 166h40M1206 151h28v10h-28z"/>`+lab(1246,146,'BZ1','부저'),1196,136,100,40)+w([1220,166],[1220,180])+gnd(1220,180);
s+=rh('R8','330Ω',1100,1190,240)+w([1190,240],[1210,240])+ledv('LED1','',1210,240,296)+gnd(1210,296);
s+=btn('SW1','다시 맞춤',1100,1210,350)+w([1210,350],[1220,350],[1220,384])+gnd(1220,384);
s+=up(150,480,'3.3V')+w([150,480],[150,496])+w([90,496],[210,496])+dot(150,496)+cv('C6','100nF',90,496,570)+gnd(90,570)+cv('C5','47µF',210,496,570,1)+gnd(210,570);
$('sch').innerHTML=s;
}
drawBoard(PARTS,LAYOUT);
spiceTable();
drawSolder(LAYOUT);
drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'metal-detector-parts','절연 테이프, 케이블타이, 100mm 정도의 원통(감는 틀)');
const pick=setupPick(PARTS,'L1');
detector3d($('v3'),pick);
partPictures(partStudio(PARTS,LAYOUT,detectorBuild));
housingPage(HOUSING);
$('cc').onclick=async()=>{const s=$('src').textContent;try{await navigator.clipboard.writeText(s)}catch{const r=document.createRange();r.selectNodeContents($('src'));getSelection().removeAllRanges();getSelection().addRange(r);document.execCommand('copy')}$('cc').textContent='복사했습니다';setTimeout(()=>$('cc').textContent='프로그램 복사',1800)};
// ── 거리와 재질에 따른 변화(경향을 보여 주는 예시) ──
let m='cu',ac,os,gn;const K={cu:['구리 파이프',9000],fe:['페라이트',-11000],wd:['나무',0]};
const show=()=>{const d=+$('dst').value,c=K[m][1]/(1+(d/5)**2)**3,hit=Math.abs(c)>100;$('do').textContent=d+'cm';document.querySelectorAll('#mt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
 const y=404-10,ox=78,oy=366+Math.min(24,d*1.2);$('ob').innerHTML=m==='cu'?`<rect x="${ox-26+d*7}" y="386" width="64" height="24" rx="12" fill="#d07a3c" stroke="#17160f" stroke-width="3"/><circle cx="${ox+26+d*7}" cy="398" r="6" fill="#17160f"/>`:m==='fe'?`<rect x="${ox-30+d*7}" y="390" width="72" height="20" rx="10" fill="#3b3a36" stroke="#17160f" stroke-width="3"/>`:`<rect x="${ox-26+d*7}" y="380" width="64" height="30" rx="3" fill="#d9a864" stroke="#17160f" stroke-width="3"/>`;
 $('lp').innerHTML=`<circle cx="190" cy="150" r="11" fill="${hit?'#ff4a3a':'#7a1f18'}"/><circle cx="238" cy="150" r="13" fill="#ffd21f"/>`+(hit?'<circle cx="190" cy="150" r="20" fill="#ff4a3a" opacity=".35"/>':'');
 const wv=(k,yy,col)=>`<path d="M${Array.from({length:141},(_,i)=>`${370+i*2} ${(yy-22*Math.sin(i/140*2*Math.PI*k)).toFixed(1)}`).join('L')}" fill="none" stroke="${col}" stroke-width="4"/>`;
 $('os').innerHTML=`<text x="370" y="80" font-size="15" fill="#fff6d6">기준 파형</text>${wv(6,108,'#8d8976')}<text x="370" y="158" font-size="15" fill="#fff6d6">현재 파형 (차이를 크게 과장)</text>${wv(6+c/9000*1.6,188,hit?'#ff9a52':'#ffd21f')}<text x="370" y="240" font-size="20" font-weight="700" fill="#fff6d6">변화 ${c>0?'+':c<0?'−':''}${Math.round(Math.abs(c)).toLocaleString()} / 100만</text>`;
 $('say').textContent=hit?(c>0?'주파수가 올라가 높은 소리가 납니다.':'주파수가 내려가 낮은 소리가 납니다.'):m==='wd'?'금속에만 반응하므로 주파수가 변하지 않습니다.':'변화가 너무 작아 아직 조용합니다. 더 가까이 가져가세요.';
 if(gn){const k=Math.min(1,Math.log10(Math.max(1,Math.abs(c)/100))/2);os.frequency.value=c>0?700+1500*k:400-250*k;gn.gain.value=hit?.05:0}};
$('mt').onclick=e=>{if(e.target.dataset.m){m=e.target.dataset.m;show()}};$('dst').oninput=show;show();
$('snd').onclick=()=>{const on=!gn;try{if(on){ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();os=ac.createOscillator();os.type='square';gn=ac.createGain();gn.gain.value=0;os.connect(gn).connect(ac.destination);os.start()}else{os.stop();gn=null}}catch{}$('snd').setAttribute('aria-pressed',on);$('snd').textContent=on?'소리 끄기':'소리 켜기';show()};
}
