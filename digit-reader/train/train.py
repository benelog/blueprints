"""손글씨 숫자 신경망을 학습하고 정확도를 측정한다. NumPy와 gcc가 필요하고 CPU로 몇 분 걸린다.
Trains the handwritten digit network and measures its accuracy. Needs NumPy and gcc; takes a few minutes on a CPU.

    python3 train.py DATA_DIR             학습 자료를 받고, 학습하고, model.h와 model.js를 쓴다
                                          Download the data, train, and write model.h and model.js
    python3 train.py DATA_DIR --sweep     은닉층의 크기와 학습 자료를 비교한 표만 출력한다. 파일은 바꾸지 않는다
                                          Only print a table of hidden layer sizes and data mixes; no files are changed

학습 자료 / Training data (이 저장소에 넣지 않는다 / not stored in this repository)
  MNIST: Yann LeCun, Corinna Cortes. CC BY-SA 3.0 (https://keras.io/api/datasets/mnist/)
  Pen-Based Recognition of Handwritten Digits: E. Alpaydin, F. Alimoglu. CC BY 4.0 (https://doi.org/10.24432/C5MG6K)
"""
import os
os.environ["OPENBLAS_NUM_THREADS"] = os.environ["OMP_NUM_THREADS"] = "1"  # 같은 결과를 얻기 위해 고정 / fixed for repeatability
import base64, ctypes, gzip, json, re, subprocess, sys, tempfile, time, urllib.request
from concurrent.futures import ProcessPoolExecutor
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
SEED, HIDDEN, STEPS, BATCH, RATE = 7, 64, 14000, 128, 2e-3
PEN_R, SIDE = 8, 150          # 펜의 반지름, 시험할 때 글씨의 긴 변(화소) / pen radius, long side of a test digit (px)
SHIFT = 24
MNIST = "https://ossci-datasets.s3.amazonaws.com/mnist/"
PEN = "https://archive.ics.uci.edu/ml/machine-learning-databases/pendigits/"


# ── 자료 / data ──
def fetch(folder, base, name):
    path = os.path.join(folder, name)
    if not os.path.exists(path):
        os.makedirs(folder, exist_ok=True)
        print("download", base + name)
        urllib.request.urlretrieve(base + name, path)
    return path


def idx(folder, name):
    raw = gzip.open(fetch(folder, MNIST, name + "-ubyte.gz")).read()
    dims = [int.from_bytes(raw[4 + 4 * i:8 + 4 * i], "big") for i in range(raw[3])]
    return np.frombuffer(raw, np.uint8, offset=4 + 4 * raw[3]).reshape(dims[0], -1)


def strokes(folder, name):
    """UNIPEN 형식에서 획의 좌표와 정답을 읽는다 / read pen strokes and labels from UNIPEN files"""
    text = subprocess.run(["gzip", "-dc", fetch(folder, PEN, name)], capture_output=True, check=True).stdout.decode()
    digits, labels, down = [], [], False
    for line in text.split("\n"):
        if line.startswith(".SEGMENT"):
            digits.append([])
            labels.append(int(re.search(r'"(\d)"', line)[1]))
        elif line.startswith(".PEN_"):
            if down and digits:
                digits[-1].append((-1, 0))
            down = line.startswith(".PEN_DOWN")
        elif down and digits and re.match(r"\s*-?\d+\s+-?\d+\s*$", line):
            x, y = map(int, line.split())
            digits[-1].append((x, 500 - y))
    return digits, np.array(labels)


# ── 장치와 같은 그림판 / the same canvas as the device ──
class Host:
    def __init__(self):
        self.dir = tempfile.mkdtemp()
        so = os.path.join(self.dir, "host.so")
        subprocess.run(["gcc", "-O2", "-shared", "-fPIC", "-o", so, os.path.join(HERE, "host.c")], check=True)
        self.lib = ctypes.CDLL(so)

    def render(self, digits, side, r=PEN_R, turn=0, shift=(0, 0), fit=True):
        """긴 변이 side가 되게 그려 28×28로 바꾼다 / draw so that the long side is `side`, then reduce to 28×28"""
        X = np.zeros((len(digits), 784), np.uint8)
        side = np.broadcast_to(side, len(digits))
        c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn))
        f = self.lib.drawFit if fit else self.lib.drawRaw
        for k, d in enumerate(digits):
            a = np.array(d, float)
            up = a[:, 0] < 0
            a = np.stack([a[:, 0] * c - a[:, 1] * s, a[:, 0] * s + a[:, 1] * c], 1)
            lo, hi = a[~up].min(0), a[~up].max(0)
            a = (a - (lo + hi) / 2) * ((side[k] - 2 * r - 1) / max(1, (hi - lo).max())) + 111.5 + np.array(shift)
            q = np.clip(np.round(a), 0, 223).astype(np.int16)
            q[up] = -1
            q = np.ascontiguousarray(q)
            f(q.ctypes.data_as(ctypes.c_void_p), len(q), r, X[k].ctypes.data_as(ctypes.c_void_p))
        return X

    def predict(self, X):
        h, o = np.zeros(HIDDEN, np.uint8), np.zeros((len(X), 10), np.int32)
        for k in range(len(X)):
            self.lib.predict(X[k].ctypes.data_as(ctypes.c_void_p), h.ctypes.data_as(ctypes.c_void_p), o[k].ctypes.data_as(ctypes.c_void_p))
        return o


