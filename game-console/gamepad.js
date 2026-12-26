// 화면에서 하는 게임: 화소를 SVG 경로로 그리고, 단추와 키보드 입력을 게임기의 버튼 비트로 바꾼다. 제품 페이지와 조립 실습이 함께 쓴다.
// 1초에 바꾸는 횟수는 game.fps다. 게임은 화면에 보일 때만 진행한다
function gamePad(el,{game=new GapBounce(),sound=()=>{},onFrame=()=>{},screen=null}={}){
  const NAME=['왼쪽','오른쪽','B','A'],SIGN=['◀','▶','B','A'],BIT=[BUTTON.LEFT,BUTTON.RIGHT,BUTTON.B,BUTTON.A],KEY={ArrowLeft:0,ArrowRight:1,KeyX:2,KeyZ:3};
  if(!screen){el.insertAdjacentHTML('beforeend','<svg viewBox="-3 -3 134 70" role="img" aria-label="게임 화면" style="width:100%;height:auto;display:block;touch-action:none"><rect x="-3" y="-3" width="134" height="70" rx="4" fill="#0a0f14"/><path fill="#bfe9ff" shape-rendering="crispEdges"/></svg>');screen=el.querySelector('path')}
  const box=document.createElement('div');box.className='gpad';box.innerHTML=SIGN.map((s,i)=>`<button data-k="${i}" aria-label="${NAME[i]} 버튼">${s}</button>`).join('');el.append(box);
  if(!document.getElementById('gp-css'))document.head.insertAdjacentHTML('beforeend','<style id="gp-css">.gpad{display:grid;grid-template-columns:1fr 1fr .5fr 1fr 1fr;gap:10px;margin:12px 0}.gpad button{min-height:60px;font-size:22px;font-weight:700;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:30px;background:#2b2b2b;color:#fff;border-color:#2b2b2b;padding:4px}.gpad button:nth-child(n+3){background:#c8201c;border-color:#c8201c}.gpad button:nth-child(3){grid-column:4}.gpad button.down{outline:4px solid var(--ink);outline-offset:1px}</style>');
  let bits=0,tapped=0;const set=(i,v)=>{if(v){bits|=BIT[i];tapped|=BIT[i]}else bits&=~BIT[i];box.children[i].classList.toggle('down',!!v)};
  const B=e=>e.target.closest('[data-k]')?.dataset.k;
  box.onpointerdown=e=>{const k=B(e);if(k!==undefined){e.preventDefault();e.target.setPointerCapture?.(e.pointerId);set(+k,1)}};
  box.onpointerup=box.onpointercancel=box.onlostpointercapture=e=>{const k=B(e);if(k!==undefined)set(+k,0)};
  box.oncontextmenu=e=>e.preventDefault();
  box.onclick=e=>{const k=B(e);if(k!==undefined&&!e.detail)tapped|=BIT[k]}; // 키보드나 화면 낭독기로 누른 경우
  const typing=e=>/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName),down=e=>{const k=KEY[e.code];if(k===undefined||typing(e)||e.ctrlKey||e.metaKey||e.altKey||!visible)return;e.preventDefault();if(!e.repeat)set(k,1)},up=e=>{const k=KEY[e.code];if(k!==undefined)set(k,0)},blur=()=>{for(let i=0;i<4;i++)set(i,0)};
  addEventListener('keydown',down);addEventListener('keyup',up);addEventListener('blur',blur);
  let visible=true,on=true,last=0,acc=0;const io=new IntersectionObserver(([x])=>visible=x.isIntersecting);io.observe(screen.ownerSVGElement);
  const paint=()=>screen.setAttribute('d',GapBounce.path(game.fb));
  const step=()=>{game.frame(bits|tapped);tapped=0;if(game.beep)sound(...game.beep);paint();onFrame(game,bits)};
  const tick=t=>{if(!on)return;requestAnimationFrame(tick);if(!last)last=t;acc+=Math.min(250,t-last);last=t;if(!visible||document.hidden){acc=0;return}const T=1000/game.fps;if(acc<T-2)return;acc=Math.max(0,acc-T);if(acc>T)acc=0;step()};
  game.draw();paint();requestAnimationFrame(tick);
  return{game,step,paint,get bits(){return bits},press:(i,v)=>set(i,v),stop(){on=false;io.disconnect();removeEventListener('keydown',down);removeEventListener('keyup',up);removeEventListener('blur',blur)}};
}
