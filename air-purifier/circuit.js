// 풍량 조절 회로의 회로도(SCH)와 제어 기판(BRD)의 데이터와 그림.
// 두 그림의 핀 이름이 같으므로 netsOf()로 연결 관계를 비교할 수 있다. 선은 꼭짓점의 목록이고 같은 꼭짓점을 지나는 선끼리만 연결된 것으로 본다.
// 핀 이름: JK 잭, SW 스위치, F1 퓨즈, U1.1~8 타이머, RV 조절기(1=반시계 끝, 2=가운데, 3=시계 끝), J2.1~4 팬 커넥터, LD LED
const SCH={
  pin:{'JK.+':[60,250],'JK.-':[60,330],'SW.1':[95,80],'SW.2':[165,80],'F1.1':[195,80],'F1.2':[265,80],'D1.A':[290,80],'D1.K':[350,80],
    'C1.+':[385,180],'C1.-':[385,260],'C2.1':[475,180],'C2.2':[475,260],'R3.1':[555,110],'R3.2':[555,170],'LD.A':[555,195],'LD.K':[555,255],
    'U1.4':[730,160],'U1.8':[810,160],'U1.2':[680,230],'U1.6':[680,290],'U1.5':[680,370],'U1.3':[860,230],'U1.7':[860,330],'U1.1':[770,420],
    'C4.1':[660,430],'C4.2':[660,500],'RV.1':[800,600],'RV.2':[840,575],'RV.3':[880,600],'R1.1':[770,600],'R1.2':[710,600],'D2.A':[690,600],'D2.K':[640,600],
    'R2.1':[770,680],'R2.2':[710,680],'D3.K':[690,680],'D3.A':[640,680],'C3.1':[620,710],'C3.2':[620,770],'J2.2':[1060,210],'J2.3':[1060,290],'J2.4':[1060,330],'J2.1':[1060,370]},
  w:[[[60,250],[60,80],[95,80]],[[165,80],[195,80]],[[265,80],[290,80]],[[350,80],[385,80],[475,80],[555,80],[730,80],[810,80],[1020,80],[1020,210],[1060,210]],
    [[385,80],[385,180]],[[475,80],[475,180]],[[555,80],[555,110]],[[555,170],[555,195]],[[730,80],[730,160]],[[810,80],[810,160]],
    [[680,230],[620,230],[620,290],[620,600],[620,680],[620,710]],[[680,290],[620,290]],[[640,600],[620,600]],[[640,680],[620,680]],[[690,600],[710,600]],[[770,600],[800,600]],
    [[690,680],[710,680]],[[770,680],[910,680],[910,600],[880,600]],[[860,230],[960,230],[960,540],[840,540],[840,575]],[[860,330],[1060,330]],[[680,370],[660,370],[660,430]],[[1060,370],[1030,370]]],
  gnd:[[60,330],[385,260],[475,260],[555,255],[770,420],[660,500],[620,770],[1030,370]]};