# ── 신경망 / network ──
def augment(X, g):
    """기울기, 크기, 위치를 조금씩 바꾼다 / small random rotation, scale, slant and shift"""
    n = len(X)
    t = np.radians(g.uniform(-15, 15, n))
    s, k, d = 1 / g.uniform(.88, 1.12, (n, 2)), g.uniform(-.15, .15, n), g.uniform(-1.2, 1.2, (n, 2))
    y, x = np.mgrid[0:28, 0:28] - 13.5
    x, y = x.ravel()[None], y.ravel()[None]
    c, w = np.cos(t)[:, None], np.sin(t)[:, None]
    u = (c * x + w * y + k[:, None] * y) * s[:, :1] + 13.5 + d[:, :1]
    v = (-w * x + c * y) * s[:, 1:] + 13.5 + d[:, 1:]
    i, j = np.floor(u).astype(np.int32), np.floor(v).astype(np.int32)
    a, b = (u - i).astype(np.float32), (v - j).astype(np.float32)
    Z = np.zeros((n, 30, 30), np.float32)
    Z[:, 1:29, 1:29] = X.reshape(n, 28, 28)
    Z, o = Z.ravel(), (np.arange(n) * 900)[:, None]
    at = lambda p, q: Z[o + np.clip(p + 1, 0, 29) * 30 + np.clip(q + 1, 0, 29)]
    return ((at(j, i) * (1 - a) + at(j, i + 1) * a) * (1 - b) + (at(j + 1, i) * (1 - a) + at(j + 1, i + 1) * a) * b) / 255


def forward(W, x):
    h = np.maximum(0, x @ W[0] + W[1]) if len(W) == 4 else None
    return h, (h @ W[2] + W[3]) if len(W) == 4 else x @ W[0] + W[1]


def softmax(z):
    p = np.exp(z - z.max(1, keepdims=True))
    return p / p.sum(1, keepdims=True)


def accuracy(W, X, y):
    return float((forward(W, X / np.float32(255))[1].argmax(1) == y).mean() * 100)


def train(D, hidden, seed=SEED, steps=STEPS, pen=.5, log=None):
    """미니배치 Adam. 배치의 절반은 MNIST, 절반은 펜 자료 / minibatch Adam, half MNIST and half pen data"""
    g = np.random.default_rng(seed)
    init = lambda a, b, s: (g.normal(0, 1, (a, b)) * s).astype(np.float32)
    zero = lambda n: np.zeros(n, np.float32)
    W = [init(784, hidden, (2 / 784) ** .5), zero(hidden), init(hidden, 10, hidden ** -.5), zero(10)] if hidden else [init(784, 10, .01), zero(10)]
    m, v, curve, run = [0 * w for w in W], [0 * w for w in W], [], []
    k = round(BATCH * pen)
    for t in range(1, steps + 1):
        i, j = g.integers(0, len(D["mx"]), BATCH - k), g.integers(0, len(D["px"][0]), k)
        x = np.concatenate([D["mx"][i], D["px"][g.integers(len(D["px"]))][j]])
        y = np.concatenate([D["my"][i], D["py"][j]])
        x = augment(x, g).astype(np.float32)
        h, z = forward(W, x)
        d = softmax(z)
        run.append(-np.log(d[np.arange(BATCH), y] + 1e-9).mean())
        d[np.arange(BATCH), y] -= 1
        d /= BATCH
        if hidden:
            e = (d @ W[2].T) * (h > 0)
            G = [x.T @ e, e.sum(0), h.T @ d, d.sum(0)]
        else:
            G = [x.T @ d, d.sum(0)]
        a = RATE * (.5 + .5 * np.cos(np.pi * t / steps)) + 1e-5
        for q in range(len(W)):
            m[q] = .9 * m[q] + .1 * G[q]
            v[q] = .999 * v[q] + .001 * G[q] ** 2
            W[q] -= a * (m[q] / (1 - .9 ** t)) / (np.sqrt(v[q] / (1 - .999 ** t)) + 1e-8)
        if log is not None and (t in (1, 10, 30, 100, 300) or t % 1000 == 0):
            log.append([t, round(float(np.mean(run[-100:])), 3), round(accuracy(W, D["mvx"], D["mvy"]), 1), round(accuracy(W, D["pvx"], D["pvy"]), 1)])
            print("step %5d  loss %.3f  validation: MNIST %.1f%%, pen %.1f%%" % tuple(log[-1]), flush=True)
    return W


