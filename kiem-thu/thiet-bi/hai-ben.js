/* Kiểm thử hai bên máy tính chế độ Đơn giản (15/12/2026, ý thầy "nút đóng, thu nhỏ phóng to nên để trên; Thư viện bấm máy, cẩm nang mặc định ở bên trái,
   AI và giấy nháp bên phải; chưa thấy có chỗ lôi ra/ẩn đi ngay trên trang mặc định"). Chạy: node kiem-thu/thiet-bi/hai-ben.js */
const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');
const G=path.resolve(__dirname,'../..');const TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;const f=path.join(G,u);return f.startsWith(G)&&fs.existsSync(f)&&fs.statSync(f).isFile()?f:null};
const LOAI={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.wasm':'application/wasm','.mjs':'text/javascript'};
let dat=0,truot=0;const ok=(ten,dk,ct)=>{dk?dat++:truot++;console.log((dk?'ĐẠT ':'TRƯỢT ')+ten+(ct!=null?'  ('+ct+')':''))};
async function moi(b,vp){const c=await b.newContext(vp.isMobile?vp:{viewport:vp});
  await c.addInitScript(()=>{try{if(!sessionStorage.getItem('kt')){sessionStorage.setItem('kt','1');localStorage.setItem('mtct-vaitro','nc');localStorage.setItem('mtct-990-ok','1')}}catch(e){}});
  await c.route('https://xem.test/**',async r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);
    if(u.startsWith('/api/')||u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:LOAI[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort());const p=await c.newPage();p.err=[];p.on('pageerror',e=>p.err.push(e.message));return {c,p}}
const R=(p,q)=>p.evaluate(q=>{const e=document.querySelector(q);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width>0?{l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,h:r.height}:null},q);
const vis=(p,q)=>p.evaluate(q=>{const e=document.querySelector(q);return !!(e&&!e.hidden&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0)},q);
(async()=>{const b=await chromium.launch();
 for(const [W,H] of [[1366,768],[1920,1080]]){const {c,p}=await moi(b,{width:W,height:H});await p.goto('https://xem.test/');await p.waitForTimeout(3500);
  const kl=await R(p,'.dgkeo.l'),kr=await R(p,'.dgkeo.r'),cn=await R(p,'#cnp .cnbox'),ca=await R(p,'#calc'),rp=await R(p,'.rpane');
  ok(W+': trang mặc định có tay kéo ở mép cột trái và mép cột phải',kl&&kr&&cn&&rp&&Math.abs(kl.l+9-cn.r)<20&&Math.abs(kr.l+9-rp.l)<20,JSON.stringify([kl,kr]));
  ok(W+': tay kéo không đè lên phím máy tính',kl.r<=ca.l+12&&kr.l>=ca.r-12,JSON.stringify([kl.r,ca.l,kr.l,ca.r]));
  if(W===1366){
   await p.click('.dgrail.l [data-dg="bmtog"]');await p.waitForSelector('#bmp:not([hidden]) .bmc',{timeout:10000}).catch(()=>{});await p.waitForTimeout(500);
   const bm=await R(p,'#bmp'),cn2=await R(p,'#cnp .cnbox');
   ok('Thư viện bấm máy mở ở cột trái, dưới Cẩm nang, không che máy',bm&&cn2&&bm.r<=ca.l+1&&Math.abs(bm.l-cn2.l)<3&&bm.t>=cn2.b-1,JSON.stringify([bm,cn2]));
   ok('Mở Bấm máy: nút ✕ và ⤢ ở thanh đầu khung',await p.evaluate(()=>{const h=document.querySelector('#bmp .bmhd');return !!(h.querySelector('.bmx')&&h.querySelector('.dkmax'))}));
   await p.click('.dgkeo.l');await p.waitForTimeout(600);
   ok('Bấm tay kéo trái: ẩn cả Cẩm nang và Bấm máy, tay kéo thành thẻ dọc sát cột Học',!(await vis(p,'#cnp'))&&!(await vis(p,'#bmp'))&&await p.evaluate(()=>document.querySelector('.dgkeo.l').classList.contains('thu')&&/Cẩm nang/.test(document.querySelector('.dgkeo.l').textContent)));
   const k2=await R(p,'.dgkeo.l'),rl=await R(p,'.dgrail.l');ok('Thẻ dọc nằm sát cột Học',k2&&Math.abs(k2.l-rl.r)<3,JSON.stringify([k2,rl]));
   await p.click('#calc .lcd').catch(()=>{});await p.click('.dgkeo.l');await p.waitForTimeout(1200);
   ok('Kéo ra lại: hiện đúng Cẩm nang và Bấm máy như trước khi ẩn',await vis(p,'#cnp')&&await vis(p,'#bmp')&&await p.evaluate(()=>document.body.classList.contains('dg-cn2')));
   ok('Kéo ra không lấy con trỏ khỏi máy tính',await p.evaluate(()=>!document.activeElement||!document.activeElement.closest('#cnp,#bmp')));
   await p.click('.dgkeo.r');await p.waitForTimeout(600);
   ok('Bấm tay kéo phải: ẩn AI giải toán và Giấy nháp',!(await vis(p,'#aic'))&&!(await vis(p,'.rpane')));
   const k3=await R(p,'.dgkeo.r'),rr=await R(p,'.dgrail.r');ok('Thẻ dọc phải nằm sát cột Công cụ',k3&&Math.abs(k3.r-rr.l)<3,JSON.stringify([k3,rr]));
   await p.click('.dgkeo.r');await p.waitForTimeout(800);
   ok('Kéo ra lại: hiện AI giải toán và Giấy nháp',await vis(p,'#aic')&&await vis(p,'.rpane'));
   await p.keyboard.press('Escape');await p.click('#calc .lcd').catch(()=>{});await p.keyboard.type('7*8');await p.keyboard.press('Enter');await p.waitForTimeout(300);
   ok('Máy tính vẫn gõ được sau khi ẩn hiện',/56/.test(await p.evaluate(()=>document.querySelector('#calc .lcd').innerText)));
   await p.click('.dgrail.r [data-dg="cbtog"]');await p.waitForSelector('#cbpt',{timeout:10000}).catch(()=>{});await p.waitForTimeout(500);
   const x=await R(p,'.exbr .exbrtop [data-x]'),ip=await R(p,'#cbpt');
   ok('Cân bằng PTHH: nút ✕ ở góc phải trên cùng, trên ô nhập',x&&ip&&x.b<=ip.t&&x.l>ip.l,JSON.stringify([x,ip]));
   ok('Cân bằng PTHH: không còn nút Đóng ở cuối khung',await p.evaluate(()=>{const a=[...document.querySelectorAll('.exbr .exbra')];return a.every(e=>getComputedStyle(e).display==='none'||!/Đóng/.test(e.textContent))}));
   ok('Cân bằng PTHH: có ⤢ cạnh ✕',await vis(p,'.exbr .exbrtop .dkmax'));
   await p.click('.exbr .exbrtop .dkmax');await p.waitForTimeout(400);
   ok('Bấm ⤢: khung phóng to',await p.evaluate(()=>document.querySelector('.exbr').classList.contains('dgmax')));
   await p.fill('#cbpt','H2 + O2 = H2O');await p.press('#cbpt','Enter');await p.waitForTimeout(400);
   ok('Cân bằng vẫn chạy: 2H2 + O2 = 2H2O',/2\s*H\s*2\s*\+\s*O\s*2\s*(=|→)\s*2\s*H\s*2\s*O/.test((await p.evaluate(()=>document.querySelector('.exbr').innerText)).replace(/[₂]/g,'2')));
   await p.click('.exbr .exbrtop [data-x]');await p.waitForTimeout(300);
   ok('Bấm ✕ trên cùng: đóng khung',!(await p.$('.exbr')));
   await p.reload();await p.waitForTimeout(3800);
   ok('Tải lại: giữ Cẩm nang, Bấm máy (trái), AI, Giấy nháp (phải) như lần dùng trước',await vis(p,'#cnp')&&await vis(p,'#bmp')&&await vis(p,'#aic')&&await vis(p,'.rpane'));
   ok('Tải lại: không lấy con trỏ',await p.evaluate(()=>document.activeElement===document.body));}
  ok(W+': không lỗi JavaScript',!p.err.length,p.err.join('|'));await c.close()}
 {const {c,p}=await moi(b,{width:1100,height:760});await p.goto('https://xem.test/');await p.waitForTimeout(3000);
  ok('Màn hẹp 1100: không hiện tay kéo (chưa có ba cột)',!(await vis(p,'.dgkeo.l'))&&!(await vis(p,'.dgkeo.r')));await c.close()}
 {const {c,p}=await moi(b,devices['iPhone 13']);await p.goto('https://xem.test/');await p.waitForTimeout(3000);
  ok('Điện thoại: không hiện tay kéo',!(await vis(p,'.dgkeo.l'))&&!(await vis(p,'.dgkeo.r')));
  ok('Điện thoại: không lỗi JavaScript',!p.err.length,p.err.join('|'));await c.close()}
 {const {c,p}=await moi(b,{width:1366,height:768});await p.goto('https://xem.test/?chedo=cn');await p.waitForTimeout(3000);
  ok('Chế độ Chuyên nghiệp: không hiện tay kéo',!(await vis(p,'.dgkeo.l'))&&!(await vis(p,'.dgkeo.r')));
  await p.evaluate(()=>{const b=document.querySelector('#cbtog');b&&b.click()});await p.waitForSelector('#cbpt',{timeout:10000}).catch(()=>{});await p.waitForTimeout(400);
  const x=await R(p,'.exbr .exbrtop [data-x]'),ip=await R(p,'#cbpt');
  ok('Chuyên nghiệp: Cân bằng PTHH có ✕ ở trên cùng',x&&ip&&x.b<=ip.t,JSON.stringify([x,ip]));await c.close()}
 await b.close();console.log(`TỔNG: đạt ${dat}/${dat+truot}`);process.exit(truot?1:0)})();
