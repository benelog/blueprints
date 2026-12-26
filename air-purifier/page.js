// 공기청정기 페이지: 첫 화면의 농도 곡선, 회로 표, 도면, 조립도, 3D, 계산기
{
const f1=(v,n=3)=>String(+(+v).toPrecision(n)),num=(i,lo=0,hi=1e6)=>{const v=parseFloat($(i).value);return Math.max(lo,Math.min(hi,Number.isFinite(v)?v:lo))},R=id=>{const e=$(id);e.parentNode.querySelector('b').textContent=e.value+(e.dataset.u||'');return+e.value},ALL=[...PARTS,...COMP];
drawParts(ALL,'air-purifier-parts','나사못 3×14 2개, 3×10 2개, 5mm 나일론 스페이서 2개, 고무 발용 나사 4개\n양면테이프, 주석도금선, 실납, 수축 튜브');
$('sch').innerHTML=circuitArt.sch();$('wd').innerHTML=circuitArt.wir();$('bk').innerHTML=circuitArt.back();

// ── 첫 화면: 방과 농도 곡선 ──
const INK='#17160f',MAX=at(1),CMAX=cadrOf(MAX.Q),BASE={ach:.5,out:35};
$('fC').textContent=Math.round(CMAX)+'m³/h';$('fA').textContent='약 '+Math.round(areaOf(CMAX))+'m²';$('fW').textContent='약 '+lerp(FAN.watt,dutyOf(1)).toFixed(0)+'W';
const tx=(x,y,s,a='start',z=16,w=400,c=INK)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
const seed=Array.from({length:900},(_,i)=>{const q=k=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};return[q(1),q(2),1.3+q(3)*1.5]});
const mins=h=>h===Infinity?null:Math.round(h*60);
const hero=()=>{const A=R('hA'),k=R('hK')/100,c0=R('hC'),T=R('hT'),o=at(k),cadr=cadrOf(o.Q),p={V:A*ROOM.h,cadr,c0,...BASE},off={...p,cadr:0},now=roomExact(T/60,p),nowOff=roomExact(T/60,off);
  // 방: 높이 2.4m를 190px로, 정사각형 바닥의 한 변을 같은 축척으로 그린다
  const m=190/2.4,W=Math.sqrt(A)*m,x0=350-W/2,y0=236,n=Math.min(900,Math.round(now*A*.36)),ux=x0+W*.72;
  let s=`<rect width="700" height="600" rx="10" fill="#fffdf4"/><rect x="${x0.toFixed(1)}" y="${y0-190}" width="${W.toFixed(1)}" height="190" fill="#e9f0f4" stroke="${INK}" stroke-width="3"/>`;
  s+=`<rect x="${x0+14}" y="${y0-2*m}" width="${.85*m}" height="${2*m}" fill="#c9a26b"/><circle cx="${x0+14+.72*m}" cy="${y0-m}" r="4" fill="${INK}"/>`;
  s+=seed.slice(0,n).map(([a,b,r])=>`<circle cx="${(x0+5+a*(W-10)).toFixed(1)}" cy="${(y0-5-b*180).toFixed(1)}" r="${r.toFixed(1)}" fill="#8a5a2b"/>`).join('');
  // 공기청정기(폭 0.24m, 높이 0.39m)와 공기의 흐름
  const w=.24*m,h=.385*m;s+=`<rect x="${ux-w/2}" y="${y0-h}" width="${w}" height="${h}" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M${ux-w/2+3} ${y0-h+7}v${h-11}M${ux} ${y0-h+7}v${h-11}M${ux+w/2-3} ${y0-h+7}v${h-11}" stroke="#2f5a96" stroke-width="1.5"/><rect x="${ux-w/2+3}" y="${y0-h-1}" width="${w-6}" height="6" fill="${INK}"/>`;
  const L=16+o.Q*.32;s+=`<path d="M${ux} ${y0-h-6}v${-L}m-8 10l8 -12l8 12" fill="none" stroke="#1b6fc2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  s+=tx(350,30,`바닥 ${A}m², 천장 2.4m, 부피 ${f1(p.V)}m³`,'middle',17,700)+tx(350,264,`${T}분 뒤 ${now.toFixed(0)}µg/m³ (공기청정기가 없으면 ${nowOff.toFixed(0)}µg/m³)`,'middle',17,700);
  // 곡선
  const X0=62,PW=600,Y0=548,PH=226,top=Math.max(80,Math.ceil(c0/20)*20),X=t=>X0+t/120*PW,Y=c=>Y0-c/top*PH,cur=q=>'M'+Array.from({length:121},(_,t)=>`${X(t).toFixed(1)} ${Y(roomExact(t/60,q)).toFixed(1)}`).join('L');
  s+=Array.from({length:5},(_,i)=>top*i/4).map(v=>`<path d="M${X0} ${Y(v)}H${X0+PW}" stroke="${v?'#e4e0cf':INK}" stroke-width="${v?1:2}"/>`+tx(X0-8,Y(v)+5,f1(v),'end',14)).join('')+[0,30,60,90,120].map(v=>tx(X(v),Y0+20,v,'middle',14)).join('')+tx(X0+PW,Y0+40,'시간 (분)','end',14)+tx(X0,Y0-PH-12,'PM2.5 농도 (µg/m³)','start',14);
  s+=`<path d="M${X0} ${Y(15)}H${X0+PW}" stroke="#1d7a45" stroke-width="2" stroke-dasharray="8 5"/>`+tx(X0+PW-4,Y(15)-6,"'좋음' 기준 15",'end',14,700,'#1d7a45');
  s+=`<path d="${cur(off)}" fill="none" stroke="#8b8b86" stroke-width="3" stroke-dasharray="4 5"/><path d="${cur(p)}" fill="none" stroke="#e0241c" stroke-width="4"/><path d="M${X(T)} ${Y0}V${Y0-PH}" stroke="${INK}" stroke-width="1.5"/><circle cx="${X(T)}" cy="${Y(nowOff)}" r="6" fill="#8b8b86"/><circle cx="${X(T)}" cy="${Y(now)}" r="7" fill="#e0241c"/>`;
  s+=tx(X0+PW-4,Y0-PH+6,'점선: 공기청정기 없음, 실선: 작동','end',14);
  $('hs').innerHTML=s;const t=mins(timeTo(15,p)),end=BASE.ach*BASE.out/roomK(p.V,cadr,BASE.ach);
  $('hO').textContent=c0<=15?'처음부터 15µg/m³ 이하':t===null?'15µg/m³까지 내려가지 않음':`15µg/m³까지 ${t}분`;
  $('hS').textContent=`풍량 ${f1(o.Q)}m³/h, 청정화 능력 ${f1(cadr)}m³/h, 시간당 ${(cadr/p.V).toFixed(1)}회 정화합니다. 바깥 공기 35µg/m³가 시간당 0.5회 들어온다고 가정하면 농도는 ${end.toFixed(0)}µg/m³까지 줄어듭니다.${A>areaOf(cadr)?` 이 풍량의 적용면적은 ${f1(areaOf(cadr))}m²이므로 방이 더 넓습니다.`:''}`};
['hA','hK','hC','hT'].forEach(i=>$(i).oninput=hero);hero();

// ── 배선 표 ──
{const p=n=>BRD.pin[n].join('-'),row=(a,b)=>`<tr><td><strong>${a}</strong></td><td>${b}</td></tr>`;
$('posA').innerHTML=[['F1',`${p('F1.1')}, ${p('F1.2')}`],['D1 (1N5819)',`띠 없는 쪽 ${p('D1.A')}, 띠 있는 쪽 ${p('D1.K')}`],['C1',`+ (긴 다리) ${p('C1.+')}, − ${p('C1.-')}`],['C2',`${p('C2.1')}, ${p('C2.2')}`],['R3 (4.7kΩ)',`${p('R3.1')}, ${p('R3.2')}`],['U1',`1~4번 ${[1,2,3,4].map(i=>p('U1.'+i)).join(', ')}<br>5~8번 ${[5,6,7,8].map(i=>p('U1.'+i)).join(', ')}`],['C4 (10nF)',`${p('C4.1')}, ${p('C4.2')}`],['C3 (3.9nF)',`${p('C3.1')}, ${p('C3.2')}`],['D2 (1N4148)',`띠 없는 쪽 ${p('D2.A')}, 띠 있는 쪽 ${p('D2.K')}`],['D3 (1N4148)',`띠 없는 쪽 ${p('D3.A')}, 띠 있는 쪽 ${p('D3.K')}`],['R1 (2.2kΩ)',`${p('R1.1')}, ${p('R1.2')}`],['R2 (470Ω)',`${p('R2.1')}, ${p('R2.2')}`],['J2',`1~4번 ${[1,2,3,4].map(i=>p('J2.'+i)).join(', ')}`],['W1',`${p('W1.1')}, ${p('W1.2')}`]].map(r=>row(...r)).join('');
$('posB').innerHTML=[['잭 +','스위치 한쪽 단자'],['스위치 가운데 단자','기판 '+p('IN+')],['잭 −','기판 '+p('IN-')],['LED + (긴 다리)','기판 '+p('LED+')],['LED −','기판 '+p('LED-')],['조절기 1번','기판 '+p('P1')],['조절기 2번','기판 '+p('P2')],['조절기 3번','기판 '+p('P3')],['팬 플러그','J2. 돌기의 방향을 맞춥니다.']].map(r=>row(...r)).join('')}

// ── 부품 도면 ── 판의 세로는 앞뒤 방향(z)이고 아래쪽이 앞이다
const H=D.plate.w/2,B=D.box,bx0=B.x-B.w/2,bx1=B.x+B.w/2,hz=B.l/2,F='var(--panel)';
const bp=sheet({w:320,h:300,x:-155,y:-140,k:2.4});const blank=c=>{c.rect(-H,-H,240,240,D.plate.r);D.pot.forEach(([x,z])=>c.circle(x,z,D.rod.hole/2));return c};bp.cut('BP',1,blank).center(-H-6,0,H+6,0).center(0,-H-6,0,H+6);D.pot.forEach(([x,z])=>bp.cross(x,z,8));
[1,-1].forEach(a=>[1,-1].forEach(b=>bp.pitch(a*D.foot.at,b*D.foot.at,D.foot.r).cross(a*D.foot.at,b*D.foot.at,4)));bp.pitch(0,0,D.gas.r).pitch(0,0,D.gas.ri);
bp.dimH(-H,H,146,H).dimH(-D.rod.at,D.rod.at,134,D.rod.at).dimV(-H,H,-146,-H).dimV(-D.rod.at,D.rod.at,-134,-D.rod.at).dimH(-D.foot.at,D.foot.at,-128,-D.foot.at).dia(D.rod.at,-D.rod.at,D.rod.hole/2,130,-62,'4-Ø6.5').leader(-52,-82.8,-24,-108,'개스킷 Ø196').text(-85,-62,'고무 발',{z:13}).text(0,24,'아래 개스킷의 자리');
const tp=sheet({w:350,h:310,x:-155,y:-150,k:2.6});tp.cut('TP',1,c=>{blank(c).circle(0,0,D.fan.r);D.fanAt.forEach(([x,z])=>c.circle(x,z,D.bolt.hole/2))}).center(-H-6,0,H+6,0).center(0,-H-6,0,H+6);D.pot.forEach(([x,z])=>tp.cross(x,z,8));D.fanAt.forEach(([x,z])=>tp.cross(x,z,7).pitch(x,z,D.bolt.head/2));
[[bx0,-hz,bx1,-hz],[bx0,hz,bx1,hz],[bx0,-hz,bx0,hz],[bx1,-hz,bx1,hz]].forEach(l=>tp.hidden(...l));[-B.tabAt,...D.pcb.screw,B.tabAt].forEach(z=>tp.circle(B.x,z,1).cross(B.x,z,3.5));
tp.dimH(-H,H,150,H).dimH(-D.rod.at,D.rod.at,138,D.rod.at).dimV(-H,H,-146,-H).dimV(-D.rod.at,D.rod.at,-134,-D.rod.at).dimH(-D.fan.p/2,D.fan.p/2,-128,-D.fan.p/2).dimV(-D.fan.p/2,D.fan.p/2,-88,-D.fan.p/2).dimH(0,B.x,-140,-B.tabAt);
tp.dimV(-B.tabAt,0,132,B.x,'65').dimV(0,B.tabAt,132,B.x,'65').dimV(-B.tabAt,D.pcb.screw[0],150,B.x,'12').dimV(D.pcb.screw[0],D.pcb.screw[1],168,B.x,'54').dia(0,0,D.fan.r,-30,30,'Ø134.2').dia(62.5,62.5,2.25,40,96,'4-Ø4.5, 아랫면 접시머리 자리').dia(D.rod.at,-D.rod.at,D.rod.hole/2,136,-92,'4-Ø6.5').leader(B.x+1,B.tabAt+1,134,98,'나사 자리 4곳, Ø2').text(B.x,-26,'제어 상자',{z:13}).text(B.x,-19,'의 자리',{z:13});
const gs=sheet({w:236,h:226,x:-112,y:-108,k:2.6});gs.circle(0,0,D.gas.r,F).circle(0,0,D.gas.ri,'var(--board)').cross(0,0,104).dia(0,0,D.gas.r,88,-92,'Ø196').dia(0,0,D.gas.ri,-20,30,'Ø146').text(0,-40,'두께 5, 눌린 뒤 3').dimH(D.gas.ri,D.gas.r,112,0,'25');
const cb=sheet({w:262,h:190,x:-52,y:-22,k:3.6});{const C=D.ctl,X=x=>x-bx0,Z=z=>z+hz+B.tab,ox=96,t=B.t,Lz=B.l+2*B.tab;
 cb.rect(0,B.tab,B.w,B.l).rect(0,0,B.w,B.tab).rect(0,B.tab+B.l,B.w,B.tab);[-B.tabAt,B.tabAt].forEach(z=>cb.circle(X(B.x),Z(z),B.hole/2).cross(X(B.x),Z(z),5));[[C.pot,3.6,'Ø7.2'],[C.sw,3.1,'Ø6.2'],[C.led,2.6,'Ø5.2']].forEach(([p,r])=>cb.circle(X(p[0]),Z(p[1]),r).cross(X(p[0]),Z(p[1]),r+3));
 cb.dimH(0,B.w,Lz+8,Lz).dimV(0,Lz,-40,0).dimV(B.tab,B.tab+B.l,-28,0).dimV(Z(-B.tabAt),0,-10,X(B.x),'6').dia(X(C.pot[0]),Z(C.pot[1]),3.6,4,Z(C.pot[1])-14,'Ø7.2 조절기').dia(X(C.sw[0]),Z(C.sw[1]),3.1,14,Z(C.sw[1])+17,'Ø6.2 스위치').dia(X(C.led[0]),Z(C.led[1]),2.6,58,Z(C.led[1])+32,'Ø5.2 LED').dia(X(B.x),Z(-B.tabAt),B.hole/2,40,-10,'2-Ø3.5');
 cb.dimV(Z(-hz),Z(C.pot[1]),54,X(C.pot[0]),String(C.pot[1]+hz)).dimV(Z(-hz),Z(C.led[1]),64,X(C.led[0]),String(C.led[1]+hz)).dimV(Z(-hz),Z(C.sw[1]),74,X(C.sw[0]),String(C.sw[1]+hz)).dimH(X(C.led[0]),B.w,Z(42),Z(C.led[1]),String(bx1-C.led[0])).text(B.w/2,Lz+20,'위. 아래쪽이 앞');
 // 팬 쪽 옆면: 가로가 z
 const S=(z)=>ox+z+hz+B.tab;cb.rect(S(-hz),0,B.l,B.h).rect(S(-hz)-B.tab,B.h-3,B.tab,3).rect(S(hz),B.h-3,B.tab,3).hidden(S(-hz),t,S(hz),t);{const[z,w,h]=C.slot;cb.line(S(z-w/2),B.h-h,S(z+w/2),B.h-h).line(S(z-w/2),B.h-h,S(z-w/2),B.h).line(S(z+w/2),B.h-h,S(z+w/2),B.h).dimH(S(z-w/2),S(z+w/2),B.h+8,B.h).dimV(B.h-h,B.h,S(z+w/2)+10,S(z+w/2)).dimH(S(z+w/2),S(hz),B.h+20,B.h,String(hz-z-w/2))}
 cb.dimV(0,B.h,ox-5,S(-hz)).dimV(B.h-3,B.h,S(hz)+B.tab+6,S(hz)+B.tab).text(ox+Lz/2-20,B.h+34,'팬 쪽 옆면. 오른쪽이 앞');
 // 앞면
 const fx=ox+14,fy=104;cb.rect(fx,fy,B.w,B.h).hidden(fx+t,fy+t,fx+t,fy+B.h).hidden(fx+B.w-t,fy+t,fx+B.w-t,fy+B.h).hidden(fx+t,fy+t,fx+B.w-t,fy+t).circle(fx+B.w/2,fy+B.h-C.jack,4.1).cross(fx+B.w/2,fy+B.h-C.jack,8).line(fx,fy+B.h-3,fx+B.w,fy+B.h-3).dimH(fx,fx+B.w,fy+B.h+9,fy+B.h).dimV(fy+B.h-C.jack,fy+B.h,fx+B.w+9,fx+B.w/2).dimV(fy,fy+t,fx-8,fx,'벽 2').dia(fx+B.w/2,fy+B.h-C.jack,4.1,fx+B.w+18,fy+4,'Ø8.2 전원 잭').text(fx+B.w/2,fy+B.h+20,'앞면')}
drawSheets($('sheets'),[{name:'받침판',mat:'자작나무 합판 9mm',q:1,s:bp,wide:1,note:'위에서 본 그림입니다. 구멍은 네 개뿐입니다. 일점쇄선 원은 개스킷과 고무 발을 붙일 위치입니다.'},{name:'윗판',mat:'자작나무 합판 9mm',q:1,s:tp,wide:1,note:'위에서 본 그림이고 아래쪽이 앞입니다. 팬 고정 구멍은 아랫면에 지름 9mm의 접시머리 자리를 냅니다. 나사 자리는 깊이 6mm까지만 뚫습니다. 파선은 제어 상자의 윤곽입니다. 접시머리 자리와 나사 자리는 절단으로 만들 수 없어 DXF에 없으므로 직접 냅니다.'},{name:'개스킷',mat:'연질 PU 폼 5mm',q:2,s:gs,print:1,note:'A4보다 조금 짧은 폼 한 장에서 한 개를 자릅니다. 이어 붙일 때는 틈이 없게 비스듬히 자릅니다.'},{name:'제어 상자',mat:'PLA나 PETG',q:1,s:cb,wide:1,note:'아랫면이 열려 있습니다. 벽과 윗면의 두께는 2mm, 고정 탭의 두께는 3mm입니다.'}]);

// ── 조립도 ── 왼쪽은 앞모습(세로가 높이), 오른쪽은 윗모습(세로가 z)
{const A=sheet({w:680,h:452,x:-182,y:-412,k:1.8}),Y=D.y,q=(ref,x0,y0,x1,y1,fill=F,r=0)=>A.part(ref,s=>s.rect(x0,-y1,x1-x0,y1-y0,r,fill)),WOOD='light-dark(#ecd9b0,#5a4c2c)',FOAM='light-dark(#8d9096,#6d7076)',MET='light-dark(#d7d9da,#7d8184)',BLK='light-dark(#5a5b60,#2c2d31)',BLUE='light-dark(#a9c3e6,#2c456b)',cg='light-dark(#d5ecee,#1d3c40)';
 A.line(-150,0,178,0);[-1,1].forEach(s=>{q('FT',s*D.foot.at-D.foot.r,0,s*D.foot.at+D.foot.r,D.foot.h,BLK);q('RD',s*D.rod.at-3,Y.rod,s*D.rod.at+3,Y.rodTop,MET)});
 q('BP',-H,Y.b0,H,Y.b1,WOOD);q('GB',-D.gas.r,Y.b1,D.gas.r,Y.f0,FOAM);
 // 필터: 왼쪽 절반은 단면, 오른쪽 절반은 겉모습
 A.part('FL',s=>{s.rect(-100,-Y.f1,100,D.fil.h,0,'var(--board)').rect(-100,-Y.f1,30,D.fil.h,0,F).rect(0,-Y.f1,100,D.fil.h,0,F).rect(0,-Y.f1,100,8,0,BLUE).rect(0,-Y.f0-8,100,8,0,BLUE).rect(-100,-Y.f1,30,8,0,BLUE).rect(-100,-Y.f0-8,30,8,0,BLUE);for(let x=-96;x<-70;x+=6.5)s.line(x,-Y.f1+8,x,-Y.f0-8);for(let i=1;i<9;i++){const x=100*Math.sin(i/9*Math.PI/2);s.line(x,-Y.f1+8,x,-Y.f0-8)}});
 q('GT',-D.gas.r,Y.f1,D.gas.r,Y.t0,FOAM);q('TP',-H,Y.t0,H,Y.t1,WOOD);[-1,1].forEach(s=>{const x=s*D.rod.at;for(const y of[Y.b0-6.6,Y.b1,Y.t0-6.6])q('NB',x-5.5,y,x+5.5,y+6.6,MET);q('NT',x-5.5,Y.t1,x+5.5,Y.t1+6.6,MET);A.part('NT',g=>g.circle(x,-Y.t1-7.5,4.6,MET))});
 q('FN',-70,Y.t1,70,Y.fan,BLK,2);A.part('GD',s=>s.line(-68,-Y.fan-1,-60,-Y.fan-4.2).line(-60,-Y.fan-4.2,60,-Y.fan-4.2).line(60,-Y.fan-4.2,68,-Y.fan-1));[-1,1].forEach(s=>q('BT',s*62.5-3.6,Y.fan+2,s*62.5+3.6,Y.fan+9,MET));
 q('BX',bx0,Y.t1,bx1,Y.box,cg);A.part('JK',s=>s.circle(B.x,-Y.t1-D.ctl.jack,7.4,MET).circle(B.x,-Y.t1-D.ctl.jack,2.9,'var(--board)'));q('RV',B.x-7.5,Y.box+5,B.x+7.5,Y.box+19,BLK);A.part('LD',s=>s.circle(D.ctl.led[0],-Y.box-2.5,2.5,'light-dark(#7bd694,#2c8a48)'));
 q('AD',141,0,189,32,BLK);A.center(0,18,0,-398);
 const P=(x,y)=>[(x+182)*1.8,(412-y)*1.8],ar=(x0,y0,x1,y1,c)=>{const a=P(x0,y0),b=P(x1,y1),l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;A.raw(`<path d="M${a}L${b}M${b[0]-u*12-v*7} ${b[1]-v*12+u*7}L${b}L${b[0]-u*12+v*7} ${b[1]-v*12-u*7}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>`)};
 [90,170,250].forEach(y=>{ar(-142,y+8,-112,y+8,'light-dark(#a06a35,#d79a5c)');ar(168,y+8,138,y+8,'light-dark(#a06a35,#d79a5c)');ar(-64,y,-30,y+26,'var(--blue)')});ar(-14,372,-14,398,'var(--blue)');ar(14,372,14,398,'var(--blue)');
 const b=(x,y,u,v,ref)=>A.balloon(x,-y,u,-v,ref);b(-85,8,-150,-16,'FT');b(-116,20,-160,34,'BP');b(-96,26,-160,62,'GB');b(-105,150,-160,140,'RD');b(-105,Y.t0-3,-160,290,'NB');b(-88,215,-160,215,'FL');b(-96,Y.f1+1.5,-160,322,'GT');b(-116,Y.t1-3,-160,352,'TP');b(-105,Y.t1+8,-128,384,'NT');b(-66,345,-94,384,'FN');b(-62.5,367,-62,398,'BT');b(30,Y.fan+4.2,42,398,'GD');b(116,358,172,350,'BX');b(B.x,Y.t1+17,146,336,'JK');b(100,Y.box+12,128,398,'RV');b(D.ctl.led[0]+1,Y.box+3,148,373,'LD');b(170,20,152,62,'AD');
 A.dimV(-Y.t0,-Y.b1,127,105,String(D.gap)).dimV(-Y.f1,-Y.f0,20,20,'필터 293').dimV(-Y.box-19,0,206,B.x+7,String(Y.box+19)).dimH(-H,H,30,-15,'240');
 // 윗모습
 const ox=355,oz=-196,Z=z=>oz+z,U=(ref,x0,z0,x1,z1,fill=F,r=0)=>A.part(ref,s=>s.rect(ox+x0,Z(z0),x1-x0,z1-z0,r,fill)),C=(ref,x,z,r,fill=F)=>A.part(ref,s=>s.circle(ox+x,Z(z),r,fill));
 U('TP',-H,-H,H,H,WOOD,8);D.pot.forEach(([x,z])=>{C('NT',x,z,6.5,MET);C('NT',x,z,4.6,MET)});U('FN',-70,-70,70,70,BLK,8);C('FN',0,0,67,'var(--board)');A.part('FN',s=>{for(let k=0;k<5;k++){const P5=[];for(let i=0;i<=8;i++){const r=25+i*4.9,a=k/5*TAU+.25*i/8-.5;P5.push([ox+r*Math.cos(a),Z(-r*Math.sin(a))])}for(let i=8;i>=0;i--){const r=25+i*4.9,a=k/5*TAU+.25*i/8+.45;P5.push([ox+r*Math.cos(a),Z(-r*Math.sin(a))])}s.poly(P5,true,MET)}s.circle(ox,Z(0),25,BLK)});
 A.part('GD',s=>D.guard.rings.forEach(r=>s.circle(ox,Z(0),r)));D.fanAt.forEach(([x,z])=>C('BT',x,z,4,MET));
 U('BX',bx0,-hz-B.tab,bx1,hz+B.tab,cg);A.line(ox+bx0,Z(-hz),ox+bx1,Z(-hz)).line(ox+bx0,Z(hz),ox+bx1,Z(hz));A.part('PC',s=>s.hidden(ox+75,Z(-56),ox+115,Z(-56)).hidden(ox+75,Z(4),ox+115,Z(4)).hidden(ox+75,Z(-56),ox+75,Z(4)).hidden(ox+115,Z(-56),ox+115,Z(4)));[-B.tabAt,B.tabAt].forEach(z=>C('BX',B.x,z,2.8,MET));C('RV',...D.ctl.pot,7.5,BLK);C('SW',...D.ctl.sw,5.5,MET);C('LD',...D.ctl.led,2.5,'light-dark(#7bd694,#2c8a48)');U('JK',B.x-7,hz,B.x+7,hz+4,MET);A.part('WR',s=>s.line(ox+62,Z(14),ox+72,Z(12)));
 A.center(ox-H-8,Z(0),ox+H+8,Z(0)).center(ox,Z(-H-8),ox,Z(H+8)).dimH(ox-H,ox+H,Z(H+20),Z(H)).text(ox,Z(H+36),'위에서 본 모습. 아래쪽이 앞',{w:700}).text(0,38,'');
 const e=(x,z,u,v,ref)=>A.balloon(ox+x,Z(z),ox+u,Z(v),ref);e(-40,-40,-80,-148,'FN');e(0,-50,-30,-148,'GD');e(62.5,-62.5,20,-148,'BT');e(105,-105,128,-148,'NT');e(95,-40,80,-148,'PC');e(100,-60,140,-70,'BX');e(100,16,140,-4,'RV');e(98,34,140,58,'SW');e(110,24,140,28,'LD');e(99,62,140,92,'JK');e(66,13,40,100,'WR');e(-100,60,-134,100,'TP');
 $('asm').innerHTML=A.svg('공기청정기 조립도')}

