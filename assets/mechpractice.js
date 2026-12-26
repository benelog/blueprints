// 기계 제품의 3D 조립 실습. 다음에 끼울 부품을 고르고, 표시된 자리를 눌러 끼운다.
//   mechPractice({id,title,parts,steps,build,dir,after,rate})
//   build()가 stage(n,held)를 돌려주면 끼운 부품의 수나 들고 있는 부품이 바뀔 때마다 부른다. 완성한 부품들을 묶음 하나로 바꾸거나, 결과 {dir,on:[부품,…]}으로 카메라의 방향과 화면에 맞출 부품을 정한다
function mechPractice({id,title,parts,steps,build,dir=[-.55,.35,1],after,rate=1.5}){
const wrap=document.createElement('div');wrap.innerHTML=`${practiceHead(title)}
<main id="play"><section id="stage" aria-label="3D 조립대"></section>
<aside><div class="top"><strong id="stname"></strong><div class="prog"><i id="bar"></i></div><p class="note"><span id="count"></span> · <span id="miss"></span></p></div>
<div id="card" hidden><h2 id="ctitle"></h2><p id="ctext"></p><div id="cans" class="btns"></div><p id="cdone" class="good" aria-live="polite"></p><button id="cnext" class="go" hidden>다음 단계</button></div>
<div id="task"><h2 id="ptitle"></h2><p id="msg" aria-live="polite"></p><div class="btns"><button id="put" class="go" hidden>끼우기</button><button id="hint">부품 알려 주기</button></div><p id="pwhy" class="note"></p></div>${LESSON_HTML}</aside>
<div class="view"><button id="vh">전체 보기</button><button id="zi" aria-label="확대">＋</button><button id="zo" aria-label="축소">－</button></div><div id="tray" aria-label="부품 상자"></div></main>
<main id="final" class="band" hidden><div class="in"><h2>완성했습니다</h2><p class="big" id="fres"></p><p id="fbest"></p><p>${after}</p><div class="btns"><button id="frun">작동 보기</button><button data-mode="guide">따라 하기 다시</button><button data-mode="hard">도전하기</button><a class="cta" href="index.html#build">실제 조립 순서 보기</a></div></div></main>`;
document.body.prepend(...wrap.childNodes);
const P=byRef(parts),el=$('stage'),X=mechRenderer(el,parts,build),studio=X&&mechStudio(parts,build);
if(!X||!studio){el.innerHTML=NO3D;return}
el.style.background='linear-gradient(#e9eef5,#c3cddb)';el.style.background='linear-gradient(light-dark(#e9eef5,#23262b),light-dark(#c3cddb,#101215))';
const{S,M,H,R,cam,ctl}=X,order=steps.flatMap((s,i)=>s.add.map(r=>[r,i])),KEY='assembly-'+id;
let sv={mode:'guide',i:0,miss:0,hint:0,ask:false,best:{}};try{Object.assign(sv,JSON.parse(localStorage.getItem(KEY))||{})}catch{}if(!(sv.i<=order.length))sv.i=0;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(sv))}catch{}};
let first=true,held=null,run=false,q=0,last=0,queued=false,anim=null;const ghost=new THREE.MeshStandardMaterial({color:'#e0241c',emissive:'#e0241c',emissiveIntensity:.35,transparent:true,opacity:.4,depthWrite:false});let mark=null;
const frame=n=>{queued=false;const dt=Math.max(0,Math.min(.05,(n-last)/1000));last=n;if(run){q+=dt*rate;M.pose?.(q,M.params||{});draw()}if(anim&&!anim(n))anim=null;if(fly&&!fly(n))fly=null;if(anim||mark||fly){if(mark)ghost.opacity=calm3()?.45:.35+.2*Math.sin(n/220);draw()}R.render(S,cam)};
const draw=()=>{if(!queued){queued=true;requestAnimationFrame(frame)}};ctl.addEventListener('change',draw);
let shown=null,fly=null;const aim=()=>{const l=shown?.on.map(r=>H[r]);return l?[sphereOf(l).center,fitCam(cam,l,shown.dir,.9)]:[X.all.center,fitCam(cam,Object.values(H),dir,.9)]};
const view=()=>{const[c,p]=aim();fly=null;ctl.target.copy(c);cam.position.copy(p);ctl.update();draw()};
// 장면이 바뀌면 카메라를 새 방향까지 모형의 둘레로 돌린다
const stage=()=>{const v=M.stage?.(sv.ask?sv.i-1:sv.i,held),old=shown;if(!v)return;shown=v;if(first||JSON.stringify(v)===JSON.stringify(old))return;
  const[c,p]=aim(),sp=v=>new THREE.Spherical().setFromVector3(v),c0=ctl.target.clone(),a=sp(cam.position.clone().sub(c0)),b=sp(p.sub(c)),t=performance.now(),turn=Math.atan2(Math.sin(b.theta-a.theta),Math.cos(b.theta-a.theta));
  fly=n=>{const u=calm3()?1:Math.max(0,Math.min(1,(n-t)/700)),k=u*u*(3-2*u),m=(x,y)=>x+(y-x)*k;ctl.target.lerpVectors(c0,c,k);cam.position.setFromSpherical(new THREE.Spherical(m(a.radius,b.radius),m(a.phi,b.phi),a.theta+turn*k)).add(ctl.target);ctl.update();return u<1};draw()};
