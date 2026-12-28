{
drawParts(PARTS,'gear-winch-parts','M3×6 고정 나사 8개');
// ── 부품 도면 ──
const P=D.plate,G=(s,x,y,z,ref)=>{const p=gearPoints(D.m,z).map(([a,b])=>[x+a,y-b]);s.poly(p).pitch(x,y,D.m*z/2).cross(x,y,D.m*z/2+6);return s};
const plateS=sheet({w:206,h:200,x:-104,y:-66,k:3});
const frame=c=>{c.rect(P.x0,-P.y1,P.x1-P.x0,P.y1-P.y0,6);D.axes.forEach(([x,y])=>c.circle(x,-y,D.hole/2));D.spacer.forEach(([x,y])=>c.circle(x,-y,2.25));[-55,15].forEach(x=>c.circle(x,-P.y0-9,2));return c};
plateS.cut('PF',1,c=>frame(c).circle(D.pawl[0],-D.pawl[1],2.25)).cut('PB',1,frame,false);D.axes.forEach(([x,y])=>plateS.cross(x,-y,9));D.spacer.forEach(([x,y])=>plateS.cross(x,-y,6));plateS.cross(D.pawl[0],-D.pawl[1],6);
[-55,15].forEach(x=>plateS.cross(x,-P.y0-9,5));
plateS.dimH(P.x0,P.x1,120,103).dimV(-P.y1,-P.y0,-92,-70).dimH(-48,0,22,4).dimH(0,48,22,4).dimV(0,-P.y0,86,51).dimV(-38,0,-80,-24,'38').dimH(-24,24,-56,-41).dia(0,0,D.hole/2,12,-16,'3-Ø6.3').dia(24,-38,2.25,34,-60,'2-Ø4.5').leader(47,-35,60,-22,'Ø4.5, 앞판만').dimH(-55,15,82,92).leader(16.5,92.7,30,82,'2-Ø4');
const g1=sheet({w:92,h:52,x:-24,y:-24,k:5});G(g1,0,0,12);g1.circle(0,0,3.15).rect(36,-14,10,28).rect(46,-8,8,16).hidden(36,-3.15,54,-3.15).hidden(36,3.15,54,3.15).center(32,0,60,0).dimH(36,46,20,14).dimH(46,54,20,8).dimV(-14,14,33,36,'Ø28').dimV(-8,8,61,54,'Ø16').dia(0,0,3.15,10,-20,'Ø6.3');
const g2=sheet({w:146,h:104,x:-48,y:-48,k:3.6});G(g2,0,0,36);G(g2,0,0,12);g2.circle(0,0,3.15).rect(62,-38,8,76).rect(70,-14,15,28).hidden(62,-3.15,85,-3.15).hidden(62,3.15,85,3.15).center(58,0,90,0).dimH(62,70,46,38).dimH(70,85,26,14).dimV(-38,38,55,62,'Ø76').dimV(-14,14,93,85,'Ø28').dia(0,0,3.15,22,-44,'Ø6.3');
const g3=sheet({w:160,h:104,x:-48,y:-48,k:3.4});G(g3,0,0,36);g3.circle(0,0,3.15).rect(62,-38,8,76).rect(70,-10,31,20).rect(101,-17,3,34).hidden(62,-3.15,104,-3.15).hidden(62,3.15,104,3.15).center(58,0,109,0).dimH(62,70,46,38).dimH(70,101,46,10).dimH(101,104,30,17).dimV(-38,38,55,62,'Ø76').dimV(-10,10,86,86,'Ø20').dimV(-17,17,109,104,'Ø34').dia(0,0,3.15,22,-44,'Ø6.3');
const rw=sheet({w:92,h:54,x:-26,y:-27,k:5});rw.poly(ratchetPoints(D.ratchet.r,D.ratchet.z,D.ratchet.h).map(([a,b])=>[a,-b])).circle(0,0,3.15).cross(0,0,24).rect(42,-20,8,40).hidden(42,-3.15,50,-3.15).hidden(42,3.15,50,3.15).dimH(42,50,24,20).dimV(-20,20,57,50,'Ø40').dia(0,0,3.15,12,-24,'Ø6.3').leader(-14,5,-13,24,'깊이 5, 12등분');
const pw=sheet({w:56,h:50,x:-30,y:-10,k:6});pw.poly([[-1,-5],[5,-1],[4,4],[-10.5,28.5],[-15.5,26.5],[-6,-2]]).circle(0,0,2.25).cross(0,0,7).dimV(0,28.5,12,2).dimH(-15.5,0,34,28).dia(0,0,2.25,9,-6,'Ø4.5').text(-20,14,'두께 8');
const cr=sheet({w:106,h:44,x:-20,y:-20,k:5});cr.poly([[-9,-6],[-6,-9],[59,-7],[62,-4],[62,4],[59,7],[-6,9],[-9,6]]).circle(0,0,3.15).circle(55,0,2.25).cross(0,0,12).cross(55,0,10).dimH(0,55,17,8).dimV(-9,9,-14,-7).dia(0,0,3.15,8,-15,'Ø6.3').dia(55,0,2.25,63,-13,'Ø4.5').text(28,-12,'두께 10');
const bd=sheet({w:190,h:110,x:-140,y:-12,k:3});bd.rect(-120,0,150,64).rect(-120,74,150,18).center(-124,32,34,32).dimH(-120,30,-6,0).dimV(0,64,39,30).dimV(74,92,39,30).text(-45,30,'왼쪽 40mm는 클램프로 고정하는 자리');
drawSheets($('sheets'),[{ref:'PF',name:'앞판과 뒤판',mat:'합판 6mm',q:2,s:plateS,print:1,wide:1,note:'두 장을 겹쳐 함께 뚫습니다. 축 구멍 사이의 거리 48mm가 가장 중요한 치수입니다. DXF에는 앞판(PF)과 뒤판(PB)이 따로 들어 있습니다. 뒤판에는 멈춤쇠 구멍이 없습니다.'},{ref:'G1',name:'작은 기어 12T',mat:'PLA',q:1,s:g1,note:'모듈 2, 압력각 20°, 피치원 Ø24. 허브 옆면에 M3 고정 나사 구멍(Ø2.5)을 냅니다.'},{ref:'G2',name:'중간 기어 36T+12T',mat:'PLA',q:1,s:g2,note:'모듈 2, 피치원 Ø72와 Ø24. 무게를 줄이는 구멍은 도면에서 생략했습니다.'},{ref:'G3',name:'드럼 기어',mat:'PLA',q:1,s:g3,note:'드럼 가운데에 줄을 묶을 Ø2.5 구멍과 M3 고정 나사 구멍을 냅니다.'},{ref:'RW',name:'래칫 휠',mat:'PLA',q:1,s:rw},{ref:'PW',name:'멈춤쇠',mat:'PLA나 합판 8mm',q:1,s:pw,print:1},{ref:'CR',name:'크랭크',mat:'PLA',q:1,s:cr},{ref:'BD',name:'받침목',mat:'목재 18mm',q:1,s:bd}]);
// ── 조립도 ──
const A=sheet({w:440,h:206,x:-142,y:-84,k:3}),F='var(--panel)';
A.part('PB',s=>s.rect(P.x0,-P.y1,140,151,6,F)).part('BD',s=>s.rect(-120,85,150,18,0,F));D.axes.forEach(([x],i)=>A.cross(x,0,10));
A.part('G1',s=>G(s,-48,0,12)).part('G2',s=>{const p=z=>gearPoints(D.m,z).map(([a,b])=>{const t=meshAngle(12,36,0,0),c=Math.cos(t),n=Math.sin(t);return[a*c-b*n,-(a*n+b*c)]});s.poly(p(36)).poly(p(12)).pitch(0,0,36)}).part('G3',s=>{s.circle(48,0,38).pitch(48,0,36).circle(48,0,10)}).part('SP',s=>D.spacer.forEach(([x,y])=>s.circle(x,-y,4)));
A.part('RP',s=>s.line(59,0,59,112).circle(59,116,4));D.axes.forEach(([x],i)=>A.part(['SA','SB','SC'][i],s=>s.circle(x,0,3,'var(--line)')));
A.balloon(-66,-40,-92,-62,'PB').balloon(-100,94,-128,70,'BD').balloon(-24,-38,-42,-68,'SP').balloon(-48,0,-96,-14,'SA').balloon(-54,8,-96,24,'G1').balloon(0,0,-20,62,'SB').balloon(14,-28,2,-68,'G2').balloon(48,0,96,-20,'SC').balloon(42,30,32,62,'G3').balloon(59,98,84,98,'RP').text(-20,118,'정면 (앞판 생략)',{w:700});
// 위에서 본 단면: 가로는 x, 세로는 z(앞쪽이 아래)
const ox=190,Z=v=>v+18,bx=(ref,x0,z0,x1,z1,f=F)=>A.part(ref,s=>s.rect(ox+x0,Z(z0),x1-x0,z1-z0,0,f));
bx('PB',-70,-38,70,-32);bx('PF',-70,32,70,38);bx('SA',-51,-46,-45,62,'var(--line)');bx('SB',-3,-46,3,46,'var(--line)');bx('SC',45,-46,51,62,'var(--line)');
bx('G1',-62,19,-34,29);bx('G1',-56,11,-40,19);bx('G2',-38,20,38,28);bx('G2',-14,5,14,20);bx('G3',10,6,86,14);bx('G3',38,-25,58,6);bx('G3',31,-28,65,-25);bx('RW',28,42,68,50);bx('CR',-57,45,14,55);bx('KN',-1,56,15,84);
[[-48,-41.5],[0,-41.5],[48,-41.5],[0,41.5]].forEach(([x,z])=>bx('CL',x-7,z-3,x+7,z+3));
A.dimV(Z(-32),Z(32),ox-82,ox-70,'64').dimV(Z(6),Z(14),ox+98,ox+86).dimV(Z(20),Z(28),ox-92,ox-38,'8').balloon(ox-60,Z(35),ox-88,Z(58),'PF').balloon(ox+60,Z(46),ox+88,Z(56),'RW').balloon(ox-30,Z(50),ox-50,Z(76),'CR').balloon(ox+7,Z(76),ox+34,Z(80),'KN').balloon(ox+50,Z(-42),ox+74,Z(-56),'CL').balloon(ox+48,Z(-12),ox+88,Z(-14),'G3').text(ox,Z(98),'위에서 본 단면 (아래쪽이 앞)',{w:700});
$('asm').innerHTML=A.svg('기어 감속 윈치 조립도');
const pick=mechPick(PARTS,'G2');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:winchBuild,pick,rate:2});mechFigures('gear-winch',PARTS,STEPS,winchBuild);
// ── 첫 화면 ──
const K=2.1,gx=[200,200+48*K,200+96*K],gy=170,ink='#17160f',g9=9.81;
const hero=()=>{const t=+$('turn').value,kg=+$('kg').value,a=t*TAU,b=meshAngle(12,36,0,a),c=meshAngle(12,36,0,b),d=r=>r*180/Math.PI,h=t/D.ratio*TAU*D.re,F=kg*g9*D.re/(D.crank*D.ratio*D.eff);
 const y=390-h*1.55,g=(x,z,r,f)=>`<g transform="translate(${x} ${gy}) rotate(${-d(r)})"><path d="${gearPath(D.m,z,K)}" fill="${f}"/>${z>20?[0,1,2,3,4,5].map(i=>`<circle cx="${Math.cos(i*Math.PI/3)*52}" cy="${Math.sin(i*Math.PI/3)*52}" r="11" fill="#e3c794"/>`).join(''):''}</g>`;
 const kx=gx[0]+Math.cos(a)*D.crank*K,ky=gy-Math.sin(a)*D.crank*K;
 $('hs').innerHTML=`<path d="M30 392h360v22H30z" fill="#8c6a42"/><rect x="${gx[1]-70*K}" y="64" width="${140*K}" height="330" rx="12" fill="#e3c794"/>`+g(gx[2],36,c,'#1f7a86')+g(gx[1],36,b,'#c98a2d')+g(gx[1],12,b,'#8a5a12')+g(gx[0],12,a,'#1f7a86')
 +`<circle cx="${gx[2]}" cy="${gy}" r="21" fill="#155963"/><path d="M${gx[2]+D.re*K} ${gy}V${y-46}" stroke="${ink}" stroke-width="4"/><rect x="${gx[2]+D.re*K-30}" y="${y-46}" width="60" height="${30+kg*6}" rx="6" fill="${ink}"/><text x="${gx[2]+D.re*K}" y="${y-22+kg*3}" text-anchor="middle" font-size="20" font-weight="700" fill="#ffd21f">${kg}kg</text>`
 +`<path d="M${gx[0]} ${gy}L${kx} ${ky}" stroke="#c8201c" stroke-width="20" stroke-linecap="round"/><circle cx="${kx}" cy="${ky}" r="17" fill="${ink}"/>`+gx.map(x=>`<circle cx="${x}" cy="${gy}" r="7" fill="#c3c6c8"/>`).join('')
 +`<text x="590" y="90" text-anchor="middle" font-size="19" font-weight="700" fill="var(--onsign)">손의 힘</text><text x="590" y="126" text-anchor="middle" font-size="32" font-weight="700" fill="var(--onsign)">${F.toFixed(1)}N</text><text x="590" y="178" text-anchor="middle" font-size="19" font-weight="700" fill="var(--onsign)">짐의 무게</text><text x="590" y="214" text-anchor="middle" font-size="32" font-weight="700" fill="var(--onsign)">${(kg*g9).toFixed(0)}N</text>`;
 $('tn').textContent=t.toFixed(1)+'바퀴';$('kn').textContent=kg+'kg';$('say').textContent=`크랭크가 ${t.toFixed(1)}바퀴 도는 동안 드럼은 ${(t/9).toFixed(2)}바퀴 돌아 짐이 ${h.toFixed(0)}mm 올라갑니다. 손잡이에는 약 ${F.toFixed(1)}N, 물 ${Math.round(F/g9*1000)}mL의 무게와 비슷한 힘이 필요합니다.`};
$('turn').oninput=$('kg').oninput=hero;hero();
const calc=()=>{const v=i=>Math.max(1e-6,+$(i).value||0),F=v('cL')*g9*D.re/(v('cR')*v('cI')*v('cE')/100),h=TAU*D.re/v('cI');$('cF').textContent=`손의 힘 ${F.toFixed(2)}N`;$('cS').textContent=`크랭크 한 바퀴에 ${h.toFixed(1)}mm 올라가고, 1m를 올리려면 ${Math.ceil(1000/h)}바퀴를 돌려야 합니다. 힘이 줄어든 만큼 손이 움직이는 거리가 늘어납니다.`};
['cL','cR','cI','cE'].forEach(i=>$(i).oninput=calc);calc();
}
