// 자동 화분 급수기 페이지: 첫 화면의 모의실험, 회로도, 도면, 조립 그림, 원리 절의 계산기. 치수는 housing.js, 계산은 water.js에 있다
{
const W=WATER,still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,num=(i,lo,hi)=>{const v=parseFloat($(i).value);return Math.max(lo,Math.min(hi,Number.isFinite(v)?v:lo))};
const sg=(v,n=3)=>v===0?'0':Math.abs(v)>=100?Math.round(v).toLocaleString('en-US'):String(+v.toPrecision(n));
const tx=(x,y,s,{a='start',z=15,w=400,c='var(--ink)'}={})=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c}">${s}</text>`;
const line=(p,c,w=2.5,o='')=>`<path d="M${p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${o}/>`;
const slide=i=>{const e=$(i),b=e.closest('label').querySelector('b'),u=()=>{b.textContent=e.value+(e.dataset.u||'')};e.addEventListener('input',u);u()};
const parts=Housing.defaults(HOUSING),box=HOUSING.place(parts),Y=PW.y,S=PW.set;

// ── 첫 화면 ── 프로그램과 같은 규칙으로 14일을 계산한다
{const INK='#17160f',t=(x,y,s,o={})=>tx(x,y,s,{c:INK,...o});let fault='none';
 const run=()=>{const cm=+$('hP').value,on=+$('hN').value,gap=+$('hG').value,off=on+gap,dose=+$('hD').value,use=+$('hU').value,r=W.grow({cm,on,off,dose,use,fault}),days=14,V=r.V;
  const X0=54,X1=688,Y0=520,Y1=300,x=d=>X0+d/days*(X1-X0),y=v=>Y0-v/70*(Y0-Y1),last=r.L.at(-1);let s='';
  // 화분과 물통
  const pw=70+cm*4.2,ph=pw*.8,px=250,py=232,th=r.th,brown=`hsl(26 ${Math.round(30+th*40)}% ${Math.round(48-th*52)}%)`,left=fault==='nolimit'?0:fault==='empty'?r.tank/W.TANK.full:1,warn=r.lock!==null||r.empty!==null||r.sensor!==null,fy=224-86*Math.min(1,left)-4,ff=Math.max(fy,196);
  s+=`<path d="M20 242h660l14 14H6z" fill="#00000030"/><rect x="24" y="226" width="640" height="16" rx="6" fill="#6f7a83"/><path d="M${px-pw/2} ${py-ph}h${pw}l${-pw*.13} ${ph}h${-pw*.74}z" fill="#b8683d"/><path d="M${px-pw/2+7} ${py-ph+8}h${pw-14}l${-pw*.115} ${ph-16}h${-(pw-14)*.78}z" fill="${brown}"/>`;
  const wilt=th<.2,g=wilt?'#a9a04a':'#2f7d3f',top=py-ph+8;for(const[a,l]of[[-34,60],[-14,82],[12,86],[33,62]])s+=`<g transform="translate(${px+20} ${top}) rotate(${wilt?a*2.1:a})"><path d="M0 0V${-l*.55}" stroke="${g}" stroke-width="5"/><ellipse cx="0" cy="${-l*.72}" rx="13" ry="${l*.3}" fill="${g}"/></g>`;
  s+=`<g transform="translate(${px-pw*.22} ${top})"><path d="M-9 -26h18V34l-9 14-9-14z" fill="#23262b"/><path d="M-9 0h18" stroke="#fff" stroke-width="2"/></g>`;
  s+=`<rect x="436" y="120" width="96" height="106" rx="6" fill="#e6f3f6" stroke="${INK}" stroke-width="2.5"/><rect x="438" y="${224-86*left}" width="92" height="${86*left}" fill="#4aa3d8"/><rect x="430" y="110" width="108" height="12" rx="3" fill="#f2f0e6" stroke="${INK}" stroke-width="2"/><rect x="500" y="200" width="20" height="24" rx="3" fill="#e8e6da" stroke="${INK}"/><rect x="546" y="16" width="12" height="212" fill="#9cc9d2" stroke="${INK}" stroke-width="1.5"/><rect x="440" y="18" width="104" height="76" rx="8" fill="#2f6f4f"/><rect x="448" y="26" width="88" height="60" rx="5" fill="#efe9d2"/><circle cx="522" cy="42" r="5.5" fill="${warn?'#ff2a20':'#7c3a34'}"/><circle cx="522" cy="68" r="9" fill="#1550a8"/>`;
  s+=`<path d="M446 122v56h30" fill="none" stroke="#7a48b8" stroke-width="4"/><path d="M466 178v34" stroke="${INK}" stroke-width="3"/><rect x="456" y="${Math.max(183,Math.min(199,221-86*left)).toFixed(1)}" width="20" height="13" rx="3" fill="#7a48b8" stroke="${INK}"/>`;
  s+=`<path d="M510 200V104C510 66 ${px+pw/2+80} 40 ${px+pw/2-16} ${top-30}V${top-14}" fill="none" stroke="#dfe9ea" stroke-width="9"/><path d="M510 200V104C510 66 ${px+pw/2+80} 40 ${px+pw/2-16} ${top-30}V${top-14}" fill="none" stroke="#7fb6cc" stroke-width="4"/>`;
  s+=t(24,30,`흙 ${sg(V/1000,2)}L`,{z:17,w:700})+t(24,54,`14일 동안 급수 ${sg(r.total/1000,3)}L`,{z:16})+t(24,76,`받침으로 나온 물 ${sg(r.dish/1000,2)}L`,{z:16,w:r.dish>50?700:400,c:r.dish>50?'#b3201b':INK});
  // 수분 곡선
  s+=`<rect x="${X0}" y="${Y1}" width="${X1-X0}" height="${Y0-Y1}" fill="#fffdf4"/><rect x="${X0}" y="${y(off).toFixed(1)}" width="${X1-X0}" height="${(y(on)-y(off)).toFixed(1)}" fill="#2f8f46" opacity=".18"/>`;for(const v of[0,20,40,60])s+=`<path d="M${X0} ${y(v)}H${X1}" stroke="#ddd8c4"/>`+t(X0-6,y(v)+5,v+'%',{a:'end',z:14});for(let d=0;d<=14;d+=2)s+=t(x(d),Y0+20,d,{a:'middle',z:14});
  s+=t(X1,Y0+38,'지난 날',{a:'end',z:14})+`<path d="M${X0} ${y(on)}H${X1}M${X0} ${y(off)}H${X1}" stroke="#2f8f46" stroke-width="1.6" stroke-dasharray="7 5"/>`;
  const day=Array(days).fill(0);for(const[d,q]of r.D)day[Math.min(days-1,Math.floor(d))]+=q;s+=day.map((q,i)=>q?`<rect x="${(x(i)+3).toFixed(1)}" y="${(Y0-Math.min(1,q/600)*(Y0-Y1)).toFixed(1)}" width="${((X1-X0)/days-6).toFixed(1)}" height="${(Math.min(1,q/600)*(Y0-Y1)).toFixed(1)}" fill="#1550a8" opacity=".45"/>`:'').join('');
  if(fault!=='none')s+=line(r.L.map(p=>[x(p[0]),y(Math.min(69,p[2]))]),'#8b8672',2,'stroke-dasharray="4 4"');
  s+=line(r.L.map(p=>[x(p[0]),y(Math.min(69,p[1]))]),'#c8201c',3);for(const[d,n]of[[r.lock,'잠금'],[r.empty,'물통 빔'],[r.sensor,'센서 이상']])if(d!==null)s+=`<path d="M${x(d)} ${Y1}V${Y0}" stroke="${INK}" stroke-width="2.5"/>`+t(x(d)>X1-70?x(d)-8:x(d)+8,Y1+20,n,{z:15,w:700,a:x(d)>X1-70?'end':'start'});
  s+=t(X0,Y1-10,'빨간 선: 흙의 수분(센서 표시값), 파란 막대: 하루 급수량',{z:15,w:700});$('hs').innerHTML=s;
  document.querySelectorAll('#hF button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===fault));
  const most=S.maxDoses*dose;$('hO').textContent=fault==='nolimit'?`받침으로 ${sg(r.dish/1000,2)}L가 넘쳤습니다`:r.lock!==null?`${sg(r.lock,3)}일째에 잠갔습니다`:r.empty!==null?`${sg(r.empty,3)}일째에 물통이 비었습니다`:r.sensor!==null?`${sg(r.sensor,3)}일째에 센서 이상을 찾았습니다`:fault==='drift'?`받침으로 ${sg(r.dish/1000,2)}L가 나왔고 아직 고장을 찾지 못했습니다`:last[1]<on-3?'물이 부족합니다':'흙의 수분을 유지합니다';
  $('hS').textContent=(fault==='nolimit'?'한도가 없으면 30분마다 계속 물을 줍니다. 실제로는 물통이 비면 멈추지만, 수도에 연결했다면 계속 흐릅니다. ':fault==='dry'?`센서가 건조한 값에 멈춰도 24시간에 ${most}mL까지만 주고, 값이 오르지 않으면 잠급니다. `:fault==='empty'?(r.empty!==null?'3일째부터 물을 채우지 않았습니다. 수위 스위치가 열리면 펌프를 켜지 않고 LED로 알립니다. 물을 채우면 다시 작동합니다. ':'3일째부터 물을 채우지 않았지만 아직 물이 남아 있습니다. '):fault==='drift'?'3일째부터 센서값(회색 점선)이 하루에 5%p씩 내려갑니다. '+(r.why==='runoff'?'젖은 흙에 준 물은 아래로 빠져 값이 평소보다 적게 오릅니다. 모자란 양의 합계가 한도에 이르면 잠급니다. ':r.why==='norise'?'세 번 준 물이 흙에 남지 않아 값이 오르지 않으므로 잠급니다. ':'준 물의 대부분을 식물이 쓰고 있어 아직 잠그지 않았습니다. '):'')+(last[1]<on-3&&fault==='none'?`하루 한도 ${most}mL보다 식물이 쓰는 양이 많거나 흙에 비해 양이 적습니다. `:'')+(gap<3&&fault==='none'?'두 값이 가까워 센서의 작은 흔들림에도 물을 줄 수 있습니다. ':'')+`한 번에 ${dose}mL는 흙의 수분을 약 ${sg(dose/V*W.SOIL.k,2)}%p 올립니다.`;
  window.__hero=r};
 $('hF').onclick=e=>{const b=e.target.closest('button');if(b){fault=b.dataset.f;run()}};for(const i of['hP','hN','hG','hD','hU']){slide(i);$(i).addEventListener('input',run)}run()}

// ── 회로도 ── 전선과 핀의 좌표는 parts.js의 SCHEM에 있다
{const {I,w,gnd,t,lab,g,box:rect,rv,cv,rh,ledv,btn,pinL,pinR,up,dot}=schematicKit(PARTS),p=SCHEM.pins,at=k=>p[k];let s=SCHEM.wires.map(q=>w(...q)).join('')+Object.entries(SCHEM.up).flatMap(([n,l])=>l.map(([x,y])=>up(x,y,n))).join('')+SCHEM.gnd.map(([x,y])=>gnd(x,y)).join('')+[[230,100],[360,100],[403,320],[350,555],[430,425],[430,500],[780,240],[780,380],[920,70],[920,170],[1010,170],[1110,275],[1200,275]].map(([x,y])=>dot(x,y)).join('');
 s+=w([210,100],[230,100]);
 const L=480,Rr=700,T=140,Bt=660;s+=g('U1',rect(L,T,Rr-L,Bt-T)+t(590,350,'U1','middle')+t(590,372,'FireBeetle 2 ESP32-E','middle','--soft',14)+['4','34','13','35'].map(n=>pinL(...at('U1.'+n),n)).join('')+['25','26','36','17'].map(n=>pinR(...at('U1.'+n),n)).join('')+t(540,T+20,'VCC','middle')+t(650,T+20,'3V3','middle')+t(590,Bt-9,'GND','middle'),L,T,Rr-L,Bt-T);
 // 건전지, 퓨즈, 다이오드
 s+=g('BT1',w([90,170],[90,196])+w([72,196],[108,196])+w([80,204],[100,204])+w([72,212],[108,212])+w([80,220],[100,220])+w([90,220],[90,250])+t(68,190,'+','end')+lab(118,204,'BT1','AA 3개 4.5V'),60,170,150,80);
 s+=g('F1',w([120,100],[142,100])+rect(142,91,46,18)+w([146,114],[156,114],[180,86])+w([188,100],[210,100])+lab(165,62,'F1','0.5A','middle'),120,48,90,70);
 const dz=(r,x1,x2,y,l)=>{const m=(x1+x2)/2;return g(r,w([x1,y],[m-11,y])+`<path ${I} d="M${m-11} ${y-12}v24l22 -12zM${m+17} ${y-9}v-3h-6v24h-6v-3"/>`+w([m+11,y],[x2,y])+lab(m,y-38,r,l,'middle'),x1,y-52,x2-x1,70)};
 s+=dz('D2',250,340,100,'1N5819');
 s+=g('D1',w([1010,80],[1010,104])+`<path ${I} d="M998 126h24l-12 -22zM1019 110h3v-6h-24v-6h3"/>`+w([1010,126],[1010,150])+lab(1032,112,'D1','1N5819'),990,80,120,70);
 s+=g('M1',w([920,80],[920,93])+`<circle cx="920" cy="115" r="22" ${I}/>`+t(920,121,'M','middle','--ink',18)+w([920,137],[920,150])+t(930,90,'+')+lab(890,110,'M1','펌프','end'),836,80,110,70);
 // N채널 MOSFET. 게이트가 왼쪽이다
 const fet=(r)=>{const[gx,y]=at(r+'.G'),x=at(r+'.D')[0];return g(r,w([gx,y],[x-26,y])+w([x-26,y-22],[x-26,y+22])+w([x-17,y-28],[x-17,y-12])+w([x-17,y-8],[x-17,y+8])+w([x-17,y+12],[x-17,y+28])+w([x-17,y-20],[x,y-20],[x,y-50])+w([x-17,y+20],[x,y+20],[x,y+50])+w([x-17,y],[x,y],[x,y+20])+`<path d="M${x-16} ${y}l11-5v10z" fill="var(--ink)"/>`+lab(x+16,y-2,r,'IRLZ44N')+t(x+6,y-34,'D','start','--soft',13)+t(x+6,y+42,'S','start','--soft',13)+t(gx+4,y-7,'G','start','--soft',13),gx,y-50,150,100)};
 s+=fet('Q1')+fet('Q2')+rv('R1','100kΩ',780,250,325)+rv('R2','100kΩ',780,390,465)+rv('R3','1MΩ',1110,180,260)+rv('R4','1MΩ',1110,290,370)+cv('C2','100nF',1200,290,370)+cv('C1','100µF',360,120,200,1)+rv('R7','100kΩ',403,240,310)+rv('R5','100kΩ',350,565,645)+rh('R8','10kΩ',290,390,425);
 s+=btn('SW1','확인',280,390,320)+rh('R6','330Ω',770,870,550)+ledv('LED1','상태',940,560,630);
 // 수위 스위치: 물이 있으면 플로트가 올라가 접점이 닫힌다. 그림은 물이 없을 때
 s+=g('FS1',w([430,425],[430,447])+w([430,476],[430,500])+w([430,476],[416,449])+dot(430,447)+dot(430,476)+`<circle cx="421" cy="460" r="6" ${I} style="fill:var(--bg)"/>`+lab(408,458,'FS1','수위','end'),370,440,72,46);
 s+=g('U2',rect(60,465,170,150)+t(130,531,'U2','middle')+t(130,551,'토양 수분','middle','--soft',14)+pinR(...at('U2.VCC'),'VCC')+pinR(...at('U2.AOUT'),'AOUT')+t(140,606,'GND','middle'),60,465,170,150);
 for(const[n,l]of Object.entries(SCHEM.flag))for(const[x,y]of l)s+=`<path ${I} d="M${x} ${y-12}h70l12 12 -12 12h-70z"/>`+t(x+36,y+5,'V/2','middle');
 $('sch').innerHTML=s}
// ── 부품 도면 ──
const F='var(--panel)',{t:T,base:b,back,gus,tank:k,pump,hose:h,pot,tray,sensor,float:fl,hang:hg}=PW,seat=PW.seat(parts.lv),hh=PW.hangH(parts.lv),webX=fl.x-hg.t-(hg.foot-hg.t)/2,boltX=webX+hg.t+(hg.tab-hg.t)/2,bh=Y.box+box.H+back.over-T; // 뒤판의 높이(다리 제외)
{const hb=b.w/2,c0=b.tabX-b.tab/2-.2,sw=b.tab+.4,zs=b.d-b.rear; // 받침판은 위에서 본 모습이고 아래쪽이 앞이다
 const bp=sheet({w:230,h:232,x:-112,y:-22,k:2.6}),yb=b.rear+T/2-b.slot/2;bp.cut('BP',1,c=>c.rect(-hb,0,b.w,b.d,b.r).rect(-c0-sw,yb,sw,b.slot).rect(c0,yb,sw,b.slot)).center(0,-8,0,b.d+8);
 bp.dimH(-hb,hb,b.d+32,b.d).dimH(c0,c0+sw,yb-12,yb).dimH(-c0-sw,c0+sw,b.d+16,yb+b.slot).dimV(0,b.d,-hb-16,-hb).dimV(yb,yb+b.slot,hb+12,c0+sw).dimV(yb+b.slot,b.d,hb+26,c0+sw).text(0,b.d-10,'앞',{z:15});
 const o=back.w/2,ta=b.tabX-b.tab/2,te=b.tabX+b.tab/2,out=[[-o,0],[-o,-bh],[o,-bh],[o,0],[te,0],[te,T],[ta,T],[ta,0],[-ta,0],[-ta,T],[-te,T],[-te,0]],my=v=>-(Y.box+box.H/2+v-T);
 const bk=sheet({w:252,h:bh+62,x:-126,y:-bh-22,k:1.5});bk.cut('BK',1,c=>{c.poly(out);box.mount.forEach(([x,v])=>c.circle(x,my(v),1.7))}).center(0,-bh-8,0,10);const ys=[...new Set(box.mount.map(m=>m[1]))],mx=Math.abs(box.mount[0][0]);box.mount.forEach(([x,v])=>bk.cross(x,my(v),6));
 bk.dimH(-o,o,34,0).dimH(ta,te,14,T).dimH(-mx,mx,-bh-10,my(ys[0])).dimV(-bh,T,-o-26,-o).dimV(my(ys[0]),0,-o-10,-mx).dimV(my(ys[1]),0,o+12,mx).dimV(0,T,o+26,te).leader(mx,my(ys[0]),o-22,my(ys[0])+30,'4-Ø3.4');
 const gs=sheet({w:128,h:112,x:-30,y:-94,k:3});gs.cut('GS',2,c=>c.poly([[0,0],[gus.a,0],[0,-gus.a]])).dimH(0,gus.a,12,0).dimV(-gus.a,0,-14,0);
 // 뚜껑의 구멍. 위에서 본 모습이고 아래쪽이 앞이다
 const lw=k.w+4,ld=k.d+4,cz=k.z+k.d/2,ly=z=>z-cz,ld0=ly(h.z),lx=h.x,fy=ly(fl.z),ln=sheet({w:200,h:166,x:-100,y:-68,k:3});ln.rect(-lw/2,-ld/2,lw,ld,8,F).circle(lx,ld0,h.od/2+.5,'var(--board)').circle(-20,ld0,3.5,'var(--board)').cross(lx,ld0,9).cross(-20,ld0,7).center(0,-ld/2-6,0,ld/2+6);for(const s of[-1,1])ln.circle(boltX,fy+s*hg.bolt/2,1.7,'var(--board)').cross(boltX,fy+s*hg.bolt/2,5);
 ln.dimH(0,lx,ld/2+14,ld0).dimH(-20,0,ld/2+14,ld0).dimH(boltX,0,ld/2+42,fy).dimV(fy-hg.bolt/2,fy+hg.bolt/2,-lw/2+14,boltX,sg(hg.bolt)).dimV(-ld/2,fy-hg.bolt/2,-lw/2+14,boltX,sg(fy-hg.bolt/2+ld/2)).leader(boltX+1.7,fy-hg.bolt/2,boltX+14,-ld/2+12,'2-Ø3.4 걸이 볼트').dimV(ld0,ld/2,lw/2+12,lx,sg(ld/2-ld0)).dimH(-lw/2,lw/2,ld/2+28,ld/2).dimV(-ld/2,ld/2,-lw/2-14,-lw/2).leader(lx,ld0-h.od/2-.5,lx-26,-22,`Ø${h.od+1} 관`).leader(-18,ld0-3.2,-8,ld0-22,'Ø7 전선').text(0,ld/2-6,'앞',{z:15});
 // 물통의 수위와 구멍의 높이
 const ts=sheet({w:252,h:206,x:-100,y:-186,k:2.6}),i=k.w/2-k.wall,V=v=>-(v);ts.rect(-k.w/2,-k.h,k.w,k.h,3,F).rect(-i,-k.h,2*i,k.h-k.wall,0,'var(--board)').raw(`<rect x="${((100-i)*2.6).toFixed(1)}" y="${((186-k.wall-k.fill)*2.6).toFixed(1)}" width="${(2*i*2.6).toFixed(1)}" height="${(k.fill*2.6).toFixed(1)}" fill="#4aa3d8" opacity=".35"/>`).rect(-k.w/2-2,-k.h-k.lid,k.w+4,k.lid,2,F);
 ts.rect(h.x-pump.d/2,-k.wall-pump.h,pump.d,pump.h,2,F).rect(h.x-h.od/2,-k.h-k.lid-20,h.od,k.h+k.lid+20-k.wall-pump.h+4,0,'var(--board)').circle(h.x,-k.wall-h.vent,h.ventD/2,'var(--ink)').hidden(-i,V(k.wall+k.low),i,V(k.wall+k.low)).hidden(-i,V(k.wall+k.alert),i,V(k.wall+k.alert)).line(-i,V(k.wall+k.fill),i,V(k.wall+k.fill));
 {const st=k.wall+seat;ts.rect(webX,V(st+hh),hg.t,hh,0,F).rect(webX,V(st+hh),hg.tab,hg.t,0,F).rect(webX,V(st+hg.t),hg.foot,hg.t,0,F).rect(fl.x-fl.thread/2,V(st+fl.up),fl.thread,fl.up,0,F).rect(fl.x-fl.stem/2,V(st),fl.stem,fl.len,0,F).rect(fl.x-fl.d/2,V(st-fl.top),fl.d,fl.h,3,F)}
 ts.dimV(-k.wall-k.alert,-k.wall,-k.w/2-34,-i,sg(k.alert)).dimV(-k.wall-k.fill,-k.wall,-k.w/2-14,-i,sg(k.fill)).dimV(-k.wall-k.low,-k.wall,-k.w/2+13,-i,sg(k.low)).dimV(-k.wall-h.vent,-k.wall,k.w/2+18,h.x,sg(h.vent)).dimV(-k.h,0,k.w/2+34,k.w/2).dimH(-k.w/2,k.w/2,12,0).text(4,V(k.wall+k.fill)-3,'최고 수위 1.0L',{z:14}).text(10,V(k.wall+k.alert)-3,'알림 수위',{z:14}).text(10,V(k.wall+k.low)+7,'최저 수위',{z:14}).leader(h.x,-k.wall-h.vent,k.w/2+44,-k.h-18,`Ø${h.ventD} 구멍`);
 drawSheets($('sheets'),[{ref:'BP',name:'받침판',mat:'아크릴 5mm',q:1,s:bp,note:`위에서 본 모습입니다. 뒤판의 다리를 끼울 홈의 폭은 ${b.slot}입니다. 판의 두께를 측정해 0.2~0.4 넓게 바꿔 달라고 요청하세요.`},
  {ref:'BK',name:'뒤판',mat:'아크릴 5mm',q:1,s:bk,note:'앞에서 본 모습입니다. 구멍 네 개는 상자 바닥의 구멍과 같은 위치입니다.'},{ref:'GS',name:'보강판',mat:'아크릴 5mm',q:2,s:gs,note:'뒤판과 받침판이 직각이 되게 잡습니다.'},
  {ref:'TK1',name:'물통 뚜껑의 구멍',mat:'밀폐 용기의 뚜껑',q:1,s:ln,print:1,note:'뚜껑 위에 1:1 도면을 붙이고 구멍을 뚫습니다. 가진 용기의 크기가 다르면 펌프와 수위 스위치가 벽에 닿지 않는 위치로 옮깁니다.'},{ref:'TK1',name:'물통의 수위와 관의 구멍',mat:'앞에서 본 단면',q:1,s:ts,note:'수위의 높이는 용기의 안쪽 바닥에서 측정합니다. 수면이 알림 수위로 내려가면 수위 스위치가 열립니다. 관의 구멍은 뚜껑을 닫았을 때 최고 수위보다 15 높습니다.'}])}

// ── 조립도 ── 왼쪽은 앞에서 본 모습, 오른쪽은 왼쪽에서 본 모습
{const A=sheet({w:786,h:470,x:-226,y:-432,k:1.5}),r=(ref,x0,y0,x1,y1,f=F,q=0)=>A.part(ref,s=>s.rect(x0,-y1,x1-x0,y1-y0,q,f)),AC='light-dark(#d9eef2,#24424a)',WA='light-dark(#a9d5ee,#24506b)',GR='light-dark(#5f9b78,#2f6f4f)',TE='light-dark(#dba382,#7d4527)',SO='light-dark(#a58667,#54402c)',MET='light-dark(#d5d9dc,#6d7680)',WH='var(--board)';
 const tl=tray.x-tray.w/2,trr=tray.x+tray.w/2,px=pot.x,pr=pot.d/2+pot.wall,pb=pot.b/2+pot.wall;
 A.part('TR1',s=>s.poly([[tl-3,3],[trr+3,3],[trr+3,-tray.h],[trr,-tray.h],[trr,0],[tl,0],[tl,-tray.h],[tl-3,-tray.h]],true,MET));
 r('BP',-b.w/2,0,b.w/2,T,AC);r('BK',-back.w/2,T,back.w/2,T+bh,AC);r('TK1',-k.w/2,T,k.w/2,T+k.h,WH,3);A.raw(`<rect x="${((226-k.w/2+k.wall)*1.5).toFixed(1)}" y="${((432-Y.max)*1.5).toFixed(1)}" width="${((k.w-2*k.wall)*1.5).toFixed(1)}" height="${(k.fill*1.5).toFixed(1)}" fill="${WA}"/>`);r('TK1',-k.w/2-2,T+k.h,k.w/2+2,Y.lid,F);r('M1',h.x-12,Y.floor,h.x+12,Y.floor+pump.h,MET,2);
 {const st=Y.floor+seat;r('HK1',webX,st,webX+hg.t,st+hh);r('HK1',webX,st+hh-hg.t,webX+hg.tab,st+hh);r('HK1',webX,st,webX+hg.foot,st+hg.t);r('FS1',fl.x-fl.thread/2,st+hg.t,fl.x+fl.thread/2,st+fl.up,WH);r('FS1',fl.x-fl.stem/2,st-fl.len,fl.x+fl.stem/2,st,WH);r('FS1',fl.x-fl.d/2,st-fl.top-fl.h,fl.x+fl.d/2,st-fl.top,'light-dark(#b79be0,#5b3f8c)',3)}
 for(const s of[-1,1])r('GS',s*gus.x-T/2,T,s*gus.x+T/2,T+gus.a,AC);
 r('공통',-box.W/2,Y.box,box.W/2,Y.box+box.H,GR,8);A.circle(box.led[0],-(Y.box+box.H/2+box.led[1]),2.6,'#ff2a20').circle(box.btn[0],-(Y.box+box.H/2+box.btn[1]),8.7,'#1550a8');
 // 화분, 흙, 센서
 A.poly([[px-pr,-Y.rim],[px+pr,-Y.rim],[px+pb,-3],[px-pb,-3]],true,TE).poly([[px-pr+5,-Y.soil],[px+pr-5,-Y.soil],[px+pb-2,-8],[px-pb+2,-8]],true,SO);A.part('U2',s=>s.rect(px-30,-(Y.soil+sensor.l-sensor.line),sensor.w,sensor.l-10,1,'light-dark(#6d747c,#3a4048)').line(px-30,-Y.soil,px-30+sensor.w,-Y.soil));
 // 관
 const mx=(h.x+PW.hoseX)/2,rr=(PW.hoseX-h.x)/2,cy=Y.lid+16,arc=(q,n=24)=>Array.from({length:n+1},(_,i)=>{const a=Math.PI*(1-i/n);return[mx+(rr+q)*Math.cos(a),-(cy+(rr+q)*Math.sin(a))]}),e=h.od/2;
 A.part('H1',s=>s.poly([[h.x-e,-Y.floor-pump.h],...arc(e),[PW.hoseX+e,-Y.out],[PW.hoseX-e,-Y.out],...arc(-e).reverse(),[h.x+e,-Y.floor-pump.h]],true,WH));A.circle(h.x,-Y.vent,1.6,'var(--ink)');
 {const wx=px-pot.d/2-pot.wall/2,q=PW.clipOff(parts.clip);r('CL1',wx-5.4,Y.rim-22,wx+q+7,Y.rim+PW.clip.top,'light-dark(#f0a46e,#96501f)',2)}
 A.dimV(-Y.lid,-Y.box,-b.w/2-18,-k.w/2).dimV(-Y.max,0,-b.w/2-40,-k.w/2).dimV(-(T+bh),0,tl-24,-back.w/2).dimV(-Y.out,-Y.max,px+pr+34,PW.hoseX,`+${sg(Y.out-Y.max)}`).dimV(-Y.soil,-Y.out,px+pr+14,PW.hoseX);
 A.center(h.x+20,-Y.max,px+pr+38,-Y.max).text(px+36,-Y.max-4,'최고 수위의 높이',{z:14,c:'var(--red)'});
 A.balloon(0,-(Y.box+box.H-14),-96,-(Y.box+box.H+22),'공통','상자').balloon(-54,-(T+bh-4),-20,-(T+bh+36),'BK','뒤 판').balloon(-72,-40,-104,-20,'GS','보강').balloon(-60,-2.5,-104,22,'BP','바닥').balloon(h.x,-Y.floor-14,h.x+58,-58,'M1','펌프').balloon(-54,-30,-104,-52,'TK1','물통').balloon(fl.x-10,-(Y.floor+seat-26),-104,-84,'FS1','수위').balloon(webX+2,-(Y.floor+seat+40),-104,-117,'HK1','걸이').balloon(mx,-(cy+rr),mx+34,-(cy+rr+44),'H1','관').balloon(PW.hoseX+6,-Y.rim-4,PW.hoseX+44,-(Y.rim+46),'CL1','집게').balloon(px-16,-(Y.soil+22),px+34,-(Y.rim+52),'U2','센서').balloon(trr-20,-12,trr-6,-74,'TR1','받침');
 // 옆모습: 왼쪽에서 본 모습. 오른쪽이 앞이다
 const ox=402,X=z=>ox+z;A.part('TR1',s=>s.rect(ox-60,0,190,3,0,MET));r('BP',X(-b.rear),0,X(b.d-b.rear),T,AC);r('BK',X(-T),0,X(0),T+bh,AC);A.poly([[X(0),-T],[X(gus.a),-T],[X(0),-T-gus.a]],true,AC);r('TK1',X(k.z),T,X(k.z+k.d),T+k.h,WH,3);A.raw(`<rect x="${((226+X(k.z+k.wall))*1.5).toFixed(1)}" y="${((432-Y.max)*1.5).toFixed(1)}" width="${((k.d-2*k.wall)*1.5).toFixed(1)}" height="${(k.fill*1.5).toFixed(1)}" fill="${WA}" opacity=".8"/>`);r('TK1',X(k.z-2),T+k.h,X(k.z+k.d+2),Y.lid,F);{const st=Y.floor+seat,z=fl.z;r('HK1',X(z-hg.w/2),st,X(z+hg.w/2),st+hh);r('FS1',X(z-fl.stem/2),st-fl.len,X(z+fl.stem/2),st,WH);r('FS1',X(z-fl.d/2),st-fl.top-fl.h,X(z+fl.d/2),st-fl.top,'light-dark(#b79be0,#5b3f8c)',3)}
 r('M1',X(h.z-12),Y.floor,X(h.z+12),Y.floor+pump.h,MET,2);
 r('공통',X(0),Y.box,X(box.D),Y.box+box.H,GR,2);r('공통',X(box.D),Y.box,X(box.D+3),Y.box+box.H,WH);A.poly([[X(0),-T],[X(gus.a),-T],[X(0),-T-gus.a]]);A.part('H1',s=>s.rect(X(h.z-e),-(cy+rr*.55),h.od,cy+rr*.55-Y.floor-pump.h,3,WH));
 A.dimH(X(-b.rear),X(0),28,T).dimH(X(0),X(b.d-b.rear),28,T).dimH(X(0),X(box.D+3),-(Y.box+box.H+14),-(Y.box+box.H)).text(0+60,-420,'앞에서 본 모습',{z:16,w:700}).text(X(30),-420,'옆에서 본 모습',{z:16,w:700});
 $('asm').innerHTML=A.svg('자동 화분 급수기 조립도');for(const x of $('asm').querySelectorAll('g[data-ref] text'))if(x.textContent.length>4)x.setAttribute('font-size',Math.floor(60/x.textContent.length))}

// ── 배선도, 부품 목록, 3D ──
drawBoard(PARTS,LAYOUT);drawSolder(LAYOUT);drawSteps(PARTS,LAYOUT,STEPS);
drawParts(PARTS,'plant-waterer-parts','USB-C 데이터 케이블, 계량컵');
const pick=setupPick(PARTS,'U1');water3d($('v3'),pick);partPictures(partStudio(PARTS,LAYOUT,waterBuild));housingPage(HOUSING);
$('cc').onclick=async()=>{const s=$('src').textContent;try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}$('cc').textContent='복사했습니다';setTimeout(()=>$('cc').textContent='프로그램 복사',1800)};
{const f=e=>{const g=e.target.closest('[data-ref]');if(g&&(e.type==='click'||e.key==='Enter'||e.key===' ')){e.preventDefault();pick(g.dataset.ref)}};$('asm').onclick=$('asm').onkeydown=f}

