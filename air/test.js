// 검산: 공압 회로도(mam-air)의 cylCalc 와 같은 값이 나오는지 — node air/test.js
const fs = require('fs'), A = require('./calc.js');
const src = fs.readFileSync(__dirname + '/../../mam-air/web/index.html', 'utf8');
const pick = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const code = pick('const num = (v, d)', '// SMC 실린더 형번') + pick('const qtyOf', '// I/O:').replace(/function calcAll[\s\S]*$/, '');
const SYM = { get: k => ({ dbl: { name: '복동 실린더', cat: '실린더' }, sgl: { name: '단동 실린더', cat: '실린더' } })[k] };
const parseModel = () => ({});
const cylCalc = new Function('SYM', 'parseModel', code + '; return cylCalc;')(SYM, parseModel);
let bad = 0, n = 0;
for (const P of [0.3, 0.5, 0.7]) for (const D of [10, 20, 32, 50, 100]) for (const L of [25, 100, 300]) for (const d of [0, D * 0.3]) for (const t of ['double', 'single'])
  for (const [tod, tlen] of [[6, 1], [4, 0], [8, 2.5]]) for (const cpm of [1, 12, 60]) for (const qty of [1, 3]) {
    const c = { sym: t === 'single' ? 'sgl' : 'dbl', bore: D, stroke: L, rod: d, cpm, tod, tlen, qty, tt: 0.1 };
    const ref = cylCalc(c, { P, cpm: 10, t: 1, tod: 6, tlen: 1 }).q;
    const mine = A.compute({ pressure: P, rows: [{ type: t, bore: D, stroke: L, rod: d, cpm, tod, tlen, qty }] }).sum;
    n++; if (Math.abs(ref - mine) > 1e-9 * Math.max(1, ref)) { bad++; if (bad < 5) console.log('다름', P, D, L, d, t, tod, tlen, cpm, qty, ref, mine); }
  }
console.log(`검산 ${n}건, 다름 ${bad}`); process.exit(bad ? 1 : 0);
