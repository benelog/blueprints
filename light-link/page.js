// 빛 통신기 페이지: 첫 화면의 모의실험, 회로도, 조립 그림, 원리 절의 계산기. 계산은 link.js에 있다
{
const L=LINK,enc=new TextEncoder(),still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,num=(i,lo,hi)=>{const v=parseFloat($(i).value);return Math.max(lo,Math.min(hi,Number.isFinite(v)?v:lo))};
const sg=(v,n=3)=>v===0?'0':Math.abs(v)>=100?String(Math.round(v)):String(+v.toPrecision(n)),pct=v=>v<5e-4?'0%':v>.9995&&v<1?'99.9%':(v*100).toFixed(v<.1?1:0)+'%',hex=v=>'0x'+v.toString(16).toUpperCase().padStart(2,'0');
const tx=(x,y,s,{a='start',z=15,w=400,c='var(--ink)'}={})=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
const line=(p,c,w=2.5,o='')=>`<path d="M${p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${o}/>`;
const slide=(i,f)=>{const e=$(i),b=e.closest('label').querySelector('b'),u=()=>{b.textContent=e.dataset.u?e.value+e.dataset.u:f(+e.value)};e.addEventListener('input',u);u()};
// 자료를 최대 n바이트로 자른다. 글자의 중간에서 자르지 않는다
const cut=(s,n)=>{let o=[];for(const c of s){const b=[...enc.encode(c)];if(o.length+b.length>n)break;o.push(...b)}return o};
const fig=(name,s)=>$(name).innerHTML=s;

// ── 첫 화면 ── 거리와 잡음을 바꾸면 프로그램과 같은 방법으로 프레임을 보내고 판정한다
{const INK='#17160f',t=(x,y,s,o={})=>tx(x,y,s,{c:INK,...o});let mode='none',seed=3,tries=[],at=0,timer=0,shown=1;
 const run=()=>{const bytes=cut($('hT').value||' ',6),fr=L.frame(L.DATA,0,bytes),ack=L.frame(L.ACK,0,[]),d=+$('hD').value,noise=+$('hN').value,mv=L.swing(d),r=L.rng(seed*977+Math.round(d*10)*31+noise),T=L.frameMs(bytes.length);tries=[];
  for(let n=1;n<=L.maxTries;n++){const cover=mode==='all'?()=>true:mode==='part'&&n===1?x=>x>T*.45&&x<T*.75:null,w=L.receive(fr,{mv,noise,rnd:r,cover}),x=L.decode(w.v),good=x.state==='ok'&&x.bytes.join()===fr.join();let state=good?'ok':x.state==='none'?'none':'crc';
   if(good){const y=L.decode(L.receive(ack,{mv,noise,rnd:r,cover:mode==='all'?cover:null}).v);if(!(y.state==='ok'&&y.bytes[0]===ack[0]))state='ack'}
   tries.push({w,x,state,cover});if(state==='ok')break}
  const name={ok:'전달',none:'신호 못 찾음',crc:'CRC 오류',ack:'응답 못 받음'};
  $('hA').innerHTML=tries.map((x,i)=>`<button data-i="${i}">${i+1}번째: ${name[x.state]}</button>`).join('');
  const last=tries.at(-1),ok=last.state==='ok',n=tries.length,ms=(n-1)*L.failed(bytes.length)+(ok?L.exchange(bytes.length):L.failed(bytes.length));
  $('hS').textContent=`${d}m에서 밝을 때와 어두울 때의 전압 차이는 ${sg(mv)}mV입니다. `+(ok?`${n}번째 시도에 확인 응답을 받았고 ${(ms/1000).toFixed(2)}초가 걸렸습니다.`:`${n}번 모두 응답이 없어 전송에 실패했습니다.`)+(tries.some(x=>x.state==='ack')?' 응답만 사라졌을 때는 같은 번호의 프레임을 다시 보내고, 받는 쪽은 겹친 자료를 버립니다.':'');
  st={bytes,fr,d,mv,noise,T};clearTimeout(timer);at=0;const step=()=>{play();if(at<tries.length-1)timer=setTimeout(()=>{at++;step()},still()?0:1500)};if(still())at=tries.length-1;still()?play():step()};
 let st;
 const play=()=>{const t0=performance.now();const f=n=>{shown=still()?1:Math.min(1,(n-t0)/900);draw();if(shown<1)raf=requestAnimationFrame(f)};cancelAnimationFrame(raf);f(t0)};let raf=0;
 const draw=()=>{const{bytes,fr,d,mv,T}=st,q=tries[at],x=q.x,X0=70,PW=600,y0=196,PH=130;$('hA').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===at));
  // 장치 두 대
  const bx=130+Math.min(1,d/6)*330,dev=(x,y,flip)=>`<g transform="translate(${x} ${y})${flip?' scale(-1 1)':''}"><rect x="-84" y="-44" width="74" height="88" rx="8" fill="#274690"/><path d="M-10 -44v88" stroke="#fff6d6" stroke-width="8"/><rect x="-7" y="${flip?-26:12}" width="24" height="13" rx="2" fill="${INK}"/><circle cx="-1" cy="${flip?18:-20}" r="7" fill="${flip?'#7c1a14':'#ff2a20'}"/></g>`;
  const op=Math.min(.75,.12+.16*Math.max(0,Math.log10(mv))),dim=q.cover;let s=`<path d="M${106} 62L${bx} ${62-Math.min(34,12+d*4)}V${62+Math.min(34,12+d*4)}z" fill="#e0241c" opacity="${op.toFixed(2)}"/>`+dev(100,82)+dev(bx+20,82,1)+`<path d="M100 142H${bx+20}M100 136v12M${bx+20} 136v12" stroke="${INK}" stroke-width="1.6"/>`+t((120+bx)/2,160,d+'m',{a:'middle',z:17,w:700})+t(54,30,'보내는 쪽',{a:'middle',z:15})+t(bx+68,30,'받는 쪽',{a:'middle',z:15});
  if(dim)s+=`<rect x="${(100+bx)/2-9}" y="28" width="18" height="76" rx="9" fill="#e8b98c" stroke="${INK}" stroke-width="2"/>`;
  // 수신 파형
  const v=q.w.v,hi=Math.max(...v),lo=Math.min(...v),a=Math.max(0,lo-(hi-lo)*.12),b=Math.max(a+30,hi+(hi-lo)*.12),cx=ms=>X0+ms/T*PW,cy=m=>y0+PH-(m-a)/(b-a)*PH,step=[10,20,50,100,200,500,1000,2000].find(k=>(b-a)/k<=4)||2000;
  s+=t(X0,y0-10,'받는 쪽 센서의 전압 (mV)',{z:15,w:700})+`<rect x="${X0}" y="${y0}" width="${PW}" height="${PH}" fill="#fffdf4"/>`;
  for(let k=Math.ceil(a/step)*step;k<=b;k+=step)s+=`<path d="M${X0} ${cy(k).toFixed(1)}h${PW}" stroke="#ddd8c4"/>`+t(X0-6,cy(k)+5,k,{a:'end',z:13.5});
  if(q.cover){let p=null;for(let m=0;m<=T;m++){const c=q.cover(m);if(c&&p===null)p=m;if((!c||m>=T-1)&&p!==null){s+=`<rect x="${cx(p).toFixed(1)}" y="${y0}" width="${(cx(m)-cx(p)).toFixed(1)}" height="${PH}" fill="#e8b98c" opacity=".55"/>`;p=null}}}
  const base=L.bias+0,mid=(base+base+mv)/2;if(mid<b)s+=`<path d="M${X0} ${cy(mid).toFixed(1)}h${PW}" stroke="#1550a8" stroke-width="1.6" stroke-dasharray="7 5"/>`;
  const pts=v.map((m,i)=>[(i-q.w.lead)*q.w.dt+q.w.ph,m]).filter(p=>p[0]>=0&&p[0]<=T*shown);if(pts.length>1)s+=line(pts.map(([m,k])=>[cx(m),cy(k)]),'#e0241c',1.7);
  // 비트
  const N=fr.length*8,s0=L.sync.length,wb=PW*2/(s0+2*N),xb=i=>X0+(s0+2*i)/(s0+2*N)*PW,yb=y0+PH+52,lab=fr.map((_,i)=>i===0?'머리':i===fr.length-1?'CRC':'');
  s+=`<rect x="${X0}" y="${yb-32}" width="${(xb(0)-X0-2).toFixed(1)}" height="22" fill="#8b8672"/>`+t(X0+(xb(0)-X0)/2,yb+8,'시작',{a:'middle',z:13.5});
  fr.forEach((_,i)=>{const u=xb(i*8),m=xb(i*8+8);s+=`<rect x="${u.toFixed(1)}" y="${yb-32}" width="${(m-u-2).toFixed(1)}" height="22" fill="${i===0?'#274690':i===fr.length-1?'#1f7a4d':'#fff6d6'}" stroke="${INK}"/>`+(lab[i]?t((u+m)/2,yb-16,lab[i],{a:'middle',z:13.5,w:700,c:'#fff'}):'')});
  let k=1;for(const c of $('hT').value){const n=enc.encode(c).length;if(k-1+n>bytes.length)break;s+=t((xb(k*8)+xb((k+n)*8))/2-1,yb-15,c.replace(/&/g,'&amp;').replace(/</g,'&lt;'),{a:'middle',z:16,w:700});k+=n}
  const bit=(l,i)=>l[i>>3]===undefined?null:l[i>>3]>>7-i%8&1,row=(y,l,ref)=>Array.from({length:N},(_,i)=>{const g=bit(l,i);if(g===null||shown<(s0+2*i+2)/(s0+2*N))return'';const e=ref&&g!==bit(ref,i);return`<rect x="${(xb(i)+.6).toFixed(1)}" y="${y}" width="${(wb-1.2).toFixed(1)}" height="24" fill="${e?'#e0241c':g?INK:'#fffdf4'}" stroke="${e?'#e0241c':INK}" stroke-width=".8"/>`}).join('');
  s+=t(X0-6,yb+36,'보냄',{a:'end',z:14.5})+row(yb+18,fr)+t(X0-6,yb+68,'받음',{a:'end',z:14.5})+(x.state==='none'?(shown<1?'':t(xb(0),yb+68,'시작 표시를 찾지 못했습니다',{z:15.5,w:700,c:'#c8201c'})):row(yb+50,x.bytes,fr));
  let bad=0;if(x.state!=='none')for(let i=0;i<N;i++){const g=bit(x.bytes,i);if(g===null||g!==bit(fr,i))bad++}
  const got=x.bytes.at(-1),want=x.bytes.length>1?L.crc8(x.bytes.slice(0,-1)):0,verdict=q.state==='none'?['버림: 신호로 보지 않음','#8b2a20']:x.state==='head'?['버림: 머리가 손상됨','#c8201c']:q.state==='crc'?[`버림: CRC 계산값 ${hex(want)}, 받은 값 ${hex(got)}`,'#c8201c']:q.state==='ack'?['받음: 응답이 사라져 다시 보냄','#9a6a00']:[`받음: CRC ${hex(got)} 일치, 응답 보냄`,'#1f7a4d'];
  if(shown>=1)s+=`<rect x="${X0}" y="${yb+92}" width="${PW}" height="42" rx="6" fill="${verdict[1]}"/>`+t(X0+16,yb+119,`${at+1}번째 시도`,{z:17,w:700,c:'#fff'})+t(X0+PW-16,yb+119,verdict[0],{a:'end',z:17,w:700,c:'#fff'})+t(X0,yb+156,x.state==='none'?'':`틀린 비트 ${bad}개`,{z:15})+t(X0+PW,yb+156,'파란 파선은 가운데 전압, 빨간 칸은 틀린 비트',{a:'end',z:14});
  $('hs').innerHTML=s};
 $('hA').onclick=e=>{const b=e.target.closest('button');if(b){clearTimeout(timer);at=+b.dataset.i;play()}};
 $('hC').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){mode=b.dataset.c;$('hC').querySelectorAll('[data-c]').forEach(x=>x.setAttribute('aria-pressed',x===b))}else seed++;run()};
 let wait;const soon=()=>{clearTimeout(wait);wait=setTimeout(run,120)};for(const i of['hT','hD','hN'])$(i).addEventListener('input',soon);
 slide('hD',v=>v+'m');slide('hN',v=>v+'mV');run();window.__light={get tries(){return tries},run}}

