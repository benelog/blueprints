// 밸런싱 로봇 페이지: 첫 화면의 시뮬레이션, 도면, 조립도, 원리 절의 실험과 계산기
{
const SCREWS=[['접시머리 M3×10',8,'모터 고정대'],['접시머리 M3×8',4,'모터'],['M3×8',4,'아래쪽 지지봉'],['M3×16',7,'구동 기판과 Uno'],['M2.5×16',4,'관성 측정 장치'],['M3 너트',19,''],['M2.5 너트',4,''],['M3용 6mm 스페이서',7,''],['M2.5용 6mm 스페이서',4,'']];
const F='var(--panel)',num=(i,lo,hi)=>{const v=parseFloat($(i).value);return Math.max(lo,Math.min(hi,Number.isFinite(v)?v:lo))},mi=(v,n=0)=>(v<0&&+v.toFixed(n)!==0?'−':'')+Math.abs(v).toFixed(n),lab=(i,s)=>$(i).parentNode.querySelector('b').textContent=s;
$('screws').textContent=SCREWS.map(([n,q,u])=>`${n} ${q}개${u?` (${u})`:''}`).join(', ')+'. 지지봉 위쪽의 너트 네 개를 포함한 수량입니다.';
drawParts(PARTS,'balancing-robot-parts',SCREWS.map(([n,q])=>`${n} ${q}개`).join(', ')+'\n벨크로 테이프, 폭 20mm 벨크로 끈, 점퍼선, 22AWG 전선, 주석도금선, NiMH 전용 충전기');
$('sch').innerHTML=circuitArt.sch();$('wd').innerHTML=circuitArt.wir();$('sm').innerHTML=circuitArt.map();
$('cc').onclick=async()=>{const s=$('src').textContent;try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}$('cc').textContent='복사했습니다';setTimeout(()=>$('cc').textContent='프로그램 복사',1600)};
const deg=(v,n=0)=>(v/DEG).toFixed(n),mass=BODY.m+2*D.mw,L0=BODY.l*1000;
$('fm').textContent=`약 ${Math.round(mass*100)*10}g`;$('cgT').textContent=L0.toFixed(0);$('cgS').textContent=(Math.atan(MASS[MASS.length-1][1]/1000*5/BODY.m/L0)/DEG).toFixed(1);

// ── 첫 화면 ──
const ink='#17160f',TM=6,PUSH=1,PX=56,PW=620;let z=null,at=0,on=false,raf=0,lastT=0,seen=true,Bd=BODY;
const tx=(x,y,s,a='start',z=14,c=ink,w=400)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
// 옆에서 본 로봇. 원점은 구동축, 위가 −y, 앞이 +x. 단위 mm
const robot=(q,B)=>{const R=(x,y,w,h,c,r=1)=>`<rect x="${x}" y="${-y-h}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`,ax=D.ax,t=D.plate.t,y0=D.plate.y[0]-ax,y2=B.batY-D.bat.h/2-D.bat.pad-t-ax,y1=(y0+y2)/2,post=(a,b)=>[-1,1].map(s=>R(s*D.post.f-2.5,a,5,b-a,'#d9b64a',0)).join('');
  const th=q.th/DEG,wheel=`<g transform="rotate(${th.toFixed(1)})"><circle r="${D.wheel.r}" fill="${ink}"/><circle r="${D.wheel.r-6}" fill="#e8e4d4"/>${[0,1,2,3,4,5].map(i=>`<path d="M0 0L${(33*Math.cos(i*TAU/6)).toFixed(1)} ${(33*Math.sin(i*TAU/6)).toFixed(1)}" stroke="${i?ink:'#e0241c'}" stroke-width="6"/>`).join('')}<circle r="10" fill="${ink}"/></g>`;
  return`<g transform="rotate(${q.a.toFixed(2)})">${post(y0+t,y1)+post(y1+t,y2)+R(-40,y0,80,t,'#d8b98a',0)+R(-40,y1,80,t,'#d8b98a',0)+R(-40,y2,80,t,'#d8b98a',0)+R(-25,y0+t+6,50,3,'#c98a2d')+R(-10,y0+t+9,20,12,'#a3231c')+R(-27,y1+t+6,53,3,'#1f7a86')+R(-24,y1+t+9,5,9,ink)+R(18,y1+t+9,5,9,ink)+R(-28.5,B.batY-ax-16,57,32,'#22211a',3)}${[0,1].map(k=>[0,1,2,3].map(i=>`<circle cx="${(i-1.5)*14.1}" cy="${-(B.batY-ax-8.7+k*17.4)}" r="6.6" fill="#2e8b57"/>`).join('')).join('')}${R(-18,-13,36,y0+13,'#e9a21b')}<circle r="12.5" fill="#8f8a80"/><circle cy="${-B.l*1000}" r="7" fill="#fffdf4" stroke="#e0241c" stroke-width="3"/><path d="M0 ${-B.l*1000-7}a7 7 0 0 1 7 7h-14a7 7 0 0 0 7 7z" fill="#e0241c"/></g>${wheel}`};
const chart=(y,h,lim,f,name,ticks,i,c)=>{const L=z.log,Y=v=>y+h/2-Math.max(-lim,Math.min(lim,v))/lim*h/2,path=n=>{let s='';for(let k=0;k<n;k+=2)s+=(k?'L':'M')+(PX+L[k].t/TM*PW).toFixed(1)+' '+Y(f(L[k])).toFixed(1);return s};
  return ticks.map(v=>`<path d="M${PX} ${Y(v)}h${PW}" stroke="${v?'#e4e0cf':'#8b8b86'}" stroke-width="1"/>`+tx(PX-7,Y(v)+5,mi(v),'end',13)).join('')+tx(PX,y-8,name)+`<path d="${path(L.length)}" fill="none" stroke="#8db8ff" stroke-width="1.6"/><path d="${path(i+1)}" fill="none" stroke="${c}" stroke-width="2.4"/><circle cx="${(PX+L[i].t/TM*PW).toFixed(1)}" cy="${Y(f(L[i])).toFixed(1)}" r="5" fill="${c}"/>`};
