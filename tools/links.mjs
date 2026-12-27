// 외부 링크가 열리는지 확인한다. 참고 자료, 데이터시트, 업체의 링크를 추가한 뒤에 쓴다. 인터넷이 필요하므로 check.mjs와 나눴다.
//   node tools/links.mjs gear-winch books    이름을 준 폴더만. 생략하면 전체
// 없는 페이지(404, 410)와 없는 서버는 실패이고 종료 코드가 1이다. 자동 접속을 막는 사이트(403, 429 등)와 응답이 없는 사이트는 "직접 확인"으로 표시한다.
import {sources} from './i18n.mjs';import {read,has} from './lib/paths.mjs';import {BASE,REPO} from './build.mjs';
const want=process.argv.slice(2).map(a=>a.replace(/^src\/|\/$/g,'')),odd=want.filter(d=>!has(d));if(odd.length){console.log('없는 폴더:',odd.join(' '));process.exit(2)}
const at=new Map();for(const p of sources())if(/\.(html|js|json)$/.test(p)&&!p.includes('/vendor/')&&(!want.length||want.includes(p.split('/')[0])))
  for(const m of read(p).matchAll(/https?:\/\/[^\s"'`<>\\]+/g)){const u=m[0].replace(/&amp;/g,'&').replace(/#.*$/,'').replace(/[.,;]+$/,'').replace(/\)$/,x=>m[0].includes('(')?x:'');
    if(u.startsWith(BASE)||u.startsWith(REPO)||/\$\{|\{\w+\}|^https?:\/\/(www\.w3\.org|fonts\.g|localhost|127\.|192\.168\.|[^/]*$)/.test(u))continue;at.set(u,(at.get(u)||new Set()).add(p))}
// 같은 사이트에는 한 번에 하나씩 접속한다
const hosts=new Map();for(const u of at.keys()){const h=new URL(u).host;hosts.set(h,[...hosts.get(h)||[],u])}
const get=async u=>{for(let k=0;;k++)try{const r=await fetch(u,{headers:{'user-agent':'Mozilla/5.0 (compatible; link-check)','accept':'*/*'},signal:AbortSignal.timeout(20000)});r.body?.cancel().catch(()=>{});return r.status}catch(e){const c=e.cause?.code||e.name;if(c==='ENOTFOUND'||k)return c}};
const queue=[...hosts.values()],bad=[],ask=[];let ok=0;
await Promise.all(Array.from({length:12},async()=>{for(let l;l=queue.shift();)for(const u of l){const s=await get(u);if(s>=200&&s<400)ok++;else(s===404||s===410||s==='ENOTFOUND'?bad:ask).push([s,u,[...at.get(u)].join(', ')].join(' '))}}));
for(const x of ask.sort())console.log('직접 확인',x);for(const x of bad.sort())console.log('FAIL',x);
console.log(`열림 ${ok}개, 직접 확인 ${ask.length}개, 실패 ${bad.length}개`);process.exit(bad.length?1:0);
