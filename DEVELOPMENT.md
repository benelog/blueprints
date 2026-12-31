# 개발 안내

공작 설계도 사이트를 고치거나 설계도를 추가하는 사람을 위한 문서입니다. 사이트 소개는 [README.md](README.md)에, 코딩 agent가 지킬 규칙은 [AGENTS.md](AGENTS.md)에, 영어 번역은 [i18n/README.md](i18n/README.md)에 있습니다.

## 폴더 구조

| 폴더 | 내용 |
|---|---|
| `src/` | 사이트의 원본(한국어). 이 안의 경로가 그대로 주소가 됩니다. `src/am-radio/index.html`은 `/ko/am-radio/`와 `/en/am-radio/`가 됩니다. |
| `src/assets/` | 공용 코드와 스타일, 목록 데이터(`blueprints.js`), 헤더, 푸터, 조립 실습의 조각(`layout/`), 외부 라이브러리(`vendor/`) |
| `src/<제품>/` | 제품마다 폴더 하나 |
| `src/basics/`, `computing/`, `mechanics/` 등 | 분야의 공통 기초 |
| `src/design/`, `workshop/`, `housing/`, `books/` | 설계 방법, 공구 안내, 하우징 제작 안내, 추천 도서 |
| `i18n/` | 영어 번역 |
| `tools/` | 빌드, 점검, 배포 명령. 명령들이 함께 쓰는 코드는 `tools/lib/`에 있고, 폴더의 위치는 `tools/lib/paths.mjs`에서, 데이터 파일을 읽는 방법은 `tools/lib/data.mjs`에서만 정합니다. |
| `_site/` | 빌드 결과. 커밋하지 않습니다. |

- 원본은 한국어 파일 한 벌이고, 빌드가 `i18n/`의 번역을 넣어 두 언어의 사이트를 만듭니다. 주소는 `/ko/`와 `/en/`에 같은 구조로 있습니다.
- 언어가 없는 주소는 `?lang=ko`, `?lang=en`, 헤더에서 고른 언어, 브라우저 언어 순서로 정해 이동합니다.
- 책 정보는 `src/books/books.json`에 있습니다. 추가하기 전에 출판사나 서점 페이지에서 서지 정보를 확인합니다. 영어 화면에는 영어 원서만 나옵니다.
- 공구와 제품의 관계는 `src/workshop/tools.js`에, 공구의 3D 모형은 `src/workshop/tools3d.js`에 있습니다. 공구를 추가하면 두 파일에 같은 `id`로 넣습니다.

## 로컬에서 보기

Node.js 22 이상이 필요하고 설치할 패키지는 없습니다.

```sh
node tools/build.mjs --serve 8000    # 만들고 http://localhost:8000/ 에서 보여 준다
```

`src/`, `i18n/`, `tools/`의 파일을 고치면 사이트 전체를 다시 만듭니다. 1초쯤 걸리고, 브라우저는 직접 새로 고칩니다. 오류가 있어 만들지 못하면 터미널에 오류가 나오고, 고칠 때까지 전에 만든 화면을 보여 줍니다.

## 설계도 추가하기

1. `src/`에 제품 폴더를 만들고 `index.html`, `practice.html`, `cover.svg`(640×400)를 넣습니다. `practice.html`에는 제목과 `<!--PRACTICE …-->`만 쓰고(아래의 "조립 실습 페이지"), 실습의 설정은 `practice.js`에 둡니다. 화면을 그리고 조작하는 코드는 `page.js`에 두고 `index.html`에는 `<script>` 안에 직접 쓰지 않습니다. 회로도는 `circuit.js`나 `schematic.js`에 `drawSchematic()`으로 두고(아래의 "회로도 파일"), `index.html`에서 부품 데이터(`parts.js`나 `data.js`) 다음에 불러옵니다. `page.js`는 `drawSchematic()`의 결과만 표시합니다. 페이지의 `<style>`에는 그 페이지에만 필요한 규칙을 쓰고, 위험을 알리는 상자(`.warn`)처럼 여러 페이지가 쓰는 모양은 `src/assets/style.css`의 것을 씁니다. 전자 제품은 `src/am-radio/`, 기계 제품은 `src/gear-winch/`를 기준으로 삼습니다.
2. `src/assets/blueprints.js`의 대표 분야 자리에 항목을 추가합니다. 첫 페이지 목록, 상단 메뉴, 이전/다음 링크에 함께 나타납니다. 분야(`fields`)는 해시태그처럼 여러 개를 쓸 수 있고 첫 항목이 대표 분야입니다. 난이도(`level`)는 `LEVELS`의 이름과 마침표로 시작합니다. 메뉴와 첫 페이지의 검색은 이름, 요약, 핵심 부품, 분류, 분야에서 찾습니다.
   제작을 맡길 부품은 `make`에 쓰고, 페이지에는 부품 절 다음에 `id="order"` 절을 둡니다. 업체 목록과 확인한 날짜는 `src/assets/order.js`에 있습니다.