const paint=()=>{const L=z.log,i=Math.max(0,Math.min(L.length-1,Math.round(at/CTRL.DT))),q=L[i],S=.96,gy=372,cx=300;let fl='';const px=q.x*1000;
  for(let k=Math.floor((px-340)/50);k<=Math.ceil((px+440)/50);k++){const X=cx+(k*50-px)*S;if(X<4||X>696)continue;const b=k%10===0;fl+=`<path d="M${X.toFixed(1)} ${gy}v${b?14:8}" stroke="${b?'#e0241c':'#8b8b86'}" stroke-width="${b?3:1.5}"/>`+(b&&X>22&&X<670?tx(X.toFixed(1),gy+30,mi(k*.05,1)+'m','middle',13):'')}
  const push=+$('gj').value>0&&q.t>=PUSH-.25&&q.t<PUSH+.25?`<g transform="translate(${cx-52*S} ${gy-(D.ax+100)*S})"><path d="M-74 -9h44v-11l28 20-28 20v-11h-44z" fill="#1550a8"/>${tx(-80,6,'밀기','end',16,'#1550a8',700)}</g>`:'';
  const fell=z.down!==null&&q.t>=z.down;
  $('hs').innerHTML=`<rect width="700" height="660" rx="10" fill="#fffdf4"/><path d="M${cx} ${gy-D.ax*S}V26" stroke="#b9b5a0" stroke-width="1.5" stroke-dasharray="6 6"/><path d="M2 ${gy}H698" stroke="${ink}" stroke-width="3"/>${fl}${push}<g transform="translate(${cx} ${gy-D.ax*S}) scale(${S})">${robot(q,Bd)}</g>`
   +tx(690,34,`${q.t.toFixed(1)}초`,'end',18,ink,700)+tx(690,58,`기울기 ${mi(q.a,1)}°`,'end',16,'#c8201c',700)+tx(690,80,fell?'모터 정지':`모터 전압 ${mi(q.u,1)}V`,'end',15,'#1550a8')+tx(690,101,`바퀴 속도 ${mi(q.v,2)}m/s`,'end',15)+(fell?'':tx(690,122,`P ${mi(q.p,1)}, I ${mi(q.i,1)}, D ${mi(q.d,1)}`,'end',14))
   +chart(438,84,45,q=>q.a,'기울기 (°). 양수이면 앞으로 기움',[-40,0,40],i,'#e0241c')+chart(556,64,10,q=>q.u,'모터 전압 (V)',[-9.6,0,9.6],i,'#1550a8')+tx(PX+PW,646,'시간 (초)','end',13)+[0,1,2,3,4,5].map(v=>tx(PX+v/TM*PW,638,v,'middle',13)).join('')};
const G=()=>({...GAIN,kp:+$('gp').value,ki:+$('gi').value,kd:+$('gd').value}),IDS=['gl','gj','gp','gi','gd'];
const calc=()=>{const l=+$('gl').value,J=+$('gj').value;Bd=bodyAt(l===Math.round(L0)?L0:l);const v=IDS.map(k=>+$(k).value);['mm','N·s','','',''].forEach((u,i)=>lab(IDS[i],v[i]+u));z=run({B:Bd,g:G(),push:[PUSH,J,100],T:TM,offset:0});
  const e=z.log.slice(-300),mx=k=>e.reduce((m,q)=>Math.max(m,q[k]),-1e9),mn=k=>e.reduce((m,q)=>Math.min(m,q[k]),1e9),amp=(mx('a')-mn('a'))/2,after=z.log.filter(q=>q.t>=PUSH),top=after.reduce((m,q)=>Math.max(m,Math.abs(q.a)),0),far=after.reduce((m,q)=>Math.max(m,Math.abs(q.x)),0);
  $('res').textContent=z.down===null?`균형 유지. 최대 기울기 ${top.toFixed(1)}°, 최대 이동 ${(far*100).toFixed(0)}cm`:`${z.down.toFixed(1)}초에 40°를 넘어 모터 정지`;
  $('say').textContent=z.down!==null?(J>=.5?'민 직후의 회전 속도가 커서 바퀴가 따라잡기 전에 기울기가 한계를 넘었습니다. 바퀴의 최고 속도가 토크를 0에 가깝게 줄인 것도 원인입니다.':'같은 기울기에 주는 전압이 작거나 반응이 맞지 않아 기울기가 계속 커졌습니다. 기본값과 전압 곡선을 비교해 보세요.'):far>1.2?'기울기는 작지만 로봇이 멀리 굴러갑니다. 자이로의 작은 오차가 큰 D 이득에 곱해져 위치 제어가 밀립니다.':amp>1.5?`민 뒤에도 ±${amp.toFixed(1)}°의 진동이 남습니다. 마찰을 이기는 전압이 모일 때까지 기울기가 커지는 과정이 반복됩니다.`:l>=95?'무게중심이 높아 천천히 기울고 덜 기웁니다. 그러나 한 번에 회복할 수 있는 최대 기울기는 작아집니다.':'바퀴가 넘어지는 쪽으로 먼저 굴러가 차체를 세우고, 속도와 위치 이득이 출발한 자리로 되돌립니다.'};
const stop=()=>{on=false;cancelAnimationFrame(raf);$('play').textContent='밀기'},tick=n=>{if(!on)return;if(seen){at+=Math.max(0,Math.min(.05,(n-lastT)/1000));if(at>=TM-.02){at=TM-.02;paint();return stop()}paint()}lastT=n;raf=requestAnimationFrame(tick)};
$('play').onclick=()=>{if(on)return stop();at=PUSH-.4;on=true;$('play').textContent='멈춤';lastT=performance.now();raf=requestAnimationFrame(tick)};
const again=()=>{const was=on;calc();if(!was)at=z.down===null?PUSH+.32:Math.min(z.down,TM-.1);paint()};
$('pre').onchange=()=>{const v=$('pre').value.split(',');if(v.length<5)return;IDS.forEach((k,i)=>$(k).value=v[i]);again()};
for(const k of IDS)$(k).oninput=()=>{const v=IDS.map(k=>+$(k).value).join();$('pre').value=[...$('pre').options].some(o=>o.value===v)?v:'';again()};
new IntersectionObserver(e=>seen=e[e.length-1].isIntersecting).observe($('hs'));again();

