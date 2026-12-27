// 컴퓨터 기초의 직접 조작하는 실험. 계산은 calc.js(CP)에 있고 여기서는 그림과 입력만 다룬다
{
const {bin,hex}=CP,RED='#d3271f',BLU='#1f6fd1',GRN='#2e8b3d',ORG='#d98a00',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sup=n=>String(n).replace(/[-0-9]/g,d=>d==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]),sci=t=>t.replace(/e([+-]\d+)/,(m,e)=>'×10'+sup(+e)),f1=(v,n=3)=>sci(String(+(+v).toPrecision(n))).replace(/^-/,'−'),nf=v=>Math.round(v).toLocaleString('en-US'),mi=v=>String(v).replace('-','−'),br=v=>+v<0?`(${mi(v)})`:mi(v),esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const MONO='font-family="ui-monospace,Menlo,Consolas,monospace"';
const tx=(x,y,s,a='middle',z=15,c='--ink',w=400,m='')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c[0]==='-'?`var(${c})`:c}" ${m}>${s}</text>`;
const pa=(d,c='var(--ink)',w=2,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
const re=(x,y,w,h,f,s='none',r=0,k=2)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const ci=(x,y,r,f,s='none',k=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`;
const arr=(a,b,c,d,col='var(--ink)',w=2.4)=>{const l=Math.hypot(c-a,d-b)||1,x=(c-a)/l,y=(d-b)/l;return pa(`M${a} ${b}L${c-x*8} ${d-y*8}`,col,w)+`<path d="M${c} ${d}L${c-x*11-y*5} ${d-y*11+x*5}L${c-x*11+y*5} ${d-y*11-x*5}z" fill="${col}"/>`};
const R=id=>{const e=$(id),b=e.parentNode.querySelector('b');if(b)b.textContent=e.value.replace('-','−')+(e.dataset.u||'');return +e.value},bind=(ids,f)=>{ids.split(' ').forEach(i=>$(i).oninput=f);f()};
// 숫자 입력칸. 비었거나 범위를 벗어나면 한계값으로 계산한다
const N=(id,d=0)=>{const e=$(id),v=e.value===''||!isFinite(+e.value)?d:+e.value;return Math.min(e.max===''?Infinity:+e.max,Math.max(e.min===''?-Infinity:+e.min,v))};
const modes=(id,f)=>{const b=$(id);b.addEventListener('click',e=>{const m=e.target.dataset?.m;if(m===undefined)return;b.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x===e.target));f(m)})};
// 그림 안의 요소를 누르거나 키보드로 고른다. 다시 그린 뒤에도 초점을 유지한다
const press=(el,f)=>{const g=e=>{const k=e.target.closest?.('[data-k]')?.dataset.k;if(k===undefined)return false;f(k);el.querySelector(`[data-k="${k}"]`)?.focus({preventScroll:true});return true};el.addEventListener('click',g);el.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&g(e))e.preventDefault()})};
const key=(k,label,s,on)=>`<g data-k="${k}" tabindex="0" role="button" aria-label="${label}" ${on===undefined?'':`aria-pressed="${!!on}"`} style="cursor:pointer">${s}</g>`;
const cell=(x,y,w,h,v,{f='var(--bg)',c='--ink',s='var(--ink)',z=16,k=1.6}={})=>re(x,y,w,h,f,s,2,k)+tx(x+w/2,y+h/2+z*.36,v,'middle',z,c,700,MONO);
// 화면에 보일 때만 돌아가는 반복. step이 false를 돌려주면 멈춘다
const looper=(el,btn,names,step,ms)=>{let on=false,vis=true,id=0,last=0;const tick=t=>{id=0;if(!on||!vis)return;if(t-last>=ms()){last=t;if(step()===false){set(false);return}}id=requestAnimationFrame(tick)},go=()=>{if(on&&vis&&!id)id=requestAnimationFrame(tick)},set=v=>{on=v;$(btn).textContent=v?names[1]:names[0];$(btn).setAttribute('aria-pressed',v);go()};
  new IntersectionObserver(e=>{vis=e[e.length-1].isIntersecting;go()}).observe($(el));$(btn).onclick=()=>set(!on);return{set,on:()=>on}};

// 10의 L제곱 초를 읽기 쉬운 단위로 바꾼다. CPU와 알고리즘에서 쓴다
function durL(L){const v=10**L;return L<-6?`${f1(v*1e9)}ns`:L<-3?`${f1(v*1e6)}µs`:L<0?`${f1(v*1e3)}ms`:v<60?`${f1(v)}초`:v<3600?`${f1(v/60)}분`:v<86400?`${f1(v/3600)}시간`:v<3.156e7?`${f1(v/86400)}일`:L<11?`${nf(+(v/3.156e7).toPrecision(2))}년`:`10${sup(Math.round(L-7.5))}년`}
inPage('hs',()=>{
// ── 첫 화면: 화소 64개와 메모리 8바이트 ──
{const PIC={heart:[0x66,0xFF,0xFF,0xFF,0x7E,0x3C,0x18,0],a:[0x18,0x3C,0x66,0x66,0x7E,0x66,0x66,0],arrow:[0x08,0x0C,0xFE,0xFF,0xFE,0x0C,0x08,0],face:[0x3C,0x42,0xA5,0x81,0xA5,0x99,0x42,0x3C]};
 let m=[...PIC.heart],say='';const ink='#17160f',draw=()=>{let s=re(14,34,292,292,'#22211a','none',10),n=0;
  for(let r=0;r<8;r++){for(let c=0;c<8;c++){const v=m[r]>>7-c&1;n+=v;s+=key(r*8+c,`${r}, ${c}`,re(24+c*34,44+r*34,34,34,'transparent')+ci(41+c*34,61+r*34,14,v?'#ff4a3d':'#3f3d30'),v)}
    s+=tx(334,67+r*34,'0x'+hex(16+r),'start',17,'var(--onsign)',400,MONO)+[0,1,2,3,4,5,6,7].map(c=>re(396+c*19,48+r*34,17,26,m[r]>>7-c&1?ink:'#fffdf4','none',2)+tx(404.5+c*19,66+r*34,m[r]>>7-c&1,'middle',15,m[r]>>7-c&1?'#fff':ink,700,MONO)).join('')+tx(622,67+r*34,'0x'+hex(m[r]),'end',18,'var(--onsign)',700,MONO)}
  $('hs').innerHTML=s+tx(334,30,'주소','start',15,'var(--onsign)',700)+tx(472,30,'비트','middle',15,'var(--onsign)',700)+tx(622,30,'16진수','end',15,'var(--onsign)',700)+tx(160,354,'화소 64개','middle',16,'var(--onsign)')+tx(478,354,`8바이트, CRC-8 = 0x${hex(CP.crc8(m))}`,'middle',16,'var(--onsign)');
  $('hsay').textContent=`${say}켜진 화소는 ${n}개이고, 값이 1인 비트도 ${n}개입니다.`};
 const own=()=>$('hm').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',false));modes('hm',k=>{m=[...PIC[k]];say='';draw()});press($('hs'),k=>{m[k>>3]^=128>>(k&7);say='';own();draw()});
 $('hl').onclick=()=>{own();m=m.map(v=>(v<<1|v>>7)&255);say='바이트마다 비트를 왼쪽으로 한 칸씩 옮기고, 밀려난 비트를 오른쪽 끝에 넣었습니다. ';draw()};
 $('hn').onclick=()=>{own();m=m.map(v=>~v&255);say='모든 비트를 NOT으로 뒤집었습니다. ';draw()};draw()}
});

inPage('info',()=>{
// ── 정보의 표현: 문자 ──
{let sel=1;const el=$('uv'),draw=()=>{const L=[...$('uT').value].slice(0,8),all=[...$('uT').value],P=c=>c.codePointAt(0);if(sel>=L.length)sel=Math.max(0,L.length-1);
  if(!L.length){el.innerHTML=tx(280,130,'글자를 입력하세요','middle',17,'--soft');$('ut').textContent='0바이트';$('ud').textContent='';return}
  const c=P(L[sel]),b=CP.utf8(c),H=CP.utf8Head(b.length),need=c.toString(2).length;
  el.innerHTML=L.map((q,i)=>key(i,q.replace(/["&<>]/g,''),re(18+i*66,14,60,50,i===sel?'var(--sign)':'var(--bg)','var(--ink)',4)+tx(48+i*66,49,esc(q)||' ','middle',28,i===sel?'--onsign':'--ink')+tx(48+i*66,82,'U+'+hex(P(q),4),'middle',12.5,'--soft')+tx(48+i*66,99,`${CP.utf8(P(q)).length}바이트`,'middle',13,'--soft'),i===sel)).join('')
   +tx(18,138,`코드 포인트 U+${hex(c,4)} = ${nf(c)}. 이진수로 ${need}자리`,'start',15)
   +b.map((v,i)=>bin(v).split('').map((d,k)=>cell(18+i*132+k*15.5,156,15.5,34,d,{f:k<H[i]?BLU:'var(--bg)',c:k<H[i]?'#fff':'--ink',z:15,k:1})).join('')+tx(80+i*132,212,'0x'+hex(v),'middle',16,'--ink',700,MONO)).join('')
   +re(18,230,14,14,BLU)+tx(38,242,'정해진 비트: 바이트 수와 순서','start',14)+re(300,230,14,14,'var(--bg)','var(--ink)',0,1.4)+tx(320,242,'코드 포인트의 비트','start',14);
  const u8=all.reduce((s,q)=>s+CP.utf8(P(q)).length,0),u16=all.reduce((s,q)=>s+(P(q)>65535?4:2),0);
  $('ut').textContent=`${all.length}글자, UTF-8로 ${u8}바이트`;$('ud').textContent=`UTF-16으로 저장하면 ${u16}바이트입니다. 고른 글자는 UTF-8로 ${b.length}바이트이고, 코드 포인트가 들어가는 자리는 ${b.length===1?7:5*b.length+1}비트입니다.${all.length>8?' 그림에는 앞의 8글자만 표시합니다.':''}`};
 $('uT').oninput=draw;press(el,k=>{sel=+k;draw()});draw()}

// ── 정보의 표현: 고정소수점과 부동소수점 ──
bind('nX nF',()=>{const q=R('nF'),x=N('nX'),a=CP.fixed(x,q),b=CP.f32(x),A=bin(a.n&0xFFFF,16),B=bin(b.u,32),W=32,w=16.4,X=i=>22+i*w;
  const num=v=>f1(v,10),er=v=>v===0?'0':(v<0?'−':'+')+(Math.abs(v)<.001?sci(Math.abs(v).toExponential(1)):f1(Math.abs(v)));
  $('nv').innerHTML=tx(22,26,`고정소수점 16비트: 정수부 ${16-q}, 소수부 ${q}`,'start',15,'--ink',700)+A.split('').map((d,i)=>cell(22+i*W,38,W,36,d,{f:i===0?RED:i<16-q?'var(--bg)':'var(--sign)',c:i===0?'#fff':i<16-q?'--ink':'--onsign',z:18})).join('')+(q?pa(`M${22+(16-q)*W} 30V82`,'var(--red)',4):'')
   +tx(22,98,`저장한 정수 ${mi(a.n)} ÷ 2${sup(q)} = ${num(a.v)}`,'start',15)+tx(22,120,a.clip?'범위를 벗어나 한계값으로 저장':`오차 ${er(a.v-x)}`,'start',15,a.clip?'--red':'--soft')
   +tx(22,164,'부동소수점 32비트: 부호 1, 지수 8, 가수 23','start',15,'--ink',700)+B.split('').map((d,i)=>cell(X(i),176,w,34,d,{f:i===0?RED:i<9?BLU:'var(--bg)',c:i<9?'#fff':'--ink',z:14,k:1})).join('')
   +tx(X(5),228,`지수 ${b.e} − 127 = ${mi(b.e-127)}`,'middle',14,'--blue')+tx(X(32),228,`1 + 가수 = ${f1(1+b.m/2**23,8)}`,'end',14)
   +tx(22,256,b.kind==='num'?`${b.s?'−':''}${f1(1+b.m/2**23,8)} × 2${sup(b.e-127)} = ${num(b.v)}`:b.kind==='zero'?'지수와 가수가 모두 0이면 값은 0':b.kind==='inf'?'지수 255는 무한대: 범위를 벗어남':`지수 0은 특별한 규칙: ${num(b.v)}`,'start',15)+tx(22,278,b.kind==='inf'?'':`오차 ${er(b.v-x)}`,'start',15,'--soft');
  $('nt').textContent=`고정 ${num(a.v)}, 부동 ${b.kind==='inf'?'∞':num(b.v)}`;$('nd').textContent=`고정소수점의 간격은 ${f1(a.step,4)}, 범위는 ${num(a.min)}~${num(a.max)}입니다. 부동소수점의 간격은 ${b.kind==='num'?`이 값 근처에서 ${f1(2**(b.e-150),3)}입니다.`:'값의 크기에 따라 달라집니다.'}`});

// ── 정보의 표현: 화소 ──
bind('gW gB',()=>{const w=[6,12,24,48][+$('gW').value],h=w*2/3,b=[1,2,4,8][+$('gB').value],lv=2**b,z=480/w;$('gW').parentNode.querySelector('b').textContent=`${w}×${h}`;$('gB').parentNode.querySelector('b').textContent=`${b}비트`;
  // 빛을 받는 공과 바닥의 밝기(0~1)
  const lum=(u,v)=>{const X=(u-.5)*3,Y=(v-.47)*2,r=X*X+Y*Y;if(r<.62){const Z=Math.sqrt(.62-r),k=(-X*.55-Y*.6+Z*.6)/.787;return Math.max(.2,Math.min(1,.3+.72*k))}return v>.78?.55-(v-.78)*.9:.28+.4*v};
  let s='';for(let y=0;y<h;y++){let run=0,last=-1;for(let x=0;x<=w;x++){const q=x<w?Math.min(lv-1,Math.floor(lum((x+.5)/w,(y+.5)/h)*lv)):-2;if(q!==last){if(last>=0){const g=Math.round(last/(lv-1)*255);s+=`<rect x="${40+run*z}" y="${12+y*z}" width="${(x-run)*z+.4}" height="${z+.4}" fill="rgb(${g},${g},${g})"/>`}run=x;last=q}}}
  $('gv').innerHTML=`<g shape-rendering="crispEdges">${s}</g>`+re(40,12,480,320,'none','var(--ink)');const by=CP.image(w,h,b);
  $('gt').textContent=`${nf(by)}바이트`;$('gd').textContent=`${w} × ${h} × ${b} ÷ 8 = ${nf(by)}입니다. 화소마다 밝기를 ${lv}단계로 구분합니다. ${b<4?'단계가 적으면 밝기가 변하는 자리에 경계선이 보입니다.':'단계가 많아 밝기가 부드럽게 이어집니다.'}`});
bind('iW iH iB iF iX iY',()=>{const w=Math.round(N('iW',1)),h=Math.round(N('iH',1)),b=+$('iB').value,f=N('iF'),x=Math.min(w-1,Math.round(N('iX'))),y=Math.min(h-1,Math.round(N('iY'))),by=CP.image(w,h,b),row=Math.ceil(w*b/8),at=y*row+Math.floor(x*b/8);
  $('it').textContent=`한 장 ${nf(by)}바이트, 1초에 ${f1(by*8*f/1e6)}Mbit`;$('id1').textContent=`한 줄은 ${nf(row)}바이트입니다. 화소 (${x}, ${y})의 자료는 시작 주소에 ${y} × ${row} + ${Math.floor(x*b/8)} = ${nf(at)}만큼 더한 주소에 있습니다.${b<8?` 그 바이트에서 왼쪽부터 ${x%8+1}번째 비트입니다.`:''}`});
});

inPage('cpu',()=>{
// ── CPU ──
{const NAME={add:'두 수의 덧셈',down:'5부터 0까지 세기',mul:'반복 덧셈으로 곱셈',carry:'자리올림 검사'};let base=CP.asm(CP.PROGS.add),s=CP.boot(base),last=-1,old=0;const el=$('cv');
 $('cP').innerHTML=Object.entries(NAME).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');$('cA').innerHTML=base.map((_,i)=>`<option>${i}</option>`).join('');
 $('cO').innerHTML=Object.values(CP.OPS).map(o=>`<option>${o}</option>`).join('')+'<option value="DB">자료 (0~255)</option>';
 const y=i=>42+i*27,Y0={pc:78,ir:160,a:252,alu:334,out:424};
 const draw=()=>{const op=CP.OPS[s.ir>>4]||'NOP',ph=last,act=ph<0?[]:ph===0?['pc','mem','ir']:ph===1?['ir']:{LDA:['mem','a'],ADD:['mem','alu','a'],SUB:['mem','alu','a'],STA:['a','mem'],LDI:['ir','a'],OUT:['a','out'],JMP:['ir','pc'],JC:s.jump?['ir','pc']:['ir'],JZ:s.jump?['ir','pc']:['ir']}[op]||['ir'],on=k=>act.includes(k),bus=act.length>1;
  const box=(k,yy,h,t)=>re(14,yy-h/2,268,h,on(k)?'var(--sign)':'var(--bg)','var(--ink)',6)+tx(24,yy-h/2+20,t,'start',13.5,on(k)?'--onsign':'--soft',700),col=k=>on(k)?'--onsign':'--ink';
  const ys=act.filter(k=>!(k==='a'&&act.includes('alu'))).map(k=>k==='mem'?y(s.at)+12:Y0[k]),lo=Math.min(...ys),hi=Math.max(...ys);
  let g=['인출','해독','실행'].map((t,i)=>re(14+i*91,10,86,28,i===ph?'var(--ink)':'var(--bg)','var(--ink)',14,1.6)+tx(57+i*91,29.5,t,'middle',14.5,i===ph?'--bg':'--ink',700)).join('');
  g+=pa('M301 60V464','var(--line)',8)+(bus?pa(`M301 ${lo}V${hi}`,RED,8):'')+act.filter(()=>bus).map(k=>k==='mem'?(op==='STA'&&ph===2?arr(301,y(s.at)+12,326,y(s.at)+12,RED,4):pa(`M301 ${y(s.at)+12}H324`,RED,4)):k===act[act.length-1]||(k==='alu')?(k==='a'&&act.includes('alu')?'':arr(301,Y0[k],284,Y0[k],RED,4)):pa(`M301 ${Y0[k]}H284`,RED,4)).join('');
  g+=box('pc',Y0.pc,56,'PC: 다음 명령의 주소')+tx(272,Y0.pc+18,`${s.pc}`,'end',22,col('pc'),700,MONO)+tx(24,Y0.pc+18,bin(s.pc,4),'start',17,col('pc'),400,MONO);
  g+=box('ir',Y0.ir,78,'IR: 실행할 명령')+tx(24,Y0.ir+8,ph<0?'0000 0000':bin(s.ir>>4,4)+' '+bin(s.ir&15,4),'start',20,col('ir'),700,MONO)+tx(272,Y0.ir+8,ph<0?'':CP.dis(s.ir)||'NOP','end',20,col('ir'),700,MONO)+tx(24,Y0.ir+29,'동작 4비트, 주소나 숫자 4비트','start',12.5,col('ir'));
  g+=box('a',Y0.a,56,'A 레지스터')+tx(24,Y0.a+18,bin(s.a),'start',17,col('a'),400,MONO)+tx(272,Y0.a+18,s.a,'end',22,col('a'),700,MONO);
  const calc=ph===2&&(op==='ADD'||op==='SUB');g+=box('alu',Y0.alu,76,'ALU와 플래그')+tx(24,Y0.alu+10,calc?`${old} ${op==='ADD'?'+':'−'} ${s.mem[s.ir&15]} = ${s.a}`:'−','start',18,col('alu'),700,MONO)+['Z','C'].map((f,i)=>{const v=i?s.c:s.z;return ci(204+i*48,Y0.alu+14,13,v?RED:'#fff','#17160f',1.6)+tx(204+i*48,Y0.alu+20,v,'middle',16,v?'#fff':'#17160f',700)+tx(186+i*48,Y0.alu+20,f,'end',15,col('alu'),700)}).join('');
  g+=box('out',Y0.out,72,'OUT: 출력 LED')+[0,1,2,3,4,5,6,7].map(i=>ci(34+i*24,Y0.out+14,9,s.out!==null&&s.out>>7-i&1?'#ff3b2f':'#55534a','#17160f',1.4)).join('')+tx(272,Y0.out+20,s.out===null?'−':s.out,'end',22,col('out'),700,MONO);
  g+=tx(328,30,'주소','start',13,'--soft')+tx(362,30,'메모리','start',13,'--soft')+tx(546,30,'뜻','end',13,'--soft');
  const code=CP.PROGS[$('cP').value],data=new Set(code.filter(x=>x[1]==='DB').map(x=>x[0]));
  s.mem.forEach((v,i)=>{const hot=s.at===i,now=!s.halt&&s.pc===i,isD=dataAt.has(i),used=v||code.some(x=>x[0]===i);g+=key(i,`${i}: ${bin(v)}`,re(326,y(i),224,25,hot?(s.w?RED:'var(--sign)'):'var(--bg)',i===+$('cA').value?'var(--blue)':'var(--line)',3,i===+$('cA').value?2.4:1)+tx(348,y(i)+18,i,'end',14.5,hot?(s.w?'#fff':'--onsign'):'--soft',400,MONO)+tx(360,y(i)+18,bin(v>>4,4)+' '+bin(v&15,4),'start',15.5,hot?(s.w?'#fff':'--onsign'):'--ink',700,MONO)+tx(544,y(i)+18,isD||!CP.dis(v)?v:used?CP.dis(v):'','end',14.5,hot?(s.w?'#fff':'--onsign'):'--ink',400,MONO),i===+$('cA').value)+(now?`<path d="M314 ${y(i)+6}L324 ${y(i)+12.5}L314 ${y(i)+19}z" fill="var(--blue)"/>`:'')});
  el.innerHTML=g;
  const n=s.ir&15,m=s.mem[n];$('ct').textContent=ph<0?'시작 전':`명령 ${s.n}개 실행, 클록 ${s.clk}번`;
  $('cd').textContent=ph<0?'‘한 단계’를 눌러 인출, 해독, 실행을 차례로 확인하세요. 파란 삼각형은 PC가 가리키는 주소입니다.':ph===0?`인출: 메모리 ${s.at}번의 값 ${bin(s.ir)}이 IR에 들어왔습니다. PC는 1 늘어나 ${s.pc}입니다.`:ph===1?`해독: 앞 4비트 ${bin(s.ir>>4,4)}은 ${op} 명령입니다. ${CP.BARE.includes(op)?'뒤 4비트는 쓰지 않습니다.':`뒤 4비트 ${bin(n,4)}은 ${n}입니다.`}`:
   op==='LDA'?`실행: 메모리 ${n}번의 값을 A에 넣었습니다. A = ${m}입니다.`:op==='ADD'?`실행: ${old} + ${m} = ${old+m}입니다. ${s.c?`255를 넘었으므로 A = ${s.a}, C = 1입니다.`:'자리올림이 없어 C = 0입니다.'}`:op==='SUB'?`실행: ${old} − ${m} = ${mi(old-m)}입니다. ${s.c?'빌림이 없어 C = 1입니다.':`0보다 작으므로 A = ${s.a}, C = 0입니다.`}${s.z?' 결과가 0이므로 Z = 1입니다.':''}`:op==='STA'?`실행: A의 값을 메모리 ${n}번에 썼습니다. 저장한 값은 ${s.a}입니다.`:op==='LDI'?`실행: 명령에 든 숫자를 A에 넣었습니다. A = ${n}입니다.`:op==='JMP'?`실행: PC = ${n}입니다. 다음에는 ${n}번 명령을 인출합니다.`:op==='JC'||op==='JZ'?`실행: ${op[1]} = ${op==='JC'?s.c:s.z}입니다. ${s.jump?`조건에 맞으므로 PC = ${n}입니다.`:'조건에 맞지 않아 PC를 바꾸지 않습니다.'}`:op==='OUT'?`실행: A의 값을 출력 레지스터에 복사했습니다. 출력은 ${s.a}입니다.`:op==='HLT'?'실행: 클록을 멈췄습니다. ‘처음으로’를 누르면 다시 시작합니다.':'실행: 아무 일도 하지 않습니다.';
  $('c1').disabled=$('cI').disabled=s.halt};
 let dataAt=new Set();const field=()=>{const i=+$('cA').value,v=base[i],o=CP.OPS[v>>4];if(dataAt.has(i)||!o){$('cO').value='DB';$('cN').value=v}else{$('cO').value=o;$('cN').value=v&15}$('cN').disabled=CP.BARE.includes($('cO').value)};
 const step=()=>{if(s.halt)return false;last=s.phase;old=s.a;CP.tick(s);draw();return !s.halt},reset=()=>{run.set(false);s=CP.boot(base);last=-1;draw()};
 const load=()=>{const p=CP.PROGS[$('cP').value];base=CP.asm(p);dataAt=new Set(p.filter(x=>x[1]==='DB').map(x=>x[0]));field();reset()};
 const run=looper('cv','cR',['연속 실행','멈춤'],step,()=>1000/+$('cS').value);
 const edit=()=>{const i=+$('cA').value,o=$('cO').value,n=Math.max(0,Math.round(N('cN')));if(o==='DB'){dataAt.add(i);base[i]=n&255}else{dataAt.delete(i);base[i]=CP.code(o,n)}$('cN').disabled=CP.BARE.includes(o);reset()};
 $('c1').onclick=()=>{run.set(false);step()};$('cI').onclick=()=>{run.set(false);do step();while(s.phase&&!s.halt)};$('cZ').onclick=reset;$('cP').onchange=load;$('cA').onchange=()=>{field();draw()};$('cO').onchange=edit;$('cN').oninput=edit;
 $('cS').oninput=()=>R('cS');R('cS');press(el,k=>{$('cA').value=k;field();draw()});load()}
bind('eI eP eC eT eL eS',()=>{const I=N('eI'),p=N('eP',1),c=N('eC',1),T=N('eT')+N('eL')+N('eS'),s=I*p/(c*1e6);
  $('et').textContent=`실행 시간 ${dur(s)}`;$('ed').textContent=`${nf(I)} × ${f1(p)} ÷ ${f1(c)}MHz입니다. 클록 한 주기는 ${f1(1000/c)}ns입니다.`;$('ec').textContent=T>0?`최대 클록 ${f1(1000/T)}MHz`:'−';$('ef').textContent=`한 주기에 필요한 시간은 ${f1(N('eT'))} + ${f1(N('eL'))} + ${f1(N('eS'))} = ${f1(T,4)}ns입니다. ${c>1000/T?`왼쪽에 넣은 ${f1(c)}MHz는 이 회로에서 쓸 수 없습니다.`:`왼쪽에 넣은 ${f1(c)}MHz는 이 한계 안에 있습니다.`}`});
// 초 단위의 시간을 알맞은 단위로 쓴다. 매우 긴 시간은 10의 거듭제곱으로 나타낸다
function dur(s){return durL(Math.log10(Math.max(1e-30,s)))}
});

inPage('memory',()=>{
// ── 메모리: 주소 해독기와 읽기, 쓰기 ──
{let M=[0x48,0x69,0,0,0x2A,0xFF,0,0x80],A=2,D=0x5A,out=null,mode='';const el=$('av'),X=c=>262+c*30,Y=r=>52+r*30,draw=()=>{
  el.innerHTML=[2,1,0].map((b,i)=>{const v=A>>b&1;return pa(`M56 ${98+i*58}H100`,v?RED:'var(--ink)',v?4:2.4)+key('a'+b,'A'+b,ci(38,98+i*58,18,v?RED:'#fff','#17160f',1.6)+tx(38,104+i*58,v,'middle',18,v?'#fff':'#17160f',700),v)+tx(38,72+i*58,'A'+b,'middle',14,'--ink',700)}).join('')+re(100,52,84,236,'var(--bg)','var(--ink)',4)+tx(142,166,'주소','middle',15,'--ink',700)+tx(142,185,'해독기','middle',15,'--ink',700)
   +M.map((v,r)=>pa(`M184 ${Y(r)+14}H232`,r===A?RED:'var(--line)',r===A?4:2)+tx(252,Y(r)+20,r,'end',14.5,r===A?'--red':'--soft',700,MONO)+bin(v).split('').map((d,c)=>cell(X(c),Y(r),30,27,d,{f:r===A?'var(--sign)':'var(--bg)',c:r===A?'--onsign':'--ink',s:'var(--line)',z:15.5})).join('')+tx(550,Y(r)+19,v,'end',14.5,'--ink',400,MONO)).join('')
   +tx(252,37,'읽은 값','end',14,'--ink',700)+(out===null?tx(382,37,'−','middle',15,'--soft'):bin(out).split('').map((d,c)=>tx(X(c)+15,38,d,'middle',17,'--red',700,MONO)).join('')+tx(550,38,out,'end',14.5,'--red',700,MONO))
   +tx(252,331,'쓸 값','end',14,'--ink',700)+[7,6,5,4,3,2,1,0].map((b,c)=>{const v=D>>b&1;return key('d'+b,'D'+b,ci(X(c)+15,325,13,v?RED:'#fff','#17160f',1.6)+tx(X(c)+15,331,v,'middle',16,v?'#fff':'#17160f',700),v)}).join('')+tx(550,331,D,'end',14.5,'--ink',400,MONO);
  $('at').textContent=mode==='w'?`쓰기: ${A}번 ← ${D}`:mode==='r'?`읽기: ${A}번 → ${out}`:`고른 주소: ${A}번`;$('ad').textContent=mode==='w'?'이전 값은 사라집니다. 나머지 일곱 칸은 그대로입니다.':mode==='r'?'읽어도 저장된 값은 그대로입니다.':'주소 해독기는 주소 비트의 조합마다 출력 하나만 1로 만들어 한 줄을 고릅니다.'};
 press(el,k=>{if(k[0]==='a'){A^=1<<k[1];mode=''}else{D^=1<<k[1];mode=''}draw()});$('aW').onclick=()=>{M[A]=D;mode='w';draw()};$('aR').onclick=()=>{out=M[A];mode='r';draw()};draw()}
bind('sA sD',()=>{const a=R('sA'),d=+$('sD').value,B=2**a*d/8,k=Math.min(3,Math.floor(Math.log2(B)/10));$('st').textContent=`${nf(2**a)}개 주소, ${k?`${f1(B/1024**k,4)}${['','KiB','MiB','GiB'][k]}`:`${nf(B)}바이트`}`;$('sd').textContent=`2${sup(a)} × ${d}비트 ÷ 8입니다. 주소선이 하나 늘면 용량이 2배가 됩니다.`});

// ── 메모리: 캐시 ──
{let kind='row';const el=$('kv'),draw=()=>{const L=+$('kL').value,Z=+$('kZ').value,t=R('kT'),seq=CP.walk(kind),hit=CP.cache(seq,L,Z),now=seq[t-1],z=17.5,x0=14,y0=34,tag=Array(L).fill(null);seq.slice(0,t).forEach(a=>{const b=Math.floor(a/Z);tag[b%L]=b});
  const st=Array(256).fill(null);seq.slice(0,t).forEach((a,i)=>st[a]=hit[i]);let g=tx(x0,24,'메모리 256바이트 (16×16 배열)','start',14,'--ink',700);
  for(let a=0;a<256;a++)g+=`<rect x="${x0+a%16*z}" y="${y0+(a>>4)*z}" width="${z-1.5}" height="${z-1.5}" fill="${st[a]===null?'var(--bg)':st[a]?GRN:RED}" stroke="var(--line)" stroke-width=".8"/>`;
  g+=re(x0+now%16*z-1,y0+(now>>4)*z-1,z+.5,z+.5,'none','var(--ink)',0,3);
  const h=Math.min(24,280/L);g+=tx(330,24,`캐시 ${L}줄 × ${Z}바이트`,'start',14,'--ink',700)+tag.map((b,i)=>{const cur=Math.floor(now/Z)%L===i;return re(330,y0+i*h,216,h-2,cur?'var(--sign)':'var(--bg)','var(--line)',2,1.4)+tx(338,y0+i*h+h/2+3.5,i,'start',12.5,cur?'--onsign':'--soft',400,MONO)+tx(538,y0+i*h+h/2+3.5,b===null?'비어 있음':b*Z+(document.documentElement.lang==='en'?'–':'~')+(b*Z+Z-1),'end',12.5,cur?'--onsign':b===null?'--soft':'--ink',400,MONO)}).join('');
  el.innerHTML=g+re(x0,326,13,13,GRN)+tx(x0+19,337,'적중','start',14)+re(100,326,13,13,RED)+tx(119,337,'실패','start',14);
  const c=hit.slice(0,t).reduce((a,b)=>a+b,0),r=c/t,all=hit.reduce((a,b)=>a+b,0)/256;$('kt').textContent=`적중률 ${(r*100).toFixed(1)}% (${c}/${t})`;const TH=N('mT'),TM=N('mM');
  $('kd').textContent=`끝까지 접근하면 ${(all*100).toFixed(1)}%입니다. 아래 계산기의 시간을 쓰면 평균 접근 시간은 ${f1(CP.amat(all,TH,TM))}ns입니다. ${kind==='row'?`한 번 실패할 때 ${Z}바이트를 함께 가져오므로 이어지는 ${Z-1}번은 적중합니다.`:kind==='col'?(L*Z>=256?'캐시가 배열 전체를 담을 수 있어 둘째 열부터 적중합니다.':'16바이트씩 건너뛰어 접근하므로, 가져온 줄을 다시 쓰기 전에 다른 줄이 덮어씁니다.'):'다음 주소를 예측할 수 없어 캐시의 크기만큼만 적중합니다.'}`};
 modes('kM',k=>{kind=k;draw()});for(const i of['kL','kZ'])$(i).onchange=draw;$('kT').oninput=draw;
 bind('mT mM mH',()=>{const th=N('mT'),tm=N('mM'),h=N('mH')/100,v=CP.amat(h,th,tm),top=Math.max(1e-9,CP.amat(.8,th,tm)),X=q=>60+(q-.8)/.2*470,Y=q=>206-q/top*160;
   $('mv').innerHTML=[0,.5,1].map(k=>pa(`M60 ${Y(top*k)}H530`,'var(--line)',1)+tx(53,Y(top*k)+5,f1(top*k),'end',13,'--soft')).join('')+[80,85,90,95,100].map(p=>tx(X(p/100),226,p,'middle',13,'--soft')).join('')+pa('M60 40V206H530')+tx(60,28,'평균 접근 시간 (ns)','start',14)+tx(530,246,'적중률 (%)','end',13,'--soft')+pa(`M${X(.8)} ${Y(top)}L${X(1)} ${Y(th)}`,'var(--red)',3.5)+(h>=.8?pa(`M${X(h)} 206V${Y(v)}`,'var(--ink)',1.5,'stroke-dasharray="4 4"')+ci(X(h),Y(v),6,'var(--ink)'):'');
   $('mt').textContent=`평균 ${f1(v)}ns`;$('md').textContent=`${f1(th)} + (1 − ${f1(h,4)}) × ${f1(tm)} = ${f1(v)}ns입니다. ${tm+th>0?`캐시 없이 매번 ${f1(tm)}ns가 걸릴 때보다 ${f1(tm/Math.max(1e-9,v))}배 빠릅니다.`:''}`;draw()})}
});

inPage('algorithm',()=>{
// ── 알고리즘: 입력 크기와 연산 횟수 ──
bind('oN oS',()=>{const k=+$('oN').value,n=2**k,sp=+$('oS').value,l2=Math.log10(2),L=k*l2,row=[['log₂ n',Math.log10(k)],['n',L],['n log₂ n',L+Math.log10(k)],['n²',2*L],['2ⁿ',n*l2]];$('oN').parentNode.querySelector('b').textContent=nf(n);
  $('ov').innerHTML=tx(20,26,'식','start',14,'--soft')+tx(230,26,'연산 횟수','end',14,'--soft')+tx(245,26,'걸리는 시간','start',14,'--soft')+row.map(([t,g],i)=>{const y=42+i*46,w=Math.min(300,Math.max(3,g/20*300)),T=g-Math.log10(sp);return tx(20,y+22,t,'start',17,'--ink',700)+tx(230,y+22,g<9?nf(10**g):`${(10**(g%1)).toFixed(1)}×10${sup(Math.floor(g))}`,'end',16)+re(245,y+5,w,24,T>Math.log10(3600)?RED:T>0?ORG:GRN,'none',3)+(g>20?pa(`M518 ${y+1}l8 8l-8 8l8 8l-8 8`,'var(--board)',5):'')+tx(245,y+43,durL(T),'start',13.5,'--soft')}).join('');
  $('ot').textContent=`n² ÷ (n log₂ n) = ${nf(+(n/k).toPrecision(3))}배`;$('od').textContent=`n이 ${nf(n)}일 때 n²은 ${durL(2*L-Math.log10(sp))}, n log₂ n은 ${durL(L+Math.log10(k)-Math.log10(sp))} 걸립니다. 막대의 길이는 연산 횟수를 로그 눈금으로 나타낸 것입니다.`});

// ── 알고리즘: 탐색 ──
{const a=Array.from({length:15},(_,i)=>i*3+2);bind('fX',()=>{const x=R('fX'),l=CP.linear(a,x),b=CP.binary(a,x),X=i=>25+i*34;
  const row=(y,f)=>a.map((v,i)=>{const k=f(i);return cell(X(i),y,34,30,v,{f:k==='hit'?GRN:k==='see'?'var(--sign)':'var(--bg)',c:k==='hit'?'#fff':k==='see'?'--onsign':k==='off'?'--line':'--ink',s:k==='off'?'var(--line)':'var(--ink)',z:14.5,k:1.3})}).join('');
  let s=tx(25,24,`순차 탐색: 비교 ${l.c}번`,'start',15,'--ink',700)+row(34,i=>i===l.at?'hit':i<l.c?'see':'')+tx(25,96,`이진 탐색: 비교 ${b.c}번`,'start',15,'--ink',700);b.st.forEach(([lo,hi,m],k)=>{s+=row(106+k*42,i=>i===m?(a[m]===x?'hit':'see'):i<lo||i>hi?'off':'')});
  $('fv').innerHTML=s;$('ft').textContent=l.at<0?`${x}: 배열에 없음`:`${x}: ${l.at}번 칸에 있음`;$('fd').textContent=`이진 탐색은 ${b.st.map(([lo,hi])=>hi-lo+1).join(', ')}칸으로 범위를 줄였습니다. 값이 없다는 것을 확인하는 데에는 순차 탐색이 ${a.length}번, 이진 탐색이 최대 4번 비교합니다.`})}

// ── 알고리즘: 정렬 ──
{const NM={sel:'선택 정렬',ins:'삽입 정렬',mrg:'병합 정렬',qck:'퀵 정렬'};let k='sel',seed=3,a0,a,r,i=0,c=0,w=0,hi=[];const el=$('qv');
 const draw=()=>{const n=a.length,z=520/n;el.innerHTML=a.map((v,j)=>re(20+j*z,250-v/n*220,z-Math.min(3,z*.2),v/n*220,hi.includes(j)?(hi.w?RED:ORG):i>=r.log.length?GRN:'light-dark(#9bb6d8,#4d6a92)')).join('')+pa('M16 250H544')+re(20,262,13,13,ORG)+tx(39,273,'비교','start',14)+re(140,262,13,13,RED)+tx(159,273,'쓰기','start',14);
  $('qt').textContent=`비교 ${c}번, 쓰기 ${w}번`;$('qd').textContent=i>=r.log.length?`정렬을 끝냈습니다. 전체 ${r.log.length}단계입니다.`:`전체 ${r.log.length}단계 가운데 ${i}단계입니다.`};
 const step=()=>{if(i>=r.log.length)return false;const m=Math.max(1,Math.round(r.log.length/600));for(let q=0;q<m&&i<r.log.length;q++){const e=r.log[i++];if(e[0]==='c'){c++;hi=[e[1],e[2]]}else{w++;a[e[1]]=e[2];hi=[e[1]];hi.w=true}}if(i>=r.log.length)hi=[];draw();return i<r.log.length};
 const reset=()=>{run.set(false);a=[...a0];r=CP.sort(k,a0);i=c=w=0;hi=[];draw()};
 const make=()=>{const n=R('qN');a0=CP.order($('qO').value,n,seed);$('qb').innerHTML=Object.keys(NM).map(q=>{const x=CP.sort(q,a0),b=CP.sortBound(q,n);return`<tr><td>${NM[q]}</td><td><b>${x.c}</b></td><td>${x.w}</td><td>${b[0]} / ${f1(b[1],4)} / ${b[2]}</td></tr>`}).join('');reset()};
 const run=looper('qv','qR',['정렬 시작','멈춤'],step,()=>45);const st=$('qR').onclick;$('qR').onclick=()=>{if(i>=r.log.length)reset();st()};
 modes('qM',m=>{k=m;reset()});$('q1').onclick=()=>{run.set(false);step()};$('qE').onclick=()=>{run.set(false);while(step());};$('qO').onchange=make;$('qN').oninput=make;$('qX').onclick=()=>{seed++;$('qO').value='rand';make()};make()}
});

inPage('comm',()=>{
// ── 통신: UART ──
{const SAY={65:"'A'",85:"'U'",53:"'5'"};bind('rB rP rR rE',()=>{const v=+$('rB').value,par=$('rP').value,bd=+$('rR').value,e=R('rE')/100,b=CP.uart(v,par),n=b.length,q=CP.receive(b,e,par),z=506/(n+1.1),X=t=>28+t*z,Y=d=>d?62:112;
  let d=`M10 62H${X(0)}V112`;b.forEach((x,i)=>{d+=`${i&&x!==b[i-1]?`V${Y(x)}`:''}H${X(i+1)}`});d+=`V112H552`;
  const nm=i=>i===0?'시작':i===n-1?'정지':par!=='n'&&i===9?'패리티':'D'+(i-1);
  $('rv').innerHTML=b.map((x,i)=>(i%2?'':re(X(i),34,z,106,'var(--panel)'))+tx(X(i)+z/2,28,nm(i),'middle',12.5,i===0||i>8?'--blue':'--soft')+tx(X(i)+z/2,134,x,'middle',16,'--ink',700,MONO)).join('')+pa(d,'var(--ink)',3)
   +q.at.map((t,k)=>{const good=q.got[k]===b[k]&&Math.floor(t)===k;return pa(`M${X(t)} 46V118M${X(t)} 140V152`,good?GRN:RED,2,'stroke-dasharray="4 3"')+ci(X(t),164,11,good?GRN:RED)+tx(X(t),169,q.got[k],'middle',14,'#fff',700)}).join('')
   +tx(20,200,'점선: 수신기가 비트를 판정하는 시각','start',14,'--soft')+tx(20,224,`보낸 값 ${bin(v)} (0x${hex(v)})`,'start',15,'--ink',400)+tx(20,247,`받은 값 ${bin(q.byte)} (0x${hex(q.byte)})`,'start',15,q.byte===v?'--ink':'--red',700);
  const bad=!q.frame||q.parity===false||q.byte!==v,rate=bd/n;$('rt').textContent=!bad?'정상으로 받음':!q.frame?'정지 비트 오류 검출':q.parity===false?'패리티 오류 검출':'값이 틀렸지만 검출하지 못함';
  $('rd').textContent=`한 비트는 ${f1(1e6/bd)}µs, 한 프레임은 ${n}비트로 ${f1(n*1e6/bd)}µs입니다. 1초에 최대 ${nf(rate)}바이트를 보냅니다. 마지막 비트의 판정 위치는 이상적인 자리에서 ${f1(Math.abs(n-.5-q.at[n-1])*100,2)}% 벗어났습니다. 50%에 가까워지면 이웃 비트를 읽습니다.`})}

// ── 통신: 비트를 뒤집어 보는 오류 검출 ──
{const D=[0x48,0x69],P=CP.parity(D),S=CP.sum(D),C=CP.crc8(D);let e=Array(33).fill(0);const el=$('pv');
 const get=(o,n)=>{let v=0;for(let i=0;i<n;i++)v=v<<1|e[o+i];return v};
 const draw=()=>{const d=[D[0]^get(0,8),D[1]^get(8,8)],p=P^e[16],s=S^get(17,8),c=C^get(25,8),ch=v=>v>32&&v<127?esc(String.fromCharCode(v)):'?',any=e.some(Boolean),dat=get(0,16)>0,x=(o,n)=>get(o,n)>0;
  const R1=(X,Y,v,o,n)=>Array.from({length:n},(_,i)=>{const b=v>>n-1-i&1,f=e[o+i];return key(o+i,`${o+i}`,cell(X+i*32,Y,32,34,b,{f:f?RED:'var(--bg)',c:f?'#fff':'--ink',z:18}),f)}).join('');
  const lines=[[16,P,p,CP.parity(d),1,'패리티'],[17,S,s,CP.sum(d),8,'합계'],[25,C,c,CP.crc8(d),8,'CRC-8']],t=lines.map(([o,,r,m,n])=>({err:dat||x(o,n),found:r!==m}));
  el.innerHTML=tx(24,24,`자료 2바이트: 받은 글자 ${ch(d[0])}${ch(d[1])}`,'start',15,'--ink',700)+R1(24,34,d[0],0,8)+R1(280,34,d[1],8,8)+pa('M280 28V74','var(--ink)',3)
   +lines.map(([o,,r,m,n,nm],i)=>{const y=96+i*66,q=t[i];return tx(24,y+22,nm,'start',15,'--ink',700)+R1(104,y,r,o,n)+tx(372,y+14,`다시 계산: ${n===1?m:bin(m)}`,'start',13.5,'--soft')+tx(372,y+34,q.found?'오류 검출':q.err?'오류를 놓침':'이상 없음','start',15.5,q.found?GRN:q.err?RED:'--ink',700)}).join('');
  $('pt').textContent=any?`뒤집은 비트 ${e.reduce((a,b)=>a+b,0)}개`:'오류 없음';const miss=lines.map((l,i)=>t[i].err&&!t[i].found?l[5]:'').filter(Boolean);
  $('pd').textContent=!any?'그림의 비트를 눌러 0과 1을 바꿔 보세요. 전송 중에는 자료와 검사값의 비트가 모두 바뀔 수 있습니다.':miss.length?`오류를 놓친 방법: ${miss.join(', ')}. 받은 검사값과 다시 계산한 값이 우연히 같습니다.`:'오류가 있는 자료나 검사값을 모두 검출했습니다.'};
 const set=l=>{e=Array(33).fill(0);l.forEach(i=>e[i]=1);draw()};press(el,k=>{e[k]^=1;draw()});
 // CRC가 놓치는 오류: 생성 다항식 1 0000 0111을 자료 끝의 비트에 맞춘 것. 패리티와 합계의 검사값은 그대로 둔다
 const PRE={none:[],one:[4],two:[],burst:[5,6,8,9,10],crc:[4,10,11,12]};modes('pM',m=>set(PRE[m]));
 // 두 비트: 두 바이트의 같은 자리에서 값이 서로 다른 비트를 고르면 하나는 늘고 하나는 줄어 합계가 그대로다
 for(let i=0;i<8;i++)if((D[0]^D[1])>>7-i&1){PRE.two=[i,i+8];break}draw()}

// ── 통신: CRC 계산 ──
bind('xB',()=>{const v=Math.round(N('xB')),o=CP.divide(v),sp=t=>t.slice(0,8)+' '+t.slice(8);
  $('xs').textContent=[`    ${sp(bin(v<<8,16))}   자료 뒤에 0을 8개 붙임`,...o.slice(0,-1).flatMap(([,k],i)=>['XOR '+sp(' '.repeat(7-k)+'100000111'+' '.repeat(k)),'  = '+sp(bin(o[i+1][0],16))])].join('\n');const c=o[o.length-1][0];$('xr').textContent=`나머지 ${bin(c)} = 0x${hex(c)}`;$('xd').textContent=`XOR을 ${o.length-1}번 했습니다. 이 나머지가 CRC-8 검사값입니다. 자료 뒤에 붙여 보내면 수신기의 나눗셈은 나머지가 0이 됩니다.`});
{const draw=()=>{const b=[...new TextEncoder().encode($('xT').value)];$('xb').innerHTML=Object.entries(CP.CRCS).map(([n,c])=>`<tr><td>${n}</td><td><code>0x${hex(c.poly,c.w/4)}</code></td><td><code>0x${hex(CP.crc(b,c),c.w/4)}</code></td><td><code>0x${hex(c.check,c.w/4)}</code></td></tr>`).join('');$('xn').textContent=`입력은 ${b.length}바이트입니다.`};$('xT').oninput=draw;draw()}

// ── 통신: 재전송 ──
{let seed=5;const go=()=>{const p=10**+$('wP').value,d=Math.round(N('wD',1)),o=N('wO'),r=N('wR',1),w=N('wW')/1000,q=CP.arq(p,d,o,r,w),B=CP.best(p,o,r,w,2048),X=v=>62+Math.log2(v)/11*470,top=Math.max(B[1],1),Y=v=>170-v/top*122;$('wP').parentNode.querySelector('b').textContent=f1(p,2);
  let s='';for(let i=0;i<=110;i++){const v=2**(i/10);s+=(i?'L':'M')+X(v).toFixed(1)+' '+Y(CP.arq(p,v,o,r,w).eff).toFixed(1)}
  // 프레임마다 성공할 때까지 시도한 결과를 칸으로 그린다
  const runs=CP.arqRun(p,q.L,12,CP.rng(seed)),many=CP.arqRun(p,q.L,2000,CP.rng(seed+99)),avg=many.reduce((a,b)=>a+b,0)/2000;let k=0,g='';runs.forEach((n,i)=>{for(let j=1;j<=n&&k<49;j++,k++)if(k<48){const x=22+k%24*21.6,y=240+Math.floor(k/24)*30;g+=re(x,y,19,22,j===n?GRN:RED,'none',3)+tx(x+9.5,y+16,i+1,'middle',12.5,'#fff',700)}});
  $('wv').innerHTML=[0,.5,1].map(m=>pa(`M62 ${Y(top*m)}H532`,'var(--line)',1)+tx(55,Y(top*m)+5,f1(top*m),'end',12.5,'--soft')).join('')+pa('M62 40V170H532')+[1,4,16,64,256,1024].map(v=>tx(X(v),188,v,'middle',13,'--soft')).join('')+tx(20,24,'실제 전송 속도 (bit/s)','start',14)+tx(532,206,'프레임 하나의 자료 (바이트)','end',13,'--soft')+pa(s,'var(--red)',3)+ci(X(d),Y(q.eff),6.5,'var(--ink)')+pa(`M${X(B[0])} ${Y(B[1])-10}v-12`,GRN,3)+tx(X(B[0]),22,`최적 ${B[0]}`,'middle',13.5,GRN,700)
   +tx(20,230,'프레임 12개의 전송: 초록은 성공, 빨강은 실패','start',14)+g+(k>48?tx(540,316,'…','end',16):'');
  $('wt').textContent=`실제 속도 ${f1(q.eff)}bit/s (${f1(q.eff/r*100)}%)`;$('wd').textContent=`프레임은 ${nf(q.L)}비트이고, 오류 없이 도착할 확률은 (1 − ${f1(p,2)})${sup(q.L)} = ${f1(q.ok*100)}%입니다. 평균 ${f1(q.tries)}번 시도합니다. 프레임 2,000개의 모의 전송에서는 평균 ${f1(avg)}번입니다. 한 번 시도에 ${f1(q.t*1000)}ms가 걸립니다.`};
 bind('wP wD wO wR wW',go);$('wX').onclick=()=>{seed++;go()}}
});

inPage('neural',()=>{
// ── 신경망: 뉴런 하나 ──
{const D=[[-1.5,-.4,0],[-.8,-1.2,0],[-.3,.2,0],[.4,-1.5,0],[1.4,.3,1],[.5,1.1,1],[1.6,1.5,1],[-.6,1.7,1]];let act='sig',sel=6;const el=$('nvw'),F={step:z=>+(z>=0),sig:CP.sig,relu:z=>Math.max(0,z)},X=v=>412+v*62,Y=v=>158-v*62;
 const draw=()=>{const w=['w1','w2','w0'].map(i=>+$(i).value);for(const i of['w1','w2','w0'])$(i).parentNode.querySelector('b').textContent=mi((+$(i).value).toFixed(2));const f=F[act],z=(a,b)=>w[0]*a+w[1]*b+w[2],q=D[sel],zs=z(q[0],q[1]),ys=f(zs);let s='';
  for(let i=0;i<14;i++)for(let j=0;j<14;j++){const a=-2.1+i*.3+.15,b=-2.1+j*.3+.15,v=act==='relu'?Math.min(1,f(z(a,b))/2):f(z(a,b)),t=act==='relu'?v:Math.abs(v-.5)*2;s+=`<rect x="${(X(a)-9.3).toFixed(1)}" y="${(Y(b)-9.3).toFixed(1)}" width="18.6" height="18.6" fill="${act==='relu'||v>=.5?RED:BLU}" fill-opacity="${(t*.42).toFixed(2)}"/>`}
  // z = 0인 직선을 그림 안에서 자른다
  let ln='';if(Math.abs(w[0])+Math.abs(w[1])>1e-6){const p=[],K=2.1,put=(a,b)=>{if(Math.abs(a)<=K+1e-9&&Math.abs(b)<=K+1e-9&&!p.some(o=>Math.hypot(o[0]-a,o[1]-b)<1e-6))p.push([a,b])};for(const k of[-K,K]){if(w[1])put(k,-(w[0]*k+w[2])/w[1]);if(w[0])put(-(w[1]*k+w[2])/w[0],k)}if(p.length>1)ln=pa(`M${X(p[0][0])} ${Y(p[0][1])}L${X(p[1][0])} ${Y(p[1][1])}`,'var(--ink)',3.5)}
  s=re(X(-2.1),Y(2.1),260.4,260.4,'var(--bg)','var(--line)')+`<g shape-rendering="crispEdges">${s}</g>`+ln+pa(`M${X(-2.1)} ${Y(0)}H${X(2.1)}M${X(0)} ${Y(2.1)}V${Y(-2.1)}`,'var(--soft)',1)+tx(X(2.1)-4,Y(0)+17,'x₁','end',14,'--soft')+tx(X(0)+6,Y(2.1)+15,'x₂','start',14,'--soft')
   +D.map((p,i)=>key(i,`(${p[0]}, ${p[1]})`,ci(X(p[0]),Y(p[1]),i===sel?11:8,p[2]?RED:BLU,i===sel?'var(--ink)':'#fff',i===sel?4:2),i===sel)).join('');
  const nd=(x,y,t,v)=>ci(x,y,24,'var(--bg)','var(--ink)')+tx(x,y+5,v,'middle',14.5,'--ink',700)+tx(x,y-31,t,'middle',14,'--soft');
  s+=arr(58,92,133,146)+arr(58,228,133,172)+tx(97,104,mi(w[0].toFixed(1)),'start',14,'--red',700)+tx(97,226,mi(w[1].toFixed(1)),'start',14,'--red',700)+nd(36,80,'x₁',mi(q[0]))+nd(36,240,'x₂',mi(q[1]))+nd(156,158,'z',mi(zs.toFixed(2)))+arr(156,258,156,184)+tx(156,278,`b = ${mi(w[2].toFixed(1))}`,'middle',14,'--red',700)+arr(180,158,220,158)+nd(244,158,'출력',ys.toFixed(2))+tx(200,146,'f','middle',14,'--ink',700)+tx(20,308,'고른 점의 계산','start',13.5,'--soft');
  el.innerHTML=s;const good=D.filter(p=>(act==='relu'?z(p[0],p[1])>0:f(z(p[0],p[1]))>=.5)===!!p[2]).length,L=CP.neuron(w,D).L;
  $('nt1').textContent=`바르게 나눈 점 ${good}/8, 손실 ${L.toFixed(3)}`;$('nd1').textContent=`z = ${mi(w[0].toFixed(2))} × ${mi(q[0])} + ${br(w[1].toFixed(2))} × ${br(q[1])} + ${br(w[2].toFixed(2))} = ${mi(zs.toFixed(2))}이고, 출력은 ${ys.toFixed(3)}입니다. 고른 점의 정답은 ${q[2]}입니다. 검은 선은 z = 0인 자리입니다. 손실은 시그모이드로 계산합니다.`};
 modes('nM',m=>{act=m;draw()});press(el,k=>{sel=+k;draw()});for(const i of['w1','w2','w0'])$(i).oninput=draw;
 $('nG').onclick=()=>{const w=['w1','w2','w0'].map(i=>+$(i).value);for(let k=0;k<10;k++){const g=CP.neuron(w,D).g;for(let i=0;i<3;i++)w[i]-=.5*g[i]}['w1','w2','w0'].forEach((i,k)=>$(i).value=w[k]);draw()};
 $('nZ').onclick=()=>{$('w1').value=-1;$('w2').value=.5;$('w0').value=.5;draw()};draw()}

// ── 신경망: 은닉층이 있는 신경망의 학습 ──
{let kind='xor',act='tanh',seed=3,net,data,test,loss,ep;const el=$('tvw'),X=v=>152+v*62,Y=v=>172-v*62;
 const draw=()=>{const q=26,d=4.2/q,pz=4.2*62/q;let s='';for(let j=0;j<q;j++)for(let i=0;i<q;i++){const a=-2.1+(i+.5)*d,b=2.1-(j+.5)*d,v=CP.predict(net,a,b,act);s+=`<rect x="${(X(a)-pz/2).toFixed(2)}" y="${(Y(b)-pz/2).toFixed(2)}" width="${pz.toFixed(2)}" height="${pz.toFixed(2)}" fill="${v>=.5?RED:BLU}" fill-opacity="${(.06+Math.abs(v-.5)*.8).toFixed(2)}"/>`}
  const acc=D=>D.filter(p=>(CP.predict(net,p[0],p[1],act)>=.5)===!!p[2]).length,pt=(D,t)=>D.filter(p=>Math.abs(p[0])<2.1&&Math.abs(p[1])<2.1).map(p=>t?ci(X(p[0]).toFixed(1),Y(p[1]).toFixed(1),4.5,'var(--bg)',p[2]?RED:BLU,2.4):ci(X(p[0]).toFixed(1),Y(p[1]).toFixed(1),6,p[2]?RED:BLU,'#fff',1.6)).join('');
  const L=loss[loss.length-1],top=Math.max(.8,...loss.slice(0,1)),x0=334,x1=544,GX=i=>x0+i/Math.max(1,loss.length-1)*(x1-x0),GY=v=>200-Math.min(top,v)/top*140,st=Math.max(1,Math.floor(loss.length/200));let c='';loss.forEach((v,i)=>{if(i%st===0||i===loss.length-1)c+=(c?'L':'M')+GX(i).toFixed(1)+' '+GY(v).toFixed(1)});
  el.innerHTML=re(X(-2.1),Y(2.1),260.4,260.4,'var(--bg)','var(--line)')+`<g shape-rendering="crispEdges">${s}</g>`+pt(test,1)+pt(data,0)+tx(22,30,'입력 공간과 판정','start',14,'--ink',700)+tx(x0,46,'손실','start',14,'--ink',700)+[0,.5].map(v=>pa(`M${x0} ${GY(v)}H${x1}`,'var(--line)',1)+tx(x0-6,GY(v)+5,v,'end',13,'--soft')).join('')+pa(`M${x0} 56V200H${x1}`)+pa(c,'var(--red)',2.8)+tx(x1,219,`학습 ${nf(ep)}회`,'end',13,'--soft')
   +ci(x0+6,246,6,'var(--soft)','#fff',1.6)+tx(x0+20,251,`학습용 ${acc(data)}/${data.length}`,'start',15)+ci(x0+6,274,4.5,'var(--bg)','var(--soft)',2.4)+tx(x0+20,279,`시험용 ${acc(test)}/${test.length}`,'start',15);
  const H=net.W.length;$('tt1').textContent=`손실 ${L.toFixed(3)}, 가중치 ${H*3+H+1}개`;const ok=acc(data)===data.length;
  $('td1').textContent=H===1&&kind==='xor'?'은닉 뉴런이 하나이면 경계가 평행한 직선이어서 이 배치를 모두 나눌 수 없습니다.':ok&&acc(test)<test.length?'학습용 점은 모두 맞히지만 시험용 점에서 틀립니다. 은닉 뉴런이 많고 자료가 적을 때 생기는 과적합입니다.':ok?'학습용 점을 모두 바르게 나눴습니다. 손실이 더 줄면 경계 근처의 출력이 0이나 1에 가까워집니다.':ep?'틀린 점이 남았습니다. 손실이 더 줄지 않으면 가중치를 새로 뽑거나 은닉 뉴런을 늘려 보세요.':'‘학습 시작’을 누르면 학습용 점으로 가중치를 고칩니다.'};
 const lr=()=>[.03,.1,.3,1,3,10][+$('tL').value],show=()=>{$('tL').parentNode.querySelector('b').textContent=lr()},reset=()=>{run.set(false);data=CP.points(kind,24,11);test=CP.points(kind,24,29);net=CP.net(R('tH'),seed);loss=[CP.grad(net,data,act).L];ep=0;draw()};
 const many=n=>{for(let i=0;i<n;i++){CP.train(net,data,lr(),act);ep++;if(ep<400||ep%10===0)loss.push(CP.grad(net,data,act).L)}draw();return ep<5000};
 const run=looper('tvw','tR',['학습 시작','멈춤'],()=>many(10),()=>50);$('t1').onclick=()=>{run.set(false);many(1)};$('tZ').onclick=()=>{seed++;reset()};
 modes('tM',m=>{kind=m;reset()});$('tA').onchange=()=>{act=$('tA').value;reset()};$('tH').oninput=reset;$('tL').oninput=show;show();reset()}
bind('lA lB lC',()=>{const s=['lA','lB','lC'].map(i=>Math.round(N(i,1))),p=CP.params(s),m=CP.macs(s);$('lt').textContent=`가중치와 편향 ${nf(p)}개, 곱셈 ${nf(m)}번`;$('ld').textContent=`${nf(s[1])} × (${nf(s[0])} + 1) + ${nf(s[2])} × (${nf(s[1])} + 1) = ${nf(p)}입니다. 32비트 부동소수점으로 ${nf(p*4)}바이트, 8비트 정수로 ${nf(p)}바이트가 필요합니다.`});
});
}
