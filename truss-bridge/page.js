// 트러스 다리 페이지: 첫 화면의 부재력 시뮬레이션, 도면, 조립도, 3D, 하중 시험 기록표, 파괴 하중 계산기
{
const N3=TRUSS.nodes,MB=TRUSS.members,H=D.h,f1=(v,n=3)=>String(+(+v).toPrecision(n)),RED='light-dark(#c8201c,#ff7a6b)',BLU='light-dark(#1550a8,#8db8ff)',lim=limits();
drawParts(PARTS,'truss-bridge-parts','목공 풀, 바스우드 각재 3×3×600mm 10개, 바스우드 5×10×600mm 2개, 판지 1mm A4 2장, 판지 2mm A4 1장');

// ── 부품 도면 ── 도면의 y는 아래로 늘어나므로 3D의 y에 음수를 붙인다
const bar=(i,j,cut=D.gap)=>{const[a,b]=[N3[i],N3[j]].map(([x,y])=>[x,-y]),l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1]*D.a/2,u[0]*D.a/2],p=(q,t,s)=>[q[0]+u[0]*t+n[0]*s,q[1]+u[1]*t+n[1]*s];return[p(a,cut,1),p(b,-cut,1),p(b,-cut,-1),p(a,cut,-1)]};
const gus=n=>(n===0?GUSB:n===4?GUSB.map(([a,b])=>[-a,b]):n<4?GUSA:GUSA.map(([a,b])=>[a,-b])).map(([a,b])=>[a+N3[n][0],-(b+N3[n][1])]);
const dash=(s,p)=>p.forEach((a,i)=>s.hidden(...a,...p[(i+1)%p.length]));
const trussOn=s=>{s.rect(-D.over,-1.5,D.top,3).rect(D.p/2-D.reach,H-1.5,D.bot,3);for(let k=7;k<15;k++)s.poly(bar(...MB[k])).center(N3[MB[k][0]][0],-N3[MB[k][0]][1],N3[MB[k][1]][0],-N3[MB[k][1]][1]);N3.forEach(([x,y],n)=>{dash(s,gus(n));s.cross(x,-y,7)});return s};
const TL=trussOn(sheet({w:274,h:142,x:-28,y:-20,k:3.7}));
TL.dimH(0,120,-11,-2).dimH(120,240,-11,-2).dimH(-20,0,-11,-2).dimV(0,H,-14,0,'103.9').dimH(60,180,116,H+2).dimH(34,60,116,H+2).text(180,42,'왼쪽 절반',{w:700,z:17}).text(180,52,'세로 표시에서 오른쪽과 맞춤').text(14,30,'B형',{an:'end'}).text(120,34,'A형').text(60,H-28,'A형').leader(92,55.4,100,72,'60°').line(240,-20,240,-8).line(240,112,240,122);
const TR=trussOn(sheet({w:274,h:142,x:234,y:-20,k:3.7}));
TR.dimH(240,360,-11,-2).dimH(360,480,-11,-2).dimH(480,500,-11,-2).dimH(300,420,116,H+2).dimH(420,446,116,H+2).text(300,42,'오른쪽 절반',{w:700,z:17}).text(300,52,'세로 표시에서 왼쪽과 맞춤').line(240,-20,240,-8).line(240,112,240,122);
const down=P=>P.map(([a,b])=>[a,-b]);
const ga=sheet({w:92,h:52,x:-46,y:-14,k:5});ga.poly(down(GUSA)).cross(0,0,9);[-1,1].forEach(s=>ga.center(0,0,s*13,22.5));ga.dimH(-26,26,-7,-2).dimH(-15,15,31,23).dimV(-1.5,23,36,26,'24.5').dimV(-1.5,2,-34,-26,'3.5').text(0,9,'절점',{});
const gb=sheet({w:92,h:58,x:-42,y:-20,k:5});gb.poly(down(GUSB)).cross(0,0,9).center(0,0,13,22.5).dimH(-20,26,-14,-2).dimH(-20,0,-7,-2).dimH(0,26,-7,-2).dimH(9,15,31,23).dimV(-1.5,23,38,26,'24.5').dimH(-20,-2,12,2).dimV(-1.5,1.5,-30,-20,'3');
const nest=sheet({w:190,h:242,x:-27.5,y:-4,k:3}).cut('GI, GO: A x28, B x8',0,s=>{for(let r=0;r<9;r++)for(let c=0;c<4;c++){const P=r<7?GUSA:GUSB,x=c*45,y=r*26.5,up=c%2===0;s.poly(P.map(([a,b])=>up?[x+a,y+1.5-b]:[x-a,y+23+b]))}});for(let r=0;r<9;r++)for(let c=0;c<4;c++)nest.text(c*45,r*26.5+14,r<7?'A':'B',{});
const ct=sheet({w:560,h:112,x:-20,y:-12,k:2});
[[D.top,'위현재 (다리 전체 2개)',[20,140,260,380,500]],[D.bot,'아래현재 (2개)',[26,146,266,386]],[D.dl,'사재 (16개)',[]],[D.brace.l,'가새 (6개)',[]]].forEach(([l,t,m],i)=>{const y=i*32,x=i===3?240:0,Y=i===3?64:y;ct.rect(x,Y,l,3).dimH(x,x+l,Y+16,Y+4);ct.text(x,Y-4,t,{an:'start',w:700});m.forEach(v=>ct.center(v,Y-2,v,Y+5))});
const bm=sheet({w:140,h:46,x:-14,y:-10,k:4});bm.rect(0,0,100,10).rect(0,20,100,5).dimH(0,100,-3,0).dimV(0,10,108,100).dimV(20,25,108,100);[10,90].forEach(x=>bm.center(x,-1,x,27));bm.dimH(10,90,32,26);
const dk=sheet({w:158,h:128,x:-14,y:-12,k:3.4});dk.poly([[0,0],[118,0],[118,46],[102,46],[102,54],[118,54],[118,100],[0,100]]).dimH(0,118,-4,0).dimV(0,100,-6,0).dimH(102,118,64,55).dimV(46,54,130,118);
const lb=sheet({w:158,h:58,x:-14,y:-12,k:4});lb.poly([[0,0],[46,0],[46,3],[54,3],[54,0],[100,0],[100,20],[0,20]]).dimH(0,100,30,20).dimV(0,20,-6,0).dimH(46,54,-4,0).dimV(0,3,66,54);lb.rect(110,0,20,20).dimH(110,130,30,20).text(120,-4,'옆모습');
drawSheets($('sheets'),[
 {ref:'TC',name:'트러스 원도, 왼쪽 절반',mat:'종이에 1:1로 인쇄',q:1,s:TL,print:1,wide:1,note:'파선은 거싯입니다. 오른쪽 절반과 가운데 절점(위아래의 굵은 세로 표시)을 맞춰 붙입니다.'},
 {ref:'TC',name:'트러스 원도, 오른쪽 절반',mat:'종이에 1:1로 인쇄',q:1,s:TR,print:1,wide:1,note:'왼쪽 절반과 좌우 대칭입니다.'},
 {ref:'TC',name:'3×3 각재 재단도',mat:'바스우드 3×3',q:1,s:ct,wide:1,note:'빨간 표시는 절점의 위치입니다. 사재와 가새는 끝을 직각으로 자릅니다.'},
 {ref:'GI',name:'거싯 A형',mat:'판지 1mm',q:28,s:ga,note:'양 끝의 위쪽 절점을 뺀 모든 절점에 씁니다. 아래쪽 절점에서는 위아래를 뒤집습니다.'},
 {ref:'GI',name:'거싯 B형',mat:'판지 1mm',q:8,s:gb,note:'양 끝의 위쪽 절점에 씁니다. 왼쪽 아래를 비워 현재가 받침대에 직접 닿게 합니다.'},
 {ref:'GI',name:'거싯 전개도',mat:'판지 1mm, A4 1장',q:1,s:nest,print:1,note:'A형 28장과 B형 8장입니다. 판지에 붙이고 칼로 자릅니다. DXF에는 36장이 모두 들어 있으므로 한 번만 절단합니다.'},
 {ref:'XB',name:'가로보와 아래 가로대',mat:'바스우드 5×10',q:9,s:bm,note:'빨간 선은 두 트러스의 중심선입니다.'},
 {ref:'DK',name:'상판',mat:'판지 2mm',q:4,s:dk,note:'홈으로 하중 시험의 끈이 지나갑니다.'},
 {ref:'LB',name:'하중봉',mat:'목재 20×20',q:1,s:lb,note:'가운데 홈이 끈의 위치를 고정합니다.'}]);

