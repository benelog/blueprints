// 치수가 있는 2D 도면. 좌표는 mm이고 y는 아래로 늘어난다. 그림은 실제 치수에서 만들어 3D 모형과 값이 같다.
//   const s=sheet({w:120,h:80,k:3});s.rect(0,0,100,50);s.dimH(0,100,60);el.innerHTML=s.svg('앞판')
function sheet({w,h,x=0,y=0,k=3}){
  const o=[],X=v=>((v-x)*k).toFixed(1),Y=v=>((v-y)*k).toFixed(1),n=v=>String(+(+v).toFixed(2)),col={o:'var(--ink)',d:'var(--blue)',c:'var(--red)'};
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
    part:(ref,f)=>{o.push(`<g data-ref="${ref}" tabindex="0" role="button" aria-label="${ref}">`);f(A);o.push('</g>');return A},
    svg:(label,cls='')=>`<svg class="${cls}" viewBox="0 0 ${w*k} ${h*k}" data-mm="${w} ${h}" style="min-width:${Math.min(w*k,Math.max(320,w*k*.7)).toFixed(0)}px" role="group" aria-label="${label}">${o.join('')}</svg>`};
  return A;
}
// 부품 도면 카드. list는 [{ref,name,mat,q,note,s:sheet,print:1}]. print가 있으면 실제 크기로 인쇄할 수 있다
function drawSheets(el,list){
  el.classList.add('sheets');el.innerHTML=list.map((d,i)=>`<figure class="sheet${d.wide?' wide':''}"><div class="scroll" tabindex="0">${d.s.svg(d.name+' 도면')}</div><figcaption><b>${d.name}</b><span>${d.mat}${d.q>1?`, ${d.q}개`:''}</span>${d.note?`<p class="note">${d.note}</p>`:''}${d.print?`<button data-i="${i}">1:1로 인쇄</button>`:''}</figcaption></figure>`).join('');
  el.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const v=b.closest('.sheet').querySelector('svg').cloneNode(true),[w,h]=v.dataset.mm.split(' ');v.style.cssText=`width:${w}mm;height:${h}mm;min-width:0`;
    const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.append(f);const D=f.contentDocument;D.open();D.write(`<!DOCTYPE html><style>@page{margin:8mm}:root{--ink:#000;--blue:#1550a8;--red:#c8201c;--board:#fff;--sign:#ffd21f;--onsign:#000}body{margin:0;font-family:sans-serif}</style>${v.outerHTML}<p>${list[b.dataset.i].name}. 배율 100%로 인쇄한 뒤 아래 선이 50mm인지 자로 확인하세요.</p><svg style="width:50mm;height:4mm" viewBox="0 0 50 4"><path d="M.2 0v4M49.8 0v4M0 2h50" stroke="#000" stroke-width=".3"/></svg>`);D.close();setTimeout(()=>{f.contentWindow.print();setTimeout(()=>f.remove(),60000)},300)});
}
// 2D 그림에 쓰는 기어 윤곽. 중심이 원점인 SVG path의 d
const gearPath=(m,z,k=1)=>'M'+gearPoints(m,z).map(([x,y])=>(x*k).toFixed(2)+' '+(-y*k).toFixed(2)).join('L')+'z';
