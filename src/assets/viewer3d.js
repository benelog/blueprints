// 조립된 모습을 3D로 보여주는 공용 뷰어. 단위는 mm.
// 브레드보드 위 부품과 전선은 배선 데이터(LAYOUT)의 구멍 위치에 그대로 놓인다.
if(window.THREE)THREE.ColorManagement.legacyMode=false; // CSS 색을 그대로 쓴다
const V3=(...a)=>new THREE.Vector3(...a);
const ROW={'T+':21.84,'T-':19.3,a:13.97,b:11.43,c:8.89,d:6.35,e:3.81,f:-3.81,g:-6.35,h:-8.89,i:-11.43,j:-13.97,'B+':-19.3,'B-':-21.84};
const BCOLS=typeof BOARD_COLS==='undefined'?30:BOARD_COLS; // 브레드보드의 열 수. diagram.js의 boardCols 참고
const holeAt=h=>{const m=h.match(/^(T[+-]|B[+-]|[a-j])(\d+)$/);return V3((m[2]-(BCOLS+1)/2)*2.54,ROW[m[1]],0)};

const mats={};
const mat=(color,o={})=>mats[color+JSON.stringify(o)]??=new THREE.MeshStandardMaterial({color,roughness:.6,metalness:0,...o});
const METAL={metalness:.55,roughness:.35};
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,typeof m==='object'?m:mat(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
const block=(w,h,d,m,x,y,z)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
// 축 방향: 'z'는 앞을 향한 원통, 'x'는 가로, 'y'는 세로
const rod=(r,l,m,x,y,z,axis='z',r2=r,seg=36)=>{const o=mesh(new THREE.CylinderGeometry(r2,r,l,seg),m,x,y,z);if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=-Math.PI/2;return o};
const roundRect=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
const plate=(w,h,d,r,m,x=0,y=0,z=0,holes=[])=>{const s=roundRect(w,h,r);s.holes=holes;const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:14});return mesh(g,m,x,y,z)};
const circleHole=(x,y,r)=>{const p=new THREE.Path();p.absarc(x,y,r,0,Math.PI*2,true);return p};
const tube=(pts,r,m)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.max(10,pts.length*8),r,8),m);
const group=(ref,...c)=>{const g=new THREE.Group();if(ref)g.userData.ref=ref;g.add(...c);return g};
const label3=(text,w,h,{bg='#fff6d6',fg='#17160f',size=40,draw}={})=>{const c=document.createElement('canvas');c.width=w*12;c.height=h*12;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=x.strokeStyle=fg;x.font=`700 ${size}px sans-serif`;x.textAlign='center';x.textBaseline='middle';if(draw)draw(x,c.width,c.height);else x.fillText(text,c.width/2,c.height/2);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.8}))};

// 빈 브레드보드
function boardBase(){
  const BL=BCOLS*2.54+6.8,mid=(BCOLS+1)/2,top=label3('',BL,55,{draw(x,W,H){
    x.fillStyle='#f3f1e8';x.fillRect(0,0,W,H);const q=(X,Y)=>[W/2+X*12,H/2-Y*12];
    x.fillStyle='#d8d4c4';x.fillRect(0,H/2-16,W,32);
    for(const[y,c]of[[23.6,'#d3271f'],[17.6,'#1550a8'],[-17.6,'#d3271f'],[-23.6,'#1550a8']]){x.fillStyle=c;x.fillRect(20,q(0,y)[1]-2,W-40,4)}
    x.fillStyle='#4a483e';for(const y of Object.values(ROW))for(let i=1;i<=BCOLS;i++){const[a,b]=q((i-mid)*2.54,y);x.fillRect(a-5,b-5,10,10)}
    x.font='17px sans-serif';for(let i=1;i<=BCOLS;i+=i==1?4:5)x.fillText(i,q((i-mid)*2.54,0)[0],H/2);
    for(const k of 'abcdefghij')for(const X of[1.9-BL/2,BL/2-1.9])x.fillText(k,q(X,0)[0],q(0,ROW[k])[1]);
  }});
  top.castShadow=false;return group('공통',block(BL,55,8.5,'#eceadf',0,0,-4.3),top);
}

