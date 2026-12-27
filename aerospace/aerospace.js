// 항공 기초의 직접 조작하는 실험. 평판 날개의 계수와 운동 계산은 aero.js를 쓴다
{
const D2R=Math.PI/180,tx=(x,y,s,a='middle',z=16,c='--ink',w=400)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="var(${c})" style="paint-order:stroke" stroke="var(--board)" stroke-width="4">${s}</text>`;
const pa=(d,c='var(--ink)',w=2,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`,re=(x,y,w,h,f,s='none',r=0,k=2,e='')=>`<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0,w))}" height="${n1(Math.max(0,h))}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}" ${e}/>`;
const n1=v=>v.toFixed(1),n2=v=>v.toFixed(2),P=(...p)=>'M'+p.map(q=>q.map(n1).join(' ')).join('L'),neg=s=>String(s).replace('-','−');
const arrow=(x,y,u,v,c,w=5)=>{const l=Math.hypot(u,v);if(l<3)return'';const h=Math.min(16,l*.6),a=Math.atan2(v,u);return pa(P([x,y],[x+u*(1-h*.7/l),y+v*(1-h*.7/l)]),c,w)+`<path d="M0 0L${n1(-h)} ${n1(-h*.45)}V${n1(h*.45)}z" fill="${c}" transform="translate(${n1(x+u)} ${n1(y+v)}) rotate(${n1(a/D2R)})"/>`};
const R=id=>{const e=$(id),b=e.parentNode.querySelector('b');if(b)b.textContent=neg(+e.value)+(e.dataset.u||'');return +e.value},bind=(ids,f)=>{ids.split(' ').forEach(i=>$(i).oninput=f);f()};
const pickOne=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));f(b.dataset.v)};
const RED='var(--red)',BLUE='var(--blue)',ORG='light-dark(#d06a00,#ffb14d)',WOOD='light-dark(#e6cf97,#8a7440)',rho=Aero.rho,g=Aero.g;
// 평판(시위 4, 중심이 원점) 둘레의 퍼텐셜 흐름. 주코프스키 변환으로 속도를 구한다. circ는 순환의 크기를 측정한 양력에 맞추는 비율이다
const plateFlow=(a,circ)=>{const mul=(p,q)=>[p[0]*q[0]-p[1]*q[1],p[0]*q[1]+p[1]*q[0]],div=(p,q)=>{const d=q[0]**2+q[1]**2;return[(p[0]*q[0]+p[1]*q[1])/d,(p[1]*q[0]-p[0]*q[1])/d]},G=4*Math.PI*Math.sin(a)*circ,ea=[Math.cos(a),-Math.sin(a)],eb=[Math.cos(a),Math.sin(a)];
  // z는 판에 고정한 좌표(판이 실수축). 흐름은 각도 a로 들어온다
  return z=>{const s=mul(z,z),q=[s[0]-4,s[1]],r=Math.hypot(...q),t=Math.atan2(q[1],q[0])/2;let w=[Math.sqrt(r)*Math.cos(t),Math.sqrt(r)*Math.sin(t)],y=[(z[0]+w[0])/2,(z[1]+w[1])/2];if(Math.hypot(...y)<1)y=[(z[0]-w[0])/2,(z[1]-w[1])/2];
    const y2=mul(y,y),A=div(eb,y2),B=div([0,G/(2*Math.PI)],y),W=[ea[0]-A[0]+B[0],ea[1]-A[1]+B[1]],J=div([1,0],y2),v=div(W,[1-J[0],-J[1]]);return[v[0],-v[1]]}};
