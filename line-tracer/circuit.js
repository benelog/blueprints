// 회로도(SCH)와 배선도(WIR)의 데이터와 그림. 선은 꼭짓점의 목록이고, 같은 꼭짓점을 지나는 선끼리만 연결된 것으로 본다.
// 핀의 이름이 두 그림에서 같으므로 netsOf()로 연결 관계를 비교할 수 있다.
const SENS=['A4','A3','A2','A1','A0'];                    // 로봇의 왼쪽부터
const SCH=(()=>{const pin={},w=[],net=[],bus5=[[40,70]],busG=[[40,300]];
  SENS.forEach((a,i)=>{const x=60+i*190,q='Q'+(i+1),r='R'+(i+1),k='R'+(i+6),l=x+30,t=x+120;bus5.push([l,70],[t,70]);busG.push([l,300],[t,300]);
    Object.assign(pin,{[r+'.1']:[l,90],[r+'.2']:[l,150],[q+'.A']:[l,172],[q+'.K']:[l,250],[k+'.1']:[t,90],[k+'.2']:[t,150],[q+'.C']:[t,185],[q+'.E']:[t,250]});
    w.push([[l,70],[l,90]],[[l,150],[l,172]],[[l,250],[l,300]],[[t,70],[t,90]],[[t,150],[t,165],[t,185]],[[t,165],[t+22,165]],[[t,250],[t,300]]);net.push([t+22,165,a,'r'])});
  w.push(bus5,busG);net.push([40,70,'5V'],[40,300,'GND']);
  // 전원
  Object.assign(pin,{'BT.+':[70,520],'BT.-':[70,600],'F1.1':[100,440],'F1.2':[170,440],'SW.1':[200,440],'SW.2':[270,440],'C1.+':[320,510],'C1.-':[320,590]});
  w.push([[70,520],[70,440],[100,440]],[[170,440],[200,440]],[[270,440],[320,440],[350,440]],[[320,440],[320,510]],[[320,590],[320,650]],[[70,600],[70,650]]);net.push([350,440,'VBAT','r'],[70,650,'GND'],[320,650,'GND']);
  // Uno와 드라이버
  const L=[['VIN',470],['5V',510],['GND',550],...SENS.map((a,i)=>[a,610+i*32])],R=[['D9',470],['D8',505],['D7',540],['D6',575],['D11',610],['D12',645],['D10',680],['D2',750]],UL=['PWMA','AIN2','AIN1','STBY','BIN1','BIN2','PWMB','GND'],UR=['VM','VCC','GND2','AO1','AO2','BO2','BO1','GND3'];
  L.forEach(([n,y])=>{pin['UN.'+n]=[450,y];if(n==='GND'){w.push([[450,y],[420,y],[420,y+12]]);net.push([420,y+12,'GND'])}else if(n==='5V'){w.push([[450,y],[400,y]]);net.push([400,y,'5V','l'])}else{w.push([[450,y],[420,y]]);net.push([420,y,n==='VIN'?'VBAT':n,'l'])}});
  R.forEach(([n,y])=>pin['UN.'+n]=[650,y]);UL.forEach((n,i)=>{pin['U1.'+n]=[800,470+i*35];if(i<7)w.push([[650,470+i*35],[800,470+i*35]])});w.push([[800,715],[770,715],[770,735]]);net.push([770,735,'GND']);
  UR.forEach((n,i)=>pin['U1.'+n]=[980,470+i*35]);w.push([[980,470],[1000,470]],[[980,505],[1000,505]],[[980,540],[1020,540],[1020,548]],[[980,715],[1020,715],[1020,735]]);net.push([1000,470,'VBAT','r'],[1000,505,'5V','r'],[1020,548,'GND'],[1020,735,'GND']);
  Object.assign(pin,{'M1.1':[1150,515],'M1.2':[1150,585],'C2.1':[1210,515],'C2.2':[1210,585],'M2.2':[1150,680],'M2.1':[1150,750],'C3.1':[1210,680],'C3.2':[1210,750],'S1.1':[690,820],'S1.2':[760,820]});
  w.push([[980,575],[1070,575],[1070,490],[1150,490],[1210,490],[1210,515]],[[1150,490],[1150,515]],[[980,610],[1150,610],[1210,610],[1210,585]],[[1150,610],[1150,585]],
    [[980,645],[1150,645],[1210,645],[1210,680]],[[1150,645],[1150,680]],[[980,680],[1070,680],[1070,780],[1150,780],[1210,780],[1210,750]],[[1150,780],[1150,750]],[[650,750],[670,750],[670,820],[690,820]],[[760,820],[800,820],[800,832]]);net.push([800,832,'GND']);
  return{pin,w,net,L,R,UL,UR}})();

