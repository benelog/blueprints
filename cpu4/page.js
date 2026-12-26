// 제품 페이지의 화면: 첫 화면의 시뮬레이션, 기판 그림, 거버 내려받기, 계산기
const rows=n=>[...Array(n).keys()];
// ── 첫 화면 ── 연결 정보(NETS)를 그대로 돌리는 논리 시뮬레이션의 결과를 그린다
{
const M=simModel(NETS),sim=logicSim(M.parts,M.nets,{slow:SLOW}),el=$('live'),R4=[3,2,1,0];
const get=(p,n)=>rows(n).reduce((s,b)=>s+(sim.net(p+b)===1?2**b:0),0),state=()=>({a:get('A',4),b:get('B',4),out:get('O',4),pc:get('PC',4),c:sim.net('C'),ins:get('D',8)});
let rom=PROGRAMS[0].rom.slice(),inp=PROGRAMS[0].input,timer=0,count=0;
const tx=(x,y,s,a='start',z=16,w=400,c='#17160f')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
const leds=(id,x,y)=>R4.map((b,i)=>`<circle data-l="${id}${b}" cx="${x+i*22}" cy="${y}" r="8" stroke="#17160f" stroke-width="1.5"/>`).join('');
// 레지스터 상자. 왼쪽 끝이 x, 가운데 높이가 y
const box=(id,name,x,y,w=150)=>`<rect x="${x}" y="${y-22}" width="${w}" height="44" rx="6" fill="#fff" stroke="#17160f" stroke-width="2.5"/>${tx(x+10,y+6,name,'start',16,700)}${leds(id,x+66,y)}`;
const wire=(id,d)=>`<path data-w="${id}" d="${d}" fill="none" stroke="#8d8976" stroke-width="3"/>`;
el.innerHTML=`<g id="rom"></g>`
  +wire('ga','M556 120H600')+wire('gb','M556 180H600')+wire('gin','M556 240H600')+wire('g0','M556 300H600')
  +wire('im','M700 118V178')+wire('sel','M632 210H655')+wire('sum','M745 210H766V352H384')
  +wire('sa','M384 352V120H406')+wire('sb','M384 352V180H406')+wire('spc','M384 352V44H406')+wire('so','M384 352V400H406')+wire('cy','M700 242V278')
  +box('pc','PC',406,44)+box('a','A',406,120)+box('b','B',406,180)+box('o','OUT',406,400)
  +`<g id="insw"></g>${tx(546,306,'0','end',18,700)}`
  +`<path d="M600 92L632 116V304L600 328Z" fill="#fff" stroke="#17160f" stroke-width="2.5"/>${tx(616,216,'선택','middle',13)}`
  +`<rect x="655" y="178" width="90" height="64" rx="6" fill="#ffd21f" stroke="#17160f" stroke-width="2.5"/>${tx(700,218,'+','middle',30,700)}`
  +tx(700,82,'명령의 숫자','middle',14)+tx(700,108,'<tspan id="imv"></tspan>','middle',19,700)
  +`<rect x="666" y="278" width="68" height="40" rx="6" fill="#fff" stroke="#17160f" stroke-width="2.5"/>${tx(678,304,'C','start',16,700)}<circle data-l="c" cx="714" cy="298" r="8" stroke="#17160f" stroke-width="1.5"/>`
  +tx(584,38,'CLK','start',15,700)+`<circle data-l="k" cx="630" cy="33" r="8" stroke="#17160f" stroke-width="1.5"/>`+tx(576,406,'<tspan id="outv"></tspan>','start',22,700);
const romSvg=()=>{$('rom').innerHTML=tx(56,22,'D7','middle',12)+tx(56+7*24,22,'D0','middle',12)+rows(16).map(a=>{const y=44+a*25.5,d=decode(rom[a]);return`<rect data-row="${a}" x="4" y="${y-13}" width="364" height="25" rx="4" fill="none"/>${tx(32,y+5,a,'end',15,700)}`+rows(8).map(i=>{const b=7-i,v=rom[a]>>b&1;return`<g data-sw="${a}_${b}" role="switch" tabindex="0" aria-checked="${v===1}" aria-label="${a}번지 D${b}" style="cursor:pointer"><rect x="${46+i*24}" y="${y-11}" width="20" height="21" rx="3" fill="${v?'#d3271f':'#cfcab6'}" stroke="#17160f" stroke-width="1.2"/><rect x="${49+i*24}" y="${v?y-9:y-1}" width="14" height="9" rx="2" fill="#fff"/></g>`}).join('')+tx(252,y+5,d.text,'start',15)}).join('')};
const inSvg=()=>{$('insw').innerHTML=`<rect x="406" y="218" width="150" height="44" rx="6" fill="#fff" stroke="#17160f" stroke-width="2.5"/>${tx(416,246,'IN','start',16,700)}`+R4.map((b,i)=>{const v=inp>>b&1;return`<g data-in="${b}" role="switch" tabindex="0" aria-checked="${v===1}" aria-label="입력 IN${b}" style="cursor:pointer"><rect x="${462+i*22}" y="229" width="19" height="22" rx="3" fill="${v?'#d3271f':'#cfcab6'}" stroke="#17160f" stroke-width="1.2"/><rect x="${465+i*22}" y="${v?231:240}" width="13" height="9" rx="2" fill="#fff"/></g>`}).join('')};
const load=()=>{rom.forEach((v,a)=>rows(8).forEach(b=>sim.sw(`SWM${a}_${b}`,v>>b&1)));rows(4).forEach(b=>sim.sw('SWI'+b,inp>>b&1));sim.settle()};
const light=(id,v,c)=>el.querySelector(`[data-l="${id}"]`).setAttribute('fill',v?c:'#6d6a5c');
const show=()=>{const s=state(),d=decode(s.ins),taken=d.dst!=='PC'||d.op&1||!s.c;
  for(const[id,v,c]of[['pc',s.pc,'#ffb400'],['a',s.a,'#ff3b2f'],['b',s.b,'#ff3b2f'],['o',s.out,'#22b35e']])rows(4).forEach(b=>light(id+b,v>>b&1,c));light('c',s.c,'#ff3b2f');light('k',sim.net('CLK'),'#22b35e');
  $('imv').textContent=`${bin(d.im)} = ${d.im}`;$('outv').textContent='= '+s.out;
  const jump=d.dst==='PC',hot=new Set(['im','sum','cy',...(jump?[]:['sel',{A:'ga',B:'gb',IN:'gin',0:'g0'}[d.src]]),...(taken?[{A:'sa',B:'sb',OUT:'so',PC:'spc'}[d.dst]]:[])]);
  el.querySelectorAll('[data-w]').forEach(w=>{const h=hot.has(w.dataset.w);w.style.stroke=h?'#d3271f':'';w.style.strokeWidth=h?5:''});
  el.querySelectorAll('[data-row]').forEach(r=>r.setAttribute('fill',+r.dataset.row===s.pc?'#ffd21f':'none'));
  const src=jump?'0':{A:`A(${s.a})`,B:`B(${s.b})`,IN:`IN(${inp})`,0:'0'}[d.src],v={A:s.a,B:s.b,IN:inp,0:0}[jump?0:d.src]+d.im;
  $('now').textContent=`${s.pc}번지: ${d.text}`;
  $('next').textContent=jump?(taken?`다음 클록에 PC ← ${d.im}. ${d.im}번지로 이동합니다.`:`C가 1이라 이동하지 않습니다. 다음은 ${s.pc+1&15}번지입니다.`):`다음 클록에 ${d.dst} ← ${v>15?v-16:v} (${src} + ${d.im} = ${v}${v>15?', 16을 뺀 나머지 저장':''}), C ← ${v>15?1:0}`;
  $('clks').textContent=`클록 ${count}번`};
const clk=v=>{sim.force('OSCI',v?1:0).settle()}; // 인버터 두 개를 지나므로 발진기의 입력과 클록의 값이 같다
const tickOnce=()=>{clk(1);count++;clk(0);show()};
const reset=()=>{sim.sw('SW2',1).settle();sim.sw('SW2',0).settle();count=0;show()};
const stop=()=>{clearInterval(timer);timer=0;$('run').textContent='연속 실행';$('run').setAttribute('aria-pressed',false)};
const start=()=>{clearInterval(timer);timer=setInterval(tickOnce,1000/+$('hz').value);$('run').textContent='멈춤';$('run').setAttribute('aria-pressed',true)};
const redraw=()=>{romSvg();inSvg();load();show()};
sim.sw('SWA',1);clk(0);
$('prog').innerHTML=PROGRAMS.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')+'<option value="own">직접 입력</option>';
const pick=id=>{const p=PROGRAMS.find(p=>p.id===id);rom=p?p.rom.slice():Array(16).fill(0);if(p)inp=p.input;$('pd').textContent=p?p.d:'스위치를 누르거나 아래의 변환기에서 프로그램을 넣으세요.';redraw();reset()};
$('prog').onchange=()=>pick($('prog').value);
let held=false;const down=()=>{if(held)return;held=true;stop();const s=state();clk(1);count++;show();held=s},up=()=>{if(!held)return;held=false;clk(0);show()};
$('step').onpointerdown=down;$('step').onpointerup=$('step').onpointerleave=$('step').onblur=up;$('step').onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();down()}};$('step').onkeyup=e=>{if(e.key===' '||e.key==='Enter')up()};
$('run').onclick=()=>timer?stop():start();$('reset').onclick=reset;$('hz').oninput=()=>{$('hzv').textContent=$('hz').value+'Hz';if(timer)start()};
const flip=e=>{const g=e.target.closest('[data-sw],[data-in]');if(!g)return;e.preventDefault();const k=g.dataset.sw?`[data-sw="${g.dataset.sw}"]`:`[data-in="${g.dataset.in}"]`;
  if(g.dataset.sw){const[a,b]=g.dataset.sw.split('_').map(Number);rom[a]^=1<<b;sim.sw(`SWM${a}_${b}`,rom[a]>>b&1);$('prog').value='own'}else{const b=+g.dataset.in;inp^=1<<b;sim.sw('SWI'+b,inp>>b&1)}
  sim.settle();romSvg();inSvg();show();el.querySelector(k).focus({preventScroll:true})};
