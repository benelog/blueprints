// 일조 실험대 페이지: 첫 화면의 일조 시뮬레이션, 도면과 1:1 눈금, 조립도, 3D, 실험 기록표, 계산기
{
const RED='light-dark(#c8201c,#ff7a6b)',BLU='light-dark(#1550a8,#8db8ff)',f1=v=>v.toFixed(1),f2=v=>v.toFixed(2),neg=v=>v.replace(/-/g,'−'),down=P=>P.map(([x,y])=>[x,-y]),pol=(r,q)=>[r*Math.cos(q*RAD),-r*Math.sin(q*RAD)];
const clock=h=>{const m=Math.round(h*60);return`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`},MD=[31,28,31,30,31,30,31,31,30,31,30,31],dayOf=(m,d)=>MD.slice(0,m-1).reduce((s,v)=>s+v,0)+d,dateOf=n=>{let m=0;while(n>MD[m])n-=MD[m++];return[m+1,n]};
const DN={sum:'하지',equ:'춘·추분',win:'동지'};
drawParts(PARTS,'heliodon-parts','LED 전등 1개, 합판 18mm 368×300mm 1장, 합판 9mm 600×600mm 1장, 합판 6mm 450×450mm 1장, 합판 3mm 300×300mm 1장, 목재 20×20mm 900mm, 15×15mm 400mm, 10×10mm 200mm, 50×50mm 150mm, 20×50mm 150mm, 15×50mm 350mm, 접시머리 나사, 목공 풀, 딱풀');

// ── 부품 도면 ── 도면의 y는 아래로 늘어나므로 3D의 y에 음수를 붙인다
const H=-D.hour.y,pins=D.date.stops.map(t=>pol(D.date.pin,D.date.hold(t)));
const upS=sheet({w:340,h:262,x:-186,y:-50,k:2.9});
upS.cut('UP',2,c=>{c.poly(down(SHAPE.UP)).circle(0,0,4.1).poly(down(SHAPE.UPslot));pins.forEach(p=>c.circle(...p,D.date.pd/2))}).cross(0,0,14);pins.forEach(p=>upS.cross(...p,5));
upS.dimH(-130,130,203,180).dimV(-22,180,-156,-130).dimV(0,180,-140,-130).dimH(-130,0,-36,-22).dimV(152,180,142,130).dia(0,0,4.1,30,-36,'Ø8.2').leader(...pol(100,-30),122,20,'R100').leader(...pol(D.date.slot+3.25,-25),122,52,'홈 폭 6.5, R75').leader(...pins[0],-96,38,'6-Ø6.2, R52').text(-60,120,'바깥면에 날짜 눈금');
const ccS=sheet({w:216,h:222,x:-108,y:-32,k:2.9}),cw=D.cc.low*Math.tan(25*RAD);
ccS.cut('CC',2,c=>c.poly(down(SHAPE.CC)).circle(0,0,4.1).circle(0,D.date.slot,3.2)).cross(0,0,13).cross(0,D.date.slot,9).center(0,100,0,149).dimH(-cw,cw,170,149,'139').dimV(-20,149,-90,-cw).dimV(0,D.date.slot,58,6).dimV(0,149,90,cw).dia(0,0,4.1,24,-24,'Ø8.2').dia(0,D.date.slot,3.2,-34,62,'Ø6.4').leader(...pol(20,140),-40,-22,'R20').text(26,118,'25°').text(-26,118,'25°');
const tcS=sheet({w:150,h:164,x:-75,y:-28,k:3.6});
tcS.cut('TC',2,c=>c.poly(down(SHAPE.TC)).circle(0,0,3.1).circle(0,D.pe.slot,3.2)).cross(0,0,10).cross(0,D.pe.slot,9).center(0,76,0,H).dimH(-45,45,126,H).dimV(-13,H,-60,-45).dimV(0,D.pe.slot,34,6).dimV(0,H,58,45).dia(0,0,3.1,22,-18,'Ø6.2').dia(0,D.pe.slot,3.2,-30,40,'Ø6.4').leader(...pol(13,140),-28,-20,'R13');
const pq=pol(D.pe.rim,-12),peS=sheet({w:186,h:128,x:-88,y:-32,k:3.6});
peS.cut('PE',2,c=>c.poly(down(SHAPE.PE)).circle(0,0,3.1).poly(down(SHAPE.PEslot))).cross(0,0,10).dimH(-55,pq[0],84,72,'125.4').dimH(-55,0,-24,-14).dimH(0,60,-24,-14).dimV(-14,72,-70,-55).dimV(0,72,86,pq[0]).dia(0,0,3.1,-22,16,'Ø6.2').leader(...pol(D.pe.rim,-75),40,79,'R72').leader(...pol(D.pe.slot-3.25,-45),-30,66,'홈 폭 6.5, R50').text(24,-7,'남쪽');
const Z=D.cc.z,cx=D.cp.x,hp=halfPos(D.hour.pin),cpS=sheet({w:316,h:328,x:-160,y:-158,k:2.4});
cpS.cut('CP',1,c=>c.rect(-cx,-Z,2*cx,2*Z).circle(0,0,4.1).circle(0,D.hour.pin,2.55).circle(...hp,2.55)).cross(0,0,14).cross(0,D.hour.pin,7).cross(...hp,7).dimH(-cx,cx,157,Z).dimV(-Z,Z,-136,-cx).dimV(0,D.hour.pin,-60,-4).dimH(0,hp[0],76,hp[1]-6,'12.8').dia(0,0,4.1,34,-24,'Ø8.2').leader(hp[0]+2.4,hp[1],50,106,'2-Ø5.1').line(0,112,0,Z).hidden(-D.cb.l,Z-20,D.cb.l,Z-20).hidden(-D.cb.l,20-Z,D.cb.l,20-Z).text(0,-50,'위에서 본 그림').text(-54,134,'정시 표시선').text(84,4,'광원 쪽');
const hdS=sheet({w:300,h:268,x:-150,y:-128,k:2.6}),hh=HOURS.map(h=>hourPos(h,D.hour.pin)).map(([x,z])=>[x,z]);
hdS.cut('HD',1,c=>{c.circle(0,0,D.hour.r).circle(0,0,4.1);hh.forEach(p=>c.circle(...p,2.55))}).cross(0,0,14);hh.forEach(p=>hdS.cross(...p,5));hdS.dimH(-110,110,130,60,'Ø220').dia(0,0,4.1,30,-26,'Ø8.2').leader(hh[8][0]+2,hh[8][1]-2,44,60,'17-Ø5.1, R98').text(0,-62,'구멍 간격 15°').text(-62,30,'12시 구멍').hidden(-40,-58,40,-58).hidden(-40,58,40,58);hdS.line(-46,36,-4,92);
const mpS=sheet({w:266,h:252,x:-138,y:-126,k:2.9}),sl=D.mp.slotX+D.mp.sw/2,mk=c=>{c.poly(SHAPE.MP);[1,-1].forEach(s=>c.rect(-sl,s*20-2.2,2*sl,4.4,2.2));[1,-1].forEach(s=>c.circle(D.dial.px,s*D.dial.pz,1.6));return c};
mpS.cut('MP',1,mk);[1,-1].forEach(s=>mpS.cross(D.dial.px,s*D.dial.pz,6).center(-sl-6,s*20,sl+6,s*20));mpS.dimH(-100,100,116,75).dimV(-100,100,-124,-75).dimH(-sl,sl,-52,-23,'160.4').dimV(-20,20,-88,-sl).dimH(0,18,64,42).dimV(-38,38,60,20).leader(sl-1,-21,96,-34,'폭 4.4').leader(18.8,-39,34,-68,'2-Ø3.2').dimH(75,100,-112,-100).text(0,-84,'위에서 본 그림').text(-88,44,'북').text(88,44,'남').center(0,-8,0,8);
const B=D.base,bpS=sheet({w:398,h:458,x:-200,y:-226,k:1.8});
bpS.rect(-B.x,-B.z,2*B.x,2*B.z).center(0,-B.z-8,0,B.z+8).center(-B.x-8,0,B.x+8,0).dimH(-B.x,B.x,212,B.z).dimV(-B.z,B.z,-180,-B.x);[1,-1].forEach(s=>{bpS.hidden(-120,s*160,120,s*160).hidden(-120,s*180,120,s*180).hidden(-120,s*160,-120,s*180).hidden(120,s*160,120,s*180);[-90,0,90].forEach(x=>bpS.circle(x,s*170,1.9).cross(x,s*170,6));D.feet[0]&&[1,-1].forEach(q=>bpS.cross(q*D.feet[0],s*D.feet[1],7))});
bpS.dimV(-170,170,-162,-90).dimH(-90,0,120,170).dimH(0,90,120,170).dimV(0,155,166,130).dimH(0,130,-198,-155).text(-70,-60,'위에서 본 그림').text(-74,60,'빨간 십자: 고무 발').leader(91,-171,120,-140,'6-Ø3.8');
const w=D.win,hW=w.w/2,yh=w.sill+w.h,wmS=sheet({w:330,h:276,x:-22,y:-20,k:2.9}),wx=145,ry=138,dx=170;
wmS.cut('WM WALL',1,c=>c.poly([[0,96],[0,0],[15,0],[15,60],[95,60],[95,0],[110,0],[110,96]])).cut('WM SIDE',2,c=>c.rect(wx,0,87,96)).dimH(0,110,110,96).dimV(0,96,-10,0).dimH(15,95,-8,0).dimV(0,60,30,15).dimV(60,96,102,95).text(50,82,'남쪽 벽').dimH(wx,wx+87,110,96).dimV(0,96,wx+100,wx+87).text(wx+43,50,'옆벽 2장');
const rs=w.d/2-(w.sx-w.x),ro=c=>{c.rect(0,ry,w.roof,w.w);[1,-1].forEach(s=>c.rect(w.roof-rs-w.eave-1.7,ry+hW+s*(hW-w.t-5)-1.7,w.eave+3.4,3.4,1.7));return c};
wmS.cut('WM ROOF',1,ro).dimH(0,w.roof,ry+w.w+10,ry+w.w).dimV(ry,ry+w.w,-10,0).dimH(w.roof-rs-w.eave-1.7,w.roof-rs+1.7,ry+22,ry+10,'43.4').dimV(ry+8,ry+w.w-8,86,w.roof-rs).leader(w.roof-rs,ry+9,96,ry+26,'폭 3.4').text(62,ry+66,'지붕과 처마').text(100,ry+66,'남쪽 →');
const dc=[dx+45,ry+25];wmS.cut('SD',1,c=>c.rect(dx,ry,90,50).circle(dc[0],dc[1]+D.dial.gx,1).circle(dc[0]-38,dc[1]+18,1.6).circle(dc[0]+38,dc[1]+18,1.6)).cross(dc[0],dc[1]+18,4);[-38,38].forEach(q=>wmS.cross(dc[0]+q,dc[1]+18,5));wmS.dimH(dx,dx+90,ry+72,ry+50).dimV(ry,ry+50,dx-10,dx).dimH(dc[0]-38,dc[0]+38,ry+61,ry+46).dimV(dc[1]+18,ry+50,dx+100,dx+84).leader(dc[0]+.7,dc[1]+17.3,dc[0]+12,ry+26,'Ø2').leader(dc[0]-37,dc[1]+17,dc[0]-28,ry+26,'2-Ø3.2').text(dc[0],ry+14,'해시계 판, 위가 북쪽');
const wbS=sheet({w:176,h:126,x:-30,y:-14,k:3.6});wbS.cut('WM BASE',1,c=>c.rect(0,0,110,90).circle(35,45,2.8).circle(75,45,2.8)).cross(35,45,7).cross(75,45,7).dimH(0,110,102,90).dimV(0,90,-12,0).dimH(35,75,64,50).dimV(45,90,122,80).leader(77,43,92,24,'2-Ø5.6').text(55,14,'북쪽').text(55,84,'남쪽');
// 건물 모형. 앞 건물은 아래층과 층 블록 두 개로 나눈다. z는 건물의 폭 방향이고 가운데가 55다
const bl=D.bld,zc=bl.w/2,n1=zc-bl.sz,n2=zc+bl.sz,pit=(s,x,y0,y1,r=bl.ins/2)=>s.hidden(x-r,y0,x-r,y1).hidden(x+r,y0,x+r,y1).hidden(x-r,y1,x+r,y1);
const rbS=sheet({w:200,h:94,x:-28,y:-10,k:3.6});rbS.rect(0,0,bl.w,bl.h).dimH(0,bl.w,65,bl.h).dimV(0,bl.h,-12,0).dimH(35,75,24,42).text(zc,12,'앞면');[35,75].forEach(x=>pit(rbS,x,bl.h,bl.h-bl.deep));rbS.leader(78,44,122,30,'2-Ø6, 깊이 12');
const top=(s,y,big)=>{s.rect(0,y,bl.w,bl.d);[17,93].forEach(x=>s.circle(x,y+43,1.6).cross(x,y+43,5));[n1,n2].forEach(x=>{s.circle(x,y+25,bl.hole/2);big?s.circle(x,y+25,big):0;s.cross(x,y+25,8)});return s};
const fbS=sheet({w:200,h:122,x:-30,y:-16,k:3.6});[n1,n2].forEach(x=>fbS.circle(x,25,bl.ins/2).cross(x,25,8));fbS.rect(0,0,bl.w,bl.d);[17,93].forEach(x=>fbS.circle(x,43,1.6).cross(x,43,5));fbS.dimH(n1,n2,-6,15).dimV(0,25,-12,10).dimH(17,93,37,41).dimV(43,50,122,96).leader(94,42,118,34,'2-Ø3.2, 깊이 6').leader(97.6,23,118,14,'2-Ø6, 깊이 12').text(zc,20,'윗면')
  .rect(0,66,bl.w,bl.low).dimH(0,bl.w,98,86).dimV(66,86,-12,0);[n1,n2].forEach(x=>pit(fbS,x,66,78));[35,75].forEach(x=>pit(fbS,x,86,74));fbS.dimH(35,75,72,74).leader(78,80,118,76,'2-Ø6, 깊이 12').text(zc,82,'앞면');
const sbS=sheet({w:204,h:116,x:-30,y:-16,k:3.6});top(sbS,0,4.5).dimH(n1,n2,-6,15).dimV(0,25,-12,10).dimH(17,93,60,48).dimV(43,50,122,96).leader(94,42,118,36,'2-Ø3.2, 깊이 6').leader(97,22.5,118,12,'2-Ø4.5, 접시머리 Ø9').text(zc,28,'윗면')
  .rect(0,72,bl.w,bl.fl).dimH(0,bl.w,95,87).dimV(72,87,-12,0).text(zc,81,'앞면');[n1,n2].forEach(x=>sbS.hidden(x-2.25,74.3,x-2.25,87).hidden(x+2.25,74.3,x+2.25,87).hidden(x-4.5,72,x-2.25,74.3).hidden(x+4.5,72,x+2.25,74.3));
// 고정 나사의 단면. 층 블록이 0개, 1개, 2개일 때의 왼쪽 절반
const fxS=sheet({w:330,h:92,x:-24,y:-14,k:3.2});[0,1,2].forEach(n=>{const o=n*108,g=bl.h,t=g-D.front(n),r=(x0,y0,x1,y1,f)=>fxS.poly([[o+x0,y0],[o+x1,y0],[o+x1,y1],[o+x0,y1]],true,f);
  r(0,g-bl.low,zc,g,'color-mix(in srgb,var(--sign) 55%,var(--panel))');for(let k=1;k<=n;k++)r(0,g-D.front(k),zc,g-D.front(k-1),'color-mix(in srgb,var(--sign) 25%,var(--panel))');r(-8,g,zc,g+D.mp.t,'var(--panel)');
  r(n1-3,g-bl.low,n1+3,g-bl.low+bl.deep,'var(--board)');r(35-3,g-bl.deep,35+3,g,'var(--board)');r(35-2,g-6,35+2,g+D.mp.t,'var(--line)');fxS.center(o+zc,t-4,o+zc,g+10);
  if(n){fxS.poly([[o+n1-4,t],[o+n1+4,t],[o+n1+2,t+2.3],[o+n1+2,t+D.screw(n)],[o+n1-2,t+D.screw(n)],[o+n1-2,t+2.3]],true,'var(--line)').dimV(t,g-bl.low,o+zc+7,o+zc).dimV(g-bl.low,g-bl.low+bl.grip,o+zc+20,o+n1+3)}
  fxS.dimV(t,g,o-12,o).text(o+zc/2,g+18,`블록 ${n}개`,{w:700}).text(o+zc/2,g+24,n?`M4×${D.screw(n)}`:'나사 없음')});

// ── 1:1 눈금 ──
const small={z:17},tk=(s,m,q,a,b)=>{const u=pol(a,q),v=pol(b,q);s.line(m*u[0],u[1],m*v[0],v[1])},say=(s,m,q,r,t,o=small)=>{const u=pol(r,q);s.text(m*u[0],u[1]+1,t,o)};
const FIRST=Array.from({length:12},(_,i)=>i+1),dq=dec=>-90+D.E-dec;
const dateScale=m=>{const s=sheet({w:126,h:120,x:m>0?-14:-112,y:-12,k:6}),X=P=>down(P).map(([x,y])=>[m*x,y]);
  s.poly(X([...arcP(D.up.rim,-97,-12),...arcP(60,-12,-97)])).poly(X(SHAPE.UPslot)).circle(0,0,4.1).cross(0,0,8);
  const ring=r=>s.poly(X(arcP(r,-93,-39)),false);ring(80);ring(90);
  FIRST.forEach(n=>[1,15].forEach(d=>{const up=n<7,q=dq(sunDay(dayOf(n,d)).dec);tk(s,m,q,up?(d===1?95:97):(d===1?80:80),up?100:(d===1?84.5:82.5));if(d===1)say(s,m,q+({1:-1.6,6:.7,7:1.7,12:-.6}[n]||0),up?92.6:86.9,n)}));
  DATES.forEach(d=>{const u=pol(80,dq(d.dec)),v=pol(100,dq(d.dec));s.center(m*u[0],u[1],m*v[0],v[1])});
  say(s,m,dq(OBL)-.2,64,'하지 6/21',{z:15});say(s,m,dq(0),64.5,'춘·추분',{z:15});say(s,m,dq(-OBL)+4.6,90.5,'동지 12/22',{z:15});
  return s.text(m*30,24,m>0?'앞쪽 기둥 (정면)':'뒤쪽 기둥 (뒷면)',{z:20,w:700}).text(m*32,33,'광원 고도 25°용',{z:16}).text(m*82,4,'바깥쪽: 1~6월',{z:14}).text(m*82,9,'안쪽: 7~12월',{z:14})};
const hourScale=(()=>{const s=sheet({w:232,h:232,x:-116,y:-116,k:4});s.circle(0,0,D.hour.r).circle(0,0,4.1).cross(0,0,14);HOURS.forEach(h=>{const[x,z]=hourPos(h,D.hour.pin);s.circle(x,z,2.55);const a=hourPos(h,103),b=hourPos(h,110),t=hourPos(h,87);s.line(...a,...b).text(t[0],t[1]+2,h+'시',{z:h%3?15:20,w:h%3?400:700})});
  for(let m=D.hour.from*6;m<=D.hour.to*6;m++)if(m%6){const h=m/6;s.line(...hourPos(h,m%3?107:105),...hourPos(h,110))}
  return s.text(0,-30,'시각 눈금 (태양시)',{z:20,w:700}).text(0,-20,'긴 눈금 1시간, 짧은 눈금 10분',{z:15}).text(-52,4,'북').text(52,4,'남')})();
const latScale=(()=>{const s=sheet({w:206,h:100,x:-90,y:-12,k:5});for(const m of[1,-1]){const o=m>0?16:-0,X=([x,y])=>[m*x+o,y],T=(q,a,b)=>s.line(...X(pol(a,q)),...X(pol(b,q)));
  s.poly([...arcP(D.pe.rim,-72,-22),...arcP(40,-22,-72)].map(([x,y])=>X([x,-y]))).poly(down(SHAPE.PEslot).map(X)).circle(...X([0,0]),3.1).cross(...X([0,0]),7);
  for(let l=33;l<=60;l++){T(-l,l%5?68:65,72);if(l%5===0){const u=X(pol(61.5,-l));s.text(u[0],u[1]+1,l+'°',{z:16})}}
  const a=X(pol(56,-SEOUL.lat)),b=X(pol(72,-SEOUL.lat));s.center(...a,...b);const t=X(pol(80,-SEOUL.lat+1));s.text(t[0]+m*2,t[1]+2,'서울',{z:15,c:'var(--red)'}).text(...X([14,10]),m>0?'서쪽 귀판':'동쪽 귀판',{z:16,w:700})}return s})();
const grid=(()=>{const s=sheet({w:206,h:206,x:-103,y:-103,k:4});s.poly(SHAPE.MP.map(([x,z])=>[-z,x]));for(let v=-95;v<100;v+=5){const l=Math.abs(v)>75?175-Math.abs(v):100,c=v%25?'var(--line)':'var(--soft)';s.raw(`<path d="M${(v+103)*4} ${(103-l)*4}V${(103+l)*4}M${(103-l)*4} ${(v+103)*4}H${(103+l)*4}" stroke="${c}" stroke-width="${v%25?1:1.6}"/>`)}
  s.center(0,-100,0,100).center(-100,0,100,0);[1,-1].forEach(q=>s.rect(q*20-2.2,-sl,4.4,2*sl,2.2).circle(q*D.dial.pz,D.dial.px,1.6));return s.text(0,-91,'북',{z:26,w:700}).text(0,95,'남',{z:26,w:700}).text(-90,2,'서',{z:26,w:700}).text(90,2,'동',{z:26,w:700}).text(-60,-91,'한 칸 5mm = 1m (1:200)',{z:14})})();
// 해시계. 그림의 위가 북쪽, 오른쪽이 동쪽이다
const dialSheet=lat=>{const s=sheet({w:98,h:64,x:-49,y:-29,k:8}),g=D.dial.g,gx=D.dial.gx,at=p=>p&&[-p[1],p[0]+gx],ok=p=>p&&Math.abs(p[0])<44&&Math.abs(p[1])<24;s.rect(-45,-25,90,50).cross(0,gx,4);[1,-1].forEach(q=>s.circle(q*D.dial.pz,D.dial.px,1.6));
  const run=(P,c,sw=2)=>{let cur=[];const put=()=>{if(cur.length>1)s.raw(`<path d="M${cur.map(([x,y])=>((x+49)*8).toFixed(1)+' '+((y+29)*8).toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${sw}"/>`);cur=[]};P.forEach(p=>ok(p)?cur.push(p):put());put()};
  DATES.forEach(d=>run(Array.from({length:161},(_,i)=>8+i/20).filter(h=>d.id!=='win'||h>8.99&&h<15.01).map(h=>at(dialPoint(lat,d.dec,h,g))),d.dec?'var(--red)':'var(--blue)',2.4));
  for(let h=8;h<=16;h++){const L=Array.from({length:48},(_,i)=>at(dialPoint(lat,OBL-i*OBL*2/47,h,g)));run(L,'var(--ink)');const e=L.findLast(ok);if(e){const l=Math.hypot(e[0],e[1]-gx)||1,x=e[0]+e[0]/l*3.2,y=e[1]+(e[1]-gx)/l*3.2;s.text(clampV(x,-42.5,42.5),clampV(y,-22.6,24)+.9,h,{z:20})}}
  return s.text(0,31,`북위 ${lat}°, 핀 15mm. 빨강: 하지(아래)와 동지(위), 파랑: 춘·추분`,{z:15}).text(-38,-26.2,'북쪽 ↑',{z:18,w:700})};
const P9='합판 9mm',P6='합판 6mm',PAPER='종이에 1:1로 인쇄';
drawSheets($('sheets'),[
 {ref:'UP',name:'옆기둥',mat:P9,q:2,s:upS,print:1,wide:1,note:'오른쪽이 광원 쪽입니다. 앞쪽과 뒤쪽에 같은 모양을 뒤집어 씁니다. 축 구멍의 높이 180mm가 가장 중요한 치수입니다.'},
 {ref:'CC',name:'날짜 옆판',mat:P9,q:2,s:ccS,note:'가운데의 빨간 선은 바깥면에 긋는 표시선입니다. 왼쪽 가장자리가 멈춤 핀에 닿습니다.'},
 {ref:'TC',name:'위도 기둥',mat:P9,q:2,s:tcS,note:'가운데의 빨간 선은 바깥면에 긋는 표시선입니다.'},
 {ref:'PE',name:'위도 귀판',mat:P6,q:2,s:peS,note:'앞쪽(서쪽)에 쓰는 방향으로 그렸습니다. 다른 한 장은 뒤집어 씁니다.'},
 {ref:'CP',name:'날짜 판',mat:P9,q:1,s:cpS,note:'파선은 아래에 붙이는 각재의 안쪽 모서리입니다. 30분 구멍은 정시 구멍에서 7.5° 돌아간 자리입니다.'},
 {ref:'HD',name:'시각 원판',mat:P6,q:1,s:hdS,note:'위에서 본 그림입니다. 파선은 위에 세우는 위도 기둥의 안쪽 면입니다.'},
 {ref:'MP',name:'모형 판',mat:P6,q:1,s:mpS,wide:1,note:'지름 3.2mm 구멍 두 개는 해시계를 꽂는 자리입니다.'},
 {ref:'BP',name:'바닥판',mat:'합판 18mm',q:1,s:bpS,wide:1,note:'아랫면에 접시머리 자리를 냅니다. 파선은 위에 놓는 각재의 자리입니다.'},
 {ref:'WM',name:'창 모형의 벽과 지붕, 해시계 판',mat:'합판 3mm',q:1,s:wmS,wide:1,note:'창은 위쪽이 열린 모양이고 지붕이 창의 윗변이 됩니다. 옆벽은 도면에 한 장만 그렸고 DXF의 수량은 2장입니다.'},
 {ref:'WM',name:'창 모형 바닥',mat:P6,q:1,s:wbS,note:'M4 발톱 너트를 윗면에서 박습니다.'},
 {ref:'RB',name:'뒤 건물',mat:'목재 50×50',q:1,s:rbS,note:'아랫면의 인서트 너트 간격은 모형 판의 홈 간격과 같습니다.'},
 {ref:'FB',name:'앞 건물의 아래층',mat:'목재 20×50',q:1,s:fbS,note:'윗면의 큰 구멍 두 개에는 층 고정 나사의 인서트 너트를, 아랫면의 구멍 두 개에는 모형 고정 나사의 인서트 너트를 박습니다. 두 구멍의 중심은 20mm 떨어져 있습니다.'},
 {ref:'SB',name:'층 블록',mat:'목재 15×50',q:2,s:sbS,note:'두 장의 모양이 같습니다. 두 장과 아래층을 겹쳐 놓고 구멍의 위치를 함께 표시합니다. 해시계 구멍은 관통하지 않습니다.'},
 {ref:'BS',name:'층 고정 나사의 단면',mat:'왼쪽 절반',q:1,s:fxS,wide:1,note:'블록이 없으면 아래층만 모형 고정 나사로 고정합니다. 블록이 1개이면 길이 25mm, 2개이면 40mm인 나사를 씁니다. 두 경우 모두 나사가 아래층에 10mm 들어가고, 깊이 12mm인 구멍의 바닥에 닿지 않습니다.'},
 {ref:'DS',name:'날짜 눈금, 앞쪽',mat:PAPER,q:1,s:dateScale(1),print:1,note:'숫자는 그 달의 1일이고, 숫자가 없는 짧은 선은 15일입니다. 2026년의 적위로 계산했고 다른 해와의 차이는 0.3°보다 작습니다.'},
 {ref:'DS',name:'날짜 눈금, 뒤쪽',mat:PAPER,q:1,s:dateScale(-1),print:1,note:'뒤쪽 기둥의 바깥면에 붙입니다.'},
 {ref:'HS',name:'시각 눈금',mat:PAPER,q:1,s:hourScale,print:1,wide:1,note:'A3 용지에 인쇄합니다. 구멍 17개의 중심을 뚫는 본으로도 씁니다.'},
 {ref:'LS',name:'위도 눈금',mat:PAPER,q:1,s:latScale,print:1,wide:1,note:'두 장을 오려 귀판의 바깥면에 붙입니다. 표시선이 가리키는 숫자가 북위입니다.'},
 {ref:'GS',name:'모형 판 격자',mat:PAPER,q:1,s:grid,print:1,wide:1,note:'위에서 본 그림이고 북쪽이 위입니다. 붙인 뒤 홈과 구멍을 칼로 오려 냅니다.'},
 {ref:'SD',name:'해시계 눈금',mat:PAPER,q:1,s:dialSheet(SEOUL.lat),print:1,note:'북위 37.57°용입니다. 숫자는 태양시입니다. 다른 위도의 눈금은 <a href="#why">원리 절</a>에서 만듭니다.'}]);

// ── 조립도 ── 왼쪽은 정면(춘·추분 정오, 북위 37.57°), 오른쪽은 광원 쪽에서 본 모습(모든 판이 수평)
const A=sheet({w:880,h:420,x:-240,y:-160,k:1.29}),F='var(--panel)',tt=D.E,aa=90-SEOUL.lat,rt=(q,P)=>P.map(([x,y])=>[x*cosd(q)-y*sind(q),x*sind(q)+y*cosd(q)]),RC=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],fr=(ref,q,P,f=F)=>A.part(ref,s=>s.poly(down(rt(q,P)),true,f)),cy=D.cp.y-D.cp.t,ph=tt-aa,yb=-D.hc,yf=yb-B.t,PT=(q,x,y)=>{const[p]=rt(q,[[x,y]]);return[p[0],-p[1]]};
fr('BP',0,RC(-B.x,yf,B.x,yb));fr('FT',0,RC(-142,D.floor,-118,yf));fr('FT',0,RC(118,D.floor,142,yf));fr('UP',0,SHAPE.UP);A.poly(down(SHAPE.UPslot),true,F);fr('UB',0,RC(-120,yb,120,yb+20));
fr('CC',tt,SHAPE.CC,'color-mix(in srgb,var(--sign) 30%,var(--panel))');fr('CB',tt,RC(-62,cy-20,62,cy));fr('CP',tt,RC(-cx,cy,cx,D.cp.y));fr('HD',tt,RC(-110,D.hour.y-6,110,D.hour.y));fr('TB',tt,RC(-40,D.hour.y,40,D.hour.y+15));fr('CT',tt,RC(-16,cy-13,16,cy));
fr('TC',tt,SHAPE.TC);fr('PE',ph,SHAPE.PE,'color-mix(in srgb,var(--sign) 30%,var(--panel))');A.poly(down(rt(ph,SHAPE.PEslot)));fr('MP',ph,RC(-100,14,100,20));fr('RB',ph,RC(-100,20,-50,70));fr('FB',ph,RC(50,20,100,40),'var(--sign)');A.part('SB',s=>[0,1].forEach(k=>s.poly(down(rt(ph,RC(50,20+D.front(k),100,20+D.front(k+1)))),true,'color-mix(in srgb,var(--sign) 55%,var(--panel))')));fr('SD',ph,RC(50,70,100,73));{const a=PT(ph,93,73),b=PT(ph,93,88);A.line(...a,...b)}
A.part('LB',s=>s.circle(0,0,6,F).circle(...PT(tt,0,-50),10,F)).cross(0,0,12);
{const L=[cosd(25),-sind(25)],p=[140,-66];A.leader(...PT(0,132,62),...PT(0,190,89),'광원, 고도 25°').text(0,252,'정면: 춘·추분 정오 (앞쪽 기둥 생략)',{w:700})}
A.dimV(0,180,-196,-20,'180').dimH(-B.x,B.x,232,198);
const ox=410,Rz=(ref,z0,y0,z1,y1,f=F)=>{for(const s of[1,-1])A.part(ref,o=>o.rect(ox+Math.min(s*z0,s*z1),-y1,z1-z0,y1-y0,0,f))},Rm=(ref,z,y0,y1,f=F)=>A.part(ref,o=>o.rect(ox-z,-y1,2*z,y1-y0,0,f)),u0=D.up.z+D.up.t;
Rm('BP',B.z,yf,yb);Rz('FT',143,D.floor,167,yf);Rz('UB',u0,yb,u0+20,yb+20);Rz('UP',D.up.z,yb,u0,22);Rm('CP',Z,cy,D.cp.y);Rz('CB',Z-20,cy-20,Z,cy);Rz('CC',Z,-D.cc.low,Z+9,20);Rm('FL',80,D.cp.y,D.hour.y-6,'var(--ink)');Rm('HD',110,D.hour.y-6,D.hour.y);Rm('CT',16,cy-13,cy);Rz('TB',43,D.hour.y,58,D.hour.y+15);Rz('TC',58,D.hour.y,67,13);Rz('PE',68.5,-72,74.5,14);Rz('EB',74.5,-1,89.5,14);Rm('MP',100,14,20);Rm('FB',55,20,40,'var(--sign)');A.part('SB',s=>[0,1].forEach(k=>s.rect(ox-55,-20-D.front(k+1),110,bl.fl,0,'color-mix(in srgb,var(--sign) 55%,var(--panel))')));Rz('BS',bl.sz-2,70-D.screw(2),bl.sz+2,70,'var(--line)');Rm('SD',45,70,73);
Rz('PV',Z-5,-4,u0+12,4,'var(--line)');Rz('LK',Z-4,-78,u0+14,-72,'var(--line)');Rz('LB',54,-3,86,3,'var(--line)');Rz('LB',54,-53,90,-47,'var(--line)');Rz('TS',14,4,26,14,'var(--line)');Rz('SP',Z,-49,u0+30,-43,'var(--red)');A.cross(ox,0,12);
A.dimH(ox-B.z,ox+B.z,232,198).dimH(ox-D.up.z,ox+D.up.z,-52,-22).dimV(0,H,ox-30,ox-10);
A.balloon(-120,190,-170,214,'BP').balloon(-70,140,-170,150,'UP').balloon(-100,170,-216,176,'UB').balloon(...PT(tt,-60,-100),-170,96,'CP').balloon(...PT(tt,-95,-116),-216,60,'HD').balloon(...PT(tt,-30,-70),-128,34,'TC').balloon(...PT(tt,45,-140),176,150,'CC').balloon(...PT(tt,0,-50),176,52,'LB').balloon(...PT(ph,50,-40),174,-12,'PE').balloon(...PT(ph,-60,17),-150,-24,'MP').balloon(...PT(ph,-75,60),-130,-92,'RB').balloon(...PT(ph,75,52),130,-128,'SB').balloon(...PT(ph,75,30),158,-42,'FB').balloon(...PT(ph,60,72),20,-130,'SD');
A.balloon(ox+147,-10,ox+178,-40,'PV').balloon(ox+82,-5,ox+124,-34,'EB').balloon(ox+50,105,ox+118,84,'TB').balloon(ox+72,60,ox+118,48,'PE').balloon(ox+10,136,ox+40,160,'CT').balloon(ox-60,119.5,ox-100,160,'FL').balloon(ox-20,-9,ox-128,-52,'TS').balloon(ox+40,-50,ox+92,-88,'BS').balloon(ox+122,139,ox+96,168,'CB').balloon(ox+80,50,ox+124,14,'LB').balloon(ox-155,202,ox-190,222,'FT').balloon(ox-184,46,ox-210,18,'SP').balloon(ox-168,75,ox-206,108,'LK').text(ox,252,'광원 쪽에서 본 모습',{w:700});
$('asm').innerHTML=A.svg('일조 실험대 조립도');
const pick=mechPick(PARTS,'MP');
const view=mechView($('v3'),{parts:PARTS,steps:STEPS,build:heliodonBuild,pick,rate:1.5,dir:[.45,.4,1]});
$('vF').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('vF').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));view.set({floors:+b.dataset.n})};
mechFigures('heliodon',PARTS,STEPS,heliodonBuild,[.45,.4,1]);

