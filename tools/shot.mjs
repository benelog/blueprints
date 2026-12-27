// 고친 화면을 저장한다. 페이지, 폭, 요소를 지정하고, 여러 장을 한 장으로 모아 볼 수 있다. 폴더 전체의 화면은 check-all.mjs <폴더> --shots DIR이 저장한다.
//   node tools/shot.mjs gear-winch/@390 "am-radio/practice.html" "basics/ohm.html=>#ohm .draw"
//     페이지[@폭][=>선택자]. 폭의 기본값은 1280. 선택자를 주면 그 요소만, full이면 페이지 전체를 저장한다
//   --out DIR                 저장할 폴더 (기본값: 임시 폴더의 blueprints-shot)
//   --lang en   --dark        영어 화면, 어두운 화면
//   --click "선택자"          저장하기 전에 누른다. 여러 번 쓸 수 있다
//   --eval "코드"             저장하기 전에 페이지에서 실행하고 결과를 출력한다. 여러 번 쓸 수 있다
//   --wait 1500               저장하기 전에 기다리는 시간(ms). 기본값은 500. 3D의 움직임이 끝나야 할 때 늘린다
//   --sheet 파일.png --cols 3 저장한 화면을 한 장으로 모은다. 페이지 대신 그림 파일을 주면 그 파일들을 모은다
// 스크립트 오류나 없는 선택자가 있으면 종료 코드가 1이다.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {build,serve} from './build.mjs';import {workdir,cleanup,launch,reason} from './lib/chrome.mjs';
const args=process.argv.slice(2),opt=(n,d)=>{const i=args.indexOf(n);return i<0?d:args.splice(i,2)[1]},all=n=>{const o=[];for(let v;(v=opt(n))!==undefined;)o.push(v);return o},flag=n=>{const i=args.indexOf(n);return i>=0&&!!args.splice(i,1)};
const out=path.resolve(opt('--out',path.join(os.tmpdir(),'blueprints-shot'))),lang=opt('--lang','ko'),dark=flag('--dark'),clicks=all('--click'),evals=all('--eval'),wait=+opt('--wait',500),sheet=opt('--sheet'),cols=+opt('--cols',3),sleep=ms=>new Promise(r=>setTimeout(r,ms));
if(!args.length){console.log('저장할 페이지를 쓰세요. 예: node tools/shot.mjs gear-winch/@390 "gear-winch/=>#build"');process.exit(2)}
const image=a=>/\.(png|jpe?g)$/.test(a)&&fs.existsSync(a),shots=args.filter(image).map(a=>path.resolve(a)),pages=args.filter(a=>!image(a));
let bad=0,srv;const fail=(...m)=>{bad++;console.log('FAIL',...m)};
try{
  const site=path.join(workdir(),'site');if(pages.length){build(site);srv=await serve(site)}
  let errs=[];const {send,ev}=await launch(lang,d=>{if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text)});
  await send('Page.enable');await send('Runtime.enable');await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:dark?'dark':'light'}]});
  const save=async(f,clip)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from((await send('Page.captureScreenshot',{format:'png',...clip&&{clip:{...clip,scale:1},captureBeyondViewport:true}})).data,'base64'))};
  const size=(w,h=900)=>send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});
  for(const a of pages){const [,p,w='1280',sel]=a.match(/^(.*?)(?:@(\d+))?(?:=>(.*))?$/s),u=`http://127.0.0.1:${srv.address().port}/${lang}/${p.replace(/^\/|^src\//,'')}`;errs=[];const file=path.join(site,lang,p.replace(/^\/|^src\//,'').replace(/[?#].*$/,''));if(!fs.existsSync(file.endsWith('/')||!path.extname(file)?path.join(file,'index.html'):file)){fail(a,'없는 페이지');continue}
    await size(+w);await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:u});
    for(let i=0;i<150;i++){await sleep(60);if(await ev(`document.readyState==='complete'&&location.href!=='about:blank'`))break}
    await sleep(200);
    for(const c of clicks)if(!await ev(`(()=>{const e=document.querySelector(${JSON.stringify(c)});e?.scrollIntoView({block:'center'});e?.click();return !!e})()`))fail(a,'누를 요소가 없음',c);
    for(const x of evals)console.log(a,'→',JSON.stringify(await ev(x)));
    // 화면보다 긴 자리는 고정된 헤더가 겹치지 않게 하고, 화면에 들어와야 그리는 3D 그림이 나오도록 한 번 훑는다
    if(sel)await ev(`(async()=>{for(const e of document.querySelectorAll('body *'))if(/sticky|fixed/.test(getComputedStyle(e).position))e.style.position=getComputedStyle(e).position==='fixed'?'absolute':'static';
      const b=(${sel==='full'?'document.body':`document.querySelector(${JSON.stringify(sel)})`})?.getBoundingClientRect();const top=b?b.top+scrollY:0;if(b)for(let y=0;y<Math.min(b.height,16000);y+=600){scrollTo(0,top+y);await new Promise(r=>setTimeout(r,300))}})()`);
    let clip;if(sel==='full')clip=await ev(`({x:0,y:0,width:document.documentElement.scrollWidth,height:Math.min(16000,document.documentElement.scrollHeight)})`);
    else if(sel){clip=await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return {x:b.x+scrollX,y:b.y+scrollY,width:b.width,height:Math.min(16000,b.height)}})()`);if(!clip?.width||!clip.height){fail(a,'요소가 없거나 보이지 않음',sel);continue}}
    await sleep(wait);const name=[p.replace(/\/$|(\/?index)?\.html(?=$|[?#])/g,'').replace(/[^\w가-힣]+/g,'-')||'home',w,sel&&sel.replace(/[^\w가-힣-]+/g,'-').replace(/^-|-$/g,''),dark&&'dark',lang==='en'&&'en'].filter(Boolean).join('-').slice(0,120);
    let f=path.join(out,name+'.png');for(let i=2;shots.includes(f);i++)f=path.join(out,`${name}-${i}.png`);await save(f,clip);shots.push(f);console.log(f);if(errs.length)fail(a,'스크립트 오류',errs[0])}
  if(sheet&&shots.length){const f=path.resolve(sheet),html=`<body style="margin:0;background:#888"><div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;padding:8px;align-items:start;font:14px sans-serif">${shots.map(s=>`<div style="background:#fff"><div style="padding:3px 6px">${path.basename(s)}</div><img style="display:block;max-width:100%" src="data:image/${s.endsWith('png')?'png':'jpeg'};base64,${fs.readFileSync(s,'base64')}"></div>`).join('')}</div>`;
    await size(1900);await send('Page.navigate',{url:'about:blank'});await ev(`(async()=>{document.open();document.write(${JSON.stringify(html)});document.close();await Promise.all([...document.images].map(i=>i.decode()))})()`);
    await save(f,{x:0,y:0,width:1900,height:await ev('document.documentElement.scrollHeight')});console.log(f)}
}catch(e){fail(reason(e))}
srv?.close();cleanup();process.exit(bad?1:0);