// ── 부품 도면 ── 가로가 r, 세로가 −f
const P=D.plate,B=D.brk,M=D.mot,w2=P.w/2,l2=P.l/2,NAME=['아래 판','가운데 판','위 판'],LAB=['P1','P2','P3'];
const plateSheet=i=>{const s=sheet({w:236,h:i?134:142,x:-108,y:-68,k:4}),out=c=>{c.rect(-w2,-l2,P.w,P.l,P.R);D.holes[i].forEach(([r,f,d])=>c.circle(r,-f,d/2));D.slots[i].forEach(([r,f,a,b])=>c.rect(r-a/2,-f-b/2,a,b))};[()=>s.cut('P1',1,out),()=>s.cut('P2',1,out),()=>s.cut('P3',1,out)][i]();s.center(0,-l2-5,0,l2+5).center(-w2-5,0,w2+5,0);
  D.holes[i].forEach(([r,f,d])=>s.cross(r,-f,d/2+1.8));s.dimH(-w2,w2,-l2-19,-l2).dimV(-l2,l2,w2+27,w2).dimH(-D.post.r,D.post.r,-l2-11,-D.post.f).dimV(-D.post.f,D.post.f,w2+17,D.post.r).leader(D.post.r,-D.post.f,w2+32,-l2-4,`4-Ø${3.2} P`).text(0,l2+(i?18:26),'위에서 본 그림. 위쪽이 앞');return s};
const s1=plateSheet(0),s2=plateSheet(1),s3=plateSheet(2);
{const[[a,f],[b]]=B.hole,g=D.pcb.hole,I=D.imu,q=D.slot;[1,-1].forEach(k=>[a,b].forEach(r=>[f,-f].forEach(v=>s1.circle(k*r,v,3))));
 s1.dimV(-f,f,-w2-7,-b,'24').dimH(-b,b,l2+18,f,'128').dimH(-a,a,l2+11,f,'106').dimH(g[0][0],g[1][0],l2+4,-g[2][1],'58.42').dimV(-g[0][1],-g[2][1],15,g[0][0],'43.18').leader(b,-f,w2+32,-20,'8-Ø3.2 B').leader(g[1][0],-g[1][1],w2+32,-32,'4-Ø3.2 G').dimH(I.r-I.hole[0],I.r+I.hole[0],-15,-I.hole[1],'20.32').dimV(-I.hole[1],I.hole[1],-13,I.r+I.hole[0],'12.7').dimH(I.r,0,22,0,'32').leader(I.r-I.hole[0],I.hole[1],-w2-9,28,'4-Ø2.7 I').dimH(0,g[0][0],15,3,'1.8').dimH(-q.r,q.r,-25,-q.f+3,'24').leader(q.r+q.w/2,-q.f,34,-29.5,'18×6').dimV(-q.f,0,-45,-q.r-9,'32.5')}
{const h=D.uno.hole;s2.dimH(h[0][0],0,l2+4,-h[0][1],'20.3').dimH(0,h[1][0],l2+4,-h[1][1],'31.8').dimV(0,-h[0][1],-36,h[0][0],'24.15').dimV(0,-h[1][1],41,h[1][0],'19.05').dimV(-h[2][1],0,22,h[2][0],'8.85').dimH(0,D.wire.r,-20,-7,'51').leader(D.wire.r+4,-5.5,w2+32,-20,'Ø14 L').leader(h[0][0],-h[0][1],-40,34,'3-Ø3.2 U')}
{const s=D.strap,a=D.sw,b=D.btn;s3.dimV(-a.f,0,34,a.r-3,'15').dimV(0,-b.f,34,b.r-3.6,'15').dimH(0,a.r,-24,-a.f,'50').dimH(0,D.wire.r,28,5,'51').leader(a.r+2.5,-a.f-1.8,w2+32,-26,'Ø6.2 W').leader(b.r+3.2,-b.f+1.6,w2+32,26,'Ø7.2 S').leader(D.wire.r+5,0,w2+32,-9,'Ø10 L').dimV(-s.f,s.f,-24,-s.w/2,'68').dimH(-s.w/2,s.w/2,l2+4,s.f+2,'22').leader(s.w/2,-s.f,20,-s.f,'22×4')}
const bk=sheet({w:206,h:74,x:-40,y:-20,k:4});{const h=P.y[0]-B.y0,Z=y=>P.y[0]-y,w=B.w/2,ay=Z(D.ax),c=8,L=M.face+B.t-B.in,wo=M.face+B.t;
 bk.poly([[-w,0],[w,0],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c]]).line(-w,B.ft,-w+B.rib,B.ft).line(w-B.rib,B.ft,w,B.ft).hidden(-w+B.rib,B.ft,w-B.rib,B.ft).circle(0,ay,B.bore/2).cross(0,ay,8);[1,-1].forEach(q=>bk.circle(0,ay+q*M.hole,1.7).circle(0,ay+q*M.hole,2.9).cross(0,ay+q*M.hole,4.5));
 bk.dimH(-w,w,-6,0).dimV(0,ay,-26,-B.bore/2).dimV(0,h,-33,-w+c).dimV(ay-M.hole,ay+M.hole,24,1.7,String(2*M.hole)).leader(2.7,ay+2.7,30,ay+1,'Ø7.6').leader(1.2,ay+M.hole+1.2,24,h+4,'2-Ø3.4').text(0,h+13,'바깥쪽에서 본 그림');
 const o=62;bk.rect(o,0,B.t,h).rect(o+B.t,0,L-B.t,B.ft).line(o+B.t,B.ft+L-B.t-4,o+L,B.ft);bk.hidden(o,ay-B.bore/2,o+B.t,ay-B.bore/2).hidden(o,ay+B.bore/2,o+B.t,ay+B.bore/2);for(const[r]of B.hole){const x=o+wo-r;bk.hidden(x-1.7,0,x-1.7,B.ft).hidden(x+1.7,0,x+1.7,B.ft).center(x,-3,x,B.ft+3)}
 bk.dimH(o,o+L,-14,0).dimH(o,o+wo-B.hole[0][0],-8.5,0).dimH(o,o+B.t,h+6,h).dimV(0,B.ft,o+L+7,o+L).dimH(o,o+wo-B.hole[1][0],-3,0).text(o+10,h+15,'옆면. 왼쪽이 바퀴 쪽');
 const p=126;bk.rect(p-w,0,B.w,L).hidden(p-w,B.t,p+w,B.t).hidden(p-w+B.rib,B.t,p-w+B.rib,L).hidden(p+w-B.rib,B.t,p+w-B.rib,L);for(const[r,f]of B.hole)for(const q of[1,-1])bk.circle(p+q*f,wo-r,1.7).cross(p+q*f,wo-r,3.6);bk.dimH(p-B.hole[0][1],p+B.hole[0][1],-6,wo-B.hole[1][0]).dimH(p+w-B.rib,p+w,L+6,L).leader(p+13.2,wo-B.hole[0][0]+1.2,p+24,L+3,'4-Ø3.4').text(p-4,h+15,'위에서 본 그림')}
