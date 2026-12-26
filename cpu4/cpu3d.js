// 4비트 CPU의 3D 모형. 단위 mm, y가 위쪽이다. 부품의 자리와 크기는 board.js의 값을 쓴다.
// 기판의 (x, y)는 3D의 (x−100, 높이, y−66)이다. 뒷면이 지지대의 높이 10mm에 있다.
const BZ=10,TOP=BZ+BOARD.t,X3=x=>x-BOARD.w/2,Z3=y=>y-BOARD.h/2;
// 재질이 같은 도형을 하나로 합쳐 그리는 횟수를 줄인다
function fuse(ref,list){
  const by=new Map,out=new THREE.Group();out.userData.ref=ref;const all=new THREE.Group();all.add(...list);all.updateMatrixWorld(true);
  all.traverse(o=>{if(!o.isMesh)return;if(o.userData.keep||o.material.map){return}const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);const a=by.get(o.material)||by.set(o.material,[[],[]]).get(o.material);a[0].push(g.attributes.position.array);a[1].push(g.attributes.normal.array)});
  const keep=[];all.traverse(o=>{if(o.isMesh&&(o.userData.keep||o.material.map))keep.push(o)});
  for(const[m,[p,n]]of by){const cat=l=>{const r=new Float32Array(l.reduce((s,a)=>s+a.length,0));let i=0;for(const a of l){r.set(a,i);i+=a.length}return r},g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(cat(p),3));g.setAttribute('normal',new THREE.BufferAttribute(cat(n),3));out.add(mesh(g,m))}
  for(const o of keep){o.updateWorldMatrix(true,false);const c=o.clone();o.matrixWorld.decompose(c.position,c.quaternion,c.scale);out.add(c);o.userData.copy=c}
  return out;
}
const LEAD=()=>mat('#c9cacb',METAL);
// 글자가 위를 향한 판
const lay=(t,w,h,x,y,z,o)=>{const l=label3(t,w,h,o);l.rotation.x=-Math.PI/2;l.position.set(x,y,z);l.castShadow=false;return l};
function part3(ref,leds,rom){
  const f=footOf(ref),x=X3(f.x),z=Z3(f.y),y=TOP,L=[],pin=(px,pz,h=1)=>L.push(rod(.28,h+BOARD.t+1.5,LEAD(),x+px,y+h-(h+BOARD.t+1.5)/2,z+pz,'y',.28,8)),pins=h=>f.pads.forEach(p=>pin(p[1],p[2],h)),b=f.body;
  const box=(h,m,y0=0,s=0)=>L.push(block(b[2]-s,h,b[3]-s,m,x+b[0]+b[2]/2,y+y0+h/2,z+b[1]+b[3]/2));
  if(f.k==='diodeV'){L.push(rod(.9,3.9,mat('#c8622b',{transparent:true,opacity:.92}),x,y+1.1,z+1.5*P,'z',.9,14),rod(.93,.7,'#17160f',x,y+1.1,z+1.5*P-1.35,'z',.93,14),rod(.26,3*P,LEAD(),x,y+1.1,z+1.5*P,'z',.26,8));pins(1.2)}
  else if(f.k==='diodeH'){L.push(rod(1.3,5.1,'#1c1b16',x+2*P,y+1.5,z,'x',1.3,18),rod(1.33,.8,'#d9d7cc',x+2*P+1.9,y+1.5,z,'x',1.33,18),rod(.4,4*P,LEAD(),x+2*P,y+1.5,z,'x',.4,8));pins(1.6)}
  else if(f.k==='res'){const c=EACH.find(p=>p.ref===ref).b;L.push(rod(1.05,6.3,'#e3c48c',x+2*P,y+1.3,z,'x',1.05,16),rod(.28,4*P,LEAD(),x+2*P,y+1.3,z,'x',.28,8),...c.map((k,i)=>rod(1.1,.6,k,x+2*P+[-2.2,-1,.2,2.3][i],y+1.3,z,'x',1.1,16)));pins(1.4)}
  else if(f.k==='sip9'){box(5,'#1c1b16',.6);L.push(rod(.5,.1,'#e8e5d5',x,y+3,z+b[3]/2+.03,'z',.5,12));pins(.8)}
  else if(f.k==='led'){const col=EACH.find(p=>p.ref===ref).col,e=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:0,transparent:true,opacity:.92,roughness:.25}),q=[rod(1.5,3.6,e,x,y+3.3,z+P/2,'y',1.5,18),mesh(new THREE.SphereGeometry(1.5,18,12),e,x,y+5.1,z+P/2),rod(1.9,1,e,x,y+1.5,z+P/2,'y',1.9,18)];q.forEach(o=>o.userData.keep=1);L.push(...q);(leds[ref]={col,m:e});pins(1.2)}
  else if(f.k==='cap'||f.k==='capH'){const h=f.k==='capH';L.push(block(h?4.6:2.4,4.4,h?2.4:4.6,h?'#e0a11e':'#d9801c',x+b[0]+b[2]/2,y+3.6,z+b[1]+b[3]/2));pins(1.6)}
  else if(f.k==='elec'){L.push(rod(3.15,10.5,'#1550a8',x+P/2,y+5.8,z,'y',3.15,28),rod(2.8,.15,LEAD(),x+P/2,y+11.1,z,'y',2.8,28),block(.3,9.6,2.6,'#dfe8f5',x+P/2+3.05,y+5.8,z));pins(.6)}
  else if(f.k==='ptc'){L.push(block(7.4,9.4,3.1,'#e0b32e',x+P,y+6.6,z));pins(2)}
  else if(f.k==='term'){box(10,'#2f8f57');for(const d of[0,2*P])L.push(rod(1.9,.4,LEAD(),x+d,y+10.05,z-.3,'y',1.9,20),block(2.7,.2,.5,'#5c5d5e',x+d,y+10.3,z-.3),block(3.4,3.6,.3,'#17351f',x+d,y+3.4,z-4));pins(.5)}
  else if(f.k==='tact'){const cx=x+3.25,cz=z+2.25;L.push(block(6,3.5,6,'#22211a',cx,y+1.75,cz),block(6,.3,6,LEAD(),cx,y+3.6,cz),rod(1.75,2,ref==='SW2'?'#c8201c':'#f2efe2',cx,y+4.6,cz,'y',1.75,20));pins(.6)}
  else if(f.k==='slide'){L.push(block(8.6,3.6,3.8,LEAD(),x+P,y+1.9,z),block(1.6,3,1.6,'#22211a',x+P+1.1,y+5.1,z));pins(.4)}
  else if(f.k==='trim'){L.push(block(9.53,4.4,9.53,'#1f6fd1',x+P,y+2.6,z-.015),rod(2.2,.6,'#e9e6da',x+P,y+4.9,z,'y',2.2,24),block(3.1,.2,.7,'#4a483e',x+P,y+5.25,z));pins(.5)}
  else if(f.k==='dsw'){const n=f.n;box(4.4,'#b3201b',.4);L.push(block(b[2]-2.4,.1,3.6,'#5a0f0c',x+b[0]+b[2]/2,y+4.82,z+1.5*P));for(let i=0;i<n;i++){const on=ref[0]==='M'?rom[+ref.slice(1)]>>(7-i)&1:0;L.push(block(1.3,1,1.5,'#fffdf4',x+i*P,y+5.1,z+1.5*P+(on?-.9:.9)))}pins(.5)}
  return L;
}
// 소켓과 IC. 홈이 왼쪽이다
function socket3(ref){const f=footOf(ref),n=f.n/2,w=(n-1)*P+2.6,x=X3(f.x)+(n-1)*P/2,z=Z3(f.y)+1.5*P;
  return[block(w,3,2.6,'#24231c',x,TOP+2.1,z-1.5*P),block(w,3,2.6,'#24231c',x,TOP+2.1,z+1.5*P),block(1.6,2.2,3*P-2.6,'#24231c',x+w/2-.8,TOP+1.7,z),block(1.6,2.2,3*P-2.6,'#24231c',x-w/2+.8,TOP+1.7,z),...f.pads.flatMap(p=>[block(1,.1,1,mat('#d9b64a',METAL),X3(f.x)+p[1],TOP+3.62,Z3(f.y)+p[2]),rod(.28,BOARD.t+2,LEAD(),X3(f.x)+p[1],TOP-.6,Z3(f.y)+p[2],'y',.28,8)])]}