3. `index.html`의 `<head>`에 `<!--META-->`를 두면 빌드가 설명, OG 태그, 글꼴을 넣습니다(아래의 "빌드가 채우는 자리"). `node tools/og.mjs <폴더 이름>`으로 공유 미리보기 이미지를 만듭니다. 제품 페이지는 `cover.svg`로 만든 `og.png`를, 조립 실습은 실습 화면을 찍은 `og-practice.jpg`를 씁니다. 제품은 계속 늘어나므로 제품 개수는 넣지 않습니다.
4. `lessons.js`에 조립 실습의 단계 해설을 씁니다. 기준은 아래의 "단계 해설"에 있습니다.
5. 영어 번역을 `i18n/<폴더 이름>.json`에 넣고 `node tools/og.mjs <폴더 이름> --lang en`으로 영어 공유 이미지를 만듭니다. 방법과 용어는 `i18n/README.md`에 있습니다.
6. `index.html`의 `<body>` 처음에 `<!--HEADER-->`, 본문 뒤에 `<!--FOOTER-->`를 둡니다. 내용은 아래의 "헤더와 푸터"에 있습니다.
7. 부품 절의 "필요한 공구" 문단 뒤에 `workshop/index.html#tools`로 가는 링크를 두고, `src/workshop/tools.js`의 `NEEDS`에 그 제품이 쓰는 공구와 드릴 날의 지름을 추가합니다. `tools/check.mjs`가 문단과 `NEEDS`를 대조합니다.
8. 페이지 끝의 "함께 볼 설계도"는 분야, 분류, 난이도로 고릅니다. 원리가 이어지는 제품이 빠지면 `src/assets/blueprints.js`의 `related`에 폴더 이름을 2~3개 씁니다.
9. `index.html`의 끝에서 `src/assets/blueprints.js`, `src/assets/order.js`, `src/assets/nav.js`를 차례로 불러옵니다.

### 회로도 파일

회로도를 그리는 도구에 따라 파일을 정합니다. 점검 도구가 파일을 이름으로 읽으므로 이름을 바꾸지 않습니다.

| 회로도의 도구 | 파일 | 내용 | 기준 |
|---|---|---|---|
| `src/assets/diagram.js`의 `schematicKit` | `circuit.js` | `drawSchematic()`과 핀의 좌표 `SCH` | `src/am-radio/` |
| `src/assets/logic.js`의 `logicKit` | `schematic.js` | `drawSchematic(K)`. `K`는 `logicKit(PARTS)`가 돌려준 도구입니다. | `src/code-lock/` |

