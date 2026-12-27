// 배포할 사이트를 만든다. 원본(한국어)에서 /ko/를, i18n/의 번역을 넣어 /en/을 만들고, 언어가 없는 주소에는 언어를 골라 이동하는 페이지를 둔다.
//   node tools/build.mjs                 _site/에 만든다
//   node tools/build.mjs --out DIR       다른 폴더에 만든다
//   node tools/build.mjs --serve 8000    만든 뒤 http://localhost:8000/ 에서 보여 준다. 원본을 고치면 다시 만든다
//   node tools/build.mjs --strict        번역이 빠진 문구가 있으면 종료 코드가 1이다. 배포할 때 쓴다
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';import {spawnSync} from 'node:child_process';import {root,files,convert,lookup,homeList,HAN} from './i18n.mjs';import {chapters,split,relink,framed,frame} from './chapters.mjs';
export const BASE='https://blueprints.benelog.net/',LANGS=['ko','en'];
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
const layout=(p,s,l)=>s.replace(/<!--(HEADER|FOOTER)-->/g,(m,n)=>{const at=p.replace(/\/?index\.html$/,''),v={root:'../'.repeat(p.split('/').length-1),repo:REPO,topic:at?encodeURIComponent(`[${at.replace(/\.html$/,'')}] `):''};
  const f=LAYOUT+n.toLowerCase()+'.html',t=fs.readFileSync(path.join(root,f),'utf8').trim();return (l==='en'?convert(f,t,lookup(f)):t).replace(/\{(root|repo|topic)\}/g,(_,k)=>v[k]).replaceAll(`href="${v.root+p}"`,x=>x+' aria-current="page"').replace(new RegExp(`(<nav aria-label=[^>]*>.*)(href="${v.root}${p.split('/')[0]}/index\\.html")(?! aria-current)`),(x,a,b)=>p.includes('/')&&chapters(p.replace(/[^/]*$/,'index.html')).includes(p)?`${a}${b} aria-current="true"`:x)});
export function build(out){
  fs.rmSync(out,{recursive:true,force:true});const missing=new Map();
  const put=(p,s)=>{const f=path.join(out,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)};
  for(const p of [...files(),...fs.readdirSync(path.join(root,'assets/vendor'),{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>path.relative(root,path.join(f.parentPath,f.name)))]){
    if(/og(-practice)?\.en\.(png|jpg)$/.test(p)||p.startsWith(LAYOUT))continue;
    for(const l of LANGS){const text=/\.(html|js|svg|ino|h|css)$/.test(p)&&!p.includes('/vendor/');
      if(!text){const e=p.replace(/(og(-practice)?)\.(png|jpg)$/,'$1.en.$3'),src=l==='en'&&fs.existsSync(path.join(root,e))?e:p;put(l+'/'+p,fs.readFileSync(path.join(root,src)));continue}
      let s=fs.readFileSync(path.join(root,p),'utf8');const book=chapters(p).length>0||framed(p);if(p.endsWith('.html')&&!book)s=layout(p,s,l);
      if(l==='en'&&HAN.test(s)){const f=lookup(p),tr=k=>{const v=f(k);if(v==null){if(!missing.has(p))missing.set(p,new Set());missing.get(p).add(k)}return v};
        if(p==='index.html')s=homeList(s,tr);s=convert(p,s,tr)}
      if(l==='en'&&!p.endsWith('.css'))s=s.replace(/(\d[a-zA-Z°%µΩ]{0,3})~(?=[\d.±−-])/g,'$1–'); // 한글이 없어 번역 대상이 아닌 범위 표시
      const finish=s=>{
        s=s.replaceAll(BASE,BASE+l+'/').replace(/(<link rel="canonical" href="[^"]*?)\/(ko|en)\/([^"]*">)/,(m,a,_,z)=>m+['ko','en'].map(x=>`\n<link rel="alternate" hreflang="${x}" href="${BASE}${x}/${z.slice(0,-2)}">`).join(''));
        if(l==='en')s=s.replace('<html lang="ko"','<html lang="en"').replace('content="ko_KR"','content="en_US"');return s};
      if(/\.(html|js)$/.test(p))s=relink(s);
      // 공통 기초와 설계 방법은 절마다 페이지로 나누고, 공구 안내 등은 목차만 왼쪽으로 옮긴다
      if(book){const part=n=>{const f=LAYOUT+n+'.html',t=fs.readFileSync(path.join(root,f),'utf8').trim();return l==='en'?convert(f,t,lookup(f)):t},title=b=>l==='en'?lookup(b.path)(b.title)??b.title:b.title;
        for(const [q,h] of framed(p)?[[p,frame(p,s,part,title)]]:split(p,s,part,title))put(l+'/'+q,finish(layout(q,h,l)));continue}
      put(l+'/'+p,p.endsWith('.html')?finish(s):s)}
    for(const q of p.endsWith('.html')?[p,...chapters(p)]:[])put(q,door(q))}
  put('404.html',lost());put('.nojekyll','');
  return missing}
export const serve=(out,port=0,onhit)=>new Promise(done=>{const srv=http.createServer((q,r)=>{onhit?.();const u=new URL(q.url,'http://x');let f=path.join(out,decodeURIComponent(u.pathname));
    if(f.startsWith(out)&&fs.existsSync(f)&&fs.statSync(f).isDirectory()){if(!u.pathname.endsWith('/')){r.writeHead(301,{location:u.pathname+'/'+u.search});return r.end()}f=path.join(f,'index.html')}
    const ok=f.startsWith(out)&&fs.existsSync(f);if(!ok)f=path.join(out,'404.html');r.writeHead(ok?200:404,{'content-type':TYPE[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r)});
  srv.listen(port,'127.0.0.1',()=>done(srv))});
if(process.argv[1]&&path.resolve(process.argv[1])===import.meta.filename){
  const a=process.argv.slice(2),opt=n=>{const i=a.indexOf(n);return i<0?null:a[i+1]},out=path.resolve(opt('--out')||path.join(root,'_site')),t=Date.now(),miss=build(out),n=[...miss.values()].reduce((s,x)=>s+x.size,0);
  console.log(`${out} (${Date.now()-t}ms)`);if(n){console.log(`번역 없음 ${n}개:`,[...miss].map(([p,x])=>`${p} ${x.size}`).join(', '));if(a.includes('--strict'))process.exit(1)}
  if(a.includes('--serve')){const port=+opt('--serve')||8000;await serve(out,port);console.log(`http://localhost:${port}/`);let w;
    fs.watch(root,{recursive:true},(e,f)=>{if(!f||/^(_site|\.)/.test(f))return;clearTimeout(w);w=setTimeout(()=>{const {status}=spawnSync(process.execPath,[import.meta.filename,'--out',out],{stdio:'inherit'});if(status)console.log('다시 만들지 못함')},200)})}
}
