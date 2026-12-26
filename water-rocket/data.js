// 물 로켓과 발사대의 치수(mm), 질량(g), 부품, 조립 단계. 도면, 3D 모형, 계산, STL이 모두 이 값을 쓴다.
// Y는 병의 주둥이 끝면에서 병 바닥(기수) 쪽으로, h는 발사대 윗판의 윗면에서 위로, 옆판의 x와 y는 회전축에서 측정한다.
const D={
  // 병: Petainer 1.5L 탄산음료용 병(지름 94.4, PCO 1810 주둥이일 때 높이 317, 43g)을 주둥이가 4mm 짧은 PCO 1881로 바꾼 값. 주둥이의 치수는 ISBT 규격
  bottle:{V:1500,d:94.4,len:313,bore:21.72,root:24.2,thread:27.4,ring:33,ringY:[15.4,17],shank:26.2,neck:22,shoulder:135,base:278,k:1.3,wall:.25,m:42},
  p:{use:3.5,valve:4,test:4,burst:6.9},                 // 게이지압(bar): 사용 상한, 안전밸브, 수압 시험, 병의 내압(100psi)
  water:450,Cd:.5,yield:90,                                // 권장하는 물(mL), 항력 계수(가정), 연신 PET의 항복 강도(MPa)
  fin:{n:4,root:70,tip:78,span:105,sweep:170,y:203,t:3},    // y는 뿌리 앞쪽 끝의 높이, sweep은 끝이 꼬리 쪽으로 물러난 거리
  fs:{y:[133,203]},bay:{y:[262,322],r:48.2},                // 날개 통과 낙하산 통. 두 번째 병의 원통을 잘라 쓴다. r은 안쪽 반지름
  nose:{cut:50,skirt:10,ball:70,stop:{w:3,h:8}},           // 기수: 두 번째 병의 어깨를 자르는 높이, 통에 들어가는 길이, 공의 지름
  clay:{m:60,rho:1.7},chute:{d:600,m:13,Cd:.75,line:600},tape:10,sheet:.28,
  rho:{pet:1.38,balsa:.15,ball:.06,eva:.1},                // g/cm³. 발사나무, 공, EVA는 가정한 값
  // 발사대
  base:{x:[-170,250],w:140,h:38},foot:{x:[-135,215],w:60,t:18,len:360,peg:9,pegZ:165},
  side:{t:9,z:70,pivot:175,r:87,screws:[[-60,-138],[0,-138],[60,-138]],hole:8.5,screw:4.5},
  index:{x:60,y:-45,deg:[0,10,20,90]},                      // 각도 구멍. 회전축에서 75mm 떨어진 자리
  cheek:{t:9,z:51.5,x:[-50,75],y:[-60,30],tab:{x:[-34,34],w:26,h:9}},
  top:{t:9,x:62,z:68,y:30,bore:16.5,bolt:36,bd:5.5,post:38,cord:9},
  tube:{d:15.88,t:.8,top:185,below:39},
  holder:{foot:96,footH:8,skirt:58,cav:48,cavH:22,roof:30,col:33,mouth:88,stem:21.3,stemH:8,bore:16.3,slots:8,slotW:5.4,slotT:1.7,pinY:80},
  oring:{id:15.47,w:3.53,h:3.5},ring2:{d:21.3,id:16,h:8},
  tie:{w:4.8,t:1.3,r:16.55,head:[8,6.5,4.2],n:8,F:222},     // 케이블 타이. head는 폭, 높이, 두께. F는 한 개의 최소 인장 강도(N)
  collar:{id:36.4,d:44,h:26,top:23.5,drop:30,lug:6,lugR:44,lugW:12},
  post:{d:5,len:110},spring:{d:8,w:.6,n:20,free:80},shaftCollar:{d:34,w:13},pin:4,
  hose:{d:8,id:5,len:10000},panel:{w:220,h:140,t:12}};
