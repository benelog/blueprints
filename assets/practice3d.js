// 순서대로 부품을 꽂는 3D 조립 실습. 제품별 설정(PRACTICE)과 배선 데이터(LAYOUT)로 움직인다.
function assemblyPractice(PRACTICE,PARTS,LAYOUT,build,finale){
document.body.insertAdjacentHTML('afterbegin',`<header class="gh0 sign"><nav aria-label="사이트"><a href="../index.html">홈</a><a href="index.html">설계도 보기</a><a data-menu href="../index.html#blueprints">다른 제품</a></nav><h1>${PRACTICE.title} 조립 실습</h1><div class="modes"><button data-mode="guide">따라 하기</button><button data-mode="hard">도전</button></div></header>
<main id="play"><section id="stage" aria-label="3D 조립판"></section>
<aside><div class="top"><strong id="stname"></strong><div class="prog"><i id="bar"></i></div><p class="note"><span id="count"></span> · <span id="miss"></span></p></div>
<div id="card" hidden><h2 id="ctitle"></h2><p id="ctext"></p><div id="cfx"></div><p id="cdone" class="good" aria-live="polite"></p><button id="cnext" class="go">다음 단계</button></div>
<div id="task"><h2 id="ptitle"></h2><p id="pask"></p><p id="msg" aria-live="polite"></p><div class="btns"><button id="turn" hidden>방향 돌리기</button><button id="hint">위치 보기</button><button id="put">대신 꽂기</button><button id="back" hidden>내려놓기</button></div><p id="pwhy" class="note"></p></div>${LESSON_HTML}
<div class="opts"><label><input type="checkbox" id="auto">다음 부품 자동으로 들기</label><label><input type="checkbox" id="snd">소리</label></div></aside>
<div class="view"><button id="vh">전체 보기</button><button id="vn">기판 보기</button><button id="zi" aria-label="확대">＋</button><button id="zo" aria-label="축소">－</button></div>
<div id="tray" aria-label="부품 상자"></div></main>
<main id="final" class="band" hidden><div class="in"><h2>완성했습니다</h2><p class="big" id="fres"></p><p id="fbest"></p><div class="v3" id="v3"></div><p style="margin-top:20px">${PRACTICE.after}</p><div class="btns"><button data-mode="guide">따라 하기 다시</button><button data-mode="hard">도전하기</button><a class="cta" href="index.html#build">실제 조립 순서 보기</a></div></div></main>`);
const P=byRef(PARTS),el=$('stage'),studio=window.THREE&&partStudio(PARTS,LAYOUT,build);
if(!studio){el.innerHTML='<p style="padding:24px">이 브라우저에서는 3D(WebGL)를 표시할 수 없습니다. <a href="index.html#board">배선도</a>를 보고 조립하세요.</p>';return}
const minus=s=>s.replace('-','−');
// ── 놓을 순서 만들기 ──
const find=id=>findItem(LAYOUT,id); // 표기는 diagram.js의 STEPS 설명 참고
const MULTI={dip:'홈과 1번 점이 왼쪽을 향해야 합니다.',to92:'평평한 면이 아래(j열 방향)를 향해야 합니다.',to220:'글자 면이 아래(j열 방향)를 향해야 합니다.',mod:'핀 줄이 위쪽, 초록 단자가 아래쪽이어야 합니다.',trim:'',tact:''};
const items=PRACTICE.stages.flatMap((s,si)=>s.items.map(id=>({...find(id),si})));
items.forEach(it=>{const{t,c}=it,p=P[c.ref];
  if(t==='w')Object.assign(it,{key:'wire',pic:'wire:'+c.c,name:'점퍼선',cap:'점퍼선',legs:c.p.map(h=>['한쪽 끝',h]),why:c.p.every(h=>/^[TB]-/.test(h))?'위아래 GND 레일을 하나로 이어, 회로 전체가 같은 0V를 쓰게 합니다.':/^[TB]-/.test(c.p[1])?'이 줄을 GND(0V)에 연결합니다.':/^[TB]\+/.test(c.p[1])?'이 줄에 전원을 보냅니다.':'떨어진 두 줄을 이어 하나의 줄처럼 만듭니다.'});
  else if(t==='x')Object.assign(it,{key:it.id,pic:c.ref,name:c.l+' 선',cap:c.l,from:c.ref+'.'+Object.keys(c.p)[0],legs:[['선 끝',Object.values(c.p)[0]]],why:p.d});
  else if(t==='d')Object.assign(it,{key:it.id,pic:c.ref,name:padName(c.p[1])+' 선',cap:padName(c.p[1]),from:c.p[1],to:c.p[0],legs:[],why:p.d});
  else{const real=/^(res|cap|trim)$/.test(c.k)?p.m||p.s:/^(elec|diode)$/.test(c.k)?p.s:p.n;const multi=c.k in MULTI;
    Object.assign(it,{key:c.k+real,pic:c.ref,name:`${c.ref} ${p.n.replace(' 1/4W','').replace(' 16V 이상','')} ${/^(res|cap|elec|trim|diode|to220)$/.test(c.k)?p.s.split(' · ')[0]:''}`,cap:real,multi,why:p.d,
      legs:multi?[[c.leg||(c.k==='to220'?'G 다리(왼쪽)':c.k==='mod'?'LRC 핀(왼쪽)':c.k==='tact'?'왼쪽 위 다리':'1번 핀'),Object.values(c.p)[0]]]:Object.entries(c.p).map(([k,h])=>[c.k==='elec'?(k==='+'?'+ 다리(긴 쪽)':'− 다리(흰 줄 쪽)'):c.k==='led'?(k==='A'?'+ 다리(긴 쪽)':'− 다리(짧은 쪽)'):c.k==='diode'?(k==='A'?'띠가 없는 쪽':'띠가 있는 쪽'):'한쪽 다리',h])})}
});
function padName(k){return PRACTICE.pads[k]||k}
// ── 저장 ──
const KEY='assembly-'+PRACTICE.id;let sv={mode:'guide',i:0,miss:0,hint:0,ms:0,best:{},sound:true};
try{Object.assign(sv,JSON.parse(localStorage.getItem(KEY))||{})}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(sv))}catch{}};
// ── 소리 ──
let ac;const AC=()=>{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();return ac};
const tone=(f,t=0,d=.12,v=.08,type='sine')=>{if(!sv.sound)return;try{const a=AC(),o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.01);g.gain.setValueAtTime(v,s+d*.7);g.gain.linearRampToValueAtTime(0,s+d);o.connect(g).connect(a.destination);o.start(s);o.stop(s+d)}catch{}};
const click=()=>{tone(1400,0,.03,.06,'square');tone(500,.03,.04,.06,'square')},wrong=()=>tone(150,0,.22,.09,'sawtooth'),good=()=>[660,880,1320].forEach((f,i)=>tone(f,i*.09,.14));
const star=[[0,1],[0,1],[7,1],[7,1],[9,1],[9,1],[7,2]].reduce((a,[n,l])=>(a.l.push([523.25*2**(n/12),a.t*.3,l*.28]),a.t+=l,a),{t:0,l:[]}).l;
// ── 장면. z가 위쪽 ──
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(2,devicePixelRatio));el.append(R.domElement);
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,5,2000);cam.up.set(0,0,1);
S.add(new THREE.HemisphereLight('#fff','#8b8778',.75));const sun=new THREE.DirectionalLight('#fff',.9);sun.position.set(-110,90,260);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.4;Object.assign(sun.shadow.camera,{left:-150,right:150,top:120,bottom:-120,far:600});S.add(sun);
const mat0=mesh(new THREE.PlaneGeometry(900,700),mat('#2f6b62',{roughness:.95}),0,0,-8.6);mat0.castShadow=false;S.add(mat0);
const grid=new THREE.GridHelper(900,90,'#3c7d73','#3c7d73');grid.rotation.x=Math.PI/2;grid.position.z=-8.5;S.add(grid,boardBase());
const pads={};
for(const d of PRACTICE.devices){const g=studio.center(studio.fromCase(d.ref)),o=new THREE.Group();if(d.rot)g.rotation.set(...d.rot);o.add(g);if(d.turn)o.rotation.z=d.turn;o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o);o.position.set(d.at[0],d.at[1],-8.5-b.min.z);o.traverse(x=>{if(x.isMesh)x.castShadow=true});S.add(o);
  const t=label3('',26,5,{draw(x,W,H){x.fillStyle='#2f6b62';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='700 40px sans-serif';x.fillText(d.name,W/2,H/2,W-12)}});t.position.set(d.at[0]+(d.tag?.[0]||0),d.at[1]+(d.tag?.[1]||b.min.y-5),-8.3);t.castShadow=false;S.add(t);
  for(const[k,[x,y]]of Object.entries(d.pads||{})){const p=V3(d.at[0]+x,d.at[1]+y,-5);pads[k]=p;S.add(rod(1.5,3.4,mat('#d9b64a',METAL),p.x,p.y,-6.8));
    const n=label3('',5.4,3,{draw(c,W,H){c.fillStyle='#17160f';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='700 24px sans-serif';c.fillText(minus(k.split('.')[1]),W/2,H/2)}});n.position.set(p.x,p.y+(d.up?-3.4:3.4),-8.2);n.castShadow=false;S.add(n)}}