// ── 조립 그림 ──
{const cap=(s,c)=>`<svg viewBox="0 0 360 230" role="img" aria-label="${c[0]}">${s}</svg><figcaption>${c[1]}</figcaption>`;
 $('figPad').innerHTML=cap(`<rect x="60" y="50" width="240" height="120" rx="8" fill="#1d2a3c"/><rect x="180" y="70" width="104" height="80" fill="#c3c6c8"/><rect x="44" y="88" width="44" height="44" rx="5" fill="#dfe1e2"/><path d="M118 98h44v26h-44z" fill="none" stroke="#ffd21f" stroke-width="3" stroke-dasharray="5 4"/><path d="M126 104h11v14h-11zM143 104h11v14h-11z" fill="#d9b64a"/><path d="M137 111h6" stroke="#d9b64a" stroke-width="4"/><path d="M140 126V196" stroke="var(--red)" stroke-width="2.5"/>${tx(140,214,'가운데의 가는 선을 끊습니다',{a:'middle',z:15,w:700})}${tx(66,40,'USB',{a:'middle',z:14})}`,['Low Power 패드의 위치',"보드에 'Low Power'라고 안내된 패드입니다. 멀티미터로 두 쪽이 떨어졌는지 확인합니다. 되돌리려면 납으로 잇습니다. 정확한 위치는 제조사의 문서에서 확인하세요."]);
 $('figSensor').innerHTML=cap(`<rect x="0" y="110" width="360" height="120" fill="#8a6a4c"/><path d="M155 30h50v150l-25 24-25-24z" fill="#23262b"/><path d="M155 100h50" stroke="#fff" stroke-width="3"/><rect x="148" y="26" width="64" height="62" rx="8" fill="#4a4f57" opacity=".75"/><path d="M215 100h50" stroke="var(--ink)" stroke-width="1.5"/>${tx(270,104,'경고선',{z:15,w:700})}${tx(140,60,'열수축 튜브',{a:'end',z:15,w:700})}${tx(270,160,'흙',{z:15,w:700,c:'#fff'})}`,['센서를 넣는 깊이','경고선까지만 흙에 넣습니다. 위쪽의 부품에는 열수축 튜브를 씌우고, 관의 끝에서 5cm 이상 떨어뜨려 물이 직접 닿지 않게 합니다.']);
 {const sw=(x,y,up,n)=>`<rect x="${x}" y="60" width="140" height="130" rx="5" fill="#eef8fa" stroke="#17160f" stroke-width="2"/><rect x="${x+2}" y="${y}" width="136" height="${188-y}" fill="#7fbfe2"/><path d="M${x+20} 60V106h52" fill="none" stroke="#e07a2f" stroke-width="7"/><path d="M${x+56} 102V36" stroke="#7a48b8" stroke-width="3"/><rect x="${x+48}" y="92" width="16" height="22" fill="#fff" stroke="#17160f"/><rect x="${x+52}" y="110" width="8" height="58" fill="#fff" stroke="#17160f"/><rect x="${x+36}" y="${up?116:138}" width="40" height="26" rx="4" fill="#b9a6e0" stroke="#17160f" stroke-width="1.5"/>`+tx(x+70,212,n,{a:'middle',z:15,w:700})+tx(x+66,48,up?'닫힘 3.3V':'열림 0V',{z:15,w:700});
  $('figFloat').innerHTML=cap(sw(24,84,1,'물 있음')+sw(196,152,0,'물통 빔'),['플로트의 위치와 접점','물이 있으면 플로트가 위로 올라가 접점이 닫힙니다. 수면이 고정면의 15mm 아래까지 올라오면 닫혀 있고, 26mm 아래까지 내려가면 열려 있습니다.'])}
 $('figHose').innerHTML=cap(`<rect x="40" y="96" width="130" height="118" rx="6" fill="#d9eef2" stroke="#17160f" stroke-width="2"/><rect x="42" y="134" width="126" height="78" fill="#7fbfe2"/><rect x="34" y="84" width="142" height="13" rx="3" fill="#f2f0e6" stroke="#17160f"/><path d="M130 190V60C130 10 250 10 250 60V96" fill="none" stroke="#fff" stroke-width="16"/><path d="M130 190V60C130 10 250 10 250 60V96" fill="none" stroke="#5b8ea3" stroke-width="16" opacity=".35"/><circle cx="130" cy="116" r="4" fill="#c8201c"/><path d="M124 114L92 66" stroke="var(--red)" stroke-width="2"/>${tx(100,58,'구멍 Ø1.5',{a:'end',z:14,w:700})}<path d="M42 134H352" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="8 5"/>${tx(50,152,'최고 수위',{z:14})}<path d="M205 104h100l-8 100h-84z" fill="#b8683d"/>${tx(255,180,'화분',{a:'middle',z:15,w:700,c:'#fff'})}`,['사이펀을 막는 두 가지 방법','관의 끝을 최고 수위보다 높게 두고, 물통 안의 관에서 최고 수위보다 15mm 높은 곳에 구멍을 뚫습니다. 펌프가 켜져 있을 때는 이 구멍으로 물이 조금 새어 물통으로 돌아갑니다.'])}

