/* MAM TOOLS | 볼트 조임 토크·축력 계산기 — 계산 로직 (화면과 분리, node 로 검산: node bolt/test.js) */
(function (root) {
  'use strict';
  // 미터 보통 나사: 피치 P, 유효 단면적 As(ISO 898-1), 머리 자리 지름 dw(육각 맞변 ≈ 렌치 볼트 머리 지름), 볼트 구멍 dh(ISO 273 중급)
  var SIZES = [
    { m: 'M3', d: 3, P: 0.5, As: 5.03, dw: 5.5, dh: 3.4 },
    { m: 'M4', d: 4, P: 0.7, As: 8.78, dw: 7, dh: 4.5 },
    { m: 'M5', d: 5, P: 0.8, As: 14.2, dw: 8, dh: 5.5 },
    { m: 'M6', d: 6, P: 1, As: 20.1, dw: 10, dh: 6.6 },
    { m: 'M8', d: 8, P: 1.25, As: 36.6, dw: 13, dh: 9 },
    { m: 'M10', d: 10, P: 1.5, As: 58.0, dw: 16, dh: 11 },
    { m: 'M12', d: 12, P: 1.75, As: 84.3, dw: 18, dh: 13.5 },
    { m: 'M14', d: 14, P: 2, As: 115, dw: 21, dh: 15.5 },
    { m: 'M16', d: 16, P: 2, As: 157, dw: 24, dh: 17.5 },
    { m: 'M20', d: 20, P: 2.5, As: 245, dw: 30, dh: 22 },
    { m: 'M24', d: 24, P: 3, As: 353, dw: 36, dh: 26 },
    { m: 'M30', d: 30, P: 3.5, As: 561, dw: 46, dh: 33 }
  ];
  // 강도 구분: 항복점(0.2% 내력) 최솟값 N/mm²
  var GRADES = {
    '8.8': { name: '8.8 (일반 강 볼트)', ys: function (d) { return d <= 16 ? 640 : 660; }, src: 'ISO 898-1 (M16 이하 640, 초과 660)' },
    '10.9': { name: '10.9', ys: function () { return 940; }, src: 'ISO 898-1' },
    '12.9': { name: '12.9 (렌치 볼트 흔한 등급)', ys: function () { return 1100; }, src: 'ISO 898-1' },
    'A2-70': { name: 'A2-70 · A4-70 (스테인리스)', ys: function () { return 450; }, src: 'ISO 3506-1' }
  };
  // 마찰 계수(나사면·자리면 같은 값으로 봄)
  var MU = {
    '0.10': '0.10 · 윤활제(이황화몰리브덴 등) 바름',
    '0.14': '0.14 · 새 볼트, 약간 기름 (보통)',
    '0.20': '0.20 · 건조·녹 제거 안 함·스테인리스'
  };
  function n(v) { var x = Number(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(x) ? x : NaN; }
  // 한 치수: 목표 축력 F(N) = 이용률 × 항복점 × As, 토크 T = F × (0.16P + 0.58 μ d2 + μ Dkm/2)
  function one(s, grade, mu, use) {
    var G = GRADES[grade]; if (!G || !(mu > 0) || !(use > 0)) return { err: true };
    var ys = G.ys(s.d), F = use / 100 * ys * s.As;
    var d2 = s.d - 0.6495 * s.P, Dkm = (s.dw + s.dh) / 2;
    var kP = 0.16 * s.P, kG = 0.58 * mu * d2, kK = mu * Dkm / 2, k = kP + kG + kK;   // mm
    var T = F * k / 1000;   // N·mm → N·m
    return { m: s.m, F: F, T: T, ys: ys, sig: F / s.As, d2: d2, Dkm: Dkm, K: k / s.d, share: { pitch: kP / k, thread: kG / k, head: kK / k } };
  }
  function compute(o) {
    var mu = n(o.mu), use = n(o.use), s = SIZES.filter(function (x) { return x.m === o.m; })[0];
    return { sel: s ? one(s, o.grade, mu, use) : { err: true }, all: SIZES.map(function (x) { return one(x, o.grade, mu, use); }) };
  }
  var api = { compute: compute, one: one, SIZES: SIZES, GRADES: GRADES, MU: MU };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BoltCalc = api;
})(this);