for(const[k,p]of Object.entries(PRACTICE.extraPads||{}))pads[k]=V3(...p);
for(const[a,b,c]of PRACTICE.cables||[])S.add(tube([V3(...a),V3((a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(a[2],b[2])+6),V3(...b)],1,mat(c)));
const arc=(a,b,c,r=.7)=>{const d=a.distanceTo(b),h=Math.min(30,8+d*.16),m=a.clone().lerp(b,.5);m.z=h;return tube([a,V3(a.x*.88+b.x*.12,a.y*.88+b.y*.12,h*.7),m,V3(a.x*.1+b.x*.9,a.y*.1+b.y*.9,h*.75),b],r,mat(c))};
const COL={BT1:'#d3271f',L1:'#b8622b',VC1:'#0e8a84',VR1:'#7a48b8',SP1:'#8a5a2b',U1:'#1f6fd1',MIC1:'#e87511'};
const placed=[],leds={};
const lead=it=>arc(pads[it.from],it.to?pads[it.to]:holeAt(it.legs[0][1]),it.c.c||(/GND$|^x:(BT1|J1|SP\d|M1|BZ1)\.-$|^x:VR1\.1$/.test(it.id)?'#2b2a24':/\.(3V3|5V|VDD|VCC)$/.test(it.id)?'#d3271f':COL[it.c.ref]||P[it.c.ref].c||'#888'));
const put=it=>{const o=it.from?lead(it):comp3d(it.c,P);if(it.c.k==='led'){const m0=o.children[1].material.clone();m0.emissive.set('#000');leds[it.c.ref]={m:m0,c:P[it.c.ref].col||'#ff2a20'};m0.color.set(leds[it.c.ref].c).multiplyScalar(.45);o.traverse(m=>{if(m.isMesh&&m.material.transparent)m.material=m0})}S.add(o);placed.push(o);return o};
const led=(on,ref)=>{for(const k in leds)if(!ref||k===ref){const{m,c}=leds[k];m.emissive.set(on?c:'#000');m.emissiveIntensity=on?1.1:0;m.color.set(c).multiplyScalar(on?1:.45)}draw()};
// ── 표시물 ──
const glow=mesh(new THREE.RingGeometry(1.5,2.5,28),new THREE.MeshBasicMaterial({color:'#ff2a20',side:THREE.DoubleSide,depthTest:false,transparent:true}));glow.renderOrder=9;
const strip=mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#ffd21f',transparent:true,opacity:.65,depthWrite:false}));const pin=mesh(new THREE.SphereGeometry(1.1,16,12),new THREE.MeshBasicMaterial({color:'#1550a8',depthTest:false,transparent:true}));pin.renderOrder=10;
for(const m of[glow,strip,pin]){m.castShadow=m.receiveShadow=false;m.visible=false;S.add(m)}
const bubble=document.createElement('span');bubble.className='bub';bubble.hidden=true;el.append(bubble);
let ghost=null;const clearGhost=()=>{if(ghost){S.remove(ghost);ghost=null}};
const fade=o=>{o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.6;m.castShadow=false}});return o};
// ── 구멍 ──
const holes=Object.keys(ROW).flatMap(r=>Array.from({length:BCOLS},(_,i)=>r+(i+1))),node=h=>/^[TB]/.test(h)?h.slice(0,2):('abcde'.includes(h[0])?'U':'L')+h.slice(1);
const tied=items.some(i=>i.id==='w:T-1'); // 위아래 GND를 이은 제품인지
const same=(a,b)=>node(a)===node(b)||(tied&&cur().id!=='w:T-1'&&/^[TB]-/.test(a)&&/^[TB]-/.test(b));
const say=h=>/^[TB]/.test(h)?`${h[0]==='T'?'위쪽':'아래쪽'} ${h[1]==='+'?'+':'−'} 레일`:`${h.slice(1)}열 ${'abcde'.includes(h[0])?'위쪽(a~e)':'아래쪽(f~j)'} 묶음`;
const ray=new THREE.Raycaster(),plane=new THREE.Plane(V3(0,0,1),0);
const aim=(x,y)=>{const r=R.domElement.getBoundingClientRect(),n=new THREE.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);cam.updateMatrixWorld();
  if(it0()?.to){let b=null,bd=26;for(const k in pads){const q=pads[k].clone().project(cam),d=Math.hypot((q.x-n.x)*r.width/2,(q.y-n.y)*r.height/2);if(d<bd){bd=d;b=k}}return b&&{pad:b}}
  ray.setFromCamera(n,cam);const p=ray.ray.intersectPlane(plane,V3());if(!p||Math.abs(p.x)>BCOLS*1.27+3||Math.abs(p.y)>26)return null;let b,bd=1e9;for(const h of holes){const q=holeAt(h),d=(q.x-p.x)**2+(q.y-p.y)**2;if(d<bd){bd=d;b=h}}return{hole:b}};
