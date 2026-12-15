/* Kiểm thử chế độ Đơn giản / Chuyên nghiệp (14/12/2026): mặc định Đơn giản (máy ở giữa, hai cột nút), đổi sang Chuyên nghiệp (ribbon), lưu lựa chọn,
   cột nút bấm hộ nút gốc, giấy nháp kéo ra bên phải, ẩn theo vai trò, phòng thi và điện thoại dùng bố cục riêng.
   Chạy: node kiem-thu/thiet-bi/che-do-don-gian.js */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const G=path.resolve(__dirname,'../..');const TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;for(const g of [G,path.join(G,'tai-nguyen-web')]){const f=path.join(g,u);if(f.startsWith(g)&&fs.existsSync(f)&&fs.statSync(f).isFile())return f}return null};
const LOAI={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.wasm':'application/wasm','.mjs':'text/javascript'};
let dat=0,truot=0;const ok=(ten,dk,ct)=>{dk?dat++:truot++;console.log((dk?'ĐẠT ':'TRƯỢT ')+ten+(ct!=null?'  ('+ct+')':''))};
async function moi(b,vp,vt,extra){const c=await b.newContext(vp.isMobile?vp:{viewport:vp});
  await c.addInitScript(([v,x])=>{try{if(!sessionStorage.getItem('kt')){sessionStorage.setItem('kt','1');localStorage.setItem('mtct-vaitro',v);/* bộ này kiểm bố cục gốc (chỉ máy tính); bố cục ba cột tự mở kiểm ở bo-cuc-3-cot.js */localStorage.setItem('isa-bocuc3','{"cn":0,"ai":0,"gn":0}');if(x)for(const k in x)localStorage.setItem(k,x[k])}}catch(e){}},[vt,extra||null]);
  await c.route('https://xem.test/**',async r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);
    if(u.startsWith('/api/')||u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:LOAI[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort());const p=await c.newPage();p.err=[];p.on('pageerror',e=>p.err.push(e.message));return {c,p}}
const vis=(p,q)=>p.evaluate(q=>{const e=document.querySelector(q);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'},q);
const dep=p=>p.evaluate(()=>document.querySelectorAll('.casdlg,.vtdlg').forEach(x=>x.remove()));
(async()=>{const b=await chromium.launch();
 /* 1. Máy tính để bàn, học sinh, lần đầu vào */
 let {c,p}=await moi(b,{width:1366,height:768},'hs');
 await p.goto('https://xem.test/');await p.waitForTimeout(2500);await dep(p);
 ok('Mặc định vào web là chế độ Đơn giản',await p.evaluate(()=>document.body.classList.contains('dg')&&ISA_CHEDO.get()==='dg'));
 ok('Ẩn ribbon và thanh truy cập nhanh',!(await vis(p,'#ribbon'))&&!(await vis(p,'.qat')));
 ok('Có cột Học bên trái, cột Công cụ bên phải',await vis(p,'.dgrail.l')&&await vis(p,'.dgrail.r'));
 ok('Giấy nháp thu lại, thanh trạng thái giấy ẩn',!(await vis(p,'.rpane'))&&!(await vis(p,'#statusbar')));
 const g=await p.evaluate(()=>{const c=document.getElementById('calc').getBoundingClientRect(),l=document.querySelector('.lpane').getBoundingClientRect(),a=document.querySelector('.app').getBoundingClientRect();return{cx:c.left+c.width/2,lx:l.left+l.width/2,ch:c.height,ah:a.height}});
 ok('Máy tính nằm giữa khung',Math.abs(g.cx-g.lx)<4,JSON.stringify(g));
 ok('Máy tính to gần hết chiều cao',g.ch>=g.ah*0.82,(g.ch/g.ah).toFixed(2));
 ok('Ô chọn dòng máy nằm trên thanh tiêu đề',await p.evaluate(()=>document.getElementById('model').closest('#titlebar')!=null)&&await vis(p,'#model'));
 ok('Nút Ủng hộ không lộ ra thanh tiêu đề',!(await vis(p,'#uhtb')));
 await p.selectOption('#model','c570vn');await p.waitForTimeout(300);
 ok('Đổi dòng máy ngay trong chế độ Đơn giản',await p.evaluate(()=>/570VN/i.test(document.getElementById('mname').textContent)),await p.textContent('#mname'));
 await p.selectOption('#model','c580vnx');await p.waitForTimeout(300);
 ok('Học sinh: nút ẩn theo vai trò cũng ẩn ở cột nút',await p.evaluate(()=>[...document.querySelectorAll('.dgrail [data-dg]')].every(b=>{const m={lophs:'#lophs',lopgv:'#lopgv',tvch:'#tvch',g3tog:'#g3tog',aigo:'#aigo'}[b.dataset.dg];if(!m)return true;const s=document.querySelector(m);const an=!!(s.closest('.vt-an')||(s.closest('.vt-gvonly')&&!document.body.classList.contains('vt-gv')&&!document.body.classList.contains('vt-all')));return b.hidden===an})));
 /* cột nút bấm hộ nút gốc */
 const bam=await p.evaluate(()=>{const kq={};['#ltnew','#gtog','#kbtog'].forEach(q=>{const s=document.querySelector(q);s.addEventListener('click',e=>{kq[q]=1;e.stopImmediatePropagation()},{capture:true,once:true})});
   ['ltnew','gtog','kbtog'].forEach(k=>document.querySelector(`.dgrail [data-dg="${k}"]`).click());return Object.keys(kq).join()});
 ok('Nút ở cột bấm đúng nút gốc (Bài mới, Đồ thị, Bảng phím)',bam.split(',').length===3,bam);
 await p.click('.dgrail [data-dg="cbtog"]');await p.waitForTimeout(1500);
 ok('Nút PTHH ở cột mở được bảng cân bằng phương trình (khối nạp lười)',await vis(p,'#cbpt'));await p.keyboard.press('Escape');await p.evaluate(()=>{const x=document.querySelector('#cbpt');const d=x&&x.closest('dialog,.dlg,[role=dialog]');if(d){const c=d.querySelector('[data-x],.x,.close,button[aria-label*="Đóng"]');if(c)c.click()}});
 await p.click('.dgrail [data-dg="ltnew"]');await p.waitForTimeout(1500);
 const lt=await p.evaluate(()=>{const l=document.getElementById('ltc'),c=document.getElementById('calc').getBoundingClientRect(),r=l.getBoundingClientRect();return{hien:!l.hidden,cha:l.parentElement.className,phai:r.right,trai:c.left,rp:getComputedStyle(document.querySelector('.rpane')).display}});
 ok('Bài tập mở ra nằm bên trái máy tính, không che giấy nháp',lt.hien&&lt.cha==='app'&&lt.phai<=lt.trai+1,JSON.stringify(lt));
 ok('Có bài tập: máy tính vẫn đủ lớn',await p.evaluate(()=>document.getElementById('calc').getBoundingClientRect().height>document.querySelector('.app').getBoundingClientRect().height*0.6));
 await p.click('.dgrail [data-dg="ls"]');await p.waitForTimeout(200);
 ok('Nút Lịch sử mở bảng lịch sử phép tính',await vis(p,'.lsbox'));await p.keyboard.press('Escape');
 /* giấy nháp */
 await p.click('.dgrail [data-dg="gn"]');await p.waitForTimeout(400);
 ok('Bấm Giấy nháp: kéo giấy ra bên phải, có thanh bút',await vis(p,'.rpane')&&await vis(p,'.dgtb')&&await p.evaluate(()=>document.querySelector('.rpane').getBoundingClientRect().left>document.getElementById('calc').getBoundingClientRect().right));
 ok('Giấy nháp có kích thước vẽ được',await p.evaluate(()=>document.getElementById('cvP').getBoundingClientRect().width>200));
 await p.click('.dgtb [data-t="tay"]');await p.waitForTimeout(100);
 ok('Thanh bút đổi dụng cụ thật (Tẩy)',await p.evaluate(()=>{const s=document.querySelector('#tools [data-t="tay"],#tools2 [data-t="tay"]');return s.classList.contains('on')&&document.querySelector('.dgtb [data-t="tay"]').classList.contains('on')}));
 await p.click('.dgtb [data-t="muc"]');
 await p.click('.dgtb [data-x]');await p.waitForTimeout(300);
 ok('Nút ✕ thu giấy nháp lại',!(await vis(p,'.rpane')));
 await p.click('.lcd');await p.keyboard.type('6*7');await p.keyboard.press('Enter');await p.waitForTimeout(300);
 await p.click('#kqbar [data-kq="nh"]');await p.waitForTimeout(400);
 ok('Nút Giấy nháp dưới kết quả tự kéo giấy ra và ghi',await vis(p,'.rpane')&&/Đã ghi/.test(await p.textContent('#kqbar [data-kq="nh"]')));
 /* phòng thi */
 await p.evaluate(()=>{document.body.classList.add('thi');fitCalc()});await p.waitForTimeout(200);
 ok('Phòng thi: ẩn hai cột nút và nút đổi chế độ',!(await vis(p,'.dgrail.l'))&&!(await vis(p,'.dgrail.r'))&&!(await vis(p,'#chedo'))&&!(await vis(p,'#ribbon')));
 await p.evaluate(()=>{document.body.classList.remove('thi');fitCalc()});
 /* đổi sang Chuyên nghiệp, lưu lại */
 await p.click('#chedo');await p.waitForTimeout(300);
 ok('Chuyên nghiệp: hiện ribbon, ẩn cột nút',await vis(p,'#ribbon')&&!(await vis(p,'.dgrail.l'))&&await vis(p,'.rpane'));
 ok('Chuyên nghiệp: bài tập trở về ngăn giấy như cũ',await p.evaluate(()=>document.getElementById('ltc').parentElement.classList.contains('rpane')));
 ok('Chuyên nghiệp: ô chọn máy về ribbon',await p.evaluate(()=>document.getElementById('model').closest('#mslot')!=null));
 ok('Nút đổi chế độ ghi "Đơn giản"',/Đơn giản/.test(await p.textContent('#chedo')));
 await p.reload();await p.waitForTimeout(2000);
 ok('Tải lại trang: nhớ chế độ Chuyên nghiệp',await p.evaluate(()=>!document.body.classList.contains('dg')&&localStorage.getItem('isa-chedo')==='cn'));
 await p.goto('https://xem.test/?chedo=dg');await p.waitForTimeout(2000);
 ok('Đường dẫn ?chedo=dg chọn sẵn Đơn giản',await p.evaluate(()=>document.body.classList.contains('dg')));
 /* tiếng Anh */
 await p.selectOption('#langsel','en');await p.waitForTimeout(400);
 ok('Tiếng Anh: nhãn cột và nút đổi chế độ',/History/.test(await p.textContent('.dgrail.l'))&&/Scratch paper/.test(await p.textContent('.dgrail.r'))&&/Professional/.test(await p.textContent('#chedo')));
 ok('Không lỗi trang (máy bàn)',p.err.length===0,p.err.join(' | '));await c.close();
 /* 2. Giáo viên, màn hình lớn */
 ({c,p}=await moi(b,{width:1920,height:1080},'gv'));await p.goto('https://xem.test/');await p.waitForTimeout(2500);await dep(p);
 ok('Giáo viên: có nút Giao bài ở cột Học',await vis(p,'.dgrail [data-dg="lopgv"]'));
 ok('Cột Học có Cẩm nang, Bấm máy và nhóm hướng dẫn (góp ý thầy 15/12/2026)',await p.evaluate(()=>['cntog','bmtog','abguide','abhd990','ablenh','abver'].every(k=>{const x=document.querySelector(`.dgrail.l [data-dg="${k}"]`);return x&&!x.hidden})&&!document.querySelector('.dgrail.r [data-dg="cntog"],.dgrail.r [data-dg="bmtog"]')));
 await c.close();
 /* 2b. Nghiên cứu: nhóm Làm bài ẩn trọn, cột Học vẫn có công cụ, không có vạch ngăn đôi */
 ({c,p}=await moi(b,{width:1366,height:768},'nc'));await p.goto('https://xem.test/');await p.waitForTimeout(2500);await dep(p);
 const nc=await p.evaluate(()=>{const n=document.querySelector('.dgrail.l'),hien=[...n.children].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none');
   let doi=false;hien.forEach((e,i)=>{if(e.classList.contains('sep')&&(i===0||i===hien.length-1||hien[i-1].classList.contains('sep')||hien[i-1].classList.contains('dgh')))doi=true});
   return{nut:hien.filter(e=>e.dataset.dg).map(e=>e.dataset.dg).join(),doi,cuon:n.scrollHeight>n.clientHeight+1}});
 ok('Nghiên cứu: cột Học có Lịch sử, Cẩm nang, Bấm máy, Hướng dẫn, Cách dùng 990, Danh sách lệnh, Phiên bản',nc.nut==='ls,cntog,bmtog,abguide,abhd990,ablenh,abver',nc.nut);
 ok('Nghiên cứu: không có vạch ngăn thừa, không phải cuộn cột',!nc.doi&&!nc.cuon,JSON.stringify(nc));
 const [tab]=await Promise.all([c.waitForEvent('page'),p.click('.dgrail [data-dg="ablenh"]')]);
 ok('Nút Danh sách lệnh mở trang tài liệu lệnh',/\/lenh-isacal-990$/.test(tab.url()),tab.url());
 await p.click('.dgrail [data-dg="abver"]');await p.waitForTimeout(600);
 ok('Nút Phiên bản mở lịch sử phiên bản',await p.evaluate(()=>{const t=document.getElementById('tpane');return!!t&&!t.hidden&&/1\.5/.test(t.textContent)}));
 ok('Không lỗi trang (nghiên cứu)',p.err.length===0,p.err.join(' | '));await c.close();
 ({c,p}=await moi(b,{width:1920,height:1080},'gv'));await p.goto('https://xem.test/');await p.waitForTimeout(2500);await dep(p);
 const s2=await p.evaluate(()=>document.getElementById('calc').getBoundingClientRect().height/document.querySelector('.app').getBoundingClientRect().height);
 ok('Màn hình 1920: máy to gần hết chiều cao',s2>0.85,s2.toFixed(2));
 /* đồ thị màn hình lớn 3D: đưa hình xuống giấy nháp (góp ý thầy 15/12/2026) */
 await p.click('.dgrail [data-dg="g3tog"]');await p.waitForTimeout(2500);
 const coNut=await vis(p,'[data-a="giay"]');ok('Đồ thị màn hình lớn có nút Lên giấy nháp',coNut);
 if(coNut){await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^3D$/.test(x.textContent.trim()));if(b)b.click()});await p.waitForTimeout(800);
  const n0=await p.evaluate(()=>NB.st.pages[NB.st.cur].ops.filter(o=>o.t==='img').length);
  await p.click('[data-a="giay"]');await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{const o=NB.st.pages[NB.st.cur].ops.filter(o=>o.t==='img');const l=o[o.length-1];return{n:o.length,jpg:l?/^data:image\/jpeg/.test(l.src):false,kb:l?Math.round(l.src.length/1024):0,w:l&&l.w,mo:document.body.classList.contains('dg-p')}});
  ok('Bấm Lên giấy nháp: thêm một ảnh JPEG vào tờ, kéo giấy nháp ra',r.n===n0+1&&r.jpg&&r.mo&&r.kb<400,JSON.stringify(r));
  await p.keyboard.press('Escape');await p.waitForTimeout(300);
  const px=await p.evaluate(()=>{const o=NB.st.pages[NB.st.cur].ops.filter(o=>o.t==='img').pop(),c=document.getElementById('cvP'),k=c.width/c.getBoundingClientRect().width*(c.width/parseFloat(c.style.width)>0?1:1),x=c.getContext('2d'),d=x.getImageData(Math.round((o.x+o.w/2)*c.width/parseFloat(c.style.width)),Math.round((o.y+o.h/2)*c.height/parseFloat(c.style.height)),1,1).data;return d[3]});
  ok('Ảnh đồ thị hiện thật trên tờ giấy',px>0,px);}
 ok('Không lỗi trang (giáo viên)',p.err.length===0,p.err.join(' | '));await c.close();
 /* 3. Điện thoại */
 const {devices}=require('playwright');({c,p}=await moi(b,devices['iPhone 13'],'hs'));await p.goto('https://xem.test/');await p.waitForTimeout(2500);await dep(p);
 ok('Điện thoại: không hiện cột nút, không hiện nút đổi chế độ',await p.evaluate(()=>document.body.classList.contains('one'))&&!(await vis(p,'.dgrail.l'))&&!(await vis(p,'#chedo')));
 ok('Điện thoại: máy tính vẫn hiện',await vis(p,'#calc'));
 ok('Không lỗi trang (điện thoại)',p.err.length===0,p.err.join(' | '));await c.close();
 await b.close();console.log(`\nKết quả: ${dat}/${dat+truot} đạt`);process.exit(truot?1:0)})();
