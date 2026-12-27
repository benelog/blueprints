// 기계 제품의 3D 공용 코드. 단위는 mm, y가 위쪽, z가 앞쪽이다. viewer3d.js의 기본 도형(mat, mesh, block, rod, plate, tube, group)을 함께 쓴다.
// 제품은 PARTS(부품), STEPS(조립 단계), build()를 준비한다.
//   PARTS: {ref,n,s,d,t,g,ex:[분해 방향 mm],how:'실습에서 보여 줄 조립 방법',stl:1}
//   STEPS: {name,add:[ref,...],check:{q,a:[보기],ok:정답 번호,why}}
//   build(): {parts:{ref:Object3D},pose(q,params),floor,extra} 부품은 조립된 자리에 놓는다. pose는 구동 변수 q(라디안이나 초)로 움직임을 만든다.
const TAU=Math.PI*2;

// ── 기계요소 ──
const inv=a=>Math.tan(a)-a;
// 인벌류트 기어의 윤곽점. 회전각이 0이면 이 하나의 중심이 +x를 향한다
function gearPoints(m,z,{pa=20,backlash=.12}={}){
  const a0=pa*Math.PI/180,rp=m*z/2,rb=rp*Math.cos(a0),ra=rp+m,rf=rp-1.25*m,r0=Math.max(rb,rf),half=Math.PI/(2*z)-backlash/(2*rp)+inv(a0),P=[];
  const psi=r=>half-inv(Math.acos(Math.min(1,rb/r)));
  for(let i=0;i<z;i++){const c=i/z*TAU,at=(r,a)=>P.push([r*Math.cos(c+a),r*Math.sin(c+a)]);
    if(rf<rb)at(rf,-psi(r0));for(let k=0;k<=5;k++){const r=r0+(ra-r0)*k/5;at(r,-psi(r))}for(let k=5;k>=0;k--){const r=r0+(ra-r0)*k/5;at(r,psi(r))}if(rf<rb)at(rf,psi(r0))}
  return P;
}
// 기어 1(잇수 z1, 회전각 a1)과 중심선 각도 th로 맞물린 기어 2의 회전각
const meshAngle=(z1,z2,th,a1)=>th+Math.PI-Math.PI/z2+(th-a1)*z1/z2;
const shapeOf=P=>{const s=new THREE.Shape();P.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s};
// 윤곽점으로 두께 w인 판을 만든다. 두께의 가운데가 z=0. holes는 [[x,y,r],...]
const slab=(P,w,m,holes=[])=>{const s=shapeOf(P);s.holes=holes.map(([x,y,r])=>circleHole(x,y,r));const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:24});g.translate(0,0,-w/2);return mesh(g,m)};
// 속이 빈 원통. 두께의 가운데가 z=0
const ring3=(r,ri,w,m,x=0,y=0,z=0)=>{const s=new THREE.Shape();s.absarc(0,0,r,0,TAU);if(ri)s.holes=[circleHole(0,0,ri)];const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:40});g.translate(0,0,-w/2);return mesh(g,m,x,y,z)};
// 축은 z. lighten은 무게를 줄이는 구멍 수, hub는 +z로 나온 허브의 길이
function gear3({m,z,w,bore,hub=0,hubR=bore/2+4,color='#e9a21b',lighten=0}){
  const rp=m*z/2,h=[[0,0,bore/2]];if(lighten){const r=(rp-1.25*m-2+hubR)/2,q=Math.min((rp-1.25*m-hubR)/2-2.5,r*Math.sin(Math.PI/lighten)-1.5);for(let i=0;i<lighten;i++){const a=(i+.5)/lighten*TAU;h.push([r*Math.cos(a),r*Math.sin(a),q])}}
  const g=group('',slab(gearPoints(m,z),w,color,h));if(hub)g.add(ring3(hubR,bore/2,hub,color,0,0,w/2+hub/2));return g;
}
// 톱니바퀴(래칫). dir=1이면 반시계 방향 회전을 허용한다
const ratchetPoints=(r,z,depth,dir=1)=>{const P=[];for(let i=0;i<z;i++)for(const[a,q]of[[0,r],[.04,r-depth]])P.push([i+a,q]);return P.sort((a,b)=>a[0]-b[0]).map(([u,q])=>{const a=dir*-u/z*TAU;return[q*Math.cos(a),q*Math.sin(a)]})};
const STEEL=()=>mat('#c3c6c8',METAL),BRASS=()=>mat('#d9b64a',METAL);
const bolt3=(d,l,x=0,y=0,z=0)=>{const g=group('',rod(d/2,l,STEEL(),0,0,-l/2),rod(d*.9,d*.7,STEEL(),0,0,d*.35,'z',d*.9,6));g.position.set(x,y,z);return g}; // 머리가 +z, 나사가 -z
const nut3=(d,x=0,y=0,z=0)=>{const n=ring3(d*.92,d/2,d*.8,STEEL(),x,y,z);n.geometry.dispose();const s=new THREE.Shape();for(let i=0;i<6;i++){const a=i/6*TAU;s[i?'lineTo':'moveTo'](Math.cos(a)*d*.92,Math.sin(a)*d*.92)}s.holes=[circleHole(0,0,d/2)];n.geometry=new THREE.ExtrudeGeometry(s,{depth:d*.8,bevelEnabled:false});n.geometry.translate(0,0,-d*.4);return n};
const bearing3=(d,D,w)=>{const g=group('',ring3(D/2,D/2-(D-d)*.14,w,STEEL()),ring3(d/2+(D-d)*.14,d/2,w,STEEL()),ring3(D/2-(D-d)*.14,d/2+(D-d)*.14,w*.7,'#3a3930'));return g};
const collar3=(d,x=0,y=0,z=0)=>ring3(d/2+4,d/2,6,STEEL(),x,y,z);
// 축은 y, 아래 끝이 y=0
const spring3=(r,h,turns,wire=.8,m=STEEL())=>{const n=turns*14,p=[];for(let i=0;i<=n;i++){const a=i/14*TAU;p.push(V3(Math.cos(a)*r,h*i/n,Math.sin(a)*r))}return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),n*2,wire,7),m)};
// 두 점을 잇는 막대. 링크, 끈처럼 움직이는 부품은 setLink로 매번 다시 놓는다
const link3=(r,m)=>{const o=mesh(new THREE.CylinderGeometry(r,r,1,16),m);return o};
const setLink=(o,a,b)=>{const A=V3(...a),B=V3(...b),d=B.clone().sub(A);o.position.copy(A).addScaledVector(d,.5);o.scale.set(1,Math.max(.01,d.length()),1);o.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize())};

