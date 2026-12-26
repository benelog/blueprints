// 치수가 있는 2D 도면. 좌표는 mm이고 y는 아래로 늘어난다. 그림은 실제 치수에서 만들어 3D 모형과 값이 같다.
//   const s=sheet({w:120,h:80,k:3});s.rect(0,0,100,50);s.dimH(0,100,60);el.innerHTML=s.svg('앞판')
function sheet({w,h,x=0,y=0,k=3}){
  const o=[],cuts=[],X=v=>((v-x)*k).toFixed(1),Y=v=>((v-y)*k).toFixed(1),n=v=>String(+(+v).toFixed(2)),col={o:'var(--ink)',d:'var(--blue)',c:'var(--red)'};
  const L=(p,c=col.o,sw=2,da='')=>o.push(`<path d="${p}" fill="none" stroke="${c}" stroke-width="${sw}"${da?` stroke-dasharray="${da}"`:''} stroke-linejoin="round"/>`);
  const T=(a,b,s,{c=col.o,an='middle',z=14,rot=0,w=400}={})=>o.push(`<text x="${a}" y="${b}" text-anchor="${an}" font-size="${z}" font-weight="${w}" fill="${c}"${rot?` transform="rotate(${rot} ${a} ${b})"`:''} style="paint-order:stroke" stroke="var(--board)" stroke-width="4">${s}</text>`);
  const arrow=(a,b,dx,dy)=>o.push(`<path d="M${a} ${b}l${(-dx*9-dy*3.2).toFixed(1)} ${(-dy*9+dx*3.2).toFixed(1)}L${(+a-dx*9+dy*3.2).toFixed(1)} ${(+b-dy*9-dx*3.2).toFixed(1)}z" fill="${col.d}"/>`);
  const A={
    // 외형선. fill을 주면 색을 채운다
    raw:s=>(o.push(s),A),
    rect:(a,b,c,d,r=0,fill='none')=>(o.push(`<rect x="${X(a)}" y="${Y(b)}" width="${(c*k).toFixed(1)}" height="${(d*k).toFixed(1)}" rx="${r*k}" fill="${fill}" stroke="${col.o}" stroke-width="2"/>`),A),
    circle:(a,b,r,fill='none')=>(o.push(`<circle cx="${X(a)}" cy="${Y(b)}" r="${(r*k).toFixed(1)}" fill="${fill}" stroke="${col.o}" stroke-width="2"/>`),A),
    poly:(p,close=true,fill='none')=>(o.push(`<path d="M${p.map(([a,b])=>X(a)+' '+Y(b)).join('L')}${close?'z':''}" fill="${fill}" stroke="${col.o}" stroke-width="2" stroke-linejoin="round"/>`),A),
    line:(a,b,c,d)=>(L(`M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}`),A),
    hidden:(a,b,c,d)=>(L(`M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}`,col.o,1.4,'7 5'),A), // 숨은선
    center:(a,b,c,d)=>(L(`M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}`,col.c,1.1,'14 4 3 4'),A), // 중심선
    cross:(a,b,r)=>A.center(a-r,b,a+r,b).center(a,b-r,a,b+r),
    pitch:(a,b,r)=>(o.push(`<circle cx="${X(a)}" cy="${Y(b)}" r="${(r*k).toFixed(1)}" fill="none" stroke="${col.c}" stroke-width="1.1" stroke-dasharray="14 4 3 4"/>`),A), // 피치원
    // 치수선. at은 치수선의 위치, from은 치수 보조선이 시작하는 위치
    dimH:(a,b,at,from=at,s)=>{const p=+X(Math.min(a,b)),q=+X(Math.max(a,b)),v=+Y(at),small=q-p<34;L(`M${p} ${Y(from)}V${v+(at>=from?5:-5)}M${q} ${Y(from)}V${v+(at>=from?5:-5)}`,col.d,1);L(small?`M${p-16} ${v}H${q+16}`:`M${p} ${v}H${q}`,col.d,1.2);arrow(p,v,small?1:-1,0);arrow(q,v,small?-1:1,0);small?T(q+20,v+5,s||n(Math.abs(b-a)),{c:col.d,an:'start'}):T((p+q)/2,v-5,s||n(Math.abs(b-a)),{c:col.d});return A},
    dimV:(a,b,at,from=at,s)=>{const p=+Y(Math.min(a,b)),q=+Y(Math.max(a,b)),v=+X(at),small=q-p<34;L(`M${X(from)} ${p}H${v+(at>=from?5:-5)}M${X(from)} ${q}H${v+(at>=from?5:-5)}`,col.d,1);L(small?`M${v} ${p-16}V${q+16}`:`M${v} ${p}V${q}`,col.d,1.2);arrow(v,p,0,small?1:-1);arrow(v,q,0,small?-1:1);small?T(v,q+30,s||n(Math.abs(b-a)),{c:col.d}):T(v-5,(p+q)/2,s||n(Math.abs(b-a)),{c:col.d,rot:-90});return A},
    // 지시선. 원의 지름은 dia(중심, 반지름, 글자 위치)
    leader:(a,b,c,d,s)=>{const p=+X(a),q=+Y(b),u=+X(c),v=+Y(d),l=Math.hypot(p-u,q-v)||1,r=u>=p;L(`M${p} ${q}L${u} ${v}h${r?8:-8}`,col.d,1.2);arrow(p,q,(p-u)/l,(q-v)/l);T(u+(r?12:-12),v+5,s,{c:col.d,an:r?'start':'end'});return A},
    dia:(a,b,r,c,d,s)=>{const t=Math.atan2(d-b,c-a);return A.leader(a+Math.cos(t)*r,b+Math.sin(t)*r,c,d,s||'Ø'+n(r*2))},
    text:(a,b,s,opt)=>(T(+X(a),+Y(b),s,opt),A),
    // 조립도의 부품 기호. (a,b)를 가리키고 (c,d)에 PARTS의 ref를 표시한다. 누르면 그 부품을 고른다
    balloon:(a,b,c,d,ref,s=ref)=>{L(`M${X(a)} ${Y(b)}L${X(c)} ${Y(d)}`,col.o,1.2);o.push(`<circle cx="${X(a)}" cy="${Y(b)}" r="3" fill="${col.o}"/><g data-ref="${ref}" tabindex="0" role="button" aria-label="부품 ${s}"><circle cx="${X(c)}" cy="${Y(d)}" r="17" fill="var(--sign)" stroke="${col.o}" stroke-width="1.6"/><text x="${X(c)}" y="${(+Y(d)+5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--onsign)">${s}</text></g>`);return A},
    // 절단할 부품. f의 외형선을 도면에 그리면서 DXF로 내보낼 윤곽으로 기록한다. f에는 rect, circle, poly만 쓴다. draw가 false이면 기록만 한다
    //   s.cut('SP',2,c=>c.poly(outline).circle(0,0,4))   'SP'는 부품 기호, 2는 수량. 수량을 생략하면 앞의 글자만 표기한다
    cut:(ref,q,f,draw=true)=>{cuts.push({label:q?`${ref} x${q}`:ref,loops:cutLoops(f)});if(draw)f(A);return A},cuts,
    part:(ref,f)=>{o.push(`<g data-ref="${ref}" tabindex="0" role="button" aria-label="${ref}">`);f(A);o.push('</g>');return A},
    svg:(label,cls='')=>`<svg class="${cls}" viewBox="0 0 ${w*k} ${h*k}" data-mm="${w} ${h}" style="min-width:${Math.min(w*k,Math.max(320,w*k*.7)).toFixed(0)}px" role="group" aria-label="${label}">${o.join('')}</svg>`};
  return A;
}
// ── DXF ── R12 형식, 단위 mm, y는 위쪽. shapes는 {k:'c',x,y,d}, {k:'r',x,y,w,h,r}(가운데 기준), {k:'p',p:[[x,y],…]}이고 l이 레이어다
// 원은 CIRCLE, 모서리가 둥근 사각형은 원호를 포함한 닫힌 POLYLINE이다. 반지름이 폭의 절반인 긴 구멍에서는 길이가 0인 직선을 뺀다. notes는 [x, y, 글자(ASCII)]. 하우징(housing.js)도 이 함수를 쓴다
const DXF_TEXT=3.5;
function dxfText({lo=[0,0],hi,shapes,notes=[]}){const L=[],g=(...a)=>{for(let i=0;i<a.length;i+=2)L.push(a[i],typeof a[i+1]==='number'&&a[i]>=10&&a[i]<60?a[i+1].toFixed(4):a[i+1])},B=Math.tan(Math.PI/8),layer=(n,c)=>g(0,'LAYER',2,n,70,0,62,c,6,'CONTINUOUS');
  g(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1009',9,'$INSUNITS',70,4,9,'$MEASUREMENT',70,1,9,'$EXTMIN',10,lo[0],20,lo[1],30,0,9,'$EXTMAX',10,hi[0],20,hi[1],30,0,0,'ENDSEC',0,'SECTION',2,'TABLES',0,'TABLE',2,'LAYER',70,notes.length?3:2);
  layer('OUTLINE',5);layer('HOLES',1);if(notes.length)layer('NOTES',8);g(0,'ENDTAB',0,'ENDSEC',0,'SECTION',2,'ENTITIES');
  for(const{k,l,x,y,d,w,h,r:q,p}of shapes){if(k==='c'){g(0,'CIRCLE',8,l,10,x,20,y,30,0,40,d/2);continue}
    const a=w/2,b=h/2,r=Math.min(q||0,a,b),V=k==='p'?p:(r?[[-a+r,-b,0],[a-r,-b,B],[a,-b+r,0],[a,b-r,B],[a-r,b,0],[-a+r,b,B],[-a,b-r,0],[-a,-b+r,B]].filter(([u,v,c],i,A)=>c||Math.hypot(u-A[i+1][0],v-A[i+1][1])>.002):[[-a,-b],[a,-b],[a,b],[-a,b]]).map(([u,v,c])=>[x+u,y+v,c]);
    g(0,'POLYLINE',8,l,66,1,70,1,10,0,20,0,30,0);for(const[u,v,c=0]of V)g(0,'VERTEX',8,l,10,u,20,v,30,0,42,c);g(0,'SEQEND',8,l)}
  for(const[x,y,s]of notes)g(0,'TEXT',8,'NOTES',10,x,20,y,30,0,40,DXF_TEXT,1,s);
  g(0,'ENDSEC',0,'EOF');return L.join('\r\n')+'\r\n'}
// 도면에 그리는 방법과 같은 rect, circle, poly를 받아 윤곽을 기록한다. 도면의 y는 아래로 늘어나므로 부호를 바꾸고, 겹친 점은 하나로 줄인다
function cutLoops(f){const l=[],n=v=>Math.round(v*1e4)/1e4+0,C={
  rect:(a,b,w,h,r=0)=>(l.push({k:'r',x:n(a+w/2),y:n(-b-h/2),w,h,r}),C),circle:(a,b,r)=>(l.push({k:'c',x:n(a),y:n(-b),d:n(2*r)}),C),
  poly:p=>{const q=p.map(([a,b])=>[n(a),n(-b)]);l.push({k:'p',p:q.filter((a,i)=>{const b=q[(i+1)%q.length];return Math.hypot(a[0]-b[0],a[1]-b[1])>.002})});return C}};
  f(C);return l}
// 윤곽을 따라가는 점. 상자의 크기를 구하고 다른 윤곽의 안쪽인지 판정한다
const loopPoints=({k,x,y,w,h,d,p})=>k==='p'?p:k==='c'?Array.from({length:72},(_,i)=>[x+d/2*Math.cos(i*Math.PI/36),y+d/2*Math.sin(i*Math.PI/36)]):[[x-w/2,y],[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
const inLoop=(P,[x,y])=>P.reduce((s,[a,b],i)=>{const[c,d]=P[(i+1)%P.length];return(b>y)!==(d>y)&&x<a+(y-b)/(d-b)*(c-a)?!s:s},false);
// sheet의 cut으로 기록한 부품을 한 파일에 배치한다. 다른 윤곽 안에 있는 윤곽은 구멍이다. 첫 부품의 왼쪽 아래가 원점이고 기호와 수량을 부품 아래에 쓴다
function dxfOf(cuts){const GAP=10,LOW=DXF_TEXT+2,shapes=[],notes=[],hi=[0,0];let x=0,y=0;
  const L=cuts.map(({label,loops})=>{const P=loops.map(loopPoints),A=P.flat(),m=[0,1].map(i=>Math.min(...A.map(p=>p[i]))),M=[0,1].map(i=>Math.max(...A.map(p=>p[i])));return{label,m,w:M[0]-m[0],h:M[1]-m[1],loops:loops.map((q,i)=>({...q,l:P.filter((o,j)=>j!==i&&inLoop(o,P[i][0])).length%2?'HOLES':'OUTLINE'}))}}),wide=Math.max(300,...L.map(p=>p.w));
  for(const{label,m,w,h,loops}of L){const text=label.length*DXF_TEXT;if(x&&x+w>wide){x=0;y=hi[1]+GAP+LOW}
    const a=x-m[0],b=y-m[1];for(const q of loops)shapes.push(q.k==='p'?{...q,p:q.p.map(([u,v])=>[u+a,v+b])}:{...q,x:q.x+a,y:q.y+b});
    notes.push([x,y-LOW,label]);hi[0]=Math.max(hi[0],x+w,x+text);hi[1]=Math.max(hi[1],y+h);x+=Math.max(w,text)+GAP}
  return dxfText({lo:[0,-LOW],hi,shapes,notes})}
// 만든 파일을 내려받는다
function saveFile(data,type,name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(data,{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
// 실제 크기(1:1)의 PDF를 만들어 내려받는다. 브라우저의 인쇄 기능은 휴대전화에서 배율이 달라지므로(iOS Safari 약 107%, Android Chrome은 용지에 맞춰 축소) 쓰지 않는다.
// 종이는 A4, 넘치면 A3이고 PDF에 실제 크기로 인쇄하라는 설정을 넣는다. svg에는 mm 크기인 data-mm이 있어야 한다
async function sheetPdf(svg,name,file){
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'),[w,h]=svg.dataset.mm.split(' ').map(Number),foot=15;
  const [W,H]=[[210,297],[297,210],[297,420],[420,297]].find(([a,b])=>w<=a-2&&h+foot<=b-6)||[w+16,h+foot+16],x=(W-w)/2,y=Math.min(10,(H-h-foot)/2),v=svg.cloneNode(true);
  v.removeAttribute('style');v.removeAttribute('class');for(const[k,a]of Object.entries({x,y,width:w,height:h}))v.setAttribute(k,a);
  const tx=Math.max(10,Math.min(x+2,W-175)),ty=y+h+5,dpi=Math.min(300,Math.sqrt(15e6/(W*H))*25.4),pw=Math.round(W/25.4*dpi),ph=Math.round(H/25.4*dpi);
  const page=`<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${W} ${H}"><style>:root{color-scheme:light;--ink:#000;--blue:#1550a8;--red:#c8201c;--board:#fff;--panel:#fff;--bg:#fff;--line:#d5d5d5;--sign:#ffd21f;--onsign:#000}text{font-family:sans-serif}</style><rect width="${W}" height="${H}" fill="#fff"/>${new XMLSerializer().serializeToString(v).replace(/light-dark\(([^(),]+),[^()]+\)/g,'$1')}<text x="${tx}" y="${ty}" font-size="3.2">${esc(name)}. 단위 mm. ${W*H===62370?'A4 용지에 ':W*H===124740?'A3 용지에 ':''}실제 크기(배율 100%)로 인쇄하고 아래 선이 50mm인지 자로 확인합니다.</text><path d="M${tx} ${ty+3}v4M${tx+50} ${ty+3}v4M${tx} ${ty+5}h50" stroke="#000" stroke-width=".25" fill="none"/></svg>`;
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(page);await img.decode();
  const c=document.createElement('canvas');c.width=pw;c.height=ph;c.getContext('2d').drawImage(img,0,0,pw,ph);const jpg=new Uint8Array(await(await new Promise(r=>c.toBlob(r,'image/jpeg',.92))).arrayBuffer());
  const pt=q=>(q/25.4*72).toFixed(3),draw=`q ${pt(W)} 0 0 ${pt(H)} 0 0 cm /I Do Q`,out=[],at=[];let n=0;const put=d=>{const b=typeof d==='string'?new TextEncoder().encode(d):d;out.push(b);n+=b.length},obj=(k,...d)=>{at[k]=n;put(k+' 0 obj\n');d.forEach(put);put('\nendobj\n')};
  put('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');obj(3,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${pt(W)} ${pt(H)}]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>`);
  obj(4,`<</Length ${draw.length}>>stream\n${draw}\nendstream`);obj(5,`<</Type/XObject/Subtype/Image/Width ${pw}/Height ${ph}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>stream\n`,jpg,'\nendstream');
  const xref=n;put(`xref\n0 6\n0000000000 65535 f \n${at.slice(1).map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`);
  saveFile(out,'application/pdf',file+'.pdf');
}
// 1:1 PDF 단추. 만드는 동안 다시 누를 수 없게 하고 실패를 알린다
async function sheetPdfButton(b,svg,name,file){const t=b.textContent;b.disabled=true;b.textContent='만드는 중';try{await sheetPdf(svg,name,file);b.textContent=t}catch(e){console.warn(e);b.textContent='만들지 못했습니다';setTimeout(()=>b.textContent=t,3000)}b.disabled=false}
// 부품 도면 카드. list는 [{ref,name,mat,q,note,s:sheet,print:1}]. print가 있으면 실제 크기의 PDF를, sheet에 cut으로 기록한 부품이 있으면 DXF를 내려받을 수 있다
function drawSheets(el,list){
  const file=i=>location.pathname.split('/').at(-2)+'-'+(+i+1);
  el.classList.add('sheets');el.innerHTML=list.map((d,i)=>{const c=d.s.cuts;return`<figure class="sheet${d.wide?' wide':''}"><div class="scroll" tabindex="0">${d.s.svg(d.name+' 도면')}</div><figcaption><b>${d.name}</b><span>${d.mat}${d.q>1?`, ${d.q}개`:''}</span>${d.note?`<p class="note">${d.note}</p>`:''}${c.length?`<p class="note">DXF의 부품 기호와 수량: ${c.map(p=>p.label).join(', ')}</p>`:''}${d.print?`<button data-i="${i}">1:1 PDF</button>`:''}${c.length?`<button data-dxf="${i}">DXF</button>`:''}</figcaption></figure>`}).join('');
  if(list.some(d=>d.s.cuts.length))el.insertAdjacentHTML('afterend',`<p class="note">DXF는 레이저 절단용 파일입니다. 절단할 윤곽선만 1:1로 들어 있고 단위는 mm입니다. 바깥선은 OUTLINE, 구멍은 HOLES 레이어에 있습니다. NOTES 레이어의 글자는 부품 기호와 수량이므로 절단하지 않습니다. 절단 폭(kerf)은 보정하지 않았습니다.</p>`);
  el.addEventListener('click',e=>{const b=e.target.closest('button[data-i]'),x=e.target.closest('button[data-dxf]');if(b)sheetPdfButton(b,b.closest('.sheet').querySelector('svg'),list[b.dataset.i].name,file(b.dataset.i));if(x)saveFile([dxfOf(list[x.dataset.dxf].s.cuts)],'application/dxf',file(x.dataset.dxf)+'.dxf')});
}
// 2D 그림에 쓰는 기어 윤곽. 중심이 원점인 SVG path의 d
const gearPath=(m,z,k=1)=>'M'+gearPoints(m,z).map(([x,y])=>(x*k).toFixed(2)+' '+(-y*k).toFixed(2)).join('L')+'z';
