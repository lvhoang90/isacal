// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
// Kiểm thử tùy chọn vùng quy ước của mô-đun đơn vị: 'qt' (quốc tế, NIST) và 'vn' (Việt Nam).
const math = require('../../../vendor/mathjs-15.3.0.min.js');
const loiDonVi = require('./don-vi.js');
const QT = loiDonVi(math), QT2 = loiDonVi(math, { vung: 'qt' }), VN = loiDonVi(math, { vung: 'vn' });
const CA = [
  [QT, '1 atm', 'mmHg', '759.999891726'], [QT2, '1 atm', 'mmHg', '759.999891726'], [VN, '1 atm', 'mmHg', '760'],
  [VN, '1 atm', 'mmHg_qu', '759.999891726'], [VN, '760 mmHg', 'Pa', '101325'], [QT, '1 atm', 'Torr', '760'], [VN, '1 atm', 'Torr', '760'],
  [QT, '1 cal', 'J', '4.184'], [VN, '1 cal', 'J', '4.1868'], [QT, '1 kcal', 'J', '4184'], [VN, '1 kcal', 'J', '4186.8'],
  [VN, '1 cal_th', 'J', '4.184'], [QT, '1 cal_th', 'J', '4.184'], [VN, '1 cal_IT', 'J', '4.1868'], [QT, '1 cal_IT', 'J', '4.1868'],
  [VN, '1 tạ', 'kg', '100'], [VN, '1 yến', 'kg', '10'], [VN, '1 lạng', 'g', '100'], [QT, '1 tạ', 'kg', '100'],
];
let dat = 0;
for (const [U, a, b, mong] of CA) {
  let r; try { r = U.doi(a, b).thapPhan; } catch (e) { r = 'LỖI ' + e.message; }
  if (String(r) === mong) dat++; else console.log('SAI', a, '->', b, ':', r, '(mong', mong + ')');
}
console.log('don-vi-vung: ' + dat + '/' + CA.length + ' ca đạt');
process.exit(dat === CA.length ? 0 : 1);
