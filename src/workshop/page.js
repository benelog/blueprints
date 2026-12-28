{
const $=i=>document.getElementById(i),slug=b=>b.path.split('/')[0],T=Object.fromEntries(TOOLS.map(t=>[t.id,t])),ids=s=>s?s.split(' '):[];
const items=BLUEPRINTS.filter(b=>NEEDS[slug(b)]).map(b=>({b,...NEEDS[slug(b)]})),link=x=>`<a href="../${slug(x.b)}/index.html#parts">${x.b.title}</a>`;
// 묶음에 들어 있지 않은 공구는 제품 이름 뒤에 붙인다
const withExtra=x=>{const k=ids(x.k),e=ids(x.need).filter(t=>!ids(T[t].k).some(q=>k.includes(q)));return link(x)+(e.length?` (+ ${e.map(t=>T[t].n).join(', ')})`:'')};
$('kits').innerHTML=Object.entries(KITS).map(([k,K])=>{const only=items.filter(x=>x.k===k);
  return `<article><h3>${K.n}</h3><p>${K.d}</p><p><strong>공구</strong> ${TOOLS.filter(t=>ids(t.k).includes(k)).map(t=>`<a href="#t-${t.id}">${t.n}</a>`).join(', ')}</p><p>${K.first}</p>${only.length?`<p><strong>이 묶음으로 만드는 제품</strong> ${only.map(withExtra).join(', ')}</p>`:''}</article>`}).join('');
const mix=new Map();for(const x of items)if(ids(x.k).length>1)mix.set(x.k,[...mix.get(x.k)||[],x]);
$('mixes').innerHTML=[...mix].map(([k,l])=>`<tr><td>${ids(k).map(q=>KITS[q].n).join(' + ')}</td><td>${l.map(withExtra).join(', ')}</td></tr>`).join('');
$('tlist').innerHTML=Object.entries(KITS).map(([k,K])=>`<h3 class="gh">${K.n}</h3><div class="tools">${TOOLS.filter(t=>ids(t.k)[0]===k).map(t=>{const use=items.filter(x=>ids(x.need).includes(t.id)),may=items.filter(x=>ids(x.opt).includes(t.id));
  return `<article id="t-${t.id}"><canvas class="pic" data-pic="${t.id}" width="640" height="360" tabindex="0" role="img" aria-label="${t.n} 3D 그림"></canvas><h4>${t.n}</h4><p>${t.use}</p><dl><dt>규격</dt><dd>${t.spec}</dd><dt>대신 쓸 것</dt><dd>${t.alt}</dd><dt>흔한 실수</dt><dd>${t.bad}</dd></dl>${t.more?`<p><a href="${t.more[0]}">${t.more[1]}</a></p>`:''}<details><summary>쓰는 제품</summary><p>${use.map(link).join(', ')}</p>${may.length?`<p><strong>만드는 방법에 따라 쓰는 제품</strong> ${may.map(link).join(', ')}</p>`:''}</details></article>`}).join('')}</div>`).join('');
partPictures(toolStudio(),$('tlist'));
// 왼쪽 목차: 공구별 안내를 읽는 동안 공구의 이름을 펼친다
document.querySelector('.side ol a[href="#tools"]')?.insertAdjacentHTML('afterend',`<ul class="sub">${Object.keys(KITS).flatMap(k=>TOOLS.filter(t=>ids(t.k)[0]===k)).map(t=>`<li><a href="#t-${t.id}">${t.n}</a></li>`).join('')}</ul>`);
// ── 가진 공구로 제품 찾기 ── 반드시 쓰는 공구(need)에서 가진 공구를 빼고 남은 수로 나눈다. 가진 공구는 id의 배열로 저장한다
{const KEY='my-tools',kit=k=>TOOLS.filter(t=>ids(t.k).includes(k)).map(t=>t.id),tool=t=>`<a href="#t-${t}">${T[t].n}</a>`;
let own=new Set();try{own=new Set(JSON.parse(localStorage.getItem(KEY)).filter(t=>T[t]))}catch{}
const full=k=>kit(k).every(t=>own.has(t)),lack=x=>ids(x.need).filter(t=>!own.has(t));
$('fill').innerHTML=Object.entries(KITS).map(([k,K])=>`<button type="button" data-k="${k}">${K.n}</button>`).join('');
$('picks').innerHTML=Object.entries(KITS).map(([k,K])=>`<fieldset><legend>${K.n}</legend>${TOOLS.filter(t=>ids(t.k)[0]===k).map(t=>`<label><input type="checkbox" value="${t.id}">${t.n}</label>`).join('')}</fieldset>`).join('');
const card=x=>{const may=ids(x.opt).filter(t=>!own.has(t));return `<li><img src="../${x.b.cover}" alt="" width="112" height="70" loading="lazy"><div>${link(x)}<small>${x.b.level.split('.')[0]}</small>${x.d&&own.has('drill')?`<small>드릴 날 ${x.d.join(', ')}mm</small>`:''}${may.length?`<small>만드는 방법에 따라 더 쓰는 공구: ${may.map(t=>T[t].n).join(', ')}</small>`:''}</div></li>`};
const draw=()=>{
  for(const i of $('picks').querySelectorAll('input'))i.checked=own.has(i.value);
  for(const b of $('fill').children)b.setAttribute('aria-pressed',full(b.dataset.k));
  $('clear').disabled=!own.size;
  const all=items.map(x=>({x,l:lack(x)})),ready=all.filter(o=>!o.l.length),one=all.filter(o=>o.l.length===1),far=all.filter(o=>o.l.length>1).sort((a,b)=>a.l.length-b.l.length);
  $('count').textContent=own.size?`만들 수 있는 제품 ${ready.length}개, 공구 하나가 부족한 제품 ${one.length}개`:'가진 공구를 표시하세요.';
  $('ready').innerHTML=ready.length?`<h3 class="gh">만들 수 있는 제품</h3><ul class="found">${ready.map(o=>card(o.x)).join('')}</ul>`:'';
  // 더 많은 제품을 만들 수 있게 하는 공구부터 보여 준다
  const by=new Map();for(const o of one)by.set(o.l[0],[...by.get(o.l[0])||[],o.x]);
  $('near').innerHTML=own.size&&by.size?`<h3 class="gh">공구 하나를 더하면 만들 수 있는 제품</h3><table class="stack"><thead><tr><th>더할 공구</th><th>제품</th></tr></thead><tbody>${[...by].sort((a,b)=>b[1].length-a[1].length).map(([t,l])=>`<tr><td>${tool(t)}</td><td>${l.map(link).join(', ')}</td></tr>`).join('')}</tbody></table>`:'';
  const open=$('far').querySelector('details')?.open;
  $('far').innerHTML=own.size&&far.length?`<details${open?' open':''}><summary>공구가 둘 이상 부족한 제품</summary><table class="stack"><thead><tr><th>제품</th><th>부족한 공구</th></tr></thead><tbody>${far.map(o=>`<tr><td>${link(o.x)}</td><td>${o.l.map(tool).join(', ')}</td></tr>`).join('')}</tbody></table></details>`:''};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...own]))}catch{}draw()};