drawSheets($('sheets'),[
 {ref:'P1',name:NAME[0],mat:'합판 3mm',q:1,s:s1,wide:1,print:1,note:'P는 지지봉, B는 모터 고정대, G는 구동 기판, I는 관성 측정 장치의 구멍입니다. B 구멍 여덟 개는 자른 뒤에 윗면에 지름 6mm의 접시머리 자리를 냅니다. 구동축은 가로 중심선의 바로 아래에 있습니다.'},
 {ref:'P2',name:NAME[1],mat:'합판 3mm',q:1,s:s2,wide:1,print:1,note:'U는 Uno, L은 신호선이 지나는 구멍입니다. Uno의 네 번째 구멍은 헤더와 가까워 쓰지 않습니다.'},
 {ref:'P3',name:NAME[2],mat:'합판 3mm',q:1,s:s3,wide:1,print:1,note:'W는 전원 스위치, S는 시작 버튼, L은 전선이 지나는 구멍입니다. 앞뒤의 긴 구멍에 벨크로 끈을 걸어 전지를 묶습니다. 스위치와 버튼은 가진 부품의 나사 지름에 맞춥니다.'},
 {ref:'MB',name:'모터 고정대',mat:'PLA나 PETG',q:2,s:bk,wide:1,note:'좌우에 같은 모양을 씁니다. 위쪽이 아래 판에 닿는 면입니다. 가운데 구멍에는 모터의 턱(지름 7mm)이 들어가고, 모터 고정 구멍 두 개의 바깥면에는 지름 5.8mm의 접시머리 자리를 냅니다.'}]);

// ── 조립도(앞) ── 가로가 −r(앞에서 보면 로봇의 왼쪽이 오른쪽), 세로가 −y
const WOOD='light-dark(#f1e3c8,#3a3222)',TINT={mt:'light-dark(#dcdee0,#3b3f42)',mb:'light-dark(#f7e3a1,#4d3f12)',pc:'light-dark(#e4c88f,#5a4a28)',un:'light-dark(#d5ecee,#1d3c40)',bh:'light-dark(#d5ead9,#24402d)',br:'light-dark(#efe0b0,#5a4c1c)'};
{const A=sheet({w:244,h:226,x:-122,y:-204,k:4}),R=(ref,r0,y0,r1,y1,fill=F,rd=0)=>A.part(ref,s=>s.rect(Math.min(-r0,-r1),-y1,Math.abs(r1-r0),y1-y0,rd,fill)),T=D.top,Y=P.y;
 A.line(-118,0,118,0);for(const q of[1,-1]){const x=(a,b,c,d,ref,f)=>R(ref,q*a,c,q*b,d,f);x(M.face-M.gear,M.face,27.5,52.5,'MT',TINT.mt);x(M.face-M.gear-M.can,M.face-M.gear,27.8,52.2,'MT',TINT.mt);x(M.face-M.len,M.face-M.gear-M.can,27.5,52.5,'MT','var(--line)');x(M.face,M.face+M.shaft[1],38,42,'MT','var(--line)');x(M.face,M.face+B.t,B.y0,Y[0],'MB',TINT.mb);x(B.in,M.face,Y[0]-B.ft,Y[0],'MB',TINT.mb);
  A.part('WH',s=>s.rect(-q*D.wheel.x-D.wheel.w/2,-80,D.wheel.w,80,2,'light-dark(#d9d5c4,#403d2e)'));for(const k of[0,1])x(D.post.r-3.2,D.post.r+3.2,T[k],Y[k+1],'PB',TINT.br)}
 LAB.forEach((n,i)=>R(n,-w2,Y[i],w2,T[i],WOOD));const g=D.pcb,gy=T[0]+g.sp,gx=c=>D.grid(c,1)[0];R('PC',g.r-g.w/2,gy,g.r+g.w/2,gy+g.t,TINT.pc);R('U1',gx(7.5),gy+g.t,gx(15.5),gy+15,'light-dark(#f3c9c4,#5a2420)');for(const c of[2,16])R('CN',gx(c)-1.3,gy+g.t,gx(c+5)+1.3,gy+g.t+16.5,'light-dark(#c9c6b8,#4b4839)');R('C1',gx(17)-4,gy+g.t,gx(17)+4,gy+13.6,'light-dark(#cfe0f4,#2b3d55)');R('F1',gx(21)-5.7,gy+4,gx(21)+5.7,gy+17.6,'light-dark(#f4e3a0,#5c4d12)');
 R('IM',D.imu.r-D.imu.w/2,T[0]+D.imu.sp,D.imu.r+D.imu.w/2,T[0]+D.imu.sp+3,TINT.un);
 const u=T[1]+D.uno.sp;R('UN',-34.3,u,34.3,u+1.6,TINT.un);R('UN',-40.5,u+1.6,-24.5,u+12.4,'var(--line)');R('UN',-18,u+1.6,33,u+10.1);
 R('SW',46,Y[2]-10,54,Y[2],'light-dark(#cfe0f4,#2b3d55)');R('SW',47.1,T[2],52.9,T[2]+6);A.line(-50,-T[2]-6,-51,-T[2]-15);R('BH',-31.5,T[2]+3,31.5,D.H,TINT.bh);for(const k of[7.3,24.7])A.rect(-25,-(T[2]+3+k)-6.95,50,13.9,2);A.part('WR',s=>s.rect(-10,-D.H-1.3,20,1.3,0,'var(--ink)'));
 A.center(-100,-D.ax,100,-D.ax).center(0,-196,0,8);
 const b=(r,y,u,v,ref)=>A.balloon(-r,-y,-u,-v,ref);b(-20,45,-20,14,'MT');b(-70.5,31,-58,12,'MB');b(-79,16,-100,14,'WH');b(68,Y[0]+1.5,104,50,'P1');b(-68,Y[1]+1.5,-104,102,'P2');b(-68,Y[2]+1.5,-104,146,'P3');b(62,90,104,84,'PB');b(62.5,gy+.8,104,66,'PC');b(gx(9),gy+12,14,92,'U1');b(gx(4),gy+16,-14,92,'CN');b(gx(17),gy+13,40,96,'C1');b(gx(21),gy+16,56,112,'F1');b(-36,T[0]+8,-104,72,'IM');b(20,u+9,18,134,'UN');b(50,Y[2]-8,104,130,'SW');b(24,178,70,186,'BH');b(-8,D.H+.8,-36,192,'WR');
 A.dimH(-79,79,17,-2,'바퀴 간격 158').dimV(-D.ax,0,-96,-84,'40').dimV(-D.H,0,-115,-32,String(D.H)).dimV(-Y[2],-T[1],92,65.2,'40').dimV(-Y[1],-T[0],92,65.2,'40');$('asm').innerHTML=A.svg('앞에서 본 조립도')}
