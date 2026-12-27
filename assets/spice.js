// 시뮬레이션 결과(spice.json)를 페이지에 표시한다. 결과는 tools/spice-check.mjs가 만든다.
//   <output data-spice="f@range 1e-3 1"></output>   측정값@종류, 곱할 값, 소수점 아래 자리
//   종류: nominal(기준 조건), min, max, range(정상 조건 전체), 그 밖에는 조건의 이름. formula는 식으로 계산한 주파수
// 정상 조건은 회로의 한계를 찾는 조건(limit)을 뺀 나머지다. tools/spice-check.mjs도 이 함수로 페이지의 값을 확인한다
function spiceValue(J,spec,dash='~'){
  const[at,k=1,d=2]=spec.split(' '),[key,how='nominal']=at.split('@'),n=x=>{if(!Number.isFinite(x))throw Error('시뮬레이션 결과에 없는 값: '+spec);return(x*k).toFixed(d)};
  if(key==='formula')return n(J.formula);
  if(!['min','max','range'].includes(how))return n(J.cases.find(c=>c.id===how)?.x[key]);
  const all=J.cases.filter(c=>!c.limit).map(c=>c.x[key]),lo=n(Math.min(...all)),hi=n(Math.max(...all));
  return how==='min'?lo:how==='max'?hi:lo===hi?lo:lo+dash+hi;
}
// 페이지의 값을 채우고 결과를 돌려준다. 읽지 못했거나 빠진 값이 있으면 undefined다
async function spiceTable(url='spice.json'){
  const el=[...document.querySelectorAll('[data-spice]')],dash=document.documentElement.lang==='en'?'–':'~';
  try{const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);const J=await r.json();for(const e of el)e.textContent=spiceValue(J,e.dataset.spice,dash);return J}
  catch(e){for(const x of el)x.textContent='?';console.error(e)}
}
