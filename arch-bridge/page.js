// 아치교 페이지: 첫 화면의 추력선 시뮬레이션, 도면, 조립도, 3D, 하중 시험 기록표, 안전율 계산기
{
const f1=(v,n=3)=>String(+(+v).toPrecision(n)),RED='light-dark(#c8201c,#ff7a6b)',BLU='light-dark(#1550a8,#8db8ff)',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),down=P=>P.map(([a,b])=>[a,-b]);
drawParts(PARTS,'arch-bridge-parts','사포 P120 A4 2장, 양면테이프, 목공 풀, 구조목 2×4 1.2m 1개, 합판 5mm A3 1장, 합판이나 집성목 18mm 760×120mm 1장, 목재 20×20mm 600mm 1개');

// ── 부품 도면 ── 도면의 y는 아래로 늘어나므로 3D의 y에 음수를 붙인다
const[wi,wo]=D.cut,sl=(wo-wi)/2,t=D.t,one=v=>v.toFixed(1),trap=(x,flip)=>flip?[[x-sl,t],[x+wi+sl,t],[x+wi,0],[x,0]]:[[x-sl,0],[x+wi+sl,0],[x+wi,t],[x,t]];
const bk=sheet({w:200,h:78,x:-24,y:-18,k:3.95});
bk.poly(trap(0)).dimH(-sl,wi+sl,-7,-1,one(wo)).dimH(0,wi,50,t+1,one(wi)).dimV(0,t,-14,-4).hidden(wi,t,wi,-1).leader(wi+sl*.45,14,62,20,D.cutA.toFixed(2)+'°').rect(78,0,D.b,t).dimH(78,78+D.b,50,t+1).text(wi/2,18,'앞면').text(78+D.b/2,20,'옆면 (이음면)');
const pitch=(wi+wo)/2+2,nb=sheet({w:276,h:62,x:-15,y:-10,k:3.8});
nb.line(-8,0,258,0).line(-8,t,258,t);for(let i=0;i<5;i++)nb.poly(trap(i*pitch,i%2===1)).text(i*pitch+wi/2,t/2+2,i%2?'윗변이 아래':'윗변이 위');nb.dimV(0,t,-6,-3).text(125,48,'본 사이의 틈 2mm는 톱날이 지나는 자리입니다.');
const abS=[[0,0],[D.ab.l,0],[D.ab.l,-D.ab.h],[D.ab.h*D.slope,-D.ab.h]],ab=sheet({w:176,h:82,x:-22,y:-58,k:4.4});
ab.poly(abS).dimH(0,D.ab.l,12,1).dimH(0,D.ab.h*D.slope,-46,-39,one(D.ab.h*D.slope)).dimV(-D.ab.h,0,122,111).hidden(0,0,0,-D.ab.h).leader(9,-12,-6,-20,'36.9°');D.ab.sx.forEach(x=>ab.center(x-D.toe,2,x-D.toe,-29));ab.dimH(0,D.ab.sx[0]-D.toe,19,2,'38.8').dimH(D.ab.sx[0]-D.toe,D.ab.sx[1]-D.toe,19,2).text(21,-13,'비탈면',{an:'start'});
const B=D.base,bp=sheet({w:852,h:206,x:-426,y:-84,k:1.4});
bp.rect(-B.l/2,-B.w/2,B.l,B.w).center(0,-B.w/2-6,0,B.w/2+6).dimH(-B.l/2,B.l/2,100,B.w/2).dimV(-B.w/2,B.w/2,-398,-B.l/2);
[-1,1].forEach(s=>{const x0=s*(D.toe+(s<0?.6:0));bp.rect(Math.min(x0,x0+s*D.ab.l),-D.b/2,D.ab.l,D.b).hidden(s*D.gap/2,-B.w/2,s*D.gap/2,B.w/2);D.ab.sx.forEach(x=>[-1,1].forEach(z=>bp.circle(s*x,z*D.ab.sz,2.25).cross(s*x,z*D.ab.sz,6)))});
bp.dimH(-D.toe-.6,D.toe,-66,-D.b/2,'473').dimH(-D.gap/2,D.gap/2,80,B.w/2).dimH(0,D.ab.sx[0],36,D.ab.sz).dimH(0,D.ab.sx[1],50,D.ab.sz).dimV(-D.ab.sz,D.ab.sz,-216,-270).dia(D.ab.sx[1],-D.ab.sz,2.25,372,-70,'8-Ø4.5').text(-110,-16,'받침 블록의 자리').text(-110,12,'파선은 받침대의 모서리');
const ribAt=(s,x,y,f=1)=>{const P=RIB.map(([a,b])=>[x+(f>0?a-D.rib.x0:D.rib.x1-a),y-(b-D.rib.y)]);s.poly(P);return P},rb=sheet({w:256,h:112,x:-24,y:-86,k:4.4}),RP=ribAt(rb,0,0);
rb.dimH(0,D.rib.x1-D.rib.x0,16,1).dimV(-(RIB.at(-1)[1]-D.rib.y),0,-10,0,one(RIB.at(-1)[1]-D.rib.y)).dimV(-(RIB[2][1]-D.rib.y),0,212,201,one(RIB[2][1]-D.rib.y));
RIB.slice(3,-1).forEach(([x,y])=>{const a=x-D.rib.x0,b=y-D.rib.y;rb.center(a,2,a,-b-2).text(a,8,one(a),{c:'var(--blue)'});if(a>10)rb.text(a+2,-b-5,one(b),{c:'var(--blue)',an:'start'})});D.tie.x.forEach(x=>rb.rect(x-D.rib.x0-D.tie.s/2,-D.tie.s,D.tie.s,D.tie.s));rb.text(D.tie.x[0]-D.rib.x0,-D.tie.s-3,'가로 막대');
const W=D.wedge,wd=sheet({w:176,h:62,x:-24,y:-22,k:4.4});
wd.poly([[0,0],[W.l,-6],[W.l,4],[0,4]]).dimH(0,W.l,-14,-6).dimV(0,4,-6,0).dimV(-6,4,132,121).rect(0,22,W.l,W.w).line(0,27,W.l,27).dimV(22,32,132,121).text(60,18.5,'위에서 본 모습: 두 겹');
const nw=D.rib.x1-D.rib.x0,nh=RIB.at(-1)[1]-D.rib.y,ns=sheet({w:412,h:222,x:-4,y:-6,k:2.8});
const ribs=[[0,nh,1],[nw+4,nh,-1],[0,nh*2+5,1],[nw+4,nh*2+5,-1]];
ns.cut('FR x4, WD x16, TS x1',0,c=>{ribs.forEach(r=>ribAt(c,...r));for(let i=0;i<16;i++){const x=(i%6<2?0:i%6<4?1:2)*128,y=nh*2+13+Math.floor(i/6)*20,u=i%2;c.poly((u?[[0,12],[W.l,6],[W.l,16],[0,16]]:[[0,0],[W.l,0],[W.l,4],[0,10]]).map(([a,b])=>[x+a,y+b]))}c.rect(264,nh*2+57,D.b,D.strip.s)});
ribs.forEach(([x,y,f])=>ns.text(x+(f>0?70:nw-70),y-22,'틀 판'));ns.text(264+D.b/2,nh*2+68,'멈춤 띠');
const S=D.bar.s,L=D.bar.l,Zb=D.bar.z,lb=sheet({w:226,h:70,x:-100,y:-26,k:3.5}),nt=(x,y,s)=>[[x-2.5*s,y],[x-2.5*s,y+(y?-2:2)],[x+2.5*s,y+(y?-2:2)],[x+2.5*s,y]];
lb.poly([[-L/2,0],...nt(-Zb,0,1),...nt(Zb,0,1),[L/2,0],[L/2,S],...nt(0,S,-1),[-L/2,S]]).dimH(-L/2,L/2,34,S+1).dimH(-Zb,Zb,-8,0).dimV(0,S,-88,-81).dimH(-2.5,2.5,27,S,'5').rect(98,0,S,S).dimH(98,118,34,S+1).leader(Zb,2,56,12,'깊이 2').text(108,-3,'옆면');
drawSheets($('sheets'),[
 {ref:'KS',name:'쐐기 블록',mat:'구조목 2×4 (38×89)',q:11,s:bk,note:'사포를 붙이기 전의 크기입니다. 11개가 모두 같습니다. 나뭇결은 앞면의 가로 방향입니다.'},
 {ref:'AB',name:'받침 블록',mat:'구조목 2×4 (38×89)',q:2,s:ab,note:'빨간 선은 아래에서 뚫는 지름 3mm, 깊이 27mm 구멍입니다. 왼쪽에 쓰는 블록의 비탈면에만 사포를 붙입니다.'},
 {ref:'VL',name:'블록 재단 본',mat:'종이에 1:1로 인쇄',q:3,s:nb,print:1,wide:1,note:'구조목의 38mm 면에 붙이고 선의 바깥쪽을 자릅니다. 윗변과 아랫변을 번갈아 놓아 버리는 나무를 줄입니다.'},
 {ref:'BP',name:'바닥판',mat:'합판이나 집성목 18mm',q:1,s:bp,wide:1,note:'위에서 본 그림입니다. 구멍은 아랫면에 접시머리 자리를 냅니다.'},
 {ref:'FR',name:'틀 판',mat:'합판 5mm',q:4,s:rb,print:1,wide:1,note:'파란 숫자는 왼쪽 끝에서의 거리와 꺾이는 점의 높이입니다. 두 장은 뒤집어 반대쪽 틀에 씁니다. DXF는 아래의 틀 재단도에 있습니다.'},
 {ref:'WD',name:'쐐기',mat:'합판 5mm 두 겹',q:8,s:wd,note:'기울기는 20분의 1입니다. 위와 아래에 같은 부품을 뒤집어 씁니다. DXF는 아래의 틀 재단도에 있습니다.'},
 {ref:'LB',name:'하중봉',mat:'목재 20×20',q:2,s:lb,note:'위쪽 봉은 끈 홈 두 개가 위로, 아래쪽 봉은 아래로 가게 씁니다.'},
 {ref:'FR',name:'틀 재단도',mat:'합판 5mm, A3 1장',q:1,s:ns,print:1,wide:1,note:'틀 판 4장, 쐐기 16장, 멈춤 띠 1개입니다. A3 용지에 인쇄합니다. DXF에는 이 배치의 부품이 모두 들어 있으므로 한 번만 절단합니다.'}]);

