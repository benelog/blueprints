// 전자 기초의 "논리 게이트" 절. LOGIC의 계산은 tools/logic-check.mjs가 모든 경우를 점검한다. 게이트 기호는 assets/logic.js를 쓴다.
const LOGIC={
  // 진리표 t(비트 i가 입력 i의 출력)를 가장 적은 곱항의 합으로 줄인다. 곱항은 [쓰는 변수의 마스크, 그 값]이다
  simplify(t,n){const N=1<<n,on=i=>t>>i&1;let primes=[];
    for(let m=0;m<N;m++)for(let v=0;v<N;v++){if(v&~m)continue;let c=0,all=true;for(let i=0;i<N;i++)if((i&m)===v){if(!on(i)){all=false;break}c|=1<<i}if(all)primes.push([m,v,c])}
    primes=primes.filter(p=>!primes.some(q=>q!==p&&(q[2]&p[2])===p[2]));
    let best=null;const bits=x=>{let k=0;for(;x;x&=x-1)k++;return k},cost=a=>a.length*10+a.reduce((s,p)=>s+bits(p[0]),0);
    const go=(left,a)=>{if(best&&(a.length>best.length||(left&&a.length>=best.length)))return;if(!left){if(!best||cost(a)<cost(best))best=a;return}const low=left&-left;for(const p of primes)if(p[2]&low)go(left&~p[2],[...a,p])};
    go(t,[]);return best.map(([m,v])=>[m,v])},
  demorgan:(a,b)=>[GATE.nand([a,b]),GATE.or([GATE.not([a]),GATE.not([b])])],
  // PMOS는 입력이 0일 때, NMOS는 1일 때 이어진다
  cmosNand:(a,b)=>{const up=!a||!b,down=!!(a&&b);return up===down?null:up?1:0},
  nandXor:(a,b)=>{const g=(...x)=>GATE.nand(x),n=g(a,b),p=g(a,n),q=g(b,n);return{n,p,q,y:g(p,q)}},
  fullAdder:(a,b,c)=>{const x=LOGIC.nandXor(a,b),y=LOGIC.nandXor(x.y,c);return{x,y,s:y.y,co:GATE.nand([x.n,y.n])}},
  signed:(x,n)=>x>>(n-1)&1?x-2**n:x,negate:(x,n)=>(~x+1)&(2**n-1),
};
if(typeof document!=='undefined'&&document?.getElementById('logic')){
const RED='#d3271f',S=(d,v,w)=>`<path d="${d}" fill="none" stroke="${v?'var(--red)':'var(--ink)'}" stroke-width="${w||(v?4:2.4)}" stroke-linejoin="round"/>`,dot=(x,y,v)=>`<circle cx="${x}" cy="${y}" r="4.5" fill="${v?'var(--red)':'var(--ink)'}"/>`;
const T=(x,y,s,a='middle',z=16,c='--ink',w=400)=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="var(${c})">${s}</text>`;
const bit=(x,y,v,r=13)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${v?RED:'#fff'}" stroke="#17160f" stroke-width="1.6"/><text x="${x}" y="${y+6.5}" text-anchor="middle" font-size="18" font-weight="700" fill="${v?'#fff':'#17160f'}">${v}</text>`;
const inp=(k,x,y,v)=>`<g data-in="${k}" tabindex="0" role="button" aria-pressed="${!!v}" aria-label="입력 ${k}" style="cursor:pointer">${bit(x,y,v,17)}</g>`+T(x-26,y+6,k,'end',18,'--ink',700);
const gate=(t,x,y,v)=>gateShape(t,x,y)+(v===undefined?'':bit(x+(t==='not'?26:34),y,v,t==='not'?9:11.5).replace('font-size="18"',`font-size="${t==='not'?14:16}"`).replace(`y="${y+6.5}"`,`y="${y+(t==='not'?5:5.5)}"`));
// 그림 안의 입력을 누르거나 키보드로 바꾼다
const toggle=(el,st,draw)=>{const f=e=>{const k=e.target.closest('[data-in]')?.dataset.in;if(k===undefined)return false;st[k]^=1;draw();el.querySelector(`[data-in="${k}"]`)?.focus();return true};el.addEventListener('click',f);el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&f(e))e.preventDefault()})};
const modes=(id,f)=>{$(id).onclick=e=>{const m=e.target.dataset.m;if(m===undefined)return;$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===e.target));f(m)}};