// ── 회로도 ── 전선과 핀의 좌표는 parts.js의 SCHEM에 있다
{const {I,w,dot,gnd,t,lab,g,box,rv,cv,rh,ledv,btn,pinL,pinR,up}=schematicKit(PARTS),p=SCHEM.pins,at=k=>p[k],mid=(a,b,i)=>(at(a)[i]+at(b)[i])/2;
 let s=SCHEM.wires.map(q=>w(...q)).join('')+SCHEM.v33.map(([x,y])=>up(x,y,'3.3V')).join('')+SCHEM.gnd.map(([x,y])=>gnd(x,y)).join('')+dot(250,250)+dot(370,250);
 const inX=at('U1.34')[0],outX=at('U1.19')[0],top=at('U1.3V3')[1],bot=at('U1.GND')[1];
 s+=g('U1',box(inX,top,outX-inX,bot-top)+t((inX+outX)/2,(top+bot)/2-6,'U1','middle')+t((inX+outX)/2,(top+bot)/2+16,'ESP32-WROOM-32E','middle','--soft',14)+['34','23'].map(n=>pinL(...at('U1.'+n),n)).join('')+['19','21','22'].map(n=>pinR(...at('U1.'+n),n)).join('')+t(600,top+20,'3V3','middle')+t(600,bot-9,'GND','middle'),inX,top,outX-inX,bot-top);
 // 포토트랜지스터: 위가 C, 아래가 E
 const[qx,q1]=at('Q1.C'),q2=at('Q1.E')[1],m=(q1+q2)/2,bx=qx-22;s+=g('Q1',w([qx,q1],[qx,m-24],[bx,m-9])+w([bx,m+9],[qx,m+24],[qx,q2])+w([bx,m-20],[bx,m+20])+`<path d="M${qx} ${m+24}l-13-2 7-9z" fill="var(--ink)"/><circle cx="${qx-10}" cy="${m}" r="30" ${I}/><path ${I} d="M${qx-76} ${m-30}l24 14M${qx-76} ${m-10}l24 14"/><path d="M${qx-50} ${m-15}l-11-1 5-9zM${qx-50} ${m+5}l-11-1 5-9z" fill="var(--ink)"/>`+lab(qx+28,m-2,'Q1','TEPT5600')+t(qx+8,q1+12,'C','start','--soft',14)+t(qx+8,q2-2,'E','start','--soft',14),qx-80,q1,170,q2-q1);
 s+=rv('R3','100kΩ',at('R3.2')[0],at('R3.2')[1],at('R3.1')[1])+rv('R2','10kΩ',at('R2.1')[0],at('R2.1')[1],at('R2.2')[1])+cv('C1','1nF',at('C1.1')[0],at('C1.1')[1],at('C1.2')[1]);
 s+=btn('SW1','보내기',at('SW1.2')[0],at('SW1.1')[0],at('SW1.1')[1]);
 for(const[r,v,l,n]of[['R1','100Ω','LED1','송신 624nm'],['R4','330Ω','LED2','받음'],['R5','330Ω','LED3','재전송']])s+=rh(r,v,at(r+'.1')[0],at(r+'.2')[0],at(r+'.1')[1])+ledv(l,n,at(l+'.A')[0],at(l+'.A')[1],at(l+'.K')[1]);
 $('sch').innerHTML=s}
