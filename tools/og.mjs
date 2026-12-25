// 공유 미리보기 이미지(og.png, 1200×630)를 만든다. Chrome과 Node.js 22 이상이 필요하다.
//   node tools/og.mjs            모든 페이지
//   node tools/og.mjs gear-winch 이름을 준 폴더만. 첫 페이지는 home, 공통 기초와 설계 방법, 하우징 안내는 폴더 이름(basics, design, housing 등)을 쓴다
// 제품은 계속 늘어나므로 이미지에 개수를 넣지 않는다.
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import http from 'node:http';
const root=path.resolve(import.meta.dirname,'..'),want=process.argv.slice(2),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const TYPE={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPE[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(r)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const R=`http://127.0.0.1:${srv.address().port}/`;
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'og-')),chrome=spawn(process.env.CHROME||'google-chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--hide-scrollbars','about:blank'],{stdio:'ignore'});
try{
  const pf=path.join(prof,'DevToolsActivePort');for(let i=0;i<100&&!fs.existsSync(pf);i++)await sleep(100);await sleep(100);
  const port=fs.readFileSync(pf,'utf8').split('\n')[0],t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page'),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const wait=new Map();ws.onmessage=e=>{const d=JSON.parse(e.data);wait.get(d.id)?.(d.result);wait.delete(d.id)};
  const send=(method,params={})=>new Promise(r=>{wait.set(++id,r);ws.send(JSON.stringify({id,method,params}))}),ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value};
  await send('Emulation.setDeviceMetricsOverride',{width:1200,height:630,deviceScaleFactor:1,mobile:false});
  const go=async u=>{await send('Page.navigate',{url:u});for(let i=0;i<100;i++){await sleep(60);if(await ev(`document.readyState==='complete'&&location.href===${JSON.stringify(u)}`))break}};
  const svg=async(p,sel,pre='')=>{await go(R+p);await ev(pre+';0');await sleep(150);return ev(`(()=>{const s=document.querySelector('${sel}');s.removeAttribute('id');return s.outerHTML.replace(/var\\(--onsign\\)/g,'#17160f').replace(/var\\(--ink\\)/g,'#17160f')})()`)};
  const css=`*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;font-family:"IBM Plex Sans KR";word-break:keep-all;display:flex}h1{font:400 66px/1.18 "Black Han Sans"}.l{background:#17160f;color:#fff;width:400px;padding:52px 40px;display:flex;flex-direction:column}.l i{font:400 25px/1.2 "Black Han Sans";color:#ffd21f}.l h1{margin:auto 0 22px}.l p{font-size:25px;line-height:1.5;color:#d9d5c4;margin-bottom:auto}.r{width:800px;height:630px;object-fit:cover}.w{background:#ffd21f;color:#17160f;width:1200px;height:630px;display:flex;align-items:center;gap:36px;padding:0 56px}.w div{width:470px;flex:none}.w h1{font-size:82px}.w p{font-size:29px;line-height:1.5;margin-top:26px}.w svg{width:582px;height:auto}`;
  const make=async(html,out)=>{await go(R+'assets/style.css');await ev(`(async()=>{document.open();document.write(${JSON.stringify(`<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><base href="${R}"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=IBM+Plex+Sans+KR:wght@400;700&display=block"><style>${css}</style><body>${html}`)});document.close();const L=document.querySelector('link');if(!L.sheet)await new Promise(r=>{L.onload=r;L.onerror=r});const T=document.body.textContent;for(const f of ['66px "Black Han Sans"','25px "IBM Plex Sans KR"','700 25px "IBM Plex Sans KR"'])if(!(await document.fonts.load(f,T)).length)throw Error('글꼴을 읽지 못함: '+f);await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))})()`);const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(root,out),Buffer.from(r.data,'base64'));console.log(out)};
  const wide=(h,p,s)=>`<div class="w"><div><h1>${h}</h1><p>${p}</p></div>${s}</div>`,on=k=>!want.length||want.includes(k);
  if(on('home'))await make(wide('공작 설계도','직접 만들며 원리를 배우는<br>설계도 모음',await svg('index.html','.hero svg')),'assets/og.png');
  const data=new Function(fs.readFileSync(path.join(root,'assets/blueprints.js'),'utf8')+';return {BASICS,BLUEPRINTS}')();
  // 공통 기초의 그림은 첫 화면의 SVG를 쓴다. 전자 기초는 스위치를 켠 모습으로 바꾼다
  for(const x of data.BASICS){const d=x.path.split('/')[0];if(!on(d)||!fs.existsSync(path.join(root,x.path)))continue;
    await make(wide(x.title,x.small+'<br>직접 조작하며 익히기',await svg(x.path,'.hero svg',d==='basics'?"document.getElementById('sw').click()":'')),d+'/og.png')}
  if(on('design'))await make(wide('새 기기<br>설계 방법','요구 사양부터 검증까지,<br>계산기와 예제로 익히는 절차',await svg('design/index.html','#flow')),'design/og.png');
  if(on('housing'))await make(wide('하우징<br>제작 안내','도면과 STL 준비부터<br>견적, 검사까지',await svg('housing/index.html','#hsvg')),'housing/og.png');
  for(const x of data.BLUEPRINTS){const d=x.path.split('/')[0];if(!on(d)||!fs.existsSync(path.join(root,x.cover))||!fs.existsSync(path.join(root,x.path)))continue;
    await make(`<div class="l"><i>공작 설계도</i><h1>${x.title.replace('·','·<wbr>')}</h1><p>${x.category} · ${x.level.split('.')[0]}<br>${fs.readFileSync(path.join(root,x.path),'utf8').includes('id="schematic"')?'회로도 · 배선도':'도면 · 조립도'} · 3D 조립</p></div><img class="r" src="${x.cover}">`,d+'/og.png')}
  ws.close();
}finally{chrome.kill();srv.close();srv.closeAllConnections();await sleep(300);fs.rmSync(prof,{recursive:true,force:true})}