const unmark=()=>{if(mark){S.remove(mark);mark=null}};
const show=()=>{order.forEach(([r],i)=>{H[r].visible=i<sv.i;H[r].position.set(0,0,0)});unmark();held=null;$('put').hidden=true;stage();draw()};
const step=()=>order[Math.min(sv.i,order.length-1)][1],say=(t,c='')=>{$('msg').textContent=t;$('msg').className=c};
const stat=()=>{$('stname').textContent=`${step()+1}단계 / ${steps.length}: ${steps[step()].name}`;$('bar').style.width=sv.i/order.length*100+'%';$('count').textContent=`${sv.i} / ${order.length}개`;$('miss').textContent=`실수 ${sv.miss}번, 도움 ${sv.hint}번`;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===sv.mode))};
// 부품 상자: 이번 부품과 뒤에 쓸 부품을 섞어 보여준다
const tray=()=>{const next=order[sv.i][0],rest=order.slice(sv.i+1).map(o=>o[0]).slice(0,5),l=[next,...rest].sort((a,b)=>(a.charCodeAt(0)*31+a.charCodeAt(a.length-1)*17+a.length)%23-(b.charCodeAt(0)*31+b.charCodeAt(b.length-1)*17+b.length)%23||a.localeCompare(b));
  $('tray').innerHTML=l.map(r=>`<button data-r="${r}" class="${sv.mode==='guide'&&r===next?'next':''}"><canvas width="212" height="160"></canvas><span>${P[r].n}</span></button>`).join('');$('tray').querySelectorAll('button').forEach(b=>studio.pic(b.querySelector('canvas'),b.dataset.r));reveal()};
// 좁은 화면에서 강조한 부품이 상자의 화면 밖에 있으면 보이게 옮긴다
const reveal=()=>{const t=$('tray'),b=t.querySelector('.next');t.scrollLeft=b?b.offsetLeft-t.offsetLeft-(t.clientWidth-b.offsetWidth)/2:0};
const ask=()=>{const[r]=order[sv.i];stage();showLesson(step());$('card').hidden=true;$('task').hidden=false;stat();tray();$('hint').hidden=sv.mode==='guide';$('ptitle').textContent=sv.mode==='guide'?P[r].n:'다음 부품 고르기';say(sv.mode==='guide'?'부품 상자에서 이 부품을 고르세요.':P[r].how||P[r].d);$('pwhy').textContent=sv.mode==='guide'?P[r].d:''};
const hold=r=>{held=r;const h=H[r];stage();$('tray').querySelectorAll('button').forEach(b=>b.classList.toggle('held',b.dataset.r===r));h.visible=true;h.position.set(0,0,0);unmark();mark=h.clone(true);mark.traverse(o=>{if(o.isMesh)o.material=ghost});S.add(mark);const e=h.userData.ex.clone(),far=(shown?sphereOf(shown.on.map(r=>H[r])):X.all).radius*.3;if(e.length()<far)e.setLength(far);if(!e.length())e.set(0,X.all.radius*.4,0);h.position.copy(e);$('put').hidden=false;say((P[r].how||'표시된 자리에 끼웁니다.')+' 빨간 자리나 끼우기 단추를 누르세요.');draw()};
const put=()=>{if(!held||anim)return;const r=held,h=H[r],a=h.position.clone(),t=performance.now();held=null;$('put').hidden=true;
  anim=n=>{const u=calm3()?1:Math.min(1,(n-t)/450);h.position.copy(a).multiplyScalar(1-u*u*(3-2*u));if(u<1)return true;unmark();const was=step();sv.i++;save();if(sv.i>=order.length||step()!==was)quiz(was);else ask();return false};draw()};