// ── 첫 화면 ──
const tx=(x,y,s,c='var(--ink)',z=20,an='middle',wt=700)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${an}" font-size="${z}" font-weight="${wt}" fill="${c}" style="paint-order:stroke" stroke="var(--board)" stroke-width="5" stroke-linejoin="round">${s}</text>`;
const SUN='light-dark(#ffd21f,#e0b400)',SH='light-dark(#5d6474,#0b0d14)',WALL='light-dark(#c9b48a,#6b5836)',path=(P,a)=>`<path d="M${P.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')}z" ${a}/>`,line=(a,b,c,d,s,e='')=>`<path d="M${a.toFixed(1)} ${b.toFixed(1)}L${c.toFixed(1)} ${d.toFixed(1)}" stroke="${s}" ${e}/>`;
// 볼록한 창틀로 다각형을 자른다. keep은 남길 쪽을 +로 하는 일차식이다
const cutBy=(Q,keep)=>{const o=[];Q.forEach((p,i)=>{const q=Q[(i+1)%Q.length],s=keep(p),t=keep(q);if(s>=0)o.push(p);if(s*t<0){const u=s/(s-t);o.push([p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u])}});return o};
const WIN={sill:.9,h:1.5},FW=22,tsec=h=>40+(h-4)*620/16;
const hero=()=>{const n=+$('hN').value,h=+$('hT').value,e=+$('hE').value,lat=+$('hL').value,Hb=+$('hH').value,Dd=+$('hD').value,dec=sunDay(n).dec,s=sunAt(lat,dec,h),k=profile(s),site={eave:e,H:Hb,D:Dd,W:FW},W=windowAt(s,site,WIN),day=sunHours(lat,dec,site,WIN),[mo,da]=dateOf(n),up=s.alt>0;
  let o=`<rect width="700" height="500" rx="12" fill="var(--board)"/>`;
  // 왼쪽: 창의 단면. 1m = 62px
  const K=62,gy=312,xw=158,Y=v=>gy-v*K,x0=22,top=WIN.sill+WIN.h,beam=(a,b)=>cutBy(cutBy([[xw,Y(a)],[xw,Y(b)],[xw-300,Y(b)+300*k],[xw-300,Y(a)+300*k]],p=>gy-p[1]),p=>p[0]-x0);
  o+=`<rect x="${x0}" y="${Y(top)}" width="${xw-x0}" height="${top*K}" fill="light-dark(#e6e1d2,#23211a)"/>`;
  const la=WIN.sill+W.low,lb=top-W.top;if(up&&k&&lb>la)o+=path(beam(la,lb),`fill="${SUN}" opacity=".55"`);
  o+=`<rect x="${x0-6}" y="${Y(top)-8}" width="${xw-x0+12}" height="8" fill="${WALL}"/><rect x="${xw-3}" y="${Y(top)-8}" width="${e*K+9}" height="8" fill="${RED}"/><rect x="${xw-6}" y="${Y(WIN.sill)}" width="12" height="${WIN.sill*K}" fill="${WALL}"/><rect x="${x0-6}" y="${Y(top)}" width="6" height="${top*K}" fill="${WALL}"/><path d="M12 ${gy}H246v6H12z" fill="var(--ink)"/>`;
  if(up&&k){o+=`<rect x="${xw-4}" y="${Y(top)}" width="8" height="${WIN.h*K}" fill="${SH}"/>`+(lb>la?`<rect x="${xw-4}" y="${Y(lb)}" width="8" height="${(lb-la)*K}" fill="${SUN}"/>`:'');const t=[xw+6+e*K,Y(top)],r=Math.min((236-t[0]),(t[1]-46)/k);if(r>4)o+=line(t[0],t[1],t[0]+r,t[1]-r*k,'light-dark(#c98a00,#ffd21f)','stroke-width="3.5"');o+=line(t[0],t[1],xw,t[1]+(t[0]-xw)*k>gy?gy:t[1]+(t[0]-xw)*k,'light-dark(#c98a00,#ffd21f)','stroke-width="2" stroke-dasharray="6 5"')}
  else o+=`<rect x="${xw-4}" y="${Y(top)}" width="8" height="${WIN.h*K}" fill="${SH}"/>`;
  o+=tx(128,28,'창의 단면','var(--ink)',20)+tx(200,Y(1.5),up&&k?Math.round(W.lit*100)+'%':'0%','var(--ink)',22)+tx(200,Y(1.5)+20,'햇빛','var(--ink)',16,'middle',400);
  // 오른쪽: 두 건물의 단면. 남쪽이 오른쪽이다
  const m=Math.min(7.2,416/(Dd+14)),bx=268,rx=bx+6*m,fx=rx+Dd*m,g=v=>gy-v*m,sc=v=>Math.max(0,v),lo=Math.max(0,Math.abs(Dd*tand(s.az))<FW/2&&up&&k?Hb-Dd*k:0);
  if(up&&k&&Hb){const reach=Math.min(Dd,Hb/k),hit=Hb-Dd*k,P=hit>0?[[fx,gy],[fx,g(Hb)],[rx,g(hit)],[rx,gy]]:[[fx,gy],[fx,g(Hb)],[fx-reach*m,gy]];o+=path(P,`fill="${SH}" opacity="${lo>0||hit<=0?.55:.25}"`)}
  o+=`<rect x="${bx}" y="${g(10)}" width="${6*m}" height="${10*m}" fill="${WALL}"/><rect x="${fx}" y="${g(Hb)}" width="${8*m}" height="${Hb*m}" fill="${SUN}" stroke="var(--ink)" stroke-width="1.5"/><path d="M256 ${gy}H690v6H256z" fill="var(--ink)"/><rect x="${rx-4}" y="${g(top)}" width="7" height="${WIN.h*m}" fill="${W.mid?SUN:SH}" stroke="var(--ink)" stroke-width="1.5"/>`;
  if(up&&k&&Hb){const l=Math.min((690-fx)/1,(g(Hb)-50)/k);if(l>0)o+=line(fx,g(Hb),fx+l,g(Hb)-l*k,'light-dark(#c98a00,#ffd21f)','stroke-width="3.5"')}
  o+=tx(470,28,'두 건물의 단면','var(--ink)',20)+tx(rx+Dd*m/2,gy-8,Dd+'m','var(--ink)',19)+tx(fx+4*m,Math.min(gy-8,g(Hb/2)+7),Hb?Hb+'m':'','var(--ink)',19)+tx(264,gy+26,'북','var(--ink)',18,'start')+tx(686,gy+26,'남','var(--ink)',18,'end');
  if(!up)o+=tx(470,150,'해가 지평선 아래에 있음','var(--ink)',22);else if(!k)o+=tx(470,150,'해가 벽의 북쪽에 있음','var(--ink)',22);
  // 아래: 하루의 일조 시간
  const ty=404,L=dayLen(lat,dec)/2;o+=tx(24,372,`창 가운데의 일조 ${f1(day.total)}시간`,'var(--ink)',22,'start')+tx(676,372,`낮의 길이 ${f1(2*L)}시간`,'var(--ink)',17,'end',400)+`<rect x="40" y="${ty}" width="620" height="34" rx="4" fill="${SH}"/><rect x="${tsec(Math.max(4,12-L))}" y="${ty}" width="${tsec(Math.min(20,12+L))-tsec(Math.max(4,12-L))}" height="34" fill="light-dark(#b9c4d6,#3b465a)"/>`+day.spans.map(([a,b])=>`<rect x="${tsec(Math.max(4,a)).toFixed(1)}" y="${ty}" width="${(tsec(Math.min(20,b))-tsec(Math.max(4,a))).toFixed(1)}" height="34" fill="${SUN}"/>`).join('');
  for(let q=4;q<=20;q+=2)o+=`<path d="M${tsec(q)} ${ty+34}v8" stroke="var(--ink)" stroke-width="2"/>`+tx(tsec(q),ty+62,q,'var(--ink)',17,'middle',400);
  o+=`<path d="M${tsec(h)} ${ty-8}v50" stroke="${RED}" stroke-width="5"/>`+tx(350,ty+86,'태양시. 노란색: 햇빛이 닿음, 푸른색: 그늘','var(--ink)',16,'middle',400);
  $('hs').innerHTML=o;const lab=(id,t)=>$(id).parentElement.querySelector('b').textContent=t;lab('hN',`${mo}월 ${da}일`);lab('hT',clock(h));lab('hE',f2(e)+'m');lab('hL',lat+'°');lab('hH',Hb+'m');lab('hD',Dd+'m');
  $('hO').textContent=!up?'해가 뜨지 않은 시각입니다':!k?'햇빛이 벽의 뒤쪽에서 옵니다':`창에 닿는 햇빛 ${Math.round(W.lit*100)}%, 태양의 고도 ${f1(s.alt)}°`;
  const len=up?shadowLen(Hb,s):0;$('hS').textContent=(up&&Hb?`앞 건물의 그림자 길이는 ${len>200?'200m보다 깁니다':f1(len)+'m입니다'}. `:'')+(up&&k?`처마는 창의 위쪽 ${f2(W.top)}m에, 앞 건물은 창의 아래쪽 ${f2(W.low)}m에 그늘을 만듭니다. `:'')+`9시부터 15시까지 가장 길게 이어진 일조는 ${f1(day.run)}시간입니다. 앞 건물의 폭은 22m, 창은 바닥에서 0.9~2.4m로 정했습니다.`};
