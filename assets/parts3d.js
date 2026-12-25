// 부품 하나씩의 3D 그림. 렌더러 하나로 모든 그림을 그려 캔버스에 옮긴다.
function partStudio(PARTS,LAYOUT,build){
  const P=Object.fromEntries(PARTS.map(p=>[p.ref,p]));
  let R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{return null}
  R.outputEncoding=THREE.sRGBEncoding;R.setSize(256,208,false);
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,256/208,1,3000);
  S.add(new THREE.HemisphereLight('#fff','#8b8778',.85));const sun=new THREE.DirectionalLight('#fff',1);sun.position.set(-2,4,3);S.add(sun);
  // 상자 모형을 한 번 만들어 바깥 부품(스피커, 배터리 등)을 꺼내 쓴다
  const bench=new THREE.Scene(),M=build(bench);M.open(0);bench.updateMatrixWorld(true);
  const fromCase=ref=>{const g=new THREE.Group();const walk=o=>{if(o.userData.ref===ref){const c=o.clone();o.matrixWorld.decompose(c.position,c.quaternion,c.scale);g.add(c)}else o.children.forEach(walk)};bench.children.forEach(walk);return g};
  const center=g=>{g.updateMatrixWorld(true);const c=new THREE.Box3().setFromObject(g).getCenter(V3()),o=new THREE.Group();g.position.sub(c);o.add(g);return o};
  const raw=key=>{ // 부품 번호 또는 'wire:#색'
    if(key.startsWith('wire'))return[comp3d({k:'wire',p:['a10','a16'],c:key.slice(5)||'#1f6fd1'},P),1];
    if(key==='공통'){const g=group('',boardBase());for(const c of[['a4','a9','#d3271f'],['c14','h14','#1f6fd1'],['b20','b27','#2e9e5b']])g.add(comp3d({k:'wire',p:[c[0],c[1]],c:c[2]},P));return[g,1]}
    const c=LAYOUT.find(c=>c.ref===key&&c.k!=='ext'&&c.k!=='direct');
    return c?[comp3d(c,P),1]:[fromCase(key),0]};
  // 전해 커패시터는 흰 줄(−)이 보이는 쪽을 앞으로 돌린다
  const face=key=>{const c=LAYOUT.find(c=>c.ref===key&&c.k==='elec');if(!c)return -.55;const a=holeAt(c.p['+']),b=holeAt(c.p['-']);return -Math.atan2(b.x-a.x,-(b.y-a.y))-.35};
  const cache={};
  const model=key=>cache[key]??=(()=>{const[g,flat]=raw(key),a=center(g),o=new THREE.Group();if(flat)a.rotation.x=-Math.PI/2;o.add(a);o.updateMatrixWorld(true);o.userData.r=new THREE.Box3().setFromObject(o).getSize(V3()).length()/2;return o})();
  const shot=(cv,key,ang=face(key))=>{const m=model(key),d=m.userData.r/Math.sin(13*Math.PI/180)*.92;m.rotation.y=ang;S.add(m);cam.position.set(0,d*.5,d*.87);cam.lookAt(0,0,0);R.render(S,cam);S.remove(m);const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.drawImage(R.domElement,0,0,cv.width,cv.height)};
  return{model,shot,face,fromCase,center,M};
}

// data-pic이 붙은 캔버스를 모두 채운다. 마우스를 올리면 돌고, 끌면 원하는 만큼 돌린다.
function partPictures(studio,root=document){
  const all=root.querySelectorAll('[data-pic]');if(!studio){all.forEach(c=>c.style.visibility='hidden');return}
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  all.forEach(c=>{const key=c.dataset.pic;let a=studio.face(key),on=0,x=null;const draw=()=>studio.shot(c,key,a);draw();
    const spin=()=>{if(!on||!c.isConnected)return;if(x===null){a+=.02;draw()}requestAnimationFrame(spin)},go=()=>{if(!on&&!calm){on=1;spin()}},stop=()=>{on=0;x=null};
    c.addEventListener('pointerenter',go);c.addEventListener('pointerleave',stop);c.addEventListener('focus',go);c.addEventListener('blur',stop);
    c.addEventListener('pointerdown',e=>{x=e.clientX});c.addEventListener('pointerup',()=>{x=null});
    c.addEventListener('pointermove',e=>{if(x!==null){a+=(e.clientX-x)*.02;x=e.clientX;draw()}});
    c.addEventListener('keydown',e=>{const d={ArrowLeft:-.2,ArrowRight:.2}[e.key];if(d){e.preventDefault();a+=d;draw()}})});
}
