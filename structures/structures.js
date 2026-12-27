// 구조 기초의 직접 조작하는 실험. 트러스의 부재력은 truss.js로 계산한다
{
const g0=9.81,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tx=(x,y,s,a='middle',z=16,c='--ink',w=400)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="var(${c})">${s}</text>`;
const halo=(x,y,s,c,z=16)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="${z}" font-weight="700" fill="${c}" style="paint-order:stroke" stroke="var(--board)" stroke-width="5" stroke-linejoin="round">${s}</text>`;
const pa=(d,c='var(--ink)',w=2,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
const re=(x,y,w,h,f,s='none',r=0,k=2)=>`<rect x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${Math.max(0,w).toFixed(1)}" height="${Math.max(0,h).toFixed(1)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const ci=(x,y,r,f,s='none',k=2)=>`<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const arr=(a,b,c,d,col='var(--red)',w=4)=>{const l=Math.hypot(c-a,d-b);if(l<3)return'';const x=(c-a)/l,y=(d-b)/l,h=Math.min(14,l*.6),q=h*.5;return pa(`M${a} ${b}L${c-x*h*.8} ${d-y*h*.8}`,col,w)+`<path d="M${c} ${d}L${c-x*h-y*q} ${d-y*h+x*q}L${c-x*h+y*q} ${d-y*h-x*q}z" fill="${col}"/>`};
const f1=(v,n=3)=>Math.abs(v)<1e-9?'0':String(+(+v).toPrecision(n)).replace('-','−'),big=v=>v>=1000?Math.round(+v.toPrecision(3)).toLocaleString('ko-KR'):f1(v);
const sg=v=>Math.abs(v)<.05?'0':(v>0?'+':'−')+(Math.abs(v)<9.95?Math.abs(v).toFixed(1):Math.abs(v).toFixed(0));
const R=id=>{const e=$(id),b=e.parentNode.querySelector('b');if(b)b.textContent=(+e.value)+(e.dataset.u||'');return +e.value};
const bind=(ids,f)=>{ids.split(' ').forEach(i=>$(i).oninput=f);f()};
const WOODC='light-dark(#d9b57c,#7d6136)',line=(f,n,x0,x1)=>'M'+Array.from({length:n+1},(_,i)=>`${(x0+(x1-x0)*i/n).toFixed(1)} ${f(i/n).toFixed(1)}`).join('L');
// 화면에 보이는 동안에만 움직인다. step이 false를 돌려주면 멈춘다
const loop=(svg,step)=>{let on=false,vis=true,id=0,last=0;const tick=t=>{id=0;if(!on||!vis)return;const go=step(Math.min(.05,(t-last)/1000));last=t;if(go===false){on=false;return}id=requestAnimationFrame(tick)},kick=()=>{if(on&&vis&&!id){last=performance.now();id=requestAnimationFrame(tick)}};
  new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;kick()}).observe(svg);return v=>{on=v;kick()}};

