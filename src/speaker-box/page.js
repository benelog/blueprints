// 스피커 상자 페이지의 도면, 조립도, 첫 화면 시뮬레이션, 계산기. 치수는 data.js의 D, 응답은 sim.js의 SPK로 계산한다
{
drawParts(PARTS,'speaker-box-parts','목공용 접착제, 무독성 실리콘 실란트, 사포 120번과 240번, 수성 페인트나 바니시');
const n1=(v,k=1)=>v.toFixed(k).replace('-','−'),{W,H,T,t,ply,spk:sp,port:p,term:tm,u}=D,S=(o,f)=>o.reduce((a,q)=>f(q)>f(a)?q:a);
const PV={V:D.volt(D.Prms)},MDF='light-dark(#d9b98a,#6d5432)',PLY='light-dark(#ecd6a4,#7a6538)',PVC='light-dark(#b4c2ca,#4a5a64)',FELT='light-dark(#f2f0e6,#5d5b50)',ME='light-dark(#c3c6c8,#75797c)',DK='light-dark(#77756a,#8b897c)',BD='var(--board)';

// ── 실제 용적 표 ──
{const v=D.vol,r=[['안쪽 공간',`${D.wi}×${D.hi}×${D.di}mm`,v.gross],['앞판의 구멍','유닛 구멍 두 겹의 넓이 × 6mm',v.holes],['유닛','CAD 모형으로 계산한 자석, 뼈대, 진동판 앞쪽의 오목한 부분',-v.unit],['포트 관',`바깥지름 ${p.od}mm, 상자 안의 길이 ${p.L-2*ply}mm`,-v.tube],['흡음재의 섬유, 배선, 볼트','어림값',-v.fill]];
$('vols').innerHTML=r.map(([n,h,q],i)=>`<tr><td>${n}</td><td>${h}</td><td>${i?(q>0?'+':'−'):''}${Math.abs(q).toFixed(3)}L</td></tr>`).join('')+`<tr><td><b>저음 반사형의 실제 용적</b></td><td>포트 안의 공기는 포함하지 않음</td><td><b>${v.vented.toFixed(2)}L</b></td></tr><tr><td><b>밀폐형의 실제 용적</b></td><td>마개 안쪽의 포트 공간 ${v.bore.toFixed(3)}L를 더함</td><td><b>${v.sealed.toFixed(2)}L</b></td></tr>`}

// ── 부품 도면 ── 도면의 y는 아래로 늘어난다. Y는 상자의 높이를 도면의 좌표로 바꾼다
const Y=y=>H-y,at=(P,y=sp.y)=>P.map(([a,b])=>[a,Y(b+y)]),sc=D.scr.map(([x,y])=>[x,Y(sp.y+y)]),uy=Y(sp.y),py=Y(p.y);
const front=(cut,P,port,f)=>{const s=sheet({w:206,h:252,x:-102,y:-26,k:3});cut(s,c=>{c.rect(-W/2,0,W,H,0,f).poly(at(P),true,BD);if(port)c.circle(0,py,p.hole/2,BD);sc.forEach(([x,y])=>c.circle(x,y,D.pilot/2,BD))});
  s.center(-W/2-6,uy,W/2+6,uy).center(0,-6,0,H+6);if(port)s.center(-24,py,24,py);sc.forEach(([x,y])=>s.cross(x,y,5));
  return s.dimH(-W/2,W/2,-15,0).dimV(0,H,-92,-W/2).dimV(0,uy,-79,-W/2).dimV(uy,H,-79,-W/2).dimH(sc[1][0],sc[0][0],H+14,sc[2][1],'66')};
const FO=(s,f)=>s.cut('FO',1,f),FI=(s,f)=>s.cut('FI',1,f),fo=front(FO,D.ring,true,PLY);fo.dimV(py,H,80,24).dimV(sc[0][1],sc[3][1],80,W/2,'66').dia(0,py,p.hole/2,30,170).dia(sc[1][0],sc[1][1],D.pilot/2,-46,14,'4-Ø2.5').text(0,uy-8,'Ø80',{c:'var(--blue)'}).dimH(-D.notch.x,D.notch.x,uy+54,uy+D.notch.y).dimV(uy,uy+D.notch.y,94,18);
const fi=front(FI,D.clover,true,PLY),aw=D.arm.w/2,ae=D.arm.e;fi.dimV(py,H,80,24).dimH(-ae,ae,uy+62,uy+aw).dimV(uy-ae,uy+ae,80,aw).dimH(-aw,aw,uy-ae-6,uy-ae).dimV(uy-aw,uy+aw,-60,-ae).dia(0,py,p.hole/2,30,170).dia(sc[1][0],sc[1][1],D.pilot/2,-46,14,'4-Ø2.5');
const fs=front(FO,D.ring,false,PLY);fs.text(0,uy-8,'Ø80',{c:'var(--blue)'}).dimV(sc[0][1],sc[3][1],80,W/2,'66').dia(sc[1][0],sc[1][1],D.pilot/2,-46,14,'4-Ø2.5');
const bk=sheet({w:204,h:238,x:-102,y:-22,k:3});bk.rect(-W/2,0,W,H,0,MDF);for(const k of[-1,1])bk.circle(k*tm.x,Y(tm.y),tm.hole/2,BD).cross(k*tm.x,Y(tm.y),7);bk.dimH(-W/2,W/2,-10,0).dimV(0,H,-86,-W/2).dimV(Y(tm.y),H,84,tm.x+8).dimH(-tm.x,tm.x,Y(tm.y)-14,Y(tm.y)-7).dia(tm.x,Y(tm.y),tm.hole/2,34,Y(tm.y)+16,'2-Ø4.5').text(0,30,'바깥쪽에서 본 면',{w:700}).text(-26,Y(tm.y)+16,'−',{w:700,z:20}).text(26,Y(tm.y)-20,'+',{w:700,z:20});
const cs=sheet({w:360,h:246,x:-34,y:-24,k:2.6});cs.rect(0,0,D.di,H,0,MDF).rect(190,0,D.di,D.wi,0,MDF).dimH(0,D.di,-10,0).dimV(0,H,-14,0).dimH(190,190+D.di,-10,0).dimV(0,D.wi,176,190).text(D.di/2,H/2,'옆판 SL, SR',{w:700}).text(190+D.di/2,D.wi/2,'위판 TU, 아래판 TD',{w:700}).text(190+D.di/2,150,'가로가 상자의 깊이입니다',{z:15});
// 재단도: 톱날 폭 3mm
const K=3,cw=450,ch=360,lay=[['SL',0,0,D.di,H],['SR',D.di+K,0,D.di,H],['BK',2*(D.di+K),0,W,H],['TU',0,H+K,D.di,D.wi],['TD',D.di+K,H+K,D.di,D.wi]],nm=sheet({w:540,h:430,x:-50,y:-40,k:1.8});nm.rect(0,0,cw,ch,0,BD);lay.forEach(([r,x,y,w,h])=>nm.rect(x,y,w,h,0,MDF).text(x+w/2,y+h/2,`${r} ${w}×${h}`,{w:700,z:15}));nm.dimH(0,cw,-14,0).dimV(0,ch,-16,0).text(lay[2][1]+W/2,H+K+70,'남는 판',{z:15});
// 가스켓
const gk=sheet({w:166,h:146,x:-83,y:-66,k:4});gk.poly(D.flange.map(([x,y])=>[x,-y]),true,DK).poly(D.ring.map(([x,y])=>[x,-y]),true,BD);D.scr.forEach(([x,y])=>gk.circle(x,-y,sp.hole/2,BD).cross(x,-y,5));gk.center(-54,0,54,0).center(0,-54,0,54).dimH(-44.25,44.25,-56,0).dia(-D.scr[0][0],-D.scr[0][1],2,-46,-58,'4-Ø4').dimH(-D.scr[0][0],D.scr[0][0],66,D.scr[0][0],'66').dimV(-D.scr[0][0],D.scr[0][0],64,D.scr[0][0],'66').text(0,-8,'Ø80',{c:'var(--blue)'}).text(0,30,'단자 쪽',{w:700});
// 포트 관과 마개
const pt=sheet({w:200,h:128,x:-28,y:-34,k:4});pt.rect(0,-16,p.L,32,0,PVC).hidden(0,-12.5,p.L,-12.5).hidden(0,12.5,p.L,12.5).center(-6,0,p.L+6,0).dimH(0,p.L,-24,-16).dimV(-16,16,p.L+16,p.L,'Ø32').dimV(-12.5,12.5,p.L+34,p.L,'Ø25').text(60,3,'앞면 쪽 안쪽 모서리를 R3으로 다듬음',{z:14});
{const y=62;pt.rect(0,y-12,D.plug.len,24,0,MDF).rect(0,y-12.5,D.plug.ins-3,25,0,DK).center(-6,y,D.plug.len+6,y).dimH(0,D.plug.ins,y+22,y+12.5).dimH(D.plug.ins,D.plug.len,y+22,y+12).dimV(y-12,y+12,D.plug.len+14,D.plug.len,'Ø24').text(110,y+4,'포트 마개. 감은 폼 테이프가 포트 안쪽',{z:14})}
drawSheets($('sheets'),[
{ref:'FO',name:'바깥쪽 앞판',mat:`합판 ${ply}mm`,s:fo,print:1,note:'나사 자리(지름 2.5mm)는 안쪽 앞판과 겹쳐 붙인 뒤 드릴로 다시 맞춰도 됩니다. 아래쪽 홈은 유닛의 단자가 지나가는 자리입니다.'},
{ref:'FI',name:'안쪽 앞판',mat:`합판 ${ply}mm`,s:fi,print:1,note:'십자 구멍은 지름 80mm 원에 폭 44mm인 통로를 더한 모양입니다. 유닛 옆면의 창에서 나온 공기가 지나갑니다.'},
{ref:'FO',name:'밀폐형 전용 앞판(선택)',mat:`합판 ${ply}mm`,s:fs,note:'밀폐형으로만 쓸 때 바깥쪽 앞판 대신 붙입니다. 안쪽 앞판의 포트 구멍은 이 판이 막습니다. 포트 관, 마개, 흡음재 주변의 여유가 필요 없습니다.'},
{ref:'BK',name:'뒤판',mat:`MDF ${t}mm`,s:bk,print:1,note:'구멍은 직접 뚫습니다. 뒤에서 볼 때 오른쪽이 +입니다.'},
{ref:'SL',name:'옆판, 위판, 아래판',mat:`MDF ${t}mm`,s:cs,wide:1,note:'옆판 2장, 위판과 아래판 각 1장입니다. 판의 두께가 12mm와 다르면 위판과 아래판의 폭을 140 − 2 × 두께로 바꿉니다.'},
{ref:'GK',name:'가스켓',mat:`독립 기포 폼 ${D.gasket.t}mm`,s:gk,print:1},
{ref:'PT',name:'포트 관과 마개',mat:'경질 PVC관 호칭 25, 목봉 24mm',s:pt,wide:1,note:'포트의 길이는 ±1mm로 자릅니다. 1mm에 공명 주파수가 0.2Hz 변합니다.'},
{ref:'BK',name:'MDF 재단도',mat:`MDF ${t}mm, 450×360mm`,s:nm,wide:1,note:'톱날 폭 3mm를 두고 배치했습니다. 긴 변을 먼저 모두 자른 뒤 짧은 변을 자르면 같은 치수끼리 맞습니다.'}]);

// ── 조립도 ── 왼쪽은 정면, 오른쪽은 가운데를 자른 옆면 단면이고 앞면이 왼쪽에 온다
const A=sheet({w:432,h:286,x:-108,y:-32,k:2.7}),oz=146,Z=z=>oz-z,bx=(ref,z0,z1,y0,y1,f)=>A.part(ref,s=>s.rect(Z(z1),Y(y1),z1-z0,y1-y0,0,f)),g0=D.gasket.tc;
A.part('FO',s=>s.rect(-W/2,0,W,H,0,PLY));A.part('GK',s=>s.poly(at(D.flange),true,DK));A.part('SP',s=>s.poly(at(D.flange.map(([x,y])=>[x*.985,y*.985])),true,DK).circle(0,uy,36.8,'light-dark(#3a3930,#22211a)').circle(0,uy,26.5,ME).circle(0,uy,12,DK));
A.part('SC',s=>sc.forEach(([x,y])=>s.circle(x,y,3.4,ME)));A.part('PT',s=>s.circle(0,py,p.od/2,PVC).circle(0,py,p.id/2,'light-dark(#17160f,#0c0b07)'));
A.part('FT',s=>[-1,1].forEach(k=>s.rect(k*D.foot.x-8,H,16,D.foot.h,0,DK)));A.hidden(-D.wi/2,t,D.wi/2,t).hidden(-D.wi/2,H-t,D.wi/2,H-t).hidden(-D.wi/2,t,-D.wi/2,H-t).hidden(D.wi/2,t,D.wi/2,H-t);
A.dimH(-W/2,W/2,-12,0).dimV(0,H,-90,-W/2).dimV(uy,py,80,42).text(0,234,'정면',{w:700});
bx('TU',-T+t,-2*ply,H-t,H,MDF);bx('TD',-T+t,-2*ply,0,t,MDF);bx('BK',-T,-T+t,0,H,MDF);
const f=D.felt,fz=-T+t;bx('WD',fz,fz+f.t,f.y-f.h/2,f.y+f.h/2,FELT);A.part('WD',s=>s.rect(Z(fz+f.t+f.d),Y(f.y+f.h/2),f.d,f.h,0,'light-dark(#f2f0e680,#5d5b5080)'));
// 앞판의 단면은 가운데를 지나므로 구멍을 빼고 그린다
const cutZ=(ref,z0,z1,a)=>a.forEach(([y0,y1])=>bx(ref,z0,z1,y0,y1,PLY)),h2=p.hole/2;
cutZ('FI',-2*ply,-ply,[[0,p.y-h2],[p.y+h2,sp.y-ae],[sp.y+ae,H]]);cutZ('FO',-ply,0,[[0,p.y-h2],[p.y+h2,sp.y-D.notch.y],[sp.y+D.cut/2,H]]);
A.part('PT',s=>{for(const k of[-1,1])s.rect(Z(0),Y(p.y+k*14.25+1.75),p.L,3.5,0,PVC)});
for(const k of[-1,1])A.part('GK',s=>s.rect(Z(g0),Y(sp.y+k*42.1+2.1),g0,4.2,0,DK));
{const q=v=>Y(sp.y+v),pts=P=>P.map(([z,r])=>[Z(z+g0),q(r)]),half=[[0,44.25],[1.1,44.25],[1.1,37],[5.9,31.6],[1.3,26.5],[-1.3,23.5],[-3.4,20],[-5.8,15],[-8.1,9],[-9,0]],rear=[[0,37.8],[-18.6,37.8],[-18.6,30.4],[-29,30.4],[-30.3,21],[-sp.rear,21]];
A.part('SP',s=>s.poly([...pts(half),...pts(half).reverse().map(([a,b])=>[a,2*uy-b]),...pts(rear).map(([a,b])=>[a,2*uy-b]),...pts(rear).reverse()],true,'light-dark(#8f8d81,#55534a)').line(Z(-30.3+g0),q(21),Z(-30.3+g0),q(-21)).rect(Z(-5+g0),q(-37.8),17.3,.9,0,ME))}
A.part('TM',s=>s.rect(Z(fz+4.2),Y(tm.y+4),2.6,8,0,ME).rect(Z(fz+1.6),Y(tm.y+2),tm.len,4,0,ME).rect(Z(-T),Y(tm.y+4.5),.8,9,0,ME).rect(Z(-T-.8),Y(tm.y+3.7),3.2,7.4,0,ME).rect(Z(-T-5.8),Y(tm.y+3.8),4.4,7.6,0,ME));
A.part('WR',s=>s.poly([[Z(fz+1.5),Y(tm.y+5)],[Z(-130),Y(80)],[Z(-80),Y(84)],[Z(-42),Y(90)],[Z(-22),Y(sp.y-38)]],false));
A.part('FT',s=>D.foot.z.forEach(z=>s.rect(Z(z)-8,H,16,D.foot.h,0,DK)));
A.center(Z(12),uy,Z(-64),uy).center(Z(8),py,Z(-130),py).dimH(Z(0),Z(-T),-12,0).dimH(Z(0),Z(-p.L),py+26,py+16).dimH(Z(-p.L),Z(fz),py+26,py+16).dimH(Z(g0),Z(g0-sp.rear),uy-54,uy-21,'56.8').text(Z(-T/2)-16,234,'옆면 단면 (왼쪽이 앞)',{w:700});
A.balloon(-55,14,-98,-6,'FO').balloon(20,uy-20,96,20,'SP').balloon(sc[3][0],sc[3][1],96,84,'SC').balloon(15,py,96,176,'PT').balloon(-56,H+3,-98,222,'FT').balloon(Z(-9),192,Z(16),222,'FI').balloon(Z(-60),6,Z(-48),-24,'TU').balloon(Z(-100),194,Z(-150),226,'TD').balloon(Z(-164),40,Z(-196),24,'BK').balloon(Z(-150),86,Z(-196),70,'WD').balloon(Z(-T-4),Y(tm.y),Z(-196),118,'TM').balloon(Z(-105),Y(82),Z(-196),166,'WR').balloon(Z(g0),uy-42,Z(18),14,'GK');
$('asm').innerHTML=A.svg('스피커 상자 조립도');
const pick=mechPick(PARTS,'SP');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:boxBuild,pick,rate:1,dir:[.75,.35,1]});mechFigures('speaker-box',PARTS,STEPS,boxBuild,[.7,.38,1]);