- 게이트 기호나 74HC 같은 논리 IC로 구성한 제품(`blueprints.js`의 `category`가 `논리`)은 `logicKit`을 씁니다. `logicKit`은 그린 선, 점, 핀, 이름표의 좌표를 기록하므로 `SCH`를 따로 두지 않습니다.
- `category`가 `논리`인 제품은 `tools/logic-check.mjs`가, 나머지는 `tools/circuit-check.mjs`가 점검합니다. 어느 쪽이든 제품의 점검 항목(`TEST`나 `PRODUCT`)을 추가합니다.
- 논리 회로 제품은 연결 정보(`NETS`), 배치(`LAYOUT`), 조립 순서(`STEPS`)를 `parts.js`에 둡니다. `page.js`에서 `logicPage()`를 부르면 회로도, 배선도, 단계 그림, 부품 목록, 3D를 함께 표시합니다. 첫 화면의 논리 그림 `drawLogic(K)`도 `schematic.js`에 둡니다.
- `src/cpu4/`는 회로도가 네 장이므로 `schematic.js`에 `drawSchematic()` 대신 `SHEETS`와 `drawSheet(K, 이름)`을 둡니다. 인쇄 기판 제품이라 연결 정보는 `nets.js`에 있고 `logicPage()`를 쓰지 않습니다.
- `src/game-console/`은 `category`가 `게임`이지만 `logicKit`으로 그리므로 `schematic.js`를 씁니다. `tools/circuit-check.mjs`로 점검하고, `PRODUCT`의 항목에 `draw: 'logic'`과 읽을 파일(`js`)을 씁니다.
- `src/air-purifier/`, `src/balancing-robot/`, `src/line-tracer/`는 `circuit.js`의 `SCH`에 선의 좌표까지 두고 `circuitArt.sch()`로 그립니다. 연결 정보가 없어 회로도와 배선도의 좌표를 바로 비교하며, `PRODUCT`의 항목에 `draw: 'art'`를 씁니다. 새 제품에는 쓰지 않습니다.

## 빌드가 채우는 자리

다른 파일에 있는 내용은 페이지에 복사하지 않고 자리만 둡니다. 채우는 코드는 `tools/lib/source.mjs`에 있고, 번역과 점검도 채운 내용을 읽습니다.

| 자리 | 들어가는 내용 |
|---|---|
| `<!--META-->` | 설명, 대표 주소, OG 태그, 글꼴. 제목은 `<title>`, 설명은 `src/assets/blueprints.js`의 `summary`나 `desc`에서 읽습니다. |
| `<!--META desc="…" alt="…"-->` | 목록 데이터에 없는 페이지(첫 페이지, 설계 방법, 공구, 하우징, 도서)의 설명과 공유 이미지 설명 |
| `<!--PRACTICE mech files="…"-->`, `<!--PRACTICE circuit before="…" files="…"-->` | 조립 실습 페이지에서 제목을 뺀 나머지. 아래의 "조립 실습 페이지"에 있습니다. |
| `<code id="src"><!--PROGRAM--></code>` | 제품 폴더의 `.ino` 파일. 폴더와 파일의 이름을 같게 씁니다: `air-monitor/air_monitor/air_monitor.ino` |
| `<!--BASICS-->`, `<!--BLUEPRINTS-->` | 첫 페이지에서 스크립트를 쓰지 않을 때의 목록 |
| `<!--HEADER-->`, `<!--FOOTER-->` | 공용 헤더와 푸터 |

빌드는 페이지가 불러오는 JS와 CSS의 주소에 내용의 해시를 붙입니다(`page.js?v=3f9c2a71b0`). 배포한 직후에 새 페이지가 브라우저에 남은 예전 파일과 함께 실행되는 것을 막습니다. 원본에는 `page.js`처럼 해시 없이 씁니다. 코드가 `fetch`로 읽는 JSON에는 붙이지 않습니다.

### 조립 실습 페이지

`practice.html`의 원본은 제목과 자리 하나입니다. 메타 태그, 스타일, 안내 문구, 공용 스크립트는 `src/assets/layout/practice.html`에 한 벌만 있습니다.

```html
<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>기어 감속 윈치 조립 실습</title>
<!--PRACTICE mech files="data.js model.js"-->
```

공용 스크립트는 실습의 종류가 정합니다. 기계 제품은 `mech`(`mech3d.js`, `mechpractice.js`), 브레드보드나 만능기판에 배선하는 전자 제품은 `circuit`(`parts3d.js`, `practice3d.js`)입니다. 그 밖에 읽을 파일은 다음 자리에 읽는 순서대로 씁니다. 경로는 제품 폴더를 기준으로 하고, 다른 폴더의 파일은 `../assets/logic.js`처럼 씁니다.

