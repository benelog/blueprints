// 인공위성 자세 제어 실험대: 반작용 휠을 돌려 몸체의 방향을 바꾸고 빛을 향하게 한다.
// 보드: Arduino Nano (ATmega328P). Arduino에 포함된 Wire와 EEPROM만 쓴다.
//
// 버튼 1을 짧게 누르기: 왼쪽으로 90° 회전한 뒤 그 방향을 유지한다
// 버튼 1을 1초 이상 누르기: 각운동량 실험. 휠을 300rpm으로 돌렸다가 멈추고 회전대의 마찰을 계산한다
// 버튼 2를 누르기: 가장 밝은 쪽을 향한다
// 작동 중에 아무 버튼이나 누르면 정지한다. 누른 뒤 2초 동안은 손을 떼고 몸체가 멈추기를 기다린다
// 초록 LED: 켜짐은 목표 방향, 느린 깜박임은 대기. 빨간 LED: 켜짐은 휠의 포화, 빠른 깜박임은 전지나 센서의 이상
// 시리얼 모니터(115200, '새 줄')로 보내는 명령. 회전하는 명령은 5초 뒤에 시작하므로 그동안 USB 케이블을 뺀다
//   a180   그 각도만큼 회전(왼쪽이 양수)     b     빛 추적        e     각운동량 실험
//   ?      각도, 휠의 회전수, 빛 센서, 전지  m     휠의 회전 방향 시험    g     마지막 작동의 기록
#include <EEPROM.h>
#include <Wire.h>

// ── 핀 ──
const uint8_t ENC_A = 2, ENC_B = 3;                       // 인코더. 두 핀 모두 외부 인터럽트를 쓴다
const uint8_t BUTTON1 = 4, BUTTON2 = 5;
const uint8_t STBY = 6, BIN1 = 7, BIN2 = 8, PWMB = 9;     // 모터 드라이버의 B 채널
const uint8_t GREEN = 10, RED = 11;
const uint8_t LIGHT[] = {A0, A1, A2, A3};                 // 빛 센서: 앞, 오른쪽, 뒤, 왼쪽
const uint8_t VBAT = A6;                                  // I2C는 A4(SDA), A5(SCL)
// 시험 명령 m에서 휠이 시계 방향으로 돌면 DIR의 부호를, 카운트가 음수이면 ENC의 부호를 바꾼다
const int8_t DIR = 1, ENC = 1;

// ── 실험대와 부품의 값 ──
const float BODY_I = 1.21e-3;                             // 몸체의 관성 모멘트(kg·m²)
const float WHEEL_J = 1.21e-4;                            // 휠의 관성 모멘트(kg·m²)
const float KT = 0.0410, KE = 0.0601, TF = 0.0041;        // 모터의 토크 상수, 역기전력 상수, 마찰 토크(출력축 기준)
const float R_ALL = 7.57;                                 // 모터, 드라이버, 전지, 전선의 저항(Ω)
const float CPR = 48 * 4.4;                               // 휠 한 바퀴의 카운트. A와 B의 모든 에지를 센다
const float VBAT_SCALE = 5.0 / 1023 * 3;                  // 20kΩ과 10kΩ으로 3분의 1로 낮춘 전압
const float LOW_BATTERY = 8.0;                            // V. 전지 하나에 1.0V

// ── 제어의 상수 ──
const uint32_t PERIOD_US = 10000;                         // 제어 주기 10ms
const float DT = 0.01;                                    // 초
const float KP = 2.5;                                     // (°/s)/°  각도 오차 1°마다 더하는 목표 회전 속도
const float KW = 8, KI = 1;                               // 1/s, 1/s²  회전 속도 오차에 대한 이득
const float RATE_MAX = 90;                                // 몸체의 최고 회전 속도(°/s)
const float TORQUE_MAX = 0.012;                           // 휠에 주는 토크의 한계(N·m)
const float WHEEL_MAX = 900;                              // 휠의 최고 회전수(rpm). 이보다 빠르게 하지 않는다
const float BAND = 1;                                     // 목표에 도달한 것으로 보는 오차(°)
const float TEST_RPM = 300;                               // 각운동량 실험의 휠 회전수
const float DEG = 57.29578, RPM = 9.549297;               // 1rad의 각도(°), 1rad/s의 회전수

