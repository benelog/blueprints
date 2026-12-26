// 소형 풍동: 로드셀 두 개와 차압 센서를 읽어 풍속, 양력, 항력, 계수를 계산하고 팬의 PWM을 정한다.
// 보드: Arduino Uno R3 (ATmega328P). 기본으로 설치되는 Wire와 EEPROM 라이브러리만 쓴다.
//
// 시리얼 모니터(115200, '새 줄')로 보내는 명령
//   t        영점: 팬을 멈춘 상태에서 두 힘과 차압을 0으로 맞춘다 (약 3초)
//   L5.42    보정: 양력 방향으로 5.42g의 추를 매단 상태에서 보낸다      D5.42   항력 방향의 보정
//   m        10초 동안의 평균과 표준 편차, 양력 계수와 항력 계수를 출력
//   f60      조절기 대신 팬의 듀티를 60%로 고정       f0   팬 정지       k   조절기로 돌아가기
#include <Wire.h>
#include <EEPROM.h>

// ── 만든 치수에 맞게 바꾸는 값 ──
const float WING_AREA = 0.0021;    // 날개의 넓이(m²): 0.060 × 0.035
const float RATIO = 5.0625;        // 수축비: (180 ÷ 80)²
const float RHO = 1.2;             // 공기의 밀도(kg/m³)

// ── 핀 ──
const uint8_t TACH = 2, SCK_PIN = 3, DT_LIFT = 4, DT_DRAG = 5, FAN = 9, KNOB = A0;
const uint8_t SDP = 0x25;          // SDP810의 I2C 주소
const uint16_t TOP = 320;          // 16MHz ÷ (2 × 320) = 25kHz

struct Cal { uint16_t mark; float lift, drag; } cal;  // 1g에 해당하는 ADC 값
const uint16_t MARK = 0x5754;
const float NOMINAL = 12900;       // 보정 전의 어림값: 정격 100g에서 0.6mV/V, 이득 128로 계산

long rawL, rawD, zeroL = 0, zeroD = 0;
float rawP = 0, zeroP = 0;
int fixedDuty = -1;                // -1이면 조절기를 따른다
volatile uint16_t pulses = 0;
uint32_t rpmFrom = 0;
int rpm = 0;
uint8_t lines = 0;

void onPulse() { pulses++; }

// Q1이 켜지면 PWM 선이 0V가 된다. 타이머의 출력을 반전시켜 OCR1A가 팬의 듀티가 되게 한다
void setFan(int percent) { OCR1A = (uint32_t)TOP * constrain(percent, 0, 100) / 100; }
void fanBegin() {
  pinMode(FAN, OUTPUT);
  TCCR1A = _BV(COM1A1) | _BV(COM1A0) | _BV(WGM11);
  TCCR1B = _BV(WGM13) | _BV(CS10);
  ICR1 = TOP;
  setFan(0);
}
int knobDuty() {  // 왼쪽 끝의 3%에서는 정지, 나머지는 10~100%
  float k = analogRead(KNOB) / 1023.0;
  return k < 0.03 ? 0 : lround(10 + 90 * (k - 0.03) / 0.97);
}

// HX711 두 개를 같은 클록으로 읽는다. 클록이 60µs 이상 HIGH이면 절전 상태가 되므로 읽는 동안 인터럽트를 막는다
bool readCells() {
  if (digitalRead(DT_LIFT) || digitalRead(DT_DRAG)) return false;
  uint32_t a = 0, b = 0;
  noInterrupts();
  for (uint8_t i = 0; i < 25; i++) {  // 25번째 펄스는 다음 변환의 이득을 128로 정한다
    digitalWrite(SCK_PIN, HIGH);
    delayMicroseconds(1);
    digitalWrite(SCK_PIN, LOW);
    delayMicroseconds(1);
    if (i < 24) {
      a = a << 1 | digitalRead(DT_LIFT);
      b = b << 1 | digitalRead(DT_DRAG);
    }
  }
  interrupts();
  rawL = (int32_t)(a << 8) >> 8;  // 24비트 2의 보수를 32비트로 늘린다
  rawD = (int32_t)(b << 8) >> 8;
  return true;
}

uint8_t crc8(uint8_t x, uint8_t y) {
  uint8_t c = 0xFF, v[2] = {x, y};
  for (uint8_t k = 0; k < 2; k++) {
    c ^= v[k];
    for (uint8_t i = 0; i < 8; i++) c = c & 0x80 ? c << 1 ^ 0x31 : c << 1;
  }
  return c;
}
bool pressureBegin() {
  Wire.beginTransmission(SDP);
  Wire.write(0x36);  // 0x3615: 차압, 읽을 때까지의 평균
  Wire.write(0x15);
  return Wire.endTransmission() == 0;
}
bool readPressure() {
  if (Wire.requestFrom(SDP, (uint8_t)9) != 9) return false;
  uint8_t d[9];
  for (uint8_t i = 0; i < 9; i++) d[i] = Wire.read();
  if (crc8(d[0], d[1]) != d[2] || crc8(d[6], d[7]) != d[8]) return false;
  rawP = (float)(int16_t)(d[0] << 8 | d[1]) / (int16_t)(d[6] << 8 | d[7]);  // 뒤의 값이 1Pa에 해당하는 크기
  return true;
}

