// 숫자 인식의 계산. 화면에 의존하지 않으므로 Node.js에서 그대로 검산할 수 있다. 그림은 page.js에 있다.
// 그림판, 크기와 위치 맞추기, 정수 추론은 digit_reader/net.h와 같은 순서로 계산한다. train/compare.mjs가 두 결과를 대조한다.
// 가중치 MODEL은 model.js에 있다.
const NET=(()=>{
const GRID=224,PEN_R=8,MIN_SIDE=40,R=Math.trunc;
// 가중치 w를 int8 배열로 푼다. 은닉 뉴런마다 784개, 출력마다 은닉층의 개수만큼 이어져 있다
const load=M=>{const s=atob(M.w),a=new Int8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i)<<24>>24;const[n,h,o]=M.sizes;return{...M,n,h,o,w1:a.subarray(0,n*h),w2:a.subarray(n*h)}};

// ── 그림판: 화소마다 1바이트. 장치는 1비트로 저장하고 값은 같다 ──
const canvas=()=>new Uint8Array(GRID*GRID);
const dot=(c,cx,cy,r)=>{for(let y=Math.max(0,cy-r);y<=Math.min(GRID-1,cy+r);y++)for(let x=Math.max(0,cx-r);x<=Math.min(GRID-1,cx+r);x++)if((x-cx)**2+(y-cy)**2<=r*r)c[y*GRID+x]=1};
const line=(c,x0,y0,x1,y1,r)=>{const dx=x1-x0,dy=y1-y0,n=Math.max(Math.abs(dx),Math.abs(dy));if(!n)return dot(c,x0,y0,r);for(let i=0;i<=n;i++)dot(c,x0+R(dx*i/n),y0+R(dy*i/n),r)};
// 획: [[x,y],…]의 배열
const draw=(strokes,r=PEN_R)=>{const c=canvas();for(const s of strokes)s.forEach((p,i)=>{const q=s[i-1]||p;line(c,q[0],q[1],p[0],p[1],r)});return c};
// 선의 굵기는 그대로 두고 획의 좌표만 바꾼다. size는 펜을 포함한 글씨의 긴 변(화소)
const place=(strokes,{size,dx=0,dy=0,turn=0,r=PEN_R}={})=>{const a=turn*Math.PI/180,c=Math.cos(a),s=Math.sin(a),P=strokes.map(l=>l.map(([x,y])=>[x*c-y*s,x*s+y*c])),f=P.flat(),lo=[0,1].map(i=>Math.min(...f.map(p=>p[i]))),hi=[0,1].map(i=>Math.max(...f.map(p=>p[i]))),k=(size-2*r-1)/Math.max(1,hi[0]-lo[0],hi[1]-lo[1]),lim=v=>Math.max(0,Math.min(GRID-1,Math.round(v)));
  return P.map(l=>l.map(([x,y])=>[lim((x-(lo[0]+hi[0])/2)*k+111.5+dx),lim((y-(lo[1]+hi[1])/2)*k+111.5+dy)]))};

// ── 크기와 위치 맞추기 ── 20×20에 넣고 무게 중심을 28×28의 가운데로 옮긴다
const fit=c=>{let x0=GRID,y0=GRID,x1=-1,y1=-1;const out=new Uint8Array(784);
  for(let y=0;y<GRID;y++)for(let x=0;x<GRID;x++)if(c[y*GRID+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const w=x1-x0+1,h=y1-y0+1,side=Math.max(w,h);if(side<MIN_SIDE)return{out,side:0,box:x1<0?null:[x0,y0,w,h]};
  const A=new Int32Array(441);
  for(let y=y0;y<=y1;y++){const v=20*(y-y0),j=R(v/side),a=Math.min(20,side*(j+1)-v);
    for(let x=x0;x<=x1;x++){if(!c[y*GRID+x])continue;const u=20*(x-x0),i=R(u/side),b=Math.min(20,side*(i+1)-u);
      A[j*21+i]+=a*b;A[j*21+i+1]+=a*(20-b);A[j*21+21+i]+=(20-a)*b;A[j*21+22+i]+=(20-a)*(20-b)}}
  const full=side*side,half=R(full/2),v=[];let sum=0,mx=0,my=0;
  for(let j=0;j<20;j++)for(let i=0;i<20;i++){const q=R((A[j*21+i]*255+half)/full);v.push(q);sum+=q;mx+=q*i;my+=q*j}
  if(!sum)return{out,side:0,box:null};
  const at=m=>Math.max(0,Math.min(8,R((34*sum-m)/sum)-20)),ox=at(mx),oy=at(my);
  v.forEach((q,k)=>out[(R(k/20)+oy)*28+k%20+ox]=q);return{out,side,box:[x0,y0,w,h],ox,oy}};
// 비교용: 맞추지 않고 8×8 화소씩 평균한다
const raw=c=>{const o=new Uint8Array(784);for(let j=0;j<28;j++)for(let i=0;i<28;i++){let n=0;for(let y=0;y<8;y++)for(let x=0;x<8;x++)n+=c[(j*8+y)*GRID+i*8+x];o[j*28+i]=R((n*255+32)/64)}return o};

// ── 정수 추론 ── 합은 32비트, 눈금 바꾸기의 곱은 53비트 안에 들어가므로 Number로 정확히 계산된다
const infer=(M,x)=>{const hid=new Uint8Array(M.h),sum=new Int32Array(M.h),z=new Int32Array(M.o),half=2**(M.shift-1),full=2**M.shift;
  for(let h=0,k=0;h<M.h;h++){let s=M.b1[h];for(let i=0;i<M.n;i++)s+=M.w1[k++]*x[i];sum[h]=s;hid[h]=Math.min(255,Math.floor((Math.max(0,s)*M.mul+half)/full))}
  let best=0;for(let o=0,k=0;o<M.o;o++){let s=M.b2[o];for(let h=0;h<M.h;h++)s+=M.w2[k++]*hid[h];z[o]=s;if(s>z[best])best=o}
  return{sum,hid,z,best,p:softmax([...z].map(v=>v*M.s2*M.sh))}};
const softmax=z=>{const m=Math.max(...z),e=z.map(v=>Math.exp(v-m)),s=e.reduce((a,b)=>a+b,0);return e.map(v=>v/s)};

// ── 학습 한 번 ── 정수 가중치를 실수로 되돌려 경사 하강법을 적용한다
const real=M=>({w1:Float64Array.from(M.w1,v=>v*M.s1),b1:Float64Array.from(M.b1,v=>v*M.s1/255),w2:Float64Array.from(M.w2,v=>v*M.s2),b2:Float64Array.from(M.b2,v=>v*M.s2*M.sh),n:M.n,h:M.h,o:M.o});
const forward=(W,x)=>{const h=new Float64Array(W.h),z=[];for(let j=0,k=0;j<W.h;j++){let s=W.b1[j];for(let i=0;i<W.n;i++)s+=W.w1[k++]*x[i];h[j]=Math.max(0,s)}
  for(let o=0,k=0;o<W.o;o++){let s=W.b2[o];for(let j=0;j<W.h;j++)s+=W.w2[k++]*h[j];z.push(s)}return{h,z,p:softmax(z)}};
const loss=(W,x,y)=>-Math.log(forward(W,x).p[y]);
const grad=(W,x,y)=>{const{h,p}=forward(W,x),d=p.map((v,o)=>v-(o===y)),g={w1:new Float64Array(W.w1.length),b1:new Float64Array(W.h),w2:new Float64Array(W.w2.length),b2:Float64Array.from(d),loss:-Math.log(p[y])};
  for(let o=0;o<W.o;o++)for(let j=0;j<W.h;j++)g.w2[o*W.h+j]=d[o]*h[j];
  for(let j=0;j<W.h;j++){if(!(h[j]>0))continue;let e=0;for(let o=0;o<W.o;o++)e+=d[o]*W.w2[o*W.h+j];g.b1[j]=e;for(let i=0;i<W.n;i++)g.w1[j*W.n+i]=e*x[i]}return g};
const learn=(W,x,y,lr)=>{const g=grad(W,x,y);for(const k of['w1','b1','w2','b2'])for(let i=0;i<W[k].length;i++)W[k][i]-=lr*g[k][i];return g.loss};

// ── 메모리와 시간 ── sizes는 층의 크기, bits는 가중치의 비트 수. 편향은 32비트로 저장한다
const cost=(sizes,bits=8,{mhz=240,cycles=10}={})=>{const L=sizes.slice(1).map((n,i)=>({w:n*sizes[i],b:n})),w=L.reduce((s,l)=>s+l.w,0),b=L.reduce((s,l)=>s+l.b,0);return{w,b,params:w+b,mac:w,bytes:Math.ceil(w*bits/8)+4*b,ms:w*cycles/(mhz*1e3)}};
const quant=(w,scale,bits=8)=>{const q=2**(bits-1)-1,n=Math.max(-q,Math.min(q,Math.round(w/scale)));return{n,v:n*scale}};
// 같은 씨앗이면 같은 순서가 나오는 난수(0 이상 1 미만)
const rng=seed=>{let s=seed>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
return{GRID,PEN_R,MIN_SIDE,load,canvas,dot,line,draw,place,fit,raw,infer,softmax,real,forward,loss,grad,learn,cost,quant,rng}})();

// 직접 그린 숫자의 획. 좌표는 224×224 그림판의 화소다. 학습 자료에서 가져오지 않았다
const SAMPLES=(()=>{
  // 지나갈 점 사이를 캣멀롬 곡선으로 채운다
  const curve=(P,n=4)=>{const o=[];for(let i=0;i+1<P.length;i++){const[a,b,c,d]=[P[i-1]||P[i],P[i],P[i+1],P[i+2]||P[i+1]];for(let k=0;k<n;k++){const t=k/n;o.push([0,1].map(j=>Math.round(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))))}}o.push(P.at(-1));return o};
  return[
    [curve([[126,44],[92,52],[70,86],[68,132],[88,170],[118,178],[146,154],[156,110],[146,66],[122,46]])],
    [[[118,42],[114,86],[110,130],[106,180]]],
    [curve([[72,76],[88,50],[120,44],[144,62],[140,94],[112,130],[78,166],[68,178]]).concat(curve([[68,178],[100,174],[130,176],[158,178]]))],
    [curve([[74,58],[104,42],[138,52],[140,82],[108,104]]).concat(curve([[108,104],[146,116],[152,150],[122,178],[72,168]]))],
    [[[108,42],[90,84],[68,130],[112,130],[164,128]],[[132,86],[130,130],[126,182]]],
    [curve([[88,48],[84,76],[80,102]],2).concat(curve([[80,102],[112,92],[146,112],[148,150],[118,178],[74,166]])),[[88,48],[118,48],[152,46]]],
    [curve([[136,42],[104,72],[80,114],[76,154],[98,180],[130,174],[144,146],[122,122],[92,130],[80,150]])],
    [[[70,80],[70,50],[110,50],[152,50]].concat(curve([[152,50],[132,92],[116,134],[108,182]]))],
    [curve([[144,66],[114,42],[84,60],[92,92],[126,114],[148,146],[124,178],[86,170],[80,138],[112,108],[142,82],[144,62]])],
    [curve([[144,76],[116,46],[82,62],[80,96],[110,108],[140,84],[146,68]]).concat(curve([[146,68],[142,110],[134,150],[124,182]]))],
  ];
})();
if(typeof module!=='undefined')module.exports={NET,SAMPLES};
