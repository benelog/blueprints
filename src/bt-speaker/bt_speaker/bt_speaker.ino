// 블루투스 스피커: 휴대전화의 음악을 받아 앰프 두 개로 스테레오 재생한다.
// 보드: "ESP32 Dev Module", Arduino ESP32 코어 4.0.0. 라이브러리: ESP32-A2DP
// 도구 > Partition Scheme은 "Huge APP"으로 고른다.
#include <ESP_I2S.h>
#include <BluetoothA2DPSink.h>

const char *NAME = "내가 만든 스피커";  // 휴대전화에 보일 이름

const int BCLK = 26, LRC = 27, DIN = 22;
const int LED = 19, VOLUME = 34;

I2SClass i2s;
BluetoothA2DPSink speaker(i2s);

// 두 음을 차례로 내어 왼쪽과 오른쪽 배선을 확인한다
void beep(bool left, float hz) {
  static int16_t s[2 * 441];
  float phase = 0;
  for (int block = 0; block < 25; block++) {
    for (int i = 0; i < 441; i++) {
      int16_t v = 4000 * sinf(phase);
      phase += 2 * PI * hz / 44100;
      s[2 * i] = left ? v : 0;
      s[2 * i + 1] = left ? 0 : v;
    }
    i2s.write((const uint8_t *)s, sizeof(s));
  }
}
int knob() {  // 0~127, 귀에 자연스럽게 제곱 곡선으로
  int v = 0;
  for (int i = 0; i < 16; i++) v += analogRead(VOLUME);
  v = v / 16 / 32;
  return v * v / 127;
}
void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  i2s.setPins(BCLK, LRC, DIN);
  if (!i2s.begin(I2S_MODE_STD, 44100, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO)) {
    Serial.println("시작 실패: 앰프 통로(I2S)");
    while (true) {
      digitalWrite(LED, !digitalRead(LED));
      delay(100);
    }
  }
  beep(true, 660);   // 왼쪽
  beep(false, 880);  // 오른쪽
  speaker.start(NAME);
  Serial.printf("준비 완료: 휴대전화에서 '%s'를 찾으세요\n", NAME);
}
void loop() {
  static int last = -100;
  int v = knob();
  if (abs(v - last) > 2) {  // 손잡이를 돌렸을 때만 바꿔 휴대전화의 음량 버튼과 다투지 않게 한다
    last = v;
    speaker.set_volume(v);
  }
  digitalWrite(LED, speaker.is_connected() ? HIGH : (millis() / 800) % 2);
  delay(50);
}
