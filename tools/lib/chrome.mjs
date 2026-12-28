// check.mjs와 og.mjs가 함께 쓰는 Chrome: 임시 폴더, 동시에 띄우는 개수의 제한, 시작과 종료, 응답 시간 제한
//   임시 폴더는 os.tmpdir() 아래의 blueprints-tmp-<PID>-XXXXXX 하나이다. 사이트 사본, Chrome 프로필, Chrome의 임시 파일을 모두 이 안에 둔다
//   TMPDIR         임시 폴더의 위치 (기본값: /tmp)
//   CHROME         Chrome 실행 파일 (기본값: google-chrome)
//   CHROME_LIMIT   Chrome의 응답을 기다리는 시간(초). 조립 실습 완주는 한 번의 호출이 90초까지 걸리므로 기본값은 120이다
import {spawn,spawnSync} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const LIMIT=(+process.env.CHROME_LIMIT||120)*1000,NAME=/^blueprints-tmp-(\d+)-\w{6}$/,sleep=ms=>new Promise(r=>setTimeout(r,ms));
// TMPDIR를 바꾼 점검도 같은 자리를 세도록 위치를 고정한다
const SEATS=path.join(process.platform==='win32'?os.tmpdir():'/tmp','blueprints-chrome');
let dir,proc,seat,mark;

const ps=(pid,cols)=>spawnSync('ps',['-ww','-o',cols,'-p',String(pid)],{encoding:'utf8',env:{...process.env,LC_ALL:'C'}}).stdout?.trim()||'';
// made(ms)에 만든 기록의 주인이 살아 있는지 확인한다. 기록보다 1분 넘게 늦게 시작한 프로세스는 PID를 다시 받은 다른 프로그램이다. 판단할 수 없으면 살아 있다고 본다
function alive(pid,made){
  if(!(pid>0))return Date.now()-made<10000;   // 자리 파일을 만들고 PID를 쓰기 전
  try{process.kill(pid,0)}catch(e){if(e.code!=='EPERM')return false}
  const m=ps(pid,'stat=,lstart=').match(/^(\S+)\s+(.+)$/);return !m||!(m[1][0]==='Z'||Date.parse(m[2])>made+60000)}
const remove=d=>{try{fs.rmSync(d,{recursive:true,force:true,maxRetries:10,retryDelay:50})}catch{}};
const killAll=pid=>{try{process.kill(-pid,'SIGKILL')}catch{}};

// SIGKILL로 끝난 점검이 남긴 폴더를 지운다. 폴더 이름에 PID가 있어, 만드는 순간부터 주인을 알 수 있다
function sweep(){
  for(const n of fs.readdirSync(os.tmpdir())){const pid=+n.match(NAME)?.[1],d=path.join(os.tmpdir(),n);if(!pid)continue;
    try{if(alive(pid,fs.statSync(d).mtimeMs))continue;
      // 응답하지 않는 Chrome은 주인이 끝나도 남는다. 기록한 PID가 이 폴더를 쓰는 Chrome일 때만 종료한다
      let c=0;try{c=+fs.readFileSync(path.join(d,'chrome.pid'),'utf8')}catch{}
      if(c>1&&ps(c,'args=').includes(n))killAll(c)}catch{continue}
    remove(d)}}
// 이 프로세스의 임시 폴더를 만든다. 어떻게 끝나든(SIGKILL 제외) 종료하기 전에 cleanup이 실행된다
export function workdir(){
  process.on('exit',cleanup);for(const [s,n] of [['SIGHUP',1],['SIGINT',2],['SIGTERM',15]])process.on(s,()=>process.exit(128+n));
  sweep();return dir=fs.mkdtempSync(path.join(os.tmpdir(),`blueprints-tmp-${process.pid}-`))}
export function cleanup(){
  if(proc)killAll(proc.pid);if(dir)remove(dir);
  if(seat)try{if(+fs.readFileSync(seat,'utf8')===process.pid)fs.rmSync(seat)}catch{}
  if(mark)try{fs.rmSync(mark,{force:true})}catch{}
  proc=dir=seat=mark=null}

// 여러 작업자가 함께 점검할 때 느려지지 않도록, 컴퓨터 전체에서 Chrome을 CPU 코어 수의 절반까지만 동시에 띄운다. 차례가 될 때까지 기다린다
async function slot(max=Math.max(2,os.cpus().length>>1)){
  let told=false;
  try{fs.mkdirSync(SEATS,{recursive:true});
    for(const n of fs.readdirSync(SEATS))if(/^\.\d+$/.test(n))try{const f=path.join(SEATS,n);if(!alive(+n.slice(1),fs.statSync(f).mtimeMs))fs.rmSync(f,{force:true})}catch{}
    mark=path.join(SEATS,'.'+process.pid);fs.writeFileSync(mark,String(process.pid));
    for(;;){for(let i=0;i<max;i++){const f=path.join(SEATS,String(i));
        try{if(!alive(+fs.readFileSync(f,'utf8'),fs.statSync(f).mtimeMs))fs.rmSync(f,{force:true})}catch(e){if(e.code!=='ENOENT')throw e}
        try{fs.linkSync(mark,f);seat=f;return}catch(e){if(e.code!=='EEXIST')throw e}}   // PID를 쓴 파일을 연결하므로 빈 자리 파일이 보이지 않는다
      if(!told){told=true;console.log('다른 점검이 끝나기를 기다림')}await sleep(500)}
  }catch(e){console.log(`자리를 표시하지 못해 Chrome의 개수를 제한하지 않음: ${e.message}`)}
  finally{try{fs.rmSync(mark,{force:true})}catch{}mark=null}}

