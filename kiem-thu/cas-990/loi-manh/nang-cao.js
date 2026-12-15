// @ts-check
// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
/*
 * nang-cao.js — LỆNH NÂNG CAO cho ISACAL 990 (15/12/2026, thầy giao: "làm các lệnh ptvp, grad, curl, hessian, rref, expm, groebner đầy đủ").
 *  - Giải tích vectơ: grad, div, curl, laplacian, jacobian, hessian; cực trị hàm nhiều biến: cuctri.
 *  - Cơ sở Gröbner trên Q (thuật toán Buchberger, phân số BigInt, thứ tự lex, grlex, grevlex): groebner.
 *  - Giải hệ đa thức bằng Gröbner (dùng cho cuctri): đủ mọi nghiệm thực khi hệ có hữu hạn nghiệm.
 *  - Ma trận: expm (hàm mũ ma trận, đúng bằng Laplace ngược của (sI − A)⁻¹, số bằng Taylor + bình phương), pinv (giả nghịch đảo đúng
 *    bằng phân tích hạng), svd (giá trị kỳ dị).
 *  - Phương trình vi phân: hạ cấp (thiếu y, thiếu x), giải số bài toán giá trị đầu (Dormand–Prince 5(4) bước thích nghi).
 * Nguyên tắc như các mô-đun khác: kết quả phải tự kiểm (thế lại bằng số); không chắc thì báo, không đoán.
 * loiNangCao(B, T): B = các hàm của casCore ({H, nerdamer, math, tx, split, vars, norm}); T = tiện ích của gan.js ({M, thu}).
 * Trả về { lenh: {ten: hàm(mảng đối số thô) → kết quả | null}, boc: {giaivp: hàm bọc lệnh giaivp cũ} }.
 */
/* ---- Kiểu dữ liệu (JSDoc, kiểm bằng TypeScript: npx tsc -p kiem-thu/cas-990/loi-manh) ----
 * Kiểu chỉ là chú thích: tệp vẫn là JavaScript thuần, đóng gói và chạy như cũ. */
/**
 * Các hàm của casCore mà mô-đun dùng.
 * @typedef {object} CasCore
 * @property {any} H                         bảng lệnh của casCore (H.sum, H.tp, H.N…)
 * @property {any} nerdamer                  thư viện nerdamer 2.1.0
 * @property {any} math                      thư viện mathjs 15.3.0
 * @property {(s: string) => string} tx      đổi biểu thức sang TeX
 * @property {(s: string) => string[]} split tách đối số theo dấu phẩy cấp ngoài cùng
 * @property {(s: string) => string[]} vars  các biến tự do của biểu thức
 * @property {(s: string) => string} [norm]  cú pháp người dùng → cú pháp nội bộ (ln → log, log → log10)
 */
/**
 * Tiện ích của gan.js.
 * @typedef {object} TienIch
 * @property {(ten: string) => any} M                       lấy mô-đun lõi mạnh theo tên ('soHoc', 'soCao', 'daThuc', 'viPhan'…)
 * @property {<R>(f: () => R) => (R | null)} thu            chạy f, lỗi thì trả null
 */
/**
 * Kết quả một lệnh, như casCore hiển thị.
 * @typedef {object} KetQua
 * @property {string} s              kết quả dạng chữ
 * @property {string | null} [d]     giá trị thập phân (nếu có)
 * @property {string | null} [tex]   dạng TeX (nếu có)
 * @property {string} [ghi]          ghi chú, cách tính
 * @property {string} [note]
 */
/** Lệnh nâng cao: nhận mảng đối số thô (chuỗi), trả kết quả; null = không nhận, để lệnh cũ xử lý.
 * @typedef {(a: string[]) => (KetQua | null)} Lenh */
/** Lỗi báo thẳng cho người dùng (không rơi về đường tính khác).
 * @typedef {Error & {nem?: boolean}} LoiNem */
/** Phân số đúng: tử n, mẫu d > 0, tối giản.
 * @typedef {{n: bigint, d: bigint}} PhanSo */
/** So sánh hai bộ số mũ (thứ tự đơn thức lex, grlex, grevlex): dương nếu a lớn hơn.
 * @typedef {(a: number[], b: number[]) => number} ThuTu */
/** Hệ phương trình vi phân bậc nhất Y' = F(x, Y).
 * @typedef {(x: number, Y: number[]) => number[]} HamVP */

/**
 * @param {CasCore} B
 * @param {TienIch} T
 * @returns {{lenh: Object<string, Lenh>, bocGiaivp: (cu: Lenh) => Lenh, _noi: object}}
 */
function loiNangCao(B, T){
'use strict';
const ner = B.nerdamer, math = B.math, thu = T.thu;
/** @param {string} m @returns {LoiNem} */
const LOI = m => { const e = /** @type {LoiNem} */ (new Error(m)); e.nem = true; return e; };
const chuan = t => String(t).replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi');
const nm = t => { const s = chuan(t).trim(); return B.norm ? B.norm(s) : s; };     // cú pháp người dùng → cú pháp nerdamer (log = ln)
const TT = 'xyztwuv';
function sapBien(vs){ return vs.slice().sort((a, b) => { const i = TT.indexOf(a), j = TT.indexOf(b); return ((i < 0 ? 99 : i) - (j < 0 ? 99 : j)) || (a < b ? -1 : a > b ? 1 : 0); }); }
function bienCua(fs){ const s = new Set(); fs.forEach(f => (thu(() => B.vars(f)) || []).forEach(v => s.add(v))); return sapBien([...s].filter(v => !/^(pi|e|i)$/.test(v))); }
function dsTu(t){ t = String(t).trim(); const m = /^\[([\s\S]*)\]$/.exec(t); return m ? B.split(m[1]).map(s => s.trim()) : null; }
function docBien(a, k){ if (a.length <= k) return null; const l = dsTu(a[k]); const vs = l || a.slice(k).map(s => s.trim());
  vs.forEach(v => { if (!/^[A-Za-z]\w*$/.test(v)) throw LOI('Tên biến không hợp lệ: ' + v + '. Ghi biến dạng [x, y, z].'); });
  if (new Set(vs).size !== vs.length) throw LOI('Danh sách biến bị lặp: ' + vs.join(', ') + '.'); return vs; }
const tex = s => thu(() => B.tx(s));
function kqVec(ds, ghi){ const t = ds.map(tex); return { s: '[' + ds.join(', ') + ']', tex: t.every(Boolean) ? '\\left(' + t.join(',\\;') + '\\right)' : null, d: null, ghi: ghi || '' }; }
function chuoiMT(M){ return 'matrix(' + M.map(r => '[' + r.join(', ') + ']').join(', ') + ')'; }
function kqMat(M, ghi){ const t = M.map(r => r.map(tex)); return { s: chuoiMT(M), tex: t.every(r => r.every(Boolean)) ? '\\begin{bmatrix}' + t.map(r => r.join('&')).join('\\\\') + '\\end{bmatrix}' : null, d: null, ghi: ghi || '' }; }

/* ---------- tính giá trị số, so sánh hai biểu thức bằng số ---------- */
/** Giá trị số của biểu thức (mathjs) với bảng giá trị biến sc; không tính được thì null.
 * @param {string} s @param {object} [sc] bảng giá trị biến @returns {number | null} */
function giaTri(s, sc){
  let v = thu(() => math.evaluate(String(s).replace(/\babs\(/g, 'abs('), Object.assign({}, sc)));
  if (typeof v === 'number') return isFinite(v) ? v : null;
  if (v && typeof v === 'object' && typeof v.re === 'number') return Math.abs(v.im) <= 1e-12 * Math.max(1, Math.abs(v.re)) ? v.re : null;
  const o = {}; for (const k in sc) o[k] = String(sc[k]);
  const t = thu(() => ner(s, o).evaluate().text('decimals', 20)); const x = t != null ? Number(t) : NaN; return isFinite(x) ? x : null;
}
function bangSo(a, b, vs){ vs = vs || bienCua([a, b]); let so = 0;
  for (let k = 0; k < 5; k++){ const sc = {}; vs.forEach((v, i) => { sc[v] = 0.37 + 0.61 * k + 0.29 * i + 0.113 * k * i; });
    const x = giaTri(a, sc), y = giaTri(b, sc); if (x == null && y == null) continue; if (x == null || y == null) return false;
    if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x))) return false; so++; }
  return so >= 2; }