// ── 조립도(옆) ── 가로가 f, 세로가 −y
{const A=sheet({w:216,h:222,x:-108,y:-200,k:4.1}),R=(ref,f0,y0,f1,y1,fill=F,rd=0)=>A.part(ref,s=>s.rect(f0,-y1,f1-f0,y1-y0,rd,fill)),T=D.top,Y=P.y;
 A.line(-100,0,100,0);R('MB',-18,B.y0,18,Y[0],TINT.mb);A.part('MT',s=>s.circle(0,-D.ax,M.d/2,TINT.mt).circle(0,-D.ax,2));LAB.forEach((n,i)=>R(n,-l2,Y[i],l2,T[i],WOOD));for(const q of[1,-1])for(const k of[0,1])R('PB',q*D.post.f-3.2,T[k],q*D.post.f+3.2,Y[k+1],TINT.br);
 const g=D.pcb,gy=T[0]+g.sp,fr=r=>D.grid(1,r)[1];R('PC',-25,gy,25,gy+g.t,TINT.pc);R('U1',fr(15),gy+g.t,fr(7),gy+15,'light-dark(#f3c9c4,#5a2420)');R('CN',fr(3)-1.3,gy+g.t,fr(3)+1.3,gy+18,'light-dark(#c9c6b8,#4b4839)');R('F1',fr(10)-1.5,gy+4,fr(10)+1.5,gy+17.6,'light-dark(#f4e3a0,#5c4d12)');
 const u=T[1]+D.uno.sp;R('UN',-26.65,u,26.65,u+1.6,TINT.un);R('UN',22.9,u+1.6,25.4,u+10.1);R('UN',-25.4,u+1.6,-22.9,u+10.1);R('SW',8.4,Y[2]-10,21.6,Y[2],'light-dark(#cfe0f4,#2b3d55)');R('SW',12,T[2],18,T[2]+6);A.line(15,-T[2]-6,18,-T[2]-15);R('S1',-18.4,Y[2]-17,-11.6,Y[2],'light-dark(#e6b0ab,#6b2a25)');R('S1',-20,T[2],-10,T[2]+2);R('BH',-28.5,T[2]+3,28.5,D.H,TINT.bh);for(const k of[7.3,24.7])for(let i=0;i<4;i++)A.circle((i-1.5)*14.1,-(T[2]+3+k),6.95);
 A.part('WR',s=>s.poly([[-34,-Y[2]],[-34,-T[2]],[-29.5,-D.H-1.2],[29.5,-D.H-1.2],[34,-T[2]],[34,-Y[2]]],false));A.part('WH',s=>s.circle(0,-40,40).circle(0,-40,9.5));A.center(-56,-40,56,-40).center(0,-196,0,8);
 const k=4.1,gx=(108*k).toFixed(1),yy=(200-BODY.y)*k;A.raw(`<circle cx="${gx}" cy="${yy.toFixed(1)}" r="10" fill="var(--board)" stroke="var(--red)" stroke-width="2.5"/><path d="M${gx} ${(yy-10).toFixed(1)}a10 10 0 0 1 10 10h-20a10 10 0 0 0 10 10z" fill="var(--red)"/>`).leader(2,-BODY.y,60,-112,'무게중심');
 const b=(f,y,a,c,ref)=>A.balloon(f,-y,a,-c,ref);b(-30,16,-62,14,'WH');b(-15,33,-62,34,'MB');b(8,34,62,20,'MT');b(-38,Y[0]+1.5,-62,56,'P1');b(-22,gy+.8,-62,76,'PC');b(-6,gy+13,-62,92,'U1');b(fr(3),gy+15,62,88,'CN');b(-38,Y[1]+1.5,-86,102,'P2');b(-24,u+8,-62,122,'UN');b(33,130,62,130,'PB');b(-15,Y[2]-14,-86,130,'S1');b(-38,Y[2]+1.5,-62,146,'P3');b(18,T[2]+5,62,150,'SW');b(24,168,62,172,'BH');b(-31.5,165,-62,170,'WR');
 A.dimV(-D.ax,0,84,42,'40').dimV(-BODY.y,-D.ax,84,42,L0.toFixed(0)).dimV(-D.H,0,102,30,String(D.H)).dimH(-l2,l2,-190,-D.H,'80');$('asm2').innerHTML=A.svg('옆에서 본 조립도')}

