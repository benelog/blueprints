// 인공위성 자세 제어 실험대 페이지: 첫 화면의 시뮬레이션, 회로, 도면, 조립도, 원리 절의 실험과 계산기
{
const SCREWS=[['접시머리 M3×12',4,'회전 허브'],['접시머리 M3×8',2,'모터'],['M3×8',8,'아래 지지봉과 빛 센서 받침'],['M3×10',6,'지침과 휠'],['M2.5×12',4,'관성 측정 장치'],['M6×16',8,'휠'],['M3 너트',10,''],['M2.5 너트',4,''],['M6 풀림 방지 너트',8,''],['M8 풀림 방지 너트',1,''],['M2.5용 6mm 스페이서',4,'']];
const F='var(--panel)',num=(i,lo,hi)=>{const v=parseFloat($(i).value);return Math.max(lo,Math.min(hi,Number.isFinite(v)?v:lo))},mi=(v,n=0)=>(v<0&&+v.toFixed(n)!==0?'−':'')+Math.abs(v).toFixed(n),lab=(i,s)=>$(i).parentNode.querySelector('b').textContent=s;
const ALL=[...PARTS,...COMP],BOARD=[...ALL,...ALIAS.map(([r,p])=>({...PARTS.find(q=>q.ref===p),ref:r}))];
$('screws').textContent=SCREWS.map(([n,q,u])=>`${n} ${q}개${u?` (${u})`:''}`).join(', ')+'. 위쪽 지지봉의 너트 네 개를 포함한 수량입니다.';
drawParts(ALL,'satellite-parts',SCREWS.map(([n,q])=>`${n} ${q}개`).join(', ')+'\n벨크로 테이프, 양면테이프, 케이블 타이, 점퍼선, 26AWG 전선, NiMH 전용 충전기');
$('schbox').innerHTML=drawSchematic(ALL);
drawBoard(BOARD,LAYOUT.filter(c=>c.k!=='duo'&&!c.via));{const first=$('bb').querySelector('[data-mark]')?.parentNode;first.insertAdjacentHTML('beforebegin',viaSvg()+duoSvg());
 // 모듈에 가려 보이지 않는 열 번호는 지운다
 const under=new Set(Object.values(DUO).flatMap(d=>d.up.map((_,i)=>String(d.c0+i))));$('bb').querySelectorAll('text').forEach(e=>{if(under.has(e.textContent.trim()))e.remove()});
 $('pos1').insertAdjacentHTML('afterbegin',LAYOUT.filter(c=>c.k==='duo').map(c=>`<tr><td><strong>${c.ref}</strong></td><td>${c.txt}</td></tr>`).join(''));$('pos2').insertAdjacentHTML('beforeend',LAYOUT.filter(c=>c.via).map(c=>`<tr><td>${c.p[0]} ↔︎ ${c.p[1]}</td></tr>`).join(''))}
$('cc').onclick=async()=>{const s=$('src').textContent;try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}$('cc').textContent='복사했습니다';setTimeout(()=>$('cc').textContent='프로그램 복사',1600)};
const WJ=WHEEL(),mass=BODY.m+WJ.m/1000;$('fm').textContent=`약 ${Math.round(mass*100)*10}g`;

// ── 첫 화면 ── 위에서 본 그림. 아래쪽이 0°이고 반시계 방향이 양수다
const ink='#17160f',TM=16,PX=58,PW=620;let z=null,at=0,on=false,raf=0,lastT=0,seen=true;
const tx=(x,y,s,a='start',z=14,c=ink,w=400)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
const dialArt=(()=>{let s='';for(let a=0;a<360;a+=5){const u=a*DEG,L=a%30===0?14:a%10===0?9:5,q=r=>(r*Math.sin(u)).toFixed(1)+' '+(r*Math.cos(u)).toFixed(1);s+=`<path d="M${q(130)}L${q(130+L)}" stroke="${ink}" stroke-width="${a%30===0?2:1}"/>`;if(a%30===0){const p=a>180?a-360:a;s+=`<text x="${(158*Math.sin(u)).toFixed(1)}" y="${(158*Math.cos(u)+5).toFixed(1)}" text-anchor="middle" font-size="14" fill="${ink}">${mi(p)}</text>`}}return s})();
const satTop=(n,w)=>{const k=1.62,W=D.plate.w*k/2,wh=D.whl;return`<rect x="${-W}" y="${-W}" width="${2*W}" height="${2*W}" rx="8" fill="#d9c08a" stroke="${ink}" stroke-width="2.5"/>${[1,-1].map(a=>[1,-1].map(b=>`<circle cx="${a*D.post.p*k}" cy="${b*D.post.p*k}" r="5" fill="#b98a22" stroke="${ink}"/>`).join('')).join('')}<circle r="${D.gd.ro*k}" fill="#cfe0f4" stroke="#1550a8" stroke-width="4"/>
 <g transform="rotate(${(-w).toFixed(1)})"><circle r="${wh.r*k}" fill="#e9a21b" stroke="${ink}" stroke-width="2"/><circle r="${wh.rib*k}" fill="#f6cf74" stroke="${ink}"/>${Array.from({length:8},(_,i)=>{const a=i*TAU/8,on=n===8||n===4&&i%2===0||n===2&&i%4===0||n===6&&i%4!==3;return`<circle cx="${(wh.pc*k*Math.cos(a)).toFixed(1)}" cy="${(wh.pc*k*Math.sin(a)).toFixed(1)}" r="8" fill="${on?'#7b7f83':'#fffdf4'}" stroke="${ink}" stroke-width="1.5"/>`}).join('')}<path d="M0 ${-12*k}V${-wh.rib*k}" stroke="#e0241c" stroke-width="6"/><circle r="14" fill="#c3c6c8" stroke="${ink}"/></g>
 ${[0,90,180,270].map(a=>`<rect x="-11" y="${W-13}" width="22" height="13" fill="#e9a21b" stroke="${ink}" transform="rotate(${a})"/>`).join('')}<path d="M-11 ${W}h22L0 ${W+34}z" fill="#e0241c" stroke="${ink}"/>`};
const chart=(y,h,lim,f,name,ticks,i,c,extra)=>{const L=z.log,X=t=>PX+t/TM*PW,Y=v=>y+h/2-Math.max(-lim,Math.min(lim,v))/lim*h/2,path=(n,f)=>{let s='';for(let k=0;k<n;k+=4)s+=(k?'L':'M')+X(L[k].t).toFixed(1)+' '+Y(f(L[k])).toFixed(1);return s};
  return ticks.map(v=>`<path d="M${PX} ${Y(v)}h${PW}" stroke="${v?'#e4e0cf':'#8b8b86'}"/>`+tx(PX-7,Y(v)+5,mi(v),'end',13)).join('')+tx(PX,y-8,name)+(extra?`<path d="${path(L.length,extra)}" fill="none" stroke="#1d9a55" stroke-width="2" stroke-dasharray="7 5"/>`:'')+`<path d="${path(L.length,f)}" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width="1.8"/><path d="${path(i+1,f)}" fill="none" stroke="${c}" stroke-width="2.8"/><circle cx="${X(L[i].t).toFixed(1)}" cy="${Y(f(L[i])).toFixed(1)}" r="5" fill="${c}"/>`};
