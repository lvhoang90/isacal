// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
// Kiểm thử dao-dong.js — chạy: node dao-dong.test.js (đáp số trong dao-dong.test.json, sinh bằng mpmath)
'use strict';
const D = require('path').join(__dirname, '..', '..', '..');
const math = require(D + '/vendor/mathjs-15.3.0.min.js'), SC = require('./so-cao.js')(math), DD = require('./dao-dong.js')(math, SC), T = require('./dao-dong.test.json');
let dat = 0, hong = 0;
for (const [f, a, v] of T.co) { const r = DD.tinh(f, 'x', a, 60, 15000); let ok = false;
  if (r && !r.phanKy && r.chuSoTin >= (r.cach === 'levin' ? 40 : 50)) { const n = r.chuSoTin - 1, cat = s => s.replace('-', '').replace('.', '').replace(/^0+/, '').slice(0, n).padEnd(n, '0'); ok = cat(r.s) === cat(v) || Math.abs(+cat(r.s).slice(-3) - +cat(v).slice(-3)) <= 1; }
  if (ok) dat++; else { hong++; console.log('HỎNG', f, a, r, v); } }
for (const [f, a] of T.null) { const r = DD.tinh(f, 'x', a, 60, 15000); if (!r || r.phanKy) dat++; else { hong++; console.log('HỎNG (không được ra giá trị)', f, a, r); } }
console.log(dat + '/' + (dat + hong) + ' đạt'); if (hong) process.exit(1);