function ic3(ref){const f=footOf(ref),n=f.n/2,w=(n-1)*P+1.7,x=X3(f.x)+(n-1)*P/2,z=Z3(f.y)+1.5*P,y=TOP+4.1;
  return[block(w,3.3,6.35,'#1c1b16',x,y+1.65,z),rod(.9,.12,'#4a483e',x-w/2+.9,y+3.31,z,'y',.9,20),lay(`${ref} ${IC[ref]}`,Math.min(w-3,15),3.2,x+.8,y+3.34,z,{bg:'#1c1b16',fg:'#e4e0cc',size:24}),
    ...f.pads.flatMap(p=>[block(1.2,.3,.9,LEAD(),X3(f.x)+p[1],y+1.6,Z3(f.y)+p[2]*.94+(p[2]?0:.23)),block(1.2,2.4,.3,LEAD(),X3(f.x)+p[1],y+.5,Z3(f.y)+p[2])])]}
function board3(){
  const s=new THREE.Shape(),r=BOARD.r,w=BOARD.w/2,h=BOARD.h/2;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.absarc(w-r,-h+r,r,-Math.PI/2,0);s.lineTo(w,h-r);s.absarc(w-r,h-r,r,0,Math.PI/2);s.lineTo(-w+r,h);s.absarc(-w+r,h-r,r,Math.PI/2,Math.PI);s.lineTo(-w,-h+r);s.absarc(-w+r,-h+r,r,Math.PI,Math.PI*1.5);
  s.holes=BOARD.holes.map(([x,y])=>circleHole(x-w,h-y,BOARD.hole/2));const g=new THREE.ExtrudeGeometry(s,{depth:BOARD.t,bevelEnabled:false,curveSegments:12}),b=mesh(g,'#1b6b43',0,BZ,0);b.rotation.x=-Math.PI/2;
  // 윗면의 배선, 랜드, 글자를 그린 그림
  const face=label3('',BOARD.w,BOARD.h,{draw(c,W,H){c.fillStyle='#1b6b43';c.fillRect(0,0,W,H);const k=W/BOARD.w,line=(p,w,col)=>{c.lineWidth=w*k;c.strokeStyle=col;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x*k,y*k));c.stroke()},disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x*k,y*k,r*k,0,7);c.fill()};
    const T=TRACK_LIST(TRACKS)[0];for(const t of T)line([[t.s[0],t.s[1]],[t.s[2],t.s[3]]],t.w+.4,'#15573a');for(const t of T)line([[t.s[0],t.s[1]],[t.s[2],t.s[3]]],t.w,'#2f8f5d');
    for(const p of boardPads(NETS)){disc(p.x,p.y,p.d/2+.25,'#15573a');disc(p.x,p.y,p.d/2,'#dfc06a');disc(p.x,p.y,p.h/2,'#2a2415')}for(const[x,y]of BOARD.holes)disc(x,y,BOARD.hole/2,'#0d2c1c');for(const l of silk().lines)line(l,.2,'#f4f2e8')}});
  face.rotation.x=-Math.PI/2;face.position.y=TOP+.03;face.castShadow=false;return[b,face];
}
// one이면 같은 부품의 묶음에서 하나만 만든다. 부품 사진에 쓴다. 저항은 색 띠가 다르므로 R4와 R6을 따로 더한다
const ONES=[...ITEMS,{ref:'R4'},{ref:'R6'}];
function cpuBuild(one){
  const leds={},prog=PROGRAMS[0],parts={},rom=prog.rom;
  for(const it of ITEMS){
    if(it.ref==='PCB'){parts.PCB=group('PCB',...board3());continue}
    if(it.ref==='STAND'){parts.STAND=fuse('STAND',(one?BOARD.holes.slice(0,1):BOARD.holes).flatMap(([x,y])=>[rod(3,BZ,mat('#d9b64a',METAL),X3(x),BZ/2,Z3(y),'y',3,6),rod(2.8,1.8,LEAD(),X3(x),TOP+.9,Z3(y),'y',2.8,20),block(3.2,.3,.6,'#5c5d5e',X3(x),TOP+1.75,Z3(y))]));continue}
    if(it.ref==='USB'){const f=footOf('J1'),x=X3(f.x)+P,z=Z3(0)-26,y=BZ+4;parts.USB=fuse('USB',[block(18,1.6,14,'#1f3f7a',x,y,z),block(9,3.2,7.4,LEAD(),x,y+2.4,z-4.5),block(1.7,1.7,.1,mat('#d9b64a',METAL),x-P,y+1.6,z+5),
      tube([V3(x-P,y+1,z+5.6),V3(x-P,y+3.4,z+9),V3(X3(f.x),TOP+5,Z3(f.y)-14),V3(X3(f.x),TOP+3.4,Z3(f.y)-4)],.8,mat('#d3271f')),tube([V3(x+P,y+1,z+5.6),V3(x+P,y+3.4,z+9),V3(X3(f.x)+2*P,TOP+5,Z3(f.y)-14),V3(X3(f.x)+2*P,TOP+3.4,Z3(f.y)-4)],.8,mat('#22211a'))]);continue}
    parts[it.ref]=fuse(it.ref,(one?it.on.slice(0,1):it.on).flatMap(r=>/^K/.test(it.ref)?socket3(r):/^U/.test(it.ref)?ic3(r):part3(r,leds,rom)));
  }
  if(one)for(const r of['R4','R6'])parts[r]=fuse(r,part3(r,leds,rom));
  // LED에 예제 프로그램의 실행을 표시한다. q는 초이고 1초에 클록 두 번이다. 처음 1초는 리셋이다
  const S=[RESET],at=k=>{while(S.length<=k)S.push(stepCpu(S[S.length-1],rom,prog.input));return S[k]};
  const pose=q=>{const k=Math.floor(q*2),n=Math.max(0,k-1)%4000,s=at(n),on=(r,v)=>{const m=leds[r]?.m;if(!m)return;m.emissiveIntensity=v?1.25:0;m.color.set(leds[r].col).multiplyScalar(v?1:.42)};
    [s.a,s.b,s.out,s.pc].forEach((v,g)=>{for(let b=0;b<4;b++)on('LED'+(g*4+b+1),q>0&&v>>b&1)});on('LED17',s.c);on('LED18',q>0&&q*2%1<.5);on('LED19',q>0);for(let b=0;b<8;b++)on('LED'+(20+b),q>0&&rom[s.pc]>>b&1)};
  return{parts,pose,floor:0};
}
