# 공작 설계도

직접 만들며 원리를 배우는 설계도 모음입니다. 제품마다 도면, 부품 설명, 조립 순서, 3D 조립 모습, 동작 원리를 한 페이지에 담았습니다.

https://blueprints.benelog.net/

- 설계도와 공통 기초: 분야마다 이론 페이지와 제품이 있습니다. 전체 목록은 사이트의 첫 페이지와 `assets/blueprints.js`에 있습니다.
- 설계 방법: 요구 사양부터 검증까지 새 기기를 설계하는 절차, 계산기, 예제(`design/`)
- 공구 안내: 작업별로 먼저 살 공구, 규격, 대신 쓸 것, 드릴 날과 볼트의 치수, 가진 공구로 만들 수 있는 제품 찾기(`workshop/`). 공구와 제품의 관계는 `workshop/tools.js`에, 공구의 3D 모형은 `workshop/tools3d.js`에 있습니다. 공구를 추가하면 두 파일에 같은 `id`로 넣습니다.
- 추천 도서: 분야별 국내외 도서(`books/`). 영어 화면에는 영어 원서만 나옵니다. 책 정보는 `books/books.json`에 있고, 추가하기 전에 출판사나 서점 페이지에서 서지 정보를 확인합니다.
- 3D 조립 실습: 부품을 순서대로 끼우며 단계마다 의미와 이론을 읽는 연습
- 한국어와 영어: `/ko/`와 `/en/`에 같은 구조로 있습니다. 언어가 없는 주소는 `?lang=ko`, `?lang=en`, 헤더에서 고른 언어, 브라우저 언어 순서로 정해 이동합니다.

## 로컬에서 보기

원본은 한국어 파일 한 벌이고, 빌드가 번역(`i18n/`)을 넣어 두 언어의 사이트를 `_site/`에 만듭니다. Node.js 22 이상이 필요하고 설치할 패키지는 없습니다.

```sh
node tools/build.mjs --serve 8000    # 만들고 보여 준다. 원본을 고치면 다시 만든다
```

## 설계도 추가하기

1. 제품 폴더를 만들고 `index.html`, `practice.html`, `cover.svg`(640×400)를 넣습니다. 전자 제품은 `am-radio/`, 기계 제품은 `gear-winch/`를 기준으로 삼습니다.
2. `assets/blueprints.js`의 대표 분야 자리에 항목을 추가합니다. 첫 페이지 목록, 상단 메뉴, 이전/다음 링크에 함께 나타납니다. 분야(`fields`)는 해시태그처럼 여러 개를 쓸 수 있고 첫 항목이 대표 분야입니다. 난이도(`level`)는 `LEVELS`의 이름과 마침표로 시작합니다. 메뉴와 첫 페이지의 검색은 이름, 요약, 핵심 부품, 분류, 분야에서 찾습니다. `index.html`의 noscript 목록에는 붙인 분야마다 링크를 추가합니다.
   제작을 맡길 부품은 `make`에 쓰고, 페이지에는 부품 절 다음에 `id="order"` 절을 둡니다. 업체 목록과 확인한 날짜는 `assets/order.js`에 있습니다.
3. `<head>`에 `<!--META-->`를 두고 `node tools/meta.mjs <폴더 이름>`으로 설명과 OG 태그를, `node tools/og.mjs <폴더 이름>`으로 공유 미리보기 이미지를 만듭니다. 제품 페이지는 `cover.svg`로 만든 `og.png`를, 조립 실습은 실습 화면을 찍은 `og-practice.jpg`를 씁니다. 제품은 계속 늘어나므로 제품 개수는 넣지 않습니다.
4. `lessons.js`에 조립 실습의 단계 해설을 씁니다. 기준은 아래의 "단계 해설"에 있습니다.
5. 영어 번역을 `i18n/<폴더 이름>.json`에 넣고 `node tools/og.mjs <폴더 이름> --lang en`으로 영어 공유 이미지를 만듭니다. 방법과 용어는 `i18n/README.md`에 있습니다.
6. `<body>`의 처음에 `<!--HEADER-->`, 본문 뒤에 `<!--FOOTER-->`를 둡니다. 조립 실습에는 `<!--FOOTER-->`만 둡니다. 내용은 아래의 "헤더와 푸터"에 있습니다.
7. 부품 절의 "필요한 공구" 문단 뒤에 `workshop/index.html#tools`로 가는 링크를 두고, `workshop/tools.js`의 `NEEDS`에 그 제품이 쓰는 공구와 드릴 날의 지름을 추가합니다. `tools/check.mjs`가 문단과 `NEEDS`를 대조합니다.
8. 페이지 끝의 "함께 볼 설계도"는 분야, 분류, 난이도로 고릅니다. 원리가 이어지는 제품이 빠지면 `assets/blueprints.js`의 `related`에 폴더 이름을 2~3개 씁니다.
9. 페이지 끝에서 `assets/blueprints.js`, `assets/order.js`, `assets/nav.js`를 차례로 불러옵니다.