inPage('hs',()=>{
// ── 첫 화면: 물탱크 → 보 → 기둥 → 기초 ── 층마다 바닥 무게 1,000kg을 두 기둥이 절반씩 받는다
{const ko=v=>Math.round(v).toLocaleString('ko-KR'),draw=()=>{const u=+$('hX').value/100,m=+$('hM').value,F=1000,L=[m*(1-u)+F/2,m*(1-u)+F],Q=[m*u+F/2,m*u+F],x0=130,x1=510,x=x0+(x1-x0)*u,ink='#17160f',on='var(--onsign)',w=v=>10+v/100;
  const col=(X,y,h,v)=>`<rect x="${X-w(v)/2}" y="${y}" width="${w(v)}" height="${h}" fill="#1f5fae"/>`,T=(X,y,s,c=on,z=18,a='middle')=>`<text x="${X}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`,s=m?34+m*.022:0;
  $('hs').innerHTML=`<rect x="20" y="352" width="600" height="40" fill="#8c6a42"/>`+col(x0,118,96,L[0])+col(x1,118,96,Q[0])+col(x0,232,96,L[1])+col(x1,232,96,Q[1])
    +`<rect x="${x0-32}" y="100" width="${x1-x0+64}" height="18" fill="${ink}"/><rect x="${x0-32}" y="214" width="${x1-x0+64}" height="18" fill="${ink}"/>`+[x0,x1].map(X=>`<path d="M${X-24} 328h48l22 24h-92z" fill="#6f6c60"/>`).join('')
    +(m?`<rect x="${x-s*.6}" y="${100-s}" width="${s*1.2}" height="${s}" rx="6" fill="#c8201c"/>`+`<path d="M${x} 126V140H${x0+w(L[0])/2+8}M${x} 140H${x1-w(Q[0])/2-8}" fill="none" stroke="#c8201c" stroke-width="4" stroke-dasharray="9 6"/>`:'')
    +T(x0+40,172,ko(L[0])+'kg',on,18,'start')+T(x1-40,172,ko(Q[0])+'kg',on,18,'end')+T(x0+40,286,ko(L[1])+'kg',on,18,'start')+T(x1-40,286,ko(Q[1])+'kg',on,18,'end')+T(x0,380,'기초 '+f1(L[1]*g0/1000)+'kN','#fff',19)+T(x1,380,'기초 '+f1(Q[1]*g0/1000)+'kN','#fff',19);
  $('hXo').textContent=Math.round(u*100)+'%';$('hMo').textContent=m.toLocaleString('ko-KR')+'kg';$('hsay').textContent=`기둥 옆의 숫자는 그 기둥이 받치는 질량입니다. 물탱크의 ${Math.round((1-u)*100)}%는 왼쪽 기둥, ${Math.round(u*100)}%는 오른쪽 기둥으로 전달됩니다. 층마다 바닥의 질량 1,000kg이 더해지므로 아래층 기둥의 압축력이 더 큽니다.`};
$('hX').oninput=$('hM').oninput=draw;draw()}
});

inPage('load',()=>{
// ── 보의 반력과 휨 모멘트 ──
bind('lX lM lB',()=>{const x=R('lX'),m=R('lM'),b=R('lB'),W=m*g0,B=W*x/b,A=W-B,k=4.6,X=v=>50+v*k,y=112,q=62/(40*g0),M=v=>(A*v-W*Math.max(0,v-x)+B*Math.max(0,v-b))/100,mx=x<=b?M(x):M(b),y2=mx<-1e-9?352:278,mk=66/Math.max(Math.abs(mx),1e-6);
  const s=26+m*1.5,re2=(v,p)=>v>=0?arr(X(p),y+56+v*q,X(p),y+30,'var(--blue)'):arr(X(p),y+30,X(p),y+56-v*q,'var(--red)');
  $('lv').innerHTML=re(X(0),y,100*k,12,WOODC,'var(--ink)')+re(X(x)-s/2,y-s,s,s,'var(--panel)','var(--ink)')+tx(X(x),y-s-8,m+'kg','middle',16,'--ink',700)+[0,b].map(p=>`<path d="M${X(p)} ${y+13}l-9 15h18z" fill="var(--ink)"/>`).join('')
    +re2(A,0)+re2(B,b)+tx(X(0)+14,y+50,f1(A)+'N','start',17,A<0?'--red':'--blue',700)+tx(X(b)-14,y+50,f1(B)+'N','end',17,'--blue',700)
    +pa(`M${X(0)} ${y2}H${X(100)}`,'var(--ink)',2)+`<path d="M${X(0)} ${y2}`+Array.from({length:101},(_,i)=>`L${X(i).toFixed(1)} ${(y2+M(i)*mk).toFixed(1)}`).join('')+`L${X(100)} ${y2}z" fill="light-dark(#f3b8b2,#6e2b26)" stroke="var(--red)" stroke-width="2.5"/>`+tx(X(0),y2+(mx<-1e-9?20:-14),'휨 모멘트','start',15)+tx(Math.max(90,Math.min(470,X(x<=b?x:b))),mx>=0?y2+90:y2-74,f1(mx)+'N·m','middle',16,'--red',700);
  $('lt').textContent=`왼쪽 ${f1(A)}N + 오른쪽 ${f1(B)}N = ${f1(W)}N`;
  $('ld').textContent=(A<-.01?'하중이 오른쪽 받침점 밖에 있어 왼쪽 끝이 들립니다. 왼쪽 받침점은 보를 아래로 당겨야 하므로 볼트로 고정하거나 무거운 추를 얹어야 합니다. ':`오른쪽 반력은 ${f1(W)}N × ${x} ÷ ${b}이고, 나머지를 왼쪽이 받칩니다. `)+`휨 모멘트가 가장 큰 곳은 ${x<=b?'하중의 위치':'오른쪽 받침점'}이고 크기는 ${f1(Math.abs(mx))}N·m입니다.`});
});