drawBoard(PARTS,LAYOUT);drawSolder(LAYOUT);drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'light-link-parts','(위 부품은 한 대 분량. 하우징: M3×10 볼트와 너트 2개, M3×12 태핑 나사 4개)');
const pick=setupPick(PARTS,'Q1');light3d($('v3'),pick);partPictures(partStudio(PARTS,LAYOUT,lightBuild));housingPage(HOUSING);
$('cc').onclick=async()=>{const s=$('src').textContent;try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}$('cc').textContent='복사했습니다';setTimeout(()=>$('cc').textContent='프로그램 복사',1800)};
$('logA').textContent='응답 없음: 1번째 시도\n보냄: 프레임 5개, 시도 6번, 1684ms';
$('logB').textContent='오류: CRC가 맞지 않아 버림\n받음: 안녕하세요. 빛으로 보낸 글자입니다. (밝기 차이 324, 여유 265, CRC 오류 1)';

// ── 조립 그림 ──
{const led=(x,c,a,b,la,lb,n)=>`<path d="M${x-26} 122V${a}M${x+26} 122V${b}" stroke="#8b8b86" stroke-width="6" stroke-linecap="round"/><path d="M${x-44} 112V70a44 44 0 0 1 88 0v42z" fill="${c}" stroke="#17160f" stroke-width="2"/><path d="M${x-46} 108h98v14h-98z" fill="${c}" stroke="#17160f" stroke-width="2"/>`+tx(x-34,a+4,la,{a:'end',z:15,w:700})+tx(x+36,b-10,lb,{z:15,w:700})+tx(x,22,n,{a:'middle',z:16,w:700});
 $('figQ1').innerHTML=`<svg viewBox="0 0 360 220" role="img" aria-label="포토트랜지스터와 LED의 다리">${led(90,'#dbe8f5',168,196,'C','E','Q1 센서')+led(270,'#ff8d84',168,196,'−','+','LED1')+tx(90,216,'짧은 쪽을 3.3V에',{a:'middle',z:14})+tx(270,216,'짧은 쪽을 GND에',{a:'middle',z:14})}</svg><figcaption>둘 다 투명한 5mm 몸통이고, 왼쪽의 짧은 다리가 테두리의 평평한 쪽입니다. 센서는 짧은 다리를 3.3V에, LED는 짧은 다리를 GND에 연결합니다.</figcaption>`;
 const dev=(x,f)=>`<g transform="translate(${x} 0) scale(${f} 1)"><rect x="-52" y="44" width="46" height="132" rx="6" fill="#274690"/><path d="M-6 44v132" stroke="#f0c419" stroke-width="7"/></g>`;
 $('figAim').innerHTML=`<svg viewBox="0 0 360 220" role="img" aria-label="위에서 본 두 대의 배치">${dev(62,1)+dev(298,-1)}<path d="M66 80L276 58V102z" fill="#e0241c" opacity=".3"/><path d="M294 140L84 118v44z" fill="#e0241c" opacity=".3"/><circle cx="63" cy="80" r="7" fill="#ff2a20"/><circle cx="297" cy="140" r="7" fill="#ff2a20"/><path d="M60 133h26v14H60zM274 73h26v14h-26z" fill="#17160f"/><path d="M66 80H276M294 140H84" stroke="var(--ink)" stroke-dasharray="5 5"/>${tx(180,30,'위에서 본 모습',{a:'middle',z:15,w:700})+tx(180,203,'처음에는 1m',{a:'middle',z:15})}</svg><figcaption>두 상자의 앞판을 평행하게 놓습니다. LED1의 빛이 상대의 차광통에 들어가도록, 한쪽씩 좌우로 돌리며 밝기 차이가 가장 큰 방향에서 멈춥니다.</figcaption>`}

