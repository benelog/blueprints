// 밸런싱 로봇: MPU-6050으로 기울기를 측정하고 PID 제어로 두 모터의 전압을 바꿔 두 바퀴로 균형을 유지한다.
// 보드: Arduino Uno R3 (ATmega328P). Arduino에 포함된 Wire와 EEPROM만 쓴다.
//
// 버튼을 누르면 움직이지 않는 상태에서 자이로의 영점을 측정한다. LED가 켜지면 로봇을 똑바로 세운다.
// 0.5초 동안 2° 안에 있으면 균형 제어를 시작한다. 40°보다 기울거나, 들어 올려져 바퀴가 계속 빠르게 돌거나,
// 전지 전압이 낮거나, 센서를 읽지 못하면 모터를 정지한다. 작동 중에 버튼을 눌러도 정지한다.
// 시리얼 모니터(115200, '새 줄')로 보내는 명령
//   p1  i6  d0.03   기울기 PID의 이득        s14  x8    속도와 위치 이득
//   t0.5   균형을 유지하는 각도(°)            w     이득과 각도 저장(정지 상태)
//   ?      기울기, 회전 속도, 카운트, 전지 전압   m     바퀴의 회전 방향 시험
//   g      마지막 작동의 처음 5초 기록(시리얼 플로터용)
#include <EEPROM.h>
#include <Wire.h>

// ── 바꿔도 되는 값 ──
struct Gains {
  float kp = 1.0;      // V/°       기울기 오차 1°마다 더하는 전압
  float ki = 6.0;      // V/(°·s)   오차가 1초 동안 쌓인 값에 곱한다
  float kd = 0.03;     // V·s/°     기울기가 변하는 속도에 곱한다
  float ks = 14.0;     // °/(m/s)   앞으로 굴러가는 속도만큼 목표 기울기를 뒤로 옮긴다
  float kx = 8.0;      // °/m       출발한 자리에서 멀어진 만큼 목표 기울기를 뒤로 옮긴다
  float target = 0.0;  // °         균형을 유지하는 각도
} g;

// ── 핀 ──
const uint8_t ENC_LA = 2, ENC_RA = 3, ENC_LB = 4, ENC_RB = 5;  // 인코더. A는 외부 인터럽트 핀
const uint8_t STBY = 6, AIN1 = 7, AIN2 = 8, PWMA = 9;          // 오른쪽 모터
const uint8_t PWMB = 10, BIN1 = 11, BIN2 = 12;                 // 왼쪽 모터
const uint8_t LED = 13, VBAT = A0, BUTTON = A1;                // I2C는 A4(SDA), A5(SCL)
// 시험 명령 m에서 뒤로 도는 바퀴가 있으면 그 바퀴의 부호를 바꾼다. 두 모터는 서로 반대쪽을 향해 달려 있다
const int8_t DIR_L = 1, DIR_R = -1;    // 모터에 주는 전압의 부호
const int8_t ENC_L = 1, ENC_R = -1;    // 인코더 카운트의 부호

// ── 로봇과 부품의 값 ──
const float WHEEL_R = 0.040;                    // 바퀴의 반지름(m)
const float CPR = 24 * 20.4087;                 // 바퀴 한 바퀴의 카운트. A의 양쪽 에지만 센다
const float FRICTION = 0.55;                    // 기어와 브러시의 마찰을 이기는 전압(V)
const float VBAT_SCALE = 5.0 / 1023 * 3;        // 20kΩ과 10kΩ으로 3분의 1로 낮춘 전압
const float LOW_BATTERY = 8.0;                  // V. 전지 하나에 1.0V