// ── 그래프 공용 ──
const tx=(x,y,s,an='middle',z=15,c='var(--ink)',w=400)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${an}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
const LINE=(P,c,w=3.5,da='')=>`<path d="M${P.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''} stroke-linejoin="round"/>`;
const TICK=[20,30,40,50,60,80,100,150,200,300,500],rel=l=>{const r=l[l.length-1].spl;return l.map(q=>({...q,db:q.spl-r}))};
const RED='#c8201c',BLU='#1550a8',INK='#17160f';

// ── 첫 화면 시뮬레이션 ──
const GX=f=>64+Math.log(f/20)/Math.log(25)*604,GYv=d=>32+(12-Math.max(-33,Math.min(12,d)))*5.4;
const hero=()=>{const V=+$('hV').value,d=+$('hD').value,L=+$('hL').value,vb={V,port:{d,L}},a=rel(SPK.sweep(u,vb,PV)),b=rel(SPK.sweep(u,{V},PV)),fb=SPK.tune(V,d,L),fa=SPK.cutoff(a),fc=SPK.cutoff(b),pk=SPK.peak(a),v=S(a,q=>q.v).v,df=SPK.solve(60,u,vb).spl-SPK.solve(60,u,{V}).spl;
  $('hVo').textContent=V.toFixed(2)+'L';$('hDo').textContent=d+'mm';$('hLo').textContent=L+'mm';
  const vis=l=>l.filter(q=>q.f>=20&&q.f<=500&&q.db>-33.5).map(q=>[GX(q.f),GYv(q.db)]);
  const k=Math.cbrt(V/D.vol.vented),bw=(D.di+2*t)*k,bh=D.hi*k,room=D.di*k+2*ply-L,s=.6,x0=66,yb=472,dd=d*s,py=yb-(6+22*k)*s-dd/2;
  $('hs').innerHTML=`<rect x="4" y="4" width="692" height="292" rx="12" fill="#fffdf4" stroke="${INK}" stroke-width="3"/>`+[10,0,-10,-20,-30].map(q=>`<path d="M64 ${GYv(q)}H668" stroke="#d9d5c4" stroke-width="1.5"/>`+tx(56,GYv(q)+5,n1(q,0),'end',14,INK)).join('')+TICK.map(q=>`<path d="M${GX(q).toFixed(1)} 32V275" stroke="#e6e2d2" stroke-width="1.2"/>`).join('')+TICK.map(q=>tx(GX(q),292-2,q,'middle',13,INK)).join('')
   +`<path d="M64 ${GYv(-3)}H668" stroke="${INK}" stroke-width="1.6" stroke-dasharray="7 5"/>`+tx(662,GYv(-3)+17,'−3dB','end',14,INK)+tx(16,28,'dB','start',14,INK)
   +LINE(vis(b),BLU,4)+LINE(vis(a),RED,4)+[[fa,RED],[fc,BLU]].map(([q,c])=>q>=20&&q<=500?`<circle cx="${GX(q).toFixed(1)}" cy="${GYv(-3)}" r="7" fill="${c}" stroke="#fff" stroke-width="2"/>`:'').join('')
   +`<path d="M452 206h34" stroke="${RED}" stroke-width="5"/><path d="M452 232h34" stroke="${BLU}" stroke-width="5"/>`+tx(496,211,'저음 반사형','start',16,INK,700)+tx(496,237,'밀폐형','start',16,INK,700)
   // 상자의 옆면 단면
   +`<rect x="${x0}" y="${(yb-(bh+2*t)*s).toFixed(1)}" width="${(bw*s).toFixed(1)}" height="${((bh+2*t)*s).toFixed(1)}" fill="#b98a4d" stroke="${INK}" stroke-width="2.5"/><rect x="${x0+t*s}" y="${(yb-(bh+t)*s).toFixed(1)}" width="${((bw-2*t)*s).toFixed(1)}" height="${(bh*s).toFixed(1)}" fill="#fffdf4"/>`
   +`<rect x="${x0-2}" y="${(py-dd/2).toFixed(1)}" width="${(L*s+2).toFixed(1)}" height="${dd.toFixed(1)}" fill="${room<d?'#ff9d92':'#bcd9ea'}" stroke="${INK}" stroke-width="2.5"/>`
   +`<g transform="translate(${x0} ${(yb-(bh+t)*s+46*s*Math.min(1,k)).toFixed(1)}) scale(${Math.min(1,k).toFixed(3)})"><path d="M-2-23h5v46h-5zM3-20h9v7h5v26h-5v7H3z" fill="#3a3930"/><rect x="17" y="-11" width="13" height="22" fill="#8a8d90"/></g>`
   +tx(250,340,`${fb.toFixed(0)}Hz`,'start',34,'var(--onsign)',700)+tx(250,364,'상자와 포트의 공명 주파수','start',16,'var(--onsign)')+tx(250,410,`${fa.toFixed(0)}Hz`,'start',26,'var(--onsign)',700)+tx(250,432,'저음 반사형 −3dB','start',15,'var(--onsign)')+tx(404,410,`${fc.toFixed(0)}Hz`,'start',26,'var(--onsign)',700)+tx(404,432,'밀폐형 −3dB','start',15,'var(--onsign)')+tx(530,410,`${v.toFixed(0)}m/s`,'start',26,'var(--onsign)',700)+tx(530,432,'포트의 공기 속도','start',15,'var(--onsign)');
  $('say').textContent=(room<d?`포트가 상자 안에 들어가지 않거나 뒤판에 너무 가깝습니다. 안쪽 끝에서 뒤판까지 포트의 지름 이상 남겨야 합니다. `:pk>1.5?`공명이 유닛에 비해 높아 응답이 ${pk.toFixed(1)}dB 솟습니다. 특정한 저음만 크게 들립니다. `:fa>fb*1.35?'공명 주파수가 너무 낮아 포트가 보강하는 소리와 유닛의 소리 사이에서 응답이 줄어듭니다. ':`${fa.toFixed(0)}Hz까지 응답이 고르게 이어집니다. `)+(v>17?`앰프 출력 ${D.Prms}W에서 공기 속도가 17m/s를 넘어 바람 소리가 날 수 있습니다. 포트를 굵게 하세요.`:(df>=0?`60Hz에서 저음 반사형이 밀폐형보다 ${df.toFixed(1)}dB 큽니다.`:`60Hz에서 저음 반사형이 밀폐형보다 ${(-df).toFixed(1)}dB 작습니다.`))};
