// ESP32 무전기: 버튼을 누르는 동안 말하고, 떼면 듣는다.
// 보드: "ESP32 Dev Module", Arduino ESP32 코어 4.0.0. 추가 라이브러리는 필요 없다.
#include <WiFi.h>
#include <esp_now.h>
#include <esp_wifi.h>
#include <ESP_I2S.h>

// ── 함께 쓰는 무전기끼리 같게 맞출 값 ──
const uint8_t CHANNEL = 6;  // Wi-Fi 채널 1~13
const uint8_t GROUP = 1;    // 다른 무리의 소리를 걸러내는 번호

// ── 핀 ──
const int MIC_SCK = 32, MIC_WS = 25, MIC_SD = 33;
const int AMP_BCLK = 26, AMP_LRC = 27, AMP_DIN = 22, AMP_SD = 21;
const int PTT = 23, LED = 19, VOLUME = 34;

const int RATE = 16000;     // 1초에 16,000번 측정
const int N = 240;          // 패킷 하나에 담는 샘플 수 (15ms)
const int MIC_SHIFT = 13;   // 작을수록 마이크 소리가 커진다 (11~15)
const int START_PACKETS = 4;  // 이만큼 모은 뒤 재생해 끊김을 줄인다 (60ms)

struct __attribute__((packed)) Packet {
  uint8_t magic[2];
  uint8_t group;
  uint8_t seq;
  uint8_t audio[N];
};
static_assert(sizeof(Packet) <= 250, "ESP-NOW v1 패킷은 250바이트까지");

I2SClass mic, amp;
QueueHandle_t rxQueue;
const uint8_t EVERYONE[6] = {0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF};
volatile bool talking = false;
volatile int lastRssi = 0;
bool playing = false;
uint8_t txSeq = 0, rxSeq = 0;
uint32_t lost = 0, waitingSince = 0;

// [codec] 16비트 소리를 8비트로 줄이고 되돌린다 (μ-law)
uint8_t encodeULaw(int16_t pcm) {
  int s = pcm, sign = 0;
  if (s < 0) { s = -s; sign = 0x80; }
  if (s > 32635) s = 32635;
  s += 132;
  int exponent = 7;
  for (int mask = 0x4000; exponent > 0 && !(s & mask); mask >>= 1) exponent--;
  return ~(sign | (exponent << 4) | ((s >> (exponent + 3)) & 0x0F));
}

int16_t decodeULaw(uint8_t u) {
  u = ~u;
  int s = ((((u & 0x0F) << 3) + 132) << ((u >> 4) & 7)) - 132;
  return (u & 0x80) ? -s : s;
}
// [/codec]

// 소리 240개를 앰프로 보낸다. 앞 소리가 재생될 때까지 기다리므로 속도가 저절로 맞는다.
void playBlock(const int16_t *mono, int volume) {
  static int16_t stereo[N * 2];
  for (int i = 0; i < N; i++) stereo[2 * i] = stereo[2 * i + 1] = (int32_t)mono[i] * volume / 256;
  amp.write((const uint8_t *)stereo, sizeof(stereo));
}

void tone240(int16_t *out, float hz, float &phase) {
  for (int i = 0; i < N; i++) {
    out[i] = 5000 * sinf(phase);
    phase += 2 * PI * hz / RATE;
    if (phase > 2 * PI) phase -= 2 * PI;
  }
}

void silence(int blocks) {
  static const int16_t zero[N] = {0};
  while (blocks-- > 0) playBlock(zero, 0);
}

void beep(float hz, int blocks) {
  int16_t b[N];
  float phase = 0;
  digitalWrite(AMP_SD, HIGH);
  while (blocks-- > 0) { tone240(b, hz, phase); playBlock(b, 128); }
  silence(6);
  digitalWrite(AMP_SD, LOW);
}

int readVolume() {  // 0~256, 귀에 자연스럽게 제곱 곡선으로
  int v = analogRead(VOLUME) >> 4;
  return v * v / 254;
}

void sendAudio(const int16_t *pcm) {
  static Packet p = {{'W', 'T'}, GROUP, 0, {0}};
  p.seq = txSeq++;
  for (int i = 0; i < N; i++) p.audio[i] = encodeULaw(pcm[i]);
  esp_now_send(EVERYONE, (const uint8_t *)&p, sizeof(p));
}

