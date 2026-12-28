// 원본 페이지의 자리표시를 다른 파일의 내용으로 채운다. 빌드, 번역, 점검이 모두 source(경로)로 채운 원본을 읽는다. 번역은 채운 뒤에 한다.
//   <!--META-->                        설명, 대표 주소, OG 태그, 글꼴. 제목은 <title>, 설명은 assets/blueprints.js에서 읽는다
//   <!--META desc="…" alt="…"-->       목록 데이터에 없는 페이지(첫 페이지, 설계 방법 등)의 설명과 공유 이미지 설명
//   <!--PRACTICE mech files="…"-->     조립 실습의 제목 아래 전체. 아래의 PRACTICE에 설명이 있다
//   <!--PROGRAM-->                     제품 폴더의 .ino 파일
//   <!--BASICS-->, <!--BLUEPRINTS-->   첫 페이지에서 스크립트를 쓰지 않을 때의 목록
// 주소의 /ko/와 /en/, hreflang과 헤더, 푸터는 tools/build.mjs가 넣는다.
import fs from 'node:fs';import path from 'node:path';import {root,read} from './paths.mjs';import {dir,FIELDS,BASICS,BLUEPRINTS} from './data.mjs';
export const BASE='https://blueprints.benelog.net/';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),quot=s=>esc(s).replace(/"/g,'&quot;');
const FONTS='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=IBM+Plex+Sans+KR:wght@400;700&display=swap">';
// 목록에 있는 페이지의 [설명, 이미지 설명]
const LISTED=Object.fromEntries([...BASICS.map(b=>[b.path,[b.desc,b.title+' 그림']]),
  ...BLUEPRINTS.flatMap(b=>[[b.path,[b.summary,b.title+' 그림']],[b.practice,[b.title+'의 부품을 3D 화면에서 순서대로 끼우며 조립을 연습합니다.',b.title+' 조립 실습 화면']]])].map(([p,l])=>[p,l.map(quot)]));
const META=/<!--META(?: desc="([^"]*)" alt="([^"]*)")?-->/;
const meta=(p,s)=>s.replace(META,(m,...own)=>{
  const [desc,alt]=own[0]?own:LISTED[p]||[];if(!desc||!alt)throw Error(`${p}: 목록 데이터에 없는 페이지는 <!--META desc="…" alt="…"-->로 쓴다`);
  const title=s.match(/<title>(.*?)<\/title>/)[1],url=BASE+p.replace(/index\.html$/,''),drill=p.endsWith('practice.html'),image=BASE+(p.includes('/')?dir(p):'assets')+(drill?'/og-practice.jpg':'/og.png');
  return [`<meta name="description" content="${desc}">`,`<link rel="canonical" href="${url}">`,
    ...Object.entries({type:'website',site_name:'공작 설계도',locale:'ko_KR',title,description:desc,url,image,'image:type':drill?'image/jpeg':'image/png','image:width':'1200','image:height':'630','image:alt':alt}).map(([k,v])=>`<meta property="og:${k}" content="${v}">`),
    '<meta name="twitter:card" content="summary_large_image">',FONTS].join('\n')});
// 제품 폴더의 프로그램. Arduino IDE의 규칙에 따라 폴더와 파일의 이름이 같다: air-monitor/air_monitor/air_monitor.ino
export const program=d=>{const n=fs.readdirSync(path.join(root,d)).find(f=>fs.existsSync(path.join(root,d,f,f+'.ino')));return n?read(`${d}/${n}/${n}.ino`):null};
// 조립 실습(practice.html)의 원본에는 제목과 자리 하나만 있고, 나머지는 assets/layout/practice.html로 채운다. 공용 스크립트는 실습의 종류가 정한다
//   <!--PRACTICE mech files="data.js model.js"-->              기계: mech3d.js, mechpractice.js
//   <!--PRACTICE circuit before="parts.js" files="fan3d.js"-->  전자: parts3d.js, practice3d.js
// before는 3D 공용 코드보다 먼저, files는 그 다음에, after는 실습의 공용 코드 다음에 읽는 파일이다. 쓴 순서대로 읽는다. lessons.js와 practice.js는 모든 실습에 들어간다
const PRACTICE={mech:{model:'mech3d',play:'mechpractice'},circuit:{model:'parts3d',play:'practice3d'}},SLOT=/<!--PRACTICE (\w+)((?: (?:before|files|after)="[^"]+")*)-->/;
const practice=(p,s)=>{if(!p.endsWith('/practice.html'))return s;
  const [slot,kind,rest]=s.match(SLOT)||[],k=PRACTICE[kind];if(!k)throw Error(`${p}: <!--PRACTICE mech files="…"-->나 <!--PRACTICE circuit before="…" files="…"-->로 쓴다`);
  const own=Object.fromEntries([...rest.matchAll(/(\w+)="([^"]+)"/g)].map(m=>[m[1],m[2].split(' ')]));
  return s.replace(slot,()=>read('assets/layout/practice.html').trim().replace(/\{(\w+)\}/g,(_,n)=>k[n]??(own[n]||[]).map(f=>`<script src="${f}"></script>`).join('')))};
const link=b=>`<a href="${b.path}">${b.title}</a>`;
export const source=p=>{if(!p.endsWith('.html')||p.startsWith('assets/layout/'))return read(p);const s=practice(p,read(p));
  return meta(p,s).replace('<!--PROGRAM-->',()=>{const t=program(dir(p));if(t===null)throw Error(p+': .ino 파일이 없음');return esc(t.trim())})
    .replace('<!--BASICS-->',()=>BASICS.map(link).join(', '))
    .replace('<!--BLUEPRINTS-->',()=>FIELDS.map(f=>[f,BLUEPRINTS.filter(b=>b.fields.includes(f))]).filter(([,l])=>l.length).map(([f,l])=>`<li>${f}: ${l.map(link).join(', ')}</li>`).join('\n'))};
