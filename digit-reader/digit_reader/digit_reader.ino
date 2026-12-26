// 손글씨 숫자 인식기: 터치 화면에 쓴 숫자를 ESP32 안의 신경망으로 판정한다.
// 보드: "ESP32 Dev Module", Arduino ESP32 코어 4.0.0. 라이브러리: Adafruit ILI9341 1.7.1
// 같은 폴더에 net.h(계산), model.h(가중치), samples.h(자체 시험)가 있어야 한다.
#include <SPI.h>
#include <Adafruit_ILI9341.h>
#include <Preferences.h>
#include "net.h"
#include "samples.h"

// ── 바꿔도 되는 값 ──
const float ACCEPT = 0.80;          // 가장 높은 점수가 이보다 낮으면 '?'를 표시한다
const int ROTATION = 0;             // 화면이 거꾸로 보이면 2로 바꾸고 터치 보정을 다시 한다
const uint32_t WAIT_MS = 400;       // 펜을 뗀 뒤 판정할 때까지 기다리는 시간
const uint32_t SLEEP_MS = 60000;    // 이 시간 동안 쓰지 않으면 화면의 빛을 끈다
const int PRESS = 400;              // 터치로 인정하는 압력. 선이 끊기면 줄이고, 저절로 찍히면 늘린다

// ── 핀 ── SCK 18, MISO 19, MOSI 23은 화면과 터치가 함께 쓴다
const int LCD_CS = 5, LCD_DC = 21, LCD_RST = 22, LCD_LED = 4, TOUCH_CS = 17;
const int CLEAR = 32, VIEW = 33;

const int BOX = 8;                  // 그림판의 왼쪽 위 모서리
const uint32_t LCD_HZ = 10000000, TOUCH_HZ = 2000000;
Adafruit_ILI9341 lcd(LCD_CS, LCD_DC, LCD_RST);
Preferences store;
float cal[6];                       // 터치 값을 화면 좌표로 바꾸는 계수
uint8_t input[N_IN], hidden[N_HID];
int32_t scores[N_OUT];
uint32_t lastUse = 0;

// ── 터치 ──
int middle(int a, int b, int c) { return max(min(a, b), min(max(a, b), c)); }

// 누르고 있으면 ADC 값 두 개(0~4095)를 채우고 true를 돌려준다. 좌표를 읽는 동안 떼었으면 버린다
bool readTouch(int &u, int &v) {
  int a[3], b[3];
  SPI.beginTransaction(SPISettings(TOUCH_HZ, MSBFIRST, SPI_MODE0));
  digitalWrite(TOUCH_CS, LOW);
  SPI.transfer(0xB1);                             // Z1. 답은 다음 명령을 보내는 동안 들어온다
  int z1 = SPI.transfer16(0xC1) >> 3;             // Z2
  int before = z1 + 4095 - (SPI.transfer16(0xD1) >> 3);
  SPI.transfer16(0xD1);                           // 전극을 바꾼 직후의 값은 버린다
  for (int i = 0; i < 3; i++) {
    a[i] = SPI.transfer16(0x91) >> 3;
    b[i] = SPI.transfer16(i < 2 ? 0xD1 : 0xB1) >> 3;
  }
  z1 = SPI.transfer16(0xC1) >> 3;
  int after = z1 + 4095 - (SPI.transfer16(0xD0) >> 3);
  SPI.transfer16(0);
  digitalWrite(TOUCH_CS, HIGH);
  SPI.endTransaction();
  u = middle(a[0], a[1], a[2]);
  v = middle(b[0], b[1], b[2]);
  return before > PRESS && after > PRESS && z1 > 20 && z1 < 4096;  // 터치 칩이 연결되지 않으면 z1이 0이나 8191로 읽힌다
}

bool readPoint(float &x, float &y) {
  int u, v;
  if (!readTouch(u, v)) return false;
  x = cal[0] * u + cal[1] * v + cal[2];
  y = cal[3] * u + cal[4] * v + cal[5];
  return true;
}

