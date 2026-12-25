#!/usr/bin/env bash
# 이슈를 맡는다: issue-N 브랜치(여러 개면 issue-N-M)와 전용 worktree를 만든다.
# 브랜치가 곧 점유 표시다. 다른 세션이 같은 번호를 요청하면 거절되고, open.sh에는 taken으로 나온다.
#
#   claim.sh NUMBER...           origin/main에서 새 worktree(.claude/worktrees/issue-N)를 만든다
#   claim.sh --here NUMBER...    지금 있는 worktree의 브랜치 이름을 바꾼다. worktree를 받아 시작한 subagent가 쓴다
set -euo pipefail

here=false
numbers=()
while [ $# -gt 0 ]; do
    case "$1" in
        --here) here=true ;;
        ''|*[!0-9]*) echo "usage: claim.sh [--here] NUMBER..." >&2; exit 2 ;;
        *) numbers+=("$1") ;;
    esac
    shift
done
[ ${#numbers[@]} -gt 0 ] || { echo "usage: claim.sh [--here] NUMBER..." >&2; exit 2; }

main=$(git worktree list --porcelain | sed -n '1s/^worktree //p')
top=$(git rev-parse --show-toplevel)
branch="issue-$(printf '%s\n' "${numbers[@]}" | sort -nu | paste -sd- -)"
current=$(git -C "$top" branch --show-current)

# A number is taken if any issue-* branch names it, except the branch this call would keep.
for other in $(git for-each-ref --format='%(refname:short)' 'refs/heads/issue-*'); do
    if $here && [ "$other" = "$current" ]; then
        continue
    fi
    for number in "${numbers[@]}"; do
        case "-${other#issue-}-" in
            *"-$number-"*)
                where=$(git worktree list --porcelain | awk -v b="refs/heads/$other" '
                    /^worktree /{p=substr($0,10)} $1=="branch" && $2==b {print p}')
                echo "#$number is taken: branch $other${where:+ at $where}" >&2
                exit 1 ;;
        esac
    done
done

git fetch -q origin

if $here; then
    [ "$top" != "$main" ] || { echo "--here is for a worktree, and this is the main checkout" >&2; exit 1; }
    [ -n "$current" ] || { echo "this worktree is on no branch" >&2; exit 1; }
    [ "$current" = "$branch" ] || git -C "$top" branch -m "$branch"
    tree=$top
else
    tree="$main/.claude/worktrees/$branch"
    git worktree add -q -b "$branch" "$tree" origin/main
fi

echo "branch    $branch"
echo "worktree  $tree"
echo "base      $(git -C "$tree" merge-base HEAD origin/main | cut -c1-7) (origin/main is $(git rev-parse --short origin/main))"
