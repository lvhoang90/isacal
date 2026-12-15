/* Kiểm thử lời giải từng bước của ISACAL 990VN PLUS (14/12/2026): mỗi dạng ít nhất 2 ví dụ.
   Kiểm: hộp lời giải có dòng "Ý tưởng", không báo "chưa có lời giải", có đáp số đúng (đáp số đã đối chiếu bằng SymPy).
   Chạy: node kiem-thu/thiet-bi/buoc-giai.js   (từ thư mục ứng dụng; trang phục vụ qua page.route, chặn mạng ngoài)
   Ghi thêm GHI=1 để in toàn bộ văn bản các hộp lời giải. */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const G=path.resolve(__dirname,'../..');const TRANG=['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].map(f=>path.join(G,f)).find(f=>fs.existsSync(f));
const tim=u=>{if(u==='/'||u==='/index.html')return TRANG;for(const g of [G,path.join(G,'tai-nguyen-web')]){const f=path.join(g,u);if(f.startsWith(g)&&fs.existsSync(f)&&fs.statSync(f).isFile())return f}return null};
const LOAI={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.wasm':'application/wasm','.mjs':'text/javascript'};
let dat=0,truot=0;const ok=(ten,dk,ct)=>{dk?dat++:truot++;console.log((dk?'ĐẠT ':'TRƯỢT ')+ten+(ct!=null&&!dk?'  ('+ct+')':''))};
/* [dạng, lệnh, các mẫu đáp số phải có trong văn bản hộp lời giải (đã bỏ khoảng trắng, đổi − thành -)] */
const BAI=[
 ['Nhân tử chung','2x^3-8x',['=2x(x-2)(x+2)$','Đặtnhântửchung$2x$']],
 ['Nhân tử chung','factor(3x^2*y-6x*y^2)',['=3xy(x-2y)$','Đặtnhântửchung$3xy$']],
 ['Hằng đẳng thức','4x^2-9y^2',['=(2x-3y)(2x+3y)$','A^2-B^2']],
 ['Hằng đẳng thức','x^3-8',['=(x-2)(x^{2}+2x+4)$','A^3-B^3']],
 ['Hằng đẳng thức','factor(x^2-4x+4)',['=(x-2)^{2}$','(A-B)^2']],
 ['Tam thức bậc hai','x^2-5x+6',['=(x-3)(x-2)$','\\Delta=1']],
 ['Tam thức bậc hai','factor(6x^2-x-1)',['=(2x-1)(3x+1)$','\\Delta=25']],
 ['Nhẩm nghiệm, Horner','x^3-6x^2+11x-6',['=(x-1)(x-3)(x-2)$','Horner']],
 ['Nhẩm nghiệm, Horner','factor(2x^3-3x^2-11x+6)',['=(2x-1)(x-3)(x+2)$','Horner']],
 ['Thêm bớt','x^4+4',['=(x^{2}-2x+2)(x^{2}+2x+2)$','Thêmvàbớt$4x^{2}$']],
 ['Thêm bớt','factor(x^4+4y^4)',['=(x^{2}-2xy+2y^{2})(x^{2}+2xy+2y^{2})$','Thêmvàbớt$4x^{2}y^{2}$']],
 ['Rút gọn phân thức','(x^2-4)/(x^2+4x+4)',['=\\frac{x-2}{x+2}$','x≠-2']],
 ['Rút gọn phân thức','simplify((x^3-1)/(x^2-1))',['=\\frac{x^{2}+x+1}{x+1}$','hiệuhailậpphương']],
 ['Khai triển','expand((x+1)^3)',['=x^{3}+3x^{2}+3x+1$','(A+B)^3']],
 ['Khai triển','(x-2)(x+2)+(2x+1)^2',['=5x^{2}+4x-3$']],
 ['Phương trình bậc hai (Δ)','x^2-5x+6=0',['S=\\{2;3\\}$','\\Delta=b^2-4ac=1']],
 ['Phương trình bậc hai (Δ\')','x^2-6x+5=0',['S=\\{1;5\\}$',"\\Delta'=b'^2-ac=4"]],
 ['Phương trình bậc hai vô nghiệm','x^2+x+1=0',['Vậyphươngtrìnhvônghiệm,$S=\\varnothing$']],
 ['Trùng phương','x^4-5x^2+4=0',['S=\\{-2;-1;1;2\\}$','$t=x^2$']],
 ['Trùng phương','x^4+x^2-6=0',['S=\\{-\\sqrt{2};\\sqrt{2}\\}$','loại']],
 ['Phương trình chứa căn','sqrt(x+3)=x-3',['S=\\{6\\}$','Bìnhphươnghaivế']],
 ['Phương trình chứa căn','sqrt(2x+1)=x-1',['S=\\{4\\}$','Bìnhphươnghaivế']],
 ['Phương trình mũ','9^x-4*3^x+3=0',['S=\\{0;1\\}$','$t=3^{x}$']],
 ['Phương trình mũ','2^(x+1)=16',['S=\\{3\\}$']],
 ['Phương trình logarit','log2(x-1)=3',['S=\\{9\\}$','x>1']],
 ['Phương trình logarit','ln(x)=2',['S=\\{e^{2}\\}$','x>0']],
 ['Phương trình bậc ba','x^3-3x+2=0',['S=\\{-2;1\\}$','Horner']],
 ['Hệ (thế)','x+y=3; x-y=1',['(x;y)=(2;1)$','phươngphápthế']],
 ['Hệ (cộng đại số)','2x+3y=7; 3x-2y=4',['(x;y)=(2;1)$','cộngđạisố']],
 ['Hệ vô nghiệm','x+y=3; 2x+2y=7',['Vậyhệphươngtrìnhvônghiệm']],
 ['Đạo hàm (tích)','diff(x^3*sin(x),x)',['Quytắctích',"y'=x^{2}*(3*\\sin(x)+x*\\cos(x))$"]],
 ['Đạo hàm (thương)','diff((x+1)/(x-1),x)',['Quytắcthương',"y'=-\\frac{2}{(x-1)^{2}}$"]],
 ['Đạo hàm (hàm hợp)','diff(sin(x^2)+e^(2x),x)',['Hàmhợp',"y'=2*e^{2*x}+2*x*\\cos(x^{2})$"]],
 ['Nguyên hàm (bảng)','integrate(x^2-1/x+cos(x),x)',['=\\frac{x^{3}}{3}-\\ln(|x|)+\\sin(x)+C$']],
 ['Nguyên hàm (đổi biến)','integrate(x*e^(x^2),x)',['Đổibiến','=\\frac{e^{x^{2}}}{2}+C$']],
 ['Nguyên hàm (đổi biến)','integrate(2x*cos(x^2),x)',['Đổibiến','=\\sin(x^{2})+C$']],
 ['Nguyên hàm (từng phần)','integrate(x*cos(x),x)',['Từngphần','=\\cos(x)+x*\\sin(x)+C$']],
 ['Tích phân','tp(x^2,0,1)',['=F(1)-F(0)=\\frac{1}{3}$']],
];
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:1366,height:900}});const err=[];
 await c.addInitScript(()=>{try{localStorage.setItem('mtct-vaitro','nc');localStorage.setItem('mtct-990-ok','1')}catch(e){}});
 await c.route('https://xem.test/**',async r=>{const u=decodeURIComponent(new URL(r.request().url()).pathname);
   if(u.startsWith('/api/')||u==='/sw.js')return r.fulfill({status:404,body:''});const f=tim(u);if(!f)return r.fulfill({status:404,body:''});return r.fulfill({status:200,contentType:LOAI[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)})});
 await c.route(/^https:\/\/(?!xem\.test)/,r=>r.abort());
 const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));
 await p.goto('https://xem.test/');await p.waitForTimeout(2500);await p.evaluate(()=>document.querySelectorAll('.casdlg').forEach(x=>x.remove()));
 await p.selectOption('#model','isa990');await p.waitForTimeout(800);await p.evaluate(()=>document.querySelectorAll('.casdlg').forEach(x=>x.remove()));
 await p.waitForFunction(()=>CAS.st&&CAS.st.ok,null,{timeout:30000}).catch(()=>{});
 ok('Lõi CAS sẵn sàng',await p.evaluate(()=>!!(CAS.st&&CAS.st.ok)));
 const giai=async lenh=>{await p.evaluate(()=>document.querySelectorAll('.casdlg').forEach(x=>x.remove()));await p.evaluate(l=>CAS.buoc(l),lenh);
   await p.waitForFunction(()=>!CAS.st.busy&&document.querySelector('.casdlg'),null,{timeout:30000}).catch(()=>{});
   /* đọc chữ trong hộp; công thức lấy lại mã TeX gốc ở thuộc tính data-tex (chữ hiển thị mất ngoặc vẽ bằng SVG) */
   return p.evaluate(()=>{const d=[...document.querySelectorAll('.casdlg')].pop();if(!d)return{t:'',li:[]};
     const li=[...d.querySelectorAll('.casbuoc li')].map(x=>{const y=x.cloneNode(true);y.querySelectorAll('[data-tex]').forEach(m=>m.replaceWith('$'+m.getAttribute('data-tex')+'$'));return y.textContent});
     return{t:d.innerText,li}})};
 const gon=t=>t.replace(/\\(left|right)/g,'').replace(/\\[,;!]/g,'').replace(/\\dfrac/g,'\\frac').replace(/\\cdot/g,'*').replace(/\s+/g,'').replace(/[−–]/g,'-').replace(/​/g,'');
 const dang=new Set();
 for(const[ten,lenh,mau]of BAI){const o=await giai(lenh);const t=gon(o.li.join('\n'));dang.add(ten);
   if(process.env.GHI)console.log('---',lenh,'\n'+o.li.join('\n'));
   const thieu=mau.filter(m=>!t.includes(m));
   ok(`${ten}: ${lenh}`,o.li.length>=3&&/^Ý tưởng:/.test(o.li[0]||'')&&!/chưa có lời giải/.test(o.t)&&!/CẢNH BÁO/.test(o.t)&&!thieu.length,(o.li[0]||'').slice(0,60)+' | thiếu: '+thieu.join(', ')+' | '+t.slice(0,300))}
 ok('Không có lỗi trang',err.length===0,err.join(' | ').slice(0,200));
 console.log(`\n== ${dat} đạt, ${truot} trượt (${BAI.length} ví dụ)`);await b.close();process.exit(truot?1:0)})();