const design=()=>{$('hV').value=D.vol.vented.toFixed(2);$('hD').value=p.id;$('hL').value=p.L;hero()};
['hV','hD','hL'].forEach(i=>$(i).oninput=hero);$('hR').onclick=design;design();

// ── 앰프와 음량 계산기 ──
const amp=()=>{const P=Math.max(.01,+$('aP').value||0),r=Math.max(.1,+$('aR').value||0),z=+$('aF').value,box=D.box[$('aB').value],V=D.volt(P),l=SPK.sweep(u,box,{V}).filter(q=>q.f>=z),x=S(l,q=>q.x),v=S(l,q=>q.v),L=sp.spl+20*Math.log10(V/2.83)-20*Math.log10(r),h=SPK.hours(L),lim=l.filter(q=>q.x>sp.Xmax);
  $('aT').textContent=`${L.toFixed(0)}dB, 한 주에 ${h>=100?'100시간 이상':h>=1?h.toFixed(1)+'시간':(h*60).toFixed(0)+'분'}`;
  $('aD').textContent=`앰프의 전압은 √(${P} × 4) = ${V.toFixed(2)}V입니다. 진동판의 변위는 ${x.f.toFixed(0)}Hz에서 가장 커서 ${x.x.toFixed(1)}mm이고 한계는 ${sp.Xmax}mm입니다. `+(lim.length?`${lim[0].f.toFixed(0)}~${lim[lim.length-1].f.toFixed(0)}Hz의 소리를 최대 출력으로 내면 한계를 넘습니다. 저역 차단 필터를 쓰거나 음량을 낮춥니다. `:'이 주파수 범위에서는 한계 안에 있습니다. ')+(box.port?`포트의 공기 속도는 최대 ${v.v.toFixed(1)}m/s입니다. `:'')+(P>sp.Pe?`연속 정격 ${sp.Pe}W보다 큰 앰프이므로 음량을 제한해야 합니다.`:`출력은 유닛의 연속 정격 ${sp.Pe}W의 ${(P/sp.Pe*100).toFixed(0)}%입니다.`)};
