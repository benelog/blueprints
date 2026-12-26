// 자동 화분 급수기의 치수와 설정값. 단위는 mm. 도면, 3D, STL, DXF, 물의 계산이 모두 이 파일의 값을 쓴다. PW는 받침대·물통·관·화분, HOUSING은 전자 부품 상자다.
// 좌표: x는 오른쪽, y는 위쪽, z는 앞쪽. 원점은 받침 용기의 바닥이고, z=0은 뒤판의 앞면이다.
const PW={
 t:5,                                                   // 아크릴 판의 두께
 base:{w:160,d:160,rear:45,slot:5.3,tab:30,tabX:45,r:6},  // 받침판. rear는 뒤판의 앞면에서 뒤로 나온 길이, tabX는 가운데에서 홈까지의 거리
 back:{w:160,over:8},                                   // 뒤판. over는 상자의 위로 나온 길이
 gus:{a:70,x:72.5},                                     // 보강판. a는 직각변, x는 가운데에서 판까지의 거리
 tank:{w:116,d:91,h:145,wall:3,lid:8,z:3,fill:107,low:35,alert:46},// 물통. fill은 바닥에서 최고 수위까지, low는 펌프가 잠기는 최저 수위, alert는 수위 스위치가 열리는 수위
 pump:{d:24,h:33,od:7.5,id:4.7},                        // 펌프. id는 토출구의 안지름
 float:{x:-22,z:34,close:15,len:44,d:27,h:22,top:6,stem:8,thread:12,up:22,nut:30}, // 수위 스위치(Cynergy3 RSF54). 고정면에서 닫히는 수위까지 close, 스위치의 아래 끝까지 len. h는 플로트의 높이, top은 물에 떴을 때 고정면에서 플로트까지(도면에서 읽은 값). up은 고정면 위의 길이, nut은 너트와 와셔의 최대 지름
 hang:{t:4,w:30,foot:34,tab:26,bolt:18},                // 수위 스위치 걸이. 옆에서 보면 ㄷ자이고, 위쪽 판을 뚜껑 아래에 볼트 두 개(간격 bolt)로 고정한다
 hose:{id:6,od:9,len:290,x:40,z:75,vent:122,ventD:1.5},  // 관. x와 z는 펌프와 뚜껑 구멍의 위치, vent는 물통 바닥에서 사이펀 방지 구멍까지의 높이
 boxGap:42,                                             // 물통의 뚜껑과 상자 사이
 pot:{d:180,b:126,h:160,wall:4,soil:130,x:205,z:40,dish:200,dishH:24}, // 화분. d는 흙 표면 부근의 안지름, soil은 흙의 깊이
 clip:{top:6,ring:12},                                  // 집게가 테두리 위로 나온 높이, 관을 잡는 고리의 길이
 sensor:{l:98,w:23,t:1.6,line:68},                      // 센서. line은 흙에 넣는 최대 깊이
 tray:{w:460,d:320,h:35,t:3,x:85,z:35},                 // 받침 용기의 안쪽 크기와 중심
 set:{on:35,off:45,dose:80,every:30,maxDoses:3,maxDose:100,maxRun:6000,watchdog:7000,minRise:2,maxLost:250,margin:.3,low:3600,firstNight:4,spare:.7,maxWetter:1}, // 프로그램의 기준값과 같다
};
// 집게의 치수(하우징의 clip 값에서 계산): 테두리의 중심에서 관의 중심까지
PW.clipOff=c=>(c.rim+.5+5.2)/2+(c.od+.4)/2+2.4-2;
// 수위 스위치의 고정면(물통 바닥에서)과 걸이의 높이. 고정면은 열리는 수위보다 open만큼 높다
PW.seat=v=>PW.tank.alert+v.open;PW.hangH=v=>PW.tank.h-PW.tank.wall-PW.seat(v);
// 물통의 바닥(안쪽), 최고 수위, 관의 끝, 상자의 아래쪽 등의 높이
PW.y=(()=>{const{t,tank:k,hose:h,pot:p,boxGap,clip:c}=PW,floor=t+k.wall,lid=t+k.h+k.lid,soil=3+p.wall+p.soil,rim=3+p.h;
 return{floor,max:floor+k.fill,min:floor+k.low,alert:floor+k.alert,vent:floor+h.vent,lid,box:lid+boxGap,soil,out:rim+c.top-c.ring,rim}})();
