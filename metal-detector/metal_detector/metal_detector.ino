// 금속 탐지기: 코일이 떨리는 빠르기의 변화를 측정해 소리로 알린다.
// 보드: "ESP32 Dev Module", Arduino ESP32 코어 4.0.0. 추가 라이브러리는 필요 없다.
#include <driver/mcpwm_cap.h>

// ── 바꿔도 되는 값 ──
const float SENSITIVITY = 100;  // 이만큼(100만분의 1 단위) 변하면 소리를 낸다. 작을수록 예민하다

// ── 핀 ──
const int SIGNAL = 27, BUZZER = 25, LED = 26, BUTTON = 23;

const int CYCLES = 256;  // 떨림 256번마다 시각을 한 번 기록한다
const int GROUP = 16;    // 16번을 묶어 평균낸다 (약 0.07초)
uint32_t ticksPerSecond = 80000000;
volatile uint32_t firstTick = 0, groupTicks = 0;
volatile int captures = -1;
volatile bool ready = false;

// 떨림이 256번 지날 때마다 불린다. 그 순간의 시각은 회로가 이미 기록해 두었다.
bool IRAM_ATTR onCapture(mcpwm_cap_channel_handle_t, const mcpwm_capture_event_data_t *e, void *) {
  if (captures < 0) {
    firstTick = e->cap_value;
    captures = 0;
  } else if (++captures == GROUP) {
    groupTicks = e->cap_value - firstTick;
    firstTick = e->cap_value;
    captures = 0;
    ready = true;
  }
  return false;
}
void fail(const char *what) {
  Serial.printf("시작 실패: %s\n", what);
  while (true) {
    digitalWrite(LED, !digitalRead(LED));
    delay(100);
  }
}
void sound(int hz) {  // 0이면 조용히
  static int now = 0;
  if (abs(hz - now) < 8 && (hz == 0) == (now == 0)) return;
  now = hz;
  ledcWriteTone(BUZZER, hz);
}
uint32_t nextGroup() {  // 새 측정값을 기다린다. 0.5초 동안 없으면 0
  uint32_t t = millis();
  while (!ready)
    if (millis() - t > 500) return 0;
    else delay(1);
  ready = false;
  return groupTicks;
}
float learn() {  // 금속이 없는 상태를 기억한다
  double sum = 0;
  int n = 0;
  ready = false;
  for (int i = 0; i < 20; i++) {
    uint32_t g = nextGroup();
    if (g && i >= 4) {
      sum += g;
      n++;
    }
  }
  return n ? sum / n : 0;
}
float base = 0;

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  ledcAttach(BUZZER, 1000, 10);
  ledcWrite(BUZZER, 0);

  mcpwm_cap_timer_handle_t timer = nullptr;
  mcpwm_capture_timer_config_t tc = {};
  tc.group_id = 0;
  tc.clk_src = MCPWM_CAPTURE_CLK_SRC_DEFAULT;
  if (mcpwm_new_capture_timer(&tc, &timer) != ESP_OK) fail("측정 시계");
  mcpwm_cap_channel_handle_t channel = nullptr;
  mcpwm_capture_channel_config_t cc = {};
  cc.gpio_num = (gpio_num_t)SIGNAL;
  cc.prescale = CYCLES;
  cc.flags.pos_edge = true;
  if (mcpwm_new_capture_channel(timer, &cc, &channel) != ESP_OK) fail("측정 통로");
  mcpwm_capture_event_callbacks_t cb = {};
  cb.on_cap = onCapture;
  if (mcpwm_capture_channel_register_event_callbacks(channel, &cb, nullptr) != ESP_OK) fail("측정 알림");
  mcpwm_capture_channel_enable(channel);
  mcpwm_capture_timer_enable(timer);
  mcpwm_capture_timer_get_resolution(timer, &ticksPerSecond);
  mcpwm_capture_timer_start(timer);

  for (int hz : {880, 1320}) {
    ledcWriteTone(BUZZER, hz);
    delay(120);
  }
  ledcWriteTone(BUZZER, 0);
  Serial.println("준비 완료: 코일을 금속에서 멀리 두세요");
  delay(1000);
}
void loop() {
  static uint32_t printed = 0;
  if (!base || digitalRead(BUTTON) == LOW) {
    sound(0);
    digitalWrite(LED, LOW);
    base = learn();
    if (!base) {
      Serial.println("떨림이 없습니다: 코일과 Q1, Q2 배선을 확인하세요");
      delay(500);
      return;
    }
    Serial.printf("기준 %.1f Hz\n", (double)CYCLES * GROUP * ticksPerSecond / base);
  }
  uint32_t g = nextGroup();
  if (!g) {
    base = 0;
    return;
  }
  float change = (base - g) / base * 1e6f;  // +면 떨림이 빨라졌다는 뜻
  bool found = fabsf(change) > SENSITIVITY;
  digitalWrite(LED, found);
  if (found) {
    float k = min(1.0f, log10f(fabsf(change) / SENSITIVITY) / 2);
    sound(change > 0 ? 700 + 1500 * k : 400 - 250 * k);  // 빨라지면 높은 소리, 느려지면 낮은 소리
    base += (g - base) * 0.001f;
  } else {
    sound(0);
    base += (g - base) * 0.02f;  // 온도 때문에 천천히 변하는 것은 따라간다
  }
  if (millis() - printed > 300) {
    printed = millis();
    Serial.printf("%.1f Hz, 변화 %+.0f\n", (double)CYCLES * GROUP * ticksPerSecond / g, change);
  }
}
