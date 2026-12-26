// 자동 화분 급수기: 흙이 마르면 정해진 양만 물을 주고, 나머지 시간에는 절전 모드로 쉰다.
// 보드: "FireBeetle 2 ESP32-E" 또는 "ESP32 Dev Module", Arduino ESP32 코어 4.0.0. 추가 라이브러리는 필요 없다.
#include <Preferences.h>
#include <driver/gpio.h>
#include <esp_sleep.h>
#include <esp_task_wdt.h>
#include <esp_timer.h>
#include <time.h>

// ── 화분에 맞게 바꾸는 값 ──
const float ON_PERCENT = 35;      // 이보다 마르면 물을 주기 시작한다
const float OFF_PERCENT = 45;     // 이만큼 젖으면 멈춘다
const float DOSE_ML = 80;         // 한 번에 주는 양. 흙 부피의 약 3%
const int CHECK_MIN = 30;         // 측정 간격(분). 물이 퍼지기를 기다리는 시간이기도 하다

// ── 안전 한도: 늘리기 전에 받침 용기의 크기를 확인한다 ──
const int MAX_DOSES = 3;          // 24시간 동안 물을 주는 최대 횟수
const float MAX_DOSE_ML = 100;    // 한 번의 최대량
const uint32_t MAX_RUN_MS = 6000; // 펌프를 켜는 최대 시간
const uint32_t WATCHDOG_MS = 7000;// 프로그램이 멈추면 이 시간 뒤에 보드를 다시 시작한다
const float MIN_RISE = 2;         // 세 번 준 뒤 값이 모두 합해 이만큼(%p) 오르지 않으면 잠근다
const float MAX_LOST_ML = 250;    // 흙에 남지 않은 물의 합계가 이보다 많으면 잠근다
const float MARGIN = 0.3;         // 세 번에 오른 값이 평소보다 이 비율까지 작은 것은 정상으로 본다
const float HAND_RISE = 2.5;      // 30분 동안 평소보다 이만큼(%p) 넘게 더 오르면 사람이 물을 준 것으로 본다
const int MAX_SKIPS = 2;          // 사람이 준 물이 섞여 연달아 제외하는 묶음의 최대 개수
const int LOW_BATTERY_MV = 3600;  // 이보다 낮으면 물을 주지 않는다

// ── 젖은 쪽으로 어긋남: 급수 없이 오르는 값을 평소와 비교한다 ──
const int PER_DAY = 24 * 60 / CHECK_MIN;  // 하루의 측정 횟수
const float FIRST_NIGHT = 4;      // 평소의 값을 배우기 전에는 12시간 동안 이만큼(%p) 오르면 알린다
const float DAILY_SPARE = 0.7;    // 하루에 이만큼(%p) 더 오르는 것은 정상으로 본다
const float MAX_WETTER = 1.0;     // 그보다 더 오른 값의 합계가 이보다 크면 알린다

// ── 핀 ──
const int GATE1 = 25, GATE2 = 26; // 직렬로 연결한 MOSFET 두 개
const int SOIL_POWER = 13, SOIL = 35, LEVEL = 34, PUMP_NODE = 36, LED = 17;
const gpio_num_t BUTTON = GPIO_NUM_4;

enum Fault : uint8_t { NONE, BATTERY, SENSOR, EMPTY, NO_RISE, RUNOFF, SWITCH, INTERRUPTED, STORAGE, WETTER };
const char *FAULT_TEXT[] = {"정상", "건전지 전압이 낮음", "센서 단선 또는 단락", "물통이 빔", "물을 줘도 값이 오르지 않음",
                            "준 물이 흙에 남지 않음", "MOSFET 고장", "펌프가 켜진 동안 다시 시작됨", "기록 실패",
                            "센서값이 젖은 쪽으로 어긋남"};

