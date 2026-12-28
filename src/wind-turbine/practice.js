const OC=THREE.OrbitControls;let GC;THREE.OrbitControls=function(c,d){const o=new OC(c,d);GC={c,o};return o};
mechPractice({id:'wind-turbine',title:'소형 풍력 발전기',parts:PARTS,steps:STEPS,build:turbineBuild,dir:[-.75,.25,1],rate:7,after:'실제로 만들 때는 날개 세 개의 무게를 0.2g 안으로 맞추고, 허브 볼트의 조임을 확인한 뒤 2m 이상 떨어져서 돌리세요.'});
// 1단계는 작은 회로 부품만 조립하므로 기판을 확대해 보여준다
if(GC){let near=null;const focus=()=>{const n=/^\D*1\D/.test($('stname').textContent);if(n===near)return;near=n;if(!n)return $('vh').click();const y=D.floor+62,t=Math.tan(GC.c.fov*Math.PI/360),k=95/t/Math.min(1,GC.c.aspect);GC.o.target.set(0,y,D.pcb.z);GC.c.position.set(-.3*k,y+.45*k,D.pcb.z+.84*k);GC.o.update()};
new ResizeObserver(()=>{near=null;focus()}).observe($('stage'));new MutationObserver(focus).observe($('stname'),{childList:true})}
