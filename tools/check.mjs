// 페이지를 Chrome에서 열어 점검한다. Chrome과 Node.js 22 이상이 필요하다. 실패가 있으면 종료 코드가 1이다.
//   node tools/check.mjs                       전체: 목록 데이터, 파일, 메타 태그, 링크와 앵커, 가로 넘침, 헤더의 글자 겹침, 스크립트 오류
//   node tools/check.mjs line-tracer optics    이름을 준 폴더만 자세히: 위 항목에 더해 절마다 화면 저장, 3D 분해와 작동, 조립 실습 완주
//                                              하우징을 고르는 제품(housing.js의 HOUSINGS가 둘 이상)은 전체와 이름을 준 점검 모두 선택마다 따로 본다
//   --page, --practice                             이름을 준 폴더에서 화면만, 또는 실습만 점검한다. 두 명령을 동시에 실행하면 빨리 끝난다
//   --part 1/6                                 전체 점검을 나눈 조각. 두 언어의 여섯 조각과 데이터 점검을 함께 실행하는 명령은 tools/check-all.mjs
//   --links DIR                                --part와 함께 쓰면 링크를 확인하지 않고 페이지의 id와 링크를 DIR에 저장한다. --part 0/6이면 저장한 여섯 조각을 모아 링크와 앵커만 확인한다.
//                                              --links가 없으면 조각이 자기 페이지의 링크를 직접 확인하고, 링크가 가리키는 다른 조각의 페이지도 연다
//   --site DIR                                 이미 만든 사이트(build.mjs --out DIR)를 연다. 생략하면 임시 폴더에 만든다
//   --lang en                                  영어 사이트(/en/)를 점검한다. 기본값은 ko. 번역이 빠졌거나 한글이 남았거나 그림 속 글자가 넘치면 실패다
//   --shots DIR                                화면을 저장할 폴더 (기본값: 임시 폴더의 maker-check)
//   임시 폴더의 위치와 응답 시간 제한을 바꾸는 환경 변수는 tools/lib/chrome.mjs에 있다
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {build,serve,BASE,LANGS} from './build.mjs';import {workdir,cleanup,launch,reason,space} from './lib/chrome.mjs';import {root,read,has} from './lib/paths.mjs';import {load,dir,FIELDS,BASICS,BLUEPRINTS,LEVELS} from './lib/data.mjs';import {source,program} from './lib/source.mjs';import {problems} from './i18n.mjs';import {BOOKS,chapters,relink} from './lib/chapters.mjs';
const args=process.argv.slice(2);
const flag=n=>{const i=args.indexOf(n);return i>=0&&!!args.splice(i,1)},opt=n=>{const i=args.indexOf(n);return i>=0?args.splice(i,2)[1]:null};
const only=flag('--page')?'page':flag('--practice')?'practice':'',[part,parts]=(opt('--part')||'1/1').split('/').map(Number),lang=opt('--lang')||'ko',ready=(x=>x&&path.resolve(x))(opt('--site')),gather=(x=>x&&path.resolve(x))(opt('--links')),shots=path.resolve(opt('--shots')||path.join(os.tmpdir(),'maker-check'),lang==='ko'?'':lang),want=args.map(a=>a.replace(/\/$/,'')),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let bad=0;const fail=(...m)=>{bad++;console.log('FAIL',...m)},ok=(n,v,x='')=>v?console.log('ok  ',n):fail(n,x);
const {MAKERS,SENDS}=load('assets/order.js','MAKERS SENDS',{document:{getElementById:()=>null}});

// ── 목록 데이터와 파일 ──
const pages=['index.html',...BASICS.map(b=>b.path),...BLUEPRINTS.flatMap(b=>[b.path,b.practice].filter(Boolean)),...fs.readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory()&&!/^[._]/.test(d.name)&&has(d.name+'/index.html')).map(d=>d.name+'/index.html')].filter((p,i,a)=>a.indexOf(p)===i);
for(const n of want)if(!pages.some(p=>dir(p)===n))fail('폴더에 index.html이 없음',n);
const mine=want.length?pages.filter(p=>want.includes(dir(p))&&(!only||(only==='practice')===p.endsWith('practice.html'))):pages.filter((p,i)=>i%parts===part-1),all=want.length?mine.flatMap(p=>[p,...chapters(p)]):pages.flatMap(p=>[p,...chapters(p)]).filter((p,i)=>i%parts===part-1),home=source('index.html'),listed=[...BASICS,...BLUEPRINTS].flatMap(b=>[b.path,b.practice]);
for(const b of [...BASICS,...BLUEPRINTS]){if(want.length&&!want.includes(dir(b.path)))continue;
  const fs_=b.fields||[b.field];if(!fs_.length||fs_.some(f=>!FIELDS.includes(f))||new Set(fs_).size!==fs_.length)fail(b.path,'분야가 비었거나 겹치거나 FIELDS에 없음',fs_.join());
  if(BLUEPRINTS.includes(b)){if(!b.make?.length)fail(b.path,'제작을 맡길 부품(make)이 없음');for(const m of b.make||[])if(!MAKERS[m.k]||!SENDS[m.send]||!m.what)fail(b.path,'make의 k, send, what 오류',JSON.stringify(m));
    const s=read(b.path);for(const x of['id="olist"','href="#order"','assets/order.js'])if(!s.includes(x))fail(b.path,'제작 의뢰 절에 필요한 요소 없음',x);
    for(const f of b.fields)if(!home.split('\n').some(l=>l.startsWith(`<li>${f}: `)&&l.includes(`href="${b.path}"`)))fail(b.path,'noscript 목록의 분야에 없음',f)}
  for(const k of BLUEPRINTS.includes(b)?['title','category','summary','level','power','chips','cover']:['title','small','desc'])if(!b[k])fail(b.path,'빈 항목',k);
  for(const f of [b.path,b.practice,b.cover])if(f&&!has(f))fail(b.path,'파일 없음',f);
  if(b.level&&!b.level.split('.')[0].split('~').every(x=>LEVELS.some(l=>l.name===x)))fail(b.path,'난이도(level)가 LEVELS의 이름으로 시작하지 않음',b.level);
  for(const n of b.related||[])if(n===dir(b.path)||!BLUEPRINTS.some(x=>x.path===n+'/index.html'))fail(b.path,'related에 없는 제품이나 자기 자신',n);
  if(!home.includes(`href="${b.path}"`))fail(b.path,'index.html의 noscript 목록에 없음')}