['hN','hT','hE','hL','hH','hD'].forEach(i=>$(i).oninput=hero);hero();

// ── 계산기 ──
const val=(i,a,b)=>clampV(+$(i).value||0,a,b),on=(ids,f)=>{ids.forEach(i=>$(i).addEventListener('input',f));f()},th=l=>`<thead><tr>${l.map(t=>`<th>${t}</th>`).join('')}</tr></thead>`,row=l=>`<tr>${l.map(t=>`<td>${t}</td>`).join('')}</tr>`;
on(['cL','cO','cM','cD','cH','cZ'],()=>{const lat=val('cL',-66,66),lon=val('cO',-180,180),mo=Math.round(val('cM',1,12)),da=Math.min(MD[mo-1],Math.round(val('cD',1,31))),h=val('cH',0,24),z=val('cZ',-180,180),n=dayOf(mo,da),d=sunDay(n),s=sunAt(lat,d.dec,h),L=dayLen(lat,d.dec)/2,c=q=>clock((clockOf(q,n,lon,z)+24)%24),S=setting(lat,d.dec,h,D.E);
  $('cT').textContent=s.alt>0?neg(`고도 ${f1(s.alt)}°, 방위 ${f1(s.az)}°`):'해가 지평선 아래에 있습니다';
  $('cR').innerHTML=neg(`적위 ${f2(d.dec)}°, 균시차 ${f1(d.eot)}분`)+`<br>표준시 ${c(h)}, 남중 ${c(12)}, 일출 ${c(12-L)}, 일몰 ${c(12+L)}<br>`+(lat>=33&&lat<=60?neg(`실험대의 각도: 날짜 틀 ${f1(S.t)}°, 시각 원판 ${f1(S.H)}°, 모형 판 ${f1(S.a)}°`):'실험대의 위도 범위 33~60°를 벗어났습니다.');
  // 태양 경로: 가로는 방위, 세로는 고도
  const X=a=>50+(a+130)*570/260,Y=a=>290-a*250/85;let o='<rect width="640" height="340" rx="10" fill="var(--board)"/>';for(let a=0;a<=80;a+=20)o+=`<path d="M50 ${Y(a)}H620" stroke="var(--line)" stroke-width="1.5"/>`+tx(42,Y(a)+6,a+'°','var(--ink)',15,'end',400);for(const[a,t]of[[-90,'동'],[-45,'남동'],[0,'남'],[45,'남서'],[90,'서']])o+=`<path d="M${X(a)} 40V290" stroke="var(--line)" stroke-width="1.5"/>`+tx(X(a),312,t,'var(--ink)',16,'middle',400);
  const curve=(dec,col,wd,da='')=>{let p='',pen=0;for(let i=0;i<=192;i++){const q=sunAt(lat,dec,i/8);if(q.alt<0||Math.abs(q.az)>130){pen=0;continue}p+=(pen?'L':'M')+X(q.az).toFixed(1)+' '+Y(q.alt).toFixed(1);pen=1}return`<path d="${p}" fill="none" stroke="${col}" stroke-width="${wd}"${da}/>`};
  o+=curve(OBL,RED,3)+curve(0,BLU,3)+curve(-OBL,'var(--ink)',3)+curve(d.dec,'light-dark(#b87900,#ffd21f)',2,' stroke-dasharray="7 5"');if(lat>=24)for(const q of DATES)o+=tx(X(0),Y(sunAt(lat,q.dec,12).alt)-8,DN[q.id],'var(--ink)',16);
  if(s.alt>0&&Math.abs(s.az)<130)o+=`<circle cx="${X(s.az)}" cy="${Y(s.alt)}" r="10" fill="${SUN}" stroke="var(--ink)" stroke-width="2.5"/>`;$('ps').innerHTML=o+tx(335,334,'방위 (가로)와 고도 (세로)','var(--ink)',15,'middle',400)});
