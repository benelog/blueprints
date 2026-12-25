# 영어 번역

원본은 한국어 파일입니다. 폴더마다 `i18n/<폴더>.json`에 `{"한국어 문구":"English"}`를 두고, 빌드가 원본의 문구를 바꿔 `/en/`을 만듭니다.
`common.json`은 여러 폴더가 함께 쓰는 문구, `assets.json`은 공용 코드의 문구, `home.json`은 첫 페이지의 문구입니다.

## 절차

```sh
node tools/i18n.mjs todo gear-winch > todo.txt      # 번역이 없는 문구. "번호|문구" 형식
node tools/i18n.mjs fill gear-winch en.txt          # "번호|English" 형식의 파일을 넣는다
node tools/i18n.mjs check gear-winch
node tools/og.mjs gear-winch --lang en              # 영어 공유 이미지
node tools/check.mjs gear-winch --lang en           # 영어 화면 점검
```

- `fill`은 `todo`와 같은 번호를 씁니다. 그 사이에 원본을 고쳤으면 `todo`부터 다시 합니다.
- `${0}`은 코드가 넣는 값입니다. 빠뜨리지 않으며 순서는 바꿀 수 있습니다. 문구 아래의 줄에 어떤 값인지 나옵니다.
- 태그, `href`, `id`는 그대로 둡니다. `⏎`는 줄바꿈입니다.
- 숫자나 이름의 뒤에 붙는 문구(`바퀴`, `개`, ` 선`)는 영어에서 앞에 공백이 필요합니다. `번호| turns`처럼 `|` 바로 뒤에 공백을 넣습니다. 빈 번역도 쓸 수 있습니다.
- 공용 번역이 문맥에 맞지 않으면 `"파일이름::문구"`를 폴더의 JSON에 직접 추가합니다.
- 코드가 문구를 나누거나 비교하는 자리(`split(' · ')`, `replace(' 16V 이상','')`, `level`의 마침표)가 있으므로 ` · `와 마침표의 위치를 유지합니다. `16V 이상`은 `16V or higher`로 씁니다.
- 그림 속 글자(`<text>`, `s.text()`, `leader()`)는 자리가 좁으므로 짧게 줄입니다. `check.mjs --lang en`이 그림 밖으로 나가거나 겹친 글자를 찾습니다.

## 문체

- 미국 영어를 쓰고, 짧은 문장으로 직접 설명합니다. 안내는 명령형으로 씁니다.
- 비유와 과장을 넣지 않고 원문에 없는 내용을 더하지 않습니다. 수치와 단위는 원문과 같게 하고 `5mm`처럼 붙여 씁니다.
- 제목과 단추는 문장형 대소문자(Sentence case), 제품 이름은 Title Case로 씁니다.
- 한국에서만 쓸 수 있는 업체, 규격, 기관은 이름을 옮기고 한국의 것임을 밝힙니다. 한국어 자료로 가는 링크에는 (in Korean)을 붙입니다.

## 용어

| 한국어 | English |
|---|---|
| 설계도 / 공통 기초 / 설계 방법 | blueprint / Basics / Design guide |
| 입문 / 초급 / 중급 / 고급 | Starter / Beginner / Intermediate / Advanced |
| ○○ 만들기 (페이지 제목) | Build a ○○ |
| ○○ 조립 실습 (페이지 제목) | ○○: assembly practice |
| 원리 / 문제 해결 / 시작 전 확인 | How it works / Troubleshooting / Before you start |
| 하우징 / 앞판 / 몸체 | enclosure / front panel / body |
| 회로도 / 배선도 / 납땜도 | schematic / wiring diagram / solder map |
| 브레드보드의 열 / 레일 | column / rail |
| 점퍼선 / 만능기판 | jumper wire / perfboard |
| 부품 도면 / 조립도 | part drawing / assembly drawing |
| 축 / 축 고정 링 / 고정 나사 | shaft / shaft collar / set screw |
| 토크 / 응력 / 하중 / 공차 / 끼워맞춤 | torque / stress / load / tolerance / fit |
| 건전지 / 보조배터리 | battery / power bank |
| 실물을 제작해 시험하지는 않았습니다 | has not been built and tested |

제품 이름은 `common.json`과 각 폴더의 JSON에 있는 이름을 그대로 씁니다: AM Radio, Walkie-Talkie, CO₂, Temperature & Humidity Monitor, Electronic Organ, Desk Fan, Bluetooth Speaker, Metal Detector, Quiz Buzzer, 4-Bit Adder, Electronic Dice, Code Lock, Rubber Band Car, Catapult, Automata, Geared Hand Winch, Hydraulic Syringe Arm, Pendulum Clock, Stirling Engine, Wind Turbine, Pen Plotter, Line Tracer, Galilean & Keplerian Telescope, Truss Bridge, Glider, Panpipe, Air Purifier.
이론 페이지는 Electronics, Mechanics, Control, Optics, Structures, Aeronautics, Acoustics, Environment & Energy, Computing 뒤에 Basics를 붙입니다.