// 배선 데이터 한 줄을 부품 모형으로 바꾼다. 원점은 기판 가운데, z가 위쪽이다.
function comp3d(c,P){
  const leg=(a,b,z=2)=>tube([a.clone(),V3(a.x,a.y,z*.7),V3(a.x+(b.x-a.x)*.12,a.y+(b.y-a.y)*.12,z),V3(a.x+(b.x-a.x)*.88,a.y+(b.y-a.y)*.88,z),V3(b.x,b.y,z*.7),b.clone()],.28,mat('#b9babb',METAL));
    const q=(Array.isArray(c.p)?c.p:Object.values(c.p)).map(holeAt),a=q[0],b=q[1],m=b?a.clone().add(b).multiplyScalar(.5):a;let o;
    if(c.k==='wire'){const l=a.distanceTo(b),h=c.h||Math.min(12,2.5+l*.25);return group('공통',tube([a,V3(a.x,a.y,h*.6),V3(m.x,m.y,h),V3(b.x,b.y,h*.6),b],.65,mat(c.c)))}
    if(c.k==='res'){const body=group('',rod(1.05,6.4,'#e3c48c',0,0,0,'y'),rod(1.3,1.5,'#e3c48c',0,2.6,0,'y'),rod(1.3,1.5,'#e3c48c',0,-2.6,0,'y'),...P[c.ref].b.map((x,i)=>rod(i==0||i==3?1.36:1.12,.6,x,0,[2.6,1.1,-.3,-2.6][i],0,'y')));body.position.set(m.x,m.y,2);body.rotation.z=Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2;o=group(c.ref,leg(a,b),body)}
    if(c.k==='cap'){const d=rod(2.5,1.9,P[c.ref].col||'#d9801c',0,0,0,'y');const h=group('',d);h.position.set(m.x,m.y,4.6);h.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);o=group(c.ref,rod(.28,4,mat('#b9babb',METAL),(a.x+m.x)/2,(a.y+m.y)/2,2),rod(.28,4,mat('#b9babb',METAL),(b.x+m.x)/2,(b.y+m.y)/2,2),h)}
    if(c.k==='elec'){const big=parseInt(P[c.ref].s)>=100,r=big?3.1:2.4,h=big?10:7.5,ang=Math.atan2(b.y-a.y,b.x-a.x);
      const st=mesh(new THREE.CylinderGeometry(r+.04,r+.04,h-.6,20,1,true,-.5,1),mat('#e6edf7',{side:THREE.DoubleSide}));const s=group('',st);st.rotation.x=Math.PI/2;s.rotation.z=ang+Math.PI/2; // 흰 줄은 − 다리 쪽
      s.position.set(m.x,m.y,h/2+1);
      st.rotation.y=0;o=group(c.ref,leg(a,b,1),rod(r,h,'#1550a8',m.x,m.y,h/2+1),rod(r*.86,.15,mat('#c9ccd0',METAL),m.x,m.y,h+1.05),s)}
    if(c.k==='led'){const e=mat(P[c.ref].col||'#ff2a20',{emissive:P[c.ref].col||'#c01008',emissiveIntensity:.7,transparent:true,opacity:.9,roughness:.2});const s=mesh(new THREE.SphereGeometry(2.4,24,16),e,m.x,m.y,7.4);o=group(c.ref,leg(a,b,1.4),rod(2.9,1,e,m.x,m.y,2.4),rod(2.4,4.6,e,m.x,m.y,5),s)}
    if(c.k==='to92'){const s=new THREE.Shape();s.moveTo(-2.2,-1.3);s.lineTo(2.2,-1.3);s.absarc(0,0,2.5,-.55,Math.PI+.55);const body=mesh(new THREE.ExtrudeGeometry(s,{depth:4.8,bevelEnabled:false,curveSegments:16}),'#22211a',q[1].x,q[1].y,4);o=group(c.ref,body,...q.map((h,i)=>tube([h,V3(h.x,h.y,2),V3(q[1].x+(i-1)*1.3,h.y,4.2)],.28,mat('#b9babb',METAL))))}
    if(c.k==='trim')o=group(c.ref,block(9.5,4.8,10,'#1f6fd1',q[1].x,q[1].y,5.2),rod(1.1,.8,mat('#d9b64a',METAL),q[2].x+.9,q[2].y+.9,10.5));
    if(c.k==='dip'){const n=q.length/2,x=(q[0].x+q[n-1].x)/2,L=(n-1)*2.54+2.18;o=group(c.ref,block(L+.6,8.6,2.6,'#3a3a36',x,0,1.4),block(L,6.3,3.3,c.sw?'#b3201b':'#1c1b16',x,0,4.6),rod(.5,.1,'#cfcab2',q[0].x+.2,-2.1,6.3),...q.map(h=>block(1.1,1.2,3.2,mat('#b9babb',METAL),h.x,h.y*.98,3)));const l=label3(c.l||'LM386',7,2.6,{bg:'#1c1b16',fg:'#d8d4c0',size:22});l.position.set(x+.6,.2,6.3);if(c.sw)q.slice(0,n).forEach(h=>o.add(block(1.3,3.2,.2,'#5a0f0c',h.x,.4,6.3),block(1.1,1.2,1,'#fff',h.x,-.6,6.7)));else o.add(l)}
    if(c.k==='mod'){const x=(q[0].x+q[q.length-1].x)/2,y=q[0].y;o=group(c.ref,block(18.5,19,1.5,'#243a78',x,y-8,5),block(18,2.4,2.6,'#1c1b16',x,y,2.9),block(4,4,1,'#1c1b16',x,y-7,6.2),block(9,6.5,8,'#2e9e5b',x,y-14,9.6),rod(1.2,.6,mat('#cfd0d0',METAL),x-2.4,y-14,13.7),rod(1.2,.6,mat('#cfd0d0',METAL),x+2.4,y-14,13.7),...q.map(h=>rod(.4,8,mat('#d9b64a',METAL),h.x,h.y,3)))}
    if(c.k==='diode'){const big=P[c.ref].big,R=big?1.35:.95,L=big?5.2:4,body=group('',rod(R,L,big?'#1c1b16':mat('#c8622b',{transparent:true,opacity:.85}),0,0,0,'y'),rod(R+.05,.8,big?'#e8e5d5':'#17160f',0,-L/2+.9,0,'y'));body.position.set(m.x,m.y,2);body.rotation.z=Math.atan2(b.y-a.y,b.x-a.x)+Math.PI/2;o=group(c.ref,leg(a,b),body)}
    if(c.k==='to220'){const x=q[1].x,y=q[1].y,l=label3(P[c.ref].s.split(' ')[0],9,3,{bg:'#1c1b16',fg:'#d8d4c0',size:20});l.rotation.x=Math.PI/2;l.position.set(x,y-2.35,11);o=group(c.ref,block(10,4.4,9,'#1c1b16',x,y,10.5),block(10,1.3,15.5,mat('#b9babb',METAL),x,y+1.9,13.8),l,...q.map(h=>block(.9,.6,7,mat('#b9babb',METAL),h.x,h.y,3)))}
    if(c.k==='tact')o=group(c.ref,block(6,6,3.6,'#22211a',m.x,m.y,2),rod(1.8,2,'#c8201c',m.x,m.y,4.6));
    return o;
}