// ── 조립도 ──
const A=sheet({w:1060,h:372,x:-430,y:-178,k:1.18}),F='var(--panel)',P2=(P,s=1)=>down(P.map(([x,y])=>[s*x,y])),lowY=B.t+D.low;
A.part('ST',s=>s.rect(-400,B.t,100,150,0,F).rect(300,B.t,100,150,0,F)).part('BP',s=>s.rect(-B.l/2,0,B.l,B.t,0,F)).part('AB',s=>s.poly(P2(abut(1)),true,F).poly(P2(abut(-1)),true,F)).part('SC',s=>[-1,1].forEach(q=>D.ab.sx.forEach(x=>s.rect(q*x-2,-27,4,45,0,'var(--line)'))));
[-1,1].forEach(q=>{A.part('WD',s=>WEDGE.forEach(P=>s.poly(P2(P,q),true,F))).part('FR',s=>s.poly(P2(RIB,q),true,F)).part('CB',s=>D.tie.x.forEach(x=>s.rect(q*x-D.tie.s/2,-D.rib.y-D.tie.s,D.tie.s,D.tie.s,0,F)))});
for(let i=0;i<D.n;i++)A.part(i<5?'VL':i>5?'VR':'KS',s=>s.poly(P2(blockWood(i)),true,'color-mix(in srgb,var(--sign) 38%,transparent)').poly(P2(blockGrit(i)),true,'var(--ink)'));
const tq=ARCH.mid[D.weak],fr=ARCH.R*Math.cos(ARCH.a/2)+D.t,onTop=(r,u)=>[r*Math.sin(tq)+u*Math.cos(tq),-(r*Math.cos(tq)-u*Math.sin(tq)+D.yc)];
A.part('TS',s=>s.poly([[0,10],[0,15],[5,15],[5,10]].map(([r,u])=>onTop(fr+r,u)),true,'var(--red)')).part('LB',s=>s.rect(-10,-D.crown-20,20,20,0,F).rect(-10,lowY,20,20,0,F)).part('RP',s=>{[-11.5,11.5].forEach(x=>s.line(x,-D.crown-20,x,lowY+20));s.line(0,lowY+20,0,66).circle(0,72,6)});
for(let i=0;i<D.n;i++){const c=up([ARCH.xc[i],ARCH.yc[i]]);if(i!==5)A.text(c[0],-c[1]+4,i+1,{w:700})}
A.dimH(-D.L/2,D.L/2,128,-D.y0).dimH(-D.gap/2,D.gap/2,152,168).dimV(-D.y0-D.f,-D.y0,-8,4,' ').dimV(-D.crown,0,-414,-20,one(D.crown)).text(30,-46,'라이즈 80',{c:'var(--blue)',an:'start'});
A.balloon(-350,90,-350,60,'ST').balloon(-200,9,-200,52,'BP').balloon(320,-20,370,-54,'AB').balloon(-330,-8,-392,-54,'SC').balloon(-150,-6,-130,52,'WD').balloon(-100,-54,-72,-26,'FR').balloon(45,-24,72,52,'CB').balloon(-170,-88,-206,-122,'VL').balloon(110,-106,136,-148,'VR').balloon(-16,-108,-60,-156,'KS').balloon(...onTop(fr+3,12),206,-122,'TS').balloon(4,-132,44,-160,'LB').balloon(11.5,60,40,92,'RP').text(-150,186,'정면 (양동이와 완충재 생략)',{w:700});
// 가운데의 단면: 가로는 폭 방향
const cx=520,R=(ref,z0,y0,z1,y1,f=F)=>A.part(ref,s=>s.rect(cx+z0,-y1,z1-z0,y1-y0,0,f)),top=D.crown,bot=RIB.at(-1)[1];
R('BP',-60,-18,60,0);[-1,1].forEach(q=>{R('WD',q*30-5,0,q*30+5,14);R('FR',q*30-2.5,14,q*30+2.5,bot)});R('CB',-27.5,14,27.5,34);R('KS',-44.5,bot,44.5,top,'color-mix(in srgb,var(--sign) 38%,transparent)');R('LB',-80,top,80,top+20);R('LB',-80,-50,80,-30);A.part('RP',s=>s.line(cx-70,-top-18,cx-70,48).line(cx+70,-top-18,cx+70,48).line(cx,30,cx,66).circle(cx,72,6));
A.dimH(cx-44.5,cx+44.5,-70,-bot).dimH(cx-30,cx+30,-52,-40).dimH(cx-70,cx+70,108,50).dimH(cx-60,cx+60,90,18).balloon(cx+76,-top-10,cx+92,-top-34,'LB').balloon(cx+70,-60,cx+96,-60,'RP').balloon(cx+30,-7,cx+94,-12,'WD').balloon(cx-20,-top+8,cx-86,-top+10,'KS').balloon(cx-20,-24,cx-90,-24,'CB').text(cx,186,'가운데의 단면',{w:700});
$('asm').innerHTML=A.svg('아치교 조립도');
const pick=mechPick(PARTS,'KS');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:archBuild,pick,rate:1,zoom:1});mechFigures('arch-bridge',PARTS,STEPS,archBuild);