// 측정값을 한 번 새로 읽는다. 1초에 10번 갱신된다
bool sample() {
  uint32_t t0 = millis();
  while (!readCells()) if (millis() - t0 > 500) { Serial.println(F("HX711의 응답 없음")); return false; }
  if (!readPressure()) { Serial.println(F("차압 센서의 응답 없음")); return false; }
  return true;
}
float liftG() { return (rawL - zeroL) / cal.lift; }
float dragG() { return (rawD - zeroD) / cal.drag; }
float dynamicP() { return max(0.0f, (rawP - zeroP) / (1 - 1 / (RATIO * RATIO))); }  // 시험부의 동압(Pa)

bool averageRaw(uint8_t n, float &l, float &d, float &p) {
  l = d = p = 0;
  for (uint8_t i = 0; i < n; i++) {
    if (!sample()) return false;
    l += rawL; d += rawD; p += rawP;
  }
  l /= n; d /= n; p /= n;
  return true;
}
void tare() {
  if (OCR1A) { Serial.println(F("팬을 멈춘 뒤 영점을 맞춥니다")); return; }
  float l, d, p;
  if (!averageRaw(30, l, d, p)) return;
  zeroL = lround(l); zeroD = lround(d); zeroP = p;
  Serial.println(F("영점 완료"));
}
void calibrate(bool lift, float grams) {
  if (grams < 1 || grams > 100) { Serial.println(F("추의 질량은 1~100g입니다")); return; }
  float l, d, p;
  if (!averageRaw(30, l, d, p)) return;
  float k = (lift ? l - zeroL : d - zeroD) / grams;
  if (fabs(k) < NOMINAL / 3) { Serial.println(F("값의 변화가 작습니다. 추의 방향과 배선을 확인하세요")); return; }
  (lift ? cal.lift : cal.drag) = k;
  EEPROM.put(0, cal);
  Serial.print(F("1g의 값: ")); Serial.println(k);
}
void measure() {
  float s[3] = {0, 0, 0}, q2[2] = {0, 0};
  const uint8_t N = 100;
  for (uint8_t i = 0; i < N; i++) {
    if (!sample()) return;
    float l = liftG(), d = dragG();
    s[0] += l; s[1] += d; s[2] += dynamicP();
    q2[0] += l * l; q2[1] += d * d;
  }
  float l = s[0] / N, d = s[1] / N, q = s[2] / N, qS = q * WING_AREA / 0.00980665;
  Serial.print(F("풍속 ")); Serial.print(sqrt(2 * q / RHO)); Serial.print(F("m/s, 동압 ")); Serial.print(q);
  Serial.print(F("Pa, 양력 ")); Serial.print(l, 3); Serial.print(F("±")); Serial.print(sqrt(max(0.0f, q2[0] / N - l * l)), 3);
  Serial.print(F("g, 항력 ")); Serial.print(d, 3); Serial.print(F("±")); Serial.print(sqrt(max(0.0f, q2[1] / N - d * d)), 3);
  Serial.print(F("g"));
  if (q > 1) {
    Serial.print(F(", CL ")); Serial.print(l / qS, 3); Serial.print(F(", CD ")); Serial.print(d / qS, 3);
  }
  Serial.println();
}

void readCommand() {
  if (!Serial.available()) return;
  char c = Serial.read();
  if (c == 't') tare();
  else if (c == 'm') measure();
  else if (c == 'L' || c == 'D') { float g = Serial.parseFloat(); calibrate(c == 'L', g); }
  else if (c == 'f') { int v = Serial.parseInt(); fixedDuty = constrain(v, 0, 100); }  // constrain은 매크로이므로 값을 먼저 읽는다
  else if (c == 'k') fixedDuty = -1;
}

void setup() {
  fanBegin();
  pinMode(SCK_PIN, OUTPUT);
  digitalWrite(SCK_PIN, LOW);
  pinMode(DT_LIFT, INPUT);
  pinMode(DT_DRAG, INPUT);
  pinMode(TACH, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(TACH), onPulse, FALLING);
  Serial.begin(115200);
  Wire.begin();
  delay(30);  // 차압 센서가 준비되는 시간 25ms
  if (!pressureBegin()) Serial.println(F("차압 센서를 찾지 못함"));
  delay(20);
  EEPROM.get(0, cal);
  if (cal.mark != MARK) { cal.mark = MARK; cal.lift = cal.drag = NOMINAL; Serial.println(F("보정이 필요합니다: t, L, D")); }
  tare();
}

void loop() {
  readCommand();
  setFan(fixedDuty < 0 ? knobDuty() : fixedDuty);
  if (!sample()) { delay(500); pressureBegin(); return; }
  if (++lines < 5) return;  // 0.5초마다 한 줄 출력
  lines = 0;
  uint32_t now = millis();
  noInterrupts();
  uint16_t n = pulses;
  pulses = 0;
  interrupts();
  rpm = 30000UL * n / (now - rpmFrom);  // 한 바퀴에 펄스 2개
  rpmFrom = now;
  float q = dynamicP();
  Serial.print(F("rpm:")); Serial.print(rpm);
  Serial.print(F(" V:")); Serial.print(sqrt(2 * q / RHO));
  Serial.print(F(" lift:")); Serial.print(liftG(), 2);
  Serial.print(F(" drag:")); Serial.println(dragG(), 2);
}