$('aA').onchange=()=>{if($('aA').value)$('aP').value=$('aA').value;amp()};$('aP').oninput=()=>{$('aA').value=[...$('aA').options].some(o=>o.value===$('aP').value)?$('aP').value:'';amp()};['aR','aF','aB'].forEach(i=>$(i).oninput=amp);amp();

// ── 임피던스와 포트 조정 ──
const zX=f=>52+Math.log(f/20)/Math.log(15)*490,zY=z=>274-Math.min(50,z)*4.7;
const zed=()=>{const m=+$('zF').value||0,L=+$('zL').value||0,tg=+$('zT').value||0,a=SPK.sweep(u,D.box.vented),b=SPK.sweep(u,D.box.sealed),vis=l=>l.filter(q=>q.f>=20&&q.f<=300).map(q=>[zX(q.f),zY(q.Z)]);
  $('zv').innerHTML=[0,10,20,30,40,50].map(z=>`<path d="M52 ${zY(z)}H542" stroke="var(--line)" stroke-width="1.3"/>`+tx(44,zY(z)+5,z,'end',14)).join('')+[20,30,40,60,80,100,150,200,300].map(q=>tx(zX(q),294,q,'middle',14)).join('')+tx(10,20,'임피던스 (Ω)','start',14)+tx(542,316,'주파수 (Hz)','end',14)
   +(m>=20&&m<=300?`<path d="M${zX(m).toFixed(1)} 34V274" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 5"/>`+tx(zX(m)-6,48,'측정값','end',14):'')+LINE(vis(b),'var(--blue)',3,'9 5')+LINE(vis(a),'var(--red)',3.5)+tx(zX(103),44,'파선: 밀폐형','start',14,'var(--blue)')+tx(300,316,'실선: 저음 반사형','end',14,'var(--red)');
  if(m<20||m>200||L<10||tg<20){$('zR').textContent='입력값을 확인하세요';$('zD').textContent='';return}
  const le=SPK.leff(L,p.id),L2=le*(m/tg)**2-SPK.END*p.id/2,Vr=1e6*SPK.area(p.id)*(SPK.C/(2*Math.PI*m))**2/le;
  $('zR').textContent=L2<15?'포트가 너무 짧아집니다':Math.abs(L2-L)<.5?'목표와 일치합니다':L2<L?`포트를 ${(L-L2).toFixed(1)}mm 잘라 ${L2.toFixed(0)}mm로 만드세요`:`길이 ${L2.toFixed(0)}mm인 새 포트가 필요합니다`;
  $('zD').textContent=`유효 길이 ${le.toFixed(1)}mm에 (${m} ÷ ${tg})²을 곱하고 보정 ${(SPK.END*p.id/2).toFixed(1)}mm를 뺐습니다. 측정값으로 구한 상자의 용적은 ${Vr.toFixed(2)}L이고 설계값은 ${D.vol.vented.toFixed(2)}L입니다.`+(Math.abs(Vr/D.vol.vented-1)>.12?' 차이가 12%를 넘으면 공기가 새는 곳이나 포트의 안지름을 먼저 확인합니다.':'')};
