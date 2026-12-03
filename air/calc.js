/* MAM TOOLS | 공기 소비량 계산기 — 계산 로직 (화면과 분리, node 로 검산)
   계산식은 공압 회로도(products/mam-air/web/index.html cylCalc)와 같다 — 검산: node air/test.js */
(function (root) {
  'use strict';
  var ATM = 0.1013;   // 대기압 MPa
  // 튜브 바깥지름 → 안지름 (폴리우레탄 튜브 표준 치수)
  var TUBES = { 4: 2.5, 6: 4, 8: 5, 10: 6.5, 12: 8 };

  function n(v) { var x = Number(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(x) ? x : NaN; }

  // 실린더 한 줄. type: 'double' 복동, 'single' 단동(스프링 복귀)
  // cpm: 분당 왕복 수, rod: 로드 지름(모르면 0 → 로드 무시 = 소비량 많게, 안전측)
  function row(r, P) {
    var D = n(r.bore), L = n(r.stroke), cpm = n(r.cpm), q = Math.max(1, Math.round(n(r.qty) || 1));
    var d = n(r.rod); if (!(d > 0 && d < D)) d = 0;
    var tod = TUBES[n(r.tod)] ? n(r.tod) : 6, tlen = n(r.tlen); if (!(tlen >= 0)) tlen = 0;
    if (!(D > 0) || !(L > 0) || !(cpm > 0)) return { err: true };
    var single = r.type === 'single';
    var rr = (P + ATM) / ATM;
    var A1 = Math.PI / 4 * D * D, A2 = Math.PI / 4 * (D * D - d * d);
    var Acyl = single ? A1 : A1 + A2;
    var vCyl = Acyl * L * rr * 1e-6;                                                     // 1회 왕복 실린더 안 공기 (L, ANR)
    var vTube = Math.PI / 4 * TUBES[tod] * TUBES[tod] * tlen * 1000 * (single ? 1 : 2) * (P / ATM) * 1e-6;   // 튜브 안 공기 (L, ANR)
    return { vCyl: vCyl, vTube: vTube, perCycle: vCyl + vTube, q: (vCyl + vTube) * cpm * q, qty: q };
  }

  function compute(input) {
    var P = n(input.pressure);
    if (!(P > 0 && P <= 1)) return { error: '압력은 0~1 MPa' };
    var margin = n(input.margin); if (!(margin >= 1)) margin = 1.2;
    var rows = (input.rows || []).map(function (r) { return row(r, P); });
    var sum = rows.reduce(function (a, x) { return a + (x.err ? 0 : x.q); }, 0);
    return { P: P, rows: rows, sum: sum, margin: margin, need: sum * margin };
  }

  var api = { compute: compute, row: row, ATM: ATM, TUBES: TUBES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AirCalc = api;
})(this);
