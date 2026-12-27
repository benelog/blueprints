// 덧셈기를 상자에 넣은 모습. 앞판의 창으로 딥스위치와 LED가 보인다.
function adderBuild(S){
  const c=x=>(x-32)*2.54,K=logicCase(S,PARTS,LAYOUT,{color:'#cdb577',side:'#1c5a48',title:'4비트 덧셈기',windows:[[c(4.5),0,25,14],[c(56.5),6.35,39,13]],
    labels:[['A',c(2.5),12,8,7,60],['B',c(6.5),12,8,7,60],...[8,4,2,1,8,4,2,1].map((t,i)=>[String(t),c(i+1),-10,2.5,4,34]),...[[50.5,'16'],[53.5,'8'],[56.5,'4'],[59.5,'2'],[62.5,'1']].map(([x,t])=>[t,c(x),16,7,5,48])]});
  return K.done([K.tag('DSW1','입력 스위치',K.C(c(4.5)+K.bx,2,-8)),K.tag('LED3','합 LED',K.C(c(56.5)+K.bx,8,-6)),K.tag('U3','게이트 IC 5개',K.C(c(29)+K.bx,-2,-8))]);
}
function adder3d(el,pick){viewer3d(el,{pick,start:'done',build:adderBuild,views:logicViews(13)})}
