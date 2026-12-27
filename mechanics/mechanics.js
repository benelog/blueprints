// 기계 기초의 직접 조작하는 실험. 기어 윤곽은 mech3d.js와 mechdraw.js의 함수를 쓰고, 3D 라이브러리는 쓰지 않는다
{
const g0=9.81,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const line=(f,n,x0,x1)=>'M'+Array.from({length:n+1},(_,i)=>`${(x0+(x1-x0)*i/n).toFixed(1)} ${f(i/n).toFixed(1)}`).join('L');
const tx=(x,y,s,a='middle',z=16,c='--ink',w=400)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="var(${c})">${s}</text>`;
const pa=(d,c='var(--ink)',w=2,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
const poly=(p,f,s='var(--ink)',w=2)=>`<path d="M${p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}z" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
const re=(x,y,w,h,f,s='var(--ink)',r=0,k=2)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const ci=(x,y,r,f,s='none',k=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
// (a,b)에서 (c,d)로 향하는 화살표
const arr=(a,b,c,d,col='var(--red)',w=4)=>{const l=Math.hypot(c-a,d-b);if(l<3)return'';const x=(c-a)/l,y=(d-b)/l,h=Math.min(14,l*.6),q=h*.5;return pa(`M${a} ${b}L${c-x*h*.8} ${d-y*h*.8}`,col,w)+`<path d="M${c} ${d}L${c-x*h-y*q} ${d-y*h+x*q}L${c-x*h+y*q} ${d-y*h-x*q}z" fill="${col}"/>`};
const f1=(v,n=3)=>String(+(+v).toPrecision(n)),D2R=Math.PI/180;
const nice=v=>{const p=10**Math.floor(Math.log10(v)),m=v/p;return(m<=1?1:m<=2?2:m<=5?5:10)*p};
// 입력값을 읽고 이름표에 현재 값을 표시한다
const R=id=>{const e=$(id),b=e.parentNode.querySelector('b');if(b)b.textContent=(+e.value)+(e.dataset.u||'');return +e.value};
const bind=(ids,f)=>{ids.split(' ').forEach(i=>$(i).oninput=f);f()};
// 화면에 보이는 동안에만 돌아가는 움직임
const loop=(svg,btn,names,step,auto=!calm)=>{let on=false,vis=false,id=0,last=0;
  const tick=t=>{id=0;if(!on||!vis)return;step(Math.min(.05,(t-last)/1000));last=t;id=requestAnimationFrame(tick)};
  const go=()=>{if(on&&vis&&!id){last=performance.now();id=requestAnimationFrame(tick)}};
  const set=v=>{on=v;btn.textContent=names[+v];btn.setAttribute('aria-pressed',v);go()};
  new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;go()}).observe(svg);btn.onclick=()=>set(!on);set(auto);return set};

inPage('hs',()=>{
// ── 첫 화면: 기어, 크랭크, 슬라이더 ──
{const s=7,A=[72,190],B=[219,190],cr=60,rod=200,ink='#17160f';
const draw=()=>{const t=+$('hT').value,a=-t*TAU,b=meshAngle(12,30,0,a),px=B[0]+Math.cos(b)*cr,py=B[1]-Math.sin(b)*cr,x=px+Math.sqrt(rod*rod-(py-B[1])**2),T=(z,c,r,f)=>`<g transform="translate(${c}) rotate(${(-r/D2R).toFixed(2)})"><path d="${gearPath(1,z,s)}" fill="${f}"/>${z>20?[0,1,2,3,4].map(i=>ci((Math.cos(i*TAU/5+.63)*58).toFixed(1),(Math.sin(i*TAU/5+.63)*58).toFixed(1),17,'#a9701c')).join(''):''}</g>`;
  $('hs').innerHTML=re(24,318,592,26,'#8c6a42','none',4)+re(56,190,32,130,'#e3c794','none',4)+re(199,190,40,130,'#e3c794','none',4)
    +re(352,222,214,16,'#a9aaa6','none',3)+re(352,142,214,16,'#a9aaa6','none',3)+re(496,238,18,80,'#e3c794','none')+re(544,238,18,80,'#e3c794','none')
    +T(30,B,b,'#c98a2d')+T(12,A,a,'#1f7a86')+re(x-38,160,76,60,'#1f7a86','none',6)+re(x+38,182,46,16,'#155963','none',3)
    +pa(`M${B}L${px} ${py}`,'#7c4a10',18,'stroke-linecap="round"')+pa(`M${px} ${py}L${x} ${B[1]}`,'#c8201c',14,'stroke-linecap="round"')+[A,B,[px,py],[x,B[1]]].map(([u,v])=>ci(u,v,8,'#e6e7e8',ink,3)).join('')
    +[[72,118,'입력 축'],[219,66,'기어: 토크 2.5배'],[459,124,'크랭크와 연결봉']].map(([u,v,n])=>`<text x="${u}" y="${v}" text-anchor="middle" font-size="18" font-weight="700" fill="var(--onsign)">${n}</text>`).join('')
    +`<path d="M359 280H479" stroke="var(--onsign)" stroke-width="2"/><path d="M359 272v16M479 272v16" stroke="var(--onsign)" stroke-width="2"/><path d="M${x} 262l-8-14h16z" fill="#c8201c" transform="translate(0 6)"/>`+`<text x="419" y="306" text-anchor="middle" font-size="17" fill="var(--onsign)">왕복 60mm</text>`;
  const pos=(x-B[0]-(rod-cr))/2;$('hTo').textContent=t.toFixed(1)+'바퀴';$('hsay').textContent=`작은 기어(12T)가 ${t.toFixed(1)}바퀴 돌면 큰 기어(30T)는 ${(t*.4).toFixed(2)}바퀴 돕니다. 슬라이더는 왼쪽 끝에서 ${pos.toFixed(0)}mm 위치에 있습니다.`};
$('hT').oninput=()=>{run(false);draw()};draw();
const run=loop($('hs'),$('hb'),['회전 시작','회전 멈추기'],dt=>{$('hT').value=(+$('hT').value+dt*.35)%5;draw()})}
});

inPage('force',()=>{
// ── 지레 ──
bind('fM fA fB',()=>{const m=R('fM'),a=R('fA'),b=R('fB'),W=m*g0,F=W*a/b,k=5.2,X=205,y=130,q=88/Math.max(W,F),xa=X-a*k,xb=X+b*k,s=24+m*3.4;
  $('fv').innerHTML=poly([[X,y+8],[X-15,y+44],[X+15,y+44]],'var(--sign)')+pa(`M${X-60} ${y+44}H${X+60}`,'var(--ink)',3)+re(X-31*k,y-6,(31+61)*k,13,'light-dark(#d9b57c,#7d6136)')
    +re(xa-s/2,y-6-s,s,s,'var(--panel)')+tx(xa,y-14-s,m+'kg')+arr(xa,y+8,xa,y+8+W*q)+arr(xb,y-8-F*q,xb,y-8,'var(--blue)')
    +tx(xa<100?xa+12:xa-10,y+Math.max(30,W*q+2),f1(W)+'N',xa<100?'start':'end',17,'--red',700)+tx(Math.min(xb,500),y-16-F*q,f1(F)+'N','middle',17,'--blue',700)
    +pa(`M${xa} 246V262M${X} 246V262M${xb} 246V262M${xa} 254H${xb}`,'var(--soft)',1.5)+tx((xa+X)/2,280,a+'cm','middle',15)+tx((xb+X)/2,280,b+'cm','middle',15);
  $('ft').textContent=`손의 힘 ${f1(W)}N × ${a} ÷ ${b} = ${f1(F)}N`;
  $('fd').textContent=`양쪽 토크는 각각 ${f1(W*a/100)}N·m로 같습니다. 짐을 1cm 올리려면 손은 ${f1(b/a)}cm 내려야 합니다. 받침점은 ${f1(W+F)}N을 받칩니다. 지레의 무게는 무시했습니다.`});
});

