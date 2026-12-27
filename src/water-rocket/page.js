// 물 로켓 페이지의 도면, 조립도, 첫 화면 시뮬레이션, 계산기. 치수는 data.js의 D, 비행 계산은 flight.js의 Rocket을 쓴다
{
drawParts(PARTS,'water-rocket-parts','두 번째 1.5L 탄산음료병, 폼 테이프 1mm, 섬유 강화 테이프, 목공용 접착제, 에폭시, 실리콘 그리스, 나사 밀봉 테이프, 목재용 나사 4×40 14개, 텐트용 팩 4개, 압력계가 있는 자전거용 발 펌프, 보안경');
const f0=v=>v.toFixed(0),f1=v=>v.toFixed(1),f2=v=>v.toFixed(2),b=D.bottle,H=D.holder,U=D.tube,R=D.collar,rs=b.d/2;
const PLY='light-dark(#f0ddb5,#6b5735)',DARK='light-dark(#d9a869,#7a5a34)',STL='light-dark(#c9cdd0,#5b6268)',TEA='light-dark(#8cc2ca,#28626b)',ORG='light-dark(#f4a873,#8a4a1c)',RED='light-dark(#e8837c,#8c2f2b)',YEL='light-dark(#f7d774,#7c6318)',PET='light-dark(#d9eef5,#2c4550)',WAT='light-dark(#8fc1ea,#2b5c8c)',CLY='light-dark(#c9a98d,#6a4f3b)',BRS='light-dark(#e2c65a,#7a671c)';
const neg=P=>P.map(([x,y])=>[x,-y]);
// ── 부품 도면 ── 옆판과 볼판은 회전축이 원점이고 위쪽이 화면의 위쪽이다
const S=D.side,yb=D.foot.t-S.pivot,ih=indexHoles(),side=sheet({w:290,h:302,x:-142,y:-116,k:3});
side.cut('SP',2,c=>{c.poly(neg(sidePoints())).circle(0,0,S.hole/2);ih.forEach(([x,y])=>c.circle(x,-y,S.hole/2));S.screws.forEach(([x,y])=>c.circle(x,-y,S.screw/2));return c});
side.cross(0,0,14);ih.forEach(([x,y])=>side.cross(x,-y,7));S.screws.forEach(([x,y])=>side.cross(x,-y,6));
side.dimH(-S.r,S.r,176,-yb).dimV(-S.r,-yb,-124,-S.r,String(S.r-yb)).dimV(0,-yb,-104,-S.r).dimV(138,-yb,-100,-60).dimH(-60,0,122,132).dimH(0,60,122,132).dimH(0,60,58,49).dimV(0,45,-20,0).leader(-3,-3,-40,-40,'5-Ø8.5').leader(-60,138,-46,104,'3-Ø4.5').leader(-61.5,-61.5,-92,-104,'R87');
ih.forEach(([x,y],i)=>side.text(x-15,-y+1.6,['90°','80°','70°','0°'][i],{z:14,w:700}));side.text(0,70,'각도 구멍은 회전축에서 75mm',{z:14});
const C=D.cheek,cheek=sheet({w:190,h:148,x:-88,y:-58,k:4});cheek.cut('CK',2,c=>c.poly(neg(cheekPoints())).circle(0,0,S.hole/2).circle(D.index.x,-D.index.y,S.hole/2)).cross(0,0,10).cross(D.index.x,-D.index.y,8);
cheek.dimH(-50,75,78,60).dimV(-39,60,-72,-50).dimV(0,60,-60,-50).dimH(0,60,70,52).dimV(0,45,88,65).dimH(-34,-8,-46,-39).dimH(8,34,-46,-39).dimH(34,75,-46,-39).dimV(-39,-30,96,34).leader(-3,3,-30,26,'2-Ø8.5').text(12,-12,'턱: 윗판의 홈에 끼움',{z:14});
const t=D.top,th=topHoles(),top=sheet({w:206,h:196,x:-96,y:-92,k:3.8});top.cut('TP',1,c=>{c.rect(-t.x,-t.z,2*t.x,2*t.z);th.forEach(([x,y,r])=>c.circle(x,y,r));topSlots().forEach(([x,y,w,h])=>c.rect(x,y,w,h));return c});th.forEach(([x,y,r],i)=>top.cross(x,y,i?6:12));
top.dimH(-t.x,t.x,84,t.z).dimV(-t.z,t.z,-78,-t.x).dimH(-t.post,t.post,-78,-4).dimV(-t.post,t.post,78,4).leader(6,-6,22,-14,'Ø16.5').leader(25.5+2,25.5+1,44,18,'6-Ø5.5').leader(-t.post,-4.5,-46,-20,'2-Ø9').leader(24,59,40,44,'4-26.3×9.3').text(-36,13,'Ø72 원 위에 45°로 4개',{z:13});
const Fn=D.fin,FP=finPoints(0).map(([x,y])=>[x,Fn.y-y]),fin=sheet({w:176,h:286,x:-36,y:-18,k:3});fin.cut('FN',4,c=>c.poly(FP));
fin.dimV(0,Fn.root,-14,0).dimV(Fn.sweep,Fn.sweep+Fn.tip,122,Fn.span).dimV(0,Fn.sweep+Fn.tip,134,Fn.span).dimH(0,Fn.span,254,Fn.sweep+Fn.tip).dimV(0,Fn.sweep,14,Fn.span).text(10,38,'뿌리: 날개 통에 접착',{rot:-90,z:14});
{const X=v=>(v+36)*3,Y=v=>(v+18)*3;fin.raw(`<path d="M${X(40)} ${Y(92)}L${X(78)} ${Y(152)}m-2 -13l2 13-12-5M${X(40)} ${Y(92)}l2 13m-2-13l12 5" fill="none" stroke="var(--red)" stroke-width="2"/>`).text(70,122,'나뭇결',{rot:57,z:15,c:'var(--red)'}).text(58,22,'위쪽이 기수 방향',{an:'start',z:14})}
// 고정대: 단면과 위에서 본 모양. y는 윗판에서의 높이에 -를 붙인 값
const hd=sheet({w:226,h:142,x:-64,y:-114,k:4.4}),hbar=(s,r0,r1,a,z,f)=>[-1,1].forEach(q=>s.rect(q>0?r0:-r1,-z,r1-r0,z-a,0,f));
hbar(hd,24,48,0,H.footH,TEA);hbar(hd,24,29,H.footH,H.cavH,TEA);hbar(hd,H.bore/2,29,H.cavH,H.roof,TEA);hbar(hd,H.bore/2,H.col/2,H.roof,H.mouth,TEA);hbar(hd,H.bore/2,H.stem/2,H.mouth,H.mouth+H.stemH,TEA);
hd.center(0,-104,0,8).hidden(9.5,-H.pinY-2.1,16.5,-H.pinY-2.1).hidden(9.5,-H.pinY+2.1,16.5,-H.pinY+2.1).leader(16.5,-H.pinY,30,-90,'Ø4.2, 깊이 7');
hd.dimH(-48,48,20,0,'Ø96').dimH(-24,24,11,0,'Ø48').dimV(-H.mouth,0,-54,-16.5).dimV(-H.mouth-H.stemH,-H.mouth,-30,-10.7).dimV(-H.roof,0,42,29).dimV(-H.cavH,-H.roof,34,29).leader(-16.5,-60,-30,-60,'Ø33').leader(-29,-16,-36,-22,'Ø58').leader(10.65,-93,26,-104,'Ø21.3').leader(H.bore/2,-45,26,-48,'Ø16.3');
{const cx=112,cy=-52;hd.circle(cx,cy,48).circle(cx,cy,29).circle(cx,cy,H.col/2).circle(cx,cy,H.bore/2);for(let k=0;k<8;k++){const a=k*Math.PI/4,c=Math.cos(a),s=Math.sin(a),q=(r,u)=>[cx+r*c-u*s,cy+r*s+u*c];hd.poly([q(16.5,-2.7),q(18.2,-2.7),q(18.2,2.7),q(16.5,2.7)],true,'var(--ink)')}
[[36,45],[36,135],[36,225],[36,315],[38,90],[38,270]].forEach(([r,a])=>hd.circle(cx+r*Math.cos(a*RAD),cy+r*Math.sin(a*RAD),2.75));[-38,38].forEach(x=>hd.circle(cx+x,cy,4.5));hd.pitch(cx,cy,36).cross(cx,cy,51).text(cx,8,'위에서 본 모양',{z:15}).leader(cx+2,cy+18,cx+16,cy+58,'홈 8개, 5.4×1.7').leader(cx-25.5,cy-25.5-2.7,cx-30,cy-56,'6-Ø5.5').leader(cx-38,cy+4.5,cx-45,cy+52,'2-Ø9')}
const lk=sheet({w:232,h:122,x:-54,y:-54,k:4.4});lk.circle(0,0,R.d/2,ORG).circle(0,0,R.id/2,'var(--board)');for(let k=0;k<4;k++){const a=k*Math.PI/2,c=Math.cos(a),s=Math.sin(a),q=(r,u)=>[r*c-u*s,r*s+u*c],e=Math.sqrt((R.d/2)**2-36);lk.poly([q(e,-6),q(R.lugR,-6),q(R.lugR,6),q(e,6)],false).circle(...q(38,0),k%2?2.75:2.1)}
lk.cross(0,0,47).dimH(-38,38,52,3).dimH(-44,44,62,6).leader(13,-12.7,30,-30,'Ø36.4').leader(-15.6,-15.5,-30,-34,'Ø44').leader(38,-2.1,46,-16,'2-Ø4.2').leader(2.7,-38,14,-46,'2-Ø5.5');
{const x=108,y=-6;[[x-22,R.id/2],[x+R.id/2,0]].forEach(([a])=>lk.rect(a,y-26+6,3.8,26,0,ORG));lk.rect(x-44,y,22,6,0,ORG).rect(x+22,y,22,6,0,ORG).dimV(y-20,y+6,x+54,x+22).dimV(y,y+6,x-50,x-44).center(x,y-28,x,y+14).text(x,y+22,'잠금 고리의 단면',{z:14})}
lk.rect(118,30,2.65,8,0,TEA).rect(118+18.65,30,2.65,8,0,TEA).dimH(118,139.3,48,38,'Ø21.3').dimV(30,38,146,139.3).leader(121,31,112,22,'Ø16').text(129,56,'윗링의 단면',{z:14});
const B=D.base,bd=sheet({w:520,h:262,x:-240,y:-64,k:2.3});D.foot.x.forEach(x=>bd.rect(x-30,0,60,18,0,PLY));bd.rect(B.x[0],-B.h,B.x[1]-B.x[0],B.h,0,DARK).dimH(B.x[0],B.x[1],-50,-B.h).dimV(-B.h,0,-196,B.x[0]).dimV(0,18,-196,-165).dimH(D.foot.x[0],D.foot.x[1],36,18).hidden(0,-B.h,0,0).text(6,-15,'회전축의 자리',{an:'start',z:14}).dimH(B.x[0],0,56,0).text(120,-15,'받침목, 폭 140',{z:15});
bd.rect(-170,100,360,60,0,PLY).circle(-155,130,4.5).circle(175,130,4.5).cross(-155,130,10).cross(175,130,10).dimH(-170,190,184,160).dimV(100,160,204,190).dimH(-155,175,172,134).leader(-155,125.5,-130,112,'2-Ø9').text(10,124,'가로 발 (2개)',{z:15});
// 로켓의 겉모양. y는 주둥이에서의 높이에 -를 붙인 값
const out=(f,a,z,n=40)=>[...Array(n+1).keys()].map(i=>[f(a+(z-a)*i/n),-(a+(z-a)*i/n)]),mir=P=>[...P,...[...P].reverse().map(([x,y])=>[-x,y])];
const bottleP=mir([[b.root/2,0],[b.root/2,-b.ringY[0]],[b.ring/2,-b.ringY[0]],[b.ring/2,-b.ringY[1]],...out(bottleR,b.ringY[1]+.01,b.len,70)]);
const noseP=mir([[rs,-(D.rim-10)],...out(D.noseR,D.rim,D.noseTop-.01,30)]),finP=k=>finPoints(rs).map(([x,y])=>[k*x,-y]);
const rocket=(s,part=(r,f)=>f(s))=>{part('FN',s=>s.poly(finP(1),true,RED).poly(finP(-1),true,RED));part('BT',s=>s.poly(bottleP,true,PET));part('FS',s=>s.rect(-rs,-D.fs.y[1],b.d,70,0,YEL));part('NC',s=>s.poly(noseP,true,'var(--board)').rect(-rs-3,-D.rim-8,b.d+6,8,1,'var(--line)'));part('PC',s=>s.rect(-29,-b.len-37,58,36,4,ORG));part('CW',s=>s.poly(mir(out(y=>D.noseR(y)-1,D.clay.y0,D.clay.y1,6)),true,CLY));part('NB',s=>s.circle(0,-D.ballY,D.nose.ball/2,YEL));part('BY',s=>s.rect(-D.bay.r,-D.rim,2*D.bay.r,60,0,'none').line(-rs,-D.bay.y[0]-14,-D.bay.r,-D.bay.y[0]-14).line(rs,-D.bay.y[0]-14,D.bay.r,-D.bay.y[0]-14));return s};
const rk=sheet({w:600,h:560,x:-235,y:-494,k:1.45});rocket(rk);rk.dimV(-D.len,0,-190,0,f0(D.len)).dimV(-Fn.y,-(Fn.y-Fn.root),-62,-rs).dimV(-D.fs.y[0],0,-84,-30).dimV(-b.len,0,176,0).dimV(-D.rim,-D.bay.y[0],72,48).dimV(-D.bay.y[0],0,100,48).dimV(0,-(Fn.y-Fn.sweep-Fn.tip),166,153).dimH(-rs,rs,30,-140,'Ø94.4').center(0,-484,0,24);
rk.leader(23,-D.noseTop,50,-430,'잘린 면 Ø46').leader(30,-D.clay.y0-6,62,-400,'점토 60g');
{const cx=236,x=y=>-y;rk.poly(bottleP.map(([a,y])=>[a+cx,y]),true,PET);[[D.nose.cut],[145],[205],[275]].forEach(([y])=>rk.raw(`<path d="M${(cx-58+235)*1.45} ${(494-y)*1.45}H${(cx+58+235)*1.45}" stroke="var(--red)" stroke-width="2.5" stroke-dasharray="9 5"/>`));
[[97,'기수 95'],[175,'통 60'],[240,'통 70']].forEach(([y,s])=>rk.text(cx,-y+3,s,{z:15,w:700}));rk.dimV(-50,0,330-28,cx+16).dimV(-145,-50,330-28,cx+50).dimV(-205,-145,330-28,cx+50).dimV(-275,-205,330-28,cx+50).text(cx,-330,'두 번째 병을 자르는 자리',{z:15,w:700}).text(cx,26,'주둥이',{z:14})}
// 밀봉부의 확대 단면
const sl=sheet({w:150,h:98,x:-62,y:-124,k:7});{const m=88;[-1,1].forEach(q=>{const X=(a,z)=>q>0?a:-z,r=(a,z,y0,y1,f)=>sl.rect(X(a,z),-y1,z-a,y1-y0,0,f);
r(H.bore/2,H.col/2,40,m,TEA);r(H.bore/2,H.stem/2,m,m+8,TEA);r(U.d/2-U.t,U.d/2,40,124,STL);r(D.ring2.id/2,D.ring2.d/2,m+11.5,m+19.5,TEA);
sl.poly([[b.bore/2,m],[b.root/2,m],[b.root/2,m+15.4],[b.ring/2,m+15.4],[b.ring/2,m+17],[b.shank/2,m+17],[b.shank/2,m+22],[bottleR(28),m+28],[bottleR(28)-.8,m+28],[b.shank/2-1.6,m+22],[b.bore/2,m+20]].map(([a,y])=>[q*a,-y]),true,PET);sl.circle(q*(U.d/2+1.47),-(m+9.75),1.6,'var(--ink)');
r(D.tie.r,D.tie.r+1.3,40,m+17,'var(--line)');r(D.tie.r+1.3-4.2,D.tie.r+1.3,m+17,m+23.5,'var(--line)');r(R.id/2,R.d/2,m+R.top-R.h,m+R.top,ORG);r(R.d/2,R.lugR,m+R.top-R.h,m+R.top-R.h+6,ORG)});
sl.center(0,-123,0,-38).dimH(-b.bore/2,b.bore/2,-120,-107,'병목 안지름 21.72').leader(9.4,-97.8,50,-94,'O링 3.53').leader(6,-116,26,-119,'발사관 Ø15.88').leader(14.6,-108,50,-114,'케이블 타이의 머리').leader(15.5,-104,50,-104,'병목의 고리 Ø33').leader(21,-92,50,-84,'잠금 고리').leader(13,-60,50,-60,'고정대').leader(17.3,-52,50,-50,'케이블 타이').leader(-9.5,-103,-30,-112,'윗링').leader(-9.5,-92,-34,-94,'고정대의 목').dimV(-m-23.5,-m+2.5,-50,-22,'26')}
// 배관 연결도
const pp=sheet({w:300,h:112,x:0,y:0,k:3.6});pp.rect(12,50,54,20,3,BRS).text(39,62,'발 펌프',{z:15,w:700}).line(66,60,84,60).rect(84,52,26,16,2,BRS).text(97,62,'주입 밸브',{z:14}).line(110,60,122,60).rect(122,48,80,24,3,STL).text(162,62,'분배기',{z:15,w:700});
pp.line(136,48,136,34).circle(136,24,10,'var(--board)').line(136,24,140,18).text(136,10,'압력계',{z:14}).line(162,48,162,36).rect(149,18,26,18,2,BRS).text(162,26,'안전밸브',{z:14}).text(162,32,'4bar',{z:14,w:700}).line(188,48,188,36).rect(177,18,26,18,2,RED).text(190,28.5,'배기 밸브',{z:14}).line(202,60,232,60).text(212,56,'호스 10m',{z:14}).rect(232,52,52,16,2,STL).text(258,62,'발사관, 병',{z:15,w:700}).text(97,82,'체크 밸브 내장',{z:13}).text(162,84,'사람이 있는 곳',{z:15,w:700}).text(258,84,'발사대',{z:15,w:700}).hidden(224,8,224,100).text(224,106,'사이의 거리 10m',{z:14});
drawSheets($('sheets'),[
 {ref:'SP',name:'옆판',mat:'자작나무 합판 9mm',q:2,s:side,print:1,note:'두 장이 같습니다. 회전축 구멍과 각도 구멍의 거리 75mm가 중요한 치수입니다. 구멍 사이의 폭은 4.6mm입니다.'},
 {ref:'CK',name:'볼판',mat:'자작나무 합판 9mm',q:2,s:cheek,print:1,note:'옆판과 겹쳐 회전축 구멍에 볼트를 끼운 상태에서 네 각도의 구멍이 모두 맞는지 확인합니다.'},
 {ref:'TP',name:'윗판',mat:'자작나무 합판 9mm',q:1,s:top,print:1,note:'가운데는 발사관, Ø72 원의 4개는 M5×25 볼트, 위아래 2개는 안내 볼트, 좌우의 Ø9 2개는 발사 줄이 지나는 구멍입니다.'},
 {ref:'FN',name:'안정 날개',mat:'발사 판재 3mm',q:4,s:fin,print:1,note:'나뭇결을 앞전과 나란하게 놓습니다. 앞전을 둥글게, 뒷전을 얇게 다듬습니다. DXF의 나뭇결 방향은 도면의 붉은 화살표와 같습니다.'},
 {ref:'HB',name:'고정대',mat:'PETG, 3D 프린터',q:1,s:hd,wide:1,note:'왼쪽은 가운데를 자른 단면입니다. 케이블 타이의 홈은 천장(높이 22~30mm)을 지납니다.'},
 {ref:'RC',name:'잠금 고리와 윗링',mat:'PETG, 3D 프린터',s:lk,wide:1,note:'잠금 고리의 안쪽 면을 사포로 매끄럽게 다듬으면 당기는 힘이 줄어듭니다. 좌우의 구멍에는 발사 줄을, 위아래의 구멍에는 안내 볼트를 끼웁니다.'},
 {ref:'BB',name:'받침목과 가로 발',mat:'목재',s:bd,wide:1,note:'위쪽 그림은 앞에서 본 모습입니다. 옆판의 가운데를 회전축의 자리에 맞춥니다.'},
 {ref:'BT',name:'로켓의 조립 치수와 병을 자르는 자리',mat:'1.5L 탄산음료병 2개',s:rk,wide:1,note:'치수는 병의 주둥이 끝에서 측정한 높이입니다. 압력을 받는 병은 자르거나 구멍을 내지 않습니다. 병의 모양은 제품마다 다르므로 실제 병의 원통 부분에 맞춰 옮깁니다.'},
 {ref:'OR',name:'밀봉부와 잠금 장치의 단면',mat:'조립한 상태',s:sl,wide:1,note:'O링은 틈 2.92mm에 굵기 3.53mm를 끼우므로 17% 눌립니다. 잠금 고리가 30mm 내려가면 윗면이 케이블 타이의 머리보다 아래에 놓입니다.'},
 {ref:'MF',name:'배관 연결도',mat:'1/4 나사, 정격 10bar 이상',s:pp,wide:1,note:'모든 나사에 나사 밀봉 테이프를 감습니다. 안전밸브와 분배기 사이에는 다른 밸브를 넣지 않습니다.'}]);

// ── 조립도 ── 왼쪽은 앞에서 본 전체, 오른쪽은 잠금 장치의 확대 단면(3배)
const A=sheet({w:900,h:850,x:-262,y:-812,k:1.25}),T=D.yT,M=D.yM,bx=(r,x0,y0,x1,y1,f)=>A.part(r,s=>s.rect(x0,-y1,x1-x0,y1-y0,0,f));
bx('FT',-165,0,-105,18,PLY);bx('FT',185,0,245,18,PLY);bx('BB',-170,18,250,56,DARK);A.part('SP',s=>s.poly(sidePoints().map(([x,y])=>[x,-y-S.pivot]),true,PLY));A.part('CK',s=>s.poly(cheekPoints().map(([x,y])=>[x,-y-S.pivot]),true,DARK));bx('TP',-62,T-9,62,T,PLY);
bx('AF',-13,T-73,13,T-15,BRS);bx('HB',-48,T,48,T+8,TEA);bx('HB',-29,T+8,29,T+30,TEA);bx('HB',-16.5,T+30,16.5,M,TEA);
A.part('CD',s=>s.line(-38,-(M-2.5),-38,-65).line(38,-(M-2.5),38,-65).line(-38,-65,225,-65).line(225,-65,300,-20));
const sub=(x,y,f)=>{const g=sheet({w:900,h:850,x:-262-x,y:-812-y,k:1.25});return f(g)};
rocket(A,(r,f)=>sub(0,-M,s=>{s.part(r,f);const v=s.svg('');A.raw(v.slice(v.indexOf('>')+1,v.lastIndexOf('</svg>')))}));
bx('LT',-7.9,T+30,7.9,M+U.top,STL);bx('RC',-22,M+R.top-26,22,M+R.top,ORG);bx('RC',-44,M-2.5,44,M+3.5,ORG);A.part('LP',s=>s.line(16,-(T+80),62,-(T+80)).circle(70,-(T+80),8));A.part('IP',s=>s.circle(60,-130,9,STL));A.part('PV',s=>s.circle(0,-S.pivot,7,STL));
bx('CB',320,0,540,12,DARK);bx('MF',375,14,485,40,STL);A.part('HS',s=>s.poly([[6,-150],[60,-96],[110,-66],[190,-66],[260,-58],[300,-30],[340,-27],[375,-27]],false));A.part('GA',s=>s.line(396,-40,396,-56).circle(396,-81,26,'var(--board)').line(396,-81,408,-98));A.part('SV',s=>s.rect(428,-74,16,34,0,BRS).circle(436,-82,7));A.part('BV',s=>s.rect(460,-80,16,40,0,BRS).rect(466,-56,5,34,0,RED));A.part('TV',s=>s.rect(485,-32,34,10,0,BRS));
A.balloon(-150,-37,-222,-62,'BB').balloon(-135,-8,-222,-14,'FT').balloon(-70,-110,-150,-130,'SP').balloon(-40,-130,-150,-178,'CK').balloon(0,-S.pivot,-150,-226,'PV').balloon(60,-130,130,-130,'IP').balloon(56,-T+4,130,-178,'TP').balloon(8,-(T-60),130,-92,'AF').balloon(-38,-240,-110,-274,'CD').balloon(-26,-(T+20),-196,-252,'HB').balloon(70,-(T+80),176,-262,'LP').balloon(44,-M,176,-302,'RC')
 .balloon(0,-(M+150),-120,-440,'LT').balloon(-30,-(M+240),-120,-560,'BT').balloon(30,-(M+170),120,-490,'FS').balloon(110,-(M+30),186,-372,'FN').balloon(48,-(M+290),120,-606,'BY').balloon(-10,-(M+335),-120,-630,'PC').balloon(44,-(M+345),120,-660,'NC').balloon(10,-(M+390),-120,-700,'CW').balloon(14,-(M+440),100,-752,'NB')
 .balloon(230,-63,250,-116,'HS').balloon(396,-100,372,-140,'GA').balloon(436,-84,436,-140,'SV').balloon(470,-78,500,-140,'BV').balloon(512,-27,556,-70,'TV').balloon(384,-27,346,-84,'MF').balloon(530,-6,572,-24,'CB').text(30,26,'전체 (조작반은 실제로 10m 떨어진 곳)',{w:700,z:16});
// 확대 단면
{const ox=400,oy=-330,k=3,E=(r,a,z,h0,h1,f,both=1)=>A.part(r,s=>(both?[-1,1]:[1]).forEach(q=>s.rect(ox+(q>0?a:-z)*k,oy-h1*k,(z-a)*k,(h1-h0)*k,0,f))),X=v=>ox+v*k,Y=h=>oy-h*k;
A.raw(`<rect x="${(X(-66)+262)*1.25}" y="${(Y(124)+812)*1.25}" width="${132*k*1.25}" height="${164*k*1.25}" rx="8" fill="none" stroke="var(--line)" stroke-width="2"/>`);
E('TP',8.25,62,-9,0,PLY);E('HB',24,48,0,8,TEA);E('HB',24,29,8,22,TEA);E('HB',8.15,29,22,30,TEA);E('HB',8.15,16.5,30,88,TEA);E('HB',8.15,10.65,88,96,TEA);E('LT',7.14,7.94,-39,122,STL);E('SC',8,17,0,13,'var(--soft)');E('AF',8,14,-29,-15,BRS);E('AF',0,12.5,-39,-29,BRS);E('RR',8,10.65,99.5,107.5,TEA);
A.part('OR',s=>[-1,1].forEach(q=>s.circle(X(q*9.4),Y(97.8),1.5*k,'var(--ink)')));A.part('BT',s=>[-1,1].forEach(q=>s.poly([[b.bore/2,88],[12.1,88],[12.1,103.4],[16.5,103.4],[16.5,105],[13.1,105],[13.1,110],[bottleR(34),122],[bottleR(34)-.7,122],[11.8,110],[b.bore/2,108]].map(([r,h])=>[X(q*r),Y(h)]),true,PET)));
A.part('CT',s=>[-1,1].forEach(q=>s.poly([[16.55,14],[17.85,14],[17.85,111.5],[13.65,111.5],[13.65,105.05],[16.55,105.05]].map(([r,h])=>[X(q*r),Y(h)]),true,'var(--ink)').rect(q>0?X(16.2):X(-20.4),Y(21.9),4.2*k,6.5*k,0,'var(--ink)')));
E('RC',18.2,22,85.5,111.5,ORG);E('RC',22,44,85.5,91.5,ORG);A.part('GP',s=>[-1,1].forEach(q=>{s.rect(X(q*38)-2.5*k,Y(101),5*k,110*k,0,STL).rect(X(q*38)-4.5*k,Y(12),9*k,4*k,0,STL).rect(X(q*38)-4.5*k,Y(96.5),9*k,5*k,0,STL).rect(X(q*38)-4.5*k,Y(-9),9*k,3.5*k,0,STL);const P=[];for(let i=0;i<=24;i++)P.push([X(q*38+(i%2?4:-4)),Y(12+73.5*i/24)]);s.poly(P,false)}));A.part('LP',s=>s.rect(X(9.5),Y(82),21*k,4*k,0,'var(--red)'));
A.balloon(X(9.4),Y(97.8),X(-46),Y(116),'OR').balloon(X(9.5),Y(104),X(-26),Y(118),'RR').balloon(X(15.5),Y(108.5),X(34),Y(117),'CT').balloon(X(20),Y(101),X(54),Y(108),'RC').balloon(X(38),Y(60),X(56),Y(60),'GP').balloon(X(28),Y(80),X(56),Y(80),'LP').balloon(X(12),Y(6),X(-56),Y(20),'SC').balloon(X(-14),Y(60),X(-56),Y(62),'HB').balloon(X(13),Y(-22),X(40),Y(-26),'AF').balloon(X(-7.5),Y(-14),X(-40),Y(-26),'LT').balloon(X(50),Y(-4),X(58),Y(16),'TP').text(ox,Y(-48),'잠금 장치의 확대 단면 (3배)',{w:700,z:16})}
$('asm').innerHTML=A.svg('물 로켓과 발사대의 조립도');
const pick=mechPick(PARTS,'RC');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:waterRocketBuild,pick,rate:1,dir:[.35,.3,1]});mechFigures('water-rocket',PARTS,STEPS,waterRocketBuild,[.45,.35,1]);

