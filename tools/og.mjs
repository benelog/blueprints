// 공유 미리보기 이미지(1200×630)를 만든다. 제품 페이지는 og.png, 조립 실습은 실습 화면을 찍은 og-practice.jpg를 쓴다. Chrome과 Node.js 22 이상이 필요하다.
//   node tools/og.mjs            모든 페이지
//   node tools/og.mjs gear-winch 이름을 준 폴더만. 첫 페이지는 home, 공통 기초와 설계 방법, 하우징 안내, 추천 자료는 폴더 이름(basics, design, housing, books 등)을 쓴다
//   --practice                   조립 실습의 이미지만
//   --lang en                    영어 이미지(og.en.png, og-practice.en.jpg). 번역(i18n/)을 먼저 채운다
// 제품은 계속 늘어나므로 이미지에 개수를 넣지 않는다.
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {build,serve,slot} from './build.mjs';
const root=path.resolve(import.meta.dirname,'..'),args=process.argv.slice(2),li=args.indexOf('--lang'),lang=li<0?'ko':args.splice(li,2)[1],pi=args.indexOf('--practice'),drill=pi>=0&&!!args.splice(pi,1),want=args,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const out=fs.mkdtempSync(path.join(os.tmpdir(),'site-'));build(out);const srv=await serve(out),R=`http://127.0.0.1:${srv.address().port}/${lang}/`,site=path.join(out,lang);
// 이미지에만 쓰는 글
const T=lang==='ko'?{site:'공작 설계도',home:'직접 만들며 원리를 배우는<br>설계도 모음',basics:'직접 조작하며 익히기',design:'새 기기<br>설계 방법',design2:'요구 사양부터 검증까지,<br>계산기와 예제로 익히는 절차',housing:'하우징<br>제작 안내',housing2:'도면과 STL 준비부터<br>견적, 검사까지',books:'추천 자료',books2:'만들기와 원리를 함께<br>다루는 국내외 도서',circuit:'회로도 · 배선도',mech:'도면 · 조립도',asm:'3D 조립',practice:'3D 조립 실습',practice2:'부품을 순서대로 끼우며<br>단계마다 원리를 확인'}
  :{site:'Maker Blueprints',home:'Build it yourself and learn<br>how it works',basics:'Learn by experimenting',design:'Designing<br>a new device',design2:'From requirements to testing,<br>with calculators and examples',housing:'Enclosure<br>guide',housing2:'Drawings and STL files,<br>quotes and inspection',books:'Recommended<br>books',books2:'Books on building things<br>and how they work',circuit:'Schematic · Wiring',mech:'Drawings · Assembly',asm:'3D assembly',practice:'3D assembly practice',practice2:'Fit the parts in order and<br>see why at every step'};