// ── 조립도 ──
const A=sheet({w:836,h:350,x:-94,y:-56,k:1.45}),F='var(--panel)',S=D.bar.s;
A.part('ST',s=>s.rect(-62,1.5,60,136,0,F).rect(482,1.5,60,136,0,F)).part('RP',s=>s.line(228.5,-27,228.5,-8.5).line(251.5,-27,251.5,-8.5).line(228.5,-8.5,238.5,135).line(251.5,-8.5,241.5,135).circle(240,141,6)).part('TC',s=>s.rect(-20,-1.5,520,3,0,F)).part('BC',s=>s.rect(34,H-1.5,412,3,0,F)).part('DG',s=>{for(let k=7;k<15;k++)s.poly(bar(...MB[k]),true,F)}).part('GO',s=>N3.forEach((_,n)=>s.poly(gus(n),true,'color-mix(in srgb,var(--sign) 45%,transparent)')));
A.part('XB',s=>[0,1,2,3,4].forEach(i=>s.rect(i*120-5,-6.5,10,5,0,F))).part('DK',s=>[0,1,2,3].forEach(i=>s.rect(i*120+1,-8.5,118,2,0,F))).part('BS',s=>[60,180,300,420].forEach(x=>s.rect(x-5,H+1.5,10,5,0,F))).part('BB',s=>s.rect(56,H+6.5,128,3,0,F).rect(296,H+6.5,128,3,0,F)).part('LB',s=>s.rect(230,-28.5,20,20,0,F));
A.dimH(0,480,-38,-10).dimV(0,H,-78,-64,'103.9').dimH(-2,482,131,60,' ').text(60,127,'받침대 간격 484',{c:'var(--blue)'}).balloon(-40,60,-40,96,'ST').balloon(60,-7.5,40,-26,'DK').balloon(120,-4,150,-26,'XB').balloon(300,0,300,-26,'TC').balloon(240,-22,204,-26,'LB').balloon(330,52,346,76,'DG').balloon(130,12,146,34,'GO').balloon(360,H,384,86,'BC').balloon(420,H+4,452,H-4,'BS').balloon(340,H+8,340,146,'BB').balloon(239,124,206,146,'RP').text(400,150,'정면',{w:700});
// 위에서 본 모습
const oy=216,Z=z=>oy+z;[-40,40].forEach(z=>A.part(z>0?'TC':'T2',s=>s.rect(-20,Z(z-1.5),520,3,0,F)));[-1,1].forEach(q=>A.part(q>0?'GO':'T2',s=>N3.slice(0,5).forEach(([x],i)=>{const a=i?-26:-20,b=i<4?26:20;s.rect(x+a,Z(q*40+1.5),b-a,1).rect(x+a,Z(q*40-2.5),b-a,1)})));
A.part('TB',s=>[0,1,2,3].forEach(i=>{const c=Math.cos(Math.atan2(66,120)),n=Math.sin(Math.atan2(66,120)),L=D.brace.l/2,x=60+i*120;s.poly([[-L,-1.5],[L,-1.5],[L,1.5],[-L,1.5]].map(([a,b])=>[x+a*c-b*n,Z(a*n+b*c)]),true,F)})).part('XB',s=>[0,1,2,3,4].forEach(i=>s.rect(i*120-5,Z(-50),10,100,0,F))).part('DK',s=>s.poly([[361,-50],[479,-50],[479,50],[361,50],[361,4],[377,4],[377,-4],[361,-4]].map(([a,b])=>[a,Z(b)]),true,F));
A.dimV(Z(-40),Z(40),-40,-22,'80').dimV(Z(-50),Z(50),-60,-6).balloon(60,Z(0),36,Z(14),'TB').balloon(180,Z(-40),204,Z(-22),'T2').balloon(420,Z(20),420,Z(20),'DK').text(240,Z(68),'위에서 본 모습 (상판은 오른쪽 한 칸만 표시)',{w:700});
// 가운데 절점의 단면
const cx=650,C=(ref,x0,y0,x1,y1)=>A.part(ref,s=>s.rect(cx+x0,y0,x1-x0,y1-y0,0,F));
C('DK',-50,-8.5,50,-6.5);C('XB',-50,-6.5,50,-1.5);C('LB',-50,-28.5,50,-8.5);C('BS',-50,H+1.5,50,H+6.5);[-40,40].forEach((x,i)=>{const r=i?['TC','DG','BC','GI','GO']:['T2','T2','T2','T2','T2'];C(r[1],x-1.5,1.5,x+1.5,H-1.5);C(r[0],x-1.5,-1.5,x+1.5,1.5);C(r[2],x-1.5,H-1.5,x+1.5,H+1.5);for(const[a,b]of[[-1.5,23],[H-23,H+1.5]]){C(r[3],x-2.5,a,x-1.5,b);C(r[4],x+1.5,a,x+2.5,b)}});
A.part('RP',s=>s.line(cx,-25.5,cx,130)).dimH(cx-40,cx+40,H+24,H+8,'80').balloon(cx+42,14,cx+66,30,'GO').balloon(cx+38,14,cx+16,30,'GI').balloon(cx-40,52,cx-64,52,'T2').balloon(cx-30,-18,cx-66,-20,'LB').balloon(cx+46,-4,cx+72,-6,'XB').text(cx,150,'가운데 절점의 단면',{w:700}).text(cx,190,'하중의 전달 경로',{w:700}).text(cx,206,'하중봉 → 상판 → 가로보').text(cx,220,'→ 위쪽 절점 → 사재와 현재').text(cx,234,'→ 양 끝 절점 → 받침대');
$('asm').innerHTML=A.svg('트러스 다리 조립도');
const pick=mechPick(PARTS,'TC');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:bridgeBuild,pick,rate:1,zoom:1.12});mechFigures('truss-bridge',PARTS,STEPS,bridgeBuild);

