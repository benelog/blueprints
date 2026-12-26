// 회로도(SCH)와 배선도(WIR)의 데이터와 그림. 선은 꼭짓점의 목록이고, 같은 꼭짓점을 지나는 선끼리만 연결된 것으로 본다.
// 핀의 이름이 두 그림에서 같으므로 netsOf()로 연결 관계를 비교할 수 있다.
const UL=['PWMA','AIN2','AIN1','STBY','BIN1','BIN2','PWMB','GND'],UR=['VM','VCC','GND2','AO1','AO2','BO2','BO1','GND3'],MP=['1','2','G','V','A','B'];
const PWMOF={PWMA:'D9',AIN2:'D8',AIN1:'D7',STBY:'D6',BIN1:'D11',BIN2:'D12',PWMB:'D10'}; // 드라이버의 입력과 Uno의 핀
const MNET={'M1.A':'D2','M2.A':'D3','M1.B':'D4','M2.B':'D5'};
const SCH=(()=>{const pin={},w=[],net=[];
  // 전원과 전압 측정
  Object.assign(pin,{'BT.+':[70,130],'BT.-':[70,210],'SW.1':[110,60],'SW.2':[180,60],'F1.1':[215,60],'F1.2':[285,60],'C1.+':[330,120],'C1.-':[330,200],'C2.1':[445,120],'C2.2':[445,200],'R1.1':[520,90],'R1.2':[520,150],'R2.1':[520,180],'R2.2':[520,240],'C3.1':[600,190],'C3.2':[600,240]});
  w.push([[70,130],[70,60],[110,60]],[[180,60],[215,60]],[[285,60],[330,60],[445,60],[520,60],[560,60]],[[330,60],[330,120]],[[445,60],[445,120]],[[520,60],[520,90]],[[520,150],[520,165],[520,180]],[[520,165],[600,165],[640,165]],[[600,165],[600,190]],
    [[70,210],[70,270],[330,270],[445,270],[520,270],[600,270]],[[330,200],[330,270]],[[445,200],[445,270]],[[520,240],[520,270]],[[600,240],[600,270]],[[70,270],[70,285]]);
  net.push([560,60,'VM','r'],[640,165,'A0','r'],[70,285,'GND']);
  // Uno와 드라이버
  const L=[['VIN',400],['5V',435],['GND',470],['A0',520],['A1',555],['A4',590],['A5',625]],R=[...UL.slice(0,7).map((n,i)=>[PWMOF[n],400+i*35]),['D2',670],['D3',700],['D4',730],['D5',760]];
  L.forEach(([n,y])=>{pin['UN.'+n]=[380,y];if(n==='GND'){w.push([[380,y],[350,y],[350,y+8]]);net.push([350,y+8,'GND'])}else{w.push([[380,y],[350,y]]);net.push([350,y,{VIN:'VM',A1:'START',A4:'SDA',A5:'SCL'}[n]||n,'l'])}});
  R.forEach(([n,y],i)=>{pin['UN.'+n]=[570,y];if(i>6){w.push([[570,y],[600,y]]);net.push([600,y,n,'r'])}});
  UL.forEach((n,i)=>{pin['U1.'+n]=[710,400+i*35];if(i<7)w.push([[570,400+i*35],[710,400+i*35]])});w.push([[710,645],[685,645],[685,660]]);net.push([685,660,'GND']);
  UR.forEach((n,i)=>pin['U1.'+n]=[880,400+i*35]);w.push([[880,400],[905,400]],[[880,435],[905,435]],[[880,470],[925,470],[925,478]],[[880,645],[925,645],[925,660]]);net.push([905,400,'VM','r'],[905,435,'5V','r'],[925,478,'GND'],[925,660,'GND']);
  // 모터와 인코더. 1은 빨강, 2는 검정, G는 초록, V는 파랑, A는 노랑, B는 흰색 선
  [['M2',330,['AO2','AO1']],['M1',560,['BO2','BO1']]].forEach(([m,y])=>MP.forEach((p,i)=>pin[m+'.'+p]=[1060,y+i*34]));
  w.push([[880,540],[990,540],[990,330],[1060,330]],[[880,505],[972,505],[972,364],[1060,364]],[[880,575],[990,575],[990,560],[1060,560]],[[880,610],[1005,610],[1005,594],[1060,594]]);
  for(const[m,y]of[['M2',330],['M1',560]]){w.push([[1060,y+68],[1010,y+68],[1010,y+69]],[[1060,y+102],[1042,y+102]],[[1060,y+136],[1042,y+136]],[[1060,y+170],[1042,y+170]]);net.push([1010,y+69,'GND'],[1042,y+102,'5V','l'],[1042,y+136,MNET[m+'.A'],'l'],[1042,y+170,MNET[m+'.B'],'l'])}
  // 관성 측정 장치와 시작 버튼
  Object.assign(pin,{'IM.VIN':[140,395],'IM.GND':[140,425],'IM.SDA':[140,480],'IM.SCL':[140,512],'S1.1':[110,620],'S1.2':[180,620]});
  w.push([[140,395],[165,395]],[[140,425],[185,425],[185,432]],[[140,480],[165,480]],[[140,512],[165,512]],[[110,620],[90,620]],[[180,620],[210,620],[210,632]]);net.push([165,395,'5V','r'],[185,432,'GND'],[165,480,'SDA','r'],[165,512,'SCL','r'],[90,620,'START','l'],[210,632,'GND']);
  return{pin,w,net,L,R}})();

