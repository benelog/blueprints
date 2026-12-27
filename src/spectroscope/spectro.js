// 분광기 페이지의 도면, 조립도, 첫 화면 시뮬레이션, 계산기, 사진의 파장 보정 도구. 치수와 광학 계산은 data.js에 있다
{
drawParts(PARTS,'spectroscope-parts','접착제(포맥스는 순간접착제, MDF는 목공 풀), 검은색 절연 테이프, 종이테이프, 복사 용지');
const T=D.t,Hc=D.axis,f1=(v,n=1)=>v.toFixed(n),pts=P=>P.map(([u,v])=>[u,-v]);
// ── 부품 도면 ── y는 아래로 늘어난다. 앞에서 본 판은 위쪽 끝을 0으로 둔다. 크기와 위치는 data.js에서 계산하고, 직접 쓴 숫자는 치수선과 글자를 놓는 간격이다
// 레이저로 절단할 외형선만 cut으로 그려 DXF에 넣는다
const S=D.slit,H=D.box.y1,top=y=>H-y,ax=top(Hc),W=D.box.w,O=D.out,holes=`2-Ø${S.hole}`,sr0=S.hole/2;
// 창이 있는 판: 폭 w, 높이 h, 창의 폭과 높이 q, 볼트 구멍의 높이 bolts
const winPlate=(s,ref,w,h,q,bolts=[])=>{s.cut(ref,1,c=>{c.rect(-w/2,0,w,h).rect(-q[0]/2,ax-q[1]/2,...q);bolts.forEach(y=>c.circle(0,y,sr0))}).cross(0,ax,Math.max(...q)/2+4);bolts.forEach(y=>s.cross(0,y,5));return s};
const [sw,sh2]=S.win,bolts=[ax-S.boltY,ax+S.boltY],c0=D.cover,fp=winPlate(sheet({w:2*O+44,h:H+25,x:-O-20,y:-12,k:4.6}),'FP',2*O,H,S.win,bolts);
fp.dimH(-O,O,H+7,H).dimV(0,H,-O-11,-O).dimV(ax,H,-O-4,-4).dimV(...bolts,O+8,2).dimH(-sw/2,sw/2,ax+sh2/2+5,ax+sh2/2).dimV(ax-sh2/2,ax+sh2/2,sw/2+16.5,sw/2).dia(0,bolts[0],sr0,12,-6,holes);
const cp=winPlate(sheet({w:c0.w+46,h:c0.h+24,x:-c0.w/2-21,y:-12,k:5}),'CP',c0.w,c0.h,S.win,bolts);
cp.dimH(-c0.w/2,c0.w/2,c0.h+7,c0.h).dimV(0,c0.h,-c0.w/2-10,-c0.w/2).dimV(...bolts,c0.w/2+8,2).dimV(ax-sh2/2,ax+sh2/2,sw/2+16,sw/2).dimH(-sw/2,sw/2,ax+sh2/2+6,ax+sh2/2).dia(0,bolts[0],sr0,12,-6,holes).dimV(0,ax,-c0.w/2-5,-4);
const [bw,bh]=D.baffle.win,ba=winPlate(sheet({w:W+38,h:BOXH+20,x:-W/2-15,y:-6,k:5}),'BA',W,BOXH,D.baffle.win);
ba.dimH(-W/2,W/2,BOXH+7,BOXH).dimV(0,BOXH,-W/2-6,-W/2).dimV(ax-bh/2,ax+bh/2,-bw/2-12,-bw/2).dimH(-bw/2,bw/2,ax+bh/2+7,ax+bh/2).dimV(0,ax,W/2+9,4);
// 안쪽 면을 본 그림. 긴 옆판은 앞판에 닿는 끝이 오른쪽, 짧은 옆판은 왼쪽에 온다. 옆판은 앞판의 두께만큼 뒤(u=T)에서 시작한다
const fy=top(D.box.y0),bu=D.baffle.u-T,side=(ref,L,r,m)=>{const s=sheet({w:L+34,h:H+25,x:m?-12:-22,y:-8,k:3.6}),X=v=>m?L-v:v;s.cut(ref,1,c=>c.rect(0,0,L,H)).hidden(0,fy,L,fy).hidden(0,fy+T,L,fy+T).hidden(X(bu),0,X(bu),fy).hidden(X(bu+T),0,X(bu+T),fy);return s.dimH(0,L,H+8,H,f1(L)).dimV(0,H,X(-12),X(0)).dimV(fy+T,H,X(14),X(0)).dimH(X(0),X(bu),20,0).text(X(L*.72),fy-4,'바닥판이 붙는 자리').text(X(L*.72),ax-2,r).text(X(40),H-9,m?'앞판 쪽 →':'← 앞판 쪽')};
const sl=side('SL',D.sideL,'긴 옆판 (안쪽 면)',1),sr=side('SR',D.sideR,'짧은 옆판 (안쪽 면)');
const ang=f1(90-D.phi),slant=(ref,P,x0)=>{const Z=pts(P),L=Z[1][0],l=Z[2][0],w=Z[0][1],s=sheet({w:L+44,h:w*2+38,x:x0-26,y:-w-16,k:3.6});s.cut(ref,1,c=>c.poly(Z)).center(x0-4,0,L+6,0);return s.dimH(x0,L,w+13,w,f1(L-x0)).dimH(x0,l,-w-7,-w,f1(l-x0)).dimV(-w,w,x0-13,x0).text(L-28,w-5,ang+'°')};
const bt=slant('BT',D.basePts,T);bt.text(70,-6,'위에서 본 모양');const ld=slant('LD',D.lidPts,0);ld.text(80,-6,'위에서 본 모양');
const R=D.rear,ry=y=>R.h-y,rx=ry(Hc),ar=R.ap/2,[n0,n1]=R.notch,ny=ry(R.notchH),sq=R.slotW/2,[s1,s2]=R.slotS,[yb,yt]=R.slotY.map(ry),rp=sheet({w:REARW+40,h:R.h+28,x:R.s0-16,y:-10,k:4});
rp.cut('RP',1,c=>{c.poly([[R.s0,0],[R.s1,0],[R.s1,R.h],[n1,R.h],[n1,ny],[n0,ny],[n0,R.h],[R.s0,R.h]]).circle(0,rx,ar);R.slotS.forEach(s=>c.rect(s-sq,yt-sq,R.slotW,yb-yt+R.slotW,sq))}).cross(0,rx,ar+5);R.slotS.forEach(s=>rp.center(s,yt-6,s,yb+6));
rp.dimH(R.s0,n0,R.h+7,R.h).dimH(R.s0,R.s1,R.h+14,R.h).dimV(0,R.h,R.s0-9,R.s0).dimV(rx,R.h,R.s1+11,3).dimH(0,R.s1,rx-15,rx).dimH(s1,0,yt-10,rx+3).dimH(s2,s1,yt-10,yt-3).dimV(yt,yb,s1-12,s1-1).dimV(yb,R.h,s1+10,s1+2).dimH(n0,n1,ny-6,ny).dia(0,rx,ar,14,rx+21,'Ø'+R.ap).leader(s2+sq,yt+9,s2+8,30,`2-폭 ${R.slotW}`);
const F=pts(D.footPts),[ex,ey]=F[2].map(Math.ceil),gp=sheet({w:ex-F[0][0]+38,h:ey-F[0][1]+28,x:F[0][0]-20,y:F[0][1]-13,k:5});gp.cut('GP',1,c=>c.poly(F)).dimH(F[0][0],F[1][0],F[0][1]-4,F[0][1],f1(F[1][0]-F[0][0])).dimH(F[3][0],F[2][0],ey+6,F[2][1],f1(F[2][0]-F[3][0])).dimV(F[0][1],F[2][1],ex+6,F[2][0],f1(F[2][1]-F[0][1])).dimH(F[0][0],F[3][0],ey+6,F[0][1]);
// 선반의 세 조각은 자리를 유지한 채 DXF에 하나로 넣는다. y1은 선반, y2는 턱의 위쪽 끝
const h=D.shelf,y1=h.strip+8,y2=y1+h.depth+8,ye=y2+h.lip,hx=R.slotS.map(s=>s-h.s0).sort((a,b)=>a-b),sh=sheet({w:SHELFW+44,h:ye+22,x:-20,y:-6,k:4.4});sh.cut('SH',1,c=>{c.rect(0,0,SHELFW,h.strip).rect(0,y1,SHELFW,h.depth).rect(0,y2,SHELFW,h.lip);hx.forEach(x=>c.circle(x,h.hole,sr0))});hx.forEach(x=>sh.cross(x,h.hole,5));
sh.dimH(0,SHELFW,ye+7,ye).dimV(0,h.strip,-8,0).dimV(y1,y1+h.depth,-8,0).dimV(y2,ye,-8,0).dimV(0,h.hole,SHELFW+6,hx[1]+2).dimH(0,hx[0],-1,5).dimH(...hx,h.hole+7,h.hole).text(SHELFW/2-3,6,'뒤띠').text(SHELFW/2,y1+10.5,'선반').text(SHELFW/2,y2+5.5,'턱').leader(hx[1],h.hole+sr0,SHELFW+2,18,holes);
const fm=D.foam,fr=fm.ring/2,[fw,fh]=[fm.strip,fm.stripY].map(([a,b])=>b-a),fx=fr+18,fo=sheet({w:fx+fw+50,h:fm.ring+22,x:-fr-12,y:-fr-8,k:5});fo.rect(-fr,-fr,fm.ring,fm.ring).circle(0,0,fm.hole/2).cross(0,0,fm.hole/2+4).rect(fx,-fh/2,fw,fh).dimH(-fr,fr,fr+8,fr).dimV(-fr,fr,-fr-5,-fr).dimH(fx,fx+fw,fr+8,fh/2).dimV(-fh/2,fh/2,fx+fw+8,fx+fw).dia(0,0,fm.hole/2,5,-fr-4,'Ø'+fm.hole);
const plate=(ref,name,s,o)=>({ref,name,mat:`${T}mm 판`,q:1,s,print:1,...o});
drawSheets($('sheets'),[
plate('RP','휴대전화 판',rp,{wide:1,note:'휴대전화 쪽에서 본 그림입니다. 긴 구멍 두 개로 선반의 높이를 바꿉니다. 아래쪽 홈으로 벨크로 띠가 지나갑니다.'}),
plate('SL','긴 옆판',sl,{wide:1,note:'파선은 바닥판과 차광판이 붙는 자리입니다. 안쪽 면에 선을 옮겨 그으면 붙일 자리를 맞추기 쉽습니다. 파선은 절단하지 않으므로 DXF에 없습니다.'}),
plate('SR','짧은 옆판',sr,{wide:1}),
plate('BT','바닥판',bt,{wide:1,note:`비스듬한 변이 휴대전화 판의 각도를 정합니다. 긴 변과의 각도 ${ang}°를 가장 정확하게 자릅니다.`}),
plate('LD','뚜껑',ld,{wide:1}),
plate('FP','앞판',fp),plate('CP','덮개판',cp),plate('BA','차광판',ba),
plate('SH','선반',sh,{note:'세 조각을 직각으로 붙입니다. 뒤띠의 위쪽 끝에 선반을 올리고, 선반의 앞쪽 끝에 턱을 붙입니다. DXF에는 세 조각이 SH 하나로 들어 있습니다.'}),
plate('GP','버팀판',gp,{note:'위에서 본 모양입니다. 위쪽 변이 긴 옆판에, 오른쪽 변이 휴대전화 판에 붙습니다.'}),
{ref:'FM',name:'차광 스펀지',mat:`EVA 스펀지 ${fm.t}mm`,q:1,s:fo,print:1,note:'스펀지는 도면을 붙이고 칼로 자릅니다. DXF는 없습니다.'}]);

// ── 조립도 ── 왼쪽은 뚜껑을 뺀 평면, 오른쪽은 휴대전화 쪽에서 본 모습
// 얇은 면도날, 종이틀, 띠와 좁은 슬릿은 보이도록 두껍게 그린다: 면도날 1mm, 슬릿의 반폭 gap, 종이틀 2배
const C={m:'light-dark(#e5c88f,#6d5730)',o:'light-dark(#edb44a,#8a641c)',r:'light-dark(#dd7a75,#8c2f2b)',t:'light-dark(#86bcc4,#28626b)',d:'light-dark(#77756a,#8b897c)',s:'light-dark(#c9ccd2,#5a5d66)',g:'light-dark(#c9ecf7,#3e7f94)'};
const A=sheet({w:550,h:174,x:-44,y:-62,k:2.7}),q=(a,b,n0,n1)=>pts([toUV(a,n0),toUV(b,n0),toUV(b,n1),toUV(a,n1)]),pl=(ref,P,f)=>A.part(ref,s=>s.poly(P,true,f)),rc=(ref,x,y,w,h,f)=>A.part(ref,s=>s.rect(x,y,w,h,0,f));
const P=D.phone,gap=.5,fn=T+fm.t,pn=fn+P.t,[a0,a1]=D.strap.s,belt=D.strap.t+.1,at=(s,n)=>pts([toUV(s,n)])[0];
// 평면에서 광축의 양쪽에 있는 두 조각: 앞면 x, 두께 t, 안쪽 끝 a, 바깥쪽 끝 b
const pair=(ref,x,t,a,b,f)=>A.part(ref,s=>s.rect(x,-b,t,b-a,0,f).rect(x,a,t,b-a,0,f));
pl('GP',F,C.o);pl('BT',pts(D.basePts),'var(--board)');rc('SL',T,W/2,D.sideL,T,C.m);rc('SR',T,-O,D.sideR,T,C.m);pair('BA',D.baffle.u,T,bw/2,W/2,C.d);
pair('FP',0,T,sw/2,O,C.m);pair('CP',-1-T,T,sw/2,c0.w/2,C.r);pair('RB',-1,1,gap,D.blade.w,C.s);
A.part('RP',s=>{s.poly(q(R.s0,-ar,0,T),true,C.o).poly(q(ar,R.s1,0,T),true,C.o)});pl('GR',q(-D.card.w/2,D.card.w/2,-2*D.card.t,-.2),C.g);
A.part('FM',s=>s.poly(q(-fr,-fm.hole/2,T,fn),true,C.d).poly(q(fm.hole/2,fr,T,fn),true,C.d).poly(q(...fm.strip,T,fn),true,C.d));pl('SH',q(h.s0,h.s1,T,T+h.depth+T),C.t);pl('PH',q(P.cx-P.l,P.cx,fn,pn),C.s);
A.part('ST',s=>s.poly(q(a0,a1,-belt,0),true,C.d).poly(q(a0,a1,pn,pn+belt),true,C.d));
A.center(-30,0,D.L+6,0).poly([[0,0],at(0,0),at(0,46)],false);
A.dimH(0,D.L,-O-12,-O).dimH(0,D.baffle.u,O+17,O).dimV(-O,O,-26,0).text(D.L+12,-O+4,D.phi+'°');
A.balloon(-T/2-1,c0.w/2-5,-22,48,'CP').balloon(-.5,12,-34,36,'RB').balloon(T/2,-O+1,-14,-46,'FP').balloon(60,18,60,56,'BT').balloon(130,W/2+T/2,130,56,'SL').balloon(130,-W/2-T/2,130,-52,'SR').balloon(D.baffle.u+T/2,-18,86,-14,'BA').balloon(...at(R.s1-4,T/2),168,-52,'RP').balloon(...at(-22,-1),186,12,'GR').balloon(D.L-4,42,176,66,'GP').balloon(...at(-14,T+fm.t/2),252,-14,'FM').balloon(...at(h.s0+6,T+h.depth-1),300,88,'SH').balloon(...at(-60,fn+P.t/2),286,30,'PH').balloon(...at((a0+a1)/2,pn+1),296,58,'ST').text(100,92,'위에서 본 모습 (뚜껑 생략)',{w:700});
// 오른쪽 그림. 벨크로 띠는 홈의 윗면에서 휴대전화의 위쪽까지 보인다
{const ox=452,oy=v=>62-v,x=s=>ox+s,sy=D.shelfY,pt=sy+P.w,by=sy-T-h.hole;rc('RP',x(R.s0),oy(R.h),REARW,R.h,C.o);A.part('FM',s=>s.rect(x(-fr),oy(Hc+fr),fm.ring,fm.ring,0,C.d).circle(x(0),oy(Hc),fm.hole/2,'var(--board)').rect(x(fm.strip[0]),oy(fm.stripY[1]),fw,fh,0,C.d));A.part('PH',s=>s.rect(x(P.cx-P.l),oy(pt),P.l,P.w,8,'none').circle(x(0),oy(Hc),4,C.s));
A.part('SH',s=>s.rect(x(h.s0),oy(sy-T+h.lip),SHELFW,h.lip,0,C.t).rect(x(h.s0),oy(sy-T),SHELFW,h.strip,0,C.t));R.slotS.forEach(s=>A.part('BR',k=>k.rect(x(s)-sq,oy(R.slotY[1]+sq),R.slotW,yb-yt+R.slotW,sq).circle(x(s),oy(by),2.8,C.s)));A.part('ST',s=>s.rect(x(a0),oy(pt+1),a1-a0,pt+1-R.notchH,0,C.d));
A.cross(x(0),oy(Hc),ar+1).dimV(oy(Hc),oy(0),x(R.s1+10),x(6)).dimV(oy(sy),oy(0),x(R.s0-10),x(h.s0)).balloon(x(28),oy(pt-7),x(46),oy(116),'PH').balloon(x(R.s1-8),oy(10),x(46),oy(-12),'RP').balloon(x(h.s1-4),oy(sy+1),x(-10),oy(30),'SH').balloon(x(s1),oy(by),x(-34),oy(-12),'BR').balloon(x(14),oy(80),x(20),oy(98),'FM').balloon(x((a0+a1)/2),oy(pt-3),x(-104),oy(116),'ST').text(x(-60),92,'휴대전화 쪽에서 본 모습',{w:700})}
$('asm').innerHTML=A.svg('분광기 조립도');
const pick=mechPick(PARTS,'GR');mechView($('v3'),{parts:PARTS,steps:STEPS,build:spectroBuild,pick,rate:1,dir:[.45,.8,-.9]});mechFigures('spectroscope',PARTS,STEPS,spectroBuild,[-.55,.5,1]);

// ── 첫 화면 ──
const tx=(x,y,s,a='middle',z=16,w=400,c='var(--onsign)')=>`<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`,re=(x,y,w,h,f,o='')=>`<rect x="${f1(x,2)}" y="${f1(y,2)}" width="${f1(w,2)}" height="${f1(h,2)}" fill="${f}" ${o}/>`;
const hero=()=>{const id=$('hS').value,N=+$('hN').value,w=+$('hW').value,b=blur(w,N),sp=spectrum(id,b.all,.5),K=1.8,X=u=>130+u*K,Y=z=>108+z*K,po=(P,f)=>`<path d="M${P.map(([a,c])=>f1(X(a))+' '+f1(Y(c))).join('L')}z" fill="${f}"/>`,ink='#17160f',e0=Math.max(.8,w*2);
  let g=po(pts(D.basePts),'#fff6d6')+re(X(-T-1),Y(-O),(2*T+1)*K,(O-e0)*K,ink)+re(X(-T-1),Y(e0),(2*T+1)*K,(O-e0)*K,ink)+re(X(T),Y(-O),D.sideR*K,T*K,ink)+re(X(T),Y(W/2),D.sideL*K,T*K,ink)+[-W/2,bw/2].map(v=>re(X(D.baffle.u),Y(v),T*K,(W-bw)/2*K,ink)).join('');
  g+=`<circle cx="${X(-52)}" cy="${Y(0)}" r="22" fill="${id==='led'?'#eaf4ff':id==='bulb'?'#ffc46b':'#fffef2'}" stroke="${ink}" stroke-width="3"/>`+tx(4,Y(0)+44,'광원','start')+tx(X(-8),Y(0)+72,'슬릿')+tx(X(60),Y(0)-12,'상자');
  const ln=(P,c,s,o=1)=>`<path d="M${P.map(([a,d])=>f1(X(a))+' '+f1(Y(d))).join('L')}" fill="none" stroke="${c}" stroke-width="${s}" opacity="${f1(o,2)}"/>`;
  g+=ln([[-39,0],[D.L,0]],'#e0a100',3);
  // 휴대전화 판, 격자, 휴대전화. 휴대전화는 광선이 보이게 판에서 조금 떼어 그린다
  const gap=44;g+=po(q(-84,-ar,0,T),'#e9a21b')+po(q(ar,R.s1,0,T),'#e9a21b')+po(q(-D.card.w/2,D.card.w/2,-2.5,-.4),'#2c9fc4')+tx(X(D.L)-34,Y(0)+30,'격자');
  for(let l=400;l<=700;l+=10){const t=camTan(l,N),v=sp[(l-380)*2][1];if(t===null)continue;const e=gap+3;g+=ln([pts([toUV(0)])[0],pts([toUV(t*e,e)])[0]],waveCss(l),2.4,Math.max(.12,v))}
  g+=po(q(-80,D.phone.cx,gap+3,gap+11),'#4a4d55')+po(q(-7,7,gap+1,gap+3),ink);
  g+=tx(696,60,'스마트폰','end');
  // 카메라의 화면. 가로 위치는 tan에 비례한다
  const tm=Math.tan(halfFov()*RAD),cx=t=>350+320*t/tm,y1=314;g+=tx(30,y1-10,'1배 카메라 화면에서 스펙트럼이 차지하는 자리','start')+re(30,y1,640,44,'#0c0b07','rx="4"');
  const z=-Math.tan(D.phi*RAD);if(-z<tm)g+=re(cx(z),y1+6,Math.max(2,w*6),32,'#fff')+tx(cx(z)+Math.max(10,w*6+6),y1+28,'0차 (슬릿)','start',14,400,'#fff');
  let last=null;sp.forEach(([l,v],i)=>{if(i%2)return;const t=camTan(l,N);if(t===null||Math.abs(t)>tm)return;const a=cx(t),k=cx(camTan(l+1,N)??t)-a;g+=re(a,y1+6,Math.max(.6,k+.3),32,waveCss(l),`opacity="${f1(v**.7,2)}"`)});
  // 스펙트럼 그래프
  const gx=l=>30+(l-380)/340*640,y2=492;g+=tx(30,y2-112,'파장마다의 밝기','start')+re(30,y2-102,640,102,'#0c0b07','rx="4"');sp.forEach(([l,v],i)=>{if(i<sp.length-1)g+=re(gx(l),y2-v*92,1.25,v*92,waveCss(l))});
  for(let l=400;l<=700;l+=50)g+=`<path d="M${f1(gx(l))} ${y2}v6" stroke="var(--onsign)" stroke-width="2"/>`+tx(gx(l),y2+22,l+(l===700?'nm':''));
  $('hs').innerHTML=g;$('hWo').textContent=f1(w,2)+'mm';
  const a=betaOf(400,N),d=betaOf(700,N),y=b.all<2.106;
  const de=v=>(v<0?'−':'')+f1(Math.abs(v));$('say').textContent=`구분할 수 있는 파장 차이는 약 ${f1(b.all)}nm입니다. 400~700nm는 카메라의 정면에서 ${de(a)}°~${de(d)}° 방향으로 나옵니다. `+(id==='cfl'?(y?'수은의 두 노란 선(577.0nm, 579.1nm)이 나뉘는 조건입니다.':'수은의 두 노란 선(577.0nm, 579.1nm)이 하나로 겹칩니다.'):id==='led'?'파란색 봉우리와 넓은 노란색 봉우리가 이어진 스펙트럼입니다.':id==='sun'?'연속 스펙트럼에 태양의 대기가 흡수한 어두운 선이 있습니다.':'필라멘트의 열복사는 어두운 선이 없는 연속 스펙트럼입니다.')};
['hS','hN','hW'].forEach(i=>$(i).oninput=hero);hero();

// ── 계산기 ──
const calc=()=>{const v=(i,m)=>Math.max(m,+$(i).value||0),N=v('cN',1),l=v('cL',1),i=Math.min(89,v('cI',0)),m=Math.max(1,Math.round(v('cM',1))),w=v('cW',.001),L=v('cD',1),d=1e6/N,s=m*l/d-Math.sin(i*RAD),b=blur(w,N,L,i,l);
  if(Math.abs(s)>=1){$('cA').textContent='이 조건에서는 회절광이 없습니다';$('cB').textContent=`sin β = ${m} × ${l} ÷ ${f1(d)} − ${f1(Math.sin(i*RAD),3)} = ${f1(s,3)}입니다. 절댓값이 1보다 크면 ${m}차 회절광이 나오지 않습니다.`;return}
  const be=Math.asin(s)/RAD,sl=b.slit/m,px=2*d*Math.cos(be*RAD)**3/fPx()/m,di=b.dif/m;$('cA').textContent=`회절각 β = ${(be<0?'−':'')+f1(Math.abs(be),2)}°`;
  $('cB').textContent=`격자의 간격은 ${f1(d)}nm이고 빛이 꺾이는 각도는 ${f1(i+be)}°입니다. 구분할 수 있는 파장 차이는 약 ${f1(Math.hypot(sl,px,di),2)}nm입니다. 슬릿의 폭 때문에 ${f1(sl,2)}nm, 화소 2개 때문에 ${f1(px,2)}nm, 회절 때문에 ${f1(di,2)}nm가 번집니다.`};
['cN','cL','cI','cM','cW','cD'].forEach(i=>$(i).oninput=calc);calc();

$('ptab').innerHTML=[400,435.8,546.1,611,700].map(l=>{const x=camTan(l)*fPx(),g=v=>(v<0?'−':'+')+Math.abs(Math.round(v))+'px',b=betaOf(l);return`<tr><td>${l}nm</td><td>${(b<0?'−':'')+f1(Math.abs(b))}°</td><td>${g(x)}</td><td>${g(x*2)}</td></tr>`}).join('');

// ── 사진의 파장 보정 ── 사진은 브라우저 안의 canvas에서만 읽는다
const st={cv:null,row:null,mid:.5,band:.1,ref:[null,null],sel:0,keep:[],name:'',p:null},LIN=Array.from({length:256},(_,i)=>(i/=255,i<=.04045?i/12.92:((i+.055)/1.055)**2.4)),pc=$('pc'),px2=pc.getContext('2d'),lam=i=>+$('l'+i).value||0;
const KNOWN=[[404.656,'Hg'],[576.96,'Hg'],[579.066,'Hg'],[611,'Eu']],HUES=['var(--red)','var(--blue)','light-dark(#1c7a45,#7fd6a2)'];
const say=t=>$('cs').textContent=t;
function load(src,name){const w0=src.naturalWidth||src.width,h0=src.naturalHeight||src.height,k=Math.min(1,2400/Math.max(w0,h0)),c=document.createElement('canvas');c.width=Math.round(w0*k);c.height=Math.round(h0*k);c.getContext('2d',{willReadFrequently:true}).drawImage(src,0,0,c.width,c.height);st.cv=c;st.name=name;scan();return c}
// 밝은 띠의 높이를 찾아 읽을 자리의 처음 값으로 쓴다
function scan(){const c=st.cv,d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data,r=new Float64Array(c.height);for(let y=0;y<c.height;y++){let s=0;for(let x=0;x<c.width;x+=3){const i=(y*c.width+x)*4;s+=LIN[d[i]]+LIN[d[i+1]]+LIN[d[i+2]]}r[y]=s}
  const lo=Math.min(...r),hi=Math.max(...r);let a=r.findIndex(v=>v>lo+(hi-lo)*.5),b=r.length-1;while(b>a&&r[b]<lo+(hi-lo)*.5)b--;st.mid=(a+b)/2/c.height;st.band=Math.max(4/c.height,Math.min(.5,(b-a)*.5/c.height));$('cy').value=st.mid;$('ch').value=st.band;read()}
function read(){const c=st.cv,h=Math.max(1,Math.round(st.band*c.height)),y0=Math.max(0,Math.min(c.height-h,Math.round(st.mid*c.height-h/2))),d=c.getContext('2d',{willReadFrequently:true}).getImageData(0,y0,c.width,h).data,p=new Float64Array(c.width);let sat=0;
  for(let x=0;x<c.width;x++){let s=0;for(let y=0;y<h;y++){const i=(y*c.width+x)*4;s+=LIN[d[i]]+LIN[d[i+1]]+LIN[d[i+2]];if(Math.max(d[i],d[i+1],d[i+2])>=254)sat++}p[x]=s/h}
  st.p=p;st.sat=sat/(c.width*h);draw()}
const cal=()=>st.cv&&st.ref[0]!==null&&st.ref[1]!==null?calibrate(lam(0),st.ref[0]*st.cv.width,lam(1),st.ref[1]*st.cv.width,+$('cG').value):null;
// 고른 자리에서 밝기가 커지는 쪽으로 올라가 가까운 봉우리를 찾고, 봉우리의 무게 중심을 돌려준다
const smooth=(p,i)=>{let s=0,n=0;for(let k=-2;k<=2;k++){const v=p[i+k];if(v!==undefined){const w=3-Math.abs(k);s+=v*w;n+=w}}return s/n};
function peak(x0,reach=1e9){const p=st.p,n=p.length,r=Math.max(2,Math.round(n*.0012));let i=Math.max(0,Math.min(n-1,Math.round(x0)));for(let k=0;k<400;k++){let b=i;for(let j=Math.max(0,i-r);j<=Math.min(n-1,i+r);j++)if(smooth(p,j)>smooth(p,b))b=j;if(b===i||Math.abs(b-x0)>reach)break;i=b}
  const m=smooth(p,i),half=t=>{let a=i,b=i;while(a>0&&smooth(p,a-1)>m*t)a--;while(b<n-1&&smooth(p,b+1)>m*t)b++;return[a,b]},[a,b]=half(.75);let s=0,w=0;for(let j=a;j<=b;j++){const v=p[j]-m*.7;if(v>0){s+=j*v;w+=v}}const[c,d]=half(.5);return{x:w?s/w:i,top:m,width:d-c+1}}
function setRef(k,x){st.ref[k]=Math.max(0,Math.min(1,x/st.cv.width));$('r'+k).value=st.ref[k];draw()}
function choose(k){st.sel=k;[0,1].forEach(i=>$('s'+i).setAttribute('aria-pressed',i===k))}
const G={x0:40,w:840,y0:262,h:214};
function draw(){const c=st.cv,p=st.p;if(!p)return;const K=cal(),W=pc.width=Math.min(1600,c.width),H=pc.height=Math.round(W*c.height/c.width),n=c.width,Q=W/Math.max(320,pc.clientWidth);px2.drawImage(c,0,0,W,H);
  const y=st.mid*H,b=st.band*H,mark=(x,t,col,yy)=>{px2.strokeStyle=col;px2.lineWidth=2.5*Q;px2.beginPath();px2.moveTo(x,0);px2.lineTo(x,H);px2.stroke();px2.font=`700 ${Math.round(15*Q)}px sans-serif`;const w=px2.measureText(t).width+12*Q,X=Math.max(0,Math.min(W-w,x-w/2));px2.fillStyle=col;px2.fillRect(X,yy,w,21*Q);px2.fillStyle='#17160f';px2.fillText(t,X+6*Q,yy+16*Q)};
  px2.strokeStyle='#ffffffb0';px2.lineWidth=1.5*Q;px2.setLineDash([8*Q,6*Q]);px2.strokeRect(1,y-b/2,W-2,b);px2.setLineDash([]);st.ref.forEach((r,i)=>r!==null&&mark(r*W,lam(i)+'nm',i?'#7ff08a':'#8fc4ff',4));
  // 그래프: 보정 전에는 사진의 가로 위치, 보정 뒤에는 파장
  const max=Math.max(...p,1e-9),X=K?l=>G.x0+(l-380)/340*G.w:x=>G.x0+x/n*G.w,o=[];const line=(P,col,w=2)=>o.push(`<path d="M${P.map(([x,v])=>f1(X(x))+' '+f1(G.y0-v*G.h)).join('L')}" fill="none" stroke="${col}" stroke-width="${w}"/>`),cur=[];
  if(K){for(let l=380;l<=720;l+=.25){const x=K.px(l),i=Math.floor(x);if(x>=0&&i<n-1)cur.push([l,(p[i]+(p[i+1]-p[i])*(x-i))/max])}}else for(let x=0;x<n;x++)cur.push([x,p[x]/max]);
  const t=(x,y,s,a='middle',c='var(--ink)')=>o.push(`<text x="${f1(x)}" y="${y}" text-anchor="${a}" font-size="15" fill="${c}">${s}</text>`);
  o.push(`<path d="M${G.x0} ${G.y0}h${G.w}" stroke="var(--ink)" stroke-width="2"/>`);
  if(K){for(let l=400;l<=700;l+=50){o.push(`<path d="M${X(l)} ${G.y0}v6" stroke="var(--ink)" stroke-width="2"/>`);t(X(l),G.y0+24,l+(l===700?'nm':''))}for(let l=380;l<720;l+=2)o.push(`<rect x="${f1(X(l))}" y="${G.y0+32}" width="${f1(G.w/170+.4)}" height="8" fill="${waveCss(l)}"/>`);
    if($('kl').checked)[[lam(0),''],[lam(1),''],...KNOWN].forEach(([l,s],i)=>{o.push(`<path d="M${f1(X(l))} 40V${G.y0}" stroke="var(--red)" stroke-width="1" stroke-dasharray="5 4"/>`);t(X(l)+(l===576.96?-3:l===579.066?3:0),i<2||l===611?20:36,s?f1(l)+' '+s:f1(l),l===576.96?'end':l===579.066?'start':'middle','var(--red)')});
    st.keep.forEach((k,i)=>line(k.p,HUES[i],1.8))}
  else t(G.x0,G.y0+24,'사진의 왼쪽','start'),t(G.x0+G.w,G.y0+24,'오른쪽','end');
  if(cur.length)line(cur,'var(--ink)',2.2);if(!K)st.ref.forEach((r,i)=>{if(r!==null){o.push(`<path d="M${f1(X(r*n))} 30V${G.y0}" stroke="var(--blue)" stroke-width="2"/>`);t(X(r*n),24,lam(i)+'nm')}});
  $('gr').innerHTML=o.join('');$('lg').innerHTML=K?[[st.name,'var(--ink)'],...st.keep.map((k,i)=>[k.n,HUES[i]])].map(([s,c])=>`<span><i style="background:${c}"></i>${s}</span>`).join(''):'';
  $('kp').disabled=$('sv').disabled=!K;st.cur=cur;
  if(!K){$('ck').innerHTML='';say(st.ref[0]===null&&st.ref[1]===null?'기준선을 고른 뒤 사진이나 그래프에서 그 선을 누르세요.':'두 번째 기준선도 누르면 파장 눈금이 나타납니다.');return}
  const nm=Math.abs(K.nm(st.ref[1]*n+1)-K.nm(st.ref[1]*n)),wd=peak(st.ref[1]*n,3/nm).width*nm;
  say(($('kl').checked?`1화소는 약 ${nm.toFixed(2)}nm이고, 두 번째 기준선의 폭은 약 ${f1(wd)}nm입니다.`:`1화소는 약 ${nm.toFixed(2)}nm입니다.`)+(st.sat>.002?' 밝기가 한계에 닿은 화소가 있습니다. 노출을 낮춰 다시 촬영하면 선의 위치가 정확해집니다.':''));
  // 알려진 선으로 검산한다. 예상 위치에서 1.6nm 안에 봉우리가 있을 때만 읽는다
  const seen=[];$('ck').innerHTML=$('kl').checked?KNOWN.map(([l,s])=>{const x=K.px(l);let r='보이지 않음',e='';if(x>2&&x<n-3){const k=peak(x,1.7/nm),v=K.nm(k.x),side=Math.min(...[-1,1].map(d=>{let m=1e9;for(let u=0;u<=3/nm;u++){const j=Math.round(k.x+d*u);if(j>=0&&j<n)m=Math.min(m,smooth(p,j))}return m}));
      if(Math.abs(v-l)<1.6&&k.top>side*1.12&&k.top>max*.012&&!seen.some(q=>Math.abs(q-v)<.8)){seen.push(v);r=f1(v)+'nm';e=(v>=l?'+':'−')+f1(Math.abs(v-l))+'nm'}}
    return`<tr><td>${f1(l)}nm (${s})</td><td>${r}</td><td>${e}</td></tr>`}).join(''):''}
const fromPhoto=e=>{const b=pc.getBoundingClientRect();return(e.clientX-b.left)/b.width*st.cv.width},fromGraph=e=>{const s=$('gr'),m=s.getScreenCTM(),v=(e.clientX-m.e)/m.a,K=cal(),u=(v-G.x0)/G.w;return K?K.px(380+u*340):u*st.cv.width};
const hit=f=>e=>{if(!st.cv)return;const x=f(e);if(!(x>=0&&x<=st.cv.width))return;const k=st.sel;setRef(k,peak(x).x);choose(1-k)};pc.onclick=hit(fromPhoto);$('gr').onclick=hit(fromGraph);
[0,1].forEach(i=>{$('s'+i).onclick=()=>choose(i);$('l'+i).oninput=()=>st.cv&&draw();$('r'+i).oninput=e=>{if(!st.cv)return;st.ref[i]=+e.target.value;draw()}});
$('cy').oninput=e=>{st.mid=+e.target.value;st.cv&&read()};$('ch').oninput=e=>{st.band=+e.target.value;st.cv&&read()};$('kl').onchange=$('cG').onchange=()=>st.cv&&draw();
// 예제 사진: 2배로 촬영한 화면을 이 분광기의 치수로 계산해 그린다. 사용자 쪽에서 보면 붉은색이 왼쪽에 온다
function sample(id){const w=2016,H=640,c=document.createElement('canvas');c.width=w;c.height=H;const x=c.getContext('2d'),im=x.createImageData(w,H),F=fPx(w,2),sp=spectrum(id,blur().all*.8,.25),col=new Float64Array(w*3),X=sp.map(([l])=>w/2-F*camTan(l));
  for(let i=0;i<sp.length-1;i++)for(let k=Math.ceil(X[i+1]);k<=X[i];k++){if(k<0||k>=w)continue;const u=(X[i]-k)/(X[i]-X[i+1]),v=sp[i][1]+(sp[i+1][1]-sp[i][1])*u,l=sp[i][0]+u*.25,z=1/(1+Math.exp((397-l)/3))/(1+Math.exp((l-692)/7)),g=waveRGB(l).map((q,j,a)=>q*z/(a[0]+a[1]+a[2]));g.forEach((q,j)=>col[k*3+j]=q*v*.9)}
  const hh=S.win[1]/2/(D.L+D.cam.s)*F;let r=7;const rnd=()=>(r=r*16807%2147483647)/2147483647-.5;for(let y=0;y<H;y++){const e=1/(1+Math.exp((Math.abs(y-H/2)-hh)/3));for(let k=0;k<w;k++){const i=(y*w+k)*4,z=rnd()*5;for(let j=0;j<3;j++){const v=col[k*3+j]*e+.002;im.data[i+j]=255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)+z}im.data[i+3]=255}}
  x.putImageData(im,0,0);return c}
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>load(sample(b.dataset.s),SOURCES[b.dataset.s].n));
$('fi').onchange=e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);load(im,f.name.replace(/[<&]/g,''))};im.onerror=()=>{URL.revokeObjectURL(u);say('이 파일을 그림으로 읽지 못했습니다. JPEG나 PNG로 바꿔 다시 여세요.')};im.src=u;e.target.value=''};
$('ro').onclick=()=>{if(!st.cv)return;const a=st.cv,c=document.createElement('canvas');c.width=a.height;c.height=a.width;const x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(a,0,0);st.cv=c;st.ref=[null,null];scan()};
$('rs').onclick=()=>{st.ref=[null,null];st.keep=[];choose(0);if(st.cv)draw()};
$('kp').onclick=()=>{st.keep=[...st.keep,{n:st.name,p:st.cur}].slice(-3);draw()};
$('sv').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['wavelength_nm,relative_intensity\n'+st.cur.map(([l,v])=>l.toFixed(2)+','+v.toFixed(4)).join('\n')],{type:'text/csv'}));a.download='spectrum.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
choose(0);load(sample('cfl'),SOURCES.cfl.n);
}