// ── 배선도 ── 위에서 본 그림이고 위쪽이 로봇의 앞이다
const PCB=(c,r)=>[262+(c-1)*26,62+(r-1)*26],BB=(h)=>{const m=h.match(/^([a-j])(\d+)$/);return[440+(m[2]-1)*27,{a:702,b:726,c:750,d:774,e:798,f:846,g:870,h:894,i:918,j:942}[m[1]]]},UH={};
['A5','A4','A3','A2','A1','A0'].forEach((n,i)=>UH[n]=[440+i*26,400]);['VIN','GND','GND1','5V','3V3','RST','REF','NC'].forEach((n,i)=>UH[n]=[622+i*26,400]);
[0,1,2,3,4,5,6,7].forEach(i=>UH['D'+i]=[440+i*26,560]);[8,9,10,11,12,13].forEach(i=>UH['D'+i]=[654+(i-8)*26,560]);UH.GND4=[810,560];
const WIR=(()=>{const pin={},tr=[],w=[],hole={},C=[6,10,14,18,22];
  // 센서 기판: 핀의 구멍과 아랫면의 땜납 선
  C.forEach((c,i)=>{const q='Q'+(i+1),r='R'+(i+1),k='R'+(i+6);Object.assign(hole,{[q+'.K']:[c,2],[q+'.A']:[c+1,2],[q+'.E']:[c,4],[q+'.C']:[c+1,4],[r+'.1']:[c+2,1],[r+'.2']:[c+2,2],[k+'.1']:[c+3,1],[k+'.2']:[c+3,5]});
    tr.push({n:'GND',p:[[c,2],[c,3],[c,4],[c,5],[c,6]]},{n:'A',p:[[c+1,2],[c+2,2]]},{n:'S',p:[[c+1,4],[c+1,5],[c+2,5],[c+3,5]]})});
  const row=(r,a,b)=>Array.from({length:b-a+1},(_,i)=>[a+i,r]);tr.push({n:'5V',p:row(1,8,26)},{n:'GND',p:row(6,6,25)});
  for(const k in hole)pin[k]=PCB(...hole[k]);
  const T=['PWMA','AIN2','AIN1','STBY','BIN1','BIN2','PWMB','GND'],U=['VM','VCC','GND2','AO1','AO2','BO2','BO1','GND3'];T.forEach((n,i)=>pin['U1.'+n]=BB('c'+(i+1)));U.forEach((n,i)=>pin['U1.'+n]=BB('g'+(i+1)));
  Object.assign(pin,{'C1.+':BB('f10'),'C1.-':BB('f12'),'S1.1':BB('e13'),'S1.2':BB('e15'),'BT.+':[200,1010],'BT.-':[200,1060],'F1.1':[70,890],'F1.2':[70,820],'SW.1':[150,820],'SW.2':[150,890],'M1.1':[190,650],'M1.2':[190,700],'C2.1':[190,650],'C2.2':[190,700],'M2.1':[1050,650],'M2.2':[1050,700],'C3.2':[1050,650],'C3.1':[1050,700]});
  for(const n of['VIN','GND','5V',...SENS,'D2','D6','D7','D8','D9','D10','D11','D12'])pin['UN.'+n]=UH[n];
  const red='#c8201c',blk='light-dark(#17160f,#c9c5b2)',o='#e08a1a',col=['#1550a8','#1d9a55','#8a4fb5','#c9860a','#1f7a86'];
  const add=(c,...p)=>w.push({c,p});
  C.forEach((c,i)=>{const a=PCB(c+2,5),b=UH[SENS[i]],y=250+i*20;add(col[i],a,[a[0],y],[b[0],y],b)});
  {const a=PCB(26,1),b=BB('j2');add(red,a,[1000,a[1]],[1000,356],[330,356],[330,1000],[b[0],1000],b)}
  {const a=PCB(25,6);add(blk,a,[a[0],340],[UH.GND1[0],340],UH.GND1)}
  add(red,UH['5V'],[UH['5V'][0],470],[380,470],[380,970],[BB('i2')[0]-13,970],[BB('i2')[0]-13,918],BB('i2'));
  add(o,UH.VIN,[UH.VIN[0],458],[355,458],[355,985],[BB('h10')[0]-13,985],[BB('h10')[0]-13,894],BB('h10'));
  add(blk,UH.GND,[UH.GND[0],482],[405,482],[405,1015],[BB('h12')[0]+13,1015],[BB('h12')[0]+13,894],BB('h12'));
  add(o,BB('j1'),[BB('j1')[0],955],[BB('j10')[0],955],BB('j10'));add(blk,BB('i3'),[BB('i3')[0],930],[BB('i12')[0],930],BB('i12'));
  [['D9','a1',624],['D8','a2',612],['D7','a3',600],['D6','a4',588],['D11','a5',648],['D12','a6',660],['D10','a7',636]].forEach(([d,h,y],i)=>add([...col,'#b5566b','#5b6b7a'][i],UH[d],[UH[d][0],y],[BB(h)[0],y],BB(h)));
  add('#7a5230',UH.D2,[UH.D2[0],580],[850,580],[850,672],[BB('a13')[0],672],BB('a13'));add(blk,BB('a8'),[BB('a8')[0],688],[BB('a15')[0],688],BB('a15'));
  add(red,[200,1010],[220,1010],[220,930],[70,930],[70,890]);add(red,[70,820],[70,780],[150,780],[150,820]);add(red,[150,890],[150,910],[315,910],[315,1040],[BB('i10')[0]+13,1040],[BB('i10')[0]+13,918],BB('i10'));
  add(blk,[200,1060],[BB('j12')[0],1060],BB('j12'));
  add('#1550a8',[190,650],[262,650],[262,1085],[BB('j4')[0],1085],BB('j4'));add('#1d9a55',[190,700],[244,700],[244,1100],[BB('j5')[0],1100],BB('j5'));
  add('#1550a8',[1050,650],[990,650],[990,1085],[BB('j7')[0],1085],BB('j7'));add('#1d9a55',[1050,700],[1010,700],[1010,1100],[BB('j6')[0],1100],BB('j6'));
  return{pin,tr,w,hole,C}})();