el.onclick=flip;el.onkeydown=e=>{if(e.key===' '||e.key==='Enter')flip(e)};
pick('shift');$('hz').oninput();
window.loadRom=v=>{stop();rom=v.slice();$('prog').value='own';$('pd').textContent='변환기에서 넣은 프로그램입니다.';redraw();reset()};
window.cpuProbe={state,tickOnce,reset,rom:()=>rom};
}

// ── 회로도 ──
const PLIST=EACH;
for(const k in SHEETS){const K=logicKit(PLIST),s=SHEETS[k],e=$('sch-'+k);e.setAttribute('viewBox',`0 0 ${s.w} ${s.h}`);e.innerHTML=drawSheet(K,k)}

// ── 기판 ──
const NETN={CLK:'클록',RST:'리셋 (0이면 초기화)',V5:'전원 (다이오드를 지난 5V)',GND:'GND (동박면)',LDA:'A에 저장 (0이면)',LDB:'B에 저장 (0이면)',LDO:'OUT에 저장 (0이면)',LDPC:'PC에 저장 (0이면)',JP:'분기 명령 (0이면)',MOFF:'선택기 끄기',CO:'덧셈기의 자리올림',C:'플래그 C',CN:'플래그 C의 반대',...Object.fromEntries(rows(8).map(b=>['D'+b,`명령의 비트 D${b}`])),...Object.fromEntries(rows(8).map(b=>['N'+b,`메모리의 데이터선 N${b}`])),...Object.fromEntries(rows(4).flatMap(b=>[['S'+b,`덧셈기의 합 S${b}`],['PC'+b,`PC의 비트 ${b}`]])),W0:'0번지 선택 (0이면)',W15:'15번지 선택 (0이면)'};
const pads=boardPads(NETS),tracks=TRACK_LIST(TRACKS),vias=VIA_LIST(TRACKS);
{const B=BOARD,ink=silk(),L=l=>tracks[l].map(t=>`<path data-net="${t.n}" d="M${t.s.map(v=>+v.toFixed(3)).join(' ').replace(/^(\S+ \S+) /,'$1L')}" stroke-width="${t.w}"/>`).join('');
$('bb').setAttribute('viewBox',`-1 -1 ${B.w+2} ${B.h+2}`);
$('bb').innerHTML=`<rect width="${B.w}" height="${B.h}" rx="${B.r}" fill="#175a39"/><g class="cu l1">${L(1)}</g><g class="cu l0">${L(0)}</g><g class="pads">${pads.map(p=>`<circle data-net="${p.net||''}" cx="${+p.x.toFixed(2)}" cy="${+p.y.toFixed(2)}" r="${p.d/2}"/>`).join('')}${vias.map(v=>`<circle data-net="${v.n}" cx="${+v.x.toFixed(2)}" cy="${+v.y.toFixed(2)}" r="${B.via/2}"/>`).join('')}</g><g fill="#0c2e1d">${pads.map(p=>`<circle cx="${+p.x.toFixed(2)}" cy="${+p.y.toFixed(2)}" r="${p.h/2}"/>`).join('')}${B.holes.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${B.hole/2}"/>`).join('')}</g>
<g class="ink" fill="none" stroke="#fffdf0" stroke-width=".18" stroke-linecap="round" stroke-linejoin="round"><path d="${ink.lines.map(l=>'M'+l.map(p=>p.map(v=>+v.toFixed(2)).join(' ')).join('L')).join('')}"/></g><g>${Object.keys(PLACE).map(r=>{const f=footOf(r),b=f.body||[f.round[0]-f.round[2],f.round[1]-f.round[2],2*f.round[2],2*f.round[2]],xs=f.pads.map(p=>p[1]),ys=f.pads.map(p=>p[2]),x0=Math.min(b[0],...xs.map(x=>x-.8)),y0=Math.min(b[1],...ys.map(y=>y-.8)),x1=Math.max(b[0]+b[2],...xs.map(x=>x+.8)),y1=Math.max(b[1]+b[3],...ys.map(y=>y+.8));return`<rect data-ref="${r}" x="${(f.x+x0).toFixed(2)}" y="${(f.y+y0).toFixed(2)}" width="${(x1-x0).toFixed(2)}" height="${(y1-y0).toFixed(2)}" rx=".6" fill="transparent"${/^[UMJFV]|^SW|^RN/.test(r)?` tabindex="0" role="button" aria-label="${r}"`:''}/>`}).join('')}</g>`;
document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);$('bb').querySelector('.'+b.dataset.layer).style.display=on?'':'none'});
$('net').innerHTML='<option value="">선택하지 않음</option>'+Object.entries(NETN).map(([n,t])=>`<option value="${n}">${n}: ${t}</option>`).join('');
$('net').onchange=()=>{const n=$('net').value;$('bb').querySelectorAll('.hot').forEach(e=>e.classList.remove('hot'));if(!n){$('nt').textContent='';return}$('bb').querySelectorAll(`[data-net="${n}"]`).forEach(e=>e.classList.add('hot'));
  const len=tracks.flat().filter(t=>t.n===n).reduce((s,t)=>s+Math.hypot(t.s[0]-t.s[2],t.s[1]-t.s[3]),0),v=vias.filter(v=>v.n===n).length;$('nt').textContent=n==='GND'?`핀 ${NETS[n].length}개. 두 면의 빈 곳을 채운 동박면으로 이어집니다.`:`핀 ${NETS[n].length}개, 배선 길이 ${Math.round(len)}mm, 비아 ${v}개. ${NETS[n].slice(0,24).join(', ')}${NETS[n].length>24?' …':''}`}}
// 압축하지 않은 ZIP. 거버 파일을 업체에 한 번에 올릴 수 있다
function zip(files){const T=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^n>>>1:n>>>1;return n}),enc=new TextEncoder,out=[],dir=[];let pos=0;const u=(v,n)=>rows(n).map(i=>v>>>8*i&255);
  for(const[name,s]of Object.entries(files)){const d=enc.encode(s),n=enc.encode(name);let c=~0;for(const b of d)c=T[(c^b)&255]^c>>>8;c=~c>>>0;const h=[...u(20,2),0,0,0,0,...u(0,2),...u(0x5C21,2),...u(c,4),...u(d.length,4),...u(d.length,4),...u(n.length,2),0,0];
    dir.push(new Uint8Array([80,75,1,2,20,0,...h,0,0,0,0,0,0,...u(0,4),...u(pos,4),...n]));out.push(new Uint8Array([80,75,3,4,...h,...n]),d);pos+=30+n.length+d.length}
  const size=dir.reduce((s,d)=>s+d.length,0);return new Blob([...out,...dir,new Uint8Array([80,75,5,6,0,0,0,0,...u(dir.length,2),...u(dir.length,2),...u(size,4),...u(pos,4),0,0])],{type:'application/zip'})}
const save=(b,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
$('gbr').onclick=()=>save(zip(gerbers(NETS,TRACKS)),'cpu4-gerber.zip');
$('bom').onclick=()=>save(new Blob(['\ufeff'+[['Ref','Qty','Part','Spec'],...PARTS.map(p=>[p.refs.join(' ')||p.ref,p.q,p.n,p.s])].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\r\n')],{type:'text/csv'}),'cpu4-bom.csv');

// ── 부품 고르기, 부품 목록, 3D ──
drawParts(PARTS,'cpu4-parts','');
$('plist').querySelectorAll('.part').forEach((e,i)=>{const p=PARTS[i],b=e.querySelector('label b');b.textContent=`${p.refs.length>1?`${p.refs[0]} …`:p.refs[0]||''} ${p.n}`.trim();b.insertAdjacentHTML('afterend',` <span class="qty">${p.q}개</span>`)});
{const nav=PARTS.map(p=>`${p.n}, ${p.s}: ${p.q}개`).join('\n');$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(nav)}catch{const a=document.createElement('textarea');a.value=nav;document.body.append(a);a.select();document.execCommand('copy');a.remove()}$('copy').textContent='복사했습니다';setTimeout(()=>$('copy').textContent='구매 목록 복사',1800)}}
const INFO=Object.fromEntries(EACH.map(p=>[p.ref,p])),ITEM=Object.fromEntries(ITEMS.map(i=>[i.ref,i]));
const choose=r=>{document.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));const it=ITEM[r],refs=it?.on||[r];let p=INFO[r]||it;if(!p)return;const one=refs.length===1&&INFO[refs[0]];if(one)p=one;
  const own=INFO[refs[0]]?.bom;for(const q of refs)document.querySelectorAll(`[data-ref="${q}"]`).forEach(e=>e.classList.add('on'));document.querySelector(`[data-part="${own||r}"]`)?.classList.add('on');markPicked();
  document.querySelectorAll('.pickbox').forEach(e=>e.innerHTML=`<h3>${one?p.ref+' ':''}${p.n}, ${p.s}</h3><p>${p.d}</p>`);
  const h=ITEMS.find(i=>i.on?.includes(refs[0])&&!/^K/.test(i.ref))?.ref||r;dispatchEvent(new CustomEvent('pickpart',{detail:h}))};
document.querySelectorAll('#schematic svg,#bb').forEach(s=>{const f=e=>{const g=e.target.closest('[data-ref]');if(g){e.preventDefault();const r=g.dataset.ref;choose(r)}};s.addEventListener('click',f);s.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')f(e)})});
mechView($('v3'),{parts:ITEMS,steps:STEPS,build:cpuBuild,dir:[-.1,1,.72],pick:choose,rate:1,zoom:1.14});
// 단계 그림은 전체 모형으로, 부품 사진은 하나씩만 만든 모형으로 그린다
{const item={C1:'C100',M0:'MM0',D1:'DD0',RN4:'RNP',LED13:'LEDY',LED1:'LEDR',LED9:'LEDG',RN1:'RNL',R1:'R3',C15:'C1U',SW1:'SWT'},cv=[...document.querySelectorAll('canvas[data-pic]')].map(c=>[c,item[c.dataset.pic]||c.dataset.pic]);
for(const[c]of cv)c.removeAttribute('data-pic');mechFigures('cpu4',ITEMS,STEPS,cpuBuild,[-.08,1,.45]);document.querySelectorAll('[data-mstep]').forEach(f=>f.removeAttribute('data-mstep'));
for(const[c,k]of cv)if(ONES.some(p=>p.ref===k))c.dataset.pic=k;else c.style.visibility='hidden';mechFigures('cpu4',ONES,[],()=>cpuBuild(true))}
choose('U7');

// ── 변환기 ──
{const src=$('asm'),MSG={bad:'없는 명령입니다',num:'숫자가 필요합니다',range:'숫자는 0~15입니다'};let rom=[];
const run=()=>{const out=[];let err=0;rom=[];for(const l of src.value.split('\n')){const r=assemble(l);if(!r)continue;const a=rom.length;if(r.err){err++;rom.push(0);out.push([a,'',l.trim(),MSG[r.err]])}else{rom.push(r.v);out.push([a,bin(r.v,8),decode(r.v).text,''])}}
  const over=rom.length>16;$('mc').innerHTML=out.map(([a,b,t,e])=>`<tr><td>${a}</td><td><code>${b?b.slice(0,4)+' '+b.slice(4):'—'}</code></td><td>${t.replace(/</g,'&lt;')}${e?` <strong class="err">${e}</strong>`:''}</td></tr>`).join('');
  $('ms').textContent=over?`명령이 ${rom.length}개입니다. 메모리는 16칸입니다.`:err?`고칠 줄이 ${err}개 있습니다.`:`명령 ${rom.length}개. 남은 칸의 스위치는 모두 끕니다.`;$('put').disabled=!!(over||err||!rom.length)};
src.oninput=run;$('put').onclick=()=>{loadRom([...rom,...Array(16-rom.length).fill(0)]);$('live').scrollIntoView({block:'center'})};
$('ex').innerHTML=PROGRAMS.map(p=>`<button data-p="${p.id}">${p.name}</button>`).join('');$('ex').onclick=e=>{const p=PROGRAMS.find(p=>p.id===e.target.dataset.p);if(p){src.value=p.src.join('\n');run()}};
src.value=PROGRAMS[1].src.join('\n');run();
const back=()=>{const s=$('mb').value.replace(/[^01]/g,'');$('mbo').textContent=s.length===8?decode(parseInt(s,2)).text:`0과 1을 8개 입력하세요. 지금 ${s.length}개입니다.`};$('mb').oninput=back;back()}

// ── 계산기 ──
const num=(id,lo,hi)=>Math.min(hi,Math.max(lo,+$(id).value||0));
{const f=()=>{const R=num('cR',1,1000),C=num('cC',1,5000),r=clockLimit(R,C),D=DELAY,seg=[['PC의 출력',D.clkQ],['주소 해독 (U10)',D.addr],['데이터선이 오르는 시간',r.rise],['반전 버퍼 (U12)',D.buf],['명령 해독 (U9)',D.dec],['인버터 (U14)',D.inv],['선택기 (U5, U6)',D.strobe],['덧셈기 (U7)',D.add],['A의 준비 시간',D.suD]],k=440/r.T;let x=0;
  $('cv').innerHTML=seg.map(([n,v],i)=>{const y=30+i*30,s=`<text x="190" y="${y+5}" text-anchor="end" font-size="14.5" fill="var(--ink)">${n}</text><rect x="${200+x*k*.62}" y="${y-9}" width="${Math.max(1.5,v*k*.62)}" height="18" fill="${i===2?'var(--red)':'var(--blue)'}"/><text x="${Math.min(498,206+(x+v)*k*.62)}" y="${y+5}" font-size="13.5" fill="var(--soft)">${Math.round(v)}ns</text>`;x+=v;return s}).join('')+`<path d="M200 14V296" stroke="var(--line)"/>`;
  const sink=8*(4.6-.75)/R;$('ct').textContent=`한 주기 ${(r.T/1000).toFixed(2)}µs 이상, 최대 ${r.f>=1e6?(r.f/1e6).toFixed(2)+'MHz':Math.round(r.f/1000)+'kHz'}`;$('cd').textContent=`8비트가 모두 1인 명령을 읽을 때 주소 해독기로 ${sink.toFixed(1)}mA가 들어갑니다. ${sink>4?'74HC138이 전압을 보장하는 4mA를 넘으므로 이 저항은 쓸 수 없습니다.':'74HC138이 전압을 보장하는 4mA 안입니다.'}`};$('cR').oninput=$('cC').oninput=f;f()}
{const f=()=>{const v=num('oR',0,100),C=+$('oC').value,T=oscPeriod(4.7+v,C),n=num('oN',0,15);$('oRv').textContent=v+'kΩ';const hz=1/T,clocks=5+15*n,sec=clocks/hz;$('ot').textContent=`주기 ${T<1?Math.round(T*1000)+'ms':T.toFixed(2)+'초'}, ${hz.toFixed(2)}Hz`;$('od').textContent=`타이머 예제의 입력이 ${n}이면 클록 ${clocks}번 뒤에 끝을 알립니다. 이 클록에서는 ${sec<90?Math.round(sec)+'초':(sec/60).toFixed(1)+'분'}입니다.`};$('oR').oninput=$('oC').onchange=$('oN').oninput=f;f()}
{const f=()=>{const n=num('pN',1,27),b=num('pB',0,8),u=num('pU',4.5,5.5),s=supply(n,b,u);$('pt').textContent=`전체 ${Math.round(s.I)}mA, IC의 전원 ${s.V.toFixed(2)}V`;$('pd2').textContent=`LED 하나에 ${s.led.toFixed(1)}mA가 흐릅니다. 퓨즈가 계속 견디는 250mA의 ${Math.round(s.I/2.5)}%입니다.`};$('pN').oninput=$('pB').oninput=$('pU').oninput=f;f()}
