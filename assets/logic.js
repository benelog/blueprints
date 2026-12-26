// 논리 회로 제품의 공용 코드. 화면 없이도 돌아가서 tools/logic-check.mjs가 같은 코드로 점검한다.
//   CHIPS        IC의 핀 배치와 게이트
//   logicSim     연결 정보(NETS)를 그대로 돌리는 논리 시뮬레이션
//   logicKit     게이트 기호 회로도. 그린 선의 좌표에서 연결 관계를 다시 뽑아 NETS와 대조할 수 있다
//   liveLogic    회로 그림의 선과 게이트에 0과 1을 표시한다
//   logicCase    앞판에 창이 있는 상자의 3D 모형
const CHIPS=(()=>{
  const quad=t=>({n:14,vcc:14,gnd:7,gates:[[t,[1,2],3],[t,[4,5],6],[t,[9,10],8],[t,[12,13],11]]});
  // 게이트보다 큰 조합 회로는 출력마다 함수 하나로 쓴다. 값은 1만 HIGH로 보고, null을 돌려주면 출력이 끊긴 상태다
  const bin=a=>a.reduce((s,x,i)=>s+(x===1?2**i:0),0),dec=k=>([g1,g2a,g2b,...a])=>g1===1&&g2a!==1&&g2b!==1&&bin(a)===k?0:1;
  const mux=([g,a,b,...c])=>g!==1&&c[bin([a,b])]===1?1:0,sum=k=>([c,...x])=>(bin([c])+bin(x.slice(0,4))+bin(x.slice(4)))>>k&1,inv3=([g1,g2,a])=>g1===1||g2===1?null:a===1?0:1;
  return{'74HC00':quad('nand'),'74HC08':quad('and'),'74HC32':quad('or'),'74HC86':quad('xor'),
    '74HC14':{n:14,vcc:14,gnd:7,gates:[1,3,5,9,11,13].map(a=>['not',[a],a<7?a+1:a-1])},
    '74HC74':{n:14,vcc:14,gnd:7,gates:[],ffs:[{clr:1,d:2,clk:3,pre:4,q:5,nq:6},{clr:13,d:12,clk:11,pre:10,q:9,nq:8}]},
    '74HC138':{n:16,vcc:16,gnd:8,gates:[15,14,13,12,11,10,9,7].map((y,k)=>[dec(k),[6,4,5,1,2,3],y])},
    '74HC153':{n:16,vcc:16,gnd:8,gates:[[mux,[1,14,2,6,5,4,3],7],[mux,[15,14,2,10,11,12,13],9]]},
    '74HC161':{n:16,vcc:16,gnd:8,gates:[],cnt:{clr:1,clk:2,d:[3,4,5,6],enp:7,ent:10,load:9,q:[14,13,12,11],co:15}},
    '74HC283':{n:16,vcc:16,gnd:8,gates:[4,1,13,10,9].map((y,k)=>[sum(k),[7,5,3,14,12,6,2,15,11],y])},
    '74HC540':{n:20,vcc:20,gnd:10,gates:[2,3,4,5,6,7,8,9].map(a=>[inv3,[1,19,a],20-a])},
    'CD4017':{n:16,vcc:16,gnd:8,gates:[],ctr:{clk:14,inh:13,rst:15,q:[3,2,4,7,10,1,5,6,9,11],co:12}},
    'NE555':{n:8,vcc:8,gnd:1,gates:[],osc:{out:3,rst:4}}};
})();
const GATE={and:a=>a.every(x=>x===1)?1:0,or:a=>a.some(x=>x===1)?1:0,nand:a=>a.every(x=>x===1)?0:1,nor:a=>a.some(x=>x===1)?0:1,xor:a=>a.filter(x=>x===1).length%2,not:a=>a[0]===1?0:1};
// IC의 입력 핀 목록
const chipInputs=c=>[...c.gates.flatMap(g=>g[1]),...(c.ffs||[]).flatMap(f=>[f.clr,f.d,f.clk,f.pre]),...(c.ctr?[c.ctr.clk,c.ctr.inh,c.ctr.rst]:[]),...(c.cnt?[c.cnt.clr,c.cnt.clk,...c.cnt.d,c.cnt.enp,c.cnt.ent,c.cnt.load]:[])];