// ── 첫 화면: 하중의 위치와 두께에 따른 추력선 ──
const k=.98,ox=350,oy=256,PX=([x,y])=>[+(ox+x*k).toFixed(1),+(oy-(y+D.yc)*k).toFixed(1)],path=P=>'M'+P.map(p=>PX(p).join(' ')).join('L');
const tx=(x,y,s,c='var(--ink)',z=20,w=700,an='middle')=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${an}" font-size="${z}" font-weight="${w}" fill="${c}" style="paint-order:stroke" stroke="var(--board)" stroke-width="5" stroke-linejoin="round">${s}</text>`;
const blockUnder=(G,x)=>{const q=Math.asin(clamp(x/(G.R+G.t/2),-1,1));return clamp(Math.floor((q+G.phi)/G.a),0,G.n-1)};
const act=(G,W,x)=>{const l={k:blockUnder(G,x),x},c=collapse(G,l),r=thrustEq(G,W,l,20);return{G,W,l,c,r,fail:!r||r.s>1}};
const openAt=(G,r)=>r.p.map((p,j)=>({j,e:p.e})).filter(p=>Math.abs(p.e)>G.h/6+1e-6);
const arrow=(x,y,l,d,c)=>`<path d="M${x} ${y}h${d*(l-12)}" stroke="${c}" stroke-width="6"/><path d="M${x+d*l} ${y}l${-d*16} -10v20z" fill="${c}"/>`;
let now;const hero=()=>{const pos=+$('lx').value,kg=+$('kg').value,th=+$('th').value,W=kg*g9,G=archGeom({...D,t:th}),s=now=act(G,W,pos-D.L/2),{l,r,c}=s,wc=c.W/g9;let o='<rect width="700" height="372" rx="12" fill="var(--board)"/>';
  const wood='light-dark(#e0bd84,#7a5c33)',wood2='light-dark(#cda566,#694d28)',ed='stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"',m=s.fail&&Number.isFinite(wc)?(()=>{let q=0,last=0;for(let u=.01;u<=.24;u+=.01){const p=moved(sway(G,c,u).at(l.k),[l.x,G.R+th])[1]-G.R-th;if(!(p<last)||p<-24)break;last=p;q=u}return sway(G,c,q)})():null,at=i=>m?m.at(i):[0,0,0,0,0];
  // 바닥판과 받침 블록
  const h0=Math.max(D.ab.h,G.O[G.n][1]+D.yc+2);o+=`<rect x="8" y="${oy}" width="684" height="16" fill="light-dark(#a9793f,#5a4020)"/>`+[-1,1].map(q=>`<path d="${path([[q*D.toe,-D.yc],[q*342,-D.yc],[q*342,h0-D.yc],[q*(D.toe+h0*D.slope),h0-D.yc]])}z" fill="${wood2}" ${ed}/>`).join('');
  for(let i=0;i<G.n;i++)o+=`<path d="${path([G.I[i],G.I[i+1],G.O[i+1],G.O[i]].map(p=>moved(at(i),p)))}z" fill="${i===l.k?'var(--sign)':i%2?wood2:wood}" ${ed}/>`;
  // 벌어진 이음면, 추력선
  const cr=s.fail?[]:openAt(G,r);for(const{j,e}of cr){const d=G.h-3*(G.h/2-Math.abs(e)),out=e<0,a=out?G.O[j]:G.I[j],b=out?G.I[j]:G.O[j],u=[(b[0]-a[0])/G.h,(b[1]-a[1])/G.h],n=[-u[1]*3.2,u[0]*3.2];o+=`<path d="${path([[a[0]+n[0],a[1]+n[1]],[a[0]+u[0]*d,a[1]+u[1]*d],[a[0]-n[0],a[1]-n[1]]])}z" fill="${RED}"/>`}
  if(!s.fail){const g=thrustGraph(G,W,l,r.H,r.V,[r.p[0].x,r.p[0].y]);o+=`<path d="${path([g.line[0],...g.line.slice(1).filter(p=>p[0]<r.p[G.n].x),[r.p[G.n].x,r.p[G.n].y]])}" fill="none" stroke="${BLU}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`}
  if(m)o+=m.P.map(p=>{const[x,y]=PX(p);return`<circle cx="${x}" cy="${y}" r="8" fill="${RED}" stroke="var(--board)" stroke-width="2"/>`}).join('');
  // 하중
  const q=G.mid[l.k],rf=G.R*Math.cos(G.a/2)+G.t,top=[l.x,(rf-l.x*Math.sin(q))/Math.cos(q)],T=PX(moved(at(l.k),top)),z=20+kg*1.5;if(kg)o+=`<rect x="${(T[0]-z/2-7).toFixed(1)}" y="${(T[1]-z).toFixed(1)}" width="${z+14}" height="${z}" rx="4" fill="var(--ink)"/>`+tx(clamp(T[0],50,650),T[1]-z-8,kg+'kg');
  // 받침의 반력
  if(r&&!s.fail){const len=20+Math.min(110,r.H*.36),y=oy+36,H=f1(r.H);o+=arrow(20,y,len,1,'var(--ink)')+arrow(680,y,len,-1,'var(--ink)')+tx(350,y+7,'수평 반력 '+H+'N','var(--ink)',19)}else o+=tx(350,oy+43,'힌지 네 개가 생겨 붕괴합니다',RED,20);
  const use=r?r.s:1,sf=r?1/r.s:0;o+=tx(24,332,s.fail?'추력선이 두께 밖으로 나감':'기하 안전율 '+(sf>9.95?sf.toFixed(0):sf.toFixed(2)),s.fail?RED:'var(--ink)',20,700,'start')+tx(676,332,'필요한 두께 '+(use*th).toFixed(1)+'mm','var(--ink)',17,400,'end')+`<rect x="24" y="346" width="652" height="12" rx="6" fill="var(--line)"/><rect x="24" y="346" width="${Math.min(652,652*use).toFixed(1)}" height="12" rx="6" fill="${s.fail?RED:'var(--ink)'}"/>`;
  $('hs').innerHTML=o;$('lxo').textContent=pos+'mm';$('kgo').textContent=kg+'kg';$('tho').textContent=th+'mm';
  const lim=Number.isFinite(wc)&&wc<100?`이 위치의 붕괴 하중은 ${f1(wc)}kg입니다.`:'이 위치에서는 블록이 미끄러지거나 부서지지 않는 한 하중을 늘려도 붕괴 기구가 생기지 않습니다.';
  $('say').textContent=(s.fail?`추력선이 두께 ${th}mm 안에 들어오지 못해 이음면 ${c.j?.join(', ')}에 힌지가 생깁니다. `:cr.length?`이음면 ${cr.map(v=>v.j).join(', ')}이 벌어지기 시작합니다. 추력선이 두께의 가운데 3분의 1을 벗어난 자리입니다. `:'추력선이 두께의 가운데 3분의 1 안에 있어 모든 이음면이 눌려 있습니다. ')+lim;
  graph();chk()};

