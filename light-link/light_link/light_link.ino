// ESP32 빛 통신기: 글자를 LED의 깜박임으로 보내고, 확인 응답이 없으면 다시 보낸다.
// 보드: "ESP32 Dev Module", Arduino ESP32 코어 4.0.0. 추가 라이브러리는 필요 없다. 두 대에 같은 프로그램을 넣는다.

// ── 두 대가 같아야 하는 값 ──
const uint32_t CHIP_US = 1000;  // 반 비트의 길이. 1000이면 1초에 500비트
const int MAX_DATA = 12;        // 프레임 하나에 담는 최대 바이트

// ── 바꿔도 되는 값 ──
const char *BUTTON_TEXT = "버튼으로 보낸 글자";
const int MIN_SWING = 12;       // 밝을 때와 어두울 때의 ADC 차이가 이보다 작으면 신호로 보지 않는다
const int MAX_TRIES = 8;        // 프레임 하나를 보내는 최대 횟수

// ── 핀 ──
const int SENSOR = 34, TX_LED = 19, OK_LED = 21, RETRY_LED = 22, BUTTON = 23;

// ── 수신: 반 비트마다 5번 측정하고, 파형이 안정된 뒤의 3번만 더한다 ──
const int PER_CHIP = 5, SKIP = 2, USED = PER_CHIP - SKIP;
const uint32_t SAMPLE_US = CHIP_US / PER_CHIP;
const uint32_t RING = 128;

// 시작 표시: 길이 13의 바커 부호. 켜짐이 5번 이어지므로 맨체스터 부호의 자료와 겹치지 않는다
const int SYNC_LEN = 13;
const uint8_t SYNC[SYNC_LEN] = {1, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1};
const int SYNC_WRONG = 1;       // 이만큼 틀려도 시작 표시로 인정한다. 자료와는 항상 2칸 이상 다르다
const int SYNC_SAMPLES = SYNC_LEN * PER_CHIP;

// 프레임: 시작 표시 | 머리 1바이트(종류 2비트, 번호 1비트, 고정값 1, 길이 4비트) | 자료 0~12바이트 | CRC 1바이트
enum { HELLO = 1, DATA = 2, ACK = 3, AIM = 0 };
const int TURN_MS = 10;         // 받은 뒤 응답을 보내기까지 쉬는 시간
const int ACK_WAIT_MS = 40;     // 응답의 시작 표시를 기다리는 시간

struct Frame {
  uint8_t type, seq, len;
  uint8_t data[MAX_DATA];
  int swing;                    // 시작 표시에서 측정한 밝기 차이(ADC 값)
  int margin;                   // 비트마다 앞뒤 절반의 차이 가운데 가장 작은 값
};

uint16_t ring[RING];
uint32_t total = 0;             // 지금까지 측정한 횟수
uint32_t nextSample = 0;
uint32_t okUntil = 0, retryUntil = 0;
uint8_t txSeq = 0;
int lastSeq = -1;               // 마지막으로 받은 자료의 번호. -1이면 아직 없음
bool linked = false;            // 상대가 번호를 맞췄는지
uint32_t crcErrors = 0;
String typed, line;

// [codec]
uint8_t crc8(const uint8_t *data, size_t n) {
  uint8_t crc = 0x00;
  while (n--) {
    crc ^= *data++;
    for (int i = 0; i < 8; i++) crc = crc & 0x80 ? (crc << 1) ^ 0x07 : crc << 1;
  }
  return crc;
}
// [/codec]

void lamp(int pin, uint32_t &until) {
  digitalWrite(pin, HIGH);
  until = millis() + 300;
}

// ── 측정 ──
void takeSample() {
  if ((int32_t)(micros() - nextSample) > (int32_t)(2 * SAMPLE_US)) {  // 글자를 출력하느라 늦었으면 새로 시작한다
    total = 0;
    nextSample = micros();
  }
  while ((int32_t)(micros() - nextSample) < 0) {}
  nextSample += SAMPLE_US;
  ring[total++ % RING] = analogRead(SENSOR);
  uint32_t now = millis();
  if ((int32_t)(now - okUntil) >= 0) digitalWrite(OK_LED, LOW);
  if ((int32_t)(now - retryUntil) >= 0) digitalWrite(RETRY_LED, LOW);
}

// 반 비트 하나의 밝기 합. start는 그 반 비트의 첫 측정 번호
int chipSum(uint32_t start) {
  while (total < start + PER_CHIP) takeSample();
  int sum = 0;
  for (int i = SKIP; i < PER_CHIP; i++) sum += ring[(start + i) % RING];
  return sum;
}