// 연결 관계: 핀 이름의 묶음을 정렬한 문자열로 돌려준다
function netsOf(which){
  const P={},f=a=>P[a]===undefined?(P[a]=a):P[a]===a?a:(P[a]=f(P[a])),u=(a,b)=>{P[f(a)]=f(b)},k=p=>p.map(v=>Math.round(v*10)/10).join(),X=which==='sch'?SCH:WIR;
  for(const n in X.pin)u('pin:'+n,k(X.pin[n]));
  if(which==='sch'){SCH.w.forEach(l=>l.slice(1).forEach((p,i)=>u(k(l[i]),k(p))));SCH.net.forEach(([x,y,n])=>u(k([x,y]),'net:'+n))}
  else{WIR.w.forEach(({p})=>u(k(p[0]),k(p[p.length-1])));WIR.tr.forEach(({p})=>p.slice(1).forEach((q,i)=>u(k(PCB(...p[i])),k(PCB(...q)))));
    for(let c=1;c<=17;c++)for(const s of['abcde','fghij'])for(const r of s)u(k(BB(r+c)),k(BB(s[0]+c)));for(const g of['GND1','GND4'])u(k(UH[g]),k(UH.GND))}
  for(const a of['GND2','GND3'])u('pin:U1.'+a,'pin:U1.GND');           // 모듈 안에서 이어진 GND
  const G={};for(const n in X.pin)(G[f('pin:'+n)]??=[]).push(n);return Object.values(G).map(g=>g.sort().join(' ')).sort();
}

