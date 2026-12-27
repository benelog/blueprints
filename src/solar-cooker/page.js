// 태양열 조리기 페이지의 도면, 조립도, 첫 화면 시뮬레이션, 시각 표, 계산기. 치수는 data.js의 D, 계산은 sim.js를 쓴다
{
drawParts(PARTS,'solar-cooker-parts','나사 3.5×25mm 60개, 3.5×35mm 16개, 3×12mm 20개, 인서트 너트 M6 4개\n목공 접착제, 폭 50mm 알루미늄 테이프, 무광 검정 내열 도료, 실외용 바니시, 고무 범퍼 4개');
const f1=(v,k=1)=>v.toFixed(k).replace('-','−'),R=id=>{const e=$(id);e.parentNode.querySelector('b').textContent=e.value+(e.dataset.u||'');return+e.value},num=(i,lo,hi)=>{const v=parseFloat($(i).value);return Math.max(lo,Math.min(hi,Number.isFinite(v)?v:lo))};
const I=D.in,o=D.out,N=D.n,L=D.L,E=D.lid.s0,F=D.lid.s1,INK='#17160f';
const PLY='light-dark(#efd9ae,#77613a)',PINE='light-dark(#d8b074,#6d5228)',WOOL='light-dark(#e4dba4,#5c5630)',AL='light-dark(#d5dade,#7d858b)',BK='light-dark(#3a3930,#0f0e0a)',GL='light-dark(#bfe3e6,#2f6a70)',RUB='light-dark(#d9694f,#a3452f)',FILM='light-dark(#e2edf5,#90a6b5)',PAPER='var(--board)';

// ── 부품 도면 ── 옆판: 가로는 z, 세로는 −y
const top=z=>D.top(z),sd=sheet({w:620,h:480,x:-110,y:-355,k:.95}),side=[[o.z0,-o.y0],[o.z1,-o.y0],[o.z1,-top(o.z1)],[o.z0,-top(o.z0)]];
sd.cut('SL',1,c=>c.poly(side,true,PLY)).cut('SR',1,c=>c.poly(side,true,PLY),false);sd.dimH(o.z0,o.z1,88,59).dimV(-top(o.z0),59,-88,o.z0,r1(top(o.z0)+59)+'').dimV(-top(o.z1),59,450,o.z1,r1(top(o.z1)+59)+'').text(200,-255,'윗변의 기울기 30°').hidden(o.z0+D.ply,59,o.z0+D.ply,-top(-D.ins)).hidden(o.z1-D.ply,59,o.z1-D.ply,-top(I.d+D.ins)).hidden(o.z0,50,o.z1,50)
 .text(120,-60,'파선: 바닥판, 뒤판, 앞판이 닿는 안쪽 면').text(-52,-326,'뒤').text(428,-66,'앞');
// 뒤판, 앞판, 바닥판
const bw=2*(o.x-D.ply),bl=I.d+2*D.ins,rp=sheet({w:1330,h:600,x:-60,y:-50,k:.86});
rp.cut('BP',1,c=>c.rect(0,0,bw,bl,0,PLY)).cut('RP',1,c=>c.rect(660,0,bw,D.rp,0,PLY)).cut('FP',1,c=>c.rect(660,415,bw,D.fp,0,PLY.replace('efd9ae','f3e3c2')));
rp.dimH(0,bw,-14,0).dimV(0,bl,-22,0).dimH(660,660+bw,-14,0).dimV(0,D.rp,1262,660+bw).dimV(415,415+D.fp,1262,660+bw).text(bw/2,bl/2,'바닥판',{w:700}).text(660+bw/2,D.rp/2,'뒤판',{w:700}).text(660+bw/2,415+D.fp/2+6,'앞판',{w:700});
// 경사면의 판: 가로는 x, 세로는 s
const face=(ref,s0,s1,hx,h0,h1,extra)=>{const s=sheet({w:760,h:s1-s0+130,x:-380,y:s0-62,k:.78});s.cut(ref,1,c=>c.rect(-o.x,s0,D.w,s1-s0,0,PLY).rect(-hx,h0,2*hx,h1-h0,0,PAPER));s.center(0,s0-12,0,s1+12).dimH(-o.x,o.x,s0-24,s0).dimV(s0,s1,-335,-o.x).dimH(-hx,hx,h0+52,h0).dimV(h0,h1,hx-46,hx,r1(h1-h0)+'').dimH(-o.x,-hx,s1+34,s1).dimV(s0,h0,338,hx,r1(h0-s0)+'').dimV(h1,s1,338,hx,r1(s1-h1)+'').text(0,s0+26,'뒤쪽 (경첩)').text(0,s1-14,'앞쪽');extra?.(s);return s};
const rm=face('RM',D.rim.s0,D.rim.s1,I.w/2+D.rmHole,-D.rmHole,L+D.rmHole),lf=face('LF',E,F,I.w/2,0,L),uf=face('UF',E,F,I.w/2+D.win.lip,-D.win.lip,L+D.win.lip);
// 내부 상자의 펼친 모양: 앞벽–바닥–뒷벽 띠와 옆벽
const fl=D.flange,tab=15,Y=[0,fl,fl+I.hr,fl+I.hr+I.d,fl+I.hr+I.d+I.hf,2*fl+I.hr+I.d+I.hf],ib=sheet({w:1120,h:950,x:-90,y:-60,k:.92}),ux=570,ub=430,sl=[[0,0],[I.d,0],[I.d,-I.hf],[0,-I.hr]],nx=D.sin*fl,ny=D.cos*fl;
const wall=[[0,tab],[I.d,tab],[I.d,0],[I.d+tab,0],[I.d+tab,-I.hf],[I.d,-I.hf],[I.d+nx,-I.hf-ny],[nx,-I.hr-ny],[0,-I.hr],[-tab,-I.hr],[-tab,0],[0,0]];
ib.cut('IB',1,c=>c.rect(0,0,I.w,Y[5],0,AL)).cut('IB-S',2,c=>c.poly(wall.map(([a,b])=>[ux+a,ub+b]),true,AL));
[1,2,3,4].forEach(i=>ib.hidden(0,Y[i],I.w,Y[i]));sl.forEach(([a,b],i)=>{const[c,d]=sl[(i+1)%4];ib.hidden(ux+a,ub+b,ux+c,ub+d)});
['날개','뒷벽','바닥','앞벽','날개'].forEach((t,i)=>ib.text(I.w/2,(Y[i]+Y[i+1])/2+5,t,{w:700}));
ib.dimH(0,I.w,-20,0);[0,1,2,3,4].forEach(i=>ib.dimV(Y[i],Y[i+1],-30,0,r1(Y[i+1]-Y[i])+''));ib.dimV(0,Y[5],-66,0,r1(Y[5])+'').dimH(ux,ux+I.d,ub+48,ub+tab).dimV(ub-I.hr,ub,ux-48,ux-tab,r1(I.hr)+'').dimV(ub-I.hf,ub,ux+I.d+48,ux+I.d+tab).dimH(ux+I.d,ux+I.d+tab,ub+48,ub).text(ux+I.d/2,ub-90,'옆벽 (좌우 대칭으로 하나씩)',{w:700}).text(ux+I.d/2,ub+110,'날개는 바깥으로 90° 접음').text(ux+I.d/2,ub+134,'나머지 띠 15mm는 안쪽으로 90° 접음').text(ux+I.d/2,ub+190,'앞벽의 날개는 벽에서 120°,').text(ux+I.d/2,ub+214,'뒷벽의 날개는 60° 접음').leader(ux+200,ub-232,ux+240,ub-300,'날개 35').dimH(ux-tab,ux+I.d+nx,ub-I.hr-ny-26,ub-I.hr-ny,r1(I.d+tab+nx)+'').dimV(ub-I.hr-ny,ub+tab,ux+I.d+92,ux+I.d+nx,r1(I.hr+ny+tab)+'');
// 흡열판과 유리, 반사판
const ap=sheet({w:590,h:450,x:-60,y:-50,k:1}),aw=I.w-4,ad=I.d-4;ap.cut('AP',1,c=>c.rect(0,0,aw,ad,3,BK)).dimH(0,aw,-14,0).dimV(0,ad,-24,0).leader(aw-2,ad-2,aw-40,ad+28,'4-R3');
const gl=sheet({w:640,h:550,x:-60,y:-50,k:.92});gl.rect(0,0,D.gl.w,D.gl.l,2,GL).dimH(0,D.gl.w,-14,0).dimV(0,D.gl.l,-24,0).hidden(20,20,500,20).hidden(500,20,500,435).hidden(500,435,20,435).hidden(20,435,20,20).text(260,235,'강화유리 4mm, 같은 크기로 두 장',{w:700}).text(260,262,'파선: 아래 유리틀의 구멍');
const rf=sheet({w:790,h:660,x:-380,y:-60,k:.75}),rl=D.lid.l;rf.cut('RF',1,c=>c.rect(-o.x,0,D.w,rl,0,PLY)).rect(-o.x,0,D.rib,rl,0,PINE).rect(o.x-D.rib,0,D.rib,rl,0,PINE).center(0,-12,0,rl+12).dimH(-o.x,o.x,-24,0).dimV(0,rl,-335,-o.x).cross(-o.x+10,D.arm.a-3,16).cross(o.x-10,D.arm.a-3,16).dimV(0,D.arm.a-3,340,o.x).dimH(o.x-D.rib,o.x,rl+30,rl).text(0,30,'아래쪽 (경첩)').text(0,rl/2,'바깥면. 반사 필름은 반대쪽 면 전체에 붙임',{w:700}).text(150,D.arm.a+4,'M6 인서트 너트');
// 각도 조절 팔
const A=D.arm,ar=sheet({w:430,h:150,x:-45,y:-62,k:2.7}),dn=A.shape.map(([a,b])=>[a,-b]);
ar.cut('AR',2,c=>{c.poly(dn,true,PLY).circle(0,0,A.hole/2,PAPER).circle(0,A.ear,A.hole/2,PAPER);A.holes.forEach(h=>c.circle(h,0,A.hole/2,PAPER))}).center(-20,0,A.l+10,0).center(0,-18,0,A.ear+16).center(-9,A.ear,9,A.ear);A.holes.forEach((h,i)=>{ar.center(h,-8,h,8).text(h,-14,D.phis[i]+'°',{w:700,z:12})});
ar.dimV(0,A.ear,-24,-4).dimH(0,A.holes[0],24,4,r1(A.holes[0])+'').dimH(0,A.holes[1],36,4,r1(A.holes[1])+'').dimH(0,A.holes[2],48,4,r1(A.holes[2])+'').dimH(0,A.holes[3],60,4,r1(A.holes[3])+'').dimH(0,A.holes[4],72,4,r1(A.holes[4])+'').dimV(-12,12,356,A.l).dia(0,0,A.hole/2,24,-32,'7-Ø6.5').leader(3,A.ear,40,A.ear+34,'덮은 상태로 잠그는 구멍').text(120,-34,'축 구멍 (반사판 쪽)');
// 조준자
const G=D.sg,sg=sheet({w:190,h:96,x:-34,y:-22,k:3.3});sg.cut('SG',1,c=>c.rect(0,0,G.w,G.l,2,'light-dark(#fff6d6,#4a4326)').circle(G.w/2,G.pin,3,PAPER));sg.cross(G.w/2,G.pin,7);
G.marks.forEach(m=>sg.line(8,G.pin-m,G.w-8,G.pin-m));[[G.marks[0]+5,90],[(G.marks[0]+G.marks[1])/2,100],[(G.marks[1]+G.marks[2])/2,110],[(G.marks[2]+G.marks[3])/2,120]].forEach(([m,p])=>sg.text(24,G.pin-m+1.2,p+'°',{w:700}));sg.text(24,G.pin-G.marks[3]+3.2,'130°',{w:700,z:12}).dimH(0,G.w,-9,0).dimV(0,G.l,-14,0).dimH(0,G.w/2,58,G.l).dimV(G.pin,G.l,121,G.w/2+4).dia(G.w/2,G.pin,3,G.w/2+12,G.pin+3.5,'Ø6').text(84,6,'태양의 반대쪽').text(55,68,'나무 핀 Ø6은 판의 윗면에서 25mm 나오게 접착');
// 덮개의 층: 뒤쪽 끝의 단면. 가로는 s, 세로는 −n
const cs=sheet({w:196,h:112,x:-84,y:-72,k:6}),bx=(a,b,p,q,f)=>cs.rect(a,-q,b-a,q-p,0,f),gs=(L-D.gl.l)/2;
bx(D.rim.s0,-D.rmHole,-D.ply,0,PLY);bx(-fl,-.5,0,.5,AL);bx(-1,0,-34,.5,AL);bx(-27,-17,.5,N.lf,RUB);bx(E,0,N.lf,N.bar,PLY);bx(E,E+D.bar.end,N.bar,N.uf,PINE);bx(gs+2,gs+12,N.bar,N.g1,RUB);bx(gs,40,N.g1,N.sp,GL);bx(gs+2,gs+14,N.sp,N.g2,AL);bx(gs+3,gs+13,N.sp+1,N.g2-1,PAPER);bx(gs,40,N.g2,N.g2+4,GL);bx(gs+2,gs+12,N.g2+4,N.uf,RUB);bx(E,-D.win.lip,N.uf,N.top,PLY);bx(E,40,N.rf-.4,N.rf,FILM);bx(E,40,N.rf,N.rib,PLY);bx(-52,-17,-34,-D.ply,WOOL);bx(-17,-1,-34,0,WOOL);
cs.dimV(-N.bar,-N.uf,-74,E,'24').dimV(-N.sp,-N.g2,50,41,'12').dimV(-N.g1,-N.sp,62,41,'4').dimV(-N.g2,-N.g2-4,74,41,'4').dimV(-N.top,-N.rf,86,41,'2.5').dimH(-D.rmHole,0,20,2).dimH(-fl,0,29,1).dimH(E,0,-60,-N.rib)
 .text(-43,-19.5,'틀 막대').leader(18,-N.rf-3,30,-60,'반사판 (덮은 상태)').leader(-25,-2,-54,12,'입구 패킹').text(20,14,'상자 안쪽',{w:700}).text(-36,22,'단열재');
drawSheets($('sheets'),[
{ref:'SL',name:'옆판',mat:'합판 9mm',q:2,s:sd,print:0,note:'왼쪽과 오른쪽의 모양이 같습니다.'},
{ref:'RM',name:'입구 테',mat:'합판 9mm',q:1,s:rm,note:'구멍은 내부 상자의 입구보다 사방 15mm 큽니다. 날개를 고정할 나사 자리는 내부 상자를 놓고 맞춰 뚫습니다.'},
{ref:'RP',name:'바닥판, 뒤판, 앞판',mat:'합판 9mm, 하나씩',s:rp,wide:1,note:'세 장 모두 직사각형이므로 목재 재단 업체에 크기만 알려도 됩니다.'},
{ref:'LF',name:'아래 유리틀',mat:'합판 6mm',q:1,s:lf},
{ref:'UF',name:'위 유리틀',mat:'합판 6mm',q:1,s:uf,note:'구멍이 아래 유리틀보다 사방 10mm 큽니다.'},
{ref:'AP',name:'흡열판',mat:'알루미늄 1mm',q:1,s:ap,note:'윗면에만 무광 검정 내열 도료를 칠합니다.'},
{ref:'G1',name:'유리',mat:'강화유리 4mm',q:2,s:gl,note:'열처리한 뒤에는 자르거나 갈 수 없습니다. 모서리를 갈아 주문합니다.'},
{ref:'IB',name:'내부 상자의 펼친 모양',mat:'알루미늄 0.5mm',s:ib,wide:1,note:'파선을 따라 접습니다. DXF에는 자르는 선만 있습니다. 앞벽과 뒷벽의 띠 안쪽에 옆벽을 대고, 15mm 띠를 바깥에서 감싸 알루미늄 테이프로 붙입니다.'},
{ref:'LB',name:'덮개의 층 (뒤쪽 단면)',mat:'합판, 소나무, 유리, 실리콘',s:cs,wide:1,note:'유리의 패킹은 3mm에서 2mm로, 입구 패킹은 5mm에서 3mm로 눌린 상태입니다.'},
{ref:'RF',name:'반사판',mat:'합판 6mm, 각재 20×20mm',q:1,s:rf},
{ref:'SG',name:'조준자',mat:'합판 6mm',q:1,s:sg,print:1,note:'가로선 네 줄은 절단하지 않고 그립니다. 그림자의 끝이 닿은 칸의 숫자로 반사판을 맞춥니다.'},
{ref:'AR',name:'각도 조절 팔',mat:'합판 6mm',q:2,s:ar,wide:1,print:1,note:'축 구멍에서 각 구멍까지의 거리가 반사판의 각도를 정합니다. 구멍 옆의 숫자는 유리면과 반사판 사이의 각도입니다.'}]);

// ── 조립도 ── 가로는 z, 세로는 −y인 단면. 오른쪽은 덮개를 유리면에 수직으로 본 모습
const as=sheet({w:1890,h:1090,x:-330,y:-935,k:.72}),pz=(s,n)=>{const[z,y]=D.zy(s,n);return[z,-y]},sq=(s0,s1,n0,n1)=>[pz(s0,n0),pz(s1,n0),pz(s1,n1),pz(s0,n1)],P=(ref,p,f)=>as.part(ref,s=>s.poly(p,true,f)),rc=(ref,z0,z1,y0,y1,f)=>as.part(ref,s=>s.rect(z0,-y1,z1-z0,y1-y0,0,f));
rc('BP',-D.ins,I.d+D.ins,o.y0,-D.ins,PLY);rc('RP',o.z0,-D.ins,o.y0,o.y0+D.rp,PLY);rc('FP',I.d+D.ins,o.z1,o.y0,o.y0+D.fp,PLY);[[-20,1],[I.d+20,1]].forEach(([z])=>rc('FT',z-15,z+15,o.y0-D.foot,o.y0,BK));
as.part('IN',s=>s.rect(-D.ins,0,bl,D.ins,0,WOOL).poly([[-D.ins,0],[0,0],[0,-top(0)],[-D.ins,-top(-D.ins)]],true,WOOL).poly([[I.d,0],[I.d+D.ins,0],[I.d+D.ins,-top(I.d+D.ins)],[I.d,-top(I.d)]],true,WOOL));
as.part('RM',s=>s.poly(sq(D.rim.s0,-D.rmHole,-D.ply,0),true,PLY).poly(sq(L+D.rmHole,D.rim.s1,-D.ply,0),true,PLY));
as.part('IB',s=>s.poly([pz(-fl,1),[0,-I.hr],[0,0],[I.d,0],[I.d,-I.hf],pz(L+fl,1)],false));rc('AP',2,I.d-2,0,3,BK);
const pt=D.pot;as.part('PT',s=>s.rect(pt.z-pt.r,-pt.h-3,2*pt.r,pt.h,4,BK).poly([[pt.z-pt.r-3,-pt.h-3],[pt.z-pt.r*.4,-pt.h-15],[pt.z+pt.r*.4,-pt.h-15],[pt.z+pt.r+3,-pt.h-3]],true,BK).rect(pt.z-12,-pt.h-27,24,12,3,BK));
for(const[a,b]of[[E,0],[L,F]])P('LF',sq(a,b,N.lf,N.bar),PLY);for(const[a,b]of[[E,E+40],[F-40,F]])P('LB',sq(a,b,N.bar,N.uf),PINE);for(const[a,b]of[[E,-D.win.lip],[L+D.win.lip,F]])P('UF',sq(a,b,N.uf,N.top),PLY);
P('G1',sq(gs,gs+D.gl.l,N.g1,N.sp),GL);P('G2',sq(gs,gs+D.gl.l,N.g2,N.g2+4),GL);for(const a of[gs+2,gs+D.gl.l-14])P('SP',sq(a,a+12,N.sp,N.g2),AL);for(const a of[-27,L+17])P('GK',sq(a,a+10,.5,N.lf),RUB);
const ph=110,rot=(s,n)=>pz(...D.turn([s,n],D.pin,ph*RAD)),rq=(a,b,c,d)=>[rot(a,c),rot(b,c),rot(b,d),rot(a,d)];P('RF',rq(E,F,N.rib,N.rib+D.rib),PINE);P('RF',rq(E,F,N.rf,N.rib),PLY);
as.part('RH',s=>s.circle(...pz(...D.pin),5,AL));as.part('HG',s=>s.circle(...pz(...D.lidPin),5,AL));as.part('HL',s=>s.circle(...pz(F+30,21.5),9,BK));
{const h=A.at(ph),q=[D.pin[0]+h[0],D.pin[1]+h[1]],p=[D.pin[0]+A.P[0],D.pin[1]+A.P[1]],t=Math.atan2(p[1]-q[1],p[0]-q[0]),c=Math.cos(t),n=Math.sin(t);as.part('AR',s=>{s.poly(A.shape.map(([a,b])=>pz(q[0]+a*c-b*n,q[1]+a*n+b*c)),true,PLY);for(const r of[q,p])s.circle(...pz(...r),6,AL)})}
as.part('SG',s=>s.poly(sq(G.s,G.s+G.l,N.top,N.top+G.t),true,'light-dark(#fff6d6,#4a4326)').poly(sq(G.s+G.pin-3,G.s+G.pin+3,N.top+G.t,N.top+G.t+G.h),true,RUB));
as.dimH(o.z0,o.z1,104,o.y0*-1+16).dimH(0,I.d,72,2).dimV(0,-I.hf,452,I.d+D.ins+12).dimV(0,-I.hr,-112,-2,r1(I.hr)+'').dimV(0,50,-96,-52)
 .balloon(150,55,150,132,'BP').balloon(-54,-120,-190,-90,'RP').balloon(414,10,500,40,'FP').balloon(340,30,300,132,'IN').balloon(...pz(D.rim.s1-20,-5),510,-20,'RM').balloon(0,-190,-190,-220,'IB').balloon(280,-2,232,-34,'AP').balloon(60,-60,90,-190,'PT').balloon(...pz(150,N.g1+2),330,-190,'G1').balloon(...pz(250,N.g2+2),360,-290,'G2').balloon(...pz(F-20,18),540,-90,'LB').balloon(...pz(F-8,N.top-2),490,-190,'UF').balloon(...pz(F-6,N.lf+3),560,-170,'LF').balloon(...pz(F+30,21.5),600,-40,'HL').balloon(...pz(L+22,2),470,-8+90,'GK').balloon(...pz(gs+D.gl.l-8,21),400,-245,'SP').balloon(...rot(300,N.rib),-30,-700,'RF').balloon(...pz(...D.pin),-200,-420,'RH').balloon(...pz(...D.lidPin),-210,-320,'HG').balloon(...pz(40,102),190,-470,'AR').balloon(...pz(G.s+G.pin,N.top+30),440,-290,'SG').balloon(-20,66,-120,120,'FT')
 .text(330,-905,'가운데 단면 (반사판 110°)',{w:700}).text(480,-480,'태양 쪽 →',{w:700});
// 덮개
const ox=1080,oy=-560,X=x=>ox+x,Z=s=>oy+s,rr=(ref,a,b,c,d,f,r=0)=>as.part(ref,s=>s.rect(X(a),Z(c),b-a,d-c,r,f));
rr('SL',-o.x,-o.x+D.ply,E,D.rim.s1,PLY);rr('UF',-o.x,o.x,E,F,PLY);rr('G2',-I.w/2-10,I.w/2+10,-10,L+10,GL);as.part('AP',s=>s.rect(X(-I.w/2+2),Z(0),I.w-4,L,0,'light-dark(#8fa6a8,#25484c)'));as.part('PT',s=>s.circle(X(0),Z(170),pt.r,BK).circle(X(0),Z(170),14,AL));
for(const q of[-1,1]){rr('AR',q>0?A.x:-A.x-A.t,q>0?A.x+A.t:-A.x,-110,124,PINE);as.part('AR',s=>s.circle(X(q*(A.x+A.t+6)),Z(104),9,RUB));rr('HG',q*220-25,q*220+25,E-8,E,AL);rr('RH',q*120-25,q*120+25,E-8,E,AL);rr('HS',q>0?o.x:-o.x-36,q>0?o.x+36:-o.x,150,274,BK,8)}
rr('HL',-62,62,F+22,F+38,BK,8);rr('SG',G.x,G.x+G.w,G.s,G.s+G.l,'light-dark(#fff6d6,#4a4326)');rr('CH',-o.x-16,-o.x-10,40,70,AL);rr('TM',o.x,o.x+18,330,390,'light-dark(#f4f1e2,#5b584a)');
as.dimH(X(-o.x),X(o.x),Z(E-150),Z(E-12)).dimH(X(-I.w/2),X(I.w/2),Z(L+130),Z(L+4)).dimV(Z(E),Z(F),X(-430),X(-o.x)).dimV(Z(0),Z(L),X(200),X(236),r1(L)+'')
 .balloon(X(220),Z(E-4),X(300),Z(E-90),'HG').balloon(X(-120),Z(E-4),X(-160),Z(E-90),'RH').balloon(X(A.x+4),Z(-60),X(390),Z(-70),'AR').balloon(X(o.x+30),Z(220),X(410),Z(230),'HS').balloon(X(-o.x-13),Z(55),X(-385),Z(-30),'CH').balloon(X(o.x+12),Z(360),X(400),Z(390),'TM').balloon(X(G.x+80),Z(G.s+30),X(250),Z(F+110),'SG').balloon(X(0),Z(F+30),X(-90),Z(F+110),'HL').balloon(X(-280),Z(260),X(-385),Z(300),'UF').balloon(X(-150),Z(330),X(-190),Z(F+110),'G2').text(X(0),-905,'유리면에 수직으로 본 덮개',{w:700});
$('asm').innerHTML=as.svg('태양열 조리기 조립도');
const pick=mechPick(PARTS,'RF');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:cookerBuild,pick,rate:1.5,dir:[-.75,.5,1]});mechFigures('solar-cooker',PARTS,STEPS,cookerBuild,[-.6,.7,1]);

