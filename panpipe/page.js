// 팬파이프 페이지의 도면, 조립도, 첫 화면 시뮬레이션, 조율과 길이 계산기. 치수는 data.js의 D, 음향 계산은 SND를 쓴다
{
drawParts(PARTS,'panpipe-parts','양초, 사포 400번과 1000번, 중성 세제');
const n1=(v,k=1)=>v.toFixed(k).replace('-','−'),sg=(v,k=0)=>{const q=Math.abs(v).toFixed(k);return(+q?v>0?'+':'−':'')+q},b=D.bar,r=D.od/2,a=D.a,st=D.stop,tp=D.tape;
// ── 길이 표 ──
$('lens').innerHTML=D.N.map((o,i)=>`<tr><td>P${i+1}</td><td>${o.n}</td><td>${n1(o.f)}Hz</td><td>${n1(o.L)}mm</td><td><b>${o.cut}mm</b></td><td>${n1(SND.cents(o.L+SND.END*a,o.L+SND.END*a-1))}센트</td><td>${n1(o.hz)}Hz</td><td>${sg(SND.cents(o.hz,o.f),1)}센트</td></tr>`).join('');

// ── 부품 도면 ──
const CUT='light-dark(#b9d3e4,#34566b)',WOOD='light-dark(#e5c88f,#6d5730)',TEF='light-dark(#fff,#c9c5b4)';
const pp=sheet({w:274,h:220,x:-22,y:-20,k:3.1});
D.N.forEach((o,i)=>{const x=i*31;pp.rect(x-r,0,D.od,o.cut).hidden(x-a,0,x-a,o.cut).hidden(x+a,0,x+a,o.cut).center(x,-5,x,o.cut+5).dimV(0,o.cut,x+16,x+r).text(x,-9,`P${i+1} ${o.k}`,{w:700})});
pp.dimH(-r,r,193,185,'Ø18').text(150,186,'위쪽이 입구입니다. 여덟 개의 단면은 모두 같습니다.',{z:15});
// 입구 단면
const X=(x0,x1)=>[[x0,0],[x1,0]];
const lip=sheet({w:58,h:46,x:-22,y:-13,k:9});
for(const s of[-1,1])lip.poly([[s*a,D.lipIn],[s*(a+D.lipIn),0],[s*(r-D.lipOut),0],[s*r,D.lipOut],[s*r,22],[s*a,22]],true,CUT);
lip.center(0,-3,0,25).dimH(-r,r,-6,0,'Ø18').dimH(-a,a,28,22,'Ø13').leader(r-.4,.4,14,-4,'바깥쪽 C1').leader(a+.2,.3,1.5,9,'안쪽 C0.5').dimH(a,r,16,16,'2.5');
// 마개
const sp=sheet({w:104,h:46,x:-22,y:-20,k:6});sp.rect(0,-6,st.len,12,0,WOOD).rect(tp.from,-a,tp.w,D.id,0,TEF).center(-5,0,51,0).line(tp.from,-6,tp.from,6).line(tp.from+tp.w,-6,tp.from+tp.w,6).dimH(0,st.len,18,6).dimH(tp.from,tp.from+tp.w,12,6.5).dimH(0,tp.from,-13,-6).dimV(-6,6,53,45,'Ø12').leader(10,-6.5,16,-13,'PTFE 테이프, Ø13까지 6~8바퀴').leader(0,2,-6,10,'양초');
// 고정대
const bd=sheet({w:190,h:52,x:-95,y:-18,k:4.6});bd.cut('BP, BA',4,c=>{c.rect(-b.w/2,-b.h/2,b.w,b.h,0,WOOD);b.x.forEach(x=>c.circle(x,0,b.hole/2,'var(--board)'))});b.x.forEach(x=>bd.cross(x,0,6));bd.rect(-b.w/2,20,b.w,b.t,0,WOOD);b.x.forEach(x=>bd.hidden(x-b.hole/2,20,x-b.hole/2,25).hidden(x+b.hole/2,20,x+b.hole/2,25));
bd.dimH(-78,0,-12,-6).dimH(0,78,-12,-6).dimH(78,86,-12,-6).dimV(-7.5,7.5,92,86).dimV(20,25,92,86).dimH(-86,86,32,25).dia(0,0,2.25,12,13,'3-Ø4.5');
const fm=sheet({w:100,h:40,x:-14,y:-13,k:6});fm.rect(0,-7.5,71,15,0,'var(--soft)').rect(76,-7.5,2,15,0,'var(--soft)').dimH(0,71,14,7.5).dimV(-7.5,7.5,-6,0).dimH(76,78,14,7.5);
drawSheets($('sheets'),[{ref:'P1',name:'관 여덟 개',mat:'수도용 PVC관 호칭 13',s:pp,wide:1,note:'길이의 허용 오차는 ±1mm입니다. 마개로 조절할 수 있으므로 길이보다 끝면의 직각과 다듬질이 중요합니다.'},{ref:'P1',name:'입구의 단면',mat:'PVC',s:lip,note:'C1은 모서리를 45°로 1mm 깎는다는 뜻입니다. 연주자 쪽은 사포로 더 둥글게 다듬습니다. 아래쪽 끝은 거스러미만 없앱니다.'},{ref:'ST',name:'마개',mat:'목봉 지름 12mm',q:8,s:sp},{ref:'BP',name:'고정대',mat:'나무 졸대 5×15mm',q:4,s:bd,print:1,wide:1,note:'네 장을 겹쳐 한 번에 뚫습니다. 연주자 쪽과 바깥쪽에 두 장씩 씁니다.'},{ref:'E1',name:'스펀지 띠',mat:'접착식 EVA 2mm',q:8,s:fm}]);

// ── 조립도 ── 도면은 y가 아래로 늘어나므로 부호를 바꾼다
const A=sheet({w:334,h:272,x:-122,y:-24,k:3}),PF='light-dark(#b9d3e4c8,#34566bc8)',FO='light-dark(#77756a,#8b897c)',ME='light-dark(#c3c6c8,#75797c)';
D.N.forEach((o,i)=>{A.part('ST',s=>s.rect(o.x-6,o.L,12,st.len,0,WOOD)).part('TP',s=>s.rect(o.x-a,o.L+tp.from,D.id,tp.w,0,TEF)).part('P'+(i+1),s=>s.rect(o.x-r,0,D.od,o.cut,0,PF).hidden(o.x-a,0,o.x-a,o.cut).hidden(o.x+a,0,o.x+a,o.cut))});
A.part('BP',s=>b.y.forEach(y=>s.rect(-b.w/2,-y-b.h/2,b.w,b.h,0,WOOD))).part('BT',s=>b.y.forEach(y=>b.x.forEach(x=>s.circle(x,-y,D.washer.r,ME).circle(x,-y,4,ME).line(x-2,-y,x+2,-y).line(x,-y-2,x,-y+2))));
A.center(0,-8,0,130).dimV(0,45,-98,-86).dimV(45,80,-98,-86).dimH(-65.5,-47.5,-6,0).dimH(-11.5,11.5,-6,0).dimH(47.5,65.5,-6,0).dimH(-78,78,226,87.5).dimH(-74.5,74.5,214,103);
D.N.forEach((o,i)=>A.text(o.x,9,o.k,{w:700}));
A.balloon(-65.5,120,-104,120,'P1').balloon(65.5,97,96,112,'P8').balloon(-65.5,198,-104,186,'ST').balloon(47.5,93,56,150,'TP').balloon(60,45,100,28,'BP').balloon(78,80,104,80,'BT').text(0,240,'연주자가 보는 정면',{w:700});
// 오른쪽: 낮은 도 관의 가운데를 자른 단면. 가로는 z(왼쪽이 연주자), 세로는 y
const ox=172,o1=D.N[0],Z=z=>ox-z,zf=r+D.foam.tc,zb=zf+b.t,wt=D.washer.t,rc=(ref,z0,z1,y0,y1,f)=>A.part(ref,s=>s.rect(Z(z1),y0,z1-z0,y1-y0,0,f));
rc('ST',-6,6,o1.L,o1.L+st.len,WOOD);for(const s of[-1,1])rc('TP',Math.min(s*6,s*a),Math.max(s*6,s*a),o1.L+tp.from,o1.L+tp.from+tp.w,TEF);
for(const s of[-1,1])A.part('P1',q=>q.poly([[ox+s*a,D.lipIn],[ox+s*(a+D.lipIn),0],[ox+s*(r-D.lipOut),0],[ox+s*r,D.lipOut],[ox+s*r,o1.cut],[ox+s*a,o1.cut]],true,CUT));
b.y.forEach(y=>{const u=-y-b.h/2,v=-y+b.h/2;rc('E1',r,zf,u,v,FO);rc('BP',zf,zb,u,v,WOOD);rc('E2',-zf,-r,u,v,FO);rc('BA',-zb,-zf,u,v,WOOD);
  // 볼트는 이 단면보다 바깥쪽에 있으므로 관을 지나는 부분을 숨은선으로 그린다
  rc('BT',zb,zb+wt,-y-4.5,-y+4.5,ME);rc('BT',zb+wt,zb+wt+2.8,-y-4,-y+4,ME);rc('BT',-zb-wt-7.7+.4,-zb-wt,-y-2,-y+2,ME);rc('WN',-zb-wt,-zb,-y-4.5,-y+4.5,ME);rc('WN',-zb-wt-4.4,-zb-wt,-y-3.8,-y+3.8,'light-dark(#d9b64a,#8a7126)');A.hidden(Z(-zb),-y-2,Z(zb),-y-2).hidden(Z(-zb),-y+2,Z(zb),-y+2)});
A.center(ox,-8,ox,212).dimV(0,o1.L,ox-34,ox-9,'공기 기둥 160').dimV(0,o1.cut,ox+38,ox+9).dimV(o1.L,o1.cut,ox-24,ox-9,'25').dimV(o1.cut,o1.L+st.len,ox-24,ox-6,'20').dimH(ox-zb,ox+zb,-14,37);
A.balloon(Z(-12),84,ox+25,120,'BA').balloon(Z(-9.8),40,ox+26,22,'E2').balloon(Z(9.8),78,ox-18,112,'E1').balloon(Z(-19),45,ox+29,58,'WN').text(ox,240,'옆면 단면 (왼쪽이 연주자)',{w:700});
$('asm').innerHTML=A.svg('팬파이프 조립도');
const pick=mechPick(PARTS,'P1');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:panBuild,pick,rate:1,dir:[-.4,.18,1]});mechFigures('panpipe',PARTS,STEPS,panBuild,[-.4,.18,1]);