// ── 거리와 판정 전압 ──
const hoodL=L.hood(HOUSING.hood(Housing.defaults(HOUSING)));
{const X0=64,X1=540,Y0=300,Y1=24,ld=d=>X0+(Math.log10(d)-Math.log10(.2))/(Math.log10(6)-Math.log10(.2))*(X1-X0),ly=v=>Y0-(Math.log10(Math.max(1,Math.min(1e4,v))))/4*(Y0-Y1);
 const f=()=>{const d=+$('dD').value,k=$('dK').value,off=num('dO',0,15),noise=num('dN',1,100),lx=num('dL',0,2000),hood=$('dH').checked,mv=L.swing(d,k,off),amb=L.ambient(lx,hood?hoodL.hood:hoodL.bare,k),dark=L.bias+amb,hi=dark+mv,mid=dark+mv/2,p=L.ber(mv,noise),fl=L.flicker(amb,.15),ok=L.okFlicker(mv,noise,fl,12),five=5*noise*Math.sqrt(2/L.used)/L.settle();
  let o='';for(const v of[1,10,100,1000,10000])o+=`<path d="M${X0} ${ly(v)}H${X1}" stroke="var(--line)"/>`+tx(X0-6,ly(v)+5,v,{a:'end',z:14});for(const v of[.2,.5,1,2,5])o+=`<path d="M${ld(v)} ${Y1}V${Y0}" stroke="var(--line)"/>`+tx(ld(v),Y0+20,v,{a:'middle',z:14});
  for(const[q,c]of[['min','var(--soft)'],['typ','var(--red)'],['max','var(--soft)']])o+=line(Array.from({length:40},(_,i)=>{const x=.2*(30)**(i/39);return[x,L.swing(x,q,off)]}).filter(([,v])=>v>=1&&v<=1e4).map(([x,v])=>[ld(x),ly(v)]),q===k?'var(--red)':'var(--soft)',q===k?4:2);
  o+=`<path d="M${X0} ${ly(five)}H${X1}" stroke="var(--blue)" stroke-width="2.5" stroke-dasharray="8 5"/>`+tx(X0+6,ly(five)+18,`오류가 드문 한계 ${sg(five)}mV`,{z:14,c:'var(--blue)'})+tx(ld(2)+4,ly(L.swing(2,'max',off))-8,'최대',{z:14})+tx(ld(.4)+4,ly(L.swing(.4,'min',off))-8,'최소',{z:14})+`<circle cx="${ld(d)}" cy="${ly(mv)}" r="8" fill="var(--red)" stroke="var(--bg)" stroke-width="2"/>`+tx(X0,16,'전압 차이 (mV)',{z:14,w:700})+tx(X1,Y0+40,'거리 (m)',{a:'end',z:14,w:700});
  $('dv').innerHTML=o;$('dt').textContent=`전압 차이 ${sg(mv)}mV, 프레임 성공률 ${pct(ok)}`;
  $('dd').textContent=`센서 전류 ${sg(L.uA(d,k,off))}µA. 어두울 때 ${sg(dark)}mV, 밝을 때 ${sg(hi)}mV이고 가운데인 ${sg(mid)}mV가 판정 전압입니다. 양쪽 여유는 ${sg(mv/2)}mV입니다. 조명이 1초에 120번 ±15% 깜박이면 두 절반의 차이가 최대 ${sg(fl)}mV 흔들립니다. `+(hi>L.adcMax?'ADC의 유효 범위 2,450mV를 넘었습니다. '+(dark>L.adcMax-Math.max(mv*.3,20)?'주변광만으로 한계에 가까워 통신할 수 없습니다.':'밝은 쪽이 잘려도 어두운 쪽과 구분되면 통신할 수 있습니다.'):fl>mv*.5&&ok<.98?'깜박임이 신호에 비해 커서 오류가 납니다.':mv<L.minSwing*L.adcStep?'프로그램이 신호로 보는 최소 차이 약 10mV보다 작습니다.':p<1e-6?'잡음만 있을 때의 비트 오류율은 100만분의 1보다 작습니다.':`잡음만 있을 때의 비트 오류율은 약 ${p.toExponential(0).replace('e-','×10⁻').replace(/\d$/,n=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[n])}입니다.`)};
 slide('dD',v=>v+'m');for(const i of['dD','dK','dO','dN','dL','dH'])$(i).addEventListener('input',f);f()}