enum State : uint8_t { IDLE, TURN, SUN, TEST } state = IDLE;
volatile int16_t count = 0;
volatile uint8_t last = 0;
float angle, rate, bias, target, wheel, integral, battery = 0, friction = 0.001;
float sunError, contrast;
bool arrived = false, full = false;
uint16_t low = 0, ticks = 0;
uint8_t errors = 0;
const char *reason = "";
uint32_t nextUs = 0;
float firstRate = 0;                                     // 각운동량 실험에서 0.8초에 측정한 회전 속도(°/s)

// 50ms마다 저장한 기록 160개(8초). 각도(°), 몸체의 회전 속도(2°/s 단위), 휠의 회전수(10rpm 단위)
struct Point { int16_t angle; int8_t rate, wheel; } points[160];
uint8_t used = 0;
const int16_t SAVED = 0x5341;                             // EEPROM에 저장한 값이 있다는 표시

// A나 B가 바뀔 때마다 앞의 상태와 비교해 방향을 정한다
void encoder() {
  static const int8_t STEP[16] = {0, 1, -1, 0, -1, 0, 0, 1, 1, 0, 0, -1, 0, -1, 1, 0};
  uint8_t now = (PIND >> 2) & 3;                          // 비트 0이 A(D2), 비트 1이 B(D3)
  count += STEP[last << 2 | now];
  last = now;
}

// volts가 양수이면 위에서 보아 반시계 방향으로 휠을 돌린다
void motor(float volts) {
  int pwm = constrain((int)(DIR * volts / max(battery, 6.0f) * 255), -255, 255);
  digitalWrite(BIN1, pwm >= 0);
  digitalWrite(BIN2, pwm < 0);
  analogWrite(PWMB, abs(pwm));
}
// 휠에 줄 토크(N·m)를 전압으로 바꾼다. 역기전력과 기어의 마찰을 더해 회전수와 관계없이 같은 토크를 낸다
void torque(float t) {
  float drag = TF * constrain(wheel / 0.5 + t / TF * 4, -1, 1);
  motor(constrain(R_ALL / KT * (t + drag) + KE * wheel, -battery, battery));
}

void saveLog() {
  if (!used) return;
  EEPROM.put(0, SAVED);
  EEPROM.put(2, friction);
  EEPROM.put(6, used);
  EEPROM.put(8, points);
}
void finish(const char *why) {
  if (state == IDLE) { reason = why; return; }
  motor(0);
  digitalWrite(STBY, LOW);                                // 드라이버의 출력을 끊는다. 휠은 마찰로 멈춘다
  reason = why;
  state = IDLE;
  arrived = full = false;
  saveLog();
  nextUs = micros();
}

// ── MPU-6050 ──
const uint8_t MPU = 0x68;
bool writeReg(uint8_t reg, uint8_t value) {
  Wire.beginTransmission(MPU);
  Wire.write(reg);
  Wire.write(value);
  return Wire.endTransmission() == 0;
}
bool startSensor() {
  return writeReg(0x6B, 0x01)                             // 절전 해제, 자이로의 클록 사용
         && writeReg(0x1A, 0x03)                          // 저역 통과 필터 42Hz (지연 약 4.8ms)
         && writeReg(0x1B, 0x08);                         // 자이로 범위 ±500°/s (65.5/°/s)
}
// 회전축(Z)의 회전 속도(°/s). 부품이 있는 면이 위를 향하면 반시계 방향이 양수다
bool readSensor() {
  Wire.beginTransmission(MPU);
  Wire.write(0x47);
  if (Wire.endTransmission(false) != 0 || Wire.requestFrom(MPU, (uint8_t)2) != 2) return false;
  uint8_t high = Wire.read();
  rate = (int16_t)(high << 8 | Wire.read()) / 65.5 - bias;
  return true;
}
// 움직이지 않는 상태에서 1초 동안 자이로 값을 평균한다. 움직이면 false
bool calibrate() {
  float sum = 0, lo = 1000, hi = -1000;
  bias = 0;
  for (uint8_t i = 0; i < 100; i++) {
    if (!readSensor()) return false;
    sum += rate;
    lo = min(lo, rate);
    hi = max(hi, rate);
    delay(10);
  }
  if (hi - lo > 2) return false;
  bias = sum / 100;
  return true;
}