$('picks').onchange=e=>{own[e.target.checked?'add':'delete'](e.target.value);save()};
// 묶음을 지울 때 모두 표시된 다른 묶음의 공구는 남긴다
$('fill').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(!k)return;if(full(k)){const keep=Object.keys(KITS).filter(q=>q!==k&&full(q)).flatMap(kit);kit(k).forEach(t=>keep.includes(t)||own.delete(t))}else kit(k).forEach(t=>own.add(t));save()};
$('clear').onclick=()=>{own.clear();save();$('picks').querySelector('input').focus()};
draw()}
// 볼트, 통과 구멍(정밀, 보통), 탭 구멍, 렌치(육각 구멍 볼트, 접시머리, 고정 나사), 스패너
const BOLTS=[['M2',2.2,2.4,1.6,1.5,1.25,.9,4],['M2.5',2.7,2.9,2.05,2,1.5,1.3,5],['M3',3.2,3.4,2.5,2.5,2,1.5,5.5],['M4',4.3,4.5,3.3,3,2.5,2,7],['M5',5.3,5.5,4.2,4,3,2.5,8],['M6',6.4,6.6,5,5,4,3,10],['M8',8.4,9,6.8,6,5,4,13]];
const heads=[...document.querySelectorAll('#bolts th')].map(h=>h.textContent);
document.querySelector('#bolts tbody').innerHTML=BOLTS.map(r=>`<tr>${r.map((v,i)=>`<td${i?` data-l="${heads[i]}"`:''}>${v}</td>`).join('')}</tr>`).join('');
const BITS=[[1,2,'1~2mm','작은 나사못을 박기 전의 구멍, 가는 핀'],[2.5,2.7,'2.5~2.7mm','M3 탭 구멍(2.5mm), 3D 출력물에 M3 태핑 나사를 박을 구멍(2.7mm)'],[3,3.4,'3~3.4mm','M3 볼트의 통과 구멍'],[4,4.5,'4~4.5mm','M4 볼트의 통과 구멍'],[5,5.6,'5~5.6mm','M5 볼트의 통과 구멍, 지름 5mm 축과 핀'],[6,6.5,'6~6.5mm','M6 볼트의 통과 구멍, 토글 스위치, 지름 6mm 축'],[7,7.2,'7~7.2mm','누름 버튼, 전선을 빼는 구멍, M6 볼트가 부드럽게 움직일 구멍'],[8,10,'8~10mm','M8 볼트의 통과 구멍, 지름 8mm 축, 물 호스']];
document.querySelector('#bits tbody').innerHTML=BITS.map(([a,b,r,t])=>`<tr><td>${r}</td><td>${t}</td><td>${items.map(x=>[x,(x.d||[]).filter(d=>d>=a&&d<=b)]).filter(([,d])=>d.length).map(([x,d])=>`${link(x)} ${d.join('·')}`).join(', ')}</td></tr>`).join('');
}
