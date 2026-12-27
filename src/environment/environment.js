// 환경·에너지 기초의 직접 조작하는 실험. 계산은 calc.js, 팬의 곡선은 공기청정기의 sim.js를 쓴다
{
const RED='var(--red)',BLU='var(--blue)',INK='var(--ink)',SOFT='var(--soft)';
const tx=(x,y,s,a='middle',z=15,c=INK,w=400)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
const pa=(d,c=INK,w=2,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
const re=(x,y,w,h,f,s='none',r=0,k=2)=>`<rect x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${Math.max(0,w).toFixed(1)}" height="${Math.max(0,h).toFixed(1)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const ci=(x,y,r,f,s='none',k=2)=>`<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const f1=(v,n=3)=>{if(Math.abs(v)<1e-9)return'0';const q=+(+v).toPrecision(n);return(Math.abs(q)>=1e4?q.toLocaleString('ko-KR'):String(q)).replace('-','−')};
const R=id=>{const e=$(id),b=e.parentNode.querySelector('b');if(b)b.textContent=String(+e.value).replace('-','−')+(e.dataset.u||'');return+e.value};
const bind=(ids,f)=>{ids.split(' ').forEach(i=>$(i).oninput=f);f()};
const poly=(P,X,Y)=>'M'+P.map(([a,b])=>`${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('L');
// 축과 눈금. xs, ys는 눈금 값
const axes=(X,Y,xs,ys,xl,yl,fx=f1,fy=f1)=>{const x0=X(xs[0]),x1=X(xs[xs.length-1]),y0=Y(ys[0]);return ys.map(v=>pa(`M${x0} ${Y(v)}H${x1}`,'var(--line)',1)+tx(x0-8,Y(v)+5,fy(v),'end',14)).join('')+xs.map(v=>pa(`M${X(v)} ${y0}v5`,INK,1.5)+tx(X(v),y0+21,fx(v),'middle',14)).join('')+pa(`M${x0} ${y0}H${x1}`,INK,1.5)+tx(x1,y0+41,xl,'end',14)+tx(x0-34,Y(ys[ys.length-1])-13,yl,'start',14)};

const tickAt=(x,y,s)=>tx(Math.min(x,560-3.9*String(s).length),y,s,'middle',13);
inPage('hs',()=>{
// ── 첫 화면: 집의 에너지 ── 바닥 면적과 배터리의 크기는 예로 정한 값
{const NEED=24,k='#17160f',on='var(--onsign)',T=(x,y,s,z=17,a='middle',c=k,w=700)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
const draw=()=>{const h=+$('hH').value,n=+$('hN').value/100,t=+$('hI').value/1000,s=sun(h,n),P=100*s.G/1000*.8,out=7+5*Math.cos((h-15)*PI/12)*(1-.4*n),U=1/(.6+t/.035),Q=U*60*(20-out);
  // 배터리: 0시에 50%에서 시작해 30분 간격으로 더한다. 저녁 18~23시에 전등 20W, 공기청정기 4W는 계속
  let b=200;for(let i=0;i<h*4;i++){const q=i/4;b=Math.max(0,Math.min(400,b+(100*sun(q+.125,n).G/1000*.8-4-(q>=18&&q<23?20:0))/4))}
  const day=Math.max(0,Math.sin(Math.max(-.1,s.alt)*1.7)),sky=`rgb(${[38+140*day,58+150*day,92+136*day].map(v=>Math.round(v)).join()})`,a=(h-6)/12*PI,sx=320-270*Math.cos(a),sy=196-160*Math.sin(a),up=s.alt>0;
  let o=`<rect width="640" height="400" rx="10" fill="${sky}"/><path d="M0 330H640V390a10 10 0 0 1 -10 10H10a10 10 0 0 1 -10 -10z" fill="#5f8a4a"/>`;
  if(up)o+=`<circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="26" fill="#ffd21f" opacity="${(1-.75*n).toFixed(2)}"/>`;
  const cl=Math.round(n*5);for(let i=0;i<cl;i++){const x=70+i*112,y=48+(i%2)*26;o+=`<g fill="#eef1f3" opacity=".88"><circle cx="${x}" cy="${y}" r="20"/><circle cx="${x+26}" cy="${y-8}" r="25"/><circle cx="${x+54}" cy="${y}" r="19"/><rect x="${x}" y="${y}" width="54" height="19"/></g>`}
  // 집: 지붕의 오른쪽 면이 남쪽
  o+=`<path d="M170 196L300 112L470 196z" fill="#8a4a35"/><rect x="190" y="196" width="260" height="134" fill="#fff6d6"/>`+(t?`<path d="M${190+t*70} 330V${196+t*70}H${450-t*70}V330" fill="none" stroke="#e59aa8" stroke-width="${(t*140).toFixed(1)}"/>`:'')+`<path d="M190 330V196H450V330" fill="none" stroke="${k}" stroke-width="5"/>`;
  o+=`<path d="M318 112L458 181L453 191L313 122z" fill="#1b3f7a" stroke="${k}" stroke-width="2.5"/><path d="M348 127l-5 10M378 142l-5 10M408 156l-5 10M436 170l-5 10" stroke="#9cc0ee" stroke-width="2"/>`;
  if(P>1)o+=[0,1,2].map(i=>`<path d="M${372+i*34} ${88+i*17}l-12 26m-1 -12l1 12l10 -7" fill="none" stroke="#ffd21f" stroke-width="${(2+P/22).toFixed(1)}" stroke-linecap="round"/>`).join('');
  // 배터리, 공기청정기, 전등
  o+=`<rect x="372" y="262" width="48" height="60" rx="5" fill="#fff" stroke="${k}" stroke-width="3"/><rect x="386" y="255" width="20" height="7" fill="${k}"/><rect x="376" y="${(318-52*b/400).toFixed(1)}" width="40" height="${(52*b/400).toFixed(1)}" fill="${b<80?'#c8201c':'#2f9e55'}"/>`+T(396,250,Math.round(b/4)+'%',16);
  o+=`<rect x="226" y="282" width="30" height="40" rx="3" fill="#fff" stroke="${k}" stroke-width="3"/><path d="M234 292v24M241 292v24M248 292v24" stroke="#2f5a96" stroke-width="2.5"/><path d="M241 274v-18m-7 8l7 -9l7 9" fill="none" stroke="#1b6fc2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const lit=h>=18&&h<23;o+=`<path d="M310 198v18" stroke="${k}" stroke-width="3"/><path d="M294 232a16 16 0 0 1 32 0z" fill="${lit?'#ffd21f':'#c9c5b2'}" stroke="${k}" stroke-width="2.5"/>`+T(310,292,'20℃',22);
  const w=Math.max(3,Q/38),ar=(x,d)=>`<path d="M${x} 262h${d*58}" stroke="#d8432c" stroke-width="${w.toFixed(1)}"/><path d="M${x+d*82} 262l${-d*26} ${-(9+w/2)}v${18+w}z" fill="#d8432c"/>`;o+=ar(456,1)+ar(184,-1);
  const wc=day>.45?k:'#fff';o+=T(560,298,'열 손실',16,'middle',wc)+T(560,322,f1(Q)+'W',22,'middle',wc)+T(92,316,'바깥 '+f1(out,2)+'℃',18,'middle',wc)+T(560,150,'태양전지',16,'middle',wc)+T(560,176,f1(P,2)+'W',22,'middle',wc);
  $('hs').innerHTML=o;$('hHo').textContent=`${Math.floor(h)}:${h%1?'30':'00'}`;$('hNo').textContent=Math.round(n*100)+'%';$('hIo').textContent=Math.round(t*1000)+'mm';
  $('hsay').textContent=`정격 100W인 패널이 ${f1(P,2)}W를 만들고, 넓이 60m²인 벽과 지붕으로 ${f1(Q)}W의 열이 빠져나갑니다. ${t<.1?'단열재를 두껍게 하면 난방에 쓰는 에너지를 크게 줄일 수 있습니다.':'단열재가 두꺼워 열 손실이 작습니다.'} 봄과 가을의 하루를 가정했습니다.`};
['hH','hN','hI'].forEach(i=>$(i).oninput=draw);draw()}
});