const pick=mechPick(PARTS,'IM');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:robotBuild,pick,rate:1,dir:[-.75,.4,1],zoom:1.02});mechFigures('balancing-robot',PARTS,STEPS,robotBuild,[-.7,.6,1]);

// ── 그래프 ── 560×340 그림. 축의 범위와 눈금, 선을 받는다
const plot=(id,{x,y,xt,yt,xn,yn,lines,marks='',key})=>{const L=52,T=44,W=488,H=250,X=v=>L+(v-x[0])/(x[1]-x[0])*W,Y=v=>T+(y[1]-v)/(y[1]-y[0])*H,t=(a,b,s,an='middle',c='var(--soft)',w=400)=>`<text x="${a}" y="${b}" text-anchor="${an}" font-size="14" font-weight="${w}" fill="${c}">${s}</text>`;let kx=L;
  $(id).innerHTML=`<clipPath id="c-${id}"><rect x="${L}" y="${T}" width="${W}" height="${H}"/></clipPath>`+yt.map(v=>`<path d="M${L} ${Y(v)}h${W}" stroke="var(--line)" stroke-width="${v?1:2}"/>`+t(L-7,Y(v)+5,mi(v,Number.isInteger(v)?0:1),'end')).join('')+xt.map(v=>`<path d="M${X(v)} ${T+H}v5" stroke="var(--soft)"/>`+t(X(v),T+H+20,Number.isInteger(v)?v:v.toFixed(1))).join('')+t(L+W,T+H+38,xn,'end')+t(6,16,yn,'start')
   +`<g clip-path="url(#c-${id})">`+lines.map(({p,c,w=2.6,d})=>`<path d="${p.map(([a,b],i)=>(i?'L':'M')+X(a).toFixed(1)+' '+Y(Math.max(y[0]-9*(y[1]-y[0]),Math.min(y[1]+9*(y[1]-y[0]),b))).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:''}/>`).join('')+(typeof marks==='function'?marks(X,Y,t):marks)+'</g>'
   +(key||[]).map(([n,c],i)=>{const s=`<path d="M${kx} 32h20" stroke="${c}" stroke-width="4"/>`+t(kx+26,37,n,'start');kx+=52+[...n].length*(/[가-힣]/.test(n)?13.5:8);return s}).join('')};
const RED='var(--red)',BLUE='var(--blue)',SOFT='var(--soft)',GREEN='light-dark(#1d9a55,#6fd59b)';

// ── 넘어지는 속도 ──
const fall=(B,a0)=>{const k=coef(B),J=k.J-(k.C**2)/(k.M+k.Iw/k.r**2);let a=a0*DEG,w=0,t=0;const p=[[0,a0]];while(t<.8&&a<1.4){w+=k.C*G0*Math.sin(a)/J*.001;a+=w*.001;t+=.001;if(Math.round(t*1000)%10===0)p.push([t,a/DEG])}return p}; // 모터 없이 구동축이 자유롭게 움직일 때
const why=()=>{const l=+$('wl').value,a=+$('wa').value,B=bodyAt(l===64?L0:l),L=modeOf(B).L,p=fall(B,a),h=p.find(q=>q[1]>=40);lab('wl',l+'mm');lab('wa',a+'°');
 plot('pv',{x:[0,.8],y:[0,45],xt:[0,.2,.4,.6,.8],yt:[0,10,20,30,40],xn:'시간 (초)',yn:'모터를 끈 로봇의 기울기 (°)',lines:[{p:fall(BODY,a),c:SOFT,w:2,d:'6 5'},{p,c:RED}],key:[['고른 높이',RED],['이 설계 (64mm)',SOFT]]});
 $('wO').textContent=`${h?h[0].toFixed(2):'0.8 이상'}초 뒤에 40°`;$('wS').textContent=`모터를 연결했을 때 기울기는 e^(${L.toFixed(1)}t)에 비례해 커집니다. ${(1/L).toFixed(2)}초마다 2.7배입니다. ${a}°에서 중력이 만드는 토크는 ${(B.m*G0*B.l*Math.sin(a*DEG)).toFixed(3)}N·m이고, 두 모터의 정지 토크 합은 ${(2*(MOTOR.kt*current(PACK.V,0)-MOTOR.tf)).toFixed(2)}N·m입니다. ${l>75?'무게중심이 높으면 천천히 넘어지지만 중력의 토크가 커집니다.':l<56?'무게중심이 낮으면 빠르게 넘어지지만 중력의 토크가 작습니다.':''}`};
['wl','wa'].forEach(i=>$(i).oninput=why);why();

// ── 상보 필터 ── 밀린 로봇의 센서 값을 다시 계산한다
const rec=run({push:[1,.3,100],T:6,offset:0,sense:{...SENSE,bias:0}}).log;
const fuse=()=>{const T=+$('fT').value,b=+$('fB').value,a=T/(T+CTRL.DT);lab('fT',T.toFixed(2)+'초');lab('fB',b+'°/s');let e=0,g=0;const E=[],Gy=[],A=[],R=[];rec.forEach((q,i)=>{e=a*(e+(q.gyro+b)*CTRL.DT)+(1-a)*q.acc;g+=(q.gyro+b)*CTRL.DT;if(i%3===0){E.push([q.t,e]);Gy.push([q.t,g]);A.push([q.t,q.acc]);R.push([q.t,q.a])}});
 plot('fv',{x:[0,6],y:[-15,20],xt:[0,1,2,3,4,5,6],yt:[-10,0,10,20],xn:'시간 (초)',yn:'기울기 (°)',lines:[{p:A,c:'light-dark(#e0a800,#d9b64a)',w:1.4},{p:Gy,c:GREEN,w:2},{p:R,c:SOFT,w:4},{p:E,c:RED,w:2.2}],key:[['실제',SOFT],['가속도만','#e0a800'],['자이로만',GREEN],['상보 필터',RED]]});
 const er=(P)=>P.reduce((m,q,i)=>Math.max(m,Math.abs(q[1]-R[i][1])),0),x=er(E);$('fO').textContent=`상보 필터의 최대 오차 ${x.toFixed(1)}°`;$('fS').textContent=`가속도만 쓰면 최대 ${er(A).toFixed(0)}°, 자이로만 쓰면 ${er(Gy).toFixed(1)}°입니다. a = ${a.toFixed(3)}. ${T<.2?'시정수가 짧아 로봇의 가속이 기울기에 섞입니다.':T*b>1?`시정수가 길어 영점 오차가 약 ${(b*T).toFixed(1)}° 남습니다.`:'큰 충격이 있을 때만 오차가 커지고, 영점 오차의 영향은 작습니다.'}`};
