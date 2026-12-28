---
name: deploy
description: 공작 설계도 사이트의 변경을 점검하고 main에 push해 배포한 뒤, 사이트에 반영되었는지 확인한다. "배포해줘", "push까지 해줘", "점검 통과하면 커밋하고 배포해줘", "main에 반영해줘", "배포됐는지 확인해줘"처럼 변경을 사이트에 올리거나 배포 상태를 확인하는 요청에 사용한다. 이슈 작업을 main에 반영하는 단계에서도 사용한다.
---

# 점검과 배포

`main`에 push하면 GitHub Actions가 바로 배포합니다. 그래서 전체 점검을 통과한 커밋만 올립니다.

## 1. 커밋 준비

- `git status`에 의도한 파일만 있는지 봅니다. 다른 세션의 변경이 섞였으면 그 파일을 빼고 커밋합니다.
- `git fetch origin && git rebase origin/main`으로 맞춥니다. `src/assets/blueprints.js`에서 난 충돌은 두 항목을 모두 남깁니다.
- 커밋 메시지는 `AGENTS.md`의 "Git과 공개 범위"를 따릅니다.

## 2. 전체 점검

```sh
node tools/check-all.mjs
```

- 코어 8개인 컴퓨터에서 약 5분 걸립니다. 다른 프로그램이 CPU를 쓰면 더 걸립니다. 배경에서 실행하고, 끝났다는 알림을 기다립니다.
- 실패하면 원인을 고치고 다시 실행합니다. 다른 점검과 겹쳐 시간을 넘긴 실패(`Chrome이 120초 안에 응답하지 않음`)는 그 점검만 다시 실행해 확인합니다.
- "건너뜀"이 있으면 보고에 씁니다.
- 점검한 뒤에 커밋이 바뀌었으면(rebase로 다른 변경이 들어온 경우 포함) 다시 점검합니다. 문서와 `.claude/`만 바뀌었으면 생략합니다.
- 외부 링크를 추가했으면 `node tools/links.mjs <폴더>`도 실행합니다.

## 3. push와 배포 확인

```sh
node tools/deploy.mjs
```

push, 배포 완료 대기, 사이트의 파일과 직접 만든 파일의 비교를 차례로 합니다. worktree의 `issue-N` 브랜치에서도 같은 명령을 씁니다.

- "origin/main에 이 브랜치에 없는 커밋이 있음": 1번부터 다시 합니다. 강제 push는 하지 않습니다.
- "배포 실패": `gh run view <번호> --log-failed`로 원인을 봅니다. 일시적인 오류이면 `gh run rerun <번호> --failed` 뒤에 `node tools/deploy.mjs --verify`로 확인합니다.
- "사이트의 파일이 다름": 뒤이은 push가 있었는지 `gh run list --limit 3`으로 확인합니다.

모양이 바뀐 화면은 배포한 주소에서도 봅니다. Safari나 휴대전화에서 다르게 보일 수 있는 변경(SVG, CSS의 새 기능, 끌기와 누르기, 인쇄)은 `phone-check` skill로 확인할 것을 제안합니다.

## 4. 마무리

- worktree에서 올렸고 기본 체크아웃에 미커밋 파일이 없으면 기본 체크아웃에서 `git merge --ff-only origin/main`을 합니다.
- 커밋, 점검 결과, 확인한 주소, 하지 않은 것을 보고합니다.