// ── 진행 상태 ──
let held=null,done=[],turned=false,checking=false,hinted=false,t0=Date.now(),leg=null;
const cur=()=>items[sv.i],it0=()=>held&&cur();
const legsLeft=()=>cur().legs.filter(l=>!done.includes(l));
const polar=it=>/^(elec|led|diode)$/.test(it.c.k);
const show=()=>sv.mode==='guide'||hinted;
const msg=(t,k='')=>{$('msg').textContent=t;$('msg').className=k};
const nextLeg=()=>{const l=legsLeft();leg=l.length?l[sv.mode==='guide'?0:Math.floor(Math.random()*l.length)]:null};
const marks=()=>{glow.visible=false;if(!held||!show())return;const it=cur();if(it.to){glow.position.copy(pads[it.to]).setZ(-2)}else if(leg){glow.position.copy(holeAt(leg[1])).setZ(.4)}glow.visible=true};
const prompt=()=>{const it=cur();$('ptitle').textContent=it.name;
  $('pask').innerHTML=!held?'아래 부품 상자에서 이 부품을 고르세요.':it.to?`<b>${padName(it.to)}</b> 단자를 누르세요.`:`지금 든 쪽: <b>${leg[0]}</b><br>꽂을 구멍: <b>${minus(leg[1])}</b> <span class="note">${say(leg[1])}</span>`;
  $('pwhy').textContent=it.why;$('turn').hidden=!(held&&MULTI[it.c.k]);$('back').hidden=!held};
