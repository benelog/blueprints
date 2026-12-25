# 전자공작 설계도

전자상가에서 부품을 사서 직접 만드는 전자제품 모음입니다. 제품마다 회로도, 배선도, 부품 설명, 조립 순서, 3D 조립 모습, 동작 원리를 한 페이지에 담았습니다.

https://benelog.github.io/electronics-blueprints/

- 설계도: AM 라디오, 무전기, CO₂·온습도 측정기, 전자 오르간, 탁상 선풍기, 블루투스 스피커, 금속 탐지기
- 교과서: 모든 설계도에 공통으로 쓰이는 전자회로의 기초
- 3D 조립 게임: 브레드보드에 부품을 순서대로 꽂아 보는 연습

## 로컬에서 보기

빌드 과정이 없는 정적 사이트입니다.

```sh
python3 -m http.server 8000
```

## 설계도 추가하기

1. 제품 폴더를 만들고 `index.html`, `game.html`, `cover.svg`를 넣습니다.
2. `assets/blueprints.js`에 항목을 추가합니다. 첫 페이지 목록, 상단의 설계도 메뉴, 이전/다음 링크에 함께 나타납니다.
3. 페이지 끝에서 `assets/blueprints.js`와 `assets/nav.js`를 차례로 불러옵니다.

`main` 브랜치에 push하면 GitHub Pages로 배포됩니다.
