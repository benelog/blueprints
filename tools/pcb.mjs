// 인쇄 기판의 배선을 만들고, 거버 파일을 읽어 연결을 확인한다. Node.js만 있으면 된다.
//   node tools/pcb.mjs route cpu4    연결 정보와 부품의 자리로 두 층의 배선을 만들어 cpu4/tracks.js에 저장한다 (수십 초)
//   node tools/pcb.mjs cpu4          거버와 드릴 파일의 내용을 그림으로 옮겨 연결과 간격을 확인한다
// 제품 폴더의 nets.js(NETS), board.js(BOARD, boardPads, gerbers)를 쓴다. 점검의 결과는 tools/logic-check.mjs도 쓴다.
import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
export const loadBoard=d=>new Function('module',['nets.js','board.js',...(fs.existsSync(path.join(root,d,'tracks.js'))?['tracks.js']:[]),'gerber.js'].filter(f=>fs.existsSync(path.join(root,d,f))).map(f=>read(d+'/'+f)).join('\n')+';return{NETS,BOARD,PLACE,footOf,boardPads,TRACKS:typeof TRACKS==="undefined"?null:TRACKS,gerbers:typeof gerbers==="undefined"?null:gerbers}')(undefined);

// ── 배선 ── 0.635mm 격자 위에서 길을 찾는다. 겹친 자리의 값을 올리며 모든 신호를 다시 배선하는 일을 겹침이 없을 때까지 반복한다(PathFinder 방식).
const G=.635;
// GND는 동박면으로 잇고, 동박면이 끊겨 떨어진 랜드만 link로 받아 가까운 랜드까지 선을 더한다
function route(d,link){
  const{NETS,BOARD:B,boardPads}=loadBoard(d),pads=boardPads(NETS),W=Math.round(B.w/G)+1,H=Math.round(B.h/G)+1,N=W*H,wide=n=>n==='V5'||n==='VIN'||n==='VF',half=n=>(wide(n)?B.pow:B.sig)/2;
  const names=Object.keys(NETS).filter(n=>n!=='GND'),id=Object.fromEntries([...names,'GND'].map((n,i)=>[n,i])),at=(x,y)=>Math.round(y/G)*W+Math.round(x/G);
  // 다른 신호의 랜드와 테두리 때문에 지날 수 없는 자리. own[i]는 그 자리를 막은 신호(-1 없음, -2 둘 이상이나 테두리)
  const block=r=>{const own=new Int16Array(N).fill(-1);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x*G,Y=y*G;if(X<B.edge+r||Y<B.edge+r||X>B.w-B.edge-r||Y>B.h-B.edge-r||B.holes.some(h=>Math.hypot(h[0]-X,h[1]-Y)<3.2+r))own[y*W+x]=-2}
    for(const p of pads){const R=p.d/2+B.clr+r-1e-6,me=p.net?id[p.net]:-2,k=Math.ceil(R/G)+1,cx=Math.round(p.x/G),cy=Math.round(p.y/G);for(let y=cy-k;y<=cy+k;y++)for(let x=cx-k;x<=cx+k;x++)if(x>=0&&y>=0&&x<W&&y<H&&Math.hypot(x*G-p.x,y*G-p.y)<R){const i=y*W+x;own[i]=own[i]===-1||own[i]===me?me:-2}}return own};
  const oSig=block(B.sig/2),oPow=block(B.pow/2),oVia=block(B.via/2),isPad=new Uint8Array(N);for(const p of pads)isPad[at(p.x,p.y)]=1;
  const use=new Int16Array(2*N),hist=new Float32Array(2*N),paths={},DX=[1,-1,W,-W];
  // GND 랜드의 둘레는 동박면으로 나가는 길이므로 처음부터 값을 높여 비워 둔다
  for(const p of pads)if(p.net==='GND')for(const k of[1,2,3])for(const[a,b]of[[k,0],[-k,0],[0,k],[0,-k]])for(const l of[0,N]){const i=at(p.x,p.y)+b*W+a+l;if(i>=0&&i<2*N)hist[i]+=1.5}
  const cache={},nodes=n=>cache[n]??=(()=>{const s=new Set;for(const[a,b]of paths[n]?.edges||[]){s.add(a);s.add(b);if((a%N)===(b%N)&&!isPad[a%N])for(const q of DX)for(const l of[0,N])s.add(a%N+q+l)}return[...s]})();
  const dist=new Float32Array(2*N),prev=new Int32Array(2*N),seen=new Int32Array(2*N);let stamp=0,hc=new Float32Array(1<<20),hi=new Int32Array(1<<20),hn=0;
  const push=(c,i)=>{let k=hn++;while(k){const q=k-1>>1;if(hc[q]<=c)break;hc[k]=hc[q];hi[k]=hi[q];k=q}hc[k]=c;hi[k]=i};
  const pop=()=>{const c=hc[--hn],i=hi[hn];let k=0;for(;;){let a=2*k+1;if(a>=hn)break;if(a+1<hn&&hc[a+1]<hc[a])a++;if(hc[a]>=c)break;hc[k]=hc[a];hi[k]=hi[a];k=a}hc[k]=c;hi[k]=i};
  const mst=(n,press,pins=NETS[n],first=0)=>{const own=wide(n)?oPow:oSig,me=id[n],T=[...new Set(pins.map(q=>{const p=pads.find(p=>p.ref+'.'+p.pin===q);return at(p.x,p.y)}))];if(T.length<2)return{edges:[]};
    const tree=new Set([T[0],T[0]+N]),left=new Set(T.slice(1)),edges=[],go=(c,J,i)=>{if(seen[J]!==stamp||c<dist[J]){seen[J]=stamp;dist[J]=c;prev[J]=i;push(c,J)}};
    while(left.size){stamp++;hn=0;for(const i of tree)go(0,i,-1);
      let end=-1;while(hn){const c=hc[0],i=hi[0];pop();if(c>dist[i])continue;const up=i>=N,q=up?i-N:i;if(left.has(q)){end=i;break}
        for(let k=0;k<4;k++){const j=q+DX[k];if(own[j]!==-1&&own[j]!==me)continue;const J=up?j+N:j;go(c+(1+hist[J]+press*use[J])*((k<2)===up?1:1.6)*(up?1.25:1),J,i)}
        const o=up?q:q+N;if(isPad[q]&&own[q]===me)go(c,o,i);
        else if(oVia[q]===-1||oVia[q]===me){let h=0;for(let k=0;k<4;k++)h+=use[q+DX[k]]+use[q+DX[k]+N];go(c+10+1+hist[o]+press*use[o]+press*h,o,i)}}
      if(end<0)return null;for(let i=end;;){tree.add(i);if(isPad[i%N])tree.add(i%N).add(i%N+N);const p=prev[i];if(p<0)break;edges.push([p,i]);i=p}left.delete(end%N);if(first)break}
    return{edges}};
  // 짧은 신호부터 시작한다
  const span=n=>{const q=NETS[n].map(s=>pads.find(p=>p.ref+'.'+p.pin===s));return Math.max(...q.map(p=>p.x))-Math.min(...q.map(p=>p.x))+Math.max(...q.map(p=>p.y))-Math.min(...q.map(p=>p.y))},order=names.slice().sort((a,b)=>span(a)-span(b));
  let press=.6;for(let r=0;r<400;r++){const count=new Uint8Array(2*N);for(const n of order)for(const i of nodes(n))count[i]++;
    const todo=r?order.filter(n=>nodes(n).some(i=>count[i]>1)):order;if(!todo.length){console.log(`${r}번 만에 겹침 없음`);break}
    if(r)for(let i=0;i<2*N;i++)if(count[i]>1)hist[i]+=.5;console.log(r,'다시 배선할 신호',todo.length,Math.round(performance.now()/1000)+'초');
    for(const n of todo){for(const i of nodes(n))use[i]--;paths[n]=mst(n,press);delete cache[n];if(!paths[n]){console.log('길이 없음',n);process.exit(1)}for(const i of nodes(n))use[i]++}
    press=Math.min(60,press*1.25);if(r===399){console.log('겹침이 남음',todo.join());process.exit(1)}}
  // 떨어진 GND 랜드
  order.push('GND');paths.GND={edges:[]};for(const q of link||[]){const far=NETS.GND.filter(p=>!q.includes(p)),e=mst('GND',1e4,[q[0],...far],1);paths.GND.edges.push(...e.edges);delete cache.GND;for(const i of nodes('GND'))use[i]=Math.max(use[i],0)}
  {const c=new Uint8Array(2*N);for(const n of order)for(const i of nodes(n))if(++c[i]>1)throw Error('GND 선이 다른 신호와 겹침')}
  // 한 줄로 이어진 구간을 합친다. 랜드의 중심이 격자에서 벗어나면 랜드 안에서 끝난다
  const out={},vias=[];const pt=i=>[i%N%W,Math.floor(i%N/W)];
  for(const n of order){const L=[[],[]],V=new Set;for(const[a,b]of paths[n].edges){if(a%N===b%N){if(!isPad[a%N])V.add(a%N);continue}L[a>=N?1:0].push([a%N,b%N])}
    const lay=L.map(E=>{const adj=new Map,add=(a,b)=>{(adj.get(a)||adj.set(a,new Set).get(a)).add(b)};for(const[a,b]of E){add(a,b);add(b,a)}const segs=[],done=new Set,k=(a,b)=>a<b?a+'_'+b:b+'_'+a;
      for(const[a,b]of E){if(done.has(k(a,b)))continue;const dq=b-a;let s=a,e=b;done.add(k(a,b));while(adj.get(e)?.has(e+dq)&&!done.has(k(e,e+dq))){done.add(k(e,e+dq));e+=dq}while(adj.get(s)?.has(s-dq)&&!done.has(k(s,s-dq))){done.add(k(s,s-dq));s-=dq}segs.push([...pt(s),...pt(e)])}return segs});
    out[n]=lay;for(const v of V)vias.push([...pt(v),n])}
  const len=Object.values(out).flat(2).reduce((s,[a,b,c,e])=>s+Math.abs(a-c)+Math.abs(b-e),0)*G;
  fs.writeFileSync(path.join(root,d,'tracks.js'),`// tools/pcb.mjs route ${d}가 만든 배선. 손으로 고치지 않는다. 단위는 0.635mm이다.\n//   net: [윗면, 아랫면], 선은 [x1, y1, x2, y2]. via: [x, y, net]\nconst TRACKS=${JSON.stringify({grid:G,net:out,via:vias}).replace(/"(\w+)":\[\[/g,'\n"$1":[[').replace('"via"','\n"via"')};\nif(typeof module!=='undefined')module.exports={TRACKS};\n`);
  console.log(`선 ${Object.values(out).flat(2).length}개, 길이 ${(len/1000).toFixed(2)}m, 비아 ${vias.length}개`);
}