// ── 첫 화면 ── 비행 경로(같은 배율)와 추력 곡선
let chute=true,anim=0,sim=null;const fast={dt:1e-4,coast:5e-3},kx=6.2,x0=52,y0=318,ns='var(--onsign)';
const hero=(at=null)=>{const water=+$('hW').value,p=+$('hP').value,ang=+$('hA').value;if(at===null)sim=Rocket.fly(craft({water,p,ang,chute}),fast);const P=sim.P,X=x=>x0+x*kx,Y=y=>y0-y*kx,txt=(x,y,s,z=17,an='start',w=400)=>`<text x="${x}" y="${y}" font-size="${z}" text-anchor="${an}" font-weight="${w}" fill="${ns}">${s}</text>`;
 const end=at===null?1e9:at,path=[],N=Math.max(1,Math.floor(P.length/500));let cur=P[0];P.forEach((q,i)=>{if(q.t<=end){cur=q;if(i%N===0||i===P.length-1)path.push(X(q.x).toFixed(1)+' '+Y(q.y).toFixed(1))}});
 let s='';for(let m=0;m<=40;m+=10)s+=`<path d="M${x0} ${Y(m)}H${X(70)}" stroke="${ns}" stroke-opacity=".22"/>`+txt(x0-(m?8:16),Y(m)+5,m,17,'end');for(let m=10;m<=70;m+=10)s+=`<path d="M${X(m)} ${y0}v6" stroke="${ns}"/>`+txt(X(m),y0+21,m+(m===70?'m':''),17,'middle');
 s+=`<path d="M${x0-6} ${y0}H${X(74)}" stroke="${ns}" stroke-width="3"/>`+txt(x0-40,22,'높이 (m)',17);
 const all=P.filter((q,i)=>i%N===0||i===P.length-1).map(q=>X(q.x).toFixed(1)+' '+Y(q.y).toFixed(1));s+=`<path d="M${all.join('L')}" fill="none" stroke="${ns}" stroke-opacity=".45" stroke-width="2.5" stroke-dasharray="3 7" stroke-linecap="round"/>`;if(at!==null&&path.length>1)s+=`<path d="M${path.join('L')}" fill="none" stroke="#c8201c" stroke-width="4" stroke-linecap="round"/>`;
 const a=sim.apogee,show=at===null?a:cur;s+=`<circle cx="${X(a.x)}" cy="${Y(a.y)}" r="4" fill="${ns}"/>`;
 {const q=at===null?P[0]:cur,open=chute&&q.phase==='fall'&&q.t>a.t+.5,d=q.t<.02?ang:open?90:Math.atan2(q.vy,q.vx)*180/Math.PI,rx=X(q.x),ry=Y(q.y)-(q.y<2?14:0);s+=`<g transform="translate(${rx} ${ry}) rotate(${90-d})"><path d="M-6 13V-7q0-9 6-13 6 4 6 13V13z" fill="#fff" stroke="#17160f" stroke-width="2"/><path d="M-6 3l-7 13 7-3zM6 3l7 13-7-3z" fill="#c8201c" stroke="#17160f" stroke-width="1.5"/>${q.F>0?'<path d="M-4 15l4 22 4-22z" fill="#1c74c0"/>':''}</g>`;if(open)s+=`<path d="M${rx-20} ${ry-38}a20 18 0 0 1 40 0zM${rx-20} ${ry-38}L${rx} ${ry-18}L${rx+20} ${ry-38}" fill="#e9782b" fill-opacity=".9" stroke="#17160f" stroke-width="1.6"/>`}
 // 오른쪽의 결과
 const rows=[['최고 고도',f1(a.y)+'m'],['최고 속도',f0(sim.vmax)+'m/s'],['최대 추력',f0(Math.max(...P.map(q=>q.F)))+'N'],['비행 시간',f1(sim.time)+'초'],['낙하 속도',f1(sim.vland)+'m/s']];rows.forEach(([n,v],i)=>s+=txt(694,30+i*50,n,17,'end')+txt(694,55+i*50,v,25,'end',700));
 // 추력 곡선
 const tb=sim.tb*1000,tm=Math.max(150,Math.ceil(tb/50)*50),fx=t=>x0+t/tm*(640-x0),fy=v=>468-v/240*96,Q=P.filter(q=>q.t<=sim.tb+1e-6);
 const seg=(ph,c)=>{const l=Q.filter(q=>q.phase===ph);if(l.length<2)return'';const n=Q[Q.indexOf(l[l.length-1])+1]||l[l.length-1],L=[...l,n];return`<path d="M${fx(L[0].t*1000).toFixed(1)} 468L${L.map(q=>fx(q.t*1000).toFixed(1)+' '+fy(q.F).toFixed(1)).join('L')}L${fx(n.t*1000).toFixed(1)} 468z" fill="${c}"/>`};
 s+=seg('tube','#1f7a86')+seg('water','#1c74c0')+seg('air','#e9782b')+`<path d="M${x0} 366V468H646" fill="none" stroke="${ns}" stroke-width="2"/>`;for(const v of[100,200])s+=`<path d="M${x0} ${fy(v)}H640" stroke="${ns}" stroke-opacity=".22"/>`+txt(x0-8,fy(v)+5,v,17,'end');for(let v=50;v<=tm;v+=50)s+=txt(fx(v),487,v,17,'middle');
 s+=txt(x0-40,360,'추력 (N)',17)+txt(694,487,'ms',17,'end');[['발사관','#1f7a86'],['물','#1c74c0'],['공기','#e9782b']].forEach(([n,c],i)=>s+=`<rect x="${[330,470,560][i]}" y="350" width="14" height="14" fill="${c}"/>`+txt([350,490,580][i],363,n,17));
 $('hs').innerHTML=s;$('hWo').textContent=water+'mL';$('hPo').textContent=f1(p)+'bar';$('hAo').textContent=ang+'°';
 if(at===null)$('say').textContent=(water===0?`물이 없으면 공기만 ${f0(tb)}ms 동안 분출합니다. 내보내는 질량이 작아 고도가 낮습니다.`:sim.tw?`물은 ${f0(sim.tw*1000)}ms 만에 모두 분출하고, 남은 공기가 ${f0(tb-sim.tw*1000)}ms 동안 더 밀어냅니다.`:`압력이 부족해 물이 다 나가기 전에 추력이 사라집니다.`)+` 병을 붙잡는 힘은 ${f0(D.force(p))}N입니다. `+(chute?sim.range<1?`낙하산이 펴지면 발사대 가까이에 초속 ${f1(sim.vland)}m로 내려옵니다.`:`낙하산이 펴지면 발사대에서 ${f0(sim.range)}m 떨어진 곳에 초속 ${f1(sim.vland)}m로 내려옵니다.`:sim.range<1?`낙하산이 펴지지 않으면 발사대 가까이에 초속 ${f0(sim.vland)}m로 부딪힙니다.`:`낙하산이 펴지지 않으면 ${f0(sim.range)}m 떨어진 곳에 초속 ${f0(sim.vland)}m로 부딪힙니다.`)};
