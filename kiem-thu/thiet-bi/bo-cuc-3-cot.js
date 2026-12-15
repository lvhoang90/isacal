/* Kiểm thử bố cục ba cột chế độ Đơn giản (15/12/2026, ý thầy "2 bên còn trống quá... bên trái là sổ tay công thức, bên phải là giấy nháp và AI giải toán"):
   máy tính để bàn rộng từ 1200 px tự mở Cẩm nang (trái máy tính), AI giải toán và Giấy nháp (phải); không chiếm con trỏ; đóng mục nào thì lần sau không tự mở;
   màn hẹp, điện thoại, chế độ Chuyên nghiệp giữ như cũ. Chạy: node kiem-thu/thiet-bi/bo-cuc-3-cot.js */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const G=path.resolve(__dirname,'../..');const TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;const f=path.join(G,u);return f.startsWith(G)&&fs.existsSync(f)&&fs.statSync(f).isFile()?f:null};
const LOAI={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.wasm':'application/wasm','.mjs':'text/javascript'};
let dat=0,truot=0;const ok=(ten,dk,ct)=>{dk?dat++:truot++;console.log((dk?'ĐẠT ':'TRƯỢT ')+ten+(ct!=null?'  ('+ct+')':''))};
async function moi(b,vp,x){const c=await b.newContext(vp.isMobile?vp:{viewport:vp});
  await c.addInitScript(x=>{try{if(!sessionStorage.getItem('kt')){sessionStorage.setItem('kt','1');localStorage.setItem('mtct-vaitro','nc');localStorage.setItem('mtct-990-ok','1');if(x)for(const k in x)localStorage.setItem(k,x[k])}}catch(e){}},x||null);
  await c.route('https://xem.test/**',async r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);
    if(u.startsWith('/api/')||u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:LOAI[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort());const p=await c.newPage();p.err=[];p.on('pageerror',e=>p.err.push(e.message));return {c,p}}
const R=(p,q)=>p.evaluate(q=>{const e=document.querySelector(q);if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width>0?{l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,h:r.height}:null},q);
const st=p=>p.evaluate(()=>({cnL:document.body.classList.contains('dg-cnL'),gn:document.body.classList.contains('dg-p'),cn:!!(document.getElementById('cnp')&&!document.getElementById('cnp').hidden),ai:!document.getElementById('aic').hidden}));
(async()=>{const b=await chromium.launch();
 for(const [W,H] of [[1366,768],[1920,1080],[1280,720]]){
  const {c,p}=await moi(b,{width:W,height:H});await p.goto('https://xem.test/');await p.waitForTimeout(3500);
  const s=await st(p),cn=await R(p,'#cnp .cnbox'),ca=await R(p,'#calc'),ai=await R(p,'#aic'),dk=await R(p,'.desk'),rl=await R(p,'.dgrail.l'),rr=await R(p,'.dgrail.r');
  ok(W+': tự mở Cẩm nang, AI giải toán, Giấy nháp',s.cn&&s.ai&&s.gn&&s.cnL,JSON.stringify(s));
  ok(W+': Cẩm nang bên trái máy tính, sát cột Học, không đè máy',cn&&ca&&rl&&cn.l>=rl.r&&cn.l-rl.r<=14&&cn.r<=ca.l,JSON.stringify([rl&&rl.r,cn&&[cn.l,cn.r],ca&&ca.l]));
  ok(W+': AI trên, Giấy nháp dưới, cùng cột bên phải máy tính',ai&&dk&&ai.l>=ca.r&&Math.abs(ai.l-dk.l)<2&&ai.b<=dk.t+2&&dk.r<=rr.l+1,JSON.stringify([ai&&[ai.l,ai.t,ai.b],dk&&[dk.l,dk.t,dk.r]]));
  ok(W+': hai bên không còn khoảng trống lớn (khe ≤ 24 px)',ca.l-cn.r<=24&&ai.l-ca.r<=24,[Math.round(ca.l-cn.r),Math.round(ai.l-ca.r)].join());
  ok(W+': máy tính đủ lớn (≥ 80% chiều cao vùng làm việc)',ca.h>=(await p.evaluate(()=>document.querySelector('.app').clientHeight))*0.8,Math.round(ca.h));
  ok(W+': tự mở không lấy con trỏ, gõ phím vào máy tính',await p.evaluate(()=>document.activeElement===document.body));
  if(W===1366){
   await p.keyboard.type('12+3');await p.keyboard.press('Enter');await p.waitForTimeout(300);
   ok('Gõ 12+3 = ra 15 trên máy',/15/.test(await p.evaluate(()=>document.querySelector('#calc .lcd').innerText)));
   await p.click('#cnp .lx');await p.waitForTimeout(500);const s2=await st(p);
   ok('Đóng Cẩm nang: bỏ cột trái, máy dời sang trái',!s2.cn&&!s2.cnL&&(await R(p,'#calc')).l<rl.r+40);
   await p.click('#aix');await p.waitForTimeout(400);
   await p.reload();await p.waitForTimeout(3500);const s3=await st(p);
   ok('Tải lại: không tự mở lại mục đã đóng, giấy nháp vẫn mở',!s3.cn&&!s3.ai&&s3.gn,JSON.stringify(s3));
   await p.click('.dgrail.l [data-dg="cntog"]');await p.waitForTimeout(1200);
   ok('Mở lại Cẩm nang từ cột Công cụ: về cột trái',(await st(p)).cnL);
   await p.click('.dgrail.r [data-dg="gtog"]');await p.waitForTimeout(1000);const g=await R(p,'.gph');
   ok('Mở Đồ thị: gắn bên phải máy tính, không đè Cẩm nang',g&&g.l>=(await R(p,'#calc')).r,g&&Math.round(g.l));}
  ok(W+': không lỗi JavaScript',!p.err.length,p.err.join('|'));await c.close()}
 /* màn hẹp: không đủ chỗ thì giữ như cũ (chỉ máy tính) */
 {const {c,p}=await moi(b,{width:1100,height:760});await p.goto('https://xem.test/');await p.waitForTimeout(3000);const s=await st(p);
  ok('Màn 1100 px: không tự mở ba cột',!s.cn&&!s.ai&&!s.gn&&!s.cnL,JSON.stringify(s));await c.close()}
 /* chế độ Chuyên nghiệp */
 {const {c,p}=await moi(b,{width:1366,height:768},{'isa-chedo':'cn'});await p.goto('https://xem.test/');await p.waitForTimeout(3000);const s=await st(p);
  ok('Chế độ Chuyên nghiệp: không tự mở',!s.cn&&!s.ai&&!s.cnL,JSON.stringify(s));await c.close()}
 /* điện thoại */
 {const {c,p}=await moi(b,{...require('playwright').devices['iPhone 13']});await p.goto('https://xem.test/');await p.waitForTimeout(3000);const s=await st(p);
  ok('Điện thoại: không tự mở',!s.cn&&!s.ai&&!s.cnL,JSON.stringify(s));await c.close()}
 await b.close();console.log(`TỔNG: đạt ${dat}/${dat+truot}`);process.exit(truot?1:0)})();
