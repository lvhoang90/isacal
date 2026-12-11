// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
/*
 * dao-dong.js — TÍCH PHÂN DAO ĐỘNG trên [a; +∞) cho ISACAL 990, ví dụ ∫₀^∞ sin(x)/x dx.
 *
 * Hàm có đúng một "nhịp" sin(ωx+φ) hoặc cos(ωx+φ) (ω, φ là hằng số, ω ≠ 0) và dần về 0 khi x → ∞.
 * Cắt [a; ∞) tại các không điểm của nhịp: x_k = (kπ − φ)/ω (sin) hoặc ((k+½)π − φ)/ω (cos).
 * Mỗi đoạn tính bằng so-cao (tanh-sinh, 70 chữ số); chuỗi các đoạn đan dấu được cộng bằng
 * gia tốc Cohen–Villegas–Zagier (Experimental Math. 9, 2000, thuật toán 1), sai số cỡ 5,83^(−n).
 * Tính hai lần với số đoạn khác nhau; chỉ giữ các chữ số hai lần trùng nhau. Không trùng đủ: trả null.
 *
 * loiDaoDong(math, soCao) -> { tinh(f, x, a, chuSo, hanMs) -> { s, chuSoTin } | null }
 */
function loiDaoDong(math, SC){
  'use strict';
  var P = 110, T = 10n ** BigInt(P);
  function big(s){ var m = /^\s*([+-]?)(\d*)\.?(\d*)(?:e([+-]?\d+))?\s*$/i.exec(String(s)); if (!m) return null;
    var so = (m[2] || '0') + m[3], mu = (m[4] ? parseInt(m[4], 10) : 0) - m[3].length + P, v = BigInt(so);
    if (mu >= 0) v = v * (10n ** BigInt(mu)); else { var d = 10n ** BigInt(-mu); v = (v * 2n + d) / (2n * d); }
    return m[1] === '-' ? -v : v; }
  function chuoi(v, n){ // BigInt thang 10^P -> chuỗi thập phân n chữ số có nghĩa
    var am = v < 0n; if (am) v = -v; var s = v.toString(); while (s.length <= P) s = '0' + s;
    var nguyen = s.slice(0, s.length - P), le = s.slice(s.length - P);
    var t = (nguyen.replace(/^0+/, '') || '0') + '.' + le, dau = t.search(/[1-9]/); if (dau < 0) return '0';
    var dem = 0, o = ''; for (var i = 0; i < t.length; i++) { o += t[i]; if (/\d/.test(t[i]) && i >= dau) { dem++; if (dem >= n) break; } }
    if (o.indexOf('.') < 0) { var mu = t.indexOf('.') - o.length; for (var j = 0; j < mu; j++) o += '0'; }
    return (am ? '-' : '') + o; }
  function isqrt(n){ if (n < 2n) return n; var x = 1n << BigInt((n.toString(2).length >> 1) + 1);
    for (;;) { var y = (x + n / x) >> 1n; if (y >= x) return x; x = y; } }

  // Tìm nhịp: các lời gọi sin(...)/cos(...) có đối số tuyến tính theo x, cùng ω và φ
  function nhip(f, x){
    var re = /\b(sin|cos)\(/g, m, ds = [];
    while ((m = re.exec(f))) { var i = re.lastIndex, sau = 1, j = i;
      for (; j < f.length && sau; j++) { if (f[j] === '(') sau++; else if (f[j] === ')') sau--; }
      ds.push({ ham: m[1], arg: f.slice(i, j - 1) }); }
    if (!ds.length) return null;
    var w = null, phi = null, ham = null, nhieu = [];
    for (var k = 0; k < ds.length; k++) {
      var dw, d0;
      try { dw = math.simplify(math.derivative(ds[k].arg, x)).toString(); d0 = math.simplify(math.parse(ds[k].arg).transform(function(n){ return n.isSymbolNode && n.name === x ? new math.ConstantNode(0) : n; })).toString(); }
      catch (e) { return null; }
      if (new RegExp('\\b' + x + '\\b').test(dw) || new RegExp('\\b' + x + '\\b').test(d0)) return null;
      nhieu.push({ w: dw, phi: d0 });
      if (w === null) { w = dw; phi = d0; ham = ds[k].ham; } else if (dw !== w || d0 !== phi) ham = 'nhieu';
    }
    /* 11/12/2026: nhiều nhịp sin(ωₖx), cos(ωₖx) (pha 0) có tỉ số ωₖ/ω hữu tỉ, ví dụ sin(x)·sin(x/3): hàm tuần hoàn với
       tần số chung ω₀ = ƯCLN các ωₖ; cắt tại x = kπ/ω₀ (mỗi điểm cắt là không điểm của mọi sin(ωₖx)). */
    if (ham === 'nhieu') {
      var wv0 = [], i0;
      for (i0 = 0; i0 < nhieu.length; i0++) { var pv = +math.evaluate(nhieu[i0].phi), wv1 = Math.abs(+math.evaluate(nhieu[i0].w)); if (!isFinite(wv1) || wv1 === 0 || Math.abs(pv) > 1e-15) return null; wv0.push(wv1); }
      var iMin = 0; for (i0 = 1; i0 < wv0.length; i0++) if (wv0[i0] < wv0[iMin]) iMin = i0;
      var gcd = function(p, q){ while (q) { var t = p % q; p = q; q = t; } return p; }, Q = 1, tiSo = [];
      for (i0 = 0; i0 < wv0.length; i0++) { var r = wv0[i0] / wv0[iMin], q = 1; while (q <= 24 && Math.abs(r * q - Math.round(r * q)) > 1e-12 * q) q++; if (q > 24) return null;
        tiSo.push([Math.round(r * q), q]); Q = Q / gcd(Q, q) * q; if (Q > 720) return null; }
      var G = 0; for (i0 = 0; i0 < tiSo.length; i0++) G = gcd(G, tiSo[i0][0] * Q / tiSo[i0][1]);
      w = 'abs(' + nhieu[iMin].w + ')*' + G + '/' + Q; phi = '0'; ham = 'sin';
    }
    var wv = +math.evaluate(w); if (!isFinite(wv) || wv === 0) return null;
    return { w: w, phi: phi, ham: ham, wv: wv, phiv: +math.evaluate(phi) };
  }

  // độ tin: số chữ số trùng nhau của hai ước lượng
  function tinCay(v1, v2, chuSo){ var hieu = v1 - v2; if (hieu < 0n) hieu = -hieu; var lon = v1 < 0n ? -v1 : v1; if (lon === 0n) return 0;
    return Math.min(lon.toString().length - (hieu === 0n ? 0 : hieu.toString().length) - 2, chuSo); }
  /* Chuỗi dương giảm chậm (ví dụ các đoạn của (sin x/x)² giảm như 1/k²): biến đổi u của Levin (1973) trên tổng riêng.
     Hai bậc k khác nhau; chỉ giữ chữ số trùng nhau. */
  function levin(t, k, n0){ var T2 = 10n ** 220n, S = 0n, Sx = [];
    for (var i = 0; i < t.length; i++) { S += t[i]; Sx.push(S); }
    if (n0 + k >= t.length) return null;
    var tu = 0n, mau = 0n, C = 1n;
    for (var j = 0; j <= k; j++) { var n = n0 + j, om = BigInt(n + 1) * t[n]; if (om === 0n) return null;
      var he = C * (BigInt(n + 1) ** BigInt(k - 1)); if (j % 2) he = -he;
      tu += he * (Sx[n] * T2 / om); mau += he * (T * T2 / om);
      C = C * BigInt(k - j) / BigInt(j + 1); }
    return mau === 0n ? null : tu * T / mau; }
  function levinKq(t, dauV, chuSo){ var K = Math.min(60, t.length - 3), v1 = levin(t, K, 1), v2 = levin(t, K - 12, 1);
    if (v1 === null || v2 === null) return null; var tin = tinCay(dauV + v1, dauV + v2, chuSo); if (tin < 10) return null;
    return { s: chuoi(dauV + v1, tin), chuSoTin: tin, cach: 'levin' }; }
  /* Phân kỳ do dao động: hàm tuần hoàn (kiểm bằng số ở 60 chữ số) mà không đồng nhất bằng 0 thì ∫ₐ^∞ không hội tụ:
     tích phân trên một chu kì khác 0 → ±∞; bằng 0 → dao động, không có giới hạn. Trả null nếu không kết luận được. */
  function phanKy(f, x, a, hanMs){ var N = nhip(f, x); if (!N) return null;
    var P = '2*pi/abs(' + N.w + ')', diemThu = ['0.3', '1.7', '2.9', '-0.6', '5.1', '0.05'], tuan = true, khac0 = false;
    for (var i = 0; i < diemThu.length && tuan; i++) {
      var u = diemThu[i], f1 = SC.tinh(f, (function(){ var o = {}; o[x] = u; return o; })(), 40), f2 = SC.tinh(f, (function(){ var o = {}; o[x] = u + '+' + P; return o; })(), 40);
      if (typeof f1 !== 'string' || typeof f2 !== 'string') return null;
      var b1 = big(f1), b2 = big(f2), d = b1 - b2; if (d < 0n) d = -d; var m = b1 < 0n ? -b1 : b1;
      if (d * 10n ** 30n > m + T / 10n ** 40n) tuan = false; if (m * 10n ** 30n > T) khac0 = true; }
    if (!tuan || !khac0) return null;
    // tích phân trên một chu kì = tổng ba phần (tránh trường hợp kết quả bằng 0 làm so-cao không báo được số chữ số tin)
    var v = 0n, moc = ['0', '0.2914*(' + P + ')', '0.6371*(' + P + ')', P]; // mốc lệch, tránh đoạn có tích phân đúng bằng 0
    for (i = 0; i < 3; i++) { var I = SC.tichPhan(f, x, moc[i], moc[i + 1], 40, hanMs || 3000); if (!I || !(I.chuSoTin >= 30)) return null; v += big(I.s); }
    var z = (v < 0n ? -v : v) * 10n ** 30n < T;
    if (z) return { phanKy: true, s: null, ly: 'hàm dưới dấu tích phân tuần hoàn, tích phân trên mỗi chu kì bằng 0 nhưng không triệt tiêu: tích phân dao động mãi, không có giới hạn' };
    return { phanKy: true, s: v > 0n ? '∞' : '-∞', ly: 'hàm dưới dấu tích phân tuần hoàn, tích phân trên mỗi chu kì bằng ' + chuoi(v, 12) + ' ≠ 0' };
  }
  function tinh(f, x, a, chuSo, hanMs){
    x = x || 'x'; chuSo = chuSo || 60; hanMs = hanMs || 8000;
    var N = nhip(f, x); if (!N) return null;
    var batDau = Date.now(), av = +math.evaluate(String(a).replace(/\bln\(/g, 'log(')); if (!isFinite(av)) return null;
    var lech = N.ham === 'cos' ? '+1/2' : '';
    var diem = function(k){ return '((' + k + lech + ')*pi-(' + N.phi + '))/(' + N.w + ')'; };
    var diemV = function(k){ return ((k + (N.ham === 'cos' ? 0.5 : 0)) * Math.PI - N.phiv) / N.wv; };
    // các không điểm tăng dần (ω < 0 thì k giảm)
    var buoc = N.wv > 0 ? 1 : -1, k0 = Math.ceil((av * N.wv + N.phiv) / Math.PI - (N.ham === 'cos' ? 0.5 : 0)) * buoc;
    k0 = buoc > 0 ? Math.ceil((av * N.wv + N.phiv) / Math.PI - (N.ham === 'cos' ? 0.5 : 0)) : Math.floor((av * N.wv + N.phiv) / Math.PI - (N.ham === 'cos' ? 0.5 : 0));
    if (diemV(k0) <= av + 1e-12) k0 += buoc;
    var nMax = Math.ceil((chuSo + 12) / 0.76) + 4, tg = function(){ return Date.now() - batDau > hanMs; }, j;
    // đoạn đầu [a; x_k0] rồi soDoan đoạn, mỗi đoạn dài nhay nửa chu kì, tính cs chữ số (đòi tin được can chữ số)
    function layDoan(cs, soDoan, nhay, can){ var d0 = SC.tichPhan(f, x, String(a), diem(k0), cs, 3000); if (!d0 || !(d0.chuSoTin >= can)) return null; var ts = [];
      for (var jj = 0; jj < soDoan; jj++) { if (tg()) return null;
        var r = SC.tichPhan(f, x, diem(k0 + jj * nhay * buoc), diem(k0 + (jj + 1) * nhay * buoc), cs, 2000);
        if (!r || !(r.chuSoTin >= can)) return null; ts.push(big(r.s)); }
      return { dau: d0, t: ts }; }
    // lượt 1 (30 chữ số, 40 nửa chu kì): chỉ để phân loại. Đan dấu: Cohen–Villegas–Zagier ở 70 chữ số;
    // chuỗi dương: Levin mất chữ số khi khử nên tính 120 chữ số
    var L0 = layDoan(30, 40, 1, 25); if (!L0) return null; var dau = L0.dau, t = L0.t;
    var chinhXac = function(gop){ var L1 = layDoan(chuSo + 60, 66, gop ? 2 : 1, chuSo); if (!L1) return null;
      return levinKq(L1.t, big(L1.dau.s), chuSo); };
    function tri0(v){ return v < 0n ? -v : v; }
    var tri = tri0, nho = function(v){ return tri0(v) * 10n ** 60n < T; }, dauV = big(dau.s);
    var danDau = true, cungDau = true, giam = true;
    for (j = 1; j < t.length; j++) { if (nho(t[j]) || nho(t[j - 1])) continue;
      if ((t[j] < 0n) === (t[j - 1] < 0n)) danDau = false; else if (j >= 2) cungDau = false; }
    // độ lớn các đoạn phải giảm ngặt (từ đoạn thứ hai) và nhỏ hẳn đi: điều kiện cần để chuỗi hội tụ;
    // ví dụ sin(x) trên [0; ∞) có mọi đoạn bằng ±2: phân kỳ, không được cộng kiểu Abel ra 1
    for (j = 2; j < t.length; j++) if (!(tri(t[j]) < tri(t[j - 1]) || nho(t[j - 1]))) giam = false;
    if (!(tri(t[t.length - 1]) * 4n < tri(t[1]))) giam = false;
    var tang = true; for (j = 2; j < t.length; j++) if (tri(t[j]) < tri(t[j - 1])) tang = false;
    if (tang && !nho(t[1])) return { phanKy: true, s: null, ly: 'tích phân trên từng nửa chu kì (giữa hai không điểm liên tiếp của ' + N.ham + ') không giảm trên ' + t.length + ' đoạn đầu, không dần về 0 (tiêu chuẩn Cauchy); kết luận từ tính số, chưa chứng minh' };
    if (!giam && !danDau) { // nửa chu kì lớn nhỏ xen kẽ (ví dụ (1 − cos x)/x²): gộp thành từng chu kì rồi xét lại
      var t2 = []; for (j = 0; j + 1 < t.length; j += 2) t2.push(t[j] + t[j + 1]);
      var ok2 = t2.every(function(v){ return (v < 0n) === (t2[1] < 0n) || nho(v); });
      for (j = 2; j < t2.length && ok2; j++) if (!(tri(t2[j]) < tri(t2[j - 1]) || nho(t2[j - 1]))) ok2 = false;
      if (ok2 && tri(t2[t2.length - 1]) * 4n < tri(t2[1])) return chinhXac(true);
      return null; }
    if (!giam) return null;
    if (!danDau && cungDau) return chinhXac(false);
    if (!danDau) return null;
    var L2 = layDoan(chuSo + 10, nMax, 1, chuSo); if (!L2) return null; dau = L2.dau; t = L2.t; dauV = big(dau.s);
    var a0 = t.map(function(v, i){ return i % 2 ? -v : v; }); // t_j = (−1)^j a_j
    function cvz(n){ // Σ (−1)^k a_k, k = 0..∞ ; dùng n số hạng đầu
      var r8 = isqrt(8n * T * T), q = 3n * T + r8, d = T; for (var i = 0; i < n; i++) d = d * q / T;
      d = (d + T * T / d) / 2n; var b = -T, c = -d, s = 0n;
      for (var k = 0; k < n; k++) { c = b - c; s += c * a0[k] / T;
        b = b * BigInt(k + n) * BigInt(k - n) * 2n / (BigInt(2 * k + 1) * BigInt(k + 1)); }
      return s * T / d; }
    var n1 = a0.length, n2 = n1 - 14, s1 = cvz(n1), s2 = cvz(n2);
    var v1 = dauV + s1, v2 = dauV + s2, hieu = v1 - v2; if (hieu < 0n) hieu = -hieu;
    var lon = v1 < 0n ? -v1 : v1; if (lon === 0n) return null;
    var tin = lon.toString().length - (hieu === 0n ? 0 : hieu.toString().length) - 2;
    tin = Math.min(tin, chuSo); if (tin < 10) return null;
    return { s: chuoi(v1, tin), chuSoTin: tin, cach: 'cvz' };
  }
  return { tinh: tinh, nhip: nhip, phanKy: phanKy };
}
if (typeof module !== 'undefined') module.exports = loiDaoDong;