function board3d(PARTS,LAYOUT){
  const P=Object.fromEntries(PARTS.map(p=>[p.ref,p])),G=new THREE.Group(),tags=[];G.add(boardBase());
  for(const c of LAYOUT){
    if(c.k==='ext'||c.k==='direct'||c.out)continue;
    G.add(comp3d(c,P));if(c.k==='wire')continue;
    const q=Object.values(c.p).map(holeAt),m=q[0].clone().add(q[1]).multiplyScalar(.5),mod=c.k==='mod';
    tags.push({ref:c.ref,at:()=>G.localToWorld(V3(m.x,mod?m.y-7:m.y,mod?8:10)),set:'board'});
  }
  return {group:G,tags,hole:h=>G.localToWorld(holeAt(h))};
}

// 자주 쓰는 바깥 부품
// ESP32 개발 보드. 안테나가 위로 가고, pin[이름]은 핀 끝의 좌표다.
function esp32Board(ex,ey,ez){
  const L=['3V3','EN','VP','VN','34','35','32','33','25','26','27','14','12','GND2','13','D2','D3','CMD','5V'],Rr=['GND','23','22','TX','RX','21','GND3','19','18','5','17','16','4','0','2','15','D1','D0','CLK'];
  const pin={};[[L,-1],[Rr,1]].forEach(([a,s])=>a.forEach((n,i)=>pin[n]=[ex+s*12.7,ey+21-i*2.54,ez+9]));
  const lab=label3('',14,9,{bg:'#b9bcbe',draw(x,W,H){x.fillStyle='#b9bcbe';x.fillRect(0,0,W,H);x.fillStyle='#33342f';x.font='700 22px sans-serif';x.fillText('ESP32',W/2,H*.35);x.font='15px sans-serif';x.fillText('WROOM-32E',W/2,H*.68)}});lab.position.set(ex,ey+13,ez+5.1);
  const esp=group('U1',block(28,55,1.6,'#1f221f',ex,ey,ez),block(18,25.5,.9,'#16241b',ex,ey+15.5,ez+1.3),block(16,18,2.6,mat('#c3c6c8',METAL),ex,ey+13,ez+3),lab,
   tube([-7,-7,-3.5,-3.5,0,0,3.5,3.5,7].map((x,i)=>V3(ex+x,ey+(i%4===1||i%4===2?27.4:23.6),ez+2)),.35,mat('#d9b64a',METAL)),
   block(8,6,3,mat('#c3c6c8',METAL),ex,ey-26,ez+2.3),block(3.5,3.5,2,'#17160f',ex-8,ey-23,ez+1.8),block(3.5,3.5,2,'#17160f',ex+8,ey-23,ez+1.8),block(6,6,1,'#17160f',ex+3,ey-8,ez+1.3));
  for(const n in pin)esp.add(block(.7,.7,8,mat('#d9b64a',METAL),pin[n][0],pin[n][1],ez+4));
  for(const s of[-1,1])esp.add(block(2.5,48.5,2.5,'#17160f',ex+s*12.7,ey-1.9,ez+2));
  return{esp,pin};
}
// 앞판이 열리는 상자. w,h,d는 바깥 크기. 앞판 안쪽 면이 z=0이 되도록 shell을 놓는다.
function box3(S,{w,h,d,r=10,color,side,holes=[]}){
  const shell=new THREE.Group(),door=door3(S,w/2,0),front=door.front;S.add(shell);
  const ring=roundRect(w,h,r);ring.holes=[new THREE.Path(roundRect(w-6,h-6,r-3).getPoints(16).reverse())];
  shell.add(mesh(new THREE.ExtrudeGeometry(ring,{depth:d,bevelEnabled:false,curveSegments:16}),mat(side),0,0,-d),plate(w,h,3,r,mat(side),0,0,-d-3));
  front.add(plate(w,h,3,r,mat(color),0,0,0,holes));
  const C=(x,y,z)=>()=>shell.localToWorld(V3(x,y,z)),F=(x,y,z)=>{const f=door.at(x,y,z);f.f=1;return f};
  // 기판에서 나가는 선과 바로 잇는 선을 모두 만든다. T는 단자 위치
  const wires=(B,LAYOUT,PARTS,T,more=()=>[])=>{const P=Object.fromEntries(PARTS.map(p=>[p.ref,p]));
    const pre=t=>t.f?front.localToWorld(front.worldToLocal(t()).add(V3(0,0,-8))):null,col=(c,k)=>/GND|^-$/.test(k)?'#3a382f':/3V3|VDD|VCC|5V|^\+$/.test(k)?'#d3271f':c.c||P[c.ref].c||'#888';
    return()=>[...LAYOUT.filter(c=>c.k==='ext').map(c=>{const k=Object.keys(c.p)[0],t=T[c.ref+'.'+k];return[B.hole(c.p[k]),t(),col(c,k),.6,pre(t)]}),...LAYOUT.filter(c=>c.k==='direct').map(c=>{const t=T[c.p[1]];return[T[c.p[0]](),t(),c.c,.6,pre(t)]}),...more()]};
  return{shell,front,C,F,open:door.open,wires,tag:(ref,text,at)=>({ref,text,at,set:'case'})};
}
const holeGrid=(x,y,rings,gap,r)=>{const a=[];for(let k=0;k<rings;k++){const n=k?k*6:1;for(let i=0;i<n;i++){const t=i/n*Math.PI*2;a.push(circleHole(x+Math.cos(t)*k*gap,y+Math.sin(t)*k*gap,r))}}return a};
const speaker3=(r,depth,ref='SP1')=>group(ref,rod(r,3,'#2c2b26',0,0,0),rod(r*.86,.6,'#4a483e',0,0,1.6),rod(r*.35,2,'#17160f',0,0,1.4),rod(r*.82,depth*.5,mat('#8d8f90',METAL),0,0,-depth*.3,'z',r*.5),rod(r*.48,depth*.45,mat('#6e7071',METAL),0,0,-depth*.72));
const knob3=(r,d,ref)=>group(ref,rod(r,d,'#22211a',0,0,d/2,'z',r*.92),rod(r*.72,.5,'#3a3930',0,0,d+.2),block(1.6,r*.8,.8,'#fff6d6',0,r*.5,d+.4));

