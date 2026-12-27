// 광학 기초의 직접 조작하는 실험. 렌즈의 수차는 구면마다 스넬의 법칙으로 계산하고, 상의 위치는 근축 공식으로 계산한다
{
const D2R=Math.PI/180,tx=(x,y,s,a='middle',z=16,c='--ink',w=400)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="var(${c})" style="paint-order:stroke" stroke="var(--board)" stroke-width="4">${s}</text>`;
const pa=(d,c='var(--ink)',w=2,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
const re=(x,y,w,h,f,s='none',r=0,k=2,e='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}" ${e}/>`;
const f1=(v,n=3)=>String(+(+v).toPrecision(n)).replace('-','−'),n1=v=>v.toFixed(1),P=(...p)=>'M'+p.map(q=>q.map(n1).join(' ')).join('L');
const head=(x,y,a,c,h=13)=>`<path d="M0 0L${-h} ${-h*.45}V${h*.45}z" fill="${c}" transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(a/D2R)})"/>`;
const R=id=>{const e=$(id),b=e.parentNode.querySelector('b');if(b)b.textContent=(+e.value)+(e.dataset.u||'');return +e.value};
const bind=(ids,f)=>{ids.split(' ').forEach(i=>$(i).oninput=f);f()};
const pickOne=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));f(+b.dataset.v)};
const GLASS='light-dark(#bfe6f2,#2f6b80)',RED='var(--red)',BLUE='var(--blue)',ORG='light-dark(#d06a00,#ffb14d)';
// 파장(nm)의 색. 화면 표시를 위한 근사값
const hue=l=>{const s=(a,b)=>Math.max(0,Math.min(1,(l-a)/(b-a)));const r=l<440?.45*(1-s(410,440)):s(490,580),g=l<490?s(440,490):1-s(580,645),b=1-s(490,510),k=l<420?.45+.55*s(385,420):l>680?1-.55*s(680,740):1;return`rgb(${[l<440?.35+r*.5:r,g,b].map(v=>Math.round(255*Math.pow(v*k,.8))).join()})`};
// 셀마이어 식의 굴절률. 파장은 nm, 계수는 SCHOTT의 값
const sell=(B,C)=>l=>{const x=(l/1000)**2;return Math.sqrt(1+B.reduce((a,b,i)=>a+b*x/(x-C[i]),0))};
const nBK7=sell([1.03961212,.231792344,1.01046945],[.00600069867,.0200179144,103.560653]),nSF11=sell([1.73759695,.313747346,1.89878101],[.013188707,.0623068142,155.23629]);
// 굴절. d와 N은 단위 벡터, mu=n1/n2. 전반사이면 null
const bend=(d,N,mu)=>{let c=-(d[0]*N[0]+d[1]*N[1]);if(c<0){N=[-N[0],-N[1]];c=-c}const k=1-mu*mu*(1-c*c);return k<0?null:[mu*d[0]+(mu*c-Math.sqrt(k))*N[0],mu*d[1]+(mu*c-Math.sqrt(k))*N[1]]};
const mirror=(d,N)=>{const c=d[0]*N[0]+d[1]*N[1];return[d[0]-2*c*N[0],d[1]-2*c*N[1]]};