const circuitArt=(()=>{
  const I='stroke="var(--ink)" stroke-width="2.4" fill="none" stroke-linejoin="round"',t=(x,y,s,a='start',z=15,w=400,c='--ink')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="var(${c})">${s}</text>`,p=d=>`<path ${I} d="${d}"/>`;
  const g=(ref,n,s)=>`<g data-ref="${ref}" tabindex="0" role="button" aria-label="${n}">${s}</g>`,bx=(x,y,w,h,f='var(--panel)',r=4,q='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="var(--ink)" stroke-width="2" ${q}/>`,path=(q,c='var(--ink)',w=2.4)=>`<path d="M${q.map(a=>a.join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const P=SCH.pin,resV=(n,v,side=1)=>{const[x,y]=P[n+'.1'];return g('RS',n+' 저항',bx(x-8,y+8,16,44,'var(--board)',0)+p(`M${x} ${y}v8M${x} ${y+52}v8`)+t(x+14*side,y+26,n,side>0?'start':'end',15,700)+t(x+14*side,y+44,v,side>0?'start':'end',14,400,'--soft'))};
  const capV=(ref,n,v,pol,side=1)=>{const[x,y]=P[n+(pol?'.+':'.1')],h=P[n+(pol?'.-':'.2')][1]-y,m=y+h/2;return g(ref,n+' 콘덴서',p(`M${x} ${y}V${m-5}M${x-14} ${m-5}h28M${x-14} ${m+5}h28M${x} ${m+5}V${y+h}`)+(pol?t(x-24*side,m-10,'+','middle',16,700):'')+t(x+18*side,m-1,n,side>0?'start':'end',15,700)+t(x+18*side,m+17,v,side>0?'start':'end',14,400,'--soft'))};
  const sch=()=>{let s='';
    SENS.forEach((a,i)=>{const n=i+1,[l,y]=P[`Q${n}.A`],x=P[`Q${n}.C`][0];s+=resV('R'+n,'330Ω')+resV('R'+(n+5),'10kΩ')+g('QS','Q'+n+' 반사형 센서',`<rect x="${l-22}" y="176" width="${x-l+34}" height="72" fill="var(--panel)" stroke="var(--soft)" stroke-dasharray="6 4"/>`+p(`M${l} ${y}V198M${l-13} 198h26l-13 22zM${l-13} 220h26M${l} 220V250`)+p(`M${x-20} 196V236M${x-20} 208L${x} 194V185M${x-20} 224L${x} 238V250`)+`<path d="M${x} 238l-12-2 6-9z" fill="var(--ink)"/>`+p(`M${l+20} 204l22 0m-7-5l7 5l-7 5M${l+20} 218l22 0m-7-5l7 5l-7 5`)+t(l-24,268,'Q'+n,'end',15,700))});
    s+=g('BH','건전지 7.2V',p('M70 520V538M50 538h40M58 546h24M50 562h40M58 570h24M70 570V600')+`<path d="M70 546V562" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 3"/>`+t(98,550,'BT','start',15,700)+t(98,568,'AA 6개','start',14,400,'--soft')+t(98,586,'7.2V','start',14,400,'--soft')+t(40,532,'+','start',17,700));
    s+=g('WR','F1 PTC 퓨즈',p('M100 440H112M158 440H170')+bx(112,431,46,18,'var(--board)',0)+p('M106 456L118 456L152 424')+t(135,416,'F1','middle',15,700)+t(135,476,'PTC 1.85A','middle',14,400,'--soft'));
    s+=g('SW','전원 스위치',p('M200 440H214M218 438L252 422M256 440H270')+`<circle cx="216" cy="440" r="4" fill="var(--board)" stroke="var(--ink)" stroke-width="2"/><circle cx="254" cy="440" r="4" fill="var(--board)" stroke="var(--ink)" stroke-width="2"/>`+t(235,412,'SW','middle',15,700));
    s+=capV('C1','C1','470µF 16V',1,-1);
    s+=g('UN','Arduino Uno',bx(450,430,200,370)+t(550,780,'Arduino Uno R3','middle',17,700)+SCH.L.map(([n,y])=>t(460,y+5,n)).join('')+SCH.R.map(([n,y])=>t(640,y+5,n,'end')).join(''));
    s+=g('U1','모터 드라이버',bx(800,430,180,330)+t(890,746,'U1 TB6612FNG','middle',17,700)+SCH.UL.map((n,i)=>t(810,475+i*35,n)).join('')+SCH.UR.map((n,i)=>t(970,475+i*35,n.replace(/\d$/,m=>n[0]==='G'?'':m),'end')).join(''));
    for(const[n,x,y,k]of[['M1',1150,550,'왼쪽'],['M2',1150,715,'오른쪽']])s+=g('MT',k+' 모터',`<circle cx="${x}" cy="${y}" r="25" fill="var(--panel)" stroke="var(--ink)" stroke-width="2.4"/>`+p(`M${x} ${y-35}v10M${x} ${y+25}v10`)+t(x,y+6,'M','middle',18,700)+t(x-34,y-4,n,'end',15,700)+t(x-34,y+14,k,'end',14,400,'--soft'));
    s+=g('WR','C2',capV('WR','C2','').replace(/^<g[^>]*>|<\/g>$/g,''))+g('WR','C3',capV('WR','C3','').replace(/^<g[^>]*>|<\/g>$/g,''))+t(1196,632,'C2, C3: 0.1µF','middle',14,400,'--soft');
    s+=g('S1','누름 버튼',p('M690 820H706M744 820H760M702 806H748M725 806V792')+`<circle cx="708" cy="820" r="4" fill="var(--board)" stroke="var(--ink)" stroke-width="2"/><circle cx="742" cy="820" r="4" fill="var(--board)" stroke="var(--ink)" stroke-width="2"/>`+t(725,846,'S1','middle',15,700));
    // 세 선 이상이 만나는 곳에 점을 찍는다
    const n={};SCH.w.forEach(l=>{s+=path(l);l.forEach((q,i)=>n[q]=(n[q]||0)+(i&&i<l.length-1?2:1))});for(const k in n)if(n[k]>2){const[x,y]=k.split(',');s+=`<circle cx="${x}" cy="${y}" r="4.6" fill="var(--ink)"/>`}
    for(const[x,y,k,d]of SCH.net){if(k==='GND')s+=p(`M${x} ${y}v6M${x-13} ${y+6}h26M${x-8} ${y+12}h16M${x-3} ${y+18}h6`);else if(k==='5V'&&!d)s+=p(`M${x} ${y}v-14M${x-7} ${y-7}l7-8l7 8`)+t(x,y-21,'5V','middle',15,700,'--red');else{const w=k.length*9.5+14,h=d==='l'?-1:1,c=k==='5V'||k==='VBAT'?'--red':'--blue';s+=`<path d="M${x} ${y}l${8*h}-12h${w*h}v24h${-w*h}z" fill="var(--board)" stroke="var(${c})" stroke-width="1.8"/>`+t(x+h*(9+w/2),y+5,k,'middle',14.5,700,c)}}
    return`<svg viewBox="0 20 1250 850" style="min-width:980px;max-height:none" role="group" aria-label="라인 트레이서 회로도">${s}</svg>`};
  const wir=()=>{let s='';const ho=([x,y],r=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="light-dark(#8d8976,#0f0e0a)"/>`,A=PCB(1,1),Z=PCB(28,6);
    s+=t(20,48,'로봇의 앞쪽 ↑','start',17,700)+g('PC','센서 기판',bx(A[0]-26,A[1]-26,Z[0]-A[0]+52,Z[1]-A[1]+52,'light-dark(#e4c88f,#5a4a28)',6)+t(A[0]-34,A[1]+30,'센서 기판','end',16,700)+t(A[0]-34,A[1]+52,'위에서 본 모습','end',14,400,'--soft'));
    for(let c=1;c<=28;c++)for(let r=1;r<=6;r++)s+=ho(PCB(c,r));
    WIR.tr.forEach(({n,p:q})=>s+=path(q.map(a=>PCB(...a)),{'5V':'#c8201c',GND:'light-dark(#55524a,#a8a493)'}[n]||'light-dark(#9aa0a6,#d5d8da)',8));
    WIR.C.forEach((c,i)=>{const a=PCB(c,2),b=PCB(c+1,4),n=i+1,r1=PCB(c+2,1),k1=PCB(c+3,1),k2=PCB(c+3,5);
      s+=g('QS','Q'+n,`<rect x="${a[0]-15}" y="${(a[1]+b[1])/2-52}" width="${b[0]-a[0]+30}" height="104" rx="4" fill="light-dark(#22211a22,#00000055)" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="5 4"/>`+t((a[0]+b[0])/2,PCB(c,3)[1]+6,'Q'+n,'middle',14,700))
       +g('RS','R'+n,`<path d="M${r1}V${PCB(1,2)[1]}" stroke="#8b8b86" stroke-width="3"/><circle cx="${r1[0]}" cy="${r1[1]+3}" r="9" fill="#ecd3a0" stroke="#a58548"/><text x="${r1[0]}" y="${r1[1]+7}" text-anchor="middle" font-size="11" font-weight="700" fill="#17160f">${n}</text>`)
       +g('RS','R'+(n+5),`<path d="M${k1}V${k2[1]}" stroke="#8b8b86" stroke-width="3"/><rect x="${k1[0]-8}" y="${k1[1]+22}" width="16" height="60" rx="6" fill="#ecd3a0" stroke="#a58548"/><text transform="translate(${k1[0]+4} ${k1[1]+52}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700" fill="#17160f">R${n+5}</text>`)});
    [2,27].forEach(c=>{const[x,y]=PCB(c,3);s+=g('SP','스페이서',`<circle cx="${x}" cy="${y}" r="17" fill="#c3c6c8" stroke="var(--ink)" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7" fill="#7b7f83"/>`)});
    s+=g('UN','Arduino Uno',bx(415,374,460,212,'light-dark(#b9dde0,#1d3c40)',8)+`<rect x="815" y="478" width="76" height="66" rx="3" fill="#c3c6c8" stroke="var(--ink)"/><rect x="829" y="388" width="58" height="62" rx="3" fill="#22211a"/>`+t(853,516,'USB','middle',14,700).replace('var(--ink)','#17160f')+t(600,518,'Arduino Uno R3','middle',20,700));
    s+=`<rect x="428" y="388" width="154" height="24" fill="#22211a"/><rect x="610" y="388" width="206" height="24" fill="#22211a"/><rect x="428" y="548" width="206" height="24" fill="#22211a"/><rect x="642" y="548" width="180" height="24" fill="#22211a"/>`;
    const lab={GND1:'GND',GND4:'GND'};for(const n in UH){const[x,y]=UH[n],top=y<500;s+=`<circle cx="${x}" cy="${y}" r="4" fill="#8d8976"/><text transform="translate(${top?x-6:x+4} ${top?418:542}) rotate(-90)" text-anchor="${top?'end':'start'}" font-size="12.5" fill="var(--ink)">${(lab[n]||n).replace(/^D(?=\d)/,'')}</text>`}
    s+=g('BB','브레드보드',bx(418,680,476,284,'light-dark(#efece0,#37342a)',8)+`<path d="M424 822H888" stroke="light-dark(#d6d1be,#23211a)" stroke-width="14"/>`+t(906,730,'170홀','start',14,400,'--soft')+t(906,748,'브레드보드','start',14,400,'--soft'));
    for(let c=1;c<=17;c++){for(const r of'abcdefghij')s+=ho(BB(r+c));if(c<13||c>15)s+=t(BB('a'+c)[0],827,c,'middle',12,400,'--soft')}for(const r of'abcdefghij')s+=t(427,BB(r+1)[1]+4,r,'middle',12,400,'--soft');
    {const a=BB('c1'),b=BB('g8');s+=g('U1','모터 드라이버',bx(a[0]-14,a[1]-12,b[0]-a[0]+28,b[1]-a[1]+24,'#a3231c',5)+`<rect x="${(a[0]+b[0])/2-34}" y="795" width="68" height="30" fill="#17160f"/>`+['PWMA','AIN2','AIN1','STBY','BIN1','BIN2','PWMB','GND'].map((n,i)=>{const x=a[0]+i*27;return`<circle cx="${x}" cy="${a[1]}" r="5" fill="#e9c400"/><text transform="translate(${x+4} ${a[1]+9}) rotate(90)" font-size="11" fill="#fff">${n}</text>`}).join('')+['VM','VCC','GND','AO1','AO2','BO2','BO1','GND'].map((n,i)=>{const x=a[0]+i*27;return`<circle cx="${x}" cy="${b[1]}" r="5" fill="#e9c400"/><text transform="translate(${x+4} ${b[1]-9}) rotate(-90)" font-size="11" fill="#fff">${n}</text>`}).join('')+`<text x="${(a[0]+b[0])/2}" y="814" text-anchor="middle" font-size="11" fill="#fff">TB6612</text>`)}
    for(const[n,x,k,q]of[['M1',60,'왼쪽 모터',190],['M2',1050,'오른쪽 모터',1050]]){s+=g('MT',k,bx(x,626,130,98,'#e9c400',8)+`<text x="${x+65}" y="670" text-anchor="middle" font-size="16" font-weight="700" fill="#17160f">${n}</text><text x="${x+65}" y="692" text-anchor="middle" font-size="14" fill="#17160f">${k}</text>`)+g('WR',n==='M1'?'C2':'C3',`<path d="M${q} 650V700" stroke="#8b8b86" stroke-width="3"/><rect x="${q-7}" y="661" width="14" height="28" rx="6" fill="#d9801c" stroke="var(--ink)"/>`+t(n==='M1'?196:1044,642,(n==='M1'?'C2':'C3')+' 0.1µF',n==='M1'?'start':'end',13,400,'--soft'))}
    s+=g('BH','건전지',bx(30,984,170,104,'#22211a',6)+`<text x="100" y="1030" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">AA 충전지 6개</text><text x="100" y="1056" text-anchor="middle" font-size="15" fill="#fff">7.2V</text><text x="184" y="1016" text-anchor="middle" font-size="18" font-weight="700" fill="#ff9d92">+</text><text x="184" y="1066" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">−</text>`);
    // 전선: 바탕색 테두리를 먼저 그려 겹치는 곳을 구분한다
    s+=g('WR','배선',WIR.w.map(({c,p:q})=>path(q,'var(--board)',8)+path(q,c,4)+[q[0],q[q.length-1]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="var(--board)" stroke-width="1.5"/>`).join('')).join(''));
    s+=g('WR','F1',bx(56,830,28,50,'#e0b020',6)+t(92,850,'F1','start',15,700)+t(92,868,'PTC','start',13,400,'--soft'))+g('SW','전원 스위치',bx(134,830,32,50,'#5b6b7a',4)+t(172,850,'SW','start',15,700)+t(172,868,'전원','start',13,400,'--soft'));
    {const a=BB('f10'),b=BB('f12');s+=g('C1','C1',`<circle cx="${(a[0]+b[0])/2}" cy="${a[1]+2}" r="20" fill="#1550a8" stroke="#0b2f66" stroke-width="2"/><path d="M${b[0]-12} ${a[1]-13}A20 20 0 0 1 ${b[0]-12} ${a[1]+17}Z" fill="#dfe8f5"/><text x="${(a[0]+b[0])/2-3}" y="${a[1]+7}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">C1</text>`)}
    {const a=BB('e13'),b=BB('f15');s+=g('S1','버튼',bx(a[0]-12,a[1]-10,b[0]-a[0]+24,b[1]-a[1]+20,'#3a382f',4)+`<circle cx="${(a[0]+b[0])/2}" cy="${(a[1]+b[1])/2}" r="17" fill="#c8201c"/><text x="${(a[0]+b[0])/2}" y="${(a[1]+b[1])/2+5}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">S1</text>`)}
    return`<svg viewBox="0 20 1240 1100" style="min-width:980px;max-height:none" role="group" aria-label="라인 트레이서 배선도">${s}</svg>`};
  return{sch,wir};
})();