// 앞판을 문처럼 연다. edge는 경첩이 있는 오른쪽 모서리의 x, z는 앞판이 닫히는 깊이
function door3(S,edge,z){
  const hinge=new THREE.Group(),front=new THREE.Group();hinge.position.set(edge,0,z);front.position.x=-edge;hinge.add(front);S.add(hinge);
  const at=(x,y,d)=>()=>front.localToWorld(V3(x,y,d));
  return{front,at,open:v=>{hinge.rotation.y=v*2.7}};
}

// o.extra는 더할 보기의 [이름, 단추 글자] 목록이고 o.views에 같은 이름의 시점을 둔다. 이름표의 set이 그 이름이면 그때 보인다. 보기를 바꾸면 M.onView(이름)를 부른다
function viewer3d(el,o){
  const fail=()=>{el.innerHTML='<p style="padding:24px">이 브라우저에서는 3D(WebGL)를 표시할 수 없습니다. 위의 배선도를 이용하세요.</p>'};
  if(!window.THREE)return fail();
  let R;try{R=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{return fail()}
  R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(2,devicePixelRatio));el.append(R.domElement);
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,5,3000),ctl=new THREE.OrbitControls(cam,R.domElement);
  ctl.enableZoom=false;ctl.enablePan=false;ctl.maxPolarAngle=Math.PI*.62;R.domElement.style.touchAction='pan-y'; // 페이지 스크롤을 막지 않는다
  S.add(new THREE.HemisphereLight('#ffffff','#8b8778',.75));
  const sun=new THREE.DirectionalLight('#fff',.95);sun.position.set(-160,260,300);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.4;Object.assign(sun.shadow.camera,{left:-220,right:220,top:220,bottom:-220,far:900});S.add(sun);
  const fill=new THREE.DirectionalLight('#dfe8ff',.35);fill.position.set(250,60,200);S.add(fill);
  const M=o.build(S);
  const floor=mesh(new THREE.PlaneGeometry(1600,1600),new THREE.ShadowMaterial({opacity:.22}),0,M.floor,0);floor.rotation.x=-Math.PI/2;floor.castShadow=false;S.add(floor);
  let wires=[],open=0,view='done',cur='',queued=false;
  const tags=M.tags.map(t=>{const e=document.createElement('span');e.className='tag';e.textContent=t.text||t.ref;el.append(e);return{...t,e}});
  const wire=()=>{ // 앞판이 움직이면 전선도 다시 늘인다
    S.updateMatrixWorld(true);wires.forEach(w=>{S.remove(w);w.geometry.dispose()});
    wires=M.wires().map(([a,b,c,r,out],i)=>{const d=a.distanceTo(b),k=Math.min(20,6+d*.12),m=a.clone().lerp(b,.5);m.y-=Math.min(12,d*.06)+i%4*1.5;if(d>70)m.z+=Math.max(0,Math.max(a.z,b.z)+M.edge+i%3*3-m.z)*open;const w=tube([a,V3(a.x,a.y,a.z+k*.6),m,out||V3(b.x,b.y,b.z+(b.z>a.z?-k*.4:k*.4)),b],r||.7,mat(c));w.visible=view!=='board';S.add(w);return w});
  };
  const frame=()=>{queued=false;const W=el.clientWidth,H=el.clientHeight;R.render(S,cam);
    const show={done:'',board:'board',open:'case'}[view]??view,boxes=[];
    for(const t of tags){const vis=$3tag.checked&&(t.set===show);t.e.hidden=!vis;t.e.style.display=vis?'':'none';if(!vis)continue;t.e.classList.toggle('on',t.ref===cur);
      const p=t.at().project(cam),w=t.e.offsetWidth;let x=(p.x+1)/2*W-w/2,y=(1-p.y)/2*H-11;
      for(let n=0;n<8&&boxes.some(b=>x<b[0]+b[2]+2&&x+w+2>b[0]&&Math.abs(y-b[1])<23);n++)y+=8;
      boxes.push([x,y,w]);t.e.style.transform=`translate(${x}px,${y}px)`}};
  const draw=()=>{if(!queued){queued=true;requestAnimationFrame(frame)}};
  const bar=document.createElement('div');bar.className='v3bar';
  bar.innerHTML=`<button data-v="done">완성 모습</button><button data-v="open">앞판 열기</button><button data-v="board">기판 보기</button>${(o.extra||[]).map(([k,t])=>`<button data-v="${k}">${t}</button>`).join('')}<button data-z=".85" aria-label="확대">＋</button><button data-z="1.18" aria-label="축소">－</button><label>앞판 각도<input type="range" id="v3open" min="0" max="1" step=".01" value="0"></label><label style="flex:0 0 auto"><input type="checkbox" id="v3tag" checked>이름표</label>`;
  el.after(bar);const $3tag=bar.querySelector('#v3tag'),rng=bar.querySelector('#v3open');
  const setOpen=v=>{open=v;rng.value=v;M.open(v);wire();draw()};
  const go=(v,now)=>{view=v;bar.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
    const c=o.views[v],k=Math.max(1,1.25/(el.clientWidth/el.clientHeight)),t1=V3(...c.target),p1=t1.clone().add(V3(...c.from).multiplyScalar(k)),t0=ctl.target.clone(),p0=cam.position.clone(),o0=open;
    M.front.visible=v!=='board';M.onView?.(v);const st=performance.now(),quick=now||matchMedia('(prefers-reduced-motion:reduce)').matches;
    const step=n=>{const u=quick?1:Math.min(1,(n-st)/650),s=u*u*(3-2*u);ctl.target.lerpVectors(t0,t1,s);cam.position.lerpVectors(p0,p1,s);setOpen(o0+(c.open-o0)*s);ctl.update();if(u<1)requestAnimationFrame(step)};step(st)};
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v)go(b.dataset.v);else{cam.position.sub(ctl.target).multiplyScalar(+b.dataset.z).add(ctl.target);ctl.update();draw()}};
  rng.oninput=()=>{if(view==='board'||view==='done'){view='open';M.front.visible=true;bar.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==='open'))}setOpen(+rng.value)};
  $3tag.onchange=draw;ctl.addEventListener('change',draw);
  let down;R.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
  R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const r=R.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();
    cam.updateMatrixWorld();S.updateMatrixWorld(true);ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);
    for(const h of ray.intersectObjects(S.children,true)){let n=h.object,vis=true;for(let k=n;k;k=k.parent)vis&&=k.visible;if(!vis)continue;while(n&&!n.userData.ref)n=n.parent;if(n){o.pick(n.userData.ref);return}if(h.object!==floor)return}});
  addEventListener('pickpart',e=>{cur=e.detail;draw()});
  const size=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W)return;R.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix();draw()};
  const ro=new ResizeObserver(size);ro.observe(el);size();go(o.start||'open',true);
}