// ── 공구 안내의 데이터 ── 제품 페이지의 "필요한 공구" 문단과 workshop/tools.js의 NEEDS를 대조한다. 공구의 이름은 NAMES의 정규식으로, 드릴 날은 지름으로 찾는다
{const {KITS,TOOLS,NEEDS}=load('workshop/tools.js','KITS TOOLS NEEDS'),W='workshop/tools.js',MODELS=read('workshop/tools3d.js'),list=s=>s?s.split(' '):[],
  NAMES={meter:/멀티미터/,cutter:/니퍼/,strip:/스트리퍼|피복 제거기/,tweezer:/핀셋/,driver:/드라이버/,iron:/인두|납땜하면/,knife:/칼(?!림바)|(?<!볼트 )커터,/,saw:/(?<!쇠|원형 |금속용 실)톱(?!대)/,drill:/드릴/,hole:/홀쏘|목공 비트|목공용 날|홀 커터|원형 톱/,sink:/카운터싱크|접시머리 비트/,paper:/사포/,file:/(?<![가-힣])줄(?=[,과이.]|$)/,clamp:/클램프/,square:/직각자/,caliper:/캘리퍼스/,hex:/육각 렌치/,spanner:/스패너|몽키 렌치|소켓 렌치/,scale:/저울/,hacksaw:/쇠톱|파이프 커터/,vise:/(?<!핀)바이스/,tap:/M\d 탭/,snips:/금속판용 가위/,eye:/보안경|보호 안경|방진 마스크/};
  for(const t of TOOLS)if(!NAMES[t.id]||list(t.k).some(k=>!KITS[k]))fail(W,'NAMES에 없는 공구이거나 없는 묶음',t.id);else if(!new RegExp(`^    ${t.id}(\\(\\)\\{|:)`,'m').test(MODELS))fail('workshop/tools3d.js','3D 모형이 없는 공구',t.id);
  for(const n of Object.keys(NEEDS))if(!BLUEPRINTS.some(b=>dir(b.path)===n))fail(W,'제품 목록에 없는 이름',n);
  for(const b of BLUEPRINTS){const n=dir(b.path),x=NEEDS[n];if(want.length&&!want.includes(n)&&!want.includes('workshop'))continue;if(!x){fail(b.path,'workshop/tools.js의 NEEDS에 제품이 없음');continue}
    const s=read(b.path),h=s.match(/<h3[^>]*>[^<]*공구[^<]*<\/h3>([\s\S]*?)(?=<h3|<\/section>)/)?.[1];if(!h){fail(b.path,'필요한 공구 문단이 없음');continue}
    if(!h.includes('href="../workshop/index.html#tools"'))fail(b.path,'공구 문단에 공구 안내 링크가 없음');
    const t=h.replace(/<p><a href="\.\.\/workshop[\s\S]*?<\/p>/,'').replace(/<[^>]*>/g,' '),got=[...list(x.need),...list(x.opt)],text=Object.keys(NAMES).filter(k=>NAMES[k].test(t));
    const bits=[...t.matchAll(/((?:\d+(?:\.\d+)?(?:mm)?[,·와과 ]*)+)(?:드릴 )?(?:날|비트)|드릴\(([^)]*)\)/g)].flatMap(m=>(m[1]||m[2]).match(/\d+(?:\.\d+)?/g)).map(Number).filter((v,i,l)=>l.indexOf(v)===i).sort((a,b)=>a-b).join();
    const a=text.filter(k=>!got.includes(k)),c=got.filter(k=>!text.includes(k));if(a.length||c.length||new Set(got).size!==got.length)fail(b.path,'공구 문단과 NEEDS가 다름',`문단에만 ${a.join()||'없음'}, NEEDS에만 ${c.join()||'없음'}`);
    if(bits!==[...x.d||[]].sort((a,b)=>a-b).join())fail(b.path,'드릴 날의 지름이 문단과 다름',`문단 ${bits||'없음'}, NEEDS ${x.d||'없음'}`)}}