const tray=()=>{const rest=items.slice(sv.i).filter(x=>x.si===cur().si);let l=rest;if(sv.mode!=='guide'){l=[...rest].sort((a,b)=>(a.id.length*7+a.id.charCodeAt(a.id.length-1)*13)%17-(b.id.length*7+b.id.charCodeAt(b.id.length-1)*13)%17)}
  $('tray').innerHTML=l.map(x=>`<button data-i="${items.indexOf(x)}" class="${x===cur()&&held?'held':x===cur()&&sv.mode==='guide'?'next':''}"><canvas data-pic="${x.pic}" width="256" height="208"></canvas><span>${sv.mode==='guide'?(x.t==='p'?x.c.ref+' ':'')+x.cap:x.cap}</span></button>`).join('');
  $('tray').querySelectorAll('canvas').forEach(c=>studio.shot(c,c.dataset.pic));
  const n=$('tray').querySelector('.next,.held');if(n)$('tray').scrollLeft=Math.max(0,n.offsetLeft-$('tray').clientWidth/2+60)};
const stats=()=>{$('stname').textContent=`${cur()?cur().si+1:PRACTICE.stages.length}단계 / ${PRACTICE.stages.length}: ${PRACTICE.stages[cur()?cur().si:PRACTICE.stages.length-1].name}`;$('bar').style.width=sv.i/items.length*100+'%';$('count').textContent=`${sv.i} / ${items.length}개`;$('miss').textContent=`실수 ${sv.miss}번, 도움 ${sv.hint}번`};
const reset=()=>{held=null;done=[];hinted=false;turned=false;leg=null;clearGhost();strip.visible=pin.visible=false;bubble.hidden=true};
const refresh=()=>{stats();showLesson(cur().si);prompt();tray();marks();focus();draw()};
const pickUp=i=>{const x=items[i],it=cur();if(checking)return;
  if(x.key!==it.key){sv.miss++;wrong();const why=x.t==='p'&&it.t==='p'&&x.c.k===it.c.k?`이것은 ${P[x.c.ref].s}입니다. 표시(${x.cap})를 다시 읽어 보세요.`:`지금 필요한 것은 ${it.name.trim()}입니다.`;msg(why,'bad');save();stats();return}
  reset();held=it.key;turned=!!MULTI[it.c.k]&&sv.mode!=='guide'&&Math.random()<.7;nextLeg();click();msg(it.multi&&MULTI[it.c.k]?'방향을 맞춘 뒤 표시된 다리가 들어갈 구멍을 누르세요.':'');refresh()};
const seat=()=>{const it=cur();put(it);click();const last=it.si;sv.i++;reset();save();
  if(!items[sv.i]||items[sv.i].si!==last)check(last);else{msg('꽂았습니다. '+(sv.mode==='guide'?'':'다음 부품을 고르세요.'),'good');refresh();if(sv.mode==='guide'&&auto())pickUp(sv.i)}};
const auto=()=>$('auto').checked;
const tryAt=a=>{if(!held||checking||!a)return;const it=cur(),bad=t=>{sv.miss++;wrong();msg(t,'bad');save();stats()};
  if(it.to){if(a.pad===it.to)return seat();if(a.pad!==it.from)bad(`누른 곳: ${padName(a.pad)}. 찾을 곳: ${padName(it.to)}.`);return}
  const h=a.hole;if(!h)return;let L=leg;
  if(!same(h,L[1])){const o=legsLeft().find(l=>l!==L&&same(h,l[1]));
    if(o&&!polar(it))L=o;else if(o)return bad(it.c.k==='diode'?'방향이 반대입니다. 띠가 있는 쪽이 K(−)입니다. 다이오드는 한 방향으로만 전류를 흘립니다.':it.c.k==='led'?'극성이 반대입니다. LED는 한 방향으로만 전류가 흘러 거꾸로 꽂으면 켜지지 않습니다.':'극성이 반대입니다. 전해 커패시터를 거꾸로 꽂으면 부풀거나 터질 수 있습니다.');
    else return bad(`누른 곳 ${minus(h)}: ${say(h)}. 찾을 곳: ${say(L[1])}.`)}
  if(it.multi&&turned&&MULTI[it.c.k])return bad('방향이 반대입니다. '+MULTI[it.c.k]);
  const moved=h!==L[1];done.push(L);if(legsLeft().length){click();nextLeg();msg(moved?`같은 묶음이라 전기적으로 같습니다. 배선도 자리(${minus(L[1])})에 맞춰 꽂았습니다.`:'나머지 한쪽도 꽂으세요.','good');clearGhost();prompt();marks();draw()}else seat()};
