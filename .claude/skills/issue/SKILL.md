---
name: issue
description: 이 저장소의 GitHub 이슈를 처음부터 끝까지 처리한다. 다른 세션이 맡지 않은 이슈를 찾고, 이슈마다 브랜치와 worktree를 만들어 점유하고, 완료 조건을 만족할 때까지 작업하고, main에 반영한 뒤 결과를 남기고 닫는다. "이슈들을 처리해줘", "남은 이슈를 해결해줘", "#3 진행해줘"처럼 이슈 작업을 요청받았을 때, 이슈의 URL을 받았을 때, 열린 이슈가 설명하는 작업을 시작하기 전에 사용한다.
argument-hint: "[번호 ...]"
---

# 이슈 처리

여러 세션이 이 저장소에서 동시에 작업할 수 있습니다.
같은 체크아웃을 쓰면 미커밋 변경이 섞이므로, 이슈마다 `issue-N` 브랜치와 전용 worktree를 만듭니다.
이 브랜치가 점유 표시이며, 같은 번호를 요청한 두 번째 세션은 거절됩니다.

아래 스크립트는 기본 체크아웃과 worktree 어디에서나 실행할 수 있습니다.

## 1. 열린 이슈와 점유 상태 확인

```sh
.claude/skills/issue/scripts/open.sh
```

이슈마다 `free`, `taken`, `blocked by`를 표시하고, "Other work under way"에 점유 표시가 없는 worktree와 기본 체크아웃의 미커밋 파일을 보여 줍니다.
이슈가 다루는 폴더를 다른 세션이 수정하고 있으면 점유된 이슈로 취급합니다.
`ListAgents`가 있으면 같은 컴퓨터의 다른 세션도 확인합니다.

## 2. 이슈 선택과 읽기

번호를 받았으면 그 이슈를, 받지 않았으면 `free`인 이슈를 모두 처리합니다.
버그, 다른 이슈가 기다리는 이슈, 작은 이슈 순서로 처리합니다.
`gh issue view N --comments`로 본문과 댓글을 모두 읽습니다. 댓글에는 등록 뒤의 결정이 있습니다.

본문에 후보만 있고 선택이 없으면 다음 기준으로 정하고, 선택과 이유를 이슈에 댓글로 남깁니다.

- 난이도가 낮고 재료를 구하기 쉬운 제품
- 이슈의 시뮬레이션 아이디어를 첫 화면에 그대로 쓸 수 있는 제품
- 기존 제품과 이론이 연결되는 제품

비용이 들거나, 되돌리기 어렵거나, 안전에 영향을 주는 선택은 사용자에게 묻고 나머지 이슈를 먼저 진행합니다.

## 3. 공용 변경을 먼저 반영

여러 이슈가 같은 공용 코드(`assets/`, `tools/`, 첫 페이지의 구조)를 바꿔야 하면, 그 변경을 먼저 main에 반영합니다.
그래야 작업자들이 같은 기반에서 시작하고 충돌이 목록 데이터에만 남습니다.

## 4. 이슈가 하나일 때: 이 세션에서 처리

```sh
.claude/skills/issue/scripts/claim.sh N
```

`origin/main`에서 `.claude/worktrees/issue-N`을 만들고 경로를 출력합니다.
`EnterWorktree`에 `path`를 주거나 `cd`로 들어가 `.claude/agents/issue-worker.md`의 "작업"부터 "커밋"까지 따릅니다.

## 5. 이슈가 여러 개일 때: 이슈마다 작업자 하나

이슈마다 `issue-worker` agent를 하나씩, 한 메시지에서 함께 시작합니다.
`issue-worker`가 agent 목록에 없으면 `general-purpose`를 `isolation: worktree`로 시작하고 `.claude/agents/issue-worker.md`를 따르게 합니다.

- **개수:** CPU 코어 수(`nproc`)의 절반까지. 3D 점검이 CPU로 그림을 그리기 때문입니다.
- **같은 파일을 고치는 이슈**는 한 작업자가 이어서 처리하거나, 앞의 이슈가 반영된 뒤 시작합니다.
- **지시문**에는 이슈 번호, 대화에서 정한 내용, 함께 진행되는 이슈와 그 이슈가 고치는 파일만 씁니다. 절차와 기준은 agent 정의에 있습니다.

작업자가 진행하는 동안 같은 일을 중복해서 하지 않습니다.
보고를 받으면 그대로 믿지 말고 변경 내용과 화면을 직접 확인합니다.

```sh
git diff origin/main...issue-N --stat
git diff origin/main...issue-N
```

- 완료 조건의 항목마다 변경 내용과 보고의 근거를 대조합니다.
- 저장된 화면에서 첫 화면, 도면, 조립도, 3D, 모바일을 봅니다.
- 핵심 계산을 한 번 따로 검산합니다.
- 빠진 것이 있으면 `SendMessage`로 같은 작업자에게 돌려보냅니다.

## 6. 반영: 한 브랜치씩

이슈의 worktree에서 실행합니다.

```sh
git fetch origin && git rebase origin/main
for k in 1 2 3 4 5 6; do node tools/check.mjs --part $k/6 & done; wait    # 조각마다 결과를 확인한다
git push origin HEAD:main
```

- `assets/blueprints.js`와 `index.html`의 noscript 목록에서 난 충돌은 두 항목을 모두 남깁니다.
- `node tools/i18n.mjs check`로 빠진 번역이 없는지 확인합니다. 영어 화면의 전체 점검은 `--lang en`을 붙입니다.
- push가 거절되면 다시 fetch, rebase, 점검한 뒤 push합니다. 강제 push는 하지 않습니다.
- `main`에 push하면 GitHub Actions가 배포합니다. `gh run watch`로 끝나기를 기다린 뒤 https://blueprints.benelog.net/ko/ 와 /en/ 에서 새 페이지가 열리는지 확인합니다.

## 7. 이슈 닫기와 점유 해제

```sh
gh issue comment N --body-file FILE           # "<커밋 URL>에서 완료했습니다." 로 시작
gh issue close N                              # 커밋의 "Closes #N."으로 이미 닫혔으면 생략
.claude/skills/issue/scripts/release.sh N     # worktree 바깥에서 실행
```

댓글에는 완료 조건마다 결과와 확인 방법, 하지 않은 것과 그 이유를 씁니다.
본문의 체크 목록은 실제로 끝낸 항목만 표시합니다.
일부만 끝난 이슈는 열어 두고 "일부 완료"로 시작하는 댓글을 남깁니다.

`release.sh`는 `origin/main`에 없는 커밋이나 미커밋 파일이 있으면 거절합니다.
기본 체크아웃이 뒤처졌고 미커밋 파일이 없으면 `git merge --ff-only origin/main`으로 맞춥니다.

## 8. 보고

이슈마다 커밋, 완료 조건의 충족 여부와 확인 방법, 하지 않은 것과 이유를 알립니다.
후속 작업은 목록으로 제시하고, 사용자가 요청하면 `.claude/skills/file-issues/SKILL.md`에 따라 등록합니다.

## 끝내지 못한 이슈

끝난 부분까지 브랜치에 커밋하고, 이슈에 끝난 것과 남은 것을 댓글로 남기고, 점유를 유지한 채 사용자에게 알립니다.
`release.sh --abandon N`은 커밋을 버리므로 사용자의 승인이 필요합니다.
