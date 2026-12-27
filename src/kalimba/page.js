// 칼림바 페이지의 도면, 조립도, 첫 화면 시뮬레이션, 조율과 원리의 계산기. 치수는 data.js의 D, 진동은 beam.js의 BEAM을 쓴다
{
drawParts(PARTS,'kalimba-parts','목공 접착제, 2액형 에폭시 접착제, 목재용 오일, 사포 120번과 400번');
const n1=(v,k=1)=>v.toFixed(k).replace('-','−'),sg=(v,k=0)=>{const q=Math.abs(v).toFixed(k);return(+q?v>0?'+':'−':'')+q},T=D.tine,b=D.bar,R=D.rail,bx=D.box;
// ── 길이 표 ──
$('lens').innerHTML=D.N.map((o,i)=>`<tr><td>K${i+1}</td><td>${o.n}</td><td>${n1(o.f)}Hz</td><td><b>${n1(o.L)}mm</b></td><td><b>${o.cut}mm</b></td><td>${n1(o.cmm,0)}센트</td><td>${n1(o.ideal)}mm</td><td>${n1(o.f2,0)}Hz</td></tr>`).join('');

// ── 부품 도면 ──
const WOOD='light-dark(#e5c88f,#6d5730)',PLY='light-dark(#efd9ae,#77613a)',BE='light-dark(#c9925f,#7d5231)',ST='light-dark(#b9c6d3,#5b6875)',ME='light-dark(#c3c6c8,#75797c)',AL='light-dark(#dcdee0,#8b8f93)';
const w=bx.w/2,l=bx.l/2,k0=D.block;
// 앞판
const sb=sheet({w:190,h:212,x:-88,y:-102,k:3.6});
const plate=c=>c.rect(-w,-l,bx.w,bx.l,bx.r,PLY);sb.cut('SB',1,c=>{plate(c).circle(0,D.hole.z,D.hole.d/2,'var(--board)');b.x.forEach(x=>c.circle(x,D.zb,b.hole/2,'var(--board)'))}).cut('BP',1,plate,false);for(const[a,b2,c,d]of[[-k0.w/2,-68,k0.w/2,-68],[-k0.w/2,-8,k0.w/2,-8],[-k0.w/2,-68,-k0.w/2,-8],[k0.w/2,-68,k0.w/2,-8]])sb.hidden(a,b2,c,d);
sb.center(-52,D.zf,52,D.zf).center(-52,D.zr,52,D.zr).center(0,-90,0,90);b.x.forEach(x=>sb.cross(x,D.zb,6));sb.cross(0,D.hole.z,14);
sb.dimH(-w,w,98,l).dimV(-l,l,82,w).dimH(b.x[0],0,-92,D.zb-3).dimH(0,b.x[2],-92,D.zb-3).dimV(-l,D.zb,-74,-w).dimV(D.zf,D.zb,-74,-50).dimV(D.zr,D.zb,-82,-50).dimV(D.hole.z,l,-74,-12).dia(0,D.hole.z,10,24,36,'Ø20').dia(b.x[0],D.zb,2.25,-28,-46,'3-Ø4.5').leader(w-1.5,l-1.5,44,76,'4-R5')
 .text(0,D.zr-5,'뒤 받침봉의 중심').text(0,D.zf+8,'앞 받침봉의 중심').text(0,2,'파선은 안쪽 버팀목의 자리').text(0,80,'연주자 쪽',{w:700});
// 버팀목
const bk=sheet({w:150,h:102,x:-66,y:-46,k:4});bk.rect(-55,-30,110,60,0,WOOD).rect(-55,38,110,10,0,WOOD);b.x.forEach(x=>{bk.circle(x,0,2.8,'var(--board)').cross(x,0,7).hidden(x-2.8,48,x-2.8,39).hidden(x+2.8,48,x+2.8,39)});
bk.dimH(-55,55,-36,-30).dimV(-30,30,68,55).dimV(38,48,68,55).dimV(-30,0,-60,-55).dimH(-46,0,20,4).dimH(0,46,20,4).dia(0,0,2.8,14,-14,'3-Ø5.6').text(-24,-18,'결의 방향 ↔︎');
// 테두리
const fr=sheet({w:190,h:80,x:-8,y:-14,k:3.6});fr.rect(0,0,170,25,0,WOOD).rect(0,40,110,25,0,WOOD).dimH(0,170,-6,0).dimV(0,25,177,170).dimH(0,110,34,40).dimV(40,65,117,110).text(85,15,'옆판 (두께 10)').text(55,55,'끝판 (두께 10)');
// 받침의 단면. 가로는 z, 세로는 앞판 윗면에서 잰 높이
const rs=sheet({w:92,h:56,x:-78,y:-34,k:8.4}),rect2=(s,z0,z1,y0,y1,f)=>s.rect(z0,-y1,z1-z0,y1-y0,0,f);
rect2(rs,-76,0,-3,0,PLY);rect2(rs,-68,-8,-13,-3,WOOD);for(const z of[D.zf,D.zr]){for(const s of[-1,1]){const c=z+s*(R.gap+R.w)/2;rect2(rs,c-R.w/2,c+R.w/2,0,R.h,BE)}rs.circle(z,-D.rodY,D.rod.d/2,ST).center(z,-D.rodTop-4,z,1)}
rs.poly([...Array(43)].map((_,i)=>-46+i*1.5).map(s=>[D.zf+s,-D.rodTop-restY(s)]).concat([...Array(43)].map((_,i)=>17-i*1.5).map(s=>[D.zf+s,-D.rodTop-restY(s)-1])),true,ST);rect2(rs,D.zb-5,D.zb+5,D.barY,D.barY+10,AL);
rs.dimH(D.zr,D.zf,-28,-D.rodTop-3).dimV(0,-R.h,-3,-9.5).dimV(0,-D.rodTop,6,D.zf+3,n1(D.rodTop,2)).dimH(D.zb+5,D.zf,-21,-14,'13').dimH(D.zf-2.5,D.zf+2.5,5,0).dimH(D.zr-10.5,D.zr-2.5,5,0).dia(D.zr,-D.rodY,3,D.zr-14,-20,'Ø6').text(D.zb,-17.6,'10×10').text(D.zb,9.5,'버팀목').text(D.zb,18,'오른쪽이 연주자 쪽');
// 누름대
const pb=sheet({w:122,h:46,x:-61,y:-15,k:5.6});pb.rect(-52,-5,104,10,0,AL).rect(-52,17,104,10,0,AL);b.x.forEach(x=>pb.circle(x,0,2.25,'var(--board)').cross(x,0,6).hidden(x-2.25,17,x-2.25,27).hidden(x+2.25,17,x+2.25,27));pb.dimH(-46,0,-9,-5).dimH(0,46,-9,-5).dimH(46,52,-9,-5).dimV(-5,5,58,52).dimV(17,27,58,52).dimH(-52,52,12.5,17).text(-24,24,'아랫면의 두 모서리가 건반에 닿음');
// 건반
const kt=sheet({w:148,h:134,x:-24,y:-9,k:5.6});
D.N.forEach((o,i)=>{const y=i*15.5,c=o.cut,r=T.R,p=[[0,-2.5]];for(const q of[-1,1])for(let j=0;j<=6;j++){const a=(q<0?-1:0)*Math.PI/2+j*Math.PI/12;p.push([c-r+r*Math.cos(a),q*(2.5-r)+r*Math.sin(a)])}p.push([0,2.5]);
  kt.cut('K'+(i+1),1,s=>s.poly(p.map(([x,v])=>[x,y+v]),true,ST)).center(c-o.L,y-4.4,c-o.L,y+4.4).text(-4,y+.9,`K${i+1} ${o.k}`,{w:700,an:'end'}).dimH(c-o.L,c,y-4,y-2.5,n1(o.L)).dimH(0,c,y+7,y+2.5)});
kt.dimV(-2.5,2.5,108,99).leader(95.4,17.4,106,25,'2-R2');
drawSheets($('sheets'),[{ref:'SB',name:'앞판과 뒤판',mat:'자작 합판 3mm',q:2,s:sb,print:1,note:'뒤판은 바깥 치수만 같고 구멍이 없습니다. 중심선 두 줄은 받침봉의 자리입니다. DXF에는 앞판(SB)과 뒤판(BP)이 따로 들어 있고, 받침봉과 버팀목의 자리는 절단하지 않으므로 없습니다.'},{ref:'K1',name:'건반 여덟 개',mat:'스프링강 1.0mm, 폭 5mm',s:kt,print:1,note:'위쪽 치수는 앞 받침봉의 중심선에서 끝까지 진동하는 길이, 아래쪽 치수는 자르는 길이입니다. 앞 받침봉의 중심선은 절단하지 않으므로 DXF에 없습니다.'},{ref:'RF',name:'받침과 누름대의 단면',mat:'너도밤나무 각재, 강철봉, 알루미늄',s:rs,wide:1,note:'건반의 휜 모양은 40N으로 눌렀을 때의 계산값입니다. 앞 받침봉과 누름대의 가까운 모서리 사이가 13mm입니다.'},{ref:'BK',name:'버팀목',mat:'소나무 10mm',s:bk,note:'티너트의 원통이 들어갈 구멍은 안쪽 면에서 9mm 깊이까지만 넓히고, 나머지는 4.5mm로 둡니다.'},{ref:'SD',name:'옆판과 끝판',mat:'소나무 10mm, 두 개씩',s:fr},{ref:'PB',name:'누름대',mat:'알루미늄 각봉 10×10mm',s:pb,print:1}]);

// ── 조립도 ── 왼쪽은 위에서 본 모습(아래가 연주자), 오른쪽은 낮은 도 건반을 따라 자른 단면
const A=sheet({w:420,h:216,x:-98,y:-104,k:3});
A.part('SB',s=>s.rect(-w,-l,bx.w,bx.l,bx.r,PLY).circle(0,D.hole.z,10,'var(--board)'));
for(const[ref,z]of[['WF',D.zf],['WR',D.zr]])A.part(ref,s=>{for(const q of[-1,1])s.rect(-R.len/2,z+q*6.5-4,R.len,R.w,0,BE)});
for(const[ref,z]of[['RF',D.zf],['RR',D.zr]])A.part(ref,s=>s.rect(-45,z-3,90,6,0,ST));
D.N.forEach((o,i)=>A.part('K'+(i+1),s=>s.rect(o.x-2.5,D.zf+o.L-o.cut,5,o.cut,1.4,ST)));
A.part('PB',s=>s.rect(-52,D.zb-5,104,10,0,AL)).part('BT',s=>b.x.forEach(x=>s.circle(x,D.zb,4.5,ME).circle(x,D.zb,3.5,'light-dark(#6a6d72,#4a4d52)')));
D.N.forEach(o=>A.text(o.x,D.zf+o.L+7,o.k,{w:700}));
A.dimH(-w,w,-92,-l).dimV(-l,l,72,w).dimV(D.zr,D.zf,-72,-46).dimH(D.N[4].x,D.N[2].x,-74,-67).text(0,102,'위에서 본 모습 (아래쪽이 연주자)',{w:700});
A.balloon(-55,60,-84,70,'SB').balloon(-44,-26.5,-86,-34,'WF').balloon(-42,-62.5,-86,-70,'WR').balloon(-49,D.zb+3,-86,-50,'PB').balloon(46,D.zb,88,-50,'BT').balloon(43,D.zf,88,-14,'RF').balloon(43,D.zr,88,-74,'RR').balloon(-6.5,20,-26,40,'K1').balloon(36.5,8,88,22,'K8');
// 단면. 가로는 z, 세로는 높이
const ox=214,Z=z=>ox+z,rc=(ref,z0,z1,y0,y1,f)=>A.part(ref,s=>s.rect(Z(z0),-y1,z1-z0,y1-y0,0,f)),yb=-3-bx.h;
rc('EN',-l,-l+10,yb,-3,WOOD);rc('EN',l-10,l,yb,-3,WOOD);rc('SB',-l,D.hole.z-10,-3,0,PLY);rc('SB',D.hole.z+10,l,-3,0,PLY);rc('BP',-l,l,yb-3,yb,PLY);rc('BK',-68,-8,-13,-3,WOOD);
for(const[ref,z]of[['WF',D.zf],['WR',D.zr]])for(const q of[-1,1])rc(ref,z+q*6.5-4,z+q*6.5+4,0,8,BE);
A.part('TN',s=>s.rect(Z(D.zb-7.5),13,15,.8,0,ME).rect(Z(D.zb-2.75),5.8,5.5,7.2,0,ME));
const yt=D.barY+10.8;A.part('BT',s=>s.rect(Z(D.zb-2),-yt,4,D.bolt.len,0,ME).rect(Z(D.zb-4.5),-yt,9,.8,0,ME).rect(Z(D.zb-3.5),-yt-4,7,4,0,'light-dark(#6a6d72,#4a4d52)'));rc('PB',D.zb-5,D.zb+5,D.barY,D.barY+10,AL);
A.part('RF',s=>s.circle(Z(D.zf),-D.rodY,3,ST)).part('RR',s=>s.circle(Z(D.zr),-D.rodY,3,ST));
{const o=D.N[0],N=50,s0=o.L-o.cut,p=[...Array(N+1)].map((_,i)=>s0+o.cut*i/N);A.part('K1',s=>s.poly([...p.map(v=>[Z(D.zf+v),-D.rodTop-restY(v)]),...p.slice().reverse().map(v=>[Z(D.zf+v),-D.rodTop-restY(v)-1])],true,ST))}
A.dimV(0,-D.rodTop,Z(l)+9,Z(D.zf)+3,n1(D.rodTop,1)).dimV(-yb+3,0,Z(l)+19,Z(l),'31').dimH(Z(D.zf),Z(D.zf+D.N[0].L),-26,-15,'53.2').dimH(Z(-l),Z(l),44,31).dimH(Z(D.hole.z-10),Z(D.hole.z+10),12,0,'Ø20');
A.balloon(Z(D.zf+36),-14.8,Z(38),-46,'K1').balloon(Z(D.zb),-28,Z(D.zb),-56,'BT').balloon(Z(D.zb+3),-20,Z(D.zb+24),-44,'PB').balloon(Z(D.zr),-11,Z(D.zr-14),-42,'RR').balloon(Z(D.zb+6),13.6,Z(D.zb+8),60,'TN').balloon(Z(-60),8,Z(-66),60,'BK').balloon(Z(-80),18,Z(-104),6,'EN').balloon(Z(20),29.5,Z(26),60,'BP').text(ox,102,'낮은 도 건반을 따라 자른 단면 (오른쪽이 연주자)',{w:700});
$('asm').innerHTML=A.svg('칼림바 조립도');
const pick=mechPick(PARTS,'K1');
mechView($('v3'),{parts:PARTS,steps:STEPS,build:kalBuild,pick,rate:1,dir:[-.5,.75,1]});mechFigures('kalimba',PARTS,STEPS,kalBuild,[-.5,.75,1]);

// ── 튕기는 소리 ── sound.js의 graph로 만든 음원에 지수로 줄어드는 크기를 준다. 성분마다 나눈 크기의 합이 1이므로 진폭의 상한(SND.CAP)을 넘지 않는다
const PK=(()=>{let ac=null,live=[];const fade=()=>{if(!ac)return;const t=ac.currentTime;live.forEach(g=>{g.env.gain.cancelScheduledValues(t);g.env.gain.setTargetAtTime(0,t,.006);g.osc.forEach(o=>{try{o.stop(t+.05)}catch{}})});live=[]};
  const play=l=>{SND.stop();try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();const was=live.length;fade();const t=ac.currentTime+(was?.05:.005),v=$('hV').value/100;
    live=l.filter(x=>x.f>=40&&x.f<=SND.FMAX).map(x=>{const g=SND.graph(ac,[{f:x.f}],v*x.g,t);g.env.gain.cancelScheduledValues(t);g.env.gain.setValueAtTime(0,t);g.env.gain.linearRampToValueAtTime(1,t+.004);g.env.gain.setTargetAtTime(0,t+.004,x.tau);g.osc.forEach(o=>o.stop(t+x.tau*7));return g})}catch{}};
  addEventListener('pagehide',fade);document.addEventListener('visibilitychange',()=>{if(document.hidden)fade()});
  return{play,fade,tune:l=>live.forEach((g,i)=>l[i]&&g.osc[0].frequency.setTargetAtTime(Math.min(SND.FMAX,l[i].f),ac.currentTime,.015))}})();