inPage('filter',()=>{
// ── 섬유 여과지 ──
const media=()=>({df:+$('fD').value*1e-6,t:+$('fT').value*1e-3});
const eff=v=>v>.9999?'99.99% 이상':(v*100).toFixed(v>.99?2:v>.1?1:2)+'%';
const lab1=()=>{const U=R('fU')/100,m={df:R('fD')*1e-6,t:R('fT')*1e-3,U},X=u=>62+(Math.log10(u)+2)/Math.log10(500)*478,Y=v=>300-v*250,P=[];for(let i=0;i<=150;i++){const u=.01*500**(i/150);P.push([u,fiber(u*1e-6,m)])}
  const[e,d]=worst(m),dp=fiberDP(m),xs=[.01,.03,.1,.3,1,3];$('fv').innerHTML=[0,.25,.5,.75,1].map(v=>pa(`M62 ${Y(v)}H540`,'var(--line)',1)+tx(54,Y(v)+5,v*100+'%','end',14)).join('')+xs.map(v=>pa(`M${X(v)} 300v5`)+tx(X(v),321,v,'middle',14)).join('')+pa('M62 300H540')+tx(540,343,'입자의 지름 (µm)','end',14)+tx(20,28,'여과 효율','start',14)
   +pa(poly(P,X,Y),BLU,4)+pa(`M${X(d*1e6)} ${Y(e)}V300`,RED,1.6,'stroke-dasharray="4 4"')+ci(X(d*1e6),Y(e),7,RED)+tx(Math.max(200,Math.min(410,X(d*1e6))),e>.35?Y(e)+28:Y(e)-16,`가장 낮은 효율 ${eff(e)}`,'middle',16,RED,700);
  $('ft').textContent=`최저 효율 ${eff(e)}, 압력 손실 ${f1(dp)}Pa`;$('fd').textContent=`효율은 지름 ${(d*1e6).toFixed(2)}µm인 입자에서 가장 낮습니다. 2.5µm 입자의 효율은 ${eff(fiber(2.5e-6,m))}, 0.05µm 입자의 효율은 ${eff(fiber(.05e-6,m))}입니다. 압력 손실은 두께와 면속도에 비례하고 섬유 지름의 제곱에 반비례합니다.`;lab2()};
// ── 여과지의 넓이 ── 팬이 만드는 압력과 여과지의 압력 손실이 같아지는 풍량
const areaAt=S=>{const m=media(),n=rpmOf(100),Q=solve(q=>fiberDP({...m,U:q/3600/S})-fanP(q,n),0,200),U=Q/3600/S;return{Q,U,P:fiberDP({...m,U}),e:worst({...m,U:Math.max(U,1e-5)})[0]}};
const lab2=()=>{const S=R('aS'),o=areaAt(S),c=o.Q*o.e,X=v=>62+v/200*478,Y=p=>280-p/60*236,F=[],L=[],m=media();for(let i=0;i<=100;i++){const q=FAN.pq[7][0]*i/100;F.push([q,fanP(q,FAN.n0)])}const k=fiberDP({...m,U:1/3600/S}),qe=Math.min(200,56/k);L.push([0,0],[qe,k*qe]);
  $('av').innerHTML=axes(X,Y,[0,50,100,150,200],[0,20,40,60],'풍량 (m³/h)','압력 (Pa)')+pa(poly(F,X,Y),BLU,3.5)+pa(poly(L,X,Y),RED,3.5)+pa(`M${X(o.Q)} 280V${Y(o.P)}`,INK,1.4,'stroke-dasharray="3 4"')+ci(X(o.Q),Y(o.P),7,INK)+tx(538,34,'파랑: 팬, 빨강: 여과지','end',15);
  $('at').textContent=`풍량 ${f1(o.Q)}m³/h, 청정화 능력 ${f1(c)}m³/h`;$('ad').textContent=`면속도는 ${f1(o.U*100)}cm/s, 압력 손실은 ${f1(o.P)}Pa, 최저 효율은 ${eff(o.e)}입니다. 청정화 능력은 풍량 × 최저 효율로 계산했습니다. 넓이를 2배로 하면 풍량은 ${f1(areaAt(2*S).Q)}m³/h가 됩니다.`};
$('aS').oninput=lab2;bind('fD fT fU',lab1);
});