## 헤더와 푸터

모든 페이지의 헤더와 푸터는 `assets/layout/header.html`과 `footer.html`에 한 벌만 있고, 빌드가 페이지의 `<!--HEADER-->`와 `<!--FOOTER-->` 자리에 넣습니다. 기획자, Claude 사용 표시, 문의 링크, 라이선스는 `footer.html`에서 고칩니다. 푸터에는 헤더에 없는 링크만 둡니다.

- `{root}`는 첫 페이지까지의 경로, `{repo}`는 저장소 주소, `{topic}`은 새 이슈의 제목에 들어갈 페이지 이름입니다. 저장소 주소는 `tools/build.mjs`의 `REPO`에 있습니다.
- 지금 보는 페이지로 가는 링크에는 빌드가 `aria-current`를 붙입니다.
- 번역은 `i18n/assets.json`에 넣습니다.
- 조립 실습의 헤더는 `assets/diagram.js`의 `practiceHead`가 만듭니다.
- 이전/다음 링크와 언어 선택은 `assets/nav.js`가 추가합니다.

## 목차의 자리와 문서의 페이지

- 공통 기초, 설계 방법, 공구 안내, 하우징 제작 안내, 추천 도서는 목차가 왼쪽에 있습니다. 왼쪽 영역은 어느 문서에서나 그 문서의 목차, 공통 기초, 안내 순서입니다.
- 제품 페이지는 배선도와 도면이 넓어(최소 폭 940px) 목차가 위쪽에 있습니다.
- 원본은 모두 `<nav class="toc">`로 쓰고, 왼쪽으로 옮기는 일은 빌드(`tools/chapters.mjs`)가 합니다. 자리가 부족한 화면에서는 두 목차 모두 헤더 아래의 단추 하나로 접힙니다(`assets/nav.js`).

### 절마다 나누는 페이지

공통 기초와 설계 방법의 원본은 폴더마다 `index.html` 하나이고, 빌드가 `<section id="…">`마다 페이지로 나눕니다. `basics/index.html`의 `<section id="ohm">`은 `basics/ohm.html`이 되고, 첫 화면과 목차는 `basics/index.html`에 남습니다. 이전/다음 링크도 빌드가 넣으며, 모양은 `assets/layout/`의 `side.html`, `chapters.html`, `turn.html`에 있습니다.

- 절을 추가하면 `<nav class="toc">`에도 같은 순서로 링크를 넣습니다. 이 링크의 글자가 왼쪽 목차의 이름이 됩니다. 순서가 다르면 빌드가 실패합니다.
- 절로 가는 링크는 원본에서 `../basics/index.html#ohm`으로 씁니다. 빌드가 `../basics/ohm.html`로 바꿉니다. 예전 주소로 들어와도 나눈 페이지로 이동합니다.
- 그림과 실험의 코드는 절마다 `inPage('ohm',()=>{…})` 안에 넣습니다. 그 절이 있는 페이지에서만 실행됩니다. 첫 화면은 그림의 `id`를 씁니다(`inPage('hs',…)`). 여러 절이 쓰는 함수는 그 앞에 둡니다.
- 일부 절에서만 쓰는 스크립트에는 `<script data-for="symbol" src="…">`처럼 절의 `id`를 씁니다.
- 첫 화면에 남길 절에는 `data-overview`를, 같은 문서의 모든 페이지에 알릴 주의 사항에는 `data-warn="문구"`를 붙입니다.

