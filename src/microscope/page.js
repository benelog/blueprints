// 스마트폰 현미경 페이지의 도면, 조립도, 첫 화면 시뮬레이션, 계산기. 치수는 모두 data.js의 D에서 읽는다
{
drawParts(PARTS,'microscope-parts','순간접착제 또는 에폭시 접착제, 투명한 자(1mm 눈금)');
const P=D.plate,S=D.stage,H=D.holder,CUT='light-dark(#e5c88f,#6d5730)',n2=(v,k=2)=>String(+v.toFixed(k)),cap=2*D.rods[1][0];
// ── 부품 도면 ── 판은 위에서 본 그림이고 아래쪽이 앞이다
const plateS=sheet({w:198,h:192,x:-100,y:-75,k:3.6});const plate=c=>{c.rect(-P.x,P.z[0],2*P.x,P.z[1]-P.z[0],P.r);D.rods.forEach(([x,z])=>c.circle(x,z,P.hole));return c};plateS.cut('PP',1,c=>plate(c).circle(0,0,P.bore)).cut('BP',1,plate,false).cross(0,0,14);D.rods.forEach(([x,z])=>plateS.cross(x,z,8));
plateS.dimH(-P.x,P.x,102,P.z[1]).dimV(P.z[0],P.z[1],-90,-P.x).dimH(-45,45,-64,-45,'90').dimV(-45,0,60,45).dimV(0,75,60,16).dimV(75,P.z[1],24,6).dia(0,0,P.bore,-26,18,'Ø16, 스마트폰 받침판만').dia(45,-45,P.hole,24,-28,'3-Ø6.5').leader(.293*P.r-P.x,P.z[1]-.293*P.r,-64,74,'4-R'+P.r).text(0,112,'앞쪽',{w:700});
const stS=sheet({w:150,h:184,x:-79,y:-72,k:3.6});stS.cut('ST',1,c=>{c.rect(-S.x,S.z[0],2*S.x,S.z[1]-S.z[0],S.r).circle(0,0,S.light);D.rods.forEach(([x,z])=>c.circle(x,z,S.hole))}).cross(0,0,16);D.rods.forEach(([x,z])=>stS.cross(x,z,8));
stS.dimH(-S.x,S.x,97,S.z[1]).dimV(S.z[0],S.z[1],-67,-S.x).dimH(-45,45,-62,-45,'90').dimV(-45,0,52,45,'45').dimV(0,75,52,17,'75').dia(0,0,S.light,-26,20,'Ø20').dia(45,-45,S.hole,20,-28,'3-Ø7').leader(.293*S.r-S.x,S.z[1]-.293*S.r,-42,70,'4-R'+S.r).text(0,107,'앞쪽',{w:700});
// 렌즈 홀더: 축을 지나는 단면. sec(시작 y, 끝 y, 바깥 반지름, 안 반지름)
const sec=(s,y0,y1,r,ri,x=0,f=CUT)=>s.rect(x-r,-y1,r-ri,y1-y0,0,f).rect(x+ri,-y1,r-ri,y1-y0,0,f);
const lhS=sheet({w:52,h:29,x:-22,y:-10,k:11});const hold=(s,x=0)=>{sec(s,.2,1.2,H.flange,D.stop.d/2,x);sec(s,0,.2,H.flange,H.open,x);sec(s,H.seat,0,H.r,H.open,x);sec(s,H.boreY,H.seat,H.r,H.pocket,x);sec(s,H.y[0],H.boreY,H.r,H.bore,x)};hold(lhS);
lhS.center(0,-5,0,8).dimH(-12,12,-6.5,-1.2,'Ø24').dimH(-H.r,H.r,15.5,5,'Ø15.8').dimH(-H.bore,H.bore,11.5,5,'Ø10').dimH(-H.pocket,H.pocket,8,1.8,'Ø6.2').dimV(-1.2,0,-15.5,-12).dimV(0,5,-19,-H.r).dimV(.8,1.8,14.5,3.1,'1').dimV(0,.8,19,8,'0.8').dimV(-1.2,-.2,24,12,'1').leader(.75,-.8,3.2,-3.6,'조리개 Ø1.5').leader(-2.7,.4,-4,-3.4,'턱 Ø5.4');
const rtS=sheet({w:32,h:20,x:-16,y:-7,k:14});rtS.rect(-4.9,0,2.3,2.9,0,CUT).rect(2.6,0,2.3,2.9,0,CUT).line(-2.6,0,2.6,0).line(-2.6,2.9,2.6,2.9).center(0,-1.5,0,4.5).dimH(-4.9,4.9,-3,0,'Ø9.8').dimH(-2.6,2.6,7,2.9,'Ø5.2').dimV(0,2.9,10,4.9);
const K=D.knob,fkS=sheet({w:99,h:58,x:-24,y:-26,k:6}),gp=[];for(let i=0;i<160;i++){const a=i/160*TAU,r=K.r-.9*(1-Math.cos(a*K.n))/2;gp.push([Math.cos(a)*r,Math.sin(a)*r])}
fkS.poly(gp).poly(Array.from({length:6},(_,i)=>[Math.cos(i*TAU/6)*K.trap/Math.sqrt(3),Math.sin(i*TAU/6)*K.trap/Math.sqrt(3)])).circle(0,0,K.hole).cross(0,0,21).dimV(-K.trap/2,K.trap/2,-10,-3,'10.3').dimH(-K.r,K.r,25,0,'Ø36');
{const x=46;fkS.rect(x-18,-6,18-K.trap/Math.sqrt(3),5.2,0,CUT).rect(x+K.trap/Math.sqrt(3),-6,18-K.trap/Math.sqrt(3),5.2,0,CUT).rect(x-18,-.8,18-K.hole,6.8,0,CUT).rect(x+K.hole,-.8,18-K.hole,6.8,0,CUT).center(x,-9,x,9).dimV(-6,6,25,28,'12').dimV(-6,-.8,68-1,64,'5.2').dimH(x-K.hole,x+K.hole,14,6,'Ø6.6').text(x,-13,'너트 자리가 위')}
const tpl=sheet({w:194,h:92,x:-40,y:-40,k:5.6});tpl.circle(0,0,35).circle(0,0,5).cross(0,0,9).circle(56,-22,12).circle(56,-22,7).cross(56,-22,3).rect(78,-35,60,15).dia(0,0,35,16,42,'Ø70, 확산지는 구멍 없음').dia(0,0,5,10,-10,'Ø10').dia(56,-22,12,50,2,'Ø24').dia(56,-22,7,64,-4,'Ø14').dimH(78,138,-10,-20).dimV(-35,-20,146,138).text(108,-26,'높이 맞춤 패드');
tpl.text(-24,48,'조명 조리개',{an:'middle'}).text(56,-36.5,'보호 링',{an:'middle'});
drawSheets($('sheets'),[{ref:'PP',name:'스마트폰 받침판과 바닥판',mat:'합판 5mm',q:2,s:plateS,print:1,wide:1,note:'두 판의 바깥 모양과 볼트 구멍은 같습니다. 가운데의 Ø16 구멍은 스마트폰 받침판에만 뚫습니다. DXF에는 스마트폰 받침판(PP)과 바닥판(BP)이 따로 들어 있습니다.'},{ref:'ST',name:'재물대',mat:'합판 5mm',q:1,s:stS,print:1,note:'볼트 구멍은 Ø7입니다. 재물대가 기울어도 전산볼트에 걸리지 않도록 다른 두 판의 구멍보다 0.5mm 큽니다.'},{ref:'LH',name:'렌즈 홀더',mat:'무광 검은색 PLA',q:1,s:lhS,note:'축을 지나는 단면입니다. 위쪽이 스마트폰 쪽이고, 렌즈의 볼록한 면이 Ø5.4 턱에 닿습니다.'},{ref:'RT',name:'렌즈 누름 링',mat:'PLA',q:1,s:rtS},{ref:'FK',name:'초점 손잡이',mat:'PLA',q:1,s:fkS,note:'가장자리의 얕은 홈 20개는 깊이 0.9mm입니다. 육각 자리에 M6 너트를 넣습니다.'},{ref:'IR',name:'종이와 스펀지 부품',mat:'트레이싱지, 검은 종이, EVA 스펀지',s:tpl,print:1,wide:1,note:'보호 링은 1mm 스펀지 한 개, 높이 맞춤 패드는 2mm 스펀지 세 개를 자릅니다. 확산지는 트레이싱지, 조리개는 검은 종이로 만듭니다.'}]);

// ── 조립도 ── 왼쪽은 옆에서 본 단면(오른쪽이 앞), 오른쪽은 렌즈 부근을 5배로 확대한 단면
const A=sheet({w:366,h:150,x:-88,y:-30,k:3.4}),F='var(--panel)',W=D.washer,B=P.base,ln='var(--line)',GL='light-dark(#c9ecf7,#3e7f94)',ORG='light-dark(#edb44a,#8a641c)',DK='light-dark(#77756a,#8b897c)',Yb=D.stageY-S.t,Yw=Yb-W.t;
const bx=(ref,z0,z1,y0,y1,f=F)=>A.part(ref,s=>s.rect(z0,-y1,z1-z0,y1-y0,0,f)),zs=[D.rods[0][1],D.rods[2][1]],Lt=D.lamp;
bx('PH',D.phone.z-D.phone.d/2,D.phone.z+D.phone.d/2,6,14,DK);bx('PH',-11,11,2.2,6,DK);
bx('PP',P.z[0],P.z[1],-P.t,0);bx('BP',P.z[0],P.z[1],B-P.t,B);bx('ST',S.z[0],S.z[1],Yb,D.stageY);
bx('LT',-Lt.r,Lt.r,B,B+Lt.h);bx('IR',-35,35,B+Lt.h,B+Lt.h+1,DK);bx('LH',-12,12,0,1.2,ORG);bx('LH',-H.r,H.r,-5,0,ORG);bx('SL',-13,13,D.stageY,D.objY,GL);
zs.forEach((z,i)=>{A.part('RD',s=>s.rect(z-3,-D.rod.top,6,D.rod.len,0,ln));const nut=(ref,y,h,r=5.5)=>bx(ref,z-r,z+r,y,y+h);nut('NB',B,W.t,6);nut('NB',B+W.t,D.nut.h);nut('NB',B-P.t-W.t,W.t,6);nut('NB',B-P.t-W.t-D.nut.h,D.nut.h);nut('TN',-P.t-W.t,W.t,6);nut('TN',D.limitY,D.thin.h);nut('CN',0,W.t,6);A.part('CN',s=>s.raw(`<path d="M${((z-5.5+88)*3.4).toFixed(1)} ${((30-W.t)*3.4).toFixed(1)}v${-6*3.4}q${5.5*3.4} ${-11*3.4} ${11*3.4} 0v${6*3.4}z" fill="var(--panel)" stroke="var(--ink)" stroke-width="2"/>`));nut('WS',Yw,W.t,6);
  i?bx('FK',z-K.r,z+K.r,Yw-K.h,Yw,'light-dark(#dd7a75,#8c2f2b)'):bx('WN',z-6,z+6,Yw-D.wing.h,Yw)});
[[-45],[75]].forEach(([z])=>bx('FT',z-10,z+10,B-P.t-10,B-P.t,DK));
A.center(0,-26,0,86).dimV(5,-D.stageY,-66,P.z[0],n2(-D.stageY-5,1)).dimV(-B,5,-78,P.z[0],'74').dimH(-45,0,110,88,'45').dimH(0,75,110,88,'75');
A.balloon(40,-10,66,-20,'PH').balloon(-45,-10,-60,-22,'CN').balloon(-54,2.5,-78,-12,'PP').balloon(-40,8,-28,22,'TN').balloon(24,14,18,30,'ST').balloon(66,24,46,44,'FK').balloon(-51,30,-62,44,'WN').balloon(80.5,17.5,96,10,'WS').balloon(-25,66,-28,42,'LT').balloon(20,53.5,28,38,'IR').balloon(75,62,96,56,'RD').balloon(80.5,83,98,78,'NB').balloon(-54,81.5,-78,92,'BP').balloon(84,89,98,100,'FT').text(12,118,'옆에서 본 단면 (오른쪽이 앞)',{w:700});
// 확대 단면. 좌표를 5배로 늘려 같은 데이터로 그린다
const M=5,ox=190,oy=16,mx=x=>ox+x*M,my=y=>oy-y*M,mr=(ref,x0,x1,y0,y1,f)=>A.part(ref,s=>{s.rect(mx(x0),my(y1),(x1-x0)*M,(y1-y0)*M,0,f);s.rect(mx(-x1),my(y1),(x1-x0)*M,(y1-y0)*M,0,f)});
mr('PP',8,15,-5,0,F);mr('LH',.75,12,.2,1.2,ORG);mr('LH',H.open,12,0,.2,ORG);mr('LH',H.open,H.r,H.seat,0,ORG);mr('LH',H.pocket,H.r,H.boreY,H.seat,ORG);mr('LH',H.bore,H.r,-5,H.boreY,ORG);mr('RT',2.6,4.9,D.flatY-2.9,D.flatY,'light-dark(#86bcc4,#28626b)');mr('EV',7,12,1.2,2.2,DK);
A.part('LN',s=>{const p=[];for(let i=-14;i<=14;i++){const r=3*i/14;p.push([mx(r),my(D.lensY-sag(D.lens.R,r))])}s.poly([...p,[mx(3),my(D.flatY)],[mx(-3),my(D.flatY)]],true,GL)});
mr('PH',0,11,2.2,4,DK);A.part('SL',s=>s.rect(mx(-15),my(D.objY),30*M,M,0,GL));mr('ST',10,15,-15,D.stageY,F);
{const X=v=>((v+88)*3.4).toFixed(1),Y=v=>((v+30)*3.4).toFixed(1),r=D.stop.d/2;let d='';for(const [h,c]of[[0,0],[1.5,1]])for(const y of[-r,0,r]){const q=Math.atan(h/D.lens.f),yl=y;d+=`M${X(mx(h))} ${Y(my(D.objY))}L${X(mx(yl))} ${Y(my(D.lensY))}L${X(mx(yl-Math.tan(q)*3))} ${Y(my(D.lensY+3))}`}A.raw(`<path d="${d}" fill="none" stroke="light-dark(#d06a00,#ffb14d)" stroke-width="1.8" pointer-events="none"/>`)}
A.center(ox,my(4.6),ox,my(-14.5)).dimV(my(D.flatY),my(D.objY),mx(-10),mx(-3),n2(D.bfl,1)).balloon(mx(1.6),my(-1.2),mx(5.5),my(-7.4),'LN').balloon(mx(-6.5),my(-3),mx(-6.2),my(-7.4),'LH').balloon(mx(3.6),my(-3.6),mx(9.2),my(-7.4),'RT').balloon(mx(9.5),my(1.7),mx(15.9),my(1.7),'EV').balloon(mx(-6),my(3.2),mx(-13),my(5.4),'PH').balloon(mx(12),my(-11.2),mx(15.9),my(-8.6),'SL').text(ox,118,'렌즈 부근의 확대 단면 (5배)',{w:700});
$('asm').innerHTML=A.svg('스마트폰 현미경 조립도');
const pick=mechPick(PARTS,'LN');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:microBuild,pick,rate:.7,dir:[-.75,.42,1]});mechFigures('microscope',PARTS,STEPS,microBuild,[-.75,.42,1]);

