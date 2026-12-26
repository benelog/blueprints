// 거버(RS-274X)와 드릴(Excellon) 파일을 만든다. 동박, 글꼴, 드릴을 만드는 방법은 cpu4/gerber.js와 같고 두 면에 글자를 인쇄한다. 기판 화면의 내려받기 단추와 tools/pcb.mjs가 함께 쓴다.
// 동박면은 GND다. 먼저 전체를 채우고(LPD), 다른 신호의 둘레를 지운 뒤(LPC), 배선과 랜드를 다시 그린다.
const TRACK_LIST=T=>[0,1].map(l=>Object.entries(T.net).flatMap(([n,L])=>L[l].map(s=>({n,s:s.map(v=>v*T.grid),w:/^V5$/.test(n)?BOARD.pow:BOARD.sig}))));
const VIA_LIST=T=>T.via.map(([x,y,n])=>({x:x*T.grid,y:y*T.grid,n}));
// 점과 선분, 선분과 선분의 거리
const segPt=([a,b,c,d],x,y)=>{const u=c-a,v=d-b,l=u*u+v*v,t=l?Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/l)):0;return Math.hypot(x-a-t*u,y-b-t*v)};
const segSeg=(p,q)=>{const[a,b,c,d]=p,[e,f,g,h]=q,s=(x,y,z,w,i,j)=>Math.sign((z-x)*(j-y)-(w-y)*(i-x));if(s(a,b,c,d,e,f)*s(a,b,c,d,g,h)<0&&s(e,f,g,h,a,b)*s(e,f,g,h,c,d)<0)return 0;return Math.min(segPt(p,e,f),segPt(p,g,h),segPt(q,a,b),segPt(q,c,d))};
// GND 랜드를 동박면과 잇는 폭 0.5mm의 다리. 다른 신호의 선이 지나는 쪽에는 두지 않는다
function thermals(pads,tr,vias,l){
  const out=[],g=pads.filter(p=>p.net==='GND'),oth=pads.filter(p=>p.net!=='GND');
  for(const p of g)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const L=p.d/2+BOARD.pour+.1,s=[p.x,p.y,p.x+dx*L,p.y+dy*L],m=.25+BOARD.clr;
    if(tr[l].some(t=>t.n!=='GND'&&segSeg(s,t.s)<m+t.w/2-1e-6)||vias.some(v=>v.n!=='GND'&&segPt(s,v.x,v.y)<m+BOARD.via/2-1e-6)||oth.some(q=>segPt(s,q.x,q.y)<m+q.d/2-1e-6))continue;out.push({s,w:.5})}
  return out;
}
// 외곽선 글꼴. 글자 칸은 폭 4, 높이 6이고 왼쪽 위가 (0, 0)이다. 획은 점의 목록이다
const GLYPH=(()=>{const g={},add=(c,s)=>g[c]=s.split('|').map(p=>p.match(/\d/g).reduce((a,v,i)=>(i%2?a[a.length-1].push(+v):a.push([+v]),a),[]));
  Object.entries({A:'06201446|1434|2046',B:'00063645443303|3342413000',C:'41301001051636 45'.replace(' ',''),D:'000626444220 00'.replace(' ',''),E:'40000646|0333',F:'400006|0333',G:'413010010516364543 23'.replace(' ',''),H:'0006|4046|0343',I:'2026',J:'404536160 5'.replace(' ',''),K:'0006|400346',L:'000646',M:'0600234046',N:'06004640',O:'100105163645413010',P:'0600304132 3303'.replace(' ',''),Q:'100105163645413010|2446',R:'06003041323303|2346',S:'413010010213334445361605',T:'0040|2026',U:'000516364540',V:'002640',W:'0016233640',X:'0046|4006',Y:'002340|2326',Z:'00400646',
    0:'100105163645413010|0541',1:'112026|1636',2:'0110304142 0646'.replace(' ',''),3:'00402333444536160 5'.replace(' ',''),4:'36300444',5:'400002324345361605',6:'401001051636454433 03'.replace(' ',''),7:'004016',8:'100102133344453616050413|3342413010',9:'0616364541301001021343','-':'0343','+':'0343|2125','.':'2526','/':'0640',':':'2122|2425','=':'0242|0444','>':'014305','<':'410345'}).forEach(([c,s])=>add(c,s));g[' ']=[];return g})();
