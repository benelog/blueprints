// 하우징 데이터(제품 폴더의 housing.js의 HOUSING, 둘 이상이면 HOUSINGS)에서 나온 STL과 DXF를 검사한다. Node.js 22 이상이 필요하고 브라우저는 쓰지 않는다. 실패가 있으면 종료 코드가 1이다.
//   node tools/housing.mjs                  하우징이 있는 모든 제품. 제품마다 나눠 동시에 계산한다
//   node tools/housing.mjs air-monitor      이름을 준 제품만
//   --out DIR                               검사한 STL과 DXF를 저장한다
// 검사 항목
//   STL: 모든 모서리를 방향이 반대인 두 삼각형이 공유하는지, 넓이가 0인 삼각형, 법선이 바깥을 향하는지, 부피, 한 덩어리인지, 바닥이 z=0인지, 도면의 바깥 치수와 같은지, 마주 보는 두 면 사이의 벽 두께
//   DXF: 구멍의 개수와 위치가 앞판 STL의 구멍과 같은지, 판의 넓이로 계산한 부피가 STL과 같은지, 구멍 사이의 살
//   배치: 부품, 모듈, 배선 공간의 간섭(입체의 교집합과 임의의 점 두 가지 방법), 설계 조건
//   설정: 치수를 하나씩 최솟값과 최댓값으로 바꿔도 위 조건을 지키는지
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
const root=path.resolve(import.meta.dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const products=fs.readdirSync(root).filter(d=>d!=='assets'&&fs.existsSync(path.join(root,d,'housing.js')));
if(isMainThread){
  const args=process.argv.slice(2),i=args.indexOf('--out'),out=i>=0?path.resolve(args.splice(i,2)[1]):null,want=args.map(a=>a.replace(/\/$/,''));
  const list=want.length?want:products,bad0=list.filter(d=>!products.includes(d));if(bad0.length){console.log('FAIL housing.js가 없음',bad0.join());process.exit(1)}
  let bad=0;const q=list.slice(),run=()=>new Promise((ok,no)=>{const d=q.shift();if(!d)return ok();const w=new Worker(new URL(import.meta.url),{workerData:{d,out},execArgv:['--no-warnings']});w.on('message',m=>{bad+=m.bad;console.log(m.log.join('\n'))});w.on('error',no);w.on('exit',()=>run().then(ok,no))});
  await Promise.all(Array.from({length:Math.min(4,os.availableParallelism(),list.length)},run));
  console.log(bad?`실패 ${bad}건`:`모두 통과 (${list.length}개 제품)`);process.exit(bad?1:0);
}
const{d,out}=workerData,log=[];let bad=0;const fail=(...m)=>{bad++;log.push('  FAIL '+m.join(' '))},ok=(v,...m)=>{if(!v)fail(...m)};
const K=await(await import('../assets/vendor/manifold/manifold.js')).default();K.setup();
const H=new Function(read('assets/mechdraw.js')+read('assets/housing.js')+';return Housing')(),LIST=new Function('Housing',(fs.existsSync(path.join(root,d,'board.js'))?read(d+'/board.js'):'')+read(d+'/housing.js')+';return typeof HOUSINGS==="undefined"?[HOUSING]:HOUSINGS')(H);let S;

// STL을 바이트에서 다시 읽는다
const parse=b=>{const v=new DataView(b),n=v.getUint32(80,true);if(b.byteLength!==84+n*50)throw Error('STL 길이가 삼각형 수와 다름');return Array.from({length:n},(_,i)=>[0,1,2,3].map(k=>[0,4,8].map(j=>v.getFloat32(84+i*50+k*12+j,true))))};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// p에서 dir 방향으로 만나는 면까지의 거리들
const cast=(T,p,dir,face)=>{const r=[];for(const[n,a,b,c]of T){const e=sub(b,a),f=sub(c,a),h=cross(dir,f),k=dot(e,h);if(Math.abs(k)<1e-9)continue;const s=sub(p,a),u=dot(s,h)/k;if(u<0||u>1)continue;const q=cross(s,e),v=dot(dir,q)/k;if(v<0||u+v>1)continue;const t=dot(f,q)/k;if(t>1e-4){r.push(t);if(face)face.push([t,n])}}return r};
const DIR=[.5377,.3126,.7831],inside=(T,p)=>cast(T,p,DIR).length%2===1;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function solid(T){const key=p=>p.join(),E=new Map(),id=new Map(),up=[];const find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i};let vol=0,flat=0,wrong=0;const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(const[n,...t]of T){const k=t.map(p=>{const s=key(p);if(!id.has(s)){id.set(s,up.length);up.push(up.length)}return id.get(s)}),x=cross(sub(t[1],t[0]),sub(t[2],t[0])),a=Math.hypot(...x);if(a<1e-9||new Set(k).size<3)flat++;else if(a>1e-4&&dot(n,x)/a<.999)wrong++;
    vol+=dot(t[0],cross(t[1],t[2]))/6;t.forEach(p=>p.forEach((v,i)=>{lo[i]=Math.min(lo[i],v);hi[i]=Math.max(hi[i],v)}));for(let i=0;i<3;i++){const e=k[i]+'>'+k[(i+1)%3];E.set(e,(E.get(e)||0)+1);up[find(k[i])]=find(k[(i+1)%3])}}
  let open=0;for(const[e,c]of E){const[a,b]=e.split('>');if(c!==1||E.get(b+'>'+a)!==1)open++}
  return{vol,flat,wrong,open,lo,hi,pieces:new Set(up.map((_,i)=>find(i))).size,genus:1-(id.size-E.size/2+T.length)/2}}