// ── UART와 맨체스터 부호 ──
{const f=()=>{const b=+$('eB').value,dA=+$('eA').value,mv=200,dark=L.bias+200,thr=dark+mv/2,bits=Array.from({length:8},(_,i)=>b>>7-i&1),u=[0,...Array.from({length:8},(_,i)=>b>>i&1),1],m=bits.flatMap(v=>[1-v,v]),X0=58,X1=544,T=16,x=v=>X0+v/T*(X1-X0),amb=t=>dark+dA*Math.min(1,Math.max(0,(t-2)/5));
  const wave=(c,y,end)=>{const lo=0,hi=950,cy=v=>y+110-(v-lo)/(hi-lo)*110,P=[];let v=0;for(let t=0;t<=end;t+=.05){const g=c[Math.min(c.length-1,Math.floor(t))]*mv;v=t===0?g:g+(v-g)*Math.exp(-.05/.1);P.push([x(t),cy(amb(t)+v)])}return{P,cy}};
  let o='',ue=0,me=0,uv=0,mvv=0;const A=wave(u,34,10),B=wave(m,206,16);
  for(const[y,n,W]of[[34,'UART: 켜짐 1, 꺼짐 0',A],[206,'맨체스터: 꺼짐→켜짐 1, 켜짐→꺼짐 0',B]])o+=`<rect x="${X0}" y="${y}" width="${X1-X0}" height="110" fill="var(--bg)" stroke="var(--line)"/>`+tx(X0,y-9,n,{z:14.5,w:700})+tx(X0-6,W.cy(0)+3,0,{a:'end',z:13})+tx(X0-6,W.cy(500)+5,500,{a:'end',z:13})+line(W.P,'var(--red)',2.5);
  o+=`<path d="M${X0} ${A.cy(thr)}H${x(10)}" stroke="var(--blue)" stroke-width="2" stroke-dasharray="7 5"/>`+tx(x(10)+8,A.cy(thr)+5,`판정 전압 ${thr}mV`,{z:14,c:'var(--blue)'});
  u.forEach((v,i)=>{const got=amb(i+.6)+v*mv>thr?1:0,bad=got!==v;if(i>0&&i<9){uv|=got<<i-1}if(bad)ue++;o+=`<path d="M${x(i)} 34v110" stroke="var(--line)"/>`+tx(x(i+.5),164,got,{a:'middle',z:16,w:700,c:bad?'var(--red)':'var(--ink)'})});
  bits.forEach((v,i)=>{const d=amb(2*i+1.6)+(v?mv:0)-(amb(2*i+.6)+(v?0:mv)),got=d>0?1:0,bad=got!==v;mvv=mvv<<1|got;if(bad)me++;o+=`<path d="M${x(2*i)} 206v110" stroke="var(--line)"/>`+tx(x(2*i+1),336,got,{a:'middle',z:16,w:700,c:bad?'var(--red)':'var(--ink)'})});
  o+=tx(X0,366,'0',{a:'middle',z:13})+tx(x(8),366,'8',{a:'middle',z:13})+tx(X1,366,'16ms',{a:'end',z:13});
  $('ev').innerHTML=o;$('et').textContent=`UART ${ue?`${ue}칸 오류`:'정상'}, 맨체스터 ${me?`${me}비트 오류`:'정상'}`;
  $('ed').textContent=`UART는 ${hex(uv)}, 맨체스터 부호는 ${hex(mvv)}로 읽었습니다. 신호의 크기는 ${mv}mV입니다. `+(ue?`주변광이 ${Math.abs(dA)}mV ${dA>0?'올라가':'내려가'} 파형 전체가 ${dA>0?'판정 전압의 위로':'판정 전압의 아래로'} 움직였습니다. 맨체스터 부호는 5ms 동안 서서히 바뀐 값의 일부만 두 절반의 차이에 들어갑니다.`:'파형이 판정 전압의 위아래로 나뉘어 있어 두 방식 모두 바르게 읽습니다.')+' UART는 낮은 자리부터 보내므로 비트의 순서가 반대입니다.'};
 slide('eA');$('eA').addEventListener('input',f);$('eB').addEventListener('input',f);f()}