// 글자를 선분으로 바꾼다. h는 글자 높이(mm), 가운데 맞춤
const strokes=(t,x,y,h=1.3,rot=0)=>{const k=h/6,w=(t.length*5.2-1.2)*k,out=[];[...t].forEach((c,i)=>{for(const s of GLYPH[c]||[])out.push(s.map(([a,b])=>{const X=i*5.2*k+a*k-w/2,Y=b*k-h/2;return rot?[x+Y,y-X]:[x+X,y+Y]}))});return out};
// 실크 인쇄: 면마다 부품의 외곽선과 기호. 앞에서 본 좌표이고, 뒷면(1)의 글자는 뒤에서 읽도록 좌우를 뒤집는다
function silk(side=0){
  const L=[],flip=side?(l,c)=>l.map(p=>p.map(([x,y])=>[2*c-x,y])):l=>l,text=(t,x,y,h=1.2,rot=0)=>L.push(...flip(strokes(t,x,y,h,rot),x)),rect=([a,b,w,h],x,y)=>L.push([[x+a,y+b],[x+a+w,y+b],[x+a+w,y+b+h],[x+a,y+b+h],[x+a,y+b]]),circ=([a,b,r],x,y)=>L.push([...Array(33).keys()].map(i=>[x+a+r*Math.cos(i*Math.PI/16),y+b+r*Math.sin(i*Math.PI/16)]));
  for(const ref in PLACE){const f=footOf(ref);if(f.back!==!!side)continue;if(f.body)rect(f.body,f.x,f.y);if(f.round)circ(f.round,f.x,f.y)}
  if(side){text('U1 ESP32-DEVKITC V4',55,30.48,1.6);text('ANTENNA',38,30.48,1.2,1);text('USB',72.4,30.48,1.8,1);text('3V3',30.8,20,1);text('5V',74.2,20.6,1);text('C1',15.24,19.6);text('+',12.2,20.9,1.4);return{lines:L}}
  [['LEFT',12.7],['RIGHT',27.94],['B',48.26],['A',63.5]].forEach(([t,x],i)=>{text(t,x,10.795,1.15);text('SW'+(i+1),x,15.1,1.1)});
  text('BT1',20.32,3.81,1.1);text('+',15.6,3.81,1.4);text('-',25,3.81,1.4);['GND','VCC','SCL','SDA'].forEach((t,i)=>text(t,34.29+2.54*i,6.9,1,1));
  text('C2',38.1,12.4,1.1);text('SW5',11.4,26.67,1);text('ON',11.2,22.4,1);text('OFF',11.4,30.6,1);text('D1',19.9,33.9,1.1);L.push([[14.2,34.21],[14.2,36.91]]);text('R1 330',54.61,22.86,1.1);text('BZ1',54.61,30,1.2);
  text('GAME CONSOLE',36.5,38.6,1.5);text('BLUEPRINTS.BENELOG.NET',36.5,41,1);return{lines:L}}
