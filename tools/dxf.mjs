// 기계 제품의 판재 도면(sheet의 cut)에서 나온 DXF를 검사한다. Node.js 22 이상이 필요하고 브라우저는 쓰지 않는다. 실패가 있으면 종료 코드가 1이다.
//   node tools/dxf.mjs                  DXF가 있는 모든 제품
//   node tools/dxf.mjs gear-winch       이름을 준 제품만
//   --out DIR                           검사한 DXF를 저장한다
// 검사 항목
//   윤곽: 닫혀 있는지, 길이가 0인 선, 스스로 교차하거나 다른 윤곽과 만나는 선, 구멍이 바깥선 안에 있는지, 부품끼리 겹치는지, 윤곽 사이의 가장 좁은 폭
//   치수: 바깥 크기가 도면의 치수나 부품 목록의 규격에 있는지, 구멍의 지름과 개수가 도면의 Ø 표기와 같은지, 치수선의 숫자가 DXF에서 구한 거리와 같은지, 구멍의 중심이 도면의 중심 표시와 같은지
//         치수선의 한쪽 끝만 윤곽이나 구멍의 중심에 있으면 다른 쪽 끝을 기준선으로 본다. DXF_ALL=1을 주면 비교하지 않은 치수선을 출력한다
//   목록: make의 send가 cut인 제품에 DXF가 있는지, 부품 기호가 부품 목록에 있는지
import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8'),has=f=>fs.existsSync(path.join(root,f));
const args=process.argv.slice(2),oi=args.indexOf('--out'),out=oi>=0?path.resolve(args.splice(oi,2)[1]):null,want=args.map(a=>a.replace(/\/$/,''));
let bad=0;const fail=(...m)=>{bad++;console.log('  FAIL',...m)},r2=v=>+v.toFixed(2);

// ── 페이지의 스크립트를 drawSheets까지 실행해 도면과 치수선을 받는다. 화면은 무엇이든 받아들이는 빈 객체로 대신한다. 입력란과 선택 목록의 value는 HTML에 있는 처음 값이다 ──
const blank=(own={})=>{const f=function(){},p=new Proxy(f,{get:(t,k)=>Object.hasOwn(own,k)?own[k]:k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='length'?0:k==='then'?undefined:p,set:()=>true,apply:()=>p,construct:()=>p,has:()=>true});return p};
const attr=(a,n)=>a.match(new RegExp(`\\b${n}="([^"]*)"`))?.[1];
const page=html=>{const v={};for(const[,a]of html.matchAll(/<input\b([^>]*)>/g))v[attr(a,'id')]=attr(a,'value')??'';
  for(const[,a,o]of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/g)){const l=[...o.matchAll(/<option\b([^>]*)>([^<]*)/g)],m=l.find(m=>/\bselected\b/.test(m[1]))||l[0];if(m)v[attr(a,'id')]=attr(m[1],'value')??m[2]}
  return blank({getElementById:id=>blank(Object.hasOwn(v,id)?{value:v[id]}:{})})};
const HOOK=`
{const make=sheet;sheet=o=>{const s=make(o),log=s.log=[];for(const k of ['dimH','dimV','leader','text','cross','center']){const f=s[k];s[k]=(...a)=>{log.push([k,...a]);return f(...a)}}return s};
drawSheets=(el,list)=>{throw{list,PARTS:typeof PARTS==='undefined'?[]:PARTS}}}
`;
function sheetsOf(d){
  const src=[];for(const[,a,body]of read(d+'/index.html').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){const u=a.match(/src="([^"]+)"/)?.[1],f=u&&path.posix.join(d,u);
    if(!u)src.push(body);else if(!/vendor\/|blueprints\.js|order\.js|nav\.js/.test(f)){src.push(read(f));if(f==='assets/mechdraw.js')src.push(HOOK)}}
  const env=['document','window','THREE','navigator','localStorage','matchMedia','requestAnimationFrame','IntersectionObserver','ResizeObserver','addEventListener','getComputedStyle','Image','XMLSerializer'];
  try{new Function(...env,'location',src.join('\n;')+'\n;return')(page(read(d+'/index.html')),...env.slice(1).map(()=>blank()),{pathname:`/ko/${d}/`,search:'',hash:'',href:''})}catch(e){if(e.list)return e;throw e}
  return{list:[],PARTS:[]}}