inPage('truss',()=>{
// ── 트러스 세 종류 ── 절점 0~4는 아래
const TR=(k,h)=>{const p=100,B=[0,1,2,3,4].map(i=>[i*p,0]);
  if(k===2)return{nodes:[...B,...[0,1,2,3].map(i=>[(i+.5)*p,h])],members:[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8],...[0,1,2,3].flatMap(i=>[[i,5+i],[5+i,i+1]])],top:[4,5,6]};
  return{nodes:[...B,[p,h],[2*p,h],[3*p,h]],members:[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[0,5],[4,7],[1,5],[2,6],[3,7],...(k?[[1,6],[3,6]]:[[5,2],[7,2]])],top:[4,5]}};
const TNAME=['프랫','하우','워런'];
bind('tK tX tM tH',()=>{const k=+$('tK').value,x=R('tX'),W=R('tM'),h=R('tH'),t=TR(k,h),i=Math.min(3,Math.floor(x/100)),u=x/100-i,sol=trussSolve({...t,supports:[[0,0],[0,1],[4,1]],loads:[[i,0,-W*(1-u)],[i+1,0,-W*u]]}),N=sol.N,mx=Math.max(...N.map(Math.abs),1e-9),s=1.14,X=v=>52+v*s,Y=v=>216-v*s;let o='',lab='';
  t.members.forEach(([a,b],m)=>{const p=t.nodes[a],q=t.nodes[b],v=N[m],r=Math.abs(v)/mx,c=Math.abs(v)<.05?'var(--soft)':v>0?'var(--red)':'var(--blue)';o+=pa(`M${X(p[0])} ${Y(p[1])}L${X(q[0])} ${Y(q[1])}`,c,(3+r*9).toFixed(1),`stroke-linecap="round" opacity="${(.45+.55*r).toFixed(2)}"`);
    const w=p[1]===q[1]?(p[1]?-12:23):6;lab+=halo(X(p[0]+(q[0]-p[0])/2),Y(p[1]+(q[1]-p[1])/2)+w,sg(v),c)});
  o+=t.nodes.map(p=>ci(X(p[0]),Y(p[1]),5.5,'var(--board)','var(--ink)',2.5)).join('')+lab+arr(X(x),Y(0)+34,X(x),Y(0)+74,'var(--ink)',5)+tx(Math.max(40,Math.min(520,X(x))),Y(0)+94,W+'N','middle',17,'--ink',700)
    +[0,400].map((p,n)=>`<path d="M${X(p)} ${Y(0)+7}l-9 15h18z" fill="var(--ink)"/>`+(Math.abs(x-p)<70?'':tx(X(p),Y(0)+42,f1(sol.R[1+n])+'N','middle',15))).join('');
  $('tv').innerHTML=o;const M=c=>sol.R[1]*c-W*(1-u)*Math.max(0,c-i*100)-W*u*Math.max(0,c-(i+1)*100),c=Math.min(...N),T=Math.max(...N),mid=k===2?N[5]:N[4];
  $('tt').textContent=`최대 인장 ${f1(Math.max(0,T))}N, 최대 압축 ${f1(Math.max(0,-c))}N`;
  const Fc=k===1?-M(100)/h:-M(200)/h; // 단면법: 자른 세 부재 가운데 둘이 만나는 절점에 대한 모멘트
  $('td').textContent=mx<1e-6?'하중이 받침점의 바로 위에 있어 부재에 힘이 생기지 않습니다.':`${TNAME[k]} 트러스는 절점 ${t.nodes.length}개, 부재 ${t.members.length}개이고 ${t.members.length} + 3 = 2 × ${t.nodes.length}입니다. 단면법으로 구한 ${k===2?'가운데 위현재':'왼쪽 위현재'}의 힘은 휨 모멘트 ÷ 높이 = ${f1(Math.abs(Fc))}N이고, 절점법의 값 ${f1(Math.abs(mid))}N과 같습니다.`});

// ── 사각형과 가새 ──
bind('qF qB',()=>{const F=R('qF'),b=$('qB').checked,w=180,h=140,a=!b&&F?.42:0,x=170,y=226,dx=h*Math.sin(a),dy=h*Math.cos(a),P=[[x,y],[x+dx,y-dy],[x+w+dx,y-dy],[x+w,y]],N=F*Math.hypot(w,h)/w,L=(p,q,c,k=8)=>pa(`M${p.map(v=>v.toFixed(1))}L${q.map(v=>v.toFixed(1))}`,c,k,'stroke-linecap="round"');
  $('qv').innerHTML=(a?pa(`M${x} ${y}V${y-h}H${x+w}V${y}`,'var(--line)',3,'stroke-dasharray="7 6"'):'')+L(P[0],P[1],'var(--ink)')+L(P[1],P[2],b&&F?'var(--blue)':'var(--ink)')+L(P[2],P[3],b&&F?'var(--blue)':'var(--ink)')+(b?L(P[0],P[2],F?'var(--red)':'var(--ink)',F?6+F*.1:6):'')+P.map(p=>ci(...p,8,'var(--board)','var(--ink)',3)).join('')+pa('M130 238H390','var(--ink)',4)
    +(F?arr(P[1][0]-24-F*1.2,P[1][1],P[1][0]-12,P[1][1],'var(--ink)',5)+tx(P[1][0]-26-F*.6,P[1][1]-14,F+'N','middle',17,'--ink',700):'')+(b&&F?halo(x+w/2+24,y-h/2+28,'+'+f1(N)+'N','var(--red)',17)+halo(x+w/2,y-h-14,'−'+F+'N','var(--blue)',17)+halo(x+w+44,y-h/2,'−'+f1(F*h/w)+'N','var(--blue)',17):'');
  $('qt').textContent=!F?'힘이 없어 모양이 유지됩니다.':b?`가새의 인장력 ${f1(N)}N`:'옆으로 기울어 무너집니다.';
  $('qd').textContent=b?'왼쪽 위 절점을 오른쪽으로 밀면 대각선이 늘어나려고 하므로 가새에 인장력이 생깁니다. 인장력의 가로 성분이 미는 힘과 같습니다. 반대쪽으로 밀면 같은 크기의 압축력이 되므로 좌굴도 확인합니다.':'핀으로 이은 사각형은 부재가 4개이고 필요한 수(2 × 4 − 3 = 5)보다 하나 적습니다. 아주 작은 힘으로도 기울기 시작합니다.'});
});

