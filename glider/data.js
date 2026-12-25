// 손 던지기 글라이더의 치수(mm), 질량, 부품, 조립 단계. 도면, 3D 모형, 비행 계산, STL이 모두 이 값을 쓴다.
// x는 날개 가운데의 앞전에서 뒤쪽으로, y는 동체 막대의 중심선에서 위쪽으로, z는 날개 끝 쪽으로 늘어난다. 기수의 x는 음수이다.
const D={
  wing:{half:200,root:80,tip:56,off:6,r:14,t:2,dih:10},          // 반쪽 날개. off는 날개 끝의 앞전이 뒤로 물러난 거리, dih는 상반각(°)
  stab:{x:204,half:75,root:42,tip:34,off:2,r:8,t:2},             // 수평 꼬리날개. 동체 윗면에 놓는다
  fin:{x:248,half:62,root:37,tip:25,off:12,r:8,t:2,y:0},            // 수직 꼬리날개. y는 아래쪽 끝의 높이
  stick:{x:[-95,285],w:5,h:10,cut:90,end:5},                     // 동체 막대. cut부터 뒤쪽 끝까지 아랫면을 깎아 높이가 end가 된다
  saddle:{len:80,w:5,front:7.5,rear:4.5},                            // 날개 받침. 앞뒤 높이의 차이가 날개의 붙임각이 된다
  brace:{x:[8,72],w:2,h:7},                                          // 보강 띠. 받침의 양옆에서 날개를 받친다
  clay:{x:[-95,-69],w:15,r:4},cap:{len:10,w:17,h:22,r:6},            // 추와 기수 완충재
  grip:{x:[10,45],h:8},shim:{x:4,len:8,t:.4},cg:28,         // 손잡이 사포, 꼬리날개 조절판, 무게 중심의 목표 위치
  rho:{balsa:.15,pine:.5,clay:1.7,eva:.1},glue:1,tape:.3};       // 밀도(g/cm³), 접착제와 테이프의 질량(g). 가정한 값이다
const RAD=Math.PI/180;
// 날개의 외곽점 [x,z]. 뿌리의 앞전이 (0,0)이고, 날개 끝의 두 모서리를 반지름 r로 둥글린다. n은 모서리마다의 점 수
function outline({half,root,tip,off,r},n=10){
  const P=[[0,0],[off,half],[off+tip,half],[root,0]],O=[P[0]];
  for(const i of[1,2]){const[a,b,c]=[P[i-1],P[i],P[i+1]],u=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/l,(q[1]-p[1])/l]},p=u(b,a),q=u(b,c),h=Math.acos(p[0]*q[0]+p[1]*q[1])/2,d=r/Math.tan(h),m=u([0,0],[p[0]+q[0],p[1]+q[1]]),C=[b[0]+m[0]*r/Math.sin(h),b[1]+m[1]*r/Math.sin(h)];
    const A=[b[0]+p[0]*d,b[1]+p[1]*d],B=[b[0]+q[0]*d,b[1]+q[1]*d];let s=Math.atan2(A[1]-C[1],A[0]-C[0]),e=Math.atan2(B[1]-C[1],B[0]-C[0]),t=e-s;if(t>Math.PI)t-=TAU2;if(t<-Math.PI)t+=TAU2;for(let k=0;k<=n;k++)O.push([C[0]+r*Math.cos(s+t*k/n),C[1]+r*Math.sin(s+t*k/n)])}
  O.push(P[3]);return O}
