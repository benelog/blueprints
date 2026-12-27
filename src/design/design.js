// 설계 방법 페이지의 블록도, 계산기, 검토 목록
{
const $=i=>document.getElementById(i),inPage=(id,f)=>{if($(id))f()}, // 빌드가 나눈 페이지마다 그 절의 코드만 실행한다. tools/lib/chapters.mjs 참고
  num=i=>Math.max(0,+$(i).value||0);
inPage('flow',()=>{
// ── 첫 화면의 설계 흐름 ──
const F=[['요구 사양',20,40],['블록도',230,40],['부품 선정',440,40],['상세 설계',440,220],['시제품',230,220],['검증',20,220]];
$('flow').innerHTML='<g fill="none" stroke="#17160f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M200 90h22m-11-11l11 11-11 11M410 90h22m-11-11l11 11-11 11M530 148v62m-13-13l13 13 13-13M440 270h-22m11-11l-11 11 11 11M230 270h-22m11-11l-11 11 11 11"/><path stroke="#c8201c" stroke-dasharray="4 14" d="M110 212v-56"/><path stroke="#c8201c" d="M97 165l13-13 13 13"/></g>'
 +F.map(([t,x,y],i)=>`<rect x="${x}" y="${y}" width="180" height="100" rx="12" fill="${i===5?'#c8201c':'#17160f'}"/><text x="${x+90}" y="${y+40}" text-anchor="middle" font-size="22" font-weight="700" fill="#ffd21f">${i+1}</text><text x="${x+90}" y="${y+74}" text-anchor="middle" font-size="${t.length>7?21:26}" font-weight="700" fill="#fff">${t}</text>`).join('')
 +'<text x="128" y="190" font-size="20" font-weight="700" fill="var(--onsign)">사양 미달이면 수정</text>';
});
inPage('block',()=>{
// ── 블록도 ──
const B={
'AM 라디오':['페라이트 안테나, 바리콘','AM 고주파','TA7642 검파, LM386 증폭','소리 신호','스피커','AA 4개 6V, LED로 만든 1.8V 기준 전압'],
'무전기':['INMP441 마이크','I2S','ESP32: 압축, 무선 송수신','I2S','MAX98357A 앰프, 스피커','USB 5V, 보드의 레귤레이터로 3.3V'],
'CO₂·온습도 측정기':['SCD41 센서, 버튼','I2C, 디지털 입력','ESP32: 농도 판정, 그래프 계산','I2C, 디지털 출력','OLED 화면, LED 3개','USB 5V, 보드의 레귤레이터로 3.3V'],
'전자 오르간':['구리 건반, 저항','저항값','NE555 발진, LM386 증폭','소리 신호','스피커','AA 4개 6V'],
'탁상 선풍기':['속도 조절 볼륨','저항 비율','NE555: 32kHz PWM 생성','게이트 전압','IRLZ44N, 모터','USB 5V, 0.75A 퓨즈'],
'블루투스 스피커':['휴대전화','블루투스','ESP32: 디코딩, 좌우 채널 전송','I2S','MAX98357A 2개, 스피커 2개','USB 5V 2A, 앰프와 보드로 분배'],
'금속 탐지기':['탐지 코일, 발진 회로','약 58kHz 사각파','ESP32: 시간 측정, 변화량 계산','PWM, 디지털 출력','부저, LED','USB 5V, 보드의 레귤레이터로 3.3V'],
'기어 감속 윈치':['크랭크 (반지름 55mm)','회전, 토크','평기어 두 단: 감속비 9','회전, 9배의 토크','드럼과 줄, 래칫','옆판 두 장, 축 세 개, 클램프로 고정한 받침목',['구동부','전달부','작업부','지지부']],
'진자시계':['추의 낙하','토크','기어열, 탈진기와 진자: 회전 속도 조절','일정한 속도의 회전','시곗바늘','벽에 고정하는 틀, 축',['구동부','전달·조절부','작업부','지지부']],
'펜 플로터':['컴퓨터의 G-code','USB 직렬 통신','제어 보드: 경로 계산, 스테핑 모터 구동','벨트 이송, 서보 신호','펜 이송부, 펜 올림 기구','12V 어댑터, 프레임과 안내봉',['입력','처리·구동','출력','전원·지지부']]};
const show=n=>{const [i,s1,p,s2,o,v]=B[n];$('bsel').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===n));
 const N=B[n][6]||['입력','처리','출력','전원'],box=(k,t)=>`<div class="bx"><b>${k}</b><span>${t}</span></div>`,ar=t=>`<div class="ar"><span>${t}</span></div>`;
 $('bview').innerHTML=box(N[0],i)+ar(s1)+box(N[1],p)+ar(s2)+box(N[2],o)+`<div class="bx pw"><b>${N[3]}</b><span>${v}</span></div>`};
$('bsel').innerHTML=Object.keys(B).map(k=>`<button>${k}</button>`).join('');
$('bsel').onclick=e=>{if(e.target.tagName==='BUTTON')show(e.target.textContent)};show('CO₂·온습도 측정기');
});
inPage('power',()=>{
// ── 전류 합계 ──
const L=[['ESP32 (무선 사용)',379,100,1],['CO₂ 센서 SCD41',205,15,1],['OLED 화면',25,15,1],['LED',5,5,3],['D급 앰프와 스피커',500,80,0],['소형 DC 모터',800,300,0]];
const tb=$('ptab').querySelector('tbody');
tb.innerHTML=L.map(([n,m,a,q],i)=>`<tr><td><label for="q${i}">${n}</label></td><td>${m}mA</td><td>${a}mA</td><td><input type="number" id="q${i}" min="0" max="20" value="${q}" style="width:76px"></td></tr>`).join('');
const pow=()=>{let m=0,a=0;L.forEach((l,i)=>{const q=num('q'+i);m+=l[1]*q;a+=l[2]*q});const need=m*1.3/1000,s=[.5,1,2,3].find(x=>x>=need);
 $('pmax').textContent=`최대 ${m.toLocaleString()}mA, 평균 ${a.toLocaleString()}mA`;
 $('psay').textContent=!m?'부품의 개수를 입력하세요.':`최대 전류에 1.3배 여유를 두면 ${need.toFixed(2)}A입니다. `+(s?`5V ${s}A 이상의 전원을 고릅니다.`:'3A를 넘으므로 전원을 나누거나 전압을 높이는 구성을 검토합니다.')};
tb.oninput=pow;pow();
// ── 레귤레이터 발열 ──
const reg=()=>{const vi=+$('rvi').value,vo=+$('rvo').value,i=+$('ri').value/1000,th=num('rth'),d=vi-vo;$('rvio').textContent=vi+'V';$('rio').textContent=i*1000+'mA';
 if(d<1.3){$('rout').textContent=`전압 차이 ${d.toFixed(1)}V`;$('rsay').textContent='AMS1117 같은 레귤레이터의 드롭아웃 전압은 약 1.3V입니다. 입력 전압을 높이거나 드롭아웃 전압이 낮은 LDO를 고르세요.';return}
 const p=d*i,t=40+p*th;$('rout').textContent=`발열 ${p.toFixed(2)}W, 접합 온도 약 ${Math.round(t)}°C`;
 $('rsay').textContent=t>125?'최대 접합 온도 125°C를 넘습니다. 입력 전압을 낮추거나 스위칭 레귤레이터를 쓰세요.':t>100?'정격 안이지만 여유가 작습니다. 방열 면적을 넓히거나 전압 차이를 줄이세요.':'접합 온도에 25°C 이상 여유가 있습니다.'};
['rvi','rvo','ri','rth'].forEach(i=>$(i).oninput=reg);reg();
// ── 건전지 사용 시간 ──
const bat=()=>{const per=Math.max(num('bp'),.01),t=Math.min(num('bt'),per),s=num('bs')/1000,w=num('ba')*t/per,avg=s+w,h=avg?num('bc')*.7/avg:0,d=h/24;
 $('bout').textContent=avg?`평균 ${avg<1?+(avg*1000).toPrecision(3)+'µA':+avg.toPrecision(3)+'mA'}, 약 ${d<2?Math.round(h)+'시간':d<730?Math.round(d)+'일':(d/365).toFixed(1)+'년'}`:'전류를 입력하세요.';
 $('bsay').textContent=!avg?'':(w>s?`동작 구간이 평균 전류의 ${Math.round(w/avg*100)}%입니다. 동작 시간을 줄이거나 반복 주기를 늘리는 방법이 효과적입니다.`:`대기 전류가 평균 전류의 ${Math.round(s/avg*100)}%입니다. 대기 전류가 작은 부품을 고르거나 쓰지 않는 부품의 전원을 차단하는 방법이 효과적입니다.`)+(d>1825?' 5년을 넘으면 자기 방전의 영향이 커서 계산대로 유지되기 어렵습니다.':'')};
['bc','bs','ba','bt','bp'].forEach(i=>$(i).oninput=bat);bat();
});
inPage('tolerance',()=>{
// ── 공차 ──
const tol=()=>{const r=$('tr').value/100,c=$('tc').value/100,lo=440/((1+r)*(1+c)),hi=440/((1-r)*(1-c)),X=f=>40+(f-320)/(600-320)*480;
 $('tsvg').innerHTML=`<path d="M40 120H520" stroke="var(--line)" stroke-width="3"/>`+[350,400,450,500,550].map(f=>`<path d="M${X(f)} 113v14" stroke="var(--soft)" stroke-width="2"/><text x="${X(f)}" y="150" text-anchor="middle" font-size="15" fill="var(--soft)">${f}Hz</text>`).join('')
  +`<rect x="${X(lo)}" y="84" width="${X(hi)-X(lo)}" height="36" fill="var(--red)" opacity=".3"/><path d="M${X(lo)} 76v44M${X(hi)} 76v44" stroke="var(--red)" stroke-width="3"/><path d="M${X(440)} 62v58" stroke="var(--ink)" stroke-width="4"/><text x="${X(440)}" y="50" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)">설계값 440Hz</text>`;
 $('tout').textContent=`${Math.round(lo)}~${Math.round(hi)}Hz`;const up=12*Math.log2(hi/440),dn=12*Math.log2(440/lo);
 $('tsay').textContent=`설계값보다 최대 ${((1-lo/440)*100).toFixed(1)}% 낮거나 ${((hi/440-1)*100).toFixed(1)}% 높습니다. 음높이로는 반음의 ${Math.max(up,dn).toFixed(1)}배까지 벗어나므로 `+(Math.max(up,dn)>.1?'악기로 쓰려면 조율용 가변저항이 필요합니다.':'조율 없이도 차이가 작습니다.')};
$('tr').onchange=$('tc').onchange=tol;tol();
});
inPage('simulation',()=>{
// ── 시뮬레이션 결과 ── 금속 탐지기의 spice.json을 읽는다. 결과와 합격 기준은 tools/spice-check.mjs에 있다
const sim=J=>{const NOM={C1:47e-9,C2:47e-9,R1:1e3,R2:1e5,R3:100,R4:1e4,R5:4700,R6:220e3},rng=(k,m,d)=>spiceValue(J,`${k}@range ${m} ${d}`,document.documentElement.lang==='en'?'–':'~');
 // 조건의 이름은 바꾼 값에서 만든다. 같은 비율로 바꾼 부품은 묶는다
 const name=s=>{const l=[],by={};if(s.hFE)l.push(`증폭도 ${s.hFE}`);if(s.L1)l.push(`코일 ${Math.round(s.L1*1e6)}µH`);if(s.RL)l.push(`코일 저항 ${s.RL}Ω`);if('T'in s)l.push(`온도 ${s.T}°C`);if(s.V)l.push(`전원 ${s.V.toFixed(1)}V`);
  for(const k in NOM)if(k in s){const p=Math.round((s[k]/NOM[k]-1)*100);(by[(p>0?'+':'−')+Math.abs(p)+'%']??=[]).push(k)}
  for(const p in by)l.push(by[p].join('·')+' '+p);const t=l.join(', ');return t?t[0].toUpperCase()+t.slice(1):'기준 조건 (모든 부품이 표시값)'};
 const opt=l=>l.map(c=>`<option value="${c.id}">${name(c.set)}</option>`).join('');
 $('scase').innerHTML=`<optgroup label="정상 범위의 조건">${opt(J.cases.filter(c=>!c.limit))}</optgroup><optgroup label="한계를 찾는 조건">${opt(J.cases.filter(c=>c.limit))}</optgroup>`;
 const show=()=>{const c=J.cases.find(c=>c.id===$('scase').value),x=c.x,V=c.set.V||3.3,hi=V*.75,lo=V*.25,
   R=[['발진 주파수','40~80kHz',x.f?(x.f/1e3).toFixed(1)+'kHz':'발진하지 않음',x.f>4e4&&x.f<8e4,rng('f',1e-3,1)+'kHz'],
   ['7열의 평균 전압','1.2~2.3V',x.col_avg.toFixed(2)+'V',x.col_avg>1.2&&x.col_avg<2.3,rng('col_avg',1,2)+'V'],
   ['사각파의 HIGH',`${+hi.toFixed(3)}V 이상`,x.sig_max.toFixed(2)+'V',x.sig_max>hi,rng('sig_max',1,2)+'V'],
   ['사각파의 LOW',`${+lo.toFixed(3)}V 이하`,x.sig_min.toFixed(2)+'V',x.sig_min<lo,rng('sig_min',1,2)+'V'],
   ['베이스 역전압','6V 이하',x.veb.toFixed(2)+'V',x.veb<6,rng('veb',1,2)+'V']],bad=R.filter(r=>!r[3]).length;
  $('srow').innerHTML=R.map(([n,k,v,ok,a])=>`<tr><td>${n}</td><td data-l="합격 기준">${k}</td><td data-l="고른 조건">${v}</td><td data-l="판정">${ok?'합격':'<strong style="color:var(--red)">불합격</strong>'}</td><td data-l="정상 범위의 조건 22개">${a}</td></tr>`).join('');
  $('sout').textContent=bad?`불합격 ${bad}개`:'모든 기준 합격';
  $('ssay').textContent=!x.f?'발진이 멈춰 사각파도 나오지 않습니다. 7열의 평균 전압은 기준 안에 있습니다.':`7열의 전압은 ${x.col_min.toFixed(2)}~${x.col_max.toFixed(2)}V 사이에서 변합니다.`};
 $('scase').onchange=show;show();
 // 코일의 저항에 따른 7열 전압의 범위
 const X=v=>90+v/3.5*430,B=['nominal','coil10','coil15','coil40'].map(i=>J.cases.find(c=>c.id===i)),T=(x,y,a,t,b)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="16" fill="var(--${b?'ink':'soft'})" stroke="var(--board)" stroke-width="6" paint-order="stroke"${b?' font-weight="700"':''}>${t}</text>`;
 $('ssvg').innerHTML=T(16,26,'start','코일 저항과 7열의 전압',1)+[0,1,2,3].map(v=>`<path d="M${X(v)} 44V226" stroke="var(--line)" stroke-width="2"/>`+T(X(v),250,'middle',v+'V')).join('')
  +B.map((c,i)=>{const x=c.x,y=52+i*44,a=X(x.col_min),w=X(x.col_max)-a;return T(76,y+21,'end',(c.set.RL||2)+'Ω',1)+`<rect x="${a}" y="${y}" width="${Math.max(w,4)}" height="30" fill="var(--red)"${x.f?' opacity=".35"':''}/>`+(x.f?`<path d="M${a} ${y}v30M${a+w} ${y}v30" stroke="var(--red)" stroke-width="3"/><path d="M${X(x.col_avg)} ${y}v30" stroke="var(--ink)" stroke-width="3"/>`:T(a+16,y+21,'start','발진하지 않음'))}).join('')};
fetch('../metal-detector/spice.json').then(r=>{if(!r.ok)throw Error('spice.json '+r.status);return r.json()}).then(sim).catch(e=>{$('sout').textContent='계산 결과를 읽지 못했습니다.';throw e});
});
inPage('review',()=>{
// ── 회로도 검토 목록 ──
const C=[['기구',['움직이는 범위 전체에서 부품끼리 부딪히지 않는다.','축과 구멍의 끼워맞춤을 용도에 맞게 정했다.','볼트와 렌치가 들어갈 공간이 있고 조립 순서대로 끼울 수 있다.','나사가 진동으로 풀리지 않게 너트 두 개나 풀림 방지 너트를 썼다.','최대 하중에서 응력과 처짐을 계산했고 안전율을 만족한다.','작동 하중과 자체 무게로 넘어지지 않는다.']],
['전원',['모든 IC의 전원 핀 옆에 100nF 바이패스 커패시터가 있다.','전류가 급변하는 부품(무선 모듈, 앰프, 모터) 근처에 100µF 이상의 커패시터가 있다.','모든 부품의 전원 전압이 권장 동작 조건 안에 있다.','전원 입구에 퓨즈나 전류 제한 장치가 있다.','서로 신호를 주고받는 블록의 GND가 연결되어 있다.']],
['신호',['HIGH와 LOW 레벨, 최대 입력 전압을 연결마다 확인했다.','사용하지 않는 입력 핀을 데이터시트의 지시대로 처리했다.','I2C 선에 풀업 저항이 있고, 모듈의 풀업까지 합친 병렬 저항값을 확인했다.','버튼과 게이트에 풀업이나 풀다운 저항이 있다.','프로그램 업로드와 부팅에 쓰는 핀을 다른 용도와 겹치지 않게 배정했다.']],
['보호와 정격',['LED마다 전류 제한 저항이 있다.','모터, 릴레이와 나란히 환류 다이오드가 있고 방향이 맞다.','저항의 소비 전력이 정격의 절반 이하다.','전해 커패시터의 내압과 극성을 확인했다.']],
['제작',['데이터시트의 핀 번호와 회로도의 핀 번호를 한 번 더 비교했다.','부품표의 모든 항목을 실제로 구입할 수 있다.','측정할 지점과 예상 전압을 회로도에 표시했다.']]];
const KEY='design-review';let done={};try{done=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const all=C.flatMap(([,l])=>l);
$('chk').innerHTML='<div class="cols">'+C.map(([h,l])=>`<fieldset><legend>${h}</legend>${l.map(t=>`<label><input type="checkbox" data-t="${t}" ${done[t]?'checked':''}><span>${t}</span></label>`).join('')}</fieldset>`).join('')+'</div>';
const cnt=()=>$('chkn').textContent=`${all.length}개 항목 중 ${all.filter(t=>done[t]).length}개 확인`;cnt();
$('chk').onchange=e=>{done[e.target.dataset.t]=e.target.checked;try{localStorage.setItem(KEY,JSON.stringify(done))}catch{}cnt()};
});
inPage('strength',()=>{
// ── 구동 토크, 외팔보 ──
const drive=()=>{const F=num('tm')*9.81,r=num('tq')/1000,i=Math.max(1,num('ti')),e=Math.max(.05,num('te')/100),sf=Math.max(1,num('ts')),T=F*r/(i*e)*sf,n=r?num('tv')/1000/r/(2*Math.PI)*60*i:0,P=F*num('tv')/1000/e;
 $('tr1').textContent=`토크 ${(T*100).toFixed(1)}N·cm, ${Math.round(n)}rpm`;$('tr2').textContent=`출력축에는 ${(F*r*100).toFixed(1)}N·cm가 걸립니다. 모터가 내는 기계적 출력은 약 ${P.toFixed(2)}W입니다(안전율 제외). 모터의 특성표에서 이 회전수일 때의 토크가 계산값보다 큰 제품을 고릅니다.`};
['tm','tq','ti','te','tv','ts'].forEach(i=>$(i).oninput=drive);drive();
const MT=[['PLA (3D 프린트)',3500,50],['PETG (3D 프린트)',2100,45],['자작 합판',9000,40],['아크릴',3000,65],['알루미늄 6061-T6',69000,275],['연강',205000,250]];
$('bm').innerHTML=MT.map((m,i)=>`<option value="${i}">${m[0]}: E ${m[1]/1000}GPa, 강도 ${m[2]}MPa</option>`).join('');
const beam=()=>{const L=num('bl'),b=Math.max(.1,num('bw')),h=Math.max(.1,num('bh')),F=num('bf'),[,E,S]=MT[$('bm').value],s=6*F*L/(b*h*h),d=4*F*L**3/(E*b*h**3),k=s?S/s:Infinity;
 $('br1').textContent=`응력 ${s.toFixed(1)}MPa, 처짐 ${d<.1?d.toFixed(3):d.toFixed(2)}mm`;$('br2').textContent=!s?'힘을 입력하세요.':`안전율은 ${k.toFixed(1)}입니다. `+(k<1?'파손됩니다. 두께를 늘리거나 길이를 줄이세요.':k<3?'여유가 작습니다. 충격이나 반복 하중이 있으면 두께를 늘리세요.':'강도에는 여유가 있습니다.')+(d>L/100?` 처짐이 길이의 ${(d/L*100).toFixed(1)}%로 커서 위치 정밀도가 필요한 부품에는 맞지 않습니다.`:'')};
['bl','bw','bh','bf','bm'].forEach(i=>$(i).oninput=beam);beam();
});
}