// ── 펌프와 관의 유량 ──
{const X0=56,X1=544,Y0=292,Y1=22,qx=q=>X0+q/30*(X1-X0),hy=v=>Y0-v/1*(Y0-Y1);
 const f=()=>{const Vb=num('qV',3,5),lift=num('qL',-10,90)/100,len=num('qN',.2,5),id=num('qD',3,10)/1e3,hole=$('qH').checked,V=W.pumpV(Vb),up=Math.max(.001,(Y.vent-Y.max)/1e3),r=W.flow({V,lift,up,len,id,vent:hole?h.ventD/1e3:0}),P=r.P,Q=r.Q*1e6,dose=S.dose;
  let o='';for(const v of[0,.2,.4,.6,.8,1])o+=`<path d="M${X0} ${hy(v)}H${X1}" stroke="var(--line)"/>`+tx(X0-6,hy(v)+5,v,{a:'end',z:14});for(const v of[0,5,10,15,20,25,30])o+=tx(qx(v),Y0+20,v,{a:'middle',z:14});
  o+=line([[qx(0),hy(P.H0)],[qx(P.Q0*1e6),hy(0)]],'var(--blue)',3.5);const pts=[];for(let i=0;i<=60;i++){const a=r.at(i/60*30e-6);if(a.need<=1.02&&a.q*1e6<=30)pts.push([qx(a.q*1e6),hy(Math.max(0,a.need))])}if(pts.length>1)o+=line(pts,'var(--red)',3.5);
  if(Q>0)o+=`<circle cx="${qx(Q+r.leak*1e6)}" cy="${hy(r.head)}" r="8" fill="var(--red)" stroke="var(--bg)" stroke-width="2"/>`;o+=tx(qx(1),hy(P.H0)-9,'펌프',{z:15,w:700,c:'var(--blue)'})+(pts.length>1?tx(Math.min(X1-4,pts.at(-1)[0]),Math.max(Y1+14,pts.at(-1)[1]-10),'관이 필요로 하는 양정',{a:'end',z:15,w:700,c:'var(--red)'}):'')+tx(X0,14,'양정 (m)',{z:14,w:700})+tx(X1,Y0+42,'펌프의 유량 (mL/s)',{a:'end',z:14,w:700});
  $('qv').innerHTML=o;const sec=dose/Q,cut=S.maxRun/1000;$('qt').textContent=Q>0?`화분으로 나오는 유량 ${sg(Q)}mL/s, ${dose}mL에 ${sg(sec,2)}초`:'물이 관의 끝까지 올라가지 못합니다';
  const si=W.siphon(-lift,len,id)*6e7;$('qd').textContent=`펌프의 전압은 ${sg(V)}V입니다. `+(Q>0?`구멍으로 되돌아가는 물은 ${sg(r.leak*1e6)}mL/s, 관 속의 속도는 ${sg(r.v)}m/s, 레이놀즈 수는 ${sg(r.Re)}입니다. `:`이 전압의 최대 양정은 ${sg(P.H0)}m입니다. `)+(Q>0&&sec>cut?`한 번의 시간 한도 ${cut}초를 넘으므로 실제로는 ${sg(Q*cut)}mL만 나옵니다. `:'')+(lift<=0?(hole?'관의 끝이 수면보다 낮지만 구멍으로 공기가 들어가 사이펀이 끊어집니다.':`펌프를 꺼도 사이펀으로 1분에 ${sg(si)}mL가 계속 흐릅니다.`):'관의 끝이 수면보다 높아 펌프를 끄면 물이 멈춥니다.');window.__flow=r};
 for(const i of['qV','qL','qN','qD','qH'])$(i).addEventListener('input',f);f()}