// 발사대의 높이(바닥 기준). 윗판의 윗면과 병 주둥이의 끝면
D.yT=D.side.pivot+D.top.y+D.top.t;D.yM=D.yT+D.holder.mouth;
const RAD=Math.PI/180,TAU2=Math.PI*2;
// 병 바깥면의 반지름. 주둥이의 나사산은 빼고 뿌리 지름을 쓴다
const bottleR=y=>{const b=D.bottle,R=b.d/2,s=b.shank/2;return y<0||y>b.len?0:y<b.ringY[0]?b.root/2:y<b.ringY[1]?b.ring/2:y<b.neck?s:y<b.shoulder?s+(R-s)*Math.sin(Math.PI/2*(y-b.neck)/(b.shoulder-b.neck))**b.k:y<b.base?R:R-14*((y-b.base)/(b.len-b.base))**2.2};
const integ=(f,a,b,n=2000)=>{let s=0;const h=(b-a)/n;for(let i=0;i<n;i++)s+=f(a+(i+.5)*h)*h;return s};
// 병 안쪽의 부피(mL). 뒤집어 세웠을 때 물 v가 차는 높이도 구한다
const innerR=y=>y<D.bottle.neck?D.bottle.bore/2:Math.max(0,bottleR(y)-D.bottle.wall);
const waterLevel=v=>{let s=0,y=0;while(s<v*1000&&y<D.bottle.len){s+=Math.PI*innerR(y+.25)**2*.5;y+=.5}return y};
D.volume=integ(y=>Math.PI*innerR(y)**2,0,D.bottle.len)/1000;
{const b=D.bottle,n=D.nose,R=b.d/2,rc=bottleR(n.cut),q=n.ball/2,rim=D.bay.y[1],B=D.fin,rho=D.rho;
D.rim=rim;D.noseTop=rim+b.shoulder-n.cut;D.cutR=rc;D.ballY=D.noseTop+Math.sqrt(q*q-rc*rc);D.len=D.ballY+q;
// 점토는 공의 바로 아래에서 기수 안쪽을 채운다. 부피에서 아래 끝의 높이를 구한다
D.clay.y1=D.ballY-q-.2;{let v=0,y=D.clay.y1;while(v<D.clay.m/D.clay.rho*1000){y-=.05;v+=Math.PI*(bottleR(b.shoulder-(y-rim))-.6)**2*.05}D.clay.y0=y}
// 기수의 바깥 반지름(Y 기준)
D.noseR=y=>y>D.noseTop?Math.sqrt(Math.max(0,q*q-(y-D.ballY)**2)):y>rim?bottleR(b.shoulder-(y-rim)):R;
D.A={bore:Math.PI/4*b.bore**2,tube:Math.PI/4*D.tube.d**2,front:Math.PI/4*b.d**2};
// 날개 한 장의 넓이와 도심(뿌리 앞쪽 끝에서 꼬리 쪽으로)
B.A=(B.root+B.tip)/2*B.span;B.cx=(B.root**2+B.root*B.tip+B.tip**2+B.sweep*(B.root+2*B.tip))/(3*(B.root+B.tip));
// 질량 요소 [이름, g, 무게 중심의 Y]
const shell=(a,z)=>integ(y=>TAU2*bottleR(y),a,z)*D.sheet*rho.pet/1000,sy=integ(y=>TAU2*bottleR(y)*y,n.cut,b.shoulder)/integ(y=>TAU2*bottleR(y),n.cut,b.shoulder);
D.items=[['bottle',b.m,integ(y=>bottleR(y)*y,0,b.len)/integ(bottleR,0,b.len)],['finSleeve',TAU2*R*(D.fs.y[1]-D.fs.y[0])*D.sheet*rho.pet/1000,(D.fs.y[0]+D.fs.y[1])/2],['fins',B.n*B.A*B.t*rho.balsa/1000,B.y-B.cx],['bay',TAU2*D.bay.r*(rim-D.bay.y[0])*D.sheet*rho.pet/1000,(rim+D.bay.y[0])/2],
 ['nose',shell(n.cut,b.shoulder)+TAU2*R*n.skirt*D.sheet*rho.pet/1000+TAU2*(R+1.5)*n.stop.w*n.stop.h*rho.eva/1000,rim+b.shoulder-sy],['clay',D.clay.m,(D.clay.y0+D.clay.y1)/2],['ball',4/3*Math.PI*q**3*rho.ball/1000,D.ballY],['chute',D.chute.m,rim+25],['tape',D.tape,240]];
D.m=D.items.reduce((s,i)=>s+i[1],0);D.cg=D.items.reduce((s,i)=>s+i[1]*i[2],0)/D.m;}
// 바로만(Barrowman)의 식으로 구한 압력 중심. 기수 끝에서 측정한 거리 x로 계산한다. tail은 병의 목으로 좁아지는 부분을 넣는 비율
D.stability=({fin=D.fin,tail=1,cg=D.cg}={})=>{const b=D.bottle,d=b.d,R=d/2,Ab=Math.PI*R*R,Ln=D.len-D.rim,Vn=integ(y=>Math.PI*D.noseR(y)**2,D.rim,D.len),xn=Ln-Vn/Ab;
  const{root:r,tip:t,span:s,sweep:w,y}=fin,lf=Math.hypot(s,w+t/2-r/2),cf=(1+R/(s+R))*4*fin.n*(s/d)**2/(1+Math.sqrt(1+(2*lf/(r+t))**2)),xf=D.len-y+w/3*(r+2*t)/(r+t)+(r+t-r*t/(r+t))/6;
  const a2=Math.PI*(b.shank/2)**2,lb=b.shoulder-b.neck,Vb=integ(q=>Math.PI*bottleR(q)**2,b.neck,b.shoulder),ct=-2*(1-a2/Ab)*tail,xt=D.len-b.shoulder+(Vb-lb*a2)/(Ab-a2),C=2+cf+ct,x=(2*xn+cf*xf+ct*xt)/C;
  return{x,y:D.len-x,cf,ct,C,xn,xf,xt,cg:D.len-cg,cal:(x-(D.len-cg))/d}};
