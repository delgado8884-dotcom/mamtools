const W = require('./calc.js');
let bad = 0;
function eq(name, got, want, tol) { if (Math.abs(got - want) > tol) { bad++; console.log('FAIL', name, got, want); } else console.log('ok  ', name, got.toFixed(3)); }
eq('환봉 Ø50 SS 1m kg/m', W.row({ shape: 'round', mat: 'ss400', a: 50, L: 1000 }).kgm, 15.41, 0.01);
eq('철판 1000×2000×10 SS', W.row({ shape: 'plate', mat: 'ss400', a: 1000, t: 10, L: 2000 }).each, 157.0, 0.01);
eq('파이프 60.5×3.2 SS kg/m (KS D 3566 4.52)', W.row({ shape: 'pipe', mat: 'ss400', a: 60.5, t: 3.2, L: 1000 }).kgm, 4.52, 0.01);
eq('평철 50×6 SS kg/m (2.36)', W.row({ shape: 'flat', mat: 'ss400', a: 50, t: 6, L: 1000 }).kgm, 2.355, 0.01);
eq('각봉 □20 SS kg/m (3.14)', W.row({ shape: 'square', mat: 'ss400', a: 20, L: 1000 }).kgm, 3.14, 0.01);
eq('각파이프 50×50×2.3 SS kg/m (3.45, R 무시)', W.row({ shape: 'sqpipe', mat: 'ss400', a: 50, b: 50, t: 2.3, L: 1000 }).kgm, (2500 - 45.4 * 45.4) * 7.85 / 1000, 1e-9);
eq('STS304 판 1000×1000×1', W.row({ shape: 'plate', mat: 'sts304', a: 1000, t: 1, L: 1000 }).each, 7.93, 1e-9);
eq('프로파일 160mm² 6063 1m', W.row({ shape: 'profile', mat: 'al6063', a: 160, L: 1000 }).kgm, 0.4304, 1e-6);
eq('수량 3 합계', W.row({ shape: 'round', mat: 'ss400', a: 50, L: 1000, qty: 3 }).sum, 15.413 * 3, 0.01);
if (!W.row({ shape: 'pipe', mat: 'ss400', a: 10, t: 6, L: 100 }).err) { bad++; console.log('FAIL 두께>반지름 거부'); }
if (!W.row({ shape: 'round', mat: 'ss400', a: 10 }).err) { bad++; console.log('FAIL 길이 없음 거부'); }
eq('여러 줄 합계', W.compute([{ shape: 'plate', mat: 'ss400', a: 1000, t: 10, L: 2000 }, { shape: 'round', mat: 'x', a: 1, L: 1 }, { shape: 'round', mat: 'ss400', a: 50, L: 1000 }]).total, 157 + 15.413, 0.01);
console.log(bad ? bad + ' FAIL' : 'ALL OK'); process.exit(bad ? 1 : 0);
