// 얇은 하우징과 인쇄 기판의 화면: 하우징 선택, 기판 그림, 거버 내려받기, 두께 계산. 원본 값은 housing.js와 board.js에 있다.
const slimStart=pick=>{
const f=Housing.fmt,A=SLIM.at,esc=s=>String(s).replace(/"/g,'""');
// ── 하우징 선택 ── data-case가 붙은 부분을 바꿔 보여 준다. 얇은 쪽의 3D는 처음 고를 때 만든다
let made=false;const choose=k=>{document.querySelectorAll('[data-case]').forEach(e=>e.hidden=e.dataset.case!==k);document.querySelectorAll('[data-pickcase]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pickcase===k));
  if(k==='slim'&&!made){made=true;slim3d($('v3s'),pick);$('v3s').nextElementSibling.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));housingPage(HOUSING_SLIM,$('housing-slim'))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-pickcase]');if(!b)return;choose(b.dataset.pickcase);if(b.hash)return;const y=b.getBoundingClientRect().top;requestAnimationFrame(()=>scrollBy(0,b.getBoundingClientRect().top-y))});
choose('wide');
document.querySelectorAll('.dims').forEach(e=>e.textContent=`${f(SLIM.W)}×${f(SLIM.H)}×${f(SLIM.total)}mm`);
document.querySelectorAll('.thk').forEach(e=>e.textContent=f(SLIM.total)+'mm');$('lift2').textContent=f(A.keys[0]&&A.face-A.key.k-A.FL);$('screwgap').textContent=f(SLIM.rules.at(-1).v);
$('fast2').innerHTML=SLIM.fast.map(x=>`<li>${x.n} 길이 ${x.l}mm ${x.q}개</li>`).join('');

// ── 기판 ──
const B=BOARD,tracks=TRACK_LIST(TRACKS),pads=boardPads(NETS),vias=VIA_LIST(TRACKS),r2=v=>+v.toFixed(2),ink=side=>`<path d="${silk(side).lines.map(l=>'M'+l.map(p=>p.map(r2).join(' ')).join('L')).join('')}" fill="none" stroke="${side?'#ffd9a0':'#fffdf0'}" stroke-width=".18" stroke-linecap="round" stroke-linejoin="round"/>`;
$('pcb').setAttribute('viewBox',`-1 -1 ${B.w+2} ${B.h+2}`);
$('pcb').innerHTML=`<rect width="${B.w}" height="${B.h}" rx="${B.r}" fill="#175a39"/>${[1,0].map(l=>`<g data-l="c${l}" fill="none" stroke-linecap="round" stroke="${l?'#4f7fd6':'#4fc489'}">${tracks[l].map(t=>`<path data-net="${t.n}" d="M${t.s.slice(0,2).map(r2).join(' ')}L${t.s.slice(2).map(r2).join(' ')}" stroke-width="${t.w}"/>`).join('')}</g>`).join('')}
<g fill="#dfc06a">${pads.map(p=>`<circle data-net="${p.net||''}" cx="${r2(p.x)}" cy="${r2(p.y)}" r="${p.d/2}"/>`).join('')}${vias.map(v=>`<circle data-net="${v.n}" cx="${r2(v.x)}" cy="${r2(v.y)}" r="${B.via/2}"/>`).join('')}</g><g fill="#0c2e1d">${pads.map(p=>`<circle cx="${r2(p.x)}" cy="${r2(p.y)}" r="${p.h/2}"/>`).join('')}${B.holes.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${B.hole/2}"/>`).join('')}</g>
<g data-l="s0">${ink(0)}</g><g data-l="s1" style="display:none">${ink(1)}</g>${Object.keys(PLACE).map(r=>{const q=footOf(r),b=q.body||[q.round[0]-q.round[2],q.round[1]-q.round[2],2*q.round[2],2*q.round[2]];return`<rect data-ref="${r}" x="${r2(q.x+b[0])}" y="${r2(q.y+b[1])}" width="${r2(b[2])}" height="${r2(b[3])}" fill="transparent" tabindex="0" role="button" aria-label="${r}"/>`}).join('')}`;
document.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);$('pcb').querySelector(`[data-l=${b.dataset.pl}]`).style.display=on?'':'none'});
const NETN={GND:'GND (동박면)',V33:'3.3V',V5:'D1을 지난 약 6V',BAT:'건전지 +에서 스위치',VSW:'스위치에서 D1',SDA:'화면 SDA',SCL:'화면 SCL',LEFT:'왼쪽 버튼',RIGHT:'오른쪽 버튼',BTNB:'B 버튼',BTNA:'A 버튼',TONE:'소리 신호',BUZ:'R1에서 부저'};
$('pnet').innerHTML='<option value="">선택하지 않음</option>'+Object.entries(NETN).map(([n,t])=>`<option value="${n}">${t}</option>`).join('');
$('pnet').onchange=()=>{const n=$('pnet').value;$('pcb').querySelectorAll('.hot').forEach(e=>e.classList.remove('hot'));$('pnt').textContent=n?NETS[n].map(p=>p.replace('.',' ')).join(', '):'';if(n)$('pcb').querySelectorAll(`[data-net="${n}"]`).forEach(e=>e.classList.add('hot'))};
{const h=e=>{const g=e.target.closest('[data-ref]');if(g){e.preventDefault();pick(g.dataset.ref)}};$('pcb').addEventListener('click',h);$('pcb').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')h(e)})}
$('psize').textContent=`${f(B.w)}×${f(B.h)}mm`;$('psig').textContent=`${f(B.sig)}mm, ${f(B.clr)}mm`;$('pvia').textContent=`${f(B.viaHole)}mm`;
// 압축하지 않은 ZIP. cpu4/page.js의 방법과 같다
const zip=files=>{const T=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n}),enc=new TextEncoder,out=[],dir=[];let pos=0;const u=(v,n)=>[...Array(n).keys()].map(i=>v>>>8*i&255);
  for(const[name,s]of Object.entries(files)){const d=enc.encode(s),n=enc.encode(name);let c=~0;for(const b of d)c=T[(c^b)&255]^c>>>8;c=~c>>>0;const h=[...u(20,2),0,0,0,0,...u(0,2),...u(0x5C21,2),...u(c,4),...u(d.length,4),...u(d.length,4),...u(n.length,2),0,0];
    dir.push(new Uint8Array([80,75,1,2,20,0,...h,0,0,0,0,0,0,...u(0,4),...u(pos,4),...n]));out.push(new Uint8Array([80,75,3,4,...h,...n]),d);pos+=30+n.length+d.length}
  const size=dir.reduce((s,d)=>s+d.length,0);return new Blob([...out,...dir,new Uint8Array([80,75,5,6,0,0,0,0,...u(dir.length,2),...u(dir.length,2),...u(size,4),...u(pos,4),0,0])],{type:'application/zip'})};
const save=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
$('gbr').onclick=()=>save(zip(gerbers(NETS,TRACKS)),'game-console-gerber.zip');
$('bom').onclick=()=>save(new Blob(['\ufeff'+[['Ref','Side','Part','Spec'],...Object.keys(PLACE).map(r=>{const p=PARTS.find(p=>p.ref===r);return[r,PLACE[r][3]?'Back':'Front',p.n,r==='SW5'?'E-Switch EG1218':p.s]})].map(r=>r.map(v=>`"${esc(v)}"`).join(',')).join('\r\n')],{type:'text/csv'}),'game-console-bom.csv');

// ── 두께 계산 ── 앞판에서 뒤로 쌓이는 부품을 더한다. 회로와 건전지가 나란하면 두 합 가운데 큰 쪽이 두께다
const S=SLIM.stack,C=SLIM.stack2,cap=CASE,kit=CASE.at,row=(n,v,k)=>[n,v,k],need=C.filter(x=>x[2]!=='gap'),wide=[row('앞판',cap.t),row('버튼 틀과 기판',kit.back),row('점퍼선 커넥터와 구부릴 공간',Housing.DUP),row('ESP32 보드와 받침대',10.2),row('틈',cap.D-cap.w-10.2-Housing.DUP-kit.back,'gap'),row('뒤판',cap.w)];
const SMALL=4,CIRCUIT={jump:wide,perf:need,pcb:need,mini:need.map(x=>x[2]==='mcu'?row('소형 ESP32 보드',SMALL):x)};
const st={c:'pcb',l:'side'};window.slimProbe={st,sum:L=>L.reduce((s,x)=>s+x[1],0),CIRCUIT,S};
const draw=()=>{const c=CIRCUIT[st.c],sum=slimProbe.sum,over=st.l==='over',a=over?[...c.slice(0,-1),['틈',.6,'gap'],...S.slice(3)]:c,rows=over?[[a,'기판 뒤에 건전지를 겹침']]:[[S,'화면과 건전지가 있는 위쪽'],[a,'버튼과 ESP32가 있는 아래쪽']],T=Math.max(...rows.map(r=>sum(r[0]))),K=500/Math.max(56,T),col=['#8fb4e8','#ffd21f','#8fd3a8','#f2a48f','#cbb7ea','#e4dfcc','#7fc9d6','#d9a066','#b9c46a','#f3c1d6'];
  let s='',y=14;for(const[L,t]of rows){s+=`<text x="20" y="${y+14}" font-size="16" font-weight="700" fill="var(--ink)">${t}: ${sum(L).toFixed(1)}mm</text>`;let x=20;L.forEach(([n,v,k],i)=>{const w=v*K;s+=`<rect x="${x.toFixed(1)}" y="${y+38}" width="${w.toFixed(1)}" height="44" fill="${k==='gap'?'none':col[i]}" stroke="var(--ink)" stroke-width="1.5"/>`+(w>19?`<text x="${(x+w/2).toFixed(1)}" y="${y+66}" text-anchor="middle" font-size="14" fill="${k==='gap'?'var(--ink)':'#17160f'}">${f(v)}</text>`:'');x+=w});
    L.forEach(([n,v,k],i)=>{const cx=20+(i%2)*270,cy=y+106+Math.floor(i/2)*22;s+=`<rect x="${cx}" y="${cy-11}" width="12" height="12" fill="${k==='gap'?'none':col[i]}" stroke="var(--ink)"/><text x="${cx+19}" y="${cy}" font-size="14.5" fill="var(--ink)">${n} ${f(v)}</text>`});s+=`<path d="M${20+30*K} ${y+24}V${y+89}" stroke="var(--red)" stroke-width="2" stroke-dasharray="6 5"/><text x="${26+30*K}" y="${y+33}" font-size="14" fill="var(--red)">30mm</text>`;y+=120+Math.ceil(L.length/2)*22}
  $('tv').setAttribute('viewBox',`0 0 560 ${y-14}`);$('tv').innerHTML=s;
  document.querySelectorAll('#tC [data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===st.c));document.querySelectorAll('#tL [data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===st.l));
  $('tbig').textContent=`필요한 두께 ${T.toFixed(1)}mm`;const by=over?'기판과 건전지를 합한 값이 두께를 정합니다.':sum(S)>=sum(c)?`건전지가 있는 쪽이 ${(sum(S)-sum(c)).toFixed(1)}mm 더 두꺼워 두께를 정합니다. 회로를 더 얇게 만들어도 전체 두께는 줄지 않습니다.`:`회로가 있는 쪽이 ${(sum(c)-sum(S)).toFixed(1)}mm 더 두꺼워 두께를 정합니다.`;$('tdet').textContent=by};
$('tC').onclick=e=>{const k=e.target.dataset.c;if(k){st.c=k;draw()}};$('tL').onclick=e=>{const k=e.target.dataset.t;if(k){st.l=k;draw()}};draw();
$('hand').textContent=Object.values(NETS).reduce((s,n)=>s+n.length-1,0)-6;
};
