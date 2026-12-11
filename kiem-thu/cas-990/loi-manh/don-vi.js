// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
/*
 * don-vi.js — MÔ-ĐUN ĐƠN VỊ VẬT LÝ VÀ HẰNG SỐ cho lõi ISACAL 990.
 *
 * Tính toán có đơn vị và phân tích thứ nguyên (mức Qalculate!/HP Prime), tự viết, KHÔNG dùng math.unit.
 * math.js chỉ dùng để lấy BigNumber 70 chữ số cho sin/cos/tan/exp/ln (tạo thể hiện riêng, khởi tạo lười).
 *
 * SỐ HỌC
 *   Mọi giá trị là  (n/d)·π^p  với n, d là BigInt, p nguyên, kèm cờ x ("xấp xỉ").
 *   - Hệ số đổi đơn vị và hằng số "đúng theo định nghĩa" là phân số ĐÚNG (inch = 127/5000 m, ...);
 *     đơn vị/hằng số đúng nhưng vô tỉ (độ góc = π/180, pc = 648000/π au, ħ = h/2π, σ = 2π⁵k⁴/(15h³c²))
 *     giữ lũy thừa của π ở dạng ký hiệu nên nhân/chia vẫn đúng tuyệt đối.
 *   - Cờ x bật khi có hằng số ĐO (CODATA có sai số), căn không khai được, hàm siêu việt, hoặc phải cộng
 *     hai số có lũy thừa π khác nhau. Khi đó tính ở 70 chữ số, in tối đa 40 chữ số.
 *   - Kết quả in theo `chuSo` chữ số có nghĩa bằng phép làm tròn trên số nguyên lớn: 72 km/h ra đúng "20 m/s".
 *
 * CÚ PHÁP (tự phân tích, không dùng math.parse vì cần "°C", "µ", "Ω", nhân ngầm và đơn vị hỗn hợp)
 *   - Số dùng dấu chấm thập phân (0.05 là 1/20 đúng), có thể có e±n. KHÔNG nhận dấu phẩy thập phân.
 *   - + - * / ^ và ngoặc; nhận thêm "·", "×", "⋅" (nhân), "÷" (chia), "−" (trừ), số mũ trên "²", "³", "⁻¹".
 *   - NHÂN NGẦM (viết liền/cách nhau bằng dấu cách) ƯU TIÊN CAO HƠN * và /, giống GNU units:
 *       "5 km / 25 min" = (5 km)/(25 min);  "J/kg K" = J/(kg·K);  "1/2 s" = 1/(2 s)  (muốn nửa giây: "(1/2) s").
 *     Lũy thừa ưu tiên cao hơn nhân ngầm: "2 m^2" = 2·(m²). Dấu âm đứng đầu ưu tiên thấp hơn lũy thừa.
 *   - ĐƠN VỊ HỖN HỢP: trong một chuỗi nhân ngầm, một SỐ đứng ngay sau một ĐƠN VỊ mở đầu số hạng mới và các
 *     số hạng được CỘNG: "5 ft 7 in" = 5 ft + 7 in, "1 h 30 min" = 1 h + 30 min. Khác thứ nguyên thì báo lỗi.
 *   - Hàm: sqrt, cbrt, abs, sin, cos, tan (đối số không thứ nguyên; góc là không thứ nguyên nên "sin(30 deg)"
 *     tự đổi độ → rad), asin, acos, atan (trả rad), exp, ln, log (cơ số 10) — đối số phải không thứ nguyên.
 *   - Hằng: pi (π), e (cơ số tự nhiên), hằng số vật lý có tiền tố "_" (_c, _h, _NA, ...; xem danhSach()).
 *
 * NHIỆT ĐỘ (°C, °F có điểm gốc)
 *   1. "số °C" / "số °F" đứng riêng là NHIỆT ĐỘ (có điểm gốc): doi("25 °C","K") = 298.15; doi("100 °F","°C").
 *   2. °C/°F không kèm số nằm trong tích/thương/lũy thừa là KHOẢNG nhiệt độ: J/(kg·°C) = J/(kg·K), 1 °F = 5/9 K.
 *   3. Hiệu hai nhiệt độ là KHOẢNG (kết quả theo K): "100 °C - 25 °C" = 75 K. Nhiệt độ ± khoảng (K) = nhiệt độ.
 *      Tổng hai nhiệt độ có điểm gốc ("20 °C + 5 °C") không có nghĩa → báo lỗi (viết "20 °C + 5 K").
 *   4. "số °C" đem NHÂN/CHIA/LŨY THỪA là mơ hồ (25 °C là 298.15 K hay khoảng 25 K?) → BÁO LỖI, không đoán:
 *      viết "298.15 K" (nhiệt độ tuyệt đối, ví dụ trong pV = nRT) hoặc "25 K" (khoảng, ví dụ trong Q = mcΔt).
 *   5. Đại lượng thuần K đổi sang °C/°F coi là nhiệt độ (trừ điểm gốc), riêng kết quả của một phép TRỪ hai
 *      nhiệt độ thì là khoảng (không trừ điểm gốc).
 *
 * ĐƠN VỊ KẾT QUẢ của tinh(): "số × một đơn vị" giữ đơn vị đã viết; cộng/trừ theo số hạng đầu; nhân/chia giữa
 *   các đại lượng gộp về đơn vị SI có tên nếu thứ nguyên khớp đúng một trong N, J, W, Pa, C, V, Ω, F, H, T, Wb, S;
 *   không thì SI cơ bản. (Hz/Bq cùng s⁻¹, Gy/Sv cùng m²/s², lm ≡ cd nên không tự gộp; Hz chỉ nêu ở goiY.)
 *
 * NGUỒN HỆ SỐ: SI Brochure 9 (2019), NIST SP 811 (2008) phụ lục B, IAU 2012 B2 (au), IAU 2015 B2 (pc),
 *   CODATA 2022 (bảng NIST allascii, đã đối chiếu từng hằng số). Xem trường `nguon`/`ghiChu` trong danhSach().
 *
 * LỖI: mọi hàm ném Error (name = 'LoiDonVi') với thông điệp tiếng Việt khi sai cú pháp, sai thứ nguyên,
 *   đơn vị lạ... Không bao giờ trả kết quả đoán.
 */