// 만능기판: 부품 면(위)에서 본 [열, 줄]. tr은 아랫면의 땜납 선이고 옆 구멍으로만 이어진다. W1은 부품 면의 점퍼선
const BRD=(()=>{const row=(r,a,b)=>Array.from({length:b-a+1},(_,i)=>[a+i,r]),col=(c,a,b)=>Array.from({length:Math.abs(b-a)+1},(_,i)=>[c,a+(b>a?i:-i)]);
  const pin={'IN+':[2,3],'F1.1':[2,4],'F1.2':[4,4],'D1.A':[5,4],'D1.K':[9,4],'C1.+':[7,6],'C1.-':[7,7],'C2.1':[9,7],'C2.2':[9,9],'R3.1':[9,2],'R3.2':[6,2],'LED+':[5,2],'LED-':[5,13],'IN-':[2,13],
    'U1.1':[10,9],'U1.2':[11,9],'U1.3':[12,9],'U1.4':[13,9],'U1.5':[13,6],'U1.6':[12,6],'U1.7':[11,6],'U1.8':[10,6],'C4.1':[13,5],'C4.2':[15,5],'C3.1':[11,11],'C3.2':[11,13],
    'D2.K':[13,11],'D2.A':[16,11],'D3.A':[13,12],'D3.K':[16,12],'R1.2':[16,10],'R1.1':[19,10],'R2.2':[16,13],'R2.1':[19,13],'P1':[19,9],'P2':[15,10],'P3':[19,12],
    'J2.4':[18,4],'J2.3':[18,5],'J2.2':[18,6],'J2.1':[18,7],'W1.1':[11,4],'W1.2':[17,4]};
  const tr=[{n:'S',p:col(2,3,4)},{n:'S',p:row(4,4,5)},{n:'12V',p:[...col(9,2,7)]},{n:'12V',p:row(6,7,10)},{n:'12V',p:[...row(3,9,14),...col(14,4,9),[13,9]]},{n:'12V',p:row(6,14,18)},{n:'S',p:row(2,5,6)},
    {n:'GND',p:row(14,2,20)},{n:'GND',p:col(2,13,14)},{n:'GND',p:col(5,13,14)},{n:'GND',p:col(7,7,14)},{n:'GND',p:col(10,9,14)},{n:'GND',p:row(9,9,10)},{n:'GND',p:col(11,13,14)},{n:'GND',p:[[15,5],[15,4],...row(3,15,20),...col(20,4,14)]},{n:'GND',p:row(7,18,20)},
    {n:'T',p:[[12,6],[12,7],[12,8],[11,8],...col(11,9,11),[12,11],[13,11],[13,12]]},{n:'S',p:[[12,9],[12,10],...row(10,13,15)]},{n:'S',p:col(11,6,4)},{n:'S',p:row(4,17,18)},{n:'S',p:col(13,6,5)},
    {n:'S',p:col(16,11,10)},{n:'S',p:col(19,10,9)},{n:'S',p:col(16,12,13)},{n:'S',p:col(19,13,12)}];
  // 기판 밖의 부품. 끝점은 배선도의 좌표
  const out={'JK.+':[196,560],'JK.-':[196,600],'SW.1':[110,300],'SW.2':[110,230],'LD.A':[196,96],'LD.K':[196,126],'RV.1':[1000,430],'RV.2':[1000,470],'RV.3':[1000,510]};
  return{pin,tr,out,jump:[['W1.1','W1.2']]}})();
const BX=(c,r)=>[330+(c-1)*30,150+(r-1)*30];
const LEADS=(()=>{const p=n=>BX(...BRD.pin[n]),o=BRD.out,red='#c8201c',blk='light-dark(#17160f,#c9c5b2)';return[
  {c:red,p:[o['JK.+'],[230,560],[230,420],[60,420],[60,300],o['SW.1']]},{c:red,p:[o['SW.2'],[262,230],[262,195],[342,195],p('IN+')]},{c:blk,p:[o['JK.-'],[p('IN-')[0],600],p('IN-')]},
  {c:'#1d9a55',p:[o['LD.A'],[p('LED+')[0]+15,96],[p('LED+')[0]+15,162],p('LED+')]},{c:blk,p:[o['LD.K'],[284,126],[284,625],[p('LED-')[0],625],p('LED-')]},
  {c:'#8a4fb5',p:[p('P1'),[966,p('P1')[1]],[966,430],o['RV.1']]},{c:'#e08a1a',p:[p('P2'),[p('P2')[0],374],[944,374],[944,470],o['RV.2']]},{c:'#1550a8',p:[p('P3'),[p('P3')[0]+66,p('P3')[1]],[966,510],o['RV.3']]}]})();