// ── 프레임의 구조 ──
{const n=L.maxData,parts=[['시작 표시','13칸',L.sync.length,'#8b8672','#fff'],['머리','1바이트',16,'#274690','#fff'],['자료','0~12바이트',16*n,'#fff6d6','#17160f'],['CRC','1바이트',16,'#1f7a4d','#fff']],tot=L.sync.length+2*L.bits(n);let x=10,o='';
 const W=[130,130,450,130];parts.forEach(([a,b,c,bg,fg],i)=>{const w=W[i],ms=c*L.chipUs/1000;o+=`<rect x="${x}" y="20" width="${w}" height="62" fill="${bg}" stroke="var(--ink)" stroke-width="2"/>`+tx(x+w/2,58,a,{a:'middle',z:20,w:700,c:fg})+tx(x+w/2,108,b,{a:'middle',z:16})+tx(x+w/2,130,(i===2?'최대 ':'')+ms+'ms',{a:'middle',z:16,c:'var(--soft)'});x+=w});
 o+=`<path d="M10 146H850M10 140v12M850 140v12" stroke="var(--ink)" stroke-width="1.6"/>`+tx(430,166,`자료 ${n}바이트의 프레임 ${L.frameMs(n)}ms, ${tot}칸. 그림의 폭은 시간과 비례하지 않습니다`,{a:'middle',z:15});$('fv').innerHTML=o;$('fv').setAttribute('viewBox','0 0 860 176')}