// ── 제어의 상수 ──
const uint32_t PERIOD_US = 5000;  // 제어 주기 5ms (1초에 200번)
const float DT = 0.005;           // 초
const float TAU = 1.0;            // 상보 필터의 시정수(초)
const float TV = 0.05;            // 속도의 저역 통과 필터 시간(초)
const float REF_MAX = 10;         // 속도와 위치로 옮기는 목표 기울기의 한계(°)
const float I_MAX = 3;            // 적분 항의 한계(V)
const float CUTOFF = 40;          // 이보다 기울면 모터를 정지한다(°)
const float V_MAX = 1.0;          // 이 속도(m/s)가 0.5초 이어지면 들어 올려진 것으로 본다
const float K_YAW = 0.01;         // 두 바퀴의 카운트 차이 1마다 더하는 전압(V)
const float RAD = 57.29578;       // 1rad의 각도(°)

enum State : uint8_t { IDLE, READY, RUN } state = IDLE;
volatile int16_t countL = 0, countR = 0;
float angle, rate, accelAngle, bias, integral, speed, position, battery = 0, yaw;
uint16_t still = 0, waited = 0, fast = 0, low = 0;
uint8_t errors = 0;
const char *reason = "";
uint32_t nextUs = 0;
int8_t logA[250], logU[250];  // 20ms마다 저장한 기울기(0.5° 단위)와 전압(0.1V 단위), 5초
uint8_t points = 0, tick = 0;

// A 신호가 바뀔 때마다 B와 비교해 방향을 정한다
void encoderL() { ((PIND >> 2) ^ (PIND >> 4)) & 1 ? countL++ : countL--; }
void encoderR() { ((PIND >> 3) ^ (PIND >> 5)) & 1 ? countR++ : countR--; }

// volts가 양수이면 앞으로, 음수이면 뒤로 돌린다. 전지 전압이 변해도 같은 전압이 나가도록 PWM을 계산한다
void drive(uint8_t pwmPin, uint8_t in1, uint8_t in2, float volts) {
  int pwm = constrain((int)(volts / max(battery, 6.0f) * 255), -255, 255);
  digitalWrite(in1, pwm >= 0);
  digitalWrite(in2, pwm < 0);
  analogWrite(pwmPin, abs(pwm));
}
void motors(float left, float right) {
  drive(PWMB, BIN1, BIN2, DIR_L * left);
  drive(PWMA, AIN1, AIN2, DIR_R * right);
}
void stopMotors() {
  motors(0, 0);
  digitalWrite(STBY, LOW);  // 드라이버를 대기 상태로 두어 출력을 끊는다
}
void finish(const char *why) {
  stopMotors();
  reason = why;
  state = IDLE;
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
  return writeReg(0x6B, 0x01)     // 절전 해제, 자이로의 클록 사용
         && writeReg(0x1A, 0x03)  // 저역 통과 필터 42~44Hz (지연 약 4.9ms)
         && writeReg(0x1B, 0x08)  // 자이로 범위 ±500°/s (65.5/°/s)
         && writeReg(0x1C, 0x08); // 가속도 범위 ±4g
}
// 기울기의 속도(°/s)와 중력의 방향에서 구한 기울기(°). 기판의 X 화살표가 앞, Y 화살표가 왼쪽을 향한다
bool readSensor() {
  Wire.beginTransmission(MPU);
  Wire.write(0x3B);
  if (Wire.endTransmission(false) != 0 || Wire.requestFrom(MPU, (uint8_t)14) != 14) return false;
  int16_t v[7];  // 가속도 X Y Z, 온도, 자이로 X Y Z
  for (uint8_t i = 0; i < 7; i++) {
    uint8_t high = Wire.read();
    v[i] = (int16_t)(high << 8 | Wire.read());
  }
  rate = v[5] / 65.5 - bias;
  accelAngle = atan2(-(float)v[0], (float)v[2]) * RAD;
  return true;
}
float readBattery() { return analogRead(VBAT) * VBAT_SCALE; }