// ── 화면 준비 ──
function lights3(S,r){
  S.add(new THREE.HemisphereLight('#ffffff','#8b8778',.75));const k=r/200,sun=new THREE.DirectionalLight('#fff',.95);sun.position.set(-160*k,300*k,300*k);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.3*k;
  Object.assign(sun.shadow.camera,{left:-r*1.6,right:r*1.6,top:r*1.6,bottom:-r*1.6,near:1,far:r*6});S.add(sun);const f=new THREE.DirectionalLight('#dfe8ff',.35);f.position.set(250*k,60*k,200*k);S.add(f);return sun}
const sphereOf=l=>{const b=new THREE.Box3();l.forEach(o=>b.expandByObject(o));return b.getBoundingSphere(new THREE.Sphere())};
// 부품들이 화면에 꽉 차는 카메라 위치. 부품마다 경계 상자의 꼭짓점을 화면에 투영해 거리를 정한다
const fitCam=(cam,list,dir,zoom=1)=>{const c=sphereOf(list).center,d=V3(...dir).normalize(),r=V3(0,1,0).cross(d).normalize(),u=d.clone().cross(r),tv=Math.tan(cam.fov*Math.PI/360)*.88,th=tv*cam.aspect;let D=1;
  for(const o of list){const b=new THREE.Box3().expandByObject(o);if(b.isEmpty())continue;for(let i=0;i<8;i++){const p=V3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).sub(c),z=p.dot(d);D=Math.max(D,z+Math.abs(p.dot(r))/th,z+Math.abs(p.dot(u))/tv)}}
  return c.add(d.multiplyScalar(D/zoom))};