| 자리 | 읽는 때 | 예 |
|---|---|---|
| `before` | `diagram.js` 다음, 3D 공용 코드보다 먼저 | 전자 제품의 `parts.js`, `../assets/logic.js` |
| `files` | 3D 공용 코드 다음 | 3D 모형. 기계 제품은 데이터 파일도 함께 씁니다. |
| `after` | 실습의 공용 코드 다음 | 실습이 둘인 `src/game-console/`의 `slim-practice.js` |

- `lessons.js`와 `practice.js`는 모든 실습이 읽으므로 쓰지 않습니다. 기계 제품의 `practice.js`에서는 `mechPractice({…})`를, 전자 제품에서는 `assemblyPractice({…})`를 부릅니다.
- 한 제품에만 필요한 스타일은 `<title>` 다음에 `<style>`로 씁니다. 공용 스타일보다 먼저 읽으므로, 공용 규칙을 바꿀 때는 `main#play`처럼 더 구체적인 선택자를 씁니다. 예는 `src/game-console/`에 있습니다.
- 없는 파일이나 모르는 종류를 쓰면 빌드가 실패합니다. `index.html`과 함께 쓰는 제품 파일의 순서가 두 페이지에서 다르면 `tools/check.mjs`가 실패합니다.

## 헤더와 푸터

모든 페이지의 헤더와 푸터는 `src/assets/layout/`의 `header.html`과 `footer.html`에 한 벌만 있고, 빌드가 페이지의 `<!--HEADER-->`와 `<!--FOOTER-->` 자리에 넣습니다. 기획자, Claude 사용 표시, 문의 링크, 라이선스는 `footer.html`에서 고칩니다. 푸터에는 헤더에 없는 링크만 둡니다.

- `{root}`는 첫 페이지까지의 경로, `{repo}`는 저장소 주소, `{topic}`은 새 이슈의 제목에 들어갈 페이지 이름입니다. 저장소 주소는 `tools/build.mjs`의 `REPO`에 있습니다.
- 지금 보는 페이지로 가는 링크에는 빌드가 `aria-current`를 붙입니다.
- 번역은 `i18n/assets.json`에 넣습니다.
- 조립 실습의 헤더는 `src/assets/diagram.js`의 `practiceHead`가 만듭니다.
- 이전/다음 링크와 언어 선택은 `src/assets/nav.js`가 추가합니다.

## 목차의 자리와 문서의 페이지

- 공통 기초, 설계 방법, 공구 안내, 하우징 제작 안내, 추천 도서는 목차가 왼쪽에 있습니다. 왼쪽 영역은 어느 문서에서나 그 문서의 목차, 공통 기초, 안내 순서입니다.
- 제품 페이지는 배선도와 도면이 넓어(최소 폭 940px) 목차가 위쪽에 있습니다.
- 원본은 모두 `<nav class="toc">`로 쓰고, 왼쪽으로 옮기는 일은 빌드(`tools/lib/chapters.mjs`)가 합니다. 자리가 부족한 화면에서는 두 목차 모두 헤더 아래의 단추 하나로 접힙니다(`src/assets/nav.js`).

### 절마다 나누는 페이지

공통 기초와 설계 방법의 원본은 폴더마다 `index.html` 하나이고, 빌드가 `<section id="…">`마다 페이지로 나눕니다. `basics/index.html`의 `<section id="ohm">`은 `basics/ohm.html`이 되고, 첫 화면과 목차는 `basics/index.html`에 남습니다. 이전/다음 링크도 빌드가 넣으며, 모양은 `src/assets/layout/`의 `side.html`, `chapters.html`, `turn.html`에 있습니다.