// 들고 있는 부품을 반투명하게 보여준다
const hover=a=>{clearGhost();strip.visible=pin.visible=false;bubble.hidden=!a;if(!a||checking){draw();return}
  const at=a.pad?pads[a.pad]:holeAt(a.hole);bubble.textContent=a.pad?padName(a.pad):minus(a.hole);
  if(a.hole){const n=node(a.hole),hs=holes.filter(h=>node(h)===n).map(holeAt),x0=Math.min(...hs.map(p=>p.x)),x1=Math.max(...hs.map(p=>p.x)),y0=Math.min(...hs.map(p=>p.y)),y1=Math.max(...hs.map(p=>p.y));strip.scale.set(x1-x0+2.2,y1-y0+2.2,1);strip.position.set((x0+x1)/2,(y0+y1)/2,.12);strip.visible=true}
  if(held){const it=cur();
    if(it.from)ghost=fade(new THREE.Group().add(arc(pads[it.from],at.clone(),it.c.c||COL[it.c.ref])));
    else if(it.multi){const g=comp3d(it.c,P),q=Object.values(it.c.p).map(holeAt),c=q.reduce((s,p)=>s.add(p),V3()).multiplyScalar(1/q.length),w=new THREE.Group();g.position.sub(c);w.add(g);const p1=q[0].clone().sub(c);if(turned&&MULTI[it.c.k]){w.rotation.z=Math.PI;p1.x*=-1;p1.y*=-1}w.position.copy(at).sub(p1);ghost=fade(w)}
    else if(done.length){const f=done[0],a0=holeAt(f[1]);if(a0.distanceTo(at)>1){const ks=Object.keys(it.c.p),i=it.legs.indexOf(f),hs=i===0?[f[1],a.hole]:[a.hole,f[1]];ghost=fade(comp3d({...it.c,p:Array.isArray(it.c.p)?hs:{[ks[0]]:hs[0],[ks[1]]:hs[1]}},P))}}
    if(ghost)S.add(ghost);pin.position.copy(at).setZ(a.pad?-3:.8);pin.visible=true}
  draw();const r=el.getBoundingClientRect(),q=at.clone().project(cam);bubble.style.transform=`translate(${(q.x+1)/2*r.width-bubble.offsetWidth/2}px,${(1-q.y)/2*r.height-46}px)`};
// ── 카메라와 입력 ──
const ctl=new THREE.OrbitControls(cam,R.domElement);ctl.touches={ONE:-1,TWO:THREE.TOUCH.DOLLY_PAN};ctl.maxPolarAngle=1.35;ctl.minDistance=60;ctl.maxDistance=700;ctl.enableZoom=true;ctl.zoomSpeed=.6;R.domElement.style.touchAction='none';
let q=false;const draw=()=>{if(!q){q=true;requestAnimationFrame(()=>{q=false;R.render(S,cam)})}};ctl.addEventListener('change',draw);
const look=(x,y,d)=>{ctl.target.set(x,y,0);cam.position.set(x,y-d*.5,d*.87);ctl.update();draw()};
const wide=()=>el.clientWidth/el.clientHeight;
const home=()=>{const[a,b,w]=PRACTICE.view;look(a,b,w/2/Math.tan(15*Math.PI/180)/Math.min(1.5,wide()))};
const near=()=>look(0,-1,(BCOLS*2.54+16)/2/Math.tan(15*Math.PI/180)/Math.min(1.3,wide()));
let zoomed=false;const focus=()=>{ // 좁은 화면에서는 따라 하기에서 꽂을 곳을 가까이 보여준다
  if(el.clientWidth>=700||checking)return;const it=cur();if(held&&show()&&!it.to){const h=holeAt(leg[1]);look(h.x,h.y,52/2/Math.tan(15*Math.PI/180)/wide());zoomed=true}else if(held&&it.to&&show()){const p=pads[it.to];look(p.x,p.y,80/2/Math.tan(15*Math.PI/180)/wide());zoomed=true}else if(zoomed){near();zoomed=false}};
