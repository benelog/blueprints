// 분광기의 치수(mm), 부품, 조립 단계, 광학 계산. 도면, DXF, 3D 모형, 부품 목록의 규격, 계산기, 보정 도구가 모두 이 값을 쓴다.
// 값을 바꾸면 index.html, lessons.js, 아래의 확인 문제, blueprints.js의 문장에 있는 숫자는 직접 고친다.
// 평면 좌표 (u,v): u는 슬릿에서 격자로 가는 방향, v는 옆 방향이고 슬릿은 u=0, 격자의 중심은 u=L이다. y는 책상에서의 높이.
// 휴대전화 판의 좌표 (s,n): s는 판을 따라가는 방향, n은 판에 수직으로 상자의 바깥을 향한다. 격자의 중심이 s=0, n=0이다.
const D={
  t:3,L:200,phi:33.4,lines:1000,axis:65,                       // 판 두께, 슬릿과 격자의 거리, 휴대전화 판의 기울기(°), 격자의 선 수(개/mm), 광축의 높이
  box:{w:54,y0:33,y1:97},                                      // 상자의 안쪽 폭, 바닥판의 윗면, 옆판의 윗면
  slit:{w:.2,win:[5,16],boltY:26,hole:3.4},                    // 창의 폭과 높이, 광축에서 볼트까지의 높이 차이, 볼트 구멍의 지름. 앞판과 덮개판이 함께 쓴다
  cover:{w:50,h:64},blade:{w:22,l:43,t:.1,slot:3},             // 덮개판의 위쪽 끝은 앞판의 위쪽 끝과 같다
  baffle:{u:100,win:[14,22]},
  rear:{s0:-118,s1:38,h:100,ap:16,slotS:[-46,-104],slotY:[13,41],slotW:3.4,notch:[-89,-67],notchH:6}, // 구멍의 지름 ap, 긴 구멍의 s와 양 끝 원호의 중심 높이, 벨크로 띠가 지나는 홈
  card:{w:50,h:50,t:.8,win:[36,24]},                           // 종이틀에 끼운 회절격자
  shelf:{s0:-114,s1:-30,strip:22,depth:18,lip:8,hole:9},       // 선반의 앞뒤 폭 depth, 턱의 높이 lip, 뒤띠의 구멍은 위쪽 끝에서 hole
  foam:{t:5,ring:40,hole:20,strip:[-112,-100],stripY:[60,95]},
  strap:{w:18,t:1.2},                                          // 홈의 가운데를 지난다
  foot:{u:[-35,5],s:-62},                                      // 버팀판: 앞쪽 두 꼭짓점의 u−L, 휴대전화 판을 따라 닿는 끝의 s
  phone:{l:150,w:72,t:8,cx:35,cy:22},                          // 그림에 쓴 휴대전화. 렌즈 중심은 위쪽 끝에서 cx, 긴 변에서 cy
  cyRange:[12,40],
  cam:{eq:26,s:10,pupil:4,px:4032}};                           // 카메라의 가정: 35mm 환산 초점 거리, 격자에서 동공까지의 거리, 동공의 지름, 사진의 가로 화소
const RAD=Math.PI/180,SIN=Math.sin(D.phi*RAD),COS=Math.cos(D.phi*RAD);
// (s,n)을 평면 좌표로 바꾼다. 상자의 v 위치에서 휴대전화 판의 안쪽 면이 지나는 u
const toUV=(s,n=0)=>[D.L-SIN*s+COS*n,COS*s+SIN*n],rearU=v=>D.L-v*SIN/COS;
D.out=D.box.w/2+D.t;                                           // 상자 바깥쪽 면의 v
D.sideL=rearU(-D.box.w/2)-D.t;D.sideR=rearU(D.out)-D.t;        // 긴 옆판과 짧은 옆판의 길이
D.basePts=[[D.t,-D.box.w/2],[rearU(-D.box.w/2),-D.box.w/2],[rearU(D.box.w/2),D.box.w/2],[D.t,D.box.w/2]];
D.lidPts=[[0,-D.out],[rearU(-D.out),-D.out],[rearU(D.out),D.out],[0,D.out]];
{const e=toUV(D.foot.s),[a,b]=D.foot.u;D.footPts=[[D.L+a,-D.out],[rearU(-D.out),-D.out],e,[D.L+b,e[1]]]}
{const c=(D.rear.notch[0]+D.rear.notch[1])/2;D.strap.s=[c-D.strap.w/2,c+D.strap.w/2]}
D.shelfY=D.axis-D.phone.cy;                                    // 선반 윗면의 높이