- 절을 추가하면 `<nav class="toc">`에도 같은 순서로 링크를 넣습니다. 이 링크의 글자가 왼쪽 목차의 이름이 됩니다. 순서가 다르면 빌드가 실패합니다.
- 절로 가는 링크는 원본에서 `../basics/index.html#ohm`으로 씁니다. 빌드가 `../basics/ohm.html`로 바꿉니다. 예전 주소로 들어와도 나눈 페이지로 이동합니다.
- 그림과 실험의 코드는 절마다 `inPage('ohm',()=>{…})` 안에 넣습니다. 그 절이 있는 페이지에서만 실행됩니다. 첫 화면은 그림의 `id`를 씁니다(`inPage('hs',…)`). 여러 절이 쓰는 함수는 그 앞에 둡니다.
- 공통 기초의 참고 자료는 근거로 쓴 절의 끝에 넣습니다. 마지막 절에 모아 두면 마지막 페이지에만 나옵니다. 여러 절에서 쓴 자료는 절마다 넣고 그 절에 해당하는 내용만 설명합니다.
- 일부 절에서만 쓰는 스크립트에는 `<script data-for="symbol" src="…">`처럼 절의 `id`를 씁니다.
- 첫 화면에 남길 절에는 `data-overview`를, 같은 문서의 모든 페이지에 알릴 주의 사항에는 `data-warn="문구"`를 붙입니다.

## 단계 해설

조립 실습은 단계마다 `lessons.js`의 해설을 보여 줍니다. 형식은 `src/assets/diagram.js`의 `showLesson`에, 기준이 되는 글은 `src/gear-winch/lessons.js`에 있습니다. 조립 단계와 같은 개수, 같은 순서로 씁니다.

- `why`: 이 단계에서 완성하는 기능, 전체 제품에서의 역할, 잘못했을 때 생기는 결과를 2~4문장으로 씁니다.
- `theory`: 단계마다 2~3개. 개념의 이름, 원리, 식, 이 제품의 실제 치수나 부품값을 넣은 계산 결과, 그 결과가 조립이나 부품 선택에 주는 의미를 씁니다. 숫자는 데이터 파일과 원리 절의 값과 같아야 합니다.
- `more`: 관련 있는 이론 페이지와 제품 페이지의 절로 가는 링크를 하나 이상 넣습니다.
- 부품 설명(`d`)과 확인 문제의 해설(`why`)에 이미 있는 문장을 반복하지 않습니다.

## 점검하기

```sh
node tools/check-all.mjs gear-winch --shots DIR    # 고친 폴더: 두 언어의 화면과 조립 실습, 해당하는 데이터 점검
node tools/check-all.mjs                           # 전체: 배포하기 전
```

`check-all.mjs`는 사이트를 한 번만 만들어 함께 쓰고, 아래의 점검을 CPU 코어 수에 맞춰 나눠 실행합니다. 링크와 앵커는 화면 점검의 여섯 조각이 저장한 결과를 모아 마지막에 한 번 확인합니다. 실패한 점검의 내용과 출력 파일의 위치를 보여 줍니다. `--pages`는 화면만, `--data`는 나머지만 점검합니다. 하나씩 실행할 수도 있습니다.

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

전체 점검에 들어 있지 않은 것은 다음 두 가지입니다.

```sh
node tools/links.mjs <폴더 이름>    # 외부 링크가 열리는지. 참고 자료나 업체의 링크를 추가한 뒤에
node tools/shot.mjs "gear-winch/@390" "gear-winch/=>#build" --sheet sheet.png    # 고친 자리만 저장해 한 장으로 모으기
```

`shot.mjs`는 폭, 요소, 어두운 화면, 영어 화면, 누를 단추를 고를 수 있습니다. 사용법은 파일의 첫머리에 있습니다.

`check.mjs`, `check-all.mjs`, `og.mjs`, `shot.mjs`, `deploy.mjs`는 임시 폴더(기본값 `/tmp`)의 `blueprints-tmp-<PID>-*`에 사이트 사본과 Chrome 프로필을 만들고, 끝날 때 지웁니다. 강제 종료되어 남은 폴더는 다음 실행이 지웁니다. Chrome을 띄우는 실행 하나에 200MB쯤 쓰므로 `/tmp`가 메모리 디스크이거나 용량이 부족하면 `TMPDIR`로 다른 폴더를 지정합니다.

```sh
mkdir -p ~/tmp && TMPDIR=~/tmp node tools/check-all.mjs
```

- 동시에 띄우는 Chrome은 컴퓨터 전체에서 CPU 코어 수의 절반까지입니다. 자리를 표시하는 폴더는 `TMPDIR`와 관계없이 `/tmp/blueprints-chrome`입니다.
- Chrome이 120초 안에 응답하지 않으면 점검이 실패로 끝납니다. 느린 컴퓨터에서는 `CHROME_LIMIT=300`처럼 초 단위로 늘립니다.

