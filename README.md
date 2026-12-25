# 공작 설계도

직접 만들며 원리를 배우는 설계도 모음입니다. 제품마다 도면, 부품 설명, 조립 순서, 3D 조립 모습, 동작 원리를 한 페이지에 담았습니다.

https://benelog.github.io/maker-blueprints/

- 설계도와 공통 기초: 분야마다 이론 페이지와 제품이 있습니다. 전체 목록은 사이트의 첫 페이지와 `assets/blueprints.js`에 있습니다.
- 설계 방법: 요구 사양부터 검증까지 새 기기를 설계하는 절차, 계산기, 예제(`design/`)
- 3D 조립 게임: 부품을 순서대로 끼우는 연습

## 로컬에서 보기

빌드 과정이 없는 정적 사이트입니다.

```sh
python3 -m http.server 8000
```

## 설계도 추가하기

1. 제품 폴더를 만들고 `index.html`, `game.html`, `cover.svg`(640×400)를 넣습니다. 전자 제품은 `am-radio/`, 기계 제품은 `gear-winch/`를 기준으로 삼습니다.
2. `assets/blueprints.js`의 대표 분야 자리에 항목을 추가합니다. 첫 페이지 목록, 상단 메뉴, 이전/다음 링크에 함께 나타납니다. 분야(`fields`)는 해시태그처럼 여러 개를 쓸 수 있고 첫 항목이 대표 분야입니다. `index.html`의 noscript 목록에는 붙인 분야마다 링크를 추가합니다.
   제작을 맡길 부품은 `make`에 쓰고, 페이지에는 부품 절 다음에 `id="order"` 절을 둡니다. 업체 목록과 확인한 날짜는 `assets/order.js`에 있습니다.
3. `<head>`에 `<!--META-->`를 두고 `node tools/meta.mjs <폴더 이름>`으로 설명과 OG 태그를, `node tools/og.mjs <폴더 이름>`으로 공유 미리보기 이미지를 만듭니다. 제품은 계속 늘어나므로 제품 개수는 넣지 않습니다.
4. 페이지 끝에서 `assets/blueprints.js`, `assets/order.js`, `assets/nav.js`를 차례로 불러옵니다.

## 점검하기

```sh
node tools/check.mjs <폴더 이름>    # 화면 저장, 3D, 조립 게임까지 자세히
node tools/check.mjs --part 1/6     # 전체 페이지를 나눠서: 링크, 넘침, 스크립트 오류
node tools/logic-check.mjs          # 논리 회로 제품: 회로도와 배선도 대조, 진리표와 누르는 순서 전체 시뮬레이션
node tools/housing.mjs              # 하우징의 STL, DXF, 부품 간섭
```

## 이슈로 작업하기

Claude Code에서는 `/issue`로 열린 이슈를 처리하고 `/file-issues`로 후속 작업을 등록합니다. 이슈마다 `issue-N` 브랜치와 worktree를 하나씩 쓰며, 작업 기준은 `.claude/agents/issue-worker.md`에 있습니다.

## 공용 코드

기계 제품의 공용 코드는 다음과 같습니다.

| 파일 | 역할 |
|---|---|
| `assets/mech3d.js` | 기어·축·볼트 모형, 분해와 작동을 보여 주는 3D 뷰어, 단계 그림, STL 내려받기 |
| `assets/mechdraw.js` | 치수가 있는 부품 도면과 조립도, 1:1 PDF |
| `assets/mechgame.js` | 3D 조립 게임 |

논리 회로 제품은 `assets/logic.js`를 함께 씁니다. 연결 정보(`NETS`)로 돌리는 논리 시뮬레이션, 게이트 기호 회로도, 63열 브레드보드용 상자가 들어 있습니다.

전자 제품의 하우징은 다음 파일로 만듭니다. 치수는 제품 폴더의 `housing.js` 한곳에 있고 3D 미리보기, STL, DXF, 도면, 주문 사양서가 모두 그 값에서 나옵니다. 치수를 바꾸면 `node tools/housing.mjs <폴더 이름>`으로 STL의 오류와 부품 간섭을 검사합니다.

| 파일 | 역할 |
|---|---|
| `assets/housing.js` | 기준 모듈의 치수, 배치 도구, STL·DXF·도면 생성, 제품 페이지의 하우징 화면 |
| `assets/vendor/manifold/` | 입체의 합집합과 차집합을 계산하는 [Manifold](https://github.com/elalish/manifold) 4.0.0(Apache-2.0). 하우징 절이 화면에 가까워질 때 읽습니다. |
| `housing/` | 제작 방법, 업체, 견적, 검사 안내 |

`main` 브랜치에 push하면 GitHub Pages로 배포됩니다.