// 절전 모드에서도 유지되는 값. 전원을 끄면 지워지므로 꼭 필요한 값은 플래시 메모리(NVS)에도 저장한다
struct State {
  uint32_t magic;
  time_t given[MAX_DOSES];        // 최근 24시간 동안 물을 준 시각
  int count;                      // 그 횟수
  time_t nextCheck;
  bool watering, pending;         // 물을 주는 중인지, 마지막 급수의 결과를 확인하기 전인지
  float before, gain;             // 마지막 급수 직전의 값, 급수로 오른 값의 합
  int tries;
  float last, drying;             // 지난번 측정값, 30분 동안 저절로 내려가는 값의 평균
  float soak;                     // 급수로 오른 값의 합에 그동안 식물이 쓴 양을 더한 값
  bool late;                      // 결과를 제때 확인하지 못한 급수가 있음
  float most;                     // 한 번의 급수로 가장 많이 오른 값
  bool mixed;                     // 급수와 급수 사이에 사람이 물을 줬음
  int skipped;                    // 사람이 준 물이 섞여 연달아 제외한 묶음의 수
  int learned;                    // 평소의 상승을 배운 횟수. 두 번이면 끝난다
  float rise, lost;               // 평소에 세 번으로 오르는 값(%p), 흙에 남지 않은 물의 합계(mL)
  float other;                    // 처음 두 묶음이 크게 다를 때 둘째 묶음의 값
  float curve[PER_DAY + 1];       // 지난 24시간의 센서값에서 급수로 오른 값을 뺀 곡선. curve[0]이 최신
  int points;                     // 곡선에 모은 측정 횟수
  bool jumped;                    // 지난번에 급수로 값이 올랐음
  int nights;                     // 아래의 평소 값을 배운 날의 수
  float night, day;               // 평소에 12시간 동안 가장 많이 오르는 값, 24시간 동안 변하는 값
  float top, excess, wetter;      // 오늘 12시간 동안 가장 많이 오른 값, 평소보다 더 오른 값, 그 합계
  bool asked;                     // 배우기 전의 알림은 한 번만 한다
  Fault fault;                    // NO_RISE부터는 버튼으로 풀 때까지 물을 주지 않는다
  int dryMv, wetMv;               // 보정값: 공기 중, 물속
  float flow;                     // 1초에 나오는 양(mL)
};
RTC_DATA_ATTR State st;
Preferences prefs;

void pumpOff(void * = nullptr) {
  digitalWrite(GATE1, LOW);
  digitalWrite(GATE2, LOW);
}

bool locked() { return st.fault >= NO_RISE; }

bool save(bool running = false) {  // running: 지금부터 펌프를 켠다는 표시
  bool ok = prefs.putUChar("count", st.count) && prefs.putUChar("fault", locked() ? st.fault : NONE) && prefs.putBool("running", running);
  return ok && prefs.getUChar("count", 255) == st.count;
}

void lock(Fault f) {
  st.fault = f;
  st.watering = st.pending = false;
  save();
  Serial.printf("잠금: %s\n", FAULT_TEXT[f]);
}

void newCurve() {  // 밤의 상승을 처음부터 다시 측정한다. 배운 평소의 값은 남긴다
  st.points = 0;
  st.jumped = false;
  st.top = st.excess = -99;
  st.wetter = 0;
}

// 전원을 새로 켰거나 다시 시작했을 때. 지난 시간을 알 수 없으므로 저장된 급수를 모두 방금 준 것으로 본다
void restore() {
  st = State();
  st.magic = 0x57415452;
  st.count = min((int)prefs.getUChar("count", 0), MAX_DOSES);
  for (int i = 0; i < st.count; i++) st.given[i] = time(nullptr);
  st.fault = (Fault)prefs.getUChar("fault", NONE);
  st.dryMv = prefs.getInt("dry", 2500);
  st.wetMv = prefs.getInt("wet", 1250);
  st.flow = prefs.getFloat("flow", 16);
  st.learned = prefs.getInt("learned", 0);
  st.rise = prefs.getFloat("rise", 0);
  st.lost = prefs.getFloat("lost", 0);
  st.last = -999;
  newCurve();
  if (prefs.getBool("running", false)) {  // 펌프가 켜진 동안 멈췄다. 하루의 양을 모두 준 것으로 본다
    while (st.count < MAX_DOSES) st.given[st.count++] = time(nullptr);
    lock(INTERRUPTED);
  }
}

