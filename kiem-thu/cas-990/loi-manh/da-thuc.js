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
if(typeof module!=='undefined')module.exports=loiDaThuc;