$('vB').innerHTML=DATES.map(d=>{const L=dayLen(SEOUL.lat,d.dec)/2,a=sunAt(SEOUL.lat,d.dec,12),b=sunAt(SEOUL.lat,d.dec,15);let e=0;for(let h=12-L;h<=12+L;h+=1/60)e=Math.max(e,angle(lampDir(setting(SEOUL.lat,d.dec,h,D.E),D.E),sunVec(sunAt(SEOUL.lat,d.dec,h))));return row([DN[d.id],f1(a.alt)+'°',f1(b.alt)+'°',f1(b.az)+'°',f1(2*L)+'시간',e<1e-5?'0.00001°보다 작음':e.toFixed(5)+'°'])}).join('');
on(['eL','eW','eG','eE'],()=>{const lat=val('eL',24,66),h=val('eW',.1,5),g=val('eG',0,3),e=val('eE',0,5),need=(g+h)/profile(sunAt(lat,OBL,12));$('eO').textContent=Number.isFinite(need)&&need>0?`하지 정오에 창 전체를 가리는 처마는 ${need.toFixed(3)}m입니다`:'이 위도에서는 하지 정오의 태양이 벽의 북쪽에 있습니다';
  $('eT').innerHTML=th(['날짜','정오의 고도','창의 위쪽에 생기는 그늘','햇빛이 닿는 높이'])+'<tbody>'+DATES.map(d=>{const s=sunAt(lat,d.dec,12),q=profile(s)?clampV(eaveShade(e,s)-g,0,h):h;return row([DN[d.id],f1(s.alt)+'°',q.toFixed(3)+'m',(h-q).toFixed(3)+'m'])}).join('')+'</tbody>'});