// ── 힘의 평형식과 도해법 비교 ── 첫 화면의 하중을 그대로 쓴다
const graph=()=>{const{G,W,l,r}=now;let o='<rect width="900" height="400" rx="12" fill="var(--board)"/>';const kk=1.02,X=x=>280+x*kk,Y=y=>275-(y+D.yc)*kk,pp=P=>'M'+P.map(([x,y])=>X(x).toFixed(1)+' '+Y(y).toFixed(1)).join('L');
  if(!r){$('gp').innerHTML=o;return}const g=thrustGraph(G,W,l,r.H,r.V,[r.p[0].x,r.p[0].y]);
  for(let i=0;i<G.n;i++)o+=`<path d="${pp([G.I[i],G.I[i+1],G.O[i+1],G.O[i]])}z" fill="none" stroke="var(--soft)" stroke-width="1.4"/>`;
  g.loads.forEach(([x,p,i])=>{const h=G.R+G.t+D.yc,len=12+Math.min(60,p*1.1),big=p===W;o+=`<path d="M${X(x).toFixed(1)} ${(Y(g.line[g.loads.findIndex(v=>v[0]===x)+1][1])).toFixed(1)}v${-len-6}" stroke="${big?RED:'var(--soft)'}" stroke-width="${big?3.5:1.6}"/>`});
  o+=`<path d="${pp([g.line[0],...g.line.slice(1),g.pts[G.n]])}" fill="none" stroke="${BLU}" stroke-width="3.5"/>`+r.p.map(p=>`<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="4.5" fill="none" stroke="${RED}" stroke-width="2"/>`).join('');
  // 힘의 다각형: 극점은 왼쪽, 하중선은 오른쪽. 눈금은 H와 하중의 합 가운데 큰 값에 맞춘다
  const all=r.V-g.rays.at(-1)[1],m=Math.min(230/r.H,250/all),px=610,qx=px+r.H*m,y0=205-all/2*m,Yf=v=>y0+(r.V-v)*m,py=Yf(0);
  o+=g.rays.map(([,v],i)=>`<path d="M${px} ${py.toFixed(1)}L${qx.toFixed(1)} ${Yf(v).toFixed(1)}" stroke="${BLU}" stroke-width="1.6"/>`).join('')+`<path d="M${qx.toFixed(1)} ${Yf(r.V).toFixed(1)}V${Yf(r.V-all).toFixed(1)}" stroke="${RED}" stroke-width="5"/><path d="M${px} ${py.toFixed(1)}H${qx.toFixed(1)}" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="7 5"/><circle cx="${px}" cy="${py.toFixed(1)}" r="6" fill="var(--ink)"/>`;
  o+=tx(280,44,'연력도 (선)과 평형식 (원)','var(--ink)',18)+tx(735,44,'힘의 다각형','var(--ink)',18)+tx(600,py-14,'극점','var(--ink)',16)+tx(735,378,`수평력 ${f1(r.H)}N, 하중의 합 ${f1(all)}N`,'var(--ink)',16)+tx(280,378,'굵은 빨간 선은 하중봉의 하중','var(--soft)',16,400);$('gp').innerHTML=o};