// ── 첫 화면 ── 위: 단면과 햇빛, 아래: 온도 곡선
const T0=15,END=17,tx=(x,y,s,a='start',z=16,w=700,c=INK)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`,hm=h=>{const m=Math.round(h*60);return`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`};
// 조리 판정: 2시간 안에 60℃를 넘고 75℃에 도달하면 안전하다
const cook=(L,h0)=>{const a=reach(L,60),b=reach(L,75);return{t60:a===null?null:a/60-h0*60,t75:b===null?null:b/60-h0*60,ok:a!==null&&b!==null&&a-h0*3600<=7200}};
const sim=(k,h0,{m=1,phi='auto',ins=D.ins,dt=60}={})=>{const env=seasonEnv(k,phi);return run(env,{m,T0,p0:env(h0*3600).Ta,t0:h0*3600,t1:END*3600,dt,ins})};
{const K=.43,GX=186,GY=408,X=z=>GX+z*K,Y=y=>GY-y*K,pp=l=>'M'+l.map(([z,y])=>X(z).toFixed(1)+' '+Y(y).toFixed(1)).join('L'),W=(s,n)=>D.zy(s,n),quad=(a,b,c,d)=>[W(a,c),W(b,c),W(b,d),W(a,d)];
const clock=id=>{const v=+$(id).value;$(id).parentNode.querySelector('b').textContent=hm(v);return v},hero=()=>{const k=+$('hK').value,h0=clock('hS'),auto=$('hA').checked;if(+$('hT').value<h0)$('hT').value=h0;const h=clock('hT'),ins=R('hI'),s=sunAt(SKY[k].dec,h),w=skyAt(k,h);if(auto)$('hP').value=bestPhi(s.alt);const phi=R('hP'),L=sim(k,h0,{phi:auto?'auto':phi,ins}),i=Math.min(L.length-1,Math.round((h-h0)*60)),[,Tp,Tw]=L[i],c=cook(L,h0),a=absorbed(s.alt,phi,w.dni,w.dhi),O=optics(s.alt,phi);
  const heat=u=>{const q=Math.min(1,Math.max(0,(u-15)/85));return`rgb(${Math.round(58+170*q)},${Math.round(57-20*q)},${Math.round(48-20*q)})`};
  let g=`<rect width="700" height="752" rx="10" fill="#fffdf4"/><rect width="700" height="440" rx="10" fill="#dcecf5"/><path d="M0 ${Y(-74)}H700V440H0z" fill="#b9c79a"/>`;
  const box=(p,f,sw=2)=>`<path d="${pp(p)}z" fill="${f}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  g+=box([[o.z0,o.y0],[o.z1,o.y0],[o.z1,D.top(o.z1,0)],[o.z0,D.top(o.z0,0)]],'#e3c794')+box([[-50,-50],[410,-50],[410,D.top(410)],[-50,D.top(-50)]],'#efe8c8',1);
  if(ins>0){const t=Math.min(50,ins/2);g+=box([[-t,-t],[I.d+t,-t],[I.d+t,D.top(I.d+t)],[-t,D.top(-t)]],'#d2c67a',1)}
  g+=box([[0,0],[I.d,0],[I.d,I.hf],[0,I.hr]],'#fff',2.5)+`<path d="${pp([[2,2],[I.d-2,2]])}" stroke="${INK}" stroke-width="5"/>`;
  // 햇빛: 유리로 들어가는 빛과 반사판에서 반사된 빛
  const M=D.mirror,th=O.th,dv=[Math.cos(th),Math.sin(th)],on=s.alt>.03,far=900,ray=(p,q,col,da='')=>`<path d="${pp([p,q])}" stroke="${col}" stroke-width="3"${da?` stroke-dasharray="${da}"`:''}/>`;
  if(on){g+='<g fill="none" stroke-linecap="round">';
    for(let j=0;j<5;j++){const s0=L0(j);g+=ray(W(s0,N.top),W(s0+dv[0]*far,N.top+dv[1]*far),'#eda500')+ray(W(s0,N.top),W(s0-dv[0]*70/dv[1],N.top-70),'#eda500')}
    const e=2*phi*RAD-th-Math.PI;for(let j=0;j<4;j++){const m=D.turn([M.pin[0]+M.off[0]+70+j*135,M.pin[1]+M.off[1]],M.pin,phi*RAD);if(th>phi*RAD)continue;g+=ray(W(...m),W(m[0]+dv[0]*far,m[1]+dv[1]*far),'#eda500');const l=(m[1]-N.top)/-Math.sin(e),q=[m[0]+Math.cos(e)*l,N.top],hit=e<0&&q[0]>-10&&q[0]<D.L+10;g+=hit?ray(W(...m),W(...q),'#e2571e')+ray(W(...q),W(q[0]+Math.cos(e)*60/-Math.sin(e),N.top-60),'#e2571e'):ray(W(...m),W(m[0]+Math.cos(e)*620,m[1]+Math.sin(e)*620),'#8d8976','7 7')}
    g+='</g>'}
  g+=`<path d="${pp([[pt.z-pt.r,3],[pt.z+pt.r,3],[pt.z+pt.r,pt.h+3],[pt.z+30,pt.h+14],[pt.z-30,pt.h+14],[pt.z-pt.r,pt.h+3]])}z" fill="${heat(Tw)}" stroke="${INK}" stroke-width="2"/>`;
  for(const[a2,b2]of[[E,-D.win.lip],[D.L+D.win.lip,F]])g+=box(quad(a2,b2,N.lf,N.top),'#cfa468',2);for(const n of[N.g1,N.g2])g+=box(quad(-15,D.L+15,n,n+4),'#7fc3ca',1);
  const rt=(a2,n)=>W(...D.turn([a2,n],D.pin,phi*RAD));g+=box([rt(E,N.rf),rt(F,N.rf),rt(F,N.rib+8),rt(E,N.rib+8)],'#b9793a',2)+`<path d="${pp([rt(E,N.rf),rt(F,N.rf)])}" stroke="#8fb6cc" stroke-width="5"/>`;
  g+=tx(X(pt.z),Y(44),Math.round(Tw)+'℃','middle',20,700,'#fff')+tx(X(285),Y(30),Math.round(Tp)+'℃','middle',16)+tx(686,420,'앞쪽 (태양 쪽)','end',15,400);
  g+=`<rect x="392" y="6" width="302" height="84" rx="6" fill="#dcecf5" fill-opacity=".92"/>`+tx(686,30,on?`태양의 고도 ${Math.round(s.alt/RAD)}°`:'해가 지평선 아래에 있음','end',18)+tx(686,54,`기온 ${Math.round(w.Ta)}℃, 직달 일사량 ${Math.round(w.dni/10)*10}W/m²`,'end',15,400)+tx(686,76,`흡수하는 열 ${Math.round(a.q)}W`,'end',15,400);
  // 온도 곡선
  const px=h=>62+(h-8)/9*610,py=T=>690-(T+0)/140*226,line=(j,c2,w2)=>`<path d="M${L.filter((_,q)=>q%5===0||q===L.length-1).map(r=>px(r[0]/3600).toFixed(1)+' '+py(Math.max(0,r[j])).toFixed(1)).join('L')}" fill="none" stroke="${c2}" stroke-width="${w2}"/>`;
  g+=`<rect x="62" y="${py(60)}" width="610" height="${py(5)-py(60)}" fill="#f7d9d0"/>`+[0,25,50,75,100,125].map(t=>`<path d="M62 ${py(t)}H672" stroke="#d9d5c4" stroke-width="1"/>`+tx(54,py(t)+5,t,'end',14,400)).join('')+[8,9,10,11,12,13,14,15,16,17].map(t=>`<path d="M${px(t)} ${py(0)}v6" stroke="${INK}"/>`+tx(px(t),py(0)+22,t,'middle',14,400)).join('')
   +`<path d="M62 ${py(75)}H672" stroke="#1b7a3d" stroke-width="2.5" stroke-dasharray="8 5"/>`+tx(66,py(75)-7,'75℃','start',14,700,'#1b7a3d')+line(1,'#e09a00',2.5)+line(2,'#c8201c',5)
   +`<path d="M${px(h)} ${py(134)}V${py(0)}" stroke="${INK}" stroke-width="2"/><circle cx="${px(h)}" cy="${py(Math.max(0,Tw))}" r="7" fill="#c8201c" stroke="#fff" stroke-width="2.5"/>`+`<path d="M392 458h26" stroke="#c8201c" stroke-width="5"/>`+tx(424,463,'음식','start',14)+`<path d="M482 458h26" stroke="#e09a00" stroke-width="3"/>`+tx(514,463,'상자 안 (흡열판)','start',14)+tx(66,463,'온도 (℃)','start',14)+tx(672,741,'시각 (태양시)','end',14,400)+`<rect x="62" y="729" width="15" height="15" fill="#f7d9d0"/>`+tx(84,741,'세균이 빠르게 늘어나는 5~60℃','start',14,400);
  $('hs').innerHTML=g;
  $('hO').textContent=`${hm(h)} 음식 ${Math.round(Tw)}℃, 상자 안 ${Math.round(Tp)}℃`;
  const v=$('hV');v.style.color=c.ok?'':'var(--red)';
  v.textContent=c.ok?`${hm(h0+c.t75/60)}에 75℃에 도달합니다 (${Math.round(c.t75)}분). 이후 중심 온도를 온도계로 확인하세요.`:c.t75===null?'17시까지 75℃에 도달하지 않습니다. 이 조건에서는 안전한 조리가 되지 않습니다.':`5~60℃에 ${Math.round(c.t60)}분 동안 머뭅니다. 2시간을 넘으므로 안전한 조리가 되지 않습니다.`;
  $('hN').textContent='음식 1kg을 15℃에서 넣고 상자의 방향을 태양에 맞춘 맑은 날의 계산입니다. 풍속은 2m/s입니다.'};