const dxfOf=s=>{const L=s.split('\r\n'),P=[];for(let i=0;i+1<L.length;i+=2)P.push([+L[i],L[i+1]]);const o=[];let e=null,start=P.findIndex(p=>p[1]==='ENTITIES');for(const[c,v]of P.slice(start+1)){if(c===0){if(v==='ENDSEC')break;if(v==='VERTEX'){e.v.push({});e.cur=e.v.at(-1);continue}if(v==='SEQEND')continue;e={t:v,v:[],cur:null};o.push(e);continue}const t=e.cur||e;t[c]=c===8?v:+v}return o};
const areaOf=e=>e.t==='CIRCLE'?Math.PI*e[40]**2:Math.abs(e.v.reduce((s,p,i)=>{const q=e.v[(i+1)%e.v.length],b=p[42]||0,c=Math.hypot(q[10]-p[10],q[20]-p[20]);let a=(p[10]*q[20]-q[10]*p[20])/2;if(b){const t=4*Math.atan(b),r=c/2/Math.sin(t/2);a+=r*r*(t-Math.sin(t))/2}return s+a},0));

function verify(p,full){
  const B=H.design(S,p),O=H.compute(K,B,{views:false}),msg=[],say=(v,...m)=>{if(!v)msg.push(m.join(' '))},stl=[];
  B.parts.forEach((q,i)=>{const o=O.parts[i],buf=H.stl(o.mesh,q.up),T=parse(buf),s=solid(T),n=q.n;stl.push({q,buf,T,s});
    say(s.open===0,n,'닫히지 않은 모서리',s.open);say(s.flat===0,n,'넓이가 0인 삼각형',s.flat);say(s.wrong===0,n,'삼각형의 법선이 꼭짓점 순서와 다름',s.wrong);say(s.pieces===1,n,'떨어진 조각',s.pieces);
    say(s.vol>0&&Math.abs(s.vol-o.vol)<Math.max(.5,o.vol*1e-4),n,'부피가 다름',s.vol,o.vol);say(Math.abs(s.lo[2])<1e-6,n,'바닥이 z=0이 아님',s.lo[2]);
    const size=H.sizeOf(o,q.up);say(size.every((v,k)=>Math.abs(v-(s.hi[k]-s.lo[k]))<.001),n,'STL의 크기가 다름')});
  const dim=(i,v,n)=>say(v.every((x,k)=>Math.abs(stl[i].s.hi[k]-stl[i].s.lo[k]-x)<.02),n,'도면의 바깥 치수와 다름',v.join('×'));dim(0,[B.W,B.H,B.D],'몸체');dim(1,[B.W,B.H,B.t],'앞판');
  for(const[k,f]of Object.entries(B.flats)){const e=dxfOf(H.dxf(f)),{T,s,q}=stl.find(x=>x.q.ref===k),hole=e.filter(x=>x[8]==='HOLES'),t=q.ref==='앞판'?B.t:s.hi[2],area=areaOf(e.find(x=>x[8]==='OUTLINE'))-hole.reduce((a,h)=>a+areaOf(h),0);
    say(hole.length===f.items.length&&s.genus===hole.length,q.n,'DXF와 STL의 구멍 수가 다름',hole.length,s.genus);say(Math.abs(area*t/s.vol-1)<.004,q.n,'DXF 넓이로 구한 부피가 다름',area*t,s.vol);
    const V=T.flatMap(x=>x.slice(1)).filter(v=>v[2]<.01);for(const h of hole)if(h.t==='CIRCLE'){const n=V.filter(v=>Math.abs(Math.hypot(v[0]-s.lo[0]-h[10],v[1]-s.lo[1]-h[20])-h[40])<.003).length;say(n>=24,q.n,`DXF의 원 (${h[10].toFixed(2)}, ${h[20].toFixed(2)})에 STL의 구멍이 없음`)}
    say(H.web(f)>=1.95,q.n,'구멍 사이의 살이 얇음',H.web(f).toFixed(2))}
  O.hits.forEach(h=>say(false,'간섭',h.n.join(' / '),h.v.toFixed(2)+'mm³'));B.rules.forEach(r=>say(r.ok,'설계 조건',r.n,r.v.toFixed(2),'기준',r.min));
  if(full){let thin=1e9,where='';
    for(const{q,T,s}of stl){let wrong=0;const big=T.map(t=>[Math.hypot(...cross(sub(t[2],t[1]),sub(t[3],t[1]))),t]).filter(x=>x[0]>.5),pick=big.length>260?Array.from({length:260},()=>big[Math.floor(rnd()*big.length)]):big;
      for(const[,[n,a,b,c]]of pick){const u=rnd()*.6+.2,v=(1-u)*(rnd()*.6+.2),m=[0,1,2].map(i=>a[i]*(1-u-v)+b[i]*u+c[i]*v),at=e=>m.map((x,i)=>x+n[i]*e);if(inside(T,at(.003))||!inside(T,at(-.003)))wrong++;const F=[];cast(T,at(-1e-3),n.map(x=>-x),F);const[w,m2]=F.sort((a,b)=>a[0]-b[0])[0]||[1e9,n];if(dot(n,m2)<-.7&&w<thin){thin=w;where=q.n}}
      say(wrong===0,q.n,'법선이 안쪽을 향함',wrong)}
    say(thin>=1.9,'얇은 벽',where,thin.toFixed(2));
    // 임의의 점으로 간섭을 다시 확인한다
    const all=[...B.parts.map((q,i)=>[q.n,O.parts[i].mesh]),...B.ghosts.map((g,i)=>[g.n,O.ghosts[i].mesh])].map(([n,m])=>{const P=i=>[m.v[i*3],m.v[i*3+1],m.v[i*3+2]],T=[];for(let i=0;i<m.t.length;i+=3)T.push([0,P(m.t[i]),P(m.t[i+1]),P(m.t[i+2])]);const s=solid(T.map(t=>[[0,0,0],...t.slice(1)]));return{n,T,lo:s.lo,hi:s.hi}});let pts=0;
    all.forEach((a,i)=>all.slice(i+1).forEach(b=>{const lo=a.lo.map((v,k)=>Math.max(v,b.lo[k])),hi=a.hi.map((v,k)=>Math.min(v,b.hi[k]));if(lo.some((v,k)=>hi[k]-v<.01))return;let n=0;for(let k=0;k<250;k++){const p=lo.map((v,j)=>v+(hi[j]-v)*rnd());pts++;if(inside(b.T,p)&&inside(a.T,p))n++}say(n===0,'점 검사 간섭',a.n,'/',b.n,n)}));
    log.push(`== ${S.name} (${S.id}): 상자 ${[B.W,B.H,B.D].map(H.fmt).join('×')}, 부품 ${B.parts.length}개, 삼각형 ${stl.reduce((a,x)=>a+x.T.length,0)}개, 가장 얇은 벽 ${thin.toFixed(2)}mm(${where}), 구멍 사이 살 ${Math.min(...Object.values(B.flats).map(H.web)).toFixed(2)}mm, 간섭 점검 ${pts}점`);
    for(const{q,s}of stl)if(!q.copy)log.push(`   ${q.n}${q.q>1?` ${q.q}개`:''}: ${s.hi.map((v,k)=>H.fmt(v-s.lo[k])).join('×')}, ${(s.vol/1000).toFixed(1)}cm³`);
    B.rules.forEach(r=>log.push(`   ${r.n} ${r.v.toFixed(1)}${r.unit} (기준 ${r.min} 이상)`));
    if(out){fs.mkdirSync(out,{recursive:true});for(const{q,buf}of stl)if(!q.copy)fs.writeFileSync(path.join(out,`${S.id}-${q.f}.stl`),new Uint8Array(buf));for(const[k,f]of Object.entries(B.flats))fs.writeFileSync(path.join(out,`${S.id}-${B.parts.find(q=>q.ref===k).f}.dxf`),H.dxf(f))}}
  return msg}
for(S of LIST)try{verify(H.defaults(S),true).forEach(m=>fail(m));let n=0;
  for(const[k,g]of H.groups(S))for(const[a,[name,,lo,hi]]of Object.entries(g.p))for(const v of[lo,hi]){const p=H.defaults(S);if(p[k][a]===v)continue;p[k][a]=v;n++;[...new Set(verify(p,false))].slice(0,4).forEach(m=>fail(`${g.n} ${name}=${v}:`,m))}
  log.push(`   치수를 바꾼 ${n}가지 조합 점검`)}catch(e){fail(e.stack)}
parentPort.postMessage({log,bad});