// ── 게이트 여섯 가지 ──
{const NAME={not:['NOT','Y = A̅','입력을 뒤집습니다.'],and:['AND','Y = A·B','두 입력이 모두 1일 때만 1입니다.'],or:['OR','Y = A + B','하나라도 1이면 1입니다.'],nand:['NAND','Y = (A·B)̅','AND의 결과를 뒤집습니다. 이것 하나로 모든 게이트를 만들 수 있습니다.'],nor:['NOR','Y = (A + B)̅','OR의 결과를 뒤집습니다. 모두 0일 때만 1입니다.'],xor:['XOR','Y = A ⊕ B','두 입력이 다를 때만 1입니다. 덧셈의 한 자리와 같습니다.']};
 const st={A:1,B:0};let k='and';const el=$('lgG'),draw=()=>{const one=k==='not',y=GATE[k](one?[st.A]:[st.A,st.B]);
  el.innerHTML=(one?S('M97 110H214',st.A):S('M97 60H170V90H214',st.A)+S('M97 160H170V130H214',st.B))+`<g transform="translate(214 110) scale(2)">${gateShape(k,0,0)}</g>`+S('M366 110H440',y)+bit(462,110,y,22)+T(462,162,'Y',undefined,18,'--ink',700)+(one?inp('A',80,110,st.A):inp('A',80,60,st.A)+inp('B',80,160,st.B));
  $('lgF').textContent=NAME[k][1].replace('A̅','NOT A').replace('(A·B)̅','NOT (A·B)').replace('(A + B)̅','NOT (A + B)');$('lgD').textContent=NAME[k][2];
  $('lgT').innerHTML=`<thead><tr><th>A</th>${one?'':'<th>B</th>'}<th>Y</th></tr></thead><tbody>${(one?[[0],[1]]:[[0,0],[0,1],[1,0],[1,1]]).map(r=>`<tr class="${r.every((v,i)=>v===st['AB'[i]])?'now':''}">${r.map(v=>`<td>${v}</td>`).join('')}<td>${GATE[k](r)}</td></tr>`).join('')}</tbody>`};
 toggle(el,st,draw);modes('lgM',m=>{k=m;draw()});draw()}

// ── 드모르간 ──
{const st={A:1,B:0},el=$('dmG');let k='and';const draw=()=>{const a=st.A,b=st.B,na=1-a,nb=1-b,L=k==='and'?GATE.nand([a,b]):GATE.nor([a,b]),r=k==='and'?GATE.or([na,nb]):GATE.and([na,nb]);
  el.innerHTML=S('M77 60H250',a)+S('M250 60H330',a)+S('M77 130H110V80H330',b)+dot(130,60,a)+dot(110,130,b)+gate(k==='and'?'nand':'nor',330,70,L)+S('M406 70H470',L)+bit(490,70,L,17)
   +S('M130 60V190H170',a)+S('M110 130V240H170',b)+gate('not',170,190,na)+gate('not',170,240,nb)+S('M246 190H280V205H330',na)+S('M246 240H280V225H330',nb)+gate(k==='and'?'or':'and',330,215,r)+S('M406 215H470',r)+bit(490,215,r,17)+inp('A',60,60,a)+inp('B',60,130,b);
  $('dmF').textContent=k==='and'?'NOT (A·B) = (NOT A) + (NOT B)':'NOT (A + B) = (NOT A)·(NOT B)';$('dmD').textContent=`위와 아래의 출력이 모두 ${L?'1로':'0으로'} 같습니다. 네 가지 입력에서 확인해 보세요.`};
 toggle(el,st,draw);modes('dmM',m=>{k=m;draw()});draw()}

