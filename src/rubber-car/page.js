{
drawParts(PARTS,'rubber-car-parts','골판지 5mm A3 2장, 목공풀, 글루, 양초');
const r=D.rail,N=D.anchor,M0=D.mass().all;
// ── 부품 도면 ──
const rl=sheet({w:270,h:92,x:-62,y:-84,k:3.6});
rl.cut('RL',4,c=>c.rect(r.x0,-r.y1,210,35,1).circle(0,-D.ry,3).circle(D.base,-D.fy,3).circle(N.x,-N.y,2.5)).cross(0,-D.ry,7).cross(D.base,-D.fy,7).cross(N.x,-N.y,6);
rl.dimH(r.x0,r.x1,2,-25).dimH(0,D.base,-9,-25).dimH(r.x0,0,-70,-60).dimH(0,N.x,-70,-60).dimV(-r.y1,-r.y0,-44,-30,'35').dimV(-r.y1,-D.ry,-36,-30,'10').dimV(-D.fy,-r.y0,190,180,'10').dimV(-r.y1,-N.y,116,100,'7').dia(0,-D.ry,3,14,-36,'2-Ø6').dia(N.x,-N.y,2.5,82,-40,'Ø5').leader(146,-60,154,-76,'골심 방향 ↔︎, 두 겹');
const wh=(ref,d,m)=>{const s=sheet({w:d+66,h:d+34,x:-d/2-8,y:-d/2-12,k:d>80?3.4:4}),q=d/2;s.cut(ref,4,c=>c.circle(0,0,q).circle(0,0,2.5)).cross(0,0,q+4).circle(0,-m,4).leader(4,-m,11,-m+11,'표시점').dia(0,0,2.5,12,14,'Ø5').rect(q+18,-q,10,d).line(q+23,-q,q+23,q).hidden(q+18,-2.5,q+28,-2.5).hidden(q+18,2.5,q+28,2.5).dimH(q+18,q+28,q+11,q).dimV(-q,q,q+42,q+28,'Ø'+d).text(0,q+16,'앞면과 단면',{w:700});return s};
const wr=wh('WR',D.wheelR.d,37),wf=wh('WF',D.wheelF.d,25);
const cb=sheet({w:100,h:52,x:-16,y:-8,k:4.4});cb.rect(0,0,50,30).rect(62,0,10,30).line(67,0,67,30).dimH(0,50,40,30).dimV(0,30,-7,0).dimH(62,72,40,30);
const bp=sheet({w:150,h:98,x:-20,y:-10,k:3.4});bp.rect(0,0,115,70).center(-5,35,120,35).dimH(0,115,81,70).dimV(0,70,-10,0).text(86,22,'골심 방향 ↔︎');[27.6,42.4].forEach(y=>bp.hidden(5,y-7.25,55,y-7.25).hidden(5,y+7.25,55,y+7.25));bp.hidden(5,20.35,5,49.65).hidden(55,20.35,55,49.65).leader(50,46,66,60,'건전지 자리');
const ar=sheet({w:150,h:62,x:-68,y:-22,k:3.6});ar.rect(-56,-2.5,112,5).center(-60,0,60,0).rect(D.pin.z-.6,-8.5,1.2,11).dimH(-56,56,28,2.5).dimH(D.pin.z,0,12,2.5).dimV(-8.5,-2.5,-26,-15,'6').dimV(-2.5,2.5,66,56,'Ø5').leader(-13.4,-6,0,-14,'핀 Ø1.2, 길이 11').center(0,-6,0,14);
const sm=sheet({w:120,h:66,x:-22,y:-20,k:4.6});sm.circle(0,0,15).circle(0,0,2.5).cross(0,0,18).dimH(-15,15,27,0,'Ø30').dia(0,0,2.5,14,-14,'Ø5').rect(44,-3,14,6).hidden(44,-2.8,58,-2.8).hidden(44,2.8,58,2.8).center(40,0,62,0).dimH(44,58,14,3).dimV(-3,3,72,58,'Ø6').text(51,-14,'빨대 베어링',{w:700}).text(0,38,'허브 보강판 (두께 5)',{w:700});
const rd=sheet({w:150,h:52,x:-68,y:-14,k:3.6});rd.rect(-56,-2.5,112,5).center(-60,0,60,0).dimH(-56,56,12,2.5).dimV(-2.5,2.5,66,56,'Ø5').rect(-38,21,76,5).center(-42,23.5,42,23.5).dimH(-38,38,33,26).text(-62,-7,'앞 축',{an:'start',w:700}).text(-62,18,'걸이 봉',{an:'start',w:700});
drawSheets($('sheets'),[{ref:'RL',name:'옆판',mat:'골판지 5mm 두 겹',q:2,s:rl,print:1,wide:1,note:'완성된 옆판 두 개를 겹쳐 함께 뚫습니다. 왼쪽이 뒤, 오른쪽이 앞입니다. 축 간격 160mm가 가장 중요한 치수입니다. DXF의 수량은 겹치기 전의 골판지 장수입니다.'},{ref:'WR',name:'뒷바퀴',mat:'골판지 5mm 두 겹',q:2,s:wr,print:1,note:'타이어 고무밴드 1mm를 씌우면 지름이 100mm가 됩니다. 표시점은 절단하지 않으므로 DXF에 없습니다.'},{ref:'WF',name:'앞바퀴',mat:'골판지 5mm 두 겹',q:2,s:wf,print:1,note:'원의 중심과 구멍의 중심이 어긋나면 차가 위아래로 흔들립니다. 중심 구멍을 먼저 뚫고 원을 자릅니다. 표시점은 절단하지 않으므로 DXF에 없습니다.'},{ref:'AR',name:'뒤 축과 걸이 핀',mat:'너도밤나무 봉, 철사',q:1,s:ar,note:'핀 구멍은 축의 중심을 지나야 합니다. V홈을 낸 나무토막에 봉을 올려 뚫으면 날이 옆으로 밀리지 않습니다.'},{ref:'AF',name:'앞 축과 걸이 봉',mat:'너도밤나무 봉',q:1,s:rd},{ref:'CB',name:'가로대',mat:'골판지 5mm 두 겹',q:2,s:cb},{ref:'BP',name:'바닥판',mat:'골판지 5mm 한 겹',q:1,s:bp},{ref:'HB',name:'허브 보강판과 빨대 베어링',mat:'각각 4개',q:1,s:sm}]);
// ── 조립도 ──
const A=sheet({w:612,h:206,x:-78,y:-142,k:2.15}),F='var(--panel)',LN='var(--line)';
A.line(-70,0,215,0);
A.part('WR',s=>s.circle(0,-50,49)).part('TR',s=>s.circle(0,-50,50)).part('WF',s=>s.circle(160,-35,35)).part('RL',s=>s.rect(r.x0,-r.y1,210,35,0,F)).part('BP',s=>s.rect(5,-25,115,5,0,F)).part('CB',s=>D.cross.x.forEach(x=>s.rect(x-5,-57,10,30,0,LN))).part('BT',s=>s.rect(10,-39.5,50,14.5,1,LN)).part('BU',s=>s.circle(0,-50,3).circle(160,-35,3)).part('AR',s=>s.circle(0,-50,2.5,LN)).part('AF',s=>s.circle(160,-35,2.5,LN)).part('PN',s=>s.rect(-.6,-58.5,1.2,6)).part('HR',s=>s.circle(97,-53,2.5,LN)).part('RB',s=>s.line(0,-53.3,97,-55.9).line(0,-53.3,97,-50.1));
A.cross(0,-50,9).cross(160,-35,8).balloon(-32,-82,-60,-108,'WR').balloon(-49,-40,-66,-14,'TR').balloon(0,-57,-18,-118,'PN').balloon(-1,-50,-66,-64,'AR').balloon(45,-54.5,40,-104,'RB').balloon(97,-53,84,-104,'HR').balloon(125,-52,122,-104,'CB').balloon(150,-57,160,-104,'RL').balloon(162,-35,204,-70,'AF').balloon(188,-20,208,-28,'WF').balloon(30,-32,26,20,'BT').balloon(90,-22.5,88,20,'BP').dimH(0,160,42,-20).dimV(-100,0,-54,0,'100').text(66,58,'옆모습 (앞쪽 옆판과 바퀴 생략, 오른쪽이 앞)',{w:700});
// 위에서 본 모습: 가로는 x, 세로는 z
const ox=318,Z=v=>v-46,b2=(ref,x0,z0,x1,z1,f=F)=>A.part(ref,s=>s.rect(ox+x0,Z(z0),x1-x0,z1-z0,0,f)),both=(ref,x0,a,x1,b,f)=>{b2(ref,x0,a,x1,b,f);b2(ref,x0,-b,x1,-a,f)};
b2('BP',5,-35,120,35);both('RL',-30,25,180,35,LN);b2('CB',-30,-25,-20,25,LN);b2('CB',120,-25,130,25,LN);both('BT',10,.2,60,14.7);
both('TR',-50,38,50,48);both('WF',125,38,195,48);both('HB',-15,48,15,53);both('HB',145,48,175,53);b2('AR',-2.5,-56,2.5,56,LN);b2('AF',157.5,-56,162.5,56,LN);both('BU',-3,23,3,37);both('BU',157,23,163,37);b2('HR',94.5,-38,99.5,38,LN);
A.part('RB',s=>s.line(ox,Z(D.pin.z-1.5),ox+97,Z(-1)).line(ox,Z(D.pin.z+1.5),ox+97,Z(1))).part('PN',s=>s.circle(ox,Z(D.pin.z),1.4));
A.dimV(Z(-56),Z(56),ox-66,ox,'112').dimV(Z(-25),Z(25),ox+206,ox+180,'50').dimV(Z(D.pin.z),Z(0),ox-38,ox-2,'14').center(ox-34,Z(0),ox+205,Z(0)).balloon(ox+15,Z(51),ox+34,Z(74),'HB').balloon(ox+163,Z(30),ox+176,Z(74),'BU').balloon(ox+97,Z(-37),ox+104,Z(-72),'HR').balloon(ox+50,Z(-30),ox+62,Z(-72),'RL').balloon(ox+50,Z(-7),ox+78,Z(-60),'BT').balloon(ox,Z(D.pin.z),ox+22,Z(-72),'PN').balloon(ox-1,Z(10),ox-52,Z(74),'AR').text(ox+80,58,'위에서 본 모습 (오른쪽이 앞)',{w:700});
$('asm').innerHTML=A.svg('고무줄 자동차 조립도');
const pick=mechPick(PARTS,'RB'),DIR=[-.45,1.15,.85];
mechView($('v3'),{parts:PARTS,steps:STEPS,build:carBuild,pick,rate:1,dir:DIR});mechFigures('rubber-car',PARTS,STEPS,carBuild,DIR);
// ── 첫 화면 ──
const K=1.6,ink='#17160f',GX=62,GW=610,GY=424,GH=120,XM=7,VM=2,fx=x=>GX+x/XM*GW,fy=v=>GY-v/VM*GH,OX=150,OY=246;let R=null,sim=0,t0=0;
// i는 주행 기록의 위치. 0은 출발 전
const hero=i=>{const n=+$('turn').value,d=+$('dia').value,p=R.P[i],ph=p[3]||0,left=Math.max(0,n*TAU-ph),on=ph<n*TAU,ry=d/2,tilt=Math.atan2(ry-D.ry,D.base),deg=q=>q*180/Math.PI;
 const w=(x,y,q,a,m)=>`<g transform="translate(${x} ${-y}) rotate(${deg(a)})"><circle r="${q}" fill="${m?'#2a2925':'#a97a3f'}"/><circle r="${q-1.6}" fill="#c99a5b"/><circle cy="${-q*.72}" r="4.5" fill="#1550a8"/><circle r="15" fill="#e0bd85"/></g>`;
 // 차체는 뒤 축을 중심으로 기운다
 const X=(x,y)=>{const u=x,v=y-D.ry,c=Math.cos(tilt),s=Math.sin(tilt);return`${(u*c+v*s).toFixed(1)} ${(-(ry+v*c-u*s)).toFixed(1)}`},box=(a,b,c,e,f)=>`<path d="M${X(a,b)}L${X(c,b)}L${X(c,e)}L${X(a,e)}z" fill="${f}"/>`;
 const back=-ph,pin=left?-left:Math.min(1.57,ph-n*TAU),ox=-(p[0]*1000)%100;
 $('hs').innerHTML=`<path d="M20 ${OY}H680" stroke="${ink}" stroke-width="3"/><g transform="translate(${OX} ${OY}) scale(${K})">`+Array.from({length:8},(_,k)=>{const q=ox+k*100-80;return q>-82&&q<330?`<path d="M${q} 1.5v8" stroke="${ink}" stroke-width="2.5"/>`:''}).join('')
 +w(D.base*Math.cos(tilt),35,35,ph*ry/35,0)+box(-30,25,180,60,'#e3c794')+box(5,20,120,25,'#b98849')+box(-30,27,-20,57,'#b98849')+box(120,27,130,57,'#b98849')+box(10,25,60,39.5,'#22211a')+box(48,25,60,39.5,'#d9801c')
 +w(0,ry,ry,ph,1)+`<circle cy="${-ry}" r="${3+left/TAU*.9}" fill="#c8201c"/><circle cy="${-ry}" r="2.6" fill="#fff6d6"/><path d="M0 ${-ry}l${(Math.sin(pin)*8.5).toFixed(1)} ${(-Math.cos(pin)*8.5).toFixed(1)}" stroke="${ink}" stroke-width="1.6"/>`
 +(on?`<path d="M0 ${-ry-3-left/TAU*.9}L${X(97,55.5)}" stroke="#c8201c" stroke-width="${(3.4-left/TAU*.35).toFixed(1)}"/>`:`<path d="M${X(97,53)}C${X(80,44)} ${X(76,41)} ${X(60,41)}L${X(16,41)}" stroke="#c8201c" stroke-width="3.4" fill="none"/>`)+`<circle cx="${X(97,53).split(' ')[0]}" cy="${X(97,53).split(' ')[1]}" r="3" fill="#fff6d6" stroke="${ink}"/></g>`
 +[['거리',R.x.toFixed(1)+'m'],['최고 속도',R.vmax.toFixed(1)+'m/s'],['출발 구동력',R.drive0.toFixed(2)+'N']].map(([a,b],k)=>`<text x="596" y="${42+k*66}" text-anchor="middle" font-size="18" font-weight="700" fill="var(--onsign)">${a}</text><text x="596" y="${72+k*66}" text-anchor="middle" font-size="28" font-weight="700" fill="var(--onsign)">${b}</text>`).join('')
 +`<g fill="none" stroke="var(--onsign)" stroke-width="1.5"><path d="M${GX} ${GY-GH-8}V${GY}H${GX+GW}" stroke-width="2.5"/>${[1,2].map(v=>`<path d="M${GX} ${fy(v)}H${GX+GW}" opacity=".3"/>`).join('')}</g><path d="M${fx(0)} ${GY}L${R.P.map(q=>fx(q[0]).toFixed(1)+' '+fy(q[1]).toFixed(1)).join('L')}L${fx(R.x)} ${GY}z" fill="#c8201c" fill-opacity=".28" stroke="#c8201c" stroke-width="4" stroke-linejoin="round"/>`
 +(R.xr?`<path d="M${fx(R.xr)} ${GY}V${fy(VM)}" stroke="var(--onsign)" stroke-width="2" stroke-dasharray="6 5"/><text x="${fx(R.xr)+8}" y="${fy(VM)+14}" font-size="17" font-weight="700" fill="var(--onsign)">고무줄이 빠지는 지점 ${R.xr.toFixed(1)}m</text>`:'')
 +[0,1,2,3,4,5,6,7].map(v=>`<text x="${fx(v)}" y="${GY+23}" text-anchor="middle" font-size="17" fill="var(--onsign)">${v}${v===7?'m':''}</text>`).join('')+[1,2].map(v=>`<text x="${GX-8}" y="${fy(v)+6}" text-anchor="end" font-size="17" fill="var(--onsign)">${v}</text>`).join('')+`<text x="${GX-8}" y="${GY-GH-16}" text-anchor="middle" font-size="16" fill="var(--onsign)">속도 m/s</text><circle cx="${fx(p[0])}" cy="${fy(p[1])}" r="8" fill="${ink}"/>`};
const reset=()=>{cancelAnimationFrame(sim);sim=0;$('go').textContent='출발';const n=+$('turn').value,d=+$('dia').value;R=runCar({n,d});hero(0);$('tn').textContent=n+'바퀴';$('dn').textContent=d+'mm';
 $('say').textContent=`저장한 에너지는 ${R.E.toFixed(2)}J, 고무줄이 당기는 힘은 최대 ${R.F0.toFixed(1)}N입니다. `+(R.xr?`${R.xr.toFixed(1)}m까지 고무줄로 가속하고, 나머지 ${(R.x-R.xr).toFixed(1)}m는 관성으로 굴러갑니다.`:'고무줄이 다 풀리기 전에 저항력이 구동력보다 커져 멈춥니다.')+(R.slip>.01?' 출발할 때 뒷바퀴가 미끄러집니다.':'')};
$('turn').oninput=$('dia').oninput=reset;reset();
$('go').onclick=()=>{if(sim)return reset();t0=performance.now();$('go').textContent='처음으로';let i=0;const f=n=>{const t=(n-t0)/1000;while(i<R.P.length-1&&(R.P[i+1][2]||0)<=t)i++;hero(i);sim=i<R.P.length-1?requestAnimationFrame(f):1};sim=requestAnimationFrame(f)};
const b5=runCar();$('f1').textContent='약 '+b5.x.toFixed(1)+'m';$('f2').textContent='약 '+b5.vmax.toFixed(1)+'m/s';$('f3').textContent='약 '+Math.round(M0)+'g';$('cM').value=Math.round(M0);
// ── 계산기 ──
const calc=()=>{const v=(i,a,b)=>Math.min(b,Math.max(a,+$(i).value||0)),q=runCar({n:v('cN',.5,6),d:v("cD",70,140),f2:v('cF',.2,10),m:v('cM',30,1000),mub:v('cB',0,.8),mut:v('cT',.05,1.5)});
 $('oX').textContent=q.x<.02?'출발하지 못합니다':`주행 거리 ${q.x.toFixed(1)}m`;$('oS').textContent=`저장한 에너지 ${q.E.toFixed(2)}J, 출발 구동력 ${q.drive0.toFixed(2)}N, 미끄러짐 한계 ${q.grip.toFixed(2)}N, 최고 속도 ${q.vmax.toFixed(1)}m/s.`+(q.slip>.01?' 뒷바퀴가 미끄러져 에너지를 잃습니다.':'');
 const L=[['축의 마찰',q.use.bear,'#c8201c'],['구름 저항',q.use.roll,'#1f7a86'],['공기 저항',q.use.air,'#8db8ff'],['고무의 열',q.heat,'#e9a21b'],['미끄러짐',q.use.slip,'#7a5cc0']],s=L.reduce((a,b)=>a+b[1],0)||1;let x=10;
 $('oE').innerHTML=L.map(([n,e,c])=>{const w=e/s*500,o=`<rect x="${x}" y="12" width="${w}" height="38" fill="${c}"/>`;x+=w;return o}).join('')+L.map(([n,e,c],i)=>`<rect x="${10+i%3*170}" y="${72+(i/3|0)*36}" width="16" height="16" fill="${c}"/><text x="${32+i%3*170}" y="${86+(i/3|0)*36}" font-size="17" fill="var(--ink)">${n} ${Math.round(e/s*100)}%</text>`).join('')};
['cN','cD','cF','cM','cB','cT'].forEach(i=>$(i).oninput=calc);calc();
}
