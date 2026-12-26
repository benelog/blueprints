// 손글씨 숫자 인식기 페이지: 첫 화면의 판정, 회로도, 틀리는 경우와 원리의 실험. 계산은 net.js, 가중치와 측정값은 model.js에 있다
// train/train.py --sweep의 결과: 은닉층, 펜 자료의 비율(%), 가중치와 편향의 수, 검증 자료의 정확도(MNIST, 펜), 시험 자료의 정확도(MNIST, 펜)
const SWEEP=[[128,50,101770,98.52,99.47,98.36,97.83],[64,50,50890,97.92,98.87,97.72,97.28],[32,50,25450,97.12,98.27,96.60,96.31],[16,50,12730,94.66,95.53,93.62,93.91],[0,50,7850,89.50,90.06,88.39,87.88],[64,0,50890,98.42,89.99,98.30,86.34],[64,100,50890,87.92,99.33,86.55,97.91]];
{
const N=NET,M=N.load(MODEL),D=MEASURED,INK='#17160f';
const tx=(x,y,s,{a='start',z=15,w=400,c='var(--ink)',o=''}={})=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}" ${o}>${s}</text>`;
const line=(p,c,w=2.5,o='')=>`<path d="M${p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${o}/>`;
const num=(i,lo,hi)=>{const v=parseFloat($(i).value);return Math.max(lo,Math.min(hi,Number.isFinite(v)?v:lo))},com=v=>Math.round(v).toLocaleString('en-US'),pct=(p,d=0)=>(p*100).toFixed(d)+'%';
// 100%나 0%로 보이지 않게 반올림한 점수
const score=p=>p>.9995?'99.9%':p>.995?pct(p,1):p<.0005?'0.1% 미만':p<.01?pct(p,1):pct(p);
const slide=(i,f)=>{const e=$(i),b=e.closest('label').querySelector('b'),u=()=>{b.textContent=e.dataset.u?e.value+e.dataset.u:f(+e.value)};e.addEventListener('input',u);u();return u};
// 28×28 그림. 칸의 색은 f(값, 번호)로 정하고, null이면 그리지 않는다
const img=(x,y,k,v,f=q=>q?`rgba(23,22,15,${(q/255).toFixed(3)})`:null,bg='#fff')=>{let s=`<rect x="${x}" y="${y}" width="${28*k}" height="${28*k}" fill="${bg}" stroke="${INK}" stroke-width="1.5"/>`;for(let i=0;i<784;i++){const c=f(v[i],i);if(c)s+=`<rect x="${(x+i%28*k).toFixed(2)}" y="${(y+Math.floor(i/28)*k).toFixed(2)}" width="${k+.15}" height="${k+.15}" fill="${c}"/>`}return s};
// 0~9의 점수 막대
const bars=(x,y,w,h,p,best,{c='var(--ink)',hi='var(--red)',z=17,dim='var(--soft)'}={})=>{const k=w/10;let s=`<path d="M${x} ${y+h}h${w}" stroke="${c}" stroke-width="1.5"/>`;p.forEach((v,i)=>{const q=Math.max(1,v*h);s+=`<rect x="${(x+i*k+k*.16).toFixed(1)}" y="${(y+h-q).toFixed(1)}" width="${(k*.68).toFixed(1)}" height="${q.toFixed(1)}" fill="${i===best?hi:dim}"/>`+tx(x+i*k+k/2,y+h+z+3,i,{a:'middle',z,w:i===best?700:400,c})});return s};
const strokeSvg=(S,w,c=INK)=>S.map(l=>`<path d="M${(l.length>1?l:[l[0],l[0]]).map(p=>p.join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
const run=(S,r=N.PEN_R)=>{const f=N.fit(N.draw(S,r));return{...f,...N.infer(M,f.out)}};

// ── 첫 화면 ── 펜으로 쓴 획을 장치와 같은 그림판에 그려 판정한다
let user=SAMPLES[3],now=run(user);const later=[],changed=()=>later.forEach(f=>f());
{const pad=$('pad'),W='var(--onsign)';let pen=null,own=false,busy=false;
 $('hN').innerHTML=SAMPLES.map((_,i)=>`<button data-n="${i}" aria-label="견본 ${i}">${i}</button>`).join('');
 const show=()=>{now=run(user);const on=now.side>0,b=now.best,sure=on&&now.p[b]>=.8;
  pad.innerHTML=(user.length?'':tx(112,118,'여기에 숫자 쓰기',{a:'middle',z:15,c:'#6b6857'}))+strokeSvg(user,2*N.PEN_R+1)+(now.box&&!pen?`<rect x="${now.box[0]}" y="${now.box[1]}" width="${now.box[2]}" height="${now.box[3]}" fill="none" stroke="#c8201c" stroke-dasharray="4 4"/>`:'');
  let s=tx(0,16,'입력 28×28',{z:16,w:700,c:W})+img(1,26,6.6,now.out)+tx(214,16,'은닉층 64개',{z:16,w:700,c:W});
  const top=Math.max(1,...now.hid);for(let i=0;i<64;i++){const v=on?now.hid[i]/top:0;s+=`<rect x="${214+i%8*23}" y="${27+(i>>3)*23}" width="21.5" height="21.5" rx="2" fill="${W}" opacity="${(.08+.92*v).toFixed(2)}"/>`}
  s+=`<path d="M190 118h16m-7-6l8 6-8 6M306 218v16m-6-7l6 8 6-8" fill="none" stroke="${W}" stroke-width="2.4"/>`+tx(0,262,'출력 10개의 점수',{z:16,w:700,c:W})+bars(0,276,396,140,on?now.p:Array(10).fill(0),on?b:-1,{c:W,hi:'#c8201c',dim:'#7c765c',z:20});
  $('net').innerHTML=s;$('hN').querySelectorAll('button').forEach((e,i)=>e.setAttribute('aria-pressed',!own&&user===SAMPLES[i]));
  $('hS').textContent=!on?'판정할 글씨가 없습니다':sure?`판정 ${b}, 점수 ${score(now.p[b])}`:`판정 보류. 가장 높은 점수는 ${b}의 ${score(now.p[b])}`;
  const two=now.p.map((p,i)=>[p,i]).sort((a,b)=>b[0]-a[0])[1];
  $('hD').textContent=!on?(user.length?'글씨의 긴 변이 40화소보다 짧으면 판정하지 않습니다. 더 크게 쓰세요.':'칸을 채울 만큼 크게 쓰면 정확도가 높습니다.'):`긴 변 ${now.side}화소인 글씨를 20칸으로 줄였습니다. 은닉층 64개 가운데 ${now.hid.reduce((a,v)=>a+(v>0),0)}개가 0보다 큽니다. 두 번째로 높은 점수는 ${two[1]}의 ${score(two[0])}입니다.`};
 const at=e=>{const r=pad.getBoundingClientRect(),bw=pad.clientLeft,f=(v,a,s)=>Math.max(0,Math.min(223,Math.round((v-a-bw)/(s-2*bw)*224)));return[f(e.clientX,r.left,r.width),f(e.clientY,r.top,r.height)]};
 const soon=()=>{if(!busy){busy=true;requestAnimationFrame(()=>{busy=false;show()})}};
 pad.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;e.preventDefault();pad.setPointerCapture(e.pointerId);if(!own){user=[];own=true}pen=[at(e)];user=[...user,pen];soon()});
 pad.addEventListener('pointermove',e=>{if(!pen||!e.isPrimary)return;for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const p=at(q),l=pen.at(-1);if(Math.hypot(p[0]-l[0],p[1]-l[1])>=2)pen.push(p)}soon()});
 const end=()=>{if(pen){pen=null;show();changed()}};pad.addEventListener('pointerup',end);pad.addEventListener('pointercancel',end);
 $('hC').onclick=()=>{user=[];own=true;show();changed()};$('hU').onclick=()=>{if(!own){user=[...user];own=true}user=user.slice(0,-1);show();changed()};
 $('hN').onclick=e=>{const b=e.target.closest('button');if(b){user=SAMPLES[+b.dataset.n];own=false;show();changed()}};show();
 window.__digit={get now(){return now},get user(){return user},set user(s){user=s;own=true;show();changed()}}}

// ── 회로도 ── 전선과 핀의 좌표는 parts.js의 SCHEM에 있다
{const{w,dot,gnd,t,g,box,cv,btn,pinL,pinR,up}=schematicKit(PARTS),p=SCHEM.pins;
 let s=SCHEM.wires.map(q=>w(...q)).join('')+SCHEM.v5.map(([x,y])=>up(x,y,'5V')).join('')+SCHEM.gnd.map(([x,y])=>gnd(x,y)).join('')+SCHEM.dots.map(q=>dot(...q)).join('');
 s+=g('U1',box(320,80,220,510)+t(430,340,'U1','middle')+t(430,362,'ESP32-WROOM-32E','middle','--soft',14)+['32','33'].map(n=>pinL(...p['U1.'+n],n)).join('')+['23','18','5','21','22','4','17','19'].map(n=>pinR(...p['U1.'+n],n)).join('')+t(430,100,'5V','middle')+t(430,581,'GND','middle'),320,80,220,510);
 s+=g('U2',box(820,80,220,510)+`<path d="M832 372H1028" stroke="var(--soft)" stroke-width="1.5" stroke-dasharray="6 5"/>`+t(1030,215,'화면','end')+t(1030,237,'ILI9341','end','--soft',14)+t(1030,455,'터치','end')+t(1030,477,'XPT2046','end','--soft',14)+['SDI','SCK','CS','DC','RESET','LED','T_CS','T_DO','T_DIN','T_CLK'].map(n=>pinL(...p['U2.'+n],n)).join('')+t(930,100,'VCC','middle')+t(930,581,'GND','middle')+t(1030,130,'U2','end'),820,80,220,510);
 s+=t(680,112,'MOSI','middle','--soft',14)+t(680,152,'SCK','middle','--soft',14)+t(680,452,'MISO','middle','--soft',14);
 s+=btn('SW1','지우기',130,250,240)+btn('SW2','입력 보기',130,250,400)+cv('C1','100µF',1160,220,320,1)+cv('C2','100nF',1160,440,540);
 $('sch').innerHTML=s}
drawBoard(PARTS,LAYOUT);drawSolder(LAYOUT);drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'digit-reader-parts','(하우징: M3×16 볼트와 너트 2개, M3×12 태핑 나사 4개, 12mm 패널 버튼 2개)');
const pick=setupPick(PARTS,'U2');digit3d($('v3'),pick);partPictures(partStudio(PARTS,LAYOUT,digitBuild));housingPage(HOUSING);
$('cc').onclick=async()=>{const s=$('src').textContent;try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}$('cc').textContent='복사했습니다';setTimeout(()=>$('cc').textContent='프로그램 복사',1800)};
$('log').textContent='자체 시험 10/10, 숫자 하나에 6300us\n터치 보정: 화면의 십자를 차례로 누르세요\n보정 오차 1.8화소\n준비 완료\n판정 3 (99%), 글씨 153화소, 맞추기 3100us, 신경망 3900us\n보류 9 (62%), 글씨 88화소, 맞추기 2600us, 신경망 3900us';
// 조립 6단계: 알맞은 크기
{const S=(n,k)=>strokeSvg(N.place(SAMPLES[n],k),17),pan=(x,s,t)=>`<g transform="translate(${x} 14) scale(.68)"><rect width="224" height="224" fill="#fff" stroke="${INK}" stroke-width="3"/>${s}</g>`+tx(x+76,190,t,{a:'middle',z:15,w:700});
 $('figSize').innerHTML=`<svg viewBox="0 0 360 206" role="img" aria-label="알맞은 크기와 너무 작은 글씨">${pan(14,S(5,{size:170}),'이만큼 크게')+pan(194,S(5,{size:60,dx:-50,dy:40}),'너무 작음')}</svg><figcaption>펜의 굵기는 일정합니다. 작게 쓰면 획 사이의 빈 곳이 메워집니다. 칸의 절반 이상을 채우게 씁니다.</figcaption>`}

// ── 틀리는 경우 ──
{const pick=()=>$('eN').value==='mine'?user:SAMPLES[+$('eN').value];$('eN').innerHTML=`<option value="mine">첫 화면에 쓴 글씨</option>`+SAMPLES.map((_,i)=>`<option value="${i}" ${i===5?'selected':''}>견본 ${i}</option>`).join('');
 const f=()=>{const mine=$('eN').value==='mine',S=pick().filter(l=>l.length),r=+$('eP').value,fit=$('eF').checked;if(!S.length){$('ev').innerHTML=tx(280,200,'첫 화면에 숫자를 쓰세요',{a:'middle',z:18});$('et').textContent='';$('ed').textContent='';return}
  const P=N.place(S,{size:Math.max(2*r+2,+$('eS').value),dx:+$('eX').value,turn:+$('eT').value,r}),c=N.draw(P,r),q=N.fit(c),x=fit?q.out:N.raw(c),v=N.infer(M,x),ok=!fit||q.side>0,want=mine?null:+$('eN').value;
  $('ev').innerHTML=tx(20,24,'그림판 224×224',{w:700})+`<g transform="translate(20 34)"><rect width="224" height="224" fill="#fff" stroke="${INK}" stroke-width="1.5"/>${strokeSvg(P,2*r+1)}${fit&&q.box?`<rect x="${q.box[0]}" y="${q.box[1]}" width="${q.box[2]}" height="${q.box[3]}" fill="none" stroke="#c8201c" stroke-dasharray="4 4"/>`:''}</g><path d="M256 146h34m-9-7l10 7-10 7" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`+tx(306,24,'신경망에 넣는 28×28',{w:700})+img(306,34,8,x)+bars(20,276,510,86,ok?v.p:Array(10).fill(0),ok?v.best:-1);
  $('et').textContent=!ok?'너무 작아 판정하지 않음':`판정 ${v.best}, 점수 ${score(v.p[v.best])}`+(want!==null?(v.best===want?' (맞음)':` (정답 ${want}, 틀림)`):'');
  const mean=[...x].reduce((a,b)=>a+b,0)/255;$('ed').textContent=ok?`칠해진 칸의 합은 ${mean.toFixed(0)}칸입니다. `+(v.p[v.best]<.8?'장치에서는 점수가 80%보다 낮아 물음표를 표시합니다.':v.best!==want&&want!==null?'점수가 높아도 답이 틀렸습니다. 보류 기준으로도 걸러지지 않는 경우입니다.':'장치에서도 숫자를 표시합니다.'):'긴 변이 40화소보다 짧은 글씨는 장치도 판정하지 않습니다.'};
 slide('eS');slide('eX');slide('eT');slide('eP',v=>2*v+1+'화소');for(const i of['eN','eS','eX','eP','eT','eF'])$(i).addEventListener('input',f);later.push(f);f()}

// ── 시험 자료로 측정한 정확도 ── 그림마다 세로축은 0~100%
{const chart=(rows,label,cap,two,ref,fmt=v=>v)=>{const X0=46,X1=432,Y0=196,Y1=20,xs=rows.map(r=>r[0]),lo=xs[0],hi=xs.at(-1),x=v=>X0+(v-lo)/(hi-lo)*(X1-X0),y=v=>Y0-v/100*(Y0-Y1);let s='';
  for(const v of[0,25,50,75,100])s+=`<path d="M${X0} ${y(v)}H${X1}" stroke="var(--line)"/>`+tx(X0-7,y(v)+5,v+'%',{a:'end',z:13.5});
  for(const v of xs)if(xs.length<9||rows.indexOf(rows.find(r=>r[0]===v))%2===0||v===hi)s+=tx(x(v),Y0+20,fmt(v),{a:'middle',z:13.5});
  s+=`<path d="M${x(ref)} ${Y1}V${Y0}" stroke="var(--blue)" stroke-width="1.5" stroke-dasharray="5 5"/>`;
  if(two)s+=line(rows.map(r=>[x(r[0]),y(r[2])]),'var(--soft)',2.5,'stroke-dasharray="7 6"')+rows.map(r=>`<circle cx="${x(r[0]).toFixed(1)}" cy="${y(r[2]).toFixed(1)}" r="4" fill="var(--soft)"><title>${fmt(r[0])}: ${r[2]}%</title></circle>`).join('');
  s+=line(rows.map(r=>[x(r[0]),y(r[1])]),'var(--red)',3)+rows.map(r=>`<circle cx="${x(r[0]).toFixed(1)}" cy="${y(r[1]).toFixed(1)}" r="5" fill="var(--red)"><title>${fmt(r[0])}: ${r[1]}%</title></circle>`).join('');
  if(two){const a=two.at;s+=tx(x(a[0]),y(a[1]),'맞춤',{z:15,w:700,c:'var(--red)',a:'middle'})+tx(x(a[2]),y(a[3]),'맞추지 않음',{z:15,w:700,c:'var(--soft)',a:'middle'})}
  s+=tx((X0+X1)/2,Y0+42,label,{a:'middle',z:14.5,w:700});return`<figure><svg viewBox="0 0 450 250" role="img" aria-label="${label}에 따른 정확도">${s}</svg><figcaption>${cap}</figcaption></figure>`};
 const at=(k,v)=>D[k].find(r=>r[0]===v);
 $('mini').innerHTML=chart(D.size,'글씨의 긴 변 (화소)',`긴 변 60화소: 맞추면 ${at('size',60)[1]}%, 맞추지 않으면 ${at('size',60)[2]}%`,{at:[80,78,125,44]},150)+chart(D.shift,'옮긴 거리 (화소)',`32화소 이동: 맞추면 ${at('shift',32)[1]}%, 맞추지 않으면 ${at('shift',32)[2]}%`,{at:[25,85,16,50]},0)+chart(D.pen,'선의 굵기 (화소)',`3화소 ${at('pen',3)[1]}%, 17화소 ${at('pen',17)[1]}%, 45화소 ${at('pen',45)[1]}%`,null,17)+chart(D.turn,'시계 방향으로 돌린 각도 (°)',`−30° ${at('turn',-30)[1]}%, 30° ${at('turn',30)[1]}%, 45° ${at('turn',45)[1]}%`,null,0)}

// ── 혼동 행렬 ──
{const C=D.confusion,X=70,Y=52,K=46,H=34;let on=[9,3];const f=()=>{const top=Math.max(...C.flatMap((r,i)=>r.filter((_,j)=>i!==j)));let s=tx(X+K*5,18,'판정',{a:'middle',w:700})+tx(16,Y+H*5,'정답',{a:'middle',w:700,o:`transform="rotate(-90 16 ${Y+H*5})"`});
  for(let i=0;i<10;i++){s+=tx(X+K*(i+.5),Y-10,i,{a:'middle',w:700})+tx(X-16,Y+H*(i+.68),i,{a:'middle',w:700});for(let j=0;j<10;j++){const v=C[i][j],d=i===j,sel=on[0]===i&&on[1]===j;s+=`<g data-c="${i} ${j}" style="cursor:pointer"><rect x="${X+K*j+1}" y="${Y+H*i+1}" width="${K-2}" height="${H-2}" rx="3" fill="${d?'var(--blue)':v?'var(--red)':'var(--line)'}" fill-opacity="${d?.9:v?(.2+.8*v/top).toFixed(2):.35}" ${sel?'stroke="var(--ink)" stroke-width="3"':''}/>${v?tx(X+K*(j+.5),Y+H*(i+.68),v,{a:'middle',z:14.5,w:d||v/top>.45?700:400,c:d||v/top>.45?'var(--bg)':'var(--ink)'}):''}</g>`}}
  $('cv').innerHTML=s;const[i,j]=on,n=C[i].reduce((a,b)=>a+b,0);$('ct').textContent=i===j?`숫자 ${i}의 정확도 ${pct(C[i][i]/n,1)}`:`정답 ${i}, 판정 ${j}: ${C[i][j]}개`;$('cd').textContent=`정답이 ${i}인 글씨 ${n}개 가운데 ${C[i][j]}개입니다. ${i} 전체의 정확도는 ${pct(C[i][i]/n,1)}입니다.`};
 $('cv').addEventListener('click',e=>{const g=e.target.closest('[data-c]');if(g){on=g.dataset.c.split(' ').map(Number);f()}});f()}

// ── 보류 기준 ──
{const R=D.reject,X0=60,X1=540,f=()=>{const k=+$('rC').value,[c,keep,acc]=R[k],w=(X1-X0)/R.length;let s=tx(X0,20,'표시한 숫자의 정확도',{w:700,c:'var(--red)'})+tx(X1,20,'보류한 비율',{w:700,a:'end',c:'var(--blue)'});
  // 위: 정확도 97~100%, 아래: 보류 비율 0~15%
  const y1=v=>130-(v-97)/3*96,y2=v=>262-v/15*96;for(const v of[97,98,99,100])s+=`<path d="M${X0} ${y1(v)}H${X1}" stroke="var(--line)"/>`+tx(X0-6,y1(v)+5,v+'%',{a:'end',z:13.5});for(const v of[0,5,10,15])s+=`<path d="M${X0} ${y2(v)}H${X1}" stroke="var(--line)"/>`+tx(X0-6,y2(v)+5,v+'%',{a:'end',z:13.5});
  s+=`<rect x="${X0+w*k}" y="30" width="${w}" height="232" fill="var(--ink)" opacity=".08"/>`+line(R.map((r,i)=>[X0+w*(i+.5),y1(r[2])]),'var(--red)',3)+R.map((r,i)=>`<circle cx="${X0+w*(i+.5)}" cy="${y1(r[2])}" r="${i===k?7:4.5}" fill="var(--red)"/><rect x="${X0+w*(i+.25)}" y="${y2(100-r[1])}" width="${w/2}" height="${Math.max(1,262-y2(100-r[1]))}" fill="var(--blue)" opacity="${i===k?1:.55}"/>`+tx(X0+w*(i+.5),282,i?pct(r[0]):'없음',{a:'middle',z:14,w:i===k?700:400})).join('');
  $('rv').innerHTML=s;$('rt').textContent=`정확도 ${acc}%, 보류 ${(100-keep).toFixed(1)}%`;const n=D.n[1],shown=Math.round(n*keep/100),wrong=Math.round(shown*(1-acc/100));$('rd').textContent=`시험용 펜 글씨 ${com(n)}개 가운데 ${com(shown)}개에 숫자를 표시했고, 그중 ${wrong}개가 틀렸습니다. 물음표는 ${com(n-shown)}개입니다.`};
 slide('rC',v=>v?pct(R[v][0]):'없음');$('rC').addEventListener('input',f);f()}

// ── 은닉 뉴런 하나의 계산 ──
{const cell=(v,m)=>{const a=Math.min(1,Math.abs(v)/m);return a<.02?null:v>0?`rgba(200,32,28,${a.toFixed(2)})`:`rgba(21,80,168,${a.toFixed(2)})`};
 const f=()=>{const h=+$('wH').value,w=M.w1.subarray(h*784,h*784+784),x=now.out,pr=Array.from(w,(v,i)=>v*x[i]),pos=pr.reduce((a,v)=>a+Math.max(0,v),0),neg=pr.reduce((a,v)=>a+Math.min(0,v),0),mw=Math.max(...w.map(Math.abs)),mp=Math.max(1,...pr.map(Math.abs)),K=6;
  let s=tx(10,20,'입력 x',{w:700})+img(10,30,K,x)+tx(194,20,'가중치 w',{w:700})+img(194,30,K,w,v=>cell(v,mw))+tx(378,20,'곱 w × x',{w:700})+img(378,30,K,pr,v=>cell(v,mp));
  s+=tx(10,236,'은닉층 64개의 값',{w:700});const top=Math.max(1,...now.hid);for(let i=0;i<64;i++)s+=`<rect data-h="${i}" x="${10+i%16*34}" y="${246+(i>>4)*32}" width="31" height="29" rx="3" fill="var(--ink)" fill-opacity="${(.08+.92*now.hid[i]/top).toFixed(2)}" stroke="${i===h?'var(--red)':'var(--line)'}" stroke-width="${i===h?4:1}" style="cursor:pointer"><title>${i}: ${now.hid[i]}</title></rect>`;
  $('wv').innerHTML=s+tx(10,398,'빨강은 값을 키우고 파랑은 줄이는 자리입니다.',{z:14,c:'var(--soft)'});
  const sum=now.sum[h];$('wt').textContent=`합 ${com(sum)} → 출력 ${now.hid[h]}`;$('wd').textContent=`양수인 곱의 합 ${com(pos)}, 음수인 곱의 합 ${com(neg)}, 편향 ${com(M.b1[h])}을 더했습니다. `+(sum<=0?'합이 0 이하이므로 ReLU의 출력은 0입니다.':`여기에 ${com(M.mul)}을 곱하고 2²⁴으로 나눠 0~255의 눈금으로 바꿉니다.`)};
 const u=slide('wH',v=>v+'번');$('wH').addEventListener('input',f);const go=h=>{$('wH').value=h;u();f()};$('wT').onclick=()=>go(now.hid.indexOf(Math.max(...now.hid)));$('wv').addEventListener('click',e=>{const g=e.target.closest('[data-h]');if(g)go(+g.dataset.h)});later.push(f);go(now.hid.indexOf(Math.max(...now.hid)))}

// ── 학습 곡선 ──
{const C=D.curve,X0=58,X1=540,x=v=>X0+Math.log10(v)/Math.log10(C.at(-1)[0])*(X1-X0),y1=v=>140-v/2.5*110,y2=v=>276-v*1.1;$('tS').max=C.length-1;$('tS').value=C.length-1;
 const f=()=>{const k=+$('tS').value,[t,l,a,b]=C[k];let s=tx(X0,18,'손실',{w:700})+tx(X0,160,'검증 자료의 정확도',{w:700});for(const v of[0,1,2])s+=`<path d="M${X0} ${y1(v)}H${X1}" stroke="var(--line)"/>`+tx(X0-6,y1(v)+5,v,{a:'end',z:13.5});for(const v of[0,50,100])s+=`<path d="M${X0} ${y2(v)}H${X1}" stroke="var(--line)"/>`+tx(X0-6,y2(v)+5,v+'%',{a:'end',z:13.5});
  for(const v of[1,10,100,1000,10000])s+=tx(x(v),296,com(v),{a:'middle',z:13.5});s+=tx(X1,314,'고친 횟수 (한 눈금이 10배)',{a:'end',z:13.5,w:700})+`<path d="M${x(t)} 24V276" stroke="var(--ink)" stroke-dasharray="5 5"/>`;
  s+=line(C.map(r=>[x(r[0]),y1(r[1])]),'var(--ink)',3)+line(C.map(r=>[x(r[0]),y2(r[2])]),'var(--blue)',3)+line(C.map(r=>[x(r[0]),y2(r[3])]),'var(--red)',3)+`<circle cx="${x(t)}" cy="${y1(l)}" r="6" fill="var(--ink)"/><circle cx="${x(t)}" cy="${y2(b)}" r="6" fill="var(--red)"/>`+tx(x(300),y2(62),'펜 글씨 (빨강)',{z:14,c:'var(--red)',w:700})+tx(x(300),y2(44),'MNIST (파랑)',{z:14,c:'var(--blue)',w:700});
  $('tv').innerHTML=s;$('tt').textContent=`손실 ${l.toFixed(3)}, 정확도 ${b}%`;$('td').textContent=`${com(t)}번 고친 뒤의 값입니다. 정답에 준 점수의 기하 평균은 e의 −${l.toFixed(3)}제곱인 ${pct(Math.exp(-l))}입니다. 검증 자료의 정확도는 펜 글씨 ${b}%, MNIST ${a}%입니다.`+(t<=1?' 처음의 가중치는 무작위이므로 찍는 것과 비슷합니다.':t<=300?' 처음 300번 동안 가장 빠르게 오릅니다.':k<C.length-1?' 이 뒤로는 천천히 오릅니다.':' 학습을 마친 상태입니다.')};
 slide('tS',v=>com(C[v][0])+'번');$('tS').addEventListener('input',f);f()}

// ── 학습 한 번 ──
{let W=N.real(M),n=0,log='';$('lY').innerHTML=SAMPLES.map((_,i)=>`<option value="${i}">${i}</option>`).join('');$('lY').value=3;
 const X=SAMPLES.map(s=>Array.from(N.fit(N.draw(s)).out,v=>v/255)),x=()=>Array.from(now.out,v=>v/255);let base=N.forward(W,x()).p;
 const f=()=>{const y=+$('lY').value,on=now.side>0,p=N.forward(W,x()).p,good=X.map(q=>{const r=N.forward(W,q).p;return r.indexOf(Math.max(...r))}),ok=good.filter((v,i)=>v===i).length;
  $('lv').innerHTML=tx(20,20,'처음 가중치의 점수',{w:700})+bars(20,30,330,86,on?base:Array(10).fill(0),on?base.indexOf(Math.max(...base)):-1,{hi:'var(--ink)'})+tx(20,170,`${n}번 학습한 뒤의 점수`,{w:700})+bars(20,180,330,86,on?p:Array(10).fill(0),on?p.indexOf(Math.max(...p)):-1)+tx(385,20,'견본 열 개의 판정',{w:700})+good.map((v,i)=>{const X0=385+i%2*84,Y0=34+(i>>1)*52;return`<rect x="${X0}" y="${Y0}" width="76" height="44" rx="5" fill="${v===i?'var(--panel)':'var(--red)'}" stroke="var(--line)"/>`+tx(X0+38,Y0+29,`${i} → ${v}`,{a:'middle',z:17,w:700,c:v===i?'var(--ink)':'var(--bg)'})}).join('');
  $('lt').textContent=on?`정답 ${y}의 점수 ${score(p[y])}, 손실 ${Math.max(0,-Math.log(p[y])).toFixed(3)}`:'첫 화면에 숫자를 쓰세요';$('ld').textContent=log+` 견본 열 개 가운데 ${ok}개를 맞게 판정합니다.`;$('l1').disabled=!on;window.__learn={W,n,p,ok}};
 const zero=()=>{W=N.real(M);n=0;log='학습하지 않은 상태입니다.';base=N.forward(W,x()).p;f()};
 $('l1').onclick=()=>{const y=+$('lY').value,a=N.learn(W,x(),y,10**+$('lR').value),b=N.loss(W,x(),y);n++;log=(b<a-5e-4?'손실이 줄었습니다.':b>a+5e-4?'손실이 늘었습니다. 학습률이 너무 큽니다.':'손실이 거의 그대로입니다. 이미 점수가 높으면 기울기가 작습니다.')+` (${a.toFixed(3)} → ${Math.max(0,b).toFixed(3)})`;f()};$('lZ').onclick=zero;
 slide('lR',v=>(10**v).toPrecision(2));$('lY').addEventListener('input',f);later.push(zero);zero()}

// ── 정수 양자화 ──
{const B=[...D.bits].reverse(),X0=58,X1=540,x=v=>X0+(v-1.6)/6.8*(X1-X0),y=v=>262-v*2.3,top=M.s1*127,big=[M.n,M.h,M.o];
 const f=()=>{const b=+$('qB').value,r=B.find(q=>q[0]===b),q=2**(b-1)-1,s1=top/q,w=num('qW',-2,2),n=N.quant(w,s1,b),c=N.cost(big,b);let s=tx(X0,18,'시험 자료의 정확도',{w:700});for(const v of[0,25,50,75,100])s+=`<path d="M${X0} ${y(v)}H${X1}" stroke="var(--line)"/>`+tx(X0-6,y(v)+5,v+'%',{a:'end',z:13.5});
  for(const[k,m,p]of B)s+=`<rect x="${x(k)-24}" y="${y(p)}" width="22" height="${262-y(p)}" fill="var(--red)" opacity="${k===b?1:.4}"/><rect x="${x(k)+2}" y="${y(m)}" width="22" height="${262-y(m)}" fill="var(--blue)" opacity="${k===b?1:.4}"/>`+tx(x(k),282,k+'비트',{a:'middle',z:14.5,w:k===b?700:400});
  s+=tx(X1,308,'빨강: 펜 글씨, 파랑: MNIST',{a:'end',z:14});$('qv').innerHTML=s;$('qt').textContent=`펜 글씨 ${r[2].toFixed(2)}%, MNIST ${r[1].toFixed(2)}%`;
  $('qd').textContent=`가중치와 편향은 ${(c.bytes/1000).toFixed(1)}KB입니다. 첫 층의 눈금은 가장 큰 가중치 ${top.toFixed(3)}을 ${q}로 나눈 ${s1.toPrecision(3)}입니다. 실수 가중치 ${w}: 정수 ${n.n}, 되돌린 값 ${n.v.toFixed(4)}, 오차 ${Math.abs(w-n.v).toFixed(4)}.`+(Math.abs(w)>top?' 눈금의 범위를 넘어 한계값으로 제한됩니다.':'')};
 slide('qB');for(const i of['qB','qW'])$(i).addEventListener('input',f);f();
 const c8=N.cost(big,8),c32=N.cost(big,32);$('qT').querySelector('tbody').innerHTML=`<tr><td>부동소수점 32비트</td><td>${com(c32.bytes)}바이트</td><td>${D.float[1].toFixed(2)}%</td><td>${D.float[0].toFixed(2)}%</td></tr><tr><td>정수 8비트 (장치의 C 코드)</td><td>${com(c8.bytes)}바이트</td><td>${D.int8[1].toFixed(2)}%</td><td>${D.int8[0].toFixed(2)}%</td></tr>`;
 $('qr').textContent=(M.s1/255/M.sh).toFixed(6);$('qm').textContent=com(M.mul)}

// ── 층의 크기에서 구하는 메모리와 시간 ──
{const f=()=>{const a=num('mA',1,1e5),h=Math.round(num('mB',0,1e4)),o=num('mC',1,1e3),b=+$('mQ').value,L=h?[a,h,o]:[a,o],c=N.cost(L,b,{mhz:num('mF',1,1000),cycles:num('mY',1,200)}),flash=4*1024*1024;
  $('mt').textContent=`${c.bytes<1e6?(c.bytes/1000).toFixed(1)+'KB':(c.bytes/1e6).toFixed(2)+'MB'}, ${c.ms<1000?c.ms.toFixed(c.ms<10?2:0)+'ms':(c.ms/1000).toFixed(1)+'초'}`;
  $('md').textContent=`가중치 ${L.slice(1).map((n,i)=>`${com(L[i])} × ${com(n)}`).join(' + ')} = ${com(c.w)}개, 편향 ${com(c.b)}개입니다. 판정 한 번에 곱셈과 덧셈을 ${com(c.mac)}번 합니다. ESP32 모듈의 플래시 4MB의 ${(c.bytes/flash*100).toFixed(2)}%입니다.`+(c.bytes>1310720*.7?' 프로그램 영역 1.3MB에 넣기 어려우므로 파티션을 바꾸거나 층을 줄여야 합니다.':'')};
 for(const i of['mA','mB','mC','mQ','mF','mY'])$(i).addEventListener('input',f);f();
 const T=SWEEP;$('sT').querySelector('tbody').innerHTML=T.filter(r=>r[1]===50).map(r=>`<tr><td>${r[0]||'없음'}${r[0]===M.h?' (사용)':''}</td><td>${com(r[2])}개</td><td>${(N.cost(r[0]?[784,r[0],10]:[784,10],8).bytes/1000).toFixed(1)}KB</td><td>${r[3].toFixed(1)}%, ${r[4].toFixed(1)}%</td><td>${r[5].toFixed(1)}%, ${r[6].toFixed(1)}%</td></tr>`).join('');
 const only=T.find(r=>r[1]===0);$('mOnly').textContent=only[5].toFixed(1)+'%';$('mPen').textContent=only[6].toFixed(1)+'%';$('lin').textContent=T.find(r=>r[0]===0)[6].toFixed(1)+'%'}
}