// ── 카르노 맵 ──
{const G=[0,1,3,2],el=$('kmG'),COL=['#d3271f','#1f6fd1','#2e9e5b','#e87511','#7a3fb0','#0e8a84','#8a5a2b','#c79a00'];
 const PRE={cy:[0,3,'전가산기의 자리올림'],s:[0,3,'전가산기의 합'],d1:[0,4,'주사위: 첫째 대각선'],b9:[0,4,'0~9 판별']};
 for(let i=0;i<8;i++){const n=(i>>2&1)+(i>>1&1)+(i&1);if(n>1)PRE.cy[0]|=1<<i;if(n&1)PRE.s[0]|=1<<i}for(let i=0;i<16;i++){if(i>=2&&i<=6)PRE.d1[0]|=1<<i;if(i<10)PRE.b9[0]|=1<<i}
 let t=PRE.cy[0],n=3;const term=([m,v],V)=>V.split('').map((c,i)=>{const b=1<<(V.length-1-i);return m&b?(v&b?c:c+'′'):''}).join('')||'1';
 const draw=()=>{const V=n===3?'ABC':'ABCD',R=n===3?2:4,at=(r,c)=>n===3?r<<2|G[c]:G[r]<<2|G[c],X=c=>120+c*88,Y=r=>56+r*52,g=LOGIC.simplify(t,n);
  let s=T(108,44,n===3?'BC':'CD','end',16,'--soft',700)+T(48,72,n===3?'A':'AB','middle',16,'--soft',700)+G.map((v,c)=>T(X(c)+44,44,v.toString(2).padStart(2,'0'))).join('');
  for(let r=0;r<R;r++){s+=T(106,Y(r)+32,n===3?r:G[r].toString(2).padStart(2,'0'),'end');for(let c=0;c<4;c++){const i=at(r,c),v=t>>i&1;s+=`<g data-c="${i}" tabindex="0" role="button" aria-pressed="${!!v}" aria-label="${V} = ${i.toString(2).padStart(n,'0')}" style="cursor:pointer"><rect x="${X(c)}" y="${Y(r)}" width="88" height="52" fill="${v?'var(--panel)':'var(--bg)'}" stroke="var(--line)" stroke-width="2"/>${T(X(c)+44,Y(r)+33,v,'middle',21,v?'--ink':'--soft',v?700:400)}</g>`}}
  // 묶음마다 칸 안에 색 테두리를 그린다. 가장자리를 넘어 이어지는 묶음은 양쪽에 나뉘어 보인다
  g.forEach(([m,v],k)=>{const p=5+k%4*4,inG=(r,c)=>r>=0&&r<R&&c>=0&&c<4&&(at(r,c)&m)===v;for(let r=0;r<R;r++)for(let c=0;c<4;c++)if(inG(r,c)){const a=X(c),b=Y(r),L=inG(r,c-1),Q=inG(r,c+1),U=inG(r-1,c),D=inG(r+1,c),x0=a+(L?0:p),x1=a+88-(Q?0:p),y0=b+(U?0:p),y1=b+52-(D?0:p);s+=`<path pointer-events="none" d="${L?'':`M${x0} ${y0}V${y1}`}${Q?'':`M${x1} ${y0}V${y1}`}${U?'':`M${x0} ${y0}H${x1}`}${D?'':`M${x0} ${y1}H${x1}`}" stroke="${COL[k]}" stroke-width="3.5" stroke-linecap="square" fill="none"/>`}});
  el.setAttribute('viewBox',`0 0 490 ${R*52+70}`);el.innerHTML=s;const ones=[...Array(1<<n).keys()].filter(i=>t>>i&1).length;
  $('kmF').innerHTML='Y = '+(t===0?'0':g.map((x,k)=>`<span style="border-bottom:4px solid ${COL[k]}">${term(x,V)}</span>`).join(' + '));$('kmD').textContent=t===0?'1인 칸이 없습니다. 칸을 눌러 1로 바꾸세요.':`1인 칸 ${ones}개를 그대로 쓰면 곱항이 ${ones}개입니다. 묶으면 ${g.length}개로 표현됩니다. ′는 NOT입니다.`};
 const f=e=>{const c=e.target.closest('[data-c]');if(!c)return false;t^=1<<+c.dataset.c;const k=c.dataset.c;draw();el.querySelector(`[data-c="${k}"]`).focus();return true};el.onclick=f;el.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&f(e))e.preventDefault()};
 $('kmP').innerHTML=Object.entries(PRE).map(([k,p])=>`<option value="${k}">${p[2]} (변수 ${p[1]}개)</option>`).join('');$('kmP').onchange=()=>{[t,n]=PRE[$('kmP').value];draw()};draw()}