inPage('solar',()=>{
// ── 태양전지 ──
bind('sG sT sV',()=>{const G=R('sG'),Ta=R('sT'),V=R('sV'),p=pv(G,Ta),I=p.I(V),P=V*I,X=v=>62+v/25*440,Y=a=>306-a/.8*250,Z=w=>306-w/12*250,A=[],B=[];for(let i=0;i<=150;i++){const v=p.voc*i/150,c=p.I(v);A.push([v,c]);B.push([v,v*c])}
  $('sv').innerHTML=[0,.2,.4,.6,.8].map(v=>pa(`M62 ${Y(v)}H502`,'var(--line)',1)+tx(54,Y(v)+5,v,'end',14,BLU)+tx(510,Y(v)+5,f1(v*15),'start',14,RED)).join('')+[0,5,10,15,20,25].map(v=>pa(`M${X(v)} 306v5`)+tx(X(v),327,v,'middle',14)).join('')+pa('M62 306H502')+tx(502,349,'전압 (V)','end',14)+tx(20,30,'전류 (A)','start',14,BLU)+tx(544,30,'출력 (W)','end',14,RED)
   +re(62,Y(I),X(Math.min(V,25))-62,306-Y(I),'color-mix(in srgb,var(--blue) 16%,transparent)')+pa(poly(A,X,Y),BLU,3.5)+pa(poly(B,X,Z),RED,3.5)+ci(X(p.vmp),Z(p.pmax),7,'var(--board)',RED,3)+tx(X(p.vmp),Z(p.pmax)-14,'최대 '+f1(p.pmax)+'W','middle',15,RED,700)+pa(`M${X(V)} 306V${Math.min(Y(I),Z(P))}`,INK,1.6,'stroke-dasharray="4 4"')+ci(X(V),Y(I),6,BLU)+ci(X(V),Z(P),6,RED);
  $('st').textContent=`${f1(V)}V에서 ${f1(I)}A, ${f1(P)}W`;$('sd').textContent=(V>=p.voc?`배터리의 전압이 패널의 개방 전압 ${f1(p.voc)}V보다 높아 충전되지 않습니다. 역전류를 막는 다이오드나 제어기가 없으면 배터리가 방전됩니다.`:`최대 출력점은 ${f1(p.vmp)}V, ${f1(p.pmax)}W입니다. 패널을 이 배터리에 바로 연결하면 최대 출력의 ${Math.round(P/p.pmax*100)}%를 씁니다.`)+` 셀의 온도는 ${Math.round(p.T)}℃입니다. 온도가 높을수록 전압과 출력이 낮아집니다.`});

// ── 패널과 배터리 ──
const DAYS=[4.8,5.2,3.9,1.2,.9,2.6,4.6,5.4,5,3.4,1.5,2.7,4.4,4.8];
bind('bP bC bL',()=>{const P=R('bP'),C=R('bC'),L=R('bL');let b=C,lost=0,short=0,lo=C;const S=[[0,100]];
  // 하루를 밤(사용량의 절반)과 낮(발전과 나머지 사용량)으로 나눈다
  DAYS.forEach((g,i)=>{b-=L/2;if(b<0){short-=b;b=0}lo=Math.min(lo,b);S.push([i+.5,b/C*100]);b+=P*g*.7-L/2;if(b>C){lost+=b-C;b=C}if(b<0){short-=b;b=0}lo=Math.min(lo,b);S.push([i+1,b/C*100])});
  const X=v=>62+v/14*478,Y=v=>286-v/100*180,m=lo/C*100,gen=DAYS.reduce((a,g)=>a+P*g*.7,0)/14;
  $('bv').innerHTML=DAYS.map((g,i)=>re(X(i)+4,84-g*11,X(1)-X(0)-8,g*11,'light-dark(#f0b429,#c98d13)')+tx(X(i+.5),98,g,'middle',12)).join('')+tx(20,16,'하루 일사량 (kWh/m²)','start',14)+[0,20,50,100].map(v=>pa(`M62 ${Y(v)}H540`,v===20?RED:'var(--line)',v===20?1.6:1,v===20?'stroke-dasharray="6 4"':'')+tx(54,Y(v)+5,v+'%','end',14)).join('')+[1,3,5,7,9,11,13].map(v=>tx(X(v-.5),306,`${v}일`,'middle',13)).join('')+pa(poly(S,X,Y),BLU,3.5)+tx(540,330,'배터리 잔량','end',14,BLU,700);
  $('bt').textContent=short>.01?`${f1(short)}Wh 부족`:`최저 잔량 ${Math.round(m)}%`;$('bd').textContent=`하루 평균 ${f1(gen)}Wh를 만들고 ${L}Wh를 씁니다. `+(short>.01?(gen<L?'발전량이 사용량보다 적어 배터리를 늘려도 결국 방전됩니다. 패널을 키우거나 사용량을 줄여야 합니다.':'흐린 날이 이어질 때 배터리가 비어 장치가 멈춥니다. 용량을 늘려 보세요.'):m<20?'장치는 계속 작동하지만 잔량이 20% 아래로 내려가 배터리의 수명이 짧아집니다.':'흐린 날에도 잔량이 20%보다 많습니다.')+(lost>1?` 배터리가 가득 차서 쓰지 못한 전기는 ${f1(lost)}Wh입니다.`:'')});

// 가로축의 눈금 글자. 단위가 긴 언어에서 그림(폭 560) 밖으로 나가지 않게 한다
});
inPage('heat',()=>{
// ── 열 손실 ──
bind('kT kV kA kE',()=>{const t=R('kT')/1000,v=R('kV'),Ta=R('kA'),eps=+$('kE').value,o={t,v,eps},a=heat(90,Ta,o),C=cool(90,Ta,o,120),ref=cool(90,Ta,{t:0,v:0,eps:.9},120),s=560,ow=100+2*t*s*1.2,cx=132,top=60,W=Math.min(190,ow),y0=196;
  const w1=Math.max(2,a.qc*.34),w2=Math.max(2,a.qr*.34),X=m=>70+m/120*470,Y=q=>370-(q+10)/100*128;
  let g=re(cx-W/2,y0-W*1,W,W,'light-dark(#f3d9de,#5d3a42)',INK,4)+re(cx-50,y0-(W-100)/2-100,100,100,'light-dark(#f08c7a,#a2402f)',INK,3)+tx(cx,y0-(W-100)/2-44,'90℃','middle',22,INK,700)+tx(cx,y0+20,'바깥 면 '+Math.round(a.Ts)+'℃','middle',15);
  const ar=(y,w,c,l,q)=>`<path d="M236 ${y}h64" stroke="${c}" stroke-width="${Math.min(44,w).toFixed(1)}"/><path d="M326 ${y}l-28 ${-(10+Math.min(44,w)/2)}v${20+Math.min(44,w)}z" fill="${c}"/>`+tx(338,y-3,l,'start',16,INK,700)+tx(338,y+19,f1(q)+'W','start',18,c,700);
  g+=ar(68,w1,BLU,'대류'+(v?` (바람 ${v}m/s)`:' (바람 없음)'),a.qc)+ar(152,w2,RED,'복사',a.qr);
  g+=[0,30,60,90].map(q=>pa(`M70 ${Y(q)}H540`,'var(--line)',1)+tx(62,Y(q)+5,q+'℃','end',13)).join('')+[0,30,60,90,120].map(m=>tickAt(X(m),388,m+(m===120?'분':''))).join('')+pa(poly(ref.map((q,i)=>[i,q]),X,Y),SOFT,2,'stroke-dasharray="5 5"')+pa(poly(C.map((q,i)=>[i,q]),X,Y),RED,3.5)+tx(540,Y(90)-6,'점선: 단열재와 바람이 없고 방사율 0.9일 때','end',13,SOFT);
  $('kv').innerHTML=g;$('kt').textContent=`열 손실 ${f1(a.q)}W, 1시간 뒤 ${Math.round(C[60])}℃`;
  $('kd').textContent=`대류가 ${Math.round(a.qc/a.q*100)}%, 복사가 ${Math.round(a.qr/a.q*100)}%입니다. 대류 열전달 계수는 ${f1(a.h)}W/(m²·K)입니다. ${t?`단열재를 지난 ${f1(a.q)}W가 바깥 면에서 대류와 복사로 나뉩니다. 이 단열재에 의한 온도 차이는 ${Math.round(90-a.Ts)}℃입니다.`:'단열재가 없어 바깥 면이 물과 같은 90℃입니다.'}`});
});

