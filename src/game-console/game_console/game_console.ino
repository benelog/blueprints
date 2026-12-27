// 휴대용 게임기: 화면 메모리 1,024바이트에 그림을 그려 1초에 30번 화면으로 보낸다.
// 보드: "ESP32 Dev Module", Arduino ESP32 코어 4.0.0. 추가로 설치할 라이브러리는 없다.
#include <Wire.h>
#include <Preferences.h>

// ── 바꿔도 되는 값 ──
const int FPS = 30;               // 1초에 화면을 바꾸는 횟수. I2C 400kHz에서는 40까지
const bool SPLIT_MOVE = true;     // 공의 이동을 1화소씩 나눠 검사한다. false면 빠른 공이 벽을 통과한다
const int BALL_SPEED = 60;        // 처음 공의 빠르기(화소/초)
const int SPEED_UP = 4;           // 별을 얻을 때마다 더하는 빠르기
const int COLUMN_OFFSET = 0;      // 제어 칩이 SH1106인 화면은 2로 바꾼다

// ── 핀 ──
const int SDA_PIN = 21, SCL_PIN = 22, BUZZER = 27;
const int BUTTONS[4] = {32, 33, 25, 26};  // 왼쪽, 오른쪽, A, B
const uint8_t LEFT = 1, RIGHT = 2, A = 4, B = 8;
const uint8_t OLED = 0x3C;

// ── 화면 메모리 ── 한 바이트가 세로 8화소이고, 맨 위 화소가 0번 비트다
uint8_t fb[1024];
void pixel(int x, int y) {
  if (x < 0 || x > 127 || y < 0 || y > 63) return;
  fb[(y >> 3) * 128 + x] |= 1 << (y & 7);
}
void box(int x, int y, int w, int h) {
  for (int j = 0; j < h; j++)
    for (int i = 0; i < w; i++) pixel(x + i, y + j);
}
// 3×5 글꼴. 글자마다 15비트이고 왼쪽 위 화소가 14번 비트다. 숫자 0~9, 영문 A~Z 순서
const uint16_t FONT[36] = {
  0x7b6f, 0x2c97, 0x62a7, 0x628e, 0x5bc9, 0x798e, 0x39ef, 0x7252, 0x7bef, 0x7bce, 0x2bed, 0x6bae,
  0x3923, 0x6b6e, 0x79a7, 0x79a4, 0x396b, 0x5bed, 0x7497, 0x126a, 0x5bad, 0x4927, 0x5fed, 0x6b6d,
  0x2b6a, 0x6ba4, 0x2b73, 0x6bad, 0x388e, 0x7492, 0x5b6f, 0x5b6a, 0x5bfd, 0x5aad, 0x5a92, 0x72a7};
void text(int x, int y, const char *s, int k) {
  for (; *s; s++, x += 4 * k) {
    int n = *s >= 'A' ? *s - 'A' + 10 : *s - '0';
    if (*s == ' ') continue;
    for (int i = 0; i < 15; i++)
      if (FONT[n] >> (14 - i) & 1) box(x + i % 3 * k, y + i / 3 * k, k, k);
  }
}
void number(int x, int y, int v, int k) {
  char t[8];
  snprintf(t, sizeof(t), "%d", v);
  text(x, y, t, k);
}

// ── 게임: 틈새 반사(GAP BOUNCE) ── 받침대로 공을 튕겨 별을 얻는다. 가운데 벽은 움직이는 틈으로만 지나간다
// 위치와 속도는 1화소를 256으로 나눈 정수로 계산한다
const int WALL_Y = 34, WALL_H = 2, GAP = 40;   // 벽의 위치와 두께, 틈의 폭
const int PAD_Y = 61, PAD_W = 22;              // 받침대의 위치와 폭
const int BALL = 3, STAR = 7;                  // 공과 별의 크기
const int TOP = 9;                             // 점수 표시줄 아래에서 시작하는 놀이 영역
const int PAD_SPEED = 100, WALL_SPEED = 30, MAX_SPEED = 180;  // 화소/초
const uint8_t STAR_BITS[STAR] = {0x08, 0x1C, 0x7F, 0x3E, 0x1C, 0x3E, 0x22};
const int DIR[7][2] = {{-222, 128}, {-165, 196}, {-88, 241}, {0, 256}, {88, 241}, {165, 196}, {222, 128}};
enum { TITLE, READY, PLAY, PAUSE, OVER };
int state = TITLE, score = 0, lives = 3, best = 0;
int ballX, ballY, speedX, speedY;              // 1/256화소, 1/256화소/초
int padX = 53 * 256, gapX = 46 * 256, gapDir = 1;
int starX = 60, starY = 16;
uint32_t seed = 1;
uint8_t last = 0;
int beepHz = 0, beepMs = 0;