['fT','fB'].forEach(i=>$(i).oninput=fuse);fuse();

// ── 최대 기울기 계산기 ──
const tilt=()=>{const V0=num('mv',1,48),m=motorOf({V:V0,rpm:num('mr',20,3000),i0:num('ms',.2,20)*.1/1.8,is:num('ms',.2,20),ts:num('mt',.1,40)*.0980665,n:num('mn',1,500)}),V=num('mb',1,48),l=num('ml',45,150),B=bodyAt(l===64?L0:l),r=num('mw',30,200)/2000,q=modeOf(B,m,r),a1=q.tilt(V),a2=fullTilt({B,mot:m,V,r}),k=coef(B,m,r);
 // 한계보다 조금 작은 기울기에서 되돌리는 동안의 작동점
 const s=[a2*.97,0,0,0,0],P=[];let i=0;while(s[0]>0&&i<6000){const z=plant(s,V,k,.8,.0002);if(i%25===0&&i)P.push([(s[3]-s[1])*60/TAU,z.T/2]);i++}
 const T0=m.kt*current(V,0,m)-m.tf,n0=(V-m.i0*(m.R+PACK.Rx))/m.ke*60/TAU,nx=Math.max(1,n0),tx=T0>0?T0:.1,st=(v,n)=>{const p=10**Math.floor(Math.log10(v/n)),d=[1,2,5,10].map(c=>c*p).find(c=>v/c<=n);return Array.from({length:Math.floor(v/d+1e-9)+1},(_,i)=>+(i*d).toPrecision(6))};
 plot('tq',{x:[0,nx*1.08],y:[0,tx*1000*1.15],xt:st(nx*1.08,6),yt:st(tx*1000*1.15,5),xn:'차체에 대한 바퀴의 회전수 (rpm)',yn:'모터 하나의 토크 (N·mm)',lines:[{p:[[0,T0*1000],[n0,0]],c:BLUE},{p:P.map(([a,b])=>[a,b*1000]),c:RED,w:5}],key:[['토크-속도 직선',BLUE],['회복하는 동안의 작동점',RED]]});
 const end=P.length?P[P.length-1][0]:0;$('mO').textContent=`최대 기울기 ${deg(a2)}° (선형 계산 ${a1/DEG>80?'80° 이상':deg(a1)+'°'})`;
 $('mS').textContent=`정지 상태에서 두 모터가 내는 토크는 ${(2*T0).toFixed(2)}N·m, 바퀴가 바닥을 미는 힘은 ${(2*T0/r).toFixed(1)}N입니다. ${deg(a2)}°에서 중력이 만드는 토크는 ${(B.m*G0*B.l*Math.sin(a2)).toFixed(2)}N·m입니다. 차체가 다시 설 때 바퀴는 ${end.toFixed(0)}rpm으로 돌아 무부하 회전수 ${n0.toFixed(0)}rpm의 ${(end/n0*100).toFixed(0)}%에 이릅니다.`;
 $('mC').textContent=a2/DEG<10?'10°보다 작으면 손으로 세우는 동안에도 넘어지기 쉽습니다. 토크가 큰 모터나 큰 감속비, 낮은 무게중심을 검토합니다.':a2/DEG<20?'균형은 유지할 수 있지만 밀리면 쉽게 넘어집니다.':'손으로 가볍게 밀어도 회복할 여유가 있습니다.'};
['mr','mt','ms','mv','mn','mb','ml','mw'].forEach(i=>$(i).oninput=tilt);tilt();

