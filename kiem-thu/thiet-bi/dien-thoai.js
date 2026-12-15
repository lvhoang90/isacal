/* Kiểm thử trải nghiệm điện thoại, máy tính bảng (rà soát 14/12/2026).
   Cỡ: 360x740, 390x844, 412x915 (dọc), 844x390 (ngang), 768x1024 và 700x1000 (máy tính bảng), 1366x900 (máy tính để bàn, không được đổi).
   Kiểm: không tràn ngang; máy vừa bề ngang; phím đủ cỡ cả khi xoay ngang; chạm vào nhãn phía trên phím vẫn bấm được phím;
   vùng chạm thanh nút dưới kết quả và các nút nhỏ trên máy; thẻ ribbon đang chọn nằm trong dải thẻ; hộp thoại (đồ thị nhanh, đồ thị lớn,
   AI, chia sẻ, cân bằng PTHH, đăng nhập giáo viên) nằm trong màn hình hoặc cuộn được; bàn phím ảo không che ô đang gõ (giả lập bằng thu chiều cao).
   Không gửi gì lên AI, không gọi mạng ngoài. Chạy: node kiem-thu/thiet-bi/dien-thoai.js   (từ thư mục ứng dụng) */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const G=path.resolve(__dirname,'../..');const TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;for(const g of [G,path.join(G,'tai-nguyen-web')]){const f=path.join(g,u);if(f.startsWith(g)&&fs.existsSync(f)&&fs.statSync(f).isFile())return f}return null};
const LOAI={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.wasm':'application/wasm','.mjs':'text/javascript'};
let dat=0,truot=0;const ok=(ten,dk,ct)=>{dk?dat++:truot++;console.log((dk?'ĐẠT ':'TRƯỢT ')+ten+(ct!=null?'  ('+ct+')':''))};
let b;
async function moi(W,H,vt='nc'){const dt=W<1000;const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,isMobile:dt,hasTouch:dt});const err=[];
  await c.addInitScript(v=>{try{localStorage.setItem('mtct-vaitro',v);localStorage.setItem('mtct-990-ok','1');localStorage.setItem('mtct-ai-tour','1')}catch(e){}},vt);
  await c.route('https://xem.test/**',async r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);
    if(u.startsWith('/api/')||u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:LOAI[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
  await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort());
  const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));await p.goto('https://xem.test/');await p.waitForTimeout(2500);
  await p.evaluate(()=>document.querySelectorAll('.casdlg').forEach(x=>x.remove()));return {c,p,err}}
/* điện thoại (isMobile): trang rộng hơn màn hình thì trình duyệt thu nhỏ, innerWidth tăng theo; nên so với bề ngang thiết bị W */
const tranNgang=(p,W)=>p.evaluate(w=>innerWidth===w&&document.documentElement.scrollWidth<=w,W);
const bo=p=>p.evaluate(()=>{document.querySelectorAll('.casdlg,.exbr').forEach(x=>x.remove());const g=document.getElementById('gph');if(g&&!g.hidden){const x=document.getElementById('gx');if(x)x.click()}});
/* hộp thoại: nằm trong màn hình, hoặc cao hơn màn hình nhưng tự cuộn được */
const trongMH=(p,q)=>p.evaluate(q=>{const e=[...document.querySelectorAll(q)].filter(x=>x.getClientRects().length).pop();if(!e)return 'không thấy '+q;const r=e.getBoundingClientRect();
  const vua=r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;if(vua)return true;
  const s=getComputedStyle(e);return (/auto|scroll/.test(s.overflowY)&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&e.clientHeight<=innerHeight+1)?true:`[${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}] / ${innerWidth}x${innerHeight}`},q);
/* chiều cao vùng nhận chạm theo trục dọc qua tâm phần tử (đo bằng elementFromPoint, gồm cả ::after nới vùng chạm) */
const vungCham=(p,q)=>p.evaluate(q=>[...document.querySelectorAll(q)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2;let n=0;
  for(let y=Math.floor(r.top)-30;y<=r.bottom+30;y++){const t=document.elementFromPoint(x,y);if(t&&(t===e||e.contains(t)))n++}return n}),q);