inPage('hs',()=>{
// ── 첫 화면: 받음각에 따른 흐름과 힘 ── 날개 단면은 평판, 유선은 이상 유체의 계산이다
bind('hA',()=>{const d=+$('hA').value,a=d*D2R,p=Aero.polar(a),ideal=2*Math.PI*Math.sin(a)*Aero.slope(6),circ=d?Math.min(1.15,p.cl/ideal):1,F=plateFlow(a,circ),k=58,X=290,Y=196,c=Math.cos(a),s=Math.sin(a),stall=d>7.3;
  // 화면 좌표: 흐름이 왼쪽에서 수평으로 들어온다. 판은 시계 방향으로 a만큼 기울어 앞전(왼쪽)이 높다
  const toP=(x,y)=>[x*c-y*s,x*s+y*c],vel=(x,y)=>{const v=F(toP(x,y));return[v[0]*c+v[1]*s,-v[0]*s+v[1]*c]};
  let lines='';for(let i=-7;i<=7;i++){let x=-5,y=i*.42+.02;const q=[[x,y]];for(let n=0;n<420&&x<6.2;n++){const[u,v]=vel(x,y),m=Math.hypot(u,v)||1,h=.03,[u2,v2]=vel(x+u/m*h/2,y+v/m*h/2),m2=Math.hypot(u2,v2)||1;x+=u2/m2*h;y+=v2/m2*h;if(n%4===0)q.push([x,y])}q.push([x,y]);lines+=pa('M'+q.map(([x,y])=>n1(X+x*k)+' '+n1(Y-y*k)).join('L'),'#8fc7e8',2.6)}
  const L=(x,y)=>{const q=[x*c+y*s,-x*s+y*c];return[X+q[0]*k,Y-q[1]*k]},le=L(-2,.07),te=L(2,.0),wake=Math.min(1,Math.max(0,(d-3)/9)),wd=[L(-1.95,.1),L(-1.5,.2+wake*.45),L(-.2,.22+wake*.8),L(1.6,.15+wake*.75),L(3.4+wake,.12+wake*.75),L(3.4+wake,.1),te];
  const eddy=wake>.25?[[-.9,.32],[.1,.42],[1.1,.42]].map(([x,y],i)=>{const[q,w]=L(x,y*(.35+wake*.65)),r=6+12*wake;return pa(`M${n1(q-r)} ${n1(w)}a${n1(r)} ${n1(r*.6)} 0 1 1 ${n1(r)} ${n1(r*.6)}`,'#17160f',2)}).join(''):'';
  const M=210,Lf=p.cl*M,Df=p.cd*M,cp=L(-2+4*p.cp,.05),t=(x,y,s,an='middle',z=19,c='#f4f1e2')=>`<text x="${n1(x)}" y="${n1(y)}" text-anchor="${an}" font-size="${z}" font-weight="700" fill="${c}" style="paint-order:stroke" stroke="#173a5c" stroke-width="7" stroke-linejoin="round">${s}</text>`;
  $('hs').innerHTML=`<defs><clipPath id="hc"><rect x="6" y="6" width="628" height="368" rx="12"/></clipPath></defs><rect x="6" y="6" width="628" height="368" rx="12" fill="#173a5c"/><g clip-path="url(#hc)">${lines}${wake>0?`<path d="M${wd[0].map(n1)}C${wd[1].map(n1)} ${wd[2].map(n1)} ${wd[3].map(n1)}S${wd[4].map(n1)} ${wd[5].map(n1)}L${te.map(n1)}z" fill="#c9d3dc" opacity="${n2(.25+.6*wake)}"/>`:''}${eddy}<path d="${P(L(-2,.0),L(-1.9,.09),L(1.5,.09),L(2,0),L(1.5,-.05),L(-1.9,-.05))}z" fill="#f0dfb4" stroke="#17160f" stroke-width="2.5" stroke-linejoin="round"/>${arrow(...cp,0,-Lf,'#ffd21f',8)}${arrow(...cp,Df,0,'#ff8d7a',8)}</g>`
   +(p.cl<.03?'':t(cp[0]-14,Math.max(34,cp[1]-Lf+6),'양력','end',20,'#ffd21f'))+t(cp[0]+Df+10,cp[1]-12,'항력','start',20,'#ff9d8c')+t(24,352,'공기의 흐름 →','start')+t(616,352,stall?'실속':wake>.05?'앞전에서 흐름이 떨어지기 시작함':'흐름이 표면에 붙어 있음','end');
  $('hAo').textContent=d.toFixed(1)+'°';$('hsay').textContent=`양력 계수 ${n2(p.cl)}, 항력 계수 ${p.cd.toFixed(3)}, 양항비 ${n1(p.cl/p.cd)}입니다. ${d<7.4?'받음각이 커지는 만큼 양력도 커집니다.':'양력은 거의 늘지 않고 항력만 커집니다.'} 가로세로비 6인 평판 날개의 풍동 측정값입니다. 떨어진 흐름의 모양은 개념을 나타낸 그림입니다.`});
});