// ── 평균 전류와 건전지의 수명 ──
{const names=[['절전','sleep','var(--blue)'],['측정','a','#d08a00'],['급수','p','var(--red)']],f=()=>{const sel=$('eB').value;$('eS').disabled=sel!=='x';if(sel!=='x')$('eS').value=sel;const sleep=num('eS',1,50000),every=num('eM',1,240),awake=num('eA',.1,20),ml=num('eW',0,300),cap=num('eC',100,5000),r=W.power({sleep,every,awake,pumpS:ml/16,cap}),v=[r.s,r.a,r.p],sum=r.day;
  let x=0,o='';const X=10,L=540;names.forEach(([n,,c],i)=>{const w=v[i]/sum*L;o+=`<rect x="${X+x}" y="30" width="${Math.max(.5,w).toFixed(1)}" height="46" fill="${c}"/>`;x+=w;o+=`<rect x="${X+i*180}" y="98" width="16" height="16" fill="${c}"/>`+tx(X+22+i*180,112,`${n} ${sg(v[i],2)}mAh`,{z:15,w:700})});o+=tx(X,20,`하루에 쓰는 전하 ${sg(sum)}mAh`,{z:15,w:700});$('ev').innerHTML=o;
  const d=r.days,life=d>730?'2년 이상':d>60?`약 ${Math.round(d/30.4)}개월`:`약 ${sg(d,2)}일`;$('et').textContent=`평균 ${sg(r.avg)}µA, 건전지로 ${life}`;$('ed').textContent=`${sg(cap)}mAh ÷ ${sg(sum)}mAh = ${sg(d)}일입니다. `+(d>365?'계산이 1년을 넘어도 건전지의 누액을 막기 위해 1년마다 교체합니다.':r.s/sum>.7?'절전 모드의 전류가 대부분을 차지합니다. 측정 간격을 늘려도 수명이 거의 늘지 않습니다.':'측정 간격을 늘리면 수명이 늘어납니다.');window.__power=r};
 for(const i of['eB','eS','eM','eA','eW','eC'])$(i).addEventListener('input',f);f()}