const chk=()=>{const{G,W,l,r}=now;if(!r)return;const g=thrustGraph(G,W,l,r.H,r.V,[r.p[0].x,r.p[0].y]),e2=g.pts.map(([x,y])=>Math.hypot(x,y)-G.R-G.h/2);
  $('chk').innerHTML='<thead><tr><th>이음면</th><th>평형식의 편심 (mm)</th><th>도해법의 편심 (mm)</th><th>수직력 (N)</th><th>상태</th></tr></thead><tbody>'+r.p.map((p,j)=>`<tr><td>${j}</td><td>${p.e.toFixed(2)}</td><td>${e2[j].toFixed(2)}</td><td>${p.N.toFixed(1)}</td><td>${Math.abs(p.e)>G.h/2+1e-3?'두께 밖':Math.abs(p.e)>G.h/2-.05?'힌지':Math.abs(p.e)>G.h/6?(p.e>0?'아래쪽이 벌어짐':'위쪽이 벌어짐'):'전체가 눌림'}</td></tr>`).join('')+'</tbody>';
  $('chkO').textContent=`첫 화면의 조건(${$('lx').value}mm 위치, ${$('kg').value}kg, 두께 ${G.t}mm)으로 계산했습니다. 편심은 두께의 가운데에서 바깥쪽이 +입니다. 두 방법의 차이는 가장 큰 값이 ${Math.max(...r.p.map((p,j)=>Math.abs(p.e-e2[j]))).toFixed(6)}mm입니다.`};
