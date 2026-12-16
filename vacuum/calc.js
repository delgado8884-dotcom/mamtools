/* MAM TOOLS | 진공 패드 흡착력 계산기 — 계산 로직 (화면과 분리, node 로 검산: node vacuum/test.js) */
(function (root) {
  'use strict';
  var G = 9.80665;
  var DIAS = [2, 4, 6, 8, 10, 13, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];   // 흔한 패드 지름(mm)
  // 들어 올리는 방향: 안전율
  var DIRS = {
    flat: { name: '눕혀서 위로 들기 (패드가 위)', sf: 4 },
    side: { name: '세워서 옆면 잡기 (밀림)', sf: 8 }
  };
  function n(v) { var x = Number(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(x) ? x : NaN; }
  // 이론 흡착력 W(N) = 진공 압력(kPa) × 패드 면적(mm²) ÷ 1000
  function force(kPa, D) { return kPa * Math.PI / 4 * D * D / 1000; }
  function compute(o) {
    var kg = n(o.kg), cnt = Math.round(n(o.cnt)), kPa = Math.abs(n(o.kPa)), acc = n(o.acc) || 0, D = DIRS[o.dir];
    if (!(kg > 0)) return { err: '무게 입력' };
    if (!(cnt >= 1)) return { err: '패드 수 입력' };
    if (!(kPa > 0 && kPa < 101)) return { err: '진공 압력 1~100 kPa' };
    if (!D) return { err: '방향 선택' };
    var sf = n(o.sf) > 0 ? n(o.sf) : D.sf;
    var load = kg * (G + Math.max(0, acc));              // 위로 가속할 때 더해지는 힘(눕혀 들기 기준)
    var need = load * sf / cnt;                          // 패드 1개가 내야 할 이론 흡착력 N
    var Dmin = Math.sqrt(need * 1000 / kPa * 4 / Math.PI);
    var pick = DIAS.filter(function (d) { return d >= Dmin; })[0] || null;
    var rows = DIAS.map(function (d) { var f = force(kPa, d); return { D: d, f: f, kgf: f / G, ok: f >= need, sfReal: f * cnt / load }; });
    return { load: load, need: need, sf: sf, Dmin: Dmin, pick: pick, rows: rows };
  }
  var api = { compute: compute, force: force, DIAS: DIAS, DIRS: DIRS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VacuumCalc = api;
})(this);
