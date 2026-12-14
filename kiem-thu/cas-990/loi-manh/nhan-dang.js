// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
/*
 * nhan-dang.js — NHẬN DẠNG HẰNG SỐ cho ISACAL 990.
 *
 * Cho một số thực đã biết N chữ số tin được (thường 60), tìm dạng đóng đơn giản
 *   x = r0 + r1·K1 (+ r2·K2)    với r_i hữu tỉ, K_i lấy từ danh sách hằng số quen thuộc
 * hoặc x là nghiệm của một phương trình bậc hai hệ số nguyên.
 * Cách làm: tìm quan hệ nguyên c0·x + c1·1 + c2·K1 + ... = 0 bằng rút gọn mạng LLL số nguyên
 * (Cohen, A Course in Computational Algebraic Number Theory, thuật toán 2.6.7, bản toàn số nguyên).
 *
 * Nguyên tắc: chỉ trả dạng khi quan hệ khớp hết số chữ số đã biết VÀ hệ số đủ nhỏ để còn dư ít nhất
 * 15 chữ số kiểm chứng (xác suất trùng ngẫu nhiên cỡ 1e-15). Không thỏa thì trả null.
 * Kết quả là NHẬN DẠNG, CHƯA CHỨNG MINH: nơi gọi phải ghi rõ điều đó cho người dùng.
 *
 * loiNhanDang() -> { nhanDang(chuoiThapPhan, soChuSoTin), HANG }
 */