inPage('lift',()=>{
// ── 양력과 항력 ──
bind('lV lS lA lM',()=>{const V=R('lV'),S=R('lS'),a=R('lA'),m=R('lM'),p=Aero.polar(a*D2R),q=.5*rho*V*V,L=q*S*1e-4*p.cl,D=q*S*1e-4*p.cd,W=m/1000*g,k=150/Math.max(L,W,.05),X=250,Y=176,t=a*D2R,b=Math.sqrt(S/6)*6,c=Math.sqrt(S/6);
  $('lv').innerHTML=[60,110,236,286].map(y=>arrow(24,y,30+V*7,0,'light-dark(#7fb3d6,#5c88b8)',2.5)).join('')+tx(24,40,`풍속 ${V}m/s`,'start',15)+`<g transform="rotate(${a} ${X} ${Y})"><path d="M${X-104} ${Y}q2-7 12-7h180l18 7-18 4h-180q-10 0-12-4z" fill="${WOOD}" stroke="var(--ink)" stroke-width="2"/></g>`+arrow(X-52,Y-4,0,-L*k,BLUE,6)+arrow(X-52,Y-4,D*k,0,ORG,6)+arrow(X-52,Y+6,0,W*k,RED,6)
   +tx(X-66,Math.max(20,Y-L*k+8),'양력','end',16,'--blue',700)+tx(X-66,Math.min(326,Y+W*k),'무게','end',16,'--red',700)+tx(X-44+D*k,Y-14,'항력','start',16,'--ink',700)+tx(548,40,`날개 ${n1(b)}×${n1(c)}cm`,'end',15)+tx(548,300,`동압 ${n1(q)}Pa`,'end',15);
  const Vs=Math.sqrt(2*W/(rho*S*1e-4*Math.max(.01,p.cl)));$('lt').textContent=`양력 ${n2(L)}N, 항력 ${D.toFixed(3)}N`;
  $('ld').textContent=`${n1(q)}Pa × ${(S/1e4).toFixed(4)}m² × 양력 계수 ${n2(p.cl)}입니다. 무게 ${n2(W)}N의 ${n1(L/W)}배입니다. ${a?`이 받음각에서 양력이 무게와 같아지는 속도는 ${n1(Vs)}m/s입니다.`:'평판은 받음각이 0°이면 양력이 없습니다.'}`});
});