// ── 배선도 ── 위에서 본 그림이고 위쪽이 로봇의 앞이다. Uno는 실제로 구동 기판의 위쪽 판에 있다
const PCB=(c,r)=>[340+(c-1)*25,110+(r-1)*25],UH={},US=128; // US: Uno를 그리는 가로 위치
['GND4','D13','D12','D11','D10','D9','D8'].forEach((n,i)=>UH[n]=[US+352+i*26,700]);['D7','D6','D5','D4','D3','D2','D1','D0'].forEach((n,i)=>UH[n]=[US+548+i*26,700]);
['NC','REF','RST','3V3','5V','GND','GND1','VIN'].forEach((n,i)=>UH[n]=[US+392+i*26,880]);['A0','A1','A2','A3','A4','A5'].forEach((n,i)=>UH[n]=[US+626+i*26,880]);
const WIR=(()=>{const pin={},tr=[],w=[],hole={},top=[];
  // 구동 기판의 구멍. U1의 앞줄은 왼쪽부터 GND, BO1, BO2, AO2, AO1, GND, VCC, VM이다
  ['GND3','BO1','BO2','AO2','AO1','GND2','VCC','VM'].forEach((n,i)=>hole['U1.'+n]=[8+i,8]);['GND','PWMB','BIN2','BIN1','STBY','AIN1','AIN2','PWMA'].forEach((n,i)=>hole['U1.'+n]=[8+i,14]);
  ['B','A','V','G','2','1'].forEach((p,i)=>hole['M1.'+p]=[2+i,3]);['1','2','G','V','A','B'].forEach((p,i)=>hole['M2.'+p]=[16+i,3]);
  Object.assign(hole,{'C1.+':[16,9],'C1.-':[18,9],'C2.1':[16,14],'C2.2':[18,14],'F1.2':[20,10],'F1.1':[22,10],'R1.1':[20,13],'R1.2':[24,13],'R2.1':[24,15],'R2.2':[20,15],'C3.1':[24,16],'C3.2':[22,16]});
  const t=(n,...p)=>tr.push({n,p}); // 아랫면의 땜납 선
  t('5V',[4,3],[4,1],[22,1]);t('5V',[4,1],[3,1]);t('5V',[19,3],[19,1]);t('5V',[14,1],[14,2]);t('5V',[14,7],[14,8]);
  t('GND',[5,3],[5,8],[8,8],[8,14],[8,17],[22,17],[22,16]);t('GND',[3,8],[5,8]);t('GND',[18,3],[18,9],[18,14],[18,17]);t('GND',[20,15],[20,17]);
  t('M',[7,3],[7,4],[10,4],[10,8]);t('M',[6,3],[6,5],[9,5],[9,8]);t('M',[16,3],[16,4],[11,4],[11,8]);t('M',[17,3],[17,5],[12,5],[12,8]);
  t('S',[2,3],[2,5]);t('S',[3,3],[3,5]);t('S',[20,3],[20,5]);t('S',[21,3],[21,5]);for(let c=9;c<=15;c++)t('S',[c,14],[c,16]);
  t('VM',[15,8],[16,8],[16,9],[16,12],[16,14]);t('VM',[20,8],[20,10],[20,12],[20,13]);t('BAT',[22,10],[22,8]);t('S',[24,13],[24,14],[24,15],[24,16]);t('S',[24,14],[23,14]);
  top.push({c:'#c8201c',p:[[14,2],[14,7]]},{c:'#e08a1a',p:[[16,12],[20,12]]}); // 윗면의 점퍼선
  for(const k in hole)pin[k]=PCB(...hole[k]);
  Object.assign(pin,{'BT.+':[1110,250],'BT.-':[1110,300],'SW.1':[1088,185],'SW.2':[1028,185],'S1.1':[110,810],'S1.2':[110,750],'IM.VIN':[196,300],'IM.GND':[196,335],'IM.SCL':[196,370],'IM.SDA':[196,405]});
  for(const n of['VIN','GND','5V','A0','A1','A4','A5','D2','D3','D4','D5','D6','D7','D8','D9','D10','D11','D12'])pin['UN.'+n]=UH[n];
  const red='#c8201c',blk='light-dark(#17160f,#c9c5b2)',o='#e08a1a',col=['#1550a8','#1d9a55','#8a4fb5','#c9860a','#1f7a86','#b5566b','#5b6b7a'],add=(c,...p)=>w.push({c,p}),mc=['#c8201c',blk,'#1d9a55','#1550a8','#d9b400','light-dark(#a9a591,#efece0)'];
  // 모터의 여섯 가닥 전선: 커넥터를 핀 헤더에 바로 끼운다
  MP.forEach((p,i)=>{const a=pin['M1.'+p],b=pin['M2.'+p],y=28+i*9;pin['M1.'+p]=[200,y];pin['M2.'+p]=[1040,y];add(mc[i],[200,y],[a[0],y],a);add(mc[i],[1040,y],[b[0],y],b)});
  // 제어 신호: 16번 줄에서 Uno의 디지털 핀으로
  ['PWMB','BIN2','BIN1','STBY','AIN1','AIN2','PWMA'].forEach((n,i)=>{const a=PCB(9+i,16),b=UH[PWMOF[n]],y=[576,592,584,650,642,634,626][i];add(col[i],a,[a[0],y],[b[0],y],b)});
  // 인코더 신호
  {const a=PCB(2,5),b=PCB(3,5),c=PCB(20,5),d=PCB(21,5);add('#b98a00',b,[b[0],b[1]+13],[304,b[1]+13],[304,610],[UH.D2[0],610],UH.D2);add('#8b8b86',a,[292,a[1]],[292,618],[UH.D4[0],618],UH.D4);
   add('#b98a00',c,[c[0],c[1]+13],[944,c[1]+13],[944,602],[UH.D3[0],602],UH.D3);add('#8b8b86',d,[956,d[1]],[956,594],[UH.D5[0],594],UH.D5)}
  // 전원과 전압 측정
  {const v=PCB(20,8),f=PCB(22,1),g=PCB(19,17),a=PCB(23,14);add(red,f,[996,f[1]],[996,930],[UH['5V'][0],930],UH['5V']);add(o,v,[v[0],v[1]-12],[984,v[1]-12],[984,918],[UH.VIN[0],918],UH.VIN);
   add('#5b6b7a',a,[972,a[1]],[972,906],[UH.A0[0],906],UH.A0);add(blk,g,[g[0],562],[1008,562],[1008,942],[UH.GND[0],942],UH.GND)}
  add(o,PCB(22,8),[1028,285],[1028,185]);add(red,[1088,185],[1100,185],[1100,250],[1110,250]);{const g=PCB(17,17);add(blk,g,[g[0],550],[1090,550],[1090,300],[1110,300])}
  // 관성 측정 장치와 버튼
  {const v=PCB(3,1),g=PCB(3,8);add(red,v,[232,v[1]],[232,300],[196,300]);add(blk,g,[250,g[1]],[250,335],[196,335]);add('#1f7a86',[196,370],[262,370],[262,966],[UH.A5[0],966],UH.A5);add('#8a4fb5',[196,405],[250,405],[250,978],[UH.A4[0],978],UH.A4)}
  add('#7a5230',[110,810],[238,810],[238,954],[UH.A1[0],954],UH.A1);add(blk,[110,750],[274,750],[274,664],[UH.GND4[0],664],UH.GND4);
  return{pin,tr,w,hole,top}})();

