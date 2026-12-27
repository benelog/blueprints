// 공통 기초의 움직이는 그림들
{
const line=(f,n,x0,x1)=>'M'+Array.from({length:n+1},(_,i)=>`${(x0+(x1-x0)*i/n).toFixed(1)} ${f(i/n).toFixed(1)}`).join('L');
const tx=(x,y,s,a='middle',z=16,c='--ink')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" fill="var(${c})">${s}</text>`;
const eng=(v,u)=>{const[k,p]=v>=1e6?[1e6,'M']:v>=1e3?[1e3,'k']:v>=1?[1,'']:v>=1e-3?[1e-3,'m']:v>=1e-6?[1e-6,'µ']:v>=1e-9?[1e-9,'n']:[1e-12,'p'];return +(v/k).toPrecision(3)+p+u};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const {I,w,dot,gnd,rv,cv,ch,box,g}=schematicKit([['R','저항'],['C','커패시터'],['CE','전해 커패시터'],['L','코일'],['D','LED'],['SW','스위치'],['U','IC'],['VR','볼륨']].map(([ref,n])=>({ref,n})));
inPage('hs',()=>{
// ── 첫 회로 ──
let on=false;const path=[[110,300],[110,70],[530,70],[530,300]],per=[230,420,230,420],tot=1300;
const at=d=>{d%=tot;for(let i=0;i<4;i++){if(d<per[i]){const a=path[i],b=path[(i+1)%4],u=d/per[i];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}d-=per[i]}};
const hero=n=>{const K='stroke="#17160f" stroke-width="7" fill="none" stroke-linecap="round"';let s=`<path ${K} d="M110 300V70H260M350 70H530V130M530 230V300H110"/>`;
  s+=`<circle cx="260" cy="70" r="9" fill="#17160f"/><circle cx="350" cy="70" r="9" fill="#17160f"/><path ${K} stroke-width="11" d="M260 70L${on?'350 70':'338 26'}"/>`;
  s+=`<g><rect x="78" y="130" width="64" height="118" rx="8" fill="#22211a"/><rect x="78" y="130" width="64" height="36" rx="8" fill="#c98a2d"/><rect x="97" y="119" width="26" height="12" fill="#a9aaa6"/><text x="110" y="156" text-anchor="middle" font-size="24" font-weight="700" fill="#17160f">+</text></g>`;
  s+=`<g><rect x="250" y="280" width="130" height="42" rx="18" fill="#ecd3a0"/>${['#c8201c','#c8201c','#c8201c','#b98a22'].map((c,i)=>`<rect x="${[274,296,318,350][i]}" y="280" width="10" height="42" fill="${c}"/>`).join('')}</g>`;
  if(on)s+=`<circle cx="530" cy="172" r="92" fill="#ff5a48" opacity=".28"/><circle cx="530" cy="172" r="66" fill="#ff5a48" opacity=".35"/>`;
  s+=`<path d="M496 214V166a34 34 0 0 1 68 0v48z" fill="${on?'#ff3b2c':'#9c2a25'}"/><rect x="488" y="210" width="84" height="18" rx="4" fill="${on?'#d8221a':'#6e1b18'}"/>`;
  if(on)for(let i=0;i<13;i++){const[x,y]=at((calm?0:n/9)+i*100);if((x>240&&x<390&&y>270)||(x<150&&y>115&&y<250)||(x>480&&y>125&&y<235))continue;s+=`<circle cx="${x}" cy="${y}" r="7" fill="#ffd21f" stroke="#17160f" stroke-width="2"/>`}
  $('hs').innerHTML=s;if(on&&!calm)requestAnimationFrame(hero)};
const flip=()=>{on=!on;$('sw').textContent=on?'스위치 끄기':'스위치 켜기';$('sw').setAttribute('aria-pressed',on);$('hsay').textContent=on?'회로가 닫혀 전류가 흐릅니다. 저항이 전류를 제한해 LED가 타지 않습니다.':'회로가 열려 있어 전류가 흐르지 않습니다.';hero(0)};
$('sw').onclick=$('hs').onclick=flip;on=true;flip();
});
inPage('ohm',()=>{
// ── 옴의 법칙 ──
const RS=[100,220,470,1000,2200,4700,10000,47000,100000];
const ohm=()=>{const v=+$('oV').value,r=RS[$('oR').value],i=v/r,p=v*i,k=Math.min(1,Math.max(.03,(Math.log10(i)+5)/4.1));
  $('ov').innerHTML=`<rect x="20" y="${110-v*6}" width="16" height="${v*12}" fill="var(--red)"/>`+tx(28,205,v+'V')+`<path d="M60 ${110-46*k-8}H230L260 ${110-46*k*.45-6}H330L360 ${110-46*k-8}H540M60 ${110+46*k+8}H230L260 ${110+46*k*.45+6}H330L360 ${110+46*k+8}H540" stroke="var(--ink)" stroke-width="3" fill="none"/><rect x="60" y="${110-46*k}" width="480" height="${92*k}" fill="var(--blue)" opacity=".25" clip-path="none"/><path d="M80 110H510m-16-12l16 12-16 12" stroke="var(--blue)" stroke-width="${3+k*9}" fill="none"/>`+tx(295,205,eng(r,'Ω'))+tx(470,205,'흐르는 양');
  $('oI').textContent=`${v}V ÷ ${eng(r,'Ω')} = ${eng(i,'A')}`;$('oP').innerHTML=`저항에서 나는 열은 ${eng(p,'W')}입니다. `+(p>.25?'<strong>1/4W 저항은 타 버립니다.</strong>':p>.12?'1/4W 저항으로는 뜨겁습니다.':'1/4W 저항으로 충분합니다.')};
$('oV').oninput=$('oR').oninput=ohm;ohm();
});
inPage('symbol',()=>{
// ── 기호 ──
const sym=[['R1','저항',rv('R','',48,8,88),'전류를 제한한다. 방향 없음.'],['C1','커패시터',cv('C','',48,8,88),'변하는 신호만 통과시킨다. 방향 없음.'],['C4','전해 커패시터',cv('CE','',48,8,88,1),'많이 담는다. +와 −가 있다.'],
 ['L1','코일',`<path ${I} d="M48 8v10${'a9 9 0 0 1 0 18'.repeat(3)}v16"/>`+w([36,16],[36,74])+w([30,16],[30,74]),'변화를 막는다. 옆의 두 줄은 막대 심.'],['LED1','LED',w([48,8],[48,34])+`<path ${I} d="M34 34h28l-14 24zM34 58h28M66 38l12-9M69 48l12-9"/>`+w([48,58],[48,88]),'화살표 방향으로만 흐르며 빛난다.'],
 ['SW1','스위치',w([8,56],[28,56])+dot(28,56)+w([28,56],[64,36])+dot(68,56)+w([68,56],[88,56]),'회로를 닫고 연다.'],['VR1','볼륨(가변저항)',w([40,8],[40,26])+box(32,26,16,44)+w([40,70],[40,88])+`<path d="M50 48l11-5v10z" fill="var(--ink)"/>`+w([60,48],[88,48]),'가운데 다리가 저항 위를 움직인다.'],
 ['VC1','바리콘',w([44,8],[44,43])+w([28,43],[60,43])+w([28,53],[60,53])+w([44,53],[44,88])+w([24,70],[68,26])+`<path d="M68 26l-12 3 9 9z" fill="var(--ink)"/>`,'손으로 용량을 바꾸는 커패시터.'],['U2','증폭기 IC',`<path ${I} d="M22 14L78 48L22 82Z"/>`+w([4,34],[22,34])+w([4,62],[22,62])+w([78,48],[94,48]),'왼쪽으로 들어온 신호를 키워 오른쪽으로.'],
 ['SP1','스피커',box(26,30,18,36)+`<path ${I} d="M44 30l26-20v76l-26-20"/>`+w([6,40],[26,40])+w([6,56],[26,56]),'전기를 공기의 진동으로 바꾼다.'],['BT1','건전지',w([48,8],[48,42])+w([28,42],[68,42])+w([38,54],[58,54])+w([48,54],[48,88])+tx(22,38,'+'),'긴 선이 +, 짧은 선이 −.'],['공통','GND',w([48,16],[48,50])+gnd(48,50),'모두 이어진 0V. 브레드보드의 − 레일.']];
$('syms').innerHTML=sym.map(([r,n,s,d])=>`<div><svg viewBox="0 0 96 96" aria-hidden="true">${s.replace(/<text[^>]*font-weight="700"[^>]*>.*?<\/text>/g,'').replace(/tabindex="0" role="button"/g,'').replace(/data-ref="[^"]*"/g,'')}</svg><canvas class="pic" data-pic="${r}" width="256" height="208" tabindex="0" role="img" aria-label="${n} 3D 그림"></canvas><strong>${n}</strong><p>${d}</p></div>`).join('');
partPictures(window.THREE&&partStudio(PARTS,LAYOUT,radioBuild));
});
inPage('bread',()=>{
// ── 브레드보드 ──
const rows=['+','−','a','b','c','d','e','f','g','h','i','j','+ ','− '],ry=r=>{const i=rows.indexOf(r);return 26+i*20+(i>1?10:0)+(i>6?18:0)+(i>11?10:0)},cx=c=>44+c*32;let sel=['c',5];
const net=(r,c)=>r.trim()==='+'||r.trim()==='−'?r:('abcde'.includes(r)?'위':'아래')+c;
const bread=()=>{const n=net(...sel);let s='<rect x="8" y="8" width="544" height="336" rx="8" fill="light-dark(#efece0,#37342a)"/>'+`<path d="M20 ${ry('e')+19}H540" stroke="var(--line)" stroke-width="12"/>`;
  for(const r of rows){s+=tx(24,ry(r)+5,r.trim(),'middle',14,r.trim()==='+'?'--red':r.trim()==='−'?'--blue':'--soft');for(let c=1;c<=15;c++){const hit=net(r,c)===n,me=sel[0]===r&&sel[1]===c;s+=`<rect data-h="${r},${c}" x="${cx(c)-16}" y="${ry(r)-10}" width="32" height="20" fill="transparent"/><rect pointer-events="none" x="${cx(c)-5}" y="${ry(r)-5}" width="10" height="10" rx="2" fill="${me?'var(--red)':hit?'#e0a800':'light-dark(#8d8976,#0f0e0a)'}"/>`}}
  $('bv').innerHTML=s;const rail=/[+−]/.test(sel[0]);$('bt').textContent=rail?`${rows.indexOf(sel[0])<2?'위쪽':'아래쪽'} ${sel[0].trim()} 레일`:`${sel[0]}${sel[1]} 구멍`;
  $('bd').textContent=rail?'가로 한 줄이 모두 이어져 있습니다. +에는 전원, −에는 GND를 연결해 여러 곳에서 나눠 씁니다. 위아래 레일끼리는 이어져 있지 않습니다.':`${sel[1]}열의 ${'abcde'.includes(sel[0])?'a':'f'}~${'abcde'.includes(sel[0])?'e':'j'} 다섯 구멍이 이어져 있습니다. 이 중 어디에 꽂아도 전기적으로 같습니다.`};
$('bv').onclick=$('bv').onpointermove=e=>{const h=e.target.dataset?.h;if(h){const[r,c]=h.split(',');if(r!==sel[0]||+c!==sel[1]){sel=[r,+c];bread()}}};bread();
});
inPage('resistor',()=>{
// ── 색띠 ──
const CL=[['검정','#17160f'],['갈색','#7a4219'],['빨강','#c8201c'],['주황','#e87511'],['노랑','#e9c400'],['초록','#2e8b3d'],['파랑','#1f5fc4'],['보라','#7a3fb0'],['회색','#8a8a88'],['흰색','#f7f7f2']];
const opt=(a,b,v)=>CL.slice(a,b).map(([n],i)=>`<option value="${i+a}"${i+a===v?' selected':''}>${n} ${i+a}</option>`).join('');$('r1').innerHTML=opt(1,10,2);$('r2').innerHTML=opt(0,10,2);$('r3').innerHTML=opt(0,7,2);
const band=()=>{const b=[+$('r1').value,+$('r2').value,+$('r3').value],v=(b[0]*10+b[1])*10**b[2];$('rv').innerHTML='<path d="M10 100H550" stroke="#9b9c98" stroke-width="10"/><path d="M130 60q-22 0-22 40t22 40q14 0 26-12h248q12 12 26 12 22 0 22-40t-22-40q-14 0-26 12H156q-12-12-26-12z" fill="#ecd3a0" stroke="#a58548" stroke-width="2"/>'+b.map((c,i)=>`<rect x="${[176,226,276][i]}" y="72.5" width="24" height="55" fill="${CL[c][1]}"/>`+tx([188,238,288][i],170,i<2?c:'0이 '+c+'개','middle',17)).join('')+'<rect x="364" y="72.5" width="20" height="55" fill="#b98a22"/>'+tx(374,170,'±5%','middle',17);$('rt').textContent=eng(v,'Ω')};
$('r1').onchange=$('r2').onchange=$('r3').onchange=band;band();
});
inPage('capacitor',()=>{
// ── RC 충전 ──
const CR=[1e3,1e4,1e5,1e6,1e7],CC=[1e-9,1e-8,1e-7,1e-6,1e-5];
const rc=()=>{const r=CR[$('cR').value],c=CC[$('cC').value],t=r*c,sp=.1;$('cv').innerHTML='<path d="M50 20V215H540" stroke="var(--ink)" stroke-width="2" fill="none"/><path d="M50 40H540" stroke="var(--line)" stroke-dasharray="5 5"/>'+`<path d="${line(u=>215-175*(1-Math.exp(-u*sp/t)),240,50,540)}" fill="none" stroke="var(--red)" stroke-width="4"/>`+(t<sp?`<path d="M${50+t/sp*490} 215V${215-175*.632}" stroke="var(--blue)" stroke-width="2" stroke-dasharray="4 4"/>`:'')+tx(44,46,'100%','end',13)+tx(540,240,'0.1초','end',14)+tx(50,240,'0','middle',14);$('ct').textContent=`${eng(r,'Ω')} × ${eng(c,'F')} = ${eng(t,'s')}`};
$('cR').oninput=$('cC').oninput=rc;rc();
const code=()=>{const v=$('cc').value;$('cct').textContent=/^\d\d[0-7]$/.test(v)?`${eng(+v.slice(0,2)*10**+v[2]*1e-12,'F')} (${+(+v.slice(0,2)*10**(+v[2]-6)).toPrecision(3)}µF)`:'세 자리 숫자를 넣으세요. 예: 103, 223, 473'};$('cc').oninput=code;code();
});
inPage('resonance',()=>{
// ── 공진 ──
const res=()=>{const c=+$('lC').value,Q=+$('lQ').value,f0=1/(2*Math.PI*Math.sqrt(333e-6*c*1e-12))/1e3,X=f=>50+(f-500)/1300*490,G=f=>1/Math.sqrt(1+(Q*(f/f0-f0/f))**2);
  $('lv').innerHTML='<path d="M50 20V215H540" stroke="var(--ink)" stroke-width="2" fill="none"/>'+[600,900,1200,1500].map(f=>tx(X(f),238,f,'middle',14)+`<path d="M${X(f)} 215v6" stroke="var(--ink)"/>`).join('')+tx(540,256,'kHz','end',13)+`<path d="${line(u=>215-180*G(500+u*1300),600,50,540)}" fill="none" stroke="var(--red)" stroke-width="3.5"/>`;$('lt').textContent=`${c}pF일 때 ${Math.round(f0)}kHz에 반응`};
$('lC').oninput=$('lQ').oninput=res;res();
});
inPage('diode',()=>{
// ── LED 저항 ──
const E12=[10,12,15,18,22,27,33,39,47,56,68,82],led=()=>{const v=+$('dV').value,f=+$('dC').value,i=+$('dI').value/1e3,c={1.8:'#e02a24',2:'#e0a800',3:'#2f7be0'}[f];let r=null;if(v>f&&i>0){const x=(v-f)/i;for(let d=0;d<6&&!r;d++)for(const e of E12)if(e*10**(d-1)>=x*.999){r=e*10**(d-1);break}}
  $('dv').innerHTML=w([60,60],[200,60])+box(200,48,90,24)+w([290,60],[430,60],[430,80])+`<path d="M402 80h56l-28 46z" fill="${c}" stroke="var(--ink)" stroke-width="2.4"/>`+w([402,126],[458,126])+w([430,126],[430,180],[60,180],[60,130])+w([60,60],[60,110])+w([36,110],[84,110])+w([48,122],[72,122])+w([60,122],[60,130])+tx(245,38,r?eng(r,'Ω'):'?')+tx(108,122,v+'V','start')+tx(470,108,f+'V','start')+tx(245,96,r?(v-f).toFixed(1)+'V':'','middle',14,'--soft');
  $('dt').textContent=r?`(${v} − ${f}) ÷ ${$('dI').value}mA → ${eng(r,'Ω')}`:'전원 전압이 LED 전압보다 높아야 켜집니다.';$('dd').textContent=r?`계산값보다 크면서 가장 가까운 판매 규격입니다. 실제 전류는 ${eng((v-f)/r,'A')}, 저항의 열은 ${eng((v-f)**2/r,'W')}입니다.`:''};
$('dV').oninput=$('dC').onchange=$('dI').oninput=led;led();
});
inPage('wave',()=>{
// ── 파장 ──
const wave=()=>{const f=10**$('wF').value,l=299792458/f,L=x=>x>=1?`${x>=10?Math.round(x):x.toFixed(1)}m`:`${(x*100).toFixed(1)}cm`,n=2+($('wF').value-5.7)*2.2;
  $('wv').innerHTML='<path d="M20 110H540" stroke="var(--line)"/>'+`<path d="${line(u=>110-60*Math.sin(u*n*2*Math.PI),500,20,540)}" fill="none" stroke="var(--red)" stroke-width="3.5"/>`+`<path d="M20 190H${20+520/n}M20 183v14M${20+520/n} 183v14" stroke="var(--ink)" stroke-width="2"/>`+tx(28+520/n,196,'파장 '+L(l),'start');
  $('wt').textContent=`${eng(f,'Hz')}, 파장 ${L(l)}`;$('wd').textContent=`4분의 1 파장 안테나는 ${L(l/4)}입니다. `+(f<3e6?'AM 방송이 쓰는 대역입니다. 멀리 휘어 가지만 안테나를 그만큼 길게 할 수 없어 페라이트 막대를 씁니다.':f<3e7?'단파입니다. 하늘 높은 층에 반사되어 지구 반대편까지 가기도 합니다.':f<3e8?'FM 방송(88~108MHz)과 항공 통신이 있는 대역입니다.':f<2e9?'TV, 휴대전화가 있는 대역입니다.':'와이파이, 블루투스, 무전기 프로젝트가 쓰는 2.4GHz 부근입니다. 안테나가 작아지는 대신 벽과 물에 약합니다.')};
$('wF').oninput=wave;wave();
// ── 변조 ──
const M={am:['소리에 맞춰 전파의 <strong>크기</strong>를 바꿉니다. 받는 회로가 아주 단순하지만, 번개나 전등이 만드는 잡음도 크기의 변화라서 그대로 들립니다.',(u,a)=>(.55+.4*a)*Math.sin(u*2*Math.PI*30)],fm:['소리에 맞춰 전파의 <strong>주파수</strong>를 바꿉니다. 크기는 일정하므로 크기에 섞인 잡음을 잘라낼 수 있어 소리가 깨끗합니다. 대신 넓은 주파수 폭이 필요합니다.',u=>.8*Math.sin(u*2*Math.PI*30-5.5*Math.cos(u*4*Math.PI))],dig:['소리를 숫자로 바꾸고 <strong>0과 1</strong>을 전파의 상태로 나타냅니다. 그림은 1일 때 전파의 위상을 뒤집는 방식입니다. 잡음이 섞여도 0과 1만 구분되면 원래 값으로 복원되지만, 한계를 넘으면 수신이 끊깁니다.',u=>.8*Math.sin(u*2*Math.PI*30)*([0,1,1,0,1,0,0,1,1,0][Math.min(9,Math.floor(u*10))]?-1:1)]};
const mod=k=>{document.querySelectorAll('#mm button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===k));const a=u=>Math.sin(u*4*Math.PI);
  $('mv').innerHTML=tx(20,24,k==='dig'?'보낼 숫자':'소리','start',14)+(k==='dig'?[0,1,1,0,1,0,0,1,1,0].map((b,i)=>tx(46+i*52,62,b,'middle',24,'--red')).join('')+Array.from({length:9},(_,i)=>`<path d="M${72+i*52} 34V245" stroke="var(--line)"/>`).join(''):`<path d="${line(u=>60-24*a(u),200,20,540)}" fill="none" stroke="var(--red)" stroke-width="3"/>`)+tx(20,112,'전파','start',14)+`<path d="${line(u=>180-60*M[k][1](u,a(u)),1000,20,540)}" fill="none" stroke="var(--ink)" stroke-width="1.8"/>`;$('mt').innerHTML=M[k][0]};
$('mm').onclick=e=>{if(e.target.dataset.m)mod(e.target.dataset.m)};mod('am');
});
inPage('sampling',()=>{
// ── 샘플링 ──
const smp=()=>{const k=+$('rate').value,f=x=>130-(Math.sin(x*Math.PI*4)*62+Math.sin(x*Math.PI*14+1)*30),n=k*2,X=u=>20+u*520;
  let s='<path d="M20 130h520" stroke="var(--line)"/>'+`<path d="${line(f,260,20,540)}" fill="none" stroke="var(--soft)" stroke-width="2"/>`;for(let i=0;i<=n;i++){const x=X(i/n),y=f(i/n);s+=`<path d="M${x} 130V${y}" stroke="var(--red)" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4.5" fill="var(--red)"/>`}$('sv').innerHTML=s;
  $('st').textContent=`1초에 ${(k*1000).toLocaleString()}번`;$('sd').textContent=`${k/2}kHz 음까지 담을 수 있습니다. 8비트로 기록하면 1초에 ${k*8}kbit입니다. `+(k<8?'말소리도 알아듣기 어렵습니다.':k<16?'전화기처럼 답답한 소리입니다.':k===16?'목소리에는 충분합니다. 무전기의 설정입니다.':'음악까지 담을 만하지만 보낼 양이 늘어납니다.')};
$('rate').oninput=smp;smp();
});
inPage('oscillator',()=>{
// ── 발진 ──
const osc=()=>{const rb=+$('oRb').value*1e3,c=+$('oCc').value*1e-9,T1=Math.log(2)*(1e3+rb)*c,T2=Math.log(2)*rb*c,f=1/(T1+T2),span=.012,X=t=>50+t/span*490,Y=v=>140-v*110;let t=0,d=`M50 ${Y(1/3)}`,q=`M50 230`;
  while(t<span&&t/span*490<4000){for(const[T,a,b,R]of[[T1,1/3,1,1e3+rb],[T2,2/3,0,rb]]){const n=Math.max(3,Math.min(14,Math.round(T/span*160)));for(let i=1;i<=n;i++){const u=t+T*i/n;if(u<=span)d+=`L${X(u).toFixed(1)} ${Y(b+(a-b)*Math.exp(-T*i/n/(R*c))).toFixed(1)}`}q+=`V${b?180:230}H${X(Math.min(span,t+T)).toFixed(1)}`;t+=T;if(t>=span)break}}
  $('ob').innerHTML=`<path d="M50 ${Y(2/3)}H540M50 ${Y(1/3)}H540" stroke="var(--line)" stroke-dasharray="5 5"/>`+tx(44,Y(2/3)+5,'2/3','end',13)+tx(44,Y(1/3)+5,'1/3','end',13)+tx(50,24,'커패시터 전압','start',14,'--soft')+tx(50,166,'출력','start',14,'--soft')+tx(540,252,'0.012초','end',13,'--soft')+`<path d="${d}" fill="none" stroke="var(--red)" stroke-width="3"/><path d="${q}" fill="none" stroke="var(--ink)" stroke-width="3"/>`;
  $('obt').textContent=`RB ${eng(rb,'Ω')}, 1초에 ${Math.round(f)}번`};
$('oRb').oninput=$('oCc').onchange=osc;osc();
});
inPage('motor',()=>{
// ── PWM ──
const pwm=()=>{const d=$('mD').value/100;let p='M50 200';for(let i=0;i<5;i++){const x=50+i*98;p+=`V60H${x+98*d}V200H${x+98}`}
  $('mw').innerHTML=tx(44,65,'5V','end',14)+tx(44,205,'0V','end',14)+`<path d="${p}" fill="none" stroke="var(--ink)" stroke-width="3"/><path d="M50 ${200-140*d}H540" stroke="var(--red)" stroke-width="4" stroke-dasharray="9 7"/>`+tx(540,200-140*d-9,'평균','end',15,'--red');$('mdt').textContent=`${Math.round(d*100)}% 켜짐, 평균 ${(5*d).toFixed(1)}V`;
  $('mdd').textContent='모터는 무거워서 빠른 변화를 따라가지 못하고 평균만큼 돕니다. LED라면 눈이 깜박임을 알아채지 못해 밝기가 달라진 것으로 보입니다.'};
$('mD').oninput=pwm;pwm();
});
inPage('sensor',()=>{
// ── I2C ──
const i2c=k=>{document.querySelectorAll('#im button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m===k));const D=[['센서',320,'0x62'],['화면',450,'0x3C']],col=k<2?'var(--red)':'var(--soft)';
  $('iv').innerHTML=`<path d="M150 90H510M150 130H510" stroke="${col}" stroke-width="4"/>`+tx(230,80,'SDA','middle',15)+tx(230,152,'SCL','middle',15)+`<rect x="40" y="60" width="110" height="100" rx="8" fill="var(--panel)" stroke="var(--ink)" stroke-width="2.5"/>`+tx(95,115,'ESP32')+D.map(([n,x,a],i)=>`<path d="M${x-14} 90V180M${x+14} 130V180" stroke="${i===k?'var(--red)':'var(--ink)'}" stroke-width="${i===k?4:2.4}"/><circle cx="${x-14}" cy="90" r="5" fill="var(--ink)"/><circle cx="${x+14}" cy="130" r="5" fill="var(--ink)"/><rect x="${x-50}" y="180" width="100" height="62" rx="8" fill="${i===k?'var(--sign)':'var(--panel)'}" stroke="var(--ink)" stroke-width="2.5"/><text x="${x}" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="${i===k?'var(--onsign)':'var(--ink)'}">${n}</text><text x="${x}" y="229" text-anchor="middle" font-size="14" fill="${i===k?'var(--onsign)':'var(--soft)'}">주소 ${a}</text>`).join('')+tx(95,40,['0x62, 대답하세요','0x3C, 대답하세요','0x50, 대답하세요'][k],'middle',15,'--red');
  $('it').textContent=['센서가 대답합니다','화면이 대답합니다','아무도 대답하지 않습니다'][k];$('id2').textContent=['ESP32가 주소를 먼저 보내면 모든 부품이 받지만, 그 주소를 가진 부품만 응답합니다. 센서는 측정한 숫자를 보냅니다.','같은 두 선으로 이번에는 화면에 그릴 점을 보냅니다. 센서는 주소가 달라 응답하지 않습니다.','응답이 없으면 선이 빠졌거나 주소가 다른 것입니다. 프로그램은 이 방법으로 배선 실수를 찾아냅니다.'][k]};
$('im').onclick=e=>{if(e.target.dataset.m)i2c(+e.target.dataset.m)};i2c(0);
});
}
