/* Kiểm thử đợt 2 (15/12/2026): thanh nút Giải thích, Đồ thị, Giấy nháp, Chia sẻ ngay dưới kết quả.
   Máy chuẩn (fx-580VN X) và ISACAL 990; liên kết chia sẻ mở lại đúng phép tính; ẩn khi chưa có kết quả và trong phòng thi.
   Chạy: node kiem-thu/thiet-bi/dot2-thanh-ket-qua.js */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const G=path.resolve(__dirname,'../..');const TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;for(const g of [G,path.join(G,'tai-nguyen-web')]){const f=path.join(g,u);if(f.startsWith(g)&&fs.existsSync(f)&&fs.statSync(f).isFile())return f}return null};
const LOAI={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.wasm':'application/wasm','.mjs':'text/javascript'};
let dat=0,truot=0;const ok=(ten,dk,ct)=>{dk?dat++:truot++;console.log((dk?'ĐẠT ':'TRƯỢT ')+ten+(ct!=null?'  ('+ct+')':''))};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});const err=[];
 await c.addInitScript(()=>{try{localStorage.setItem('isa-chedo','cn');localStorage.setItem('mtct-vaitro','nc');localStorage.setItem('mtct-990-ok','1')}catch(e){}});
 await c.route('https://xem.test/**',async r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);
   if(u.startsWith('/api/')||u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:LOAI[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort());
 const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));
 await p.goto('https://xem.test/');await p.waitForTimeout(2500);await p.evaluate(()=>document.querySelectorAll('.casdlg').forEach(x=>x.remove()));
 const an=()=>p.evaluate(()=>document.getElementById('kqbar').hidden);
 /* 1. máy chuẩn */
 await p.selectOption('#model','c580vnx');await p.waitForTimeout(400);
 ok('Chưa có kết quả: thanh nút ẩn',await an());
 await p.click('.lcd');await p.keyboard.type('2+3*4');
 ok('Đang gõ: thanh nút vẫn ẩn',await an());
 await p.keyboard.press('Enter');await p.waitForTimeout(300);
 ok('Có kết quả: hiện đủ 4 nút',!(await an())&&(await p.$$eval('#kqbar [data-kq]',a=>a.map(x=>x.dataset.kq).join()))==='gt,dt,nh,cs');
 const r=await p.evaluate(()=>{const b=document.getElementById('kqbar').getBoundingClientRect(),l=document.querySelector('.lcd').getBoundingClientRect(),k=document.querySelector('#calc .key,#calc button.k,#calc .keys button');return{top:b.top,lb:l.bottom,w:b.width,lw:l.width}});
 ok('Thanh nút nằm ngay dưới màn hình máy, không rộng quá màn hình',r.top>=r.lb-2&&r.top<=r.lb+14&&r.w<=r.lw+20,JSON.stringify(r));
 ok('Phép tính không có x: nút Đồ thị mờ, có lí do',await p.evaluate(()=>{const b=document.querySelector('#kqbar [data-kq="dt"]');return b.classList.contains('tat')&&/không có biến x/.test(b.title)}));
 const nb0=await p.evaluate(()=>NB.tx?1:0);
 await p.click('#kqbar [data-kq="nh"]');await p.waitForTimeout(200);
 ok('Giấy nháp: nút báo đã ghi',/Đã ghi/.test(await p.textContent('#kqbar [data-kq="nh"]')));
 await p.click('#kqbar [data-kq="gt"]');await p.waitForTimeout(400);
 const de=await p.evaluate(()=>(document.getElementById('aide')||{}).value||'');
 ok('Giải thích (máy chuẩn): mở AI, điền sẵn phép tính, chưa gửi',/fx-580VN X: \$2\+3\\times 4 = 14\$/.test(de),de);
 await p.evaluate(()=>{const x=document.querySelector('#aix,.ai .lx,#aiclose');if(x)x.click()});
 /* hàm của X trên máy chuẩn: đổi cú pháp đúng */
 const hx=await p.evaluate(()=>JSON.stringify([ISA_KQ.hamX('X^2−3X',false),ISA_KQ.hamX('((X)/(2))+A',false),ISA_KQ.hamX('sin(X)=((1)/(2))',false)]));
 ok('Máy chuẩn: X²−3X vẽ được; có biến A thì không; hai vế vẽ cả hai',/"fx":\["x\^2-3x"\]/.test(hx)&&/biến nhớ/.test(hx)&&/"fx":\["sin\(x\)","\(\(1\)\/\(2\)\)"\]/.test(hx),hx);
 /* chia sẻ */
 await p.click('#kqbar [data-kq="cs"]');await p.waitForTimeout(800);
 const url=await p.evaluate(()=>{const i=[...document.querySelectorAll('input,textarea')].find(x=>/#kq=/.test(x.value));return i?i.value:''});
 ok('Chia sẻ: tạo liên kết #kq=',/#kq=[A-Za-z0-9_-]+$/.test(url),url.slice(0,60));
 /* 2. ISACAL 990 */
 await p.evaluate(()=>document.querySelectorAll('.csbox,.casdlg,.chiase').forEach(x=>x.remove()));
 await p.keyboard.press('Escape');
 await p.selectOption('#model','isa990');await p.waitForTimeout(800);await p.evaluate(()=>document.querySelectorAll('.casdlg').forEach(x=>x.remove()));
 await p.waitForFunction(()=>CAS.st&&CAS.st.ok,null,{timeout:30000}).catch(()=>{});
 await p.click('.lcd');await p.keyboard.type('x^2-5x+6',{delay:3});await p.keyboard.press('Enter');
 await p.waitForFunction(()=>!CAS.st.busy&&CAS.st.h.length,null,{timeout:30000}).catch(()=>{});await p.waitForTimeout(300);
 ok('ISACAL: có kết quả thì hiện thanh nút',!(await an()));
 ok('ISACAL: biểu thức theo x thì nút Đồ thị bật',await p.evaluate(()=>!document.querySelector('#kqbar [data-kq="dt"]').classList.contains('tat')));
 await p.click('#kqbar [data-kq="dt"]');await p.waitForTimeout(400);
 ok('Đồ thị: mở đồ thị nhanh với đúng hàm',await p.evaluate(()=>{const g=document.getElementById('gph');return !!g&&!g.hidden&&[...g.querySelectorAll('#gfs input')].some(i=>i.value==='x^2-5x+6')}));
 await p.evaluate(()=>{const x=document.getElementById('gx');if(x)x.click()});
 await p.click('.lcd');await p.keyboard.type('a');
 ok('ISACAL: đang gõ dòng mới thì thanh nút ẩn',await an());
 await p.keyboard.press('Backspace');await p.waitForTimeout(200);
 ok('ISACAL: xóa dòng gõ thì thanh nút hiện lại',!(await an()));
 await p.click('#kqbar [data-kq="gt"]');await p.waitForFunction(()=>!CAS.st.busy,null,{timeout:30000}).catch(()=>{});await p.waitForTimeout(500);
 const bg=await p.evaluate(()=>{const d=document.querySelector('.casdlg');return d?d.innerText.slice(0,200):''});
 ok('Giải thích (ISACAL): mở lời giải từng bước ngay trên máy',bg.length>20,bg.replace(/\s+/g,' ').slice(0,80));
 await p.evaluate(()=>document.querySelectorAll('.casdlg').forEach(x=>x.remove()));
 ok('Giấy nháp (ISACAL): chỉ lấy phép tính đang xem, không lấy cả màn hình',await p.evaluate(()=>{const t=ISA_RANHAP.lay();return /^x\^2-5x\+6 = /.test(t)&&!/CAS ·/.test(t)}),await p.evaluate(()=>ISA_RANHAP.lay()));
 /* 3. phòng thi */
 await p.evaluate(()=>document.body.classList.add('thi'));await p.waitForTimeout(100);
 ok('Phòng thi: thanh nút ẩn',await an());
 await p.evaluate(()=>document.body.classList.remove('thi'));
 /* 4. mở liên kết chia sẻ ở trang mới */
 const q=await c.newPage();q.on('pageerror',e=>err.push(e.message));await q.goto(url.replace(/^https?:\/\/[^/]+/,'https://xem.test'));await q.waitForTimeout(3500);
 const hop=await q.evaluate(()=>{const d=[...document.querySelectorAll('.casdlg')].find(x=>/được chia sẻ/.test(x.innerText));return d?d.innerText:''});
 ok('Mở liên kết: hiện "Phép tính được chia sẻ", đúng máy, đúng kết quả',/fx-580VN X/.test(hop)&&/14/.test(hop),hop.replace(/\s+/g,' ').slice(0,90));
 ok('Mở liên kết: tự chọn dòng máy fx-580VN X',await q.evaluate(()=>S.model.id==='c580vnx'));
 const q2=await c.newPage();await q2.goto('https://xem.test/#kq=hong');await q2.waitForTimeout(3000);
 ok('Liên kết hỏng: báo rõ, không lỗi trang',/bị hỏng/.test(await q2.evaluate(()=>[...document.querySelectorAll('.casdlg')].map(x=>x.innerText).join(' '))));
 /* 5. góp ý 15/12/2026: tập xác định rỗng và chia sẻ kèm điều kiện xác định (ISACAL 990) */
 const tinh=async ex=>{await p.bringToFront();await p.keyboard.press('Escape');await p.evaluate(()=>document.querySelectorAll('.casdlg,.csbox,.chiase,.exbr').forEach(x=>x.remove()));await p.click('.lcd');await p.keyboard.type(ex,{delay:2});await p.keyboard.press('Enter');
  await p.waitForFunction(()=>!CAS.st.busy,null,{timeout:30000}).catch(()=>{});await p.waitForTimeout(300);
  const it=await p.evaluate(()=>{const h=CAS.st.h[CAS.st.h.length-1];return{s:h.s,ghi:h.ghi||''}});
  await p.click('#kqbar [data-kq="cs"]');await p.waitForTimeout(800);
  const u=await p.evaluate(()=>{const i=[...document.querySelectorAll('input,textarea')].find(x=>/#kq=/.test(x.value));return i?i.value:''});
  const t=await c.newPage();t.on('pageerror',e=>err.push(e.message));await t.goto(u.replace(/^https?:\/\/[^/]+/,'https://xem.test'));await t.waitForTimeout(3500);
  const h=await t.evaluate(()=>{const d=[...document.querySelectorAll('.casdlg')].find(x=>/được chia sẻ/.test(x.innerText));return d?d.innerText:''});await t.close();return{it,h}};
 let k=await tinh('simplify(sqrt(-x^2)/sqrt(-x^2))');
 ok('√(−x²)/√(−x²): máy kết luận Không xác định, ĐK có x ≠ 0 và tập xác định rỗng',k.it.s==='Không xác định'&&/x ≠ 0/.test(k.it.ghi)&&/tập xác định rỗng/.test(k.it.ghi),JSON.stringify(k.it));
 ok('√(−x²)/√(−x²): hộp chia sẻ hiện Không xác định kèm điều kiện',/= Không xác định/.test(k.h)&&/tập xác định rỗng/.test(k.h),k.h.replace(/\s+/g,' ').slice(0,160));
 await p.keyboard.press('Escape');await p.evaluate(()=>document.querySelectorAll('.casdlg,.exbr').forEach(x=>x.remove()));await p.evaluate(()=>CAS.buoc('simplify(sqrt(-x^2)/sqrt(-x^2))'));await p.waitForTimeout(2500);
 const lg=await p.evaluate(()=>{const d=document.querySelector('.casdlg');return d?d.innerText:''});
 ok('√(−x²)/√(−x²): lời giải từng bước dừng ở điều kiện, kết luận tập xác định rỗng, không chia rút gọn',/tập xác định rỗng/.test(lg)&&/không rút gọn được/.test(lg)&&!/Chia cả tử và mẫu/.test(lg),lg.replace(/\s+/g,' ').slice(0,160));
 k=await tinh('simplify(sqrt(x)/sqrt(x))');
 ok('√x/√x: hộp chia sẻ hiện = 1 kèm ĐK x > 0, không nhắc phiên bản (cùng bản)',/= 1/.test(k.h)&&/ĐK: x > 0/.test(k.h)&&!/phiên bản/.test(k.h),k.h.replace(/\s+/g,' ').slice(0,160));
 /* liên kết tạo từ bản cũ (không ghi phiên bản): nhắc tính lại */
 const cu=await p.evaluate(async()=>{await MOD.load('cs');return CHIASE.nen(JSON.stringify({v:1,m:'isa990',n:'ISACAL 990VN PLUS',cas:1,e:'simplify(sqrt(-x^2)/sqrt(-x^2))',r:'1'}))});
 const tc=await c.newPage();tc.on('pageerror',e=>err.push(e.message));await tc.goto('https://xem.test/#kq='+cu);await tc.waitForTimeout(3500);
 const hc=await tc.evaluate(()=>{const d=[...document.querySelectorAll('.casdlg')].find(x=>/được chia sẻ/.test(x.innerText));return d?d.innerText:''});await tc.close();
 ok('Liên kết từ bản cũ: nhắc tạo từ phiên bản trước, bấm Đưa lên máy rồi EXE để tính lại',/phiên bản trước/.test(hc)&&/Đưa lên máy rồi EXE/.test(hc),hc.replace(/\s+/g,' ').slice(0,200));
 ok('Không có lỗi trang',err.length===0,err.join(' | ').slice(0,200));
 console.log(`\n== ${dat} đạt, ${truot} trượt`);await b.close();process.exit(truot?1:0)})();