// 십자 하나를 누를 때까지 기다려 값의 평균을 구한다
void askPoint(int x, int y, float &u, float &v) {
  lcd.fillScreen(ILI9341_WHITE);
  lcd.drawFastHLine(x - 12, y, 25, ILI9341_BLACK);
  lcd.drawFastVLine(x, y - 12, 25, ILI9341_BLACK);
  int n = 0, a, b, a0 = 0, b0 = 0;
  while (n < 24) {                  // 같은 자리를 0.1초 넘게 누를 때만 받아들인다
    delay(5);
    if (!readTouch(a, b) || (n && (abs(a - a0) > 150 || abs(b - b0) > 150))) { n = 0; continue; }
    if (n++ == 0) { u = v = 0; a0 = a; b0 = b; }
    u += a;
    v += b;
  }
  u /= n;
  v /= n;
  while (readTouch(a, b)) delay(5);
  delay(200);
}

// 점 세 개로 계수 여섯 개를 구하고, 네 번째 점에서 오차를 확인한다
void calibrate() {
  const int P[4][2] = {{24, 40}, {216, 100}, {110, 290}, {60, 200}};
  Serial.println("터치 보정: 화면의 십자를 차례로 누르세요");
  for (;;) {
    float u[4], v[4];
    for (int i = 0; i < 4; i++) askPoint(P[i][0], P[i][1], u[i], v[i]);
    float d = (u[0] - u[2]) * (v[1] - v[2]) - (u[1] - u[2]) * (v[0] - v[2]);
    for (int k = 0; k < 2 && d != 0; k++) {
      float p = P[0][k] - P[2][k], q = P[1][k] - P[2][k], *c = cal + 3 * k;
      c[0] = (p * (v[1] - v[2]) - q * (v[0] - v[2])) / d;
      c[1] = (q * (u[0] - u[2]) - p * (u[1] - u[2])) / d;
      c[2] = P[2][k] - c[0] * u[2] - c[1] * v[2];
    }
    float ex = cal[0] * u[3] + cal[1] * v[3] + cal[2] - P[3][0], ey = cal[3] * u[3] + cal[4] * v[3] + cal[5] - P[3][1];
    float e = sqrtf(ex * ex + ey * ey);
    Serial.printf("보정 오차 %.1f화소\n", e);
    if (d != 0 && e < 8) break;
    Serial.println("오차가 커서 다시 합니다");
  }
  store.putBytes("cal", cal, sizeof(cal));
}

// ── 화면 ──
void clearAll() {
  canvasClear();
  lcd.fillScreen(ILI9341_WHITE);
  lcd.drawRect(BOX - 1, BOX - 1, GRID + 2, GRID + 2, ILI9341_BLACK);
}

// 신경망에 들어간 28×28 그림을 그림판 자리에 표시한다
void showInput() {
  for (int j = 0; j < 28; j++)
    for (int i = 0; i < 28; i++) {
      uint8_t g = 255 - input[j * 28 + i];
      lcd.fillRect(BOX + i * 8, BOX + j * 8, 8, 8, lcd.color565(g, g, g));
    }
}

void showCanvas() {
  for (int y = 0; y < GRID; y++) lcd.drawBitmap(BOX, BOX + y, canvas[y], GRID, 1, ILI9341_BLACK, ILI9341_WHITE);
}

// 점수의 막대 열 개와 판정. best가 음수이면 비운다
void showResult(int best, const float *p) {
  lcd.fillRect(0, 236, 240, 84, ILI9341_WHITE);
  if (best < 0) return;
  bool sure = p[best] >= ACCEPT;
  lcd.setTextColor(sure ? ILI9341_BLACK : ILI9341_RED);
  lcd.setTextSize(9);
  lcd.setCursor(10, 244);
  lcd.print(sure ? (char)('0' + best) : '?');
  lcd.setTextSize(1);
  lcd.setTextColor(ILI9341_BLACK);
  for (int k = 0; k < 10; k++) {
    int h = lroundf(p[k] * 60), x = 74 + k * 16;
    lcd.fillRect(x, 304 - h, 12, h, k == best ? ILI9341_RED : ILI9341_DARKGREY);
    lcd.drawFastHLine(x, 304, 12, ILI9341_BLACK);
    lcd.setCursor(x + 4, 309);
    lcd.print(k);
  }
}

