// 스마트폰 현미경의 광학 계산. 첫 화면, 계산기, 검산표가 함께 쓴다. 단위는 mm와 rad, 파장은 μm.
// 구성: 시료 → 렌즈(초점 거리 f, 평평한 면이 시료 쪽) → 조리개(지름 A) → 스마트폰 카메라(초점 거리 fc) → 센서
const nBK7=w=>{w*=w;return Math.sqrt(1+1.03961212*w/(w-.00600069867)+.231792344*w/(w-.0200179144)+1.01046945*w/(w-103.560653))}; // 셀마이어 식
// 얇은 렌즈 식. a는 렌즈에서 시료까지, d는 렌즈에서 카메라까지, near는 카메라가 초점을 맞추는 가장 가까운 거리(0이면 먼 곳에 고정)
function thinScope({f,a,d=0,fc,A,near=0}){
  const V=1/a-1/f,G=1+d*V;                                    // V는 렌즈를 나온 빛이 퍼지는 정도(1/mm). 0이면 평행하다
  const P=V/G,used=Math.min(Math.max(P,0),near?1/near:0);     // 카메라에 필요한 조절량과 실제로 조절한 양
  const v=1/(1/fc-used),m=v/a*(1-d*used);                     // 렌즈에서 센서까지의 거리와 센서에서의 배율
  return{V,P,used,v,m,blur:A*v*Math.abs(V-used*G)/m};         // blur는 번짐의 지름을 시료에서의 크기로 바꾼 값
}
// 광선 추적. 스마트폰 쪽에서 기울기 각 q, 조리개에서의 높이 y로 들어온 광선이 시료의 평면(평평한 면에서 z)에 닿는 높이.
// 빛의 경로는 거꾸로 따라가도 같으므로 시료에서 카메라로 가는 광선과 같은 결과를 준다. gap은 조리개에서 볼록한 면의 꼭짓점까지
function traceRay(y,q,z,{R,ct,n,gap=0}){
  let c=Math.cos(q),s=Math.sin(q),px=-gap,py=y;               // x는 시료 쪽, 볼록한 면의 꼭짓점이 0이고 곡률 중심은 R
  const ox=px-R,b=ox*c+py*s,k=ox*ox+py*py-R*R,t=-b-Math.sqrt(b*b-k);px+=t*c;py+=t*s;
  let nx=(px-R)/R,ny=py/R,ci=-(c*nx+s*ny),r=1/n,ct2=Math.sqrt(1-r*r*(1-ci*ci));   // 스넬의 법칙(벡터 꼴)
  c=r*c+(r*ci-ct2)*nx;s=r*s+(r*ci-ct2)*ny;
  py+=(ct-px)*s/c;                                            // 평평한 면까지
  s*=n;c=Math.sqrt(1-s*s);return py+z*s/c;
}
// 물체 높이 h에서 온 주광선(조리개의 가운데를 지나는 광선)의 각도를 찾아 센서에서의 배율을 구한다. 카메라는 왜곡이 없다고 가정한다
function traceScope(h,z,L,fc){let lo=-1,hi=1;const f=q=>traceRay(0,q,z,L)-h;for(let i=0;i<60;i++){const m=(lo+hi)/2;f(m)>0===f(hi)>0?hi=m:lo=m}return fc*Math.tan(Math.abs(lo))/h}
// 축 위의 점이 번지는 크기(시료에서의 제곱평균제곱근 지름, mm). 조리개를 고르게 채운 광선과 파장마다의 굴절률로 계산한다
function spotRms(A,z,L,waves=[.47,.55,.62],N=40){let s=0,w=0;for(const l of waves)for(let i=0;i<N;i++){const y=A/2*(i+.5)/N;s+=y*traceRay(y,0,z,{...L,n:nBK7(l)})**2;w+=y}return 2*Math.sqrt(s/w)}
// 회절, 센서의 화소, 피사계 심도. px는 사진의 화소 간격(mm), m은 센서에서의 배율
const scopeLimits=({f,A,m,px,l=.00055})=>{const NA=Math.sin(Math.atan(A/2/f));return{NA,diff:.61*l/NA,pixel:2*px/m,dof:l/(NA*NA)+2*px/(m*NA)}};
// 35mm 환산 초점 거리로 구한 센서의 긴 변(4:3). 대각선은 43.27mm × 초점 거리 ÷ 환산 초점 거리
const sensorW=(fc,eq)=>.8*43.267*fc/eq;