// 한 번의 tick이 게이트 한 단의 지연이다. 전선의 값은 센 신호(전원, 게이트 출력)가 약한 신호(풀업, 풀다운)를 이긴다.
// slow: 커패시터가 달려 다른 신호가 모두 정해진 뒤에 바뀌는 전선의 이름
function logicSim(PARTS,NETS,{slow=[]}={}){
  const names=Object.keys(NETS),of={};names.forEach((n,i)=>NETS[n].forEach(p=>of[p]=i));
  const at=(r,p)=>of[r+'.'+p],chips=[],R=[],D=[],L=[],Q=[],SW={};
  for(const p of PARTS){const r=p.ref;
    if(p.chip)chips.push({ref:r,...CHIPS[p.chip]});
    else if(/^R\d/.test(r))R.push([at(r,1),at(r,2)]);
    else if(/^D\d/.test(r))D.push([at(r,'A'),at(r,'K')]);
    else if(/^LED/.test(r))L.push([r,at(r,'A'),at(r,'K')]);
    else if(/^BZ/.test(r))L.push([r,at(r,'+'),at(r,'-')]);
    else if(/^Q\d/.test(r))Q.push({pnp:/^BC55/.test(p.s),c:at(r,'C'),b:at(r,'B'),e:at(r,'E')});
    else if(/^SW/.test(r))SW[r]=[at(r,1),at(r,2)];
    else if(/^DSW/.test(r))for(let i=1;i<=8;i++)SW[r+':'+i]=[at(r,i),at(r,17-i)]}
  const n=names.length,vdd=names.indexOf('V5'),vss=names.indexOf('GND'),slowI=new Set(slow.map(s=>names.indexOf(s)));
  let val=Array(n).fill(null),old=val.slice(),str=[],on={},ext={},grp=[],clash=[];
  const ffs=chips.flatMap(c=>(c.ffs||[]).map(f=>({ref:c.ref,f,q:0,last:null}))),ctrs=chips.filter(c=>c.ctr).map(c=>({ref:c.ref,f:c.ctr,k:0,last:null})),cnts=chips.filter(c=>c.cnt).map(c=>({ref:c.ref,f:c.cnt,k:0,last:null}));
  // 전선마다 값과 세기를 정한다
  const solve=out=>{const g=names.map((_,i)=>i),f=i=>g[i]===i?i:g[i]=f(g[i]);
    for(const k in on)if(on[k]&&SW[k]&&SW[k][0]!==undefined&&SW[k][1]!==undefined)g[f(SW[k][0])]=f(SW[k][1]);
    grp=names.map((_,i)=>f(i));const v=Array(n).fill(null),s=Array(n).fill(0);clash=[];
    const set=(i,x,k)=>{i=grp[i];if(k>=3&&s[i]>=3&&v[i]!==x)clash.push(names[i]);if(k>s[i]+1e-9){v[i]=x;s[i]=k;return true}return false};
    set(vdd,1,4);set(vss,0,4);for(const[i,x]of out)if(i!==undefined&&x!==null)set(i,x,3);for(const k in ext)set(names.indexOf(k),ext[k],3);
    for(let go=true,c=0;go&&c<60;c++){go=false;
      for(const[a,b]of R)for(const[x,y]of[[a,b],[b,a]]){const i=grp[x];if(v[i]!==null&&set(y,v[i],Math.min(1,s[i])*.9))go=true}
      for(const[a,k]of D){const i=grp[a];if(v[i]===1&&s[i]>=1&&set(k,1,Math.min(2,s[i]*.8)))go=true;const j=grp[k];if(v[j]===0&&s[j]>=1&&set(a,0,Math.min(2,s[j]*.8)))go=true} // K가 0이면 풀업으로 1인 A도 0이 된다
      for(const q of Q)if(v[grp[q.b]]===(q.pnp?0:1)&&v[grp[q.e]]===(q.pnp?1:0)&&set(q.c,q.pnp?1:0,2))go=true}
    str=names.map((_,i)=>s[grp[i]]);return names.map((_,i)=>v[grp[i]])};
  const outs=()=>{const o=[];
    for(const c of chips){for(const[t,a,y]of c.gates)o.push([at(c.ref,y),(GATE[t]||t)(a.map(p=>val[at(c.ref,p)]))])}
    for(const x of ffs){const V=p=>val[at(x.ref,p)],ck=V(x.f.clk);
      if(ck===1&&x.last===0)x.q=old[at(x.ref,x.f.d)]===1?1:0; // D는 클록보다 한 단 먼저의 값을 쓴다(셋업 시간)
      x.last=ck;let q=x.q,nq=1-q;if(V(x.f.clr)===0){x.q=q=0;nq=1}if(V(x.f.pre)===0){x.q=q=1;nq=V(x.f.clr)===0?1:0}
      o.push([at(x.ref,x.f.q),q],[at(x.ref,x.f.nq),nq])}
    for(const x of ctrs){const V=p=>val[at(x.ref,p)],ck=V(x.f.clk)===1&&V(x.f.inh)===0?1:0;
      if(ck&&x.last===0)x.k=(x.k+1)%10;x.last=ck;if(V(x.f.rst)===1)x.k=0;
      x.f.q.forEach((p,i)=>o.push([at(x.ref,p),i===x.k?1:0]));o.push([at(x.ref,x.f.co),x.k<5?1:0])}
    // 74HC161: 클록이 올라가는 순간 LOAD가 0이면 D를 저장하고, 아니면 ENP와 ENT가 모두 1일 때 1을 더한다. CLR은 클록과 관계없다
    for(const x of cnts){const V=p=>val[at(x.ref,p)],W=p=>old[at(x.ref,p)],ck=V(x.f.clk);
      if(ck===1&&x.last===0)x.k=W(x.f.load)!==1?x.f.d.reduce((s,p,i)=>s+(W(p)===1?2**i:0),0):W(x.f.enp)===1&&W(x.f.ent)===1?(x.k+1)%16:x.k;
      x.last=ck;if(V(x.f.clr)===0)x.k=0;x.f.q.forEach((p,i)=>o.push([at(x.ref,p),x.k>>i&1]));o.push([at(x.ref,x.f.co),x.k===15&&V(x.f.ent)===1?1:0])}
    return o};
  const tick=hold=>{const v=solve(outs());if(hold)for(const i of slowI)v[i]=val[i];old=val;const ch=v.some((x,i)=>x!==val[i]);val=v;return ch};
  // 값이 더 바뀌지 않을 때까지 돌리고 걸린 단수를 돌려준다
  const settle=(max=200)=>{let k=0,last=0;for(let r=0;r<8;r++){for(let q=0;q<2;){if(++k>max)return Infinity;if(tick(slowI.size>0)){q=0;last=k}else q++}if(!slowI.size||!tick(false))break}return last};
  // LED와 부저: +에서 저항, LED, 켜진 트랜지스터를 지나 −까지 이어지면 켜진다
  const lit=()=>{const reach=(want)=>{const S=new Set(names.map((_,i)=>grp[i]).filter((g,i)=>val[i]===want&&str[i]>=2));const strong=i=>str[i]>=2;
      for(let go=true;go;){go=false;const add=(a,b)=>{if(S.has(grp[a])&&!S.has(grp[b])&&!strong(b)){S.add(grp[b]);go=true}};
        for(const[a,b]of R){add(a,b);add(b,a)}for(const[,a,k]of L)want?add(a,k):add(k,a)}return S};
    const hi=reach(1),lo=reach(0),o={};for(const[r,a,k]of L)o[r]=hi.has(grp[a])&&lo.has(grp[k])&&grp[a]!==grp[k];return o};
  const S={names,chips,sw:(k,v)=>{on[k]=!!v;return S},force:(k,v)=>{ext[k]=v;return S},settle,tick,lit,
    net:k=>val[names.indexOf(k)],pin:p=>val[of[p]],netOf:p=>names[of[p]],on:k=>!!on[k],get clash(){return clash},
    level:k=>str[names.indexOf(k)],
    floating:()=>chips.flatMap(c=>chipInputs(c).filter(p=>of[c.ref+'.'+p]===undefined||val[of[c.ref+'.'+p]]===null).map(p=>c.ref+'.'+p)),
    state:()=>[...ffs.map(x=>x.q),...ctrs.map(x=>x.k),...cnts.map(x=>x.k)],setState:a=>{ffs.forEach((x,i)=>x.q=a[i]);[...ctrs,...cnts].forEach((x,i)=>x.k=a[ffs.length+i]);return S}};
  settle();return S;
}