inPage('energy',()=>{
// ── 스프링 에너지 ──
bind('eK eX eM eE',()=>{const k=R('eK'),x=R('eX')/100,m=R('eM')/1000,e=R('eE')/100,E=k*x*x/2,K=E*e,v=Math.sqrt(2*K/m),h=K/(m*g0),F=k*x,x0=150,x1=x0+x*100*13,n=9;
  let z=`M30 62H46`;for(let i=0;i<n*2;i++)z+=`L${(46+(x1-20-46)*(i+.5)/(n*2)).toFixed(1)} ${i%2?80:44}`;z+=`L${x1-20} 62H${x1}`;
  const w=48+m*50,gx=60,gy=286,gw=200,gh=130,Y=E<=0?0:140/E;
  $('ev').innerHTML=re(16,28,14,74,'var(--soft)','none')+pa('M16 102H545','var(--ink)',3)+pa(z,'var(--red)',3)+re(x1,40,w,44,'light-dark(#1f7a86,#3fa3b0)','none',6)+ci(x1+14,90,11,'var(--ink)')+ci(x1+w-14,90,11,'var(--ink)')
    +pa(`M${x0} 108v14M${x1} 108v14M${x0} 115H${x1}`,'var(--blue)',1.8)+tx(x1+10,122,f1(x*100)+'cm','start',15,'--blue')
    +pa(`M${gx} ${gy-gh-12}V${gy}H${gx+gw+14}`)+poly([[gx,gy],[gx+gw*x/.2,gy],[gx+gw*x/.2,gy-gh*F/60]],'light-dark(#f3b8b2,#6e2b26)','var(--red)',2.5)+tx(gx+4,150,`힘 ${f1(F)}N`,'start',15)+tx(gx+gw+14,gy+20,'당긴 길이','end',15)+tx(gx-6,gy+20,'0','end',14)
    +[['저장',E,'var(--red)'],['운동',K,'light-dark(#1f7a86,#3fa3b0)'],['손실',E-K,'var(--soft)']].map(([s,q,c],i)=>re(340+i*70,gy-Math.max(1,q*Y*.86),46,Math.max(1,q*Y*.86),c,'none')+tx(363+i*70,gy+20,s,'middle',15)+tx(363+i*70,gy-q*Y*.86-7,f1(q,2)+'J','middle',14)).join('')+pa(`M330 ${gy}H540`);
  $('et').textContent=`½ × ${k} × ${f1(x)}² = ${f1(E)}J`;
  $('ed').textContent=`운동 에너지 ${f1(K)}J이 되어 속도는 ${f1(v)}m/s입니다. 같은 에너지로 수레를 ${f1(h*100)}cm 높이까지 올릴 수 있습니다. 당긴 길이를 2배로 하면 저장되는 에너지는 4배입니다.`});
});

inPage('motion',()=>{
// ── 포물선 ──
bind('pV pA pH',()=>{const v=R('pV'),A=R('pA')*D2R,h=R('pH'),vx=v*Math.cos(A),vy=v*Math.sin(A),T=(vy+Math.sqrt(vy*vy+2*g0*h))/g0,L=vx*T,H=h+vy*vy/(2*g0),k=Math.min(470/L,205/H),X=x=>50+x*k,Y=y=>254-y*k,P=t=>[X(vx*t),Y(h+vy*t-g0*t*t/2)];
  const sx=nice(490/k/5),sy=nice(225/k/3);let s='';
  for(let i=1;i*sx*k<=490;i++)s+=pa(`M${X(i*sx)} 254V24`,'var(--line)',1)+(X(i*sx)<505?tx(X(i*sx),273,f1(i*sx),'middle',14,'--soft'):'');for(let i=1;i*sy*k<=228;i++)s+=pa(`M50 ${Y(i*sy)}H545`,'var(--line)',1)+tx(43,Y(i*sy)+5,f1(i*sy),'end',14,'--soft');
  s+=pa('M50 254H545','var(--ink)',3)+tx(546,273,'m','end',14,'--soft')+tx(50,273,'0','middle',14,'--soft')+(h>0?re(38,Y(h),12,h*k,'light-dark(#d9b57c,#7d6136)','none'):'')
    +pa('M'+Array.from({length:61},(_,i)=>P(T*i/60).map(q=>q.toFixed(1)).join(' ')).join('L'),'var(--red)',3);
  for(let t=0;t<T;t+=.1){const[x,y]=P(t);s+=ci(x.toFixed(1),y.toFixed(1),5,'var(--ink)')}s+=ci(X(L),254,7,'var(--red)')+arr(...P(0),P(0)[0]+Math.cos(A)*62,P(0)[1]-Math.sin(A)*62,'var(--blue)');
  $('pv').innerHTML=s;$('pt').textContent=`도달 거리 ${L.toFixed(2)}m`;
  const best=Math.atan(v/Math.sqrt(v*v+2*g0*h)),Lb=v*Math.sqrt(v*v+2*g0*h)/g0;
  $('pd').textContent=`${T.toFixed(2)}초 동안 날아가고 가장 높은 곳은 ${H.toFixed(2)}m입니다. 이 속도와 높이에서는 ${Math.round(best/D2R)}°로 던질 때 ${Lb.toFixed(2)}m로 가장 멀리 갑니다. 공기 저항은 무시했습니다.`});
});

inPage('friction',()=>{
// ── 마찰각 ──
bind('rA rU',()=>{const A=R('rA')*D2R,u=R('rU'),S=g0*Math.sin(A),N=g0*Math.cos(A),M=u*N,slip=S>M+1e-9,uk=.8*u,a=slip?g0*(Math.sin(A)-uk*Math.cos(A)):0,fr=slip?uk*N:S,c=Math.cos(A),s=Math.sin(A),k=8.6,O=[90,268],P=(l,n)=>[O[0]+l*c-n*s,O[1]-l*s-n*c],Q=P(190,30),B=l=>[P(190+l,0),P(190+l,60)];
  const [b0,b1]=B(-40),[b2,b3]=B(40),V=(l,n)=>[Q[0]+l*c-n*s,Q[1]-l*s-n*c],n1=V(0,N*k),w1=[Q[0],Q[1]+g0*k],f=V(fr*k+0,-30),f0=V(0,-30),s1=V(-S*k,0);
  $('rv').innerHTML=poly([O,P(330,0),[P(330,0)[0],O[1]]],'light-dark(#e6d3ad,#4d4128)')+pa(`M40 ${O[1]}H540`,'var(--ink)',3)+poly([b0,b1,b3,b2],'var(--panel)')
    +arr(...Q,...w1,'var(--ink)')+arr(...Q,...n1,'var(--soft)')+arr(...Q,...s1,'var(--red)',5)+arr(...f0,...f,'var(--blue)',5)+ci(...Q,5,'var(--ink)')
    +(A>.08?pa(`M${O[0]+56} ${O[1]}A56 56 0 0 0 ${O[0]+56*c} ${O[1]-56*s}`,'var(--ink)',1.6):'')+tx(O[0]-8,O[1]-10,$('rA').value+'°','end',16)
    +tx(16,26,'빨강: 경사면 아래로 당기는 힘','start',15,'--red')+tx(16,47,'파랑: 마찰력','start',15,'--blue')+tx(w1[0]+10,w1[1],'무게','start',15)+tx(n1[0]-10,n1[1]+4,'수직 항력','end',15,'--soft');
  $('rt').textContent=slip?`미끄러집니다. 가속도 ${f1(a)}m/s²`:'정지해 있습니다.';
  $('rd').textContent=`아래로 당기는 힘은 ${S.toFixed(2)}N이고, 정지 마찰력의 최댓값은 ${M.toFixed(2)}N입니다. 이 마찰 계수의 마찰각은 ${(Math.atan(u)/D2R).toFixed(1)}°입니다.`});
});