// ── 트랜지스터에서 전가산기까지 ──
{const st={A:1,B:1,C:0},el=$('buG');let k='mos';const g=(x,y,v)=>gate('nand',x,y,v);
 // XOR 한 덩어리. 입력은 (x, y)와 (x, y+90), 출력은 (x+290, y+45)
 const xor=(x,y,a,b,r)=>S(`M${x} ${y}H${x+112}`,a)+S(`M${x+24} ${y}V${y+35}H${x+24}`,a)+dot(x+24,y,a)+S(`M${x} ${y+90}H${x+112}`,b)+S(`M${x+24} ${y+90}V${y+55}`,b)+dot(x+24,y+90,b)+g(x+24,y+45,r.n)+S(`M${x+100} ${y+45}V${y+20}H${x+112}`,r.n)+S(`M${x+100} ${y+45}V${y+70}H${x+112}`,r.n)+dot(x+100,y+45,r.n)+g(x+112,y+10,r.p)+g(x+112,y+80,r.q)+S(`M${x+188} ${y+10}H${x+200}V${y+35}H${x+212}`,r.p)+S(`M${x+188} ${y+80}H${x+200}V${y+55}H${x+212}`,r.q)+g(x+212,y+45,r.y);
 const draw=()=>{const{A:a,B:b,C:c}=st;let s='';
  if(k==='mos'){const y=LOGIC.cmosNand(a,b),fet=(x,Y,p,v,n)=>{const on=p?!v:v;return S(`M${x} ${Y-32}V${Y-16}M${x} ${Y+16}V${Y+32}`,0)+`<path d="M${x} ${Y-16}L${x+(on?0:18)} ${Y+(on?16:12)}" stroke="${on?'#2e9e5b':'var(--soft)'}" stroke-width="6" stroke-linecap="round"/>`+S(`M${x-34} ${Y}H${x-16}M${x-12} ${Y-14}V${Y+14}`,v)+(p?`<circle cx="${x-20}" cy="${Y}" r="4.5" fill="var(--board)" stroke="var(--ink)" stroke-width="2"/>`:'')+T(x+26,Y+5,(p?'P':'N')+n,'start',14,'--soft')};
   s=S('M190 34H330M190 34V38M330 34V38M260 34V20',0)+T(260,16,'5V','middle',14,'--red')+fet(190,70,1,a,'1')+fet(330,70,1,b,'2')+S('M190 102V120H330V102M260 120V136',y)+dot(260,120,y)+S('M260 120V128H450',y)+bit(470,128,y,17)+T(500,134,'Y','start',18,'--ink',700)+fet(260,168,0,a,'1')+fet(260,232,0,b,'2')+S('M260 264V274M246 274H274M251 280H269M256 286H264',0)
    +S('M77 70H156',a)+S('M120 70V168H226',a)+dot(120,70,a)+S('M77 232H226',b)+S('M140 232V204H300V70H296',b).replace('M140 232V204H300V70H296','M100 232V292H420V96H282V70H296')+dot(100,232,b)+inp('A',60,70,a)+inp('B',60,232,b)}
  else if(k==='xor'){const r=LOGIC.nandXor(a,b);s=S('M77 90H120',a)+S('M77 180H120',b)+xor(120,90,a,b,r)+S('M408 135H460',r.y)+bit(480,135,r.y,17)+T(480,176,'A ⊕ B')+inp('A',60,90,a)+inp('B',60,180,b)}
  else if(k==='half'){const r=LOGIC.nandXor(a,b),co=1-r.n;s=S('M77 60H120',a)+S('M77 150H120',b)+xor(120,60,a,b,r)+S('M408 105H460',r.y)+bit(480,105,r.y,17)+T(506,111,'합','start')+S('M220 105V160V230H240',r.n)+S('M240 220V240',r.n)+S('M240 220H250M240 240H250',r.n)+g(250,230,co)+S('M326 230H460',co)+bit(480,230,co,17)+T(506,236,'자리올림','start')+inp('A',60,60,a)+inp('B',60,150,b)}
  else{const r=LOGIC.fullAdder(a,b,c);s=S('M77 50H90',a)+S('M77 140H90',b)+xor(90,50,a,b,r.x)+S('M378 95H400',r.x.y)+xor(400,95,r.x.y,c,r.y)+S('M77 215H380V185H400',c)+S('M688 140H740',r.s)+bit(760,140,r.s,17)+T(786,146,'합','start')+S('M190 95V270H560',r.x.n)+S('M500 140V250H560',r.y.n)+g(560,260,r.co)+S('M636 260H740',r.co)+bit(760,260,r.co,17)+T(786,266,'자리올림','start')+inp('A',60,50,a)+inp('B',60,140,b)+inp('C',60,215,c)}
  el.setAttribute('viewBox',k==='full'?'0 0 870 300':'0 0 590 300');el.innerHTML=s;
  $('buF').textContent={mos:`Y = NOT (${a}·${b}) = ${LOGIC.cmosNand(a,b)}`,xor:`${a} ⊕ ${b} = ${a^b}`,half:`${a} + ${b} = ${a+b}`,full:`${a} + ${b} + ${c} = ${a+b+c}`}[k];
  $('buD').textContent={mos:a&&b?'N1과 N2가 모두 이어져 출력이 GND에 연결됩니다. P1과 P2는 끊깁니다.':'입력이 0인 쪽의 P가 이어져 출력이 5V에 연결됩니다. 아래쪽 직렬 경로는 끊깁니다.',xor:'NAND 네 개로 만든 XOR입니다. 첫 게이트의 출력을 두 입력과 다시 NAND합니다.',half:'XOR에 NAND 하나를 더합니다. 첫 NAND의 출력을 한 번 더 뒤집으면 A·B, 즉 자리올림입니다.',full:'반가산기 두 개를 이은 회로입니다. NAND 아홉 개로 만듭니다. C는 아랫자리의 자리올림입니다. 마지막 NAND가 두 자리올림을 OR합니다.'}[k]};
 toggle(el,st,draw);modes('buM',m=>{k=m;draw()});draw()}