// 움직이지 않는 상태에서 1초 동안 자이로 값을 평균한다. 흔들리면 false
bool calibrate() {
  float sum = 0, lo = 1000, hi = -1000;
  bias = 0;
  for (uint8_t i = 0; i < 200; i++) {
    if (!readSensor()) return false;
    sum += rate;
    lo = min(lo, rate);
    hi = max(hi, rate);
    delay(5);
  }
  if (hi - lo > 3) return false;
  bias = sum / 200;
  angle = accelAngle;
  return true;
}

void start() {
  integral = speed = position = yaw = 0;
  fast = points = tick = 0;
  noInterrupts();
  countL = countR = 0;
  interrupts();
  digitalWrite(STBY, HIGH);
  state = RUN;
}

void control() {
  noInterrupts();
  int left = countL, right = countR;
  countL = countR = 0;
  interrupts();
  left *= ENC_L;
  right *= ENC_R;
  // 바퀴는 차체에 대해 회전하므로 차체가 기운 속도를 더해야 바닥에서 움직인 거리가 된다
  float moved = ((left + right) / 2.0 / CPR * TWO_PI + rate / RAD * DT) * WHEEL_R;
  position += moved;
  speed += (moved / DT - speed) * DT / (TV + DT);
  yaw += left - right;

  float ref = -constrain(g.ks * speed + g.kx * position, -REF_MAX, REF_MAX);
  float error = angle - g.target - ref;  // 앞으로 기울면 양수
  float volts = g.kp * error + g.kd * rate + integral;
  if (fabs(volts) < battery) integral = constrain(integral + g.ki * error * DT, -I_MAX, I_MAX);  // 한계에 걸리면 적분을 멈춘다
  volts = g.kp * error + g.kd * rate + integral;
  volts += FRICTION * constrain(volts / 0.3, -1, 1);
  float turn = constrain(K_YAW * yaw, -1, 1);
  motors(volts - turn, volts + turn);

  if (++tick >= 4) {
    tick = 0;
    if (points < 250) {
      logA[points] = (int8_t)constrain(angle * 2, -127, 127);
      logU[points++] = (int8_t)constrain(volts * 10, -127, 127);
    }
  }
  fast = fabs(speed) > V_MAX ? fast + 1 : 0;
  if (fabs(angle) > CUTOFF) finish("기울기가 40°를 넘음");
  else if (fast > 100) finish("바퀴가 너무 빠름: 바닥에서 떨어짐");
}

// 바퀴를 띄우고 한 쪽씩 앞으로 0.6초 돌린다. 카운트가 양수이면 배선과 부호가 맞다
void testMotors() {
  for (uint8_t side = 0; side < 2; side++) {
    countL = countR = 0;
    digitalWrite(STBY, HIGH);
    motors(side ? 0 : 2.5, side ? 2.5 : 0);
    delay(600);
    stopMotors();
    Serial.print(side ? F("오른쪽 ") : F("왼쪽 "));
    Serial.println(side ? countR * ENC_R : countL * ENC_L);
    delay(400);
  }
}

bool pressed() {
  static bool was = false;
  static uint32_t since = 0;
  bool now = digitalRead(BUTTON) == LOW;
  if (now == was || millis() - since < 30) return false;  // 30ms 안의 변화는 접점의 튐으로 본다
  since = millis();
  was = now;
  return now;
}

