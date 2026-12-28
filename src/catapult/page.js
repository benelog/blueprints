{
drawParts(PARTS,'catapult-parts','나사 3.5×20mm 4개, 3.5×40mm 4개, 3×12mm 1개, 목공풀');
const H=D.H,A=D.arm,all=[...D.stop,...D.latch],rad=q=>q*Math.PI/180,F='var(--panel)',LN='var(--line)';
// ── 부품 도면 ──
const sp=sheet({w:192,h:262,x:-112,y:-112,k:2.4});
sp.cut('SP',2,c=>{c.poly(D.outline.map(([x,y])=>[x,-y])).circle(0,0,4).circle(D.bar[0],-D.bar[1],4);all.forEach(a=>{const[x,y]=D.at(D.arc,a);c.circle(x,-y,4)});c.circle(-60,115,2).circle(30,115,2).circle(D.win[0],-D.win[1],D.win[2])});
sp.cross(0,0,9).cross(D.bar[0],-D.bar[1],7);
all.forEach(a=>{const[x,y]=D.at(D.arc,a),[u,v]=D.at(D.arc+9,a);sp.center(0,0,u,-v).cross(x,-y,6);const[p,q]=D.at(D.arc-14,a);sp.text(p,-q+1.5,a+'°',{w:700})});
sp.cross(-60,115,5).cross(30,115,5);
sp.dimH(-90,60,139,125,'150').dimH(-60,0,103,115).dimH(0,30,103,115).dimV(-92,125,74,60,'217').dimV(0,125,66,52,'125').dimH(0,45,-101,-78).dimV(-77.9,0,37,8,'77.9').dimV(115,125,-98,-60,'10').leader(...(p=>[p[0]*.42,-p[1]*.42])(D.at(D.arc,52)),-6,24,'R78.3').dia(45,-77.9,4,29,-87,'8-Ø8').leader(-60,115,-48,90,'2-Ø4').cross(D.win[0],-D.win[1],23).leader(4,-22,14,8,'창 Ø40');
const xy=all.map(a=>a+'° ('+D.at(D.arc,a).map((v,i)=>(i?v:-v).toFixed(1)).join(', ')+')').join(', ');
const am=sheet({w:268,h:82,x:-38,y:-28,k:3.6});am.rect(-20,-7.5,235,15).circle(0,0,4.25).circle(40,0,3).cross(0,0,11).cross(40,0,10).center(200,-14,200,14).hidden(185,-7.5,185,-7.5).hidden(67,-7.5,67,-10.5).hidden(67,-10.5,87,-10.5).hidden(87,-10.5,87,-7.5).dimH(-20,215,44,7.5).dimH(0,200,33,7.5).dimH(0,40,22,7.5).dimV(-7.5,7.5,-28,-20,'15').dia(0,0,4.25,12,-14,'Ø8.5').dia(40,0,3,50,-14,'Ø6').leader(80,-10.5,92,-15,'패드 자리').dimH(0,77,-20,-10.5).text(214,24,'폭 10',{an:'end'});
const fr=sheet({w:404,h:122,x:-240,y:-14,k:2.7});fr.rect(-220,0,360,20).rect(-220,70,360,20).rect(-220,20,20,50).rect(120,20,20,50).rect(-90,20,150,5).rect(-90,65,150,5).center(0,-6,0,96).dimH(-220,140,100,90).dimV(20,70,-228,-220,'50').dimV(0,90,152,140,'90').dimH(-90,0,38,25).dimH(0,60,38,25).dimV(25,65,86,60,'40').dimH(120,140,-6,0).text(-150,14,'받침대',{w:700}).text(-190,48,'가로대',{an:'start',w:700}).text(-15,62,'옆판의 자리',{w:700});
const cu=sheet({w:120,h:62,x:-24,y:-22,k:4.4});cu.circle(0,0,15).circle(0,0,13).circle(0,0,1.5).cross(0,0,18).dimH(-15,15,27,0,'Ø30').rect(44,-15,15,30).hidden(46,-13,59,-13).hidden(46,13,59,13).hidden(46,-13,46,13).center(40,0,66,0).dimH(44,59,24,15).dimV(-13,13,72,59,'Ø26').leader(1,-1,14,-18,'나사 Ø3');
const rods=sheet({w:150,h:112,x:-20,y:-4,k:3.6});[['회전축, 걸이 봉',56,8],['멈춤대',70,8],['걸쇠 핀',80,8],['고무줄 봉',34,6]].forEach(([n,l,d],i)=>{const y=i*26+4;rods.rect(0,y,l,d).center(-3,y+d/2,l+3,y+d/2).dimH(0,l,y+15,y+d).text(l+7,y+d/2+1.3,n+' Ø'+d,{an:'start',w:700}).text(-8,y+d/2+1.3,i?'1개':'2개',{an:'end'})});
drawSheets($('sheets'),[{ref:'SP',name:'옆판',mat:'합판 5mm',q:2,s:sp,print:1,wide:1,note:'두 장을 겹쳐 함께 뚫습니다. 회전축에서 왼쪽, 위쪽으로 잰 구멍의 좌표: '+xy+'. 창의 중심은 회전축에서 오른쪽으로 4, 위쪽으로 42입니다. 30°, 45°, 60°는 멈춤대, 75°, 90°, 105°는 걸쇠의 구멍입니다.'},{ref:'BM',name:'받침틀 (위에서 본 모습)',mat:'각재 20×20mm',q:1,s:fr,wide:1,note:'옆판은 받침대의 안쪽 면에 붙습니다. 오른쪽이 던지는 방향입니다.'},{ref:'AM',name:'팔',mat:'각재 10×15mm',q:1,s:am,wide:1,note:'구멍은 폭 10mm 방향으로 뚫습니다. 그림의 위쪽 면이 병뚜껑과 패드를 붙이는 앞면입니다.'},{ref:'CP',name:'컵 (병뚜껑)',mat:'페트병 뚜껑',q:1,s:cu,note:'가운데에 3mm 구멍을 뚫습니다. 높이가 다르면 공의 중심 위치가 달라져 발사각이 바뀝니다.'},{ref:'AX',name:'봉',mat:'너도밤나무',q:1,s:rods,note:'양 끝의 모서리를 사포로 둥글게 다듬습니다.'}]);
// ── 조립도 ── y는 바닥이 0, 위로 갈수록 음수
const S=sheet({w:560,h:326,x:-250,y:-300,k:2.3}),pt=(r,th)=>{const[x,y]=D.at(r,th);return[x,-H-y]};
const loc=(be,x,y)=>{const c=Math.cos(be),s=Math.sin(be);return[x*c-y*s,-(H+x*s+y*c)]},poly=(s,be,p,f)=>s.poly(p.map(q=>loc(be,...q)),true,f),b45=rad(45)+D.lead,b105=rad(105)+D.lead,box=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const dash=(be,p)=>p.forEach((q,i)=>S.hidden(...loc(be,...q),...loc(be,...p[(i+1)%p.length])));
S.line(-240,0,160,0).part('BM',s=>s.rect(-220,-20,360,20,0,F)).part('CB',s=>s.rect(-220,-20,20,20,0,LN).rect(120,-20,20,20,0,LN)).part('SP',s=>s.poly(D.outline.map(([x,y])=>[x,-H-y]),true,F));
all.filter(a=>a!==45&&a!==105).forEach(a=>S.circle(...pt(D.arc,a),4));S.circle(D.win[0],-H-D.win[1],D.win[2]);
dash(b105,box(-7.5,-20,7.5,215));dash(b105,box(7.5,185,22.5,215));{const p=pt(D.Rb,105);S.raw(`<circle cx="${(p[0]+250)*2.3}" cy="${(p[1]+300)*2.3}" r="46" fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="7 5"/>`)}
S.part('AM',s=>poly(s,b45,box(-7.5,-20,7.5,215),LN)).part('CP',s=>poly(s,b45,box(7.5,185,22.5,215),F)).part('PD',s=>poly(s,b45,box(7.5,67,10.5,87),'var(--ink)')).part('BL',s=>s.circle(...pt(D.Rb,45),20));
const pg=loc(b45,0,40),gb=[45,-H-77.9];S.part('RB',s=>s.line(pg[0]-2,pg[1]-3.4,gb[0]-2.6,gb[1]-4).line(pg[0]+2,pg[1]+3.4,gb[0]+2.6,gb[1]+4)).part('PG',s=>s.circle(...pg,3,F)).part('GB',s=>s.circle(...gb,4,F)).part('AX',s=>s.circle(0,-H,4,F)).part('SB',s=>s.circle(...pt(D.arc,45),4,'var(--red)')).part('LP',s=>s.circle(...pt(D.arc,105),4,'var(--red)'));
S.cross(0,-H,10).balloon(-190,-14,-234,-46,'BM').balloon(130,-10,146,-46,'CB').balloon(30,-60,84,-84,'SP').balloon(...loc(b45,0,150),-190,-196,'AM').balloon(...loc(b45,15,200),-186,-262,'CP').balloon(...pt(D.Rb,45),-128,-290,'BL').balloon(...loc(b45,9,82),-90,-240,'PD').balloon(...pt(D.arc,45),-52,-246,'SB').balloon(...pg,-8,-240,'PG').balloon(...[(pg[0]+gb[0])/2,(pg[1]+gb[1])/2],26,-240,'RB').balloon(...gb,80,-226,'GB').balloon(0,-H,84,-150,'AX').balloon(...pt(D.arc,105),-120,-62,'LP').dimV(-H,0,112,8,'125').dimH(-220,140,12,0).text(-20,21,'옆모습 (오른쪽이 던지는 방향)',{w:700});
// 회전축을 지나는 단면. 가로는 z
const zx=236,B=(ref,z0,y0,z1,y1,f=F)=>S.part(ref,s=>s.rect(zx+z0,-y1,z1-z0,y1-y0,0,f)),two=(ref,a,y0,b,y1,f)=>{B(ref,a,y0,b,y1,f);B(ref,-b,y0,-a,y1,f)};
S.line(zx-62,0,zx+62,0);two('BM',25,0,45,20);two('SP',20,0,25,217);B('AM',-5,105,5,281,LN);B('AX',-28,121,28,129);B('PG',-17,162,17,168);two('SL',5.2,119,19.8,131);B('AM',-5,117,5,133,LN);two('RB',7.5,165,10.5,203,'var(--red)');two('RB',12.5,165,15.5,203,'var(--red)');B('GB',-28,199,28,207);
S.dimH(zx-20,zx+20,-52,-100,'40').dimH(zx-45,zx+45,12,0,'90').balloon(zx+12,-125,zx+58,-125,'SL').balloon(zx+14,-184,zx+58,-172,'RB').balloon(zx-24,-125,zx-54,-140,'AX').balloon(zx-15,-165,zx-54,-184,'PG').balloon(zx-22,-60,zx-54,-60,'SP').balloon(zx+26,-203,zx+58,-218,'GB').text(zx,21,'회전축의 단면 (팔을 세운 상태)',{w:700});
$('asm').innerHTML=S.svg('투석기 조립도');
const pick=mechPick(PARTS,'AM'),DIR=[-.6,.5,1];
mechView($('v3'),{parts:PARTS,steps:STEPS,build:catBuild,pick,rate:1,dir:DIR});mechFigures('catapult',PARTS,STEPS,catBuild,DIR);
if(window.THREE)$('slow').textContent=Math.round(catBuild().slow);
// ── 첫 화면 ──
const K=.68,OX=205,OY=250,M=152,TX=92,TY=440,ink='#17160f',X=x=>(TX+x*M).toFixed(1),Y=y=>(TY-y*M).toFixed(1);let kind='pp',R=null,run=0;
const txt=(x,y,s,z,w=700,an='middle')=>`<text x="${x}" y="${y}" text-anchor="${an}" font-size="${z}" font-weight="${w}" fill="var(--onsign)">${s}</text>`;
// th: 팔의 각도, fly: 궤적의 위치(-1이면 컵 위), pin: 걸쇠가 끼워져 있으면 1
const hero=(th,fly,pin)=>{const a=+$('sa').value,b=+$('sb').value,be=rad(th)+D.lead,L=(x,y)=>{const c=Math.cos(be),s=Math.sin(be);return[(x*c-y*s).toFixed(1),(-(H+x*s+y*c)).toFixed(1)].join(' ')},q=(x0,y0,x1,y1,f)=>`<path d="M${L(x0,y0)}L${L(x1,y0)}L${L(x1,y1)}L${L(x0,y1)}z" fill="${f}"/>`,at=(r,t)=>{const[x,y]=D.at(r,t);return`cx="${x.toFixed(1)}" cy="${(-H-y).toFixed(1)}"`},ln=bandLen(th);
 const mini=`<path d="M${X(-.22)} ${Y(.01)}H${X(.14)}M${X(-.07)} ${Y(0)}L${X(0)} ${Y(.125)}L${X(.05)} ${Y(0)}" stroke="#8c6a42" stroke-width="5" fill="none"/><path d="M${X(0)} ${Y(.125)}L${X(-.2*Math.sin(be))} ${Y(.125+.2*Math.cos(be))}" stroke="#c98a2d" stroke-width="5" stroke-linecap="round"/>`;
 const path=r=>'M'+r.P.filter((_,i)=>i%6===0||i===r.P.length-1).map(p=>X(p[0])+' '+Y(p[1])).join('L'),bp=fly>=0?R.P[fly]:null;
 $('hs').innerHTML=`<path d="M20 ${OY}H420" stroke="${ink}" stroke-width="3"/><g transform="translate(${OX} ${OY}) scale(${K})"><rect x="-220" y="-20" width="360" height="20" fill="#8c6a42"/><path d="M${D.outline.map(([x,y])=>x+' '+(-H-y)).join('L')}z" fill="#e3c794"/><circle cx="${D.win[0]}" cy="${-H-D.win[1]}" r="${D.win[2]}" fill="var(--sign)"/>`
 +all.map(t=>`<circle ${at(D.arc,t)} r="5" fill="${ink}" opacity=".45"/>`).join('')+q(-7.5,-20,7.5,215,'#a86a1c')+q(7.5,185,22.5,215,'#2c6fbb')+q(7.5,67,10.5,87,ink)
 +`<path d="M${L(0,40)}L45 ${-H-77.9}" stroke="#c8201c" stroke-width="${(9*Math.sqrt(85/ln)).toFixed(1)}" stroke-linecap="round"/><circle cx="45" cy="${-H-77.9}" r="6" fill="#fff6d6"/><circle cx="0" cy="${-H}" r="7" fill="#fff6d6"/><circle ${at(D.arc,a)} r="8" fill="#c8201c"/><circle ${at(D.arc,b)} r="8" fill="${pin?'#1550a8':'none'}" stroke="#1550a8" stroke-width="3"/>`
 +(bp?(bp[0]<.42&&bp[1]<.4?`<circle cx="${bp[0]*1e3}" cy="${-bp[1]*1e3}" r="20" fill="#fff"/>`:''):`<circle ${at(D.Rb,th)} r="20" fill="#fff" stroke="${ink}" stroke-width="2"/>`)+`</g>`
 +[['사거리',R.x.toFixed(1)+'m'],['발사 속도',R.v.toFixed(1)+'m/s'],['공의 에너지',R.ke.toFixed(2)+'J']].map(([s,v],i)=>txt(590,40+i*66,s,18)+txt(590,70+i*66,v,28)).join('')
 +`<path d="M20 ${TY}H690" stroke="var(--onsign)" stroke-width="2.5"/>`+[0,1,2,3].map(v=>`<path d="M${X(v)} ${TY}v8" stroke="var(--onsign)" stroke-width="2.5"/>`+txt(X(v),TY+26,v+(v===3?'m':''),17,400)).join('')
 +D.stop.filter(t=>t!==a).map(t=>`<path d="${path(throwBall({a:t,b,m:BALLS[kind].m,cd:BALLS[kind].cd}))}" fill="none" stroke="var(--onsign)" stroke-width="2" stroke-dasharray="3 7" opacity=".55"/>`).join('')+mini
 +`<path d="${path(R)}" fill="none" stroke="#c8201c" stroke-width="4"/><circle cx="${X(bp?bp[0]:R.x)}" cy="${Y(bp?bp[1]:.02)}" r="${bp?8:6}" fill="${bp?'#fff':'#c8201c'}" stroke="${ink}" stroke-width="2"/>`};
const reset=()=>{cancelAnimationFrame(run);run=0;$('go').textContent='발사';const a=+$('sa').value,b=+$('sb').value,B=BALLS[kind];R=throwBall({a,b,m:B.m,cd:B.cd});hero(b,-1,1);$('an').textContent=a+'°';$('bn').textContent=b+'°';document.querySelectorAll('[data-ball]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.ball===kind));
 $('say').textContent=`고무줄이 팔에 하는 일은 ${R.E.toFixed(2)}J입니다. ${B.n}은 바닥에서 최고 ${R.top.toFixed(1)}m까지 올라가 회전축에서 ${R.x.toFixed(1)}m 앞에 떨어집니다. 점선은 다른 구멍에 멈춤대를 끼웠을 때의 궤적입니다.`};
$('sa').oninput=$('sb').oninput=reset;document.querySelectorAll('[data-ball]').forEach(e=>e.onclick=()=>{kind=e.dataset.ball;reset()});reset();
$('go').onclick=()=>{if(run)return reset();const a=+$('sa').value,b=+$('sb').value,t0=performance.now();$('go').textContent='다시 장전';const f=n=>{const t=(n-t0)/1000,u=t/.3;if(u<1){hero(b-(b-a)*u*u,-1,0);run=requestAnimationFrame(f);return}const i=Math.min(R.P.length-1,Math.floor((t-.3)*.6/R.dt));hero(a,i,0);run=i<R.P.length-1?requestAnimationFrame(f):1};run=requestAnimationFrame(f)};
const s0=throwBall();$('f1').textContent='약 '+s0.x.toFixed(1)+'m';$('f2').textContent='약 '+s0.v.toFixed(1)+'m/s';$('f3').textContent='약 '+s0.E.toFixed(2)+'J';
$('tb').innerHTML=`<thead><tr><th>걸쇠 구멍</th>${D.stop.map(a=>`<th>발사각 ${a}°</th>`).join('')}</tr></thead><tbody>${D.latch.map(b=>`<tr><td><b>${b}°</b></td>${D.stop.map(a=>{const r=throwBall({a,b});return`<td>${r.x.toFixed(1)}m (${r.v.toFixed(1)}m/s)</td>`}).join('')}</tr>`).join('')}</tbody>`;
// ── 계산기 ──
const calc=()=>{const v=(i,a,b)=>Math.min(b,Math.max(a,+$(i).value||0)),q=throwBall({a:v('cA',30,60),b:v('cB',65,105),n:Math.round(v('cN',1,4)),f2:v('cF',.3,6),m:v('cM',1,6),armM:v('cW',3,100)});
 $('oX').textContent=q.K<=0?'공이 날아가지 못합니다':`사거리 ${q.x.toFixed(1)}m`;$('oS').textContent=`고무줄이 한 일 ${q.E.toFixed(2)}J, 각속도 ${q.w.toFixed(0)}rad/s, 발사 속도 ${q.v.toFixed(1)}m/s, 공의 운동 에너지 ${q.ke.toFixed(3)}J.`;
 const L=[['공의 운동',q.ke,'#1550a8'],['팔과 컵의 운동',Math.max(0,q.K-q.ke),'#e9a21b'],['들어 올린 일',Math.min(q.lift,q.E*.8),'#1f7a86'],['발열과 마찰',q.E*.2,'#c8201c']],s=L.reduce((a,b)=>a+b[1],0)||1;let x=10;
 $('oE').innerHTML=L.map(([n,e,c])=>{const w=e/s*500,o=`<rect x="${x}" y="12" width="${w}" height="38" fill="${c}"/>`;x+=w;return o}).join('')+L.map(([n,e,c],i)=>`<rect x="${10+i%2*250}" y="${72+(i>>1)*36}" width="16" height="16" fill="${c}"/><text x="${32+i%2*250}" y="${86+(i>>1)*36}" font-size="17" fill="var(--ink)">${n} ${Math.round(e/s*100)}%</text>`).join('')};
['cA','cB','cN','cF','cM','cW'].forEach(i=>$(i).oninput=calc);calc();
}
