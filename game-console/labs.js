// 첫 화면의 게임과 원리 절의 실험, 계산기. 계산 함수(LAB)는 화면 없이도 돌아가므로 점검에서 함께 쓴다.
const LAB={
  USB:4.7,DROP:.25,REG:4.6,LIFE:1400, // USB에서 보드의 다이오드를 지난 전압, D1의 전압, 조정기에 필요한 입력, 정상 전압까지의 용량(mAh). 앞의 두 값은 가정과 특성 곡선의 대표값
  // 화면 한 장의 바이트와 전송 시간. I2C는 바이트마다 9비트이고 자료 128바이트마다 명령 7바이트와 시작, 정지 신호 4비트를 더한다
  screen(w,h,bpp,bus){const bytes=Math.ceil(w*h*bpp/8),khz=+bus.slice(1),i2c=bus[0]==='i',bits=i2c?bytes*9+Math.ceil(bytes/128)*(7*9+4):bytes*8;return{bytes,bits,ms:bits/khz,max:khz*1000/bits}},
  address:(x,y,w)=>({byte:Math.floor(y/8)*w+x,bit:y%8}),
  loop(fps,work,send){const T=1000/fps,used=work+send;return{T,used,left:Math.max(0,T-used),real:1000/Math.max(T,used)}},
  // 가로로 움직이는 공(크기 3)이 두께 T인 벽을 만나는지. 게임과 같은 1/256화소 정수 계산. start는 벽까지의 거리(1/256화소)
  hit(v,fps,T,start,split,ball=GAME.BALL){let x=-start-ball*256,d=Math.trunc(v*256/fps);const n=split?Math.max(1,Math.trunc((d+255)/256)):1,step=Math.trunc(d/n),at=[x],checks=[];
    for(let f=0;f<400;f++){for(let i=0;i<n;i++){x+=step;checks.push(x);const p=x>>8;if(p<T&&p+ball>0)return{hit:true,at,checks,x:x-step,dist:d/256,n};if(p>=T){at.push(x);return{hit:false,at,checks,x,dist:d/256,n}}}at.push(x)}return{hit:true,at,checks,x,dist:d/256,n}},
  passRate(v,fps,T,split){let k=0;const N=256;for(let i=0;i<N;i++)if(!LAB.hit(v,fps,T,Math.round((8+i/N*v/fps)*256),split).hit)k++;return k/N},
  // 접점이 튀는 버튼을 일정한 간격으로 읽는다. 시간은 0.25ms 단위
  press(bounce,every,seed){let r=seed;const rnd=()=>(r=r*48271%2147483647)/2147483647,wave=[],T0=40,T1=160,END=220;let on=0;
    for(let t=0;t<END;t+=.25){const b=t>=T0&&t<T0+bounce||t>=T1&&t<T1+bounce;if(b){if(rnd()<.25)on^=1}else on=t>=T0&&t<T1?1:0;wave.push(on)}
    const reads=[];let last=0,count=0;for(let t=rnd()*every;t<END;t+=every){const v=wave[Math.min(wave.length-1,Math.floor(t*4))],hit=v&&!last;if(hit)count++;reads.push([t,v,hit]);last=v}return{wave,reads,count,END}},
  power(cell,mA,usb,sw,d1){const vb=cell*4,drop=d1?LAB.DROP:0,fromB=sw?vb-drop:0,fromU=usb?LAB.USB:0,v5=Math.max(fromB,fromU),src=!v5?'none':fromB>fromU?'bat':'usb',back=sw&&usb&&!d1&&vb<LAB.USB?LAB.USB-vb:0;return{vb,v5,src,back,ok:v5>=LAB.REG,hours:LAB.LIFE/mA}},
};
if(typeof module!=='undefined')module.exports=LAB;
if(typeof document!=='undefined'&&document.getElementById('scr')){
const n1=v=>v.toFixed(1),press=(el,k,v)=>document.querySelectorAll(`#${el} [data-${k}]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset[k]===String(v))),val=(i,s)=>{$(i).parentElement.querySelector('b').textContent=s};
// ── 첫 화면 ──
{let bus=400,ac=null,on=false,pick=null;const g=new GapBounce({best:0});
  const beep=(f,ms)=>{if(!on)return;const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;o.type='square';o.frequency.value=f;v.gain.setValueAtTime(.04,t);v.gain.linearRampToValueAtTime(0,t+Math.max(.03,ms/1000));o.connect(v).connect(ac.destination);o.start(t);o.stop(t+Math.max(.03,ms/1000))};
  const zoom=()=>{const play=g.state==='play'||g.state==='ready',cx=pick?pick[0]:play?(g.ballX>>8)+1:50,cy=pick?pick[1]:play?(g.ballY>>8)+1:34,x0=Math.max(0,Math.min(112,cx-8)),p=Math.max(0,Math.min(7,cy>>3)),y=p*8;
    $('win').setAttribute('x',x0-.3);$('win').setAttribute('y',y-.3);let s='<rect width="700" height="226" rx="12" fill="#17160f"/>';const X=54,Y=28,W=24,H=20;let best=cx-x0;
    for(let i=0;i<16;i++){const b=g.fb[p*128+x0+i];for(let j=0;j<8;j++)s+=`<rect x="${X+i*W}" y="${Y+j*H}" width="${W-2}" height="${H-2}" fill="${b>>j&1?'#bfe9ff':'#33342f'}"/>`;s+=`<text x="${X+i*W+W/2-1}" y="${Y+8*H+18}" text-anchor="middle" font-size="13" fill="${i===best?'#ffd21f':'#d9d5c4'}">${b.toString(16).toUpperCase().padStart(2,'0')}</text>`}
    for(let j=0;j<8;j++)s+=`<text x="${X-10}" y="${Y+j*H+14}" text-anchor="end" font-size="13" fill="#d9d5c4">${j}</text>`;
    const b=g.fb[p*128+x0+best],bx=X+best*W-2;s+=`<rect x="${bx}" y="${Y-3}" width="${W+2}" height="${8*H+4}" fill="none" stroke="#ffd21f" stroke-width="2.5"/><text x="${X}" y="18" font-size="13" fill="#d9d5c4">비트 번호와 화소</text>`;
    s+=[['페이지 '+p+', 열 '+(x0+best),17],['fb['+(p*128+x0+best)+']',22],['= 0x'+b.toString(16).toUpperCase().padStart(2,'0'),22],['비트 7~0: '+b.toString(2).padStart(8,'0'),17]].map(([t,z],i)=>`<text x="466" y="${62+i*36}" font-size="${z}" font-weight="700" fill="${i===1||i===2?'#ffd21f':'#fff'}">${t}</text>`).join('');$('zoom').innerHTML=s};
  const pad=gamePad($('pad'),{game:g,screen:$('px'),sound:beep,onFrame:zoom});
  const set=()=>{const S=LAB.screen(128,64,1,'i'+bus),want=+$('fps').value,real=Math.min(want,Math.floor(S.max)),L=LAB.loop(real,0,S.ms);g.fps=real;$('fpso').textContent=`${want}장/초`;press('bus','b',bus);press('mv','s',g.split?1:0);
    const far=GAME.MAX_SPEED/real;$('say').textContent=(want>real?`한 장을 보내는 데 ${n1(S.ms)}ms가 걸려 1초에 ${real}장이 한도입니다.`:`한 장의 간격 ${n1(L.T)}ms 가운데 전송이 ${n1(S.ms)}ms, 남는 시간이 ${n1(L.left)}ms입니다.`)+' '+(g.split?'공의 이동을 나눠 검사하므로 벽을 통과하지 않습니다.':far>GAME.WALL_H+GAME.BALL-1?`가장 빠른 공은 한 장에 ${n1(far)}화소를 옮겨 벽을 통과할 수 있습니다.`:`가장 빠른 공도 한 장에 ${n1(far)}화소만 옮깁니다.`)};
  $('fps').oninput=set;$('bus').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.b)bus=+b.dataset.b;else{on=!on;ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();b.setAttribute('aria-pressed',on)}set()};
  $('mv').onclick=e=>{const s=e.target.dataset.s;if(s){g.split=s==='1';set()}};
  $('scr').onclick=e=>{const r=$('scr').getBoundingClientRect(),x=Math.floor(((e.clientX-r.left)/r.width*700-30)/5),y=Math.floor(((e.clientY-r.top)/r.height*390-34)/5);if(x<0||x>127||y<0||y>63)return;pick=[x,y];$('follow').setAttribute('aria-pressed','false');zoom()};
  $('follow').onclick=()=>{pick=pick?null:[(g.ballX>>8)+1,(g.ballY>>8)+1];$('follow').setAttribute('aria-pressed',!pick);zoom()};
  set();zoom();window.__game=pad}
// ── 화면 메모리 계산기 ──
{const f=()=>{const w=+$('cW').value,h=+$('cH').value,F=+$('cF').value,x=+$('cX').value,y=+$('cY').value,b=+$('cP').value;if(!(w>0&&h>0&&F>0)){$('cbig').textContent='0보다 큰 값을 넣으세요.';$('cdet').textContent=$('cadr').textContent='';return}
    const S=LAB.screen(w,h,b,$('cB').value),M=$('cB').value[0]==='i'?'확인 비트와 명령을 더해 ':'';$('cbig').textContent=`${S.bytes.toLocaleString('en')}바이트, ${S.ms<10?S.ms.toFixed(2):n1(S.ms)}ms, 최대 ${S.max<100?n1(S.max):Math.floor(S.max)}장/초`;
    $('cdet').textContent=`${M}${S.bits.toLocaleString('en')}비트를 보냅니다. `+(S.max>=F?`목표 ${F}장/초의 간격 ${n1(1000/F)}ms 가운데 ${n1(1000/F-S.ms)}ms가 남습니다.`:`목표 ${F}장/초의 간격 ${n1(1000/F)}ms보다 길어 목표를 이룰 수 없습니다.`);
    const a=LAB.address(x,y,w);$('cadr').textContent=x>=w||y>=h||x<0||y<0?'화소의 위치가 화면 밖입니다.':b===1?`화소 (${x}, ${y}): ${a.byte}번째 바이트의 ${a.bit}번 비트, fb[${a.byte}] |= 0x${(1<<a.bit).toString(16).toUpperCase().padStart(2,'0')}`:`화소 (${x}, ${y}): 줄 단위로 저장하면 ${(y*w+x)*2}번째 바이트부터 2바이트`};
  for(const i of['cW','cH','cP','cB','cF','cX','cY'])$(i).oninput=f;f()}
// ── 게임 루프 ──
{const f=()=>{const F=+$('lF').value,c=+$('lC').value,send=LAB.screen(128,64,1,'i400').ms,L=LAB.loop(F,c,send),P=Math.max(L.T,L.used),span=P*3,X=t=>30+t/span*490;val('lF',F);val('lC',c+'ms');
    let s='';for(let i=0;i<3;i++){const t=i*P;s+=`<rect x="${X(t)}" y="70" width="${Math.max(1,X(c)-X(0))}" height="44" fill="#e9b800"/><rect x="${X(t+c)}" y="70" width="${X(send)-X(0)}" height="44" fill="#1f6fd1"/>${L.left>0?`<rect x="${X(t+L.used)}" y="88" width="${X(L.left)-X(0)}" height="8" fill="var(--line)"/>`:''}`}
    for(let i=0;i<=3;i++)s+=`<path d="M${X(i*P)} 54V130" stroke="var(--ink)" stroke-width="1.5"/><text x="${X(i*P)}" y="148" text-anchor="middle" font-size="14" fill="var(--ink)">${Math.round(i*P)}ms</text>`;
    [['#e9b800','읽기, 계산, 그리기',30],['#1f6fd1','전송',250],['var(--line)','대기',370]].forEach(([k,t,x])=>s+=`<rect x="${x}" y="176" width="16" height="16" fill="${k}"/><text x="${x+24}" y="190" font-size="15" fill="var(--ink)">${t}</text>`);
    s+=`<text x="30" y="34" font-size="16" font-weight="700" fill="var(--ink)">화면 세 장</text>`;$('lv').innerHTML=s;
    $('lbig').textContent=`실제 ${n1(L.real)}장/초`;$('ldet').textContent=L.left>0?`한 장에 ${n1(L.used)}ms를 쓰고 ${n1(L.left)}ms를 기다립니다.`:`한 장에 ${n1(L.used)}ms가 걸려 목표 간격 ${n1(L.T)}ms보다 깁니다. 기다리지 않고 바로 다음 장을 시작합니다.`};$('lF').oninput=$('lC').oninput=f;f()}
// ── 벽 통과 ──
{let split=false;const f=()=>{const v=+$('hV').value,F=+$('hF').value,T=+$('hT').value,P=+$('hP').value,st=Math.round((44+P/40*v/F)*256),R=LAB.hit(v,F,T,st,split),k=6,O=330,B=GAME.BALL*k,rate=LAB.passRate(v,F,T,split),px=x=>O+(x>>8)*k;
    val('hV',v);val('hF',F);val('hT',T);val('hP',P);press('hS','s',split?1:0);
    let s=`<rect x="${O}" y="30" width="${T*k}" height="210" fill="#1f6fd1"/><text x="${O+T*k/2}" y="22" text-anchor="middle" font-size="15" fill="var(--ink)">벽 ${T}화소</text><path d="M20 ${100+B+8}H540" stroke="var(--line)"/><path d="M20 ${170+B+8}H540" stroke="var(--line)"/><text x="20" y="92" font-size="15" fill="var(--ink)">다가가는 공 →</text>`;
    if(split)for(const x of R.checks)if(px(x)>10&&px(x)<540)s+=`<circle cx="${px(x)+B/2}" cy="${100+B+18}" r="1.8" fill="var(--red)"/>`;
    const at=R.hit?[...R.at,R.x]:R.at;at.forEach((x,i)=>{if(px(x)>10&&px(x)<535)s+=`<rect x="${px(x)}" y="100" width="${B}" height="${B}" fill="${i===at.length-1?(R.hit?'#2f8f46':'#d3271f'):'#8d8976'}" stroke="var(--board)"/>`});
    if(R.hit){s+=`<text x="20" y="162" font-size="15" fill="var(--ink)">← 되돌아가는 공</text>`;const d=Math.round(R.dist*256);for(let i=1;i<14;i++){const x=R.x-d*i;if(px(x)>10)s+=`<rect x="${px(x)}" y="170" width="${B}" height="${B}" fill="#8d8976" stroke="var(--board)"/>`}}
    s+=`<text x="20" y="282" font-size="15" fill="var(--soft)">한 칸 = 한 장에 옮긴 거리 ${n1(R.dist)}화소</text>`+(split?`<circle cx="26" cy="306" r="3" fill="var(--red)"/><text x="38" y="311" font-size="15" fill="var(--soft)">검사한 위치, 한 장에 ${R.n}번</text>`:`<text x="20" y="311" font-size="15" fill="var(--soft)">벽 + 공 = ${T+GAME.BALL}화소</text>`);$('hv').innerHTML=s;
    $('hbig').textContent=R.hit?'벽에서 튕겨 나옴':'벽을 통과함';$('hdet').textContent=rate===0?'출발 위치를 256가지로 바꿔도 통과하지 않습니다.':`출발 위치를 256가지로 바꾸면 ${Math.round(rate*100)}%가 통과합니다.`};
  for(const i of['hV','hF','hT','hP'])$(i).oninput=f;$('hS').onclick=e=>{const s=e.target.dataset.s;if(s){split=s==='1';f()}};f()}
// ── 채터링 ──
{let seed=7;const f=()=>{const b=+$('bB').value,S=+$('bS').value,R=LAB.press(b,S,seed),X=t=>30+t/R.END*510,Y=v=>v?120:50;val('bB',b+'ms');val('bS',S+'ms');
    let d=`M${X(0)} ${Y(0)}`,p=0;R.wave.forEach((v,i)=>{if(v!==p){d+=`H${X(i/4).toFixed(1)}V${Y(v)}`;p=v}});d+=`H${X(R.END)}`;
    let s=`<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2"/><text x="30" y="38" font-size="15" fill="var(--ink)">3.3V 뗌</text><text x="${X(100)}" y="142" text-anchor="middle" font-size="15" fill="var(--ink)">0V 누름</text>`;
    for(const [t,v,h] of R.reads)s+=`<circle cx="${X(t)}" cy="${Y(v)}" r="${S<8?2.6:5}" fill="${h?'#d3271f':'#1f6fd1'}"/>`+(h?`<path d="M${X(t)} 166V184M${X(t)-6} 172L${X(t)} 164L${X(t)+6} 172" stroke="#d3271f" stroke-width="2.5" fill="none"/>`:'');
    s+=`<text x="30" y="214" font-size="15" fill="var(--red)">↑ 새로 눌렸다고 기록한 시각</text>`;$('bv').innerHTML=s;
    let many=0;for(let i=1;i<=1000;i++)if(LAB.press(b,S,i*7919).count>1)many++;
    $('bbig').textContent=`한 번 눌러 ${R.count}번 기록`;$('bdet').textContent=many?`1,000번 누르면 ${many}번은 두 번 이상으로 기록됩니다.`:'1,000번 눌러도 한 번씩만 기록됩니다.'};$('bB').oninput=$('bS').oninput=f;$('bagain').onclick=()=>{seed=seed*31%99991+1;f()};f()}