const wrap=a=>((a+180)%360+360)%360-180,V=()=>({a:+$('ga').value,v:+$('gv').value,n:+$('gn').value,m:+$('gm').value});
const paint=()=>{const L=z.log,i=Math.max(0,Math.min(L.length-1,Math.round(at/CTRL.DT))),q=L[i],v=V(),k=z.k,Hb=k.I*q.w*DEG,Hw=k.J*(q.w*DEG+q.r*RPM),sum=Hb+Hw,cx=214,cy=196,u=q.tg*DEG,bar=(y,n,h,c)=>{const w=Math.max(-104,Math.min(104,h/.012*104));return tx(456,y-9,n,'start',14)+`<path d="M562 ${y}v22" stroke="${ink}" stroke-width="2"/><rect x="${w<0?562+w:562}" y="${y+2}" width="${Math.abs(w).toFixed(1)}" height="18" fill="${c}"/>`+tx(690,y-9,mi(h*1000,1),'end',14,c,700)};
  const lx=cx+182*Math.sin(u),ly=cy+182*Math.cos(u),lim=v.v?720:180,ang=v.v?a=>a:a=>a;
  $('hs').innerHTML=`<rect width="700" height="660" rx="10" fill="#fffdf4"/><g transform="translate(${cx} ${cy})">${dialArt}<g transform="rotate(${(-q.a).toFixed(1)})">${satTop(v.n,wh[i])}</g></g><circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="11" fill="#ffd21f" stroke="${ink}" stroke-width="2.5"/>`
   +tx(690,34,`${q.t.toFixed(1)}초`,'end',18,ink,700)+tx(690,60,`몸체 ${mi(q.a,1)}°`,'end',17,'#c8201c',700)+tx(690,84,`몸체의 회전 ${mi(q.w)}°/s`,'end',15)+tx(690,107,`휠 ${mi(q.r)}rpm`,'end',17,'#1550a8',700)+tx(690,131,q.sat?'휠 포화':q.hold?'목표 도달, 휠 감속':'회전 제어','end',15,q.sat?'#c8201c':ink,700)
   +tx(456,176,'각운동량 (mN·m·s)','start',14,ink,700)+bar(212,'몸체',Hb,'#c8201c')+bar(262,'휠',Hw,'#1550a8')+bar(312,'합계',sum,'#1d7a47')
   +chart(424,92,lim,q=>q.a,'각도 (°). 초록 파선은 목표',v.v?[-720,0,720]:[-180,0,180],i,'#e0241c',q=>q.tg)+chart(546,70,1000,q=>q.r,'휠의 회전수 (rpm)',[-900,0,900],i,'#1550a8')+[0,2,4,6,8,10,12,14,16].map(v=>tx(PX+v/TM*PW,634,v,'middle',13)).join('')+tx(PX+PW,652,'시간 (초)','end',13)};
let wh=[];const IDS=['ga','gv','gn','gm'];
const calc=()=>{const v=V();lab('ga',mi(v.a)+'°');lab('gv',v.v?`${v.v}°/s`:'고정');lab('gn',v.n+'개');lab('gm',v.m.toFixed(1)+'mN·m');z=slew({target:t=>t<1?0:v.a+v.v*(t-1),T:TM,k:condOf({n:v.n,tau:v.m/1000})});let w=0;wh=z.log.map(q=>w+=q.r*RPM*CTRL.DT/DEG);
  const L=z.log,top=L.reduce((m,q)=>Math.max(m,Math.abs(q.r)),0),sat=L.find(q=>q.sat),e=L[L.length-1],reach=L.find(q=>q.t>1&&q.hold);
  $('res').textContent=sat?`${(sat.t-1).toFixed(1)}초 만에 휠 포화`:reach&&!v.v?`${(reach.t-1).toFixed(1)}초 만에 도달. 휠은 최고 ${top.toFixed(0)}rpm`:`휠은 최고 ${top.toFixed(0)}rpm`;
  $('say').textContent=sat?(v.v?'몸체가 계속 도는 동안 베어링의 마찰이 몸체의 각운동량을 줄입니다. 휠이 그만큼 계속 빨라지다가 최고 회전수에 이르면 더는 토크를 줄 수 없어 목표에서 멀어집니다.':'마찰이 커서 휠이 최고 회전수에 이르렀습니다. 마찰보다 작은 토크로 휠을 천천히 감속한 뒤에야 다시 제어할 수 있습니다.')
   :v.m===0?'마찰이 없으면 몸체와 휠의 각운동량의 합이 계속 0입니다. 몸체가 멈추면 휠도 멈춥니다.':v.v?'목표가 천천히 움직이면 휠의 회전수가 한계에 이르기까지 시간이 오래 걸립니다.':v.a>=0?'휠이 시계 방향으로 빨라지는 동안 몸체는 반시계 방향으로 돕니다. 멈춘 뒤에 남은 휠의 회전은 마찰로 바깥에서 받은 각운동량이며, 천천히 감속해 책상으로 돌려보냅니다.':'휠이 반시계 방향으로 빨라지는 동안 몸체는 시계 방향으로 돕니다. 멈춘 뒤에 남은 휠의 회전은 마찰로 바깥에서 받은 각운동량이며, 천천히 감속해 책상으로 돌려보냅니다.'};
const stop=()=>{on=false;cancelAnimationFrame(raf);$('play').textContent='회전 시작'},tick=n=>{if(!on)return;if(seen){at+=Math.max(0,Math.min(.05,(n-lastT)/1000));if(at>=TM-.02){at=TM-.02;paint();return stop()}paint()}lastT=n;raf=requestAnimationFrame(tick)};
$('play').onclick=()=>{if(on)return stop();at=.6;on=true;$('play').textContent='멈춤';lastT=performance.now();raf=requestAnimationFrame(tick)};
const again=()=>{const was=on;calc();if(!was)at=V().v?9:1.75;paint()};
$('pre').onchange=()=>{const v=$('pre').value.split(',');if(v.length<4)return;IDS.forEach((k,i)=>$(k).value=v[i]);again()};
for(const k of IDS)$(k).oninput=()=>{const v=IDS.map(k=>+$(k).value).join();$('pre').value=[...$('pre').options].some(o=>o.value===v)?v:'';again()};
new IntersectionObserver(e=>seen=e[e.length-1].isIntersecting).observe($('hs'));again();

// ── 부품 도면 ── 위에서 본 그림이고 아래쪽이 앞이다. 가로가 r, 세로가 f
const P=D.plate,w2=P.w/2,Y=D.y,NAME=['아래 판','가운데 판','모터 판','위 판'],h1=D.hub.hole*Math.SQRT1_2;
const plateSheet=i=>{const s=sheet({w:184,h:140,x:-80,y:-68,k:4.2}),out=c=>{c.rect(-w2,-w2,P.w,P.w,P.R);D.holes[i].forEach(([r,f,d])=>c.circle(r,f,d/2));D.slots[i].forEach(([r,f,a,b])=>c.rect(r-a/2,f-b/2,a,b))};[()=>s.cut('P1',1,out),()=>s.cut('P2',1,out),()=>s.cut('P3',1,out),()=>s.cut('P4',1,out)][i]();
  s.center(0,-w2-4,0,w2+4).center(-w2-4,0,w2+4,0);D.holes[i].forEach(([r,f,d])=>s.cross(r,f,d/2+1.6));s.dimH(-w2,w2,-w2-13,-w2).dimV(-w2,w2,-w2-22,-w2).dimH(-D.post.p,D.post.p,-w2-6,-D.post.p).dimV(-D.post.p,D.post.p,-w2-13,-D.post.p).leader(D.post.p+1.2,-D.post.p-1.2,w2+14,-w2-3,'4-Ø3.2 P');return s};