inPage('buckling',()=>{
// ── 좌굴 ── E(MPa), 압축 강도나 항복 강도(MPa)
const MT=[['바스우드',10100,32.6,'압축 강도'],['황자작나무',13900,56.3,'압축 강도'],['발사',3400,14.9,'압축 강도'],['연강',205000,245,'항복 강도'],['알루미늄 6061-T6',69000,276,'항복 강도']];
$('bM').innerHTML=MT.map((m,i)=>`<option value="${i}">${m[0]}</option>`).join('');
bind('bM bK bB bT bL',()=>{const[n,E,fc,kind]=MT[$('bM').value],K=+$('bK').value,b=R('bB'),t=R('bT'),L=R('bL'),I=Math.max(b,t)*Math.min(b,t)**3/12,A=b*t,Pe=l=>Math.PI**2*E*I/(K*l)**2,Pc=fc*A,P=Math.min(Pe(L),Pc),lc=Math.PI*Math.sqrt(E*I/Pc)/K,sl=K*L/Math.sqrt(I/A),gy=306,gh=236,gx=222,gw=310,Y=v=>gy-gh*Math.min(1.12,v/Pc),X=l=>gx+gw*l/500,buck=Pe(L)<Pc;
  const y0=330,h=60+L*.44,x=96,amp=buck?26:0,shape=u=>K===1?Math.sin(Math.PI*u):K===.5?(1-Math.cos(2*Math.PI*u))/2:K===2?1-Math.cos(Math.PI*u/2):(()=>{const z=4.4934*u;return(Math.sin(z)-4.4934*Math.cos(z)+4.4934*(1-u))/6.283})(),pt=u=>[x+amp*shape(u)*(K===2?.9:1),y0-h*u],w=Math.max(4,Math.min(22,Math.min(b,t)*1.6));
  const fix=(X0,Y0,d)=>pa(`M${X0-28} ${Y0}H${X0+28}`,'var(--ink)',4)+[-22,-10,2,14].map(q=>pa(`M${X0+q} ${Y0}l8 ${d*9}`,'var(--ink)',1.6)).join(''),pin=(X0,Y0)=>ci(X0,Y0,6,'var(--board)','var(--ink)',3),top=pt(1);
  $('bv').innerHTML=pa('M'+Array.from({length:41},(_,i)=>pt(i/40).map(v=>v.toFixed(1)).join(' ')).join('L'),buck?'var(--blue)':WOODC,w)+(K===1?pin(...pt(0))+pa(`M${x-28} ${y0+7}h56`,'var(--ink)',4):fix(x,y0+2,1))+(K===.5?fix(top[0],top[1]-2,-1):K===2?'':pin(...top))+arr(top[0],Math.max(6,top[1]-48),top[0],top[1]-(K===2?3:K===.5?13:8),'var(--red)',5)
    +pa(`M${gx} 46V${gy}H${gx+gw+6}`)+tx(gx,34,'파괴 하중 (N)','start',15)+tx(gx+gw+6,gy+40,'길이 (mm)','end',15)+[100,200,300,400,500].map(l=>pa(`M${X(l)} ${gy}v6`,'var(--ink)',1.5)+tx(X(l),gy+22,l,'middle',14)).join('')
    +pa(`M${gx} ${Y(Pc)}H${gx+gw}`,'var(--soft)',2,'stroke-dasharray="7 5"')+tx(gx+gw,Y(Pc)-8,`압축 파괴 ${big(Pc)}N`,'end',15,'--soft')+pa(line(u=>Y(Pe(1+u*499)),400,X(1),X(500)),'var(--blue)',2,'stroke-dasharray="4 4"')+pa(line(u=>Y(Math.min(Pc,Pe(1+u*499))),400,X(1),X(500)),'var(--red)',3.5)+ci(X(L),Y(P),8,'var(--red)')+(lc<500?pa(`M${X(lc)} ${gy}V${Y(Pc)}`,'var(--line)',1.5):'');
  $('bt').textContent=buck?`좌굴 하중 ${big(P)}N (${big(P/g0)}kg)`:`압축 파괴 하중 ${big(P)}N (${big(P/g0)}kg)`;
  $('bd').textContent=(buck?`${n}의 ${kind}로 계산한 하중 ${big(Pc)}N보다 먼저 옆으로 휩니다. `:`좌굴 하중 ${big(Pe(L))}N보다 ${kind}로 정해지는 하중이 작습니다. `)+`단면 2차 모멘트는 ${f1(I)}mm⁴, 세장비는 ${Math.round(sl)}입니다. 두 하중이 같아지는 길이는 ${Math.round(lc)}mm입니다.`});
});