inPage('gear',()=>{
// ── 기어 ──
{let a=0;const s=6.4,C=()=>{const z1=+$('g1').value,z2=+$('g2').value,d=(z1+z2)*s/2,x=280-(z1+z2+2)*s/2+(z1+2)*s/2-s/2;return[z1,z2,x,x+d]};
const turn=()=>{const[z1,z2,x1,x2]=C();$('gA').setAttribute('transform',`translate(${x1} 150) rotate(${-a/D2R})`);$('gB').setAttribute('transform',`translate(${x2} 150) rotate(${-meshAngle(z1,z2,0,a)/D2R})`)};
bind('g1 g2',()=>{R('g1');R('g2');const[z1,z2,x1,x2]=C(),i=z2/z1,one=(id,z,f)=>{const r=z*s/2;return`<g id="${id}"><path d="${gearPath(1,z,s)}" fill="${f}" stroke="var(--ink)" stroke-width="1.5"/><circle r="${r}" fill="none" stroke="var(--red)" stroke-width="1.3" stroke-dasharray="10 4 2 4"/><circle r="8" fill="var(--board)" stroke="var(--ink)" stroke-width="2"/><circle cx="${r*.68}" r="5.5" fill="var(--ink)"/></g>`};
  $('gv').innerHTML=one('gA',z1,'light-dark(#7fc0c8,#2a6a73)')+one('gB',z2,'light-dark(#f0c069,#80581a)')+tx(12,24,'입력 '+z1+'T','start',16,'--ink',700)+tx(548,24,'출력 '+z2+'T','end',16,'--ink',700);turn();
  $('gt').textContent=`감속비 ${z2} ÷ ${z1} = ${f1(i)}`;$('gd').textContent=`출력은 ${f1(60/i)}rpm, ${f1(.1*i)}N·m입니다. ${i>1?'속도가 줄고 토크가 늘어납니다.':i<1?'속도가 늘고 토크가 줄어듭니다.':'속도와 토크가 그대로이고 방향만 반대입니다.'} 모듈이 2이면 축 간격은 ${z1+z2}mm입니다.`});
loop($('gv'),$('gb'),['회전 시작','회전 멈추기'],dt=>{a+=dt*TAU/5;turn()})}
});

inPage('linkage',()=>{
// ── 캠 ──
const CAM=[['단현 운동 캠',u=>(1-Math.cos(u*TAU))/2,'한 바퀴에 한 번 부드럽게 올라갔다 내려옵니다. 속도가 갑자기 변하지 않아 충격이 작습니다.'],
  ['정지 구간이 있는 캠',u=>u<1/3?(1-Math.cos(u*3*Math.PI))/2:u<1/2?1:u<5/6?(1+Math.cos((u-.5)*3*Math.PI))/2:0,'120° 동안 올라가고, 60° 동안 위에서 머물고, 120° 동안 내려와 60° 동안 아래에서 머뭅니다.'],
  ['달팽이 캠',u=>u>=1?0:u,'일정한 속도로 올라간 뒤 한 번에 떨어집니다. 거꾸로 돌리면 수직면에 걸리므로 한 방향으로만 돌립니다.']];
bind('cT cL cA',()=>{const[n,f,say]=CAM[$('cT').value],L=R('cL'),A=R('cA')/360,k=2.3,rb=20,O=[145,206],r=u=>(rb+L*f(u))*k,now=L*f(A%1),y=O[1]-(rb+now)*k,pr=[];
  for(let i=0;i<=360;i++){const u=i/360,t=Math.PI/2+(u-A)*TAU,q=i===360&&$('cT').value==='2'?(rb+L)*k:r(u%1);pr.push([O[0]+Math.cos(t)*q,O[1]-Math.sin(t)*q])}
  let mx=0;for(let i=1;i<359;i++){const u=i/360,d=(f(u+1e-4)-f(u-1e-4))/2e-4/TAU*L;mx=Math.max(mx,Math.atan(Math.abs(d)/(rb+L*f(u))))}
  const gx=300,gw=236,gy=262,gk=6,Y=v=>gy-v*gk;
  $('cv').innerHTML=re(O[0]-34,68,22,24,'var(--soft)','none')+re(O[0]+12,68,22,24,'var(--soft)','none')+poly(pr,'light-dark(#f0c069,#80581a)')+pa(`M${O[0]-rb*k} ${O[1]}a${rb*k} ${rb*k} 0 1 0 ${rb*k*2} 0a${rb*k} ${rb*k} 0 1 0 ${-rb*k*2} 0`,'var(--red)',1.3,'stroke-dasharray="10 4 2 4"')
    +poly([[O[0],y],[O[0]-9,y-16],[O[0]-9,y-96],[O[0]+9,y-96],[O[0]+9,y-16]],'light-dark(#7fc0c8,#2a6a73)')+ci(...O,8,'var(--board)','var(--ink)')+pa(`M${O[0]-22} ${O[1]+6}A23 23 0 0 1 ${O[0]+16} ${O[1]-17}`,'var(--ink)',2)+`<path d="M${O[0]+23} ${O[1]-9}l-12 -2 7 -9z" fill="var(--ink)"/>`
    +pa(`M${gx} 96V${gy}H${gx+gw}`)+[90,180,270,360].map(d=>pa(`M${gx+gw*d/360} ${gy}v6`,'var(--ink)',1.5)+tx(gx+gw*d/360,gy+22,d+'°','middle',14)).join('')+pa(`M${gx} ${Y(L)}H${gx+gw}`,'var(--line)',1.5,'stroke-dasharray="5 5"')+tx(gx,84,'종동절의 높이 (mm)','start',15)+tx(gx-6,Y(L)+5,L,'end',14)+tx(gx-6,gy+5,'0','end',14)
    +pa(line(u=>Y(L*f(u)),360,gx,gx+gw),'var(--red)',3)+pa(`M${gx+gw*A} ${gy}V${Y(now)}`,'var(--blue)',1.6,'stroke-dasharray="4 4"')+ci(gx+gw*A,Y(now),6,'var(--blue)');
  $('ct').textContent=`${$('cA').value}°에서 높이 ${now.toFixed(1)}mm`;const p=mx/D2R;
  $('cd').textContent=`${say} 올라가는 구간의 최대 압력각은 ${p.toFixed(0)}°입니다. ${p>30?'30°를 넘으므로 기초원을 키우거나 이동 거리를 줄입니다.':'권장 범위 안입니다.'} 기초원의 반지름은 20mm이고, 끝이 뾰족한 종동절로 계산했습니다.`});

// ── 4절 링크 ──
bind('kA kB kC kT',()=>{const a=R('kA'),b=R('kB'),c=R('kC'),t=R('kT')*D2R,d=100,k=1.8,O=[170,240],X=p=>[O[0]+p[0]*k,O[1]-p[1]*k];
  const at=t=>{const B=[a*Math.cos(t),a*Math.sin(t)],f=Math.hypot(d-B[0],B[1]);if(f>b+c||f<Math.abs(b-c))return{B};const u=[(d-B[0])/f,-B[1]/f],m=(b*b-c*c+f*f)/(2*f),h=Math.sqrt(Math.max(0,b*b-m*m)),C=[B[0]+u[0]*m-u[1]*h,B[1]+u[1]*m+u[0]*h];return{B,C,r:Math.atan2(C[1],C[0]-d)}};
  let ok=0,lo=1e9,hi=-1e9,prev=null,p1='',p2='',pen=false;for(let i=0;i<=360;i++){const q=at(i*D2R);if(!q.C){pen=false;prev=null;continue}ok++;let r=q.r;if(prev!==null){while(r-prev>Math.PI)r-=TAU;while(r-prev<-Math.PI)r+=TAU}else if(r<-Math.PI/2)r+=TAU;prev=r;lo=Math.min(lo,r);hi=Math.max(hi,r);const e=X(q.C),m=X([(q.B[0]+q.C[0])/2,(q.B[1]+q.C[1])/2]);p1+=(pen?'L':'M')+e.map(v=>v.toFixed(1)).join(' ');p2+=(pen?'L':'M')+m.map(v=>v.toFixed(1)).join(' ');pen=true}
  const q=at(t),full=ok===361,B=X(q.B),A=X([0,0]),D=X([d,0]),l=[a,b,c,d].sort((x,y)=>x-y),bar=(p,r,col,w=11)=>pa(`M${p}L${r}`,col,w,'stroke-linecap="round"'),lab=(p,r,s)=>tx((p[0]+r[0])/2,(p[1]+r[1])/2-12,s,'middle',15);
  let s=pa(`M${A[0]-26} ${A[1]+22}H${A[0]+26}M${D[0]-26} ${D[1]+22}H${D[0]+26}`,'var(--ink)',3)+poly([A,[A[0]-16,A[1]+22],[A[0]+16,A[1]+22]],'var(--panel)')+poly([D,[D[0]-16,D[1]+22],[D[0]+16,D[1]+22]],'var(--panel)')+pa(`M${A}L${D}`,'var(--soft)',2,'stroke-dasharray="7 5"')
    +`<circle cx="${A[0]}" cy="${A[1]}" r="${a*k}" fill="none" stroke="var(--line)" stroke-width="2"/>`+(p1?pa(p1,'var(--line)',4)+pa(p2,'var(--blue)',2,'stroke-dasharray="6 4"'):'')+bar(A,B,'var(--red)');
  if(q.C){const C=X(q.C);s+=bar(B,C,'light-dark(#c98a2d,#d79a3c)')+bar(D,C,'light-dark(#1f7a86,#3fa3b0)')+ci((B[0]+C[0])/2,(B[1]+C[1])/2,5,'var(--blue)')+ci(...C,6,'var(--board)','var(--ink)')}
  else{const f=Math.hypot(D[0]-B[0],D[1]-B[1])||1,e=[(D[0]-B[0])/f,(D[1]-B[1])/f];s+=`<g opacity=".45">${bar(B,[B[0]+e[0]*b*k,B[1]+e[1]*b*k],'#c98a2d')+bar(D,[D[0]-e[0]*c*k,D[1]-e[1]*c*k],'#1f7a86')}</g>`}
  s+=[A,B,D].map(p=>ci(...p,6,'var(--board)','var(--ink)')).join('')+tx(14,24,'빨강 크랭크, 노랑 커플러, 청록 로커','start',15)+tx(14,45,'파란 파선: 커플러 가운데 점의 궤적','start',15,'--blue')+tx((A[0]+D[0])/2,A[1]+46,'고정 링크 100mm','middle',15,'--soft');$('kv').innerHTML=s;
  $('kt').textContent=full?`크랭크가 한 바퀴 회전합니다. 로커의 흔들림 ${((hi-lo)/D2R).toFixed(0)}°`:ok?'크랭크가 한 바퀴를 돌지 못합니다.':'이 길이로는 링크를 연결할 수 없습니다.';
  $('kd').textContent=(q.C?'':'지금 각도에서는 커플러와 로커가 서로 닿지 않습니다. ')+`가장 짧은 막대와 가장 긴 막대의 합은 ${l[0]+l[3]}mm, 나머지 두 막대의 합은 ${l[1]+l[2]}mm입니다. ${l[0]+l[3]>l[1]+l[2]?'그라스호프 조건을 만족하지 않습니다.':a===l[0]?'그라스호프 조건을 만족하고 크랭크가 가장 짧습니다.':'그라스호프 조건은 만족하지만 크랭크가 가장 짧은 막대는 아닙니다.'}`});
});

