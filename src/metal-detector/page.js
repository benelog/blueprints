{
// ── 회로도 ── 좌표와 그림은 circuit.js에 있다
$('sch').innerHTML=drawSchematic(PARTS);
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