inPage('stall',()=>{
// ── 받음각과 실속 ── McArthur(2008)의 측정값. 휜 판은 [받음각°, CL, CD]
{const CAM=[[0,.19,.0555],[1.3,.305,.056],[2.3,.39,.06],[3.3,.46,.065],[4.3,.52,.0715],[5.3,.575,.0765],[6.3,.645,.085],[7.3,.765,.0985],[8.3,.87,.1075],[9.3,.945,.1235],[10.3,.995,.1395],[11.3,.98,.169],[12.3,.95,.1965],[13.3,.84,.216],[14.3,.815,.2335],[16.3,.82,.272],[19.3,.825,.3255]];let kind='flat';
const at=(T,d)=>{let i=1;while(i<T.length-1&&T[i][0]<d)i++;const[p,q]=[T[i-1],T[i]],u=(d-p[0])/(q[0]-p[0]);return[p[1]+u*(q[1]-p[1]),p[2]+u*(q[2]-p[2])]};
const draw=()=>{const d=R('sA'),S={flat:Aero.TAB,cam:CAM},T=S[kind],[cl,cd]=at(T,d),X=v=>54+v*25,Y=v=>252-v*200,Z=v=>252-v*400;let s='';
  for(let i=0;i<=5;i++)s+=pa(`M54 ${Y(i*.2)}H529`,'var(--line)',1)+tx(46,Y(i*.2)+5,(i*.2).toFixed(1),'end',13);for(let i=0;i<=15;i+=5)s+=pa(`M${X(i)} 252v6`,'var(--ink)',1.5)+tx(X(i),274,i+'°','middle',13);s+=tx(529,274,'받음각','end',13)+tx(10,26,'양력 계수','start',14,'--blue',700)+tx(529,214,'주황색: 항력 계수 × 2','end',14,'--ink',700);
  for(const k of['flat','cam']){const o=k===kind?1:.28,Q=S[k].filter(r=>r[0]<=19);for(const[i,c,f]of[[1,BLUE,Y],[2,ORG,Z]]){s+=pa(P(...[...Q.map(r=>[X(r[0]),f(r[i])]),[X(19),f(at(S[k],19)[i-1])]]),c,k===kind?3.5:2.5,`opacity="${o}"`);if(k===kind)s+=Q.map(r=>`<circle cx="${n1(X(r[0]))}" cy="${n1(f(r[i]))}" r="3.5" fill="${c}"/>`).join('')}}
  s+=pa(`M${n1(X(d))} 30V252`,'var(--red)',1.8,'stroke-dasharray="6 5"')+`<circle cx="${n1(X(d))}" cy="${n1(Y(cl))}" r="7" fill="var(--board)" stroke="${RED}" stroke-width="3"/><circle cx="${n1(X(d))}" cy="${n1(Z(cd))}" r="7" fill="var(--board)" stroke="${RED}" stroke-width="3"/>`;
  // 단면과 떨어진 흐름의 개념도
  const x0=278,y0=334,cv=kind==='cam'?13:0,st=kind==='flat'?7.3:10.3,w=Math.max(0,Math.min(1,(d-st+3)/6));s+=re(54,290,475,86,'none','var(--line)',6,1.5)+`<g transform="rotate(${d} ${x0} ${y0})">${w>0?`<path d="M${x0-108} ${y0-3}Q${x0-60} ${n1(y0-8-cv-28*w)} ${x0+20} ${n1(y0-6-cv-24*w)}T${x0+170} ${n1(y0-46*w)}L${x0+110} ${y0}Q${x0} ${y0-cv*2} ${x0-108} ${y0-3}z" fill="light-dark(#c9d3dc,#46505a)"/>`:''}<path d="M${x0-110} ${y0}Q${x0} ${y0-cv*2} ${x0+110} ${y0}" fill="none" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/></g>`+tx(66,366,d>st?'위쪽 면에서 흐름이 떨어짐':w>0?'앞전 부근에 떨어진 영역이 생김':'흐름이 표면을 따라감','start',14);
  $('sv').innerHTML=s;const bl=T.reduce((m,r)=>r[1]/r[2]>m[1]/m[2]?r:m);$('st').textContent=`양력 계수 ${n2(cl)}, 양항비 ${n1(cl/cd)}`;
  $('sd').textContent=`${kind==='flat'?'평판은 약 7°부터 양력 계수가 0.56에서 거의 늘지 않습니다.':'5% 휜 판은 받음각 0°에서도 양력이 있고, 약 10°에서 양력 계수가 최대 1.0이 된 뒤 줄어듭니다.'} 양항비는 ${bl[0]}°에서 ${n1(bl[1]/bl[2])}로 가장 큽니다. 흐린 선은 다른 단면의 값입니다.`};
pickOne('sK',v=>{kind=v;draw()});bind('sA',draw)}
});