const TAU2=Math.PI*2;
// 다각형의 넓이와 도심
const area=P=>{let A=0,X=0,Z=0;P.forEach(([a,b],i)=>{const[c,d]=P[(i+1)%P.length],k=a*d-c*b;A+=k;X+=(a+c)*k;Z+=(b+d)*k});return{A:Math.abs(A/2),x:X/(3*A),z:Z/(3*A)}};
// 사다리꼴의 평균 공력 시위와 그 앞전의 x
const mac=({root,tip,off})=>{const l=tip/root,c=2/3*root*(1+l+l*l)/(1+l),z=(1+2*l)/(3*(1+l));return{c,x:off*z}};
// 조절판 한 장이 만드는 꼬리날개 각도(°). 앞전 쪽의 조절판과 뒷전이 받침점이다
D.shimDeg=Math.atan(D.shim.t/(D.stab.root-D.shim.x-D.shim.len/2))/RAD;
D.iw=Math.atan((D.saddle.front-D.saddle.rear)/D.saddle.len);         // 날개의 붙임각(rad)
{const w=area(outline(D.wing)),s=area(outline(D.stab)),f=area(outline(D.fin)),mw=mac(D.wing),ms=mac(D.stab),C=Math.cos(D.wing.dih*RAD);
D.S=2*w.A*C;D.b=2*D.wing.half*C;D.ar=D.b**2/D.S;D.mac=mw;D.St=2*s.A;D.arh=(2*D.stab.half)**2/D.St;D.xt=D.stab.x+ms.x+ms.c/4;
D.stickTop=D.stick.h/2;D.wy=D.stickTop+(D.saddle.front+D.saddle.rear)/2+D.wing.t/2;D.sy=D.stickTop+D.stab.t/2;
D.stickH=x=>x<D.stick.cut?D.stick.h:D.stick.h-(D.stick.h-D.stick.end)*(x-D.stick.cut)/(D.stick.x[1]-D.stick.cut);
D.Sv=f.A-area([[0,0],[0,D.stickTop],[D.fin.root,D.stickTop],[D.fin.root,0]]).A;D.xv=D.fin.x+D.fin.off/2+D.fin.root*.25;
// 질량 요소 [이름, 질량 g, x, y]. 추는 따로 계산한다
const[a,b]=D.stick.x,k=D.stick,m=[],R=D.rho,put=(n,g,x,y,L=0)=>m.push({n,g,x,y,L}),bal=v=>v*R.balsa/1000,pine=v=>v*R.pine/1000;
put('날개',bal(2*w.A*D.wing.t),w.x,D.wy+w.z*Math.sin(D.wing.dih*RAD),D.wing.root*.8);
put('동체 앞',pine((k.cut-a)*k.w*k.h),(a+k.cut)/2,0,k.cut-a);{const h0=k.h,h1=k.end,l=b-k.cut;put('동체 뒤',pine(l*k.w*(h0+h1)/2),k.cut+l*(h0+2*h1)/(3*(h0+h1)),k.h/2-(h0*h0+h0*h1+h1*h1)/(3*(h0+h1)),l)}
put('받침',pine(D.saddle.len*k.w*(D.saddle.front+D.saddle.rear)/2),D.saddle.len/2-1.1,D.stickTop+3,D.saddle.len);
put('보강 띠',bal(2*(D.brace.x[1]-D.brace.x[0])*D.brace.w*D.brace.h),40,D.stickTop+3,60);
put('수평 꼬리날개',bal(2*s.A*D.stab.t),D.stab.x+s.x,D.sy,D.stab.root*.8);put('수직 꼬리날개',bal(f.A*D.fin.t),D.fin.x+f.x,D.fin.y+f.z,D.fin.root*.8);
put('접착제',D.glue,70,D.stickTop);put('테이프와 사포',D.tape,120,D.stickTop);put('완충재',D.cap.len*D.cap.w*D.cap.h*R.eva/1000,a-D.cap.len/2,0);
D.items=m;D.xclay=(D.clay.x[0]+D.clay.x[1])/2}
// 추의 질량 g에 따른 전체 질량(g), 무게 중심(mm), 피치 관성 모멘트(kg·m²)
const massOf=clay=>{const l=[...D.items,{n:'추',g:clay,x:D.xclay,y:0,L:D.clay.x[1]-D.clay.x[0]}],M=l.reduce((s,i)=>s+i.g,0),x=l.reduce((s,i)=>s+i.g*i.x,0)/M,y=l.reduce((s,i)=>s+i.g*i.y,0)/M;return{M,x,y,I:l.reduce((s,i)=>s+i.g*((i.x-x)**2+(i.y-y)**2+i.L**2/12),0)*1e-9}};
D.dry=massOf(0);
const clayFor=x=>D.dry.M*(D.dry.x-x)/(x-D.xclay);   // 무게 중심을 x에 놓는 추의 질량
D.claySize=(g)=>{const k=D.clay,l=k.x[1]-k.x[0];return{w:k.w,h:(g/D.rho.clay*1000/l+D.stick.w*D.stick.h+(4-Math.PI)*k.r**2)/k.w}};
// 비행 계산에 넣을 값(SI 단위). cg는 mm, tail은 꼬리날개 각도(°, 뒷전을 내리면 +)
const craft=(cg=D.cg,tail=D.shimDeg)=>{const w=massOf(clayFor(cg));return Aero.setup({m:w.M/1000,I:w.I,xcg:w.x/1000,zcg:w.y/1000,S:D.S*1e-6,cm:D.mac.c/1000,xle:D.mac.x/1000,zw:D.wy/1000,iw:D.iw,ar:D.ar,St:D.St*1e-6,xt:D.xt/1000,zt:D.sy/1000,it:tail*RAD,arh:D.arh,cdp:D.cdp})};
// 추가 항력: 수직 꼬리날개와 동체의 마찰, 기수의 압력 항력(정면 넓이 기준 0.5로 가정)
D.cdp=(D.Sv*.034+380*30*.006+D.cap.w*D.cap.h*.5)/D.S;
D.vh=cg=>D.St*(D.xt-cg)/(D.S*D.mac.c);D.np=cg=>Aero.neutral(D.ar,D.arh,D.vh(cg));D.frac=x=>(x-D.mac.x)/D.mac.c;
D.g=clayFor(D.cg);D.total=massOf(D.g);{const q=D.claySize(D.g);D.clay.h=q.h}   // 설계 상태의 추(g)와 전체 질량, 추의 높이(mm). 모서리의 반지름 r을 뺀 부피로 구한다
const PARTS=[
{g:'동체',ref:'FU',n:'동체 막대',s:'소나무(미송) 각재 5×10mm, 길이 380mm',d:'날개, 꼬리날개, 추를 일정한 간격으로 고정합니다. 뒤쪽 195mm는 높이를 10mm에서 5mm까지 깎아 꼬리 쪽을 가볍게 합니다.',t:'곧고 옹이가 없는 각재를 고릅니다. 책상에 굴려 휘었는지 확인합니다.',ex:[0,0,0],how:'기수가 오른쪽을 향하게 놓습니다.'},
{ref:'SD',n:'날개 받침',s:'소나무 5mm, 길이 80mm, 높이 앞 7.5mm, 뒤 4.5mm',d:'날개를 동체보다 2.1° 들어 고정합니다. 윗면의 V자 홈이 두 날개의 이음매를 받칩니다.',t:'동체를 자르고 남은 각재로 만듭니다. 3D 프린터로 만들 수도 있으며, 이때 늘어난 약 1.8g은 추로 보정합니다.',ex:[0,20,0],stl:1,how:'높은 쪽을 앞으로 하여 기수에서 95mm인 자리에 붙입니다.'},
{g:'날개',ref:'WR',n:'오른쪽 날개',s:'발사 판재 2mm, 길이 200mm, 시위 80~56mm',d:'양력을 만듭니다. 앞전을 둥글게, 뒷전을 얇게 다듬으면 공기 저항이 줄어듭니다.',t:'나뭇결이 날개의 길이 방향과 나란해야 부러지지 않습니다.',ex:[0,62,50],how:'이음면을 비스듬히 다듬은 쪽을 받침의 가운데에 맞춥니다.'},
{ref:'WL',n:'왼쪽 날개',s:'발사 판재 2mm, 오른쪽 날개와 같은 크기',d:'오른쪽 날개와 10°씩 위로 꺾여 좌우 기울어짐을 스스로 줄입니다. 이 각도가 상반각입니다.',t:'같은 본으로 자르고 뒤집어 사용합니다.',ex:[0,62,-50],how:'오른쪽 날개와 이음면을 맞대어 붙입니다.'},
{ref:'BR',n:'보강 띠',s:'발사 2mm, 7×64mm, 2개',q:2,d:'받침의 양옆에서 날개를 받쳐 접착 넓이를 늘립니다.',ex:[0,-22,0],how:'받침의 옆면과 날개의 아랫면에 함께 닿게 붙입니다.'},
{g:'꼬리날개',ref:'SH',n:'꼬리날개 조절판',s:'두께 0.4mm 종이(명함), 5×8mm, 1장 (조정용 여분 3장)',d:'수평 꼬리날개의 앞쪽을 들어 각도를 정합니다. 한 장이 0.7°입니다. 기본은 한 장입니다.',t:'0.2mm 종이는 두 장을 겹쳐 한 장으로 셉니다.',ex:[-14,16,0],how:'수평 꼬리날개의 앞전에서 4mm 뒤인 자리에 놓습니다.'},
{ref:'HT',n:'수평 꼬리날개',s:'발사 2mm, 폭 150mm, 시위 42~34mm',d:'기수가 들리거나 숙여지면 되돌리는 모멘트를 만듭니다.',ex:[-14,36,0],how:'뒷전을 동체 윗면에 대고 앞쪽을 조절판 위에 올립니다.'},
{ref:'TP',n:'고정 테이프',s:'비닐 테이프 5×66mm',d:'시험 비행을 하는 동안 수평 꼬리날개를 고정합니다. 떼었다 붙여 조절판의 수를 바꿉니다.',t:'각도를 정한 뒤에는 접착제로 고정합니다.',ex:[-14,58,0],how:'동체의 윗면을 따라 앞에서 뒤로 붙입니다.'},
{ref:'VT',n:'수직 꼬리날개',s:'발사 2mm, 높이 62mm, 시위 37~25mm',d:'기수가 좌우로 돌아가면 되돌리는 모멘트를 만듭니다.',ex:[-40,14,34],how:'동체의 옆면에 붙입니다. 위에서 보았을 때 동체와 나란해야 합니다.'},
{g:'기수와 무게 중심',ref:'CL',n:'기수 추',s:'유성 점토 약 9g',d:'무게 중심을 날개 앞전에서 28mm 뒤로 옮깁니다. 질량은 부품의 실제 질량에 따라 바뀝니다.',t:'굳지 않는 유성 점토는 시험 비행을 하면서 떼어 내거나 더할 수 있습니다.',ex:[0,34,0],how:'완충재 바로 뒤부터 26mm 길이로 막대를 감싸 붙입니다.'},
{ref:'NC',n:'기수 완충재',s:'EVA 스펀지 17×22×10mm',d:'충돌할 때 사람과 기체가 받는 힘을 줄입니다. 막대의 단단한 끝이 드러나지 않게 합니다.',t:'떨어지면 새것을 붙인 뒤에 날립니다.',ex:[38,0,0],how:'막대의 끝면에 붙입니다.'},
{ref:'GP',n:'손잡이 사포',s:'사포 #220, 8×35mm, 2장',q:2,d:'손가락이 미끄러지지 않아 같은 자세로 던질 수 있습니다.',ex:[0,-42,0],how:'날개 받침의 아래쪽, 동체의 양옆에 붙입니다.'}];
const STEPS=[
{name:'동체와 받침',add:['FU','SD'],check:{q:'날개 받침의 앞쪽을 뒤쪽보다 3mm 높게 만드는 이유는 무엇일까요?',a:['날개에 붙임각을 주어 활공할 때 필요한 받음각을 만든다','기체를 더 무겁게 한다','날개의 넓이를 늘린다'],ok:0,why:'길이 80mm에 높이 차이가 3mm이므로 날개가 동체보다 약 2.1° 들립니다. 꼬리날개와의 각도 차이가 활공 속도를 정합니다.'}},
{name:'날개',add:['WR','WL','BR'],check:{q:'두 날개를 10°씩 위로 꺾어 붙이면 어떤 효과가 있을까요?',a:['비행 속도가 두 배가 된다','한쪽으로 기울어졌을 때 되돌아온다','날개가 접힌다'],ok:1,why:'기울어진 쪽으로 미끄러지면 낮은 쪽 날개의 받음각이 커져 양력이 늘어납니다.'}},
{name:'꼬리날개',add:['SH','HT','TP','VT'],check:{q:'글라이더가 기수를 들었다가 떨어지는 일을 반복합니다. 조절판을 어떻게 바꿔야 할까요?',a:['앞쪽 조절판을 한 장 더 넣는다','앞쪽 조절판을 빼낸다','수직 꼬리날개를 뗀다'],ok:0,why:'꼬리날개의 앞쪽을 들면 꼬리의 양력이 늘어나 기수가 내려가고, 날개의 받음각이 실속 각도에서 멀어집니다.'}},
{name:'추와 완충재',add:['GP','NC','CL'],check:{q:'균형을 맞춰 보니 무게 중심이 날개 앞전에서 45mm 뒤에 있습니다. 어떻게 해야 할까요?',a:['꼬리에 추를 붙인다','기수의 점토를 늘려 28mm로 옮긴다','그대로 날린다'],ok:1,why:'중립점은 37mm입니다. 무게 중심이 중립점보다 뒤에 있으면 받음각이 커질 때 되돌리는 모멘트가 생기지 않습니다.'}}];