PW.hoseX=PW.pot.x-PW.pot.d/2-PW.pot.wall/2+PW.clipOff({rim:PW.pot.wall+1,od:PW.hose.od}); // 화분 쪽 관의 중심
PW.litre=(PW.tank.w-2*PW.tank.wall)*(PW.tank.d-2*PW.tank.wall)*PW.tank.fill/1e6; // 최고 수위까지의 물(L)

// 전자 부품 상자. 원점은 앞판의 가운데다.
// 위에서부터 브레드보드, ESP32와 표시등·버튼, 건전지 홀더를 놓는다. 펌프와 센서의 선은 아래쪽 벽으로 나간다.
const HOUSING={id:'plant-waterer',name:'자동 화분 급수기',mods:['bb','btn','led'],
 params:{
  fb:{n:'ESP32 보드',m:'DFRobot FireBeetle 2 ESP32-E',u:'https://wiki.dfrobot.com/dfr0654-f/',p:{w:['폭',25.4,25,29],l:['길이(안테나 제외)',54,46,55],a:['안테나의 길이',6,0,7]},d:'안테나를 포함한 보드의 길이는 60mm입니다. 다른 ESP32 보드를 쓰면 이 값을 바꿉니다.'},
  aa3:{n:'AA 3구 홀더',m:'Keystone 2464RB',u:'https://int.rsdelivers.com/product/keystone/2464rb/keystone-aa-battery-holder-coil-spring/4814077',p:{w:['길이',58,56,70],h:['폭',48.3,46,50],t:['두께',17,15,20]}},
  lv:{n:'수위 스위치',m:'Cynergy3 RSF54Y100RC',u:'https://www.farnell.com/datasheets/2145134.pdf',p:{d:['고정 구멍의 지름',12.7,8.5,13],open:['고정면에서 접점이 열리는 수위까지',26,15,40]},d:'수면이 고정면보다 이 값만큼 내려가면 접점이 열립니다. 다른 제품을 쓰면 데이터시트의 값을 넣으세요.'},
  clip:{n:'화분 테두리와 관',p:{rim:['화분 테두리의 두께',5,3,8],od:['관의 바깥지름',9,7,10]},d:'화분에 거는 관 고정 집게의 치수입니다. 두 값을 버니어 캘리퍼스로 측정해 넣으세요.'}},
 // 부품의 위치. 3D 모습(water3d.js)과 뒤판의 구멍(page.js)도 이 값을 쓴다
 place(p){const{bb,fb,aa3,box}=p,w=box.w,c=box.c,g=2*c+4,W=Housing.up(112,bb.w+g+22.8,aa3.w+g+34),H=Housing.up(2*w+2+bb.h+fb.w+aa3.h+3*g+6),D=Housing.up(44,w+bb.t+1+22+8,w+aa3.t+8),top=H/2-w-1;
  const yb=top-c-2-bb.h/2,ye=yb-bb.h/2-g-3-fb.w/2,ya=ye-fb.w/2-g-3-aa3.h/2;
  return{W,H,D,f:-D+w,bb:[0,yb],esp:[-W/2+w+1.6+fb.l/2,ye],aa:[0,ya],btn:[W/2-15,ye-2],led:[W/2-15,ye+15.5],mount:[yb,ya].flatMap(y=>[-1,1].map(s=>[s*(W/2-7.5),Math.round(y*2)/2])),cable:[[-20,-11],[20,-11],[0,-11]]}},
 make(p,B){const X=Housing,q=HOUSING.place(p),{aa3,clip,lv}=p,[ax,ay]=q.aa,f=q.f;B.p={...p,esp:p.fb};
  B.case({W:q.W,H:q.H,D:q.D,color:'#2f6f4f',panel:'#efe9d2',sec:-q.W/2+7.5});
  B.bb(...q.bb);const E=B.esp(...q.esp,'l',0);B.port('l','USB 플러그',q.esp[1],E.usb,13,9.5);
  B.corners(ax,ay,aa3.w,aa3.h,8);B.seat('AA 3구 홀더',ax,ay,aa3.w,aa3.h,8);
  B.ghost('BT1','AA 건전지 3개','#2b2b2b',[X.box(ax-aa3.w/2,ax+aa3.w/2,ay-aa3.h/2,ay+aa3.h/2,f,f+aa3.t+.5)],[X.box(ax-aa3.w/2,ax+aa3.w/2,ay-aa3.h/2,ay+aa3.h/2,f+aa3.t+.5,f+aa3.t+4)]);
  B.led(...q.led,'LED1','#e0241c','상태 LED');B.btn(...q.btn,'SW1','확인 버튼');
  // 뒤판에 고정하는 볼트. 머리는 상자 안, 너트는 뒤판의 뒤에 온다
  q.mount.forEach(([x,y],i)=>{B.bore('f',`고정 볼트 ${i+1}`,x,y,3.4);B.ghost('볼트','고정 볼트의 머리','#c3c6c8',[X.cyl('z',x,y,6,f,f+2.4)])});B.screw('M3 둥근머리 볼트와 너트(뒤판 고정)',X.boltFor(B.w+PW.t+3.2),4);
  q.cable.forEach(([x,z],i)=>B.bore('b',['펌프 선','센서 선','수위 스위치 선'][i],x,z,7));
  // 화분의 테두리에 거는 집게. 출력하는 방향으로 놓았고 쓸 때는 뒤집어 홈이 아래로 오게 한다
  const cx=q.W/2+50,r=clip.rim+.5,o=clip.od+.4,L=r+5.2,R=o/2+2.4;
  B.part({ref:'관 집게',f:'hose-clip',n:'관 고정 집게',color:'#e07a2f',up:'y',ops:[['+',X.box(cx-9,cx+9,0,28,-L/2,L/2)],['+',X.cyl('y',cx,L/2+R-2,2*R,0,PW.clip.ring)],['-',X.box(cx-10,cx+10,PW.clip.top,29,-r/2,r/2)],['-',X.cyl('y',cx,L/2+R-2,o,-1,PW.clip.ring+1)]],sec:cx,ex:[0,0,0],note:`테두리 홈의 폭 ${X.fmt(r)}, 깊이 22. 관 구멍 Ø${X.fmt(o)}`});
  // 물통 뚜껑의 아래에 매다는 걸이. 옆으로 눕혀 출력한다. 쓸 때의 위쪽이 +y이고, 물통 바닥에서의 높이는 PW.seat와 PW.hangH에 있다
  const{t:ht,w:hw,foot,tab,bolt}=PW.hang,hh=PW.hangH(lv),hx=cx+50;
  B.part({ref:'수위 스위치 걸이',f:'level-hanger',n:'수위 스위치 걸이',mat:'PETG',color:'#e07a2f',ops:[['+',X.box(hx,hx+ht,0,hh,-hw/2,hw/2)],['+',X.box(hx,hx+foot,0,ht,-hw/2,hw/2)],['+',X.box(hx,hx+tab,hh-ht,hh,-hw/2,hw/2)],['-',X.cyl('y',hx+ht+(foot-ht)/2,0,lv.d,-1,ht+1)],...[-1,1].map(s=>['-',X.cyl('y',hx+ht+(tab-ht)/2,s*bolt/2,3.4,hh-ht-1,hh+1)])],sec:hx+ht+(foot-ht)/2,ex:[0,0,0],note:`아래판의 구멍 Ø${X.fmt(lv.d)}에 수위 스위치를, 위판의 Ø3.4 구멍 두 개(간격 ${bolt})로 물통 뚜껑을 고정`});
  B.screw('M3 스테인리스 볼트와 너트(걸이와 물통 뚜껑)',16,2);
  B.rule('물통의 뚜껑과 상자의 아래쪽 사이',PW.boxGap,40);
  B.rule('관의 끝과 물통의 최고 수위 차이',PW.y.out-PW.y.max,30);
  B.rule('물통 알림 수위에서 한 번 더 준 뒤의 수위와 펌프의 최저 수위 차이',PW.tank.alert-PW.set.maxDose*1e3/(PW.litre*1e6/PW.tank.fill)-PW.tank.low,0);
  B.rule('수위 스위치의 아래 끝과 물통 바닥 사이',PW.seat(lv)-PW.float.len,10);
 }};
if(typeof module!=='undefined')module.exports={PW,HOUSING};
