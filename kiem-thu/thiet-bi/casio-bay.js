/* Kiểm 5 lỗi máy Casio giả lập từ báo cáo kiểm thử thầy chuyển (15/12/2026), kèm các ca cũ để chắc không hỏng:
   INEQ hai nghiệm gần nhau, MATRIX lệch thang (det, inv), DIST x lớn (treo), nCr số lớn (treo), SOLVE nhận nhầm tràn dưới, binCDf(N, N, p) = 1.
   Chạy: node kiem-thu/thiet-bi/casio-bay.js   (từ thư mục ứng dụng) */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const G=path.resolve(__dirname,'../..'),TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;for(const g of [G,path.join(G,'tai-nguyen-web'),path.join(G,'trang-seo')])for(const f of [path.join(g,u),path.join(g,u+'.html')])if(fs.existsSync(f)&&fs.statSync(f).isFile())return f};
(async()=>{const b=await chromium.launch();const c=await b.newContext();
 await c.route('https://xem.test/**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);if(u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:u.endsWith('.js')?'text/javascript':'text/html',body:fs.readFileSync(f)})});
 await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort());const p=await c.newPage();await p.goto('https://xem.test/');await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>{const o={};const T=(k,f)=>{const t=performance.now();let v;try{v=f();if(v===undefined&&S.pages)v=S.pages.items.map(i=>i.v).join(' | ')}catch(e){v='ERR '+(e&&e.t||e&&e.message||e)}o[k]=[typeof v==='string'?v.replace(/<[^>]+>/g,''):JSON.stringify(v),Math.round(performance.now()-t)+'ms']};
  T('ineq x^2-1e-14<0',()=>solveIneq([1,0,-1e-14],'<0'));
  T('ineq (x-1)(x-1.000001)<0',()=>solveIneq([1,-2.000001,1.000001],'<0'));
  T('ineq (x-1)(x-1.000001)>=0',()=>solveIneq([1,-2.000001,1.000001],'≥0'));
  T('ineq x^2-3x+2>0',()=>solveIneq([1,-3,2],'>0'));
  T('ineq (x-2)^2>=0',()=>solveIneq([1,-4,4],'≥0'));T('ineq (x-2)^2>0',()=>solveIneq([1,-4,4],'>0'));T('ineq (x-2)^2<=0',()=>solveIneq([1,-4,4],'≤0'));T('ineq x^2-4x+4.000000000001>=0',()=>solveIneq([1,-4,4.000000000001],'≥0'));T('ineq x^3-x<0',()=>solveIneq([1,0,-1,0],'<0'));T('ineq x^2+1<0',()=>solveIneq([1,0,1],'<0'));
  const D=d=>M(4,4,[0,1,2,3].map(i=>[0,1,2,3].map(j=>C(i===j?d[i]:0))));
  T('det diag(1e6,1e-8,1,1)',()=>mdet(D([1e6,1e-8,1,1])));T('inv diag',()=>minv(D([1e6,1e-8,1,1])).a.map(r=>r.map(c=>c.re)));
  T('det [[1,2,3],[4,5,6],[7,8,9]]',()=>mdet(M(3,3,[[1,2,3],[4,5,6],[7,8,9]].map(r=>r.map(v=>C(v))))));T('det [[2,1],[1,3]]',()=>mdet(M(2,2,[[C(2),C(1)],[C(1),C(3)]])));T('inv [[2,1],[1,3]]',()=>minv(M(2,2,[[C(2),C(1)],[C(1),C(3)]])).a.map(r=>r.map(c=>c.re)));T('det sing',()=>mdet(M(2,2,[[C(1),C(2)],[C(2),C(4)]])));
  T('poiCDf(1e9,1)',()=>poiCDf(1e9,1));T('binCDf(1e9,1e9,.5)',()=>binCDf(1e9,1e9,.5));T('binCDf(10,20,.5)',()=>binCDf(10,20,.5));T('poiCDf(3,2)',()=>poiCDf(3,2));T('poiCDf(5e6,1)',()=>poiCDf(5e6,1));T('binCDf(5e6,5e6,.5)',()=>binCDf(5e6,5e6,.5));
  T('nCr 1e8 5e7',()=>perm('C',1e8,5e7));T('nCr 999999999 5e8',()=>perm('C',999999999,5e8));T('nPr 10 3',()=>perm('P',10,3));T('nCr 1000 3',()=>perm('C',1000,3));T('nCr 10 3',()=>perm('C',10,3));
  T('solve x-3',()=>solveFor(x=>x-3,1));T('solve floor(x)-1',()=>solveFor(x=>Math.floor(x)-1,1.5));T('solve x^2-2',()=>solveFor(x=>x*x-2,1));T('solve e^-x^2',()=>solveFor(x=>Math.exp(-x*x),1));
  /* vòng 13: hệ số bậc 2 cỡ 1e±200 không được tràn/tụt số */
  T('polyRoots 1e-200(x^2-1)',()=>polyRoots([1e-200,0,-1e-200]).map(z=>z.re+','+z.im).join(';'));T('polyRoots 1e200(x^2+x+1)',()=>polyRoots([1e200,1e200,1e200]).map(z=>z.re+','+z.im).join(';'));
  return o});
 let dat=0,truot=0;const M={"polyRoots 1e-200(x^2-1)": "1,0;-1,0", "polyRoots 1e200(x^2+x+1)": "-0.5,0.866025403784439;-0.5,-0.866025403784439", "ineq x^2-1e-14<0": "−1×10−7&lt;x&lt;1×10−7", "ineq (x-1)(x-1.000001)<0": "1&lt;x&lt;1.000001", "ineq (x-1)(x-1.000001)>=0": "x≤1 | 1.000001≤x", "ineq x^2-3x+2>0": "x&lt;1 | 2&lt;x", "ineq (x-2)^2>=0": "Mọi số thực", "ineq (x-2)^2>0": "x&lt;2 | 2&lt;x", "ineq (x-2)^2<=0": "x=2", "ineq x^2-4x+4.000000000001>=0": "Mọi số thực", "ineq x^3-x<0": "x&lt;−1 | 0&lt;x&lt;1", "ineq x^2+1<0": "Vô nghiệm", "det diag(1e6,1e-8,1,1)": "0.01", "inv diag": "[[0.000001,0,0,0],[0,100000000,0,0],[0,0,1,0],[0,0,0,1]]", "det [[1,2,3],[4,5,6],[7,8,9]]": "0", "det [[2,1],[1,3]]": "5", "inv [[2,1],[1,3]]": "[[0.6,-0.2],[-0.2,0.4]]", "det sing": "0", "poiCDf(1e9,1)": "1", "binCDf(1e9,1e9,.5)": "1", "binCDf(10,20,.5)": "0.588098526", "poiCDf(3,2)": "0.857123460", "poiCDf(5e6,1)": "1", "binCDf(5e6,5e6,.5)": "1", "nCr 1e8 5e7": "ERR Math", "nCr 999999999 5e8": "ERR Math", "nPr 10 3": "720", "nCr 1000 3": "166167000", "nCr 10 3": "120", "solve x-3": "3", "solve floor(x)-1": "1.5", "solve x^2-2": "1.41421356237", "solve e^-x^2": "ERR Solve"};for(const k in M){const v=String(r[k][0]),ms=parseInt(r[k][1]);const ok=v.startsWith(M[k])&&ms<1000;ok?dat++:truot++;console.log((ok?'ĐẠT  ':'TRƯỢT ')+k+'  →  '+v.slice(0,90)+'  ('+r[k][1]+')')}
 console.log(`== ${dat} đạt, ${truot} trượt`);await b.close();process.exit(truot?1:0)})();