// 방금 측정한 값으로 시작 표시가 끝났으면 밝을 때와 어두울 때의 차이, 아니면 0
int syncSwing() {
  if (total < (uint32_t)SYNC_SAMPLES) return 0;
  uint32_t start = total - SYNC_SAMPLES;
  int c[SYNC_LEN], on = 0, off = 0, ones = 0;
  for (int k = 0; k < SYNC_LEN; k++) {
    c[k] = chipSum(start + k * PER_CHIP);
    if (SYNC[k]) { on += c[k]; ones++; } else off += c[k];
  }
  int high = on / ones, low = off / (SYNC_LEN - ones), middle = (high + low) / 2;
  if (high - low < MIN_SWING * USED) return 0;
  int wrong = 0;
  for (int k = 0; k < SYNC_LEN; k++) wrong += (c[k] > middle) != (SYNC[k] == 1);
  if (wrong > SYNC_WRONG) return 0;
  return (high - low) / USED;
}

// 맨체스터 부호: 어두움→밝음은 1, 밝음→어두움은 0
void readByte(uint32_t &at, uint8_t &out, int &margin) {
  out = 0;
  for (int i = 0; i < 8; i++) {
    int first = chipSum(at), second = chipSum(at + PER_CHIP);
    out = out << 1 | (second > first);
    margin = min(margin, abs(second - first) / USED);
    at += 2 * PER_CHIP;
  }
}

// 시작 표시를 기다린다. waitMs가 지나면 -1, CRC가 틀리면 0, 맞으면 1
int receiveFrame(Frame &f, uint32_t waitMs) {
  uint32_t t0 = millis();
  do {
    takeSample();
    int best = syncSwing();
    if (!best) continue;
    uint32_t at = total;        // 자료가 시작되는 측정 번호
    for (int i = 1; i < PER_CHIP; i++) {  // 차이가 가장 큰 위치로 시각을 맞춘다
      takeSample();
      int s = syncSwing();
      if (s > best) { best = s; at = total; }
    }
    uint8_t buf[MAX_DATA + 1], crc;
    f.swing = best;
    f.margin = 4095;
    readByte(at, buf[0], f.margin);
    f.type = buf[0] >> 6;
    f.seq = buf[0] >> 5 & 1;
    f.len = buf[0] & 15;
    if (!(buf[0] & 16) || f.len > MAX_DATA) { crcErrors++; return 0; }  // 머리가 손상되어 길이를 알 수 없다
    for (int i = 0; i < f.len; i++) readByte(at, buf[1 + i], f.margin);
    readByte(at, crc, f.margin);
    memcpy(f.data, buf + 1, f.len);
    if (crc8(buf, f.len + 1) != crc) { crcErrors++; return 0; }
    return 1;
  } while (millis() - t0 < waitMs);
  return -1;
}

// ── 송신 ──
uint32_t nextChip;
void sendChip(bool on) {
  digitalWrite(TX_LED, on);
  nextChip += CHIP_US;
  while ((int32_t)(micros() - nextChip) < 0) {}
}

void sendByte(uint8_t b) {
  for (int i = 7; i >= 0; i--) {
    bool bit = b >> i & 1;
    sendChip(!bit);
    sendChip(bit);
  }
}

void sendFrame(uint8_t type, uint8_t seq, const uint8_t *data, uint8_t len) {
  uint8_t buf[MAX_DATA + 1];
  buf[0] = type << 6 | seq << 5 | 16 | len;
  memcpy(buf + 1, data, len);
  nextChip = micros();
  for (int k = 0; k < SYNC_LEN; k++) sendChip(SYNC[k]);
  for (int i = 0; i <= len; i++) sendByte(buf[i]);
  sendByte(crc8(buf, len + 1));
  digitalWrite(TX_LED, LOW);
  total = 0;                    // 보내는 동안의 측정값을 버리고 다시 듣는다
  nextSample = micros();
}

// 받은 프레임을 처리한다. 이미 받은 번호이면 화면에 쓰지 않고 응답만 다시 보낸다
void accept(const Frame &f) {
  if (f.type == AIM) {
    lamp(OK_LED, okUntil);
    Serial.printf("조준: 밝기 차이 %d\n", f.swing);
    return;
  }
  if (f.type == ACK) return;
  bool fresh = f.type == HELLO || f.seq != lastSeq;
  delay(TURN_MS);
  sendFrame(ACK, f.seq, nullptr, 0);
  lamp(OK_LED, okUntil);
  if (f.type == HELLO) { lastSeq = -1; line = ""; return; }
  if (!fresh) return;
  lastSeq = f.seq;
  for (int i = 0; i < f.len; i++) {
    if (f.data[i] != '\n') { line += (char)f.data[i]; continue; }
    Serial.printf("받음: %s (밝기 차이 %d, 여유 %d, CRC 오류 %lu)\n", line.c_str(), f.swing, f.margin, (unsigned long)crcErrors);
    line = "";
  }
}

