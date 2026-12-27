// 망원경 페이지의 도면, 조립도, 첫 화면 시뮬레이션, 계산기. 치수는 모두 data.js의 D에서 읽는다
{
drawParts(PARTS,'telescope-parts','에폭시 접착제, 무광 검은 종이');
// ── 부품 도면 ── 회전체는 축을 지나는 단면으로 그린다. pipe(시작, 끝, 바깥 반지름, 안 반지름)
const CUT='light-dark(#e5c88f,#6d5730)',pipe=(s,a,b,r,ri,f=CUT)=>s.rect(a,-r,b-a,r-ri,0,f).rect(a,ri,b-a,r-ri,0,f),edge=(s,x,r)=>s.line(x,-r,x,r);
const c=D.cell,t=D.tube,b=D.bush,e=D.eye,k=D.kcup,q=D.cradle,p=D.plug,fs=D.stop,cap=D.cap,G=D.shoulder.G,Kz=D.shoulder.K,L=(z)=>z[1]-z[0];
// 대물 셀
const oc=sheet({w:92,h:96,x:-34,y:-46,k:5});pipe(oc,c.z[0],c.seat,c.r,c.pocket);pipe(oc,c.seat,4,c.r,c.lip);pipe(oc,4,c.z[1],c.r,c.skirt);[-8,1.6,4,24].forEach((x,i)=>edge(oc,x,[c.pocket,c.lip,c.lip,c.skirt][i]));
oc.center(-14,0,32,0).dimH(-8,24,42,32).dimH(-8,1.6,-38,-32).dimH(4,24,-38,-32).dimV(-32,32,48,24,'Ø64').dimV(-30.2,30.2,37,24,'Ø60.4').dimV(-25.7,25.7,-19,-8,'Ø51.4').leader(2.8,-23,6,-12,'턱 Ø46×2.4').leader(-5,29,8,14,'3-M3');
// 고정 링과 완충 링
const rr=sheet({w:84,h:66,x:-32,y:-32,k:5});rr.circle(0,0,25.6).circle(0,0,23).cross(0,0,29);pipe(rr,38,42,25.6,23);rr.dimV(-25.6,25.6,48,42,'Ø51.2').dimH(38,42,30,25.6).dia(0,0,23,6,8,'Ø46');
const fo=sheet({w:94,h:62,x:-30,y:-30,k:5});fo.circle(0,0,25).circle(0,0,23).cross(0,0,28).circle(46,0,12.5).circle(46,0,11).cross(46,0,15).dia(0,0,25,-10,4,'Ø50').dia(0,0,23,10,12,'Ø46').dia(46,0,12.5,34,-20,'Ø25').dia(46,0,11,50,20,'Ø22');
// 경통, 연결관, 차광판
const tb=sheet({w:420,h:96,x:-14,y:-46,k:3});pipe(tb,0,210,30,28);pipe(tb,232,382,30,28);[0,210,232,382].forEach(x=>edge(tb,x,28));tb.center(-8,0,390,0).dimH(0,210,41,30).dimH(232,382,41,30).dimV(-30,30,-7,0,'Ø60').dimV(-28,28,398,382,'Ø56').cross(366,-29,4).cross(366,0,5).circle(366,0,1.6).dimH(366,382,-37,-30).leader(366,1,340,14,'3-Ø3.2').text(105,-10,'앞 경통').text(296,-10,'뒤 경통');
const js=sheet({w:92,h:94,x:-20,y:-44,k:5});pipe(js,0,48,32.5,30.15);[0,48].forEach(x=>edge(js,x,30.15));js.center(-6,0,54,0).dimH(0,48,42,32.5).dimV(-32.5,32.5,63,48,'Ø65').dimV(-30.15,30.15,-8,0,'Ø60.3');
const bf=sheet({w:92,h:80,x:-38,y:-36,k:5});bf.circle(0,0,30).circle(0,0,17).cross(0,0,34);pipe(bf,40,42,30,17);bf.dimV(-30,30,49,42,'Ø60').dimH(40,42,36,30).dia(0,0,17,5,6,'Ø34');
// 안내통, 이동관
const fb=sheet({w:112,h:92,x:-20,y:-42,k:5}),z0=b.z[0];pipe(fb,0,58,b.r,b.ri);pipe(fb,58,62,b.flange,b.ri);[0,62].forEach(x=>edge(fb,x,b.ri));fb.center(-6,0,68,0);D.felt.z.forEach(z=>fb.rect(z-z0,-b.ri,12,.8,0,'var(--soft)').rect(z-z0,b.ri-.8,12,.8,0,'var(--soft)'));
fb.dimH(0,62,42,30).dimH(0,58,-36,-28).dimV(-27.8,27.8,-9,0,'Ø55.6').dimV(-18.8,18.8,72,62,'Ø37.6').dimV(-30,30,82,62,'Ø60').dimH(D.felt.z[0]-z0,D.felt.z[0]-z0+12,8,18).leader(D.felt.z[1]-z0+6,-18,36,-8,'펠트 1mm').leader(42,23,30,2,'3-Ø2.5');
const dt=sheet({w:196,h:62,x:-20,y:-27,k:4});pipe(dt,0,150,18,16);[0,150].forEach(x=>edge(dt,x,16));dt.center(-6,0,156,0).dimH(0,150,29,18).dimV(-18,18,-9,0,'Ø36').dimV(-16,16,164,150,'Ø32');
// 접안 셀, 고정 링, 아이컵, 연장관, 시야 조리개
const ec=sheet({w:80,h:62,x:-34,y:-29,k:6});pipe(ec,-15,0,p.r,p.ri);pipe(ec,0,2.8,e.r,e.lip);pipe(ec,2.8,16,e.r,e.ri);[-15,0,2.8,16].forEach((x,i)=>edge(ec,x,[14,10.5,10.5,12.9][i]));
ec.center(-20,0,22,0).dimH(-15,0,27,19).dimH(0,16,27,19).dimH(2.8,16,-24,-19).dimV(-15.85,15.85,-23,-15,'Ø31.7').dimV(-19,19,34,16,'Ø38').dimV(-12.9,12.9,25,16,'Ø25.8').leader(-8,14,-11,5,'Ø28').leader(1.4,-10.5,4,-3,'턱 Ø21').leader(12,16,8,6,'2-M3');
const rg=sheet({w:116,h:58,x:-18,y:-26,k:5});pipe(rg,0,5.8,12.8,11);[0,5.8].forEach(x=>edge(rg,x,11));rg.center(-4,0,10,0).dimH(0,5.8,20,12.8).dimV(-12.8,12.8,-7,0,'Ø25.6').dimV(-11,11,15,5.8,'Ø22');
const u=x=>x+34;pipe(rg,u(0),u(9.7),12.8,11);pipe(rg,u(9.7),u(39.7),18,11);[0,9.7,39.7].forEach(x=>edge(rg,u(x),11));rg.center(u(-4),0,u(44),0).dimH(u(0),u(39.7),26,18).dimH(u(0),u(9.7),-21,-12.8).dimV(-18,18,u(54),u(39.7),'Ø36').dimV(-11,11,u(47),u(39.7),'Ø22').text(3,-22,'고정 링').text(u(26),-22,'아이컵');
const xt=sheet({w:222,h:66,x:-34,y:-29,k:3.4});pipe(xt,-15,0,p.r,p.ri);pipe(xt,0,152,18,16);[-15,0,152].forEach((x,i)=>edge(xt,x,[14,14,16][i]));xt.center(-20,0,158,0).dimH(0,152,29,18).dimH(-15,0,29,18).dimV(-15.85,15.85,-24,-15,'Ø31.7').dimV(-18,18,178,152,'Ø36').dimV(-16,16,165,152,'Ø32').leader(-6,14,6,5,'Ø28');
const st=sheet({w:80,h:54,x:-22,y:-24,k:6});pipe(st,0,2,15.8,9);pipe(st,2,31.8,15.8,14);[0,2,31.8].forEach((x,i)=>edge(st,x,[9,9,14][i]));st.center(-5,0,37,0).dimH(0,31.8,24,15.8).dimH(0,2,-19,-15.8).dimV(-9,9,-8,0,'Ø18').dimV(-15.8,15.8,49,31.8,'Ø31.6').dimV(-14,14,41,31.8,'Ø28');
// 받침대: 정면과 옆면
const cr=sheet({w:192,h:96,x:-56,y:-16,k:4}),arc=[];for(let i=0;i<=40;i++){const a0=Math.asin(-q.top/q.groove),a=a0+(Math.PI-2*a0)*i/40;arc.push([Math.cos(a)*q.groove,Math.sin(a)*q.groove])}
cr.poly([[38,6],...arc,[-38,6],[-38,54],[38,54]],true,CUT).hidden(-38,36,38,36).hidden(-38,39,38,39).hidden(-5.65,33,-5.65,52).hidden(5.65,33,5.65,52).hidden(-3.3,52,-3.3,54).hidden(3.3,52,3.3,54).center(0,-6,0,60).cross(0,0,6).dimH(-38,38,66,54).dimV(6,54,-48,-38).dia(0,0,q.groove,-6,16,'R32.7').dimV(36,39,48,38,'3');
cr.rect(72,6,48,48,0,CUT).rect(75,36,12,3,0,'var(--board)').rect(105,36,12,3,0,'var(--board)').hidden(72,32.7,120,32.7).hidden(89.5,33,89.5,52).hidden(102.5,33,102.5,52).center(96,0,96,60).dimH(72,120,66,54).dimH(81,111,26,36).dimV(52,54,128,120).leader(96,53.5,106,75,'구멍 Ø6.6').leader(90,46,80,45,'11.3').text(0,-10,'정면').text(96,-10,'옆면');
// 조리개 캡
const ac=sheet({w:120,h:96,x:-24,y:-42,k:4.4});[[0,cap.k,'Ø20','케플러용'],[56,cap.g,'Ø40','갈릴레이용']].forEach(([x,r,n,s])=>{pipe(ac,x,x+2,34,r);pipe(ac,x+2,x+12,34,32.2);edge(ac,x,r);edge(ac,x+2,r);edge(ac,x+12,32.2);ac.center(x-5,0,x+18,0).dimV(-r,r,x-7,x,n).dimH(x,x+12,42,34).dimH(x,x+2,-38,-34).text(x+7,49,s)});ac.dimV(-34,34,26,12,'Ø68').dimV(-32.2,32.2,80,68,'Ø64.4');
drawSheets($('sheets'),[{ref:'TF',name:'앞 경통과 뒤 경통',mat:'무광 검은색 PLA',s:tb,wide:1,note:'출력할 때 바닥에 닿는 면을 차광판 쪽으로 놓으면 두 관이 직각으로 맞닿습니다.'},{ref:'OC',name:'대물 셀',mat:'PLA',q:1,s:oc,note:'턱의 앞면이 렌즈의 기준면입니다. 나사 구멍은 앞쪽 끝에서 3mm인 자리에 120° 간격으로 냅니다.'},{ref:'RR',name:'대물 고정 링',mat:'PLA',q:1,s:rr},{ref:'BF',name:'차광판',mat:'PLA',q:1,s:bf},{ref:'JS',name:'연결관',mat:'PLA',q:1,s:js},{ref:'FB',name:'안내통',mat:'PLA',q:1,s:fb,note:'펠트 띠의 자리는 앞쪽 끝에서 4mm와 42mm입니다. 펠트 띠를 붙이면 안지름이 약 36mm가 되어 이동관과 가볍게 닿습니다.'},{ref:'DT',name:'이동관',mat:'PLA',q:1,s:dt},{ref:'XT',name:'연장관',mat:'PLA',q:1,s:xt},{ref:'EC',name:'접안 셀',mat:'PLA',q:2,s:ec,note:'두 접안부에 같은 부품을 씁니다. 나사 구멍은 뒤쪽 끝에서 3mm인 자리에 마주 보게 냅니다.'},{ref:'RG',name:'갈릴레이 고정 링과 케플러 아이컵',mat:'PLA',s:rg},{ref:'FS',name:'시야 조리개',mat:'PLA',q:1,s:st},{ref:'AK',name:'조리개 캡',mat:'PLA',s:ac},{ref:'CR',name:'받침대',mat:'PLA',q:1,s:cr},{ref:'FO',name:'완충 링',mat:'EVA 스펀지 2mm와 1.5mm',s:fo,print:1,note:'큰 링은 두께 2mm 한 개, 작은 링은 두께 1.5mm 두 개를 자릅니다.'}]);

// ── 조립도 ── 두 방식을 같은 축척의 단면으로 그린다
const A=sheet({w:700,h:322,x:-62,y:-78,k:2}),F={o:'light-dark(#edb44a,#8a641c)',b:'light-dark(#9dbfe6,#2f5583)',t:'light-dark(#86bcc4,#28626b)',r:'light-dark(#dd7a75,#8c2f2b)',d:'light-dark(#77756a,#8b897c)',g:'light-dark(#c9ecf7,#3e7f94)'};
const row=(y,m)=>{const K=m==='K',P=(ref,...l)=>A.part(ref,s=>l.forEach(([a,b,r,ri,f])=>s.rect(a,y-r,b-a,r-ri,0,f).rect(a,y+ri,b-a,r-ri,0,f))),sh=K?Kz:G;
  P('OC',[c.z[0],c.seat,c.r,c.pocket,F.o],[c.seat,4,c.r,c.lip,F.o],[4,c.z[1],c.r,c.skirt,F.o]);P('RR',[...D.ring.z,D.ring.r,D.ring.ri,F.r]);P('FO',[...D.foam.z,D.foam.r,D.foam.ri,F.d]);
  P('TF',[...t.front,t.r,t.ri,F.b]);P('TR',[...t.rear,t.r,t.ri,F.b]);P('BF',[...D.baffle.z,t.r,D.baffle.ri,F.d]);P('JS',[...D.sleeve.z,D.sleeve.r,D.sleeve.ri,F.t]);
  P('FB',[b.z[0],b.z[1]-b.ft,b.r,b.ri,F.o],[b.z[1]-b.ft,b.z[1],b.flange,b.ri,F.o]);P('FL',...D.felt.z.map(z=>[z,z+12,b.ri,18,F.d]));P('DT',[G-D.draw.len,G,18,16,F.t]);
  if(K){P('XT',[G-15,G,p.r,p.ri,F.t],[G,Kz,18,16,F.t]);P('FS',[Kz-15-fs.len,Kz-13-fs.len,fs.r,fs.hole,F.d],[Kz-13-fs.len,Kz-15,fs.r,fs.ri,F.d])}
  P('EC',[sh-15,sh,p.r,p.ri,F.o],[sh,sh+2.8,e.r,e.lip,F.o],[sh+2.8,sh+e.end,e.r,e.ri,F.o]);
  P('FE',K?[sh+5.3,sh+6.3,12.5,11,F.d]:[sh+9.2,sh+10.2,12.5,11,F.d]);P(K?'RK':'RG',...(K?[[sh+k.from,sh+e.end,k.r,k.ri,F.r],[sh+e.end,sh+e.end+k.len,k.rb,k.ri,F.r]]:[[sh+10.2,sh+e.end,12.8,11,F.r]]));P(K?'AK':'AG',[-10,-8,cap.r,K?cap.k:cap.g,F.r],[-8,2,cap.r,cap.ri,F.r]);
  // 렌즈: 실제 곡률로 그린다
  const lens=(ref,l,z)=>{const s=l.f>0?1:-1,h=l.d/2,q=[];for(let i=-12;i<=12;i++){const r=h*i/12;q.push([z-l.ct/2+s*sag(l.R,r),y+r])}for(let i=12;i>=-12;i--){const r=h*i/12;q.push([z+l.ct/2-s*sag(l.R,r),y+r])}A.part(ref,s=>s.poly(q,true,F.g))};lens('OL',D.obj,0);const l=K?D.kep:D.gal,ze=D.lensZ[m];lens(K?'LK':'LG',l,ze);
  // 광선: 근축 추적
  const X=v=>((v+62)*2).toFixed(1),Y=v=>((v+78)*2).toFixed(1),R=(K?cap.k:cap.g)*.95,zE=ze+(K?80:50);let ray='';for(const h of[-R,0,R]){const[a,u1]=pThin(h,0,D.obj.f),[b1]=pMove(a,u1,ze),[,u2]=pThin(b1,u1,l.f);ray+=`M${X(-50)} ${Y(y+h)}L${X(0)} ${Y(y+h)}L${X(ze)} ${Y(y+b1)}L${X(zE)} ${Y(y+b1+u2*(zE-ze))}`}
  A.raw(`<path d="${ray}" fill="none" stroke="light-dark(#d06a00,#ffb14d)" stroke-width="1.8" pointer-events="none"/>`);
  A.dimH(0,ze,y+(K?74:64),y+34,`${D.L[m]}`)};
A.part('CR',s=>s.rect(190,32.7,48,21.3,0,'light-dark(#e3c794,#6a542f)')).part('NT',s=>s.rect(207.6,46.4,12.8,5.6,0,'var(--line)'));row(0,'K');row(160,'G');
A.text(-50,62,'케플러식',{an:'start',w:700,z:18}).text(-50,112,'갈릴레이식',{an:'start',w:700,z:18});
[[-9,-28,-30,-46,'AK'],[0,-20,2,-56,'OL'],[-5,-24.5,-24,-68,'RR'],[14,-31,24,-46,'OC'],[110,-29,110,-52,'TF'],[215,-24,196,-52,'BF'],[232,-31.5,232,-52,'JS'],[280,-29,280,-52,'TR'],[320,-24,320,-52,'FB'],[356,-18.4,350,-52,'FL'],[386,-17,386,-46,'DT'],[450,-17,450,-46,'XT'],[506,-15,506,-46,'FS'],[546,-16,538,-46,'EC'],[551,-8,562,-60,'LK'],[580,-15,586,-46,'RK'],[214,49,254,60,'NT'],[196,46,168,60,'CR'],[-9,184,-30,204,'AG'],[400,152,396,118,'LG'],[384,175.5,376,206,'EC'],[407,172,420,200,'RG'],[551.8,12,560,44,'FE'],[-2.3,184.5,4,208,'FO']].forEach(a=>A.balloon(...a));
$('asm').innerHTML=A.svg('망원경 조립도');
const pick=mechPick(PARTS,'OL');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:scopeBuild,pick,rate:1,dir:[-.5,.42,1]});mechFigures('telescope',PARTS,STEPS,scopeBuild,[-.5,.42,1]);

