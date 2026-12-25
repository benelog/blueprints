// 분광기 페이지의 도면, 조립도, 첫 화면 시뮬레이션, 계산기, 사진의 파장 보정 도구. 치수와 광학 계산은 data.js에 있다
{
drawParts(PARTS,'spectroscope-parts','접착제(포맥스는 순간접착제, MDF는 목공 풀), 검은색 절연 테이프, 종이테이프, 복사 용지');
const T=D.t,Hc=D.axis,f1=(v,n=1)=>v.toFixed(n),pts=P=>P.map(([u,v])=>[u,-v]);
// ── 부품 도면 ── y는 아래로 늘어난다. 앞에서 본 판은 위쪽 끝을 0으로 둔다
const S=D.slit,top=y=>D.box.y1-y,ax=top(Hc),W=D.box.w;
const win=(s,w,h,y=ax)=>s.rect(-w/2,y-h/2,w,h).cross(0,y,Math.max(w,h)/2+4);
const fp=sheet({w:104,h:122,x:-50,y:-12,k:4.6});win(fp.rect(-30,0,60,97),...S.win);[-1,1].forEach(k=>fp.circle(0,ax+k*S.boltY,S.hole/2).cross(0,ax+k*S.boltY,5));
fp.dimH(-30,30,104,97).dimV(0,97,-41,-30).dimV(ax,97,-34,-4,'65').dimV(ax-26,ax+26,38,2,'52').dimH(-2.5,2.5,ax+13,ax+8).dimV(ax-8,ax+8,19,2.5).dia(0,ax-26,1.7,12,-6,'2-Ø3.4');
const cp=sheet({w:96,h:88,x:-46,y:-12,k:5});win(cp.rect(-25,0,50,64),...S.win,32);[6,58].forEach(y=>cp.circle(0,y,1.7).cross(0,y,5));
cp.dimH(-25,25,71,64).dimV(0,64,-35,-25).dimV(6,58,33,2,'52').dimV(24,40,18.5,2.5).dimH(-2.5,2.5,46,40).dia(0,6,1.7,12,-6,'2-Ø3.4').dimV(0,32,-30,-4);
const ba=sheet({w:92,h:84,x:-42,y:-6,k:5});win(ba.rect(-27,0,54,64),...D.baffle.win,32);ba.dimH(-27,27,71,64).dimV(0,64,-33,-27).dimV(21,43,-19,-7).dimH(-7,7,50,43).dimV(0,32,36,4);
// 안쪽 면을 본 그림. 긴 옆판은 앞판에 닿는 끝이 오른쪽, 짧은 옆판은 왼쪽에 온다
const side=(L,r,m)=>{const s=sheet({w:L+34,h:122,x:m?-12:-22,y:-8,k:3.6}),X=v=>m?L-v:v;s.rect(0,0,L,97).hidden(0,64,L,64).hidden(0,67,L,67).hidden(X(97),0,X(97),64).hidden(X(100),0,X(100),64);return s.dimH(0,L,105,97,f1(L)).dimV(0,97,X(-12),X(0)).dimV(67,97,X(14),X(0),'30').dimH(X(0),X(97),20,0,'97').text(X(L*.72),60,'바닥판이 붙는 자리').text(X(L*.72),30,r).text(X(40),88,m?'앞판 쪽 →':'← 앞판 쪽')};
const sl=side(D.sideL,'긴 옆판 (안쪽 면)',1),sr=side(D.sideR,'짧은 옆판 (안쪽 면)');
const ang=f1(90-D.phi),slant=(P,x0)=>{const Z=pts(P),L=Z[1][0],l=Z[2][0],w=Z[0][1],s=sheet({w:L+44,h:w*2+38,x:x0-26,y:-w-16,k:3.6});s.poly(Z).center(x0-4,0,L+6,0);return s.dimH(x0,L,w+13,w,f1(L-x0)).dimH(x0,l,-w-7,-w,f1(l-x0)).dimV(-w,w,x0-13,x0).text(L-28,w-5,ang+'°')};
const bt=slant(D.basePts,T);bt.text(70,-6,'위에서 본 모양');const ld=slant(D.lidPts,0);ld.text(80,-6,'위에서 본 모양');
const R=D.rear,ry=y=>R.h-y,rp=sheet({w:196,h:128,x:-134,y:-10,k:4});
rp.poly([[R.s0,0],[R.s1,0],[R.s1,100],[R.notch[1],100],[R.notch[1],94],[R.notch[0],94],[R.notch[0],100],[R.s0,100]]).circle(0,ry(Hc),R.ap/2).cross(0,ry(Hc),13);
R.slotS.forEach(s=>{const r=R.slotW/2,a=ry(R.slotY[1]),b=ry(R.slotY[0]);rp.rect(s-r,a-r,r*2,b-a+r*2,r).center(s,a-6,s,b+6)});
rp.dimH(R.s0,R.notch[0],107,100).dimH(R.s0,R.s1,114,100).dimV(0,100,-127,R.s0).dimV(ry(Hc),100,49,3,'65').dimH(0,R.s1,20,35).dimH(R.slotS[0],0,49,38).dimH(R.slotS[1],R.slotS[0],49,56).dimV(ry(41),ry(13),-58,-47,'28').dimV(ry(13),100,-36,-44,'13').dimH(R.notch[0],R.notch[1],88,94).dia(0,ry(Hc),R.ap/2,14,56,'Ø16').leader(R.slotS[1]+1.7,68,-96,30,'2-폭 3.4');
const F=pts(D.footPts),gp=sheet({w:108,h:50,x:145,y:17,k:5});gp.poly(F).dimH(F[0][0],F[1][0],26,30,f1(F[1][0]-F[0][0])).dimH(F[3][0],F[2][0],58,F[2][1],f1(F[2][0]-F[3][0])).dimV(F[0][1],F[2][1],241,F[2][0],f1(F[2][1]-F[0][1])).dimH(F[0][0],F[3][0],58,F[0][1],'40');
const h=D.shelf,Ls=h.s1-h.s0,sh=sheet({w:128,h:86,x:-20,y:-6,k:4.4});sh.rect(0,0,Ls,h.strip).rect(0,30,Ls,h.depth).rect(0,56,Ls,h.lip);R.slotS.forEach(s=>{const x=s-h.s0;sh.circle(x,h.hole,1.7).cross(x,h.hole,5)});
sh.dimH(0,Ls,71,64).dimV(0,22,-8,0).dimV(30,48,-8,0).dimV(56,64,-8,0).dimV(0,9,90,70).dimH(0,10,-1,5).dimH(10,68,16,9,'58').text(40,25,'').text(39,6,'뒤띠').text(42,40.5,'선반').text(42,61.5,'턱').leader(68,10.7,76,18,'2-Ø3.4');
const fm=D.foam,fo=sheet({w:100,h:62,x:-32,y:-28,k:5});fo.rect(-20,-20,40,40).circle(0,0,10).cross(0,0,14).rect(38,-17.5,12,35).dimH(-20,20,28,20).dimV(-20,20,-25,-20).dimH(38,50,28,17.5).dimV(-17.5,17.5,58,50).dia(0,0,10,5,-24,'Ø20');
drawSheets($('sheets'),[
{ref:'RP',name:'휴대전화 판',mat:'3mm 판',q:1,s:rp,print:1,wide:1,note:'휴대전화 쪽에서 본 그림입니다. 긴 구멍 두 개로 선반의 높이를 바꿉니다. 아래쪽 홈으로 벨크로 띠가 지나갑니다.'},
{ref:'SL',name:'긴 옆판',mat:'3mm 판',q:1,s:sl,print:1,wide:1,note:'파선은 바닥판과 차광판이 붙는 자리입니다. 안쪽 면에 선을 옮겨 그으면 붙일 자리를 맞추기 쉽습니다.'},
{ref:'SR',name:'짧은 옆판',mat:'3mm 판',q:1,s:sr,print:1,wide:1},
{ref:'BT',name:'바닥판',mat:'3mm 판',q:1,s:bt,print:1,wide:1,note:'비스듬한 변이 휴대전화 판의 각도를 정합니다. 긴 변과의 각도 56.6°를 가장 정확하게 자릅니다.'},
{ref:'LD',name:'뚜껑',mat:'3mm 판',q:1,s:ld,print:1,wide:1},
{ref:'FP',name:'앞판',mat:'3mm 판',q:1,s:fp,print:1},{ref:'CP',name:'덮개판',mat:'3mm 판',q:1,s:cp,print:1},{ref:'BA',name:'차광판',mat:'3mm 판',q:1,s:ba,print:1},
{ref:'SH',name:'선반',mat:'3mm 판',q:1,s:sh,print:1,note:'세 조각을 직각으로 붙입니다. 뒤띠의 위쪽 끝에 선반을 올리고, 선반의 앞쪽 끝에 턱을 붙입니다.'},
{ref:'GP',name:'버팀판',mat:'3mm 판',q:1,s:gp,print:1,note:'위에서 본 모양입니다. 위쪽 변이 긴 옆판에, 오른쪽 변이 휴대전화 판에 붙습니다.'},{ref:'FM',name:'차광 스펀지',mat:'EVA 스펀지 5mm',q:1,s:fo,print:1}]);

// ── 조립도 ── 왼쪽은 뚜껑을 뺀 평면, 오른쪽은 휴대전화 쪽에서 본 모습
const C={m:'light-dark(#e5c88f,#6d5730)',o:'light-dark(#edb44a,#8a641c)',r:'light-dark(#dd7a75,#8c2f2b)',t:'light-dark(#86bcc4,#28626b)',d:'light-dark(#77756a,#8b897c)',s:'light-dark(#c9ccd2,#5a5d66)',g:'light-dark(#c9ecf7,#3e7f94)'};
const A=sheet({w:550,h:174,x:-44,y:-62,k:2.7}),q=(a,b,n0,n1)=>pts([toUV(a,n0),toUV(b,n0),toUV(b,n1),toUV(a,n1)]),pl=(ref,P,f)=>A.part(ref,s=>s.poly(P,true,f)),rc=(ref,x,y,w,h,f)=>A.part(ref,s=>s.rect(x,y,w,h,0,f));
pl('GP',F,C.o);pl('BT',pts(D.basePts),'var(--board)');rc('SL',T,27,D.sideL,3,C.m);rc('SR',T,-30,D.sideR,3,C.m);A.part('BA',s=>s.rect(100,-27,3,20,0,C.d).rect(100,7,3,20,0,C.d));
A.part('FP',s=>s.rect(0,-30,3,27.5,0,C.m).rect(0,2.5,3,27.5,0,C.m));A.part('CP',s=>s.rect(-4,-25,3,22.5,0,C.r).rect(-4,2.5,3,22.5,0,C.r));A.part('RB',s=>s.rect(-1,-22,1,21.5,0,C.s).rect(-1,.5,1,21.5,0,C.s));
A.part('RP',s=>{s.poly(q(R.s0,-8,0,T),true,C.o).poly(q(8,R.s1,0,T),true,C.o)});pl('GR',q(-25,25,-1.6,-.2),C.g);
A.part('FM',s=>s.poly(q(-20,-10,3,8),true,C.d).poly(q(10,20,3,8),true,C.d).poly(q(-112,-100,3,8),true,C.d));pl('SH',q(h.s0,h.s1,T,T+h.depth+T),C.t);pl('PH',q(D.phone.cx-D.phone.l,D.phone.cx,8,16),C.s);
A.part('ST',s=>s.poly(q(-87,-69,-1.3,0),true,C.d).poly(q(-87,-69,16,17.3),true,C.d));
A.center(-30,0,206,0).poly([[0,0],pts([toUV(0)])[0],...pts([toUV(0,46)])],false);
A.dimH(0,200,-42,-30,'200').dimH(0,100,47,30,'100').dimV(-30,30,-26,0,'60').text(212,-26,'33.4°');
A.balloon(-2.5,20,-22,48,'CP').balloon(-.5,12,-34,36,'RB').balloon(1.5,-29,-14,-46,'FP').balloon(60,18,60,56,'BT').balloon(130,28.5,130,56,'SL').balloon(130,-28.5,130,-52,'SR').balloon(101.5,-18,86,-14,'BA').balloon(...pts([toUV(34,1.5)])[0],168,-52,'RP').balloon(...pts([toUV(-22,-1)])[0],186,12,'GR').balloon(196,42,176,66,'GP').balloon(...pts([toUV(-14,5.5)])[0],252,-14,'FM').balloon(...pts([toUV(-108,20)])[0],300,88,'SH').balloon(...pts([toUV(-60,12)])[0],286,30,'PH').balloon(...pts([toUV(-78,17)])[0],296,58,'ST').text(100,92,'위에서 본 모습 (뚜껑 생략)',{w:700});
{const ox=452,oy=v=>62-v,x=s=>ox+s;rc('RP',x(R.s0),oy(100),156,100,C.o);A.part('FM',s=>s.rect(x(-20),oy(85),40,40,0,C.d).circle(x(0),oy(Hc),10,'var(--board)').rect(x(-112),oy(95),12,35,0,C.d));A.part('PH',s=>s.rect(x(D.phone.cx-D.phone.l),oy(D.shelfY+D.phone.w),D.phone.l,D.phone.w,8,'none').circle(x(0),oy(Hc),4,C.s));
A.part('SH',s=>s.rect(x(h.s0),oy(48),84,8,0,C.t).rect(x(h.s0),oy(40),84,22,0,C.t));R.slotS.forEach(s=>A.part('BR',k=>k.rect(x(s)-1.7,oy(42.7),3.4,31.4,1.7).circle(x(s),oy(31),2.8,C.s)));A.part('ST',s=>s.rect(x(-87),oy(116),18,110,0,C.d));
A.cross(x(0),oy(Hc),9).dimV(oy(Hc),oy(0),x(48),x(6),'65').dimV(oy(43),oy(0),x(-128),x(-114),'43').balloon(x(28),oy(108),x(46),oy(116),'PH').balloon(x(30),oy(10),x(46),oy(-12),'RP').balloon(x(-34),oy(44),x(-10),oy(30),'SH').balloon(x(-46),oy(31),x(-34),oy(-12),'BR').balloon(x(14),oy(80),x(20),oy(98),'FM').balloon(x(-78),oy(112),x(-104),oy(116),'ST').text(x(-60),92,'휴대전화 쪽에서 본 모습',{w:700})}
$('asm').innerHTML=A.svg('분광기 조립도');
const pick=mechPick(PARTS,'GR');mechView($('v3'),{parts:PARTS,steps:STEPS,build:spectroBuild,pick,rate:1,dir:[.45,.8,-.9]});mechFigures('spectroscope',PARTS,STEPS,spectroBuild,[-.55,.5,1]);

// ── 첫 화면 ──
const tx=(x,y,s,a='middle',z=16,w=400,c='var(--onsign)')=>`<text x="${f1(x)}" y="${f1(y)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`,re=(x,y,w,h,f,o='')=>`<rect x="${f1(x,2)}" y="${f1(y,2)}" width="${f1(w,2)}" height="${f1(h,2)}" fill="${f}" ${o}/>`;
const hero=()=>{const id=$('hS').value,N=+$('hN').value,w=+$('hW').value,b=blur(w,N),sp=spectrum(id,b.all,.5),K=1.8,X=u=>130+u*K,Y=z=>108+z*K,po=(P,f)=>`<path d="M${P.map(([a,c])=>f1(X(a))+' '+f1(Y(c))).join('L')}z" fill="${f}"/>`,ink='#17160f';
  let g=po(pts(D.basePts),'#fff6d6')+re(X(-4),Y(-30),7*K,(30-Math.max(.8,w*2))*K,ink)+re(X(-4),Y(Math.max(.8,w*2)),7*K,(30-Math.max(.8,w*2))*K,ink)+re(X(3),Y(-30),D.sideR*K,3*K,ink)+re(X(3),Y(27),D.sideL*K,3*K,ink)+re(X(100),Y(-27),3*K,20*K,ink)+re(X(100),Y(7),3*K,20*K,ink);
  g+=`<circle cx="${X(-52)}" cy="${Y(0)}" r="22" fill="${id==='led'?'#eaf4ff':id==='bulb'?'#ffc46b':'#fffef2'}" stroke="${ink}" stroke-width="3"/>`+tx(4,Y(0)+44,'광원','start')+tx(X(-8),Y(0)+72,'슬릿')+tx(X(60),Y(0)-12,'상자');
  const ln=(P,c,s,o=1)=>`<path d="M${P.map(([a,d])=>f1(X(a))+' '+f1(Y(d))).join('L')}" fill="none" stroke="${c}" stroke-width="${s}" opacity="${f1(o,2)}"/>`;
  g+=ln([[-39,0],[200,0]],'#e0a100',3);
  // 휴대전화 판, 격자, 휴대전화. 휴대전화는 광선이 보이게 판에서 조금 떼어 그린다
  const gap=44;g+=po(q(-84,-8,0,T),'#e9a21b')+po(q(8,38,0,T),'#e9a21b')+po(q(-25,25,-2.5,-.4),'#2c9fc4')+tx(X(200)-34,Y(0)+30,'격자');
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
