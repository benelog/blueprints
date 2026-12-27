// 저장소의 폴더. 도구는 경로를 여기서만 읽는다.
//   repo   저장소의 최상위
//   root   사이트의 원본(src/). 이 안의 경로가 그대로 사이트의 주소가 된다: src/am-radio/index.html → /ko/am-radio/
//   i18n   영어 번역
import fs from 'node:fs';import path from 'node:path';
export const repo=path.resolve(import.meta.dirname,'../..'),root=path.join(repo,'src'),i18n=path.join(repo,'i18n');
export const read=p=>fs.readFileSync(path.join(root,p),'utf8'),has=p=>fs.existsSync(path.join(root,p));