['zF','zL','zT'].forEach(i=>$(i).oninput=zed);zed();
{const V0=D.vol.vented,fb=(v,d,L,k=0)=>SPK.C/2/Math.PI*Math.sqrt(SPK.area(d)/(v/1000*(SPK.leff(L,d)+k*d/2)/1000)),R=[['포트의 길이 ±1mm',fb(V0,p.id,p.L+1),fb(V0,p.id,p.L-1),'톱질의 오차'],['포트의 안지름 ±0.8mm',fb(V0,p.id-.8,p.L),fb(V0,p.id+.8,p.L),'관 두께의 규격 3.1~3.9mm'],['상자의 용적 ±3%',fb(V0*1.03,p.id,p.L),fb(V0*.97,p.id,p.L),'판의 두께, 유닛과 배선의 부피'],['안쪽 끝의 보정 0.61~0.85',fb(V0,p.id,p.L,SPK.FLANGE-SND.END),D.fb,'벽과 가까우면 보정이 커짐'],['기온 10~30°C',D.fb*SND.c(10)/SND.c(20),D.fb*SND.c(30)/SND.c(20),'음속의 변화']];
$('tol').innerHTML=R.map(([n,a,b,w])=>`<tr><td>${n}</td><td>${a.toFixed(1)}~${b.toFixed(1)}Hz</td><td>${w}</td></tr>`).join('')}