/* rút gọn: thử simplify, expand, factor của nerdamer; chỉ nhận dạng ngắn hơn và bằng dạng gốc khi thế số */
const PN = '(?:[^()]|\\((?:[^()]|\\([^()]*\\))*\\))+';               // biểu thức có tối đa hai tầng ngoặc
const boMuAm = t => t.replace(new RegExp('\\(\\((' + PN + ')\\)\\^-1\\)\\*(\\(' + PN + '\\)|[A-Za-z0-9_.^]+)', 'g'), '$2/($1)').replace(new RegExp('\\*\\(\\((' + PN + ')\\)\\^-1\\)', 'g'), '/($1)').replace(/\*([A-Za-z_]\w*)\^-1\b/g, '/$1').replace(/^([A-Za-z_]\w*)\^-1\*(\([^()]*\))$/, '$2/$1');
function gon(s){ s = String(s); const diem = t => t.length + (/\^-1\b|\^\(-/.test(t) ? 12 : 0); let best = s;
  for (const f of ['', 'simplify', 'expand', 'factor']){ const t0 = thu(() => ner(f ? f + '(' + s + ')' : s).toString()); if (!t0) continue;
    for (const t of [t0, boMuAm(t0)]) if (diem(t) < diem(best) && !/NaN|Infinity/.test(t) && bangSo(t, s)) best = t; }
  return best; }
function dh(f, x){ const r = thu(() => ner('diff(' + f + ',' + x + ')').toString()); if (r == null) throw LOI('Chưa tính được đạo hàm của ' + f + ' theo ' + x + '.'); return r; }

/* =====================================================================================
 * 1. GIẢI TÍCH VECTƠ
 * ===================================================================================== */
function grad(a){ if (!a.length) throw LOI('Cú pháp: grad(f, [x, y, z]), ví dụ grad(x^2*y + z, [x, y, z]).');
  const f = nm(a[0]); if (dsTu(a[0])) throw LOI('grad nhận một hàm số, không nhận vectơ. Đạo hàm của trường vectơ dùng jacobian([P, Q, R], [x, y, z]).');
  const vs = docBien(a, 1) || bienCua([f]); if (!vs.length) throw LOI('Cần ghi biến, ví dụ grad(f, [x, y, z]).');
  return kqVec(vs.map(v => gon(dh(f, v))), '∇f = (' + vs.map(v => '∂f/∂' + v).join(', ') + ').'); }
function div(a){ const P = dsTu(a[0] || ''); if (!P) return null;          // div(a, b) không phải vectơ: giữ phép chia đa thức cũ
  const F = P.map(nm), vs = docBien(a, 1) || (F.length <= 3 ? ['x', 'y', 'z'].slice(0, F.length) : bienCua(F));
  if (vs.length !== F.length) throw LOI('Trường vectơ có ' + F.length + ' thành phần nhưng có ' + vs.length + ' biến.');
  const s = gon(F.map((p, i) => '(' + dh(p, vs[i]) + ')').join('+'));
  return { s: s, tex: tex(s), d: null, ghi: 'div F = ' + vs.map((v, i) => '∂F' + (i + 1) + '/∂' + v).join(' + ') + '.' }; }
function curl(a){ const P = dsTu(a[0] || ''); if (!P) throw LOI('Cú pháp: curl([P, Q, R], [x, y, z]), ví dụ curl([-y, x, 0], [x, y, z]).');
  const F = P.map(nm), vs = docBien(a, 1) || ['x', 'y', 'z'].slice(0, F.length);
  if (vs.length !== F.length) throw LOI('Trường vectơ có ' + F.length + ' thành phần nhưng có ' + vs.length + ' biến.');
  const d = (i, j) => dh(F[i], vs[j]);
  if (F.length === 2){ const s = gon('(' + d(1, 0) + ')-(' + d(0, 1) + ')'); return { s: s, tex: tex(s), d: null, ghi: 'Trường phẳng F = (P, Q): rot F = ∂Q/∂' + vs[0] + ' − ∂P/∂' + vs[1] + ' (thành phần thứ ba của curl).' }; }
  if (F.length !== 3) throw LOI('curl cần trường vectơ 3 thành phần [P, Q, R] (hoặc 2 thành phần trong mặt phẳng).');
  const c = [gon('(' + d(2, 1) + ')-(' + d(1, 2) + ')'), gon('(' + d(0, 2) + ')-(' + d(2, 0) + ')'), gon('(' + d(1, 0) + ')-(' + d(0, 1) + ')')];
  return kqVec(c, 'curl F = (∂R/∂' + vs[1] + ' − ∂Q/∂' + vs[2] + ', ∂P/∂' + vs[2] + ' − ∂R/∂' + vs[0] + ', ∂Q/∂' + vs[0] + ' − ∂P/∂' + vs[1] + ').'); }
function laplacian(a){ if (!a.length) throw LOI('Cú pháp: laplacian(f, [x, y, z]).'); const f = nm(a[0]); if (dsTu(a[0])) throw LOI('laplacian nhận một hàm số.');
  const vs = docBien(a, 1) || bienCua([f]); if (!vs.length) throw LOI('Cần ghi biến, ví dụ laplacian(f, [x, y, z]).');
  const s = gon(vs.map(v => '(' + dh(dh(f, v), v) + ')').join('+'));
  return { s: s, tex: tex(s), d: null, ghi: 'Δf = ' + vs.map(v => '∂²f/∂' + v + '²').join(' + ') + '.' }; }
function detChuoi(M){ const n = M.length; if (n === 1) return M[0][0];
  if (n === 2) return '(' + M[0][0] + ')*(' + M[1][1] + ')-(' + M[0][1] + ')*(' + M[1][0] + ')';
  return M[0].map((c, j) => (j % 2 ? '-' : '+') + '(' + c + ')*(' + detChuoi(M.slice(1).map(r => r.filter((_, k) => k !== j))) + ')').join(''); }
function jacobian(a){ const P = dsTu(a[0] || ''); if (!P) throw LOI('Cú pháp: jacobian([f1, f2, …], [x, y, …]), ví dụ jacobian([x*y, x+y], [x, y]).');
  const F = P.map(nm), vs = docBien(a, 1) || bienCua(F);
  const J = F.map(f => vs.map(v => gon(dh(f, v)))), o = kqMat(J, 'Ma trận Jacobi: hàng i là đạo hàm riêng của f' + 'ᵢ' + ' theo ' + vs.join(', ') + '.');
  if (F.length === vs.length && F.length <= 4){ const D = gon(detChuoi(J)); o.ghi += ' Định thức Jacobi: det J = ' + D + '.'; }
  return o; }
function hessianMT(f, vs){ const g = vs.map(v => dh(f, v)); return vs.map((v, i) => vs.map((w, j) => j < i ? null : gon(dh(g[i], w)))).map((r, i, M) => r.map((c, j) => c == null ? M[j][i] : c)); }
function hessian(a){ if (!a.length) throw LOI('Cú pháp: hessian(f, [x, y]).'); const f = nm(a[0]); if (dsTu(a[0])) throw LOI('hessian nhận một hàm số.');
  const vs = docBien(a, 1) || bienCua([f]); if (!vs.length) throw LOI('Cần ghi biến, ví dụ hessian(f, [x, y]).');
  const Hm = hessianMT(f, vs), o = kqMat(Hm, 'Ma trận Hesse: phần tử (i, j) là ∂²f/∂' + 'xᵢ∂xⱼ theo ' + vs.join(', ') + '.');
  if (vs.length >= 2 && vs.length <= 3) o.ghi += ' Định thức: ' + gon(detChuoi(Hm)) + '.'; return o; }

/* =====================================================================================
 * 2. ĐA THỨC NHIỀU BIẾN TRÊN Q, CƠ SỞ GRÖBNER
 * ===================================================================================== */
const ucln = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { const t = a % b; a = b; b = t; } return a; };
/** @param {bigint | number | string} n @param {bigint | number | string} [d] @returns {PhanSo} */
function q(n, d){ n = BigInt(n); d = d === undefined ? 1n : BigInt(d); if (d === 0n) throw LOI('Chia cho 0.'); if (d < 0n) { n = -n; d = -d; } const g = ucln(n, d) || 1n; return { n: n / g, d: d / g }; }
const Q0 = q(0), Q1 = q(1);
const qc = (x, y) => q(x.n * y.d + y.n * x.d, x.d * y.d), qt = (x, y) => q(x.n * y.d - y.n * x.d, x.d * y.d);
const qx = (x, y) => q(x.n * y.n, x.d * y.d), qch = (x, y) => q(x.n * y.d, x.d * y.n), qa = x => ({ n: -x.n, d: x.d });
const q0 = x => x.n === 0n, qs = x => x.d === 1n ? String(x.n) : x.n + '/' + x.d, qso = x => Number(x.n) / Number(x.d);
function qTuSo(t){ const m = /^(\d+)(?:\.(\d+))?$/.exec(t); if (!m) return null; const tp = m[2] || ''; return q(BigInt(m[1] + tp), 10n ** BigInt(tp.length)); }

/* đa thức: Map khóa "e1,e2,…" → phân số */
/** Đa thức n biến hệ số hữu tỉ: Map khóa "e1,e2,…" (số mũ) → phân số.
 * @constructor @param {number} n */
function DT(n){ /** @type {number} */ this.n = n; /** @type {Map<string, PhanSo>} */ this.t = new Map(); }
const dtHang = (n, c) => { const p = new DT(n); if (!q0(c)) p.t.set(Array(n).fill(0).join(','), c); return p; };
function dtBien(n, i){ const p = new DT(n), e = Array(n).fill(0); e[i] = 1; p.t.set(e.join(','), Q1); return p; }
function dtCong(a, b, dau){ const p = new DT(a.n); a.t.forEach((c, k) => p.t.set(k, c)); b.t.forEach((c, k) => { const v = p.t.has(k) ? (dau < 0 ? qt(p.t.get(k), c) : qc(p.t.get(k), c)) : (dau < 0 ? qa(c) : c); if (q0(v)) p.t.delete(k); else p.t.set(k, v); }); return p; }
function dtNhan(a, b){ let p = new DT(a.n); a.t.forEach((c, k) => { const e = k.split(',').map(Number); b.t.forEach((c2, k2) => { const e2 = k2.split(','), kk = e.map((x, i) => x + +e2[i]).join(','), v = p.t.has(kk) ? qc(p.t.get(kk), qx(c, c2)) : qx(c, c2); if (q0(v)) p.t.delete(kk); else p.t.set(kk, v); }); }); return p; }
function dtMu(a, k){ let r = dtHang(a.n, Q1), b = a; while (k > 0) { if (k & 1) r = dtNhan(r, b); b = dtNhan(b, b); k >>= 1; } return r; }
const dtLa0 = a => a.t.size === 0;
function dtHangSo(a){ if (dtLa0(a)) return Q0; if (a.t.size !== 1) return null; const [k, c] = [...a.t][0]; return /^0(,0)*$/.test(k) ? c : null; }

/* đọc đa thức theo danh sách biến; ký hiệu khác ngoài danh sách thì báo (không đoán là tham số) */
/** Đọc đa thức (chuỗi) theo danh sách biến vs; không phải đa thức hữu tỉ thì ném lỗi.
 * @param {string} src @param {string[]} vs @returns {DT} */
