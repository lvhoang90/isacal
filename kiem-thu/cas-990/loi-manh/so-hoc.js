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
if(typeof module!=='undefined')module.exports=loiSoHoc;