// 성분의 크기와 감쇠 시간은 가정한 값이다
const MIX=[[.72,.5],[.21,.07],[.07,.03]],parts=(f,m=0)=>m?[{f:f[m],g:.6,tau:.35}]:f.map((v,i)=>({f:v,g:MIX[i][0],tau:MIX[i][1]}));

// ── 첫 화면 시뮬레이션 ──
let mode=0,phase=.25,seen=true,tick=0,cur=null;const INK='#17160f',K=5,YR=172,still=calm3(),X=s=>66+(s+46)*K;
const tt=(x,y,s,an='middle',z=17,c=INK,wt=700)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${an}" font-size="${z}" font-weight="${wt}" fill="${c}">${s}</text>`;
$('kb').innerHTML=D.N.map((o,i)=>`<button data-n="${i}" aria-label="${o.n}, ${n1(o.L)}mm">${o.k}</button>`).join('');
const FS=f=>62+Math.log2(f/220)/Math.log2(630/220)*576,HT={...TINE,tail:D.s,seg:28};
const hero=()=>{const L=+$('hL').value,h=+$('hH').value,r=BEAM.solve({...HT,L,h}),f=r.f[mode],id=BEAM.ideal(L,{...HT,h},mode),q=SND.near(f),xe=X(L),px=h*K;
  const mx=Math.max(...r.w[mode].map(Math.abs));cur={r,L,h,amp:(mode?40:50)/mx};
  const env=s=>r.x.map((x,i)=>`${X(x).toFixed(1)} ${(YR-px/2-s*cur.amp*r.w[mode][i]).toFixed(1)}`),rail=z=>[-1,1].map(s=>`<rect x="${X(z+s*6.5-4)}" y="${YR+(D.rodTop-R.h)*K}" width="40" height="40" fill="#b9794a" stroke="${INK}" stroke-width="2"/>`).join('')+`<circle cx="${X(z)}" cy="${YR+15}" r="15" fill="#8fa3b8" stroke="${INK}" stroke-width="2.5"/>`,ys=YR+D.rodTop*K;
  const node=[];if(mode)r.x.forEach((x,i)=>{if(x>0&&i&&r.w[mode][i-1]*r.w[mode][i]<0){const u=r.w[mode][i-1]/(r.w[mode][i-1]-r.w[mode][i]);node.push(r.x[i-1]+u*(x-r.x[i-1]))}});
  $('hs').innerHTML=`<rect x="4" y="4" width="692" height="316" rx="12" fill="#fffdf4" stroke="${INK}" stroke-width="3"/><rect x="6" y="${ys}" width="688" height="15" fill="#e3c794" stroke="${INK}" stroke-width="2"/><rect x="${X(-48)}" y="${ys+15}" width="300" height="50" fill="#d9b47c" stroke="${INK}" stroke-width="2"/>`+rail(0)+rail(-36)
   +`<path d="M${env(1).join('L')}L${env(-1).reverse().join('L')}z" fill="#c8201c" fill-opacity=".14"/><path d="M${X(-36)} ${YR-px/2}H${xe}" stroke="#8b8778" stroke-width="1.6" stroke-dasharray="7 5"/><g id="hw"></g>`
   +`<rect x="${X(-23)}" y="${YR-px-50}" width="50" height="50" fill="#dcdee0" stroke="${INK}" stroke-width="2.5"/><path d="M${X(-18)-10} ${YR-px-54}v106M${X(-18)+10} ${YR-px-54}v106" stroke="${INK}" stroke-width="1.6" stroke-dasharray="7 5"/><rect x="${X(-18)-18}" y="${YR-px-74}" width="36" height="20" rx="3" fill="#4a4d52"/>`
   +node.map(x=>`<circle cx="${X(x).toFixed(1)}" cy="${YR-px/2}" r="6" fill="#fff" stroke="#1550a8" stroke-width="3"/>`).join('')
   +`<path d="M${X(0)} 54V${YR-px-6}M${xe} 54V${YR-px-6}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="4 4"/><path d="M${X(0)} 44H${xe}M${X(0)} 36v16M${xe} 36v16" stroke="${INK}" stroke-width="2"/>`+tt((X(0)+xe)/2,30,`진동하는 길이 ${L.toFixed(1)}mm`)
   +tt(X(-46)-18,YR-px-34,'누름대','start',16)+tt(X(12)+8,YR+48,'앞 받침봉','start',16)+tt(X(-18),ys+48,'버팀목','middle',16)+tt(X(16),ys+48,'앞판 (울림판)','start',16)+(mode?tt(676,ys+48,'파란 원: 움직이지 않는 마디','end',15,'#1550a8',400):'')+tt(676,ys+76,'진폭은 크게 그렸습니다','end',15,'#5b584a',400)
   +`<path d="M62 368H638" stroke="var(--onsign)" stroke-width="3"/>`+D.N.map(o=>`<path d="M${FS(o.f).toFixed(1)} 359v18" stroke="var(--onsign)" stroke-width="3"/>`+tt(FS(o.f),398,o.k,'middle',18,'var(--onsign)')).join('')
   +(f>=210&&f<=660?`<path d="M${FS(f).toFixed(1)} 366l-10-20h20z" fill="#c8201c" stroke="${INK}" stroke-width="2"/>`:`<path d="M${f<210?'46 368l18-10v20z':'654 368l-18-10v20z'}" fill="#c8201c" stroke="${INK}" stroke-width="2"/>`)
   +tt(62,450,`${n1(f,f>=1000?0:1)}Hz`,'start',34,'var(--onsign)')+tt(638,450,f>=10000?'':`${noteName(f)} ${sg(q.cents)}센트`,'end',30,'var(--onsign)');
  $('hLo').textContent=L.toFixed(1)+'mm';$('hHo').textContent=h.toFixed(2)+'mm';
  $('kb').querySelectorAll('button').forEach((e,i)=>e.setAttribute('aria-pressed',Math.abs(h-1)<.001&&Math.abs(D.N[i].L-L)<.0051));
  $('say').textContent=(mode?`기본 진동의 ${(f/r.f[0]).toFixed(2)}배입니다. `:'')+`뿌리가 완전히 고정된 외팔보라면 ${n1(id,id>=1000?0:1)}Hz이고, 받침봉 위에서 기우는 것까지 계산하면 ${n1(f,f>=1000?0:1)}Hz입니다. `+(f>SND.FMAX?'4,000Hz를 넘는 소리는 재생하지 않습니다.':mode?'이 진동은 튕기는 순간에만 들립니다.':'눈금은 설계한 건반 여덟 개의 음입니다.');
  $('hS').disabled=$('hP').disabled=f>SND.FMAX;move();PK.tune(parts(r.f,mode));SND.sync()};
