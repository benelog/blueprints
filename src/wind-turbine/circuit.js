// 소형 풍력 발전기의 회로: 연결 정보(NETS), 회로도(SCH). 배선도는 없고 결선 표가 index.html에 있다. 연결이 서로 맞는지는 node tools/circuit-check.mjs로 확인한다.
// 부품은 data.js의 PARTS에 있다. 네 개씩 쓰는 R1과 L1은 R1a~R1d, L1a~L1d로 구분한다. 브리지의 ~1과 ~2는 결선 표의 첫째 ~와 둘째 ~이다
const NETS={
 'A+':['GM.A+','D1.~1'],'A-':['GM.A-','D1.~2'],'B+':['GM.B+','D2.~1'],'B-':['GM.B-','D2.~2'],
 'DC+':['D1.+','D2.+','C1.+','R1a.1','R1b.1','R1c.1','R1d.1'],'DC-':['D1.-','D2.-','C1.-','L1a.K','L1b.K','L1c.K','L1d.K'],
 LEDA:['R1a.2','L1a.A'],LEDB:['R1b.2','L1b.A'],LEDC:['R1c.2','L1c.A'],LEDD:['R1d.2','L1d.A']};
// 회로도. 핀의 좌표. 전선은 이 좌표를 읽어 그린다
const SCH={pin:{
  'GM.A+':[96,110],'GM.A-':[96,170],'GM.B+':[96,300],'GM.B-':[96,360],
  'D1.~1':[230,110],'D1.~2':[230,170],'D1.+':[340,110],'D1.-':[340,170],'D2.~1':[230,300],'D2.~2':[230,360],'D2.+':[340,300],'D2.-':[340,360],
  'C1.+':[500,40],'C1.-':[500,430],
  'R1a.1':[630,40],'R1a.2':[630,210],'R1b.1':[720,40],'R1b.2':[720,210],'R1c.1':[810,40],'R1c.2':[810,210],'R1d.1':[900,40],'R1d.2':[900,210],
  'L1a.A':[630,210],'L1a.K':[630,430],'L1b.A':[720,210],'L1b.K':[720,430],'L1c.A':[810,210],'L1c.K':[810,430],'L1d.A':[900,210],'L1d.K':[900,430]}};
function drawSchematic(all){
  const {I,w,dot,t,lab,g,rv,cv,ledv,box}=schematicKit(all),P=SCH.pin,[xc,top]=P['C1.+'],bot=P['C1.-'][1],[xr]=P['R1d.1'];
  const coil=(a,b,n)=>{const [x,y]=P[a],z=P[b][1],m=(y+z)/2;return w([x,y],[x,m-28])+`<path ${I} d="M${x} ${m-28}${'a7 7 0 0 1 0 14'.repeat(4)}"/>`+w([x,m+28],[x,z])+t(x-14,m+5,n,'end','--ink',16)};
  const bridge=r=>{const [x,a]=P[r+'.~1'],y=a+30;return g(r,box(x,y-50,110,100)+`<path ${I} d="M${x+38} ${y-12}v24l26-12zM${x+64} ${y-12}v24M${x+26} ${y}h12M${x+64} ${y}h12"/>`+t(x+8,y-25,'~','start','--ink',20)+t(x+8,y+37,'~','start','--ink',20)+t(x+100,y-25,'+','end','--red',20)+t(x+100,y+37,'−','end','--blue',20)+lab(x+55,y-76,r,'DB107','middle'),x-4,y-92,118,146)};
  let s=g('GM',`<circle cx="92" cy="235" r="0"/><rect x="34" y="74" width="100" height="322" rx="10" ${I} stroke-dasharray="6 5"/>`+coil('GM.A+','GM.A-','A상')+coil('GM.B+','GM.B-','B상')+t(84,238,'발전기','middle','--ink',16),34,74,100,322);
  s+=[['GM.A+','D1.~1'],['GM.A-','D1.~2'],['GM.B+','D2.~1'],['GM.B-','D2.~2']].map(([a,b])=>w(P[a],P[b])).join('')+t(182,103,'A+','middle','--soft')+t(182,190,'A−','middle','--soft')+t(182,293,'B+','middle','--soft')+t(182,380,'B−','middle','--soft')+bridge('D1')+bridge('D2');
  s+=w(P['D1.+'],[370,P['D1.+'][1]],[370,top],[xr,top])+w(P['D1.-'],[400,P['D1.-'][1]],[400,bot],[xr,bot])+w(P['D2.+'],[440,P['D2.+'][1]],[440,top])+w(P['D2.-'],[400,P['D2.-'][1]])+dot(400,P['D2.-'][1])+dot(440,top)+cv('C1','470µF 63V',xc,top,bot,1)+dot(xc,top)+dot(xc,bot);
  [...'abcd'].forEach((k,i)=>{const [x,y]=P['R1'+k+'.1'],m=P['L1'+k+'.A'][1];s+=rv('R1',i?'':'1kΩ 1W',x,y,P['R1'+k+'.2'][1])+ledv('L1',i?'':'빨강',x,m,bot)+(i<3?dot(x,y)+dot(x,bot):'')});
  return s+t(690,top-14,'직류 +','middle','--red')+t(690,bot+26,'직류 −','middle','--blue');
}
