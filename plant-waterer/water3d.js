// 급수기의 3D 모습. 받침대, 물통, 관, 화분의 치수는 PW, 전자 부품 상자는 HOUSING에서 가져온다. 단위는 mm
const FB_PIN={L:['RST','3V3','NC','GND','EN','18','23','19','22','21','2','13','14','0','26','25','TX','RX'],R:['VCC','3V3b','GNDb','22b','21b','15','35','34','39','36','12','4','16','17']};
// FireBeetle 2 ESP32-E. 상자 안의 방향 그대로 부품 면이 뒤(-z), 핀이 앞(+z)이고 USB 단자가 왼쪽이다. (ex,ey,ez)는 기판 앞면의 가운데
function fireBeetle(ex,ey,ez){
  const pin={},gold=mat('#d9b64a',METAL),met=mat('#c3c6c8',METAL),{L,R}=FB_PIN,x0=ex-30+11.7;
  L.forEach((n,i)=>pin[n]=[x0+i*2.54,ey+11.43,ez+8]);R.forEach((n,i)=>pin[n]=[x0+(i+4)*2.54,ey-11.43,ez+8]);
  const l=label3('',34,8,{bg:'#1d2a3c',draw(x,W,H){x.fillStyle='#1d2a3c';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='700 40px sans-serif';x.fillText('FireBeetle 2',W/2,H*.32);x.font='34px sans-serif';x.fillText('ESP32-E',W/2,H*.74)}});l.position.set(ex,ey,ez+.05);
  const g=group('U1',plate(60,25.4,1.6,2,'#1d2a3c',ex,ey,ez-1.6),l,block(18,18,.8,'#16241b',ex+16.5,ey,ez-2),block(16.5,17,2.3,met,ex+14.5,ey,ez-3.5),block(7.5,9,3.2,met,ex-27.2,ey,ez-3.2),block(7,8,5.5,'#f1efe6',ex-13,ey-8.5,ez-4.4));
  for(const[a,y]of[[L,11.43],[R,-11.43]])g.add(block(a.length*2.54,2.5,2.5,'#17160f',(pin[a[0]][0]+pin[a.at(-1)][0])/2,ey+y,ez+1.25));
  for(const n in pin)g.add(block(.64,.64,8.5,gold,pin[n][0],pin[n][1],ez+4.2));
  return{g,pin};
}
// 받침 용기의 바닥 가운데가 원점인 전체 모습
function waterBuild(S){
  const p=Housing.defaults(HOUSING),q=HOUSING.place(p),{y,t,base:b,back,gus,tank:k,pump,hose:h,pot,sensor,tray,float:fl,hang:hg}=PW,{W,H,D,f}=q,root=new THREE.Group();root.position.set(-tray.x,-170,-tray.z);S.add(root);
  const add=(ref,...c)=>{const g=group(ref,...c);root.add(g);return g},bh=y.box+H+back.over-t,clear=mat('#bfe0e6',{transparent:true,opacity:.42,roughness:.15}),glass=mat('#d8ecf2',{transparent:true,opacity:.26,roughness:.1,depthWrite:false}),water=mat('#4aa3d8',{transparent:true,opacity:.5,roughness:.1,depthWrite:false});
  const slab=(pts,d,m,x,yy,z,rx=0,ry=0,holes=[])=>{const s=new THREE.Shape(pts.map(a=>new THREE.Vector2(...a)));s.holes=holes;const o=mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:12}),m,x,yy,z);o.rotation.set(rx,ry,0);return o};
  // 받침 용기
  const ring=(w,d,r,wall,hh,m)=>{const s=roundRect(w+2*wall,d+2*wall,r+wall);s.holes=[new THREE.Path(roundRect(w,d,r).getPoints(12).reverse())];const o=mesh(new THREE.ExtrudeGeometry(s,{depth:hh,bevelEnabled:false,curveSegments:12}),m);o.rotation.x=-Math.PI/2;return o};
  const tr=ring(tray.w,tray.d,18,tray.t,tray.h,'#8f9aa3');tr.position.set(tray.x,0,tray.z);const tf=plate(tray.w+2*tray.t,tray.d+2*tray.t,tray.t,18+tray.t,'#7f8a93');tf.rotation.x=-Math.PI/2;tf.position.set(tray.x,-tray.t,tray.z);add('TR1',tr,tf);
  // 받침대: 받침판의 홈에 뒤판의 다리를 끼우고 보강판을 붙인다
  const hole=(x,z,w,d)=>{const a=new THREE.Path();a.moveTo(x-w/2,z-d/2);a.lineTo(x-w/2,z+d/2);a.lineTo(x+w/2,z+d/2);a.lineTo(x+w/2,z-d/2);a.closePath();return a};
  const bp=plate(b.w,b.d,t,b.r,clear,0,0,0,[-1,1].map(s=>hole(s*b.tabX,b.d/2-b.rear+t/2,b.tab+.4,b.slot)));bp.rotation.x=-Math.PI/2;bp.position.set(0,0,b.d/2-b.rear);
  const bk=plate(back.w,bh,t,.01,clear,0,t+bh/2,-t,q.mount.map(([mx,my])=>circleHole(mx,y.box+H/2+my-t-bh/2,1.7)));
  add('BP',bp);add('BK',bk,...[-1,1].map(s=>block(b.tab,t,t,clear,s*b.tabX,t/2,-t/2)));add('GS',...[-1,1].map(s=>slab([[0,0],[-gus.a,0],[0,gus.a]],t,clear,s*gus.x-t/2,t,0,0,Math.PI/2)));
  // 물통, 물, 뚜껑
  const tz=k.z+k.d/2,tw=ring(k.w-2*k.wall,k.d-2*k.wall,5,k.wall,k.h-k.wall,glass);tw.position.set(0,y.floor,tz);const bx=(w,d,hh,m,yy)=>{const o=plate(w,d,hh,6,m);o.rotation.x=-Math.PI/2;o.position.set(0,yy,tz);return o};
  const seat=y.floor+PW.seat(p.lv),hh=PW.hangH(p.lv),wx=fl.x-hg.t-(hg.foot-hg.t)/2,bx0=wx+hg.t+(hg.tab-hg.t)/2; // 수위 스위치의 고정면, 걸이의 높이와 위치
  const lid=plate(k.w+4,k.d+4,k.lid,8,'#f2f0e6',0,0,0,[circleHole(h.x,tz-h.z,h.od/2+.5),circleHole(-20,tz-h.z,3.5),...[-1,1].map(s=>circleHole(bx0,tz-fl.z+s*hg.bolt/2,1.7))]);lid.rotation.x=-Math.PI/2;lid.position.set(0,t+k.h,tz);
  add('TK1',bx(k.w,k.d,k.wall,glass,t),tw,lid);const wt=bx(k.w-2*k.wall-.6,k.d-2*k.wall-.6,k.fill-.4,water,y.floor+.2);wt.castShadow=false;root.add(wt);
  for(const lv of[y.max,y.min])root.add(block(k.w-24,.8,.5,lv===y.max?'#c8201c':'#1550a8',-6,lv,k.z+k.d+.3));
  // 수위 스위치와 걸이. 물통에 물이 있으므로 플로트가 올라가 있다
  const hb=hg.bolt/2,sm3=mat('#c3c6c8',METAL),hc='#e07a2f';add('HK1',block(hg.t,hh,hg.w,hc,wx+hg.t/2,seat+hh/2,fl.z),slab([[wx,-hg.w/2],[wx+hg.foot,-hg.w/2],[wx+hg.foot,hg.w/2],[wx,hg.w/2]],hg.t,hc,0,seat,fl.z,-Math.PI/2,0,[circleHole(fl.x,0,p.lv.d/2)]),slab([[wx,-hg.w/2],[wx+hg.tab,-hg.w/2],[wx+hg.tab,hg.w/2],[wx,hg.w/2]],hg.t,hc,0,seat+hh-hg.t,fl.z,-Math.PI/2,0,[-1,1].map(s=>circleHole(bx0,s*hb,1.7))),
   ...[-1,1].flatMap(s=>[rod(3,2.4,sm3,bx0,y.lid+1.2,fl.z+s*hb,'y'),rod(1.5,16,sm3,bx0,y.lid-8,fl.z+s*hb,'y'),rod(3.2,2.4,sm3,bx0,seat+hh-hg.t-1.2,fl.z+s*hb,'y',3.2,6)]));
  const fw='#f4f4f0';add('FS1',rod(fl.thread/2-.1,fl.up,fw,fl.x,seat+fl.up/2,fl.z,'y'),rod(fl.nut/2-1,1.5,fw,fl.x,seat+hg.t+.75,fl.z,'y'),rod(10.5,8,fw,fl.x,seat+hg.t+5.5,fl.z,'y',10.5,6),rod(13,1.5,'#2b2a24',fl.x,seat-.75,fl.z,'y'),rod(fl.stem/2,fl.len,fw,fl.x,seat-fl.len/2,fl.z,'y'),rod(fl.d/2,fl.h,'#b9a6e0',fl.x,seat-fl.top-fl.h/2,fl.z,'y'),rod(fl.stem/2+2,2,fw,fl.x,seat-fl.len+1,fl.z,'y'));
  // 펌프와 관
  const blk='#22211a';add('M1',rod(pump.d/2,pump.h-8,'#e8e6da',h.x,y.floor+(pump.h-8)/2,h.z,'y'),rod(pump.d/2-2,4,blk,h.x,y.floor+pump.h-6,h.z,'y'),rod(pump.od/2,10,'#e8e6da',h.x,y.floor+pump.h,h.z,'y'));
  const hy=[[h.x,y.floor+pump.h-3,h.z],[h.x,90,h.z],[h.x,y.lid,h.z],[h.x+3,y.lid+18,h.z-1]],mx=(h.x+PW.hoseX)/2,rr=(PW.hoseX-h.x)/2;for(let i=1;i<8;i++){const a=Math.PI*(1-i/8);hy.push([mx+rr*Math.cos(a),y.lid+16+rr*Math.sin(a),h.z+(pot.z-h.z)*i/8])}hy.push([PW.hoseX,y.lid+14,pot.z],[PW.hoseX,y.out,pot.z]);
  const curve=new THREE.CatmullRomCurve3(hy.map(a=>V3(...a)));waterBuild.hoseLen=curve.getLength();
  const sil=mat('#dfe9ea',{transparent:true,opacity:.62,roughness:.3});add('H1',mesh(new THREE.TubeGeometry(curve,90,h.od/2,14),sil),rod(h.ventD/2,.8,'#c8201c',h.x,y.vent,h.z+h.od/2+.1));
  // 화분, 흙, 식물
  const pr=pot.d/2,prof=[[0,3],[pot.b/2+pot.wall,3],[pr+pot.wall,3+pot.h],[pr,3+pot.h],[pr-3,y.soil+1],[0,y.soil]].map(a=>new THREE.Vector2(...a));
  const terra='#b8683d',lathe=(pts,m)=>mesh(new THREE.LatheGeometry(pts,56),m,pot.x,0,pot.z);root.add(lathe(prof.slice(0,5),mat(terra,{side:THREE.DoubleSide})));
  const soil=rod(pr-2.5,2,mat('#4a3524',{roughness:1}),pot.x,y.soil-1,pot.z,'y');root.add(soil,lathe([[0,0],[pot.dish/2-8,0],[pot.dish/2,pot.dishH],[pot.dish/2-3,pot.dishH],[pot.dish/2-11,3],[0,3]].map(a=>new THREE.Vector2(...a)),mat('#a45a34',{side:THREE.DoubleSide})));
  const leaf=new THREE.SphereGeometry(1,18,10);for(let i=0;i<9;i++){const a=i*2.4,R=16+i*3.6,hh=46+(i%3)*22+(9-i)*5,tip=V3(pot.x+22+Math.cos(a)*R,y.soil+hh,pot.z-26+Math.sin(a)*R),o=mesh(leaf,i%2?'#3f8f4f':'#57a55c',tip.x,tip.y,tip.z);o.scale.set(19,3,11);o.rotation.set(.35*Math.sin(a),-a,.55);root.add(tube([V3(pot.x+22,y.soil,pot.z-26),V3(pot.x+22+Math.cos(a)*R*.3,y.soil+hh*.6,pot.z-26+Math.sin(a)*R*.3),tip],1.3,mat('#3b7a42')),o)}
  // 관 고정 집게: 하우징의 STL을 뒤집어 건 모습
  const cr=p.clip.rim+.5,cL=cr+5.2,cR=(p.clip.od+.4)/2+2.4,or='#e07a2f',rx=PW.hoseX-PW.clipOff(p.clip),top=y.rim+PW.clip.top,cy=top-14,leg=2.6;
  const rs=new THREE.Shape();rs.absarc(0,0,cR,0,Math.PI*2);rs.holes=[circleHole(0,0,cR-2.4)];const rg=mesh(new THREE.ExtrudeGeometry(rs,{depth:PW.clip.ring,bevelEnabled:false,curveSegments:24}),or,PW.hoseX,top-PW.clip.ring,pot.z);rg.rotation.x=-Math.PI/2;
  add('CL1',block(cL,PW.clip.top,18,or,rx,top-3,pot.z),block(leg,28,18,or,rx-cL/2+leg/2,cy,pot.z),block(leg,28,18,or,rx+cL/2-leg/2,cy,pot.z),rg);
  // 센서: 경고선까지만 흙에 넣는다
  const sx=pot.x-18,sz=pot.z+44,sb=y.soil-sensor.line,sm='#23262b';add('U2',block(sensor.w,sensor.l-18,sensor.t,sm,sx,sb+18+(sensor.l-18)/2,sz),slab([[-sensor.w/2,18],[0,0],[sensor.w/2,18]],sensor.t,sm,sx,sb,sz-sensor.t/2),block(sensor.w,.8,sensor.t+.3,'#ffffff',sx,y.soil+1,sz),block(9,9,2.2,'#3a3d44',sx,y.soil+13,sz+1.5),block(10,6,6,'#f1efe6',sx,sb+sensor.l-4,sz+3));
  // 전자 부품 상자. 앞판의 뒷면이 z=0이 되게 놓는다
  const G=new THREE.Group();G.position.set(0,y.box+H/2,D);root.add(G);
  const X=box3(G,{w:W,h:H,d:D-3,r:8,color:'#efe9d2',side:'#2f6f4f',holes:[circleHole(...q.led,p.led.d/2),circleHole(...q.btn,p.btn.d/2)]}),{shell,front,C,F,tag}=X;
  const B=board3d(PARTS,LAYOUT);B.group.position.set(q.bb[0],q.bb[1],f+p.bb.t);shell.add(B.group);
  const [ex,ey]=q.esp,{g:esp,pin}=fireBeetle(ex+p.fb.a/2,ey,f+7.7);shell.add(esp,block(13,14,3,'#235640',ex+10.5,ey,f+1.5));
  const [ax,ay]=q.aa,cells=[-1,0,1].map(i=>group('',rod(7,48,'#1550a8',ax,ay+i*15.4,f+9.4,'x'),rod(7.05,9,mat('#d9a23b',METAL),ax+(i?1:-1)*19,ay+i*15.4,f+9.4,'x'),rod(2.7,1.4,mat('#cfd2d4',METAL),ax+(i?1:-1)*24.7,ay+i*15.4,f+9.4,'x')));
  shell.add(group('BT1',block(p.aa3.w,p.aa3.h,2,blk,ax,ay,f+1.5),...[-1,1].map(s=>block(p.aa3.w,1.6,13,blk,ax,ay+s*(p.aa3.h/2-.8),f+7)),...[-1,1].map(s=>block(1.6,p.aa3.h,13,blk,ax+s*(p.aa3.w/2-.8),ay,f+7)),...cells));
  for(const[x,yy]of q.mount)shell.add(rod(3,2.4,mat('#c3c6c8',METAL),x,yy,f+1.2),rod(1.5,12,mat('#c3c6c8',METAL),x,yy,f-6),rod(3.2,2.4,mat('#c3c6c8',METAL),x,yy,-D-t-1.2));
  front.add(group('LED1',rod(2.5,5,mat('#ff2a20',{emissive:'#c01008',emissiveIntensity:.6,roughness:.3}),...q.led,2.5),mesh(new THREE.SphereGeometry(2.5,20,14),mat('#ff2a20',{emissive:'#c01008',emissiveIntensity:.6,roughness:.3}),...q.led,5)),
   group('SW1',rod(p.btn.n/2,2,blk,...q.btn,4),rod(p.btn.d/2-2,4,'#1550a8',...q.btn,7),rod(p.btn.d/2-.1,p.btn.h,'#3a382f',...q.btn,-p.btn.h/2)));
  // 상자 밖의 전선: 아래로 처지게 해 물방울이 상자로 흐르지 않게 한다
  const c0=q.cable[0],c1=q.cable[1],c2=q.cable[2],bz=D+c0[1],cab=(pts,r,c)=>root.add(tube(pts.map(a=>V3(...a)),r,mat(c)));
  cab([[c0[0],y.box+4,bz],[c0[0],y.box-10,bz],[c0[0]-8,y.lid+12,bz+10],[-20,y.lid+16,h.z-8],[-20,y.lid-4,h.z],[-20,90,h.z],[0,y.floor+20,h.z],[h.x-pump.d/2+1,y.floor+14,h.z]],1.6,blk);
  cab([[c1[0],y.box+4,bz],[c1[0],y.box-12,bz],[c1[0]+22,y.lid+16,bz+22],[84,y.lid+8,bz+46],[sx-46,y.rim+26,sz+34],[sx-10,sb+sensor.l+14,sz+20],[sx,sb+sensor.l-4,sz+8]],1.8,'#a3410f');
  // 수위 스위치의 선: 나사의 위쪽에서 나와 뚜껑의 전선 구멍을 지난다
  cab([[c2[0],y.box+4,bz],[c2[0],y.box-12,bz],[c2[0]-6,y.lid+9,bz+4],[-17.5,y.lid+14,h.z-4],[-17.5,y.lid-4,h.z],[-19,y.lid-20,h.z-6],[fl.x+1,seat+fl.up+12,fl.z+6],[fl.x,seat+fl.up-1,fl.z]],1.3,'#7a48b8');
  const T={};for(const n in pin)T['U1.'+n]=C(...pin[n]);T['BT1.+']=C(ax+28,ay+10,f+14);T['BT1.-']=C(ax+28,ay-10,f+14);
  T['M1.+']=C(c0[0]-1.5,-H/2+3,c0[1]);T['M1.-']=C(c0[0]+1.5,-H/2+3,c0[1]);T['FS1.1']=C(c2[0]-1.2,-H/2+3,c2[1]);T['FS1.2']=C(c2[0]+1.2,-H/2+3,c2[1]);['VCC','AOUT','GND'].forEach((n,i)=>T['U2.'+n]=C(c1[0]-2+i*2,-H/2+3,c1[1]));
  const at=(x,yy,z)=>()=>root.localToWorld(V3(x,yy,z));
  return{front,floor:-170-tray.t,edge:8,open:X.open,wires:X.wires(B,LAYOUT,PARTS,T),
   tags:[...B.tags,tag('U1','ESP32',C(ex,ey+4,f+18)),tag('BT1','건전지',C(ax,ay,f+20)),{ref:'C1',text:'기판',at:C(q.bb[0],q.bb[1],f+20),set:'case'},
    {ref:'TK1',text:'물통',at:at(-30,70,95),set:'case'},{ref:'M1',text:'펌프',at:at(h.x,30,h.z+14),set:'case'},{ref:'FS1',text:'수위 스위치',at:at(fl.x,seat-20,fl.z+20),set:'case'},{ref:'H1',text:'관',at:at(mx,y.lid+rr+22,60),set:'case'},{ref:'CL1',text:'집게',at:at(PW.hoseX,y.rim,60),set:'case'},{ref:'U2',text:'센서',at:at(sx,y.soil+24,sz),set:'case'},{ref:'TR1',text:'받침 용기',at:at(120,20,190),set:'case'},{ref:'BK',text:'뒤판',at:at(-70,110,10),set:'case'}]};
}
function water3d(el,pick){const q=HOUSING.place(Housing.defaults(HOUSING)),cy=PW.y.box+q.H/2-170,zz=PW.tray.z;viewer3d(el,{pick,start:'done',build:waterBuild,
 views:{done:{target:[4,14,0],from:[-250,210,760],open:0},open:{target:[0,14,20],from:[-150,190,800],open:1},board:{target:[-PW.tray.x,cy+q.bb[1],q.D+q.f-zz],from:[0,-34,172],open:1}}})}
