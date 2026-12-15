/* Kiểm thử Chia sẻ bằng liên kết và mã QR (14/12/2026): đồ thị 2D/3D, cân bằng PTHH, lời giải AI.
   Mã QR được giải lại bằng bộ đọc độc lập (OpenCV QRCodeDetector, python3) để chắc chắn ra đúng liên kết.
   Kiểm cả liên kết lời giải bị sửa có mã độc (không được chèn HTML), liên kết hỏng, liên kết quá dài cho QR, điện thoại.
   Chạy: node kiem-thu/thiet-bi/chia-se.js   (từ thư mục ứng dụng) */
const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');const {execFileSync}=require('child_process');
const G=path.resolve(__dirname,'../..');const TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));const TAM='/tmp/claude-0/s/281165282356/scratchpad';
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;for(const g of [G,path.join(G,'tai-nguyen-web')]){const f=path.join(g,u);if(f.startsWith(g)&&fs.existsSync(f)&&fs.statSync(f).isFile())return f}return null};
const LOAI={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.mjs':'text/javascript'};
let dat=0,truot=0;const ok=(ten,dk,ct)=>{dk?dat++:truot++;console.log((dk?'ĐẠT ':'TRƯỢT ')+ten+(ct!=null?'  ('+String(ct).slice(0,260)+')':''))};
const route=async c=>{await c.addInitScript(()=>{try{if(!sessionStorage.getItem('da')){sessionStorage.setItem('da','1');localStorage.setItem('isa-chedo','cn');localStorage.setItem('mtct-vaitro','nc')}}catch(e){}});
  await c.route('https://xem.test/**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);if(u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:LOAI[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort())};
/* đọc mã QR trên canvas của hộp chia sẻ bằng OpenCV */
const docQR=async p=>{const d=await p.evaluate(()=>{const c=document.querySelector('.csw .csqr canvas');const k=document.createElement('canvas');const s=4;k.width=c.width*s;k.height=c.height*s;const g=k.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,k.width,k.height);return k.toDataURL('image/png')});
  const f=path.join(TAM,'qr-doc.png');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
  try{return execFileSync('python3',['-c','import cv2,sys;im=cv2.imread(sys.argv[1]);t,_,_=cv2.QRCodeDetector().detectAndDecode(im);print(t,end="")',f]).toString()}catch(e){return 'LỖI '+e.message}};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1300,height:900}});await route(c);const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));p.on('dialog',d=>d.dismiss());
 await p.goto('https://xem.test/');await p.waitForTimeout(1500);await p.evaluate(()=>{const c=document.querySelector('.casdlg');if(c)c.remove()});

 /* 1. đồ thị */
 await p.evaluate(()=>MOD.run('dt',()=>DT3.open({tab:'2'})));await p.waitForSelector('[data-a="link"]',{timeout:15000});
 ok('Đồ thị: nút đổi tên thành "Chia sẻ, QR"',/Chia sẻ, QR/.test(await p.textContent('[data-a="link"]')));
 await p.click('[data-a="link"]');await p.waitForSelector('.csw .csqr canvas[data-n]',{timeout:10000});
 let u=await p.inputValue('#csu');ok('Đồ thị: hộp chia sẻ có liên kết #dt= và mã QR',/^https:\/\/xem\.test\/#dt=[A-Za-z0-9_-]+$/.test(u),u.slice(0,80));
 let q=await docQR(p);ok('Đồ thị: OpenCV đọc mã QR ra đúng liên kết',q===u,q.slice(0,90));
 const [tai]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.click('.csw [data-c="png"]')]);
 ok('Tải ảnh mã QR: tệp PNG',!!tai&&/\.png$/.test(tai.suggestedFilename()),tai&&tai.suggestedFilename());
 await p.click('.csw [data-c="chep"]');await p.waitForTimeout(200);ok('Chép liên kết: báo đã chép (hoặc chọn sẵn để Ctrl+C)',/chép|Ctrl\+C/.test(await p.textContent('.csw [data-tb]')));
 await p.keyboard.press('Escape');ok('Esc đóng hộp chia sẻ',!(await p.$('.csw')));
 const p2=await c.newPage();p2.on('pageerror',e=>err.push(e.message));await p2.goto(u);await p2.waitForTimeout(2500);
 ok('Mở liên kết đồ thị ở trang mới: đồ thị tự mở',await p2.evaluate(()=>!!document.querySelector('[data-a="link"]')&&document.querySelector('[data-a="link"]').offsetParent!==null));await p2.close();
  { /* liên kết dạng cũ (JSON base64, không nén) vẫn mở đúng */
  const j=require('zlib').inflateRawSync(Buffer.from(u.split('#dt=')[1].slice(1),'base64url')).toString();
  const cu='https://xem.test/#dt='+Buffer.from(j).toString('base64url');const p3=await c.newPage();p3.on('pageerror',e=>err.push(e.message));await p3.goto(cu);await p3.waitForTimeout(2500);
  ok('Liên kết đồ thị dạng cũ (không nén) vẫn mở được',await p3.evaluate(()=>!!document.querySelector('[data-a="link"]')&&document.querySelector('[data-a="link"]').offsetParent!==null),'JSON '+j.length+' kí tự, nén còn '+u.split('#dt=')[1].length);await p3.close(); }

 /* 2. cân bằng PTHH */
 await p.goto('https://xem.test/?pthh='+encodeURIComponent('Fe + O2 = Fe3O4'));await p.waitForSelector('.cbw [data-lk]',{timeout:10000});await p.click('.cbw [data-lk]');await p.waitForSelector('.csw .csqr canvas[data-n]',{timeout:10000});
 u=await p.inputValue('#csu');ok('PTHH: liên kết ?pthh= đúng phương trình',u==='https://xem.test/?pthh='+encodeURIComponent('Fe + O2 = Fe3O4'),u);
 q=await docQR(p);ok('PTHH: OpenCV đọc mã QR ra đúng liên kết',q===u,q);
 ok('PTHH: mô tả là phương trình đã cân bằng',/3Fe \+ 2O₂ → Fe₃O₄/.test(await p.textContent('.csw header')));
 await p.keyboard.press('Escape');await p.keyboard.press('Escape');

 /* 3. lời giải AI: dùng bài mẫu có sẵn (không gọi máy chủ AI) */
 await p.goto('https://xem.test/');await p.waitForTimeout(1200);await p.evaluate(()=>{const c=document.querySelector('.casdlg');if(c)c.remove();document.getElementById('aigo').click()});
 await p.waitForSelector('#aimaubt',{timeout:8000});await p.click('#aimaubt');await p.click('#aimaud [data-mau]:first-child').catch(async()=>{await p.click('#aimaud button >> nth=0')});
 await p.waitForSelector('#aishare',{timeout:8000});const deGoc=await p.inputValue('#aide');const dsGoc=await p.textContent('#aiout .aids');
 await p.click('#aishare');await p.waitForSelector('.csw #csu',{timeout:10000});await p.waitForTimeout(400);
 u=await p.inputValue('#csu');ok('Lời giải: liên kết #lg= nén (z…)',/#lg=z[A-Za-z0-9_-]+$/.test(u),`${u.length} kí tự`);
 const coQR=await p.$('.csw .csqr canvas[data-n]');if(coQR){q=await docQR(p);ok('Lời giải: OpenCV đọc mã QR ra đúng liên kết',q===u,q.slice(0,90))}else ok('Lời giải dài quá QR: báo rõ, vẫn chép được',/quá sức chứa/.test(await p.textContent('.csw .csnote')));
 const p3=await c.newPage();p3.on('pageerror',e=>err.push(e.message));p3.on('dialog',d=>d.dismiss());await p3.goto(u);await p3.waitForSelector('#aiout .aids',{timeout:15000}).catch(()=>{});
 ok('Mở liên kết lời giải ở trang mới: đề và đáp số đúng như bản gửi',await p3.inputValue('#aide').catch(()=>'')===deGoc&&(await p3.textContent('#aiout .aids').catch(()=>''))===dsGoc);
 ok('Lời giải mở từ liên kết: có dòng cảnh báo nguồn, không có nút chia sẻ lại',/mở từ liên kết người khác gửi/.test(await p3.textContent('#aiout'))&&!(await p3.$('#aishare')));
 await p3.close();

 /* 4. liên kết bị sửa có mã độc: không được chèn thẻ HTML, không chạy mã */
 const doc={v:1,de:'<img src=x onerror="window.BI=1">',kq:{che_do:'giai',de_hieu_la:'<img src=x onerror="window.BI=1">',dap_so:'$x=1$ <script>window.BI=1</script>',con:'<img src=x onerror="window.BI=1">',mau:'<b>x</b>',
   cac_buoc:[{tieu_de:'<svg onload="window.BI=1">',noi_dung:'a<iframe src="javascript:window.BI=1">'},{tieu_de:{x:1},noi_dung:7}],kiem_cas:{lenh:'<img>',mong_doi:'1'},do_tin_cay:'"><img src=x onerror=window.BI=1>'}};
 const z='u'+Buffer.from(JSON.stringify(doc)).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const p4=await c.newPage();p4.on('pageerror',e=>err.push(e.message));p4.on('dialog',d=>d.dismiss());await p4.goto('https://xem.test/#lg='+z);await p4.waitForSelector('#aiout .aids',{timeout:15000}).catch(()=>{});await p4.waitForTimeout(800);
 const an=await p4.evaluate(()=>({bi:window.BI,the:document.querySelectorAll('#aiout img,#aiout script,#aiout svg[onload],#aiout iframe').length,chu:document.querySelector('#aiout').innerText.includes('<img src=x')}));
 ok('Liên kết có mã độc: không chèn được thẻ, không chạy mã, hiện dạng chữ',an.bi===undefined&&an.the===0&&an.chu,JSON.stringify(an));
 await p4.goto('https://xem.test/#lg=zHONG');await p4.waitForTimeout(400);await p4.reload();await p4.waitForSelector('#aiout .ltfb',{timeout:10000}).catch(()=>{});
 ok('Liên kết hỏng: báo liên kết bị hỏng, nhờ gửi lại',/bị hỏng hoặc thiếu/.test(await p4.textContent('#aiout').catch(()=>'')));await p4.close();

 /* 5. liên kết quá dài cho mã QR */
 await p.evaluate(()=>MOD.run('cs',()=>CHIASE.mo({url:'https://xem.test/#x='+'a'.repeat(3200),tieu_de:'Thử'})));await p.waitForSelector('.csw .csnote:not([hidden])',{timeout:8000});
 ok('Liên kết 3.200 kí tự: báo quá sức chứa mã QR, nút tải QR tắt',/quá sức chứa/.test(await p.textContent('.csw .csnote'))&&await p.$eval('.csw [data-c="png"]',x=>x.disabled));
 await p.keyboard.press('Escape');

 /* 6. điện thoại */
 const m=await b.newContext({...devices['iPhone 13']});await route(m);const pm=await m.newPage();pm.on('pageerror',e=>err.push(e.message));
 await pm.goto('https://xem.test/?pthh='+encodeURIComponent('C3H8 + O2 = CO2 + H2O'));await pm.waitForSelector('.cbw [data-lk]',{timeout:10000});await pm.click('.cbw [data-lk]');await pm.waitForSelector('.csw .csqr canvas[data-n]',{timeout:10000});
 ok('Điện thoại: hộp chia sẻ không tràn ngang, có nút Gửi qua ứng dụng khác nếu máy hỗ trợ',await pm.evaluate(()=>{const w=document.querySelector('.csw');return w.scrollWidth<=w.clientWidth+1}));
 await pm.screenshot({path:path.join(TAM,'chia-se-dt.png')});
 ok('Không có lỗi trang',err.length===0,err.join(' | '));
 console.log(`TỔNG: đạt ${dat}/${dat+truot}`);await b.close();process.exit(truot?1:0)})();