// ── 유닛 계산기 ──
const unit=()=>{const g=i=>+$(i).value||0,q={Re:g('uR'),Fs:g('uF'),Qms:g('uM'),Qes:g('uE'),Vas:g('uV'),Sd:g('uS')},V=g('uB');if(Object.values(q).some(v=>v<=0)||V<=0){$('uT').textContent='입력값을 확인하세요';$('uD').textContent='';return}
  const w=SPK.unit(q),Q=w.Qts,e=q.Fs/q.Qes,o=SPK.sealed(w,V),fc=SPK.cutoff(SPK.sweep(w,{V})),kb=Q<.7071?q.Vas/((.7071/Q)**2-1):0,vb=20*Q**3.3*q.Vas,ff=q.Fs*(q.Vas/vb)**.31;
  $('uT').textContent=`Qts ${Q.toFixed(2)}, ${Q>.6||e<50?'밀폐형에 알맞습니다':e>=100?'저음 반사형에 알맞습니다':'두 방식 모두 쓸 수 있습니다'}`;
  $('uD').textContent=`Fs ÷ Qes = ${e.toFixed(0)}입니다. 움직이는 질량은 ${(w.Mms*1000).toFixed(1)}g, 힘 계수 Bl은 ${w.Bl.toFixed(2)}N/A입니다. ${V}L 밀폐형 상자에서 공진 주파수는 ${o.fc.toFixed(0)}Hz, Qtc는 ${o.Qtc.toFixed(2)}, −3dB 주파수는 ${fc.toFixed(0)}Hz입니다. `+(kb?`Qtc를 0.71로 만드는 밀폐형의 용적은 ${kb.toFixed(1)}L입니다. `:'이 유닛은 밀폐형에서 Qtc가 항상 0.71보다 큽니다. ')+(Q>=.25&&Q<=.5?`평탄한 저음 반사형의 출발점은 ${vb.toFixed(1)}L, ${ff.toFixed(0)}Hz입니다.`:'저음 반사형의 어림식은 Qts가 0.25~0.5인 유닛에만 씁니다.')};
