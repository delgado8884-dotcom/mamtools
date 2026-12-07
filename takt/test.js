// 검산: node takt/test.js
const T = require('./calc.js'); let bad = 0;
const eq = (a, b, m) => { if (Math.abs(a - b) > 1e-9) { bad++; console.log('다름', m, a, b); } };
eq(T.takt(8, 60, 420), 60, '8h·휴식60분·420개 → 60 s');
eq(T.takt(20, 0, 2400), 30, '20h·2400개 → 30 s');
const c = T.cycle([{ t: 2 }, { t: 3 }, { t: 1.5, with: true }, { t: 4 }]);   // 0~2, 2~5, 2~3.5 (같이), 5~9
eq(c.ct, 9, '사이클 9'); eq(c.ops[2].start, 2, '같이 시작'); eq(c.ops[3].start, 5, '긴 쪽 끝나고');
const c2 = T.cycle([{ t: 5 }, { t: 1, with: true }, { t: 2 }]); eq(c2.ops[2].start, 5, '짧은 병렬 뒤에도 긴 쪽 끝나고'); eq(c2.ct, 7, '사이클 7');
const r = T.compute({ hours: 8, breakMin: 60, target: 420, ops: [{ t: 30 }, { t: 25 }] }); eq(r.margin, 5, '여유 5'); eq(r.perDay, 458, '하루 25200/55 = 458');
const ops = [{ t: 3 }, { t: 1 }, { t: 8 }, { t: 2, with: true }, { t: 3 }];
const a = T.autoFill(ops, 16.8, 0.85); eq(a.join(','), '2.9,1,7.6,1.9,2.9', '자동 채움 시간');
const ca = T.cycle(ops.map((o, i) => ({ t: a[i], with: o.with }))).ct; if (Math.abs(ca - 14.28) > 0.15) { bad++; console.log('FAIL 자동 사이클', ca); }
eq(T.autoFill([{ t: 0 }, { t: 0 }], 10, 1).join(','), '5,5', '빈 시간은 똑같이 나눔');
console.log(bad ? `다름 ${bad}` : '검산 통과'); process.exit(bad ? 1 : 0);
