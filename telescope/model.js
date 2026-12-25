// 갈릴레이·케플러 망원경의 3D 모형. 부품은 광축(z, 눈 쪽이 +)을 기준으로 만들고 묶음을 돌려 화면의 왼쪽(대물)에서 오른쪽(눈)으로 놓는다.
// 두 접안부 가운데 하나는 경통에, 다른 하나는 책상 위에 있다. pose(q)는 초점 조절과 접안부 교체를 번갈아 보여 준다.
function scopeBuild(){
  const X0=290,TABLE=-125,BLUE=mat('#2c6fbb',{transparent:true,opacity:.34,depthWrite:false}),TEAL=mat('#1f7a86',{transparent:true,opacity:.4,depthWrite:false}),OR='#e9a21b',RED='#c8201c',DARK='#35342c',FOAM=mat('#17160f',{roughness:1});
  const GLASS=mat('#9fdcf0',{transparent:true,opacity:.55,roughness:.08,side:THREE.DoubleSide,depthWrite:false}),parts={},K=[],G=[];
  const root=(...c)=>{const g=group('',...c);g.rotation.y=Math.PI/2;g.position.x=-X0;return g};
  const pipe=(r,ri,z0,z1,m)=>ring3(r,ri,z1-z0,m,0,0,(z0+z1)/2),around=(n,f,a0=Math.PI/2)=>Array.from({length:n},(_,i)=>{const g=group('',f());g.rotation.z=a0+i/n*TAU;return g});
  const grub=(r,z)=>()=>rod(1.5,6,STEEL(),r+3,0,z,'x');
  // 구면 렌즈의 단면을 돌린다. zc는 렌즈의 중심
  const lens=(L,zc)=>{const s=L.f>0?1:-1,h=L.d/2,p=[],n=14;for(let i=0;i<=n;i++){const r=h*i/n;p.push(new THREE.Vector2(r,-L.ct/2+s*sag(L.R,r)))}for(let i=n;i>=0;i--){const r=h*i/n;p.push(new THREE.Vector2(r,L.ct/2-s*sag(L.R,r)))}
    const o=mesh(new THREE.LatheGeometry(p,56),GLASS,0,0,zc);o.rotation.x=Math.PI/2;o.castShadow=false;return o};
  // 대물부
  const c=D.cell,Zr=(c.z[0]+c.seat)/2;
  parts.OC=root(pipe(c.r,c.pocket,c.z[0],c.seat,OR),pipe(c.r,c.lip,c.seat,D.tube.front[0],OR),pipe(c.r,c.skirt,D.tube.front[0],c.z[1],OR));
  parts.OL=root(lens(D.obj,0));parts.FO=root(pipe(D.foam.r,D.foam.ri,...D.foam.z,FOAM));parts.RR=root(pipe(D.ring.r,D.ring.ri,...D.ring.z,RED));
  parts.SO=root(...around(3,grub(D.ring.r,(D.ring.z[0]+D.ring.z[1])/2)));
  // 경통
  const t=D.tube;parts.TF=root(pipe(t.r,t.ri,...t.front,BLUE));parts.TR=root(pipe(t.r,t.ri,...t.rear,BLUE));parts.BF=root(pipe(t.r,D.baffle.ri,...D.baffle.z,DARK));parts.JS=root(pipe(D.sleeve.r,D.sleeve.ri,...D.sleeve.z,TEAL));
  // 초점 조절부
  const b=D.bush,f=D.felt;parts.FB=root(pipe(b.r,b.ri,b.z[0],b.z[1]-b.ft,OR),pipe(b.flange,b.ri,b.z[1]-b.ft,b.z[1],OR));
  parts.SB=root(...around(3,()=>{const o=bolt3(3,8,t.r,0,350);o.rotation.y=Math.PI/2;return o}));
  parts.FL=root(...f.z.map(z=>pipe(b.ri,b.ri-f.t,z,z+f.w,mat('#7d7a6a',{roughness:1}))));
  const draw=group('',pipe(D.draw.r,D.draw.ri,D.draw.z-D.draw.len,D.draw.z,TEAL));parts.DT=root(draw);
  // 접안부. u는 K나 G 묶음
  const unit=(u,...o)=>{const g=group('',...o);u.push(g);return g},e=D.eye,cell=(u,s,no)=>{const g=unit(u,pipe(D.plug.r,D.plug.ri,s-D.plug.len,s,OR),pipe(e.r,e.lip,s,s+e.seat,OR),pipe(e.r,e.ri,s+e.seat,s+e.end,OR));if(no)g.traverse(m=>m.userData.nostl=1);return g};
  const sG=D.shoulder.G,sK=D.shoulder.K,k=D.kcup,r=D.gring;
  parts.EC=root(cell(G,sG),cell(K,sK,1));parts.LG=root(unit(G,lens(D.gal,D.lensZ.G)));parts.LK=root(unit(K,lens(D.kep,D.lensZ.K)));
  parts.FE=root(unit(G,pipe(12.5,11,sG+r.from-1,sG+r.from,FOAM)),unit(K,pipe(12.5,11,sK+k.from-1,sK+k.from,FOAM)));
  parts.RG=root(unit(G,pipe(r.r,r.ri,sG+r.from,sG+e.end,RED)));
  parts.RK=root(unit(K,pipe(k.r,k.ri,sK+k.from,sK+e.end,RED),pipe(k.rb,k.ri,sK+e.end,sK+e.end+k.len,RED)));
  parts.SE=root(unit(G,...around(2,grub(r.r,sG+e.screw))),unit(K,...around(2,grub(k.r,sK+e.screw))));
  parts.XT=root(unit(K,pipe(D.plug.r,D.plug.ri,sG-D.plug.len,sG,TEAL),pipe(D.ext.r,D.ext.ri,sG,sG+D.ext.len,TEAL)));
  const s=D.stop,z1=sK-D.plug.len,z0=z1-s.len;parts.FS=root(unit(K,pipe(s.r,s.hole,z0,z0+2,DARK),pipe(s.r,s.ri,z0+2,z1,DARK)));
  // 받침대. 아래쪽은 위에서 본 모양을 한 층씩 쌓고, 위쪽은 홈이 있는 단면을 광축 방향으로 늘인다
  const q=D.cradle,zc=(D.sleeve.z[0]+D.sleeve.z[1])/2,w=q.w/2,l=q.len/2,WOOD=mat('#d9b47c',{roughness:.85}),hex=R=>{const h=new THREE.Path();for(let i=0;i<6;i++){const a=i/6*TAU;h[i?'lineTo':'moveTo'](Math.cos(a)*R,Math.sin(a)*R)}h.closePath();return h};
  const layer=(y1,y0,P,hole)=>{const p=shapeOf(P);if(hole)p.holes=[hole];const o=mesh(new THREE.ExtrudeGeometry(p,{depth:y1-y0,bevelEnabled:false,curveSegments:20}),WOOD,0,y1,zc);o.rotation.x=Math.PI/2;return o},bx=(a,b)=>[[-w,a],[w,a],[w,b],[-w,b]],R6=q.nut/Math.sqrt(3),in0=q.slotZ-q.slotW/2,in1=q.slotZ+q.slotW/2;
  const sad=[[-w,-q.groove],[w,-q.groove],[w,q.top]],a0=Math.asin(q.top/q.groove);for(let i=0;i<=40;i++){const a=a0-(Math.PI+2*a0)*i/40;sad.push([Math.cos(a)*q.groove,Math.sin(a)*q.groove])}sad.push([-w,q.top]);
  const top=slab(sad,q.len,WOOD);top.position.z=zc;
  parts.CR=root(layer(q.bottom+2,q.bottom,bx(-l,l),circleHole(0,0,q.bore)),layer(q.slot[0],q.bottom+2,bx(-l,l),hex(R6)),layer(q.slot[1],q.slot[0],bx(-in0,in0),hex(R6)),layer(q.slot[1],q.slot[0],bx(-l,-in1)),layer(q.slot[1],q.slot[0],bx(in1,l)),layer(-q.groove,q.slot[1],bx(-l,l),hex(R6)),top);
  const nut=slab(Array.from({length:6},(_,i)=>[Math.cos(i/6*TAU)*6.4,Math.sin(i/6*TAU)*6.4]),5.56,STEEL(),[[0,0,3.2]]);nut.rotation.x=Math.PI/2;nut.position.set(0,q.bottom+2+2.78,zc);parts.NT=root(nut);
  // 띠: 연결관의 위쪽을 지나 받침대의 옆면과 구멍을 한 바퀴 돈다
  const band=o=>{const W=w+.2+o,R=D.sleeve.r+.1+o,y0=q.top,d=Math.hypot(W,y0),a=Math.atan2(y0,W)+Math.acos(R/d),P=[[-W,q.slot[0]+.5-o+1.2],[W,q.slot[0]+.5-o+1.2],[W,y0]];for(let i=0;i<=30;i++){const t=a+(Math.PI-2*a)*i/30;P.push([Math.cos(t)*R,Math.sin(t)*R])}P.push([-W,y0]);return P};
  const strap=z=>{const p=shapeOf(band(1.2)),h=new THREE.Path();band(0).reverse().forEach(([x,y],i)=>h[i?'lineTo':'moveTo'](x,y));p.holes=[h];const g=new THREE.ExtrudeGeometry(p,{depth:10,bevelEnabled:false});g.translate(0,0,-5);return mesh(g,mat('#17160f',{roughness:.95}),0,0,zc+z)};parts.VS=root(strap(-q.slotZ),strap(q.slotZ));
  // 조리개 캡. 가운데(길이의 절반)를 원점으로 만든다
  const m=D.cap,ch=(m.z[1]-m.z[0])/2,cz=(m.z[0]+m.z[1])/2,cap=(hole,col)=>{const g=group('',pipe(m.r,hole,-ch,-ch+m.t,col),pipe(m.r,m.ri,-ch+m.t,ch,col));return g},ck=cap(m.k,RED),cg=cap(m.g,'#1f7a86');parts.AK=root(ck);parts.AG=root(cg);
  // 책상, 소형 삼각대, 광선
  const extra=new THREE.Group(),stand=new THREE.Group(),x=zc-X0,GR='#5b584a';extra.add(block(720,10,280,mat('#8c6a42',{roughness:.9}),0,TABLE-5,30),stand);stand.add(rod(22,6,GR,x,q.bottom-3,0,'y'),rod(9,20,GR,x,q.bottom-16,0,'y'));
  for(let i=0;i<3;i++){const a=i/3*TAU+.5,o=link3(3.5,mat(GR));setLink(o,[x+Math.cos(a)*7,q.bottom-22,Math.sin(a)*7],[x+Math.cos(a)*62,TABLE+3,Math.sin(a)*62]);stand.add(o)}
  const rays=new THREE.Group(),lines=[];let lit=false;for(let i=0;i<15;i++){const o=link3(.55,mat('#ff9d00',{emissive:'#ff9d00',emissiveIntensity:.5}));o.castShadow=o.receiveShadow=false;lines.push(o);rays.add(o)}extra.add(rays);
  // 부품을 분해하거나 숨기면 광선과 삼각대를 지운다
  const up=rays.updateMatrixWorld;rays.updateMatrixWorld=function(v){const h=['OL','EC','DT'].map(n=>parts[n].parent);const at=p=>p&&p.visible&&p.position.length()<.5;rays.visible=lit&&h.every(at);stand.visible=at(parts.CR.parent);up.call(this,v)};
  // 꺾은선을 따라 0(장착)에서 1(책상)까지 옮긴다
  const along=(P,t)=>{const v=t*(P.length-1),i=Math.min(P.length-2,Math.floor(v)),u=v-i;return P[i].map((a,j)=>a+(P[i+1][j]-a)*u)},ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const FX=-115,yU=TABLE+e.r,pathK=z=>[[0,0,z],[0,0,z+50],[FX,0,z+50],[FX,yU,-250]],pathG=z=>[[0,0,z],[0,0,z+50],[FX,0,z+50],[FX,yU,60]],pathC=z=>[[0,0,cz],[0,0,cz-30],[FX,0,cz-30],[FX,TABLE+ch,z]];
  return{parts,params:{},floor:TABLE-10,extra,pose(time){
    // 20초 주기: 케플러 초점 조절, 갈릴레이로 교체, 초점 조절, 케플러로 교체
    const T=time%20,bump=(a,b)=>T>a&&T<b?Math.sin((T-a)/(b-a)*Math.PI)**2*42:0,z=bump(1,4.5)+bump(10.5,14),k1=ease((T-5)/2.4)-ease((T-17.2)/2.4),g1=1-ease((T-7.2)/2.4)+ease((T-15)/2.4);
    draw.position.z=z;K.forEach(o=>o.position.set(...along(pathK(z),k1)));G.forEach(o=>o.position.set(...along(pathG(z),g1)));
    ck.position.set(...along(pathC(70),k1));ck.rotation.x=-Math.PI/2*ease(k1*3-2);cg.position.set(...along(pathC(-5),g1));cg.rotation.x=-Math.PI/2*ease(g1*3-2);
    const isK=k1<.001,isG=g1<.001;lit=time>0&&(isK||isG);if(!lit)return;
    const L=isK?D.kep:D.gal,ze=(isK?D.lensZ.K:D.lensZ.G)+z,h=isK?m.k:m.g,zEnd=ze+(isK?62:40);
    for(let i=0;i<5;i++){let y=h*.94*(i-2)/2,a=pThin(y,0,D.obj.f),b=pMove(...a,ze),c=pThin(...b,L.f),d=pMove(...c,zEnd-ze);[[-95,y,0,y],[0,y,ze,b[0]],[ze,b[0],zEnd,d[0]]].forEach(([p,u,r,v],j)=>setLink(lines[i*3+j],[p-X0,u,0],[r-X0,v,0]))}}};
}