['hW','hP','hA'].forEach(i=>$(i).oninput=()=>{cancelAnimationFrame(anim);hero()});
document.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{cancelAnimationFrame(anim);chute=e.dataset.c==='1';document.querySelectorAll('[data-c]').forEach(x=>x.setAttribute('aria-pressed',x===e));hero()});
$('hR').onclick=()=>{cancelAnimationFrame(anim);$('hW').value=D.water;$('hP').value=D.p.use;$('hA').value=90;hero()};
$('hF').onclick=()=>{cancelAnimationFrame(anim);hero();if(calm3())return;const st=performance.now();const step=n=>{const u=Math.max(0,(n-st)/1000),t=u<1.2?u*.12/1.2:.12+(u-1.2)*2.2;if(t>=sim.time)return hero();hero(t);anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)};
hero();

// ── 계산기 ── 압력은 사용 상한을 넘지 못한다
const val=(i,lo=0)=>{const e=$(i),v=+e.value,max=e.max===''?Infinity:+e.max;return Math.max(lo,Math.min(max,Number.isFinite(v)?v:lo))},on=(l,f)=>{l.forEach(i=>$(i).oninput=f);f()};
on(['j1','j2'],()=>{const p=val('j1'),d=val('j2',1),Ar=Math.PI/4*d*d*1e-6,v=Rocket.jet(p*1e5);$('j1o').textContent=`초속 ${f1(v)}m, ${f0(2*p*1e5*Ar)}N`;$('j1t').textContent=`1초에 ${f1(Rocket.rhoW*Ar*v)}kg의 물을 내보내는 비율입니다. 물 450mL라면 압력이 그대로일 때 ${f0(.45/(Rocket.rhoW*Ar*v)*1000)}ms에 모두 나갑니다. 발사대가 병을 붙잡는 힘은 추력의 절반인 ${f0(p*1e5*Ar)}N입니다.`});
on(['a1','a2','a3','a4','a5'],()=>{const p=val('a1',.1),water=Math.min(1400,val('a2')),m=val('a3',50),r=Rocket.fly(craft({p,water,m,Cd:val('a4',.05),wind:val('a5')}),fast),n=Rocket.fly(craft({p,water,m,Cd:val('a4',.05),chute:false}),fast);
 $('a1o').textContent=`${f1(r.apogee.y)}m`;$('a1t').textContent=`정점까지 ${f1(r.apogee.t)}초, 최고 속도 초속 ${f0(r.vmax)}m, 최대 가속도 ${f0(r.amax/9.81)}g입니다. 낙하산으로 내려오면 바람을 따라 ${f0(Math.abs(r.range))}m 이동하고, 펴지지 않으면 초속 ${f0(n.vland)}m(운동 에너지 ${f0(.5*m/1000*n.vland**2)}J)로 떨어집니다.`});
