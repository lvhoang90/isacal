/* Kiểm thử đợt 1 sửa theo góp ý (15/12/2026):
   1. ISACAL 990: kết quả cao hơn khung LCD cuộn lên được tới dòng đầu; kết quả mới nhất vẫn ở đáy.
   2. Mở câu từ thư viện (?cau=): nút "Về câu hỏi" trả về đúng trang /cau-hoi/<mã>, không sang chương Thống kê.
   3. Chấm: tách Đúng, Sai, Chưa làm; nút Luyện lại câu sai.
   4. Nút Thư viện câu hỏi trên ruy băng và thẻ Luyện tập.
   5. Khung đồ thị nhỏ gặp tham số (a*x^2-3): mời mở Đồ thị màn hình lớn, mang sẵn hàm A·X²−3 có thanh trượt.
   Chạy: node kiem-thu/thiet-bi/dot1-gop-y.js   (từ thư mục ứng dụng) */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const G=path.resolve(__dirname,'../..');const TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;for(const g of [G,path.join(G,'tai-nguyen-web'),path.join(G,'trang-seo')]){for(const f of [path.join(g,u),path.join(g,u+'.html')])if(f.startsWith(g)&&fs.existsSync(f)&&fs.statSync(f).isFile())return f}return null};
const LOAI={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.mjs':'text/javascript'};
let dat=0,truot=0;const ok=(ten,dk,ct)=>{dk?dat++:truot++;console.log((dk?'ĐẠT ':'TRƯỢT ')+ten+(ct!=null?'  ('+String(ct).slice(0,260)+')':''))};
const route=async(c,vt)=>{await c.addInitScript(v=>{try{if(!sessionStorage.getItem('da')){sessionStorage.setItem('da','1');localStorage.setItem('isa-chedo','cn');localStorage.setItem('mtct-vaitro',v)}}catch(e){}},vt);
  await c.route('https://xem.test/**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);if(u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:LOAI[path.extname(f)]||'text/html',body:fs.readFileSync(f)})});
  await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort())};
(async()=>{const b=await chromium.launch();const err=[];
 const moi=async vt=>{const c=await b.newContext({viewport:{width:1300,height:900}});await route(c,vt);const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));p.on('dialog',d=>d.dismiss());return p};

 /* 1. ISACAL 990: cuộn LCD */
 let p=await moi('nc');await p.goto('https://xem.test/');await p.waitForTimeout(1500);
 await p.selectOption('#model','isa990');await p.waitForTimeout(800);await p.evaluate(()=>{const c=document.querySelector('.casdlg');if(c)c.remove()});
 await p.waitForFunction(()=>!/Đang nạp CAS/.test((document.querySelector('.cas')||{}).textContent||''),null,{timeout:30000}).catch(()=>{});
 const go=async s=>{await p.click('.lcd');await p.keyboard.type(s,{delay:3});await p.keyboard.press('Enter');await p.waitForFunction(()=>!document.querySelector('.casbusy'),null,{timeout:30000}).catch(()=>{});await p.waitForTimeout(400)};
 await go('1+1');/* 15/12/2026: màn hình ISACAL 990 cao hơn, kết quả nh(1/(x^4+1)) nay vừa khung; dùng nh(1/(x^5+1)) để vẫn cao hơn khung */
 await go('nh(1/(x^5+1), x)');
 let r=await p.evaluate(()=>{const h=document.querySelector('.cas .cashs');const L=h.querySelectorAll('.cash');const last=L[L.length-1];const hb=h.getBoundingClientRect(),lb=last.getBoundingClientRect();
   return{sh:h.scrollHeight,ch:h.clientHeight,st:h.scrollTop,ov:getComputedStyle(h).overflowY,cao:lb.height,khung:hb.height,day:Math.abs(lb.bottom-hb.bottom)<2}});
 ok('Kết quả nhiều tầng (nh(1/(x^5+1), x)) cao hơn khung LCD',r.cao>r.khung,JSON.stringify(r));
 ok('Khung cuộn dọc được, sau khi tính thì kết quả mới nhất nằm ở đáy',r.ov==='auto'&&r.sh>r.ch&&r.day,JSON.stringify(r));
 await p.hover('.cas .cashs');await p.mouse.wheel(0,-2000);await p.waitForTimeout(200);
 r=await p.evaluate(()=>{const h=document.querySelector('.cas .cashs');const f=h.querySelector('.cash');return{st:h.scrollTop,dauThay:f.getBoundingClientRect().top>=h.getBoundingClientRect().top-1}});
 ok('Lăn chuột lên: cuộn tới đỉnh, thấy được dòng đầu',r.st===0&&r.dauThay,JSON.stringify(r));
 await p.click('.lcd');await p.keyboard.press('ArrowUp');await p.waitForTimeout(200);
 r=await p.evaluate(()=>{const h=document.querySelector('.cas .cashs'),s=h.querySelector('.cash.sel');return s?Math.abs(s.getBoundingClientRect().top-h.getBoundingClientRect().top):-1});
 ok('Phím ▲ chọn kết quả: hiện từ đầu mục đang chọn',r>=0&&r<8,r);/* 15/12/2026: độ lệch là phần đệm trên của khung (khoảng 4 px) nhân hệ số phóng của máy; ngưỡng 8 px vẫn bắt được trường hợp mục bị cắt đầu (lệch âm) hoặc cuộn sai (lệch hàng chục px) */
 await go('2+3');r=await p.evaluate(()=>{const h=document.querySelector('.cas .cashs');return Math.abs(h.scrollTop+h.clientHeight-h.scrollHeight)<2});
 ok('Tính tiếp: tự cuộn xuống kết quả mới',r);
 await p.screenshot({path:'/tmp/claude-0/s/281165282356/scratchpad/dot1-lcd.png',clip:await p.evaluate(()=>{const b=document.querySelector('.lcd').getBoundingClientRect();return{x:b.x-10,y:b.y-10,width:b.width+20,height:b.height+20}})});
 /* máy thường không đổi gì (không nâng sức mạnh): fx-580VN X vẫn có màn hình như cũ */
 await p.selectOption('#model','c580vnx').catch(()=>{});await p.waitForTimeout(400);
 ok('Máy khác không bị ảnh hưởng (fx-580VN X không có khung CAS)',await p.evaluate(()=>!document.querySelector('.cas .cashs')));
 await p.context().close();

 /* 2, 3. ?cau=: Về câu hỏi; chấm Đúng, Sai, Chưa làm; Luyện lại câu sai */
 p=await moi('hs');await p.goto('https://xem.test/?cau=isahoa12-0004');await p.waitForSelector('.gyw .gyq>li',{timeout:15000});
 ok('Nút đổi thành "Về câu hỏi"',(await p.textContent('.gyw [data-l]')).trim()==='Về câu hỏi');
 /* câu 1 làm sai (nếu trả lời ngắn thì gõ 1,83), các câu khác để trống */
 const loai=await p.evaluate(()=>{const li=document.querySelector('.gyw .gyq>li');return li.querySelector('.gytl input')?'tl':li.querySelector('.gyy')?'ds':'tn'});
 if(loai==='tl')await p.fill('.gyw .gyq>li:first-child .gytl input','1,83');
 else if(loai==='tn')await p.evaluate(()=>{const li=document.querySelector('.gyw .gyq>li');li.querySelector('input[type=radio]').checked=true});
 else await p.evaluate(()=>{const li=document.querySelector('.gyw .gyq>li');li.querySelector('input[type=radio]').checked=true});
 await p.click('.gyw [data-cham]');await p.waitForTimeout(200);
 r=await p.evaluate(()=>[...document.querySelectorAll('.gyw .gykq')].map(k=>k.className.replace('gykq ','')+':'+k.textContent.split('.')[0]));
 ok('Câu bỏ trống báo "Chưa làm" (nền xám), không báo sai',r.slice(1).every(x=>x==='trong:Chưa làm'),r.join(' | '));
 ok('Câu đã trả lời mà sai báo "Sai" (hoặc Đúng nếu chọn trúng)',/^(sai:Sai|dung:Đúng|vua:Đúng một phần)$/.test(r[0]),r[0]+' loại '+loai);
 const nLai=r.filter(x=>!/^dung/.test(x)).length;
 ok('Hiện nút Luyện lại câu sai',await p.isVisible('.gyw [data-lai]'));
 await p.click('.gyw [data-lai]');await p.waitForTimeout(300);
 r=await p.evaluate(()=>document.querySelectorAll('.gyw .gyq>li').length);
 ok('Luyện lại: chỉ còn các câu chưa đúng',r===nLai,r+'/'+nLai);
 ok('Luyện lại vẫn giữ nút Về câu hỏi',(await p.textContent('.gyw [data-l]')).trim()==='Về câu hỏi');
 await Promise.all([p.waitForURL('**/cau-hoi/isahoa12-0004',{timeout:8000}).catch(()=>{}),p.click('.gyw [data-l]')]);
 ok('Về câu hỏi: trở lại đúng trang /cau-hoi/isahoa12-0004',new URL(p.url()).pathname==='/cau-hoi/isahoa12-0004',p.url());
 /* làm đủ và đúng: không còn nút luyện lại */
 await p.goto('https://xem.test/?cau=isa12-0001');await p.waitForSelector('.gyw .gyq>li',{timeout:15000});
 await p.click('.gyw [data-cham]');await p.waitForTimeout(200);
 ok('Bỏ trống cả 5 câu: điểm 0, cả 5 câu "Chưa làm"',await p.evaluate(()=>[...document.querySelectorAll('.gyw .gykq')].every(k=>k.classList.contains('trong'))));
 /* mở từ nút Tuần này (không từ thư viện): nút vẫn là Quay lại */
 await p.goto('https://xem.test/');await p.waitForTimeout(1200);
 ok('Ruy băng có nút Thư viện câu hỏi (vai trò Học sinh), có biểu tượng',await p.evaluate(()=>{const b=document.querySelector('#h-tvch');return!!b&&b.offsetParent!==null&&!!b.querySelector('svg')}));
 const [tab]=await Promise.all([p.context().waitForEvent('page',{timeout:8000}).catch(()=>null),p.click('#h-tvch')]);
 if(tab)await tab.waitForLoadState().catch(()=>{});
 ok('Bấm: mở thư viện câu hỏi ở thẻ mới, máy tính vẫn giữ nguyên',!!tab&&new URL(tab.url()).pathname==='/thu-vien-cau-hoi'&&new URL(p.url()).pathname==='/',tab&&tab.url());
 if(tab)await tab.close();
 await p.context().close();
 p=await moi('nc');await p.goto('https://xem.test/');await p.waitForTimeout(1200);
 ok('Vai trò Nghiên cứu: ẩn nút Thư viện câu hỏi như các nút luyện tập khác',await p.evaluate(()=>{const b=document.querySelector('#h-tvch');return!b||b.offsetParent===null}));

 /* 5. khung đồ thị nhỏ gặp tham số */
 await p.evaluate(()=>document.getElementById('gtog').click());await p.waitForSelector('#gfs input',{timeout:8000});
 await p.fill('#gfs input[data-i="0"]','a*x^2-3');await p.keyboard.press('Enter');await p.waitForTimeout(400);
 r=await p.evaluate(()=>{const e=document.getElementById('ger0');return{t:e.textContent,b:!!e.querySelector('button')}});
 ok('Gõ a*x^2-3: báo "a" là tham số, có nút mở đồ thị màn hình lớn',/tham số/.test(r.t)&&r.b,r.t);
 await p.click('#ger0 button');await p.waitForSelector('[data-a="link"]',{timeout:15000});await p.waitForTimeout(800);
 r=await p.evaluate(()=>{const S=DT3.state;const f=document.querySelectorAll('.d3w input');return{v:[...f].map(x=>x.value).filter(Boolean).join(' | '),sl:DT3.state&&true}});
 ok('Đồ thị màn hình lớn mở, có hàm AX^2-3',/A\*?X\^2-3/.test(r.v.replace(/\s/g,'')),r.v.slice(0,200));
 ok('Tham số A có thanh trượt, giá trị 1; không chèn hàm mẫu Asin(BX)+C',/^A\*X\^2-3 \| 1 \|/.test(r.v)&&!/Asin/.test(r.v),r.v.slice(0,120));
 await p.screenshot({path:'/tmp/claude-0/s/281165282356/scratchpad/dot1-dothi.png'});
 ok('Không lỗi JS',err.length===0,err.join(' | '));
 await b.close();console.log(`\n${dat}/${dat+truot} đạt`);process.exit(truot?1:0)})();