const s1=plateSheet(0),s2=plateSheet(1),s3=plateSheet(2),s4=plateSheet(3),S=D.side;
[1,-1].forEach(a=>[1,-1].forEach(b=>s1.circle(a*h1,b*h1,3)));s1.dimH(-h1,h1,-30,-h1,(2*h1).toFixed(1)).dimV(-h1,h1,30,h1,(2*h1).toFixed(1)).leader(8,-6,w2+14,-22,'Ø20 C').leader(h1+1.2,-h1+1,w2+14,-36,'4-Ø3.2 H').dimH(-D.pt.hole[0],D.pt.hole[0],w2+6,D.pt.hole[1]).dimV(0,D.pt.hole[1],-26,-D.pt.hole[0]).leader(D.pt.hole[0]+1.3,D.pt.hole[1],w2+14,36,'2-Ø3.2 T').text(0,w2+17,'앞');
const slotDim=s=>s.dimV(-S.tp,S.tp,w2+20,S.p+2).dimH(-S.p,S.p,-14,-S.tp+6,String(2*S.p)).leader(S.p+1.6,-S.tp-3,w2+26,-31,'6-12.2×3.2').dimV(-S.p,0,-26,-S.tp+4,String(S.p)).text(0,w2+17,'앞');
slotDim(s2).leader(D.wire[1][0]+5,D.wire[1][1]-3.3,w2+26,-43,'2-Ø12 L').dimH(-26,26,-22,-28).dimV(-33,0,14,20,'33').leader(D.wire[2][0]+3,D.wire[2][1]+2.5,w2+26,41,'Ø8 L').dimH(-D.imu.hole[0],D.imu.hole[0],w2+6,D.imu.f+D.imu.hole[1],'20.32').dimV(D.imu.f-D.imu.hole[1],D.imu.f+D.imu.hole[1],-22,-D.imu.hole[0],'12.7').dimV(0,D.imu.f,-34,-D.imu.hole[0]-6,'33').leader(D.imu.hole[0]+1,D.imu.f+D.imu.hole[1]+1,w2+26,54,'4-Ø2.7 I').dimH(0,30,22,30,'30');
slotDim(s3).leader(3,2.4,w2+26,8,'Ø7.6 M').dimV(-D.mot.hole,D.mot.hole,16,1.6,'17').leader(1.3,D.mot.hole+1,w2+26,32,'2-Ø3.2 M');[1,-1].forEach(q=>s3.circle(0,q*D.mot.hole,3));
for(const s of[s3,s4])s.leader(-D.up.p-1.7,D.up.p+1.7,-w2-4,w2+8,'2-Ø5 L').dimH(0,D.up.p,-28,-D.up.p,'36.5').dimV(-D.up.p,0,30,D.up.p,'36.5');
s4.leader(D.eye.p+1,1.2,w2+14,8,'4-Ø3.2 E').dimH(0,D.eye.p,12,2).dimV(0,D.eye.p,-12,-2).text(0,w2+17,'앞');
const side=(ref,q,hole)=>{const s=sheet({w:140,h:112,x:-62,y:-18,k:4.6}),w=S.w/2,H=S.h,T=P.t,p=[[-w,0]];for(const c of[-S.tp,S.tp])p.push([c-S.tab/2,0],[c-S.tab/2,-T],[c+S.tab/2,-T],[c+S.tab/2,0]);p.push([w,0],[w,H]);for(const c of[S.tp,-S.tp])p.push([c+S.tab/2,H],[c+S.tab/2,H+T],[c-S.tab/2,H+T],[c-S.tab/2,H]);p.push([-w,H]);const out=c=>{c.poly(p);hole.forEach(([x,y,d])=>c.circle(x,H-y,d/2))};
  ref?s.cut('CP',1,out):s.cut('SP',2,out);s.center(0,-5,0,H+6).dimH(-w,w,-12,0).dimV(0,H,-w-8,-w).dimH(S.tp-S.tab/2,S.tp+S.tab/2,-6,-T).dimH(-S.tp,S.tp,H+11,H+T).dimV(H,H+T,w+8,S.tp+6);return s};
const sp=side(0,2,[]),cp=side(1,1,[[D.sw.x,D.sw.y,D.sw.d],[D.b1.x,D.b1.y,D.b1.d],[D.b2.x,D.b2.y,D.b2.d],[-D.led.x,D.led.y,D.led.d],[D.led.x,D.led.y,D.led.d]]);
{const H=S.h,y=H-D.b1.y,l=H-D.led.y;[D.sw,D.b1,D.b2].forEach(q=>cp.cross(q.x,H-q.y,q.d/2+2));[1,-1].forEach(q=>cp.cross(q*D.led.x,l,4.5));cp.dimH(D.sw.x,0,y-9,y).dimH(0,D.b2.x,y-9,y).dimH(-D.led.x,D.led.x,l+9,l).dimV(y,H,30,D.b2.x+4,'48').dimV(l,H,20,D.led.x+3,'24').leader(D.sw.x-2.2,y+2.2,-27,y+11,'Ø6.2').leader(D.b2.x+2.6,y-2.6,w2-6,8,'2-Ø7.2').leader(D.led.x+1.8,l-1.8,w2-6,l-12,'2-Ø5.2').text(0,H+17,'바깥(뒤)에서 본 그림')}
const bs=sheet({w:246,h:236,x:-112,y:-114,k:3.4});bs.cut('BS',1,c=>c.rect(-100,-100,200,200,8).circle(0,0,4.1)).cross(0,0,9).pitch(0,0,D.dial.ro);[1,-1].forEach(a=>[1,-1].forEach(b=>bs.pitch(a*80,b*80,9)));bs.dimH(-100,100,-108,-100).dimV(-100,100,112,100).dimH(-80,80,90,80).dimV(-80,80,-88,-80).dia(0,0,4.1,24,-16,'Ø8.2').leader(80,-71,60,-50,'고무 발 (아랫면)').leader(D.dial.ro*Math.SQRT1_2,D.dial.ro*Math.SQRT1_2,40,44,'눈금의 자리 Ø188');
// 각도 눈금: 1:1로 인쇄한다
const dl=sheet({w:192,h:192,x:-96,y:-96,k:4});dl.circle(0,0,D.dial.ro).circle(0,0,10).cross(0,0,14);for(let a=0;a<360;a++){if(a%5&&a%1)continue;const u=a*DEG,L=a%30===0?12:a%10===0?9:a%5===0?6:3;dl.line(D.dial.ri*Math.sin(u),D.dial.ri*Math.cos(u),(D.dial.ri+L)*Math.sin(u),(D.dial.ri+L)*Math.cos(u));if(a%10===0)dl.text((D.dial.ri+18)*Math.sin(u),(D.dial.ri+18)*Math.cos(u)+1.2,String(a),{z:a%30===0?17:13,w:a%30===0?700:400})}dl.text(0,-30,'위에서 보아 반시계 방향이 양수',{z:14});
// 회전 허브와 간격 링: 축을 지나는 단면
const hatch=(s,x,y,w,h)=>{for(let d=-h;d<w;d+=2.6){const a=Math.max(0,d),b=Math.min(w,d+h);if(b>a)s.raw(`<path d="M${((x+a-s.o[0])*s.k).toFixed(1)} ${((y+a-d-s.o[1])*s.k).toFixed(1)}L${((x+b-s.o[0])*s.k).toFixed(1)} ${((y+b-d-s.o[1])*s.k).toFixed(1)}" stroke="var(--soft)" stroke-width=".8"/>`)}};
const hb=sheet({w:206,h:88,x:-46,y:-22,k:4.4});hb.k=4.4;hb.o=[-46,-22];{const H=D.hub,b=H.bore/2,g=D.brg.w,yb=v=>H.h-v,rect=(x,y,w,h)=>{hatch(hb,x,y,w,h);hatch(hb,-x-w,y,w,h)};
 rect(b,H.ft,H.r-b,H.h-H.ft);rect(b,0,H.fr-b,H.ft);rect(H.lip/2,yb(g+H.ledge),b-H.lip/2,H.ledge);[1,-1].forEach(q=>hb.poly([[q*b,0],[q*H.fr,0],[q*H.fr,H.ft],[q*H.r,H.ft],[q*H.r,H.h],[q*b,H.h],[q*b,yb(g)],[q*H.lip/2,yb(g)],[q*H.lip/2,yb(g+H.ledge)],[q*b,yb(g+H.ledge)]]));
 hb.line(-b,0,b,0).line(-b,H.h,b,H.h).line(-b,yb(g),b,yb(g)).line(-b,yb(g+H.ledge),b,yb(g+H.ledge)).center(0,-6,0,H.h+6).dimH(-H.fr,H.fr,-13,0,'Ø60').dimH(-b,b,-6,0,'Ø22').dimH(-H.r,H.r,H.h+14,H.h,'Ø32').dimH(-H.lip/2,H.lip/2,H.h+7,yb(g),'Ø18').dimV(0,H.h,-38,-H.fr).dimV(yb(g),H.h,24,H.r).dimV(yb(g+H.ledge),yb(g),24,H.r).dimV(0,H.ft,37,H.fr).text(0,H.h+22,'축을 지나는 단면. 위쪽이 아래 판');
 const c=96;hb.circle(c,20,H.fr).circle(c,20,b).pitch(c,20,H.hole);[1,-1].forEach(p=>[1,-1].forEach(q=>hb.circle(c+p*h1,20+q*h1,1.6).cross(c+p*h1,20+q*h1,3.5)));hb.leader(c+h1+1,20-h1-1,c+34,-14,'4-Ø3.2').leader(c-H.hole,20,c-34,56,'Ø48').text(c,58,'위에서 본 그림');}