on(['s1','s2','s3','s4','s5'],()=>{const fin={...D.fin,root:val('s2',1),tip:val('s3',0),span:val('s4',1),sweep:val('s5')},cg=D.len-val('s1',1),q=D.stability({fin,cg}),w=D.stability({fin,cg,tail:0}),c=q.cal;$('s1o').textContent=`압력 중심 ${f0(q.x)}mm, 여유 ${f2(c)}배`;$('s1t').textContent=(c>=1?'안정합니다. 무게 중심이 압력 중심보다 병 지름의 1배 이상 앞에 있습니다.':c>0?'여유가 부족합니다. 기수의 추를 늘리거나 날개를 키워 1배 이상으로 만듭니다.':'불안정합니다. 발사하지 않습니다.')+` 병의 목 부분을 무시하면 ${f2(w.cal)}배입니다. 실제 값은 두 값 사이에 있습니다.`});
on(['h1','h2','h3'],()=>{const p=val('h1',.01),d=val('h2',1),t=val('h3',.05),s=D.hoop(p,t,d);$('h1o').textContent=`${f1(s)}MPa, 안전율 ${f2(D.yield/s)}`;$('h1t').textContent=`항복 강도 90MPa를 응력으로 나눈 값입니다. 병의 내압 6.9bar와 비교하면 ${f2(D.p.burst/p)}배의 여유가 있습니다. 병의 길이 방향 응력은 절반인 ${f1(s/2)}MPa입니다.`});
on(['m1','m2','m3'],()=>{const l=val('m1',.1),a=Math.min(89,val('m2')),e=val('m3');$('m1o').textContent=`${f1(l*Math.tan(a*RAD)+e)}m`;$('m1t').textContent=`각도를 2° 잘못 읽으면 ${f1(l*(Math.tan(Math.min(89,a+2)*RAD)-Math.tan(a*RAD)))}m의 오차가 생깁니다. 거리를 예상 고도와 비슷하게 잡아 각도가 45° 부근이 되게 합니다.`});
}