// ── 센서 보정과 한 번의 양 ──
{const f=()=>{const d=num('cD',500,3000),w=num('cW',300,2900),m=num('cM',0,3300),cm=num('cP',8,40),bad=d-w<300,p=100*(d-m)/(d-w),V=W.potL(cm),dose=Math.min(S.maxDose,Math.round(V*1000*.03/5)*5);
  $('ct').textContent=bad?'건조한 값이 젖은 값보다 300mV 이상 커야 합니다':m<w-250||m>d+250?'고장: 보정 범위를 벗어난 전압입니다':`수분 ${Math.round(p)}%: ${p<S.on?'물을 줍니다':p<S.off?'앞의 상태를 유지합니다':'물을 주지 않습니다'}`;
  $('cd').textContent=(bad?'':`(${sg(d)} − ${sg(m)}) ÷ (${sg(d)} − ${sg(w)}) = ${sg(p/100)}입니다. 정상으로 보는 범위는 ${sg(w-250)}~${sg(d+250)}mV입니다. `)+`안지름 ${cm}cm 화분의 흙은 약 ${sg(V)}L이므로 한 번에 ${dose}mL가 알맞고, 하루에 최대 ${dose*S.maxDoses}mL를 줍니다.`+(V*30>S.maxDose*1.3?' 흙이 많아 이 급수기의 한도로는 부족할 수 있습니다.':'')};
 for(const i of['cD','cW','cM','cP'])$(i).addEventListener('input',f);f()}
}