// 게이트 하나의 그림. 입력은 왼쪽 (x, y±10), 출력은 오른쪽 (x+76, y)
const gateShape=(t,x,y,st='stroke="var(--ink)" stroke-width="2.4" fill="none"')=>{const b=x+14,D={
  and:`M${b} ${y-20}h22a20 20 0 0 1 0 40h-22z`,or:`M${b-4} ${y-20}h12q26 0 36 20q-10 20-36 20h-12q12-20 0-40z`};
  D.nand=D.and;D.nor=D.xor=D.or;D.not=`M${b} ${y-17}l34 17-34 17z`;
  const tip={and:b+42,nand:b+42,or:b+44,nor:b+44,xor:b+44,not:b+34}[t],bub=/^(n)/.test(t),e=bub?tip+10:tip,one=t==='not',in0=/or$/.test(t)?(t==='xor'?b-6:b+.5):b;
  return `<path ${st.replace('fill="none"','fill="var(--gate,var(--board))"')} d="${D[t]}"/>`+(t==='xor'?`<path ${st} d="M${b-11} ${y-20}q12 20 0 40"/>`:'')+(bub?`<circle cx="${tip+5}" cy="${y}" r="5" ${st.replace('fill="none"','fill="var(--gate,var(--board))"')}/>`:'')
    +`<path ${st} d="${one?`M${x} ${y}H${b}`:`M${x} ${y-10}H${in0}M${x} ${y+10}H${in0}`}M${e} ${y}H${x+76}"/>`};