// ── 빛 센서 ── 광저항의 감마가 0.6이므로 전압비의 1/0.6제곱이 밝기에 비례한다
float brightness(uint8_t pin) {
  float v = constrain(analogRead(pin), 1, 1022);
  return pow(v / (1023 - v), 1 / 0.6);
}
// 몸체의 앞에서 본 빛의 방향(°, 왼쪽이 양수)과 대비(0~1)
void readSun() {
  float f = brightness(LIGHT[0]), r = brightness(LIGHT[1]), b = brightness(LIGHT[2]), l = brightness(LIGHT[3]);
  contrast = sqrt((f - b) * (f - b) + (l - r) * (l - r)) / (f + r + b + l);
  sunError = atan2(l - r, f - b) * DEG;
}

void start(State next, float turn) {
  if (!startSensor() || !calibrate()) { finish("움직이고 있거나 센서가 응답하지 않음"); return; }
  if (low > 0) { finish("전지 전압이 낮음"); return; }
  angle = integral = wheel = 0;
  target = turn;
  ticks = used = 0;
  arrived = full = false;
  noInterrupts();
  count = 0;
  interrupts();
  digitalWrite(STBY, HIGH);
  state = next;
  nextUs = micros();
}

// 각도 오차(°)를 줄이도록 몸체에 토크를 준다. 휠에는 같은 크기의 반대 토크가 걸린다
void point(float error) {
  arrived = fabs(error) < (arrived ? 2 * BAND : BAND) && fabs(rate) < 2;
  float t;
  if (arrived) {                                          // 베어링의 마찰보다 작은 토크로 휠을 천천히 감속한다
    integral = 0;
    t = 0.3 * friction * constrain(wheel / 2, -1, 1);
  } else {
    float want = constrain(KP * error, -RATE_MAX, RATE_MAX), e = want - rate;
    integral = constrain(integral + KI * e * DT, -30, 30);
    t = BODY_I / DEG * KW * (e + integral) + friction * constrain(want / 3, -1, 1);
  }
  t = constrain(t, -TORQUE_MAX, TORQUE_MAX);
  // 포화: 휠을 더 빠르게 하는 토크는 줄 수 없다. 최고 회전수의 80%로 느려질 때까지 마찰보다 작은 토크로 감속한다
  full = t * wheel < 0 && fabs(wheel) > (full ? 0.8 : 1) * WHEEL_MAX / RPM;
  if (full) t = 0.3 * friction * (wheel > 0 ? 1 : -1);
  torque(-t);
}

// 0~0.5초 가속, 3초까지 유지, 6초까지 정지. 유지하는 동안 몸체가 느려지는 정도에서 마찰을 구한다
void experiment() {
  float t = ticks * DT, want = (t < 3 ? min(t / 0.5, 1.0) : 0) * TEST_RPM / RPM;
  torque(constrain(WHEEL_J * 25 * (want - wheel), -TORQUE_MAX, TORQUE_MAX));
  if (ticks == 80) firstRate = fabs(rate);
  if (ticks > 100 && ticks <= 280 && fabs(rate) > 20)     // 20°/s보다 느려지면 계산에 넣지 않는다
    friction = constrain((BODY_I + WHEEL_J) * (firstRate - fabs(rate)) / ((ticks - 80) * DT) / DEG, 0.0001, 0.01);
  if (t >= 6) finish("실험 완료");
}

bool stop() { return digitalRead(BUTTON1) == LOW || digitalRead(BUTTON2) == LOW; }
void waitRelease() { while (stop()) delay(10); delay(50); }