def quantize(W, top, bits=8):
    """층마다 눈금 하나로 정수화한다 / one scale per layer. top: 은닉층 출력의 최댓값 / largest hidden output"""
    q = 2 ** (bits - 1) - 1
    s1, s2, sh = float(np.abs(W[0]).max()) / q, float(np.abs(W[2]).max()) / q, top / 255
    r = lambda a: np.floor(a + .5).astype(np.int64)
    return dict(w1=r(W[0] / s1), b1=r(W[1] / (s1 / 255)), w2=r(W[2] / s2), b2=r(W[3] / (s2 * sh)), mul=int(round(s1 / 255 / sh * 2 ** SHIFT)), s1=s1, s2=s2, sh=sh)


def infer(Q, X):
    h = np.minimum(255, (np.maximum(0, X.astype(np.int64) @ Q["w1"] + Q["b1"]) * Q["mul"] + (1 << SHIFT - 1)) >> SHIFT)
    return h, h @ Q["w2"] + Q["b2"]


def save(Q, note, results):
    rows = lambda a, n: "".join("  " + ",".join(map(str, a[i:i + n])) + ",\n" for i in range(0, len(a), n))
    w1, w2 = Q["w1"].T.ravel().tolist(), Q["w2"].T.ravel().tolist()
    with open(os.path.join(OUT, "digit_reader", "model.h"), "w") as f:
        f.write(f"""// 학습한 가중치. train/train.py가 만든 파일이므로 직접 고치지 않는다.
// {note}
#pragma once
#include <stdint.h>
#define N_IN 784
#define N_HID {HIDDEN}
#define N_OUT 10
#define SHIFT {SHIFT}
#define MUL {Q['mul']}          // 은닉층의 눈금 바꾸기: 합 × MUL ÷ 2^SHIFT
#define LOGIT {Q['s2'] * Q['sh']:.8g}f  // 출력의 정수 1에 해당하는 값
static const int8_t W1[N_HID * N_IN] = {{
{rows(w1, 28)}}};
static const int32_t BIAS1[N_HID] = {{
{rows(Q['b1'].tolist(), 8)}}};
static const int8_t W2[N_OUT * N_HID] = {{
{rows(w2, 32)}}};
static const int32_t BIAS2[N_OUT] = {{
{rows(Q['b2'].tolist(), 10)}}};
""")
    data = base64.b64encode(np.array(w1 + w2, np.int8).tobytes()).decode()
    head = dict(sizes=[784, HIDDEN, 10], shift=SHIFT, mul=Q["mul"], s1=Q["s1"], s2=Q["s2"], sh=Q["sh"], b1=Q["b1"].tolist(), b2=Q["b2"].tolist())
    with open(os.path.join(OUT, "model.js"), "w") as f:
        f.write(f"""// 학습한 가중치와 시험 결과. train/train.py가 만든 파일이므로 직접 고치지 않는다.
// {note}
const MODEL={json.dumps(head, separators=(',', ':'))};
// 가중치: int8 {len(w1) + len(w2)}개를 base64로 바꾼 것. 은닉 뉴런마다 784개, 출력마다 {HIDDEN}개 순서
MODEL.w='{data}';
// 시험 자료에서 측정한 값
const MEASURED={json.dumps(results, separators=(',', ':'))};
if(typeof module!=='undefined')module.exports={{MODEL,MEASURED}};
""")


def sizes(args):
    D, hidden, pen = args
    t = time.time()
    W = train(D, hidden, pen=pen)
    return [hidden, pen * 100, sum(w.size for w in W)] + [round(accuracy(W, D[a], D[b]), 2) for a, b in (("mvx", "mvy"), ("pvx", "pvy"), ("tx", "ty"), ("qx", "qy"))] + [round(time.time() - t)]


