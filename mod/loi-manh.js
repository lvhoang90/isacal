/* Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later */
/* ISA Calculator — lõi mạnh của ISACAL 990 (tệp sinh tự động bởi kiem-thu/cas-990/loi-manh/dong-goi.js; đừng sửa tay).
   Nguồn và kiểm thử: kiem-thu/cas-990/loi-manh/*.js */
(function(G){

/* ===== so-hoc.js ===== */
// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
// ISACAL 990 · Mô-đun SỐ HỌC CHÍNH XÁC (toàn bộ bằng BigInt)
// Gồm: phân số đúng Q, tính biểu thức hữu tỉ, dãy truy hồi đúng, tổng đúng (rút gọn/telescoping),
// phân tích số nguyên (chia thử, Miller–Rabin, BPSW, Pollard rho, p−1, ECM), đại số tuyến tính trên Q.
// Quy ước: không làm được hoặc không chắc đúng thì trả null, không bao giờ trả kết quả đoán.
//
// API (L = loiSoHoc(math)):
//   L.Q            : tu(x) cong tru nhan chia mu(a, nBigInt) ss doi chuoi laNguyen so thapPhan(a, soChuSo)
//                    Q là đối tượng {tu: BigInt, mau: BigInt > 0} đã rút gọn. Sai dạng/chia 0 thì ném Error.
//   L.tinhQ(chuoi, bien)                 → Q | null         (bien: {ten: Q | chuỗi | số})
//   L.bienDichQ(chuoi, [tenBien…])       → hàm (…Q) → Q | null, có thuộc tính .hopLe
//   L.truyHoiQ(f, giaTriDau[], n, hanMs) → chuỗi "p/q" | null   (biến u, v, w, t; n = chỉ số của u)
//   L.tongQ(f, tenBien, a, b, hanMs)     → chuỗi "p/q" | null
//   L.phanTich(n, hanMs)                 → [[p BigInt, mũ Number]…] tăng dần | null
//   L.laNguyenTo(n) → boolean;  L.soUoc(n), L.tongUoc(n), L.phi(n) → BigInt | null
//   L.ucln(…), L.bcnn(…) → BigInt;  L.luyThuaMod(a, b, m) → BigInt | null
//   L.dinhThuc(A) → chuỗi;  L.nghichDao(A) → mảng mảng chuỗi | null;  L.giaiHe(A, b) → mảng chuỗi | null
//   L.daThucDacTrung(A) → mảng chuỗi hệ số của det(λI − A), bậc cao trước
function loiSoHoc(math){
  'use strict';

  // =====================================================================
  // 0. Hằng, lỗi nội bộ, hạn thời gian
  // =====================================================================
  const LOI_QUA_HAN = new Error('Quá hạn thời gian');
  const LOI_QUA_LON = new Error('Kết quả quá lớn');
  const LOI_KHONG_HUU_TI = new Error('Biểu thức không hữu tỉ');
  const LOI_CHIA_0 = new Error('Chia cho 0');
  const LOI_CHUYEN = new Error('Không phải phân thức tách được');   // nội bộ: chuyển sang cộng trực tiếp
  const GIOI_HAN_CHU_SO = 200000;                       // kết quả dài hơn thế này thì trả null
  const GIOI_HAN_BIT = Math.ceil(GIOI_HAN_CHU_SO * 3.3219281);
  const HAN_MAC_DINH = 8000;
  let hanChung = Infinity;                              // mốc thời gian (ms) phải dừng

  function kiemHan(){ if (Date.now() > hanChung) throw LOI_QUA_HAN; }

  // Chạy fn với hạn thời gian; lỗi nội bộ (quá hạn, quá lớn, không hữu tỉ, chia 0) đổi thành null.
  function voiHan(hanMs, fn){
    const cu = hanChung;
    const ms = (typeof hanMs === 'number' && hanMs > 0) ? hanMs : HAN_MAC_DINH;
    hanChung = Math.min(cu, Date.now() + ms);
    try { return fn(); }
    catch (e) {
      if (e === LOI_QUA_HAN || e === LOI_QUA_LON || e === LOI_KHONG_HUU_TI || e === LOI_CHIA_0 || e === LOI_CHUYEN) return null;
      if (e instanceof RangeError) return null;         // BigInt vượt giới hạn của máy
      throw e;
    }
    finally { hanChung = cu; }
  }

  // =====================================================================
  // 1. Tiện ích BigInt
  // =====================================================================
  const BIT_DAU = [0, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4];
  // Số bit của |x| (đúng tuyệt đối).
  function soBit(x){
    if (x < 0n) x = -x;
    if (x === 0n) return 0;
    const s = x.toString(16);
    return (s.length - 1) * 4 + BIT_DAU[parseInt(s[0], 16)];
  }
  function triTuyetDoi(x){ return x < 0n ? -x : x; }

  const AN_TOAN = BigInt(Number.MAX_SAFE_INTEGER);
  const NGUONG_LEHMER = 1n << 1536n;

  // ƯCLN hai số nguyên (không âm hóa). Số nhỏ dùng Number, số rất lớn dùng Lehmer.
  function ucln2(a, b){
    if (a < 0n) a = -a;
    if (b < 0n) b = -b;
    if (a < b) { const t = a; a = b; b = t; }
    if (b === 0n) return a;
    if (a <= AN_TOAN) {
      let x = Number(a), y = Number(b);
      while (y !== 0) { const t = x % y; x = y; y = t; }
      return BigInt(x);
    }
    let hai = 0n;                                       // lũy thừa của 2 chung (tách riêng cho nhanh)
    if (b >= NGUONG_LEHMER) {
      const t = a % b; a = b; b = t;                    // một bước chia thật: xong ngay nếu b | a
      if (b >= NGUONG_LEHMER) {
        const za = BigInt(soBit(a & -a) - 1), zb = BigInt(soBit(b & -b) - 1);
        if (za > 0n || zb > 0n) {
          hai = za < zb ? za : zb;
          a >>= za; b >>= zb;
          if (a < b) { const t2 = a; a = b; b = t2; }
        }
        if (b >= NGUONG_LEHMER) { const r = uclnLehmer(a, b); a = r[0]; b = r[1]; }
      }
    }
    while (b !== 0n) { const t = a % b; a = b; b = t; }
    if (a < 0n) a = -a;
    return hai > 0n ? a << hai : a;
  }

  // Thuật toán Lehmer (Knuth, thuật toán L): mô phỏng Euclid trên 124 bit đầu,
  // rồi áp ma trận hệ số lên số đầy đủ. Trả [a, b] đã thu nhỏ (b < ngưỡng), cùng ƯCLN.
  function uclnLehmer(a, b){
    let L = soBit(a), dem = 0;
    while (b >= NGUONG_LEHMER) {
      if ((++dem & 127) === 0) kiemHan();
      let dich = L - 124;
      let x = a >> BigInt(dich);
      const bx = soBit(x);
      if (bx < 124) {                                   // ước lượng độ dài bị lệch: chỉnh lại
        L = (bx === 0) ? soBit(a) : L - (124 - bx);
        dich = L - 124;
        x = a >> BigInt(dich);
      }
      let y = b >> BigInt(dich);
      let A = 1n, B = 0n, C = 0n, D = 1n;
      for (;;) {
        const yc = y + C, yd = y + D;
        if (yc === 0n || yd === 0n) break;
        const q = (x + A) / yc;
        if (q !== (x + B) / yd) break;
        let t = A - q * C; A = C; C = t;
        t = B - q * D; B = D; D = t;
        t = x - q * y; x = y; y = t;
      }
      if (B === 0n) { const t = a % b; a = b; b = t; L = soBit(a); }
      else { const na = A * a + B * b, nb = C * a + D * b; a = na; b = nb; }
    }
    return [a, b];
  }

  // Căn bậc hai nguyên (phần nguyên) của n ≥ 0.
  function canNguyen(n){
    if (n < 0n) throw LOI_KHONG_HUU_TI;
    if (n < 2n) return n;
    if (n <= AN_TOAN) {
      let r = BigInt(Math.floor(Math.sqrt(Number(n))));
      while (r * r > n) r -= 1n;
      while ((r + 1n) * (r + 1n) <= n) r += 1n;
      return r;
    }
    let x = 1n << BigInt((soBit(n) + 1) >> 1);
    for (;;) {
      const y = (x + n / x) >> 1n;
      if (y >= x) return x;
      x = y;
    }
  }
  // Nếu n là số chính phương thì trả căn, ngược lại null.
  function canChinhPhuong(n){
    if (n < 0n) return null;
    const d = Number(n & 15n);
    if (d !== 0 && d !== 1 && d !== 4 && d !== 9) return null;
    const r = canNguyen(n);
    return r * r === n ? r : null;
  }
  // Căn bậc k nguyên (phần nguyên) của n ≥ 0, k ≥ 2.
  function canBacK(n, k){
    if (n < 2n) return n;
    const K = BigInt(k);
    let x = 1n << BigInt(Math.ceil(soBit(n) / k));
    for (;;) {
      const y = ((K - 1n) * x + n / (x ** (K - 1n))) / K;
      if (y >= x) return x;
      x = y;
    }
  }

  // Đổi đầu vào (BigInt, số nguyên Number, chuỗi số nguyên, Q nguyên) thành BigInt; sai dạng thì ném lỗi.
  function thanhBigInt(x){
    if (typeof x === 'bigint') return x;
    if (typeof x === 'number') {
      if (!Number.isSafeInteger(x)) throw new Error('Cần số nguyên: ' + x);
      return BigInt(x);
    }
    const q = Q.tu(x);
    if (q.mau !== 1n) throw new Error('Cần số nguyên: ' + x);
    return q.tu;
  }

  // =====================================================================
  // 2. Phân số đúng Q = {tu, mau} (mau > 0, đã rút gọn)
  // =====================================================================
  function taoQ(tu, mau){
    if (mau === 0n) throw LOI_CHIA_0;
    if (mau < 0n) { tu = -tu; mau = -mau; }
    if (mau !== 1n) {
      const g = ucln2(tu, mau);
      if (g !== 1n) { tu /= g; mau /= g; }
    }
    return { tu: tu, mau: mau };
  }
  function laQ(x){ return typeof x === 'object' && x !== null && typeof x.tu === 'bigint' && typeof x.mau === 'bigint'; }
  const Q0 = { tu: 0n, mau: 1n }, Q1 = { tu: 1n, mau: 1n };

  // Đọc một số thập phân/khoa học thành Q; trả null nếu sai dạng.
  function docThapPhan(s){
    const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(s);
    if (!m) return null;
    const nguyen = m[2] || '', le = m[3] || '';
    if (nguyen === '' && le === '') return null;
    let mu = m[4] ? parseInt(m[4], 10) : 0;
    if (!(Math.abs(mu) <= 100000)) throw LOI_QUA_LON;
    let tu = BigInt((nguyen + le) || '0');
    if (m[1] === '-') tu = -tu;
    mu -= le.length;
    if (mu >= 0) return { tu: tu * 10n ** BigInt(mu), mau: 1n };
    return taoQ(tu, 10n ** BigInt(-mu));
  }

  // Tạo Q từ BigInt, Number, chuỗi ("12", "-0.05", "1e-10", "3/7", "1.5/2"), hoặc Q.
  function tuQ(x){
    if (laQ(x)) return x;
    if (typeof x === 'bigint') return { tu: x, mau: 1n };
    if (typeof x === 'number') {
      if (Number.isSafeInteger(x)) return { tu: BigInt(x), mau: 1n };
      if (!Number.isFinite(x)) throw new Error('Không đọc được số: ' + x);
      x = String(x);                                    // lấy đúng dạng thập phân ngắn nhất của số thực
    }
    if (typeof x === 'string') {
      const s = x.replace(/[−–]/g, '-').replace(/\s+/g, '');
      const vt = s.indexOf('/');
      if (vt < 0) { const q = docThapPhan(s); if (q) return q; }
      else {
        const a = docThapPhan(s.slice(0, vt)), b = docThapPhan(s.slice(vt + 1));
        if (a && b) { if (b.tu === 0n) throw LOI_CHIA_0; return chiaQ(a, b); }
      }
    }
    throw new Error('Không đọc được số: ' + String(x));
  }

  function congQ(a, b){
    if (a.mau === 1n && b.mau === 1n) return { tu: a.tu + b.tu, mau: 1n };
    const g = ucln2(a.mau, b.mau);
    if (g === 1n) return { tu: a.tu * b.mau + b.tu * a.mau, mau: a.mau * b.mau };
    const ag = a.mau / g;
    const t = a.tu * (b.mau / g) + b.tu * ag;
    if (t === 0n) return Q0;
    const g2 = ucln2(t, g);
    return { tu: t / g2, mau: ag * (b.mau / g2) };
  }
  function doiDau(a){ return { tu: -a.tu, mau: a.mau }; }
  function truQ(a, b){ return congQ(a, doiDau(b)); }
  function nhanQ(a, b){
    if (a.mau === 1n && b.mau === 1n) return { tu: a.tu * b.tu, mau: 1n };
    if (a.tu === 0n || b.tu === 0n) return Q0;
    const g1 = ucln2(a.tu, b.mau), g2 = ucln2(b.tu, a.mau);
    return { tu: (a.tu / g1) * (b.tu / g2), mau: (a.mau / g2) * (b.mau / g1) };
  }
  function nghichQ(a){
    if (a.tu === 0n) throw LOI_CHIA_0;
    return a.tu < 0n ? { tu: -a.mau, mau: -a.tu } : { tu: a.mau, mau: a.tu };
  }
  function chiaQ(a, b){ return nhanQ(a, nghichQ(b)); }
  function ssQ(a, b){
    const l = a.tu * b.mau, r = b.tu * a.mau;
    return l < r ? -1 : (l > r ? 1 : 0);
  }
  // Lũy thừa số mũ nguyên (BigInt, âm được). Có chặn cỡ kết quả.
  function muQ(a, n){
    if (n === 0n) return Q1;
    if (a.tu === 0n) { if (n < 0n) throw LOI_CHIA_0; return Q0; }
    if (a.mau === 1n && (a.tu === 1n || a.tu === -1n)) return (a.tu === 1n || n % 2n === 0n) ? Q1 : { tu: -1n, mau: 1n };
    const k = n < 0n ? -n : n;
    if (k > 10000000n) throw LOI_QUA_LON;
    if (Number(k) * Math.max(soBit(a.tu), soBit(a.mau)) > GIOI_HAN_BIT + 64) throw LOI_QUA_LON;
    const r = { tu: a.tu ** k, mau: a.mau ** k };
    return n < 0n ? nghichQ(r) : r;
  }
  function chuoiQ(a){ return a.mau === 1n ? a.tu.toString() : a.tu.toString() + '/' + a.mau.toString(); }
  function sanQ(a){                                     // phần nguyên (làm tròn xuống)
    let q = a.tu / a.mau;
    if (a.tu < 0n && q * a.mau !== a.tu) q -= 1n;
    return q;
  }
  // Giá trị gần đúng kiểu Number (sai số tương đối cỡ 1e-16).
  function soQ(a){
    if (a.tu === 0n) return 0;
    const am = a.tu < 0n, t = am ? -a.tu : a.tu;
    if (t <= AN_TOAN && a.mau <= AN_TOAN) return (am ? -1 : 1) * (Number(t) / Number(a.mau));
    const e = soBit(t) - soBit(a.mau);
    const dich = 64 - e;
    const q = dich >= 0 ? (t << BigInt(dich)) / a.mau : t / (a.mau << BigInt(-dich));
    const h = Math.trunc(-dich / 2);                    // tách đôi lũy thừa của 2 để không tràn sớm
    const v = Number(q) * Math.pow(2, h) * Math.pow(2, -dich - h);
    return am ? -v : v;
  }
  // Chuỗi thập phân với soChuSo chữ số sau dấu phẩy (làm tròn nửa ra xa 0).
  function thapPhanQ(a, soChuSo){
    const d = Math.max(0, Math.min(100000, soChuSo | 0));
    const am = a.tu < 0n, t = am ? -a.tu : a.tu;
    const p = 10n ** BigInt(d);
    const q = (2n * t * p + a.mau) / (2n * a.mau);
    let s = q.toString();
    if (d > 0) {
      while (s.length <= d) s = '0' + s;
      s = s.slice(0, s.length - d) + '.' + s.slice(s.length - d);
    }
    return (am && q !== 0n ? '-' : '') + s;
  }
  function chuSoXapXi(a){ return Math.ceil((soBit(a.tu) + soBit(a.mau)) * 0.30103); }
  function kiemCo(a){ if (soBit(a.tu) + soBit(a.mau) > GIOI_HAN_BIT) throw LOI_QUA_LON; return a; }

  const Q = {
    tu: tuQ,
    cong: function(a, b){ return congQ(tuQ(a), tuQ(b)); },
    tru: function(a, b){ return truQ(tuQ(a), tuQ(b)); },
    nhan: function(a, b){ return nhanQ(tuQ(a), tuQ(b)); },
    chia: function(a, b){ return chiaQ(tuQ(a), tuQ(b)); },
    mu: function(a, n){ return muQ(tuQ(a), thanhBigInt(n)); },
    ss: function(a, b){ return ssQ(tuQ(a), tuQ(b)); },
    doi: function(a){ return doiDau(tuQ(a)); },
    chuoi: function(a){ return chuoiQ(tuQ(a)); },
    laNguyen: function(a){ return tuQ(a).mau === 1n; },
    so: function(a){ return soQ(tuQ(a)); },
    thapPhan: function(a, d){ return thapPhanQ(tuQ(a), d); }
  };

  // =====================================================================
  // 3. Biểu thức hữu tỉ: phân tích cú pháp bằng math.parse rồi tự duyệt cây
  // =====================================================================
  // Tách các hằng số trong chuỗi theo đúng thứ tự (để lấy lại dạng viết gốc, không qua số thực).
  function tachSo(s){
    const kq = [], n = s.length;
    const laSo = function(c){ return c >= '0' && c <= '9'; };
    const laChu = function(c){ return /[A-Za-z_$À-￿]/.test(c); };
    let i = 0;
    while (i < n) {
      const c = s[i];
      if (laChu(c)) { i++; while (i < n && (laChu(s[i]) || laSo(s[i]))) i++; continue; }
      if (laSo(c) || (c === '.' && i + 1 < n && laSo(s[i + 1]))) {
        let j = i;
        while (j < n && laSo(s[j])) j++;
        if (j < n && s[j] === '.') { j++; while (j < n && laSo(s[j])) j++; }
        if (j < n && (s[j] === 'e' || s[j] === 'E')) {
          let k = j + 1;
          if (k < n && (s[k] === '+' || s[k] === '-')) k++;
          if (k < n && laSo(s[k])) { while (k < n && laSo(s[k])) k++; j = k; }
        }
        kq.push(s.slice(i, j));
        i = j; continue;
      }
      i++;
    }
    return kq;
  }

  // Trả {goc, hang: Map(nút hằng → Q)} hoặc null nếu chuỗi sai cú pháp.
  function docBieuThuc(chuoi){
    if (typeof chuoi !== 'string') return null;
    const s = chuoi.replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/');
    let goc;
    try { goc = math.parse(s); } catch (e) { return null; }
    const nut = [];
    goc.traverse(function(x){ if (x.type === 'ConstantNode') nut.push(x); });
    const chu = tachSo(s);
    if (nut.length !== chu.length) return null;
    const hang = new Map();
    for (let i = 0; i < nut.length; i++) {
      const v = nut[i].value;
      if (typeof v === 'string' || v === null || v === undefined) return null;
      if (Number(chu[i]) !== Number(String(v))) return null;   // lệch với math.js: không dám dùng
      let q;
      try { q = docThapPhan(chu[i]); } catch (e) { return null; }
      if (!q) return null;
      hang.set(nut[i], q);
    }
    return { goc: goc, hang: hang };
  }

  function tenHam(nut){ return (nut.fn && typeof nut.fn === 'object' && nut.fn.name) || nut.name || ''; }

  // Cây con có chứa một trong các biến không?
  function chuaBien(nut, tenBien){
    switch (nut.type) {
      case 'ConstantNode': return false;
      case 'SymbolNode': return tenBien.indexOf(nut.name) >= 0;
      case 'ParenthesisNode': return chuaBien(nut.content, tenBien);
      case 'OperatorNode': case 'FunctionNode':
        if (nut.type === 'FunctionNode' && tenBien.indexOf(tenHam(nut)) >= 0) return true;
        for (let i = 0; i < nut.args.length; i++) if (chuaBien(nut.args[i], tenBien)) return true;
        return false;
      default: return false;
    }
  }

  // Giai thừa: nhớ tạm các giá trị nhỏ.
  const NHO_GT = [1n];
  function giaiThua(n){
    if (n < 0 || n > 30000) throw LOI_QUA_LON;
    if (n < NHO_GT.length) return NHO_GT[n];
    let r = NHO_GT[NHO_GT.length - 1], i = NHO_GT.length;
    for (; i <= n; i++) {
      r *= BigInt(i);
      if (i <= 3000) NHO_GT.push(r);
      if ((i & 1023) === 0) kiemHan();
    }
    return r;
  }
  function soNguyenKhongAm(q){
    if (q.mau !== 1n || q.tu < 0n) throw LOI_KHONG_HUU_TI;
    return q.tu;
  }
  // Tổ hợp C(n, k) với n nguyên ≥ 0; k ngoài [0, n] cho 0.
  function toHop(n, k){
    if (k < 0n || k > n) return 0n;
    if (k > n - k) k = n - k;
    if (k > 2000000n) throw LOI_QUA_LON;
    const kk = Number(k);
    if (kk * Math.log2(Number(n) / Math.max(kk, 1) * 2.72 + 1) > GIOI_HAN_BIT) throw LOI_QUA_LON;
    let r = 1n;
    const goc = n - k;
    for (let i = 1; i <= kk; i++) {
      r = r * (goc + BigInt(i)) / BigInt(i);
      if ((i & 4095) === 0) kiemHan();
    }
    return r;
  }
  function chinhHop(n, k){
    if (k < 0n || k > n) return 0n;
    if (k > 100000n) throw LOI_QUA_LON;
    if (Number(k) * soBit(n) > GIOI_HAN_BIT) throw LOI_QUA_LON;
    let r = 1n;
    for (let i = 0n; i < k; i++) r *= (n - i);
    return r;
  }
  function luyThuaBieuThuc(a, e){
    if (e.mau !== 1n) throw LOI_KHONG_HUU_TI;           // số mũ không nguyên: không coi là hữu tỉ
    return muQ(a, e.tu);
  }
  function canQ(a){
    if (a.tu < 0n) throw LOI_KHONG_HUU_TI;
    const t = canChinhPhuong(a.tu), m = canChinhPhuong(a.mau);
    if (t === null || m === null) throw LOI_KHONG_HUU_TI;
    return { tu: t, mau: m };
  }

  // Biên dịch cây thành hàm (env: mảng Q) → Q. Ném LOI_KHONG_HUU_TI nếu có thứ không hữu tỉ.
  function bienDich(nut, tenBien, hang){
    const f = bienDichTho(nut, tenBien, hang);
    if (nut.type !== 'ConstantNode' && nut.type !== 'SymbolNode' && !chuaBien(nut, tenBien)) {
      // Cây con hằng: tính sẵn một lần (lỗi thì hoãn tới lúc gọi).
      let gt = null, loi = null;
      try { gt = f([]); } catch (e) { loi = e; }
      if (loi) return function(){ throw loi; };
      return function(){ return gt; };
    }
    return f;
  }
  function bienDichTho(nut, tenBien, hang){
    switch (nut.type) {
      case 'ConstantNode': {
        const q = hang.get(nut);
        if (!q) throw LOI_KHONG_HUU_TI;
        return function(){ return q; };
      }
      case 'SymbolNode': {
        const i = tenBien.indexOf(nut.name);
        if (i < 0) throw LOI_KHONG_HUU_TI;              // pi, e, i, biến lạ
        return function(env){ return env[i]; };
      }
      case 'ParenthesisNode': return bienDich(nut.content, tenBien, hang);
      case 'OperatorNode': {
        const a = nut.args.map(function(x){ return bienDich(x, tenBien, hang); });
        const x = a[0], y = a[1];
        switch (nut.fn) {
          case 'add': return function(env){ return congQ(x(env), y(env)); };
          case 'subtract': return function(env){ return truQ(x(env), y(env)); };
          case 'multiply': return function(env){ return nhanQ(x(env), y(env)); };
          case 'divide': return function(env){ return chiaQ(x(env), y(env)); };
          case 'pow': return function(env){ return luyThuaBieuThuc(x(env), y(env)); };
          case 'unaryMinus': return function(env){ return doiDau(x(env)); };
          case 'unaryPlus': return x;
          case 'factorial': return function(env){
            const n = soNguyenKhongAm(x(env));
            if (n > 30000n) throw LOI_QUA_LON;
            return { tu: giaiThua(Number(n)), mau: 1n };
          };
          default: throw LOI_KHONG_HUU_TI;
        }
      }
      case 'FunctionNode': {
        const ten = tenHam(nut);
        const a = nut.args.map(function(x){ return bienDich(x, tenBien, hang); });
        const x = a[0], y = a[1], sl = a.length;
        const vtBien = tenBien.indexOf(ten);
        if (vtBien >= 0) {                              // "u(1-u)": biến đứng trước ngoặc là phép nhân
          if (sl !== 1) throw LOI_KHONG_HUU_TI;
          return function(env){ return nhanQ(env[vtBien], x(env)); };
        }
        if (ten === 'sqrt' && sl === 1) return function(env){ return canQ(x(env)); };
        if (ten === 'abs' && sl === 1) return function(env){ const v = x(env); return v.tu < 0n ? doiDau(v) : v; };
        if (ten === 'nCr' && sl === 2) return function(env){
          return { tu: toHop(soNguyenKhongAm(x(env)), soNguyenKhongAm(y(env))), mau: 1n };
        };
        if (ten === 'nPr' && sl === 2) return function(env){
          return { tu: chinhHop(soNguyenKhongAm(x(env)), soNguyenKhongAm(y(env))), mau: 1n };
        };
        if (ten === 'floor' && sl === 1) return function(env){ return { tu: sanQ(x(env)), mau: 1n }; };
        if (ten === 'ceil' && sl === 1) return function(env){ return { tu: -sanQ(doiDau(x(env))), mau: 1n }; };
        if ((ten === 'min' || ten === 'max') && sl >= 1) {
          const dau = ten === 'min' ? -1 : 1;
          return function(env){
            let r = a[0](env);
            for (let i = 1; i < sl; i++) { const v = a[i](env); if (ssQ(v, r) === dau) r = v; }
            return r;
          };
        }
        throw LOI_KHONG_HUU_TI;                         // sin, cos, ln, exp, log…
      }
      default: throw LOI_KHONG_HUU_TI;
    }
  }

  // Biên dịch nội bộ: trả hàm (env) → Q (ném lỗi nội bộ), hoặc ném LOI_KHONG_HUU_TI.
  function bienDichNoiBo(chuoi, tenBien){
    const bt = docBieuThuc(chuoi);
    if (!bt) throw LOI_KHONG_HUU_TI;
    return bienDich(bt.goc, tenBien, bt.hang);
  }

  // bienDichQ(chuoi, [tenBien…]) → hàm (…Q) → Q | null. Thuộc tính .hopLe = false nếu biểu thức
  // chắc chắn không hữu tỉ (khi đó hàm luôn trả null).
  function bienDichQ(chuoi, tenBien){
    const ten = Array.isArray(tenBien) ? tenBien.slice() : [];
    let f = null;
    try { f = bienDichNoiBo(chuoi, ten); } catch (e) { if (e !== LOI_KHONG_HUU_TI) throw e; }
    const ham = function(){
      if (!f) return null;
      const env = new Array(ten.length);
      for (let i = 0; i < ten.length; i++) {
        if (i >= arguments.length) return null;
        env[i] = tuQ(arguments[i]);
      }
      return voiHan(HAN_MAC_DINH, function(){ return f(env); });
    };
    ham.hopLe = !!f;
    return ham;
  }

  const NHO_BIEN_DICH = new Map();
  // tinhQ(chuoi, bien) → Q | null
  function tinhQ(chuoi, bien){
    const ten = bien ? Object.keys(bien) : [];
    const khoa = ten.join(',') + '|' + chuoi;
    let f = NHO_BIEN_DICH.get(khoa);
    if (!f) {
      f = bienDichQ(chuoi, ten);
      if (NHO_BIEN_DICH.size > 300) NHO_BIEN_DICH.clear();
      NHO_BIEN_DICH.set(khoa, f);
    }
    let gt;
    try { gt = ten.map(function(t){ return tuQ(bien[t]); }); } catch (e) { return null; }
    return f.apply(null, gt);
  }

  // =====================================================================
  // 4. Dãy truy hồi đúng
  // =====================================================================
  // truyHoiQ(f, giaTriDau, n, hanMs): f là chuỗi theo biến u (cấp 1) hoặc u, v (cấp 2; u = số hạng trước,
  // v = số hạng sau), cấp 3–4 thêm w, t. Biến n (nếu có trong f) là chỉ số của u. Chỉ số dãy bắt đầu từ 1.
  function truyHoiQ(f, giaTriDau, n, hanMs){
    return voiHan(hanMs, function(){
      if (!Array.isArray(giaTriDau)) return null;
      const cap = giaTriDau.length;
      if (cap < 1 || cap > 4) return null;
      const N = Number(n);
      if (!Number.isSafeInteger(N) || N < 1) return null;
      const ten = ['u', 'v', 'w', 't'].slice(0, cap).concat(['n']);
      const bt = docBieuThuc(f);
      if (!bt) return null;
      const ham = bienDich(bt.goc, ten, bt.hang);
      const coN = chuaBien(bt.goc, ['n']);
      let cs;
      try { cs = giaTriDau.map(tuQ); } catch (e) { return null; }
      if (N <= cap) return chuoiQ(cs[N - 1]);
      const env = cs.slice(); env.push(Q0);
      let bitTruoc = 0, lienTiep = 0;
      for (let k = cap + 1; k <= N; k++) {
        kiemHan();
        env[cap] = { tu: BigInt(k - cap), mau: 1n };
        const moi = ham(env);
        const bit = soBit(moi.tu) + soBit(moi.mau);
        if (bit > GIOI_HAN_BIT) return null;
        // Dừng sớm: cỡ số nhân đôi liên tục và chắc chắn vượt giới hạn trước khi tới n.
        if (bit > 20000 && bitTruoc > 0 && bit >= 1.9 * bitTruoc) {
          lienTiep++;
          if (lienTiep >= 3 && (N - k) < 60 && bit * Math.pow(1.9, N - k) > 4 * GIOI_HAN_BIT) return null;
          if (lienTiep >= 3 && (N - k) >= 60) return null;
        } else lienTiep = 0;
        bitTruoc = bit;
        // Điểm bất động (dãy cấp 1 không phụ thuộc n): các số hạng sau giữ nguyên.
        if (cap === 1 && !coN && moi.tu === env[0].tu && moi.mau === env[0].mau) return chuoiQ(moi);
        for (let i = 0; i < cap - 1; i++) env[i] = env[i + 1];
        env[cap - 1] = moi;
      }
      return chuoiQ(env[cap - 1]);
    });
  }

  // =====================================================================
  // 5. Đa thức và phân thức hệ số Q (mảng hệ số bậc thấp → cao)
  // =====================================================================
  function pGon(p){ let n = p.length; while (n > 0 && p[n - 1].tu === 0n) n--; return n === p.length ? p : p.slice(0, n); }
  function pCong(a, b){
    const n = Math.max(a.length, b.length), r = new Array(n);
    for (let i = 0; i < n; i++) r[i] = i < a.length ? (i < b.length ? congQ(a[i], b[i]) : a[i]) : b[i];
    return pGon(r);
  }
  function pNhanHang(a, c){ return c.tu === 0n ? [] : a.map(function(x){ return nhanQ(x, c); }); }
  function pNhan(a, b){
    if (!a.length || !b.length) return [];
    const r = new Array(a.length + b.length - 1).fill(Q0);
    for (let i = 0; i < a.length; i++) {
      if (a[i].tu === 0n) continue;
      for (let j = 0; j < b.length; j++) r[i + j] = congQ(r[i + j], nhanQ(a[i], b[j]));
    }
    return pGon(r);
  }
  // Chia có dư: a = q·b + r
  function pChiaDu(a, b){
    if (!b.length) throw LOI_CHIA_0;
    const r = a.slice(), db = b.length - 1, lc = b[db];
    if (a.length < b.length) return [[], pGon(r)];
    const q = new Array(a.length - b.length + 1).fill(Q0);
    for (let i = a.length - 1; i >= db; i--) {
      if (r[i].tu === 0n) continue;
      const c = chiaQ(r[i], lc);
      q[i - db] = c;
      for (let j = 0; j <= db; j++) r[i - db + j] = truQ(r[i - db + j], nhanQ(c, b[j]));
    }
    return [pGon(q), pGon(r.slice(0, db))];
  }
  function pMonic(a){ return a.length ? pNhanHang(a, nghichQ(a[a.length - 1])) : a; }
  function pUcln(a, b){
    a = pMonic(a); b = pMonic(b);
    while (b.length) { const r = pChiaDu(a, b)[1]; a = b; b = pMonic(r); }
    return a;
  }
  function pGiaTri(p, x){
    let r = Q0;
    for (let i = p.length - 1; i >= 0; i--) r = congQ(nhanQ(r, x), p[i]);
    return r;
  }
  // Tịnh tiến: hệ số của p(r + t) theo t
  function pTinhTien(p, r){
    const b = p.slice(), d = b.length - 1;
    for (let i = 0; i < d; i++) for (let j = d - 1; j >= i; j--) b[j] = congQ(b[j], nhanQ(r, b[j + 1]));
    return b;
  }
  const BAC_TOI_DA = 60;
  // Phân thức {t, m}: rút gọn, mẫu monic
  function rfTao(t, m){
    if (!m.length) throw LOI_CHIA_0;
    if (t.length > BAC_TOI_DA + 1 || m.length > BAC_TOI_DA + 1) throw LOI_CHUYEN;
    if (!t.length) return { t: [], m: [Q1] };
    if (m.length > 1) {
      const g = pUcln(t, m);
      if (g.length > 1) { t = pChiaDu(t, g)[0]; m = pChiaDu(m, g)[0]; }
    }
    const lc = nghichQ(m[m.length - 1]);
    return { t: pNhanHang(t, lc), m: pNhanHang(m, lc) };
  }
  function rfCong(a, b){ return rfTao(pCong(pNhan(a.t, b.m), pNhan(b.t, a.m)), pNhan(a.m, b.m)); }
  function rfNhan(a, b){ return rfTao(pNhan(a.t, b.t), pNhan(a.m, b.m)); }
  function rfNghich(a){ if (!a.t.length) throw LOI_CHIA_0; return rfTao(a.m, a.t); }
  function rfMu(a, e){
    if (e < 0) { a = rfNghich(a); e = -e; }
    let r = { t: [Q1], m: [Q1] };
    for (let i = 0; i < e; i++) r = rfNhan(r, a);
    return r;
  }
  // Căn bậc hai của đa thức monic (nếu là bình phương đúng của một đa thức), không thì ném LOI_CHUYEN.
  function pCanBacHai(p){
    if (p.length === 1) return [Q1];
    if (p.length % 2 === 0) throw LOI_CHUYEN;
    const d = (p.length - 1) / 2, s = new Array(d + 1).fill(Q0), hai = { tu: 2n, mau: 1n };
    s[d] = Q1;
    for (let i = 1; i <= d; i++) {
      let v = p[2 * d - i];
      for (let j = 1; j < i; j++) v = truQ(v, nhanQ(s[d - j], s[d - i + j]));
      s[d - i] = chiaQ(v, hai);
    }
    const b = pNhan(s, s);
    if (b.length !== p.length) throw LOI_CHUYEN;
    for (let i = 0; i < p.length; i++) if (ssQ(b[i], p[i]) !== 0) throw LOI_CHUYEN;
    return s;
  }
  // Số nghiệm thực phân biệt của p trong (a, b) bằng dãy Sturm; yêu cầu p(a) ≠ 0, p(b) ≠ 0.
  function demNghiemThuc(p, a, b){
    let dh = [];
    for (let i = 1; i < p.length; i++) dh.push(nhanQ(p[i], { tu: BigInt(i), mau: 1n }));
    const g = pUcln(p, dh);
    if (g.length > 1) { p = pChiaDu(p, g)[0]; dh = []; for (let i = 1; i < p.length; i++) dh.push(nhanQ(p[i], { tu: BigInt(i), mau: 1n })); }
    const day = [p, dh];
    while (day[day.length - 1].length > 1) {
      const r = pChiaDu(day[day.length - 2], day[day.length - 1])[1];
      if (!r.length) break;
      day.push(pNhanHang(r, { tu: -1n, mau: 1n }));
    }
    const doiDauTai = function(x){
      let dem = 0, truoc = 0;
      for (let i = 0; i < day.length; i++) {
        const v = pGiaTri(day[i], x), d = v.tu > 0n ? 1 : (v.tu < 0n ? -1 : 0);
        if (d !== 0) { if (truoc !== 0 && d !== truoc) dem++; truoc = d; }
      }
      return dem;
    };
    return doiDauTai(a) - doiDauTai(b);
  }
  // Dấu (+1/−1) của phân thức trên cả đoạn [a, b] nếu không đổi dấu và không triệt tiêu; không thì ném LOI_CHUYEN.
  function dauTrenDoan(r, doan){
    if (!r.t.length) return 1;
    const p = pNhan(r.t, r.m);
    const a = { tu: doan.a, mau: 1n }, b = { tu: doan.b, mau: 1n };
    const va = pGiaTri(p, a), vb = pGiaTri(p, b);
    if (va.tu === 0n || vb.tu === 0n) throw LOI_CHUYEN;
    if (p.length > 1 && demNghiemThuc(p, a, b) !== 0) throw LOI_CHUYEN;
    return va.tu > 0n ? 1 : -1;
  }
  // Đổi cây thành phân thức theo biến (đúng trên đoạn nguyên [doan.a, doan.b]);
  // ghi lại mọi biểu thức từng đứng ở mẫu (để dò cực).
  function chuyenPhanThuc(nut, bien, hang, cacMau, doan){
    if (!chuaBien(nut, [bien])) {
      const c = bienDich(nut, [], hang)([]);
      return { t: c.tu === 0n ? [] : [c], m: [Q1] };
    }
    switch (nut.type) {
      case 'SymbolNode': return { t: [Q0, Q1], m: [Q1] };
      case 'ParenthesisNode': return chuyenPhanThuc(nut.content, bien, hang, cacMau, doan);
      case 'OperatorNode': {
        const de = function(i){ return chuyenPhanThuc(nut.args[i], bien, hang, cacMau, doan); };
        switch (nut.fn) {
          case 'add': return rfCong(de(0), de(1));
          case 'subtract': { const b = de(1); return rfCong(de(0), { t: pNhanHang(b.t, { tu: -1n, mau: 1n }), m: b.m }); }
          case 'multiply': return rfNhan(de(0), de(1));
          case 'divide': { const b = de(1); cacMau.push(b.t); return rfNhan(de(0), rfNghich(b)); }
          case 'unaryMinus': { const a = de(0); return { t: pNhanHang(a.t, { tu: -1n, mau: 1n }), m: a.m }; }
          case 'unaryPlus': return de(0);
          case 'pow': {
            if (chuaBien(nut.args[1], [bien])) throw LOI_CHUYEN;
            const e = bienDich(nut.args[1], [], hang)([]);
            if (e.mau !== 1n) throw LOI_KHONG_HUU_TI;
            if (e.tu > 40n || e.tu < -40n) throw LOI_CHUYEN;
            const a = de(0);
            if (e.tu < 0n) cacMau.push(a.t);
            if (e.tu === 0n) return { t: [Q1], m: [Q1] };
            return rfMu(a, Number(e.tu));
          }
          default: throw LOI_CHUYEN;
        }
      }
      case 'FunctionNode':
        if (tenHam(nut) === bien && nut.args.length === 1) {   // "k(k+1)": nhân ngầm
          return rfNhan({ t: [Q0, Q1], m: [Q1] }, chuyenPhanThuc(nut.args[0], bien, hang, cacMau, doan));
        }
        if ((tenHam(nut) === 'abs' || tenHam(nut) === 'sqrt') && nut.args.length === 1) {
          // |R(k)| và √(R(k)²): bằng ±R nếu R giữ nguyên dấu trên cả đoạn lấy tổng
          let r = chuyenPhanThuc(nut.args[0], bien, hang, cacMau, doan);
          if (!r.t.length) return r;
          if (tenHam(nut) === 'sqrt') {
            const c = r.t[r.t.length - 1];
            if (c.tu < 0n) throw LOI_CHUYEN;
            const ct = canChinhPhuong(c.tu), cm = canChinhPhuong(c.mau);
            if (ct === null || cm === null) throw LOI_CHUYEN;
            r = { t: pNhanHang(pCanBacHai(pMonic(r.t)), { tu: ct, mau: cm }), m: pCanBacHai(r.m) };
          }
          return dauTrenDoan(r, doan) > 0 ? r : { t: pNhanHang(r.t, { tu: -1n, mau: 1n }), m: r.m };
        }
        throw LOI_CHUYEN;
      default: throw LOI_CHUYEN;                        // giai thừa, nCr, abs… theo biến
    }
  }

  // Các ước dương của |x| (qua phân tích thừa số); quá nhiều/quá khó thì ném LOI_CHUYEN.
  function cacUoc(x){
    if (x < 0n) x = -x;
    if (x === 0n) throw LOI_CHUYEN;
    const pt = phanTichNoiBo(x, Date.now() + 1500);
    if (!pt) throw LOI_CHUYEN;
    let ds = [1n];
    for (let i = 0; i < pt.length; i++) {
      const p = pt[i][0], e = pt[i][1], cu = ds.length;
      let pk = 1n;
      for (let j = 1; j <= e; j++) {
        pk *= p;
        for (let k = 0; k < cu; k++) ds.push(ds[k] * pk);
        if (ds.length > 5000) throw LOI_CHUYEN;
      }
    }
    return ds;
  }

  // Nghiệm hữu tỉ của đa thức hệ số Q. Trả {nghiem: [{r: Q, boi}], bacConLai}.
  function nghiemHuuTi(p){
    p = pGon(p);
    if (p.length <= 1) return { nghiem: [], bacConLai: 0 };
    // Đưa về đa thức nguyên
    let L = 1n;
    for (let i = 0; i < p.length; i++) L = L / ucln2(L, p[i].mau) * p[i].mau;
    let c = p.map(function(x){ return x.tu * (L / x.mau); });
    const nghiem = [];
    let boi0 = 0;
    while (c[0] === 0n) { c.shift(); boi0++; }
    if (boi0) nghiem.push({ r: Q0, boi: boi0 });
    if (c.length > 1) {
      const up = cacUoc(c[0]), uq = cacUoc(c[c.length - 1]);
      if (up.length * uq.length > 100000) throw LOI_CHUYEN;
      for (let a = 0; a < up.length && c.length > 1; a++) {
        for (let b = 0; b < uq.length && c.length > 1; b++) {
          const q = uq[b];
          if (ucln2(up[a], q) !== 1n) continue;
          for (let dau = 0; dau < 2 && c.length > 1; dau++) {
            const pp = dau ? -up[a] : up[a];
            let boi = 0;
            for (;;) {
              // Horner: Σ c_i p^i q^(d−i)
              let acc = c[c.length - 1], qp = 1n;
              for (let i = c.length - 2; i >= 0; i--) { qp *= q; acc = acc * pp + c[i] * qp; }
              if (acc !== 0n) break;
              // chia đúng cho (q·x − p)
              const d = c.length - 1, h = new Array(d);
              h[d - 1] = c[d] / q;
              for (let i = d - 1; i >= 1; i--) h[i - 1] = (c[i] + pp * h[i]) / q;
              c = h; boi++;
              if (c.length <= 1) break;
            }
            if (boi) nghiem.push({ r: taoQ(pp, q), boi: boi });
          }
        }
        if ((a & 63) === 0) kiemHan();
      }
    }
    return { nghiem: nghiem, bacConLai: c.length - 1 };
  }

  // Tổ hợp suy rộng C(x, m) với x nguyên bất kỳ, m ≥ 0 (đa thức theo x).
  function toHopSuyRong(x, m){
    let tu = 1n, mau = 1n;
    for (let i = 0; i < m; i++) { tu *= (x - BigInt(i)); mau *= BigInt(i + 1); }
    return taoQ(tu, mau);
  }
  // Σ_{k=a}^{b} S(k) với S là đa thức: đổi sang cơ sở tổ hợp bằng sai phân tiến, rồi dùng
  // Σ C(k, j) = C(b+1, j+1) − C(a, j+1).
  function tongDaThuc(S, a, b){
    if (!S.length) return Q0;
    const d = S.length - 1;
    let v = [];
    for (let i = 0; i <= d; i++) v.push(pGiaTri(S, { tu: BigInt(i), mau: 1n }));
    let tong = Q0;
    for (let j = 0; j <= d; j++) {
      const cj = v[0];
      if (cj.tu !== 0n) tong = congQ(tong, nhanQ(cj, truQ(toHopSuyRong(b + 1n, j + 1), toHopSuyRong(a, j + 1))));
      const w = [];
      for (let i = 0; i + 1 < v.length; i++) w.push(truQ(v[i + 1], v[i]));
      v = w;
    }
    return tong;
  }
  // Σ_{t=lo}^{hi} 1/(rho + t)^j bằng chia đôi (mẫu chung nhỏ dần nhờ rút gọn ở từng tầng).
  function tongNghichDao(rho, j, lo, hi){
    if (hi - lo < 8n) {
      let s = Q0;
      for (let t = lo; t <= hi; t++) {
        const x = congQ(rho, { tu: t, mau: 1n });
        s = congQ(s, muQ(x, BigInt(-j)));
      }
      kiemHan();
      return s;
    }
    const giua = (lo + hi) >> 1n;
    return congQ(tongNghichDao(rho, j, lo, giua), tongNghichDao(rho, j, giua + 1n, hi));
  }

  const SO_HANG_BIEN_TOI_DA = 20000;                    // số hạng không triệt tiêu còn phải cộng thật
  // Tổng của phân thức hữu tỉ: trả Q, hoặc null (chắc chắn không trả được), hoặc ném LOI_CHUYEN.
  function tongPhanThuc(bt, bien, a, b, ham){
    const cacMau = [];
    const rf = chuyenPhanThuc(bt.goc, bien, bt.hang, cacMau, { a: a, b: b });
    // Cực nằm trong đoạn lấy tổng → số hạng không xác định
    for (let i = 0; i < cacMau.length; i++) {
      if (!cacMau[i].length) throw LOI_CHIA_0;
      const ng = nghiemHuuTi(cacMau[i]).nghiem;
      for (let k = 0; k < ng.length; k++) {
        const r = ng[k].r;
        if (r.mau === 1n && r.tu >= a && r.tu <= b) return null;
      }
    }
    const chia = pChiaDu(rf.t, rf.m);
    const S = chia[0], R = chia[1];
    let tong = tongDaThuc(S, a, b);
    if (!R.length) return tong;
    const kq = nghiemHuuTi(rf.m);
    if (kq.bacConLai > 0) throw LOI_CHUYEN;             // mẫu còn nhân tử không có nghiệm hữu tỉ
    // Tách phân thức đơn giản: R/m = Σ A_{i,j}/(k − r_i)^j
    const soHang = [];
    for (let i = 0; i < kq.nghiem.length; i++) {
      const r = kq.nghiem[i].r, m = kq.nghiem[i].boi;
      const Rt = pTinhTien(R, r), Mt = pTinhTien(rf.m, r).slice(m);
      const c = [];
      for (let k = 0; k < m; k++) {
        let s = k < Rt.length ? Rt[k] : Q0;
        for (let l = 1; l <= k; l++) if (l < Mt.length) s = truQ(s, nhanQ(Mt[l], c[k - l]));
        c.push(chiaQ(s, Mt[0]));
      }
      for (let j = 1; j <= m; j++) if (c[m - j].tu !== 0n) soHang.push({ r: r, j: j, A: c[m - j] });
    }
    // Tự kiểm phép tách tại vài điểm ngoài đoạn
    let daKiem = 0;
    for (let lan = 1; lan <= 8 && daKiem < 2; lan++) {
      const x = { tu: b + BigInt(lan * 7 + 3), mau: 1n };
      let goc;
      try { goc = ham([x]); } catch (e) { if (e === LOI_QUA_HAN) throw e; continue; }
      let v = pGiaTri(S, x);
      for (let i = 0; i < soHang.length; i++) {
        v = congQ(v, nhanQ(soHang[i].A, muQ(truQ(x, soHang[i].r), BigInt(-soHang[i].j))));
      }
      if (ssQ(v, goc) !== 0) return null;               // không bao giờ nên xảy ra; an toàn thì bỏ
      daKiem++;
    }
    if (daKiem < 2) return null;
    // Dời chỉ số: A/(k − r)^j = A/(rho + t)^j với t = k + ⌊−r⌋, rho = phần lẻ của −r.
    const nhom = new Map();
    for (let i = 0; i < soHang.length; i++) {
      const s = doiDau(soHang[i].r), san = sanQ(s), rho = truQ(s, { tu: san, mau: 1n });
      const khoa = chuoiQ(rho) + '^' + soHang[i].j;
      let g = nhom.get(khoa);
      if (!g) { g = { rho: rho, j: soHang[i].j, moc: new Map() }; nhom.set(khoa, g); }
      const dau = a + san, cuoi = b + san + 1n;         // hệ số A trên [dau, cuoi)
      const kd = dau.toString(), kc = cuoi.toString();
      g.moc.set(kd, congQ(g.moc.get(kd) || Q0, soHang[i].A));
      g.moc.set(kc, truQ(g.moc.get(kc) || Q0, soHang[i].A));
    }
    // Quét từng nhóm: đoạn nào hệ số gộp bằng 0 thì bỏ (triệt tiêu), còn lại cộng thật.
    const doan = [];
    let conLai = 0n;
    nhom.forEach(function(g){
      const vt = Array.from(g.moc.keys()).map(function(s){ return BigInt(s); });
      vt.sort(function(x, y){ return x < y ? -1 : (x > y ? 1 : 0); });
      let hs = Q0;
      for (let i = 0; i + 1 < vt.length; i++) {
        hs = congQ(hs, g.moc.get(vt[i].toString()));
        if (hs.tu !== 0n) { doan.push({ g: g, lo: vt[i], hi: vt[i + 1] - 1n, hs: hs }); conLai += vt[i + 1] - vt[i]; }
      }
    });
    if (conLai > BigInt(SO_HANG_BIEN_TOI_DA)) return null;   // kết quả là phân số khổng lồ
    for (let i = 0; i < doan.length; i++) {
      const d = doan[i];
      tong = congQ(tong, nhanQ(d.hs, tongNghichDao(d.g.rho, d.g.j, d.lo, d.hi)));
      kiemCo(tong);
    }
    return tong;
  }

  // Tổng dạng r^k·P(k) (P đa thức, r hữu tỉ khác 1; vá 14/12/2026 sau vòng 5, câu V5-16 Σ(−1)^k k³ tới 10^15).
  // Tìm r từ các lũy thừa có số mũ chứa biến (số mũ phải tuyến tính, hệ số nguyên), lấy P(t) = f(a+t)/r^(a+t) tại
  // các điểm t = 0, 1, … rồi dò bậc bằng sai phân; giải r·Q(t+1) − Q(t) = P(t) (Q cùng bậc với P) để có
  // Σ_{t=0}^{n} r^t P(t) = r^(n+1) Q(n+1) − Q(0). Kiểm lại tại các điểm ngoài lúc dò; sai thì trả null.
  function tongHinhHoc(bt, bien, a, b, ham){
    let r = Q1, coMu = false;
    const mu = [];
    bt.goc.traverse(function(x){ if (x.type === 'OperatorNode' && x.op === '^' && chuaBien(x.args[1], [bien]) && !chuaBien(x.args[0], [bien])) mu.push(x); });
    for (let i = 0; i < mu.length; i++) {
      const co = bienDich(mu[i].args[0], [bien], bt.hang)([]);
      const e = bienDich(mu[i].args[1], [bien], bt.hang);
      const e0 = e([Q0]), e1 = e([Q1]), e2 = e([{ tu: 2n, mau: 1n }]);
      const al = truQ(e1, e0);
      if (al.mau !== 1n || ssQ(truQ(e2, e1), al) !== 0) return null;   // số mũ không tuyến tính nguyên
      r = nhanQ(r, muQ(co, al.tu)); coMu = true;
    }
    if (!coMu || (r.tu === r.mau)) return null;
    const n = b - a;
    if (n < 64n) return null;                           // ít số hạng: cộng thẳng đã nhanh
    const rTuyetDoi = r.tu < 0n ? -r.tu : r.tu;
    if (!(rTuyetDoi === 1n && r.mau === 1n) && Number(n) * Math.max(soBit(rTuyetDoi), soBit(r.mau)) > GIOI_HAN_BIT) return null;
    const ra = muQ(r, a);
    const P = [];                                       // P(t) = f(a+t) / r^(a+t)
    let rt = Q1;
    for (let t = 0; t <= 40; t++) {
      P.push(chiaQ(ham([{ tu: a + BigInt(t), mau: 1n }]), nhanQ(ra, rt)));
      rt = nhanQ(rt, r);
    }
    // Dò bậc D: sai phân bậc D+1 triệt tiêu tại mọi điểm còn lại (cần ít nhất 6 điểm kiểm)
    let D = -1, sp = P.slice();
    for (let d = 0; d <= 30; d++) {
      if (sp.every(function(v){ return v.tu === 0n; })) { D = d - 1; break; }
      if (sp.length < 8) return null;
      const m = [];
      for (let i = 0; i + 1 < sp.length; i++) m.push(truQ(sp[i + 1], sp[i]));
      sp = m;
    }
    if (D < 0) return D === -1 && P.every(function(v){ return v.tu === 0n; }) ? Q0 : null;
    // Hệ số P theo t (nội suy Newton rồi khai triển)
    const nw = [P[0]]; let bang = P.slice(0, D + 1);
    for (let d = 1; d <= D; d++) { const m = []; for (let i = 0; i + 1 < bang.length; i++) m.push(truQ(bang[i + 1], bang[i])); bang = m; nw.push(bang[0]); }
    let hs = [Q0];                                      // Σ nw[d]·C(t, d)
    let co = [Q1];                                      // C(t, d) dạng đa thức
    for (let d = 0; d <= D; d++) {
      for (let i = 0; i < co.length; i++) { while (hs.length <= i) hs.push(Q0); hs[i] = congQ(hs[i], nhanQ(nw[d], co[i])); }
      const moi = [];                                   // co·(t − d)/(d + 1)
      for (let i = 0; i <= co.length; i++) {
        let v = Q0;
        if (i > 0) v = congQ(v, co[i - 1]);
        if (i < co.length) v = truQ(v, nhanQ({ tu: BigInt(d), mau: 1n }, co[i]));
        moi.push(chiaQ(v, { tu: BigInt(d + 1), mau: 1n }));
      }
      co = moi;
    }
    // Giải q_j (r − 1) + r Σ_{i>j} q_i C(i, j) = p_j từ bậc cao xuống
    const q = new Array(D + 1).fill(Q0), r1 = truQ(r, Q1);
    const C = function(i, j){ let v = 1n; for (let l = 0; l < j; l++) v = v * BigInt(i - l) / BigInt(l + 1); return { tu: v, mau: 1n }; };
    for (let j = D; j >= 0; j--) {
      let v = hs[j] || Q0;
      for (let i = j + 1; i <= D; i++) v = truQ(v, nhanQ(r, nhanQ(q[i], C(i, j))));
      q[j] = chiaQ(v, r1);
    }
    // Kiểm: Σ_{t=0}^{m} r^t P(t) đúng với tổng cộng thẳng tại m = 0..40
    let cong = Q0; rt = Q1;
    for (let m = 0; m <= 40; m++) {
      cong = congQ(cong, nhanQ(rt, P[m])); rt = nhanQ(rt, r);
      const ct = truQ(nhanQ(rt, pGiaTri(q, { tu: BigInt(m + 1), mau: 1n })), pGiaTri(q, Q0));
      if (ssQ(ct, cong) !== 0) return null;
    }
    const kq = truQ(nhanQ(muQ(r, n + 1n), pGiaTri(q, { tu: n + 1n, mau: 1n })), pGiaTri(q, Q0));
    return kiemCo(nhanQ(ra, kq));
  }

  // tongQ(f, tenBien, a, b, hanMs) → chuỗi "p/q" | null
  function tongQ(f, tenBien, a, b, hanMs){
    return voiHan(hanMs, function(){
      const bien = String(tenBien);
      try { a = thanhBigInt(a); b = thanhBigInt(b); } catch (e) { return null; }
      const bt = docBieuThuc(f);
      if (!bt) return null;
      const ham = bienDich(bt.goc, [bien], bt.hang);    // ném nếu không hữu tỉ
      if (a > b) return '0';
      try {
        const r = tongPhanThuc(bt, bien, a, b, ham);
        return r === null ? null : chuoiQ(kiemCo(r));
      } catch (e) { if (e !== LOI_CHUYEN) throw e; }
      try {
        const r = tongHinhHoc(bt, bien, a, b, ham);
        if (r !== null) return chuoiQ(r);
      } catch (e) { if (e !== LOI_CHUYEN && e !== LOI_QUA_LON && e !== LOI_KHONG_HUU_TI) throw e; }
      // Cộng trực tiếp bằng phân số
      const N = b - a + 1n;
      if (N > 5000000n) return null;
      const n = Number(N);
      let tong = Q0, moc = 64, mocTruoc = 0, bitMocTruoc = -1;
      const env = [Q0];
      for (let i = 0; i < n; i++) {
        env[0] = { tu: a + BigInt(i), mau: 1n };
        tong = congQ(tong, ham(env));
        if ((i & 31) === 31) kiemHan();
        if (i + 1 === moc && i + 1 < n) {
          // Mẫu số đang phình: ước lượng cỡ cuối cùng, quá giới hạn thì dừng sớm.
          const bit = soBit(tong.mau) + soBit(tong.tu);
          if (bit > GIOI_HAN_BIT) return null;
          if (bitMocTruoc >= 0) {
            const tocDo = (bit - bitMocTruoc) / (moc - mocTruoc);   // bit tăng thêm mỗi số hạng
            if (bit + tocDo * (n - i - 1) > 3 * GIOI_HAN_BIT) return null;
          }
          bitMocTruoc = bit; mocTruoc = moc;
          moc = Math.min(moc * 2, moc + 2048);
        }
      }
      return chuoiQ(kiemCo(tong));
    });
  }

  // =====================================================================
  // 6. Số nguyên tố và phân tích thừa số
  // =====================================================================
  let SANG = null;                                      // Uint8Array: 1 = hợp số
  let SANG_TOI = 0;
  function sangToi(N){
    if (SANG && SANG_TOI >= N) return SANG;
    N = Math.max(N, 100000);
    const s = new Uint8Array(N + 1);
    s[0] = 1; s[1] = 1;
    for (let i = 2; i * i <= N; i++) if (!s[i]) for (let j = i * i; j <= N; j += i) s[j] = 1;
    SANG = s; SANG_TOI = N;
    return s;
  }
  let NT_NHO = null;                                    // các số nguyên tố < 100000
  function nguyenToNho(){
    if (NT_NHO) return NT_NHO;
    const s = sangToi(100000), ds = [];
    for (let i = 2; i < 100000; i++) if (!s[i]) ds.push(i);
    NT_NHO = ds;
    return ds;
  }

  function luyThuaModTho(a, e, m){                      // a^e mod m, e ≥ 0, m > 0
    let r = 1n % m;
    a %= m; if (a < 0n) a += m;
    while (e > 0n) {
      if (e & 1n) r = r * a % m;
      e >>= 1n;
      if (e > 0n) a = a * a % m;
    }
    return r;
  }
  // Euclid mở rộng: trả {g, x} với a·x ≡ g (mod n), 0 ≤ x < n
  function nghichDaoMod(a, n){
    a %= n; if (a < 0n) a += n;
    let r0 = n, r1 = a, s0 = 0n, s1 = 1n;
    while (r1 !== 0n) {
      const q = r0 / r1;
      let t = r0 - q * r1; r0 = r1; r1 = t;
      t = s0 - q * s1; s0 = s1; s1 = t;
    }
    if (s0 < 0n) s0 += n;
    return { g: r0, x: s0 };
  }
  // Kiểm tra Miller–Rabin mạnh với cơ sở a (n lẻ > 2, n − 1 = d·2^s)
  function mrMotCoSo(n, a, d, s){
    a %= n;
    if (a === 0n) return true;
    let x = luyThuaModTho(a, d, n);
    if (x === 1n || x === n - 1n) return true;
    for (let i = 1; i < s; i++) {
      x = x * x % n;
      if (x === n - 1n) return true;
      if (x === 1n) return false;
    }
    return false;
  }
  function jacobi(a, n){                                // n lẻ dương
    a %= n; if (a < 0n) a += n;
    let kq = 1;
    while (a !== 0n) {
      while ((a & 1n) === 0n) {
        a >>= 1n;
        const r = Number(n & 7n);
        if (r === 3 || r === 5) kq = -kq;
      }
      const t = a; a = n; n = t;
      if ((a & 3n) === 3n && (n & 3n) === 3n) kq = -kq;
      a %= n;
    }
    return n === 1n ? kq : 0;
  }
  // Kiểm tra Lucas mạnh với tham số Selfridge (n lẻ, không chính phương, không có ước nhỏ)
  function lucasManh(n){
    let D = 5n;
    for (;;) {
      const j = jacobi(D, n);
      if (j === -1) break;
      if (j === 0) { const g = ucln2(D, n); if (g !== n) return false; }
      D = D > 0n ? -(D + 2n) : -(D - 2n);
    }
    const Qs = (1n - D) / 4n;
    let d = n + 1n, s = 0;
    while ((d & 1n) === 0n) { d >>= 1n; s++; }
    const nua = function(x){ return (x & 1n) ? (x + n) >> 1n : x >> 1n; };
    const bits = d.toString(2);
    let U = 1n, V = 1n, Qk = ((Qs % n) + n) % n;
    for (let i = 1; i < bits.length; i++) {
      U = U * V % n;
      V = ((V * V - 2n * Qk) % n + n) % n;
      Qk = Qk * Qk % n;
      if (bits[i] === '1') {
        const U2 = nua(((U + V) % n + n) % n);
        const V2 = nua(((D * U + V) % n + n) % n);
        U = U2; V = V2;
        Qk = ((Qk * Qs) % n + n) % n;
      }
    }
    if (U === 0n || V === 0n) return true;
    for (let r = 1; r < s; r++) {
      V = ((V * V - 2n * Qk) % n + n) % n;
      Qk = Qk * Qk % n;
      if (V === 0n) return true;
    }
    return false;
  }
  const CO_SO_MR = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n];
  const NGUONG_MR_TAT_DINH = 3317044064679887385961981n;   // 13 cơ sở đầu là tất định dưới ngưỡng này
  function laNguyenToTho(n){
    if (n < 2n) return false;
    if (n < 100000n) return !sangToi(100000)[Number(n)];
    const nt = nguyenToNho();
    for (let i = 0; i < 60; i++) if (n % BigInt(nt[i]) === 0n) return false;
    let d = n - 1n, s = 0;
    while ((d & 1n) === 0n) { d >>= 1n; s++; }
    for (let i = 0; i < CO_SO_MR.length; i++) if (!mrMotCoSo(n, CO_SO_MR[i], d, s)) return false;
    if (n < NGUONG_MR_TAT_DINH) return true;
    // Số lớn: thêm Baillie–PSW (Lucas mạnh) — chưa ai tìm ra phản ví dụ.
    if (canChinhPhuong(n) !== null) return false;
    return lucasManh(n);
  }

  // Pollard rho (biến thể Brent). Trả ước thật sự hoặc null.
  function rhoBrent(n, c, lapToiDa){
    let y = 2n, r = 1, q = 1n, g = 1n, x = y, ys = y, tong = 0;
    const m = 128;
    do {
      x = y;
      for (let i = 0; i < r; i++) y = (y * y + c) % n;
      let k = 0;
      do {
        ys = y;
        const lap = Math.min(m, r - k);
        for (let i = 0; i < lap; i++) {
          y = (y * y + c) % n;
          q = q * (x - y) % n;
        }
        g = ucln2(q, n);
        k += m; tong += lap;
      } while (k < r && g === 1n);
      r *= 2;
      if (g === 1n && tong > lapToiDa) return null;
      kiemHan();
    } while (g === 1n);
    if (g === n) {
      do { ys = (ys * ys + c) % n; g = ucln2(x - ys, n); } while (g === 1n);
    }
    return g === n ? null : g;
  }

  // Dữ liệu dùng chung cho một mức ECM (B1, B2): chuỗi bit của số nhân, bảng cặp giai đoạn 2.
  const NHO_MUC = new Map();
  function mucEcm(B1, B2){
    const khoa = B1 + ':' + B2;
    let m = NHO_MUC.get(khoa);
    if (m) return m;
    const s = sangToi(B2 + 2400);
    // k = Π p^⌊log_p B1⌋
    let k = 1n, tam = 1n, dem = 0;
    for (let p = 2; p <= B1; p++) {
      if (s[p]) continue;
      let pk = p;
      while (pk * p <= B1) pk *= p;
      tam *= BigInt(pk);
      if (++dem === 64) { k *= tam; tam = 1n; dem = 0; }
    }
    k *= tam;
    const D = B2 >= 300000 ? 2310 : 210;
    const chiSoJ = new Int32Array(D / 2 + 1).fill(-1);
    const js = [];
    const uc = function(a, b){ while (b) { const t = a % b; a = b; b = t; } return a; };
    for (let j = 1; j < D / 2; j += 2) if (uc(j, D) === 1) { chiSoJ[j] = js.length; js.push(j); }
    const mMin = Math.max(1, Math.floor(B1 / D)), mMax = Math.ceil((B2 + D / 2) / D);
    const soJ = js.length;
    const co = new Uint8Array((mMax + 1) * soJ);
    let soCap = 0;
    for (let p = B1 + 1; p <= B2; p++) {
      if (s[p]) continue;
      const mm = Math.round(p / D), j = Math.abs(p - mm * D);
      const id = chiSoJ[j];
      if (id < 0 || mm < mMin || mm > mMax) continue;
      if (!co[mm * soJ + id]) { co[mm * soJ + id] = 1; soCap++; }
    }
    const cap = new Int32Array(soCap * 2);
    let vt = 0;
    for (let mm = mMin; mm <= mMax; mm++) for (let id = 0; id < soJ; id++) if (co[mm * soJ + id]) { cap[vt++] = mm; cap[vt++] = id; }
    m = { B1: B1, B2: B2, bitK: k.toString(2), k: k, D: D, js: js, mMin: mMin, mMax: mMax, cap: cap };
    NHO_MUC.set(khoa, m);
    return m;
  }

  // Một đường cong ECM dạng Montgomery (tham số Suyama, bậc nhóm chia hết cho 12).
  // Trả ước thật sự của n hoặc null.
  function ecmMotDuong(n, sigma, muc){
    const s = BigInt(sigma);
    const u = (s * s - 5n) % n, v = (4n * s) % n;
    const u3 = u * u % n * u % n, v3 = v * v % n * v % n;
    const m16 = 16n * u3 % n * v % n;
    const nd = nghichDaoMod(m16 * v3 % n, n);
    if (nd.g !== 1n) return (nd.g > 1n && nd.g < n) ? nd.g : null;
    const vu = v - u;
    const a24 = vu * vu % n * vu % n * ((3n * u + v) % n) % n * (nd.x * v3 % n) % n;
    const x0 = u3 * (nd.x * m16 % n) % n;

    // ----- Giai đoạn 1: thang Montgomery với điểm gốc (x0 : 1), 10 phép nhân mod mỗi bit -----
    const bit = muc.bitK;
    let X0 = x0, Z0 = 1n, X1, Z1, t1, t2, c, d2, uu, vv;
    t1 = (X0 + Z0); t1 = t1 * t1 % n; t2 = (X0 - Z0); t2 = t2 * t2 % n; c = t1 - t2;
    X1 = t1 * t2 % n; Z1 = c * (t2 + a24 * c % n) % n;
    for (let i = 1; i < bit.length; i++) {
      // cộng vi sai: R0 + R1 (hiệu là điểm gốc)
      uu = (X0 - Z0) * (X1 + Z1) % n; vv = (X0 + Z0) * (X1 - Z1) % n;
      t1 = uu + vv; t2 = uu - vv;
      const Xa = t1 * t1 % n, Za = x0 * (t2 * t2 % n) % n;
      if (bit.charCodeAt(i) === 49) {
        t1 = (X1 + Z1); t1 = t1 * t1 % n; d2 = (X1 - Z1); d2 = d2 * d2 % n; c = t1 - d2;
        X1 = t1 * d2 % n; Z1 = c * (d2 + a24 * c % n) % n;
        X0 = Xa; Z0 = Za;
      } else {
        t1 = (X0 + Z0); t1 = t1 * t1 % n; d2 = (X0 - Z0); d2 = d2 * d2 % n; c = t1 - d2;
        X0 = t1 * d2 % n; Z0 = c * (d2 + a24 * c % n) % n;
        X1 = Xa; Z1 = Za;
      }
      if ((i & 2047) === 0) kiemHan();
    }
    let g = ucln2(Z0, n);
    if (g > 1n) return g < n ? g : null;

    // ----- Giai đoạn 2: bước nhỏ – bước lớn, tọa độ x chuẩn hóa bằng nghịch đảo gộp -----
    let rX = 0n, rZ = 0n;
    const gapDoi = function(X, Z){
      const a = (X + Z) * (X + Z) % n, b = (X - Z) * (X - Z) % n, cc = a - b;
      rX = a * b % n; rZ = cc * (b + a24 * cc % n) % n;
    };
    const congVs = function(Xp, Zp, Xq, Zq, Xd, Zd){
      const a = (Xp - Zp) * (Xq + Zq) % n, b = (Xp + Zp) * (Xq - Zq) % n;
      const sm = a + b, df = a - b;
      rX = Zd * (sm * sm % n) % n; rZ = Xd * (df * df % n) % n;
    };
    const D = muc.D, js = muc.js;
    const QX = X0, QZ = Z0;
    // bước nhỏ: [j]Q với j lẻ < D/2
    const soLe = D / 4 + 1 | 0;
    const bX = new Array(soLe), bZ = new Array(soLe);
    bX[0] = QX; bZ[0] = QZ;
    gapDoi(QX, QZ); const X2 = rX, Z2 = rZ;
    congVs(QX, QZ, X2, Z2, QX, QZ); bX[1] = rX; bZ[1] = rZ;
    const jLonNhat = js[js.length - 1];
    for (let i = 2; 2 * i + 1 <= jLonNhat; i++) { congVs(bX[i - 1], bZ[i - 1], X2, Z2, bX[i - 2], bZ[i - 2]); bX[i] = rX; bZ[i] = rZ; }
    // [D]Q bằng thang Montgomery tổng quát
    let Ax = QX, Az = QZ, Bx = X2, Bz = Z2;
    const bitD = D.toString(2);
    for (let i = 1; i < bitD.length; i++) {
      congVs(Ax, Az, Bx, Bz, QX, QZ); const sx = rX, sz = rZ;
      if (bitD[i] === '1') { gapDoi(Bx, Bz); Bx = rX; Bz = rZ; Ax = sx; Az = sz; }
      else { gapDoi(Ax, Az); Ax = rX; Az = rZ; Bx = sx; Bz = sz; }
    }
    // bước lớn: [m·D]Q, m = 1..mMax
    const mMax = muc.mMax, mMin = muc.mMin;
    const gX = new Array(mMax + 1), gZ = new Array(mMax + 1);
    gX[1] = Ax; gZ[1] = Az;
    gapDoi(Ax, Az); gX[2] = rX; gZ[2] = rZ;
    for (let m = 3; m <= mMax; m++) { congVs(gX[m - 1], gZ[m - 1], Ax, Az, gX[m - 2], gZ[m - 2]); gX[m] = rX; gZ[m] = rZ; }
    kiemHan();
    // nghịch đảo gộp mọi Z cần dùng
    const soJ = js.length, tongSo = soJ + (mMax - mMin + 1);
    const zs = new Array(tongSo), xs = new Array(tongSo), tien = new Array(tongSo);
    for (let i = 0; i < soJ; i++) { const id = (js[i] - 1) >> 1; zs[i] = bZ[id]; xs[i] = bX[id]; }
    for (let m = mMin; m <= mMax; m++) { zs[soJ + m - mMin] = gZ[m]; xs[soJ + m - mMin] = gX[m]; }
    let tich = 1n;
    for (let i = 0; i < tongSo; i++) { tich = tich * zs[i] % n; tien[i] = tich; }
    const nd2 = nghichDaoMod(tich, n);
    if (nd2.g !== 1n) {
      if (nd2.g < n) return nd2.g;
      for (let i = 0; i < tongSo; i++) { g = ucln2(zs[i], n); if (g > 1n && g < n) return g; }
      return null;
    }
    let nghich = nd2.x;
    for (let i = tongSo - 1; i >= 0; i--) {
      const zi = i > 0 ? nghich * tien[i - 1] % n : nghich;
      nghich = nghich * zs[i] % n;
      xs[i] = xs[i] * zi % n;                           // x chuẩn hóa
    }
    // tích Π (x[mD] − x[j]) trên các cặp mà mD ± j nguyên tố trong (B1, B2]
    const cap = muc.cap;
    let acc = 1n;
    const lech = soJ - mMin;
    for (let i = 0; i < cap.length; i += 2) {
      acc = acc * (xs[lech + cap[i]] - xs[cap[i + 1]]) % n;
      if ((i & 16383) === 16382) {
        g = ucln2(acc, n);
        if (g > 1n) return g < n ? g : null;
        kiemHan();
      }
    }
    g = ucln2(acc, n);
    return (g > 1n && g < n) ? g : null;
  }

  let K_P_TRU_1 = null;
  // Phương pháp p − 1 (hai giai đoạn). Trả ước thật sự hoặc null.
  function pTru1(n){
    const B1 = 50000, B2 = 1000000;
    const s = sangToi(B2);
    if (K_P_TRU_1 === null) {                           // k = Π p^⌊log_p B1⌋, tính một lần
      let k = 1n;
      for (let p = 2; p <= B1; p++) {
        if (s[p]) continue;
        let pk = p;
        while (pk * p <= B1) pk *= p;
        k *= BigInt(pk);
      }
      K_P_TRU_1 = k;
    }
    let a = luyThuaModTho(3n, K_P_TRU_1, n);
    let g = ucln2(a - 1n, n);
    if (g > 1n) return g < n ? g : null;
    kiemHan();
    const a2 = a * a % n;
    const bang = [1n];                                  // bang[i] = a^(2i)
    for (let i = 1; i <= 100; i++) bang.push(bang[i - 1] * a2 % n);
    let truoc = B1 + 1; while (s[truoc]) truoc++;
    let t = luyThuaModTho(a, BigInt(truoc), n), acc = (t - 1n);
    let dem = 0;
    for (let p = truoc + 2; p <= B2; p += 2) {
      if (s[p]) continue;
      const kc = (p - truoc) >> 1;
      t = kc < bang.length ? t * bang[kc] % n : t * luyThuaModTho(a2, BigInt(kc), n) % n;
      acc = acc * (t - 1n) % n;
      truoc = p;
      if ((++dem & 8191) === 0) {
        g = ucln2(acc, n);
        if (g > 1n) return g < n ? g : null;
        kiemHan();
      }
    }
    g = ucln2(acc, n);
    return (g > 1n && g < n) ? g : null;
  }

  const CAC_MUC_ECM = [
    [400, 40000, 10], [2000, 200000, 25], [5000, 750000, 40], [11000, 1650000, 70],
    [25000, 3750000, 120], [50000, 7500000, 220], [150000, 20000000, 600]
  ];
  const NGUONG_RHO = 1n << 70n;
  // Tìm một ước thật sự của hợp số lẻ n (không có ước nguyên tố < 100000). Ném LOI_QUA_HAN nếu hết giờ.
  // MPQS (sàng bậc hai nhiều đa thức) cho số nguyên n hợp số không là lũy thừa, khoảng 35–70 chữ số.
  // Trả một ước thật sự của n (BigInt) hoặc null khi quá hạn. Thuần JS, BigInt cho số lớn, Number cho phần sàng.
  function mpqs(n, hetGio) { // Thêm 13/12/2026 (đợt 1, H6): số 40–58 chữ số trong vài giây (ECM cần hàng chục giây đến vài phút)
    const nd = n.toString().length;
    // tham số theo số chữ số (theo bảng thường dùng của SIQS/MPQS)
    const BANG = [[30, 200, 20000], [36, 400, 30000], [40, 600, 40000], [44, 900, 50000], [48, 1300, 60000], [52, 1800, 70000],
      [56, 2400, 80000], [60, 3200, 90000], [64, 4200, 100000], [70, 6000, 120000]];
    let F = 200, M = 20000;
    for (const r of BANG) if (nd >= r[0]) { F = r[1]; M = r[2]; }
    const mulMod = (a, b, m) => m < 67108864 ? (a * b) % m : Number((BigInt(a) * BigInt(b)) % BigInt(m));
    const powMod = (b, e, m) => { let r = 1, x = b % m; while (e > 0) { if (e & 1) r = mulMod(r, x, m); x = mulMod(x, x, m); e = Math.floor(e / 2); } return r; };
    const inv = (a, m) => { let r0 = ((a % m) + m) % m, r1 = m, s0 = 1, s1 = 0; while (r1) { const q = Math.floor(r0 / r1); let t = r0 - q * r1; r0 = r1; r1 = t; t = s0 - q * s1; s0 = s1; s1 = t; } return ((s0 % m) + m) % m; }; // 14/12/2026 (vòng 5): bỏ gán phân rã, nhanh gấp nhiều lần
    const sqrtMod = (a, p) => { // Tonelli–Shanks, p lẻ nguyên tố, a là thặng dư
      a %= p; if (p % 4 === 3) return powMod(a, (p + 1) / 4, p);
      let q = p - 1, s = 0; while (q % 2 === 0) { q /= 2; s++; }
      let z = 2; while (powMod(z, (p - 1) / 2, p) !== p - 1) z++;
      let m = s, c = powMod(z, q, p), t = powMod(a, q, p), r = powMod(a, (q + 1) / 2, p);
      while (t !== 1) { let i = 0, tt = t; while (tt !== 1) { tt = mulMod(tt, tt, p); i++; } let b = c; for (let j = 0; j < m - i - 1; j++) b = mulMod(b, b, p); m = i; c = mulMod(b, b, p); t = mulMod(t, c, p); r = mulMod(r, b, p); }
      return r;
    };
    const isqrt = (x) => { if (x < 2n) return x; let y = 1n << BigInt((x.toString(2).length + 1) >> 1); for (;;) { const z = (y + x / y) >> 1n; if (z >= y) return y; y = z; } };
    // nhân tử Knuth–Schroeppel nhỏ: chọn k làm kn có nhiều thặng dư bậc hai nhỏ
    const nhoP = []; for (let p = 3; nhoP.length < 60; p += 2) { let ok = true; for (let d = 3; d * d <= p; d += 2) if (p % d === 0) { ok = false; break; } if (ok) nhoP.push(p); }
    let K = 1, tot = -1e9;
    for (const k of [1, 3, 5, 7, 11, 13, 15, 17, 19, 21, 23, 29, 31, 33, 35, 37, 39, 41, 43]) {
      const kn = n * BigInt(k); let f = -0.5 * Math.log(k);
      const m8 = Number(kn % 8n); f += m8 === 1 ? 2 * Math.log(2) : m8 === 5 ? Math.log(2) : 0.5 * Math.log(2);
      for (const p of nhoP) { if (k % p === 0) { f += Math.log(p) / p; continue; } if (powMod(Number(kn % BigInt(p)), (p - 1) / 2, p) === 1) f += 2 * Math.log(p) / (p - 1); }
      if (f > tot) { tot = f; K = k; }
    }
    const N = n * BigInt(K);
    // cơ sở phân tích: -1, 2, các p lẻ có (N/p) = 1
    const fb = [2], tr = [Number(N % 2n)], lg = [1];
    for (let p = 3; fb.length < F; p += 2) {
      let ok = true; for (let d = 3; d * d <= p; d += 2) if (p % d === 0) { ok = false; break; } if (!ok) continue;
      const r = Number(N % BigInt(p)); if (r === 0) { if (n % BigInt(p) === 0n) return BigInt(p); continue; }
      if (powMod(r, (p - 1) / 2, p) !== 1) continue;
      fb.push(p); tr.push(sqrtMod(r, p)); lg.push(Math.round(Math.log2(p)));
    }
    const NF = fb.length, maxP = fb[NF - 1], LP = maxP * 64; // giới hạn số nguyên tố lớn
    const sieve = new Uint8Array(2 * M);
    const nguong = Math.round(Math.log2(M * Math.sqrt(Number(N) / 2)) - Math.log2(LP) * 1.0) - 8; // 14/12/2026: hạ ngưỡng thêm 6 (đo 54–56 chữ số nhanh hơn ~25%)
    const rel = []; // {X: BigInt (ax+b), v: Uint32Array số mũ mod 2..., e: Int32Array đầy đủ? -> lưu danh sách thừa số}
    const partial = new Map();
    const pmB = (b, e, m) => { let r = 1n; b %= m; if (b < 0n) b += m; while (e) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
    const want = NF + 40;
    // 14/12/2026 (vòng 5, V5-48): chuyển sang SIQS. a = tích s số nguyên tố trong cơ sở, mỗi a cho 2^(s−1) đa thức;
    // a⁻¹ mod p tính một lần cho mỗi a, gốc sàng của đa thức kế tiếp chỉ cần cộng (mã Gray), không nghịch đảo lại.
    const target = isqrt(2n * N) / BigInt(M);
    const lnT = Math.log(Number(target));
    const s = Math.max(2, Math.ceil(lnT / Math.log(fb[Math.floor(NF * 0.6)])));
    const g = Math.exp(lnT / s);
    const ung = []; for (let i = 1; i < NF; i++) if (fb[i] >= 5 && fb[i] > g * 0.5 && fb[i] < g * 2) ung.push(i);
    if (ung.length < s + 3) return null;
    let hat = 2463534242; const ngau = () => { hat ^= hat << 13; hat ^= hat >>> 17; hat ^= hat << 5; return (hat >>> 0) / 4294967296; };
    const daDung = new Set(), laA = new Uint8Array(NF);
    const Bainv = []; for (let l = 0; l < s; l++) Bainv.push(new Int32Array(NF));
    const R1 = new Int32Array(NF), R2 = new Int32Array(NF);
    let thu = 0;
    while (rel.length < want) {
      if (Date.now() > hetGio) return null;
      let idx, a;
      for (;;) { // chọn s − 1 số ngẫu nhiên quanh g, số cuối để a gần target nhất
        idx = []; a = 1n; const co = new Set();
        while (idx.length < s - 1) { const i = ung[Math.floor(ngau() * ung.length)]; if (!co.has(i)) { co.add(i); idx.push(i); a *= BigInt(fb[i]); } }
        const can = Number(target / a); let tot = -1, kc = Infinity;
        for (let i = 1; i < NF; i++) { if (co.has(i) || fb[i] < 5) continue; const d = Math.abs(fb[i] - can); if (d < kc) { kc = d; tot = i; } }
        idx.push(tot); a *= BigInt(fb[tot]);
        const khoa = idx.slice().sort((u, v) => u - v).join(',');
        if (!daDung.has(khoa)) { daDung.add(khoa); break; }
        if (++thu > 2000) return null;
      }
      const B = [];
      for (const i of idx) { const ql = BigInt(fb[i]), aq = a / ql; const gm = BigInt(tr[i]) * pmB(aq % ql, ql - 2n, ql) % ql; B.push(aq * gm); }
      let b = 0n; for (const x of B) b += x;
      laA.fill(0); for (const i of idx) laA[i] = 1;
      for (let i = 1; i < NF; i++) {
        const p = fb[i]; if (p < 5 || laA[i]) { R1[i] = -1; continue; }
        const pb = BigInt(p), ai = inv(Number(a % pb), p);
        for (let l = 0; l < s; l++) Bainv[l][i] = mulMod((2 * Number(B[l] % pb)) % p, ai, p);
        const bp = Number(b % pb), r = tr[i];
        R1[i] = mulMod(((r - bp) % p + p) % p, ai, p); R2[i] = mulMod((((p - r) - bp) % p + p) % p, ai, p);
      }
      const dau = new Int8Array(s).fill(1), soDT = 1 << (s - 1);
      for (let k = 0; k < soDT && rel.length < want; k++) {
        if (k > 0) { // đổi dấu B_v: b ← b − 2σB_v, gốc dời σ·2B_v·a⁻¹ (mod p)
          let v = 0; while (!((k >> v) & 1)) v++;
          const sg = dau[v]; dau[v] = -sg; b -= sg > 0 ? 2n * B[v] : -2n * B[v];
          const Bv = Bainv[v];
          for (let i = 1; i < NF; i++) {
            if (R1[i] < 0) continue;
            const p = fb[i], d = sg > 0 ? Bv[i] : p - Bv[i];
            let x1 = R1[i] + d; if (x1 >= p) x1 -= p; let x2 = R2[i] + d; if (x2 >= p) x2 -= p;
            R1[i] = x1; R2[i] = x2;
          }
          if (Date.now() > hetGio) return null;
        }
        const c = (b * b - N) / a;
        sieve.fill(0);
        for (let i = 1; i < NF; i++) {
          if (R1[i] < 0) continue;
          const p = fb[i], l = lg[i];
          const s1 = (R1[i] + M) % p, s2 = (R2[i] + M) % p;
          for (let j = s1; j < 2 * M; j += p) sieve[j] += l;
          if (s2 !== s1) for (let j = s2; j < 2 * M; j += p) sieve[j] += l;
        }
        for (let j = 0; j < 2 * M; j++) {
          if (sieve[j] < nguong) continue;
          const x = BigInt(j - M);
          let Qx = (a * x + 2n * b) * x + c; // (ax+b)^2 - N = a·Q(x)
          const X = a * x + b;
          const fac = idx.map(i => i + 1);
          if (Qx < 0n) { Qx = -Qx; fac.push(0); }
          if (Qx === 0n) continue;
          while ((Qx & 1n) === 0n) { Qx >>= 1n; fac.push(1); }
          const xm = j - M;
          for (let i = 1; i < NF; i++) {
            const p = fb[i];
            if (R1[i] >= 0) { const xr = ((xm % p) + p) % p; if (xr !== R1[i] && xr !== R2[i]) continue; }
            const pb = BigInt(p);
            if (Qx % pb !== 0n) continue;
            do { Qx /= pb; fac.push(i + 1); } while (Qx % pb === 0n);
            if (Qx === 1n) break;
          }
          if (Qx === 1n) rel.push({ X, fac, q: 1n });
          else if (Qx < BigInt(LP)) {
            const kk = Number(Qx), old = partial.get(kk);
            if (old) { rel.push({ X: X * old.X % n, fac: fac.concat(old.fac), q: 1n, L: Qx }); partial.delete(kk); }
            else partial.set(kk, { X, fac });
          }
        }
      }
    }
    // ma trận GF(2): mỗi quan hệ một hàng bit theo cột 0..NF
    const W = Math.ceil((NF + 1) / 32), R = rel.length, WI = Math.ceil(R / 32);
    const A = rel.map(r => { const v = new Uint32Array(W); for (const c of r.fac) v[c >> 5] ^= 1 << (c & 31); return v; });
    const H = rel.map((_, i) => { const h = new Uint32Array(WI); h[i >> 5] = 1 << (i & 31); return h; });
    let row = 0;
    for (let col = 0; col <= NF && row < R; col++) {
      let piv = -1; for (let i = row; i < R; i++) if ((A[i][col >> 5] >>> (col & 31)) & 1) { piv = i; break; }
      if (piv < 0) continue;
      [A[row], A[piv]] = [A[piv], A[row]]; [H[row], H[piv]] = [H[piv], H[row]];
      for (let i = 0; i < R; i++) if (i !== row && ((A[i][col >> 5] >>> (col & 31)) & 1)) { const ai = A[i], ar = A[row], hi = H[i], hr = H[row]; for (let w = 0; w < W; w++) ai[w] ^= ar[w]; for (let w = 0; w < WI; w++) hi[w] ^= hr[w]; }
      row++;
    }
    const gcd = (x, y) => { x = x < 0n ? -x : x; while (y) { [x, y] = [y, x % y]; } return x; };
    for (let i = row; i < R; i++) {
      if (Date.now() > hetGio) return null;
      const dung = []; for (let k = 0; k < R; k++) if ((H[i][k >> 5] >>> (k & 31)) & 1) dung.push(k);
      if (!dung.length) continue;
      const exp = new Int32Array(NF + 1); let X = 1n, Y = 1n;
      for (const k of dung) { const r = rel[k]; X = X * r.X % n; for (const c of r.fac) exp[c]++; Y = Y * r.q % n; if (r.q2) Y = Y * r.q2 % n; if (r.L) Y = Y * r.L % n; }
      let ok = true;
      for (let c = 0; c <= NF; c++) { if (exp[c] & 1) { ok = false; break; } if (c >= 1 && exp[c]) Y = Y * pmB(BigInt(fb[c - 1]), BigInt(exp[c] >> 1), n) % n; }
      if (!ok) continue;
      const g = gcd(((X - Y) % n + n) % n, n);
      if (g > 1n && g < n) return g;
    }
    return null;
  }

  function timUoc(n){
    // lũy thừa đúng?
    const bitN = soBit(n);
    for (let k = 2; k * 16 <= bitN; k++) {
      const r = k === 2 ? canNguyen(n) : canBacK(n, k);
      if (r ** BigInt(k) === n) return r;
    }
    if (n < NGUONG_RHO) {
      for (let c = 1n; ; c++) { const g = rhoBrent(n, c, Infinity); if (g) return g; }
    }
    let g = rhoBrent(n, 1n, 40000);
    if (g) return g;
    { // đợt 1b (H6 S08): Fermat ngắn bắt hai thừa số nguyên tố sát nhau (|p − q| nhỏ so với n^(1/4)), như SymPy factorint
      let a = canNguyen(n); if (a * a < n) a += 1n;
      for (let i = 0; i < 3000; i++, a += 1n) { const b2 = a * a - n, b = canNguyen(b2); if (b * b === b2) { const u = a - b; if (u > 1n && u < n) return u; break; } }
    }
    g = pTru1(n);
    if (g) return g;
    let hat = 20231 + Number(n % 1000003n);
    // Đợt 1 (13/12/2026): số từ 36 chữ số: ECM ngắn để bắt ước nhỏ, rồi sàng bậc hai (thời gian không phụ thuộc cỡ ước)
    const soCS = n.toString().length;
    if (soCS >= 36 && soCS <= 58) {             // 14/12/2026: SIQS nhanh gấp đôi, nới từ 54 lên 58 chữ số (58 chữ số ~9 giây); trên nữa để ECM bắt ước vừa (như S17)
      const ketThucEcm = Math.min(hanChung, Date.now() + 1500);
      const du0 = mucEcm(CAC_MUC_ECM[0][0], CAC_MUC_ECM[0][1]);
      while (Date.now() < ketThucEcm) { hat = (hat * 48271) % 2147483647; g = ecmMotDuong(n, 6 + hat, du0); if (g) return g; }
      kiemHan();
      g = mpqs(n, hanChung);
      if (g) return g;
      kiemHan();
    }
    for (let muc = 0; ; muc++) {
      const cau = CAC_MUC_ECM[Math.min(muc, CAC_MUC_ECM.length - 1)];
      const du = mucEcm(cau[0], cau[1]);
      for (let i = 0; i < cau[2]; i++) {
        hat = (hat * 48271) % 2147483647;
        g = ecmMotDuong(n, 6 + hat, du);
        if (g) return g;
        kiemHan();
      }
      if (muc === 2) {                                  // phòng khi các ước nhỏ luôn "rơi" cùng lúc
        g = rhoBrent(n, 3n, 300000);
        if (g) return g;
      }
    }
  }

  // Phân tích nội bộ với mốc hạn tuyệt đối; trả mảng [[p, mũ]…] tăng dần hoặc null nếu quá hạn.
  function phanTichNoiBo(n, moc, conLai){ // conLai: mảng nhận các hợp số chưa tách được khi quá hạn (phân tích một phần); không có thì quá hạn trả null
    const cu = hanChung;
    hanChung = Math.min(cu, moc);
    try {
      const tk = new Map();
      const them = function(p, e){ const k = p.toString(); tk.set(k, (tk.get(k) || 0) + e); };
      // chia thử
      const nt = nguyenToNho();
      if (n <= AN_TOAN) {
        let x = Number(n);
        for (let i = 0; i < nt.length; i++) {
          const p = nt[i];
          if (p * p > x) break;
          if (x % p === 0) { let e = 0; do { x /= p; e++; } while (x % p === 0); them(BigInt(p), e); }
        }
        n = BigInt(x);
      } else {
        for (let i = 0; i < nt.length; i++) {
          const p = BigInt(nt[i]);
          if (n % p === 0n) {
            let e = 0; do { n /= p; e++; } while (n % p === 0n); them(p, e);
            if (n < p * p) break;
          }
        }
      }
      // phần còn lại: tách dần
      const cho = n > 1n ? [n] : [];
      while (cho.length) {
        const m = cho.pop();
        if (m < 10000000000n || laNguyenToTho(m)) { them(m, 1); continue; }
        let d;
        try { d = timUoc(m); } catch (e) { if (e === LOI_QUA_HAN && conLai) { conLai.push(m); continue; } throw e; }
        cho.push(d, m / d);
      }
      const kq = Array.from(tk.entries()).map(function(c){ return [BigInt(c[0]), c[1]]; });
      kq.sort(function(a, b){ return a[0] < b[0] ? -1 : (a[0] > b[0] ? 1 : 0); });
      return kq;
    } catch (e) {
      if (e === LOI_QUA_HAN) return null;
      throw e;
    } finally { hanChung = cu; }
  }

  // phanTich(n, hanMs) → [[p (BigInt), mũ (Number)], …] tăng dần; [] cho n = 1; null nếu n < 1 hoặc quá hạn.
  function phanTich(n, hanMs){
    let N;
    try { N = thanhBigInt(n); } catch (e) { return null; }
    if (N < 1n) return null;
    const ms = (typeof hanMs === 'number' && hanMs > 0) ? hanMs : HAN_MAC_DINH;
    const kq = phanTichNoiBo(N, Date.now() + ms);
    if (!kq) return null;
    // Tự kiểm: tích đúng bằng n, mọi thừa số là nguyên tố
    let tich = 1n;
    for (let i = 0; i < kq.length; i++) {
      if (!laNguyenToTho(kq[i][0])) return null;
      tich *= kq[i][0] ** BigInt(kq[i][1]);
    }
    return tich === N ? kq : null;
  }
  // phanTichMotPhan(n, hanMs) → { F: [[p, mũ], …] (nguyên tố đã tách), conLai: [hợp số chưa tách được] }; tự kiểm tích
  function phanTichMotPhan(n, hanMs){
    let N; try { N = thanhBigInt(n); } catch (e) { return null; } if (N < 1n) return null;
    const conLai = [], kq = phanTichNoiBo(N, Date.now() + ((typeof hanMs === 'number' && hanMs > 0) ? hanMs : HAN_MAC_DINH), conLai); if (!kq) return null;
    let tich = 1n; for (let i = 0; i < kq.length; i++) { if (!laNguyenToTho(kq[i][0])) return null; tich *= kq[i][0] ** BigInt(kq[i][1]); }
    for (let i = 0; i < conLai.length; i++) { if (laNguyenToTho(conLai[i])) return null; tich *= conLai[i]; }
    return tich === N ? { F: kq, conLai: conLai.sort(function(a, b){ return a < b ? -1 : 1; }) } : null;
  }
  function laNguyenTo(n){
    let N;
    try { N = thanhBigInt(n); } catch (e) { return false; }
    return laNguyenToTho(N);
  }
  function quaThuaSo(n, hanMs, fn){
    let N;
    try { N = thanhBigInt(n); } catch (e) { return null; }
    if (N < 0n) N = -N;
    const pt = phanTich(N, hanMs);
    if (!pt) return null;
    let r = 1n;
    for (let i = 0; i < pt.length; i++) r *= fn(pt[i][0], BigInt(pt[i][1]));
    return r;
  }
  // Số ước dương, tổng ước dương, hàm phi Euler của |n| (n ≠ 0). Trả BigInt hoặc null.
  function soUoc(n, hanMs){ return quaThuaSo(n, hanMs, function(p, e){ return e + 1n; }); }
  function tongUoc(n, hanMs){ return quaThuaSo(n, hanMs, function(p, e){ return (p ** (e + 1n) - 1n) / (p - 1n); }); }
  function phi(n, hanMs){ return quaThuaSo(n, hanMs, function(p, e){ return p ** (e - 1n) * (p - 1n); }); }
  function gomDoiSo(ds){
    const kq = [];
    for (let i = 0; i < ds.length; i++) {
      if (Array.isArray(ds[i])) for (let j = 0; j < ds[i].length; j++) kq.push(thanhBigInt(ds[i][j]));
      else kq.push(thanhBigInt(ds[i]));
    }
    return kq;
  }
  function ucln(){
    const a = gomDoiSo(arguments);
    let g = 0n;
    for (let i = 0; i < a.length; i++) g = ucln2(g, a[i]);
    return g;
  }
  function bcnn(){
    const a = gomDoiSo(arguments);
    let l = 1n;
    for (let i = 0; i < a.length; i++) {
      const x = triTuyetDoi(a[i]);
      if (x === 0n) return 0n;
      l = l / ucln2(l, x) * x;
    }
    return l;
  }
  // a^b mod m (m > 0); b âm thì dùng nghịch đảo (null nếu không khả nghịch).
  function luyThuaMod(a, b, m){
    try { a = thanhBigInt(a); b = thanhBigInt(b); m = thanhBigInt(m); } catch (e) { return null; }
    if (m <= 0n) return null;
    if (b < 0n) {
      const nd = nghichDaoMod(a, m);
      if (nd.g !== 1n) return null;
      a = nd.x; b = -b;
    }
    return luyThuaModTho(a, b, m);
  }

  // =====================================================================
  // 7. Đại số tuyến tính đúng trên Q
  // =====================================================================
  function docMaTran(A){
    if (!Array.isArray(A) || !A.length) return null;
    const n = A.length, M = [];
    for (let i = 0; i < n; i++) {
      if (!Array.isArray(A[i]) || A[i].length !== A[0].length || !A[i].length) return null;
      try { M.push(A[i].map(tuQ)); } catch (e) { return null; }
    }
    return M;
  }
  // Khử Gauss trên [M | P]; trả {dinhThuc, M, P} (M thành đơn vị nếu không suy biến) hoặc dinhThuc = 0.
  function khuGauss(M, P){
    const n = M.length;
    let det = Q1;
    for (let c = 0; c < n; c++) {
      let h = -1;
      for (let r = c; r < n; r++) if (M[r][c].tu !== 0n) { h = r; break; }
      if (h < 0) return { dinhThuc: Q0 };
      if (h !== c) {
        let t = M[h]; M[h] = M[c]; M[c] = t;
        if (P) { t = P[h]; P[h] = P[c]; P[c] = t; }
        det = doiDau(det);
      }
      const tru = M[c][c];
      det = nhanQ(det, tru);
      const ng = nghichQ(tru);
      for (let j = c; j < n; j++) M[c][j] = nhanQ(M[c][j], ng);
      if (P) for (let j = 0; j < P[c].length; j++) P[c][j] = nhanQ(P[c][j], ng);
      for (let r = 0; r < n; r++) {
        if (r === c || M[r][c].tu === 0n) continue;
        if (!P && r < c) continue;                      // chỉ tính định thức: không cần khử ngược
        const f = M[r][c];
        for (let j = c; j < n; j++) M[r][j] = truQ(M[r][j], nhanQ(f, M[c][j]));
        if (P) for (let j = 0; j < P[r].length; j++) P[r][j] = truQ(P[r][j], nhanQ(f, P[c][j]));
      }
      kiemHan();
    }
    return { dinhThuc: det, P: P };
  }
  function dinhThuc(A, hanMs){
    return voiHan(hanMs, function(){
      const M = docMaTran(A);
      if (!M || M[0].length !== M.length) return null;
      return chuoiQ(khuGauss(M, null).dinhThuc);
    });
  }
  function nghichDao(A, hanMs){
    return voiHan(hanMs, function(){
      const M = docMaTran(A);
      if (!M || M[0].length !== M.length) return null;
      const n = M.length, P = [];
      for (let i = 0; i < n; i++) { const h = new Array(n).fill(Q0); h[i] = Q1; P.push(h); }
      const kq = khuGauss(M, P);
      if (kq.dinhThuc.tu === 0n) return null;
      return kq.P.map(function(h){ return h.map(chuoiQ); });
    });
  }
  function giaiHe(A, b, hanMs){
    return voiHan(hanMs, function(){
      const M = docMaTran(A);
      if (!M || M[0].length !== M.length || !Array.isArray(b) || b.length !== M.length) return null;
      let P;
      try { P = b.map(function(x){ return [tuQ(Array.isArray(x) ? x[0] : x)]; }); } catch (e) { return null; }
      const kq = khuGauss(M, P);
      if (kq.dinhThuc.tu === 0n) return null;
      return kq.P.map(function(h){ return chuoiQ(h[0]); });
    });
  }
  // Hệ số của det(λI − A) từ bậc cao xuống (Faddeev–LeVerrier), dạng chuỗi "p/q".
  function daThucDacTrung(A, hanMs){
    return voiHan(hanMs, function(){
      const M = docMaTran(A);
      if (!M || M[0].length !== M.length) return null;
      const n = M.length;
      const hs = [Q1];
      let X = [];
      for (let i = 0; i < n; i++) { const h = new Array(n).fill(Q0); h[i] = Q1; X.push(h); }
      for (let k = 1; k <= n; k++) {
        const AX = [];
        for (let i = 0; i < n; i++) {
          const h = new Array(n);
          for (let j = 0; j < n; j++) {
            let s = Q0;
            for (let l = 0; l < n; l++) s = congQ(s, nhanQ(M[i][l], X[l][j]));
            h[j] = s;
          }
          AX.push(h);
        }
        let vet = Q0;
        for (let i = 0; i < n; i++) vet = congQ(vet, AX[i][i]);
        const c = chiaQ(doiDau(vet), { tu: BigInt(k), mau: 1n });
        hs.push(c);
        for (let i = 0; i < n; i++) AX[i][i] = congQ(AX[i][i], c);
        X = AX;
        kiemHan();
      }
      return hs.map(chuoiQ);
    });
  }

  // =====================================================================
  // 8. API
  // =====================================================================
  return {
    Q: Q,
    tinhQ: tinhQ,
    bienDichQ: bienDichQ,
    truyHoiQ: truyHoiQ,
    tongQ: tongQ,
    phanTich: phanTich,
    phanTichMotPhan: phanTichMotPhan,
    laNguyenTo: laNguyenTo,
    soUoc: soUoc,
    tongUoc: tongUoc,
    phi: phi,
    ucln: ucln,
    bcnn: bcnn,
    luyThuaMod: luyThuaMod,
    dinhThuc: dinhThuc,
    nghichDao: nghichDao,
    giaiHe: giaiHe,
    daThucDacTrung: daThucDacTrung,
    // Hàm nội bộ để kiểm thử
    _noiBo: { ucln2: ucln2, lucasManh: lucasManh, canNguyen: canNguyen, canBacK: canBacK, tachSo: tachSo,
      ecm: function(n, sigma, B1, B2){ return ecmMotDuong(BigInt(n), sigma, mucEcm(B1, B2)); },
      mpqs: function(n, ms){ return mpqs(BigInt(n), Date.now() + ms); } }
  };
}

/* ===== so-cao.js ===== */
// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
// so-cao.js — Mô-đun TÍNH SỐ CHÍNH XÁC CAO cho lõi ISACAL 990.
//
// Nền số: số thực dấu phẩy động nhị phân tự viết bằng BigInt (m·2^e, số bit tùy ý) + phân số đúng (BigInt/BigInt)
// + số phức trên hai loại đó. Không dùng BigNumber của math.js (tham số `math` chỉ để giữ đúng dạng mô-đun).
// Nguyên tắc cốt lõi — TÍNH THÍCH ỨNG: mọi kết quả đều được tính ở ít nhất hai độ chính xác làm việc khác nhau
// (P, P+48 bit, rồi 2P, 4P, ... tới trần ~13400 bit ≈ 4000 chữ số) và chỉ được nhận khi hai lần liên tiếp khớp
// nhau đủ số chữ số yêu cầu (+2 chữ số dự phòng). Phép tính trên phân số đúng thì trả kết quả đúng tuyệt đối.
// Không khớp tới trần, quá hạn thời gian, hoặc ngoài miền xác định -> trả null (không đoán).
//
// API (mọi số trả về là CHUỖI thập phân, dạng khoa học "1.23e-45" khi số mũ ngoài [-7, 20]):
//   bienDich(chuoi, [tenBien])            -> { bien:[...], tinh(bangBien, chuSo=30, hanMs) }   (ném Error nếu sai cú pháp)
//   tinh(chuoi, bangBien, chuSo=30, hanMs) -> chuỗi | {re, im[, gan0]} | null
//   tong(f, tenBien, a, b, chuSo=30, hanMs) -> {s, chuSoTin, cach} | null
//   nghiem(f, tenBien, x0, lo, hi, chuSo=30, hanMs) -> chuỗi | null
//   daoHam(f, tenBien, x0, bac=1, chuSo=30, hanMs)  -> chuỗi | null
//   tichPhan(f, tenBien, a, b, chuSo=30, hanMs)     -> {s, chuSoTin} | null      (a, b có thể là "inf"/"-inf")
//   gioiHan(f, tenBien, x0, chuSo=25, hanMs)        -> {s, chuSoTin, haiPhiaKhop[, phai, trai]} | null
//   nghiemDaThuc(heSo[], chuSo=30, hanMs)           -> [{x, boi}] tăng dần | null
//   nghiemPhuc(heSo[], chuSo=30, hanMs)             -> [{re, im, boi}] | null
//   doLechChuan(ds[], mau=false, chuSo=30)          -> chuỗi | null
// hanMs mặc định 8000. f là chuỗi biểu thức hoặc đối tượng từ bienDich. Tham số số (x0, cận, giá trị biến) nhận
// số JS, chuỗi biểu thức ("pi/4", "10^-20", "1/3") hoặc {re, im}.
function loiSoCao(math){
  'use strict';

  // =====================================================================
  // 0. LỖI, HẠN THỜI GIAN, TRẠNG THÁI CHUNG
  // =====================================================================
  // loai: 'mien' (lỗi miền xác định, dứt khoát) | 'so' (bất ổn số học, tăng độ chính xác có thể hết)
  //       'han' (quá hạn thời gian) | 'cuPhap'
  function taoLoi(loai,tb){ const e=new Error(tb); e.loai=loai; return e; }
  const LOG2_10=3.321928094887362;
  const TRAN_BIT=13400;            // trần độ chính xác làm việc (~4000 chữ số thập phân)
  let PB=160;                      // số bit chính xác làm việc hiện hành
  let QGH=1n<<1024n;               // phân số đúng lớn hơn ngưỡng này thì chuyển sang số thực
  let QBIT=1024;
  let canhBao=0;                   // đếm quyết định nhánh phức "đáng ngờ" (dấu của phần ảo cỡ nhiễu)
  let hanChot=Infinity;            // thời điểm phải dừng (ms)
  function datPB(p){ PB=p; QBIT=Math.max(2*p+64,1024); QGH=1n<<BigInt(QBIT); }
  function kiemHan(){ if(Date.now()>hanChot) throw taoLoi('han','quá hạn thời gian'); }
  function voiDoChinhXac(p,fn){ const cu=PB; PB=p; try{ return fn(); } finally{ PB=cu; } }

  // =====================================================================
  // 1. TIỆN ÍCH BigInt
  // =====================================================================
  function doDaiBit(x){
    if(x<0n) x=-x;
    if(x===0n) return 0;
    const s=x.toString(16);
    return s.length*4-Math.clz32(parseInt(s[0],16))+28;   // (len-1)*4 + (32-clz)
  }
  function triTuyet(x){ return x<0n?-x:x; }
  function ucln(a,b){ if(a<0n)a=-a; if(b<0n)b=-b; while(b!==0n){ const t=a%b; a=b; b=t; } return a; }
  // căn bậc hai nguyên (sàn)
  function canNguyen(n){
    if(n<0n) throw taoLoi('mien','căn số âm');
    if(n<2n) return n;
    const L=doDaiBit(n);
    if(L<=52) return BigInt(Math.floor(Math.sqrt(Number(n))));
    let s=(L-52); if(s&1) s++;
    let x=(BigInt(Math.ceil(Math.sqrt(Number(n>>BigInt(s)))))+1n)<<BigInt(s/2);   // x >= căn thật
    for(;;){ const y=(x+n/x)>>1n; if(y>=x) return x; x=y; }
  }
  // căn bậc k nguyên (sàn), n >= 0
  function canBacK(n,k){
    if(n<2n) return n;
    const K=BigInt(k), L=doDaiBit(n);
    let x=1n<<BigInt(Math.ceil(L/k)+1);
    for(;;){ const y=((K-1n)*x+n/(x**(K-1n)))/K; if(y>=x) return x; x=y; }
  }
  function chiaLamTron(a,b){ return (2n*a+b)/(2n*b); }   // b>0; sai lệch tối đa 1 đơn vị, đủ dùng cho rút gọn đối số

  // =====================================================================
  // 2. SỐ THỰC DẤU PHẨY ĐỘNG F = m·2^e (t=1) — luôn coi là KHÔNG đúng tuyệt đối
  // =====================================================================
  const F0={t:1,m:0n,e:0};                 // "số không không chắc chắn" (kết quả triệt tiêu hết)
  const F1={t:1,m:1n,e:0};
  function chuanF(m,e){
    if(m===0n) return F0;
    const L=doDaiBit(m);
    if(L<=PB) return {t:1,m:m,e:e};
    const sh=L-PB, S=BigInt(sh);
    return {t:1,m:(m+(1n<<(S-1n)))>>S,e:e+sh};
  }
  function dinhF(a){ return doDaiBit(a.m)+a.e; }      // |a| < 2^dinh, |a| >= 2^(dinh-1)
  function fAm(a){ return a.m===0n?a:{t:1,m:-a.m,e:a.e}; }
  function fCong(a,b){
    if(a.m===0n) return b;
    if(b.m===0n) return a;
    const d=a.e-b.e;
    if(d>=0){ if(d>2*PB+8) return a; return chuanF((a.m<<BigInt(d))+b.m,b.e); }
    if(-d>2*PB+8) return b;
    return chuanF(a.m+(b.m<<BigInt(-d)),a.e);
  }
  function fTru(a,b){ return fCong(a,fAm(b)); }
  function fNhan(a,b){ return chuanF(a.m*b.m,a.e+b.e); }
  function fChia(a,b){
    if(b.m===0n) throw taoLoi('so','chia cho số không phân biệt được với 0');
    if(a.m===0n) return F0;
    let sh=PB+doDaiBit(b.m)-doDaiBit(a.m)+2; if(sh<0) sh=0;
    return chuanF((a.m<<BigInt(sh))/b.m,a.e-b.e-sh);
  }
  function fNhan2k(a,k){ return a.m===0n?a:{t:1,m:a.m,e:a.e+k}; }
  function fCan(a){
    if(a.m<0n) throw taoLoi('mien','căn số âm');
    if(a.m===0n) return F0;
    let sh=2*PB+2-doDaiBit(a.m); if(sh<0) sh=0;
    if((a.e-sh)&1) sh++;
    return chuanF(canNguyen(a.m<<BigInt(sh)),(a.e-sh)/2);
  }
  function fTuNguyen(n){ return chuanF(BigInt(n),0); }
  // chuyển chính xác một số double sang F
  const dvF64=new Float64Array(1), dvU64=new BigUint64Array(dvF64.buffer);
  function fTuDouble(d){
    if(d===0) return F0;
    if(!isFinite(d)) throw taoLoi('so','giá trị không hữu hạn');
    dvF64[0]=d;
    const bits=dvU64[0];
    const mu=Number((bits>>52n)&0x7ffn);
    let m=bits&0xfffffffffffffn, e;
    if(mu===0){ e=-1074; } else { m|=1n<<52n; e=mu-1075; }
    if(d<0) m=-m;
    return chuanF(m,e);
  }
  function fRaDouble(a){
    if(a.m===0n) return 0;
    const L=doDaiBit(a.m);
    if(L<=64) return Number(a.m)*Math.pow(2,a.e);
    const sh=L-64, v=Number(a.m>>BigInt(sh)), mu=a.e+sh;
    if(mu>1000) return v*Math.pow(2,1000)*Math.pow(2,mu-1000);
    if(mu<-1000) return v*Math.pow(2,-1000)*Math.pow(2,mu+1000);
    return v*Math.pow(2,mu);
  }
  function fRaNhiPhan(x){ return x.e>=0?[x.m<<BigInt(x.e),0]:[x.m,-x.e]; }   // F -> [p,k] với x = p/2^k
  function raCoDinh(x,wp){ const sh=x.e+wp; return sh>=0?x.m<<BigInt(sh):x.m>>BigInt(-sh); }

  // ---- hằng số ở dạng dấu phẩy cố định, có nhớ đệm theo độ chính xác ----
  function atanhNghichDao(n,wp){   // atanh(1/n)·2^wp
    const N=BigInt(n), N2=N*N;
    let t=(1n<<BigInt(wp))/N, s=t;
    for(let k=3n;;k+=2n){ t/=N2; if(t===0n) break; s+=t/k; }
    return s;
  }
  function atanNghichDao(n,wp){    // atan(1/n)·2^wp
    const N=BigInt(n), N2=N*N;
    let t=(1n<<BigInt(wp))/N, s=t, dau=-1n;
    for(let k=3n;;k+=2n){ t/=N2; if(t===0n) break; s+=dau*(t/k); dau=-dau; }
    return s;
  }
  let demLn2={wp:0,v:0n}, demPi={wp:0,v:0n};
  function ln2CoDinh(wp){
    if(demLn2.wp<wp){
      const w=Math.max(wp+64,Math.floor(demLn2.wp*1.3))+24;
      const v=18n*atanhNghichDao(26,w)-2n*atanhNghichDao(4801,w)+8n*atanhNghichDao(8749,w);
      demLn2={wp:w-24,v:v>>24n};
    }
    return demLn2.v>>BigInt(demLn2.wp-wp);
  }
  function piCoDinh(wp){
    if(demPi.wp<wp){
      const w=Math.max(wp+64,Math.floor(demPi.wp*1.3))+24;
      const v=16n*atanNghichDao(5,w)-4n*atanNghichDao(239,w);     // công thức Machin
      demPi={wp:w-24,v:v>>24n};
    }
    return demPi.v>>BigInt(demPi.wp-wp);
  }
  function fPi(){ return chuanF(piCoDinh(PB+16),-(PB+16)); }
  function fNuaPi(){ return chuanF(piCoDinh(PB+16),-(PB+17)); }
  function fLn2(){ return chuanF(ln2CoDinh(PB+16),-(PB+16)); }

  // ---- e^x ----
  function fExp(x){
    if(x.m===0n) return F1;
    const ex=dinhF(x);
    if(ex>48){ if(x.m<0n) return F0; throw taoLoi('mien','tràn số: số mũ quá lớn'); }   // e^(-rất lớn) coi như 0 không chắc chắn
    if(ex<-PB-4) return fCong(F1,x);
    const s=Math.floor(Math.sqrt(PB)/2)+1;
    const wp=PB+24+2*s+(ex>0?ex:0), W=BigInt(wp);
    let xf=raCoDinh(x,wp), k=0n;
    if(ex>=0){ const l2=ln2CoDinh(wp); k=chiaLamTron(xf,l2); xf-=k*l2; }
    xf>>=BigInt(s);
    let tong=(1n<<W)+xf, t=xf;
    for(let n=2n;;n++){ t=((t*xf)>>W)/n; if(t===0n) break; tong+=t; }
    for(let j=0;j<s;j++) tong=(tong*tong)>>W;
    return chuanF(tong,Number(k)-wp);
  }
  // ---- sin, cos cùng lúc ở dấu phẩy cố định; trả [s,c,w] với thang 2^-w ----
  function sinCosCoDinh(x,wp){
    const ex=Math.max(0,dinhF(x));
    if(ex>200000) throw taoLoi('mien','đối số lượng giác quá lớn');
    const w2=wp+ex+8, W=BigInt(w2);
    const xf=raCoDinh(x,w2), nuaPi=piCoDinh(w2)>>1n;
    let k=chiaLamTron(xf,nuaPi);
    const r=xf-k*nuaPi, r2=(r*r)>>W, mot=1n<<W;
    let s=r, t=r;
    for(let n=1;;n++){ t=-(((t*r2)>>W)/BigInt(2*n*(2*n+1))); if(t===0n) break; s+=t; }
    let c=mot; t=mot;
    for(let n=1;;n++){ t=-(((t*r2)>>W)/BigInt((2*n-1)*2*n)); if(t===0n) break; c+=t; }
    const q=Number(((k%4n)+4n)%4n);
    if(q===0) return [s,c,w2];
    if(q===1) return [c,-s,w2];
    if(q===2) return [-s,-c,w2];
    return [-c,s,w2];
  }
  // can: 1 = cần sin chính xác tương đối, 2 = cần cos, 3 = cả hai
  function fSinCos(x,can){
    if(x.m===0n) return [F0,F1];
    let wp=PB+16;
    for(let lan=0;;lan++){
      const kq=sinCosCoDinh(x,wp), ls=doDaiBit(kq[0]), lc=doDaiBit(kq[1]);
      let thieu=0;
      if((can&1)&&ls<PB+8) thieu=PB+8-ls;
      if((can&2)&&lc<PB+8) thieu=Math.max(thieu,PB+8-lc);
      if(thieu===0||lan>=6) return [chuanF(kq[0],-kq[2]),chuanF(kq[1],-kq[2])];
      wp+=thieu+8;
    }
  }
  const F3={t:1,m:3n,e:0}, F6={t:1,m:6n,e:0};
  function fSin(x){
    if(x.m===0n) return x;
    if(dinhF(x)<-PB/4-2){ return fNhan(x,fTru(F1,fChia(fNhan(x,x),F6))); }   // x - x^3/6
    return fSinCos(x,1)[0];
  }
  function fCos(x){ return fSinCos(x,2)[1]; }
  // ---- sinh, cosh ----
  function fSinhCosh(x){
    if(x.m===0n) return [x,F1];
    const ex=dinhF(x);
    if(ex<-PB/4-2){ const x2=fNhan(x,x); return [fNhan(x,fCong(F1,fChia(x2,F6))),fCong(F1,fNhan2k(x2,-1))]; }
    const them=(ex<0?-ex:0)+8;
    const kq=voiDoChinhXac(PB+them,()=>{ const E=fExp(x), I=fChia(F1,E); return [fNhan2k(fTru(E,I),-1),fNhan2k(fCong(E,I),-1)]; });
    return [chuanF(kq[0].m,kq[0].e),chuanF(kq[1].m,kq[1].e)];
  }
  // ---- atan ----
  function fAtan(x){
    if(x.m===0n) return x;
    if(x.m<0n) return fAm(fAtan(fAm(x)));
    const ex=dinhF(x);
    if(ex<-PB/4-2){ return fNhan(x,fTru(F1,fChia(fNhan(x,x),F3))); }         // x - x^3/3
    if(ex>=1&&fTru(x,F1).m>0n) return fTru(fNuaPi(),fAtan(fChia(F1,x)));
    const y0=fTuDouble(Math.atan(fRaDouble(x)));
    let u;
    if(y0.m===0n) u=x;
    else { const sc=fSinCos(y0,3), t=fChia(sc[0],sc[1]); u=fChia(fTru(x,t),fCong(F1,fNhan(x,t))); }
    if(u.m===0n) return y0;
    let tong=u, luy=u; const u2=fNhan(u,u);
    for(let n=3;n<4000;n+=2){
      luy=fNhan(luy,u2);
      const so=fChia(luy,fTuNguyen(n));
      if(so.m===0n||dinhF(so)<dinhF(tong)-PB-6) break;
      tong=(n&2)?fTru(tong,so):fCong(tong,so);
    }
    return fCong(y0,tong);
  }
  // ---- ln x (x > 0) ----
  function fLn(x){
    if(x.m<=0n) throw taoLoi('so','ln của số không dương');
    const L=doDaiBit(x.m);
    let k=x.e+L, f={t:1,m:x.m,e:-L};                 // f thuộc [1/2,1)
    if(fRaDouble(f)<0.70710678){ f={t:1,m:x.m,e:1-L}; k-=1; }   // đưa f về [1/√2,√2)
    const d=fTru(f,F1);
    let lnf;
    if(d.m===0n) lnf=F0;
    else {
      const td=dinhF(d);
      if(td<-PB/8){                                   // chuỗi ln(1+d), tối đa ~9 số hạng
        let tong=d, luy=d;
        for(let n=2;n<64;n++){
          luy=fNhan(luy,d);
          const so=fChia(luy,fTuNguyen(n));
          if(so.m===0n||dinhF(so)<dinhF(tong)-PB-6) break;
          tong=(n&1)?fCong(tong,so):fTru(tong,so);
        }
        lnf=tong;
      } else {
        const them=(td<0?-td:0)+10;
        lnf=voiDoChinhXac(PB+them,()=>{
          const y0=fTuDouble(Math.log(fRaDouble(f)));
          const r=y0.m===0n?f:fNhan(f,fExp(fAm(y0)));         // r = 1 + cỡ 1e-16
          const ro=fTru(r,F1);
          if(ro.m===0n) return y0;
          const w=fChia(ro,fCong(r,F1)), w2=fNhan(w,w);       // ln r = 2·atanh(w)
          let tong=w, luy=w;
          for(let n=3;n<4000;n+=2){
            luy=fNhan(luy,w2);
            const so=fChia(luy,fTuNguyen(n));
            if(so.m===0n||dinhF(so)<dinhF(tong)-PB-6) break;
            tong=fCong(tong,so);
          }
          return fCong(y0,fNhan2k(tong,1));
        });
        lnf=chuanF(lnf.m,lnf.e);
      }
    }
    if(k===0) return lnf;
    return fCong(fNhan(fTuNguyen(k),fLn2()),lnf);
  }

  // =====================================================================
  // 3. PHÂN SỐ ĐÚNG Q = n/d (t=0) VÀ PHÉP TOÁN SỐ THỰC TỔNG QUÁT (Q hoặc F)
  // =====================================================================
  function qTho(n,d){ return {t:0,n:n,d:d,f:null,p:0}; }       // không rút gọn, không kiểm ngưỡng
  const Q0=qTho(0n,1n), Q1=qTho(1n,1n), Q2=qTho(2n,1n), QM1=qTho(-1n,1n), QNUA=qTho(1n,2n);
  function qNguyen(n){ return qTho(BigInt(n),1n); }
  function qDung(n,d){                                          // rút gọn, giữ dạng đúng (không ngưỡng)
    if(d===0n) throw taoLoi('mien','chia cho 0');
    if(d<0n){ n=-n; d=-d; }
    if(d!==1n){ const g=ucln(n,d); if(g!==1n){ n/=g; d/=g; } }
    return qTho(n,d);
  }
  function qKq(n,d){                                            // rút gọn; quá lớn thì thành F
    const q=qDung(n,d);
    if(q.d>QGH||q.n>QGH||-q.n>QGH) return qSangF(q);
    return q;
  }
  function qSangF(q){
    if(q.p===PB&&q.f!==null) return q.f;
    const f=q.d===1n?chuanF(q.n,0):fChia(chuanF(q.n,0),chuanF(q.d,0));
    q.f=f; q.p=PB;
    return f;
  }
  function sangF(a){ return a.t===0?qSangF(a):a; }
  function rAm(a){ return a.t===0?(a.n===0n?a:qTho(-a.n,a.d)):fAm(a); }
  function rCong(a,b){
    if(a.t===0){
      if(b.t===0){
        if(a.d===1n&&b.d===1n){ const n=a.n+b.n; return (n>QGH||-n>QGH)?chuanF(n,0):qTho(n,1n); }
        return qKq(a.n*b.d+b.n*a.d,a.d*b.d);
      }
      if(a.n===0n) return b;
      return fCong(qSangF(a),b);
    }
    if(b.t===0){ if(b.n===0n) return a; return fCong(a,qSangF(b)); }
    return fCong(a,b);
  }
  function rTru(a,b){ return rCong(a,rAm(b)); }
  function rNhan(a,b){
    if(a.t===0){
      if(b.t===0){
        if(a.d===1n&&b.d===1n){ const n=a.n*b.n; return (n>QGH||-n>QGH)?chuanF(n,0):qTho(n,1n); }
        return qKq(a.n*b.n,a.d*b.d);
      }
      if(a.n===0n) return Q0;
      if(a.d===1n&&a.n===1n) return b;
      return fNhan(qSangF(a),b);
    }
    if(b.t===0){
      if(b.n===0n) return Q0;
      if(b.d===1n&&b.n===1n) return a;
      return fNhan(a,qSangF(b));
    }
    return fNhan(a,b);
  }
  function rChia(a,b){
    if(b.t===0){
      if(b.n===0n) throw taoLoi('mien','chia cho 0');
      if(a.t===0) return qKq(a.n*b.d,a.d*b.n);
      return fChia(a,qSangF(b));
    }
    if(a.t===0){ if(a.n===0n){ if(b.m===0n) throw taoLoi('so','0/0 không xác định được'); return Q0; } return fChia(qSangF(a),b); }
    return fChia(a,b);
  }
  function rDau(a){ const v=a.t===0?a.n:a.m; return v>0n?1:(v<0n?-1:0); }
  function rSoSanh(a,b){ return rDau(rTru(a,b)); }
  function rTriTuyet(a){ return rDau(a)<0?rAm(a):a; }
  function rLaKhongDung(a){ return a.t===0&&a.n===0n; }
  function rDinh(a){ return dinhF(sangF(a)); }             // số mũ đỉnh (chỉ gọi khi a khác 0)
  function rCanKhongAm(a){                                  // căn bậc hai của số thực không âm
    if(a.t===0){
      if(a.n===0n) return Q0;
      const rn=canNguyen(a.n), rd=canNguyen(a.d);
      if(rn*rn===a.n&&rd*rd===a.d) return qTho(rn,rd);
      return fCan(qSangF(a));
    }
    return fCan(a);
  }
  function rExp(a){ if(a.t===0&&a.n===0n) return Q1; return fExp(sangF(a)); }
  function rLnDuong(a){ if(a.t===0&&a.n===a.d) return Q0; return fLn(sangF(a)); }
  function rAtan(a){ if(a.t===0&&a.n===0n) return Q0; return fAtan(sangF(a)); }
  function rSin(a){ if(a.t===0&&a.n===0n) return Q0; return fSin(sangF(a)); }
  function rCos(a){ if(a.t===0&&a.n===0n) return Q1; return fCos(sangF(a)); }
  function rSinCos(a){ if(a.t===0&&a.n===0n) return [Q0,Q1]; const x=sangF(a); const sc=fSinCos(x,3); return [dinhF(x)<-PB/4-2?fSin(x):sc[0],sc[1]]; }
  function rSinhCosh(a){ if(a.t===0&&a.n===0n) return [Q0,Q1]; return fSinhCosh(sangF(a)); }
  // dấu hiệu "đáng ngờ": ở phía trục thực âm mà phần ảo y chỉ cỡ nhiễu so với x
  function ktNhanh(x,y){
    if(y.t!==1) return;
    if(y.m===0n){ canhBao++; return; }
    if(rDau(x)!==0&&dinhF(y)<rDinh(x)-0.6*PB) canhBao++;
  }
  function rAtan2(y,x){
    const sx=rDau(x), sy=rDau(y);
    if(sx>0) return rAtan(rChia(y,x));
    if(sx<0){
      ktNhanh(x,y);
      const t=rAtan(rChia(y,x));
      return sy>=0?rCong(t,fPi()):rTru(t,fPi());
    }
    if(sy>0) return fNuaPi();
    if(sy<0) return fAm(fNuaPi());
    throw taoLoi(y.t===0&&x.t===0?'mien':'so','góc của 0 không xác định');
  }

  // =====================================================================
  // 4. GIÁ TRỊ TỔNG QUÁT: thực (Q/F) hoặc phức C = {t:2,re,im}
  // =====================================================================
  function vTao(re,im){ return (im.t===0&&im.n===0n)?re:{t:2,re:re,im:im}; }
  function thuc(a){ return a.t===2?a.re:a; }
  function ao(a){ return a.t===2?a.im:Q0; }
  const VI={t:2,re:Q0,im:Q1};
  function vAm(a){ return a.t===2?{t:2,re:rAm(a.re),im:rAm(a.im)}:rAm(a); }
  function vCong(a,b){
    if(a.t!==2&&b.t!==2) return rCong(a,b);
    return vTao(rCong(thuc(a),thuc(b)),rCong(ao(a),ao(b)));
  }
  function vTru(a,b){
    if(a.t!==2&&b.t!==2) return rCong(a,rAm(b));
    return vTao(rTru(thuc(a),thuc(b)),rTru(ao(a),ao(b)));
  }
  function vNhan(a,b){
    if(a.t!==2){
      if(b.t!==2) return rNhan(a,b);
      return vTao(rNhan(a,b.re),rNhan(a,b.im));
    }
    if(b.t!==2) return vTao(rNhan(a.re,b),rNhan(a.im,b));
    return vTao(rTru(rNhan(a.re,b.re),rNhan(a.im,b.im)),rCong(rNhan(a.re,b.im),rNhan(a.im,b.re)));
  }
  function vChia(a,b){
    if(b.t!==2){
      if(a.t!==2) return rChia(a,b);
      return vTao(rChia(a.re,b),rChia(a.im,b));
    }
    const mau=rCong(rNhan(b.re,b.re),rNhan(b.im,b.im));
    const ar=thuc(a), ai=ao(a);
    return vTao(rChia(rCong(rNhan(ar,b.re),rNhan(ai,b.im)),mau),rChia(rTru(rNhan(ai,b.re),rNhan(ar,b.im)),mau));
  }
  function vTriTuyet(a){
    if(a.t!==2) return rTriTuyet(a);
    return rCanKhongAm(rCong(rNhan(a.re,a.re),rNhan(a.im,a.im)));
  }
  function vCan(z){
    if(z.t!==2){
      if(rDau(z)>=0){ if(z.t===1&&z.m===0n) return F0; return rCanKhongAm(z); }
      return {t:2,re:Q0,im:rCanKhongAm(rAm(z))};
    }
    const x=z.re, y=z.im, sx=rDau(x), sy=rDau(y);
    const r=vTriTuyet(z);
    if(sx>=0){
      const u=rCanKhongAm(rNhan(rCong(r,x),QNUA));
      return vTao(u,rChia(y,rNhan(Q2,u)));
    }
    ktNhanh(x,y);
    const v=rCanKhongAm(rNhan(rTru(r,x),QNUA));
    return vTao(rChia(rTriTuyet(y),rNhan(Q2,v)),sy<0?rAm(v):v);
  }
  function vExp(z){
    if(z.t!==2) return rExp(z);
    const E=rExp(z.re), sc=rSinCos(z.im);
    return vTao(rNhan(E,sc[1]),rNhan(E,sc[0]));
  }
  function vLn(z){
    if(z.t!==2){
      const s=rDau(z);
      if(s>0) return rLnDuong(z);
      if(s<0) return {t:2,re:rLnDuong(rAm(z)),im:fPi()};
      throw taoLoi(z.t===0?'mien':'so','ln(0) không xác định');
    }
    const m2=rCong(rNhan(z.re,z.re),rNhan(z.im,z.im));
    if(rDau(m2)<=0) throw taoLoi('so','ln(0) không xác định');
    return vTao(rNhan(QNUA,rLnDuong(m2)),rAtan2(z.im,z.re));
  }
  function laNguyenQ(a){ return a.t===0&&a.d===1n; }
  function vLuyThuaNguyen(a,n){                      // n: BigInt, |n| nhỏ: bình phương liên tiếp
    let am=false; if(n<0n){ am=true; n=-n; }
    let kq=Q1, co=a;
    while(n>0n){ if(n&1n) kq=vNhan(kq,co); n>>=1n; if(n>0n) co=vNhan(co,co); }
    return am?vChia(Q1,kq):kq;
  }
  function vLuyThua(a,b){
    if(b.t===0){
      if(b.n===0n) return Q1;
      if(b.d===1n){
        const n=b.n, an=n<0n?-n:n;
        if(a.t===0){
          if(a.n===0n){ if(n>0n) return Q0; throw taoLoi('mien','0 mũ âm'); }
          if(a.d===1n&&(a.n===1n||a.n===-1n)) return (a.n===1n||(an&1n)===0n)?Q1:QM1;
          if(an<100000000n&&(doDaiBit(a.n)+doDaiBit(a.d))*Number(an)<=QBIT){
            const tn=a.n**an, td=a.d**an;
            return n>0n?qDung(tn,td):qDung(td,tn);
          }
        } else if(a.t===1&&a.m===0n) throw taoLoi('so','0 không chắc chắn mũ số');
        if(an<=1024n) return vLuyThuaNguyen(a,n);
        if(a.t!==2&&rDau(a)<0){                         // cơ số âm, mũ nguyên lớn: dấu theo tính chẵn lẻ
          const dl=rExp(rNhan(b,rLnDuong(rAm(a))));
          return (an&1n)?rAm(dl):dl;
        }
      } else if(a.t===0&&a.n>0n&&b.d<=64n){            // thử khai căn đúng: (p/q)^(r/s)
        const k=Number(b.d), rn=canBacK(a.n,k), rd=canBacK(a.d,k), K=BigInt(k);
        if(rn**K===a.n&&rd**K===a.d){ const kq=vLuyThua(qTho(rn,rd),qTho(b.n,1n)); return kq; }
      }
    }
    if(a.t===0&&a.n===0n){
      if(rDau(thuc(b))>0) return Q0;
      throw taoLoi('mien','0 mũ không dương');
    }
    if(a.t===1&&a.m===0n) throw taoLoi('so','0 không chắc chắn mũ số');
    if(a.t!==2&&b.t!==2){
      if(rDau(a)>0) return rExp(rNhan(b,rLnDuong(a)));
      const dl=rExp(rNhan(b,rLnDuong(rAm(a)))), sc=rSinCos(rNhan(b,fPi()));   // nhánh chính: góc b·π
      return vTao(rNhan(dl,sc[1]),rNhan(dl,sc[0]));
    }
    return vExp(vNhan(b,vLn(a)));
  }
  function vSin(z){
    if(z.t!==2) return rSin(z);
    const sc=rSinCos(z.re), sh=rSinhCosh(z.im);
    return vTao(rNhan(sc[0],sh[1]),rNhan(sc[1],sh[0]));
  }
  function vCos(z){
    if(z.t!==2) return rCos(z);
    const sc=rSinCos(z.re), sh=rSinhCosh(z.im);
    return vTao(rNhan(sc[1],sh[1]),rAm(rNhan(sc[0],sh[0])));
  }
  function vTan(z){
    if(z.t!==2){ if(rLaKhongDung(z)) return Q0; const sc=rSinCos(z); return rChia(sc[0],sc[1]); }
    return vChia(vSin(z),vCos(z));
  }
  function vSinh(z){
    if(z.t!==2) return rSinhCosh(z)[0];
    const sh=rSinhCosh(z.re), sc=rSinCos(z.im);
    return vTao(rNhan(sh[0],sc[1]),rNhan(sh[1],sc[0]));
  }
  function vCosh(z){
    if(z.t!==2) return rSinhCosh(z)[1];
    const sh=rSinhCosh(z.re), sc=rSinCos(z.im);
    return vTao(rNhan(sh[1],sc[1]),rNhan(sh[0],sc[0]));
  }
  function vTanh(z){
    if(z.t!==2){ const sh=rSinhCosh(z); return rChia(sh[0],sh[1]); }
    return vChia(vSinh(z),vCosh(z));
  }
  function vAsin(z){
    if(z.t!==2){
      if(rLaKhongDung(z)) return Q0;
      const h=rTru(Q1,rNhan(z,z)), sh=rDau(h);         // 1 - x²
      if(sh>0) return rAtan(rChia(z,rCanKhongAm(h)));
      if(sh===0&&h.t===0) return rDau(z)>0?fNuaPi():fAm(fNuaPi());
      if(sh===0) throw taoLoi('so','asin sát biên ±1');
    }
    // -i·ln(i·z + sqrt(1 - z²))
    const w=vLn(vCong(vNhan(VI,z),vCan(vTru(Q1,vNhan(z,z)))));
    return vTao(ao(w),rAm(thuc(w)));
  }
  function vAcos(z){
    if(z.t===0&&z.n===z.d) return Q0;
    return vTru(fNuaPi(),vAsin(z));
  }
  function vAtan(z){
    if(z.t!==2) return rAtan(z);
    // (i/2)·(ln(1 - i z) - ln(1 + i z))
    const iz=vNhan(VI,z), w=vTru(vLn(vTru(Q1,iz)),vLn(vCong(Q1,iz)));
    return vTao(rAm(rNhan(QNUA,ao(w))),rNhan(QNUA,thuc(w)));
  }
  function vAsinh(z){
    if(z.t!==2){
      if(rLaKhongDung(z)) return Q0;
      if(rDau(z)<0) return rAm(vAsinh(rAm(z)));
      return rLnDuong(rCong(z,rCanKhongAm(rCong(rNhan(z,z),Q1))));
    }
    return vLn(vCong(z,vCan(vCong(vNhan(z,z),Q1))));
  }
  function vAcosh(z){ return vLn(vCong(z,vNhan(vCan(vCong(z,Q1)),vCan(vTru(z,Q1))))); }
  function vAtanh(z){ return vNhan(QNUA,vTru(vLn(vCong(Q1,z)),vLn(vTru(Q1,z)))); }
  function vCanBa(z){
    if(z.t===2) return vLuyThua(z,qTho(1n,3n));
    const s=rDau(z);
    if(s===0) return z.t===0?Q0:F0;
    const a=rTriTuyet(z);
    let kq;
    if(a.t===0){
      const rn=canBacK(a.n,3), rd=canBacK(a.d,3);
      kq=(rn**3n===a.n&&rd**3n===a.d)?qTho(rn,rd):null;
    }
    if(!kq) kq=fExp(fChia(fLn(sangF(a)),F3));
    return s<0?rAm(kq):kq;
  }
  function laLuyThua10(n){ const s=n.toString(); return /^10*$/.test(s)?s.length-1:-1; }
  function vLog10(z){
    if(z.t===0&&z.n>0n){
      if(z.d===1n){ const k=laLuyThua10(z.n); if(k>=0) return qNguyen(k); }
      if(z.n===1n){ const k=laLuyThua10(z.d); if(k>=0) return qNguyen(-k); }
    }
    return vChia(vLn(z),fLn(fTuNguyen(10)));
  }

  // ---- giai thừa, tổ hợp, gamma ----
  const bangGT=[1n];
  function giaiThuaNguyen(n){ while(bangGT.length<=n) bangGT.push(bangGT[bangGT.length-1]*BigInt(bangGT.length)); return bangGT[n]; }
  // số Bernoulli B_{2k} (k>=1) qua số tang: B_2k = (-1)^(k-1)·2k·T_k / (4^k (4^k - 1))
  let bangBer=[];
  function bernoulliChan(K){
    if(bangBer.length>=K) return bangBer;
    const n=Math.max(K+16,48), T=new Array(n+1);
    T[1]=1n;
    for(let k=2;k<=n;k++) T[k]=BigInt(k-1)*T[k-1];
    for(let k=2;k<=n;k++) for(let j=k;j<=n;j++) T[j]=BigInt(j-k)*T[j-1]+BigInt(j-k+2)*T[j];
    bangBer=[];
    for(let k=1;k<=n;k++){
      const p4=1n<<BigInt(2*k);
      let tu=BigInt(2*k)*T[k]; if(k%2===0) tu=-tu;
      bangBer.push(qDung(tu,p4*(p4-1n)));
    }
    return bangBer;
  }
  function vGamma(z){
    if(z.t===0&&z.d===1n){
      if(z.n<=0n) throw taoLoi('mien','gamma tại cực điểm');
      if(z.n<=3001n){ const g=giaiThuaNguyen(Number(z.n)-1); return g>QGH?chuanF(g,0):qTho(g,1n); }
    }
    if(PB>3400) throw taoLoi('mien','gamma: vượt trần độ chính xác hỗ trợ');
    const x=thuc(z);
    if(rSoSanh(x,QNUA)<0){                               // phản xạ: Γ(z) = π / (sin(πz)·Γ(1-z))
      const s=vSin(vNhan(fPi(),z));
      return vChia(fPi(),vNhan(s,vGamma(vTru(Q1,z))));
    }
    const cu=PB, dx=rDinh(x);
    if(dx>40) throw taoLoi('mien','gamma: đối số quá lớn');
    const lam=cu+40+2*Math.max(0,dx);
    const kq=voiDoChinhXac(lam,()=>{
      const nguong=Math.ceil(0.2*lam)+8;
      let w=z, tich=Q1;
      const xd=fRaDouble(sangF(x));
      if(xd<nguong){
        const buoc=Math.ceil(nguong-xd);
        for(let j=0;j<buoc;j++){ tich=vNhan(tich,w); w=vCong(w,Q1); }
      }
      // ln Γ(w) = (w-1/2) ln w - w + ln(2π)/2 + Σ B_2k / (2k(2k-1) w^(2k-1))
      const lnw=vLn(w);
      let tong=vCong(vTru(vNhan(vTru(w,QNUA),lnw),w),fNhan2k(fLn(fNhan2k(fPi(),1)),-1));
      const nd=vChia(Q1,w), nd2=vNhan(nd,nd);
      let luy=nd, hoiTu=false;
      const ber=bernoulliChan(Math.ceil(lam/6)+8);
      for(let k=1;k<=ber.length;k++){
        const so=vNhan(luy,vChia(ber[k-1],qNguyen(2*k*(2*k-1))));
        tong=vCong(tong,so);
        const ts=vTriTuyet(so);
        if(rDau(ts)===0||rDinh(ts)<-lam-8){ hoiTu=true; break; }
        luy=vNhan(luy,nd2);
      }
      if(!hoiTu) throw taoLoi('so','gamma: chuỗi Stirling chưa hội tụ');
      return vChia(vExp(tong),tich);
    });
    return kq.t===2?{t:2,re:lamTronLai(kq.re),im:lamTronLai(kq.im)}:lamTronLai(kq);
  }
  function lamTronLai(a){ return a.t===1?chuanF(a.m,a.e):a; }
  function vGiaiThua(z){
    if(z.t===0&&z.d===1n){
      if(z.n<0n) throw taoLoi('mien','giai thừa của số nguyên âm');
      if(z.n<=3000n){ const g=giaiThuaNguyen(Number(z.n)); return g>QGH?chuanF(g,0):qTho(g,1n); }
    }
    return vGamma(vCong(z,Q1));
  }
  function vToHop(n,k){
    if(laNguyenQ(n)&&laNguyenQ(k)){
      if(n.n<0n||k.n<0n) throw taoLoi('mien','nCr: đối số âm');
      if(k.n>n.n) return Q0;
      let kk=k.n; if(n.n-kk<kk) kk=n.n-kk;
      if(kk>100000n) throw taoLoi('mien','nCr: quá lớn');
      let tu=1n, mau=1n;
      for(let j=0n;j<kk;j++){ tu*=n.n-j; mau*=j+1n; }
      const g=tu/mau;
      return g>QGH?chuanF(g,0):qTho(g,1n);
    }
    return vChia(vGiaiThua(n),vNhan(vGiaiThua(k),vGiaiThua(vTru(n,k))));
  }
  function vChinhHop(n,k){
    if(laNguyenQ(n)&&laNguyenQ(k)){
      if(n.n<0n||k.n<0n) throw taoLoi('mien','nPr: đối số âm');
      if(k.n>n.n) return Q0;
      if(k.n>100000n) throw taoLoi('mien','nPr: quá lớn');
      let tu=1n;
      for(let j=0n;j<k.n;j++) tu*=n.n-j;
      return tu>QGH?chuanF(tu,0):qTho(tu,1n);
    }
    return vChia(vGiaiThua(n),vGiaiThua(vTru(n,k)));
  }

  // =====================================================================
  // 5. ĐỊNH DẠNG RA CHUỖI THẬP PHÂN
  // =====================================================================
  const LOG10_2=0.30102999566398120;
  // |giá trị| = tu/mau (BigInt dương) -> [chuỗi n chữ số có nghĩa, số mũ thập phân của chữ số đầu]
  function chuSoCuaTiSo(tu,mau,n){
    let e10=Math.floor((doDaiBit(tu)-doDaiBit(mau))*LOG10_2);
    for(let lan=0;lan<6;lan++){
      const k=n-1-e10;
      let T=tu, M=mau;
      if(k>=0) T*=10n**BigInt(k); else M*=10n**BigInt(-k);
      const N=(2n*T+M)/(2n*M);
      const s=N.toString();
      if(s.length===n) return [s,e10];
      if(s.length>n) e10++; else e10--;
    }
    throw taoLoi('so','lỗi định dạng số');
  }
  function ghepChuoi(am,cs,e10){
    cs=cs.replace(/0+$/,''); if(cs==='') return '0';
    let s;
    if(e10>=-7&&e10<=20){
      if(e10>=cs.length-1) s=cs+'0'.repeat(e10-cs.length+1);
      else if(e10>=0) s=cs.slice(0,e10+1)+'.'+cs.slice(e10+1);
      else s='0.'+'0'.repeat(-e10-1)+cs;
    } else {
      s=cs[0]+(cs.length>1?'.'+cs.slice(1):'')+'e'+(e10<0?'-':'+')+Math.abs(e10);
    }
    return (am?'-':'')+s;
  }
  function tachTiSo(a){                           // số thực khác 0 -> [âm?, tử, mẫu]
    if(a.t===0) return [a.n<0n,triTuyet(a.n),a.d];
    if(Math.abs(a.e)>6000000) throw taoLoi('mien','số nằm ngoài khoảng biểu diễn được');
    const M=triTuyet(a.m);
    return a.e>=0?[a.m<0n,M<<BigInt(a.e),1n]:[a.m<0n,M,1n<<BigInt(-a.e)];
  }
  function dinhDangThuc(a,n){
    if(rDau(a)===0) return '0';
    if(a.t===0&&a.d===1n){ const s=a.n.toString(); if(s.length-(a.n<0n?1:0)<=Math.max(n,300)) return s; }
    if(a.t===1&&Math.abs(a.e)>20000) return dinhDangLon(a,n);
    const ts=tachTiSo(a), kq=chuSoCuaTiSo(ts[1],ts[2],n);
    return ghepChuoi(ts[0],kq[0],kq[1]);
  }
  // số có số mũ khổng lồ (vd. (10^6)!): tách phần định trị và số mũ thập phân qua logarit chính xác cao
  function dinhDangLon(a,n){
    const cu=PB; PB=Math.ceil(n*LOG2_10)+160;
    try{
      const am=a.m<0n, x=am?fAm(a):a;
      const ln10=fLn(fTuNguyen(10)), lg=fChia(fLn(x),ln10);
      const np=fRaNhiPhan(lg), e10=np[0]>>BigInt(np[1]);                 // sàn của log10|a|
      const dt=fExp(fNhan(fTru(lg,chuanF(e10,0)),ln10));                  // định trị thuộc [1,10)
      const ts=tachTiSo(dt), kq=chuSoCuaTiSo(ts[1],ts[2],n);
      const mu=e10+BigInt(kq[1]);
      const cs=kq[0].replace(/0+$/,'')||'0';
      return (am?'-':'')+cs[0]+(cs.length>1?'.'+cs.slice(1):'')+'e'+(mu<0n?'-':'+')+(mu<0n?-mu:mu).toString();
    } finally { PB=cu; }
  }
  function mu10(a){                               // số mũ thập phân của chữ số đầu (a khác 0)
    if(a.t===1&&Math.abs(a.e)>20000) return Math.floor(dinhF(a)*LOG10_2);
    const ts=tachTiSo(a); return chuSoCuaTiSo(ts[1],ts[2],3)[1];
  }
  function dinhDang(v,n,yeu){
    if(v.t!==2) return dinhDangThuc(v,n);
    const kq={re:null,im:null};
    const ds=['re','im'];
    for(const p of ds){
      const c=v[p];
      if(yeu&&yeu[p]){                            // thành phần chỉ biết tới sai số tuyệt đối 10^-n·|z|
        const kia=v[p==='re'?'im':'re'];
        const sl=rDau(c)===0?0:n-(mu10(kia)-mu10(c));
        kq[p]=sl<=0?'0':dinhDangThuc(c,sl);
        kq.gan0=(kq.gan0?kq.gan0+',':'')+p;
      } else kq[p]=dinhDangThuc(c,n);
    }
    return kq;
  }

  // =====================================================================
  // 6. PHÂN TÍCH CÚ PHÁP (tự viết; luật ưu tiên giống math.js: nhân ngầm chặt hơn chia,
  //    riêng "số/số tên" hiểu là (số/số)·tên)
  // =====================================================================
  function docThapPhan(s){                        // "12.5e-3" -> Q đúng
    const m=/^([+-]?)(\d*)\.?(\d*)(?:[eE]([+-]?\d+))?$/.exec(s.trim());
    if(!m||(m[2]===''&&m[3]==='')) throw taoLoi('cuPhap','số không hợp lệ: '+s);
    let n=BigInt(m[2]+m[3]||'0'), mu=(m[4]?parseInt(m[4],10):0)-m[3].length;
    if(Math.abs(mu)>100000) throw taoLoi('mien','số mũ thập phân quá lớn');
    if(m[1]==='-') n=-n;
    return mu>=0?qDung(n*10n**BigInt(mu),1n):qDung(n,10n**BigInt(-mu));
  }
  function docHuuTi(x){                           // số/chuỗi "p/q", "1.5", "2e3" -> Q đúng
    if(typeof x==='bigint') return qTho(x,1n);
    if(typeof x==='number'){ if(!isFinite(x)) throw taoLoi('mien','số không hữu hạn'); return docThapPhan(String(x)); }
    if(x&&typeof x==='object'&&x.t===0) return x;
    const s=String(x).replace(/\s+/g,'').replace(/−/g,'-');
    const i=s.indexOf('/');
    if(i<0) return docThapPhan(s);
    const a=docThapPhan(s.slice(0,i)), b=docThapPhan(s.slice(i+1));
    if(b.n===0n) throw taoLoi('mien','mẫu số bằng 0');
    return qDung(a.n*b.d,a.d*b.n);
  }
  function tachTu(s){
    const ds=[], reSo=/(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/y, reTen=/[A-Za-z_][A-Za-z_0-9]*/y;
    let i=0;
    while(i<s.length){
      let c=s[i];
      if(c===' '||c==='\t'||c==='\n'||c==='\r'||c===' '){ i++; continue; }
      if((c>='0'&&c<='9')||c==='.'){
        reSo.lastIndex=i; const m=reSo.exec(s);
        if(!m) throw taoLoi('cuPhap','số không hợp lệ ở vị trí '+i);
        ds.push({k:'so',v:m[0]}); i+=m[0].length; continue;
      }
      if(c==='π'){ ds.push({k:'ten',v:'pi'}); i++; continue; }
      reTen.lastIndex=i; const m=reTen.exec(s);
      if(m){ ds.push({k:'ten',v:m[0]}); i+=m[0].length; continue; }
      if(c==='×'||c==='·'||c==='⋅') c='*';
      else if(c==='÷'||c===':') c='/';
      else if(c==='−'||c==='–') c='-';
      if(c==='*'&&s[i+1]==='*'){ ds.push({k:'^'}); i+=2; continue; }
      if('+-*/^(),!'.indexOf(c)>=0){ ds.push({k:c}); i++; continue; }
      throw taoLoi('cuPhap','ký tự lạ "'+c+'" ở vị trí '+i);
    }
    return ds;
  }
  // bảng hàm: tên -> [số đối tối thiểu, tối đa, hàm tính]
  const BANG_HAM={
    sqrt:[1,1,vCan], cbrt:[1,1,vCanBa], abs:[1,1,vTriTuyet], exp:[1,1,vExp], ln:[1,1,vLn],
    log:[1,2,function(x,b){ return b===undefined?vLog10(x):vChia(vLn(x),vLn(b)); }],
    log10:[1,1,vLog10], log2:[1,1,function(x){ return vChia(vLn(x),fLn2()); }],
    sin:[1,1,vSin], cos:[1,1,vCos], tan:[1,1,vTan],
    cot:[1,1,function(x){ return vChia(vCos(x),vSin(x)); }],
    sec:[1,1,function(x){ return vChia(Q1,vCos(x)); }], csc:[1,1,function(x){ return vChia(Q1,vSin(x)); }],
    asin:[1,1,vAsin], acos:[1,1,vAcos], atan:[1,1,vAtan], arcsin:[1,1,vAsin], arccos:[1,1,vAcos], arctan:[1,1,vAtan],
    sinh:[1,1,vSinh], cosh:[1,1,vCosh], tanh:[1,1,vTanh], asinh:[1,1,vAsinh], acosh:[1,1,vAcosh], atanh:[1,1,vAtanh],
    gamma:[1,1,vGamma], factorial:[1,1,vGiaiThua], nCr:[2,2,vToHop], nPr:[2,2,vChinhHop]
  };
  const HANG={pi:1,e:1,i:1};
  function phanTich(chuoi,tenBien){
    if(typeof chuoi!=='string') throw taoLoi('cuPhap','biểu thức phải là chuỗi');
    const tu=tachTu(chuoi), laBien={};
    (tenBien||[]).forEach(function(t){ laBien[t]=true; });
    let vt=0;
    const bienTuDo=[];
    function xem(d){ return tu[vt+(d||0)]; }
    function la(k,d){ const t=tu[vt+(d||0)]; return !!t&&t.k===k; }
    function batDauNgam(truoc){                   // token kế tiếp có mở đầu một thừa số nhân ngầm?
      const t=xem(); if(!t) return false;
      if(t.k==='ten'||t.k==='(') return true;
      return t.k==='so'&&truoc.k!=='q0';
    }
    function goc(){
      const t=xem();
      if(!t) throw taoLoi('cuPhap','biểu thức kết thúc sớm');
      if(t.k==='so'){ vt++; return {k:'q0',v:docThapPhan(t.v)}; }
      if(t.k==='('){
        vt++; const n=cong();
        if(!la(')')) throw taoLoi('cuPhap','thiếu dấu )');
        vt++; return {k:'ngoac',a:n};
      }
      if(t.k==='ten'){
        vt++;
        const ten=t.v;
        if(la('(')&&!laBien[ten]&&Object.prototype.hasOwnProperty.call(BANG_HAM,ten)){
          vt++;
          const ds=[];
          if(!la(')')){ for(;;){ ds.push(cong()); if(la(',')){ vt++; continue; } break; } }
          if(!la(')')) throw taoLoi('cuPhap','thiếu dấu ) sau '+ten);
          vt++;
          const mo=BANG_HAM[ten];
          if(ds.length<mo[0]||ds.length>mo[1]) throw taoLoi('cuPhap','sai số đối của hàm '+ten);
          return {k:'ham',ten:ten,ds:ds};
        }
        if(!laBien[ten]&&HANG[ten]) return {k:'hang',ten:ten};
        if(la('(')&&!laBien[ten]) throw taoLoi('cuPhap','hàm không hỗ trợ: '+ten);
        if(bienTuDo.indexOf(ten)<0) bienTuDo.push(ten);
        return {k:'bien',ten:ten};
      }
      throw taoLoi('cuPhap','gặp "'+t.k+'" không đúng chỗ');
    }
    function hauTo(){ let n=goc(); while(la('!')){ vt++; n={k:'gt',a:n}; } return n; }
    function luyThua(){
      const a=hauTo();
      if(la('^')){ vt++; return {k:'2',op:'^',a:a,b:mu()}; }
      return a;
    }
    function mu(){
      if(la('-')){ vt++; return {k:'am',a:mu()}; }
      if(la('+')){ vt++; return mu(); }
      return luyThua();
    }
    function don(){
      if(la('-')){ vt++; return {k:'am',a:don()}; }
      if(la('+')){ vt++; return don(); }
      return luyThua();
    }
    function quyTac2(){                           // "1/2x" -> (1/2)·x như math.js
      let n=don();
      while(n.k==='q0'&&la('/')&&la('so',1)&&(la('ten',2)||la('(',2))){
        const b=docThapPhan(tu[vt+1].v);
        if(b.n===0n) throw taoLoi('mien','chia cho 0');
        vt+=2;
        n={k:'q0',v:qDung(n.v.n*b.d,n.v.d*b.n)};
      }
      return n;
    }
    function ngam(){
      let n=quyTac2(), cuoi=n;
      while(batDauNgam(cuoi)){ cuoi=luyThua(); n={k:'2',op:'*',a:n,b:cuoi}; }
      return n;
    }
    function nhan(){
      let n=ngam();
      for(;;){
        if(la('*')){ vt++; n={k:'2',op:'*',a:n,b:ngam()}; }
        else if(la('/')){ vt++; n={k:'2',op:'/',a:n,b:ngam()}; }
        else return n;
      }
    }
    function cong(){
      let n=nhan();
      for(;;){
        if(la('+')){ vt++; n={k:'2',op:'+',a:n,b:nhan()}; }
        else if(la('-')){ vt++; n={k:'2',op:'-',a:n,b:nhan()}; }
        else return n;
      }
    }
    const cay=cong();
    if(vt<tu.length) throw taoLoi('cuPhap','thừa ký hiệu ở cuối biểu thức');
    return {cay:cay,bienTuDo:bienTuDo};
  }

  // =====================================================================
  // 7. BIÊN DỊCH CÂY -> HÀM ĐÓNG TÍNH Ở ĐỘ CHÍNH XÁC HIỆN HÀNH
  // =====================================================================
  let demE={p:0,v:null};
  function fE(){ if(demE.p!==PB){ demE={p:PB,v:fExp(F1)}; } return demE.v; }
  function dichCay(nut,chiSo){
    switch(nut.k){
      case 'q0': { const v=nut.v; return function(){ return v; }; }
      case 'ngoac': return dichCay(nut.a,chiSo);
      case 'bien': {
        const i=chiSo[nut.ten], ten=nut.ten;
        if(i===undefined) return function(){ throw taoLoi('mien','thiếu giá trị biến '+ten); };
        return function(mt){ return mt[i]; };
      }
      case 'hang':
        if(nut.ten==='pi') return function(){ return fPi(); };
        if(nut.ten==='e') return function(){ return fE(); };
        return function(){ return VI; };
      case 'am': { const a=dichCay(nut.a,chiSo); return function(mt){ return vAm(a(mt)); }; }
      case 'gt': { const a=dichCay(nut.a,chiSo); return function(mt){ return vGiaiThua(a(mt)); }; }
      case '2': {
        const a=dichCay(nut.a,chiSo), b=dichCay(nut.b,chiSo);
        switch(nut.op){
          case '+': return function(mt){ return vCong(a(mt),b(mt)); };
          case '-': return function(mt){ return vTru(a(mt),b(mt)); };
          case '*': return function(mt){ return vNhan(a(mt),b(mt)); };
          case '/': return function(mt){ return vChia(a(mt),b(mt)); };
          default:
            if(nut.a.k==='hang'&&nut.a.ten==='e') return function(mt){ return vExp(b(mt)); };
            return function(mt){ return vLuyThua(a(mt),b(mt)); };
        }
      }
      case 'ham': {
        const f=BANG_HAM[nut.ten][2], ds=nut.ds.map(function(d){ return dichCay(d,chiSo); });
        if(ds.length===1){ const a=ds[0]; return function(mt){ return f(a(mt)); }; }
        const a=ds[0], b=ds[1];
        return function(mt){ return f(a(mt),b(mt)); };
      }
    }
    throw taoLoi('cuPhap','nút lạ');
  }
  // đổi một giá trị tham số (số, chuỗi biểu thức, {re,im}) thành hàm () -> giá trị ở độ chính xác hiện hành
  function thamSo(x){
    if(typeof x==='number'||typeof x==='bigint'){ const q=docHuuTi(x); return function(){ return q; }; }
    if(typeof x==='string'){
      const pt=phanTich(x,[]);
      if(pt.bienTuDo.length) throw taoLoi('mien','tham số còn chứa biến: '+pt.bienTuDo.join(','));
      const f=dichCay(pt.cay,{});
      return function(){ return f([]); };
    }
    if(x&&typeof x==='object'){
      if(x.t===0||x.t===1||x.t===2) return function(){ return x; };
      if('re' in x||'im' in x){
        const a=thamSo(x.re===undefined?0:x.re), b=thamSo(x.im===undefined?0:x.im);
        return function(){ return vCong(a(),vNhan(VI,b())); };
      }
    }
    throw taoLoi('mien','giá trị tham số không hợp lệ');
  }

  // =====================================================================
  // 8. BỘ ĐIỀU KHIỂN THÍCH ỨNG: tính ở P rồi P lớn hơn, chỉ nhận khi khớp
  // =====================================================================
  function khopThuc(a,b,tb){
    if(a.t===0&&b.t===0) return a.n===b.n&&a.d===b.d;
    if(rDau(a)===0||rDau(b)===0) return false;
    const d=rTru(a,b);
    if(rDau(d)===0) return true;
    return rDinh(d)<=rDinh(b)-tb;
  }
  function khop(a,b,tb){
    if((a.t===2)!==(b.t===2)) return false;
    if(a.t!==2) return khopThuc(a,b,tb);
    return khopThuc(a.re,b.re,tb)&&khopThuc(a.im,b.im,tb);
  }
  function laDung(v){ return v.t===0||(v.t===2&&v.re.t===0&&v.im.t===0); }
  function dayDoChinhXac(tb){
    const p0=tb+32, ds=[p0,p0+48];
    for(let p=2*p0;p<TRAN_BIT;p*=2) ds.push(p);
    ds.push(TRAN_BIT);
    return ds;
  }
  // danhGia(): tính giá trị ở PB hiện hành. Trả {v, yeu} hoặc null.
  function thichUng(danhGia,chuSo,tranBit){
    const tb=Math.ceil((chuSo+2)*LOG2_10)+2, ds=dayDoChinhXac(tb);
    let truoc=null;
    for(let i=0;i<ds.length;i++){
      if(tranBit&&ds[i]>tranBit&&i>1) break;
      kiemHan();
      datPB(ds[i]); canhBao=0;
      let v;
      try{ v=danhGia(); }
      catch(e){ if(e&&e.loai==='so'){ truoc=null; continue; } throw e; }
      if(laDung(v)) return {v:v,yeu:null};
      if(canhBao>0){ truoc=null; continue; }
      if(truoc!==null){
        if(khop(truoc,v,tb)) return {v:v,yeu:null};
        // số phức: một thành phần chỉ là nhiễu so với mô-đun -> chấp nhận ở mức sai số tuyệt đối
        if(i>=3&&v.t===2&&truoc.t===2){
          const d=vTriTuyet(vTru(truoc,v)), md=vTriTuyet(v);
          if(rDau(md)!==0&&(rDau(d)===0||rDinh(d)<=rDinh(md)-tb)){
            return {v:v,yeu:{re:!khopThuc(truoc.re,v.re,tb),im:!khopThuc(truoc.im,v.im,tb)}};
          }
        }
      }
      truoc=v;
    }
    return null;
  }
  function chuanChuSo(chuSo,macDinh){
    let n=chuSo===undefined||chuSo===null?macDinh:Math.floor(Number(chuSo));
    if(!(n>=1)) n=macDinh;
    return Math.min(n,2000);
  }
  // chạy một việc với hạn thời gian; mọi lỗi toán học -> null
  function chayCoHan(hanMs,viec){
    const cuHan=hanChot, cuPB=PB;
    hanChot=Math.min(cuHan,Date.now()+(hanMs>0?hanMs:8000));
    try{ return viec(); }
    catch(e){ if(e&&e.loai) return null; if(e instanceof RangeError) return null; throw e; }
    finally{ hanChot=cuHan; datPB(cuPB); }
  }

  // =====================================================================
  // 9. API 1: bienDich / tinh
  // =====================================================================
  function bienDich(chuoi,tenBien){
    const pt=phanTich(chuoi,tenBien||[]);
    const ten=(tenBien||[]).slice();
    pt.bienTuDo.forEach(function(t){ if(ten.indexOf(t)<0) ten.push(t); });
    const chiSo={}; ten.forEach(function(t,i){ chiSo[t]=i; });
    const ham=dichCay(pt.cay,chiSo);
    return {
      cay:pt.cay, bien:ten, _ham:ham, _chiSo:chiSo,
      // tính với bảng giá trị biến {tên: số | chuỗi | {re,im}} -> chuỗi | {re,im} | null
      tinh:function(bien,chuSo,hanMs){
        const n=chuanChuSo(chuSo,30);
        return chayCoHan(hanMs,function(){
          const ts=ten.map(function(t){ return bien&&bien[t]!==undefined?thamSo(bien[t]):null; });
          const kq=thichUng(function(){
            const mt=ts.map(function(f,i){ if(!f) throw taoLoi('mien','thiếu giá trị biến '+ten[i]); return f(); });
            return ham(mt);
          },n);
          return kq?dinhDang(kq.v,n,kq.yeu):null;
        });
      }
    };
  }
  function tinh(chuoi,bien,chuSo,hanMs){
    let bd;
    try{ bd=typeof chuoi==='string'?bienDich(chuoi,bien?Object.keys(bien):[]):chuoi; }
    catch(e){ if(e&&e.loai) return null; throw e; }
    if(!bd||typeof bd.tinh!=='function') return null;
    return bd.tinh(bien||{},chuSo,hanMs);
  }
  // hàm một biến thực hiện ở PB hiện hành: x (giá trị nội bộ) -> giá trị nội bộ
  function taoHam(f,tenBien){
    const ten=tenBien||'x';
    const bd=typeof f==='string'?bienDich(f,[ten]):f;
    if(!bd||!bd._ham) throw taoLoi('cuPhap','hàm không hợp lệ');
    if(bd.bien.length>1||(bd.bien.length===1&&bd.bien[0]!==ten)) throw taoLoi('mien','hàm chứa biến lạ: '+bd.bien.join(','));
    const ham=bd._ham, mt=[null];
    const g=function(x){ mt[0]=x; return ham(mt); };
    g.cay=bd.cay;
    return g;
  }
  function batThuc(v){                            // đòi giá trị thực
    if(v.t===2) throw taoLoi('so','giá trị phức');
    return v;
  }

  // =====================================================================
  // 10. SỐ DOUBLE-DOUBLE (≈ 31 chữ số) CHO TỔNG RẤT DÀI
  //     Mỗi hàm trả phần cao, phần thấp đặt vào biến ddL (không cấp phát bộ nhớ).
  // =====================================================================
  let ddL=0;
  const TACH=134217729;                                 // 2^27 + 1 (tách Veltkamp)
  function dd2Tong(a,b){ const s=a+b, bb=s-a; ddL=(a-(s-bb))+(b-bb); return s; }
  function dd2Tich(a,b){
    const p=a*b;
    let c=TACH*a; const ah=c-(c-a), al=a-ah;
    c=TACH*b; const bh=c-(c-b), bl=b-bh;
    ddL=((ah*bh-p)+ah*bl+al*bh)+al*bl;
    return p;
  }
  function ddCong(ah,al,bh,bl){
    let s=dd2Tong(ah,bh), e=ddL;
    const t=dd2Tong(al,bl), f=ddL;
    e+=t; const h=s+e; e=e-(h-s); e+=f; s=h+e; ddL=e-(s-h);
    return s;
  }
  function ddNhan(ah,al,bh,bl){ const p=dd2Tich(ah,bh), e=ddL+(ah*bl+al*bh), h=p+e; ddL=e-(h-p); return h; }
  function ddChia(ah,al,bh,bl){
    const q1=ah/bh;
    let ph=ddNhan(q1,0,bh,bl), pl=ddL, rh=ddCong(ah,al,-ph,-pl), rl=ddL;
    const q2=rh/bh;
    ph=ddNhan(q2,0,bh,bl); pl=ddL; rh=ddCong(rh,rl,-ph,-pl);
    const q3=rh/bh;
    const h=q1+q2; let l=q2-(h-q1); l+=q3;
    const s=h+l; ddL=l-(s-h);
    return s;
  }
  function ddCan(ah,al){
    if(!(ah>0)){ ddL=0; return (ah===0&&al===0)?0:NaN; }
    const s=Math.sqrt(ah), p=dd2Tich(s,s), pl=ddL;
    const c=ddCong(ah,al,-p,-pl)/(2*s), h=s+c;
    ddL=c-(h-s);
    return h;
  }
  // bảng hằng double-double, dựng một lần từ số chính xác cao
  let ddB=null;
  function ddTuF(f){ const h=fRaDouble(f), l=fRaDouble(fTru(f,fTuDouble(h))); return [h,l]; }
  function ddKhoiTao(){
    if(ddB) return;
    const cuPB=PB; PB=240;
    try{
      const b={};
      b.ln2=ddTuF(fLn2()); b.pi=ddTuF(fPi()); b.nuaPi=ddTuF(fNuaPi()); b.e=ddTuF(fExp(F1));
      b.ln10=ddTuF(fLn(fTuNguyen(10)));
      const hp=fNuaPi(), p1=fRaDouble(hp), r1=fTru(hp,fTuDouble(p1)), p2=fRaDouble(r1), r2=fTru(r1,fTuDouble(p2));
      b.P1=p1; b.P2=p2; b.P3=fRaDouble(r2);
      b.ngh=[]; b.ngl=[]; b.gth=[]; b.gtl=[];
      for(let n=0;n<=170;n++){
        const g=giaiThuaNguyen(n), gf=chuanF(g,0);
        const d=ddTuF(gf); b.gth.push(d[0]); b.gtl.push(d[1]);
        if(n<=32){ const v=ddTuF(fChia(F1,gf)); b.ngh.push(v[0]); b.ngl.push(v[1]); }   // 1/n!
      }
      ddB=b;
    } finally { PB=cuPB; }
  }
  function ddExp(xh,xl){
    if(!(xh<709&&xh>-740)){ ddL=0; return xh<=-740?0:NaN; }
    const k=Math.round(xh/ddB.ln2[0]);
    let rh=xh, rl=xl;
    if(k!==0){ const ph=ddNhan(k,0,ddB.ln2[0],ddB.ln2[1]), pl=ddL; rh=ddCong(xh,xl,-ph,-pl); rl=ddL; }
    rh/=512; rl/=512;
    const H=ddB.ngh, Lo=ddB.ngl;
    let ph=H[10], pl=Lo[10];
    for(let n=9;n>=1;n--){ ph=ddNhan(ph,pl,rh,rl); pl=ddL; ph=ddCong(ph,pl,H[n],Lo[n]); pl=ddL; }
    ph=ddNhan(ph,pl,rh,rl); pl=ddL;                      // p = e^r - 1
    for(let j=0;j<9;j++){                                // p <- 2p + p²
      const qh=ddNhan(ph,pl,ph,pl), ql=ddL;
      ph=ddCong(2*ph,2*pl,qh,ql); pl=ddL;
    }
    ph=ddCong(ph,pl,1,0); pl=ddL;
    if(k===0){ ddL=pl; return ph; }
    const k1=k>>1, s1=Math.pow(2,k1), s2=Math.pow(2,k-k1);
    ddL=pl*s1*s2;
    return ph*s1*s2;
  }
  function ddLn(xh,xl){
    if(!(xh>0)||!isFinite(xh)){ ddL=0; return NaN; }
    const y=Math.log(xh);
    const eh=ddExp(-y,0), el=ddL;
    const th=ddNhan(xh,xl,eh,el), tl=ddL;
    const sh=ddCong(th,tl,-1,0), sl=ddL;                // x·e^-y - 1, cỡ 1e-16
    return ddCong(y,0,sh-0.5*sh*sh,sl);
  }
  let ddSh=0,ddSl=0,ddCh=0,ddCl=0;                      // kết quả sin/cos
  function ddSinCos(xh,xl){
    if(!(Math.abs(xh)<1e15)){ ddSh=ddCh=NaN; return; }
    const k=Math.round(xh*0.6366197723675814);
    let rh=xh, rl=xl;
    if(k!==0){
      let ph=dd2Tich(k,ddB.P1), pl=ddL; rh=ddCong(xh,xl,-ph,-pl); rl=ddL;
      ph=dd2Tich(k,ddB.P2); pl=ddL; rh=ddCong(rh,rl,-ph,-pl); rl=ddL;
      rh=ddCong(rh,rl,-(k*ddB.P3),0); rl=ddL;
    }
    const zh=ddNhan(rh,rl,rh,rl), zl=ddL;               // r²
    const H=ddB.ngh, Lo=ddB.ngl;
    // sin r = r·(1 - z/3! + z²/5! - ...), cos r = 1 - z/2! + z²/4! - ...
    let sh=H[29], sl=Lo[29];
    for(let n=27;n>=1;n-=2){ sh=ddNhan(sh,sl,zh,zl); sl=ddL; sh=ddCong(-sh,-sl,H[n],Lo[n]); sl=ddL; }
    sh=ddNhan(sh,sl,rh,rl); sl=ddL;
    let ch=H[30], cl=Lo[30];
    for(let n=28;n>=0;n-=2){ ch=ddNhan(ch,cl,zh,zl); cl=ddL; ch=ddCong(-ch,-cl,H[n],Lo[n]); cl=ddL; }
    const q=((k%4)+4)%4;
    if(q===0){ ddSh=sh; ddSl=sl; ddCh=ch; ddCl=cl; }
    else if(q===1){ ddSh=ch; ddSl=cl; ddCh=-sh; ddCl=-sl; }
    else if(q===2){ ddSh=-sh; ddSl=-sl; ddCh=-ch; ddCl=-cl; }
    else { ddSh=-ch; ddSl=-cl; ddCh=sh; ddCl=sl; }
  }
  function ddAtan(xh,xl){
    if(xh!==xh){ ddL=0; return NaN; }
    const y=Math.atan(xh);
    ddSinCos(y,0);
    const sh=ddSh, sl=ddSl, ch=ddCh, cl=ddCl;
    let th=ddNhan(xh,xl,ch,cl), tl=ddL;
    const tuh=ddCong(th,tl,-sh,-sl), tul=ddL;           // x·cos y - sin y
    th=ddNhan(xh,xl,sh,sl); tl=ddL;
    const mh=ddCong(th,tl,ch,cl), ml=ddL;               // cos y + x·sin y
    const uh=ddChia(tuh,tul,mh,ml), ul=ddL;
    return ddCong(y,0,uh,ul);
  }
  function ddAsin(xh,xl){
    if(Math.abs(xh)===1&&xl===0){ ddL=xh*ddB.nuaPi[1]; return xh*ddB.nuaPi[0]; }
    const qh=ddNhan(xh,xl,xh,xl), ql=ddL;
    const th=ddCong(1,0,-qh,-ql), tl=ddL;
    if(!(th>0)){ ddL=0; return NaN; }
    const ch=ddCan(th,tl), cl=ddL;
    const rh=ddChia(xh,xl,ch,cl), rl=ddL;
    return ddAtan(rh,rl);
  }
  let ddSnh=0,ddSnl=0,ddCsh=0,ddCsl=0;                  // kết quả sinh/cosh
  function ddSinhCosh(xh,xl){
    const eh=ddExp(xh,xl), el=ddL;
    const ih=ddChia(1,0,eh,el), il=ddL;
    ddCsh=ddCong(eh,el,ih,il)*0.5; ddCsl=ddL*0.5;
    if(Math.abs(xh)<0.3){                               // chuỗi Taylor cho sinh để tránh triệt tiêu
      const zh=ddNhan(xh,xl,xh,xl), zl=ddL, H=ddB.ngh, Lo=ddB.ngl;
      let sh=H[25], sl=Lo[25];
      for(let n=23;n>=1;n-=2){ sh=ddNhan(sh,sl,zh,zl); sl=ddL; sh=ddCong(sh,sl,H[n],Lo[n]); sl=ddL; }
      ddSnh=ddNhan(sh,sl,xh,xl); ddSnl=ddL;
    } else { ddSnh=ddCong(eh,el,-ih,-il)*0.5; ddSnl=ddL*0.5; }
  }
  function ddCanBa(xh,xl){
    if(xh===0){ ddL=0; return 0; }
    const c=Math.cbrt(xh);
    const c2=dd2Tich(c,c), c2l=ddL;
    const c3=ddNhan(c2,c2l,c,0), c3l=ddL;
    const d=ddCong(c3,c3l,-xh,-xl)/(3*c*c), h=c-d;
    ddL=(c-h)-d;
    return h;
  }
  function ddLuyNguyen(xh,xl,n){
    let am=n<0; if(am) n=-n;
    let kh=1, kl=0, ch=xh, cl=xl;
    while(n>0){
      if(n&1){ kh=ddNhan(kh,kl,ch,cl); kl=ddL; }
      n>>=1;
      if(n>0){ ch=ddNhan(ch,cl,ch,cl); cl=ddL; }
    }
    if(am) return ddChia(1,0,kh,kl);
    ddL=kl; return kh;
  }
  function ddLuyThua(xh,xl,yh,yl){
    const nguyen=yl===0&&Number.isInteger(yh);
    if(nguyen&&Math.abs(yh)<=512) return ddLuyNguyen(xh,xl,yh);
    if(nguyen&&xl===0&&(xh===1||xh===-1)){ ddL=0; return (xh===1||yh%2===0)?1:-1; }
    if(xh>0){ const lh=ddLn(xh,xl), ll=ddL; const ph=ddNhan(lh,ll,yh,yl); return ddExp(ph,ddL); }
    if(xh<0&&nguyen){
      const lh=ddLn(-xh,-xl), ll=ddL; const ph=ddNhan(lh,ll,yh,yl);
      const eh=ddExp(ph,ddL);
      if(yh%2!==0){ ddL=-ddL; return -eh; }
      return eh;
    }
    ddL=0;
    return (xh===0&&xl===0&&yh>0)?0:NaN;
  }
  // biên dịch cây sang hàm double-double một biến: f(x) -> phần cao, ddL = phần thấp
  function dichDD(nut,ten){
    switch(nut.k){
      case 'q0': {
        const cuPB=PB; PB=240; let d; try{ d=ddTuF(qSangF(nut.v)); } finally{ PB=cuPB; }
        const h=d[0], l=d[1];
        if(!isFinite(h)) throw taoLoi('mien','hằng quá lớn cho double');
        return function(){ ddL=l; return h; };
      }
      case 'ngoac': return dichDD(nut.a,ten);
      case 'bien':
        if(nut.ten!==ten) throw taoLoi('mien','biến lạ');
        return function(x){ ddL=0; return x; };
      case 'hang': {
        if(nut.ten==='i') throw taoLoi('mien','double-double không hỗ trợ số phức');
        const d=nut.ten==='pi'?ddB.pi:ddB.e, h=d[0], l=d[1];
        return function(){ ddL=l; return h; };
      }
      case 'am': { const a=dichDD(nut.a,ten); return function(x){ const h=a(x); ddL=-ddL; return -h; }; }
      case 'gt': {
        const a=dichDD(nut.a,ten);
        return function(x){
          const h=a(x);
          if(ddL!==0||!Number.isInteger(h)||h<0||h>170){ ddL=0; return NaN; }
          ddL=ddB.gtl[h]; return ddB.gth[h];
        };
      }
      case '2': {
        const a=dichDD(nut.a,ten), b=dichDD(nut.b,ten);
        switch(nut.op){
          case '+': return function(x){ const ah=a(x), al=ddL, bh=b(x); return ddCong(ah,al,bh,ddL); };
          case '-': return function(x){ const ah=a(x), al=ddL, bh=b(x); return ddCong(ah,al,-bh,-ddL); };
          case '*': return function(x){ const ah=a(x), al=ddL, bh=b(x); return ddNhan(ah,al,bh,ddL); };
          case '/': return function(x){ const ah=a(x), al=ddL, bh=b(x); return ddChia(ah,al,bh,ddL); };
          default:
            if(nut.a.k==='hang'&&nut.a.ten==='e') return function(x){ const bh=b(x); return ddExp(bh,ddL); };
            return function(x){ const ah=a(x), al=ddL, bh=b(x); return ddLuyThua(ah,al,bh,ddL); };
        }
      }
      case 'ham': {
        if(nut.ds.length!==1) throw taoLoi('mien','double-double không hỗ trợ hàm '+nut.ten);
        const a=dichDD(nut.ds[0],ten);
        switch(nut.ten){
          case 'sqrt': return function(x){ const h=a(x); return ddCan(h,ddL); };
          case 'cbrt': return function(x){ const h=a(x); return ddCanBa(h,ddL); };
          case 'abs': return function(x){ const h=a(x); if(h<0){ ddL=-ddL; return -h; } return h; };
          case 'exp': return function(x){ const h=a(x); return ddExp(h,ddL); };
          case 'ln': return function(x){ const h=a(x); return ddLn(h,ddL); };
          case 'log': case 'log10': return function(x){ const h=a(x), lh=ddLn(h,ddL); return ddChia(lh,ddL,ddB.ln10[0],ddB.ln10[1]); };
          case 'sin': return function(x){ const h=a(x); ddSinCos(h,ddL); ddL=ddSl; return ddSh; };
          case 'cos': return function(x){ const h=a(x); ddSinCos(h,ddL); ddL=ddCl; return ddCh; };
          case 'tan': return function(x){ const h=a(x); ddSinCos(h,ddL); return ddChia(ddSh,ddSl,ddCh,ddCl); };
          case 'atan': case 'arctan': return function(x){ const h=a(x); return ddAtan(h,ddL); };
          case 'asin': case 'arcsin': return function(x){ const h=a(x); return ddAsin(h,ddL); };
          case 'acos': case 'arccos': return function(x){ const h=a(x), s=ddAsin(h,ddL); return ddCong(ddB.nuaPi[0],ddB.nuaPi[1],-s,-ddL); };
          case 'sinh': return function(x){ const h=a(x); ddSinhCosh(h,ddL); ddL=ddSnl; return ddSnh; };
          case 'cosh': return function(x){ const h=a(x); ddSinhCosh(h,ddL); ddL=ddCsl; return ddCsh; };
          case 'tanh': return function(x){ const h=a(x); ddSinhCosh(h,ddL); return ddChia(ddSnh,ddSnl,ddCsh,ddCsl); };
        }
        throw taoLoi('mien','double-double không hỗ trợ hàm '+nut.ten);
      }
    }
    throw taoLoi('cuPhap','nút lạ');
  }

  // =====================================================================
  // 11. API 2: tong — Σ_{k=a}^{b} f(k)
  // =====================================================================
  function docNguyen(x){                               // tham số nguyên (số hoặc biểu thức) -> BigInt
    const cu=PB; datPB(256);
    try{
      const v=thamSo(x)();
      if(!(v.t===0&&v.d===1n)) throw taoLoi('mien','cận tổng phải là số nguyên');
      return v.n;
    } finally { datPB(cu); }
  }
  function soChuSoKhop(a,b){                            // số chữ số thập phân khớp giữa hai số thực (ước lượng)
    const d=rTru(a,b);
    if(rDau(d)===0) return 999;
    if(rDau(b)===0) return 0;
    return Math.floor((rDinh(b)-rDinh(d))*LOG10_2);
  }
  function tongDD(g,cay,ten,a,b,n){
    ddKhoiTao();
    const fd=dichDD(cay,ten);
    const N=b-a+1;
    let sh=0, sl=0, tongTT=0;
    for(let k=a;k<=b;k++){
      const th=fd(k), tl=ddL;
      if(th!==th||th===Infinity||th===-Infinity) return null;
      sh=ddCong(sh,sl,th,tl); sl=ddL;
      tongTT+=th<0?-th:th;
      if((k&8191)===0) kiemHan();
    }
    if(!isFinite(sh)||!isFinite(tongTT)) return null;
    // --- tự đo sai số: so một mẫu số hạng với giá trị chính xác cao ---
    const chon=[];
    for(let j=0;j<24&&j<N;j++) chon.push(a+j);
    for(let j=0;j<8&&j<N;j++) chon.push(b-j);
    const soTang=160; let hat=12345;
    for(let j=0;j<soTang;j++){
      hat=(hat*1103515245+12345)%2147483648;
      chon.push(a+Math.min(N-1,Math.floor((j+hat/2147483648)*N/soTang)));
    }
    const tb=tongTT/N;
    let roMax=0, dem=0;
    for(let j=0;j<chon.length;j++){
      kiemHan();
      const k=chon[j], qk=qNguyen(k);
      const kq=thichUng(function(){ return batThuc(g(qk)); },34,2000);
      if(!kq) continue;
      const th=fd(k), tl=ddL;
      datPB(240);
      const sai=Math.abs(fRaDouble(sangF(rTru(rCong(fTuDouble(th),tl===0?Q0:fTuDouble(tl)),kq.v))));
      const lon=Math.max(Math.abs(th),tb);
      if(lon>0) roMax=Math.max(roMax,sai/lon);
      else if(sai>0) return null;
      dem++;
    }
    if(dem<chon.length/2) return null;
    const saiSo=4*roMax*tongTT+tongTT*N*2.5e-32+Math.abs(sh)*1e-31;
    if(sh===0||!(saiSo<Math.abs(sh))) return null;
    let tin=Math.floor(-Math.log10(saiSo/Math.abs(sh)));
    tin=Math.min(tin,n,30);
    if(tin<6) return null;
    datPB(240);
    const S=fCong(fTuDouble(sh),fTuDouble(sl));
    return {s:dinhDangThuc(S,Math.min(n,tin+2,31)),chuSoTin:tin,cach:'double-double'};
  }
  function tong(f,tenBien,a,b,chuSo,hanMs){
    const n=chuanChuSo(chuSo,30), ten=tenBien||'k';
    return chayCoHan(hanMs,function(){
      const g=taoHam(f,ten);
      const A=docNguyen(a), B=docNguyen(b);
      if(B<A) return {s:'0',chuSoTin:n,cach:'rong'};
      if(B-A>200000000n||triTuyet(A)>9000000000000000n||triTuyet(B)>9000000000000000n) return null;
      const an=Number(A), bn=Number(B), N=bn-an+1;
      const batDau=Date.now(), conLai=hanChot-batDau;
      // ước lượng thời gian cho cách chính xác cao
      datPB(Math.ceil((n+2)*LOG2_10)+34);
      let uoc;
      try{
        let dem=0, t1=Date.now();
        while(dem<N&&dem<60&&Date.now()-t1<6){ g(qNguyen(an+dem%N)); dem++; }                   // làm nóng
        t1=Date.now(); dem=0;
        while(dem<400&&dem<N&&Date.now()-t1<15){ g(qNguyen(an+Math.floor(dem*(N-1)/399))); dem++; }
        uoc=(Date.now()-t1+0.01)/Math.max(dem,1)*N*2.4;
      } catch(e){ if(e.loai==='han') throw e; uoc=0; }
      function cachCao(){
        const kq=thichUng(function(){
          let s=Q0;
          for(let k=an;k<=bn;k++){ s=vCong(s,g(qNguyen(k))); if((k&127)===0) kiemHan(); }
          return s;
        },n);
        return kq?{s:dinhDang(kq.v,n,kq.yeu),chuSoTin:n,cach:'chinh-xac-cao'}:null;
      }
      function cachDD(){ try{ return tongDD(g,g.cay,ten,an,bn,n); }catch(e){ if(e.loai==='han') throw e; return null; } }
      function cachCaoCoHan(tyLe){                      // chạy cách chính xác cao trong một phần thời gian còn lại
        const giuHan=hanChot;
        hanChot=Math.min(giuHan,Date.now()+tyLe*(giuHan-Date.now()));
        try{ return cachCao(); }
        catch(e){ if(e.loai!=='han') throw e; return null; }
        finally{ hanChot=giuHan; }
      }
      if(N<=2000){
        const kq=cachCaoCoHan(0.7);
        return kq||cachDD();
      }
      // tổng dài: double-double trước (nhanh, ~28-30 chữ số, có tự đo sai số)
      const kqDD=cachDD();
      if(kqDD&&kqDD.chuSoTin>=n) return kqDD;
      if(uoc<=0.6*(hanChot-Date.now())||!kqDD){
        const kq=cachCaoCoHan(kqDD?0.85:1);
        if(kq) return kq;
      }
      return kqDD;
    });
  }

  // =====================================================================
  // 12. API 3: nghiem — nghiệm thực của f(x) = 0
  // =====================================================================
  function nghiem(f,tenBien,x0,lo,hi,chuSo,hanMs){
    const n=chuanChuSo(chuSo,30);
    return chayCoHan(hanMs,function(){
      const g=taoHam(f,tenBien||'x');
      const coKhoang=lo!==undefined&&lo!==null&&hi!==undefined&&hi!==null;
      const tLo=coKhoang?thamSo(lo):null, tHi=coKhoang?thamSo(hi):null;
      const tX0=(x0!==undefined&&x0!==null)?thamSo(x0):null;
      if(!coKhoang&&!tX0) return null;
      const tb=Math.ceil((n+2)*LOG2_10)+2;
      function giaTri(x){                               // giá trị thực hoặc null
        try{ const v=g(x); return v.t===2?null:v; }
        catch(e){ if(e.loai==='han') throw e; return null; }
      }
      function dau(x){ const v=giaTri(x); return v===null?NaN:rDau(v); }
      function laNghiemDung(x){ const v=giaTri(x); return v!==null&&v.t===0&&v.n===0n; }
      function chiaDoi(a,b,sa){                         // f(a), f(b) trái dấu; chạy tới hết độ chính xác làm việc
        a=sangF(a); b=sangF(b);
        for(let it=0;it<3*PB+300;it++){
          if((it&15)===0) kiemHan();
          const m=fNhan2k(fCong(a,b),-1);
          const rong=fTru(b,a);
          if(rong.m===0n||m.m===0n||dinhF(rong)<=dinhF(m)-PB+4) return m;
          const sm=dau(m);
          if(sm!==sm) return null;
          if(sm===0) return m;
          if(sm===sa) a=m; else b=m;
        }
        return fNhan2k(fCong(a,b),-1);
      }
      // quét [a,b] tìm chỗ đổi dấu; có thể thu hẹp dần quanh điểm |f| nhỏ nhất (hai nghiệm sát nhau)
      function quet(a,b,gan,sau){
        const M=sau===0?256:64, rong=rTru(b,a);
        const xs=[], ss=[], vs=[];
        for(let j=0;j<=M;j++){
          const x=rCong(a,rChia(rNhan(rong,qNguyen(j)),qNguyen(M)));
          const v=giaTri(x);
          xs.push(x); vs.push(v); ss.push(v===null?NaN:rDau(v));
          if(v!==null&&v.t===0&&v.n===0n) return {dung:x};
        }
        let tot=-1, totKc=null;
        for(let j=0;j<M;j++){
          if(ss[j]*ss[j+1]<0){
            if(gan===null){ tot=j; break; }
            const kc=rTriTuyet(rTru(rNhan(rCong(xs[j],xs[j+1]),QNUA),gan));
            if(tot<0||rSoSanh(kc,totKc)<0){ tot=j; totKc=kc; }
          }
        }
        if(tot>=0) return {a:xs[tot],b:xs[tot+1],sa:ss[tot]};
        if(sau>=14) return null;
        // không đổi dấu: tìm cực tiểu địa phương của |f| rồi phóng to
        let jm=-1, vm=null;
        for(let j=1;j<M;j++){
          if(vs[j]===null||vs[j-1]===null||vs[j+1]===null) continue;
          const t=rTriTuyet(vs[j]);
          if(rSoSanh(t,rTriTuyet(vs[j-1]))<=0&&rSoSanh(t,rTriTuyet(vs[j+1]))<=0&&(vm===null||rSoSanh(t,vm)<0)){ jm=j; vm=t; }
        }
        if(jm<0) return null;
        kiemHan();
        return quet(xs[jm-1],xs[jm+1],gan,sau+1);
      }
      function timTuX0(x){                              // Newton với đạo hàm sai phân trung tâm
        x=sangF(x);
        for(let it=0;it<80;it++){
          const v=giaTri(x);
          if(v===null) return null;
          if(rDau(v)===0) return x;
          const tyLe=x.m===0n?0:dinhF(x);
          const h={t:1,m:1n,e:tyLe-Math.floor(PB/3)};
          const v1=giaTri(fCong(x,h)), v2=giaTri(fTru(x,h));
          if(v1===null||v2===null) return null;
          const dh=rChia(rTru(v1,v2),fNhan2k(h,1));
          if(rDau(dh)===0) return null;
          const buoc=sangF(rChia(v,dh));
          const xm=fTru(x,buoc);
          if(buoc.m===0n||(xm.m!==0n&&dinhF(buoc)<dinhF(xm)-Math.floor(PB/2))){ return xm; }
          x=xm;
        }
        return null;
      }
      function ungVien(){
        let a=coKhoang?tLo():null, b=coKhoang?tHi():null;
        const xg=tX0?batThuc(tX0()):null;
        if(coKhoang){
          a=batThuc(a); b=batThuc(b);
          if(rSoSanh(a,b)>0){ const t=a; a=b; b=t; }
          if(laNghiemDung(a)) return {dung:a};
          if(laNghiemDung(b)) return {dung:b};
          if(rDau(a)<0&&rDau(b)>0&&laNghiemDung(Q0)) return {dung:Q0};
          const sa=dau(a), sb=dau(b);
          if(sa*sb<0){ const c=chiaDoi(a,b,sa); return c?{x:c}:null; }
          const q=quet(a,b,xg,0);
          if(!q) return null;
          if(q.dung) return q;
          const c=chiaDoi(q.a,q.b,q.sa);
          return c?{x:c}:null;
        }
        if(laNghiemDung(xg)) return {dung:xg};
        const c=timTuX0(xg);
        if(c!==null) return {x:c,newton:true};
        return doKhoang(xg);
      }
      function doKhoang(xg){                            // dò khoảng đổi dấu nở dần quanh x0
        const x=sangF(xg);
        let buoc=fNhan2k(x.m===0n?F1:{t:1,m:1n,e:dinhF(x)},-6);
        let tr=x, ph=x, st=dau(x), sp=st;
        for(let j=0;j<120;j++){
          kiemHan();
          const p2=fCong(ph,buoc), s2=dau(p2);
          if(sp*s2<0){ const c=chiaDoi(ph,p2,sp); return c?{x:c}:null; }
          if(s2===s2){ ph=p2; sp=s2; }
          const t2=fTru(tr,buoc), s3=dau(t2);
          if(st*s3<0){ const c=chiaDoi(t2,tr,s3); return c?{x:c}:null; }
          if(s3===s3){ tr=t2; st=s3; }
          buoc=fNhan(buoc,{t:1,m:3n,e:-1});
        }
        return null;
      }
      // xác nhận: f đổi dấu trên [c-δ, c+δ], |f| tăng khi ra xa (không phải cực điểm), dấu tin được
      function xacNhan(c,P){
        if(c.m===0n) return false;
        const P2=2*P+64;
        function giaTriChac(x){                         // giá trị có dấu tin được (tính ở hai độ chính xác)
          datPB(P2); const v1=giaTri(x);
          datPB(P2+64); const v2=giaTri(x);
          if(v1===null||v2===null||rDau(v1)===0||rDau(v2)===0) return null;
          return khopThuc(v1,v2,6)?v2:null;
        }
        datPB(P2);
        const del={t:1,m:1n,e:dinhF(c)-tb};
        const l1=giaTriChac(fTru(c,del)), r1=giaTriChac(fCong(c,del));
        if(!l1||!r1||rDau(l1)*rDau(r1)>=0) return false;
        const del2=fNhan2k(del,1);
        const l2=giaTriChac(fTru(c,del2)), r2=giaTriChac(fCong(c,del2));
        if(!l2||!r2) return false;
        datPB(P2);
        if(rSoSanh(rTriTuyet(l2),rTriTuyet(l1))<=0||rSoSanh(rTriTuyet(r2),rTriTuyet(r1))<=0){
          if(rSoSanh(rTriTuyet(l2),rTriTuyet(l1))<0&&rSoSanh(rTriTuyet(r2),rTriTuyet(r1))<0) laCuc=true;   // |f| giảm khi ra xa: cực điểm
          return false;
        }
        if(coKhoang){
          const a=batThuc(tLo()), b=batThuc(tHi());
          const lo2=rSoSanh(a,b)<=0?a:b, hi2=rSoSanh(a,b)<=0?b:a;
          if(rSoSanh(fCong(c,del),lo2)<0||rSoSanh(fTru(c,del),hi2)>0) return false;
        }
        return true;
      }
      let laCuc=false;
      for(let P=tb+48;P<=TRAN_BIT;P*=2){
        kiemHan();
        if(laCuc) return null;
        datPB(P);
        const uv=ungVien();
        if(uv===null){ if(P>4*(tb+48)) return null; continue; }
        if(uv.dung) return dinhDangThuc(uv.dung,n);
        const c=uv.x;
        if(c.m===0n||dinhF(c)<-2*tb){                   // ứng viên co về 0: chỉ nhận nếu f(0) = 0 đúng tuyệt đối
          if(laNghiemDung(Q0)) return '0';
        }
        if(xacNhan(c,P)){ datPB(P); return dinhDangThuc(c,n); }
        if(uv.newton){                                  // Newton lạc sang chỗ không phải nghiệm: thử dò khoảng
          datPB(P);
          const dk=doKhoang(batThuc(tX0()));
          if(dk&&dk.x&&xacNhan(dk.x,P)){ datPB(P); return dinhDangThuc(dk.x,n); }
        }
      }
      return null;
    });
  }

  // =====================================================================
  // 13. API 4: daoHam — sai phân trung tâm + ngoại suy Richardson, thích ứng
  // =====================================================================
  function daoHam(f,tenBien,x0,bac,chuSo,hanMs){
    const n=chuanChuSo(chuSo,30);
    const cap=(bac===undefined||bac===null)?1:Math.floor(Number(bac));
    if(!(cap>=0&&cap<=40)) return null;
    return chayCoHan(hanMs,function(){
      const g=taoHam(f,tenBien||'x'), tX=thamSo(x0);
      if(cap===0){ const kq=thichUng(function(){ return g(tX()); },n); return kq?dinhDang(kq.v,n,kq.yeu):null; }
      const tb=Math.ceil((n+2)*LOG2_10)+2, K=6;
      const nhiThuc=[]; for(let j=0;j<=cap;j++) nhiThuc.push(qTho((giaiThuaNguyen(cap)/(giaiThuaNguyen(j)*giaiThuaNguyen(cap-j)))*(j%2?-1n:1n),1n));
      function chay(q,P){
        datPB(P);
        const x=batThuc(tX());
        const tyLe=rDau(x)===0?0:rDinh(x);
        const T=[]; let lonF=-Infinity;
        for(let i=0;i<K;i++){
          kiemHan();
          const mu=tyLe-q-i;                            // h = 2^mu (riêng bậc lẻ dùng nửa bước: 2^(mu-1))
          let s=Q0;
          for(let j=0;j<=cap;j++){
            const he=cap-2*j;                           // điểm x + (cap/2 - j)·h = x + he·2^(mu-1)
            const xj=he===0?x:rCong(x,qLuyThua2(BigInt(he),mu-1));
            const fj=batThuc(g(xj));
            if(rDau(fj)!==0&&rDinh(fj)>lonF) lonF=rDinh(fj);
            s=rCong(s,rNhan(nhiThuc[j],fj));
          }
          let d=rNhan(s,qLuyThua2(1n,-mu*cap));         // chia cho h^cap
          const hang=[d];
          for(let j=1;j<=i;j++){
            const truoc=hang[j-1], tren=T[i-1][j-1];
            hang.push(rCong(truoc,rChia(rTru(truoc,tren),qNguyen((1n<<BigInt(2*j))-1n))));
          }
          T.push(hang);
        }
        return {v:T[K-1][K-1],thang:lonF-cap*(tyLe-q)};   // thang: cỡ tự nhiên |f|/h^cap (theo số mũ 2)
      }
      // sai phân tiến/lùi bậc cap với bước h: hàm trơn thì độ lệch tiến–lùi co theo h; có gãy khúc thì không
      function lechHaiPhia(w,P){
        datPB(P);
        const x=batThuc(tX()), tyLe=rDau(x)===0?0:rDinh(x), mu=tyLe-w;
        let st=Q0, sl=Q0;
        for(let j=0;j<=cap;j++){
          const he=nhiThuc[j];                          // (-1)^j C(cap,j)
          st=rCong(st,rNhan(he,batThuc(g(rCong(x,qLuyThua2(BigInt(cap-j),mu))))));
          sl=rCong(sl,rNhan(he,batThuc(g(rTru(x,qLuyThua2(BigInt(j),mu))))));
        }
        return rTriTuyet(rNhan(rTru(st,sl),qLuyThua2(1n,-mu*cap)));
      }
      function tronHaiPhia(P,v,thang){
        const m1=lechHaiPhia(24,P+cap*40), m2=lechHaiPhia(28,P+cap*40);
        if(rDau(m2)===0) return true;
        // độ lệch chỉ ở mức nhiễu làm tròn so với chính đạo hàm / thang tự nhiên của hàm: coi là trơn
        const moc=Math.max(rDau(v)!==0?rDinh(v):-Infinity,thang);
        if(rDinh(m2)<moc-tb+2) return true;
        if(rDau(m1)===0) return false;
        return rSoSanh(rNhan(m2,qNguyen(4)),m1)<=0;
      }
      let q=12, P=tb+cap*(q+K+2)+56, truoc=null;
      function laKhongSo(o){ return rDau(o.v)===0||rDinh(o.v)<o.thang-3*tb; }
      for(let lan=0;lan<7&&P<=TRAN_BIT;lan++){
        let o=null;
        try{ o=chay(q,P); }catch(e){ if(e.loai!=='so') throw e; }
        if(o!==null&&truoc!==null){
          const v=o.v, vt=truoc.v;
          // đạo hàm bằng 0: không thể khớp tương đối; chỉ nhận "0" sau khi đã tăng độ chính xác mà giá trị vẫn
          // chỉ là nhiễu (nhỏ hơn ~10^-(3·chuSo) lần thang tự nhiên |f|/h^bậc) ở cả hai lần chạy liên tiếp
          const laKhong=lan>=3&&laKhongSo(o)&&laKhongSo(truoc);
          if((v.t===0&&vt.t===0&&v.n===vt.n&&v.d===vt.d)||khopThuc(vt,v,tb)||laKhong){
            let tron=false;
            try{ tron=tronHaiPhia(P,laKhong?Q0:v,o.thang); }catch(e){ if(e.loai==='han') throw e; }
            if(!tron) return null;
            datPB(P);
            return laKhong?'0':dinhDangThuc(v,n);
          }
        }
        truoc=o;
        if(lan===0){ q+=3; P+=cap*3+64; }
        else { q+=8; P=2*P+cap*8; }
      }
      return null;
    });
  }
  function qLuyThua2(n,mu){ return mu>=0?qTho(n<<BigInt(mu),1n):qDung(n,1n<<BigInt(-mu)); }

  // =====================================================================
  // 14. API 5: tichPhan — cầu phương tanh-sinh (mũ kép) ở độ chính xác cao
  // =====================================================================
  function laVoCuc(x){
    if(x===Infinity) return 1;
    if(x===-Infinity) return -1;
    if(typeof x==='string'){
      const s=x.replace(/\s+/g,'').toLowerCase().replace('∞','inf');
      if(/^\+?(inf|infinity|oo)$/.test(s)) return 1;
      if(/^-(inf|infinity|oo)$/.test(s)) return -1;
    }
    return 0;
  }
  // Bộ cầu phương: các "mảnh" {loai:0 hữu hạn [a,b] | 1: [a,+inf) | 2: (-inf,b], dau}
  // muc(): thêm một mức (bước h giảm nửa) và trả ước lượng tích phân hiện thời.
  function taoBoCauPhuong(g,manh,P,tb,h0){
    datPB(P);
    const pi=fPi();
    const M=manh.map(function(m){
      const o={loai:m.loai,dau:m.dau,a:m.a?batThuc(m.a()):null,b:m.b?batThuc(m.b()):null,S:Q0,lon:-Infinity,
               tmax:[null,null],xong:[false,false],nho:[0,0],cuoi:[null,null]};
      if(o.loai===0) o.rong=rTru(o.b,o.a);
      return o;
    });
    const bo={thieuP:false,soNut:0};
    let muc=-1;
    function nut(t){                                    // t>0: trả [q, D] với q = 1/(1+e^{π sinh t}), D = π·cosh t·q(1-q)
      const et=rExp(t), it=rChia(Q1,et);
      const sh=rNhan(rTru(et,it),QNUA), ch=rNhan(rCong(et,it),QNUA);
      const E=fExp(sangF(rNhan(pi,sh)));
      const q=fChia(F1,fCong(F1,E));
      return [q,rNhan(rNhan(pi,ch),rNhan(q,rTru(Q1,q)))];
    }
    function giaTri(x){
      try{ const v=g(x); return v.t===2?null:v; }
      catch(e){ if(e.loai==='han') throw e; return null; }
    }
    // đóng góp của một nút ở phía ben (0: gần đầu trái/u=q, 1: gần đầu phải/u=1-q) cho mảnh o; null nếu f không tính được
    function dongGop(o,ben,q,D){
      let x, he;
      if(o.loai===0){ x=ben===0?rCong(o.a,rNhan(o.rong,q)):rTru(o.b,rNhan(o.rong,q)); he=rNhan(D,o.rong); }
      else {
        const mq=rTru(Q1,q);
        const lech=ben===0?rChia(q,mq):rChia(mq,q);     // u/(1-u)
        const mau=ben===0?mq:q;
        x=o.loai===1?rCong(o.a,lech):rTru(o.b,lech);
        he=rChia(D,rNhan(mau,mau));
      }
      const v=giaTri(x);
      if(v===null) return null;
      return rNhan(v,he);
    }
    function ghiNhan(o,so){
      o.S=rCong(o.S,so);
      if(rDau(so)!==0){ const d=rDinh(so); if(d>o.lon) o.lon=d; }
    }
    bo.muc=function(){
      datPB(P);
      muc++;
      const h=muc===0?h0:rChia(h0,qLuyThua2(1n,muc));
      if(muc===0){
        // nút giữa
        for(const o of M){
          const D0=rNhan(pi,qTho(1n,4n));
          const so=dongGop(o,0,QNUA,D0);
          if(so===null){ bo.loiGiua=true; return null; }
          ghiNhan(o,so); bo.soNut++;
        }
        for(let j=1;j<4000;j++){
          if((j&7)===0) kiemHan();
          let con=false;
          for(const o of M) if(!o.xong[0]||!o.xong[1]) con=true;
          if(!con) break;
          const t=rNhan(h,qNguyen(j)), nd=nut(t), q=nd[0], D=nd[1];
          if(q.m===0n){ for(const o of M){ o.xong[0]=o.xong[1]=true; } break; }
          const dq=dinhF(q);
          for(const o of M) for(let ben=0;ben<2;ben++){
            if(o.xong[ben]) continue;
            // phía tiến ra vô cùng, hoặc đầu mút đúng bằng 0 (x = độ rộng·q giữ nguyên độ chính xác tương đối):
            // không bị giới hạn phân giải, cho phép tiến rất sát
            const tuDo=(o.loai!==0&&ben===1)||(o.loai===0&&rLaKhongDung(ben===0?o.a:o.b));
            if(dq<(tuDo?-64*P:-(P-12))){             // hết khả năng phân giải điểm sát đầu mút
              o.xong[ben]=true;
              if(o.nho[ben]<1){                         // số hạng cuối cùng lấy được vẫn chưa nhỏ
                bo.thieuP=true;
                if(o.cuoi[ben]!==null&&o.cuoi[ben]>=o.lon-1) bo.phanKy=true;   // số hạng không hề giảm khi tới sát đầu mút
              }
              continue;
            }
            const so=dongGop(o,ben,q,D);
            if(so===null){ o.xong[ben]=true; bo.thieuP=true; continue; }
            ghiNhan(o,so); bo.soNut++;
            o.tmax[ben]=t; o.cuoi[ben]=rDau(so)===0?-Infinity:rDinh(so);
            if(rDau(so)===0||rDinh(so)<o.lon-tb-16){ if(++o.nho[ben]>=3) o.xong[ben]=true; }
            else o.nho[ben]=0;
          }
        }
      } else {
        for(let j=1;j<4000000;j+=2){
          if((j&15)===1) kiemHan();
          const t=rNhan(h,qNguyen(j));
          let con=false, nd=null;
          for(const o of M) for(let ben=0;ben<2;ben++){
            if(o.tmax[ben]===null||rSoSanh(t,o.tmax[ben])>0) continue;
            con=true;
            if(nd===null) nd=nut(t);
            const so=dongGop(o,ben,nd[0],nd[1]);
            if(so===null) throw taoLoi('so','hàm không tính được tại nút trong');
            ghiNhan(o,so); bo.soNut++;
          }
          if(!con) break;
        }
      }
      let I=Q0;
      for(const o of M){ const p=rNhan(o.S,h); I=o.dau<0?rTru(I,p):rCong(I,p); }
      return I;
    };
    return bo;
  }
  function tichPhan(f,tenBien,a,b,chuSo,hanMs){
    const n=chuanChuSo(chuSo,30);
    let tot=null;                                       // kết quả tốt nhất đã có {v, cs}
    const kq=chayCoHan(hanMs,function(){
      const g=taoHam(f,tenBien||'x');
      const va=laVoCuc(a), vb=laVoCuc(b);
      let manh;
      const khong=function(){ return Q0; };
      if(!va&&!vb){
        const ta=thamSo(a), tbb=thamSo(b);
        datPB(200);
        const c=rSoSanh(batThuc(ta()),batThuc(tbb()));
        if(c===0&&ta().t===0&&tbb().t===0) return {s:'0',chuSoTin:n};
        manh=c<=0?[{loai:0,a:ta,b:tbb,dau:1}]:[{loai:0,a:tbb,b:ta,dau:-1}];
      }
      else if(!va) manh=vb>0?[{loai:1,a:thamSo(a),dau:1}]:[{loai:2,b:thamSo(a),dau:-1}];
      else if(!vb) manh=va<0?[{loai:2,b:thamSo(b),dau:1}]:[{loai:1,a:thamSo(b),dau:-1}];
      else if(va===vb) return null;
      else manh=[{loai:2,b:khong,dau:-va},{loai:1,a:khong,dau:-va}];
      const tb=Math.ceil((n+2)*LOG2_10)+2;
      function ghi(v,cs){ if(tot===null||cs>=tot.cs) tot={v:v,cs:cs}; }
      try{
        let daTach=false, P=tb+48, vong=0, cuoiVongTruoc=null;
        while(P<=TRAN_BIT&&vong<5){
          const bo=taoBoCauPhuong(g,manh,P,tb,QNUA);
          // thieu: chưa tới đủ sát đầu mút (kỳ dị mạnh) -> sai số cắt đuôi không lộ ra khi so hai bước h,
          // chỉ được tin phần khớp giữa hai vòng độ chính xác khác nhau
          let truoc=null, V=null, lamLai=false, hienTai=null, thieu=false, csH=-1;
          for(let m=0;m<=12;m++){
            let I;
            try{ I=bo.muc(); }
            catch(e){ if(e.loai==='so'){ break; } throw e; }
            if(I===null){                               // nút giữa không tính được: tách đôi các mảnh hữu hạn
              if(daTach) return null;
              daTach=true;
              const moi=[];
              manh.forEach(function(mm){
                if(mm.loai!==0){ moi.push(mm); return; }
                const giua=function(){ return rNhan(rCong(batThuc(mm.a()),batThuc(mm.b())),QNUA); };
                moi.push({loai:0,a:mm.a,b:giua,dau:mm.dau}); moi.push({loai:0,a:giua,b:mm.b,dau:mm.dau});
              });
              manh=moi; lamLai=true; break;
            }
            datPB(P);
            if(bo.phanKy&&vong>=1) return null;         // dấu hiệu tích phân phân kỳ tại đầu mút
            if(bo.thieuP) thieu=true;
            hienTai=I;
            if(V!==null&&!thieu){
              const cs=soChuSoKhop(I,V);
              ghi(V,cs);
              if(cs>=n+1&&khopThuc(I,V,tb)) return {s:dinhDangThuc(V,n),chuSoTin:n};
            }
            if(truoc!==null){
              const cs=soChuSoKhop(truoc,I);
              if(V===null&&!thieu) ghi(I,cs);
              if(V===null&&m>=2&&(cs*LOG2_10>=tb/2+8||cs>=999)){
                // kiểm chứng độc lập: bước h khác (3/4), độ chính xác khác
                const h=rChia(QNUA,qLuyThua2(1n,m));
                const bo2=taoBoCauPhuong(g,manh,P+64,tb,rNhan(h,qTho(3n,4n)));
                let V2=null;
                try{ V2=bo2.muc(); }catch(e){ if(e.loai!=='so') throw e; }
                datPB(P);
                if(bo2.thieuP) thieu=true;
                if(V2!==null){
                  V=V2;
                  const cs2=soChuSoKhop(I,V);
                  csH=cs2;
                  if(!thieu){
                    ghi(V,cs2);
                    if(cs2>=n+1&&khopThuc(I,V,tb)) return {s:dinhDangThuc(V,n),chuSoTin:n};
                  }
                }
                if(thieu) break;                        // cần thêm độ chính xác để tới sát đầu mút
              }
            }
            truoc=I;
          }
          if(lamLai) continue;
          if(thieu&&V!==null){                          // vòng này đã hội tụ theo h (csH), còn sai số cắt đuôi
            datPB(P);
            if(cuoiVongTruoc!==null){
              const cs=Math.min(soChuSoKhop(cuoiVongTruoc.v,V),csH,cuoiVongTruoc.csH);
              ghi(V,cs);
              if(cs>=n+1) return {s:dinhDangThuc(V,n),chuSoTin:n};
            }
            cuoiVongTruoc={v:V,csH:csH};
          }
          P=2*P+32; vong++;
        }
      } catch(e){ if(!(e&&e.loai==='han')) throw e; }
      return undefined;
    });
    if(kq!==undefined&&kq!==null) return kq;
    if(kq===null&&tot===null) return null;
    if(tot!==null&&tot.cs>=6){
      const cs=Math.min(n,tot.cs-1);
      try{ datPB(Math.ceil(cs*LOG2_10)+64); return {s:dinhDangThuc(tot.v,cs+1),chuSoTin:cs}; }catch(e){ return null; }
    }
    return null;
  }

  // =====================================================================
  // 15. API 6: gioiHan — giới hạn số bằng ngoại suy Richardson + Wynn trên dãy h = 2^-j
  // =====================================================================
  function gioiHan(f,tenBien,x0,chuSo,hanMs){
    const n=chuanChuSo(chuSo,25);
    return chayCoHan(hanMs,function(){
      const g=taoHam(f,tenBien||'x');
      const vc=laVoCuc(x0), tX=vc?null:thamSo(x0);
      const tb=Math.ceil((n+2)*LOG2_10)+2;
      function chay(huong,j0,nd,P){                    // huong: +1 (phải / +inf), -1 (trái / -inf)
        datPB(P);
        const xg=vc?null:batThuc(tX());
        const G=[];
        for(let j=0;j<=nd;j++){
          const x=vc?qLuyThua2(BigInt(huong),j0+j):rCong(xg,qLuyThua2(BigInt(huong),-(j0+j)));
          let v;
          try{ v=g(x); }catch(e){ if(e.loai==='han') throw e; return null; }
          if(v.t===2) return null;
          G.push(v);
        }
        kiemHan();
        // dãy thô phải thực sự co lại
        const D=[]; let moiKhong=true;
        for(let j=0;j<nd;j++){ const d=rTriTuyet(rTru(G[j+1],G[j])); D.push(d); if(rDau(d)!==0) moiKhong=false; }
        let tyLe=rTriTuyet(G[0]); if(rSoSanh(D[0],tyLe)>0) tyLe=D[0];
        if(moiKhong) return {R:G[nd],W:G[nd],tyLe:tyLe};
        if(rSoSanh(rNhan(D[nd-1],qNguyen(16)),D[0])>0) return null;
        for(let j=Math.floor(nd/2);j<nd-1;j++){
          if(rDau(D[j+1])===0||(rDau(G[nd])!==0&&rDinh(D[j+1])<rDinh(G[nd])-(P-24))) continue;   // đã tới mức nhiễu
          if(rSoSanh(D[j+1],rNhan(D[j],qTho(21n,20n)))>0) return null;
        }
        const bien=rNhan(D[nd-1],qNguyen(16));          // ước lượng phải nằm gần phần tử cuối
        function hopLe(v){ return v!==null&&rSoSanh(rTriTuyet(rTru(v,G[nd])),bien)<=0; }
        // Richardson (giả thiết khai triển theo lũy thừa nguyên của h)
        let R=null;
        try{
          let hang=G.slice();
          for(let k=1;k<=nd;k++){
            const mau=qNguyen((1n<<BigInt(k))-1n), moi=[];
            for(let j=k;j<=nd;j++) moi[j]=rCong(hang[j],rChia(rTru(hang[j],hang[j-1]),mau));
            hang=moi;
          }
          R=hang[nd];
        }catch(e){ if(e.loai==='han') throw e; R=null; }
        // Wynn epsilon (khử các thành phần hình học bất kỳ)
        let W=null;
        try{
          let truoc=new Array(nd+2).fill(Q0), nay=G.slice();
          W=nay[nay.length-1];
          for(let k=1;k<=nd;k++){
            const moi=[]; let dung=false;
            for(let j=0;j+1<nay.length;j++){
              const d=rTru(nay[j+1],nay[j]);
              if(rDau(d)===0||(k%2===1&&rDau(nay[j+1])!==0&&rDinh(d)<rDinh(nay[j+1])-(P-24))){ dung=true; break; }
              moi.push(rCong(truoc[j+1],rChia(Q1,d)));
            }
            if(dung||moi.length===0) break;
            truoc=nay; nay=moi;
            if(k%2===0) W=nay[nay.length-1];
          }
        }catch(e){ if(e.loai==='han') throw e; W=null; }
        if(!hopLe(R)) R=null;
        if(!hopLe(W)) W=null;
        if(R===null&&W===null) return null;
        return {R:R,W:W,tyLe:tyLe};
      }
      // số chữ số khớp; nếu cả hai cỡ 0 so với thang của hàm thì coi giới hạn là 0
      function soSanhUoc(a,b,tyLe){
        if(a===null||b===null) return null;
        const d=rTru(a,b);
        if(rDau(d)===0){ return {cs:999,v:b}; }
        const lon=rSoSanh(rTriTuyet(a),rTriTuyet(b))>0?rTriTuyet(a):rTriTuyet(b);
        const cs=Math.floor((rDinh(lon)-rDinh(d))*LOG10_2);
        if(cs>=8) return {cs:cs,v:b};
        if(rDau(tyLe)!==0&&rDinh(lon)<rDinh(tyLe)-tb){ return {cs:Math.floor((rDinh(tyLe)-rDinh(lon))*LOG10_2),v:Q0}; }
        return {cs:cs,v:b};
      }
      function motPhia(huong){
        let tot=null, P=tb+96, nd=18;
        for(let lan=0;lan<5&&P<=TRAN_BIT;lan++){
          let A=null, B=null;
          try{ A=chay(huong,2,nd,P); if(A) B=chay(huong,4,nd,P+80); }
          catch(e){ if(e.loai==='han'){ break; } if(e.loai!=='so'&&e.loai!=='mien') throw e; }
          if(A&&B){
            datPB(P+80);
            const c1=soSanhUoc(A.R,B.R,B.tyLe), c2=soSanhUoc(A.W,B.W,B.tyLe);
            let c=c1; if(c2&&(!c||c2.cs>c.cs)) c=c2;
            if(c&&(tot===null||c.cs>tot.cs)) tot=c;
            if(tot&&tot.cs>=n+1) return {v:tot.v,cs:n};
          } else if(lan>=1&&tot===null) return null;
          P=2*P; nd=Math.min(nd+6,36);
        }
        if(tot&&tot.cs>=9) return {v:tot.v,cs:Math.min(n,tot.cs-1)};
        return null;
      }
      function chuoi(k){ datPB(Math.ceil(k.cs*LOG2_10)+64); return dinhDangThuc(k.v,k.cs); }
      if(vc){
        const k=motPhia(vc);
        if(!k) return null;
        return {s:chuoi(k),chuSoTin:k.cs,haiPhiaKhop:true};
      }
      const ph=motPhia(1), tr=motPhia(-1);
      if(!ph&&!tr) return null;
      if(ph&&tr){
        datPB(tb+64);
        const cs=Math.min(ph.cs,tr.cs);
        const kh=soChuSoKhop(tr.v,ph.v)>=cs-1||(rDau(tr.v)===0&&rDau(ph.v)===0);
        if(kh) return {s:chuoi({v:ph.v,cs:cs}),chuSoTin:cs,haiPhiaKhop:true,phai:chuoi(ph),trai:chuoi(tr)};
        return {s:null,chuSoTin:0,haiPhiaKhop:false,phai:chuoi(ph),trai:chuoi(tr)};
      }
      const k=ph||tr;
      return {s:chuoi(k),chuSoTin:k.cs,haiPhiaKhop:false,phai:ph?chuoi(ph):null,trai:tr?chuoi(tr):null};
    });
  }

  // =====================================================================
  // 16. ĐA THỨC HỆ SỐ NGUYÊN (mảng BigInt, chỉ số = bậc) — số học đúng
  // =====================================================================
  function dtGon(p){ while(p.length&&p[p.length-1]===0n) p.pop(); return p; }
  function dtNguyenThuy(p){                              // chia nội dung, hệ số cao nhất dương
    let g=0n; for(const c of p) g=ucln(g,c);
    if(g===0n) return [];
    if(p[p.length-1]<0n) g=-g;
    return p.map(function(c){ return c/g; });
  }
  function dtDaoHam(p){ const r=[]; for(let i=1;i<p.length;i++) r.push(p[i]*BigInt(i)); return r; }
  function dtDuGia(a,b){                                 // [r, số bước]: r = lc(b)^bước · a  mod b
    const r=a.slice(), db=b.length-1, lb=b[db]; let dem=0;
    while(r.length&&r.length-1>=db){
      const dr=r.length-1, lr=r[dr], sh=dr-db;
      for(let i=0;i<r.length;i++) r[i]*=lb;
      for(let i=0;i<=db;i++) r[i+sh]-=lr*b[i];
      r[dr]=0n; dtGon(r); dem++;
    }
    return [r,dem];
  }
  function dtChiaDung(a,b){                              // thương a/b (chia hết trên Q), trả dạng nguyên thủy
    const r=a.slice(), db=b.length-1, lb=b[db];
    const q=new Array(Math.max(a.length-db,1)).fill(0n);
    while(r.length&&r.length-1>=db){
      const dr=r.length-1, lr=r[dr], sh=dr-db;
      for(let i=0;i<q.length;i++) q[i]*=lb;
      q[sh]+=lr;
      for(let i=0;i<r.length;i++) r[i]*=lb;
      for(let i=0;i<=db;i++) r[i+sh]-=lr*b[i];
      r[dr]=0n; dtGon(r);
    }
    return dtNguyenThuy(dtGon(q));
  }
  function dtUcln(a,b){
    a=dtNguyenThuy(a); b=dtNguyenThuy(b);
    while(b.length){ const r=dtDuGia(a,b)[0]; a=b; b=dtNguyenThuy(r); kiemHan(); }
    return a;
  }
  // tách nhân tử không chính phương (Musser): p = Π f_i^i, trả [{f, boi}]
  function dtTachBoi(p){
    const kq=[];
    let g=dtUcln(p,dtDaoHam(p)), w=dtChiaDung(p,g);
    for(let i=1;w.length>1;i++){
      const y=dtUcln(w,g), z=dtChiaDung(w,y);
      if(z.length>1) kq.push({f:z,boi:i});
      w=y; g=dtChiaDung(g,y);
    }
    return kq;
  }
  function dtDauTai(p,x,k){                              // dấu của p(x/2^k), x BigInt, k >= 0
    const d=p.length-1, K=BigInt(k);
    let acc=p[d], sc=0n;
    for(let j=d-1;j>=0;j--){ sc+=K; acc=acc*x+(p[j]<<sc); }
    return acc>0n?1:(acc<0n?-1:0);
  }
  function dtChuoiSturm(f){
    const ch=[f,dtNguyenThuyDuong(dtDaoHam(f))];
    for(;;){
      const a=ch[ch.length-2], b=ch[ch.length-1];
      if(b.length<=1) break;
      const dg=dtDuGia(a,b); let r=dg[0];
      if(!r.length) break;
      // r = lc(b)^bước · dư thật; phần tử kế = -(dư thật) nhân hằng dương
      const lat=(b[b.length-1]<0n&&(dg[1]&1))?1n:-1n;
      ch.push(dtNguyenThuyDuong(r.map(function(c){ return c*lat; })));
      kiemHan();
    }
    return ch;
  }
  function dtNguyenThuyDuong(p){                         // chia nội dung (dương), GIỮ dấu
    let g=0n; for(const c of p) g=ucln(g,c);
    return g>1n?p.map(function(c){ return c/g; }):p;
  }
  function sturmDem(ch,x,k){
    let dem=0, truoc=0;
    for(const p of ch){
      const s=dtDauTai(p,x,k);
      if(s!==0){ if(truoc!==0&&s!==truoc) dem++; truoc=s; }
    }
    return dem;
  }
  // đọc mảng hệ số hữu tỉ (bậc cao -> thấp) thành đa thức nguyên nguyên thủy (chỉ số = bậc)
  function docDaThuc(heSo){
    if(!Array.isArray(heSo)||!heSo.length) throw taoLoi('mien','thiếu hệ số');
    const qs=heSo.map(docHuuTi);
    let L=1n; for(const q of qs) L=L*q.d/ucln(L,q.d);
    const p=qs.map(function(q){ return q.n*(L/q.d); }).reverse();
    return dtNguyenThuy(dtGon(p));
  }
  // cô lập + tinh chỉnh mọi nghiệm thực của đa thức không chính phương f (f(0) != 0); trả mảng Q/F
  function nghiemThucKhongBoi(f,tb){
    const d=f.length-1, kq=[];
    if(d===1){ kq.push(qDung(-f[0],f[1])); return kq; }
    const df=dtDaoHam(f), ch=dtChuoiSturm(f);
    let lon=0n; for(let i=0;i<d;i++){ const t=triTuyet(f[i]); if(t>lon) lon=t; }
    const eB=Math.max(1,doDaiBit(lon)-doDaiBit(f[d])+2), B=1n<<BigInt(eB);
    const khoang=[];
    (function tach(lo,hi,k,vlo,vhi){
      kiemHan();
      const sl=vlo-vhi;
      if(sl<=0) return;
      if(sl===1){ khoang.push([lo,hi,k]); return; }
      const mid=lo+hi, vm=sturmDem(ch,mid,k+1);
      tach(2n*lo,mid,k+1,vlo,vm);
      tach(mid,2n*hi,k+1,vm,vhi);
    })(-B,B,0,sturmDem(ch,-B,0),sturmDem(ch,B,0));
    for(const kh of khoang){
      let lo=kh[0], hi=kh[1], k=kh[2];
      if(dtDauTai(f,hi,k)===0){ kq.push(qDung(hi,1n<<BigInt(k))); continue; }
      // dấu ngay bên phải lo (lo có thể là nghiệm khác, không thuộc khoảng)
      let slo=dtDauTai(f,lo,k); if(slo===0) slo=dtDauTai(df,lo,k);
      let dung=null;
      function chia(){                                   // một bước chia đôi đúng
        const mid=lo+hi, s=dtDauTai(f,mid,k+1);
        if(s===0){ dung=qDung(mid,1n<<BigInt(k+1)); return; }
        if(s===slo){ lo=mid; hi=2n*hi; } else { hi=mid; lo=2n*lo; }
        k++;
      }
      // loại 0 khỏi khoảng và thu hẹp tới độ rộng tương đối <= 1/8
      for(;;){
        if(dung) break;
        if(lo<0n&&hi>0n){ chia(); continue; }
        const gan=lo>=0n?lo:-hi;                         // |đầu mút gần 0| (theo đơn vị 2^-k)
        if(gan===0n||(hi-lo)*8n>gan){ chia(); continue; }
        break;
      }
      if(dung){ kq.push(dung); continue; }
      let xong=null;
      for(let vong=0;vong<40&&!xong&&!dung;vong++){
        kiemHan();
        datPB(tb+48);
        const cf=f.map(function(c){ return chuanF(c,0); });
        let x=chuanF(lo+hi,-(k+1)), hoiTu=false;
        const fl=chuanF(lo,-k), fh=chuanF(hi,-k);
        for(let it=0;it<60;it++){
          let p=cf[d], dp=F0;
          for(let j=d-1;j>=0;j--){ dp=fCong(fNhan(dp,x),p); p=fCong(fNhan(p,x),cf[j]); }
          if(dp.m===0n) break;
          const buoc=fChia(p,dp), xm=fTru(x,buoc);
          if(fTru(xm,fl).m<=0n||fTru(fh,xm).m<=0n) break;          // văng khỏi khoảng cô lập
          x=xm;
          if(buoc.m===0n||dinhF(buoc)<dinhF(x)-tb-8){ hoiTu=true; break; }
        }
        if(hoiTu&&x.m!==0n){
          const del={t:1,m:1n,e:dinhF(x)-tb-2};
          const a=fRaNhiPhan(fTru(x,del)), b=fRaNhiPhan(fCong(x,del));
          const sa=dtDauTai(f,a[0],a[1]), sb=dtDauTai(f,b[0],b[1]);
          if(sa===0){ dung=qDung(a[0],1n<<BigInt(a[1])); break; }
          if(sb===0){ dung=qDung(b[0],1n<<BigInt(b[1])); break; }
          if(sa*sb<0&&fTru(fTru(x,del),fl).m>=0n&&fTru(fh,fCong(x,del)).m>=0n){ xong=x; break; }
        }
        for(let j=0;j<8&&!dung;j++) chia();             // chưa xác nhận được: chia đôi thêm rồi thử lại
      }
      if(dung){ kq.push(dung); continue; }
      if(!xong){                                         // dự phòng: chia đôi đúng tới đủ độ chính xác
        for(;;){
          kiemHan();
          const gan=lo>=0n?lo:-hi;
          if(dung||(hi-lo)<<BigInt(tb+2)<=gan) break;
          chia();
        }
        if(dung){ kq.push(dung); continue; }
        datPB(tb+48);
        xong=chuanF(lo+hi,-(k+1));
      }
      kq.push(xong);
    }
    return kq;
  }
  // API 7: mọi nghiệm thực (kèm bội), tăng dần
  function nghiemDaThuc(heSo,chuSo,hanMs){
    const n=chuanChuSo(chuSo,30);
    return chayCoHan(hanMs,function(){
      let p=docDaThuc(heSo);
      if(!p.length) return null;                        // đa thức 0: mọi x đều là nghiệm
      const tb=Math.ceil((n+2)*LOG2_10)+2, ds=[];
      let b0=0; while(p[b0]===0n) b0++;
      if(b0>0){ ds.push({v:Q0,boi:b0}); p=p.slice(b0); }
      if(p.length>1){
        for(const nt of dtTachBoi(p)){
          for(const v of nghiemThucKhongBoi(nt.f,tb)) ds.push({v:v,boi:nt.boi});
        }
      }
      datPB(tb+64);
      ds.sort(function(a,b){ return rSoSanh(a.v,b.v); });
      return ds.map(function(o){ return {x:dinhDangThuc(o.v,n),boi:o.boi}; });
    });
  }
  // API 7b: mọi nghiệm phức (Aberth–Ehrlich ở độ chính xác cao, xác nhận bằng bán kính Smith)
  function nghiemPhucKhongBoi(f,tb){
    const d=f.length-1;
    if(d===1) return [{z:qDung(-f[0],f[1]),r:null}];
    const cq=f.map(function(c){ return qTho(c,1n); });
    const cTT=f.map(function(c){ return qTho(triTuyet(c),1n); });
    function horner(z){                                  // [p(z), p'(z)]
      let p=cq[d], dp=Q0;
      for(let j=d-1;j>=0;j--){ dp=vCong(vNhan(dp,z),p); p=vCong(vNhan(p,z),cq[j]); }
      return [p,dp];
    }
    datPB(96);
    const r0=Math.pow(2,(doDaiBit(f[0])-doDaiBit(f[d]))/d);
    let Z=[];
    for(let k=0;k<d;k++){
      const goc=2*Math.PI*k/d+0.7;
      Z.push({t:2,re:fTuDouble(r0*Math.cos(goc)),im:fTuDouble(r0*Math.sin(goc))});
    }
    function lap(soLan,nguong){                          // trả true nếu mọi hiệu chỉnh tương đối < 2^-nguong
      for(let it=0;it<soLan;it++){
        kiemHan();
        let lonNhat=-Infinity;
        for(let k=0;k<d;k++){
          const hp=horner(Z[k]);
          if(rDau(vTriTuyet(hp[0]))===0) continue;
          if(rDau(vTriTuyet(hp[1]))===0){ Z[k]=vCong(Z[k],qTho(1n,1024n)); lonNhat=0; continue; }
          const w=vChia(hp[0],hp[1]);
          let tg=Q0;
          for(let j=0;j<d;j++){ if(j!==k) tg=vCong(tg,vChia(Q1,vTru(Z[k],Z[j]))); }
          const hc=vChia(w,vTru(Q1,vNhan(w,tg)));
          Z[k]=vTru(Z[k],hc);
          const ah=vTriTuyet(hc), az=vTriTuyet(Z[k]);
          if(rDau(ah)!==0){ const td=rDinh(ah)-(rDau(az)===0?0:rDinh(az)); if(td>lonNhat) lonNhat=td; }
        }
        if(lonNhat<-nguong) return true;
      }
      return false;
    }
    if(!lap(400,40)) lap(400,40);
    for(let P=tb+80, vong=0;vong<5&&P<=TRAN_BIT;vong++, P*=2){
      datPB(P);
      lap(30,tb+24);
      // xác nhận ở độ chính xác gấp đôi: đĩa Smith |z - z_k| <= r_k, các đĩa rời nhau
      const PC=2*P+32;
      datPB(PC);
      const R=[]; let dat=true;
      for(let k=0;k<d&&dat;k++){
        const az=vTriTuyet(Z[k]);
        let nhieu=cTT[d]; for(let j=d-1;j>=0;j--) nhieu=rCong(rNhan(nhieu,az),cTT[j]);
        const tu=rNhan(qNguyen(d),rCong(vTriTuyet(horner(Z[k])[0]),rNhan(nhieu,qLuyThua2(BigInt(8*d),-PC))));
        let mau=cTT[d];
        for(let j=0;j<d;j++){ if(j!==k) mau=rNhan(mau,vTriTuyet(vTru(Z[k],Z[j]))); }
        if(rDau(mau)===0){ dat=false; break; }
        const rk=rChia(tu,mau);
        R.push(rk);
        if(rDau(az)===0||(rDau(rk)!==0&&rDinh(rk)>rDinh(az)-tb-10)) dat=false;
      }
      if(dat){
        for(let k=0;k<d&&dat;k++) for(let j=k+1;j<d;j++){
          if(rSoSanh(vTriTuyet(vTru(Z[k],Z[j])),rCong(R[k],R[j]))<=0){ dat=false; break; }
        }
      }
      if(dat){
        return Z.map(function(z,k){
          // đa thức hệ số thực: đĩa cô lập chạm trục thực thì nghiệm là thực
          if(z.t===2&&rSoSanh(rTriTuyet(z.im),R[k])<=0) return {z:z.re,r:R[k]};
          return {z:z,r:R[k]};
        });
      }
    }
    return null;
  }
  function nghiemPhuc(heSo,chuSo,hanMs){
    const n=chuanChuSo(chuSo,30);
    return chayCoHan(hanMs,function(){
      let p=docDaThuc(heSo);
      if(!p.length) return null;
      const tb=Math.ceil((n+2)*LOG2_10)+2, ds=[];
      let b0=0; while(p[b0]===0n) b0++;
      if(b0>0){ ds.push({z:Q0,boi:b0}); p=p.slice(b0); }
      if(p.length>1){
        for(const nt of dtTachBoi(p)){
          const ng=nghiemPhucKhongBoi(nt.f,tb);
          if(!ng) return null;
          for(const o of ng) ds.push({z:o.z,boi:nt.boi});
        }
      }
      datPB(tb+64);
      ds.sort(function(a,b){
        const ra=thuc(a.z), rb=thuc(b.z), d=rTru(ra,rb);
        // phần thực coi là bằng nhau nếu chỉ lệch cỡ sai số (cặp liên hợp) -> xếp theo phần ảo
        if(rDau(d)!==0&&!(rDau(rb)!==0&&rDinh(d)<rDinh(rb)-tb+8)) return rDau(d);
        return rSoSanh(ao(a.z),ao(b.z));
      });
      return ds.map(function(o){
        const z=o.z;
        if(z.t!==2) return {re:dinhDangThuc(z,n),im:'0',boi:o.boi};
        // thành phần nhỏ hơn nhiều so với |z| chỉ biết tới sai số tuyệt đối 10^-n·|z|
        const yeu={re:false,im:false};
        const dr=rDau(z.re)===0?-Infinity:rDinh(z.re), di=rDau(z.im)===0?-Infinity:rDinh(z.im);
        if(dr<di-8) yeu.re=true;
        if(di<dr-8) yeu.im=true;
        const s=dinhDang(z,n,yeu);
        return {re:s.re,im:s.im,boi:o.boi};
      });
    });
  }

  // =====================================================================
  // 17. API 9: doLechChuan — số học hữu tỉ đúng rồi mới khai căn
  // =====================================================================
  function doLechChuan(ds,mau,chuSo){
    const n=chuanChuSo(chuSo,30);
    return chayCoHan(8000,function(){
      if(!Array.isArray(ds)) return null;
      const N=ds.length;
      if(N<1||(mau&&N<2)) return null;
      // đưa về mẫu số chung để cộng không cần rút gọn từng bước
      const qs=ds.map(docHuuTi);
      let L=1n; for(const q of qs) L=L*q.d/ucln(L,q.d);
      let s1=0n, s2=0n;
      for(const q of qs){ const v=q.n*(L/q.d); s1+=v; s2+=v*v; }
      const Nn=BigInt(N);
      const tu=Nn*s2-s1*s1, mauSo=L*L*Nn*(mau?Nn-1n:Nn);   // phương sai = tu/mauSo (đúng tuyệt đối)
      const ps=qDung(tu,mauSo);
      if(ps.n<0n) return null;
      datPB(Math.ceil((n+2)*LOG2_10)+48);
      return dinhDangThuc(rCanKhongAm(ps),n);
    });
  }

  return {
    bienDich:bienDich, tinh:tinh, tong:tong, nghiem:nghiem, daoHam:daoHam, tichPhan:tichPhan,
    gioiHan:gioiHan, nghiemDaThuc:nghiemDaThuc, nghiemPhuc:nghiemPhuc, doLechChuan:doLechChuan
  };
}

/* ===== chuoi.js ===== */
// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
function loiChuoi(math){
  // chuoi.js: khai triển chuỗi đúng (Laurent/Puiseux, hệ số có thể chứa ln của biến) và giới hạn đúng
  // cho lõi ISACAL 990. Hệ số là biểu thức đúng (phân số BigInt trên các hằng e, pi, ln(p), căn, sin/cos/atan
  // của hằng). Mọi quyết định "hệ số khác 0 / dấu" đều được kiểm thêm bằng số; không chắc thì trả null.
  // API: gioiHan(f, tenBien, x0, phia, hanMs), khaiTrien(f, tenBien, x0, bac, hanMs), taylor(f, tenBien, x0, bac, hanMs).
  'use strict';
  const VC = Infinity;

  // ---------------------------------------------------------------- lỗi nội bộ và hạn giờ
  // loại: 'thieuBac' (cần tăng bậc), 'khongHoTro', 'ngoaiMien' (ra ngoài miền thực),
  //       'khongChac' (không chứng minh được dấu/khác 0), 'quaHan'
  function nem(loai, tb){ throw { loiChuoi: loai, tb: tb }; }
  let hanChot = 0, demBuoc = 0, loiCuoi = null;
  function kiemHan(){ if(((++demBuoc) & 127) === 0 && Date.now() > hanChot) nem('quaHan', 'quá hạn thời gian'); }

  // ---------------------------------------------------------------- phân số BigInt [tử, mẫu]
  function ucln(a, b){ if(a < 0n) a = -a; if(b < 0n) b = -b; while(b){ const t = a % b; a = b; b = t; } return a; }
  function Q(n, d){
    if(d === undefined) d = 1n;
    if(d === 0n) nem('khongHoTro', 'chia cho 0');
    if(d < 0n){ n = -n; d = -d; }
    const g = ucln(n, d); if(g > 1n){ n /= g; d /= g; }
    return [n, d];
  }
  const Q0 = [0n, 1n], Q1 = [1n, 1n], QNUA = [1n, 2n];
  function qCong(a, b){ return a[1] === 1n && b[1] === 1n ? [a[0] + b[0], 1n] : Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function qTru(a, b){ return Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
  function qNhan(a, b){ return a[1] === 1n && b[1] === 1n ? [a[0] * b[0], 1n] : Q(a[0] * b[0], a[1] * b[1]); }
  function qChia(a, b){ return Q(a[0] * b[1], a[1] * b[0]); }
  function qAm(a){ return [-a[0], a[1]]; }
  function qSoSanh(a, b){ const x = a[0] * b[1] - b[0] * a[1]; return x > 0n ? 1 : x < 0n ? -1 : 0; }
  function qSan(a){ let f = a[0] / a[1]; if(a[0] < 0n && f * a[1] !== a[0]) f -= 1n; return f; }
  function qSo(a){
    const n = Number(a[0]), d = Number(a[1]);
    if(isFinite(n) && isFinite(d)) return n / d;
    const ln = a[0].toString().length, ld = a[1].toString().length, cat = BigInt(Math.max(0, Math.min(ln, ld) - 20));
    const p = 10n ** cat; return Number(a[0] / p) / Number(a[1] / p);
  }
  function qTuThapPhan(s){
    s = String(s).trim();
    const m = /^(-?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(s);
    if(!m || (m[2] === '' && (m[3] === undefined || m[3] === ''))) nem('khongHoTro', 'số không hợp lệ: ' + s);
    const le = m[3] || ''; let n = BigInt((m[2] || '0') + le), d = 10n ** BigInt(le.length);
    const mu = m[4] ? parseInt(m[4], 10) : 0;
    if(Math.abs(mu) > 5000) nem('khongHoTro', 'số mũ quá lớn');
    if(mu > 0) n *= 10n ** BigInt(mu); else if(mu < 0) d *= 10n ** BigInt(-mu);
    return Q(m[1] ? -n : n, d);
  }

  // phân tích thừa số nguyên tố bằng chia thử; trả {ts:[[p,e]...], du} (du = phần chưa phân tích được hoặc 1n)
  function phanTich(n){
    const ts = []; let p = 2n, dem = 0;
    while(p * p <= n && dem < 100000){
      if(n % p === 0n){ let e = 0; while(n % p === 0n){ n /= p; e++; } ts.push([p, e]); }
      p += (p === 2n) ? 1n : 2n; dem++;
    }
    if(n > 1n){ if(p * p > n){ ts.push([n, 1]); n = 1n; } }
    return { ts: ts, du: n };
  }

  // ---------------------------------------------------------------- vành hệ số K
  // Phần tử K = { n: ĐaThức, d: ĐaThức|null (null nghĩa là 1), r: phân số nếu là số hữu tỉ thuần }
  // ĐaThức = Map(khoáĐơnThức -> { m: đơnThức, q: phân số })
  // ĐơnThức = { pr: [[p, [a,b]]...] (luỹ thừa phân số của số nguyên tố, 0 < a/b < 1),
  //             ex: K|null (thừa số e^(ex)), at: [[khoáNguyênTử, sốMũNguyên]...], key }
  // Nguyên tử: pi, ln(p) với p nguyên tố, ln[c] (ln của hằng không tách được), sin[c], cos[c], atan[c].
  let NT = new Map();          // sổ nguyên tử của lần gọi hiện tại
  let M2 = null;               // math.js BigNumber 60 chữ số, tạo khi cần
  function soCao(){ if(!M2){ M2 = math.create(math.all); M2.config({ number: 'BigNumber', precision: 60 }); } return M2; }

  function taoDon(pr, ex, at){
    let key = '';
    if(pr.length || ex || at.length){
      key = 'P' + pr.map(function(x){ return x[0] + '^' + x[1][0] + '/' + x[1][1]; }).join(',') +
            ';E' + (ex ? kKhoa(ex) : '') + ';A' + at.map(function(x){ return x[0] + '^' + x[1]; }).join(',');
    }
    return { pr: pr, ex: ex, at: at, key: key };
  }
  const DON1 = { pr: [], ex: null, at: [], key: '' };

  function polyKhoa(P){
    if(P._k !== undefined) return P._k;
    const ks = Array.from(P.keys()).sort();
    P._k = ks.map(function(k){ const t = P.get(k); return t.q[0] + '/' + t.q[1] + '*' + k; }).join('+');
    return P._k;
  }
  function kKhoa(k){ return k.d ? '{' + polyKhoa(k.n) + '}//{' + polyKhoa(k.d) + '}' : polyKhoa(k.n); }

  function kTuPoly(P, D){
    const k = { n: P, d: D || null };
    if(!k.d){ if(P.size === 0) k.r = Q0; else if(P.size === 1){ const t = P.get(''); if(t) k.r = t.q; } }
    return k;
  }
  function kQ(q){ const P = new Map(); if(q[0] !== 0n) P.set('', { m: DON1, q: q }); return { n: P, d: null, r: q }; }
  function kNguyen(n){ return kQ([BigInt(n), 1n]); }
  const K0 = kQ(Q0), K1 = kQ(Q1);
  function kLa0(k){ return k.n.size === 0; }

  function congHang(P, m, q){
    if(q[0] === 0n) return;
    const cu = P.get(m.key);
    if(!cu){ P.set(m.key, { m: m, q: q }); return; }
    const s = qCong(cu.q, q);
    if(s[0] === 0n) P.delete(m.key); else P.set(m.key, { m: m, q: s });
  }
  function polyCong(A, B, dauB){
    const P = new Map(A);
    for(const t of B.values()) congHang(P, t.m, dauB === -1 ? qAm(t.q) : t.q);
    return P;
  }
  // thêm hạng q * (pr, ex, at) vào P, có rút sin^2 = 1 - cos^2
  function themHang(P, pr, ex, at, q){
    for(let i = 0; i < at.length; i++){
      if(at[i][1] >= 2 && at[i][0].charCodeAt(0) === 115 && at[i][0].slice(0, 4) === 'sin['){
        const kc = 'cos[' + at[i][0].slice(4);
        const at1 = at.slice();
        if(at[i][1] === 2) at1.splice(i, 1); else at1[i] = [at[i][0], at[i][1] - 2];
        themHang(P, pr, ex, at1, q);
        // nhân thêm cos^2
        const at2 = []; let daChen = false;
        for(const x of at1){
          if(x[0] === kc){ at2.push([kc, x[1] + 2]); daChen = true; }
          else { if(!daChen && x[0] > kc){ at2.push([kc, 2]); daChen = true; } at2.push(x); }
        }
        if(!daChen) at2.push([kc, 2]);
        themHang(P, pr, ex, at2.filter(function(x){ return x[1] !== 0; }), qAm(q));
        return;
      }
    }
    congHang(P, taoDon(pr, ex, at), q);
  }
  // cộng q1*q2*m1*m2 vào P
  function nhanDon(P, m1, q1, m2, q2){
    let q = qNhan(q1, q2);
    if(q[0] === 0n) return;
    if(m1.key === ''){ congHang(P, m2, q); return; }
    if(m2.key === ''){ congHang(P, m1, q); return; }
    let pr;
    if(!m1.pr.length) pr = m2.pr; else if(!m2.pr.length) pr = m1.pr;
    else {
      pr = []; let i = 0, j = 0; const A = m1.pr, B = m2.pr;
      while(i < A.length || j < B.length){
        if(j >= B.length || (i < A.length && A[i][0] < B[j][0])) pr.push(A[i++]);
        else if(i >= A.length || B[j][0] < A[i][0]) pr.push(B[j++]);
        else {
          let f = qCong(A[i][1], B[j][1]);
          if(qSoSanh(f, Q1) >= 0){ f = qTru(f, Q1); q = qNhan(q, [A[i][0], 1n]); }
          if(f[0] !== 0n) pr.push([A[i][0], f]);
          i++; j++;
        }
      }
    }
    let at;
    if(!m1.at.length) at = m2.at; else if(!m2.at.length) at = m1.at;
    else {
      at = []; let i = 0, j = 0; const A = m1.at, B = m2.at;
      while(i < A.length || j < B.length){
        if(j >= B.length || (i < A.length && A[i][0] < B[j][0])) at.push(A[i++]);
        else if(i >= A.length || B[j][0] < A[i][0]) at.push(B[j++]);
        else { const e = A[i][1] + B[j][1]; if(e !== 0) at.push([A[i][0], e]); i++; j++; }
      }
    }
    if(m1.ex && m2.ex){
      const X = kExp(kCong(m1.ex, m2.ex));       // luôn là đa thức (không mẫu)
      const T = new Map(); themHang(T, pr, null, at, q);
      for(const t of T.values()) for(const x of X.n.values()) nhanDon(P, t.m, t.q, x.m, x.q);
      return;
    }
    themHang(P, pr, m1.ex || m2.ex, at, q);
  }
  function polyNhan(A, B){
    const P = new Map();
    for(const a of A.values()){ kiemHan(); for(const b of B.values()) nhanDon(P, a.m, a.q, b.m, b.q); }
    if(P.size > 4000) nem('khongHoTro', 'hệ số quá cồng kềnh');
    return P;
  }
  function polyNhanQ(A, q){
    const P = new Map(); if(q[0] === 0n) return P;
    for(const [k, t] of A) P.set(k, { m: t.m, q: qNhan(t.q, q) });
    return P;
  }
  // nghịch đảo đơn thức: trả {m, q} sao cho 1/m = q*m'
  function donNghich(m){
    if(m.key === '') return { m: DON1, q: Q1 };
    let q = Q1; const pr = [];
    for(const x of m.pr){ pr.push([x[0], qTru(Q1, x[1])]); q = qChia(q, [x[0], 1n]); }
    const at = m.at.map(function(x){ return [x[0], -x[1]]; });
    return { m: taoDon(pr, m.ex ? kAm(m.ex) : null, at), q: q };
  }
  // thứ tự đơn thức (chỉ để chọn hạng dẫn đầu khi chia đúng)
  function soSanhDon(a, b){
    const A = a.at, B = b.at; let i = 0, j = 0;
    while(i < A.length || j < B.length){
      if(j >= B.length || (i < A.length && A[i][0] < B[j][0])) return A[i][1] > 0 ? 1 : -1;
      if(i >= A.length || B[j][0] < A[i][0]) return B[j][1] > 0 ? -1 : 1;
      if(A[i][1] !== B[j][1]) return A[i][1] > B[j][1] ? 1 : -1;
      i++; j++;
    }
    const ea = a.ex ? kSo(a.ex) : 0, eb = b.ex ? kSo(b.ex) : 0;
    if(ea !== eb) return ea > eb ? 1 : -1;
    const pa = prSo(a.pr), pb = prSo(b.pr);
    return pa > pb ? 1 : pa < pb ? -1 : 0;
  }
  function hangDau(P){ let best = null; for(const t of P.values()) if(!best || soSanhDon(t.m, best.m) > 0) best = t; return best; }
  // chia đúng A / B (B nhiều hạng). Trả đa thức thương nếu chia hết (A = thương * B được bảo đảm
  // vì số dư được trừ chính xác đến 0), không thì null.
  function polyChia(A, B){
    if(A.size === 0) return new Map();
    const lb = hangDau(B), inv = donNghich(lb.m), qi = qChia(inv.q, lb.q);
    let R = A; const Th = new Map(); let buoc = 0; const toiDa = 2 * A.size + 6;
    while(R.size > 0){
      if(++buoc > toiDa) return null;
      const la = hangDau(R); const T = new Map();
      nhanDon(T, la.m, la.q, inv.m, qi);
      if(T.size !== 1) return null;
      const t = T.values().next().value;
      congHang(Th, t.m, t.q);
      const TB = new Map();
      for(const u of B.values()) nhanDon(TB, t.m, t.q, u.m, u.q);
      R = polyCong(R, TB, -1);
    }
    return Th;
  }
  function kChuan(P, D){
    if(P.size === 0) return K0;
    if(!D) return kTuPoly(P);
    if(D.size === 0) nem('khongHoTro', 'chia cho 0');
    if(D.size === 1){
      const t = D.values().next().value, inv = donNghich(t.m), qi = qChia(inv.q, t.q), P2 = new Map();
      for(const u of P.values()) nhanDon(P2, u.m, u.q, inv.m, qi);
      return kTuPoly(P2);
    }
    const th = polyChia(P, D);
    if(th) return kTuPoly(th);
    const k0 = Array.from(D.keys()).sort()[0], q0 = D.get(k0).q;
    // chuẩn hoá mẫu: hệ số của hạng có khoá nhỏ nhất bằng +-1, và giá trị số của mẫu dương
    let iq = qChia(Q1, q0[0] < 0n ? qAm(q0) : q0);
    const gt = polySo2(D)[0] * qSo(iq);
    if(gt < 0 || (!(gt > 0) && q0[0] < 0n)) iq = qAm(iq);
    if(iq[0] !== 1n || iq[1] !== 1n){ P = polyNhanQ(P, iq); D = polyNhanQ(D, iq); }
    return kTuPoly(P, D);
  }
  function kCong(a, b){
    if(a.r && b.r) return kQ(qCong(a.r, b.r));
    if(!a.d && !b.d) return kTuPoly(polyCong(a.n, b.n));
    if(a.d && b.d){
      if(polyKhoa(a.d) === polyKhoa(b.d)) return kChuan(polyCong(a.n, b.n), a.d);
      let g = polyChia(b.d, a.d);
      if(g) return kChuan(polyCong(polyNhan(a.n, g), b.n), b.d);
      g = polyChia(a.d, b.d);
      if(g) return kChuan(polyCong(a.n, polyNhan(b.n, g)), a.d);
      return kChuan(polyCong(polyNhan(a.n, b.d), polyNhan(b.n, a.d)), polyNhan(a.d, b.d));
    }
    if(a.d) return kChuan(polyCong(a.n, polyNhan(b.n, a.d)), a.d);
    return kChuan(polyCong(polyNhan(a.n, b.d), b.n), b.d);
  }
  function kAm(a){ if(a.r) return kQ(qAm(a.r)); return kTuPoly(polyNhanQ(a.n, [-1n, 1n]), a.d); }
  function kTru(a, b){ return kCong(a, kAm(b)); }
  function kNhanQ(a, q){ if(a.r) return kQ(qNhan(a.r, q)); if(q[0] === 0n) return K0; return kTuPoly(polyNhanQ(a.n, q), a.d); }
  function kNhan(a, b){
    if(a.r && b.r) return kQ(qNhan(a.r, b.r));
    if(a.n.size === 0 || b.n.size === 0) return K0;
    if(a.r) return kNhanQ(b, a.r);
    if(b.r) return kNhanQ(a, b.r);
    let n1 = a.n, n2 = b.n, d1 = a.d, d2 = b.d;
    if(d2){ const g = polyChia(n1, d2); if(g){ n1 = g; d2 = null; } }
    if(d1){ const g = polyChia(n2, d1); if(g){ n2 = g; d1 = null; } }
    return kChuan(polyNhan(n1, n2), d1 && d2 ? polyNhan(d1, d2) : (d1 || d2));
  }
  function kNghich(a){
    if(a.n.size === 0) nem('khongHoTro', 'chia cho 0');
    if(a.r) return kQ(qChia(Q1, a.r));
    return kChuan(a.d || K1.n, a.n);
  }
  function kChia(a, b){ return kNhan(a, kNghich(b)); }
  function kLuyThuaNguyen(a, n){            // n: Number nguyên
    if(n < 0){ a = kNghich(a); n = -n; }
    if(n > 100000) nem('khongHoTro', 'số mũ quá lớn');
    let kq = K1;
    while(n > 0){ if(n & 1) kq = kNhan(kq, a); n = Math.floor(n / 2); if(n) a = kNhan(a, a); }
    return kq;
  }
  function kBang(a, b){ return kLa0(kTru(a, b)); }

  // ---- nguyên tử
  function kDonAt(key){ const P = new Map(); const m = taoDon([], null, [[key, 1]]); P.set(m.key, { m: m, q: Q1 }); return kTuPoly(P); }
  function kPi(){ if(!NT.has('pi')) NT.set('pi', { loai: 'pi' }); return kDonAt('pi'); }
  function kLnP(p){ const key = 'ln(' + p + ')'; if(!NT.has(key)) NT.set(key, { loai: 'lnp', p: p }); return kDonAt(key); }
  function kLnMo(c){
    const key = 'ln[' + kKhoa(c) + ']';
    if(!NT.has(key)){ NT.set(key, { loai: 'ln', arg: c }); atomDau(key); }
    return kDonAt(key);
  }
  function kHam(ten, c){
    const kk = kKhoa(c), key = ten + '[' + kk + ']';
    if(!NT.has(key)){
      if(!(Math.abs(kSo(c)) < 1e4)) nem('khongHoTro', 'đối số hàm quá lớn');
      if(ten === 'sin' || ten === 'cos'){
        NT.set('sin[' + kk + ']', { loai: 'fn', ten: 'sin', arg: c });
        NT.set('cos[' + kk + ']', { loai: 'fn', ten: 'cos', arg: c });
      } else NT.set(key, { loai: 'fn', ten: ten, arg: c });
      atomDau(key);
    }
    return kDonAt(key);
  }

  // ---- giá trị số (double và chính xác cao) để xét dấu
  function prSo(pr){ let v = 0; for(const x of pr) v += Number(x[1][0]) / Number(x[1][1]) * Math.log(Number(x[0])); return v; }
  function atomSo(key){
    const a = NT.get(key); if(a.so !== undefined) return a.so;
    let v;
    if(a.loai === 'pi') v = Math.PI;
    else if(a.loai === 'lnp') v = Math.log(Number(a.p));
    else if(a.loai === 'ln') v = Math.log(kSo(a.arg));
    else v = Math[a.ten](kSo(a.arg));
    a.so = v; return v;
  }
  function donSo(m){
    let v = 1;
    if(m.pr.length) v *= Math.exp(prSo(m.pr));
    if(m.ex) v *= Math.exp(kSo(m.ex));
    for(const x of m.at) v *= Math.pow(atomSo(x[0]), x[1]);
    return v;
  }
  function polySo2(P){ let v = 0, sc = 0; for(const t of P.values()){ const x = qSo(t.q) * donSo(t.m); v += x; sc += Math.abs(x); } return [v, sc]; }
  function kSo(k){ if(k.r) return qSo(k.r); const a = polySo2(k.n)[0]; return k.d ? a / polySo2(k.d)[0] : a; }
  function qCao(q){ const M = soCao(); return M.bignumber(q[0].toString()).div(M.bignumber(q[1].toString())); }
  function atomCao(key){
    const a = NT.get(key); if(a.cao !== undefined) return a.cao;
    const M = soCao(); let v;
    if(a.loai === 'pi') v = M.pi;
    else if(a.loai === 'lnp') v = M.log(M.bignumber(a.p.toString()));
    else if(a.loai === 'ln') v = M.log(kCao(a.arg));
    else v = M[a.ten](kCao(a.arg));
    a.cao = v; return v;
  }
  function donCao(m){
    const M = soCao(); let v = M.bignumber(1);
    for(const x of m.pr) v = v.times(M.exp(M.log(M.bignumber(x[0].toString())).times(qCao(x[1]))));
    if(m.ex) v = v.times(M.exp(kCao(m.ex)));
    for(const x of m.at) v = v.times(M.pow(atomCao(x[0]), M.bignumber(x[1])));
    return v;
  }
  function polyCao2(P){
    const M = soCao(); let v = M.bignumber(0), sc = M.bignumber(0);
    for(const t of P.values()){ const x = qCao(t.q).times(donCao(t.m)); v = v.plus(x); sc = sc.plus(x.abs()); }
    return [v, sc];
  }
  function kCao(k){ if(k.r) return qCao(k.r); const a = polyCao2(k.n)[0]; return k.d ? a.div(polyCao2(k.d)[0]) : a; }
  function atomDau(key){
    const a = NT.get(key); if(a.dau) return a.dau;
    let s;
    if(a.loai === 'pi' || a.loai === 'lnp') s = 1;
    else {
      const v = atomSo(key);
      if(isFinite(v) && Math.abs(v) > 1e-9) s = v > 0 ? 1 : -1;
      else {
        const V = atomCao(key);
        if(V.isFinite() && V.abs().gt('1e-45')) s = V.isNegative() ? -1 : 1;
        else nem('khongChac', 'không chắc nguyên tử khác 0');
      }
    }
    a.dau = s; return s;
  }
  // dấu chắc chắn của đa thức: 0 chỉ khi rỗng; không chắc thì ném 'khongChac'
  function polyDau(P){
    if(P.size === 0) return 0;
    if(P.size === 1){
      const t = P.values().next().value; let s = t.q[0] > 0n ? 1 : -1;
      for(const x of t.m.at) if((x[1] & 1) && atomDau(x[0]) < 0) s = -s;
      return s;
    }
    const d = polySo2(P);
    if(isFinite(d[0]) && isFinite(d[1]) && Math.abs(d[0]) > 1e-6 * d[1]) return d[0] > 0 ? 1 : -1;
    let c;
    try { c = polyCao2(P); } catch(e){ if(e && e.loiChuoi) throw e; nem('khongChac', 'không tính được số chính xác cao'); }
    if(c[0].isFinite() && c[1].isFinite() && !c[1].isZero() && c[0].abs().gt(c[1].times('1e-45'))) return c[0].isNegative() ? -1 : 1;
    nem('khongChac', 'không chắc hệ số khác 0');
  }
  function kDau(k){
    if(k.r) return k.r[0] > 0n ? 1 : k.r[0] < 0n ? -1 : 0;
    const s = polyDau(k.n); if(s === 0) return 0;
    return k.d ? s * polyDau(k.d) : s;
  }

  // ---- exp, ln, luỹ thừa hữu tỉ của hằng
  function donLaAtDon(m){ return !m.pr.length && !m.ex && m.at.length === 1 && m.at[0][1] === 1 ? NT.get(m.at[0][0]) : null; }
  function kExp(u){
    if(kLa0(u)) return K1;
    if(u.d){ const P = new Map(); const m = taoDon([], u, []); P.set(m.key, { m: m, q: Q1 }); return kTuPoly(P); }
    let q = Q1; const pr = []; const rest = new Map(); let them = null;
    const ks = Array.from(u.n.keys()).sort();
    for(const key of ks){
      const t = u.n.get(key), a = donLaAtDon(t.m);
      if(a && a.loai === 'lnp'){
        const fl = qSan(t.q), fr = qTru(t.q, [fl, 1n]);
        if(fl > 20000n || fl < -20000n) nem('khongHoTro', 'số mũ quá lớn');
        if(fl > 0n) q = qNhan(q, [a.p ** fl, 1n]); else if(fl < 0n) q = qNhan(q, [1n, a.p ** (-fl)]);
        if(fr[0] !== 0n) pr.push([a.p, fr]);
        continue;
      }
      if(a && a.loai === 'ln' && t.q[1] === 1n && !a.arg.d && (a.arg.n.size === 1 || t.q[0] > 0n) && t.q[0] < 9n && t.q[0] > -9n){
        const x = kLuyThuaNguyen(a.arg, Number(t.q[0]));
        them = them ? kNhan(them, x) : x;
        continue;
      }
      rest.set(key, t);
    }
    pr.sort(function(x, y){ return x[0] < y[0] ? -1 : 1; });
    const P = new Map(); const m = taoDon(pr, rest.size ? kTuPoly(rest) : null, []);
    P.set(m.key, { m: m, q: q });
    const kq = kTuPoly(P);
    return them ? kNhan(kq, them) : kq;
  }
  function kLnQ(q){               // ln của phân số dương
    let kq = K0;
    const xl = function(n, dau){
      if(n === 1n) return;
      const pt = phanTich(n);
      for(const x of pt.ts) kq = kCong(kq, kNhanQ(kLnP(x[0]), [BigInt(dau * x[1]), 1n]));
      if(pt.du !== 1n) kq = kCong(kq, kNhanQ(kLnMo(kQ([pt.du, 1n])), [BigInt(dau), 1n]));
    };
    xl(q[0], 1); xl(q[1], -1);
    return kq;
  }
  function kLn(c){
    const s = kDau(c);
    if(s === 0) nem('khongHoTro', 'ln(0)');
    if(s < 0) nem('ngoaiMien', 'ln của số âm');
    if(c.r) return kLnQ(c.r);
    if(c.d){
      if(polyDau(c.d) > 0) return kTru(kLn(kTuPoly(c.n)), kLn(kTuPoly(c.d)));
      return kTru(kLn(kTuPoly(polyNhanQ(c.n, [-1n, 1n]))), kLn(kTuPoly(polyNhanQ(c.d, [-1n, 1n]))));
    }
    if(c.n.size === 1){
      const t = c.n.values().next().value; let duong = t.q[0] > 0n;
      for(const x of t.m.at) if(atomDau(x[0]) < 0) duong = false;
      if(duong){
        let kq = kLnQ(t.q);
        for(const x of t.m.pr) kq = kCong(kq, kNhanQ(kLnP(x[0]), x[1]));
        if(t.m.ex) kq = kCong(kq, t.m.ex);
        for(const x of t.m.at) kq = kCong(kq, kNhanQ(kLnMo(kDonAt(x[0])), [BigInt(x[1]), 1n]));
        return kq;
      }
    }
    return kLnMo(c);
  }
  function kLuyThuaQ(c, r){        // r = [p, q] BigInt
    if(r[1] === 1n){
      if(r[0] > 100000n || r[0] < -100000n) nem('khongHoTro', 'số mũ quá lớn');
      return kLuyThuaNguyen(c, Number(r[0]));
    }
    const s = kDau(c);
    if(s === 0){ if(r[0] > 0n) return K0; nem('khongHoTro', 'chia cho 0'); }
    if(s < 0) nem('ngoaiMien', 'luỹ thừa phân số của số âm');
    return kExp(kNhanQ(kLn(c), r));
  }

  // ---- hằng lượng giác
  function tachPi(c){              // c = q*pi thì trả q, không thì null
    if(c.d) return null;
    if(c.n.size === 0) return Q0;
    if(c.n.size !== 1) return null;
    const t = c.n.values().next().value, a = donLaAtDon(t.m);
    return a && a.loai === 'pi' ? t.q : null;
  }
  function kCosPi(q){              // cos(q*pi)
    let n = q[0] % (2n * q[1]); if(n < 0n) n += 2n * q[1];
    let x = Q(n, q[1]);
    if(qSoSanh(x, Q1) > 0) x = qTru([2n, 1n], x);
    if(qSoSanh(x, QNUA) > 0) return kAm(kCosPi0(qTru(Q1, x)));
    return kCosPi0(x);
  }
  function kCosPi0(x){             // 0 <= x <= 1/2
    if(x[0] === 0n) return K1;
    if(x[1] === 2n) return K0;
    if(x[1] === 3n) return kQ(QNUA);
    if(x[1] === 4n) return kNhanQ(kLuyThuaQ(kNguyen(2), QNUA), QNUA);
    if(x[1] === 6n) return kNhanQ(kLuyThuaQ(kNguyen(3), QNUA), QNUA);
    return kHam('cos', kNhanQ(kPi(), x));
  }
  function kCos(c){
    if(kLa0(c)) return K1;
    const q = tachPi(c); if(q) return kCosPi(q);
    if(kDau(c) < 0) c = kAm(c);
    return kHam('cos', c);
  }
  function kSin(c){
    if(kLa0(c)) return K0;
    const q = tachPi(c); if(q) return kCosPi(qTru(QNUA, q));
    if(kDau(c) < 0) return kAm(kHam('sin', kAm(c)));
    return kHam('sin', c);
  }
  function kAtan(c){
    const s = kDau(c);
    if(s === 0) return K0;
    if(s < 0) return kAm(kAtan(kAm(c)));
    if(c.r && c.r[0] === 1n && c.r[1] === 1n) return kNhanQ(kPi(), [1n, 4n]);
    if(!c.d && c.n.size === 1 && !c.r){
      const can3 = kLuyThuaQ(kNguyen(3), QNUA);
      if(kBang(c, can3)) return kNhanQ(kPi(), [1n, 3n]);
      if(kBang(c, kNhanQ(can3, [1n, 3n]))) return kNhanQ(kPi(), [1n, 6n]);
    }
    return kHam('atan', c);
  }

  // ---- in hệ số theo cú pháp đầu vào
  function boc(s){ return /^[a-z0-9.]+$/i.test(s) ? s : '(' + s + ')'; }
  function atomIn(key){
    const a = NT.get(key);
    if(a.loai === 'pi') return 'pi';
    if(a.loai === 'lnp') return 'ln(' + a.p + ')';
    if(a.loai === 'ln') return 'ln(' + kIn(a.arg) + ')';
    return a.ten + '(' + kIn(a.arg) + ')';
  }
  // in một đơn thức q*m (thêm thừa số chuỗi `them` vào tử nếu có); trả [dấu, thân]
  function donIn(q, m, them){
    const tu = [], mau = [];
    const an = q[0] < 0n ? -q[0] : q[0];
    if(m.pr.length){
      const nhom = new Map();
      for(const x of m.pr){ const k = x[1][1].toString(); nhom.set(k, (nhom.get(k) || 1n) * x[0] ** x[1][0]); }
      for(const [k, b] of nhom) tu.push(k === '2' ? 'sqrt(' + b + ')' : b + '^(1/' + k + ')');
    }
    if(m.ex){
      const u = m.ex; let xong = false;
      if(u.r && u.r[1] === 1n){
        const k = u.r[0], ak = k < 0n ? -k : k;
        (k > 0n ? tu : mau).push(ak === 1n ? 'e' : 'e^' + ak); xong = true;
      } else if(!u.d && u.n.size === 1){
        const t = u.n.values().next().value, a = donLaAtDon(t.m);
        if(a && a.loai === 'ln'){
          const b = boc(kIn(a.arg));
          tu.push(t.q[0] === 1n && t.q[1] === 2n ? 'sqrt(' + kIn(a.arg) + ')' : b + '^(' + t.q[0] + (t.q[1] === 1n ? '' : '/' + t.q[1]) + ')');
          xong = true;
        }
      }
      if(!xong) tu.push('e^(' + kIn(u) + ')');
    }
    for(const x of m.at){ const s = atomIn(x[0]), ae = Math.abs(x[1]); (x[1] > 0 ? tu : mau).push(ae === 1 ? s : s + '^' + ae); }
    if(them) tu.push(them);
    if(an !== 1n || tu.length === 0) tu.unshift(an.toString());
    if(q[1] !== 1n) mau.unshift(q[1].toString());
    let s = tu.join('*');
    if(mau.length) s += '/' + (mau.length > 1 ? '(' + mau.join('*') + ')' : mau[0]);
    return [q[0] < 0n ? '-' : '', s];
  }
  function polyIn(P){
    if(P.size === 0) return '0';
    const ts = Array.from(P.keys()).sort().map(function(k){ const t = P.get(k); return donIn(t.q, t.m); });
    if(ts[0][0] === '-'){ const i = ts.findIndex(function(x){ return x[0] === ''; }); if(i > 0){ const x = ts.splice(i, 1)[0]; ts.unshift(x); } }
    let s = '';
    ts.forEach(function(x, i){ s += (i === 0 ? x[0] : (x[0] === '-' ? '-' : '+')) + x[1]; });
    return s;
  }
  function kIn(k){
    if(!k.d) return polyIn(k.n);
    const tu = polyIn(k.n), mau = polyIn(k.d);
    return (k.n.size > 1 ? '(' + tu + ')' : tu) + '/(' + mau + ')';
  }

  // ---------------------------------------------------------------- đa thức Laurent theo L = ln(t), hệ số K
  // LP = null (bằng 0) hoặc { lo: bậc thấp nhất của L, a: [K...] }
  function lpK(k){ return k.n.size === 0 ? null : { lo: 0, a: [k] }; }
  const LP1 = { lo: 0, a: [K1] };
  function lpGon(lo, a){
    let i = 0, j = a.length;
    while(i < j && a[i].n.size === 0) i++;
    while(j > i && a[j - 1].n.size === 0) j--;
    if(i === j) return null;
    return (i === 0 && j === a.length) ? { lo: lo, a: a } : { lo: lo + i, a: a.slice(i, j) };
  }
  function lpCong(x, y){
    if(!x) return y; if(!y) return x;
    if(x.lo === 0 && y.lo === 0 && x.a.length === 1 && y.a.length === 1){ const s = kCong(x.a[0], y.a[0]); return s.n.size ? { lo: 0, a: [s] } : null; }
    const lo = Math.min(x.lo, y.lo), hi = Math.max(x.lo + x.a.length, y.lo + y.a.length), a = [];
    for(let i = lo; i < hi; i++){
      const p = x.a[i - x.lo], q = y.a[i - y.lo];
      a.push(p && q ? kCong(p, q) : (p || q || K0));
    }
    return lpGon(lo, a);
  }
  function lpNhan(x, y){
    if(!x || !y) return null;
    if(x.a.length === 1 && y.a.length === 1){ const p = kNhan(x.a[0], y.a[0]); return p.n.size ? { lo: x.lo + y.lo, a: [p] } : null; }
    const a = []; for(let i = 0; i < x.a.length + y.a.length - 1; i++) a.push(K0);
    for(let i = 0; i < x.a.length; i++) for(let j = 0; j < y.a.length; j++) a[i + j] = kCong(a[i + j], kNhan(x.a[i], y.a[j]));
    return lpGon(x.lo + y.lo, a);
  }
  function lpNhanK(x, k){ if(!x || k.n.size === 0) return null; return lpGon(x.lo, x.a.map(function(c){ return kNhan(c, k); })); }
  function lpThuan(x){ return x && x.lo === 0 && x.a.length === 1 ? x.a[0] : null; }   // K nếu không chứa L

  // ---------------------------------------------------------------- chuỗi cụt
  // S = { d, v, c, o }: tổng c[i] * t^((v+i)/d) + O(t^(o/d)); o = VC nghĩa là đúng tuyệt đối (hữu hạn hạng).
  // Chuỗi rỗng không đúng tuyệt đối có v = o.
  function sTao(d, v, c, o){ return { d: d, v: v, c: c, o: o }; }
  const S0 = sTao(1, 0, [], VC);
  function sHang(k){ return k.n.size === 0 ? S0 : sTao(1, 0, [lpK(k)], VC); }
  function sGon(A){
    const c = A.c; let i = 0, j = c.length;
    while(i < j && c[i] === null) i++;
    while(j > i && c[j - 1] === null) j--;
    if(i === j) return A.o === VC ? S0 : sTao(A.d, A.o, [], A.o);
    if(i === 0 && j === c.length) return A;
    return sTao(A.d, A.v + i, c.slice(i, j), A.o);
  }
  function uclnSo(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
  function sDoiD(A, D){
    if(A.d === D) return A;
    const f = D / A.d, c = [];
    if(D > 5040) nem('khongHoTro', 'mẫu số mũ quá lớn');
    for(let i = 0; i < A.c.length; i++){ c.push(A.c[i]); if(i < A.c.length - 1) for(let j = 1; j < f; j++) c.push(null); }
    return sTao(D, A.v * f, c, A.o === VC ? VC : A.o * f);
  }
  function sRutD(A){
    A = sGon(A);
    if(A.d === 1) return A;
    let g = A.d;
    if(A.o !== VC) g = uclnSo(g, A.o);
    for(let i = 0; i < A.c.length && g > 1; i++) if(A.c[i] !== null) g = uclnSo(g, A.v + i);
    if(g <= 1) return A;
    const c = [];
    for(let i = 0; i < A.c.length; i += g) c.push(A.c[i]);
    return sTao(A.d / g, A.v / g, c, A.o === VC ? VC : A.o / g);
  }
  function sChungD(A, B){ const D = A.d / uclnSo(A.d, B.d) * B.d; return [sDoiD(A, D), sDoiD(B, D)]; }
  function sCong(A, B){
    if(A.d !== B.d){ const x = sChungD(A, B); A = x[0]; B = x[1]; }
    const o = Math.min(A.o, B.o);
    const va = A.c.length ? A.v : VC, vb = B.c.length ? B.v : VC, v = Math.min(va, vb);
    if(v === VC) return o === VC ? S0 : sTao(A.d, o, [], o);
    const het = o !== VC ? o : Math.max(A.c.length ? A.v + A.c.length : -VC, B.c.length ? B.v + B.c.length : -VC);
    if(het <= v) return sTao(A.d, o, [], o);
    const c = [];
    for(let i = v; i < het; i++){
      const x = A.c[i - A.v], y = B.c[i - B.v];
      c.push(lpCong(x === undefined ? null : x, y === undefined ? null : y));
    }
    return sGon(sTao(A.d, v, c, o));
  }
  function sAm(A){ return sTao(A.d, A.v, A.c.map(function(x){ return x ? { lo: x.lo, a: x.a.map(kAm) } : null; }), A.o); }
  function sTru(A, B){ return sCong(A, sAm(B)); }
  function sNhanK(A, k){ if(k.n.size === 0) return S0; return sGon(sTao(A.d, A.v, A.c.map(function(x){ return lpNhanK(x, k); }), A.o)); }
  function sNhan(A, B){
    if(A.d !== B.d){ const x = sChungD(A, B); A = x[0]; B = x[1]; }
    if((A.c.length === 0 && A.o === VC) || (B.c.length === 0 && B.o === VC)) return S0;
    const o = Math.min(A.v + B.o, B.v + A.o);
    if(A.c.length === 0 || B.c.length === 0) return sTao(A.d, o, [], o);
    const v = A.v + B.v; let len = A.c.length + B.c.length - 1;
    if(o !== VC) len = Math.min(len, o - v);
    if(len <= 0) return sTao(A.d, o, [], o);
    const c = new Array(len).fill(null);
    for(let i = 0; i < A.c.length && i < len; i++){
      const x = A.c[i]; if(x === null) continue;
      kiemHan();
      const m = Math.min(B.c.length, len - i);
      for(let j = 0; j < m; j++){ const y = B.c[j]; if(y !== null) c[i + j] = lpCong(c[i + j], lpNhan(x, y)); }
    }
    return sGon(sTao(A.d, v, c, o));
  }
  function sCat(A, o){             // cắt về O(t^(o/d))
    if(A.o <= o) return A;
    if(A.c.length === 0 || o <= A.v) return sTao(A.d, o, [], o);
    return sGon(sTao(A.d, A.v, A.c.slice(0, o - A.v), o));
  }
  // hạng đầu chắc chắn khác 0
  function sDau(A){
    A = sGon(A);
    if(!A.c.length){
      if(A.o === VC) nem('khongHoTro', 'biểu thức bằng 0 (chia cho 0 hoặc ln 0)');
      nem('thieuBac', 'các hạng đầu triệt tiêu hết');
    }
    const lp = A.c[0];
    if(kDau(lp.a[lp.a.length - 1]) === 0) nem('khongChac', 'hệ số đầu');
    if(lp.a.length > 1 && kDau(lp.a[0]) === 0) nem('khongChac', 'hệ số đầu');
    return { S: A, lp: lp };
  }
  // tách S = đầu * t^(v/d) * (1 + delta); trả {S, lp, li (nghịch đảo hạng đầu), delta, len}
  function tachDau(A, N, choPhepL){
    const x = sDau(A), S = x.S, lp = x.lp;
    if(lp.a.length !== 1) nem('khongHoTro', 'hệ số đầu chứa nhiều bậc của ln');
    if(!choPhepL && lp.lo !== 0) nem('khongHoTro', 'hệ số đầu chứa ln');
    const li = { lo: -lp.lo, a: [kNghich(lp.a[0])] };
    const len = S.o === VC ? S.c.length - 1 + N * S.d : S.o - S.v;
    const c = [];
    for(let i = 1; i < S.c.length && i < len; i++) c.push(lpNhan(S.c[i], li));
    const delta = sGon(sTao(S.d, 1, c, S.o === VC && S.c.length === 1 ? VC : len));
    return { S: S, lp: lp, li: li, delta: delta, len: len, don: S.o === VC && S.c.length === 1 };
  }
  function sNghich(A, N){
    const x = tachDau(A, N, true), S = x.S;
    if(x.don) return sTao(S.d, -S.v, [x.li], VC);
    const u = x.delta, len = x.len, q = [LP1];
    for(let n = 1; n < len; n++){
      kiemHan();
      let s = null;
      for(let i = 1; i <= n; i++){
        if(i < u.v) continue;
        const ui = u.c[i - u.v];
        if(ui === undefined) break;
        if(ui === null) continue;
        s = lpCong(s, lpNhan(ui, q[n - i]));
      }
      q.push(s ? { lo: s.lo, a: s.a.map(kAm) } : null);
    }
    return sGon(sTao(S.d, -S.v, q.map(function(y){ return lpNhan(y, x.li); }), -S.v + len));
  }
  function sChia(A, B, N){ return sNhan(A, sNghich(B, N)); }
  // tổng Horner: he(j) là hệ số K của delta^j, j = 0..J
  function horner(delta, J, he){
    let acc = sHang(he(J));
    for(let j = J - 1; j >= 0; j--) acc = sCong(sHang(he(j)), sNhan(delta, acc));
    return acc;
  }
  function soHang(delta, len){ return delta.c.length ? Math.ceil(len / delta.v) : 0; }
  function sLuyThuaQ(A, r, N){     // r = [p, q] BigInt
    A = sGon(A);
    if(r[0] === 0n) return sHang(K1);
    if(A.c.length === 0 && A.o === VC){ if(r[0] > 0n) return S0; nem('khongHoTro', 'chia cho 0'); }
    if(r[0] > 1000000n || r[0] < -1000000n || r[1] > 64n) nem('khongHoTro', 'số mũ quá lớn');
    const p = Number(r[0]), q = Number(r[1]);
    if(q === 1 && Math.abs(p) <= 16){
      let B = p < 0 ? sNghich(A, N) : A, n = Math.abs(p), kq = null;
      while(n > 0){ if(n & 1) kq = kq ? sNhan(kq, B) : B; n >>= 1; if(n) B = sNhan(B, B); }
      return kq;
    }
    const x = tachDau(A, N, true), S = x.S;
    if((x.lp.lo * p) % q !== 0) nem('khongHoTro', 'luỹ thừa phân số của ln');
    let heDau = x.lp.a[0], doiDau = false;
    if(q !== 1 && x.lp.lo !== 0){
      // cơ số ~ c*L^k với L = ln(t) < 0: phải dương, và (c*L^k)^r = |c|^r * (-L)^(k*r)
      if(dauDan(x.lp) < 0) nem('ngoaiMien', 'luỹ thừa phân số của số âm');
      if(kDau(heDau) < 0) heDau = kAm(heDau);
      doiDau = (Math.abs(x.lp.lo * p / q) % 2) === 1;
    }
    let heMoi = kLuyThuaQ(heDau, r);
    if(doiDau) heMoi = kAm(heMoi);
    const dau = { lo: x.lp.lo * p / q, a: [heMoi] };
    const g = uclnSo(S.v * p, S.d * q) || 1;
    let P;
    if(x.don) P = sTao(1, 0, [LP1], VC);
    else {
      const J = soHang(x.delta, x.len);
      // (1+delta)^r = tổng C(r,j) delta^j
      const hs = [Q1]; for(let j = 1; j <= J; j++) hs.push(qNhan(hs[j - 1], Q(r[0] - BigInt(j - 1) * r[1], r[1] * BigInt(j))));
      P = sCong(horner(x.delta, J, function(j){ return kQ(hs[j]); }), sTao(S.d, x.len, [], x.len));
    }
    // nhân với hạng đầu^r: đổi đơn vị số mũ sang 1/(d*q)
    P = sDoiD(P, P.d * q);
    const D = S.d * q;
    if(P.d !== D) P = sDoiD(P, D);
    const kq = sTao(D, P.v + S.v * p, P.c.map(function(y){ return lpNhan(y, dau); }), P.o === VC ? VC : P.o + S.v * p);
    return sRutD(kq);
  }
  function sDich(A, p, q){          // nhân với t^(p/q)
    if(p === 0) return A;
    const D = A.d / uclnSo(A.d, q) * q; A = sDoiD(A, D);
    const k = p * (D / q);
    return sTao(D, A.v + k, A.c, A.o === VC ? VC : A.o + k);
  }
  function sExp(A, N){
    A = sGon(A);
    if(A.c.length && A.v < 0) nem('khongHoTro', 'exp của đại lượng vô cực');
    let k0 = K0, a1 = null, delta = A;
    if(A.c.length && A.v === 0){
      const lp = A.c[0];
      for(let i = 0; i < lp.a.length; i++){
        const b = lp.lo + i;
        if(b === 0) k0 = lp.a[i];
        else if(b === 1 && lp.a[i].r) a1 = lp.a[i].r;
        else if(lp.a[i].n.size) nem('khongHoTro', 'exp của ln bậc cao');
      }
      delta = sGon(sTao(A.d, 1, A.c.slice(1), A.o));
    }
    let P;
    if(delta.c.length === 0 && delta.o === VC) P = sHang(K1);
    else {
      if(delta.o === VC) delta = sCat(delta, delta.v + N * delta.d);
      if(delta.o <= 0) nem('thieuBac', 'exp');
      const J = soHang(delta, delta.o);
      const gt = [1n]; for(let j = 1; j <= J; j++) gt.push(gt[j - 1] * BigInt(j));
      P = sCong(horner(delta, J, function(j){ return kQ([1n, gt[j]]); }), sTao(delta.d, delta.o, [], delta.o));
    }
    P = sNhanK(P, kExp(k0));
    if(a1){
      if(a1[1] > 64n || a1[0] > 100000n || a1[0] < -100000n) nem('khongHoTro', 'số mũ quá lớn');
      P = sRutD(sDich(P, Number(a1[0]), Number(a1[1])));
    }
    return P;
  }
  function sLn(A, N){
    const x = tachDau(A, N, false), S = x.S;
    const lnc = kLn(x.lp.a[0]);
    const dau = lpGon(0, [lnc, kQ(Q(BigInt(S.v), BigInt(S.d)))]);
    const hang = dau ? sTao(1, 0, [dau], VC) : S0;
    if(x.don) return hang;
    const J = soHang(x.delta, x.len);
    const W = horner(x.delta, J, function(j){ return j === 0 ? K0 : kQ(Q(j % 2 ? 1n : -1n, BigInt(j))); });
    return sCong(hang, sCong(W, sTao(S.d, x.len, [], x.len)));
  }
  // tách hằng c0 (không chứa ln) và phần nhỏ delta của chuỗi có bậc >= 0
  function tachHang(A, N, ten){
    A = sGon(A);
    if(A.c.length && A.v < 0) nem('khongHoTro', ten + ' của đại lượng vô cực');
    let c0 = K0, delta = A;
    if(A.c.length && A.v === 0){
      c0 = lpThuan(A.c[0]); if(!c0) nem('khongHoTro', ten + ' của ln');
      delta = sGon(sTao(A.d, 1, A.c.slice(1), A.o));
    }
    const dung = delta.c.length === 0 && delta.o === VC;
    if(!dung){
      if(delta.o === VC) delta = sCat(delta, delta.v + N * delta.d);
      if(delta.o <= 0) nem('thieuBac', ten);
    }
    return { c0: c0, delta: delta, dung: dung };
  }
  function sSinCos(A, N){
    const x = tachHang(A, N, 'sin/cos');
    const s0 = kSin(x.c0), c0 = kCos(x.c0);
    if(x.dung) return [sHang(s0), sHang(c0)];
    const d = x.delta, z = sNhan(d, d);
    const J = z.c.length ? Math.ceil(d.o / z.v) + 1 : 0;
    const gt = [1n]; for(let j = 1; j <= 2 * J + 1; j++) gt.push(gt[j - 1] * BigInt(j));
    const du = sTao(d.d, d.o, [], d.o);
    const C = sCong(horner(z, J, function(j){ return kQ([j % 2 ? -1n : 1n, gt[2 * j]]); }), du);
    const Sn = sNhan(d, horner(z, J, function(j){ return kQ([j % 2 ? -1n : 1n, gt[2 * j + 1]]); }));
    if(kLa0(x.c0)) return [Sn, C];
    return [sCong(sNhanK(C, s0), sNhanK(Sn, c0)), sTru(sNhanK(C, c0), sNhanK(Sn, s0))];
  }
  function dauDan(lp){             // dấu của hệ số đầu khi t -> 0+ (L -> -vô cực)
    const hi = lp.lo + lp.a.length - 1;
    return kDau(lp.a[lp.a.length - 1]) * (hi % 2 ? -1 : 1);
  }
  function sAtanNho(W){            // atan của chuỗi bậc > 0
    W = sGon(W);
    if(W.c.length === 0) return W;
    const z = sNhan(W, W), oo = W.o === VC ? VC : W.o;
    if(oo === VC) nem('khongHoTro', 'atan');
    const J = Math.ceil(oo / z.v) + 1;
    return sNhan(W, horner(z, J, function(j){ return kQ(Q(j % 2 ? -1n : 1n, BigInt(2 * j + 1))); }));
  }
  function sAtan(A, N){
    A = sGon(A);
    if(A.c.length && A.v < 0){
      const s = dauDan(sDau(A).lp);
      return sTru(sHang(kNhanQ(kPi(), [BigInt(s), 2n])), sAtan(sNghich(A, N), N));
    }
    const x = tachHang(A, N, 'atan');
    if(x.dung) return sHang(kAtan(x.c0));
    if(kLa0(x.c0)) return sAtanNho(x.delta);
    // atan(u) = atan(c0) + atan((u-c0)/(1+c0*u))
    const mau = sCong(sHang(kCong(K1, kNhan(x.c0, x.c0))), sNhanK(x.delta, x.c0));
    return sCong(sHang(kAtan(x.c0)), sAtanNho(sChia(x.delta, mau, N)));
  }
  function sAsin(A, N){
    const W = sGon(sTru(sHang(K1), sNhan(A, A)));
    if(W.c.length === 0 && W.o === VC){      // A = +-1 đúng tuyệt đối
      const k = lpThuan(sGon(A).c[0]);
      return sHang(kNhanQ(kPi(), [BigInt(kDau(k)), 2n]));
    }
    return sAtan(sChia(A, sLuyThuaQ(W, QNUA, N), N), N);
  }
  function sAbs(A){
    A = sGon(A);
    if(A.c.length === 0) return A.o === VC ? A : nem('thieuBac', 'abs');
    return dauDan(sDau(A).lp) < 0 ? sAm(A) : A;
  }

  // ---------------------------------------------------------------- cây cú pháp riêng
  let MP = null;                   // math.js đọc số dạng BigNumber để giữ đúng số thập phân
  function docCay(chuoi){
    if(!MP){ MP = math.create(math.all); MP.config({ number: 'BigNumber', precision: 400 }); }
    let goc;
    try { goc = MP.parse(String(chuoi)); } catch(e){ nem('khongHoTro', 'không đọc được biểu thức'); }
    return doiCay(goc);
  }
  const TEN_PHEP = { add: '+', subtract: '-', multiply: '*', divide: '/' };
  function doiCay(n){
    if(n.isParenthesisNode) return doiCay(n.content);
    if(n.isConstantNode){
      const v = n.value; let s;
      if(v && typeof v.toFixed === 'function' && typeof v !== 'number'){
        if(typeof v.isFinite === 'function' && !v.isFinite()) nem('khongHoTro', 'số không hữu hạn');
        if(typeof v.precision === 'function' && v.precision() >= 399) nem('khongHoTro', 'số quá dài');
        s = v.toFixed();
      } else if(typeof v === 'number'){ if(!isFinite(v)) nem('khongHoTro', 'số không hữu hạn'); s = String(v); }
      else nem('khongHoTro', 'hằng lạ');
      return { k: 'num', q: qTuThapPhan(s) };
    }
    if(n.isSymbolNode) return { k: 'sym', ten: n.name };
    if(n.isOperatorNode){
      const a = n.args.map(doiCay);
      if(TEN_PHEP[n.fn] && a.length === 2) return { k: 'op', op: TEN_PHEP[n.fn], a: a[0], b: a[1] };
      if(n.fn === 'pow') return { k: 'pow', a: a[0], b: a[1] };
      if(n.fn === 'unaryMinus') return { k: 'neg', a: a[0] };
      if(n.fn === 'unaryPlus') return a[0];
      if(n.fn === 'factorial') return { k: 'fn', ten: 'factorial', args: a };
      nem('khongHoTro', 'phép toán lạ: ' + n.fn);
    }
    if(n.isFunctionNode && n.fn && n.fn.name) return { k: 'fn', ten: n.fn.name, args: n.args.map(doiCay) };
    nem('khongHoTro', 'cú pháp không hỗ trợ');
  }
  function chuaBien(n, bien){
    switch(n.k){
      case 'num': return false;
      case 'sym': return n.ten === bien;
      case 'neg': return chuaBien(n.a, bien);
      case 'op': case 'pow': return chuaBien(n.a, bien) || chuaBien(n.b, bien);
      default: return n.args.some(function(x){ return chuaBien(x, bien); });
    }
  }
  const nutPhep = function(op, a, b){ return { k: 'op', op: op, a: a, b: b }; };
  const nutHam = function(ten, a){ return { k: 'fn', ten: ten, args: [a] }; };
  const NUT1 = { k: 'num', q: Q1 };

  // ---------------------------------------------------------------- tính chuỗi của một nút
  // mt = { bien, X (chuỗi của biến), N }
  function hangNut(n, mt){          // giá trị K của nút hằng
    const S = sGon(danhGia(n, mt));
    if(S.c.length === 0 && S.o === VC) return K0;
    const k = S.o === VC && S.v === 0 && S.c.length === 1 ? lpThuan(S.c[0]) : null;
    if(!k) nem('khongHoTro', 'hằng không tính được');
    return k;
  }
  function nguyenKhongAm(k, ten){
    if(!k.r || k.r[1] !== 1n || k.r[0] < 0n || k.r[0] > 3000n) nem('khongHoTro', ten + ' cần số nguyên không âm vừa phải');
    return k.r[0];
  }
  function giaiThua(n){ let f = 1n; for(let i = 2n; i <= n; i++) f *= i; return f; }
  function danhGia(n, mt){
    kiemHan();
    const N = mt.N;
    switch(n.k){
      case 'num': return sHang(kQ(n.q));
      case 'sym':
        if(n.ten === mt.bien) return mt.X;
        if(n.ten === 'pi') return sHang(kPi());
        if(n.ten === 'e') return sHang(kExp(K1));
        nem('khongHoTro', 'ký hiệu lạ: ' + n.ten);
        break;
      case 'neg': return sAm(danhGia(n.a, mt));
      case 'op': {
        const A = danhGia(n.a, mt), B = danhGia(n.b, mt);
        if(n.op === '+') return sCong(A, B);
        if(n.op === '-') return sTru(A, B);
        if(n.op === '*') return sNhan(A, B);
        return sChia(A, B, N);
      }
      case 'pow': {
        if(!chuaBien(n.b, mt.bien)){
          const kb = hangNut(n.b, mt);
          if(kb.r) return sLuyThuaQ(danhGia(n.a, mt), kb.r, N);
        }
        const F = danhGia(n.a, mt), G = danhGia(n.b, mt);
        return sExp(sNhan(G, sLn(F, N)), N);
      }
      default: return danhGiaHam(n, mt);
    }
  }
  function danhGiaHam(n, mt){
    const N = mt.N, ten = n.ten, a = n.args;
    const mot = function(){ if(a.length !== 1) nem('khongHoTro', ten + ' cần 1 đối số'); return danhGia(a[0], mt); };
    const S1 = sHang(K1);
    switch(ten){
      case 'sqrt': return sLuyThuaQ(mot(), QNUA, N);
      case 'cbrt': { const A = sGon(mot()); if(A.c.length && dauDan(sDau(A).lp) < 0) return sAm(sLuyThuaQ(sAm(A), [1n, 3n], N)); return sLuyThuaQ(A, [1n, 3n], N); } // căn bậc ba thực: cbrt(−u) = −cbrt(u)
      case 'abs': return sAbs(mot());
      case 'exp': return sExp(mot(), N);
      case 'ln': return sLn(mot(), N);
      case 'log10': return sNhanK(sLn(mot(), N), kNghich(kLnQ([10n, 1n])));
      case 'log2': return sNhanK(sLn(mot(), N), kNghich(kLnQ([2n, 1n])));
      case 'log':
        if(a.length === 2) return sChia(sLn(danhGia(a[0], mt), N), sLn(danhGia(a[1], mt), N), N);
        return sNhanK(sLn(mot(), N), kNghich(kLnQ([10n, 1n])));
      case 'sin': return sSinCos(mot(), N)[0];
      case 'cos': return sSinCos(mot(), N)[1];
      case 'tan': { const x = sSinCos(mot(), N); return sChia(x[0], x[1], N); }
      case 'cot': { const x = sSinCos(mot(), N); return sChia(x[1], x[0], N); }
      case 'sec': return sNghich(sSinCos(mot(), N)[1], N);
      case 'csc': return sNghich(sSinCos(mot(), N)[0], N);
      case 'atan': return sAtan(mot(), N);
      case 'acot': return sAtan(sNghich(mot(), N), N);
      case 'asin': return sAsin(mot(), N);
      case 'acos': return sTru(sHang(kNhanQ(kPi(), QNUA)), sAsin(mot(), N));
      case 'sinh': { const E = sExp(mot(), N); return sNhanK(sTru(E, sNghich(E, N)), kQ(QNUA)); }
      case 'cosh': { const E = sExp(mot(), N); return sNhanK(sCong(E, sNghich(E, N)), kQ(QNUA)); }
      case 'tanh': { const E = sExp(mot(), N), Ei = sNghich(E, N); return sChia(sTru(E, Ei), sCong(E, Ei), N); }
      case 'asinh': { const U = mot(); return sLn(sCong(U, sLuyThuaQ(sCong(sNhan(U, U), S1), QNUA, N)), N); }
      case 'acosh': { const U = mot(); return sLn(sCong(U, sLuyThuaQ(sTru(sNhan(U, U), S1), QNUA, N)), N); }
      case 'atanh': { const U = mot(); return sNhanK(sLn(sChia(sCong(S1, U), sTru(S1, U), N), N), kQ(QNUA)); }
      case 'factorial': {
        if(a.length !== 1 || chuaBien(a[0], mt.bien)) nem('khongHoTro', 'giai thừa của biểu thức chứa biến');
        return sHang(kQ([giaiThua(nguyenKhongAm(hangNut(a[0], mt), 'giai thừa')), 1n]));
      }
      case 'nCr': case 'nPr': {
        if(a.length !== 2 || chuaBien(a[0], mt.bien) || chuaBien(a[1], mt.bien)) nem('khongHoTro', ten + ' cần 2 hằng');
        const nn = nguyenKhongAm(hangNut(a[0], mt), ten), kk = nguyenKhongAm(hangNut(a[1], mt), ten);
        if(kk > nn) return S0;
        let v = giaiThua(nn) / giaiThua(nn - kk); if(ten === 'nCr') v /= giaiThua(kk);
        return sHang(kQ([v, 1n]));
      }
      default: nem('khongHoTro', 'hàm không hỗ trợ: ' + ten);
    }
  }

  // ---------------------------------------------------------------- giới hạn một phía
  // mt0 = { bien, diem: {k: K} | {vc: +1|-1}, s: +1|-1 }; đổi biến để t -> 0+
  function bienChuoi(mt0){
    const d = mt0.diem;
    // thang mũ ở vô cực: t = e^(-x) (hoặc e^x ở -inf) nên x = -+ln(t), e^(c*x) = t^(-+c)
    if(d.vc && mt0.mu) return sTao(1, 0, [{ lo: 1, a: [kNguyen(-d.vc)] }], VC);
    if(d.vc) return sTao(1, -1, [lpK(kNguyen(d.vc))], VC);
    if(kLa0(d.k)) return sTao(1, 1, [lpK(kNguyen(mt0.s))], VC);
    return sTao(1, 0, [lpK(d.k), lpK(kNguyen(mt0.s))], VC);
  }
  const DAY_BAC = [4, 8, 16, 32];
  // chạy fn(S) với bậc tăng dần cho tới khi không còn thiếu bậc
  function voiBac(n, mt0, fn){
    const X = bienChuoi(mt0);
    for(const N of DAY_BAC){
      try { return fn(sGon(danhGia(n, { bien: mt0.bien, X: X, N: N }))); }
      catch(e){ if(!e || e.loiChuoi !== 'thieuBac') throw e; }
    }
    nem('khongHoTro', 'các hạng đầu triệt tiêu đến bậc 32');
  }
  const GH = {
    hh: function(k){ return { loai: 'huuHan', k: k }; },
    vc: function(s){ return { loai: s > 0 ? '+inf' : '-inf' }; }
  };
  function docGioiHan(S){
    if(!S.c.length){
      if(S.o === VC || S.o > 0) return GH.hh(K0);
      nem('thieuBac', 'chưa thấy hạng đầu');
    }
    if(S.v > 0) return GH.hh(K0);
    const lp = sDau(S).lp, hi = lp.lo + lp.a.length - 1;
    if(S.v < 0 || hi > 0) return GH.vc(dauDan(lp));
    if(hi < 0) return GH.hh(K0);
    return GH.hh(lp.a[lp.a.length - 1]);
  }
  function ghChuoi(n, mt0){
    try { return voiBac(n, mt0, docGioiHan); }
    catch(e){
      if(!e || e.loiChuoi !== 'khongHoTro' || !mt0.diem.vc || mt0.mu) throw e;
      try { return voiBac(n, { bien: mt0.bien, diem: mt0.diem, s: mt0.s, mu: true }, docGioiHan); }
      catch(e2){ if(e2 && (e2.loiChuoi === 'quaHan' || e2.loiChuoi === 'khongChac')) throw e2; throw e; }
    }
  }
  function gomThuaSo(n){
    const ts = [];
    (function gom(x, mu){
      if(x.k === 'op' && x.op === '*'){ gom(x.a, mu); gom(x.b, mu); }
      else if(x.k === 'op' && x.op === '/'){ gom(x.a, mu); gom(x.b, -mu); }
      else if(x.k === 'neg'){ ts.push({ n: { k: 'num', q: [-1n, 1n] }, mu: 1 }); gom(x.a, mu); }
      else ts.push({ n: x, mu: mu });
    })(n, 1);
    return ts;
  }
  function chuoiHong(n, mt0){        // true nếu chuỗi của n thất bại vì 'khongHoTro'
    try { voiBac(n, mt0, function(S){ return S; }); return false; }
    catch(e){ if(e && e.loiChuoi === 'khongHoTro') return true; throw e; }
  }
  // định lý kẹp: (sin/cos của đại lượng thực) * (đại lượng tiến về 0) -> 0
  function ghKep(n, mt0){
    let A = null, coChan = false;
    for(const t of gomThuaSo(n)){
      if(t.mu > 0 && t.n.k === 'fn' && (t.n.ten === 'sin' || t.n.ten === 'cos') && t.n.args.length === 1 &&
         chuoiHong(t.n, mt0) && !chuoiHong(t.n.args[0], mt0)){ coChan = true; continue; }
      A = A ? nutPhep(t.mu > 0 ? '*' : '/', A, t.n) : (t.mu > 0 ? t.n : nutPhep('/', NUT1, t.n));
    }
    if(!coChan || !A) return null;
    const a = gh(A, mt0);
    return a.loai === 'huuHan' && kLa0(a.k) ? a : null;
  }
  // thương của hai chuỗi so theo hạng đầu t^a * P(ln t)
  function ghThuong(tu, mau, mt0){
    const dau = function(x){ return voiBac(x, mt0, function(S){ const lp = sDau(S).lp; return { v: S.v, d: S.d, lp: lp, hi: lp.lo + lp.a.length - 1 }; }); };
    let a, b;
    try { a = dau(tu); b = dau(mau); }
    catch(e){ if(e && e.loiChuoi === 'khongHoTro') return null; throw e; }
    const ss = a.v * b.d - b.v * a.d;
    if(ss > 0 || (ss === 0 && a.hi < b.hi)) return GH.hh(K0);
    if(ss < 0 || a.hi > b.hi) return GH.vc(dauDan(a.lp) * dauDan(b.lp));
    return GH.hh(kChia(a.lp.a[a.lp.a.length - 1], b.lp.a[b.lp.a.length - 1]));
  }
  function dauGH(r){ return r.loai === 'huuHan' ? kDau(r.k) : (r.loai === '+inf' ? 1 : -1); }
  // quy tắc "mũ trội hơn luỹ thừa": tích/thương có thừa số exp(G) với G -> vô cực kiểu luỹ thừa
  function ghTroi(n, mt0){
    const ts = gomThuaSo(n);
    let G = null, A = null;
    for(const t of ts){
      let g = null;
      if(t.n.k === 'fn' && t.n.ten === 'exp' && t.n.args.length === 1) g = t.n.args[0];
      else if(t.n.k === 'pow' && chuaBien(t.n.b, mt0.bien)) g = nutPhep('*', t.n.b, nutHam('ln', t.n.a));
      if(g){
        if(chuoiHong(t.n, mt0)){ if(t.mu < 0) g = { k: 'neg', a: g }; G = G ? nutPhep('+', G, g) : g; continue; }
      }
      A = A ? nutPhep(t.mu > 0 ? '*' : '/', A, t.n) : (t.mu > 0 ? t.n : nutPhep('/', NUT1, t.n));
    }
    if(!G) return null;
    const sg = voiBac(G, mt0, function(S){
      if(!S.c.length || S.v >= 0) return 0;
      const lp = sDau(S).lp;
      return lpThuan(lp) ? kDau(lp.a[0]) : 0;
    });
    if(sg === 0) return null;
    if(!A) return sg < 0 ? GH.hh(K0) : GH.vc(1);
    const sa = voiBac(A, mt0, function(S){ return dauDan(sDau(S).lp); });
    return sg < 0 ? GH.hh(K0) : GH.vc(sa);
  }
  function gh(n, mt0){
    let loi;
    try { return ghChuoi(n, mt0); }
    catch(e){ if(!e || e.loiChuoi !== 'khongHoTro') throw e; loi = e; }
    let r = null;
    const con = function(x){ return gh(x, mt0); };
    if(n.k === 'neg'){ const a = con(n.a); r = a.loai === 'huuHan' ? GH.hh(kAm(a.k)) : GH.vc(a.loai === '+inf' ? -1 : 1); }
    else if(n.k === 'pow'){
      const a = con(nutPhep('*', n.b, nutHam('ln', n.a)));
      r = a.loai === 'huuHan' ? GH.hh(kExp(a.k)) : (a.loai === '+inf' ? GH.vc(1) : GH.hh(K0));
    }
    else if(n.k === 'fn' && n.args.length === 1){
      const a = con(n.args[0]), hh = a.loai === 'huuHan', duong = a.loai === '+inf';
      switch(n.ten){
        case 'exp': r = hh ? GH.hh(kExp(a.k)) : (duong ? GH.vc(1) : GH.hh(K0)); break;
        case 'ln': if(duong) r = GH.vc(1); else if(hh && kDau(a.k) > 0) r = GH.hh(kLn(a.k)); break;
        case 'atan': r = hh ? GH.hh(kAtan(a.k)) : GH.hh(kNhanQ(kPi(), [duong ? 1n : -1n, 2n])); break;
        case 'sin': if(hh) r = GH.hh(kSin(a.k)); break;
        case 'cos': if(hh) r = GH.hh(kCos(a.k)); break;
        case 'sqrt': if(duong) r = GH.vc(1); else if(hh && kDau(a.k) > 0) r = GH.hh(kLuyThuaQ(a.k, QNUA)); break;
        case 'abs': if(!hh) r = GH.vc(1); else r = GH.hh(kDau(a.k) < 0 ? kAm(a.k) : a.k); break;
        case 'tanh': if(!hh) r = GH.hh(kNguyen(duong ? 1 : -1)); break;
        default: break;
      }
    }
    else if(n.k === 'op'){
      if(n.op === '*' || n.op === '/') r = ghTroi(n, mt0) || ghKep(n, mt0);
      if(!r && n.op === '/') r = ghThuong(n.a, n.b, mt0);
      if(!r){
        const a = con(n.a), b = con(n.b), ha = a.loai === 'huuHan', hb = b.loai === 'huuHan';
        if(n.op === '+' || n.op === '-'){
          const sb = n.op === '-' ? -1 : 1;
          if(ha && hb) r = GH.hh(sb > 0 ? kCong(a.k, b.k) : kTru(a.k, b.k));
          else if(ha) r = GH.vc(sb * dauGH(b));
          else if(hb) r = GH.vc(dauGH(a));
          else if(dauGH(a) === sb * dauGH(b)) r = GH.vc(dauGH(a));
        } else if(n.op === '*'){
          if(ha && hb) r = GH.hh(kNhan(a.k, b.k));
          else { const s = dauGH(a) * dauGH(b); if(s !== 0) r = GH.vc(s); }
        } else {
          if(ha && hb){ if(kDau(b.k) !== 0) r = GH.hh(kChia(a.k, b.k)); }
          else if(ha) r = GH.hh(K0);
          else if(hb){ const s = dauGH(a) * dauGH(b); if(s !== 0) r = GH.vc(s); }
        }
      }
    }
    if(!r) throw loi;
    return r;
  }

  // ---------------------------------------------------------------- API
  function batDau(hanMs){
    NT = new Map(); demBuoc = 0; loiCuoi = null;
    hanChot = Date.now() + (typeof hanMs === 'number' && hanMs > 0 ? hanMs : 8000);
  }
  function docDiem(x0, bien){
    const s = String(x0).trim().replace(/\s+/g, '');
    if(/^\+?(inf|oo|infinity|∞)$/i.test(s)) return { vc: 1 };
    if(/^-(inf|oo|infinity|∞)$/i.test(s)) return { vc: -1 };
    const n = docCay(s);
    if(chuaBien(n, bien)) nem('khongHoTro', 'điểm chứa biến');
    return { k: hangNut(n, { bien: bien, X: S0, N: 4 }) };
  }
  function ghiLoi(e){
    loiCuoi = e && e.loiChuoi ? e.loiChuoi + ': ' + e.tb : 'lỗi: ' + (e && e.message ? e.message : String(e));
    return null;
  }
  function xuat(r, them){
    const kq = r.loai === 'huuHan' ? { s: kIn(r.k), loai: 'huuHan' } : { s: r.loai === '+inf' ? 'inf' : '-inf', loai: r.loai };
    if(them) kq.motPhia = them;
    return kq;
  }
  // Giới hạn của f khi tenBien -> x0. phia: '+', '-' hoặc bỏ trống (hai phía).
  // Trả { s, loai: 'huuHan'|'+inf'|'-inf'|'khongTonTai' } hoặc null khi không quyết định được.
  // Khi không chỉ định phía mà hàm chỉ xác định (thực) ở một phía, trả giới hạn phía đó kèm motPhia.
  function gioiHan(f, tenBien, x0, phia, hanMs){
    try {
      batDau(hanMs);
      const bien = String(tenBien), cay = docCay(f), diem = docDiem(x0, bien);
      if(phia !== undefined && phia !== null && phia !== '' && phia !== '+' && phia !== '-') nem('khongHoTro', 'phía không hợp lệ');
      if(diem.vc) return xuat(gh(cay, { bien: bien, diem: diem, s: 1 }));
      if(phia === '+' || phia === '-') return xuat(gh(cay, { bien: bien, diem: diem, s: phia === '+' ? 1 : -1 }));
      const kq = [null, null], loi = [null, null];
      [1, -1].forEach(function(s, i){
        try { kq[i] = gh(cay, { bien: bien, diem: diem, s: s }); }
        catch(e){ if(e && e.loiChuoi === 'quaHan') throw e; loi[i] = e; }
      });
      if(kq[0] && kq[1]){
        const a = kq[0], b = kq[1];
        if(a.loai !== b.loai) return { s: 'khongTonTai', loai: 'khongTonTai' };
        if(a.loai !== 'huuHan') return xuat(a);
        const hieu = kTru(a.k, b.k);
        if(kLa0(hieu)) return xuat(a);
        kDau(hieu);                          // ném 'khongChac' nếu không chắc khác nhau
        return { s: 'khongTonTai', loai: 'khongTonTai' };
      }
      if(kq[0] && loi[1] && loi[1].loiChuoi === 'ngoaiMien') return xuat(kq[0], '+');
      if(kq[1] && loi[0] && loi[0].loiChuoi === 'ngoaiMien') return xuat(kq[1], '-');
      throw (loi[0] || loi[1]);
    } catch(e){ return ghiLoi(e); }
  }

  // khai triển một phía (s = +1/-1) đến số mũ bac (theo t); trả chuỗi S đã rút gọn mẫu số mũ
  function khaiTrienPhia(cay, bien, diem, s, bac){
    const X = bienChuoi({ bien: bien, diem: diem, s: s });
    let N = Math.max(4, bac + 2), S = null;
    for(let lan = 0; lan < 5; lan++, N *= 2){
      try {
        S = sRutD(danhGia(cay, { bien: bien, X: X, N: N }));
        if(S.o === VC || S.o > bac * S.d) return S;
      } catch(e){ if(!e || e.loiChuoi !== 'thieuBac') throw e; }
    }
    nem('khongHoTro', 'không đạt đủ bậc');
  }
  function muChuoi(n, d){ const q = Q(BigInt(n), BigInt(d)); return q[1] === 1n ? q[0].toString() : q[0] + '/' + q[1]; }
  function khaiTrienTrong(f, tenBien, x0, bac, hanMs){
    batDau(hanMs);
    const bien = String(tenBien), cay = docCay(f), diem = docDiem(x0, bien);
    bac = bac === undefined || bac === null ? 6 : Number(bac);
    if(!(bac >= -1000 && bac <= 64) || Math.floor(bac) !== bac) nem('khongHoTro', 'bậc không hợp lệ');
    const S = khaiTrienPhia(cay, bien, diem, 1, bac);
    const hs = [];
    for(let i = 0; i < S.c.length; i++){
      if(S.c[i] === null || S.v + i > bac * S.d) continue;
      const k = lpThuan(S.c[i]);
      if(!k) nem('khongHoTro', 'khai triển chứa ln của biến');
      kDau(k);
      hs.push({ e: S.v + i, k: k });
    }
    let motPhia = false;
    if(!diem.vc){
      if(S.d !== 1) motPhia = true;
      else {
        // đối chiếu với khai triển phía trái: hệ số bậc k phải bằng (-1)^k lần
        const T = khaiTrienPhia(cay, bien, diem, -1, bac);
        if(T.d !== 1) nem('khongHoTro', 'hai phía khai triển khác nhau');
        const trai = new Map();
        for(let i = 0; i < T.c.length; i++) if(T.c[i] !== null && T.v + i <= bac){ const k = lpThuan(T.c[i]); if(!k) nem('khongHoTro', 'khai triển chứa ln'); trai.set(T.v + i, k); }
        if(trai.size !== hs.length) nem('khongHoTro', 'hai phía khai triển khác nhau');
        for(const h of hs){
          const k = trai.get(h.e);
          if(!k || !kBang(k, (h.e % 2) ? kAm(h.k) : h.k)) nem('khongHoTro', 'hai phía khai triển khác nhau');
        }
      }
    }
    const dv = diem.vc ? -1 : 1;     // ở vô cực: t = 1/x (hoặc -1/x) nên số mũ của x đổi dấu
    let duE = S.o === VC ? null : Math.min(S.o, bac * S.d + 1);
    if(S.o === VC){                  // chuỗi hữu hạn đúng tuyệt đối: phần dư là hạng bị cắt đầu tiên (nếu có)
      for(let i = 0; i < S.c.length; i++) if(S.c[i] !== null && S.v + i > bac * S.d){ duE = S.v + i; break; }
    }
    return { S: S, hs: hs, diem: diem, bien: bien, motPhia: motPhia, dv: dv, duE: duE };
  }
  // Khai triển chuỗi của f quanh x0 đến bậc `bac`.
  // Trả { heSo: [{mu, c}], duBac, bien } : f = tổng c * bien^mu + O(bien^duBac); duBac = null nếu đúng tuyệt đối.
  // bien là "x" (x0 = 0 hoặc vô cực), "(x-x0)" cho x0 hữu hạn khác 0. Ở -inf, c đã quy về luỹ thừa của x.
  function khaiTrien(f, tenBien, x0, bac, hanMs){
    try {
      const r = khaiTrienTrong(f, tenBien, x0, bac, hanMs), d = r.S.d;
      const am = r.diem.vc === -1;
      if(am && d !== 1) nem('khongHoTro', 'số mũ phân số tại -inf');
      const kq = {
        heSo: r.hs.map(function(h){ return { mu: muChuoi(r.dv * h.e, d), c: kIn(am && (h.e % 2) ? kAm(h.k) : h.k) }; }),
        duBac: r.duE === null ? null : muChuoi(r.dv * r.duE, d),
        bien: tenCoSo(r)
      };
      if(r.motPhia) kq.motPhia = '+';
      return kq;
    } catch(e){ return ghiLoi(e); }
  }
  function tenCoSo(r){
    if(r.diem.vc || kLa0(r.diem.k)) return r.bien;
    const am = kAm(r.diem.k), s = kIn(am);
    if(am.n.size === 1 && !am.d) return '(' + r.bien + (s.charAt(0) === '-' ? s : '+' + s) + ')';
    return '(' + r.bien + '-(' + kIn(r.diem.k) + '))';
  }
  // Đa thức Taylor bậc `bac` của f quanh x0 (hữu hạn), dạng chuỗi; null nếu f không có khai triển Taylor.
  function taylor(f, tenBien, x0, bac, hanMs){
    try {
      const r = khaiTrienTrong(f, tenBien, x0, bac, hanMs);
      if(r.diem.vc || r.motPhia || r.S.d !== 1) nem('khongHoTro', 'không có khai triển Taylor');
      const co = tenCoSo(r); let s = '';
      for(const h of r.hs){
        if(h.e < 0) nem('khongHoTro', 'có cực điểm tại x0');
        const lt = h.e === 0 ? '' : (h.e === 1 ? co : co + '^' + h.e);
        let dau, than;
        if(!h.k.d && h.k.n.size === 1){ const t = h.k.n.values().next().value; const x = donIn(t.q, t.m, lt); dau = x[0]; than = x[1]; }
        else if(h.k.d && h.k.n.size === 1){
          const t = h.k.n.values().next().value; const x = donIn(t.q, t.m);
          dau = x[0]; than = x[1] + '/(' + polyIn(h.k.d) + ')' + (lt ? '*' + lt : '');
        }
        else { dau = ''; than = lt ? '(' + kIn(h.k) + ')*' + lt : '(' + kIn(h.k) + ')'; }
        s += (s === '' ? dau : (dau === '-' ? '-' : '+')) + than;
      }
      return s === '' ? '0' : s;
    } catch(e){ return ghiLoi(e); }
  }

  return {
    gioiHan: gioiHan,
    khaiTrien: khaiTrien,
    taylor: taylor,
    loiCuoi: function(){ return loiCuoi; }      // lý do trả null gần nhất (để gỡ lỗi)
  };
}

/* ===== dai-so.js ===== */
// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
// dai-so.js — RÚT GỌN ĐÚNG SỐ ĐẠI SỐ (hằng số, không biến) cho lõi ISACAL 990.
//
// Nguyên tắc: mọi kết quả đều được CHỨNG MINH bằng số học chính xác (BigInt), không dựa vào so khớp số.
//  - Số được biểu diễn ĐÚNG trong vành  Q(ζ_N)[g_1,…,g_k] / (g_j^{n_j} = a_j):
//      * Q(ζ_N): trường cyclotomic (đa thức theo ζ_N modulo Φ_N, hệ số nguyên BigInt + mẫu chung).
//        Lượng giác tại bội hữu tỉ của π, đơn vị ảo i, căn bậc hai số nguyên (tổng Gauss) đều nằm trong đây.
//      * g_j: "phần tử sinh" cho các căn không nằm trong trường cyclotomic (2^(1/3), sqrt(1+sqrt(2)), …),
//        mỗi phần tử sinh kèm một hệ thức ĐÚNG g^n = a và một giá trị số (để chọn nhánh).
//  - "Bằng nhau" ⇐ hiệu hai biểu diễn bằng 0 trong vành (phép thế hệ thức đúng ⇒ kết luận đúng).
//  - "Khác nhau" ⇐ số học khoảng (quả cầu sai số, dấu phẩy cố định BigInt) loại trừ số 0.
//  - Khử căn lồng: ĐOÁN β (bằng số thực double qua các liên hợp Galois) rồi KIỂM ĐÚNG β^n = a trong trường;
//    nhánh (căn chính / căn thực) được chọn bằng số học khoảng giữa n nghiệm đã biết đúng.
//  - Không chứng minh được ⇒ trả null. Không bao giờ trả kết quả chỉ dựa trên giá trị gần đúng.
function loiDaiSo(math){
  'use strict';

  // ===================== Tham số =====================
  const PHI_MAX = 200;    // bậc trường cyclotomic tối đa khi quyết định đưa sqrt(p) vào trường
  const PHI_CUNG = 480;   // bậc tối đa tuyệt đối (quá thì bỏ cuộc)
  const PHI_TIM = 200;    // bậc tối đa khi tìm căn trong trường
  const TO_HOP_MAX = 4096;// số tổ hợp liên hợp tối đa khi tìm căn
  const BAC_CX = [192, 768, 3072]; // các mức độ chính xác (bit) của số học khoảng
  const GIOI_HAN_THU = 200000;     // chia thử khi phân tích thừa số

  // ===================== Lỗi nội bộ =====================
  function loi(ma, tb){ const e = new Error(tb || ma); e.maDaiSo = ma; return e; }
  let hanChot = Infinity;
  function kiemHan(){ if(Date.now() > hanChot) throw loi('qua-han', 'Quá thời hạn'); }

  // ===================== BigInt tiện ích =====================
  function bAbs(a){ return a < 0n ? -a : a; }
  function bGcd(a, b){ a = bAbs(a); b = bAbs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
  function bLen(a){ a = bAbs(a); return a === 0n ? 0 : a.toString(2).length; }
  function bPow(a, k){ let r = 1n, b = a; k = Number(k); while(k > 0){ if(k & 1) r *= b; k = Math.floor(k / 2); if(k) b *= b; } return r; }
  // phần nguyên căn bậc k của n >= 0
  function iRoot(n, k){
    if(n < 0n) throw loi('noi-bo');
    if(n < 2n) return n;
    const K = BigInt(k);
    let x = 1n << BigInt(Math.ceil(bLen(n) / k));
    for(;;){
      const y = ((K - 1n) * x + n / bPow(x, k - 1)) / K;
      if(y >= x) return x;
      x = y;
    }
  }
  function gcdSo(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ const t = a % b; a = b; b = t; } return a; }
  function lcmSo(a, b){ return a / gcdSo(a, b) * b; }
  function thuaSoSo(n){ const r = []; let m = n; for(let p = 2; p * p <= m; p++){ if(m % p === 0){ let e = 0; while(m % p === 0){ m /= p; e++; } r.push([p, e]); } } if(m > 1) r.push([m, 1]); return r; }
  function phiSo(n){ let r = n; for(const [p] of thuaSoSo(n)) r = r / p * (p - 1); return r; }
  function nghichDaoMod(a, m){ // a^{-1} mod m (số thường)
    let [r0, r1, s0, s1] = [m, ((a % m) + m) % m, 0, 1];
    while(r1){ const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; }
    return ((s0 % m) + m) % m;
  }

  // ===================== Trường cyclotomic Q(ζ_N) =====================
  // Quy ước: N lẻ hoặc chia hết cho 4 (không dùng N ≡ 2 mod 4). ζ_N = e^{2πi/N}.
  const khoTruong = new Map();
  function daThucPhi(n){ // hệ số (số thường), bậc thấp trước
    let P = [-1, 1], rad = 1;
    for(const [p] of thuaSoSo(n)){
      rad *= p;
      const Q = new Array((P.length - 1) * p + 1).fill(0);
      for(let i = 0; i < P.length; i++) Q[i * p] = P[i];
      // chia đúng Q cho P (P đơn khởi)
      const dq = Q.length - P.length, T = new Array(dq + 1).fill(0), R = Q.slice();
      for(let k = dq; k >= 0; k--){ const c = R[k + P.length - 1]; T[k] = c; if(c !== 0) for(let i = 0; i < P.length; i++) R[k + i] -= c * P[i]; }
      P = T;
    }
    const f = n / rad;
    if(f === 1) return P;
    const Q = new Array((P.length - 1) * f + 1).fill(0);
    for(let i = 0; i < P.length; i++) Q[i * f] = P[i];
    return Q;
  }
  function truong(N){
    let t = khoTruong.get(N);
    if(t) return t;
    if(N % 4 === 2) throw loi('noi-bo', 'N ≡ 2 mod 4');
    const phi = phiSo(N);
    if(phi > PHI_CUNG) throw loi('qua-lon', 'Trường cyclotomic quá lớn');
    const Phi = daThucPhi(N), nz = [];
    for(let i = 0; i < phi; i++) if(Phi[i] !== 0) nz.push({ i, c: BigInt(Phi[i]) });
    t = { N, phi, Phi, nz, ts: thuaSoSo(N), dv: null, cs: null, sn: null, W: null };
    khoTruong.set(N, t);
    return t;
  }
  function donVi(t){ if(!t.dv){ t.dv = []; for(let s = 1; s <= t.N; s++) if(gcdSo(s, t.N) === 1) t.dv.push(s); } return t.dv; }
  function bangLuongGiac(t){ if(!t.cs){ t.cs = new Float64Array(t.N); t.sn = new Float64Array(t.N); for(let k = 0; k < t.N; k++){ t.cs[k] = Math.cos(2 * Math.PI * k / t.N); t.sn[k] = Math.sin(2 * Math.PI * k / t.N); } } }
  // rút mảng hệ số (chỉ số đã lấy mod N) về bậc < phi theo Φ_N
  function rutMod(arr, t){
    const phi = t.phi, nz = t.nz;
    for(let k = arr.length - 1; k >= phi; k--){
      const c = arr[k];
      if(c !== 0n){ const b = k - phi; for(let q = 0; q < nz.length; q++) arr[b + nz[q].i] -= c * nz[q].c; }
    }
    if(arr.length > phi) arr.length = phi; else while(arr.length < phi) arr.push(0n);
    return arr;
  }
  const C_KHONG = { N: 1, v: [0n], d: 1n };
  // tạo phần tử chuẩn hóa: ước chung, hạ N khi có thể
  function cTao(N, v, d){
    if(d < 0n){ d = -d; v = v.map(x => -x); }
    let g = d, khac = false;
    for(let i = 0; i < v.length; i++) if(v[i] !== 0n){ khac = true; if(g !== 1n) g = bGcd(g, v[i]); }
    if(!khac) return C_KHONG;
    if(g !== 1n){ v = v.map(x => x / g); d /= g; }
    // hạ N
    for(;;){
      if(N === 1) break;
      let chiCo0 = true;
      for(let i = 1; i < v.length; i++) if(v[i] !== 0n){ chiCo0 = false; break; }
      if(chiCo0){ N = 1; v = [v[0]]; break; }
      let ha = false;
      for(const [p, e] of truong(N).ts){
        if(e < 2) continue;
        let ok = true;
        for(let i = 0; i < v.length; i++) if(v[i] !== 0n && i % p !== 0){ ok = false; break; }
        if(!ok) continue;
        const M = N / p, phiM = phiSo(M), w = new Array(phiM);
        for(let j = 0; j < phiM; j++) w[j] = v[j * p];
        if(M % 4 === 2){ // Q(ζ_{2m}) = Q(ζ_m), ζ_{2m} = -ζ_m^{(m+1)/2}
          const m = M / 2, a = new Array(m).fill(0n), h = (m + 1) / 2;
          for(let j = 0; j < phiM; j++) if(w[j] !== 0n){ const k = (j * h) % m; if(j % 2) a[k] -= w[j]; else a[k] += w[j]; }
          v = rutMod(a, truong(m)); N = m;
        } else { v = w; N = M; }
        ha = true; break;
      }
      if(!ha) break;
    }
    return { N, v, d };
  }
  function cHuuTi(n, d){ return cTao(1, [n], d === undefined ? 1n : d); }
  function cLaKhong(x){ return x === C_KHONG || (x.N === 1 && x.v[0] === 0n); }
  function cNang(x, M){ // nâng lên Q(ζ_M), N | M
    if(x.N === M) return x;
    const t = truong(M), f = M / x.N, a = new Array((x.v.length - 1) * f + 1).fill(0n);
    for(let j = 0; j < x.v.length; j++) a[j * f] = x.v[j];
    return { N: M, v: rutMod(a, t), d: x.d };
  }
  function nChung(a, b){ let M = lcmSo(a, b); if(M % 4 === 2) M *= 2; return M; }
  function cCong(x, y){
    if(cLaKhong(x)) return y; if(cLaKhong(y)) return x;
    const M = nChung(x.N, y.N); x = cNang(x, M); y = cNang(y, M);
    const g = bGcd(x.d, y.d), fx = y.d / g, fy = x.d / g, v = new Array(x.v.length);
    for(let i = 0; i < v.length; i++) v[i] = x.v[i] * fx + y.v[i] * fy;
    return cTao(M, v, x.d * fx);
  }
  function cDoi(x){ return cLaKhong(x) ? x : { N: x.N, v: x.v.map(c => -c), d: x.d }; }
  function cTru(x, y){ return cCong(x, cDoi(y)); }
  function cNhan(x, y){
    if(cLaKhong(x) || cLaKhong(y)) return C_KHONG;
    if(x.N === 1) return cTao(y.N, y.v.map(c => c * x.v[0]), y.d * x.d);
    if(y.N === 1) return cTao(x.N, x.v.map(c => c * y.v[0]), x.d * y.d);
    kiemHan();
    const M = nChung(x.N, y.N); x = cNang(x, M); y = cNang(y, M);
    const t = truong(M), phi = t.phi, L = Math.min(2 * phi - 1, M), a = new Array(L).fill(0n);
    const yv = y.v, xv = x.v;
    for(let i = 0; i < phi; i++){
      const xi = xv[i]; if(xi === 0n) continue;
      for(let j = 0; j < phi; j++){ const yj = yv[j]; if(yj === 0n) continue; let k = i + j; if(k >= M) k -= M; a[k] += xi * yj; }
    }
    return cTao(M, rutMod(a, t), x.d * y.d);
  }
  function cBang(x, y){ return cLaKhong(cTru(x, y)); }
  // tự đẳng cấu σ_s: ζ ↦ ζ^s
  function cTuDong(x, s){
    if(x.N === 1) return x;
    const N = x.N, a = new Array(N).fill(0n);
    for(let j = 0; j < x.v.length; j++) if(x.v[j] !== 0n) a[(j * s) % N] += x.v[j];
    return cTao(N, rutMod(a, truong(N)), x.d);
  }
  function cLienHop(x){ return x.N === 1 ? x : cTuDong(x, x.N - 1); }
  // căn đơn vị e^{2πi·a/b}
  function cDonVi(a, b){
    a = ((a % b) + b) % b; const g = gcdSo(a, b); a /= g; b /= g;
    if(b === 1) return cHuuTi(1n);
    if(b === 2) return cHuuTi(-1n);
    let dau = 1n;
    if(b % 4 === 2){ const m = b / 2; a = ((a + m) / 2) % m; b = m; dau = -1n; }
    const arr = new Array(b).fill(0n); arr[a] = dau;
    return cTao(b, rutMod(arr, truong(b)), 1n);
  }
  const C_I = () => cDonVi(1, 4);
  // sqrt(p) với p nguyên tố (số thường) — tổng Gauss: Σ ζ_p^{k²} = sqrt(p) (p≡1 mod 4), i·sqrt(p) (p≡3 mod 4)
  const khoCanNT = new Map();
  function cCanNguyenTo(p){
    let r = khoCanNT.get(p); if(r) return r;
    if(p === 2) r = cCong(cDonVi(1, 8), cDonVi(7, 8));
    else {
      const arr = new Array(p).fill(0n);
      for(let k = 0; k < p; k++) arr[(k * k) % p] += 1n;
      const g = cTao(p, rutMod(arr, truong(p)), 1n);
      r = (p % 4 === 1) ? g : cNhan(g, cDonVi(3, 4));
    }
    // tự kiểm: r² = p đúng trong trường và r > 0 theo số học khoảng
    const cuPR = PR; datCX(BAC_CX[0]);
    const b = sCyc(r), dung = cBang(cNhan(r, r), cHuuTi(BigInt(p))) && b.re - b.er > 0n;
    datCX(cuPR);
    if(!dung) throw loi('noi-bo', 'Tổng Gauss sai');
    khoCanNT.set(p, r); return r;
  }
  // giá trị double của các liên hợp σ_s(x), s chạy trên nhóm đơn vị; trả {re, im} hoặc null nếu tràn
  function cLienHopSo(x, t){
    bangLuongGiac(t); const dv = donVi(t), N = t.N, phi = t.phi;
    const w = new Float64Array(phi), dd = Number(x.d);
    for(let j = 0; j < phi; j++){ w[j] = Number(x.v[j]) / dd; if(!isFinite(w[j])) return null; }
    const re = new Float64Array(dv.length), im = new Float64Array(dv.length);
    for(let q = 0; q < dv.length; q++){
      const s = dv[q]; let a = 0, b = 0, k = 0;
      for(let j = 0; j < phi; j++){ if(w[j] !== 0){ a += w[j] * t.cs[k]; b += w[j] * t.sn[k]; } k += s; if(k >= N) k -= N; }
      re[q] = a; im[q] = b;
    }
    return { re, im };
  }
  // gom các liên hợp trùng giá trị: trả mảng cụm[q] và danh sách đại diện
  function gomCum(gt){
    const n = gt.re.length, cum = new Int32Array(n), dd = [];
    let doLon = 1; for(let q = 0; q < n; q++) doLon = Math.max(doLon, Math.abs(gt.re[q]), Math.abs(gt.im[q]));
    const eps = 1e-9 * doLon;
    for(let q = 0; q < n; q++){
      let tim = -1;
      for(let c = 0; c < dd.length; c++){ const r = dd[c]; if(Math.abs(gt.re[q] - gt.re[r]) < eps && Math.abs(gt.im[q] - gt.im[r]) < eps){ tim = c; break; } }
      if(tim < 0){ tim = dd.length; dd.push(q); }
      cum[q] = tim;
    }
    return { cum, dd };
  }
  // nghịch đảo trong trường
  function cNghich(x){
    if(cLaKhong(x)) throw loi('chia-0', 'Chia cho 0');
    if(x.N === 1) return cTao(1, [x.d], x.v[0]);
    const t = truong(x.N);
    // cách 1: tích các liên hợp phân biệt (nhanh khi x nằm trong trường con bậc nhỏ)
    const gt = cLienHopSo(x, t);
    if(gt){
      const { dd } = gomCum(gt), dv = donVi(t);
      if(dd.length <= 12){
        let P = cHuuTi(1n);
        for(let c = 1; c < dd.length; c++) P = cNhan(P, cTuDong(x, dv[dd[c]]));
        const n = cNhan(x, P);
        if(n.N === 1 && !cLaKhong(n)) return cNhan(P, cTao(1, [n.d], n.v[0])); // kiểm đúng: x·P hữu tỉ
      }
    }
    // cách 2: Euclid mở rộng trên Z[x] (chuẩn hóa ước chung từng bước)
    const gon = (r, s) => { let g = 0n; for(const c of r) if(c !== 0n){ g = bGcd(g, c); if(g === 1n) return; } for(const c of s) if(c !== 0n){ g = bGcd(g, c); if(g === 1n) return; } if(g > 1n){ for(let i = 0; i < r.length; i++) r[i] /= g; for(let i = 0; i < s.length; i++) s[i] /= g; } };
    const cat = a => { while(a.length > 1 && a[a.length - 1] === 0n) a.pop(); return a; };
    let r0 = t.Phi.map(c => BigInt(c)), s0 = [0n], r1 = cat(x.v.slice()), s1 = [1n];
    while(r1.length > 1){
      kiemHan();
      while(r0.length >= r1.length && !(r0.length === 1 && r0[0] === 0n)){
        const k = r0.length - r1.length, l0 = r0[r0.length - 1], l1 = r1[r1.length - 1], g = bGcd(l0, l1), f0 = l1 / g, f1 = l0 / g;
        for(let i = 0; i < r0.length; i++) r0[i] *= f0;
        for(let i = 0; i < r1.length; i++) r0[i + k] -= f1 * r1[i];
        while(s0.length < s1.length + k) s0.push(0n);
        for(let i = 0; i < s0.length; i++) s0[i] *= f0;
        for(let i = 0; i < s1.length; i++) s0[i + k] -= f1 * s1[i];
        cat(r0);
      }
      gon(r0, s0);
      [r0, r1] = [r1, r0]; [s0, s1] = [s1, s0];
    }
    if(r1[0] === 0n) throw loi('noi-bo', 'Nghịch đảo thất bại');
    const a = s1.slice(); while(a.length < t.phi) a.push(0n);
    const kq = cTao(x.N, rutMod(a, t).map(c => c * x.d), r1[0]);
    if(!(cNhan(kq, x).N === 1 && cBang(cNhan(kq, x), cHuuTi(1n)))) throw loi('noi-bo', 'Nghịch đảo sai');
    return kq;
  }
  function cLuyThua(x, k){ let r = cHuuTi(1n), b = x; while(k > 0){ if(k & 1) r = cNhan(r, b); k = Math.floor(k / 2); if(k) b = cNhan(b, b); } return r; }

  // ===================== Vành có phần tử sinh =====================
  // Phần tử: Map khóa-số-mũ ("e0,e1,…" bỏ số 0 cuối; "" là hằng) → hệ số cyclotomic khác 0.
  // Ngữ cảnh C: danh sách phần tử sinh của một lần gọi API.
  let C = null;
  function taoNguCanh(opts){
    return { gens: [], khoR: new Map(), canHai: new Map(), Ntong: 1, Nlg: 1, cheDo: 0, gocDo: !!(opts && opts.gocDo), khuCan: 0, Nmax: 1 };
  }
  function khoa(ex){ let n = ex.length; while(n > 0 && ex[n - 1] === 0) n--; return n === 0 ? '' : ex.slice(0, n).join(','); }
  function mu(k){ return k === '' ? [] : k.split(',').map(Number); }
  function eTu(c){ const m = new Map(); if(!cLaKhong(c)) m.set('', c); return m; }
  function eNguyen(n){ return eTu(cHuuTi(BigInt(n))); }
  function eLaCyc(E){ return E.size === 0 || (E.size === 1 && E.has('')); }
  function eCyc(E){ return E.size === 0 ? C_KHONG : E.get(''); }
  function eLaHuuTi(E){ return eLaCyc(E) && eCyc(E).N === 1; }
  function themVao(R, k, c){ const cu = R.get(k); if(cu){ const m = cCong(cu, c); if(cLaKhong(m)) R.delete(k); else R.set(k, m); } else if(!cLaKhong(c)) R.set(k, c); }
  function eCong(A, B){ const R = new Map(A); for(const [k, c] of B) themVao(R, k, c); return R; }
  function eDoi(A){ const R = new Map(); for(const [k, c] of A) R.set(k, cDoi(c)); return R; }
  function eTru(A, B){ return eCong(A, eDoi(B)); }
  // thêm coef·Π g^ex vào R, thế g_k^{n_k} = a_k khi số mũ vượt
  function nhanVao(R, ex, coef){
    for(let k = ex.length - 1; k >= 0; k--){
      const g = C.gens[k];
      if(ex[k] >= g.n){
        const e2 = ex.slice(); e2[k] -= g.n;
        for(const [k3, c3] of g.a){
          const e3 = mu(k3), e4 = e2.slice();
          for(let i = 0; i < e3.length; i++) e4[i] = (e4[i] || 0) + e3[i];
          nhanVao(R, e4, cNhan(coef, c3));
        }
        return;
      }
    }
    themVao(R, khoa(ex), coef);
  }
  function eNhan(A, B){
    if(A.size === 0 || B.size === 0) return new Map();
    if(eLaCyc(A) && eLaCyc(B)) return eTu(cNhan(eCyc(A), eCyc(B)));
    const R = new Map();
    for(const [ka, ca] of A){
      const ea = mu(ka);
      for(const [kb, cb] of B){
        const eb = mu(kb), ex = new Array(Math.max(ea.length, eb.length)).fill(0);
        for(let i = 0; i < ea.length; i++) ex[i] += ea[i];
        for(let i = 0; i < eb.length; i++) ex[i] += eb[i];
        nhanVao(R, ex, cNhan(ca, cb));
      }
    }
    return R;
  }
  function eBang(A, B){ return eTru(A, B).size === 0; }
  function eSinh(k, e){ const ex = new Array(k + 1).fill(0); ex[k] = e; const R = new Map(); nhanVao(R, ex, cHuuTi(1n)); return R; }
  function eLuyThua(A, k){
    let r = eNguyen(1), b = A;
    while(k > 0){ kiemHan(); if(k & 1) r = eNhan(r, b); k = Math.floor(k / 2); if(k) b = eNhan(b, b); }
    return r;
  }
  function eNghich(E){
    if(E.size === 0) throw loi('chia-0', 'Chia cho 0');
    if(E.size === 1){
      const [k, c] = E.entries().next().value;
      let R = eTu(cNghich(c)); const ex = mu(k);
      for(let j = 0; j < ex.length; j++) if(ex[j] > 0){ const g = C.gens[j]; R = eNhan(R, eNhan(eSinh(j, g.n - ex[j]), eNghich(g.a))); }
      return R;
    }
    // tổng quát: giải hệ tuyến tính trên trường cyclotomic theo cơ sở đơn thức
    const dung = new Set();
    const quet = X => { for(const k of X.keys()){ const ex = mu(k); for(let j = 0; j < ex.length; j++) if(ex[j] > 0 && !dung.has(j)){ dung.add(j); quet(C.gens[j].a); } } };
    quet(E);
    const ds = [...dung].sort((a, b) => a - b);
    let doLon = 1; for(const j of ds) doLon *= C.gens[j].n;
    if(doLon > 64) throw loi('qua-lon', 'Nghịch đảo quá lớn');
    const coSo = [], viTri = new Map();
    const sinh = (i, ex) => { if(i === ds.length){ const k = khoa(ex); viTri.set(k, coSo.length); coSo.push(ex.slice()); return; } for(let e = 0; e < C.gens[ds[i]].n; e++){ ex[ds[i]] = e; sinh(i + 1, ex); } ex[ds[i]] = 0; };
    sinh(0, new Array(ds.length ? ds[ds.length - 1] + 1 : 0).fill(0));
    const n = coSo.length, M = [];
    for(let i = 0; i < n; i++){ M.push(new Array(n + 1).fill(C_KHONG)); }
    for(let j = 0; j < n; j++){
      const R = new Map(); 
      for(const [k, c] of E){ const e1 = mu(k), ex = coSo[j].slice(); for(let i = 0; i < e1.length; i++) ex[i] = (ex[i] || 0) + e1[i]; nhanVao(R, ex, c); }
      for(const [k, c] of R){ const i = viTri.get(k); if(i === undefined) throw loi('noi-bo'); M[i][j] = c; }
    }
    M[viTri.get('')][n] = cHuuTi(1n);
    for(let c = 0; c < n; c++){
      kiemHan();
      let p = -1; for(let r = c; r < n; r++) if(!cLaKhong(M[r][c])){ p = r; break; }
      if(p < 0) throw loi('khong-quyet', 'Không khả nghịch trong vành');
      [M[c], M[p]] = [M[p], M[c]];
      const inv = cNghich(M[c][c]);
      for(let j = c; j <= n; j++) M[c][j] = cNhan(M[c][j], inv);
      for(let r = 0; r < n; r++) if(r !== c && !cLaKhong(M[r][c])){ const f = M[r][c]; for(let j = c; j <= n; j++) M[r][j] = cTru(M[r][j], cNhan(f, M[c][j])); }
    }
    const R = new Map();
    for(let i = 0; i < n; i++) if(!cLaKhong(M[i][n])) R.set(khoa(coSo[i]), M[i][n]);
    return R;
  }
  // liên hợp phức (chỉ khi mọi phần tử sinh có mặt là số thực)
  function eLienHop(E){
    const R = new Map();
    for(const [k, c] of E){ const ex = mu(k); for(let j = 0; j < ex.length; j++) if(ex[j] > 0 && !C.gens[j].thuc) throw loi('khong-quyet', 'Không lấy được liên hợp'); R.set(k, cLienHop(c)); }
    return R;
  }

  // ===================== Số học khoảng (quả cầu), dấu phẩy cố định BigInt =====================
  // Số: {re, im, er} — giá trị thật z thỏa |z - (re + i·im)/2^PR| <= er/2^PR.
  let PR = 192, PB = 192n;
  function datCX(p){ PR = p; PB = BigInt(p); }
  function canThem(){ return loi('can-them', 'Cần thêm độ chính xác'); }
  function sCong(a, b){ return { re: a.re + b.re, im: a.im + b.im, er: a.er + b.er }; }
  function sTru(a, b){ return { re: a.re - b.re, im: a.im - b.im, er: a.er + b.er }; }
  function sNhanNguyen(a, k){ return { re: a.re * k, im: a.im * k, er: a.er * bAbs(k) }; }
  function sNhan(a, b){
    const ua = bAbs(a.re) + bAbs(a.im), ub = bAbs(b.re) + bAbs(b.im);
    return { re: (a.re * b.re - a.im * b.im) >> PB, im: (a.re * b.im + a.im * b.re) >> PB, er: ((ua * b.er + ub * a.er + a.er * b.er) >> PB) + 4n };
  }
  function sChiaNguyen(a, d){ return { re: a.re / d, im: a.im / d, er: a.er / d + 2n }; }
  function sNghich(a){
    const m2 = a.re * a.re + a.im * a.im, m = iRoot(m2, 2) - 1n;
    if(m <= 2n * a.er + 2n) throw canThem();
    return { re: (a.re << (2n * PB)) / m2, im: -((a.im << (2n * PB)) / m2), er: (a.er << (2n * PB)) / (m * (m - a.er)) + 3n };
  }
  function sLuyThua(a, k){ let r = null, b = a; while(k > 0){ if(k & 1) r = r ? sNhan(r, b) : b; k = Math.floor(k / 2); if(k) b = sNhan(b, b); } return r || { re: 1n << PB, im: 0n, er: 0n }; }
  const khoPi = new Map(), khoDV = new Map();
  function piCoDinh(Q){ // floor(π·2^Q) sai số vài ulp
    let r = khoPi.get(Q); if(r !== undefined) return r;
    const QB = BigInt(Q), mot = 1n << QB;
    const atanNghich = x => { const X = BigInt(x), X2 = X * X; let t = mot / X, s = t, k = 1n, dau = -1n; while(t !== 0n){ t /= X2; k += 2n; s += dau * (t / k); dau = -dau; } return s; };
    r = 16n * atanNghich(5) - 4n * atanNghich(239);
    khoPi.set(Q, r); return r;
  }
  // (cos, sin)(2π·tu/mau) ở thang 2^Q, 0 <= tu/mau < 1
  function cosSin(tu, mau, Q){
    if(2 * tu > mau){ const [c, s] = cosSin(mau - tu, mau, Q); return [c, -s]; }
    if(4 * tu > mau){ const [c, s] = cosSin(mau - 2 * tu, 2 * mau, Q); return [-c, s]; }
    if(8 * tu > mau){ const [c, s] = cosSin(mau - 4 * tu, 4 * mau, Q); return [s, c]; }
    const QB = BigInt(Q), mot = 1n << QB, x = (2n * piCoDinh(Q) * BigInt(tu)) / BigInt(mau), x2 = (x * x) >> QB;
    let c = mot, t = mot, k = 0n;
    while(t !== 0n){ k += 2n; t = ((t * x2) >> QB) / ((k - 1n) * k); c += (k % 4n === 2n) ? -t : t; }
    let s = x; t = x; k = 1n;
    while(t !== 0n){ k += 2n; t = ((t * x2) >> QB) / ((k - 1n) * k); s += (k % 4n === 3n) ? -t : t; }
    return [c, s];
  }
  function sDonVi(k, N){ // e^{2πik/N}
    k = ((k % N) + N) % N;
    const key = PR + ':' + N + ':' + k; let r = khoDV.get(key); if(r) return r;
    const [c, s] = cosSin(k, N, PR + 64); // 64 bit bảo vệ: sai số tích lũy << 1 ulp ở thang PR
    r = { re: c >> 64n, im: s >> 64n, er: 3n };
    if(khoDV.size > 20000) khoDV.clear();
    khoDV.set(key, r); return r;
  }
  function sCanDuong(a, n){ // căn bậc n thực dương của số thực dương
    if(a.re - a.er <= 0n) throw canThem();
    const r = iRoot(a.re << (PB * BigInt(n - 1)), n);
    return { re: r, im: 0n, er: (a.er * (r + 2n)) / (BigInt(n) * (a.re - a.er)) + 2n };
  }
  function sCanChinh(a, n){ // căn chính bậc n của số phức KHÔNG nằm trên nửa trục thực âm (người gọi bảo đảm)
    const lon = bAbs(a.re) > bAbs(a.im) ? bAbs(a.re) : bAbs(a.im);
    if(lon <= 4n * a.er + 4n) throw canThem();
    const s = Math.max(0, Math.ceil((bLen(lon) - 53) / n) * n), SB = BigInt(s);
    const xr = Number(a.re >> SB), xi = Number(a.im >> SB), md = Math.hypot(xr, xi), ag = Math.atan2(xi, xr);
    const tong = s + PR * (n - 1), q = Math.floor(tong / n), du = tong - q * n;
    const rm = Math.pow(md, 1 / n) * Math.pow(2, du / n);
    let wr = rm * Math.cos(ag / n), wi = rm * Math.sin(ag / n);
    // đưa về BigInt ở thang 2^PR: nhân 2^q
    let e2 = 0; while(Math.max(Math.abs(wr), Math.abs(wi)) < 4503599627370496 && e2 < 1000){ wr *= 2; wi *= 2; e2++; }
    const dich = BigInt(q - e2);
    const len = v => dich >= 0n ? BigInt(Math.round(v)) << dich : BigInt(Math.round(v)) >> (-dich);
    let z = { re: len(wr), im: len(wi), er: 0n };
    const a0 = { re: a.re, im: a.im, er: 0n }, nB = BigInt(n);
    let lan = 6; for(let b = 40; b < PR; b *= 2) lan++;
    for(let it = 0; it < lan; it++){
      const q1 = sNhan(a0, sNghich(sLuyThua(z, n - 1)));
      z = { re: ((nB - 1n) * z.re + q1.re) / nB, im: ((nB - 1n) * z.im + q1.im) / nB, er: 0n };
    }
    // chặn sai số hậu nghiệm: |z^n - a| <= R, |a| >= A  ⇒ có nghiệm w của w^n = a với |z - w| <= 4·(R/A)·|z|
    const hieu = sTru(sLuyThua(z, n), a), R = bAbs(hieu.re) + bAbs(hieu.im) + hieu.er + 1n;
    const A = iRoot(a.re * a.re + a.im * a.im, 2) - 1n - a.er;
    if(A <= 0n) throw canThem();
    const rho = (R << PB) / A + 1n;
    if(rho >= (1n << PB) / 8n) throw canThem();
    const Z = { re: z.re, im: z.im, er: ((4n * rho * (bAbs(z.re) + bAbs(z.im))) >> PB) + 2n };
    // kiểm nghiệm là căn CHÍNH: -π/n < arg w < π/n
    const u = sDonVi(1, 2 * n), t1 = sNhan(Z, u), t2 = sNhan(Z, { re: u.re, im: -u.im, er: u.er });
    if(!(t1.im - t1.er > 0n && t2.im + t2.er < 0n)) throw canThem();
    return Z;
  }
  function sSangDouble(b){ // phần thực, ảo dạng double (gần đúng, chỉ để đoán)
    if(PR <= 900) return [Number(b.re) / Math.pow(2, PR), Number(b.im) / Math.pow(2, PR)];
    const d = BigInt(PR - 900); return [Number(b.re >> d) / Math.pow(2, 900), Number(b.im >> d) / Math.pow(2, 900)];
  }
  // giá trị khoảng của phần tử cyclotomic / phần tử vành / phần tử sinh
  function sCyc(c){
    if(c.N === 1) return { re: (c.v[0] << PB) / c.d, im: 0n, er: 1n };
    let re = 0n, im = 0n, er = 0n;
    for(let j = 0; j < c.v.length; j++){ const v = c.v[j]; if(v === 0n) continue; const u = sDonVi(j, c.N); re += u.re * v; im += u.im * v; er += u.er * bAbs(v); }
    return { re: re / c.d, im: im / c.d, er: er / c.d + 2n };
  }
  function sGen(k){
    const g = C.gens[k]; let r = g.so.get(PR); if(r) return r;
    const a = sGiaTri(g.a);
    r = g.kieu === 'duong' ? sCanDuong(a, g.n) : sCanChinh(a, g.n);
    g.so.set(PR, r); return r;
  }
  function sGiaTri(E){
    let T = { re: 0n, im: 0n, er: 0n };
    for(const [k, c] of E){
      let t = sCyc(c); const ex = mu(k);
      for(let j = 0; j < ex.length; j++) if(ex[j] > 0) t = sNhan(t, sLuyThua(sGen(j), ex[j]));
      T = sCong(T, t);
    }
    return T;
  }
  // chạy f ở các mức chính xác tăng dần; f trả undefined nếu chưa quyết định được
  function theoBac(f){
    for(const p of BAC_CX){
      kiemHan(); datCX(p);
      try{ const r = f(); if(r !== undefined) return r; }
      catch(e){ if(e.maDaiSo !== 'can-them') throw e; }
    }
    return undefined;
  }
  function khacKhongSo(E){ // true nếu CHỨNG MINH được E ≠ 0 bằng số học khoảng
    return theoBac(() => { const b = sGiaTri(E); const m = bAbs(b.re) > bAbs(b.im) ? bAbs(b.re) : bAbs(b.im); return m > b.er ? true : undefined; }) === true;
  }
  function eLaKhong(E){ // quyết định đúng E = 0 ?
    if(E.size === 0) return true;
    if(eLaCyc(E)) return false;          // trường: biểu diễn duy nhất
    if(khacKhongSo(E)) return false;
    throw loi('khong-quyet', 'Không quyết định được bằng 0');
  }
  function dauThuc(E){ // dấu của số thực khác 0 (đã biết là thực)
    const r = theoBac(() => { const b = sGiaTri(E); if(b.re - b.er > 0n) return 1; if(b.re + b.er < 0n) return -1; return undefined; });
    if(r === undefined) throw loi('khong-quyet', 'Không xác định được dấu');
    return r;
  }
  // phân loại số khác 0: 'duong' | 'am' (thực, chứng minh đúng) | 'phuc' (không thực, chứng minh bằng khoảng)
  function phanLoai(E){
    let thuc = false;
    try{ thuc = eBang(eLienHop(E), E); } catch(e){ if(e.maDaiSo !== 'khong-quyet') throw e; }
    if(thuc) return dauThuc(E) > 0 ? 'duong' : 'am';
    const r = theoBac(() => { const b = sGiaTri(E); return bAbs(b.im) > b.er ? true : undefined; });
    if(r) return 'phuc';
    throw loi('khong-quyet', 'Không xác định được thực hay phức');
  }

  // ===================== Phân tích thừa số & lũy thừa hữu tỉ của số hữu tỉ =====================
  function phanTich(n){ // n > 0 BigInt → Map "nguyên tử" → số mũ (nguyên tử: nguyên tố nhỏ, hoặc phần còn lại chưa phân tích)
    const kq = new Map(), them = (p, e) => kq.set(p, (kq.get(p) || 0) + e);
    if(n === 1n) return kq;
    for(const p of [2n, 3n]) while(n % p === 0n){ n /= p; them(p, 1); }
    let p = 5, buoc = 2;
    while(n > 1n && p <= GIOI_HAN_THU){
      if(n < 9007199254740991n){
        let m = Number(n);
        while(p <= GIOI_HAN_THU * 50 && p * p <= m){ while(m % p === 0){ m /= p; them(BigInt(p), 1); } p += buoc; buoc = 6 - buoc; }
        if(m > 1){ if(p * p > m) them(BigInt(m), 1); else nguyenTu(BigInt(m)); }
        return kq;
      }
      const P = BigInt(p);
      while(n % P === 0n){ n /= P; them(P, 1); }
      p += buoc; buoc = 6 - buoc;
    }
    if(n > 1n) nguyenTu(n);
    return kq;
    function nguyenTu(c){ // phần còn lại: tách lũy thừa hoàn hảo nếu có
      for(let k = bLen(c); k >= 2; k--){ const r = iRoot(c, k); if(r > 1n && bPow(r, k) === c){ them(r, k); return; } }
      them(c, 1);
    }
  }
  function ghiN(N){ C.Ntong = nChung(C.Ntong, N); if(N > C.Nmax) C.Nmax = N; }
  // sqrt(p), p nguyên tử: trong trường cyclotomic nếu vừa, không thì phần tử sinh g² = p
  function canHaiNguyenTu(p){
    let qd = C.canHai.get(p);
    if(qd === undefined){
      qd = 'g';
      if(p < 1000n && C.cheDo < 2){
        const q = Number(p);
        if(thuaSoSo(q).length === 1 && thuaSoSo(q)[0][1] === 1){
          const dk = q === 2 ? 8 : (q % 4 === 1 ? q : 4 * q), Nm = nChung(C.Ntong, dk);
          if(phiSo(Nm) <= PHI_MAX){ qd = 'c'; ghiN(dk); }
        }
      }
      C.canHai.set(p, qd);
    }
    if(qd === 'c') return eTu(cCanNguyenTo(Number(p)));
    return genR(p, 2, 2);
  }
  // phần tử sinh chuẩn R(p, Q) = p^(1/Q) > 0, Q = q^k lũy thừa nguyên tố
  function genR(p, Q, q){
    const key = p + ':' + Q; let idx = C.khoR.get(key);
    if(idx === undefined){
      const a = Q === q ? eTu(cHuuTi(p)) : canNguyenTu(p, Q / q, q);
      idx = C.gens.length;
      C.gens.push({ n: q, a, loai: 'R', p, Q, thuc: true, kieu: 'duong', so: new Map() });
      C.khoR.set(key, idx);
    }
    return eSinh(idx, 1);
  }
  function canNguyenTu(p, Q, q){ return Q === 2 ? canHaiNguyenTu(p) : genR(p, Q, q); }
  // p^(tu/mau), 0 < tu/mau, phân số tối giản, p nguyên tử
  function luyThuaNguyenTu(p, tu, mau){
    const I = Math.floor(tu / mau), r = tu - I * mau;
    let R = eTu(cHuuTi(bPow(p, I)));
    if(r === 0) return R;
    // 1/mau = Σ c_i/Q_i - J
    const ts = thuaSoSo(mau); let tong = 0, X = eNguyen(1);
    for(const [q, k] of ts){
      const Q = Math.pow(q, k), c = ts.length === 1 ? 1 : nghichDaoMod(mau / Q, Q);
      tong += c * (mau / Q);
      X = eNhan(X, eLuyThua(canNguyenTu(p, Q, q), c));
    }
    const J = (tong - 1) / mau;
    if(J > 0) X = eNhan(X, eTu(cTao(1, [1n], bPow(p, J))));
    return eNhan(R, eLuyThua(X, r));
  }
  // Π nguyên tử^(số mũ hữu tỉ): bando: Map p → [tu, mau] (mau > 0)
  function tuBanDoMu(bando){
    let R = eNguyen(1);
    for(const [p, [tu, mau]] of bando){
      if(tu === 0) continue;
      const g = gcdSo(tu, mau), t = tu / g, m = mau / g;
      if(t > 0) R = eNhan(R, luyThuaNguyenTu(p, t, m));
      else R = eNhan(R, eNghich(luyThuaNguyenTu(p, -t, m)));
    }
    return R;
  }
  function banDoHuuTi(num, den, tu, mau){ // (num/den)^(tu/mau) → bản đồ số mũ
    const bd = new Map();
    for(const [p, e] of phanTich(num)) bd.set(p, [e * tu, mau]);
    for(const [p, e] of phanTich(den)){ const cu = bd.get(p); bd.set(p, cu ? [cu[0] - e * tu, mau] : [-e * tu, mau]); }
    return bd;
  }
  // E (thực dương) có dạng Π nguyên tử^(hữu tỉ) không? trả bản đồ số mũ hoặc null
  function laCanHuuTi(E){
    if(E.size !== 1) return null;
    const [k, c] = E.entries().next().value, ex = mu(k);
    let bd;
    if(c.N === 1){ if(c.v[0] <= 0n) return null; bd = banDoHuuTi(c.v[0], c.d, 1, 1); }
    else { const c2 = cNhan(c, c); if(c2.N !== 1 || c2.v[0] <= 0n) return null; bd = banDoHuuTi(c2.v[0], c2.d, 1, 2); }
    for(let j = 0; j < ex.length; j++) if(ex[j] > 0){
      const g = C.gens[j]; if(g.loai !== 'R') return null;
      const cu = bd.get(g.p) || [0, 1];
      bd.set(g.p, [cu[0] * g.Q + ex[j] * cu[1], cu[1] * g.Q]);
    }
    return bd;
  }

  // ===================== Tìm căn bậc n (nguyên tố) ĐÚNG trong trường cyclotomic =====================
  function maTranW(t){ // nghịch đảo ma trận V[s][j] = ζ^{s·j} (double phức)
    if(t.W) return t.W;
    bangLuongGiac(t); const dv = donVi(t), n = t.phi, N = t.N;
    const Ar = [], Ai = [];
    for(let r = 0; r < n; r++){ const a = new Float64Array(2 * n), b = new Float64Array(2 * n); for(let j = 0; j < n; j++){ const k = (dv[r] * j) % N; a[j] = t.cs[k]; b[j] = t.sn[k]; } a[n + r] = 1; Ar.push(a); Ai.push(b); }
    for(let c = 0; c < n; c++){
      let p = c, lon = 0; for(let r = c; r < n; r++){ const m = Ar[r][c] * Ar[r][c] + Ai[r][c] * Ai[r][c]; if(m > lon){ lon = m; p = r; } }
      if(lon < 1e-20) return null;
      [Ar[c], Ar[p]] = [Ar[p], Ar[c]]; [Ai[c], Ai[p]] = [Ai[p], Ai[c]];
      const pr = Ar[c][c] / lon, pi = -Ai[c][c] / lon, ar = Ar[c], ai = Ai[c];
      for(let j = c; j < 2 * n; j++){ const x = ar[j], y = ai[j]; ar[j] = x * pr - y * pi; ai[j] = x * pi + y * pr; }
      for(let r = 0; r < n; r++) if(r !== c){
        const fr = Ar[r][c], fi = Ai[r][c]; if(fr === 0 && fi === 0) continue;
        const br = Ar[r], bi = Ai[r];
        for(let j = c; j < 2 * n; j++){ br[j] -= fr * ar[j] - fi * ai[j]; bi[j] -= fr * ai[j] + fi * ar[j]; }
      }
    }
    const Wr = [], Wi = [];
    for(let r = 0; r < n; r++){ Wr.push(Ar[r].subarray(n)); Wi.push(Ai[r].subarray(n)); }
    t.W = { Wr, Wi }; return t.W;
  }
  // tìm b ∈ Q(ζ_M) với b^n = a (a đã ở mức M); trả phần tử cyclotomic hoặc null. Đoán bằng double, KIỂM ĐÚNG.
  function timCan(a, M, n){
    const t = truong(M); if(t.phi > PHI_TIM) return null;
    a = cNang(a, M);
    const gt = cLienHopSo(a, t); if(!gt) return null;
    const { cum, dd } = gomCum(gt), dv = donVi(t), phi = t.phi, bac = dd.length;
    if(n === 2 ? bac > 13 : Math.pow(n, bac) > TO_HOP_MAX) return null;
    const dD = Number(a.d);
    // căn (double) của từng đại diện
    const rr = new Float64Array(bac), ri = new Float64Array(bac);
    let doLon = 1;
    for(let c = 0; c < bac; c++){ const x = gt.re[dd[c]], y = gt.im[dd[c]], md = Math.pow(Math.hypot(x, y), 1 / n), ag = Math.atan2(y, x) / n; rr[c] = md * Math.cos(ag); ri[c] = md * Math.sin(ag); doLon = Math.max(doLon, md); }
    if(!(doLon * dD < 1e8)) return null;
    const W = maTranW(t); if(!W) return null;
    const dung = 1e-6;
    const thu = (layT) => { // layT(c, j) → [re, im] đóng góp của cụm c vào hệ số j (đã gồm căn và dấu/đặc trưng)
      const kq = new Array(phi);
      for(let j = 0; j < phi; j++){
        const [x, y] = layT(j);
        const X = x * dD, Rn = Math.round(X);
        if(Math.abs(y * dD) > dung || Math.abs(X - Rn) > dung || !Number.isSafeInteger(Rn)) return null;
        kq[j] = BigInt(Rn);
      }
      const b = cTao(M, kq, a.d);
      return cBang(cLuyThua(b, n), a) ? b : null; // KIỂM ĐÚNG
    };
    if(n === 2){
      // H = bộ ổn định của a; đặc trưng χ: H → ±1; dấu ε cho từng lớp kề
      const idx = new Map(); dv.forEach((s, q) => idx.set(s, q));
      const H = []; for(let q = 0; q < dv.length; q++) if(cum[q] === 0) H.push(dv[q]);
      const nhan = new Map(); for(const h of H) nhan.set((h * h) % M, 0);
      let r = 0;
      for(const h of H){ if(nhan.has(h)) continue; if(r >= 12) return null; for(const [x, l] of [...nhan]) nhan.set((x * h) % M, l | (1 << r)); r++; }
      if(r + bac - 1 > 12) return null;
      // nhãn của s trong lớp kề: h = s·rep^{-1}
      const nhanS = new Int32Array(dv.length);
      for(let q = 0; q < dv.length; q++){ const rep = dv[dd[cum[q]]], h = (dv[q] * nghichDaoMod(rep, M)) % M, l = nhan.get(h); if(l === undefined) return null; nhanS[q] = l; }
      const dem = m => { let c = 0; while(m){ c += m & 1; m >>= 1; } return c; };
      for(let chi = 0; chi < (1 << r); chi++){
        kiemHan();
        // T[c][j] = r_c · Σ_{s∈c} χ(h_s)·W[j][s]
        const Tr = [], Ti = [];
        for(let c = 0; c < bac; c++){ Tr.push(new Float64Array(phi)); Ti.push(new Float64Array(phi)); }
        for(let q = 0; q < dv.length; q++){
          const c = cum[q], sg = dem(chi & nhanS[q]) & 1 ? -1 : 1, a1 = rr[c] * sg, b1 = ri[c] * sg, tr = Tr[c], ti = Ti[c];
          for(let j = 0; j < phi; j++){ const wr = W.Wr[j][q], wi = W.Wi[j][q]; tr[j] += a1 * wr - b1 * wi; ti[j] += a1 * wi + b1 * wr; }
        }
        for(let eps = 0; eps < (1 << (bac - 1)); eps++){
          const b = thu(j => { let x = Tr[0][j], y = Ti[0][j]; for(let c = 1; c < bac; c++){ if((eps >> (c - 1)) & 1){ x -= Tr[c][j]; y -= Ti[c][j]; } else { x += Tr[c][j]; y += Ti[c][j]; } } return [x, y]; });
          if(b) return b;
        }
      }
      return null;
    }
    // n lẻ: giả thiết b ∈ Q(a) (đặc trưng tầm thường); mỗi lớp kề chọn 1 trong n căn
    const Tr = [], Ti = [];
    for(let c = 0; c < bac; c++){ Tr.push(new Float64Array(phi)); Ti.push(new Float64Array(phi)); }
    for(let q = 0; q < dv.length; q++){ const c = cum[q], tr = Tr[c], ti = Ti[c]; for(let j = 0; j < phi; j++){ const wr = W.Wr[j][q], wi = W.Wi[j][q]; tr[j] += rr[c] * wr - ri[c] * wi; ti[j] += rr[c] * wi + ri[c] * wr; } }
    const oc = [], os = []; for(let k = 0; k < n; k++){ oc.push(Math.cos(2 * Math.PI * k / n)); os.push(Math.sin(2 * Math.PI * k / n)); }
    const tong = Math.pow(n, bac), ks = new Int32Array(bac);
    for(let it = 0; it < tong; it++){
      if((it & 255) === 0) kiemHan();
      let m = it; for(let c = 0; c < bac; c++){ ks[c] = m % n; m = Math.floor(m / n); }
      const b = thu(j => { let x = 0, y = 0; for(let c = 0; c < bac; c++){ const k = ks[c], u = Tr[c][j], v = Ti[c][j]; x += u * oc[k] - v * os[k]; y += u * os[k] + v * oc[k]; } return [x, y]; });
      if(b) return b;
    }
    return null;
  }
  // danh sách trường ứng viên để tìm căn
  function ungVienM(a, n){
    const M0 = a.N, ds = [M0], them = M => { if(M % 4 === 2) M *= 2; if(!ds.includes(M) && phiSo(M) <= PHI_TIM) ds.push(M); };
    if(n === 2){
      them(nChung(M0, 4)); them(nChung(M0, 8));
      // thừa số nguyên tố lẻ nhỏ của "nội dung" hệ số và mẫu
      let g = 0n; for(const c of a.v) g = bGcd(g, c);
      const ps = []; for(const p of [3, 5, 7, 11, 13, 17, 19, 23]) if(g % BigInt(p) === 0n || a.d % BigInt(p) === 0n) ps.push(p);
      for(const p of ps.slice(0, 3)){ them(nChung(nChung(M0, 4), p)); them(nChung(nChung(M0, 8), p)); }
    }
    return ds;
  }
  // căn bậc n (nguyên tố) nào đó của a trong trường cyclotomic (chưa chọn nhánh); null nếu không tìm được
  function canTrongTruong(a, n){
    for(const M of ungVienM(a, n)){
      kiemHan();
      const w = M % 2 === 0 ? M : 2 * M; let k = 0, nk = 1; while(w % (nk * n) === 0){ nk *= n; k++; }
      const soXoan = k >= 1 ? n : 1;
      for(let j = 0; j < soXoan; j++){
        // a' = a·ξ^{-n} với ξ = e^{2πi·j/n^{k+1}}
        if(j > 0 && phiSo(nChung(M, nk * n)) > PHI_TIM) break;
        const a1 = j === 0 ? a : cNhan(a, cDonVi(-j, nk));
        if(M % a1.N !== 0) continue;
        const b = timCan(a1, M, n);
        if(b) return j === 0 ? b : cNhan(b, cDonVi(j, nk * n));
      }
    }
    return null;
  }
  // chọn nhánh: beta^n = E đúng; trả beta·ω^k bằng đúng căn mong muốn (chính / thực dương)
  function chonNhanh(beta, E, n, loai){
    if(!eBang(eLuyThua(beta, n), E)) throw loi('noi-bo', 'Ứng viên căn không đúng');
    const ungVien = []; for(let k = 0; k < n; k++) ungVien.push(k === 0 ? beta : eNhan(beta, eTu(cDonVi(k, n))));
    const k = theoBac(() => {
      const a = sGiaTri(E), dich = loai === 'duong' ? sCanDuong(a, n) : sCanChinh(a, n);
      let chon = -1;
      for(let j = 0; j < n; j++){
        const h = sTru(sGiaTri(ungVien[j]), dich), md = iRoot(h.re * h.re + h.im * h.im, 2);
        if(md <= h.er + 1n){ if(chon >= 0) return undefined; chon = j; }
      }
      return chon >= 0 ? chon : undefined;
    });
    if(k === undefined) throw loi('khong-quyet', 'Không chọn được nhánh căn');
    return ungVien[k];
  }
  // E = x + t > 0 với x hữu tỉ, t² hữu tỉ, x² - t² = s² (s hữu tỉ):
  //   sqrt(E) = sqrt((x+s)/2) ± sqrt((x-s)/2). Trả ứng viên (người gọi KIỂM ĐÚNG bình phương và nhánh) hoặc null.
  function khuCanHaiHang(E){
    const c0 = E.get(''); let x = null;
    if(!c0) return null;
    if(c0.N === 1) x = c0;
    else { if(!cBang(cLienHop(c0), c0)) return null; const tc = tachCanBac2(c0); if(!tc) return null; const h = tc.find(u => u[0] === 1); if(!h) return null; x = cHuuTi(h[1], h[2]); }
    if(x.v[0] <= 0n) return null;
    const t = eTru(E, eTu(x)); if(t.size === 0) return null;
    const t2 = eNhan(t, t); if(!eLaHuuTi(t2)) return null;
    const s2 = cTru(cNhan(x, x), eCyc(t2)); if(cLaKhong(s2) || s2.v[0] < 0n) return null;
    const sn = iRoot(s2.v[0], 2), sd = iRoot(s2.d, 2);
    if(sn * sn !== s2.v[0] || sd * sd !== s2.d) return null;
    const s = cHuuTi(sn, sd), nua = cHuuTi(1n, 2n), u = cNhan(cCong(x, s), nua), v = cNhan(cTru(x, s), nua);
    if(v.v[0] <= 0n) return null;
    const ru = tuBanDoMu(banDoHuuTi(u.v[0], u.d, 1, 2)), rv = tuBanDoMu(banDoHuuTi(v.v[0], v.d, 1, 2));
    return dauThuc(t) > 0 ? eCong(ru, rv) : eTru(ru, rv);
  }
  function taoGenT(E, n, loai){
    const idx = C.gens.length;
    C.gens.push({ n, a: E, loai: 'T', thuc: loai === 'duong', kieu: loai === 'duong' ? 'duong' : 'chinh', so: new Map() });
    return eSinh(idx, 1);
  }
  // căn bậc n nguyên tố của E (thực dương hoặc phức không thực)
  function canNguyenTo(E, n, loai, chiThu){
    if(eLaCyc(E)){
      const b = canTrongTruong(eCyc(E), n);
      if(b){ C.khuCan++; ghiN(b.N); return chonNhanh(eTu(b), E, n, loai); }
    }
    if(n === 2 && loai === 'duong'){
      const b = khuCanHaiHang(E);
      if(b){ C.khuCan++; return chonNhanh(b, E, 2, loai); }
    }
    for(let j = 0; j < C.gens.length; j++){
      const g = C.gens[j]; if(g.loai !== 'T' || g.n !== n) continue;
      if(eBang(g.a, E)) return eSinh(j, 1);
      if(eLaCyc(E) && eLaCyc(g.a)){
        const b = canTrongTruong(cNhan(eCyc(E), cNghich(eCyc(g.a))), n);
        if(b) return chonNhanh(eNhan(eTu(b), eSinh(j, 1)), E, n, loai);
      }
    }
    if(chiThu) return null;
    return taoGenT(E, n, loai);
  }
  // căn bậc n >= 2. Quy ước: số thực âm với n lẻ → căn THỰC (âm); còn lại → căn chính.
  function eCan(E, n){
    if(E.size === 0) return E;
    if(n > 64) throw loi('qua-lon', 'Bậc căn quá lớn');
    const loai = phanLoai(E);
    if(loai === 'am'){
      const r = eCan(eDoi(E), n);
      if(n % 2 === 1) return eDoi(r);
      ghiN(nChung(4 * n, 1));
      return eNhan(r, eTu(cDonVi(1, 2 * n)));
    }
    if(loai === 'duong'){
      const bd = laCanHuuTi(E);
      if(bd){ for(const [p, f] of bd) bd.set(p, [f[0], f[1] * n]); return tuBanDoMu(bd); }
    }
    let cur = E, con = thuaSoSo(n).flatMap(([p, e]) => new Array(e).fill(p));
    while(con.length){
      let xong = false;
      if(con.length > 1){
        for(let i = 0; i < con.length; i++){
          const r = canNguyenTo(cur, con[i], loai, true);
          if(r){ cur = r; con.splice(i, 1); xong = true; break; }
        }
        if(!xong){ // không khử được: một phần tử sinh cho cả phần còn lại
          const m = con.reduce((x, y) => x * y, 1);
          for(let j = 0; j < C.gens.length; j++){ const g = C.gens[j]; if(g.loai === 'T' && g.n === m && eBang(g.a, cur)) return eSinh(j, 1); }
          return taoGenT(cur, m, loai);
        }
      } else { cur = canNguyenTo(cur, con[0], loai, false); con = []; }
    }
    return cur;
  }

  // ===================== Duyệt cây cú pháp =====================
  // Giá trị: {k:'A', e} số đại số;  {k:'P', c} = c·π (c đại số ≠ 0);  {k:'E'} hằng e.
  const A = e => ({ k: 'A', e });
  function ngoai(tb){ return loi('pham-vi', tb || 'Ngoài phạm vi số đại số'); }
  function canA(v){ if(v.k !== 'A') throw ngoai(); return v.e; }
  let mathBig = null;
  function phanTichCuPhap(chuoi){
    if(typeof chuoi !== 'string' || chuoi.length > 4000) throw ngoai('Đầu vào không hợp lệ');
    if(!mathBig){ mathBig = math.create(math.all); mathBig.config({ number: 'BigNumber', precision: 64 }); }
    try{ return mathBig.parse(chuoi); } catch(e){ throw ngoai('Cú pháp không hợp lệ'); }
  }
  function hangSo(nut){
    const v = nut.value; let s;
    if(v && typeof v.toFixed === 'function' && typeof v !== 'number') s = v.toFixed(); else throw ngoai();
    const m = /^(\d*)(?:\.(\d*))?$/.exec(s); if(!m || (m[1] === '' && !m[2])) throw ngoai();
    const le = m[2] || '';
    return A(eTu(cHuuTi(BigInt((m[1] || '0') + le), 10n ** BigInt(le.length))));
  }
  function nguyenKhongAm(v, max){
    const E = canA(v); if(!eLaHuuTi(E)) throw ngoai();
    const c = eCyc(E); if(c.d !== 1n || c.v[0] < 0n || c.v[0] > BigInt(max)) throw ngoai('Đối số nguyên không hợp lệ');
    return Number(c.v[0]);
  }
  function vCong(x, y){
    if(x.k === 'A' && y.k === 'A') return A(eCong(x.e, y.e));
    if(x.k === 'P' && y.k === 'P'){ const c = eCong(x.c, y.c); return eLaKhong(c) ? A(new Map()) : { k: 'P', c }; }
    if(x.k === 'A' && y.k === 'P' && eLaKhong(x.e)) return y;
    if(x.k === 'P' && y.k === 'A' && eLaKhong(y.e)) return x;
    throw ngoai();
  }
  function vDoi(x){ if(x.k === 'A') return A(eDoi(x.e)); if(x.k === 'P') return { k: 'P', c: eDoi(x.c) }; throw ngoai(); }
  function vNhan(x, y){
    if(x.k === 'A' && y.k === 'A') return A(eNhan(x.e, y.e));
    if(x.k === 'P' && y.k === 'A') return vNhan(y, x);
    if(x.k === 'A' && y.k === 'P'){ if(eLaKhong(x.e)) return A(new Map()); return { k: 'P', c: eNhan(x.e, y.c) }; }
    throw ngoai();
  }
  function vChia(x, y){
    if(y.k === 'A'){
      if(eLaKhong(y.e)) throw loi('chia-0', 'Chia cho 0');
      return vNhan(x, A(eNghich(y.e)));
    }
    if(y.k === 'P'){
      if(x.k === 'P') return A(eNhan(x.c, eNghich(y.c)));
      if(x.k === 'A' && eLaKhong(x.e)) return x;
    }
    throw ngoai();
  }
  function phanSo(E){ // E hữu tỉ → [tu, mau] BigInt
    if(!eLaHuuTi(E)) return null; const c = eCyc(E); return [c.v[0], c.d];
  }
  function vLuyThua(x, y){
    if(x.k === 'E') return vExp(y);
    const m = y.k === 'A' ? phanSo(y.e) : null;
    if(!m) throw ngoai('Số mũ phải hữu tỉ');
    const [p, q] = m;
    if(x.k === 'P'){ if(p === 0n) return A(eNguyen(1)); throw ngoai(); }
    const E = canA(x);
    if(p === 0n){ if(eLaKhong(E)) throw ngoai('0^0'); return A(eNguyen(1)); }
    if(eLaKhong(E)){ if(p < 0n) throw loi('chia-0', 'Chia cho 0'); return A(new Map()); }
    if(q > 64n) throw loi('qua-lon', 'Bậc căn quá lớn');
    const pa = bAbs(p);
    if(eLaHuuTi(E)){
      const c = eCyc(E);
      if(BigInt(bLen(c.v[0]) + bLen(c.d)) * pa > 400000n) throw loi('qua-lon', 'Lũy thừa quá lớn');
      if(q === 1n){ const n = bPow(c.v[0], pa), d = bPow(c.d, pa); return A(eTu(p > 0n ? cTao(1, [n], d) : cTao(1, [d], n))); }
      if(c.v[0] > 0n){ // (hữu tỉ dương)^(hữu tỉ): dạng chuẩn theo thừa số nguyên tố
        if(pa > 100000n) throw loi('qua-lon');
        const bd = banDoHuuTi(c.v[0], c.d, Number(p), Number(q));
        return A(tuBanDoMu(bd));
      }
    }
    if(pa > 10000000n) throw loi('qua-lon', 'Số mũ quá lớn');
    let r = q === 1n ? E : eCan(E, Number(q));
    r = eLuyThua(r, Number(pa));
    if(p < 0n) r = eNghich(r);
    return A(r);
  }
  function gocHuuTi(v){ // đối số lượng giác → [tu, mau] của r với góc = r·π; null nếu là 0
    if(v.k === 'P'){
      if(C.gocDo) throw ngoai();
      const m = phanSo(v.c); if(!m) throw ngoai(); return m;
    }
    const E = canA(v);
    if(eLaKhong(E)) return null;
    if(C.gocDo){ const m = phanSo(E); if(!m) throw ngoai(); const g = bGcd(m[0], 180n * m[1]); return [m[0] / g, 180n * m[1] / g]; }
    throw ngoai('Lượng giác của số đại số khác 0 là số siêu việt');
  }
  function zetaGoc(m){ // e^{iπ·tu/mau}
    const [tu, mau] = m; if(mau > 3000n) throw loi('qua-lon', 'Mẫu góc quá lớn');
    const b = 2 * Number(mau), a = Number(((tu % BigInt(b)) + BigInt(b)) % BigInt(b));
    const z = cDonVi(a, b); ghiN(z.N); C.Nlg = nChung(C.Nlg, z.N); return z;
  }
  function luongGiac(ten, m){ // m = [tu, mau] hoặc null (góc 0)
    if(!m) return eNguyen(ten === 'cos' ? 1 : 0);
    const z = zetaGoc(m), zn = cLienHop(z), nua = cHuuTi(1n, 2n);
    const co = cNhan(cCong(z, zn), nua);
    if(ten === 'cos') return eTu(co);
    ghiN(4);
    const si = cNhan(cNhan(cTru(z, zn), nua), cDonVi(3, 4)); // (z - z̄)/(2i)
    if(ten === 'sin') return eTu(si);
    if(cLaKhong(co)) throw loi('chia-0', 'tan không xác định');
    return eTu(cNhan(si, cNghich(co)));
  }
  function vExp(y){
    if(y.k === 'A'){ if(eLaKhong(y.e)) return A(eNguyen(1)); throw ngoai(); }
    if(y.k === 'P'){
      if(!eLaCyc(y.c)) throw ngoai();
      const r = cNhan(eCyc(y.c), cDonVi(3, 4)); // c/i
      if(r.N !== 1) throw ngoai();
      return A(eTu(zetaGoc([r.v[0], r.d])));
    }
    throw ngoai();
  }
  function luongGiacNguoc(ten, v){
    const E = canA(v);
    if(eLaKhong(E)){ if(ten === 'acos') return C.gocDo ? A(eNguyen(90)) : { k: 'P', c: eTu(cHuuTi(1n, 2n)) }; return A(new Map()); }
    const loai = phanLoai(E); if(loai === 'phuc') throw ngoai();
    datCX(BAC_CX[0]); const x = sSangDouble(sGiaTri(E))[0];
    const th = ten === 'asin' ? Math.asin(x) : ten === 'acos' ? Math.acos(x) : Math.atan(x);
    if(!isFinite(th)) throw ngoai();
    // phân số liên tục của th/π, mẫu nhỏ
    const r = th / Math.PI; let h0 = 0, h1 = 1, k0 = 1, k1 = 0, y = Math.abs(r);
    for(let it = 0; it < 12; it++){
      const a = Math.floor(y); [h0, h1] = [h1, a * h1 + h0]; [k0, k1] = [k1, a * k1 + k0];
      if(k1 > 600) break;
      if(Math.abs(Math.abs(r) - h1 / k1) < 1e-11){
        const tu = BigInt(r < 0 ? -h1 : h1), mau = BigInt(k1);
        // miền giá trị chính (kiểm đúng trên phân số)
        const ok = ten === 'asin' ? bAbs(2n * tu) <= mau : ten === 'acos' ? (tu >= 0n && tu <= mau) : bAbs(2n * tu) < mau;
        if(ok && eBang(luongGiac(ten.slice(1), tu === 0n ? null : [tu, mau]), E)){ // KIỂM ĐÚNG trong trường
          if(tu === 0n) return A(new Map());
          return C.gocDo ? A(eTu(cHuuTi(180n * tu, mau))) : { k: 'P', c: eTu(cHuuTi(tu, mau)) };
        }
        break;
      }
      const f = y - a; if(f < 1e-13) break; y = 1 / f;
    }
    throw ngoai();
  }
  function giaiThua(n){ let r = 1n; for(let i = 2n; i <= BigInt(n); i++) r *= i; return r; }
  function duyet(nut){
    kiemHan();
    switch(nut.type){
      case 'ParenthesisNode': return duyet(nut.content);
      case 'ConstantNode': return hangSo(nut);
      case 'SymbolNode':
        if(nut.name === 'pi') return { k: 'P', c: eNguyen(1) };
        if(nut.name === 'i'){ ghiN(4); return A(eTu(C_I())); }
        if(nut.name === 'e') return { k: 'E' };
        throw ngoai('Ký hiệu không hỗ trợ: ' + nut.name);
      case 'OperatorNode': {
        const a = nut.args.map(duyet);
        switch(nut.fn){
          case 'unaryPlus': if(a[0].k === 'E') throw ngoai(); return a[0];
          case 'unaryMinus': return vDoi(a[0]);
          case 'add': return vCong(a[0], a[1]);
          case 'subtract': return vCong(a[0], vDoi(a[1]));
          case 'multiply': return vNhan(a[0], a[1]);
          case 'divide': return vChia(a[0], a[1]);
          case 'pow': return vLuyThua(a[0], a[1]);
          case 'factorial': return A(eTu(cHuuTi(giaiThua(nguyenKhongAm(a[0], 3000)))));
        }
        throw ngoai('Phép toán không hỗ trợ');
      }
      case 'FunctionNode': {
        const ten = nut.fn && nut.fn.name, a = nut.args.map(duyet);
        const mot = () => { if(a.length !== 1) throw ngoai('Sai số đối số'); return a[0]; };
        switch(ten){
          case 'sqrt': { const E = canA(mot()); return A(eCan(E, 2)); }
          case 'cbrt': { const E = canA(mot()); return A(eCan(E, 3)); }
          case 'abs': {
            const E = canA(mot()); if(eLaKhong(E)) return A(E);
            let lh = null; try{ lh = eLienHop(E); } catch(e){ if(e.maDaiSo !== 'khong-quyet') throw e; }
            if(lh && eBang(lh, E)) return A(dauThuc(E) > 0 ? E : eDoi(E));
            if(!lh) throw loi('khong-quyet');
            return A(eCan(eNhan(E, lh), 2));
          }
          case 'sin': case 'cos': case 'tan': return A(luongGiac(ten, gocHuuTi(mot())));
          case 'asin': case 'acos': case 'atan': return luongGiacNguoc(ten, mot());
          case 'exp': return vExp(mot());
          case 'ln': {
            const v = mot(); if(v.k === 'E') return A(eNguyen(1));
            const E = canA(v); if(eBang(E, eNguyen(1))) return A(new Map()); throw ngoai();
          }
          case 'log': {
            const m = phanSo(canA(mot())); if(!m || m[0] <= 0n) throw ngoai();
            let [tu, mau] = m, k = 0;
            while(tu % 10n === 0n){ tu /= 10n; k++; } while(mau % 10n === 0n){ mau /= 10n; k--; }
            if(tu === 1n && mau === 1n) return A(eNguyen(k)); throw ngoai();
          }
          case 'nCr': case 'nPr': {
            if(a.length !== 2) throw ngoai('Sai số đối số');
            const n = nguyenKhongAm(a[0], 3000), k = nguyenKhongAm(a[1], 3000); if(k > n) return A(new Map());
            let r = giaiThua(n) / giaiThua(n - k); if(ten === 'nCr') r /= giaiThua(k);
            return A(eTu(cHuuTi(r)));
          }
        }
        throw ngoai('Hàm không hỗ trợ: ' + ten);
      }
    }
    throw ngoai('Cú pháp không hỗ trợ');
  }
  function tinh(chuoi){ return duyet(phanTichCuPhap(chuoi)); }

  // ===================== In kết quả =====================
  // Hạng tử: {n, d (BigInt, hệ số n/d), a (chuỗi nguyên tử, '' là 1), im (có nhân i), xep (khóa sắp xếp)}
  function giaiHe(cot, b){ // tìm x hữu tỉ: Σ x_k·cot[k] = b (các vectơ BigInt); trả mảng [n,d] hoặc null
    const m = cot.length, n = b.length, M = [];
    for(let i = 0; i < n; i++){ const r = []; for(let k = 0; k < m; k++) r.push(cot[k][i]); r.push(b[i]); M.push(r); }
    let hang = 0; const trucCot = [];
    for(let c = 0; c < m; c++){
      let p = -1; for(let r = hang; r < n; r++) if(M[r][c] !== 0n){ p = r; break; }
      if(p < 0) return null;
      [M[hang], M[p]] = [M[p], M[hang]];
      const pv = M[hang];
      for(let r = 0; r < n; r++) if(r !== hang && M[r][c] !== 0n){
        const f = M[r][c], g = bGcd(f, pv[c]), a1 = pv[c] / g, a2 = f / g, row = M[r];
        let gg = 0n;
        for(let j = 0; j <= m; j++){ row[j] = row[j] * a1 - pv[j] * a2; if(row[j] !== 0n && gg !== 1n) gg = bGcd(gg, row[j]); }
        if(gg > 1n) for(let j = 0; j <= m; j++) row[j] /= gg;
      }
      trucCot.push(hang); hang++;
    }
    for(let r = hang; r < n; r++) if(M[r][m] !== 0n) return null;
    const x = [];
    for(let c = 0; c < m; c++){ const row = M[trucCot[c]]; let nn = row[m], dd = row[c]; if(dd < 0n){ nn = -nn; dd = -dd; } const g = bGcd(nn, dd) || 1n; x.push([nn / g, dd / g]); }
    return x;
  }
  // x thực ∈ Q(ζ_N): viết x = Σ c_d·sqrt(d) (d không chính phương) nếu được → [[d, n, den], …]; không thì null
  function cotCan(N){ // các sqrt(d) nằm trong Q(ζ_N), dạng vectơ ở mức N (nhớ đệm)
    const t = truong(N); if(t.cc !== undefined) return t.cc;
    const le = t.ts.map(u => u[0]).filter(p => p !== 2), ds = [];
    const sinh = (i, m) => { if(i === le.length){ if(m % 4 === 1 || N % 4 === 0) ds.push(m); if(N % 8 === 0) ds.push(2 * m); return; } sinh(i + 1, m); sinh(i + 1, m * le[i]); };
    sinh(0, 1);
    ds.sort((a, b) => a - b);
    if(ds.length > 64){ t.cc = null; return null; }
    const cot = [], mauCot = [];
    for(const d of ds){
      let c = cHuuTi(1n);
      for(const [p] of thuaSoSo(d)) c = cNhan(c, cCanNguyenTo(p));
      if(N % c.N !== 0){ t.cc = null; return null; }
      c = cNang(c, N); cot.push(c.v); mauCot.push(c.d);
    }
    t.cc = { ds, cot, mauCot }; return t.cc;
  }
  // x thực ∈ Q(ζ_N): viết x = Σ c_d·sqrt(d) (d không chính phương) nếu được → [[d, n, den], …]; không thì null
  function tachCanBac2(x){
    if(x.N === 1) return cLaKhong(x) ? [] : [[1, x.v[0], x.d]];
    const cc = cotCan(x.N); if(!cc) return null;
    const nghiem = giaiHe(cc.cot, x.v); if(!nghiem) return null;
    const kq = [];
    for(let k = 0; k < cc.ds.length; k++){ const [n1, d1] = nghiem[k]; if(n1 === 0n) continue; const nn = n1 * cc.mauCot[k], dd = d1 * x.d, g = bGcd(nn, dd); kq.push([cc.ds[k], nn / g, dd / g]); }
    return kq;
  }
  // các nguyên tử cos(2πj/L) góc phần tư thứ nhất nằm trong Q(ζ_N) mà không viết được bằng căn bậc hai
  function nguyenTuCos(N){
    const t = truong(N); if(t.nc) return t.nc;
    const L = N % 2 === 0 ? N : 2 * N, ds = [];
    for(let j = 1; 4 * j < L; j++){
      const c = cNhan(cCong(cDonVi(j, L), cDonVi(-j, L)), cHuuTi(1n, 2n));
      if(c.N === 1 || N % c.N !== 0 || tachCanBac2(c)) continue;
      const g = gcdSo(2 * j, L), cN = cNang(c, N);
      ds.push({ tu: 2 * j / g, mau: L / g, v: cN.v, d: cN.d, j });
    }
    t.nc = ds; return ds;
  }
  // x = Σ c_d·sqrt(d) + r1·cos(α) [+ r2·cos(β)]: tìm dạng thưa; trả danh sách hạng tử hoặc null
  function timLuongGiac(x){
    const cc = cotCan(x.N); if(!cc) return null;
    const nt = nguyenTuCos(x.N), m = cc.ds.length;
    const dung = (chon) => {
      const ng = giaiHe(cc.cot.concat(chon.map(a => a.v)), x.v); if(!ng) return null;
      const ds = [];
      for(let k = 0; k < m; k++){ const [n1, d1] = ng[k]; if(n1 === 0n) continue; const nn = n1 * cc.mauCot[k], dd = d1 * x.d, g = bGcd(nn, dd); ds.push({ n: nn / g, d: dd / g, a: cc.ds[k] === 1 ? '' : 'sqrt(' + cc.ds[k] + ')', xep: cc.ds[k] }); }
      for(let k = 0; k < chon.length; k++){ const [n1, d1] = ng[m + k]; if(n1 === 0n) continue; const nn = n1 * chon[k].d, dd = d1 * x.d, g = bGcd(nn, dd); ds.push({ n: nn / g, d: dd / g, a: chuoiCos(chon[k].tu, chon[k].mau), xep: 2e9 + chon[k].j }); }
      return ds;
    };
    for(const a of nt){ const r = dung([a]); if(r) return r; }
    // x = sqrt(d)·(c + r·cos α)
    for(let k = 0; k < m; k++){
      const d = cc.ds[k]; if(d === 1) continue;
      const y = cNhan(x, cTao(x.N, cc.cot[k], cc.mauCot[k] * BigInt(d))); // x/sqrt(d)
      const yv = cNang(y, x.N);
      for(const a of nt){
        const ng = giaiHe([cc.cot[0], a.v], yv.v); if(!ng) continue;
        const ds = [], can = 'sqrt(' + d + ')';
        if(ng[0][0] !== 0n){ const nn = ng[0][0] * cc.mauCot[0], dd = ng[0][1] * yv.d, g = bGcd(nn, dd); ds.push({ n: nn / g, d: dd / g, a: can, xep: d }); }
        if(ng[1][0] !== 0n){ const nn = ng[1][0] * a.d, dd = ng[1][1] * yv.d, g = bGcd(nn, dd); ds.push({ n: nn / g, d: dd / g, a: can + '*' + chuoiCos(a.tu, a.mau), xep: 2e9 + a.j }); }
        return ds;
      }
    }
    if(nt.length <= 45) for(let i = 0; i < nt.length; i++){ kiemHan(); for(let k = i + 1; k < nt.length; k++){ const r = dung([nt[i], nt[k]]); if(r) return r; } }
    return null;
  }
  function chuoiGoc(tu, mau){ // góc tu·π/mau → chuỗi theo chế độ góc
    if(C.gocDo){ const g = gcdSo(180 * tu, mau), a = 180 * tu / g, b = mau / g; return b === 1 ? String(a) : a + '/' + b; }
    return (tu === 1 ? 'pi' : tu + '*pi') + (mau === 1 ? '' : '/' + mau);
  }
  function chuoiCos(tu, mau){ // cos(tu·π/mau) với góc nhọn; in dạng sin của góc phụ nếu ngắn hơn
    const c = 'cos(' + chuoiGoc(tu, mau) + ')';
    const t2 = mau - 2 * tu, m2 = 2 * mau, g = gcdSo(t2, m2);
    if(t2 > 0){ const sn = 'sin(' + chuoiGoc(t2 / g, m2 / g) + ')'; if(sn.length < c.length) return sn; }
    return c;
  }
  // hạng tử của số thực cyclotomic; trả {ds, tho} (tho = phải dùng cơ sở lượng giác)
  function hangTuThuc(x, choLong){
    let t = tachCanBac2(x);
    if(t) return { ds: t.map(([d, n, den]) => ({ n, d: den, a: d === 1 ? '' : 'sqrt(' + d + ')', xep: d })), tho: false };
    if(choLong){ // thử x = ±sqrt(y) với y tách được theo căn bậc hai
      const y = tachCanBac2(cNhan(x, x));
      if(y){
        let L = 1n; for(const [, , den] of y) L = L / bGcd(L, den) * den;
        // mẫu L → chính phương: nhân tử và mẫu với phần không chính phương của L
        let tf = 1n; for(const [p, e] of phanTich(L)) if(e % 2) tf *= p;
        const mauCan = iRoot(L * tf, 2);
        if(mauCan * mauCan === L * tf){
          let hs = y.map(([d, n, den]) => [d, n * (L / den) * tf]), g = 0n;
          for(const [, n] of hs) g = bGcd(g, n);
          let ngoaiCan = 1n; for(const [p, e] of phanTich(g)) if(e >= 2) ngoaiCan *= bPow(p, Math.floor(e / 2));
          hs = hs.map(([d, n]) => ({ n: n / (ngoaiCan * ngoaiCan), d: 1n, a: d === 1 ? '' : 'sqrt(' + d + ')', xep: d }));
          const trong = dinhDang(hs);
          datCX(BAC_CX[0]); const b = sCyc(x); 
          if(bAbs(b.re) > b.er){
            const dau = b.re > 0n ? 1n : -1n, g2 = bGcd(ngoaiCan, mauCan);
            return { ds: [{ n: dau * ngoaiCan / g2, d: mauCan / g2, a: 'sqrt(' + trong + ')', xep: 1e9 }], tho: false };
          }
        }
      }
    }
    const tg = timLuongGiac(x); if(tg) return { ds: tg, tho: true };
    // cơ sở lượng giác: x = Σ c_j·cos(2πj/N)
    const ds = []; let hang = cHuuTi(0n);
    for(let j = 0; j < x.v.length; j++){
      if(x.v[j] === 0n) continue;
      const g = gcdSo(2 * j, x.N), tu = 2 * j / g, mau = x.N / g;
      const co = j === 0 ? cHuuTi(1n) : cNhan(cCong(cDonVi(j, x.N), cDonVi(-j, x.N)), cHuuTi(1n, 2n));
      if(co.N === 1){ hang = cCong(hang, cNhan(co, cHuuTi(x.v[j], x.d))); continue; }
      const gg = bGcd(x.v[j], x.d);
      ds.push({ n: x.v[j] / gg, d: x.d / gg, a: 'cos(' + chuoiGoc(tu, mau) + ')', xep: 2e9 + j });
    }
    if(!cLaKhong(hang)) ds.unshift({ n: hang.v[0], d: hang.d, a: '', xep: 1 });
    return { ds, tho: true };
  }
  function hangTuCyc(x){ // số cyclotomic bất kỳ → hạng tử thực + ảo
    if(cLaKhong(x)) return { ds: [], tho: false };
    const lh = cLienHop(x);
    if(cBang(lh, x)) return hangTuThuc(x, true);
    const nua = cHuuTi(1n, 2n), re = cNhan(cCong(x, lh), nua), im = cNhan(cNhan(cTru(x, lh), nua), cDonVi(3, 4));
    const a = hangTuThuc(re, true), b = hangTuThuc(im, true);
    return { ds: a.ds.concat(b.ds.map(t => ({ n: t.n, d: t.d, a: t.a, im: true, xep: t.xep }))), tho: a.tho || b.tho };
  }
  function chuoiDonThuc(ex){
    const ps = [], nhomR = new Map(); // gộp các căn R cùng bậc Q: Π p^(e/Q) = (Π p^e)^(1/Q)
    for(let j = 0; j < ex.length; j++){
      const e = ex[j]; if(!e) continue; const g = C.gens[j];
      if(g.loai === 'R'){ if(!nhomR.has(g.Q)) nhomR.set(g.Q, []); nhomR.get(g.Q).push([g.p, e]); }
      else { const trong = inPhanTu(g.a).s; ps.push(g.n === 2 && e === 1 ? 'sqrt(' + trong + ')' : '(' + trong + ')^(' + e + '/' + g.n + ')'); }
    }
    const pr = [];
    for(const Q of [...nhomR.keys()].sort((a, b) => a - b)){
      const l = nhomR.get(Q), cungMu = l.every(t => t[1] === l[0][1]);
      let co = 1n; for(const [p, e] of l) co *= cungMu ? p : bPow(p, e);
      const e = cungMu ? l[0][1] : 1;
      pr.push(Q === 2 ? 'sqrt(' + co + ')' : co + '^(' + e + '/' + Q + ')');
    }
    return pr.concat(ps).join('*');
  }
  function dinhDang(ds){
    if(ds.length === 0) return '0';
    ds = ds.slice().sort((p, q) => (p.im ? 1 : 0) - (q.im ? 1 : 0) || p.xep - q.xep || (p.a < q.a ? -1 : p.a > q.a ? 1 : 0));
    // đưa một hạng tử thực dương lên đầu nếu hạng tử đầu âm
    if(ds[0].n < 0n){ const i = ds.findIndex(t => !t.im && t.n > 0n); if(i > 0){ const t = ds.splice(i, 1)[0]; ds.unshift(t); } }
    let L = 1n; for(const t of ds) L = L / bGcd(L, t.d) * t.d;
    const ps = ds.map((t, i) => {
      const k = t.n * (L / t.d), ak = bAbs(k), nt = [t.a, t.im ? 'i' : ''].filter(s => s !== '').join('*');
      const than = nt === '' ? String(ak) : (ak === 1n ? nt : ak + '*' + nt);
      return (k < 0n ? '-' : (i > 0 ? '+' : '')) + than;
    });
    const tong = ps.join('');
    if(L === 1n) return tong;
    return (ds.length === 1 ? tong : '(' + tong + ')') + '/' + L;
  }
  function inPhanTu(E){
    const ds = []; let tho = false;
    const khoaXep = [...E.keys()].sort();
    for(const k of khoaXep){
      const c = E.get(k), h = hangTuCyc(c); tho = tho || h.tho;
      if(k === ''){ for(const t of h.ds) ds.push(t); continue; }
      const dt = chuoiDonThuc(mu(k));
      for(const t of h.ds){
        // tách thừa số ở mức ngoài cùng, đưa các sqrt(số nguyên) lên trước và gộp: sqrt(m)*sqrt(n) = sqrt(m·n)
        const ts = [], chuoi = t.a === '' ? dt : t.a + '*' + dt; let sau = 0, dau = 0;
        for(let q = 0; q <= chuoi.length; q++){ const ch = chuoi[q]; if(ch === '(') sau++; else if(ch === ')') sau--; if(q === chuoi.length || (ch === '*' && sau === 0)){ ts.push(chuoi.slice(dau, q)); dau = q + 1; } }
        let tich = 1n; const khac = [];
        for(const u of ts){ const m = /^sqrt\((\d+)\)$/.exec(u); if(m) tich *= BigInt(m[1]); else khac.push(u); }
        if(tich > 1n) khac.unshift('sqrt(' + tich + ')');
        const a = khac.join('*');
        ds.push({ n: t.n, d: t.d, a, im: t.im, xep: 3e9 + t.xep });
      }
    }
    return { s: dinhDang(ds), tho };
  }

  // ===================== API =====================
  function chay(opts, f){
    const cu = C, cuHan = hanChot;
    hanChot = Date.now() + ((opts && opts.hanMs) || 8000);
    try{
      // Thử lại khi trường cyclotomic quá lớn: lần 2 dành chỗ trước cho các góc lượng giác,
      // lần 3 coi mọi sqrt(p) là phần tử sinh (không đưa vào trường cyclotomic).
      let Nlg = 1;
      for(let cheDo = 0; cheDo < 3; cheDo++){
        C = taoNguCanh(opts); C.cheDo = cheDo;
        if(cheDo === 1){ if(Nlg === 1) continue; C.Ntong = Nlg; }
        try{ return f(); }
        catch(e){
          if(e && e.maDaiSo === 'qua-lon' && cheDo < 2){ Nlg = C.Nlg; continue; }
          if(e && e.maDaiSo) return null;
          if(e instanceof RangeError) return null;
          throw e;
        }
      }
      return null;
    }
    finally{ C = cu; hanChot = cuHan; }
  }
  function moTa(){
    const ps = ['số học đúng trong Q(ζ_' + C.Nmax + ')'];
    if(C.khuCan) ps.push('khử căn lồng: đoán β rồi kiểm đúng β^n = a trong trường');
    const soR = C.gens.filter(g => g.loai === 'R').length, soT = C.gens.length - soR;
    if(soR) ps.push('căn của số hữu tỉ đưa về lũy thừa thừa số nguyên tố');
    if(soT) ps.push('căn không khử được giữ làm phần tử sinh (g^n = a)');
    ps.push('kết quả in ra được tính lại và so khớp đúng');
    return ps.join('; ');
  }
  // rutGon(chuoi, opts?) → {s, cach} | null
  function rutGon(chuoi, opts){
    return chay(opts, () => {
      const v = tinh(chuoi);
      if(v.k !== 'A') return null;                 // bội của π, hằng e: ngoài phạm vi đại số
      const E = v.e, goc = String(chuoi).replace(/\s+/g, '');
      const cach = moTa();
      let in1;
      try{ in1 = inPhanTu(E); } catch(e){ if(!e.maDaiSo || e.maDaiSo === 'qua-han') throw e; in1 = null; }
      if(in1){
        // tự kiểm: tính lại chuỗi kết quả, phải TRÙNG ĐÚNG với E trong vành
        let dung = false;
        try{ const v2 = tinh(in1.s); dung = v2.k === 'A' && eBang(v2.e, E); } catch(e){ if(!e.maDaiSo || e.maDaiSo === 'qua-han') throw e; }
        if(dung && !(in1.tho && goc.length <= in1.s.length)) return { s: in1.s, cach };
      }
      return { s: goc, cach: cach + '; không tìm được dạng gọn hơn, giữ nguyên biểu thức' };
    });
  }
  // bangNhau(a, b, opts?) → true | false | null
  function bangNhau(a, b, opts){
    return chay(opts, () => {
      const x = tinh(a), y = tinh(b);
      if(x.k === 'E' || y.k === 'E') return (x.k === 'E' && y.k === 'E') ? true : null;
      if(x.k !== y.k){ // đại số so với c·π (c ≠ 0 đại số): π siêu việt ⇒ khác nhau, trừ khi vế đại số... cũng không thể bằng
        return false;
      }
      const h = x.k === 'A' ? eTru(x.e, y.e) : eTru(x.c, y.c);
      if(h.size === 0) return true;
      if(eLaCyc(h)) return false;
      return khacKhongSo(h) ? false : null;
    });
  }
  // bội nguyên D > 0 sao cho D·E là số nguyên đại số
  function boiNguyen(E){
    let D = 1n;
    for(const [k, c] of E){
      let t = c.d; const ex = mu(k);
      for(let j = 0; j < ex.length; j++) if(ex[j] > 0){ const g = C.gens[j]; if(g.boi === undefined) g.boi = g.loai === 'R' ? 1n : boiNguyen(g.a); t *= bPow(g.boi, ex[j]); }
      D = D / bGcd(D, t) * t;
    }
    return D;
  }
  // laHuuTi(chuoi, opts?) → "p/q" (chứng minh hữu tỉ) | false (chứng minh vô tỉ) | null (không quyết định)
  function laHuuTi(chuoi, opts){
    const ps = (n, d) => d === 1n ? String(n) : n + '/' + d;
    return chay(opts, () => {
      const v = tinh(chuoi);
      if(v.k === 'P') return false;      // c·π, c đại số ≠ 0: siêu việt (Lindemann)
      if(v.k !== 'A') return v.k === 'E' ? false : null;
      const E = v.e;
      if(E.size === 0) return '0';
      if(eLaCyc(E)){ const c = eCyc(E); return c.N === 1 ? ps(c.v[0], c.d) : false; } // cơ sở của trường: duy nhất
      // có phần tử sinh: nếu E hữu tỉ thì D·E là số nguyên (số nguyên đại số hữu tỉ)
      const D = boiNguyen(E), DE = eNhan(E, eTu(cHuuTi(D)));
      return theoBac(() => {
        const b = sGiaTri(DE), mot = 1n << PB;
        if(b.er * 8n > mot) return undefined;
        if(bAbs(b.im) > b.er) return false;                       // không thực
        const m = (b.re + mot / 2n) >> PB;                        // số nguyên gần nhất
        if(bAbs(b.re - (m << PB)) > b.er) return false;           // không có số nguyên nào trong khoảng
        const hieu = eTru(E, eTu(cHuuTi(m, D)));
        if(hieu.size === 0){ const c = cHuuTi(m, D); return ps(c.v[0], c.d); }
        const h = sGiaTri(hieu);
        if(bAbs(h.re) > h.er || bAbs(h.im) > h.er) return false;  // khác ứng viên hữu tỉ duy nhất
        return undefined;
      }) ?? null;
    });
  }
  return { rutGon, bangNhau, laHuuTi };
}

/* ===== da-thuc.js ===== */
// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
/* ISACAL 990 – mô-đun ĐA THỨC MỘT BIẾN VÀ PHÂN THỨC HỮU TỈ (số học đúng bằng BigInt).
 * Dán nguyên văn vào tệp HTML được: toàn bộ mã nằm trong hàm loiDaThuc(math).
 * Quy ước: mảng hệ số ở API là chuỗi "p/q", BẬC CAO XUỐNG THẤP; bên trong dùng bậc thấp lên cao.
 */
function loiDaThuc(math){
  'use strict';

  // =====================================================================
  // 0. Hạn giờ và lỗi nội bộ
  // =====================================================================
  const QUA_HAN={quaHan:true};          // ném khi quá hạn → API trả null
  const KHONG_DUOC={khongDuoc:true};    // ném khi gặp trường hợp ngoài khả năng → API trả null
  let hanChot=Infinity, doSau=0;
  function kiemHan(){ if(Date.now()>hanChot) throw QUA_HAN; }
  // Bọc một hàm API: đặt hạn giờ, bắt lỗi nội bộ → null; lỗi đầu vào (Error) thì ném tiếp.
  function coHan(hanMs,fn){
    const cu=hanChot; let ra=null;
    if(doSau===0) hanChot=Date.now()+(hanMs>0?hanMs:8000);
    doSau++;
    try{ ra=fn(); }
    catch(loi){ if(loi===QUA_HAN||loi===KHONG_DUOC) ra=null; else { doSau--; if(doSau===0)hanChot=cu; throw loi; } }
    doSau--; if(doSau===0) hanChot=cu;
    return ra;
  }

  // =====================================================================
  // 1. Số nguyên lớn và phân số
  // =====================================================================
  function tdB(a){ return a<0n?-a:a; }
  function uB(a,b){ a=tdB(a); b=tdB(b); while(b){ const t=a%b; a=b; b=t; } return a; }
  function canNguyen(n){ // phần nguyên căn bậc hai của n >= 0
    if(n<2n) return n;
    let x=1n<<BigInt((n.toString(2).length+1)>>1);
    for(;;){ const y=(x+n/x)>>1n; if(y>=x) return x; x=y; }
  }
  function canBacNNguyen(n,k){ // phần nguyên căn bậc k của n >= 0
    if(n<2n||k===1) return n;
    const K=BigInt(k);
    let x=1n<<BigInt(Math.ceil(n.toString(2).length/k));
    for(;;){ const y=((K-1n)*x+n/(x**(K-1n)))/K; if(y>=x) return x; x=y; }
  }
  function Q(n,d){
    if(d===undefined||d===1n) return {n:n,d:1n};
    if(d===0n) throw new Error('Chia cho 0');
    if(d<0n){ n=-n; d=-d; }
    const g=uB(n,d);
    return g===1n?{n:n,d:d}:{n:n/g,d:d/g};
  }
  const Q0=Q(0n), Q1=Q(1n);
  function qCong(a,b){ return (a.d===1n&&b.d===1n)?{n:a.n+b.n,d:1n}:Q(a.n*b.d+b.n*a.d,a.d*b.d); }
  function qTru(a,b){ return (a.d===1n&&b.d===1n)?{n:a.n-b.n,d:1n}:Q(a.n*b.d-b.n*a.d,a.d*b.d); }
  function qNhan(a,b){ return (a.d===1n&&b.d===1n)?{n:a.n*b.n,d:1n}:Q(a.n*b.n,a.d*b.d); }
  function qChia(a,b){ if(b.n===0n) throw new Error('Chia cho 0'); return Q(a.n*b.d,a.d*b.n); }
  function qAm(a){ return {n:-a.n,d:a.d}; }
  function qDau(a){ return a.n>0n?1:(a.n<0n?-1:0); }
  function qSo(a,b){ const t=a.n*b.d-b.n*a.d; return t>0n?1:(t<0n?-1:0); }
  function qTd(a){ return a.n<0n?{n:-a.n,d:a.d}:a; }
  function qBang(a,b){ return a.n===b.n&&a.d===b.d; }
  function qN(k){ return {n:BigInt(k),d:1n}; }
  function qMu(a,k){ // k nguyên (Number)
    if(k<0) return qMu(qChia(Q1,a),-k);
    return {n:a.n**BigInt(k),d:a.d**BigInt(k)};
  }
  function qChuoi(a){ return a.d===1n?a.n.toString():a.n.toString()+'/'+a.d.toString(); }
  // Đọc một số hữu tỉ từ BigInt / Number / chuỗi "p/q", "-1.25", "3e-2". Sai dạng → null.
  function docSo(v){
    if(typeof v==='bigint') return Q(v);
    if(v&&typeof v==='object'&&typeof v.n==='bigint'&&typeof v.d==='bigint') return Q(v.n,v.d);
    if(typeof v==='number'){ if(!isFinite(v)) return null; if(Number.isInteger(v)&&Math.abs(v)<=9007199254740991) return Q(BigInt(v)); v=String(v); }
    if(typeof v!=='string') return null;
    const s=v.replace(/\s+/g,'');
    const vt=s.indexOf('/');
    if(vt>=0){ const a=docSo(s.slice(0,vt)), b=docSo(s.slice(vt+1)); if(!a||!b||b.n===0n) return null; return qChia(a,b); }
    const m=/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(s);
    if(!m||(m[2]===''&&(m[3]===undefined||m[3]===''))) return null;
    const le=m[3]||'';
    let mu=(m[4]?parseInt(m[4],10):0)-le.length;
    if(Math.abs(mu)>5000) return null;
    let n=BigInt((m[2]||'0')+le); if(m[1]==='-') n=-n;
    return mu>=0?Q(n*10n**BigInt(mu)):Q(n,10n**BigInt(-mu));
  }

  // =====================================================================
  // 2. Đa thức hệ số nguyên (mảng BigInt, bậc thấp trước)
  // =====================================================================
  function zGon(a){ let n=a.length; while(n>0&&a[n-1]===0n) n--; a.length=n; return a; }
  function zCong(a,b){ const n=Math.max(a.length,b.length), r=new Array(n); for(let i=0;i<n;i++) r[i]=(i<a.length?a[i]:0n)+(i<b.length?b[i]:0n); return zGon(r); }
  function zTru(a,b){ const n=Math.max(a.length,b.length), r=new Array(n); for(let i=0;i<n;i++) r[i]=(i<a.length?a[i]:0n)-(i<b.length?b[i]:0n); return zGon(r); }
  function zNhan(a,b){
    if(!a.length||!b.length) return [];
    const r=new Array(a.length+b.length-1).fill(0n);
    for(let i=0;i<a.length;i++){ const ai=a[i]; if(ai===0n) continue; for(let j=0;j<b.length;j++) r[i+j]+=ai*b[j]; }
    return r;
  }
  function zNhanSo(a,k){ return k===0n?[]:a.map(function(c){ return c*k; }); }
  function zNoiDung(a){ let g=0n; for(let i=0;i<a.length;i++){ g=uB(g,a[i]); if(g===1n) break; } return g; }
  // Phần nguyên thủy, hệ số đầu dương
  function zNguyenThuy(a){
    if(!a.length) return [];
    let g=zNoiDung(a); if(a[a.length-1]<0n) g=-g;
    return g===1n?a.slice():a.map(function(c){ return c/g; });
  }
  function zDaoHam(a){ const r=[]; for(let i=1;i<a.length;i++) r.push(a[i]*BigInt(i)); return zGon(r); }
  // Chia đúng trong Z[x]; không chia hết → null
  function zChiaDung(a,b){
    if(!b.length) return null;
    if(!a.length) return [];
    if(a.length<b.length) return null;
    const r=a.slice(), nb=b.length, lb=b[nb-1], q=new Array(a.length-nb+1).fill(0n);
    for(let i=a.length-nb;i>=0;i--){
      const c=r[i+nb-1];
      if(c===0n) continue;
      if(c%lb!==0n) return null;
      const t=c/lb; q[i]=t;
      for(let j=0;j<nb;j++) r[i+j]-=t*b[j];
    }
    for(let i=0;i<nb-1;i++) if(r[i]!==0n) return null;
    return q;
  }
  // Dư giả (pseudo-remainder), có chia bớt ƯCLN hệ số đầu để số không phình
  function zDuGia(a,b){
    let r=a.slice(); const nb=b.length, lb=b[nb-1];
    while(r.length>=nb){
      const lr=r[r.length-1], g=uB(lr,lb), m1=lb/g, m2=lr/g, k=r.length-nb;
      for(let i=0;i<r.length;i++) r[i]*=m1;
      for(let j=0;j<nb;j++) r[k+j]-=m2*b[j];
      zGon(r);
    }
    return r;
  }
  // ƯCLN trong Z[x] bằng dãy dư nguyên thủy (Euclid có chuẩn hóa); kết quả nguyên thủy, hệ số đầu dương, nhân ƯCLN nội dung
  function zUcln(a,b){
    if(!a.length) return zNhanSo(zNguyenThuy(b),zNoiDung(b));
    if(!b.length) return zNhanSo(zNguyenThuy(a),zNoiDung(a));
    const g=uB(zNoiDung(a),zNoiDung(b));
    let u=zNguyenThuy(a), v=zNguyenThuy(b);
    if(u.length<v.length){ const t=u; u=v; v=t; }
    while(v.length){ kiemHan(); const r=zNguyenThuy(zDuGia(u,v)); u=v; v=r; }
    if(u.length===1) u=[1n];
    return zNhanSo(u,g);
  }
  function zBang(a,b){ if(a.length!==b.length) return false; for(let i=0;i<a.length;i++) if(a[i]!==b[i]) return false; return true; }

  // =====================================================================
  // 3. Đa thức hệ số hữu tỉ (mảng phân số, bậc thấp trước)
  // =====================================================================
  function dtGon(p){ let n=p.length; while(n>0&&p[n-1].n===0n) n--; p.length=n; return p; }
  function dtBac(p){ return p.length-1; }
  function dtCong(a,b){ const n=Math.max(a.length,b.length), r=new Array(n); for(let i=0;i<n;i++) r[i]=qCong(i<a.length?a[i]:Q0,i<b.length?b[i]:Q0); return dtGon(r); }
  function dtTru(a,b){ const n=Math.max(a.length,b.length), r=new Array(n); for(let i=0;i<n;i++) r[i]=qTru(i<a.length?a[i]:Q0,i<b.length?b[i]:Q0); return dtGon(r); }
  function dtNhanSo(a,k){ return k.n===0n?[]:a.map(function(c){ return qNhan(c,k); }); }
  // Tách p = c * z với z nguyên thủy (BigInt[], hệ số đầu dương), c hữu tỉ
  function dtTachNguyen(p){
    if(!p.length) return {c:Q0,z:[]};
    let L=1n; for(let i=0;i<p.length;i++){ const d=p[i].d; if(d!==1n) L=L/uB(L,d)*d; }
    const z=p.map(function(c){ return c.n*(L/c.d); });
    let g=zNoiDung(z); if(z[z.length-1]<0n) g=-g;
    return {c:Q(g,L),z:g===1n?z:z.map(function(c){ return c/g; })};
  }
  function dtTuZ(z){ return z.map(function(c){ return {n:c,d:1n}; }); }
  function dtNhan(a,b){
    if(!a.length||!b.length) return [];
    // nhân qua Z[x] cho nhanh
    const A=dtTachNguyen(a), B=dtTachNguyen(b);
    return dtNhanSo(dtTuZ(zNhan(A.z,B.z)),qNhan(A.c,B.c));
  }
  // Chia có dư trong Q[x]: trả [thương, dư]
  function dtChia(a,b){
    if(!b.length) throw new Error('Chia cho đa thức 0');
    if(a.length<b.length) return [[],a.slice()];
    const r=a.slice(), nb=b.length, lb=b[nb-1], q=new Array(a.length-nb+1).fill(Q0);
    for(let i=a.length-nb;i>=0;i--){
      const c=r[i+nb-1];
      if(c.n===0n) continue;
      const t=qChia(c,lb); q[i]=t;
      for(let j=0;j<nb-1;j++) if(b[j].n!==0n) r[i+j]=qTru(r[i+j],qNhan(t,b[j]));
      r[i+nb-1]=Q0;
    }
    r.length=nb-1;
    return [dtGon(q),dtGon(r)];
  }
  function dtDaoHam(p){ const r=[]; for(let i=1;i<p.length;i++) r.push(qNhan(p[i],qN(i))); return dtGon(r); }
  function dtNguyenHam(p){ const r=[Q0]; for(let i=0;i<p.length;i++) r.push(qChia(p[i],qN(i+1))); return dtGon(r); }
  function dtThe(p,x){ let s=Q0; for(let i=p.length-1;i>=0;i--) s=qCong(qNhan(s,x),p[i]); return s; }
  function dtBang(a,b){ if(a.length!==b.length) return false; for(let i=0;i<a.length;i++) if(!qBang(a[i],b[i])) return false; return true; }
  function dtChuanDon(p){ return p.length?dtNhanSo(p,qChia(Q1,p[p.length-1])):[]; } // hệ số đầu = 1
  function dtMu(p,k){ let r=[Q1]; for(let i=0;i<k;i++) r=dtNhan(r,p); return r; }
  // ƯCLN trong Q[x]: trả dạng nguyên thủy hệ số nguyên, hệ số đầu dương
  function dtUcln(a,b){
    if(!a.length&&!b.length) return [];
    return dtTuZ(zNguyenThuy(zUcln(dtTachNguyen(a).z,dtTachNguyen(b).z)));
  }
  function dtChiaDung(a,b){ const qr=dtChia(a,b); if(qr[1].length) throw new Error('Lỗi nội bộ: chia không hết'); return qr[0]; }
  // Bezout: s*a + t*b = g (g chuẩn đơn)
  function dtBezout(a,b){
    let r0=a, r1=b, s0=[Q1], s1=[], t0=[], t1=[Q1];
    while(r1.length){
      kiemHan();
      const qr=dtChia(r0,r1), q=qr[0];
      const s2=dtTru(s0,dtNhan(q,s1)), t2=dtTru(t0,dtNhan(q,t1));
      r0=r1; r1=qr[1]; s0=s1; s1=s2; t0=t1; t1=t2;
    }
    if(!r0.length) return {g:[],s:s0,t:t0};
    const k=qChia(Q1,r0[r0.length-1]);
    return {g:dtNhanSo(r0,k),s:dtNhanSo(s0,k),t:dtNhanSo(t0,k)};
  }
  // p(x+h)
  function dtTinhTien(p,h){
    let r=[];
    for(let i=p.length-1;i>=0;i--){ r=dtCong(dtNhan(r,[h,Q1]),[p[i]]); }
    return r;
  }
  // Dư giả đúng nghĩa: lc(b)^(deg a - deg b + 1) * a mod b
  function zDuGiaChuan(a,b){
    let r=a.slice(); const nb=b.length, lb=b[nb-1];
    let lan=a.length-nb+1;
    while(r.length>=nb){
      const lr=r[r.length-1], k=r.length-nb;
      for(let i=0;i<r.length;i++) r[i]*=lb;
      for(let j=0;j<nb;j++) r[k+j]-=lr*b[j];
      zGon(r); lan--;
    }
    if(lan>0&&r.length){ const m=lb**BigInt(lan); for(let i=0;i<r.length;i++) r[i]*=m; }
    return r;
  }
  // Kết thức trong Z[x] bằng dãy dư kết thức con (subresultant PRS) – hệ số không phình
  function zKetThuc(A,B){
    if(!A.length||!B.length) return 0n;
    let s=1n;
    if(A.length<B.length){ if(((A.length-1)*(B.length-1))&1) s=-s; const t=A; A=B; B=t; }
    const cA=zNoiDung(A), cB=zNoiDung(B);
    const t=cA**BigInt(B.length-1)*cB**BigInt(A.length-1);
    A=A.map(function(c){ return c/cA; }); B=B.map(function(c){ return c/cB; });
    let g=1n, h=1n;
    while(B.length>1){
      kiemHan();
      const d=A.length-B.length;
      if(((A.length-1)&1)&&((B.length-1)&1)) s=-s;
      const R=zDuGiaChuan(A,B), chia=g*h**BigInt(d);
      A=B; B=R.map(function(c){ return c/chia; });
      g=A[A.length-1];
      h=d===0?h:(d===1?g:g**BigInt(d)/h**BigInt(d-1));
      if(!B.length) return 0n;
    }
    const dA=A.length-1;
    h=dA===0?h:(dA===1?B[0]:B[0]**BigInt(dA)/h**BigInt(dA-1));
    return s*t*h;
  }
  function dtKetThuc(a,b){
    if(!a.length||!b.length) return Q0;
    const A=dtTachNguyen(a), B=dtTachNguyen(b);
    return qNhan(Q(zKetThuc(A.z,B.z)),qNhan(qMu(A.c,b.length-1),qMu(B.c,a.length-1)));
  }
  function dtBietThuc(p){
    const n=dtBac(p);
    if(n<1) throw new Error('Biệt thức cần đa thức bậc ≥ 1');
    if(n===1) return Q1;
    const r=qChia(dtKetThuc(p,dtDaoHam(p)),p[n]);
    return ((n*(n-1)/2)&1)?qAm(r):r;
  }
  // Dãy Sturm trên Z[x]: mỗi dư chỉ nhân/chia với hằng số DƯƠNG nên dấu được giữ nguyên
  function daySturm(p){
    const z=dtTachNguyen(p).z, day=[z,zDaoHam(z)];
    while(day[day.length-1].length>1){
      kiemHan();
      const a=day[day.length-2], b=day[day.length-1], nb=b.length, lb=b[nb-1], lbd=tdB(lb);
      let r=a.slice();
      while(r.length>=nb){
        const lr=r[r.length-1], g=uB(lr,lb), m1=lbd/g, m2=(lb<0n?-lr:lr)/g, k=r.length-nb;
        for(let i=0;i<r.length;i++) r[i]*=m1;
        for(let j=0;j<nb;j++) r[k+j]-=m2*b[j];
        zGon(r);
      }
      if(!r.length) break;
      const c=zNoiDung(r);
      day.push(r.map(function(v){ return -v/c; }));
    }
    return day;
  }
  // Số lần đổi dấu của dãy tại x (x là phân số, hoặc 'inf' / '-inf')
  function doiDau(day,x){
    let dem=0, truoc=0;
    for(let i=0;i<day.length;i++){
      const p=day[i]; if(!p.length) continue;
      let s;
      if(x==='inf') s=p[p.length-1]>0n?1:-1;
      else if(x==='-inf') s=(p[p.length-1]>0n?1:-1)*((p.length-1)&1?-1:1);
      else{ // dấu của p(n/d) = dấu của Σ c_i n^i d^(bậc-i), d > 0
        let v=0n; for(let j=p.length-1;j>=0;j--) v=v*x.n+p[j]*x.d**BigInt(p.length-1-j);
        s=v>0n?1:(v<0n?-1:0);
      }
      if(s===0) continue;
      if(truoc!==0&&s!==truoc) dem++;
      truoc=s;
    }
    return dem;
  }
  // Số nghiệm thực phân biệt của p trong (a,b] (a,b là phân số hoặc ±inf); cần p(a) ≠ 0, p(b) ≠ 0 hoặc p không chính phương
  function demNghiemThuc(p,a,b){
    const day=daySturm(p);
    return doiDau(day,a)-doiDau(day,b);
  }

  // =====================================================================
  // 4. Đa thức trên F_p (mảng Number, p lẻ nhỏ) – phục vụ Cantor–Zassenhaus
  // =====================================================================
  function fpGon(a){ let n=a.length; while(n>0&&a[n-1]===0) n--; a.length=n; return a; }
  function fpNghich(a,p){ // nghịch đảo modulo p (p nguyên tố)
    let t=0, nt=1, r=p, nr=((a%p)+p)%p;
    while(nr){ const q=Math.floor(r/nr); let x=t-q*nt; t=nt; nt=x; x=r-q*nr; r=nr; nr=x; }
    return ((t%p)+p)%p;
  }
  function fpTuZ(z,p){ const P=BigInt(p); return fpGon(z.map(function(c){ return Number(((c%P)+P)%P); })); }
  function fpTru(a,b,p){ const n=Math.max(a.length,b.length), r=new Array(n); for(let i=0;i<n;i++) r[i]=((i<a.length?a[i]:0)-(i<b.length?b[i]:0)+p)%p; return fpGon(r); }
  function fpNhan(a,b,p){
    if(!a.length||!b.length) return [];
    const r=new Array(a.length+b.length-1).fill(0);
    for(let i=0;i<a.length;i++){ const ai=a[i]; if(!ai) continue; for(let j=0;j<b.length;j++) r[i+j]=(r[i+j]+ai*b[j])%p; }
    return fpGon(r);
  }
  function fpChia(a,b,p){ // [thương, dư]
    if(a.length<b.length) return [[],a.slice()];
    const r=a.slice(), nb=b.length, inv=fpNghich(b[nb-1],p), q=new Array(a.length-nb+1).fill(0);
    for(let i=a.length-nb;i>=0;i--){
      const c=r[i+nb-1]; if(!c) continue;
      const t=(c*inv)%p; q[i]=t;
      for(let j=0;j<nb;j++) r[i+j]=(r[i+j]-t*b[j]%p+p)%p;
    }
    r.length=nb-1;
    return [fpGon(q),fpGon(r)];
  }
  function fpChuanDon(a,p){ if(!a.length) return a; const inv=fpNghich(a[a.length-1],p); return a.map(function(c){ return (c*inv)%p; }); }
  function fpUcln(a,b,p){ while(b.length){ const r=fpChia(a,b,p)[1]; a=b; b=r; } return fpChuanDon(a,p); }
  function fpDaoHam(a,p){ const r=[]; for(let i=1;i<a.length;i++) r.push((a[i]*(i%p))%p); return fpGon(r); }
  // Bezout trên F_p: s*a + t*b = 1 (giả thiết nguyên tố cùng nhau)
  function fpBezout(a,b,p){
    let r0=a, r1=b, s0=[1], s1=[], t0=[], t1=[1];
    while(r1.length){
      const qr=fpChia(r0,r1,p), q=qr[0];
      const s2=fpTru(s0,fpNhan(q,s1,p),p), t2=fpTru(t0,fpNhan(q,t1,p),p);
      r0=r1; r1=qr[1]; s0=s1; s1=s2; t0=t1; t1=t2;
    }
    const inv=fpNghich(r0[0],p);
    return [s0.map(function(c){ return (c*inv)%p; }),t0.map(function(c){ return (c*inv)%p; })];
  }
  // co^e mod f trên F_p, e là BigInt
  function fpLuyThua(co,e,f,p){
    let kq=[1], b=fpChia(co,f,p)[1];
    while(e>0n){
      if(e&1n) kq=fpChia(fpNhan(kq,b,p),f,p)[1];
      e>>=1n;
      if(e>0n) b=fpChia(fpNhan(b,b,p),f,p)[1];
    }
    return kq;
  }
  let hatNgauNhien=123456789;
  function ngauNhien(n){ // sinh số giả ngẫu nhiên tất định trong [0,n)
    hatNgauNhien=(hatNgauNhien*1103515245+12345)%2147483648;
    return Math.floor(hatNgauNhien/2147483648*n);
  }
  // Phân tích f (chuẩn đơn, không chính phương) trên F_p: tách theo bậc rồi Cantor–Zassenhaus
  function fpPhanTich(f,p){
    const ra=[], P=BigInt(p);
    // tách theo bậc phân biệt
    let fs=f, h=[0,1], d=0;
    const nhom=[];
    while(fs.length-1>=2*(d+1)){
      d++;
      h=fpLuyThua(h,P,fs,p);
      const g=fpUcln(fpTru(h,[0,1],p),fs,p);
      if(g.length>1){ nhom.push([g,d]); fs=fpChia(fs,g,p)[0]; h=fpChia(h,fs,p)[1]; }
    }
    if(fs.length>1) nhom.push([fs,fs.length-1]);
    // tách các nhân tử cùng bậc
    function tachCungBac(g,dd){
      if(g.length-1===dd){ ra.push(g); return; }
      const mu=(P**BigInt(dd)-1n)/2n;
      for(;;){
        kiemHan();
        const r=[]; for(let i=0;i<g.length-1;i++) r.push(ngauNhien(p)); fpGon(r);
        if(r.length<2) continue;
        let t=fpUcln(r,g,p);
        if(t.length===1){ t=fpLuyThua(r,mu,g,p); t=fpUcln(fpTru(t,[1],p),g,p); }
        if(t.length>1&&t.length<g.length){ tachCungBac(t,dd); tachCungBac(fpChia(g,t,p)[0],dd); return; }
      }
    }
    for(let i=0;i<nhom.length;i++) tachCungBac(nhom[i][0],nhom[i][1]);
    return ra;
  }

  // =====================================================================
  // 5. Nâng Hensel (đa thức BigInt modulo m) và ghép nhân tử Zassenhaus
  // =====================================================================
  function mmGon(a,m){ const r=a.map(function(c){ c%=m; return c<0n?c+m:c; }); return zGon(r); }
  function mmNhan(a,b,m){ return mmGon(zNhan(a,b),m); }
  function mmChia(a,b,m){ // b chuẩn đơn; [thương, dư] modulo m
    if(a.length<b.length) return [[],a.slice()];
    const r=a.slice(), nb=b.length, q=new Array(a.length-nb+1).fill(0n);
    for(let i=a.length-nb;i>=0;i--){
      const t=((r[i+nb-1]%m)+m)%m; q[i]=t;
      if(t===0n) continue;
      for(let j=0;j<nb;j++) r[i+j]=(r[i+j]-t*b[j])%m;
    }
    r.length=nb-1;
    return [zGon(q),mmGon(r,m)];
  }
  // Một bước Hensel bậc hai: f ≡ g*h, s*g + t*h ≡ 1 (mod m) → modulo m^2 (h chuẩn đơn)
  function buocHensel(f,g,h,s,t,m){
    const M=m*m;
    const e=mmGon(zTru(f,zNhan(g,h)),M);
    const qr=mmChia(mmNhan(s,e,M),h,M);
    const g2=mmGon(zCong(zCong(g,zNhan(t,e)),zNhan(qr[0],g)),M);
    const h2=mmGon(zCong(h,qr[1]),M);
    const b=mmGon(zTru(zCong(zNhan(s,g2),zNhan(t,h2)),[1n]),M);
    const cd=mmChia(mmNhan(s,b,M),h2,M);
    const s2=mmGon(zTru(s,cd[1]),M);
    const t2=mmGon(zTru(zTru(t,zNhan(t,b)),zNhan(cd[0],g2)),M);
    return [g2,h2,s2,t2];
  }
  // Nâng cả danh sách nhân tử (chuẩn đơn, mod p) của F (chuẩn đơn mod p^(2^soBuoc)) theo cây nhị phân
  function nangHensel(F,dsNhanTu,p,soBuoc){
    if(dsNhanTu.length===1) return [F];
    const giua=dsNhanTu.length>>1, trai=dsNhanTu.slice(0,giua), phai=dsNhanTu.slice(giua);
    let gp=[1], hp=[1];
    for(let i=0;i<trai.length;i++) gp=fpNhan(gp,trai[i],p);
    for(let i=0;i<phai.length;i++) hp=fpNhan(hp,phai[i],p);
    const st=fpBezout(gp,hp,p);
    let g=gp.map(BigInt), h=hp.map(BigInt), s=st[0].map(BigInt), t=st[1].map(BigInt), m=BigInt(p);
    for(let i=0;i<soBuoc;i++){
      kiemHan();
      const kq=buocHensel(F,g,h,s,t,m);
      g=kq[0]; h=kq[1]; s=kq[2]; t=kq[3]; m=m*m;
    }
    return nangHensel(g,trai,p,soBuoc).concat(nangHensel(h,phai,p,soBuoc));
  }
  const NGUYEN_TO_NHO=(function(){ const ds=[]; for(let n=3;n<400;n+=2){ let ok=true; for(let i=0;i<ds.length&&ds[i]*ds[i]<=n;i++) if(n%ds[i]===0){ ok=false; break; } if(ok) ds.push(n); } return ds; })();
  // Phân tích đa thức nguyên thủy, không chính phương, f(0) ≠ 0, hệ số đầu dương trên Z
  function zPhanTichKCP(f){
    const n=f.length-1;
    if(n<=1) return [f];
    const lc=f[n];
    // 5a. chọn số nguyên tố: ít nhân tử nhất; giao các tập bậc khả dĩ
    let tot=null, matNaBac=(1n<<BigInt(n+1))-1n, soTot=0;
    for(let ip=0;ip<NGUYEN_TO_NHO.length&&soTot<7;ip++){
      const p=NGUYEN_TO_NHO[ip];
      if(lc%BigInt(p)===0n) continue;
      const fp=fpChuanDon(fpTuZ(f,p),p);
      if(fpUcln(fp,fpDaoHam(fp,p),p).length!==1) continue;
      kiemHan();
      const ds=fpPhanTich(fp,p);
      soTot++;
      let mn=1n; for(let i=0;i<ds.length;i++) mn|=mn<<BigInt(ds[i].length-1);
      matNaBac&=mn;
      if(!tot||ds.length<tot.ds.length) tot={p:p,ds:ds};
      if(ds.length===1) return [f];
      if(soTot>=4&&tot.ds.length<=3) break;
    }
    if(!tot) throw KHONG_DUOC;
    // chỉ còn bậc 0 và n khả dĩ → bất khả quy
    if(matNaBac===((1n<<BigInt(n))|1n)) return [f];
    // 5b. cận Mignotte và số bước nâng
    let tong=0n; for(let i=0;i<=n;i++) tong+=f[i]*f[i];
    const can=2n*lc*(1n<<BigInt(n))*(canNguyen(tong)+1n);
    const p=tot.p; let M=BigInt(p), soBuoc=0;
    while(M<=2n*can){ M=M*M; soBuoc++; }
    // 5c. F = f / lc (mod M), chuẩn đơn
    const nghLc=(function(a,m){ let t=0n, nt=1n, r=m, nr=((a%m)+m)%m; while(nr){ const q=r/nr; let x=t-q*nt; t=nt; nt=x; x=r-q*nr; r=nr; nr=x; } return ((t%m)+m)%m; })(lc,M);
    const F=mmGon(zNhanSo(f,nghLc),M);
    tot.ds.sort(function(a,b){ return a.length-b.length; });
    let T=nangHensel(F,tot.ds,p,soBuoc);
    const nua=M>>1n;
    function doiXung(c){ c%=M; if(c<0n) c+=M; return c>nua?c-M:c; }
    // 5d. ghép nhân tử
    const kq=[]; let con=f, s=1;
    while(2*s<=T.length){
      const chiSo=[]; for(let i=0;i<s;i++) chiSo.push(i);
      let thay=false;
      for(;;){
        kiemHan();
        let bac=0; for(let i=0;i<s;i++) bac+=T[chiSo[i]].length-1;
        if((matNaBac>>BigInt(bac))&1n){
          const L=con[con.length-1];
          let c0=L; for(let i=0;i<s;i++) c0=(c0*T[chiSo[i]][0])%M;
          c0=doiXung(c0);
          if(c0!==0n&&(L*con[0])%c0===0n){
            let g=[L]; for(let i=0;i<s;i++) g=mmNhan(g,T[chiSo[i]],M);
            g=zNguyenThuy(zGon(g.map(doiXung)));
            const q=zChiaDung(con,g);
            if(q){
              kq.push(g); con=q;
              const bo={}; for(let i=0;i<s;i++) bo[chiSo[i]]=1;
              T=T.filter(function(_,i){ return !bo[i]; });
              thay=true; break;
            }
          }
        }
        // tổ hợp kế tiếp
        let i=s-1; while(i>=0&&chiSo[i]===T.length-s+i) i--;
        if(i<0) break;
        chiSo[i]++; for(let j=i+1;j<s;j++) chiSo[j]=chiSo[j-1]+1;
      }
      if(!thay) s++;
    }
    if(con.length>1) kq.push(zNguyenThuy(con));
    return kq;
  }
  // Tách không chính phương (Yun) trên Z: f nguyên thủy → [[a_i, i]] với f = ± ∏ a_i^i
  function zYun(f){
    const kq=[];
    if(f.length<=1) return kq;
    const fd=zDaoHam(f);
    let a=zNguyenThuy(zUcln(f,fd));
    let b=zChiaDung(f,a), c=zChiaDung(fd,a), d=zTru(c,zDaoHam(b)), i=1;
    while(b.length>1){
      a=zNguyenThuy(zUcln(b,d));
      const b2=zChiaDung(b,a); c=zChiaDung(d,a); d=zTru(c,zDaoHam(b2));
      if(a.length>1) kq.push([a,i]);
      b=b2; i++;
    }
    return kq;
  }
  function soSanhZ(a,b){ // thứ tự in nhân tử: bậc, rồi hệ số (từ bậc cao) theo trị tuyệt đối, rồi theo dấu
    if(a.length!==b.length) return a.length-b.length;
    for(let i=a.length-1;i>=0;i--){ const x=tdB(a[i]), y=tdB(b[i]); if(x!==y) return x<y?-1:1; }
    for(let i=a.length-1;i>=0;i--){ if(a[i]!==b[i]) return a[i]<b[i]?-1:1; }
    return 0;
  }
  // Phân tích đầy đủ đa thức hữu tỉ p ≠ 0: trả {hang: Q, nt: [{z: BigInt[], boi}]}
  function phanTichNoi(p){
    if(!p.length) throw new Error('Không phân tích đa thức 0');
    const tn=dtTachNguyen(p);
    let f=tn.z; const nt=[];
    let k=0; while(f[k]===0n) k++;
    if(k>0){ nt.push({z:[0n,1n],boi:k}); f=f.slice(k); }
    const kcp=zYun(f);
    for(let i=0;i<kcp.length;i++){
      const ds=zPhanTichKCP(kcp[i][0]);
      for(let j=0;j<ds.length;j++) nt.push({z:ds[j],boi:kcp[i][1]});
    }
    nt.sort(function(a,b){ return soSanhZ(a.z,b.z); });
    // tự kiểm: nhân lại phải đúng bằng đa thức ban đầu
    let tich=[1n];
    for(let i=0;i<nt.length;i++) for(let j=0;j<nt[i].boi;j++) tich=zNhan(tich,nt[i].z);
    if(!zBang(tich,tn.z)) throw KHONG_DUOC;
    return {hang:tn.c,nt:nt};
  }

  // =====================================================================
  // 6. Số thực/phức dấu phẩy cố định bằng BigInt (W bit sau dấu phẩy) và tìm nghiệm Aberth
  // =====================================================================
  const W=400n, MOT=1n<<W;
  function fxTuSo(x){ // Number → dấu phẩy cố định
    if(x===0||!isFinite(x)) return 0n;
    const e=Math.floor(Math.log2(Math.abs(x)));
    const m=BigInt(Math.round(x/Math.pow(2,e)*4503599627370496)); // 2^52
    const dich=W+BigInt(e)-52n;
    return dich>=0n?m<<dich:m>>(-dich);
  }
  function fxTuQ(q){ return (q.n<<W)/q.d; }
  function fxTd(a){ return a<0n?-a:a; }
  function pNhan(a,b){ return [(a[0]*b[0]-a[1]*b[1])>>W,(a[0]*b[1]+a[1]*b[0])>>W]; }
  function pChia(a,b){ const m=b[0]*b[0]+b[1]*b[1]; if(m===0n) throw KHONG_DUOC; return [((a[0]*b[0]+a[1]*b[1])<<W)/m,((a[1]*b[0]-a[0]*b[1])<<W)/m]; }
  function pCo(a){ const x=fxTd(a[0]), y=fxTd(a[1]); return x>y?x+(y>>1n):y+(x>>1n); } // xấp xỉ mô-đun (sai số < 12%)
  // Giá trị f và f' tại điểm phức z (f: BigInt[] hệ số nguyên)
  function fxHorner(f,z){
    let p=[f[f.length-1]<<W,0n], dp=[0n,0n];
    for(let i=f.length-2;i>=0;i--){
      dp=pNhan(dp,z); dp[0]+=p[0]; dp[1]+=p[1];
      p=pNhan(p,z); p[0]+=f[i]<<W;
    }
    return [p,dp];
  }
  function log2B(a){ a=tdB(a); const s=a.toString(2).length, k=Math.max(0,s-53); return Math.log2(Number(a>>BigInt(k)))+k; }
  // Mọi nghiệm phức của f (nguyên, không chính phương, f(0) ≠ 0); soThuc = số nghiệm thực (đếm bằng Sturm).
  // Trả mảng [re,im] dấu phẩy cố định, đã chứng thực bán kính sai số < 2^-160 tương đối; nghiệm thực có im = 0n.
  function nghiemSo(f,soThuc){
    const n=f.length-1;
    // điểm xuất phát theo đa giác Newton (bao lồi trên của (i, log|a_i|))
    const diem=[];
    for(let i=0;i<=n;i++) if(f[i]!==0n) diem.push([i,log2B(f[i])]);
    const bao=[];
    for(let i=0;i<diem.length;i++){
      while(bao.length>=2){
        const a=bao[bao.length-2], b=bao[bao.length-1], c=diem[i];
        if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>=0) bao.pop(); else break;
      }
      bao.push(diem[i]);
    }
    const z=[];
    for(let k=0;k+1<bao.length;k++){
      const m=bao[k+1][0]-bao[k][0], r=Math.pow(2,(bao[k][1]-bao[k+1][1])/m);
      for(let j=0;j<m;j++){ const goc=2*Math.PI*j/m+0.7+1.3*k; z.push([fxTuSo(r*Math.cos(goc)),fxTuSo(r*Math.sin(goc))]); }
    }
    const xong=new Array(n).fill(false), SAN=1n<<(W-40n);
    let demOn=0;
    for(let lap=0;lap<1500;lap++){
      kiemHan();
      let conLai=0;
      for(let i=0;i<n;i++){
        const pd=fxHorner(f,z[i]);
        if(pd[1][0]===0n&&pd[1][1]===0n){ z[i][0]+=MOT>>20n; conLai++; continue; }
        const w=pChia(pd[0],pd[1]);
        let s=[0n,0n];
        for(let j=0;j<n;j++){
          if(j===i) continue;
          const hieu=[z[i][0]-z[j][0],z[i][1]-z[j][1]];
          if(hieu[0]===0n&&hieu[1]===0n){ z[i][0]+=MOT>>30n; z[i][1]+=MOT>>31n; continue; }
          const ng=pChia([MOT,0n],hieu); s[0]+=ng[0]; s[1]+=ng[1];
        }
        const ws=pNhan(w,s);
        const mau=[MOT-ws[0],-ws[1]];
        const sua=(mau[0]===0n&&mau[1]===0n)?w:pChia(w,mau);
        z[i]=[z[i][0]-sua[0],z[i][1]-sua[1]];
        const coSua=pCo(sua), coZ=pCo(z[i]);
        xong[i]=coSua<=(coZ>>200n)||coSua<=(MOT/SAN);
        if(!xong[i]) conLai++;
      }
      if(conLai===0){ demOn++; if(demOn>=3) break; } else demOn=0;
    }
    if(demOn<3) throw KHONG_DUOC;
    // chứng thực: bán kính n*|f/f'| chứa nghiệm; phải rất nhỏ và các đĩa rời nhau
    const bk=[];
    for(let i=0;i<n;i++){
      const pd=fxHorner(f,z[i]);
      const w=pChia(pd[0],pd[1]);
      const r=(pCo(w)*BigInt(n)*2n)+4n;
      if(r>(pCo(z[i])>>160n)) throw KHONG_DUOC;
      bk.push(r);
    }
    for(let i=0;i<n;i++) for(let j=i+1;j<n;j++){
      if(pCo([z[i][0]-z[j][0],z[i][1]-z[j][1]])<=2n*(bk[i]+bk[j])) throw KHONG_DUOC;
    }
    // phân loại thực / phức: phần ảo nhỏ hơn 2^-140 tương đối coi là 0, rồi đối chiếu số nghiệm thực với Sturm
    let dem=0;
    for(let i=0;i<n;i++){
      if(fxTd(z[i][1])<=(pCo(z[i])>>140n)){ z[i][1]=0n; dem++; }
    }
    if(dem!==soThuc) throw KHONG_DUOC;
    return z;
  }
  // Dấu phẩy cố định → chuỗi thập phân cs chữ số có nghĩa (bỏ số 0 thừa ở cuối)
  function fxChuoi(v,cs){
    if(v===0n) return '0';
    const am=v<0n; if(am) v=-v;
    let e10=Math.floor((v.toString(2).length-1-Number(W))*0.30103);
    function tinh(e){ const k=cs-1-e; const t=k>=0?v*10n**BigInt(k):v/10n**BigInt(-k); return (t+(MOT>>1n))>>W; }
    const lo=10n**BigInt(cs-1), hi=lo*10n;
    let d=tinh(e10);
    while(d>=hi){ e10++; d=tinh(e10); }
    while(d<lo){ e10--; d=tinh(e10); }
    const s=d.toString();
    let ra;
    function boKhong(t){ return t.indexOf('.')>=0?t.replace(/0+$/,'').replace(/\.$/,''):t; }
    if(e10>=0&&e10<21){
      if(e10>=cs-1) ra=s+'0'.repeat(e10-cs+1);
      else ra=boKhong(s.slice(0,e10+1)+'.'+s.slice(e10+1));
    }else if(e10<0&&e10>=-7){
      ra=boKhong('0.'+'0'.repeat(-e10-1)+s);
    }else{
      ra=boKhong(s[0]+'.'+s.slice(1))+'e'+(e10<0?'-':'+')+Math.abs(e10);
    }
    return (am?'-':'')+ra;
  }
  function fxTuChuoi(s){ // chuỗi thập phân thuần ("-12.345") → dấu phẩy cố định
    const q=docSo(s); if(!q) throw KHONG_DUOC;
    return fxTuQ(q);
  }
  // Thể hiện math.js riêng với BigNumber 80 chữ số để kiểm chứng các biểu thức đúng
  let MC=null;
  function layMC(){
    if(!MC){
      MC=math.create(math.all);
      MC.config({number:'BigNumber',precision:80});
      MC.import({ln:function(x){ return MC.log(x); }},{override:true});
    }
    return MC;
  }
  function danhGiaBN(chuoi,pham){
    const M=layMC();
    let v;
    try{ v=M.evaluate(chuoi,pham||{}); }catch(loi){ throw KHONG_DUOC; }
    if(!M.isBigNumber(v)){ if(typeof v==='number'&&isFinite(v)) v=M.bignumber(v); else throw KHONG_DUOC; }
    if(!v.isFinite()) throw KHONG_DUOC;
    return v;
  }
  function danhGiaFx(chuoi){ return fxTuChuoi(danhGiaBN(chuoi).toFixed(115)); }

  // =====================================================================
  // 7. Căn thức: rút căn, số dạng a + b*sqrt(d), dựng chuỗi biểu thức
  // =====================================================================
  // n > 0 → [s, d] với n = s^k * d, d không còn ước là lũy thừa bậc k của số nhỏ (thử chia tới 60000)
  function tachLuyThua(n,k){
    let s=1n, d=1n; const K=BigInt(k);
    for(let f=2n;f<=60000n;f+=(f===2n?1n:2n)){
      if(f**K>n) break;
      if(n%f!==0n) continue;
      let e=0; while(n%f===0n){ n/=f; e++; }
      s*=f**BigInt(Math.floor(e/k)); d*=f**BigInt(e%k);
    }
    const r=canBacNNguyen(n,k);
    if(r**K===n) s*=r; else d*=n;
    return [s,d];
  }
  function laChinhPhuongQ(q){ // q >= 0 là bình phương hữu tỉ → căn, không thì null
    if(q.n<0n) return null;
    const a=canNguyen(q.n), b=canNguyen(q.d);
    return (a*a===q.n&&b*b===q.d)?Q(a,b):null;
  }
  // sqrt(r) = k*sqrt(d) với r hữu tỉ ≥ 0, d nguyên (không chính phương hoặc 1)
  function canQ(r){
    if(r.n<0n) throw KHONG_DUOC;
    if(r.n===0n) return {k:Q0,d:1n};
    const sd=tachLuyThua(r.n*r.d,2);
    return {k:Q(sd[0],r.d),d:sd[1]};
  }
  // --- số trong Q(sqrt d): {a,b,d} = a + b*sqrt(d) ---
  function qs(a,b,d){ return (!b||b.n===0n||d===1n)?{a:(b&&d===1n)?qCong(a,b):a,b:Q0,d:1n}:{a:a,b:b,d:d}; }
  function qsTuQ(q){ return {a:q,b:Q0,d:1n}; }
  const QS0=qsTuQ(Q0), QS1=qsTuQ(Q1);
  function qsTruong(x,y){ if(x.d===1n) return y.d; if(y.d===1n||y.d===x.d) return x.d; throw KHONG_DUOC; }
  function qsCong(x,y){ const d=qsTruong(x,y); return qs(qCong(x.a,y.a),qCong(x.b,y.b),d); }
  function qsAm(x){ return {a:qAm(x.a),b:qAm(x.b),d:x.d}; }
  function qsTru(x,y){ return qsCong(x,qsAm(y)); }
  function qsNhan(x,y){ const d=qsTruong(x,y); return qs(qCong(qNhan(x.a,y.a),qNhan(qNhan(x.b,y.b),Q(d))),qCong(qNhan(x.a,y.b),qNhan(x.b,y.a)),d); }
  function qsNghich(x){ const m=qTru(qNhan(x.a,x.a),qNhan(qNhan(x.b,x.b),Q(x.d))); if(m.n===0n) throw new Error('Chia cho 0'); return qs(qChia(x.a,m),qAm(qChia(x.b,m)),x.d); }
  function qsChia(x,y){ return qsNhan(x,qsNghich(y)); }
  function qsDau(x){
    const sa=qDau(x.a), sb=qDau(x.b);
    if(sb===0) return sa; if(sa===0||sa===sb) return sb;
    return qSo(qNhan(x.a,x.a),qNhan(qNhan(x.b,x.b),Q(x.d)))>0?sa:sb;
  }
  function qsLa0(x){ return x.a.n===0n&&x.b.n===0n; }
  function qsBang(x,y){ return qBang(x.a,y.a)&&qBang(x.b,y.b)&&(x.b.n===0n||x.d===y.d); }
  function qsTd(x){ return qsDau(x)<0?qsAm(x):x; }
  function qsHuuTi(x){ return x.b.n===0n; }

  // --- dựng chuỗi: phép cộng/trừ hai ngôi luôn viết " + ", " - " (có dấu cách) để nhận biết cấp trên cùng ---
  function coCongTru(s){ // có + - hai ngôi ở cấp ngoài cùng?
    let sau=0;
    for(let i=0;i<s.length;i++){
      const ch=s[i];
      if(ch==='(') sau++; else if(ch===')') sau--;
      else if(sau===0&&ch===' '&&(s[i+1]==='+'||s[i+1]==='-')) return true;
    }
    return false;
  }
  function coNhanChia(s){
    let sau=0;
    for(let i=0;i<s.length;i++){
      const ch=s[i];
      if(ch==='(') sau++; else if(ch===')') sau--;
      else if(sau===0&&(ch==='*'||ch==='/')) return true;
    }
    return false;
  }
  function boc(s){ return (coCongTru(s)||s[0]==='-')?'('+s+')':s; }            // dùng làm thừa số
  function bocChat(s){ return (coCongTru(s)||coNhanChia(s)||s[0]==='-'||s.indexOf('^')>=0)?'('+s+')':s; } // dùng làm mẫu số / cơ số
  function doiDauChuoi(s){ if(s==='0') return s; if(s[0]==='-'&&!coCongTru(s)) return s.slice(1); return '-'+(coCongTru(s)?'('+s+')':s); }
  function cong(s1,s2){ if(s1==='0') return s2; if(s2==='0') return s1; return s2[0]==='-'?s1+' - '+s2.slice(1):s1+' + '+s2; }
  function tru(s1,s2){ return cong(s1,doiDauChuoi(s2)); }
  // hệ số hữu tỉ c nhân các thừa số (chuỗi đã an toàn cho phép nhân): "p*a*b/q"
  function tich(c,thuaSo){
    if(c.n===0n) return '0';
    const ts=thuaSo.filter(function(t){ return t!=='1'; });
    const p=tdB(c.n);
    let s=(p===1n&&ts.length)?ts.join('*'):[p.toString()].concat(ts).join('*');
    if(c.d!==1n) s+='/'+c.d.toString();
    return (c.n<0n?'-':'')+s;
  }
  function inCan(k,d){ return tich(k,d===1n?[]:['sqrt('+d+')']); } // k*sqrt(d)
  function inQS(x){
    if(x.b.n===0n) return qChuoi(x.a);
    if(x.a.n===0n) return inCan(x.b,x.d);
    const L=x.a.d/uB(x.a.d,x.b.d)*x.b.d, A=x.a.n*(L/x.a.d), B=x.b.n*(L/x.b.d);
    const can=(tdB(B)===1n?'':tdB(B)+'*')+'sqrt('+x.d+')';
    let trong;
    if(B>0n&&A<0n) trong=can+' - '+(-A);
    else trong=A+(B<0n?' - ':' + ')+can;
    return L===1n?trong:'('+trong+')/'+L;
  }
  // hệ số trong Q(sqrt d) nhân các thừa số
  function tichQS(c,thuaSo){
    if(c.b.n===0n) return tich(c.a,thuaSo);
    if(c.a.n===0n) return tich(c.b,['sqrt('+c.d+')'].concat(thuaSo));
    const am=qsDau(c)<0, s=inQS(am?qsAm(c):c);
    return (am?'-':'')+[boc(s)].concat(thuaSo.filter(function(t){ return t!=='1'; })).join('*');
  }
  // chuỗi của sqrt(E), E > 0 trong Q(sqrt d): rút căn; khử căn lồng khi được
  function inCanQS(E){
    if(qsDau(E)<=0) throw KHONG_DUOC;
    if(E.b.n===0n){ const c=canQ(E.a); return inCan(c.k,c.d); }
    const N=qTru(qNhan(E.a,E.a),qNhan(qNhan(E.b,E.b),Q(E.d)));
    if(E.a.n>0n&&N.n>0n){
      const s=laChinhPhuongQ(N);
      if(s){
        const hai=Q(2n), x=canQ(qChia(qCong(E.a,s),hai)), y=canQ(qChia(qTru(E.a,s),hai));
        const sx=inCan(x.k,x.d), sy=inCan(y.k,y.d);
        return E.b.n>0n?cong(sx,sy):tru(sx,sy);
      }
    }
    return 'sqrt('+inQS(E)+')';
  }
  // căn bậc k (k ≥ 2) của số hữu tỉ dương r = he * m^(1/kk) (đã rút gọn; kk = 1 nghĩa là hữu tỉ)
  function canBacN(r,k){
    if(k===2){ const c=canQ(r); return {he:c.k,m:c.d,kk:c.d===1n?1:2}; }
    const sd=tachLuyThua(r.n*r.d**BigInt(k-1),k);
    let m=sd[1], kk=k;
    while(kk%2===0){ const t=canNguyen(m); if(t*t!==m) break; m=t; kk/=2; }
    let he=Q(sd[0],r.d);
    if(m===1n||kk===1){ he=qNhan(he,Q(m)); m=1n; kk=1; }
    return {he:he,m:m,kk:kk};
  }
  function inCanBacN(r,k){
    const c=canBacN(r,k);
    if(c.kk===1) return qChuoi(c.he);
    return tich(c.he,[c.kk===2?'sqrt('+c.m+')':c.m+'^(1/'+c.kk+')']);
  }
  // --- in đa thức ---
  function inDT(p,bien){
    if(!p.length) return '0';
    let s='0';
    for(let i=p.length-1;i>=0;i--){
      if(p[i].n===0n) continue;
      const ts=i===0?[]:[i===1?bien:bien+'^'+i];
      s=cong(s,tich(p[i],ts));
    }
    return s;
  }
  function inDTQS(P,bien){ // đa thức hệ số trong Q(sqrt d)
    let s='0';
    for(let i=P.length-1;i>=0;i--){
      if(qsLa0(P[i])) continue;
      const ts=i===0?[]:[i===1?bien:bien+'^'+i];
      s=cong(s,tichQS(P[i],ts));
    }
    return s;
  }
  function gonChuoi(s){ return s.replace(/ /g,''); } // bỏ dấu cách khi trả ra ngoài

  // =====================================================================
  // 8. Nghiệm ở dạng đúng
  // =====================================================================
  // cos/sin của góc pi*tu/mau: giá trị đẹp → {he:Q, d}, không thì {chuoi}
  function luongGiac(tu,mau,laCos){
    const g=Number(uB(BigInt(tu),BigInt(mau))); tu/=g; mau/=g; tu%=2*mau;
    const v=laCos?Math.cos(Math.PI*tu/mau):Math.sin(Math.PI*tu/mau);
    if(mau===1||mau===2||mau===3||mau===4||mau===6){
      const a=Math.abs(v), am=v<0;
      let he, d=1n;
      if(a<0.25) return {he:Q0,d:1n};
      if(a<0.6) he=Q(1n,2n);
      else if(a<0.78){ he=Q(1n,2n); d=2n; }
      else if(a<0.93){ he=Q(1n,2n); d=3n; }
      else he=Q1;
      return {he:am?qAm(he):he,d:d};
    }
    return {chuoi:(laCos?'cos(':'sin(')+tich(Q(BigInt(tu),BigInt(mau)),['pi'])+')'};
  }
  // nhân giá trị lượng giác với R (chuỗi số thực dương); cau = {he,m,kk} nếu R = he*m^(1/kk) để gộp căn bậc hai
  function nhanLG(lg,R,cau){
    if(lg.chuoi) return tich(Q1,[boc(R),lg.chuoi]);
    if(lg.he.n===0n||R==='0') return '0';
    if(lg.d===1n&&lg.he.d===1n) return lg.he.n>0n?R:doiDauChuoi(R);
    if(cau&&cau.kk<=2){ const c=canQ(qNhan(qNhan(qNhan(lg.he,lg.he),Q(lg.d)),qNhan(qNhan(cau.he,cau.he),Q(cau.m)))); return inCan(lg.he.n<0n?qAm(c.k):c.k,c.d); }
    if(cau) return tich(qNhan(lg.he,cau.he),(lg.d===1n?[]:['sqrt('+lg.d+')']).concat([cau.m+'^(1/'+cau.kk+')']));
    return tich(lg.he,(lg.d===1n?[]:['sqrt('+lg.d+')']).concat([boc(R)]));
  }
  // Nghiệm của y^k = dau * R^k (R là chuỗi của một số thực dương)
  function nghiemCanBacK(k,dau,R,cau){
    const ra=[];
    for(let j=0;j<k;j++){
      const tu=dau>0?2*j:2*j+1;
      const re=nhanLG(luongGiac(tu,k,true),R,cau), im=nhanLG(luongGiac(tu,k,false),R,cau);
      ra.push({re:re,im:im==='0'?null:im});
    }
    return ra;
  }
  function chuoiCanBacK(w,k){ // w ≠ 0 trong Q(sqrt d): chuỗi của |w|^(1/k)
    const a=qsTd(w);
    if(qsHuuTi(a)) return inCanBacN(a.a,k);
    if(k===2) return inCanQS(a);
    return '('+inQS(a)+')^(1/'+k+')';
  }
  function nghiemBac2Q(a,b,c){
    const al=qChia(qAm(b),qNhan(qN(2),a)), D=qTru(qNhan(b,b),qNhan(qN(4),qNhan(a,c)));
    const cc=canQ(qChia(qTd(D),qNhan(qN(4),qNhan(a,a))));
    if(D.n>=0n) return [{re:inQS(qs(al,qAm(cc.k),cc.d)),im:null},{re:inQS(qs(al,cc.k,cc.d)),im:null}];
    return [{re:qChuoi(al),im:inCan(qAm(cc.k),cc.d)},{re:qChuoi(al),im:inCan(cc.k,cc.d)}];
  }
  // Các dạng đúng của mọi nghiệm đa thức bất khả quy f (Q-poly, bậc ≥ 2); không nhận ra dạng → null
  function dangDung(f){
    const n=f.length-1;
    if(n===2) return nghiemBac2Q(f[2],f[1],f[0]);
    // tịnh tiến khử số hạng bậc n-1: x = y - s
    const s=qChia(f[n-1],qNhan(qN(n),f[n]));
    const g=dtTinhTien(f,qAm(s));
    const khac=[]; for(let i=0;i<=n;i++) if(g[i].n!==0n) khac.push(i);
    let ds=null;
    if(khac.length===2&&khac[0]===0){
      // nhị thức A*y^n + C = 0
      const w=qAm(qChia(g[0],g[n]));
      ds=nghiemCanBacK(n,qDau(w),inCanBacN(qTd(w),n),canBacN(qTd(w),n));
    }else if(n%2===0&&khac.length===3&&khac[0]===0&&khac[1]===n/2){
      // A*y^(2k) + B*y^k + C = 0
      const k=n/2, A=g[n], B=g[k], C=g[0];
      const D=qTru(qNhan(B,B),qNhan(qN(4),qNhan(A,C))), u=qChia(qAm(B),qNhan(qN(2),A));
      if(D.n>0n){
        const cc=canQ(qChia(D,qNhan(qN(4),qNhan(A,A))));
        ds=[];
        [qs(u,qAm(cc.k),cc.d),qs(u,cc.k,cc.d)].forEach(function(w){
          ds=ds.concat(nghiemCanBacK(k,qsDau(w),chuoiCanBacK(w,k)));
        });
      }else if(k===2){
        // y^2 = u ± i*w, |y^2| = sqrt(C/A)
        const m=canQ(qChia(C,A)), mQ=qs(Q0,m.k,m.d), nua=qsTuQ(Q(1n,2n));
        const R1=inCanQS(qsNhan(qsCong(mQ,qsTuQ(u)),nua)), R2=inCanQS(qsNhan(qsTru(mQ,qsTuQ(u)),nua));
        ds=[{re:R1,im:R2},{re:R1,im:doiDauChuoi(R2)},{re:doiDauChuoi(R1),im:R2},{re:doiDauChuoi(R1),im:doiDauChuoi(R2)}];
      }
    }else if(n===3){
      const P=qChia(g[1],g[3]), Qc=qChia(g[0],g[3]);
      const D=qCong(qChia(qNhan(Qc,Qc),qN(4)),qChia(qMu(P,3),qN(27)));
      if(D.n>0n){
        // Cardano: một nghiệm thực
        const A=qChia(qAm(Qc),qN(2)), c=canQ(D);
        const can3=function(v){ const sg=qsDau(v), t=chuoiCanBacK(v,3); return sg<0?doiDauChuoi(t):t; };
        const u=can3(qs(A,c.k,c.d)), v=can3(qs(A,qAm(c.k),c.d));
        const tong=cong(u,v), hieu=tru(u,v);
        const nuaTong=doiDauChuoi(boc(tong)+'/2'), im='sqrt(3)*'+boc(hieu)+'/2';
        ds=[{re:tong,im:null},{re:nuaTong,im:im},{re:nuaTong,im:doiDauChuoi(im)}];
      }else if(D.n<0n){
        // ba nghiệm thực (casus irreducibilis): dạng lượng giác
        const c1=canQ(qChia(qAm(P),qN(3))), c2=canQ(qChia(qN(-3),P));
        const R=inCan(qNhan(qN(2),c1.k),c1.d);
        const doi=inQS(qs(Q0,qNhan(qChia(qNhan(qN(3),Qc),qNhan(qN(2),P)),c2.k),c2.d));
        ds=[];
        for(let k=0;k<3;k++){
          const goc='acos('+doi+')/3'+(k?' - '+(2*k)+'*pi/3':'');
          ds.push({re:tich(Q1,[boc(R),'cos('+goc+')']),im:null});
        }
      }
    }
    if(ds){
      if(s.n!==0n){ const dich=qChuoi(qAm(s)); ds.forEach(function(r){ r.re=cong(dich,r.re); }); }
      return ds;
    }
    if(n===4&&f[3].n!==0n&&f[1].n!==0n){
      // bậc 4 (tựa) đối xứng: a x^4 + b x^3 + c x^2 + d x + e, e/a = (d/b)^2; đặt y = x + m/x
      const a=f[4], b=f[3], c=f[2], d=f[1], e=f[0], m=qChia(d,b);
      if(qBang(qNhan(e,qNhan(b,b)),qNhan(a,qNhan(d,d)))){
        const c2=qTru(c,qNhan(qN(2),qNhan(a,m)));
        const Dy=qTru(qNhan(b,b),qNhan(qN(4),qNhan(a,c2)));
        if(Dy.n>0n){
          const cc=canQ(qChia(Dy,qNhan(qN(4),qNhan(a,a)))), al=qChia(qAm(b),qNhan(qN(2),a));
          const nua=qsTuQ(Q(1n,2n));
          ds=[];
          [qs(al,qAm(cc.k),cc.d),qs(al,cc.k,cc.d)].forEach(function(y){
            const E=qsTru(qsNhan(y,y),qsTuQ(qNhan(qN(4),m))), dauE=qsDau(E), yn=inQS(qsNhan(y,nua));
            if(dauE>0){
              const r=boc(inCanQS(E))+'/2';
              ds.push({re:tru(yn,r),im:null},{re:cong(yn,r),im:null});
            }else{
              const r=boc(inCanQS(qsAm(E)))+'/2';
              ds.push({re:yn,im:doiDauChuoi(r)},{re:yn,im:r});
            }
          });
          return ds;
        }
      }
    }
    // đa thức chia đường tròn Φ_m: nghiệm cos(2πk/m) + i*sin(2πk/m), (k,m) = 1
    if(qBang(f[n],Q1)&&tdB(f[0].n)===1n&&f[0].d===1n){
      for(let m=3;m<=6*n;m++){
        let phi=0; for(let k=1;k<m;k++) if(uB(BigInt(k),BigInt(m))===1n) phi++;
        if(phi!==n) continue;
        const xm=new Array(m+1).fill(Q0); xm[0]=qN(-1); xm[m]=Q1;
        if(dtChia(xm,f)[1].length) continue;
        ds=[];
        for(let k=1;k<m;k++){
          if(uB(BigInt(k),BigInt(m))!==1n) continue;
          const im=nhanLG(luongGiac(2*k,m,false),'1');
          ds.push({re:nhanLG(luongGiac(2*k,m,true),'1'),im:im==='0'?null:im});
        }
        return ds;
      }
    }
    return null;
  }
  function chuoiPhuc(re,im){
    if(!im) return re;
    const ao=im==='1'?'i':(im==='-1'?'-i':(coCongTru(im)?'('+im+')*i':im+'*i'));
    return re==='0'?ao:cong(re,ao);
  }
  // Mọi nghiệm của đa thức hữu tỉ p (bậc ≥ 1)
  function nghiemDungNoi(p){
    const pt=phanTichNoi(p), ra=[];
    for(let t=0;t<pt.nt.length;t++){
      const z=pt.nt[t].z, boi=pt.nt[t].boi, bac=z.length-1;
      if(bac===1){
        const r=Q(-z[0],z[1]);
        ra.push({s:qChuoi(r),fx:[fxTuQ(r),0n],boi:boi,thuc:true,dung:true});
        continue;
      }
      const fq=dtTuZ(z);
      const Z=nghiemSo(z,demNghiemThuc(fq,'-inf','inf'));
      let dang=null;
      try{ dang=dangDung(fq); }catch(loi){ if(loi!==KHONG_DUOC) throw loi; dang=null; }
      let ghep=null;
      if(dang&&dang.length===bac){
        // tự kiểm: mỗi dạng đúng phải trùng (tới ~50 chữ số) với đúng một nghiệm số đã chứng thực
        ghep=[]; const daDung=new Array(bac).fill(false);
        try{
          for(let i=0;i<bac&&ghep;i++){
            const vr=danhGiaFx(dang[i].re), vi=dang[i].im?danhGiaFx(dang[i].im):0n;
            let thay=-1;
            for(let j=0;j<bac;j++){
              if(daDung[j]) continue;
              const lech=pCo([vr-Z[j][0],vi-Z[j][1]]);
              if(lech<=(pCo(Z[j])>>166n)+(MOT>>330n)){ thay=j; break; }
            }
            if(thay<0){ ghep=null; break; }
            // kiểm thêm chuỗi đã ráp (số thực kép) để chắc phần ráp re/im đúng
            const s=chuoiPhuc(dang[i].re,dang[i].im);
            let v; try{ v=math.evaluate(s); }catch(loi){ v=null; }
            const xr=v===null?NaN:(typeof v==='number'?v:Number(v.re)), xi=v===null?NaN:(typeof v==='number'?0:Number(v.im));
            const yr=Number(fxChuoi(Z[thay][0],17)), yi=Number(fxChuoi(Z[thay][1],17));
            if(!(Math.hypot(xr-yr,xi-yi)<=1e-9*(1+Math.hypot(yr,yi)))){ ghep=null; break; }
            daDung[thay]=true;
            ghep.push({s:s,fx:Z[thay],boi:boi,thuc:Z[thay][1]===0n,dung:true});
          }
        }catch(loi){ if(loi!==KHONG_DUOC) throw loi; ghep=null; }
      }
      if(ghep){ for(let i=0;i<ghep.length;i++) ra.push(ghep[i]); }
      else for(let j=0;j<bac;j++){
        const thuc=Z[j][1]===0n;
        const s=thuc?fxChuoi(Z[j][0],30):chuoiPhuc(fxChuoi(Z[j][0],30),fxChuoi(Z[j][1],30));
        ra.push({s:s,fx:Z[j],boi:boi,thuc:thuc,dung:false});
      }
    }
    ra.sort(function(a,b){
      if(a.thuc!==b.thuc) return a.thuc?-1:1;
      const lech=a.fx[0]-b.fx[0];
      if(fxTd(lech)>(pCo(a.fx)>>130n)) return lech<0n?-1:1; // phần thực coi là bằng nhau khi lệch < 2^-130 tương đối
      return a.fx[1]<b.fx[1]?-1:(a.fx[1]>b.fx[1]?1:0);
    });
    return ra.map(function(r){
      return {s:gonChuoi(r.s),so:r.thuc?fxChuoi(r.fx[0],30):{re:fxChuoi(r.fx[0],30),im:fxChuoi(r.fx[1],30)},boi:r.boi,thuc:r.thuc,dung:r.dung};
    });
  }

  // =====================================================================
  // 9. Đọc đa thức / phân thức từ chuỗi (math.parse rồi tự duyệt cây)
  // =====================================================================
  let MP=null;
  function layMP(){ if(!MP){ MP=math.create(math.all); MP.config({number:'BigNumber',precision:300}); } return MP; }
  const TEN_CAM={pi:1,e:1,i:1,ln:1,log:1,sqrt:1,abs:1,sin:1,cos:1,tan:1,asin:1,acos:1,atan:1,exp:1,inf:1,nCr:1,nPr:1};
  function kiemTenBien(bien){
    if(typeof bien!=='string'||!/^[A-Za-z_][A-Za-z0-9_]*$/.test(bien)||TEN_CAM[bien]) throw new Error('Tên biến không hợp lệ');
  }
  // phân thức {n,d}: d nguyên thủy hệ số nguyên, hệ số đầu dương, đã tối giản
  function ptChuan(n,d){
    if(!d.length) throw new Error('Chia cho 0');
    if(!n.length) return {n:[],d:[Q1]};
    if(d.length>1){ const g=dtUcln(n,d); if(g.length>1){ n=dtChiaDung(n,g); d=dtChiaDung(d,g); } }
    const t=dtTachNguyen(d);
    return {n:dtNhanSo(n,qChia(Q1,t.c)),d:dtTuZ(t.z)};
  }
  function ptCong(a,b){ return ptChuan(dtCong(dtNhan(a.n,b.d),dtNhan(b.n,a.d)),dtNhan(a.d,b.d)); }
  function ptNhan(a,b){ return ptChuan(dtNhan(a.n,b.n),dtNhan(a.d,b.d)); }
  function ptChia(a,b){ return ptChuan(dtNhan(a.n,b.d),dtNhan(a.d,b.n)); }
  function ptAm(a){ return {n:dtNhanSo(a.n,qN(-1)),d:a.d}; }
  function ptMu(a,k){
    if(k<0){ a=ptChia({n:[Q1],d:[Q1]},a); k=-k; }
    return {n:dtMu(a.n,k),d:dtMu(a.d,k)}; // a đã tối giản nên lũy thừa vẫn tối giản
  }
  function duyetCay(nut,bien){
    kiemHan();
    switch(nut.type){
      case 'ConstantNode': {
        const v=nut.value; let q=null;
        if(v&&typeof v==='object'&&typeof v.toFixed==='function'){ if(v.isFinite&&!v.isFinite()) return null; q=docSo(v.toFixed()); }
        else if(typeof v==='number') q=docSo(v);
        return q?{n:q.n===0n?[]:[q],d:[Q1]}:null;
      }
      case 'SymbolNode': return nut.name===bien?{n:[Q0,Q1],d:[Q1]}:null;
      case 'ParenthesisNode': return duyetCay(nut.content,bien);
      case 'OperatorNode': {
        const ds=[];
        for(let i=0;i<nut.args.length;i++){ const t=duyetCay(nut.args[i],bien); if(!t) return null; ds.push(t); }
        switch(nut.fn){
          case 'unaryPlus': return ds[0];
          case 'unaryMinus': return ptAm(ds[0]);
          case 'add': return ptCong(ds[0],ds[1]);
          case 'subtract': return ptCong(ds[0],ptAm(ds[1]));
          case 'multiply': return ptNhan(ds[0],ds[1]);
          case 'divide': return ds[1].n.length?ptChia(ds[0],ds[1]):null;
          case 'pow': {
            const e=ds[1];
            if(e.d.length!==1||e.n.length>1) return null;
            const mu=e.n.length?qChia(e.n[0],e.d[0]):Q0;
            if(mu.d!==1n||tdB(mu.n)>2000n) return null;
            const k=Number(mu.n);
            if(k<0&&!ds[0].n.length) return null;
            if((Math.max(ds[0].n.length,ds[0].d.length)-1)*Math.abs(k)>3000) return null;
            return ptMu(ds[0],k);
          }
        }
        return null;
      }
    }
    return null;
  }
  // chuỗi → {n,d} (đã tối giản) hoặc null nếu không phải phân thức hữu tỉ hệ số hữu tỉ của biến
  function docBieuThuc(chuoi,bien){
    kiemTenBien(bien);
    if(typeof chuoi!=='string') return null;
    // hằng số dài quá độ chính xác của bộ đọc (300 chữ số) thì không nhận, tránh làm tròn ngầm
    const dsSo=chuoi.match(/[\d.]+/g)||[];
    for(let i=0;i<dsSo.length;i++) if(dsSo[i].length>280) return null;
    let cay;
    try{ cay=layMP().parse(chuoi); }catch(loi){ return null; }
    try{ return duyetCay(cay,bien); }
    catch(loi){ if(loi===QUA_HAN||loi===KHONG_DUOC) throw loi; return null; }
  }
  function heSoRa(p){ return p.length?p.slice().reverse().map(qChuoi):['0']; }
  function docHS(mang){
    if(!Array.isArray(mang)||!mang.length) throw new Error('Hệ số không hợp lệ');
    const p=[];
    for(let i=mang.length-1;i>=0;i--){ const q=docSo(mang[i]); if(!q) throw new Error('Hệ số không hợp lệ'); p.push(q); }
    return dtGon(p);
  }

  // =====================================================================
  // 10. In nhân tử, phân thức; căn của đa thức / phân thức
  // =====================================================================
  function inPhanTich(p,bien){
    if(!p.length) return '0';
    const pt=phanTichNoi(p);
    if(pt.nt.length===1&&pt.nt[0].boi===1&&qBang(pt.hang,Q1)) return inDT(dtTuZ(pt.nt[0].z),bien);
    const ts=pt.nt.map(function(f){
      const s=inDT(dtTuZ(f.z),bien), co=coCongTru(s)?'('+s+')':s;
      return f.boi>1?co+'^'+f.boi:co;
    });
    return tich(pt.hang,ts);
  }
  // in tu/(mau^mu) với tu hữu tỉ, mau nguyên thủy
  function inHT(tu,mau,mu,bien){
    const t=dtTachNguyen(tu), zs=inDT(dtTuZ(t.z),bien), p=tdB(t.c.n);
    const tren=zs==='1'?p.toString():(p===1n?boc(zs):p+'*'+boc(zs));
    const ps=inDT(mau,bien), co=coCongTru(ps)?'('+ps+')':ps, lt=mu>1?co+'^'+mu:co;
    const duoi=t.c.d===1n?lt:'('+t.c.d+'*'+lt+')';
    return (t.c.n<0n?'-':'')+tren+'/'+duoi;
  }
  function inPhanThuc(n,d,bien){ // n/d đã tối giản, in khai triển với hệ số nguyên
    if(!n.length) return '0';
    const t=dtTachNguyen(n);
    const tu=dtNhanSo(dtTuZ(t.z),Q(t.c.n)), mau=dtNhanSo(d,Q(t.c.d));
    if(mau.length===1&&qBang(mau[0],Q1)) return inDT(tu,bien);
    return boc(inDT(tu,bien))+'/'+bocChat(inDT(mau,bien));
  }
  // căn bậc hai của đa thức (nếu là bình phương đúng trong Q[x]); không thì null
  function canDaThucNoi(p){
    if(!p.length) return [];
    const t=dtTachNguyen(p), c=laChinhPhuongQ(t.c);
    if(!c) return null;
    const ds=zYun(t.z);
    let r=[1n];
    for(let i=0;i<ds.length;i++){
      if(ds[i][1]%2) return null;
      for(let j=0;j<ds[i][1]/2;j++) r=zNhan(r,ds[i][0]);
    }
    return dtNhanSo(dtTuZ(r),c);
  }

  // =====================================================================
  // 11. Phân thức đơn giản và nguyên hàm
  // =====================================================================
  // N/D → {daThuc, soHang:[{tu, p, mu}]} với p bất khả quy nguyên thủy (Q-poly)
  function phanThucDonGianNoi(N,D){
    const pt=phanTichNoi(D);
    N=dtNhanSo(N,qChia(Q1,pt.hang));
    const luyThua=pt.nt.map(function(f){ return dtMu(dtTuZ(f.z),f.boi); });
    let Dm=[Q1]; for(let i=0;i<luyThua.length;i++) Dm=dtNhan(Dm,luyThua[i]);
    const qr=dtChia(N,Dm), soHang=[];
    for(let i=0;i<pt.nt.length;i++){
      kiemHan();
      const p=dtTuZ(pt.nt[i].z), e=pt.nt[i].boi;
      let A;
      if(pt.nt.length===1) A=qr[1];
      else{
        const Ci=dtChiaDung(Dm,luyThua[i]), bz=dtBezout(Ci,luyThua[i]);
        A=dtChia(dtNhan(qr[1],bz.s),luyThua[i])[1];
      }
      // khai triển A theo cơ số p: A = Σ a_j p^j → a_j / p^(e-j)
      for(let j=0;j<e;j++){
        const t=dtChia(A,p); A=t[0];
        if(t[1].length) soHang.push({tu:t[1],p:p,mu:e-j});
      }
    }
    return {daThuc:qr[0],soHang:soHang};
  }
  function dtQS(p){ return p.map(qsTuQ); }
  function qsDTThe(P,x){ let s=QS0; for(let i=P.length-1;i>=0;i--) s=qsCong(qsNhan(s,x),P[i]); return s; }
  // ∫ (m x + n)/(al x^2 + be x + ga): thêm các số hạng vào ds (mọi hệ số trong Q(sqrt d))
  function tpBac2(al,be,ga,m,n,ds){
    const hai=qsTuQ(qN(2)), haiAl=qsNhan(hai,al);
    const c1=qsChia(m,haiAl);
    const biet=qsTru(qsNhan(be,be),qsNhan(qsTuQ(qN(4)),qsNhan(al,ga))), dau=qsDau(biet);
    if(dau===0) throw KHONG_DUOC;
    if(!qsLa0(c1)) ds.push({loai:'ln',c:c1,P:[ga,be,al],tuyet:dau>0});
    const r=qsTru(n,qsNhan(c1,be));
    if(qsLa0(r)) return;
    // chia lin = be + 2*al*x và sqrt(E) cho cùng một hằng số dương k để biểu thức gọn hơn (giá trị không đổi)
    let lin=[be,haiAl], E=dau<0?qsAm(biet):biet, he=dau<0?qsNhan(hai,r):r, k=null;
    if(qsHuuTi(be)&&qsHuuTi(haiAl)) k=qTd(dtTachNguyen([be.a,haiAl.a]).c);
    else if(dau>0&&qsHuuTi(haiAl)) k=qTd(haiAl.a);
    if(k&&!qBang(k,Q1)){
      const ng=qsTuQ(qChia(Q1,k));
      lin=[qsNhan(be,ng),qsNhan(haiAl,ng)]; E=qsNhan(E,qsNhan(ng,ng)); he=qsNhan(he,ng);
    }
    ds.push({loai:dau<0?'atan':'ln2',c:he,E:E,lin:lin});
  }
  // Tách đa thức bậc 4 bất khả quy trên Q thành hai tam thức chuẩn đơn trên Q(sqrt d); không được → null
  function tachBac4(p){
    const f=dtChuanDon(p), s=qChia(f[3],qN(4)), g=dtTinhTien(f,qAm(s)); // y = x + s
    const B=g[2], C=g[1], D0=g[0];
    function veX(be,ga){ // y^2 + be*y + ga → theo x
      const sq=qsTuQ(s);
      return [qsCong(qsCong(qsNhan(sq,sq),qsNhan(be,sq)),ga),qsCong(qsTuQ(qNhan(qN(2),s)),be),QS1];
    }
    if(C.n===0n){
      const biet=qTru(qNhan(B,B),qNhan(qN(4),D0)), nuaB=qChia(B,qN(2));
      if(biet.n>0n){
        const c=canQ(qChia(biet,qN(4)));
        return [veX(QS0,qs(nuaB,c.k,c.d)),veX(QS0,qs(nuaB,qAm(c.k),c.d))];
      }
      const cq=laChinhPhuongQ(D0);
      if(cq){
        const t=qTru(qNhan(qN(2),cq),B);
        if(t.n>0n){ const c=canQ(t); return [veX(qs(Q0,c.k,c.d),qsTuQ(cq)),veX(qs(Q0,qAm(c.k),c.d),qsTuQ(cq))]; }
      }
      return null;
    }
    // dạng (tựa) đối xứng x^4 + b x^3 + c x^2 + d x + m^2, m = d/b
    if(f[3].n!==0n&&f[1].n!==0n){
      const m=qChia(f[1],f[3]);
      if(qBang(f[0],qNhan(m,m))){
        const biet=qTru(qNhan(f[3],f[3]),qNhan(qN(4),qTru(f[2],qNhan(qN(2),m))));
        if(biet.n>0n){
          const c=canQ(qChia(biet,qN(4))), nua=qChia(f[3],qN(2));
          return [[qsTuQ(m),qs(nua,c.k,c.d),QS1],[qsTuQ(m),qs(nua,qAm(c.k),c.d),QS1]];
        }
      }
    }
    return null;
  }
  // Giải hệ tuyến tính vuông trên Q(sqrt d) bằng khử Gauss (ma trận bổ sung)
  function giaiHeQS(A){
    const n=A.length;
    for(let c=0;c<n;c++){
      let h=c; while(h<n&&qsLa0(A[h][c])) h++;
      if(h===n) throw KHONG_DUOC;
      const t=A[h]; A[h]=A[c]; A[c]=t;
      const ng=qsNghich(A[c][c]);
      for(let j=c;j<=n;j++) A[c][j]=qsNhan(A[c][j],ng);
      for(let i=0;i<n;i++){
        if(i===c||qsLa0(A[i][c])) continue;
        const k=A[i][c];
        for(let j=c;j<=n;j++) A[i][j]=qsTru(A[i][j],qsNhan(k,A[c][j]));
      }
    }
    return A.map(function(h){ return h[n]; });
  }
  // ∫ A/p với p bất khả quy trên Q (bậc A < bậc p): thêm số hạng vào ds
  function tpNhanTu(p,A,ds){
    const bac=p.length-1;
    if(bac===1){ ds.push({loai:'ln',c:qsTuQ(qChia(A[0],p[1])),P:dtQS(p),tuyet:true}); return; }
    if(bac===2){ tpBac2(qsTuQ(p[2]),qsTuQ(p[1]),qsTuQ(p[0]),qsTuQ(A.length>1?A[1]:Q0),qsTuQ(A[0]||Q0),ds); return; }
    // tử tỉ lệ với đạo hàm mẫu (trường hợp thặng dư hữu tỉ của Rothstein–Trager) → c*ln|p|
    const dp=dtDaoHam(p);
    if(A.length===dp.length){
      const c=qChia(A[A.length-1],dp[dp.length-1]);
      if(dtBang(A,dtNhanSo(dp,c))){ ds.push({loai:'ln',c:qsTuQ(c),P:dtQS(p),tuyet:demNghiemThuc(p,'-inf','inf')>0}); return; }
    }
    if(bac===4){
      const tach=tachBac4(p);
      if(tach){
        const q1=tach[0], q2=tach[1], T=dtNhanSo(A,qChia(Q1,p[4]));
        const h=function(i){ return qsTuQ(i<T.length?T[i]:Q0); };
        const ng=giaiHeQS([
          [QS1,QS0,QS1,QS0,h(3)],
          [q2[1],QS1,q1[1],QS1,h(2)],
          [q2[0],q2[1],q1[0],q1[1],h(1)],
          [QS0,q2[0],QS0,q1[0],h(0)]
        ]);
        tpBac2(QS1,q1[1],q1[0],ng[0],ng[1],ds);
        tpBac2(QS1,q2[1],q2[0],ng[2],ng[3],ds);
        return;
      }
    }
    throw KHONG_DUOC;
  }
  // Nguyên hàm của N/D (đã tối giản): {daThuc, ht:[{tu,p,mu}], soHang:[...]}; ngoài khả năng → ném KHONG_DUOC
  function nguyenHamNoi(N,D){
    const pf=phanThucDonGianNoi(N,D);
    const kq={daThuc:dtNguyenHam(pf.daThuc),ht:[],soHang:[]};
    // gom theo nhân tử
    const nhom=[];
    pf.soHang.forEach(function(sh){
      let g=null;
      for(let i=0;i<nhom.length;i++) if(nhom[i].p===sh.p) g=nhom[i];
      if(!g){ g={p:sh.p,a:{},max:0}; nhom.push(g); }
      g.a[sh.mu]=sh.tu; if(sh.mu>g.max) g.max=sh.mu;
    });
    nhom.forEach(function(g){
      const p=g.p, dp=dtDaoHam(p);
      let mang=[], bz=null;
      if(g.max>1) bz=dtBezout(p,dp);
      // Hermite: ∫ a/p^k = -tau/((k-1) p^(k-1)) + ∫ (sigma + tau'/(k-1))/p^(k-1), với sigma*p + tau*p' = a
      for(let k=g.max;k>=2;k--){
        kiemHan();
        const a=dtCong(g.a[k]||[],mang);
        if(!a.length){ mang=[]; continue; }
        const tau=dtChia(dtNhan(bz.t,a),p)[1];
        const sigma=dtChiaDung(dtTru(a,dtNhan(tau,dp)),p);
        const he=Q(1n,BigInt(k-1));
        if(tau.length) kq.ht.push({tu:dtNhanSo(tau,qAm(he)),p:p,mu:k-1});
        mang=dtCong(sigma,dtNhanSo(dtDaoHam(tau),he));
      }
      const A=dtCong(g.a[1]||[],mang);
      if(A.length) tpNhanTu(p,A,kq.soHang);
    });
    return kq;
  }
  // hệ số c/sqrt(E): cố đưa về một số trong Q(sqrt d); không được thì chỉ có chuỗi
  function heSoTrenCan(c,E){
    if(qsHuuTi(E)){
      const k=canQ(E.a);
      try{ return {so:qsNhan(c,k.d===1n?qsTuQ(qChia(Q1,k.k)):qs(Q0,qChia(Q1,qNhan(k.k,Q(k.d))),k.d))}; }
      catch(loi){ if(loi!==KHONG_DUOC) throw loi; }
    }
    const am=qsDau(c)<0;
    return {so:null,chuoi:(am?'-':'')+boc(inQS(qsTd(c)))+'/'+bocChat(inCanQS(E))};
  }
  function nhanHeSo(hs,thuaSo){ // hs từ heSoTrenCan, nhân thêm các thừa số chuỗi
    if(hs.so) return tichQS(hs.so,thuaSo);
    return [hs.chuoi].concat(thuaSo).join('*');
  }
  function doiSoAtan(lin,E,bien){ // chuỗi của lin/sqrt(E)
    if(qsHuuTi(E)&&qsHuuTi(lin[0])&&qsHuuTi(lin[1])){
      const k=canQ(E.a), t=dtTachNguyen(dtNhanSo([lin[0].a,lin[1].a],qChia(Q1,k.k)));
      const zs=inDT(dtTuZ(t.z),bien), p=tdB(t.c.n);
      const tren=(p===1n?'':p+'*')+(coCongTru(zs)?'('+zs+')':zs);
      const duoi=[]; if(t.c.d!==1n) duoi.push(t.c.d.toString()); if(k.d!==1n) duoi.push('sqrt('+k.d+')');
      const am=t.c.n<0n;
      const than=duoi.length?tren+'/'+(duoi.length>1?'('+duoi.join('*')+')':duoi[0]):((p===1n&&!am)?zs:tren);
      return (am?'-':'')+than;
    }
    if(qsHuuTi(E)){
      // sqrt(E) = k*sqrt(d): nếu lin nằm trong Q(sqrt d) thì chia hẳn, ví dụ (2x + sqrt(2))/sqrt(2) = sqrt(2)*x + 1
      const k=canQ(E.a);
      try{
        const ng=k.d===1n?qsTuQ(qChia(Q1,k.k)):qs(Q0,qChia(Q1,qNhan(k.k,Q(k.d))),k.d);
        return inDTQS([qsNhan(lin[0],ng),qsNhan(lin[1],ng)],bien);
      }catch(loi){ if(loi!==KHONG_DUOC) throw loi; }
    }
    return boc(inDTQS(lin,bien))+'/'+bocChat(inCanQS(E));
  }
  function inSoHang(sh,bien){
    if(sh.loai==='ln'){
      const ps=inDTQS(sh.P,bien);
      return tichQS(sh.c,[sh.tuyet?'ln(abs('+ps+'))':'ln('+ps+')']);
    }
    const hs=heSoTrenCan(sh.c,sh.E);
    if(sh.loai==='atan') return nhanHeSo(hs,['atan('+doiSoAtan(sh.lin,sh.E,bien)+')']);
    const L=inDTQS(sh.lin,bien), sE=inCanQS(sh.E);
    return nhanHeSo(hs,['ln(abs(('+tru(L,sE)+')/('+cong(L,sE)+')))']);
  }
  function inNguyenHam(kq,bien){
    let s=inDT(kq.daThuc,bien);
    kq.ht.forEach(function(t){ s=cong(s,inHT(t.tu,t.p,t.mu,bien)); });
    kq.soHang.forEach(function(sh){ s=cong(s,inSoHang(sh,bien)); });
    return s;
  }
  function bnTuQ(q){ const M=layMC(); return M.bignumber(q.n.toString()).div(M.bignumber(q.d.toString())); }
  // tự kiểm nguyên hàm: đạo hàm số (5 điểm, bước 1e-13, số học 80 chữ số) so với N/D tại vài điểm hữu tỉ
  const DIEM_THU=['0.3719','-1.2843','2.6157','-4.4391','7.2931','-0.5177','1.4563','13.0719'];
  function kiemNguyenHam(chuoi,bien,N,D){
    const M=layMC();
    let ma;
    try{ ma=M.parse(chuoi).compile(); }catch(loi){ return false; }
    const F=function(x){ const ph={}; ph[bien]=x; const v=ma.evaluate(ph); if(!M.isBigNumber(v)||!v.isFinite()) throw KHONG_DUOC; return v; };
    const h=M.bignumber('1e-13'), sai=M.bignumber('1e-30');
    let dem=0;
    for(let i=0;i<DIEM_THU.length&&dem<4;i++){
      const xq=docSo(DIEM_THU[i]), mau=dtThe(D,xq);
      if(mau.n===0n) continue;
      const dung=bnTuQ(qChia(dtThe(N,xq),mau)), x=M.bignumber(DIEM_THU[i]);
      let dh;
      try{
        dh=F(x.minus(h.times(2))).minus(F(x.plus(h.times(2)))).plus(F(x.plus(h)).minus(F(x.minus(h))).times(8)).div(h.times(12));
      }catch(loi){ return false; }
      if(dh.minus(dung).abs().gt(sai.times(dung.abs().plus(1)))) return false;
      dem++;
    }
    return dem>=3;
  }

  // =====================================================================
  // 12. Tích phân xác định
  // =====================================================================
  // tan^2(goc) → goc/pi cho các góc đặc biệt
  const BANG_TAN2=[
    [qsTuQ(qN(1)),Q(1n,4n)],[qsTuQ(qN(3)),Q(1n,3n)],[qsTuQ(Q(1n,3n)),Q(1n,6n)],
    [qs(qN(3),qN(-2),2n),Q(1n,8n)],[qs(qN(3),qN(2),2n),Q(3n,8n)],
    [qs(qN(7),qN(-4),3n),Q(1n,12n)],[qs(qN(7),qN(4),3n),Q(5n,12n)],
    [qs(qN(5),qN(-2),5n),Q(1n,5n)],[qs(qN(5),qN(2),5n),Q(2n,5n)],
    [qs(qN(1),Q(-2n,5n),5n),Q(1n,10n)],[qs(qN(1),Q(2n,5n),5n),Q(3n,10n)]
  ];
  // giá trị atan(lin(x)/sqrt(E)) tại x (phân số hoặc ±inf): {pi: Q} (bội của pi) hoặc {chuoi}
  function gocAtan(lin,E,x){
    if(x==='inf'||x==='-inf'){ const d=qsDau(lin[1])*(x==='inf'?1:-1); return {pi:Q(BigInt(d),2n)}; }
    const l=qsDTThe(lin,qsTuQ(x)), dau=qsDau(l);
    if(dau===0) return {pi:Q0};
    try{
      const w2=qsChia(qsNhan(l,l),E);
      for(let i=0;i<BANG_TAN2.length;i++) if(qsBang(w2,BANG_TAN2[i][0])) return {pi:dau<0?qAm(BANG_TAN2[i][1]):BANG_TAN2[i][1]};
    }catch(loi){ if(loi!==KHONG_DUOC) throw loi; }
    const hs=heSoTrenCan(l,E);
    return {chuoi:'atan('+(hs.so?inQS(hs.so):hs.chuoi)+')'};
  }
  // căn bậc hai của V > 0 nếu căn vẫn nằm trong Q(sqrt d) (V vô tỉ); không thì null
  function qsCan(V){
    if(qsHuuTi(V)) return null;
    const N=qTru(qNhan(V.a,V.a),qNhan(qNhan(V.b,V.b),Q(V.d)));
    if(V.a.n<=0n||N.n<0n) return null;
    const s=laChinhPhuongQ(N);
    if(!s) return null;
    const hai=qN(2), x=qChia(qCong(V.a,s),hai), y=qChia(qTru(V.a,s),hai);
    // sqrt(V) = sqrt(x) ± sqrt(y): cần một cái hữu tỉ, cái kia là bội hữu tỉ của sqrt(d)
    const thu=function(u,v){
      const ru=laChinhPhuongQ(u), rv=laChinhPhuongQ(qChia(v,Q(V.d)));
      return (ru&&rv)?qs(ru,V.b.n>0n?rv:qAm(rv),V.d):null;
    };
    const kq=thu(x,y)||(function(){ const t=thu(y,x); return t?(V.b.n>0n?t:qs(qAm(t.a),qAm(t.b),t.d)):null; })();
    return (kq&&qsDau(kq)>0&&qsBang(qsNhan(kq,kq),V))?kq:null;
  }
  // Rút gọn danh sách c*ln(V): gộp các ln cùng hệ số, đưa V về > 1, tách lũy thừa đúng
  function gopLn(ds){
    let ht=[]; const khac=[];
    function chuan(it){ // V hữu tỉ dương
      if(qSo(it.V,Q1)<0){ it.V=qChia(Q1,it.V); it.c=qAm(it.c); }
      if(qBang(it.V,Q1)) return;
      const bit=Math.max(it.V.n.toString(2).length,it.V.d.toString(2).length);
      for(let e=bit;e>=2;e--){
        const a=canBacNNguyen(it.V.n,e), b=canBacNNguyen(it.V.d,e), E=BigInt(e);
        if(a**E===it.V.n&&b**E===it.V.d){ it.V=Q(a,b); it.c=qNhan(it.c,qN(e)); break; }
      }
    }
    ds.forEach(function(it){
      if(qsLa0(it.c)) return;
      if(qsHuuTi(it.c)&&qsHuuTi(it.V)) ht.push({c:it.c.a,V:it.V.a});
      else{
        let c=it.c, V=it.V;
        const ss=qsDau(qsTru(V,QS1));
        if(ss===0) return;
        if(ss<0){ V=qsNghich(V); c=qsAm(c); }
        khac.push({c:c,V:V});
      }
    });
    for(let vong=0;vong<3;vong++){ // lặp vài vòng vì tách lũy thừa có thể tạo hệ số trùng nhau
      const nhom={}, thuTu=[];
      ht.forEach(function(it){
        chuan(it);
        if(qBang(it.V,Q1)) return;
        const khoa=qChuoi(qTd(it.c));
        if(!nhom[khoa]){ nhom[khoa]={c:qTd(it.c),V:Q1}; thuTu.push(khoa); }
        nhom[khoa].V=it.c.n>0n?qNhan(nhom[khoa].V,it.V):qChia(nhom[khoa].V,it.V);
      });
      const moi=thuTu.map(function(k){ return nhom[k]; }).filter(function(it){ return !qBang(it.V,Q1); });
      moi.forEach(chuan);
      ht=moi;
    }
    // các ln có V vô tỉ: gộp khi hệ số bằng nhau hoặc đối nhau, rồi tách bình phương đúng trong Q(sqrt d)
    const gop=[];
    khac.forEach(function(it){
      for(let i=0;i<gop.length;i++){
        try{
          if(qsBang(gop[i].c,it.c)){ gop[i].V=qsNhan(gop[i].V,it.V); return; }
          if(qsBang(gop[i].c,qsAm(it.c))){ gop[i].V=qsChia(gop[i].V,it.V); return; }
        }catch(loi){ if(loi!==KHONG_DUOC) throw loi; }
      }
      gop.push({c:it.c,V:it.V});
    });
    const ra=ht.map(function(it){ return {c:qsTuQ(it.c),V:qsTuQ(it.V)}; });
    gop.forEach(function(it){
      let ss=qsDau(qsTru(it.V,QS1));
      if(ss===0) return;
      if(ss<0){ it.V=qsNghich(it.V); it.c=qsAm(it.c); }
      for(let lan=0;lan<6;lan++){
        const r=qsCan(it.V);
        if(!r) break;
        it.V=r; it.c=qsNhan(it.c,qsTuQ(qN(2)));
      }
      ra.push(it);
    });
    return ra;
  }
  // Tính F(b) - F(a) ở dạng đúng từ cấu trúc nguyên hàm; a < b, mỗi cận là phân số hoặc ±inf
  function xacDinhNoi(kq,a,b){
    const voCucA=a==='-inf', voCucB=b==='inf';
    let huuTi=Q0;
    if(kq.daThuc.length){
      if(voCucA||voCucB) throw KHONG_DUOC;
      huuTi=qTru(dtThe(kq.daThuc,b),dtThe(kq.daThuc,a));
    }
    kq.ht.forEach(function(t){
      const gt=function(x,voCuc){
        if(voCuc){ if(t.tu.length-1>=t.mu*(t.p.length-1)) throw KHONG_DUOC; return Q0; }
        return qChia(dtThe(t.tu,x),qMu(dtThe(t.p,x),t.mu));
      };
      huuTi=qCong(huuTi,qTru(gt(b,voCucB),gt(a,voCucA)));
    });
    const lnDS=[], piTong={}, piChuoi={}, conLai=[];
    const phanKy=[{},{}]; // tổng c*bậc tại mỗi cận vô cực phải triệt tiêu
    function congTong(tong,v){
      tong['1']=qCong(tong['1']||Q0,v.a);
      if(v.b.n!==0n){ const k=v.d.toString(); tong[k]=qCong(tong[k]||Q0,v.b); }
    }
    kq.soHang.forEach(function(sh){
      if(sh.loai==='ln'){
        const bac=sh.P.length-1, dau=sh.P[bac];
        const va=voCucA?dau:qsDTThe(sh.P,qsTuQ(a)), vb=voCucB?dau:qsDTThe(sh.P,qsTuQ(b));
        if(voCucA) congTong(phanKy[0],qsNhan(sh.c,qsTuQ(qN(bac))));
        if(voCucB) congTong(phanKy[1],qsNhan(sh.c,qsTuQ(qN(bac))));
        if(qsLa0(va)||qsLa0(vb)) throw KHONG_DUOC;
        lnDS.push({c:sh.c,V:qsTd(qsChia(vb,va))});
        return;
      }
      const hs=heSoTrenCan(sh.c,sh.E);
      if(sh.loai==='atan'){
        [[gocAtan(sh.lin,sh.E,b),1],[gocAtan(sh.lin,sh.E,a),-1]].forEach(function(cap){
          const g=cap[0], dau=cap[1];
          if(g.pi){
            if(g.pi.n===0n) return;
            const he=dau>0?g.pi:qAm(g.pi);
            if(hs.so) congTong(piTong,qsNhan(hs.so,qsTuQ(he)));
            else piChuoi[hs.chuoi]=qCong(piChuoi[hs.chuoi]||Q0,he); // gom các bội của pi có cùng hệ số (dạng chuỗi)
          }else{
            const s=nhanHeSo(hs,[g.chuoi]);
            conLai.push(dau>0?s:doiDauChuoi(s));
          }
        });
        return;
      }
      // ln2: c/sqrt(E) * ln|(l - sqrt(E))/(l + sqrt(E))|
      if(!hs.so||!qsHuuTi(sh.E)) throw KHONG_DUOC;
      const k=canQ(sh.E.a), sE=qs(Q0,k.k,k.d);
      const ti=function(x,voCuc){
        if(voCuc) return QS1;
        const l=qsDTThe(sh.lin,qsTuQ(x)), tu=qsTru(l,sE), mau=qsCong(l,sE);
        if(qsLa0(tu)||qsLa0(mau)) throw KHONG_DUOC;
        return qsChia(tu,mau);
      };
      lnDS.push({c:hs.so,V:qsTd(qsChia(ti(b,voCucB),ti(a,voCucA)))});
    });
    for(let i=0;i<2;i++) for(const k in phanKy[i]) if(phanKy[i][k].n!==0n) throw KHONG_DUOC;
    // ráp kết quả: hữu tỉ, ln, pi, phần atan còn lại
    let s=qChuoi(huuTi);
    gopLn(lnDS).forEach(function(it){ s=cong(s,tichQS(it.c,['ln('+inQS(it.V)+')'])); });
    Object.keys(piTong).sort(function(x,y){ return x.length-y.length||(x<y?-1:1); }).forEach(function(k){
      if(piTong[k].n===0n) return;
      s=cong(s,tich(piTong[k],k==='1'?['pi']:['sqrt('+k+')','pi']));
    });
    Object.keys(piChuoi).forEach(function(k){
      const he=piChuoi[k]; if(he.n===0n) return;
      const am=(k[0]==='-')!==(he.n<0n), than=(k[0]==='-'?k.slice(1):k)+'*'+tich(qTd(he),['pi']);
      s=cong(s,am?'-'+than:than);
    });
    conLai.forEach(function(t){ s=cong(s,t); });
    return s;
  }
  // Cầu phương Simpson thích nghi (số thực kép) để kiểm chứng độc lập; quá ngân sách → NaN
  function cauPhuong(N,D,a,b){
    const n=N.map(function(c){ return Number(c.n)/Number(c.d); }), d=D.map(function(c){ return Number(c.n)/Number(c.d); });
    const f=function(x){ let u=0, v=0; for(let i=n.length-1;i>=0;i--) u=u*x+n[i]; for(let i=d.length-1;i>=0;i--) v=v*x+d[i]; return u/v; };
    let ngan=400000;
    function simpson(g,x0,x1){
      const g0=g(x0), g1=g(x1), gm=g((x0+x1)/2);
      function de(l,r,fl,fm,fr,tong,sau){
        if(--ngan<0) return NaN;
        const m=(l+r)/2, lm=(l+m)/2, rm=(m+r)/2, flm=g(lm), frm=g(rm);
        const tr=(m-l)/6*(fl+4*flm+fm), ph=(r-m)/6*(fm+4*frm+fr);
        if(sau<=0||Math.abs(tr+ph-tong)<=1e-13*(1+Math.abs(tr+ph))) return tr+ph+(tr+ph-tong)/15;
        return de(l,m,fl,flm,fm,tr,sau-1)+de(m,r,fm,frm,fr,ph,sau-1);
      }
      return de(x0,x1,g0,gm,g1,(x1-x0)/6*(g0+4*gm+g1),45);
    }
    const huuHan=function(x0,x1){
      // chia sẵn thành 16 đoạn để không sót đỉnh hẹp
      let t=0; for(let i=0;i<16;i++) t+=simpson(f,x0+(x1-x0)*i/16,x0+(x1-x0)*(i+1)/16); return t;
    };
    const tia=function(goc,huong){ // ∫ từ goc ra vô cực theo hướng ±1: x = goc + huong*t/(1-t)
      const g=function(t){ if(t>=1) return 0; const x=goc+huong*t/(1-t), v=f(x)/((1-t)*(1-t)); return isFinite(v)?v:0; };
      let t=0; for(let i=0;i<16;i++) t+=simpson(g,i/16,(i+1)/16); return t;
    };
    if(a==='-inf'&&b==='inf') return tia(0,-1)+tia(0,1);
    if(a==='-inf'){ const y=Number(b.n)/Number(b.d); return tia(y,-1); }
    if(b==='inf'){ const y=Number(a.n)/Number(a.d); return tia(y,1); }
    return huuHan(Number(a.n)/Number(a.d),Number(b.n)/Number(b.d));
  }
  function docCan(v){
    if(v===Infinity) return 'inf'; if(v===-Infinity) return '-inf';
    if(typeof v==='string'){
      const s=v.replace(/\s+/g,'').toLowerCase();
      if(s==='inf'||s==='+inf'||s==='infinity'||s==='+infinity'||s==='oo'||s==='+oo') return 'inf';
      if(s==='-inf'||s==='-infinity'||s==='-oo') return '-inf';
    }
    const q=docSo(v);
    if(!q) throw new Error('Cận tích phân không hợp lệ');
    return q;
  }
  function soCan(a,b){ // so sánh hai cận
    if(a===b) return 0;
    if(a==='-inf'||b==='inf') return -1;
    if(a==='inf'||b==='-inf') return 1;
    return qSo(a,b);
  }

  // =====================================================================
  // 13. API
  // =====================================================================
  function docDaThuc(chuoi,tenBien,hanMs){
    return coHan(hanMs,function(){
      const pt=docBieuThuc(chuoi,tenBien||'x');
      if(!pt||pt.d.length!==1) return null;
      return heSoRa(dtNhanSo(pt.n,qChia(Q1,pt.d[0])));
    });
  }
  // {tu, mau}: đã tối giản, hệ số nguyên, hệ số đầu của mẫu dương
  function tuMauNguyen(pt){
    const t=dtTachNguyen(pt.n);
    if(!pt.n.length) return {tu:[],mau:[Q1]};
    return {tu:dtNhanSo(dtTuZ(t.z),Q(t.c.n)),mau:dtNhanSo(pt.d,Q(t.c.d))};
  }
  function docPhanThuc(chuoi,tenBien,hanMs){
    return coHan(hanMs,function(){
      const pt=docBieuThuc(chuoi,tenBien||'x');
      if(!pt) return null;
      const tm=tuMauNguyen(pt);
      return {tu:heSoRa(tm.tu),mau:heSoRa(tm.mau)};
    });
  }
  function congDaThuc(a,b){ return heSoRa(dtCong(docHS(a),docHS(b))); }
  function truDaThuc(a,b){ return heSoRa(dtTru(docHS(a),docHS(b))); }
  function nhanDaThuc(a,b){ return heSoRa(dtNhan(docHS(a),docHS(b))); }
  function chiaDaThuc(a,b){
    const B=docHS(b); if(!B.length) throw new Error('Chia cho đa thức 0');
    const qr=dtChia(docHS(a),B);
    return {thuong:heSoRa(qr[0]),du:heSoRa(qr[1])};
  }
  function noiDungQ(p){ return p.length?qTd(dtTachNguyen(p).c):Q0; }
  function uclnNoi(A,B){
    if(!A.length&&!B.length) return [];
    const ca=noiDungQ(A), cb=noiDungQ(B);
    // ƯCLN của hai nội dung hữu tỉ
    const g=Q(uB(ca.n*cb.d,cb.n*ca.d),ca.d*cb.d);
    return dtNhanSo(dtUcln(A,B),g);
  }
  function ucln(a,b,hanMs){ return coHan(hanMs,function(){ return heSoRa(uclnNoi(docHS(a),docHS(b))); }); }
  function bcnn(a,b,hanMs){
    return coHan(hanMs,function(){
      const A=docHS(a), B=docHS(b);
      if(!A.length||!B.length) return ['0'];
      let r=dtChiaDung(dtNhan(A,B),uclnNoi(A,B));
      if(r[r.length-1].n<0n) r=dtNhanSo(r,qN(-1));
      return heSoRa(r);
    });
  }
  function daoHam(a){ return heSoRa(dtDaoHam(docHS(a))); }
  function theGiaTri(a,x){ const q=docSo(x); if(!q) throw new Error('Giá trị thế không hợp lệ'); return qChuoi(dtThe(docHS(a),q)); }
  function ketThuc(a,b,hanMs){ return coHan(hanMs,function(){ return qChuoi(dtKetThuc(docHS(a),docHS(b))); }); }
  function bietThuc(a,hanMs){ return coHan(hanMs,function(){ return qChuoi(dtBietThuc(docHS(a))); }); }
  // p = hang * ∏ nhanTu^boi, các nhanTu không chính phương, đôi một nguyên tố cùng nhau
  function tachKhongChinhPhuong(a,hanMs){
    return coHan(hanMs,function(){
      const p=docHS(a); if(!p.length) throw new Error('Không phân tích đa thức 0');
      const t=dtTachNguyen(p);
      return {hang:qChuoi(t.c),nhanTu:zYun(t.z).map(function(c){ return {heSo:heSoRa(dtTuZ(c[0])),boi:c[1]}; })};
    });
  }
  // Phân tích đầy đủ trên Q: {hang, nhanTu:[{heSo, boi}]}, nhân tử nguyên thủy hệ số nguyên, hệ số đầu dương
  function phanTichQ(a,hanMs){
    return coHan(hanMs===undefined?5000:hanMs,function(){
      const pt=phanTichNoi(docHS(a));
      return {hang:qChuoi(pt.hang),nhanTu:pt.nt.map(function(f){ return {heSo:heSoRa(dtTuZ(f.z)),boi:f.boi}; })};
    });
  }
  function phanTichChuoi(chuoi,tenBien,hanMs){
    return coHan(hanMs,function(){
      const bien=tenBien||'x', pt=docBieuThuc(chuoi,bien);
      if(!pt||!pt.n.length) return null;
      const tu=inPhanTich(pt.n,bien);
      if(pt.d.length===1) return gonChuoi(tu);
      return gonChuoi(boc(tu)+'/'+bocChat(inPhanTich(pt.d,bien)));
    });
  }
  function nghiemDung(a,hanMs){
    return coHan(hanMs,function(){
      const p=docHS(a);
      if(p.length<2) throw new Error('Cần đa thức bậc ≥ 1');
      return nghiemDungNoi(p);
    });
  }
  function phanThucDonGian(tu,mau,tenBien,hanMs){
    return coHan(hanMs,function(){
      const bien=tenBien||'x'; kiemTenBien(bien);
      const D=docHS(mau); if(!D.length) throw new Error('Mẫu bằng 0');
      const pt=ptChuan(docHS(tu),D);
      const kq=phanThucDonGianNoi(pt.n,pt.d);
      let s=inDT(kq.daThuc,bien);
      kq.soHang.forEach(function(t){ s=cong(s,inHT(t.tu,t.p,t.mu,bien)); });
      return {daThuc:heSoRa(kq.daThuc),soHang:kq.soHang.map(function(t){ return {tu:heSoRa(t.tu),mau:heSoRa(t.p),mu:t.mu}; }),chuoi:gonChuoi(s)};
    });
  }
  function nguyenHam(chuoi,tenBien,hanMs){
    return coHan(hanMs,function(){
      const bien=tenBien||'x', pt=docBieuThuc(chuoi,bien);
      if(!pt) return null;
      const s=inNguyenHam(nguyenHamNoi(pt.n,pt.d),bien);
      if(!kiemNguyenHam(s,bien,pt.n,pt.d)) return null;
      return gonChuoi(s);
    });
  }
  function tichPhanXacDinh(chuoi,tenBien,a,b,hanMs){
    return coHan(hanMs,function(){
      const bien=tenBien||'x', pt=docBieuThuc(chuoi,bien);
      let ca=docCan(a), cb=docCan(b);
      if(!pt) return null;
      const ss=soCan(ca,cb);
      if(ss===0){ if(typeof ca==='string') return null; if(dtThe(pt.d,ca).n===0n) return null; return '0'; }
      if(ca==='inf'||cb==='-inf'||ss>0){ const t=ca; ca=cb; cb=t; }
      const dao=ss>0;
      // không được có cực trong [a,b] (đếm nghiệm thực của mẫu bằng dãy Sturm)
      if(typeof ca!=='string'&&dtThe(pt.d,ca).n===0n) return null;
      if(typeof cb!=='string'&&dtThe(pt.d,cb).n===0n) return null;
      if(pt.d.length>1&&demNghiemThuc(pt.d,ca,cb)>0) return null;
      if(!pt.n.length) return '0';
      // hội tụ tại vô cực: bậc tử ≤ bậc mẫu - 2
      if((typeof ca==='string'||typeof cb==='string')&&pt.n.length>pt.d.length-2) return null;
      const nh=nguyenHamNoi(pt.n,pt.d);
      const F=inNguyenHam(nh,bien);
      if(!kiemNguyenHam(F,bien,pt.n,pt.d)) return null;
      let s=xacDinhNoi(nh,ca,cb);
      // tự kiểm 1: so với cầu phương số thực kép
      const giaTri=danhGiaBN(s);
      const gt=Number(giaTri.toString());
      const cp=cauPhuong(pt.n,pt.d,ca,cb);
      const khopCP=isFinite(cp)&&Math.abs(cp-gt)<=1e-7*(1+Math.abs(gt));
      // tự kiểm 2 (cận hữu hạn): F(b) - F(a) ở 80 chữ số
      let khopF=false;
      if(typeof ca!=='string'&&typeof cb!=='string'){
        const M=layMC(), pa={}, pb={}; pa[bien]=bnTuQ(ca); pb[bien]=bnTuQ(cb);
        const hieu=danhGiaBN(F,pb).minus(danhGiaBN(F,pa));
        khopF=hieu.minus(giaTri).abs().lte(M.bignumber('1e-40').times(giaTri.abs().plus(1)));
        if(!khopF) return null;
        if(isFinite(cp)&&!khopCP) return null;
      }else if(!khopCP) return null;
      if(dao) s=doiDauChuoi(s);
      return gonChuoi(s);
    });
  }
  function rutGonPhanThuc(chuoi,tenBien,hanMs){
    return coHan(hanMs,function(){
      const bien=tenBien||'x', pt=docBieuThuc(chuoi,bien);
      if(!pt) return null;
      return gonChuoi(inPhanThuc(pt.n,pt.d,bien));
    });
  }
  function canDaThuc(a,hanMs){
    return coHan(hanMs,function(){ const r=canDaThucNoi(docHS(a)); return r?heSoRa(r):null; });
  }
  // R với R^2 = biểu thức, R dương khi biến đủ lớn; in dạng nhân tử
  function canPhanThuc(chuoi,tenBien,hanMs){
    return coHan(hanMs,function(){
      const bien=tenBien||'x', pt=docBieuThuc(chuoi,bien);
      if(!pt) return null;
      if(!pt.n.length) return '0';
      const tm=tuMauNguyen(pt);
      // tu/mau tối giản, cùng nguyên → mỗi cái phải là bình phương (tới hằng số có tích là bình phương)
      let rn=canDaThucNoi(tm.tu), rd=canDaThucNoi(tm.mau);
      if(!rn||!rd){
        // thử nhân cả tử và mẫu với hằng số của mẫu: c*N và c*D
        const c=tm.mau[tm.mau.length-1], k=canQ(qTd(c)).d;
        rn=canDaThucNoi(dtNhanSo(tm.tu,Q(k))); rd=canDaThucNoi(dtNhanSo(tm.mau,Q(k)));
        if(!rn||!rd) return null;
      }
      const g=ptChuan(rn,rd), tm2=tuMauNguyen(g);
      const tu=inPhanTich(tm2.tu,bien);
      if(tm2.mau.length===1&&qBang(tm2.mau[0],Q1)) return gonChuoi(tu);
      return gonChuoi(boc(tu)+'/'+bocChat(inPhanTich(tm2.mau,bien)));
    });
  }
  return {
    docDaThuc:docDaThuc, docPhanThuc:docPhanThuc,
    congDaThuc:congDaThuc, truDaThuc:truDaThuc, nhanDaThuc:nhanDaThuc, chiaDaThuc:chiaDaThuc,
    ucln:ucln, bcnn:bcnn, daoHam:daoHam, theGiaTri:theGiaTri, ketThuc:ketThuc, bietThuc:bietThuc,
    tachKhongChinhPhuong:tachKhongChinhPhuong, phanTichQ:phanTichQ, phanTichChuoi:phanTichChuoi,
    nghiemDung:nghiemDung, phanThucDonGian:phanThucDonGian,
    nguyenHam:nguyenHam, tichPhanXacDinh:tichPhanXacDinh,
    rutGonPhanThuc:rutGonPhanThuc, canDaThuc:canDaThuc, canPhanThuc:canPhanThuc
  };
}

/* ===== vi-phan.js ===== */
// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
/*
 * vi-phan.js — Mô-đun PHƯƠNG TRÌNH VI PHÂN THƯỜNG, BIẾN ĐỔI LAPLACE, HỆ VI PHÂN TUYẾN TÍNH
 * cho lõi ISACAL 990 (toán đại cương năm 1–2).
 *
 * API: loiViPhan(math, nerdamer) trả về { giaiVP, laplace, laplaceNguoc, heVP }.
 *  - Số học chính xác bằng phân số BigInt và trường bậc hai Q(sqrt(d)).
 *  - nerdamer chỉ dùng làm phương án dự phòng khi tính nguyên hàm; mọi nguyên hàm và mọi
 *    nghiệm đều được TỰ KIỂM bằng số (thế vào phương trình) trước khi trả; sai thì trả null.
 *  - Cú pháp vào/ra kiểu máy tính: ln = logarit tự nhiên, log = logarit cơ số 10.
 */
function loiViPhan(math, nerdamer){
'use strict';

// =====================================================================================
// 1. PHÂN SỐ CHÍNH XÁC (BigInt)
// =====================================================================================
function ucln(a,b){ if(a<0n)a=-a; if(b<0n)b=-b; while(b){ const t=a%b; a=b; b=t; } return a; }
function ps(n,d){
  n=BigInt(n); d=(d===undefined)?1n:BigInt(d);
  if(d===0n) throw new Error('Chia cho 0');
  if(d<0n){ n=-n; d=-d; }
  const g=ucln(n,d);
  return g>1n?{n:n/g,d:d/g}:{n:n,d:d};
}
const P0=ps(0), P1=ps(1), PM1=ps(-1), P2=ps(2), PNUA=ps(1,2);
function pCong(x,y){ return ps(x.n*y.d+y.n*x.d,x.d*y.d); }
function pTru(x,y){ return ps(x.n*y.d-y.n*x.d,x.d*y.d); }
function pNhan(x,y){ return ps(x.n*y.n,x.d*y.d); }
function pChia(x,y){ return ps(x.n*y.d,x.d*y.n); }
function pDoi(x){ return {n:-x.n,d:x.d}; }
function pBang(x,y){ return x.n===y.n&&x.d===y.d; }
function pSo(x){ return Number(x.n)/Number(x.d); }
function pNguyen(x){ return x.d===1n; }
function pTri(x){ return x.n<0n?pDoi(x):x; }
function pSoSanh(x,y){ const t=x.n*y.d-y.n*x.d; return t<0n?-1:(t>0n?1:0); }
function pMuNguyen(x,k){ // k: số nguyên JS (có thể âm)
  if(k<0){ if(x.n===0n) throw new Error('Chia cho 0'); return pMuNguyen(ps(x.d,x.n),-k); }
  return ps(x.n**BigInt(k),x.d**BigInt(k));
}
function inPs(x){ return x.d===1n?String(x.n):x.n+'/'+x.d; }
// Đổi số JS (lấy từ chuỗi thập phân người dùng gõ) thành phân số đúng: 0.05 -> 1/20
function psTuSo(v){
  if(!Number.isFinite(v)) throw new Error('Số không hợp lệ');
  if(Number.isInteger(v)&&Math.abs(v)<=Number.MAX_SAFE_INTEGER) return ps(BigInt(v));
  const m=/^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(String(v));
  if(!m) throw new Error('Số không hợp lệ');
  const tp=m[3]||''; let n=BigInt(m[2]+tp), d=10n**BigInt(tp.length);
  const mu=m[4]?parseInt(m[4],10):0;
  if(mu>0) n*=10n**BigInt(mu); else if(mu<0) d*=10n**BigInt(-mu);
  return ps(m[1]?-n:n,d);
}
function giaiThua(k){ let r=1n; for(let i=2n;i<=BigInt(k);i++) r*=i; return r; }
// Căn nguyên bậc q của BigInt không âm (trả null nếu không chẵn)
function canNguyen(n,q){
  if(n<0n) return null; if(n<2n) return n;
  let x=BigInt(Math.round(Math.pow(Number(n),1/q)));
  for(let dx=-2n;dx<=2n;dx++){ const y=x+dx; if(y>=0n&&y**BigInt(q)===n) return y; }
  return null;
}
// sqrt(f) = r*sqrt(D) với D nguyên dương không chính phương (f > 0). Trả {r,D} hoặc null nếu quá lớn
function canPs(f){
  let N=f.n*f.d, k=1n;
  for(let p=2n,dem=0;p*p<=N;p++){
    if(++dem>200000) { const c=canNguyen(N,2); if(c!==null){ k*=c; N=1n; break; } return null; }
    while(N%(p*p)===0n){ N/=p*p; k*=p; }
  }
  return {r:ps(k,f.d),D:N};
}

// =====================================================================================
// 2. TRƯỜNG SỐ: Q và Q(sqrt(d)); phần tử Q(sqrt d) là {a,b} = a + b*sqrt(d)
// =====================================================================================
const TQ={cong:pCong,tru:pTru,nhan:pNhan,chia:pChia,doi:pDoi,la0:x=>x.n===0n,bang:pBang,k0:P0,k1:P1,tuPs:x=>x};
function truong(d){
  d=BigInt(d); const dP=ps(d);
  const tao=(a,b)=>({a:a,b:b});
  const K={d:d,k0:tao(P0,P0),k1:tao(P1,P0),tao:tao,
    tuPs:f=>tao(f,P0),
    cong:(x,y)=>tao(pCong(x.a,y.a),pCong(x.b,y.b)),
    tru:(x,y)=>tao(pTru(x.a,y.a),pTru(x.b,y.b)),
    doi:x=>tao(pDoi(x.a),pDoi(x.b)),
    nhan:(x,y)=>tao(pCong(pNhan(x.a,y.a),pNhan(dP,pNhan(x.b,y.b))),pCong(pNhan(x.a,y.b),pNhan(x.b,y.a))),
    lienHop:x=>tao(x.a,pDoi(x.b)),
    nghich:x=>{ const m=pTru(pNhan(x.a,x.a),pNhan(dP,pNhan(x.b,x.b))); if(m.n===0n) throw new Error('Chia cho 0'); return tao(pChia(x.a,m),pChia(pDoi(x.b),m)); },
    chia:(x,y)=>K.nhan(x,K.nghich(y)),
    la0:x=>x.a.n===0n&&x.b.n===0n,
    bang:(x,y)=>pBang(x.a,y.a)&&pBang(x.b,y.b)};
  return K;
}
const KI=truong(-1);   // số phức hữu tỉ (Gauss)

// =====================================================================================
// 3. ĐA THỨC TRÊN MỘT TRƯỜNG (mảng hệ số, bậc thấp trước)
// =====================================================================================
function dtRut(K,p){ let n=p.length; while(n>0&&K.la0(p[n-1])) n--; return n===p.length?p:p.slice(0,n); }
function dtCong(K,p,q){ const r=[]; for(let i=0;i<Math.max(p.length,q.length);i++) r.push(K.cong(p[i]||K.k0,q[i]||K.k0)); return dtRut(K,r); }
function dtTru(K,p,q){ const r=[]; for(let i=0;i<Math.max(p.length,q.length);i++) r.push(K.tru(p[i]||K.k0,q[i]||K.k0)); return dtRut(K,r); }
function dtNhan(K,p,q){
  if(!p.length||!q.length) return [];
  const r=new Array(p.length+q.length-1).fill(K.k0);
  for(let i=0;i<p.length;i++) for(let j=0;j<q.length;j++) r[i+j]=K.cong(r[i+j],K.nhan(p[i],q[j]));
  return dtRut(K,r);
}
function dtNhanHs(K,p,c){ return dtRut(K,p.map(x=>K.nhan(x,c))); }
function dtChiaDu(K,p,q){
  q=dtRut(K,q); if(!q.length) throw new Error('Chia cho đa thức 0');
  let r=dtRut(K,p).slice(); const t=new Array(Math.max(0,r.length-q.length+1)).fill(K.k0), dq=q[q.length-1];
  while(r.length>=q.length){
    const c=K.chia(r[r.length-1],dq), s=r.length-q.length; t[s]=c;
    for(let i=0;i<q.length;i++) r[s+i]=K.tru(r[s+i],K.nhan(c,q[i]));
    r.pop(); r=dtRut(K,r);
  }
  return [dtRut(K,t),r];
}
function dtChuan(K,p){ p=dtRut(K,p); return p.length?dtNhanHs(K,p,K.chia(K.k1,p[p.length-1])):p; }
function dtUcln(K,p,q){ p=dtRut(K,p); q=dtRut(K,q); while(q.length){ const r=dtChiaDu(K,p,q)[1]; p=q; q=r; } return dtChuan(K,p); }
function dtDaoHam(K,p){ const r=[]; for(let i=1;i<p.length;i++) r.push(K.nhan(p[i],K.tuPs(ps(i)))); return dtRut(K,r); }
function dtGiaTri(K,p,x){ let r=K.k0; for(let i=p.length-1;i>=0;i--) r=K.cong(K.nhan(r,x),p[i]); return r; }
// p(x+c): dịch Taylor bằng Horner lặp
function dtDich(K,p,c){
  const r=p.slice();
  for(let i=0;i<r.length;i++) for(let j=r.length-2;j>=i;j--) r[j]=K.cong(r[j],K.nhan(c,r[j+1]));
  return dtRut(K,r);
}
function dtMu(K,p,n){ let r=[K.k1]; for(let i=0;i<n;i++) r=dtNhan(K,r,p); return r; }
// Nghịch đảo a mod m (Euclid mở rộng); giả thiết gcd = hằng
function dtNghichMod(K,a,m){
  let r0=m, r1=dtChiaDu(K,a,m)[1], t0=[], t1=[K.k1];
  while(r1.length){ const [q,r]=dtChiaDu(K,r0,r1); const t=dtTru(K,t0,dtNhan(K,q,t1)); r0=r1; r1=r; t0=t1; t1=t; }
  if(r0.length!==1) throw new Error('Không nguyên tố cùng nhau');
  return dtChiaDu(K,dtNhanHs(K,t0,K.chia(K.k1,r0[0])),m)[1];
}

// ---------- Nghiệm số (Durand–Kerner) của đa thức thực, dùng để DÒ nhân tử; mọi nhân tử đều kiểm lại chính xác ----------
function nghiemSo(heSo){ // heSo: mảng Number bậc thấp trước, hệ số đầu = 1
  const n=heSo.length-1; let R=0; for(let i=0;i<n;i++) R=Math.max(R,Math.abs(heSo[i])); R=1+R;
  const z=[]; for(let k=0;k<n;k++){ const g=2*Math.PI*k/n+0.4; z.push([R*0.7*Math.cos(g),R*0.7*Math.sin(g)]); }
  for(let lan=0;lan<600;lan++){
    let doi=0;
    for(let k=0;k<n;k++){
      let pr=1,pi=0; for(let i=n-1;i>=0;i--){ const a=pr*z[k][0]-pi*z[k][1]+heSo[i], b=pr*z[k][1]+pi*z[k][0]; pr=a; pi=b; }
      let dr=1,di=0; for(let j=0;j<n;j++) if(j!==k){ const a=z[k][0]-z[j][0], b=z[k][1]-z[j][1]; const x=dr*a-di*b, y=dr*b+di*a; dr=x; di=y; }
      const m=dr*dr+di*di; if(m===0) continue;
      const qr=(pr*dr+pi*di)/m, qi=(pi*dr-pr*di)/m;
      z[k][0]-=qr; z[k][1]-=qi; doi=Math.max(doi,Math.abs(qr)+Math.abs(qi));
    }
    if(doi<1e-15*R) break;
  }
  return z;
}
// Xấp xỉ hữu tỉ bằng liên phân số
function xapXiHuuTi(x,mauMax){
  if(!Number.isFinite(x)) return null; mauMax=mauMax||1e7;
  const am=x<0; let v=Math.abs(x), h0=0n,h1=1n,k0=1n,k1=0n, y=v;
  for(let i=0;i<40;i++){
    const a=Math.floor(y); if(a>1e15) break; const A=BigInt(a);
    const h2=A*h1+h0, k2=A*k1+k0; if(Number(k2)>mauMax) break;
    h0=h1; h1=h2; k0=k1; k1=k2;
    if(Math.abs(Number(h1)/Number(k1)-v)<=1e-10*Math.max(1,v)) return ps(am?-h1:h1,k1);
    const du=y-a; if(du<1e-13) break; y=1/du;
  }
  return null;
}
// Tách đa thức không lặp nghiệm z (chuẩn hoá hệ số đầu 1) thành nhân tử bậc 1, bậc 2 hữu tỉ
function tachKhongLap(z,k,kq){
  let lap=true;
  while(lap&&z.length>2){
    lap=false;
    const rs=nghiemSo(z.map(pSo)), ungVien=[];
    for(const r of rs) if(Math.abs(r[1])<1e-7*(1+Math.abs(r[0]))){ const f=xapXiHuuTi(r[0]); if(f) ungVien.push([pDoi(f),P1]); }
    for(let i=0;i<rs.length;i++) for(let j=i+1;j<rs.length;j++){
      const tr=rs[i][0]+rs[j][0], ti=rs[i][1]+rs[j][1];
      const nr=rs[i][0]*rs[j][0]-rs[i][1]*rs[j][1], ni=rs[i][0]*rs[j][1]+rs[i][1]*rs[j][0];
      if(Math.abs(ti)>1e-7*(1+Math.abs(tr))||Math.abs(ni)>1e-7*(1+Math.abs(nr))) continue;
      const p=xapXiHuuTi(-tr), q=xapXiHuuTi(nr); if(p&&q) ungVien.push([q,p,P1]);
    }
    for(const u of ungVien){
      if(z.length<=u.length) continue;
      const [t,d]=dtChiaDu(TQ,z,u);
      if(!d.length){ themNhanTu(u,k,kq); z=t; lap=true; }
    }
  }
  if(z.length===2||z.length===3) themNhanTu(z,k,kq);
  else if(z.length>3) kq.du.push({p:z,k:k});
}
function themNhanTu(u,k,kq){
  if(u.length===3){ // bậc 2: nếu biệt thức chính phương thì tách tiếp
    const del=pTru(pNhan(u[1],u[1]),pNhan(ps(4),u[0]));
    if(del.n>=0n){ const cn=canNguyen(del.n,2), cd=canNguyen(del.d,2);
      if(cn!==null&&cd!==null){ const c=ps(cn,cd);
        const r1=pChia(pCong(pDoi(u[1]),c),P2), r2=pChia(pTru(pDoi(u[1]),c),P2);
        if(pBang(r1,r2)) kq.nt.push({p:[pDoi(r1),P1],k:2*k}); else { kq.nt.push({p:[pDoi(r1),P1],k:k}); kq.nt.push({p:[pDoi(r2),P1],k:k}); }
        return; } }
  }
  kq.nt.push({p:u,k:k});
}
// Phân tích đa thức hữu tỉ thành nhân tử bậc 1 và bậc 2 bất khả quy trên Q.
// Trả {hs: hệ số đầu, nt:[{p (chuẩn hoá), k}], du:[phần không tách được]}
function phanTich(p){
  p=dtRut(TQ,p); const kq={hs:p[p.length-1],nt:[],du:[]};
  if(p.length<2) return kq;
  const q=dtChuan(TQ,p);
  let c=dtUcln(TQ,q,dtDaoHam(TQ,q)), w=dtChiaDu(TQ,q,c)[0], i=1;
  while(w.length>1){
    const y=dtUcln(TQ,w,c), z=dtChiaDu(TQ,w,y)[0];
    if(z.length>1) tachKhongLap(z,i,kq);
    w=y; c=dtChiaDu(TQ,c,y)[0]; i++;
  }
  return kq;
}
// Mô tả nghiệm của danh sách nhân tử: họ nghiệm thực hữu tỉ / cặp phức / cặp thực vô tỉ
function hoNghiem(nt){
  const ds=[];
  for(const u of nt){
    if(u.p.length===2){ ds.push({loai:'thuc',r:pDoi(u.p[0]),k:u.k,p:u.p}); continue; }
    const a=pChia(pDoi(u.p[1]),P2), del=pTru(pNhan(a,a),u.p[0]);   // nghiệm a ± sqrt(del)
    const c=canPs(pTri(del)); if(!c) return null;
    ds.push({loai:del.n<0n?'phuc':'vo_ti',a:a,r:c.r,D:c.D,k:u.k,p:u.p});
  }
  // sắp: thực hữu tỉ tăng dần, rồi cặp vô tỉ, rồi cặp phức
  const hang=h=>h.loai==='thuc'?0:(h.loai==='vo_ti'?1:2);
  ds.sort((x,y)=>hang(x)-hang(y)||(x.loai==='thuc'?pSoSanh(x.r,y.r):pSoSanh(x.a,y.a)));
  return ds;
}

// =====================================================================================
// 4. BIỂU THỨC KÝ HIỆU DẠNG CHUẨN "S" (tổng các đơn thức; đơn thức = hệ số hữu tỉ × tích nhân tử^mũ)
//    Nhân tử (atom): v=biến, n=số dưới căn, f=hàm, e=e^(u), s=tổng trong ngoặc, p=luỹ thừa tổng quát
//    Trong nội bộ: log = logarit tự nhiên, log10 = cơ số 10 (giống nerdamer); khi in ra đổi thành ln/log.
// =====================================================================================
function inPsD(x){ return inPs(x); }
function taoV(n){ return {t:'v',n:n,k:n}; }
function taoN(v){ return {t:'n',v:v,k:'#'+inPs(v)}; }
function taoF(n,a){ return {t:'f',n:n,a:a,k:n+'('+a.map(sKhoa).join(',')+')'}; }
function taoE(u){ return {t:'e',u:u,k:'e^('+sKhoa(u)+')'}; }
function taoS(e){ return {t:'s',e:e,k:'('+sKhoa(e)+')'}; }
function taoP(b,m){ return {t:'p',b:b,m:m,k:'('+sKhoa(b)+')^('+sKhoa(m)+')'}; }
function hKhoa(h){ if(h.k===undefined) h.k=h.f.map(x=>x[0].k+'^'+inPsD(x[1])).sort().join('*'); return h.k; }
function sKhoa(E){ return E.map(h=>inPsD(h.c)+'*'+hKhoa(h)).sort().join('+'); }
// Tạo đơn thức chuẩn: gộp nhân tử trùng, gộp các e^(u), đưa luỹ thừa nguyên của số ra hệ số
function taoH(c,f){
  if(c.n===0n) return null;
  const gop=new Map(); let U=null;
  for(const [a,m] of f){
    if(m.n===0n) continue;
    if(a.t==='e'){ const u=sNhanSo(a.u,m); U=U?sCong(U,u):u; continue; }
    const cu=gop.get(a.k);
    if(cu) cu[1]=pCong(cu[1],m); else gop.set(a.k,[a,m]);
  }
  const ds=[];
  for(const x of gop.values()){
    if(x[1].n===0n) continue;
    if(x[0].t==='n'){ // số^(q+r): phần nguyên q đưa vào hệ số
      let q=x[1].n/x[1].d; if(x[1].n<0n&&x[1].n%x[1].d!==0n) q-=1n;
      const r=pTru(x[1],ps(q));
      if(q!==0n) c=pNhan(c,pMuNguyen(x[0].v,Number(q)));
      if(r.n!==0n) ds.push([x[0],r]);
      continue;
    }
    ds.push(x);
  }
  if(U&&U.length) ds.push([taoE(U),P1]);
  return {c:c,f:ds};
}
const S0=[], S1=[{c:P1,f:[]}];
function sSo(c){ return c.n===0n?[]:[{c:c,f:[]}]; }
function sBien(n){ return [{c:P1,f:[[taoV(n),P1]]}]; }
function sLaSo(E){ if(!E.length) return P0; return (E.length===1&&!E[0].f.length)?E[0].c:null; }
function sNhanSo(E,c){ if(c.n===0n) return []; return E.map(h=>({c:pNhan(h.c,c),f:h.f})); }
function sDoi(E){ return sNhanSo(E,PM1); }
function sCong(A,B){
  const gop=new Map(), thuTu=[];
  for(const h of A.concat(B)){ const k=hKhoa(h), cu=gop.get(k); if(cu) cu.c=pCong(cu.c,h.c); else { const m={c:h.c,f:h.f,k:k}; gop.set(k,m); thuTu.push(m); } }
  return thuTu.filter(h=>h.c.n!==0n);
}
function sTru(A,B){ return sCong(A,sDoi(B)); }
// Bọc một tổng thành một nhân tử: rút "nội dung" hữu tỉ và dấu để khoá chuẩn ((2x+2) -> 2*(x+1))
function hBoc(E){
  if(E.length===1) return E[0];
  let g=0n, l=1n; for(const h of E){ g=ucln(g,h.c.n); l=l*h.c.d/ucln(l,h.c.d); }
  let c=ps(g,l); if(hDau(E).c.n<0n) c=pDoi(c);
  // mẫu chung: nhân tử có mũ âm ở MỌI số hạng được rút ra ngoài ((C1/x - ln(x)/x) -> (C1 - ln(x))/x)
  const chung=[];
  for(const [a,m] of E[0].f){
    if(a.t==='e'||m.n>=0n) continue;
    let mu=m, du=true;
    for(const h of E){ const z=h.f.find(q=>q[0].k===a.k); if(!z||z[1].n>=0n){ du=false; break; } if(pSoSanh(z[1],mu)>0) mu=z[1]; }
    if(du) chung.push([a,mu]);
  }
  let T=pBang(c,P1)?E:sNhanSo(E,pChia(P1,c));
  if(chung.length){
    const nghich=chung.map(z=>[z[0],pDoi(z[1])]);
    T=sCong(T.map(h=>taoH(h.c,h.f.concat(nghich))),[]);
    if(T.length===1) return taoH(pNhan(c,T[0].c),T[0].f.concat(chung));
  }
  return {c:c,f:[[taoS(T),P1]].concat(chung)};
}
// Đơn thức -> S (mở ngoặc nếu đơn thức chỉ là một tổng)
function hRaS(h){
  if(!h) return [];
  if(h.f.length===1&&h.f[0][0].t==='s'&&pBang(h.f[0][1],P1)) return sNhanSo(h.f[0][0].e,h.c);
  return [h];
}
function sNhan(A,B){
  if(!A.length||!B.length) return [];
  const a=sLaSo(A); if(a) return sNhanSo(B,a);
  const b=sLaSo(B); if(b) return sNhanSo(A,b);
  const x=hBoc(A), y=hBoc(B);
  return hRaS(taoH(pNhan(x.c,y.c),x.f.concat(y.f)));
}
// Luỹ thừa số hữu tỉ dương với mũ phân số
function soMu(c,m){
  if(c.n===0n){ if(m.n<0n) throw new Error('Chia cho 0'); return []; }
  if(m.d===1n) return sSo(pMuNguyen(c,Number(m.n)));
  if(c.n<0n) throw new Error('Căn của số âm');
  const q=Number(m.d), rn=canNguyen(c.n,q), rd=canNguyen(c.d,q);
  if(rn!==null&&rd!==null) return sSo(pMuNguyen(ps(rn,rd),Number(m.n)));
  if(q===2){ const k=canPs(c); if(k){ const h=taoH(pMuNguyen(k.r,Number(m.n)),[[taoN(ps(k.D)),m]]); return h?[h]:[]; } }
  return [{c:P1,f:[[taoN(c),m]]}];
}
function sMu(A,m){
  if(m.n===0n) return S1;
  if(m.n===1n&&m.d===1n) return A;
  if(!A.length){ if(m.n<0n) throw new Error('Chia cho 0'); return []; }
  if(A.length>1){
    const b=hBoc(A);
    if(m.d===1n) return hRaS(taoH(pMuNguyen(b.c,Number(m.n)),b.f.map(x=>[x[0],pNhan(x[1],m)])));
    if(b.c.n>0n&&b.f.length===1) return sNhan(soMu(b.c,m),[{c:P1,f:[[b.f[0][0],m]]}]);
    return [{c:P1,f:[[taoS(A),m]]}];
  }
  const h=A[0];
  if(!h.f.length) return soMu(h.c,m);
  if(m.d===1n) return hRaS(taoH(pMuNguyen(h.c,Number(m.n)),h.f.map(x=>[x[0],pNhan(x[1],m)])));
  // mũ phân số: chỉ tách khi an toàn
  if(h.c.n<0n) return [{c:P1,f:[[taoS(A),m]]}];
  let than;
  if(h.f.length===1&&(h.f[0][0].t==='e'||pBang(h.f[0][1],P1))) than=[taoH(P1,[[h.f[0][0],m]])];
  else than=[{c:P1,f:[[taoS([{c:P1,f:h.f}]),m]]}];
  return sNhan(soMu(h.c,m),than);
}
function sChia(A,B){ return sNhan(A,sMu(B,PM1)); }
// e^(u): tách c*log(W) thành W^c
function sE(u){
  let kq=S1; const con=[];
  for(const h of u){
    if(h.f.length===1&&h.f[0][0].t==='f'&&h.f[0][0].n==='log'&&pBang(h.f[0][1],P1)) kq=sNhan(kq,sMu(h.f[0][0].a[0],h.c));
    else con.push(h);
  }
  if(con.length) kq=sNhan(kq,[{c:P1,f:[[taoE(con),P1]]}]);
  return kq;
}
function sLaE(E){ return (E.length===1&&pBang(E[0].c,P1)&&E[0].f.length===1&&E[0].f[0][0].t==='e'&&pBang(E[0].f[0][1],P1))?E[0].f[0][0].u:null; }
function sMuTQ(B,M){
  const m=sLaSo(M); if(m) return sMu(B,m);
  const u=sLaE(B); if(u) return sE(sNhan(u,M));
  return [{c:P1,f:[[taoP(B,M),P1]]}];
}
// arg = q*pi (q hữu tỉ)? trả q hoặc null
function boiPi(E){
  if(!E.length) return P0;
  if(E.length===1&&E[0].f.length===1&&E[0].f[0][0].t==='v'&&E[0].f[0][0].n==='pi'&&pBang(E[0].f[0][1],P1)) return E[0].c;
  return null;
}
const HAM_BIET={sin:1,cos:1,tan:1,asin:1,acos:1,atan:1,log:1,log10:1,abs:1,heaviside:1,dirac:1};
function sHam(n,a){
  const x=a[0];
  if(a.length!==1) throw new Error('Hàm không hỗ trợ: '+n);
  switch(n){
    case 'exp': return sE(x);
    case 'sqrt': return sMu(x,PNUA);
    case 'cbrt': return sMu(x,ps(1,3));
    case 'sec': return sMu(sHam('cos',a),PM1);
    case 'csc': return sMu(sHam('sin',a),PM1);
    case 'cot': return sNhan(sHam('cos',a),sMu(sHam('sin',a),PM1));
    case 'sinh': return sNhanSo(sTru(sE(x),sE(sDoi(x))),PNUA);
    case 'cosh': return sNhanSo(sCong(sE(x),sE(sDoi(x))),PNUA);
    case 'tanh': return sChia(sTru(sE(x),sE(sDoi(x))),sCong(sE(x),sE(sDoi(x))));
    case 'asinh': return sHam('log',[sCong(x,sMu(sCong(sMu(x,P2),S1),PNUA))]);
    case 'acosh': return sHam('log',[sCong(x,sMu(sTru(sMu(x,P2),S1),PNUA))]);
    case 'atanh': return sNhanSo(sTru(sHam('log',[sCong(S1,x)]),sHam('log',[sTru(S1,x)])),PNUA);
  }
  if(!HAM_BIET[n]) throw new Error('Hàm không hỗ trợ: '+n);
  const so=sLaSo(x), am=x.length===1&&x[0].c.n<0n;
  if(n==='log'){ if(so&&pBang(so,P1)) return []; const u=sLaE(x); if(u) return u; }
  if(n==='abs'){ if(so) return sSo(pTri(so)); if(sLaE(x)) return x; if(am) return sHam('abs',[sDoi(x)]); }
  if(n==='sin'||n==='cos'){
    const q=boiPi(x);
    if(q&&q.d<=2n){ const k=Number(((q.n*(2n/q.d))%4n+4n)%4n); const bang=n==='sin'?[0,1,0,-1]:[1,0,-1,0]; return sSo(ps(bang[k])); }
  }
  if((n==='tan'||n==='atan'||n==='asin')&&so&&so.n===0n) return [];
  if(so&&pBang(so,P1)){ if(n==='atan') return sNhanSo(sBien('pi'),ps(1,4)); if(n==='asin') return sNhanSo(sBien('pi'),PNUA); if(n==='acos') return []; }
  if(so&&so.n===0n&&n==='acos') return sNhanSo(sBien('pi'),PNUA);
  if(n==='tan'){ const q=boiPi(x); if(q&&q.d===1n) return []; }
  if(am&&(n==='sin'||n==='tan'||n==='atan'||n==='asin')) return sDoi(sHam(n,[sDoi(x)]));
  if(am&&n==='cos') return sHam(n,[sDoi(x)]);
  return [{c:P1,f:[[taoF(n,a),P1]]}];
}
// ---------- Đổi cây math.js -> S. mayTinh=true: cú pháp máy tính (ln, log cơ số 10) ----------
function tuCay(n,mayTinh){
  switch(n.type){
    case 'ParenthesisNode': return tuCay(n.content,mayTinh);
    case 'ConstantNode': if(typeof n.value!=='number') throw new Error('Hằng không hỗ trợ'); return sSo(psTuSo(n.value));
    case 'SymbolNode':
      if(n.name==='e') return sE(S1);
      if(n.name==='i') throw new Error('Không hỗ trợ số phức');
      return sBien(n.name==='PI'?'pi':n.name);
    case 'OperatorNode': {
      const a=n.args.map(x=>tuCay(x,mayTinh));
      switch(n.fn){
        case 'add': return sCong(a[0],a[1]);
        case 'subtract': return sTru(a[0],a[1]);
        case 'multiply': return sNhan(a[0],a[1]);
        case 'divide': return sChia(a[0],a[1]);
        case 'pow': return sMuTQ(a[0],a[1]);
        case 'unaryMinus': return sDoi(a[0]);
        case 'unaryPlus': return a[0];
      }
      throw new Error('Phép toán không hỗ trợ: '+n.fn);
    }
    case 'FunctionNode': {
      let ten=n.fn.name;
      if(ten==='ln') ten='log'; else if(ten==='log'&&mayTinh) ten='log10';
      return sHam(ten,n.args.map(x=>tuCay(x,mayTinh)));
    }
  }
  throw new Error('Cú pháp không hỗ trợ');
}
function docS(chuoi,mayTinh){ return tuCay(math.parse(chuoi),mayTinh); }
// ---------- In S ra chuỗi. mayTinh=true: ln/log; false: log/log10 (để đưa cho nerdamer hoặc đọc lại) ----------
function laDon(s){ return /^[A-Za-z_]\w*$|^\d+$/.test(s); }
function hangNhanTu(a){
  if(a.t==='n') return 0;
  if(a.t==='v') return /^C\d+$/.test(a.n)?1:(a.n==='pi'?1.5:2);
  if(a.t==='s') return 3; if(a.t==='p') return 4; if(a.t==='e') return 5;
  return (a.n==='sin'||a.n==='cos'||a.n==='tan')?6:(a.n==='heaviside'||a.n==='dirac'?8:7);
}
function inNhanTu(a,m,mt){ // m > 0
  let goc;
  if(a.t==='e'){ const u=inS(a.u,mt); return u==='1'?'e':(laDon(u)?'e^'+u:'e^('+u+')'); }
  if(a.t==='v') goc=a.n;
  else if(a.t==='n') goc=a.v.d===1n?String(a.v.n):'('+inPs(a.v)+')';
  else if(a.t==='f') goc=(mt?(a.n==='log'?'ln':(a.n==='log10'?'log':a.n)):a.n)+'('+a.a.map(x=>inS(x,mt)).join(', ')+')';
  else if(a.t==='s') goc='('+inS(a.e,mt)+')';
  else { const b=inS(a.b,mt), u=inS(a.m,mt); goc=(laDon(b)?b:'('+b+')')+'^'+(laDon(u)?u:'('+u+')'); if(!pBang(m,P1)) goc='('+goc+')'; }
  if(pBang(m,P1)) return goc;
  if(pBang(m,PNUA)) return 'sqrt('+(a.t==='s'?inS(a.e,mt):(a.t==='n'?inPs(a.v):goc))+')';
  return goc+'^'+(m.d===1n?String(m.n):'('+inPs(m)+')');
}
function inDonThuc(h,mt){ // trả {am,s}
  const T=[],M=[]; let n=h.c.n, am=n<0n; if(am) n=-n;
  let f=h.f;
  if(am){ // -1/(x - 1) -> 1/(1 - x): đưa dấu trừ vào một tổng nếu tổng đổi dấu vẫn bắt đầu bằng số hạng dương
    const ung=f.map((z,i)=>i).filter(i=>f[i][0].t==='s'&&f[i][1].d===1n&&f[i][1].n%2n!==0n&&sXep(sDoi(f[i][0].e))[0].c.n>0n);
    if(ung.length){ const i=ung.find(j=>f[j][1].n<0n); const j=i===undefined?ung[0]:i; f=f.map((z,q)=>q===j?[taoS(sDoi(z[0].e)),z[1]]:z); am=false; }
  }
  f=f.slice().sort((x,y)=>hangNhanTu(x[0])-hangNhanTu(y[0])||(x[0].k<y[0].k?-1:1));
  if(n!==1n) T.push(String(n));
  if(h.c.d!==1n) M.push(String(h.c.d));
  for(const [a,m] of f){ if(m.n>0n||a.t==='e') T.push(inNhanTu(a,m,mt)); else M.push(inNhanTu(a,pDoi(m),mt)); }
  let s=T.length?T.join('*'):'1';
  if(M.length===1) s+='/'+M[0]; else if(M.length>1) s+='/('+M.join('*')+')';
  return {am:am,s:s};
}
function noiTong(ds){ if(!ds.length) return '0'; let s=''; ds.forEach((x,i)=>{ s+=i?(x.am?' - ':' + ')+x.s:(x.am?'-':'')+x.s; }); return s; }
function bacDon(h){ let b=0; for(const [a,m] of h.f){ if(a.t!=='v'||m.d!==1n) return null; b+=Number(m.n); } return b; }
// Số hạng quyết định dấu chuẩn của một tổng (không phụ thuộc thứ tự nhập)
function hDau(E){
  const hang=h=>h.f.length?0:1; let t=null, bt=null;
  for(const h of E){
    const b=bacDon(h), r=hang(h);
    if(!t){ t=h; bt=b; continue; }
    const rt=hang(t);
    if(r<rt||(r===rt&&((b!==null&&bt!==null&&b>bt)||((b===null||bt===null||b===bt)&&hKhoa(h)<hKhoa(t))))){ t=h; bt=b; }
  }
  return t;
}
function sXep(E){
  const coC=h=>h.f.some(x=>x[0].t==='v'&&/^C\d+$/.test(x[0].n))||h.f.some(x=>x[0].t==='s'&&x[0].e.some(coC));
  const hang=h=>coC(h)?0:(h.f.length?1:2);
  const ds=E.map((h,i)=>({h:h,i:i,r:hang(h),b:bacDon(h)}));
  ds.sort((x,y)=>x.r-y.r||((x.b!==null&&y.b!==null&&x.b!==y.b)?y.b-x.b:x.i-y.i));
  const kq=ds.map(x=>x.h);
  if(kq.length>1&&kq[0].c.n<0n){ // ưu tiên số hạng dương đứng đầu (trừ đa thức thuần đã xếp theo bậc)
    const j=ds.findIndex(x=>x.h.c.n>0n&&(x.r>0||ds[0].r===0));
    if(j>0){ const t=kq.splice(j,1)[0]; kq.unshift(t); }
  }
  return kq;
}
function inS(E,mt){ return noiTong(sXep(E).map(h=>inDonThuc(h,mt))); }
// ---------- Dựng lại S với phép thế: fnBien(tên)->S|undefined, fnAtom(atom)->S|undefined ----------
function sDung(E,fnBien,fnAtom){
  const atom=(a)=>{
    if(fnAtom){ const r=fnAtom(a); if(r!==undefined) return r; }
    switch(a.t){
      case 'v': { const r=fnBien?fnBien(a.n):undefined; return r!==undefined?r:[{c:P1,f:[[a,P1]]}]; }
      case 'n': return [{c:P1,f:[[a,P1]]}];
      case 'f': return sHam(a.n,a.a.map(x=>sDung(x,fnBien,fnAtom)));
      case 'e': return sE(sDung(a.u,fnBien,fnAtom));
      case 's': return sDung(a.e,fnBien,fnAtom);
      default: return sMuTQ(sDung(a.b,fnBien,fnAtom),sDung(a.m,fnBien,fnAtom));
    }
  };
  let kq=S0;
  for(const h of E){ let t=sSo(h.c); for(const [a,m] of h.f) t=sNhan(t,sMu(atom(a),m)); kq=sCong(kq,t); }
  return kq;
}
function sThay(E,ten,G){ return sDung(E,n=>n===ten?G:undefined); }
function sChua(E,ten){
  const atom=a=>a.t==='v'?a.n===ten:(a.t==='f'?a.a.some(x=>sChua(x,ten)):(a.t==='e'?sChua(a.u,ten):(a.t==='s'?sChua(a.e,ten):(a.t==='p'?(sChua(a.b,ten)||sChua(a.m,ten)):false))));
  return E.some(h=>h.f.some(x=>atom(x[0])));
}
function sCacBien(E,tap){
  tap=tap||new Set();
  const atom=a=>{ if(a.t==='v'){ if(a.n!=='pi') tap.add(a.n); } else if(a.t==='f') a.a.forEach(x=>sCacBien(x,tap)); else if(a.t==='e') sCacBien(a.u,tap); else if(a.t==='s') sCacBien(a.e,tap); else if(a.t==='p'){ sCacBien(a.b,tap); sCacBien(a.m,tap); } };
  E.forEach(h=>h.f.forEach(x=>atom(x[0]))); return tap;
}
// Khai triển các tổng trong ngoặc có mũ nguyên dương (chỉ những ngoặc thoả dieuKien)
function sKhaiTrien(E,dieuKien){
  let kq=S0;
  for(const h of E){
    let ds=[{c:h.c,f:[]}];
    for(const [a,m] of h.f){
      if(a.t==='s'&&m.d===1n&&m.n>0n&&m.n<=6n&&(!dieuKien||dieuKien(a.e))){
        const trong=sKhaiTrien(a.e,dieuKien);
        for(let i=0n;i<m.n;i++){ const moi=[]; for(const x of ds) for(const y of trong){ const t=taoH(pNhan(x.c,y.c),x.f.concat(y.f)); if(t) moi.push(t); } ds=sCong(moi,[]); }
      } else ds=ds.map(x=>taoH(x.c,x.f.concat([[a,m]]))).filter(Boolean);
    }
    kq=sCong(kq,ds);
  }
  return kq;
}
// ---------- Đạo hàm ký hiệu ----------
function sDaoHam(E,x){
  const atom=a=>{
    switch(a.t){
      case 'v': return a.n===x?S1:S0;
      case 'n': return S0;
      case 'e': return sNhan([{c:P1,f:[[a,P1]]}],sDaoHam(a.u,x));
      case 's': return sDaoHam(a.e,x);
      case 'p': { const b=a.b, m=a.m, ta=[{c:P1,f:[[a,P1]]}];
        return sNhan(ta,sCong(sNhan(sDaoHam(m,x),sHam('log',[b])),sNhan(m,sChia(sDaoHam(b,x),b)))); }
    }
    const u=a.a[0], du=sDaoHam(u,x); if(!du.length) return S0;
    let g;
    switch(a.n){
      case 'sin': g=sHam('cos',[u]); break;
      case 'cos': g=sDoi(sHam('sin',[u])); break;
      case 'tan': g=sMu(sHam('cos',[u]),ps(-2)); break;
      case 'log': g=sMu(u,PM1); break;
      case 'log10': g=sMu(sNhan(u,sHam('log',[sSo(ps(10))])),PM1); break;
      case 'atan': g=sMu(sCong(S1,sMu(u,P2)),PM1); break;
      case 'asin': g=sMu(sTru(S1,sMu(u,P2)),ps(-1,2)); break;
      case 'acos': g=sDoi(sMu(sTru(S1,sMu(u,P2)),ps(-1,2))); break;
      case 'abs': g=sChia(u,sHam('abs',[u])); break;
      case 'heaviside': return S0;
      default: throw new Error('Không lấy được đạo hàm: '+a.n);
    }
    return sNhan(g,du);
  };
  let kq=S0;
  for(const h of E){
    for(let i=0;i<h.f.length;i++){
      const [a,m]=h.f[i], da=atom(a); if(!da.length) continue;
      const con=taoH(pNhan(h.c,m),h.f.map((x,j)=>j===i?[x[0],pTru(m,P1)]:x));
      if(con) kq=sCong(kq,sNhan([con],da));
    }
  }
  return kq;
}
// ---------- Tính số (double); biến thiếu -> NaN ----------
function sGiaTri(E,env){
  const atom=a=>{
    switch(a.t){
      case 'v': return a.n==='pi'?Math.PI:(a.n in env?env[a.n]:NaN);
      case 'n': return pSo(a.v);
      case 'e': return Math.exp(sGiaTri(a.u,env));
      case 's': return sGiaTri(a.e,env);
      case 'p': return Math.pow(sGiaTri(a.b,env),sGiaTri(a.m,env));
    }
    const u=sGiaTri(a.a[0],env);
    switch(a.n){
      case 'sin': return Math.sin(u); case 'cos': return Math.cos(u); case 'tan': return Math.tan(u);
      case 'asin': return Math.asin(u); case 'acos': return Math.acos(u); case 'atan': return Math.atan(u);
      case 'log': return u>0?Math.log(u):NaN; case 'log10': return u>0?Math.log10(u):NaN;
      case 'abs': return Math.abs(u); case 'heaviside': return u>=0?1:0;
    }
    return NaN;
  };
  let s=0;
  for(const h of E){
    let t=pSo(h.c);
    for(const [a,m] of h.f){
      const v=atom(a);
      if(m.d===1n) t*=Math.pow(v,Number(m.n));
      else if(v<0&&m.d%2n===1n) t*=(m.n%2n===0n?1:-1)*Math.pow(-v,pSo(m));
      else t*=Math.pow(v,pSo(m));
    }
    s+=t;
  }
  return s;
}

// =====================================================================================
// 5. ĐA THỨC–MŨ (EP): tổng p_λ(x)*e^(λx), λ và hệ số là số phức hữu tỉ. Map khoá -> {lam,p}
// =====================================================================================
function epKhoa(l){ return inPs(l.a)+','+inPs(l.b); }
function epThem(M,lam,p){
  const k=epKhoa(lam), cu=M.get(k), moi=cu?dtCong(KI,cu.p,p):dtRut(KI,p);
  if(moi.length) M.set(k,{lam:lam,p:moi}); else M.delete(k);
  return M;
}
function epHang(c){ const M=new Map(); return epThem(M,KI.k0,[c]); }
function epDon(lam,p){ return epThem(new Map(),lam,p); }
function epCong(A,B){ const M=new Map(); for(const x of A.values()) epThem(M,x.lam,x.p); for(const x of B.values()) epThem(M,x.lam,x.p); return M; }
function epNhan(A,B){ const M=new Map(); for(const x of A.values()) for(const y of B.values()) epThem(M,KI.cong(x.lam,y.lam),dtNhan(KI,x.p,y.p)); return M; }
function epMu(A,n){ if(n>24) return null; let r=epHang(KI.k1); for(let i=0;i<n;i++) r=epNhan(r,A); return r; }
function epNghich(A){ // chỉ nghịch đảo được đơn thức c*e^(λx)
  if(A.size!==1) return null; const x=A.values().next().value; if(x.p.length!==1) return null;
  return epDon(KI.doi(x.lam),[KI.nghich(x.p[0])]);
}
// Dạng tuyến tính t*x + o + p*pi + tp*pi*x của S (hệ số hữu tỉ), hoặc null
function sTuyenTinh1(u,x){
  const kq={t:P0,o:P0,p:P0,tp:P0};
  for(const h of sKhaiTrien(u)){
    let coX=false, coPi=false;
    for(const [a,m] of h.f){
      if(a.t==='v'&&a.n===x&&pBang(m,P1)&&!coX) coX=true;
      else if(a.t==='v'&&a.n==='pi'&&pBang(m,P1)&&!coPi) coPi=true;
      else return null;
    }
    const kh=coX?(coPi?'tp':'t'):(coPi?'p':'o'); kq[kh]=pCong(kq[kh],h.c);
  }
  return kq;
}
function epLuongGiac(ten,c,k){ // sin/cos(c*x + k*pi/2), k nguyên
  k=((k%4)+4)%4;
  const cosx=()=>c.n===0n?epHang(KI.k1):epCong(epDon(KI.tao(P0,c),[KI.tao(PNUA,P0)]),epDon(KI.tao(P0,pDoi(c)),[KI.tao(PNUA,P0)]));
  const sinx=()=>c.n===0n?new Map():epCong(epDon(KI.tao(P0,c),[KI.tao(P0,ps(-1,2))]),epDon(KI.tao(P0,pDoi(c)),[KI.tao(P0,PNUA)]));
  const am=M=>{ const R=new Map(); for(const x of M.values()) epThem(R,x.lam,dtNhanHs(KI,x.p,KI.tuPs(PM1))); return R; };
  const bang=ten==='sin'?[sinx,cosx,()=>am(sinx()),()=>am(cosx())]:[cosx,()=>am(sinx()),()=>am(cosx()),sinx];
  return bang[k]();
}
// S -> EP theo biến x. euler=true: x^k hiểu là e^(k*t), ln(x) hiểu là t (phương trình Euler)
function sRaEP(E,x,euler){
  let kq=new Map();
  const nhanTu=(a,m)=>{
    if(a.t==='v'&&a.n===x){
      if(euler) return epDon(KI.tuPs(m),[KI.k1]);
      if(m.d!==1n||m.n<0n) return null;
      const p=new Array(Number(m.n)+1).fill(KI.k0); p[Number(m.n)]=KI.k1; return epDon(KI.k0,p);
    }
    if(m.d!==1n) return null;
    const n=Number(m.n<0n?-m.n:m.n); let g=null;
    if(a.t==='e'){
      if(euler) return null;
      const L=sTuyenTinh1(a.u,x); if(!L||L.o.n||L.p.n||L.tp.n) return null;
      return epDon(KI.tuPs(pNhan(L.t,m)),[KI.k1]);
    } else if(a.t==='f'&&(a.n==='sin'||a.n==='cos')){
      if(euler){
        const A=sRaEP(a.a[0],x,true); if(!A||A.size!==1) return null; const z=A.values().next().value;
        if(!KI.la0(z.lam)||z.p.length!==2||!KI.la0(z.p[0])||z.p[1].b.n) return null;
        g=epLuongGiac(a.n,z.p[1].a,0);
      } else {
        const L=sTuyenTinh1(a.a[0],x); if(!L||L.o.n||L.tp.n) return null;
        const k=pNhan(L.p,P2); if(k.d!==1n) return null;
        g=epLuongGiac(a.n,L.t,Number(k.n%4n));
      }
    } else if(a.t==='f'&&a.n==='log'&&euler){
      const u=a.a[0]; if(!(u.length===1&&pBang(u[0].c,P1)&&u[0].f.length===1&&u[0].f[0][0].t==='v'&&u[0].f[0][0].n===x&&pBang(u[0].f[0][1],P1))) return null;
      g=epDon(KI.k0,[KI.k0,KI.k1]);
    } else if(a.t==='s'){ g=sRaEP(a.e,x,euler); }
    if(!g) return null;
    if(m.n<0n){ g=epNghich(g); if(!g) return null; }
    return epMu(g,n);
  };
  for(const h of E){
    let t=epHang(KI.tuPs(h.c));
    for(const [a,m] of h.f){ const g=nhanTu(a,m); if(!g) return null; t=epNhan(t,g); }
    kq=epCong(kq,t);
  }
  return kq;
}
// Nghiệm riêng của P(D)y = EP bằng hệ số bất định (đúng tuyệt đối, kể cả cộng hưởng).
// P: đa thức đặc trưng hữu tỉ (bậc thấp trước). Trả EP.
function ncRieng(P,ep){
  const PK=P.map(KI.tuPs), kq=new Map();
  for(const z of ep.values()){
    const c=dtDich(KI,PK,z.lam);               // hệ số Taylor của P tại λ
    let m=0; while(KI.la0(c[m])) m++;           // m = bội của λ (cộng hưởng nếu m>0)
    const dq=z.p.length-1, u=new Array(dq+1).fill(KI.k0);
    for(let k=dq;k>=0;k--){
      let v=z.p[k];
      for(let j=1;m+j<c.length&&k+j<=dq;j++) v=KI.tru(v,KI.nhan(c[m+j],KI.nhan(u[k+j],KI.tuPs(ps(giaiThua(k+j),giaiThua(k))))));
      u[k]=KI.chia(v,c[m]);
    }
    const r=new Array(dq+1+m).fill(KI.k0);
    for(let k=0;k<=dq;k++) r[k+m]=KI.nhan(u[k],KI.tuPs(ps(giaiThua(k),giaiThua(k+m))));
    epThem(kq,z.lam,r);
  }
  return kq;
}
function epBoiCongHuong(P,ep){ // bội lớn nhất của các λ vế phải trong đa thức đặc trưng
  const PK=P.map(KI.tuPs); let M=0;
  for(const z of ep.values()){ const c=dtDich(KI,PK,z.lam); let m=0; while(KI.la0(c[m])) m++; M=Math.max(M,m); }
  return M;
}

// =====================================================================================
// 6. DẠNG THỰC: số hạng c * x^k * e^(al*x) * {1|cos|sin}(be*x), c, al, be thuộc Q(sqrt(D)) thực
// =====================================================================================
const KR0={a:P0,b:P0}, KR1={a:P1,b:P0};
function epRaThuc(ep){ // EP (Gauss) -> danh sách số hạng thực; null nếu EP không thực
  const ds=[];
  for(const z of ep.values()){
    const im=z.lam.b;
    if(im.n===0n){
      for(let k=0;k<z.p.length;k++){ if(z.p[k].b.n) return null; if(z.p[k].a.n) ds.push({c:{a:z.p[k].a,b:P0},D:1n,k:k,al:{a:z.lam.a,b:P0},be:null,tg:0}); }
      continue;
    }
    const lh=ep.get(epKhoa(KI.lienHop(z.lam)));
    if(!lh||lh.p.length!==z.p.length) return null;
    for(let k=0;k<z.p.length;k++) if(!KI.bang(lh.p[k],KI.lienHop(z.p[k]))) return null;
    if(im.n<0n) continue;
    const al={a:z.lam.a,b:P0}, be={a:im,b:P0};
    for(let k=0;k<z.p.length;k++){
      if(z.p[k].a.n) ds.push({c:{a:pNhan(P2,z.p[k].a),b:P0},D:1n,k:k,al:al,be:be,tg:1});
      if(z.p[k].b.n) ds.push({c:{a:pNhan(ps(-2),z.p[k].b),b:P0},D:1n,k:k,al:al,be:be,tg:2});
    }
  }
  return ds;
}
// Ghép đơn thức: hệ số (a + b*sqrt(D)) × các thừa số tử / các thừa số mẫu -> {am,s}
function donThuc(c,D,tu,mau){
  let am=false; const T=[], M=[];
  const them=(f,can)=>{ let n=f.n; if(n<0n){ am=true; n=-n; } if(n!==1n) T.push(String(n)); if(can) T.push('sqrt('+D+')'); if(f.d!==1n) M.push(String(f.d)); };
  if(c.b.n===0n) them(c.a,false);
  else if(c.a.n===0n) them(c.b,true);
  else {
    const L=c.a.d*c.b.d/ucln(c.a.d,c.b.d); let A=c.a.n*(L/c.a.d), B=c.b.n*(L/c.b.d);
    if(A<0n&&B<0n){ am=true; A=-A; B=-B; }
    const sB=(B===1n||B===-1n?'':(B<0n?-B:B)+'*')+'sqrt('+D+')';
    T.push(B<0n?'('+A+' - '+sB+')':(A<0n?'('+sB+' - '+(-A)+')':'('+A+' + '+sB+')'));
    if(L!==1n) M.push(String(L));
  }
  for(const x of tu) T.push(x); for(const x of mau) M.push(x);
  let s=T.length?T.join('*'):'1';
  if(M.length===1) s+='/'+M[0]; else if(M.length>1) s+='/('+M.join('*')+')';
  return {am:am,s:s};
}
function inKR(c,D){ const r=donThuc(c,D,[],[]); return (r.am?'-':'')+r.s; }
// Chế độ in: bien = tên biến (hoặc biểu thức dịch "t - 2"); euler: e^(a t)->x^a, t->ln(x); mt: cú pháp máy tính
function cheDo(bien,euler,mt){ return {bien:laDon(bien)?bien:'('+bien+')',tran:bien,euler:!!euler,mt:mt!==false}; }
function tichBien(c,D,v,tran){ const r=donThuc(c,D,[v],[]), s=(r.am?'-':'')+r.s; return s===v?tran:s; }
function bienLn(md){ return (md.mt?'ln(':'log(')+md.tran+')'; }
function phanMu(al,D,md){
  if(al.a.n===0n&&al.b.n===0n) return {};
  if(!md.euler){ const u=tichBien(al,D,md.bien,md.tran); return {tu:laDon(u)?'e^'+u:'e^('+u+')'}; }
  const x=md.bien;
  if(al.b.n===0n){
    const am=al.a.n<0n, v=pTri(al.a);
    const s=pBang(v,P1)?x:(pBang(v,PNUA)?'sqrt('+md.tran+')':(v.d===1n?x+'^'+v.n:x+'^('+inPs(v)+')'));
    return am?{mau:s}:{tu:s};
  }
  return {tu:x+'^('+inKR(al,D)+')'};
}
function phanLG(be,D,tg,md){
  if(!tg) return null;
  const u=md.euler?tichBien(be,D,bienLn(md),bienLn(md)):tichBien(be,D,md.bien,md.tran);
  return (tg===1?'cos(':'sin(')+u+')';
}
function phanLT(k,md){ if(!k) return null; const v=md.euler?bienLn(md):md.bien; return k===1?v:v+'^'+k; }
function gopThuc(ds){
  const gop=new Map(), tt=[];
  for(const t of ds){
    const kA=inPs(t.al.a)+'|'+(t.al.b.n?inPs(t.al.b)+'r'+t.D:''), kB=t.tg?inPs(t.be.a)+'|'+(t.be.b.n?inPs(t.be.b)+'r'+t.D:''):'';
    let key=[t.k,t.tg,kA,kB].join(';'), cu=gop.get(key);
    if(cu&&cu.c.b.n&&t.c.b.n&&cu.D!==t.D){ key+=';'+t.D; cu=gop.get(key); }
    if(cu){ if(t.c.b.n) cu.D=t.D; cu.c={a:pCong(cu.c.a,t.c.a),b:pCong(cu.c.b,t.c.b)}; }
    else { const m=Object.assign({},t,{kA:kA,kB:kB}); gop.set(key,m); tt.push(m); }
  }
  return tt.filter(t=>t.c.a.n!==0n||t.c.b.n!==0n);
}
function daThucChuoi(ds,md){
  const xs=ds.slice().sort((a,b)=>b.k-a.k).map(t=>donThuc(t.c,t.D,[phanLT(t.k,md)].filter(Boolean),[]));
  const am=xs[0].am; return {am:am,s:noiTong(am?xs.map(x=>({am:!x.am,s:x.s})):xs)};
}
// In danh sách số hạng thực thành các mảnh {am,s}, nhóm theo e^(al x) rồi theo cos/sin
function inThuc(ds,md){
  ds=gopThuc(ds); const nhom=new Map(), thuTu=[];
  for(const t of ds){
    let g=nhom.get(t.kA); if(!g){ g={al:t.al,D:t.D,con:new Map(),tt:[]}; nhom.set(t.kA,g); thuTu.push(g); }
    const kc=t.tg+';'+t.kB; let c=g.con.get(kc); if(!c){ c={tg:t.tg,be:t.be,D:t.D,ds:[]}; g.con.set(kc,c); g.tt.push(c); }
    c.ds.push(t);
  }
  const kq=[], loc=x=>x.filter(Boolean);
  for(const g of thuTu){
    const mu=phanMu(g.al,g.D,md);
    const manh=(c,coMu)=>{
      const lg=phanLG(c.be,c.D,c.tg,md);
      if(c.ds.length===1){ const t=c.ds[0], lt=phanLT(t.k,md), m=coMu?mu.tu:null; return donThuc(t.c,t.D,loc(md.euler?[m,lt,lg]:[lt,m,lg]),loc([coMu?mu.mau:null])); }
      const p=daThucChuoi(c.ds,md), con=loc([coMu?mu.tu:null,lg]), mau=loc([coMu?mu.mau:null]);
      return {am:p.am,s:donThuc(KR1,1n,['('+p.s+')'].concat(con),mau).s};
    };
    if(g.tt.length===1||(!mu.tu&&!mu.mau)){
      for(const c of g.tt){
        if(c.ds.length>1&&!c.tg&&!mu.tu&&!mu.mau){ // đa thức thuần: in rời từng số hạng
          c.ds.slice().sort((a,b)=>b.k-a.k).forEach(t=>kq.push(donThuc(t.c,t.D,loc([phanLT(t.k,md)]),[])));
        } else kq.push(manh(c,true));
      }
    } else {
      let trong=g.tt.map(c=>manh(c,false)); const am=trong.every(x=>x.am);
      if(am) trong=trong.map(x=>({am:false,s:x.s}));
      else if(trong[0].am){ const j=trong.findIndex(x=>!x.am); trong.unshift(trong.splice(j,1)[0]); }
      kq.push({am:am,s:mu.tu?mu.tu+'*('+noiTong(trong)+')':'('+noiTong(trong)+')/'+mu.mau});
    }
  }
  return kq;
}
function thucRaS(ds,md){ return docS(noiTong(inThuc(ds,Object.assign({},md,{mt:false}))),false); }
// Nghiệm tổng quát thuần nhất từ các họ nghiệm đặc trưng: trả {manh:[{am,s}], coSo:[số hạng thực theo thứ tự C1, C2, ...]}
function inThuanNhat(ho,md,batDau){
  let j=batDau||1; const manh=[], coSo=[];
  const dt=k=>{ const ds=[]; for(let i=0;i<k;i++){ const lt=phanLT(i,md); ds.push('C'+(j++)+(lt?'*'+lt:'')); } return ds; };
  const boc=ds=>ds.length>1?'('+ds.join(' + ')+')':ds[0];
  const them=(ds,mu)=>{
    if(!mu.tu&&!mu.mau){ ds.forEach(s=>manh.push({am:false,s:s})); return; }
    manh.push({am:false,s:boc(ds)+(mu.tu?'*'+mu.tu:'')+(mu.mau?'/'+mu.mau:'')});
  };
  for(const h of ho){
    if(h.loai==='thuc'){
      const al={a:h.r,b:P0}; them(dt(h.k),phanMu(al,1n,md));
      for(let i=0;i<h.k;i++) coSo.push({c:KR1,D:1n,k:i,al:al,be:null,tg:0});
    } else if(h.loai==='vo_ti'){
      for(const dau of [1,-1]){
        const al={a:h.a,b:dau>0?h.r:pDoi(h.r)}; them(dt(h.k),phanMu(al,h.D,md));
        for(let i=0;i<h.k;i++) coSo.push({c:KR1,D:h.D,k:i,al:al,be:null,tg:0});
      }
    } else {
      const al={a:h.a,b:P0}, be=h.D===1n?{a:h.r,b:P0}:{a:P0,b:h.r}, mu=phanMu(al,h.D,md);
      const a1=boc(dt(h.k))+'*'+phanLG(be,h.D,1,md), b1=boc(dt(h.k))+'*'+phanLG(be,h.D,2,md);
      if(!mu.tu&&!mu.mau) manh.push({am:false,s:a1},{am:false,s:b1});
      else manh.push({am:false,s:mu.tu?mu.tu+'*('+a1+' + '+b1+')':'('+a1+' + '+b1+')/'+mu.mau});
      for(const tg of [1,2]) for(let i=0;i<h.k;i++) coSo.push({c:KR1,D:h.D,k:i,al:al,be:be,tg:tg});
    }
  }
  return {manh:manh,coSo:coSo};
}
// Đạo hàm danh sách số hạng thực (trong trường thực K = Q(sqrt D))
function dhThuc(K,ds){
  const kq=[];
  for(const t of ds){
    if(t.k>0) kq.push(Object.assign({},t,{c:K.nhan(t.c,K.tuPs(ps(t.k))),k:t.k-1}));
    if(!K.la0(t.al)) kq.push(Object.assign({},t,{c:K.nhan(t.c,t.al)}));
    if(t.tg===1) kq.push(Object.assign({},t,{c:K.doi(K.nhan(t.c,t.be)),tg:2}));
    if(t.tg===2) kq.push(Object.assign({},t,{c:K.nhan(t.c,t.be),tg:1}));
  }
  return kq;
}
function gt0Thuc(K,ds){ let s=K.k0; for(const t of ds) if(t.k===0&&t.tg!==2) s=K.cong(s,t.c); return s; }
// Khử Gauss trên trường K: giải A x = b (A vuông). Trả x hoặc null nếu suy biến
function giaiHe(K,A,b){
  const n=A.length; A=A.map((r,i)=>r.concat([b[i]]));
  for(let c=0;c<n;c++){
    let p=c; while(p<n&&K.la0(A[p][c])) p++; if(p===n) return null;
    [A[c],A[p]]=[A[p],A[c]];
    const iv=K.chia(K.k1,A[c][c]); A[c]=A[c].map(x=>K.nhan(x,iv));
    for(let r=0;r<n;r++) if(r!==c&&!K.la0(A[r][c])){ const f=A[r][c]; A[r]=A[r].map((x,j)=>K.tru(x,K.nhan(f,A[c][j]))); }
  }
  return A.map(r=>r[n]);
}

// =====================================================================================
// 7. PHÂN THỨC HỮU TỈ TRÊN Q: {tu,mau}; tách phân thức đơn giản; nguyên hàm
// =====================================================================================
function ptTao(tu,mau){
  tu=dtRut(TQ,tu); mau=dtRut(TQ,mau); if(!mau.length) throw new Error('Chia cho 0');
  const g=dtUcln(TQ,tu,mau); if(g.length>1){ tu=dtChiaDu(TQ,tu,g)[0]; mau=dtChiaDu(TQ,mau,g)[0]; }
  const c=pChia(P1,mau[mau.length-1]); return {tu:dtNhanHs(TQ,tu,c),mau:dtNhanHs(TQ,mau,c)};
}
const PT1={tu:[P1],mau:[P1]};
function ptCong(A,B){ return ptTao(dtCong(TQ,dtNhan(TQ,A.tu,B.mau),dtNhan(TQ,B.tu,A.mau)),dtNhan(TQ,A.mau,B.mau)); }
function ptNhan(A,B){ return ptTao(dtNhan(TQ,A.tu,B.tu),dtNhan(TQ,A.mau,B.mau)); }
function ptNghich(A){ return ptTao(A.mau,A.tu); }
function ptGiaTri(A,s){ let t=0,m=0; for(let i=A.tu.length-1;i>=0;i--) t=t*s+pSo(A.tu[i]); for(let i=A.mau.length-1;i>=0;i--) m=m*s+pSo(A.mau[i]); return t/m; }
// S -> Map(khoá trễ -> {a:{r,p}, R}) biểu diễn tổng e^(-(r + p*pi)*x) * R(x). Dùng cho phân thức thường (chỉ khoá trễ 0) và ảnh Laplace
function treKhoa(a){ return inPs(a.r)+'|'+inPs(a.p); }
function sRaPTMu(E,x){
  const TRE0={r:P0,p:P0};
  const them=(M,a,R)=>{ const k=treKhoa(a), cu=M.get(k), moi=cu?ptCong(cu.R,R):R; if(moi.tu.length) M.set(k,{a:a,R:moi}); else M.delete(k); };
  const nhan=(A,B)=>{ const M=new Map(); for(const u of A.values()) for(const v of B.values()) them(M,{r:pCong(u.a.r,v.a.r),p:pCong(u.a.p,v.a.p)},ptNhan(u.R,v.R)); return M; };
  const nghich=A=>{ if(A.size!==1) return null; const u=A.values().next().value; const M=new Map(); them(M,{r:pDoi(u.a.r),p:pDoi(u.a.p)},ptNghich(u.R)); return M; };
  const don=(a,R)=>{ const M=new Map(); them(M,a,R); return M; };
  const nhanTu=(a,m)=>{
    if(a.t==='e'){ const L=sTuyenTinh1(a.u,x); if(!L||L.o.n||L.p.n||!pBang(m,P1)||(L.t.n===0n&&L.tp.n===0n)) return null; return don({r:pDoi(L.t),p:pDoi(L.tp)},PT1); }
    if(m.d!==1n) return null;
    let g=null, n=Number(m.n<0n?-m.n:m.n);
    if(a.t==='v'&&a.n===x) g=don(TRE0,{tu:[P0,P1],mau:[P1]});
    else if(a.t==='s') g=sRaPTMu(a.e,x);
    if(!g) return null;
    if(m.n<0n){ g=nghich(g); if(!g) return null; }
    if(n>40) return null;
    let r=don(TRE0,PT1); for(let i=0;i<n;i++) r=nhan(r,g); return r;
  };
  const kq=new Map();
  for(const h of E){
    let t=don(TRE0,{tu:[h.c],mau:[P1]});
    for(const [a,m] of h.f){ const g=nhanTu(a,m); if(!g) return null; t=nhan(t,g); }
    for(const u of t.values()) them(kq,u.a,u.R);
  }
  return kq;
}
function sRaPT(E,x){
  const M=sRaPTMu(E,x); if(!M) return null;
  if(M.size===0) return {tu:[],mau:[P1]};
  if(M.size!==1) return null; const u=M.values().next().value;
  return (u.a.r.n===0n&&u.a.p.n===0n)?u.R:null;
}
// Tách phân thức: tu/mau (bậc tu < bậc mau), mau = tích h.p^h.k. Trả [{h,N}] với N/h.p^h.k
function tachPT(tu,mau,ho){
  if(ho.length===1) return [{h:ho[0],N:tu}];
  return ho.map(h=>{ const Q=dtMu(TQ,h.p,h.k), G=dtChiaDu(TQ,mau,Q)[0]; return {h:h,N:dtChiaDu(TQ,dtNhan(TQ,tu,dtNghichMod(TQ,G,Q)),Q)[1]}; });
}
function dtChuoi(p,x){ if(!p.length) return '0'; return p.map((c,i)=>'('+inPs(c)+')'+(i?'*'+x+'^'+i:'')).join('+'); }
// Nguyên hàm phân thức hữu tỉ (trả S) hoặc null (mẫu không tách được / bậc 2 lặp)
function tpHuuTi(R,x,khongAbs){
  const [q,r]=dtChiaDu(TQ,R.tu,R.mau), ds=[];
  if(q.length) ds.push(dtChuoi([P0].concat(q.map((c,i)=>pChia(c,ps(i+1)))),x));
  if(r.length){
    const pt=phanTich(R.mau); if(pt.du.length) return null;
    const ho=hoNghiem(pt.nt); if(!ho) return null;
    const lg=u=>khongAbs?'log('+u+')':'log(abs('+u+'))';
    for(const {h,N} of tachPT(r,R.mau,ho)){
      if(h.loai==='thuc'){
        const c=dtDich(TQ,N,h.r), g='('+x+'-('+inPs(h.r)+'))';
        for(let j=0;j<c.length;j++){
          const e=j-h.k; if(c[j].n===0n) continue;
          if(e===-1) ds.push('('+inPs(c[j])+')*'+lg(g)); else ds.push('('+inPs(pChia(c[j],ps(e+1)))+')*'+g+'^('+(e+1)+')');
        }
      } else {
        if(h.k!==1) return null;
        const A=N[1]||P0, B=N[0]||P0, qs='('+dtChuoi(h.p,x)+')';
        if(A.n) ds.push('('+inPs(pChia(A,P2))+')*'+(h.loai==='phuc'?'log'+qs:lg(qs)));
        const c0=pCong(B,pNhan(A,h.a));
        if(c0.n){
          const om=inKR(h.D===1n?{a:h.r,b:P0}:{a:P0,b:h.r},h.D), u='('+x+'-('+inPs(h.a)+'))';
          if(h.loai==='phuc') ds.push('('+inPs(c0)+')/('+om+')*atan('+u+'/('+om+'))');
          else ds.push('('+inPs(c0)+')/(2*('+om+'))*'+lg('('+u+'-('+om+'))/('+u+'+('+om+'))'));
        }
      }
    }
  }
  return docS(ds.join('+')||'0',false);
}

// =====================================================================================
// 8. NGUYÊN HÀM (mọi kết quả đều được kiểm bằng đạo hàm số trước khi trả)
// =====================================================================================
let hanChot=Infinity;
function datHan(hanMs){ hanChot=Date.now()+((typeof hanMs==='number'&&hanMs>0)?hanMs:8000); }
function kiemHan(){ if(Date.now()>hanChot) throw new Error('Quá hạn tính toán'); }
const DIEM_THU=[0.37,0.83,1.21,1.63,2.3,3.1,0.11,4.7,-0.7,-1.4,7.9,-2.6,12.3,-5.2];
let hatGiong=12345;
function ngauNhien(){ hatGiong=(hatGiong*1103515245+12345)%2147483648; return hatGiong/2147483648; }
function ganNhau(a,b,saiSo,thang){ return Math.abs(a-b)<=(saiSo||1e-8)*(1+Math.abs(a)+Math.abs(b)+(thang||0)); }
// Hai biểu thức S bằng nhau (kiểm số tại nhiều điểm)? Trả true/false; null nếu không đủ điểm hợp lệ
function bangSo(A,B,saiSo){
  const bien=[...sCacBien(B,sCacBien(A))]; let dem=0;
  for(let lan=0;lan<40&&dem<4;lan++){
    const env={}; bien.forEach((b,i)=>{ env[b]=/^C\d+$/.test(b)?0.4+ngauNhien()*1.7:DIEM_THU[(lan+i*3)%DIEM_THU.length]*(0.8+0.4*ngauNhien()); });
    const a=sGiaTri(A,env), b=sGiaTri(B,env);
    if(!Number.isFinite(a)||!Number.isFinite(b)) continue;
    if(!ganNhau(a,b,saiSo||1e-8)) return false;
    dem++;
  }
  return dem>=3?true:null;
}
function kiemTP(F,E,x){ try{ return bangSo(sDaoHam(F,x),E,1e-7)===true; }catch(e){ return false; } }
function tpNerdamer(E,x){
  if(!nerdamer) return null;
  kiemHan();
  try{
    const s=nerdamer('integrate('+inS(E,false).replace(/\s+/g,'')+','+x+')').toString();
    if(nerdamer.flush) nerdamer.flush();
    if(/integrate|defint|sum\(|[A-Z]/.test(s.replace(/\bC\d+\b/g,''))) return null;
    const F=docS(s,false);
    return kiemTP(F,E,x)?F:null;
  }catch(e){ return null; }
}
// Thử các phương pháp riêng (chính xác): đa thức–mũ, phân thức hữu tỉ, đổi biến w=e^x, lượng giác
function tpRieng(E,x,opt){
  try{
    const ep=sRaEP(E,x,false);
    if(ep){
      if(!ep.size) return S0;
      const th=epRaThuc(ncRieng([P0,P1],ep));
      if(th){ const F=thucRaS(th,cheDo(x)); if(kiemTP(F,E,x)) return F; }
    }
    const R=sRaPT(E,x);
    if(R){ const F=tpHuuTi(R,x,opt.khongAbs); if(F&&kiemTP(F,E,x)) return F; }
    const W='w_'+x+'_';
    // đổi biến w = e^x
    let coE=false;
    const E2=sDung(E,null,a=>{
      if(a.t!=='e') return undefined;
      const L=sTuyenTinh1(a.u,x); if(!L||L.o.n||L.p.n||L.tp.n||L.t.d!==1n||L.t.n===0n) return undefined;
      coE=true; return sMu(sBien(W),L.t);
    });
    if(coE&&!sChua(E2,x)){
      const R2=sRaPT(sChia(E2,sBien(W)),W);
      if(R2){ let F=tpHuuTi(R2,W,opt.khongAbs); if(F){ F=sThay(F,W,sE(sBien(x))); if(kiemTP(F,E,x)) return F; } }
    }
    // tích sin^m * cos^n (m, n nguyên, có thể âm)
    if(E.length===1){
      const h=E[0]; let u=null, m=0, n=0, ok=h.f.length>0;
      for(const [a,mu] of h.f){
        if(a.t!=='f'||!(a.n==='sin'||a.n==='cos'||a.n==='tan')||mu.d!==1n){ ok=false; break; }
        if(u&&sKhoa(u)!==sKhoa(a.a[0])){ ok=false; break; }
        u=a.a[0]; const k=Number(mu.n);
        if(a.n==='sin') m+=k; else if(a.n==='cos') n+=k; else { m+=k; n-=k; }
      }
      const L=ok?sTuyenTinh1(u,x):null;
      if(L&&!L.o.n&&!L.p.n&&!L.tp.n&&L.t.n){
        const w=sBien(W), mot=S1, w2=sMu(w,P2); let G, thay;
        const le=k=>Math.abs(k%2)===1;
        if(le(m)&&(m>0||!(le(n)&&n>0))){ G=sDoi(sNhan(sMu(sTru(mot,w2),ps((m-1)/2)),sMu(w,ps(n)))); thay=sHam('cos',[u]); }
        else if(le(n)){ G=sNhan(sMu(w,ps(m)),sMu(sTru(mot,w2),ps((n-1)/2))); thay=sHam('sin',[u]); }
        else { G=sNhan(sMu(w,ps(m)),sMu(sCong(mot,w2),ps(-(m+n)/2-1))); thay=sHam('tan',[u]); }
        const R3=sRaPT(sKhaiTrien(G),W)||sRaPT(G,W);
        if(R3){
          let F=tpHuuTi(R3,W,opt.khongAbs);
          if(F){
            F=sDung(F,b=>b===W?thay:undefined,a=>(a.t==='f'&&a.n==='atan'&&sKhoa(a.a[0])===sKhoa(w))?u:undefined);
            F=sNhanSo(F,pChia(h.c,L.t));
            if(kiemTP(F,E,x)) return F;
          }
        }
      }
    }
  }catch(e){ /* thử cách khác */ }
  return null;
}
// Nguyên hàm của S theo x. opt.khongAbs: viết log(u) thay cho log(abs(u)). Trả S hoặc null
function tichPhan(E,x,opt){
  opt=opt||{}; kiemHan();
  if(!E.length) return S0;
  if(!sChua(E,x)) return sNhan(E,sBien(x));
  let F=tpRieng(E,x,opt); if(F) return F;
  // từng số hạng, tách thừa số không phụ thuộc x
  const tungSoHang=EE=>{
    let kq=S0;
    for(const h of EE){
      const hang=taoH(h.c,h.f.filter(z=>!sChua([{c:P1,f:[[z[0],P1]]}],x))), phan=taoH(P1,h.f.filter(z=>sChua([{c:P1,f:[[z[0],P1]]}],x)));
      const G=phan.f.length?[phan]:S1;
      const f=phan.f.length?(tpRieng(G,x,opt)||tpNerdamer(G,x)):sBien(x);
      if(!f) return null;
      kq=sCong(kq,sNhan(hRaS(hang),f));
    }
    return kiemTP(kq,EE,x)?kq:null;
  };
  if(E.length>1||E[0].f.some(z=>!sChua([{c:P1,f:[[z[0],P1]]}],x))){ F=tungSoHang(E); if(F) return F; }
  const Ek=sKhaiTrien(E);
  if(sKhoa(Ek)!==sKhoa(E)){ F=tpRieng(Ek,x,opt)||tungSoHang(Ek); if(F) return F; }
  return tpNerdamer(E,x);
}

// =====================================================================================
// 9. PHƯƠNG TRÌNH VI PHÂN: đọc đề, tách tuyến tính, kiểm nghiệm
// =====================================================================================
// E (S) tuyến tính theo các biến `bien`? Trả {hs:[S hệ số], g: phần còn lại} hoặc null
function sTachTuyenTinh(E,bien){
  const co=X=>bien.some(b=>sChua(X,b));
  const hs=bien.map(()=>S0); let g=S0;
  for(const h of sKhaiTrien(E,co)){
    let idx=-1; const con=[];
    for(const z of h.f){
      const i=z[0].t==='v'?bien.indexOf(z[0].n):-1;
      if(i>=0){ if(idx>=0||!pBang(z[1],P1)) return null; idx=i; }
      else { if(co([{c:P1,f:[[z[0],P1]]}])) return null; con.push(z); }
    }
    const t=hRaS(taoH(h.c,con));
    if(idx<0) g=sCong(g,t); else hs[idx]=sCong(hs[idx],t);
  }
  return {hs:hs,g:g};
}
function tenDH(y,k){ return k?y+'_d'+k:y; }
// Đổi các cách viết đạo hàm của hàm y theo biến x (y', y'', diff(y,x,n), dy/dx) thành ký hiệu y_dN
function chuanHoaDH(s,y,x){
  s=s.replace(new RegExp('\\bdiff\\(\\s*'+y+'\\s*,\\s*'+x+'\\s*(?:,\\s*(\\d+)\\s*)?\\)','g'),(m,k)=>tenDH(y,k?parseInt(k,10):1));
  s=s.replace(new RegExp('\\bd\\^(\\d)\\s*'+y+'\\s*/\\s*d\\s*'+x+'\\^\\1','g'),(m,k)=>tenDH(y,parseInt(k,10)));
  s=s.replace(new RegExp('\\bd'+y+'\\s*/\\s*d'+x+'\\b','g'),tenDH(y,1));
  s=s.replace(new RegExp('\\b'+y+"('*)\\s*\\(\\s*"+x+'\\s*\\)','g'),(m,q)=>y+q);
  s=s.replace(new RegExp('\\b'+y+"('+)",'g'),(m,q)=>tenDH(y,q.length));
  return s;
}
function docPT(chuoi,y,x){
  let s=String(chuoi).replace(/[’′`]/g,"'").replace(/″/g,"''");
  if(!/^[A-Za-z]\w*$/.test(y)||!/^[A-Za-z]\w*$/.test(x)||x===y) throw new Error('Tên hàm/biến không hợp lệ');
  s=chuanHoaDH(s,y,x);
  if(s.indexOf("'")>=0) throw new Error('Cú pháp đạo hàm không hợp lệ');
  const ve=s.split('='); if(ve.length>2) throw new Error('Phương trình không hợp lệ');
  let E=docS(ve[0],true); if(ve.length===2) E=sTru(E,docS(ve[1],true));
  // dạng vi phân M*dx + N*dy = 0
  if(sChua(E,'d'+x)&&sChua(E,'d'+y)){
    const tt=sTachTuyenTinh(E,['d'+x,'d'+y]); if(!tt||tt.g.length) throw new Error('Dạng vi phân không hợp lệ');
    E=sCong(tt.hs[0],sNhan(tt.hs[1],sBien(tenDH(y,1))));
  }
  let cap=0; for(let k=1;k<=8;k++) if(sChua(E,tenDH(y,k))) cap=k;
  return {E:E,y:y,x:x,cap:cap};
}
function cacC(E){ return [...sCacBien(E)].filter(b=>/^C\d+$/.test(b)).sort((a,b)=>parseInt(a.slice(1),10)-parseInt(b.slice(1),10)); }
// Thế nghiệm hiện Y(x, C...) vào phương trình, kiểm số tại nhiều điểm và nhiều bộ hằng số
function kiemHien(pt,Y,duong){
  let D;
  try{ D=[Y]; for(let k=1;k<=pt.cap;k++) D.push(sDaoHam(D[k-1],pt.x)); }catch(e){ return false; }
  const Cs=cacC(Y), thamSo=[...sCacBien(pt.E)].filter(b=>b!==pt.x&&!/^.*_d\d$/.test(b)&&b!==pt.y);
  let dem=0;
  for(let lan=0;lan<80&&dem<6;lan++){
    const env={}; env[pt.x]=DIEM_THU[lan%DIEM_THU.length]*(0.85+0.3*ngauNhien());
    Cs.forEach(c=>{ env[c]=(lan%3===2?-1:1)*(0.3+2*ngauNhien()); });
    thamSo.forEach((b,i)=>{ env[b]=0.6+0.37*i; });
    let ok=true, thang=0;
    if(duong&&!(sGiaTri(duong,env)>0)) continue;
    for(let k=0;k<=pt.cap;k++){ const v=sGiaTri(D[k],env); if(!Number.isFinite(v)){ ok=false; break; } env[tenDH(pt.y,k)]=v; }
    if(!ok) continue;
    let r=0; for(const h of pt.E){ const v=sGiaTri([h],env); r+=v; thang+=Math.abs(v); }
    if(!Number.isFinite(r)) continue;
    if(Math.abs(r)>1e-9*(1+thang)) return false;
    dem++;
  }
  return dem>=(Cs.length?4:3);
}
// Kiểm nghiệm ẩn F(x,y) = hằng: F_x*A - F_y*B = 0 với phương trình A*y' + B = 0
function kiemAn(pt,F){
  const tt=sTachTuyenTinh(pt.E,[tenDH(pt.y,1)]); if(!tt) return false;
  let Fx,Fy; try{ Fx=sDaoHam(F,pt.x); Fy=sDaoHam(F,pt.y); }catch(e){ return false; }
  let dem=0, khac0=false;
  for(let lan=0;lan<120&&dem<6;lan++){
    const env={}; env[pt.x]=DIEM_THU[lan%DIEM_THU.length]*(0.85+0.3*ngauNhien()); env[pt.y]=DIEM_THU[(lan*5+3)%DIEM_THU.length]*(0.85+0.3*ngauNhien());
    const a=sGiaTri(Fx,env)*sGiaTri(tt.hs[0],env), b=sGiaTri(Fy,env)*sGiaTri(tt.g,env);
    if(!Number.isFinite(a)||!Number.isFinite(b)) continue;
    if(Math.abs(a-b)>1e-9*(1+Math.abs(a)+Math.abs(b))) return false;
    if(Math.abs(sGiaTri(Fy,env))>1e-9) khac0=true;
    dem++;
  }
  return dem>=4&&khac0;
}
function soGan0(E){ if(!E.length) return true; const v=sGiaTri(E,{}); if(!Number.isFinite(v)) throw new Error('Không tính được hằng số'); return Math.abs(v)<1e-13; }
const KS={k0:S0,k1:S1,cong:sCong,tru:sTru,nhan:(a,b)=>sKhaiTrien(sNhan(a,b)),chia:(a,b)=>sKhaiTrien(sChia(a,b)),la0:soGan0};
// Điều kiện đầu cho nghiệm hiện tuyến tính theo các hằng C: trả S đã thế hằng, hoặc null
function dkTuyenTinh(Y,x,dk){
  const Cs=cacC(Y); if(dk.length!==Cs.length) return null;
  const A=[], b=[], D=[Y];
  for(const d of dk){
    while(D.length<=d.k) D.push(sDaoHam(D[D.length-1],x));
    const tt=sTachTuyenTinh(sThay(D[d.k],x,d.x0),Cs); if(!tt) return null;
    A.push(tt.hs); b.push(sTru(d.v,tt.g));
  }
  const c=giaiHe(KS,A,b); if(!c) return null;
  const bang={}; Cs.forEach((n,i)=>{ bang[n]=c[i]; });
  return sDung(Y,n=>bang[n]);
}
function docDK(dieuKien,y){
  return (dieuKien||[]).map(d=>{
    const m=new RegExp('^\\s*'+y+"('*)\\s*\\((.*)\\)\\s*=(.*)$").exec(String(d).replace(/[’′`]/g,"'"));
    if(!m) throw new Error('Điều kiện không hợp lệ');
    const x0=docS(m[2],true), v=docS(m[3],true);
    if(cacC(x0).length||sCacBien(x0).size||sCacBien(v).size) throw new Error('Điều kiện phải là hằng số');
    return {k:m[1].length,x0:x0,v:v};
  });
}

// =====================================================================================
// 10. CÁC LỚP PHƯƠNG TRÌNH
// =====================================================================================
function chuoiDT(P,r){ return inS(docS(dtChuoi(P,r),false),true); }
function moTaNghiem(ho){
  return ho.map(h=>{
    const boi=h.k>1?' (bội '+h.k+')':'';
    if(h.loai==='thuc') return 'r = '+inPs(h.r)+boi;
    const can=inKR(h.D===1n?{a:h.r,b:P0}:{a:P0,b:h.r},h.D), a=h.a.n?inPs(h.a)+' ':'';
    return 'r = '+a+'± '+(h.loai==='phuc'?(can==='1'?'i':can+'*i'):can)+boi;
  }).join('; ');
}
// ---- Tuyến tính hệ số hằng P(D)y = f (và Euler–Cauchy sau khi đặt x = e^t khi euler=true) ----
function vpHsHang(pt,P,f,euler){
  const x=pt.x, n=P.length-1, phan=phanTich(P);
  if(phan.du.length) return null;
  const ho=hoNghiem(phan.nt); if(!ho) return null;
  const md=cheDo(x,euler), tn=inThuanNhat(ho,md), buoc=[];
  buoc.push((euler?'Đặt '+x+' = e^t, phương trình đặc trưng (theo r): ':'Phương trình đặc trưng: ')+chuoiDT(P,'r')+' = 0');
  buoc.push('Nghiệm đặc trưng: '+moTaNghiem(ho));
  const sTN=noiTong(tn.manh);
  let manhRieng=[];
  if(f.length){
    buoc.push('Nghiệm thuần nhất: '+pt.y+'_tn = '+sTN);
    const ep=sRaEP(f,x,euler), th=ep?epRaThuc(ncRieng(P,ep)):null;
    if(th){
      const m=epBoiCongHuong(P,ep);
      manhRieng=inThuc(th,md);
      buoc.push('Vế phải '+inS(f,true)+': tìm nghiệm riêng bằng phương pháp hệ số bất định'+(m?' (cộng hưởng: nhân thêm '+(euler?'ln('+x+')':x)+(m>1?'^'+m:'')+')':''));
    } else if(n===2&&!euler){
      // biến thiên hằng số
      const y1=thucRaS([tn.coSo[0]],md), y2=thucRaS([tn.coSo[1]],md);
      const D=tn.coSo[0].D>1n?tn.coSo[0].D:tn.coSo[1].D, K=truong(D);
      const d1=dhThuc(K,[tn.coSo[0]]), d2=dhThuc(K,[tn.coSo[1]]);
      const W0=K.tru(K.nhan(gt0Thuc(K,[tn.coSo[0]]),gt0Thuc(K,d2)),K.nhan(gt0Thuc(K,[tn.coSo[1]]),gt0Thuc(K,d1)));
      if(K.la0(W0)) return null;
      // 1/(a2*W) = e^((a1/a2)x)/(a2*W0)
      const nghW=sNhan(docS(inKR(K.chia(K.k1,K.nhan(W0,K.tuPs(P[2]))),D),false),sE(sNhanSo(sBien(x),pChia(P[1],P[2]))));
      const I1=sKhaiTrien(sDoi(sNhan(sNhan(y2,nghW),f)),X=>sChua(X,x)), I2=sKhaiTrien(sNhan(sNhan(y1,nghW),f),X=>sChua(X,x));
      const J1=tichPhan(I1,x), J2=J1?tichPhan(I2,x):null;
      if(!J1||!J2) return null;
      const yr=sCong(sKhaiTrien(sNhan(y1,J1)),sKhaiTrien(sNhan(y2,J2)));
      buoc.push('Vế phải '+inS(f,true)+' không thuộc dạng đặc biệt: dùng phương pháp biến thiên hằng số, '+pt.y+'_r = C1(x)*y1 + C2(x)*y2 với y1 = '+inS(y1,true)+', y2 = '+inS(y2,true));
      buoc.push("C1'(x) = "+inS(I1,true)+", C2'(x) = "+inS(I2,true)+' nên C1(x) = '+inS(J1,true)+', C2(x) = '+inS(J2,true));
      const sr=inS(yr,true);
      if(sr!=='0') manhRieng=sr.charAt(0)==='-'?[{am:true,s:sr.slice(1)}]:[{am:false,s:sr}];
    } else return null;
    buoc.push('Nghiệm riêng: '+pt.y+'_r = '+noiTong(manhRieng));
  }
  const s=noiTong(tn.manh.concat(manhRieng));
  buoc.push('Nghiệm tổng quát: '+pt.y+' = '+s);
  return {dang:'hien',Y:docS(s,true),s:s,buoc:buoc,
    loai:euler?'Phương trình Euler–Cauchy'+(f.length?' không thuần nhất':' thuần nhất'):'Tuyến tính cấp '+n+' hệ số hằng'+(f.length?' không thuần nhất':' thuần nhất')};
}
// ---- Euler–Cauchy: sum c_k x^(k+j) y^(k) = g ----
function vpEuler(pt,tt){
  const x=pt.x; let j=null; const c=[];
  for(let k=0;k<tt.hs.length;k++){
    const h=tt.hs[k]; if(!h.length){ c.push(P0); continue; }
    if(h.length!==1) return null;
    let mu=P0;
    if(h[0].f.length===1&&h[0].f[0][0].t==='v'&&h[0].f[0][0].n===x) mu=h[0].f[0][1]; else if(h[0].f.length) return null;
    const jj=pTru(mu,ps(k)); if(j===null) j=jj; else if(!pBang(j,jj)) return null;
    c.push(h[0].c);
  }
  if(j===null||!c[c.length-1].n) return null;
  // đa thức chỉ số: sum c_k r(r-1)...(r-k+1)
  let P=[];
  for(let k=0;k<c.length;k++){ let g=[P1]; for(let i=0;i<k;i++) g=dtNhan(TQ,g,[ps(-i),P1]); P=dtCong(TQ,P,dtNhanHs(TQ,g,c[k])); }
  if(P.length!==c.length) return null;
  const f=sKhaiTrien(sNhan(sDoi(tt.g),sMu(sBien(x),pDoi(j))),X=>sChua(X,x));
  return vpHsHang(pt,P,f,true);
}
// ---- Tuyến tính cấp 1: y' + p y = q. Trả {a,b}: y = C1*a + b ----
function giaiTT1(p,q,x,buoc,ten){
  const Pi=tichPhan(p,x,{khongAbs:true}); if(!Pi) return null;
  const mu=sE(Pi), nghMu=sMu(mu,PM1);
  let b=S0, J=S0;
  if(q.length){
    J=tichPhan(sKhaiTrien(sNhan(mu,q),X=>sChua(X,x)),x,{khongAbs:true}); if(!J) return null;
    b=sKhaiTrien(sNhan(J,nghMu));
  }
  if(buoc){
    buoc.push('Thừa số tích phân: mu = e^(∫p d'+x+') = '+inS(mu,true));
    buoc.push('(mu*'+ten+")' = mu*q nên mu*"+ten+' = ∫mu*q d'+x+' = '+(q.length?inS(J,true)+' + C1':'C1'));
  }
  return {a:nghMu,b:b};
}
function vpTuyenTinh1(pt,tt){
  const x=pt.x, p=sChia(tt.hs[0],tt.hs[1]), q=sChia(sDoi(tt.g),tt.hs[1]), buoc=[];
  buoc.push("Dạng tuyến tính cấp 1: "+pt.y+"' + p*"+pt.y+' = q với p = '+inS(p,true)+', q = '+inS(q,true));
  const r=giaiTT1(p,q,x,buoc,pt.y); if(!r) return null;
  const Y=sCong(sNhan(sBien('C1'),r.a),r.b);
  buoc.push('Nghiệm tổng quát: '+pt.y+' = '+inS(Y,true));
  return {dang:'hien',Y:Y,buoc:buoc,loai:'Tuyến tính cấp 1'};
}
// ---- Giải H(w) = R theo w. Trả {Y} hoặc {m,R} (w^m = R) hoặc null ----
function hapThuC(R){ // gộp hằng: 2*C1 -> C1, -C1 -> C1, C1*e^2 -> C1
  const laC=z=>z[0].t==='v'&&/^C\d+$/.test(z[0].n)&&z[1].d===1n&&z[1].n%2n!==0n;   // C1, 1/C1, C1^3 ... đều là hằng tuỳ ý
  const kq=R.map(h=>{
    const iC=h.f.findIndex(laC); if(iC<0) return h;
    const khac=h.f.filter((z,i)=>i!==iC), C=[h.f[iC][0],P1];
    if(khac.every(z=>!sCacBien([{c:P1,f:[z]}]).size)) return {c:P1,f:[C]};
    return R.length===1?taoH(P1,khac.concat([C])):h;
  });
  return sCong(kq,[]);
}
function nghichDao(H,w,R,opt){
  const mobius=(T)=>{
    const pt=sRaPT(sKhaiTrien(T),w)||sRaPT(T,w); if(!pt||pt.tu.length>2||pt.mau.length>2||pt.tu.length+pt.mau.length<3) return null;
    const a=pt.tu[1]||P0, b=pt.tu[0]||P0, c=pt.mau[1]||P0, d=pt.mau[0]||P0;
    if(b.n===0n&&R.length===1){ let Rn=sMu(R,PM1); if(opt.hapThu) Rn=hapThuC(Rn); return {Y:sChia(sSo(d),sTru(sNhanSo(Rn,a),sSo(c)))}; }
    return {Y:sChia(sTru(sNhanSo(R,d),sSo(b)),sTru(sSo(a),sNhanSo(R,c)))};
  };
  for(let lan=0;lan<12;lan++){
    if(opt.hapThu) R=hapThuC(R);
    const co=H.filter(h=>sChua([h],w)), khong=H.filter(h=>!sChua([h],w));
    if(khong.length) R=sTru(R,khong);
    if(co.length>1){ // gộp tổng các c*log(u) thành một log
      const laLog=h=>h.f.length===1&&h.f[0][0].t==='f'&&h.f[0][0].n==='log'&&pBang(h.f[0][1],P1);
      if(!co.every(laLog)) return mobius(co);
      const c0=co[0].c; let tich=S1, coAbs=false;
      for(const h of co){
        const e=pChia(h.c,c0); if(e.d!==1n) return null;
        let u=h.f[0][0].a[0];
        if(u.length===1&&pBang(u[0].c,P1)&&u[0].f.length===1&&u[0].f[0][0].t==='f'&&u[0].f[0][0].n==='abs'&&pBang(u[0].f[0][1],P1)){ u=u[0].f[0][0].a[0]; coAbs=true; }
        tich=sNhan(tich,sMu(u,e));
      }
      R=sKhaiTrien(sNhanSo(R,pChia(P1,c0)));
      H=sHam('log',[coAbs?sHam('abs',[tich]):tich]); continue;
    }
    if(co.length!==1) return null;
    const h=co[0], fw=h.f.filter(z=>sChua([{c:P1,f:[z]}],w)), fk=h.f.filter(z=>!sChua([{c:P1,f:[z]}],w));
    R=sKhaiTrien(sChia(R,hRaS(taoH(h.c,fk))));
    if(opt.hapThu) R=hapThuC(R);
    if(fw.length!==1) return mobius([{c:P1,f:fw}]);
    const a=fw[0][0], m=fw[0][1];
    if(!pBang(m,P1)){
      if(pBang(m,PM1)) R=sMu(R,PM1);
      else if(pBang(m,PNUA)&&a.t==='v') return {m:m,R:R};
      else if(pBang(m,PNUA)) R=sMu(R,P2);
      else if(a.t==='v'&&m.d===1n&&m.n>1n) return {m:m,R:R};
      else if(a.t==='v'&&m.d===1n&&m.n< -1n) return {m:pDoi(m),R:sMu(R,PM1)};
      else return null;
    }
    if(a.t==='v') return {Y:R};
    if(a.t==='s'){ H=a.e; continue; }
    if(a.t==='e'){ H=a.u; R=sHam('log',[R]); continue; }
    if(a.t!=='f') return null;
    let u=a.a[0];
    switch(a.n){
      case 'log': {
        let dau=1;
        if(u.length===1&&pBang(u[0].c,P1)&&u[0].f.length===1&&u[0].f[0][0].t==='f'&&u[0].f[0][0].n==='abs'&&pBang(u[0].f[0][1],P1)){
          u=u[0].f[0][0].a[0];
          if(!opt.hapThu){ const v=sGiaTri(u,opt.env||{}); if(!Number.isFinite(v)||v===0) return null; if(v<0) dau=-1; }
        }
        // log(abs(v)) trong R: với hằng tuỳ ý và hệ số nguyên thì dấu được gộp vào C1; với điều kiện đầu thì lấy dấu tại điểm đầu
        R=sCong(R.map(t=>{
          if(!(t.f.length===1&&t.f[0][0].t==='f'&&t.f[0][0].n==='log'&&pBang(t.f[0][1],P1))) return t;
          const g=t.f[0][0].a[0];
          if(!(g.length===1&&pBang(g[0].c,P1)&&g[0].f.length===1&&g[0].f[0][0].t==='f'&&g[0].f[0][0].n==='abs'&&pBang(g[0].f[0][1],P1))) return t;
          const v=g[0].f[0][0].a[0];
          if(opt.hapThu) return t.c.d===1n?sNhanSo(sHam('log',[v]),t.c)[0]:t;
          const gt=sGiaTri(v,opt.env||{}); if(!Number.isFinite(gt)||gt===0) return t;
          return sNhanSo(sHam('log',[gt>0?v:sDoi(v)]),t.c)[0];
        }),[]);
        if(opt.hapThu){ // e^(G + C1) -> C1*e^G
          const coC=R.filter(t=>cacC([t]).length), con=R.filter(t=>!cacC([t]).length);
          R=(coC.length===1&&sKhoa(coC)===sKhoa(sBien('C1')))?sNhan(sBien('C1'),sE(con)):sE(R);
        } else R=sE(R);
        if(dau<0) R=sDoi(R);
        H=u; continue;
      }
      case 'atan': R=sHam('tan',[R]); break;
      case 'tan': R=sHam('atan',[R]); break;
      case 'asin': R=sHam('sin',[R]); break;
      case 'sin': R=sHam('asin',[R]); break;
      case 'acos': R=sHam('cos',[R]); break;
      case 'cos': R=sHam('acos',[R]); break;
      default: return null;
    }
    H=u;
  }
  return null;
}
// Từ quan hệ H(w) = G + C1 dựng nghiệm; boc(S theo w) -> y; wTheoXY: biểu thức của w theo x,y (để in dạng ẩn)
function tuQuanHe(pt,H,w,G,boc,wTheoXY,buoc,loai){
  const dung=(R,opt)=>{
    const r=nghichDao(H,w,R,opt);
    if(r&&r.Y) return {dang:'hien',Y:boc.hien(r.Y)};
    if(r&&r.m) return {dang:'luyThua',m:r.m,R:boc.luyThua(r.R,r.m)};
    return null;
  };
  const C1=sBien('C1');
  let kq=dung(sCong(G,C1),{hapThu:true});
  if(kq&&kq.dang==='hien'&&!kiemHien(pt,kq.Y)) kq=null;
  if(kq&&kq.dang==='luyThua'&&!kiemHien(pt,sMu(kq.R,pChia(P1,kq.m)),kq.R)) kq=null;
  const An=sTru(sThay(H,w,wTheoXY),G);
  if(!kq) kq={dang:'an',F:An};
  kq.buoc=buoc; kq.loai=loai;
  // điều kiện đầu: C1 = H(w0) - G(x0)
  kq.dkDau=(x0,y0)=>{
    const c0=sThay(sThay(An,pt.x,x0),pt.y,y0), env={};
    env[pt.x]=sGiaTri(x0,{}); env[pt.y]=sGiaTri(y0,{}); env[w]=sGiaTri(sThay(sThay(wTheoXY,pt.x,x0),pt.y,y0),{});
    if(!Number.isFinite(sGiaTri(c0,{}))) return null;
    const r=kq.dang==='an'?null:dung(sCong(G,c0),{hapThu:false,env:env});
    return r||{dang:'an',F:An,c:c0};
  };
  return kq;
}
// ---- Tách biến: y' = g(x)*h(y) ----
function tachXY(F,x,y){
  const tach=E=>{
    if(E.length!==1) return null;
    let g=sSo(E[0].c), h=S1;
    for(const [a,m] of E[0].f){
      const A=[{c:P1,f:[[a,P1]]}], cx=sChua(A,x), cy=sChua(A,y);
      if(!cy) g=sNhan(g,sMu(A,m));
      else if(!cx) h=sNhan(h,sMu(A,m));
      else if(a.t==='e'){
        const ux=a.u.filter(t=>!sChua([t],y)), uy=a.u.filter(t=>!sChua([t],x)&&sChua([t],y));
        if(ux.length+uy.length!==a.u.length) return null;
        g=sNhan(g,sE(sNhanSo(ux,m))); h=sNhan(h,sE(sNhanSo(uy,m)));
      } else if(a.t==='s'){
        const r=tach(a.e); if(!r) return null;
        g=sNhan(g,sMu(r.g,m)); h=sNhan(h,sMu(r.h,m));
      } else return null;
    }
    return {g:g,h:h};
  };
  let r=tach(F);
  if(!r){
    // kiểm số tính tách được rồi tách bằng cách thế điểm
    let dem=0;
    for(let lan=0;lan<30&&dem<4;lan++){
      const e=(a,b)=>{ const env={}; env[x]=a; env[y]=b; return sGiaTri(F,env); };
      const x1=DIEM_THU[lan%7]*(0.8+0.4*ngauNhien()), x2=DIEM_THU[(lan+3)%7]*(0.8+0.4*ngauNhien()), y1=DIEM_THU[(lan+1)%7]*(0.8+0.4*ngauNhien()), y2=DIEM_THU[(lan+5)%7]*(0.8+0.4*ngauNhien());
      const p=e(x1,y1)*e(x2,y2), q=e(x1,y2)*e(x2,y1);
      if(!Number.isFinite(p)||!Number.isFinite(q)) continue;
      if(!ganNhau(p,q,1e-9)) return null;
      dem++;
    }
    if(dem<3) return null;
    const ung=[P0,P1,P2,PM1,PNUA,ps(3)];
    tim: for(const y0 of ung) for(const x0 of ung){
      try{
        const g=sThay(F,y,sSo(y0)), h0=sThay(F,x,sSo(x0)), c=sLaSo(sThay(h0,y,sSo(y0)));
        if(!c||c.n===0n) continue;
        r={g:g,h:sNhanSo(h0,pChia(P1,c))}; break tim;
      }catch(e){ /* điểm kỳ dị, thử điểm khác */ }
    }
    if(!r) return null;
  }
  if(bangSo(sNhan(r.g,r.h),F)!==true) return null;
  return r;
}
function vpTachBien(pt,F){
  const x=pt.x, y=pt.y, r=tachXY(F,x,y); if(!r||!r.h.length) return null;
  const nh=sMu(r.h,PM1);
  const H=tichPhan(sKhaiTrien(nh,()=>false),y), G=H?tichPhan(r.g,x):null;
  if(!H||!G) return null;
  const buoc=[pt.y+"' = ("+inS(r.g,true)+')*('+inS(r.h,true)+') là phương trình tách biến',
    'Tách biến: d'+y+'/('+inS(r.h,true)+') = ('+inS(r.g,true)+')*d'+x,
    'Lấy nguyên hàm hai vế: '+inS(H,true)+' = '+inS(G,true)+' + C1'];
  return tuQuanHe(pt,H,y,G,{hien:Y=>Y,luyThua:R=>R},sBien(y),buoc,'Tách biến');
}
// ---- Bernoulli: y' + p y = q y^n ----
function vpBernoulli(pt,F){
  const x=pt.x, y=pt.y, nhom=new Map();
  for(const h of sKhaiTrien(F)){
    let mu=P0; const con=[];
    for(const z of h.f){ if(z[0].t==='v'&&z[0].n===y) mu=z[1]; else if(sChua([{c:P1,f:[z]}],y)) return null; else con.push(z); }
    const k=inPs(mu), cu=nhom.get(k); nhom.set(k,{mu:mu,hs:sCong(cu?cu.hs:S0,hRaS(taoH(h.c,con)))});
  }
  if(nhom.size!==2||!nhom.has('1')) return null;
  const kia=[...nhom.values()].find(g=>!pBang(g.mu,P1)), n=kia.mu; if(n.n===0n) return null;
  const p=sDoi(nhom.get('1').hs), q=kia.hs, m=pTru(P1,n);
  const buoc=["Phương trình Bernoulli: "+y+"' + p*"+y+' = q*'+y+'^n với n = '+inPs(n)+', p = '+inS(p,true)+', q = '+inS(q,true),
    'Đặt z = '+y+'^('+inPs(m)+"): z' + ("+inS(sNhanSo(p,m),true)+')*z = '+inS(sNhanSo(q,m),true)];
  const r=giaiTT1(sNhanSo(p,m),sNhanSo(q,m),x,buoc,'z'); if(!r) return null;
  const z=sCong(sNhan(sBien('C1'),r.a),r.b);
  buoc.push('z = '+inS(z,true));
  const kq={buoc:buoc,loai:'Bernoulli'};
  const nm=pChia(P1,m);
  const dung=Z=>{
    if(m.d===1n&&(m.n===1n||m.n===-1n)) return {dang:'hien',Y:sMu(Z,nm)};
    return m.n>0n?{dang:'luyThua',m:m,R:Z}:{dang:'luyThua',m:pDoi(m),R:sMu(Z,PM1)};
  };
  const d=dung(z); if(!d) return null;
  Object.assign(kq,d);
  kq.dkDau=(x0,y0)=>{
    const Z=dkTuyenTinh(z,x,[{k:0,x0:x0,v:sMu(y0,m)}]); if(!Z) return null;
    return dung(Z);
  };
  return kq;
}
// ---- Đẳng cấp: y' = f(y/x) ----
function vpDangCap(pt,F){
  const x=pt.x, y=pt.y; let dem=0;
  for(let lan=0;lan<30&&dem<4;lan++){
    const env={}; env[x]=DIEM_THU[lan%7]*(0.8+0.4*ngauNhien()); env[y]=DIEM_THU[(lan+2)%7]*(0.8+0.4*ngauNhien());
    const t=0.5+2*ngauNhien(), a=sGiaTri(F,env); env[x]*=t; env[y]*=t; const b=sGiaTri(F,env);
    if(!Number.isFinite(a)||!Number.isFinite(b)) continue;
    if(!ganNhau(a,b,1e-9)) return null;
    dem++;
  }
  if(dem<3) return null;
  const w='u_'+y+'_', u=sBien(w);
  const f=sThay(sThay(F,x,S1),y,u), hieu=sTru(sKhaiTrien(f),u);
  if(!hieu.length) return null;
  const Phi=tichPhan(sMu(hieu,PM1),w); if(!Phi) return null;
  const G=sHam('log',[sBien(x)]);
  const buoc=[y+"' = f("+y+'/'+x+') là phương trình đẳng cấp; đặt '+y+' = u*'+x+" thì u'*"+x+' = f(u) - u = '+inS(sDung(hieu,n=>n===w?sBien('u'):undefined),true),
    'Tách biến: du/(f(u) - u) = d'+x+'/'+x+', suy ra '+inS(sDung(Phi,n=>n===w?sBien('u'):undefined),true)+' = ln('+x+') + C1, với u = '+y+'/'+x];
  return tuQuanHe(pt,Phi,w,G,{hien:Y=>sKhaiTrien(sNhan(sBien(x),Y),()=>false),luyThua:(R,m)=>sNhan(sMu(sBien(x),m),R)},sChia(sBien(y),sBien(x)),buoc,'Đẳng cấp (thuần nhất cấp 1)');
}
// ---- Toàn phần: M dx + N dy = 0 với dM/dy = dN/dx ----
function vpToanPhan(pt,A,B,F){
  const x=pt.x, y=pt.y, ung=[[B,A]];
  if(sLaSo(A)&&F.length===1){ // y' = tử/mẫu  ->  -tử dx + mẫu dy = 0
    const tu=hRaS(taoH(F[0].c,F[0].f.filter(z=>z[1].n>0n))), mau=hRaS(taoH(P1,F[0].f.filter(z=>z[1].n<0n).map(z=>[z[0],pDoi(z[1])])));
    if(sLaSo(mau)===null) ung.push([sDoi(tu),mau]);
  }
  for(const [M,N] of ung){
    let My,Nx; try{ My=sDaoHam(M,y); Nx=sDaoHam(N,x); }catch(e){ continue; }
    if(bangSo(My,Nx)!==true) continue;
    const P1x=tichPhan(M,x); if(!P1x) continue;
    const con=sKhaiTrien(sTru(N,sDaoHam(P1x,y)));
    let g=S0;
    if(con.length){
      let c0=null;
      for(const x0 of [P0,P1,P2,PNUA]){ try{ const t=sThay(con,x,sSo(x0)); if(bangSo(con,t)===true){ c0=t; break; } }catch(e){ /* thử điểm khác */ } }
      if(!c0){ if(sChua(con,x)) continue; c0=con; }
      g=tichPhan(c0,y); if(!g) continue;
    }
    const Phi=sCong(P1x,g);
    if(!kiemAn(pt,Phi)) continue;
    const buoc=['M = '+inS(M,true)+', N = '+inS(N,true)+'; dM/d'+y+' = dN/d'+x+' = '+inS(My,true)+' nên là phương trình vi phân toàn phần',
      'F = ∫M d'+x+' + g('+y+') = '+inS(P1x,true)+' + g('+y+"), với g'("+y+') = N - dF/d'+y+' = '+inS(con,true),
      'Tích phân tổng quát: '+inS(Phi,true)+' = C1'];
    return {dang:'an',F:Phi,buoc:buoc,loai:'Vi phân toàn phần',
      dkDau:(x0,y0)=>({dang:'an',F:Phi,c:sThay(sThay(Phi,x,x0),y,y0)})};
  }
  return null;
}
// ---- Điều phối ----
function giaiVP0(ptChuoi,tenHam,tenBien,dieuKien){
  const y=tenHam||'y', x=tenBien||'x', pt=docPT(ptChuoi,y,x), n=pt.cap;
  if(n<1||n>6) return null;
  const dk=docDK(dieuKien,y);
  const dh=[]; for(let k=0;k<=n;k++) dh.push(tenDH(y,k));
  const tt=sTachTuyenTinh(pt.E,dh);
  let kq=null;
  const thu=f=>{ if(kq) return; kiemHan(); try{ kq=f(); }catch(e){ kq=null; } };
  if(tt&&tt.hs[n].length){
    const P=tt.hs.map(sLaSo);
    if(P.every(c=>c!==null)&&!cacC(tt.g).length) thu(()=>vpHsHang(pt,P,sDoi(tt.g),false));
    else if(n>=2) thu(()=>vpEuler(pt,tt));
  }
  if(!kq&&n===1){
    const t1=sTachTuyenTinh(pt.E,[dh[1]]);
    if(t1&&t1.hs[0].length){
      const A=t1.hs[0], B=t1.g, F=sChia(sDoi(B),A);
      if(tt&&tt.g.length) thu(()=>vpTuyenTinh1(pt,tt));
      thu(()=>vpTachBien(pt,F));
      if(tt) thu(()=>vpTuyenTinh1(pt,tt));
      thu(()=>vpBernoulli(pt,F));
      if(!kq){ // đẳng cấp và toàn phần: ưu tiên nghiệm hiện, nếu cùng là nghiệm ẩn thì lấy dạng toàn phần
        let k1=null, k2=null;
        try{ k1=vpDangCap(pt,F); }catch(e){ k1=null; }
        if(!k1||k1.dang==='an'){ try{ k2=vpToanPhan(pt,A,B,F); }catch(e){ k2=null; } }
        kq=k2||k1;
      }
    }
  }
  if(!kq) return null;
  // điều kiện đầu
  if(dk.length){
    let moi=null;
    if(kq.dang==='hien') { const Y=dkTuyenTinh(kq.Y,x,dk); if(Y) moi={dang:'hien',Y:Y}; }
    if(!moi&&kq.dang==='luyThua'&&dk.length===1&&dk[0].k===0){ const R=dkTuyenTinh(kq.R,x,[{k:0,x0:dk[0].x0,v:sMu(dk[0].v,kq.m)}]); if(R) moi={dang:'luyThua',m:kq.m,R:R}; }
    if(!moi&&kq.dkDau&&dk.length===1&&dk[0].k===0) moi=kq.dkDau(dk[0].x0,dk[0].v);
    if(!moi) return null;
    moi.buoc=kq.buoc.slice(); moi.loai=kq.loai; moi.coDK=true; kq=moi;
  }
  // in và TỰ KIỂM trên chính chuỗi kết quả
  let s;
  if(kq.dang==='hien'){
    s=(kq.s&&!kq.coDK)?kq.s:inS(kq.Y,true);
    const Y=docS(s,true);
    if(!kiemHien(pt,Y)) return null;
    for(const d of dk){ let D=Y; for(let k=0;k<d.k;k++) D=sDaoHam(D,x); if(!ganNhau(sGiaTri(sThay(D,x,d.x0),{}),sGiaTri(d.v,{}),1e-9)) return null; }
    s=y+' = '+s;
  } else if(kq.dang==='luyThua'){
    const sR=inS(kq.R,true), R=docS(sR,true), Y=sMu(R,pChia(P1,kq.m));
    if(!kiemHien(pt,Y,R)) return null;
    for(const d of dk){ const v=sGiaTri(d.v,{}); if(!ganNhau(sGiaTri(sThay(R,x,d.x0),{}),Math.pow(v,pSo(kq.m)),1e-9)) return null; }
    s=(pBang(kq.m,PNUA)?'sqrt('+y+')':(kq.m.d===1n?y+'^'+kq.m.n:y+'^('+inPs(kq.m)+')'))+' = '+sR;
  } else {
    // chuẩn hoá: hệ số nguyên nguyên tố cùng nhau, số hạng đầu dương (hằng C1 tuỳ ý nên được phép nhân hằng)
    let g=0n, l=1n; for(const h of kq.F){ g=ucln(g,h.c.n); l=l*h.c.d/ucln(l,h.c.d); }
    if(g!==0n){ let k=ps(l,g); if(sXep(kq.F)[0].c.n<0n) k=pDoi(k); if(!pBang(k,P1)){ kq.F=sNhanSo(kq.F,k); if(kq.c) kq.c=sNhanSo(kq.c,k); } }
    const sF=inS(kq.F,true), Fd=docS(sF,true);
    if(!kiemAn(pt,Fd)) return null;
    let sc='C1';
    if(kq.c){ sc=inS(kq.c,true); const d=dk[0]; if(!ganNhau(sGiaTri(sThay(sThay(Fd,x,d.x0),y,d.v),{}),sGiaTri(docS(sc,true),{}),1e-9)) return null; }
    s=sF+' = '+sc;
  }
  const buoc=kq.buoc.slice();
  if(!dk.length&&buoc[buoc.length-1].indexOf(s)<0&&buoc[buoc.length-1].indexOf('Tích phân tổng quát')<0) buoc.push((kq.dang==='an'?'Tích phân tổng quát: ':'Nghiệm tổng quát: ')+s);
  if(dk.length) buoc.push('Thay điều kiện '+dieuKien.join(', ')+': '+s);
  return {s:s,loai:kq.loai+(dk.length?' (bài toán giá trị đầu)':''),buoc:buoc};
}
function giaiVP(ptChuoi,tenHam,tenBien,dieuKien,hanMs){
  try{ datHan(hanMs); return giaiVP0(ptChuoi,tenHam,tenBien,dieuKien); }catch(e){ return null; }
}

// =====================================================================================
// 11. BIẾN ĐỔI LAPLACE
// =====================================================================================
function sCoHam(E,ten){
  const atom=a=>a.t==='f'?(ten.indexOf(a.n)>=0||a.a.some(x=>sCoHam(x,ten))):(a.t==='e'?sCoHam(a.u,ten):(a.t==='s'?sCoHam(a.e,ten):(a.t==='p'?(sCoHam(a.b,ten)||sCoHam(a.m,ten)):false)));
  return E.some(h=>h.f.some(x=>atom(x[0])));
}
function duongTruoc(ds){ if(ds.length>1&&ds[0].am){ const j=ds.findIndex(x=>!x.am); if(j>0){ ds=ds.slice(); ds.unshift(ds.splice(j,1)[0]); } } return ds; }
function treSo(a){ return pSo(a.r)+pSo(a.p)*Math.PI; }
function treS(a){ return sCong(sSo(a.r),sNhanSo(sBien('pi'),a.p)); }
// Ảnh Laplace của danh sách số hạng thực hữu tỉ: trả phân thức {tu,mau} trên Q
function laplaceThuc(ds){
  let R={tu:[],mau:[P1]};
  for(const t of ds){
    const k=t.k, a=t.al.a, c=pNhan(t.c.a,ps(giaiThua(k)));
    if(t.D!==1n||t.c.b.n||t.al.b.n||(t.be&&t.be.b.n)) return null;
    if(!t.tg){ R=ptCong(R,ptTao([c],dtMu(TQ,[pDoi(a),P1],k+1))); continue; }
    const b=t.be.a, z=dtMu(KI,[KI.tao(pDoi(a),b),KI.k1],k+1);          // (s - a + i b)^(k+1)
    const tu=z.map(x=>pNhan(c,t.tg===1?x.a:x.b));
    R=ptCong(R,ptTao(tu,dtMu(TQ,[pCong(pNhan(a,a),pNhan(b,b)),pNhan(ps(-2),a),P1],k+1)));
  }
  return R;
}
// In phân thức hữu tỉ gọn: hằng * tử / (các nhân tử mẫu). Trả {am,s}
function inPT(R,s){
  if(!R.tu.length) return {am:false,s:'0'};
  const nguyenTo=p=>{ let l=1n, g=0n; for(const c of p) l=l*c.d/ucln(l,c.d); for(const c of p) g=ucln(g,c.n*(l/c.d)); let k=ps(g,l); if(p[p.length-1].n<0n) k=pDoi(k); return {k:k,p:p.map(c=>pChia(c,k))}; };
  const dt=p=>inS(docS(dtChuoi(p,s),false),true);
  const N=nguyenTo(R.tu); let K=N.k; const M=[];
  const pt=phanTich(R.mau);
  for(const u of pt.nt.concat(pt.du)){
    const q=nguyenTo(u.p); K=pChia(K,pMuNguyen(q.k,u.k));
    const don=q.p.length===2&&q.p[0].n===0n&&pBang(q.p[1],P1);
    M.push({s:(don?s:'('+dt(q.p)+')')+(u.k>1?'^'+u.k:''),bac:q.p.length,don:don});
  }
  M.sort((x,y)=>(y.don-x.don)||(x.bac-y.bac));
  const am=K.n<0n, kn=am?-K.n:K.n, mau=M.map(x=>x.s); if(K.d!==1n) mau.unshift(String(K.d));
  const laMot=N.p.length===1; let tu;
  if(laMot) tu=String(kn);
  else { const ns=dt(N.p), nhieu=ns.indexOf(' ')>=0; tu=kn===1n?((nhieu&&mau.length)?'('+ns+')':ns):kn+'*'+(nhieu?'('+ns+')':ns); }
  return {am:am,tu:tu,mau:mau.length===1?mau[0]:(mau.length>1?'('+mau.join('*')+')':''),s:tu+(mau.length===1?'/'+mau[0]:(mau.length>1?'/('+mau.join('*')+')':''))};
}
function laplace0(fChuoi,t,s){
  t=t||'t'; s=s||'s';
  let E=docS(String(fChuoi),true);
  if(sChua(E,s)&&s!==t) return null;
  const dacBiet=['heaviside','dirac'];
  E=sKhaiTrien(E,X=>sCoHam(X,dacBiet));
  const kq=new Map();   // khoá trễ -> {a, R}
  const them=(a,R)=>{ const k=treKhoa(a), cu=kq.get(k); kq.set(k,{a:a,R:cu?ptCong(cu.R,R):R}); };
  for(const h of E){
    let a={r:P0,p:P0}, dirac=false, coBac=false; const con=[];
    for(const z of h.f){
      const at=z[0];
      if(at.t==='f'&&dacBiet.indexOf(at.n)>=0){
        if(z[1].d!==1n||z[1].n<1n||(at.n==='dirac'&&(z[1].n!==1n||dirac))) return null;
        const L=sTuyenTinh1(at.a[0],t); if(!L||L.tp.n||L.t.n<=0n) return null;
        const a2={r:pChia(pDoi(L.o),L.t),p:pChia(pDoi(L.p),L.t)};
        if(at.n==='dirac'){
          if(treSo(a2)<0) { dirac='khong'; continue; }
          if(!pBang(L.t,P1)) return null;
          if(coBac&&treSo(a2)<=treSo(a)+1e-12) return null;
          dirac=true; a=a2;
        } else {
          if(dirac===true){ if(treSo(a2)>=treSo(a)-1e-12) return null; continue; }
          coBac=true; if(treSo(a2)>treSo(a)) a=a2;
        }
      } else { if(sCoHam([{c:P1,f:[[at,P1]]}],dacBiet)) return null; con.push(z); }
    }
    if(dirac==='khong') continue;
    let g=hRaS(taoH(h.c,con));
    if(treSo(a)!==0) g=sThay(g,t,sCong(sBien(t),treS(a)));
    const ep=sRaEP(g,t,false); if(!ep) return null;
    if(dirac){
      let v=KI.k0; for(const z of ep.values()) v=KI.cong(v,z.p[0]);
      if(v.b.n) return null;
      them(a,{tu:v.a.n?[v.a]:[],mau:[P1]});
    } else {
      const th=epRaThuc(ep); if(!th) return null;
      const R=laplaceThuc(th); if(!R) return null;
      them(a,R);
    }
  }
  const ds=[...kq.values()].filter(u=>u.R.tu.length).sort((u,v)=>treSo(u.a)-treSo(v.a)), manh=[];
  for(const u of ds){
    const f=inPT(u.R,s);
    if(treSo(u.a)===0){ manh.push(f); continue; }
    const mu='e^('+inS(sDoi(sNhan(treS(u.a),sBien(s))),true)+')';
    manh.push({am:f.am,s:(f.tu==='1'?mu:(/^\d+$/.test(f.tu)?f.tu+'*'+mu:mu+'*'+f.tu))+(f.mau?'/'+f.mau:'')});
  }
  return noiTong(duongTruoc(manh));
}
function laplace(fChuoi,t,s,hanMs){ try{ datHan(hanMs); return laplace0(fChuoi,t,s); }catch(e){ return null; } }
// Biến đổi ngược của một phân thức hữu tỉ thực sự (bậc tử < bậc mẫu): trả danh sách số hạng thực, hoặc null
function nguocPT(tu,mau){
  const pt=phanTich(mau); if(pt.du.length) return null;
  const ho=hoNghiem(pt.nt); if(!ho) return null;
  const ds=[];
  for(const {h,N} of tachPT(tu,mau,ho)){
    if(h.loai==='thuc'){
      const c=dtDich(TQ,N,h.r), al={a:h.r,b:P0};
      for(let j=0;j<c.length&&j<h.k;j++) if(c[j].n) ds.push({c:{a:pChia(c[j],ps(giaiThua(h.k-j-1))),b:P0},D:1n,k:h.k-j-1,al:al,be:null,tg:0});
      continue;
    }
    const phuc=h.loai==='phuc', K=truong(phuc?-h.D:h.D), lam=K.tao(h.a,h.r);
    const n=dtDich(K,N.map(K.tuPs),lam), del=K.tao(P0,pNhan(P2,h.r)), ndel=K.nghich(del);
    let luy=K.k1; for(let i=0;i<h.k;i++) luy=K.nhan(luy,ndel);      // del^(-k)
    const heSo=[]; // binom(-k,i)*del^(-k-i)
    let bn=P1;
    for(let i=0;i<h.k;i++){ heSo.push(K.nhan(K.tuPs(bn),luy)); luy=K.nhan(luy,ndel); bn=pNhan(bn,ps(-(h.k+i),i+1)); }
    for(let j=0;j<h.k;j++){
      let g=K.k0; for(let i=0;i<=j;i++) if(n[j-i]) g=K.cong(g,K.nhan(n[j-i],heSo[i]));
      if(K.la0(g)) continue;
      const m=h.k-j-1, c=K.nhan(g,K.tuPs(ps(1n,giaiThua(m))));
      if(phuc){
        const al={a:h.a,b:P0}, be=h.D===1n?{a:h.r,b:P0}:{a:P0,b:h.r};
        if(c.a.n) ds.push({c:{a:pNhan(P2,c.a),b:P0},D:h.D,k:m,al:al,be:be,tg:1});
        if(c.b.n) ds.push({c:h.D===1n?{a:pNhan(ps(-2),c.b),b:P0}:{a:P0,b:pNhan(ps(-2),c.b)},D:h.D,k:m,al:al,be:be,tg:2});
      } else {
        ds.push({c:c,D:h.D,k:m,al:{a:h.a,b:h.r},be:null,tg:0});
        ds.push({c:{a:c.a,b:pDoi(c.b)},D:h.D,k:m,al:{a:h.a,b:pDoi(h.r)},be:null,tg:0});
      }
    }
  }
  return ds;
}
// Giá trị số của ảnh Laplace của các số hạng thực tại s (để tự kiểm)
function laplaceSo(ds,s){
  let tong=0;
  for(const t of ds){
    const cd=Math.sqrt(Number(t.D)), c=pSo(t.c.a)+pSo(t.c.b)*cd, al=pSo(t.al.a)+pSo(t.al.b)*cd, be=t.tg?pSo(t.be.a)+pSo(t.be.b)*cd:0;
    // k!/(s - al - i be)^(k+1)
    let re=1, im=0; const x=s-al, y=-be, m=x*x+y*y;
    for(let i=0;i<=t.k;i++){ const a=(re*x+im*y)/m, b=(im*x-re*y)/m; re=a; im=b; }
    tong+=c*Number(giaiThua(t.k))*(t.tg===2?im:re);
  }
  return tong;
}
function laplaceNguoc0(FChuoi,s,t){
  s=s||'s'; t=t||'t';
  const E=docS(String(FChuoi),true), M=sRaPTMu(E,s); if(!M) return null;
  const ds=[...M.values()].sort((u,v)=>treSo(u.a)-treSo(v.a)), manh=[];
  for(const u of ds){
    const a=treSo(u.a); if(a<0) return null;
    const [q,r]=dtChiaDu(TQ,u.R.tu,u.R.mau); if(q.length>1) return null;
    const th=r.length?nguocPT(r,u.R.mau):[]; if(!th) return null;
    // tự kiểm: L{kết quả}(s) = F(s) tại vài điểm
    let s0=1; for(const x of th) s0=Math.max(s0,pSo(x.al.a)+Math.abs(pSo(x.al.b))*Math.sqrt(Number(x.D))+1);
    for(const ds2 of [1.3,2.9,6.1]){ const sv=s0+ds2, v1=ptGiaTri(u.R,sv), v2=laplaceSo(th,sv)+(q.length?pSo(q[0]):0); if(!ganNhau(v1,v2,1e-9)) return null; }
    const as=a?inS(treS(u.a),true):'', bien=a?t+' - '+(laDon(as)?as:'('+as+')'):t;
    if(q.length){ const d=donThuc({a:q[0],b:P0},1n,['dirac('+bien+')'],[]); manh.push(d); }
    const p=inThuc(th,cheDo(bien,false,true));
    if(!a) p.forEach(x=>manh.push(x));
    else if(p.length===1) manh.push({am:p[0].am,s:(p[0].s==='1'?'':p[0].s+'*')+'heaviside('+bien+')'});
    else if(p.length>1) manh.push({am:false,s:'('+noiTong(p)+')*heaviside('+bien+')'});
  }
  return noiTong(duongTruoc(manh));
}
function laplaceNguoc(FChuoi,s,t,hanMs){ try{ datHan(hanMs); return laplaceNguoc0(FChuoi,s,t); }catch(e){ return null; } }

// =====================================================================================
// 12. HỆ VI PHÂN TUYẾN TÍNH CẤP 1 HỆ SỐ HẰNG  X' = A X + f(t)
// =====================================================================================
// Giải hệ tuyến tính tổng quát trên trường K: trả {x0 (nghiệm riêng, ẩn tự do = 0), nhan:[cơ sở không gian nghiệm thuần nhất]} hoặc null nếu vô nghiệm
function giaiHeTQ(K,A,b){
  const m=A.length, n=m?A[0].length:0; A=A.map((r,i)=>r.concat([b[i]]));
  const truc=[]; let h=0;
  for(let c=0;c<n&&h<m;c++){
    let p=h; while(p<m&&K.la0(A[p][c])) p++; if(p===m) continue;
    [A[h],A[p]]=[A[p],A[h]];
    const iv=K.chia(K.k1,A[h][c]); A[h]=A[h].map(x=>K.nhan(x,iv));
    for(let r=0;r<m;r++) if(r!==h&&!K.la0(A[r][c])){ const f=A[r][c]; A[r]=A[r].map((x,j)=>K.tru(x,K.nhan(f,A[h][j]))); }
    truc.push(c); h++;
  }
  for(let r=h;r<m;r++) if(!K.la0(A[r][n])) return null;
  const x0=new Array(n).fill(K.k0); truc.forEach((c,r)=>{ x0[c]=A[r][n]; });
  const nhan=[];
  for(let c=0;c<n;c++) if(truc.indexOf(c)<0){ const v=new Array(n).fill(K.k0); v[c]=K.k1; truc.forEach((pc,r)=>{ v[pc]=K.doi(A[r][c]); }); nhan.push(v); }
  return {x0:x0,nhan:nhan};
}
// Đa thức đặc trưng det(λI - A) (Faddeev–LeVerrier), bậc thấp trước
function daThucDacTrung(A){
  const n=A.length, c=new Array(n+1).fill(P0); c[n]=P1;
  let M=A.map((r,i)=>r.map((x,j)=>i===j?P1:P0));
  for(let k=1;k<=n;k++){
    const AM=A.map(r=>M[0].map((_,j)=>r.reduce((s,x,l)=>pCong(s,pNhan(x,M[l][j])),P0)));
    let tr=P0; for(let i=0;i<n;i++) tr=pCong(tr,AM[i][i]);
    c[n-k]=pChia(pDoi(tr),ps(k));
    M=AM.map((r,i)=>r.map((x,j)=>i===j?pCong(x,c[n-k]):x));
  }
  return c;
}
function heVP0(dsPt,dsHam,tenBien,dieuKien){
  const t=tenBien||'t', n=dsHam.length;
  if(n<2||n>4||dsPt.length!==n) return null;
  for(const f of dsHam) if(!/^[A-Za-z]\w*$/.test(f)||f===t) return null;
  const E=dsPt.map(c=>{
    let s=String(c).replace(/[’′`]/g,"'");
    for(const f of dsHam) s=chuanHoaDH(s,f,t);
    if(s.indexOf("'")>=0) throw new Error('Cú pháp đạo hàm không hợp lệ');
    const ve=s.split('='); if(ve.length!==2) throw new Error('Phương trình không hợp lệ');
    return sTru(docS(ve[0],true),docS(ve[1],true));
  });
  const bien=dsHam.concat(dsHam.map(f=>tenDH(f,1)));
  for(const e of E) for(const f of dsHam) for(let k=2;k<=4;k++) if(sChua(e,tenDH(f,k))) return null;
  const Md=[], A0=[], g=[];
  for(const e of E){
    const tt=sTachTuyenTinh(e,bien); if(!tt) return null;
    const hs=tt.hs.map(sLaSo); if(hs.some(x=>x===null)) return null;
    A0.push(hs.slice(0,n)); Md.push(hs.slice(n)); g.push(tt.g);
  }
  // X' = -Md^(-1) A0 X - Md^(-1) g
  const nghich=[]; for(let j=0;j<n;j++){ const cot=giaiHe(TQ,Md,Md.map((_,i)=>i===j?P1:P0)); if(!cot) return null; nghich.push(cot); }  // nghich[j][i] = (Md^-1)[i][j]
  const A=[], f=[];
  for(let i=0;i<n;i++){
    A.push(dsHam.map((_,j)=>{ let s=P0; for(let k=0;k<n;k++) s=pTru(s,pNhan(nghich[k][i],A0[k][j])); return s; }));
    let fi=S0; for(let k=0;k<n;k++) fi=sTru(fi,sNhanSo(g[k],nghich[k][i])); f.push(fi);
  }
  const P=daThucDacTrung(A), phan=phanTich(P); if(phan.du.length) return null;
  const ho=hoNghiem(phan.nt); if(!ho) return null;
  const md=cheDo(t), phi=inThuanNhat(ho,md).coSo;
  let D=1n; for(const x of phi) if(x.D!==1n){ if(D!==1n&&D!==x.D) return null; D=x.D; }
  const K=truong(D);
  const khoa=x=>[x.k,x.tg,inPs(x.al.a),inPs(x.al.b),x.tg?inPs(x.be.a)+','+inPs(x.be.b):''].join(';');
  const viTri=new Map(); phi.forEach((x,j)=>viTri.set(khoa(x),j));
  const Dm=phi.map(()=>new Array(n).fill(K.k0));
  phi.forEach((x,j)=>{ for(const d of dhThuc(K,[x])){ const l=viTri.get(khoa(d)); if(l===undefined) throw new Error('Cơ sở không đóng'); Dm[j][l]=K.cong(Dm[j][l],d.c); } });
  // ẩn V[i][j] (X_i = sum_j V[i][j]*phi_j), đánh số để hàng của hàm đầu tiên là ẩn tự do
  const cs=(i,j)=>(n-1-i)*n+j, hang=[];
  for(let i=0;i<n;i++) for(let l=0;l<n;l++){
    const r=new Array(n*n).fill(K.k0);
    for(let j=0;j<n;j++) r[cs(i,j)]=K.cong(r[cs(i,j)],Dm[j][l]);
    for(let m=0;m<n;m++) r[cs(m,l)]=K.tru(r[cs(m,l)],K.tuPs(A[i][m]));
    hang.push(r);
  }
  const kg=giaiHeTQ(K,hang,hang.map(()=>K.k0)); if(!kg||kg.nhan.length!==n) return null;
  const coSo=kg.nhan.map(v=>{ let l=1n; for(const x of v){ l=l*x.a.d/ucln(l,x.a.d); l=l*x.b.d/ucln(l,x.b.d); } const k=K.tuPs(ps(l)); return v.map(x=>K.nhan(x,k)); });
  coSo.reverse(); // ẩn tự do của hàm đầu tiên -> C1, C2 theo thứ tự cơ sở
  coSo.sort((u,v)=>{ const iu=u.findIndex((x,idx)=>idx>=(n-1)*n&&!K.la0(x)), iv=v.findIndex((x,idx)=>idx>=(n-1)*n&&!K.la0(x)); return (iu<0?99:iu)-(iv<0?99:iv); });
  // nghiệm riêng: với mỗi λ của vế phải, tìm vectơ đa thức P(t): P' + λP - AP = F
  const fEP=f.map(x=>x.length?sRaEP(x,t,false):new Map()); if(fEP.some(x=>!x)) return null;
  const XP=dsHam.map(()=>new Map()), PK=P.map(KI.tuPs), daXet=new Set();
  for(const ep of fEP) for(const z of ep.values()){
    const kh=epKhoa(z.lam); if(daXet.has(kh)) continue; daXet.add(kh);
    const c=dtDich(KI,PK,z.lam); let m=0; while(KI.la0(c[m])) m++;
    let dq=0; const F=fEP.map(e=>{ const u=e.get(kh); if(u) dq=Math.max(dq,u.p.length-1); return u?u.p:[]; });
    const Dg=dq+m, soAn=n*(Dg+1), hs=[], vp=[];
    for(let d=0;d<=Dg;d++) for(let i=0;i<n;i++){
      const r=new Array(soAn).fill(KI.k0);
      if(d<Dg) r[(d+1)*n+i]=KI.tuPs(ps(d+1));
      r[d*n+i]=KI.cong(r[d*n+i],z.lam);
      for(let q=0;q<n;q++) r[d*n+q]=KI.tru(r[d*n+q],KI.tuPs(A[i][q]));
      hs.push(r); vp.push(F[i][d]||KI.k0);
    }
    const ng=giaiHeTQ(KI,hs,vp); if(!ng) return null;
    for(let i=0;i<n;i++){ const p=[]; for(let d=0;d<=Dg;d++) p.push(ng.x0[d*n+i]); epThem(XP[i],z.lam,p); }
  }
  let X=[];
  for(let i=0;i<n;i++){
    const r=epRaThuc(XP[i]); if(!r) return null;
    let Xi=thucRaS(r,md);
    for(let q=n-1;q>=0;q--){
      const ds=phi.map((x,j)=>{ const c=coSo[q][cs(i,j)]; return Object.assign({},x,{c:c,D:(c.b.n||x.D!==1n)?D:1n}); }).filter(x=>!K.la0(x.c));
      if(ds.length) Xi=sCong(sNhan(sBien('C'+(q+1)),thucRaS(ds,md)),Xi);
    }
    X.push(Xi);
  }
  const buoc=['Viết hệ dạng X\' = A*X + f('+t+') với A = ['+A.map(r=>'['+r.map(inPs).join(', ')+']').join(', ')+']',
    'Phương trình đặc trưng det(A - r*I) = 0: '+chuoiDT(P,'r')+' = 0','Trị riêng: '+moTaNghiem(ho),
    'Nghiệm tổng quát: '+dsHam.map((h,i)=>h+' = '+inS(X[i],true)).join('; ')];
  // điều kiện đầu
  const dk=(dieuKien||[]).map(d=>{
    const m=/^\s*([A-Za-z]\w*)\s*\((.*)\)\s*=(.*)$/.exec(String(d)); if(!m||dsHam.indexOf(m[1])<0) throw new Error('Điều kiện không hợp lệ');
    const x0=docS(m[2],true), v=docS(m[3],true); if(sCacBien(x0).size||sCacBien(v).size) throw new Error('Điều kiện phải là hằng số');
    return {i:dsHam.indexOf(m[1]),x0:x0,v:v};
  });
  if(dk.length){
    const Cs=[]; for(let q=1;q<=n;q++) Cs.push('C'+q);
    if(dk.length!==n) return null;
    const Am=[], bm=[];
    for(const d of dk){ const tt=sTachTuyenTinh(sThay(X[d.i],t,d.x0),Cs); if(!tt) return null; Am.push(tt.hs); bm.push(sTru(d.v,tt.g)); }
    const c=giaiHe(KS,Am,bm); if(!c) return null;
    const bang={}; Cs.forEach((nm,i)=>{ bang[nm]=c[i]; });
    X=X.map(Xi=>sDung(Xi,nm=>bang[nm]));
  }
  // in và tự kiểm trên chuỗi kết quả
  const chuoi=X.map(Xi=>inS(Xi,true)), Xd=chuoi.map(c=>docS(c,true)), dX=Xd.map(Xi=>sDaoHam(Xi,t));
  const Cs=[...new Set([].concat(...Xd.map(cacC)))]; let dem=0;
  for(let lan=0;lan<60&&dem<5;lan++){
    const env={}; env[t]=DIEM_THU[lan%DIEM_THU.length]*(0.85+0.3*ngauNhien()); Cs.forEach(cn=>{ env[cn]=(lan%3===2?-1:1)*(0.3+2*ngauNhien()); });
    const v=Xd.map(Xi=>sGiaTri(Xi,env)), dv=dX.map(Xi=>sGiaTri(Xi,env));
    if(v.concat(dv).some(z=>!Number.isFinite(z))) continue;
    dsHam.forEach((h,i)=>{ env[h]=v[i]; env[tenDH(h,1)]=dv[i]; });
    for(const e of E){ let r=0, thang=0; for(const h of e){ const z=sGiaTri([h],env); r+=z; thang+=Math.abs(z); } if(!(Math.abs(r)<=1e-9*(1+thang))) return null; }
    dem++;
  }
  if(dem<4) return null;
  for(const d of dk) if(!ganNhau(sGiaTri(sThay(Xd[d.i],t,d.x0),{}),sGiaTri(d.v,{}),1e-9)) return null;
  const s=dsHam.map((h,i)=>h+' = '+chuoi[i]);
  if(dk.length) buoc.push('Thay điều kiện '+dieuKien.join(', ')+': '+s.join('; '));
  return {s:s,loai:'Hệ tuyến tính cấp 1 hệ số hằng'+(f.some(x=>x.length)?' không thuần nhất':' thuần nhất')+(dk.length?' (bài toán giá trị đầu)':''),buoc:buoc};
}
function heVP(dsPt,dsHam,tenBien,dieuKien,hanMs){ try{ datHan(hanMs); return heVP0(dsPt,dsHam,tenBien,dieuKien); }catch(e){ return null; } }

return { giaiVP:giaiVP, laplace:laplace, laplaceNguoc:laplaceNguoc, heVP:heVP };
}

/* ===== don-vi.js ===== */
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

/* ===== nhan-dang.js ===== */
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

/* ===== dao-dong.js ===== */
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

/* ===== nang-cao.js ===== */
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

/* ===== gan.js ===== */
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

G.LOI_MANH={gan:loiManhGan,soHoc:loiSoHoc,phienBan:'2026-12-10'};
})(typeof self!=='undefined'?self:globalThis);