## 단계 해설

조립 실습은 단계마다 `lessons.js`의 해설을 보여 줍니다. 형식은 `assets/diagram.js`의 `showLesson`에, 기준이 되는 글은 `gear-winch/lessons.js`에 있습니다. 조립 단계와 같은 개수, 같은 순서로 씁니다.

- `why`: 이 단계에서 완성하는 기능, 전체 제품에서의 역할, 잘못했을 때 생기는 결과를 2~4문장으로 씁니다.
- `theory`: 단계마다 2~3개. 개념의 이름, 원리, 식, 이 제품의 실제 치수나 부품값을 넣은 계산 결과, 그 결과가 조립이나 부품 선택에 주는 의미를 씁니다. 숫자는 데이터 파일과 원리 절의 값과 같아야 합니다.
- `more`: 관련 있는 이론 페이지와 제품 페이지의 절로 가는 링크를 하나 이상 넣습니다.
- 부품 설명(`d`)과 확인 문제의 해설(`why`)에 이미 있는 문장을 반복하지 않습니다.

## 점검하기

```sh
node tools/check.mjs <폴더 이름>    # 화면 저장, 3D, 조립 실습까지 자세히. 하우징을 고르는 제품은 하우징마다
node tools/check.mjs <폴더 이름> --lang en    # 영어 화면: 빠진 번역, 남은 한글, 그림 속 글자의 넘침과 겹침까지
node tools/check.mjs --part 1/6     # 전체 페이지를 나눠서: 링크, 넘침, 스크립트 오류
node tools/i18n.mjs check           # 빠졌거나 자리표시가 다른 번역
node tools/logic-check.mjs          # 논리 회로 제품: 회로도와 배선도 대조, 진리표와 누르는 순서 전체 시뮬레이션
node tools/circuit-check.mjs        # 나머지 전자 제품: 회로도, 연결 정보, 배선도, 프로그램의 핀 대조 (점검이 잘못을 찾는지 확인: --mutate)
node tools/spice-check.mjs          # 아날로그 회로: ngspice로 발진, 전압, 부품 오차의 영향 계산 (점검이 잘못을 찾는지 확인: --mutate)
node tools/pcb.mjs <폴더 이름>      # 인쇄 기판 제품: 거버 파일에서 뽑은 연결과 회로도 대조, 간격 (배선 다시 만들기: route <폴더 이름>)
node tools/housing.mjs              # 하우징의 STL, DXF, 부품 간섭
node tools/dxf.mjs                  # 기계 제품의 DXF: 닫힌 윤곽, 겹친 선, 도면의 치수와 대조
```

`check.mjs`와 `og.mjs`는 임시 폴더(기본값 `/tmp`)의 `blueprints-tmp-<PID>-*`에 사이트 사본과 Chrome 프로필을 만들고, 끝날 때 지웁니다. 강제 종료되어 남은 폴더는 다음 실행이 지웁니다. 실행 하나에 200MB쯤 쓰므로 `/tmp`가 메모리 디스크이거나 용량이 부족하면 `TMPDIR`로 다른 폴더를 지정합니다.

```sh
mkdir -p ~/tmp && TMPDIR=~/tmp node tools/check.mjs --part 1/6
```

- 동시에 띄우는 Chrome은 컴퓨터 전체에서 CPU 코어 수의 절반까지입니다. 자리를 표시하는 폴더는 `TMPDIR`와 관계없이 `/tmp/blueprints-chrome`입니다.
- Chrome이 120초 안에 응답하지 않으면 점검이 실패로 끝납니다. 느린 컴퓨터에서는 `CHROME_LIMIT=300`처럼 초 단위로 늘립니다.

회로가 있는 제품을 추가하면 `tools/circuit-check.mjs`의 `PRODUCT`에 핀의 자리와 프로그램의 핀 상수를 정한 항목을 추가합니다. 항목이 없으면 점검이 실패합니다.

### 아날로그 회로의 시뮬레이션

`tools/spice-check.mjs`는 제품의 `NETS`와 `PARTS`에서 SPICE 넷리스트를 만들고 ngspice로 실행해 페이지에 쓴 값과 비교합니다. 지금은 `metal-detector/`의 발진부, `desk-fan/`의 PWM 회로, `organ/`의 발진부를 점검합니다. ngspice는 이 점검에만 필요하고 사이트를 만들고 배포할 때는 쓰지 않습니다.