// ── CRC의 모든 경우 ──
{let fr=[];const f=()=>{fr=L.frame(L.DATA,0,cut($('cT').value,12));$('cF').innerHTML=`프레임 ${fr.length}바이트, ${fr.length*8}비트:<br><code>${fr.map(b=>hex(b).slice(2)).join(' ')}</code><br>첫 바이트가 머리, 마지막 바이트가 CRC입니다.`;$('cO').innerHTML=[1,2,3].map(k=>`<tr><td>${k}비트</td><td>-</td><td>-</td></tr>`).join('');$('cN').textContent=''};
 // CRC는 XOR만 쓰는 계산이라, 뒤집힌 비트마다 구한 나머지를 XOR한 값이 0이면 오류를 찾지 못한다
 $('cR').onclick=()=>{const N=fr.length*8,t0=performance.now(),good=fr.map(v=>v),miss=[0,0,0],cnt=[0,0,0],S=[],flip=(b,i)=>{b[i>>3]^=128>>i%8},pass=b=>L.crc8(b.slice(0,-1))===b.at(-1);
  for(let i=0;i<N;i++){const b=[...good];flip(b,i);cnt[0]++;if(pass(b))miss[0]++;S[i]=L.crc8(b.slice(0,-1))^b.at(-1);for(let j=i+1;j<N;j++){const c=[...b];flip(c,j);cnt[1]++;if(pass(c))miss[1]++}}
  for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)for(let k=j+1;k<N;k++){cnt[2]++;if(!(S[i]^S[j]^S[k]))miss[2]++}
  const r=L.rng(11);let hit=0,R=20000;for(let i=0;i<R;i++)if(pass(good.map(()=>r()*256|0)))hit++;
  $('cO').innerHTML=cnt.map((c,i)=>`<tr><td>${i+1}비트</td><td>${c.toLocaleString('en-US')}</td><td>${miss[i]}</td></tr>`).join('');$('cN').textContent=`모든 비트를 무작위로 바꾼 프레임 20,000개 가운데 ${hit}개가 CRC를 통과했습니다. 이론값은 1/256인 약 78개입니다.`;window.__crc={cnt,miss,hit,S}};
 $('cT').addEventListener('input',f);f()}