// Wi-Fi 작업에서 불린다. 오래 붙잡지 않도록 대기열에 넣기만 한다.
void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int len) {
  if (talking || len != sizeof(Packet)) return;
  const Packet *p = (const Packet *)data;
  if (p->magic[0] != 'W' || p->magic[1] != 'T' || p->group != GROUP) return;
  lastRssi = info->rx_ctrl->rssi;
  xQueueSend(rxQueue, p, 0);
}

void stopPlaying() {
  silence(6);
  digitalWrite(AMP_SD, LOW);
  playing = false;
  Serial.printf("수신 끝: 신호 %d dBm, 잃은 패킷 %lu\n", lastRssi, (unsigned long)lost);
}

void talk() {
  if (playing) stopPlaying();
  talking = true;
  xQueueReset(rxQueue);
  digitalWrite(LED, HIGH);
  static int32_t raw[N];
  int16_t pcm[N];
  for (int i = 0; i < 6; i++) mic.readBytes((char *)raw, sizeof(raw));  // 묵은 소리 버리기
  float x1 = 0, y1 = 0;
  int peak = 0, count = 0;
  while (digitalRead(PTT) == LOW) {
    if (mic.readBytes((char *)raw, sizeof(raw)) != sizeof(raw)) continue;
    for (int i = 0; i < N; i++) {
      float x = raw[i] >> MIC_SHIFT;
      float y = x - x1 + 0.98f * y1;  // 직류와 웅웅거리는 낮은 소리 제거
      x1 = x; y1 = y;
      pcm[i] = constrain((int)y, -32000, 32000);
      peak = max(peak, abs(pcm[i]));
    }
    sendAudio(pcm);
    if (++count % 33 == 0) { Serial.printf("마이크 최댓값 %d\n", peak); peak = 0; }
  }
  float phase = 0;
  for (int i = 0; i < 8; i++) { tone240(pcm, 1200, phase); sendAudio(pcm); delay(15); }  // 끝 알림음
  digitalWrite(LED, LOW);
  talking = false;
}

void listen() {
  int waiting = uxQueueMessagesWaiting(rxQueue);
  if (!playing) {
    if (waiting == 0) { waitingSince = millis(); delay(2); return; }
    if (waiting < START_PACKETS && millis() - waitingSince < 150) { delay(2); return; }
    playing = true;
    lost = 0;
    Packet first;
    if (xQueuePeek(rxQueue, &first, 0)) rxSeq = first.seq;
    digitalWrite(AMP_SD, HIGH);
  }
  Packet p;
  if (!xQueueReceive(rxQueue, &p, pdMS_TO_TICKS(60))) { stopPlaying(); return; }
  lost += (uint8_t)(p.seq - rxSeq);
  rxSeq = p.seq + 1;
  int16_t pcm[N];
  for (int i = 0; i < N; i++) pcm[i] = decodeULaw(p.audio[i]);
  playBlock(pcm, readVolume());
}

void fail(const char *what) {
  Serial.printf("시작 실패: %s\n", what);
  for (;;) { digitalWrite(LED, !digitalRead(LED)); delay(150); }
}

void setup() {
  Serial.begin(115200);
  pinMode(PTT, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  pinMode(AMP_SD, OUTPUT);
  digitalWrite(AMP_SD, LOW);

  mic.setPins(MIC_SCK, MIC_WS, -1, MIC_SD);
  if (!mic.begin(I2S_MODE_STD, RATE, I2S_DATA_BIT_WIDTH_32BIT, I2S_SLOT_MODE_MONO, I2S_STD_SLOT_LEFT)) fail("마이크 I2S");
  amp.setPins(AMP_BCLK, AMP_LRC, AMP_DIN);
  if (!amp.begin(I2S_MODE_STD, RATE, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_STEREO)) fail("앰프 I2S");

  rxQueue = xQueueCreate(16, sizeof(Packet));
  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false);  // 절전하면 소리가 끊긴다
  if (esp_wifi_set_channel(CHANNEL, WIFI_SECOND_CHAN_NONE) != ESP_OK) fail("채널");
  if (esp_now_init() != ESP_OK) fail("ESP-NOW");
  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, EVERYONE, 6);
  peer.channel = CHANNEL;
  peer.ifidx = WIFI_IF_STA;
  if (esp_now_add_peer(&peer) != ESP_OK) fail("상대 등록");
  esp_now_register_recv_cb(onReceive);

  Serial.printf("준비 완료: 채널 %d, 그룹 %d\n", CHANNEL, GROUP);
  beep(880, 10);
  beep(1320, 10);
}

void loop() {
  if (digitalRead(PTT) == LOW) talk();
  else listen();
}