// ── 래치와 플립플롭의 타이밍도 ──
{const N=16,el=$('tmG'),init=()=>({sr:[[1,1,0,1,1,1,1,1,1,0,0,1,1,1,1,1],[1,1,1,1,1,0,1,1,1,1,1,1,1,0,1,1]],d:[[0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1],[0,1,1,1,1,0,0,1,1,1,0,0,0,0,1,1]]});let W=init(),k='sr';
 const draw=()=>{const w=W[k],x=i=>64+i*30,q=[],p=[];let v=0,z=1,mark='';if(k==='sr')for(let i=0;i<N;i++){if(!w[0][i]&&!w[1][i]){v=1;z=1}else if(!w[0][i]){v=1;z=0}else if(!w[1][i]){v=0;z=1}else if(v&&z){z=0}q.push(v);p.push(z)}
   else for(let i=0;i<N;i++){if(i&&w[0][i]&&!w[0][i-1]){v=w[1][i-1];mark+=`<path d="M${x(i)} 14V${222}" stroke="var(--blue)" stroke-width="1.5" stroke-dasharray="5 5"/>`}q.push(v);p.push(1-v)}
  const rows=[[k==='sr'?'S̅':'CLK',w[0],0],[k==='sr'?'R̅':'D',w[1],1],['Q',q],['Q̅',p]];
  el.innerHTML=mark+rows.map(([n,a,e],r)=>{const y=20+r*54,H=v=>y+(v?4:32);let d=`M${x(0)} ${H(a[0])}`;a.forEach((v,i)=>d+=`V${H(v)}H${x(i+1)}`);return T(54,y+24,n,'end',17,'--ink',700)+`<path d="${d}" fill="none" stroke="${e===undefined?'var(--red)':'var(--ink)'}" stroke-width="3.5"/>`+(e===undefined?'':a.map((v,i)=>`<rect data-t="${e},${i}" x="${x(i)}" y="${y-6}" width="30" height="48" fill="transparent" style="cursor:pointer"/>`).join(''))}).join('')+`<path d="M58 125H548" stroke="var(--line)"/>`+T(546,238,'시간 →','end',14,'--soft');
  const bad=k==='sr'&&w[0].some((v,i)=>!v&&!w[1][i]);$('tmF').textContent=k==='sr'?'S̅ = 0이면 세트, R̅ = 0이면 리셋':'클록이 올라가는 순간의 D를 저장';$('tmD').textContent=k==='sr'?(bad?'S̅와 R̅가 함께 0인 구간에서는 Q와 Q̅가 모두 1입니다. 두 입력이 함께 1로 돌아오면 결과를 예측할 수 없어 쓰지 않는 조합입니다. 그림은 Q가 1로 남는 경우입니다.':'두 입력이 모두 1인 동안 Q는 이전 값을 유지합니다.'):'파란 점선이 저장하는 순간입니다. 점선 사이에서 D가 바뀌어도 Q는 바뀌지 않습니다. D가 점선에서 바뀌면 바뀌기 직전의 값을 저장하는 것으로 그렸습니다.'};
 el.onclick=e=>{const c=e.target.dataset.t;if(!c)return;const[r,i]=c.split(',').map(Number);W[k][r][i]^=1;draw()};modes('tmM',m=>{k=m;draw()});$('tmR').onclick=()=>{W=init();draw()};draw()}

