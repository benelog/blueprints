// 추천 자료의 목록. 책 정보는 books.json에 한국어판(ko)과 영어 원서(en)로 나누어 둔다. 한국어 화면은 모든 책을, 영어 화면은 영어 원서가 있는 책만 보여 준다.
//   field 분야의 앵커, level 1 입문 2 중급 3 고급, out gone 절판 sold 품절, free.full 전문 공개, desc 화면의 언어별 설명, related 이어서 볼 폴더
//   cover 표지의 주소. 표지는 저작권이 있으므로 저장소에 복사하지 않고 서점과 Open Library의 이미지를 불러온다. 불러오지 못하면 빈 칸을 보인다
{
const EN=document.documentElement.lang==='en',LEVEL=['','입문','중급','고급'],OUT={gone:'절판',sold:'품절'};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'),all=[...BASICS,...BLUEPRINTS],pageOf=d=>all.find(b=>b.path.split('/')[0]===d);
const link=(b,l)=>`<a href="${b.url}" lang="${l}">${esc(b.title)}</a>`;
const koLine=k=>`${esc(k.by)}${k.tr?` · 옮긴이 ${esc(k.tr)}`:''} · ${esc(k.pub)} ${k.year}${k.out?` · <b>${OUT[k.out]}</b>`:''}`;
const enLine=e=>`<span lang="en">${esc(e.by)} · ${esc(e.pub)} ${e.year}${e.ed?` · ${e.ed} edition`:''}</span>`;
const row=({ko,en,free:f,...b})=>{const k=EN?null:ko,m=k||en;
  return `<article><a class="cv" href="${m.url}" tabindex="-1" aria-hidden="true"><img src="${m.cover}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"></a><div><h3>${k?link(k,'ko'):link(en,'en')}</h3><p class="note">${k?koLine(k):enLine(en)}</p>
<p><span class="lv">${LEVEL[b.level]}</span>${EN||k?'':'<span class="lv">영어 책</span>'}${esc(b.desc[EN?'en':'ko'])}</p>${k&&en?`<p>원서: ${link(en,'en')}, ${en.year}</p>`:''}${f?`<p><a href="${f.url}">${f.full?'전문 무료 공개':'무료 공개 자료'}</a></p>`:''}
<p>이어서 보기: ${b.related.map(d=>`<a href="../${pageOf(d).path}">${pageOf(d).title}</a>`).join(', ')}</p></div></article>`};
fetch('books.json').then(r=>r.json()).then(L=>document.querySelectorAll('.blist').forEach(el=>{el.innerHTML=L.filter(b=>b.field===el.dataset.field&&(!EN||b.en)).map(row).join('')}));
}