inPage('bearing',()=>{
// ── 베어링 ──
const BR=[['합판 구멍',.3],['황동 부싱',.1],['PTFE 부싱',.08],['볼 베어링',.0015]];
bind('bT bF bD bN',()=>{const i=+$('bT').value,F=R('bF'),d=R('bD'),n=R('bN'),T=q=>q*F*d/2,t=T(BR[i][1]),P=t/1000*n*TAU/60,O=[125,160],r=d*4.6,X=v=>268+(Math.log10(v)+3)/6*262;let s=re(20,55,210,210,'light-dark(#e6d3ad,#4d4128)');
  if(i===3){const ro=r+40,rm=r+20;s+=ci(...O,ro,'light-dark(#c9ced2,#6b7075)','var(--ink)')+ci(...O,ro-10,'var(--board)','var(--ink)')+ci(...O,r+10,'light-dark(#c9ced2,#6b7075)','var(--ink)');const m=Math.min(12,Math.floor(TAU*rm/24));for(let j=0;j<m;j++)s+=ci((O[0]+Math.cos(j*TAU/m)*rm).toFixed(1),(O[1]+Math.sin(j*TAU/m)*rm).toFixed(1),9.5,'light-dark(#eef0f2,#aab0b5)','var(--ink)',1.6)}
  else s+=(i?ci(...O,r+16,['','light-dark(#e3b94a,#9a7a22)','light-dark(#fbfbf8,#d8d8d0)'][i],'var(--ink)'):'')+ci(...O,r+3,'var(--board)','var(--ink)');
  s+=ci(O[0],O[1]+(i<3?3:0),r,'light-dark(#8f969c,#8f969c)','var(--ink)')+arr(O[0],O[1]-20-F*.75-8,O[0],O[1]-4,'var(--red)',5)+tx(O[0]+14,40,`하중 ${F}N`,'start',16,'--red',700)+pa(`M${O[0]} 46V${O[1]-20-F*.75-8}`,'var(--red)',1.2,'stroke-dasharray="4 4"')
    +tx(268,34,'마찰 토크 (N·mm, 로그 눈금)','start',15)+[-3,-2,-1,0,1,2,3].map(e=>pa(`M${X(10**e)} 48V262`,'var(--line)',1)+tx(X(10**e),280,f1(10**e),'middle',13,'--soft')).join('')
    +BR.map(([nm,q],j)=>{const y=62+j*50,v=T(q);return tx(272,y+10,`${nm} ${f1(v)}`,'start',15,'--ink',j===i?700:400)+re(268,y+16,X(v)-268,16,j===i?'var(--red)':'var(--soft)','none')}).join('');
  $('bv').innerHTML=s;$('bt').textContent=`${BR[i][1]} × ${F}N × ${d/2}mm = ${f1(t)}N·mm`;$('bd').textContent=`${n}rpm으로 회전하면 마찰로 ${P>=.1?f1(P)+'W':f1(P*1000)+'mW'}가 열로 바뀝니다. 같은 조건에서 볼 베어링의 마찰 토크는 합판 구멍의 200분의 1입니다.`});
});

inPage('fastener',()=>{
// ── 볼트 ──
const BO={3:[.5,5.03,3.4,2.5],4:[.7,8.78,4.5,3.3],5:[.8,14.2,5.5,4.2],6:[1,20.1,6.6,5]};
bind('nD nT',()=>{const d=+$('nD').value,T=R('nT'),[p,As,hole,tap]=BO[d],F=T/(.2*d/1000),S=F/As,q=S/580,k=8,x=165,w=d*k,hh=w*.7,hw=w*.85,nh=w*.8,y0=100,y1=190,end=y1+nh+22,H=hole*k/2,Y=v=>262-v*170;
  let th='';for(let y=y0+30;y<end-2;y+=p*k)th+=`M${x-w/2} ${y.toFixed(1)}L${x+w/2} ${(y+p*k/2).toFixed(1)}`;const al=Math.min(62,10+q*52);
  const lv=Math.min(q,1.25),col=q>1?'var(--red)':q>.75?'#d98a00':'light-dark(#2e8b3d,#5cb86a)';
  $('nv').innerHTML=[[y0,'light-dark(#e6d3ad,#4d4128)'],[145,'light-dark(#cfe0e3,#2c4448)']].map(([y,f])=>re(35,y,x-H-35,45,f)+re(x+H,y,295-x-H,45,f)).join('')
    +re(x-w/2,y0,w,end-y0,'light-dark(#d5d8da,#83898e)')+pa(th,'var(--ink)',1.4)+re(x-hw,y0-hh,hw*2,hh,'light-dark(#b9bec2,#6b7075)','var(--ink)',3)+re(x-hw,y1,hw*2,nh,'light-dark(#b9bec2,#6b7075)','var(--ink)',3)
    +[70,260].map(u=>arr(u,y0-4-al,u,y0-4)+arr(u,y1+4+al,u,y1+4)).join('')+tx(x,30,'죄는 힘 '+(F>=1000?f1(F/1000)+'kN':f1(F)+'N'),'middle',17,'--red',700)
    +re(400,Y(1.25),44,1.25*170,'var(--bg)')+re(401.5,Y(lv),41,262-Y(lv),col,'none')+[[0,'0%'],[.75,'75% 조임 목표'],[1,'100% 보증 응력']].map(([v,s])=>pa(`M394 ${Y(v)}H450`,'var(--ink)',1.6)+tx(455,Y(v)+5,s,'start',v?13:14)).join('')+tx(422,30,'볼트의 응력','middle',16);
  $('nt').textContent=`죄는 힘 ${F>=1000?f1(F/1000)+'kN':f1(F)+'N'} (약 ${Math.round(F/g0)}kg의 무게)`;
  $('nd').textContent=`볼트의 인장 응력은 ${Math.round(S)}MPa로 보증 응력의 ${Math.round(q*100)}%입니다. `+(q>1?'볼트가 영구히 늘어나거나 끊어집니다.':q>.75?'조임 목표인 75%를 넘었습니다.':'볼트는 견딥니다. 나무와 플라스틱 부품은 이보다 먼저 눌릴 수 있습니다.')});
});

