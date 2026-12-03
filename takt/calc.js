/* MAM TOOLS | 사이클 타임·택타임 계산기 — 계산 로직 (화면과 분리, node 로 검산: node takt/test.js) */
(function (root) {
  'use strict';
  function n(v) { var x = Number(String(v == null ? '' : v).replace(/,/g, '')); return isFinite(x) ? x : NaN; }

  // 택타임(s) = (하루 가동 시간 h × 3600 − 휴식 min × 60) / 목표 생산량
  function takt(hours, breakMin, target) {
    var h = n(hours), b = n(breakMin) || 0, q = n(target);
    if (!(h > 0) || !(q > 0) || b < 0) return NaN;
    var sec = h * 3600 - b * 60;
    return sec > 0 ? sec / q : NaN;
  }

  // 동작 줄: {name, t(초), with: true 면 앞 동작과 같이 시작, false 면 지금까지 끝난 동작 뒤에 시작}
  function cycle(ops) {
    var out = [], end = 0, prevStart = 0;
    ops.forEach(function (o, i) {
      var t = n(o.t); if (!(t >= 0)) t = 0;
      var s = i > 0 && o.with ? prevStart : end;
      out.push({ name: o.name || '', start: s, t: t, end: s + t });
      prevStart = s; end = Math.max(end, s + t);
    });
    return { ops: out, ct: end };
  }

  function compute(input) {
    var T = takt(input.hours, input.breakMin, input.target);
    var C = cycle(input.ops || []);
    var avail = n(input.hours) * 3600 - (n(input.breakMin) || 0) * 60;
    return { takt: T, ct: C.ct, ops: C.ops, margin: T - C.ct, perDay: C.ct > 0 && avail > 0 ? Math.floor(avail / C.ct) : NaN };
  }

  var api = { compute: compute, takt: takt, cycle: cycle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TaktCalc = api;
})(this);