// ── 첫 화면 시뮬레이션 ── 왼쪽은 광선의 경로(세로는 13배, 가로는 40배), 오른쪽은 스마트폰 화면
const ph=D.phone,INK='#17160f',gapD=D.camY-D.lensY,AP=D.stop.d,zoom=2,sw=sensorW(ph.f,ph.eq),shown=92; // shown: 스마트폰 화면에 표시한 4:3 사진의 긴 변(mm)
const flexOf=(h,f)=>D.flex*h*h/f;
// 시료: 위쪽은 1mm 눈금, 아래쪽은 길이 0.3mm인 세포. 좌표의 단위는 mm
const spec=(()=>{let s='<path d="M-9-7H9V-.35H-9z" fill="#eef4f7"/>';for(let i=-90;i<=90;i++){const x=i/10,l=i%10?i%5?.35:.55:.85;s+=`<path d="M${x}-.35v${-l}" stroke="#17160f" stroke-width="${i%10?.035:.05}"/>`}
  for(let i=-8;i<=8;i++)s+=`<text x="${i}" y="-1.4" font-size=".62" text-anchor="middle" fill="#17160f">${i+8}</text>`;
  return s+'<rect x="-9" y="-.2" width="18" height="8" fill="url(#hc3)"/>'})();
const hero=()=>{const f=+$('hF').value,a=+$('hA').value,near=$('hN').checked?ph.near:0,r=thinScope({f,a,d:gapD,fc:ph.f,A:AP,near}),fov=sw/r.m,um=v=>v<.1?(v*1000).toFixed(0)+'μm':v.toFixed(2)+'mm',X0=150,Yl=178,kz=13,kx=40,Yc=Yl-gapD*kz,Ys=Yc-ph.f*kz,Yo=Yl+a*kz;
  // 광선: 조리개의 가운데와 양 끝을 지난다
  const ray=(h,y)=>{const u=(y-h)/a,u1=u-y/f,yc=y+gapD*u1,u2=u1-yc/ph.f,uf=u2-yc*0;return`M${X0+h*kx} ${Yo}L${X0+y*kx} ${Yl}L${(X0+yc*kx).toFixed(1)} ${Yc.toFixed(1)}L${(X0+(yc+ph.f*(uf+yc*r.used))*kx).toFixed(1)} ${Ys.toFixed(1)}`},ys=[-AP/2,0,AP/2],hh=1.2;
  const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.a||'start'}" font-size="${o.z||16}" font-weight="700" fill="${o.c||INK}">${s}</text>`,bulge=Math.min(26,130/f);
  // 화면: 가운데부터 고리마다 상면의 휨을 더해 번짐을 구한다
  const px=360*zoom/fov,cx=510,cy=140,rings=[0,.8,1.2,1.5,1.8,2.1,2.4,2.7,3].map((p,i,l)=>[p,l[i+1]||12]),blurs=rings.map(([p,q])=>{const h=Math.min(3.2,p?(p+q)/2:.3),aa=a+flexOf(h,f),t=thinScope({f,a:aa,d:gapD,fc:ph.f,A:AP,near:0}),e=Math.abs(t.V-r.used*(1+gapD*t.V))*AP*t.v/t.m;return Math.min(40,e*px/4)});
  const lit=ph.f/ph.N/2*f/(D.camY-D.stop.y[1]+.5);  // 밝기가 절반으로 줄어드는 자리
  $('hs').innerHTML=`<defs><pattern id="hc3" width=".3" height=".22" patternUnits="userSpaceOnUse" y="-.2"><path d="M0 0H.3V.22H0z" fill="#f3e3ee"/><path d="M0 0H.3M0 .11H.3M0 .22H.3M.03 0L0 .055.03 .11M.33 0L.3 .055.33 .11M.18 .11L.15 .165.18 .22" fill="none" stroke="#8b3f8f" stroke-width=".018"/><path d="M.17 .055h.001M.02 .165h.001" stroke="#6b2370" stroke-width=".035" stroke-linecap="round"/></pattern><g id="hsp">${spec}</g>${blurs.map((b,i)=>`<filter id="hb${i}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${b.toFixed(2)}"/></filter><clipPath id="hm${i}"><circle cx="${cx}" cy="${cy}" r="${Math.min(600,rings[i][1]*px).toFixed(1)}"/></clipPath>`).join('')}<clipPath id="hc"><rect x="330" y="5" width="360" height="270"/></clipPath><radialGradient id="hg" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${(lit*2*px).toFixed(0)}"><stop offset=".15" stop-opacity="0"/><stop offset=".5" stop-opacity=".45"/><stop offset=".85" stop-opacity="1"/></radialGradient><clipPath id="hd"><rect x="4" y="4" width="300" height="462" rx="10"/></clipPath></defs>
  <rect x="4" y="4" width="300" height="462" rx="10" fill="#fffdf4" stroke="${INK}" stroke-width="3"/><g clip-path="url(#hd)"><path d="M${X0} 14V${Yo}" stroke="#8b8778" stroke-width="1.5" stroke-dasharray="12 5 3 5"/>
  <path d="${ys.map(y=>ray(-hh,y)).join('')}" fill="none" stroke="#1550a8" stroke-width="2"/><path d="${ys.map(y=>ray(0,y)).join('')}" fill="none" stroke="#c8201c" stroke-width="2"/>
  <rect x="60" y="${Ys-9}" width="180" height="9" fill="#35342c"/><path d="M92 ${Yc}Q${X0} ${Yc-20} 208 ${Yc}Q${X0} ${Yc+20} 92 ${Yc}z" fill="#8fd3ea" fill-opacity=".8" stroke="${INK}" stroke-width="2"/>
  <path d="M70 ${Yl+9}H230V${Yl}Q${X0} ${Yl-2*bulge} 70 ${Yl}z" fill="#8fd3ea" fill-opacity=".8" stroke="${INK}" stroke-width="2"/><path d="M40 ${Yl-bulge-6}H${X0-AP/2*kx}M${X0+AP/2*kx} ${Yl-bulge-6}H260" stroke="${INK}" stroke-width="7"/>
  <rect x="30" y="${Yo+4}" width="240" height="7" fill="#9fdcf0" stroke="${INK}"/><rect x="14" y="${Yo+11}" width="84" height="26" fill="#e3c794" stroke="${INK}"/><rect x="202" y="${Yo+11}" width="84" height="26" fill="#e3c794" stroke="${INK}"/><path d="M${X0-hh*kx-34} ${Yo+2}H${X0+82}" stroke="#8b3f8f" stroke-width="5"/></g>
  ${T(14,Ys+20,'센서')}${T(14,Yc-14,'카메라')}${T(14,Yc+3,'렌즈')}${T(240,Yl+24,'렌즈')}${T(280,Yo-8,'시료',{a:'end'})}<path d="M36 ${Yl+9}V${Yo}" stroke="${INK}" stroke-width="1.6"/><path d="M36 ${Yo}l-4-9h8zM36 ${Yl+9}l-4 9h8z" fill="${INK}"/>${T(44,(Yl+Yo)/2+12,a.toFixed(1)+'mm')}
  <rect x="318" y="4" width="378" height="272" rx="14" fill="#17160f"/><g clip-path="url(#hc)">${blurs.map((b,i)=>`<g clip-path="url(#hm${i})"><g${b>.35?` filter="url(#hb${i})"`:''}><use href="#hsp" transform="translate(${cx} ${cy}) scale(${px.toFixed(2)})"/></g></g>`).reverse().join('')}<rect x="330" y="5" width="360" height="270" fill="url(#hg)"/></g>
  ${[['센서에서의 배율',r.m.toFixed(2)+'배',330],['화면에서의 배율',(shown/fov*zoom).toFixed(0)+'배',518]].map(([t,v,x])=>T(x,312,t,{c:'var(--onsign)',z:17})+T(x,350,v,{c:'var(--onsign)',z:32})).join('')}${[['화면에 보이는 폭',(fov/zoom).toFixed(1)+'mm',330],['초점의 번짐',um(r.blur),518]].map(([t,v,x])=>T(x,396,t,{c:'var(--onsign)',z:17})+T(x,434,v,{c:'var(--onsign)',z:32})).join('')}`;
  $('hFo').textContent=f+'mm';$('hAo').textContent=a.toFixed(1)+'mm';const off=a-f,rng=near?f-1/(1/f+1/(near-gapD)):0;
  $('say').textContent=(r.blur<.01?`초점이 맞았습니다. ${r.used>1e-6?`시료가 초점보다 ${(-off).toFixed(1)}mm 가깝지만 카메라의 자동 초점이 맞추는 범위입니다.`:'렌즈를 나온 빛이 평행합니다.'}`:off>0?`재물대가 ${off.toFixed(1)}mm 낮습니다. 렌즈를 나온 빛이 모이므로 자동 초점으로도 맞출 수 없습니다. 재물대를 올립니다.`:near?`재물대가 ${(-off).toFixed(1)}mm 높아 자동 초점의 범위 ${rng.toFixed(2)}mm를 넘었습니다. 재물대를 내립니다.`:`재물대가 ${(-off).toFixed(1)}mm 높습니다. 렌즈를 나온 빛이 퍼집니다. 재물대를 내리거나 자동 초점을 켭니다.`)+' 화면은 디지털 줌 2배이고, 시료의 큰 눈금은 1mm, 세포의 길이는 0.3mm입니다.'};