inPage('stress',()=>{
// ── 보의 처짐 ──
const MT=[['PLA (3D 출력물)',3500,50,'인장 강도'],['합판 (결 방향)',7000,30,'굽힘 강도'],['알루미늄 6061-T6',69000,276,'항복 강도'],['일반 구조용 강',205000,245,'항복 강도']];
$('sM').innerHTML=MT.map(([n,E,s],i)=>`<option value="${i}">${n}: 탄성 계수 ${E/1000}GPa</option>`).join('');
bind('sM sF sL sB sH',()=>{const[n,E,S,kind]=MT[$('sM').value],m=R('sF'),L=R('sL'),b=R('sB'),h=R('sH'),F=m*g0,I=b*h**3/12,d=F*L**3/(3*E*I),s=6*F*L/(b*h*h),sf=S/s,k=1.45,x0=44,y0=84,c=Math.min(1,100/(d*k)),Y=u=>y0+d*k*c*u*u*(3-u)/2,H=Math.max(3,h*k),N=40,top=[],bot=[];
  for(let i=0;i<=N;i++){const u=i/N;top.push([x0+u*L*k,Y(u)-H/2]);bot.unshift([x0+u*L*k,Y(u)+H/2])}
  const x1=x0+L*k,y1=Y(1),w=24+Math.sqrt(m)*8,o=Math.min(1,s/S),bad=sf<1,sx=60,sy=304-h*3,mid=[...top].map(([x,y])=>[x,y+H/2]).reverse();
  $('sv').innerHTML=`<defs><linearGradient id="sg1" gradientUnits="userSpaceOnUse" x1="${x0}" x2="${x1}" y1="0" y2="0"><stop stop-color="var(--red)" stop-opacity="${(.15+.85*o).toFixed(2)}"/><stop offset="1" stop-color="var(--red)" stop-opacity=".03"/></linearGradient><linearGradient id="sg2" gradientUnits="userSpaceOnUse" x1="${x0}" x2="${x1}" y1="0" y2="0"><stop stop-color="var(--blue)" stop-opacity="${(.15+.85*o).toFixed(2)}"/><stop offset="1" stop-color="var(--blue)" stop-opacity=".03"/></linearGradient></defs>`
    +re(14,30,30,150,'var(--soft)','none')+pa(`M${x0} ${y0}H${x1+30}`,'var(--soft)',1.2,'stroke-dasharray="6 5"')+poly([...top,...mid],'url(#sg1)','none',0)+poly([...mid].reverse().concat(bot),'url(#sg2)','none',0)+poly([...top,...bot],'none')
    +pa(`M${x1-4} ${y1+H/2}v12`,'var(--ink)',2.5)+re(x1-4-w/2,y1+H/2+12,w,w*.8,'var(--ink)','none',3)+tx(x1-4+w/2+7,y1+H/2+12+w*.5,m+'kg','start',16)
    +tx(x0+8,44,'빨강: 당기는 응력','start',15,'--red')+tx(x0+160,44,'파랑: 누르는 응력','start',15,'--blue')
    +re(sx,sy,b*3,h*3,'light-dark(#e6d3ad,#4d4128)')+tx(sx+b*3+12,290,`단면 ${b} × ${h}mm`,'start',15)+(c<1?tx(546,310,'처짐을 줄여서 그렸습니다','end',14,'--soft'):'');
  $('st').textContent=bad?'부러지거나 영구 변형됩니다.':`처짐 ${f1(d)}mm, 안전율 ${f1(sf,2)}`;$('st').style.color=bad?'var(--red)':'';
  $('sd').textContent=`고정한 곳의 굽힘 응력은 ${f1(s)}MPa이고, 재료의 ${kind}는 ${S}MPa입니다. `+(bad?'두께를 늘리거나 길이를 줄입니다.':d>L/10?'처짐이 길이의 10분의 1을 넘어 실제 값과 차이가 납니다. 이만큼 휘면 두께를 늘립니다.':sf<4&&+$('sM').value<2?'나무와 3D 출력물은 안전율을 4 이상으로 둡니다.':sf<2?'금속도 안전율을 2 이상으로 둡니다.':'강도에 여유가 있습니다. 처짐이 허용 범위인지 확인합니다.')});
});

inPage('vibration',()=>{
// ── 진자 ──
{const agm=(a,b)=>{for(let i=0;i<8;i++)[a,b]=[(a+b)/2,Math.sqrt(a*b)];return a};let t=0,T=1,T0=1;
const swing=()=>{const L=+$('vL').value*2.1,A=+$('vA').value*D2R,O=[280,26],q=A*Math.cos(TAU*t/T),P=a=>[O[0]+Math.sin(a)*L,O[1]+Math.cos(a)*L],[x,y]=P(q),e=P(A),w=P(-A);
  $('vv').innerHTML=re(230,10,100,16,'var(--soft)','none')+pa(`M${O}V${O[1]+L+22}`,'var(--line)',1.5,'stroke-dasharray="6 5"')+pa(`M${w}A${L} ${L} 0 0 0 ${e}`,'var(--line)',2)+pa(`M${O}L${x} ${y}`,'var(--ink)',3)+ci(x,y,15,'var(--red)')+ci(...O,5,'var(--ink)')
    +tx(14,24,'주기 '+T.toFixed(3)+'초','start',17,'--ink',700)+tx(14,48,(t%T/T*T).toFixed(1)+'초','start',16,'--soft')};
bind('vL vA',()=>{const L=R('vL')/100,A=R('vA')*D2R;T0=TAU*Math.sqrt(L/g0);T=T0/agm(1,Math.cos(A/2));t=0;swing();const day=(T/T0-1)*86400;
  $('vt').textContent=`주기 ${T.toFixed(3)}초, 1분에 ${f1(60/T)}번 왕복`;$('vd').textContent=`진폭이 아주 작을 때의 주기는 ${T0.toFixed(3)}초입니다. 이 진폭에서는 주기가 ${((T/T0-1)*100).toFixed(2)}% 길어지며, 시계라면 하루에 ${day<120?Math.round(day)+'초':f1(day/60)+'분'} 느려지는 차이입니다. 길이를 4배로 하면 주기는 2배입니다.`});
loop($('vv'),$('vb'),['진자 흔들기','진자 멈추기'],dt=>{t+=dt;swing()})}

// ── 공진 ──
bind('wK wM wZ wF',()=>{const k=R('wK'),m=R('wM')/1000,z=R('wZ'),f=R('wF'),fn=Math.sqrt(k/m)/TAU,G=f=>{const r=f/fn;return 1/Math.hypot(1-r*r,2*z*r)},X=f=>50+f/30*490,Y=v=>242-v*19.5,g=G(f),r=f/fn;
  $('wv').innerHTML=re(X(fn*.7),36,Math.min(540,X(fn*1.4))-X(fn*.7),206,'light-dark(#fbe3e0,#3f2421)','none')+[2,4,6,8,10].map(v=>pa(`M50 ${Y(v)}H540`,'var(--line)',1)+tx(43,Y(v)+5,v,'end',14,'--soft')).join('')+pa('M50 36V242H540')+[5,10,15,20,25,30].map(v=>tx(X(v),261,v,'middle',14)).join('')+tx(540,281,'가하는 힘의 진동수 (Hz)','end',14)+tx(50,24,'진폭의 배율','start',15)
    +pa(line(u=>Y(G(u*30)),600,50,540),'var(--red)',3)+pa(`M${X(f)} 242V${Y(g)}`,'var(--blue)',1.8,'stroke-dasharray="4 4"')+ci(X(f),Y(g),7,'var(--blue)');
  $('wt').textContent=`고유 진동수 ${f1(fn)}Hz, 배율 ${g.toFixed(1)}배`;$('wd').textContent=`${f}Hz는 ${f*60}rpm으로 회전하는 물체의 불균형이 만드는 진동수입니다. `+(r>.7&&r<1.4?'고유 진동수에 가까워 진폭이 커지는 범위입니다. 받침을 보강하거나 회전 속도를 바꿉니다.':r<=.7?'고유 진동수보다 충분히 낮습니다.':'고유 진동수보다 충분히 높습니다. 시동할 때는 공진 범위를 빠르게 지나가야 합니다.')+' 배율 1은 같은 힘을 천천히 가했을 때의 변형입니다.'});
});