// ── 첫 화면 시뮬레이션 ── 가로는 실제 비율, 세로는 과장. y와 기울기는 화면 px 단위로 추적한다
let type='K';const K0=.56,X0=44,Y0=128,TH=.044,INK='#17160f';
const hero=()=>{const f1=+$('hO').value,fe=+$('hE').value*(type==='K'?1:-1),d=+$('hD').value,X=z=>X0+z*K0,xe=X(d),V=[];
  const trace=(y,u)=>{const a=pThin(y,u,f1),b=pMove(...a,d),c=pThin(...b,fe);return{y,u,a,b,c}},pt=(z,y)=>`${X(z).toFixed(1)} ${(Y0-y).toFixed(1)}`,zEnd=690/K0-X0/K0;
  const path=r=>`M${pt(-80,r.y-r.u*80)}L${pt(0,r.y)}L${pt(d,r.b[0])}L${pt(zEnd,r.b[0]+r.c[1]*(zEnd-d))}`;
  const on=[-44,0,44].map(y=>trace(y,0)),off=[-44,0,44].map(y=>trace(y,TH)),chief=off[1],Mn=chief.c[1]/TH,M=-f1/fe,div=on[2].c[1]/on[2].b[0]*1000,L0=f1+fe;
  const lens=(x,h,f,w=9)=>f>0?`<path d="M${x} ${Y0-h}Q${x+w*2} ${Y0} ${x} ${Y0+h}Q${x-w*2} ${Y0} ${x} ${Y0-h}z" fill="#8fd3ea" stroke="${INK}" stroke-width="2.5"/>`:`<path d="M${x-w} ${Y0-h}h${2*w}Q${x} ${Y0} ${x+w} ${Y0+h}h${-2*w}Q${x} ${Y0} ${x-w} ${Y0-h}z" fill="#8fd3ea" stroke="${INK}" stroke-width="2.5"/>`;
  const T=(x,y,s,a='middle',z=16,c=INK,w=700)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`,xi=X(f1),yi=Y0-TH*f1;
  // 대물렌즈의 상. 접안렌즈보다 뒤에 있으면 접안렌즈가 없을 때 맺힐 자리를 파선으로 표시한다
  const real=d>f1,ghost=real?'':on.concat(off).map(r=>`M${pt(d,r.b[0])}L${pt(f1,r.a[0]+r.a[1]*f1)}`).join('');
  // 눈에 보이는 모습. 집의 높이는 0.5°이고 배율만큼 커진다. 눈은 0~4D의 발산 광선까지 초점을 맞춘다고 가정한다
  const beam=Math.min((type==='K'?20:40)/Math.max(1,Math.abs(M)),4),ang=beam*Math.max(0,div-4,-div)/1000,blur=Math.min(14,ang*1031/3),s=Math.abs(Mn),fl=Mn<0;
  const house=`<path d="M-4 4.5V-1L0-4.5 4-1V4.5z" fill="#c98a2d"/><path d="M-4.8-.6L0-4.9 4.8-.6" fill="none" stroke="#c8201c" stroke-width="1.1"/><rect x="-3" y=".6" width="2.4" height="3.9" fill="#17160f"/><rect x="1" y=".4" width="2" height="1.8" fill="#fff6d6"/><path d="M4.6 4.5V-8" stroke="#17160f" stroke-width=".6"/><path d="M4.6-8l4.6 1.5-4.6 1.5z" fill="#1550a8"/>`;
  const view=(x,r,k,id,b)=>`<clipPath id="${id}"><circle cx="${x}" cy="362" r="${r}"/></clipPath><g clip-path="url(#${id})"><circle cx="${x}" cy="362" r="${r}" fill="#cfe6f5"/><g${b>.3?` filter="url(#hb)"`:''}><g transform="translate(${x} 362) scale(${k})"><path d="M-90 4.5H90V60H-90z" fill="#7fae6a"/>${house}</g></g></g><circle cx="${x}" cy="362" r="${r}" fill="none" stroke="${INK}" stroke-width="4"/>`;
  $('hs').innerHTML=`<defs><clipPath id="hc"><rect x="4" y="4" width="692" height="248" rx="10"/></clipPath><filter id="hb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${blur.toFixed(2)}"/></filter></defs><rect x="4" y="4" width="692" height="248" rx="10" fill="#fffdf4" stroke="${INK}" stroke-width="3"/><g clip-path="url(#hc)"><path d="M8 ${Y0}H692" stroke="#8b8778" stroke-width="1.5" stroke-dasharray="12 5 3 5"/>`
    +`<path d="${ghost}" fill="none" stroke="#8b8778" stroke-width="1.5" stroke-dasharray="5 5"/><path d="${off.map(path).join('')}" fill="none" stroke="#1550a8" stroke-width="2.4"/><path d="${on.map(path).join('')}" fill="none" stroke="#c8201c" stroke-width="2.4"/>`
    +`<path d="M${xi} ${Y0}V${yi+(yi<Y0?7:-7)}" stroke="${INK}" stroke-width="4"${real?'':' stroke-dasharray="4 3"'}/><path d="M${xi} ${yi-3}l-6 11h12z" fill="${INK}"/></g>`
    +lens(X0,64,1,10)+lens(xe,44,fe)+T(X0+14,30,'대물렌즈','start')+T(Math.min(xe,610),76,'접안렌즈')+T(xi,Y0+20,real?'상':'상의 위치','middle',15)
    +`<path d="M${X0} 218V240M${xe} 200V240M${X0} 232H${xe}" stroke="${INK}" stroke-width="1.8"/><path d="M${X0} 232l9-4v8zM${xe} 232l-9-4v8z" fill="${INK}"/>`+T((X0+xe)/2,227,`간격 ${d}mm`,'middle',16)
    +view(330,58,1,'v1',0)+view(566,94,(fl?-1:1)*s,'v2',blur)+T(330,444,'맨눈','middle',18,'var(--onsign)')+T(462,300,'망원경','end',18,'var(--onsign)')
    +T(14,296,'설계 배율','start',18,'var(--onsign)')+T(14,334,`${Math.abs(M).toFixed(1)}배`,'start',34,'var(--onsign)')+T(14,376,'현재 간격의 배율','start',18,'var(--onsign)')+T(14,414,`${s.toFixed(1)}배`,'start',34,'var(--onsign)')+T(14,444,fl?'상하좌우가 뒤집힘':'똑바로 선 상','start',17,'var(--onsign)');
  $('hOo').textContent=f1+'mm';$('hEo').textContent=(fe<0?'−':'')+Math.abs(fe)+'mm';$('hDo').textContent=d+'mm';document.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t===type));
  const off1=d-L0,st=Math.abs(div)<.3?'나온 광선이 평행하므로 먼 물체에 초점이 맞습니다.':div>0&&div<=4?'나온 광선이 조금 퍼집니다. 눈의 수정체가 조절해 선명하게 볼 수 있는 범위입니다.':div>4?`나온 광선이 많이 퍼져 흐리게 보입니다. 간격을 ${Math.abs(off1)}mm ${off1<0?'늘리면':'줄이면'} 초점이 맞습니다.`:`나온 광선이 모여 흐리게 보입니다. 간격을 ${Math.abs(off1)}mm ${off1>0?'줄이면':'늘리면'} 초점이 맞습니다.`;
  $('say').textContent=`설계 간격은 ${f1} ${fe>0?'+':'−'} ${Math.abs(fe)} = ${L0}mm입니다. ${st} 빨간 선은 축 위의 점, 파란 선은 축에서 벗어난 점에서 온 광선입니다. 세로 방향은 과장했습니다.`};
const focus=()=>{$('hD').value=+$('hO').value+(type==='K'?1:-1)*$('hE').value;hero()};
document.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{type=x.dataset.t;$('hE').value=type==='K'?50:100;focus()});$('hF').onclick=focus;['hO','hE','hD'].forEach(i=>$(i).oninput=hero);hero();

// ── 계산기 ──
const calc=()=>{const f1=Math.max(1,+$('cO').value||0),f2=+$('cE').value||0,a=Math.max(.1,+$('cA').value||0),s=Math.max(0,+$('cS').value||0)*1000;
  if(!f2||f1+f2<=0){$('cM').textContent='접안렌즈의 초점 거리를 확인하세요';$('cT').textContent='오목 접안렌즈의 초점 거리는 대물렌즈보다 짧아야 합니다.';return}
  if(s<=f1){$('cM').textContent='물체가 너무 가깝습니다';$('cT').textContent=`물체는 대물렌즈의 초점 거리 ${f1}mm보다 멀어야 상을 맺습니다.`;return}
  const M=f1/Math.abs(f2),si=f1*s/(s-f1),ex=si-f1,L=f1+f2,deg=180/Math.PI,fov=(f2>0?2*Math.atan(D.stop.hole/f1):Math.max(a,4*M)/(M*(L+M*D.eyeG)))*deg,n=v=>v>=100?v.toFixed(0):v.toFixed(1);
  $('cM').textContent=`배율 ${n(M)}배, 렌즈 간격 ${n(L+ex)}mm`;
  $('cT').textContent=`먼 물체를 볼 때의 간격 ${n(L)}mm에서 ${ex.toFixed(1)}mm 더 뺀 위치입니다. ${f2>0?'상하좌우가 뒤집힌':'똑바로 선'} 상이 보이고, 실제 시야는 약 ${fov.toFixed(2)}°입니다. 나오는 광선 다발의 지름은 ${(a/M).toFixed(1)}mm, 회절에 따른 분해능은 ${(1.22*550e-6/a*deg*3600).toFixed(1)}초각입니다.`};
['cO','cE','cA','cS'].forEach(i=>$(i).oninput=calc);calc();
}