// ── 전압 레벨 ──
{const F={hc:{n:'74HC',r:[2,6],t:[[2,1.5,.5],[4.5,3.15,1.35],[6,4.2,1.8]]},cd:{n:'CD4000',r:[3,18],t:[[3,2.1,.9],[5,3.5,1.5],[10,7,3],[15,11,4],[18,13.2,4.8]]}},el=$('vlG');
 const lin=(t,v,k)=>{for(let i=1;i<t.length;i++)if(v<=t[i][0]||i===t.length-1){const[a,b]=[t[i-1],t[i]];return a[k]+(b[k]-a[k])*(v-a[0])/(b[0]-a[0])}};
 const draw=()=>{const f=F[$('vlF').value],vc=$('vlV');vc.min=f.r[0];vc.max=f.r[1];const v=+vc.value,x=v*$('vlI').value/100,h=lin(f.t,v,1),l=lin(f.t,v,2),Y=u=>210-u/v*180,r=x>=h?1:x<=l?0:null;
  el.innerHTML=`<rect x="120" y="${Y(v)}" width="150" height="${Y(h)-Y(v)}" fill="${RED}"/><rect x="120" y="${Y(h)}" width="150" height="${Y(l)-Y(h)}" fill="var(--panel)" stroke="var(--line)"/><rect x="120" y="${Y(l)}" width="150" height="${Y(0)-Y(l)}" fill="#1550a8"/>`
   +`<text x="195" y="${(Y(v)+Y(h))/2+6}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">HIGH (1)</text>`+T(195,(Y(h)+Y(l))/2+6,'정해지지 않음','middle',16)+`<text x="195" y="${(Y(l)+Y(0))/2+6}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">LOW (0)</text>`
   +T(112,Y(v)+6,v.toFixed(1)+'V','end',15)+T(112,Y(h)+5,h.toFixed(2)+'V','end',15)+T(112,Y(l)+5,l.toFixed(2)+'V','end',15)+T(112,216,'0V','end',15)+`<path d="M280 ${Y(x)}l20 -11v22z" fill="var(--ink)"/>`+S(`M300 ${Y(x)}H360`,0)+T(368,Y(x)+6,x.toFixed(2)+'V 입력','start',17,'--ink',700);
  $('vlO').textContent=v.toFixed(1)+'V';$('vlR').textContent=r===null?'판정이 정해지지 않음':r?'HIGH로 판정':'LOW로 판정';$('vlD').textContent=r===null?'제품과 온도에 따라 0도 1도 될 수 있습니다. 이 구간의 전압이 계속 걸리면 IC의 전류도 늘어납니다.':`${f.n} 계열의 전원 범위는 ${f.r[0]}~${f.r[1]}V입니다. 판정 전압은 전원 전압에 거의 비례합니다.`};
 $('vlF').onchange=()=>{$('vlV').min=2;$('vlV').max=18;$('vlV').value=5;draw()};$('vlV').oninput=$('vlI').oninput=draw;draw()}