const L0=j=>-2+(j+.5)*D.L/5;
$('hP').addEventListener('input',()=>$('hA').checked=false);['hK','hS','hT','hP','hI','hA'].forEach(i=>$(i).addEventListener('input',hero));hero()}

// ── 요약 ──
const noon=k=>{const s=sunAt(SKY[k].dec,12),w=skyAt(k,12);return{q:absorbed(s.alt,bestPhi(s.alt),w.dni,w.dhi).q,Ta:w.Ta}},env0=k=>({v:V0,...noon(k)});
{const n=env0(2);$('fT').textContent=Math.round(Tmax(n.q,n.Ta,{v:V0}))+'℃';$('fM').textContent=Math.round(cook(sim(2,10),10).t75)+'분'}
$('vB').innerHTML=SKY.map((s,k)=>{const n=env0(k);return`<tr><td>${s.n}</td><td>${f1(Tmax(n.q,n.Ta,{v:V0}))}℃</td><td>${f1(run(()=>n,{m:0,p0:n.Ta,t1:8*3600}).at(-1)[1])}℃</td></tr>`}).join('');

// ── 계절과 시각 ──
const season=()=>{const m=+$('sM').value;$('sO').textContent=m+'kg';$('sBody').innerHTML=[9,10,11,12,13,14,15].map(h=>`<tr><td><b>${h}시</b></td>${SKY.map((_,k)=>{const c=cook(sim(k,h,{m,dt:120}),h);return c.ok?`<td>${Math.round(c.t75)}분</td>`:`<td class="no">${c.t75===null?'도달하지 않음':`${Math.round(c.t75)}분, 너무 느림`}</td>`}).join('')}</tr>`).join('')};
$('sM').oninput=season;season();
// 달마다의 비율(%)은 NASA POWER의 하루하루 자료를 sim.js로 계산해 얻은 값이다. 3,650일, 10시에 15℃로 넣고 16시까지
const MON={full:[41,55,60,63,68,63,50,59,66,66,45,38],half:[50,61,65,66,71,70,60,65,70,74,53,45]};
$('mHead').innerHTML=`<tr><th>음식의 양</th>${MON.full.map((_,i)=>`<th>${i+1}월</th>`).join('')}</tr>`;
$('mBody').innerHTML=[['1kg',MON.full],['0.5kg',MON.half]].map(([n,l])=>`<tr><td><b>${n}</b></td>${l.map(v=>`<td>${v}%</td>`).join('')}</tr>`).join('');