inPage('hs',()=>{
// ── 첫 화면: 프리즘 ── N-SF11 정삼각형 프리즘. 각도를 과장하지 않는다
bind('hA',()=>{const i=+$('hA').value*D2R,S=210,A=[268,78],h=S*Math.sqrt(3)/2,B=[A[0]-S/2,A[1]+h],C=[A[0]+S/2,A[1]+h],NL=[-Math.cos(30*D2R),-.5],NR=[Math.cos(30*D2R),-.5],p0=[A[0]-S*.27,A[1]+h*.54];
  // 왼쪽 면의 바깥 법선에서 아래쪽으로 i만큼 기운 방향에서 들어온다
  const a=Math.atan2(NL[1],NL[0])-i,src=[Math.cos(a),Math.sin(a)],d=[-src[0],-src[1]],hitLine=(p,d,q,n)=>{const t=((q[0]-p[0])*n[0]+(q[1]-p[1])*n[1])/(d[0]*n[0]+d[1]*n[1]);return[p[0]+d[0]*t,p[1]+d[1]*t]};
  let s='';const out={};for(let l=400;l<=700;l+=6){const n=nSF11(l),u=bend(d,NL,1/n),q=hitLine(p0,u,A,NR),o=bend(u,NR,n);s+=pa(P(p0,q),hue(l),2.4,'opacity=".8"');
    if(o){s+=pa(P(q,[q[0]+o[0]*430,q[1]+o[1]*430]),hue(l),4.4);out[l]=Math.acos(d[0]*o[0]+d[1]*o[1])/D2R}else{const r=mirror(u,NR),b=hitLine(q,r,B,[0,1]);s+=pa(P(q,b),hue(l),2.4,'opacity=".8"')}}
  const L=l=>out[l]===undefined?'전반사':out[l].toFixed(1)+'°',all=Object.keys(out).length===51;
  $('hs').innerHTML=`<defs><clipPath id="hc"><rect x="6" y="6" width="628" height="368" rx="12"/></clipPath></defs><rect x="6" y="6" width="628" height="368" rx="12" fill="#17160f"/><g clip-path="url(#hc)"><path d="${P(A,B,C)}z" fill="#3d5f6d" stroke="#c9ecf7" stroke-width="3" stroke-linejoin="round"/>${pa(P([p0[0]+src[0]*420,p0[1]+src[1]*420],p0),'#ffffff',6)}${pa(P([p0[0]+NL[0]*70,p0[1]+NL[1]*70],[p0[0]-NL[0]*46,p0[1]-NL[1]*46]),'#b9b5a0',1.6,'stroke-dasharray="6 5"')}${s}</g>`
   +[[24,206,'흰빛','start'],[616,196,out[700]===undefined&&out[400]===undefined?'':'나뉜 빛','end'],[268,248,'프리즘 60°','middle']].map(([x,y,t,an])=>`<text x="${x}" y="${y}" text-anchor="${an}" font-size="19" font-weight="700" fill="#f4f1e2">${t}</text>`).join('');
  $('hAo').textContent=(+$('hA').value).toFixed(1)+'°';
  $('hsay').textContent=(all?`붉은빛(700nm)은 ${L(700)}, 보랏빛(400nm)은 ${L(400)} 꺾여 ${(out[400]-out[700]).toFixed(1)}° 벌어집니다.`:Object.keys(out).length?'일부 색은 오른쪽 면에서 전반사되어 프리즘의 바닥 쪽으로 갑니다.':'모든 색이 오른쪽 면에서 전반사됩니다. 입사각을 늘려 보세요.')+' 분산이 큰 N-SF11 유리의 굴절률로 계산한 실제 각도입니다.'});
});

