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
if(typeof module!=='undefined')module.exports=loiSoCao;