['hF','hA','hN'].forEach(i=>$(i).oninput=hero);$('hB').onclick=()=>{$('hA').value=$('hF').value;hero()};hero();

// ── 계산기 1: 스마트폰과 렌즈로 구하는 배율, 분해능, 피사계 심도 ──
const val=(i,lo=1e-6)=>Math.max(lo,+$(i).value||0),fix=(v,k)=>v>=100?v.toFixed(0):v.toFixed(k);
const calc=()=>{const fc=val('cC',.1),eq=val('cQ',1),f=val('cF',.5),A=val('cA',.05),N=val('cN',100),w=sensorW(fc,eq),px=w/N,m=fc/f,l=scopeLimits({f,A,m,px});
  $('cM').textContent=`센서에서의 배율 ${m.toFixed(2)}배, 시야의 폭 ${fix(w/m,1)}mm`;
  $('cT').textContent=`사진의 1픽셀은 시료의 ${(px/m*1000).toFixed(1)}μm입니다. 회절에 따른 분해능은 ${(l.diff*1000).toFixed(1)}μm, 센서의 화소로 정해지는 분해능(2픽셀)은 ${(l.pixel*1000).toFixed(1)}μm입니다. 두 값 가운데 큰 쪽인 ${l.diff>l.pixel?'회절이':'화소가'} 한계를 정합니다. 개구수는 ${l.NA.toFixed(3)}, 피사계 심도는 ${l.dof.toFixed(2)}mm이고, 색수차로 생기는 번짐은 이 계산에 넣지 않았습니다.`};