논리 회로 제품을 추가하면 `tools/logic-check.mjs`의 `TEST`에 입력의 조합과 기대값을 확인하는 항목을 추가합니다. 회로가 있는 나머지 제품을 추가하면 `tools/circuit-check.mjs`의 `PRODUCT`에 프로그램의 핀 상수와 데이터 파일의 이름을 정한 항목을 추가합니다. 도구는 `circuit.js`의 `drawSchematic()`이 그린 SVG에서 연결을 읽고, 이름표가 없는 핀의 자리는 `SCH.pin`에서, 전원 스위치처럼 부품 안에서 이어진 두 점은 `SCH.inner`에서 읽습니다. 항목이 없으면 점검이 실패합니다. 폴더의 어느 파일에서든 `schematicKit`이나 `logicKit`으로 회로도를 그리면 항목이 필요합니다. 배선도가 없는 제품은 `board: false`로 표시하고, 회로도와 연결 정보를 비교합니다. 배선도 대신 결선 표를 쓰면 `circuit.js`에 표의 줄(`WIRES`: 출발 핀, 도착 핀, 전선 색)과 핀의 이름(`PIN_TEXT`)을 두고 `page.js`가 표를 만듭니다. 도구는 `WIRES`의 핀을 연결 정보와 비교합니다. `src/wind-turbine/`을 기준으로 삼습니다.

### 아날로그 회로의 시뮬레이션

`tools/spice-check.mjs`는 제품의 `NETS`와 `PARTS`에서 SPICE 넷리스트를 만들고 ngspice로 실행해 페이지에 쓴 값과 비교합니다. 지금은 `src/metal-detector/`의 발진부, `src/desk-fan/`의 PWM 회로, `src/organ/`의 발진부를 점검합니다. ngspice는 이 점검에만 필요하고 사이트를 만들고 배포할 때는 쓰지 않습니다.

```sh
sudo apt install ngspice                        # 다른 곳에 있으면 NGSPICE=경로
node tools/spice-check.mjs --write              # 넷리스트와 결과를 제품 폴더에 다시 저장
```

- `<폴더>/<폴더>.cir`과 `<폴더>/spice.json`은 도구가 만드는 파일입니다. 고치지 말고, 회로나 부품값을 바꾸면 `--write`로 다시 만듭니다. 저장한 파일이 지금의 회로와 다르면 점검이 실패합니다.
- 제품을 추가할 때는 `PRODUCT`에 부품 모델, 조건, 합격 기준을 넣습니다. 합격 기준은 페이지에 쓴 값과 데이터시트의 한계에서 정합니다.
- 제조사의 SPICE 모델은 재배포를 제한하는 경우가 많습니다. 데이터시트의 값에 맞춘 모델을 만들고, 모델이 데이터시트와 맞는지도 점검에 넣습니다. NE555처럼 여러 제품이 쓰는 모델은 `MODEL`에 두고 제품의 `model`에 이름을 씁니다.
- 시뮬레이션은 GND 대신 3.3V에 연결한 커패시터처럼 동작이 같은 배선 오류를 찾지 못합니다. 연결은 `circuit-check.mjs`로 확인합니다.

## 배포하기

`main` 브랜치에 push하면 GitHub Actions(`.github/workflows/deploy.yml`)가 사이트를 만들어 GitHub Pages로 배포합니다. 배포하기 전에 `node tools/check-all.mjs --data`로 번역, 회로, 논리, 인쇄 기판, 하우징, DXF를 점검하고, 실패하면 배포하지 않습니다. 화면 점검과 ngspice 시뮬레이션은 여기에 들어 있지 않으므로 push하기 전에 전체 점검을 실행합니다.

```sh
node tools/check-all.mjs && node tools/deploy.mjs
```

`deploy.mjs`는 커밋을 `origin/main`에 올리고, 배포가 끝나기를 기다린 뒤, 바뀐 폴더의 파일을 사이트에서 받아 직접 만든 것과 비교합니다. `gh` 로그인이 필요합니다.

