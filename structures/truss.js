// 평면 트러스의 부재력. 절점마다 가로와 세로 힘의 합이 0이라는 식을 세워 한꺼번에 푼다(절점법).
// 구조 기초와 트러스 다리가 함께 쓴다. y는 위쪽이 +, 부재력은 인장이 +, 압축이 -다.
//   trussSolve({nodes:[[x,y],...],members:[[i,j],...],supports:[[절점,0(가로)|1(세로)],...],loads:[[절점,fx,fy],...]})
//   결과는 {N:[부재력],R:[반력]}. 식의 수와 미지수의 수가 다르거나 모양이 고정되지 않으면 null
function trussSolve({nodes,members,supports,loads}){
  const n=nodes.length*2,u=members.length+supports.length;if(n!==u)return null;
  const A=Array.from({length:n},()=>new Float64Array(n+1));
  members.forEach(([i,j],k)=>{const dx=nodes[j][0]-nodes[i][0],dy=nodes[j][1]-nodes[i][1],l=Math.hypot(dx,dy);A[2*i][k]+=dx/l;A[2*i+1][k]+=dy/l;A[2*j][k]-=dx/l;A[2*j+1][k]-=dy/l});
  supports.forEach(([i,d],k)=>A[2*i+d][members.length+k]=1);loads.forEach(([i,fx,fy])=>{A[2*i][n]-=fx;A[2*i+1][n]-=fy});
  for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;if(Math.abs(A[p][c])<1e-9)return null;[A[c],A[p]]=[A[p],A[c]];
    for(let r=0;r<n;r++){if(r===c)continue;const f=A[r][c]/A[c][c];if(f)for(let k=c;k<=n;k++)A[r][k]-=f*A[c][k]}}
  const x=A.map((r,i)=>r[n]/r[i]);return{N:x.slice(0,members.length),R:x.slice(members.length)};
}
// 절점의 이동 거리 [[dx,dy],...]. 구하려는 방향에 단위 하중을 놓고 부재마다 N·n·L/(EA)를 더한다(가상일)
function trussMove(t,EA){
  const L=t.members.map(([i,j])=>Math.hypot(t.nodes[j][0]-t.nodes[i][0],t.nodes[j][1]-t.nodes[i][1])),N=trussSolve(t).N;
  return t.nodes.map((_,i)=>[0,1].map(d=>trussSolve({...t,loads:[[i,d?0:1,d?1:0]]}).N.reduce((s,n,k)=>s+N[k]*n*L[k]/EA,0)));
}
