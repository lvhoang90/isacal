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
if(typeof module!=='undefined')module.exports=loiChuoi;
