// 브라우저의 계산(net.js)과 장치의 C 코드(net.h)를 같은 획으로 대조하고, 자체 시험 자료 samples.h를 만든다. gcc가 필요하다.
// Compares net.js with the C code in net.h on the same strokes, and writes samples.h. Needs gcc.
//   node train/compare.mjs [개수/count]
import {createRequire} from 'node:module';import {execFileSync} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const here=import.meta.dirname,dir=path.resolve(here,'..'),need=createRequire(import.meta.url),{NET,SAMPLES}=need(dir+'/net.js'),{MODEL}=need(dir+'/model.js'),M=NET.load(MODEL),N=+process.argv[2]||3000,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'digit-'));
let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n)};
// model.h의 가중치가 model.js와 같은지 / the weights in model.h equal those in model.js
const h=fs.readFileSync(dir+'/digit_reader/model.h','utf8'),arr=n=>h.match(new RegExp(n+'\\[[^\\]]*\\] = \\{([^}]*)\\}'))[1].split(',').map(v=>v.trim()).filter(Boolean).map(Number),same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
ok(`model.h = model.js (${M.w1.length+M.w2.length+M.b1.length+M.b2.length})`,same(arr('W1'),M.w1)&&same(arr('W2'),M.w2)&&same(arr('BIAS1'),M.b1)&&same(arr('BIAS2'),M.b2)&&+h.match(/MUL (\d+)/)[1]===M.mul&&+h.match(/define SHIFT (\d+)/)[1]===M.shift);
// 견본 숫자, 견본을 바꾼 것, 무작위 선 / sample digits, changed samples, random lines
const r=NET.rng(24),pick=(a,b)=>a+Math.floor(r()*(b-a+1)),cases=SAMPLES.map(s=>[s,NET.PEN_R]);
while(cases.length<N)cases.push(r()<.6?[NET.place(SAMPLES[pick(0,9)],{size:pick(30,224),dx:pick(-60,60),dy:pick(-60,60),turn:pick(-60,60),r:NET.PEN_R}),pick(1,20)]:[Array.from({length:pick(1,4)},()=>Array.from({length:pick(1,8)},()=>[pick(0,223),pick(0,223)])),pick(0,24)]);
const exe=path.join(tmp,'host');execFileSync('gcc',['-O2','-Wall','-o',exe,here+'/host.c']);
const flat=s=>s.flatMap(l=>[...l,[-1,0]]),out=execFileSync(exe,{input:cases.map(([s,p])=>{const f=flat(s);return f.length+' '+p+' '+f.flat().join(' ')}).join('\n'),maxBuffer:1<<30}).toString().trim().split('\n');
const diff={input:0,hidden:0,output:0,result:0},seen=Array(10).fill(0);let small=0;
cases.forEach(([s,p],i)=>{const c=out[i].split(' ').map(Number),f=NET.fit(NET.draw(s,p)),q=NET.infer(M,f.out);if(c[0]!==f.side||c[1]!==q.best)diff.result++;if(!same([...f.out],c.slice(2,786)))diff.input++;if(!same([...q.hid],c.slice(786,786+M.h)))diff.hidden++;if(!same([...q.z],c.slice(786+M.h)))diff.output++;seen[q.best]++;if(!f.side)small++});
ok(`net.js = net.h: ${cases.length}개/cases, 다른 입력/input ${diff.input}, 은닉층/hidden ${diff.hidden}, 출력/output ${diff.output}, 판정/result ${diff.result}`,out.length===cases.length&&!Object.values(diff).some(Boolean));
console.log('     판정별 개수/results',seen.join(' '),'너무 작음/too small',small);
// 자체 시험: 획의 수, 획마다 점의 수와 좌표, 기대하는 출력의 검사값(FNV-1a) / strokes and the expected checksum
const sum=o=>{let v=2166136261;for(const k of o)v=Math.imul(v^k,16777619);return v>>>0},res=SAMPLES.map(s=>NET.infer(M,NET.fit(NET.draw(s)).out));
ok('견본 열 개의 판정/samples '+res.map(q=>q.best).join(''),res.every((q,d)=>q.best===d));
const text=`// 자체 시험에 쓰는 숫자 열 개. train/compare.mjs가 net.js의 SAMPLES로 만든 파일이므로 직접 고치지 않는다.
// 숫자마다 획의 수, 획마다 점의 수와 x, y 좌표가 이어진다
#pragma once
#include <stdint.h>
static const uint8_t SAMPLE[] = {
${SAMPLES.map(s=>'  '+[s.length,...s.flatMap(l=>[l.length,...l.flat()])].join(',')).join(',\n')}
};
// 컴퓨터에서 구한 출력 열 개의 검사값
static const uint32_t SAMPLE_SUM[10] = {
  ${res.map(q=>'0x'+sum(q.z).toString(16).toUpperCase().padStart(8,'0')+'u').join(', ')}
};
`;fs.writeFileSync(dir+'/digit_reader/samples.h',text);
fs.rmSync(tmp,{recursive:true});process.exit(bad?1:0);