await slot();
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'og-')),chrome=spawn(process.env.CHROME||'google-chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--hide-scrollbars','--lang='+lang,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','about:blank'],{stdio:'ignore'});
try{
  const pf=path.join(prof,'DevToolsActivePort');for(let i=0;i<100&&!fs.existsSync(pf);i++)await sleep(100);await sleep(100);
  const port=fs.readFileSync(pf,'utf8').split('\n')[0],t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page'),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const wait=new Map();ws.onmessage=e=>{const d=JSON.parse(e.data);wait.get(d.id)?.(d.result);wait.delete(d.id)};
  const send=(method,params={})=>new Promise(r=>{wait.set(++id,r);ws.send(JSON.stringify({id,method,params}))}),ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value};
  await send('Emulation.setDeviceMetricsOverride',{width:1200,height:630,deviceScaleFactor:1,mobile:false});
  const go=async u=>{await send('Page.navigate',{url:u});for(let i=0;i<100;i++){await sleep(60);if(await ev(`document.readyState==='complete'&&location.href===${JSON.stringify(u)}`))break}};
  const svg=async(p,sel,pre='')=>{await go(R+p);await ev(pre+';0');await sleep(150);return ev(`(()=>{const s=document.querySelector('${sel}');s.removeAttribute('id');return s.outerHTML.replace(/var\\(--onsign\\)/g,'#17160f').replace(/var\\(--ink\\)/g,'#17160f')})()`)};
  const css=`*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:"IBM Plex Sans KR";word-break:keep-all;display:flex}h1{font:400 66px/1.18 "Black Han Sans"}.l{background:#17160f;color:#fff;width:400px;padding:52px 40px;display:flex;flex-direction:column}.l i{font:400 25px/1.2 "Black Han Sans";color:#ffd21f}.l h1{margin:auto 0 22px}.l p{font-size:25px;line-height:1.5;color:#d9d5c4;margin-bottom:auto}.l b{align-self:flex-start;margin-bottom:auto;background:#ffd21f;color:#17160f;font-size:25px;line-height:1.3;padding:8px 14px;border-radius:6px}.l b+h1{margin-top:0}.l i+b{margin-top:auto;margin-bottom:22px}.r{width:800px;height:630px;object-fit:cover}.w{background:#ffd21f;color:#17160f;width:1200px;height:630px;display:flex;align-items:center;gap:36px;padding:0 56px}.w div{width:470px;flex:none}.w h1{font-size:82px}.w p{font-size:29px;line-height:1.5;margin-top:26px}.w svg{width:582px;height:auto}`;
  const make=async(html,out)=>{await go(R+'assets/style.css');await ev(`(async()=>{document.open();document.write(${JSON.stringify(`<!DOCTYPE html><html lang="${lang}"><meta charset="utf-8"><base href="${R}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=IBM+Plex+Sans+KR:wght@400;700&display=block"><style>${css}</style><body>${html}`)});document.close();const L=document.querySelector('link');if(!L.sheet)await new Promise(r=>{L.onload=r;L.onerror=r});const T=document.body.textContent;for(const f of ['66px "Black Han Sans"','25px "IBM Plex Sans KR"','700 25px "IBM Plex Sans KR"'])if(!(await document.fonts.load(f,T)).length)throw Error('글꼴을 읽지 못함: '+f);await document.fonts.ready;const h=document.querySelector('h1');for(let z=parseFloat(getComputedStyle(h).fontSize);(h.scrollWidth>h.clientWidth||document.body.scrollHeight>630)&&z>36;z--)h.style.fontSize=z+'px';await Promise.all([...document.images].map(i=>i.decode()))})()`);const r=await send('Page.captureScreenshot',out.endsWith('.jpg')?{format:'jpeg',quality:86}:{format:'png'});fs.writeFileSync(path.join(root,lang==='ko'?out:out.replace(/\.(png|jpg)$/,'.en.$1')),Buffer.from(r.data,'base64'));console.log(out)};
  const wide=(h,p,s)=>`<div class="w"><div><h1>${h}</h1><p>${p}</p></div>${s}</div>`,any=k=>!want.length||want.includes(k),on=k=>!drill&&any(k);
  // 실습 화면: 부품을 85% 끼우고 다음 부품을 든 장면. 저장된 진행 상태를 넣고 다시 열어 3D 화면만 찍는다
  const FAR={'water-rocket':1};   // 든 부품이 화면 밖으로 나가는 제품은 이 횟수만큼 축소한다
  const scene=async d=>{const p=d+'/practice.html',key=`assembly-${d}`,ready=async()=>{for(let i=0;i<200;i++){if(await ev(`!!document.querySelector('#stage canvas')&&/\\d+\\D+\\d+/.test(document.getElementById('count')?.textContent||'')`))return;await sleep(100)}throw Error('실습 화면을 열지 못함: '+d)};
    await go(R+p);await ev(`localStorage.removeItem('${key}')`);await ready();
    await ev(`(()=>{const n=+document.getElementById('count').textContent.match(/\\d+\\D+(\\d+)/)[1];localStorage.setItem('${key}',JSON.stringify({mode:'guide',i:Math.min(n-1,Math.round(n*.85)),st:99}));Storage.prototype.setItem=()=>{}})()`);
    await go(R+p+'?og');await ready();
    await ev(`(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),$=i=>document.getElementById(i),s=document.createElement('style');s.textContent='#stage{position:fixed!important;left:0;top:0;width:800px!important;height:630px!important;z-index:9999}';document.head.append(s);await w(400);
      const P=window.__practice;if(!P)document.querySelector('#tray .next')?.click();$('vh').click();for(let i=0;i<${FAR[d]||0};i++)$('zo').click();await w(200);
      if(P?.leg){const [x,y]=P.screen(P.leg[1]);document.querySelector('#stage canvas').dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y,isPrimary:true,pointerType:'mouse',bubbles:true}))}await w(600)})()`);
    const r=await send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:800,height:630,scale:1}});await ev(`localStorage.clear()`);return 'data:image/png;base64,'+r.data};
  if(on('home'))await make(wide(T.site,T.home,await svg('index.html','.hero svg')),'assets/og.png');
  const data=new Function(fs.readFileSync(path.join(site,'assets/blueprints.js'),'utf8')+';return {BASICS,BLUEPRINTS}')();
  // 공통 기초의 그림은 첫 화면의 SVG를 쓴다. 전자 기초는 스위치를 켠 모습으로 바꾼다
  for(const x of data.BASICS){const d=x.path.split('/')[0];if(!on(d)||!fs.existsSync(path.join(root,x.path)))continue;
    await make(wide(x.title,x.small+'<br>'+T.basics,await svg(x.path,'.hero svg',d==='basics'?"document.getElementById('sw').click()":'')),d+'/og.png')}
  if(on('design'))await make(wide(T.design,T.design2,await svg('design/index.html','#flow')),'design/og.png');
  if(on('housing'))await make(wide(T.housing,T.housing2,await svg('housing/index.html','#hsvg')),'housing/og.png');
  if(on('books'))await make(wide(T.books,T.books2,await svg('books/index.html','#shelf')),'books/og.png');
  for(const x of data.BLUEPRINTS){const d=x.path.split('/')[0];if(!on(d)||!fs.existsSync(path.join(root,x.cover))||!fs.existsSync(path.join(root,x.path)))continue;
    await make(`<div class="l"><i>${T.site}</i><h1>${x.title.replace('·','·<wbr>')}</h1><p>${x.category} · ${x.level.split('.')[0]}<br>${fs.readFileSync(path.join(root,x.path),'utf8').includes('id="schematic"')?T.circuit:T.mech} · ${T.asm}</p></div><img class="r" src="${x.cover}">`,d+'/og.png')}
  for(const x of data.BLUEPRINTS){const d=x.path.split('/')[0];if(!any(d)||!x.practice||!fs.existsSync(path.join(root,x.practice)))continue;
    const img=await scene(d);await make(`<div class="l"><i>${T.site}</i><b>${T.practice}</b><h1>${x.title.replace('·','·<wbr>')}</h1><p>${T.practice2}</p></div><img class="r" src="${img}">`,d+'/og-practice.jpg')}
  ws.close();
}finally{chrome.kill();srv.close();srv.closeAllConnections();await sleep(300);for(const x of [prof,out])fs.rmSync(x,{recursive:true,force:true})}
