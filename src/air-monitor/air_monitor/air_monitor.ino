// CO2·온습도 측정기: SCD41로 측정하고 OLED와 LED로 알린다.
// 보드: "ESP32 Dev Module", Arduino ESP32 코어 4.0.0. 라이브러리: U8g2
#include <Wire.h>
#include <U8g2lib.h>

// ── 바꿔도 되는 값 ──
const int VENTILATE = 1000;       // 노랑 LED가 켜지는 농도(ppm)
const int BAD = 1500;             // 빨강 LED가 켜지는 농도(ppm)
const int OUTDOOR = 430;          // 보정할 때 바깥 공기로 볼 농도(ppm)
const uint32_t GRAPH_MS = 60000;  // 그래프 한 칸의 간격. 1분이면 약 2시간이 보인다

// ── 핀 ──
const int SDA_PIN = 21, SCL_PIN = 22;
const int GREEN = 25, YELLOW = 26, RED = 27, BUTTON = 23;

U8G2_SSD1306_128X64_NONAME_F_HW_I2C screen(U8G2_R0, U8X8_PIN_NONE);
const uint8_t SENSOR = 0x62;
int co2 = 0;
float temperature = 0, humidity = 0;
uint16_t history[128];
int points = 0;
bool graph = false;
uint32_t lastGraph = 0, lastData = 0, startedAt = 0;