['uR','uF','uM','uE','uV','uS','uB'].forEach(i=>$(i).oninput=unit);unit();

// ── 용적 계산기 ──
const vol=()=>{const g=i=>+$(i).value||0,[w,h,d,k]=['bW','bH','bT','bK'].map(g),a=w-2*k,b=h-2*k,c=d-k-2*ply,gr=a*b*c/1e6,L=g('bL'),v=gr+D.vol.holes-D.vol.unit-D.vol.fill-Math.PI*p.od**2/4*Math.max(0,L-2*ply)/1e6;
  if(Math.min(a,b,c)<=0||v<=.2||L<=0){$('bT2').textContent='이 치수로는 만들 수 없습니다';$('bD').textContent='';return}
  const fb=SPK.tune(v,p.id,L),q={V:v,port:{d:p.id,L}},room=c+2*ply-L,fv=SPK.cutoff(SPK.sweep(u,q));$('bT2').textContent=`실제 용적 ${v.toFixed(2)}L, 공명 ${fb.toFixed(1)}Hz`;
  $('bD').textContent=`안쪽은 ${n1(a,0)}×${n1(b,0)}×${n1(c,0)}mm로 ${gr.toFixed(2)}L이고, 앞판 구멍을 더한 뒤 유닛, 포트 관, 흡음재를 뺐습니다. −3dB 주파수는 저음 반사형 ${fv.toFixed(0)}Hz, 밀폐형 ${SPK.cutoff(SPK.sweep(u,{V:v})).toFixed(0)}Hz입니다. `+(fv>fb*1.35?'공명 주파수가 너무 낮아 포트가 보강하는 소리와 유닛의 소리 사이에서 응답이 줄어듭니다. ':'')+(a<104||b<150?'이 폭이나 높이에는 유닛과 포트를 함께 놓을 수 없습니다.':room<p.id?'포트의 안쪽 끝이 뒤판에 너무 가깝습니다.':`포트의 안쪽 끝에서 뒤판까지 ${room.toFixed(0)}mm 남습니다.`)};