const int16_t SAVED = 0x4243;  // EEPROM에 저장한 값이 있다는 표시
void readCommand() {
  if (!Serial.available()) return;
  char c = Serial.read();
  switch (c) {
    case 'p': g.kp = Serial.parseFloat(); break;
    case 'i': g.ki = Serial.parseFloat(); break;
    case 'd': g.kd = Serial.parseFloat(); break;
    case 's': g.ks = Serial.parseFloat(); break;
    case 'x': g.kx = Serial.parseFloat(); break;
    case 't': g.target = Serial.parseFloat(); break;
    case 'w':  // 저장하는 동안 제어가 멈추므로 정지한 상태에서만 받는다
      if (state == RUN) return;
      EEPROM.put(0, SAVED); EEPROM.put(2, g); Serial.println(F("저장했습니다"));
      break;
    case 'm':
      if (state != RUN) testMotors();
      nextUs = micros();
      return;
    case 'g':
      if (state != RUN) for (uint8_t i = 0; i < points; i++) { Serial.print(logA[i] / 2.0); Serial.print(' '); Serial.println(logU[i] / 10.0); }
      return;
    case '?':
      Serial.print(F("기울기 ")); Serial.print(angle, 1);
      Serial.print(F("  회전 속도 ")); Serial.print(rate, 1);
      Serial.print(F("  카운트 ")); Serial.print(countL * ENC_L); Serial.print(' '); Serial.print(countR * ENC_R);
      Serial.print(F("  전지 ")); Serial.print(battery, 1);
      Serial.print(F("V  ")); Serial.println(reason);
      return;
    default: return;
  }
  Serial.print(F("p")); Serial.print(g.kp); Serial.print(F(" i")); Serial.print(g.ki);
  Serial.print(F(" d")); Serial.print(g.kd, 3); Serial.print(F(" s")); Serial.print(g.ks);
  Serial.print(F(" x")); Serial.print(g.kx); Serial.print(F(" t")); Serial.println(g.target);
}

void setup() {
  const uint8_t out[] = {PWMA, AIN1, AIN2, PWMB, BIN1, BIN2, STBY, LED};
  for (uint8_t p : out) pinMode(p, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  TCCR1B = (TCCR1B & 0xF8) | 0x01;  // D9와 D10의 PWM 주파수를 31.4kHz로 높인다
  stopMotors();
  attachInterrupt(digitalPinToInterrupt(ENC_LA), encoderL, CHANGE);
  attachInterrupt(digitalPinToInterrupt(ENC_RA), encoderR, CHANGE);
  Serial.begin(115200);
  Serial.setTimeout(50);
  Wire.begin();
  Wire.setWireTimeout(3000, true);  // 선이 빠져도 멈추지 않게 한다
  int16_t saved;
  EEPROM.get(0, saved);
  if (saved == SAVED) EEPROM.get(2, g);
  if (!startSensor()) reason = "센서가 응답하지 않음";
  battery = readBattery();
  nextUs = micros();
}

void loop() {
  if ((int32_t)(micros() - nextUs) >= 0) {
    nextUs += PERIOD_US;
    if (readSensor()) {
      errors = 0;
      float k = TAU / (TAU + DT);
      angle = k * (angle + rate * DT) + (1 - k) * accelAngle;  // 상보 필터
    } else if (++errors >= 4) {
      errors = 4;
      if (state != IDLE) finish("센서를 읽지 못함");
    }
    battery += (readBattery() - battery) * 0.02;  // 시정수 0.25초
    low = battery < LOW_BATTERY ? low + 1 : 0;
    if (low > 400) {
      low = 400;
      if (state != IDLE) finish("전지 전압이 낮음");
    }
    if (state == RUN) control();
    else if (state == READY) {
      still = fabs(angle - g.target) < 2 && fabs(rate) < 20 ? still + 1 : 0;
      if (still >= 100) start();
      else if (++waited > 6000) finish("30초 안에 세우지 않음");
    }
    // 느린 깜박임: 대기, 빠른 깜박임: 전지나 센서의 이상, 켜짐: 세우면 출발하거나 작동 중
    digitalWrite(LED, state != IDLE ? HIGH : (millis() / (low >= 400 || errors >= 4 ? 100 : 500)) % 2);
  }
  if (pressed()) {
    if (state != IDLE) finish("버튼으로 정지");
    else {
      delay(500);  // 손을 뗄 시간
      still = waited = 0;
      if (startSensor() && calibrate() && low < 400) state = READY;
      else reason = "흔들렸거나 센서, 전지를 확인";
      nextUs = micros();
    }
  }
  readCommand();
}