void beep(int hz, int ms) { beepHz = hz; beepMs = ms; }
int rnd(int n) {
  seed = seed * 1664525u + 1013904223u;
  return (seed >> 16) % n;
}
bool overlap(int ax, int ay, int aw, int ah, int bx, int by, int bw, int bh) {
  return ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
}
bool hitWall(int x, int y) {
  if (y + BALL <= WALL_Y || y >= WALL_Y + WALL_H) return false;
  int g = gapX >> 8;
  return x < g || x + BALL > g + GAP;
}
void newStar() {
  do {
    starX = 2 + rnd(117);
    starY = rnd(2) ? 11 + rnd(15) : 38 + rnd(13);
  } while (overlap(ballX >> 8, ballY >> 8, BALL, BALL, starX, starY, STAR, STAR));
}
void setBall(int dir, int up) {
  int v = min(MAX_SPEED, BALL_SPEED + SPEED_UP * score);
  speedX = v * DIR[dir][0];
  speedY = up * v * DIR[dir][1];
}
void moveBall() {
  int dx = speedX / FPS, dy = speedY / FPS;
  int n = SPLIT_MOVE ? max(1, (max(abs(dx), abs(dy)) + 255) / 256) : 1;
  dx /= n;
  dy /= n;
  for (int i = 0; i < n; i++) {
    ballX += dx;
    int x = ballX >> 8, y = ballY >> 8;
    if (x < 1 || x + BALL > 127 || hitWall(x, y)) {  // 옆으로 부딪힘
      ballX -= dx;
      dx = -dx;
      speedX = -speedX;
      beep(2400, 10);
    }
    ballY += dy;
    x = ballX >> 8;
    y = ballY >> 8;
    if (y < TOP || hitWall(x, y)) {  // 위아래로 부딪힘
      ballY -= dy;
      dy = -dy;
      speedY = -speedY;
      beep(2400, 10);
    } else if (dy > 0 && overlap(x, y, BALL, BALL, padX >> 8, PAD_Y, PAD_W, 2)) {
      int rel = x + 1 - (padX >> 8);  // 받침대에 닿은 위치로 되돌아갈 방향을 정한다
      setBall(constrain(rel * 7 / PAD_W, 0, 6), -1);
      ballY = (PAD_Y - BALL) * 256;
      beep(3000, 15);
      return;
    } else if (y > 63) {
      state = --lives ? READY : OVER;
      beep(500, 300);
      if (state == OVER && score > best) best = score;
      return;
    }
    if (overlap(x, y, BALL, BALL, starX, starY, STAR, STAR)) {
      score++;
      beep(4000, 60);
      newStar();
    }
  }
}
void moveWall() {
  int d = gapDir * WALL_SPEED * 256 / FPS;
  gapX += d;
  if (gapX < 256 || gapX > (127 - GAP) * 256) {
    gapX -= d;
    gapDir = -gapDir;
  }
  for (int i = 0; state == PLAY && i < 64 && hitWall(ballX >> 8, ballY >> 8); i++) {
    ballX += gapDir * 64;  // 틈의 가장자리가 공을 밀어낸다
    speedX = gapDir * abs(speedX);
  }
}
// 화면 한 장: 입력을 읽어 상태를 바꾸고, 화면 메모리를 지운 뒤 다시 그린다
void frame(uint8_t now) {
  uint8_t pressed = now & ~last;  // 이번에 새로 눌린 버튼
  last = now;
  beepHz = 0;
  if (state == TITLE || state == OVER) {
    seed++;
    if (pressed & A) {
      score = 0;
      lives = 3;
      state = READY;
      newStar();
      beep(3500, 80);
      pressed = 0;
    }
  }
  if (state == PLAY && pressed & B) {
    state = PAUSE;
  } else if (state == PAUSE && pressed & (A | B)) {
    state = PLAY;
    pressed = 0;
  }
  if (state == READY || state == PLAY) {
    int d = PAD_SPEED * 256 / FPS;
    if (now & LEFT) padX -= d;
    if (now & RIGHT) padX += d;
    padX = constrain(padX, 256, (127 - PAD_W) * 256);
    moveWall();
  }
  if (state == READY) {
    ballX = padX + (PAD_W - BALL) / 2 * 256;
    ballY = (PAD_Y - BALL) * 256;
    if (pressed & A) {
      setBall(2 + 2 * rnd(2), -1);
      state = PLAY;
      beep(3000, 15);
    }
  } else if (state == PLAY) {
    moveBall();
  }

  memset(fb, 0, sizeof(fb));
  if (state == TITLE) {
    text(24, 12, "GAP BOUNCE", 2);
    text(42, 32, "PRESS A", 1);
    text(46, 48, "BEST", 1);
    number(66, 48, best, 1);
    return;
  }
  number(2, 1, score, 1);
  for (int i = 0; i < lives; i++) box(123 - i * 5, 2, BALL, BALL);
  box(0, TOP - 1, 128, 1);
  box(0, TOP, 1, 64 - TOP);
  box(127, TOP, 1, 64 - TOP);
  int g = gapX >> 8;
  box(1, WALL_Y, g - 1, WALL_H);
  box(g + GAP, WALL_Y, 127 - g - GAP, WALL_H);
  box(padX >> 8, PAD_Y, PAD_W, 2);
  for (int j = 0; j < STAR; j++)
    for (int i = 0; i < STAR; i++)
      if (STAR_BITS[j] >> (6 - i) & 1) pixel(starX + i, starY + j);
  if (state != OVER) box(ballX >> 8, ballY >> 8, BALL, BALL);
  if (state == PAUSE) text(44, 22, "PAUSE", 2);
  if (state == OVER) {
    text(28, 17, "GAME OVER", 2);
    text(46, 44, "BEST", 1);
    number(66, 44, best, 1);
  }
}