const choose=r=>{if(anim)return;if(r===order[sv.i][0])return hold(r);sv.miss++;save();stat();const s=order.find(o=>o[0]===r)[1];say(`${P[r].n}은(는) ${s===step()?'이 단계의 뒤쪽에서':`${s+1}단계에서`} 끼웁니다. 지금 필요한 부품을 다시 고르세요.`.replace(/은\(는\)/,(P[r].n.replace(/ ?\(.*$/,'').charCodeAt(P[r].n.replace(/ ?\(.*$/,'').length-1)-44032)%28>0?'은':'는'),'bad')};
const quiz=i=>{const c=steps[i].check;stat();if(!c)return next();sv.ask=true;save();showLesson(i,true);$('task').hidden=true;$('card').hidden=false;$('ctitle').textContent=`${steps[i].name} 확인`;$('ctext').textContent=c.q;$('cdone').textContent='';$('cnext').hidden=true;$('cnext').textContent=sv.i>=order.length?'완성':'다음 단계';
  $('cans').innerHTML=c.a.map((t,k)=>`<button data-k="${k}">${t}</button>`).join('');$('cans').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(+b.dataset.k===c.ok){$('cans').querySelectorAll('button').forEach(x=>x.disabled=true);b.setAttribute('aria-pressed',true);$('cdone').textContent='맞습니다. '+c.why;$('cnext').hidden=false}else{b.disabled=true;sv.miss++;save();stat();$('cdone').textContent='다시 생각해 보세요.'}}};
const next=()=>{sv.ask=false;save();sv.i>=order.length?finish():ask()};$('cnext').onclick=next;
const finish=()=>{stat();stage();$('tray').innerHTML='';$('task').hidden=$('card').hidden=true;$('final').hidden=false;const s=sv.miss*2+sv.hint,b=sv.best[sv.mode];if(b===undefined||s<b)sv.best[sv.mode]=s;save();$('fres').textContent=`실수 ${sv.miss}번, 도움 ${sv.hint}번`;$('fbest').textContent=`${sv.mode==='guide'?'따라 하기':'도전'} 최고 기록은 감점 ${sv.best[sv.mode]}점입니다. 실수는 2점, 도움은 1점입니다.`;run=!calm3();$('frun').textContent=run?'작동 정지':'작동 보기';draw()};
$('frun').onclick=()=>{run=!run;$('frun').textContent=run?'작동 정지':'작동 보기';last=performance.now();draw();el.scrollIntoView({block:'nearest'})};if(!M.pose)$('frun').hidden=true;
$('tray').onclick=e=>{const b=e.target.closest('button');if(b)choose(b.dataset.r)};$('put').onclick=put;$('hint').onclick=()=>{sv.hint++;save();stat();$('tray').querySelector(`[data-r="${order[sv.i][0]}"]`).classList.add('next');reveal()};
X.onTap(e=>{if(mark&&X.hit(e,[mark])!==null)put()});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{sv={...sv,mode:b.dataset.mode,i:0,miss:0,hint:0,ask:false};save();run=false;q=0;M.pose?.(0,M.params||{});$('final').hidden=true;show();ask()});
$('vh').onclick=view;const zoom=k=>()=>{cam.position.sub(ctl.target).multiplyScalar(k).add(ctl.target);ctl.update();draw()};$('zi').onclick=zoom(.85);$('zo').onclick=zoom(1.18);
new ResizeObserver(()=>{const W=el.clientWidth,h=el.clientHeight;if(!W)return;R.setSize(W,h);cam.aspect=W/h;cam.updateProjectionMatrix();if(first){first=false;view()}draw()}).observe(el);
show();if(sv.i>=order.length&&!sv.ask)finish();else if(sv.ask&&sv.i)quiz(order[sv.i-1][1]);else ask();
}