// ── 이진수와 2의 보수 ──
{const el=$('tcG'),N=8;let x=5;const draw=()=>{const bs=[...Array(N).keys()].map(i=>x>>(N-1-i)&1);
  el.innerHTML=bs.map((v,i)=>{const X=24+i*64,w=(i?1:-1)*2**(N-1-i);return`<g data-b="${N-1-i}" tabindex="0" role="button" aria-pressed="${!!v}" aria-label="${2**(N-1-i)}의 자리" style="cursor:pointer"><rect x="${X}" y="50" width="56" height="64" rx="6" fill="${v?RED:'var(--bg)'}" stroke="var(--ink)" stroke-width="2"/><text x="${X+28}" y="93" text-anchor="middle" font-size="30" font-weight="700" fill="${v?'#fff':'var(--ink)'}">${v}</text></g>`+T(X+28,38,2**(N-1-i),'middle',15,'--soft')+T(X+28,138,w<0?'−128':'+'+w,'middle',15,i?'--soft':'--red')}).join('')+T(24,16,'부호 없는 수의 자릿값','start',14,'--soft')+T(24,162,'2의 보수의 자릿값: 맨 왼쪽만 음수','start',14,'--soft');
  const s=LOGIC.signed(x,N),p=n=>[128,64,32,16,8,4,2,1].filter((_,i)=>bs[i]).map((v,i)=>v===128&&n?'−128':v).join(' + ')||'0';$('tcF').innerHTML=`부호 없는 수 ${x}<br>2의 보수로 읽으면 ${s<0?'−'+-s:s}`;$('tcD').textContent=`${p(0)} = ${x}, ${p(1)} = ${s<0?'−'+-s:s}`};
 const f=e=>{const b=e.target.closest('[data-b]');if(!b)return false;x^=1<<+b.dataset.b;draw();el.querySelector(`[data-b="${b.dataset.b}"]`).focus();return true};el.onclick=f;el.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&f(e))e.preventDefault()};
 $('tcI').onclick=()=>{x=~x&255;draw()};$('tcP').onclick=()=>{x=(x+1)&255;draw()};$('tcN').onclick=()=>{x=LOGIC.negate(x,N);draw()};draw()}
}