function gerbers(NETS,T){
  const B=BOARD,pads=boardPads(NETS),tr=TRACK_LIST(T),vias=VIA_LIST(T),n6=v=>Math.round(v*1e6),pt=(x,y)=>`X${n6(x)}Y${n6(B.h-y)}`;
  const file=(fn,draw)=>{const ap={},body=[];let cur='';const use=d=>{const k=+d.toFixed(3),c=ap[k]??='D'+(10+Object.keys(ap).length);if(c!==cur){body.push(c+'*');cur=c}};
    draw({pol:p=>body.push(`%LP${p}*%`),flash:(x,y,d)=>{use(d);body.push(pt(x,y)+'D03*')},line:(p,d)=>{use(d);p.forEach(([x,y],i)=>body.push(pt(x,y)+(i?'D01*':'D02*')))},region:p=>{body.push('G36*');p.forEach(([x,y],i)=>body.push(pt(x,y)+(i?'D01*':'D02*')));body.push('G37*')}});
    return[`%TF.GenerationSoftware,blueprints.benelog.net,game-console*%`,`%TF.FileFunction,${fn}*%`,'%FSLAX46Y46*%','%MOMM*%','G01*',...Object.entries(ap).map(([d,c])=>`%AD${c.replace('D','D')}C,${d}*%`),...body,'M02*',''].join('\n')};
  const ring=(m,r)=>{const p=[],arc=(cx,cy,a0)=>{for(let i=0;i<=8;i++){const a=(a0+i*11.25)*Math.PI/180;p.push([cx+(r-m)*Math.cos(a),cy+(r-m)*Math.sin(a)])}};arc(B.w-r,B.h-r,0);arc(r,B.h-r,90);arc(r,r,180);arc(B.w-r,r,270);p.push(p[0]);return p};
  const copper=l=>file(l?'Copper,L2,Bot':'Copper,L1,Top',o=>{const seg=s=>[[s[0],s[1]],[s[2],s[3]]];
    o.pol('D');o.region(ring(B.edge-.3,B.r));o.pol('C');
    for(const[x,y]of B.holes)o.flash(x,y,6.4);for(const p of pads)o.flash(p.x,p.y,p.d+2*B.pour);for(const v of vias)if(v.n!=='GND')o.flash(v.x,v.y,B.via+2*B.pour);for(const t of tr[l])if(t.n!=='GND')o.line(seg(t.s),t.w+2*B.pour);
    for(const s of T.clear?.[l]||[])o.line(seg(s),s[4]);
    o.pol('D');for(const t of thermals(pads,tr,vias,l))o.line(seg(t.s),t.w);for(const t of tr[l])o.line(seg(t.s),t.w);for(const p of pads)o.flash(p.x,p.y,p.d);for(const v of vias)o.flash(v.x,v.y,B.via)});
  const mask=l=>file(`Soldermask,${l?'Bot':'Top'}`,o=>{for(const p of pads)o.flash(p.x,p.y,p.d+2*B.ring);for(const[x,y]of B.holes)o.flash(x,y,B.hole+.2)});
  const drill=(plated,H)=>{const t=[...new Set(H.map(h=>h[2]))].sort((a,b)=>a-b);return['M48',';TYPE='+(plated?'PLATED':'NON_PLATED'),'METRIC,TZ',...t.map((d,i)=>`T${i+1}C${d.toFixed(3)}`),'%','G90','G05',...t.flatMap((d,i)=>[`T${i+1}`,...H.filter(h=>h[2]===d).map(([x,y])=>`X${x.toFixed(3)}Y${(B.h-y).toFixed(3)}`)]),'T0','M30',''].join('\n')};
  return{[B.name+'-F_Cu.gtl']:copper(0),[B.name+'-B_Cu.gbl']:copper(1),[B.name+'-F_Mask.gts']:mask(0),[B.name+'-B_Mask.gbs']:mask(1),
    [B.name+'-F_Silkscreen.gto']:file('Legend,Top',o=>{for(const p of silk(0).lines)o.line(p,.15)}),[B.name+'-B_Silkscreen.gbo']:file('Legend,Bot',o=>{for(const p of silk(1).lines)o.line(p,.15)}),[B.name+'-Edge_Cuts.gm1']:file('Profile,NP',o=>o.line(ring(0,B.r),.1)),
    [B.name+'-PTH.drl']:drill(true,[...pads.map(p=>[p.x,p.y,p.h]),...vias.map(v=>[v.x,v.y,B.viaHole])]),[B.name+'-NPTH.drl']:drill(false,B.holes.map(([x,y])=>[x,y,B.hole]))};
}
if(typeof module!=='undefined')module.exports={gerbers,silk,strokes};
