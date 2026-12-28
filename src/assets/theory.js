// 공통 기초의 실험이 함께 쓰는 입력 함수와 SVG 함수. 분야의 스크립트보다 먼저 불러온다.
// 분야마다 표시가 다른 함수(값의 자릿수, 축, 반복 재생)는 그 분야의 파일에 둔다

// 범위 입력(input)의 값을 읽고 이름표의 <b>에 현재 값과 단위(data-u)를 표시한다
const R=id=>{const e=$(id),b=e.parentNode.querySelector('b');if(b)b.textContent=String(+e.value).replace('-','−')+(e.dataset.u||'');return +e.value};
// ids(공백으로 구분)의 값이 바뀔 때마다 f를 실행한다. 처음 상태를 그리기 위해 바로 한 번 실행한다
const bind=(ids,f)=>{ids.split(' ').forEach(i=>$(i).oninput=f);f()};
// id 안의 단추 가운데 하나를 고른다. f에는 고른 단추의 data-v를 문자열로 넘긴다
const pickOne=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(!b)return;$(id).querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));f(b.dataset.v)};

// 경로
const pa=(d,c='var(--ink)',w=2,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
// x0에서 x1까지 n등분한 곡선의 경로. f(0~1)는 y 좌표
const line=(f,n,x0,x1)=>'M'+Array.from({length:n+1},(_,i)=>`${(x0+(x1-x0)*i/n).toFixed(1)} ${f(i/n).toFixed(1)}`).join('L');
// (a,b)에서 (c,d)로 향하는 화살표. forceArrow는 길이가 3보다 짧으면 그리지 않고 촉의 크기를 길이에 맞춘다. flowArrow는 촉의 크기가 일정하다
const forceArrow=(a,b,c,d,col='var(--red)',w=4)=>{const l=Math.hypot(c-a,d-b);if(l<3)return'';const x=(c-a)/l,y=(d-b)/l,h=Math.min(14,l*.6),q=h*.5;return pa(`M${a} ${b}L${c-x*h*.8} ${d-y*h*.8}`,col,w)+`<path d="M${c} ${d}L${c-x*h-y*q} ${d-y*h+x*q}L${c-x*h+y*q} ${d-y*h-x*q}z" fill="${col}"/>`};
const flowArrow=(a,b,c,d,col='var(--ink)',w=2.4)=>{const l=Math.hypot(c-a,d-b)||1,x=(c-a)/l,y=(d-b)/l;return pa(`M${a} ${b}L${c-x*8} ${d-y*8}`,col,w)+`<path d="M${c} ${d}L${c-x*11-y*5} ${d-y*11+x*5}L${c-x*11+y*5} ${d-y*11-x*5}z" fill="${col}"/>`};

// 글자(tx), 사각형(re), 원(ci). 분야마다 다른 기본값은 인수로 정한다
//   digits  좌표의 소수 자릿수. 없으면 받은 값을 그대로 쓴다
//   size    글자 크기
//   halo    글자의 둘레를 그림의 배경색으로 칠해 선과 겹쳐도 읽을 수 있게 한다
//   line    사각형의 테두리 색
// tx의 색 c는 '--red' 같은 변수 이름이나 색의 값이다. more에는 더 넣을 속성을 쓴다
const svgKit=({digits,size=16,halo=false,line='none'}={})=>{
  const n=v=>digits===undefined?v:(+v).toFixed(digits),edge=halo?' style="paint-order:stroke" stroke="var(--board)" stroke-width="4"':'';
  return{
    tx:(x,y,s,a='middle',z=size,c='--ink',w=400,more='')=>`<text x="${n(x)}" y="${n(y)}" text-anchor="${a}" font-size="${z}" font-weight="${w}" fill="${c.startsWith('--')?`var(${c})`:c}"${edge} ${more}>${s}</text>`,
    re:(x,y,w,h,f,s=line,r=0,k=2,more='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0,w))}" height="${n(Math.max(0,h))}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${k}" ${more}/>`,
    ci:(x,y,r,f,s='none',k=2)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${k}"/>`}};