// ── 판정 ──
void judge() {
  uint32_t t0 = micros();
  int side = fitDigit(input);
  uint32_t t1 = micros();
  if (!side) {
    Serial.println("글씨가 없거나 너무 작습니다");
    showResult(-1, nullptr);
    return;
  }
  int best = infer(input, hidden, scores);
  uint32_t t2 = micros();
  float p[N_OUT], sum = 0;
  for (int k = 0; k < N_OUT; k++) sum += p[k] = expf((scores[k] - scores[best]) * LOGIT);
  for (int k = 0; k < N_OUT; k++) p[k] /= sum;
  showResult(best, p);
  Serial.printf("%s %d (%.0f%%), 글씨 %d화소, 맞추기 %luus, 신경망 %luus\n", p[best] >= ACCEPT ? "판정" : "보류", best, p[best] * 100, side,
                (unsigned long)(t1 - t0), (unsigned long)(t2 - t1));
}

// 저장해 둔 숫자 열 개를 계산해 컴퓨터에서 구한 값과 비교한다
int selfTest() {
  int good = 0;
  const uint8_t *s = SAMPLE;
  for (int d = 0; d < 10; d++) {
    canvasClear();
    for (int strokes = *s++; strokes > 0; strokes--) {
      int n = *s++;
      for (int i = 0; i < n; i++, s += 2) canvasLine(s[i ? -2 : 0], s[i ? -1 : 1], s[0], s[1], PEN_R);
    }
    fitDigit(input);
    int best = infer(input, hidden, scores);
    uint32_t sum = 2166136261u;
    for (int k = 0; k < N_OUT; k++) sum = (sum ^ (uint32_t)scores[k]) * 16777619u;
    good += best == d && sum == SAMPLE_SUM[d];
  }
  return good;
}

void setup() {
  Serial.begin(115200);
  pinMode(CLEAR, INPUT_PULLUP);
  pinMode(VIEW, INPUT_PULLUP);
  pinMode(TOUCH_CS, OUTPUT);
  digitalWrite(TOUCH_CS, HIGH);     // 화면에 명령을 보낼 때 터치 칩이 응답하지 않게 한다
  pinMode(LCD_LED, OUTPUT);
  digitalWrite(LCD_LED, HIGH);
  uint32_t t0 = micros();
  int good = selfTest();
  Serial.printf("자체 시험 %d/10, 숫자 하나에 %luus\n", good, (unsigned long)(micros() - t0) / 10);
  lcd.begin(LCD_HZ);
  lcd.setRotation(ROTATION);
  store.begin("digit", false);
  if (digitalRead(CLEAR) == LOW || store.getBytes("cal", cal, sizeof(cal)) != sizeof(cal)) calibrate();
  clearAll();
  lastUse = millis();
  Serial.println("준비 완료");
}

// 누른 순간에만 true
bool pressed(int pin, bool &was) {
  bool now = digitalRead(pin) == LOW, hit = now && !was;
  was = now;
  return hit;
}

void loop() {
  static bool clearWas = false, viewWas = false, down = false, waiting = false, inputView = false;
  static int px, py;
  static uint32_t upAt;
  float fx, fy;
  bool c = pressed(CLEAR, clearWas), v = pressed(VIEW, viewWas), t = readPoint(fx, fy);
  if (c || v || t) {
    lastUse = millis();
    if (digitalRead(LCD_LED) == LOW) {  // 꺼진 화면을 켜기만 한다
      digitalWrite(LCD_LED, HIGH);
      while (readPoint(fx, fy)) delay(5);
      return;
    }
  }
  if (millis() - lastUse > SLEEP_MS) digitalWrite(LCD_LED, LOW);
  if (c) {
    clearAll();
    down = waiting = inputView = false;
  }
  if (v) {
    inputView = !inputView;
    if (inputView) { fitDigit(input); showInput(); } else showCanvas();
  }
  int x = lroundf(fx) - BOX, y = lroundf(fy) - BOX;
  if (t && x >= 0 && y >= 0 && x < GRID && y < GRID) {
    if (inputView) { inputView = false; showCanvas(); }
    if (!down) { px = x; py = y; }
    canvasLine(px, py, x, y, PEN_R);
    int n = max(1, max(abs(x - px), abs(y - py)) / 3);
    for (int i = 0; i <= n; i++) lcd.fillCircle(BOX + px + (x - px) * i / n, BOX + py + (y - py) * i / n, PEN_R, ILI9341_BLACK);
    px = x;
    py = y;
    down = waiting = true;
  } else if (!t) {
    if (down) upAt = millis();
    down = false;
    if (waiting && millis() - upAt > WAIT_MS) { judge(); waiting = false; }
  }
  delay(5);
}