int millivolts(int pin, int n = 16) {
  uint32_t sum = 0;
  for (int i = 0; i < n; i++) sum += analogReadMilliVolts(pin);
  return sum / n;
}

// 센서를 측정한다. 선이 끊기면 100kΩ 저항 때문에 0V, 3.3V에 닿으면 3.1V 이상이 되어 보정 범위를 벗어난다
bool readSoil(int &mv, float &percent) {
  digitalWrite(SOIL_POWER, HIGH);
  delay(300);
  int lo = 9999, hi = 0;
  uint32_t sum = 0;
  for (int i = 0; i < 16; i++) {
    int v = millivolts(SOIL, 4);
    lo = min(lo, v);
    hi = max(hi, v);
    sum += v;
    delay(5);
  }
  digitalWrite(SOIL_POWER, LOW);
  mv = sum / 16;
  percent = 100.0f * (st.dryMv - mv) / (st.dryMv - st.wetMv);
  return hi - lo < 150 && mv > st.wetMv - 250 && mv < st.dryMv + 250;
}

// 수위 스위치. 물이 있으면 접점이 이어져 SOIL_POWER의 3.3V가 들어온다. 물이 없거나 선이 끊기면 R8 때문에 0V이다
bool tankHasWater() {
  delay(5);
  if (digitalRead(LEVEL)) return false;  // 전원을 껐는데도 전압이 있으면 배선이 잘못된 것이다
  digitalWrite(SOIL_POWER, HIGH);
  bool ok = true;
  for (int i = 0; i < 3; i++) {
    delay(5);
    ok = ok && digitalRead(LEVEL);
  }
  digitalWrite(SOIL_POWER, LOW);
  return ok;
}

// 펌프와 MOSFET 사이의 전압. 둘 다 꺼져 있으면 건전지 전압과 같다. 1MΩ 두 개로 나눠 측정한다
int pumpNode() {
  delay(300);
  return millivolts(PUMP_NODE) * 2;
}

// MOSFET을 하나씩 켠다. 다른 하나가 정상이면 전류가 흐르지 않아 전압이 그대로다
bool switchesOk(int battery) {
  digitalWrite(GATE1, HIGH);
  bool second = pumpNode() > battery * 3 / 4;
  digitalWrite(GATE1, LOW);
  digitalWrite(GATE2, HIGH);
  bool first = pumpNode() > battery * 3 / 4;
  digitalWrite(GATE2, LOW);
  return first && second;
}

void runPump(uint32_t ms) {
  ms = min(ms, MAX_RUN_MS);
  esp_timer_handle_t timer;
  esp_timer_create_args_t args = {};
  args.callback = pumpOff;
  args.name = "pump";
  if (esp_timer_create(&args, &timer) != ESP_OK) return;
  esp_task_wdt_reset();
  if (esp_timer_start_once(timer, (uint64_t)(ms + 50) * 1000) == ESP_OK) {  // 아래의 delay가 끝나지 않아도 타이머가 끈다
    digitalWrite(GATE2, HIGH);
    digitalWrite(GATE1, HIGH);
    delay(ms);
  }
  pumpOff();
  esp_timer_stop(timer);
  esp_timer_delete(timer);
}

void forgetOld() {  // 24시간이 지난 급수를 목록에서 지운다
  int n = 0;
  for (int i = 0; i < st.count; i++)
    if (time(nullptr) - st.given[i] <= 24 * 3600) st.given[n++] = st.given[i];
  if (n != st.count) {
    st.count = n;
    save();
  }
}

