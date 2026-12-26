// 제품 페이지의 '제작을 맡길 곳'. 제품마다 맡길 일은 blueprints.js의 make에, 업체 정보는 여기에 둔다.
//   make: [{k:'laser', what:'옆판 2개, 합판 5mm', send:'cut', note:'선택 설명'}]   k는 MAKERS의 키, send는 SENDS의 키
// 업체의 조건은 공개 페이지에서 확인한 내용만 쓴다. 고치면 확인한 날짜(CHECKED)도 바꾼다.
const CHECKED='2026-12-26';
const MAKERS={
  print:{name:'3D 프린팅',v:[
    ['와이하우스 3DFARM','https://3dfarm.co.kr/','STL, 3MF, OBJ. 기본료 5,000원과 출력비'],
    ['아이컨택','https://www.eyecontact.kr/','STL, STEP, OBJ. 최소 출력비 3,400원부터'],
    ['와우쓰리디','https://www.wow3dp.co.kr/','파일을 올리면 자동 견적'],
    ['JLC3DP','https://jlc3dp.com/kr','해외 발송. 배송비와 관세 확인']]},
  laser:{name:'레이저 절단',v:[
    ['몬스터팩토리','https://www.monsterlaser.co.kr/faq/','아크릴, 나무, MDF, 종이. 1개부터, 1~7일. AI, PDF, DXF, CDR 권장'],
    ['디바이스마트','https://www.devicemart.co.kr/goods/maker','목재, 아크릴, 금속 견적 게시판. DWG 파일을 ZIP으로 압축']]},
  wood:{name:'목재 재단',v:[
    ['위드로우','https://wedraw.kr/cut','MDF 2.7~30mm, 자작나무 합판 4~30mm. 1장부터 1mm 단위. 구멍 가공은 300×300mm나 150×600mm 이상인 판만 가능'],
    ['굿트리','https://good-tree.co.kr/','집성목, 합판, MDF. 1mm 단위 재단, 원형과 사각 구멍']]},
  metal:{name:'금속판 절단',v:[
    ['디바이스마트','https://www.devicemart.co.kr/goods/maker','금속판 레이저 절단 견적 게시판. DWG 파일을 ZIP으로 압축'],
    ['JLCCNC','https://jlccnc.com/kr','해외 발송. 알루미늄 5052 0.5~6mm, 지름 1mm 이상 구멍'],
    ['PCBWay','https://www.pcbway.com/rapid-prototyping/sheet-metal/','해외 발송, 영어. 1개부터, 두께 0.5~10mm 레이저 절단']]},
  pcb:{name:'기판 설계와 제작',v:[
    ['샘플피씨비','https://www.samplepcb.co.kr/','설계 200,000원부터, 2층 100×100mm 제작 31,000원, 부품 조립'],
    ['KMT','https://kmtek.co.kr/order-process/','회로도로 설계, 시제품 1개부터 조립. 견적 문의'],
    ['알앤디테크','https://www.rndtech.co.kr/main/order.php','거버 파일이 있을 때. 5개부터, 25,000원부터'],
    ['JLCPCB','https://jlcpcb.com/kr','거버 파일이 있을 때. 해외 발송, 5장 2달러부터']]},
};
const SENDS={
  stl:'<a href="#parts">부품 목록</a>에서 내려받은 STL. 단위는 mm이고, 출력 조건은 부품 목록의 설명을 함께 보냅니다.',
  hstl:'<a href="#housing">하우징</a>의 STL과 주문 사양서',
  dxf:'<a href="#housing">하우징</a>의 DXF와 주문 사양서',
  cut:'<a href="#drawing">부품 도면</a>의 DXF. 단위는 mm이고 절단할 윤곽선만 들어 있습니다. 재료, 두께, 수량을 함께 보내고, 절단 폭(kerf)은 보정하지 않은 파일이므로 도면 치수에 맞게 보정해 달라고 요청합니다. DWG만 받는 업체에는 변환해서 보냅니다.',
  pdf:'<a href="#drawing">부품 도면</a>의 1:1 PDF. 윤곽선이 아니라 그림으로 저장된 파일이므로, 업체가 선을 다시 그리는 비용이 추가될 수 있습니다.',
  dim:'<a href="#drawing">부품 도면</a>의 치수와 구멍 위치. DXF 파일은 제공하지 않으므로 도면을 보고 그리거나 업체에 도면 작성을 문의합니다.',
  size:'업체 화면에 입력할 재료, 두께, 가로, 세로. 구멍 위치는 <a href="#drawing">부품 도면</a>에 있습니다.',
  sch:'<a href="#schematic">회로도</a>와 부품 목록. 제조용 거버 파일은 제공하지 않으므로 <a href="../design/index.html#pcb">기판을 직접 설계</a>하거나 설계부터 맡깁니다.',
  gerber:'<a href="#board">배선도</a>에서 내려받은 거버 ZIP. 층수, 두께, 크기는 같은 절의 표에 있습니다. 부품 조립까지 맡기면 부품표 CSV도 함께 보냅니다.',
};
{const el=document.getElementById('olist'),b=el&&BLUEPRINTS.find(b=>b.path.split('/')[0]===location.pathname.split('/').at(-2));
if(b){
  el.innerHTML=`<table class="stack"><thead><tr><th>맡길 부품</th><th>보낼 자료</th><th>업체</th></tr></thead><tbody>${b.make.map(m=>`<tr><td><b>${m.what}</b><br>${MAKERS[m.k].name}</td><td>${SENDS[m.send]}${m.note?`<p>${m.note}</p>`:''}</td><td><ul>${MAKERS[m.k].v.map(([n,u,d])=>`<li><a href="${u}">${n}</a><small>${d}</small></li>`).join('')}</ul></td></tr>`).join('')}</tbody></table>
<p class="note">업체의 조건은 공개 페이지에서 ${CHECKED}에 확인했습니다. 직접 주문해 본 결과가 아니며 추천 순서도 아닙니다. 주문하기 전에 재료와 두께, 최소 수량, 총액을 다시 확인하세요. 견적을 비교하고 받은 부품을 검사하는 방법은 <a href="../housing/index.html#quote">하우징 제작 안내</a>에 있습니다.</p>
<p>장비를 직접 쓰려면 <a href="https://www.makeall.com/home/kor/maker/find/index.do?menuPos=1">메이크올의 메이커 스페이스 찾기</a>에서 지역과 장비로 검색합니다. 이용 자격, 요금, 장비 교육은 공간마다 다릅니다.</p>`}}