// ── 광학 ── 파장은 nm, 격자 간격은 1e6/선 수 (nm)
const halfFov=(zoom=1,eq=D.cam.eq)=>Math.atan(43.2666*.8/2/(eq*zoom))/RAD;   // 4:3 사진의 긴 변 방향 시야의 절반(°). 43.27mm는 35mm 필름의 대각선
const betaOf=(l,lines=D.lines,i=D.phi,m=1)=>{const s=m*l*lines/1e6-Math.sin(i*RAD);return Math.abs(s)<=1?Math.asin(s)/RAD:null};   // 회절각(°). 없으면 null
// 격자에서 s만큼 뒤에 있는 카메라가 보는 방향의 tan. 광선마다 격자를 지나는 자리 q가 달라 입사각이 조금 달라지는 것까지 계산한다
const camTan=(l,lines=D.lines,s=D.cam.s,L=D.L)=>{let b=0;for(let k=0;k<30;k++){const q=-s*Math.tan(b),x=l*lines/1e6+(q-L*SIN)/Math.sqrt(L*L-2*L*q*SIN+q*q);if(Math.abs(x)>=1)return null;b=Math.asin(x)}return Math.tan(b)};
const fPx=(px=D.cam.px,zoom=1)=>px/2/Math.tan(halfFov(zoom)*RAD);
// 구분할 수 있는 파장 차이(nm): 슬릿의 폭, 화소 2개, 동공에 들어오는 격자 선의 수
const blur=(w=D.slit.w,lines=D.lines,L=D.L,i=D.phi,l=550)=>{const d=1e6/lines,slit=d*Math.cos(i*RAD)*w/L,pix=2*d/fPx(),dif=l/(lines*D.cam.pupil);return{slit,pix,dif,all:Math.hypot(slit,pix,dif)}};
// 광원의 스펙트럼. line: [파장, 폭(nm), 세기], cont: 연속 스펙트럼. 형광등의 세기와 폭, LED의 모양은 개략값이다
const gauss=(l,c,w)=>Math.exp(-4*Math.LN2*((l-c)/w)**2);
const SOURCES={
  cfl:{n:'삼파장 형광등',cont:()=>.006,line:[[404.66,.3,.14],[435.83,.3,.7],[487.7,6,.22],[543.5,1.8,.6],[546.07,.3,.8],[576.96,.3,.08],[579.07,.3,.08],[585,5,.13],[587.6,1.8,.1],[593.4,1.8,.14],[599.5,1.8,.1],[611,1.8,1],[625.5,3,.06],[631,1.8,.16],[650.5,1.8,.05],[662,1.8,.05],[687.5,2,.06],[693.5,2,.05],[707.5,3,.2]]},
  led:{n:'흰색 LED',cont:l=>gauss(l,450,20)+.62*gauss(l,562,125),line:[]},
  sun:{n:'종이에 반사된 햇빛',cont:l=>{const p=x=>1/(x**5*(Math.exp(14387.77/(x*5772))-1)),a=[[393.4,1.6,.7],[396.8,1.4,.7],[430.8,1.4,.5],[486.1,.9,.6],[517.8,1.8,.5],[527,.8,.45],[589,.35,.7],[589.6,.35,.7],[656.3,.9,.7],[686.9,1.6,.6]];return p(l/1000)/p(.502)*a.reduce((t,[c,w,k])=>t*(1-k*gauss(l,c,w)),1)},line:[]},
  bulb:{n:'백열전구',cont:l=>{const p=x=>1/(x**5*(Math.exp(14387.77/(x*2700))-1));return p(l/1000)/p(.72)},line:[]}};