(async()=>{b=await chromium.launch();
 /* 1. điện thoại dọc và ngang: máy tính */
 for(const [W,H] of [[360,740],[390,844],[412,915],[844,390]]){const ten=W+'x'+H,ngang=W>H;const {c,p,err}=await moi(W,H);
  ok(ten+': chế độ điện thoại, không tràn ngang lúc mở',await p.evaluate(()=>document.body.classList.contains('one'))&&await tranNgang(p,W));
  for(const m of ['c580vnx','c880btg','isa990']){
   await p.selectOption('#model',m);await p.waitForTimeout(700);await p.evaluate(()=>document.querySelectorAll('.casdlg').forEach(x=>x.remove()));
   if(m==='isa990')await p.waitForFunction(()=>CAS.st&&CAS.st.ok,null,{timeout:30000}).catch(()=>{});
   const d=await p.evaluate(()=>{const c=document.getElementById('calc').getBoundingClientRect();const k=[...document.querySelectorAll('#keys .row5 .k,#keys .row6 .k')].map(x=>x.getBoundingClientRect()).filter(r=>r.width);
     return {l:c.left,r:c.right,kw:Math.min(...k.map(r=>r.width)),kh:Math.min(...k.map(r=>r.height)),sw:document.documentElement.scrollWidth}});
   ok(`${ten} ${m}: máy nằm trọn bề ngang, không tràn`,d.l>=0&&d.r<=W&&d.sw<=W,JSON.stringify({l:Math.round(d.l),r:Math.round(d.r)}));
   ok(`${ten} ${m}: ô phím (gồm nhãn) đủ lớn để chạm (≥ 36x28)`,d.kw>=36&&d.kh>=28,Math.round(d.kw)+'x'+Math.round(d.kh));
   await p.click('.lcd');await p.keyboard.type('2+3*4');await p.keyboard.press('Enter');
   if(m==='isa990')await p.waitForFunction(()=>!CAS.st.busy&&CAS.st.h.length,null,{timeout:30000}).catch(()=>{});await p.waitForTimeout(300);
   if(ngang)await p.evaluate(()=>document.getElementById('kqbar').scrollIntoView({block:'center'}));
   const kq=await p.evaluate(()=>{const k=document.getElementById('kqbar');const r=k.getBoundingClientRect(),l=document.querySelector('#calc .lcd').getBoundingClientRect();
     return {an:k.hidden,trong:r.left>=l.left-24&&r.right<=l.right+24,cao:Math.min(...[...k.querySelectorAll('button')].map(x=>x.getBoundingClientRect().height))}});
   ok(`${ten} ${m}: có kết quả thì hiện thanh nút, nằm gọn dưới màn hình máy`,!kq.an&&kq.trong);
   const vc=await vungCham(p,'#kqbar button');
   ok(`${ten} ${m}: thanh nút dưới kết quả có vùng chạm cao ≥ 36 px`,vc.length===4&&Math.min(...vc)>=36,'cao '+Math.round(kq.cao)+' px, vùng chạm '+vc.join('/'));
   const chan=await p.evaluate(()=>{const bad=[];for(const k of document.querySelectorAll('#keys button')){const q=k.getBoundingClientRect();if(!q.width||q.bottom<0||q.top>innerHeight)continue;const e=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);if(e&&!(e===k||k.contains(e)))bad.push(k.textContent.trim())}return bad});
   ok(`${ten} ${m}: thanh nút không che tâm phím nào`,chan.length===0,chan.join(' '));
   await p.evaluate(()=>document.getElementById('calc').scrollIntoView({block:'start'}));
   const vn=await vungCham(p,'#calc #ranhap,#calc #lichsu,#calc #lcdmenu'+(m==='isa990'?',#calc #hd990':''));
   ok(`${ten} ${m}: nút nhỏ trên máy (Nháp, lịch sử, ⋮${m==='isa990'?', ?':''}) có vùng chạm ≥ 32 px`,vn.length>=3&&Math.min(...vn)>=32,vn.join('/'));
  }
  /* chạm vào nhãn chữ vàng phía trên phím (không trúng nút) vẫn bấm được phím đó */
  await p.selectOption('#model','c580vnx');await p.waitForTimeout(500);
  const pt=await p.evaluate(()=>{const k=[...document.querySelectorAll('#keys .k')].find(x=>x.querySelector('button').textContent.trim()==='7');k.scrollIntoView({block:'center'});const sl=k.querySelector('.sl').getBoundingClientRect(),bt=k.querySelector('button').getBoundingClientRect();return {x:sl.left+sl.width/2,y:(sl.top+bt.top)/2,tren:sl.top<bt.top}});
  /* bấm bằng con trỏ (không có bù chạm của trình duyệt) để kiểm đúng phần xử lý của ứng dụng */
  await p.mouse.click(pt.x,pt.y);await p.waitForTimeout(150);
  ok(ten+': bấm vào nhãn phía trên phím 7 (ngoài nút) thì máy nhận phím 7',pt.tren&&/7/.test(await p.evaluate(()=>document.querySelector('#scr').innerText)));
  if(ngang){const s=await p.evaluate(()=>{const lp=document.querySelector('.lpane');lp.scrollTop=lp.scrollHeight;const e=[...document.querySelectorAll('#keys button')].find(x=>x.textContent.trim()==='=').getBoundingClientRect();return e.bottom<=innerHeight&&e.top>=0});
   ok(ten+': máy lớn hơn chiều cao màn hình thì cuộn xuống tới phím =',s)}
  /* chế độ Giấy nháp, ribbon */
  await p.tap('#mtab [data-v="paper"]');await p.waitForTimeout(400);
  ok(ten+': Giấy nháp không tràn ngang',await tranNgang(p,W));
  /* đồ thị nhanh */
  await p.evaluate(()=>document.getElementById('gtog').click());await p.waitForTimeout(500);
  ok(ten+': đồ thị nhanh nằm trong màn hình',await trongMH(p,'#gph'));
  const gp=await p.evaluate(()=>{const r=document.getElementById('gpaper').getBoundingClientRect(),i=document.querySelector('#gfs input').getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0&&i.top>=0&&i.bottom<=innerHeight});
  ok(ten+': đồ thị nhanh thấy cả ô nhập hàm và nút Vẽ lên giấy',gp);
  /* bàn phím ảo: giả lập vùng nhìn thấy còn 55% chiều cao (thẻ viewport đặt interactive-widget=resizes-content) */
  await p.focus('#gfs input');await p.setViewportSize({width:W,height:Math.round(H*.55)});await p.waitForTimeout(700);
  ok(ten+': bàn phím ảo mở, ô nhập hàm đồ thị vẫn thấy',await p.evaluate(()=>{const r=document.activeElement.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));
  await p.setViewportSize({width:W,height:H});await p.waitForTimeout(400);await bo(p);
  /* đồ thị lớn */
  await p.evaluate(()=>MOD.run('dt',()=>DT3.open({tab:'2'})));await p.waitForSelector('.d3w',{timeout:10000}).catch(()=>{});await p.waitForTimeout(800);
  ok(ten+': đồ thị lớn nằm trong màn hình, không tràn ngang',(await trongMH(p,'.d3w'))===true&&await tranNgang(p,W),await trongMH(p,'.d3w'));
  await p.evaluate(()=>document.querySelectorAll('.d3w').forEach(x=>{const b=x.querySelector('.d3bt.x');if(b)b.click();else x.remove()}));await p.waitForTimeout(300);
  /* AI giải toán: chỉ mở khung, không gửi */
  await p.evaluate(()=>document.getElementById('aigo').click());await p.waitForTimeout(500);
  ok(ten+': khung AI mở, ô đề bài thấy được, không tràn ngang',await p.evaluate(()=>{const r=document.getElementById('aide').getBoundingClientRect();return r.width>0&&r.top>=0&&r.top<innerHeight&&document.documentElement.scrollWidth<=innerWidth})&&await tranNgang(p,W));
  await p.focus('#aide');await p.setViewportSize({width:W,height:Math.round(H*.55)});await p.waitForTimeout(700);
  ok(ten+': bàn phím ảo mở, ô đề bài AI vẫn thấy',await p.evaluate(()=>{const r=document.activeElement.getBoundingClientRect();return document.activeElement.id==='aide'&&r.top>=0&&r.top+24<=innerHeight}));
  await p.setViewportSize({width:W,height:H});await p.waitForTimeout(400);await p.evaluate(()=>document.getElementById('aigo').click());
  /* chia sẻ */
  await p.tap('#mtab [data-v="calc"]');await p.waitForTimeout(400);
  await p.evaluate(()=>document.querySelector('#kqbar [data-kq="cs"]').click());await p.waitForSelector('.csw',{timeout:8000}).catch(()=>{});
  ok(ten+': hộp chia sẻ nằm trong màn hình hoặc cuộn được',await trongMH(p,'.csw'));await bo(p);
  /* cân bằng PTHH */
  await p.evaluate(()=>document.getElementById('cbtog').click());await p.waitForSelector('.cbw #cbpt',{timeout:8000}).catch(()=>{});
  await p.fill('#cbpt','Al + HNO3 = Al(NO3)3 + NO + H2O');await p.evaluate(()=>document.getElementById('cbgo').click());await p.waitForSelector('.cbw .cbpt',{timeout:8000}).catch(()=>{});
  ok(ten+': hộp cân bằng PTHH nằm trong màn hình hoặc cuộn được, không tràn ngang',(await trongMH(p,'.cbw'))===true&&await p.evaluate(()=>{const w=document.querySelector('.cbw');return w.scrollWidth<=w.clientWidth+1}),await trongMH(p,'.cbw'));
  await bo(p);
  ok(ten+': không lỗi trang',err.length===0,err.join(' | ').slice(0,200));await c.close()}
 /* 2. thẻ Luyện tập, Lớp học (vai Tất cả công cụ để thấy cả hai thẻ) */
 for(const [W,H] of [[360,740],[844,390]]){const ten=W+'x'+H;const {c,p,err}=await moi(W,H,'all');
  await p.tap('#mtab [data-v="paper"]');await p.waitForTimeout(400);
  for(const [k,n] of [['lt','Luyện tập'],['gv','Lớp học']]){await p.evaluate(k=>document.querySelector(`#rtabs [data-rt="${k}"]`).click(),k);await p.waitForTimeout(400);
   ok(`${ten}: chọn thẻ ${n} thì thẻ hiện trong dải thẻ`,await p.evaluate(k=>{const t=document.querySelector(`#rtabs [data-rt="${k}"]`).getBoundingClientRect(),l=document.querySelector('#rtabs .rtl').getBoundingClientRect();return t.left>=l.left-1&&t.right<=l.right+1},k))}
  await p.evaluate(()=>document.querySelector('#rtabs [data-rt="lt"]').click());await p.evaluate(()=>document.getElementById('ltnew').click());await p.waitForTimeout(1200);
  ok(ten+': Luyện tập, Bài mới: không tràn ngang, ô đáp số thấy được',await tranNgang(p,W)&&await p.evaluate(()=>{const i=[...document.querySelectorAll('input')].find(x=>/đáp số/i.test(x.placeholder||''));if(!i)return false;i.scrollIntoView({block:'center'});const r=i.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));
  await p.evaluate(()=>document.querySelector('#rtabs [data-rt="gv"]').click());await p.evaluate(()=>document.querySelector('[data-gvt="moi"]').click());await p.waitForSelector('#gvthu',{timeout:8000}).catch(()=>{});await p.waitForTimeout(300);
  ok(ten+': hộp đăng nhập giáo viên nằm trong màn hình hoặc cuộn được',await trongMH(p,'.lopb'));
  const nb=await p.evaluate(()=>['#gvthu','#gvcu'].map(q=>{const e=document.querySelector(q),r=e.getBoundingClientRect(),lh=parseFloat(getComputedStyle(e).lineHeight)||18;return {h:r.height,w:r.width,dong:Math.round((r.height-12)/lh)}}));
  ok(ten+': nút Xem thử ngân hàng, Dùng không cần tài khoản không bị ép thành nhiều dòng (≤ 2 dòng, cao ≥ 36)',nb.every(x=>x.h>=36&&x.h<=64),JSON.stringify(nb.map(x=>Math.round(x.w)+'x'+Math.round(x.h))));
  ok(ten+': không tràn ngang, không lỗi trang',await tranNgang(p,W)&&err.length===0,err.join(' | ').slice(0,200));await c.close()}
 /* 3. máy tính bảng và máy tính để bàn */
 for(const [W,H] of [[768,1024],[700,1000],[1366,900]]){const ten=W+'x'+H;const {c,p,err}=await moi(W,H,'all');/* nhãn vai trò dài nhất */
  ok(ten+': không tràn ngang, nút ? ở góc phải nằm trong màn hình',await p.evaluate(w=>{const r=document.getElementById('helpbtn').getBoundingClientRect();return innerWidth===w&&document.documentElement.scrollWidth<=w&&r.right<=w&&r.width>0},W),await p.evaluate(()=>innerWidth+'/'+document.documentElement.scrollWidth));
  if(W>=1000){ok(ten+': máy tính để bàn không vào chế độ điện thoại, nhãn vai trò vẫn hiện',await p.evaluate(()=>!document.body.classList.contains('one')&&getComputedStyle(document.querySelector('#vtbtn .vtl')).display!=='none'));
   await p.selectOption('#model','c580vnx');await p.waitForTimeout(300);await p.click('.lcd');await p.keyboard.type('2+3*4');await p.keyboard.press('Enter');await p.waitForTimeout(300);
   ok(ten+': thanh nút dưới kết quả giữ cỡ cũ (chữ 11 px) trên máy tính để bàn',await p.evaluate(()=>getComputedStyle(document.querySelector('#kqbar button')).fontSize==='11px'))}
  ok(ten+': không lỗi trang',err.length===0,err.join(' | ').slice(0,200));await c.close()}
 await b.close();console.log(`\nTỔNG: đạt ${dat}/${dat+truot}`);process.exit(truot?1:0)})();