const rg=sheet({w:92,h:44,x:-14,y:-14,k:6});{const R=D.ring,r=R.D/2,q=R.d/2;rg.circle(0,8,r).circle(0,8,q).cross(0,8,r+2).dia(0,8,r,12,-6,'Ø11').dia(0,8,q,12,20,'Ø8.2');for(const[i,h]of R.h.entries()){const x=34+i*26;rg.rect(x-r,8-h/2,R.D,h).hidden(x-q,8-h/2,x-q,8+h/2).hidden(x+q,8-h/2,x+q,8+h/2).dimV(8-h/2,8+h/2,x+r+5,x+r).text(x,22,i?'1개':'2개')}}
const wl=sheet({w:216,h:112,x:-68,y:-54,k:4.2});wl.k=4.2;wl.o=[-68,-54];{const W=D.whl,c=94;wl.circle(0,0,W.r).circle(0,0,W.rib).circle(0,0,12).circle(0,0,W.bore).pitch(0,0,W.pc).pitch(0,0,D.hb.pc);for(let i=0;i<W.n;i++){const a=i*TAU/W.n;wl.circle(W.pc*Math.cos(a),W.pc*Math.sin(a),3.2).cross(W.pc*Math.cos(a),W.pc*Math.sin(a),5)}for(let i=0;i<4;i++)wl.circle(D.hb.pc*Math.cos(i*Math.PI/2),D.hb.pc*Math.sin(i*Math.PI/2),1.7);
 wl.dia(0,0,W.r,40,-46,'Ø86').leader(W.pc*Math.SQRT1_2+2.3,W.pc*Math.SQRT1_2+2.3,44,46,'8-Ø6.4, Ø72').dia(0,0,W.rib,-40,-46,'Ø58').leader(-D.hb.pc-1.2,1.2,-40,46,'4-Ø3.4, Ø12.7');
 const Zt=-W.t/2;for(const q of[1,-1]){const R=(a,b,h)=>{const x=q>0?c+a:c-b;hatch(wl,x,Zt+W.t-h,b-a,h);wl.rect(x,Zt+W.t-h,b-a,h)};R(W.bore,12,W.t);R(12,W.rib,W.web);R(W.rib,W.pc-3.2,W.t);R(W.pc+3.2,W.r,W.t)}
 wl.center(c,-14,c,14).dimV(Zt,Zt+W.t,c+W.r-1+4,c+W.r).dimV(Zt+W.t-W.web,Zt+W.t,c-W.r-6,c-W.rib,'3').dimH(c-12,c+12,-12,Zt,'Ø24').dimH(c-W.bore,c+W.bore,12,3,'Ø8').text(c,24,'단면. 위쪽이 위 판')}
const gd=sheet({w:190,h:130,x:-72,y:-66,k:4.2});gd.k=4.2;gd.o=[-72,-66];{const g=D.gd,p=D.post.p,c=Math.SQRT1_2;gd.circle(0,0,g.ro).circle(0,0,g.ri);[1,-1].forEach(q=>{const n=p*Math.SQRT2,pt=(u,v)=>[q*(u*c-v*c),q*(u*c+v*c)],u0=Math.sqrt(g.ro**2-g.ear**2),l=[];l.push(pt(u0,-g.ear));for(let i=-8;i<=8;i++)l.push(pt(n+g.ear*Math.cos(i*Math.PI/16),g.ear*Math.sin(i*Math.PI/16)));l.push(pt(u0,g.ear));gd.poly(l,false).circle(q*p,q*p,3.5).cross(q*p,q*p,5)});
 gd.dimH(-p,p,58,p).dimV(-p,p,-58,-p).dia(0,0,g.ro,30,-56,'Ø96').dia(0,0,g.ri,-26,-22,'Ø92').leader(p+2.5,p-2.5,60,37,'2-Ø7').leader(p+4.9,p+4.9,60,58,'R7');const x=74;gd.rect(x,-g.h/2,2,g.h).rect(x+2,g.h/2-g.et,26,g.et).dimV(-g.h/2,g.h/2,x-5,x).dimV(g.h/2-g.et,g.h/2,x+35,x+28).dimH(x,x+2,-g.h/2-5,-g.h/2).text(x+14,g.h/2+13,'벽과 귀의 옆면')}
