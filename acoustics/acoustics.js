// 음향 기초의 직접 조작하는 실험. 음속, 관의 공명, 음 이름, 소리 재생은 sound.js의 SND를 쓴다
{
const tx=(x,y,s,a='middle',z=16,c='--ink',w=400)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="var(${c})" style="paint-order:stroke" stroke="var(--board)" stroke-width="4">${s}</text>`;
const pa=(d,c='var(--ink)',w=2,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
const re=(x,y,w,h,f,s='none',r=0,k=2,e='')=>`<rect x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${Math.max(0,w).toFixed(1)}" height="${Math.max(0,h).toFixed(1)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}" ${e}/>`;
const n1=(v,k=1)=>v.toFixed(k).replace('-','−'),sg=(v,k=0)=>{const q=Math.abs(v).toFixed(k);return(+q?v>0?'+':'−':'')+q},curve=(n,f)=>'M'+Array.from({length:n+1},(_,i)=>f(i/n).map(v=>v.toFixed(1)).join(' ')).join('L');
const R=id=>{const e=$(id),b=e.parentNode.querySelector('b');if(b)b.textContent=e.value+(e.dataset.u||'');return +e.value};
const bind=(ids,f)=>{const g=()=>{f();SND.sync()};ids.split(' ').forEach(i=>$(i).oninput=g);f()};
const pickOne=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));f(+b.dataset.v);SND.sync()};
const RED='var(--red)',BLUE='var(--blue)',WOOD='light-dark(#d9a75a,#8a641c)',AIR='light-dark(#dcecf5,#233846)',name=f=>{const q=SND.near(f);return`${q.name} ${sg(q.cents)}센트`};
// 화면에 보일 때만 움직인다. draw(t)의 t는 초
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const animate=(el,draw,run=()=>true)=>{let on=false,id=0;const f=n=>{id=0;if(!on||!run())return;draw(n/1000);id=requestAnimationFrame(f)},go=()=>{if(on&&!id&&!still&&run())id=requestAnimationFrame(f)};new IntersectionObserver(l=>{on=l[0].isIntersecting;go()}).observe(el);return go};
const limit=(b,f)=>{b.disabled=f>SND.FMAX||f<40;return f>SND.FMAX?' 4,000Hz를 넘는 소리는 재생하지 않습니다.':f<150?' 작은 스피커에서는 이 낮은 소리가 거의 들리지 않습니다.':''};

