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
if(typeof module!=='undefined')module.exports=loiViPhan;
