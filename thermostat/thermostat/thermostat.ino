// 온도 조절기: 서미스터의 온도를 읽어 히터의 출력을 히스테리시스 또는 PID로 정한다.
// 보드: Arduino Uno R3 (ATmega328P). 기본으로 설치되는 EEPROM 라이브러리만 쓴다.
//
// 시리얼 모니터(115200, '새 줄')로 보내는 명령
//   p        PID 제어                      h1.0     폭이 1.0℃인 히스테리시스 제어
//   P40      비례 이득 (%/℃)               I0.04    적분 이득 (%/(℃·초))      D2000   미분 이득 (%·초/℃)
//   c0.3     센서 보정: 측정값에 0.3℃를 더한다
//   f100     시험: 출력을 100%로 고정 (38℃에서 꺼짐)        a   시험을 끝내고 자동 제어로 돌아가기
#include <EEPROM.h>
#include <avr/wdt.h>

const uint8_t SENSOR = A0, KNOB = A1, CLK = 2, DIO = 3, HEATER = 9;

// ── 만든 부품에 맞게 바꾸는 값 ──
const float R_FIXED = 10000, R25 = 10000;                       // R3과 서미스터의 25℃ 저항(Ω)
const float A1K = 3.354016e-3, B1K = 2.569850e-4, C1K = 2.620131e-6, D1K = 6.383091e-8;  // NTCLE100E3103의 온도 계산 계수
const float T_MIN = 24, T_MAX = 35;                             // 조절기의 양 끝에 해당하는 목표 온도(℃)

const float HOT = 40;                    // 이 온도를 넘으면 히터를 끄고 Er3을 표시한다. 전원을 껐다 켜야 풀린다
const uint32_t SLOW = 900000UL;          // 출력이 95% 이상인 채로 15분 동안
const float RISE = 0.5;                  //   0.5℃도 오르지 않으면 Er4를 표시한다
const uint16_t OPEN = 982, SHORT = 41;   // ADC 값의 정상 범위. 약 −35℃보다 낮으면 단선, 117℃보다 높으면 단락으로 판단한다

struct Set { uint16_t mark; bool pid; float width, Kp, Ki, Kd, offset; } set;
const uint16_t MARK = 0x5443;

float temp = 0, target = 28, integral = 0, slope = 0, last = NAN, output = 0;
bool heating = false, hot = false, weak = false;
int fixedOut = -1;                       // 0 이상이면 시험 중인 출력(%)
uint8_t fault = 0, good = 0;
uint32_t tick = 0, knobAt = 0, fullAt = 0;
float fullTemp = 0;
char line[16];
uint8_t len = 0;

// ── 표시 장치 TM1637 ── 두 선으로 한 비트씩 보낸다. HIGH는 핀을 입력으로 바꿔 모듈의 풀업 저항이 만든다
void low(uint8_t p) { pinMode(p, OUTPUT); delayMicroseconds(5); }
void high(uint8_t p) { pinMode(p, INPUT); delayMicroseconds(5); }
void startBit() { low(DIO); low(CLK); }
void stopBit() { low(DIO); high(CLK); high(DIO); }
void sendByte(uint8_t b) {
  for (uint8_t i = 0; i < 8; i++, b >>= 1) {
    if (b & 1) high(DIO); else low(DIO);
    high(CLK);
    low(CLK);
  }
  high(DIO);                             // 아홉 번째 클록에서 표시 장치가 응답한다
  high(CLK);
  low(CLK);
}
const uint8_t DIGIT[10] = {0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F};
const uint8_t C_MARK = 0x39, S_MARK = 0x6D, E_MARK = 0x79, R_MARK = 0x50, MINUS = 0x40, DOT = 0x80;
void show(uint8_t a, uint8_t b, uint8_t c, uint8_t d) {
  startBit(); sendByte(0x40); stopBit();
  startBit(); sendByte(0xC0); sendByte(a); sendByte(b); sendByte(c); sendByte(d); stopBit();
  startBit(); sendByte(0x8A); stopBit();
}
void showTemp(float t) {                 // 28.3C
  int v = constrain((int)lround(t * 10), 0, 999);
  show(v < 100 ? 0 : DIGIT[v / 100], DIGIT[v / 10 % 10] | DOT, DIGIT[v % 10], C_MARK);
}
void showTarget(float t) {               // S28.0
  int v = lround(t * 10);
  show(S_MARK, DIGIT[v / 100], DIGIT[v / 10 % 10] | DOT, DIGIT[v % 10]);
}

