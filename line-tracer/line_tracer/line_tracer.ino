// 라인 트레이서: 반사형 적외선 센서 5개로 선의 위치를 측정하고 PID 제어로 두 모터의 속도를 바꾼다.
// 보드: Arduino Uno R3 (ATmega328P). 라이브러리는 쓰지 않는다.
//
// 버튼을 한 번 누르면 제자리에서 좌우로 돌며 센서를 보정하고, 다시 누르면 주행한다. 주행 중에 누르면 멈춘다.
// 시리얼 모니터(115200, '새 줄')로 보내는 명령
//   p4  i3  d0.4   이득 변경          b110   기준 PWM 변경
//   s     센서 다섯 개의 값과 오차 출력     g      마지막 주행의 오차 기록 출력(시리얼 플로터용)

// ── 바꿔도 되는 값 ──
float Kp = 4.0;    // PWM/mm      오차 1mm마다 더하는 PWM
float Ki = 3.0;    // PWM/(mm·s)  오차가 1초 동안 쌓인 값에 곱한다
float Kd = 0.4;    // PWM·s/mm    오차가 변하는 속도에 곱한다
int base = 110;    // 직선에서 두 모터에 주는 PWM (0~255)
const int MAX_PWM = 160;  // 7.2V에서 평균 4.5V. 새 알칼라인 건전지(9.6V)에서도 모터에 6V를 넘기지 않는다

// ── 핀 ──
const uint8_t SENSOR[5] = {A4, A3, A2, A1, A0};  // 로봇의 왼쪽부터
const uint8_t PWMA = 9, AIN1 = 7, AIN2 = 8;      // 왼쪽 모터
const uint8_t PWMB = 10, BIN1 = 11, BIN2 = 12;   // 오른쪽 모터
const uint8_t STBY = 6, BUTTON = 2, LED = 13;

// ── 제어 주기와 센서의 위치 ──
const uint32_t PERIOD_US = 5000;  // 제어 주기 5ms (1초에 200번)
const float DT = 0.005;           // 초
const float TF = 0.02;            // 미분의 저역 통과 필터 시간(초)
const float PITCH = 10.16;        // 센서의 간격(mm). 만능기판 구멍 4칸
const float LOST_MM = 30;         // 선을 놓쳤을 때 쓰는 오차(mm)
const float I_MAX = 60;           // 적분 항의 한계(PWM)
const uint16_t LOST_MS = 1000;    // 이 시간 동안 선을 찾지 못하면 정지한다
const float RAMP = 200;           // 출발할 때 1초에 늘리는 기준 PWM

enum State { NEED_CAL, READY, RUN } state = NEED_CAL;
int low[5], high[5];     // 보정에서 얻은 최솟값(흰 바탕)과 최댓값(검은 선)
float integral = 0, slope = 0, last = 0, speed = 0;
bool fresh = true;       // 첫 주기에는 미분하지 않는다
uint16_t lostMs = 0;
uint32_t nextUs = 0;
int8_t history[200];     // 50ms마다 저장한 오차(0.25mm 단위), 10초
uint8_t points = 0, tick = 0;

// pwm이 양수이면 전진, 음수이면 후진한다
void drive(uint8_t pwmPin, uint8_t in1, uint8_t in2, int pwm) {
  digitalWrite(in1, pwm >= 0);
  digitalWrite(in2, pwm < 0);
  analogWrite(pwmPin, abs(pwm));
}
void motors(int left, int right) {
  drive(PWMA, AIN1, AIN2, constrain(left, -MAX_PWM, MAX_PWM));
  drive(PWMB, BIN1, BIN2, constrain(right, -MAX_PWM, MAX_PWM));
}
void stopMotors() {
  motors(0, 0);
  digitalWrite(STBY, LOW);  // 드라이버를 대기 상태로 두어 출력을 끊는다
}

// 선의 위치를 mm로 구한다. 오른쪽이 양수다. 선이 보이지 않으면 false
bool readLine(float &mm) {
  float sum = 0, moment = 0;
  for (uint8_t i = 0; i < 5; i++) {
    int raw = analogRead(SENSOR[i]);
    long v = constrain((long)(raw - low[i]) * 1000 / (high[i] - low[i]), 0L, 1000L);  // 흰색 0, 검은색 1000
    if (v < 80) v = 0;  // 바탕의 얼룩과 잡음 제거
    sum += v;
    moment += v * (i - 2) * PITCH;
  }
  if (sum < 300) return false;
  mm = moment / sum;
  return true;
}