inPage('glide',()=>{
// ── 활공 ──
bind('gR gW gH',()=>{const e=R('gR'),W=R('gW'),H=R('gH'),cl=.5,a=Math.atan(1/e),V=Math.sqrt(2*W*Math.cos(a)/(rho*cl)),sink=V*Math.sin(a),x=H*e,k=Math.min(500/x,180/H,42),X=30,Y=254,x0=X,y0=Y-H*k,px=X+x*k*.42,py=y0+H*k*.42,F=64,c=Math.cos(a),s=Math.sin(a);
  $('gv').innerHTML=pa(`M12 ${Y}H548`,'var(--ink)',2.5)+pa(P([x0,y0],[X+x*k,Y]),'var(--soft)',2,'stroke-dasharray="8 6"')+pa(`M${x0} ${n1(y0)}V${Y}`,'var(--soft)',1.5)+tx(x0+8,Math.min(Y-8,(y0+Y)/2+5),`${H}m`,'start',15)+tx(X+x*k*.75,Y+24,`${n1(x)}m`,'middle',15)+tx(Math.max(X+x*k-64,x0+70),Y-8,`${n1(a/D2R)}°`,'end',15)
   +`<g transform="translate(${n1(px)} ${n1(py)}) rotate(${n1(a/D2R+3)})"><path d="M-44-3H40l8 3-8 4H-44z" fill="${WOOD}" stroke="var(--ink)" stroke-width="1.8"/><path d="M-10-4l26-6v5zM-44-4v-14h7l7 14z" fill="${WOOD}" stroke="var(--ink)" stroke-width="1.8"/></g>`
   +arrow(px,py,s*c*F,-c*c*F,BLUE)+arrow(px,py,-c*s*F,-s*s*F,ORG)+arrow(px,py,0,F,RED)+tx(px+s*c*F+10,py-c*c*F+8,'양력','start',15,'--blue',700)+tx(px-c*s*F-8,py-s*s*F-26,'항력','end',15,'--ink',700)+(left=>tx(px+(left?-10:10),py+F-2,'무게',left?'end':'start',15,'--red',700))(x*k*.33<30+8.5*'무게'.length&&py+F>Y+8);
  $('gt').textContent=`활공각 ${n1(a/D2R)}°, 거리 ${n1(x)}m`;$('gd').textContent=`양력 계수가 0.5이면 활공 속도는 ${n1(V)}m/s, 가라앉는 속도는 ${n2(sink)}m/s, 비행 시간은 ${n1(H/sink)}초입니다. 익면 하중을 4배로 하면 속도는 2배가 되지만 활공각은 바뀌지 않습니다.`});
});

