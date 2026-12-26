// 스피커 유닛과 상자의 등가 회로 계산. 길이는 mm, 부피는 L, 주파수는 Hz, 전압은 실효값(V)이다. 음속과 열린 끝의 보정값은 ../acoustics/sound.js의 SND를 쓴다.
// 유닛의 전기, 기계 부분과 상자, 포트를 음향 임피던스로 바꿔 직렬과 병렬로 계산한다. 보이스 코일의 인덕턴스는 넣지 않으므로 약 500Hz보다 낮은 주파수에서만 쓴다.
const SPK=(()=>{
  const RHO=1.204,C=SND.c(20),QL=7,RS=.1,FLANGE=.85;   // 공기의 밀도, 음속, 상자의 누설 손실 Q(가정), 앰프와 전선의 저항 Ω(가정), 넓은 판에 뚫린 끝의 보정
  const END=FLANGE+SND.END;                               // 앞쪽은 앞판, 안쪽은 열린 관. 반지름에 곱한다
  const area=d=>Math.PI*d*d/4e6,cx=(r,i=0)=>({r,i}),add=(a,b)=>cx(a.r+b.r,a.i+b.i),mul=(a,b)=>cx(a.r*b.r-a.i*b.i,a.r*b.i+a.i*b.r),inv=a=>{const n=a.r*a.r+a.i*a.i;return cx(a.r/n,-a.i/n)},abs=a=>Math.hypot(a.r,a.i),arg=a=>Math.atan2(a.i,a.r);
  // 명세서의 Re, Fs, Qms, Qes, Vas(L), Sd(cm²)에서 기계 상수를 구한다
  const unit=p=>{const Sd=p.Sd/1e4,Cms=p.Vas/1000/(RHO*C*C*Sd*Sd),w=2*Math.PI*p.Fs,Mms=1/(w*w*Cms);
    return{...p,S:Sd,Cms,Mms,Bl:Math.sqrt(w*Mms*p.Re/p.Qes),Rms:w*Mms/p.Qms,Qts:p.Qms*p.Qes/(p.Qms+p.Qes)}};
  const leff=(L,d)=>L+END*d/2;                            // 보정을 더한 포트의 길이
  const tune=(V,d,L)=>C/2/Math.PI*Math.sqrt(area(d)/(V/1000*leff(L,d)/1000));   // 상자의 공명 주파수
  const portLen=(V,d,fb)=>1e3*area(d)*C*C/(4*Math.PI**2*fb*fb*V/1000)-END*d/2;
  // 한 주파수의 응답. box: {V, port:{d,L}}. port가 없으면 밀폐형이다. spl은 넓은 벽에 붙인 경우의 1m 음압 레벨(dB), x는 진동판의 변위(mm, 최댓값), v는 포트의 공기 속도(m/s, 최댓값), Z는 임피던스(Ω)
  const solve=(f,u,box,{V=2.83,Rs=RS,Ql=QL}={})=>{const w=2*Math.PI*f,Cab=box.V/1000/(RHO*C*C),Re=u.Re+Rs,S2=u.S*u.S;
    let Y=cx(0,w*Cab),wb=0,Yp=cx(0),Yl=cx(0);
    if(box.port){wb=2*Math.PI*tune(box.V,box.port.d,box.port.L);Yp=cx(0,-wb*wb*Cab/w);Yl=cx(wb*Cab/Ql);Y=add(Y,add(Yp,Yl))}
    const Zb=inv(Y),Zm=cx(u.Rms/S2,(w*u.Mms-1/(w*u.Cms))/S2),U=mul(cx(V*u.Bl/(Re*u.S)),inv(add(add(Zm,cx(u.Bl**2/Re/S2)),Zb))),p=mul(U,Zb);
    const Up=mul(p,Yp),Ul=mul(p,Yl),U0=cx(U.r-Up.r-Ul.r,U.i-Up.i-Ul.i),q=Math.SQRT2*1000/(w*u.S),Zt=inv(add(Zm,Zb));
    const Z=add(cx(u.Re),mul(cx(u.Bl**2/S2),Zt));
    return{f,spl:20*Math.log10(RHO*w*abs(U0)/(2*Math.PI)/2e-5),x:abs(U)*q,v:box.port?Math.SQRT2*abs(Up)/area(box.port.d):0,p:Math.SQRT2*abs(p),Z:abs(Z),ph:arg(Z),dx:arg(U),dp:arg(Up)-arg(U)+Math.PI}};
  const freqs=(a,b,n)=>Array.from({length:n},(_,i)=>a*(b/a)**(i/(n-1)));
  const F=freqs(15,1000,600);
  const sweep=(u,box,o)=>F.map(f=>solve(f,u,box,o));
  // 높은 주파수의 크기보다 drop만큼 작아지는 주파수. 그 위에서는 다시 그만큼 작아지지 않는다
  const cutoff=(l,drop=3)=>{const ref=l[l.length-1].spl-drop;let i=l.length-1;while(i>0&&l[i-1].spl>=ref)i--;if(!i)return l[0].f;const a=l[i-1],b=l[i],t=(ref-a.spl)/(b.spl-a.spl);return a.f*(b.f/a.f)**t};
  const peak=l=>Math.max(...l.map(q=>q.spl))-l[l.length-1].spl;
  const sealed=(u,V)=>{const k=Math.sqrt(1+u.Vas/V);return{Qtc:u.Qts*k,fc:u.Fs*k}};
  // WHO의 기준: 80dB에서 한 주에 40시간, 3dB마다 절반
  const hours=L=>Math.min(168,40*2**((80-L)/3));
  return{RHO,C,QL,RS,END,FLANGE,F,area,unit,leff,tune,portLen,solve,sweep,cutoff,peak,sealed,hours,freqs};
})();