function mechScene(parts,build){
  const S=new THREE.Scene(),M=build(),H={};
  for(const p of parts){const o=M.parts[p.ref];if(!o)continue;const h=new THREE.Group();h.userData.ref=p.ref;h.userData.ex=V3(...(p.ex||[0,0,0]));h.add(o);S.add(h);H[p.ref]=h}
  for(const k in M.parts)if(!H[k])throw Error('PARTS에 없는 부품 '+k);
  if(M.extra)S.add(M.extra);M.pose?.(0,M.params||{});S.updateMatrixWorld(true);
  return{S,M,H,all:sphereOf(Object.values(H))};
}
function mechRenderer(el,parts,build){
  if(!window.THREE)return null;let R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{return null}
  R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(2,devicePixelRatio));el.append(R.domElement);
  const X=mechScene(parts,build),r=X.all.radius,cam=new THREE.PerspectiveCamera(32,1,r*.05,r*30),ctl=new THREE.OrbitControls(cam,R.domElement);
  ctl.enableZoom=false;ctl.enablePan=false;ctl.maxPolarAngle=Math.PI*.62;R.domElement.style.touchAction='pan-y';
  const sun=lights3(X.S,r);sun.target.position.copy(X.all.center);sun.position.add(X.all.center);X.S.add(sun.target);
  const floor=mesh(new THREE.PlaneGeometry(r*20,r*20),new THREE.ShadowMaterial({opacity:.22}),0,X.M.floor??new THREE.Box3().expandByObject(X.S).min.y,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;floor.userData.floor=1;X.S.add(floor);
  const ray=new THREE.Raycaster();
  const hit=(e,list)=>{const b=R.domElement.getBoundingClientRect();cam.updateMatrixWorld();X.S.updateMatrixWorld(true);ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);
    for(const h of ray.intersectObjects(list,true)){let vis=true,n=null;for(let k=h.object;k;k=k.parent){vis&&=k.visible;if(!n&&k.userData.ref)n=k}if(vis&&!h.object.userData.floor)return n?.userData.ref||null}return null};
  const onTap=f=>{let d;R.domElement.addEventListener('pointerdown',e=>d=[e.clientX,e.clientY]);R.domElement.addEventListener('pointerup',e=>{if(d&&Math.hypot(e.clientX-d[0],e.clientY-d[1])<=6)f(e)})};
  return{...X,R,cam,ctl,hit,onTap};
}
const calm3=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const NO3D='<p style="padding:24px">이 브라우저에서는 3D(WebGL)를 표시할 수 없습니다. 부품 도면과 조립도를 이용하세요.</p>';