// 연결 관계: 핀 이름의 묶음을 정렬한 문자열로 돌려준다
function netsOf(which){
  const P={},f=a=>P[a]===undefined?(P[a]=a):P[a]===a?a:(P[a]=f(P[a])),u=(a,b)=>{P[f(a)]=f(b)},k=p=>p.map(v=>Math.round(v*10)/10).join(),X=which==='sch'?SCH:WIR;
  for(const n in X.pin)u('pin:'+n,k(X.pin[n]));
  if(which==='sch'){SCH.w.forEach(l=>l.slice(1).forEach((p,i)=>u(k(l[i]),k(p))));SCH.net.forEach(([x,y,n])=>u(k([x,y]),'net:'+n))}
  else{WIR.w.forEach(({p})=>u(k(p[0]),k(p[p.length-1])));WIR.top.forEach(({p})=>u(k(PCB(...p[0])),k(PCB(...p[1]))));for(const n in WIR.hole)if(!/^M/.test(n))u('pin:'+n,k(PCB(...WIR.hole[n])));
    // 땜납 선은 지나가는 모든 구멍을 잇는다
    const pass={};WIR.tr.forEach(({p},id)=>p.slice(1).forEach((q,i)=>{const[a,b]=p[i],n=Math.max(Math.abs(q[0]-a),Math.abs(q[1]-b));for(let j=0;j<=n;j++){const h=k(PCB(a+(q[0]-a)*j/n,b+(q[1]-b)*j/n));u('tr:'+id,h)}}));u(k(UH.GND1),k(UH.GND));u(k(UH.GND4),k(UH.GND))}
  for(const a of['GND2','GND3'])u('pin:U1.'+a,'pin:U1.GND');           // 모듈 안에서 이어진 GND
  const G={};for(const n in X.pin)(G[f('pin:'+n)]??=[]).push(n);return Object.values(G).map(g=>g.sort().join(' ')).sort();
}