// Chrome을 띄우고 첫 탭에 연결한다. 응답이 LIMIT를 넘거나 Chrome이 종료되면 기다리던 호출이 모두 오류로 끝난다
export async function launch(lang,onevent=()=>{}){
  await slot();
  const prof=path.join(dir,'chrome'),wait=new Map();let ws,id=0,dead,page='',exe=process.env.CHROME||'google-chrome';if(exe.includes('/'))exe=path.resolve(exe);
  const stop=e=>{dead||=e;for(const w of [...wait.values()])w.no(dead)};
  const call=(what,start)=>new Promise((ok,no)=>{if(dead)return no(dead);
    const n=++id,t=setTimeout(()=>stop(Error(`Chrome이 ${LIMIT/1000}초 안에 응답하지 않음: ${what}`)),LIMIT),end=f=>v=>{clearTimeout(t);wait.delete(n);f(v)},w={ok:end(ok),no:end(no)};wait.set(n,w);start(n,w)});
  // --remote-debugging-pipe: 점검이 SIGKILL로 끝나면 파이프가 닫혀 Chrome도 종료된다. 명령은 WebSocket으로 보낸다
  // TMPDIR=.: Chrome이 만드는 소켓의 경로는 107바이트를 넘을 수 없으므로 작업 폴더에서 상대 경로로 쓰게 한다
  // --disable-gpu-compositing: SwiftShader로는 WebGL만 그리고 화면은 CPU로 바로 합성한다. 합성까지 SwiftShader를 거치면 3D가 많은 페이지에서 GPU 프로세스의 CPU 시간이 6~9배로 늘어난다
  proc=spawn(exe,['--headless=new','--remote-debugging-port=0','--remote-debugging-pipe','--user-data-dir='+prof,'--no-first-run','--hide-scrollbars','--mute-audio','--lang='+lang,'--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-compositing','about:blank'],
    {stdio:['ignore','ignore','ignore','pipe','pipe'],detached:true,cwd:dir,env:{...process.env,TMPDIR:'.'}});
  proc.on('error',e=>stop(Error(`Chrome을 실행하지 못함: ${e.message}`))).on('exit',(c,s)=>stop(Error(`Chrome이 종료됨 (${s||'종료 코드 '+c})`)));
  if(proc.pid)fs.writeFileSync(path.join(dir,'chrome.pid'),String(proc.pid));
  const tab=await call('시작',async(n,{ok})=>{for(;!dead;await sleep(100))try{const port=fs.readFileSync(path.join(prof,'DevToolsActivePort'),'utf8').match(/^(\d+)\n/)[1],t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page');if(t)return ok(t)}catch{}});
  await call('탭 연결',(n,{ok})=>{ws=new WebSocket(tab.webSocketDebuggerUrl);ws.onopen=ok;ws.onclose=()=>stop(Error('Chrome과의 연결이 끊김'))});
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id)wait.get(d.id)?.ok(d.result);else onevent(d)};
  const send=(method,params={})=>{if(method==='Page.navigate'&&params.url!=='about:blank')page=', '+params.url;return call(method+page,n=>ws.send(JSON.stringify({id:n,method,params})))};
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
  return {send,ev}}

// 점검을 중단시킨 오류를 설명한다. 쓰기 오류는 위치와 남은 용량을, 나머지는 오류 내용을 그대로 보여 준다
const mb=d=>{for(;;d=path.dirname(d))try{const s=fs.statfsSync(d);return Math.floor(s.bavail*s.bsize/1e6)}catch{if(d===path.dirname(d))return NaN}};
export function reason(e){
  const tmp=os.tmpdir(),full=/^(ENOSPC|EDQUOT)$/.test(e.code),p=path.resolve(e.path||tmp),mine=p===tmp||p.startsWith(tmp+path.sep);
  if(full||(mine&&e.path&&/^(EROFS|EACCES|EPERM|ENOENT|ENOTDIR)$/.test(e.code)))return `파일을 쓸 수 없음: ${p} (${e.code}, 남은 용량 ${mb(p)}MB)`+(mine&&!space()?`. ${HELP}`:'');
  return /^Chrome/.test(e.message)?e.message:e.stack||String(e)}
const HELP='임시 폴더의 공간을 비우거나 TMPDIR로 다른 폴더를 지정한다';
// 용량이 부족하면 Chrome이 원인을 알 수 없는 오류를 낸다. 실패했을 때 남은 용량을 함께 알린다. cleanup 전에 부른다
export const space=()=>{const n=mb(os.tmpdir());return n<100?`임시 폴더의 용량 부족: ${os.tmpdir()}에 ${n}MB 남음. ${HELP}`:''};
