// 경통이 길어 축 방향으로 뺀 부품이 화면 밖으로 나가므로, 비스듬한 위쪽에서 끼운다
mechPractice({id:'telescope',title:'망원경',dir:[-.5,.42,1],rate:1,parts:PARTS.map(p=>({...p,ex:[p.ex[0]*.25,p.ex[1]||70,p.ex[2]]})),steps:STEPS,build:scopeBuild,after:'실제로 만들 때는 접착하기 전에 렌즈의 초점 거리를 먼저 측정하세요. 완성한 망원경으로 태양을 보지 마세요.'})
