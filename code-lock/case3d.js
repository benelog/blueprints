// 번호 자물쇠를 상자에 넣은 모습. 앞판의 창으로 버튼과 LED가 보이고, 구동 신호 단자는 오른쪽에 있다.
function lockBuild(S){
  const c=x=>(x-32)*2.54,K=logicCase(S,PARTS,LAYOUT,{color:'#8fa3cc',side:'#2b3350',title:'번호 자물쇠',windows:[[c(9.5),0,48,11],[c(61.5),6.35,10,10],[c(60.5),-8.89,10,10]],
    labels:[...[1,2,3,4,5,6].map(i=>[String(i),c(3*i-1),10,6,6,56]),['열림',c(61.5)-13,7,12,6,48],['잠김',c(60.5)-13,-9,12,6,48]]});
  K.shell.add(group('J2',block(8,12,10,'#2e9e5b',103,-26,-19),rod(1.3,.6,mat('#cfd0d0',METAL),103,-23,-13.8),rod(1.3,.6,mat('#cfd0d0',METAL),103,-29,-13.8)));
  Object.assign(K.T,{'J2.+':K.C(100,-23,-14),'J2.-':K.C(100,-29,-14)});
  return K.done([K.tag('SW3','번호 버튼',K.C(c(9.5)+K.bx,2,-8)),K.tag('U2','플립플롭',K.C(c(52)+K.bx,2,-8)),K.tag('J2','구동 신호',K.C(103,-26,-10))]);
}
function lock3d(el,pick){viewer3d(el,{pick,start:'done',build:lockBuild,views:logicViews(13)})}