void damaged() {
  lamp(RETRY_LED, retryUntil);
  Serial.println("오류: CRC가 맞지 않아 버림");
}

// 응답을 기다린다. 기다리는 동안 상대의 자료가 오면 먼저 받는다
bool waitAck(uint8_t seq, uint32_t ms) {
  uint32_t t0 = millis();
  Frame f;
  while (millis() - t0 < ms) {
    int r = receiveFrame(f, ms - (millis() - t0));
    if (r < 0) return false;
    if (r == 0) { damaged(); continue; }
    if (f.type == ACK && f.seq == seq) return true;
    if (f.type != ACK) { accept(f); t0 = millis(); }
  }
  return false;
}

// 프레임 하나를 응답이 올 때까지 보낸다. 시도한 횟수를, 끝내 응답이 없으면 0을 돌려준다
int deliver(uint8_t type, uint8_t seq, const uint8_t *data, uint8_t len) {
  for (int n = 1; n <= MAX_TRIES; n++) {
    sendFrame(type, seq, data, len);
    if (waitAck(seq, ACK_WAIT_MS)) { lamp(OK_LED, okUntil); return n; }
    lamp(RETRY_LED, retryUntil);
    Serial.printf("응답 없음: %d번째 시도\n", n);
    if (waitAck(seq, random(10, 150))) return n;  // 두 대가 동시에 보냈을 때 다시 겹치지 않게 쉬는 시간을 다르게 한다
  }
  return 0;
}

void sendMessage(String text) {
  text += '\n';
  if (!linked && !deliver(HELLO, 0, nullptr, 0)) { Serial.println("실패: 상대의 응답이 없습니다"); return; }
  linked = true;
  int frames = 0, tries = 0;
  uint32_t t0 = millis();
  for (size_t i = 0; i < text.length(); i += MAX_DATA) {
    uint8_t n = min((size_t)MAX_DATA, text.length() - i);
    int k = deliver(DATA, txSeq, (const uint8_t *)text.c_str() + i, n);
    txSeq ^= 1;
    if (!k) { linked = false; Serial.println("실패: 보내는 중에 응답이 끊겼습니다"); return; }
    frames++;
    tries += k;
  }
  Serial.printf("보냄: 프레임 %d개, 시도 %d번, %lums\n", frames, tries, (unsigned long)(millis() - t0));
}

// ── 시험 명령 ──
void showLevel() {              // 센서의 전압을 10초 동안 보여 준다
  for (int i = 0; i < 50; i++) { Serial.printf("센서 %lumV\n", (unsigned long)analogReadMilliVolts(SENSOR)); delay(200); }
}

void aimMode() {                // 상대가 밝기 차이를 볼 수 있게 30초 동안 시험 프레임을 보낸다
  for (int i = 0; i < 75; i++) { sendFrame(AIM, 0, nullptr, 0); delay(355); }
  Serial.println("조준 끝");
}

void readKeyboard() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\r') continue;
    if (c != '\n') { typed += c; continue; }
    String s = typed;
    typed = "";
    if (s == "/level") showLevel();
    else if (s == "/aim") aimMode();
    else if (s.length()) sendMessage(s);
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON, INPUT_PULLUP);
  for (int p : {TX_LED, OK_LED, RETRY_LED}) pinMode(p, OUTPUT);
  uint32_t t0 = micros();
  for (int i = 0; i < 100; i++) analogRead(SENSOR);
  uint32_t adc = (micros() - t0) / 100;
  if (adc > SAMPLE_US * 3 / 4) Serial.println("주의: ADC가 느립니다. CHIP_US를 두 배로 늘리세요");
  digitalWrite(OK_LED, HIGH);   // 표시등 두 개를 1초 동안 켜서 확인한다
  digitalWrite(RETRY_LED, HIGH);
  delay(1000);
  Serial.printf("준비 완료: %lubit/s, ADC %luus, CRC 시험 0x%02X, 센서 %lumV\n", (unsigned long)(500000 / CHIP_US), (unsigned long)adc,
                crc8((const uint8_t *)"123456789", 9), (unsigned long)analogReadMilliVolts(SENSOR));
}

void loop() {
  Frame f;
  int r = receiveFrame(f, 20);
  if (r == 1) accept(f);
  if (r == 0) damaged();
  readKeyboard();
  static bool pressed = false;
  bool now = digitalRead(BUTTON) == LOW;
  if (now && !pressed) sendMessage(BUTTON_TEXT);
  pressed = now;
}
