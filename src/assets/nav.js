// 모든 페이지가 함께 쓰는 탐색: 설계도 전환 메뉴, 목차의 현재 위치, 이전/다음 설계도.
// 링크는 HTML에 이미 있으므로 이 파일이 없어도 이동할 수 있다. blueprints.js 다음에 불러온다.
// light-dark(밝은 색, 어두운 색)를 모르는 브라우저(Safari 17.4 이하 등)에서는 페이지의 style과 SVG 속성을 밝은 색으로 바꾼다. 나중에 그린 그림도 화면에 나오기 전에 바꾼다
if(!CSS.supports('color','light-dark(red,red)')){
  const has=s=>s.includes('light-dark('),fix=s=>s.replace(/light-dark\(([^(),]+),[^()]+\)/g,'$1');
  const one=e=>{if(e.tagName==='STYLE'){if(has(e.textContent))e.textContent=fix(e.textContent)}else for(const a of [...e.attributes])if(has(a.value))e.setAttribute(a.name,fix(a.value))};
  const all=e=>{if(e.nodeType!==1)return;one(e);e.querySelectorAll('*').forEach(one)};all(document.documentElement);
  new MutationObserver(l=>l.forEach(m=>m.type==='attributes'?one(m.target):m.addedNodes.forEach(all))).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['style','fill','stroke','stop-color']});
}
{
const root=new URL('../',document.currentScript.src).href,url=p=>root+p;
const doc=document.documentElement,here=location.href.replace(/[?#].*/,'').replace(/\/$/,'/index.html');
const cur=BLUEPRINTS.findIndex(b=>here===url(b.path)||here===url(b.practice));

// ── 펼침 메뉴: 바깥을 누르거나 Esc를 누르거나 초점이 나가면 닫힌다 ──
const menus=[];
const menu=(btn,panel)=>{
  const set=on=>{panel.hidden=!on;btn.setAttribute('aria-expanded',on);if(on){menus.forEach(m=>m.panel!==panel&&m.set(false));
    panel.style.maxHeight=Math.max(200,innerHeight-panel.getBoundingClientRect().top-16)+'px';panel.scrollTop=0;
    const c=panel.querySelector('[aria-current]');if(c)panel.scrollTop=c.getBoundingClientRect().top-panel.getBoundingClientRect().top-80}};
  menus.push({btn,panel,set});set(false);
  btn.addEventListener('click',()=>set(panel.hidden));
  const out=e=>{if(e.relatedTarget&&!panel.contains(e.relatedTarget)&&!btn.contains(e.relatedTarget))set(false)};
  btn.addEventListener('focusout',out);panel.addEventListener('focusout',out);
  panel.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
};
document.addEventListener('pointerdown',e=>menus.forEach(m=>{if(!m.panel.hidden&&!m.panel.contains(e.target)&&!m.btn.contains(e.target))m.set(false)}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menus.forEach(m=>{if(!m.panel.hidden){const inside=m.panel.contains(document.activeElement);m.set(false);if(inside)m.btn.focus()}})});
// ── 언어 선택: /ko/와 /en/의 같은 페이지로 이동한다. 고른 언어는 언어가 없는 주소로 들어올 때 쓴다 ──
const site=root.match(/^(.*\/)(ko|en)\/$/),head=document.querySelector('.sitebar,.gh0');
if(site&&head){
  const box=document.createElement('div');box.className='lang';box.setAttribute('role','group');box.setAttribute('aria-label','언어');
  box.innerHTML=[['ko','\uD55C\uAD6D\uC5B4','\uD55C'],['en','English','EN']].map(([l,n,k])=>`<a lang="${l}" hreflang="${l}" href="${site[1]+l}/"${l===site[2]?' aria-current="true"':''} aria-label="${n}"><span>${n}</span><span>${k}</span></a>`).join('');
  const aim=()=>box.querySelectorAll('a').forEach(a=>{a.href=site[1]+a.lang+'/'+location.href.slice(root.length)});aim();
  box.addEventListener('pointerdown',aim);box.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;aim();try{localStorage.setItem('lang',a.lang)}catch{}});
  head.classList.contains('gh0')?head.querySelector('nav').after(box):head.append(box);
}
const toButton=(html,id)=>{const b=document.createElement('button');b.type='button';b.className='menubtn';b.innerHTML=html;b.setAttribute('aria-controls',id);return b};

// ── 설계도 전환 메뉴, 공통 기초 메뉴 ──
// 공통 기초는 절마다 페이지가 있으므로 폴더로 비교한다
const inBook=b=>here.startsWith(url(b.path.replace('index.html','')));
const at0=p=>here===url(p)?' aria-current="page"':'',has=f=>BLUEPRINTS.some(b=>b.fields.includes(f));
const item=(b,i)=>`<li${i===cur?' class="cur"':''}><a class="go1" href="${url(b.path)}"${at0(b.path)}><img src="${url(b.cover)}" alt="" width="64" height="40" loading="lazy"><span><b>${b.title}</b><small>${b.fields.map(f=>'#'+f).join(' ')} · ${b.level.split('.')[0]}</small></span></a>${b.practice?`<a class="go2" href="${url(b.practice)}"${at0(b.practice)} aria-label="${b.title} 조립 실습">실습</a>`:''}</li>`;
document.querySelectorAll('a[data-menu]').forEach((a,n)=>{
  const id='bpmenu'+n,btn=toButton(a.innerHTML,id),panel=document.createElement('div'),basics=a.dataset.menu==='basics';
  panel.id=id;panel.className='menupanel '+(basics?'basmenu':'bpmenu');
  panel.innerHTML=basics?'<ul>'+BASICS.map(b=>`<li><a href="${url(b.path)}"${at0(b.path)||(inBook(b)?' aria-current="true"':'')}><b>${b.title}</b><small>${b.small}</small></a></li>`).join('')+'</ul>'
    :'<div class="menufind"><input class="search" type="search" aria-label="설계도 검색" placeholder="이름이나 부품으로 찾기" autocomplete="off" enterkeyhint="search"></div><div class="menutags" role="group" aria-label="분야로 고르기">'+['전체',...FIELDS.filter(has)].map((f,i)=>`<button type="button" aria-pressed="${!i}">${i?'#'+f:f}</button>`).join('')+`</div><ul class="cols3">${BLUEPRINTS.map(item).join('')}</ul><p class="none" role="status"></p><p><a href="${url('index.html#blueprints')}">설계도 목록 전체 보기</a></p>`;
  // 헤더에 지금 있는 자리를 표시한다. 조립 실습의 메뉴 이름은 "다른 제품"이므로 표시하지 않는다
  if(basics?panel.querySelector('[aria-current]'):cur>=0&&a.closest('.sitebar'))btn.setAttribute('aria-current','true');
  // 고른 분야의 해시태그가 붙고 검색어가 들어 있는 제품만 보여 준다
  const tags=[...panel.querySelectorAll('.menutags button')],rows=[...panel.querySelectorAll('.cols3 li')],input=panel.querySelector('.search'),none=panel.querySelector('.none');let tag='';
  const sift=()=>{const list=findBlueprints(input.value).filter(b=>!tag||b.fields.includes(tag));rows.forEach((li,i)=>li.hidden=!list.includes(BLUEPRINTS[i]));none.textContent=list.length?'':'조건에 맞는 설계도가 없습니다.'};if(input)input.oninput=()=>{sift();panel.scrollTop=0};
  tags.forEach((t,k)=>t.onclick=()=>{tags.forEach(x=>x.setAttribute('aria-pressed',x===t));tag=k?t.textContent.slice(1):'';sift()});
  a.replaceWith(btn);btn.after(panel);menu(btn,panel);
});

// ── 목차: 문서는 왼쪽(.side), 제품은 위쪽(nav.toc)에 있다. 자리가 부족하면 둘 다 헤더 아래의 단추 하나로 접고, 단추에 지금 읽는 부분을 보여 준다 ──
const side=document.querySelector('.side'),toc=side||document.querySelector('nav.toc');let spy=()=>{};
if(toc){
  const row=toc.querySelector('.in'),links=[...toc.querySelectorAll(side?'ol>li>a[href^="#"]':'.in a[href^="#"]')],secs=links.map(a=>document.getElementById(a.hash.slice(1)));
  const btn=toButton('<span>목차</span><b></b>','tocmenu'),name=btn.querySelector('b');let panel,plinks=[],now=-1;
  if(side){panel=side.querySelector('.sidein');panel.classList.add('menupanel')}
  else{panel=document.createElement('div');panel.className='menupanel tocmenu';
    panel.innerHTML='<ol>'+links.map((a,i)=>{const h=secs[i].querySelector('h2').textContent;return `<li><a href="${a.hash}"><b>${a.textContent}</b>${h===a.textContent?'':`<small>${h}</small>`}</a></li>`}).join('')+'</ol>'
      +[...row.querySelectorAll('.out')].map(a=>`<p><a href="${a.href}">${a.textContent}</a></p>`).join('');plinks=[...panel.querySelectorAll('li a')]}
  panel.id='tocmenu';toc.prepend(btn);if(!side)btn.after(panel);menu(btn,panel);
  // 왼쪽 목차가 화면보다 길면 지금 읽는 항목이 보이게 민다
  const reveal=a=>{if(!a||!side||btn.offsetParent)return;const y=a.offsetTop,h=a.offsetHeight;if(y<panel.scrollTop+20||y+h>panel.scrollTop+panel.clientHeight-20)panel.scrollTop=y-panel.clientHeight/2};
  const page=side?.querySelector('ol [aria-current]');if(page){name.textContent=page.textContent;reveal(page)}
  if(!side){const fit=()=>{toc.classList.remove('fold');toc.classList.toggle('fold',row.scrollWidth>row.clientWidth+1)};addEventListener('resize',fit);document.fonts?.ready.then(fit);fit()}
  if(links.length)spy=()=>{
    const line=110+innerHeight*.2,end=scrollY>0&&scrollY+innerHeight>=doc.scrollHeight-4;
    let i=-1;secs.forEach((s,k)=>{if(s.getBoundingClientRect().top<=line)i=k});if(end)i=secs.length-1;
    // 첫 부분이 아직 화면 아래에 있으면 아무것도 표시하지 않는다
    if(i===now)return;now=i;name.textContent=links[i]?.textContent||'';
    [links,plinks].forEach(l=>l.forEach((a,k)=>k===i?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')));reveal(links[i]);
  };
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

// ── 이전/다음: 절마다 나눈 페이지에는 빌드가 넣은 링크가 있다. 왼쪽 목차가 있는 문서는 본문의 끝에, 제품은 푸터의 위쪽에 둔다. 제품은 목록 순서, 공통 기초는 그 분야를 대표로 하는 첫 제품 앞, 공구 안내와 설계 방법은 끝 ──
const foot=document.querySelector('footer .in'),left=[...BASICS],doc2=b=>({...b,kind:'시작하기 전에'});
const seq=BLUEPRINTS.flatMap(b=>{const k=left.findIndex(x=>x.field===b.fields[0]);return k<0?[b]:[doc2(left.splice(k,1)[0]),b]});
seq.push(...left.map(doc2),{path:'workshop/index.html',title:'공구 안내',kind:'만들 준비'},{path:'housing/index.html',title:'하우징 제작 안내',kind:'만들 준비'},{path:'design/index.html',title:'새 기기 설계 방법',kind:'직접 설계하기'},{path:'books/index.html',title:'추천 도서',kind:'더 읽을 책'});
const at=seq.findIndex(b=>here===url(b.path));
if(foot&&at>=0&&!document.querySelector('.pager')){
  const card=(b,k,t)=>b?`<a class="${k}" href="${url(b.path)}"><small>${b.kind||t}</small><b>${b.title}</b></a>`:'';
  const body=document.querySelector('.docbody');(body||foot).insertAdjacentHTML(body?'beforeend':'afterbegin',`<nav class="pager" aria-label="이전 다음 문서">${card(seq[at-1],'prev','이전 설계도')}${card(seq[at+1],'next','다음 설계도')}</nav>`);
}
// ── 관련 제품: 제품 페이지의 푸터 앞에 둔다. 이전/다음에 나오는 제품은 되도록 제외한다 ──
if(foot&&BLUEPRINTS.includes(seq[at])){
  const last=document.querySelector('main')?.lastElementChild;
  foot.closest('footer').insertAdjacentHTML('beforebegin',`<section class="band related${last?.matches('.panel')?'':' panel'}" aria-labelledby="relatedh"><div class="in"><h2 id="relatedh">함께 볼 설계도</h2><ul>${relatedTo(seq[at],[seq[at-1],seq[at+1]]).map(b=>`<li><a href="${url(b.path)}"><img src="${url(b.cover)}" alt="" width="128" height="80" loading="lazy"><span><b>${b.title}</b><small>${b.fields.map(f=>'#'+f).join(' ')} · ${b.level.split('.')[0]}</small></span></a></li>`).join('')}</ul></div></section>`);
}
}