// 폭 b(nm)로 번진 스펙트럼. 380~720nm를 step 간격으로 계산하고 최댓값을 1로 맞춘다
const spectrum=(id,b,step=.5)=>{const S=SOURCES[id],o=[],h=.3;for(let l=380;l<=720;l+=step){let v=0,n=0;for(let k=-1.2;k<=1.2;k+=h){const w=gauss(k,0,1);v+=w*S.cont(l+k*b);n+=w}v/=n;for(const[c,w,a]of S.line){const W=Math.hypot(w,b);v+=a*w/W*gauss(l,c,W)*Math.min(3,1/w)**.6}o.push([l,v])}const m=Math.max(...o.map(p=>p[1]));return o.map(([l,v])=>[l,v/m])};
// 파장을 화면의 색으로 바꾸는 근사식
const waveRGB=l=>{let r=0,g=0,b=0;if(l<440){r=(440-l)/60;b=1}else if(l<490){g=(l-440)/50;b=1}else if(l<510){g=1;b=(510-l)/20}else if(l<580){r=(l-510)/70;g=1}else if(l<645){r=1;g=(645-l)/65}else r=1;const k=l<420?.3+.7*Math.max(0,l-380)/40:l>680?.3+.7*Math.max(0,740-l)/60:1;return[r,g,b].map(x=>Math.max(0,Math.min(1,x))*k)};
const waveCss=(l,a=1)=>`rgb(${waveRGB(l).map(x=>Math.round(255*Math.min(1,x*a)**.6)).join()})`;

