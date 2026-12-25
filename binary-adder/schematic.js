// 회로도(drawSchematic)와 첫 화면의 논리 그림(drawLogic). K는 assets/logic.js의 logicKit이다.
// 자리마다 같은 전가산기를 네 번 그린다. n은 자리 번호이고 각 IC의 n번째 게이트를 쓴다.
function drawSchematic(K){
  const{w,dot,gnd,up,tag,t}=K;let s='';
  // 입력: 스위치, 풀다운
  ['A3','A2','A1','A0','B3','B2','B1','B0'].forEach((n,i)=>{const x=60+i*160,p=NETS[n].find(q=>q.startsWith('DSW1.')).slice(5),v=17-p;
    K.pin('DSW1.'+v,x,60);K.pin('DSW1.'+p,x,110);
    s+=up(x,60)+K.g('DSW1',`<path ${K.I} d="M${x} 60V70M${x} 100V110M${x} 100L${x-17} 74"/>`+K.t(x+10,78,'DSW1','start','--ink',14)+K.t(x+10,95,(i+1)+'번','start','--soft',13)+`<circle cx="${x}" cy="70" r="4" fill="var(--ink)"/><circle cx="${x}" cy="100" r="4" fill="var(--ink)"/>`,x-20,56,90,58)
      +w([x,110],[x,140])+dot(x,130)+w([x,130],[x+24,130])+tag(n,x+24,130)+K.rv('R'+(i+1),'10kΩ',x,140,220)+gnd(x,220)});
  // 전가산기 네 개
  for(let n=0;n<4;n++){const X=20+n%2*665,Y=280+(n>>1)*290,at=(x,y)=>[X+x,Y+y];
    s+=`<rect x="${X-10}" y="${Y-22}" width="645" height="284" rx="10" fill="none" stroke="var(--line)" stroke-width="2"/>`+t(X+470,Y+4,`${2**n}의 자리`,'start','--soft',16);
    s+=tag('A'+n,...at(46,40),'r')+tag('B'+n,...at(46,66),'r')+w(at(46,40),at(120,40))+w(at(46,66),at(64,66),at(64,60),at(120,60))+dot(...at(80,40))+w(at(80,40),at(80,220),at(120,220))+dot(...at(98,60))+w(at(98,60),at(98,240),at(120,240))
      +K.gate('U1',n,...at(120,50))+K.gate('U2',n,...at(120,230))
      +w(at(196,50),at(330,50))+dot(...at(250,50))+w(at(250,50),at(250,140),at(330,140))+K.gate('U3',n,...at(330,60))+K.gate('U4',n,...at(330,150))
      +w(at(330,70),at(300,70),at(300,190),...(n?[at(285,190)]:[]))+dot(...at(300,160))+w(at(300,160),at(330,160))+(n?tag('CY'+n,...at(285,190),'r'):gnd(...at(300,190)))
      +w(at(406,60),at(440,60))+tag('S'+n,...at(440,60))+w(at(406,150),at(450,150),at(450,200),at(480,200))+w(at(196,230),at(460,230),at(460,220),at(480,220))+K.gate('U5',n,...at(480,210),{swap:1})+w(at(556,210),at(572,210))+tag('CY'+(n+1),...at(572,210))}
  // 출력과 전원
  [['CY4',5,'16'],['S3',4,'8'],['S2',3,'4'],['S1',2,'2'],['S0',1,'1']].forEach(([n,k,v],i)=>{const x=40+i*104;s+=tag(n,x+14,870)+w([x+14,870],[x,870],[x,884])+K.ledv('LED'+k,v,x,884,960)+K.rv('R'+(k+8),'1kΩ',x,960,1040)+gnd(x,1040)});
  for(let i=1;i<=5;i++)s+=K.power('U'+i,'C'+i,560+(i-1)%3*205,900+(i>3)*215);
  s+=K.ic('J1','USB-C 5V',1010,1110,110,110,{R:[['+','5V',1135],['-','GND',1195]]})+w([1134,1135],[1180,1135])+w([1134,1195],[1180,1195])+K.cv('C6','47µF',1180,1135,1195,1)+up(1180,1135)+gnd(1180,1195);
  return s;
}
function drawLogic(K){
  const{w,dot,gnd,bit,t}=K;let s='';
  for(let n=3;n>=0;n--){const X=48+(3-n)*172,p=(x,y)=>[X+x,y],yc=n%2?460:478,yi=n%2?478:460;
    s+=`<rect x="${X-2}" y="4" width="166" height="500" rx="10" fill="${n%2?'#0000000a':'none'}"/>`;
    s+=w(p(34,24),p(34,50),p(8,50),p(8,150),p(56,150))+dot(...p(8,80))+w(p(8,80),p(56,80))+w(p(90,24),p(90,62),p(20,62),p(20,170),p(56,170))+dot(...p(20,100))+w(p(20,100),p(56,100))
      +w(p(132,90),p(146,90),p(146,206),p(32,206),p(32,310),p(56,310))+dot(...p(32,240))+w(p(32,240),p(56,240))
      +w(p(56,260),p(20,260),p(20,n?yi:455))+dot(...p(20,330))+w(p(20,330),p(56,330))+(n?'':gnd(...p(20,455)))
      +w(p(132,320),p(140,320),p(140,364),p(44,364),p(44,430),p(56,430))+w(p(132,160),p(161,160),p(161,378),p(32,378),p(32,410),p(56,410))
      +w(p(132,250),p(151,250),p(151,540))+w(p(132,420),p(140,420),p(140,yc),...(n===3?[p(-24,yc),p(-24,540)]:[p(-152,yc)]));
    s+=[['U1',90,'P'],['U2',160,'G'],['U3',250,'S'],['U4',320,'T'],['U5',420,'CY']].map(([u,y,q])=>K.gate(u,n,...p(56,y),{name:''}).replace(/<text[^>]*font-size="12"[^>]*>.*?<\/text>/g,'')+bit(q==='CY'?q+(n+1):q+n,...p(90,y))).join('');
    for(const[k,x]of[['A',34],['B',90]])s+=`<g data-in="${k+n}" tabindex="0" role="button" style="cursor:pointer" aria-label="${k}의 ${2**n}의 자리">${bit(k+n,...p(x,24)).replace('r="12.5"','r="17"')}</g>`+t(...p(x+22,31),k,'start','--ink',17);
    s+=`<g data-led="S${n}"><circle cx="${X+151}" cy="556" r="24" fill="#2e9e5b" class="halo" opacity="0"/><circle cx="${X+151}" cy="556" r="16" stroke="#17160f" stroke-width="2.5"/></g>`+t(...p(128,563),2**n,'end','--ink',19)}
  s+=`<g data-led="CY4"><circle cx="24" cy="556" r="24" fill="#d3271f" class="halo" opacity="0"/><circle cx="24" cy="556" r="16" stroke="#17160f" stroke-width="2.5"/></g>`+t(50,563,'16','start','--ink',19);
  return s;
}
if(typeof module!=='undefined')module.exports={drawSchematic,drawLogic};
