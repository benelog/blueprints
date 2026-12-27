// 영어 번역 도구. 원본은 한국어 파일이고, 번역은 i18n/<폴더>.json에 {"한국어 문구":"English"}로 둔다. 빌드(tools/build.mjs)가 이 번역으로 /en/을 만든다.
//   node tools/i18n.mjs todo <폴더>             번역이 없는 문구를 번호와 함께 출력한다
//   node tools/i18n.mjs fill <폴더> <파일>      "번호<탭이나 공백>|번역" 줄을 읽어 i18n/<폴더>.json에 넣는다. 원문이 바뀌어 쓰지 않는 번역은 지운다
//   node tools/i18n.mjs check [폴더…]           빠진 번역, 자리표시나 태그가 다른 번역, 한글이 남은 번역, 서로 다른 제품 이름이 있으면 종료 코드가 1이다
//   node tools/i18n.mjs names                   제품과 이론 페이지의 영어 이름을 출력한다
// 폴더 이름: 제품과 이론 폴더, 첫 페이지는 home, 공용 코드는 assets, 세 폴더 이상에서 쓰는 문구는 common.
// 번호는 원본이 바뀌면 달라진다. todo를 출력한 뒤 원본을 고쳤으면 todo부터 다시 한다.
// 문구 안의 ${0}, ${1}은 코드가 넣는 값이다. 번역에서 순서를 바꿀 수 있지만 빠뜨리면 안 된다.
// 같은 문구를 파일마다 다르게 번역하려면 i18n/<폴더>.json에 "파일이름::문구"를 직접 추가한다.
import fs from 'node:fs';import path from 'node:path';
export const root=path.resolve(import.meta.dirname,'..');
export const HAN=/[가-힣ㄱ-ㅎㅏ-ㅣ]/;
const PH=/\$\{\d+\}/g,INLINE=new Set('a b strong em i span code small sub sup br wbr kbd mark u s abbr var tspan q cite time'.split(' ')),VOID=new Set(['br','wbr']);