inPage('refraction',()=>{
// ── 반사와 굴절 ──
bind('rM rA',()=>{const [a,b]=$('rM').value.split(',').map(Number),t=R('rA'),i=t*D2R,s=a/b*Math.sin(i),tir=s>1,r=tir?0:Math.asin(s),X=280,Y=170,L=150,c1=Math.cos(i),c2=Math.cos(r),rs=tir?1:((a*c1-b*c2)/(a*c1+b*c2))**2,rp=tir?1:((a*c2-b*c1)/(a*c2+b*c1))**2,F=(rs+rp)/2,nm=v=>v===1?'공기':v>1.4?'유리':'물';
  const S=[X-L*Math.sin(i),Y-L*Math.cos(i)],M=[X+L*Math.sin(i),Y-L*Math.cos(i)],T=[X+L*Math.sin(r),Y+L*Math.cos(r)],arc=(q,a0,a1,c)=>pa('M'+Array.from({length:17},(_,k)=>{const u=a0+(a1-a0)*k/16;return n1(X+q*Math.sin(u))+' '+n1(Y-q*Math.cos(u))}).join('L'),c,2),w=v=>1.2+6*Math.sqrt(v),lab=(q,sx,sy,s)=>{const u=q>38*D2R?q/2:q+26*D2R,e=q>38*D2R?74:88;return tx(X+sx*e*Math.sin(u),Y+sy*e*Math.cos(u)+(sy>0?10:2),s,'middle',16,'--ink',700)};
  $('rv').innerHTML=re(0,0,560,Y,a>1?GLASS:'var(--board)')+re(0,Y,560,340-Y,b>1?GLASS:'var(--board)')+pa(`M0 ${Y}H560`,'var(--ink)',2.5)+pa(`M${X} 8V332`,'var(--soft)',1.5,'stroke-dasharray="7 6"')
   +pa(P(S,[X,Y]),ORG,w(1))+head((S[0]+X)/2+7*Math.sin(i),(S[1]+Y)/2+7*Math.cos(i),Math.PI/2-i,ORG,20)+pa(P([X,Y],M),RED,w(F))+head(M[0],M[1],i-Math.PI/2,RED)+(tir?'':pa(P([X,Y],T),BLUE,w(1-F))+head(T[0]+4*Math.sin(r),T[1]+4*Math.cos(r),Math.PI/2-r,BLUE,17)+arc(52,Math.PI,Math.PI-r,'var(--ink)'))
   +arc(46,0,-i,'var(--ink)')+arc(46,0,i,'var(--ink)')+lab(i,-1,-1,`${t}°`)+lab(i,1,-1,`${t}°`)+(tir?'':lab(r,1,1,n1(r/D2R)+'°'))
   +tx(14,28,`${nm(a)} n₁ = ${a}`,'start',16,'--ink',700)+tx(14,326,`${nm(b)} n₂ = ${b}`,'start',16,'--ink',700)+tx(546,28,`반사 ${f1(F*100,2)}%`,'end',16,'--red',700)+tx(546,326,tir?'굴절 없음':`굴절 ${f1(100-F*100,3)}%`,'end',16,'--blue',700);
  $('rt').textContent=tir?'전반사: 모든 빛이 반사됩니다':`굴절각 θ₂ = ${n1(r/D2R)}°`;
  $('rd').textContent=(tir?`sin θ₂ = ${a} × sin ${t}° ÷ ${b} = ${s.toFixed(3)}으로 1보다 크므로 굴절각이 없습니다.`:`sin θ₂ = ${a} × sin ${t}° ÷ ${b} = ${s.toFixed(3)}입니다. ${t===0?'수직으로 들어간 빛은 꺾이지 않습니다.':b>a?'굴절률이 큰 쪽으로 들어가 법선에 가까워집니다.':'굴절률이 작은 쪽으로 나가 법선에서 멀어집니다.'}`)+(a>b?` 임계각은 ${n1(Math.asin(b/a)/D2R)}°입니다.`:'')+' 선의 굵기는 빛의 양을 나타냅니다.'});
});

inPage('lens',()=>{
// ── 렌즈의 상 ── 가로와 세로의 축척은 다르다
{let sg=1;const draw=()=>{const f=R('lF')*sg,a=R('lA'),X=280,Y=150,par=Math.abs(a-f)<1e-6,b=par?Infinity:1/(1/f-1/a),m=par?Infinity:-b/a,span=Math.max(a,Math.min(Math.abs(b),Math.max(a,300)),Math.abs(f)*1.15),k=250/span,h=Math.min(52,110/Math.max(1,Math.min(2.6,Math.abs(m)))),xo=X-a*k,xe=560,hi=m*h;
  const ray=(y,u)=>pa(P([xo,Y-h],[X,Y-y],[xe,Y-y-u*(xe-X)]),RED,2.2)+(b<0?pa(P([X,Y-y],[Math.max(-300,X+b*k),Y-y-u*(Math.max(-300,X+b*k)-X)]),RED,1.4,'stroke-dasharray="6 5"'):''),u=y=>(par?-h/(a*k):(hi-y)/(b*k));
  const y3=Math.abs(a-f)<.02*a?null:f*h/(f-a),arrow=(x,y,c,dash)=>pa(`M${n1(x)} ${Y}V${n1(Y-y)}`,c,4,dash?'stroke-dasharray="6 4"':'')+head(x,Y-y,y>0?-Math.PI/2:Math.PI/2,c,15);
  const lens=sg>0?`<path d="M${X} ${Y-120}Q${X+22} ${Y} ${X} ${Y+120}Q${X-22} ${Y} ${X} ${Y-120}z" fill="${GLASS}" stroke="var(--ink)" stroke-width="2"/>`:`<path d="M${X-11} ${Y-120}h22Q${X} ${Y} ${X+11} ${Y+120}h-22Q${X} ${Y} ${X-11} ${Y-120}z" fill="${GLASS}" stroke="var(--ink)" stroke-width="2"/>`;
  $('lv').innerHTML=pa(`M0 ${Y}H560`,'var(--soft)',1.5)+lens+ray(h,u(h))+ray(0,u(0))+(y3!==null&&Math.abs(y3)<118?ray(y3,u(y3)):'')+[-1,1].map(q=>`<circle cx="${n1(X+q*Math.abs(f)*k)}" cy="${Y}" r="5" fill="var(--ink)"/>`+tx(X+q*Math.abs(f)*k,Y+23,'초점','middle',14)).join('')
   +arrow(xo,h,BLUE)+tx(Math.max(24,xo),Y-h-20>16?Y-h-20:16,'물체','middle',15,'--blue',700)+(par||Math.abs(b)*k>276?'':arrow(X+b*k,hi,ORG,b<0)+tx(Math.min(530,X+b*k),hi>0?Math.max(16,Y-Math.max(hi,Math.abs(X+b*k-xo)<56&&Math.abs(hi-h)<17?h+17:0)-20):Math.max(Y+44,Math.min(300,Y-hi+28)),b>0?'실상':'허상','middle',15,'--ink',700));
  $('lt').textContent=par?'상이 맺히지 않습니다':`상까지의 거리 b = ${f1(b)}mm`;
  $('ld').textContent=par?'물체가 초점에 있으면 광선이 평행하게 나갑니다. 돋보기와 접안렌즈를 이 위치에서 씁니다.':`1/${a} + 1/b = 1/${f1(f)}에서 구했습니다. 상의 크기는 물체의 ${f1(Math.abs(m))}배이고 ${m<0?'상하좌우가 뒤집힌 실상':'똑바로 선 허상'}입니다.${b>0?'':' b가 음수이면 물체와 같은 쪽에 있는 상입니다.'}`};
pickOne('lT',v=>{sg=v;draw()});bind('lF lA',draw)}
});