const CUT=/\.cut\(['"`]/,dxfOf=new Function(read('assets/mechdraw.js')+';return dxfOf')();

// ── DXF를 다시 읽는다 ──
function parse(s){const L=s.split('\r\n'),P=[];for(let i=0;i+1<L.length;i+=2)P.push([+L[i],L[i+1]]);
  const v=(n)=>{const i=P.findIndex(p=>p[0]===9&&p[1]===n);return i<0?null:P[i+1][1]},ents=[];let e=null,cur=null;
  for(const[c,t]of P.slice(P.findIndex(p=>p[1]==='ENTITIES')+1)){if(c===0){if(t==='ENDSEC')break;if(t==='VERTEX'){cur={};e.v.push(cur);continue}if(t==='SEQEND')continue;cur=e={t,v:[]};ents.push(e);continue}cur[c]=c===8||c===1?t:+t}
  return{units:v('$INSUNITS'),metric:v('$MEASUREMENT'),ents}}
// 윤곽을 짧은 선분으로 나눈 점. bulge는 원호의 중심각/4의 탄젠트다
const trace=e=>e.t==='CIRCLE'?Array.from({length:180},(_,i)=>[e[10]+e[40]*Math.cos(i*Math.PI/90),e[20]+e[40]*Math.sin(i*Math.PI/90)]):e.v.flatMap((p,i)=>{const q=e.v[(i+1)%e.v.length],b=p[42]||0,a=[p[10],p[20]];if(!b)return[a];
  const c=[q[10],q[20]],dx=c[0]-a[0],dy=c[1]-a[1],k=(1/b-b)/4,o=[(a[0]+c[0])/2-dy*k,(a[1]+c[1])/2+dx*k],s=Math.atan2(a[1]-o[1],a[0]-o[0]),t=4*Math.atan(b),R=Math.hypot(a[0]-o[0],a[1]-o[1]);return Array.from({length:12},(_,j)=>[o[0]+R*Math.cos(s+t*j/12),o[1]+R*Math.sin(s+t*j/12)])});
const box=P=>{const x=P.map(p=>p[0]),y=P.map(p=>p[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]};
const within=(P,[x,y])=>P.reduce((s,[a,b],i)=>{const[c,d]=P[(i+1)%P.length];return(b>y)!==(d>y)&&x<a+(y-b)/(d-b)*(c-a)?!s:s},false);
const near=(p,a,b)=>{const u=[b[0]-a[0],b[1]-a[1]],l=u[0]**2+u[1]**2,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*u[0]+(p[1]-a[1])*u[1])/l)):0;return Math.hypot(p[0]-a[0]-u[0]*t,p[1]-a[1]-u[1]*t)};
const side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),cross=(a,b,c,d)=>side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0;
const gap=(P,Q)=>{let g=1e9;for(let i=0;i<P.length;i++)for(let j=0;j<Q.length;j++){const a=P[i],b=P[(i+1)%P.length],c=Q[j],d=Q[(j+1)%Q.length];if(cross(a,b,c,d))return 0;g=Math.min(g,near(a,c,d),near(c,a,b))}return g};

const nums=s=>(String(s).match(/\d+(\.\d+)?/g)||[]).map(Number);
// 도면의 치수선: 축(가로 0, 세로 1), 양 끝의 좌표, 표시한 숫자
const dimsOf=log=>log.filter(l=>l[0]==='dimH'||l[0]==='dimV').map(([k,a,b,,,s])=>({ax:k==='dimH'?0:1,a,b,s:s===undefined?Math.abs(b-a):nums(String(s).replace(/^.*Ø/,''))[0]}));

