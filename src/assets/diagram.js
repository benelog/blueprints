// 회로도, 배선도, 부품 목록을 그리는 공용 코드
const $=i=>document.getElementById(i);
// 공통 기초의 스크립트는 절마다 나눈 페이지가 함께 읽는다. 이 페이지에 그 id가 있을 때만 실행한다
const inPage=(id,f)=>{if($(id))f()};
// 글을 복사하고 단추 b에 결과를 잠깐 표시한다. navigator.clipboard를 쓸 수 없거나 거부되면 execCommand로 복사한다
const copyText=async(b,s)=>{const name=b.dataset.label??=b.textContent;let ok=true;
  try{await navigator.clipboard.writeText(s)}
  catch{const a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;top:0;opacity:0';document.body.append(a);a.select();ok=document.execCommand('copy');a.remove();b.focus({preventScroll:true})}
  b.textContent=ok?'복사했습니다':'복사하지 못했습니다';clearTimeout(b.restore);b.restore=setTimeout(()=>b.textContent=name,1800)};
// 프로그램이 있는 제품: 단추 #cc가 #src의 프로그램을 복사한다. 점검 도구는 document 없이 이 파일을 읽는다
if(typeof document!=='undefined'&&$('src'))$('cc').onclick=()=>copyText($('cc'),$('src').textContent);
const byRef=PARTS=>Object.fromEntries(PARTS.map(p=>[p.ref,p]));

function schematicKit(PARTS){
const P=byRef(PARTS);
const I='stroke="var(--ink)" stroke-width="2.4" fill="none"';
const w=(...p)=>`<path ${I} d="M${p.map(a=>a.join(' ')).join('L')}"/>`;
const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="4.5" fill="var(--ink)"/>`;
const gnd=(x,y)=>w([x-13,y],[x+13,y])+w([x-8,y+6],[x+8,y+6])+w([x-3,y+12],[x+3,y+12]);
const t=(x,y,s,a='start',c='--ink',z=15)=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="var(${c})" font-size="${z}">${s}</text>`;
const lab=(x,y,r,v,a)=>`<text x="${x}" y="${y}" text-anchor="${a||'start'}" fill="var(--ink)" font-size="16" font-weight="700">${r}</text>`+t(x,y+18,v,a,'--soft',14.5);
const g=(ref,s,hx,hy,hw,hh)=>`<g data-ref="${ref}" tabindex="0" role="button" aria-label="${ref} ${P[ref].n}"><rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" fill="transparent"/>${s}</g>`;
const box=(x,y,ww,h)=>`<rect x="${x}" y="${y}" width="${ww}" height="${h}" ${I}/>`;
// 세로 부품: x, 위 y1, 아래 y2
const rv=(r,v,x,a,b)=>{const m=(a+b)/2;return g(r,w([x,a],[x,m-20])+box(x-8,m-20,16,40)+w([x,m+20],[x,b])+lab(x+16,m-2,r,v),x-12,a,90,b-a)};
const cv=(r,v,x,a,b,pol)=>{const m=(a+b)/2;return g(r,w([x,a],[x,m-5])+w([x-15,m-5],[x+15,m-5])+w([x-15,m+5],[x+15,m+5])+w([x,m+5],[x,b])+(pol?t(x-24,m-8,'+'):'')+lab(x+20,m-2,r,v),x-18,a,86,b-a)};
const ch=(r,v,a,b,y,pol)=>{const m=(a+b)/2;return g(r,w([a,y],[m-5,y])+w([m-5,y-15],[m-5,y+15])+w([m+5,y-15],[m+5,y+15])+w([m+5,y],[b,y])+(pol?t(m-20,y-9,'+'):'')+lab(m,y-42,r,v,'middle'),a,y-55,b-a,72)};
// 전원 화살표, 가로 저항, 세로 LED, 다이오드(왼쪽이 A), NPN(베이스가 왼쪽), 누름 버튼, IC 핀 이름
const up=(x,y,s)=>w([x,y],[x,y-14])+w([x-7,y-7],[x,y-15],[x+7,y-7])+t(x,y-21,s,'middle','--red',15);
const rh=(r,v,a,b,y)=>{const m=(a+b)/2;return g(r,w([a,y],[m-23,y])+box(m-23,y-8,46,16)+w([m+23,y],[b,y])+lab(m,y-32,r,v,'middle'),a,y-50,b-a,64)};
const ledv=(r,v,x,a,b)=>{const m=(a+b)/2;return g(r,w([x,a],[x,m-11])+`<path ${I} d="M${x-14} ${m-11}h28l-14 22zM${x-14} ${m+11}h28M${x+19} ${m-11}l12-9M${x+23} ${m-1}l12-9"/>`+w([x,m+11],[x,b])+lab(x+40,m,r,v),x-20,a,110,b-a)};
const dh=(r,v,a,b,y,rev)=>{const m=(a+b)/2,k=rev?-1:1;return g(r,w([a,y],[m-11,y])+`<path ${I} d="M${m-11*k} ${y-12}v24l${22*k} -12zM${m+11*k} ${y-12}v24"/>`+w([m+11,y],[b,y])+lab(m,y-36,r,v,'middle'),a,y-52,b-a,70)};
const npn=(r,v,x,y)=>g(r,w([x-34,y],[x-8,y])+w([x-8,y-22],[x-8,y+22])+w([x-8,y-10],[x+14,y-28],[x+14,y-44])+w([x-8,y+10],[x+14,y+28],[x+14,y+44])+`<path d="M${x+14} ${y+28}l-13-3 7-9z" fill="var(--ink)"/>`+lab(x+24,y-2,r,v),x-34,y-44,130,88);
const btn=(r,v,a,b,y)=>{const m=(a+b)/2;return g(r,w([a,y],[m-26,y])+dot(m-26,y)+dot(m+26,y)+w([m+26,y],[b,y])+w([m-30,y-14],[m+30,y-14])+w([m,y-14],[m,y-26])+lab(m,y+24,r,v,'middle'),a,y-30,b-a,80)};
const pinL=(x,y,s)=>t(x+8,y+5,s),pinR=(x,y,s)=>t(x-8,y+5,s,'end');
return {I,w,dot,gnd,t,lab,g,box,rv,cv,ch,up,rh,ledv,dh,npn,btn,pinL,pinR};
}

// 브레드보드의 열 수. parts.js에 const BOARD_COLS=63;을 두면 830홀(63열)로 그린다. 없으면 30열이다.
const boardCols=()=>typeof BOARD_COLS==='undefined'?30:BOARD_COLS,boardW=()=>boardCols()*31+80;
// 구멍 하나의 그림 좌표
const BROW={'T+':96,'T-':120,a:158,b:182,c:206,d:230,e:254,f:302,g:326,h:350,i:374,j:398,'B+':436,'B-':460};
const holeXY=h=>{const m=h.match(/^(T[+-]|B[+-]|[a-j])(\d+)$/);return[+m[2]*31+25,BROW[m[1]]]};
const extXY=c=>{const W=c.l.length*(/[가-힣]/.test(c.l)?12:8.5)+14;return[Math.min(boardW()-10-W/2,Math.max(W/2+4,c.at[0]*31+25)),[22,54,512][c.at[1]],W]};
// 배선도 그림. state(부품)이 'hide'면 그리지 않고 'dim'이면 흐리게 그린다. 조립 단계 그림에서 쓴다.
function boardSvg(PARTS,LAYOUT,state=()=>''){
const P=byRef(PARTS);
const S=31,rows=BROW,pos=holeXY,N=boardCols(),BW=boardW();
let s=`<rect x="30" y="78" width="${BW-58}" height="400" rx="10" fill="light-dark(#efece0,#37342a)" stroke="var(--line)"/><path d="M42 278h${BW-82}" stroke="light-dark(#d6d1be,#23211a)" stroke-width="16"/>`;
for(const[k,c]of[['T+','--red'],['T-','--blue'],['B+','--red'],['B-','--blue']]){const y=rows[k]+(k[1]=='+'?-11:11);s+=`<path d="M46 ${y}H${BW-44}" stroke="var(${c})" stroke-width="1.5"/><text x="36" y="${rows[k]+5}" fill="var(${c})" font-size="17">${k[1]=='+'?'+':'−'}</text>`}
for(const k in rows){if(k.length==1)s+=`<text x="38" y="${rows[k]+5}" font-size="13" fill="var(--soft)">${k}</text>`;for(let c=1;c<=N;c++)s+=`<rect x="${c*S+22}" y="${rows[k]-3}" width="6" height="6" rx="1" fill="light-dark(#8d8976,#0f0e0a)"/>`}
for(let c=1;c<=N;c++)s+=`<text x="${c*S+25}" y="283" text-anchor="middle" font-size="12.5" fill="var(--soft)">${c}</text>`;
const leg=(a,b)=>`<path d="M${a}L${b}" stroke="#8b8b86" stroke-width="3.5" stroke-linecap="round"/>`;
const tx=(x,y,t,c='#fff',z=12)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="700" fill="${c}">${t}</text>`;
const rank=c=>c.k==='wire'&&c.h?1.5:order[c.k]; // h가 있는 점퍼선은 IC 위로 지나간다
const order={wire:0,dip:1,mod:1,res:2,diode:2,cap:3,to92:4,to220:4,trim:4,led:4,tact:4,elec:5,ext:6};
for(const c of LAYOUT.filter(c=>c.k!='direct'&&state(c)!='hide').sort((a,b)=>rank(a)-rank(b))){
 const dim=state(c)=='dim'?' opacity=".3"':'';
 const q=Object.values(c.p).map(pos),[a,b]=q,m=b?[(a[0]+b[0])/2,(a[1]+b[1])/2]:a;let o='';
 if(c.k=='wire'){const far=Math.abs(a[1]-b[1])>300&&a[0]<200;s+=`<path d="M${a}${far?`C46 200 46 380 ${b}`:'L'+b}" stroke="${c.c}" stroke-width="5" stroke-linecap="round" fill="none"${dim}/>`;continue}
 if(c.k=='res'){const v=a[0]==b[0];o=leg(a,b)+`<g transform="translate(${m})${v?' rotate(90)':''}"><rect x="-${v?20:29}" y="-8" width="${v?40:58}" height="16" rx="7" fill="#ecd3a0" stroke="#a58548"/>${P[c.ref].b.map((x,i)=>`<rect x="${(v?[-14,-7,0,10]:[-21,-13,-5,18])[i]}" y="-8" width="4" height="16" fill="${x}"/>`).join('')}</g>`+(v?tx(m[0]+(c.lb?.[0]??20),m[1]+(c.lb?.[1]??4),c.ref,'var(--ink)'):tx(m[0]+8,m[1]+4,c.ref,'#17160f',11))}
 if(c.k=='cap')o=leg(a,b)+`<rect x="${m[0]-15}" y="${m[1]-9}" width="30" height="18" rx="8" fill="${P[c.ref].col||'#e08a1e'}" stroke="#00000066"/>`+tx(m[0],m[1]+4,c.ref,'#17160f');
 if(c.k=='elec'){const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy),r=17;o=leg(a,b)+`<circle cx="${m[0]}" cy="${m[1]}" r="${r}" fill="#1550a8" stroke="#0b2f66"/><g transform="translate(${m}) rotate(${Math.atan2(dy,dx)*180/Math.PI})"><path d="M10 -13.7A17 17 0 0 1 10 13.7Z" fill="#dfe8f5"/></g>`+tx(m[0]-dx/n*3,m[1]+4-dy/n*3,c.ref)}
 if(c.k=='led')o=leg(a,b)+`<circle cx="${m[0]}" cy="${m[1]}" r="14" fill="${P[c.ref].col||'#e02a24'}" stroke="#00000066"/>`+tx(m[0],m[1]+4,'LED','#fff',11);
 if(c.k=='diode'){const v=a[0]==b[0],n=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,big=P[c.ref].big;o=leg(a,b)+`<g transform="translate(${m}) rotate(${an})"><rect x="-19" y="${big?-9:-7}" width="38" height="${big?18:14}" rx="3" fill="${big?'#232219':'#c8622b'}" stroke="#00000066"/><rect x="9" y="${big?-9:-7}" width="5" height="${big?18:14}" fill="${big?'#e8e5d5':'#17160f'}"/></g>`+tx(m[0]-3,m[1]+4,c.ref,'#fff',11)}
 if(c.k=='to220'){const x=q[1][0],y=q[1][1];o=q.map(z=>`<rect x="${z[0]-4}" y="${z[1]-7}" width="8" height="14" fill="#a9aaa6"/>`).join('')+`<rect x="${x-52}" y="${y-22}" width="104" height="10" rx="2" fill="#a9aaa6" stroke="#6c6d69"/><rect x="${x-52}" y="${y-13}" width="104" height="24" rx="2" fill="#232219" stroke="#77745f"/>`+['G','D','S'].map((n,i)=>tx(q[i][0],y+4,n,'#ffd21f',12)).join('')+tx(x,y+27,c.ref,'var(--ink)',12)}
 if(c.k=='to92')o=`<path d="M${q[0][0]-14} ${q[0][1]+10}h90a45 34 0 0 0-90 0z" fill="#232219" stroke="#77745f"/>`+tx(q[1][0],q[1][1]+1,c.ref,'#fff',13);
 if(c.k=='trim')o=`<rect x="${q[0][0]-13}" y="${q[0][1]-10}" width="88" height="20" rx="3" fill="#1f6fd1" stroke="#0b2f66"/><circle cx="${q[2][0]+3}" cy="${q[2][1]}" r="6" fill="#e9c400"/>`+tx(q[1][0]-5,q[1][1]+5,c.ref);
 // n은 핀이 일부만 있는 DIP(릴레이)의 한 줄 자리 수
 if(c.k=='dip'){const n=q.length/2,x=q[0][0]-13,y=q[2*n-1][1]+4,W=((c.n||n)-1)*S+26;o=q.map(z=>`<rect x="${z[0]-4}" y="${z[1]-6}" width="8" height="12" fill="#a9aaa6"/>`).join('')+`<rect x="${x}" y="${y}" width="${W}" height="${q[0][1]-y-4}" rx="3" fill="${c.sw?'#b3201b':'#232219'}" stroke="#77745f"/><path d="M${x} ${y+12}a8 8 0 0 1 0 16" fill="#77745f"/><circle cx="${x+13}" cy="${q[0][1]-12}" r="3" fill="#e8e5d5"/>`+(c.sw?q.slice(0,n).map((z,i)=>`<rect x="${z[0]-6}" y="${y+12}" width="12" height="22" fill="#fff"/><rect x="${z[0]-6}" y="${y+24}" width="12" height="10" fill="#8b8b86"/>`+tx(z[0],y+10,c.sw[i],'#fff',10)).join(''):tx(x+W/2+4,y+25,`${c.ref} ${c.l||'LM386'}`,'#fff',13))}
 if(c.k=='mod'){const x=q[0][0]-14,wd=q[q.length-1][0]-q[0][0]+28;o=`<rect x="${x}" y="${q[0][1]-12}" width="${wd}" height="150" rx="4" fill="#243a78" stroke="#0b1c4a"/>`+q.map((z,i)=>`<circle cx="${z[0]}" cy="${z[1]}" r="4" fill="#e9c400"/>`+tx(z[0],z[1]+20,Object.keys(c.p)[i],'#fff',10)).join('')+tx(x+wd/2,q[0][1]+72,c.l,'#fff',14)+`<rect x="${x+wd/2-34}" y="${q[0][1]+104}" width="68" height="30" rx="3" fill="#2e9e5b"/>`+tx(x+wd/2,q[0][1]+124,'+  −','#fff',16)}
 if(c.k=='tact'){o=`<rect x="${m[0]-36}" y="${m[1]-28}" width="72" height="56" rx="4" fill="#3a382f"/><circle cx="${m[0]}" cy="${m[1]}" r="17" fill="#c8201c"/>`+tx(m[0],m[1]+5,c.ref,'#fff',12)}
 if(c.k=='ext'){const[x,py,W]=extXY(c),col=P[c.ref].c?(c.p['-']?'#3a382f':P[c.ref].c):c.ref=='BT1'?(c.p['+']?'#d3271f':'#3a382f'):c.ref=='SP1'?'#7a4219':c.ref=='VR1'?'#6b3fa0':c.ref=='MIC1'?'#a3410f':'#0e6f6a';
  o=`<path d="M${x} ${py}L${a}" stroke="${col}" stroke-width="3.5"/><circle data-mark cx="${a[0]}" cy="${a[1]}" r="5" fill="${col}"/><rect data-mark x="${x-W/2}" y="${py-13}" width="${W}" height="26" rx="13" fill="${col}"/>`+tx(x,py+5,c.l,'#fff',14)}
 s+=`<g${dim} data-ref="${c.ref}" tabindex="0" role="button" aria-label="${c.ref} ${c.l||P[c.ref].n}">${o}</g>`;
}
return s;
}

function drawBoard(PARTS,LAYOUT){
const P=byRef(PARTS);
$('bb').innerHTML=boardSvg(PARTS,LAYOUT);
const h=x=>x.replace('-','−'),nm={A:'+(긴 다리)',K:'−',"+":'+',"-":'−'},nmD={A:'띠 없는 쪽',K:'띠 있는 쪽'};
const row=(a,b)=>`<tr><td><strong>${a}</strong></td><td>${b}</td></tr>`;
$('pos1').innerHTML=LAYOUT.filter(c=>c.ref&&c.k!='ext'&&c.k!='direct').map(c=>row(c.ref,c.txt?c.txt:Object.entries(c.p).map(([k,v])=>{const n=(c.k=='diode'?nmD:nm)[k];return(n?n+' ':'')+h(v)}).join(', '))).join('');
$('pos2').innerHTML=LAYOUT.filter(c=>c.k=='wire').map(c=>`<tr><td>${h(c.p[0])} ↔︎ ${h(c.p[1])}</td></tr>`).join('');
const who={U1:'ESP32',MIC1:'마이크',U2:'앰프',VR1:'볼륨',SP1:'스피커'},end=x=>{const[r,k]=x.split('.');return`${P[r]?.nick||who[r]||r} ${h(k)}`};
$('pos3').innerHTML=LAYOUT.filter(c=>c.k=='ext').map(c=>row(c.l,h(Object.values(c.p)[0]))).join('')
 +LAYOUT.filter(c=>c.k=='direct').map(c=>row(end(c.p[1]),end(c.p[0])+' (바로 연결)')).join('');

}

// 일반 만능기판의 뒷면(납땜면). 브레드보드 속에서 이어져 있던 칸을 굵은 선으로 표시한다.
// 가운데 홈은 구멍 2줄을 비워 e와 f의 간격(7.62mm)을 DIP IC에 맞춘다.
const PERF=['T+','T-','','a','b','c','d','e','','','f','g','h','i','j','','B+','B-'];
function solderGroups(LAYOUT){
  const at={},strip=h=>/^[TB]/.test(h)?h.slice(0,2):('abcde'.includes(h[0])?'U':'L')+h.slice(1);
  for(const c of LAYOUT)if(c.k!=='direct')for(const h of Object.values(c.p))at[h]=c.k==='wire'?'선':c.ref;
  const gs={};for(const h in at)(gs[strip(h)]??=[]).push(h);
  return{at,groups:Object.values(gs).filter(g=>g.length>1)};
}
function drawSolder(LAYOUT){
  const{at,groups}=solderGroups(LAYOUT),wires=new Set(LAYOUT.filter(c=>c.k==='wire').flatMap(c=>Object.values(c.p))),S=31,m=h=>h.match(/^(T[+-]|B[+-]|[a-j])(\d+)$/),xy=h=>{const[,r,c]=m(h);return[(31-c)*S+25,PERF.indexOf(r)*26+44]};
  let s='<rect x="30" y="22" width="952" height="488" rx="6" fill="#d9b77a" stroke="#a5833f"/>';
  PERF.forEach((r,i)=>{const y=i*26+44;if(r)for(const x of[14,998])s+=`<text x="${x}" y="${y+5}" text-anchor="middle" font-size="15" fill="var(--soft)">${r.replace('T','위').replace('B','아래').replace('-','−')}</text>`;for(let c=1;c<=30;c++)s+=`<circle cx="${c*S+25}" cy="${y}" r="7" fill="#c98a4b"/><circle cx="${c*S+25}" cy="${y}" r="2.6" fill="#5b3a16"/>`});
  for(let c=1;c<=30;c++)s+=`<text x="${(31-c)*S+25}" y="${8.5*26+49}" text-anchor="middle" font-size="13" font-weight="700" fill="#4a3210">${c}</text>`;
  for(const g of groups){const p=g.map(xy),a=[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1]))],b=[Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))],k=g[0].slice(0,2);s+=`<path d="M${a}L${b}" stroke="${/^[TB]\+/.test(k)?'#c8201c':/^[TB]-/.test(k)?'#1550a8':'#eef0f2'}" stroke-width="11" stroke-linecap="round"/><path d="M${a}L${b}" stroke="#00000055" stroke-width="1"/>`}
  for(const h in at){const[x,y]=xy(h);s+=`<g${wires.has(h)?'':` data-ref="${at[h]}"`}><circle cx="${x}" cy="${y}" r="9.5" fill="#fff" stroke="#17160f" stroke-width="1.5"/><text x="${x}" y="${y+3.6}" text-anchor="middle" font-size="${at[h].length>3?7.5:at[h].length>2?8.5:10}" font-weight="700" fill="#17160f">${at[h]}</text></g>`}
  $('sb').innerHTML=s;$('sn').textContent=groups.length;
}

function drawParts(PARTS,key,extra){
let got={};try{got=JSON.parse(localStorage.getItem(key))||{}}catch{}
$('plist').innerHTML=PARTS.map((p,i)=>`${p.g?`<h3 class="gh">${p.g}</h3>`:''}<div class="part" data-part="${p.ref}"><input type="checkbox" id="p${i}" data-k="${p.ref}" ${got[p.ref]?'checked':''}><canvas class="pic" data-pic="${p.ref}" width="256" height="208" tabindex="0" role="img" aria-label="${p.n} 3D 그림"></canvas><label for="p${i}"><b>${p.ref} ${p.n}</b><br>${p.s}${p.m?`<br><span class="note">${p.b?`<span class="bands">${p.b.map(c=>`<i style="background:${c}"></i>`).join('')}</span>`:'표시 '}${p.m}</span>`:''}</label><div><p>${p.d}</p>${p.t?`<p class="note">${p.t}</p>`:''}</div></div>`).join('');
const count=()=>$('cnt').textContent=`${PARTS.length}개 항목 중 ${PARTS.filter(p=>got[p.ref]).length}개 준비`;count();
$('plist').onchange=e=>{got[e.target.dataset.k]=e.target.checked;try{localStorage.setItem(key,JSON.stringify(got))}catch{}count()};
// 첫 줄은 제목이다. 'L1: …'로 시작하면 iOS가 'L1:'을 주소의 앞부분(https: 같은 스킴)으로 보고 글 전체를 퍼센트 인코딩해 붙여 넣는다
$('copy').onclick=()=>copyText($('copy'),`${document.querySelector('h1').textContent} - 구매 목록\n`+PARTS.map(p=>`${p.ref}: ${p.n}, ${p.s}${p.m?` (${p.m})`:''}`).join('\n')+'\n'+extra);
}

// 고른 부품(.on)을 회로도, 배선도, 납땜도, 조립 순서의 그림에서 빨간 둥근 사각형으로 둘러싼다. Safari는 SVG 안쪽 요소의 filter를 그리지 않고,
// 선의 색은 전원과 신호를 구분하므로 바꾸지 않는다. 안에 data-mark가 있으면 그 부분만 둘러싸고, data-top이 있으면 그 아래에 그린다. 인쇄 기판 그림의 rect는
// 제품 페이지가 노란색으로 표시하므로 제외한다. 숨어 있던 그림은 크기를 알 수 없으므로 화면에 나올 때 다시 그린다
const CIRCUITS=':is(#schematic,#wiring,#board,[data-step]) svg';
const markSvg=s=>{s.querySelectorAll('.pickmark').forEach(e=>e.remove());const k=(s.viewBox.baseVal?.width||1000)/(s.getBoundingClientRect().width||1000);
  for(const g of s.querySelectorAll('g[data-ref].on'))for(const e of g.querySelector('[data-mark]')?g.querySelectorAll('[data-mark]'):[g]){const b=e.getBBox(),d=5*k;if(!b.width&&!b.height)continue;
    const m=document.createElementNS(s.namespaceURI,'rect');for(const[n,v]of Object.entries({class:'pickmark',x:b.x-d,y:b.y-d,width:b.width+2*d,height:b.height+2*d,rx:6*k,'aria-hidden':true}))m.setAttribute(n,v);g.parentNode.insertBefore(m,g.parentNode.querySelector(':scope>[data-top]'))}};
let markSize;
const markPicked=()=>{const L=document.querySelectorAll(CIRCUITS);if(!markSize){markSize=new ResizeObserver(q=>q.forEach(e=>markSvg(e.target)));L.forEach(s=>markSize.observe(s))}L.forEach(markSvg)};

// 회로도, 배선도, 3D, 부품 목록 중 어디서 골라도 같은 부품을 함께 표시한다
function setupPick(PARTS,first){
const P=byRef(PARTS);
const pick=r=>{document.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));document.querySelectorAll(`[data-ref="${r}"],[data-part="${r}"]`).forEach(e=>e.classList.add('on'));markPicked();const p=P[r];if(!p)return;document.querySelectorAll('.pickbox').forEach(e=>e.innerHTML=`<h3>${r} ${p.n}, ${p.s}</h3><p>${p.d}</p>`);window.dispatchEvent(new CustomEvent('pickpart',{detail:r}))};
for(const i of['sch','bb','sb']){if(!$(i)?.matches('svg'))continue;const f=e=>{const g=e.target.closest('[data-ref]');if(g){e.preventDefault();pick(g.dataset.ref)}};$(i).onclick=f;$(i).onkeydown=e=>{if(e.key=='Enter'||e.key==' ')f(e)}}
if(first)pick(first);
return pick;
}

// ── 조립 단계 그림 ──
// STEPS의 한 단계: {add:[꽂는 순서], probe:['빨간 막대 구멍','검은 막대 구멍','읽을 값']}
// add의 표기: 'w:a5' 점퍼선, 'C9' 부품, 'x:BT1.+' 기판으로 가는 선, 'd:MIC1.SCK' 바로 잇는 선
const findItem=(LAYOUT,id)=>{const[t,k]=id.includes(':')?id.split(':'):['p',id];
  const c=LAYOUT.find(c=>t==='w'?c.k==='wire'&&c.p[0]===k:t==='x'?c.k==='ext'&&c.ref+'.'+Object.keys(c.p)[0]===k:t==='d'?c.k==='direct'&&c.p[1]===k:c.ref===k&&c.k!=='ext'&&c.k!=='direct');
  if(!c)throw Error('배치에 없는 부품 '+id);return{id,t,c}};
function drawSteps(PARTS,LAYOUT,STEPS){
  const P=byRef(PARTS),m=s=>s.replace('-','−');
  document.querySelectorAll('[data-step]').forEach(el=>{
    const n=+el.dataset.step,now=STEPS[n].add.map(i=>findItem(LAYOUT,i)),old=new Set(STEPS.slice(0,n).flatMap(s=>s.add).map(i=>findItem(LAYOUT,i).c)),cur=new Set(now.map(i=>i.c));
    let s=boardSvg(PARTS,LAYOUT,c=>cur.has(c)?'':old.has(c)?'dim':'hide').replace(/ tabindex="0" role="button"/g,'');
    const box=[];s+='<g data-top>'; // 측정 막대, 꽂을 구멍, 번호는 고른 부품의 표시보다 위에 그린다
    const pr=STEPS[n].probe;if(pr){const[a,b]=[holeXY(pr[0]),holeXY(pr[1])],R=a[0]>=b[0]?1:-1,ym=Math.min(560,Math.max(a[1],b[1])+70);
      for(const[p,c,d]of[[a,'#c8201c',R],[b,'#17160f',-R]]){const X=p[0]+d*38,Y=p[1]+50;s+=`<path d="M${p}L${p[0]+d*12} ${p[1]+15}" stroke="#a9aaa6" stroke-width="3"/><path d="M${p[0]+d*12} ${p[1]+15}L${X} ${Y}" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`;box.push([X+d*10,Y+10],p)}
      const W=pr[2].length*13+24,cx=(a[0]+b[0])/2,cy=Math.max(a[1],b[1])+92;s+=`<rect x="${cx-W/2}" y="${cy-20}" width="${W}" height="38" rx="6" fill="#17160f"/><rect x="${cx-W/2+5}" y="${cy-15}" width="${W-10}" height="28" rx="3" fill="#cfe0bd"/><text x="${cx}" y="${cy+6}" text-anchor="middle" font-size="18" font-weight="700" fill="#17160f">${pr[2]}</text>`;box.push([cx-W/2,cy-20],[cx+W/2,cy+22])}
    let num='';
    now.forEach(({c},i)=>{if(c.k==='direct')return;const q=Object.values(c.p).map(holeXY);q.forEach(p=>{box.push(p);s+=`<circle cx="${p[0]}" cy="${p[1]}" r="6.5" fill="none" stroke="#c8201c" stroke-width="2"/>`});
      let x,y;if(c.k==='ext'){const e=extXY(c);x=e[0]-e[2]/2;y=e[1]+(e[1]>300?15:-1);box.push([e[0]-e[2]/2-14,e[1]-14],[e[0]+e[2]/2,e[1]+20])}
      else{const a=q[0],b=q[q.length-1];x=(a[0]+b[0])/2;y=(a[1]+b[1])/2;const v=a[0]===b[0];if(c.k==='wire'&&Math.abs(a[1]-b[1])>300&&a[0]<200)x=a[0]*.25+34.5;else if(c.k==='mod')y+=48;else if(v)x-=20;else y-=c.k==='wire'?0:19}
      num+=`<g font-weight="700"><circle cx="${x}" cy="${y}" r="10" fill="#ffd21f" stroke="#17160f" stroke-width="1.5"/><text x="${x}" y="${y+4.5}" text-anchor="middle" font-size="12.5" fill="#17160f">${i+1}</text></g>`});
    s+=num+'</g>';
    // 이번 단계에 필요한 부분만 확대한다
    let x0=Math.min(...box.map(p=>p[0]))-40,x1=Math.max(...box.map(p=>p[0]))+40,y0=Math.min(...box.map(p=>p[1]))-26,y1=Math.max(...box.map(p=>p[1]))+26;
    if(x1-x0<460){const c=(x0+x1)/2;x0=c-230;x1=c+230}x0=Math.max(0,x0);x1=Math.min(boardW(),x1);if(x1-x0<460)x0===0?x1=460:x0=x1-460;y0=Math.max(0,y0);y1=Math.min(560,Math.max(y1,y0+230));
    const spot=c=>c.k==='wire'?`점퍼선 ${m(c.p[0])} ↔︎ ${m(c.p[1])}`:c.k==='ext'?`${c.l} 선 → ${m(Object.values(c.p)[0])}`:c.k==='direct'?`${dirName(P,c.p[1])} ↔︎ ${dirName(P,c.p[0])} (바로 연결)`
      :`<b>${c.ref}</b> ${/^(res|cap|elec|trim|diode)$/.test(c.k)?P[c.ref].s.split(' · ')[0]:P[c.ref].n.split(' (')[0]} → ${c.txt||Object.entries(c.p).map(([k,h])=>(c.k==='diode'?({A:'띠 없는 쪽 ',K:'띠 있는 쪽 '})[k]:({A:'긴 다리 ',K:'짧은 다리 ','+':'+ ','-':'− '})[k]||'')+m(h)).join(', ')}`;
    el.classList.toggle('wide',x1-x0>640);
    el.innerHTML=`<div class="draw scroll" style="color-scheme:light" tabindex="0"><svg style="min-width:${Math.round((x1-x0)*.72)}px" viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" role="img" aria-label="이 단계에서 꽂을 부품의 위치">${s}</svg></div><figcaption><strong>꽂는 순서</strong><ol>${now.map(i=>`<li>${spot(i.c)}</li>`).join('')}</ol><p class="note">번호가 붙은 진한 부품이 이번에 꽂을 것이고, 흐린 부품은 앞 단계에서 꽂은 것입니다.${pr?` 빨간 막대 ${m(pr[0])}, 검은 막대 ${m(pr[1])}에서 전압을 측정합니다.`:''}</p></figcaption>`;
  });
}
const dirName=(P,x)=>{const[r,k]=x.split('.');return`${P[r]?.nick||({U1:'ESP32',MIC1:'마이크',U2:'앰프',VR1:'볼륨',SP1:'스피커'})[r]||r} ${k.replace('-','−')}`};
// ── 조립 실습의 단계 해설 ──
// 제품 폴더의 lessons.js에 단계 순서대로 둔다. 두 조립 실습(practice3d.js, mechpractice.js)이 함께 쓴다.
//   const LESSONS=[{why:'이 단계에서 완성하는 기능과 빠뜨렸을 때의 결과', theory:[['개념의 이름','원리, 식, 이 제품의 숫자로 한 계산'],…], more:[['../basics/index.html#amp','앰프'],…]},…]
const LESSON_HTML='<details id="lesson"><summary>이 단계의 의미와 이론</summary><div id="lbody"></div></details>';
let lessonAt=-1;
// 조립 실습의 헤더
const practiceHead=title=>`<header class="gh0 sign"><nav aria-label="사이트"><a href="../index.html">홈</a><a href="index.html">설계도 보기</a><a data-menu href="../index.html#blueprints">다른 제품</a></nav><h1>${title} 조립 실습</h1><div class="modes"><button data-mode="guide">따라 하기</button><button data-mode="hard">도전</button></div></header>`;
const showLesson=(i,open)=>{const L=typeof LESSONS==='undefined'?null:LESSONS[i],box=$('lesson');box.hidden=!L;if(!L)return;
  if(i!==lessonAt){lessonAt=i;$('lbody').innerHTML=`<h3>이 단계의 의미</h3><p>${L.why}</p>${L.theory.map(([h,t])=>`<h3>${h}</h3><p>${t}</p>`).join('')}${L.more?.length?`<h3>더 알아보기</h3><ul>${L.more.map(([u,n])=>`<li><a href="${u}">${n}</a></li>`).join('')}</ul>`:''}`;
    box.open=innerWidth>760}
  if(open)box.open=true};