// ── 제품 페이지의 3D 보기 ── dir는 카메라 방향, rate는 1초에 q가 늘어나는 양
function mechView(el,{parts,steps,build,dir=[-.55,.35,1],pick=()=>{},rate=1.5,zoom=1}){
  const X=mechRenderer(el,parts,build);if(!X){el.innerHTML=NO3D;return{set(){}}}
  const{S,M,H,R,cam,ctl}=X,stepOf={};steps.forEach((s,i)=>s.add.forEach(r=>stepOf[r]??=i));
  let q=0,ex=0,upto=steps.length-1,on=false,seen=true,queued=false,cur='',last=0;const params={...M.params};
  const tags=parts.filter(p=>H[p.ref]).map(p=>{const e=document.createElement('span');e.className='tag';e.textContent=p.n;el.append(e);return{ref:p.ref,e}});
  const bar=document.createElement('div');bar.className='v3bar';
  bar.innerHTML=`<button data-a="run" aria-pressed="false">작동 시작</button><button data-a="done">완성 모습</button><button data-a="ex">분해 모습</button><button data-z=".85" aria-label="확대">＋</button><button data-z="1.18" aria-label="축소">－</button><label>분해 정도<input type="range" data-r="ex" min="0" max="1" step=".01" value="0"></label><label>조립 단계<input type="range" data-r="st" min="1" max="${steps.length}" value="${steps.length}"><output></output></label><label style="flex:0 0 auto"><input type="checkbox">이름표</label>`;
  el.after(bar);const B=s=>bar.querySelector(s),box=B('[type=checkbox]'),run=B('[data-a=run]');if(!M.pose)run.hidden=true;
  const place=()=>{for(const r in H){H[r].position.copy(H[r].userData.ex).multiplyScalar(ex);H[r].visible=(stepOf[r]??0)<=upto}
    B('output').textContent=upto===steps.length-1&&ex===0?'전체':`${upto+1}. ${steps[upto].name}`;B('[data-r=ex]').value=ex;B('[data-r=st]').value=upto+1};
  // 첫 프레임의 시각 n이 단추를 누른 시각보다 앞설 수 있으므로 음수를 막는다
  const frame=n=>{queued=false;if(on&&seen){q+=Math.max(0,Math.min(.05,(n-last)/1000))*rate;M.pose(q,params);draw()}last=n;R.render(S,cam);
    const W=el.clientWidth,h=el.clientHeight,b=[];for(const t of tags){const v=H[t.ref].visible&&(box.checked||t.ref===cur);t.e.style.display=v?'':'none';if(!v)continue;t.e.classList.toggle('on',t.ref===cur);
      const p=new THREE.Box3().expandByObject(H[t.ref]).getCenter(V3()).project(cam),w=t.e.offsetWidth;let x=Math.max(2,Math.min(W-w-2,(p.x+1)/2*W-w/2)),y=(1-p.y)/2*h-11;const y0=Math.max(2,Math.min(h-26,y)),hit=y=>b.some(c=>x<c[0]+c[2]+2&&x+w+2>c[0]&&Math.abs(y-c[1])<23);y=y0;for(let i=1;i<100&&hit(y);i++){const u=y0+(i%2?1:-1)*Math.ceil(i/2)*8;if(u>=2&&u<=h-26)y=u}b.push([x,y,w]);t.e.style.transform=`translate(${x}px,${y}px)`}};
  const draw=()=>{if(!queued){queued=true;requestAnimationFrame(frame)}};
  const setRun=v=>{on=v&&!!M.pose;run.setAttribute('aria-pressed',on);run.textContent=on?'작동 정지':'작동 시작';last=performance.now();draw()};
  const goEx=v=>{const a=ex,t=performance.now(),sp0=ctl.target.clone(),pos0=cam.position.clone();if(v)setRun(false);
    for(const r in H)H[r].position.copy(H[r].userData.ex).multiplyScalar(v);S.updateMatrixWorld(true);const s=sphereOf(Object.values(H)),d=cam.position.clone().sub(ctl.target).normalize().toArray(),to=fitCam(cam,Object.values(H),d,zoom);
    const f=n=>{const u=calm3()?1:Math.min(1,(n-t)/700),k=u*u*(3-2*u);ex=a+(v-a)*k;ctl.target.lerpVectors(sp0,s.center,k);cam.position.lerpVectors(pos0,to,k);place();ctl.update();draw();if(u<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(b.dataset.z){cam.position.sub(ctl.target).multiplyScalar(+b.dataset.z).add(ctl.target);ctl.update();draw()}
    else if(a==='run'){if(!on&&(ex>0||upto<steps.length-1)){upto=steps.length-1;goEx(0)}setRun(!on)}else{upto=steps.length-1;goEx(a==='ex'?1:0)}};
  bar.oninput=e=>{const r=e.target.dataset.r;if(r==='ex'){ex=+e.target.value;setRun(false)}if(r==='st'){upto=e.target.value-1;setRun(false)}place();draw()};
  ctl.addEventListener('change',draw);X.onTap(e=>{const r=X.hit(e,S.children);if(r)pick(r)});addEventListener('pickpart',e=>{cur=e.detail;draw()});
  new IntersectionObserver(l=>{seen=l[0].isIntersecting;last=performance.now();if(seen)draw()}).observe(el);
  let first=true;new ResizeObserver(()=>{const W=el.clientWidth,h=el.clientHeight;if(!W)return;R.setSize(W,h);cam.aspect=W/h;cam.updateProjectionMatrix();if(first){first=false;ctl.target.copy(X.all.center);cam.position.copy(fitCam(cam,Object.values(H),dir,zoom));ctl.update()}draw()}).observe(el);
  place();return{set(p,run){Object.assign(params,p);M.pose?.(q,params);if(run!==undefined)setRun(run);draw()}};
}

// ── 부품 사진, 조립 단계 그림, STL ──
function mechStudio(parts,build){
  if(!window.THREE)return null;let R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch{return null}
  R.outputEncoding=THREE.sRGBEncoding;const X=mechScene(parts,build),{S,H,M}=X;lights3(S,X.all.radius).castShadow=false;if(M.extra)M.extra.visible=false;
  const cam=new THREE.PerspectiveCamera(28,1,1,1e5),ghost=new THREE.MeshStandardMaterial({color:'#9aa0a6',transparent:true,opacity:.28,depthWrite:false});
  const line=new THREE.Group();S.add(line);
  const shot=(cv,dir,zoom,list)=>{const w=cv.width,h=cv.height;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();S.updateMatrixWorld(true);const s=sphereOf(list);cam.position.copy(fitCam(cam,list,dir,zoom));cam.near=s.radius*.05;cam.far=s.radius*40;cam.updateProjectionMatrix();cam.lookAt(s.center);R.render(S,cam);const c=cv.getContext('2d');c.clearRect(0,0,w,h);c.drawImage(R.domElement,0,0)};
  const only=r=>{for(const k in H){H[k].visible=k===r;H[k].position.set(0,0,0)}};
  const pic=(cv,r,a=-.5,b=.42)=>{if(!H[r])return;only(r);shot(cv,[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],1,[H[r]])};
  // 앞 단계 부품은 반투명하게, 이번 부품은 끼우는 방향으로 조금 띄워 그린다
  const step=(cv,steps,i,dir,zoom=1,lift=.55)=>{const old=new Set(steps.slice(0,i).flatMap(s=>s.add)),now=new Set(steps[i].add),swap=[];line.clear();
    for(const k in H){const h=H[k];h.visible=old.has(k)||now.has(k);h.position.set(0,0,0);if(old.has(k)&&!now.has(k))h.traverse(o=>{if(o.isMesh){swap.push([o,o.material]);o.material=ghost}});
      if(now.has(k)&&old.size){S.updateMatrixWorld(true);const c=new THREE.Box3().expandByObject(h).getCenter(V3());h.position.copy(h.userData.ex).multiplyScalar(lift);if(h.position.length()>4){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([c,c.clone().add(h.position)]),new THREE.LineBasicMaterial({color:'#e0241c',depthTest:false}));l.renderOrder=9;line.add(l)}}}
    shot(cv,dir,zoom,Object.values(H).filter(h=>h.visible));swap.forEach(([o,m])=>o.material=m);line.clear()};
  const stl=r=>{only(r);const T=[],root=build().parts[r];root.updateMatrixWorld(true);const iv=root.matrixWorld.clone().invert();
    root.traverse(o=>{if(!o.isMesh||o.userData.nostl||o.geometry.type==='PlaneGeometry')return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=g.attributes.position,m=iv.clone().multiply(o.matrixWorld);for(let i=0;i<p.count;i+=3)T.push([0,1,2].map(k=>V3().fromBufferAttribute(p,i+k).applyMatrix4(m)))});
    const b=new DataView(new ArrayBuffer(84+T.length*50));b.setUint32(80,T.length,true);T.forEach((t,i)=>{const n=t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0])).normalize();[n,...t].forEach((v,k)=>['x','y','z'].forEach((c,j)=>b.setFloat32(84+i*50+k*12+j*4,v[c],true)))});return new Blob([b],{type:'model/stl'})};
  return{pic,step,stl};
}
// 페이지의 [data-pic] 캔버스, [data-mstep] 그림, STL 단추를 채운다. drawParts 다음에 부른다
function mechFigures(id,parts,steps,build,dir=[-.55,.35,1]){
  const T=mechStudio(parts,build);if(!T)return;const P=byRef(parts);
  const io=new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.draw()}),{rootMargin:'400px'});
  document.querySelectorAll('canvas[data-pic]').forEach(c=>{let a=-.5,b=.42,d;c.draw=()=>T.pic(c,c.dataset.pic,a,b);io.observe(c);
    c.onpointerdown=e=>{d=[e.clientX,e.clientY,a,b];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!d)return;a=d[2]-(e.clientX-d[0])*.015;b=Math.max(-1.4,Math.min(1.4,d[3]+(e.clientY-d[1])*.015));c.draw()};c.onpointerup=c.onpointercancel=()=>d=null;
    c.onkeydown=e=>{const k={ArrowLeft:-.2,ArrowRight:.2}[e.key];if(k){a+=k;c.draw();e.preventDefault()}}});
  document.querySelectorAll('[data-mstep]').forEach(f=>{const i=+f.dataset.mstep,s=steps[i],cv=document.createElement('canvas');f.className='stepfig';cv.width=960;cv.height=600;cv.className='shot';cv.setAttribute('role','img');cv.setAttribute('aria-label',`${s.name} 단계에서 끼울 부품의 위치`);
    f.append(cv);f.insertAdjacentHTML('beforeend',`<figcaption><strong>끼우는 순서</strong><ol>${s.add.map(r=>`<li><b>${P[r].n}</b>${P[r].q>1?` ${P[r].q}개`:''}</li>`).join('')}</ol><p class="note">색이 있는 부품을 빨간 선 방향으로 끼웁니다. 흐린 부품은 앞 단계에서 조립한 것입니다.</p></figcaption>`);cv.draw=()=>T.step(cv,steps,i,s.dir||dir,s.zoom||1);io.observe(cv)});
  parts.filter(p=>p.stl).forEach(p=>{const e=document.querySelector(`.part[data-part="${p.ref}"]>div:last-child`);if(!e)return;const b=document.createElement('button');b.className='stl';b.textContent='STL 내려받기';b.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(T.stl(p.ref));a.download=`${id}-${p.ref}.stl`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};e.append(b)});
}
// 도면, 3D, 부품 목록에서 고른 부품을 함께 표시한다
function mechPick(parts,first){
  const P=byRef(parts),pick=r=>{document.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));document.querySelectorAll(`[data-ref="${r}"],[data-part="${r}"]`).forEach(e=>e.classList.add('on'));markPicked();const p=P[r];if(!p)return;document.querySelectorAll('.pickbox').forEach(e=>e.innerHTML=`<h3>${r} ${p.n}, ${p.s}</h3><p>${p.d}</p>`);dispatchEvent(new CustomEvent('pickpart',{detail:r}))};
  document.querySelectorAll('.sheet svg,.asm svg').forEach(s=>{const f=e=>{const g=e.target.closest('[data-ref]');if(g){e.preventDefault();pick(g.dataset.ref)}};s.addEventListener('click',f);s.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')f(e)})});
  if(first)pick(first);return pick;
}