const pt=sheet({w:92,h:80,x:-20,y:-14,k:5});{const p=D.pt,h=Y.p1-p.y,L=p.f[1]-p.f[0],o=p.f[0];pt.poly([[0,0],[L,0],[L,h-3],[p.tip-o,h],[L-p.t,h],[L-p.t,p.t],[0,p.t]]).hidden(p.hole[1]-o-1.6,0,p.hole[1]-o-1.6,p.t).hidden(p.hole[1]-o+1.6,0,p.hole[1]-o+1.6,p.t).dimH(0,L,-7,0).dimV(0,h,-8,0).dimH(L,p.tip-o,h+7,h).dimH(L-p.t,L,h+13,h).dimV(0,p.t,L+8,L).text(12,h+22,'옆면');const x=50;pt.rect(x-p.w/2,0,p.w,L).circle(x-p.hole[0],p.hole[1]-o,1.6).circle(x+p.hole[0],p.hole[1]-o,1.6).dimH(x-p.w/2,x+p.w/2,-7,0).dimH(x-p.hole[0],x+p.hole[0],L+7,p.hole[1]-o).dimV(0,p.hole[1]-o,x+14,x+p.hole[0]).leader(x-p.hole[0]-1,p.hole[1]-o+1,x-12,L+14,'2-Ø3.2').text(x,h+22,'위에서 본 그림')}
const ey=sheet({w:96,h:48,x:-16,y:-10,k:6});{const e=D.eye,w=e.w/2,y=e.h-e.z,q=e.hole/2,l=e.lead/2,back=e.p-(P.w/2-e.d);ey.rect(-w,0,e.w,e.h).circle(0,y,q).circle(0,y,l).cross(0,y,4.5).dimH(-w,w,-5,0).dimV(y,e.h,-w-4,-w).leader(1.9,y-1.9,11,-4,'Ø5.4').text(0,e.h+14,'앞면');
 const x=28;ey.rect(x,0,e.d,e.h);[1,-1].forEach(k=>ey.hidden(x+e.d-e.deep,y+k*q,x+e.d,y+k*q).hidden(x,y+k*l,x+e.d-e.deep,y+k*l));ey.hidden(x+e.d-e.deep,y-q,x+e.d-e.deep,y+q).dimH(x,x+e.d,-5,0).dimV(0,e.h,x+e.d+5,x+e.d).dimH(x+e.d-e.deep,x+e.d,e.h+5,e.h).leader(x+3,y-l,x+18+6,-3,'Ø3.4').text(x+w,e.h+14,'옆면');
 const u=62;ey.rect(u-w,0,e.w,e.d).circle(u,e.d-back,1.25).cross(u,e.d-back,3).leader(u+.9,e.d-back-.9,u+9,-4,'Ø2.5').dimV(e.d-back,e.d,u-w-4,u-1.25).text(u,e.h+14,'아랫면. 아래쪽이 뒤')}
drawSheets($('sheets'),[
 {ref:'BS',name:'받침판',mat:'합판 12mm',q:1,s:bs,wide:1,note:'가운데 구멍은 판과 직각이 되게 뚫습니다. 구멍이 1° 기울면 몸체도 1° 기웁니다. 아랫면의 네 모서리에 높이 8mm 고무 발을 붙입니다.'},
 {ref:'BS',name:'각도 눈금',mat:'종이',q:1,s:dl,wide:1,print:1,note:'1:1로 인쇄해 원을 따라 자르고 가운데 구멍을 도려내 받침판에 붙입니다. 눈금은 1° 간격입니다.'},
 {ref:'P1',name:NAME[0],mat:'합판 3mm',q:1,s:s1,wide:1,print:1,note:'P는 지지봉, H는 회전 허브, C는 축 끝, T는 지침의 구멍입니다. H 구멍 네 개의 윗면에 지름 6mm의 접시머리 자리를 냅니다.'},
 {ref:'P2',name:NAME[1],mat:'합판 3mm',q:1,s:s2,wide:1,print:1,note:'L은 전선 구멍, I는 관성 측정 장치의 구멍입니다. 긴 구멍 여섯 개에 옆판과 조작판의 돌기를 끼웁니다. 합판의 실제 두께를 측정해 3.2mm보다 두꺼우면 구멍을 넓힙니다.'},
 {ref:'P3',name:NAME[2],mat:'합판 3mm',q:1,s:s3,wide:1,print:1,note:'M은 모터의 구멍입니다. 지름 3.2mm인 M 구멍 두 개의 윗면에 접시머리 자리를 냅니다. L은 빛 센서의 전선이 지나는 구멍입니다.'},
 {ref:'P4',name:NAME[3],mat:'투명 아크릴 3mm',q:1,s:s4,wide:1,print:1,note:'E는 빛 센서 받침의 구멍입니다. 아크릴에는 드릴을 천천히 눌러 가장자리가 깨지지 않게 합니다.'},
 {ref:'SP',name:'옆판',mat:'합판 3mm',q:2,s:sp,print:1,note:'안쪽 면에 전지 홀더를 붙입니다. 위아래의 모양이 같습니다.'},
 {ref:'CP',name:'조작판',mat:'합판 3mm',q:1,s:cp,print:1,note:'왼쪽 위가 전원 스위치, 가운데가 버튼 1, 오른쪽이 버튼 2입니다. 아래쪽은 왼쪽이 초록, 오른쪽이 빨간 LED입니다.'},
 {ref:'HU',name:'회전 허브',mat:'PLA나 PETG',q:1,s:hb,wide:1,note:'가운데 턱의 두께 9.8mm는 긴 간격 링 10mm보다 0.2mm 얇습니다. 두 베어링이 서로 눌려 마찰이 커지는 것을 막습니다.'},
 {ref:'SR',name:'간격 링',mat:'PLA',q:1,s:rg,note:'높이가 다른 두 종류입니다. 위아래 면을 사포로 평평하게 다듬습니다.'},
 {ref:'WH',name:'반작용 휠',mat:'PLA',q:1,s:wl,wide:1,note:'얇은 쪽의 평평한 면을 출력판에 놓습니다. 볼트를 끼운 뒤 축에 얹어 손으로 돌리고, 항상 같은 곳이 아래로 오면 볼트의 무게를 비교해 바꿉니다.'},
 {ref:'GD',name:'휠 덮개',mat:'PLA',q:1,s:gd,wide:1,note:'귀가 있는 쪽이 아래입니다. 높이는 지지봉 30mm보다 0.2mm 낮습니다.'},
 {ref:'PT',name:'지침',mat:'PLA',q:1,s:pt,note:'옆면을 출력판에 놓으면 지지대가 필요 없습니다.'},
 {ref:'LD',name:'빛 센서 받침',mat:'PLA',q:4,s:ey,note:'앞면을 출력판에 놓습니다. 센서는 깊이 4mm인 턱까지 넣고, 뒤로 이어진 구멍으로 다리를 뺍니다. 아랫면의 구멍은 출력한 뒤 지름 2.5mm, 깊이 6mm로 뚫습니다.'}]);