const {BLUEPRINTS}=new Function(read('assets/blueprints.js')+';return {BLUEPRINTS}')(),dirs=BLUEPRINTS.map(b=>b.path.split('/')[0]),cutters=BLUEPRINTS.filter(b=>b.make?.some(m=>m.send==='cut')).map(b=>b.path.split('/')[0]);
const products=dirs.filter(d=>read(d+'/index.html').includes('mechdraw.js')&&(!has(d+'/housing.js')||cutters.includes(d))&&fs.readdirSync(path.join(root,d)).some(f=>/\.(js|html)$/.test(f)&&CUT.test(read(d+'/'+f))));
for(const d of want)if(!products.includes(d))fail(d,'DXF가 있는 제품이 아님');
for(const d of cutters)if((!want.length||want.includes(d))&&!products.includes(d))fail(d,'make의 send가 cut인데 DXF로 내보낼 도면이 없음');
for(const d of products){if(want.length&&!want.includes(d))continue;console.log('== '+d);
  let list,PARTS;try{({list,PARTS}=sheetsOf(d))}catch(e){fail(d,'도면을 만들지 못함',e.stack);continue}
  if(!list.some(c=>c.s.cuts.length))fail(d,'drawSheets에 넘긴 도면에 cut이 없음');
  list.forEach((card,i)=>{const{cuts,log}=card.s;if(!cuts.length)return;const text=dxfOf(cuts),{units,metric,ents}=parse(text),name=`${d}-${i+1}.dxf ${card.name}`,say=(v,...m)=>{if(!v)fail(name+':',...m)};
    if(out){fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,`${d}-${i+1}.dxf`),text)}
    say(units==='4'&&metric==='1','단위가 mm가 아님');say(!/[^\x00-\x7f]/.test(text),'ASCII가 아닌 글자');
    const notes=ents.filter(e=>e.t==='TEXT'),loops=ents.filter(e=>e.t!=='TEXT').map(e=>{const P=trace(e);return{e,P,b:box(P),hole:e[8]==='HOLES'}}),outs=loops.filter(l=>!l.hole);
    say(notes.map(n=>n[1]).join()===cuts.map(c=>c.label).join()&&notes.every(n=>n[8]==='NOTES'),'수량 표기가 다름');
    for(const c of cuts)for(const r of c.label.match(/\b[A-Z][A-Z0-9]\b/g)||[])say(PARTS.some(p=>p.ref===r),'부품 목록에 없는 기호',r);
    say(loops.length===cuts.reduce((n,c)=>n+c.loops.length,0),'윤곽의 개수가 다름');
    let web=1e9;loops.forEach((l,k)=>{const P=l.P,n=P.length;
      if(l.e.t==='POLYLINE'){say(l.e[70]===1,'닫히지 않은 윤곽');say(l.e.v.length>2,'점이 셋보다 적은 윤곽');l.e.v.forEach((p,j)=>{const q=l.e.v[(j+1)%l.e.v.length];say(Math.hypot(p[10]-q[10],p[20]-q[20])>.001,'길이가 0인 선',p[10],p[20])});
        for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const A=P[a],B=P[(a+1)%n],C=P[b],E=P[(b+1)%n];if(b===a+1||(a===0&&b===n-1)){const[o,u,v]=b===a+1?[B,A,E]:[A,B,C];say(Math.abs(side(o,u,v))>1e-9||(u[0]-o[0])*(v[0]-o[0])+(u[1]-o[1])*(v[1]-o[1])<0,'되돌아가며 겹친 선',o.map(r2).join());continue}
          say(!cross(A,B,C,E)&&Math.min(near(A,C,E),near(B,C,E),near(C,A,B),near(E,A,B))>.05,'스스로 만나는 윤곽',A.map(r2).join())}}
      else say(l.e[40]>0,'반지름이 0인 원');
      const inside=outs.filter(o=>o!==l&&within(o.P,P[0]));say(inside.length===(l.hole?1:0),l.hole?'구멍이 바깥선 하나의 안에 있지 않음':'바깥선이 다른 부품 안에 있음',P[0].map(r2).join());if(l.hole)l.of=inside[0];
      for(const m of loops.slice(k+1)){if(l.b[0]-m.b[2]>5||m.b[0]-l.b[2]>5||l.b[1]-m.b[3]>5||m.b[1]-l.b[3]>5)continue;const g=gap(P,m.P);say(g>.3,'윤곽이 만나거나 0.3mm보다 가까움',g.toFixed(2));web=Math.min(web,g)}});
    // DXF에서 읽은 위치를 도면의 좌표로 되돌려 치수선과 비교한다. 부품의 첫 윤곽끼리 맞추면 이동한 거리를 안다
    const dims=dimsOf(log),dia=log.filter(l=>l[0]==='leader'||l[0]==='text').map(l=>String(l[0]==='leader'?l[5]:l[3])),said=dia.join(' | '),sizes=(dims.length?dims:list.flatMap(o=>dimsOf(o.s.log))).map(q=>q.s);
    // 중심 표시: cross의 좌표와, center로 그린 가로선과 세로선이 만나는 점
    const lines=log.filter(l=>l[0]==='center'),vs=lines.filter(l=>Math.abs(l[1]-l[3])<1e-9),hs=lines.filter(l=>Math.abs(l[2]-l[4])<1e-9),on=(v,a,b)=>v>=Math.min(a,b)-.01&&v<=Math.max(a,b)+.01;
    const marks=[...log.filter(l=>l[0]==='cross').map(l=>[l[1],l[2]]),...vs.flatMap(v=>hs.filter(h=>on(v[1],h[1],h[3])&&on(h[2],v[2],v[4])).map(h=>[v[1],h[2]]))];
    let at=0,used=new Set(),holes=[],rows=[];for(const c of cuts){const mine=loops.slice(at,at+=c.loops.length),f=c.loops[0],m=mine[0],e=m.e,org=f.k==='p'?[f.p[0][0]-e.v[0][10],f.p[0][1]-e.v[0][20]]:f.k==='c'?[f.x-e[10],f.y-e[20]]:[f.x-(m.b[0]+m.b[2])/2,f.y-(m.b[1]+m.b[3])/2];
      const back=([x,y])=>[x+org[0],-(y+org[1])],F=[[],[]];for(const l of mine){const b=[back([l.b[0],l.b[1]]),back([l.b[2],l.b[3]])];for(const q of[...b,[(b[0][0]+b[1][0])/2,(b[0][1]+b[1][1])/2],...(l.e.t==='POLYLINE'?l.e.v.map(v=>back([v[10],v[20]])):[])]){F[0].push(q[0]);F[1].push(q[1])}}
      const fit=(ax,v)=>F[ax].reduce((s,q)=>Math.abs(q-v)<Math.abs(s-v)?q:s,1e9);
      dims.forEach((q,j)=>{const a=fit(q.ax,q.a),b=fit(q.ax,q.b);const A=Math.abs(a-q.a)<=.06,B=Math.abs(b-q.b)<=.06;if(!A&&!B||!Number.isFinite(q.s))return;used.add(j);const v=Math.abs((B?b:q.b)-(A?a:q.a));say(Math.abs(v-q.s)<=(Number.isInteger(q.s)?.3:.06),'도면의 치수와 DXF의 거리가 다름',c.label,q.s,v.toFixed(3))});
      for(const o of mine.filter(l=>!l.hole)){const w=o.b[2]-o.b[0],h=o.b[3]-o.b[1],refs=c.label.match(/\b[A-Z][A-Z0-9]\b/g)||[],spec=refs.flatMap(r=>nums(PARTS.find(p=>p.ref===r)?.s)),ok=v=>[...spec,...sizes,...nums(said)].some(s=>Math.abs(s-v)<(Number.isInteger(s)?.75:.06));
        if(!ok(w)||!ok(h))fail(name+':','바깥 크기가 도면의 치수나 부품의 규격에 없음',c.label,r2(w),r2(h));if(mine.length<20)rows.push(`   ${c.label}: ${r2(w)}×${r2(h)}${mine.length>1?`, 구멍 ${mine.filter(l=>l.of===o).map(l=>l.e.t==='CIRCLE'?'Ø'+r2(l.e[40]*2):`${r2(l.b[2]-l.b[0])}×${r2(l.b[3]-l.b[1])}`).reduce((m,s)=>{const x=m.find(y=>y[0]===s);x?x[1]++:m.push([s,1]);return m},[]).map(([s,n])=>n>1?`${n}-${s}`:s).join(', ')||'없음'}`:''}`)}
      holes.push(mine.filter(l=>l.hole&&l.e.t==='CIRCLE').map(l=>r2(l.e[40]*2)));
      // 구멍의 중심마다 도면에 중심 표시가 있어야 한다. 중심 표시는 cut과 따로 그리므로 한쪽만 옮기면 드러난다
      if(marks.length)for(const l of mine.filter(l=>l.hole&&l.e.t==='CIRCLE')){const[x,y]=back([l.e[10],l.e[20]]);say(marks.some(q=>Math.hypot(q[0]-x,q[1]-y)<=.06),'구멍의 중심에 도면의 중심 표시가 없음',c.label,r2(x),r2(y))}}
    // 구멍: 지름마다 Ø 표기가 있고, 'n-Ø'의 n은 한 부품이나 도면에 그린 부품 전체의 개수와 같다
    for(const v of new Set(holes.flat())){const N=[...said.matchAll(/(?:(\d+)-)?Ø(\d+(?:\.\d+)?)/g)].filter(m=>Math.abs(m[2]-v)<.006);say(N.length,'도면에 지름 표기가 없는 구멍','Ø'+v);
      const n=N.some(m=>m[1])?N.reduce((s,m)=>s+ +(m[1]||1),0):0,c=holes.map(h=>h.filter(x=>x===v).length);if(n)say(c.includes(n)||c.reduce((a,b)=>a+b,0)===n,'도면의 구멍 개수와 다름',`${n}-Ø${v}`,'DXF',c.join())}
    console.log(`${name} (윤곽 ${loops.length}개, 가장 좁은 간격 ${web<1e9?web.toFixed(2)+'mm':'-'}, 치수선 ${used.size}/${dims.length}개와 비교)`);rows.forEach(r=>console.log(r));
    if(process.env.DXF_ALL)dims.forEach((q,j)=>{if(!used.has(j))console.log('     비교하지 않은 치수',q.ax?'세로':'가로',r2(q.a),r2(q.b),q.s)})})}
console.log(bad?`실패 ${bad}건`:'모두 통과');process.exit(bad?1:0);