function docDT(src, vs){
  let s = chuan(src).replace(/\s+/g, ''); const qe = s.split('='); if (qe.length > 2) throw LOI('Mỗi phần tử chỉ được một dấu =: ' + src);
  if (qe.length === 2) s = '(' + qe[0] + ')-(' + qe[1] + ')';
  const tk = s.match(/\d+(?:\.\d+)?|[A-Za-z_]\w*|[-+*/^()]/g) || []; if (tk.join('') !== s) throw LOI('Không đọc được đa thức: ' + src);
  const n = vs.length; let p = 0;
  const xem = () => tk[p], an = () => tk[p++];
  const batDauNhan = t => t != null && (/^[\dA-Za-z_(]/.test(t));
  function tong(){ let v; if (xem() === '-') { an(); v = dtCong(dtHang(n, Q0), tich(), -1); } else { if (xem() === '+') an(); v = tich(); }
    while (xem() === '+' || xem() === '-') { const o = an(), w = tich(); v = dtCong(v, w, o === '-' ? -1 : 1); } return v; }
  function tich(){ let v = luyThua(); for (;;) { if (xem() === '*') { an(); v = dtNhan(v, luyThua()); } else if (xem() === '/') { an(); const w = luyThua(), c = dtHangSo(w); if (!c || q0(c)) throw LOI('Chỉ chia được cho hằng số khác 0 (cần đa thức): ' + src); v = dtNhan(v, dtHang(n, qch(Q1, c))); } else if (batDauNhan(xem())) v = dtNhan(v, luyThua()); else return v; } }
  function luyThua(){ let b = coBan(); if (xem() === '^') { an(); let e; if (xem() === '(') { an(); e = tong(); if (an() !== ')') throw LOI('Thiếu dấu ) trong ' + src); } else if (xem() === '-') throw LOI('Số mũ phải là số nguyên không âm: ' + src); else e = coBan();
      const c = dtHangSo(e); if (!c || c.d !== 1n || c.n < 0n || c.n > 200n) throw LOI('Số mũ phải là số nguyên không âm (≤ 200): ' + src); b = dtMu(b, Number(c.n)); } return b; }
  function coBan(){ const t = an(); if (t == null) throw LOI('Đa thức bị cụt: ' + src);
    if (t === '(') { const v = tong(); if (an() !== ')') throw LOI('Thiếu dấu ) trong ' + src); return v; }
    if (t === '-') return dtCong(dtHang(n, Q0), luyThua(), -1);
    if (/^\d/.test(t)) return dtHang(n, qTuSo(t));
    const i = vs.indexOf(t); if (i >= 0) return dtBien(n, i);
    if (/^[A-Za-z]+$/.test(t) && [...t].every(ch => vs.includes(ch))) return [...t].map(ch => dtBien(n, vs.indexOf(ch))).reduce(dtNhan);
    throw LOI('"' + t + '" không phải biến đã khai báo (' + vs.join(', ') + ') nên không đọc được thành đa thức. Ghi đủ biến, ví dụ groebner([…], [x, y, a]).'); }
  const v = tong(); if (p !== tk.length) throw LOI('Không đọc được đa thức: ' + src); return v;
}
function bienDT(src){ return sapBien([...new Set((chuan(src).match(/[A-Za-z_]\w*/g) || []))]); }

/* thứ tự đơn thức */
/** @type {{lex: ThuTu, grlex: ThuTu, grevlex: ThuTu}} */
const THU_TU = {
  lex: (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; },
  grlex: (a, b) => { const s = a.reduce((x, y) => x + y, 0) - b.reduce((x, y) => x + y, 0); return s || THU_TU.lex(a, b); },
  grevlex: (a, b) => { const s = a.reduce((x, y) => x + y, 0) - b.reduce((x, y) => x + y, 0); if (s) return s; for (let i = a.length - 1; i >= 0; i--) if (a[i] !== b[i]) return b[i] - a[i]; return 0; }
};
/* dạng mảng sắp giảm: [[mũ[], phân số]…] */
function sap(p, cmp){ return [...p.t].map(([k, c]) => [k.split(',').map(Number), c]).sort((x, y) => cmp(y[0], x[0])); }
function tuMang(ds, n){ const p = new DT(n); ds.forEach(([e, c]) => { if (!q0(c)) p.t.set(e.join(','), c); }); return p; }
const chia = (a, b) => a.every((x, i) => x >= b[i]);
/** Cơ sở Gröbner rút gọn, monic (Buchberger, tiêu chuẩn nguyên tố cùng nhau); quá hạn thời gian han (ms) thì ném lỗi.
 * @param {DT[]} F @param {number} n @param {ThuTu} cmp @param {number} han @returns {DT[]} */
function grobner(F, n, cmp, han){
  const L = p => sap(p, cmp)[0];
  const monic = p => { const l = L(p), c = qch(Q1, l[1]); const r = new DT(n); p.t.forEach((v, k) => r.t.set(k, qx(v, c))); return r; };
  const nhanDon = (p, e, c) => { const r = new DT(n); p.t.forEach((v, k) => { const ee = k.split(',').map((x, i) => +x + e[i]); r.t.set(ee.join(','), qx(v, c)); }); return r; };
  const rutGon = (f, G) => { let p = new DT(n), r = new DT(n); f.t.forEach((c, k) => p.t.set(k, c));
    while (!dtLa0(p)) { if (Date.now() > han) throw LOI('Quá thời gian tính cơ sở Gröbner (hệ quá lớn). Thử thứ tự grevlex hoặc bớt biến.');
      const [e, c] = L(p); let xong = false;
      for (const g of G) { const [eg, cg] = L(g); if (chia(e, eg)) { p = dtCong(p, nhanDon(g, e.map((x, i) => x - eg[i]), qch(c, cg)), -1); xong = true; break; } }
      if (!xong) { const k = e.join(','); r.t.set(k, c); p.t.delete(k); } }
    return r; };
  let G = F.filter(p => !dtLa0(p)).map(monic); if (!G.length) return [];
  const cap = []; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) cap.push([i, j]);
  while (cap.length) {
    cap.sort((u, v) => { const a = L(G[u[0]])[0].map((x, i) => Math.max(x, L(G[u[1]])[0][i])), b = L(G[v[0]])[0].map((x, i) => Math.max(x, L(G[v[1]])[0][i])); return cmp(a, b); });
    const [i, j] = cap.shift(), [ei, ci] = L(G[i]), [ej, cj] = L(G[j]);
    if (ei.every((x, k) => !(x && ej[k]))) continue;                       // tiêu chuẩn Buchberger 1: đơn thức đầu nguyên tố cùng nhau
    const m = ei.map((x, k) => Math.max(x, ej[k]));
    const S = dtCong(nhanDon(G[i], m.map((x, k) => x - ei[k]), qch(Q1, ci)), nhanDon(G[j], m.map((x, k) => x - ej[k]), qch(Q1, cj)), -1);
    const r = rutGon(S, G); if (dtLa0(r)) continue;
    const g = monic(r); if (dtHangSo(g)) return [dtHang(n, Q1)];
    G.push(g); for (let k = 0; k < G.length - 1; k++) cap.push([k, G.length - 1]); }
  // cơ sở rút gọn: bỏ phần tử có đơn thức đầu chia hết cho đơn thức đầu phần tử khác, rồi rút gọn lẫn nhau
  let H = G.filter((g, i) => !G.some((h, j) => j !== i && chia(L(g)[0], L(h)[0]) && (!chia(L(h)[0], L(g)[0]) || j < i)));
  H = H.map((g, i) => monic(rutGon(g, H.filter((_, j) => j !== i))));
  return H.sort((a, b) => cmp(L(b)[0], L(a)[0]));
}
function inDT(p, vs, cmp){ const ds = sap(p, cmp); if (!ds.length) return '0';
  return ds.map(([e, c], i) => { const don = e.map((x, k) => x ? vs[k] + (x > 1 ? '^' + x : '') : '').filter(Boolean).join('*');
    const am = c.n < 0n, tri = qs({ n: am ? -c.n : c.n, d: c.d }), heSo = don ? (tri === '1' ? '' : tri + '*') : tri;
    return (i ? (am ? ' - ' : ' + ') : (am ? '-' : '')) + heSo + don; }).join(''); }
function docHe(a, tenLenh){
  const P = dsTu(a[0] || ''); if (!P || !P.length) throw LOI('Cú pháp: ' + tenLenh + '([f1, f2, …], [x, y, …], lex), ví dụ ' + tenLenh + '([x^2 + y^2 - 1, x - y], [x, y]).');
  let thuTu = 'lex', b = a.slice(1); if (b.length && /^(lex|grlex|grevlex|deglex|degrevlex)$/i.test(b[b.length - 1].trim())) { thuTu = b.pop().trim().toLowerCase().replace('deglex', 'grlex').replace('degrevlex', 'grevlex'); }
  const vs = b.length ? docBien(b, 0) : bienDT(P.join(' ')); if (!vs.length) throw LOI('Cần ghi biến, ví dụ ' + tenLenh + '([…], [x, y]).');
  return { P: P, vs: vs, thuTu: thuTu, F: P.map(t => docDT(t, vs)) }; }
function groebner(a){
  const h = docHe(a, 'groebner'), cmp = THU_TU[h.thuTu], G = grobner(h.F, h.vs.length, cmp, Date.now() + 8000);
  const ds = G.map(g => inDT(g, h.vs, cmp)), o = kqVec(ds.length ? ds : ['0'], '');
  o.s = '[' + (ds.length ? ds : ['0']).join(', ') + ']';
  o.ghi = 'Cơ sở Gröbner rút gọn (thuật toán Buchberger, hệ số phân số đúng), thứ tự ' + h.thuTu + ' với ' + h.vs.join(' > ') + '.' +
    (ds.length === 1 && ds[0] === '1' ? ' Cơ sở là [1]: hệ phương trình vô nghiệm (kể cả nghiệm phức).' : '');
  return o; }

/* ---- nghiệm số đa thức một biến (hệ số phức), thuật toán Aberth ---- */
function nghiemDaThuc(hs){ // hs: mảng số phức {re, im}, bậc cao trước
  while (hs.length > 1 && Math.hypot(hs[0].re, hs[0].im) < 1e-300) hs.shift(); const n = hs.length - 1; if (n < 1) return [];
  const C = (re, im) => ({ re, im }), cng = (a, b) => C(a.re + b.re, a.im + b.im), tr = (a, b) => C(a.re - b.re, a.im - b.im), nh = (a, b) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re),
    ch = (a, b) => { const d = b.re * b.re + b.im * b.im; return C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
  const ev = z => { let p = C(0, 0), dp = C(0, 0); for (let k = 0; k <= n; k++) { dp = cng(nh(dp, z), p); p = cng(nh(p, z), hs[k]); } return [p, dp]; };
  const R = 1 + Math.max(...hs.slice(1).map(c => Math.hypot(c.re, c.im) / Math.hypot(hs[0].re, hs[0].im)));
  let z = Array.from({ length: n }, (_, k) => C(R * 0.7 * Math.cos(2 * Math.PI * k / n + 0.4), R * 0.7 * Math.sin(2 * Math.PI * k / n + 0.4)));
  for (let it = 0; it < 500; it++) { let lon = 0;
    z = z.map((zk, k) => { const [p, dp] = ev(zk); if (Math.hypot(p.re, p.im) === 0) return zk; const w = ch(p, dp); let s = C(0, 0);
      for (let j = 0; j < n; j++) if (j !== k) s = cng(s, ch(C(1, 0), tr(zk, z[j])));
      const d = ch(w, tr(C(1, 0), nh(w, s))); lon = Math.max(lon, Math.hypot(d.re, d.im) / Math.max(1, Math.hypot(zk.re, zk.im))); return tr(zk, d); });
    if (lon < 1e-15) break; }
  return z; }