['lx','kg','th'].forEach(i=>$(i).oninput=hero);hero();
// 붕괴 하중을 평형식의 이분법과 붕괴 기구의 가상 일로 따로 구해 비교한다
const kgs=v=>Number.isFinite(v)?(v/g9).toFixed(3):'기구 없음';
$('two').innerHTML='<thead><tr><th>두께 (mm)</th><th>하중을 놓은 블록</th><th>평형식 (kg)</th><th>힌지 기구 (kg)</th><th>힌지가 생기는 이음면</th></tr></thead><tbody>'+[30,38].flatMap(th=>[5,7,8,9].map(i=>{const G=archGeom({...D,t:th}),l=loadOn(G,i,10),c=collapse(G,l),e=collapseEq(G,l,3e3);return`<tr><td>${th}</td><td>${i+1}</td><td>${kgs(e)}</td><td>${kgs(c.W)}</td><td>${c.j?c.j.join(', '):'–'}</td></tr>`})).join('')+'</tbody>';

// ── 계산기 ──
const val=(i,a=1e-6,b=1e6)=>clamp(+$(i).value||0,a,b);let wait=0;
const calc=()=>{const L=val('cL',50,5000),n=clamp(Math.round((val('cN')-1)/2)*2+1,3,15),G=archGeom({L,f:val('cF',1,L/2*.999),t:val('cT',1,L),n,b:val('cB',1,5000),rho:val('cR',1,20000)}),W=val('cW',0,1e5)*g9,x=val('cX',0,L)-L/2,s=act(G,W,x),{r,c,l}=s,e=collapseEq(G,l),mu=s.fail?null:needMu(G,W,l),wc=c.W/g9;
  if(!r){$('cO').textContent='이 조건에서는 추력선을 구할 수 없습니다.';$('cS').textContent='';return}
  $('cO').textContent=s.fail?`기하 안전율 ${(1/r.s).toFixed(2)}: 붕괴합니다`:`기하 안전율 ${(1/r.s).toFixed(2)} (필요한 두께 ${(r.s*G.t).toFixed(1)}mm)`;
  $('cS').innerHTML=`수평 반력 ${f1(r.H)}N, 왼쪽 세로 반력 ${f1(r.V)}N, 오른쪽 세로 반력 ${f1(W+G.weight-r.V)}N입니다. 블록의 질량은 모두 ${f1(G.weight/g9)}kg입니다.<br>`+(Number.isFinite(wc)&&wc<1e4?`붕괴 하중은 힌지 기구로 ${f1(wc,4)}kg, 평형식으로 ${f1(e/g9,4)}kg이고, 하중에 대한 안전율은 ${f1(wc/Math.max(1e-6,W/g9))}입니다.`:'이 위치에서는 힌지 기구가 생기지 않습니다. 미끄러짐과 받침의 이동을 확인하세요.')+(mu===null?'':`<br>이음면이 미끄러지지 않으려면 마찰 계수가 ${mu.toFixed(2)} 이상이어야 합니다. 기울임 시험의 각도로는 ${(Math.atan(mu)*180/Math.PI).toFixed(0)}°입니다.`)};