void print(const __FlashStringHelper *name, float value, uint8_t digits = 1) {
  Serial.print(name);
  Serial.print(value, digits);
}
void showLog() {
  int16_t saved;
  EEPROM.get(0, saved);
  if (saved != SAVED) { Serial.println(F("기록이 없습니다")); return; }
  EEPROM.get(6, used);
  EEPROM.get(8, points);
  Serial.println(F("시간(초) 각도(°) 몸체(°/s) 휠(rpm)"));
  for (uint8_t i = 0; i < used; i++) {
    print(F(""), i * 0.05, 2);
    print(F(" "), points[i].angle, 0);
    print(F(" "), points[i].rate * 2, 0);
    print(F(" "), points[i].wheel * 10, 0);
    Serial.println();
  }
  print(F("회전대의 마찰 토크(mN·m) "), friction * 1000, 2);
  Serial.println();
}
// 몸체를 손으로 잡고 시험한다. 휠이 위에서 보아 반시계 방향으로 돌고 카운트가 양수이면 배선과 부호가 맞다
void testMotor() {
  count = 0;
  digitalWrite(STBY, HIGH);
  motor(2);
  delay(1000);
  motor(0);
  digitalWrite(STBY, LOW);
  print(F("카운트 "), ENC * count, 0);
  Serial.println();
}
void readCommand() {
  if (!Serial.available()) return;
  char c = Serial.read();
  float value = c == 'a' ? Serial.parseFloat() : 0;
  if (state != IDLE) return;
  switch (c) {
    case 'a': case 'b': case 'e':
      Serial.println(F("5초 안에 케이블을 빼고 손을 떼세요"));
      delay(5000);
      start(c == 'a' ? TURN : c == 'b' ? SUN : TEST, value);
      break;
    case 'm': testMotor(); nextUs = micros(); break;
    case 'g': showLog(); used = 0; nextUs = micros(); break;
    case '?':
      readSun();
      print(F("각도 "), angle);
      print(F("  회전 속도 "), rate);
      print(F("  카운트 "), ENC * count, 0);
      print(F("  빛의 방향 "), sunError, 0);
      print(F("  대비 "), contrast, 2);
      for (uint8_t i = 0; i < 4; i++) print(F(" "), analogRead(LIGHT[i]), 0);
      print(F("  전지 "), battery);
      Serial.print(F("V  "));
      Serial.println(reason);
  }
}

void setup() {
  const uint8_t out[] = {STBY, BIN1, BIN2, PWMB, GREEN, RED};
  for (uint8_t p : out) pinMode(p, OUTPUT);
  pinMode(BUTTON1, INPUT_PULLUP);
  pinMode(BUTTON2, INPUT_PULLUP);
  TCCR1B = (TCCR1B & 0xF8) | 0x01;                        // D9의 PWM 주파수를 31.4kHz로 높인다
  digitalWrite(STBY, LOW);
  last = (PIND >> 2) & 3;
  attachInterrupt(digitalPinToInterrupt(ENC_A), encoder, CHANGE);
  attachInterrupt(digitalPinToInterrupt(ENC_B), encoder, CHANGE);
  Serial.begin(115200);
  Serial.setTimeout(50);
  Wire.begin();
  Wire.setWireTimeout(3000, true);                        // 선이 빠져도 멈추지 않게 한다
  int16_t saved;
  EEPROM.get(0, saved);
  if (saved == SAVED) EEPROM.get(2, friction);
  if (!startSensor()) reason = "센서가 응답하지 않음";
  battery = analogRead(VBAT) * VBAT_SCALE;
  nextUs = micros();
}

void loop() {
  if ((int32_t)(micros() - nextUs) >= 0) {
    nextUs += PERIOD_US;
    if (readSensor()) errors = 0;
    else if (++errors >= 4) { errors = 4; if (state != IDLE) finish("센서를 읽지 못함"); }
    noInterrupts();
    int moved = count;
    if (state != IDLE) count = 0;
    interrupts();
    battery += (analogRead(VBAT) * VBAT_SCALE - battery) * 0.04;  // 시정수 0.25초
    low = battery < LOW_BATTERY ? low + 1 : 0;
    if (low > 200) { low = 200; if (state != IDLE) finish("전지 전압이 낮음"); }
    if (state != IDLE) {
      angle += rate * DT;
      wheel += (ENC * moved / CPR * TWO_PI / DT - wheel) * DT / (0.03 + DT);
      if (state == TURN) point(target - angle);
      else if (state == SUN) {
        readSun();
        point(contrast > 0.15 ? sunError : 0);            // 빛이 고르면 돌지 않는다
      } else experiment();
      if (ticks % 5 == 0 && used < 160)
        points[used++] = {(int16_t)angle, (int8_t)constrain(rate / 2, -127, 127), (int8_t)constrain(wheel * RPM / 10, -127, 127)};
      ticks++;
    }
    bool bad = low >= 200 || errors >= 4;
    digitalWrite(GREEN, state == IDLE ? (millis() / 500) % 2 : arrived);
    digitalWrite(RED, bad ? (millis() / 100) % 2 : full);
  }
  if (stop()) {
    if (state != IDLE) {
      finish("버튼으로 정지");
      waitRelease();
    } else {
      bool second = digitalRead(BUTTON2) == LOW;
      uint32_t since = millis();
      waitRelease();
      bool held = millis() - since > 1000;
      delay(2000);
      start(second ? SUN : held ? TEST : TURN, 90);
    }
    nextUs = micros();
  }
  readCommand();
}