// ── 화면으로 보내기 ── 화면은 가로 128, 세로 8화소인 페이지 여덟 개로 나뉜다
bool command(const uint8_t *c, int n) {
  Wire.beginTransmission(OLED);
  Wire.write(0x00);  // 뒤따르는 바이트는 명령
  Wire.write(c, n);
  return Wire.endTransmission() == 0;
}
void sendScreen() {
  for (int p = 0; p < 8; p++) {
    uint8_t at[3] = {(uint8_t)(0xB0 | p), (uint8_t)COLUMN_OFFSET, 0x10};  // 페이지, 열의 아래 4비트, 위 4비트
    command(at, 3);
    Wire.beginTransmission(OLED);
    Wire.write(0x40);  // 뒤따르는 바이트는 화면 자료
    Wire.write(fb + p * 128, 128);
    Wire.endTransmission();
  }
}
const uint8_t INIT[] = {
  0xAE, 0xD5, 0x80, 0xA8, 0x3F, 0xD3, 0x00, 0x40, 0x8D, 0x14,  // 끔, 클록, 64줄, 위치, 내부 승압 켬
  0x20, 0x02, 0xA1, 0xC8, 0xDA, 0x12, 0x81, 0x7F, 0xD9, 0xF1,  // 페이지 주소 방식, 방향, 밝기
  0xDB, 0x40, 0xA4, 0xA6, 0xAF};                               // 화면 메모리 표시, 켬

Preferences store;
uint8_t readButtons() {
  uint8_t b = 0;
  for (int i = 0; i < 4; i++)
    if (digitalRead(BUTTONS[i]) == LOW) b |= 1 << i;
  return b;
}
void setup() {
  setCpuFrequencyMhz(80);  // 계산이 적으므로 클록을 낮춰 건전지 소모를 줄인다
  Serial.begin(115200);
  for (int p : BUTTONS) pinMode(p, INPUT_PULLUP);
  Wire.setBufferSize(130);  // 한 페이지 128바이트와 제어 바이트
  Wire.begin(SDA_PIN, SCL_PIN, 400000);
  if (command(INIT, sizeof(INIT))) Serial.println("준비 완료");
  else Serial.println("시작 실패: 화면이 응답하지 않음");
  store.begin("game", false);
  best = store.getInt("best", 0);
  tone(BUZZER, 3500, 80);
}
void loop() {
  static uint32_t next = micros(), work = 0, sent = 0, frames = 0;
  static int saved = best;
  uint32_t t0 = micros();
  frame(readButtons());  // 한 장에 한 번만 읽는다. 간격 33ms가 채터링 5ms보다 길다
  if (beepHz) tone(BUZZER, beepHz, beepMs);
  uint32_t t1 = micros();
  sendScreen();
  uint32_t t2 = micros();
  work += t1 - t0;
  sent += t2 - t1;
  if (++frames == 5 * FPS) {
    Serial.printf("계산 %.2f ms, 화면 전송 %.2f ms\n", work / 1000.0 / frames, sent / 1000.0 / frames);
    work = sent = frames = 0;
  }
  if (best != saved) {  // 최고 점수가 바뀔 때만 플래시에 저장한다
    saved = best;
    store.putInt("best", best);
  }
  next += 1000000 / FPS;
  int32_t left = next - micros();
  if (left > 0) delay(left / 1000), delayMicroseconds(left % 1000);
  else next = micros();  // 늦었으면 밀린 장을 건너뛴다
}
