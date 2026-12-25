// 모든 페이지가 함께 쓰는 탐색: 설계도 전환 메뉴, 목차의 현재 위치, 이전/다음 설계도.
// 링크는 HTML에 이미 있으므로 이 파일이 없어도 이동할 수 있다. blueprints.js 다음에 불러온다.
{
const root=new URL('../',document.currentScript.src).href,url=p=>root+p;
const doc=document.documentElement,here=location.href.replace(/[?#].*/,'').replace(/\/$/,'/index.html');
const cur=BLUEPRINTS.findIndex(b=>here===url(b.path)||here===url(b.game));

// ── 펼침 메뉴: 바깥을 누르거나 Esc를 누르거나 초점이 나가면 닫힌다 ──
const menus=[];
const menu=(btn,panel)=>{
  const set=on=>{panel.hidden=!on;btn.setAttribute('aria-expanded',on);if(on){menus.forEach(m=>m.panel!==panel&&m.set(false));
    panel.style.maxHeight=Math.max(200,innerHeight-panel.getBoundingClientRect().top-16)+'px';panel.scrollTop=0;
    const c=panel.querySelector('[aria-current]');if(c)panel.scrollTop=c.getBoundingClientRect().top-panel.getBoundingClientRect().top-60}};
  menus.push({btn,panel,set});set(false);
  btn.addEventListener('click',()=>set(panel.hidden));
  const out=e=>{if(e.relatedTarget&&!panel.contains(e.relatedTarget)&&!btn.contains(e.relatedTarget))set(false)};
  btn.addEventListener('focusout',out);panel.addEventListener('focusout',out);
  panel.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
};
document.addEventListener('pointerdown',e=>menus.forEach(m=>{if(!m.panel.hidden&&!m.panel.contains(e.target)&&!m.btn.contains(e.target))m.set(false)}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menus.forEach(m=>{if(!m.panel.hidden){const inside=m.panel.contains(document.activeElement);m.set(false);if(inside)m.btn.focus()}})});
const toButton=(html,id)=>{const b=document.createElement('button');b.type='button';b.className='menubtn';b.innerHTML=html;b.setAttribute('aria-controls',id);return b};

// ── 설계도 전환 메뉴, 공통 기초 메뉴 ──
const FIELDS=[['전자','전자'],['기계','기계'],['전자+기계','전자와 기계']],at0=p=>here===url(p)?' aria-current="page"':'';
const BASICS=[['basics/index.html','전자 기초','회로 이론, 부품, 측정과 납땜'],['mechanics/index.html','기계 기초','힘과 토크, 기계요소, 재료, 공차']];
const item=(b,i)=>`<li${i===cur?' class="cur"':''}><a class="go1" href="${url(b.path)}"${at0(b.path)}><img src="${url(b.cover)}" alt="" width="64" height="40" loading="lazy"><span><b>${b.title}</b><small>${b.category} · ${b.level.split('.')[0]}</small></span></a>${b.game?`<a class="go2" href="${url(b.game)}"${at0(b.game)} aria-label="${b.title} 조립 게임">게임</a>`:''}</li>`;
document.querySelectorAll('a[data-menu]').forEach((a,n)=>{
  const id='bpmenu'+n,btn=toButton(a.innerHTML,id),panel=document.createElement('div'),basics=a.dataset.menu==='basics';
  panel.id=id;panel.className='menupanel '+(basics?'basmenu':'bpmenu');
  panel.innerHTML=basics?'<ul>'+BASICS.map(([p,t,d])=>`<li><a href="${url(p)}"${at0(p)}><b>${t}</b><small>${d}</small></a></li>`).join('')+'</ul>'
    :'<div class="cols3">'+FIELDS.map(([f,t])=>`<section><h2>${t}</h2><ul>${BLUEPRINTS.map((b,i)=>b.field===f?item(b,i):'').join('')}</ul></section>`).join('')+`</div><p><a href="${url('index.html#blueprints')}">설계도 목록 전체 보기</a></p>`;
  if(basics&&panel.querySelector('[aria-current]'))btn.setAttribute('aria-current','true');
  a.replaceWith(btn);btn.after(panel);menu(btn,panel);
});

// ── 목차: 지금 읽는 부분을 표시하고, 넘치면 전체 목차 단추를 보여준다 ──
const toc=document.querySelector('nav.toc');let spy=()=>{};
if(toc){
  const row=toc.querySelector('.in'),links=[...row.querySelectorAll('a[href^="#"]')],secs=links.map(a=>document.getElementById(a.hash.slice(1)));
  const btn=toButton('목차','tocmenu'),panel=document.createElement('div');panel.id='tocmenu';panel.className='menupanel tocmenu';
  panel.innerHTML='<ol>'+links.map((a,i)=>{const h=secs[i].querySelector('h2').textContent;return `<li><a href="${a.hash}"><b>${a.textContent}</b>${h===a.textContent?'':`<small>${h}</small>`}</a></li>`}).join('')+'</ol>'
    +[...row.querySelectorAll('.out')].map(a=>`<p><a href="${a.href}">${a.textContent}</a></p>`).join('');
  toc.prepend(btn,panel);menu(btn,panel);
  const plinks=[...panel.querySelectorAll('li a')];let now=-1;
  const edges=()=>{row.classList.toggle('more-l',row.scrollLeft>4);row.classList.toggle('more-r',row.scrollLeft+row.clientWidth<row.scrollWidth-4)};
  const fit=()=>{btn.hidden=true;btn.hidden=row.scrollWidth<=row.clientWidth+1;edges()};
  spy=()=>{
    const line=toc.offsetHeight*2+innerHeight*.2,end=scrollY>0&&scrollY+innerHeight>=doc.scrollHeight-4;
    let i=-1;secs.forEach((s,k)=>{if(s.getBoundingClientRect().top<=line)i=k});if(end)i=secs.length-1;
    // 첫 부분이 아직 화면 아래에 있으면 아무것도 표시하지 않는다
    if(i===now)return;now=i;
    [links,plinks].forEach(l=>l.forEach((a,k)=>k===i?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')));
    const a=links[i];row.scrollLeft=a?a.offsetLeft-row.offsetLeft-(row.clientWidth-a.offsetWidth)/2:0;
  };
  row.addEventListener('scroll',edges,{passive:true});addEventListener('resize',fit);document.fonts?.ready.then(fit);fit();
}

// ── 좁은 화면에서는 내려 읽는 동안 상단 바를 접고, 올리면 다시 보여준다 ──
const bar=document.querySelector('.sitebar'),small=matchMedia('(max-width:760px),(max-height:560px)');let last=scrollY,wait=false;
const onScroll=()=>{wait=false;const y=scrollY,d=y-last;
  if(bar&&Math.abs(d)>6){const busy=menus.some(m=>!m.panel.hidden)||bar.contains(document.activeElement);
    doc.classList.toggle('barup',small.matches&&d>0&&y>120&&!busy);last=y}
  spy()};
const queue=()=>{if(!wait){wait=true;requestAnimationFrame(onScroll)}};
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('load',queue);
bar?.addEventListener('focusin',()=>doc.classList.remove('barup'));spy();

// ── 이전/다음: 전자 기초, 전자 제품, 기계 기초, 기계 제품, 설계 방법 순서 ──
const foot=document.querySelector('footer .in'),doc2=(path,title,kind)=>({path,title,kind}),mech=BLUEPRINTS.findIndex(b=>b.field==='기계');
const seq=[doc2('basics/index.html','전자 기초','시작하기 전에'),...BLUEPRINTS.slice(0,mech),doc2('mechanics/index.html','기계 기초','시작하기 전에'),...BLUEPRINTS.slice(mech),doc2('design/index.html','새 기기 설계 방법','직접 설계하기')],at=seq.findIndex(b=>here===url(b.path));
if(foot&&at>=0){
  const card=(b,k,t)=>b?`<a class="${k}" href="${url(b.path)}"><small>${b.kind||t}</small><b>${b.title}</b></a>`:'';
  foot.insertAdjacentHTML('afterbegin',`<nav class="pager" aria-label="이전 다음 문서">${card(seq[at-1],'prev','이전 설계도')}${card(seq[at+1],'next','다음 설계도')}</nav>`);
}
}