// ── 측정 ── 64번 읽어 평균한 값으로 저항의 비율을 구한다. 전원 전압은 분자와 분모에서 약분된다
uint8_t readTemp() {
  uint32_t s = 0;
  for (uint8_t i = 0; i < 64; i++) s += analogRead(SENSOR);
  float raw = s / 64.0;
  if (raw > OPEN) return 1;
  if (raw < SHORT) return 2;
  float x = log(R_FIXED * raw / (1023 - raw) / R25);
  temp = 1 / (A1K + x * (B1K + x * (C1K + x * D1K))) - 273.15 + set.offset;
  return 0;
}
void readKnob() {                        // 0.5℃ 간격. 경계에서 값이 오가지 않도록 0.3℃ 넘게 움직였을 때만 바꾼다
  uint16_t s = 0;
  for (uint8_t i = 0; i < 16; i++) s += analogRead(KNOB);
  float t = T_MIN + (T_MAX - T_MIN) * (s / 16.0) / 1023;
  if (fabs(t - target) <= 0.3) return;
  target = constrain(lround(t * 2) / 2.0, T_MIN, T_MAX);
  knobAt = millis();
}

// ── 제어 ── 1초마다 한 번 부른다. 결과는 0~100%
float pidStep(float dt) {
  float e = target - temp;
  if (isnan(last)) last = temp;
  slope += (-(temp - last) / dt - slope) * dt / (20 + dt);   // 시정수 20초인 저역 통과 필터를 거친 미분
  last = temp;
  float u = set.Kp * e + integral + set.Kd * slope;
  if ((u < 100 || e < 0) && (u > 0 || e > 0)) integral = constrain(integral + set.Ki * e * dt, 0, 100);
  return constrain(u, 0, 100);
}
float hystStep() {
  if (temp <= target - set.width / 2) heating = true;
  else if (temp >= target + set.width / 2) heating = false;
  return heating ? 100 : 0;
}
void restart() { integral = slope = 0; last = NAN; heating = false; weak = false; fullAt = millis(); fullTemp = temp; }

void control() {
  uint8_t bad = readTemp();
  if (bad) { fault = bad; good = 0; restart(); }             // 단선이나 단락: 바로 끈다
  else if (fault && ++good >= 5) fault = 0;                  // 정상값이 5번 이어지면 다시 시작한다
  if (!bad && temp >= HOT) hot = true;
  float u = 0;
  if (!fault && !hot) {
    if (fixedOut >= 0) { u = fixedOut; if (temp >= 38) fixedOut = 0; }
    else u = set.pid ? pidStep(1) : hystStep();
  }
  output = u;
  analogWrite(HEATER, lround(u * 2.55));
  if (u < 95 || temp - fullTemp >= RISE) { fullAt = millis(); fullTemp = temp; if (u < 95) weak = false; }
  if (temp - fullTemp >= RISE) weak = false;
  if (millis() - fullAt >= SLOW) weak = true;                // 경고만 한다. 방이 추울 때에도 나타날 수 있다
}

void display(bool odd) {
  if (hot) { if (odd) show(E_MARK, R_MARK, 0, DIGIT[3]); else showTemp(temp); }
  else if (fault) show(E_MARK, R_MARK, 0, DIGIT[fault]);
  else if (millis() - knobAt < 3000) showTarget(target);
  else if (weak && odd) show(E_MARK, R_MARK, 0, DIGIT[4]);
  else showTemp(temp);
}

void report() {                          // 시리얼 플로터에서 세 값이 곡선으로 나온다
  Serial.print(F("target:")); Serial.print(target, 1);
  Serial.print(F(" temp:")); Serial.print(temp, 2);
  Serial.print(F(" output:")); Serial.print(output, 0);
  if (hot || fault || weak) { Serial.print(F(" error:")); Serial.print(hot ? 3 : fault ? fault : 4); }
  Serial.println();
}

void command() {
  char c = line[0];
  float v = atof(line + 1);
  if (c == 'p') { set.pid = true; restart(); }
  else if (c == 'h') { set.pid = false; if (v >= 0.1 && v <= 5) set.width = v; restart(); }
  else if (c == 'P') set.Kp = constrain(v, 0, 1000);
  else if (c == 'I') set.Ki = constrain(v, 0, 10);
  else if (c == 'D') set.Kd = constrain(v, 0, 50000);
  else if (c == 'c') set.offset = constrain(v, -3, 3);
  else if (c == 'f') { fixedOut = constrain((int)v, 0, 100); restart(); return; }
  else if (c == 'a') { fixedOut = -1; restart(); return; }
  else return;
  EEPROM.put(0, set);
}
void readSerial() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') { line[len] = 0; if (len) command(); len = 0; }
    else if (len < sizeof line - 1) line[len++] = c;
  }
}

void setup() {
  digitalWrite(HEATER, LOW);
  pinMode(HEATER, OUTPUT);
  digitalWrite(CLK, LOW);                // 출력으로 바꾸면 0V가 된다
  digitalWrite(DIO, LOW);
  Serial.begin(115200);
  EEPROM.get(0, set);
  if (set.mark != MARK) set = {MARK, true, 1.0, 40, 0.04, 2000, 0};
  wdt_enable(WDTO_4S);                   // 프로그램이 4초 넘게 멈추면 보드를 다시 시작한다. 그동안 히터는 꺼진다
  tick = millis();
}

void loop() {
  wdt_reset();
  readSerial();
  readKnob();
  if (millis() - tick < 1000) return;
  tick += 1000;
  static bool odd = false;
  odd = !odd;
  control();
  display(odd);
  report();
}
