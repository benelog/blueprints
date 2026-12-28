// 회로를 점검하는 도구(logic-check.mjs, circuit-check.mjs)가 함께 쓰는 코드.
//   boardNets(M)         브레드보드 배치(LAYOUT)의 구멍에서 연결을 뽑고 구멍의 잘못을 찾는다
//   diff(A, B)           두 연결의 차이
//   readSchematic(rec)   회로도의 좌표에서 연결을 뽑는다 (assets/logic.js의 함수)
//   WIRED                circuit-check.mjs가 점검할 제품의 폴더. 폴더의 어느 파일에서든 회로도를 그리거나(schematicKit, logicKit) 연결 정보(NETS, SCH)를 두면 들어간다
import fs from 'node:fs';import path from 'node:path';import {root,read} from './paths.mjs';import {load,BLUEPRINTS,dir} from './data.mjs';export {root,read};
export const {CHIPS,GATE,readSchematic}=load('assets/logic.js','CHIPS GATE readSchematic');

const drawn=d=>fs.readdirSync(path.join(root,d)).some(f=>/\.(js|html)$/.test(f)&&/\b(schematicKit|logicKit)\b|^const (NETS|SCH)\b/m.test(read(`${d}/${f}`)));
export const WIRED=BLUEPRINTS.filter(b=>b.category!=='논리').map(b=>dir(b.path)).filter(drawn);

export const hole=h=>{const m=h.match(/^(T[+-]|B[+-]|[a-j])(\d+)$/);return m&&{r:m[1],c:+m[2]}};
const strip=h=>{const{r,c}=hole(h);return r.length>1?r:('abcde'.includes(r)?'위':'아래')+c};
export function unionFind(){const uf={},f=x=>uf[x]===undefined||uf[x]===x?x:uf[x]=f(uf[x]);return{f,u:(a,b)=>{uf[f(a)]=f(b)}}}
// M은 LAYOUT(배치)과 cols(열 수). PARTS와 CHIPS를 함께 주면 IC의 핀 수도 확인한다
export function boardNets(M){
  const{f,u}=unionFind(),used={},err=[],pins=[];
  const take=(h,who)=>{const p=hole(h);if(!p||p.c<1||p.c>M.cols){err.push('없는 구멍 '+h);return false}if(used[h])err.push(`구멍 하나에 둘 ${h}: ${used[h]}, ${who}`);used[h]=who;return true};
  for(const c of M.LAYOUT){
    if(c.k==='direct'){u('핀'+c.p[0],'핀'+c.p[1]);for(const p of c.p)pins.push([p,'핀'+p]);continue} // 기판을 거치지 않고 바로 잇는 선
    const e=Object.entries(c.p);if(!e.map(([k,h])=>take(h,c.ref?c.ref+'.'+k:'점퍼선')).every(Boolean))continue;
    for(const[k,h]of e)if(c.ref){pins.push([c.ref+'.'+k,strip(h)]);u('핀'+c.ref+'.'+k,strip(h))}
    if(c.k==='wire')u(strip(c.p[0]),strip(c.p[1]));
    // 택트 스위치는 홈을 걸친 두 다리가 안에서 이어져 있다. 대각선 두 개만 적혀 있으므로 나머지 두 구멍도 쓴 것으로 본다
    if(c.k==='tact'){const a=hole(c.p[1]),b=hole(c.p[2]);take(b.r+a.c,c.ref);take(a.r+b.c,c.ref);u('위'+a.c,'아래'+a.c);u('위'+b.c,'아래'+b.c);if(a.r!=='e'||b.r!=='f')err.push(c.ref+'이 홈을 걸치지 않음')}
    // IC는 홈을 걸치고 1번 핀이 왼쪽 아래다. 반대쪽 핀은 같은 열에 있다. n은 핀이 일부만 있는 DIP(릴레이)의 한 줄 자리 수
    if(c.k==='dip'){const n=c.n?2*c.n:e.length,c1=hole(c.p[1]).c;for(const[k,h]of e){const a=hole(h),low=+k<=n/2;if(a.r!==(low?'f':'e')||a.c!==c1+(low?k-1:n-k))err.push(`${c.ref} 핀 위치 ${k}`)}
      const chip=M.PARTS?.find(p=>p.ref===c.ref)?.chip;if(chip&&M.CHIPS[chip].n!==n)err.push(c.ref+' 핀 수')}
    // 다리의 간격이 정해진 부품은 같은 줄의 이웃한 구멍에 들어간다
    if(['to92','to220','mod','hdr'].includes(c.k)&&e.some(([,h],i)=>{const a=hole(e[0][1]),b=hole(h);return a.r!==b.r||Math.abs(b.c-a.c)!==i}))err.push(c.ref+' 핀 간격');
  }
  const g={};for(const[p,s]of pins)(g[f(s)]??=new Set).add(p);
  return{groups:Object.values(g).map(s=>[...s]),err};
}
// 두 연결 정보의 차이. 핀 하나짜리 묶음은 연결이 없는 것이라 뺀다
const key=g=>[...new Set(g)].sort().join(' ');
export const diff=(A,B)=>{const a=new Set(A.filter(g=>g.length>1).map(key)),b=new Set(B.filter(g=>g.length>1).map(key));return[...a].filter(x=>!b.has(x)).map(x=>'− '+x).concat([...b].filter(x=>!a.has(x)).map(x=>'+ '+x))};