void control() {
  float error;
  bool seen = readLine(error);
  if (seen) {
    lostMs = 0;
    float raw = fresh ? 0 : (error - last) / DT;
    slope += (raw - slope) * DT / (TF + DT);
    integral = constrain(integral + Ki * error * DT, -I_MAX, I_MAX);
  } else {  // 마지막으로 선이 있던 쪽으로 계속 회전한다
    error = last >= 0 ? LOST_MM : -LOST_MM;
    slope = 0;
    lostMs += PERIOD_US / 1000;
  }
  fresh = false;
  last = error;
  speed = min(speed + RAMP * DT, (float)base);
  float turn = Kp * error + integral + Kd * slope;  // 양수이면 오른쪽으로 회전
  motors(lround(speed + turn), lround(speed - turn));

  if (++tick >= 10) {
    tick = 0;
    if (points < 200) history[points++] = (int8_t)lround(error * 4);
  }
  if (lostMs >= LOST_MS) finish();
}

void start() {
  integral = slope = last = speed = 0;
  fresh = true;
  lostMs = points = tick = 0;
  digitalWrite(STBY, HIGH);
  nextUs = micros();
  state = RUN;
}
void finish() {
  stopMotors();
  state = READY;
}

// 선 위에서 좌우로 돌며 센서마다 흰 바탕과 검은 선의 값을 기록한다
void calibrate() {
  for (uint8_t i = 0; i < 5; i++) { low[i] = 1023; high[i] = 0; }
  digitalWrite(STBY, HIGH);
  uint32_t t0 = millis(), t;
  while ((t = millis() - t0) < 2400) {
    int turn = (t < 600 || t >= 1800) ? 60 : -60;  // 오른쪽 0.6초, 왼쪽 1.2초, 오른쪽 0.6초
    motors(turn, -turn);
    for (uint8_t i = 0; i < 5; i++) {
      int raw = analogRead(SENSOR[i]);
      low[i] = min(low[i], raw);
      high[i] = max(high[i], raw);
    }
  }
  stopMotors();
  bool good = true;
  for (uint8_t i = 0; i < 5; i++) {
    Serial.print(i + 1); Serial.print(F(": ")); Serial.print(low[i]); Serial.print(F(" ~ ")); Serial.println(high[i]);
    if (high[i] - low[i] < 200) { good = false; high[i] = low[i] + 200; }
  }
  Serial.println(good ? F("보정 완료") : F("흑백의 차이가 200보다 작은 센서가 있습니다"));
  state = good ? READY : NEED_CAL;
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

void readCommand() {
  if (!Serial.available()) return;
  char c = Serial.read();
  if (c == 'p') Kp = Serial.parseFloat();
  else if (c == 'i') Ki = Serial.parseFloat();
  else if (c == 'd') Kd = Serial.parseFloat();
  else if (c == 'b') { int v = Serial.parseInt(); base = constrain(v, 0, MAX_PWM); }  // constrain은 매크로이므로 값을 먼저 읽는다
  else if (c == 'g') { for (uint8_t i = 0; i < points; i++) Serial.println(history[i] / 4.0); return; }
  else if (c == 's') {
    float mm;
    for (uint8_t i = 0; i < 5; i++) { Serial.print(analogRead(SENSOR[i])); Serial.print(' '); }
    if (readLine(mm)) Serial.println(mm); else Serial.println(F("선이 보이지 않음"));
    return;
  } else return;
  Serial.print(F("p")); Serial.print(Kp); Serial.print(F(" i")); Serial.print(Ki);
  Serial.print(F(" d")); Serial.print(Kd); Serial.print(F(" b")); Serial.println(base);
}

void setup() {
  const uint8_t out[] = {PWMA, AIN1, AIN2, PWMB, BIN1, BIN2, STBY, LED};
  for (uint8_t p : out) pinMode(p, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  TCCR1B = (TCCR1B & 0xF8) | 0x01;  // D9와 D10의 PWM 주파수를 31.4kHz로 높인다
  for (uint8_t i = 0; i < 5; i++) { low[i] = 0; high[i] = 1023; }
  Serial.begin(115200);
  stopMotors();
}

void loop() {
  if (state == RUN) {
    if ((int32_t)(micros() - nextUs) >= 0) {
      nextUs += PERIOD_US;
      control();
    }
    if (pressed()) finish();
    return;
  }
  digitalWrite(LED, state == READY ? HIGH : (millis() / 250) % 2);  // 깜박임: 보정 필요, 켜짐: 주행 준비
  readCommand();
  if (pressed()) {
    delay(500);  // 손을 뗄 시간
    if (state == NEED_CAL) calibrate(); else start();
  }
}