inPage('magnify',()=>{
// ── 각배율 ──
bind('mF mH',()=>{const f=R('mF'),h=R('mH'),k=1.5,E=470,row=(y,d,lens)=>{const x=E-d*k,q=h*4,V=lens?E+30:E,z=lens?y+q*30/(d*k):y;return pa(`M40 ${y}H${E}`,'var(--soft)',1.3)+pa(P([x,y-q],[E,y],[V,z]),RED,2)+pa(P([x,y],[V,y]),RED,2)+pa(`M${x} ${y}V${y-q}`,BLUE,5)+(lens?`<path d="M${E} ${y-32}q12 32 0 64q-12-32 0-64z" fill="${GLASS}" stroke="var(--ink)" stroke-width="2"/>`:'')+`<circle cx="${V+17}" cy="${y}" r="17" fill="var(--panel)" stroke="var(--ink)" stroke-width="2"/><path d="M${V+3} ${y-9}a11 11 0 0 1 0 18z" fill="var(--ink)"/>`+pa(`M${x} ${y+12}v10M${E} ${y+22}v10M${x} ${y+17}H${E}`,'var(--soft)',1.3)+tx((x+E)/2,y+38,`${d}mm`,'middle',15)};
  const a=Math.atan(h/250)/D2R,b=Math.atan(h/f)/D2R,s=250/f;
  $('mv').innerHTML=tx(16,24,'맨눈: 250mm에서 봅니다','start',16,'--ink',700)+row(72,250)+tx(16,140,'돋보기: 물체를 초점에 둡니다','start',16,'--ink',700)+row(190,f,1)
   +`<clipPath id="mc"><rect x="300" y="242" width="244" height="98" rx="8"/></clipPath>`+re(16,242,264,98,'var(--panel)','var(--ink)',8)+re(300,242,244,98,'var(--panel)','var(--ink)',8)+tx(28,262,'맨눈','start',14)+`<g clip-path="url(#mc)"><text x="422" y="${n1(291+h*4*s*.36/.73*.73)}" text-anchor="middle" font-size="${n1(h*4*s/.73*.75)}" font-weight="700" fill="var(--ink)">가</text></g><text x="148" y="${n1(291+h*4*.36)}" text-anchor="middle" font-size="${n1(h*4/.73*.75)}" font-weight="700" fill="var(--ink)">가</text>`+tx(312,262,'돋보기','start',14);
  $('mt').textContent=`각배율 250 ÷ ${f} = ${f1(s)}배`;$('md').textContent=`시각은 맨눈에서 ${a.toFixed(2)}°, 돋보기로 ${b.toFixed(2)}°입니다. 렌즈에 눈을 가까이 대고 물체를 초점에 둔 경우입니다. 물체의 세로 크기는 과장했습니다.`});
});