// 한 번 물을 준다. 켜기 전에 횟수를 먼저 저장하므로, 켜는 순간 전원이 꺼져도 횟수가 남는다
bool giveWater(float ml) {
  forgetOld();
  if (st.count >= MAX_DOSES || locked() || !tankHasWater()) return false;
  st.given[st.count++] = time(nullptr);
  if (!save(true)) {
    lock(STORAGE);
    return false;
  }
  runPump(min(ml, MAX_DOSE_ML) / st.flow * 1000);
  save();
  Serial.printf("급수 %.0fmL, 24시간 동안 %d번째\n", min(ml, MAX_DOSE_ML), st.count);
  return true;
}

void newBlock() {  // 급수 세 번을 한 묶음으로 센다
  st.tries = 0;
  st.gain = st.soak = st.most = 0;
  st.late = st.mixed = false;
}

void saveLearned() {
  prefs.putInt("learned", st.learned);
  prefs.putFloat("rise", st.rise);
  prefs.putFloat("lost", st.lost);
}

void relearn() {  // 센서, 흙, 유량이 바뀌면 평소의 상승을 다시 배운다
  st.learned = 0;
  st.rise = st.lost = st.other = 0;
  st.nights = 0;
  st.night = st.day = 0;
  st.asked = false;
  newCurve();
  newBlock();
  saveLearned();
}

bool uneven() { return st.most > st.soak / 2; }  // 한 번이 합의 절반을 넘게 올랐음. 고르게 오르면 3분의 1이다

// 묶음에 사람이 준 물이 섞였는지 확인한다. 한 번만 유난히 많이 올랐으면 그 30분 사이에 사람이 물을 준 것이다
bool handWatered() {
  if (st.mixed) return true;
  // 사람이 준 물은 값을 올리기만 한다. 그래도 합이 평소보다 모자라면 준 물이 흙에 남지 않은 것이므로 제외하지 않는다
  if (st.soak <= st.rise * (1 - MARGIN)) return false;
  // 배우기 전에는 나머지 두 번의 평균과 비교한다
  if (st.learned < 2) return uneven() && st.most > (st.soak - st.most) / (MAX_DOSES - 1) + HAND_RISE;
  return st.most > st.rise / MAX_DOSES + HAND_RISE;
}

// 처음 두 묶음으로 평소의 값을 정한다. 두 값이 비슷하면 작은 쪽을 쓴다. 크게 다르면 셋째 묶음까지 본다.
// 작은 쪽이 고르지 않으면 이미 젖은 흙에서 나온 값이므로 큰 쪽을 쓴다
void learn() {
  float low = min(st.rise, st.soak), high = max(st.rise, st.soak);
  if (!st.learned) st.rise = uneven() ? high : st.soak;  // 이때의 st.rise는 0이거나 제외한 묶음의 값이다
  else if (st.other > 0) {          // 셋째 묶음도 작은 쪽과 비슷하면 큰 쪽에 사람이 준 물이 섞인 것이다
    low = min(st.rise, st.other);
    high = max(st.rise, st.other);
    bool similar = !uneven() && st.soak > low * (1 - MARGIN) && low > st.soak * (1 - MARGIN);
    st.rise = similar ? constrain(st.soak, low, high) : high;
  } else if (low > high * (1 - MARGIN)) st.rise = low;
  else if (uneven()) st.rise = high;
  else {
    st.other = st.soak;
    return;
  }
  st.learned++;
}

// 세 번 준 뒤에 오른 값을 평소와 비교한다. 모자란 만큼의 물은 흙에 남지 않고 받침으로 나온 것으로 계산한다
bool staysInSoil() {
  if (st.late) return true;
  if (st.learned < 2) learn();
  else {
    float missing = constrain(1 - st.soak / st.rise, 0.0f, 1.0f);
    // 유량이나 흙이 천천히 바뀌면 따라간다. 조금 섞인 물에 끌려가지 않게 한 번에 1%까지만 바꾼다
    if (missing < MARGIN) st.rise += constrain((st.soak - st.rise) / 16, -st.rise / 100, st.rise / 100);
    st.lost = max(0.0f, st.lost + (missing - MARGIN) * MAX_DOSES * DOSE_ML);
  }
  saveLearned();
  return st.lost < MAX_LOST_ML;
}