function loiNhanDang(){
  'use strict';
  var P = 150; // số chữ số lưu sẵn của hằng số gốc. 14/12/2026 (vòng 5, V5-20): nâng lên 162 chữ số (mpmath 200 và 260 chữ số khớp nhau)
  var GOC = {
    pi:      '3.14159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706798214808651328230664709384460955058223172535940812848111745028',
    ln2:     '0.69314718055994530941723212145817656807550013436025525412068000949339362196969471560586332699641868754200148102057068573368552023575813055703267075163507596193072',
    ln3:     '1.09861228866810969139524523692252570464749055782274945173469433363749429321860896687361575481373208878797002906595786574236800422593051982105280187076727741060316',
    zeta3:   '1.20205690315959428539973816151144999076498629234049888179227155534183820578631309018645587360933525814619915779526071941849199599867328321377639683720790016145394',
    catalan: '0.91596559417721901505460351493238411077414937428167213426649811962176301977625476947935651292611510624857442261919619957903589880332585905943159473748115840699533',
    e:       '2.71828182845904523536028747135266249775724709369995957496696762772407663035354759457138217852516642742746639193200305992181741359662904357290033429526059563073813',
    gamma:   '0.57721566490153286060651209008240243104215933593992359880576723488486772677766467093694706329174674951463144724980708248096050401448654283622417399764492353625350',
    zeta5:   '1.03692775514336992633136548645703416805708091950191281197419267790380358978628148456004310655713333637962034146655660904280096177915597084183511072180087644866286',
    varpi:   '2.62205755429211981046483958989111941368275495143162316281682170380079058707041425023029553296142909344613575267178321805560895690139393569470111943477523584042264', // hằng số lemniscate Γ(1/4)²/(2√(2π)), mpmath 125 chữ số, đối chiếu 2K(1/2)/√2
    li4h:    '0.51747906167389938633075816189886294562237747514137925824431934797700828158186497693648577782656090064772286499999350039645928798795116323545862915196051635043017'
  };
  function chuoiThanhBig(s, w){ // chuỗi thập phân (có thể có e±n) -> round(x·10^w) dạng BigInt; null nếu không đọc được
    var m = /^\s*([+-]?)(\d*)\.?(\d*)(?:e([+-]?\d+))?\s*$/i.exec(String(s)); if (!m || (!m[2] && !m[3])) return null;
    var so = (m[2] || '0') + m[3], mu = (m[4] ? parseInt(m[4], 10) : 0) - m[3].length + w;
    var v = BigInt(so);
    if (mu >= 0) v = v * (10n ** BigInt(mu));
    else { var d = 10n ** BigInt(-mu); v = (v * 2n + d) / (2n * d); }
    return m[1] === '-' ? -v : v;
  }
  function abs(a){ return a < 0n ? -a : a; }
  function isqrt(n){ if (n < 2n) return n; var x = 1n << BigInt((n.toString(2).length >> 1) + 1); // bắt đầu từ trên căn: Newton giảm dần
    for (;;) { var y = (x + n / x) >> 1n; if (y >= x) { while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; } x = y; } }
  function ucln(a, b){ a = abs(a); b = abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }

  // Hằng số dùng làm cơ sở, ở thang 10^P. Mỗi mục: tên kiểu SymPy/casCore (s), TeX, giá trị.
  var T = 10n ** BigInt(P);
  function nhan(a, b){ return a * b / T; }
  function chia(a, b){ return a * T / b; }
  var pi = chuoiThanhBig(GOC.pi, P), l2 = chuoiThanhBig(GOC.ln2, P), l3 = chuoiThanhBig(GOC.ln3, P), z3 = chuoiThanhBig(GOC.zeta3, P),
      G = chuoiThanhBig(GOC.catalan, P), E = chuoiThanhBig(GOC.e, P), g = chuoiThanhBig(GOC.gamma, P),
      r2 = isqrt(2n * T * T), r3 = isqrt(3n * T * T), r5 = isqrt(5n * T * T), pi2 = nhan(pi, pi);
  var HANG = {
    pi:   { s: 'pi', tex: '\\pi', v: pi },
    pi2:  { s: 'pi^2', tex: '\\pi^{2}', v: pi2 },
    pi3:  { s: 'pi^3', tex: '\\pi^{3}', v: nhan(pi2, pi) },
    pi4:  { s: 'pi^4', tex: '\\pi^{4}', v: nhan(pi2, pi2) },
    ipi:  { s: '1/pi', tex: '\\frac{1}{\\pi}', v: chia(T, pi), nghich: 'pi' },
    ipi2: { s: '1/pi^2', tex: '\\frac{1}{\\pi^{2}}', v: chia(T, pi2), nghich: 'pi^2' },
    ln2:  { s: 'ln(2)', tex: '\\ln 2', v: l2 },
    ln3:  { s: 'ln(3)', tex: '\\ln 3', v: l3 },
    ln22: { s: 'ln(2)^2', tex: '\\ln^{2} 2', v: nhan(l2, l2) },
    piln2:{ s: 'pi*ln(2)', tex: '\\pi\\ln 2', v: nhan(pi, l2) },
    piln3:{ s: 'pi*ln(3)', tex: '\\pi\\ln 3', v: nhan(pi, l3) },
    z3:   { s: 'zeta(3)', tex: '\\zeta(3)', v: z3 },
    G:    { s: 'Catalan', tex: 'G', v: G },
    e:    { s: 'e', tex: 'e', v: E },
    ie:   { s: '1/e', tex: '\\frac{1}{e}', v: chia(T, E), nghich: 'e' },
    e2:   { s: 'e^2', tex: 'e^{2}', v: nhan(E, E) },
    ie2:  { s: '1/e^2', tex: '\\frac{1}{e^{2}}', v: chia(T, nhan(E, E)), nghich: 'e^2' },
    gam:  { s: 'EulerGamma', tex: '\\gamma', v: g },
    r2:   { s: 'sqrt(2)', tex: '\\sqrt{2}', v: r2 },
    r3:   { s: 'sqrt(3)', tex: '\\sqrt{3}', v: r3 },
    r5:   { s: 'sqrt(5)', tex: '\\sqrt{5}', v: r5 },
    pir2: { s: 'pi*sqrt(2)', tex: '\\pi\\sqrt{2}', v: nhan(pi, r2) },
    pir3: { s: 'pi*sqrt(3)', tex: '\\pi\\sqrt{3}', v: nhan(pi, r3) },
    vp:   { s: 'gamma(1/4)^2/(2*sqrt(2*pi))', tex: '\\varpi', v: chuoiThanhBig(GOC.varpi, P) },
    rpi:  { s: 'sqrt(pi)', tex: '\\sqrt{\\pi}', v: isqrt(pi * T) },
    r2ln: { s: 'sqrt(2)*ln(1+sqrt(2))', tex: '\\sqrt{2}\\ln\\left(1+\\sqrt{2}\\right)', v: 0n }
  };
  // họ hằng số theo trọng số (dùng cho PSLQ): ζ(5), Li₄(1/2) và các tích của π, ln 2, ζ(3), G
  (function(){ var z5 = chuoiThanhBig(GOC.zeta5, P), L4 = chuoiThanhBig(GOC.li4h, P), l22 = nhan(l2, l2), l23 = nhan(l22, l2);
    var them = { ln23: ['ln(2)^3', '\\ln^{3} 2', l23], pi2ln2: ['pi^2*ln(2)', '\\pi^{2}\\ln 2', nhan(pi2, l2)], piln22: ['pi*ln(2)^2', '\\pi\\ln^{2} 2', nhan(pi, l22)],
      piG: ['pi*Catalan', '\\pi G', nhan(pi, G)], ln2G: ['ln(2)*Catalan', 'G\\ln 2', nhan(l2, G)], z3ln2: ['zeta(3)*ln(2)', '\\zeta(3)\\ln 2', nhan(z3, l2)], pi2ln22: ['pi^2*ln(2)^2', '\\pi^{2}\\ln^{2} 2', nhan(pi2, l22)],
      ln24: ['ln(2)^4', '\\ln^{4} 2', nhan(l22, l22)], li4h: ['polylog(4,1/2)', '\\operatorname{Li}_4\\left(\\tfrac12\\right)', L4], pi3ln2: ['pi^3*ln(2)', '\\pi^{3}\\ln 2', nhan(nhan(pi2, pi), l2)],
      z5: ['zeta(5)', '\\zeta(5)', z5], pi2z3: ['pi^2*zeta(3)', '\\pi^{2}\\zeta(3)', nhan(pi2, z3)], pi4ln2: ['pi^4*ln(2)', '\\pi^{4}\\ln 2', nhan(nhan(pi2, pi2), l2)],
      z3ln22: ['zeta(3)*ln(2)^2', '\\zeta(3)\\ln^{2} 2', nhan(z3, l22)], pi2ln23: ['pi^2*ln(2)^3', '\\pi^{2}\\ln^{3} 2', nhan(pi2, l23)], ln25: ['ln(2)^5', '\\ln^{5} 2', nhan(l23, l22)],
      li4hln2: ['polylog(4,1/2)*ln(2)', '\\operatorname{Li}_4\\left(\\tfrac12\\right)\\ln 2', nhan(L4, l2)] };
    for (var k in them) HANG[k] = { s: them[k][0], tex: them[k][1], v: them[k][2] }; })();
  var HO = [['pi', 'ln2', 'pi2', 'ln22', 'piln2'], ['pi2', 'ln22', 'piln2', 'G'], ['pi3', 'z3', 'pi2ln2', 'ln23', 'piln22', 'piG', 'ln2G'],
    ['pi4', 'z3ln2', 'pi2ln22', 'ln24', 'li4h'], ['z5', 'pi2z3', 'pi4ln2', 'z3ln22', 'pi2ln23', 'ln25', 'li4hln2'],
    ['pi', 'e', 'r2', 'r3', 'r5', 'ln2', 'ln3']];   // đợt 1b (H11): tổ hợp tuyến tính hữu tỉ của 1, π, e, √2, √3, √5, ln 2, ln 3
  // ln(1+√2) = asinh(1): chuỗi atanh: ln(1+√2) = 2·atanh(√2−1)... tính bằng ln((1+t)/(1−t))/2 với t = (√2+1−1)/(√2+1+1)? dùng
  // ln(1+√2) = 2·atanh(u), u = (1+√2−1)/(1+√2+1) = √2/(2+√2)
  (function(){ var u = chia(r2, 2n * T + r2), u2 = nhan(u, u), s = 0n, p = u, k = 1n;
    while (p) { s += p / k; p = nhan(p, u2); k += 2n; }
    HANG.r2ln.v = nhan(r2, 2n * s); })();

  // Thứ tự thử: đơn giản trước. Mỗi mục là danh sách khóa hằng số (ngoài x và 1).
  var DON = ['pi', 'pi2', 'ln2', 'piln2', 'ln22', 'z3', 'G', 'r2', 'r3', 'r5', 'pi3', 'pi4', 'ipi', 'ipi2', 'ln3', 'piln3', 'e', 'ie', 'e2', 'ie2', 'gam', 'pir2', 'pir3', 'r2ln', 'rpi', 'vp'];
  var CAP = [['pi', 'ln2'], ['pi2', 'ln22'], ['pi2', 'piln2'], ['piln2', 'ln22'], ['pi2', 'z3'], ['pi', 'G'], ['pi2', 'G'], ['pi', 'r2'], ['pi', 'r3'],
    ['pi', 'pi2'], ['ln2', 'ln22'], ['pi', 'ln3'], ['ln2', 'ln3'], ['pi', 'piln2'], ['pi2', 'ln2'], ['ln2', 'z3'], ['pi', 'pir3'], ['pi', 'pir2'], ['r2', 'r3'], ['pi4', 'z3'], ['e', 'ie'], ['e2', 'ie2']];
  var BA = [['pi2', 'piln2', 'ln22'], ['pi2', 'ln22', 'z3'], ['pi', 'ln2', 'piln2']];

  /* ---- LLL số nguyên (Cohen 2.6.7), δ = 3/4. b: mảng vectơ BigInt, độc lập tuyến tính. ---- */
  function lll(b){
    var n = b.length, d = [1n], lam = [], i, j, k, kmax;
    for (i = 0; i < n; i++) lam.push(new Array(n).fill(0n));
    function dot(u, v){ var s = 0n; for (var t = 0; t < u.length; t++) s += u[t] * v[t]; return s; }
    function chiaLam(a, q){ return a / q; } // phép chia luôn chia hết trong LLL nguyên
    function red(k, l){ // l < k
      var dl = d[l + 1];
      if (2n * abs(lam[k][l]) > dl) {
        var num = 2n * lam[k][l] + dl, q = num / (2n * dl); if (num < 0n && num % (2n * dl) !== 0n) q -= 1n;
        for (var t = 0; t < b[k].length; t++) b[k][t] -= q * b[l][t];
        lam[k][l] -= q * dl;
        for (var ii = 0; ii < l; ii++) lam[k][ii] -= q * lam[l][ii];
      }
    }
    function swap(k){
      var tmp = b[k]; b[k] = b[k - 1]; b[k - 1] = tmp;
      for (var jj = 0; jj < k - 1; jj++) { var t = lam[k][jj]; lam[k][jj] = lam[k - 1][jj]; lam[k - 1][jj] = t; }
      var L = lam[k][k - 1], Bv = (d[k - 1] * d[k + 1] + L * L) / d[k];
      for (var ii = k + 1; ii <= kmax; ii++) { var tt = lam[ii][k];
        lam[ii][k] = chiaLam(d[k + 1] * lam[ii][k - 1] - L * tt, d[k]);
        lam[ii][k - 1] = chiaLam(Bv * tt + L * lam[ii][k], d[k + 1]); }
      d[k] = Bv;
    }
    d[1] = dot(b[0], b[0]); k = 1; kmax = 0;
    var vong = 0;
    while (k < n) {
      if (++vong > 200000) return null;
      if (k > kmax) { kmax = k;
        for (j = 0; j <= k; j++) { var u = dot(b[k], b[j]);
          for (i = 0; i < j; i++) u = (d[i + 1] * u - lam[k][i] * lam[j][i]) / d[i];
          if (j < k) lam[k][j] = u; else { if (u === 0n) return null; d[k + 1] = u; } } }
      red(k, k - 1);
      if (4n * d[k + 1] * d[k - 1] < 3n * d[k] * d[k] - 4n * lam[k][k - 1] * lam[k][k - 1]) { swap(k); k = Math.max(1, k - 1); }
      else { for (var l = k - 2; l >= 0; l--) red(k, l); k++; }
    }
    return b;
  }

  // Tìm quan hệ nguyên ngắn cho các giá trị v (BigInt ở thang 10^W). Trả mảng hệ số hoặc null.
  function quanHe(v, W){
    var n = v.length, b = [], i;
    for (i = 0; i < n; i++) { var r = new Array(n + 1).fill(0n); r[i] = 1n; r[n] = v[i]; b.push(r); }
    var R = lll(b); if (!R) return null;
    var tot = null;
    for (i = 0; i < n; i++) { var c = R[i].slice(0, n), res = 0n, mx = 0n, tong = 0n;
      for (var j = 0; j < n; j++) { res += c[j] * v[j]; mx = abs(c[j]) > mx ? abs(c[j]) : mx; tong += abs(c[j]); }
      if (c[0] === 0n) continue;
      if (abs(res) > 4n * tong + 4n) continue;                        // phải khớp đến sai số làm tròn
      var so = mx.toString().length, can = 0;                           // số chữ số hệ số
      for (j = 0; j < n; j++) if (c[j] !== 0n) can += abs(c[j]).toString().length;
      if (can > W - 15) continue;                                       // còn dư ít nhất 15 chữ số kiểm chứng
      if (so > 7) continue;                                             // hệ số quá to: không phải "dạng đẹp"
      if (!tot || can < tot.can) tot = { c: c, can: can };
    }
    return tot ? tot.c : null;
  }

  /* ---- PSLQ (Ferguson–Bailey–Arno), số dấu phẩy tĩnh BigInt. v: vectơ số nguyên = round(x_i·10^W).
     Trả vectơ hệ số nguyên c với Σ c_i·x_i ≈ 0 (chưa kiểm), hoặc null. ---- */
  function pslq(v, W){
    var n = v.length, G = 12, S = 10n ** BigInt(W + G), mul = function(a, b){ return a * b / S; }, dv = function(a, b){ return a * S / b; };
    var rd = function(a, b){ if (b < 0n) { a = -a; b = -b; } return a >= 0n ? (2n * a + b) / (2n * b) : -((-2n * a + b) / (2n * b)); };
    var lg = function(a){ a = abs(a); if (a === 0n) return -1e9; var t = a.toString(); return t.length + Math.log10(Number('0.' + t.slice(0, 15))) - (W + G); };
    var x = v.map(function(t){ return t * 10n ** BigInt(G); }), i, j, k, s = new Array(n);
    for (k = 0; k < n; k++) { var q = 0n; for (j = k; j < n; j++) q += x[j] * x[j]; s[k] = isqrt(q); }
    var t0 = s[0]; if (t0 === 0n) return null; var y = x.map(function(a){ return dv(a, t0); }); s = s.map(function(a){ return dv(a, t0); });
    var H = [], A = [], B = [];
    for (i = 0; i < n; i++) { H.push(new Array(n - 1).fill(0n)); A.push(new Array(n).fill(0n)); B.push(new Array(n).fill(0n)); A[i][i] = 1n; B[i][i] = 1n;
      if (i <= n - 2) H[i][i] = s[i] ? dv(s[i + 1], s[i]) : 0n;
      for (j = 0; j < i && j < n - 1; j++) { var sj = mul(s[j], s[j + 1]); H[i][j] = sj ? dv(mul(-y[i], y[j]), sj) : 0n; } }
    var giam = function(i, jMax){ for (var j = jMax; j >= 0; j--) { if (!H[j][j]) continue; var t = rd(H[i][j], H[j][j]); if (!t) continue;
      y[j] += t * y[i]; for (var k = 0; k <= j; k++) H[i][k] -= t * H[j][k]; for (k = 0; k < n; k++) { A[i][k] -= t * A[j][k]; B[k][j] += t * B[k][i]; } } };
    for (i = 1; i < n; i++) giam(i, i - 1);
    var tol = 10n ** BigInt(G + 12), lgG = Math.log10(Math.sqrt(4 / 3)), tran = 10n ** BigInt(Math.max(9, gioiHanHeSo(n, W) + 2));
    for (var buoc = 0; buoc < 4000; buoc++) {
      var m = 0, best = -Infinity; for (i = 0; i < n - 1; i++) { var sc = (i + 1) * lgG + lg(H[i][i]); if (sc > best) { best = sc; m = i; } }
      var tg = y[m]; y[m] = y[m + 1]; y[m + 1] = tg; tg = A[m]; A[m] = A[m + 1]; A[m + 1] = tg; tg = H[m]; H[m] = H[m + 1]; H[m + 1] = tg;
      for (i = 0; i < n; i++) { tg = B[i][m]; B[i][m] = B[i][m + 1]; B[i][m + 1] = tg; }
      if (m <= n - 3) { var c0 = isqrt(H[m][m] * H[m][m] + H[m][m + 1] * H[m][m + 1]); if (!c0) break; var t1 = dv(H[m][m], c0), t2 = dv(H[m][m + 1], c0);
        for (i = m; i < n; i++) { var t3 = H[i][m], t4 = H[i][m + 1]; H[i][m] = mul(t1, t3) + mul(t2, t4); H[i][m + 1] = mul(-t2, t3) + mul(t1, t4); } }
      for (i = m + 1; i < n; i++) giam(i, Math.min(i - 1, m + 1));
      for (j = 0; j < n; j++) if (abs(y[j]) < tol) { var c = []; for (i = 0; i < n; i++) c.push(B[i][j]); return c; }
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (abs(B[i][j]) > tran) return null; }
    return null;
  }
  // 14/12/2026 (vòng 5, V5-20): hệ số tối đa 7 chữ số; khi có nhiều chữ số hơn thì nới theo số chữ số dư
  // (mỗi hệ số ≤ (W − 15)/n chữ số, trần 12), điều kiện tổng chữ số ≤ W − 15 vẫn giữ nguyên để còn 15 chữ số kiểm chứng
  function gioiHanHeSo(n, W){ return Math.min(12, Math.max(7, Math.floor((W - 15) / n))); }
  // kiểm quan hệ (giống quanHe): khớp đến sai số làm tròn, hệ số nhỏ, còn dư ≥ 15 chữ số kiểm chứng
  function quanHePSLQ(v, W){ var c = pslq(v, W); if (!c || c[0] === 0n) return null;
    var res = 0n, tong = 0n, mx = 0n, can = 0; for (var j = 0; j < v.length; j++) { res += c[j] * v[j]; tong += abs(c[j]); if (abs(c[j]) > mx) mx = abs(c[j]); if (c[j]) can += abs(c[j]).toString().length; }
    if (abs(res) > 4n * tong + 4n || can > W - 15 || mx.toString().length > gioiHanHeSo(v.length, W)) return null; return c; }
  function phanSo(p, q){ if (q < 0n) { p = -p; q = -q; } var g = ucln(p, q) || 1n; return [p / g, q / g]; }
  // Ghép các hạng tử (hệ số hữu tỉ, hằng số) thành chuỗi và TeX
  function ghep(hang){
    // hữu tỉ âm đứng sau (e - 2 thay vì -2 + e), hữu tỉ dương đứng trước (2 - pi^2/6)
    if (hang.length > 1 && !hang[0].k && hang[0].q[0] < 0n && hang.slice(1).some(function(h){ return h.q[0] > 0n; })) hang = hang.slice(1).concat([hang[0]]);
    var s = '', tex = '', dau = true;
    hang.forEach(function(h){
      var p = h.q[0], q = h.q[1]; if (p === 0n) return;
      var am = p < 0n, a = abs(p), K = h.k;
      var st, tt;
      if (!K) { st = q === 1n ? String(a) : a + '/' + q; tt = q === 1n ? String(a) : '\\frac{' + a + '}{' + q + '}'; }
      else if (K.nghich) { // a/(q·pi) thay vì a·(1/pi)/q
        st = a + '/' + (q === 1n ? (/\^/.test(K.nghich) ? '(' + K.nghich + ')' : K.nghich) : '(' + q + '*' + K.nghich + ')');
        tt = '\\frac{' + a + '}{' + (q === 1n ? '' : String(q)) + K.tex.replace(/^\\frac\{1\}\{(.*)\}$/, '$1') + '}'; }
      else { var nhanTo = a === 1n ? K.s : a + '*' + K.s;
        st = q === 1n ? nhanTo : (/[+\-]/.test(nhanTo) ? '(' + nhanTo + ')' : nhanTo) + '/' + q;
        tt = q === 1n ? (a === 1n ? '' : String(a)) + K.tex : '\\frac{' + (a === 1n ? '' : String(a)) + K.tex + '}{' + q + '}'; }
      if (dau) { s += (am ? '-' : '') + st; tex += (am ? '-' : '') + tt; dau = false; }
      else { s += (am ? ' - ' : ' + ') + st; tex += (am ? ' - ' : ' + ') + tt; }
    });
    if (dau) return { s: '0', tex: '0' };
    return { s: s, tex: tex };
  }
  function boChinhPhuong(D){ // D = k²·m, m không chính phương; trả [k, m]
    var k = 1n, m = D, p = 2n;
    while (p * p <= m && p < 100000n) { while (m % (p * p) === 0n) { m /= p * p; k *= p; } p += p === 2n ? 1n : 2n; }
    return [k, m];
  }

  /*
   * nhanDang(x, chuSo): x là chuỗi thập phân (đã tin được chuSo chữ số có nghĩa).
   * Trả { s, tex, chuSo } hoặc null.
   */
  function nhanDang(x, chuSo){
    chuSo = Math.min(chuSo | 0, 140); // 14/12/2026: trần 100 -> 140 chữ số (hằng số gốc đủ 150)
    if (!(chuSo >= 30)) return null;
    var m = /^\s*[+-]?(\d*)\.?(\d*)/.exec(String(x)); if (!m) return null;
    // độ lớn: chữ số trước dấu phẩy ăn vào số chữ số tin được sau dấu phẩy
    var X0 = chuoiThanhBig(x, 0); var nguyenLen = X0 === null ? 0 : abs(X0).toString().length;
    var W = chuSo - (X0 && X0 !== 0n ? nguyenLen : 0) - 2;
    if (/e-/i.test(String(x))) { var mm = /e-(\d+)/i.exec(String(x)); W = chuSo + parseInt(mm[1], 10) - 2; }
    if (W < 28) return null;
    var Xw = chuoiThanhBig(x, W); if (Xw === null) return null;
    if (Xw === 0n) return { s: '0', tex: '0', chuSo: chuSo };
    var giam = 10n ** BigInt(P - W);
    function thu(khoa, dungPSLQ){
      var v = [Xw, 10n ** BigInt(W)].concat(khoa.map(function(k){ var t = HANG[k].v; return (t * 2n + giam) / (2n * giam); }));
      var c = dungPSLQ ? quanHePSLQ(v, W) : quanHe(v, W); if (!c) return null;
      var c0 = c[0], hang = [{ q: phanSo(-c[1], c0), k: null }];
      khoa.forEach(function(k, i){ hang.push({ q: phanSo(-c[i + 2], c0), k: HANG[k] }); });
      // hằng số đứng trước, hữu tỉ đứng sau khi hữu tỉ là số âm nhỏ? giữ thứ tự: hữu tỉ trước (2 - pi^2/6)
      var r = ghep(hang); r.chuSo = chuSo; return r;
    }
    var r = thu([]); if (r) return r;
    var i;
    for (i = 0; i < DON.length; i++) { r = thu([DON[i]]); if (r) return r; }
    for (i = 0; i < CAP.length; i++) { r = thu(CAP[i]); if (r) return r; }
    for (i = 0; i < BA.length; i++) { r = thu(BA[i]); if (r) return r; }
    // họ theo trọng số, tìm quan hệ bằng PSLQ (nhiều hằng số cùng lúc)
    for (i = 0; i < HO.length; i++) { r = thu(HO[i], true); if (r) { r.cach = 'PSLQ'; return r; } }
    // nghiệm bậc hai: c2·x² + c1·x + c0 = 0
    var T2 = 10n ** BigInt(W), X2 = Xw * Xw / T2;
    var c = quanHe([Xw, T2, X2], W);
    if (c) { var A = c[2], Bq = c[0], C = c[1];
      if (A !== 0n) { var D = Bq * Bq - 4n * A * C;
        if (D > 0n) { var km = boChinhPhuong(D), k = km[0], mm2 = km[1];
          if (mm2 > 1n) { // x = (−B ± k√m)/(2A): chọn dấu theo giá trị số
            var rm = isqrt(mm2 * T2 * T2), cong = (-Bq * T2 + k * rm) * T2 / (2n * A * T2), dung = abs(cong - Xw) < abs((-Bq * T2 - k * rm) * T2 / (2n * A * T2) - Xw);
            var sgn = dung ? 1n : -1n, mau = 2n * A, tu0 = -Bq, tu1 = sgn * k;
            if (mau < 0n) { mau = -mau; tu0 = -tu0; tu1 = -tu1; }
            var g = ucln(ucln(tu0, tu1), mau) || 1n; tu0 /= g; tu1 /= g; mau /= g;
            var Kc = { s: 'sqrt(' + mm2 + ')', tex: '\\sqrt{' + mm2 + '}' };
            if (mau === 1n) r = ghep([{ q: [tu0, 1n], k: null }, { q: [tu1, 1n], k: Kc }]);
            else { var tr = ghep([{ q: [tu0, 1n], k: null }, { q: [tu1, 1n], k: Kc }]);
              r = { s: tu0 === 0n ? tr.s + '/' + mau : '(' + tr.s + ')/' + mau, tex: '\\frac{' + tr.tex + '}{' + mau + '}' }; }
            r.chuSo = chuSo; return r; } } } }
    return null;
  }
  return { nhanDang: nhanDang, HANG: HANG, P: P };
}
if (typeof module !== 'undefined') module.exports = loiNhanDang;