// 음량은 첫 화면에 있다. 소리를 내는 절의 페이지에는 듣기 단추가 있는 줄에 넣는다
if(!$('hV'))document.querySelectorAll('.snd').forEach(e=>{e.insertAdjacentHTML('beforeend','<label for="hV">이 페이지의 음량<input type="range" id="hV"></label><output id="hVo" for="hV"></output>');SND.volume($('hV'),$('hVo'))});
inPage('hs',()=>{
// ── 첫 화면: 스피커에서 나온 파동 ── 가로 520px이 1.5m다
SND.volume($('hV'),$('hVo'));
{let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,dots=Array.from({length:900},()=>[rnd(),rnd()]),X0=96,W=524,M=1.5;let ph=.18;
  const move=()=>{const f=+$('hF').value,la=SND.c(+$('hT').value)/f,k=2*Math.PI/la,A=.09*la,p=x=>Math.cos(k*x-2*Math.PI*ph);
    // 변위는 압력보다 4분의 1 주기 뒤진다. 빽빽한 곳이 압력이 높은 곳이다
    if($('hd'))$('hd').innerHTML=dots.map(([a,b])=>{const x=a*M,u=x-A*Math.sin(k*x-2*Math.PI*ph);return u<0||u>M?'':`<circle cx="${(X0+u/M*W).toFixed(1)}" cy="${(32+b*160).toFixed(1)}" r="2.3"/>`}).join('');
    if($('hp'))$('hp').setAttribute('d',curve(160,u=>[X0+u*W,272-40*p(u*M)]));if($('hc'))$('hc').setAttribute('transform',`translate(${(5*Math.sin(2*Math.PI*ph)).toFixed(1)} 0)`)};
  const T=(x,y,s,a='middle',z=18,c='#f4f1e2')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`;
  bind('hF hT',()=>{const f=+$('hF').value,t=+$('hT').value,c=SND.c(t),la=c/f,w=la/M*W,x=X0+Math.max(0,(W-w)/2);
    $('hs').innerHTML=`<rect x="6" y="6" width="628" height="368" rx="12" fill="#17160f"/><g id="hd" fill="#ffd21f"></g><g id="hc"><path d="M54 74h22L92 34v152L76 146H54z" fill="#c8201c" stroke="#f4f1e2" stroke-width="2.5" stroke-linejoin="round"/></g><rect x="26" y="66" width="30" height="88" rx="4" fill="#8b8778"/><path d="M${X0} 272H${X0+W}" stroke="#8b8778" stroke-width="1.5" stroke-dasharray="6 5"/><path id="hp" fill="none" stroke="#8db8ff" stroke-width="4"/>`+T(18,266,'압력','start')+T(18,288,'변화','start')
      +(w<=W?`<path d="M${x} 340v18M${x+w} 340v18M${x} 349H${x+w}" stroke="#f4f1e2" stroke-width="2.5"/>`:'')+T(w<150?Math.min(x+w+12,430):X0+W/2,w<150?356:341,`파장 ${(la*100).toFixed(1)}cm`,w<150?'start':'middle',20)+T(616,22,'가로 폭 1.5m','end',15,'#b9b5a0');
    $('hFo').textContent=f+'Hz';$('hTo').textContent=(t<0?'−':'')+Math.abs(t)+'°C';$('hsay').textContent=`음속 ${n1(c)}m/s ÷ ${f}Hz = 파장 ${(la*100).toFixed(1)}cm입니다. 점이 빽빽한 곳은 압력이 높고 성긴 곳은 낮습니다. 실제 공기의 움직임은 훨씬 작고 빠릅니다.`;move()});
  animate($('hs'),t=>{ph=t/1.6%1;move()});SND.toggle($('hS'),()=>[{f:+$('hF').value}])}
});

inPage('safety',()=>{
// ── 소리 크기 ──
bind('gL gR gN',()=>{const L=R('gL'),r=R('gR'),n=R('gN'),p=L-20*Math.log10(r)+10*Math.log10(n),h=40*2**((80-p)/3),k=r/8,X=70+k*430,y=112,w=v=>Math.max(0,Math.min(1,(v-30)/90))*500;
  const mark=[[40,'도서관'],[60,'대화'],[80,'초인종'],[100,'헤어드라이어']],ti=h>=168?'제한 없음':h>=1?`한 주에 ${h>=10?Math.round(h):h.toFixed(1)}시간`:h*60>=1?`한 주에 ${Math.round(h*60)}분`:`한 주에 ${Math.max(1,Math.round(h*3600))}초`;
  $('gv').innerHTML=re(18,y-40,30,80,'var(--soft)','var(--ink)',4)+`<path d="M48 ${y-20}L66 ${y-42}V${y+42}L48 ${y+20}z" fill="${RED}" stroke="var(--ink)" stroke-width="2"/>`+[.25,.5,1,2,4].filter(v=>v<r).map(v=>pa(`M${70+v/8*430} ${y-46}q14 46 0 92`,BLUE,Math.max(1,4-Math.log2(v*4)*.7))).join('')
   +`<circle cx="${X+12}" cy="${y-14}" r="17" fill="${WOOD}" stroke="var(--ink)" stroke-width="2"/><path d="M${X-8} ${y+44}q0-40 20-40t20 40z" fill="var(--ink)"/>`+pa(`M68 ${y+58}v12M${X} ${y+58}v12M68 ${y+64}H${X}`,'var(--ink)',1.6)+tx(Math.max(94,(68+X)/2),y+88,`${r}m`,'middle',16,'--ink',700)
   +re(30,232,500,22,'var(--panel)','var(--ink)',4,1.5)+re(30,232,w(p),22,p>=80?RED:BLUE,'none',4)+mark.map(([v,s])=>pa(`M${30+w(v)} 226v34`,'var(--ink)',1.6)+tx(30+w(v),278,s+' '+v,'middle',13)).join('')+tx(30,222,`음압 레벨 ${p.toFixed(0)}dB`,'start',17,p>=80?'--red':'--blue',700);
  $('gt').textContent=`듣는 자리에서 ${p.toFixed(1)}dB`;$('gd').textContent=`${L}dB − 20 × log₁₀(${r}) ${n>1?`+ 10 × log₁₀(${n}) `:''}= ${p.toFixed(1)}dB입니다. 권장 청취 시간은 ${ti}${h>=168?'입니다':' 이하입니다'}. 80dB에서 40시간, 3dB마다 절반으로 계산했습니다.`});
});

inPage('wave',()=>{
// ── 정재파 ── 벽은 오른쪽. 가로 480px이 1.2m다. 압력의 반사에서는 벽이 배다
{let ph=.12,run=true;const X=24,W=490,M=1.2;const v=()=>({r:+$('wR').value/100,k:2*Math.PI*+$('wF').value/SND.c(20)});
  const move=()=>{const{r,k}=v(),w=2*Math.PI*ph,i=d=>Math.cos(k*d+w),b=d=>r*Math.cos(k*d-w),g=(y,a,f)=>curve(140,u=>[X+u*W,y-a*f((1-u)*M)]);$('w1')?.setAttribute('d',g(56,26,i));$('w2')?.setAttribute('d',g(128,26,b));$('w3')?.setAttribute('d',g(240,32,d=>i(d)+b(d)))};
  bind('wR wF',()=>{const r=R('wR')/100,f=R('wF'),la=SND.c(20)/f,k=2*Math.PI/la,en=d=>Math.sqrt(1+r*r+2*r*Math.cos(2*k*d)),e=s=>curve(140,u=>[X+u*W,240-s*32*en((1-u)*M)]);let nodes='';if(r>=.3)for(let d=la/4;d<M;d+=la/2)nodes+=`<circle cx="${(X+W-d/M*W).toFixed(1)}" cy="240" r="6" fill="var(--board)" stroke="var(--ink)" stroke-width="2.5"/>`;
    $('wv').innerHTML=re(X+W,14,26,296,'light-dark(#b9b5a0,#5b584a)','var(--ink)',0,2)+[56,128,240].map(y=>pa(`M${X} ${y}H${X+W}`,'var(--line)',1.5)).join('')+pa('','var(--blue)',3,'id="w1"')+pa('',WOOD,3,'id="w2"')+pa(e(1)+e(-1),'var(--red)',1.6,'stroke-dasharray="6 5"')+pa('','var(--red)',4,'id="w3"')+nodes
     +tx(X,22,'벽으로 가는 파동 →','start',15,'--blue',700)+tx(X,96,'← 반사된 파동','start',15,'--ink',700)+tx(X,170,'둘을 더한 압력','start',15,'--red',700)+tx(X+W/2,326,`가로 폭 ${M}m, 동그라미는 압력의 마디`,'middle',14,'--soft')+tx(X+W-14,326,'벽','end',15,'--ink',700);move();
    $('wt').textContent=r===0?'반사파가 없어 정재파가 생기지 않습니다':r===1?`마디의 간격 ${(la/2*100).toFixed(1)}cm`:`배와 마디의 압력 비 ${((1+r)/(1-r)).toFixed(1)} : 1`;
    $('wd').textContent=`파장은 ${(la*100).toFixed(1)}cm이고 압력의 마디는 벽에서 ${(la/4*100).toFixed(1)}cm, 그 뒤로 ${(la/2*100).toFixed(1)}cm마다 생깁니다. 이 벽의 흡음률은 1 − ${r.toFixed(2)}² = ${(1-r*r).toFixed(2)}입니다.${r<1&&r>0?' 마디에서도 압력이 0이 되지 않습니다.':''}`});
  const go=animate($('wv'),t=>{ph=t/2.2%1;move()},()=>run);$('wP').onclick=()=>{run=!run;$('wP').setAttribute('aria-pressed',!run);$('wP').textContent=run?'움직임 멈추기':'다시 움직이기';go()};if(still)$('wP').hidden=true}
});

inPage('string',()=>{
// ── 줄 ──
{let n=1,ph=.25;const val=()=>{const L=+$('sL').value/1000,T=+$('sT').value,m=+$('sM').value/1000,v=Math.sqrt(T/m);return{L,T,m,v,f:n*v/2/L}},X=40,S=.68;
  const move=()=>{const L=+$('sL').value*S,a=62/Math.sqrt(n);$('s1')?.setAttribute('d',curve(120,u=>[X+u*L,130-a*Math.sin(n*Math.PI*u)*Math.sin(2*Math.PI*ph)]))};
  const draw=()=>{const L=R('sL'),T=R('sT'),mu=R('sM'),o=val(),w=L*S,a=62/Math.sqrt(n),e=s=>curve(120,u=>[X+u*w,130-s*a*Math.sin(n*Math.PI*u)]);let q='';for(let i=0;i<=n;i++)q+=`<circle cx="${(X+i/n*w).toFixed(1)}" cy="130" r="6" fill="var(--board)" stroke="var(--ink)" stroke-width="2.5"/>`;
    $('sv').innerHTML=re(X-24,40,18,180,WOOD,'var(--ink)',3)+re(X+w+6,40,18,180,WOOD,'var(--ink)',3)+pa(`M${X} 130H${X+w}`,'var(--line)',1.5)+pa(e(1)+e(-1),RED,1.5,'stroke-dasharray="6 5"')+pa('',RED,1.5+Math.sqrt(mu)*1.6,'id="s1"')+q+pa(`M${X} 236v14M${X+w} 236v14M${X} 243H${X+w}`,'var(--ink)',1.6)+tx(X+w/2,268,`${L}mm = 반 파장 × ${n}`,'middle',16,'--ink',700)+tx(X+w/2,30,n>1?`${n}배 진동, 마디 ${n+1}개`:'기본 진동','middle',16,'--ink',700);move();
    $('st').textContent=`${n1(o.f)}Hz, ${name(o.f)}`;$('sd').textContent=`파동의 속도 √(${T} ÷ ${(o.m).toFixed(5)}) = ${o.v.toFixed(0)}m/s이고, ${n} × ${o.v.toFixed(0)} ÷ (2 × ${o.L.toFixed(3)}) = ${n1(o.f)}Hz입니다. 이 줄의 질량은 ${(o.m*o.L*1000).toFixed(2)}g입니다.`+limit($('sS'),o.f)};
  bind('sL sT sM',draw);pickOne('sN',v=>{n=v;draw()});animate($('sv'),t=>{ph=t/1.4%1;move()});SND.toggle($('sS'),()=>[{f:val().f,w:n===1?'string':'sine'}])}
});

inPage('pipe',()=>{
// ── 관 ──
{let stop=1,m=1,ph=.25;const val=()=>{const L=+$('pL').value,r=+$('pD').value/2,T=+$('pC').value,n=stop?2*m-1:m,ex=SND.END*r;return{L,r,T,n,ex,Le:L+(stop?1:2)*ex,f:stop?SND.stopped(L,r,T,n):SND.open(L,r,T,n)}},X=56,W=430;
  // d는 왼쪽 열린 끝에서의 거리(mm)
  const shape=o=>{const k=stop?o.n*Math.PI/2/o.Le:o.n*Math.PI/o.Le;return stop?[d=>Math.sin(k*(o.L-d)),d=>Math.cos(k*(o.L-d))]:[d=>Math.cos(k*(d+o.ex)),d=>Math.sin(k*(d+o.ex))]};
  const move=()=>{const o=val(),[s]=shape(o),q=Math.sin(2*Math.PI*ph),N=44;const el=$('p0');if(!el)return;el.innerHTML=Array.from({length:N},(_,i)=>{const d=(i+.5)/N*o.L,x=X+Math.min(W-2,Math.max(0,d/o.L*W+s(d)*q*13/Math.sqrt(o.n)));return`<path d="M${x.toFixed(1)} 48V104"/>`}).join('');$('p1').setAttribute('d',curve(120,u=>[X+u*W,214-50*s(u*o.L)*q]))};
  const draw=()=>{const L=R('pL'),D=R('pD');R('pC');const o=val(),[s,p]=shape(o),e=(f,g)=>curve(120,u=>[X+u*W,214-g*50*f(u*o.L)]),lam=stop?`4분의 ${o.n} 파장`:o.n===1?'반 파장':o.n===2?'한 파장':'1.5 파장';
    $('pv').innerHTML=re(X,44,W,64,AIR)+`<g id="p0" stroke="var(--soft)" stroke-width="2.4"></g>`+pa(`M${X} 38H${X+W}M${X} 114H${X+W}`,BLUE,11)+(stop?re(X+W,32,16,88,WOOD,'var(--ink)',2):'')+tx(X-8,81,'열림','end',15)+tx(X+W+(stop?22:8),81,stop?'막힘':'열림','start',15)
     +pa(`M${X} 158V270M${X+W} 158V270`,'var(--soft)',1.3,'stroke-dasharray="5 4"')+pa(`M${X-10} 214H${X+W+10}`,'var(--line)',1.5)+pa(e(s,1)+e(s,-1),RED,1.6,'stroke-dasharray="6 5"')+pa(e(p,1)+e(p,-1),BLUE,2.4)+pa('',RED,4,'id="p1"')+tx(X+4,150,`<tspan>변위</tspan><tspan dx="14" fill="var(--blue)">압력의 진폭</tspan>`,'start',15,'--red',700)+tx(X+W,150,lam,'end',15,'--ink',700)
     +pa(`M${X} 282v14M${X+W} 282v14M${X} 289H${X+W}`,'var(--ink)',1.6)+tx(X+W/2,312,`${L}mm + 개구단 보정 ${stop?'':'2 × '}${n1(o.ex)}mm`,'middle',15,'--ink',700);move();
    $('pt').textContent=`${n1(o.f)}Hz, ${name(o.f)}`;$('pd').textContent=`유효 길이 ${n1(o.Le)}mm, 음속 ${n1(SND.c(o.T))}m/s에서 ${o.n>1?o.n+' × ':''}음속 ÷ (${stop?4:2} × 유효 길이)로 계산했습니다. ${m>1?`이 관의 ${o.n}배 진동입니다. `:''}`+(343/o.f*1000<D*6?'파장이 안지름의 6배보다 짧아 개구단 보정의 오차가 큽니다.':'')+limit($('pS'),o.f)};
  bind('pL pD pC',draw);pickOne('pT',v=>{stop=v;draw()});pickOne('pN',v=>{m=v;draw()});animate($('pv'),t=>{ph=t/1.6%1;move()});SND.toggle($('pS'),()=>[{f:val().f,w:m>1?'sine':stop?'pipe':'open'}])}
});

inPage('helmholtz',()=>{
// ── 헬름홀츠 공명기 ── 목의 유효 길이 = 길이 + 0.6r(바깥) + 1r(안)
{let ph=.2;const val=()=>{const V=+$('bV').value*1e-6,r=+$('bD').value/2000,l=+$('bL').value/1000,S=Math.PI*r*r,Le=l+1.6*r;return{V,r,l,S,Le,f:SND.c(20)/2/Math.PI*Math.sqrt(S/V/Le)}};
  const geo=()=>{const o=val(),k=1.05,rb=Math.cbrt(o.V*1e9/(2*Math.PI)),B=rb*k,H=2*rb*k,nr=Math.min(o.r*1000*k,B-3),nl=Math.max(3,o.l*1000*k);return{o,B,H,nr,nl,cx:150,yb:318}};
  const move=()=>{const g=geo(),y=10*Math.sin(2*Math.PI*ph);$('b1')?.setAttribute('transform',`translate(0 ${y.toFixed(1)})`);const y0=132+y*1.6,c=$('b2');if(c)c.setAttribute('d','M420 306'+Array.from({length:13},(_,i)=>`L${i===12?420:420+(i%2?22:-22)} ${(306-(306-y0-46)*(i+1)/13).toFixed(1)}`).join(''));$('b3')?.setAttribute('transform',`translate(0 ${(y*1.6).toFixed(1)})`)};
  const draw=()=>{const V=R('bV');R('bD');R('bL');const{o,B,H,nr,nl,cx,yb}=geo(),t=yb-H,w=343/o.f,size=(H+nl)/1.05/1000;
    $('bv').innerHTML=`<path d="M${cx-nr} ${t-nl}V${t}H${cx-B}V${yb}H${cx+B}V${t}H${cx+nr}V${t-nl}" fill="${AIR}" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/>`+`<g id="b1">${re(cx-nr+3,t-nl-3,nr*2-6,nl+6,RED,'none',2,0,'fill-opacity=".72"')}</g>`+tx(cx,yb-H/2+6,`${V}mL`,'middle',18,'--ink',700)+tx(cx+nr+14,Math.max(20,t-nl/2+5),'목 안의 공기 = 질량','start',15,'--red',700)
      +pa('M360 308H480','var(--ink)',5)+`<path id="b2" fill="none" stroke="${BLUE}" stroke-width="4" stroke-linejoin="round"/><g id="b3">${re(384,132,72,46,RED,'var(--ink)',4,2,'fill-opacity=".8"')}</g>`+tx(420,100,`질량 ${(1.204*o.S*o.Le*1e6).toFixed(0)}mg`,'middle',15,'--red',700)+tx(420,332,'몸통의 공기 = 스프링','middle',15,'--blue',700);move();
    $('bt').textContent=`${n1(o.f)}Hz, ${name(o.f)}`;
    $('bd').textContent=`목의 단면적 ${(o.S*1e6).toFixed(0)}mm², 유효 길이 ${n1(o.Le*1000)}mm입니다. 파장은 ${w.toFixed(2)}m로 공명기 높이의 ${(w/size).toFixed(1)}배입니다. ${w/size<6?'파장이 충분히 길지 않아 계산의 오차가 큽니다.':'파장이 훨씬 길어 식을 쓸 수 있습니다.'}`+limit($('bS'),o.f)};
  bind('bV bD bL',draw);animate($('bv'),t=>{ph=t/1.5%1;move()});SND.toggle($('bS'),()=>[{f:val().f}])}
});

inPage('pitch',()=>{
// ── 맥놀이 ──
{const v=()=>{const a=+$('tA').value,b=a*2**(+$('tB').value/1200);return[a,b]};bind('tA tB',()=>{const c=R('tB');R('tA');$('tB').parentNode.querySelector('b').textContent=sg(c)+'센트';const[a,b]=v(),d=Math.abs(a-b),X=20,W=520,T=1,e=t=>2*Math.abs(Math.cos(Math.PI*d*t));
   $('tv').innerHTML=tx(X,24,'처음 0.02초: 두 음의 압력','start',15,'--ink',700)+pa(`M${X} 78H${X+W}M${X} 222H${X+W}`,'var(--line)',1.5)+pa(curve(300,u=>[X+u*W,78-34*Math.sin(2*Math.PI*a*u*.02)]),BLUE,2.6)+pa(curve(300,u=>[X+u*W,78-34*Math.sin(2*Math.PI*b*u*.02)]),RED,2.6,'stroke-dasharray="8 5"')
    +tx(X,146,'1초 동안: 합친 소리의 크기','start',15,'--ink',700)+`<path d="${curve(400,u=>[X+u*W,222-30*e(u*T)])}${curve(400,u=>[X+(1-u)*W,222+30*e((1-u)*T)]).replace('M','L')}z" fill="${RED}" fill-opacity=".45" stroke="${RED}" stroke-width="2"/>`+[0,.25,.5,.75,1].map(t=>pa(`M${X+t*W} 288v8`,'var(--ink)',1.6)+tx(X+t*W,312,t+(t===1?'초':''),t===0?'start':t===1?'end':'middle',14)).join('');
   $('tt').textContent=d<.05?'맥놀이가 없습니다':`1초에 ${d.toFixed(1)}번 커졌다 작아집니다`;$('td').textContent=`첫째 음 ${a}Hz(${name(a)}), 둘째 음 ${b.toFixed(1)}Hz입니다. 같은 ${Math.abs(c)}센트라도 음이 높을수록 맥놀이가 빨라집니다.${d>15?' 1초에 약 15번을 넘으면 크기의 변화보다 거친 소리로 들립니다.':''}`});
SND.toggle($('tS'),()=>v().map(f=>({f})))}
});

inPage('absorb',()=>{
// ── 흡음과 잔향 ── 125, 250, 500, 1k, 2k, 4k Hz의 흡음률 (HyperPhysics, Hall)
{const MAT={'콘크리트':[.01,.01,.02,.02,.02,.03],'벽돌':[.03,.03,.03,.04,.05,.07],'석고 보드 12.7mm':[.3,.1,.05,.04,.07,.1],'합판 6mm':[.6,.3,.1,.1,.1,.1],'흡음 타일':[.2,.4,.7,.8,.6,.4],'나무 마루':[.4,.3,.2,.2,.15,.1],'콘크리트 위 비닐 타일':[.02,.03,.03,.03,.03,.02],'두꺼운 카펫과 펠트':[.1,.3,.4,.5,.6,.7]},CUR=[.07,.3,.5,.7,.7,.6],opt=(l,s)=>l.map(k=>`<option${k===s?' selected':''}>${k}</option>`).join('');
  $('aW').innerHTML=opt(['콘크리트','벽돌','석고 보드 12.7mm','합판 6mm','흡음 타일'],'콘크리트');$('aF').innerHTML=opt(['콘크리트 위 비닐 타일','나무 마루','두꺼운 카펫과 펠트'],'나무 마루');$('aC').innerHTML=opt(['콘크리트','석고 보드 12.7mm','흡음 타일'],'석고 보드 12.7mm');
  const L=5,B=4,H=2.5,V=L*B*H,SW=2*(L+B)*H,SF=L*B;const calc=()=>{const i=+$('aB').value,k=+$('aK').value,w=(SW-k)*MAT[$('aW').value][i],f=SF*MAT[$('aF').value][i],c=SF*MAT[$('aC').value][i],u=k*CUR[i],A=w+f+c+u;return{w,f,c,u,A,t:.161*V/A,al:A/(SW+2*SF)}};
  bind('aW aF aC aK aB',()=>{R('aK');const o=calc(),X=300,W=236,Y=40,h=210,TM=o.t>4?8:o.t>2?4:2,px=t=>X+t/TM*W,mx=Math.max(o.w,o.f,o.c,o.u,1),bar=[['벽',o.w,WOOD],['바닥',o.f,RED],['천장',o.c,BLUE],['커튼',o.u,'var(--ink)']],bx=Math.max(60,22+7*Math.max(...bar.map(b=>b[0].length)));
    $('av').innerHTML=tx(16,26,'면마다의 흡음력 (m²)','start',15,'--ink',700)+bar.map(([n,v,c],i)=>tx(16,68+i*46,n,'start',15)+re(bx,52+i*46,v/mx*(200-bx),24,c,'none',3)+tx(bx+6+v/mx*(200-bx),69+i*46,v.toFixed(2),'start',15)).join('')+tx(16,258,`합계 ${o.A.toFixed(1)}m², 평균 흡음률 ${o.al.toFixed(2)}`,'start',15,'--ink',700)+tx(16,284,'방 5 × 4 × 2.5m, 부피 50m³','start',14,'--soft')
     +tx(X,26,'소리 크기의 변화 (dB)','start',15,'--ink',700)+re(X,Y,W,h,'var(--panel)','var(--ink)',0,1.6)+[20,40,60].map(d=>pa(`M${X} ${Y+d/70*h}h${W}`,'var(--line)',1.3)+tx(X-6,Y+d/70*h+5,'−'+d,'end',13)).join('')+[0,.5,1].map(q=>tx(X+q*W,Y+h+20,(TM*q)+(q===1?'초':''),q===1?'end':'middle',14)).join('')
     +pa(`M${X} ${Y}L${px(Math.min(TM,o.t*70/60)).toFixed(1)} ${(Y+Math.min(h,TM/o.t*60/70*h)).toFixed(1)}`,RED,4)+(o.t<=TM?`<circle cx="${px(o.t).toFixed(1)}" cy="${Y+60/70*h}" r="7" fill="${RED}" stroke="var(--board)" stroke-width="2"/>`+pa(`M${px(o.t).toFixed(1)} ${Y+60/70*h}V${Y+h}`,RED,1.6,'stroke-dasharray="4 4"'):'');
    $('at').textContent=`잔향 시간 ${o.t.toFixed(2)}초`;$('ad').textContent=`0.161 × 50 ÷ ${o.A.toFixed(2)} = ${o.t.toFixed(2)}초입니다. ${o.t>1.2?'말소리가 겹쳐 알아듣기 어렵습니다.':o.t>.7?'대화는 가능하지만 울림이 느껴집니다.':'말소리가 또렷한 방입니다.'}${o.al>.2?' 평균 흡음률이 0.2보다 커서 실제 잔향은 이보다 짧습니다.':''} 손뼉 소리는 모든 주파수가 같은 시간에 줄어든다고 가정해 만듭니다.`});SND.clap($('aS'),()=>calc().t)}
});

inPage('insulate',()=>{
// ── 차음 ── NRC Canada CBD-239의 질량 법칙과 면밀도. 틈새는 투과율을 넓이로 평균한다
bind('iM iT iF iG',()=>{const[ms,A]=$('iM').value.split(',').map(Number),t=R('iT'),f=62.5*2**(+$('iF').value/10),g=+$('iG').value,m=ms*t,FQ=v=>v>=1000?(v/1000).toFixed(v%1000?1:0)+'kHz':Math.round(v)+'Hz',tl=f=>Math.max(0,20*Math.log10(m*f)-48),tot=f=>-10*Math.log10((1-g)*10**(-tl(f)/10)+g),X=52,W=490,Y=34,H=244,px=f=>X+Math.log2(f/62.5)/6*W,py=v=>Y+H-Math.min(80,v)/80*H,fc=A/t;
  $('iF').parentNode.querySelector('b').textContent=FQ(f);const cv=fn=>curve(90,u=>{const q=62.5*2**(u*6);return[px(q),py(fn(q))]});
  $('iv').innerHTML=re(X,Y,W,H,'var(--panel)','var(--ink)',0,1.6)+[20,40,60].map(v=>pa(`M${X} ${py(v)}h${W}`,'var(--line)',1.3)+tx(X-6,py(v)+5,v,'end',14)).join('')+[125,250,500,1000,2000].map(q=>pa(`M${px(q)} ${Y}v${H}`,'var(--line)',1.3)+tx(px(q),Y+H+20,q>=1000?q/1000+'k':q,'middle',14)).join('')+tx(X,22,'투과 손실 (dB)','start',15,'--ink',700)+tx(X+W,Y+H+42,'주파수 (Hz)','end',15)
   +(fc>62.5&&fc<4000?pa(`M${px(fc).toFixed(1)} ${Y}v${H}`,'var(--ink)',2,'stroke-dasharray="7 5"')+tx(Math.max(X+90,Math.min(X+W-10,px(fc)-8)),Y+20,`임계 주파수 ${FQ(Math.round(fc/10)*10)}`,'end',14):'')+(g?pa(cv(tl),'var(--soft)',2.4,'stroke-dasharray="7 5"'):'')+pa(cv(tot),RED,4)+`<circle cx="${px(f).toFixed(1)}" cy="${py(tot(f)).toFixed(1)}" r="8" fill="${RED}" stroke="var(--board)" stroke-width="2.5"/>`+(g?tx(X+8,Y+H+42,'회색 파선: 틈이 없을 때','start',14,'--soft'):'');
  const v=tot(f);$('it').textContent=`${FQ(f)}에서 ${v.toFixed(1)}dB 줄어듭니다`;$('id').textContent=`면밀도 ${ms} × ${t} = ${m.toFixed(1)}kg/m²입니다. 80dB의 소리가 벽 너머에서 ${(80-v).toFixed(0)}dB가 됩니다. ${g?`틈이 없으면 ${tl(f).toFixed(1)}dB이고, 이 틈새로는 ${(-10*Math.log10(g)).toFixed(0)}dB를 넘을 수 없습니다.`:'틈새의 비율을 0.1%로 바꿔 비교해 보세요.'}${f>fc*.8&&f<fc*2?' 임계 주파수 근처라 실제 값은 이보다 작습니다.':''}`});
});
}