// 급수 없이 값이 오르는지 확인한다. 식물이 물을 거의 쓰지 않는 밤에도 값이 평소보다 많이 오르면 센서가 어긋난 것이다.
// 날씨가 흐려 물을 적게 쓰면 하루의 변화만 달라지고, 온도의 영향은 낮과 밤에 반대로 나타난다. 그래서 둘 다 커질 때만 더한다
bool driftsWet(float percent, bool watered) {
  float change = st.last > -900 ? percent - st.last : 0;
  bool jump = watered || change > 2;          // 급수했거나 사람이 물을 줬다
  if (jump || st.jumped) change = 0;          // 센서가 늦게 따라오므로 다음 한 번도 뺀다
  st.jumped = jump;
  for (int i = PER_DAY; i > 0; i--) st.curve[i] = st.curve[i - 1];
  st.curve[0] = st.curve[1] + change;
  if (++st.points <= PER_DAY / 2) return false;
  float rise = st.curve[0] - st.curve[PER_DAY / 2];
  st.top = max(st.top, rise);
  if (!st.asked && st.nights < 2 && rise > FIRST_NIGHT) return true;
  if (st.points <= PER_DAY) return false;
  float whole = st.curve[0] - st.curve[PER_DAY];
  if (st.nights) st.excess = max(st.excess, min(rise - st.night, (whole - st.day) * 0.7f));
  bool alert = st.wetter + st.excess - DAILY_SPARE > MAX_WETTER;
  if (alert || st.points % PER_DAY == PER_DAY / 2 + 1) {  // 하루에 한 번, 그리고 알릴 때 합계와 평소의 값을 고친다
    if (st.nights) st.wetter = max(0.0f, st.wetter + st.excess - DAILY_SPARE);
    float n = min(++st.nights, 10);
    st.night += (st.top - st.night) / n;
    st.day += (whole - st.day) / n;
    st.top = st.excess = -99;
  }
  return alert;
}

// 정해진 간격마다 한 번 실행하는 판단
void check() {
  if (locked()) return;
  st.fault = NONE;
  int battery = pumpNode(), mv;
  float percent;
  if (battery < LOW_BATTERY_MV) st.fault = BATTERY;
  else if (!readSoil(mv, percent)) st.fault = SENSOR;
  if (st.fault != NONE) {
    Serial.printf("쉼: %s\n", FAULT_TEXT[st.fault]);
    newCurve();
    return;
  }
  Serial.printf("수분 %.0f%% (%dmV), 건전지 %.2fV\n", percent, mv, battery / 1000.0);
  long since = st.count ? time(nullptr) - st.given[st.count - 1] : 24 * 3600;
  if (st.pending && since < CHECK_MIN * 60 - 60) return;  // 버튼 때문에 일찍 측정했다. 물이 퍼질 때까지 기다린다
  bool watered = st.pending;
  bool byHand = !watered && st.last > -900 && percent - st.last > HAND_RISE;  // 급수하지 않았는데 올랐다
  if (byHand) st.mixed = true;
  if (st.pending) {  // 지난 급수로 값이 올랐는지 확인한다
    st.pending = false;
    float rose = percent - st.before + max(0.0f, st.drying);
    st.gain += percent - st.before;
    st.soak += rose;
    st.most = max(st.most, rose);
    st.late = st.late || since > CHECK_MIN * 120;
    if (++st.tries == MAX_DOSES) {
      if (st.learned < 2 ? st.gain < MIN_RISE : st.soak < min(MIN_RISE, st.rise / 6)) return lock(NO_RISE);
      // 사람이 준 물이 섞인 묶음은 제외한다. 계속 제외하면 고장을 찾지 못하므로 세 번째는 계산한다
      if (handWatered() && st.skipped < MAX_SKIPS) {
        st.skipped++;
        if (!st.learned) st.rise = max(st.rise, st.soak);
      } else {
        st.skipped = 0;
        if (!staysInSoil()) return lock(RUNOFF);
      }
      newBlock();
    }
  } else if (st.last > -900) st.drying += (constrain(st.last - percent, -1.5f, 1.5f) - st.drying) / 8;
  bool water = tankHasWater(), wetter = water && driftsWet(percent, watered);
  st.last = percent;
  if (wetter) {                               // 물은 주지 않고 알리기만 한다
    st.asked = true;
    return lock(WETTER);
  }
  if (!water) {
    st.fault = EMPTY;
    newCurve();
    Serial.printf("쉼: %s\n", FAULT_TEXT[EMPTY]);
    return;
  }
  if (percent < ON_PERCENT) st.watering = true;
  if (percent >= OFF_PERCENT) st.watering = false;
  if (!st.watering) return;
  forgetOld();
  if (st.count >= MAX_DOSES) return;
  if (!switchesOk(battery)) return lock(SWITCH);
  st.before = percent;
  if (!st.tries) st.mixed = byHand;           // 새 묶음의 첫 급수. 사람이 준 물이 아직 퍼지는 중이면 섞인 것으로 본다
  st.pending = giveWater(DOSE_ML);
}