const pick=mechPick(ALL,'FL');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:purifierBuild,pick,rate:1,dir:[-.55,.42,1],zoom:1.05});
// 부품 그림: 몸체와 기판 부품은 서로 다른 모형을 쓴다
{const pics=[...document.querySelectorAll('canvas[data-pic]')],own=new Set(COMP.map(c=>c.ref)),mine=pics.filter(c=>own.has(c.dataset.pic)),rest=pics.filter(c=>!own.has(c.dataset.pic)),name=new Map(pics.map(c=>[c,c.dataset.pic])),hide=l=>l.forEach(c=>c.removeAttribute('data-pic')),show=l=>l.forEach(c=>c.dataset.pic=name.get(c));
 hide(mine);mechFigures('air-purifier',PARTS,STEPS,purifierBuild,[-.6,.5,1]);show(mine);
 const BSTEP=[{name:'점퍼선, 저항, 다이오드',add:['PB','RS','DD']},{name:'소켓, 콘덴서, 퓨즈, 커넥터',add:['U1','CP','F1','J2']}],BPART=[{ref:'PB',n:'만능기판과 점퍼선 W1',ex:[0,0,0]},...COMP.map(c=>({...c,ex:[0,16,0]}))],figs=[...document.querySelectorAll('[data-bstep]')];
 const T=mechStudio(BPART,boardBuild),N=byRef(BPART);if(T){hide(rest);const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.draw()}}),{rootMargin:'400px'});
  mine.forEach(c=>{let a=-.5,b=.55,d;c.draw=()=>T.pic(c,name.get(c),a,b);c.onpointerdown=e=>{d=[e.clientX,e.clientY,a,b];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!d)return;a=d[2]-(e.clientX-d[0])*.015;b=Math.max(-1.4,Math.min(1.4,d[3]+(e.clientY-d[1])*.015));c.draw()};c.onpointerup=c.onpointercancel=()=>d=null;c.onkeydown=e=>{const k={ArrowLeft:-.2,ArrowRight:.2}[e.key];if(k){a+=k;c.draw();e.preventDefault()}};io.observe(c)});show(rest);
  figs.forEach(f=>{const i=+f.dataset.bstep,cv=document.createElement('canvas');f.className='stepfig';cv.width=960;cv.height=600;cv.className='shot';cv.setAttribute('role','img');cv.setAttribute('aria-label',BSTEP[i].name+'의 위치');f.append(cv);f.insertAdjacentHTML('beforeend',`<figcaption><strong>꽂는 순서</strong><ol>${BSTEP[i].add.map(r=>`<li><b>${N[r].n}</b>${N[r].q>1?` ${N[r].q}개`:''}</li>`).join('')}</ol><p class="note">색이 있는 부품을 이번에 납땜합니다. 흐린 부품은 앞에서 납땜한 것입니다. 구멍의 위치는 배선도와 표를 따릅니다.</p></figcaption>`);cv.draw=()=>T.step(cv,BSTEP,i,[1,1.3,.55],1,.4);io.observe(cv)})}}