/* ---- đa thức một biến trên Q (mảng phân số, bậc cao trước): phần không bình phương = p / gcd(p, p') ---- */
const u1Gon = p => { let k = 0; while (k < p.length - 1 && q0(p[k])) k++; return p.slice(k); };
function u1Du(a, b){ a = a.slice(); while (a.length >= b.length) { const f = qch(a[0], b[0]); for (let i = 0; i < b.length; i++) a[i] = qt(a[i], qx(f, b[i])); a.shift(); } return a.length ? u1Gon(a) : [Q0]; }
function u1Chia(a, b){ a = a.slice(); const kq = []; while (a.length >= b.length) { const f = qch(a[0], b[0]); kq.push(f); for (let i = 0; i < b.length; i++) a[i] = qt(a[i], qx(f, b[i])); a.shift(); } return kq.length ? kq : [Q0]; }
function u1Gcd(a, b){ while (!(b.length === 1 && q0(b[0]))) { const r = u1Du(a, b); a = b; b = r; } const c = a[0]; return a.map(x => qch(x, c)); }
function u1KhongBP(p){ const n = p.length - 1; if (n < 2) return p; const d = p.slice(0, -1).map((c, i) => qx(c, q(n - i))); const g = u1Gcd(p, d); return g.length > 1 ? u1Chia(p, g) : p; }
/* nghiệm thực (đơn) của đa thức hệ số hữu tỉ: Aberth trên phần không bình phương, rồi Newton */
function nghiemThucQ(p){ p = u1KhongBP(u1Gon(p)); if (p.length < 2) return [];
  const z = nghiemDaThuc(p.map(c => ({ re: qso(c), im: 0 }))), f = p.map(qso), ds = [];
  z.forEach(w => { if (Math.abs(w.im) > 1e-7 * Math.max(1, Math.abs(w.re))) return; let x = w.re;
    for (let k = 0; k < 8; k++) { let v = 0, dv = 0; for (const c of f) { dv = dv * x + v; v = v * x + c; } if (!dv) break; const dx = v / dv; x -= dx; if (Math.abs(dx) <= 1e-17 * Math.max(1, Math.abs(x))) break; }
    if (!ds.some(y => Math.abs(y - x) <= 1e-9 * Math.max(1, Math.abs(x)))) ds.push(x); });
  return ds.sort((a, b) => a - b); }
/* đa thức khử theo biến i (cơ sở Gröbner lex với biến i đứng cuối) */
function daThucKhu(F, vs, i, han){ const n = vs.length, thuTu = vs.filter((_, k) => k !== i).concat([vs[i]]);
  const F2 = F.map(p => { const r = new DT(n); p.t.forEach((c, k) => { const e = k.split(',').map(Number); r.t.set(thuTu.map(v => e[vs.indexOf(v)]).join(','), c); }); return r; });
  const G = grobner(F2, n, THU_TU.lex, han); if (G.length === 1 && dtHangSo(G[0])) return { vo: true };
  const g = G.find(p => [...p.t.keys()].every(k => k.split(',').map(Number).every((x, j) => j === n - 1 || !x))); if (!g) return { voSo: true };
  const bac = Math.max(...[...g.t.keys()].map(k => +k.split(',')[n - 1])), hs = [];
  for (let d = bac; d >= 0; d--) { const e = Array(n).fill(0); e[n - 1] = d; hs.push(g.t.get(e.join(',')) || Q0); }
  return { hs: hs }; }
/* giải hệ đa thức (hữu hạn nghiệm) trên R: mỗi tọa độ của một nghiệm là nghiệm của đa thức khử theo biến đó, nên lấy mọi tổ hợp
 * nghiệm thực của các đa thức khử rồi giữ tổ hợp thỏa cả hệ (thế lại bằng số). Trả {vo} | {voSo, G} | {nghiem: [[số…]…], khu: [hệ số…]}. */
/** Nghiệm thực của hệ đa thức F = 0 (hữu hạn nghiệm): đa thức khử từng biến, nghiệm số, lọc theo phần dư.
 * @param {DT[]} F @param {string[]} vs @param {number} han
 * @returns {{vo?: boolean, voSo?: boolean, G?: DT[], nghiem?: number[][], khu?: PhanSo[][]}} */
function giaiHeDT(F, vs, han){ const n = vs.length, khu = [], R = [];
  for (let i = 0; i < n; i++) { const k = daThucKhu(F, vs, i, han); if (k.vo) return { vo: true }; if (k.voSo) return { voSo: true, G: grobner(F, n, THU_TU.lex, han) }; khu.push(k.hs); R.push(nghiemThucQ(k.hs)); }
  const thoa = pt => F.every(g => { let s = 0, to = 0; g.t.forEach((c, k) => { const e = k.split(',').map(Number); let m = qso(c); e.forEach((x, i) => { m *= pt[i] ** x; }); s += m; to += Math.abs(m); }); return Math.abs(s) <= 1e-9 * to; });
  let bo = [[]]; for (let i = 0; i < n; i++) { const moi = []; bo.forEach(b => R[i].forEach(x => moi.push(b.concat([x])))); bo = moi; if (bo.length > 20000) throw LOI('Hệ có quá nhiều tổ hợp nghiệm để xét.'); }
  return { nghiem: bo.filter(thoa), khu: khu }; }

/* =====================================================================================
 * 3. CỰC TRỊ HÀM NHIỀU BIẾN
 * ===================================================================================== */