function loiDonVi(math, tuyChon){
  'use strict';

  /* ===================== 1. Số hữu tỉ BigInt kèm lũy thừa π ===================== */
  const B0 = 0n, B1 = 1n, B10 = 10n;
  const SO_CHU_SO_TRONG = 70;                       // chữ số giữ khi phải xấp xỉ
  function loi(tb){ const e = new Error(tb); e.name = 'LoiDonVi'; return e; }
  function bAbs(a){ return a < B0 ? -a : a; }
  function bGcd(a, b){ a = bAbs(a); b = bAbs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
  function lt10(k){ return B10 ** BigInt(k); }
  function soCS(a){ return bAbs(a).toString().length; }

  // Tạo giá trị (n/d)·π^p đã rút gọn; x = true nếu là số xấp xỉ.
  function V(n, d, p, x){
    if (d === B0) throw loi('Chia cho 0');
    if (d < B0) { n = -n; d = -d; }
    if (n === B0) return { n: B0, d: B1, p: 0, x: !!x };
    const g = bGcd(n, d);
    if (g !== B1) { n /= g; d /= g; }
    return { n: n, d: d, p: p || 0, x: !!x };
  }
  const V0 = V(B0, B1, 0, false), V1 = V(B1, B1, 0, false);
  function vNguyen(k){ return V(BigInt(k), B1, 0, false); }

  // Đọc chuỗi số thập phân ("1.5e-3", ".5", "12") hoặc phân số "a/b" thành phân số ĐÚNG.
  function vDoc(s){
    s = String(s).trim();
    const gach = s.indexOf('/');
    if (gach > 0) return vChia(vDoc(s.slice(0, gach)), vDoc(s.slice(gach + 1)));
    const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(s);
    if (!m || (m[2] === '' && (m[3] === undefined || m[3] === ''))) throw loi('Số không hợp lệ: ' + s);
    const le = m[3] || '';
    let n = BigInt((m[2] || '0') + le), d = lt10(le.length);
    const mu = m[4] ? parseInt(m[4], 10) : 0;
    if (Math.abs(mu) > 5000) throw loi('Số mũ quá lớn: ' + s);
    if (mu > 0) n *= lt10(mu); else if (mu < 0) d *= lt10(-mu);
    if (m[1] === '-') n = -n;
    return V(n, d, 0, false);
  }

  // Làm tròn n/d về k chữ số có nghĩa (nửa thì làm tròn ra xa 0). Trả [dấu, q (k chữ số), e] : |n/d| ≈ q·10^(e-k+1).
  function lamTron(n, d, k){
    const dau = n < B0 ? -1 : 1, an = bAbs(n);
    let e = soCS(an) - soCS(d), q;
    for (;;) {
      const dich = k - 1 - e;
      let tu = an, mau = d;
      if (dich >= 0) tu *= lt10(dich); else mau *= lt10(-dich);
      q = (2n * tu + mau) / (2n * mau);
      if (q < lt10(k - 1)) { e -= 1; continue; }
      if (q >= lt10(k)) { q /= B10; e += 1; }
      break;
    }
    return [dau, q, e];
  }

  // Số π (75 chữ số sau dấu phẩy, đã đối chiếu mpmath) dưới dạng phân số.
  const PI_HT = vDoc('3.141592653589793238462643383279502884197169399375105820974944592307816406286');

  // Giữ cỡ số xấp xỉ trong tầm kiểm soát (làm tròn về 70 chữ số có nghĩa khi tử/mẫu quá dài).
  function gon(v){
    if (!v.x || v.n === B0) return v;
    if (soCS(v.n) <= 160 && soCS(v.d) <= 160) return v;
    const r = lamTron(v.n, v.d, SO_CHU_SO_TRONG), mu = r[2] - SO_CHU_SO_TRONG + 1;
    let n = r[1], d = B1;
    if (mu >= 0) n *= lt10(mu); else d = lt10(-mu);
    return V(r[0] < 0 ? -n : n, d, v.p, true);
  }
  // Đưa về p = 0 (nhân π^p dạng số, đánh dấu xấp xỉ).
  function phang(v){
    if (v.p === 0) return v;
    let n = v.n, d = v.d;
    const k = Math.abs(v.p);
    if (k > 64) throw loi('Lũy thừa của π quá lớn');
    const pn = PI_HT.n ** BigInt(k), pd = PI_HT.d ** BigInt(k);
    if (v.p > 0) { n *= pn; d *= pd; } else { n *= pd; d *= pn; }
    return gon(V(n, d, 0, true));
  }
  function vCong(a, b){
    if (a.n === B0) return V(b.n, b.d, b.p, a.x || b.x);
    if (b.n === B0) return V(a.n, a.d, a.p, a.x || b.x);
    if (a.p !== b.p) { a = phang(a); b = phang(b); }
    return gon(V(a.n * b.d + b.n * a.d, a.d * b.d, a.p, a.x || b.x));
  }
  function vDoi(a){ return { n: -a.n, d: a.d, p: a.p, x: a.x }; }
  function vTru(a, b){ return vCong(a, vDoi(b)); }
  function vNhan(a, b){ return gon(V(a.n * b.n, a.d * b.d, a.p + b.p, a.x || b.x)); }
  function vChia(a, b){
    if (b.n === B0) throw loi('Chia cho 0');
    return gon(V(a.n * b.d, a.d * b.n, a.p - b.p, a.x || b.x));
  }
  function vDau(a){ return a.n < B0 ? -1 : (a.n > B0 ? 1 : 0); }
  function vBang(a, b){ return a.p === b.p ? (a.n === b.n && a.d === b.d) : vTru(a, b).n === B0; }
  function vLaHuuTi(a){ return a.p === 0 || a.n === B0; }

  // Căn bậc b nguyên (phần nguyên) của số nguyên không âm t — Newton trên BigInt.
  function canNguyen(t, b){
    if (t < 2n) return t;
    const bb = BigInt(b);
    let x = lt10(Math.ceil(t.toString().length / b) + 1);
    for (;;) {
      const y = ((bb - B1) * x + t / (x ** (bb - B1))) / bb;
      if (y >= x) return x;
      x = y;
    }
  }
  function canDung(t, b){ const r = canNguyen(t, b); return r ** BigInt(b) === t ? r : null; }

  // Lũy thừa nguyên.
  function vLuyThuaNguyen(a, k){
    if (k === 0) return V1;
    const m = BigInt(Math.abs(k));
    const r = V(a.n ** m, a.d ** m, a.p * Math.abs(k), a.x);
    return gon(k > 0 ? r : vChia(V1, r));
  }
  // Căn bậc b (b ≥ 2): đúng nếu khai được, không thì xấp xỉ 70 chữ số.
  function vCan(a, b){
    if (a.n === B0) return V0;
    if (a.n < B0) {
      if (b % 2 === 0) throw loi('Không khai căn bậc chẵn của số âm');
      return vDoi(vCan(vDoi(a), b));
    }
    if (a.p % b === 0) {
      const rn = canDung(a.n, b), rd = canDung(a.d, b);
      if (rn !== null && rd !== null) return V(rn, rd, a.p / b, a.x);
    }
    a = phang(a);
    // r = floor( (n·10^(b·K)/d)^(1/b) ) / 10^K, chọn K để r có khoảng 72 chữ số.
    const K = Math.ceil((72 * b - (soCS(a.n) - soCS(a.d))) / b) + 1;
    let t;
    if (K >= 0) t = a.n * lt10(b * K) / a.d; else t = a.n / (a.d * lt10(-b * K));
    const r = canNguyen(t, b);
    return K >= 0 ? V(r, lt10(K), 0, true) : V(r * lt10(-K), B1, 0, true);
  }

  /* ---- BigNumber (math.js) cho hàm siêu việt: khởi tạo lười ---- */
  let M = null;
  function layM(){
    if (!M) { M = math.create(math.all); M.config({ number: 'BigNumber', precision: SO_CHU_SO_TRONG }); }
    return M;
  }
  function sangBN(v){ v = phang(v); const m = layM(); return m.bignumber(v.n.toString()).div(m.bignumber(v.d.toString())); }
  function tuBN(b){
    if (!b || typeof b.isFinite !== 'function' || !b.isFinite()) throw loi('Kết quả không xác định hoặc quá lớn');
    if (b.isZero()) return V(B0, B1, 0, true);
    // chặn cỡ số trước khi in ra chuỗi (9^9^9 có hàng trăm triệu chữ số)
    const lon = b.abs(), m = layM();
    if (lon.gt(m.bignumber('1e5000')) || lon.lt(m.bignumber('1e-5000'))) throw loi('Kết quả vượt ngoài tầm tính (lớn hơn 1e5000 hoặc nhỏ hơn 1e-5000)');
    const r = vDoc(b.toFixed());
    return V(r.n, r.d, 0, true);
  }

  /* ---- In số ---- */
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  function chuoiTuChuSo(dau, chu, e, choPhepThuong){
    // chu: chuỗi chữ số có nghĩa (đã bỏ số 0 cuối), e: số mũ của chữ số đầu.
    const am = dau < 0 ? '-' : '';
    if (choPhepThuong) {
      if (e >= 0) {
        if (chu.length <= e + 1) return am + chu + '0'.repeat(e + 1 - chu.length);
        return am + chu.slice(0, e + 1) + '.' + chu.slice(e + 1);
      }
      return am + '0.' + '0'.repeat(-e - 1) + chu;
    }
    return am + chu[0] + (chu.length > 1 ? '.' + chu.slice(1) : '') + 'e' + e;
  }
  // Thập phân làm tròn theo k chữ số có nghĩa.
  function inTron(v, k){
    v = phang(v);
    if (v.n === B0) return '0';
    const r = lamTron(v.n, v.d, k);
    const chu = r[1].toString().replace(/0+$/, '');
    return chuoiTuChuSo(r[0], chu, r[2], r[2] >= -7 && r[2] < k);
  }
  // Thập phân ĐÚNG nếu là số thập phân hữu hạn không quá 40 chữ số có nghĩa; không thì null.
  function inDung(v){
    if (v.x || v.p !== 0) return null;
    if (v.n === B0) return '0';
    let d = v.d, a2 = 0, a5 = 0;
    while (d % 2n === B0) { d /= 2n; a2++; }
    while (d % 5n === B0) { d /= 5n; a5++; }
    if (d !== B1) return null;
    const t = Math.max(a2, a5);
    const nguyen = bAbs(v.n) * lt10(t) / v.d;               // |v| = nguyen / 10^t
    const chuDu = nguyen.toString(), chu = chuDu.replace(/0+$/, '');
    if (chu.length > 40) return null;
    const e = chuDu.length - 1 - t;
    return chuoiTuChuSo(v.n < B0 ? -1 : 1, chu, e, e >= -7 && e <= 20);
  }
  function inPhanSo(v){
    if (v.x || v.p !== 0) return null;
    if (soCS(v.n) + soCS(v.d) > 60) return null;
    return v.d === B1 ? v.n.toString() : v.n.toString() + '/' + v.d.toString();
  }
  // Dạng đúng có π, ví dụ "π/180", "648000/π", "2π⁵/15".
  function inDangPi(v){
    if (v.x || v.p === 0) return null;
    if (soCS(v.n) + soCS(v.d) > 26) return null;
    const k = Math.abs(v.p), pi = 'π' + (k === 1 ? '' : String(k).split('').map(function (c) { return SUP[c]; }).join(''));
    const an = bAbs(v.n), am = v.n < B0 ? '-' : '';
    if (v.p > 0) return am + (an === B1 ? '' : an.toString()) + pi + (v.d === B1 ? '' : '/' + v.d.toString());
    return am + an.toString() + '/' + (v.d === B1 ? pi : '(' + v.d.toString() + pi + ')');
  }
  // Bộ chuỗi mô tả một giá trị.
  function moTaSo(v, chuSo){
    const thapPhan = inTron(v, chuSo), dung = !v.x;
    let giaTri = thapPhan;
    const ps = inPhanSo(v);
    if (dung && v.p === 0) {
      const d = inDung(v);
      if (d !== null) giaTri = d;
      else if (ps !== null && soCS(v.n) <= 9 && soCS(v.d) <= 9) giaTri = ps;
    }
    const kq = { giaTri: giaTri, thapPhan: thapPhan, phanSo: ps, dung: dung };
    const dp = inDangPi(v);
    if (dp !== null) kq.dangDung = dp;
    return kq;
  }

  /* ===================== 2. Thứ nguyên ===================== */
  // Thứ tự: m, kg, s, A, K, mol, cd, bit. Mỗi số mũ là phân số [tử, mẫu] (số nguyên JS nhỏ).
  const SO_CHIEU = 8;
  const KH_SI = ['m', 'kg', 's', 'A', 'K', 'mol', 'cd', 'bit'];
  const KH_TN = ['L', 'M', 'T', 'I', 'Θ', 'N', 'J', 'bit'];
  const THU_TU_IN_SI = [1, 0, 2, 3, 4, 5, 6, 7];      // kg·m·s·A·K·mol·cd·bit
  const THU_TU_IN_TN = [1, 0, 2, 3, 4, 5, 6, 7];      // M·L·T·I·Θ·N·J
  function uc(a, b){ a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
  function ps(n, d){ if (d < 0) { n = -n; d = -d; } const g = uc(n, d) || 1; return [n / g, d / g]; }
  function D(o){
    const r = [];
    for (let i = 0; i < SO_CHIEU; i++) r.push([o && o[KH_SI[i]] ? o[KH_SI[i]] : 0, 1]);
    return r;
  }
  const DIM0 = D(null), DIM_K = D({ K: 1 });
  function dNhan(a, b, dau){
    const r = [];
    for (let i = 0; i < SO_CHIEU; i++) r.push(ps(a[i][0] * b[i][1] + dau * b[i][0] * a[i][1], a[i][1] * b[i][1]));
    return r;
  }
  function dMu(a, e){ return a.map(function (x) { return ps(x[0] * e[0], x[1] * e[1]); }); }
  function dBang(a, b){ for (let i = 0; i < SO_CHIEU; i++) if (a[i][0] !== b[i][0] || a[i][1] !== b[i][1]) return false; return true; }
  function dKhong(a){ return a.every(function (x) { return x[0] === 0; }); }
  function dKhoa(a){ return a.map(function (x) { return x[0] + '/' + x[1]; }).join(','); }
  function chuMu(x, boDau){
    const n = boDau ? Math.abs(x[0]) : x[0];
    if (x[1] === 1) return n === 1 ? '' : String(n).split('').map(function (c) { return SUP[c]; }).join('');
    return '^(' + n + '/' + x[1] + ')';
  }
  // "kg·m·s⁻²"
  function inDimMu(a, kh, thuTu){
    const p = [];
    thuTu.forEach(function (i) { if (a[i][0] !== 0) p.push(kh[i] + chuMu(a[i], false)); });
    return p.length ? p.join('·') : '1';
  }
  // "kg·m/s²", "m²/(s²·K)"; không có tử thì dùng dạng số mũ âm.
  function inDimGach(a){
    const tu = [], mau = [];
    THU_TU_IN_SI.forEach(function (i) {
      if (a[i][0] > 0) tu.push(KH_SI[i] + chuMu(a[i], false));
      else if (a[i][0] < 0) mau.push(KH_SI[i] + chuMu(a[i], true));
    });
    if (!tu.length && !mau.length) return '';
    if (!tu.length) return inDimMu(a, KH_SI, THU_TU_IN_SI);
    if (!mau.length) return tu.join('·');
    return tu.join('·') + '/' + (mau.length > 1 ? '(' + mau.join('·') + ')' : mau[0]);
  }
  function inThuNguyen(a){ return inDimMu(a, KH_TN, THU_TU_IN_TN); }

  /* ===================== 3. Bảng tiền tố và đơn vị ===================== */
  // [ký hiệu, tên, số mũ 10] — SI Brochure 9 (kể cả ronna, quetta, ronto, quecto thêm năm 2022).
  const TIEN_TO = [
    ['Q', 'quetta', 30], ['R', 'ronna', 27], ['Y', 'yotta', 24], ['Z', 'zetta', 21], ['E', 'exa', 18], ['P', 'peta', 15],
    ['T', 'tera', 12], ['G', 'giga', 9], ['M', 'mega', 6], ['k', 'kilo', 3], ['h', 'hecto', 2], ['da', 'deca', 1],
    ['d', 'deci', -1], ['c', 'centi', -2], ['m', 'mili', -3], ['µ', 'micro', -6], ['n', 'nano', -9], ['p', 'pico', -12],
    ['f', 'femto', -15], ['a', 'atto', -18], ['z', 'zepto', -21], ['y', 'yocto', -24], ['r', 'ronto', -27], ['q', 'quecto', -30]
  ];
  // Tiền tố nhị phân IEC 80000-13, chỉ áp cho bit và byte.
  const TIEN_TO_NHI_PHAN = [['Ki', 'kibi', 10], ['Mi', 'mebi', 20], ['Gi', 'gibi', 30], ['Ti', 'tebi', 40], ['Pi', 'pebi', 50], ['Ei', 'exbi', 60], ['Zi', 'zebi', 70], ['Yi', 'yobi', 80]];
  const TT_TAT_CA = TIEN_TO.map(function (t) { return t[0]; });
  const TT_LON = ['k', 'M', 'G', 'T', 'P', 'E', 'Z', 'Y', 'R', 'Q'];

  const BANG = [];            // danh sách đơn vị
  const TRA = Object.create(null);   // ký hiệu/tên khác → đơn vị
  // dv(ký hiệu, tên tiếng Việt, loại, hệ số SI (chuỗi phân số đúng hoặc giá trị V), thứ nguyên, tùy chọn)
  //   tùy chọn: tt = true (mọi tiền tố SI) hoặc mảng tiền tố được phép; np = true (thêm tiền tố nhị phân);
  //             khac = ký hiệu/tên khác; thang = 'C'|'F' (nhiệt độ có điểm gốc); nguon, ghiChu; x = hệ số đo.
  function dv(kyHieu, ten, loai, heSo, dim, o){
    o = o || {};
    const u = {
      kyHieu: kyHieu, ten: ten, loai: loai, heSo: typeof heSo === 'string' ? vDoc(heSo) : heSo, dim: dim,
      tt: o.tt === true ? TT_TAT_CA : (o.tt || null), np: !!o.np, khac: o.khac || [], thang: o.thang || null,
      nguon: o.nguon || 'SI Brochure 9', ghiChu: o.ghiChu || ''
    };
    BANG.push(u);
    [kyHieu].concat(u.khac).forEach(function (k) {
      if (TRA[k]) throw loi('Trùng ký hiệu đơn vị: ' + k);
      TRA[k] = u;
    });
    return u;
  }
  const vPi = V(B1, B1, 1, false);
  function vv(s, p){ const r = vDoc(s); return V(r.n, r.d, p, false); }
  const SP811 = 'NIST SP 811 (2008), phụ lục B';
  const dLuc = D({ kg: 1, m: 1, s: -2 }), dNL = D({ kg: 1, m: 2, s: -2 }), dCS = D({ kg: 1, m: 2, s: -3 }), dAS = D({ kg: 1, m: -1, s: -2 });

  // --- 7 đơn vị cơ bản SI (kg được định nghĩa qua g để tiền tố áp đúng) ---
  dv('m', 'mét', 'độ dài', '1', D({ m: 1 }), { tt: true });
  dv('kg', 'kilôgam', 'khối lượng', '1', D({ kg: 1 }));
  dv('g', 'gam', 'khối lượng', '1e-3', D({ kg: 1 }), { tt: true });
  dv('s', 'giây', 'thời gian', '1', D({ s: 1 }), { tt: true, khac: ['giây'] });
  dv('A', 'ampe', 'dòng điện', '1', D({ A: 1 }), { tt: true });
  dv('K', 'kelvin', 'nhiệt độ', '1', DIM_K, { tt: true });
  dv('mol', 'mol', 'lượng chất', '1', D({ mol: 1 }), { tt: true });
  dv('cd', 'candela', 'cường độ sáng', '1', D({ cd: 1 }), { tt: true });
  // --- góc (không thứ nguyên) ---
  dv('rad', 'radian', 'góc', '1', DIM0, { tt: true });
  dv('sr', 'steradian', 'góc khối', '1', DIM0, { tt: true });
  dv('°', 'độ (góc)', 'góc', vv('1/180', 1), DIM0, { khac: ['deg', 'độ'], ghiChu: 'π/180 rad (đúng, vô tỉ)' });
  dv('′', 'phút góc', 'góc', vv('1/10800', 1), DIM0, { khac: ['arcmin'], ghiChu: 'π/10800 rad' });
  dv('″', 'giây góc', 'góc', vv('1/648000', 1), DIM0, { khac: ['arcsec'], ghiChu: 'π/648000 rad' });
  dv('gon', 'grad (gon)', 'góc', vv('1/200', 1), DIM0, { khac: ['grad'], ghiChu: 'π/200 rad', nguon: SP811 });
  dv('rev', 'vòng', 'góc', vv('2', 1), DIM0, { khac: ['vòng'], ghiChu: '2π rad', nguon: SP811 });
  // --- đơn vị dẫn xuất SI có tên ---
  dv('Hz', 'héc', 'tần số', '1', D({ s: -1 }), { tt: true });
  dv('N', 'niutơn', 'lực', '1', dLuc, { tt: true });
  dv('Pa', 'paxcan', 'áp suất', '1', dAS, { tt: true });
  dv('J', 'jun', 'năng lượng', '1', dNL, { tt: true });
  dv('W', 'oát', 'công suất', '1', dCS, { tt: true });
  dv('C', 'culông', 'điện', '1', D({ A: 1, s: 1 }), { tt: true });
  dv('V', 'vôn', 'điện', '1', D({ kg: 1, m: 2, s: -3, A: -1 }), { tt: true });
  dv('F', 'fara', 'điện', '1', D({ kg: -1, m: -2, s: 4, A: 2 }), { tt: true });
  dv('Ω', 'ôm', 'điện', '1', D({ kg: 1, m: 2, s: -3, A: -2 }), { tt: true, khac: ['ohm', 'Ohm'] });
  dv('S', 'simen', 'điện', '1', D({ kg: -1, m: -2, s: 3, A: 2 }), { tt: true });
  dv('Wb', 'vêbe', 'từ', '1', D({ kg: 1, m: 2, s: -2, A: -1 }), { tt: true });
  dv('T', 'tesla', 'từ', '1', D({ kg: 1, s: -2, A: -1 }), { tt: true });
  dv('H', 'henry', 'từ', '1', D({ kg: 1, m: 2, s: -2, A: -2 }), { tt: true });
  dv('lm', 'lumen', 'quang', '1', D({ cd: 1 }), { tt: true });
  dv('lx', 'lux', 'quang', '1', D({ cd: 1, m: -2 }), { tt: true });
  dv('Bq', 'becơren', 'phóng xạ', '1', D({ s: -1 }), { tt: true });
  dv('Gy', 'gray', 'phóng xạ', '1', D({ m: 2, s: -2 }), { tt: true });
  dv('Sv', 'sivơ', 'phóng xạ', '1', D({ m: 2, s: -2 }), { tt: true });
  dv('kat', 'katal', 'hoạt độ xúc tác', '1', D({ mol: 1, s: -1 }), { tt: true });
  // --- thời gian ---
  dv('min', 'phút', 'thời gian', '60', D({ s: 1 }), { khac: ['phút'] });
  dv('h', 'giờ', 'thời gian', '3600', D({ s: 1 }), { khac: ['giờ', 'hr'] });
  dv('d', 'ngày', 'thời gian', '86400', D({ s: 1 }), { khac: ['ngày', 'day'] });
  dv('wk', 'tuần', 'thời gian', '604800', D({ s: 1 }), { khac: ['tuần'], nguon: '7 ngày' });
  dv('yr', 'năm (Julius, 365.25 ngày)', 'thời gian', '31557600', D({ s: 1 }), { khac: ['năm'], nguon: 'IAU (năm Julius)', ghiChu: 'đúng 365.25 ngày; KHÁC năm chí tuyến 365.2422 ngày của GNU units' });
  // --- độ dài ---
  dv('in', 'inch', 'độ dài', '0.0254', D({ m: 1 }), { khac: ['inch'], nguon: SP811 });
  dv('ft', 'foot', 'độ dài', '0.3048', D({ m: 1 }), { nguon: SP811 });
  dv('yd', 'yard', 'độ dài', '0.9144', D({ m: 1 }), { nguon: SP811 });
  dv('mi', 'dặm Anh', 'độ dài', '1609.344', D({ m: 1 }), { khac: ['mile'], nguon: SP811 });
  dv('nmi', 'hải lý', 'độ dài', '1852', D({ m: 1 }), { nguon: SP811 });
  dv('Å', 'ångström', 'độ dài', '1e-10', D({ m: 1 }), { khac: ['angstrom'], nguon: SP811 });
  dv('au', 'đơn vị thiên văn', 'độ dài', '149597870700', D({ m: 1 }), { khac: ['AU'], nguon: 'SI Brochure 9, bảng 8 (IAU 2012 B2)' });
  dv('ly', 'năm ánh sáng', 'độ dài', '9460730472580800', D({ m: 1 }), { nguon: 'IAU: c × 1 năm Julius', ghiChu: '299792458 m/s × 31557600 s (đúng)' });
  dv('pc', 'parsec', 'độ dài', vv('96939420213600000', -1), D({ m: 1 }), { tt: ['k', 'M', 'G'], nguon: 'IAU 2015 B2', ghiChu: '648000/π au (đúng, vô tỉ)' });
  // --- khối lượng ---
  dv('t', 'tấn', 'khối lượng', '1000', D({ kg: 1 }), { tt: ['k', 'M', 'G'], khac: ['tấn'] });
  dv('tạ', 'tạ', 'khối lượng', '100', D({ kg: 1 }), { khac: ['ta'], nguon: 'tập quán Việt Nam (SGK Toán tiểu học)', ghiChu: '1 tạ = 100 kg; chưa xác minh trong phụ lục Nghị định 86/2012/NĐ-CP' });
  dv('yến', 'yến', 'khối lượng', '10', D({ kg: 1 }), { khac: ['yen'], nguon: 'tập quán Việt Nam (SGK Toán tiểu học)', ghiChu: '1 yến = 10 kg; chưa xác minh trong phụ lục Nghị định 86/2012/NĐ-CP' });
  dv('lạng', 'lạng', 'khối lượng', '0.1', D({ kg: 1 }), { khac: ['lang'], nguon: 'tập quán Việt Nam hiện nay', ghiChu: '1 lạng = 100 g (lạng cũ/lượng 37.5 g KHÔNG dùng ở đây); chưa xác minh trong phụ lục Nghị định 86/2012/NĐ-CP' });
  dv('lb', 'pound (avoirdupois)', 'khối lượng', '0.45359237', D({ kg: 1 }), { nguon: SP811 });
  dv('oz', 'ounce (avoirdupois)', 'khối lượng', '0.028349523125', D({ kg: 1 }), { nguon: SP811, ghiChu: '1/16 lb' });
  dv('ct', 'carat', 'khối lượng', '0.0002', D({ kg: 1 }), { nguon: SP811 });
  dv('u', 'đơn vị khối lượng nguyên tử (amu)', 'khối lượng', V(166053906892n, 10n ** 38n, 0, true), D({ kg: 1 }), { tt: ['k', 'M'], khac: ['Da', 'amu'], nguon: 'CODATA 2022', ghiChu: 'giá trị đo: 1.66053906892(52)e-27 kg' });
  // --- diện tích, thể tích ---
  dv('a', 'a (are)', 'diện tích', '100', D({ m: 2 }), { nguon: SP811 });
  dv('ha', 'hécta', 'diện tích', '10000', D({ m: 2 }));
  dv('L', 'lít', 'thể tích', '1e-3', D({ m: 3 }), { tt: true });
  dv('l', 'lít', 'thể tích', '1e-3', D({ m: 3 }), { tt: true });
  dv('gal', 'gallon Mỹ', 'thể tích', '0.003785411784', D({ m: 3 }), { nguon: SP811, ghiChu: '231 in³' });
  // --- vận tốc ---
  dv('kph', 'kilômét trên giờ', 'vận tốc', '5/18', D({ m: 1, s: -1 }), { nguon: '1000 m / 3600 s' });
  dv('mph', 'dặm trên giờ', 'vận tốc', '0.44704', D({ m: 1, s: -1 }), { nguon: SP811 });
  dv('kn', 'hải lý trên giờ (knot)', 'vận tốc', '463/900', D({ m: 1, s: -1 }), { khac: ['knot'], nguon: SP811, ghiChu: '1852 m / 3600 s' });
  // --- lực, áp suất ---
  dv('kgf', 'kilôgam lực', 'lực', '9.80665', dLuc, { nguon: SP811 });
  dv('lbf', 'pound lực', 'lực', '4.4482216152605', dLuc, { nguon: SP811, ghiChu: 'lb × 9.80665 m/s²' });
  dv('dyn', 'đyn', 'lực', '1e-5', dLuc, { nguon: SP811 });
  dv('bar', 'bar', 'áp suất', '1e5', dAS, { tt: true, nguon: SP811 });
  dv('atm', 'átmốtphe tiêu chuẩn', 'áp suất', '101325', dAS, { nguon: SP811 });
  // Vùng quy ước: 'qt' (quốc tế, mặc định: NIST SP 811) hoặc 'vn' (Việt Nam: theo sách giáo khoa và quy định trong nước).
  var VUNG_VN = !!(tuyChon && tuyChon.vung === 'vn');
  if (VUNG_VN) dv('mmHg', 'milimét thủy ngân (sách giáo khoa)', 'áp suất', '101325/760', dAS, { nguon: 'Sách giáo khoa Việt Nam', ghiChu: '1 atm = 760 mmHg (đúng); giá trị quy ước NIST là mmHg_qu' });
  else dv('mmHg', 'milimét thủy ngân (quy ước)', 'áp suất', '133.322387415', dAS, { nguon: SP811, ghiChu: '13595.1 kg/m³ × 9.80665 m/s² × 1 mm; 1 atm = 759.99989 mmHg (760 đúng là Torr)' });
  dv('mmHg_qu', 'milimét thủy ngân (quy ước NIST)', 'áp suất', '133.322387415', dAS, { nguon: SP811 });
  dv('Torr', 'torr', 'áp suất', '101325/760', dAS, { khac: ['torr'], nguon: SP811, ghiChu: '1 atm / 760 (đúng)' });
  dv('psi', 'pound lực trên inch vuông', 'áp suất', '8896443230521/1290320000', dAS, { nguon: SP811, ghiChu: 'lbf / in² = 6894.757293168… Pa' });
  // --- năng lượng, công suất ---
  if (VUNG_VN) dv('cal', 'calo', 'năng lượng', '4.1868', dNL, { tt: ['k'], nguon: 'Nghị định 86/2012/NĐ-CP (theo bản tóm tắt; chưa xác minh bản gốc)', ghiChu: 'calo nhiệt hóa học (4.184 J) là cal_th' });
  else dv('cal', 'calo (nhiệt hóa học)', 'năng lượng', '4.184', dNL, { tt: ['k'], nguon: SP811, ghiChu: 'calo nhiệt hóa học; calo quốc tế (4.1868 J) là cal_IT' });
  dv('cal_th', 'calo nhiệt hóa học', 'năng lượng', '4.184', dNL, { tt: ['k'], nguon: SP811 });
  dv('cal_IT', 'calo quốc tế (bảng hơi nước)', 'năng lượng', '4.1868', dNL, { tt: ['k'], nguon: SP811 });
  dv('eV', 'êlectron-vôn', 'năng lượng', '1.602176634e-19', dNL, { tt: true });
  dv('Wh', 'oát giờ', 'năng lượng', '3600', dNL, { tt: true });
  dv('BTU', 'đơn vị nhiệt Anh (BTU_IT)', 'năng lượng', '1055.05585262', dNL, { khac: ['Btu'], nguon: SP811 });
  dv('erg', 'éc', 'năng lượng', '1e-7', dNL, { nguon: SP811 });
  dv('hp', 'mã lực cơ học (Anh, 550 ft·lbf/s)', 'công suất', '37284993579113511/50000000000000', dCS, { nguon: SP811, ghiChu: '745.69987158227022 W' });
  dv('cv', 'mã lực mét (75 kgf·m/s)', 'công suất', '735.49875', dCS, { khac: ['PS'], nguon: SP811 });
  // --- nhiệt độ có điểm gốc ---
  dv('°C', 'độ Celsius', 'nhiệt độ', '1', DIM_K, { khac: ['degC', '℃'], thang: 'C', ghiChu: 't/°C = T/K − 273.15' });
  dv('°F', 'độ Fahrenheit', 'nhiệt độ', '5/9', DIM_K, { khac: ['degF', '℉'], thang: 'F', nguon: SP811, ghiChu: 'T/K = (t/°F + 459.67)·5/9' });
  // --- khác ---
  dv('M', 'mol trên lít (nồng độ mol)', 'nồng độ', '1000', D({ mol: 1, m: -3 }), { tt: ['m', 'µ', 'n'], nguon: 'mol/L' });
  dv('Ci', 'curi', 'phóng xạ', '3.7e10', D({ s: -1 }), { tt: ['m', 'µ', 'n', 'p', 'k'], nguon: SP811 });
  dv('%', 'phần trăm', 'tỉ lệ', '0.01', DIM0, {});
  dv('ppm', 'phần triệu', 'tỉ lệ', '1e-6', DIM0, {});
  dv('bit', 'bit', 'thông tin', '1', D({ bit: 1 }), { tt: TT_LON, np: true, nguon: 'IEC 80000-13' });
  dv('B', 'byte', 'thông tin', '8', D({ bit: 1 }), { tt: TT_LON, np: true, khac: ['byte'], nguon: 'IEC 80000-13' });

  const THANG = {
    C: { kyHieu: '°C', heSo: V1, goc: vDoc('273.15') },          // T/K = (t + 273.15)·1
    F: { kyHieu: '°F', heSo: vDoc('5/9'), goc: vDoc('459.67') }  // T/K = (t + 459.67)·5/9
  };
  const TEN_KHAC_TT = { 'u': 'µ', 'μ': 'µ' };   // "u" và mu Hy Lạp (U+03BC) thay cho ký hiệu micro (U+00B5)

  // Tra một tên đơn vị (có thể kèm tiền tố). Trả {ten (chuẩn), heSo, dim, thang}.
  function traDonVi(ten, khongGoiY){
    const u = TRA[ten];
    if (u) return { ten: u.kyHieu, heSo: u.heSo, dim: u.dim, thang: u.thang };
    // tiền tố nhị phân
    for (let i = 0; i < TIEN_TO_NHI_PHAN.length; i++) {
      const t = TIEN_TO_NHI_PHAN[i];
      if (ten.length > 2 && ten.slice(0, 2) === t[0]) {
        const g = TRA[ten.slice(2)];
        if (g && g.np) return { ten: t[0] + g.kyHieu, heSo: vNhan(g.heSo, V(2n ** BigInt(t[2]), B1, 0, false)), dim: g.dim, thang: null };
      }
    }
    // tiền tố SI: thử "da" trước "d"
    const ung = [];
    if (ten.length > 2 && ten.slice(0, 2) === 'da') ung.push(['da', ten.slice(2)]);
    if (ten.length > 1) ung.push([TEN_KHAC_TT[ten[0]] || ten[0], ten.slice(1)]);
    for (let i = 0; i < ung.length; i++) {
      const g = TRA[ung[i][1]];
      if (!g || !g.tt || g.tt.indexOf(ung[i][0]) < 0) continue;
      if (g.kyHieu === 'kg') continue;
      const tt = TIEN_TO.filter(function (t) { return t[0] === ung[i][0]; })[0];
      const hs = tt[2] >= 0 ? V(lt10(tt[2]), B1, 0, false) : V(B1, lt10(-tt[2]), 0, false);
      return { ten: tt[0] + g.kyHieu, heSo: vNhan(g.heSo, hs), dim: g.dim, thang: null };
    }
    let goiY = '';
    const thuong = ten.toLowerCase(), giong = Object.keys(TRA).filter(function (k) { return k.toLowerCase() === thuong; });
    if (!khongGoiY && !giong.length) {
      // thử các cách viết hoa/thường khác (ví dụ "KM" → "km", "Kg" → "kg", "khz" → "kHz")
      [thuong, ten[0].toLowerCase() + ten.slice(1), ten[0] + ten.slice(1).toLowerCase(), ten[0].toLowerCase() + ten.slice(1, -1) + ten.slice(-1).toUpperCase(),
        ten.slice(0, -2).toLowerCase() + ten.slice(-2, -1).toUpperCase() + ten.slice(-1).toLowerCase()].forEach(function (k) {
        if (k === ten || giong.indexOf(k) >= 0) return;
        try { traDonVi(k, true); giong.push(k); } catch (e) { /* không phải đơn vị */ }
      });
    }
    if (giong.length) goiY = ' (có phải ý bạn là "' + giong.join('", "') + '"? Ký hiệu phân biệt hoa thường)';
    else if (/\d$/.test(ten)) goiY = ' (số mũ viết bằng ^, ví dụ m^2)';
    throw loi('Không biết đơn vị "' + ten + '"' + goiY);
  }

  /* ===================== 4. Đại lượng và các phép toán ===================== */
  // Đại lượng: { v: giá trị theo SI cơ bản, dim, hien: {ten, heSo} | null (đơn vị để hiển thị),
  //   thuan: là đơn vị trần (chưa nhân số), tran: 'C'|'F' (đơn vị nhiệt độ trần), tdo: {thang, x} (nhiệt độ có điểm gốc),
  //   khoang: là khoảng nhiệt độ (kết quả của phép trừ), laSo: là số viết trực tiếp }
  function dl(v, dim, hien){ return { v: v, dim: dim, hien: hien || null }; }
  function laSoThuan(q){ return dKhong(q.dim) && !q.hien && !q.tdo; }
  // Đơn vị °C/°F trần (khoảng nhiệt độ) không được dùng làm đơn vị hiển thị, để khỏi lẫn với nhiệt độ có điểm gốc.
  function hienCua(q){ return q.tran ? null : q.hien; }
  function taoNhietDo(thang, x){
    const t = THANG[thang];
    const q = dl(vNhan(vCong(x, t.goc), t.heSo), DIM_K, null);
    q.tdo = { thang: thang, x: x };
    return q;
  }
  function tenNamed(dim){ return GOP[dKhoa(dim)] || null; }
  function donViSIHien(dim){ return tenNamed(dim) || inDimGach(dim); }
  // Chọn (giá trị, đơn vị) để hiển thị một đại lượng.
  function chonHien(q){
    if (q.tdo) return { v: q.tdo.x, dv: THANG[q.tdo.thang].kyHieu };
    if (q.hien && !q.tran) return { v: vChia(q.v, q.hien.heSo), dv: q.hien.ten };
    return { v: q.v, dv: donViSIHien(q.dim) };
  }
  function noi(so, dvi){ return dvi ? so + ' ' + dvi : so; }
  function moTa(q){ const h = chonHien(q); return noi(inTron(h.v, 6), h.dv); }
  function camNhietDo(q, phep){
    if (q.tdo) throw loi('Nhiệt độ ' + moTa(q) + ' trong phép ' + phep + ' không rõ nghĩa: viết ' +
      inTron(q.v, 12) + ' K nếu là nhiệt độ tuyệt đối, hoặc ' + inTron(vNhan(q.tdo.x, THANG[q.tdo.thang].heSo), 12) + ' K nếu là khoảng nhiệt độ');
  }
  function nhan(a, b){
    // số thuần × đơn vị nhiệt độ trần → nhiệt độ có điểm gốc (quy tắc 1)
    if (b.tran && laSoThuan(a)) return taoNhietDo(b.tran, a.v);
    if (a.tran && laSoThuan(b)) return taoNhietDo(a.tran, b.v);
    camNhietDo(a, 'nhân'); camNhietDo(b, 'nhân');
    const r = dl(vNhan(a.v, b.v), dNhan(a.dim, b.dim, 1), null);
    if (laSoThuan(a)) { r.hien = hienCua(b); r.khoang = b.khoang; }
    else if (laSoThuan(b)) { r.hien = hienCua(a); r.khoang = a.khoang; }
    return r;
  }
  function chia(a, b){
    camNhietDo(a, 'chia'); camNhietDo(b, 'chia');
    if (vDau(b.v) === 0) throw loi('Chia cho 0');
    const r = dl(vChia(a.v, b.v), dNhan(a.dim, b.dim, -1), null);
    if (laSoThuan(b)) { r.hien = hienCua(a); r.khoang = a.khoang; }
    return r;
  }
  function doiDau(a){
    if (a.tdo) return taoNhietDo(a.tdo.thang, vDoi(a.tdo.x));
    const r = dl(vDoi(a.v), a.dim, hienCua(a));
    r.khoang = a.khoang;
    return r;
  }
  const HIEN_K = { ten: 'K', heSo: V1 };
  function congTru(a, b, tru){
    if (!dBang(a.dim, b.dim)) {
      throw loi('Không ' + (tru ? 'trừ' : 'cộng') + ' được ' + moTa(a) + ' với ' + moTa(b) +
        ': khác thứ nguyên (' + inThuNguyen(a.dim) + ' và ' + inThuNguyen(b.dim) + ')');
    }
    const v = tru ? vTru(a.v, b.v) : vCong(a.v, b.v);
    if (a.tdo || b.tdo) {
      if (a.tdo && b.tdo) {
        if (!tru) throw loi('Không cộng được hai nhiệt độ có điểm gốc (' + moTa(a) + ' và ' + moTa(b) + '): số hạng thứ hai phải là khoảng nhiệt độ, viết theo K');
        const r = dl(v, a.dim, HIEN_K); r.khoang = true; return r;           // nhiệt độ − nhiệt độ = khoảng
      }
      if (a.tdo) {                                                            // nhiệt độ ± khoảng = nhiệt độ
        const t = THANG[a.tdo.thang];
        return taoNhietDo(a.tdo.thang, vTru(vChia(v, t.heSo), t.goc));
      }
      if (tru) { const r = dl(v, a.dim, HIEN_K); r.khoang = true; return r; }  // K − nhiệt độ = khoảng
      const t = THANG[b.tdo.thang];                                           // khoảng + nhiệt độ = nhiệt độ
      return taoNhietDo(b.tdo.thang, vTru(vChia(v, t.heSo), t.goc));
    }
    const r = dl(v, a.dim, hienCua(a));
    if (dBang(a.dim, DIM_K) && (tru || (a.khoang && b.khoang))) r.khoang = true;
    return r;
  }
  // Lũy thừa: số mũ phải không thứ nguyên; đại lượng có thứ nguyên chỉ nhận số mũ hữu tỉ đúng.
  function luyThua(a, e){
    camNhietDo(a, 'lũy thừa'); camNhietDo(e, 'lũy thừa');
    if (!dKhong(e.dim)) throw loi('Số mũ phải không thứ nguyên (nhận được thứ nguyên ' + inThuNguyen(e.dim) + ')');
    const ev = e.v, huuTi = vLaHuuTi(ev) && !ev.x && soCS(ev.n) <= 5 && soCS(ev.d) <= 3;
    if (!huuTi) {
      if (!dKhong(a.dim)) throw loi('Số mũ của đại lượng có thứ nguyên phải là số hữu tỉ đơn giản');
      if (vDau(a.v) <= 0) throw loi('Cơ số phải dương khi số mũ không hữu tỉ');
      return dl(tuBN(sangBN(a.v).pow(sangBN(ev))), DIM0, null);
    }
    const tu = Number(ev.n), mau = Number(ev.d);
    if (vDau(a.v) === 0 && tu <= 0) throw loi(tu === 0 ? '0^0 không xác định' : 'Chia cho 0');
    let v;
    if (Math.abs(tu) > 4096 || soCS(a.v.n) * Math.abs(tu) > 20000 || soCS(a.v.d) * Math.abs(tu) > 20000) {
      if (vDau(a.v) < 0 && mau % 2 === 0) throw loi('Không khai căn bậc chẵn của số âm');
      const duong = sangBN(a.v).abs().pow(sangBN(ev));
      v = tuBN((vDau(a.v) < 0 && tu % 2 !== 0) ? duong.neg() : duong);
    } else {
      v = mau === 1 ? a.v : vCan(a.v, mau);
      v = vLuyThuaNguyen(v, tu);
    }
    const r = dl(v, dMu(a.dim, [tu, mau]), null);
    if (a.thuan && a.hien && !a.tran && mau === 1 && tu !== 0) {
      r.hien = { ten: a.hien.ten + (tu === 1 ? '' : chuMu([tu, 1], false)), heSo: v };
      r.thuan = true;
    }
    return r;
  }

  /* ---- Hàm ---- */
  function canKhongThuNguyen(q, ten){
    camNhietDo(q, 'hàm ' + ten);
    if (!dKhong(q.dim)) {
      throw loi('Hàm ' + ten + ' cần đối số không thứ nguyên' + (/sin|cos|tan/.test(ten) && ten[0] !== 'a' ? ' hoặc góc' : '') +
        ', nhận được ' + moTa(q) + ' (thứ nguyên ' + inThuNguyen(q.dim) + ')');
    }
    return q.v;
  }
  // sin(r·π) với r hữu tỉ: trả giá trị đúng nếu là góc đặc biệt, không thì null.
  function sinDacBiet(r){
    // r = n/d, lấy r mod 2 trong [0,2)
    const hai = 2n * r.d;
    let n = ((r.n % hai) + hai) % hai;
    const g = bGcd(n, r.d), tn = n / g, td = r.d / g;
    const khoa = tn + '/' + td;
    const BANG_SIN = { '0/1': '0', '1/1': '0', '1/2': '1', '3/2': '-1', '1/6': '1/2', '5/6': '1/2', '7/6': '-1/2', '11/6': '-1/2' };
    return BANG_SIN[khoa] !== undefined ? vDoc(BANG_SIN[khoa]) : null;
  }
  function luongGiac(ten, v){
    if (!v.x && (v.p === 1 || v.n === B0)) {
      const r = V(v.n, v.d, 0, false), nua = vDoc('1/2');
      if (ten === 'sin') { const s = sinDacBiet(r); if (s) return s; }
      if (ten === 'cos') { const s = sinDacBiet(vCong(r, nua)); if (s) return s; }
      if (ten === 'tan') {
        const s = sinDacBiet(r), c = sinDacBiet(vCong(r, nua));
        if (c && c.n === B0) throw loi('tan không xác định tại ' + inDangPi(v));
        if (s && s.n === B0) return V0;
        const r4 = vNhan(r, vNguyen(4));                         // bội lẻ của π/4
        if (r4.d === B1) return (((r4.n % 4n) + 4n) % 4n) === B1 ? V1 : vDoi(V1);
      }
    }
    const x = sangBN(v);
    if (ten === 'tan') { const c = x.cos(); if (c.isZero()) throw loi('tan không xác định'); }
    return tuBN(ten === 'sin' ? x.sin() : ten === 'cos' ? x.cos() : x.tan());
  }
  const HAM = {
    sqrt: function (q) { return luyThua(q, dl(vDoc('1/2'), DIM0)); },
    cbrt: function (q) { return luyThua(q, dl(vDoc('1/3'), DIM0)); },
    abs: function (q) {
      camNhietDo(q, 'hàm abs');
      const r = dl(vDau(q.v) < 0 ? vDoi(q.v) : q.v, q.dim, hienCua(q)); r.khoang = q.khoang; return r;
    },
    sin: function (q) { return dl(luongGiac('sin', canKhongThuNguyen(q, 'sin')), DIM0); },
    cos: function (q) { return dl(luongGiac('cos', canKhongThuNguyen(q, 'cos')), DIM0); },
    tan: function (q) { return dl(luongGiac('tan', canKhongThuNguyen(q, 'tan')), DIM0); },
    asin: function (q) { return dl(nguocLG('asin', canKhongThuNguyen(q, 'asin')), DIM0); },
    acos: function (q) { return dl(nguocLG('acos', canKhongThuNguyen(q, 'acos')), DIM0); },
    atan: function (q) { return dl(nguocLG('atan', canKhongThuNguyen(q, 'atan')), DIM0); },
    exp: function (q) {
      const v = canKhongThuNguyen(q, 'exp');
      if (v.n === B0) return dl(V1, DIM0);
      const x = sangBN(v);
      if (x.abs().gt(100000)) throw loi('Số mũ của exp quá lớn');
      return dl(tuBN(x.exp()), DIM0);
    },
    ln: function (q) {
      const v = canKhongThuNguyen(q, 'ln');
      if (vDau(v) <= 0) throw loi('ln chỉ xác định với số dương');
      if (!v.x && v.p === 0 && v.n === B1 && v.d === B1) return dl(V0, DIM0);
      return dl(tuBN(sangBN(v).ln()), DIM0);
    },
    log: function (q) {      // logarit cơ số 10
      const v = canKhongThuNguyen(q, 'log');
      if (vDau(v) <= 0) throw loi('log chỉ xác định với số dương');
      if (!v.x && v.p === 0) {     // lũy thừa đúng của 10 → số nguyên đúng
        if (v.d === B1 && /^10*$/.test(v.n.toString())) return dl(vNguyen(v.n.toString().length - 1), DIM0);
        if (v.n === B1 && /^10*$/.test(v.d.toString())) return dl(vNguyen(-(v.d.toString().length - 1)), DIM0);
      }
      const m = layM();
      return dl(tuBN(sangBN(v).ln().div(m.bignumber(10).ln())), DIM0);
    }
  };
  function nguocLG(ten, v){
    if (v.n === B0 && ten !== 'acos') return V0;
    const x = sangBN(v);
    if (ten !== 'atan' && x.abs().gt(1)) throw loi(ten + ' chỉ xác định trên [-1, 1]');
    return tuBN(ten === 'asin' ? x.asin() : ten === 'acos' ? x.acos() : x.atan());
  }

  /* ===================== 5. Tách từ và phân tích cú pháp ===================== */
  const RE_SO = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/;
  const RE_TEN = /^[A-Za-z_\p{L}][A-Za-z0-9_\p{L}]*/u;
  const RE_SUP = /^[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/;
  const SUP_NGUOC = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '' };
  function tachTu(s){
    if (typeof s !== 'string') throw loi('Biểu thức phải là chuỗi');
    if (s.length > 1000) throw loi('Biểu thức quá dài');
    s = s.normalize('NFC').replace(/Ω/g, 'Ω').replace(/Å/g, 'Å').replace(/μ/g, 'µ');
    const tu = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i], con = s.slice(i);
      if (/\s/.test(c)) { i++; continue; }
      let m = RE_SO.exec(con);
      if (m) { tu.push({ l: 'so', t: m[0] }); i += m[0].length; continue; }
      if (c === ',') throw loi('Dùng dấu chấm cho phần thập phân (không dùng dấu phẩy)');
      m = RE_SUP.exec(con);
      if (m) {
        const so = m[0].split('').map(function (k) { return SUP_NGUOC[k]; }).join('');
        if (!/^-?\d+$/.test(so)) throw loi('Số mũ trên không hợp lệ: ' + m[0]);
        tu.push({ l: 'sup', t: parseInt(so, 10) }); i += m[0].length; continue;
      }
      if (c === '°') {
        const k = s[i + 1], sau = s[i + 2];
        if ((k === 'C' || k === 'F') && !(sau && /[A-Za-z0-9_\p{L}]/u.test(sau))) { tu.push({ l: 'ten', t: '°' + k }); i += 2; }
        else { tu.push({ l: 'ten', t: '°' }); i += 1; }
        continue;
      }
      if (c === '℃' || c === '℉' || c === '′' || c === '″' || c === '%') { tu.push({ l: 'ten', t: c }); i++; continue; }
      m = RE_TEN.exec(con);
      if (m) { tu.push({ l: 'ten', t: m[0] }); i += m[0].length; continue; }
      if ('+-*/^()'.indexOf(c) >= 0) { tu.push({ l: c }); i++; continue; }
      if (c === '−' || c === '–') { tu.push({ l: '-' }); i++; continue; }
      if (c === '·' || c === '×' || c === '⋅' || c === '∙') { tu.push({ l: '*' }); i++; continue; }
      if (c === '÷') { tu.push({ l: '/' }); i++; continue; }
      throw loi('Ký tự không hợp lệ "' + c + '" ở vị trí ' + (i + 1));
    }
    return tu;
  }

  let EULER = null;
  function danhGia(chuoi){
    const tu = tachTu(chuoi);
    if (!tu.length) throw loi('Biểu thức rỗng');
    let vt = 0, sau = 0;
    function xem(){ return tu[vt]; }
    function an(l){ if (tu[vt] && tu[vt].l === l) { vt++; return true; } return false; }
    function batDauNhanTu(){ const t = tu[vt]; return !!t && (t.l === 'so' || t.l === 'ten' || t.l === '('); }

    function bieuThuc(){
      if (++sau > 200) throw loi('Biểu thức lồng quá sâu');
      let a = soHang();
      for (;;) {
        if (an('+')) a = congTru(a, soHang(), false);
        else if (an('-')) a = congTru(a, soHang(), true);
        else break;
      }
      sau--;
      return a;
    }
    function soHang(){
      let a = motNgoi();
      for (;;) {
        if (an('*')) a = nhan(a, motNgoi());
        else if (an('/')) a = chia(a, motNgoi());
        else break;
      }
      return a;
    }
    function motNgoi(){
      if (an('-')) return doiDau(motNgoi());
      if (an('+')) return motNgoi();
      return nhanNgam();
    }
    // Chuỗi nhân ngầm; số đứng sau đơn vị mở số hạng mới (đơn vị hỗn hợp, cộng lại).
    function nhanNgam(){
      let hienTai = luyThuaCP(), coDonVi = !hienTai.laSo, tong = null;
      while (batDauNhanTu()) {
        const k = luyThuaCP();
        if (k.laSo && coDonVi) {
          tong = tong ? congTru(tong, hienTai, false) : hienTai;
          hienTai = k; coDonVi = false;
        } else {
          hienTai = nhan(hienTai, k);
          if (!k.laSo) coDonVi = true;
        }
      }
      if (tong) {
        if (vDau(tong.v) < 0 || vDau(hienTai.v) < 0) throw loi('Đơn vị hỗn hợp không nhận số âm');
        hienTai = congTru(tong, hienTai, false);
      }
      if (hienTai.laSo) { const r = dl(hienTai.v, hienTai.dim, null); return r; }
      return hienTai;
    }
    function luyThuaCP(){
      let a = nhanTu();
      for (;;) {
        const t = xem();
        if (t && t.l === 'sup') { vt++; a = giuLaSo(a, luyThua(a, dl(vNguyen(t.t), DIM0))); continue; }
        if (an('^')) { a = giuLaSo(a, luyThua(a, soMu())); continue; }
        break;
      }
      return a;
    }
    function giuLaSo(goc, moi){ if (goc.laSo) moi.laSo = true; return moi; }
    // Số mũ: [dấu] nhân tử [^ số mũ] (kết hợp phải)
    function soMu(){
      if (an('-')) return doiDau(soMu());
      if (an('+')) return soMu();
      const a = nhanTu();
      const t = xem();
      if (t && t.l === 'sup') { vt++; return luyThua(a, dl(vNguyen(t.t), DIM0)); }
      if (an('^')) return luyThua(a, soMu());
      return a;
    }
    function nhanTu(){
      const t = xem();
      if (!t) throw loi('Biểu thức kết thúc đột ngột');
      if (t.l === 'so') { vt++; const q = dl(vDoc(t.t), DIM0, null); q.laSo = true; return q; }
      if (t.l === '(') {
        vt++;
        const a = bieuThuc();
        if (!an(')')) throw loi('Thiếu dấu ngoặc đóng');
        // kết quả trong ngoặc không còn là "số viết trực tiếp" (không mở số hạng hỗn hợp mới)
        const r = Object.assign({}, a); delete r.laSo;
        return r;
      }
      if (t.l === 'ten') {
        vt++;
        const ten = t.t;
        if (Object.prototype.hasOwnProperty.call(HAM, ten) && xem() && xem().l === '(') {
          vt++;
          const doi = bieuThuc();
          if (!an(')')) throw loi('Thiếu dấu ngoặc đóng sau hàm ' + ten);
          return HAM[ten](doi);
        }
        if (ten === 'pi' || ten === 'π') return dl(vPi, DIM0, null);
        if (ten === 'e') {
          if (!EULER) EULER = tuBN(layM().bignumber(1).exp());
          return dl(EULER, DIM0, null);
        }
        if (ten[0] === '_') {
          const h = layHang(ten);
          if (!h) throw loi('Không biết hằng số "' + ten + '"');
          return dl(h.v, h.dim, null);
        }
        const u = traDonVi(ten);
        const q = dl(u.heSo, u.dim, { ten: u.ten, heSo: u.heSo });
        q.thuan = true;
        if (u.thang) q.tran = u.thang;
        return q;
      }
      if (t.l === ')') throw loi('Thừa dấu ngoặc đóng');
      throw loi('Thiếu toán hạng trước "' + t.l + '"');
    }
    const kq = bieuThuc();
    if (vt < tu.length) throw loi(tu[vt].l === ')' ? 'Thừa dấu ngoặc đóng' : 'Cú pháp sai gần "' + (tu[vt].t !== undefined ? tu[vt].t : tu[vt].l) + '"');
    return kq;
  }

  /* ===================== 6. Hằng số vật lý (CODATA 2022) ===================== */
  // [tên, tên tiếng Việt, giá trị, đơn vị, sai số chuẩn | null, ghi chú]
  //   giá trị là chuỗi số (chép từ bảng CODATA 2022 của NIST) hoặc "=biểu thức" (suy ra ĐÚNG từ các hằng số định nghĩa).
  //   sai số null ⇒ cờ 'dung' (đúng theo định nghĩa SI 2019 hoặc theo quy ước); có sai số ⇒ cờ 'do'.
  const DS_HANG = [
    ['_c', 'tốc độ ánh sáng trong chân không', '299792458', 'm/s', null, ''],
    ['_h', 'hằng số Planck', '6.62607015e-34', 'J*s', null, ''],
    ['_hbar', 'hằng số Planck rút gọn ħ = h/2π', '=_h/(2*pi)', 'J*s', null, 'đúng, vô tỉ'],
    ['_e', 'điện tích nguyên tố', '1.602176634e-19', 'C', null, ''],
    ['_k', 'hằng số Boltzmann', '1.380649e-23', 'J/K', null, ''],
    ['_NA', 'hằng số Avogadro', '6.02214076e23', '1/mol', null, ''],
    ['_R', 'hằng số khí lý tưởng R = k·N_A', '=_k*_NA', 'J/(mol*K)', null, ''],
    ['_F', 'hằng số Faraday F = N_A·e', '=_NA*_e', 'C/mol', null, ''],
    ['_sigma', 'hằng số Stefan–Boltzmann σ = 2π⁵k⁴/(15h³c²)', '=2*pi^5*_k^4/(15*_h^3*_c^2)', 'W/(m^2*K^4)', null, 'đúng, vô tỉ'],
    ['_g', 'gia tốc trọng trường chuẩn', '9.80665', 'm/s^2', null, 'quy ước (CGPM 1901)'],
    ['_atm', 'áp suất khí quyển chuẩn', '101325', 'Pa', null, 'quy ước'],
    ['_Vm', 'thể tích mol khí lý tưởng (273.15 K, 101.325 kPa)', '=_R*273.15 K/(101325 Pa)', 'm^3/mol', null, 'đktc cũ: 22.414 L/mol'],
    ['_Vm100', 'thể tích mol khí lý tưởng (273.15 K, 100 kPa)', '=_R*273.15 K/(100000 Pa)', 'm^3/mol', null, '22.711 L/mol'],
    ['_Vdkc', 'thể tích mol khí ở điều kiện chuẩn (298.15 K, 1 bar)', '=_R*298.15 K/(100000 Pa)', 'm^3/mol', null, 'đkc theo SGK Hóa học 2018: 24.79 L/mol; suy ra từ R, không nằm trong bảng CODATA'],
    ['_G', 'hằng số hấp dẫn', '6.67430e-11', 'm^3/(kg*s^2)', '0.00015e-11', ''],
    ['_eps0', 'hằng số điện ε₀ (độ điện thẩm chân không)', '8.8541878188e-12', 'F/m', '0.0000000014e-12', ''],
    ['_mu0', 'hằng số từ μ₀ (độ từ thẩm chân không)', '1.25663706127e-6', 'N/A^2', '0.00000000020e-6', ''],
    ['_ke', 'hằng số Coulomb k = 1/(4πε₀)', '=1/(4*pi*_eps0)', 'N*m^2/C^2', 'suy ra', 'suy ra từ ε₀ (không nằm trong bảng CODATA); ≈ 8.98755179e9'],
    ['_me', 'khối lượng êlectron', '9.1093837139e-31', 'kg', '0.0000000028e-31', ''],
    ['_mp', 'khối lượng prôtôn', '1.67262192595e-27', 'kg', '0.00000000052e-27', ''],
    ['_mn', 'khối lượng nơtrôn', '1.67492750056e-27', 'kg', '0.00000000085e-27', ''],
    ['_md', 'khối lượng đơteron', '3.3435837768e-27', 'kg', '0.0000000010e-27', ''],
    ['_malpha', 'khối lượng hạt alpha', '6.6446573450e-27', 'kg', '0.0000000021e-27', ''],
    ['_mmu', 'khối lượng muôn', '1.883531627e-28', 'kg', '0.000000042e-28', ''],
    ['_u', 'hằng số khối lượng nguyên tử (1 amu)', '1.66053906892e-27', 'kg', '0.00000000052e-27', ''],
    ['_Rinf', 'hằng số Rydberg', '10973731.568157', '1/m', '0.000012', ''],
    ['_a0', 'bán kính Bohr', '5.29177210544e-11', 'm', '0.00000000082e-11', ''],
    ['_alpha', 'hằng số cấu trúc tinh tế', '7.2973525643e-3', '1', '0.0000000011e-3', ''],
    ['_Eh', 'năng lượng Hartree', '4.3597447222060e-18', 'J', '0.0000000000048e-18', ''],
    ['_muB', 'manhêtôn Bohr', '9.2740100657e-24', 'J/T', '0.0000000029e-24', ''],
    ['_muN', 'manhêtôn hạt nhân', '5.0507837393e-27', 'J/T', '0.0000000016e-27', ''],
    ['_re', 'bán kính êlectron cổ điển', '2.8179403205e-15', 'm', '0.0000000013e-15', ''],
    ['_lambdaC', 'bước sóng Compton của êlectron', '2.42631023538e-12', 'm', '0.00000000076e-12', ''],
    ['_Z0', 'trở kháng đặc trưng của chân không', '376.730313412', 'ohm', '0.000000059', ''],
    ['_b', 'hằng số dịch chuyển Wien (theo bước sóng)', '=WIEN', 'm*K', null, 'đúng, vô tỉ: hc/(k·x), x = 5(1 − e^(−x))'],
    ['_c1', 'hằng số bức xạ thứ nhất c₁ = 2πhc²', '=2*pi*_h*_c^2', 'W*m^2', null, 'đúng, vô tỉ'],
    ['_c2', 'hằng số bức xạ thứ hai c₂ = hc/k', '=_h*_c/_k', 'm*K', null, ''],
    ['_Phi0', 'lượng tử từ thông h/(2e)', '=_h/(2*_e)', 'Wb', null, ''],
    ['_G0', 'lượng tử điện dẫn 2e²/h', '=2*_e^2/_h', 'S', null, ''],
    ['_RK', 'hằng số von Klitzing h/e²', '=_h/_e^2', 'ohm', null, ''],
    ['_KJ', 'hằng số Josephson 2e/h', '=2*_e/_h', 'Hz/V', null, ''],
    ['_Kcd', 'hiệu suất sáng của bức xạ 540 THz', '683', 'lm/W', null, ''],
    ['_dnuCs', 'tần số chuyển siêu tinh tế của Cs-133', '9192631770', 'Hz', null, '']
  ];
  const HANG = Object.create(null);       // bộ nhớ đệm: tên → {v, dim, ...}
  const HANG_DN = Object.create(null);
  DS_HANG.forEach(function (h) { HANG_DN[h[0]] = h; });
  let dangTinhHang = 0;
  function layHang(ten){
    if (HANG[ten]) return HANG[ten];
    const h = HANG_DN[ten];
    if (!h) return null;
    if (++dangTinhHang > 20) throw loi('Định nghĩa hằng số vòng quanh');
    const dvi = danhGia(h[3]);
    let v;
    if (h[2] === '=WIEN') {
      // x là nghiệm dương của x = 5(1 − e^(−x)); lặp điểm bất động (hệ số co ≈ 0.035) tới 70 chữ số.
      const m = layM();
      let x = m.bignumber(5);
      for (let i = 0; i < 60; i++) x = m.bignumber(5).times(m.bignumber(1).minus(x.neg().exp()));
      v = vChia(danhGia('_h*_c/_k').v, tuBN(x));
    } else if (h[2][0] === '=') {
      const q = danhGia(h[2].slice(1));
      if (!dBang(q.dim, dvi.dim)) throw loi('Sai thứ nguyên trong định nghĩa ' + ten);
      v = q.v;
    } else {
      v = vNhan(vDoc(h[2]), dvi.v);
      if (h[4]) v = V(v.n, v.d, v.p, true);       // giá trị đo ⇒ xấp xỉ
    }
    dangTinhHang--;
    HANG[ten] = { v: v, dim: dvi.dim, dn: h };
    return HANG[ten];
  }

  /* ===================== 7. Bảng gộp tên và tên đại lượng ===================== */
  const GOP = Object.create(null);         // thứ nguyên → đơn vị SI có tên (khớp duy nhất)
  ['N', 'J', 'W', 'Pa', 'C', 'V', 'Ω', 'F', 'H', 'T', 'Wb', 'S'].forEach(function (k) { GOP[dKhoa(TRA[k].dim)] = k; });
  const GOI_Y = Object.assign(Object.create(null), GOP);
  GOI_Y[dKhoa(TRA.Hz.dim)] = 'Hz';
  const DAI_LUONG = Object.create(null);
  [
    [null, 'không thứ nguyên'], [{ m: 1 }, 'độ dài'], [{ kg: 1 }, 'khối lượng'], [{ s: 1 }, 'thời gian'], [{ A: 1 }, 'cường độ dòng điện'],
    [{ K: 1 }, 'nhiệt độ'], [{ mol: 1 }, 'lượng chất'], [{ cd: 1 }, 'cường độ sáng'], [{ bit: 1 }, 'lượng thông tin'],
    [{ m: 2 }, 'diện tích'], [{ m: 3 }, 'thể tích'], [{ m: 1, s: -1 }, 'vận tốc'], [{ m: 1, s: -2 }, 'gia tốc'],
    [{ kg: 1, m: 1, s: -2 }, 'lực'], [{ kg: 1, m: 2, s: -2 }, 'năng lượng, công, nhiệt lượng, mômen lực'], [{ kg: 1, m: 2, s: -3 }, 'công suất'],
    [{ kg: 1, m: -1, s: -2 }, 'áp suất, ứng suất, mật độ năng lượng'], [{ s: -1 }, 'tần số, tốc độ góc, độ phóng xạ'], [{ kg: 1, m: -3 }, 'khối lượng riêng'],
    [{ kg: 1, m: 1, s: -1 }, 'động lượng, xung lượng'], [{ kg: 1, m: 2, s: -1 }, 'mômen động lượng, tác dụng'], [{ kg: 1, m: 2 }, 'mômen quán tính'],
    [{ A: 1, s: 1 }, 'điện tích'], [{ kg: 1, m: 2, s: -3, A: -1 }, 'hiệu điện thế, suất điện động'], [{ kg: 1, m: 2, s: -3, A: -2 }, 'điện trở'],
    [{ kg: -1, m: -2, s: 4, A: 2 }, 'điện dung'], [{ kg: 1, m: 2, s: -2, A: -2 }, 'độ tự cảm'], [{ kg: 1, s: -2, A: -1 }, 'cảm ứng từ'],
    [{ kg: 1, m: 2, s: -2, A: -1 }, 'từ thông'], [{ kg: -1, m: -2, s: 3, A: 2 }, 'điện dẫn'], [{ kg: 1, m: 1, s: -3, A: -1 }, 'cường độ điện trường'],
    [{ m: 2, s: -2, K: -1 }, 'nhiệt dung riêng'], [{ kg: 1, m: 2, s: -2, K: -1 }, 'nhiệt dung, entropy'], [{ m: 2, s: -2 }, 'năng lượng riêng, nhiệt nóng chảy/hóa hơi riêng, liều hấp thụ'],
    [{ mol: 1, m: -3 }, 'nồng độ mol'], [{ kg: 1, mol: -1 }, 'khối lượng mol'], [{ m: 3, mol: -1 }, 'thể tích mol'], [{ kg: 1, s: -2 }, 'độ cứng lò xo, suất căng bề mặt'],
    [{ kg: 1, s: -3 }, 'cường độ bức xạ, cường độ âm'], [{ m: -1 }, 'số sóng, độ tụ'], [{ cd: 1, m: -2 }, 'độ rọi, độ chói'], [{ bit: 1, s: -1 }, 'tốc độ truyền dữ liệu'],
    [{ kg: 1, m: 2, s: -2, K: -1, mol: -1 }, 'nhiệt dung mol'], [{ kg: 1, m: 2, s: -2, mol: -1 }, 'năng lượng mol']
  ].forEach(function (r) { DAI_LUONG[dKhoa(D(r[0]))] = r[1]; });

  /* ===================== 8. API ===================== */
  function chuanChuSo(chuSo){
    if (chuSo === undefined || chuSo === null) return 12;
    if (typeof chuSo !== 'number' || !isFinite(chuSo) || Math.floor(chuSo) !== chuSo || chuSo < 1) throw loi('Số chữ số có nghĩa phải là số nguyên từ 1 đến 40');
    return Math.min(chuSo, 40);
  }
  function thongTinSI(q, chuSo){
    const dvSI = inDimMu(q.dim, KH_SI, THU_TU_IN_SI), gt = inTron(q.v, chuSo);
    return { si: dKhong(q.dim) ? gt : gt + ' ' + dvSI, giaTriSI: gt, donViSI: dKhong(q.dim) ? '' : dvSI, thuNguyen: inThuNguyen(q.dim), daiLuong: DAI_LUONG[dKhoa(q.dim)] || null };
  }

  // tinh(chuoi, chuSo = 12): tính biểu thức có đơn vị.
  function tinh(chuoi, chuSo){
    chuSo = chuanChuSo(chuSo);
    const q = danhGia(chuoi), h = chonHien(q), so = moTaSo(h.v, chuSo), si = thongTinSI(q, chuSo);
    const ten = GOI_Y[dKhoa(q.dim)] || null;
    const kq = Object.assign(so, { donVi: h.dv, s: noi(so.thapPhan, h.dv) }, si);
    kq.goiY = ten && ten !== h.dv && !(ten === 'Hz' && q.hien) ? ten : null;   // s⁻¹ đã có đơn vị riêng (Bq, Ci, ...) thì không gợi ý Hz
    if (q.khoang) kq.khoangNhietDo = true;
    if (q.tdo) kq.nhietDoCoDiemGoc = true;
    return kq;
  }

  // doi(chuoi, donViDich, chuSo = 12): đổi đơn vị. donViDich có thể là "ft;in" (tách hỗn hợp).
  function doi(chuoi, donViDich, chuSo){
    chuSo = chuanChuSo(chuSo);
    if (typeof donViDich !== 'string' || !donViDich.trim()) throw loi('Thiếu đơn vị đích');
    const nguon = danhGia(chuoi);
    if (donViDich.indexOf(';') >= 0) return doiHonHop(nguon, chuoi, donViDich, chuSo);
    const dich = danhGia(donViDich);
    function saiThuNguyen(){
      return loi('Không đổi được "' + chuoi.trim() + '" (thứ nguyên ' + inThuNguyen(nguon.dim) + ') sang "' + donViDich.trim() +
        '" (thứ nguyên ' + inThuNguyen(dich.dim) + ')');
    }
    if (dich.tdo) throw loi('Đơn vị đích không hợp lệ: "' + donViDich.trim() + '" là một nhiệt độ cụ thể');
    let v;
    if (dich.tran) {
      if (!dBang(nguon.dim, DIM_K)) throw saiThuNguyen();
      const t = THANG[dich.tran];
      v = vChia(nguon.v, t.heSo);
      if (!nguon.khoang) v = vTru(v, t.goc);          // nhiệt độ: trừ điểm gốc; khoảng: chỉ đổi tỉ lệ
    } else {
      if (!dBang(nguon.dim, dich.dim)) throw saiThuNguyen();
      if (vDau(dich.v) === 0) throw loi('Đơn vị đích bằng 0');
      v = vChia(nguon.v, dich.v);
    }
    const so = moTaSo(v, chuSo);
    const tenDich = (dich.thuan && dich.hien) ? dich.hien.ten : donViDich.trim().replace(/\s*\*\s*/g, '·');
    const kq = Object.assign(so, { donVi: tenDich, s: noi(so.thapPhan, tenDich) }, thongTinSI(nguon, chuSo));
    if (nguon.khoang) kq.khoangNhietDo = true;
    return kq;
  }
  function doiHonHop(nguon, chuoi, donViDich, chuSo){
    const ten = donViDich.split(';').map(function (s) { return s.trim(); });
    if (ten.some(function (s) { return !s; })) throw loi('Danh sách đơn vị đích không hợp lệ');
    const ds = ten.map(function (s) { return danhGia(s); });
    camNhietDo(nguon, 'đổi hỗn hợp');
    ds.forEach(function (d, i) {
      if (d.tdo || d.tran) throw loi('Không tách hỗn hợp theo đơn vị nhiệt độ có điểm gốc');
      if (!dBang(d.dim, nguon.dim)) throw loi('Không đổi được "' + chuoi.trim() + '" (thứ nguyên ' + inThuNguyen(nguon.dim) + ') sang "' + ten[i] + '" (thứ nguyên ' + inThuNguyen(d.dim) + ')');
      if (vDau(d.v) <= 0) throw loi('Đơn vị đích phải dương');
      if (i > 0 && vDau(vTru(ds[i - 1].v, d.v)) <= 0) throw loi('Các đơn vị đích phải xếp từ lớn đến nhỏ');
    });
    const am = vDau(nguon.v) < 0;
    let con = am ? vDoi(nguon.v) : nguon.v;
    const gt = [], manh = [];
    ds.forEach(function (d, i) {
      const tenI = (d.thuan && d.hien) ? d.hien.ten : ten[i];
      let phan;
      if (i < ds.length - 1) {
        const ti = phang(vChia(con, d.v)), nguyen = ti.n / ti.d;            // phần nguyên (ti ≥ 0)
        phan = V(nguyen, B1, 0, ti.x);
        con = vTru(con, vNhan(phan, d.v));
      } else phan = vChia(con, d.v);
      const so = inTron(phan, chuSo);
      gt.push(so); manh.push(so + ' ' + tenI);
    });
    return { giaTri: gt, donVi: ten, am: am, dung: !nguon.v.x && ds.every(function (d) { return !d.v.x; }), s: (am ? '-(' : '') + manh.join(' ') + (am ? ')' : ''), thuNguyen: inThuNguyen(nguon.dim) };
  }

  // phanTich(chuoi): thứ nguyên và đơn vị SI cơ bản của một đơn vị/biểu thức.
  function phanTich(chuoi){
    const q = danhGia(chuoi), khoa = dKhoa(q.dim);
    const coTen = BANG.filter(function (u) {
      return u.nguon === 'SI Brochure 9' && u.heSo.n === B1 && u.heSo.d === B1 && u.heSo.p === 0 && !dKhong(u.dim) && dKhoa(u.dim) === khoa &&
        ['m', 'kg', 's', 'A', 'K', 'mol', 'cd', 'L', 'l'].indexOf(u.kyHieu) < 0;
    }).map(function (u) { return u.kyHieu; });
    const so = moTaSo(q.v, 12);
    return {
      thuNguyen: inThuNguyen(q.dim), donViSI: inDimMu(q.dim, KH_SI, THU_TU_IN_SI), donViSIGon: inDimGach(q.dim) || '1',
      heSoSI: so.giaTri, heSoDung: so.dung, donViCoTen: GOI_Y[khoa] || coTen[0] || null, cacTen: coTen,
      daiLuong: DAI_LUONG[khoa] || null, khongThuNguyen: dKhong(q.dim)
    };
  }

  // kiemThuNguyen(veTrai, vePhai): hai vế có cùng thứ nguyên không.
  function kiemThuNguyen(veTrai, vePhai){ return dBang(danhGia(veTrai).dim, danhGia(vePhai).dim); }

  function moTaHang(ten){
    const h = layHang(ten), dn = h.dn, laDo = !!dn[4];
    // Giá trị: số đo in đúng các chữ số CODATA; số đúng in đúng (nếu hữu hạn) hoặc 40 chữ số.
    let giaTri;
    if (dn[2][0] !== '=') giaTri = inDung(vDoc(dn[2])) || dn[2];
    else giaTri = inDung(h.v) || inTron(h.v, laDo ? 10 : 40);
    const kq = {
      ten: dn[0], tenViet: dn[1], giaTri: giaTri, donVi: dn[3] === '1' ? '' : dn[3].replace(/\*/g, '·').replace(/ohm/g, 'Ω'),
      loai: laDo ? 'do' : 'dung', dung: !laDo, saiSo: laDo ? (dn[4] === 'suy ra' ? null : inDung(vDoc(dn[4])) || dn[4]) : null,
      giaTriSI: inTron(h.v, laDo ? 15 : 40), donViSI: dKhong(h.dim) ? '' : inDimMu(h.dim, KH_SI, THU_TU_IN_SI), thuNguyen: inThuNguyen(h.dim),
      nguon: /không nằm trong bảng CODATA/.test(dn[5]) ? 'suy ra từ CODATA 2022' : (laDo ? 'CODATA 2022' : 'CODATA 2022 / SI 2019'), ghiChu: dn[5]
    };
    const dp = inDangPi(h.v);
    if (dp !== null) kq.dangDung = dp;
    return kq;
  }
  // hangSo(ten): tra một hằng số (tên có hoặc không có "_" ở đầu). Không có thì trả null.
  function hangSo(ten){
    if (typeof ten !== 'string') return null;
    ten = ten.trim();
    if (ten[0] !== '_') ten = '_' + ten;
    return HANG_DN[ten] ? moTaHang(ten) : null;
  }

  // danhSach(): bảng tra đơn vị, tiền tố và hằng số để dựng giao diện.
  function danhSach(){
    return {
      donVi: BANG.map(function (u) {
        const so = moTaSo(u.heSo, 15);
        return {
          kyHieu: u.kyHieu, ten: u.ten, loai: u.loai, heSoSI: so.giaTri, heSoDung: so.dung, dangDung: so.dangDung || null,
          donViSI: dKhong(u.dim) ? '' : inDimMu(u.dim, KH_SI, THU_TU_IN_SI), thuNguyen: inThuNguyen(u.dim), kyHieuKhac: u.khac.slice(),
          tienTo: u.tt ? u.tt.slice() : [], tienToNhiPhan: u.np, coDiemGoc: !!u.thang, nguon: u.nguon, ghiChu: u.ghiChu
        };
      }),
      tienTo: TIEN_TO.map(function (t) { return { kyHieu: t[0], ten: t[1], heSo: '1e' + t[2] }; })
        .concat(TIEN_TO_NHI_PHAN.map(function (t) { return { kyHieu: t[0], ten: t[1], heSo: '2^' + t[2] }; })),
      hangSo: DS_HANG.map(function (h) { return moTaHang(h[0]); })
    };
  }

  return { tinh: tinh, doi: doi, phanTich: phanTich, kiemThuNguyen: kiemThuNguyen, danhSach: danhSach, hangSo: hangSo };
}
if(typeof module!=='undefined')module.exports=loiDonVi;