## Claude Code로 작업하기

`AGENTS.md`의 "반복 작업" 표에 요청별로 쓰는 skill, subagent, 도구가 있습니다. 이슈마다 `issue-N` 브랜치와 worktree를 하나씩 씁니다.

## 공용 코드

### 복사 단추

글을 복사하는 단추는 `src/assets/diagram.js`의 `copyText(단추, 글)`을 씁니다. 브라우저가 클립보드 API를 허용하지 않으면 다른 방법으로 복사하고, 결과를 단추에 1.8초 동안 표시합니다. 복사할 글은 `L1:`처럼 영문자와 콜론으로 시작하지 않게 합니다. iOS가 주소로 처리해 글 전체를 퍼센트 인코딩합니다. `tools/check.mjs`가 `id`가 `copy`나 `cc`인 단추와 `data-a="copy"`인 단추를 눌러 확인하므로, 다른 `id`를 쓰는 복사 단추에는 `data-a="copy"`를 넣습니다. 프로그램이 있는 제품은 `index.html`에 `<button id="cc">`와 `<code id="src">`만 두면 단추가 작동합니다.

### 공통 기초

공통 기초의 실험은 `src/assets/theory.js`를 `diagram.js` 다음에 불러옵니다.

| 이름 | 역할 |
|---|---|
| `R(id)` | 범위 입력의 값을 읽고 이름표에 현재 값과 단위를 표시 |
| `bind('id id', f)` | 입력이 바뀔 때마다 `f`를 실행하고, 처음에 한 번 실행 |
| `pickOne(id, f)` | 여러 단추 가운데 하나를 선택. `f`는 `data-v`를 문자열로 받음 |
| `pa`, `line`, `forceArrow`, `flowArrow` | 경로, 곡선, 화살표 |
| `svgKit({digits, size, halo, line})` | 글자 `tx`, 사각형 `re`, 원 `ci`. 좌표의 자릿수, 글자 크기, 글자 둘레의 배경색, 테두리 색을 분야마다 지정 |

`R`은 음수를 빼기 기호(`−`)로 표시하고 숫자를 돌려줍니다. 돌려받은 숫자나 계산 결과를 문구에 넣을 때 음수가 될 수 있으면 `String(v).replace('-','−')`로 바꿉니다.

공통 기초(`src/basics/`)의 `tx`는 표시하는 내용이 달라 그 파일에 따로 있습니다.

### 기계 제품

기계 제품의 공용 코드는 다음과 같습니다.

| 파일 | 역할 |
|---|---|
| `src/assets/mech3d.js` | 기어·축·볼트 모형, 분해와 작동을 보여 주는 3D 뷰어, 단계 그림, STL 내려받기 |
| `src/assets/mechdraw.js` | 치수가 있는 부품 도면과 조립도, 1:1 PDF, 레이저 절단용 DXF |
| `src/assets/mechpractice.js` | 3D 조립 실습 |

판재 부품은 도면에서 절단할 외형선만 `cut`으로 그립니다. 도면에 같은 선이 그려지고, `drawSheets`가 만드는 카드에 DXF 단추와 수량이 나타납니다.

```js
const s=sheet({w:120,h:80,x:-10,y:-10,k:3});
s.cut('PF',1,c=>c.rect(0,0,100,50,6).circle(20,25,3)).cut('PB',1,c=>c.rect(0,0,100,50,6),false).cross(20,25,6).dimH(0,100,60,50);
drawSheets($('sheets'),[{ref:'PF',name:'앞판과 뒤판',mat:'합판 6mm',q:1,s,print:1}]);
```