// ── 팬과 필터의 동작점 ──
const oper=()=>{const k=R('oK')/100,d=R('oD'),o=at(k),q=operate(dutyOf(k),{v:VSUP,dirt:d}),X=v=>58+v/200*480,Y=p=>324-p/55*290,line=(f,m)=>{let s='';for(let i=0;i<=100;i++){const v=m*i/100,p=f(v);if(p>55)break;s+=(s?'L':'M')+X(v).toFixed(1)+' '+Y(p).toFixed(1)}return s},t=(x,y,s,a='start',c='var(--ink)',w=400)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="15" font-weight="${w}" fill="${c}">${s}</text>`,qm=FAN.pq[FAN.pq.length-1][0];
 $('ov').innerHTML=[0,10,20,30,40,50].map(p=>`<path d="M58 ${Y(p)}H538" stroke="var(--line)"/>`+t(50,Y(p)+5,p,'end')).join('')+[0,50,100,150,200].map(v=>`<path d="M${X(v)} 324v5" stroke="var(--ink)"/>`+t(X(v),346,v,'middle')).join('')+t(538,368,'풍량 (m³/h)','end')+t(58,20,'압력 (Pa)')
  +`<path d="${line(v=>fanP(v,FAN.n0),qm)}" fill="none" stroke="var(--soft)" stroke-width="1.6" stroke-dasharray="5 5"/><path d="${line(v=>fanP(v,q.n),qm*q.n/FAN.n0)}" fill="none" stroke="var(--blue)" stroke-width="3.5"/>`+(d!==1?`<path d="${line(v=>sysP(v),200)}" fill="none" stroke="var(--soft)" stroke-width="1.6" stroke-dasharray="5 5"/>`:'')+`<path d="${line(v=>sysP(v,d),200)}" fill="none" stroke="var(--red)" stroke-width="3.5"/><path d="M${X(q.Q)} 324V${Y(q.P)}H58" fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="3 4"/><circle cx="${X(q.Q)}" cy="${Y(q.P)}" r="7" fill="var(--ink)"/>`+t(536,40,'파랑: 팬, 빨강: 필터와 통로','end')+t(536,60,'회색: 12V 최대 회전, 새 필터','end','var(--soft)');
 $('oO').textContent=`${f1(q.Q)}m³/h, ${f1(q.P)}Pa`;$('oS').textContent=`PWM 듀티 ${Math.round(dutyOf(k))}%에서 ${Math.round(q.n/10)*10}rpm으로 회전합니다. 청정화 능력은 ${f1(cadrOf(q.Q))}m³/h입니다.${d!==1?` 새 필터일 때의 ${Math.round(q.Q/o.Q*100)}%입니다.`:''} 팬이 공기에 전달하는 동력은 압력 × 풍량 = ${(q.P*q.Q/3600).toFixed(2)}W입니다.`};
['oK','oD'].forEach(i=>$(i).oninput=oper);oper();

// ── 필요한 풍량 ──
const need=()=>{const V=num('cA',1,1e4)*num('cH',1,20),p={V,ach:num('cN',0,50),out:num('cO',0,2e3),c0:num('c0',.1,5e3)},g=num('cG',.1,5e3),T=num('cM',1,1e4)/60;
 if(timeTo(g,{...p,cadr:0})<=T){$('cR').textContent='환기와 침착만으로 도달합니다';$('cS').textContent=p.c0<=g?'처음 농도가 목표보다 낮습니다.':'공기청정기를 켜지 않아도 목표 시간 안에 목표 농도까지 줄어듭니다.';return}
 let lo=0,hi=1e6;for(let i=0;i<80;i++){const m=(lo+hi)/2;timeTo(g,{...p,cadr:m})>T?lo=m:hi=m}const Q=hi/EFF,ks=(hi/V).toFixed(1);let k=null;if(hi<=CMAX){let a=0,b=1;for(let i=0;i<40;i++){const m=(a+b)/2;cadrOf(at(m).Q)<hi?a=m:b=m}k=b}
 const mx=mins(timeTo(g,{...p,cadr:CMAX}));$('cR').textContent=`청정화 능력 ${f1(hi)}m³/h (풍량 ${f1(Q)}m³/h)`;
 $('cS').textContent=`방의 부피는 ${f1(V)}m³이고 필터가 시간당 ${ks}회 정화해야 합니다. `+(k===null?`이 설계의 최대 ${Math.round(CMAX)}m³/h보다 큽니다. ${mx===null?'최대로 켜도 바깥에서 들어오는 먼지 때문에 목표까지 내려가지 않습니다. 환기 횟수를 줄여야 합니다.':`최대로 켜면 ${mx}분이 걸립니다. 같은 제품이 ${Math.ceil(hi/CMAX)}대 필요합니다.`}`:`조절기를 약 ${Math.round(k*100)}% 위치에 놓으면 됩니다. 최대로 켜면 ${mx}분이 걸립니다.`)};
['cA','cH','c0','cG','cM','cO','cN'].forEach(i=>$(i).oninput=need);need();

// ── 측정값으로 구하는 CADR ──
// 바깥에서 들어오는 먼지의 양이 두 측정에서 같다고 보고, 켰을 때의 바닥 농도에서 그 양을 구해 껐을 때의 감소 속도를 푼다
const meas=()=>{const V=num('mV',1),b=num('mB'),t=num('mT',1)/60,on=Math.log((num('m1')-b)/(num('m2')-b))/t,S=on*b,c3=num('m3'),c4=num('m4'),end=k=>S/k+(c3-S/k)*Math.exp(-k*t);
 if(!(on>0&&Number.isFinite(on))||!(c4>0&&c4<end(1e-6))){$('mO').textContent='입력값을 확인하세요';$('mS').textContent='켰을 때의 농도는 처음, 마지막, 바닥의 순서로 작아져야 합니다. 껐을 때의 농도는 바깥에서 들어오는 먼지보다 많이 늘어날 수 없습니다.';return}
 let lo=1e-6,hi=200;for(let i=0;i<80;i++){const m=(lo+hi)/2;end(m)>c4?lo=m:hi=m}const c=V*(on-lo);
 $('mO').textContent=c>0?`청정화 능력 ${f1(c)}m³/h`:'효과가 측정되지 않았습니다';$('mS').textContent=`감소 속도 상수는 켰을 때 ${on.toFixed(2)}회/h, 껐을 때 ${lo.toFixed(2)}회/h입니다. 차이에 부피 ${f1(V)}m³를 곱했습니다. 껐을 때의 값은 시간당 ${f1(S)}µg/m³의 먼지가 바깥에서 들어온다고 보고 구했습니다. `+(c>0?`계산한 최대값 ${Math.round(CMAX)}m³/h의 ${Math.round(c/CMAX*100)}%입니다.${c/CMAX<.7?' 개스킷의 틈과 필터의 막힘을 확인하세요.':''}`:'농도를 1분 간격으로 다시 기록해 보세요.')};
['mV','mB','m1','m2','m3','m4','mT'].forEach(i=>$(i).oninput=meas);meas();

// ── 본문의 계산값 ──
{const p={V:36,cadr:CMAX,c0:75,...BASE};let e=0;roomSteps(2,1/3600,p).forEach((v,i)=>e=Math.max(e,Math.abs(v-roomExact(i/3600,p))));
$('vS').textContent=`변화식을 1초 간격으로 나눠 푼 값과 위 식의 차이는 2시간 동안 최대 ${e.toFixed(3)}µg/m³입니다.`;$('aS').textContent=`${(CMAX/60).toFixed(2)}m³/min이므로 약 ${areaOf(CMAX).toFixed(0)}m²`;
const w=lerp(FAN.watt,dutyOf(1))+.06,W=w/.8;$('eS').textContent=`최대 풍량에서 팬과 회로는 약 ${w.toFixed(1)}W를 씁니다. 어댑터의 효율을 80%로 보면 콘센트에서 약 ${W.toFixed(1)}W입니다. 하루 24시간, 30일 동안 켜면 ${(W*.72).toFixed(1)}kWh입니다. 1kWh에 200원이면 약 ${Math.round(W*.72*200/100)*100}원입니다. 유지비는 대부분 필터 값입니다.`}
}