// ── 절마다 나눈 페이지의 스크립트: inPage가 찾는 id가 원본에 없으면 오류 없이 빈 그림이 된다 ──
for(const p of mine){const d=dir(p);if(!BOOKS[d]||!has(p))continue;const s=read(p),ids=[...s.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  for(const f of fs.readdirSync(path.join(root,d)).filter(f=>f.endsWith('.js')))for(const m of read(d+'/'+f).matchAll(/^inPage\('([^']+)'/gm))if(!ids.includes(m[1]))fail(d+'/'+f,'inPage의 id가 페이지에 없음',m[1]);
  for(const m of s.matchAll(/data-for="([^"]*)"/g))for(const x of m[1].split(' '))if(!BOOKS[d].at[x])fail(p,'data-for의 id가 절에 없음',x)}
for(const p of mine){if(!has(p))continue;const raw=read(p),s=source(p),u=BASE+(p.endsWith('practice.html')?p:p.replace(/index\.html$/,''));
  // 빌드가 채우는 내용은 원본에 직접 쓰지 않는다
  if(p.endsWith('practice.html')){if(/<(script|link|body|noscript)\b|<meta (?!charset)|<!--(META|HEADER|FOOTER)/.test(raw))fail(p,'조립 실습의 원본에는 제목, 그 페이지만의 <style>, <!--PRACTICE …-->만 둠')}
  else if(!raw.includes('<!--META')||/<meta (name="description"|property="og:)|fonts\.googleapis/.test(raw))fail(p,'메타 태그와 글꼴은 <!--META-->로만 넣음');
  // 두 페이지가 함께 쓰는 제품 파일은 같은 순서로 읽는다
  if(p.endsWith('practice.html')){const files=t=>[...t.matchAll(/<script\b[^>]*\ssrc="([^"]+)"/g)].map(m=>m[1]).filter(f=>!f.startsWith('../assets/')),a=files(s),b=files(read(dir(p)+'/index.html')),x=a.filter(f=>b.includes(f)).join(),y=b.filter(f=>a.includes(f)).join();
    if(x!==y)fail(p,'index.html과 함께 쓰는 제품 파일의 순서가 다름',`practice.html ${x}, index.html ${y}`)}
  if(p===dir(p)+'/index.html'&&/<script>/.test(raw))fail(p,'페이지의 코드는 page.js에 둠');
  if(p===dir(p)+'/index.html'&&program(dir(p))!==null&&!raw.includes('<code id="src"><!--PROGRAM--></code>'))fail(p,'프로그램은 <!--PROGRAM-->으로만 넣음');
  for(const m of p.endsWith('practice.html')?['<!--FOOTER-->']:['<!--HEADER-->','<!--FOOTER-->'])if(s.split(m).length!==2)fail(p,'공통 헤더나 푸터의 자리가 하나가 아님',m);if(/class="sitebar"|<footer/.test(s))fail(p,'헤더와 푸터는 assets/layout/에만 둠');
  for(const t of [`rel="canonical" href="${u}"`,`property="og:url" content="${u}"`,'property="og:title"','property="og:image"','name="description"'])if(!s.includes(t))fail(p,'메타 태그 없음',t);
  if(p!=='index.html'&&!/^(design|housing|workshop|books)\//.test(p)&&!listed.includes(p))console.log('note',p,'blueprints.js 목록에 없는 페이지')}

// ── 공유 이미지: 페이지마다 자기 내용의 이미지를 가리키고, 한국어와 영어 파일이 1200×630인지 ──
const dim=f=>{const b=fs.readFileSync(path.join(root,f));if(f.endsWith('.png'))return b.readUInt32BE(16)+'x'+b.readUInt32BE(20);for(let i=2;i<b.length;i+=2+b.readUInt16BE(i+2))if(b[i]===255&&b[i+1]>=0xc0&&b[i+1]<=0xc2)return b.readUInt16BE(i+7)+'x'+b.readUInt16BE(i+5)};
for(const p of mine){if(!has(p))continue;const img=p==='index.html'?'assets/og.png':dir(p)+(p.endsWith('practice.html')?'/og-practice.jpg':'/og.png'),got=source(p).match(/property="og:image" content="([^"]*)"/)?.[1];
  if(got!==BASE+img)fail(p,'공유 이미지가 페이지와 다름',got);
  for(const f of [img,img.replace(/\.(\w+)$/,'.en.$1')])if(!has(f))fail(p,'공유 이미지 없음. node tools/og.mjs를 실행하지 않음',f);else if(dim(f)!=='1200x630')fail(p,'공유 이미지의 크기가 1200x630이 아님',f+' '+dim(f))}

// ── 하우징을 고르는 제품 ── housing.js의 HOUSINGS가 둘 이상이면 선택마다 {name,id}를 돌려준다. 고르지 않는 제품은 이름이 빈 선택 하나다
const picks=n=>picks[n]??=(()=>{const L=has(n+'/housing.js')&&load(n+'/housing.js','HOUSINGS').HOUSINGS||[];if(L.length<2)return [{name:'',id:n}];
  if(L.some(h=>!/^[a-z0-9-]+$/.test(h.case||''))||new Set(L.map(h=>h.case)).size!==L.length||new Set(L.map(h=>h.id)).size!==L.length)fail(n,'HOUSINGS의 case나 id가 비었거나 겹침');return L.map(h=>({name:h.case,id:h.id}))})();
const lessons=n=>{const {LESSONS,LESSONS_BY}=load(n+'/lessons.js','LESSONS LESSONS_BY'),L=LESSONS_BY||LESSONS;return c=>Array.isArray(L)?L:L[c.name]||[]},of=(p,c)=>c.name?`${p} (${c.name})`:p;

// ── 조립 실습의 단계 해설: 단계마다 의미 하나, 이론 둘 이상, 관련 페이지 링크 하나 이상 ──
for(const p of mine)if(p.endsWith('practice.html')){const f=dir(p)+'/lessons.js';if(!has(f)){fail(p,'단계 해설(lessons.js)이 없음');continue}
  const get=lessons(dir(p)),plain=t=>String(t||'').replace(/<[^>]*>/g,'');
  for(const c of picks(dir(p))){const L=get(c),q=of(p,c);if(!L.length)fail(q,'단계 해설이 비었음');
  L.forEach((l,i)=>{if(plain(l.why).length<80)fail(q,`${i+1}단계 해설의 의미가 짧음`);if(!(l.theory?.length>=2)||l.theory.some(([h,t])=>!h||plain(t).length<100))fail(q,`${i+1}단계 해설의 이론이 둘 미만이거나 짧음`);if(!l.more?.length)fail(q,`${i+1}단계 해설에 관련 페이지 링크가 없음`)})}}
if(lang==='en')for(const n of want.length?want:part===1?['home','assets']:[])for(const b of problems(n))fail(n,...b);

// ── 빌드한 사이트를 여는 서버와 Chrome ──
let srv;
try{
  const tmp=workdir(),site=ready||path.join(tmp,'site');if(!ready)build(site);srv=await serve(site);const made=p=>fs.existsSync(path.join(site,lang,p)),W=`http://127.0.0.1:${srv.address().port}/`,R=W+lang+'/';
  let errs=[];const {send,ev}=await launch(lang,d=>{
    if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);
    else if(d.method==='Network.responseReceived'&&d.params.response.status>=400&&!d.params.response.url.endsWith('favicon.ico')&&d.params.response.url.startsWith(W))errs.push(d.params.response.status+' '+d.params.response.url)});
  for(const d of ['Page','Runtime','Network'])await send(d+'.enable');
  const size=(w,h=900)=>send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});
  const go=async(p,ms=200)=>{errs=[];await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:R+p});for(let i=0;i<150;i++){await sleep(60);if(await ev(`document.readyState==='complete'&&location.href===${JSON.stringify(R+p)}`))break}await sleep(ms)};
  // 하우징을 골라 연다. 제품 페이지는 단추(data-pickcase)를 누르고 그 하우징의 도면까지 계산한다. 조립 실습은 주소의 ?case=로 고른다
  const query=(p,c)=>c.name&&p.endsWith('practice.html')?'?case='+c.name:'';
  const open=async(p,c,ms)=>{await go(p+query(p,c),ms);if(!c.name)return;
    if(!query(p,c)){await ev(`document.querySelector('[data-pickcase="${c.name}"]')?.click()`);await ev(`Promise.all([...document.querySelectorAll('.hs')].filter(e=>e.checkVisibility()).map(e=>e.housing?.load()))`);await sleep(300)}
    const on=await ev(`[...new Set([...document.querySelectorAll('[data-pickcase][aria-pressed=true],[data-pickcase][aria-current]')].map(e=>e.dataset.pickcase))].join()`),part=await ev(`[...document.querySelectorAll('[data-case]')].filter(e=>!e.hidden).map(e=>e.dataset.case).filter(x=>x!==${JSON.stringify(c.name)}).join()`);
    if(on!==c.name||part)fail(of(p,c),'하우징을 고를 수 없음',`고른 것 ${on||'없음'}, 함께 보이는 것 ${part||'없음'}`)};
  const shot=async n=>{fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,n+'.png'),Buffer.from((await send('Page.captureScreenshot',{format:'png'})).data,'base64'))};
  const clean=p=>{if(errs.length)fail(p,'스크립트나 파일 오류',errs.slice(0,3).join('\n'));errs=[]};

  // ── 모든 페이지: 넘침, 중복 id, 메뉴, 링크와 앵커 ──
  const ids={},links=[],seen=new Map();
  const look=()=>ev(`({over:document.documentElement.scrollWidth-innerWidth,ids:[...document.querySelectorAll('[id]')].map(e=>e.id),h1:document.querySelectorAll('h1').length,menu:!!document.querySelector('.menubtn'),pager:!!document.querySelector('.pager'),links:[...document.querySelectorAll('a[href]')].map(a=>a.href),lang:[...document.querySelectorAll('.lang a')].map(a=>a.href),related:[...document.querySelectorAll('.related a')].map(a=>a.href),imgs:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)})`);
  // 영어 화면: 남은 한글, 그림 밖으로 나가거나 서로 겹친 글자
  const left=`(()=>{const o=[],H=/[가-힣]/,w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();)if(H.test(n.data)&&!n.parentElement.closest('[lang=ko],script,style,noscript${want.length?',.menupanel,.pager':''}'))o.push(['한글이 남음',n.data.trim().slice(0,60)]);
    for(const e of document.querySelectorAll('[aria-label],[title],[alt],[placeholder],[content]'))if(!e.closest('[lang=ko]${want.length?',.menupanel,.pager':''}'))for(const a of ['aria-label','title','alt','placeholder','content'])if(H.test(e.getAttribute(a)||''))o.push(['속성에 한글이 남음',a+'='+e.getAttribute(a).slice(0,60)]);
    for(const s of document.querySelectorAll('svg')){if(s.closest('.stepfig'))continue;const onBoard=!!s.closest('#board'),b=s.getBoundingClientRect();if(!b.width||getComputedStyle(s).overflow==='visible')continue;const t=[...s.querySelectorAll('text')].filter(x=>x.textContent.trim()&&x.checkVisibility()).map(x=>[x,x.getBoundingClientRect()]).filter(([,r])=>r.width);
      for(const [x,r] of t)if(r.left<b.left-3||r.right>b.right+3)o.push(['그림 밖으로 나간 글자',(s.id||s.closest('[id]')?.id||'')+': '+x.textContent.slice(0,60)+' ('+Math.round(Math.max(b.left-r.left,r.right-b.right))+'px)']);
      for(let i=0;i<t.length;i++)for(let j=i+1;j<t.length;j++){if(onBoard&&[t[i],t[j]].some(([e])=>/^\\d{1,2}$/.test(e.textContent.trim())))continue;const p=t[i][1],q=t[j][1],x=Math.min(p.right,q.right)-Math.max(p.left,q.left),y=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(x>4&&y>.45*Math.min(p.height,q.height)&&!t[i][0].closest('[transform*=rotate]')&&!t[j][0].closest('[transform*=rotate]'))o.push(['그림 속 글자가 겹침',(s.id||s.closest('[id]')?.id||'')+': '+t[i][0].textContent.slice(0,40)+' / '+t[j][0].textContent.slice(0,40)])}}
    return o.slice(0,25)})()`;
  // 복사 단추: 눌렀을 때 복사하는 글이 'L1: …'처럼 주소의 스킴으로 시작하거나 복사하지 않는 단추가 있으면 돌려준다. iOS 17부터 그런 글을 주소로 붙여 넣는다
  const copied=`(async()=>{const o=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{o.push(t)}}});const b=[...document.querySelectorAll('#copy,button#cc,[data-a=copy]')];for(const e of b)e.click();await new Promise(r=>setTimeout(r,50));delete navigator.clipboard;
    return [...o.filter(t=>/^\\s*[a-z][a-z0-9+.-]*:/i.test(t)).map(t=>['복사한 글이 주소처럼 시작함. iOS가 글 전체를 퍼센트 인코딩함',t.slice(0,40)]),...b.length===o.length?[]:[['눌러도 복사하지 않는 복사 단추가 있음','단추 '+b.length+'개, 복사한 글 '+o.length+'개']]]})()`;
  // 헤더: 폭마다 글자가 서로 겹치는지 본다. 상자는 줄어들고 글자만 넘칠 수 있어 글자의 위치를 쓴다. 언어 선택은 테두리까지 본다. style.css의 기준 폭(356, 385, 480, 520, 560, 600, 680, 760, 860px) 바로 위가 가장 좁다
  // 3D 화면을 폭마다 다시 그리지 않도록, 헤더와 스타일만 iframe에 복사하고 그 폭을 바꾼다
  const WIDTHS=[320,357,386,390,440,481,521,540,561,580,601,620,681,700,761,861,900];
  const headText=`(async()=>{const h=document.querySelector('.sitebar,.gh0'),f=document.createElement('iframe'),out=[];if(!h)return ['헤더가 없음'];f.style.cssText='position:fixed;left:0;top:0;height:400px;border:0';
    f.srcdoc='<!DOCTYPE html><html lang="'+document.documentElement.lang+'"><head>'+[...document.querySelectorAll('link[rel=stylesheet],style')].map(e=>e.href?'<link rel="stylesheet" href="'+e.href+'">':e.outerHTML).join('')+'</head><body>'+h.outerHTML+'</body></html>';
    await new Promise(ok=>{f.onload=ok;document.body.append(f)});const d=f.contentDocument,r=d.createRange();d.body.offsetWidth;await d.fonts.ready;
    for(const w of ${JSON.stringify(WIDTHS)}){f.style.width=w+'px';const e=[...d.querySelectorAll('a,button,h1,.lang')].filter(x=>!x.closest('.menupanel,.lang a')&&x.checkVisibility()).map(x=>{r.selectNodeContents(x);return x.matches('.lang')?['언어 선택',x.getBoundingClientRect()]:[x.innerText.trim(),r.getBoundingClientRect()]}).filter(([,b])=>b.width),o=e.length<4?['글자를 찾지 못함']:[];
      e.forEach(([n,a],i)=>{if(a.left<0||a.right>w)o.push(n+' 화면 밖');for(const [m,b] of e.slice(i+1))if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)o.push(n+' / '+m)});if(o.length)out.push(w+'px: '+o.join(', '))}
    f.remove();return out})()`;
  for(const p0 of all){if(!made(p0))continue;for(const c of picks(dir(p0))){const p=of(p0,c);let n=bad;
    for(const w of [1280,390,320]){await size(w);if(w===320||(w===390&&p0.endsWith('practice.html')))await sleep(300);else await open(p0,c);const v=await look();
      if(v.over>0)fail(p,w+'px에서 가로 넘침',v.over+'px');
      if(w===1280){ids[p0]=[...ids[p0]||[],...v.ids];links.push(...v.links.map(l=>[p,l]));const dup=v.ids.filter((x,i)=>v.ids.indexOf(x)!==i);if(dup.length)fail(p,'중복 id',dup.join());if(v.h1!==1&&!p0.endsWith('practice.html'))fail(p,'h1 개수',v.h1);if(!v.menu)fail(p,'메뉴 없음');if(v.lang.join()!==LANGS.map(l=>W+l+'/'+p0+query(p0,c)).join())fail(p,'언어 선택 링크 오류',v.lang.join());if(!v.pager&&(listed.includes(p0)||BOOKS[dir(p0)])&&!p0.endsWith('practice.html'))fail(p,'이전/다음 없음');if(BLUEPRINTS.some(b=>b.path===p0)&&(v.related.length<2||v.related.length>3||new Set(v.related).size<v.related.length||v.related.includes(R+p0)))fail(p,'관련 제품이 2~3개가 아니거나 겹침',v.related.join());if(v.imgs.length)fail(p,'읽지 못한 그림',v.imgs.join())}
      if(lang==='en'&&w===1280)for(const x of await ev(left))fail(p,...x);
      if(w===1280)for(const x of await ev(copied))fail(p,...x);
      clean(p)}
    for(const x of await ev(headText))fail(p,'헤더의 글자가 겹침',x);
    if(n===bad)console.log('ok  ',p)}}
  // ── 첫 페이지와 메뉴의 검색: 화면에 남은 제품을 목록 데이터에서 따로 계산한 결과와 비교한다 ──
  if(all.includes('index.html')){const p='index.html',EN=lang==='en',levels=b=>b.level.split('.')[0].split('~');await size(1280);
    const type=(s,v)=>`{const e=document.querySelector('${s}');e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))}`,shown=s=>ev(`[...document.querySelectorAll('${s}')].filter(e=>e.checkVisibility()).map(e=>new URL(e.href).pathname.split('/').at(-2)).join()`),names=f=>BLUEPRINTS.filter(f).map(b=>dir(b.path)).join();
    const cards='#list h3 a',rows='.bpmenu .go1';
    await go(p);ok('첫 페이지 전체 목록',await shown(cards)===names(()=>1));
    // 핵심 부품의 이름은 번역하지 않으므로 두 언어에서 결과가 같다
    for(const q of ['esp32','  LM386 ']){const w=names(b=>b.chips.toLowerCase().includes(q.trim().toLowerCase()));await ev(type('#q',q));const v=await shown(cards);ok(`첫 페이지 검색 "${q.trim()}"`,w&&v===w,`화면 ${v}, 계산 ${w}`);
      await ev(`document.querySelector('.bpmenu').hidden=false;${type('.bpmenu .search',q)}`);const m=await shown(rows);ok(`메뉴 검색 "${q.trim()}"`,m===w,`화면 ${m}, 계산 ${w}`)}
    await ev(type('#q',''));
    for(const [i,l] of LEVELS.entries()){await ev(`document.querySelectorAll('#levels button')[${i+1}].click()`);const v=await shown(cards),w=names(b=>levels(b).includes(l.name));ok('난이도 '+l.id,v===w,`화면 ${v}, 계산 ${w}`)}
    // 세 조건을 함께 고르고, 주소에 남은 조건으로 다시 열어도 같은지 본다
    await ev(`document.querySelectorAll('#levels button')[2].click();document.querySelectorAll('#fields button')[1].click();${type('#q','ESP32')}`);const w=names(b=>b.fields.includes(FIELDS[0])&&levels(b).includes(LEVELS[1].name)&&b.chips.includes('ESP32')),v=await shown(cards),at=await ev('location.search');ok('분야, 난이도, 검색어를 함께 적용',w&&v===w,`화면 ${v}, 계산 ${w}`);
    await go(p+at);ok('주소에 남긴 조건으로 다시 열기',await shown(cards)===w,at);
    await ev(type('#q','zzz'));ok('결과가 없을 때의 안내',!await shown(cards)&&await ev(`document.querySelector('#found').innerText.length>10`));await ev(`document.querySelector('#found button').click()`);ok('조건 지우기',await shown(cards)===names(()=>1)&&await ev('location.search')==='');
    if(!EN){await ev(type('#q','블루투스 스피커'));ok('띄어 쓴 이름으로 검색',(await shown(cards)).split(',').includes('bt-speaker'));await ev(type('#q','블루투스스피커'));ok('붙여 쓴 이름으로 검색',(await shown(cards)).split(',').includes('bt-speaker'))}
    await go(BLUEPRINTS[0].path);ok('제품 페이지의 헤더에 현재 위치 표시',await ev(`[...document.querySelectorAll('.sitebar nav>[aria-current]')].map(e=>e.className).join()`)==='menubtn');clean(p)}
  // ── 없는 주소: 언어에 맞는 안내가 나오고, 언어가 없는 주소는 이동한 뒤 안내가 나온다 ──
  if(all.includes('index.html')){const at=async u=>{await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:W+u});await sleep(1200);return ev(`[location.pathname,document.documentElement.lang,[...document.querySelectorAll('main h1')].filter(e=>e.checkVisibility()).length,[...document.querySelectorAll('main a')].filter(e=>e.checkVisibility()).map(e=>e.getAttribute('href')).join(' '),document.documentElement.scrollWidth<=innerWidth].join()`)};
    await size(320);for(const [u,to] of [['none/','none/'],['none/a/b.html','none/a/b.html']])for(const x of [lang+'/'+u,u+'?lang='+lang]){const v=await at(x),w=`/${lang}/${to},${lang},1,/${lang}/#blueprints /${lang}/,true`;ok('없는 주소 /'+x,v===w,`화면 ${v}, 기준 ${w}`)}
    const v=await at(BLUEPRINTS[0].path+'?lang='+lang);ok('언어가 없는 정상 주소의 이동',v.startsWith(`/${lang}/${dir(BLUEPRINTS[0].path)}/,${lang},`),v);await size(1280);errs=[]}
  // ── 링크와 앵커 ── 조각이 저장한 것은 R 다음의 주소만 있다. 조각마다 서버의 포트가 다르기 때문이다
  const file=k=>path.join(gather,`${lang}-${k}.json`);
  if(gather&&part){fs.mkdirSync(gather,{recursive:true});fs.writeFileSync(file(part),JSON.stringify({ids,links:links.filter(([,l])=>l.startsWith(R)).map(([p,l])=>[p,l.slice(R.length)])}));links.length=0}
  else if(gather)for(let k=1;k<=parts;k++){if(!fs.existsSync(file(k))){fail('링크를 저장하지 않은 조각',k+'/'+parts);continue}const x=JSON.parse(fs.readFileSync(file(k),'utf8'));Object.assign(ids,x.ids);links.push(...x.links.map(([p,l])=>[p,R+l]))}
  for(const [p,l] of links){if(!l.startsWith(R))continue;const [u,h]=l.slice(R.length).split('#'),k=(u.split('?')[0]||'index.html').replace(/\/$/,'/index.html');
    if(!seen.has(k)){seen.set(k,made(k));if(!made(k))fail(p,'없는 파일로 가는 링크',k)}
    if(h&&seen.get(k)&&k.endsWith('.html')){if(!ids[k]){await size(1280);await go(k);ids[k]=(await look()).ids}if(!ids[k].includes(decodeURIComponent(h)))fail(p,'없는 앵커',k+'#'+h)}}
  if(gather&&!part)console.log(`ok   페이지 ${Object.keys(ids).length}개의 링크 ${links.length}개`);

  // ── 이름을 준 폴더: 화면 저장, 3D, 조립 실습 ──
  for(const d of want){
    if(only!=='practice'&&has(d+'/index.html')){
      await size(390);await go(d+'/index.html',500);await shot(d+'-hero-m');await size(1280);await go(d+'/index.html',500);await shot(d+'-hero-d');
      for(const s of await ev(`[...document.querySelectorAll('main section[id]')].map(s=>s.id)`)){const [y,h]=await ev(`(()=>{const e=document.getElementById('${s}');e.scrollIntoView();return [scrollY,e.offsetHeight]})()`);
        for(let k=0;k*760<h&&k<12;k++){await ev(`scrollTo(0,${y+k*760})`);await sleep(350);await shot(`${d}-${s}${k?'-'+(k+1):''}`)}}
      // 공통 기초와 설계 방법: 절마다 나눈 페이지. 절에 있던 예전 주소로 들어오면 그 페이지로 이동하는지도 본다
      for(const p of chapters(d+'/index.html')){const s=path.basename(p,'.html');await go(p,400);const h=await ev(`document.documentElement.scrollHeight`);
        for(let k=0;k*760<h&&k<12;k++){await ev(`scrollTo(0,${k*760})`);await sleep(350);await shot(`${d}-${s}${k?'-'+(k+1):''}`)}
        clean(p);await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:R+d+'/index.html#'+s});await sleep(500);const at=await ev('location.href');if(at!==R+p)fail(p,'예전 주소에서 이동하지 않음',at)}
      if(BOOKS[d]){await size(1280);await go(d+'/index.html')}
      // 공구 안내: 표시한 공구마다 찾은 제품을 NEEDS로 따로 계산한 결과와 비교하고, 다시 열어도 표시가 남는지 본다
      if(d==='workshop'){const {TOOLS,NEEDS}=load('workshop/tools.js','TOOLS NEEDS'),all=TOOLS.map(t=>t.id),p=d+'/index.html',kit=k=>TOOLS.filter(t=>t.k.split(' ').includes(k)).map(t=>t.id);
        const got=`(()=>{const n=s=>[...document.querySelectorAll(s)].map(a=>a.getAttribute('href').split('/')[1]).sort().join();return [n('#ready a'),n('#near td:last-child a'),n('#far td:first-child a')].join(' | ')})()`;
        const calc=own=>{const g=[[],[],[]];if(own.length)for(const [n,x] of Object.entries(NEEDS))g[Math.min(2,x.need.split(' ').filter(t=>!own.includes(t)).length)].push(n);return g.map(l=>l.sort().join()).join(' | ')};
        for(const own of [[],kit('e'),kit('w'),[...kit('e'),...kit('s')],all.filter(t=>t!=='drill'),all]){await ev(`document.getElementById('clear').click();for(const t of ${JSON.stringify(own)})document.querySelector('#picks [value='+t+']').click()`);
          const v=await ev(got),w=calc(own);ok(`${d} 공구 ${own.length}개로 제품 찾기`,v===w,`화면 ${v}, 계산 ${w}`)}
        await ev(`document.getElementById('clear').click();document.querySelector('#fill [data-k=e]').click()`);await go(p);ok(d+' 표시한 공구 저장',await ev(got)===calc(kit('e')));
        await ev(`document.getElementById('find').scrollIntoView()`);await sleep(400);await shot(d+'-find-e');await ev(`document.getElementById('ready').scrollIntoView()`);await sleep(400);await shot(d+'-find-e2');await ev(`document.querySelector('#far details').open=true;document.getElementById('near').scrollIntoView()`);await sleep(400);await shot(d+'-find-e3');
        for(const w of [390,320]){await size(w);await sleep(300);const o=await ev(`document.documentElement.scrollWidth-innerWidth`);if(o>0)fail(p,w+'px에서 찾은 결과가 가로로 넘침',o+'px')}
        await size(390);await ev(`document.getElementById('find').scrollIntoView()`);await sleep(400);await shot(d+'-find-m');await ev(`document.getElementById('ready').scrollIntoView()`);await sleep(400);await shot(d+'-find-m2');
        if(lang==='en')for(const x of await ev(left))fail(p,...x);await ev(`localStorage.removeItem('my-tools')`);await size(1280)}
      if(await ev(`!!document.querySelector('#v3 .v3bar [data-a=ex],.v3bar [data-a=ex]')`)){
        await ev(`document.getElementById('v3').scrollIntoView({block:'center'})`);const c=s=>ev(`document.querySelector('.v3bar ${s}')?.click()`);
        await c('[data-a=ex]');await sleep(1300);await shot(d+'-3d-ex');await c('[data-a=ex]');await c('[data-a=run]');await sleep(1800);await shot(d+'-3d-run');await c('[data-a=run]')}
      clean(d+'/index.html');
      // 처음에 보이는 하우징은 위에서 저장했다. 나머지는 하우징에 따라 바뀌는 절만 저장한다
      for(const c of picks(d).slice(1)){const p=d+'/index.html',X=`[data-case="${c.name}"]`;await open(p,c,500);
        for(const s of await ev(`[...document.querySelectorAll('main section[id]')].filter(s=>s.querySelector('${X}')).map(s=>s.id)`)){const [y,h]=await ev(`(()=>{const e=document.getElementById('${s}');e.scrollIntoView();return [scrollY,e.offsetHeight]})()`);
          for(let k=0;k*760<h&&k<12;k++){await ev(`scrollTo(0,${y+k*760})`);await sleep(350);await shot(`${d}-${c.name}-${s}${k?'-'+(k+1):''}`)}}
        await size(390);await open(p,c,500);await ev(`document.querySelector('${X}').scrollIntoView()`);await sleep(350);await shot(`${d}-${c.name}-m`);await size(1280);clean(of(p,c))}}
    if(only==='page'||!has(d+'/practice.html'))continue;
    const get=lessons(d);for(const c of picks(d)){const L=get(c),p=d+'/practice.html',n=of(d,c),pic=c.name&&c!==picks(d)[0]?`${d}-${c.name}`:d;
    const key=`assembly-${c.id}`;await size(480,400);await open(p,c,400);await ev(`localStorage.removeItem('${key}')`);await open(p,c,400);
    // 그리기 부담을 줄이려고 작은 화면에서 진행한다. 마지막 화면이 나올 때까지 '대신 끼우기'와 확인 카드를 차례로 누른다
    const done=await ev(`(async()=>{const $=i=>document.getElementById(i),w=ms=>new Promise(r=>setTimeout(r,ms));
      const t0=performance.now();while($('final').hidden&&performance.now()-t0<90000){
        if(!$('card').hidden){for(const x of document.querySelectorAll('#cans button')){if(!$('cnext').hidden)break;x.click()}for(const x of document.querySelectorAll('#cfx button')){if(!$('cnext').disabled)break;x.click()}$('cnext').hidden=$('cnext').disabled=false;$('cnext').click();await w(20);continue}
        const n=document.querySelector('#tray .next');if($('put').hidden&&n)n.click();if(!$('put').hidden)$('put').click();await w(25)}
      return $('final').hidden?$('stname').textContent+' '+$('count').textContent:true})()`);ok(n+' 조립 실습 완주',done===true,done);
    const stages=+(await ev(`$('stname').textContent`)).match(/\d+\D+(\d+)/)?.[1];ok(n+' 단계 해설의 개수',stages===L.length,`단계 ${stages}, 해설 ${L.length}`);
    for(const [u] of L.flatMap(l=>l.more||[]))if(!/^https?:/.test(u)){const [f,h]=relink(u).split('#'),k=path.posix.join(d,f||'practice.html');if(!made(k))fail(n,'단계 해설의 링크에 파일이 없음',u);else if(h){if(!ids[k]){await size(1280);await go(k);ids[k]=(await look()).ids}if(!ids[k].includes(h))fail(n,'단계 해설의 링크에 앵커가 없음',u)}}
    await open(p,c,400);await size(1280);await shot(pic+'-practice-end');
    await ev(`localStorage.removeItem('${key}');Storage.prototype.setItem=()=>{}`);await open(p,c,400);await ev(`document.querySelector('#tray .next')?.click()`);await sleep(300);await shot(pic+'-practice');
    await size(390,800);await open(p,c,400);await shot(pic+'-practice-m');clean(of(p,c))}}
}catch(e){fail('점검을 끝내지 못함.',reason(e))}
if(bad&&space())console.log(space());
srv?.close();cleanup();
if(want.length)console.log('화면',shots);console.log(bad?`실패 ${bad}건`:'모두 통과');process.exit(bad?1:0);