inPage('aberration',()=>{
// ── 수차 ── 초점 거리 100mm, N-BK7. 자오면의 광선을 두 곡면에서 굴절시킨다
{let col=0;const nd=nBK7(546.1),F0=100,T=9,shape={1:[F0*(nd-1),Infinity],'-1':[Infinity,-F0*(nd-1)]};
  // 양면 볼록은 두께를 포함한 렌즈 제작자 공식으로 R을 구한다
  {const q=(nd-1),A=1/F0,B=-2*q,C=q*q*T/nd;const r=(-B+Math.sqrt(B*B-4*A*C))/(2*A);shape[0]=[r,-r]}
  const cut=(p,d,z,R)=>{if(!isFinite(R)){const t=(z-p[0])/d[0];return[[z,p[1]+d[1]*t],[-1,0]]}const c=z+R,o=[p[0]-c,p[1]],b=o[0]*d[0]+o[1]*d[1],q=Math.sqrt(b*b-(o[0]**2+o[1]**2-R*R)),t=R>0?-b-q:-b+q,h=[p[0]+d[0]*t,p[1]+d[1]*t];return[h,[(h[0]-c)/R,h[1]/R]]};
  const trace=(y,l,s)=>{const n=nBK7(l),[R1,R2]=shape[s];let[p,N]=cut([-60,y],[1,0],0,R1),d=bend([1,0],N,1/n);const a=p;[p,N]=cut(p,d,T,R2);d=bend(d,N,n);return{a,b:p,d,at:z=>p[1]+d[1]/d[0]*(z-p[0]),z0:p[0]-p[1]*d[0]/d[1]}};
  // 번짐이 가장 작은 위치와 그때의 지름
  const best=(D,ls,s)=>{const r=[];for(const l of ls)for(let i=1;i<=24;i++)r.push(trace(D/2*i/24,l,s));let lo=Math.min(...r.map(x=>x.z0))-.5,hi=Math.max(...r.map(x=>x.z0))+.5;const w=z=>Math.max(...r.map(x=>Math.abs(x.at(z))));for(let i=0;i<60;i++){const a=lo+(hi-lo)/3,b=hi-(hi-lo)/3;w(a)<w(b)?hi=b:lo=a}return{z:(lo+hi)/2,d:2*w((lo+hi)/2)}};
  const LS=[[656.3,'light-dark(#c8201c,#ff7a6b)'],[546.1,'light-dark(#1c8a3c,#63d384)'],[486.1,'light-dark(#1550a8,#8db8ff)']];
  const draw=()=>{const s=$('aS').value,D=R('aD'),ls=col?LS:[LS[1]],k=3.6,X=70,Y=104,[R1,R2]=shape[s],zp=trace(.01,546.1,s).z0,B=best(D,ls.map(x=>x[0]),s),sg=(R,y)=>isFinite(R)?R-Math.sign(R)*Math.sqrt(R*R-y*y):0;
    let g='';const pts=[];for(let y=-20;y<=20;y+=2)pts.push([X+sg(R1,y)*k,Y-y*k]);for(let y=20;y>=-20;y-=2)pts.push([X+(T+sg(R2,y))*k,Y-y*k]);
    // 확대 그림: 가로 24mm, 세로 6배
    const zx=z=>280+(z-(zp-5))*20,zy=y=>296-y*42;let q='';
    for(const[l,c]of ls)for(let i=-5;i<=5;i++){const y=D/2*i/5,t=i?trace(y,l,s):{a:[0,0],b:[T,0],d:[1,0],at:()=>0};g+=pa(P([0,Y-y*k],[X+t.a[0]*k,Y-t.a[1]*k],[X+t.b[0]*k,Y-t.b[1]*k],[560,Y-t.at((560-X)/k)*k]),c,1.4);q+=pa(P([0,zy(t.at(zp-19))],[560,zy(t.at(zp+9))]),c,1.7)}
    const ay=D/2*k,ax=X-22;$('av').innerHTML=`<defs><clipPath id="ac1"><rect x="0" y="0" width="560" height="200"/></clipPath><clipPath id="ac2"><rect x="8" y="222" width="544" height="148" rx="6"/></clipPath></defs><g clip-path="url(#ac1)"><path d="${P(...pts)}z" fill="${GLASS}" stroke="var(--ink)" stroke-width="2"/>${g}${pa(`M${ax} 12V${n1(Y-ay)}M${ax} ${n1(Y+ay)}V196`,'var(--ink)',7)}</g>`
      +re(n1(X+(zp-19)*k),Y-10,28*k,20,'none','var(--ink)',3,1.6)+re(8,222,544,148,'var(--panel)','var(--ink)',6)+`<g clip-path="url(#ac2)">${q}${pa(`M${n1(zx(B.z))} 222V370`,'var(--ink)',2,'stroke-dasharray="7 5"')}</g>`+tx(ax+10,204,'조리개','start',14)+tx(552,217,'네모 부분 확대 (세로 약 2배 과장)','end',14)+tx(Math.max(90,Math.min(470,zx(B.z))),389,`가장 선명한 위치, 번짐 ${f1(B.d,2)}mm`,'middle',14,'--ink',700);
    const sp=best(D,[546.1],s).d,edge=zp-trace(D/2,546.1,s).z0,cz=trace(.01,656.3,s).z0-trace(.01,486.1,s).z0;
    $('at').textContent=`F${f1(F0/D,2)}, 번짐의 지름 ${f1(B.d,2)}mm`;
    $('ad').textContent=`가장자리의 초록 광선은 가운데 광선보다 ${f1(edge,2)}mm 앞에서 축과 만납니다. ${col?`가운데를 지난 파란빛과 붉은빛의 초점은 ${f1(cz,2)}mm 떨어져 있습니다. 구면 수차만 있으면 번짐은 ${f1(sp,2)}mm입니다.`:'이 차이가 구면 수차입니다. 조리개를 줄이거나 렌즈의 방향을 바꿔 보세요.'}`};
  pickOne('aC',v=>{col=v;draw()});bind('aS aD',draw)}
});

