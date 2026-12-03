/* MAM TOOLS | 무게 계산기 — 계산 로직 (화면과 분리, node 로 검산: node weight/test.js) */
(function (root) {
  'use strict';
  // 밀도 g/cm³ 와 출처
  var MATS = {
    ss400: { name: 'SS400·S45C (강)', rho: 7.85, src: 'KS D 3503 · KS D 3752 단위 질량 산출 기준' },
    sts304: { name: 'STS304', rho: 7.93, src: 'KS D 3698 · JIS G 4304' },
    sts316: { name: 'STS316', rho: 7.98, src: 'KS D 3698 · JIS G 4304' },
    al6061: { name: 'AL6061', rho: 2.70, src: 'ASM Handbook Vol.2' },
    al6063: { name: 'AL6063', rho: 2.69, src: 'ASM Handbook Vol.2' },
    al5052: { name: 'AL5052', rho: 2.68, src: 'ASM Handbook Vol.2' },
    c1100: { name: '구리 C1100', rho: 8.89, src: 'JIS H 3100' },
    c3604: { name: '황동 C3604', rho: 8.50, src: 'ASM Handbook Vol.2' }
  };
  // 형상: 쓰는 칸(a, b, t, L)과 단면적 mm²
  var SHAPES = {
    plate:   { name: '철판', use: ['a', 't', 'L'], lab: { a: '가로', t: '두께', L: '세로' }, area: function (a, b, t) { return a * t; } },
    round:   { name: '환봉', use: ['a', 'L'], lab: { a: '지름', L: '길이' }, area: function (a) { return Math.PI / 4 * a * a; } },
    square:  { name: '각봉', use: ['a', 'L'], lab: { a: '한 변', L: '길이' }, area: function (a) { return a * a; } },
    pipe:    { name: '파이프', use: ['a', 't', 'L'], lab: { a: '바깥지름', t: '두께', L: '길이' }, area: function (a, b, t) { return t * 2 < a ? Math.PI / 4 * (a * a - (a - 2 * t) * (a - 2 * t)) : NaN; } },
    sqpipe:  { name: '각파이프', use: ['a', 'b', 't', 'L'], lab: { a: '가로', b: '세로', t: '두께', L: '길이' }, area: function (a, b, t) { return t * 2 < a && t * 2 < b ? a * b - (a - 2 * t) * (b - 2 * t) : NaN; } },
    flat:    { name: '평철', use: ['a', 't', 'L'], lab: { a: '폭', t: '두께', L: '길이' }, area: function (a, b, t) { return a * t; } },
    profile: { name: 'AL 프로파일', use: ['a', 'L'], lab: { a: '단면적(mm²)', L: '길이' }, area: function (a) { return a; } }
  };
  function n(v) { var x = Number(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(x) ? x : NaN; }

  // 한 줄: kg/m, 개당 kg, 줄 합계 kg
  function row(r) {
    var S = SHAPES[r.shape], M = MATS[r.mat];
    if (!S || !M) return { err: true };
    var a = n(r.a), b = n(r.b), t = n(r.t), L = n(r.L), q = Math.max(1, Math.round(n(r.qty) || 1));
    var need = { a: a, b: b, t: t, L: L };
    for (var i = 0; i < S.use.length; i++) if (!(need[S.use[i]] > 0)) return { err: true };
    var A = S.area(a, b, t);
    if (!(A > 0)) return { err: true };
    var kgm = A * M.rho / 1000;            // mm² × g/cm³ ÷ 1000 = kg/m
    var each = kgm * L / 1000;
    return { area: A, kgm: kgm, each: each, sum: each * q, qty: q };
  }
  function compute(rows) {
    var out = (rows || []).map(row);
    return { rows: out, total: out.reduce(function (s, x) { return s + (x.err ? 0 : x.sum); }, 0) };
  }
  var api = { compute: compute, row: row, MATS: MATS, SHAPES: SHAPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.WeightCalc = api;
})(this);
