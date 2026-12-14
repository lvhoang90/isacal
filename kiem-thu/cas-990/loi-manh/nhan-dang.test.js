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
const H = {}; for (const k in ND.HANG) H[ND.HANG[k].s] = ND.HANG[k].v * T / (10n ** BigInt(ND.P || 110)); // 14/12/2026: lấy thang của mô-đun (110 -> 150)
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
// 14/12/2026 (vòng 5, V5-20): 130 chữ số, tổ hợp hữu tỉ mẫu lớn của 1, π, e, √2, √3, √5, ln 2, ln 3 (giá trị sinh bằng mpmath 200 chữ số)
for (const [x, mong] of [['-0.02893697931668385225610544563560942501179757530197210622554243209214383773177270808965136300809329212849856186621143256791866619666', '1234/567 - 89*pi/101 + 23*e/45 - 17*sqrt(5)/19 + 31*ln(3)/29'],
  ['7.788407087670545265008040022453004728067689749004135517830997080444905750684559803690572467227441651252956963679186046655551648123', null]]) {
  const r = ND.nhanDang(x, 130); const ok = mong ? r && r.s === mong : r && Math.abs(Number(giaTri(r.s) * 10n ** 20n / T) / 1e20 - Number(x.slice(0, 18))) < 1e-14;
  if (ok) dat++; else { hong++; console.log('HỎNG (130 chữ số):', x.slice(0, 30), r && r.s); } }
// số ngẫu nhiên 130 chữ số: phải trả null dù đã nới giới hạn hệ số
for (const x of ['-0.6915107309438192270620044453043801306807052686163635302726916922828937583171028944923932492944894455334913930180733860793959019096', '-0.3375994653135653276537596411686764779472147208917207492354104994726402200494880496799784798965403311138933102790695622130514015514', '0.2829273470306816300119738943338829879789860352993911332448569546739321223645681927240300217947978354080929254592791220809881415787']) { if (!ND.nhanDang(x, 130)) dat++; else { hong++; console.log('HỎNG (ngẫu nhiên phải null):', x.slice(0, 30)); } }
console.log(dat + '/' + (dat + hong) + ' đạt'); if (hong) process.exit(1);