inPage('diffraction',()=>{
// ── 회절 ──
{const J1=x=>{let s=0;const n=60;for(let i=0;i<=n;i++){const t=Math.PI*i/n;s+=(i%n?1:.5)*Math.cos(t-x*Math.sin(t))}return s/n},airy=x=>Math.abs(x)<1e-4?1:(2*J1(x)/x)**2;
bind('dD dL dS',()=>{const D=R('dD'),l=R('dL'),s=R('dS'),as=Math.PI/180/3600,x=t=>Math.PI*D*1e-3*t*as/(l*1e-9),res=1.22*l*1e-9/(D*1e-3)/as,W=30,k=544/(2*W),X=t=>280+t*k,y0=300,H=118,c=hue(l),n=400,p=[],q=[],o=[];let bar='',mx=0;
  // 두 별의 밝기는 같고, 서로 간섭하지 않으므로 세기를 더한다
  const cell=(t,v)=>airy(x(Math.hypot(t-s/2,v)))+airy(x(Math.hypot(t+s/2,v)));for(let i=0;i<=n;i++)mx=Math.max(mx,cell(-W+2*W*i/n,0));
  for(let i=0;i<=n;i++){const t=-W+2*W*i/n,a=airy(x(t-s/2)),b=airy(x(t+s/2));p.push([X(t),y0-a/mx*H]);q.push([X(t),y0-b/mx*H]);o.push([X(t),y0-(a+b)/mx*H])}
  const N=68,M=16,st=2*W/N;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const v=Math.pow(Math.min(1,cell(-W+st*(i+.5),(j-M/2+.5)*st)/mx),.6);if(v>.03)bar+=`<rect x="${n1(8+i*8)}" y="${20+j*8}" width="8" height="8" shape-rendering="crispEdges" fill="${c}" opacity="${v.toFixed(2)}"/>`}
  const mid=cell(0,0)/mx,ok=s>res*1.02,eq=Math.abs(s-res)<=res*.05;
  $('dv').innerHTML=re(8,20,544,128,'#0c0b07')+bar+pa(`M8 ${y0}H552`,'var(--ink)',2)+pa(P(...p),'var(--soft)',1.5,'stroke-dasharray="5 4"')+pa(P(...q),'var(--soft)',1.5,'stroke-dasharray="5 4"')+pa(P(...o),RED,3)+[-20,-10,0,10,20].map(t=>pa(`M${X(t)} ${y0}v6`,'var(--ink)',2)+tx(X(t),y0+22,t===0?'0':Math.abs(t)+'″','middle',14)).join('')+tx(552,y0+22,'각도','end',14)+tx(14,174,'밝기','start',14);
  $('dt').textContent=`분해능 ${f1(res)}초각: ${eq?'겨우 구분됩니다':ok?'두 별이 구분됩니다':'하나로 보입니다'}`;
  $('dd').textContent=`1.22 × ${l}nm ÷ ${D}mm로 계산했습니다. 두 별 사이의 밝기는 가장 밝은 곳의 ${Math.round(mid*100)}%입니다. 레일리 기준에서는 약 74%입니다. 구경을 2배로 하면 분해능의 각도는 절반이 됩니다.`})}
});