inPage('vibration',()=>{
// ── 건물 모형의 자유 진동 ──
{let t=9,fn=1,run;const draw=()=>{const m=+$('nM').value/1000,h=+$('nH').value,th=+$('nT').value,I=10*th**3/12,k=4*12*10100*I/h**3*1000;fn=Math.sqrt(k/m)/2/Math.PI;const slow=Math.max(1,Math.ceil(fn/2.5)),w=2*Math.PI*fn/slow,d=t>8?0:34*Math.exp(-.03*w*t)*Math.cos(w*t),H=60+h*.45,y=284,x=[190,370],s=34+m*18,S=u=>d*u*u*(3-2*u);
  $('nv').innerHTML=pa('M60 284H500','var(--ink)',4)+re(120,y-10,320,10,'var(--soft)')+x.map(X=>pa('M'+Array.from({length:21},(_,i)=>`${(X+S(i/20)).toFixed(1)} ${(y-10-H*i/20).toFixed(1)}`).join('L'),WOODC,th*3.2)).join('')+re(150+d,y-10-H-s,260,s,'light-dark(#1f7a86,#3fa3b0)','var(--ink)',4)+`<text x="${280+d}" y="${y-4-H-s/2}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">${$('nM').value}g</text>`
    +pa(`M464 ${y-10}V${y-10-H}M456 ${y-10}h16M456 ${y-10-H}h16`,'var(--soft)',1.6)+tx(476,y-4-H/2,h+'mm','start',15)+tx(280,316,slow>1?`실제 속도의 ${slow}분의 1`:'실제 속도','middle',15,'--soft');return[k,m]};
  const say=()=>{['nM','nH','nT'].forEach(R);const[k,m]=draw();$('nt').textContent=`고유 진동수 ${f1(fn)}Hz, 주기 ${f1(1/fn)}초`;$('nd').textContent=`강성은 ${big(k)}N/m입니다. 지붕을 10mm 밀려면 ${f1(k*.01)}N이 필요합니다. 10초에 ${f1(fn*10)}번 왕복합니다.`};
  run=loop($('nv'),dt=>{t+=dt;draw();return t<8});$('nb').onclick=()=>{t=0;run(true)};bind('nM nH nT',say)}

// ── 지반의 진동에 대한 응답 ── 가속도 전달률과 지반에 대한 상대 변위
{let ph=0,on=false,run;const Z=[.05,.2,.2],ISO=.4,TT=(f,fn,z)=>{const r=f/fn,d=Math.hypot(1-r*r,2*z*r);return[Math.hypot(1,2*z*r)/d,r*r/d,Math.atan2(2*z*r,1-r*r)]},C=['var(--red)','var(--blue)','light-dark(#1b7a3d,#6fd08e)'],NM=['내진','제진','면진'];
const par=()=>{const k=+$('eK').value,n=+$('eN').value,f=+$('eF').value;return[k,n,f,...TT(f,k===2?ISO:n,Z[k])]};
const draw=()=>{const[k,n,f,T,Q,fi]=par(),G=9,g=G*Math.cos(ph),rel=Math.min(52,Q*G)*Math.cos(ph-fi),y=184,X=290+g,iso=k===2,S=u=>rel*u*u*(3-2*u),by=iso?y-22:y-8,bx=iso?rel:0;
  const col=x=>pa('M'+Array.from({length:17},(_,i)=>`${(X+x+(iso?bx:S(i/16))).toFixed(1)} ${(by-96*i/16).toFixed(1)}`).join('L'),'var(--ink)',9);
  $('ea').innerHTML=re(110+g,y-8,360,16,'light-dark(#b59a6a,#6b5836)')+(iso?[-60,60].map(x=>`<path d="M${X+x-20} ${y-8}h40l${bx.toFixed(1)} -8h-40z" fill="${C[2]}"/>`).join('')+re(X+bx-92,y-24,184,9,'var(--ink)'):'')+col(-64)+col(64)+(k===1?pa(`M${X-60} ${by-4}L${(X-60+(120+rel)*.45).toFixed(1)} ${by-44}`,C[1],5)+pa(`M${(X-60+(120+rel)*.38).toFixed(1)} ${by-37}L${(X+60+rel).toFixed(1)} ${by-90}`,C[1],11):'')+re(X+rel-86,by-120,172,26,'light-dark(#1f7a86,#3fa3b0)','var(--ink)',3)+arr(70,y,70+g*3+(g>0?14:-14),y,'var(--ink)',4)+tx(66,y-14,'지반','middle',15)};
const plot=()=>{const[k,n,f,T,Q]=par(),gx=56,gw=480,gy=362,gh=120,X=v=>gx+gw*v/8,Y=v=>gy-gh*Math.min(5.2,v)/5;
  $('ev').innerHTML='<g id="ea"></g>'+[1,2,3,4,5].map(v=>pa(`M${gx} ${Y(v)}H${gx+gw}`,'var(--line)',1)+tx(gx-7,Y(v)+5,v,'end',13,'--soft')).join('')+pa(`M${gx} ${gy-gh-8}V${gy}H${gx+gw}`)+[1,2,3,4,5,6,7,8].map(v=>tx(X(v),gy+17,v,'middle',13)).join('')+tx(gx+gw,gy+34,'지반의 진동수 (Hz)','end',14)+tx(gx,gy-gh-14,'지붕 가속도 ÷ 지반 가속도','start',14)
    +[0,1,2].map(i=>pa(line(u=>Y(TT(.02+u*7.98,i===2?ISO:n,Z[i])[0]),400,X(.02),X(8)),C[i],i===k?4:1.8,`opacity="${i===k?1:.55}"`)).join('')+[0,1,2].map(i=>`<text x="${gx+gw-150+i*54}" y="${gy-gh-14}" font-size="14" font-weight="700" fill="${C[i]}">${NM[i]}</text>`).join('')+ci(X(f),Y(T),7,C[k],'var(--board)');draw();
  $('et').textContent=`지붕의 가속도는 지반의 ${f1(T)}배`;$('ed').textContent=k===2?`면진 받침의 이동 거리는 지반이 움직인 거리의 ${f1(Q)}배입니다. ${f<.57?'지반이 받침의 고유 진동수에 가깝게 느리게 흔들려 가속도가 줄지 않습니다. 면진은 느린 진동에 불리합니다.':'건물은 거의 제자리에 있고 받침이 변형되어 지반의 움직임을 흡수합니다.'}`:`기둥의 위아래가 어긋나는 거리는 지반이 움직인 거리의 ${f1(Q)}배입니다. ${f/n>.7&&f/n<1.4?(k?'공진에 가깝지만 감쇠 장치가 진동 에너지를 줄여 응답이 내진 구조보다 작습니다.':'고유 진동수에 가까워 흔들림이 크게 늘어납니다. 구조를 제진이나 면진으로 바꿔 비교해 보세요.'):f<n?'지반이 느리게 흔들려 건물이 지반과 거의 함께 움직입니다.':'지반이 빠르게 흔들려 지붕이 따라 움직이지 못하고 기둥이 변형됩니다.'}`};
run=loop($('ev'),dt=>{ph=(ph+dt*2*Math.PI*Math.min(3,+$('eF').value))%(2*Math.PI);draw()});
$('eb').onclick=()=>{on=!on;$('eb').textContent=on?'흔들기 멈추기':'흔들기 시작';$('eb').setAttribute('aria-pressed',on);run(on)};
bind('eK eN eF',()=>{R('eN');R('eF');plot()})}
});

