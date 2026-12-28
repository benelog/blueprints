// 배포하기 전의 점검을 한 번에 실행한다. 사이트를 한 번만 만들어 함께 쓰고, 독립된 점검으로 나눠 동시에 실행한다. 실패가 있으면 종료 코드가 1이다.
//   node tools/check-all.mjs                       전체: 두 언어의 모든 페이지, 번역, 회로, 논리, 시뮬레이션, 인쇄 기판, 하우징, DXF
//   node tools/check-all.mjs gear-winch            이름을 준 폴더만 자세히: 두 언어의 화면과 조립 실습, 그 폴더에 해당하는 데이터 점검
//   --pages, --data                                화면 점검만, 또는 데이터 점검만
//   --shots DIR                                    화면을 저장할 폴더 (폴더 이름을 주었을 때. 영어는 DIR/en)
//   --log DIR                                      점검마다 출력을 저장할 폴더. 생략하면 임시 폴더에 두고, 모두 통과하면 지운다
import {spawn,spawnSync} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {build} from './build.mjs';import {workdir,cleanup} from './lib/chrome.mjs';import {root,has} from './lib/paths.mjs';import {WIRED} from './lib/circuit.mjs';import {BLUEPRINTS} from './lib/data.mjs';
const args=process.argv.slice(2),opt=n=>{const i=args.indexOf(n);return i<0?null:path.resolve(args.splice(i,2)[1])},flag=n=>{const i=args.indexOf(n);return i>=0&&!!args.splice(i,1)};
const shots=opt('--shots'),keep=opt('--log'),pages=flag('--pages'),data=flag('--data'),want=args.map(a=>a.replace(/^src\/|\/$/g,'')),odd=want.filter(d=>d.startsWith('-')||!has(d+'/index.html'));
if(odd.length){console.log('모르는 폴더나 옵션:',odd.join(' '));process.exit(2)}
const log=keep||fs.mkdtempSync(path.join(os.tmpdir(),'blueprints-log-'));fs.mkdirSync(log,{recursive:true});
const tmp=workdir(),site=path.join(tmp,'site'),links=path.join(tmp,'links'),t0=Date.now();build(site);

// 할 일: [이름, 비중, 명령]. 비중의 합이 CPU 코어 수를 넘지 않게 실행한다. Chrome은 3D를 CPU로 그리므로 둘로 센다
const cores=os.availableParallelism(),jobs=[],running=new Set(),add=(name,weight,...cmd)=>jobs.push({name,weight:Math.min(weight,cores),cmd});
const dirs=fs.readdirSync(root).filter(d=>has(d+'/index.html')&&(!want.length||want.includes(d)));
if(!pages){
  // 오래 걸리는 것부터. 시뮬레이션은 도구가 코어 수의 절반까지 나눠 실행한다
  const spice=dirs.filter(d=>has(d+'/spice.json')),logic=[...BLUEPRINTS.filter(b=>b.category==='논리').map(b=>b.path.split('/')[0]),'basics'].filter(d=>dirs.includes(d));
  const wired=WIRED.filter(d=>dirs.includes(d));
  if(spice.length&&spawnSync(process.env.NGSPICE||'ngspice',['-v']).error)jobs.push({name:'spice-check',skip:'ngspice가 없음'});else if(spice.length)add('spice-check',cores>>1,'spice-check.mjs',...want.length?spice:[]);
  for(const d of dirs.filter(d=>has(d+'/housing.js')))add('housing '+d,1,'housing.mjs',d);
  for(const d of dirs.filter(d=>has(d+'/board.js')))add('pcb '+d,1,'pcb.mjs',d);
  for(const d of logic)add('logic-check '+d,1,'logic-check.mjs',d);
  if(!want.length)add('dxf',1,'dxf.mjs');else for(const d of dirs)if(BLUEPRINTS.some(b=>b.path===d+'/index.html'&&b.make?.some(m=>m.send==='cut'))&&!has(d+'/housing.js'))add('dxf '+d,1,'dxf.mjs',d);
  if(!want.length)add('circuit-check',1,'circuit-check.mjs');else if(wired.length)add('circuit-check',1,'circuit-check.mjs',...wired);
  add('i18n check',1,'i18n.mjs','check',...want)}
if(!data)for(const lang of ['ko','en']){const o=['--lang',lang,'--site',site];
  // 링크와 앵커는 여섯 조각이 저장한 id로 한 번에 확인한다. 조각마다 확인하면 다른 조각의 페이지를 모두 다시 연다
  if(!want.length){for(let k=1;k<=6;k++)add(`check ${lang} ${k}/6`,2,'check.mjs','--part',k+'/6','--links',links,...o);
    add(`links ${lang}`,2,'check.mjs','--part','0/6','--links',links,...o);jobs.at(-1).after=`check ${lang} `}
  else for(const d of want)for(const m of ['--page',...has(d+'/practice.html')?['--practice']:[]])add(`check ${d} ${lang} ${m.slice(2)}`,2,'check.mjs',d,m,...o,'--shots',shots||path.join(log,'shots'))}

const sec=t=>((Date.now()-t)/1e3).toFixed(0)+'초';let bad=0,free=cores,left=jobs.slice(),live=new Set();
process.on('exit',()=>{for(const c of live)c.kill()});
await new Promise(done=>{const next=()=>{
  if(!left.length&&!live.size)return done();
  for(let i=0;i<left.length;){const j=left[i];if(j.skip){console.log(`건너뜀 ${j.name}: ${j.skip}`);left.splice(i,1);continue}if(j.weight>free||j.after&&[...left,...running].some(x=>x.name.startsWith(j.after))){i++;continue}
    left.splice(i,1);free-=j.weight;running.add(j);const t=Date.now(),f=path.join(log,j.name.replace(/[^\w-]+/g,'-')+'.txt'),out=fs.openSync(f,'w'),c=spawn(process.execPath,['--no-warnings',path.join(import.meta.dirname,j.cmd[0]),...j.cmd.slice(1)],{stdio:['ignore',out,out]});live.add(c);
    c.on('close',(code,sig)=>{fs.closeSync(out);live.delete(c);running.delete(j);free+=j.weight;const l=fs.readFileSync(f,'utf8').trimEnd().split('\n');
      if(code===0)console.log(`통과 ${j.name} (${sec(t)})`);else{bad++;const at=l.flatMap((x,i)=>/FAIL/.test(x)?l.slice(i,i+4):[]);console.log(`실패 ${j.name} (${sec(t)}, 종료 ${sig||code}) ${f}\n${[...new Set(at.length?at:l.slice(-15))].slice(0,40).map(x=>'    '+x.slice(0,300)).join('\n')}`)}
      next()})}
  if(!left.length&&!live.size)done()};next()});
cleanup();const skipped=jobs.filter(j=>j.skip).length;
if(want.length&&!data)console.log('화면',shots||path.join(log,'shots'));if(!bad&&!keep&&!(want.length&&!data&&!shots))fs.rmSync(log,{recursive:true,force:true});
console.log(`${bad?`실패 ${bad}개`:'모두 통과'}: 점검 ${jobs.length-skipped}개${skipped?`, 건너뜀 ${skipped}개`:''} (${sec(t0)})`);process.exit(bad?1:0);