inPage('spectrum',()=>{
// ── 분광 ──
{const SRC={hg:{l:[404.7,435.8,546.1,577,579.1],k:546.1,n:'수은의 초록 선'},na:{l:[589,589.6],k:589,n:'나트륨의 노란 선'},h:{l:[410.2,434,486.1,656.3],k:656.3,n:'수소의 붉은 선'},led:{c:l=>Math.max(Math.exp(-(((l-450)/11)**2)),.75*Math.exp(-(((l-565)/62)**2))),k:550,n:'초록빛'}};
bind('sS sN sW',()=>{const S=SRC[$('sS').value],N=+$('sN').value,w=R('sW'),d=1e6/N,ang=(l,m)=>{const s=m*l/d;return Math.abs(s)<1?Math.asin(s):null},G=[250,120],L=150,Q=230,W=S.l?S.l.map(l=>[l,1]):Array.from({length:61},(_,i)=>400+i*5).map(l=>[l,S.c(l)]);
  // 아래 띠는 1차 스펙트럼을 파장 눈금으로 옮긴 것. 선의 폭은 슬릿의 폭에 해당하는 파장 차이다
  let g='',bar='';const x=l=>8+(l-380)*1.6,dlOf=l=>w*d*Math.cos(ang(l,1))/L;
  for(const m of[-2,-1,1,2])for(const[l,v]of W){const a=ang(l,m);if(a===null||v<.04||Math.abs(a)>70*D2R)continue;g+=pa(P(G,[G[0]+Q*Math.cos(a),G[1]-Q*Math.sin(a)]),hue(l),S.l?2.2:2.6,`opacity="${(S.l?.95:v)/(Math.abs(m)>1?2:1)}"`)}
  if(S.l)for(const l of S.l){const h=Math.max(1,dlOf(l)*1.6);bar+=re((x(l)-h/2).toFixed(2),282,h.toFixed(2),66,hue(l),'none',0,0,'opacity=".9"')}
  else for(let l=382;l<720;l+=2){const q=dlOf(l),v=[-.4,-.2,0,.2,.4].reduce((t,u)=>t+S.c(l+u*q),0)/5;bar+=re(n1(x(l)-1.6),282,3.2,66,hue(l),'none',0,0,`shape-rendering="crispEdges" opacity="${v.toFixed(2)}"`)}
  const a1=ang(S.k,1),dl=dlOf(S.k);
  $('sv').innerHTML=`<defs><clipPath id="sc"><rect x="8" y="6" width="544" height="234" rx="6"/></clipPath><clipPath id="sc2"><rect x="8" y="276" width="544" height="78"/></clipPath></defs>`+re(8,6,544,234,'#17160f','none',6)+`<g clip-path="url(#sc)">${pa(P([40,G[1]],[G[0]+Q+80,G[1]]),'#fff6d6',3)}${g}</g><circle cx="38" cy="${G[1]}" r="17" fill="#fff6d6"/>`+re(96,66,7,50,'#a9aaa6')+re(96,124,7,50,'#a9aaa6')+re(G[0]-4,66,8,108,'#8fd3ea')+[[38,'광원'],[100,'슬릿'],[G[0],'격자']].map(([a,b])=>`<text x="${a}" y="200" text-anchor="middle" font-size="16" fill="#f4f1e2">${b}</text>`).join('')
   +re(8,276,544,78,'#0c0b07')+`<g clip-path="url(#sc2)">${bar}</g>`+[400,450,500,550,600,650,700].map(v=>pa(`M${x(v)} 354v6`,'var(--ink)',2)+tx(x(v),377,v,'middle',14)).join('')+tx(10,266,'눈에 보이는 1차 스펙트럼 (눈금은 파장, nm)','start',14);
  $('st').textContent=`${S.n}의 1차 각도 ${n1(a1/D2R)}°`;
  $('sd').textContent=`sin θ = ${S.k}nm ÷ ${Math.round(d)}nm = ${(S.k/d).toFixed(3)}입니다. 이 슬릿으로 구분할 수 있는 파장 차이는 약 ${f1(dl,2)}nm입니다.${$('sS').value==='hg'?dl<2.1?' 577.0nm와 579.1nm의 두 노란 선이 나뉩니다.':' 577.0nm와 579.1nm의 두 노란 선이 하나로 겹칩니다.':''}`})}
});