// 회로도 도구. diagram.js의 schematicKit에 게이트와 IC 상자를 더하고, 그린 선(segs), 점(dots), 핀(pins), 이름표(tags)를 기록한다.
function logicKit(PARTS){
  const k=schematicKit(PARTS),P=byRef(PARTS),rec={segs:[],dots:[],pins:[],tags:[]};
  const I='stroke="var(--ink)" stroke-width="2.4" fill="none" stroke-linejoin="round"',pin=(p,x,y)=>{rec.pins.push([p,x,y]);return''};
  const w=(...p)=>`<path ${I} data-seg="${rec.segs.push(p)-1}" d="M${p.map(a=>a.join(' ')).join('L')}"/>`;
  const dot=(x,y)=>{rec.dots.push([x,y]);return k.dot(x,y)};
  const up=(x,y)=>{rec.tags.push(['V5',x,y]);return k.up(x,y,'5V')},gnd=(x,y)=>{rec.tags.push(['GND',x,y]);return k.gnd(x,y)};
  // 이름표: 같은 이름끼리 이어진 것으로 읽는다. a는 선이 붙는 쪽. text를 주면 화면에는 그 글자를 쓴다
  const tag=(net,x,y,a='l',text=net)=>{rec.tags.push([net,x,y]);const W=text.length*8.6+18,X=a==='l'?x:x-W;return`<g data-tag="${net}"><rect x="${X}" y="${y-12}" width="${W}" height="24" rx="12" fill="var(--sign)" stroke="var(--ink)" stroke-width="1.5"/><text x="${X+W/2}" y="${y+5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--onsign)">${text}</text></g>`};
  const two=(f,r,a,b,p)=>{pin(r+'.'+p[0],...a);pin(r+'.'+p[1],...b);return f};
  const pol=(r,p)=>/^LED|^D\d/.test(r)?['A','K']:p;
  const o={...k,I,w,dot,up,gnd,tag,pin,rec,
    rv:(r,v,x,a,b,p=[1,2])=>two(k.rv(r,v,x,a,b),r,[x,a],[x,b],p),rh:(r,v,a,b,y,p=[1,2])=>two(k.rh(r,v,a,b,y),r,[a,y],[b,y],p),
    cv:(r,v,x,a,b,e)=>two(k.cv(r,v,x,a,b,e),r,[x,a],[x,b],e?['+','-']:[1,2]),ledv:(r,v,x,a,b)=>two(k.ledv(r,v,x,a,b),r,[x,a],[x,b],pol(r)),
    dh:(r,v,a,b,y)=>two(k.dh(r,v,a,b,y),r,[a,y],[b,y],pol(r)),btn:(r,v,a,b,y,p=[1,2])=>two(k.btn(r,v,a,b,y),r,[a,y],[b,y],p),
    npn:(r,v,x,y)=>{pin(r+'.B',x-34,y);pin(r+'.C',x+14,y-44);pin(r+'.E',x+14,y+44);return k.npn(r,v,x,y)},
    pnp:(r,v,x,y)=>{pin(r+'.B',x-34,y);pin(r+'.E',x+14,y-44);pin(r+'.C',x+14,y+44);const{w,lab,g}=k;return g(r,w([x-34,y],[x-8,y])+w([x-8,y-22],[x-8,y+22])+w([x-8,y-10],[x+14,y-28],[x+14,y-44])+w([x-8,y+10],[x+14,y+28],[x+14,y+44])+`<path d="M${x-7} ${y-10}l14-4-7-10z" fill="var(--ink)"/>`+lab(x+24,y-2,r,v),x-34,y-44,130,88)},
    // 게이트. i는 IC 안에서 몇 번째 게이트인지. swap이면 두 입력의 위아래를 바꾼다
    gate:(r,i,x,y,{swap,name}={})=>{const[t,a,q]=CHIPS[P[r].chip].gates[i],A=swap?[...a].reverse():a,one=A.length===1;
      A.forEach((p,j)=>pin(r+'.'+p,x,one?y:y-10+j*20));pin(r+'.'+q,x+76,y);
      const num=(X,Y,s,an='middle')=>`<text x="${X}" y="${Y}" text-anchor="${an}" font-size="12" fill="var(--soft)">${s}</text>`;
      return k.g(r,gateShape(t,x,y,I)+A.map((p,j)=>num(t==='xor'?x-7:x+5,(one?y:y-10+j*20)-4,p)).join('')+num(x+72,y-5,q)+`<text x="${x+36}" y="${y-26}" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--ink)">${name??r+'ABCDEF'[i]}</text>`,x,y-24,76,48)},
    // IC 상자. L, R, T, B는 [핀 번호, 이름, 위치] 목록이고 핀은 상자 밖 14에 있다
    ic:(r,label,x,y,W,H,{L=[],R=[],T=[],B=[]})=>{let s=`<rect x="${x}" y="${y}" width="${W}" height="${H}" stroke="var(--ink)" stroke-width="2.4" fill="var(--board)"/>`;
      const T1=(X,Y,t,a,z=14,c='--ink')=>/^[+-]$/.test(t)?'':`<text x="${X}" y="${Y}" text-anchor="${a}" font-size="${z}" fill="var(${c})">${t}</text>`,stub=(a,b)=>`<path ${I} d="M${a}L${b}"/>`;
      for(const[p,n,q]of L){pin(r+'.'+p,x-14,q);s+=stub([x-14,q],[x,q])+T1(x+7,q+5,n,'start')+T1(x-3,q-4,p,'end',12,'--soft')}
      for(const[p,n,q]of R){pin(r+'.'+p,x+W+14,q);s+=stub([x+W,q],[x+W+14,q])+T1(x+W-7,q+5,n,'end')+T1(x+W+3,q-4,p,'start',12,'--soft')}
      for(const[p,n,q]of T){pin(r+'.'+p,q,y-14);s+=stub([q,y],[q,y-14])+T1(q,y+17,n,'middle')+T1(q+5,y-4,p,'start',12,'--soft')}
      for(const[p,n,q]of B){pin(r+'.'+p,q,y+H+14);s+=stub([q,y+H],[q,y+H+14])+T1(q,y+H-7,n,'middle')+T1(q+5,y+H+12,p,'start',12,'--soft')}
      return k.g(r,s+`<text x="${x+W/2}" y="${y+H/2}" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)">${r}</text>`+T1(x+W/2,y+H/2+18,label,'middle',13,'--soft'),x,y,W,H)},
    // 게이트 IC의 전원 핀과 바로 옆 커패시터
    power:(r,c,x,y,v='100nF')=>{const C=CHIPS[P[r].chip];return o.ic(r,P[r].chip,x,y,92,96,{T:[[C.vcc,'VCC',x+46]],B:[[C.gnd,'GND',x+46]]})+w([x+46,y-14],[x+46,y-24])+up(x+46,y-24)+dot(x+46,y-24)+w([x+46,y-24],[x+130,y-24],[x+130,y])+o.cv(c,v,x+130,y,y+70)+w([x+130,y+70],[x+130,y+84])+gnd(x+130,y+84)+gnd(x+46,y+110)}};
  return o;
}
// 그린 좌표에서 연결된 묶음을 뽑는다. 선 끝이 다른 선의 가운데에 닿았는데 점이 없으면 warn에 남긴다.
function readSchematic(rec){
  const {segs,dots,pins,tags}=rec,N=segs.length+pins.length,uf=[...Array(N+tags.length).keys()],f=i=>uf[i]===i?i:uf[i]=f(uf[i]),u=(a,b)=>{uf[f(a)]=f(b)},E=.6,warn=[];
  const same=(a,b)=>Math.abs(a[0]-b[0])<E&&Math.abs(a[1]-b[1])<E,onSeg=(p,s)=>s.some((a,i)=>{if(!i)return false;const b=s[i-1],l=Math.hypot(a[0]-b[0],a[1]-b[1]);if(!l)return false;const c=Math.abs((p[0]-b[0])*(a[1]-b[1])-(p[1]-b[1])*(a[0]-b[0]))/l,t=((p[0]-b[0])*(a[0]-b[0])+(p[1]-b[1])*(a[1]-b[1]))/l/l;return c<E&&t>-1e-3&&t<1+1e-3});
  const pts=[...segs.flatMap((s,i)=>[[s[0],i],[s[s.length-1],i]]),...pins.map(([,x,y],i)=>[[x,y],segs.length+i]),...tags.map(([,x,y],i)=>[[x,y],N+i])];
  for(let i=0;i<pts.length;i++)for(let j=0;j<i;j++)if(same(pts[i][0],pts[j][0]))u(pts[i][1],pts[j][1]);
  for(const[p,i]of pts)segs.forEach((s,j)=>{if(i===j||f(i)===f(j)||!onSeg(p,s))return;if(dots.some(d=>same(d,p)))u(i,j);else warn.push(`점이 없는 접점 (${p})`)});
  for(const d of dots){const on=segs.map((s,i)=>onSeg(d,s)?i:-1).filter(i=>i>=0);if(on.length<2&&![...pins,...tags].some(p=>same(d,[p[1],p[2]])))warn.push(`선이 하나뿐인 점 (${d})`);on.forEach(i=>u(i,on[0]))}
  const nm={};tags.forEach(([n],i)=>{if(nm[n]===undefined)nm[n]=N+i;else u(N+i,nm[n])});
  const groups={};pins.forEach(([p],i)=>(groups[f(segs.length+i)]??={pins:[],tags:new Set}).pins.push(p));tags.forEach(([n],i)=>groups[f(N+i)]?.tags.add(n));
  return{groups:Object.values(groups),warn,segGroup:i=>{const g=groups[f(i)];return g?.pins[0]},tagOf:i=>[...(groups[f(i)]?.tags||[])][0]};
}
// 살아 있는 회로 그림. draw(K)가 그린 선마다 전선 이름을 찾아 두고, 돌려준 함수에 시뮬레이션을 넘기면 값을 칠한다.
// 그림 안에서 bit(핀이나 전선 이름, x, y)로 0과 1이 표시될 자리를 둔다. 전선 이름 앞에 !를 붙이면 뒤집은 값이다.
function liveLogic(el,PARTS,NETS,draw){
  const K=logicKit(PARTS),of={};for(const n in NETS)for(const p of NETS[n])of[p]=n;
  K.bit=(p,x,y)=>`<g data-bit="${NETS[p.replace('!','')]?p:of[p]}"><circle cx="${x}" cy="${y}" r="12.5" stroke="#17160f" stroke-width="1.6"/><text x="${x}" y="${y+7}" text-anchor="middle" font-size="19" font-weight="700"></text></g>`;
  const s=draw(K).replace(/ data-ref="[^"]*" tabindex="0" role="button"/g,''),r=readSchematic(K.rec);el.innerHTML=s;
  const seg=[...el.querySelectorAll('[data-seg]')].map(e=>{const i=+e.dataset.seg,p=r.segGroup(i);return[e,p?of[p]:r.tagOf(i)]}),bits=[...el.querySelectorAll('[data-bit]')].map(e=>[e.firstChild,e.lastChild,e.dataset.bit]);
  // 그림에는 선이 게이트보다 먼저 그려진 것도 있으므로 HIGH인 선만 색을 바꾼다
  return sim=>{for(const[e,n]of seg){const h=sim.net(n)===1;e.style.stroke=h?'#d3271f':'';e.style.strokeWidth=h?4:''}
    for(const[c,t,n]of bits){const v=n[0]==='!'?1-sim.net(n.slice(1)):sim.net(n);c.setAttribute('fill',v===1?'#d3271f':'#fff');t.setAttribute('fill',v===1?'#fff':'#17160f');t.textContent=v??0}};
}

