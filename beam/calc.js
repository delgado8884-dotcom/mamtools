/* MAM TOOLS | 보 처짐 계산기 — 계산 로직 (화면과 분리, node 로 검산: node beam/test.js) */
(function (root) {
  'use strict';
  var G = 9.80665;
  // 재질: 세로 탄성 계수 E(N/mm²), 밀도(g/cm³), 항복점(참고, N/mm²)
  var MATS = {
    steel: { name: '강 (SS400·S45C)', E: 205000, rho: 7.85, ys: 245, src: 'E 205 GPa(일반 설계값), SS400 항복점 245 N/mm²(두께 16 mm 이하, KS D 3503)' },
    sts: { name: 'STS304', E: 193000, rho: 7.93, ys: 205, src: 'E 193 GPa, 0.2% 내력 205 N/mm²(KS D 3698)' },
    al: { name: '알루미늄 (A6063·A6061)', E: 69000, rho: 2.70, ys: 110, src: 'E 69 GPa, A6063-T5 내력 110 N/mm²(JIS H 4100 최솟값)' }
  };
  // 단면: 단면 2차 모멘트 I(mm⁴)·단면 계수 Z(mm³)·단면적 A(mm²). 하중은 세로(높이) 방향
  var SHAPES = {
    sqpipe: { name: '각파이프', use: ['b', 'h', 't'], lab: { b: '폭', h: '높이', t: '두께' },
      f: function (b, h, t) { if (!(2 * t < b && 2 * t < h)) return null; var bi = b - 2 * t, hi = h - 2 * t, I = (b * h * h * h - bi * hi * hi * hi) / 12; return { I: I, Z: I / (h / 2), A: b * h - bi * hi }; } },
    pipe: { name: '파이프', use: ['h', 't'], lab: { h: '바깥지름', t: '두께' },
      f: function (b, D, t) { if (!(2 * t < D)) return null; var d = D - 2 * t, I = Math.PI / 64 * (Math.pow(D, 4) - Math.pow(d, 4)); return { I: I, Z: I / (D / 2), A: Math.PI / 4 * (D * D - d * d) }; } },
    round: { name: '환봉', use: ['h'], lab: { h: '지름' },
      f: function (b, d) { return { I: Math.PI / 64 * Math.pow(d, 4), Z: Math.PI / 32 * Math.pow(d, 3), A: Math.PI / 4 * d * d }; } },
    rect: { name: '평철·각봉 (직사각)', use: ['b', 'h'], lab: { b: '폭', h: '높이' },
      f: function (b, h) { return { I: b * h * h * h / 12, Z: b * h * h / 6, A: b * h }; } },
    custom: { name: '직접 입력 (형강 등)', use: ['I', 'Z', 'A'], lab: { I: 'I cm⁴', Z: 'Z cm³', A: '단면적 cm²' },
      f: function (b, h, t, I, Z, A) { return { I: I * 1e4, Z: Z * 1e3, A: A * 100 }; } }
  };
  // 지지·하중: 최대 처짐 δ, 최대 굽힘 모멘트 M. P=집중 하중(N), w=고른 하중(N/mm)
  var CASES = {
    cant_p: { name: '외팔보 · 끝에 하중', d: function (P, L, EI) { return P * L * L * L / (3 * EI); }, m: function (P, L) { return P * L; } },
    cant_w: { name: '외팔보 · 고르게 하중', d: function (w, L, EI) { return w * Math.pow(L, 4) / (8 * EI); }, m: function (w, L) { return w * L * L / 2; } },
    simp_p: { name: '양끝 받침 · 가운데 하중', d: function (P, L, EI) { return P * L * L * L / (48 * EI); }, m: function (P, L) { return P * L / 4; } },
    simp_w: { name: '양끝 받침 · 고르게 하중', d: function (w, L, EI) { return 5 * w * Math.pow(L, 4) / (384 * EI); }, m: function (w, L) { return w * L * L / 8; } },
    fix_p: { name: '양끝 고정 · 가운데 하중', d: function (P, L, EI) { return P * L * L * L / (192 * EI); }, m: function (P, L) { return P * L / 8; } },
    fix_w: { name: '양끝 고정 · 고르게 하중', d: function (w, L, EI) { return w * Math.pow(L, 4) / (384 * EI); }, m: function (w, L) { return w * L * L / 12; } }
  };
  // 자중(고른 하중)에 쓸 같은 지지 방식
  var SELF = { cant_p: 'cant_w', cant_w: 'cant_w', simp_p: 'simp_w', simp_w: 'simp_w', fix_p: 'fix_w', fix_w: 'fix_w' };
  function n(v) { var x = Number(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(x) ? x : NaN; }
  function compute(o) {
    var S = SHAPES[o.shape], Mt = MATS[o.mat], C = CASES[o.cs];
    if (!S || !Mt || !C) return { err: '선택 확인' };
    var v = { b: n(o.b), h: n(o.h), t: n(o.t), I: n(o.I), Z: n(o.Z), A: n(o.A) };
    for (var i = 0; i < S.use.length; i++) if (!(v[S.use[i]] > 0)) return { err: S.lab[S.use[i]] + ' 입력' };
    var L = n(o.L), kg = n(o.kg);
    if (!(L > 0)) return { err: '길이 입력' };
    if (!(kg >= 0)) return { err: '하중 입력' };
    var sec = S.f(v.b, v.h, v.t, v.I, v.Z, v.A); if (!sec || !(sec.I > 0) || !(sec.Z > 0)) return { err: '두께가 너무 큼' };
    var EI = Mt.E * sec.I, load = kg * G, point = /_p$/.test(o.cs);
    var q = point ? load : load / L;            // N 또는 N/mm
    var d = C.d(q, L, EI), M = C.m(q, L);
    var selfKg = o.self ? sec.A * L * Mt.rho / 1e6 : 0, ds = 0, Ms = 0;
    if (selfKg > 0) { var cs = CASES[SELF[o.cs]], w = selfKg * G / L; ds = cs.d(w, L, EI); Ms = cs.m(w, L); }
    // 최대 모멘트 자리가 같은 경우만 더함(외팔 = 고정단, 양끝 받침 = 가운데, 양끝 고정 = 고정단). 처짐 최대 자리도 같음
    var dt = d + ds, Mtot = M + Ms, sig = Mtot / sec.Z;
    return { I: sec.I, Z: sec.Z, A: sec.A, selfKg: selfKg, delta: dt, dLoad: d, dSelf: ds, M: Mtot, sigma: sig, ratio: dt > 0 ? L / dt : Infinity, sf: sig > 0 ? Mt.ys / sig : Infinity, ys: Mt.ys };
  }
  var api = { compute: compute, MATS: MATS, SHAPES: SHAPES, CASES: CASES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BeamCalc = api;
})(this);