void blink(int times, int ms) {
  for (int i = 0; i < times; i++) {
    digitalWrite(LED, HIGH);
    delay(ms);
    digitalWrite(LED, LOW);
    delay(ms * 2);
  }
}

void clearLock() {
  st.fault = NONE;
  st.pending = false;
  st.lost = 0;
  newCurve();
  newBlock();
  save();
  saveLearned();
  Serial.println("잠금을 풀었습니다");
}

void printStatus() {
  int mv;
  float percent;
  bool ok = readSoil(mv, percent);
  int battery = pumpNode();
  bool water = tankHasWater();
  if (!locked()) st.fault = battery < LOW_BATTERY_MV ? BATTERY : !ok ? SENSOR : water ? NONE : EMPTY;
  Serial.printf("센서 %dmV, 수분 %.0f%%%s\n", mv, percent, ok ? "" : " (범위 밖)");
  Serial.printf("건전지 %.2fV, 상태 %s, 24시간 급수 %d번\n", battery / 1000.0, FAULT_TEXT[st.fault], st.count);
  Serial.printf("물통 %s, 세 번에 오르는 값 %.1f%%p, 흙에 남지 않은 물 %.0fmL\n", water ? "물 있음" : "빔", st.rise, st.lost);
  Serial.printf("평소 밤에 오르는 값 %.1f%%p, 평소보다 더 오른 값의 합계 %.1f%%p\n", st.night, st.wetter);
  Serial.printf("보정값 건조 %dmV, 젖음 %dmV, 유량 %.1fmL/s\n", st.dryMv, st.wetMv, st.flow);
}