const move=()=>{if(!cur||!$('hw'))return;const{r,h,amp}=cur,s=Math.sin(phase*2*Math.PI),px=h*K;$('hw').innerHTML=`<path d="M${r.x.map((x,i)=>`${X(x).toFixed(1)} ${(YR-px/2-s*amp*r.w[mode][i]).toFixed(1)}`).join('L')}" fill="none" stroke="#3f556b" stroke-width="${Math.max(3,px).toFixed(1)}" stroke-linejoin="round"/>`};
const loop=n=>{tick=0;if(!seen||still)return;phase=n/1500%1;move();tick=requestAnimationFrame(loop)};
new IntersectionObserver(l=>{seen=l[0].isIntersecting;if(seen&&!tick&&!still)tick=requestAnimationFrame(loop)}).observe($('hs'));
$('hL').oninput=$('hH').oninput=hero;const setMode=v=>{mode=v;$('hM').querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed',+y.dataset.v===v))};
$('kb').onclick=e=>{const i=e.target.dataset.n;if(i===undefined)return;$('hL').value=D.N[i].L.toFixed(2);$('hH').value=1;setMode(0);hero();PK.play(parts(cur.r.f))};
$('hM').onclick=e=>{const x=e.target.closest('button');if(!x)return;setMode(+x.dataset.v);SND.stop();hero()};
$('hP').onclick=()=>PK.play(parts(cur.r.f,mode));
SND.toggle($('hS'),()=>[{f:cur.r.f[mode]}]);$('hS').addEventListener('click',PK.fade);SND.volume($('hV'),$('hVo'));hero();

// ── 조율 계산기 ── 측정한 주파수와 계산값의 비율이 길이와 관계없이 일정하다고 보고 새 길이를 구한다
$('tN').innerHTML=D.N.map((o,i)=>`<option value="${i}">${o.n} (${n1(o.f)}Hz)</option>`).join('');
const tx=(x,y,s,an='middle',z=16,c='--ink',wt=400)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${an}" font-size="${z}" font-weight="${wt}" fill="var(${c})" style="paint-order:stroke" stroke="var(--board)" stroke-width="4">${s}</text>`;
const shift=(o,f)=>o.L-BEAM.len(o.f*o.f/f,TINE); // 양수면 뒤로 밀어 넣는다
const tune=()=>{const o=D.N[+$('tN').value],f=+$('tF').value||0;if(f<60||f>8000){$('tR').textContent='주파수를 확인하세요';$('tD').textContent='';return}
  const ce=SND.cents(f,o.f),over=Math.abs(SND.cents(f,o.f2))<200,d=over?0:shift(o,f),[lo,hi]=D.travel,ok=d>=lo&&d<=hi,same=Math.abs(d)<.03,m=Math.max(-10,Math.min(13,d)),k=5,x0=210,y=120;
  const tip=x0+o.L*k,g=-m*k,ar=(a,z,y)=>Math.abs(z-a)<3?'':`<path d="M${a.toFixed(1)} ${y}H${(z+(z>a?-9:9)).toFixed(1)}" stroke="var(--red)" stroke-width="5"/><path d="M${z.toFixed(1)} ${y}l${z>a?-14:14} -9v18z" fill="var(--red)"/>`;
  $('tv').innerHTML=`<rect x="0" y="${y+52}" width="560" height="15" fill="light-dark(#e3c794,#77613a)" stroke="var(--ink)" stroke-width="2"/>`+[0,-36].map(z=>[-1,1].map(s=>`<rect x="${x0+(z*k)+s*32.5-20}" y="${y+22}" width="40" height="30" fill="light-dark(#c9925f,#7d5231)" stroke="var(--ink)" stroke-width="2"/>`).join('')+`<circle cx="${x0+z*k}" cy="${y+15}" r="15" fill="light-dark(#b9c6d3,#5b6875)" stroke="var(--ink)" stroke-width="2"/>`).join('')
   +`<path d="M${tip} ${y-36}V${y+12}" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="6 4"/><rect x="${(x0+(o.L-o.cut)*k+g).toFixed(1)}" y="${y-5}" width="${o.cut*k}" height="5" fill="light-dark(#3f556b,#9fb4c9)"/><rect x="${x0-115}" y="${y-55}" width="50" height="50" fill="light-dark(#dcdee0,#8b8f93)" stroke="var(--ink)" stroke-width="2"/>`
   +ar(tip,tip+g,y-22)+tx(8,30,'← 뒤쪽 (밀기)','start',16)+tx(552,30,'연주자 쪽 (당기기) →','end',16)+tx(x0,y+92,'앞 받침봉')+tx(x0-90,y-64,'누름대')
   +`<path d="M${280-hi*k*2} 252H${280-lo*k*2}" stroke="var(--blue)" stroke-width="8"/>`+[[hi,`밀기 ${hi}mm`],[0,'설계 위치'],[lo,`당기기 ${-lo}mm`]].map(([v,s],i)=>`<path d="M${280-v*k*2} 242v20" stroke="var(--ink)" stroke-width="2.5"/>`+tx(280-v*k*2,282,s,i===0?'end':i===2?'start':'middle',15)).join('')+`<path d="M${(280-m*k*2).toFixed(1)} 246l-9-17h18z" fill="${ok?'var(--red)':'var(--ink)'}"/>`;
  $('tR').textContent=over?'둘째 진동입니다. 더 부드럽게 튕겨 보세요':same?'목표와 일치합니다':`건반을 ${Math.abs(d).toFixed(2)}mm ${d>0?'밀어 넣으세요':'당기세요'}`;
  $('tD').textContent=over?`목표 주파수의 약 ${(o.f2/o.f).toFixed(1)}배입니다. 튜너가 튕기는 순간의 높은 성분을 읽었습니다.`:`목표 ${n1(o.f)}Hz보다 ${Math.abs(ce).toFixed(0)}센트 ${ce<0?'낮습니다':'높습니다'}. 이 건반은 1mm에 약 ${n1(o.cmm,0)}센트 변합니다. `+(ok?`설계 위치에서 움직였다면 앞 받침봉에서 끝까지 ${n1(o.L-d)}mm가 됩니다.`:d>0?'조율 범위를 넘습니다. 두께를 측정하고, 필요하면 연주하는 끝을 짧게 갑니다.':'조율 범위를 넘습니다. 다른 음의 건반인지 확인하고, 맞으면 더 긴 건반을 새로 만듭니다.')};
['tN','tF'].forEach(i=>$(i).oninput=tune);tune();
// 조율 범위의 근거: 조건을 바꿔 다시 풀고, 목표로 돌아오는 데 필요한 이동 거리로 바꾼다
{const e=[D.N[0],D.N[7]],mv=(o,p)=>shift(o,BEAM.solve({...TINE,...p,L:o.L}).f[0]),soft=D.sup.map(([x])=>[x,3e6]),bar=s=>D.sup.map(([x],i)=>[i%3?x+s:x]);
 const low=[['탄성 계수 190GPa',{E:190},'자료의 하한'],['두께 0.96mm',{h:.96},'두께의 오차를 ±0.04mm로 가정'],['받침의 탄성',{sup:soft},'건반마다 3,000N/mm로 가정'],['누름대가 0.5mm 뒤로 치우침',{sup:bar(-.5)},'구멍의 위치 오차']],high=[['탄성 계수 210GPa',{E:210},'자료의 상한'],['두께 1.04mm',{h:1.04},'두께의 오차를 ±0.04mm로 가정'],['밀도 7,670kg/m³',{rho:7670},'자료의 하한'],['누름대가 0.5mm 앞으로 치우침',{sup:bar(.5)},'구멍의 위치 오차']];
 const row=([n,p,w])=>`<tr><td>${n}</td>${e.map(o=>`<td>${sg(mv(o,p),2)}mm</td>`).join('')}<td>${w}</td></tr>`,sum=(n,l,w)=>`<tr><td><b>${n}</b></td>${e.map(o=>`<td><b>${sg(l.reduce((a,x)=>a+mv(o,x[1]),0),1)}mm</b></td>`).join('')}<td>${w}</td></tr>`;
 $('bud').innerHTML=low.map(row).join('')+sum('가장 낮은 조건의 합',low,'허용 범위 +10mm')+high.map(row).join('')+sum('가장 높은 조건의 합',high,'허용 범위 −7mm')}

// ── 길이 계산기 ──
const MATS=[['스프링강 (SK85, 65Mn)',206,7850],['스테인리스 (STS301, 304)',193,7930],['황동',105,8500],['인청동',110,8800]];
$('kM').innerHTML=MATS.map((m,i)=>`<option value="${i}">${m[0]}</option>`).join('');$('kN').innerHTML=D.N.map(o=>`<option value="${o.f.toFixed(2)}">${o.n} (${noteName(o.f)})</option>`).join('')+'<option value="">직접 입력</option>';$('kF').value=D.N[0].f.toFixed(2);
const calc=()=>{const f=+$('kF').value||0,h=+$('kH').value||0,bw=+$('kB').value||0,[,E,rho]=MATS[$('kM').value],fix=$('kS').value==='i',o={h,b:bw,E,rho,R:Math.min(T.R,bw/2.2)},id=f>0&&h>0?BEAM.idealLen(f,o):0;
  if(f<20||h<.1||h>5||bw<2||id<14||id>400){$('kR').textContent='이 조건으로는 만들 수 없습니다';$('kD').textContent='진동하는 길이가 10mm보다 짧거나 너무 길어집니다. 주파수와 두께를 확인하세요.';return}
  const m=fix?{...o,R:0,sup:[],clamp:0}:{...o,sup:D.sup,tail:D.s},L=fix?id:BEAM.len(f,m),r=BEAM.solve({...m,L}),c=SND.cents(BEAM.solve({...m,L:L-.5}).f[0],BEAM.solve({...m,L:L+.5}).f[0]),s=6*(D.P/2)*D.a/(bw*h*h);
  $('kR').textContent=`진동하는 길이 ${L.toFixed(1)}mm, 자르는 길이 ${Math.round(L+D.s+T.tail)}mm`;
  $('kD').textContent=(fix?'뿌리가 기울지 않는다고 본 값입니다. ':`완전히 고정된 외팔보의 식으로는 ${id.toFixed(1)}mm입니다. `)+`1mm 짧아지면 ${c.toFixed(0)}센트 높아지고, 둘째 진동은 ${r.f[1].toFixed(0)}Hz(${(r.f[1]/r.f[0]).toFixed(2)}배)입니다. 40N으로 누를 때의 굽힘 응력은 ${s.toFixed(0)}MPa입니다.`+(s>450?' 응력이 크므로 볼트를 덜 조입니다.':'')};
$('kN').onchange=()=>{if($('kN').value)$('kF').value=$('kN').value;calc()};$('kF').oninput=()=>{const v=(+$('kF').value).toFixed(2);$('kN').value=[...$('kN').options].some(x=>x.value===v)?v:'';calc()};['kM','kH','kB','kS'].forEach(i=>$(i).oninput=calc);calc();

// ── 배음의 비율 ──
{const q=o=>{const r=BEAM.solve({...HT,L:o.L});return r.f.map(f=>f/r.f[0])},c=v=>v.map(x=>`<td>${x===1?'1':x.toFixed(2)}</td>`).join('');
 $('ovt').innerHTML=`<tr><td>양 끝을 고정한 줄, 양쪽이 열린 관</td><td>1</td><td>2</td><td>3</td></tr><tr><td>한쪽이 막힌 관 (<a href="../panpipe/index.html">팬파이프</a>)</td><td>1</td><td>3</td><td>5</td></tr><tr><td>완전히 고정된 외팔보</td>${c(BEAM.BL.map(x=>(x/BEAM.BL[0])**2))}</tr><tr><td>이 칼림바의 낮은 도 건반</td>${c(q(D.N[0]))}</tr><tr><td>이 칼림바의 높은 도 건반</td>${c(q(D.N[7]))}</tr>`}

// ── 울림통 ── 공명 곡선 위에 건반의 음을 표시한다
const box=()=>{const v=i=>Math.max(0,+$(i).value||0),V=v('bW')*v('bL')*v('bH')-v('bK')*1000,d=v('bD'),t=v('bT');if(V<1000||d<2||t<.5){$('bR').textContent='치수를 확인하세요';$('bS').textContent='버팀목을 뺀 부피가 1cm³보다 커야 합니다.';return}
  const o=helm(V,d,t),Q=10,FX=f=>40+Math.log2(f/100)/Math.log2(16)*490,G=f=>1/Math.hypot(1-(f/o.f)**2,f/o.f/Q),y=g=>268-Math.min(10.5,g)*20.5,p=[...Array(246)].map((_,i)=>100*16**(i/245)),lam=SND.c(20)/o.f*1000,big=Math.max(v('bW'),v('bL'));
  $('bv').innerHTML=tx(16,26,'앞판을 흔들 때 울림구멍의 공기가 움직이는 크기','start',16,'--ink',700)+`<path d="M40 268H530" stroke="var(--ink)" stroke-width="2"/>`+[100,200,400,800,1600].map(f=>`<path d="M${FX(f)} 264v8" stroke="var(--ink)" stroke-width="2"/>`+tx(FX(f),308,f+'Hz','middle',14)).join('')
   +D.N.map(n=>`<path d="M${FX(n.f).toFixed(1)} 268V${y(G(n.f)).toFixed(1)}" stroke="var(--blue)" stroke-width="5"/>`).join('')+tx(FX(D.N[0].f),288,D.N[0].n,'middle',14,'--blue',700)+tx(FX(D.N[7].f),288,D.N[7].n,'middle',14,'--blue',700)
   +`<path d="M${p.map(f=>`${FX(f).toFixed(1)} ${y(G(f)).toFixed(1)}`).join('L')}" fill="none" stroke="var(--red)" stroke-width="3.5"/>`+(o.f>100&&o.f<1600?tx(Math.max(60,Math.min(500,FX(o.f))),50,`${o.f.toFixed(0)}Hz`,'middle',16,'--red',700):'');
  const near=SND.near(o.f);$('bR').textContent=o.f<20000?`${o.f.toFixed(0)}Hz (${noteName(o.f)} ${sg(near.cents)}센트)`:'치수를 확인하세요';
  $('bS').textContent=`공기의 부피는 ${(V/1000).toFixed(0)}cm³, 구멍의 넓이는 ${o.S.toFixed(0)}mm², 구멍의 유효 길이는 ${t} + 1.7 × ${(d/2).toFixed(1)} = ${o.Le.toFixed(1)}mm입니다. `+(lam/big<5?'파장이 울림통에 비해 충분히 길지 않아 계산의 오차가 큽니다.':o.f>D.N[0].f&&o.f<D.N[7].f?'건반의 음역 안에서 공명합니다. 한 음과 정확히 겹치면 그 음만 크고 짧게 울리므로 두 음의 사이에 둡니다.':'건반의 음역 밖에서 공명합니다. 구멍의 지름이나 높이를 바꿔 음역 안으로 옮깁니다.')};
['bW','bL','bH','bK','bD','bT'].forEach(i=>$(i).oninput=box);box();
}