// SCD41은 숫자 두 바이트마다 검사값(CRC)을 붙여 보낸다. 전선 잡음으로 틀어진 값을 걸러낸다.
uint8_t crc8(uint8_t a, uint8_t b) {
  uint8_t crc = 0xFF, data[2] = {a, b};
  for (uint8_t d : data) {
    crc ^= d;
    for (int i = 0; i < 8; i++) crc = crc & 0x80 ? (crc << 1) ^ 0x31 : crc << 1;
  }
  return crc;
}
bool command(uint16_t code) {
  Wire.beginTransmission(SENSOR);
  Wire.write(code >> 8);
  Wire.write(code & 0xFF);
  return Wire.endTransmission() == 0;
}
bool readWords(uint16_t *out, int count) {
  if (Wire.requestFrom(SENSOR, (uint8_t)(count * 3)) != count * 3) return false;
  for (int i = 0; i < count; i++) {
    uint8_t a = Wire.read(), b = Wire.read(), c = Wire.read();
    if (crc8(a, b) != c) return false;
    out[i] = a << 8 | b;
  }
  return true;
}
bool measure() {
  uint16_t w[3];
  if (!command(0xE4B8)) return false;  // 새 값이 준비됐는지 묻기
  delay(1);
  if (!readWords(w, 1) || (w[0] & 0x07FF) == 0) return false;
  if (!command(0xEC05)) return false;  // 측정값 읽기
  delay(1);
  if (!readWords(w, 3)) return false;
  co2 = w[0];
  temperature = -45 + 175.0f * w[1] / 65535;
  humidity = 100.0f * w[2] / 65535;
  return true;
}
void message(const char *a, const char *b) {
  screen.clearBuffer();
  screen.setFont(u8g2_font_unifont_t_korean2);
  screen.drawUTF8(0, 26, a);
  screen.drawUTF8(0, 50, b);
  screen.sendBuffer();
}
// 바깥 공기를 기준으로 센서를 보정한다 (강제 재보정, FRC)
void calibrate() {
  if (millis() - startedAt < 180000) {
    message("바깥에서 3분", "기다린 뒤 다시");
    delay(2500);
    return;
  }
  message("보정 중", "가까이 가지 마세요");
  command(0x3F86);  // 측정 멈춤
  delay(500);
  uint8_t hi = OUTDOOR >> 8, lo = OUTDOOR & 0xFF;
  Wire.beginTransmission(SENSOR);
  Wire.write(0x36);
  Wire.write(0x2F);
  Wire.write(hi);
  Wire.write(lo);
  Wire.write(crc8(hi, lo));
  Wire.endTransmission();
  delay(400);
  uint16_t r = 0xFFFF;
  bool ok = readWords(&r, 1) && r != 0xFFFF;
  if (ok) Serial.printf("보정 완료: %d ppm 만큼 고침\n", (int)r - 0x8000);
  message(ok ? "보정 완료" : "보정 실패", "");
  delay(2000);
  command(0x21B1);
}
void showLight() {
  digitalWrite(GREEN, co2 > 0 && co2 < VENTILATE);
  digitalWrite(YELLOW, co2 >= VENTILATE && co2 < BAD);
  digitalWrite(RED, co2 >= BAD);
}
void show() {
  char t[32];
  screen.clearBuffer();
  if (graph) {
    int top = 1500;
    for (int i = 0; i < points; i++) top = max(top, (int)history[i]);
    for (int i = 0; i < points; i++) {
      int h = constrain(map(history[i], 400, top, 1, 46), 1, 46);
      screen.drawVLine(i, 63 - h, h);
    }
    int y = 63 - map(VENTILATE, 400, top, 1, 46);
    for (int x = 0; x < 128; x += 4) {
      screen.setDrawColor(2);  // 막대 위에서도 보이게 색을 뒤집어 그린다
      screen.drawPixel(x, y);
    }
    screen.setDrawColor(1);
    screen.setFont(u8g2_font_6x12_tf);
    snprintf(t, sizeof(t), "%d ppm  (max %d)", co2, top);
    screen.drawStr(0, 10, t);
  } else {
    screen.setFont(u8g2_font_logisoso32_tn);
    snprintf(t, sizeof(t), "%d", co2);
    screen.drawStr(0, 34, t);
    screen.setFont(u8g2_font_6x12_tf);
    screen.drawStr(104, 34, "ppm");
    screen.setFont(u8g2_font_unifont_t_korean2);
    screen.drawUTF8(94, 14, co2 < VENTILATE ? "좋음" : co2 < BAD ? "환기" : "나쁨");
    screen.setFont(u8g2_font_7x14_tf);
    snprintf(t, sizeof(t), "%.1f\xb0" "C   %.0f%%", temperature, humidity);
    screen.drawStr(0, 60, t);
  }
  screen.sendBuffer();
}
void setup() {
  Serial.begin(115200);
  for (int p : {GREEN, YELLOW, RED}) pinMode(p, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  for (int p : {GREEN, YELLOW, RED}) {  // LED 배선 확인
    digitalWrite(p, HIGH);
    delay(300);
    digitalWrite(p, LOW);
  }
  Wire.begin(SDA_PIN, SCL_PIN);
  screen.begin();
  Wire.beginTransmission(SENSOR);
  if (Wire.endTransmission() != 0) {
    message("센서가 없습니다", "배선 확인");
    Serial.println("시작 실패: SCD41");
  } else {
    message("측정 준비 중", "5초 기다리세요");
    Serial.println("준비 완료");
  }
  command(0x3F86);  // 전원을 켠 채 다시 시작한 경우를 위해 한 번 멈춘다
  delay(500);
  command(0x21B1);  // 5초마다 측정 시작
  startedAt = lastData = millis();
}
void loop() {
  static uint32_t pressed = 0;
  if (digitalRead(BUTTON) == LOW) {
    if (!pressed) pressed = millis();
    if (millis() - pressed > 5000) {
      calibrate();
      while (digitalRead(BUTTON) == LOW) delay(10);
      pressed = 0;
    }
  } else if (pressed) {
    if (millis() - pressed > 30) {
      graph = !graph;
      if (co2) show();
    }
    pressed = 0;
  }
  static uint32_t asked = 0;
  if (millis() - asked > 500) {
    asked = millis();
    if (measure()) {
      lastData = millis();
      if (points == 0 || millis() - lastGraph >= GRAPH_MS) {
        lastGraph = millis();
        if (points == 128) memmove(history, history + 1, sizeof(history) - sizeof(history[0]));
        else points++;
        history[points - 1] = co2;
      }
      Serial.printf("CO2 %d ppm, %.1f C, %.0f %%\n", co2, temperature, humidity);
      showLight();
      show();
    } else if (millis() - lastData > 20000) {
      lastData = millis();
      message("측정값이 없음", "센서 배선 확인");
    }
  }
  delay(10);
}