// ── 첫 화면 시뮬레이션 ──
let mode=1,phase=.25,seen=true,tick=0;const INK='#17160f',X0=96,K=2.5,PY=92,PH=39,GY=246,GA=44,still=calm3();
const T=(x,y,s,an='middle',z=17,c=INK,w=700)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${an}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
$('kb').innerHTML=D.N.map((o,i)=>`<button data-n="${i}" aria-label="${o.n}, ${n1(o.L)}mm">${o.k}</button>`).join('');
const state=()=>{const L=+$('hL').value,t=+$('hT').value;return{L,t,Le:L+SND.END*a,f:SND.stopped(L,a,t,mode)}};
const FS=f=>62+Math.log2(f/420)/Math.log2(1420/420)*576;
// 바뀌지 않는 부분과 움직이는 부분을 나눠 그린다
const hero=()=>{const{L,t,Le,f}=state(),xe=X0+L*K,q=SND.near(f),k=mode*Math.PI/2/Le,env=(fn,s)=>Array.from({length:61},(_,i)=>{const d=-SND.END*a+(Le)*i/60;return`${(X0+d*K).toFixed(1)} ${(GY-s*GA*fn(d)).toFixed(1)}`}).join('L');
  const sd=d=>Math.sin(k*(L-d)),pr=d=>Math.cos(k*(L-d)),f0=SND.stopped(L,a,t);
  $('hs').innerHTML=`<rect x="4" y="4" width="692" height="338" rx="12" fill="#fffdf4" stroke="${INK}" stroke-width="3"/>`
   +`<rect x="${X0}" y="${PY-PH}" width="${(L*K).toFixed(1)}" height="${PH*2}" fill="#dcecf5"/><g id="hd"></g><path d="M${X0} ${PY-PH-12}H${xe+25*K}V${PY-PH}H${X0+3}L${X0} ${PY-PH-4}zM${X0} ${PY+PH+12}H${xe+25*K}V${PY+PH}H${X0+3}L${X0} ${PY+PH+4}z" fill="#5f9fc4" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`
   +`<rect x="${xe}" y="${PY-PH+3}" width="${45*K}" height="${PH*2-6}" fill="#c98a2d" stroke="${INK}" stroke-width="2.5"/><rect x="${xe+5}" y="${PY-PH}" width="${12.7*K}" height="${PH*2}" fill="#fff" stroke="${INK}" stroke-width="2"/>`
   +`<path d="M${X0-14} ${PY-PH-30}V${PY+PH+2}" stroke="#1550a8" stroke-width="7"/><path d="M${X0-14} ${PY+PH+16}l-11-18h22z" fill="#1550a8"/>`+T(X0-26,PY-4,'입김','end',17,'#1550a8')+T(xe+30*K,PY+6,'마개','middle',17,'#fff')
   +`<path d="M${X0} ${PY+PH+20}v18M${xe} ${PY+PH+20}v18M${X0} ${PY+PH+30}H${xe}" stroke="${INK}" stroke-width="1.8"/>`+T((X0+xe)/2,PY+PH+49,`공기 기둥 ${L.toFixed(1)}mm + 개구단 보정 ${n1(SND.END*a)}mm`,'middle',17)
   +`<path d="M${X0-SND.END*a*K} ${GY-GA-8}V${GY+GA+8}M${xe} ${GY-GA-8}V${GY+GA+8}" stroke="${INK}" stroke-width="1.4" stroke-dasharray="5 4"/><path d="M${X0-20} ${GY}H${xe+14}" stroke="#8b8778" stroke-width="1.4"/>`
   +`<path d="M${env(sd,1)}L${env(sd,-1).split('L').reverse().join('L')}z" fill="#c8201c" fill-opacity=".13"/><path d="M${env(pr,1)}M${env(pr,-1)}" fill="none" stroke="#1550a8" stroke-width="2.2" stroke-dasharray="8 5"/><g id="hw"></g>`
   +T(Math.min(xe+20,540),GY-10,'변위','start',17,'#c8201c')+T(Math.min(xe+20,540),GY+18,'압력의 진폭','start',17,'#1550a8')
   +T(18,328,'빨간 선: 공기의 변위, 파란 파선: 압력이 변하는 크기','start',15,'#5b584a',400)
   // 음높이 눈금
   +`<path d="M62 386H638" stroke="var(--onsign)" stroke-width="3"/>`+D.N.map((o,i)=>`<path d="M${FS(o.f).toFixed(1)} 377v18" stroke="var(--onsign)" stroke-width="3"/>`+T(FS(o.f),416,o.k,'middle',18,'var(--onsign)')).join('')
   +(f0>=420&&f0<=1420?`<path d="M${FS(f0).toFixed(1)} 384l-10-20h20z" fill="#c8201c" stroke="${INK}" stroke-width="2"/>`:'')
   +T(62,460,`${n1(f)}Hz`,'start',34,'var(--onsign)')+T(638,460,`${q.name} ${sg(q.cents)}센트`,'end',30,'var(--onsign)');
  $('hLo').textContent=L.toFixed(1)+'mm';$('hTo').textContent=t+'°C';
  const near=D.N.map((o,i)=>[Math.abs(o.L-L),i]).sort((x,y)=>x[0]-y[0])[0];$('kb').querySelectorAll('button').forEach((e,i)=>e.setAttribute('aria-pressed',near[0]<.26&&i===near[1]));
  $('say').textContent=`음속은 ${n1(SND.c(t))}m/s이고 주파수는 ${mode>1?mode+' × ':''}${n1(SND.c(t))} ÷ (4 × ${(Le/1000).toFixed(4)}m) = ${n1(f)}Hz입니다. `+(mode===1?'파장의 4분의 1이 관에 들어갑니다. ':`세게 불면 기본 진동의 ${mode}배인 이 진동이 생깁니다. `)+(f>SND.FMAX?'4,000Hz를 넘는 소리는 재생하지 않습니다.':'눈금의 음은 전자 오르간의 음과 같습니다.');
  $('hS').disabled=f>SND.FMAX;move();SND.sync()};