// ── 첫 화면: 하중의 위치와 크기에 따른 부재력 ──
const k=1.24,ox=52,oy0=116,PX=([x,y])=>[ox+x*k,oy0-y*k],num=v=>Math.abs(v)<.05?'0':(v>0?'+':'−')+(Math.abs(v)<9.95?Math.abs(v).toFixed(1):Math.abs(v).toFixed(0));
const tx=(x,y,s,c='var(--ink)',z=20,w=700,an='middle')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${an}" font-size="${z}" font-weight="${w}" fill="${c}" style="paint-order:stroke" stroke="var(--board)" stroke-width="5" stroke-linejoin="round">${s}</text>`;
const up=(x,y,l,c)=>`<path d="M${x} ${y+l}V${y+10}" stroke="${c}" stroke-width="5"/><path d="M${x} ${y}l-9 15h18z" fill="${c}"/>`;
const hero=()=>{const x=+$('lx').value,kg=+$('kg').value,W=kg*g9,s=forcesAt(x,W),N=s.N,big=Math.max(...N.map(Math.abs),1e-9);let o='<rect width="700" height="412" rx="12" fill="var(--board)"/>',lab='';
  const use=N.map(v=>Math.max(v<0?-v/lim.buckle:v/lim.tear,Math.abs(v)/lim.joint)),w=use.indexOf(Math.max(...use));
  o+=[[-62,60],[482,60]].map(([a,b])=>`<rect x="${ox+a*k}" y="${oy0+2}" width="${b*k}" height="150" fill="light-dark(#cdbd9b,#4a4230)"/>`).join('')+`<path d="M${ox-20*k} ${oy0-11}H${ox+500*k}" stroke="var(--soft)" stroke-width="4"/>`+[0,1,2,3,4].map(i=>`<rect x="${ox+i*120*k-6}" y="${oy0-9}" width="12" height="7" fill="light-dark(#8c6a42,#c79a5b)"/>`).join('');
  o+=`<path d="M${ox-20*k} ${oy0}H${ox}M${ox+480*k} ${oy0}H${ox+500*k}" stroke="var(--soft)" stroke-width="4"/>`;
  MB.forEach(([i,j],m)=>{const a=PX(N3[i]),b=PX(N3[j]),v=N[m],q=Math.abs(v)/big,c=Math.abs(v)<.05?'var(--soft)':v>0?RED:BLU,bow=v<0&&-v>lim.buckle?16:0,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,ny=-(b[0]-a[0])/l,g=nx||ny>0?1:-1;
    o+=`<path d="M${a}Q${mx+nx*bow*2*g} ${my+ny*bow*2*g} ${b}" fill="none" stroke="${c}" stroke-width="${(3+q*9).toFixed(1)}" stroke-linecap="round" opacity="${(.45+.55*q).toFixed(2)}"/>`;
    lab+=m<4?tx(mx,my+30,num(v),c):m<7?tx(mx,my+30,num(v),c):tx(mx,my+6,num(v),c)});
  o+=N3.map(p=>PX(p)).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="var(--board)" stroke="var(--ink)" stroke-width="2.5"/>`).join('')+lab;
  const X=ox+x*k,z=22+kg*1.6;o+=`<rect x="${(X-z/2-8).toFixed(1)}" y="${oy0-14-z}" width="${z+16}" height="${z}" rx="4" fill="var(--ink)"/>`+tx(Math.max(46,Math.min(654,X)),oy0-22-z,kg+'kg');
  [[0,s.R[1]],[480,s.R[2]]].forEach(([p,r])=>{const a=ox+p*k-(p?-22:22);o+=up(a,oy0+16,22+r*2,'var(--ink)')+tx(p?690:10,oy0+186,'반력 '+f1(r)+'N','var(--ink)',19,700,p?'end':'start')});
  o+=tx(24,342,'+ 인장',RED,20,700,'start')+tx(114,342,'− 압축',BLU,20,700,'start')+tx(676,342,'단위 N, 트러스 한 면의 값','var(--ink)',17,400,'end');
  const r=use[w]*100;o+=tx(24,374,use[w]<1e-6?'부재력 없음':`${NAME(w)}: 한계의 ${Math.round(r)}%`,'var(--ink)',20,700,'start')+`<rect x="24" y="386" width="652" height="12" rx="6" fill="var(--line)"/><rect x="24" y="386" width="${Math.min(652,652*use[w])}" height="12" rx="6" fill="${r>=100?RED:'var(--ink)'}"/>`;
  $('hs').innerHTML=o;$('lxo').textContent=x+'mm';$('kgo').textContent=kg+'kg';
  const idle=use[w]<1e-6;$('say').textContent=kg&&idle?'하중이 받침대의 바로 위에 있어 부재에 힘이 생기지 않습니다.':kg?(r>=100?`예상 파괴 하중을 넘었습니다. ${NAME(w)}에 ${f1(Math.abs(N[w]))}N의 압축력이 작용해 좌굴 하중 ${f1(lim.buckle)}N보다 큽니다. `:`가장 위험한 부재는 ${NAME(w)}이고 ${N[w]<0?'압축력':'인장력'} ${f1(Math.abs(N[w]))}N이 작용합니다. `)+`이 위치의 예상 파괴 하중은 ${(kg/use[w]).toFixed(1)}kg입니다.`:'하중을 올리면 부재력이 나타납니다.'};
$('lx').oninput=$('kg').oninput=hero;hero();

// ── 파괴 하중 계산기, 절점법과 단면법 비교 ──
const val=i=>Math.max(1e-6,+$(i).value||0),opt=(o={})=>({E:val('cE'),a:val('cA'),L:val('cL'),K:val('cK'),lap:val('cJ'),tau:val('cT'),...o}),recs=[];
const calc=()=>{const l=failAt(opt()).map(([n,w])=>[n,w/g9]),m=Math.min(...l.map(v=>v[1])),q=Math.max(...l.map(v=>v[1])),w=l.find(v=>v[1]===m),r=l.filter(v=>v!==w).sort((a,b)=>a[1]-b[1])[0];
  $('cM').innerHTML=l.map(([n,v])=>`<div${v===m?' class="min"':''}><span>${n}</span><i style="width:${Math.max(1,v/q*100).toFixed(1)}%"></i><span>${f1(v)}kg</span></div>`).join('');
  $('cO').textContent=`예상 파괴 하중 ${m.toFixed(1)}kg: ${w[0]}`;$('cS').textContent=`좌굴 하중은 부재 하나에 ${f1(limits(opt()).buckle)}N, 사재 접합부는 ${f1(limits(opt()).joint)}N입니다. 다음으로 약한 곳은 ${r[0]}(${r[1].toFixed(1)}kg)입니다. 절점 간격을 바꿔도 트러스의 각도는 60°로 유지합니다.`;recs.forEach(f=>f())};
['cE','cA','cL','cK','cJ','cT'].forEach(i=>$(i).oninput=calc);
const n2=v=>(v<0?'−':'+')+Math.abs(v).toFixed(2),chk=()=>{const x=+$('lx').value,W=(+$('kg').value||8)*g9,a=forcesAt(x,W).N,b=sectionAt(x,W);$('chk').innerHTML='<thead><tr><th>부재</th><th>절점법 (N)</th><th>단면법 (N)</th></tr></thead><tbody>'+[0,1,4,5,7,8,9,10].map(i=>`<tr><td>${NAME(i)}</td><td>${n2(a[i])}</td><td>${n2(b[i])}</td></tr>`).join('')+'</tbody>';$('chkO').textContent=`첫 화면의 하중(${x}mm 위치, ${W/g9}kg)으로 계산한 왼쪽 절반의 부재력입니다. 부재 15개에서 두 방법의 차이는 가장 큰 값이 ${Math.max(...a.map((v,i)=>Math.abs(v-b[i]))).toFixed(6)}N입니다.`};
['lx','kg'].forEach(i=>$(i).addEventListener('input',chk));chk();

// ── 재료 시험 ──
const mats2=()=>{const a=val('cA'),E=12*val('eM')*g9*val('eL')**2/(Math.PI**2*a**4),t=val('jM')*g9/(2*a*val('jL'));$('eO').innerHTML=`<strong>탄성 계수 ${f1(E)}MPa</strong>. 12 × 좌굴 하중 × 길이² ÷ (π² × 두께⁴), 두께 ${a}mm로 계산했습니다.`;$('jO').innerHTML=`<strong>전단 강도 ${f1(t)}MPa</strong>. 하중 ÷ (판지 2장 × 각재 폭 ${a}mm × 겹친 길이)로 계산했습니다.`;return[E,t]};
['eM','eL','jM','jL','cA'].forEach(i=>$(i).addEventListener('input',mats2));mats2();
$('use').onclick=()=>{const[E,t]=mats2();$('cE').value=Math.round(E);$('cT').value=+t.toFixed(3);calc();$('useO').textContent=`${$('cO').textContent}`};

// ── 기록표 ── 입력값은 브라우저에 저장한다
const KEY='truss-bridge-test';let rec={};try{rec=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(rec))}catch{}},esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const WHERE=failAt().map(f=>f[0]);
const table=()=>{recs.length=0;
  $('log').innerHTML=[2,4,6,7,...Array.from({length:25},(_,i)=>8+i/2).filter(v=>v!==8.5)].map((v,i)=>`<tr><td><input type="number" step=".1" min="0" data-r="w${i}" aria-label="${i+1}번째 하중" value="${esc(rec['w'+i]??v)}"></td><td><input type="number" step=".5" min="0" data-r="d${i}" aria-label="${i+1}번째 처짐" value="${esc(rec['d'+i])}"></td><td><input class="w" data-r="n${i}" aria-label="${i+1}번째 관찰" style="font:inherit;min-height:44px;border:2px solid var(--ink);border-radius:6px;padding:6px 10px;background:var(--bg);color:var(--ink)" value="${esc(rec['n'+i])}"></td></tr>`).join('');
  $('cmp').innerHTML=[1,2,3].map(i=>`<tr><td>${i}</td><td><input type="number" step=".1" min="0" data-r="f${i}" aria-label="시험 ${i}의 파괴 하중" value="${esc(rec['f'+i])}"></td><td><select data-r="p${i}" aria-label="시험 ${i}에서 먼저 파괴된 곳">${WHERE.map((n,k)=>`<option value="${k}"${+(rec['p'+i]||0)===k?' selected':''}>${n}</option>`).join('')}</select></td><td id="e${i}"></td><td id="q${i}"></td><td id="k${i}"></td></tr>`).join('');
  [1,2,3].forEach(i=>recs.push(()=>{const m=+(rec['p'+i]||0),W=+rec['f'+i],p=failAt(opt())[m][1]/g9,p1=failAt(opt({K:1}))[m][1]/g9;$('e'+i).textContent=p.toFixed(1);$('q'+i).textContent=W>0?(W/p).toFixed(2):'';$('k'+i).textContent=W>0&&m<2?Math.sqrt(p1/W).toFixed(2):W>0?'해당 없음':''}));recs.forEach(f=>f())};
table();calc();
$('rec').addEventListener('input',e=>{const r=e.target.dataset.r;if(r){rec[r]=e.target.value;keep();recs.forEach(f=>f())}});
$('recC').onclick=()=>{if(confirm('기록표의 값을 모두 지울까요?')){rec={};keep();table()}};
$('recP').onclick=()=>{const c=$('rec').cloneNode(true);c.querySelectorAll('input,select').forEach(e=>{const s=e.tagName==='SELECT'?WHERE[+(rec[e.dataset.r]||0)]:rec[e.dataset.r]??(e.dataset.r[0]==='w'?e.getAttribute('value'):'');e.replaceWith(document.createTextNode(s))});c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
  const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.append(f);const d=f.contentDocument;d.open();d.write('<!DOCTYPE html><meta charset="utf-8"><title>트러스 다리 하중 시험 기록표</title><style>body{font:14px sans-serif}table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:6px 8px;text-align:left;height:20px}</style><h1 style="font-size:18px">트러스 다리 하중 시험 기록표</h1><p>날짜:</p>'+c.innerHTML);d.close();setTimeout(()=>{f.contentWindow.print();setTimeout(()=>f.remove(),60000)},300)};
}
