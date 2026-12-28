// 사이트의 데이터 파일을 읽는다. 데이터 파일은 브라우저가 <script>로 바로 읽는 전역 const이므로, 이어 붙여 함수로 실행하고 필요한 이름만 꺼낸다.
//   load(파일이나 목록, '이름 이름', {document})   src/의 파일에서 읽는다. 없는 이름은 undefined다. 셋째 값은 파일의 코드가 쓰는 전역 이름을 대신한다
//   evaluate(코드, 이름, 전역)                      이미 읽은 코드에서 꺼낸다
//   FIELDS, BASICS, BLUEPRINTS, LEVELS               목록 데이터(assets/blueprints.js)
//   dir(경로)                                        페이지의 폴더 이름
import {read} from './paths.mjs';
export const evaluate=(code,names,env={})=>new Function(...Object.keys(env),`${code}\n;return{${names.split(' ').map(n=>`${n}:typeof ${n}==='undefined'?undefined:${n}`)}}`)(...Object.values(env));
export const load=(files,names,env)=>evaluate([files].flat().map(read).join('\n'),names,env);
export const LIST='assets/blueprints.js',{FIELDS,BASICS,BLUEPRINTS,LEVELS}=load(LIST,'FIELDS BASICS BLUEPRINTS LEVELS');
export const dir=p=>p.split('/')[0];
