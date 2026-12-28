{
const $=i=>document.getElementById(i),n=v=>String(+v.toFixed(2));
const calc=()=>{const m=+$('fm').value,c=+$('fc').value,d=+$('fd').value,[a,p]=$('ft').value.split(',').map(Number);if(!(m>0)||!(c>=0)||!(d>=0))return;
  const s=m+2*c,t=Math.max(a,s*p/100),lo=s-t-m-d,hi=s+t-m+d,k=lo>=0;
  $('fo').textContent=`자리 ${n(s)}mm, 틈 ${n(lo)}~${n(hi)}mm`;$('fs').textContent=k?`자리가 가장 작게 나와도 모듈이 들어갑니다. 가장 헐거우면 양쪽 합해 ${n(hi)}mm 움직이므로 폼 테이프로 잡습니다.`:`조건이 겹치면 모듈이 ${n(-lo)}mm 걸립니다. 한쪽 여유를 ${n(Math.ceil((c-lo/2)*20)/20)}mm로 늘리거나 공차가 작은 공정을 고르세요.`;
  // 틈은 실제보다 크게 그린다: 1mm를 60칸으로
  const z=60,W=300,x=130,bar=(y,v,f,l)=>{const w=W+v*z;return`<rect x="${x-v*z/2}" y="${y}" width="${w}" height="40" rx="4" fill="${f}" stroke="var(--ink)" stroke-width="2"/><text x="280" y="${y+26}" text-anchor="middle" font-size="15" fill="#17160f">${l}</text>`};
  $('fsvg').innerHTML=`<text x="280" y="24" text-anchor="middle" font-size="14" fill="var(--soft)">크기의 차이를 확대한 그림</text>`+bar(44,2*c+t,'#cfe3d6',`가장 큰 자리 ${n(s+t)}`)+bar(94,2*c-t,k?'#cfe3d6':'#f3b9b2',`가장 작은 자리 ${n(s-t)}`)+bar(154,d,'#ffd98a',`가장 큰 모듈 ${n(m+d)}`)+`<path d="M${x-d*z/2} 84v124M${x+W+d*z/2} 84v124" stroke="var(--red)" stroke-width="2" stroke-dasharray="8 5"/><text x="280" y="232" text-anchor="middle" font-size="15" fill="var(--ink)">${k?'가장 작은 자리가 가장 큰 모듈보다 큽니다':'가장 작은 자리가 가장 큰 모듈보다 작습니다'}</text>`};
for(const i of['fm','fc','ft','fd'])$(i).addEventListener('input',calc);calc();
}