const move=()=>{const{L,Le}=state(),k=mode*Math.PI/2/Le,s=Math.sin(phase*2*Math.PI),disp=d=>Math.sin(k*(L-d))*s;let g='';
  const n=Math.round(L/4.2);for(let i=-1;i<n;i++){const d=(i+.5)/n*L,x=X0+Math.min(L-1.4,d+disp(d)*5.5/Math.sqrt(mode))*K;g+=[0,1,2,3,4].map(j=>`<circle cx="${(x).toFixed(1)}" cy="${PY-28+j*14}" r="3.2"/>`).join('')}
  if($('hd'))$('hd').innerHTML=`<g fill="#17160f" fill-opacity=".72">${g}</g>`;
  if($('hw'))$('hw').innerHTML=`<path d="M${Array.from({length:61},(_,i)=>{const d=-SND.END*a+Le*i/60;return`${(X0+d*K).toFixed(1)} ${(GY-GA*disp(d)).toFixed(1)}`}).join('L')}" fill="none" stroke="#c8201c" stroke-width="4"/>`};
const loop=n=>{tick=0;if(!seen||still)return;phase=n/1600%1;move();tick=requestAnimationFrame(loop)};
new IntersectionObserver(l=>{seen=l[0].isIntersecting;if(seen&&!tick&&!still)tick=requestAnimationFrame(loop)}).observe($('hs'));
$('hL').oninput=$('hT').oninput=hero;$('kb').onclick=e=>{const i=e.target.dataset.n;if(i===undefined)return;const o=D.N[i];$('hL').value=Math.round(o.L*2)/2;$('hT').value=D.T;hero()};
$('hM').onclick=e=>{const x=e.target.closest('button');if(!x)return;mode=+x.dataset.v;$('hM').querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',y===x));hero()};
SND.toggle($('hS'),()=>[{f:state().f,w:mode===1?'pipe':'sine'}]);SND.volume($('hV'),$('hVo'));hero();

// ── 조율 계산기 ── 필요한 이동량 = 음속/4 × (1/측정 − 1/목표). 개구단 보정과 관계없이 성립한다
$('tN').innerHTML=D.N.map((o,i)=>`<option value="${i}">${o.n} (${n1(o.f)}Hz)</option>`).join('');
const tx=(x,y,s,an='middle',z=16,c='--ink',w=400)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${an}" font-size="${z}" font-weight="${w}" fill="var(${c})" style="paint-order:stroke" stroke="var(--board)" stroke-width="4">${s}</text>`;
const tune=()=>{const o=D.N[+$('tN').value],f=+$('tF').value||0,t=Math.max(-20,Math.min(50,+$('tT').value||0));if(f<100||f>5000){$('tR').textContent='주파수를 확인하세요';$('tD').textContent='';return}
  const c=SND.c(t)*1000,d=c/4*(1/f-1/o.f),ce=SND.cents(f,o.f),[lo,hi]=[D.travel[0],D.travel[1]],ok=d>=lo&&d<=hi,third=Math.abs(SND.cents(f,3*o.f))<150;
  const k=5,yb=126,xm=300,m=Math.max(-14,Math.min(19,d)),xf=xm-D.ins*k-m*k; // xm은 관의 아래쪽 끝, 관 안은 왼쪽
  const same=Math.abs(d)<.05,A0=(x0,x1,y)=>Math.abs(x1-x0)<4?'':`<path d="M${x0} ${y}H${x1+(x1>x0?-10:10)}" stroke="var(--red)" stroke-width="5"/><path d="M${x1} ${y}l${x1>x0?-15:15} -9v18z" fill="var(--red)"/>`;
  $('tv').innerHTML=`<rect x="0" y="${yb-a*k-12}" width="${xm}" height="12" fill="light-dark(#5f9fc4,#3f7597)" stroke="var(--ink)" stroke-width="2"/><rect x="0" y="${yb+a*k}" width="${xm}" height="12" fill="light-dark(#5f9fc4,#3f7597)" stroke="var(--ink)" stroke-width="2"/>`
   +`<rect x="${xm-D.ins*k}" y="${yb-30}" width="${st.len*k}" height="60" fill="none" stroke="var(--soft)" stroke-width="2" stroke-dasharray="7 5"/><rect x="${xf.toFixed(1)}" y="${yb-30}" width="${st.len*k}" height="60" fill="light-dark(#d9a75a,#8a641c)" fill-opacity=".85" stroke="var(--ink)" stroke-width="2"/><rect x="${(xf+tp.from*k).toFixed(1)}" y="${yb-a*k}" width="${tp.w*k}" height="${D.id*k}" fill="light-dark(#fff,#c9c5b4)" stroke="var(--ink)" stroke-width="2"/>`
   +A0(xm-D.ins*k,xf,yb-58)+tx(8,yb-60,'← 입구 쪽','start',16)+tx(xm+st.len*k-D.ins*k+20,yb-60,'손잡이 쪽 →','middle',16)
   +`<path d="M${xm-hi*k} 232H${xm-lo*k}" stroke="var(--blue)" stroke-width="8"/>`+[[hi,`밀기 ${hi}mm`],[0,'시작 위치'],[lo,`당기기 ${-lo}mm`]].map(([v,s],i)=>`<path d="M${xm-v*k} 222v20" stroke="var(--ink)" stroke-width="2.5"/>`+tx(xm-v*k,262,s,i===0?'end':i===2?'start':'middle',15)).join('')
   +`<path d="M${(xm-m*k).toFixed(1)} 226l-9-17h18z" fill="${ok?'var(--red)':'var(--ink)'}"/>`+tx(280,290,'파선은 25mm 끼운 시작 위치입니다','middle',14,'--soft');
  $('tR').textContent=third?'3배 진동입니다. 더 약하게 불어 보세요':same?'목표와 일치합니다':`마개를 ${Math.abs(d).toFixed(1)}mm ${d>0?'밀어 넣으세요':'당기세요'}`;
  $('tD').textContent=third?'목표 주파수의 약 3배입니다. 세게 불면 기본 진동 대신 3배 진동이 생깁니다.':`목표 ${n1(o.f)}Hz보다 ${Math.abs(ce).toFixed(0)}센트 ${ce<0?'낮습니다':'높습니다'}. ${n1(c/1000)}m/s ÷ 4 × (1/${f} − 1/${o.f.toFixed(1)})로 계산했습니다. `+(ok?`밖으로 나온 손잡이의 길이는 시작 위치에서 조절했다면 ${(st.len-D.ins-d).toFixed(1)}mm가 됩니다.`:d>0?'조율 범위를 넘습니다. 마개가 새는지, 다른 관을 고르지 않았는지 확인하세요.':'조율 범위를 넘습니다. 관을 고른 것이 맞는지 확인하고, 맞으면 관을 새로 자릅니다.')};
['tN','tF','tT'].forEach(i=>$(i).oninput=tune);tune();
// 조율 범위의 근거
{const e=[D.N[0],D.N[7]],Le=o=>o.L+SND.END*a,loss=o=>1.65e-3/(a/1000*Math.sqrt(o.f)),rows=[['입술이 입구의 일부를 가림',o=>(1.64-SND.END)*a,'보정이 0.61 × 반지름에서 1.64 × 반지름(경험식)으로 커짐'],['벽면의 점성과 열 손실',o=>Le(o)*loss(o),'음속이 1.1%와 0.8% 줄어듦'],['기온 10°C',o=>Le(o)-Le(o)*SND.c(10)/SND.c(20),'음속 337.3m/s'],['기온 30°C',o=>Le(o)-Le(o)*SND.c(30)/SND.c(20),'음속 349.0m/s'],['안지름 ±0.6mm',o=>-SND.END*.3,'개구단 보정이 ±0.2mm 변함',1]],F=(v,pm)=>pm?`±${Math.abs(v).toFixed(1)}mm`:sg(v,1)+'mm';
  const max=e.map(o=>rows[0][1](o)+rows[1][1](o)+rows[2][1](o)+SND.END*.3);
  $('bud').innerHTML=rows.map(([n,f,w,pm])=>`<tr><td>${n}</td><td>${F(f(e[0]),pm)}</td><td>${F(f(e[1]),pm)}</td><td>${w}</td></tr>`).join('')+`<tr><td><b>가장 낮은 조건의 합 (10°C)</b></td><td><b>${sg(max[0],1)}mm</b></td><td><b>${sg(max[1],1)}mm</b></td><td>허용 범위 +15mm</td></tr>`}

// ── 전자 오르간과 비교 ──
let cn=5;$('cK').innerHTML=D.N.map((o,i)=>`<button data-n="${i}" aria-label="${o.n}">${o.k}</button>`).join('');
const pan=()=>D.N[cn].f*SND.c(+$('cT').value)/SND.c(D.T);
const comp=()=>{const o=D.N[cn],t=+$('cT').value,p=pan(),bt=Math.abs(p-o.hz),x0=46,w=490,S=v=>x0+(v+50)/100*w,cp=SND.cents(p,o.f),co=SND.cents(o.hz,o.f);
  $('cT').parentNode.querySelector('b').textContent=t+'°C';$('cK').querySelectorAll('button').forEach((e,i)=>e.setAttribute('aria-pressed',i===cn));
  // 0.5초 동안의 합. 포락선은 실제 맥놀이이고, 안쪽 선은 알아보기 쉽게 낮은 주파수로 그린다
  const N=490,env=i=>Math.abs(Math.cos(Math.PI*bt*i/N*.5)),wave=Array.from({length:N+1},(_,i)=>`${x0+i} ${(238-44*env(i)*Math.sin(i/N*2*Math.PI*60)).toFixed(1)}`).join('L'),e2=s=>Array.from({length:246},(_,i)=>`${x0+i*2} ${(238-s*44*env(i*2)).toFixed(1)}`).join('L');
  $('cv').innerHTML=tx(16,24,'목표 음과의 차이 (센트)','start',16,'--ink',700)+`<path d="M${x0} 84H${x0+w}" stroke="var(--ink)" stroke-width="2"/>`+[-50,-25,0,25,50].map(v=>`<path d="M${S(v)} 78v12" stroke="var(--ink)" stroke-width="2"/>`+tx(S(v),108,sg(v)||'0','middle',14)).join('')
   +`<path d="M${S(cp).toFixed(1)} 82l-9-17h18z" fill="var(--red)"/>`+tx(S(cp),58,'팬파이프','middle',15,'--red',700)+`<path d="M${S(co).toFixed(1)} 88l-9 17h18z" fill="var(--blue)" stroke="var(--board)" stroke-width="2"/>`+tx(S(co),124+4,'전자 오르간','middle',15,'--blue',700)
   +tx(16,172,'함께 낸 소리의 파형 (0.5초)','start',16,'--ink',700)+`<path d="M${wave}" fill="none" stroke="var(--soft)" stroke-width="1.2"/><path d="M${e2(1)}M${e2(-1)}" fill="none" stroke="var(--red)" stroke-width="3"/>`+tx(16,308,'빨간 선이 소리의 크기입니다. 안쪽 파형의 주파수는 낮춰 그렸습니다.','start',14,'--soft');
  $('cR').textContent=bt<.05?'맥놀이가 없습니다':`1초에 ${bt.toFixed(1)}번 커졌다 작아집니다`;
  $('cD').textContent=`${o.n}: 팬파이프 ${n1(p)}Hz(${sg(cp)}센트), 전자 오르간 ${n1(o.hz)}Hz(${sg(co)}센트)입니다. 1°C에 약 3센트씩 변합니다. 오르간의 값은 RV1 4.2kΩ, C1 47nF일 때의 계산값이며, C1의 오차에 따라 전체 음이 함께 달라집니다.`;SND.sync()};
$('cK').onclick=e=>{const i=e.target.dataset.n;if(i!==undefined){cn=+i;comp()}};$('cT').oninput=comp;
SND.toggle($('cP'),()=>[{f:pan(),w:'pipe'}]);SND.toggle($('cO'),()=>[{f:D.N[cn].hz,w:'square'}]);SND.toggle($('cB'),()=>[{f:pan(),w:'pipe'},{f:D.N[cn].hz,w:'pipe'}]);SND.volume($('cV'),$('cVo'));comp();

// ── 길이 계산기 ──
$('kN').innerHTML=D.N.map((o,i)=>`<option value="${o.f.toFixed(2)}">${o.n} (${SND.near(o.f).name})</option>`).join('')+'<option value="">직접 입력</option>';$('kF').value=D.N[0].f.toFixed(2);
const calc=()=>{const f=+$('kF').value||0,d=+$('kD').value||0,t=Math.max(-30,Math.min(60,+$('kT').value||0)),k=+$('kE').value,L=SND.airLen(f,d/2,t,k);
  if(f<=0||d<=0||L<d/2){$('kR').textContent='이 조건으로는 만들 수 없습니다';$('kS').textContent='공기 기둥이 안지름의 절반보다 짧아집니다. 주파수나 안지름을 줄이세요.';return}
  const Le=L+k*d/2;$('kR').textContent=`공기 기둥 ${L.toFixed(1)}mm, 자르는 길이 ${Math.round(L+D.ins)}mm`;
  $('kS').textContent=`음속 ${n1(SND.c(t))}m/s ÷ (4 × ${f}Hz) = 유효 길이 ${Le.toFixed(1)}mm이고, 개구단 보정 ${(k*d/2).toFixed(1)}mm를 뺐습니다. 길이가 1mm 짧아지면 ${SND.cents(Le,Le-1).toFixed(1)}센트 높아집니다. 공기 기둥은 안지름의 ${(L/d).toFixed(1)}배입니다.`};
$('kN').onchange=()=>{if($('kN').value)$('kF').value=$('kN').value;calc()};$('kF').oninput=()=>{const v=(+$('kF').value).toFixed(2);$('kN').value=[...$('kN').options].some(x=>x.value===v)?v:'';calc()};
$('kM').onchange=()=>{if($('kM').value)$('kD').value=$('kM').value;calc()};$('kD').oninput=()=>{$('kM').value=[...$('kM').options].some(x=>x.value===$('kD').value)?$('kD').value:'';calc()};['kT','kE'].forEach(i=>$(i).oninput=calc);calc();
}
