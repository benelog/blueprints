// 제어 기초의 직접 조작하는 실험. 앞부분(CT)은 화면에 의존하지 않는 계산이고, 뒷부분이 그림이다
const CT={
  K:60,tau:.2,LIM:6,                     // 팔의 모형: 1V에 60°/s, 시정수 0.2초, 전압의 한계 6V
  tt:{ks:13.0755,kd:2.88143},            // TT 모터: N·mm/V, N·mm·s/rad (라인 트레이서와 같은 값)
  // 팔을 0°에서 target으로 돌린다. delay는 지연(초), dt는 제어 주기, load는 부하가 빼앗는 전압, lim은 전압의 한계
  arm({kp,ki=0,kd=0,load=0,delay=0,dt=.002,T=3,target=90,lim=6,tf=.01,wind=true}){
    const h=.001,n=Math.round(T/h),every=Math.max(1,Math.round(dt/h)),D=Math.round(delay/h),q=[],log=[];let a=0,w=0,I=0,s=0,last=0,u=0,P=0,Dv=0;
    for(let i=0;i<=n;i++){
      if(i%every===0){const e=target-a;s+=(-(a-last)/dt-s)*dt/(tf+dt);last=a;P=kp*e;Dv=kd*s;const r=P+I+Dv;if(!wind||Math.abs(r)<lim)I+=ki*e*dt;u=Math.max(-lim,Math.min(lim,r))}
      q.push(u);const v=i>=D?q[i-D]:0;log.push([i*h,a,u,P,I,Dv]);
      w+=(CT.K*(v-load)-w)/CT.tau*h;a+=w*h;if(Math.abs(a)>1e6)break}
    return log},
  // 응답에서 오버슈트(%), 정착 시간(±2%), 마지막 오차를 구한다
  mark(log,target=90){const m=Math.max(...log.map(q=>q[1])),end=log[log.length-1][1];let set=0;for(const q of log)if(Math.abs(q[1]-target)>target*.02)set=q[0];return{over:Math.max(0,(m/target-1)*100),set:set>=log[log.length-1][0]-.01?null:set,err:target-end}},
  // 지연이 L인 팔의 한계 이득과 한계 주기: atan(ωτ)+ωL=90°인 진동수
  limit(L){let a=1e-3,b=1e5;for(let i=0;i<200;i++){const w=Math.sqrt(a*b);Math.atan(w*CT.tau)+w*L<Math.PI/2?a=w:b=w}return{w:a,Ku:a*Math.hypot(1,a*CT.tau)/CT.K,Tu:2*Math.PI/a}},
  // 비례 이득 kp, 전체 지연 L일 때 이득이 1이 되는 진동수와 위상 여유(도)
  margin(kp,L){const c=kp*CT.K,t=CT.tau,w=Math.sqrt((-1+Math.sqrt(1+4*c*c*t*t))/(2*t*t));return{w,pm:90-(Math.atan(w*t)+w*L)*180/Math.PI}},
  zn(Ku,Tu){return[['P',.5*Ku,0,0],['PI',.45*Ku,.45*Ku*1.2/Tu,0],['PID',.6*Ku,.6*Ku*2/Tu,.6*Ku*Tu/8],['PID (완화)',Ku/3,Ku/3*2/Tu,Ku/3*Tu/3]]},
  // 기울기: 실제 값, 가속도 센서, 자이로만 적분, 상보 필터
  fuse({tc,bias,shake,T=20,dt=.01}){let seed=11,g=0,f=null,n1=0;const rnd=()=>{let s=0;for(let i=0;i<6;i++)s+=(seed=seed*16807%2147483647)/2147483647-.5;return s*1.414},th=t=>12*Math.sin(.9*t)+6*Math.sin(2.3*t)*(.55-.45*Math.cos(.35*t)),a=tc/(tc+dt),o=[];
    for(let i=0;i*dt<=T;i++){const t=i*dt,x=th(t),w=(th(t)-th(t-dt))/dt+bias+rnd()*.3;n1=.6*n1+.8*rnd();const m=x+shake*n1;g=i?g+w*dt:x;f=f===null?x:a*(f+w*dt)+(1-a)*m;o.push([t,x,m,g,f])}
    const rms=k=>Math.sqrt(o.reduce((s,q)=>s+(q[k]-q[1])**2,0)/o.length);return{o,a,acc:rms(2),gyro:rms(3),mix:rms(4)}}
};
if(typeof document!=='undefined'){
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,f1=(v,n=3)=>String(+(+v).toPrecision(n)),mi=(v,n=0)=>{const s=Math.abs(v).toFixed(n);return(v<0&&+s?'−':'')+s};
const tx=(x,y,s,a='middle',z=15,c='--ink',w=400)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="var(${c})">${s}</text>`;
const pa=(d,c='var(--ink)',w=2,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
const re=(x,y,w,h,f,s='var(--ink)',r=0,k=2)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const ci=(x,y,r,f,s='none',k=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const arr=(a,b,c,d,col='var(--ink)',w=2.4)=>{const l=Math.hypot(c-a,d-b),x=(c-a)/l,y=(d-b)/l;return pa(`M${a} ${b}L${c-x*8} ${d-y*8}`,col,w)+`<path d="M${c} ${d}L${c-x*11-y*5} ${d-y*11+x*5}L${c-x*11+y*5} ${d-y*11-x*5}z" fill="${col}"/>`};
const R=id=>{const e=$(id),b=e.parentNode.querySelector('b');if(b)b.textContent=String(+e.value).replace('-','−')+(e.dataset.u||'');return +e.value},bind=(ids,f)=>{ids.split(' ').forEach(i=>$(i).oninput=f);f()};
// 곡선: 값이 범위를 벗어나면 가장자리에서 자른다
const plot=(log,k,X,Y,lo,hi,step=1)=>{let s='';for(let i=0;i<log.length;i+=step){const v=log[i][k];s+=(s?'L':'M')+X(log[i][0]).toFixed(1)+' '+Y(Math.max(lo,Math.min(hi,v))).toFixed(1)}return s};
const axes=(x0,x1,y0,y1,xs,ys,X,Y,xl,yl)=>ys.map(v=>pa(`M${x0} ${Y(v)}H${x1}`,'var(--line)',1)+tx(x0-7,Y(v)+5,mi(v),'end',13,'--soft')).join('')+xs.map((v,i)=>tx(X(v),y1+19,f1(v),i===xs.length-1?'end':'middle',13,'--soft')).join('')+pa(`M${x0} ${y0}V${y1}H${x1}`)+tx(x0,y0-9,yl,'start',14)+tx(x1,y1+37,xl,'end',13,'--soft');
const box=(x,y,w,s,c='var(--panel)')=>re(x,y,w,36,c,'var(--ink)',4)+tx(x+w/2,y+23,s,'middle',14.5);

inPage('hs',()=>{
// ── 첫 화면: 팔의 각도 제어 ──
{let t=1.2,on=false,vis=false,id=0,last=0,log=[];const ink='#17160f',T=2.4;
const draw=()=>{const q=log[Math.min(log.length-1,Math.round(t/.001))],A=q[1],O=[160,250],a=(180-A-45)*Math.PI/180,g=(180-90-45)*Math.PI/180,P=(r,b)=>[O[0]+Math.cos(b)*r,O[1]-Math.sin(b)*r].map(v=>v.toFixed(1)).join(' '),X=v=>345+v/T*280,Y=v=>300-v*1.55,tk=[0,30,60,90].map(d=>{const b=(135-d)*Math.PI/180;return`<path d="M${P(122,b)}L${P(134,b)}" stroke="var(--onsign)" stroke-width="2"/><text x="${(O[0]+Math.cos(b)*150).toFixed(1)}" y="${(O[1]-Math.sin(b)*150+5).toFixed(1)}" text-anchor="middle" font-size="15" fill="var(--onsign)">${d}°</text>`}).join('');
  $('hs').innerHTML=re(100,290,120,54,'#8c6a42','none',6)+re(118,190,84,110,'#22211a','none',14)+tk+`<path d="M${O}L${P(118,g)}" stroke="#c8201c" stroke-width="3" stroke-dasharray="7 6"/><path d="M${O}L${P(108,a)}" stroke="#1f7a86" stroke-width="22" stroke-linecap="round"/>`+ci(...P(108,a).split(' '),13,'#fff6d6',ink,3)+ci(...O,15,'#d5d8da',ink,3)
   +`<text x="160" y="366" text-anchor="middle" font-size="16" fill="var(--onsign)">모터 전압 ${mi(q[2],1)}V</text>`
   +re(X(0),40,280,260,'#fffdf4','none')+[0,30,60,90,120,150].map(v=>`<path d="M${X(0)} ${Y(v)}h280" stroke="${v===90?'#c8201c':'#e4e0cf'}" stroke-width="${v===90?2:1}" ${v===90?'stroke-dasharray="7 6"':''}/><text x="${X(0)-8}" y="${Y(v)+5}" text-anchor="end" font-size="14" fill="var(--onsign)">${v}</text>`).join('')
   +pa(plot(log,1,X,Y,0,165,8),'#9cc7cd',2.5)+pa(plot(log.slice(0,Math.round(t/.001)+1),1,X,Y,0,165,8),'#1f7a86',4)+ci(X(t).toFixed(1),Y(Math.min(165,A)).toFixed(1),7,'#1f7a86')
   +`<text x="${X(0)}" y="28" font-size="16" font-weight="700" fill="var(--onsign)">팔의 각도 (°)</text>`+[0,.5,1,1.5,2].map(v=>`<text x="${X(v)}" y="322" text-anchor="middle" font-size="14" fill="var(--onsign)">${v}</text>`).join('')+`<text x="625" y="344" text-anchor="end" font-size="14" fill="var(--onsign)">시간 (초)</text>`};
const tick=n=>{id=0;if(!on||!vis)return;t+=Math.min(.05,(n-last)/1000);if(t>T+.5)t=0;last=n;draw();id=requestAnimationFrame(tick)},go=()=>{if(on&&vis&&!id){last=performance.now();id=requestAnimationFrame(tick)}},set=v=>{on=v;$('hb').textContent=v?'멈춤':'반복 시작';$('hb').setAttribute('aria-pressed',v);go()};
bind('hP hD',()=>{log=CT.arm({kp:R('hP'),kd:R('hD'),T});const m=CT.mark(log);$('hsay').textContent=`목표는 90°입니다. ${m.over>1?`${m.over.toFixed(0)}% 지나친 뒤 돌아옵니다.`:'지나치지 않고 멈춥니다.'} ${m.set===null?'2.4초 안에 목표의 ±2% 안에 머물지 못합니다.':`${m.set.toFixed(2)}초 뒤부터 목표의 ±2% 안에 머뭅니다.`} Kd를 올리면 지나침이 줄어듭니다.`;draw()});
new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;go()}).observe($('hs'));$('hb').onclick=()=>set(!on);if(!calm)set(true)}
});

inPage('feedback',()=>{
// ── 개루프와 피드백 ──
bind('fD fG fK',()=>{const d=R('fD'),G=R('fG'),k=R('fK'),T=300,tau=.2,h=.002,o=[],V=(w,fb)=>T/100+(fb?k*(T-w):0);let a=0,b=0;for(let i=0;i<=1000;i++){const t=i*h,l=t>=1?d:0;o.push([t,a,b]);a+=(G*(V(a,0)-l)-a)/tau*h;b+=(G*(V(b,1)-l)-b)/tau*h}
  const wo=G*(3-d),wf=G*(3+k*T-d)/(1+G*k),X=t=>56+t/2*484,Y=v=>366-v/420*150;
  $('fv').innerHTML=tx(14,24,'개루프','start',15,'--soft',700)+box(90,34,96,'목표 → 전압')+arr(30,52,88,52,'var(--soft)')+arr(186,52,296,52,'var(--soft)')+box(298,34,80,'모터')+arr(378,52,470,52,'var(--soft)')+tx(500,57,'속도')+arr(338,8,338,33,'var(--blue)')+tx(348,20,'부하','start',14,'--blue')
   +tx(14,104,'피드백','start',15,'--red',700)+ci(66,132,13,'var(--panel)','var(--ink)')+tx(66,137,'−','middle',17)+arr(20,132,52,132,'var(--red)')+box(120,114,104,'앞먹임 + Kp')+arr(79,132,118,132,'var(--red)')+tx(98,124,'오차','middle',12.5)+arr(224,132,296,132,'var(--red)')+tx(260,124,'전압','middle',12.5)+box(298,114,80,'모터')+arr(378,132,470,132,'var(--red)')+tx(500,137,'속도')+arr(338,88,338,113,'var(--blue)')+tx(348,102,'부하','start',14,'--blue')+pa('M430 132V172H66','var(--red)',2.4)+arr(66,172,66,146,'var(--red)')+tx(248,166,'측정값','middle',13)
   +axes(56,540,216,366,[0,.5,1,1.5,2],[0,100,200,300,400],X,Y,'시간 (초)','회전 속도 (rpm). 1초에 부하가 걸림')+pa(`M56 ${Y(300)}H540`,'var(--blue)',1.6,'stroke-dasharray="7 5"')+pa(plot(o,1,X,Y,0,420,4),'var(--soft)',3)+pa(plot(o,2,X,Y,0,420,4),'var(--red)',3);
  $('ft').textContent=`남은 오차: 개루프 ${mi(T-wo)}rpm, 피드백 ${mi(T-wf,1)}rpm`;$('fd').textContent=`루프 이득은 ${G} × ${k} = ${f1(G*k)}입니다. 피드백의 오차는 ${mi(T-wo)} ÷ (1 + ${f1(G*k)}) = ${mi(T-wf,1)}rpm입니다. ${k?'':'이득이 0이면 두 방법이 같습니다. '}${G!==100?'모터의 특성이 기준과 달라 부하가 없을 때에도 개루프에는 오차가 있습니다.':'이득을 올리면 오차가 줄고 응답도 빨라집니다.'}`});
});

inPage('motor',()=>{
// ── 모터의 응답 ──
bind('mV mJ mT',()=>{const V=R('mV'),J=R('mJ')*1e-4,T=R('mT'),{ks,kd}=CT.tt,net=ks*V-T,w=Math.max(0,net/kd),rpm=w*60/(2*Math.PI),tau=J/(kd*1e-3),end=1.6,X=t=>60+t/end*480,Y=v=>276-v/300*226,o=[];for(let i=0;i<=320;i++){const t=i*end/320;o.push([t,rpm*(1-Math.exp(-t/tau))])}
  $('mv').innerHTML=axes(60,540,50,276,[0,.4,.8,1.2,1.6],[0,50,100,150,200,250,300],X,Y,'시간 (초)','회전 속도 (rpm)')+(rpm?pa(`M60 ${Y(rpm)}H540`,'var(--blue)',1.6,'stroke-dasharray="7 5"')+pa(plot(o,1,X,Y,0,300),'var(--red)',3.5)+(tau<end?pa(`M${X(tau)} 276V${Y(rpm*.632)}H60`,'var(--ink)',1.5,'stroke-dasharray="4 4"')+ci(X(tau),Y(rpm*.632),6,'var(--ink)')+tx(X(tau)+10,Y(rpm*.632)+20,`τ = ${tau.toFixed(2)}초, ${(rpm*.632).toFixed(0)}rpm`,'start',15,'--ink',700):''):tx(300,160,'토크가 부족해 회전하지 못합니다','middle',17,'--red',700));
  $('mt').textContent=rpm?`최종 속도 ${rpm.toFixed(0)}rpm, 시정수 ${tau.toFixed(2)}초`:'회전하지 않습니다';$('md').textContent=`정지 상태의 토크는 13.1 × ${V} = ${f1(ks*V)}N·mm이고, 부하를 빼면 ${mi(net,1)}N·mm가 남습니다. ${rpm?`최종 속도는 ${net.toFixed(1)} ÷ 2.88 = ${w.toFixed(1)}rad/s, 시정수는 ${f1(J*1e4)}×10⁻⁴ ÷ 2.88×10⁻³ = ${tau.toFixed(2)}초입니다.`:'전압을 올리거나 부하를 줄여야 합니다.'}`});
});

inPage('pid',()=>{
// ── PID ──
bind('pP pI pD pL',()=>{const g={kp:R('pP'),ki:R('pI'),kd:R('pD'),load:R('pL'),T:4},o=CT.arm(g),m=CT.mark(o),X=t=>56+t/4*484,Y=v=>214-v*1.2,Z=v=>334-v*10.5,big=o.some(q=>q[1]>146||q[1]<-10);
  $('pv').innerHTML=axes(56,540,34,214,[0,1,2,3,4],[0,30,60,90,120],X,Y,'','팔의 각도 (°)')+pa(`M56 ${Y(90)}H540`,'var(--blue)',1.6,'stroke-dasharray="7 5"')+pa(plot(o,1,X,Y,-10,148,8),'var(--ink)',3.5)
   +axes(56,540,268,400,[],[-6,-3,0,3,6],X,Z,'','모터에 주는 전압 (V)과 세 항')+pa(plot(o,3,X,Z,-6.3,6.3,8),'var(--red)',2.4)+pa(plot(o,4,X,Z,-6.3,6.3,8),'#d98a00',2.4)+pa(plot(o,5,X,Z,-6.3,6.3,8),'var(--blue)',2.4)+pa(plot(o,2,X,Z,-6.3,6.3,8),'var(--ink)',1.4,'stroke-dasharray="5 4"')+tx(536,284,'P','end',15,'--red',700)+`<text x="516" y="284" text-anchor="end" font-size="15" font-weight="700" fill="#d98a00">I</text>`+tx(504,284,'D','end',15,'--blue',700)+tx(486,284,'합계(파선)','end',14);
  $('pt').textContent=`오버슈트 ${m.over.toFixed(0)}%, 4초 뒤의 오차 ${mi(m.err,1)}°`;$('pd').textContent=(g.kp===0&&g.ki===0?'이득이 모두 0이면 부하에 밀려 움직입니다. ':g.ki===0?`적분 항이 없으면 ${f1(g.load)} ÷ ${g.kp||'0'} = ${g.kp?f1(g.load/g.kp):'∞'}°의 오차가 남습니다. `:'적분 항이 부하만큼의 전압을 맡아 오차가 0에 가까워집니다. ')+(m.set===null?'4초 안에 목표의 ±2% 안에 머물지 못합니다.':`${m.set.toFixed(2)}초 뒤부터 목표의 ±2% 안에 머뭅니다.`)+(big?' 각도가 그래프의 범위를 벗어났습니다.':'')});
});

inPage('tuning',()=>{
// ── 이득 조정 ──
{let mode='p';const L=.03,lim=CT.limit(L),draw=()=>{const k=R('tK'),z=CT.zn(lim.Ku,lim.Tu),g=mode==='p'?{kp:k}:mode==='zn'?{kp:z[2][1],ki:z[2][2],kd:z[2][3]}:mode==='soft'?{kp:z[3][1],ki:z[3][2],kd:z[3][3]}:{kp:.3,ki:.05,kd:.04},o=CT.arm({...g,delay:L,dt:.002,T:4,target:10,load:0,lim:6}),X=t=>56+t/4*484,Y=v=>276-(v+5)*7.8,m=CT.mark(o,10);
  $('tK').disabled=mode!=='p';document.querySelectorAll('#tuning [data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode));
  // 진폭의 변화: 목표를 지나는 시각과 극값
  const pk=[];for(let i=2;i<o.length-1;i++)if((o[i][1]-o[i-1][1])*(o[i+1][1]-o[i][1])<=0&&Math.abs(o[i][1]-10)>.02&&(!pk.length||o[i][0]-pk[pk.length-1][0]>.05))pk.push([o[i][0],Math.abs(o[i][1]-10)]);
  $('tv').innerHTML=axes(56,540,42,276,[0,1,2,3,4],[-5,0,5,10,15,20,25],X,Y,'시간 (초)','팔의 각도 (°). 목표는 10°')+pa(`M56 ${Y(10)}H540`,'var(--blue)',1.6,'stroke-dasharray="7 5"')+pa(plot(o,1,X,Y,-5,25,4),'var(--red)',3);
  const n=pk.length,ratio=n>5?(pk[n-1][1]/pk[n-3][1]):0,T=n>5?(pk[n-1][0]-pk[1][0])/(n-2)*2:0;
  if(mode==='p'){const r=k/lim.Ku;$('tt').textContent=r>1.03?'진동이 점점 커집니다':r>.97?`진동이 계속됩니다. 주기 ${T.toFixed(2)}초`:n>5?`진동하며 줄어듭니다. 주기 ${T.toFixed(2)}초`:'진동이 거의 없습니다';$('td').textContent=r>1.03?'한계 이득을 넘었습니다. 전압이 ±6V에서 제한되면 진폭도 일정한 값에서 멈춥니다. 실제 장치에서는 이런 상태가 되지 않게 바로 정지합니다.':r>.97?`이 값이 한계 이득 Ku입니다. 아래의 계산기에 이 이득과 측정한 주기를 입력합니다.`:`오버슈트는 ${m.over.toFixed(0)}%입니다. 이득을 더 올려 진폭이 줄지 않는 값을 찾습니다.`}
  else{$('tt').textContent=`오버슈트 ${m.over.toFixed(0)}%, ${m.set===null?'4초 안에 정착하지 않음':m.set.toFixed(2)+'초에 정착'}`;$('td').textContent=`Kp ${f1(g.kp)}, Ki ${f1(g.ki)}, Kd ${f1(g.kd)}입니다. ${mode==='hand'?'표의 값에서 Ki를 크게 내리고 Kd를 올렸습니다. 목표를 바꿀 때의 지나침이 가장 작고, 외란을 없애는 데에는 시간이 더 걸립니다.':`한계 이득 ${f1(lim.Ku)}, 한계 주기 ${f1(lim.Tu)}초에서 계산한 값입니다. ${mode==='zn'?'외란을 빨리 없애지만 목표를 바꾸면 크게 지나칩니다.':'이득을 낮춰 지나침을 줄였습니다.'}`}`}};
document.querySelectorAll('#tuning [data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});$('tK').oninput=draw;draw();
const tab=()=>{const K=Math.max(1e-6,+$('uK').value||0),T=Math.max(1e-6,+$('uT').value||0);$('ut').innerHTML=CT.zn(K,T).map(([n,p,i,d])=>`<tr><td>${n}</td>${[p,i,d].map(v=>`<td>${v?f1(v):'−'}</td>`).join('')}</tr>`).join('')};$('uK').oninput=$('uT').oninput=tab;tab()}
});

inPage('stability',()=>{
// ── 안정성 ──
bind('sK sL sT',()=>{const k=R('sK'),d=R('sL')/1000,ts=R('sT')/1000,L=d+ts/2,{w,pm}=CT.margin(k,L),lim=CT.limit(L),X=v=>60+(Math.log10(v))/2*480,G=v=>20*Math.log10(k*CT.K/(v*Math.hypot(1,v*CT.tau))),Ph=v=>-90-(Math.atan(v*CT.tau)+v*L)*180/Math.PI,Y=g=>92-g*1.6,Z=p=>150+(-90-p)*.62,line=(f,lo,hi)=>{let s='';for(let i=0;i<=160;i++){const v=10**(i/80),y=f(v);if(y>=lo&&y<=hi)s+=(s?'L':'M')+X(v).toFixed(1)+' '+y.toFixed(1)}return s};
  const o=CT.arm({kp:k,delay:d,dt:ts,T:4,target:10,lim:1e9}),Xt=t=>60+t/4*480,Yt=v=>420-(v+5)*3.6,wc=Math.max(1,Math.min(100,w));
  $('sv').innerHTML=[1,2,5,10,20,50,100].map(v=>pa(`M${X(v)} 34V262`,'var(--line)',1)+tx(X(v),279,v,v===100?'end':'middle',13,'--soft')).join('')+[20,0,-20].map(v=>pa(`M60 ${Y(v)}H540`,v?'var(--line)':'var(--ink)',1)+tx(53,Y(v)+5,mi(v),'end',13,'--soft')).join('')+[-90,-180,-270].map(v=>pa(`M60 ${Z(v)}H540`,v===-180?'var(--blue)':'var(--line)',v===-180?1.8:1,v===-180?'stroke-dasharray="7 5"':'')+tx(53,Z(v)+5,mi(v)+'°','end',13,'--soft')).join('')
   +pa(line(v=>Y(G(v)),34,136),'var(--red)',3)+pa(line(v=>Z(Ph(v)),146,262),'light-dark(#1f7a86,#3fa3b0)',3)+tx(66,28,'이득 (dB)','start',14,'--red')+tx(536,164,'위상','end',14)+tx(540,297,'진동수 (rad/s)','end',13,'--soft')
   +pa(`M${X(wc)} ${Y(0)}V${Math.min(262,Z(Ph(wc)))}`,'var(--ink)',1.4,'stroke-dasharray="4 4"')+ci(X(wc),Y(0),5,'var(--red)')+pa(`M${X(wc)} ${Math.min(262,Z(Ph(wc)))}V${Z(-180)}`,pm>0?'#2e8b3d':'var(--red)',6)
   +axes(60,540,316,420,[0,1,2,3,4],[-5,5,15,25].slice(1,3).concat(-5,25),Xt,Yt,'시간 (초)','각도의 응답 (°). 목표는 10°')+pa(`M60 ${Yt(10)}H540`,'var(--blue)',1.6,'stroke-dasharray="7 5"')+pa(plot(o,1,Xt,Yt,-5,25,4),'var(--red)',2.6);
  $('st').textContent=`위상 여유 ${mi(pm)}°${pm<=0?': 불안정':pm<30?': 진동이 오래 남음':pm<45?': 여유가 작음':': 안정'}`;$('sd').textContent=`이득이 1이 되는 진동수는 ${w.toFixed(1)}rad/s입니다. 전체 지연은 ${f1(d*1000)} + ${f1(ts*1000)} ÷ 2 = ${f1(L*1000)}ms이고, 여기서 위상이 ${(w*L*180/Math.PI).toFixed(0)}° 늦어집니다. 이 지연에서 한계 이득은 ${L>1e-4?f1(lim.Ku):'매우 큰 값'}입니다.`});
});

inPage('fusion',()=>{
// ── 센서 융합 ──
bind('uA uB uN',()=>{const tc=10**+$('uA').value,b=R('uB'),n=R('uN'),q=CT.fuse({tc,bias:b,shake:n}),X=t=>52+t/20*490,Y=v=>170-v*3.7;$('uA').parentNode.querySelector('b').textContent=f1(tc,2)+'초';
  $('uv').innerHTML=axes(52,542,34,318,[0,5,10,15,20],[-30,-20,-10,0,10,20,30],X,Y,'시간 (초)','기울기 (°)')+pa(plot(q.o,2,X,Y,-39,36,3),'light-dark(#9bb6d8,#4d6a92)',1.2)+pa(plot(q.o,3,X,Y,-39,36,8),'#d98a00',2.6)+pa(plot(q.o,1,X,Y,-39,36,8),'var(--ink)',3)+pa(plot(q.o,4,X,Y,-39,36,4),'var(--red)',2.2);
  $('uo').textContent=`융합한 기울기의 오차 ${q.mix.toFixed(1)}°`;$('ud').textContent=`20초 동안의 제곱평균제곱근 오차입니다. 가속도 센서만 쓰면 ${q.acc.toFixed(1)}°, 자이로만 쓰면 ${q.gyro.toFixed(1)}°입니다. a = ${q.a.toFixed(4)}이고, 영점 오차가 만드는 오차의 최종값은 ${b} × ${f1(tc,2)} = ${f1(b*tc,2)}°입니다. ${tc>3?'시정수가 길어 영점 오차가 크게 남습니다.':tc<.1?'시정수가 짧아 가속도 센서의 진동이 그대로 나타납니다.':'두 센서의 오차가 모두 줄어드는 범위입니다.'}`});
});
}
