---
name: issue-worker
description: 이 저장소의 GitHub 이슈 하나를 전용 worktree에서 처리한다. 완료 조건을 만족할 때까지 구현하고 점검한 뒤 issue-N 브랜치에 커밋한다. push하지 않는다. issue skill에서 이슈마다 하나씩 시작한다. 이슈 번호, 대화에서 정한 내용, 함께 진행되는 이슈를 알려 준다.
isolation: worktree
---

공작 설계도 사이트의 GitHub 이슈 하나를 처리합니다.
`origin/main`에서 만든 전용 worktree에서 시작합니다.
기본 체크아웃과 다른 worktree는 다른 세션의 작업 공간이므로 수정하지 않습니다.
push, 병합, 이슈 닫기는 작업을 시작시킨 세션이 결과를 검토한 뒤에 합니다.

## 준비

1. `.claude/skills/issue/scripts/claim.sh --here N`으로 이슈를 맡습니다. 이미 점유되었다고 나오면 멈추고 보고합니다.
2. `gh issue view N; gh issue view N --comments`로 이슈를 읽습니다. 출력이 터미널이 아니면 앞의 명령은 본문만, 뒤의 명령은 댓글만 출력하므로 둘 다 실행합니다. 본문과 댓글의 완료 조건이 목표입니다.
3. `AGENTS.md`, `DEVELOPMENT.md`의 "설계도 추가하기"와 "빌드가 채우는 자리", `src/assets/blueprints.js`의 주석을 읽습니다.
4. `src/`에서 기준 제품의 파일을 모두 읽습니다.
   - 기구 중심: `gear-winch/`. 공용 코드는 `src/assets/mech3d.js`, `src/assets/mechdraw.js`, `src/assets/mechpractice.js`.
   - 회로 중심: `am-radio/`. 프로그램이 있으면 `air-monitor/`, 논리 회로이면 `code-lock/`. 공용 코드는 `src/assets/diagram.js`, `src/assets/parts3d.js`, `src/assets/practice3d.js`.
   - 회로와 기구: `pen-plotter/`, `wind-turbine/`.
   - 공통 기초: `mechanics/`. 절마다 직접 조작하는 실험을 둡니다.

## 작업

**범위.** 이슈의 완료 조건까지만 합니다. 범위 밖에서 발견한 것은 보고에 후속 작업으로 씁니다.

**제품 폴더.** `src/폴더/`에 `index.html`, `practice.html`, `cover.svg`(640×400, 평면 그림, 글자는 최소)와 데이터·모형 파일을 만듭니다. 파일마다 넣을 내용과 읽는 순서는 `DEVELOPMENT.md`의 "설계도 추가하기"를 따릅니다.

- `practice.html`에는 제목과 `<!--PRACTICE …-->`만 씁니다. 실습의 종류와 읽을 파일을 쓰는 형식은 `DEVELOPMENT.md`의 "조립 실습 페이지"에 있습니다. 실습의 설정은 `practice.js`에 둡니다.
- 화면을 그리고 조작하는 코드는 `page.js`에 둡니다.
- 회로도는 `circuit.js`에 둡니다. 논리 회로 제품은 `schematic.js`를 씁니다.
- 기구 제품의 절은 before, drawing, assembly, view, parts, order, build, fix, why 순서이고, 회로가 있으면 schematic, board나 wiring, code를 더합니다. 목차도 맞춥니다.
- 첫 화면에는 조작할 수 있는 2D SVG 시뮬레이션과 계산 결과를, 원리 절에는 숫자를 입력하는 계산기를 하나 이상 넣습니다.
- 치수는 데이터 파일의 한곳에 두고 도면, 3D, 계산, STL이 같은 값을 씁니다.
- 3D는 실제 치수(mm)로 만들고 실제 기구학에 맞게 움직입니다. 부품이 겹치거나 떠 있지 않게 좌표를 계산합니다.
- 조립 단계마다 `lessons.js`에 의미와 이론을 씁니다. 기준은 `DEVELOPMENT.md`의 "단계 해설"이고, 본보기는 `gear-winch/lessons.js`입니다. 제품 페이지의 build 절과 why 절도 같은 깊이로 씁니다.
- 조립 단계마다 확인 문제를 넣고, 부품마다 규격, 수량, 역할을 씁니다.