```sh
sudo apt install ngspice                        # 다른 곳에 있으면 NGSPICE=경로
node tools/spice-check.mjs --write              # 넷리스트와 결과를 제품 폴더에 다시 저장
```

- `<폴더>/<폴더>.cir`과 `<폴더>/spice.json`은 도구가 만드는 파일입니다. 고치지 말고, 회로나 부품값을 바꾸면 `--write`로 다시 만듭니다. 저장한 파일이 지금의 회로와 다르면 점검이 실패합니다.
- 제품을 추가할 때는 `PRODUCT`에 부품 모델, 조건, 합격 기준을 넣습니다. 합격 기준은 페이지에 쓴 값과 데이터시트의 한계에서 정합니다.
- 제조사의 SPICE 모델은 재배포를 제한하는 경우가 많습니다. 데이터시트의 값에 맞춘 모델을 만들고, 모델이 데이터시트와 맞는지도 점검에 넣습니다. NE555처럼 여러 제품이 쓰는 모델은 `MODEL`에 두고 제품의 `model`에 이름을 씁니다.
- 시뮬레이션은 GND 대신 3.3V에 연결한 커패시터처럼 동작이 같은 배선 오류를 찾지 못합니다. 연결은 `circuit-check.mjs`로 확인합니다.

## 이슈로 작업하기

Claude Code에서는 `/issue`로 열린 이슈를 처리하고 `/file-issues`로 후속 작업을 등록합니다. 이슈마다 `issue-N` 브랜치와 worktree를 하나씩 쓰며, 작업 기준은 `.claude/agents/issue-worker.md`에 있습니다.

## 공용 코드

기계 제품의 공용 코드는 다음과 같습니다.

| 파일 | 역할 |
|---|---|
| `assets/mech3d.js` | 기어·축·볼트 모형, 분해와 작동을 보여 주는 3D 뷰어, 단계 그림, STL 내려받기 |
| `assets/mechdraw.js` | 치수가 있는 부품 도면과 조립도, 1:1 PDF, 레이저 절단용 DXF |
| `assets/mechpractice.js` | 3D 조립 실습 |

판재 부품은 도면에서 절단할 외형선만 `cut`으로 그립니다. 도면에 같은 선이 그려지고, `drawSheets`가 만드는 카드에 DXF 단추와 수량이 나타납니다.

```js
const s=sheet({w:120,h:80,x:-10,y:-10,k:3});
s.cut('PF',1,c=>c.rect(0,0,100,50,6).circle(20,25,3)).cut('PB',1,c=>c.rect(0,0,100,50,6),false).cross(20,25,6).dimH(0,100,60,50);
drawSheets($('sheets'),[{ref:'PF',name:'앞판과 뒤판',mat:'합판 6mm',q:1,s,print:1}]);
```

- `cut(부품 기호, 수량, 그리기, false)`: 그리기에는 `rect`, `circle`, `poly`만 씁니다. 마지막의 `false`는 도면에 그리지 않고 DXF에만 넣을 때 씁니다. 한 도면에 `cut`을 여러 번 쓰면 겹치지 않게 배치합니다. 이미 배치한 전개도는 `cut` 한 번에 모두 그리고 수량을 0으로 써서 위치를 유지합니다.
- 부품 기호와 수량은 DXF의 `NOTES` 레이어에 들어가므로 영문으로 씁니다. 다른 윤곽 안에 있는 윤곽은 `HOLES`, 나머지는 `OUTLINE` 레이어에 들어갑니다.
- 접시머리 자리, 막힌 구멍, 표시선처럼 절단하지 않는 것은 `cut` 밖에 그리고 카드의 `note`에 설명합니다.
- `assets/blueprints.js`의 `make`에는 `send: "cut"`을 쓰고 `node tools/dxf.mjs <폴더 이름>`으로 검사합니다.

논리 회로 제품은 `assets/logic.js`를 함께 씁니다. 연결 정보(`NETS`)로 돌리는 논리 시뮬레이션, 게이트 기호 회로도, 63열 브레드보드용 상자가 들어 있습니다.

