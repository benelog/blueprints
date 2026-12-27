# 공작 설계도

직접 만들며 원리를 배우는 설계도 모음입니다. 제품마다 도면, 부품 설명, 조립 순서, 3D 조립 모습, 동작 원리를 한 페이지에 담았습니다.

**https://blueprints.benelog.net/** (한국어, English)

## 볼 수 있는 것

- **설계도:** 전자, 컴퓨터, 기계, 제어·로봇, 광학, 토목·건축, 항공우주, 음향, 환경·에너지 분야의 제품. 이름, 부품, 분야, 난이도로 찾을 수 있습니다.
- **3D 조립 실습:** 화면에서 부품을 순서대로 끼우며 단계마다 의미와 이론을 읽습니다. 부품을 사기 전에 조립 과정을 미리 볼 수 있습니다.
- **공통 기초:** 회로, 역학, 제어, 광학 등 분야마다 필요한 이론을 직접 조작하는 그림과 함께 설명합니다.
- **설계 방법:** 요구 사양부터 검증까지 새 기기를 설계하는 절차, 계산기, 예제
- **공구 안내:** 먼저 살 공구와 대신 쓸 것, 드릴 날과 볼트의 치수, 가진 공구로 만들 수 있는 제품 찾기
- **하우징 제작 안내:** 전자 제품의 케이스를 3D 출력이나 레이저 절단으로 직접 만들거나 업체에 맡기는 방법
- **추천 도서:** 분야별 국내외 도서

제품에 따라 1:1 도면(PDF), 레이저 절단용 DXF, 3D 출력용 STL, 프로그램을 내려받을 수 있습니다.

## 만들기 전에

- 설계는 계산과 시뮬레이션으로 검토했고, 실물을 제작해 시험하지는 않았습니다.
- 설계도, 글, 그림, 프로그램은 Anthropic의 AI인 Claude를 사용해 만들었습니다. 틀린 내용이 있을 수 있으므로 부품을 주문하거나 전원을 연결하기 전에 치수와 회로를 직접 확인하세요.
- 제품 페이지의 "시작 전 확인"에서 위험 요소와 보호 장비를 먼저 읽으세요.

## 문의와 제안

오류 신고, 질문, 만들고 싶은 제품의 제안은 [이슈](https://github.com/benelog/blueprints/issues)로 등록해 주세요. 사이트를 고치거나 설계도를 추가하는 방법은 [DEVELOPMENT.md](DEVELOPMENT.md)에 있습니다.

## 라이선스

설계도, 글, 그림, 프로그램은 [MIT 라이선스](LICENSE)로 공개합니다. 다음은 각자의 라이선스와 저작권을 따릅니다.

- `src/assets/vendor/three.min.js`, `src/assets/vendor/OrbitControls.js`: [three.js](https://threejs.org/), MIT
- `src/assets/vendor/manifold/`: [Manifold](https://github.com/elalish/manifold), Apache-2.0
- `src/books/rockets.jpg`와 추천 도서에서 불러오는 책 표지: 각 출판사와 저자
- `src/digit-reader/model.js`의 학습 자료: MNIST(CC BY-SA 3.0), Pen-Based Recognition of Handwritten Digits(CC BY 4.0)