def main():
    folder, start = sys.argv[1], time.time()
    if not os.path.exists(os.path.join(OUT, "digit_reader", "model.h")):  # 처음 실행할 때의 빈 파일 / placeholder for the first run
        save(quantize([np.ones((784, HIDDEN)), np.zeros(HIDDEN), np.ones((HIDDEN, 10)), np.zeros(10)], 1), "", {})
    H, g = Host(), np.random.default_rng(1)
    a, b = os.path.join(folder, "mnist"), os.path.join(folder, "pen")
    X, y = idx(a, "train-images-idx3"), idx(a, "train-labels-idx1").ravel()
    S, L = strokes(b, "pendigits-orig.tra.Z")
    T, M = strokes(b, "pendigits-orig.tes.Z")
    n = len(S) * 4 // 5
    # 학습 자료의 뒤쪽 일부는 검증용으로 떼어 둔다. 시험 자료는 학습에 넣지 않고 정확도를 측정하는 데만 쓴다
    # The tail of the training files is kept for validation. The test files are never trained on and only measure accuracy
    wide = lambda: np.exp(g.uniform(np.log(60), np.log(215), n))
    D = dict(mx=X[:55000], my=y[:55000], mvx=X[55000:], mvy=y[55000:], px=[H.render(S[:n], wide()) for _ in range(6)], py=L[:n],
             pvx=H.render(S[n:], SIDE), pvy=L[n:], tx=idx(a, "t10k-images-idx3"), ty=idx(a, "t10k-labels-idx1").ravel(), qx=H.render(T, SIDE), qy=M)
    print("data %.0fs: train %d + %d, validation %d + %d, test %d + %d" % (time.time() - start, 55000, n, 5000, len(S) - n, len(D["tx"]), len(T)), flush=True)
    if "--sweep" in sys.argv:
        with ProcessPoolExecutor(2) as pool:  # 은닉층의 크기, 펜 자료의 비율 / hidden size, share of pen data
            for r in pool.map(sizes, [(D, h, p) for h, p in ((128, .5), (64, .5), (32, .5), (16, .5), (0, .5), (64, 0), (64, 1))]):
                print("hidden %3d  pen data %3d%%  weights %6d  validation %.2f %.2f  test MNIST %.2f pen %.2f  %ds" % tuple(r), flush=True)
        return
    curve = []
    W = train(D, HIDDEN, log=curve)
    print("train %.0fs" % (time.time() - start), flush=True)
    top = float(np.percentile(forward(W, np.concatenate([D["mx"][:5000], D["px"][0][:5000]]) / np.float32(255))[0], 99.99))
    Q = quantize(W, top)
    test = [("tx", "ty"), ("qx", "qy")]
    bits = [[k] + [round(float((infer(quantize(W, top, k), D[x])[1].argmax(1) == D[l]).mean() * 100), 2) for x, l in test] for k in (8, 7, 6, 5, 4, 3, 2)]
    results = dict(n=[len(D["tx"]), len(T)], float=[round(accuracy(W, D[x], D[l]), 2) for x, l in test], bits=bits, curve=curve)
    save(Q, "", results)
    H = Host()                # 새 가중치로 다시 컴파일해 장치의 C 코드로 측정한다 / measure with the device code and the new weights
    ok = lambda X, l: float((H.predict(X).argmax(1) == l).mean() * 100)
    for x, _ in test:
        assert (H.predict(D[x]) == infer(Q, D[x])[1]).all()
    out = H.predict(D["qx"])
    results["int8"] = [round(ok(D[x], D[l]), 2) for x, l in test]
    results["confusion"] = [np.bincount(out.argmax(1)[M == d], minlength=10).tolist() for d in range(10)]
    # 판정 보류: 기준은 검증 자료로 정하고 시험 자료로 확인한다 / reject threshold chosen on validation data
    prob = lambda X: softmax(H.predict(X) * Q["s2"] * Q["sh"])
    results["reject"] = []
    for name, x, l in (("validation", "pvx", "pvy"), ("test", "qx", "qy")):
        p = prob(D[x])
        for c in (0, .5, .6, .7, .8, .9, .95):
            keep = p.max(1) >= c
            row = [c, round(float(keep.mean() * 100), 1), round(float((p.argmax(1) == D[l])[keep].mean() * 100), 2)]
            print(name, row)
            if name == "test":
                results["reject"].append(row)
    # 글씨가 달라질 때: 크기, 위치, 굵기, 기울기 / size, position, thickness and tilt
    size = (50, 60, 80, 100, 120, 150, 180, 210)
    results["size"] = [[s, round(ok(H.render(T, s), M), 1), round(ok(H.render(T, s, fit=False), M), 1)] for s in size]
    results["shift"] = [[s, round(ok(H.render(T, SIDE, shift=(s, 0)), M), 1), round(ok(H.render(T, SIDE, shift=(s, 0), fit=False), M), 1)] for s in (0, 8, 16, 24, 32)]
    results["pen"] = [[2 * r + 1, round(ok(H.render(T, SIDE, r=r), M), 1)] for r in (1, 2, 4, 6, 8, 10, 12, 15, 18, 22)]
    results["turn"] = [[t, round(ok(H.render(T, SIDE, turn=t), M), 1)] for t in range(-60, 61, 15)]
    note = "학습 자료: MNIST(Y. LeCun, C. Cortes, CC BY-SA 3.0), Pen-Based Recognition of Handwritten Digits(E. Alpaydin, F. Alimoglu, CC BY 4.0)"
    save(Q, note, results)
    for k, v in results.items():
        print(k, v)
    print("total %.0fs" % (time.time() - start))


if __name__ == "__main__":
    main()