// 직렬 모니터의 명령. 사람이 지켜볼 때만 쓴다
void command(String s) {
  int mv;
  float percent;
  if (s == "s") printStatus();
  else if (s == "d" || s == "w") {
    readSoil(mv, percent);
    int dry = s == "d" ? mv : st.dryMv, wet = s == "w" ? mv : st.wetMv;
    if (mv < 500 || mv > 3000 || (s == "w" && dry - wet < 300)) {
      Serial.printf("저장하지 않음: %dmV. 배선과 순서를 확인하세요\n", mv);
      return;
    }
    st.dryMv = dry;
    st.wetMv = wet;
    prefs.putInt(s == "d" ? "dry" : "wet", mv);
    relearn();
    Serial.printf("%s 값 %dmV 저장\n", s == "d" ? "건조" : "젖은", mv);
  } else if (s == "f") {
    Serial.println("관의 끝을 계량컵에 넣으세요. 3초 뒤 5초 동안 켭니다");
    delay(3000);
    forgetOld();
    float flow = st.flow;
    st.flow = 20;                 // 100mL ÷ 20 = 5초
    if (!giveWater(100)) Serial.println("켜지 않음: 물통이 비었거나 한도에 이르렀거나 잠긴 상태입니다");
    st.flow = flow;
  } else if (s.startsWith("m")) {  // m 82: 계량컵에 나온 양이 82mL
    float ml = s.substring(1).toFloat();
    if (ml < 25 || ml > 200) { Serial.println("25~200 사이의 값을 넣으세요"); return; }
    st.flow = ml / 5;
    prefs.putFloat("flow", st.flow);
    relearn();
    Serial.printf("유량 %.1fmL/s 저장\n", st.flow);
  } else if (s == "p") {
    if (!giveWater(DOSE_ML)) Serial.println("켜지 않음: 물통이 비었거나 한도에 이르렀거나 잠긴 상태입니다");
  } else if (s == "c") {
    st.count = 0;
    relearn();
    clearLock();
  } else Serial.println("s 상태, d 건조 보정, w 젖은 보정, f 유량 시험, m 양, p 한 번 급수, c 한도, 잠금, 배운 값 지우기");
}

// 버튼으로 깨우면 상태를 깜박임으로 알리고 3분 동안 명령을 받는다. 5초 누르면 잠금을 푼다
void service() {
  blink(st.fault + 1, 150);       // 1번이면 정상, 2번부터 고장의 번호
  Serial.println("확인 모드: s, d, w, f, m, p, c");
  uint32_t t0 = millis();
  while (digitalRead(BUTTON) == LOW && millis() - t0 < 5000) { esp_task_wdt_reset(); delay(20); }
  if (millis() - t0 >= 5000) {
    clearLock();
    blink(1, 1000);
  }
  String line;
  for (t0 = millis(); millis() - t0 < 180000; delay(10)) {
    esp_task_wdt_reset();
    while (Serial.available()) {
      char c = Serial.read();
      if (c == '\n') { command(line); line = ""; t0 = millis(); }
      else if (c != '\r') line += c;
    }
  }
  st.nextCheck = 0;               // 확인을 마치면 바로 한 번 측정한다
}

void setup() {
  pinMode(GATE1, OUTPUT);
  pinMode(GATE2, OUTPUT);
  pumpOff();
  pinMode(LED, OUTPUT);
  pinMode(SOIL_POWER, OUTPUT);
  pinMode(LEVEL, INPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  setCpuFrequencyMhz(80);
  Serial.begin(115200);
  esp_task_wdt_config_t wdt = {};
  wdt.timeout_ms = WATCHDOG_MS;
  wdt.trigger_panic = true;
  if (esp_task_wdt_reconfigure(&wdt) != ESP_OK) esp_task_wdt_init(&wdt);
  esp_task_wdt_add(nullptr);
  prefs.begin("water");
  if (st.magic != 0x57415452) restore();
  if (digitalRead(BUTTON) == LOW) service();
  if (time(nullptr) >= st.nextCheck) {
    st.nextCheck = time(nullptr) + CHECK_MIN * 60;
    esp_task_wdt_reset();
    check();
  }
  else if (st.fault == EMPTY && tankHasWater()) st.fault = NONE;  // 물을 채우면 알림을 멈춘다
  if (st.fault != NONE) blink(st.fault == EMPTY ? 2 : 1, 30);
  long wait = max((long)(st.nextCheck - time(nullptr)), 1L);
  if (st.fault != NONE) wait = min(wait, 20L);  // 고장이면 20초마다 깨어 짧게 깜박인다
  Serial.flush();
  prefs.end();
  pumpOff();
  esp_sleep_enable_timer_wakeup((uint64_t)wait * 1000000);
  esp_sleep_enable_ext1_wakeup(1ULL << BUTTON, ESP_EXT1_WAKEUP_ALL_LOW);
  esp_deep_sleep_start();
}

void loop() {}