let wait=0;const spacing=()=>{const lat=val('bL',24,66),dec=val('bA',-OBL,OBL),Hb=val('bH',0,200),Wb=val('bW',1,500),c=val('bC',0,100),Dd=val('bD',1,400),win={sill:c-.01,h:.02},run=q=>sunHours(lat,dec,{eave:0,H:Hb,D:q,W:Wb},win),r=run(Dd),s=sunAt(lat,dec,12);
  $('bO').textContent=`일조 ${f1(r.total)}시간, 9~15시에 이어진 시간 ${f1(r.run)}시간`;
  // 연속 2시간을 만족하는 가장 짧은 거리. 거리를 0.5m씩 늘리며 찾는다
  let min=null;const far=Math.max(5,Hb*4);if(dayLen(lat,dec)>2)for(let q=1;q<=far;q+=far>80?far/160:.5)if(run(q).run>=2){min=q;break}
  $('bS').textContent=(s.alt>0?`정오의 그림자 길이는 ${f1(shadowLen(Hb,s))}m입니다. `:'')+(min?`이어진 일조가 2시간 이상이 되는 가장 짧은 거리는 약 ${f1(min)}m입니다.`:'이 조건에서는 이어진 일조가 2시간이 되는 거리를 찾지 못했습니다.');
  $('bT').innerHTML=th(['거리 ÷ 높이','거리','일조 시간','9~15시에 이어진 시간'])+'<tbody>'+[.5,.8,1,1.25,1.5,1.75,2,2.5].map(q=>{const v=run(Math.max(1,q*Hb));return row([q,f1(q*Hb)+'m',f1(v.total)+'시간',f1(v.run)+'시간'])}).join('')+'</tbody>'};