['cL','cF','cT','cN','cB','cR','cW','cX'].forEach(i=>$(i).oninput=()=>{clearTimeout(wait);wait=setTimeout(calc,120)});calc();

// ── 재료 시험과 예상 하중 ──
const recs=[],mat2=()=>{const m=val('eM',.1),vol=(ARCH.weight/g9/D.rho/D.n),rho=m/1000/vol,h=val('jH',0,1e4),l=val('jL',1),mu=Math.min(1,h/l),a=Math.asin(mu),G=archGeom({...D,rho}),hi=collapse(G,AT.weak).W/g9,lo=collapse(G,AT.weak,{cut:2}).W/g9,tan=Math.tan(a),need=needMu(ARCH,D.fail*.999,AT.weak);
  $('eO').innerHTML=`<strong>밀도 ${rho.toFixed(0)}kg/m³</strong>. 9번 블록의 예상 붕괴 하중은 ${lo.toFixed(1)}~${hi.toFixed(1)}kg입니다.`;$('jO').innerHTML=`<strong>마찰 계수 ${tan.toFixed(2)}</strong> (${(a*180/Math.PI).toFixed(0)}°). `+(tan>=need*1.1?`필요한 값 ${need.toFixed(2)}보다 커서 미끄러지기 전에 힌지가 생깁니다.`:`필요한 값 ${need.toFixed(2)}에 여유가 없습니다. 사포를 더 거친 것으로 바꾸세요.`);return[lo,hi]};