inPage('test',()=>{
// ── 시험값과 허용 하중 ──
bind('s1 s2 s3 sF',()=>{const v=['s1','s2','s3'].map(i=>Math.max(0,+$(i).value||0)),F=Math.max(1,+$('sF').value||1),mn=Math.min(...v),av=(v[0]+v[1]+v[2])/3,sd=Math.sqrt(v.reduce((s,x)=>s+(x-av)**2,0)/2),mx=Math.max(...v,1),Y=x=>246-x/mx*196,al=mn/F;
  $('sv').innerHTML=pa('M50 34V246H540')+pa(`M50 ${Y(av)}H400`,'var(--ink)',1.8,'stroke-dasharray="6 5"')+v.map((x,i)=>re(90+i*100,Y(x),62,246-Y(x),x===mn?'var(--red)':'var(--soft)')+halo(121+i*100,Y(x)-8,f1(x)+'kg','var(--ink)')+tx(121+i*100,268,'시험 '+(i+1),'middle',15)).join('')+tx(408,Y(av)+5,`평균 ${f1(av)}kg`,'start',15)+re(426,Y(al),62,246-Y(al),'var(--blue)')+tx(457,Y(al)-8,f1(al)+'kg','middle',16,'--blue',700)+tx(457,268,'허용 하중','middle',15);
  $('st').textContent=`허용 하중 ${f1(mn)} ÷ ${F} = ${f1(al)}kg`;$('sd').textContent=`평균은 ${f1(av)}kg, 표준 편차는 ${f1(sd,2)}kg으로 평균의 ${av?Math.round(sd/av*100):0}%입니다. `+(av&&sd/av>.15?'편차가 큽니다. 제작 방법과 재료의 차이를 줄이고 시험 횟수를 늘립니다.':'편차가 작은 편입니다. 세 번의 시험으로는 더 약한 경우가 빠질 수 있으므로 안전율을 충분히 둡니다.')});
});
}