['bL','bA','bH','bW','bC','bD'].forEach(i=>$(i).oninput=()=>{clearTimeout(wait);wait=setTimeout(spacing,150)});spacing();
on(['aD','aR','aS','aP'],()=>{const d=val('aD',.3,20)*1000,r=val('aR',0,200),z=val('aS',1,300),p=val('aP',1,300);$('aO').textContent=`각도의 오차 ${f1(Math.atan(r/d)/RAD)}°, 경계의 흐림 ${f1(z*p/d)}mm`;$('aT').innerHTML=th(['광원의 거리','50mm 떨어진 곳','100mm 떨어진 곳','경계의 흐림'])+'<tbody>'+[1,1.5,2,3,5].map(q=>row([q+'m',f1(Math.atan(.05/q)/RAD)+'°',f1(Math.atan(.1/q)/RAD)+'°',f1(z*p/q/1000)+'mm'])).join('')+'</tbody>'});
on(['dL'],()=>{const l=+$('dL').value;$('dO').textContent=l+'°';$('dial').innerHTML=dialSheet(l).svg('해시계 눈금').replace(/style="min-width:\d+px"/,'')});
$('dP').onclick=()=>sheetPdfButton($('dP'),$('dial').querySelector('svg'),'해시계 눈금','heliodon-dial');

