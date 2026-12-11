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
if(typeof module!=='undefined')module.exports=loiDaiSo;