// 연결 관계: 핀 이름의 묶음을 정렬한 문자열로 돌려준다. 회로도에 없는 패드와 점퍼선 이름은 뺀다
function netsOf(which){
  const P={},f=a=>P[a]===undefined?(P[a]=a):P[a]===a?a:(P[a]=f(P[a])),u=(a,b)=>{P[f(a)]=f(b)},k=q=>q.join(),pins=new Set();
  if(which==='sch'){for(const n in SCH.pin){pins.add(n);u('pin:'+n,k(SCH.pin[n]))}SCH.w.forEach(l=>l.slice(1).forEach((q,i)=>u(k(l[i]),k(q))));SCH.gnd.forEach(q=>u(k(q),'GND'))}
  else{const X=BRD,h=q=>'h'+k(q);for(const n in X.pin){u('pin:'+n,h(X.pin[n]));if(/^(U1|[RCDFJ]\d)\./.test(n))pins.add(n)}X.tr.forEach(({p})=>p.slice(1).forEach((q,i)=>u(h(p[i]),h(q))));X.jump.forEach(([a,b])=>u('pin:'+a,'pin:'+b));
    const at={};for(const n in X.pin)at[k(BX(...X.pin[n]))]='pin:'+n;for(const n in X.out){pins.add(n);at[k(X.out[n])]='pin:'+n}LEADS.forEach(({p})=>u(at[k(p[0])],at[k(p[p.length-1])]))}
  const G={};for(const n of pins)(G[f('pin:'+n)]??=[]).push(n);return Object.values(G).map(g=>g.sort().join(' ')).sort();
}

