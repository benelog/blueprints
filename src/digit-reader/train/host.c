// net.h를 컴퓨터에서 쓰기 위한 함수. train.py는 공유 라이브러리로, compare.mjs는 실행 파일로 컴파일한다.
#include "../digit_reader/net.h"
#include <stdio.h>

// 획 자료를 그림판에 그린다. x, y의 쌍이고 x가 음수이면 한 획이 끝난 것이다
void draw(const int16_t *p, int n, int r) {
  int px = -1, py = 0;
  canvasClear();
  for (int i = 0; i < n; i++) {
    int x = p[2 * i], y = p[2 * i + 1];
    if (x >= 0) canvasLine(px < 0 ? x : px, px < 0 ? y : py, x, y, r);
    px = x;
    py = y;
  }
}
int drawFit(const int16_t *p, int n, int r, uint8_t *out) { draw(p, n, r); return fitDigit(out); }

// 비교용: 크기와 위치를 맞추지 않고 8×8 화소씩 평균한다
void drawRaw(const int16_t *p, int n, int r, uint8_t *out) {
  draw(p, n, r);
  for (int j = 0; j < 28; j++)
    for (int i = 0; i < 28; i++) {
      int c = 0;
      for (int y = 0; y < 8; y++) for (int b = canvas[j * 8 + y][i]; b; b &= b - 1) c++;
      out[j * 28 + i] = (c * 255 + 32) / 64;
    }
}
int predict(const uint8_t *x, uint8_t *hidden, int32_t *out) { return infer(x, hidden, out); }

// 표준 입력: 획마다 점의 수, 펜의 반지름, x y의 쌍. 표준 출력: 긴 변, 판정, 입력 784개, 은닉층 64개, 출력 10개
int main(void) {
  static int16_t p[8192];
  static uint8_t x[N_IN], h[N_HID];
  int32_t o[N_OUT];
  int n, r;
  while (scanf("%d %d", &n, &r) == 2) {
    for (int i = 0; i < 2 * n; i++) { int v; if (scanf("%d", &v) != 1) return 1; p[i] = v; }
    int side = drawFit(p, n, r, x);
    printf("%d %d", side, infer(x, h, o));
    for (int i = 0; i < N_IN; i++) printf(" %d", x[i]);
    for (int i = 0; i < N_HID; i++) printf(" %d", h[i]);
    for (int i = 0; i < N_OUT; i++) printf(" %d", o[i]);
    printf("\n");
  }
  return 0;
}