// ── 계산 세 가지의 비교 표와 모터 비교 ── 시간이 걸리므로 화면에 가까워질 때 계산한다
const table=()=>{const row=(n,o={})=>[n,deg(modeOf(o.B||BODY).tilt(o.V||PACK.V),1),deg(fullTilt(o),1),pidTilt(o).toFixed(1)];
 $('cmp').innerHTML=[row('이 설계 (9.6V, 무게중심 64mm)'),row('전지 8.0V',{V:8}),row('막 충전한 전지 11.2V',{V:11.2}),row('무게중심 50mm',{B:bodyAt(50)}),row('무게중심 100mm',{B:bodyAt(100)}),row('마찰 계수 0.4',{mu:.4}),row('마찰 계수 0.2',{mu:.2})].map(r=>`<tr>${r.map((c,i)=>`<td>${c}${i?'°':''}</td>`).join('')}</tr>`).join('');
 const TT=motorOf({V:6,rpm:250,i0:.16,is:1.5,ts:.8*.0980665,n:48,Jr:1.5e-7}),t=(m,V,r)=>deg(fullTilt({mot:m,V,r}))+'°';
 $('mtb').innerHTML=[['TT 모터 1:48, 지름 65mm 바퀴','7.2V',t(TT,7.2,.0325),'가볍고 저렴하지만 플라스틱 기어의 틈이 커서 작은 진동이 남기 쉽습니다. 인코더가 없어 위치를 유지할 수 없습니다.'],['25D 기어드 모터 20.4:1, 지름 80mm 바퀴','9.6V',t(MOTOR,9.6),'금속 기어이고 인코더가 있습니다. 전류가 TB6612FNG의 한계 안에 있습니다.'],['25D 기어드 모터 34:1, 지름 80mm 바퀴','9.6V',t(motorOf({V:12,rpm:230,i0:.1,is:1.8,ts:4.7*.0980665,n:34.01}),9.6),'정지 토크는 크지만 느려서 되돌리는 동안 토크가 먼저 줄어듭니다.']].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')};
new IntersectionObserver((l,o)=>{if(l.some(e=>e.isIntersecting)){o.disconnect();table()}},{rootMargin:'900px'}).observe($('cmp'));

// ── 지연과 제어 주기 ──
const delay=()=>{const d=+$('dd').value/1000,T=+$('dt').value/1000;lab('dd',$('dd').value+'ms');lab('dt',$('dt').value+'ms');const q=run({a0:5,T:5,offset:0,dt:T,sense:{...SENSE,delay:d}}),b=run({a0:5,T:5,offset:0}),e=q.log.filter(o=>o.t>3),amp=e.length?e.reduce((m,o)=>Math.max(m,Math.abs(o.a)),0):90,every=(l,n)=>l.filter((_,i)=>i%n===0).map(o=>[o.t,o.a]);
 plot('dv',{x:[0,5],y:[-20,20],xt:[0,1,2,3,4,5],yt:[-20,-10,0,10,20],xn:'시간 (초)',yn:'5° 기운 상태에서 출발한 기울기 (°)',lines:[{p:every(b.log,3),c:SOFT,w:2,d:'6 5'},{p:every(q.log,Math.max(1,Math.round(.01/T))),c:RED}],key:[['고른 조건',RED],['이 설계 (7ms, 5ms)',SOFT]]});
 $('dO').textContent=q.down!==null?`${q.down.toFixed(1)}초에 넘어짐`:amp<1.5?`균형 유지. 남는 흔들림 ±${amp.toFixed(1)}°`:`진동이 남음. ±${amp.toFixed(1)}°`;$('dS').textContent=`측정한 순간부터 평균 ${((d+T/2)*1000).toFixed(1)}ms 뒤의 전압에 반영됩니다. ${q.down!==null?'늦게 도착한 값으로 바퀴를 움직여 진동이 점점 커졌습니다.':amp<1.5?'기울기가 2.7배로 커지는 0.13초보다 충분히 짧습니다.':'진동하는 동안 모터가 계속 방향을 바꿔 전류와 소음이 커집니다.'}`};
['dd','dt'].forEach(i=>$(i).oninput=delay);delay();

// ── 근거 ──
const full=fullTilt(),L=modeOf().L;$('ft').textContent=`약 ${deg(full)}°`;$('bN').textContent=`9.6V, 약 ${deg(full)}°`;$('bL').textContent=`7.4V, 약 ${deg(fullTilt({V:7.4}))}°`;
$('fcS').textContent=`모터는 기어와 브러시의 마찰 때문에 약 ${(MOTOR.tf/MOTOR.kt*(MOTOR.R+PACK.Rx)).toFixed(2)}V보다 낮은 전압에서 돌지 않습니다. 프로그램은 회전하려는 방향으로 0.55V를 더해 작은 기울기에도 바퀴가 움직이게 합니다. 마찰보다 큰 값을 더하면 정지한 상태에서 바퀴가 앞뒤로 계속 진동합니다.`;
$('gS').textContent=`같은 모터라도 감속비가 작으면 빠르지만 토크가 작고, 크면 토크가 크지만 느립니다. 최대 기울기는 9.7:1에서 ${deg(fullTilt({mot:motorOf({V:12,rpm:800,i0:.1,is:1.8,ts:1.7*.0980665,n:9.68})}))}°, 20.4:1에서 ${deg(full)}°, 34:1에서 ${deg(fullTilt({mot:motorOf({V:12,rpm:230,i0:.1,is:1.8,ts:4.7*.0980665,n:34.01})}))}°입니다. 9.7:1은 정지 토크의 여유가 절반이고 인코더의 분해능도 절반이어서 20.4:1을 골랐습니다.`;
{const st=run({T:6,offset:0}).log.slice(400),I=st.reduce((s,q)=>s+Math.abs(q.cur),0)/st.length,all=2*I+.09;$('iS').textContent=`9.6V에서 막힌 모터 하나에 ${current(PACK.V,0).toFixed(1)}A, 최고 속도에서 방향을 바꾸는 순간에는 약 ${((2*PACK.V-MOTOR.i0*(MOTOR.R+PACK.Rx))/(MOTOR.R+PACK.Rx)).toFixed(1)}A가 흐릅니다. 드라이버의 한계는 평균 1.2A, 순간 3.2A입니다. 가만히 서 있을 때의 전류는 모터 하나에 약 ${I.toFixed(2)}A, 전체 약 ${all.toFixed(1)}A로 계산되어 1900mAh 전지로 ${Math.floor(1.9/all)}시간쯤 작동합니다. 실제로는 진동과 이동 때문에 더 짧습니다.`}
{const h=D.plate.y[2]+P.t-D.ax,a=Math.atan2(l2,h)/DEG,R=Math.hypot(l2,h),t=180-Math.acos(D.ax/R)/DEG-a;$('eS').textContent=`판의 앞뒤 길이 80mm는 바퀴의 지름과 같습니다. 로봇이 앞이나 뒤로 ${t.toFixed(0)}° 넘어지면 판 세 장의 가장자리와 바퀴가 함께 바닥에 닿습니다. 전지와 기판은 가장자리보다 10mm 이상 안쪽에 있어 바닥에 직접 부딪히지 않습니다.`}
$('aS').textContent=`전체 질량은 ${(mass*1000).toFixed(0)}g, 무게중심은 구동축에서 ${L0.toFixed(0)}mm 위, 차체의 관성 모멘트는 ${(BODY.I*1e3).toFixed(2)}×10⁻³kg·m²로 계산했습니다. 모터와 바퀴, 전지의 질량은 판매 사양이고 나머지는 재료의 밀도로 어림했습니다. 회전자의 관성, 마찰 계수, 배선의 저항은 가정한 값입니다. 바퀴의 구름 저항, 기어의 틈, 판의 휨, 좌우 방향의 회전은 넣지 않았습니다. 기어의 틈 2~3°는 별도의 시뮬레이션으로 확인했습니다. 균형은 유지되고, 가만히 서 있을 때의 흔들림이 약 ±0.4°에서 ±1° 안팎으로 커졌습니다.`;
}