D.hoop=(p,t=D.bottle.wall,d=D.bottle.d)=>p*.1*d/(2*t);        // 원주 응력(MPa). p는 bar
D.force=p=>p*.1*D.A.bore;                                     // 병을 밀어 올리는 힘(N)
// 비행 계산에 넣는 값(SI 단위). 발사관을 벗어나는 거리는 발사관이 병 안에 들어간 길이와 같다
const craft=({water=D.water,p=D.p.use,ang=90,wind=0,chute=true,m=D.m,Cd=D.Cd}={})=>({V:D.bottle.V*1e-6,Vw:water*1e-6,p:p*1e5,A:D.A.bore*1e-6,At:D.A.tube*1e-6,seal:(D.holder.stemH+D.oring.h)/1000,tube:D.tube.top/1000,m:m/1000,Cd,S:D.A.front*1e-6,ang:ang*RAD,wind,late:.5,chute:chute?D.chute.Cd*Math.PI/4*(D.chute.d/1000)**2:0});
// ── 판재의 윤곽과 구멍 ── 도면(DXF)과 3D가 함께 쓴다
// 옆판: 회전축이 원점이다. 위쪽은 반지름 r인 반원, 아래는 받침목의 밑면까지 내려온다
const sidePoints=()=>{const{r,pivot}=D.side,y=D.foot.t-pivot,P=[[-r,y],[r,y]];for(let i=0;i<=36;i++)P.push([r*Math.cos(Math.PI*i/36),r*Math.sin(Math.PI*i/36)]);return P};
const indexHoles=()=>D.index.deg.map(a=>{const c=Math.cos(a*RAD),s=Math.sin(a*RAD);return[D.index.x*c-D.index.y*s,D.index.x*s+D.index.y*c]});
// 볼판: 위쪽의 턱 두 개를 윗판의 홈에 끼운다
const cheekPoints=()=>{const{x:[a,b],y:[c,d],tab}=D.cheek,P=[[a,c],[b,c],[b,d]];for(const x of[...tab.x].reverse())P.push([x+(x<0?tab.w:0),d],[x+(x<0?tab.w:0),d+tab.h],[x-(x<0?0:tab.w),d+tab.h],[x-(x<0?0:tab.w),d]);P.push([a,d]);return P};
// 윗판의 구멍 [x,z,반지름]과 홈 [x,z,폭,높이]
const topHoles=()=>{const t=D.top;return[[0,0,t.bore/2],...[45,135,225,315].map(a=>[t.bolt*Math.cos(a*RAD),t.bolt*Math.sin(a*RAD),t.bd/2]),[0,t.post,t.bd/2],[0,-t.post,t.bd/2],[t.post,0,t.cord/2],[-t.post,0,t.cord/2]]};
const topSlots=()=>{const{tab,z,t}=D.cheek,g=.15;return[-1,1].flatMap(k=>tab.x.map(x=>[(x<0?x:x-tab.w)-g,(k>0?z:-z-t)-g,tab.w+2*g,t+2*g]))};
// 날개 [축에서의 거리, Y]. r0은 뿌리의 반지름
const finPoints=(r0=0)=>{const f=D.fin;return[[r0,f.y],[r0+f.span,f.y-f.sweep],[r0+f.span,f.y-f.sweep-f.tip],[r0,f.y-f.root]]};
const PARTS=[
{g:'발사대 틀',ref:'BB',n:'받침목',s:'목재 140×38mm(구조재 2×6), 길이 420mm',d:'옆판 두 장의 간격을 140mm로 유지하고, 로켓을 눕혔을 때 발사대가 넘어지지 않게 무게를 더합니다.',t:'휘거나 갈라진 목재는 옆판이 비스듬해지므로 쓰지 않습니다.',ex:[0,0,0],how:'긴 쪽이 좌우로 놓이게 작업대에 둡니다.'},
{ref:'FT',n:'가로 발',s:'목재 60×18mm, 길이 360mm, 양 끝에 Ø9 구멍',q:2,d:'받침목의 폭 140mm를 360mm로 넓혀 옆으로 넘어지지 않게 합니다. 구멍에 텐트용 팩을 박아 땅에 고정합니다.',ex:[0,-90,0],how:'받침목의 아래에 직각으로 대고 나사로 고정합니다.'},
{ref:'SP',n:'옆판',s:'자작나무 합판 9mm, 174×244mm',q:2,d:'윗판과 로켓을 회전축에서 받칩니다. 각도 구멍 네 개로 발사각 90°, 80°, 70°와 눕힌 자세를 정합니다.',ex:[0,40,0],how:'받침목의 옆면에 대고 한 장에 나사 세 개로 고정합니다.'},
{ref:'CK',n:'볼판',s:'자작나무 합판 9mm, 125×99mm',q:2,d:'윗판을 회전축에 연결합니다. 회전축 구멍과 각도 구멍이 75mm 떨어져 있어 핀 하나로 각도가 고정됩니다.',ex:[0,110,0],how:'각도 구멍이 오른쪽 아래로 오게 두 장을 나란히 세웁니다.'},
{ref:'TP',n:'윗판',s:'자작나무 합판 9mm, 124×136mm',d:'고정대, 발사관, 안내 볼트를 고정합니다.',t:'볼판의 턱을 홈에 끼우고 목공용 접착제로 붙인 뒤 24시간 굳힙니다.',ex:[0,150,0],how:'홈 네 개를 볼판의 턱에 맞춰 끼웁니다.'},
{ref:'PV',n:'회전축 볼트',s:'M8×40 볼트 2개, M8 너트 2개, 와셔 4개, 풀림 방지 너트 2개',q:2,d:'옆판과 볼판을 연결하는 회전축입니다. 사이의 너트와 와셔가 간격 9.5mm를 유지합니다.',ex:[0,0,120],how:'옆판의 바깥쪽에서 끼우고, 옆판의 안쪽에서 너트를 조인 뒤 볼판을 끼웁니다.'},
{ref:'IP',n:'각도 핀',s:'강철봉 8mm, 길이 190mm, 손잡이 고리',d:'옆판과 볼판의 구멍을 함께 지나 발사각을 고정합니다.',ex:[0,0,190],how:'90° 구멍에 맞추고 앞쪽에서 끝까지 밀어 넣습니다.'},
{g:'발사관과 배관',ref:'LT',n:'발사관',s:'스테인리스 강관 13SU, 바깥지름 15.88mm, 두께 0.8mm, 길이 312mm',d:'병 속의 물 위까지 올라가 공기를 넣고, 발사할 때 로켓을 곧게 안내합니다.',t:'동관 15A(바깥지름 15.88mm)도 됩니다. PVC관은 압축 공기에 깨져 파편이 튈 수 있으므로 쓰지 않습니다.',ex:[0,430,0],how:'윗판의 가운데 구멍에 위에서 끼워 아래로 48mm 나오게 합니다.'},
{ref:'SC',n:'축 고정 링',s:'안지름 16mm 클램프형, 바깥지름 34mm, 폭 13mm',d:'압력이 발사관을 아래로 미는 힘을 윗판에 전달합니다.',ex:[0,185,0],how:'발사관에 끼우고 윗판의 윗면에 붙여 볼트를 조입니다.'},
{ref:'AF',n:'압착 어댑터',s:'15.88mm 압착 유니온, 1/2-1/4 부싱, 8mm 원터치 엘보',d:'발사관의 아래 끝에 공기 호스를 연결합니다. 정격 압력이 10bar 이상인 황동 제품을 씁니다.',ex:[0,-60,60],how:'발사관의 아래 끝에 끼우고 렌치 두 개로 조입니다.'},
{g:'고정대와 밀봉',ref:'HB',n:'고정대',s:'PETG 출력, 바닥 지름 96mm, 높이 96mm',d:'기둥의 윗면에 병의 주둥이가 닿습니다. 아래의 원통 안에 축 고정 링과 케이블 타이의 끝이 들어갑니다.',t:'벽 5겹, 내부 채움 50%, 적층 높이 0.2mm로 세워서 출력합니다. 안전핀 구멍은 4.2mm 드릴로 7mm 깊이까지 다듬습니다.',ex:[0,220,0],stl:1,how:'발사관에 끼워 윗판 위에 놓습니다.'},
{ref:'CT',n:'케이블 타이',s:'나일론 4.8×200mm, 인장 강도 222N 이상, 8개와 멈춤용 8개',q:8,d:'머리가 병목의 고리를 위에서 눌러 압력을 받는 병을 붙잡습니다.',t:'햇빛에 약해지므로 시즌마다, 또는 하얗게 변하거나 금이 가면 모두 새것으로 바꿉니다.',ex:[0,300,0],how:'고정대의 홈 여덟 개에 끼우고 아래쪽에서 다른 타이의 머리를 끼워 조입니다.'},
{ref:'OR',n:'O링',s:'AS568-208, 안지름 15.47mm, 굵기 3.53mm, NBR',d:'발사관과 병목 사이의 틈을 막습니다.',t:'실리콘 그리스를 얇게 바릅니다. 여분을 두 개 준비합니다.',ex:[0,330,0],how:'발사관에 끼워 고정대의 윗면까지 밀어 내립니다.'},
{ref:'RR',n:'윗링',s:'PETG 출력, 바깥지름 21.3mm, 안지름 16mm, 높이 8mm',d:'병이 빠져나갈 때 O링이 따라 올라가지 않게 누릅니다.',ex:[0,360,0],stl:1,how:'O링 위에 끼우고 에폭시로 발사관에 붙입니다. 접착제가 O링에 닿지 않게 합니다.'},
{g:'잠금 장치',ref:'GP',n:'안내 볼트와 스프링',s:'M5×110 볼트 2개, 압축 스프링(바깥지름 8mm, 선 지름 0.6mm, 길이 80mm) 2개, M5×25 볼트 4개, M5 너트 8개',q:2,d:'잠금 고리를 똑바로 안내하고 스프링으로 위쪽에 유지합니다. 맨 위의 너트는 고리가 병에 닿지 않게 막습니다.',ex:[0,265,0],how:'윗판의 아래에서 볼트를 끼워 고정대를 조이고 스프링을 끼웁니다.'},
{ref:'RC',n:'잠금 고리',s:'PETG 출력, 안지름 36.4mm, 높이 26mm, 귀 4개',d:'케이블 타이의 머리가 바깥으로 벌어지지 않게 감쌉니다. 30mm 내려가면 병이 풀립니다.',ex:[0,400,0],stl:1,how:'안내 볼트에 끼워 스프링 위에 놓고, 풀림 방지 너트를 끼웁니다.'},
{ref:'LP',n:'안전핀',s:'강철봉 4mm, 길이 52mm, 붉은 리본과 10m 줄',d:'잠금 고리의 바로 아래를 막아, 줄이 걸리거나 발에 차여도 발사되지 않게 합니다.',ex:[130,0,54],how:'잠금 고리 아래의 구멍에 오른쪽에서 끼웁니다.'},
{ref:'CD',n:'발사 줄',s:'폴리에스터 끈 2mm, 12m, 아이 볼트 2개, 고리 1개',d:'10m 떨어진 곳에서 잠금 고리를 아래로 당깁니다. 한 줄을 두 귀에 나눠 묶어 양쪽의 힘이 같습니다.',ex:[90,-40,0],how:'잠금 고리의 좌우 귀에 묶고 윗판의 구멍과 아이 볼트를 지나게 합니다.'},
{g:'조작반',ref:'CB',n:'조작반 받침',s:'합판 12mm, 220×140mm',d:'압력을 넣고 확인하고 빼는 부품을 한곳에 고정합니다. 발사대에서 10m 떨어진 곳에 둡니다.',ex:[40,0,60],how:'작업대의 오른쪽에 놓습니다.'},
{ref:'MF',n:'분배기',s:'알루미늄 분배기 블록 1/4, 연결 구멍 5개 이상',d:'호스, 압력계, 안전밸브, 배기 밸브, 주입 밸브를 한 공간으로 연결합니다. 남는 구멍은 플러그로 막습니다.',ex:[40,60,60],how:'받침 위에 나사로 고정합니다.'},
{ref:'TV',n:'주입 밸브',s:'자동차 타이어용 슈레더 밸브, 1/4 나사',d:'펌프를 연결하는 자리입니다. 안에 있는 체크 밸브가 펌프를 떼어도 공기를 막습니다.',ex:[130,60,60],how:'분배기의 오른쪽 끝에 나사 밀봉 테이프를 감아 조입니다.'},
{ref:'GA',n:'압력계',s:'0~6bar, 지름 50mm, 1/4 나사',d:'병 속의 압력을 표시합니다. 3.5bar에 붉은 선을 긋습니다.',t:'눈금이 0~10bar인 제품은 0.5bar의 차이를 읽기 어렵습니다.',ex:[0,150,60],how:'분배기의 윗면 왼쪽에 조입니다.'},
{ref:'SV',n:'안전밸브',s:'설정 압력 4bar 고정형, 1/4 나사, 공기용',d:'압력이 4bar에 이르면 열려 공기를 내보냅니다. 병과 압력계보다 먼저 시험합니다.',t:'설정 압력을 돌려서 바꾸는 제품보다 공장에서 고정한 제품을 고릅니다.',ex:[40,150,60],how:'분배기의 윗면 가운데에 조입니다. 배기 구멍이 사람 쪽을 향하지 않게 합니다.'},
{ref:'BV',n:'배기 밸브',s:'황동 볼 밸브 1/4',d:'발사를 취소하거나 불발했을 때 다가가지 않고 압력을 뺍니다.',ex:[90,150,60],how:'분배기의 윗면 오른쪽에 조입니다.'},
{ref:'HS',n:'공기 호스',s:'폴리우레탄 호스, 바깥지름 8mm, 안지름 5mm, 10m',d:'조작반과 발사대를 연결합니다. 그림에서는 짧게 그렸습니다.',ex:[30,-30,120],how:'양 끝을 원터치 이음쇠에 끝까지 밀어 넣습니다.'},
{g:'로켓 몸체',ref:'BT',n:'압력 병',s:'탄산음료용 페트병 1.5L, 지름 94mm, PCO 1881 주둥이',d:'물과 압축 공기를 담는 압력 용기이자 로켓의 몸체입니다.',t:'생수, 주스, 우유 병과 유리나 금속 용기는 쓰지 않습니다. 새 병을 골라 흠집, 눌린 자국, 하얀 줄이 없는지 확인합니다.',ex:[0,560,0],how:'주둥이를 아래로 하여 발사관에 끼웁니다.'},
{ref:'FS',n:'날개 통',s:'두 번째 병의 원통 부분, 길이 70mm',d:'날개를 붙이는 바탕입니다. 접착제가 압력 병에 닿지 않게 합니다.',t:'세로로 한 번 잘라 감고 이음매에 테이프를 붙입니다.',ex:[-170,560,0],how:'병의 원통에서 주둥이 쪽 끝에 맞춰 감고 테이프로 고정합니다.'},
{ref:'FN',n:'안정 날개',s:'발사 판재 3mm, 105×248mm',q:4,d:'뒤쪽에서 공기의 힘을 받아 로켓이 진행 방향을 향하게 합니다.',t:'바니시를 두 번 발라 물이 스며들지 않게 합니다.',ex:[0,470,0],how:'날개 통에 90° 간격으로 붙입니다. 잠금 고리의 귀와 45° 어긋나게 놓습니다.'},
{g:'기수와 낙하산',ref:'BY',n:'낙하산 통',s:'두 번째 병의 원통 부분, 길이 60mm, 폼 테이프 1mm',d:'병의 바닥 쪽을 연장해 기수를 헐겁게 받칩니다. 낙하산의 줄을 여기에 묶습니다.',ex:[0,640,0],how:'병의 바닥 쪽에 폼 테이프를 감고 그 위에 감아 붙입니다.'},
{ref:'PC',n:'낙하산',s:'폴리에틸렌 필름 0.03mm, 지름 600mm, 줄 8개',d:'떨어지는 속도를 초속 22m에서 4m로 줄입니다.',t:'접기 전에 베이비파우더를 뿌리면 필름끼리 붙지 않습니다.',ex:[-170,640,0],how:'줄을 낙하산 통에 묶고, 지름 58mm로 접어 병의 바닥 위에 놓습니다.'},
{ref:'NC',n:'기수',s:'두 번째 병의 어깨 부분, EVA 띠 3mm',d:'앞쪽 모양을 매끄럽게 하고 낙하산을 덮습니다. 정점에서 스스로 빠져 낙하산을 내보냅니다.',ex:[0,700,0],how:'10mm만 낙하산 통에 들어가게 얹습니다. 접착하지 않습니다.'},
{ref:'CW',n:'기수 추',s:'유성 점토 60g',d:'무게 중심을 앞으로 옮깁니다.',t:'섬유 강화 테이프 두 줄을 아래쪽에 십자로 걸고 끝을 기수의 바깥 면에 붙여 떨어지지 않게 합니다.',ex:[160,700,0],how:'기수의 안쪽 끝까지 눌러 채웁니다.'},
{ref:'NB',n:'스펀지 공',s:'폴리우레탄 스펀지 공 70mm',d:'앞쪽 끝을 둥글고 부드럽게 만들어 부딪힐 때의 힘을 줄입니다.',ex:[0,750,0],how:'기수의 잘린 면에 접착제와 테이프로 붙입니다.'}];
const STEPS=[
{name:'발사대 틀',add:['BB','FT','SP','CK','TP','PV','IP'],dir:[-.7,.45,1],check:{q:'로켓을 끼울 때 발사대를 눕히는 이유는 무엇일까요?',a:['물이 쏟아지지 않는 자세에서 병을 발사관에 끼울 수 있다','공기가 더 많이 들어간다','로켓이 더 멀리 날아간다'],ok:0,why:'물을 3분의 1만 채운 병을 수평으로 눕히면 수면이 병목보다 낮습니다.'}},
{name:'발사관과 배관',add:['LT','SC','AF'],check:{q:'발사관의 재료로 PVC관을 쓰면 안 되는 이유는 무엇일까요?',a:['물에 녹는다','압축 공기로 파손될 때 파편이 튄다','너무 무겁다'],ok:1,why:'PVC는 깨질 때 날카로운 조각으로 갈라집니다. 압축 공기에는 스테인리스 강관이나 동관을 씁니다.'}},
{name:'고정대와 밀봉',add:['HB','CT','OR','RR'],check:{q:'3.5bar에서 병을 밀어 올리는 힘을 정하는 넓이는 무엇일까요?',a:['병 바닥의 넓이','병목 안지름의 넓이','발사대 윗판의 넓이'],ok:1,why:'나머지 면에 작용하는 압력은 서로 상쇄되고, 열린 병목의 넓이만큼의 힘 130N이 남습니다.'}},
{name:'잠금 장치',add:['GP','RC','LP','CD'],check:{q:'줄을 당기면 어떤 순서로 병이 풀릴까요?',a:['병이 돌아가 나사가 풀린다','O링이 빠진다','잠금 고리가 내려가고 케이블 타이의 머리가 벌어진다'],ok:2,why:'머리를 감싸던 고리가 내려가면 병이 올라가려는 힘이 머리를 바깥으로 밀어냅니다.'}},
{name:'조작반',add:['CB','MF','TV','GA','SV','BV','HS'],dir:[.35,.45,1],check:{q:'3.5bar까지 넣었는데 로켓이 출발하지 않습니다. 가장 먼저 할 일은 무엇일까요?',a:['다가가서 병을 흔든다','압력을 4bar까지 올린다','조작반의 배기 밸브를 열어 압력을 뺀다'],ok:2,why:'가압한 병은 건드리는 순간 출발할 수 있습니다. 압력계가 0인 것을 확인하고 1분을 기다린 뒤 다가갑니다.'}},
{name:'압력 병과 날개',add:['BT','FS','FN'],check:{q:'병의 수압 시험을 물을 가득 채워서 하는 이유는 무엇일까요?',a:['물은 거의 압축되지 않아 병이 터져도 방출되는 에너지가 작다','물이 병을 튼튼하게 한다','공기보다 압력이 낮다'],ok:0,why:'압력이 같아도 저장된 에너지는 압축된 공기의 부피에 비례합니다.'}},
{name:'기수와 낙하산',add:['BY','PC','NC','CW','NB'],check:{q:'무게 중심을 측정하니 압력 중심보다 뒤에 있습니다. 어떻게 해야 할까요?',a:['그대로 발사한다','뒤쪽에 추를 더한다','기수의 추를 늘려 무게 중심을 앞으로 옮긴다'],ok:2,why:'압력 중심이 무게 중심보다 뒤에 있어야 기울어졌을 때 되돌리는 모멘트가 생깁니다.'}}];