전자 제품의 하우징은 다음 파일로 만듭니다. 치수는 제품 폴더의 `housing.js` 한곳에 있고 3D 미리보기, STL, DXF, 도면, 주문 사양서가 모두 그 값에서 나옵니다. 치수를 바꾸면 `node tools/housing.mjs <폴더 이름>`으로 STL의 오류와 부품 간섭을 검사합니다.

| 파일 | 역할 |
|---|---|
| `assets/housing.js` | 기준 모듈의 치수, 배치 도구, STL·DXF·도면 생성, 제품 페이지의 하우징 화면 |
| `assets/vendor/manifold/` | 입체의 합집합과 차집합을 계산하는 [Manifold](https://github.com/elalish/manifold) 4.0.0(Apache-2.0). 하우징 절이 화면에 가까워질 때 읽습니다. |
| `housing/` | 제작 방법, 업체, 견적, 검사 안내 |

`node tools/housing.mjs`는 브라우저 없이 `housing.js`의 데이터로 STL과 DXF를 만들어 검사합니다. STL의 열린 모서리와 부피, DXF의 구멍 위치, 부품과 배선 공간의 간섭, 설계 조건(`B.rule`)을 확인하고, 치수를 하나씩 최솟값과 최댓값으로 바꿔 같은 검사를 반복합니다. `--out DIR`을 붙이면 검사한 파일을 저장합니다.

### 하우징을 고르는 제품

한 제품에 하우징이 둘 이상이면 `housing.js`에서 `HOUSING` 대신 모든 하우징을 배열 `HOUSINGS`에 넣습니다. 예는 `game-console/`에 있습니다.

```js
const HOUSINGS=[HOUSING,HOUSING_SLIM]; // {id:'game-console',case:'wide',…}, {id:'game-console-slim',case:'slim',…}
```

- `case`는 화면에서 하우징을 구분하는 영문 이름, `id`는 내려받는 파일의 이름이자 저장 키입니다. 둘 다 제품 안에서 겹치지 않아야 합니다. 첫 항목이 처음에 보이는 하우징입니다. `tools/og.mjs`가 폴더 이름의 키로 진행 상태를 저장하므로 첫 항목의 `id`는 폴더 이름과 같게 씁니다.
- 제품 페이지: 고르는 단추에 `data-pickcase="slim"`과 `aria-pressed`를, 그 하우징에서만 보이는 부분에 `data-case="slim"`을 붙입니다. 하우징마다 `housingPage(spec, 요소)`를 부릅니다.
- 조립 실습: `practice.html?case=slim`으로 고르고, 고르는 링크에 `data-pickcase`와 `aria-current`를 붙입니다. 진행 상태는 `assembly-<id>`에 따로 저장합니다. 단계 해설은 `lessons.js`의 `LESSONS_BY={wide:[…],slim:[…]}`에 하우징마다 둡니다.
- `tools/housing.mjs`는 `HOUSINGS`의 모든 하우징을 같은 항목으로 검사합니다. `tools/check.mjs`는 하우징마다 넘침, 스크립트 오류, 영어 화면의 글자 겹침을 확인하고 조립 실습을 완주합니다. 처음에 보이지 않는 하우징의 화면은 `<폴더>-<case>-…png`로 저장합니다.

`main` 브랜치에 push하면 GitHub Actions(`.github/workflows/deploy.yml`)가 사이트를 만들어 GitHub Pages로 배포합니다.

## 라이선스

설계도, 글, 그림, 프로그램은 [MIT 라이선스](LICENSE)로 공개합니다. 다음은 각자의 라이선스와 저작권을 따릅니다.

- `assets/vendor/three.min.js`, `assets/vendor/OrbitControls.js`: [three.js](https://threejs.org/), MIT
- `assets/vendor/manifold/`: [Manifold](https://github.com/elalish/manifold), Apache-2.0
- `books/rockets.jpg`와 추천 도서에서 불러오는 책 표지: 각 출판사와 저자
- `digit-reader/model.js`의 학습 자료: MNIST(CC BY-SA 3.0), Pen-Based Recognition of Handwritten Digits(CC BY 4.0)
