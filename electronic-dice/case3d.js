// 전자 주사위를 상자에 넣은 모습. 앞판의 창으로 주사위 눈과 버튼이 보인다.
function diceBuild(S){
  const c=x=>(x-32)*2.54,K=logicCase(S,PARTS,LAYOUT,{color:'#e2ad62',side:'#a3231d',title:'전자 주사위',windows:[[c(59),0,27,34],[c(51),0,11,11]],labels:[['굴리기',c(51),-10,15,6,50]]});
  return K.done([K.tag('LED7','주사위 눈',K.C(c(59)+K.bx,2,-6)),K.tag('SW1','굴리기 버튼',K.C(c(51)+K.bx,-6,-8)),K.tag('U2','카운터',K.C(c(19.5)+K.bx,0,-8))]);
}
function dice3d(el,pick){viewer3d(el,{pick,start:'done',build:diceBuild,views:logicViews(13)})}