inPage('thermal',()=>{
// ── 기체 ──
{const rnd=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647})(),dots=Array.from({length:46},()=>[rnd(),rnd()]);
bind('tT tV',()=>{const T=R('tT'),V=R('tV'),Pq=(t,v)=>101.325*(t+273.15)/293.15*100/v,P=Pq(T,V),dP=P-101.325,A=Math.PI*100,F=dP*1000*A*1e-6,h=V*1.4,y=272-h,mix=Math.round((T+20)/170*100),X=v=>300+(v-50)/100*240,Y=p=>252-p/260*212;
  $('tv').innerHTML=re(44,y,162,h,`color-mix(in srgb,light-dark(#f0a79f,#8a362e) ${mix}%,light-dark(#bcd6f2,#23415f))`,'none')+dots.map(([a,b])=>ci((54+a*142).toFixed(1),(y+9+b*(h-18)).toFixed(1),4,'var(--ink)')).join('')+pa('M42 46V274H208V46','var(--ink)',5)+re(45,y-16,160,16,'light-dark(#a9aeb2,#7b8186)')+re(116,y-52,18,36,'light-dark(#a9aeb2,#7b8186)')
    +(Math.abs(F)>.05?(F>0?arr(170,y-18,170,y-18-Math.min(38,8+F*.7)):arr(170,y-18-Math.min(38,8-F*.7),170,y-18,'var(--blue)')):'')
    +pa('M300 36V252H544')+tx(300,26,'압력 (kPa)','start',15)+[60,100,140].map(v=>tx(X(v),270,v,'middle',14)).join('')+tx(544,290,'부피 (mL)','end',14)+[100,200].map(p=>pa(`M300 ${Y(p)}H540`,'var(--line)',1)+tx(294,Y(p)+5,p,'end',14)).join('')
    +pa(line(u=>Y(Pq(20,60+u*80)),60,X(60),X(140)),'var(--blue)',2,'stroke-dasharray="6 5"')+pa(line(u=>Y(Pq(T,60+u*80)),60,X(60),X(140)),'var(--red)',3)+ci(X(V),Y(P),7,'var(--red)')+tx(X(130),Y(Pq(20,130))+(T<20?-12:24),'20°C','middle',14,'--blue')+tx(X(130),Y(Pq(T,130))+(T<20?24:-12),T===20?'':(T<0?'−':'')+Math.abs(T)+'°C','middle',14,'--red');
  $('tt').textContent=`압력 ${f1(P,4)}kPa, 대기압과의 차이 ${dP>=0?'+':'−'}${f1(Math.abs(dP))}kPa`;
  $('td').textContent=Math.abs(F)<.05?'안과 밖의 압력이 같아 피스톤을 미는 힘이 없습니다.':`지름 20mm 피스톤에는 ${f1(Math.abs(F))}N의 힘이 ${F>0?'바깥쪽':'안쪽'}으로 작용합니다. 빨간 곡선은 온도를 ${T}°C로 유지하고 부피를 바꿀 때의 압력입니다.`})}

// ── 카르노 효율 ──
bind('hH hC',()=>{const H=R('hH'),C=R('hC');if(H<=C){$('hv').innerHTML=tx(280,140,'두 온도의 차이가 없습니다','middle',18);$('ht').textContent='효율 0%';$('hd').textContent='뜨거운 쪽의 온도가 더 높아야 열이 이동하고 일을 할 수 있습니다.';return}
  const e=1-(C+273.15)/(H+273.15),w=e*150,y=52;
  $('hv').innerHTML=re(20,y-10,100,170,'light-dark(#d8433a,#b5473d)','none',6)+`<text x="70" y="${y+68}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">뜨거운 쪽</text><text x="70" y="${y+92}" text-anchor="middle" font-size="16" fill="#fff">${H}°C</text>`
    +`<path d="M120 ${y}H480V${y+w}H120z" fill="var(--red)"/><path d="M480 ${y-9}L504 ${y+w/2}L480 ${y+w+9}z" fill="var(--red)"/><path d="M120 ${y+w}H260C310 ${y+w} 310 ${y+w+42} 360 ${y+w+42}H440V${y+192}H360C310 ${y+192} 310 ${y+150} 260 ${y+150}H120z" fill="light-dark(#8fb6e0,#3a5f8a)"/>`
    +re(440,y+w+34,100,158-w,'light-dark(#2f66a8,#2f5b92)','none',6)+`<text x="490" y="${y+w+42+(150-w)/2-4}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">차가운 쪽</text><text x="490" y="${y+w+42+(150-w)/2+17}" text-anchor="middle" font-size="16" fill="#fff">${C}°C</text>`
    +tx(330,y-12,`일 ${f1(e*100)}J`,'middle',17,'--red',700)+tx(190,y+w+(150-w)/2+6,'열 100J','middle',16)+tx(385,y+w+42+(150-w)/2+6,`열 ${f1(100-e*100)}J`,'middle',16);
  $('ht').textContent=`최대 효율 1 − ${(C+273.15).toFixed(2)} ÷ ${(H+273.15).toFixed(2)} = ${(e*100).toFixed(1)}%`;$('hd').textContent='열 100J을 받을 때의 이론적인 상한입니다. 모형 엔진의 실제 효율은 열 손실, 공기 누설, 마찰 때문에 이보다 훨씬 낮습니다. 온도 차이를 키우면 상한이 높아집니다.'});
});