const circuitArt=(()=>{
  const I='stroke="var(--ink)" stroke-width="2.4" fill="none" stroke-linejoin="round"',t=(x,y,s,a='start',z=15,w=400,c='--ink')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="var(${c})">${s}</text>`,ft=(x,y,s,z,c,a='middle',r=0)=>`<text ${r?`transform="translate(${x} ${y}) rotate(${r})"`:`x="${x}" y="${y}"`} text-anchor="${a}" font-size="${z}" font-weight="700" fill="${c}">${s}</text>`,p=d=>`<path ${I} d="${d}"/>`;
  const g=(ref,n,s)=>`<g data-ref="${ref}" tabindex="0" role="button" aria-label="${n}">${s}</g>`,bx=(x,y,w,h,f='var(--panel)',r=4,q='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="var(--ink)" stroke-width="2" ${q}/>`,path=(q,c='var(--ink)',w=2.4)=>`<path d="M${q.map(a=>a.join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const P=SCH.pin,resV=(n,v,ref)=>{const[x,y]=P[n+'.1'];return g(ref,n+' 저항',bx(x-8,y+8,16,44,'var(--board)',0)+p(`M${x} ${y}v8M${x} ${y+52}v8`)+t(x+14,y+26,n,'start',15,700)+t(x+14,y+44,v,'start',14,400,'--soft'))};
  const capV=(ref,n,v,pol)=>{const[x,y]=P[n+(pol?'.+':'.1')],h=P[n+(pol?'.-':'.2')][1]-y,m=y+h/2;return g(ref,n+' 콘덴서',p(`M${x} ${y}V${m-5}M${x-14} ${m-5}h28M${x-14} ${m+5}h28M${x} ${m+5}V${y+h}`)+(pol?t(x-20,m-10,'+','middle',16,700):'')+t(x+18,m-1,n,'start',15,700)+t(x+18,m+17,v,'start',14,400,'--soft'))};
  const sw2=(ref,n,a,b,push)=>g(ref,n,p(push?`M${a[0]} ${a[1]}h16M${b[0]-16} ${b[1]}h16M${a[0]+12} ${a[1]-14}h${b[0]-a[0]-24}M${(a[0]+b[0])/2} ${a[1]-14}v-12`:`M${a[0]} ${a[1]}h14M${a[0]+18} ${a[1]-2}l34-16M${b[0]-14} ${b[1]}h14`)+`<circle cx="${a[0]+17}" cy="${a[1]}" r="4" fill="var(--board)" stroke="var(--ink)" stroke-width="2"/><circle cx="${b[0]-17}" cy="${b[1]}" r="4" fill="var(--board)" stroke="var(--ink)" stroke-width="2"/>`);
  const nm=n=>n[0]==='G'?'GND':n;
  const sch=()=>{let s='';
    s+=g('BH','전지 9.6V',p('M70 130V148M50 148h40M58 156h24M50 172h40M58 180h24M70 180V210')+`<path d="M70 156V172" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 3"/>`+t(98,158,'BT','start',15,700)+t(98,176,'AA NiMH 8개','start',14,400,'--soft')+t(98,194,'9.6V','start',14,400,'--soft')+t(40,142,'+','start',17,700));
    s+=sw2('SW','전원 스위치',P['SW.1'],P['SW.2'])+t(145,34,'SW','middle',15,700);
    s+=g('F1','F1 PTC 퓨즈',p('M215 60H227M273 60H285')+bx(227,51,46,18,'var(--board)',0)+p('M221 76L233 76L267 44')+t(250,36,'F1','middle',15,700)+t(250,96,'PTC 2.5A','middle',14,400,'--soft'));
    s+=capV('C1','C1','470µF 16V',1)+capV('C2','C2','0.1µF')+capV('C2','C3','0.1µF')+resV('R1','20kΩ','R1')+resV('R2','10kΩ','R1');
    s+=g('UN','Arduino Uno',bx(380,370,190,425)+t(470,735,'Arduino','middle',17,700)+t(470,757,'Uno R3','middle',17,700)+SCH.L.map(([n,y])=>t(390,y+5,n)).join('')+SCH.R.map(([n,y])=>t(560,y+5,n,'end')).join(''));
    s+=g('U1','모터 드라이버',bx(710,370,170,320)+t(795,680,'U1 TB6612FNG','middle',16,700)+UL.map((n,i)=>t(720,405+i*35,n)).join('')+UR.map((n,i)=>t(870,405+i*35,nm(n),'end')).join(''));
    for(const[m,y,k]of[['M2',330,'오른쪽 모터'],['M1',560,'왼쪽 모터']])s+=g('MT',k,bx(1060,y-20,150,210)+['1 빨강','2 검정','GND 초록','Vcc 파랑','A 노랑','B 흰색'].map((n,i)=>t(1070,y+5+i*34,n)).join('')+t(1200,y+66,m,'end',18,700)+t(1200,y+5,k,'end',14,400,'--soft')+t(1200,y+133,'인코더','end',14,400,'--soft'));
    s+=g('IM','관성 측정 장치',bx(20,372,120,165)+[['VIN',395],['GND',425],['SDA',480],['SCL',512]].map(([n,y])=>t(130,y+5,n,'end')).join('')+t(30,400,'IM','start',17,700)+t(30,456,'MPU-6050','start',14,400,'--soft'));
    s+=sw2('S1','시작 버튼',P['S1.1'],P['S1.2'],1)+t(145,646,'S1','middle',15,700);
    // 세 선 이상이 만나는 곳에 점을 찍는다
    const n={};SCH.w.forEach(l=>{s+=path(l);l.forEach((q,i)=>n[q]=(n[q]||0)+(i&&i<l.length-1?2:1))});for(const k in n)if(n[k]>2){const[x,y]=k.split(',');s+=`<circle cx="${x}" cy="${y}" r="4.6" fill="var(--ink)"/>`}
    for(const[x,y,k,d]of SCH.net){if(k==='GND')s+=p(`M${x} ${y}v6M${x-13} ${y+6}h26M${x-8} ${y+12}h16M${x-3} ${y+18}h6`);else{const w=k.length*9.5+14,h=d==='l'?-1:1,c=k==='5V'||k==='VM'?'--red':'--blue';s+=`<path d="M${x} ${y}l${8*h}-12h${w*h}v24h${-w*h}z" fill="var(--board)" stroke="var(${c})" stroke-width="1.8"/>`+t(x+h*(9+w/2),y+5,k,'middle',14.5,700,c)}}
    return`<svg viewBox="0 14 1230 800" style="min-width:980px;max-height:none" role="group" aria-label="밸런싱 로봇 회로도">${s}</svg>`};
  const H=WIR.hole,hp=n=>PCB(...H[n]);
  // 구동 기판. solder가 참이면 아랫면의 땜납 선을 진하게, 부품을 흐리게 그린다
  const board=solder=>{let s='';const A=PCB(1,1),Z=PCB(24,18),TC={'5V':'#c8201c',GND:'light-dark(#55524a,#a8a493)',VM:'#e08a1a',BAT:'#e08a1a'};
    s+=g('PC','구동 기판',bx(A[0]-28,A[1]-25,Z[0]-A[0]+56,Z[1]-A[1]+50,'light-dark(#e4c88f,#5a4a28)',6));
    for(let c=1;c<=24;c++)for(let r=1;r<=18;r++){const[x,y]=PCB(c,r);s+=`<circle cx="${x}" cy="${y}" r="3" fill="light-dark(#8d8976,#0f0e0a)"/>`}
    WIR.tr.forEach(({n,p:q})=>s+=path(q.map(a=>PCB(...a)),TC[n]||(n==='M'?'light-dark(#3a6fc4,#7fb0ff)':'light-dark(#8f959b,#d5d8da)'),solder?9:7));
    D.pcb.hole.forEach((_,i)=>{const[x,y]=PCB(...[[1,1],[24,1],[1,18],[24,18]][i]);s+=`<circle cx="${x}" cy="${y}" r="15" fill="#c3c6c8" stroke="#17160f" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7" fill="#7b7f83"/>`});
    const op=solder?' opacity=".55"':'';let q='';
    {const a=PCB(8,8),b=PCB(15,14);q+=g('U1','모터 드라이버',`<rect x="${a[0]-14}" y="${a[1]-22}" width="${b[0]-a[0]+28}" height="${b[1]-a[1]+44}" rx="5" fill="#a3231c" fill-opacity="${solder?.35:.93}" stroke="#17160f" stroke-width="2"/>`+(solder?'':`<rect x="${(a[0]+b[0])/2-36}" y="${(a[1]+b[1])/2-15}" width="72" height="30" fill="#17160f"/>`+ft((a[0]+b[0])/2,(a[1]+b[1])/2+5,'TB6612',12,'#fff')+['GND','BO1','BO2','AO2','AO1','GND','VCC','VM'].map((n,i)=>ft(a[0]+i*25+4,a[1]+10,n,11.5,'#fff','start',90)).join('')+['GND','PWMB','BIN2','BIN1','STBY','AIN1','AIN2','PWMA'].map((n,i)=>ft(a[0]+i*25+4,b[1]-10,n,11.5,'#fff','start',-90)).join(''))+[8,14].map(r=>Array.from({length:8},(_,i)=>{const[x,y]=PCB(8+i,r);return`<circle cx="${x}" cy="${y}" r="5" fill="#e9c400"/>`}).join('')).join(''))}
    for(const[m,c0,L]of[['M1',2,['B','A','V','G','2','1']],['M2',16,['1','2','G','V','A','B']]]){const[x,y]=PCB(c0,3);q+=g('CN',m+' 커넥터',`<rect x="${x-12}" y="${y-12}" width="149" height="24" rx="3" fill="#22211a"/>`+L.map((n,i)=>`<circle cx="${x+i*25}" cy="${y}" r="5" fill="#e9c400"/>`+(solder?'':ft(x+i*25,y+29,n,13,'#17160f'))).join(''))}
    const res=(n,ref)=>{const a=hp(n+'.1'),b=hp(n+'.2'),l=Math.min(a[0],b[0]);return g(ref,n,`<path d="M${a}L${b}" stroke="#8b8b86" stroke-width="3"/><rect x="${l+18}" y="${a[1]-9}" width="64" height="18" rx="7" fill="#ecd3a0" stroke="#a58548"/>`+ft(l+50,a[1]+5,n,12.5,'#17160f'))},cap=n=>{const a=hp(n+'.1'),b=hp(n+'.2'),x=Math.min(a[0],b[0]);return g('C2',n,`<path d="M${a}L${b}" stroke="#8b8b86" stroke-width="3"/><rect x="${x+8}" y="${a[1]-9}" width="34" height="18" rx="8" fill="#d9801c" stroke="#17160f"/>`+ft(x+25,a[1]+5,n,12,'#17160f'))};
    q+=res('R1','R1')+res('R2','R1')+cap('C2')+cap('C3');
    {const a=hp('C1.+'),b=hp('C1.-'),x=(a[0]+b[0])/2;q+=g('C1','C1',`<circle cx="${x}" cy="${a[1]}" r="34" fill="#1550a8" fill-opacity="${solder?.6:1}" stroke="#0b2f66" stroke-width="2"/><path d="M${x+22} ${a[1]-26}A34 34 0 0 1 ${x+22} ${a[1]+26}Z" fill="#dfe8f5"/>`+ft(x-5,a[1]+5,'C1',14,'#fff')+ft(x-24,a[1]-6,'+',16,'#fff'))}
    {const a=hp('F1.2'),b=hp('F1.1');q+=g('F1','F1',`<rect x="${a[0]-16}" y="${a[1]-11}" width="${b[0]-a[0]+32}" height="22" rx="4" fill="#e0b020" stroke="#17160f"/>`+ft((a[0]+b[0])/2,a[1]+5,'F1',13,'#17160f'))}
    s+=`<g${op}>${q}</g>`;WIR.top.forEach(({c,p:q})=>{const a=q.map(h=>PCB(...h));s+=path(a,'var(--board)',8)+path(a,c,4)+a.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`).join('')});return s};
  // 땜납 선만 보는 그림: 구멍의 열과 줄 번호를 붙인다
  const map=()=>{let s=board(1);for(let c=1;c<=24;c++)s+=t(PCB(c,1)[0],78,c,'middle',12.5,400,'--soft');for(let r=1;r<=18;r++)s+=t(302,PCB(1,r)[1]+4,r,'end',12.5,400,'--soft');
    const pad=(c,r,n,a,dx,dy)=>{const[x,y]=PCB(c,r);s+=`<circle cx="${x}" cy="${y}" r="6.5" fill="#fff" stroke="#17160f" stroke-width="2"/>`+(n?`<text x="${x+dx}" y="${y+dy}" text-anchor="${a}" font-size="13" font-weight="700" fill="#17160f" style="paint-order:stroke" stroke="#ffffffcc" stroke-width="4">${n}</text>`:'')};
    ['10','12','11','6','7','8','9'].forEach((n,i)=>pad(9+i,16,n,'middle',0,22));pad(2,5,'4','middle',0,22);pad(3,5,'2','middle',0,22);pad(20,5,'3','middle',0,22);pad(21,5,'5','middle',0,22);pad(3,1,'IM VIN','start',10,-8);pad(3,8,'IM GND','end',14,22);pad(22,1,'5V','middle',0,-10);pad(20,8,'VIN','middle',0,-10);pad(22,8,'SW','middle',0,-10);pad(23,14,'A0','middle',-4,-10);pad(19,17,'GND','start',4,24);pad(17,17,'BT −','middle',0,24);
    return`<svg viewBox="270 60 690 510" style="min-width:680px;max-height:none" role="group" aria-label="구동 기판의 부품 자리와 아랫면 땜납 선">${s}</svg>`};
  const wir=()=>{let s='';const wire=l=>l.map(({c,p:q})=>path(q,'var(--board)',7)+path(q,c,3.6)+[q[0],q[q.length-1]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.6" fill="${c}" stroke="var(--board)" stroke-width="1.5"/>`).join('')).join('');
    s+=board(0);s+=ft(425,492,'구동 기판',15,'light-dark(#17160f,#f4f1e2)');
    for(const[m,x,k,q]of[['M1',30,'왼쪽 모터',1],['M2',1040,'오른쪽 모터',0]])s+=g('MT',k,bx(x,16,170,72,'#c3c6c8',8)+ft(x+(q?62:112),44,m,17,'#17160f')+ft(x+(q?62:112),66,k,14,'#17160f')+['1','2','G','V','A','B'].map((n,i)=>ft(x+(q?150:20),33+i*9,n,9,'#17160f')).join(''));
    s+=g('IM','관성 측정 장치',bx(20,262,176,170,'light-dark(#b9dde0,#1d3c40)',8)+t(34,290,'IM','start',18,700)+t(34,312,'MPU-6050','start',14,400,'--soft')+['VIN','GND','SCL','SDA'].map((n,i)=>t(184,305+i*35,n,'end',14)).join('')+t(34,398,'X 화살표: 앞','start',13,400,'--soft')+t(34,417,'Y 화살표: 왼쪽','start',13,400,'--soft'));
    s+=g('UN','Arduino Uno',bx(US+300,672,480,236,'light-dark(#b9dde0,#1d3c40)',8)+`<rect x="${US+272}" y="700" width="76" height="66" rx="3" fill="#c3c6c8" stroke="#17160f"/>`+ft(US+310,738,'USB',14,'#17160f')+`<rect x="${US+340}" y="688" width="182" height="24" fill="#22211a"/><rect x="${US+536}" y="688" width="206" height="24" fill="#22211a"/><rect x="${US+380}" y="868" width="206" height="24" fill="#22211a"/><rect x="${US+614}" y="868" width="154" height="24" fill="#22211a"/>`+t(US+560,800,'Arduino Uno R3 (가운데 판)','middle',18,700));
    for(const n in UH){const[x,y]=UH[n],top=y<800;s+=`<circle cx="${x}" cy="${y}" r="4" fill="#8d8976"/>`+`<text transform="translate(${top?x+5:x+4} ${top?722:862}) rotate(-90)" text-anchor="${top?'end':'start'}" font-size="13" fill="var(--ink)">${n.replace(/^D(?=\d)/,'').replace(/^GND\d/,'GND')}</text>`}
    s+=g('BH','전지',bx(1110,220,110,110,'#22211a',6)+ft(1172,262,'AA 8개',15,'#fff')+ft(1172,284,'NiMH',14,'#fff')+ft(1172,306,'9.6V',15,'#fff')+ft(1126,256,'+',18,'#ff9d92')+ft(1126,306,'−',18,'#fff'));
    s+=g('S1','시작 버튼',bx(40,735,70,90,'#3a382f',6)+`<circle cx="75" cy="780" r="22" fill="#c8201c"/>`+ft(75,785,'S1',14,'#fff')+t(40,846,'시작 버튼','start',14,400,'--soft'));
    s+=g('WR','배선',wire(WIR.w));s+=g('SW','전원 스위치',bx(1028,168,60,34,'#5b6b7a',5)+ft(1058,190,'SW',14,'#fff')+t(1058,220,'전원','middle',13,400,'--soft'));
    return`<svg viewBox="10 6 1220 986" style="min-width:980px;max-height:none" role="group" aria-label="밸런싱 로봇 배선도">${s}</svg>`};
  return{sch,wir,map};
})();
