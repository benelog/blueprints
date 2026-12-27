// 일조 실험대의 계산. 화면과 떼어 두어 따로 검산할 수 있다. 각도는 따로 밝히지 않으면 도(°)이고, 시각은 태양시다.
// 태양의 방향은 모형 판의 좌표로 쓴다: x는 남쪽, y는 위쪽, z는 서쪽이다. 방위는 남쪽에서 서쪽으로 잰 각도라서 오전이 음수다.
const RAD=Math.PI/180,OBL=23.44,SEOUL={lat:37.57,lon:126.98};
const sind=a=>Math.sin(a*RAD),cosd=a=>Math.cos(a*RAD),tand=a=>Math.tan(a*RAD),clampV=(v,a,b)=>Math.max(a,Math.min(b,v));

// ── 태양의 위치 ── 위도 lat, 적위 dec, 태양시 h
function sunAt(lat,dec,h){const H=(h-12)*15,s=sind(lat)*sind(dec)+cosd(lat)*cosd(dec)*cosd(H);
  return{alt:Math.asin(clampV(s,-1,1))/RAD,az:Math.atan2(cosd(dec)*sind(H),sind(lat)*cosd(dec)*cosd(H)-cosd(lat)*sind(dec))/RAD}}
const sunVec=({alt,az})=>[cosd(alt)*cosd(az),sind(alt),cosd(alt)*sind(az)];
// 낮의 길이(시간). 태양의 중심이 지평선에 있을 때를 기준으로 하고 대기의 굴절은 넣지 않는다
const dayLen=(lat,dec)=>2/15*Math.acos(clampV(-tand(lat)*tand(dec),-1,1))/RAD;
// 2026년 n번째 날 정오(세계시 3시)의 적위와 균시차(분). 미국 해군천문대의 근사식
function sunDay(n){const d=9495.625+n,g=357.529+.98560028*d,q=280.459+.98564736*d,L=q+1.915*sind(g)+.020*sind(2*g),e=23.439-.00000036*d,ra=Math.atan2(cosd(e)*sind(L),cosd(L))/RAD;
  let t=(q-ra)%360;if(t>180)t-=360;if(t<-180)t+=360;return{dec:Math.asin(sind(e)*sind(L))/RAD,eot:t*4}}
// 태양시 h를 표준시로 바꾼다. lon은 동경, zone은 표준시의 기준 경도
const clockOf=(h,n,lon=SEOUL.lon,zone=135)=>h+(4*(zone-lon)-sunDay(n).eot)/60;

// ── 실험대의 각도 ── E는 광원의 고도. 날짜 틀의 기울기 t, 시각 원판의 회전 H, 모형 판의 기울기 a
const setting=(lat,dec,h,E)=>({t:E-dec,H:(h-12)*15,a:90-lat});
const mul=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j])),app=(A,v)=>A.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]),tr=A=>[0,1,2].map(i=>A.map(r=>r[i]));
const rotZ=a=>[[cosd(a),-sind(a),0],[sind(a),cosd(a),0],[0,0,1]],rotY=a=>[[cosd(a),0,sind(a)],[0,1,0],[-sind(a),0,cosd(a)]];
// 모형 판의 좌표를 바닥판의 좌표(x는 광원 쪽, y는 위쪽)로 옮기는 회전 행렬
const pose3=({t,H,a})=>mul(mul(rotZ(t),rotY(H)),rotZ(-a));
// 기구로 구한 모형 기준의 빛의 방향. 광원이 멀리 있을 때의 값이다
const lampDir=(s,E)=>app(tr(pose3(s)),[cosd(E),sind(E),0]);
// 광원이 중심에서 dist(mm) 떨어져 있을 때, 모형 판의 점 p에서 광원을 향하는 방향
const lampAt=(s,E,dist,p)=>{const L=lampDir(s,E).map(v=>v*dist),d=L.map((v,i)=>v-p[i]),l=Math.hypot(...d);return d.map(v=>v/l)};
const angle=(a,b)=>Math.acos(clampV(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1))/RAD;
const altAz=v=>({alt:Math.asin(clampV(v[1],-1,1))/RAD,az:Math.atan2(v[2],v[0])/RAD});

// ── 처마와 앞 건물 ── 길이의 단위는 입력과 같다
// 남쪽 벽에 비치는 햇빛의 기울기(벽에 수직인 거리 1마다 내려오는 높이). 태양이 벽의 앞에 없으면 0
const profile=({alt,az})=>alt>0&&cosd(az)>1e-9?tand(alt)/cosd(az):0;
const eaveShade=(eave,sun)=>eave*profile(sun);                       // 처마 아래로 생기는 그늘의 높이
// 거리 D, 높이 H, 폭 W인 앞 건물이 뒤 건물의 남쪽 벽 가운데에 만드는 그늘의 높이
const wallShade=({H,D,W},sun)=>{const k=profile(sun);return k&&Math.abs(D*tand(sun.az))<W/2?Math.max(0,H-D*k):0};
const shadowLen=(H,sun)=>sun.alt>0?H/tand(sun.alt):Infinity;
// 창의 상태. win은 {sill:창 아래의 높이, h:창의 높이}. lit는 햇빛이 닿는 비율, mid는 창 가운데 점에 햇빛이 닿는지
function windowAt(sun,{eave,H,D,W},win){if(!profile(sun))return{lit:0,mid:false,top:0,low:0};
  const top=Math.min(win.h,eaveShade(eave,sun)),low=clampV(wallShade({H,D,W},sun)-win.sill,0,win.h);return{lit:Math.max(0,1-(top+low)/win.h),mid:top<win.h/2&&low<win.h/2,top,low}}
// 하루의 일조 시간. lit(h)는 태양시 h에 빛이 닿는지 알려 준다. 1분 간격으로 조사한다. run은 9시부터 15시까지에서 가장 길게 이어진 시간
function litHours(lit){let n=0,run=0,best=0;const spans=[];for(let m=0;m<1440;m++){const h=(m+.5)/60,on=lit(h);
    if(on){n++;const l=spans.at(-1);l&&Math.abs(l[1]-m/60)<1e-9?l[1]=(m+1)/60:spans.push([m/60,(m+1)/60])}if(on&&h>9&&h<15){run++;best=Math.max(best,run)}else run=0}
  return{total:n/60,run:best/60,spans}}
// 창 가운데 점의 일조 시간
const sunHours=(lat,dec,site,win)=>litHours(h=>{const s=sunAt(lat,dec,h);return s.alt>0&&windowAt(s,site,win).mid});
// 광원이 dist(mm) 떨어진 한 점일 때, 모형 판의 점 p에 빛이 닿는 시간. 앞 건물의 높이 H, 폭 W, 거리 D와 p는 모형의 mm이고 base는 모형 판 윗면의 높이다
const lampHours=(lat,dec,{H,D,W},p,base,E,dist)=>litHours(h=>{if(sunAt(lat,dec,h).alt<=0)return false;const d=lampAt(setting(lat,dec,h,E),E,dist,p),k=D/d[0];return d[0]>0&&d[1]>0&&!(Math.abs(p[2]+d[2]*k)<W/2&&p[1]+d[1]*k<base+H)});

// ── 해시계 ── 높이 g인 핀의 그림자 끝. [남쪽 x, 서쪽 z]
const dialPoint=(lat,dec,h,g)=>{const s=sunAt(lat,dec,h);if(s.alt<=1)return null;const v=sunVec(s);return[-g*v[0]/v[1],-g*v[2]/v[1]]};
const DATES=[{id:'sum',dec:OBL,n:172},{id:'equ',dec:0,n:80},{id:'win',dec:-OBL,n:356}];
