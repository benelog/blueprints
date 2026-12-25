# 전자·기계 공작 설계도

회로와 기구를 직접 만들며 배우는 설계도 모음입니다. 제품마다 도면, 부품 설명, 조립 순서, 3D 조립 모습, 동작 원리를 한 페이지에 담았습니다.

https://benelog.github.io/maker-blueprints/

- 설계도: 전자, 기계, 전자+기계 제품. 전체 목록은 사이트의 첫 페이지와 `assets/blueprints.js`에 있습니다.
- 공통 기초: 전자 기초(`basics/`)와 기계 기초(`mechanics/`)
- 설계 방법: 요구 사양부터 검증까지 새 기기를 설계하는 절차, 계산기, 예제(`design/`)
- 3D 조립 게임: 부품을 순서대로 끼우는 연습

## 로컬에서 보기

빌드 과정이 없는 정적 사이트입니다.

```sh
python3 -m http.server 8000
```

## 설계도 추가하기

1. 제품 폴더를 만들고 `index.html`, `game.html`, `cover.svg`(640×400)를 넣습니다. 전자 제품은 `am-radio/`, 기계 제품은 `gear-winch/`를 기준으로 삼습니다.
2. `assets/blueprints.js`에 항목을 추가합니다. 첫 페이지 목록, 상단의 설계도 메뉴, 이전/다음 링크에 함께 나타납니다.
3. `<head>`의 `og:` 태그를 제품에 맞게 바꾸고, `node tools/og.mjs <폴더 이름>`으로 공유 미리보기 이미지를 만듭니다. 제품은 계속 늘어나므로 제품 개수는 넣지 않습니다.
4. 페이지 끝에서 `assets/blueprints.js`와 `assets/nav.js`를 차례로 불러옵니다.

기계 제품의 공용 코드는 다음과 같습니다.

| 파일 | 역할 |
|---|---|
| `assets/mech3d.js` | 기어·축·볼트 모형, 분해와 작동을 보여 주는 3D 뷰어, 단계 그림, STL 내려받기 |
| `assets/mechdraw.js` | 치수가 있는 부품 도면과 조립도, 1:1 인쇄 |
| `assets/mechgame.js` | 3D 조립 게임 |

`main` 브랜치에 push하면 GitHub Pages로 배포됩니다.