['eM','jH','jL'].forEach(i=>$(i).addEventListener('input',()=>{mat2();recs.forEach(f=>f())}));mat2();

// ── 기록표 ── 입력값은 브라우저에 저장한다
const KEY='arch-bridge-test';let rec={};try{rec=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(rec))}catch{}},esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const HOW=['힌지 네 개가 생김','블록이 미끄러짐','받침이 벌어짐','20kg까지 무너지지 않음'];
const rows=(id,p,list)=>$(id).innerHTML=list.map((v,i)=>`<tr><td><input type="number" step=".05" min="0" data-r="${p}w${i}" aria-label="${i+1}번째 하중" value="${esc(rec[p+'w'+i]??v)}"></td><td><input type="number" step=".5" min="0" data-r="${p}d${i}" aria-label="${i+1}번째 처짐" value="${esc(rec[p+'d'+i])}"></td><td><input class="w" data-r="${p}n${i}" aria-label="${i+1}번째 관찰" value="${esc(rec[p+'n'+i])}"></td></tr>`).join('');
const table=()=>{recs.length=0;rows('log1','a',[2,4,6,7,8,9,10,12,14,16,18,20]);rows('log2','b',Array.from({length:17},(_,i)=>1+i/4));
  $('cmp').innerHTML=[1,2,3].map(i=>`<tr><td>${i}</td><td><input type="number" step=".05" min="0" data-r="f${i}" aria-label="시험 ${i}의 붕괴 하중" value="${esc(rec['f'+i])}"></td><td><select data-r="p${i}" aria-label="시험 ${i}의 붕괴 모양">${HOW.map((n,k)=>`<option value="${k}"${+(rec['p'+i]||0)===k?' selected':''}>${n}</option>`).join('')}</select></td><td id="e${i}"></td><td id="q${i}"></td><td><input type="number" step=".1" min="0" data-r="t${i}" aria-label="트러스 다리 시험 ${i}의 파괴 하중" value="${esc(rec['t'+i])}"></td><td id="k${i}"></td></tr>`).join('');
  [1,2,3].forEach(i=>recs.push(()=>{const W=+rec['f'+i],[lo,hi]=mat2(),T=+rec['t'+i];$('e'+i).textContent=lo.toFixed(1)+'~'+hi.toFixed(1);$('q'+i).textContent=W>0?(W/hi).toFixed(2):'';$('k'+i).textContent=W>0&&T>0?(W/T).toFixed(2):''}));recs.forEach(f=>f())};
table();
$('rec').addEventListener('input',e=>{const r=e.target.dataset.r;if(r){rec[r]=e.target.value;keep();recs.forEach(f=>f())}});
$('recC').onclick=()=>{if(confirm('기록표의 값을 모두 지울까요?')){rec={};keep();table()}};
$('recP').onclick=()=>{const c=$('rec').cloneNode(true);c.querySelectorAll('input,select').forEach(e=>{const s=e.tagName==='SELECT'?HOW[+(rec[e.dataset.r]||0)]:rec[e.dataset.r]??(/w\d/.test(e.dataset.r)?e.getAttribute('value'):'');e.replaceWith(document.createTextNode(s))});c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
  const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.append(f);const d=f.contentDocument;d.open();d.write('<!DOCTYPE html><meta charset="utf-8"><title>아치교 하중 시험 기록표</title><style>body{font:14px sans-serif}table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:6px 8px;text-align:left;height:20px}</style><h1 style="font-size:18px">아치교 하중 시험 기록표</h1><p>날짜:</p>'+c.innerHTML);d.close();setTimeout(()=>{f.contentWindow.print();setTimeout(()=>f.remove(),60000)},300)};
}
