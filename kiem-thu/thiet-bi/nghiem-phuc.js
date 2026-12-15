/* Kiểm thử lệnh nghiemphuc và dán biểu thức kiểu sách (15/12/2026):
   1. Dán "x/π − ˣ√(x³) + arcsin(x²) = 0" vào màn CAS: máy đổi sang cú pháp lệnh, giải trên ℝ ra ∅ và gợi ý nghiemphuc (trước đây gửi nguyên ký tự sang SymPy, ra kết quả vô nghĩa).
   2. nghiemphuc(x/pi-x^(3/x)+asin(x^2)=0,x) ra 8 nghiệm phức (đã đối chiếu bằng mpmath), có 1.0452003893 ± 0.279219081213i.
   3. nghiemphuc(x^2+1,x) ra {−i, i}; CATALOG có mục Nghiệm phức.
   Chạy: node kiem-thu/thiet-bi/nghiem-phuc.js   (từ thư mục ứng dụng) */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const G=path.resolve(__dirname,'../..');const TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;for(const g of [G,path.join(G,'tai-nguyen-web'),path.join(G,'trang-seo')]){for(const f of [path.join(g,u),path.join(g,u+'.html')])if(f.startsWith(g)&&fs.existsSync(f)&&fs.statSync(f).isFile())return f}return null};
const LOAI={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.mjs':'text/javascript'};
let dat=0,truot=0;const ok=(ten,dk,ct)=>{dk?dat++:truot++;console.log((dk?'ĐẠT ':'TRƯỢT ')+ten+(ct!=null?'  ('+String(ct).slice(0,260)+')':''))};
const err=[];
(async()=>{const b=await chromium.launch();
 const c=await b.newContext({viewport:{width:1300,height:900}});
 await c.addInitScript(()=>{try{if(!sessionStorage.getItem('da')){sessionStorage.setItem('da','1');localStorage.setItem('isa-chedo','cn');localStorage.setItem('mtct-vaitro','nc');localStorage.setItem('isa-cas-nhap','dong')}}catch(e){}});
 await c.route('https://xem.test/**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);if(u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:LOAI[path.extname(f)]||'text/html',body:fs.readFileSync(f)})});
 await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort());
 const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));p.on('dialog',d=>d.dismiss());
 await p.goto('https://xem.test/');await p.waitForTimeout(1500);
 await p.selectOption('#model','isa990');await p.waitForTimeout(800);await p.evaluate(()=>{const c=document.querySelector('.casdlg');if(c)c.remove()});
 await p.waitForFunction(()=>!/Đang nạp CAS/.test((document.querySelector('.cas')||{}).textContent||''),null,{timeout:30000}).catch(()=>{});
 const xong=async()=>{await p.waitForFunction(()=>!document.querySelector('.casbusy'),null,{timeout:30000}).catch(()=>{});await p.waitForTimeout(500)};
 const cuoi=()=>p.evaluate(()=>{const L=document.querySelectorAll('.cas .cash');const h=L[L.length-1];return h?h.textContent.replace(/\u00a0/g,' '):''});
 const go=async s=>{await p.click('.lcd');await p.keyboard.type(s,{delay:2});await p.keyboard.press('Enter');await xong();return cuoi()};
 // 1. dán biểu thức kiểu sách
 await p.click('.lcd');
 await p.evaluate(()=>{const d=new DataTransfer();d.setData('text/plain','x/π − ˣ√(x³) + arcsin(x²) = 0');document.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))});
 const ed=await p.evaluate(()=>{const e=document.querySelector('.cas .case');return e?e.textContent:''});
 ok('Dán: ký tự sách đổi sang cú pháp lệnh',/nthroot\(x\^3,x\)/.test(ed.replace(/\s/g,''))&&/asin\(x\^2\)/.test(ed.replace(/\s/g,''))&&!/[−ˣ√³²π]/.test(ed),ed);
 await p.keyboard.press('Enter');await xong();let r=await cuoi();
 ok('Dán rồi bấm =: ra ∅ trên ℝ, có gợi ý nghiemphuc, không ra chuỗi vô nghĩa',/∅/.test(r)&&/nghiemphuc/.test(r)&&!/arcsin\*/.test(r),r);
 // 2. nghiệm phức của bài thầy (dạng x^(3/x))
 r=await go('nghiemphuc(x/pi-x^(3/x)+asin(x^2)=0,x)');
 ok('nghiemphuc bài thầy: 8 nghiệm, có 1.0452003893 ± 0.279219081213i, −2.02523381893 ± 2.83204053918i',/Tìm thấy 8 nghiệm/.test(r)&&/1\.0452003893 − 0\.279219081213i/.test(r)&&/1\.0452003893 \+ 0\.279219081213i/.test(r)&&/2\.02523381893/.test(r),r);
 // 3. x^2+1
 r=await go('nghiemphuc(x^2+1,x)');ok('nghiemphuc(x^2+1,x) ra {−i, i}',/\{\s*-i,\s*i\s*\}/.test(r.replace(/−/g,'-')),r);
 r=await go('csolve(z^2+2z+5,z)');ok('Bí danh csolve: z^2+2z+5 ra −1 ± 2i',/-1 − 2i/.test(r)&&/-1 \+ 2i/.test(r),r);
 ok('CATALOG CAS có mục Nghiệm phức (dò số)',/Nghiệm phức \(dò số\)/.test(fs.readFileSync(TRANG,'utf8')));
 ok('Không lỗi trang',!err.length,err.join(' | '));
 console.log(`\nKết quả: ${dat} đạt, ${truot} trượt`);await b.close();process.exit(truot?1:0)})();
