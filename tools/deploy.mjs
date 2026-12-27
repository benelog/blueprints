// main에 push하고, GitHub Actions의 배포가 끝나기를 기다린 뒤, 바뀐 폴더의 파일이 사이트에 반영되었는지 확인한다. 점검은 tools/check-all.mjs로 먼저 한다.
//   node tools/deploy.mjs             지금 브랜치의 커밋을 origin/main에 올린다. issue-N의 worktree에서도 같다
//   node tools/deploy.mjs --verify    push하지 않고, origin/main과 같은 지금 커밋의 배포만 확인한다. 배포가 실패해 다시 실행한 뒤에 쓴다
// 미커밋 파일이 있거나 origin/main에 이 브랜치에 없는 커밋이 있으면 멈춘다. 강제 push는 하지 않는다.
import {execFileSync,spawnSync} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';
import {build,BASE} from './build.mjs';import {workdir,cleanup} from './lib/chrome.mjs';import {repo} from './lib/paths.mjs';
const run=(c,...a)=>execFileSync(c,a,{cwd:repo,encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim(),git=(...a)=>run('git',...a),stop=m=>{console.log('FAIL',m);process.exit(1)},sleep=ms=>new Promise(r=>setTimeout(r,ms));
const verify=process.argv.includes('--verify'),dirty=git('status','--porcelain');if(dirty)stop('미커밋 파일이 있음\n'+dirty);
git('fetch','-q','origin');const head=git('rev-parse','HEAD'),was=git('rev-parse','origin/main');
if(verify){if(head!==was)stop('지금 커밋이 origin/main과 다름')}
else{if(spawnSync('git',['merge-base','--is-ancestor',was,head],{cwd:repo}).status)stop('origin/main에 이 브랜치에 없는 커밋이 있음. git rebase origin/main을 하고 다시 점검한다');
  if(head===was)stop('올릴 커밋이 없음. 배포만 확인하려면 --verify');
  console.log(git('log','--oneline',`${was}..${head}`));git('push','-q','origin','HEAD:main')}

let id='';for(let i=0;i<30&&!id;i++){if(i)await sleep(2000);id=run('gh','run','list','--workflow','deploy.yml','--commit',head,'--limit','1','--json','databaseId','-q','.[0].databaseId // empty')}
if(!id)stop('이 커밋의 배포가 시작되지 않음: '+head);
if(spawnSync('gh',['run','watch',id,'--exit-status','--interval','5'],{cwd:repo,stdio:'ignore'}).status)stop(`배포 실패. gh run view ${id} --log-failed로 원인을 확인한다. 뒤이은 push가 취소했으면 그 커밋의 배포를 확인한다`);

// 바뀐 폴더(--verify이면 마지막 커밋)의 파일을 직접 만든 것과 비교한다. 모든 페이지가 함께 쓰는 것이 바뀌면 첫 페이지와 assets, 나눈 페이지 하나를 본다
const site=path.join(workdir(),'site');build(site);
const files=git('diff','--name-only',verify?head+'~1':was,head).split('\n'),dirs=new Set(files.map(f=>f.match(/^(?:src|i18n)\/([\w-]+)/)?.[1]).filter(d=>d&&fs.existsSync(path.join(site,'ko',d))));
const list=fs.readdirSync(site,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>path.relative(site,path.join(f.parentPath,f.name)).split(path.sep).join('/')).filter(p=>/^((ko|en)\/)?index\.html$|^(ko|en)\/(assets\/(?!vendor)|basics\/ohm)/.test(p)||dirs.has(p.split('/')[1]));
const same=async p=>{try{const r=await fetch(`${BASE}${p}?v=${head.slice(0,12)}-${Date.now()}`,{signal:AbortSignal.timeout(20000)});return r.ok&&Buffer.from(await r.arrayBuffer()).equals(fs.readFileSync(path.join(site,p)))}catch{return false}};
let left=list;for(let k=0;k<12&&left.length;k++){if(k)await sleep(5000);const q=left.slice(),miss=[];await Promise.all(Array.from({length:12},async()=>{for(let p;p=q.shift();)if(!await same(p))miss.push(p)}));left=miss}
cleanup();if(left.length)stop(`사이트의 파일이 다름 ${left.length}개: ${left.slice(0,10).join(', ')}`);
console.log(`배포 완료 ${head.slice(0,7)}: 파일 ${list.length}개가 사이트와 같음 (${[...dirs].join(', ')||'공용'})\n${BASE}ko/`);