const cv=R.domElement;let down=null,many=false;
cv.addEventListener('pointerdown',e=>{if(e.isPrimary){down=[e.clientX,e.clientY];many=false}else many=true;if(e.pointerType==='touch'&&!many)hover(aim(e.clientX,e.clientY))});
cv.addEventListener('pointermove',e=>{if(many||!e.isPrimary||(e.pointerType!=='touch'&&e.buttons))return;hover(aim(e.clientX,e.clientY))});
addEventListener('pointerup',e=>{if(!down||!e.isPrimary)return;const m=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(many||e.target!==cv&&e.pointerType!=='touch'||(e.pointerType!=='touch'&&m>6))return;const a=aim(e.clientX,e.clientY);if(!held&&a&&!checking)msg(a.hole?`${minus(a.hole)}: ${say(a.hole)}. 노란 구멍끼리는 안에서 이어져 있습니다.`:padName(a.pad));tryAt(a);if(e.pointerType==='touch')hover(null)});
cv.addEventListener('pointerleave',()=>hover(null));
$('tray').onclick=e=>{const b=e.target.closest('button');if(b)pickUp(+b.dataset.i)};
$('turn').onclick=()=>{turned=!turned;click();msg(turned?'뒤집힌 방향입니다.':'원래 방향입니다.')};
$('back').onclick=()=>{reset();msg('부품을 내려놓았습니다.');refresh()};
$('hint').onclick=()=>{if(checking)return;const it=cur();if(!held){sv.hint++;const i=sv.i;held=it.key;turned=false;nextLeg()}else sv.hint++;hinted=true;turned=false;msg('빨간 고리가 있는 곳에 꽂으세요. '+(MULTI[it.c.k]||''));save();refresh()};
$('put').onclick=()=>{if(checking)return;sv.hint++;seat()};
$('vh').onclick=home;$('vn').onclick=near;$('zi').onclick=()=>{cam.position.sub(ctl.target).multiplyScalar(.8).add(ctl.target);ctl.update();draw()};$('zo').onclick=()=>{cam.position.sub(ctl.target).multiplyScalar(1.25).add(ctl.target);ctl.update();draw()};
$('snd').checked=sv.sound;$('snd').onchange=()=>{sv.sound=$('snd').checked;save()};
const restart=m=>{placed.splice(0).forEach(o=>S.remove(o));for(const k in leds)delete leds[k];checking=false;Object.assign(sv,{mode:m,i:0,miss:0,hint:0,ms:0,st:0,fin:0});quiet?.();t0=Date.now();save();$('card').hidden=true;$('final').hidden=true;$('play').hidden=false;reset();size();begin()};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(sv.i&&!b.dataset.sure){b.dataset.sure=1;const t=b.textContent;b.textContent='처음부터 할까요? 한 번 더 누르기';setTimeout(()=>{b.textContent=t;delete b.dataset.sure},2500);return}restart(b.dataset.mode)});
const modes=()=>document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===sv.mode));
// ── 단계 확인 ──
const note=(f,v=.05)=>tone(f,0,.32,v,'square');
const FX={ // 각 확인 활동. ok()를 부르면 다음 단계로 갈 수 있다. c는 그 단계의 check 설정
  none:(b,ok)=>ok(),
  led:(b,ok)=>{led(true);ok()},
  hum:(b,ok)=>{b.innerHTML='<button id="fx1">볼륨 3번 단자를 손가락으로 만지기</button>';$('fx1').onclick=()=>{tone(60,0,.9,.25,'sawtooth');tone(120,0,.9,.1);ok()}},
  boot:(b,ok)=>{b.innerHTML='<button id="fx1">USB 꽂기</button>';$('fx1').onclick=()=>{tone(880,.1,.15);tone(1320,.27,.15);ok()}},
  upload:(b,ok,c)=>{b.innerHTML='<button id="fx1">프로그램 넣기</button><div class="prog"><i id="fxp"></i></div><p id="fxt"></p>';$('fx1').onclick=()=>{$('fx1').disabled=true;let p=0;const k=setInterval(()=>{p+=4;$('fxp').style.width=p+'%';if(p>=100){clearInterval(k);$('fxt').textContent=c.say||'준비 완료';ok()}},50)}},
  trim:(b,ok)=>{led(true);b.innerHTML='<label for="fx1">RV1 돌리기<input type="range" id="fx1" min="0" max="5" step=".05" value="4.4"></label><p class="big">7열 전압 <span id="fxt"></span></p>';const f=()=>{const v=1.8-.2*(1+ +$('fx1').value);$('fxt').textContent=v.toFixed(2)+'V';if(Math.abs(v-1.3)<.03)ok()};$('fx1').oninput=f;f()},
  tune:(b,ok)=>{led(true);b.innerHTML='<button id="fxs">전원 켜고 듣기</button><label for="fx1">선국 다이얼<input type="range" id="fx1" min="531" max="1602" value="1400"></label><p class="big"><span id="fxt"></span>kHz</p>';let n,g,k;
    const lv=()=>Math.max(0,1-Math.abs($('fx1').value-711)/14);
    const f=()=>{$('fxt').textContent=$('fx1').value;if(g)g.gain.value=sv.sound?.035*(1-lv()*.9):0;if(lv()>.6)ok()};$('fx1').oninput=f;f();
    const play=()=>star.forEach(([h,t,d])=>tone(h,t,d,.09*lv()));
    $('fxs').onclick=()=>{if(n)return;try{const a=AC(),u=a.createBuffer(1,a.sampleRate,a.sampleRate),x=u.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;n=a.createBufferSource();n.buffer=u;n.loop=true;g=a.createGain();n.connect(g).connect(a.destination);n.start();f();play();k=setInterval(play,2700);quiet=()=>{clearInterval(k);n.stop();quiet=null}}catch{}}},
  press:(b,ok,c)=>{b.innerHTML=`<button id="fx1">${c.label}</button><p id="fxt"></p>`;$('fx1').onclick=()=>{(c.notes||[880,1320]).forEach((f,i)=>tone(f,.1+i*.2,.17));if(c.light)led(true);$('fxt').textContent=c.say||'';ok()}},
  breath:(b,ok)=>{b.innerHTML='<div class="btns"><button id="fx1">센서에 입김 불기</button><button id="fx2" disabled>창문 열기</button></div><p class="big"><span id="fxt">640</span>ppm</p>';let v=640,to=640,k;
    const f=()=>{v+=(to-v)*.12;$('fxt').textContent=Math.round(v);led(false);led(true,v<1000?'LED1':v<1500?'LED2':'LED3');if(Math.abs(to-v)<8){clearInterval(k);k=0;if(to>1000)$('fx2').disabled=false;else if($('fx1').dataset.d)ok()}},go=x=>{to=x;k||=setInterval(f,60)};f();
    $('fx1').onclick=()=>{$('fx1').dataset.d=1;go(2100)};$('fx2').onclick=()=>go(520);quiet=()=>{clearInterval(k);quiet=null}},
  pen:(b,ok)=>{b.innerHTML='<button id="fx1">펜을 27열에 대기</button>';$('fx1').onclick=()=>{tone(1046.5,0,.7,.06,'square');ok()}},
  octave:(b,ok)=>{b.innerHTML='<div class="btns"><button id="fx1">낮은 도</button><button id="fx2">높은 도</button></div><label for="fx3">RV1 돌리기<input type="range" id="fx3" min="0" max="10" step=".05" value="7.6"></label><p class="big" id="fxt"></p>';
    const F=low=>{const x=10.5+ +$('fx3').value;return 1/(2*Math.log(2)*47e-9*(x+(low?14.7:0))*1e3)},f=()=>{const d=1200*Math.log2(F()/F(1))-1200;$('fxt').textContent=`낮은 도 ${Math.round(F(1))}Hz, 높은 도 ${Math.round(F())}Hz`;if(Math.abs(d)<9)ok()};
    $('fx1').onclick=()=>note(F(1));$('fx2').onclick=()=>note(F());$('fx3').oninput=f;$('fx3').onchange=()=>{note(F(1));if(sv.sound)setTimeout(()=>note(F()),380)};f()},
  keys:(b,ok)=>{const N=[523.25,587.33,659.26,698.46,783.99,880,987.77,1046.5];let n=0;b.innerHTML=`<div class="keys">${'도레미파솔라시도'.split('').map((t,i)=>`<button data-n="${i}">${t}</button>`).join('')}</div><p>도도 솔솔 라라 솔</p>`;b.firstChild.onclick=e=>{const k=e.target.dataset.n;if(k){note(N[k]);if(++n>=7)ok()}}},
  wind:(b,ok)=>{b.innerHTML='<svg viewBox="-60 -60 120 120" style="width:150px;display:block;margin:auto" aria-hidden="true"><circle r="56" fill="none" stroke="currentColor" stroke-width="3"/><g id="fxb" fill="#e8542f"><path id="fxq" d="M-4 -6C-22 -20 -20 -46 -2 -50C14 -46 14 -20 4 -6Z"/><use href="#fxq" transform="rotate(90)"/><use href="#fxq" transform="rotate(180)"/><use href="#fxq" transform="rotate(270)"/><circle r="9"/></g></svg><label for="fx1">속도 조절<input type="range" id="fx1" min="1" max="99" value="1"></label><p class="big">켜진 시간 <span id="fxt"></span></p>';
    let a=0,v=0,on=1;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,f=()=>{const d=+$('fx1').value;$('fxt').textContent=d+'%';if(d>=60)ok()};$('fx1').oninput=f;f();
    const spin=()=>{if(!on||!$('fxb'))return;v+=((Math.max(0,$('fx1').value-22)*.32)-v)*.05;a+=v;$('fxb').setAttribute('transform',`rotate(${a})`);requestAnimationFrame(spin)};if(!calm)spin();quiet=()=>{on=0;quiet=null}},
  pair:(b,ok)=>{b.innerHTML='<button id="fx1">휴대전화에서 연결하고 재생</button><p id="fxt">LED가 천천히 깜박이며 기다리고 있습니다.</p>';let x=0,k=setInterval(()=>led(x^=1),700);$('fx1').onclick=()=>{clearInterval(k);led(true);$('fxt').textContent='연결됐습니다. LED가 계속 켜집니다.';star.forEach(([h,t,d])=>tone(h,t,d,.09));ok()};quiet=()=>{clearInterval(k);quiet=null}},
  metal:(b,ok)=>{const seen=new Set;b.innerHTML='<p>코일에 가까이 댈 것을 고르세요.</p><div class="btns"><button data-m="up">구리 파이프</button><button data-m="down">페라이트 막대</button><button data-m="no">나무</button></div><p id="fxt"></p>';
    b.onclick=e=>{const m=e.target.dataset.m;if(!m)return;seen.add(m);led(m!=='no');if(m==='up')tone(1700,0,.5,.08,'square');if(m==='down')tone(220,0,.5,.08,'square');$('fxt').textContent={up:'변화 +2,400. 주파수가 올라가 높은 소리가 납니다.',down:'변화 −3,100. 주파수가 내려가 낮은 소리가 납니다.',no:'변화 +3. 금속에만 반응하므로 소리가 나지 않습니다.'}[m];if(seen.size>=3)ok()};quiet=()=>{b.onclick=null;quiet=null}},
  ptt:(b,ok)=>{b.innerHTML='<button id="fx1" class="pttb">누르고 있기 (송신)</button><p id="fxt">버튼을 누르는 동안 표시등이 켜집니다.</p>';const B=$('fx1');let on=0;const dn=e=>{if(on||e.repeat)return;on=1;led(true);$('fxt').textContent='송신 중. 말하세요.'},up=()=>{if(!on)return;on=0;led(false);tone(1200,0,.12);$('fxt').textContent='삑! 상대가 말할 차례입니다.';ok()};B.onpointerdown=dn;B.onpointerup=B.onpointerleave=B.onblur=up;B.onkeydown=e=>{if(e.key===' '||e.key==='Enter')dn(e)};B.onkeyup=up},
};
let quiet=null;
Object.assign(FX,PRACTICE.fx?.({tone,led,onQuiet:f=>{quiet=()=>{f();quiet=null}}})); // 제품에만 있는 확인 활동
const check=si=>{const c=PRACTICE.stages[si].check;checking=true;stats();clearGhost();glow.visible=strip.visible=false;$('tray').innerHTML='';home();good();
  $('card').hidden=false;showLesson(si,true);$('ctitle').textContent=`${si+1}단계 확인`;$('ctext').textContent=c.text;$('cnext').disabled=true;$('cdone').textContent='';$('cfx').innerHTML='';
  $('cnext').textContent=si+1<PRACTICE.stages.length?'다음 단계':'상자에 넣기';
  FX[c.fx||'none']($('cfx'),()=>{if($('cnext').disabled){$('cnext').disabled=false;$('cdone').textContent=c.done||'정상입니다.'}},c);
  $('cnext').onclick=()=>{quiet?.();if(c.off)led(false);checking=false;$('card').hidden=true;sv.st=si+1;save();
    if(si+1>=PRACTICE.stages.length)return finish();if(!PRACTICE.stages[si+1].items.length)return check(si+1);begin()}};