inPage('water',()=>{
// ── 관의 흐름 ──
bind('wH wD wL',()=>{const H=R('wH'),D=R('wD')/1000,L=R('wL'),p=pipe(H,D,L),q=p.Q*6e4,yo=296,ys=yo-H*78,pw=5+D*1000*.8,x1=126,x2=400,reach=Math.min(120,p.v*Math.sqrt(2*.4/G0)*78);
  let g=re(26,ys-24,100,yo-ys+24+pw/2+6,'none',INK,3,3)+re(28,ys,96,yo-ys+pw/2+4,'light-dark(#a9d3f2,#23577d)')+re(x1-3,yo-pw/2,x2-x1,pw,'light-dark(#a9d3f2,#23577d)',INK,0,2)+pa(`M${x1-3} ${yo-pw/2+1}v${pw-2}`,'light-dark(#a9d3f2,#23577d)',4)+pa(`M${x2-3} ${yo}q${reach*.5} 2 ${reach} 32`,'light-dark(#4b9fd8,#5bb0ea)',Math.max(2,pw*.7),'stroke-linecap="round"')+pa(`M10 340H550`,SOFT,2);
  g+=pa(`M146 ${ys}H168M146 ${yo}H168M157 ${ys}V${yo}`,BLU,1.5)+tx(170,Math.min((ys+yo)/2+5,yo-pw/2-10),`수두 ${H}m`,'start',15,BLU,700)+tx((x1+x2)/2,yo+pw/2+20,`길이 ${L}m, 안지름 ${D*1000}mm`,'middle',14);
  const bx=300,bw=236,hs=[[p.hf,'마찰',RED],[p.hk,'입구','light-dark(#c98d13,#f0b429)'],[p.hv,'속도',BLU]];let x=bx;g+=tx(bx,30,'수두의 분배','start',15,INK,700);for(const[v,,c]of hs){g+=re(x,40,v/H*bw,26,c);x+=v/H*bw}g+=hs.map(([v,n,c],i)=>re(bx,80+i*24,14,14,c)+tx(bx+22,92+i*24,`${n} ${v<.001?'1mm 미만':f1(v)+'m'} (${Math.round(v/H*100)}%)`,'start',14)).join('');
  $('wv').innerHTML=g;$('wt').textContent=`유량 ${f1(q)}L/분`;$('wd').textContent=`관 안의 속도는 ${f1(p.v)}m/s, 레이놀즈 수는 ${f1(p.Re)}이고 ${p.Re<2300?'층류':p.Re>4000?'난류':'층류와 난류의 중간'}입니다. 10L 양동이를 채우는 데 ${10/q<1?f1(600/q)+'초':10/q<120?f1(10/q)+'분':f1(10/q/60)+'시간'}이 걸립니다. 안지름을 2배로 하면 ${f1(pipe(H,2*D,L).Q*6e4)}L/분이 됩니다.`});

// ── 수위 제어 ──
bind('lM lG lP lU lF',()=>{const M=R('lM'),d=R('lG'),P=R('lP'),U=R('lU'),fail=$('lF').checked,o={lo:Math.max(1,M-d/2),hi:Math.min(59,M+d/2),pump:P,use:U,V0:M,fail},r=level(o),gap=o.hi-o.lo,X=m=>62+m/120*478,Y=v=>250-v/60*206;
  let bars='',s=null;for(const[m,,on]of[...r.L,[120,0,false]]){if(on&&s===null)s=m;if(!on&&s!==null){bars+=re(X(s),284,Math.max(1,X(m)-X(s)),16,RED);s=null}}
  $('lv').innerHTML=[0,20,40,60].map(v=>pa(`M62 ${Y(v)}H540`,'var(--line)',1)+tx(54,Y(v)+5,v+'L','end',14)).join('')+[0,30,60,90,120].map(m=>tickAt(X(m),272,m+(m===120?'분':''))).join('')+[[o.hi,'끄는 수위',-7],[o.lo,'켜는 수위',18]].map(([v,n,k])=>pa(`M62 ${Y(v)}H540`,SOFT,1.6,'stroke-dasharray="7 5"')+tx(540,Y(v)+k,`${n} ${f1(v)}L`,'end',14,SOFT)).join('')+pa(poly(r.L,X,Y),BLU,3)+re(62,284,478,16,'none','var(--line)',0,1)+bars+tx(62,320,'빨강: 펌프가 켜진 시간','start',14)+tx(20,20,'물의 양','start',14);
  const ok=P>U;$('lt').textContent=r.over>.1?`${f1(r.over)}L가 넘침`:r.dry>.1?'물통이 빔':`2시간에 ${r.starts}번 켜짐`;
  $('ld').textContent=fail?(ok?'펌프가 꺼지지 않아 물이 넘칩니다. 위쪽 센서를 하나 더 달거나, 계산한 채우는 시간보다 오래 켜져 있으면 펌프를 끄고 경보를 내도록 합니다.':'펌프의 유량이 사용량보다 크지 않아 넘치지는 않지만, 펌프가 계속 켜져 있습니다.'):ok?`채우는 데 ${f1(gap/(P-U))}분, 비는 데 ${f1(gap/U)}분이 걸려 ${f1(cycle(gap,P,U))}분마다 한 번 켜집니다. ${cycle(gap,P,U)<2?'너무 자주 켜져 펌프와 릴레이의 수명이 짧아집니다.':''}`:'펌프의 유량이 사용량보다 크지 않아 끄는 수위까지 채우지 못합니다. 펌프가 계속 켜져 있습니다.'});
$('lF').onchange=$('lM').oninput;
});
}