inPage('fluid',()=>{
// ── 파스칼의 원리 ──
bind('u1 u2 uF uS',()=>{const a=R('u1'),b=R('u2'),F=R('uF'),s=R('uS'),A1=Math.PI*a*a/4,A2=Math.PI*b*b/4,P=F/A1,F2=P*A2,want=s*A1/A2,s2=Math.min(70,want),lim=want>70,s1=lim?70*A2/A1:s,k=3.8,yb=286,x1=150,x2=400,water='light-dark(#9cc8ee,#2b5f8f)';
  const syr=(x,d,h,col)=>{const w=d*k,y=yb-h*2;return re(x-w/2,y,w,h*2,water,'none')+re(x-w/2+1,y-14,w-2,14,'var(--ink)','none')+re(x-7,y-74,14,60,'var(--soft)','none')+re(x-24,y-80,48,8,'var(--soft)','none',3)+pa(`M${x-w/2-8} ${yb-160}H${x-w/2}V${yb}H${x+w/2}V${yb-160}H${x+w/2+8}`,'var(--ink)',3)+tx(x-w/2-10,yb-60,'Ø'+d,'end',16)};
  const h1=65-s1,h2=5+s2,t1=yb-h1*2-82,t2=yb-h2*2-82;
  $('uv').innerHTML=pa(`M${x1} ${yb}V316H${x2}V${yb}`,'var(--ink)',15)+pa(`M${x1} ${yb-1}V316H${x2}V${yb-1}`,water,10)+syr(x1,a,h1)+syr(x2,b,h2)
    +arr(x1,Math.max(4,t1-44),x1,t1,'var(--red)',5)+arr(x2,t2,x2,Math.max(2,t2-44),'var(--blue)',5)+tx(x1-Math.max(34,a*k/2+14),t1-8,f1(F)+'N','end',18,'--red',700)+tx(x2+Math.max(34,b*k/2+14),Math.max(20,t2-8),f1(F2)+'N','start',18,'--blue',700)+tx(275,295,`압력 ${f1(P*1000)}kPa`,'middle',16);
  $('ut').textContent=`밀려나는 힘 ${f1(F2)}N, 이동 거리 ${f1(s2)}mm`;
  $('ud').textContent=(lim?`오른쪽 피스톤이 70mm를 움직여 끝에 닿았습니다. 왼쪽은 ${f1(s1)}mm에서 멈춥니다. `:'')+`넓이의 비율은 ${f1(A2/A1)}배입니다. 힘은 ${f1(A2/A1)}배, 이동 거리는 ${f1(A1/A2)}배가 됩니다. `+(P>.2?'압력이 200kPa(어림값)를 넘으면 끼워 둔 튜브가 빠질 수 있습니다. 힘을 줄입니다.':'옮겨 간 물의 부피는 양쪽이 같습니다.')});

// ── 바람 ──
bind('yD yV yC',()=>{const D=R('yD')/100,v=R('yV'),c=R('yC')/100,A=Math.PI*D*D/4,W=v=>.6125*A*v**3,P=W(v)*c,mx=W(12)*c,st=nice(mx/4),top=Math.ceil(mx/st)*st,X=q=>62+q/12*478,Y=p=>240-p/top*196,rr=18+D/1.5*52,O=[150,120],n=4*v/(D/2)*60/TAU;let g='';
  for(let p=st;p<=top+st*.01;p+=st)g+=pa(`M62 ${Y(p)}H540`,'var(--line)',1)+tx(56,Y(p)+5,f1(p),'end',13,'--soft');
  g+=re(O[0]-3,O[1],6,239-O[1],'var(--soft)','none');for(let i=0;i<3;i++)g+=`<path d="M0 0C${rr*.2} ${-rr*.22} ${rr*.16} ${-rr*.7} 0 ${-rr}C${-rr*.06} ${-rr*.6} ${-rr*.08} ${-rr*.3} 0 0z" transform="translate(${O}) rotate(${i*120+10})" fill="light-dark(#7fc0c8,#2a6a73)" stroke="var(--ink)" stroke-width="1.5"/>`;
  $('yv').innerHTML=g+ci(...O,5,'var(--ink)')+pa(`M62 36V240H540`)+[2,4,6,8,10,12].map(q=>tx(X(q),259,q,'middle',14)).join('')+tx(540,280,'풍속 (m/s)','end',14)+tx(62,24,'축의 출력 (W)','start',15)+pa(line(u=>Y(W(u*12)*c),120,62,540),'var(--red)',3)+pa(`M${X(v)} 240V${Y(P)}`,'var(--blue)',1.8,'stroke-dasharray="4 4"')+ci(X(v),Y(P),7,'var(--blue)');
  $('yt').textContent=`축의 출력 ${f1(P)}W`;$('yd').textContent=`바람의 일률 ${f1(W(v))}W 가운데 ${Math.round(c*100)}%를 회전으로 바꿉니다. 날개 끝의 속도가 풍속의 4배라면 회전수는 약 ${f1(n,2)}rpm입니다. 발전기와 배선의 손실을 빼면 전기 출력은 더 작습니다. 소형 날개의 출력 계수는 보통 20~35%로 어림합니다.`});
});

inPage('drawing',()=>{
// ── 투상도 ──
{let mode=0;const VW=[['정면도','가로와 높이가 나타납니다. 구멍은 받침 속에 있으므로 숨은선으로 그립니다.'],['평면도','위에서 본 그림이며 가로와 세로가 나타납니다. 구멍의 둥근 모양과 위치를 여기서 표기합니다.'],['우측면도','오른쪽에서 본 그림이며 세로와 높이가 나타납니다. 가운데 선은 받침의 윗면 모서리입니다.']];
const draw=()=>{const W=R('dW'),Dp=R('dD'),H=R('dH'),t=14,u=18,r=6,hx=u+(W-u)/2,hy=Dp/2,Yb=50,yt=Yb-H,ty=yt-18-Dp,rx=W+22,c=i=>mode===i?'var(--sign)':'none',ci2=i=>mode===i?'light-dark(#ffd21f,#a8860f)':['light-dark(#efece0,#3a372b)','light-dark(#fbfaf5,#4a4638)','light-dark(#d9d5c4,#2c2a20)'][i];
  const s=sheet({w:172,h:138,x:-24,y:-66,k:3.25});
  s.poly([[0,Yb],[W,Yb],[W,Yb-t],[u,Yb-t],[u,yt],[0,yt]],true,c(0)).hidden(hx-r,Yb-t,hx-r,Yb).hidden(hx+r,Yb-t,hx+r,Yb).center(hx,Yb-t-4,hx,Yb+3)
   .rect(0,ty,W,Dp,0,c(1)).line(u,ty,u,ty+Dp).circle(hx,ty+hy,r).cross(hx,ty+hy,r+4)
   .rect(rx,yt,Dp,H,0,c(2)).line(rx,Yb-t,rx+Dp,Yb-t).hidden(rx+hy-r,Yb-t,rx+hy-r,Yb).hidden(rx+hy+r,Yb-t,rx+hy+r,Yb).center(rx+hy,Yb-t-4,rx+hy,Yb+3)
   .dimH(0,W,60,Yb+1).dimV(yt,Yb,-9,-1).dimV(ty,ty+Dp,-9,-1).dimH(rx,rx+Dp,60,Yb+1).dia(hx,ty+hy,r,hx+11,ty-4,'Ø12')
   .text(W/2,69,'정면도',{w:700}).text(rx+Dp/2,69,'우측면도',{w:700}).text(-2,ty-3,'평면도',{w:700,an:'start'});
  // 등각 투상
  const c3=.866,bw=146-(W+18),bh=yt-6+62,k=Math.min(bw/((W+Dp)*c3),bh/((W+Dp)/2+H),1),x0=W+18+(bw-(W+Dp)*c3*k)/2,y0=-62+(bh-((W+Dp)/2+H)*k)/2+(H+Dp/2)*k,P=(x,y,z)=>[x0+(x+y)*c3*k,y0+(x*.5-y*.5-z)*k],face=(p,i)=>s.poly(p.map(q=>P(...q)),true,ci2(i));
  face([[u,0,t],[W,0,t],[W,Dp,t],[u,Dp,t]],1);s.poly(Array.from({length:40},(_,i)=>P(hx+Math.cos(i/40*TAU)*r,hy+Math.sin(i/40*TAU)*r,t)),true,'var(--soft)');
  face([[u,0,t],[u,Dp,t],[u,Dp,H],[u,0,H]],2);face([[0,0,H],[u,0,H],[u,Dp,H],[0,Dp,H]],1);face([[0,0,0],[W,0,0],[W,0,t],[u,0,t],[u,0,H],[0,0,H]],0);face([[W,0,0],[W,Dp,0],[W,Dp,t],[W,0,t]],2);
  $('dv').innerHTML=s.svg('받침과 기둥이 있는 부품의 정면도, 평면도, 우측면도와 입체 그림');
  $('dm').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m===mode));$('dt').textContent=VW[mode][0];$('dd').textContent=VW[mode][1]+` 이 부품의 크기는 ${W} × ${Dp} × ${H}mm입니다. 가로는 정면도와 평면도에서, 높이는 정면도와 우측면도에서 같습니다.`};
$('dm').onclick=e=>{if(e.target.dataset.m){mode=+e.target.dataset.m;draw()}};bind('dW dD dH',draw)}
$('lt').innerHTML=[['굵은 실선','외형선','눈에 보이는 모서리',3,''],['파선','숨은선','다른 면에 가려진 모서리',2,'8 5'],['가는 일점쇄선','중심선, 피치원','구멍과 축의 중심, 대칭의 기준, 기어의 피치원',1.3,'18 4 3 4'],['가는 실선','치수선, 치수 보조선, 지시선','치수와 설명',1.3,''],['가는 이점쇄선','가상선','움직이는 부품의 다른 위치, 인접한 부품',1.3,'18 4 3 4 3 4'],['가는 빗금','해칭','잘라서 본 단면',0,'']]
  .map(([a,n,d,w,da])=>`<tr><td><svg viewBox="0 0 150 24" aria-hidden="true">${w?pa('M4 12H146','var(--ink)',w,da?`stroke-dasharray="${da}"`:''):pa(Array.from({length:14},(_,i)=>`M${6+i*10} 22L${16+i*10} 2`).join(''),'var(--ink)',1.2)}</svg>${a}</td><td><strong>${n}</strong></td><td>${d}</td></tr>`).join('');

