{
// 두 번째로 만드는 모형은 부품 상자의 그림에 쓰므로 묶음에서 하나만 만든다
let n=0;
mechPractice({id:'cpu4',title:'4비트 CPU',parts:ONES,steps:STEPS,build:()=>cpuBuild(n++>0),dir:[-.1,1,.72],rate:1,after:'실제로 만들 때는 전원을 넣기 전마다 5V와 GND 사이의 저항을 측정하세요. LED는 예제의 LED 이동 프로그램을 실행합니다.'})
}