inPage('stability',()=>{
// ── 정적 안정성 ── 무게 중심을 축으로 피치만 할 수 있는 모형. 날개의 가로세로비 6, 꼬리날개의 가로세로비 4
// 감쇠의 1.5는 1 + 내리흐름 기울기(0.5)로, 꼬리날개에 내리흐름이 늦게 닿는 효과이다
bind('bG bT',()=>{const x=R('bG')/100,Vh=R('bT'),AR=6,N=Aero.neutral(AR,4,Vh),sm=N-x,a6=2*Math.PI*Aero.slope(AR),c=.07,S=.0294,V=6,q=.5*rho*V*V,I=3.4e-4,lt=2.7,at=2*Math.PI*Aero.slope(4),Ma=-q*S*c*a6*sm/I,Mq=-q*S*c*at*Vh*lt*c/V/I*1.5;
  // 균형 받음각에서 4° 벗어난 상태로 놓은 뒤의 운동
  let a=4*D2R,w=0;const T=1.2,dt=.001,Q=[];for(let t=0;t<=T+1e-9;t+=dt){if(Math.round(t/dt)%8===0)Q.push([t,a/D2R]);const f=(a,w)=>Ma*a+Mq*w,k1=w,l1=f(a,w),k2=w+l1*dt/2,l2=f(a+k1*dt/2,k2);a+=k2*dt;w+=l2*dt;if(Math.abs(a)>.35)break}
  const X=130,L=300,cx=v=>X+v*L,Y=92,G=.6;$('bv').innerHTML=pa(`M${cx(-.22)} ${Y}H${cx(1.33)}`,'var(--ink)',6)+`<path d="M${cx(0)} ${Y-9}Q${cx(.06)} ${Y-20} ${cx(.35)} ${Y-18}L${cx(1)} ${Y-9}z" fill="${WOOD}" stroke="var(--ink)" stroke-width="2"/>`
   +pa(`M${cx(0)} ${Y+34}H${cx(1)}M${cx(0)} ${Y+28}v12M${cx(1)} ${Y+28}v12`,'var(--soft)',2)+tx(cx(.0),Y+58,'앞전 0%','middle',13)+tx(cx(1),Y+58,'뒷전 100%','middle',13)
   +pa(`M${n1(cx(N))} ${Y-26}V${Y+40}`,BLUE,4)+tx(cx(N)+(N>=x?8:-8),Y-32,`중립점 ${(N*100).toFixed(0)}%`,N>=x?'start':'end',15,'--blue',700)+`<circle cx="${n1(cx(x))}" cy="${Y}" r="11" fill="#fff" stroke="#17160f" stroke-width="2.5"/><path d="M${n1(cx(x))} ${Y}v-11a11 11 0 0 1 11 11zM${n1(cx(x))} ${Y}v11a11 11 0 0 1-11-11z" fill="#17160f"/>`+tx(cx(x)+(N>=x?-8:8),Y-32,`무게 중심 ${(x*100).toFixed(0)}%`,N>=x?'end':'start',15,'--red',700)
   +pa('M40 176V326M40 251H292','var(--ink)',1.6)+pa(P([40+0,251-Math.max(-74,Math.min(74,sm*8*26))*1],[292,251+Math.max(-74,Math.min(74,sm*8*26))]),sm>=0?BLUE:RED,4)+tx(48,184,'기수를 드는 모멘트','start',13)+tx(48,322,'기수를 숙이는 모멘트','start',13)+tx(292,244,'받음각 +','end',13)+`<circle cx="166" cy="251" r="5" fill="var(--ink)"/>`+tx(166,272,'균형','middle',13)
   +pa('M326 176V326M326 251H548','var(--ink)',1.6)+`<clipPath id="bc"><rect x="326" y="176" width="222" height="150"/></clipPath><g clip-path="url(#bc)">${pa(P(...Q.map(([t,v])=>[326+t/T*216,251-v*11])),sm>=0?BLUE:RED,3.5)}</g>`+tx(334,190,'받음각의 변화','start',13)+tx(548,268,T+'초','end',13)+tx(334,322,'4° 벗어난 상태로 놓았을 때','start',13);
  $('bt').textContent=`정적 여유 ${neg((sm*100).toFixed(1))}%: ${sm>.005?'안정':sm<-.005?'불안정':'중립'}`;
  $('bd').textContent=(sm>.005?'받음각이 커지면 기수를 숙이는 모멘트가 생겨 균형 상태로 돌아옵니다.'+(sm<.05?' 여유가 5%보다 작아 돌아오는 속도가 느립니다.':sm>.15?' 15%보다 크면 돌풍을 만났을 때 자세 변화가 빠르고 큽니다.':''):sm<-.005?'받음각이 커지면 기수를 더 드는 모멘트가 생겨 균형 상태에서 멀어집니다.':'어느 받음각에서나 모멘트가 거의 0이어서 돌아오려는 성질이 없습니다.')+' 중립점은 꼬리날개의 용적비가 클수록 뒤로 갑니다.'});
});

