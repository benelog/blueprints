// <head>의 <!--META--> 자리에 설명, 대표 주소, OG 태그를 넣는다. 값은 assets/blueprints.js에서 읽는다. 주소의 /ko/와 /en/, hreflang은 빌드할 때 들어간다.
//   node tools/meta.mjs            <!--META-->가 남은 모든 페이지
//   node tools/meta.mjs gear-winch 이름을 준 폴더만. 이미 있는 태그는 blueprints.js의 현재 값으로 바꾼다
import fs from 'node:fs';import path from 'node:path';import {BASE} from './build.mjs';
const root=path.resolve(import.meta.dirname,'..'),want=process.argv.slice(2);
const {BASICS,BLUEPRINTS}=new Function(fs.readFileSync(path.join(root,'assets/blueprints.js'),'utf8')+';return {BASICS,BLUEPRINTS}')();
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const block=(title,desc,url,img,alt)=>[`<meta name="description" content="${esc(desc)}">`,`<link rel="canonical" href="${BASE}${url}">`,
  ...Object.entries({type:'website',site_name:'공작 설계도',locale:'ko_KR',title,description:desc,url:BASE+url,image:BASE+img,'image:type':img.endsWith('.jpg')?'image/jpeg':'image/png','image:width':'1200','image:height':'630','image:alt':alt}).map(([k,v])=>`<meta property="og:${k}" content="${esc(v)}">`),
  '<meta name="twitter:card" content="summary_large_image">'].join('\n');
const dir=p=>p.split('/')[0],pages=[
  ...BASICS.map(b=>[b.path,b.desc,dir(b.path)+'/',b.title+' 그림']),
  ...BLUEPRINTS.flatMap(b=>[[b.path,b.summary,dir(b.path)+'/',b.title+' 그림'],...(b.practice?[[b.practice,b.title+'의 부품을 3D 화면에서 순서대로 끼우며 조립을 연습합니다.',b.practice,b.title+' 조립 실습 화면','og-practice.jpg']]:[])])];
for(const [p,desc,url,alt,img='og.png'] of pages){
  const f=path.join(root,p);if(!fs.existsSync(f)||(want.length&&!want.includes(dir(p))))continue;
  const s=fs.readFileSync(f,'utf8'),old=s.includes('<!--META-->')?'<!--META-->':want.length&&s.match(/<meta name="description"[\s\S]*?<meta name="twitter:card"[^>]*>/)?.[0];if(!old)continue;
  const title=s.match(/<title>(.*?)<\/title>/)[1].replace(/&amp;/g,'&');
  const t=s.replace(old,()=>block(title,desc,url,dir(p)+'/'+img,alt));if(t!==s){fs.writeFileSync(f,t);console.log('meta',p)}
}