// ── 실험 기록표 ── 입력값은 브라우저에 저장한다. LED의 값은 광원이 2m 떨어진 한 점일 때 모서리를 지나는 빛으로 구한다
const KEY='heliodon-test';let rec={};try{rec=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(rec))}catch{}},esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const lampPos=dec=>lampDir(setting(SEOUL.lat,dec,12,D.E),D.E).map(v=>v*D.dist),shadeBld=dec=>{const L=lampPos(dec),y=D.top+D.bld.h,k=D.bld.h/(L[1]-y);return(L[0]-50)*k},EV=.378*1000/D.win.scale,shadeWin=dec=>{const L=lampPos(dec),xw=D.win.x+D.win.d/2,y=D.top+D.win.base+D.win.sill+D.win.h;return Math.min(D.win.h,(L[1]-y)*EV/(L[0]-xw-EV))};
const R1=DATES.flatMap(d=>{const s=sunAt(SEOUL.lat,d.dec,12);return[[DN[d.id]+', 앞 건물의 그림자',shadowLen(D.bld.h,s),shadeBld(d.dec),shadowLen(10,s)],[DN[d.id]+', 처마의 그늘',Math.min(D.win.h,eaveShade(EV,s)),shadeWin(d.dec),Math.min(1.5,eaveShade(.378,s))]]}),R2=[50,60,75,80,100].map(q=>[q,sunHours(SEOUL.lat,-OBL,{eave:0,H:10,D:q/5,W:22},WIN)]);
// 층 블록의 수에 따른 일조 시간. 거리는 50mm, 뒤 건물의 남쪽 면은 x=−50mm, 점의 높이는 1.65m(8.25mm)다
const GAP=50,spot=(WIN.sill+WIN.h/2)*5,R3=[0,1,2].map(n=>{const h=D.front(n);return{n,h,noon:shadowLen(h,sunAt(SEOUL.lat,-OBL,12)),sun:sunHours(SEOUL.lat,-OBL,{eave:0,H:h/5,D:GAP/5,W:22},WIN),led:lampHours(SEOUL.lat,-OBL,{H:h,D:GAP,W:D.bld.w},[-50,D.top+spot,0],D.top,D.E,D.dist)}});
const table=()=>{$('t1').innerHTML=R1.map(([n,a,b,c],i)=>row([n,f1(a),f1(b),`<input type="number" step=".5" min="0" data-r="a${i}" aria-label="${n} 측정값" value="${esc(rec['a'+i])}">`,`<span id="da${i}"></span>`,f2(c)+'m'])).join('');
  $('t2').innerHTML=R2.map(([q,r],i)=>row([`${q}mm (${q/5}m)`,r.spans.map(([a,b])=>clock(a)+'~'+clock(b)).join('<br>'),f1(r.total)+'시간',f1(r.run)+'시간',`<input type="number" step=".1" min="0" data-r="b${i}" aria-label="거리 ${q}mm의 관찰한 일조 시간" value="${esc(rec['b'+i])}">`,`<span id="db${i}"></span>`])).join('');
  $('t3').innerHTML=R3.map(({n,h,noon,sun,led},i)=>row([`${h}mm (${h/5}m)`,n+'개',f1(noon)+'mm',`${f1(sun.total)}시간 (${f1(sun.run)})`,`${f1(led.total)}시간 (${f1(led.run)})`,`<input type="number" step=".1" min="0" data-r="c${i}" aria-label="높이 ${h}mm의 관찰한 일조 시간" value="${esc(rec['c'+i])}">`,`<span id="dc${i}"></span>`])).join('');diff()};
