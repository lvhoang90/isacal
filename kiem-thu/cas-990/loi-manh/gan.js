// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
/*
 * gan.js — GẮN các mô-đun lõi mạnh vào lõi ISACAL 990 (casCore trong tệp HTML chính).
 *
 * loiManhGan(B): B là các hàm của casCore ({H, fmt, N, tx, rat, split, vars, nerdamer, math, vung}).
 * Mỗi lệnh được bọc theo một nguyên tắc: lõi mới trả kết quả đã chứng minh hoặc đã tự kiểm thì dùng;
 * lõi mới trả null (không bảo đảm được) thì quay về cách cũ của casCore. Không có nhánh nào đoán đáp số.
 * Chuỗi vào các mô-đun theo cú pháp người dùng (ln = tự nhiên, log = cơ số 10); bên trong casCore sau bước
 * chuẩn hóa thì log( là logarit tự nhiên, nên ở đây đổi log( <-> ln( ở hai đầu.
 */
function loiManhGan(B){
  var H = B.H, KHO = {};
  var TAO = { soHoc: function(){ return loiSoHoc(B.math); }, soCao: function(){ return loiSoCao(B.math); }, chuoi: function(){ return loiChuoi(B.math); },
    daiSo: function(){ return loiDaiSo(B.math); }, daThuc: function(){ return loiDaThuc(B.math); }, viPhan: function(){ return loiViPhan(B.math, B.nerdamer); },
    donVi: function(){ return loiDonVi(B.math, { vung: B.vung || 'vn' }); }, nhanDang: function(){ return loiNhanDang(); }, daoDong: function(){ return loiDaoDong(B.math, M('soCao')); } };
  function M(ten){ if (!KHO[ten]) KHO[ten] = TAO[ten](); return KHO[ten]; } if (typeof process !== "undefined" && process.env && process.env.ISA_GO_LOI) globalThis.__M = M;
  function vao(s){ return String(s).replace(/\blog\(/g, 'ln('); }          // casCore -> mô-đun
  function ra(s){ return String(s).replace(/\bln\(/g, 'log('); }            // mô-đun -> casCore
  function thu(f){ try { var r = f(); return r === undefined ? null : r; } catch (e) { return null; } }
  function soThuc(s, n){ var v = thu(function(){ return M('soCao').tinh(s, {}, n || 20); }); return typeof v === 'string' ? v : null; }
  var LA_SO = /^-?\d+(\/\d+)?$/;
  // Kết quả đúng (chuỗi của mô-đun): giữ nguyên dạng mô-đun đã rút gọn, thêm TeX và giá trị thập phân
  function kq(s, them){
    var t = ra(s), o = { s: t, tex: null, d: null };
    if (LA_SO.test(t)) {
      var m = /^(-?)(\d+)\/(\d+)$/.exec(t);
      o.tex = m ? m[1] + '\\frac{' + m[2] + '}{' + m[3] + '}' : t;
      o.d = m ? B.rat(t) : null;
    } else {
      if (t.length <= 600) o.tex = thu(function(){ return B.tx(t); });
      var d = soThuc(s, 20); if (d && d !== t) o.d = d;
    }
    if (them) for (var k in them) o[k] = them[k];
    return o;
  }
  function kqSo(v, ghi){ var o = { s: v, d: v, note: 'số' }; if (ghi) o.ghi = ghi; return o; }
  // Nhận dạng hằng số từ một kết quả số chính xác cao (r = {s, chuSoTin} của soCao). Trả kết quả đã gắn nhãn, hoặc null.
  var GHI_ND = function(n, cach){ return 'Dạng đúng NHẬN DẠNG từ ' + n + ' chữ số (' + (cach === 'PSLQ' ? 'thuật toán PSLQ tìm quan hệ nguyên' : 'rút gọn mạng LLL') + '), chưa chứng minh.'; };
  function nhanDangSo(r, d25, ghiThem){ if (!r || !r.s || !(r.chuSoTin >= 40)) return null;
    var id = thu(function(){ return M('nhanDang').nhanDang(r.s, r.chuSoTin); }); if (!id) return null;
    return { s: ra(id.s), tex: id.tex, d: d25 || catSo(r.s, 25), note: 'nhận dạng', ghi: GHI_ND(id.chuSo, id.cach) + (ghiThem ? ' ' + ghiThem : '') }; }
  function catSo(s, n){ // cắt chuỗi thập phân về n chữ số có nghĩa (không làm tròn lên: chỉ bỏ bớt chữ số chưa tin được)
    var m = /^(-?)(\d*)\.?(\d*)(e[-+]?\d+)?$/.exec(s); if (!m) return s;
    var a = m[2], b = m[3], dem = 0, ra2 = '', i, bat = false;
    for (i = 0; i < a.length; i++) { if (a[i] !== '0') bat = true; if (bat) dem++; ra2 += dem > n ? '0' : a[i]; }
    if (dem >= n || !b) return m[1] + ra2 + (m[4] || '');
    var tp = '';
    for (i = 0; i < b.length && dem < n; i++) { if (b[i] !== '0') bat = true; if (bat) dem++; tp += b[i]; }
    return m[1] + (ra2 || '0') + (tp ? '.' + tp : '') + (m[4] || '');
  }
  // số phức thập phân: bỏ thành phần chỉ là nhiễu làm tròn (nhỏ hơn 1e-30 lần thành phần kia), viết gọn ±i
  function inPhuc(re, im, n){ var nhieu = function(a, b){ var m = /e-(\d+)$/.exec(a); return a === '0' || (m && +m[1] > 30 && !/e-\d+$/.test(b)); };
    var R = nhieu(re, im) ? '' : catSo(re, n), I = nhieu(im, re) ? '' : catSo(im, n); if (!I) return R || '0';
    var dau = /^-/.test(I) ? '-' : (R ? '+' : ''), tri = I.replace(/^-/, ''); return R + dau + (tri === '1' ? '' : tri + '*') + 'i'; }
  function coLong(t){ return /sqrt\([^()]*(\([^()]*\)[^()]*)*(sqrt|\^\(1\/\d+\))/.test(t) || /\([^()]*(\([^()]*\)[^()]*)*(\^\(1\/\d+\)|sqrt)[^()]*\)\^\(1\/\d+\)/.test(t); }
  function boc(ten, moi){ var cu = H[ten]; H[ten] = function(){ var a = arguments, r = null; try { r = moi.apply(null, a); } catch (e) { if (e && e.nem) throw e; r = null; }
    if (r) return r; if (cu) return cu.apply(H, a); throw new Error('Chưa tính được.'); }; return cu; }
  function nguyen(t){ t = String(t).trim(); if (/^-?\d+$/.test(t)) return BigInt(t);
    var q = thu(function(){ return M('soHoc').tinhQ(vao(t), {}); }); return q && q.mau === 1n ? q.tu : null; }
  var VC = /^[+-]?(Infinity|inf|∞|oo)$/i;
  function can(t){ t = String(t).trim(); return VC.test(t) ? (t[0] === '-' ? '-inf' : 'inf') : vao(t); }

  /* ---- dãy truy hồi: tính đúng bằng phân số BigInt, không giới hạn 300 chữ số như trước ---- */
  boc('truyhoi', function(){ var A = [].slice.call(arguments); if (A.length !== 3 && A.length !== 4) return null;
    var n = parseInt(A[A.length - 1]); if (!(n >= 1) || n > 1000000) return null;
    var s = M('soHoc').truyHoiQ(vao(A[0]), A.slice(1, -1).map(function(t){ return vao(t.trim()); }), n, 6000);
    return s == null ? null : kq(s); });
  H.dayso = H.truyhoi; H.rec = H.truyhoi;

  /* ---- tổng hữu hạn: đúng (kể cả tổng rút gọn, căn của phân thức chính phương), không được thì số chính xác cao ---- */
  boc('sum', function(f, k, a, b){ k = (k || 'k').trim(); var A = nguyen(a), Bn = nguyen(b); if (A == null || Bn == null) return null;
    f = vao(f); var s = thu(function(){ return M('soHoc').tongQ(f, k, String(A), String(Bn), 6000); });
    if (s != null) return kq(s);
    var r = thu(function(){ return M('soCao').tong(f, k, String(A), String(Bn), 60, 6000); });
    var id = nhanDangSo(r); if (id) return id;
    if (!r || !(r.chuSoTin >= 10)) r = thu(function(){ return M('soCao').tong(f, k, String(A), String(Bn), 25, 9000); });
    if (r && r.s && r.chuSoTin >= 10) return kqSo(catSo(r.s, Math.min(25, r.chuSoTin)), 'Tổng tính bằng số, tin được ' + Math.min(25, r.chuSoTin) + ' chữ số.');
    return null; });
  H.tong = H.sum;
  /* ---- tổng vô hạn Σ_{n=a}^{∞} f(n), số hạng không dao động ----
     Công thức Euler–Maclaurin: S = Σ_{n=a}^{N−1} f(n) + ∫_N^∞ f + f(N)/2 − Σ_{j=1}^{J} B_{2j}/(2j)! · f^(2j−1)(N).
     Tổng đầu và tích phân tính bằng số chính xác cao, đạo hàm lấy ký hiệu rồi tính số. Tính với hai giá trị N,
     chỉ giữ các chữ số khớp. Cộng dồn bằng số nguyên lớn dấu phẩy tĩnh (90 chữ số sau dấu phẩy). */
  var TL = 90, MU = 10n ** 90n;
  function coDinh(t){ var m = /^(-?)(\d*)\.?(\d*)(?:e([-+]?\d+))?$/.exec(String(t).trim()); if (!m) return null;
    var so = BigInt((m[2] || '0') + (m[3] || '')), mu = (m[4] ? +m[4] : 0) - (m[3] || '').length + TL;
    var v = mu >= 0 ? so * 10n ** BigInt(mu) : so / 10n ** BigInt(-mu); return m[1] ? -v : v; }
  function inCoDinh(v){ var am = v < 0n; if (am) v = -v; var t = v.toString().padStart(TL + 1, '0');
    return (am ? '-' : '') + t.slice(0, t.length - TL) + '.' + t.slice(t.length - TL); }
  function lamTronCD(v, n){ var am = v < 0n, w = am ? -v : v, d = w.toString().length; if (d <= n) return inCoDinh(v);
    var b = 10n ** BigInt(d - n); w = (w + b / 2n) / b * b; return inCoDinh(am ? -w : w).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); }
  function chuSoKhopCD(u, v){ var d = u - v; if (d < 0n) d = -d; var w = v < 0n ? -v : v; if (w === 0n) return 0; if (d === 0n) return 60;
    return Math.max(0, w.toString().length - d.toString().length); }
  var BEC = [[1n, 6n], [-1n, 30n], [1n, 42n], [-1n, 30n], [5n, 66n], [-691n, 2730n], [7n, 6n], [-3617n, 510n]]; // B2 … B16
  function giaiThua(k){ var r = 1n; for (var i = 2n; i <= BigInt(k); i++) r *= i; return r; }
  function daoHam1(f, n, z){ var d = thu(function(){ return M('soCao').daoHam(f, n, z, 1, 60, 4000); }); if (d != null) return d;
    var g = thu(function(){ return B.N('diff(' + ra(f) + ',' + n + ')').toString(); }); if (!g) return null; var o = {}; o[n] = z; return thu(function(){ return M('soCao').tinh(vao(g), o, 60); }); }
  function emTong(f, n, a, N, daoHamKH, duoi, P0){ var o = {}; o[n] = String(N);
    var P = P0 != null ? { s: inCoDinh(P0) } : N > a ? thu(function(){ return M('soCao').tong(f, n, String(a), String(N - 1), 60, 8000); }) : { s: '0' }; if (!P || !P.s) return null;
    var I = duoi(N); if (!I) return null;
    var fN = thu(function(){ return M('soCao').tinh(f, o, 60); }); if (fN == null) return null;
    var S = coDinh(P.s) + coDinh(I.s) + coDinh(fN) / 2n; if (S == null) return null;
    var dc = daoHamCauchy(f, n, N, 2 * daoHamKH - 1); if (!dc) return null;
    for (var j = 0; j < daoHamKH; j++) S -= dc[2 * j + 1] * BEC[j][0] / (BEC[j][1] * giaiThua(2 * j + 2));
    return S; }
  /* đạo hàm f^(k)(N), k = 1..kMax, bằng công thức tích phân Cauchy trên đường tròn |z − N| = N/4 (128 điểm, số phức chính xác cao):
     f^(k)(N) = k!/(r^k) · (1/M) Σ_m Re[f(N + r e^{iθ_m}) e^{−ikθ_m}]; sai số cỡ 4^−128 khi f giải tích trên đĩa |z − N| < N/2 */
  function daoHamCauchy(f, n, N, kMax){ var Mc = 128, r = BigInt(Math.floor(N / 4)); if (r < 2n) return null;
    var C = [], Sn = [], fr = [], fi = [];
    for (var m = 0; m < Mc; m++) { if ((4 * m) % Mc === 0) { var q4 = 4 * m / Mc; C.push([MU, 0n, -MU, 0n][q4]); Sn.push([0n, MU, 0n, -MU][q4]); continue; } // góc bội π/2: giá trị đúng
      var c = thu(function(){ return M('soCao').tinh('cos(2*pi*' + m + '/' + Mc + ')', {}, 95); }), sn = thu(function(){ return M('soCao').tinh('sin(2*pi*' + m + '/' + Mc + ')', {}, 95); });
      if (c == null || sn == null) return null; C.push(coDinh(c)); Sn.push(coDinh(sn)); }
    for (var m2 = 0; m2 < Mc; m2++) { var o = {}; o[n] = { re: inCoDinh(BigInt(N) * MU + r * C[m2]), im: inCoDinh(r * Sn[m2]) };
      var v = thu(function(){ return M('soCao').tinh(f, o, 80); }); if (v == null) return null;
      if (typeof v === 'string') { fr.push(coDinh(v)); fi.push(0n); } else { fr.push(coDinh(v.re)); fi.push(coDinh(v.im)); }
      if (fr[m2] == null || fi[m2] == null) return null; }
    var kq = [null];
    for (var k = 1; k <= kMax; k++) { var tg = 0n; for (var m3 = 0; m3 < Mc; m3++) { var id = (k * m3) % Mc; tg += fr[m3] * C[id] + fi[m3] * Sn[id]; }
      kq.push(tg / MU * giaiThua(k) / (BigInt(Mc) * r ** BigInt(k))); }
    return kq; }
  /* chuỗi đan dấu Σ (−1)^k·a_k: gia tốc Cohen–Villegas–Zagier (thuật toán 1), số nguyên lớn dấu phẩy tĩnh */
  function canBac2CD(v){ if (v <= 0n) return 0n; var x = v, y = (x + 1n) / 2n; while (y < x) { x = y; y = (x + v / x) / 2n; } return x; }
  function cvz(ak, soHang){ var co = 3n * MU + canBac2CD(8n * MU * MU), d = MU;
    for (var i = 0; i < soHang; i++) d = d * co / MU;
    d = (d + MU * MU / d) / 2n;
    var b = -MU, c = -d, s = 0n;
    for (var k = 0; k < soHang; k++) { c = b - c; s += c * ak[k] / MU; b = b * BigInt(2 * (k + soHang) * (k - soHang)) / BigInt((2 * k + 1) * (k + 1)); }
    return s * MU / d; }
  /* tổng lồng sum(1/k^p, k, 1, n) (số điều hòa bậc p) trong số hạng: thay bằng biến phụ hh0, hh1, … */
  function tachTongLong(f, n){ var ds = [], i = 0, kq = '', cuoi = 0;
    while ((i = f.indexOf('sum(', i)) >= 0) { var d = 0, j = i + 3; for (; j < f.length; j++) { if (f[j] === '(') d++; else if (f[j] === ')') { d--; if (!d) break; } }
      var ar = B.split(f.slice(i + 4, j)); if (ar.length !== 4) return null;
      var k = ar[1].trim(), g = ar[0].replace(/\s+/g, ''), p = null, m;
      if (ar[2].trim() !== '1' || ar[3].trim() !== n) return null;
      if (g === '1/' + k) p = 1; else if ((m = new RegExp('^1/' + k + '\\^\\(?(\\d+)\\)?$').exec(g)) || (m = new RegExp('^' + k + '\\^\\(?-(\\d+)\\)?$').exec(g))) p = +m[1];
      if (!p || p > 12) return null; kq += f.slice(cuoi, i) + 'hh' + ds.length; ds.push(p); cuoi = j + 1; i = j + 1; }
    return { f: kq + f.slice(cuoi), p: ds }; }
  /* số hạng tại các số nguyên a, a+1, …, a+soMax−1 (số điều hòa cộng dồn đúng bằng dấu phẩy tĩnh) */
  function soHangNguyen(f, n, a, soMax, tl){ var Hs = tl ? tl.p.map(function(){ return 0n; }) : [], out = [];
    if (tl) for (var m0 = 1; m0 < a; m0++) tl.p.forEach(function(p, i){ Hs[i] += MU / BigInt(m0) ** BigInt(p); });
    for (var k = 0; k < soMax; k++) { var nn = a + k, o = {}; o[n] = String(nn);
      if (tl) { tl.p.forEach(function(p, i){ if (nn >= 1) Hs[i] += MU / BigInt(nn) ** BigInt(p); o['hh' + i] = inCoDinh(Hs[i]); }); }
      var v = thu(function(){ return M('soCao').tinh(tl ? tl.f : f, o, 80); }); if (v == null || typeof v !== 'string') return null;
      var cd = coDinh(v); if (cd == null) return null; out.push(cd); }
    return out; }
  /* nối trơn số điều hòa bậc p quanh N: H(x) = H_N + T(N) − T(x), T là khai triển tiệm cận của ζ(p, x+1) (p ≥ 2) hoặc −ψ(x+1) (p = 1);
     hằng số γ, ζ(p) triệt tiêu nên không cần biết; 8 số hạng Bernoulli, sai số cỡ 1/x^(p+17) */
  function tiemCanH(p, x){ var t = [];
    if (p === 1) { t.push('-ln(' + x + ')', '-1/(2*' + x + ')'); for (var k = 1; k <= 8; k++) t.push('(' + BEC[k - 1][0] + ')/(' + BEC[k - 1][1] * BigInt(2 * k) + ')*' + x + '^(-' + 2 * k + ')'); }
    else { t.push(x + '^(' + (1 - p) + ')/' + (p - 1), '-' + x + '^(' + (-p) + ')/2');
      for (var k2 = 1; k2 <= 8; k2++) { var po = 1n; for (var i = 0; i < 2 * k2 - 1; i++) po *= BigInt(p + i);
        t.push('(' + BEC[k2 - 1][0] * po + ')/(' + BEC[k2 - 1][1] * giaiThua(2 * k2) + ')*' + x + '^(' + (1 - p - 2 * k2) + ')'); } }
    return '(' + t.join('+').replace(/\+-/g, '-') + ')'; }
  function hamNoiTron(tl, n, N, Hs){ return tl.f.replace(/\bhh(\d+)/g, function(s, i){ var p = tl.p[+i]; return '(' + inCoDinh(Hs[+i]) + '+' + tiemCanH(p, String(N)) + '-' + tiemCanH(p, n) + ')'; }); }
  function tongDanDau(f, n, a){ var tl = /\bsum\(/.test(f) ? tachTongLong(f, n) : null; if (/\bsum\(/.test(f) && !tl) return null;
    var gLim = (tl ? tl.f.replace(/\bhh(\d+)/g, function(t, i){ return tl.p[+i] === 1 ? 'ln(' + n + ')' : '1'; }) : f).replace(/\(-1\)\s*\^\s*(\([^()]*\)|[\w.]+)/g, '1');
    var L = thu(function(){ return M('chuoi').gioiHan(gLim, n, 'inf', undefined, 4000); });
    if (L && !(L.loai === 'huuHan' && L.s === '0')) return { s: 'Phân kỳ', ghi: 'Chuỗi phân kỳ: trị tuyệt đối của số hạng không dần về 0 khi ' + n + ' → ∞.' };
    if (!L) return null;
    var soMax = 90, ak = soHangNguyen(f, n, a, soMax, tl); if (!ak) return null; ak = ak.map(function(v, k){ return k % 2 ? -v : v; });
    var S1 = cvz(ak, 70), S2 = cvz(ak, soMax), tin = Math.min(chuSoKhopCD(S1, S2) - 2, 50); if (tin < 12) return null;
    var r = { s: lamTronCD(S2, tin), chuSoTin: tin }, cach = 'Cách tính: chuỗi đan dấu, gia tốc hội tụ Cohen–Villegas–Zagier (70 và 90 số hạng, chỉ giữ các chữ số khớp).';
    var id = nhanDangSo(r, null, cach); if (id) return id;
    return kqSo(tin > 25 ? lamTronCD(S2, 25) : r.s, 'Tổng chuỗi tính bằng số, tin được ' + Math.min(25, tin) + ' chữ số. ' + cach); }
  function tongLongDuong(f, n, a){ var tl = tachTongLong(f, n); if (!tl) return null;
    var gLim = tl.f.replace(/\bhh(\d+)/g, function(t, i){ return tl.p[+i] === 1 ? 'ln(' + n + ')' : '1'; });
    var L = thu(function(){ return M('chuoi').gioiHan(gLim, n, 'inf', undefined, 4000); }); if (!L) return null;
    if (!(L.loai === 'huuHan' && L.s === '0')) return { s: 'Phân kỳ', ghi: 'Chuỗi phân kỳ: số hạng tổng quát không dần về 0 khi ' + n + ' → ∞.' };
    var L1 = thu(function(){ return M('chuoi').gioiHan(n + '*(' + gLim + ')', n, 'inf', undefined, 4000); });
    if (L1 && (L1.loai === '+inf' || L1.loai === '-inf' || (L1.loai === 'huuHan' && L1.s !== '0'))) { var duong = L1.loai === '+inf' || (L1.loai === 'huuHan' && +thu(function(){ return M('soCao').tinh(L1.s, {}, 20); }) > 0);
      return { s: duong ? '∞' : '-∞', ghi: 'Chuỗi phân kỳ: số hạng không nhỏ hơn bậc 1/' + n + ' (thay số điều hòa H_' + n + ' bằng ln ' + n + ', H^(p) bằng hằng số), so sánh với chuỗi điều hòa.' }; }
    var F = nguyenHam(ra(gLim), n), gF = F ? thu(function(){ return M('chuoi').gioiHan(vao(F), n, 'inf', undefined, 4000); }) : null;
    if (gF && (gF.loai === '+inf' || gF.loai === '-inf')) { var mau = [1e3, 1e4, 1e6].map(function(z){ var o1 = {}; o1[n] = String(z); return +thu(function(){ return M('soCao').tinh(vao(gLim), o1, 20); }); });
      if (mau.every(function(v){ return v > 0; }) || mau.every(function(v){ return v < 0; })) return { s: mau[0] > 0 ? '∞' : '-∞', ghi: 'Chuỗi phân kỳ: thay số điều hòa H_' + n + ' bằng ln ' + n + ' (tỉ số dần về 1; H^(p) bằng hằng số) được g(' + n + ') = ' + ra(gLim).replace(/\blog\(/g, 'ln(') + ' giữ một dấu; nguyên hàm ' + ra(F).replace(/\blog\(/g, 'ln(') + ' dần tới ' + (gF.loai === '+inf' ? '+∞' : '−∞') + ', nên theo tiêu chuẩn tích phân và tiêu chuẩn so sánh giới hạn chuỗi phân kỳ.' }; }
    var N1 = Math.ceil(Math.max(a + 150, 200) / 4) * 4, N2 = N1 + 100, ak = soHangNguyen(f, n, a, N2 - a, tl), duoiNho = {}; if (!ak) return null;
    var tinhTai = function(N, J){ var P = 0n; for (var k = 0; k < N - a; k++) P += ak[k];
      var Hs = tl.p.map(function(p){ var h = 0n; for (var m = 1; m <= N; m++) h += MU / BigInt(m) ** BigInt(p); return h; }), g = vao(hamNoiTron(tl, n, N, Hs));
      if (duoiNho[N] === undefined) { var v = thu(function(){ return M('soCao').tichPhan(g, n, String(N), 'inf', 60, 8000); }); duoiNho[N] = v && v.s && v.chuSoTin >= 45 ? v : null; }
      if (!duoiNho[N]) return null; return emTong(g, n, a, N, J, function(){ return duoiNho[N]; }, P); };
    var J = 8, S1 = null, S2 = null; while (J >= 3) { S1 = tinhTai(N1, J); S2 = S1 == null ? null : tinhTai(N2, J); if (S1 != null && S2 != null) break; J -= 2; }
    if (S1 == null || S2 == null) return null;
    var tin = Math.min(chuSoKhopCD(S1, S2) - 2, 50); if (tin < 12) return null;
    var r = { s: lamTronCD(S2, tin), chuSoTin: tin }, cach = 'Cách tính: cộng đúng ' + (N2 - a) + ' số hạng đầu (số điều hòa cộng dồn chính xác), phần đuôi theo Euler–Maclaurin với số điều hòa nối trơn bằng khai triển tiệm cận (' + J + ' số hạng Bernoulli), kiểm bằng hai điểm cắt N = ' + N1 + ' và ' + N2 + '.';
    var id = nhanDangSo(r, null, cach); if (id) return id;
    return kqSo(tin > 25 ? lamTronCD(S2, 25) : r.s, 'Tổng chuỗi tính bằng số, tin được ' + Math.min(25, tin) + ' chữ số. ' + cach); }
  /* chuỗi có giai thừa: tiêu chuẩn tỉ số (|a_{k+1}/a_k| tại k = 60, 120, 240), hội tụ thì cộng trực tiếp đến khi số hạng < 10^-85 */
  function tongGiaiThua(f, n, a){ f = f.replace(/\bfact\(/g, 'factorial('); var o = {}, so = function(k){ o[n] = String(k); var v = thu(function(){ return M('soCao').tinh(f, o, 85); }); return typeof v === 'string' ? v : null; };
    var fSau = f.replace(new RegExp('\\b' + n + '\\b', 'g'), '(' + n + '+1)');
    var tiSo = [60, 120, 240].map(function(k){ var o2 = {}; o2[n] = String(a + k); var v = thu(function(){ return M('soCao').tinh('(' + fSau + ')/(' + f + ')', o2, 20); }); return typeof v === 'string' ? Math.abs(+v) : null; });
    if (tiSo.some(function(t){ return t == null || !isFinite(t); })) return null;
    if (tiSo.every(function(t){ return t > 1; })) { var dg = +so(a + 240) > 0; return { s: dg ? '∞' : '-∞', ghi: 'Chuỗi phân kỳ theo tiêu chuẩn tỉ số: |a(' + n + '+1)/a(' + n + ')| > 1 tại ' + n + ' = ' + (a + 60) + ', ' + (a + 120) + ', ' + (a + 240) + ', số hạng không dần về 0.' }; }
    if (!(tiSo[2] < 0.5 && tiSo[2] <= tiSo[1] && tiSo[1] <= tiSo[0])) return null;
    var S = 0n, nho = 0, nguong = 10n ** BigInt(TL - 85), k;
    for (k = a; k < a + 5000; k++) { var v = so(k); if (v == null) return null; var c = coDinh(v); if (c == null) return null; S += c; if ((c < 0n ? -c : c) < nguong) { if (++nho >= 5) break; } else nho = 0; }
    if (nho < 5) return null; var tin = 70, r = { s: lamTronCD(S, tin), chuSoTin: tin }, cach = 'Cách tính: tiêu chuẩn tỉ số cho thấy chuỗi hội tụ nhanh (|a(' + n + '+1)/a(' + n + ')| → 0); cộng trực tiếp ' + (k - a + 1) + ' số hạng với 85 chữ số, đến khi số hạng nhỏ hơn 10⁻⁸⁵.';
    var id = nhanDangSo(r, null, cach); if (id) return id; return kqSo(lamTronCD(S, 25), 'Tổng chuỗi tính bằng số (25 chữ số hiển thị). ' + cach); }
  function tongVoHan(f, n, a){ f = vao(f).replace(/(\b\w+|\((?:[^()]|\([^()]*\))*\))!(?!=)/g, 'factorial($1)'); if (/\b(fact|factorial)\(/.test(f) && !/\bsum\(/.test(f)) return tongGiaiThua(f, n, a); if (/\(-1\)\s*\^/.test(f) && !/\b(sin|cos|tan)\(/.test(f)) return tongDanDau(f, n, a); if (/\bsum\(/.test(f) && !/\b(sin|cos|tan)\(/.test(f)) return tongLongDuong(f, n, a);
    /* 15/12/2026: số hạng có sin, cos dao động (sin n) thì giới hạn không tồn tại, mô-đun giới hạn không trả lời: kiểm bằng số trên các đoạn n ≈ 10³, 10⁴, 10⁵, 10⁶ */
    if (/\b(sin|cos)\(/.test(f) && !/\bsum\(/.test(f)) { var mx = [], ok = true;
      [1000, 10000, 100000, 1000000].forEach(function(N0){ if (!ok) return; var m = 0; for (var j = 0; j < 40; j++) { var o = {}; o[n] = String(N0 + j); var v = thu(function(){ return M('soCao').tinh(vao(f), o, 20); });
          if (v == null) v = '0'; if (!isFinite(+v)) { ok = false; return; } m = Math.max(m, Math.abs(+v)); } mx.push(m); });
      if (ok && mx.length === 4 && mx[3] >= 0.1 && mx[3] >= 0.5 * mx[0]) return { s: 'Phân kỳ', ghi: 'Chuỗi phân kỳ: số hạng tổng quát không dần về 0 khi ' + n + ' → ∞ (trên mỗi đoạn 40 số hạng liên tiếp bắt đầu từ ' + n + ' = 10³, 10⁴, 10⁵, 10⁶, |số hạng| lớn nhất lần lượt ≈ ' + mx.map(function(v){ return v.toPrecision(3); }).join('; ') + '; kết luận từ tính số).' }; }
    if (/\b(sin|cos|tan)\(/.test(f) || /\(-1\)\s*\^/.test(f) || /\bsum\(/.test(f)) return null;
    var L = thu(function(){ return M('chuoi').gioiHan(f, n, 'inf', undefined, 4000); });
    if (L && !(L.loai === 'huuHan' && L.s === '0')) return { s: 'Phân kỳ', ghi: 'Chuỗi phân kỳ: số hạng tổng quát không dần về 0 khi ' + n + ' → ∞ (giới hạn ' + (L.loai === 'huuHan' ? ra(L.s) : L.loai === '+inf' ? '+∞' : L.loai === '-inf' ? '−∞' : 'không tồn tại') + ').' };
    var L1 = thu(function(){ return M('chuoi').gioiHan(n + '*(' + f + ')', n, 'inf', undefined, 4000); });
    if (L1 && (L1.loai === '+inf' || L1.loai === '-inf' || (L1.loai === 'huuHan' && L1.s !== '0'))) {
      var c = L1.loai === 'huuHan' ? ra(L1.s) : (L1.loai === '+inf' ? '+∞' : '−∞'), duong = L1.loai === '+inf' || (L1.loai === 'huuHan' && +thu(function(){ return M('soCao').tinh(L1.s, {}, 20); }) > 0);
      return { s: duong ? '∞' : '-∞', ghi: 'Chuỗi phân kỳ: ' + n + '·f(' + n + ') → ' + c + ' khi ' + n + ' → ∞, tức số hạng không nhỏ hơn bậc 1/' + n + '; so sánh với chuỗi điều hòa Σ 1/' + n + ' (phân kỳ) cho tổng ' + (duong ? '+∞' : '−∞') + '.' }; }
    if (!L) return null;
    // phần đuôi ∫_N^∞ f: ưu tiên nguyên hàm đúng (kiểm F' = f bằng số), không có thì tích phân số
    var F = nguyenHam(ra(f), n), Linf = null;
    if (F) { var okF = [3.7, 11.3].every(function(z){ var o1 = {}; o1[n] = String(z); var d1 = daoHam1(vao(F), n, String(z)), f1 = thu(function(){ return M('soCao').tinh(f, o1, 30); });
        return d1 != null && f1 != null && Math.abs(+d1 - +f1) <= 1e-25 * Math.max(1e-300, Math.abs(+f1)); }); if (!okF) F = null; }
    if (F) { var gF = thu(function(){ return M('chuoi').gioiHan(vao(F), n, 'inf', undefined, 4000); });
      if (gF && (gF.loai === '+inf' || gF.loai === '-inf')) { var mau = [1e3, 1e4, 1e6].map(function(z){ var o1 = {}; o1[n] = String(z); return +thu(function(){ return M('soCao').tinh(f, o1, 20); }); });
        if (mau.every(function(v){ return v > 0; }) || mau.every(function(v){ return v < 0; })) { var duongF = mau[0] > 0;
          return { s: duongF ? '∞' : '-∞', ghi: 'Chuỗi phân kỳ theo tiêu chuẩn tích phân: nguyên hàm F(' + n + ') = ' + ra(F).replace(/\blog\(/g, 'ln(') + ' dần tới ' + (gF.loai === '+inf' ? '+∞' : '−∞') + ' khi ' + n + ' → ∞, nên ∫ f phân kỳ; số hạng giữ một dấu (kiểm bằng số tại ' + n + ' = 10³, 10⁴, 10⁶) và dần về 0.' }; } }
      if (gF && gF.loai === 'huuHan') Linf = gF.s; }
    var duoi = function(N){ if (Linf != null) { var o1 = {}; o1[n] = String(N); var v = thu(function(){ return M('soCao').tinh('(' + Linf + ')-(' + vao(F) + ')', o1, 60); }); return v == null ? null : { s: v }; }
      if (duoiCache[N] !== undefined) return duoiCache[N]; var I = thu(function(){ return M('soCao').tichPhan(f, n, String(N), 'inf', 60, 5000); }); return (duoiCache[N] = I && I.s && I.chuSoTin >= 45 ? I : null); }, duoiCache = {};
    // đạo hàm lẻ tại N: số chính xác cao (sai phân + ngoại suy, tự kiểm); thiếu bậc cao thì bớt số hạng Bernoulli
    var dhSo = 8, N1 = Math.ceil(Math.max(a + 150, 200) / 4) * 4, S1 = null, S2 = null;
    if (!duoi(N1) || !duoi(N1 + 100)) return null;
    while (dhSo >= 3) { S1 = emTong(f, n, a, N1, dhSo, duoi); S2 = S1 == null ? null : emTong(f, n, a, N1 + 100, dhSo, duoi); if (S1 != null && S2 != null) break; dhSo -= 2; }
    if (S1 == null || S2 == null) return null; var N2 = N1 + 100, dh = { length: dhSo };
    var tin = Math.min(chuSoKhopCD(S1, S2) - 2, 50); if (tin < 12) return null;
    var r = { s: lamTronCD(S2, tin), chuSoTin: tin }, cach = 'Cách tính: công thức Euler–Maclaurin (tổng ' + (N2 - a) + ' số hạng đầu, tích phân phần đuôi, ' + dh.length + ' số hạng hiệu chỉnh Bernoulli), kiểm bằng hai điểm cắt N = ' + N1 + ' và ' + N2 + '.';
    var id = nhanDangSo(r, null, cach); if (id) return id;
    return kqSo(tin > 25 ? lamTronCD(S2, 25) : r.s, 'Tổng chuỗi tính bằng số, tin được ' + Math.min(25, tin) + ' chữ số. ' + cach); }
  boc('sum', function(f, k, a, b){ k = (k || 'k').trim(); if (!VC.test(String(b).trim()) || String(b).trim()[0] === '-') return null;
    var A = nguyen(a); if (A == null || A < -1000000n || A > 1000000n) return null; return tongVoHan(f, k, Number(A)); });
  H.tong = H.sum;

  /* ---- nhandang(bt): nhận dạng dạng đóng của một số (π, ln 2, ζ(3), hằng số Catalan G, e, γ, căn bậc hai, nghiệm bậc hai...) ---- */
  H.nhandang = function(t){ t = String(t).trim(); var r;
    // 11/12/2026: nhandang(tp(f,a,b)) / nhandang(integrate(f,x,a,b)): tính tích phân 62 chữ số (tanh-sinh); không đủ thì dùng kết quả tp
    var mt = /^\s*(tp|integrate)\s*\(([\s\S]*)\)\s*$/.exec(t);
    if (mt) { var as = B.split(mt[2]), tf, tx, ta, tb;
      if (mt[1] === 'integrate') { if (as.length !== 4) throw new Error('Cú pháp: nhandang(integrate(f, x, a, b)) hoặc nhandang(tp(f, a, b)).'); tf = as[0]; tx = as[1].trim(); ta = as[2]; tb = as[3]; }
      else { if (as.length < 3) throw new Error('Cú pháp: nhandang(tp(f, a, b)).'); tf = as[0]; ta = as[1]; tb = as[2]; tx = (as[3] || 'x').trim(); }
      var tl = thu(function(){ return M('soCao').tichPhan(vao(tf), tx, can(ta), can(tb), 62, 8000); });
      if (tl && tl.s && tl.chuSoTin >= 40) r = { s: tl.s, chuSoTin: tl.chuSoTin };
      else { var o2 = H.tp(tf, ta, tb, tx); if (o2 && o2.s && !/\d\.\d/.test(o2.s)) return o2;
        throw new Error('Tích phân này chỉ tính được ' + (tl && tl.chuSoTin ? tl.chuSoTin : 'dưới 40') + ' chữ số tin được, chưa đủ 40 chữ số để nhận dạng.'); }
      var o3 = nhanDangSo(r, catSo(r.s, 25)); if (o3) return o3;
      throw new Error('Không tìm được dạng đơn giản theo π, ln 2, ln 3, ζ(3), G, e, γ, ϖ, căn bậc hai (hệ số nhỏ). Giá trị tích phân: ' + catSo(r.s, 40)); }
    if (/^[+-]?\d*\.\d+(e[+-]?\d+)?$/i.test(t)) { var cs = t.replace(/^[+-]?0*\.?0*|e.*$/ig, '').replace('.', '').length; r = { s: t, chuSoTin: cs }; }
    else { var v = soThuc(vao(t), 62); if (!v) throw new Error('nhandang cần một biểu thức số tính được, ví dụ nhandang(0.2721982612879502663125861) hoặc nhandang(tp(...)).'); r = { s: v, chuSoTin: 60 }; }
    if (r.chuSoTin < 40) throw new Error('Cần ít nhất 40 chữ số tin được để nhận dạng (số đã cho có ' + r.chuSoTin + ').');
    var o = nhanDangSo(r, catSo(r.s, 25)); if (o) return o;
    throw new Error('Không tìm được dạng đơn giản theo π, ln 2, ln 3, ζ(3), G, e, γ, ϖ, căn bậc hai (hệ số nhỏ).'); };
  H.identify = H.nhandang;

  /* ---- số học ---- */
  function inPT(F){ return { s: F.map(function(p){ return p[1] > 1 ? p[0] + '^' + p[1] : '' + p[0]; }).join('·'),
    tex: F.map(function(p){ return p[1] > 1 ? p[0] + '^{' + p[1] + '}' : '' + p[0]; }).join('\\cdot ') }; }
  H.ptnt = function(n){ var v = nguyen(n); if (v == null) throw new Error('ptnt cần một số nguyên, ví dụ ptnt(2^64+1).');
    if (v > -2n && v < 2n) return { s: String(v), ghi: String(v) + ' không có thừa số nguyên tố (phân tích chỉ áp dụng cho |n| ≥ 2).' };
    if (v < 0n) { var am = H.ptnt(String(-v)); return { s: '-1·' + am.s, tex: am.tex ? '-1\\cdot ' + am.tex : undefined, ghi: 'Số âm: tách dấu, −' + String(-v) + ' = (−1)·' + am.s + '.' }; } // 15/12/2026: trước đây ptnt(−12) trả nguyên −12
    var F = M('soHoc').phanTich(v, 20000); if (F) return inPT(F);
    // quá hạn: phân tích một phần (thừa số nguyên tố đã tách + hợp số còn lại, kiểm hợp số bằng Miller–Rabin/BPSW)
    var P = M('soHoc').phanTichMotPhan(v, 4000); if (!P || !P.conLai.length) throw new Error('Chưa phân tích xong số này trong thời gian cho phép (thừa số nguyên tố nhỏ nhất quá lớn).');
    // Đợt 1 (13/12/2026, H6 S05, S08, S09): phân tích dở KHÔNG in như một kết quả (dễ bị hiểu là đáp số); báo lỗi kèm phần đã tách được.
    throw new Error('Chưa phân tích xong trong khoảng 24 giây.' + (P.F.length ? ' Đã tách được thừa số nguyên tố: ' + inPT(P.F).s + '.' : '') + ' Còn lại ' +
      P.conLai.map(function(c){ return 'C' + c.toString().length + ' = ' + c.toString(); }).join('; ') + ': đã kiểm là hợp số nhưng chưa tìm được thừa số (các thừa số có thể đều rất lớn).');
  };
  H.ifactor = H.ptnt;
  H.nt = function(n){ var v = nguyen(n); if (v == null) throw new Error('nt cần một số nguyên.');
    // 15/12/2026 (báo cáo kiểm thử): n ≤ 1 không là số nguyên tố, cũng không là hợp số (trước đây nt(1), nt(0), nt(−7) báo "Hợp số")
    if (v < 2n) return { s: 'Không phải số nguyên tố, cũng không phải hợp số', ghi: 'Số nguyên tố và hợp số chỉ định nghĩa cho số nguyên n ≥ 2' + (v < 0n ? ' (với số âm, ' + String(-v) + ' ' + (M('soHoc').laNguyenTo(-v) ? 'là số nguyên tố nên ' + String(v) + ' là phần tử nguyên tố của vành ℤ' : -v >= 2n ? 'là hợp số' : 'là đơn vị') + ')' : v === 1n ? ' (1 là đơn vị)' : '') + '.' };
    return { s: M('soHoc').laNguyenTo(v) ? 'Số nguyên tố' : 'Hợp số' }; };
  H.isprime = H.nt;
  function hamSoHoc(ten, goi){ H[ten] = function(n){ var v = nguyen(n); if (v == null || v < 1n) throw new Error(ten + ' cần một số nguyên dương.');
    var r = M('soHoc')[goi](v); if (r == null) throw new Error('Chưa phân tích xong số này trong thời gian cho phép.'); return { s: String(r), tex: String(r), d: null }; }; }
  hamSoHoc('souoc', 'soUoc'); hamSoHoc('tonguoc', 'tongUoc'); hamSoHoc('phi', 'phi'); H.euler = H.phi; H.ndiv = H.souoc; H.sigma = H.tonguoc;
  boc('ucln', function(){ var a = [].map.call(arguments, nguyen); if (a.some(function(v){ return v == null; })) return null; return { s: String(M('soHoc').ucln(a)) }; });
  boc('bcnn', function(){ var a = [].map.call(arguments, nguyen); if (a.some(function(v){ return v == null; })) return null; return { s: String(M('soHoc').bcnn(a)) }; });

  /* ---- nghiệm gần đúng: Newton/chia đôi ở độ chính xác cao, chỉ nhận khi hai mức chính xác khớp ---- */
  boc('nsolve', function(f, x, x0){ x = (x || 'x').trim(); if (/=/.test(f)) { var p = f.split('='); f = '(' + p[0] + ')-(' + p[1] + ')'; }
    var v = thu(function(){ return M('soCao').nghiem(vao(f), x, vao(x0 == null ? '1' : x0), null, null, 25, 8000); });
    return v ? { s: x + ' ≈ ' + v, d: x + ' ≈ ' + v } : null; });

  /* ---- tích phân xác định: hàm hữu tỉ ra dạng đúng; không có dạng đúng thì tanh-sinh chính xác cao ---- */
  var tpCu = boc('tp', function(f, a, b, x){ x = (x || 'x').trim(); var s = thu(function(){ return M('daThuc').tichPhanXacDinh(vao(f), x, can(a), can(b), 6000); });
    return s != null ? kq(s) : null; });
  var tpGiua = H.tp;
  /* Cận vô cực: hàm dưới dấu tích phân không dần về 0 thì tích phân phân kỳ (định lý: f → L ≠ 0 hoặc ±∞ thì ∫ phân kỳ) */
  function phanKy(f, x, a, b){ var ds = [], kq = []; // 15/12/2026: xét cả hai cận rồi mới kết luận (∫ x từ −∞ đến +∞ là (−∞) + (+∞), không phải +∞)
    if (VC.test(String(b).trim()) && String(b).trim()[0] !== '-') ds.push(['inf', 1]);
    if (VC.test(String(a).trim()) && String(a).trim()[0] === '-') ds.push(['-inf', 1]);
    for (var i = 0; i < ds.length; i++) { var g = thu(function(){ return M('chuoi').gioiHan(vao(f), x, ds[i][0], undefined, 3000); });
      if (!g) g = { loai: 'khongRo' };
      var huong = ds[i][0] === 'inf' ? '+∞' : '−∞', dau = 0, L = g.s;
      if (g.loai === '+inf') dau = 1; else if (g.loai === '-inf') dau = -1;
      else if (g.loai === 'huuHan') { var v = +thu(function(){ return M('soCao').tinh(g.s, {}, 20); }); if (isFinite(v) && v !== 0) dau = v > 0 ? 1 : -1;
        else if (v === 0) { // f → 0: so sánh với 1/x — lim x·f(x) = L ≠ 0 hoặc ±∞ thì f cùng bậc hoặc lớn hơn 1/x, tích phân phân kỳ như ∫dx/x
          var h = thu(function(){ return M('chuoi').gioiHan('(' + x + ')*(' + vao(f) + ')', x, ds[i][0], undefined, 3000); }); if (!h) continue;
          var dh = h.loai === '+inf' ? 1 : h.loai === '-inf' ? -1 : 0;
          if (h.loai === 'huuHan') { var w = +thu(function(){ return M('soCao').tinh(h.s, {}, 20); }); if (isFinite(w) && w !== 0) dh = w > 0 ? 1 : -1; }
          if (!dh) continue; dau = ds[i][0] === 'inf' ? dh : -dh;
          kq.push({ dau: dau, huong: huong, s: dau > 0 ? '∞' : '-∞', tex: dau > 0 ? '+\\infty' : '-\\infty', ghi: 'Tích phân phân kỳ: khi ' + x + ' → ' + huong + ', ' + x + '·f(' + x + ') dần tới ' + (h.loai === 'huuHan' ? ra(h.s) + ' ≠ 0' : (dh > 0 ? '+∞' : '−∞')) + ', nên hàm dưới dấu tích phân không nhỏ hơn bậc của 1/' + x + ' (so sánh với ∫ d' + x + '/' + x + ' phân kỳ).' }); continue; }
        else continue; }
      else if (/\b(sin|cos)\(/.test(f)) { // không có giới hạn, có sin/cos: kiểm hàm tuần hoàn
        var pd = thu(function(){ return M('daoDong').phanKy(vao(f), x, '0', 3000); });
        if (pd && pd.phanKy) return pd.s ? { s: pd.s, tex: pd.s === '∞' ? '+\\infty' : '-\\infty', ghi: 'Tích phân phân kỳ: ' + pd.ly + '.' } : { s: 'Không tồn tại', ghi: 'Tích phân phân kỳ: ' + pd.ly + '.' };
        continue; }
      else continue;
      var ghi = 'Tích phân phân kỳ: khi ' + x + ' → ' + huong + ', hàm dưới dấu tích phân dần tới ' + (g.loai === 'huuHan' ? ra(L) + ' ≠ 0' : (dau > 0 ? '+∞' : '−∞')) + '.';
      kq.push({ dau: dau, huong: huong, s: dau > 0 ? '∞' : '-∞', tex: dau > 0 ? '+\\infty' : '-\\infty', ghi: ghi }); }
    if (!kq.length) return null;
    if (kq.length === 2 && kq[0].dau !== kq[1].dau) return { s: 'Phân kỳ', ghi: 'Tích phân phân kỳ: phần gần +∞ góp ' + (kq[0].huong === '+∞' ? kq[0] : kq[1]).s.replace('-∞', '−∞').replace(/^∞$/, '+∞') + ', phần gần −∞ góp ' + (kq[0].huong === '−∞' ? kq[0] : kq[1]).s.replace('-∞', '−∞').replace(/^∞$/, '+∞') + '; tổng có dạng (+∞) + (−∞) vô định nên tích phân không hội tụ (giá trị chính Cauchy, nếu có, không phải là tích phân). ' + kq.map(function(q){ return q.ghi.replace(/^Tích phân phân kỳ: /, ''); }).join(' ') };
    return { s: kq[0].s, tex: kq[0].tex, ghi: kq[0].ghi }; }
  /* Cận vô cực, có nguyên hàm sơ cấp: ∫_a^∞ f = lim_{t→∞} F(t) − F(a) (định nghĩa tích phân suy rộng, Newton–Leibniz).
     Hai giới hạn do mô-đun chuỗi tính đúng; nhận khi khớp tích phân số ≥ 15 chữ số (bắt trường hợp f có điểm gián đoạn trong khoảng). */
  function nguyenHam0(f, x){ var F = thu(function(){ return B.N('integrate(' + f + ',' + x + ')').toString(); }); if (!F) return null; return /integrate|erf|Si\(|Ci\(|Ei\(|Li\(|gamma|≈/i.test(F) ? null : F; }
  // thêm đổi biến u = ln x khi f = g(ln x)/x (∫ dx/(x ln²x) = −1/ln x mà bộ tích phân cũ không tự làm)
  function nguyenHam(f, x){ var F = nguyenHam0(f, x); if (F || !/\blog\(/.test(f)) return F;
    var h = thu(function(){ return B.N('simplify((' + f + ')*' + x + ')').toString(); }); if (!h) return null;
    var lnx = new RegExp('\\blog\\(\\s*' + x + '\\s*\\)', 'g'), g = h.replace(lnx, 'uln'); if (new RegExp('\\b' + x + '\\b').test(g)) return null;
    var Gu = nguyenHam(g, 'uln'); return Gu ? Gu.replace(/\buln\b/g, 'log(' + x + ')') : null; }
  function ghDung(F, x, d, phia){ var g = thu(function(){ return M('chuoi').gioiHan(vao(F), x, d, phia, 3000); });
    return g && g.loai === 'huuHan' && g.s != null && !/\d\.\d/.test(g.s) ? g : null; }
  function tpNguyenHam(f, x, a, b){ var F = nguyenHam(f, x); if (!F) return null; a = String(a).trim(); b = String(b).trim();
    var ga = VC.test(a) ? ghDung(F, x, can(a)) : ghDung(F, x, vao(a), '+');
    var gb = VC.test(b) ? ghDung(F, x, can(b)) : ghDung(F, x, vao(b), '-');
    // nguyên hàm dần ra vô cực tại đầu mút vô cực (đầu kia hữu hạn): tích phân phân kỳ, ví dụ ∫ 1/(x ln x) = ln(ln x)
    var vcDau = !ga && gb && VC.test(a) ? a : (!gb && ga && VC.test(b) ? b : null);
    if (vcDau) { var gv = thu(function(){ return M('chuoi').gioiHan(vao(F), x, can(vcDau), undefined, 3000); });
      if (gv && (gv.loai === '+inf' || gv.loai === '-inf')) { var dau = (gv.loai === '+inf') === (vcDau === b) ? 1 : -1;
        return { s: dau > 0 ? '∞' : '-∞', tex: dau > 0 ? '+\\infty' : '-\\infty', ghi: 'Tích phân phân kỳ: nguyên hàm F(' + x + ') = ' + F.replace(/\blog\(/g, 'ln(') + ' dần tới ' + (gv.loai === '+inf' ? '+∞' : '−∞') + ' khi ' + x + ' → ' + (vcDau[0] === '-' ? '−∞' : '+∞') + '.' }; } }
    if (!ga || !gb) return null;
    var hs = thu(function(){ return B.N('simplify((' + ra(gb.s) + ')-(' + ra(ga.s) + '))').toString(); }); if (!hs) return null; var o = kq(vao(hs));
    var v = soThuc(vao(o.s), 25), r = thu(function(){ return M('soCao').tichPhan(vao(f), x, can(a), can(b), 25, 4000); });
    var kiem = 'Kiểm lại bằng tích phân số: khớp.';
    if (!v || !r || !r.s || !(r.chuSoTin >= 15)) {
      // tích phân số không đủ chính xác (đuôi giảm rất chậm): kiểm F' = f tại 4 điểm (30 chữ số) và f hữu hạn tại 40 điểm của đoạn (cận vô cực: rải theo thang log đến 10^12)
      if (!v) return null; var A0 = VC.test(a) ? null : +soThuc(vao(a), 20), B0 = VC.test(b) ? null : +soThuc(vao(b), 20); if (A0 == null || isNaN(A0) || !(VC.test(b) && b[0] !== '-')) return null;
      var diem = []; for (var i = 1; i <= 40; i++) diem.push(A0 + Math.pow(10, 12 * i / 40) - 1 + 1e-3);
      var huuHan = diem.every(function(z){ var o1 = {}; o1[x] = String(z); var fz = thu(function(){ return M('soCao').tinh(vao(f), o1, 20); }); return fz != null && isFinite(+fz); });
      var dung = [0.5, 3.7, 41.3, 1234.5].every(function(dz){ var z = String(A0 + dz), o1 = {}; o1[x] = z; var d1 = daoHam1(vao(F), x, z), f1 = thu(function(){ return M('soCao').tinh(vao(f), o1, 30); });
        return d1 != null && f1 != null && Math.abs(+d1 - +f1) <= 1e-25 * Math.max(1e-300, Math.abs(+f1)); });
      if (!huuHan || !dung) return null; kiem = 'Tích phân số không đủ chính xác vì phần đuôi giảm rất chậm; đã kiểm F′ = f tại 4 điểm (30 chữ số) và f hữu hạn tại 40 điểm trên [' + a + '; 10¹²], nên kết quả dựa trên nguyên hàm đúng.'; }
    else { var e = Math.abs(+v - +r.s), m = Math.max(1, Math.abs(+v)); if (!(e <= 1e-13 * m)) return null; }
    o.ghi = 'Tính đúng: nguyên hàm F(' + x + ') = ' + F.replace(/\blog\(/g, 'ln(') + ', tích phân = ' + (VC.test(b) ? 'lim F khi ' + x + ' → ' + (b[0] === '-' ? '−∞' : '+∞') : 'F(' + b + ')') + ' − ' + (VC.test(a) ? 'lim F khi ' + x + ' → ' + (a[0] === '-' ? '−∞' : '+∞') : 'F(' + a + ')') + '. ' + kiem;
    o.nguyenHam = F; return o; }
  /* Lấy mẫu hàm trên (A; B) bằng mathjs (số thực double): điểm hàm không xác định, và đỉnh nhọn của |f| so với trung vị */
  function mauHam(f, x, A, Bb){ var g; try { var cg = B.math.compile(f); g = function(z){ var s = {}; s[x] = z; var v = cg.evaluate(s); return typeof v === 'number' ? v : (v && typeof v.re === 'number' && Math.abs(v.im) < 1e-12 ? v.re : NaN); }; } catch (e) { return null; }
    var n = 4000, h = (Bb - A) / n, ung = [], gt = [], k;
    for (k = 1; k < n; k++) { var z = A + h * k, v; try { v = g(z); } catch (e) { v = NaN; } gt.push(isFinite(v) ? Math.abs(v) : NaN); if (!isFinite(v) && ung.length < 8) ung.push(z); }
    var sx = gt.filter(isFinite).sort(function(p, q){ return p - q; }), tv = sx.length ? sx[sx.length >> 1] : 0, mx = sx.length ? sx[sx.length - 1] : 0;
    for (k = 1; k < gt.length - 1 && ung.length < 8; k++) if (gt[k] > 20 * tv && gt[k] > 1e-9 * mx && gt[k] > 1e-300 && !(gt[k - 1] > gt[k]) && !(gt[k + 1] > gt[k])) ung.push(A + h * (k + 1));
    return { g: g, h: h, ung: ung }; }
  function boQuanh(g, c0, h){ var lo = c0 - h, hi = c0 + h, f = function(t){ var v; try { v = Math.abs(g(t)); } catch (e) { v = NaN; } return isFinite(v) ? v : Infinity; };
    for (var i = 0; i < 80; i++) { var m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (f(m1) < f(m2)) lo = m1; else hi = m2; } return (lo + hi) / 2; }
  function viTriDung(g, c0, h, A, Bb){ var c = null;
    [[1, ''], [Math.PI, '*pi']].forEach(function(cs){ for (var q = 1; q <= 60 && c == null; q++) { var p = Math.round(c0 / cs[0] * q); for (var d = -2; d <= 2; d++) { var t = (p + d) / q * cs[0]; if (t <= A || t >= Bb || Math.abs(t - c0) > 2 * h || (cs[1] && p + d === 0)) continue; var vt; try { vt = g(t); } catch (e) { vt = NaN; } if (!isFinite(vt) || Math.abs(vt) > 1e13) { var tu = p + d, ts = cs[1] ? (tu === 1 ? 'pi' : tu === -1 ? '-pi' : tu + '*pi') : String(tu); c = q > 1 ? ts + '/' + q : ts; break; } } } });
    if (c == null) { var cm = boQuanh(g, c0, 2 * h), fr = phanSoGan(cm, 1e6); if (fr) { var t = fr[0] / fr[1], vt; try { vt = g(t); } catch (e) { vt = NaN; } if (t > A && t < Bb && (!isFinite(vt) || Math.abs(vt) > 1e13)) c = fr[1] > 1 ? fr[0] + '/' + fr[1] : String(fr[0]); } }
    return c; }
  function phanSoGan(v, qMax){ var h0 = 0, h1 = 1, k0 = 1, k1 = 0, b = v; for (var i = 0; i < 40; i++) { var a = Math.floor(b), h2 = a * h1 + h0, k2 = a * k1 + k0; if (k2 > qMax) break; h0 = h1; h1 = h2; k0 = k1; k1 = k2; if (Math.abs(v - h1 / k1) < 1e-15 * Math.max(1, Math.abs(v))) return [h1, k1]; var r = b - a; if (r < 1e-15) break; b = 1 / r; } return null; }
  function ketLuanKyDi(dau, x, c, a, b, tinhSo){ if (dau[0] === 0 && dau[1] === 0) return null; if (dau.indexOf(null) >= 0) return null;
    var ds = dau.filter(function(s){ return s; }), cung = ds.every(function(s){ return s === ds[0]; }), xc = c[0] === '-' ? x + ' + ' + c.slice(1) : x + ' − ' + c;
    var ly = 'hàm dưới dấu tích phân không bị chặn tại ' + x + ' = ' + c + ' nằm trong đoạn [' + a + '; ' + b + '], và (' + xc + ')·f(' + x + ') không dần về 0 khi ' + x + ' → ' + c + ' (f không nhỏ hơn bậc 1/|' + xc + '|), nên tích phân suy rộng tại ' + x + ' = ' + c + ' phân kỳ' + (tinhSo ? ' (điểm ' + x + ' ≈ ' + c + ' và bậc kỳ dị xác định bằng tính số chính xác cao, chưa chứng minh)' : '');
    if (cung) return { s: ds[0] > 0 ? '∞' : '-∞', tex: ds[0] > 0 ? '+\\infty' : '-\\infty', ghi: 'Tích phân phân kỳ: ' + ly + '.', kyDi: c };
    return { s: 'Phân kỳ', ghi: 'Tích phân phân kỳ: ' + ly + ' (hai phía dần tới hai vô cực trái dấu; không cộng triệt tiêu được, giá trị chính Cauchy nếu có không phải là tích phân).', kyDi: c }; }
  /* Cận hữu hạn, hàm không bị chặn tại điểm c bên trong (a; b) (10/12/2026): tích phân suy rộng loại 2.
     c đúng (hữu tỉ, bội hữu tỉ của π): xét lim (x−c)·f(x) khi x → c± bằng mô-đun chuỗi (giới hạn đúng).
     c không viết được dạng đúng (√2, nghiệm của sin x = cos x²…): tìm c bằng Newton 40 chữ số trên 1/f, rồi so |h·f(c ± h)| ở h = 1e−10 và 1e−20
     (không giảm thì f không nhỏ hơn bậc 1/|x − c|); ghi rõ là kết luận từ tính số. Không chắc thì trả null. */
  function kyDiTrong(f, x, a, b){ var A = +soThuc(vao(a), 20), Bb = +soThuc(vao(b), 20); if (!isFinite(A) || !isFinite(Bb) || !(Bb > A)) return null;
    var m = mauHam(f, x, A, Bb); if (!m) return null;
    var dauMut = [[a, A, '+'], [b, Bb, '-']];
    for (var dm = 0; dm < 2; dm++) { var cm = dauMut[dm], zz = cm[1] + (cm[2] === '+' ? 1 : -1) * 1e-9 * (Bb - A), gz; try { gz = m.g(zz); } catch (e) { gz = NaN; }
      if (!(Math.abs(gz) > 1e6)) continue;
      var Lm = thu(function(){ return M('chuoi').gioiHan(vao(f), x, vao(cm[0]), cm[2], 3000); }); if (!Lm || (Lm.loai !== '+inf' && Lm.loai !== '-inf')) continue;
      var Lx = thu(function(){ return M('chuoi').gioiHan('(' + x + '-(' + vao(cm[0]) + '))*(' + vao(f) + ')', x, vao(cm[0]), cm[2], 3000); }); if (!Lx) continue;
      if (Lx.loai === 'huuHan') { var wx = +thu(function(){ return M('soCao').tinh(Lx.s, {}, 20); }); if (!isFinite(wx) || wx === 0) continue; }
      var dv = Lm.loai === '+inf' ? 1 : -1, xm = cm[0][0] === '-' ? x + ' + ' + cm[0].slice(1) : x + ' − ' + cm[0];
      return { s: dv > 0 ? '∞' : '-∞', tex: dv > 0 ? '+\\infty' : '-\\infty', ghi: 'Tích phân phân kỳ: hàm dưới dấu tích phân không bị chặn tại đầu mút ' + x + ' = ' + cm[0] + ', và (' + xm + ')·f(' + x + ') không dần về 0 khi ' + x + ' → ' + cm[0] + (cm[2] === '+' ? '⁺' : '⁻') + ' (f không nhỏ hơn bậc 1/|' + xm + '|), nên tích phân suy rộng phân kỳ.', kyDi: cm[0] }; }
    if (!m.ung.length) return null;
    for (var u = 0; u < m.ung.length; u++) { var c0 = m.ung[u], c = viTriDung(m.g, c0, m.h, A, Bb), dau = [], i, kq0;
      if (c != null) {
        for (i = 0; i < 2 && dau.length === i; i++) { var phia = i ? '-' : '+';
          var L = thu(function(){ return M('chuoi').gioiHan('(' + x + '-(' + c + '))*(' + vao(f) + ')', x, c, phia, 3000); }); if (!L) break;
          if (L.loai === 'huuHan') { var w = +thu(function(){ return M('soCao').tinh(L.s, {}, 20); }); if (!isFinite(w)) break; if (w === 0) { dau.push(0); continue; } }
          var Lf = thu(function(){ return M('chuoi').gioiHan(vao(f), x, c, phia, 3000); }); if (!Lf) break;
          dau.push(Lf.loai === '+inf' ? 1 : Lf.loai === '-inf' ? -1 : null); }
        if (dau.length === 2) { kq0 = ketLuanKyDi(dau, x, c, a, b, false); if (kq0) return kq0; continue; } }
      var cs = thu(function(){ return M('soCao').nghiem('1/(' + vao(f) + ')', x, String(boQuanh(m.g, c0, 2 * m.h)), null, null, 40, 3000); });
      if (typeof cs !== 'string' || !/\d/.test(cs)) continue; var cv = +cs; if (!(cv > A && cv < Bb)) continue;
      dau = [];
      for (i = 0; i < 2; i++) { var sg = i ? '-' : '+', vv = [];
        for (var e = 0; e < 2; e++) { var hh = e ? '1e-20' : '1e-10', bien = {}; bien[x] = '(' + cs + ')' + sg + hh; var t = thu(function(){ return M('soCao').tinh(vao(f), bien, 50, 2000); }); if (typeof t !== 'string' || !/\d/.test(t)) break; vv.push(t); }
        if (vv.length < 2) { dau.push(null); break; }
        var l1 = log10Chuoi(vv[0]) - 10, l2 = log10Chuoi(vv[1]) - 20, d1 = vv[0][0] === '-' ? -1 : 1, d2 = vv[1][0] === '-' ? -1 : 1;
        if (!isFinite(l1) || !isFinite(l2)) { dau.push(null); break; }
        dau.push(l2 > l1 - 0.5 && l1 > -6 && d1 === d2 ? d1 : (l2 < l1 - 3 ? 0 : null)); }
      if (dau.length === 2) { kq0 = ketLuanKyDi(dau, x, catSo(cs, 20), a, b, true); if (kq0) return kq0; } }
    return null; }
  /* Đỉnh nhọn hẹp (không phải điểm kỳ dị): dùng làm điểm chia cho tích phân số chính xác cao */
  function diemChia(f, x, a, b){ var A = +soThuc(vao(a), 20), Bb = +soThuc(vao(b), 20); if (!isFinite(A) || !isFinite(Bb) || !(Bb > A)) return [];
    var m = mauHam(f, x, A, Bb); if (!m) return []; var ds = [];
    m.ung.forEach(function(c0){ var c = boQuanh(m.g, c0, 2 * m.h), fr = phanSoGan(c, 1000), t = String(c);
      if (fr && Math.abs(c - fr[0] / fr[1]) < 1e-9 * Math.max(1, Math.abs(c))) { c = fr[0] / fr[1]; t = fr[1] > 1 ? fr[0] + '/' + fr[1] : String(fr[0]); }
      if (c > A && c < Bb && ds.every(function(q){ return Math.abs(q[0] - c) > m.h; })) ds.push([c, t]); });
    return ds.sort(function(p, q){ return p[0] - q[0]; }); }
  /* Kiểm chéo kết quả số double của lõi cũ bằng Gauss–Kronrod 7–15 thích nghi (độc lập); trả số chữ số hai cách khớp */
  var GK = { x: [0.991455371120812639206854697526329, 0.949107912342758524526189684047851, 0.864864423359769072789712788640926, 0.741531185599394439863864773280788, 0.586087235467691130294144845693013, 0.405845151377397166906606412076961, 0.207784955007898467600689403773245, 0],
    wk: [0.022935322010529224963732008058970, 0.063092092629978553290700663189204, 0.104790010322250183839876322541518, 0.140653259715525918745189590510238, 0.169004726639267902826583426598550, 0.190350578064785409913256402421014, 0.204432940075298892414161999234649, 0.209482141084727828012999174891714],
    wg: [0, 0.129484966168869693270611432679082, 0, 0.279705391489276667901467771423780, 0, 0.381830050505118944950369775488975, 0, 0.417959183673469387755102040816327] };
  function gk(g, a, b){ var c = (a + b) / 2, r = (b - a) / 2, sk = 0, sg = 0; for (var i = 0; i < 8; i++) { var t = GK.x[i] * r, v = i === 7 ? g(c) : g(c - t) + g(c + t); sk += GK.wk[i] * v; sg += GK.wg[i] * v; } return [sk * r, Math.abs((sk - sg) * r)]; }
  function tichPhanGK(f, x, A, Bb, chia){ var m; try { var cg = B.math.compile(f); m = function(z){ var s = {}; s[x] = z; var v = cg.evaluate(s); return typeof v === 'number' ? v : NaN; }; } catch (e) { return null; }
    var ds = [A].concat(chia || []).concat([Bb]), hang = [], tong = 0, loi = 0, dem = 0;
    for (var i = 0; i + 1 < ds.length; i++) { var q = gk(m, ds[i], ds[i + 1]); hang.push([ds[i], ds[i + 1], q[0], q[1]]); }
    while (dem++ < 4000) { var j = 0; for (var k = 1; k < hang.length; k++) if (hang[k][3] > hang[j][3]) j = k;
      tong = 0; loi = 0; hang.forEach(function(p){ tong += p[2]; loi += p[3]; }); if (!isFinite(tong)) return null;
      if (loi <= 1e-13 * Math.max(1e-300, Math.abs(tong)) || hang[j][1] - hang[j][0] < 1e-14) break;
      var p = hang[j], md = (p[0] + p[1]) / 2, l = gk(m, p[0], md), r = gk(m, md, p[1]); hang.splice(j, 1, [p[0], md, l[0], l[1]], [md, p[1], r[0], r[1]]); }
    return isFinite(tong) ? { v: tong, loi: loi } : null; }
  function soChuSoKhop(u, v){ if (u === v) return 16; var d = Math.abs(u - v), m = Math.max(Math.abs(u), Math.abs(v)); if (m === 0) return 16; return Math.max(0, Math.floor(-Math.log10(d / m))); }
  /* Hàm lẻ trên đoạn đối xứng [-b; b] (đã qua kyDiTrong: không có điểm kỳ dị không khả tích) → tích phân bằng đúng 0.
     Kiểm f(x) + f(-x) = 0 bằng rút gọn ký hiệu; nếu không rút gọn được thì kiểm số 50 chữ số tại 7 điểm (ghi rõ là kết luận từ tính số). */
  function hamLe(f, x, a, b){ var A = soThuc(vao(a), 30), Bb = soThuc(vao(b), 30); if (!A || !Bb) return null;
    if (!(+Bb > 0) || A.replace(/^-/, '') !== Bb || A[0] !== '-') return null; // a = -b (so 30 chữ số)
    var fn = f.replace(new RegExp('\\b' + x + '\\b', 'g'), '(-' + x + ')');
    var sy = thu(function(){ return B.N('simplify((' + f + ')+(' + fn + '))').toString(); });
    var dau = 'Hàm dưới dấu tích phân là hàm lẻ: f(−' + x + ') = −f(' + x + ')', cuoi = ', đoạn lấy tích phân đối xứng qua 0 và hàm không có điểm kỳ dị không khả tích trên đoạn, nên ∫ từ −' + b + ' đến ' + b + ' của f bằng 0.';
    if (sy === '0') return { s: '0', ghi: dau + ' (rút gọn f(' + x + ') + f(−' + x + ') = 0)' + cuoi };
    var Bv = +Bb, ts = [0.0731, 0.1913, 0.3377, 0.5011, 0.6542, 0.8126, 0.9468], le = 0;
    for (var i = 0; i < ts.length; i++) { var v = String(ts[i] * Bv), o = {}, on = {}; o[x] = v; on[x] = '-' + v;
      var p1 = thu(function(){ return M('soCao').tinh(vao(f), o, 50); }), p2 = thu(function(){ return M('soCao').tinh(vao(f), on, 50); });
      if (p1 == null || p2 == null || !isFinite(+p1)) return null;
      var hs = thu(function(){ return M('soCao').tinh('abs((' + p1 + ')+(' + p2 + '))', {}, 50); }); if (hs == null) return null;
      if (!(+hs <= 1e-40 * Math.max(1, Math.abs(+p1)))) return null; if (+p1 !== 0) le++; }
    if (!le) return null;
    return { s: '0', ghi: dau + cuoi + ' (Tính chất lẻ kiểm bằng tính số 50 chữ số tại 7 điểm, là kết luận từ tính số, chưa chứng minh ký hiệu.)' }; }
  H.tp = function(f, a, b, x){ var o = null, loi = null; x = (x || 'x').trim();
    if (!VC.test(String(a).trim()) && !VC.test(String(b).trim())) { var kd = kyDiTrong(f, x, String(a).trim(), String(b).trim()); if (kd) return kd; }
    if (!VC.test(String(a).trim()) && !VC.test(String(b).trim())) { var hl = hamLe(f, x, String(a).trim(), String(b).trim()); if (hl) return hl; }
    if (String(a).trim() === '0' && !VC.test(String(b).trim()) && new RegExp('\\b(sin|cos)\\([^()]*\\/\\s*\\(?\\s*' + x + '\\b').test(f) && +soThuc(vao(b), 20) > 0) {
      // dao động vô hạn lần tại 0: đổi biến x = 1/t đưa về tích phân cận vô cực (có tiêu chuẩn phân kỳ, gia tốc chuỗi)
      var gt = '(' + f.replace(new RegExp('\\b' + x + '\\b', 'g'), '(1/' + x + ')') + ')/' + x + '^2', dbt = thu(function(){ return H.tp(gt, '1/(' + String(b).trim() + ')', 'inf', x); });
      if (dbt && dbt.s) { dbt.ghi = 'Đổi biến ' + x + ' = 1/t: ∫ từ 0 đến ' + String(b).trim() + ' của f(' + x + ') d' + x + ' = ∫ từ 1/(' + String(b).trim() + ') đến +∞ của f(1/t)/t² dt. ' + (dbt.ghi || ''); return dbt; } }
    if (VC.test(String(a).trim()) || VC.test(String(b).trim())) { var pk = phanKy(f, x, a, b); if (pk) return pk; }
    if (!VC.test(String(a).trim()) && !VC.test(String(b).trim())) { try { o = tpGiua.apply(H, arguments); } catch (e) { loi = e; } }
    else o = thu(function(){ return tpGiua(f, a, b, x); });
    if (o && o.note !== 'số') return o;
    if (VC.test(String(a).trim()) || VC.test(String(b).trim())) { var nh = tpNguyenHam(f, x, a, b); if (nh) return nh; }
    // [a; +∞) với hàm dao động (sin, cos): cắt tại không điểm, cộng chuỗi đan dấu có gia tốc
    if (/\b(sin|cos)\(/.test(f) && !VC.test(String(a).trim()) && VC.test(String(b).trim()) && String(b).trim()[0] !== '-') {
      var g0 = thu(function(){ return M('chuoi').gioiHan(vao(f), x, 'inf', undefined, 3000); });
      var dd = !g0 || (g0.loai === 'huuHan' && g0.s === '0') ? thu(function(){ return M('daoDong').tinh(vao(f), x, vao(String(a).trim()), 60, 8000); }) : null;
      // nhiều nhịp (chu kì chung dài): 60 chữ số quá giờ thì tính lại 30 chữ số (11/12/2026)
      if (!dd && (!g0 || (g0.loai === 'huuHan' && g0.s === '0'))) dd = thu(function(){ return M('daoDong').tinh(vao(f), x, vao(String(a).trim()), 30, 12000); });
      if (dd && dd.phanKy) return { s: 'Phân kỳ', ghi: 'Tích phân phân kỳ: ' + dd.ly + '.' };
      if (dd) { var cachDD = dd.cach === 'levin' ? 'cắt tại không điểm của sin/cos, cộng chuỗi dương bằng biến đổi u của Levin' : 'cắt tại không điểm của sin/cos, cộng chuỗi đan dấu (gia tốc Cohen–Villegas–Zagier)';
        var idd = nhanDangSo(dd, null, 'Cách tính: ' + cachDD + '.'); if (idd) return idd;
        return kqSo(catSo(dd.s, Math.min(25, dd.chuSoTin)), 'Tích phân dao động tính bằng số (' + cachDD + '), tin được ' + Math.min(25, dd.chuSoTin) + ' chữ số.'); } }
    var huuHan = !VC.test(String(a).trim()) && !VC.test(String(b).trim()), chia = huuHan ? diemChia(f, x, String(a).trim(), String(b).trim()) : [];
    if (chia.length) { // đỉnh nhọn hẹp: chia đoạn tại đỉnh rồi tính từng đoạn (tanh-sinh dồn điểm về hai đầu mỗi đoạn)
      var mocs = [can(a)].concat(chia.map(function(t){ return t[1]; })).concat([can(b)]);
      var tungDoan = function(cs, ms){ var tg = null, tin = 999; for (var mi = 0; mi + 1 < mocs.length; mi++) { var rr = thu(function(){ return M('soCao').tichPhan(vao(f), x, mocs[mi], mocs[mi + 1], cs, ms); }); if (!rr || !rr.s || !(rr.chuSoTin >= 10)) return null; tg = tg == null ? rr.s : thu(function(){ return M('soCao').tinh('(' + tg + ')+(' + rr.s + ')', {}, cs + 5); }); if (!tg) return null; tin = Math.min(tin, rr.chuSoTin); } return { s: tg, chuSoTin: tin }; };
      var mocGhi = chia.map(function(t){ return t[1].length < 12 ? t[1] : +t[0].toPrecision(8); }); /* 14/12/2026: ghi rõ số đoạn; nhiều điểm thì rút gọn bằng … */
      var ghiChia = 'chia thành ' + (chia.length + 1) + ' đoạn tại ' + chia.length + ' điểm x ≈ ' + (mocGhi.length > 8 ? mocGhi.slice(0, 6).join('; ') + '; …; ' + mocGhi[mocGhi.length - 1] : mocGhi.join('; '));
      var td = tungDoan(60, 3000); var idc = nhanDangSo(td, null, 'Cách tính: ' + ghiChia + '.'); if (idc) return idc;
      if (!td) td = tungDoan(30, 4000);
      if (td) return kqSo(catSo(td.s, Math.min(20, td.chuSoTin)), 'Tích phân tính bằng số, ' + ghiChia + ', tin được ' + Math.min(20, td.chuSoTin) + ' chữ số.'); }
    var r = thu(function(){ return M('soCao').tichPhan(vao(f), x, can(a), can(b), 60, 6000); });
    var id = nhanDangSo(r); if (id) return id;
    if (!r || !(r.chuSoTin >= 10)) r = thu(function(){ return M('soCao').tichPhan(vao(f), x, can(a), can(b), 25, 4000); });
    if (r && r.s && r.chuSoTin >= 10 && huuHan && Math.abs(+r.s) < 1e-30) { var sc = tichPhanGK('abs(' + f + ')', x, +soThuc(vao(a), 20), +soThuc(vao(b), 20), chia.map(function(t){ return t[0]; }));
      if (sc && sc.v > 0 && Math.abs(+r.s) < 1e-25 * sc.v) return kqSo('0', 'Tích phân tính bằng số: |kết quả| < 10⁻²⁵·∫|f|, tức bằng 0 trong phạm vi độ chính xác của phép tính (kết luận từ tính số, chưa chứng minh bằng đúng 0).'); }
    if (r && r.s && r.chuSoTin >= 10) return kqSo(catSo(r.s, Math.min(25, r.chuSoTin)), 'Tích phân tính bằng số, tin được ' + Math.min(25, r.chuSoTin) + ' chữ số.');
    if (o && o.note === 'số' && huuHan) { // kết quả double của lõi cũ: chỉ nhận phần chữ số khớp với Gauss–Kronrod thích nghi (độc lập)
      var Av = +soThuc(vao(a), 20), Bv = +soThuc(vao(b), 20), ov = +String(o.d != null ? o.d : o.s), kc = isFinite(ov) ? tichPhanGK(f, x, Av, Bv, chia.map(function(t){ return t[0]; })) : null, nk = kc ? Math.min(15, soChuSoKhop(ov, kc.v)) : 0;
      if (nk >= 6) { var tsv = String(+ov.toPrecision(nk)); return kqSo(tsv, 'Tích phân tính bằng số (double); kiểm chéo bằng Gauss–Kronrod thích nghi: khớp ' + nk + ' chữ số, chỉ giữ các chữ số này.'); }
      throw new Error('Chưa tính được tích phân này một cách tin cậy: hai phương pháp số cho kết quả khác nhau (hàm có thể dao động rất mạnh, có điểm kỳ dị ở đầu mút, hoặc tích phân phân kỳ).'); }
    if (o) return o; throw loi || new Error('Tích phân không hội tụ hoặc chưa tính được.'); };
  /* tích phân có hàm Dirac: ∫_a^b δ(g(x))·h(x) dx = Σ h(r)/|g'(r)| trên các nghiệm đơn r của g trong (a; b).
     Nghiệm tìm bằng lấy mẫu 4000 điểm rồi tinh chỉnh 40 chữ số; nghiệm bội hoặc nghiệm tại đầu mút thì không tính (quy ước không thống nhất). */
  function tpDirac(f, a, b, x){ var i = f.search(/\bdirac\(/); if (i < 0 || f.slice(i + 6).search(/\bdirac\(/) >= 0) return null;
    var d = 0, j = i + 5; for (; j < f.length; j++) { if (f[j] === '(') d++; else if (f[j] === ')') { d--; if (!d) break; } }
    var g = f.slice(i + 6, j), h = f.slice(0, i) + '1' + f.slice(j + 1), f0 = f.slice(0, i) + '0' + f.slice(j + 1);
    if (thu(function(){ return B.N('simplify(' + f0 + ')').toString(); }) !== '0') throw new Error('Cần dạng dirac(g(x))*h(x): hàm Dirac phải là thừa số của biểu thức dưới dấu tích phân.');
    var A = +soThuc(vao(a), 20), Bv = +soThuc(vao(b), 20); if (!isFinite(A) || !isFinite(Bv) || !(A < Bv)) throw new Error('Tích phân có hàm Dirac cần cận hữu hạn a < b.');
    var cg; try { cg = B.math.compile(ra(g).replace(/\blog\(/g, 'log(')); } catch (e) { return null; } var gv = function(z){ var o = {}; o[x] = z; var v = cg.evaluate(o); return typeof v === 'number' ? v : NaN; };
    var K = 4000, hstep = (Bv - A) / K, nghiem = [], prev = gv(A), dg = thu(function(){ return B.N('diff(' + g + ',' + x + ')').toString(); }); if (!dg) return null;
    var tinhTai = function(t, r){ var q = {}; q[x] = '(' + r + ')'; return thu(function(){ return B.N('simplify(' + B.nerdamer('(' + t + ')', q).toString() + ')').toString(); }); };
    for (var k = 1; k <= K; k++) { var z = A + k * hstep, cur = gv(z); if (!isFinite(prev) || !isFinite(cur)) { prev = cur; continue; }
      if (prev === 0 || prev * cur < 0) { var lo = prev === 0 ? z - 1.5 * hstep : z - hstep, hi = prev === 0 ? z - 0.5 * hstep : z;
        var r = prev === 0 ? String(z - hstep) : thu(function(){ return M('soCao').nghiem(vao(g), x, null, String(lo), String(hi), 40, 3000); }); if (r == null) return null;
        var pq = phanSoGan(+r, 1000), ex = pq ? (pq[1] === 1 ? String(pq[0]) : pq[0] + '/' + pq[1]) : null; if (ex && tinhTai(g, ex) !== '0') ex = null;
        nghiem.push({ s: ex || r, dung: !!ex }); }
      prev = cur; }
    // nghiệm chạm (không đổi dấu, như (x−1)²): cực tiểu địa phương của |g| gần 0 → tìm nghiệm của g′ và kiểm g = 0
    for (var k2 = 1; k2 < K; k2++) { var z0 = A + (k2 - 1) * hstep, z1 = z0 + hstep, z2 = z1 + hstep, v0 = gv(z0), v1 = gv(z1), v2 = gv(z2);
      if (!(isFinite(v0) && isFinite(v1) && isFinite(v2)) || v0 * v2 < 0 || v1 === 0) continue;
      if (Math.abs(v1) < Math.abs(v0) && Math.abs(v1) <= Math.abs(v2) && v0 * v1 > 0 && v1 * v2 > 0) {
        var rc = thu(function(){ return M('soCao').nghiem(vao(dg), x, null, String(z0), String(z2), 40, 3000); }); if (rc == null) continue;
        var o3 = {}; o3[x] = rc; var gr = thu(function(){ return M('soCao').tinh(vao(g), o3, 30); });
        if (gr === '0' || gr == null || Math.abs(+gr) < 1e-25) throw new Error('g có nghiệm bội (đồ thị chạm trục) tại ' + x + ' ≈ ' + catSo(rc, 12) + ', g′ = 0: δ(g(x)) không xác định theo công thức thường.'); } }
    if (!isFinite(gv(Bv)) || gv(Bv) === 0 || gv(A) === 0) throw new Error('g(x) bằng 0 tại đầu mút: tích phân Dirac tại đầu mút không có quy ước thống nhất, máy không tính.');
    var tong = [], so = 0, ghi = [];
    for (var m = 0; m < nghiem.length; m++) { var n0 = nghiem[m], dgv, hv;
      if (n0.dung) { dgv = tinhTai(dg, n0.s); hv = tinhTai(h, n0.s); if (dgv == null || hv == null) return null; if (dgv === '0') throw new Error('g có nghiệm bội tại ' + x + ' = ' + n0.s + ' (g′ = 0): δ(g(x)) không xác định theo công thức thường.');
        tong.push('(' + hv + ')/abs(' + dgv + ')'); ghi.push(x + ' = ' + n0.s + ': g′ = ' + dgv + ', h = ' + hv); }
      else { var o1 = {}; o1[x] = n0.s; var d1 = +thu(function(){ return M('soCao').tinh(vao(dg), o1, 30); }), h1 = +thu(function(){ return M('soCao').tinh(vao(h), o1, 30); }); if (!isFinite(d1) || !isFinite(h1) || Math.abs(d1) < 1e-20) return null;
        so += h1 / Math.abs(d1); ghi.push(x + ' ≈ ' + catSo(n0.s, 15) + ': g′ ≈ ' + d1.toPrecision(12) + ', h ≈ ' + h1.toPrecision(12)); } }
    var cach = 'Hàm Dirac: ∫ δ(g(' + x + '))·h(' + x + ') d' + x + ' = Σ h(r)/|g′(r)| trên các nghiệm đơn r của g = ' + g.replace(/\blog\(/g, 'ln(') + ' trong (' + a + '; ' + b + ')' + (ghi.length ? ': ' + ghi.join('; ') : ': không có nghiệm nào, tích phân bằng 0') + '.';
    if (!nghiem.length) return { s: '0', ghi: cach };
    if (nghiem.every(function(q){ return q.dung; })) { var t = thu(function(){ return B.N('simplify(' + tong.join('+') + ')').toString(); }); if (t) { var o = kq(vao(t)); o.ghi = cach; return o; } }
    if (nghiem.some(function(q){ return q.dung; })) return null; return kqSo(String(so), cach + ' (Giá trị số độ chính xác máy.)'); }
  var tpTruocDirac = H.tp;
  H.tp = function(f, a, b, x){ if (/\bdirac\(/.test(String(f))) { var r = tpDirac(String(f), String(a).trim(), String(b).trim(), (x || 'x').trim()); if (r) return r;
      throw new Error('Chưa tính được tích phân có hàm Dirac (cần dạng dirac(g(x))*h(x), cận hữu hạn, g có nghiệm đơn trong khoảng).'); } return tpTruocDirac.apply(H, arguments); };
  /* 14/12/2026 (góp ý độc lập vòng 2): tích phân có trị tuyệt đối abs(g(x)), cận hữu hạn. Trước đây đi đường số double rồi mới kiểm chéo,
     mất khoảng 10 giây (trên điện thoại lâu hơn nhiều, trông như treo). Nay tách đoạn tại nghiệm của g trong (a; b), mỗi đoạn thay abs(g) bằng ±g
     theo dấu của g ở giữa đoạn, tính đúng từng đoạn rồi cộng; tổng được kiểm lại bằng Gauss–Kronrod trên hàm gốc trước khi nhận. */
  function tachAbs(f){ var i = f.search(/\babs\(/); if (i < 0) return null; var j = i + 4, d = 1; while (j < f.length && d) { if (f[j] === '(') d++; else if (f[j] === ')') d--; j++; }
    if (d) return null; return { truoc: f.slice(0, i), g: f.slice(i + 4, j - 1), sau: f.slice(j) }; }
  function nghiemDung(g, x, c){ var ok = function(t){ var e = g.replace(new RegExp('\\b' + x + '\\b', 'g'), '(' + t + ')'); if (thu(function(){ return B.N('simplify(' + e.replace(/\bln\(/g, 'log(') + ')').toString(); }) === '0') return true;
      var v = thu(function(){ return M('soCao').tinh(vao(e), {}, 40); }); if (typeof v === 'string') return Math.abs(+v) < 1e-30;
      var e2 = g.replace(new RegExp('\\b' + x + '\\b', 'g'), '((' + t + ')+1e-35)'), v2 = thu(function(){ return M('soCao').tinh(vao(e2), {}, 50); }); return typeof v2 === 'string' && Math.abs(+v2) < 1e-28; };
    var ung = [], fr = phanSoGan(c, 1000); if (fr) ung.push(fr[1] > 1 ? fr[0] + '/' + fr[1] : String(fr[0]));
    var fp = phanSoGan(c / Math.PI, 1000); if (fp && fp[0]) ung.push((fp[0] === 1 ? '' : fp[0] === -1 ? '-' : fp[0] + '*') + 'pi' + (fp[1] > 1 ? '/' + fp[1] : ''));
    var fl = phanSoGan(Math.exp(c), 1000); if (fl && fl[0] > 0) ung.push('ln(' + (fl[1] > 1 ? fl[0] + '/' + fl[1] : fl[0]) + ')');
    var fs = phanSoGan(c * c, 10000); if (fs) ung.push((c < 0 ? '-' : '') + 'sqrt(' + (fs[1] > 1 ? fs[0] + '/' + fs[1] : fs[0]) + ')');
    for (var k = 0; k < ung.length; k++) if (ok(ung[k])) return ung[k]; return null; }
  function tpAbs(f, a, b, x){ if (VC.test(a) || VC.test(b)) return null; var t = tachAbs(f); if (!t) return null;
    var A = +soThuc(vao(a), 20), Bb = +soThuc(vao(b), 20); if (!isFinite(A) || !isFinite(Bb) || !(Bb > A)) return null;
    var cg; try { cg = B.math.compile(t.g); } catch (e) { return null; } var gv = function(z){ var o = {}; o[x] = z; try { var v = cg.evaluate(o); return typeof v === 'number' ? v : NaN; } catch (e) { return NaN; } };
    var N = 2000, h = (Bb - A) / N, moc = [], pv = gv(A);
    for (var i = 1; i <= N; i++) { var z = A + i * h, v = gv(z); if (!isFinite(v) || !isFinite(pv)) return null;
      if (i < N && v === 0) { moc.push(z); } else if (pv !== 0 && v !== 0 && (pv < 0) !== (v < 0)) { var lo = z - h, hi = z; for (var it = 0; it < 80; it++) { var md = (lo + hi) / 2; if ((gv(md) < 0) === (pv < 0)) lo = md; else hi = md; } moc.push((lo + hi) / 2); }
      pv = v; }
    moc = moc.filter(function(z){ return z - A > 1e-9 * (Bb - A) && Bb - z > 1e-9 * (Bb - A); }); if (moc.length > 40) return null; var dung = [];
    for (var m = 0; m < moc.length; m++) { var e = nghiemDung(t.g, x, moc[m]);
      if (!e) { var kq0 = tichPhanGK(f, x, A, Bb, moc); if (!kq0 || !isFinite(kq0.v) || kq0.loi > 1e-11 * Math.max(1, Math.abs(kq0.v))) return null;
        return kqSo(String(+kq0.v.toPrecision(12)), 'Tách đoạn tại ' + moc.length + ' điểm ' + x + ' ≈ ' + moc.map(function(z){ return +z.toPrecision(10); }).join('; ') + ' (nghiệm của ' + t.g + ', chưa có dạng đúng), tính bằng số Gauss–Kronrod thích nghi trên từng đoạn, giữ 12 chữ số.'); }
      if (!dung.length || dung[dung.length - 1][1] !== e) dung.push([moc[m], e]); }
    var ds = [[A, a]].concat(dung).concat([[Bb, b]]), phan = [], so = 0, dungHet = true;
    for (var k = 0; k + 1 < ds.length; k++) { var dau = gv((ds[k][0] + ds[k + 1][0]) / 2) < 0 ? '-' : '', fk = t.truoc + '(' + dau + '(' + t.g + '))' + t.sau;
      var r = thu(function(){ return H.tp(fk, ds[k][1], ds[k + 1][1], x); }); if (!r || !r.s) return null;
      var rv = +soThuc(vao(String(r.s)), 20); if (!isFinite(rv)) return null; so += rv;
      if (r.note === 'số' || /\d\.\d/.test(String(r.s))) dungHet = false; else phan.push('(' + r.s + ')'); }
    var kc = tichPhanGK(f, x, A, Bb, dung.map(function(q){ return q[0]; })); if (!kc || Math.abs(kc.v - so) > 1e-9 * Math.max(1, Math.abs(so))) return null;
    var cach = dung.length ? 'Tách đoạn tại ' + (dung.length === 1 ? 'nghiệm ' : 'các nghiệm ') + x + ' = ' + dung.map(function(q){ return q[1].replace(/\*?pi/g, 'π').replace(/sqrt\(([^()]*)\)/g, '√$1'); }).join('; ') + ' của ' + t.g + ', trên mỗi đoạn bỏ dấu trị tuyệt đối theo dấu của ' + t.g + ' rồi cộng các tích phân.' : 'Trên đoạn đang xét ' + t.g + ' không đổi dấu nên bỏ được dấu trị tuyệt đối.';
    if (dungHet) { var tg = thu(function(){ return B.N('simplify(' + phan.join('+') + ')').toString(); }); if (tg) { var o = kq(vao(tg)); o.ghi = cach; return o; } }
    return kqSo(String(+so.toPrecision(15)), cach + ' (Tổng tính bằng số, 15 chữ số.)'); }
  var tpTruocAbs = H.tp;
  H.tp = function(f, a, b, x){ x = (x || 'x').trim(); if (/\babs\(/.test(String(f))) { var r = thu(function(){ return tpAbs(String(f), String(a).trim(), String(b).trim(), x); }); if (r) return r; }
    return tpTruocAbs.apply(H, arguments); };
  H.defint = H.tp; H.tichphan = H.tp;

  /* ---- trị riêng: đa thức đặc trưng đúng (Faddeev–LeVerrier trên Q), nghiệm dạng đúng hoặc số chính xác cao ---- */
  boc('eig', function(Ms){ var R = String(Ms).replace(/^\s*matrix\(/, '').replace(/\)\s*$/, '');
    var hang = B.split(R).map(function(q){ return B.split(q.replace(/^\[|\]$/g, '')); }), n = hang.length, SH = M('soHoc');
    if (!n || n > 12 || hang.some(function(q){ return q.length !== n; })) return null;
    var A = hang.map(function(q){ return q.map(function(v){ var t = SH.tinhQ(vao(v), {}); if (!t) throw 0; return SH.Q.chuoi(t); }); });
    var cp = SH.daThucDacTrung(A); if (!cp) return null;
    var E = thu(function(){ return M('daThuc').nghiemDung(cp, 5000); }), ds = [], i, j;
    if (E && E.every(function(r){ return r.dung; })) { for (i = 0; i < E.length; i++) for (j = 0; j < E[i].boi; j++) ds.push(E[i]);
      if (ds.length === n) { var so = function(r){ return typeof r.so === 'string' ? catSo(r.so, 20) : inPhuc(r.so.re, r.so.im, 20); };
        return { s: 'λ = ' + ds.map(function(r){ return ra(r.s); }).join('; '), d: 'λ ≈ ' + ds.map(so).join('; '),
          tex: '\\lambda = ' + ds.map(function(r){ return thu(function(){ return B.tx(ra(r.s)); }) || r.s; }).join(';\\; ') }; } }
    var P = thu(function(){ return M('soCao').nghiemPhuc(cp, 22, 8000); }); if (!P) return null; ds = [];
    for (i = 0; i < P.length; i++) for (j = 0; j < P[i].boi; j++) ds.push(inPhuc(P[i].re, P[i].im, 20));
    if (ds.length !== n) return null; var t = 'λ ≈ ' + ds.join('; '); return { s: t, d: t, note: 'số' }; });

  /* ---- giới hạn: khai triển chuỗi đúng; lõi cũ báo "không tồn tại" hay ước lượng thì đối chiếu thêm bằng số chính xác cao ---- */
  var ghCu = H.limit;
  /* Kiểm dấu kết quả ±∞ của thư viện ký hiệu cũ bằng số chính xác cao (thêm 10/12/2026: limit((ln(ln(x+exp(exp(x))))-exp(x))/exp(x-exp(x)),x,inf)
     từng ra +∞, đúng là −∞). Trả undefined: khớp, giữ nguyên; object: sửa dấu (kết luận từ tính số); false: không tin được, bỏ kết quả cũ. */
  function log10Chuoi(t){ t = String(t).replace(/^-/, ''); var m = /^(\d+(?:\.\d+)?)(?:e([+-]?\d+))?$/i.exec(t); if (!m) return NaN; var v = +m[1]; return v === 0 ? -Infinity : Math.log10(v) + (m[2] ? +m[2] : 0); }
  function kiemDauVoCuc(f, x, a, dau){ var diem;
    if (VC.test(a)) diem = a[0] === '-' ? ['-5', '-8', '-12'] : ['5', '8', '12'];
    else { var c = vao(a); diem = ['(' + c + ')+1e-6', '(' + c + ')+1e-10', '(' + c + ')-1e-6', '(' + c + ')-1e-10']; }
    var gt = []; for (var i = 0; i < diem.length; i++) { var bien = {}; bien[x] = diem[i]; var v = thu(function(){ return M('soCao').tinh(vao(f), bien, 30, 2000); }); if (typeof v !== 'string' || !/\d/.test(v)) return false; gt.push(v); }
    var dauSo = gt.map(function(v){ return v[0] === '-' ? -1 : 1; });
    if (dauSo.every(function(d){ return d === dau; })) return undefined;
    if (!dauSo.every(function(d){ return d === -dau; })) return false;
    var L = gt.map(log10Chuoi), tang = VC.test(a) ? L[1] > L[0] + 1 && L[2] > L[1] + 1 : L[1] > L[0] + 1 && L[3] > L[2] + 1;
    if (!tang) return false;
    return { s: dau > 0 ? '-∞' : '∞', tex: dau > 0 ? '-\\infty' : '+\\infty', ghi: 'Kết luận từ tính số chính xác cao: giá trị hàm tại ' + x + ' = ' + diem.join(', ') + ' cùng dấu ' + (dau > 0 ? 'âm' : 'dương') + ' và tăng nhanh về độ lớn (thư viện ký hiệu cho dấu ngược nên đã bỏ kết quả đó).' }; }
  H.limit = function(f, x, a, phia){ x = (x || 'x').trim(); a = a == null ? '0' : String(a).trim(); phia = phia ? String(phia).trim().replace(/['"]/g, '') : undefined;
    if (phia === 'phai' || phia === 'phải') phia = '+'; if (phia === 'trai' || phia === 'trái') phia = '-';
    var r = thu(function(){ return M('chuoi').gioiHan(vao(f), x, can(a), phia, 6000); });
    if (r) { var ghi = r.motPhia ? 'Chỉ xét ' + x + ' → ' + a + (r.motPhia === '+' ? '⁺' : '⁻') + ' (phía kia hàm không xác định).' : '';
      if (r.loai === 'huuHan') return kq(r.s, ghi ? { ghi: ghi } : null);
      if (r.loai === '+inf') return { s: '∞', tex: '+\\infty', ghi: ghi };
      if (r.loai === '-inf') return { s: '-∞', tex: '-\\infty', ghi: ghi };
      if (r.loai === 'khongTonTai') return { s: 'Không tồn tại', ghi: 'Giới hạn trái và giới hạn phải khác nhau.' }; }
    if (phia) throw new Error('Chưa tính được giới hạn một phía này.');
    var o = null, loi = null; try { o = ghCu(f, x, a); } catch (e) { loi = e; }
    if (o && (o.s === '∞' || o.s === '-∞')) { var kd = kiemDauVoCuc(f, x, a, o.s === '∞' ? 1 : -1); if (kd) return kd; if (kd === false) o = null; }
    if (o && o.s !== 'Không tồn tại' && !/^≈/.test(o.s) && !o.ghi) return o;
    var g = thu(function(){ return M('soCao').gioiHan(vao(f), x, can(a), 50, 5000); });
    if (g && g.haiPhiaKhop && !(o && o.s !== 'Không tồn tại' && !/^≈/.test(o.s))) { var id = nhanDangSo(g); if (id) return id; }
    if (!(g && g.s && g.haiPhiaKhop && g.chuSoTin >= 10)) g = thu(function(){ return M('soCao').gioiHan(vao(f), x, can(a), 20, 6000); });
    if (g && g.s && g.haiPhiaKhop && g.chuSoTin >= 10) { if (o && o.s !== 'Không tồn tại' && !/^≈/.test(o.s)) return o;
      return { s: '≈ ' + catSo(g.s, Math.min(20, g.chuSoTin)), d: catSo(g.s, Math.min(20, g.chuSoTin)), note: 'số', ghi: 'Giá trị tính bằng số chính xác cao, hai phía khớp nhau.' }; }
    if (o) return o; throw loi || new Error('Chưa tính được giới hạn này.'); };
  /* giới hạn của tổng có N ở cận trên và trong số hạng (bài Gibbs): S(N) tính 60 chữ số tại N = 100·2^j (j = 0..6),
     ngoại suy Richardson giả thiết S(N) = L + c1/N + c2/N² + …; chỉ giữ chữ số khớp giữa hai mức cuối. */
  var ghTruocTong = H.limit;
  H.limit = function(f, x, a, phia){ var t = String(f).trim(), xv = (x || 'x').trim();
    if (/^sum\(/.test(t) && a != null && /^\+?(inf|∞|infinity)$/i.test(String(a).trim())) { var r = thu(function(){ return ghTong(t, xv); }); if (r) return r; }
    try { return ghTruocTong.apply(H, arguments); } catch (e) { if (/^sum\(/.test(t) && /buildFunction|compile/.test(String(e && e.message))) throw new Error('Chưa tính được giới hạn của tổng này: ngoại suy theo 1/' + xv + ' không hội tụ (tổng có thể dần ra vô cực hoặc có thành phần dạng ln ' + xv + ').'); throw e; } };
  H.gh = H.limit;
  function ghTong(t, N){ var d = 0, j = 3; for (; j < t.length; j++) { if (t[j] === '(') d++; else if (t[j] === ')') { d--; if (!d) break; } } if (j !== t.length - 1) return null;
    var ar = B.split(t.slice(4, -1)); if (ar.length !== 4) return null; var k = ar[1].trim(), re = new RegExp('\\b' + N + '\\b');
    if (!re.test(ar[3]) || !re.test(ar[0]) || k === N) return null;
    var thay = function(e, v){ return e.replace(new RegExp('\\b' + N + '\\b', 'g'), '(' + v + ')'); }, S = [];
    for (var i = 0; i <= 6; i++) { var Nv = 100 * Math.pow(2, i), lo = thu(function(){ return M('soHoc').tinhQ(vao(thay(ar[2], Nv)), {}); }), hi = thu(function(){ return M('soHoc').tinhQ(vao(thay(ar[3], Nv)), {}); });
      if (!lo || !hi || lo.mau !== 1n || hi.mau !== 1n || hi.tu - lo.tu > 30000n) return null;
      var v = thu(function(){ return M('soCao').tong(vao(thay(ar[0], Nv)), k, String(lo.tu), String(hi.tu), 60, 8000); }); if (!v || !v.s || !(v.chuSoTin >= 50)) return null; S.push(coDinh(v.s)); }
    var R = [S]; for (var m = 1; m < S.length; m++) { var hs = 2n ** BigInt(m), tr = R[m - 1], cot = []; for (var q = 1; q < tr.length; q++) cot.push((hs * tr[q] - tr[q - 1]) / (hs - 1n)); R.push(cot); }
    var L1 = R[R.length - 1][0], L2 = R[R.length - 2][1], tin = Math.min(chuSoKhopCD(L1, L2) - 2, 40); if (tin < 12) return null;
    var r = { s: lamTronCD(L1, tin), chuSoTin: tin }, cach = 'Cách tính: tổng S(' + N + ') tính chính xác cao tại ' + N + ' = 100, 200, …, 6400; ngoại suy Richardson theo 1/' + N + ' (giả thiết S = L + c₁/' + N + ' + c₂/' + N + '² + …), giữ ' + tin + ' chữ số khớp giữa hai mức ngoại suy cuối. Đây là kết luận từ tính số.';
    var id = nhanDangSo(r, null, cach); if (id) return id; return kqSo(tin > 25 ? lamTronCD(L1, 25) : r.s, 'Giới hạn tính bằng số, tin được ' + Math.min(tin, 25) + ' chữ số. ' + cach); }

  /* ---- N(e, n): n chữ số, tự tăng độ chính xác đến khi hai lần tính khớp ---- */
  /* N(e, d) với độ chính xác làm việc thích ứng (15/12/2026): số mũ lớn trong biểu thức (1 + 10^(−80))^(10^80) cần nhiều chữ số hơn d;
     tính ở p rồi ở 2p + 20, tăng gấp đôi đến khi d chữ số đầu ổn định (giới hạn 6000 chữ số, 9 giây) */
  /* ζ(s), s nguyên ≥ 2, với P chữ số (báo cáo kiểm thử: N(zeta(3), 20) ra 1.2020569202…, sai từ chữ số thứ 8, vì bộ số chính xác cao không có zeta
     nên rơi về đường tính cũ). Thuật toán Borwein (1991) cho η(s) = Σ (−1)^(k)/(k+1)^s trên số nguyên lớn: sai số < 3/(3 + √8)ⁿ, n ≈ 1,31·P;
     rồi ζ(s) = η(s)·2^(s−1)/(2^(s−1) − 1). Đã đối chiếu ζ(3), ζ(5) với hằng số lưu sẵn 162 chữ số. */
  function zetaChuoi(sm, P){ var n = Math.ceil(1.31 * (P + 12)) + 10, G = P + 25, SC = BigInt(10) ** BigInt(G), t = BigInt(1), tong = BigInt(1), d = [tong], i, k;
    for (i = 0; i < n; i++) { t = t * BigInt(2) * BigInt(n + i) * BigInt(n - i) / (BigInt(i + 1) * BigInt(2 * i + 1)); tong += t; d.push(tong); }
    var dn = d[n], S = BigInt(0); for (k = 0; k < n; k++) { var tg = (d[k] - dn) * SC / (BigInt(k + 1) ** BigInt(sm)); S += k % 2 ? -tg : tg; }
    var p2 = BigInt(2) ** BigInt(sm - 1), z = (-S * SC / dn / SC) * p2 / (p2 - BigInt(1)), st = z.toString().padStart(G + 1, '0');
    return st.slice(0, st.length - G) + '.' + st.slice(st.length - G, st.length - G + P); }
  /* Số Bernoulli B_m đúng (phân số BigInt), thuật toán Akiyama–Tanigawa; dùng cho ζ(−n) = −B_(n+1)/(n+1) */
  function bernoulliQ(m){ var gcd = function(a, b){ a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { var t = a % b; a = b; b = t; } return a; },
      tu = [], mau = [], j, k; for (k = 0; k <= m; k++) { tu[k] = 1n; mau[k] = BigInt(k + 1);
      for (j = k; j >= 1; j--) { var a = BigInt(j) * (tu[j - 1] * mau[j] - tu[j] * mau[j - 1]), b = mau[j - 1] * mau[j], g = gcd(a, b) || 1n; tu[j - 1] = a / g; mau[j - 1] = b / g; } }
    return [tu[0], mau[0]]; }
  /* 15/12/2026 (báo cáo kiểm thử): trước đây chỉ chặn đối số thập phân, nên zeta(−1), zeta(1), zeta(3/2) lọt xuống đường tính cũ (sai số, NaN).
     Nay: n ≥ 2 nguyên tính chuỗi; ζ(0) = −1/2; ζ(−n) = −B_(n+1)/(n+1) đúng (n chẵn ra 0); s = 1 là cực điểm; s không nguyên báo chưa tính được. */
  function thayZeta(e, P){ e = String(e);
    return e.replace(/\bzeta\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, function(t, a){ var u = a.replace(/[\s()]/g, ''), loi = function(ms){ var z = new Error(ms); z.nem = true; throw z; };
      if (/^[+-]?\d+$/.test(u)) { var n = +u;
        if (n === 1) loi('zeta(1): s = 1 là cực điểm của hàm zeta (chuỗi điều hòa Σ 1/n phân kỳ), không có giá trị.');
        if (n >= 2) return n <= 2000 && P <= 6000 ? '(' + zetaChuoi(n, P + 10) + ')' : t;
        if (n === 0) return '(-1/2)'; if (n % 2 === 0) return '(0)'; if (-n > 1500) return t;
        var B = bernoulliQ(1 - n), tu = -B[0], mau = B[1] * BigInt(1 - n); return '((' + tu + ')/(' + mau + '))'; }
      if (/^[+-]?(\d+\.?\d*|\.\d+)(\/[+-]?\d+\.?\d*)?$/.test(u)) loi('N(zeta(s)) với s không nguyên chưa tính được với độ chính xác cao (đường tính cũ chỉ đúng khoảng 7 chữ số). Hiện tính được zeta(n) với n nguyên (n ≠ 1).');
      return t; }); }
  boc('N', function(e, dg){ dg = Math.max(5, Math.min(+dg || 50, 3000)); var t0 = Date.now(), them = 0, m, re = /(?:10\s*\^\s*\(?\s*[+-]?|\de[+-]?)(\d+)/g;
    while ((m = re.exec(String(e)))) them = Math.max(them, Math.min(+m[1], 2000));
    var lamTron = function(z, n){ var mm = /^(-?)(\d*)\.?(\d*)(e[+-]?\d+)?$/i.exec(String(z)); if (!mm || /^-?\d+$/.test(z)) return String(z);
      var ds = (mm[2] + mm[3]).split('').map(Number), cham = mm[2].length, dau = 0; while (dau < ds.length - 1 && ds[dau] === 0) dau++;
      if (ds.length - dau <= n) return String(z); var cut = dau + n, len = ds[cut] >= 5; ds = ds.slice(0, cut);
      for (var i = ds.length - 1; len && i >= 0; i--) { if (ds[i] === 9) ds[i] = 0; else { ds[i]++; len = false; } } if (len) { ds.unshift(1); cham++; }
      while (ds.length < cham) ds.push(0); var nguyenP = ds.slice(0, cham).join('') || '0', thapP = ds.slice(cham).join('');
      return mm[1] + nguyenP.replace(/^0+(?=\d)/, '') + (thapP ? '.' + thapP : '') + (mm[4] || ''); };
    var p = dg + them + 10, p0 = p, v = M('soCao').tinh(vao(thayZeta(e, p)), {}, p, 9000); if (v == null) return null;
    if (typeof v === 'string') {
      for (var k = 0; k < 6 && Date.now() - t0 < 9000; k++) { var p2 = Math.min(2 * p + 20, 6000); if (p2 <= p) break; var v2 = thu(function(){ return M('soCao').tinh(vao(thayZeta(e, p2)), {}, p2, Math.max(500, 9000 - (Date.now() - t0))); });
        if (typeof v2 !== 'string') break; if (lamTron(v2, dg) === lamTron(v, dg)) break; v = v2; p = p2; }
      var kq1 = lamTron(v, dg), r = { s: kq1, d: kq1 }; if (p > p0 || them) r.ghi = 'Tính với độ chính xác làm việc ' + p + ' chữ số, tăng dần đến khi ' + dg + ' chữ số đầu ổn định (biểu thức có số mũ lớn hoặc số rất nhỏ cần nhiều chữ số hơn).'; return r; }
    var t = inPhuc(v.re, v.im, dg); return { s: t, d: t }; });

  /* ---- Taylor: hệ số đúng từ khai triển chuỗi ---- */
  boc('taylor', function(f, x, n, a){ x = (x || 'x').trim(); n = Math.min(+(n == null ? 5 : n), 150); /* đợt 1b (H12 M05): bậc tới 150 (cũ 30) */ if (!(n >= 0)) return null;
    var s = M('chuoi').taylor(vao(f), x, vao(a == null ? '0' : a), n, 6000); return s == null ? null : kq(s); });
  /* kiểm mọi khai triển (lõi mới hoặc lõi cũ): hàm có abs, sign, floor, căn, lũy thừa phân số có thể không khả vi đủ cấp tại a (|x| tại 0).
     f(a ± h) − P(a ± h) phải nhỏ cỡ h^(n+1) ở cả hai phía; nếu không, báo và chỉ ra bậc lớn nhất khai triển được (15/12/2026) */
  (function(){ var tyCu = H.taylor; if (!tyCu) return;
    var kiem = function(f, x, A0, P, m){ var xau = false;
      [1, -1].forEach(function(sg){ if (xau) return; var r = [];
        ['1e-2', '1e-3'].forEach(function(h){ var o = {}; o[x] = '(' + A0 + ')+(' + sg + ')*' + h; var q = thu(function(){ return M('soCao').tinh('(' + vao(f) + ')-(' + vao(P) + ')+2', o, 110); });
          r.push(q == null ? null : thu(function(){ return B.math.bignumber(q).minus(2).abs().div(B.math.bignumber(h).pow(m + 1)); })); });
        if (r[0] != null && r[1] != null && thu(function(){ return r[1].gt(r[0].times(30)) && r[1].gt(B.math.bignumber('1e-30')); }) === true) xau = true; });
      return !xau; };
    H.taylor = function(f, x, n, a){ var r = tyCu.apply(H, arguments); x = (x || 'x').trim(); var N0 = Math.min(+(n == null ? 5 : n), 150), A0 = a == null ? '0' : String(a).trim();
      if (!(N0 >= 0 && N0 <= 20) || !/abs\(|sign\(|floor\(|ceil\(|round\(|sqrt\(|cbrt\(|nthroot\(|max\(|min\(|\^\s*\(?\s*-?\d+\s*\/|\^\s*\(?\s*-?\d*\.\d/.test(String(f))) return r;
      var P = r && typeof r.s === 'string' ? r.s.replace(/·/g, '*').replace(/\s*\+\s*O\(.*$/, '') : null;
      if (P && !/diff\(|taylor/.test(P) && kiem(f, x, vao(A0), P, N0)) return r;
      var m = N0 - 1, Pm = null; for (; m >= 0; m--) { Pm = thu(function(){ return M('chuoi').taylor(vao(f), x, vao(A0), m, 3000); }); if (Pm != null && kiem(f, x, vao(A0), Pm, m)) break; }
      var tai = x + ' = ' + A0, e = new Error('Không có khai triển Taylor bậc ' + N0 + ' tại ' + tai + ': hàm không khả vi đủ cấp tại đây (f − P không nhỏ cỡ ' + (A0 === '0' ? x : '(' + x + ' − ' + A0 + ')') + '^' + (N0 + 1) + ' khi ' + x + ' dần tới ' + A0 + ', kiểm hai phía).'
        + (m >= 0 && Pm != null ? ' Chỉ khai triển được đến bậc ' + m + ': ' + Pm + ' + O(' + (A0 === '0' ? x : '(' + x + ' − ' + A0 + ')') + '^' + (m + 1) + ').' : ''));
      throw e; }; })();

  /* ---- lệnh mới trên đa thức và phân thức ---- */
  H.ptdt = function(p, x){ x = (x || 'x').trim(); { /* đa thức hằng (ptdt(0, x) trước đây báo lỗi, vòng 16): giữ nguyên */ var hs = String(p).trim(); if (/^-?\d+(\/\d+)?$/.test(hs)) { var o0 = kq(hs); o0.ghi = 'Đa thức hằng: không phân tích thêm được.'; return o0; } }
    var s = thu(function(){ return M('daThuc').phanTichChuoi(vao(p), x, 6000); });
    if (s == null) throw new Error('ptdt(p, x): p phải là đa thức một biến hệ số hữu tỉ.'); return kq(s); };
  H.ptdg = function(f, x){ x = (x || 'x').trim(); var DT = M('daThuc'), q = thu(function(){ return DT.docPhanThuc(vao(f), x); });
    var r = q && thu(function(){ return DT.phanThucDonGian(q.tu, q.mau, x, 6000); });
    if (!r) throw new Error('ptdg(f, x): f phải là phân thức một biến hệ số hữu tỉ.'); return kq(r.chuoi); };
  H.phanthuc = H.ptdg;
  H.partfrac = function(f, x){ try { return H.ptdg(f, x); } catch (e) { return B.fmt(B.N('partfrac(' + f + ',' + (x || 'x') + ')')); } };
  /* hept: trước khi giải, thử chứng minh một phương trình bậc hai không có nghiệm thực (vế trái là dạng toàn phương nửa xác định dương
     cộng hằng, có giá trị nhỏ nhất > 0; tính đúng bằng phân số). Sau khi giải, nếu mọi nghiệm máy tìm được đều phức thì ghi rõ. */
  var heptCu = H.hept;
  function bienCua(e){ return thu(function(){ return B.nerdamer(e).variables(); }) || []; }
  function laHang(e){ return bienCua(e).length === 0; }
  function giaTriQ(e){ var q = thu(function(){ return M('soHoc').tinhQ(vao(String(e)), {}); }); return q && q.tu !== undefined ? q : null; }
  function bacHaiVoNghiem(e){ var vs = bienCua(e); if (!vs.length || vs.length > 3) return null;
    var dh = function(t, v){ return thu(function(){ return B.N('diff(' + t + ',' + v + ')').toString(); }); };
    var tai0 = function(t){ var o = {}; vs.forEach(function(v){ o[v] = 0; }); return thu(function(){ return B.nerdamer(t, o).evaluate().toString(); }); };
    var n = vs.length, A = [], b = [], c = tai0(e); if (c == null || !laHang(c)) return null;
    for (var i = 0; i < n; i++) { var gi = dh(e, vs[i]); if (!gi) return null; var bi = tai0(gi); if (bi == null || !laHang(bi)) return null; b.push(bi); A.push([]);
      for (var j = 0; j < n; j++) { var hij = dh(gi, vs[j]); if (!hij || !laHang(hij)) return null; A[i].push(hij); } }
    var An = A.map(function(r){ return r.map(Number); }), bn = b.map(Number), cn = Number(c); if (!An.every(function(r){ return r.every(isFinite); }) || !bn.every(isFinite) || !isFinite(cn)) return null;
    if (An.every(function(r){ return r.every(function(v){ return v === 0; }); })) return null;
    // q(z) = c + b·z + ½ zᵀ H z; H nửa xác định dương và b ∈ ảnh H  ⇒  min q = c − ½ bᵀ H⁺ b
    var ev = thu(function(){ return B.math.eigs(An).values; }); if (!ev) return null; ev = Array.from(ev.toArray ? ev.toArray() : ev).map(Number);
    if (ev.some(function(v){ return v < -1e-12; })) return null;
    var Hp = thu(function(){ return B.math.pinv(An); }); if (!Hp) return null; Hp = Hp.toArray ? Hp.toArray() : Hp;
    var z = Hp.map(function(r){ return -r.reduce(function(s, v, k){ return s + v * bn[k]; }, 0); });
    var Hz = An.map(function(r){ return r.reduce(function(s, v, k){ return s + v * z[k]; }, 0); });
    if (Hz.some(function(v, k){ return Math.abs(v + bn[k]) > 1e-9 * (1 + Math.abs(bn[k])); })) return null; // b không nằm trong ảnh H: q không bị chặn dưới
    // kiểm đúng bằng phân số: thay điểm cực tiểu (làm tròn về phân số) vào q
    var zs = z.map(function(v){ var fr = phanSoGan(v, 1e6); return fr ? '(' + fr[0] + '/' + fr[1] + ')' : null; }); if (zs.some(function(t){ return !t; })) return null;
    var thay = e; vs.forEach(function(v, k){ thay = thay.replace(new RegExp('\\b' + v + '\\b', 'g'), zs[k]); });
    var m = giaTriQ(thay); if (!m || !(m.tu > 0n)) return null;
    var mn = m.mau === 1n ? String(m.tu) : m.tu + '/' + m.mau;
    return { vs: vs, min: mn, diem: zs.map(function(t, k){ return vs[k] + ' = ' + t.replace(/^\((-?\d+)\/1\)$/, '$1').replace(/^\((.*)\)$/, '$1'); }).join(', ') }; }
  H.hept = function(){ var eq = Array.prototype.slice.call(arguments).map(function(t){ return String(t).trim(); });
    for (var k = 0; k < eq.length; k++) { var pq = eq[k].split('='); if (pq.length > 2) continue; var e = pq.length === 2 ? '(' + pq[0] + ')-(' + pq[1] + ')' : eq[k];
      var vn = thu(function(){ return bacHaiVoNghiem(e); }), am = null;
      if (!vn) { am = thu(function(){ return bacHaiVoNghiem('-(' + e + ')'); }); }
      var w = vn || am; if (!w) continue;
      return { s: 'Hệ vô nghiệm thực', ghi: 'Phương trình thứ ' + (k + 1) + ' không có nghiệm thực: vế trái trừ vế phải là đa thức bậc hai ' + (am ? 'có giá trị lớn nhất' : 'có giá trị nhỏ nhất') + ' bằng ' + (am ? '-' : '') + w.min + (am ? ' < 0' : ' > 0') + ', đạt tại ' + w.diem + ' (phần bậc hai là dạng toàn phương nửa xác định ' + (am ? 'âm' : 'dương') + '; giá trị cực trị tính đúng bằng phân số). Vì vậy hệ không có nghiệm thực' + (heptCu ? '; nghiệm phức (nếu cần) xem bằng cách giải trên tập số phức.' : '.') }; }
    var r = heptCu.apply(H, arguments);
    // nhiều nghiệm: bộ giải cũ in "x = 4, y = 3}, {x = 3, y = 4" (thiếu ngoặc ngoài) → mỗi nghiệm một cặp ngoặc, ghi số nghiệm
    if (r && typeof r.s === 'string' && /\}\s*,\s*\{/.test(r.s) && !/^\s*\{/.test(r.s)) { var ds = r.s.split(/\}\s*,\s*\{/);
      r.s = ds.map(function(g){ return '{' + g.trim() + '}'; }).join('; '); if (typeof r.d === 'string' && /\}\s*,\s*\{/.test(r.d) && !/^\s*\{/.test(r.d)) r.d = r.d.split(/\}\s*,\s*\{/).map(function(g){ return '{' + g.trim() + '}'; }).join('; ');
      r.tex = null; r.ghi = (r.ghi ? r.ghi + ' ' : '') + 'Hệ có ' + ds.length + ' nghiệm (mỗi cặp ngoặc {…} là một nghiệm).'; }
    if (r && typeof r.s === 'string') { var nh = r.s.split(/\}\s*,\s*\{/); if (nh.length && nh.every(function(g){ return /(\d|\))\s*\*?\s*i\b|(^|[^A-Za-z_])i\*/.test(g); })) r.ghi = 'Mọi nghiệm máy tìm được đều là số phức (không có nghiệm thực trong các nghiệm này). Đây là kết quả của bộ giải, chưa phải chứng minh hệ không còn nghiệm thực nào khác.'; }
    return r; };
  /* lũy thừa tầng theo mô-đun: a^(b^(c^…)) mod m. Định lý: với e ≥ số mũ lớn nhất trong phân tích của m (≤ log₂ m),
     a^e ≡ a^((e mod λ(m)) + λ(m)) (mod m), λ là hàm Carmichael. Số mũ nhỏ (≤ 4096) thì tính đúng. Mọi phép tính bằng BigInt. */
  function boNgoai(t){ t = t.trim(); while (t[0] === '(' && t[t.length - 1] === ')') { var d = 0, ok = true; for (var i = 0; i < t.length - 1; i++) { if (t[i] === '(') d++; else if (t[i] === ')') d--; if (!d) { ok = false; break; } } if (!ok) break; t = t.slice(1, -1).trim(); } return t; }
  function thapPhan(t){ t = boNgoai(String(t).replace(/\s+/g, '')); var d = 0; for (var i = 0; i < t.length; i++) { var ch = t[i]; if (ch === '(') d++; else if (ch === ')') d--; else if (ch === '^' && !d) { var a = thapPhan(t.slice(0, i)), e = thapPhan(t.slice(i + 1)); return a && e && !a.e ? { a: a, e: e } : null; } }
    if (!/^\d+$/.test(t)) { var v = thu(function(){ var q = M('soHoc').tinhQ(t, {}); return q && q.mau === 1n && q.tu >= 0n ? q.tu : null; }); return v == null ? null : { v: v }; } return { v: BigInt(t) }; }
  function thapGiaTri(T, tran){ if (!T.e) return T.v <= tran ? T.v : null; var a = T.a.v; if (a <= 1n) return a; var e = thapGiaTri(T.e, 4096n); if (e == null) return null;
    var lg = Number(e) * Math.log2(Number(a)); if (!(lg < 4096)) return null; var r = a ** e; return r <= tran ? r : null; }
  function powModB(a, e, m){ var r = 1n % m; a %= m; while (e > 0n) { if (e & 1n) r = r * a % m; a = a * a % m; e >>= 1n; } return r; }
  function carmichael(m){ var F = M('soHoc').phanTich(m, 4000); if (!F) return null; var L = 1n, kMax = 0;
    F.forEach(function(pe){ var p = BigInt(pe[0]), k = pe[1], l = p === 2n && k >= 3 ? 2n ** BigInt(k - 2) : (p - 1n) * p ** BigInt(k - 1); L = L / ucln(L, l) * l; if (k > kMax) kMax = k; }); return { L: L, kMax: kMax }; }
  function ucln(a, b){ while (b) { var t = a % b; a = b; b = t; } return a; }
  function thapMod(T, m){ if (m === 1n) return 0n; if (!T.e) return T.v % m;
    var ev = thapGiaTri(T.e, 4096n); if (ev != null) return powModB(T.a.v, ev, m);
    var c = carmichael(m); if (!c) return null; var r = thapMod(T.e, c.L); if (r == null) return null;
    return powModB(T.a.v, r + c.L, m); } // số mũ > 4096 ≥ kMax nên dùng được định lý
  function thapKQ(t, m){ var T = thapPhan(t), Mm = nguyen(m); if (!T || !T.e || Mm == null || Mm <= 0n) return null; var dep = 0, q = T; while (q.e) { dep++; q = q.e; } if (dep < 2 && thapGiaTri(T, 10n ** 4000n) != null) return null;
    var r = thapMod(T, Mm); if (r == null) return null;
    return { s: String(r), d: String(r), ghi: 'Lũy thừa tầng theo mô-đun: dùng hàm Carmichael λ và quy tắc a^e ≡ a^((e mod λ(m)) + λ(m)) (mod m) khi e lớn hơn mọi số mũ trong phân tích của m (đúng với mọi a); tầng trên tính đúng khi số mũ nhỏ. Tính bằng số nguyên lớn, không làm tròn.' }; }
  boc('mod', function(a, m){ return thapKQ(a, m); });
  boc('powmod', function(a, e, m){ if (m == null) return null; return thapKQ('(' + a + ')^(' + e + ')', m); });
  /* powmod với a, e, m nguyên (15/12/2026): m = 1 ra 0; cơ số âm đưa về [0; m); 0^0 = 1 theo quy ước; số mũ âm dùng nghịch đảo mô-đun (Euclid mở rộng) */
  boc('powmod', function(a, e, m){ if (m == null) return null; var A = nguyen(a), E = nguyen(e), Mm = nguyen(m); if (A == null || E == null || Mm == null || Mm <= 0n) return null;
    if (/[\^!]/.test(String(e))) return null; // số mũ dạng tầng: để nhánh lũy thừa tầng xử lý
    var ghi = [], b = ((A % Mm) + Mm) % Mm;
    if (A < 0n) ghi.push(a + ' ≡ ' + b + ' (mod ' + Mm + ')');
    if (E < 0n) { var r0 = Mm, r1 = b, s0 = 0n, s1 = 1n; while (r1) { var q = r0 / r1, t = r0 - q * r1; r0 = r1; r1 = t; t = s0 - q * s1; s0 = s1; s1 = t; }
      if (r0 !== 1n) { if (Mm === 1n) return { s: '0', d: '0', ghi: 'Mọi số nguyên đều ≡ 0 (mod 1).' };
        return { s: 'Không xác định', d: null, ghi: 'Số mũ âm cần nghịch đảo của ' + a + ' theo mô-đun ' + Mm + ', nhưng gcd(' + a + ', ' + Mm + ') = ' + r0 + ' ≠ 1 nên nghịch đảo không tồn tại.' }; }
      var inv = ((s0 % Mm) + Mm) % Mm; ghi.push(a + '⁻¹ ≡ ' + inv + ' (mod ' + Mm + ') theo thuật toán Euclid mở rộng'); b = inv; E = -E; }
    var r = 1n % Mm, x = b, k = E; while (k > 0n) { if (k & 1n) r = r * x % Mm; x = x * x % Mm; k >>= 1n; }
    if (Mm === 1n) ghi.push('mọi số nguyên đều ≡ 0 (mod 1)'); else if (E === 0n) ghi.push('số mũ 0: a⁰ = 1 (quy ước 0⁰ = 1)');
    ghi.push('lũy thừa nhanh theo mô-đun (bình phương và nhân)');
    var g = ghi.join('; '); return { s: String(r), d: String(r), ghi: g.charAt(0).toUpperCase() + g.slice(1) + '.' }; });
  /* diemnguyen(y^2 = x^3 + a*x + b [, B]) hoặc diemnguyen(a, b [, B]); mordell(k [, B]) là y² = x³ + k.
     Quét mọi x nguyên với |x| ≤ B (mặc định 10⁶): lọc thặng dư bình phương theo 64, 63, 65, 11 rồi khai căn đúng bằng BigInt.
     Chỉ khẳng định các nghiệm TÌM ĐƯỢC trong phạm vi quét; không chứng minh hết nghiệm. */
  function heSoWeier(eq){ var vt = String(eq).split('='); if (vt.length !== 2) return null; var G = '(' + vt[1] + ')-(' + vt[0] + ')+y^2';
    var q = function(x, y){ var t = G.replace(/\bx\b/g, '(' + x + ')').replace(/\by\b/g, '(' + y + ')'); var r = thu(function(){ return M('soHoc').tinhQ(t, {}); }); return r && r.mau === 1n ? r.tu : null; };
    var b0 = q(0, 0), f1 = q(1, 0), f2 = q(2, 0), fm = q(-1, 0), f3 = q(3, 0), g1 = q(0, 1), g2 = q(0, 2); if ([b0, f1, f2, fm, f3, g1, g2].some(function(v){ return v == null; })) return null;
    var a = f1 - 1n - b0; if (f2 !== 8n + 2n * a + b0 || fm !== -1n - a + b0 || f3 !== 27n + 3n * a + b0 || g1 !== b0 || g2 !== b0) return null; return [a, b0]; }
  function isqrtB(n){ if (n < 2n) return n; var x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }
  /* ---- 14/12/2026: diemnguyen mở rộng (theo góp ý độc lập vòng 2) ----
     (1) Phương trình bậc nhất hai ẩn a·x + b·y = c: Euclid mở rộng, nghiệm tổng quát theo t ∈ ℤ, vô nghiệm khi ƯCLN(a, b) không chia hết c.
     (2) Phương trình dạng x² − D·y² = N (Pell và Pell tổng quát): liên phân số của √D cho nghiệm cơ sở của x² − D·y² = 1;
         N = 1 và N = −1 theo lý thuyết liên phân số; |N| > 1 theo định lý Nagell (mỗi lớp nghiệm có một nghiệm với y trong cận đã biết),
         quét hết y trong cận nên danh sách nghiệm cơ sở là đầy đủ.
     (3) D âm (x² + c·y² = N, elip) hoặc D chính phương: số nghiệm hữu hạn, liệt kê hết.
     (4) Mordell y² = x³ + k: thử chứng minh vô nghiệm trên toàn ℤ trước khi quét: vật cản đồng dư theo mô-đun m ≤ 300,
         hoặc lập luận Lebesgue: k = c³ − d², y² + d² = (x + c)(x² − c·x + c²), mọi x có thể (xét theo mô-đun 16) cho x² − c·x + c² ≡ 3 (mod 4)
         nên có ước nguyên tố p ≡ 3 (mod 4), p chia y² + d² buộc p | d, mâu thuẫn khi d không có ước nguyên tố dạng 4n + 3. */
  function giaTriN(t){ var r = thu(function(){ return M('soHoc').tinhQ(t, {}); }); return r || null; }
  function heSoBacHai(eq){ var vt = String(eq).split('='); if (vt.length !== 2) return null;
    var E = ('(' + vt[0] + ')-(' + vt[1] + ')').replace(/(\d)\s*([a-zA-Z(])/g, '$1*$2').replace(/\)\s*([a-zA-Z(\d])/g, ')*$1'), bs = (E.replace(/\b(sqrt|sin|cos|tan|ln|log|exp|abs|pi|e)\b/g, ' ').match(/\b[a-zA-Z]\b/g) || []);
    bs = bs.filter(function(v, i){ return bs.indexOf(v) === i; }).sort(); if (bs.length !== 2) return null;
    var f = function(u, v){ var t = E.replace(new RegExp('\\b' + bs[0] + '\\b', 'g'), '(' + u + ')').replace(new RegExp('\\b' + bs[1] + '\\b', 'g'), '(' + v + ')'); return giaTriN(t); };
    var P = [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1]], V = P.map(function(q){ return f(q[0], q[1]); });
    if (V.some(function(q){ return !q; })) return null;
    var mau = 1n; V.forEach(function(q){ mau = mau / ucln(mau, q.mau) * q.mau; }); var I = function(q){ return q.tu * (mau / q.mau); };
    var F0 = I(V[0]), p1 = I(V[1]), m1 = I(V[2]), q1 = I(V[3]), n1 = I(V[4]), s11 = I(V[5]);
    var A2 = p1 + m1 - 2n * F0, C2 = q1 + n1 - 2n * F0; if (A2 % 2n || C2 % 2n) return null; var A = A2 / 2n, C = C2 / 2n, D = (p1 - m1) / 2n, Ee = (q1 - n1) / 2n;
    if ((p1 - m1) % 2n || (q1 - n1) % 2n) return null; var Bxy = s11 - F0 - A - C - D - Ee;
    var g = function(u, v){ return A * u * u + Bxy * u * v + C * v * v + D * u + Ee * v + F0; };
    var kt = [[2n,3n],[-3n,5n],[7n,-2n],[11n,13n],[-5n,-8n]];
    for (var i = 0; i < kt.length; i++) { var w = f(String(kt[i][0]), String(kt[i][1])); if (!w || w.tu * mau !== g(kt[i][0], kt[i][1]) * w.mau) return null; }
    return { v: bs, A: A, B: Bxy, C: C, D: D, E: Ee, F: F0 }; }
  function euclidMR(a, b){ var r0 = a, r1 = b, s0 = 1n, s1 = 0n, t0 = 0n, t1 = 1n; while (r1 !== 0n) { var q = r0 / r1, t; t = r0 - q * r1; r0 = r1; r1 = t; t = s0 - q * s1; s0 = s1; s1 = t; t = t0 - q * t1; t0 = t1; t1 = t; }
    if (r0 < 0n) { r0 = -r0; s0 = -s0; t0 = -t0; } return [r0, s0, t0]; }
  function hang(c, v){ return c === 0n ? '' : (c === 1n ? v : c === -1n ? '−' + v : String(c).replace('-', '−') + v); }
  function cong(a, b){ if (!b) return a || '0'; if (!a) return b; return b[0] === '−' ? a + ' − ' + b.slice(1) : a + ' + ' + b; }
  function ptBacNhat(h){ var x = h.v[0], y = h.v[1], a = h.D, b = h.E, c = -h.F, abs = function(z){ return z < 0n ? -z : z; };
    var de = cong(cong(hang(a, x), hang(b, y)), '') + ' = ' + String(c).replace('-', '−');
    var e = euclidMR(a, b), g = e[0];
    if (c % g !== 0n) return { s: 'Vô nghiệm nguyên', ghi: 'Phương trình ' + de + ': ƯCLN(' + abs(a) + ', ' + abs(b) + ') = ' + g + ' không chia hết ' + abs(c) + ' nên không có nghiệm nguyên (vế trái luôn chia hết cho ' + g + ').' };
    var k = c / g, x0 = e[1] * k, y0 = e[2] * k, bp = b / g, ap = a / g;
    if (bp !== 0n) { var m = abs(bp), r = ((x0 % m) + m) % m, tt = (r - x0) / bp; x0 = r; y0 = y0 - ap * tt; }
    var nx = cong(String(x0).replace('-', '−').replace(/^0$/, ''), hang(bp, 't')), ny = cong(String(y0).replace('-', '−').replace(/^0$/, ''), hang(-ap, 't'));
    return { s: x + ' = ' + (nx || '0') + ', ' + y + ' = ' + (ny || '0') + ' (t ∈ ℤ)',
      ghi: 'Phương trình ' + de + ': ƯCLN(' + abs(a) + ', ' + abs(b) + ') = ' + g + ' chia hết ' + abs(c) + ' nên có nghiệm. Thuật toán Euclid mở rộng cho ' + (a + '·(' + e[1] + ') + ' + b + '·(' + e[2] + ')').replace(/\(-/g, '(−').replace(/\+ -/g, '− ').replace(/^-/, '−') + ' = ' + g + ', nhân với ' + k + ' được một nghiệm riêng, đổi về nghiệm riêng (' + x0 + '; ' + y0 + '). Mọi nghiệm nguyên có dạng trên, mỗi số nguyên t cho đúng một nghiệm.'.replace(/\+ -/g, '− ') }; }
  function nghiemCoSoPell(D, gioiHan){ var a0 = isqrtB(D), m = 0n, d = 1n, a = a0, p1 = 1n, p2 = 0n, q1 = 0n, q2 = 1n, am = null;
    for (var i = 0; i < (gioiHan || 200000); i++) { var p = a * p1 + p2, q = a * q1 + q2; p2 = p1; p1 = p; q2 = q1; q1 = q;
      var v = p * p - D * q * q; if (v === -1n && !am) am = [p, q]; if (v === 1n) return { x: p, y: q, am: am };
      m = d * a - m; d = (D - m * m) / d; a = (a0 + m) / d; } return null; }
  function nhanPell(u, v, x1, y1, D){ return [u * x1 + D * v * y1, u * y1 + v * x1]; }
  function ptPell(h){ // A·X² + C·Y² = N, A > 0 (đã chuẩn hóa)
    var A = h.A, C = h.C, N = -h.F, X = h.v[0], Y = h.v[1];
    if (A < 0n) { A = -A; C = -C; N = -N; }
    var abs = function(z){ return z < 0n ? -z : z; }, de = cong(hang(A, X + '²'), hang(C, Y + '²')) + ' = ' + String(N).replace('-', '−');
    var dep = function(L){ return L.map(function(q){ return '(' + q[0] + '; ' + q[1] + ')'; }).join(', '); };
    if (C > 0n) { // elip: hữu hạn
      if (N < 0n) return { s: 'Vô nghiệm nguyên', ghi: 'Phương trình ' + de + ': vế trái không âm, vế phải âm.' };
      var ym = isqrtB(N / C); if (ym > 3000000n) return null; var L = [];
      for (var yy = 0n; yy <= ym; yy++) { var r = N - C * yy * yy; if (r % A) continue; var xx = isqrtB(r / A); if (xx * xx * A === r) { L.push([xx, yy]); if (xx) L.push([-xx, yy]); if (yy) { L.push([xx, -yy]); if (xx) L.push([-xx, -yy]); } } }
      return { s: L.length ? dep(L) : 'Vô nghiệm nguyên', ghi: 'Phương trình ' + de + ' có hữu hạn nghiệm vì ' + A + '·' + X + '² + ' + C + '·' + Y + '² ≥ ' + C + '·' + Y + '²: xét hết |' + Y + '| ≤ ' + ym + ', được ' + L.length + ' nghiệm (' + X + '; ' + Y + ').' }; }
    if (C === 0n) return null;
    if (A !== 1n) { if (C === -1n) { var o = ptPell({ v: [Y, X], A: 1n, C: -A, F: N }); if (o) { var dao = function(t){ return t.replace(/\(([^;()]+); ([^;()]+)\)/g, '($2; $1)'); }; o.s = dao(o.s); o.ghi = dao(o.ghi); } if (o) o.ghi = 'Đổi vai trò ' + X + ' và ' + Y + ' (cặp in theo thứ tự (' + X + '; ' + Y + ')). ' + o.ghi; return o; } return null; }
    var D = -C, sd = isqrtB(D);
    // 15/12/2026 (báo cáo kiểm thử): X² − D·Y² = 0 với D không chính phương: √D vô tỉ nên chỉ có (0; 0) (trước đây in công thức Pell thừa, ghi chú cụt)
    if (N === 0n && sd * sd !== D) return { s: '(' + X + '; ' + Y + ') = (0; 0)', ghi: 'Phương trình ' + de + ': nếu ' + Y + ' ≠ 0 thì (' + X + '/' + Y + ')² = ' + D + ', vô lí vì √' + D + ' là số vô tỉ (' + D + ' không chính phương). Vậy ' + Y + ' = 0, kéo theo ' + X + ' = 0: nghiệm nguyên duy nhất (0; 0).' };
    if (sd * sd === D) { // D chính phương: (X − sY)(X + sY) = N, hữu hạn
      if (N === 0n) return { s: X + ' = ±' + sd + Y + ' (' + Y + ' ∈ ℤ)', ghi: 'Phương trình ' + de + ' tương đương (' + X + ' − ' + sd + Y + ')(' + X + ' + ' + sd + Y + ') = 0.' };
      if (abs(N) > 1000000000000n) return null; var L2 = [], n = abs(N);
      for (var dd = 1n; dd * dd <= n; dd++) if (n % dd === 0n) [dd, n / dd].forEach(function(d1){ [d1, -d1].forEach(function(u){ var w = N / u, sx = u + w, sy = w - u; if (sx % 2n === 0n && sy % (2n * sd) === 0n) { var q = [sx / 2n, sy / (2n * sd)]; if (!L2.some(function(z){ return z[0] === q[0] && z[1] === q[1]; })) L2.push(q); } }); });
      L2.sort(function(p, q){ return p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : (p[1] < q[1] ? -1 : 1); });
      return { s: L2.length ? dep(L2) : 'Vô nghiệm nguyên', ghi: 'Phương trình ' + de + ' tương đương (' + X + ' − ' + sd + Y + ')(' + X + ' + ' + sd + Y + ') = ' + N + ': xét mọi cách viết ' + N + ' thành tích hai số nguyên, được ' + L2.length + ' nghiệm.' }; }
    var cs = nghiemCoSoPell(D); if (!cs) return null; var x1 = cs.x, y1 = cs.y, sq = '√' + D, so = function(c){ return c === 1n ? sq : c + sq; };
    var ghiCS = 'Liên phân số của ' + sq + ' cho nghiệm cơ sở của ' + X + '² − ' + D + Y + '² = 1 là (' + x1 + '; ' + y1 + ').';
    var vd = function(goc, buoc, soLan){ var L = [], u = goc[0], v = goc[1]; for (var i = 0; i < soLan; i++) { L.push([abs(u), abs(v)]); var t = nhanPell(u, v, buoc[0], buoc[1], D); u = t[0]; v = t[1]; } return L; };
    if (N === 1n) { var L1 = vd([x1, y1], [x1, y1], 3);
      return { s: '±(' + X + ' + ' + Y + sq + ') = (' + x1 + ' + ' + so(y1) + ')^n, n ∈ ℤ', ghi: 'Phương trình Pell ' + de + '. ' + ghiCS + ' Mọi nghiệm nguyên sinh từ nghiệm cơ sở theo công thức trên (n = 0 cho (±1; 0)). Các nghiệm dương nhỏ nhất: ' + dep(L1) + '.' }; }
    if (N === -1n) { if (!cs.am) return { s: 'Vô nghiệm nguyên', ghi: 'Phương trình ' + de + ': chu kì liên phân số của ' + sq + ' có độ dài chẵn (nghiệm cơ sở của phương trình = 1 xuất hiện trước, không có giản phân nào cho giá trị −1), nên phương trình với vế phải −1 vô nghiệm. ' + ghiCS };
      var u0 = cs.am[0], v0 = cs.am[1], Lm = vd([u0, v0], [x1, y1], 3);
      return { s: '±(' + X + ' + ' + Y + sq + ') = (' + u0 + ' + ' + so(v0) + ')^(2n+1), n ∈ ℤ', ghi: 'Phương trình ' + de + ': chu kì liên phân số của ' + sq + ' có độ dài lẻ, nghiệm nhỏ nhất (' + u0 + '; ' + v0 + '); bình phương của nó là nghiệm cơ sở của phương trình = 1: (' + x1 + '; ' + y1 + '). Mọi nghiệm nguyên là lũy thừa bậc lẻ như trên. Các nghiệm dương nhỏ nhất: ' + dep(Lm) + '.' }; }
    // Nagell: N > 0: 0 ≤ v ≤ y1·√(N/(2(x1+1))); N < 0: √(|N|/D) ≤ v ≤ y1·√(|N|/(2(x1−1)))
    var vmax = N > 0n ? isqrtB(y1 * y1 * N / (2n * (x1 + 1n))) : isqrtB(y1 * y1 * (-N) / (2n * (x1 - 1n))), vmin = 0n;
    if (vmax > 3000000n) throw new Error('Nghiệm cơ sở của ' + X + '² − ' + D + Y + '² = 1 quá lớn (' + x1 + '), cận Nagell vượt 3·10⁶ nên máy chưa liệt kê hết được lớp nghiệm.');
    var CO = [];
    for (var v = vmin; v <= vmax; v++) { var r2 = N + D * v * v; if (r2 < 0n) continue; var u = isqrtB(r2); if (u * u !== r2) continue; CO.push([u, v]); if (u !== 0n && v !== 0n) CO.push([-u, v]); }
    if (!CO.length) return { s: 'Vô nghiệm nguyên', ghi: 'Phương trình ' + de + '. ' + ghiCS + ' Theo định lý Nagell, nếu có nghiệm thì có nghiệm với ' + (N > 0n ? '0' : '√(' + (-N) + '/' + D + ')') + ' ≤ ' + Y + ' ≤ ' + vmax + '; xét hết khoảng này không có nghiệm nào, nên phương trình vô nghiệm nguyên.' };
    var DS = []; CO.forEach(function(q){ vd(q, [x1, y1], 3).concat(vd([q[0], -q[1]], [x1, y1], 3)).forEach(function(z){ if (z[0] > 0n && z[1] > 0n && !DS.some(function(w){ return w[0] === z[0] && w[1] === z[1]; })) DS.push(z); }); });
    DS.sort(function(p, q){ return p[1] < q[1] ? -1 : p[1] > q[1] ? 1 : 0; });
    return { s: '±(' + X + ' + ' + Y + sq + ') = (u + v' + sq + ')(' + x1 + ' + ' + so(y1) + ')^n, n ∈ ℤ, (u; v) ∈ {' + CO.map(function(q){ return '(' + q[0] + '; ' + q[1] + ')'; }).join(', ') + '}',
      ghi: 'Phương trình Pell tổng quát ' + de + '. ' + ghiCS + ' Định lý Nagell: mỗi lớp nghiệm có một nghiệm với ' + (N > 0n ? '0' : '√(' + (-N) + '/' + D + ')') + ' ≤ ' + Y + ' ≤ ' + vmax + '; xét hết khoảng này được ' + CO.length + ' nghiệm cơ sở (u; v), mọi nghiệm nguyên sinh ra theo công thức trên (đổi dấu ' + Y + ' cũng là nghiệm). Các nghiệm dương nhỏ nhất: ' + dep(DS.slice(0, 6)) + '.' }; }
  function diemNguyenBacHai(eq){ var h = heSoBacHai(eq); if (!h) return null;
    if (h.A === 0n && h.B === 0n && h.C === 0n) { if (h.D === 0n && h.E === 0n) return null; return ptBacNhat(h); }
    if (h.B === 0n && h.D === 0n && h.E === 0n) return ptPell(h);
    return null; }
  /* Mordell y² = x³ + k: tìm chứng minh vô nghiệm (trả lời văn bản) hoặc null */
  function vatCanDongDu(a, b){ for (var m = 2; m <= 300; m++) { var sq = new Uint8Array(m); for (var i = 0; i < m; i++) sq[i * i % m] = 1;
      var am = Number(((a % BigInt(m)) + BigInt(m)) % BigInt(m)), bm = Number(((b % BigInt(m)) + BigInt(m)) % BigInt(m)), co = false;
      for (var x = 0; x < m && !co; x++) if (sq[(x * x % m * x + am * x + bm) % m]) co = true; if (!co) return m; } return null; }
  function khongCoUoc4n3(d){ var n = d; for (var p = 2n; p * p <= n; p++) { if (n % p === 0n) { if (p % 4n === 3n) return false; while (n % p === 0n) n /= p; } } return !(n > 1n && n % 4n === 3n); }
  function chungMinhMordell(k){ var m = vatCanDongDu(0n, k);
    if (m) return 'Xét theo mô-đun ' + m + ': với mọi x, x³ + ' + String(k).replace(/^(\d)/, '$1') + ' không phải số chính phương theo mô-đun ' + m + ' (thử hết ' + m + ' số dư), nên phương trình không có nghiệm nguyên.';
    var S = []; for (var r = 0; r < 16; r++) { var t = Number(((BigInt(r * r * r) + k) % 16n + 16n) % 16n), co = false; for (var yy = 0; yy < 16; yy++) if (yy * yy % 16 === t) co = true; if (co) S.push(r); }
    for (var c = -300n; c <= 300n; c++) { if (c === 0n) continue; var d2 = c * c * c - k; if (d2 < 1n) continue; var d = isqrtB(d2); if (d * d !== d2 || !khongCoUoc4n3(d)) continue;
      var ok = S.length && S.every(function(r){ var q = (BigInt(r * r) - c * BigInt(r) + c * c) % 4n; return (q + 4n) % 4n === 3n; }); if (!ok) continue;
      var cs = String(c).replace('-', '−'), Q = 'x² ' + (c > 0n ? '− ' + c : '+ ' + (-c)) + 'x + ' + (c * c);
      var ds = S.map(function(r){ return r; });
      return 'Viết ' + k + ' = (' + cs + ')³ − ' + d + '². Khi đó y² + ' + (d * d) + ' = x³ + (' + cs + ')³ = (x ' + (c > 0n ? '+ ' + c : '− ' + (-c)) + ')(' + Q + '). '
        + 'Theo mô-đun 16, y² ≡ x³ + ' + k + ' chỉ có thể xảy ra khi x ≡ ' + ds.join(', ') + ' (mod 16); với các số dư này ' + Q + ' ≡ 3 (mod 4). '
        + 'Số ' + Q + ' dương, ≡ 3 (mod 4), nên có một ước nguyên tố p ≡ 3 (mod 4). Khi đó p | y² + ' + (d * d) + ', mà −1 không là bình phương theo mô-đun p, nên p | y và p | ' + d + '. '
        + 'Nhưng ' + d + (d === 1n ? ' không có ước nguyên tố nào' : ' không có ước nguyên tố dạng 4n + 3') + ', mâu thuẫn. Vậy phương trình không có nghiệm nguyên.'; }
    return null; }
  H.diemnguyen = function(p1, p2, p3){ var a, b, B;
    if (/=/.test(String(p1))) { var hs = heSoWeier(p1); if (!hs) { var bh = diemNguyenBacHai(String(p1)); if (bh) return bh;
        throw new Error('Máy giải được các dạng: y^2 = x^3 + a*x + b (đường cong elliptic), a*x + b*y = c (bậc nhất), x^2 − D*y^2 = N (Pell), a*x^2 + b*y^2 = c với a, b > 0; hệ số nguyên. Ví dụ diemnguyen(6x+9y=21), diemnguyen(x^2-61y^2=1).'); } a = hs[0]; b = hs[1]; B = p2; }
    else { a = nguyen(p1); b = nguyen(p2); B = p3; if (a == null || b == null) throw new Error('Cú pháp: diemnguyen(y^2=x^3+a*x+b [, B]) hoặc diemnguyen(a, b [, B]).'); }
    var Bn = B == null ? 1000000 : Number(nguyen(B)); if (!(Bn >= 1 && Bn <= 5000000)) throw new Error('Phạm vi quét B phải từ 1 đến 5·10⁶.');
    var MS = [64, 63, 65, 11], CP = MS.map(function(m){ var o = new Uint8Array(m); for (var i = 0; i < m; i++) o[i * i % m] = 1; return o; });
    var am = MS.map(function(m){ return Number(((a % BigInt(m)) + BigInt(m)) % BigInt(m)); }), bm = MS.map(function(m){ return Number(((b % BigInt(m)) + BigInt(m)) % BigInt(m)); });
    var nghiem = [], ab = BigInt(a), bb = BigInt(b);
    for (var x = -Bn; x <= Bn; x++) { var ok = true;
      for (var j = 0; j < 4 && ok; j++) { var m = MS[j], r = ((x % m) + m) % m; if (!CP[j][(r * r % m * r + am[j] * r + bm[j]) % m]) ok = false; }
      if (!ok) continue; var X = BigInt(x), v = X * X * X + ab * X + bb; if (v < 0n) continue; var yv = isqrtB(v); if (yv * yv === v) nghiem.push([X, yv]); }
    var pt = 'y² = x³' + (a ? (a > 0n ? ' + ' : ' − ') + (a < 0n ? -a : a) + 'x' : '') + (b ? (b > 0n ? ' + ' : ' − ') + (b < 0n ? -b : b) : '');
    var ds = nghiem.map(function(p){ return p[1] === 0n ? '(' + p[0] + '; 0)' : '(' + p[0] + '; ±' + p[1] + ')'; });
    if (!ds.length) { var cm = ab === 0n ? chungMinhMordell(bb) : (function(){ var mm = vatCanDongDu(ab, bb); return mm ? 'Xét theo mô-đun ' + mm + ': với mọi x, x³ + a·x + b không phải số chính phương theo mô-đun ' + mm + ' (thử hết ' + mm + ' số dư), nên phương trình không có nghiệm nguyên.' : null; })();
      if (cm) return { s: 'Không có điểm nguyên (đã chứng minh)', ghi: 'Phương trình ' + pt + '. ' + cm + ' Quét kiểm tra |x| ≤ ' + Bn + ' cũng không thấy nghiệm.' }; }
    return { s: ds.length ? ds.join(', ') : 'Không có điểm nguyên với |x| ≤ ' + Bn, ghi: 'Phương trình ' + pt + ': quét mọi x nguyên với |x| ≤ ' + Bn + ' (lọc thặng dư bình phương theo 64, 63, 65, 11, khai căn đúng bằng số nguyên lớn)' + (ds.length ? ', tìm được ' + nghiem.length + ' giá trị x' : '') + '. Chỉ khẳng định trong phạm vi đã quét; chưa chứng minh không còn nghiệm với |x| lớn hơn (có thể tăng phạm vi bằng tham số cuối, tối đa 5·10⁶).' }; };
  H.mordell = function(k, B){ return H.diemnguyen('0', k, B); };
  /* mod(sum(k!, k, a, b), m): k! chia hết cho m từ một chỉ số K trở đi (K ≤ m), nên chỉ cộng đến K − 1; tính đúng bằng BigInt. */
  /* 15/12/2026 (báo cáo kiểm thử): sum(1/(i*j), i, 1, 3) ra −6/j vì lõi tính tổng coi i là đơn vị ảo. Biến chạy i (hoặc e) được đổi sang tên tạm rồi mới tính */
  boc('sum', function(f, k, a, b){ k = String(k || 'k').trim(); if (k !== 'i' && k !== 'e') return null; f = String(f);
    var ten = ['k', 'q', 'r', 'u', 'w'].filter(function(c){ return !new RegExp('\\b' + c + '\\b').test(f + ' ' + a + ' ' + b); })[0]; if (!ten) return null;
    return H.sum(f.replace(new RegExp('\\b' + k + '\\b', 'g'), ten), ten, a, b); });
  boc('mod', function(a, m){ var t = String(a).replace(/\s+/g, ''), g = /^sum\((?:fact\((\w+)\)|(\w+)!)\,(\w+),([^,]+),([^,]+)\)$/.exec(t); if (!g) return null;
    var k = g[1] || g[2]; if (k !== g[3]) return null; var lo = nguyen(g[4]), hi = nguyen(g[5]), M0 = nguyen(m); if (lo == null || hi == null || M0 == null || M0 <= 0n || lo < 0n) return null;
    var tong = 0n, f = 1n, K = null; for (var i = 1n; i < lo; i++) { f = f * i % M0; if (f === 0n) break; }
    if (lo === 0n) { tong = 1n % M0; lo = 1n; }
    for (var j = lo, n = 0; j <= hi; j++, n++) { if (n > 2000000) return null; f = f * j % M0; if (f === 0n) { K = j; break; } tong = (tong + f) % M0; }
    var ghi = K != null ? k + '! chia hết cho ' + M0 + ' khi ' + k + ' ≥ ' + K + ', nên mọi số hạng từ ' + k + ' = ' + K + ' trở đi đồng dư 0; chỉ cần cộng ' + k + '! với ' + k + ' từ ' + g[4] + ' đến ' + (K - 1n) + ' (tính đúng bằng số nguyên lớn).' : 'Cộng từng số hạng theo mô-đun ' + M0 + ' (tính đúng bằng số nguyên lớn).';
    return { s: String(tong), ghi: ghi }; });
  /* nsolve: tinh chỉnh bằng Newton cho u = f/f' (nghiệm bội của f là nghiệm đơn của u), số chính xác cao; báo bội của nghiệm. */
  var nsolveCu = H.nsolve;
  H.nsolve = function(f, x, x0){ x = (x || 'x').trim(); x0 = x0 == null ? '1' : String(x0); f = String(f); if (/=/.test(f)) { var lr = f.split('='); f = '(' + lr[0] + ')-(' + lr[1] + ')'; }
    var cu = null, loiCu = null; try { cu = nsolveCu.call(H, f, x, x0); } catch (e) { loiCu = e; }
    var v0 = cu ? String(cu.d || cu.s).replace(/^.*≈\s*/, '').trim() : x0;
    var df = thu(function(){ return B.N('diff(' + f + ',' + x + ')').toString(); }); if (!df) { if (cu) return cu; throw loiCu; }
    var u = '(' + vao(f) + ')/(' + vao(df) + ')';
    /* nghiệm thật thì bước Newton f/f′ dần về 0; với phương trình vô nghiệm (1/x = 0, e^(−x) = 0) |f| nhỏ dần nhưng bước Newton không nhỏ đi: loại (15/12/2026) */
    var loiVN = new Error('Không tìm được nghiệm: |f| nhỏ dần nhưng bước Newton f/f′ không tiến về 0 (x chạy ra xa, không hội tụ). Phương trình có thể vô nghiệm; thử đổi điểm đầu.');
    var tot = function(z){ if (z == null || !isFinite(+z)) return false; var o = {}; o[x] = String(z); var q = thu(function(){ return M('soCao').tinh(u, o, 40); });
      return !(q != null && isFinite(+q) && Math.abs(+q) > 1e-12 * Math.max(1, Math.abs(+z))) && Math.abs(+z) < 1e30; };
    var cuOK = cu && tot(v0); if (cu && !cuOK) { cu = null; loiCu = loiVN; }
    var d2 = thu(function(){ return B.N('diff(' + f + ',' + x + ',2)').toString(); }), t0 = Date.now();
    var r = d2 ? thu(function(){ var z = vao(v0), cs = 50;
      var tg = function(e, zz){ var oo = {}; oo[x] = zz; return M('soCao').tinh(e, oo, cs); };
      for (var it = 0; it < 80 && Date.now() - t0 < 4000; it++) { var F0 = tg(vao(f), z); if (+F0 === 0) return z;
        var F1 = tg(vao(df), z), F2 = tg(vao(d2), z); if (+F1 === 0) return null;
        var st = M('soCao').tinh('(' + F0 + ')*(' + F1 + ')/((' + F1 + ')^2-(' + F0 + ')*(' + F2 + '))', {}, cs);
        var zn = M('soCao').tinh('(' + z + ')-(' + st + ')', {}, cs); if (!isFinite(+zn)) return null;
        if (Math.abs(+st) <= 1e-40 * Math.max(1e-30, Math.abs(+zn))) return zn; z = zn; }
      return z; }) : null;
    var giaF = function(z){ var o = {}; o[x] = z; return thu(function(){ return M('soCao').tinh(vao(f), o, 40); }); };
    if (r && !tot(r)) r = null;
    if (!r) { if (cu) return cu; throw loiCu || loiVN; }
    var fq = Math.abs(+r) < 1e-25 ? [0, 1] : phanSoGan(+r, 1000), dung = null;
    if (fq && Math.abs(+r - fq[0] / fq[1]) < 1e-25 * Math.max(1, Math.abs(+r))) { var zt = fq[1] === 1 ? String(fq[0]) : fq[0] + '/' + fq[1], fz = giaF(zt); if (fz != null && +fz === 0) dung = zt; }
    if (!dung) { var fr = giaF(r); if (fr == null || !(Math.abs(+fr) < 1e-20)) { if (cu) return cu; throw loiCu || new Error('Không hội tụ, đổi điểm đầu'); } }
    var boi = 1, z0 = dung || r; for (var k = 1; k <= 12; k++) { var dk = thu(function(){ return M('soCao').daoHam(vao(f), x, z0, k, 30, 3000); }); if (dk == null) { boi = null; break; } if (Math.abs(+dk) > 1e-15) { boi = k; break; } }
    var ghiBoi = boi && boi > 1 ? ' (nghiệm bội ' + boi + ': f và các đạo hàm đến cấp ' + (boi - 1) + ' bằng 0 tại đây, đạo hàm cấp ' + boi + ' khác 0)' : '';
    if (dung) return { s: x + ' = ' + dung + ghiBoi, d: null, ghi: 'Tìm nghiệm bằng phương pháp Newton cho f/f′ (hội tụ bậc hai cả với nghiệm bội), số chính xác cao; thay ' + x + ' = ' + dung + ' vào f được đúng 0' + ghiBoi + '.' };
    var t = catSo(r, 30); return { s: x + ' ≈ ' + t + ghiBoi, d: x + ' ≈ ' + t, ghi: 'Tìm nghiệm bằng phương pháp Newton cho f/f′ (hội tụ bậc hai cả với nghiệm bội), số chính xác cao 40 chữ số; |f| tại nghiệm < 10⁻²⁰' + ghiBoi + '. Đây là kết luận từ tính số.' }; };
  /* dhd(f, x, a): khi công thức đạo hàm không tính được tại a (chia cho 0, như √(x²) có điểm góc), dùng định nghĩa:
     f phải xác định tại a, rồi lấy giới hạn hai phía của (f(x) − f(a))/(x − a). */
  var dhdCu = H.dhd;
  H.dhd = function(f, x, a, k){ x = (x || 'x').trim(); a = a == null ? '0' : String(a).trim(); var loiCu = null;
    var khongTron = /\babs\(|\bsqrt\(|\^\s*\(?\s*-?\d+\s*\/|\bcbrt\(/.test(f) && (k == null || +k === 1 || (+k >= 2 && +k <= 8)); // cấp 2…8 cũng phải qua bước kiểm sai phân bên dưới (vòng 16)
    try { var r0 = dhdCu.apply(H, arguments); if (!khongTron && r0 && typeof r0.s === 'string' && !/NaN|Infinity|undefined|∞/.test(r0.s)) return r0; } catch (e) { loiCu = e; r0 = null; }
    var traCu = function(){ if (r0 && typeof r0.s === 'string' && !/NaN|Infinity|undefined|∞/.test(r0.s)) return r0; if (loiCu) throw loiCu; throw new Error('Chưa tính được đạo hàm tại điểm này.'); };
    /* cấp k ≥ 2 của hàm có trị tuyệt đối, căn, lũy thừa phân số (báo cáo vòng 16: dhd(x³·|x|; x; 0; 4) ra 0, đúng là không tồn tại vì f⁽⁴⁾ = 24·sign x).
       Nếu f⁽ᵏ⁾(a) tồn tại thì f(a + t) = Pₖ(t) + o(tᵏ) (Taylor dạng Peano), nên sai phân cấp k một phía Δₕᵏf(a)/hᵏ = Σ (−1)^(k−j)·C(k, j)·f(a + jh)/hᵏ
       dần tới f⁽ᵏ⁾(a) khi h → 0⁺ và cả khi h → 0⁻. Tính hai phía bằng số 120 chữ số tại |h| = 10⁻⁶ và 10⁻¹²: hiệu hai phía không giảm về 0 thì f⁽ᵏ⁾(a) không tồn tại. */
    if (k != null && +k >= 2 && +k <= 8 && /\babs\(|\bsqrt\(|\^\s*\(?\s*-?\d+\s*\/|\bcbrt\(/.test(f)) {
      var kk = +k, fv = vao(f), re = new RegExp('\\b' + x + '\\b', 'g'), Ck = [1]; for (var jj = 1; jj <= kk; jj++) Ck.push(Ck[jj - 1] * (kk - jj + 1) / jj);
      var saiPhan = function(h){ var tg = []; for (var j = 0; j <= kk; j++) tg.push('(' + ((kk - j) % 2 ? -Ck[j] : Ck[j]) + ')*(' + fv.replace(re, '((' + vao(a) + ')+' + j + '*(' + h + '))') + ')');
        var q = thu(function(){ return M('soCao').tinh('(' + tg.join('+') + ')/(' + h + ')^' + kk, {}, 120); }); return q == null || !/\d/.test(q) ? null : thu(function(){ return B.math.bignumber(q); }); };
      var hieu = ['1e-6', '1e-12'].map(function(h){ var p = saiPhan(h), m2 = saiPhan('-' + h); return p == null || m2 == null ? null : { d: thu(function(){ return p.minus(m2).abs(); }), p: p, m: m2 }; });
      if (hieu[0] && hieu[1] && hieu[0].d && hieu[1].d && thu(function(){ return hieu[1].d.gt(B.math.bignumber('1e-6').times(B.math.max(1, hieu[1].p.abs()))) && hieu[1].d.gte(hieu[0].d.times(0.1)); }) === true) {
        var tp = function(t){ return catSo(t.toString(), 8); };
        return { s: 'Không tồn tại', ghi: 'Đạo hàm cấp ' + kk + ' của f tại ' + x + ' = ' + a + ' không tồn tại: nếu có thì sai phân cấp ' + kk + ' một phía Δₕ^' + kk + 'f(' + a + ')/h^' + kk + ' phải dần tới cùng một số khi h → 0⁺ và h → 0⁻ (khai triển Taylor dạng Peano), nhưng tại |h| = 10⁻¹² hai phía cho ≈ ' + tp(hieu[1].p) + ' và ≈ ' + tp(hieu[1].m) + ', không xích lại khi h giảm (kiểm bằng số 120 chữ số).' }; } }
    if (k != null && +k !== 1) { if (loiCu) throw loiCu; return r0; }
    // lũy thừa mẫu 3 hiểu theo số thực: b^(m/3) = cbrt(b)^m (căn bậc ba của số âm là số âm)
    f = String(f).replace(/(\b[a-z]\w*|\d+(?:\.\d+)?|\((?:[^()]|\([^()]*\))*\))\s*\^\s*\(\s*(-?\d+)\s*\/\s*3\s*\)/g, function(t, bb, m){ return +m === 1 ? 'cbrt(' + bb + ')' : 'cbrt(' + bb + ')^(' + m + ')'; });
    var o = {}; o[x] = vao(a); var fa = thu(function(){ return M('soCao').tinh(vao(f), o, 30); });
    var gt = function(e, phia){ return thu(function(){ return M('chuoi').gioiHan(vao(e), x, vao(a), phia, 4000); }); };
    var ten = function(L){ return !L ? '?' : L.loai === 'huuHan' ? ra(L.s) : L.loai === '+inf' ? '+∞' : L.loai === '-inf' ? '−∞' : 'không tồn tại'; };
    if (fa == null || !isFinite(+fa)) { var Lt = gt(f, '-'), Lp = gt(f, '+');
      var them = Lt && Lp ? (Lt.loai === 'huuHan' && Lp.loai === 'huuHan' && Lt.s === Lp.s ? ' (f có giới hạn ' + ra(Lt.s) + ' khi ' + x + ' → ' + a + '; nếu bổ sung f(' + a + ') bằng giá trị này thì cần xét lại)' : ' (f còn không có giới hạn tại ' + a + ': giới hạn trái ' + ten(Lt) + ', giới hạn phải ' + ten(Lp) + ', nên không thể bổ sung giá trị để f liên tục)') : '';
      return { s: 'Không tồn tại', ghi: 'f không xác định tại ' + x + ' = ' + a + ' nên không có đạo hàm tại điểm này' + them + '.' }; }
    var fas = thu(function(){ return B.N('simplify(' + B.nerdamer('(' + f + ')', (function(){ var q = {}; q[x] = '(' + a + ')'; return q; })()).toString() + ')').toString(); });
    if (!fas || /NaN|Infinity|undefined/.test(fas)) fas = fa;
    var q = '((' + f + ')-(' + fas + '))/(' + x + '-(' + a + '))', Dt = gt(q, '-'), Dp = gt(q, '+');
    if (!Dt || !Dp) return traCu();
    var cach = (r0 ? 'Hàm có căn, trị tuyệt đối hoặc lũy thừa phân số nên kiểm theo định nghĩa:' : 'Công thức đạo hàm không dùng được tại ' + x + ' = ' + a + ' (chia cho 0), nên tính theo định nghĩa:') + ' f′(' + a + ') = lim (f(' + x + ') − f(' + a + '))/(' + (/^-/.test(a) ? x + ' + ' + a.slice(1) : x + ' − ' + a) + ') khi ' + x + ' → ' + a + '. ';
    if (Dt.loai === 'huuHan' && Dp.loai === 'huuHan' && (Dt.s === Dp.s || thu(function(){ return +M('soCao').tinh('(' + Dt.s + ')-(' + Dp.s + ')', {}, 30) === 0; }))) { var o2 = kq(Dt.s); o2.ghi = cach + 'Giới hạn hai phía bằng nhau, bằng ' + ra(Dt.s) + '.'; if (r0 && typeof r0.s === 'string' && r0.s === o2.s) return r0; return o2; }
    if (/inf$/.test(Dt.loai) && Dt.loai === Dp.loai) return { s: 'Không tồn tại', ghi: cach + 'Hai phía đều bằng ' + ten(Dt) + ': đạo hàm vô cực (tiếp tuyến thẳng đứng tại ' + x + ' = ' + a + '), nên f không có đạo hàm hữu hạn tại điểm này.' };
    return { s: 'Không tồn tại', ghi: cach + 'Đạo hàm trái = ' + ten(Dt) + ', đạo hàm phải = ' + ten(Dp) + ', khác nhau nên f không khả vi tại ' + x + ' = ' + a + '.' }; };
  H.diffat = H.dhd; H.daohamtai = H.dhd;
  /* dhan(F, x, y [, x0, y0 [, cấp]]): đạo hàm hàm ẩn y(x) xác định bởi F(x, y) = 0 (hoặc vế trái = vế phải).
     y' = −F_x/F_y; y'' = −(F_xx·F_y² − 2F_xy·F_x·F_y + F_yy·F_x²)/F_y³. Có điểm thì kiểm điểm nằm trên đường cong và F_y ≠ 0. */
  H.dhan = function(F, x, y, x0, y0, cap){
    if (F == null) throw new Error('Cú pháp: dhan(x^3+y^3=3*x*y, x, y) hoặc dhan(x^3+y^3=3*x*y, x, y, 3/2, 3/2) hoặc thêm cấp 2.');
    F = String(F).trim(); if (x != null && !/^[a-z]\w*$/i.test(String(x).trim())) { cap = x0; y0 = y; x0 = x; x = 'x'; y = 'y'; }
    x = (x || 'x').trim(); y = (y || 'y').trim(); cap = cap == null ? 1 : +String(cap).trim(); if (cap !== 1 && cap !== 2) throw new Error('dhan chỉ tính cấp 1 hoặc 2.');
    var vt = F.split(/(?<![<>!=])=(?!=)/); if (vt.length > 2) throw new Error('Phương trình chỉ được có một dấu =.');
    var G = vt.length === 2 ? '(' + vt[0] + ')-(' + vt[1] + ')' : F;
    var N = function(t){ return B.N(t).toString(); }, sp = function(t){ return N('simplify(' + t + ')'); };
    var Fx = sp('diff(' + G + ',' + x + ')'), Fy = sp('diff(' + G + ',' + y + ')');
    if (Fy === '0') throw new Error('F không chứa ' + y + ' nên không xác định hàm ẩn ' + y + '(' + x + ').');
    var bt = cap === 1 ? '-(' + Fx + ')/(' + Fy + ')' : (function(){ var Fxx = sp('diff(' + Fx + ',' + x + ')'), Fxy = sp('diff(' + Fx + ',' + y + ')'), Fyy = sp('diff(' + Fy + ',' + y + ')');
      return '-((' + Fxx + ')*(' + Fy + ')^2-2*(' + Fxy + ')*(' + Fx + ')*(' + Fy + ')+(' + Fyy + ')*(' + Fx + ')^2)/(' + Fy + ')^3'; })();
    var cthuc = cap === 1 ? "y' = −F_x/F_y với F_x = " + Fx + ', F_y = ' + Fy : "y'' = −(F_xx·F_y² − 2F_xy·F_x·F_y + F_yy·F_x²)/F_y³ với F_x = " + Fx + ', F_y = ' + Fy;
    cthuc = cthuc.replace(/\blog\(/g, 'ln(');
    // viết gọn −F_x/F_y: khai triển tử, mẫu; chia cho ước chung (đa thức); đưa dấu trừ của mẫu lên tử
    var gon = function(tu, mau){ var u = thu(function(){ return N('expand(' + tu + ')'); }), w = thu(function(){ return N('expand(' + mau + ')'); }); if (!u || !w) return null;
      var c = thu(function(){ return N('gcd(' + u + ',' + w + ')'); }); if (c && c !== '1' && c !== '0') { var u2 = thu(function(){ return N('expand(divide(' + u + ',' + c + '))'); }), w2 = thu(function(){ return N('expand(divide(' + w + ',' + c + '))'); }); if (u2 && w2 && !/divide/.test(u2 + w2)) { u = u2; w = w2; } }
      if (/^-/.test(w)) { u = N('expand(-(' + u + '))'); w = N('expand(-(' + w + '))'); }
      var don = function(t, dauDuoc){ var d = 0; for (var i = 0; i < t.length; i++) { var ch = t[i]; if (ch === '(') d++; else if (ch === ')') d--; else if (!d && (ch === '+' || (ch === '-' && !(i === 0 && dauDuoc) && !/[\^*\/(e]$/.test(t.slice(0, i))))) return false; } return true; };
      return w === '1' ? u : (don(u, true) ? u : '(' + u + ')') + '/' + (don(w, false) && !/[*\/]/.test(w) ? w : '(' + w + ')'); };
    if (x0 == null || y0 == null) { var g = (cap === 1 ? gon('-(' + Fx + ')', Fy) : null) || sp(bt), o = kq(vao(g)); o.d = null; o.ghi = 'Đạo hàm hàm ẩn (F = ' + G.replace(/\blog\(/g, 'ln(') + ' = 0): ' + cthuc + '. Công thức đúng tại các điểm có F_y ≠ 0.'; return o; }
    x0 = String(x0).trim(); y0 = String(y0).trim(); var thay = function(t){ var q = {}; q[x] = '(' + x0 + ')'; q[y] = '(' + y0 + ')'; return B.N('simplify(' + B.nerdamer(t, q).toString() + ')').toString(); };
    var o1 = {}; o1[x] = vao(x0); o1[y] = vao(y0); var so = function(t){ var v = thu(function(){ return M('soCao').tinh(vao(t), o1, 40); }); return v == null ? null : +v; };
    var Gv = thu(function(){ return thay(G); }), Gs = so(G); if (!(Gv === '0' || (Gs != null && Math.abs(Gs) < 1e-30) || (Gv == null && Gs === null && false)))
      throw new Error('Điểm (' + x0 + '; ' + y0 + ') không nằm trên đường cong: thay vào F được ' + (Gv || Gs) + ' ≠ 0.');
    var Fyv = thu(function(){ return thay(Fy); }), Fyn = so(Fy);
    if (Fyv === '0' || (Fyn != null && Math.abs(Fyn) < 1e-30)) { var Fxv = thu(function(){ return thay(Fx); });
      return { s: 'Không tồn tại', ghi: 'Tại (' + x0 + '; ' + y0 + ') có F_y = 0' + (Fxv === '0' ? ' và F_x = 0: điểm kì dị của đường cong, phương trình không xác định duy nhất một hàm khả vi ' + y + '(' + x + ') quanh điểm này' : ' và F_x = ' + Fxv + ' ≠ 0: tiếp tuyến thẳng đứng, ' + y + "' không hữu hạn") + '.' }; }
    var v = thu(function(){ return thay(bt); }); if (!v || /NaN|Infinity|undefined/.test(v)) throw new Error('Chưa tính được đạo hàm tại điểm này.');
    var o2 = kq(vao(v)); o2.ghi = 'Điểm (' + x0 + '; ' + y0 + ') nằm trên đường cong (F = 0) và F_y ≠ 0. ' + cthuc + '.'; return o2; };
  H.daohaman = H.dhan; H.implicitdiff = H.dhan;
  /* gtnn(f) / gtln(f): giá trị nhỏ nhất, lớn nhất của hàm một biến trên ℝ; gtnn(f; a; b) trên đoạn [a; b].
     Lấy mẫu dày (số thực 64 bit) để tìm vùng cực trị, rồi giải f′ = 0 bằng số chính xác cao 40 chữ số quanh từng ứng viên.
     Trên ℝ: kiểm giới hạn ở ±∞ trước (dần tới −∞ thì không có GTNN); vùng lấy mẫu nở dần tới khi cực trị tốt nhất nằm xa biên.
     Kết luận trên ℝ là kết luận từ tính số (lấy mẫu không chứng minh được là không còn điểm tốt hơn ngoài vùng đã xét). */
  H.cucTri = function(f, a, b, kieu){ f = String(f).trim(); var vs = B.vars(f); if (vs.length !== 1) throw new Error('gtnn(f) / gtln(f): f phải là hàm một biến, ví dụ gtnn(x^4/100-cos(x)); trên đoạn: gtnn(f; a; b).');
    var amGon = function(t){ return thu(function(){ return B.N('simplify(-(' + ra(t) + '))').toString(); }) || '-(' + ra(t) + ')'; };
    var x = vs[0], lon = kieu === 'max', g = lon ? '-(' + f + ')' : f, ten = lon ? 'lớn nhất' : 'nhỏ nhất';
    var cg; try { cg = B.math.compile(vao(f).replace(/\bln\(/g, 'log(')); } catch (e) { throw new Error('Không đọc được hàm số.'); }
    var m = function(z){ var o = {}; o[x] = z; var v; try { v = cg.evaluate(o); } catch (e) { return NaN; } v = typeof v === 'number' ? v : NaN; return lon ? -v : v; };
    var coDoan = a != null && b != null, A, Bb, ghiBien = '', R = 10;
    if (coDoan) { A = +soThuc(vao(String(a).trim()), 20); Bb = +soThuc(vao(String(b).trim()), 20); if (!isFinite(A) || !isFinite(Bb) || !(Bb > A)) throw new Error('Đoạn [a; b] không hợp lệ.'); }
    else { var gh2 = ['inf', '-inf'].map(function(d){ return thu(function(){ return M('chuoi').gioiHan(vao(g), x, d, undefined, 3000); }); });
      for (var q = 0; q < 2; q++) if (gh2[q] && gh2[q].loai === '-inf') return { s: 'Không có giá trị ' + ten, ghi: 'f dần tới ' + (lon ? '+∞' : '−∞') + ' khi ' + x + ' → ' + (q ? '−∞' : '+∞') + ', nên f không có giá trị ' + ten + ' trên ℝ.' };
      ghiBien = gh2.map(function(t, q){ var d = x + ' → ' + (q ? '−∞' : '+∞'); if (!t) return 'chưa xác định được giới hạn khi ' + d;
        var L = t.loai === 'huuHan' ? (lon ? amGon(t.s) : ra(t.s)) : t.loai === '+inf' ? (lon ? '−∞' : '+∞') : t.loai === '-inf' ? (lon ? '+∞' : '−∞') : 'không tồn tại'; return 'f → ' + L + ' khi ' + d; }).join(', '); }
    var ungVien = function(lo, hi){ var N = Math.min(200001, Math.max(20001, Math.ceil((hi - lo) * 200))), h = (hi - lo) / (N - 1), ds = [], vPrev = m(lo), vCur = m(lo + h);
      if (coDoan) ds.push({ x: lo, v: vPrev, bien: true });
      /* biên miền xác định (báo cáo vòng 15): gtnn(√x; −5; 5) đạt 0 tại x = 0, ở đó điểm mẫu bên trái không xác định nên phép so ba điểm bỏ sót.
         Chia đôi giữa điểm xác định và điểm không xác định để tìm biên, làm tròn về phân số p/q (q ≤ 1000) khi khớp; f không xác định tại biên thì bỏ (giới hạn một phía đã xét ở bước điểm kỳ dị). */
      var bienMien = function(zIn, zOut){ for (var it = 0; it < 90; it++) { var c = (zIn + zOut) / 2; if (isFinite(m(c))) zIn = c; else zOut = c; }
        var fr = phanSoGan(zIn, 1000), khop = !!(fr && Math.abs(zIn - fr[0] / fr[1]) < 1e-9 * Math.max(1, Math.abs(zIn))), zt = khop ? fr[0] / fr[1] : zIn; var vt = m(zt); if (isFinite(vt)) ds.push({ x: zt, xs: khop ? (fr[1] === 1 ? String(fr[0]) : fr[0] + '/' + fr[1]) : null, v: vt, bien: true }); };
      for (var i = 1; i < N - 1; i++) { var z = lo + (i + 1) * h, vNext = m(z); if (isFinite(vCur) && vCur <= vPrev && vCur <= vNext) ds.push({ x: lo + i * h, v: vCur });
        if (isFinite(vCur) && !isFinite(vPrev) && !(vPrev === -Infinity)) bienMien(lo + i * h, lo + (i - 1) * h); if (isFinite(vCur) && !isFinite(vNext) && !(vNext === -Infinity)) bienMien(lo + i * h, z);
        vPrev = vCur; vCur = vNext; }
      if (coDoan) ds.push({ x: hi, v: m(hi), bien: true });
      return { ds: ds.filter(function(t){ return isFinite(t.v); }).sort(function(p, r){ return p.v - r.v; }).slice(0, 8), h: h }; };
    /* Điểm f không bị chặn (báo cáo vòng 14, 15/12/2026): gtnn(1/x; −1; 1) không có GTNN vì 1/x → −∞ khi x → 0⁻, gtln(1/x²; −1; 1) không có GTLN.
       Dò điểm kỳ dị bằng lấy mẫu (như phần tích phân), xác định vị trí đúng (hữu tỉ, bội hữu tỉ của π) rồi lấy giới hạn một phía đúng của g;
       vị trí không viết được dạng đúng thì tìm bằng Newton 40 chữ số trên 1/g và so g(c ± 1e−10), g(c ± 1e−20) (kết luận từ tính số).
       Đầu mút mà f không xác định thì xét giới hạn từ phía trong đoạn. */
    var vaoG = vao(g), noiXet = coDoan ? ' trên đoạn [' + String(a).trim() + '; ' + String(b).trim() + ']' : ' trên ℝ';
    var khongChan = function(c, phia, soHoc){ c = String(c).replace(/\bpi\b/g, 'π'); var mui = phia === '+' ? '⁺' : '⁻';
      return { s: 'Không có giá trị ' + ten, ghi: 'f dần tới ' + (lon ? '+∞' : '−∞') + ' khi ' + x + ' → ' + c + mui + ', nên f không có giá trị ' + ten + noiXet + '.' + (soHoc ? ' (Vị trí ' + x + ' ≈ ' + c + ' và chiều dần tới vô cực là kết luận từ tính số 50 chữ số.)' : '') }; };
    var xetKyDi = function(A0, B0){
      if (coDoan) { var dm = [[String(a).trim(), A0, '+'], [String(b).trim(), B0, '-']];
        for (var q = 0; q < 2; q++) { var e0 = dm[q][1], vIn = m(e0 + (q ? -1 : 1) * 1e-9 * (B0 - A0));
          if (isFinite(m(e0)) && !(Math.abs(vIn) > 1e6)) continue;
          var Le = thu(function(){ return M('chuoi').gioiHan(vaoG, x, vao(dm[q][0]), dm[q][2], 3000); }); if (Le && Le.loai === '-inf') return khongChan(dm[q][0], dm[q][2]); } }
      var mh = mauHam(vaoG.replace(/\bln\(/g, 'log('), x, A0, B0); if (!mh || !mh.ung.length) return null;
      for (var u = 0; u < mh.ung.length; u++) { var c0 = mh.ung[u]; { var cq = boQuanh(mh.g, c0, 2 * mh.h), dinh = function(d){ var w = 0; [-1, 1].forEach(function(sg){ var v; try { v = Math.abs(mh.g(cq + sg * d)); } catch (e) { v = Infinity; } w = Math.max(w, isFinite(v) ? v : Infinity); }); return w; };
          var s1 = dinh(1e-3 * mh.h), s2 = dinh(1e-9 * mh.h); if (isFinite(s2) && !(s2 - s1 > 1e-3 * Math.max(1, s1))) continue; } // đỉnh trơn: |f| không tăng khi tiến sát, không phải điểm f không bị chặn (tránh gọi giới hạn đúng vô ích)
        var c = viTriDung(mh.g, c0, mh.h, A0, B0), i;
        if (c != null) { for (i = 0; i < 2; i++) { var ph = i ? '-' : '+', Lf = thu(function(){ return M('chuoi').gioiHan(vaoG, x, c, ph, 3000); }); if (Lf && Lf.loai === '-inf') return khongChan(c, ph); } continue; }
        var cs = thu(function(){ return M('soCao').nghiem('1/(' + vaoG + ')', x, String(boQuanh(mh.g, c0, 2 * mh.h)), null, null, 40, 3000); });
        if (typeof cs !== 'string' || !/\d/.test(cs) || !(+cs > A0 && +cs < B0)) continue;
        for (i = 0; i < 2; i++) { var sg = i ? '-' : '+', vv = [];
          for (var e = 0; e < 2; e++) { var bien = {}; bien[x] = '(' + cs + ')' + sg + (e ? '1e-20' : '1e-10'); var t = thu(function(){ return M('soCao').tinh(vaoG, bien, 50, 2000); }); if (typeof t !== 'string' || !/\d/.test(t)) break; vv.push(t); }
          if (vv.length < 2 || vv[0][0] !== '-' || vv[1][0] !== '-') continue;
          var l1 = log10Chuoi(vv[0]), l2 = log10Chuoi(vv[1]); if (isFinite(l1) && isFinite(l2) && l1 > 6 && l2 > l1 + 3) return khongChan(catSo(cs, 20), sg, true); } }
      return null; };
    var kyDi = coDoan ? xetKyDi(A, Bb) : null; if (kyDi) return kyDi;
    var uv;
    if (coDoan) uv = ungVien(A, Bb);
    else for (;;) { uv = ungVien(-R, R); uv.ds = uv.ds.filter(function(t){ return Math.abs(t.x) < 0.999 * R; }); if ((uv.ds.length && Math.abs(uv.ds[0].x) < 0.5 * R) || R >= 1e5) break; R *= 10; }
    if (!coDoan) { kyDi = xetKyDi(-R, R); if (kyDi) return kyDi; }
    /* hàm dao động không bị chặn trên ℝ (báo cáo vòng 15): x·sin x không có GTNN, nhưng giới hạn ở ±∞ không tồn tại nên bước trên không kết luận được.
       Lấy mẫu trên [−10^k; 10^k], k = 3…7: giá trị nhỏ nhất cứ giảm (mỗi lần gấp ít nhất 1,5 lần, âm) thì kết luận f không bị chặn (kết luận từ tính số). */
    if (!coDoan && gh2.some(function(t){ return !t || t.loai === 'khongTonTai'; })) { var mins = [];
      for (var Rk = 1e3; Rk <= 1e7; Rk *= 10) { var Nk = 200001, hk = 2 * Rk / (Nk - 1), mn = Infinity, xm = 0; for (var kk = 0; kk < Nk; kk++) { var zk = -Rk + kk * hk, vk = m(zk); if (vk < mn) { mn = vk; xm = zk; } } mins.push({ R: Rk, v: mn, x: xm }); }
      if (mins.every(function(t, i){ return isFinite(t.v) && t.v < 0 && (i === 0 || t.v < 1.5 * mins[i - 1].v); })) { var hien = function(t){ return catSo(String(lon ? -t.v : t.v), 6); };
        return { s: 'Không có giá trị ' + ten, ghi: 'f không bị chặn ' + (lon ? 'trên' : 'dưới') + ' trên ℝ: lấy mẫu trên [−10^k; 10^k] (k = 3, …, 7), giá trị ' + ten + ' tìm được lần lượt ≈ ' + mins.map(hien).join('; ') + ' (đạt gần x ≈ ' + catSo(String(mins[mins.length - 1].x), 8) + '), ' + (lon ? 'tăng' : 'giảm') + ' không dừng, nên f không có giá trị ' + ten + ' trên ℝ (kết luận từ tính số).' }; } }
    // không có điểm cực tiểu bên trong, hoặc giới hạn hữu hạn ở ±∞ nhỏ hơn: cận dưới không đạt
    var ghHH = coDoan ? [] : gh2.map(function(t, q){ return t && t.loai === 'huuHan' ? { L: t.s, v: +thu(function(){ return M('soCao').tinh(t.s, {}, 30); }), d: q ? '−∞' : '+∞' } : null; }).filter(function(t){ return t && isFinite(t.v); });
    var khongDat = function(t){ var Lv = lon ? amGon(t.L) : ra(t.L); return { s: 'Không có giá trị ' + ten, ghi: 'f ' + (lon ? 'tăng' : 'giảm') + ' dần tới ' + Lv + ' khi ' + x + ' → ' + t.d + ' nhưng không đạt giá trị này, nên không có giá trị ' + ten + '; cận ' + (lon ? 'trên' : 'dưới') + ' đúng là ' + Lv + '.' + (uv.ds.length ? '' : ' (Lấy mẫu trên [−' + R + '; ' + R + '] không thấy cực trị bên trong.)') }; };
    if (!uv.ds.length) { if (ghHH.length) return khongDat(ghHH.sort(function(p, r){ return p.v - r.v; })[0]); throw new Error('Không tìm được cực trị trong vùng đã xét [−' + R + '; ' + R + '].'); }
    var dg = thu(function(){ return B.N('diff(' + g + ',' + x + ')').toString(); });
    var tinhG = function(z){ var o = {}; o[x] = z; return thu(function(){ return M('soCao').tinh(vao(g), o, 40); }); };
    var nghiNgo = [];
    var kq = uv.ds.map(function(t){ if (t.bien || !dg) { var xb = t.xs || String(t.x), vb = tinhG(xb); return vb == null || !/\d/.test(vb) ? null : { x: xb, v: vb, bien: t.bien }; }
      var z = thu(function(){ return M('soCao').nghiem(vao(dg), x, null, String(t.x - 1.5 * uv.h), String(t.x + 1.5 * uv.h), 40, 3000); });
      if (z == null) { var o0 = {}; o0[x] = '0'; if (Math.abs(t.x) <= 1.5 * uv.h && thu(function(){ return M('soCao').tinh(vao(dg), o0, 30); }) === '0') z = '0'; }
      if (z == null) { var lo3 = t.x - 1.5 * uv.h, hi3 = t.x + 1.5 * uv.h; for (var it = 0; it < 200; it++) { var u1 = lo3 + (hi3 - lo3) / 3, u2 = hi3 - (hi3 - lo3) / 3; if (m(u1) <= m(u2)) hi3 = u2; else lo3 = u1; } // điểm góc (f′ không xác định): tìm tam phân
        var zc = (lo3 + hi3) / 2, frc = phanSoGan(zc, 1000); z = frc && Math.abs(zc - frc[0] / frc[1]) < 1e-9 * Math.max(1, Math.abs(zc)) ? (frc[1] === 1 ? String(frc[0]) : frc[0] + '/' + frc[1]) : String(zc); }
      var vz = tinhG(z); if (vz == null) nghiNgo.push(z); return vz == null ? null : { x: z, v: vz }; }).filter(Boolean);
    /* cực tiểu mẫu hội tụ về điểm f không xác định (ln|x| trên [−1; 2], điểm 0 không rơi vào lưới mẫu): xét giới hạn một phía đúng tại đó */
    for (var nn = 0; nn < nghiNgo.length; nn++) for (var sp = 0; sp < 2; sp++) { var phN = sp ? '-' : '+', zN = nghiNgo[nn], LN = thu(function(){ return M('chuoi').gioiHan(vaoG, x, zN, phN, 3000); }); if (LN && LN.loai === '-inf') return khongChan(zN, phN); }
    if (!kq.length && ghHH && ghHH.length) return khongDat(ghHH.sort(function(p, r){ return p.v - r.v; })[0]);
    if (!kq.length) throw new Error('Chưa tìm được cực trị một cách tin cậy.');
    kq.sort(function(p, r){ return +p.v - +r.v; }); var tot = kq[0], cung = [];
    /* Hàm đạt cực trị trên cả một đoạn (ví dụ |x − 2| + |x − 5| nhỏ nhất trên [2; 5]): gom các điểm mẫu liên tiếp cùng đạt giá trị tốt nhất thành đoạn,
       tìm hai đầu mút bằng chia đôi, làm tròn về phân số p/q (q ≤ 1000) khi khớp, rồi kiểm lại bằng số chính xác cao 40 chữ số tại hai đầu mút và 5 điểm bên trong. */
    var doan = (function(){ var tv = +tot.v; if (!isFinite(tv)) return [];
      var lo = coDoan ? A : -R, hi = coDoan ? Bb : R, N = Math.min(200001, Math.max(20001, Math.ceil((hi - lo) * 200))), h = (hi - lo) / (N - 1), tol = 1e-12 * Math.max(1, Math.abs(tv));
      var trong = function(z){ var v = m(z); return isFinite(v) && Math.abs(v - tv) <= tol; };
      var bang = function(z){ var o = {}; o[x] = String(z); var d = thu(function(){ return M('soCao').tinh(vao('(' + g + ')-(' + tot.v + ')'), o, 40); }); return d != null && Math.abs(+d) <= 1e-30 * Math.max(1, Math.abs(tv)); };
      var chot = function(z){ for (var q = 1; q <= 1000; q++) { var p = Math.round(z * q); if (Math.abs(z - p / q) < 1e-9 * Math.max(1, Math.abs(z))) { var t = q === 1 ? String(p) : p + '/' + q; return bang(t) ? t : null; } } return null; };
      var ria = function(vIn, vOut){ for (var it = 0; it < 80; it++) { var c = (vIn + vOut) / 2; if (trong(c)) vIn = c; else vOut = c; } return vIn; };
      var co = new Array(N), ra2 = [];
      for (var k = 0; k < N; k++) co[k] = trong(lo + k * h);
      for (k = 0; k < N && ra2.length < 3;) { if (!co[k]) { k++; continue; } var j = k; while (j + 1 < N && co[j + 1]) j++;
        if (j - k >= 4) { var zL = k === 0 ? lo : ria(lo + k * h, lo + (k - 1) * h), zR = j === N - 1 ? hi : ria(lo + j * h, lo + (j + 1) * h), ok = true;
          for (var t = 1; t <= 5 && ok; t++) ok = bang(zL + (zR - zL) * (2 * t - 1) / 10);
          if (ok) { var mo = function(bien, z, d){ if (coDoan) return { s: String(bien === 'L' ? a : b).trim(), dong: true };
                var gh = ghHH.filter(function(u){ return u.d === d && Math.abs(u.v - tv) <= tol; }); return gh.length ? { s: d === '−∞' ? '−∞' : '+∞', dong: false, vc: d } : { s: String(z), dong: true, moRong: true }; };
            var L = k === 0 ? mo('L', zL, '−∞') : null, Rr = j === N - 1 ? mo('R', zR, '+∞') : null;
            if (!L) { var cL = chot(zL); L = { s: cL || '≈ ' + catSo(String(zL), 10), dong: true }; }
            if (!Rr) { var cR = chot(zR); Rr = { s: cR || '≈ ' + catSo(String(zR), 10), dong: true }; }
            ra2.push({ zL: zL, zR: zR, L: L, R: Rr, h: h }); } }
        k = j + 1; }
      return ra2; })();
    var nhoHon = ghHH && ghHH.filter(function(t){ return t.v <= +tot.v && !doan.some(function(d){ return d.L.vc === t.d || d.R.vc === t.d; }); }); if (nhoHon && nhoHon.length) return khongDat(nhoHon[0]);
    kq.forEach(function(t){ if (Math.abs(+t.v - +tot.v) <= 1e-30 * Math.max(1, Math.abs(+tot.v)) && cung.every(function(c){ return Math.abs(+c.x - +t.x) > 1e-20 * Math.max(1, Math.abs(+t.x)); })) cung.push(t); });
    var dep = function(t){ if (/^-?\d+\/\d+$/.test(t)) return t; if (Math.abs(+t) < 1e-30) return '0'; var fr = phanSoGan(+t, 1000); if (fr && Math.abs(+t - fr[0] / fr[1]) < 1e-30 * Math.max(1, Math.abs(+t))) return fr[1] === 1 ? String(fr[0]) : fr[0] + '/' + fr[1]; return '≈ ' + catSo(t, 20); };
    if (doan.length) cung = cung.filter(function(t){ return !doan.some(function(d){ return +t.x >= d.zL - 2 * d.h && +t.x <= d.zR + 2 * d.h; }); });
    var inDoan = doan.map(function(d){ var bo = function(t){ return t.replace(/^≈ /, '≈'); };
      return x + ' ∈ ' + (d.L.dong ? '[' : '(') + bo(d.L.s) + '; ' + bo(d.R.s) + (d.R.dong ? ']' : ')'); });
    var gan = doan.some(function(d){ return /^≈/.test(d.L.s) || /^≈/.test(d.R.s); }), rong = doan.some(function(d){ return d.L.moRong || d.R.moRong; });
    cung.sort(function(p, r){ return Math.abs(+p.x) - Math.abs(+r.x); }); var conNua = cung.length > 3 ? cung.length - 3 : 0; cung = cung.slice(0, 3);
    var xs = cung.map(function(t){ return dep(t.x); }), giaTri = lon && +tot.v !== 0 ? (String(tot.v)[0] === '-' ? String(tot.v).slice(1) : '-' + tot.v) : String(tot.v);
    var diemDep = doan.length ? [doan[0].L, doan[0].R].filter(function(t){ return t.dong && !t.moRong && t.s[0] !== '≈'; }).map(function(t){ return t.s; })[0] : xs[0];
    var dung = doan.length ? !!diemDep : xs.every(function(t){ return t[0] !== '≈'; }), vDung = null;
    if (dung && doan.length) { var vk = thu(function(){ var o = {}; o[x] = diemDep; return M('soCao').tinh(vao(f), o, 40); }); if (vk == null) dung = false; }
    if (dung) { vDung = thu(function(){ var e = f.replace(new RegExp('\\b' + x + '\\b', 'g'), '(' + diemDep + ')'); return B.N('simplify(' + e + ')').toString(); }); if (vDung && /[a-z]|\d\.\d/i.test(vDung.replace(/\b(pi|e|sqrt|sin|cos|ln|log)\b/g, ''))) vDung = null; }
    if (vDung && doan.length) { var vk2 = thu(function(){ return M('soCao').tinh(vao('(' + vDung + ')-(' + vk + ')'), {}, 40); }); if (vk2 == null || Math.abs(+vk2) > 1e-30 * Math.max(1, Math.abs(+vk))) vDung = null; } // nerdamer có lúc rút gọn |3 − √2| sai dấu: kiểm lại bằng số
    var vIn = vDung || catSo(giaTri, 25), noi = xs.map(function(t){ return x + (t[0] === '≈' ? ' ' : ' = ') + t; }).join(' và ') + (conNua ? ' (và ít nhất ' + conNua + ' điểm khác trong vùng đã xét)' : '');
    if (doan.length) noi = 'mọi ' + inDoan.join(' và mọi ') + (noi ? ' và tại ' + noi : '');
    var ghi = 'Giá trị ' + ten + ' ' + (vDung ? '= ' : '≈ ') + vIn + ', đạt tại ' + noi + '.' + (doan.length ? ' Hàm không đổi trên ' + (doan.length > 1 ? 'các đoạn' : 'đoạn') + ' này (đã kiểm bằng số chính xác cao 40 chữ số tại ' + (gan ? 'các điểm bên trong; đầu mút ghi ≈ là giá trị gần đúng' : 'hai đầu mút và các điểm bên trong') + ')' + (rong ? '; đoạn chạm biên vùng lấy mẫu nên có thể còn kéo dài ra ngoài' : '') + '.' : '') + ' Cách tính: lấy mẫu ' + (coDoan ? 'trên đoạn [' + a + '; ' + b + '] (gồm hai đầu mút)' : 'trên [−' + R + '; ' + R + '], ' + ghiBien) + ', rồi giải f′(' + x + ') = 0 bằng số chính xác cao 40 chữ số quanh ' + kq.length + ' ứng viên tốt nhất.' + (coDoan ? '' : ' Đây là kết luận từ tính số: lấy mẫu không chứng minh được là ngoài vùng đã xét không còn điểm tốt hơn.');
    return { s: (lon ? 'GTLN' : 'GTNN') + ' ' + (vDung ? '= ' : '≈ ') + vIn + ' tại ' + noi, d: catSo(giaTri, 25), ghi: ghi }; };
  H.rutgon = function(e){ var r = thu(function(){ return M('daiSo').rutGon(vao(e), { hanMs: 6000 }); });
    if (!r) throw new Error('rutgon(e): chưa rút gọn được biểu thức số này.'); return kq(r.s); };
  /* bangnhau: khi lõi đại số chưa kết luận (báo cáo kiểm thử 15/12/2026):
     (1) tìm phản ví dụ: thử các điểm thực, hai vế cùng xác định mà lệch nhau (kiểm lại bằng số 40 chữ số) thì kết luận khác nhau, kèm điểm đó (√(x²) và x lệch tại x = −2);
     (2) hai vế là đa thức lượng giác một biến (sin, cos của k·x, k nguyên; cộng, nhân, lũy thừa nguyên dương) có bậc ≤ D: hiệu là đa thức lượng giác bậc ≤ D,
         khác 0 thì có không quá 2D nghiệm trong một chu kì, nên trùng nhau tại 2D + 1 điểm của [0; 2π) là bằng nhau (sin 3x = 3sin x − 4sin³x). */
  var bacLG = function(nd, x, dt){ if (!nd) return null; var t = nd.type, k, i, d; // dt: bậc đa thức theo x (không có hàm), mặc định: bậc đa thức lượng giác
    if (t === 'ParenthesisNode') return bacLG(nd.content, x, dt);
    if (t === 'ConstantNode') return isFinite(+nd.value) ? 0 : null;
    if (t === 'SymbolNode') return nd.name === 'pi' ? 0 : dt && nd.name === x ? 1 : null;
    if (t === 'FunctionNode') { if (dt === true) return null; var fn = nd.fn && nd.fn.name; if ((dt === 'h' ? (fn === 'sinh' || fn === 'cosh') : (fn === 'sin' || fn === 'cos')) && nd.args.length === 1) { var u = nd.args[0]; while (u.type === 'ParenthesisNode') u = u.content;
        if (u.type === 'SymbolNode' && u.name === x) return 1;
        if (u.type === 'OperatorNode' && u.op === '*' && u.args.length === 2 && u.args[0].type === 'ConstantNode' && u.args[1].type === 'SymbolNode' && u.args[1].name === x) { k = +u.args[0].value; return Number.isInteger(k) ? Math.abs(k) : null; }
        if (u.type === 'OperatorNode' && u.op === '-' && u.args.length === 1 && u.args[0].type === 'SymbolNode' && u.args[0].name === x) return 1; }
      return null; }
    if (t === 'OperatorNode') { var as = nd.args.map(function(q){ return bacLG(q, x, dt); });
      if (nd.op === '^') { if (as[0] == null) return null; var e = nd.args[1]; while (e.type === 'ParenthesisNode') e = e.content; k = e.type === 'ConstantNode' ? +e.value : NaN; return Number.isInteger(k) && k >= 0 && k <= 4000 ? as[0] * k : null; }
      if (as.some(function(q){ return q == null; })) return null;
      if (nd.op === '+' || nd.op === '-') return Math.max.apply(null, as);
      if (nd.op === '*') { d = 0; for (i = 0; i < as.length; i++) d += as[i]; return d; }
      if (nd.op === '/' && as[1] === 0) return as[0];
      return null; }
    return null; };
  H.bangnhau = function(a, b){ var r = thu(function(){ return M('daiSo').bangNhau(vao(a), vao(b), { hanMs: 6000 }); });
    if (r === true) return { s: 'Bằng nhau (đã chứng minh)' }; if (r === false) return { s: 'Khác nhau (đã chứng minh)' };
    var vs = B.vars('(' + a + ')-(' + b + ')'), hieu = '(' + a + ')-(' + b + ')';
    var tinh = function(e, o){ return thu(function(){ return M('soCao').tinh(vao(e), o, 40); }); };
    if (vs.length >= 1 && vs.length <= 3) {
      var T = [-2, 2, -0.5, 0.5, 3, -3, 1.7, -1.3, 0.3, 5, -7, 10];
      for (var i = 0; i < T.length; i++) { var o = {}; vs.forEach(function(v, j){ o[v] = String(T[(i + 3 * j) % T.length]); });
        var va = tinh(a, o), vb = tinh(b, o); if (va == null || vb == null || !isFinite(+va) || !isFinite(+vb)) continue;
        var dh = tinh(hieu, o); if (dh == null) continue;
        if (Math.abs(+dh) > 1e-20 * Math.max(1, Math.abs(+va), Math.abs(+vb))) { var tai = vs.map(function(v){ return v + ' = ' + o[v]; }).join(', ');
          return { s: 'Khác nhau (phản ví dụ tại ' + tai + ')', ghi: 'Tại ' + tai + ': vế trái ≈ ' + catSo(va, 15) + ', vế phải ≈ ' + catSo(vb, 15) + ' (tính bằng số 40 chữ số). Hai vế không bằng nhau tại mọi điểm.' }; } } }
    if (vs.length === 1) { var x = vs[0], D = null;
      var pa = thu(function(){ return B.math.parse(vao(a).replace(/\bln\(/g, 'log(')); }), pb = thu(function(){ return B.math.parse(vao(b).replace(/\bln\(/g, 'log(')); }), dt = false;
      if (pa && pb) { var da = bacLG(pa, x), db = bacLG(pb, x); if (da != null && db != null) D = Math.max(da, db);
        else { da = bacLG(pa, x, true); db = bacLG(pb, x, true); if (da != null && db != null) { D = Math.max(da, db); dt = true; }
          else { da = bacLG(pa, x, 'h'); db = bacLG(pb, x, 'h'); if (da != null && db != null && Math.max(da, db) <= 60) { D = Math.max(da, db); dt = 'h'; } } } } // 'h': sinh, cosh: đặt t = e^x thì hai vế là đa thức Laurent bậc ≤ D theo t
      if (D != null && D >= 1 && D <= 300) { var n = dt === true ? D + 1 : 2 * D + 1, ok = true;
        for (var j = 0; j < n && ok; j++) { var o2 = {}; o2[x] = dt === true ? String(j - Math.floor(D / 2) + 0.5) : dt === 'h' ? String(-1.0123457 + 2 * j / n) : String(0.1234567 + 2 * Math.PI * j / n); var p2 = tinh(a, o2), q2 = tinh(b, o2); if (p2 == null || q2 == null) { p2 = tinh('(' + a + ')+1', o2); q2 = tinh('(' + b + ')+1', o2); } if (p2 == null || q2 == null) { p2 = tinh('(' + a + ')+2', o2); q2 = tinh('(' + b + ')+2', o2); } // một vế bằng 0: dời cả hai vế; hiệu bằng 0 thì bộ số chính xác cao không trả (không có chữ số tin được), nên so hai vế
          ok = p2 != null && q2 != null && thu(function(){ return B.math.bignumber(p2).minus(B.math.bignumber(q2)).abs().lte(B.math.bignumber('1e-30')); }) === true; }
        if (ok && dt === 'h') return { s: 'Bằng nhau (đã chứng minh)', ghi: 'Đặt t = e^' + x + ' thì sinh, cosh thành (t ∓ 1/t)/2; nhân với t^' + D + ', hiệu hai vế là đa thức bậc ≤ ' + (2 * D) + ' theo t, nếu khác 0 có không quá ' + (2 * D) + ' nghiệm. Hiệu bằng 0 tại ' + n + ' giá trị phân biệt của t (kiểm bằng số 40 chữ số) nên hai vế bằng nhau với mọi ' + x + '.' };
        if (ok && dt) return { s: 'Bằng nhau (đã chứng minh)', ghi: 'Hai vế là đa thức bậc ≤ ' + D + ' theo ' + x + '. Hiệu của chúng, nếu khác 0, có không quá ' + D + ' nghiệm; hiệu bằng 0 tại ' + n + ' điểm phân biệt nên hai vế bằng nhau với mọi ' + x + '.' };
        if (ok) return { s: 'Bằng nhau (đã chứng minh)', ghi: 'Hai vế là đa thức lượng giác bậc ≤ ' + D + ' theo ' + x + '. Hiệu của chúng, nếu khác 0, có không quá ' + (2 * D) + ' nghiệm trong một chu kì; hiệu bằng 0 tại ' + n + ' điểm cách đều của [0; 2π) (kiểm bằng số 40 chữ số) nên hai vế bằng nhau với mọi ' + x + '.' }; } }
    return { s: 'Chưa kết luận được' }; };

  /* ---- sau khi lõi cũ tính xong một biểu thức: thử dạng gọn hơn đã chứng minh (căn lồng, lượng giác tại bội của π), nguyên hàm hữu tỉ ---- */
  H.__sau = function(s, o){
    if (o && o.d != null && !/[=\[]|matrix|vector/.test(s) && /[a-z]\(|\^\s*\(?\s*-/.test(s) && !B.vars(s).length) {
      var dv = +String(o.d).replace(/[^\d.eE+\-]/g, ''), hv = thu(function(){ return M('soCao').tinh(vao(s), {}, 30); });
      if (hv && isFinite(+hv) && (!isFinite(dv) || Math.abs(dv - +hv) > 1e-9 * Math.abs(+hv) + 1e-300)) { o.d = catSo(hv, 25); o.ghi = (o.ghi ? o.ghi + ' ' : '') + 'Giá trị thập phân tính lại bằng số chính xác cao (số thực 64 bit mất chữ số do triệt tiêu).'; } }
    var mi = /^integrate\(([\s\S]*)\)$/.exec(s);
    if (mi && o && /integrate/.test(o.s || '')) { var ai = B.split(mi[1]); if (ai.length <= 2) { var xv = (ai[1] || 'x').trim();
        var F = thu(function(){ return M('daThuc').nguyenHam(vao(ai[0]), xv, 6000); });
        if (F != null) { var r1 = kq(F); r1.s += ' + C'; if (r1.tex) r1.tex += ' + C'; r1.d = null; return r1; } } return null; }
    if (!o || typeof o.s !== 'string' || /[=\[]|matrix|vector/.test(s) || s.length > 300) return null;
    if (!/sqrt\(|\^\(|\b(sin|cos|tan)\(/.test(s) || B.vars(s).length) return null;
    var xau = /\d\.\d/.test(o.s) || /sqrt\([^()]*sqrt\(/.test(o.s) || /\^\(1\/\d+\)[^;]*\^\(1\/\d+\)/.test(o.s) || /\b(sin|cos|tan)\(/.test(o.s) || /\^\(-?\d+\/\d+\)/.test(o.s);
    if (!xau) return null;
    var r = thu(function(){ return M('daiSo').rutGon(vao(s), { hanMs: 3000 }); }); if (!r || !r.s) return null;
    var t = ra(r.s), LG = /\b(sin|cos|tan)\(/;
    if (LG.test(t) && !LG.test(o.s)) return null; if (coLong(t) && !coLong(o.s)) return null;
    var hon = /\d\.\d/.test(o.s) || (coLong(o.s) && !coLong(t)) || (LG.test(o.s) && !LG.test(t)) || t.length < o.s.length;
    if (!hon) return null;
    return kq(r.s); };

  /* ---- lệnh nhận chuỗi gốc (trước bước chuẩn hóa): đơn vị, hằng số, phương trình vi phân, Laplace ---- */
  function tach(src){ var m = /^\s*([A-Za-z_]\w*)\s*\(([\s\S]*)\)\s*$/.exec(src); return m ? { ten: m[1].toLowerCase(), ds: B.split(m[2]) } : null; }
  function chuan(t){ return String(t).replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi'); }
  function inVP(r){ var o = { s: Array.isArray(r.s) ? r.s.join('; ') : r.s, d: null, ghi: r.loai || '' }; if (r.buoc && r.buoc.length) o.buoc = r.buoc; return o; }
  // Nâng cấp 13/12/2026 (đợt 1, H4 G48): nghiệm ẩn dạng y^2 = R(x) có điều kiện đầu y(x0) = c ≠ 0 thì chọn nhánh theo dấu của c
  // và trả y tường minh; chỉ đổi khi R(x0) khớp c^2 (tự kiểm bằng số), không khớp thì giữ nguyên dạng ẩn.
  function nhanhVP(o, y, x, dk){
    var m = typeof o.s === 'string' && new RegExp('^\\s*' + y + '\\^2\\s*=\\s*(.+)$').exec(o.s); if (!m) return o;
    for (var i = 0; i < dk.length; i++) {
      var d = new RegExp('^\\s*' + y + '\\s*\\(\\s*([^()]+)\\)\\s*=\\s*(.+)$').exec(chuan(dk[i])); if (!d) continue;
      var x0 = thu(function(){ return B.math.evaluate(d[1]); }), c = thu(function(){ return B.math.evaluate(d[2]); });
      if (typeof x0 !== 'number' || typeof c !== 'number' || !c) return o;
      var sc = {}; sc[x] = x0; var R = thu(function(){ return B.math.evaluate(chuan(m[1]), sc); });
      if (typeof R !== 'number' || !(Math.abs(R - c * c) <= 1e-9 * Math.max(1, c * c))) return o;
      var cu = o.s; o.s = y + ' = ' + (c < 0 ? '-' : '') + 'sqrt(' + m[1] + ')';
      o.ghi = (o.ghi ? o.ghi + ' ' : '') + 'Nghiệm ẩn ' + cu + '; chọn nhánh ' + (c < 0 ? 'âm' : 'dương') + ' theo điều kiện ' + dk[i].trim() + '.';
      return o;
    }
    return o;
  }
  var THO = {
    doi: function(a){ if (a.length !== 2) throw new Error('Cú pháp: doi(giá trị kèm đơn vị, đơn vị đích), ví dụ doi(72 km/h, m/s).');
      var r = M('donVi').doi(a[0], a[1]); return { s: r.s, d: null, ghi: r.dung ? '' : 'Giá trị làm tròn.' }; },
    donvi: function(a){ if (a.length !== 1) throw new Error('Cú pháp: donvi(biểu thức có đơn vị), ví dụ donvi(2 kg * 9.8 m/s^2).');
      var r = M('donVi').tinh(a[0]); return { s: r.s, d: null, ghi: (r.daiLuong ? 'Đại lượng: ' + r.daiLuong + '. ' : '') + (r.si && r.si !== r.s ? 'Theo SI: ' + r.si : '') }; },
    hangso: function(a){ var h = M('donVi').hangSo(a[0] || ''); if (!h) throw new Error('Không có hằng số tên này. Ví dụ: hangso(c), hangso(G), hangso(NA), hangso(h).');
      return { s: h.giaTri + ' ' + h.donVi, d: null, ghi: (h.tenViet || h.ten) + (h.loai === 'dung' ? ' (giá trị đúng theo định nghĩa SI)' : ' (giá trị đo, CODATA 2022)') }; },
    giaivp: function(a){ if (!a.length) throw new Error("Cú pháp: giaivp(phương trình, điều kiện…), ví dụ giaivp(y''+4*y=0, y(0)=1, y'(0)=2).");
      var dk = [], ten = [], i; for (i = 1; i < a.length; i++) (/=/.test(a[i]) ? dk : ten).push(a[i].trim());
      var r = M('viPhan').giaiVP(chuan(a[0]), ten[0] || 'y', ten[1] || 'x', dk, 8000);
      if (!r) throw new Error('Chưa giải được phương trình vi phân dạng này.');
      return nhanhVP(inVP(r), ten[0] || 'y', ten[1] || 'x', dk); },
    hevp: function(a){ var pt = [], dk = [], ten = [], i; for (i = 0; i < a.length; i++) { var t = chuan(a[i]).trim(); if (!/=/.test(t)) ten.push(t); else if (/^[A-Za-z]\w*'*\s*\(/.test(t)) dk.push(t); else pt.push(t); }
      if (pt.length < 2) throw new Error("Cú pháp: hevp(x'=y, y'=-x, x, y, x(0)=1, y(0)=0).");
      if (ten.length < pt.length) { ten = pt.map(function(p){ var m = /^\s*([A-Za-z]\w*)'/.exec(p); return m ? m[1] : null; }); if (ten.some(function(v){ return !v; })) throw new Error('Cần ghi tên các hàm, ví dụ hevp(x\'=y, y\'=-x, x, y).'); }
      var r = M('viPhan').heVP(pt, ten.slice(0, pt.length), ten[pt.length] || 't', dk, 8000);
      if (!r) throw new Error('Chưa giải được hệ phương trình vi phân dạng này.'); return inVP(r); },
    laplace: function(a){ var s = M('viPhan').laplace(chuan(a[0] || ''), (a[1] || 't').trim(), (a[2] || 's').trim(), 8000);
      if (s == null) throw new Error('Chưa tính được biến đổi Laplace của hàm này.'); return { s: s, tex: thu(function(){ return B.tx(ra(s)); }), d: null }; },
    ilaplace: function(a){ var s = M('viPhan').laplaceNguoc(chuan(a[0] || ''), (a[1] || 's').trim(), (a[2] || 't').trim(), 8000);
      if (s == null) throw new Error('Chưa tính được biến đổi Laplace ngược của hàm này.'); return { s: s, tex: /dirac|heaviside/.test(s) ? null : thu(function(){ return B.tx(ra(s)); }), d: null }; }
  };
  var NC = loiNangCao(B, { M: M, thu: thu }); for (var kNC in NC.lenh) THO[kNC] = NC.lenh[kNC]; THO.giaivp = NC.bocGiaivp(THO.giaivp);
  THO.ode = THO.giaivp; THO.ptvp = THO.giaivp; THO.laplacenguoc = THO.ilaplace; THO.dv = THO.donvi; THO.convert = THO.doi;
  H.__truoc = function(src){ var c = tach(src); if (!c || !THO[c.ten]) return null; return THO[c.ten](c.ds); };
  return { M: M, lenh: Object.keys(THO) };
}
if(typeof module!=='undefined')module.exports=loiManhGan;