// ── 끼워맞춤: ISO 286의 치수 허용차(µm). 순서는 Ø3 초과 6 이하, 6 초과 10 이하, 10 초과 18 이하 ──
const H7=[12,15,18],SH={g6:[[-4,-12],[-5,-14],[-6,-17]],h6:[[0,-8],[0,-9],[0,-11]],k6:[[9,1],[10,1],[12,1]],p6:[[20,12],[24,15],[29,18]]};
bind('xD xF',()=>{const i=+$('xD').value,d=[6,8,12][i],f=$('xF').value,td=f==='3d',ho=td?[400,200]:[H7[i],0],sh=(SH[f]||SH.h6)[i],lo=Math.min(0,sh[1]),hi=Math.max(ho[0],sh[0]),Y=v=>262-(v-lo)/(hi-lo)*200,sg=v=>(v>0?'+':v<0?'−':'')+Math.abs(v),mn=ho[1]-sh[0],mx=ho[0]-sh[1];
  const halo=s=>`<g style="paint-order:stroke" stroke="var(--board)" stroke-width="6">${s}</g>`;const bx=(x,[a,b],n,c)=>{let p=Y(a)+5,q=Y(b)+5;if(q-p<17){const m=(p+q)/2;p=m-9;q=m+9}return re(x,Y(a),120,Math.max(2,Y(b)-Y(a)),c)+tx(x+60,34,n,'middle',17,'--ink',700)+halo(tx(x+128,p,sg(a),'start',15)+tx(x+128,q,sg(b),'start',15))};
  $('xv').innerHTML=pa(`M100 ${Y(0)}H545`,'var(--red)',1.6,'stroke-dasharray="12 5 3 5"')+bx(130,ho,'구멍','light-dark(#f0c069,#80581a)')+bx(350,sh,'축','light-dark(#7fc0c8,#2a6a73)')+tx(94,Y(0)+5,`기준 ${d}mm`,'end',15,'--red')+tx(546,299,'단위 µm (1000분의 1mm)','end',14,'--soft');
  const um=v=>(v/1000).toFixed(3)+'mm';$('xt').textContent=mn>=0?`틈 ${um(mn)}~${um(mx)}, 죔새 없음`:mx<=0?`죔새 ${um(-mx)}~${um(-mn)}, 틈 없음`:`틈 최대 ${um(mx)}, 죔새 최대 ${um(-mn)}`;
  $('xd').textContent=`구멍은 ${(d+ho[1]/1000).toFixed(3)}~${(d+ho[0]/1000).toFixed(3)}mm, 축은 ${(d+sh[1]/1000).toFixed(3)}~${(d+sh[0]/1000).toFixed(3)}mm입니다. `+{g6:'윤활한 축이 회전하거나 미끄러지는 곳에 씁니다.',h6:'손으로 끼우고 뺄 수 있습니다. 위치를 맞춘 뒤 나사로 고정합니다.',k6:'나무망치로 가볍게 두드려 끼웁니다. 베어링의 안쪽 고리와 축에 씁니다.',p6:'프레스로 눌러 끼우고 분해하지 않는 곳에 씁니다.','3d':'일반적인 출력물에 회전하는 축을 끼울 때 쓰는 여유입니다. 정밀한 위치 결정이 필요하면 구멍을 작게 출력한 뒤 드릴이나 리머로 넓힙니다.'}[f]});
});

inPage('making',()=>{
// ── 버니어 캘리퍼스 ──
{let show=false;const draw=()=>{const n=Math.round(+$('mX').value/.05),v=n*.05,w=Math.floor(n/20),fr=n%20,k=11.6,X0=62,X=m=>X0+(m-v)*k,yl=226,mxp=74+v*3.4;let s='';
  const st='light-dark(#d5d8da,#5d6368)';s+=re(40,34,506,22,st)+poly([[40,34],[74,34],[74,112],[62,118],[40,64]],st)+poly([[mxp,28],[mxp+112,28],[mxp+112,66],[mxp+30,66],[mxp+12,118],[mxp,112]],'light-dark(#b9bec2,#7b8186)')+(v>.3?re(74,74,mxp-74,34,'light-dark(#f0c069,#80581a)'):'')+tx(12,142,'눈금 확대','start',15,'--soft');
  s+=`<rect x="12" y="152" width="536" height="${yl-152}" fill="${st}"/><rect x="44" y="${yl}" width="492" height="70" fill="light-dark(#b9bec2,#7b8186)"/>`;
  for(let m=Math.max(0,w-4);m<=w+43;m++){const x=X(m);if(x<16||x>545)continue;s+=pa(`M${x.toFixed(1)} ${yl}v${m%10?m%5?-22:-32:-42}`,'var(--ink)',1.8)+(m%10===0&&x>24&&x<536?tx(x.toFixed(1),yl-48,m,'middle',17,'--ink',700):'')}
  for(let i=0;i<=20;i++){const x=X(v+i*1.95),hit=show&&(i===fr||(!fr&&i===20));s+=pa(`M${x.toFixed(1)} ${yl}v${i%2?20:30}`,hit?'var(--red)':'var(--ink)',hit?4:1.8)+(i%2?'':tx(x.toFixed(1),yl+50,i/2,'middle',16,hit?'--red':'--ink',700));if(hit)s+=ci(x,yl,13,'none','var(--red)',2.5)}
  s+=pa(`M12 ${yl}H548`,'var(--ink)',1.5)+tx(548,318,'위: 어미자(mm), 아래: 아들자(0.1mm, 반 눈금 0.05mm)','end',14,'--soft')+(show?`<path d="M${X0} ${yl+66}l-8 14h16z" fill="var(--red)"/>`:'');$('mv').innerHTML=s;
  $('ma').setAttribute('aria-pressed',show);$('ma').textContent=show?'정답 숨기기':'정답 보기';$('mt').textContent=show?`${w} + ${(fr*.05).toFixed(2)} = ${v.toFixed(2)}mm`:'몇 mm일까요?';
  $('md').textContent=show?`아들자의 0은 어미자의 ${w}mm ${fr?'눈금을 지난 곳에':'눈금에 정확히'} 있습니다. 아들자의 ${(fr/2).toFixed(1)} 눈금이 어미자와 일직선이므로 ${(fr*.05).toFixed(2)}mm를 더합니다.`:'아들자의 0이 지나온 어미자의 눈금을 먼저 읽고, 위아래 선이 일직선인 곳을 찾으세요.'};
$('ma').onclick=()=>{show=!show;draw()};$('mn').onclick=()=>{show=false;$('mX').value=(Math.round(Math.random()*1600+60)*.05).toFixed(2);draw()};bind('mX',draw)}
});
}