// ── 문구 하나: 앞뒤 공백을 떼고, 자리표시 번호를 문구 안에서 0부터 다시 매겨 tr(문구)로 번역한다 ──
const seg=(raw,tr,vals)=>{
  if(!HAN.test(raw))return raw;
  const [,a,body,z]=raw.match(/^(\s*)([\s\S]*?)(\s*)$/),ids=[];
  const key=body.replace(PH,m=>{ids.push(m);return '${'+(ids.length-1)+'}'});
  const out=tr(key,ids.map(m=>vals?.[+m.slice(2,-1)]));
  return out==null?raw:a+out.replace(PH,m=>ids[+m.slice(2,-1)]??m)+z;
};
// ── JavaScript와 C++: 문자열과 템플릿을 찾아 번역한다. ino이면(.ino, .h) 주석도 번역한다 ──
export function code(s,tr,{ino=false}={}){
  let out='',i=0,prev='';const n=s.length,esc=(t,q)=>t.replace(new RegExp(q,'g'),'\\'+q),un=t=>t.replace(/\\(['"`])/g,'$1');
  while(i<n){const c=s[i],d=s[i+1];
    if(c==='/'&&d==='/'){let j=s.indexOf('\n',i);if(j<0)j=n;out+=ino?'//'+seg(s.slice(i+2,j),tr):s.slice(i,j);i=j;continue}
    if(c==='/'&&d==='*'){let j=s.indexOf('*/',i+2);j=j<0?n:j+2;out+=ino?'/*'+seg(s.slice(i+2,j-2),tr)+'*/':s.slice(i,j);i=j;continue}
    if(c==='"'||c==="'"){let j=i+1;while(j<n&&s[j]!==c){if(s[j]==='\\')j++;j++}const t=s.slice(i+1,j);out+=c+(HAN.test(t)?esc(text(un(t),tr),c):t)+c;i=j+1;prev='"';continue}
    if(c==='`'&&!ino){let j=i+1,t='';const vals=[];
      while(j<n&&s[j]!=='`'){if(s[j]==='\\'){t+=s.slice(j,j+2);j+=2;continue}
        if(s[j]==='$'&&s[j+1]==='{'){const k=close(s,j+2);vals.push(s.slice(j+2,k));t+='${'+(vals.length-1)+'}';j=k+1;continue}t+=s[j++]}
      const inner=vals.map(v=>code(v,tr)),done=HAN.test(t)?esc(text(un(t),tr,vals),'`'):t;
      out+='`'+done.replace(PH,m=>'${'+inner[+m.slice(2,-1)]+'}')+'`';i=j+1;prev='"';continue}
    if(c==='/'&&!ino&&isRe(prev,s.slice(Math.max(0,i-12),i))){const j=reEnd(s,i);out+=s.slice(i,j);i=j;prev='"';continue}
    out+=c;if(!/\s/.test(c))prev=c;i++}
  return out}
// ${ } 안의 끝을 찾는다. 안에 든 문자열과 템플릿을 건너뛴다
function close(s,i){const i0=i;let d=0,prev='';for(;i<s.length;i++){const c=s[i];
  if(c==="'"||c==='"'){for(i++;i<s.length&&s[i]!==c;i++)if(s[i]==='\\')i++}
  else if(c==='`'){for(i++;i<s.length&&s[i]!=='`';i++){if(s[i]==='\\')i++;else if(s[i]==='$'&&s[i+1]==='{')i=close(s,i+2)}}
  else if(c==='/'&&isRe(prev,s.slice(Math.max(i0,i-12),i))){i=reEnd(s,i)-1;prev='"';continue}
  else if(c==='{')d++;else if(c==='}'){if(!d)return i;d--}
  if(!/\s/.test(c))prev=c}
  throw Error('템플릿의 끝을 찾지 못함: '+s.slice(i0,i0+80))}
// 앞 글자로 나눗셈과 정규식을 구분한다
const isRe=(prev,before)=>!prev||/[(,=:[!&|?{};+\-*%~^<>]/.test(prev)||/\b(return|typeof|case|of|in)\s*$/.test(before);
const reEnd=(s,i)=>{let j=i+1,set=false;for(;j<s.length&&(s[j]!=='/'||set);j++){if(s[j]==='\\')j++;else if(s[j]==='[')set=true;else if(s[j]===']')set=false}return j+1};
const text=(t,tr,vals)=>/<[a-z/!]/i.test(t)||/^[^<]*">/.test(t)?html(t,tr,vals):seg(t,tr,vals);

// ── HTML과 SVG: 문단 단위로 묶는다. 글 속의 b, a, span 등은 문구에 포함한다 ──
export function html(s,tr,vals){
  let out='',run=[],pre=false,m;
  const attrs=t=>HAN.test(t)?t.replace(/(=\s*)("([^"]*)"|'([^']*)')/g,(all,e,q,a,b)=>HAN.test(q)?e+q[0]+seg(a??b,tr,vals).replace(new RegExp(q[0],'g'),q[0]==='"'?'&quot;':'&#39;')+q[0]:all):t;
  const name=t=>t.match(/^<\/?([a-z0-9]+)/i)?.[1].toLowerCase();
  const flush=r=>{const raw=r.map(x=>x.s).join('');if(!HAN.test(raw))return raw;
    let d=0,own=false,bad=false;for(const x of r){if(x.t){if(!d&&/[^\s·|/,:]/.test(x.s))own=true}else if(!VOID.has(name(x.s))){d+=x.s[1]==='/'?-1:1;if(d<0)bad=true}}
    if(own||bad||d)return seg(raw,tr,vals);
    // 바로 아래에 글이 없으면 요소마다 따로 번역한다
    let o='',k=0;while(k<r.length){const x=r[k];if(x.t||VOID.has(name(x.s))){o+=x.s;k++;continue}
      let e=k,dd=0;do{const y=r[e];if(!y.t&&!VOID.has(name(y.s)))dd+=y.s[1]==='/'?-1:1;e++}while(dd);
      o+=attrs(x.s)+flush(r.slice(k+1,e-1))+r[e-1].s;k=e}
    return o};
  const end=()=>{out+=flush(run);run=[]};
  const head=s.match(/^[^<>]*">/);if(head){out=head[0];s=s.slice(out.length)} // 태그 중간에서 시작한 문자열
  // 조각으로 나눈다: 주석, script와 style 전체, 태그, 글. 태그의 끝은 따옴표 밖의 >이다
  const next=i=>{if(s[i]!=='<'||!/[a-z/!]/i.test(s[i+1]||'')){let j=s.indexOf('<',i+1);return j<0?s.length:j}
    if(s.startsWith('<!--',i)){const j=s.indexOf('-->',i);return j<0?s.length:j+3}
    let j=i+1,q='';for(;j<s.length;j++){const c=s[j];if(q){if(c===q)q=''}else if(c==='"'||c==="'")q=c;else if(c==='>')break}
    const k=s.slice(i,i+7).match(/^<(script|style)/i);if(k){const z=s.indexOf('</'+k[1],j);if(z>=0)return s.indexOf('>',z)+1}
    return Math.min(j+1,s.length)};
  for(let i=0,j;i<s.length;i=j){j=next(i);const t=s.slice(i,j);m=/^<(script|style)\b/i.exec(t);
    if(m&&/<\/(script|style)>$/i.test(t)){end();const k=t.indexOf('>')+1,z=t.lastIndexOf('</');out+=attrs(t.slice(0,k))+(m[1].toLowerCase()==='script'?code(t.slice(k,z),tr):t.slice(k,z))+t.slice(z);continue}
    if(t.startsWith('<!--')){end();out+=t;continue}
    if(t[0]==='<'&&t.length>1){const n=name(t);if(n==='pre'){end();pre=t[1]!=='/';out+=attrs(t);continue}
      if(pre||!INLINE.has(n)||!t.endsWith('>')){end();out+=attrs(t)}else run.push({s:t});continue}
    if(pre){out+=HAN.test(t)?listing(t,tr):t;continue}
    run.push({t:1,s:t})}
  end();return out}
// 페이지에 넣은 프로그램. .ino 파일과 같은 문구로 번역한다
const listing=(t,tr)=>{const d=t.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#(39|x27);/g,"'").replace(/&amp;/g,'&');
  return code(d,tr,{ino:true}).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')};
export const convert=(file,s,tr)=>/\.(html|svg)$/.test(file)?html(s,tr):/\.(ino|h)$/.test(file)?code(s,tr,{ino:true}):/\.js$/.test(file)?code(s,tr):s;

// ── 번역 파일 ──
export const load=n=>{const f=path.join(root,'i18n',n+'.json');return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):{}};
export const names=()=>fs.existsSync(path.join(root,'i18n'))?fs.readdirSync(path.join(root,'i18n')).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).sort():[];
export const group=p=>p.includes('/')?p.split('/')[0]:'home';
// 파일에 맞는 번역 함수: 그 폴더 → 공용 → (첫 페이지와 공용 파일만) 모든 폴더
const cache={};const dict=n=>cache[n]??=load(n);
export const lookup=p=>{const g=group(p),base=path.basename(p),list=[g,'assets','common',...(g==='home'||g==='assets'?names():[])];
  return k=>{for(const n of list){const d=dict(n);if(Object.hasOwn(d,base+'::'+k))return d[base+'::'+k];if(Object.hasOwn(d,k))return d[k]}return null}};
// 번역할 파일: 외부 라이브러리와 개발 도구는 제외한다
const SKIP=/^(\.|_site|i18n|tools|node_modules)|\/vendor\//;
export const files=()=>fs.readdirSync(root,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>path.relative(root,path.join(f.parentPath,f.name)).split(path.sep).join('/')).filter(p=>!SKIP.test(p)&&!/^(README|CLAUDE|LICENSE)/.test(p)).sort();
// 첫 페이지의 noscript 목록은 제목만 번역하면 되므로 따로 처리한다
const homeLine=/^<li>([^<:]+): (<a href="[^"]+">.*)<\/li>/gm;
export const homeList=(s,tr)=>s.replace(homeLine,(all,f,l)=>`<li>${tr(f)??f}: ${l.replace(/>([^<>]+)<\/a>/g,(m,t)=>`>${tr(t)??t}</a>`)}</li>`);

// 폴더에 필요한 문구를 순서대로 모은다
export function keys(name,all=false){
  if(name==='common'){const n=new Map();for(const g of new Set(files().map(group)))if(g!=='assets'&&g!=='home')for(const [k,v] of keys(g,true))n.set(k,[...(n.get(k)||[]),v]);
    return new Map([...n].filter(([k,l])=>l.length>2&&!Object.hasOwn(dict('assets'),k)).map(([k,l])=>[k,l[0]]))}
  const found=new Map(),rec=(f,shared)=>(k,vals)=>{if(shared?.(k)!=null)return null;if(!found.has(k))found.set(k,{f,vals:vals||[]});return null};
  const common=name==='assets'||all?null:k=>['assets','common'].some(n=>Object.hasOwn(dict(n),k))&&!Object.hasOwn(dict(name),k)?1:null;
  const data=()=>new Function(fs.readFileSync(path.join(root,'assets/blueprints.js'),'utf8')+';return {FIELDS,BASICS,BLUEPRINTS,LEVELS}')();
  const strings=(o,f)=>{if(typeof o==='string'){if(HAN.test(o))text(o,f)}else if(o&&typeof o==='object')Object.values(o).forEach(v=>strings(v,f))};
  const D=data(),fields=new Set(D.FIELDS);
  for(const p of files())if(group(p)===name){let s=fs.readFileSync(path.join(root,p),'utf8');if(!/\.(html|svg|ino|h|js)$/.test(p))continue;
    if(p==='assets/blueprints.js'){for(const f of [...D.FIELDS,...D.LEVELS.map(l=>l.name)])rec(p)(f);continue}
    if(p==='index.html')s=s.replace(homeLine,'');
    convert(p,s,rec(p,common))}
  // blueprints.js에 있는 이 폴더의 항목
  const r=rec('blueprints.js',common);for(const b of [...D.BASICS,...D.BLUEPRINTS])if(b.path.split('/')[0]===name)strings(Object.fromEntries(Object.entries(b).filter(([k])=>!['path','practice','cover','field','fields'].includes(k))),r);
  for(const k of [...found.keys()])if(fields.has(k)&&name!=='assets')found.delete(k);
  return found}
// 제품과 이론 페이지의 이름: blueprints.js의 title과 그 번역. 이름은 JSON에만 두고 안내에는 목록을 만들지 않는다
export const titles=()=>{const D=new Function(fs.readFileSync(path.join(root,'assets/blueprints.js'),'utf8')+';return [...BASICS,...BLUEPRINTS]')();
  return D.map(b=>({dir:group(b.path),pages:[b.path,b.practice].filter(Boolean),ko:b.title,en:lookup(b.path)(b.title)}))};
// 이름이 없거나, 겹치거나, 페이지 제목이나 다른 JSON에서 다르게 쓴 것
export function nameProblems(want){const bad=[],seen=new Map();
  for(const {dir,pages,ko,en} of titles()){if(want?.length&&!want.includes(dir))continue;
    if(!en){bad.push(['영어 이름 없음',dir,ko]);continue}
    if(seen.has(en))bad.push(['영어 이름이 겹침',dir,seen.get(en),en]);seen.set(en,dir);
    for(const n of names())for(const [k,v] of Object.entries(dict(n)))if(k.replace(/^[\w.-]+::/,'')===ko&&v!==en)bad.push(['영어 이름이 다름',`i18n/${n}.json`,v,en]);
      else if(k.includes(`>${ko}</a>`)&&!v.toLowerCase().includes(en.toLowerCase()))bad.push(['링크의 이름이 다름',`i18n/${n}.json`,k.slice(0,80),en]);
    for(const p of pages){const t=fs.readFileSync(path.join(root,p),'utf8').match(/<title>([\s\S]*?)<\/title>/)?.[1].trim()||'',e=lookup(p)(t)||'';
      if(t.includes(ko)&&!e.includes(en))bad.push(['페이지 제목의 이름이 다름',p,e,en])}}
  return bad}
const tagsOf=s=>(s.match(/<\/?[a-z0-9]+|href="[^"]*"|id="[^"]*"/gi)||[]).sort().join();
const phs=s=>[...new Set(s.match(PH)||[])].sort().join();
export function problems(name){const d=dict(name),bad=[];if(name!=='common')for(const [k] of keys(name)){
    if(!Object.hasOwn(d,k)){bad.push(['번역 없음',k]);continue}}
  for(const [k0,v] of Object.entries(d)){const k=k0.replace(/^[\w.-]+::/,'');if(HAN.test(v.replace(/<(\w+)[^>]*lang="ko"[^>]*>.*?<\/\1>/g,'')))bad.push(['한글이 남음',k,v]);if(phs(k)!==phs(v))bad.push(['자리표시가 다름',k,v]);if(tagsOf(k)!==tagsOf(v))bad.push(['태그나 링크가 다름',k,v])}
  return bad}

if(process.argv[1]&&path.resolve(process.argv[1])===import.meta.filename){
  const [cmd,name,file]=process.argv.slice(2),all=()=>[...new Set(files().map(group))].filter(n=>keys(n).size||names().includes(n));
  if(cmd==='todo'){const d=dict(name);let i=0,last='';for(const [k,{f,vals}] of keys(name)){i++;if(Object.hasOwn(d,k))continue;if(f!==last)console.log('\n## '+(last=f));
      console.log(`${i}|${k.replace(/\n/g,'⏎')}`);if(vals.some(v=>v!=null))console.log('    '+vals.map((v,j)=>'${'+j+'}='+(v??'').replace(/\s+/g,' ').slice(0,70)).join('  '))}}
  else if(cmd==='fill'){const d=dict(name),list=[...keys(name).keys()],out={};let n=0;
    for(const l of fs.readFileSync(file,'utf8').split('\n')){const m=l.match(/^(\d+)\s*\|(.*)$/);if(!m)continue;const k=list[m[1]-1];if(k===undefined){console.log('없는 번호',m[1]);continue}d[k]=m[2].replace(/⏎/g,'\n');n++}
    for(const k of list)if(Object.hasOwn(d,k))out[k]=d[k];for(const k of Object.keys(d))if(/^[\w.-]+::/.test(k))out[k]=d[k];
    fs.mkdirSync(path.join(root,'i18n'),{recursive:true});fs.writeFileSync(path.join(root,'i18n',name+'.json'),JSON.stringify(out,null,0).replace(/^\{/,'{\n').replace(/\}$/,'\n}\n').replace(/","/g,'",\n"'));
    cache[name]=out;console.log(`${n}개를 넣음. 남은 문구 ${list.filter(k=>!Object.hasOwn(out,k)).length}개`);for(const b of problems(name).filter(b=>b[0]!=='번역 없음'))console.log(...b)}
  else if(cmd==='check'){let bad=0;for(const n of name?process.argv.slice(3):all()){const p=problems(n),miss=p.filter(b=>b[0]==='번역 없음').length;bad+=p.length;console.log(p.length?'FAIL':'ok  ',n,miss?`번역 없음 ${miss}개`:'');for(const b of p.filter(b=>b[0]!=='번역 없음'))console.log('  ',...b)}
    const p=nameProblems(process.argv.slice(3));bad+=p.length;console.log(p.length?'FAIL':'ok  ','제품 이름');for(const b of p)console.log('  ',...b);process.exit(bad?1:0)}
  else if(cmd==='names')for(const t of titles())console.log([t.dir,t.ko,t.en??'번역 없음'].join(' | '))
  else{console.log('todo, fill, check, names 가운데 하나를 쓰세요');process.exit(1)}
}