const n3=k=>[COS*k,0,-SIN*k];
// 부품 목록에 쓰는 크기. 소수 첫째 자리까지, 정수이면 소수점 없이 쓴다
const mm=(v,n=1)=>String(+v.toFixed(n)),by=(...v)=>v.map(x=>mm(x)).join('×'),BOXH=D.box.y1-D.box.y0,REARW=D.rear.s1-D.rear.s0,SHELFW=D.shelf.s1-D.shelf.s0,FOOT=[0,1].map(i=>mm(Math.abs(D.footPts[2][i]-D.footPts[0][i]),0)).join('×');
const PARTS=[
{g:'슬릿',ref:'FP',n:'앞판',s:`${D.t}mm 판, ${by(2*D.out,D.box.y1)}mm, 창 ${by(...D.slit.win)}mm`,d:'면도날을 붙이는 기준면입니다. 창으로 들어온 빛만 상자 안으로 지나갑니다.',t:'검은색 발포 PVC(포맥스)나 MDF를 씁니다. MDF는 안쪽 면을 무광 검은색으로 칠합니다.',ex:[-60,0,0],how:'창이 위쪽에 오게 세웁니다.'},
{ref:'RB',n:'면도날',s:`양날 면도날 ${by(D.blade.l,D.blade.w,D.blade.t)}mm`,q:2,d:'곧고 얇은 날 두 개의 틈이 슬릿입니다. 날의 두께가 0.1mm여서 비스듬한 빛이 옆면에 반사되지 않습니다.',t:'베임 방지 장갑을 끼고 날의 짧은 변만 잡습니다. 쓰지 않는 바깥쪽 날에는 종이테이프를 붙입니다.',ex:[-95,0,0],how:'두 날을 창의 가운데에서 마주 보게 놓습니다.'},
{ref:'CP',n:'덮개판',s:`${D.t}mm 판, ${by(D.cover.w,D.cover.h)}mm, 창 ${by(...D.slit.win)}mm`,d:'면도날을 앞판에 눌러 고정하고, 드러난 날을 모두 덮습니다.',ex:[-130,0,0],how:'창을 앞판의 창에 맞춰 면도날 위에 덮습니다.'},
{ref:'BS',n:'슬릿 볼트',s:'M3×16 볼트 2개, 와셔 2개, 나비너트 2개',d:'덮개판을 조입니다. 나비너트를 풀면 슬릿의 폭을 다시 맞출 수 있습니다.',ex:[-170,0,0],how:'볼트의 머리를 상자 안쪽에 두고 바깥에서 나비너트를 조입니다.'},
{g:'상자',ref:'BT',n:'바닥판',s:`${D.t}mm 판, ${by(D.sideL,D.box.w)}mm 사다리꼴`,d:`비스듬하게 자른 변이 휴대전화 판의 각도 ${D.phi}°를 정합니다.`,ex:[0,-70,0],how:'비스듬한 변을 뒤쪽으로 하여 앞판에 붙입니다.'},
{ref:'SL',n:'긴 옆판',s:`${D.t}mm 판, ${by(D.sideL,D.box.y1)}mm`,d:`상자의 옆면이고, 아래로 ${D.box.y0-D.t}mm 내려온 부분이 다리입니다.`,ex:[0,0,80],how:'바닥판의 긴 변에 붙입니다.'},
{ref:'SR',n:'짧은 옆판',s:`${D.t}mm 판, ${by(D.sideR,D.box.y1)}mm`,d:`반대쪽 옆면입니다. 뒤쪽이 비스듬하므로 길이가 ${mm(D.sideL-D.sideR)}mm 짧습니다.`,ex:[0,0,-80],how:'바닥판의 짧은 변에 붙입니다.'},
{ref:'BA',n:'차광판',s:`${D.t}mm 판, ${by(D.box.w,BOXH)}mm, 창 ${by(...D.baffle.win)}mm`,d:'옆판에 비스듬히 부딪혀 반사된 빛을 막고, 상자가 비틀어지지 않게 잡습니다.',ex:[0,100,0],how:`슬릿에서 ${D.baffle.u}mm 떨어진 자리에 위에서 내려 붙입니다.`},
{g:'격자와 휴대전화 판',ref:'RP',n:'휴대전화 판',s:`${D.t}mm 판, ${by(REARW,D.rear.h)}mm, 구멍 지름 ${D.rear.ap}mm`,d:'격자와 카메라를 나란히 놓습니다. 바깥으로 길게 나온 부분이 휴대전화를 받칩니다.',ex:n3(60),how:'바닥판의 비스듬한 변에 맞춰 붙입니다.'},
{ref:'GR',n:'회절격자',s:`투과형 필름 ${D.lines}선/mm, 종이틀 ${by(D.card.w,D.card.h)}mm`,d:'빛을 파장마다 다른 각도로 보냅니다.',t:'종이틀이 없는 필름은 40×40mm로 잘라 네 변에 테이프를 붙입니다. 필름의 가운데는 만지지 않습니다.',ex:[-20,95,10],how:'격자의 선이 슬릿과 나란하게 휴대전화 판의 안쪽에 붙입니다.'},
{ref:'GP',n:'버팀판',s:`${D.t}mm 판, ${FOOT}mm`,d:'긴 옆판과 휴대전화 판을 이어 바깥으로 나온 부분이 휘지 않게 합니다.',ex:[10,-45,70],how:'긴 옆판과 휴대전화 판이 만나는 바닥 쪽 모서리에 붙입니다.'},
{g:'휴대전화 받침',ref:'SH',n:'선반',s:`${D.t}mm 판 ${by(SHELFW,D.shelf.strip)}, ${by(SHELFW,D.shelf.depth)}, ${by(SHELFW,D.shelf.lip)}mm를 붙임`,d:'휴대전화의 긴 변을 받칩니다. 위아래로 옮겨 카메라의 높이를 광축에 맞춥니다.',ex:n3(125),how:'뒤띠를 휴대전화 판에 대고 긴 구멍에 맞춥니다.'},
{ref:'BR',n:'선반 볼트',s:'M3×16 볼트 2개, 와셔 2개, 나비너트 2개',d:'선반을 원하는 높이에서 고정합니다.',ex:n3(165),how:'선반 쪽에서 볼트를 넣고 뒤에서 나비너트를 조입니다.'},
{ref:'FM',n:'차광 스펀지',s:`검은색 EVA 스펀지 ${D.foam.t}mm, ${by(D.foam.ring,D.foam.ring)}mm 고리와 ${by(D.foam.strip[1]-D.foam.strip[0],D.foam.stripY[1]-D.foam.stripY[0])}mm 띠`,d:'카메라 둘레로 들어오는 빛을 막고, 튀어나온 카메라 때문에 휴대전화가 기울지 않게 합니다.',ex:n3(95),how:'고리는 구멍 둘레에, 띠는 반대쪽 끝에 붙입니다.'},
{g:'촬영 준비',ref:'LD',n:'뚜껑',s:`${D.t}mm 판, ${by(D.lidPts[1][0],2*D.out)}mm 사다리꼴`,d:'위쪽에서 들어오는 빛을 막습니다. 접착하지 않고 검은 테이프로 붙여 격자를 바꿀 때 엽니다.',ex:[0,130,0],how:'상자 위에 올리고 둘레를 검은 테이프로 막습니다.'},
{ref:'PH',n:'스마트폰',s:`가지고 있는 제품. 렌즈가 긴 변에서 ${D.cyRange[0]}~${D.cyRange[1]}mm인 것`,d:'격자에서 나온 빛을 렌즈로 모아 스펙트럼을 촬영합니다. 케이스는 벗깁니다.',t:`그림은 ${by(D.phone.l,D.phone.w,D.phone.t)}mm이고 렌즈가 긴 변에서 ${D.phone.cy}mm인 제품입니다.`,ex:n3(215),how:'카메라가 있는 끝을 구멍 쪽으로 하여 선반에 가로로 세웁니다.'},
{ref:'ST',n:'벨크로 띠',s:`폭 ${D.strap.w}mm, 길이 350mm`,d:'휴대전화를 스펀지에 가볍게 눌러 떨어지지 않게 합니다.',ex:[COS*150,75,-SIN*150],how:'휴대전화 판 아래의 홈을 지나 휴대전화까지 한 바퀴 감습니다.'}];
const STEPS=[
{name:'슬릿',add:['FP','RB','CP','BS'],dir:[-1,.35,.6],check:{q:'슬릿의 폭을 0.2mm에서 0.4mm로 넓히면 사진은 어떻게 달라질까요?',a:['밝아지고 이웃한 선이 겹친다','어두워지고 선이 가늘어진다','색의 순서가 바뀐다'],ok:0,why:'들어오는 빛은 2배가 되지만, 선마다 슬릿의 모양이 그대로 찍히므로 선의 폭도 2배가 됩니다.'}},
{name:'상자',add:['BT','SL','SR','BA'],dir:[-.6,.75,1],check:{q:'상자의 안쪽을 무광 검은색으로 만드는 까닭은 무엇일까요?',a:['상자가 가벼워진다','벽에서 반사된 빛이 스펙트럼에 섞이지 않는다','격자의 선 수가 늘어난다'],ok:1,why:'벽에서 반사된 빛은 여러 방향에서 격자에 들어가 사진 전체를 뿌옇게 만듭니다.'}},
{name:'격자와 휴대전화 판',add:['RP','GR','GP'],dir:[.35,.6,1],check:{q:'격자를 슬릿 뒤에 대고 전등을 보았더니 색이 위아래로 퍼졌습니다. 어떻게 해야 할까요?',a:['격자를 앞뒤로 뒤집는다','격자를 90도 돌린다','슬릿을 넓힌다'],ok:1,why:'색은 격자의 선에 수직인 방향으로 퍼집니다. 슬릿이 세로이므로 격자의 선도 세로여야 합니다.'}},
{name:'선반과 스펀지',add:['SH','BR','FM'],dir:[1,.45,.35],check:{q:'렌즈의 중심이 긴 변에서 15mm인 휴대전화입니다. 구멍의 중심이 높이 65mm에 있을 때 선반의 윗면은 어느 높이에 고정할까요?',a:['15mm','50mm','80mm'],ok:1,why:'선반의 윗면에서 렌즈까지 15mm이므로 65 − 15 = 50mm입니다.'}},
{name:'뚜껑과 스마트폰',add:['LD','PH','ST'],dir:[.8,.6,.75],check:{q:'햇빛의 스펙트럼을 촬영하는 올바른 방법은 무엇일까요?',a:['슬릿을 태양에 똑바로 향한다','태양을 등지고, 햇빛이 비친 흰 종이에 슬릿을 향한다','선글라스를 쓰고 태양을 향한다'],ok:1,why:'종이에서 흩어진 빛도 햇빛과 스펙트럼이 거의 같고, 눈과 카메라가 손상되지 않습니다.'}}];
// 사진의 가로 위치 x와 파장의 관계: x = x0 + f × tan β, β = asin(λ/d − sin φ). 두 선의 위치로 x0와 f를 구한다
const calibrate=(l1,x1,l2,x2,lines=D.lines)=>{const T=l=>{const b=betaOf(l,lines);return b===null?null:Math.tan(b*RAD)},a=T(l1),b=T(l2);if(a===null||b===null||x1===x2||l1===l2)return null;const f=(x2-x1)/(b-a),x0=x1-f*a;return{f,x0,nm:x=>1e6/lines*(SIN+Math.sin(Math.atan((x-x0)/f))),px:l=>{const t=T(l);return t===null?null:x0+f*t}}};