// ── 계산기 ──
const calc=()=>{const dni=num('cD',0,1100),dhi=num('cH',0,500),alt=num('cE',5,85)*RAD,Ta=num('cA',-15,40),v=num('cV',0,10),ins=num('cI',0,150),m=num('cM',0,4),p=$('cP').value,phi=p==='auto'?bestPhi(alt):p==='none'?null:+p,a=absorbed(alt,phi,dni,dhi),T=Tmax(a.q,Ta,{ins,v}),l=loss(T,Ta,{ins,v});
  const K=430/Math.max(60,a.q),B=(y,L)=>{let x=110;return L.map(([v,c])=>{const w=Math.max(0,v)*K,s=`<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="54" fill="${c}" stroke="var(--ink)" stroke-width="1.5"/>`+(w>34?`<text x="${(x+w/2).toFixed(1)}" y="${y+33}" text-anchor="middle" font-size="17" font-weight="700" fill="#17160f">${Math.round(v)}W</text>`:'');x+=w;return s}).join('')},t=(x,y,s,c='var(--ink)',an='start',w=400)=>`<text x="${x}" y="${y}" text-anchor="${an}" font-size="16" font-weight="${w}" fill="${c}">${s}</text>`,key=(x,y,c,s)=>`<rect x="${x}" y="${y-13}" width="16" height="16" fill="${c}" stroke="var(--ink)"/>`+t(x+24,y,s);
  $('cs').innerHTML=t(98,58,'흡수한 열','var(--ink)','end',700)+B(24,[[a.qb,'#ffd21f'],[a.qr,'#f08a4b'],[a.qd,'#bcd8ea']])+key(110,106,'#ffd21f','직접')+key(210,106,'#f08a4b','반사')+key(310,106,'#bcd8ea','산란광')
   +t(98,194,'손실','var(--ink)','end',700)+B(160,[[l.top,'#8fc9cf'],[l.wall,'#d2c67a'],[l.edge,'#d9b48c']])+key(110,242,'#8fc9cf','유리 창')+key(230,242,'#d2c67a','단열재')+key(350,242,'#d9b48c','테두리와 틈')
   +t(110,290,`흡열판 ${Math.round(T)}℃, 아래 유리 ${Math.round(l.g1)}℃, 위 유리 ${Math.round(l.g2)}℃`,'var(--ink)','start',700)+t(110,316,phi===null?'반사판 없음':`반사판 ${phi}°`);
  $('cT').textContent=`흡수한 열 ${Math.round(a.q)}W, 빈 상자의 최고 온도 ${Math.round(T)}℃`;
  if(m>0){const L=run(()=>({q:a.q,Ta,v}),{m,T0:15,p0:Ta,t1:8*3600,dt:120,ins}),g=x=>{const r=reach(L,x);return r===null?null:Math.round(r/60)},b=g(75),d=g(85),s6=g(60),ok=b!==null&&s6!==null&&s6<=120;
    $('cR').textContent=(b===null?`음식 ${m}kg은 8시간 안에 75℃에 도달하지 않습니다.`:d===null?`음식 ${m}kg은 ${b}분 뒤 75℃에 도달하지만 85℃에는 도달하지 않습니다.`:`음식 ${m}kg은 ${b}분 뒤 75℃, ${d}분 뒤 85℃에 도달합니다.`)+' '+(ok?'60℃까지 2시간이 걸리지 않습니다.':'2시간 안에 60℃를 넘지 못하거나 75℃에 도달하지 않으므로 안전한 조리가 되지 않습니다.');$('cR').style.color=ok?'':'var(--red)'}
  else{$('cR').textContent='음식을 넣지 않은 상자입니다. 비운 채 햇빛에 두면 유리틀의 나무가 과열됩니다.';$('cR').style.color=''}};
['cD','cH','cE','cP','cA','cV','cI','cM'].forEach(i=>$(i).addEventListener('input',calc));calc();
}