// ── 거버를 읽어 연결을 뽑는다 ── 배선 데이터를 쓰지 않고 업체에 보낼 파일의 내용만 읽는다
const PX=.05;
// 동박 파일 하나를 0.05mm 화소의 그림으로 옮긴다. grow는 남는 동박을 넓히는 양(mm). 간격을 확인할 때 쓴다
export function paint(text,W,H,grow=0){
  const M=new Uint8Array(W*H),ap={};let dark=1,d=0,x=0,y=0,reg=null;
  const seg=(a,b,c,e,r)=>{if(r<=0)return;const x0=Math.max(0,Math.ceil((Math.min(a,c)-r)/PX)),x1=Math.min(W-1,Math.floor((Math.max(a,c)+r)/PX)),y0=Math.max(0,Math.ceil((Math.min(b,e)-r)/PX)),y1=Math.min(H-1,Math.floor((Math.max(b,e)+r)/PX)),u=c-a,v=e-b,l=u*u+v*v,r2=r*r;
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const X=i*PX-a,Y=j*PX-b,t=l?Math.max(0,Math.min(1,(X*u+Y*v)/l)):0,p=X-t*u,q=Y-t*v;if(p*p+q*q<=r2)M[j*W+i]=dark}};
  const fill=p=>{for(let j=0;j<H;j++){const Y=j*PX+1e-7,c=[];for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[e,f]=p[i];if((b>Y)!==(f>Y))c.push(a+(Y-b)/(f-b)*(e-a))}c.sort((a,b)=>a-b);for(let k=0;k+1<c.length;k+=2)M.fill(dark,j*W+Math.max(0,Math.ceil(c[k]/PX)),j*W+Math.min(W,Math.floor(c[k+1]/PX)+1))}};
  for(const L of text.split('\n')){let m;if(m=L.match(/^%ADD(\d+)C,([\d.]+)\*%/))ap[m[1]]=+m[2];else if(m=L.match(/^%LP([DC])/))dark=m[1]==='D'?1:0;else if(m=L.match(/^D(\d+)\*$/))d=ap[m[1]];else if(L==='G36*')reg=[];else if(L==='G37*'){fill(reg);reg=null}
    else if(m=L.match(/^X(-?\d+)Y(-?\d+)D0([123])\*/)){const X=m[1]/1e6,Y=m[2]/1e6,r=d/2+(dark?grow:-grow);if(reg)reg.push([X,Y]);else if(m[3]==='1')seg(x,y,X,Y,r);else if(m[3]==='3')seg(X,Y,X,Y,r);x=X;y=Y}}
  return M;
}
// 이어진 화소에 번호를 붙인다. 가로로 이어진 구간을 합치는 방법
function label(M,W,H){
  const A=new Int32Array(W*H),u=[0],f=i=>{while(u[i]!==i)i=u[i]=u[u[i]];return i};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;if(!M[k])continue;const l=i&&M[k-1]?A[k-1]:0,t=j&&M[k-W]?A[k-W]:0;if(l&&t){const a=f(l),b=f(t);if(a!==b)u[Math.max(a,b)]=Math.min(a,b);A[k]=Math.min(a,b)}else if(l||t)A[k]=l||t;else{A[k]=u.length;u.push(u.length)}}
  for(let k=0;k<A.length;k++)if(A[k])A[k]=f(A[k]);return A;
}
const drills=s=>{const T={};let t='';return s.split('\n').flatMap(l=>{let m;if(m=l.match(/^(T\d+)C([\d.]+)/)){T[m[1]]=+m[2];return[]}if(/^T\d+$/.test(l)){t=l;return[]}m=l.match(/^X([\d.]+)Y([\d.]+)/);return m?[[+m[1],+m[2],T[t]]]:[]})};
// 거버에서 핀의 묶음을 뽑는다. pads는 핀의 자리를 알려 주는 데만 쓴다
export function gerberNets(files,B,pads,grow=0){
  const W=Math.round(B.w/PX)+1,H=Math.round(B.h/PX)+1,L=['-F_Cu.gtl','-B_Cu.gbl'].map(n=>B.name+n).map(n=>label(paint(files[n],W,H,grow),W,H)),at=(x,y)=>Math.round(y/PX)*W+Math.round(x/PX),u={},f=k=>u[k]===undefined||u[k]===k?k:u[k]=f(u[k]);
  const err=[];for(const[x,y]of drills(files[B.name+'-PTH.drl'])){const a=L[0][at(x,y)],b=L[1][at(x,y)];if(!a||!b)err.push(`구멍 ${x}, ${y}에 동박이 없음`);u[f('T'+a)]=f('B'+b)}
  const g={},used=new Set;for(const p of pads){const k=f('T'+L[0][at(p.x,B.h-p.y)]);(g[k]??=[]).push(p.ref+'.'+p.pin)}
  // 어떤 핀과도 이어지지 않은 동박 조각
  const loose=[new Map,new Map];L.forEach((A,l)=>{for(let k=0;k<A.length;k++)if(A[k]){const r=f('TB'[l]+A[k]);if(!g[r])loose[l].set(A[k],(loose[l].get(A[k])||0)+1)}});
  return{groups:Object.values(g),err,loose,L,W,H};
}
export function checkBoard(d,grow){const M=loadBoard(d),B={...M.BOARD,name:d},pads=M.boardPads(M.NETS),files=M.gerbers(M.NETS,M.TRACKS);return{...gerberNets(files,B,pads,grow),files,pads,...M}}
const key=g=>[...g].sort().join(' ');
export const diffNets=(want,got)=>{const a=new Set(want.map(key)),b=new Set(got.filter(g=>g.length>1).map(key));return[...a].filter(x=>!b.has(x)).map(x=>'− '+x.slice(0,300)).concat([...b].filter(x=>!a.has(x)).map(x=>'+ '+x.slice(0,300)))};
// 핀과 이어지지 않은 동박 조각과 폭 0.14mm보다 좁은 동박을 지우는 선 [x1, y1, x2, y2, 폭]. 배선한 뒤에 한 번 만들어 tracks.js에 함께 둔다.
// 지운 다음에 다른 신호의 선과 랜드를 다시 그리므로, 남길 GND 동박만 피하면 된다. 굵은 선부터 써서 개수를 줄인다
function clearLoose(d){
  const all=checkBoard(d),r=checkBoard(d,-.07),{W,H}=r,h=r.BOARD.h,g=r.pads.filter(p=>p.net==='GND');
  const out=r.L.map((A,l)=>{const main=new Set(g.map(p=>A[Math.round((h-p.y)/PX)*W+Math.round(p.x/PX)])),sig=new Set(r.pads.filter(p=>p.net!=='GND').map(p=>A[Math.round((h-p.y)/PX)*W+Math.round(p.x/PX)]));
    // 남길 동박까지의 거리(화소). 가로와 세로로 두 번 훑는다
    const D=new Float32Array(W*H).fill(1e6);for(let k=0;k<A.length;k++)if(main.has(A[k]))D[k]=0;const S2=Math.SQRT2,up=(k,j,c)=>{if(D[j]+c<D[k])D[k]=D[j]+c};
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const k=y*W+x;up(k,k-1,1);up(k,k-W,1);up(k,k-W-1,S2);up(k,k-W+1,S2)}for(let y=H-2;y;y--)for(let x=W-2;x;x--){const k=y*W+x;up(k,k+1,1);up(k,k+W,1);up(k,k+W+1,S2);up(k,k+W-1,S2)}
    const todo=new Uint8Array(W*H),S=[];for(let k=0;k<A.length;k++)if(all.L[l][k]&&D[k]>3&&!sig.has(A[k]))todo[k]=1;
    for(let k=W;k<A.length-W;k++)if(sig.has(A[k]))for(const o of[-2,-1,0,1,2,-W,W,-2*W,2*W])todo[k+o]=0; // 신호의 동박은 다시 그린다
    for(const q of[16,6,3,1.5]){const st=Math.max(1,Math.round(q*1.3));for(let y=st;y<H-1;y+=st)for(let x=0;x<W;x++){const k=y*W;if(D[k+x]<q+2.4)continue;let e=x;while(e+1<W&&D[k+e+1]>=q+2.4)e++;
        // 이 구간에서 지울 화소가 있는 부분만 남긴다
        let a=-1,b=-1;const R=Math.floor(q);const flush=()=>{if(a<0)return;const x0=Math.max(x,a),x1=Math.min(e,b);S.push([x0*PX,h-y*PX,x1*PX,h-y*PX,2*q*PX].map(v=>+v.toFixed(2)));for(let j=-R;j<=R;j++){const m=Math.floor(Math.sqrt(q*q-j*j));for(let i=x0-m;i<=x1+m;i++){const c=(y+j)*W+i;if(c>=0&&c<todo.length)todo[c]=0}}a=-1};
        for(let i=x;i<=e;i++){let hit=0;for(let j=-R;j<=R&&!hit;j++)hit=todo[(y+j)*W+i];if(!hit)continue;if(a>=0&&i-b>8*q)flush();if(a<0)a=i;b=i}flush();x=e}}
    return S});
  const f=path.join(root,d,'tracks.js'),s=fs.readFileSync(f,'utf8');fs.writeFileSync(f,s.replace(/\};\nif/,`,\n"clear":${JSON.stringify(out)}};\nif`));console.log('떨어진 동박 조각',r.loose.map(m=>m.size).join(', '),'지우는 선',out.map(x=>x.length).join(', '));
}
if(process.argv[1]&&path.resolve(process.argv[1])===import.meta.filename){const a=process.argv.slice(2);
  if(a[0]==='route'){const d=a[1].replace(/\/$/,''),split=()=>{const r=checkBoard(d,-.07),g=r.groups.filter(g=>r.NETS.GND.includes(g[0])).sort((a,b)=>b.length-a.length);return g.slice(1)};let link=[];
    for(let k=0;k<4;k++){route(d,link);const s=split();if(!s.length)break;console.log('떨어진 GND',s.map(g=>g.join('+')).join(', '));link.push(...s)}clearLoose(d)}
  else for(const d of a){for(const g of[0,.07]){const t=performance.now(),r=checkBoard(d,g),x=diffNets(Object.values(r.NETS),r.groups);console.log(x.length||r.err.length?'FAIL':'ok  ',`${d} 거버의 연결 = 연결 정보${g?', 신호 사이 0.14mm 이상':''} (${Math.round(performance.now()-t)}ms, 떨어진 동박 ${r.loose.map(m=>m.size)})`);[...x,...r.err].slice(0,20).forEach(l=>console.log(l));if(x.length||r.err.length)process.exitCode=1}}}