// ── 전원 ──
{const S={u:false,b:true,d:true};const f=()=>{const v=+$('pC').value,I=+$('pI').value,P=LAB.power(v,I,S.u,S.b,S.d);val('pC',v.toFixed(2)+'V');val('pI',I+'mA');for(const k in S)$('pS').querySelector(`[data-k=${k}]`).setAttribute('aria-pressed',S[k]);
    const on='#2f8f46',off='var(--line)',bad='#d3271f',cu=P.src==='usb'?on:off,cb=P.back?bad:P.src==='bat'?on:off,tx=(x,y,t,a='middle',z=15,c='--ink')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" fill="var(${c})">${t}</text>`,di=(x,y,c)=>`<path d="M${x-14} ${y-14}V${y+14}L${x+12} ${y}ZM${x+12} ${y-14}V${y+14}" fill="none" stroke="${c}" stroke-width="4"/>`,box=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="var(--ink)" stroke-width="2"/>`;
    $('pv').innerHTML=box(16,34,120,56)+tx(76,58,'USB')+tx(76,78,S.u?'5V':'연결 안 함')+box(16,154,120,56)+tx(76,178,'건전지 4개')+tx(76,198,P.vb.toFixed(1)+'V')
      +`<path d="M136 62H226M252 62H340V122" fill="none" stroke="${cu}" stroke-width="6"/>${di(240,62,'var(--ink)')}`+tx(240,34,'보드 안의 다이오드')
      +`<path d="M136 182H168M206 182${S.d?'H276M302 182':''}H340V122" fill="none" stroke="${cb}" stroke-width="6"/><path d="M168 182L${S.b?206:200} ${S.b?182:160}" stroke="${S.b?cb:'var(--ink)'}" stroke-width="6"/>${S.d?di(290,182,'var(--ink)'):''}`+tx(290,216,S.d?'D1':'점퍼선')+tx(187,216,'스위치')
      +`<path d="M340 122H392" stroke="${P.src==='none'?off:on}" stroke-width="6"/>`+box(392,92,152,60)+tx(468,116,'5V 핀')+tx(468,138,P.v5?P.v5.toFixed(2)+'V':'0V')+(P.back?`<path d="M168 154H130M142 146L130 154L142 162" fill="none" stroke="${bad}" stroke-width="3"/>`:'');
    $('pbig').textContent=P.back?`건전지로 거꾸로 흐름: 약 ${P.back.toFixed(1)}A`:{usb:'USB가 전류를 공급',bat:'건전지가 전류를 공급',none:'전원 없음'}[P.src];
    $('pdet').textContent=P.back?'건전지의 내부 저항을 모두 1Ω으로 가정했습니다. D1이 있으면 이 전류가 흐르지 않습니다.':P.src==='none'?'USB를 꽂거나 스위치를 켜세요.':!P.ok?`5V 핀이 ${LAB.REG}V보다 낮아 3.3V를 만들지 못할 수 있습니다. 건전지를 바꿀 때입니다.`:P.src==='bat'?`새 건전지로 약 ${Math.round(P.hours)}시간 쓸 수 있습니다. 100mA에서 14시간인 방전 곡선을 전류에 반비례하게 바꾼 어림값입니다.`+(S.u?' USB를 꽂아도 전압이 높은 건전지가 계속 줄어듭니다.':''):'건전지 쪽 다이오드에는 역방향 전압이 걸려 건전지가 줄어들지 않습니다.'};
  $('pC').oninput=$('pI').oninput=f;$('pS').onclick=e=>{const k=e.target.dataset.k;if(k){S[k]=!S[k];f()}};f()}
}