const diff=()=>{const put=(id,v,c,u)=>$(id).textContent=v===undefined||v===''?'':neg((+v-c>0?'+':'')+f1(+v-c))+u;R1.forEach((r,i)=>put('da'+i,rec['a'+i],r[2],'mm'));R2.forEach((r,i)=>put('db'+i,rec['b'+i],r[1].total,'시간'));R3.forEach((r,i)=>put('dc'+i,rec['c'+i],r.led.total,'시간'))};
table();$('rec').addEventListener('input',e=>{const r=e.target.dataset.r;if(r){rec[r]=e.target.value;keep();diff()}});
$('recC').onclick=()=>{if(confirm('기록표의 값을 모두 지울까요?')){rec={};keep();table()}};
$('recP').onclick=()=>{const c=$('rec').cloneNode(true);c.querySelectorAll('input').forEach(e=>e.replaceWith(document.createTextNode(rec[e.dataset.r]??'')));c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
  const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.append(f);const d=f.contentDocument;d.open();d.write('<!DOCTYPE html><meta charset="utf-8"><title>일조 실험 기록표</title><style>body{font:14px sans-serif}table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:6px 8px;text-align:left;height:20px}</style><h1 style="font-size:18px">일조 실험 기록표</h1><p>날짜와 광원:</p>'+c.innerHTML);d.close();setTimeout(()=>{f.contentWindow.print();setTimeout(()=>f.remove(),60000)},300)};
}
