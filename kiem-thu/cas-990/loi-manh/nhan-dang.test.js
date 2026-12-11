// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
// Kiểm thử nhan-dang.js — chạy: node nhan-dang.test.js
// Dữ liệu: nhan-dang.test.json (sinh bằng mpmath). Mỗi dạng tìm được được tính lại bằng hằng số của chính mô-đun
// ở 100 chữ số và so với giá trị vào (60 chữ số); số "không" phải trả null (không đoán bừa).
'use strict';
const ND = require('./nhan-dang.js')(), D = require('./nhan-dang.test.json');
const P = 100, T = 10n ** BigInt(P);
function big(s, w){ const m = /^([+-]?)(\d*)\.?(\d*)(?:e([+-]?\d+))?$/i.exec(s); const so = (m[2] || '0') + m[3]; let mu = (m[4] ? +m[4] : 0) - m[3].length + w, v = BigInt(so);
  if (mu >= 0) v *= 10n ** BigInt(mu); else { const d = 10n ** BigInt(-mu); v = (v * 2n + d) / (2n * d); } return m[1] === '-' ? -v : v; }
// tính lại chuỗi kết quả: tổng các hạng tử dạng [±] a[*K][/q] với K là tên trong HANG; hoặc (u ± v*sqrt(m))/q
const H = {}; for (const k in ND.HANG) H[ND.HANG[k].s] = ND.HANG[k].v * T / (10n ** 110n);
function giaTri(s){
  let q = 1n, t = s; const mq = /^\((.*)\)\/(\d+)$/.exec(t); if (mq) { t = mq[1]; q = BigInt(mq[2]); }
  let tong = 0n; const hang = t.replace(/ - /g, ' + -').split(' + ');
  for (let h of hang) { let am = false; if (h[0] === '-') { am = true; h = h.slice(1); }
    let mau = 1n; const mm = /^(.*)\/\(?([^()]*?)\)?$/.exec(h);
    let tu = h, ngh = null; if (mm) { tu = mm[1]; if (/^\d+$/.test(mm[2])) mau = BigInt(mm[2]); else { const x = /^(?:(\d+)\*)?(.*)$/.exec(mm[2]); mau = BigInt(x[1] || 1); ngh = x[2]; } }
    let v; const mt = /^(\d+)\*(.*)$/.exec(tu);
    const K = n => { if (H[n] !== undefined) return H[n]; const r = /^sqrt\((\d+)\)$/.exec(n); if (r) { let a = BigInt(r[1]) * T * T, x = 1n << BigInt((a.toString(2).length >> 1) + 1); for (;;) { const y = (x + a / x) >> 1n; if (y >= x) break; x = y; } return x; } throw Error('?' + n); };
    if (/^\d+$/.test(tu)) v = BigInt(tu) * T; else if (mt) v = BigInt(mt[1]) * K(mt[2]); else v = K(tu);
    if (ngh) v = v * T / K(ngh);
    tong += (am ? -v : v) / mau; }
  return tong / q;
}
let dat = 0, hong = 0;
for (const [e, x] of D.co) { const r = ND.nhanDang(x, 60); let ok = false;
  if (r) { try { const a = giaTri(r.s), b = big(x, P), sai = a - b < 0n ? b - a : a - b; ok = sai * 10n ** 52n < T * (b < 0n ? -b : b) / T + T / 10n ** 48n; } catch (err) { ok = false; } }
  if (ok) dat++; else { hong++; console.log('HỎNG (phải nhận dạng):', e, x, r && r.s); } }
for (const [e, x] of D.khong) { const r = ND.nhanDang(x, 60); if (!r) dat++; else { hong++; console.log('HỎNG (phải null):', e, x, '->', r.s); } }
// số chữ số ít: không được nhận dạng
for (const x of ['0.2721982612879502663', '3.14159265358979']) { if (!ND.nhanDang(x, x.replace(/\D/g, '').length)) dat++; else { hong++; console.log('HỎNG (ít chữ số):', x); } }
console.log(dat + '/' + (dat + hong) + ' đạt'); if (hong) process.exit(1);