// ── 재전송 ──
{const n=L.maxData,T=[['자료 프레임',L.frameMs(n)],['받는 쪽의 준비',L.turn],['응답 프레임',L.frameMs(0)]],M=T.reduce((a,x)=>a+x[1],0);let a=0;$('tl').innerHTML=T.map(([k,v])=>{const h=`<li><span>${k}, <strong>${v}ms</strong></span><i style="width:${v/M*100}%;margin-left:${a/M*100}%"></i></li>`;a+=v;return h}).join('');
 const X0=60,X1=540,Y0=282,Y1=26,f=()=>{const p=10**+$('aP').value,d=+$('aD').value,q=L.arq(p,d),x=v=>X0+(v-1)/11*(X1-X0),y=v=>Y0-v/350*(Y0-Y1);let o='';for(const v of[0,100,200,300])o+=`<path d="M${X0} ${y(v)}H${X1}" stroke="var(--line)"/>`+tx(X0-6,y(v)+5,v,{a:'end',z:14});for(const v of[1,3,6,9,12])o+=tx(x(v),Y0+20,v,{a:'middle',z:14});
  const ds=Array.from({length:12},(_,i)=>i+1);o+=line(ds.map(v=>[x(v),y(L.arq(0,v).rate)]),'var(--soft)',2,'stroke-dasharray="6 5"')+tx(x(6),y(L.arq(0,6).rate)-12,'오류가 없을 때',{a:'end',z:14,c:'var(--soft)'})+line(ds.map(v=>[x(v),y(L.arq(p,v).rate)]),'var(--red)',4)+`<circle cx="${x(d)}" cy="${y(q.rate)}" r="8" fill="var(--red)" stroke="var(--bg)" stroke-width="2"/>`+tx(X0,16,'실제 속도 (bit/s)',{z:14,w:700})+tx(X1,Y0+42,'프레임 하나의 자료 (바이트)',{a:'end',z:14,w:700});
  $('av').innerHTML=o;$('at').textContent=`실제 속도 ${sg(q.rate)}bit/s`;$('ad').textContent=`자료 프레임 ${L.bits(d)}비트의 성공률은 ${(q.ok*100).toFixed(1)}%, 응답까지 도착할 확률은 ${(q.both*100).toFixed(1)}%입니다. 평균 ${q.tries.toFixed(2)}번 보내고, 8번 모두 실패할 확률은 ${q.lost<1e-6?'100만분의 1보다 작습니다':(q.lost*100).toPrecision(2)+'%입니다'}.`;$('am').textContent=''};
 // 비트마다 난수로 오류를 넣어 보낸다. 성공할 때까지 되풀이해 걸린 시간을 더한다
 $('aR').onclick=()=>{const p=10**+$('aP').value,d=+$('aD').value,r=L.rng(Date.now()),N=5000,good=n=>{for(let i=0;i<n;i++)if(r()<p)return false;return true};let sent=0,ok=0,ms=0;for(let i=0;i<N;i++)for(let k=1;k<=1e4;k++){sent++;const a=good(L.bits(d));if(a)ok++;if(a&&good(L.bits(0))){ms+=L.exchange(d);break}ms+=L.failed(d)}
  const q=L.arq(p,d);$('am').textContent=`난수로 보낸 결과: 자료 프레임 성공률 ${(ok/sent*100).toFixed(1)}% (계산 ${(q.ok*100).toFixed(1)}%), 평균 ${(sent/N).toFixed(2)}번, ${sg(N*8*d/ms*1000)}bit/s (계산 ${sg(q.rate)}bit/s)`;window.__arq={sim:ok/sent,calc:q.ok,rate:N*8*d/ms*1000,want:q.rate}};
 slide('aP',v=>{const p=10**v;return p>=.001?(p*100).toPrecision(2)+'%':p.toExponential(1).replace('e-','×10⁻').replace(/\d$/,n=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[n])});slide('aD');for(const i of['aP','aD'])$(i).addEventListener('input',f);f()}
}