// ── 조립도 ── 앞에서 본 그림. 가로가 r, 세로가 −y
const WOOD='light-dark(#f1e3c8,#3a3222)',TINT={mt:'light-dark(#dcdee0,#3b3f42)',o:'light-dark(#f7dfa8,#4d3f12)',bh:'light-dark(#d5ead9,#24402d)',br:'light-dark(#efe0b0,#5a4c1c)',un:'light-dark(#d5ecee,#1d3c40)',bl:'light-dark(#cfe0f4,#2b3d55)',ac:'light-dark(#e2f3f8,#26404a)'};
const R=(A,ref,x,y,w,h,fill=F,rd=0)=>A.part(ref,s=>s.rect(x,-y-h,w,h,rd,fill)),mid=(A,ref,y,w,h,f,rd)=>R(A,ref,-w/2,y,w,h,f,rd);
{const A=sheet({w:236,h:268,x:-118,y:-240,k:4}),M=D.mot,T=P.t,b=(x,y,u,v,ref)=>A.balloon(x,-y,u,-v,ref);
 A.line(-112,0,112,0);mid(A,'BS',Y.base,D.base.w,D.base.t,WOOD);for(const q of[1,-1])A.rect(q*80-9,-8,18,8,1,'var(--line)');
 mid(A,'AX',Y.head-D.ax.head,15,D.ax.head,TINT.mt);mid(A,'AX',Y.top,16,D.ax.wash[1],TINT.mt);mid(A,'AX',Y.nut,15,D.ax.nut[1],TINT.mt);mid(A,'HU',Y.hub,32,D.hub.h-5,TINT.o);mid(A,'HU',Y.p1-5,60,5,TINT.o);
 for(const y of[Y.b1,Y.b2])A.hidden(-11,-y,11,-y).hidden(-11,-y-7,11,-y-7);A.hidden(-11,-Y.b1,-11,-Y.b2-7).hidden(11,-Y.b1,11,-Y.b2-7);
 mid(A,'P1',Y.p1,100,T,WOOD);mid(A,'P2',Y.p2,100,T,WOOD);mid(A,'P3',Y.p3,100,T,WOOD);mid(A,'P4',Y.p4,100,T,TINT.ac);R(A,'PT',-7,D.pt.y,14,Y.p1-D.pt.y,'light-dark(#f3c9c4,#5a2420)');
 mid(A,'BB',Y.p1+T,D.bb.w,D.bb.h,F);R(A,'BB',-38,Y.p1+T+10,43,6,TINT.un);R(A,'BB',3,Y.p1+T+10,20.3,6,'light-dark(#f3c9c4,#5a2420)');
 for(const q of[1,-1]){const x=q*D.post.p-2.75;R(A,'PB',x,Y.p1+T,5.5,30,TINT.br);R(A,'PC',x,Y.p2+T,5.5,40,TINT.br);R(A,'PC',x,Y.p2+T+40,5.5,30,TINT.br);R(A,'PD',x,Y.p3+T,5.5,30,TINT.br);
  R(A,'SP',q*S.p-1.5,Y.p2+T,3,S.h,WOOD);R(A,'BT',q*(S.p-1.5-D.bat.t/2)-D.bat.t/2,Y.p2+T+2,D.bat.t,D.bat.h,TINT.bh)}
 mid(A,'M1',Y.p3-M.L,25,M.L,TINT.mt);mid(A,'M1',Y.p3-M.L-M.can,24.4,M.can,TINT.mt);mid(A,'M1',Y.mot,25,M.enc,'var(--line)');mid(A,'IM',Y.p2+T+D.imu.sp,D.imu.w,3,TINT.un);
 A.part('M1',s=>s.rect(-2,-Y.p3-12.5,4,12.5));mid(A,'HB',Y.hb,19,5,TINT.mt);mid(A,'WH',Y.wh,86,6,TINT.o,1);for(const x of[-36,-25.5,0,25.5,36])A.part('WH',s=>s.rect(x-5,-Y.wh,10,4,0,TINT.mt).rect(x-5,-Y.wh-12,10,6,0,TINT.mt).rect(x-3,-Y.wh-16,6,4,0,TINT.mt));
 for(const q of[1,-1])R(A,'GD',q>0?46:-48,Y.p3+T,2,D.gd.h,TINT.bl);for(const x of[-43,0,43])R(A,'LD',x-7,Y.end,14,15,TINT.o);A.part('LD',s=>s.circle(0,-Y.eye,2.7));
 A.center(0,-234,0,14);
 b(90,14,96,38,'BS');b(6,25,40,34,'AX');b(-14,46,-40,46,'HU');b(-24,Y.p1-2,-60,58,'HU');b(5,40,40,50,'PT');b(46,Y.p1+1.5,84,60,'P1');b(-30,Y.p1+6,-84,78,'BB');b(44,82,84,82,'PB');b(46,Y.p2+1.5,84,100,'P2');b(10,Y.p2+10,84,120,'IM');b(-44,125,-84,114,'PC');b(-44.5,155,-84,152,'SP');b(-34,140,-104,133,'BT');b(0,140,84,142,'M1');b(46,Y.p3+1.5,84,162,'P3');b(8,Y.hb+2.5,84,182,'HB');b(-20,Y.wh+3,-84,176,'WH');b(-47,196,-84,198,'GD');b(44,196,84,202,'PD');b(46,Y.p4+1.5,84,222,'P4');b(-45,Y.eye,-84,222,'LD');
 A.dimH(-100,100,18,0,'200').dimH(-50,50,-232,-Y.end-15,'100').dimV(-Y.end,0,-112,-50,'206').dimV(-Y.p1,-Y.top,110,30,'44').dimV(-Y.p3,-Y.p2-3,110,48,'70');$('asm').innerHTML=A.svg('앞에서 본 조립도')}
// 회전대의 단면: 확대한 그림
{const A=sheet({w:150,h:88,x:-75,y:-74,k:6.6}),a=D.ax,r=D.ring,b=(x,y,u,v,ref)=>A.balloon(x,-y,u,-v,ref),H=D.hub;
 mid(A,'BS',Y.base,96,D.base.t,WOOD);for(const q of[1,-1]){const x=(l,w)=>q>0?l:-l-w;R(A,'HU',x(11,5),Y.hub,5,H.h-H.ft,TINT.o);R(A,'HU',x(9,2),Y.b1+7,2,H.ledge,TINT.o);R(A,'HU',x(11,19),Y.p1-H.ft,19,H.ft,TINT.o);R(A,'P1',x(10,38),Y.p1,38,3,WOOD);for(const y of[Y.b1,Y.b2]){R(A,'BR',x(8.8,2.2),y,2.2,7,TINT.mt);R(A,'BR',x(4,2),y,2,7,TINT.mt);A.part('BR',s=>s.circle(q*7.4,-y-3.5,1.9,F))}for(const[y,h]of[[Y.r1,2],[Y.r2,10],[Y.r3,2]])R(A,'SR',x(4.1,1.4),y,1.4,h,TINT.bl)}
 mid(A,'AX',Y.head,8,a.len,TINT.mt);mid(A,'AX',Y.head-a.head,15,a.head,TINT.mt);mid(A,'AX',Y.head,16,a.wash[1],TINT.mt);mid(A,'AX',Y.top,16,a.wash[1],TINT.mt);mid(A,'AX',Y.nut,15,a.nut[1],TINT.mt);mid(A,'HU',Y.lock,15,a.lock[1],TINT.mt);A.center(0,-72,0,10);
 b(40,14,60,26,'BS');b(7,25,34,34,'AX');b(5,42,34,44,'SR');b(10,51,34,54,'BR');b(-10,33,-34,32,'BR');b(-14,44,-34,46,'HU');b(-6,60,-46,54,'HU');b(-40,65.5,-60,68,'P1');
 A.dimV(-Y.b2-7,-Y.b2,-22,-11,'7').dimV(-Y.b2,-Y.b1-7,-22,-6,'10').dimV(-Y.b1-7,-Y.b1,-22,-11,'7').dimV(-Y.p1,-Y.hub,52,30,'34').dimV(-Y.hub,-Y.top,52,16,'10');$('asm2').innerHTML=A.svg('회전대의 단면')}