['cC','cQ','cF','cA','cN'].forEach(i=>$(i).oninput=calc);calc();
// ── 계산기 2: 눈금 사진으로 구하는 실제 배율 ──
const meas=()=>{const L=val('mL'),n=val('mN'),N=val('mW',10),fc=val('mC',.1),eq=val('mQ',1),o=Math.max(0,+$('mO').value||0),u=L/n,px=sensorW(fc,eq)/N,m=px/u;
  $('mM').textContent=`1픽셀 = ${(u*1000).toFixed(2)}μm, 센서에서의 배율 ${m.toFixed(2)}배`;$('mT').textContent=`시야의 폭은 ${fix(u*N,1)}mm입니다. 배율로 거꾸로 구한 렌즈의 초점 거리는 ${(fc/m).toFixed(1)}mm입니다. ${o}픽셀로 보이는 물체의 길이는 ${(o*u).toFixed(3)}mm입니다.`};
['mL','mN','mW','mC','mQ','mO'].forEach(i=>$(i).oninput=meas);meas();
// ── 검산표: 얇은 렌즈 식과 두꺼운 렌즈의 광선 추적 ──
{const fr=D.lens.R/(D.n-1),z0=fr-D.lens.ct/D.n,Ln={R:D.lens.R,ct:D.lens.ct,n:D.n,gap:D.stop.y[0]-D.lensY};
$('vT').innerHTML=[[0,.1],[0,1],[0,2],[-.5,1],[.5,1]].map(([dz,h])=>{const t=thinScope({f:fr,a:fr+dz,d:gapD,fc:ph.f,A:AP}).m,r=traceScope(h,z0+dz,Ln,ph.f);return`<tr><td>${dz?`초점보다 0.5mm ${dz<0?'가까움':'멂'}`:'초점'}, 축에서 ${h}mm</td><td>${t.toFixed(4)}배</td><td>${r.toFixed(4)}배</td><td>${((r/t-1)*100).toFixed(2).replace('-','−')}%</td></tr>`}).join('');
// ── 재물대의 조절 범위 ── 위쪽으로 필요한 양을 모두 더한다
const L=D.lens,up=[['렌즈의 초점 거리 오차 ±2%',L.f*L.tol],['렌즈의 두께 오차 ±0.15mm',L.ctTol*(1-1/D.n)],['홀더의 출력 오차 (가정)',.2],['합판의 두께 오차 (가정)',.3],['슬라이드가 0.9mm로 얇을 때',.1],['카메라가 100mm에 초점을 맞췄을 때',L.f-1/(1/L.f+1/(ph.near-gapD))]],sum=up.reduce((s,x)=>s+x[1],0),room=D.limitY-D.stageY;
$('rT').innerHTML=up.map(([n,v])=>`<tr><td>${n}</td><td>${v.toFixed(2)}mm</td></tr>`).join('')+`<tr><td><b>모두 더한 값</b></td><td><b>${sum.toFixed(2)}mm</b></td></tr><tr><td><b>위쪽으로 움직일 수 있는 거리</b></td><td><b>${room.toFixed(2)}mm</b></td></tr>`}
}