- `cut(부품 기호, 수량, 그리기, false)`: 그리기에는 `rect`, `circle`, `poly`만 씁니다. 마지막의 `false`는 도면에 그리지 않고 DXF에만 넣을 때 씁니다. 한 도면에 `cut`을 여러 번 쓰면 겹치지 않게 배치합니다. 이미 배치한 전개도는 `cut` 한 번에 모두 그리고 수량을 0으로 써서 위치를 유지합니다.
- 부품 기호와 수량은 DXF의 `NOTES` 레이어에 들어가므로 영문으로 씁니다. 다른 윤곽 안에 있는 윤곽은 `HOLES`, 나머지는 `OUTLINE` 레이어에 들어갑니다.
- 접시머리 자리, 막힌 구멍, 표시선처럼 절단하지 않는 것은 `cut` 밖에 그리고 카드의 `note`에 설명합니다.
- `src/assets/blueprints.js`의 `make`에는 `send: "cut"`을 쓰고 `node tools/dxf.mjs <폴더 이름>`으로 검사합니다.

### 전자 제품

논리 회로 제품은 `src/assets/logic.js`를 함께 씁니다. 연결 정보(`NETS`)로 돌리는 논리 시뮬레이션, 게이트 기호 회로도, 63열 브레드보드용 상자가 들어 있습니다.

전자 제품의 하우징은 다음 파일로 만듭니다. 치수는 제품 폴더의 `housing.js` 한곳에 있고 3D 미리보기, STL, DXF, 도면, 주문 사양서가 모두 그 값에서 나옵니다. 치수를 바꾸면 `node tools/housing.mjs <폴더 이름>`으로 STL의 오류와 부품 간섭을 검사합니다.

| 파일 | 역할 |
|---|---|
| `src/assets/housing.js` | 기준 모듈의 치수, 배치 도구, STL·DXF·도면 생성, 제품 페이지의 하우징 화면 |
| `src/assets/vendor/manifold/` | 입체의 합집합과 차집합을 계산하는 [Manifold](https://github.com/elalish/manifold) 4.0.0(Apache-2.0). 하우징 절이 화면에 가까워질 때 읽습니다. |
| `src/housing/` | 제작 방법, 업체, 견적, 검사 안내 |

`node tools/housing.mjs`는 브라우저 없이 `housing.js`의 데이터로 STL과 DXF를 만들어 검사합니다. STL의 열린 모서리와 부피, DXF의 구멍 위치, 부품과 배선 공간의 간섭, 설계 조건(`B.rule`)을 확인하고, 치수를 하나씩 최솟값과 최댓값으로 바꿔 같은 검사를 반복합니다. `--out DIR`을 붙이면 검사한 파일을 저장합니다.

### 하우징을 고르는 제품

한 제품에 하우징이 둘 이상이면 `housing.js`에서 `HOUSING` 대신 모든 하우징을 배열 `HOUSINGS`에 넣습니다. 예는 `src/game-console/`에 있습니다.

```js
const HOUSINGS=[HOUSING,HOUSING_SLIM]; // {id:'game-console',case:'wide',…}, {id:'game-console-slim',case:'slim',…}
```

- `case`는 화면에서 하우징을 구분하는 영문 이름, `id`는 내려받는 파일의 이름이자 저장 키입니다. 둘 다 제품 안에서 겹치지 않아야 합니다. 첫 항목이 처음에 보이는 하우징입니다. `tools/og.mjs`가 폴더 이름의 키로 진행 상태를 저장하므로 첫 항목의 `id`는 폴더 이름과 같게 씁니다.
- 제품 페이지: 고르는 단추에 `data-pickcase="slim"`과 `aria-pressed`를, 그 하우징에서만 보이는 부분에 `data-case="slim"`을 붙입니다. 하우징마다 `housingPage(spec, 요소)`를 부릅니다.
- 조립 실습: `practice.html?case=slim`으로 고르고, 고르는 링크에 `data-pickcase`와 `aria-current`를 붙입니다. 진행 상태는 `assembly-<id>`에 따로 저장합니다. 단계 해설은 `lessons.js`의 `LESSONS_BY={wide:[…],slim:[…]}`에 하우징마다 둡니다.
- `tools/housing.mjs`는 `HOUSINGS`의 모든 하우징을 같은 항목으로 검사합니다. `tools/check.mjs`는 하우징마다 넘침, 스크립트 오류, 영어 화면의 글자 겹침을 확인하고 조립 실습을 완주합니다. 처음에 보이지 않는 하우징의 화면은 `<폴더>-<case>-…png`로 저장합니다.