const begin=()=>{modes();if(!sv.i&&!PRACTICE.stages[0].items.length&&!(sv.st>0))return check(0);if(!items[sv.i])return finish();msg(sv.mode==='guide'?'빨간 고리가 있는 구멍에 꽂으세요. 마우스를 올리면 이어진 구멍이 노랗게 보입니다.':'부품의 띠 색과 표시를 읽고 고르세요. 구멍 이름은 마우스를 올리면 보입니다.');reset();el.clientWidth<700?near():home();refresh();if(sv.mode==='guide'&&auto())pickUp(sv.i)};
const finish=()=>{const n=sv.miss+sv.hint,s=n<3?3:n<10?2:1,sec=Math.round((sv.ms+Date.now()-t0)/1000),b=sv.best[sv.mode];
  if(!sv.fin){sv.fin=1;if(!b||s>b.s||s===b.s&&sec<b.sec)sv.best[sv.mode]={s,sec};save()}
  $('play').hidden=true;$('final').hidden=false;const T=x=>`${Math.floor(x/60)}분 ${x%60}초`,B=sv.best[sv.mode];
  $('fres').textContent=`${'★'.repeat(s)}${'☆'.repeat(3-s)}  ${T(sec)}, 실수 ${sv.miss}번, 도움 ${sv.hint}번`;$('fbest').textContent=B?`${sv.mode==='guide'?'따라 하기':'도전'} 최고 기록: ${'★'.repeat(B.s)} ${T(B.sec)}`:'';
  if(!$('v3').children.length)finale($('v3'));good()};
addEventListener('visibilitychange',()=>{if(document.hidden){sv.ms+=Date.now()-t0;save()}t0=Date.now()});
addEventListener('pagehide',()=>{sv.ms+=Date.now()-t0;t0=Date.now();save()});
const size=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W)return;R.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix();draw()};
const ro=new ResizeObserver(size);ro.observe(el);size();
// 이어 하기
items.slice(0,sv.i).forEach(put);
const st=items[sv.i]?items[sv.i].si:PRACTICE.stages.length,pend=sv.i&&(sv.st||0)<st?st-1:-1; // 확인을 마치지 않은 단계가 있으면 거기서부터
if(pend>=0){modes();check(pend)}else begin();
window.__practice={items,sv,pickUp,tryAt,get cur(){return cur()},get leg(){return leg},screen(k){const q=(pads[k]||holeAt(k)).clone().project(cam),r=cv.getBoundingClientRect();return[r.left+(q.x+1)/2*r.width,r.top+(1-q.y)/2*r.height]},set turned(v){turned=v},get checking(){return checking}};
}