inPage('measure',()=>{
// ── 초점 거리 측정 ──
{let f=100,show=false;const draw=()=>{const a=R('fA'),b=R('fB'),b0=a*f/(a-f),k=.43,X=20+a*k,sx=X+b*k,blur=25*Math.abs(b-b0)/b0,m=b/a,sh=Math.abs(b-b0)<b0*.012,sc=Math.min(3,m*2.2);
  const letter=(x,y,s,fl,bl)=>`<g transform="translate(${x} ${y}) scale(${fl?-s:s},${fl?-s:s})"${bl?' filter="url(#fb)"':''}><path d="M-9 14V-14H10V-8H-2V-3H7V3H-2V14z" fill="${bl===undefined?BLUE:'#1550a8'}"/></g>`;
  $('fv').innerHTML=`<defs><filter id="fb" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="${Math.min(12,blur*.9/Math.max(.3,sc)).toFixed(2)}"/></filter><clipPath id="fc"><rect x="372" y="152" width="172" height="166" rx="8"/></clipPath></defs>`
   +re(8,118,544,10,'var(--soft)','none',3)+letter(20,70,1,0)+`<path d="M${n1(X)} 26q15 44 0 88q-15-44 0-88z" fill="${GLASS}" stroke="var(--ink)" stroke-width="2"/>`+re(n1(sx),20,6,96,'var(--ink)')+pa(P([20,70],[X,40],[sx,70+30*(b/b0-1)]),RED,1.8)+pa(P([20,70],[X,100],[sx,70-30*(b/b0-1)]),RED,1.8)
   +pa(`M20 132v12M${n1(X)} 132v12M${n1(sx)} 132v12M20 138H${n1(sx)}`,'var(--soft)',1.4)+tx(20+a*k/2,158,`a = ${a}mm`,'middle',15)+tx(X+b*k/2,b<150?176:158,`b = ${b}mm`,'middle',15)
   +re(372,186-34,172,166,'#fffdf4','var(--ink)',8)+`<g clip-path="url(#fc)">${letter(458,236,sc,1,1)}</g>`+tx(360,240,'스크린의 상','end',16,'--ink',700)+tx(360,264,sh?'선명함':blur>6?'매우 흐림':'흐림','end',16)+(show?tx(20,308,`상의 위치 b = ${n1(b0)}mm`,'start',15,'--red',700):'');
  $('fs').setAttribute('aria-pressed',show);$('fs').textContent=show?'정답 숨기기':'정답 보기';const v=a*b/(a+b);
  $('ft').textContent=sh?`f = ${a} × ${b} ÷ ${a+b} = ${n1(v)}mm`:'상이 가장 선명한 위치를 찾으세요';
  $('fd').textContent=(sh?'상이 선명하므로 이 값이 렌즈의 초점 거리입니다. a를 바꿔 다시 측정하고 평균을 구하면 오차가 줄어듭니다.':'흐린 상태에서 계산한 값은 초점 거리와 다릅니다. b를 천천히 바꾸면서 글자의 가장자리를 보세요.')+(show?` 이 렌즈의 초점 거리는 ${f}mm입니다.`:'')};
$('fs').onclick=()=>{show=!show;draw()};$('fn').onclick=()=>{show=false;f=70+5*Math.floor(Math.random()*15);draw()};bind('fA fB',draw)}
});
}