const pick=mechPick(ALL,'WH');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:satBuild,pick,rate:1,dir:[-.7,.45,1],zoom:1.02});mechFigures('satellite',LIFT,STEPS,satBuild,[-.6,.7,1]);
// 회로 부품의 그림
{const T=mechStudio(COMP.map(c=>({...c,ex:[0,0,0]})),()=>({parts:Object.fromEntries(COMP.map(c=>[c.ref,compArt(c)]))}));if(T)new IntersectionObserver((l,o)=>{if(!l.some(e=>e.isIntersecting))return;o.disconnect();COMP.forEach(c=>{const v=document.querySelector(`canvas[data-pic="${c.ref}"]`);if(v){v.draw=()=>T.pic(v,c.ref);T.pic(v,c.ref)}})},{rootMargin:'400px'}).observe($('plist'))}

// ── 그래프 ── 560×340 그림. 축의 범위와 눈금, 선을 받는다
const plot=(id,{x,y,xt,yt,xn,yn,lines,marks,key})=>{const L=56,T=44,W=484,H=250,X=v=>L+(v-x[0])/(x[1]-x[0])*W,Yy=v=>T+(y[1]-v)/(y[1]-y[0])*H,t=(a,b,s,an='middle',c='var(--soft)',w=400)=>`<text x="${a}" y="${b}" text-anchor="${an}" font-size="14" font-weight="${w}" fill="${c}">${s}</text>`;let kx=L;
  $(id).innerHTML=`<clipPath id="c-${id}"><rect x="${L}" y="${T}" width="${W}" height="${H}"/></clipPath>`+yt.map(v=>`<path d="M${L} ${Yy(v)}h${W}" stroke="var(--line)" stroke-width="${v?1:2}"/>`+t(L-7,Yy(v)+5,mi(v,Number.isInteger(v)?0:1),'end')).join('')+xt.map(v=>`<path d="M${X(v)} ${T+H}v5" stroke="var(--soft)"/>`+t(X(v),T+H+20,mi(v,Number.isInteger(v)?0:1))).join('')+t(L+W,T+H+38,xn,'end')+t(6,16,yn,'start')
   +`<g clip-path="url(#c-${id})">`+lines.map(({p,c,w=2.6,d})=>`<path d="${p.map(([a,b],i)=>(i?'L':'M')+X(a).toFixed(1)+' '+Yy(Math.max(y[0]-(y[1]-y[0]),Math.min(y[1]+(y[1]-y[0]),b))).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${w}"${d?` stroke-dasharray="${d}"`:''}/>`).join('')+(marks?marks(X,Yy,t):'')+'</g>'
   +(key||[]).map(([n,c])=>{const s=`<path d="M${kx} 32h20" stroke="${c}" stroke-width="4"/>`+t(kx+26,37,n,'start');kx+=52+[...n].length*(/[가-힣]/.test(n)?13.5:8);return s}).join('')};
const RED='var(--red)',BLUE='var(--blue)',SOFT='var(--soft)',GREEN='light-dark(#1d9a55,#6fd59b)',every=(l,f,n=5)=>l.filter((_,i)=>i%n===0).map(q=>[q.t,f(q)]);

// ── 각운동량 실험 ──
const ex=()=>{const rpm=+$('er').value,n=+$('en').value,m=+$('em').value/1000,k=condOf({n,tau:m}),z=spin({rpm,k}),ideal=Math.abs(bodyRate(rpm,k))/DEG,a=z.at(.8),lim=Math.max(100,Math.ceil(ideal/100)*100);lab('er',rpm+'rpm');lab('en',n+'개');lab('em',(m*1000).toFixed(1)+'mN·m');
 plot('ev',{x:[0,6],y:[-lim,lim],xt:[0,1,2,3,4,5,6],yt:[-lim,0,lim],xn:'시간 (초)',yn:'몸체의 회전 속도 (°/s)와 휠의 회전수 (rpm ÷ 2)',lines:[{p:every(z.log,q=>q.r/2,1),c:BLUE},{p:every(z.log,q=>q.w,1),c:RED,w:3.2}],key:[['몸체',RED],['휠',BLUE]]});
 $('eO').textContent=`0.8초에 ${mi(a.w)}°/s`;$('eS').textContent=`마찰이 없으면 −(휠의 관성 모멘트 ÷ 전체 관성 모멘트) × 휠의 회전 속도 = ${mi(-ideal)}°/s입니다. ${m?`그 뒤에는 마찰이 1초에 ${(m/(k.I+k.J)/DEG).toFixed(0)}°/s씩 몸체를 느리게 합니다.${z.tau?` 기울기로 계산한 마찰 토크는 ${(z.tau*1000).toFixed(2)}mN·m입니다.`:' 몸체가 빨리 멈춰 마찰을 계산할 구간이 짧습니다.'}`:'3초 뒤에 휠이 멈추면 몸체도 함께 멈춥니다.'}`};
