// 왼쪽 목차가 있는 페이지를 만든다. 공통 기초(BASICS), 설계 방법, 공구 안내, 하우징 제작 안내, 추천 도서가 해당한다. 제품 페이지는 배선도와 도면이 넓어 위쪽 목차를 쓴다.
// 공통 기초와 설계 방법은 원본 index.html 하나를 절마다 페이지로 나눈다. basics/index.html의 <section id="ohm">은 basics/ohm.html이 되고, basics/index.html에는 첫 화면과 목차가 남는다.
// 절의 순서와 짧은 이름은 원본의 <nav class="toc">에서 읽는다. 원본의 링크는 ../basics/index.html#ohm 그대로 쓰고, 빌드가 나눈 페이지의 주소로 바꾼다.
//   <section data-overview>       나누지 않고 첫 화면에 남긴다
//   <section data-warn="문구">    같은 기초의 다른 페이지 위쪽에 이 절로 가는 주의 문구를 넣는다
//   <script data-for="ohm wave">  그 절의 페이지에서만 읽는다
import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const {BASICS,BLUEPRINTS}=new Function(read('assets/blueprints.js')+';return {BASICS,BLUEPRINTS}')();
const DESIGN={path:'design/index.html',title:'새 기기 설계 방법',next:{path:'books/index.html',title:'추천 도서'}},SINGLE=['workshop/index.html','housing/index.html','books/index.html'];
const SECTION=/<section\b[^>]*\bid="([\w-]+)"[^>]*>[\s\S]*?<\/section>/g,TOC=/<nav class="toc"[\s\S]*?<\/nav>\s*/,plain=t=>t.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
// 폴더마다 {id, file}의 목록과, 절 안에 있는 id가 어느 페이지에 있는지를 모은다
export const BOOKS=Object.fromEntries([...BASICS,DESIGN].map(b=>{const dir=b.path.split('/')[0],s=read(b.path),at={},list=[...s.matchAll(SECTION)].map(m=>{
    const file=/^<section[^>]*\bdata-overview\b/.test(m[0])?'index.html':m[1]+'.html';for(const i of m[0].matchAll(/\sid="([^"]+)"/g))at[i[1]]=file;return{id:m[1],file}}),
  toc=[...(s.match(TOC)?.[0]||'').matchAll(/href="#([\w-]+)"/g)].map(m=>m[1]).join();
  if(toc!==list.map(c=>c.id).join())throw Error(`${b.path}: 목차와 절의 순서가 다름`);return[dir,{b,list,at}]}));
export const framed=p=>SINGLE.includes(p);
export const chapters=p=>{const d=p.split('/')[0];return BOOKS[d]?.b.path===p?BOOKS[d].list.filter(c=>c.file!=='index.html').map(c=>`${d}/${c.file}`):[]};
const goal=(d,id)=>{const f=BOOKS[d].at[id];return !f||f==='index.html'?'index.html#'+id:f===id+'.html'?f:f+'#'+id};
// 다른 페이지에서 기초의 절로 가는 링크: basics/index.html#ohm → basics/ohm.html
const REF=new RegExp(`\\b(${Object.keys(BOOKS).join('|')})/index\\.html#([\\w-]+)`,'g');
export const relink=s=>s.replace(REF,(m,d,id)=>d+'/'+goal(d,id));

const shorts=toc=>Object.fromEntries([...toc.matchAll(/href="#([\w-]+)">([\s\S]*?)<\/a>/g)].map(m=>[m[1],m[2]]));
// 왼쪽 영역: 이 문서의 목차, 공통 기초, 안내의 순서는 모든 페이지에서 같다. 지금 보는 문서에는 표시를 붙인다
const aside=(p,part,title,top,list)=>part('side').replace(/\{(\w+)\}/g,(_,k)=>({root:'../',top,list,basics:BASICS.map(b=>`<li><a href="../${b.path}">${title(b)}</a></li>`).join('')})[k])
  .replace(new RegExp(`(<ul>[\\s\\S]*)href="\\.\\./${p.split('/')[0]}/index\\.html"`),(m,a)=>m+' aria-current="true"');
const shell=(side,body)=>`<div class="doc">\n${side}\n<div class="docbody">\n${body}\n</div></div>`;
// 나누지 않는 페이지: 위쪽 목차를 왼쪽으로 옮긴다
export function frame(p,html,part,title){
  const toc=html.match(TOC)[0],start=html.indexOf('<div class="band sign top">'),end=html.indexOf('</main>')+7,h1=html.match(/<h1>([\s\S]*?)<\/h1>/)[1];
  const list=Object.entries(shorts(toc)).map(([id,n])=>`<li><a href="#${id}">${n}</a></li>`).join('');
  return html.slice(0,start)+shell(aside(p,part,title,`<a href="index.html" aria-current="page">${h1}</a>`,list),html.slice(start,end).replace(toc,''))+html.slice(end)}

// html: 번역을 넣은 원본, part(이름): 번역한 assets/layout/의 조각, title(항목): 번역한 제목. [경로, HTML]의 목록을 돌려준다
export function split(p,html,part,title){
  const dir=p.split('/')[0],{b,list}=BOOKS[dir],name=title(b),toc=html.match(TOC)[0],body=Object.fromEntries([...html.matchAll(SECTION)].map(m=>[m[1],m[0]]));
  const fill=(n,v)=>part(n).replace(/\{(\w+)\}/g,(_,k)=>v[k]),short=shorts(toc);
  const full=id=>body[id].match(/<h2>([\s\S]*?)<\/h2>/)[1];
  // 첫 문단. 절이 소제목으로 시작하면 소제목을 나열한다
  const lead=id=>{const s=body[id].replace(/<div class="warn"[\s\S]*?<\/div>/,''),m=s.match(/<\/h2>\s*<p>([\s\S]*?)<\/p>/);return m?plain(m[1]):[...s.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g)].slice(0,6).map(x=>plain(x[1])).join(', ')},first=(t,n)=>{const l=t.match(/.*?[.!?](?=\s|$)|.+$/g)||[];let o=l[0]||'';for(const x of l.slice(1)){if(o.length+x.length>n)break;o+=x}return o};
  const side=file=>aside(p,part,title,`<a href="index.html"${file==='index.html'?' aria-current="page"':''}>${name}</a>`,list.map(c=>`<li${c.file==='index.html'?' class="plain"':''}><a href="${goal(dir,c.id)}"${c.file===file&&file!=='index.html'?' aria-current="page"':''}>${short[c.id]}</a></li>`).join(''));
  const pages=list.filter(c=>c.file!=='index.html'),seq=[{href:'index.html',name},...pages.map(c=>({href:c.file,name:short[c.id]}))],product=b.next||BLUEPRINTS.find(x=>x.fields[0]===b.field);if(product)seq.push({href:'../'+product.path,name:title(product)});
  const turn=i=>{const a=seq[i-1],z=seq[i+1];let s=fill('turn',{prev:a?.href,prevname:a?.name,next:z?.href,nextname:z?.name});if(!a)s=s.replace(/<a class="prev"[\s\S]*?<\/a>/,'');if(!z)s=s.replace(/<a class="next"[\s\S]*?<\/a>/,'');return s};
  // 이 페이지에 없는 절로 가는 링크와, 이 페이지에서 쓰지 않는 스크립트를 정리한다
  const tidy=(s,file)=>s.replace(/href="#([\w-]+)"/g,(m,id)=>id==='main'||(BOOKS[dir].at[id]||'index.html')===file?m:`href="${goal(dir,id)}"`)
    .replace(/<script data-for="([^"]*)"([^>]*)><\/script>/g,(m,f,x)=>f.split(' ').some(id=>BOOKS[dir].at[id]===file)?`<script${x}></script>`:'');
  const start=html.search(/<div class="band sign top">/),end=html.indexOf('</main>')+7,head=html.slice(0,start),tail=html.slice(end),hero=html.slice(start,html.indexOf(toc));
  const wrap=(file,top,main)=>shell(side(file),`${top}<main id="main" tabindex="-1">\n${main}\n</main>\n${turn(seq.findIndex(x=>x.href===file))}`);
  // 예전 주소(basics/index.html#ohm)로 들어오면 나눈 페이지로 보낸다
  const moved=`<script>{const f=${JSON.stringify(Object.fromEntries(pages.map(c=>[c.id,c.file])))}[location.hash.slice(1)];if(f)location.replace(f+location.search)}</script>\n`;
  const items=pages.map(c=>`<li><a href="${c.file}">${full(c.id)}</a><p>${first(lead(c.id),0)}</p></li>`).join('');
  const out=[[p,tidy(head.replace('</head>',()=>moved+'</head>')+wrap('index.html',hero,list.filter(c=>c.file==='index.html').map(c=>body[c.id]).join('\n')+fill('chapters',{items}))+tail,'index.html')]];
  for(const c of pages){const h=plain(full(c.id)),esc=t=>t.replace(/"/g,'&quot;'),desc=esc(first(lead(c.id),150)),t=esc(`${h} · ${name}`),url=`${dir}/${c.file}`;
    const warn=list.filter(o=>o.id!==c.id).map(o=>[o,body[o.id].match(/^<section[^>]*\bdata-warn="([^"]*)"/)?.[1]]).filter(([,w])=>w).map(([o,w])=>`<p class="warnline"><a href="${goal(dir,o.id)}">${w}</a></p>`).join('');
    const meta=head.replace(/<title>[\s\S]*?<\/title>/,()=>`<title>${t}</title>`).replace(/((?:name|property)="(?:og:)?description" content=")[^"]*/g,(m,a)=>a+desc).replace(/(property="og:title" content=")[^"]*/,(m,a)=>a+t).replace(/(rel="canonical" href="|property="og:url" content=")([^"]*)"/g,(m,a,u)=>`${a}${u}${c.file}"`);
    const s=body[c.id].replace(/^<section class="band panel"/,'<section class="band"').replace(/<h2>([\s\S]*?)<\/h2>/,(m,x)=>`${warn}<h1>${x}</h1>`);
    out.push([url,tidy(meta+wrap(c.file,'',s)+tail,c.file)])}
  return out}