['bW','bH','bT','bK','bL'].forEach(i=>$(i).oninput=vol);vol();

// ── 포트 계산기 ──
const port=()=>{const g=i=>+$(i).value||0,V=g('pV'),f=g('pF'),d=g('pD'),P=g('pP');if(V<=0||f<10||d<=0||P<=0){$('pT').textContent='입력값을 확인하세요';$('pS').textContent='';return}
  const L=SPK.portLen(V,d,f);if(L<5){$('pT').textContent='이 조건으로는 만들 수 없습니다';$('pS').textContent='포트의 길이가 0에 가깝습니다. 안지름을 키우거나 공명 주파수를 낮추세요.';return}
  const v=S(SPK.sweep(u,{V,port:{d,L}},{V:D.volt(P)}).filter(q=>q.f>f*.8),q=>q.v),le=SPK.leff(L,d);
  $('pT').textContent=`포트의 길이 ${L.toFixed(0)}mm, 공기 속도 ${v.v.toFixed(1)}m/s`;
  $('pS').textContent=`유효 길이는 ${le.toFixed(0)}mm이고 양 끝의 보정 ${(SPK.END*d/2).toFixed(1)}mm를 뺐습니다. 공기 속도는 앰프 출력 ${P}W, ${v.f.toFixed(0)}Hz에서의 최댓값입니다. 음속의 ${(v.v/SPK.C*100).toFixed(1)}%입니다. `+(v.v>17?'17m/s를 넘으므로 안지름을 키웁니다. ':'')+`포트 자체의 첫 공명은 약 ${(SPK.C*500/le).toFixed(0)}Hz입니다.`};
['pV','pF','pD','pP'].forEach(i=>$(i).oninput=port);port();
}