const circuitArt=(()=>{
  const I='stroke="var(--ink)" stroke-width="2.4" fill="none" stroke-linejoin="round"',t=(x,y,s,a='start',z=15,w=400,c='--ink')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="var(${c})">${s}</text>`,p=d=>`<path ${I} d="${d}"/>`;
  const g=(ref,n,s)=>`<g data-ref="${ref}" tabindex="0" role="button" aria-label="${n}">${s}</g>`,bx=(x,y,w,h,f='var(--panel)',r=4,q='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="var(--ink)" stroke-width="2" ${q}/>`,path=(q,c='var(--ink)',w=2.4)=>`<path d="M${q.map(a=>a.join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,ci=(x,y,r,f,s='var(--ink)',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const P=SCH.pin,GN=(x,y)=>p(`M${x} ${y}v8M${x-13} ${y+8}h26M${x-8} ${y+14}h16M${x-3} ${y+20}h6`);
  const val={R1:'2.2kΩ',R2:'470Ω',R3:'4.7kΩ',C1:'100µF',C2:'0.1µF',C3:'3.9nF',C4:'10nF'};
  const resH=n=>{const[a,y]=P[n+'.2'],b=P[n+'.1'][0];return g('RS',n+' 저항',bx(a+8,y-8,b-a-16,16,'var(--board)',0)+p(`M${a} ${y}h8M${b-8} ${y}h8`)+t((a+b)/2,y-34,n,'middle',15,700)+t((a+b)/2,y-16,val[n],'middle',14,400,'--soft'))};
  const cap=(n,pol)=>{const[x,y]=P[n+(pol?'.+':'.1')],h=P[n+(pol?'.-':'.2')][1]-y,m=y+h/2;return g('CP',n+' 콘덴서',p(`M${x} ${y}V${m-5}M${x-15} ${m-5}h30M${x-15} ${m+5}h30M${x} ${m+5}V${y+h}`)+(pol?t(x-20,m-10,'+','middle',16,700):'')+t(x+20,m-1,n,'start',15,700)+t(x+20,m+17,val[n],'start',14,400,'--soft'))};
  const dio=(n,v)=>{const[a,y]=P[n+'.A'],k=P[n+'.K'][0],m=(a+k)/2,s=Math.sign(k-a);return g('DD',n+' 다이오드',p(`M${a} ${y}H${m-10*s}M${m+10*s} ${y}H${k}M${m-10*s} ${y-11}v22l${20*s} -11zM${m+10*s} ${y-11}v22`)+t(m,y-34,n,'middle',15,700)+t(m,y-17,v,'middle',14,400,'--soft'))};
  const sch=()=>{let s='';
    s+=g('JK','전원 잭',bx(34,250,52,80)+t(60,285,'JK','middle',16,700)+t(60,306,'12V','middle',14)+t(92,262,'+','start',17,700)+t(92,330,'−','start',17,700));
    s+=g('SW','전원 스위치',p('M95 80H109M113 78L148 60M151 80H165')+ci(111,80,4,'var(--board)')+ci(149,80,4,'var(--board)')+t(130,48,'SW','middle',15,700));
    s+=g('F1','PTC 퓨즈',p('M195 80H207M253 80H265')+bx(207,71,46,18,'var(--board)',0)+p('M202 96L214 96L247 64')+t(230,48,'F1','middle',15,700)+t(230,116,'PTC 0.5A','middle',14,400,'--soft'));
    s+=dio('D1','1N5819')+dio('D2','1N4148')+dio('D3','1N4148')+cap('C1',1)+cap('C2')+cap('C3')+cap('C4')+resH('R1')+resH('R2');
    {const[x,y]=P['R3.1'];s+=g('RS','R3 저항',bx(x-8,y+8,16,44,'var(--board)',0)+p(`M${x} ${y}v8M${x} ${y+52}v8`)+t(x+16,y+26,'R3','start',15,700)+t(x+16,y+44,'4.7kΩ','start',14,400,'--soft'))}
    {const[x,y]=P['LD.A'];s+=g('LD','LED',p(`M${x} ${y}v18M${x-13} ${y+18}h26l-13 22zM${x-13} ${y+40}h26M${x} ${y+40}v20M${x+18} ${y+22}l12 -9M${x+18} ${y+34}l12 -9`)+t(x+36,y+34,'LD','start',15,700))}
    s+=g('U1','타이머 IC',bx(680,160,180,260)+t(770,262,'U1','middle',18,700)+t(770,284,'TLC555CP','middle',16)+[[4,730,182,'middle','RESET'],[8,810,182,'middle','VDD'],[2,690,235,'start','TRIG'],[6,690,295,'start','THRES'],[5,690,375,'start','CONT'],[3,850,235,'end','OUT'],[7,850,335,'end','DISCH'],[1,770,410,'middle','GND']].map(([n,x,y,a,k])=>t(x,y,k,a,14)).join('')
      +t(724,152,'4','end',13,400,'--soft')+t(804,152,'8','end',13,400,'--soft')+t(672,224,'2','end',13,400,'--soft')+t(672,284,'6','end',13,400,'--soft')+t(674,364,'5','end',13,400,'--soft')+t(866,224,'3','start',13,400,'--soft')+t(866,324,'7','start',13,400,'--soft')+t(790,438,'1','start',13,400,'--soft'));
    s+=g('RV','풍량 조절기',bx(808,591,64,18,'var(--board)',0)+p('M800 600h8M872 600h8M840 575v6')+'<path d="M840 591l-6-12h12z" fill="var(--ink)"/>'+t(852,632,'RV 10kΩ (B형)','middle',15,700)+t(798,592,'1','end',13,400,'--soft')+t(882,592,'3','start',13,400,'--soft')+t(832,570,'2','end',13,400,'--soft'));
    s+=g('FN','팬',bx(1060,190,150,200)+t(1070,215,'2  12V')+t(1070,295,'3  회전수')+t(1070,335,'4  PWM')+t(1070,375,'1  GND')+ci(1172,250,24,'var(--board)')+t(1172,257,'M','middle',18,700)+t(1135,176,'J2와 팬','middle',16,700))+p('M1040 290h20')+t(1034,295,'빈 단자','end',14,400,'--soft');
    const n={};SCH.w.forEach(l=>{s+=path(l);l.forEach((q,i)=>n[q]=(n[q]||0)+(i&&i<l.length-1?2:1))});for(const k in n)if(n[k]>2){const[x,y]=k.split(',');s+=`<circle cx="${x}" cy="${y}" r="4.6" fill="var(--ink)"/>`}
    for(const[x,y]of SCH.gnd)s+=GN(x,y);
    s+=t(436,70,'약 11.5V','middle',14,700,'--red')+t(608,520,'충전·방전 전압','end',14,400,'--blue')+t(968,322,'25kHz PWM','start',14,400,'--blue')+t(606,685,'방전 경로','end',14,400,'--blue')+t(606,605,'충전 경로','end',14,400,'--blue');
    return`<svg viewBox="10 26 1220 780" style="min-width:980px;max-height:none" role="group" aria-label="공기청정기 풍량 조절 회로도">${s}</svg>`};

  // 기판의 부품. m=true이면 아랫면(좌우가 뒤집힌 모습)
  const NC={'12V':'#c8201c',GND:'light-dark(#55524a,#a8a493)',T:'#1f7a86',S:'light-dark(#9aa0a6,#d5d8da)'};
  const wir=()=>{let s='';const q=n=>BX(...BRD.pin[n]),[x0,y0]=BX(1,1),[x1,y1]=BX(20,14),dk='#17160f',tx=(x,y,k,z=12,c='#fff')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="700" fill="${c}">${k}</text>`,leg=(a,b)=>`<path d="M${a}L${b}" stroke="#8b8b86" stroke-width="3.5" stroke-linecap="round"/>`;
    s+=g('PC','제어 기판',bx(x0-46,y0-38,x1-x0+92,y1-y0+76,'light-dark(#e4c88f,#5a4a28)',8)+[x0-30,x1+30].map(x=>ci(x,(y0+y1)/2,14,'var(--board)')).join(''));
    BRD.tr.forEach(({n,p:l})=>s+=path(l.map(a=>BX(...a)),NC[n],9));
    for(let c=1;c<=20;c++){for(let r=1;r<=14;r++){const[x,y]=BX(c,r);s+=`<circle cx="${x}" cy="${y}" r="3.2" fill="light-dark(#7d6a45,#0f0e0a)"/>`}s+=t(BX(c,1)[0],y0-20,c,'middle',12,400)}for(let r=1;r<=14;r++)s+=t(x0-6,BX(1,r)[1]+4,r,'end',12,400);
    const res=(n,b)=>{const[a,z]=[q(n+'.2'),q(n+'.1')],m=(a[0]+z[0])/2;return g('RS',n,leg(a,z)+`<rect x="${m-30}" y="${a[1]-10}" width="60" height="20" rx="8" fill="#ecd3a0" stroke="#a58548"/>`+b.map((c,i)=>`<rect x="${m+[-23,-14,14,22][i]}" y="${a[1]-10}" width="5" height="20" fill="${c}"/>`).join('')+tx(m+2,a[1]+5,n,13,dk))};
    s+=res('R3',['#e9c400','#8a4fb5','#c8201c','#b98a22'])+res('R1',['#c8201c','#c8201c','#c8201c','#b98a22'])+res('R2',['#e9c400','#8a4fb5','#7a4219','#b98a22']);
    const dio=(n,big)=>{const a=q(n+'.A'),k=q(n+'.K'),m=(a[0]+k[0])/2,w=big?34:22,e=Math.sign(k[0]-a[0]);return g('DD',n,leg(a,k)+`<rect x="${m-w}" y="${a[1]-(big?12:9)}" width="${2*w}" height="${big?24:18}" rx="3" fill="${big?'#232219':'#c8622b'}" stroke="#00000066"/><rect x="${m+e*(w-9)-3}" y="${a[1]-(big?12:9)}" width="6" height="${big?24:18}" fill="${big?'#e8e5d5':dk}"/>`+tx(m-e*5,a[1]+5,n,12))};
    s+=dio('D1',1)+dio('D2')+dio('D3');
    {const a=q('F1.1'),b=q('F1.2');s+=g('F1','F1',leg(a,b)+`<rect x="${a[0]+4}" y="${a[1]-12}" width="52" height="24" rx="10" fill="#e0b020" stroke="#00000066"/>`+tx((a[0]+b[0])/2,a[1]+5,'F1',12,dk))}
    {const a=q('C1.+'),b=q('C1.-'),y=(a[1]+b[1])/2;s+=g('CP','C1',`<circle cx="${a[0]}" cy="${y}" r="37" fill="#1550a8" stroke="#0b2f66" stroke-width="2"/><path d="M${a[0]-26} ${y+26}A37 37 0 0 0 ${a[0]+26} ${y+26}Z" fill="#dfe8f5"/>`+tx(a[0],y+2,'C1',15)+tx(a[0],y-18,'+',16))}
    const cv=(n,c)=>{const a=q(n+'.1'),b=q(n+'.2'),v=a[0]===b[0],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];return g('CP',n,leg(a,b)+`<rect x="${m[0]-(v?10:20)}" y="${m[1]-(v?20:10)}" width="${v?20:40}" height="${v?40:20}" rx="6" fill="${c}" stroke="#00000066"/>`+(v?`<text transform="translate(${m[0]+4} ${m[1]}) rotate(-90)" text-anchor="middle" font-size="12" font-weight="700" fill="${dk}">${n}</text>`:tx(m[0],m[1]+4,n,12,dk)))};
    s+=cv('C2','#e08a1e')+cv('C3','#6fb98f')+cv('C4','#e08a1e');
    {const a=q('U1.8'),b=q('U1.4');s+=g('U1','타이머 IC',[1,2,3,4,5,6,7,8].map(n=>{const z=q('U1.'+n);return`<rect x="${z[0]-5}" y="${z[1]-8}" width="10" height="16" fill="#a9aaa6"/>`}).join('')+`<rect x="${a[0]-12}" y="${a[1]+9}" width="${b[0]-a[0]+24}" height="${b[1]-a[1]-18}" rx="3" fill="#232219"/><path d="M${a[0]-12} ${(a[1]+b[1])/2-9}a9 9 0 0 1 0 18" fill="#77745f"/>`+ci(a[0]+2,b[1]-17,3.5,'#e8e5d5','none')+tx((a[0]+b[0])/2+6,(a[1]+b[1])/2,'U1',14)+tx((a[0]+b[0])/2+6,(a[1]+b[1])/2+16,'TLC555',11))}
    {const a=q('W1.1'),b=q('W1.2');s+=g('WR','점퍼선 W1',path([a,b],'var(--board)',9)+path([a,b],'#8a4fb5',5)+[a,b].map(z=>ci(...z,5,'#8a4fb5','var(--board)',1.5)).join('')+tx((a[0]+b[0])/2-30,a[1]-9,'W1',12,'var(--ink)'))}
    {const a=q('J2.4');s+=g('J2','팬 커넥터',`<rect x="${a[0]-14}" y="${a[1]-15}" width="28" height="120" rx="3" fill="#f4f1e2" stroke="${dk}" stroke-width="1.6"/><rect x="${a[0]-22}" y="${a[1]+15}" width="8" height="60" fill="#f4f1e2" stroke="${dk}" stroke-width="1.6"/>`+[4,3,2,1].map(n=>{const z=q('J2.'+n);return`<rect x="${z[0]-4}" y="${z[1]-4}" width="8" height="8" fill="#b98a22"/>`}).join(''))}
    // 기판 밖의 부품
    const o=BRD.out,lead=(l,c)=>path(l,'var(--board)',9)+path(l,c,4.5)+[l[0],l[l.length-1]].map(([x,y])=>ci(x,y,5.5,c,'var(--board)',1.5)).join('');
    s+=g('JK','전원 잭',bx(60,536,136,88,'#22211a',6)+tx(118,574,'JK 전원 잭',15)+tx(118,598,'12V',14)+tx(182,566,'+',18,'#ff9d92')+tx(182,606,'−',18))
      +g('SW','전원 스위치',bx(40,214,70,102,'#5b6b7a',6)+tx(75,262,'SW',16)+tx(75,282,'전원',13))
      +g('LD','LED',ci(158,111,26,'#2fae4e',dk)+tx(158,116,'LD',14)+`<path d="M182 96h14M182 126h14" stroke="#8b8b86" stroke-width="3"/>`+t(196,82,'+ 긴 다리','start',13,400,'--soft'))
      +g('RV','풍량 조절기',ci(1062,470,52,'#6b3fa0',dk)+`<path d="M1000 430h26M1000 470h12M1000 510h26" stroke="#8b8b86" stroke-width="4"/>`+tx(1066,468,'RV',17)+tx(1066,490,'10kΩ',14)+t(1120,456,'시계 방향으로','start',13,400,'--soft')+t(1120,474,'돌리면 빨라짐','start',13,400,'--soft'));
    [[4,'PWM (파랑)','#1550a8'],[3,'회전수 (초록)','#1d9a55'],[2,'12V (노랑)','#c9860a'],[1,'GND (검정)','light-dark(#17160f,#c9c5b2)']].forEach(([n,k,c],i)=>{const z=q('J2.'+n);s+=g('FN','팬 전선',path([[z[0]+14,z[1]],[1040,z[1]]],'var(--board)',8)+path([[z[0]+14,z[1]],[1040,z[1]]],c,4)+t(960,z[1]-4,n,'middle',13,700))});
    s+=g('FN','팬',bx(1040,222,150,126,'#22211a',8)+tx(1115,278,'팬',17)+tx(1115,302,'P14 Pro',14));
    s+=g('WR','배선',LEADS.map(l=>lead(l.p,l.c)).join(''));
    return`<svg viewBox="20 40 1210 610" style="min-width:980px;max-height:none" role="group" aria-label="제어 기판 배선도">${s}</svg>`};
  // 납땜면: 좌우를 뒤집고 구멍마다 부품 이름을 표시한다
  const back=()=>{const S=31,X=c=>60+(20-c)*S,Y=r=>56+(r-1)*S,at={};for(const n in BRD.pin)at[BRD.pin[n].join()]=n;let s=bx(14,22,20*S+58,14*S+30,'light-dark(#e4c88f,#5a4a28)',8);
    for(let c=1;c<=20;c++)s+=t(X(c),44,c,'middle',13,700);for(let r=1;r<=14;r++)s+=t(20*S+56,Y(r)+5,r,'middle',13,700);
    BRD.tr.forEach(({n,p:l})=>s+=path(l.map(([c,r])=>[X(c),Y(r)]),NC[n],11));
    for(let c=1;c<=20;c++)for(let r=1;r<=14;r++){const n=at[[c,r].join()];s+=n?`<circle cx="${X(c)}" cy="${Y(r)}" r="13" fill="#fff" stroke="#17160f" stroke-width="1.5"/><text x="${X(c)}" y="${Y(r)+3.6}" text-anchor="middle" font-size="${n.length>4?8.5:9.5}" font-weight="700" fill="#17160f">${n.replace('-','−').replace('LED','LD')}</text>`:`<circle cx="${X(c)}" cy="${Y(r)}" r="3" fill="light-dark(#7d6a45,#0f0e0a)"/>`}
    return`<svg viewBox="0 10 700 490" style="min-width:640px;max-height:none" role="img" aria-label="제어 기판의 납땜면">${s}</svg>`};
  return{sch,wir,back};
})();