['er','en','em'].forEach(i=>$(i).oninput=ex);ex();
{const row=(r,n)=>{const k=condOf({n}),z=spin({rpm:r,k});return[`${r}rpm`,`${n}개`,(Math.abs(bodyRate(r,k))/DEG).toFixed(0)+'°/s',Math.abs(z.at(.8).w).toFixed(0)+'°/s','','','']};$('rec').innerHTML=[[300,8],[300,4],[300,0]].map(([r,n])=>`<tr>${row(r,n).map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}

// ── 휠의 설계 계산기 ──
const des=()=>{const M=num('mM',.1,20),B=num('mB',50,500)/1000,m=num('mm',5,2000)/1000,r=num('mr',10,200)/1000,n=num('mn',50,8000),tf=num('mf',0,50)/1000,I=M*B*B/6,J=m*r*r,H=J*n*RPM,w=H/(I+J),ac=.012/I;
 $('mO').textContent=`몸체의 최고 회전 속도 ${(w/DEG).toFixed(0)}°/s`;$('mS').textContent=`정육면체로 본 몸체의 관성 모멘트는 ${(I*1e3).toFixed(2)}×10⁻³kg·m², 휠은 ${(J*1e3).toFixed(3)}×10⁻³kg·m²입니다. 휠이 저장하는 각운동량은 ${(H*1000).toFixed(1)}mN·m·s입니다.`;
 $('mC').textContent=tf>0?`마찰 토크 ${(tf*1000).toFixed(1)}mN·m에서 몸체가 계속 돌면 ${(H/tf).toFixed(1)}초 만에 휠이 포화됩니다.${H/tf<4?' 90° 회전에 약 2초가 걸리므로 여유가 작습니다.':''}`:'마찰이 없으면 포화되지 않고 계속 같은 속도로 돕니다.'};
['mM','mB','mm','mr','mn','mf'].forEach(i=>$(i).oninput=des);des();

// ── 포화와 덜어내기 ──
const sat=()=>{const m=+$('sf').value/1000,v=+$('sv').value,k=condOf({tau:m}),T=40,z=slew({target:t=>v*Math.min(t,12),T,k,h:.001}).log,f=z.find(q=>q.sat),off=z.find(q=>q.t>12.5&&Math.abs(q.r)<30);lab('sf',(m*1000).toFixed(1)+'mN·m');lab('sv',v+'°/s');
 plot('sg',{x:[0,T],y:[-1000,200],xt:[0,10,20,30,40],yt:[-900,-600,-300,0],xn:'시간 (초)',yn:'휠의 회전수 (rpm)',lines:[{p:every(z,q=>q.r,20),c:BLUE,w:3}],marks:(X,Y,t)=>`<path d="M${X(12)} ${Y(200)}V${Y(-1000)}" stroke="${SOFT}" stroke-dasharray="5 5"/>`+t(X(12)+8,Y(120),'목표 정지','start')});
 $('sO').textContent=f?`${f.t.toFixed(1)}초에 포화`:'12초 동안 포화되지 않음';$('sS').textContent=`마찰이 휠을 1초에 ${(m/(k.J+MOTOR.n*MOTOR.Jr)/RPM).toFixed(0)}rpm씩 빠르게 합니다. 목표가 멈춘 뒤에는 마찰의 30%인 토크로 휠을 감속합니다. ${off?`${(off.t-12).toFixed(0)}초 뒤에 휠이 거의 멈춥니다.`:'40초가 지나도 휠이 계속 돌고 있습니다.'} 이 토크는 정지 마찰보다 작아 몸체는 움직이지 않습니다.${f?' 포화가 풀리는 720rpm에서 남은 오차를 다시 고치느라 휠이 잠깐 빨라지기도 합니다.':''}`};
['sf','sv'].forEach(i=>$(i).oninput=sat);sat();

// ── 빛 센서 ──
const sun=()=>{const a=+$('la').value,am=+$('lb').value,g=+$('lg').value/100,v=sunRead(a,500,am,[1,1,1,1+g]),e=sunAngle(v),N=['앞','오른쪽','뒤','왼쪽'];lab('la',mi(a)+'°');lab('lb',am+'lux');lab('lg',(g>0?'+':'')+mi(g*100)+'%');
 const t=(x,y,s,an='middle',c='var(--ink)',z=15,w=400)=>`<text x="${x}" y="${y}" text-anchor="${an}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`,cx=190,cy=170,p=(d,r)=>[cx+r*Math.sin(d*DEG),cy+r*Math.cos(d*DEG)],L=p(a,140),E=p(e.a,118);
 $('lv').innerHTML=`<rect x="${cx-68}" y="${cy-68}" width="136" height="136" rx="6" fill="${WOOD}" stroke="var(--ink)" stroke-width="2"/>`+LDR.dir.map((d,i)=>{const[x,y]=p(d,76);return`<circle cx="${x}" cy="${y}" r="9" fill="light-dark(#e9a21b,#e9a21b)" fill-opacity="${(v[i]/1023).toFixed(2)}" stroke="var(--ink)" stroke-width="2"/>`+t(...p(d,46).map((c,j)=>j?c+5:c),N[i],'middle','var(--soft)',13)}).join('')
  +`<path d="M${cx} ${cy}L${E}" stroke="var(--red)" stroke-width="4"/><circle cx="${L[0]}" cy="${L[1]}" r="13" fill="#ffd21f" stroke="var(--ink)" stroke-width="2.5"/>`+t(L[0]+(L[0]>cx+60?-20:20),L[1]+5,'램프',L[0]>cx+60?'end':'start')
  +N.map((n,i)=>{const y=70+i*52,V=v[i]/1023*5;return t(372,y+5,n,'end')+`<rect x="382" y="${y-11}" width="120" height="22" fill="none" stroke="var(--line)"/><rect x="382" y="${y-11}" width="${(V/5*120).toFixed(1)}" height="22" fill="var(--blue)"/>`+t(512,y+5,V.toFixed(2)+'V','start','var(--ink)',14)}).join('')+t(442,36,'센서의 전압','middle','var(--soft)',14);
 const d=wrap(e.a-a);$('lO').textContent=`계산한 방향 ${mi(e.a)}° (오차 ${mi(d)}°)`;$('lS').textContent=`대비는 ${e.c.toFixed(2)}입니다. ${e.c<.15?'0.15보다 작으면 프로그램은 빛의 방향이 불확실하다고 보고 회전하지 않습니다.':Math.abs(d)>4?'센서의 감도 차이나 계산의 가정 때문에 오차가 생겼습니다. 램프를 정면에 두면 좌우의 밝기가 같아져 오차가 작아집니다.':'빛의 방향과 계산값이 거의 같습니다.'}`};
['la','lb','lg'].forEach(i=>$(i).oninput=sun);sun();

// ── 근거 ──
const st=(m,a)=>{const z=slew({target:a,T:14,k:condOf({tau:m})}).log;return{r:z.reduce((s,q)=>Math.max(s,Math.abs(q.r)),0),t:z.find(q=>q.hold)?.t,e:z[z.length-1].a-a,i:z.reduce((s,q)=>Math.max(s,Math.abs(q.i)),0),s:z.some(q=>q.sat)}};
new IntersectionObserver((l,o)=>{if(!l.some(e=>e.isIntersecting))return;o.disconnect();
 $('cmp').innerHTML=[0,.5,1,2,4].map(m=>{const a=st(m/1000,90),b=st(m/1000,180);return`<tr><td>${m.toFixed(1)}mN·m${m===1?' (설계 기준)':''}</td>${[a,b].map(q=>`<td>${q.t?q.t.toFixed(1)+'초':'도달하지 못함'}</td><td>${q.r.toFixed(0)}rpm${q.s?' (포화)':''}</td>`).join('')}</tr>`}).join('')},{rootMargin:'900px'}).observe($('cmp'));
$('bI').innerHTML=BODY.L.map(([n,m,k])=>[n,m,m*k*1e-6]).sort((a,b)=>b[2]-a[2]).map(([n,m,i])=>`<tr><td>${n}</td><td>${m.toFixed(0)}g</td><td>${i.toFixed(3)}</td></tr>`).join('')+`<tr><td><strong>몸체 합계</strong></td><td>${(BODY.m*1000).toFixed(0)}g</td><td>${(BODY.I*1e3).toFixed(2)}</td></tr><tr><td><strong>휠 (볼트 8개)</strong></td><td>${WJ.m.toFixed(0)}g</td><td>${(WJ.J*1e3).toFixed(3)}</td></tr>`;
{const v=D.whl.r/1000*900*RPM;$('wS').textContent=`휠의 가장자리는 900rpm에서 초속 ${v.toFixed(1)}m로 움직이고 운동 에너지는 ${(.5*WJ.J*(900*RPM)**2).toFixed(2)}J입니다. 볼트 하나에 걸리는 원심력은 ${(bolt6/1000*D.whl.pc/1000*(900*RPM)**2).toFixed(1)}N으로 작지만, 풀린 볼트가 튀어 나가지 않게 풀림 방지 너트와 덮개를 함께 씁니다.`;
 const a=st(FRIC,90);$('iS').textContent=`90° 회전하는 동안 모터의 최대 전류는 ${a.i.toFixed(2)}A입니다. 멈춘 모터에 9.6V를 그대로 걸면 ${(PACK.V/(MOTOR.R+PACK.Rx)).toFixed(1)}A가 흐릅니다. 프로그램이 토크를 12mN·m로 제한하므로 브레드보드의 접점에 큰 전류가 흐르지 않습니다. 휠이 멈춘 상태의 소비 전류를 약 0.1A로 보면 1900mAh 전지로 열 시간 넘게 작동합니다.`}
}