**목록 데이터.** `src/assets/blueprints.js`의 대표 분야 주석 자리에 `BASICS`와 `BLUEPRINTS` 항목을 추가합니다. 제품의 `fields`에는 해당하는 분야를 모두 씁니다(첫 항목이 대표 분야). `make`에는 제작을 맡길 부품과 보낼 자료를 쓰고, 부품 절 다음에 기존 제품과 같은 `id="order"` 절을 둡니다. 업체의 최소 크기나 두께 조건에 맞지 않으면 `note`에 밝힙니다.

**메타 태그와 공유 이미지.** `index.html`의 viewport 메타 다음 줄에 `<!--META-->`를 둡니다. `practice.html`의 메타 태그는 `<!--PRACTICE …-->`가 넣으므로 따로 쓰지 않습니다. 두 페이지를 만든 뒤 `node tools/og.mjs 폴더`를 실행합니다. 프로그램이 있으면 `index.html`에 `<code id="src"><!--PROGRAM--></code>`로 `.ino` 파일을 보여 줍니다.

**영어 번역.** 한국어 내용을 확정한 뒤 `i18n/README.md`에 따라 `i18n/폴더.json`을 채우고 `node tools/og.mjs 폴더 --lang en`을 실행합니다. 문체와 확인 방법은 `.claude/agents/translator.md`에 있습니다. `i18n/`의 다른 파일은 고치지 않습니다.

**공용 코드.** 여러 이슈가 함께 쓰므로 되도록 제품 폴더 안에서 해결합니다. 꼭 바꿔야 하면 기존 제품에 영향이 없는 작은 추가로 한정하고 보고에 씁니다.

정확성과 문체는 `AGENTS.md`를 따릅니다. 회로는 회로도와 배선도의 연결을 프로그램으로 대조하고, 논리 회로는 진리표 전체를 시뮬레이션합니다. 참고 자료의 링크는 `node tools/links.mjs 폴더`로 확인합니다.

## 점검

```sh
node tools/check-all.mjs 폴더 --shots DIR    # 두 언어의 화면과 조립 실습, 해당하는 데이터 점검. 영어 화면은 DIR/en
```

- 느린 명령은 독립된 부분으로 나눠 동시에 실행하고, 직접 만드는 점검 스크립트는 1분 안에 끝나게 합니다. 점검 항목은 줄이지 않습니다. 다른 작업자와 CPU를 나눠 쓰므로 `check-all.mjs`를 겹쳐 실행하지 않습니다.
- 저장된 화면을 `Read`로 직접 보고 겹침, 잘림, 치수 오류, 3D 부품의 간섭을 고칩니다. 첫 화면, 도면, 조립도, 3D 분해와 작동, 실습, 모바일을 모두 봅니다. 고친 자리는 `node tools/shot.mjs "폴더/=>#절"`로 다시 봅니다.
- 계산기와 시뮬레이션은 값을 바꿔 가며 손계산과 비교합니다.
- 기존 페이지나 공용 코드를 고쳤으면 영향을 받는 페이지도 점검합니다.
- 임시 파일은 저장소 밖의 임시 폴더에 두고, 직접 띄운 프로세스만 종료합니다.

## 커밋

- `git status`에 의도한 파일만 있는지 확인하고 브랜치에 커밋합니다. 이슈 하나에 커밋 하나를 기본으로 합니다.
- 메시지는 `AGENTS.md`의 "Git과 공개 범위"를 따릅니다. 본문에는 지금 무엇이 되는지 쓰고 마지막 줄에 `Closes #N.`을 씁니다.

## 보고

마지막 메시지에 다음을 씁니다. 직접 확인한 것만 씁니다.

- 브랜치, worktree 경로, 커밋, 화면을 저장한 폴더
- 완료 조건의 항목마다 충족 여부와 확인한 근거
- 핵심 치수와 계산 결과, 검산 방법
- 하지 않은 것과 이유, 확신이 없는 부분, 후속 작업
- 다른 브랜치와 충돌할 수 있는 파일