// 63열 브레드보드를 넣는 얕은 상자. 앞판의 창으로 LED와 버튼이 보인다. windows: [가운데 x, 가운데 y, 폭, 높이] (기판의 좌표)
function logicCase(S,PARTS,LAYOUT,{color,side,windows=[],labels=[],title=''}){
  const W=222,H=84,bx=13,win=windows.map(([x,y,w,h])=>new THREE.Path(roundRect(w,h,2.5).getPoints(8).map(p=>p.clone().add(new THREE.Vector2(x+bx,y))).reverse()));
  const X=box3(S,{w:W,h:H,d:25,r:8,color,side,holes:win}),{shell,front,C,F,tag}=X;
  const B=board3d(PARTS,LAYOUT);B.group.position.set(bx,0,-16.4);shell.add(B.group);
  shell.add(group('J1',block(16,18,1.6,'#1f221f',-94,-22,-23),block(9,8.9,3.4,mat('#c3c6c8',METAL),-100,-22,-20.6)),tube([V3(-108,-22,-20.6),V3(-124,-22,-21),V3(-142,-30,-22),V3(-160,-44,-10)],2,mat('#22211a')));
  for(const x of[-80,80])shell.add(block(24,4,22,'#22211a',x,-H/2-2,-13));
  for(const[t,x,y,w,h,z]of labels){const l=label3(t,w,h,{bg:color,size:z||44});l.position.set(x+bx,y,3.15);front.add(l)}
  if(title){const l=label3(title,60,8,{bg:color,size:64});l.position.set(-72,33,3.15);front.add(l)}
  const T={'J1.+':C(-88,-16,-22),'J1.-':C(-88,-28,-22)};
  return{X,B,T,C,F,tag,shell,front,bx,done:(extra=[],more)=>({front,floor:-H/2-4,edge:8,open:X.open,wires:X.wires(B,LAYOUT,PARTS,T,more),tags:[...B.tags.filter(t=>!/^[CR]\d/.test(t.ref)),tag('J1','USB-C 전원',C(-94,-10,-18)),...extra]})};
}
const logicViews=bx=>({done:{target:[0,0,0],from:[-45,80,350],open:0},open:{target:[108,0,20],from:[-40,120,490],open:1},board:{target:[bx,0,-16],from:[0,-70,225],open:1}});
// 제품 페이지의 공통 부분: 회로도, 배선도, 단계 그림, 부품 목록, 3D
function logicPage({key,extra,first,build,view}){
  $('sch').innerHTML=drawSchematic(logicKit(PARTS));drawBoard(PARTS,LAYOUT);drawSteps(PARTS,LAYOUT,STEPS);drawParts(PARTS,key,extra);
  const pick=setupPick(PARTS,first);view($('v3'),pick);partPictures(partStudio(PARTS,LAYOUT,build));return pick;
}
// LED 그림을 켜고 끈다. 그림에는 data-led와 빛 번짐(.halo)이 있다
const setLed=(g,on,color)=>{g.querySelector('.halo').setAttribute('opacity',on?.4:0);g.querySelectorAll('circle')[1].setAttribute('fill',on?color:'#6d6a5c')};
if(typeof module!=='undefined')module.exports={CHIPS,GATE,logicSim,logicKit,readSchematic};
