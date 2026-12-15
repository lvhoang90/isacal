/* Đổi nhanh đơn vị góc bằng cách bấm chữ D / R / G trên màn hình máy (góp ý 15/12/2026), kèm điều kiện không được bấm.
   Chạy: node kiem-thu/thiet-bi/doi-goc.js   (từ thư mục ứng dụng) */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const G=path.resolve(__dirname,'../..'),TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;for(const g of [G,path.join(G,'tai-nguyen-web')]){const f=path.join(g,u);if(f.startsWith(g)&&fs.existsSync(f)&&fs.statSync(f).isFile())return f}return null};
let dat=0,truot=0;const ok=(t,c,x='')=>{c?dat++:truot++;console.log((c?'ĐẠT ':'TRƯỢT ')+t+(x?'  ('+x+')':''))};
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:800}});
 await c.route('https://xem.test/**',r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);if(u.startsWith('/api/')||u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});
  return r.fulfill({status:200,body:fs.readFileSync(f),headers:{'content-type':u.endsWith('.js')?'text/javascript':u.endsWith('.css')?'text/css':u.endsWith('.json')?'application/json':'text/html'}})});
 await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort());
 await c.addInitScript(()=>{try{localStorage.setItem('mtct-990-ok','1');localStorage.setItem('mtct-vaitro','nc')}catch(e){}});
 const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));await p.goto('https://xem.test/');await p.waitForTimeout(2500);
 const st=()=>p.evaluate(()=>({a:S.angle,h:S.hist.length,ans:S.ans.re,ind:document.getElementById('ind').innerText.replace(/\s+/g,' '),scr:document.getElementById('scr').innerText.replace(/\s+/g,' ')}));
 const bam=async ks=>{for(const k of ks){await p.evaluate(k=>{act(k);render()},k);await p.waitForTimeout(60)}};
 for(const m of ['c580vnx','c880btg']){await p.selectOption('#model',m);await p.waitForTimeout(600);
  let s=await st();ok(m+': mặc định đơn vị góc là D như máy thật',s.a==='D'&&/^D\b/.test(s.ind),s.ind);
  await bam(['ac','sin','d3','d0','eq']);s=await st();ok(m+': sin(30) = 1/2 ở D',Math.abs(s.ans-0.5)<1e-12,s.scr);const h0=s.h;
  await p.click('#ind .ang');await p.waitForTimeout(150);s=await st();
  ok(m+': bấm chữ D đổi sang R, kết quả đang hiện tính lại theo radian',s.a==='R'&&/^R\b/.test(s.ind)&&Math.abs(s.ans-Math.sin(30))<1e-12&&/0\.988/.test(s.scr),s.scr);
  ok(m+': tính lại không thêm dòng lịch sử',s.h===h0,s.h+' / '+h0);
  await p.click('#ind .ang');await p.waitForTimeout(150);s=await st();ok(m+': bấm tiếp sang G',s.a==='G'&&Math.abs(s.ans-Math.sin(30*Math.PI/200))<1e-12,s.scr);
  await p.click('#ind .ang');await p.waitForTimeout(150);s=await st();ok(m+': bấm tiếp về D',s.a==='D'&&Math.abs(s.ans-0.5)<1e-12,s.scr);
  await bam(['ac']);
 }
 /* màn hình CAS của ISACAL 990 không có lối tắt (CAS tính theo radian) */
 await p.selectOption('#model','isa990');await p.waitForTimeout(800);
 ok('ISACAL 990 ở màn hình CAS: chữ D không bấm được',await p.evaluate(()=>S.screen==='cas'&&!document.querySelector('#ind .ang')));
 ok('Không lỗi JS',!err.length,err.join(' | '));
 console.log(`== ${dat} đạt, ${truot} trượt`);await b.close();process.exit(truot?1:0)})();