function laDaThucHuuTi(f, vs){ return !!thu(() => docDT(f, vs)); }
/* tọa độ đúng: nghiệm của đa thức khử bằng mô-đun đa thức một biến (dạng căn khi có) */
function toaDoDung(hs){ const E = thu(() => T.M('daThuc').nghiemDung(hs.map(qs), 4000)); return E && E.every(r => r.dung) ? E : null; }
function boMu(t, vs){ let u = String(t);
  for (let k = 0; k < 4; k++) { const m = /\b(exp\(|e\^\(|e\^(?=[A-Za-z\d]))/.exec(u); if (!m) break; let i = m.index + m[0].length, arg;
    if (m[0].endsWith('(')) { let d = 1, j = i; while (j < u.length && d) { if (u[j] === '(') d++; else if (u[j] === ')') d--; j++; } if (d) return null; arg = u.slice(i, j - 1); }
    else { const w = /^[A-Za-z_]\w*|^\d+(\.\d+)?/.exec(u.slice(i)); if (!w) return null; arg = w[0]; }
    const v = thu(() => ner('expand((' + u + ')*e^(-(' + arg + ')))').toString()); if (v == null || v === u) return null; u = v; }
  return laDaThucHuuTi(u, vs) ? u : null; }
function cuctri(a){ if (!a.length) throw LOI('Cú pháp: cuctri(f, [x, y]), ví dụ cuctri(x^3 + y^3 - 3*x*y, [x, y]).');
  const f = nm(a[0]), vs = docBien(a, 1) || bienCua([f]); if (!vs.length) throw LOI('Cần ghi biến, ví dụ cuctri(f, [x, y]).');
  if (vs.length > 3) throw LOI('cuctri hiện xét hàm tối đa 3 biến.');
  const g = vs.map(v => gon(dh(f, v))), Hm = hessianMT(f, vs), han = Date.now() + 9000;
  let diem = [], cach = '', chuKy = '';
  const gP = g.map(t => laDaThucHuuTi(t, vs) ? t : boMu(t, vs));          // bỏ thừa số e^(…) (luôn khác 0) để đưa về đa thức nếu được
  if (gP.every(Boolean)) {
    const F = gP.map(t => docDT(t, vs)), r = giaiHeDT(F, vs, han);
    if (r.vo) return { s: 'Không có điểm dừng', d: null, ghi: 'Hệ ∇f = 0 vô nghiệm (cơ sở Gröbner là [1]), nên f không có cực trị (hàm khả vi trên toàn miền).' };
    if (r.voSo) throw LOI('Hệ ∇f = 0 có vô số nghiệm (tập điểm dừng là đường hoặc mặt), nên không liệt kê được từng điểm. Cơ sở Gröbner của ∇f: [' + r.G.map(p => inDT(p, vs, THU_TU.lex)).join(', ') + '].');
    const E = r.khu.map(toaDoDung);
    diem = r.nghiem.map(p => p.map((x, i) => { let dung = null;
      if (E[i]) { let best = /** @type {{s: string, so: any} | null} */ (null), kc = Infinity; E[i].forEach(e => { const v = typeof e.so === 'string' ? +e.so : (e.so && Math.abs(+e.so.im) < 1e-12 ? +e.so.re : NaN); if (isFinite(v) && Math.abs(v - x) < kc) { kc = Math.abs(v - x); best = e; } });
        if (best && kc < 1e-7 * Math.max(1, Math.abs(x))) dung = String(best.s).replace(/\bln\(/g, 'log('); }
      return { so: x, s: dung }; }));
    cach = 'Giải ∇f = 0 bằng cơ sở Gröbner' + (gP.some((t, i) => t !== g[i]) ? ' (sau khi bỏ thừa số mũ e^(…) luôn dương)' : '') + ': đủ mọi điểm dừng thực.';
    if (!diem.length) return { s: 'Không có điểm dừng thực', d: null, ghi: cach + ' Hệ ∇f = 0 không có nghiệm thực nên f không có cực trị (hàm khả vi trên toàn miền).' };
  } else {
    const docNghiem = t => { t = String(t).trim().replace(/^\{|\}$/g, ''); return t ? B.split(t) : []; };
    if (vs.length === 1) {
      const sol = thu(() => ner.solve(g[0], vs[0]).toString()); if (sol == null) throw LOI('Chưa giải được phương trình f′ = 0 cho hàm này.');
      docNghiem(sol).forEach(t => { if (/_n\b/.test(t)) { chuKy = t.replace(/_n\b/g, 'n'); [0, 1, -1].forEach(k => { const u = thu(() => gon(ner(t.replace(/_n\b/g, '(' + k + ')')).toString())); if (u) diem.push([{ s: u, so: giaTri(u, {}) }]); }); }
        else diem.push([{ s: /^-?\d+\.\d{12,}$/.test(t) ? null : t, so: giaTri(t, {}) }]); });
    } else {
      const sol = thu(() => ner.solveEquations(g.map(t => t + '=0'), vs).toString()); if (sol == null) throw LOI('Chưa giải được hệ ∇f = 0 cho hàm này.');
      (sol.match(/\{[^{}]*\}/g) || []).forEach(o => { const m = {}; B.split(o.slice(1, -1)).forEach(c => { const u = /^\s*([A-Za-z]\w*)\s*=>\s*([\s\S]+)$/.exec(c); if (u) m[u[1]] = u[2].trim(); });
        if (vs.every(v => m[v] != null)) diem.push(vs.map(v => ({ s: /^-?\d+\.\d{12,}$/.test(m[v]) ? null : m[v], so: giaTri(m[v], {}) }))); });
    }
    diem = diem.filter(p => p.every(c => c.so != null) && g.every(t => { const sc = {}; vs.forEach((v, i) => { sc[v] = p[i].so; }); const z = giaTri(t, sc); return z != null && Math.abs(z) < 1e-8; }));
    if (!diem.length) throw LOI('Chưa tìm được điểm dừng của hàm này (hệ ∇f = 0 không phải đa thức và bộ giải chưa tìm ra nghiệm). Không kết luận là không có cực trị.');
    cach = chuKy ? 'Điểm dừng ' + vs[0] + ' = ' + chuKy + ' (n nguyên); dưới đây xét n = 0, 1, −1.' : 'Điểm dừng tìm bằng bộ giải phương trình rồi thế lại kiểm; hàm không phải đa thức nên chưa chứng minh đã đủ mọi điểm dừng.';
  }
  const dongs = [], ghiDs = [];
  diem.forEach(p => { const sc = {}; vs.forEach((v, i) => { sc[v] = p[i].so; });
    const Hs = Hm.map(r => r.map(c => giaTri(c, sc))); const ct = p.map(c => c.s ? gon(c.s) : String(+c.so.toPrecision(12))), toa = vs.length === 1 ? vs[0] + ' = ' + ct[0] : '(' + ct.join(', ') + ')';
    let loai;
    if (Hs.some(r => r.some(v => v == null))) loai = 'chưa kết luận (ma trận Hesse không xác định tại đây)';
    else if (vs.length === 1) { const v = Hs[0][0]; if (Math.abs(v) < 1e-10) { // f'' = 0: xét đạo hàm cấp cao hơn
        let d = Hm[0][0], k = 2, kl = null; while (k < 12) { d = dh(d, vs[0]); k++; const w = giaTri(d, sc); if (w == null) break; if (Math.abs(w) > 1e-10) { kl = k % 2 ? 'không phải cực trị (đạo hàm khác 0 đầu tiên có cấp ' + k + ' lẻ)' : (w > 0 ? 'cực tiểu' : 'cực đại'); break; } }
        loai = kl || 'chưa kết luận (f″ = 0)'; } else loai = v > 0 ? 'cực tiểu' : 'cực đại'; }
    else { const m1 = Hs[0][0], m2 = Hs[0][0] * Hs[1][1] - Hs[0][1] * Hs[1][0];
      const m3 = vs.length === 3 ? Hs[0][0] * (Hs[1][1] * Hs[2][2] - Hs[1][2] * Hs[2][1]) - Hs[0][1] * (Hs[1][0] * Hs[2][2] - Hs[1][2] * Hs[2][0]) + Hs[0][2] * (Hs[1][0] * Hs[2][1] - Hs[1][1] * Hs[2][0]) : null;
      const tl = Math.max(1, ...Hs.flat().map(Math.abs)), nho = (v, k) => Math.abs(v) < 1e-10 * tl ** k;
      const det = vs.length === 2 ? m2 : m3;
      if (nho(det, vs.length)) loai = 'chưa kết luận (định thức Hesse bằng 0, cần xét thêm)';
      else if (vs.length === 2) loai = m2 < 0 ? 'điểm yên ngựa' : (m1 > 0 ? 'cực tiểu' : 'cực đại');
      else loai = (m1 > 0 && m2 > 0 && m3 > 0) ? 'cực tiểu' : (m1 < 0 && m2 > 0 && m3 < 0) ? 'cực đại' : 'điểm yên ngựa';
      ghiDs.push(toa + ': ' + (vs.length === 2 ? 'D = f' + vs[0] + vs[0] + '·f' + vs[1] + vs[1] + ' − f' + vs[0] + vs[1] + '² = ' + (+m2.toPrecision(10)) : 'các định thức con chính ' + [m1, m2, m3].map(v => +v.toPrecision(8)).join('; '))); }
    let fv = null; if (/^cực/.test(loai)) { const t = p.every(c => c.s) ? thu(() => gon(ner(f, Object.fromEntries(vs.map((v, i) => [v, '(' + p[i].s + ')']))).toString())) : null;
      fv = t && !/NaN|Infinity/.test(t) && Math.abs(giaTri(t, {}) - giaTri(f, sc)) < 1e-8 * Math.max(1, Math.abs(giaTri(f, sc))) ? t : String(+giaTri(f, sc).toPrecision(12)); }
    dongs.push(toa + ': ' + loai + (fv != null ? ', f = ' + fv : '')); });
  return { s: dongs.join('; '), d: null, ghi: cach + ' Phân loại bằng ma trận Hesse' + (vs.length === 2 ? ' (D > 0, f' + vs[0] + vs[0] + ' > 0: cực tiểu; D > 0, f' + vs[0] + vs[0] + ' < 0: cực đại; D < 0: yên ngựa)' : vs.length === 3 ? ' (tiêu chuẩn Sylvester)' : '') + '.' + (ghiDs.length ? ' ' + ghiDs.join('; ') + '.' : '') }; }

/* =====================================================================================
 * 4. MA TRẬN: expm, pinv, svd
 * ===================================================================================== */
/** Đọc ma trận matrix([..], [..]) hoặc [[..], [..]] thành mảng phần tử (chuỗi); không phải ma trận thì null.
 * @param {string} t @returns {string[][] | null} */
function docMT(t){ t = chuan(t).trim(); let m = /^matrix\(([\s\S]*)\)$/.exec(t), hang;
  if (m) hang = B.split(m[1]).map(r => dsTu(r)); else { const l = dsTu(t); hang = l && l.every(r => /^\[/.test(r)) ? l.map(r => dsTu(r)) : null; }
  if (!hang || !hang.length || hang.some(r => !r || r.length !== hang[0].length)) return null; return hang; }
function qMT(A){ const SH = T.M('soHoc'); try { return A.map(r => r.map(v => { if (!/^[-+*/()\d.\s^]+$/.test(v)) throw 0; const t = SH.tinhQ(v, {}); if (!t) throw 0; return q(t.tu, t.mau); })); } catch (e) { return null; } }
const qNhanMT = (A, Bm) => A.map(r => Bm[0].map((_, j) => r.reduce((s, x, k) => qc(s, qx(x, Bm[k][j])), Q0)));
const qChuyen = A => A[0].map((_, j) => A.map(r => r[j]));
function qNghich(A){ const n = A.length, M = A.map((r, i) => r.concat(A.map((_, j) => i === j ? Q1 : Q0)));
  for (let c = 0; c < n; c++) { let p = c; while (p < n && q0(M[p][c])) p++; if (p === n) return null; [M[c], M[p]] = [M[p], M[c]];
    const iv = qch(Q1, M[c][c]); M[c] = M[c].map(x => qx(x, iv)); for (let r = 0; r < n; r++) if (r !== c && !q0(M[r][c])) { const f = M[r][c]; M[r] = M[r].map((x, k) => qt(x, qx(f, M[c][k]))); } }
  return M.map(r => r.slice(n)); }
function qRref(A){ const M = A.map(r => r.slice()), m = M.length, n = M[0].length, piv = []; let h = 0;
  for (let c = 0; c < n && h < m; c++) { let p = h; while (p < m && q0(M[p][c])) p++; if (p === m) continue; [M[h], M[p]] = [M[p], M[h]];
    const iv = qch(Q1, M[h][c]); M[h] = M[h].map(x => qx(x, iv)); for (let r = 0; r < m; r++) if (r !== h && !q0(M[r][c])) { const f = M[r][c]; M[r] = M[r].map((x, k) => qt(x, qx(f, M[h][k]))); } piv.push(c); h++; }
  return { R: M, piv: piv }; }
/* e^(A) bằng số: chia tỉ lệ 2^s rồi Taylor 30 số hạng, bình phương lại s lần (đủ chính xác cho kiểm và cho kết quả số) */
function expmSo(A){ const n = A.length, nhan = (X, Y) => X.map(r => Y[0].map((_, j) => r.reduce((s, x, k) => s + x * Y[k][j], 0)));
  const chuan1 = Math.max(...A.map(r => r.reduce((s, x) => s + Math.abs(x), 0))); const s = Math.max(0, Math.ceil(Math.log2(chuan1 || 1)) + 2);
  const As = A.map(r => r.map(x => x / 2 ** s)); let E = As.map((r, i) => r.map((_, j) => i === j ? 1 : 0)), Tm = E.map(r => r.slice());
  for (let k = 1; k <= 30; k++) { Tm = nhan(Tm, As).map(r => r.map(x => x / k)); E = E.map((r, i) => r.map((x, j) => x + Tm[i][j])); }
  for (let k = 0; k < s; k++) E = nhan(E, E); return E; }
function expm(a){ const A = docMT(a[0] || ''); if (!A) throw LOI('Cú pháp: expm(matrix([a, b], [c, d])) hoặc expm(A, t) để được e^(A·t).');
  const n = A.length; if (A[0].length !== n) throw LOI('expm cần ma trận vuông.'); if (n > 6) throw LOI('expm tính đúng cho ma trận tối đa 6×6.');
  const tBien = a[1] ? a[1].trim() : null; if (tBien && !/^[A-Za-z]\w*$/.test(tBien)) throw LOI('Đối số thứ hai là tên biến thời gian, ví dụ expm(A, t).');
  const Aq = qMT(A), An = A.map(r => r.map(v => giaTri(nm(v), {})));
  const tt = tBien || 't';
  if (Aq) { // Faddeev–LeVerrier: adj(sI − A) = Σ M_k s^(n−k), det(sI − A) = s^n + c_{n−1}s^{n−1} + … + c_0
    let Mk = A.map(r => r.map(() => Q0)), c = Array(n + 1).fill(Q0); c[n] = Q1; const Ms = [];
    for (let k = 1; k <= n; k++) { Mk = qNhanMT(Aq, Mk).map((r, i) => r.map((x, j) => i === j ? qc(x, c[n - k + 1]) : x)); Ms.push(Mk);
      const AM = qNhanMT(Aq, Mk); let tr = Q0; for (let i = 0; i < n; i++) tr = qc(tr, AM[i][i]); c[n - k] = qch(qa(tr), q(k)); }
    const pS = c.map((x, k) => '(' + qs(x) + ')*s^' + k).reverse().join('+');
    const VP = T.M('viPhan'); let ok = true;
    const E = A.map((r, i) => r.map((_, j) => { if (!ok) return null; const tu = Ms.map((M, k) => '(' + qs(M[i][j]) + ')*s^' + (n - 1 - k)).join('+');
      const e = thu(() => VP.laplaceNguoc('(' + tu + ')/(' + pS + ')', 's', tt, 6000)); if (e == null || /dirac|heaviside/i.test(e)) { ok = false; return null; }
      let w = String(e).replace(/\bln\(/g, 'log('); if (!tBien) w = thu(() => ner(w, { [tt]: '1' }).toString()) || w; return gon(w); }));
    if (ok) { // tự kiểm bằng số tại t = 1 (và t = 0,7 nếu để biến t)
      const kt = tBien ? [1, 0.7] : [1]; const dung = kt.every(tv => { const So = expmSo(An.map(r => r.map(x => x * tv))), sc = {}; sc[tt] = tv;
        const to = Math.max(1, ...So.flat().map(Math.abs)); return E.every((r, i) => r.every((e, j) => { const v = giaTri(e, sc); return v != null && Math.abs(v - So[i][j]) <= 1e-8 * to; })); });
      if (dung) { const o = kqMat(E, (tBien ? 'e^(A·' + tt + ')' : 'e^A') + ' tính đúng: e^(A·t) là biến đổi Laplace ngược của (sI − A)⁻¹ = adj(sI − A)/det(sI − A); đã kiểm bằng số.');
        if (!tBien && E.some(r => r.some(e => !/^-?\d+(\/\d+)?$/.test(e)))) o.ghi += ' Giá trị số: ' + chuoiMT(expmSo(An).map(r => r.map(v => String(+v.toPrecision(12))))) + '.';
        return o; } } }
  if (tBien) throw LOI('Chưa tính được e^(A·' + tBien + ') dạng đúng cho ma trận này; bỏ biến ' + tBien + ' để lấy giá trị số e^A.');
  if (An.some(r => r.some(v => v == null))) throw LOI('expm cần các phần tử là số.');
  const So = expmSo(An); return kqMat(So.map(r => r.map(v => String(+v.toPrecision(12)))), 'Giá trị số (12 chữ số có nghĩa): chia tỉ lệ 2^s, khai triển Taylor rồi bình phương lại.'); }
function pinv(a){ const A = docMT(a[0] || ''); if (!A) throw LOI('Cú pháp: pinv(matrix([1, 2], [2, 4])).');
  const Aq = qMT(A);
  if (Aq) { const { R, piv } = qRref(Aq), r = piv.length; if (!r) return kqMat(A[0].map(() => A.map(() => '0')), 'Ma trận 0 có giả nghịch đảo là ma trận 0.');
    const C = Aq.map(row => piv.map(j => row[j])), F = R.slice(0, r), Ct = qChuyen(C), Ft = qChuyen(F);
    const X = qNhanMT(qNhanMT(Ft, qNghich(qNhanMT(F, Ft))), qNhanMT(qNghich(qNhanMT(Ct, C)), Ct));
    // kiểm bốn điều kiện Penrose bằng phân số đúng
    const bang = (P, Q2) => P.every((row, i) => row.every((x, j) => qs(x) === qs(Q2[i][j])));
    const AX = qNhanMT(Aq, X), XA = qNhanMT(X, Aq);
    if (bang(qNhanMT(AX, Aq), Aq) && bang(qNhanMT(XA, X), X) && bang(AX, qChuyen(AX)) && bang(XA, qChuyen(XA)))
      return kqMat(X.map(r2 => r2.map(qs)), 'Giả nghịch đảo Moore–Penrose tính đúng bằng phân tích hạng A = C·F (hạng ' + r + '): A⁺ = Fᵀ(FFᵀ)⁻¹(CᵀC)⁻¹Cᵀ; đã kiểm đủ 4 điều kiện Penrose.'); }
  const An = A.map(r => r.map(v => giaTri(nm(v), {}))); if (An.some(r => r.some(v => v == null))) throw LOI('pinv cần các phần tử là số.');
  const P = thu(() => math.pinv(An)); if (!P) throw LOI('Chưa tính được giả nghịch đảo.'); const Pa = P.toArray ? P.toArray() : P;
  return kqMat(Pa.map(r => r.map(v => String(+(+v).toPrecision(12)))), 'Giá trị số (12 chữ số có nghĩa).'); }
/* rref, rank, nullspace: hệ số hữu tỉ (kể cả số thập phân, đổi đúng sang phân số) tính đúng; hệ số có chữ thì khử Gauss–Jordan
 * bằng nerdamer và ghi điều kiện các phần tử trụ khác 0 */
function rrefChu(A){ const M = A.map(r => r.map(nm)), m = M.length, n = M[0].length, dk = [], piv = []; let h = 0;
  const la0 = e => { const t = thu(() => ner('simplify(' + e + ')').toString()); return t === '0' || (t == null && bangSo(e, '0')); };
  for (let c = 0; c < n && h < m; c++) { let p = h; while (p < m && la0(M[p][c])) p++; if (p === m) continue; [M[h], M[p]] = [M[p], M[h]];
    const tru = M[h][c]; if (bienCua([tru]).length) dk.push(gon(tru));
    M[h] = M[h].map(x => gon('(' + x + ')/(' + tru + ')'));
    for (let r = 0; r < m; r++) if (r !== h && !la0(M[r][c])) { const f = M[r][c]; M[r] = M[r].map((x, k) => gon('(' + x + ')-(' + f + ')*(' + M[h][k] + ')')); }
    piv.push(c); h++; }
  return { R: M, piv: piv, dk: dk }; }
function rref(a){ const A = docMT(a[0] || ''); if (!A) return null; const Aq = qMT(A);
  if (Aq) { const { R, piv } = qRref(Aq); return kqMat(R.map(r => r.map(qs)), 'Dạng bậc thang rút gọn (tính đúng bằng phân số); hạng ' + piv.length + ', cột trụ ' + piv.map(c => c + 1).join(', ') + '.'); }
  const { R, piv, dk } = rrefChu(A); return kqMat(R, 'Dạng bậc thang rút gọn; hạng ' + piv.length + '.' + (dk.length ? ' Với điều kiện các phần tử trụ khác 0: ' + [...new Set(dk)].map(t => t + ' ≠ 0').join('; ') + '. Khi một phần tử trụ bằng 0, thế giá trị cụ thể vào rồi tính lại.' : '')); }
function rank(a){ const A = docMT(a[0] || ''); if (!A) return null; const Aq = qMT(A); if (!Aq) return null; const r = qRref(Aq).piv.length; return { s: String(r), tex: String(r), d: null, ghi: 'Hạng = số cột trụ khi đưa về dạng bậc thang (tính đúng).' }; }
function nullspace(a){ const A = docMT(a[0] || ''); if (!A) return null; const Aq = qMT(A); if (!Aq) return null; const { R, piv } = qRref(Aq), n = Aq[0].length;
  const tudo = [...Array(n).keys()].filter(c => !piv.includes(c)); if (!tudo.length) return { s: '[]', d: null, ghi: 'Không gian nghiệm của Ax = 0 chỉ có vectơ 0 (hạng bằng số cột).' };
  const co = tudo.map(f => { const v = Array(n).fill(Q0); v[f] = Q1; piv.forEach((c, i) => { v[c] = qa(R[i][f]); }); return '[' + v.map(qs).join(', ') + ']'; });
  return { s: '[' + co.join(', ') + ']', d: null, ghi: 'Cơ sở của không gian nghiệm Ax = 0 (số chiều ' + tudo.length + ' = số cột − hạng), tính đúng từ dạng bậc thang rút gọn.' }; }
/* √N với N nguyên dương → k·√m (m không chính phương); dạng khác giữ sqrt(…) */
function canGon(t){ if (!/^\d+$/.test(t)) return 'sqrt(' + t + ')'; let n = BigInt(t), k = 1n; for (let p = 2n; p * p <= n && p < 100000n; p++) while (n % (p * p) === 0n) { n /= p * p; k *= p; }
  return n === 1n ? String(k) : (k === 1n ? '' : k + '*') + 'sqrt(' + n + ')'; }
/* SVD bằng phép quay Jacobi một phía (số); giá trị kỳ dị đúng = căn các trị riêng của AᵀA khi tính được */
function svd(a){ const A = docMT(a[0] || ''); if (!A) throw LOI('Cú pháp: svd(matrix([1, 2], [3, 4])).');
  const An = A.map(r => r.map(v => giaTri(nm(v), {}))); if (An.some(r => r.some(v => v == null))) throw LOI('svd cần các phần tử là số.');
  const m = An.length, n = An[0].length; let U = An.map(r => r.slice()), V = /** @type {number[][]} */ (Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => i === j ? 1 : 0)));
  for (let vong = 0; vong < 100; vong++) { let quay = 0;
    for (let p = 0; p < n - 1; p++) for (let r = p + 1; r < n; r++) { let al = 0, be = 0, ga = 0; for (let i = 0; i < m; i++) { al += U[i][p] ** 2; be += U[i][r] ** 2; ga += U[i][p] * U[i][r]; }
      if (Math.abs(ga) <= 1e-15 * Math.sqrt(al * be) || ga === 0) continue; quay++;
      const z = (be - al) / (2 * ga), t = Math.sign(z || 1) / (Math.abs(z) + Math.sqrt(1 + z * z)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
      for (let i = 0; i < m; i++) { const x = U[i][p], y = U[i][r]; U[i][p] = c * x - s * y; U[i][r] = s * x + c * y; }
      for (let i = 0; i < n; i++) { const x = V[i][p], y = V[i][r]; V[i][p] = c * x - s * y; V[i][r] = s * x + c * y; } }
    if (!quay) break; }
  let sg = Array.from({ length: n }, (_, j) => Math.sqrt(U.reduce((s, r) => s + r[j] ** 2, 0)));
  const thuTu = sg.map((v, j) => j).sort((x, y) => sg[y] - sg[x]); sg = thuTu.map(j => sg[j]);
  const k = Math.min(m, n), so = sg.slice(0, k);
  let dung = null; const Aq = qMT(A);
  if (Aq) { const AtA = qNhanMT(qChuyen(Aq), Aq); const cp = thu(() => T.M('soHoc').daThucDacTrung(AtA.map(r => r.map(qs))));
    const E = cp && thu(() => T.M('daThuc').nghiemDung(cp, 4000));
    if (E && E.every(e => e.dung && typeof e.so === 'string')) { const ds = []; E.forEach(e => { for (let j = 0; j < e.boi; j++) ds.push(e); }); ds.sort((x, y) => +y.so - +x.so);
      const ex = ds.slice(0, k).map(e => { const t = String(e.s).replace(/\bln\(/g, 'log('); return +e.so <= 1e-300 ? '0' : canGon(t); });
      if (ex.every((t, i) => { const v = giaTri(t, {}); return v != null && Math.abs(v - so[i]) <= 1e-8 * Math.max(1, so[0]); })) dung = ex; } }
  const f8 = v => String(+v.toPrecision(10)), r = so.filter(v => v > 1e-12 * Math.max(so[0], 1e-300)).length;
  const Uc = thuTu.slice(0, r).map((j, idx) => U.map(row => row[j] / so[idx])), Vc = thuTu.slice(0, r).map(j => V.map(row => row[j]));
  const s = 'σ = ' + (dung || so.map(f8)).join('; ');
  return { s: s, d: dung ? 'σ ≈ ' + so.map(f8).join('; ') : null, tex: dung ? '\\sigma = ' + dung.map(t => tex(t) || t).join(';\; ') : null,
    ghi: 'Giá trị kỳ dị (căn các trị riêng của AᵀA)' + (dung ? ', dạng đúng' : '') + '; hạng ' + r + '. ' + (r ? 'Phân tích rút gọn A = U·Σ·Vᵀ (số, 10 chữ số, chỉ các cột ứng với σ > 0): U = ' + chuoiMT(qChuyen(Uc).map(row => row.map(f8))) + ', V = ' + chuoiMT(qChuyen(Vc).map(row => row.map(f8))) + '.' : '') }; }

function tienXuLyVP(s, y){ let t = chuan(s);
  t = t.replace(new RegExp('\\b' + y + '\\s*(?:\\^\\s*\\(\\s*(\\d+)\\s*\\)|⁽(\\d+)⁾)', 'g'), (m, a1, a2) => { const k = +(a1 || a2); return k >= 4 || a2 ? y + "'".repeat(k) : m; });
  t = t.replace(/(^|[^A-Za-z_\d.])(\d+(?:\.\d+)?)\s*(?=[A-Za-z(])(?![eE][+-]?\d)/g, '$1$2*');
  t = t.replace(/\)\s*(?=[A-Za-z\d(])/g, ')*');
  return t; }
function capVP(eq, y){ const ds = []; const re = new RegExp('\\b' + y + "('*)(?![\\w(])", 'g'); let m; while ((m = re.exec(eq))) ds.push(m[1].length); return ds; }
const thayCap = (eq, y, f) => eq.replace(new RegExp('\\b' + y + "('*)(?![\\w(])", 'g'), (m, p) => f(p.length));
/* Quy ước chuỗi: phương trình và kết quả của lệnh giaivp cũ theo cú pháp người dùng (ln = tự nhiên, log = cơ số 10);
 * tính toán bên trong theo cú pháp nerdamer (log = tự nhiên): vào bằng nm(), ra bằng raND(). */
const raND = s => String(s).replace(/\blog\(/g, 'ln(').replace(/\blog10\(/g, 'log(');
/* kiểm nghiệm hiển y = Y (cú pháp trong, có hằng C1, C2…) bằng số: thế vào phương trình tại vài điểm, vài bộ hằng */
function kiemVP(eq, Y, y, x){ const ss = eq.split('='); if (ss.length !== 2) return false;
  const cap = Math.max(...capVP(eq, y)); const d = [Y]; for (let k = 1; k <= cap; k++) { const t = thu(() => ner('diff(' + d[k - 1] + ',' + x + ')').toString()); if (t == null) return false; d.push(t); }
  const P = [], r = thayCap('(' + ss[0] + ')-(' + ss[1] + ')', y, k => { P.push(k); return 'dqz' + k + 'q'; }), rn = nm(r).replace(/dqz(\d+)q/g, (m, k) => '(' + d[+k] + ')');
  const cs = [...new Set((Y.match(/\bC\d+\b/g) || []))]; let so = 0;
  for (let k = 0; k < 6; k++) { const sc = {}; sc[x] = 0.31 + 0.27 * k; cs.forEach((c, i) => { sc[c] = 0.7 + 0.45 * i + 0.13 * k; });
    const v = giaTri(rn, sc), w = giaTri(Y, sc); if (v == null || w == null) continue; if (Math.abs(v) > 1e-7 * Math.max(1, Math.abs(w))) return false; so++; }
  return so >= 3; }
function nghiemHien(o, ten){ const m = new RegExp('^\\s*' + ten + '\\s*=\\s*([\\s\\S]+)$').exec(o && o.s || ''); return m && !new RegExp('\\b' + ten + '\\b').test(m[1]) && !/;/.test(m[1]) ? m[1].trim() : null; }
const doiHang = (s, f) => s.replace(/\bC(\d+)\b/g, (m, k) => 'C' + f(+k));
/* hạ cấp; trả kết quả theo cú pháp người dùng như lệnh giaivp cũ */
function haCap(eq, y, x, cu){ const caps = capVP(eq, y); if (!caps.length) return null; const lo = Math.min(...caps), hi = Math.max(...caps); if (hi < 2) return null;
  // (a) thiếu y (và các đạo hàm cấp < k): đặt p = y^(k), giải theo p rồi lấy nguyên hàm k lần
  if (lo >= 1) { const e2 = thayCap(eq, y, j => 'p' + "'".repeat(j - lo)); const r = thu(() => cu([e2, 'p', x])), P0 = nghiemHien(r, 'p'); if (!P0) return null;
    let Y = nm(P0), so = (P0.match(/\bC(\d+)\b/g) || []).map(t => +t.slice(1)), k = so.length ? Math.max(...so) : 0;
    for (let j = 0; j < lo; j++) { const I = thu(() => ner('integrate(' + Y + ',' + x + ')').toString()); if (I == null || /integrate/.test(I)) return null; k++; Y = gon(I) + '+C' + k; }
    Y = gon(Y); if (!kiemVP(eq, Y, y, x)) return null;
    return { s: y + ' = ' + raND(Y), d: null, ghi: 'Hạ cấp: phương trình không chứa ' + (lo === 1 ? y : y + ' và các đạo hàm cấp dưới ' + lo) + ', đặt p = ' + y + "'".repeat(lo) + ' được ' + r.s + ' (' + (r.ghi || '') + '), rồi lấy nguyên hàm ' + lo + ' lần. Đã thế lại kiểm.' }; }
  // (b) thiếu x (phương trình cấp 2): đặt p(y) = y', y'' = p·dp/dy
  if (hi === 2 && !new RegExp('\\b' + x + '\\b').test(eq.replace(new RegExp('\\b' + y + "'*", 'g'), ''))) {
    const ss = eq.split('='); if (ss.length !== 2) return null;
    const ds = [thayCap(eq, y, j => j === 2 ? "(p*p')" : j === 1 ? 'p' : y)], bo0 = [];
    // chia hai vế cho p (bỏ nghiệm p = 0, tức y hằng số; nghiệm này được kiểm riêng)
    const c = nm(thayCap('(' + ss[0] + ')-(' + ss[1] + ')', y, j => j === 2 ? '(p*pqz)' : j === 1 ? 'p' : y)), cp = thu(() => ner('expand((' + c + ')/p)').toString());
    if (cp && !/\/p\b|p\^\(?-/.test(cp)) { ds.push(raND(cp).replace(/\bpqz\b/g, "p'") + '=0'); bo0.push(1); }
    let r = null, dung = null; for (const e2 of ds) { r = thu(() => cu([e2, 'p', y])); if (nghiemHien(r, 'p')) { dung = e2; break; } }
    let P = nghiemHien(r, 'p'); if (!P) return null;
    P = doiHang(P, k => 90 + k);                                            // tạm đổi C1 → C91 để không trùng hằng của bước sau
    const r2 = thu(() => cu([y + "'=" + P, y, x])), P1 = P.replace(/\bC9(\d)\b/g, 'C$1');
    if (!r2 || !r2.s) return { s: y + "' = " + P1, d: null, ghi: 'Hạ cấp: phương trình không chứa ' + x + ', đặt p(' + y + ') = ' + y + "', " + y + "'' = p·dp/d" + y + ' được ' + r.s.replace(/\bC9(\d)\b/g, 'C$1') + ', tức phương trình cấp 1 ở trên (đã giảm một cấp). Chưa tích phân tiếp được thành dạng đóng ' + y + ' = …; nếu có điều kiện đầu, thêm vào để máy tìm hằng số hoặc giải số.', capMot: true };
    const n1 = (P.match(/\bC9(\d)\b/g) || []).length ? Math.max(...(P.match(/\bC9(\d)\b/g)).map(t => +t.slice(2))) : 0;
    let s = doiHang(r2.s, k => k >= 90 ? k - 90 : k + n1);
    const Y = nghiemHien({ s: s }, y), Yn = Y && nm(Y); if (Y && !kiemVP(eq, Yn, y, x)) return null;
    let them = ''; if (dung !== ds[0]) { const hs = 'C' + (Math.max(0, ...((s.match(/\bC(\d+)\b/g) || []).map(t => +t.slice(1)))) + 1); if (kiemVP(eq, hs + '+0*' + x, y, x)) them = ' Ngoài ra ' + y + ' = hằng số (ứng với p = 0) cũng là nghiệm.'; }
    return { s: s, d: null, ghi: 'Hạ cấp: phương trình không chứa ' + x + ', đặt p(' + y + ') = ' + y + "', " + y + "'' = p·dp/d" + y + ' được ' + r.s.replace(/\bC9(\d)\b/g, 'C$1') + '; giải tiếp ' + y + "' = p(" + y + ') (' + (r2.ghi || '') + ').' + (Y ? ' Đã thế lại kiểm.' : ' Mỗi bước đã được mô-đun phương trình vi phân tự kiểm.') + them }; }
  return null; }
/* giải số bài toán giá trị đầu cấp n: y^(n) = F(x, y, y', …); Dormand–Prince 5(4), sai số tương đối tol */
/** Dormand–Prince 5(4) bước thích nghi, tích phân từ x0 tới X với sai số tương đối tol.
 * @param {HamVP} Fn @param {number} x0 @param {number[]} Y0 @param {number} X @param {number} tol
 * @returns {{Y?: number[], loi?: string, x?: number} | null}  Y: kết quả; loi 'nổ' tại x: nghiệm không kéo dài được */
function dopri(Fn, x0, Y0, X, tol){ const c = [0, 1 / 5, 3 / 10, 4 / 5, 8 / 9, 1, 1],
    A = [[], [1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9], [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729], [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656], [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]],
    b5 = [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84, 0], b4 = [5179 / 57600, 0, 7571 / 16695, 393 / 640, -92097 / 339200, 187 / 2100, 1 / 40];
  let x = x0, Yv = Y0.slice(), h = (X - x0) / 100, dem = 0; const dau = Math.sign(X - x0);
  while (dau * (X - x) > 1e-15 * Math.max(1, Math.abs(X))) { if (++dem > 200000) return { loi: 'quá nhiều bước' }; if (dau * (x + h - X) > 0) h = X - x;
    const K = []; for (let i = 0; i < 7; i++) { const yi = Yv.map((v, j) => v + h * A[i].reduce((s, a, l) => s + a * K[l][j], 0)); K.push(Fn(x + c[i] * h, yi)); if (K[i].some(v => !isFinite(v))) { K.length = 0; break; } }
    if (K.length < 7) { h /= 4; if (Math.abs(h) < 1e-13 * Math.max(1, Math.abs(x))) return { loi: 'nổ', x: x }; continue; }
    const y5 = Yv.map((v, j) => v + h * b5.reduce((s, b, l) => s + b * K[l][j], 0)), y4 = Yv.map((v, j) => v + h * b4.reduce((s, b, l) => s + b * K[l][j], 0));
    const ss = Math.max(...y5.map((v, j) => Math.abs(v - y4[j]) / (tol * Math.max(1, Math.abs(v), Math.abs(Yv[j])))));
    if (ss <= 1) { x += h; Yv = y5; if (Yv.some(v => !isFinite(v) || Math.abs(v) > 1e150)) return { loi: 'nổ', x: x }; }
    h *= Math.min(5, Math.max(0.2, 0.9 * Math.pow(ss || 1e-10, -0.2))); if (Math.abs(h) < 1e-13 * Math.max(1, Math.abs(x))) return { loi: 'nổ', x: x }; }
  return { Y: Yv }; }
function giaiSoVP(eq, y, x, dk, dich){ const caps = capVP(eq, y); if (!caps.length) return null; const n = Math.max(...caps); if (n < 1 || n > 8) return null;
  const ss = eq.split('='); if (ss.length !== 2) return null;
  // điều kiện đầu: y^(j)(x0) = c, cùng một x0, đủ n điều kiện
  const gt = {}; let x0 = null;
  for (const d of dk) { const m = new RegExp('^\\s*' + y + "('*)\\s*\\(([^()]+)\\)\\s*=\\s*(.+)$").exec(chuan(d)); if (!m) return null;
    const a0 = giaTri(nm(m[2]), {}), c = giaTri(nm(m[3]), {}); if (a0 == null || c == null) return null; if (x0 != null && Math.abs(a0 - x0) > 1e-14) return null; x0 = a0; gt[m[1].length] = c; }
  for (let j = 0; j < n; j++) if (gt[j] == null) return null;
  const u = j => 'u' + j + 'q'; const e2 = nm(thayCap('(' + ss[0] + ')-(' + ss[1] + ')', y, j => j === n ? 'vq' : u(j)));
  const ds = nghiemNer(e2, 'vq'); if (!ds || ds.length !== 1) return null;
  const bien = [x].concat(Array.from({ length: n }, (_, j) => u(j))), bd = thu(() => math.compile(ds[0])); if (!bd) return null;
  const f = (xx, ...Y) => { const sc = {}; sc[x] = xx; Y.forEach((v, j) => { sc[u(j)] = v; }); const v = bd.evaluate(sc); return typeof v === 'number' ? v : (v && typeof v.re === 'number' && Math.abs(v.im) < 1e-12 ? v.re : NaN); };
  const Fn = (xx, Y) => { const d = Y.slice(1); d.push(f(xx, ...Y)); return d; };
  const X = dich != null ? dich : x0 + 1, Y0 = Array.from({ length: n }, (_, j) => gt[j]);
  const r1 = dopri(Fn, x0, Y0, X, 1e-11), r2 = dopri(Fn, x0, Y0, X, 1e-14);
  if (r1.loi || r2.loi) throw LOI('Nghiệm của bài toán giá trị đầu không kéo dài được tới ' + x + ' = ' + (+X.toPrecision(10)) + (r2.x != null ? ': nghiệm tiến ra vô cực gần ' + x + ' ≈ ' + (+r2.x.toPrecision(6)) : '') + ' (giải số Dormand–Prince).');
  const v1 = r1.Y[0], v2 = r2.Y[0], lech = Math.abs(v1 - v2) / Math.max(1e-300, Math.abs(v2));
  const cs = Math.max(4, Math.min(12, Math.floor(-Math.log10(Math.max(lech, 1e-15))) - 1));
  const bang = [1, 2, 3, 4].map(k => { const xk = x0 + (X - x0) * k / 4, r = dopri(Fn, x0, Y0, xk, 1e-13); return r.Y ? x + ' = ' + (+xk.toPrecision(6)) + ': ' + (+r.Y[0].toPrecision(cs)) : null; }).filter(Boolean);
  const v = String(+v2.toPrecision(cs));
  return { s: y + '(' + (+X.toPrecision(10)) + ') ≈ ' + v, d: v, note: 'số',
    ghi: 'Chưa tìm được nghiệm dạng đóng, nên giải số bài toán giá trị đầu bằng Runge–Kutta Dormand–Prince 5(4) bước thích nghi; ' + cs + ' chữ số có nghĩa (so hai lần giải với sai số 10⁻¹¹ và 10⁻¹⁴). Bảng giá trị: ' + bang.join('; ') + '. Muốn giá trị tại điểm khác: thêm ' + x + ' = giá trị, ví dụ giaivp(' + eq + ', …, ' + x + ' = 2).' }; }
/** Bọc lệnh giaivp cũ: thêm hạ cấp, điều kiện đầu đúng, giải số và đối chiếu số.
 * @param {Lenh} cu @returns {Lenh} */
function bocGiaivp(cu){ return function(a){ if (!a.length) return cu(a);
    const ten = [], dk = []; let dich = null, dichS = null; for (let i = 1; i < a.length; i++) { const t = a[i].trim(); if (!/=/.test(t)) ten.push(t); else dk.push(t); }
    const y = ten[0] || 'y', x = ten[1] || 'x';
    const dk2 = dk.filter(t => { const m = new RegExp('^\\s*' + x + '\\s*=\\s*(.+)$').exec(t); if (m) { dichS = m[1].trim(); dich = giaTri(nm(dichS), {}); if (dich == null) throw LOI('Điểm cần tính phải là số: ' + t); return false; } return true; });
    const a2 = [a[0]].concat(ten, dk2), eq = tienXuLyVP(a[0], y);
    let r = null, loi = null;
    try { r = cu(a2); } catch (e) { loi = e; }
    if (!r && eq !== chuan(a[0])) { try { r = cu([eq].concat(ten, dk2)); } catch (e) {} }
    if (!r) { const h = thu(() => haCap(eq, y, x, cu)); if (h) { if (!dk2.length) r = h; else { const Y = nghiemHien(h, y), k = Y && thu(() => apDK(nm(Y), y, x, dk2));
        if (k && kiemVP(eq, k, y, x)) r = { s: y + ' = ' + raND(k), d: null, ghi: h.ghi + ' Hằng số tìm từ điều kiện đầu.' }; } } }
    if (r && dich == null) return r;
    let so = null, loiSo = null; if (dk2.length) { try { so = giaiSoVP(eq, y, x, dk2, dich); } catch (e) { loiSo = e; } }
    if (r) { const Y = nghiemHien(r, y); if (Y && !/\bC\d/.test(Y)) { const v = thu(() => gon(ner(nm(Y), { [x]: '(' + nm(dichS) + ')' }).toString())), gv = v != null ? giaTri(v, {}) : null;
        if (loiSo && loiSo.nem) throw loiSo;                                  // nghiệm của bài toán giá trị đầu không kéo dài tới điểm cần tính
        if (gv != null && (!so || Math.abs(+so.d - gv) <= 1e-6 * Math.max(1, Math.abs(gv)))) return { s: y + '(' + dichS + ') = ' + raND(v), d: String(+gv.toPrecision(15)), ghi: 'Thế ' + x + ' = ' + dichS + ' vào nghiệm ' + r.s + (so ? '; giải số cho cùng giá trị.' : '.') }; } }
    if (so) return so; if (loiSo) throw loiSo;
    if (r) return r; if (loi) throw loi; throw LOI('Chưa giải được phương trình vi phân dạng này.'); }; }
/* nghiệm của một phương trình theo một ẩn bằng nerdamer: danh sách chuỗi (bỏ ngoặc {…} hoặc […]) */
function nghiemNer(e, v){ const t = thu(() => ner.solve(e, v).toString()); if (t == null) return null; const u = t.trim().replace(/^[{\[]|[}\]]$/g, ''); return u ? B.split(u) : []; }
/* tìm các hằng C1, C2… từ điều kiện đầu: giải lần lượt các phương trình chỉ còn một hằng chưa biết (đủ cho hệ tam giác hay gặp) */
function apDK(Y, y, x, dk){ const cs = [...new Set(Y.match(/\bC\d+\b/g) || [])]; if (!cs.length || cs.length !== dk.length) return null; let pt = [];
  for (const d of dk) { const m = new RegExp('^\\s*' + y + "('*)\\s*\\(([^()]+)\\)\\s*=\\s*(.+)$").exec(chuan(d)); if (!m) return null; let e = Y;
    for (let k = 0; k < m[1].length; k++) { e = thu(() => ner('diff(' + e + ',' + x + ')').toString()); if (!e) return null; }
    const v = thu(() => ner(e, { [x]: '(' + nm(m[2]) + ')' }).toString()); if (!v) return null; pt.push('(' + v + ')-(' + nm(m[3]) + ')'); }
  const gt = {};
  for (let vong = 0; vong < cs.length + 1 && Object.keys(gt).length < cs.length; vong++) {
    pt = pt.map(e => { let t = e; for (const c in gt) t = thu(() => ner(t, { [c]: '(' + gt[c] + ')' }).toString()) || t; return t; });
    for (const e of pt) { const con = cs.filter(c => gt[c] == null && new RegExp('\\b' + c + '\\b').test(e)); if (con.length !== 1) continue;
      const ng = (nghiemNer(e, con[0]) || []).filter(t => giaTri(t, {}) != null); if (ng.length !== 1) continue; gt[con[0]] = ng[0]; }
    if (Object.keys(gt).length < cs.length && vong === 0) { const sol = thu(() => ner.solveEquations(pt.map(e => e + '=0'), cs).toString());
      if (sol) { const t = sol.replace(/\s+/g, ''); const ob = /\{([^{}]*)\}/.exec(t);
        if (ob) B.split(ob[1]).forEach(c => { const u = /^(C\d+)=>(.+)$/.exec(c); if (u) gt[u[1]] = u[2]; });
        else { const ds = B.split(t.replace(/^\[|\]$/g, '')); ds.forEach(c => { const u = /^\[?(C\d+),(.+?)\]?$/.exec(c); if (u) gt[u[1]] = u[2]; }); } } } }
  if (cs.some(c => gt[c] == null)) return null;
  const sub = {}; cs.forEach(c => { sub[c] = '(' + gt[c] + ')'; }); return thu(() => gon(ner(Y, sub).toString())); }

return {
  lenh: { grad: grad, gradient: grad, div: div, divergence: div, curl: curl, rot: curl, laplacian: laplacian, jacobian: jacobian, jacobi: jacobian,
    hessian: hessian, hesse: hessian, cuctri: cuctri, groebner: groebner, grobner: groebner, expm: expm, pinv: pinv, svd: svd, rref: rref, rank: rank, nullspace: nullspace, kernel: nullspace },
  bocGiaivp: bocGiaivp,
  _noi: { grobner: grobner, docDT: docDT, giaiHeDT: giaiHeDT, dopri: dopri, expmSo: expmSo }
};
}
if (typeof module !== 'undefined') module.exports = loiNangCao;