inPage('thrust',()=>{
// ── 추진력 ──
bind('tD tV tE',()=>{const d=R('tD')/100,V0=R('tV'),dv=R('tE'),A=Math.PI*d*d/4,Vd=V0+dv/2,m=rho*A*Vd,T=m*dv,Pw=T*Vd,eta=V0?V0/Vd:0,X=280,Y=150,h=34+d*200,h0=V0?Math.min(118,h*Math.sqrt(Vd/V0)):Math.min(118,h*2),h1=h*Math.sqrt(Vd/(V0+dv)),k=9;
  $('tv').innerHTML=`<path d="M20 ${n1(Y-h0)}C150 ${n1(Y-h0)} 200 ${n1(Y-h)} ${X} ${n1(Y-h)}S420 ${n1(Y-h1)} 540 ${n1(Y-h1)}V${n1(Y+h1)}C420 ${n1(Y+h1)} 360 ${n1(Y+h)} ${X} ${n1(Y+h)}S150 ${n1(Y+h0)} 20 ${n1(Y+h0)}z" fill="light-dark(#d5e8f5,#243c52)" stroke="${BLUE}" stroke-width="2"/>`+[-.5,0,.5].map(u=>(V0?arrow(36,Y+u*h0*1.3,V0*k,0,BLUE,3.5):'')+arrow(390,Y+u*h1*1.3,(V0+dv)*k*.8,0,BLUE,3.5)).join('')
   +`<path d="M${X} ${Y}q-13-${n1(h*.5)} 0-${n1(h)}q13 ${n1(h*.5)} 0 ${n1(h)}q13 ${n1(h*.5)} 0 ${n1(h)}q-13-${n1(h*.5)} 0-${n1(h)}z" fill="${WOOD}" stroke="var(--ink)" stroke-width="2.5"/><circle cx="${X}" cy="${Y}" r="9" fill="var(--ink)"/>`+arrow(X-8,Y,-Math.min(170,30+T*60),0,RED,7)+tx(X-20,Y-16,`추력 ${n2(T)}N`,'end',17,'--red',700)+tx(24,22,`들어오는 속도 ${V0}m/s`,'start',15)+tx(540,22,`나가는 속도 ${V0+dv}m/s`,'end',15)+tx(X,Y+h+24>286?286:Y+h+24,`회전면 Ø${Math.round(d*100)}cm`,'middle',15);
  $('tt').textContent=`추력 ${n2(T)}N, 필요한 동력 ${n1(Pw)}W`;$('td').textContent=`1초에 공기 ${(m*1000).toFixed(0)}g의 속도를 ${dv}m/s 늘립니다. ${(m*1000).toFixed(0)}g/s × ${dv}m/s = ${n2(T)}N입니다. ${V0?`이론상 최대 추진 효율은 ${(eta*100).toFixed(0)}%입니다.`:'제자리에서는 앞으로 나아가지 않으므로 추진 효율은 0%입니다.'} 실제 프로펠러는 날개의 항력과 회전하는 흐름 때문에 동력이 더 듭니다.`});
bind('rF rE rB',()=>{const f=R('rF')/100,ve=R('rE'),tb=R('rB'),X=v=>56+v/ (tb*2)*480,vi=-ve*Math.log(1-f),Q=[],n=80;let v=0,vm=0;for(let i=0;i<=n*2;i++){const t=tb*i/n;v=t<=tb?-ve*Math.log(1-f*t/tb)-g*t:vi-g*t;Q.push([t,v]);vm=Math.max(vm,v)}
  const top=Math.max(vi,vm)*1.1||1,lo=Math.min(0,...Q.map(q=>q[1])),Y=v=>30+(top-v)/(top-Math.max(lo,-top*.4))*240,T0=ve*f/tb,up=T0/g;
  $('rv').innerHTML=pa(`M56 24V280M56 ${n1(Y(0))}H540`,'var(--ink)',1.8)+pa(`M56 ${n1(Y(vi))}H540`,'var(--soft)',1.6,'stroke-dasharray="7 6"')+tx(536,Y(vi)-7,`중력이 없을 때 ${n1(vi)}m/s`,'end',14)+`<clipPath id="rc"><rect x="56" y="20" width="486" height="262"/></clipPath><g clip-path="url(#rc)">${pa(P(...Q.map(([t,v])=>[X(t),Y(v)])),RED,4)}</g>`+pa(`M${n1(X(tb))} 30V280`,'var(--soft)',1.4,'stroke-dasharray="4 4"')+tx(X(tb),298,`연소 끝 ${tb}초`,'middle',14)+tx(48,Y(0)+5,'0','end',14)+tx(14,18,'속도','start',14)
   +`<circle cx="${n1(X(tb))}" cy="${n1(Y(vi-g*tb))}" r="6" fill="var(--board)" stroke="${RED}" stroke-width="3"/>`;
  $('rt').textContent=`연소가 끝날 때 ${neg(n1(vi-g*tb))}m/s`;$('rd').textContent=`속도 증가량은 ${ve} × ln(1 ÷ ${n2(1-f)}) = ${n1(vi)}m/s이고, ${tb}초 동안 중력이 ${n1(g*tb)}m/s를 줄입니다. 출발할 때의 추력은 무게의 ${n1(up)}배입니다. ${up<1?'추력이 무게보다 작아 처음에는 떠오르지 못합니다. 그래프는 받침대가 없다고 가정한 값입니다.':'공기 저항은 계산에 넣지 않았습니다.'}`});
});
inPage('attitude',()=>{
// ── 각운동량과 자세 제어 ── 처음에 모두 멈춰 있던 위성. 휠의 회전수는 몸체에 대한 값이고 반시계 방향이 양수다
bind('aW aJ aI aT',()=>{const W=R('aW'),J=R('aJ')*1e-6,I=R('aI')*1e-3,T=R('aT')*1e-6,om=W*Math.PI/30,w=-om*J/(I+J),Hb=I*w,Hw=J*(w+om),X=150,Y=150,turn=(r,v,c,k)=>{if(!v)return'';const a=Math.min(5.2,.5+Math.abs(v)*k),q=v>0?-1:1,a0=-Math.PI/2-q*a/2,p=t=>[X+r*Math.cos(t),Y+r*Math.sin(t)],e=p(a0+q*a),h=a0+q*a+q*Math.PI/2;
    return`<path d="M${p(a0).map(n1).join(' ')}A${r} ${r} 0 ${a>Math.PI?1:0} ${q>0?1:0} ${e.map(n1).join(' ')}" fill="none" stroke="${c}" stroke-width="5"/><path d="M12 0L-7-8V8z" fill="${c}" transform="translate(${e.map(n1).join(' ')}) rotate(${n1(h/D2R)})"/>`};
  const M=Math.max(1e-4,Math.abs(Hw)),bar=(y,n,H,c)=>{const u=H/M*100;return tx(320,y-10,n,'start',15)+re(u<0?430+u:430,y,Math.abs(u),22,c)+pa(`M430 ${y-3}v28`,'var(--ink)',2)+tx(544,y-10,neg((H*1000).toFixed(2)),'end',15,'--ink',700)};
  $('av').innerHTML=re(X-150+4,Y-34,82,68,'light-dark(#3d5f9e,#5a7fc4)','var(--ink)',2)+re(X+64,Y-34,82,68,'light-dark(#3d5f9e,#5a7fc4)','var(--ink)',2)+re(X-64,Y-64,128,128,'light-dark(#e8dcb8,#5b5030)','var(--ink)',6,3)+`<circle cx="${X}" cy="${Y}" r="36" fill="light-dark(#e9a21b,#b87a10)" stroke="var(--ink)" stroke-width="2.5"/><circle cx="${X}" cy="${Y}" r="7" fill="var(--ink)"/>`+turn(48,W,BLUE,.0006)+turn(112,w/D2R,RED,.05)
   +tx(320,40,'각운동량 (mN·m·s)','start',15,'--ink',700)+bar(84,'휠',Hw,BLUE)+bar(154,'몸체',Hb,RED)+tx(320,226,'합계 0','start',16,'--ink',700);
  const Hm=J*6000*Math.PI/30,h=Hm/T/3600;$('at').textContent=`몸체 ${neg((w/D2R).toFixed(1))}°/s`;
  $('ad').textContent=`${W?`90° 회전에 ${(90/Math.abs(w/D2R)).toFixed(0)}초가 걸립니다. `:'휠이 멈추면 몸체도 멈춥니다. '}휠의 최고 회전수가 6000rpm이면 저장할 수 있는 각운동량은 ${(Hm*1000).toFixed(1)}mN·m·s이고, 바깥의 토크가 한 방향으로 계속 걸리면 ${h>=48?(h/24).toFixed(1)+'일':h.toFixed(1)+'시간'} 만에 포화됩니다.`});
});
}
