// 일조 실험대의 3D 모형. 원점은 세 축이 만나는 점, x는 광원 쪽, y는 위쪽, z는 앞쪽이다.
// 날짜 틀(cr), 시각 원판(hr), 모형 판(la)의 부품은 원점을 중심으로 도는 묶음에 넣고 pose에서 각도를 준다.
// pose(q,{floors})의 floors는 앞 건물에 올린 층 블록의 수(0~2)이고, 해시계와 그림자가 그 높이를 따른다.
// pose(q)는 서울의 하지, 춘·추분, 동지를 차례로 맞추고 날마다 일출부터 일몰까지 시각 원판을 돌린다. 노란 선은 빛, 어두운 면은 계산한 그림자다.
function heliodonBuild(){
  const PLY=mat('#d8b980',{roughness:.9}),PLY2=mat('#c9a467',{roughness:.9}),BASE=mat('#9c6f38',{roughness:.9}),PINE=mat('#b5844a',{roughness:.9}),TOP=mat('#e9dcb8',{roughness:.95}),PAPER=mat('#fffdf2',{roughness:1}),INK=mat('#17160f'),RED=mat('#c8201c'),BLK=mat('#2b2a26'),st=STEEL();
  const parts={},Z=D.cc.z,U=D.up.z,cr=[],hr=[],la=[],spin=(l,...c)=>{const g=group('',...c);l.push(g);return g};
  const C=(...c)=>spin(cr,...c),H=(...c)=>C(spin(hr,...c)),P=(...c)=>H(spin(la,...c));
  // 판. holes에는 [x,y,r]이나 다각형을 넣는다
  const shape=(Q,holes)=>{const s=shapeOf(Q);s.holes=holes.map(h=>Array.isArray(h[0])?new THREE.Path(h.map(([a,b])=>new THREE.Vector2(a,b)).reverse()):circleHole(...h));return s};
  const up=(Q,z0,z1,m,holes=[])=>mesh(new THREE.ExtrudeGeometry(shape(Q,holes),{depth:z1-z0,bevelEnabled:false,curveSegments:24}),m,0,0,z0);
  const both=(Q,a,b,m,holes)=>[up(Q,a,b,m,holes),up(Q,-b,-a,m,holes)];
  const flat=(Q,y0,y1,m,holes=[])=>{const f=([x,z,r])=>r===undefined?[x,-z]:[x,-z,r],o=mesh(new THREE.ExtrudeGeometry(shape(Q.map(f).reverse(),holes.map(h=>Array.isArray(h[0])?h.map(f):f(h))),{depth:y1-y0,bevelEnabled:false,curveSegments:48}),m,0,y0,0);o.rotation.x=-Math.PI/2;return o};
  const box=(x0,x1,y0,y1,z0,z1,m)=>block(x1-x0,y1-y0,z1-z0,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2),rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],disc=r=>arcP(r,0,354,59);
  const sides=f=>[1,-1].flatMap(f),zz=(s,a,b)=>s>0?[a,b]:[-b,-a];
  // 둥근머리 볼트. z0에 머리, 바깥(s 방향)으로 길이 l. knob이면 손잡이 너트, 아니면 육각 너트를 자리 n에 놓는다
  const bolt=(d,l,x,y,s,z0,n,knob)=>{const h=d===8?[10.3,4.8]:[8.2,3.8],c=[rod(d/2,l,st,x,y,s*(z0+l/2)),rod(h[0],h[1],st,x,y,s*(z0-h[1]/2),'z',h[0]*.8)];const w=ring3(d*1.05,d/2+.2,1.4,st,x,y,s*(n+.7));if(s>0)c[1].rotation.x=-Math.PI/2;return[...c,w,knob?rod(12,10,BLK,x,y,s*(n+6.4),'z',12,10):nut3(d,x,y,s*(n+1.4+d*.4))]};
  // 받침
  const b=D.base,yb=-D.hc,yf=yb-b.t;
  parts.BP=box(-b.x,b.x,yf,yb,-b.z,b.z,BASE);parts.FT=group('',...sides(s=>sides(q=>rod(12.5,D.foot,BLK,q*D.feet[0],yf-D.foot/2,s*D.feet[1],'y'))));
  const u0=U+D.up.t;parts.UB=group('',...sides(s=>box(-D.up.ul,D.up.ul,yb,yb+D.up.ub,...zz(s,u0,u0+D.up.ub),PINE)));
  const pins=D.date.stops.map(t=>{const q=D.date.hold(t)*Math.PI/180;return[D.date.pin*Math.cos(q),D.date.pin*Math.sin(q),D.date.pd/2]});
  parts.UP=group('',...both(SHAPE.UP,U,u0,PLY,[[0,0,4.1],SHAPE.UPslot,...pins]));
  // 눈금. 원호 위의 각도 q에 반지름 r0~r1의 짧은 선을 놓는다
  const tick=(q,r0,r1,z,m=INK,w=.7)=>{const o=block(r1-r0,w,.2,m,(r0+r1)/2,0,z),g=group('',o);g.rotation.z=q*Math.PI/180;return g};
  const sector=(r0,r1,a,c)=>[...arcP(r1,a,c),...arcP(r0,c,a)];
  const dates=[...DATES.map(d=>[d.dec,1]),...Array.from({length:12},(_,i)=>[sunDay([1,32,60,91,121,152,182,213,244,274,305,335][i]).dec,0])];
  parts.DS=group('',...sides(s=>[up(sector(D.date.slot+5,D.up.rim,-92,-20),...zz(s,u0,u0+.3),PAPER),...dates.map(([d,k])=>tick(-90+D.E-d,k?82:90,99.5,s*(u0+.5),k?RED:INK,k?1.4:.8))]));
  // 날짜 틀
  const cp=D.cp,cz=Z+D.cc.t,cy=cp.y-cp.t;
  parts.CP=C(flat(rect(-cp.x,-Z,cp.x,Z),cy,cp.y,PLY,[[0,0,4.1],[0,D.hour.pin,2.55],[...halfPos(D.hour.pin),2.55]]),box(-.6,.6,cp.y,cp.y+.3,D.hour.r+2,Z-4,RED));
  parts.CB=C(...sides(s=>box(-D.cb.l,D.cb.l,cy-D.cb.s,cy,...zz(s,Z-D.cb.s,Z),PINE)));
  parts.CC=C(...both(SHAPE.CC,Z,cz,PLY2,[[0,0,4.1],[0,-D.date.slot,3.2]]),...sides(s=>box(-.6,.6,-D.cc.low,-D.up.rim+4,...zz(s,cz,cz+.3),RED)));
  parts.PV=C(...sides(s=>[...bolt(8,35,0,0,s,Z,u0),ring3(8,4.2,U-cz,st,0,0,s*(cz+U)/2)]));
  parts.LK=C(...sides(s=>bolt(6,40,0,-D.date.slot,s,Z,u0,true)));
  const pinAt=group('',...sides(s=>[rod(3,45,PINE,0,0,s*(Z+19)),rod(6,6,RED,0,0,s*(Z+44))]));parts.SP=group('',pinAt);
  // 시각 원판
  const hy=D.hour.y,h0=hy-D.hour.t,holes=HOURS.map(h=>[...hourPos(h,D.hour.pin),D.hour.pd/2]);
  parts.FL=C(flat(disc(D.hour.felt),cp.y,h0,mat('#3f6f5a',{roughness:1}),[[0,0,4.5]]));
  parts.HD=H(flat(disc(D.hour.r),h0,hy,PLY,[[0,0,4.1],...holes]));
  const radial=(h,r0,r1,m,w)=>{const o=block(r1-r0,.2,w,m,(r0+r1)/2,hy+.5,0),g=group('',o),[x,z]=hourPos(h,1);g.rotation.y=Math.atan2(-z,x);return g};
  parts.HS=H(flat(disc(D.hour.r-.5),hy,hy+.3,PAPER,[[0,0,12],...holes]),...HOURS.map(h=>radial(h,103,109,h===12?RED:INK,h===12?1.6:.9)),...HOURS.slice(0,-1).map(h=>radial(h+.5,106,109,INK,.6)));
  const tc=D.tc,tz=tc.z+tc.t;parts.TB=H(...sides(s=>box(-tc.bl,tc.bl,hy,hy+tc.bat,...zz(s,tc.z-tc.bat,tc.z),PINE)));
  parts.TC=H(...both(SHAPE.TC,tc.z,tz,PLY2,[[0,0,3.1],[0,-D.pe.slot,3.2]]),...sides(s=>box(-.5,.5,hy+20,-D.pe.rim+4,...zz(s,tz,tz+.3),RED)));
  const ct=group('',rod(4,45,st,0,hy-22.5,0,'y'),rod(8.2,4.8,st,0,hy+2.4,0,'y',10.3),rod(12,1.4,st,0,cy-.7,0,'y'),rod(16,11,BLK,0,cy-7,0,'y',16,10));ct.children[1].rotation.x=Math.PI;parts.CT=H(ct);
  parts.HP=C(rod(2.5,35,st,0,hy-8.5,D.hour.pin,'y'),rod(6,9,RED,0,hy+13.5,D.hour.pin,'y'));
  // 모형 판
  const mp=D.mp,pe=D.pe,pz=pe.z+pe.t,e=D.eb,slotR=s=>{const w=mp.sw/2,x=mp.slotX+w;return[...arcP(w,-90,90,8).map(([a,c])=>[a+x-w,c+s*mp.slotZ]),...arcP(w,90,270,8).map(([a,c])=>[a-x+w,c+s*mp.slotZ])]},dowel=(x,z)=>[x,z,1.6],dd=[1,-1].map(s=>dowel(D.dial.px,s*D.dial.pz));
  parts.MP=P(flat(SHAPE.MP,mp.y,D.top,PLY,[slotR(1),slotR(-1),...dd]));
  parts.EB=P(...sides(s=>sides(q=>box(...(q>0?[e.x0,e.x1]:[-e.x1,-e.x0]),mp.y-e.s,mp.y,...zz(s,pz,pz+e.s),PINE))));
  parts.PE=P(...both(SHAPE.PE,pe.z,pz,PLY2,[[0,0,3.1],SHAPE.PEslot]));
  parts.LS=P(...sides(s=>[up(sector(pe.slot+5,pe.rim,-64,-29),...zz(s,pz,pz+.3),PAPER),...Array.from({length:28},(_,i)=>33+i).map(l=>tick(-l,l%5?67:62,71.6,s*(pz+.5),INK,.5)),tick(-SEOUL.lat,58,71.6,s*(pz+.55),RED,.9)]));
  parts.GS=P(flat(SHAPE.MP.map(([x,z])=>[x*.995,z*.995]),D.top,D.top+.2,TOP,[slotR(1),slotR(-1)]),...Array.from({length:21},(_,i)=>-100+i*10).filter(v=>Math.abs(v)<100).flatMap(v=>{const l=Math.abs(v)>75?175-Math.abs(v):99,m=mat(v%50?'#b7ad8d':'#7d7355');return[box(-l,l,D.top+.2,D.top+.35,v-.25,v+.25,m),box(v-.25,v+.25,D.top+.2,D.top+.35,-l,l,m)]}));
  parts.LB=group('',H(...sides(s=>[...bolt(6,30,0,0,s,tc.z,pz),...bolt(6,35,0,-pe.slot,s,tc.z,pz,true)])));
  // 모형
  const T=D.top,bd=D.bld,hw=bd.w/2,wall=mat('#d9dee5',{roughness:.9}),blu=mat('#5c7fa8'),lines=(x,s)=>Array.from({length:9},(_,i)=>box(...(s>0?[x,x+.2]:[x-.2,x]),T+(i+1)*5-.2,T+(i+1)*5+.2,-hw+3,hw-3,mat('#6f7780')));
  parts.RB=P(box(-100,-50,T,T+bd.h,-hw,hw,wall),...lines(-50,1),...[-36,-12,12,36].map(z=>box(-50,-49.6,T+4.5,T+12,z-5,z+5,blu)));
  // 앞 건물: 아래층과 층 블록. 너트 구멍, 나사 구멍, 해시계 구멍이 있는 높이마다 판을 나눠 만든다
  const roof=rect(50,-hw,100,hw),fy=k=>T+D.front(k),nuts=r=>[1,-1].map(s=>[75,s*bd.sz,r]),pegs=[1,-1].map(s=>[75+D.dial.px,s*D.dial.pz,1.6]),low=mat('#e9a21b',{roughness:.85}),FLOOR=['#f3bd55','#dc9212'].map(c=>mat(c,{roughness:.85}));
  parts.FB=P(flat(roof,T,fy(0)-bd.deep,low),flat(roof,fy(0)-bd.deep,fy(0)-6,low,nuts(bd.ins/2)),flat(roof,fy(0)-6,fy(0),low,[...nuts(bd.ins/2),...pegs]));
  const floors=FLOOR.map((m,k)=>group('',flat(roof,fy(k),fy(k+1)-6,m,nuts(bd.hole/2)),flat(roof,fy(k+1)-6,fy(k+1)-2.6,m,[...nuts(bd.hole/2),...pegs]),flat(roof,fy(k+1)-2.6,fy(k+1),m,[...nuts(4.4),...pegs])));parts.SB=P(...floors);
  // k층까지 고정하는 나사. 머리의 윗면이 지붕과 같은 높이다
  const screws=[1,2].map(k=>group('',...[1,-1].flatMap(s=>[rod(2,D.screw(k)-2.3,st,75,fy(k)-2.3-(D.screw(k)-2.3)/2,s*bd.sz,'y'),rod(2,2.3,st,75,fy(k)-1.2,s*bd.sz,'y',4),rod(1.4,.1,BLK,75,fy(k),s*bd.sz,'y')])));parts.BS=P(...screws);
  parts.TS=P(...[75,-75].flatMap(x=>[1,-1].flatMap(s=>[rod(2,12,st,x,mp.y+6,s*mp.slotZ,'y'),rod(5,1,st,x,mp.y-.5,s*mp.slotZ,'y'),rod(7,8,BLK,x,mp.y-5,s*mp.slotZ,'y',7,10)])));
  const dl=D.dial,dy=T+bd.h,poly=(Q,y,m)=>{for(const[i,p]of Q.slice(1).entries())dg.push(((a,c)=>{const o=block(Math.hypot(c[0]-a[0],c[1]-a[1]),.15,.5,m,(a[0]+c[0])/2,y,(a[1]+c[1])/2);o.rotation.y=-Math.atan2(c[1]-a[1],c[0]-a[0]);return o})(Q[i],p))},dg=[];
  const inD=p=>p&&Math.abs(p[1])<dl.w/2-2&&p[0]+dl.gx>-dl.d/2+2&&p[0]+dl.gx<dl.d/2-2;
  for(const d of DATES)poly(Array.from({length:33},(_,i)=>dialPoint(SEOUL.lat,d.dec,8+i/4,dl.g)).filter(inD).map(([x,z])=>[75+dl.gx+x,z]),dy+dl.t+.2,d.dec?RED:mat('#1550a8'));
  for(let h=9;h<=15;h++)poly([23.44,12,0,-12,-23.44].map(d=>dialPoint(SEOUL.lat,d,h,dl.g)).filter(inD).map(([x,z])=>[75+dl.gx+x,z]),dy+dl.t+.2,INK);
  const dial=group('',box(75-dl.d/2,75+dl.d/2,dy,dy+dl.t,-dl.w/2,dl.w/2,PAPER),rod(1,dl.g,st,75+dl.gx,dy+dl.t+dl.g/2,0,'y'),...[1,-1].map(s=>rod(1.5,5,PINE,75+dl.px,dy-2.5,s*dl.pz,'y')),...dg);parts.SD=P(dial);
  // 창 모형: 기구 옆의 바닥에 놓는다. 남쪽이 +x다
  const w=D.win,x1=w.d/2,x0=-x1,W2=w.w/2,wt=w.t,y0=w.base,yh=y0+w.sill+w.h,ea=15.1,hb=w.bat,sx=w.sx-w.x;
  const wm=group('',box(x0,x1,0,y0,-W2,W2,BASE),box(x1-wt,x1,y0,y0+w.sill,-W2,W2,PLY),...sides(s=>[box(x1-wt,x1,y0+w.sill,yh,...zz(s,w.ow/2,W2),PLY),box(x0,x1-wt,y0,yh,...zz(s,W2-wt,W2),PLY2),box(x0+5,x1-wt-10,yh-hb,yh,...zz(s,W2-wt-hb,W2-wt),PINE),rod(6,6,BLK,sx,yh+wt+3.6,s*(W2-wt-hb/2),'y',6,10)]),
    flat(rect(x1+ea-w.roof,-W2,x1+ea,W2),yh,yh+wt,mat('#8fa9c4',{roughness:.9}),sides(s=>[rect(sx+ea-w.eave-1.7,s*(W2-wt-hb/2)-1.7,sx+ea+1.7,s*(W2-wt-hb/2)+1.7)])));
  wm.position.set(-255,D.floor,70);parts.WM=group('',wm);
  // ── 빛과 그림자 ──
  const RAY=new THREE.MeshBasicMaterial({color:'#e8a400'}),rays=Array.from({length:5},()=>{const o=link3(1.1,RAY);o.castShadow=false;return o}),DARK=new THREE.MeshBasicMaterial({color:'#1b1d2a',transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false}),shadeG=mesh(new THREE.BufferGeometry(),DARK),shadeW=mesh(new THREE.BufferGeometry(),DARK),marks=P(shadeG,shadeW),extra=group('',marks,...rays);[shadeG,shadeW].forEach(o=>o.castShadow=o.receiveShadow=false);
  const hull=Q=>{Q=[...Q].sort((a,c)=>a[0]-c[0]||a[1]-c[1]);const half=L=>{const o=[];for(const p of L){while(o.length>1&&(o.at(-1)[0]-o.at(-2)[0])*(p[1]-o.at(-2)[1])-(o.at(-1)[1]-o.at(-2)[1])*(p[0]-o.at(-2)[0])<=0)o.pop();o.push(p)}return o.slice(0,-1)};return[...half(Q),...half([...Q].reverse())]};
  const clip=(Q,K)=>{for(let i=0;i<K.length&&Q.length;i++){const a=K[i],c=K[(i+1)%K.length],f=p=>(c[0]-a[0])*(p[1]-a[1])-(c[1]-a[1])*(p[0]-a[0]),o=[];Q.forEach((p,j)=>{const q=Q[(j+1)%Q.length],s=f(p),t=f(q);if(s>=0)o.push(p);if(s*t<0){const u=s/(s-t);o.push([p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u])}});Q=o}return Q};
  const fan=(o,Q,f)=>{o.visible=Q.length>2;if(!o.visible)return;const v=[];for(let i=1;i<Q.length-1;i++)for(const p of[Q[0],Q[i],Q[i+1]])v.push(...f(p));o.geometry.dispose();o.geometry=new THREE.BufferGeometry();o.geometry.setAttribute('position',new THREE.Float32BufferAttribute(v,3));o.geometry.computeVertexNormals()};
  const ground=(x0,x1,h,v)=>{const Q=rect(x0,-hw,x1,hw),k=h/v[1];return hull([...Q,...Q.map(([x,z])=>[x-v[0]*k,z-v[2]*k])])};
  const cast=(v,ht)=>{if(v[1]<.05){shadeG.visible=shadeW.visible=false;return}
    fan(shadeG,clip(ground(50,100,ht,v),SHAPE.MP),([x,z])=>[x,T+.5,z]);
    // 뒤 건물의 남쪽 면에 비친 그림자: 앞 건물의 모서리를 빛의 방향으로 옮겨 면과 만나는 점을 구한다
    if(v[0]<=.02){shadeW.visible=false;return}const q=[];for(const x of[50,100])for(const z of[-hw,hw])for(const y of[0,ht]){const k=(x+50)/v[0];q.push([z-v[2]*k,y-v[1]*k])}fan(shadeW,clip(hull(q),[[-hw,0],[hw,0],[hw,bd.h],[-hw,bd.h]]),([z,y])=>[-49.2,T+y,z])};
  const L=[cosd(D.E),sind(D.E),0],set=(dec,h,n=bd.n)=>{const ht=D.front(n),s=setting(SEOUL.lat,dec,h,D.E),k=Math.PI/180;cr.forEach(g=>g.rotation.z=s.t*k);hr.forEach(g=>g.rotation.y=s.H*k);la.forEach(g=>g.rotation.z=-s.a*k);
    const stop=D.date.stops.filter(t=>t<=s.t+1e-6).at(-1)??0,q=D.date.hold(stop)*k;pinAt.position.set(D.date.pin*Math.cos(q),D.date.pin*Math.sin(q),0);
    const v=lampDir(s,D.E),M=pose3(s);cast(v,ht);floors.forEach((o,k)=>o.visible=k<n);screws.forEach((o,k)=>o.visible=k===n-1);dial.position.y=ht-bd.h;[[50,-40],[50,0],[50,40],[-20,-85],[-20,85]].forEach(([x,z],i)=>{const p=app(M,[x,i<3?T+ht:T,z]);setLink(rays[i],p,p.map((c,j)=>c+L[j]*330))});return s};
  const ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},order=[DATES[1],DATES[0],DATES[2]];
  // 날짜마다 10초: 8초 동안 하루를 돌리고 2초 동안 다음 날짜로 옮긴다
  const pose=(q,p)=>{const u=((q+4)%30+30)%30,i=Math.floor(u/10),w=u-i*10,A=order[i],N=order[(i+1)%3],n=Math.min(7.4,dayLen(SEOUL.lat,A.dec)/2-.35),m=Math.min(7.4,dayLen(SEOUL.lat,N.dec)/2-.35),day=w<8,dec=day?A.dec:A.dec+(N.dec-A.dec)*ease((w-8)/2),h=day?12-n+2*n*w/8:12+n-(n+m)*ease((w-8)/2);
    rays.forEach(o=>o.visible=q>0&&day);marks.visible=q>0&&day;parts.HP.visible=q===0;return set(dec,q===0?12:h,p?.floors)};
  pose(0);return{parts,params:{},floor:D.floor,extra,pose,set};
}
