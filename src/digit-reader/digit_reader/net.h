// 숫자 인식의 계산: 그림판, 크기와 위치 맞추기, 정수 신경망. 모두 정수로 계산하므로 컴퓨터, 브라우저(net.js), ESP32의 결과가 같다.
// Arduino 함수를 쓰지 않는다. train/host.c가 같은 파일을 컴퓨터에서 컴파일해 시험 자료의 정확도를 측정한다.
#pragma once
#include <stdint.h>
#include <string.h>
#include "model.h"

// ── 그림판: 224×224 화소, 화소마다 1비트 ──
#define GRID 224          // 28칸 × 8화소
#define PEN_R 8           // 펜의 반지름(화소). 지름 17화소는 화면에서 약 3mm
#define MIN_SIDE 40       // 긴 변이 이보다 짧은 글씨는 판정하지 않는다
static uint8_t canvas[GRID][GRID / 8];

static void canvasClear() { memset(canvas, 0, sizeof(canvas)); }

// 점 하나: 반지름 r인 원을 칠한다
static void canvasDot(int cx, int cy, int r) {
  for (int y = cy - r; y <= cy + r; y++)
    for (int x = cx - r; x <= cx + r; x++)
      if (x >= 0 && y >= 0 && x < GRID && y < GRID && (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r)
        canvas[y][x >> 3] |= 128 >> (x & 7);
}

// 두 점 사이를 1화소 간격의 원으로 잇는다
static void canvasLine(int x0, int y0, int x1, int y1, int r) {
  int dx = x1 - x0, dy = y1 - y0, ax = dx < 0 ? -dx : dx, ay = dy < 0 ? -dy : dy, n = ax > ay ? ax : ay;
  if (n == 0) { canvasDot(x0, y0, r); return; }
  for (int i = 0; i <= n; i++) canvasDot(x0 + dx * i / n, y0 + dy * i / n, r);
}

// ── 크기와 위치 맞추기: 글씨를 20×20에 넣고, 무게 중심을 28×28의 가운데로 옮긴다 ──
// 결과는 화소마다 0~255. 글씨의 긴 변(화소)을 돌려주고, 비었거나 너무 작으면 0을 돌려준다
static int fitDigit(uint8_t out[N_IN]) {
  int x0 = GRID, y0 = GRID, x1 = -1, y1 = -1;
  memset(out, 0, N_IN);
  for (int y = 0; y < GRID; y++)
    for (int x = 0; x < GRID; x++)
      if (canvas[y][x >> 3] & 128 >> (x & 7)) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  int w = x1 - x0 + 1, h = y1 - y0 + 1, side = w > h ? w : h;
  if (side < MIN_SIDE) return 0;
  // 화소의 넓이를 겹치는 칸에 나눠 더한다. 좌표를 20배 하면 칸의 경계가 정수가 된다
  static int32_t area[20][20];
  memset(area, 0, sizeof(area));
  for (int y = y0; y <= y1; y++) {
    int v = 20 * (y - y0), j = v / side, a = side * (j + 1) - v;
    if (a > 20) a = 20;
    for (int x = x0; x <= x1; x++) {
      if (!(canvas[y][x >> 3] & 128 >> (x & 7))) continue;
      int u = 20 * (x - x0), i = u / side, b = side * (i + 1) - u;
      if (b > 20) b = 20;
      area[j][i] += a * b;
      if (b < 20) area[j][i + 1] += a * (20 - b);
      if (a < 20) area[j + 1][i] += (20 - a) * b;
      if (a < 20 && b < 20) area[j + 1][i + 1] += (20 - a) * (20 - b);
    }
  }
  int32_t full = side * side, sum = 0, mx = 0, my = 0;
  for (int j = 0; j < 20; j++)
    for (int i = 0; i < 20; i++) {
      int32_t v = (area[j][i] * 255 + full / 2) / full;
      area[j][i] = v;
      sum += v;
      mx += v * i;
      my += v * j;
    }
  if (sum == 0) return 0;
  int ox = (34 * sum - mx) / sum - 20, oy = (34 * sum - my) / sum - 20;
  ox = ox < 0 ? 0 : ox > 8 ? 8 : ox;
  oy = oy < 0 ? 0 : oy > 8 ? 8 : oy;
  for (int j = 0; j < 20; j++)
    for (int i = 0; i < 20; i++) out[(j + oy) * 28 + i + ox] = area[j][i];
  return side;
}

// ── 신경망: 784 입력, 은닉층 ReLU, 출력 10 ──
// x와 hidden은 0~255, 가중치는 -127~127. 큰 값이 이긴 숫자를 돌려준다
static int infer(const uint8_t *x, uint8_t *hidden, int32_t *out) {
  const int8_t *w = W1;
  for (int h = 0; h < N_HID; h++) {
    int32_t sum = BIAS1[h];
    for (int i = 0; i < N_IN; i++) sum += *w++ * x[i];
    if (sum < 0) sum = 0;                                                  // ReLU
    int32_t v = ((int64_t)sum * MUL + (1 << (SHIFT - 1))) >> SHIFT;         // 0~255로 눈금을 바꾼다
    hidden[h] = v > 255 ? 255 : v;
  }
  int best = 0;
  w = W2;
  for (int k = 0; k < N_OUT; k++) {
    int32_t sum = BIAS2[k];
    for (int h = 0; h < N_HID; h++) sum += *w++ * hidden[h];
    out[k] = sum;
    if (sum > out[best]) best = k;
  }
  return best;
}
