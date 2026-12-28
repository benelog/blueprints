// 배포할 사이트를 만든다. src/의 원본(한국어)에서 /ko/를, i18n/의 번역을 넣어 /en/을 만들고, 언어가 없는 주소에는 언어를 골라 이동하는 페이지를 둔다.
//   node tools/build.mjs                 _site/에 만든다
//   node tools/build.mjs --out DIR       다른 폴더에 만든다
//   node tools/build.mjs --serve 8000    만든 뒤 http://localhost:8000/ 에서 보여 준다. 원본을 고치면 그 파일만 다시 만든다
//   node tools/build.mjs --strict        번역이 빠진 문구가 있으면 종료 코드가 1이다. 배포할 때 쓴다
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {spawnSync} from 'node:child_process';import {createHash} from 'node:crypto';
import {repo,root,i18n,read} from './lib/paths.mjs';import {sources,vendor,convert,lookup,homeList,HAN} from './i18n.mjs';import {BASE,source} from './lib/source.mjs';import {chapters,split,relink,framed,frame} from './lib/chapters.mjs';
export {BASE};export const LANGS=['ko','en'];
export const TYPE={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.wasm':'application/wasm','.json':'application/json;charset=utf-8'};
// 언어를 고르는 순서: 주소의 ?lang=, 전에 헤더에서 고른 언어, 브라우저의 언어 순서. 한국어와 영어가 모두 없으면 영어
const pick=`(()=>{const q=new URLSearchParams(location.search),ok=l=>l==='ko'||l==='en';let s;try{s=localStorage.getItem('lang')}catch{}
const b=(navigator.languages||[navigator.language||'']).map(l=>l.slice(0,2).toLowerCase()).find(ok),l=[q.get('lang'),s,b].find(ok)||'en';q.delete('lang');const r=q.toString();
location.replace('/'+l+location.pathname.replace(/index\\.html$/,'')+(r?'?'+r:'')+location.hash)})()`;
const door=p=>{const u=l=>`${BASE}${l}/${p.replace(/index\.html$/,'')}`;return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>공작 설계도 · Maker Blueprints</title><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="${u('en')}"><link rel="alternate" hreflang="ko" href="${u('ko')}"><link rel="alternate" hreflang="en" href="${u('en')}">
<script>${pick}</script></head><body><p><a lang="ko" href="/ko/${p.replace(/index\.html$/,'')}">한국어</a> · <a href="/en/${p.replace(/index\.html$/,'')}">English</a></p></body></html>\n`};
// 없는 주소: /ko/와 /en/ 아래에서는 그 언어로 안내하고, 언어가 없는 주소는 언어를 골라 이동한다. 이동한 주소도 없으면 안내가 나온다
// GitHub Pages가 어느 깊이의 주소에서나 이 파일 하나를 보내므로 링크는 /로 시작한다. 스크립트를 쓰지 않으면 두 언어가 함께 나온다
const LOST={ko:['페이지를 찾을 수 없습니다','주소가 바뀌었거나 잘못 입력되었습니다. 설계도 목록에서 이름이나 부품으로 찾을 수 있습니다.','설계도 목록 보기','첫 페이지'],en:['Page not found','The address has changed or was typed incorrectly. You can search the blueprints by name or part.','See all blueprints','Home']};
const lost=()=>`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>404 · 공작 설계도 · Maker Blueprints</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<script>if(!/^\\/(ko|en)\\//.test(location.pathname))${pick}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=IBM+Plex+Sans+KR:wght@400;700&display=swap"><link rel="stylesheet" href="/ko/assets/style.css">
<style>html:not([data-l]) main+main{border-top:1px solid var(--line)}[data-l=ko] main[lang=en],[data-l=en] main[lang=ko]{display:none}.go{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;margin-top:24px}main h1{margin-bottom:16px}</style></head><body>
${LANGS.map(l=>{const [h,p,list,home]=LOST[l];return `<main class="band sign" lang="${l}"><div class="in"><h1>${h}</h1><p>${p}</p><p class="go"><a class="cta" href="/${l}/#blueprints">${list}</a><a href="/${l}/">${home}</a></p></div></main>`}).join('\n')}
<script>{const l=location.pathname.slice(1,3),h=document.documentElement;if(/^\\/(ko|en)\\//.test(location.pathname)){h.lang=h.dataset.l=l;document.title=document.querySelector('main[lang='+l+'] h1').textContent}}</script></body></html>\n`;
// 모든 페이지가 함께 쓰는 헤더와 푸터. 원본은 assets/layout/에 한 벌만 있고, 페이지의 <!--HEADER-->와 <!--FOOTER--> 자리에 넣는다
//   {root} 첫 페이지까지의 경로, {repo} 저장소 주소, {topic} 이슈 제목에 넣을 페이지 이름. 지금 보는 페이지로 가는 링크에는 aria-current가 붙는다
export const REPO='https://github.com/benelog/blueprints',LAYOUT='assets/layout/';
// 헤더, 푸터, 목차의 조각. 페이지마다 다시 읽고 번역하지 않도록 언어마다 한 번만 만든다
const parts={},part=(n,l)=>parts[l+n]??=(()=>{const f=LAYOUT+n+'.html',t=read(f).trim();return l==='en'?convert(f,t,lookup(f)):t})();
const layout=(p,s,l)=>s.replace(/<!--(HEADER|FOOTER)-->/g,(m,n)=>{const at=p.replace(/\/?index\.html$/,''),v={root:'../'.repeat(p.split('/').length-1),repo:REPO,topic:at?encodeURIComponent(`[${at.replace(/\.html$/,'')}] `):''};
  return part(n.toLowerCase(),l).replace(/\{(root|repo|topic)\}/g,(_,k)=>v[k]).replaceAll(`href="${v.root+p}"`,x=>x+' aria-current="page"').replace(new RegExp(`(<nav aria-label=[^>]*>.*)(href="${v.root}${p.split('/')[0]}/index\\.html")(?! aria-current)`),(x,a,b)=>p.includes('/')&&chapters(p.replace(/[^/]*$/,'index.html')).includes(p)?`${a}${b} aria-current="true"`:x)});
// 원본 파일 하나로 만드는 파일을 모두 쓴다. 번역이 없는 문구는 miss(문구)로 알린다
const TEXT=/\.(html|js|svg|ino|h|css)$/,LOCAL=/og(-practice)?\.en\.(png|jpg)$/;
function make(p,put,copy,miss){
  if(LOCAL.test(p)||p.startsWith(LAYOUT))return;   // 영어 이미지는 한국어 이미지의 자리에 넣고, 조각은 페이지에 넣는다
  if(!TEXT.test(p)||vendor(p)){const e=p.replace(/(og(-practice)?)\.(png|jpg)$/,'$1.en.$3');for(const l of LANGS)copy(l==='en'&&e!==p&&fs.existsSync(path.join(root,e))?e:p,l+'/'+p);return}
  const page=p.endsWith('.html'),book=chapters(p).length>0||framed(p),src=source(p);
  for(const l of LANGS){let s=page&&!book?layout(p,src,l):src;
    if(l==='en'&&HAN.test(s)){const f=lookup(p),tr=k=>{const v=f(k);if(v==null)miss(k);return v};
      if(p==='index.html')s=homeList(s,tr);s=convert(p,s,tr)}
    if(l==='en'&&!p.endsWith('.css'))s=s.replace(/(\d[a-zA-Z°%µΩ]{0,3})~(?=[\d.±−-])/g,'$1–'); // 한글이 없어 번역 대상이 아닌 범위 표시
    const finish=s=>{
      s=s.replaceAll(BASE,BASE+l+'/').replace(/(<link rel="canonical" href="[^"]*?)\/(ko|en)\/([^"]*">)/,(m,a,_,z)=>m+['ko','en'].map(x=>`\n<link rel="alternate" hreflang="${x}" href="${BASE}${x}/${z.slice(0,-2)}">`).join(''));
      if(l==='en')s=s.replace('<html lang="ko"','<html lang="en"').replace('content="ko_KR"','content="en_US"');return s};
    if(page||p.endsWith('.js'))s=relink(s);
    // 공통 기초와 설계 방법은 절마다 페이지로 나누고, 공구 안내 등은 목차만 왼쪽으로 옮긴다
    if(book){const title=b=>l==='en'?lookup(b.path)(b.title)??b.title:b.title,get=n=>part(n,l);
      for(const [q,h] of framed(p)?[[p,frame(p,s,get,title)]]:split(p,s,get,title))put(l+'/'+q,finish(layout(q,h,l)));continue}
    put(l+'/'+p,page?finish(s):s)}
  for(const q of page?[p,...chapters(p)]:[])put(q,door(q))}
// HTML이 부르는 JS와 CSS의 주소에 내용의 해시를 붙인다: page.js?v=3f9c2a71b0. 배포한 직후에 새 페이지가 브라우저에 남은 예전 파일과 함께 실행되지 않는다.
// 언어마다 내용이 다르므로 다 만든 파일에서 계산한다. 부르는 파일이 없으면 빌드가 실패한다
const CALL=/(<script\b[^>]*?\ssrc="|<link rel="stylesheet" href=")([^":?]+\.(?:js|css))"/g;
function stamp(out,pages){const sums={},sum=f=>sums[f]??=createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0,10);
  for(const p of pages){const f=path.join(out,p),s=fs.readFileSync(f,'utf8'),t=s.replace(CALL,(m,a,u)=>{const to=u[0]==='/'?path.join(out,u):path.join(path.dirname(f),u);
      if(!fs.existsSync(to))throw Error(`${p}: ${u} 파일이 없음`);return `${a}${u}?v=${sum(to)}"`});
    if(t!==s)fs.writeFileSync(f,t)}}
// only를 주면 그 파일들만 다시 만든다. 주지 않으면 out을 비우고 모두 만든다
export function build(out,only){
  if(!only)fs.rmSync(out,{recursive:true,force:true});const missing=new Map(),made=new Set(),pages=[];
  const at=p=>{const f=path.join(out,p),d=path.dirname(f);if(!made.has(d)){fs.mkdirSync(d,{recursive:true});made.add(d)}return f};
  const put=(p,s)=>{fs.writeFileSync(at(p),s);if(p.endsWith('.html'))pages.push(p)},copy=(from,to)=>fs.copyFileSync(path.join(root,from),at(to));
  for(const p of only||sources())make(p,put,copy,k=>{if(!missing.has(p))missing.set(p,new Set());missing.get(p).add(k)});
  if(!only){put('404.html',lost());put('.nojekyll','')}
  stamp(out,pages);return missing}
export const serve=(out,port=0,onhit)=>new Promise(done=>{const srv=http.createServer((q,r)=>{onhit?.();const u=new URL(q.url,'http://x');let f=path.join(out,decodeURIComponent(u.pathname));
    if(f.startsWith(out)&&fs.existsSync(f)&&fs.statSync(f).isDirectory()){if(!u.pathname.endsWith('/')){r.writeHead(301,{location:u.pathname+'/'+u.search});return r.end()}f=path.join(f,'index.html')}
    const ok=f.startsWith(out)&&fs.existsSync(f);if(!ok)f=path.join(out,'404.html');r.writeHead(ok?200:404,{'content-type':TYPE[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r)});
  srv.listen(port,'127.0.0.1',()=>done(srv))});
if(process.argv[1]&&path.resolve(process.argv[1])===import.meta.filename){
  const a=process.argv.slice(2),opt=n=>{const i=a.indexOf(n);return i<0?null:a[i+1]},out=path.resolve(opt('--out')||path.join(repo,'_site')),t=Date.now(),miss=build(out),n=[...miss.values()].reduce((s,x)=>s+x.size,0);
  console.log(`${out} (${Date.now()-t}ms)`);if(n){console.log(`번역 없음 ${n}개:`,[...miss].map(([p,x])=>`${p} ${x.size}`).join(', '));if(a.includes('--strict'))process.exit(1)}
  if(a.includes('--serve')){const port=+opt('--serve')||8000;await serve(out,port);console.log(`http://localhost:${port}/`);let w;
    // 여러 페이지가 함께 쓰는 데이터(목록, 프로그램, 조각, 목차가 있는 원본, 번역, 도구)가 바뀌면 새 프로세스에서 모두 만들고, 나머지는 바뀐 파일만 만든다
    const dirty=new Set(),whole=f=>f==='assets/blueprints.js'||f.endsWith('.ino')||f.startsWith(LAYOUT)||LOCAL.test(f)||chapters(f).length||!fs.existsSync(path.join(root,f));let full=false;
    const later=()=>{clearTimeout(w);w=setTimeout(()=>{const list=[...dirty],t=Date.now(),every=full||list.some(whole);dirty.clear();full=false;
      try{if(!every){build(out,list);return console.log(`${list.join(', ')} (${Date.now()-t}ms)`)}}catch(e){return console.log('다시 만들지 못함',e.message)}
      if(spawnSync(process.execPath,[import.meta.filename,'--out',out],{stdio:'inherit'}).status)console.log('다시 만들지 못함')},200)};
    fs.watch(root,{recursive:true},(e,f)=>{const p=f&&path.join(root,f);if(!p||/(^|[\\/])[.~]|~$/.test(f)||fs.statSync(p,{throwIfNoEntry:false})?.isDirectory())return;dirty.add(f.split(path.sep).join('/'));later()});
    for(const d of [i18n,import.meta.dirname])fs.watch(d,{recursive:true},()=>{full=true;later()})}
}
