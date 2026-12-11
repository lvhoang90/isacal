/* Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later */
/* ISA Calculator, Lớp học: giáo viên giao bài, học sinh vào bài (LOP). Tách khỏi tệp chính ngày 10/12/2026 để trang mở nhẹ hơn; nạp lười qua MOD.load.
   Dùng chung phạm vi toàn cục với tệp chính (S, $, render, ...). */
const LOP=(()=>{
  const LG=()=>(window.ISA_LANG&&ISA_LANG.get())||'vi';
  const tt=(v,e,z)=>{const L=LG();return L==='en'&&e!=null?e:L==='zh'&&z!=null?z:v};
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const KS='mtct-gv-bai';
  const ds=()=>{try{return JSON.parse(localStorage.getItem(KS)||'[]')}catch(e){return[]}};
  const luu=a=>{try{localStorage.setItem(KS,JSON.stringify(a.slice(0,60)))}catch(e){}};
  const goi=async o=>{let r;try{r=await fetch(LOP_API(),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)})}catch(e){throw new Error(tt('Không kết nối được máy chủ. Kiểm tra mạng.','Cannot reach the server. Check the connection.','无法连接服务器，请检查网络。'))}
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.loi||tt('Máy chủ lỗi','Server error','服务器错误'));return j};
  const link=ma=>'https://cal.isavietnam.app/?lop='+ma;
  const ngay=t=>t?new Date(t).toLocaleDateString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
  const gio=t=>t?new Date(t).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'}):'';
  const so=(x,d=1)=>(Math.round(x*10**d)/10**d).toString().replace('.',',');
  const tenDang=k=>{const o=document.querySelector(`#ltg option[value="${k}"]`);return o?o.textContent:(LT.G[k]?LT.G[k].n:k)};
  let w=null;
  function dong(){if(w){w.remove();w=null;document.removeEventListener('keydown',escK)}}
  const escK=e=>{if(e.key==='Escape')dong()};
  function mo(html,cls){dong();w=document.createElement('div');w.className='exbr';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
    w.innerHTML=`<div class="exbrb lopb ${cls||''}">${html}</div>`;document.body.appendChild(w);w.onclick=e=>{if(e.target===w)dong()};document.addEventListener('keydown',escK);return w}
  const chep=(t,b)=>{const x=()=>{if(b){const o=b.textContent;b.textContent=tt('Đã chép','Copied','已复制');setTimeout(()=>b.textContent=o,1500)}};
    if(navigator.clipboard)navigator.clipboard.writeText(t).then(x,()=>prompt('',t));else prompt('',t)};

  /* ===== Tài khoản giáo viên, ngân hàng câu hỏi (10/12/2026) ===== */
  const KT='mtct-gv-tk';let TK=(()=>{try{return JSON.parse(localStorage.getItem(KT)||'null')}catch(e){return null}})();
  const setTK=v=>{TK=v;try{v?localStorage.setItem(KT,JSON.stringify(v)):localStorage.removeItem(KT)}catch(e){}};
  const GV_API=()=>LOP_API().replace(/\/lop$/,'/gv');
  let mode='tk';const veDs=()=>mode==='cu'?gvCu('ds'):gv('ds');
  const post=async(url,o)=>{let r;try{r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)})}catch(e){throw new Error(tt('Không kết nối được máy chủ. Kiểm tra mạng.','Cannot reach the server. Check the connection.','无法连接服务器，请检查网络。'))}
    const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.loi||tt('Máy chủ lỗi','Server error','服务器错误'));e.status=r.status;if(r.status===401&&o.tk&&o.lam!=='dang_nhap'){setTK(null);NH=null}throw e}return j};
  const gvGoi=o=>post(GV_API(),{...o,tk:TK&&TK.tk});
  const lopTK=o=>post(LOP_API(),{...o,tk:TK&&TK.tk});
  const LOAI=()=>({tn:tt('Trắc nghiệm','Multiple choice','单选题'),ds:tt('Đúng sai','True/False','判断题'),tl:tt('Trả lời ngắn','Short answer','填空题')});
  const MUC=()=>({nb:tt('Nhận biết','Recall','识记'),th:tt('Thông hiểu','Understanding','理解'),vd:tt('Vận dụng','Application','应用'),vdc:tt('Vận dụng cao','Advanced','高阶应用')});
  const KHOI=['6','7','8','9','10','11','12','ĐH'];
  let NH=null;const napNH=async(moi)=>{if(!NH||moi)NH=(await gvGoi({lam:'nh_ds'})).ds;return NH};
  const thuong=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
  const tex=s=>{try{return TEX.doc(String(s||''))}catch(e){return E(s)}};
  const loiMang=(x)=>`<p class="sai">${E(x.message)}</p>`;

  function gv(tab){mode='tk';if(!TK)return dangNhap();return gvTK(tab||'ds')}
  function dangNhap(dk){
    mo(`<header class="bhd"><div class="beye">${tt('Lớp học · giáo viên','Class · teacher','班级 · 教师')}</div><h3>${dk?tt('Tạo tài khoản giáo viên','Create a teacher account','创建教师账号'):tt('Đăng nhập giáo viên','Teacher sign-in','教师登录')}</h3>
      <p>${tt('Có tài khoản, thầy cô soạn ngân hàng câu hỏi, giao bài và xem kết quả trên mọi máy.','With an account you can build a question bank, assign work and see results on any device.','有账号即可建题库、布置作业并在任何设备查看成绩。')}</p></header>
      <nav class="loptab"><button data-t="0" class="${dk?'':'on'}">${tt('Đăng nhập','Sign in','登录')}</button><button data-t="1" class="${dk?'on':''}">${tt('Tạo tài khoản','Create account','注册')}</button></nav>
      <form class="lopf gvf" autocomplete="on">
        <div class="lopr"><label>${tt('Tên đăng nhập','Username','用户名')}<input id="gvu" name="username" autocomplete="username" maxlength="24" placeholder="${tt('ví dụ: co.lan.thpta','e.g. ms.lan','例：ms.lan')}" spellcheck="false" autocapitalize="off"></label>
          <label>${tt('Mật khẩu','Password','密码')}<input id="gvmk" type="password" name="password" autocomplete="${dk?'new-password':'current-password'}" maxlength="100"></label></div>
        ${dk?`<div class="lopr"><label>${tt('Họ tên giáo viên','Full name','姓名')}<input id="gvten" maxlength="60" placeholder="${tt('Nguyễn Thị Lan','Jane Doe','张老师')}"></label><label>${tt('Trường (không bắt buộc)','School (optional)','学校（可选）')}<input id="gvtr" maxlength="100"></label></div>
        <p class="lopnote">${tt('Tên đăng nhập 4 đến 24 ký tự: chữ thường không dấu, số, dấu chấm, gạch dưới. Mật khẩu từ 8 ký tự, có cả chữ và số. Máy chủ chỉ lưu tên đăng nhập, họ tên, trường và bản băm mật khẩu; không thu email, số điện thoại. Quên mật khẩu: nhờ quản trị ISA đặt lại.','Username: 4–24 lowercase letters, digits, dots or underscores. Password: 8+ characters with letters and digits. Only username, name, school and a password hash are stored; no email or phone. Forgot your password? Ask the ISA admin to reset it.','用户名4–24位小写字母、数字、点或下划线。密码至少8位，含字母和数字。仅保存用户名、姓名、学校和密码哈希，不收集邮箱和电话。忘记密码请联系ISA管理员重置。')}</p>`:''}
        <div class="exbra"><span class="sai" id="gverr"></span><button type="button" class="bbtn" id="gvcu" title="${tt('Giao bài như trước, mã và khóa lưu trên máy này','Assign the old way; code and key saved on this device','按旧方式布置，代码和密钥保存在本机')}">${tt('Dùng không cần tài khoản','Continue without an account','不登录继续')}</button><button type="submit" class="bbtn go" id="gvgo">${dk?tt('Tạo tài khoản','Create account','注册'):tt('Đăng nhập','Sign in','登录')}</button></div></form>`);
    w.querySelector('.loptab').onclick=e=>{const t=e.target.closest('button');if(t)dangNhap(t.dataset.t==='1')};
    w.querySelector('#gvcu').onclick=()=>gvCu();
    w.querySelector('form').onsubmit=async e=>{e.preventDefault();const er=w.querySelector('#gverr'),b=w.querySelector('#gvgo');er.textContent='';b.disabled=true;
      try{const o={lam:dk?'dang_ky':'dang_nhap',u:w.querySelector('#gvu').value,mk:w.querySelector('#gvmk').value};if(dk){o.ten=w.querySelector('#gvten').value;o.truong=w.querySelector('#gvtr').value}
        const j=await post(GV_API(),o);setTK({tk:j.tk,u:j.u,ten:j.ten,truong:j.truong});NH=null;gvTK(ds().length?'ds':'nh')}catch(x){er.textContent=x.message;b.disabled=false}};
    setTimeout(()=>{const u=w&&w.querySelector('#gvu');u&&u.focus()},50)}

  const gvHead=()=>`<header class="bhd gvhd"><div><div class="beye">${tt('Lớp học · giáo viên','Class · teacher','班级 · 教师')}</div><h3>${E(TK.ten)}</h3><p>${TK.truong?E(TK.truong)+' · ':''}${tt('tài khoản','account','账号')} <b>${E(TK.u)}</b></p></div></header>`;
  const gvTabs=t=>`<nav class="loptab">${[['ds',tt('Bài đã giao','Assignments','已布置')],['moi',tt('Giao bài mới','New assignment','布置新作业')],['nh',tt('Ngân hàng câu hỏi','Question bank','题库')+(NH?` (${NH.length})`:'')],['td',tt('Tiến độ lớp','Class progress','班级进度')],['tk',tt('Tài khoản','Account','账号')]].map(([k,l])=>`<button data-t="${k}" class="${t===k?'on':''}">${l}</button>`).join('')}</nav>`;
  function khung(t,body,cls){mo(`${gvHead()}${gvTabs(t)}<div class="lopf gvb">${body}</div>`,'lopwide gvw '+(cls||''));
    w.querySelector('.loptab').onclick=e=>{const b=e.target.closest('button');if(b)gvTK(b.dataset.t)};{const o=w.querySelector('.loptab .on'),n=w.querySelector('.loptab');if(o&&n.scrollWidth>n.clientWidth)n.scrollLeft=o.offsetLeft-(n.clientWidth-o.offsetWidth)/2}}
  function gvTK(t,arg){if(!TK)return dangNhap();
    if(t==='ds')return tabDs();if(t==='moi')return tabMoi(arg);if(t==='nh')return tabNh();if(t==='td')return tabTd(arg);if(t==='tk')return tabTk();if(t==='sua')return suaCau(arg)}
  const het401=x=>{if(x.status===401){dangNhap();return true}return false};

  /* --- Bài đã giao --- */
  async function tabDs(){khung('ds',`<p class="lopnote">${tt('Đang tải…','Loading…','加载中…')}</p>`);let a;
    try{a=(await gvGoi({lam:'bai_ds'})).ds}catch(x){if(het401(x))return;w.querySelector('.gvb').innerHTML=loiMang(x);return}
    const cu=ds();
    w.querySelector('.gvb').innerHTML=`${cu.length?`<div class="gvcu"><span>${tt(`Máy này còn ${cu.length} bài giao kiểu cũ (mã + khóa). Chuyển vào tài khoản để xem trên mọi máy.`,`${cu.length} older assignment(s) on this device. Move them into your account.`,`本机有 ${cu.length} 个旧作业，可移入账号。`)}</span><button class="bbtn" id="gvnhan">${tt('Chuyển vào tài khoản','Move into account','移入账号')}</button></div>`:''}
      ${a.length?`<ul class="lopl">${a.map((b,i)=>`<li><div><b>${E(b.ten)} ${KHOA.nhan(b)}</b><span>${b.lop?tt('Lớp','Class','班级')+' '+E(b.lop)+' · ':''}${b.so_cau} ${tt('câu','q.','题')}${b.co_cau?` (${b.co_cau} ${tt('câu tự soạn','own','自编')})`:''} · ${b.phut} ${tt('phút','min','分钟')} · ${tt('mã','code','代码')} <code>${b.ma}</code>${b.han?' · '+tt('hạn','due','截止')+' '+ngay(b.han):''} · <b>${b.so_nop}</b> ${tt('em đã nộp','submitted','人已交')}</span></div>
        <div class="lopbt"><button class="bbtn go" data-kq="${i}">${tt('Kết quả','Results','成绩')}</button><button class="bbtn" data-cl="${i}">${tt('Chép link','Copy link','复制链接')}</button><button class="bbtn" data-xo="${i}">${tt('Xóa','Delete','删除')}</button></div></li>`).join('')}</ul>`
      :`<div class="gvtrong"><p>${tt('Chưa có bài nào. Soạn câu trong Ngân hàng câu hỏi hoặc chọn dạng bài có sẵn, rồi giao cho lớp.','No assignments yet. Build your bank or pick ready-made question types, then assign.','还没有作业。先建题库或选择现成题型再布置。')}</p><button class="bbtn go" data-go="moi">${tt('Giao bài mới','New assignment','布置新作业')}</button></div>`}
      <div class="exbra"><span class="sai" id="lperr"></span><button class="bbtn" data-x>${tt('Đóng','Close','关闭')}</button></div>`;
    const v=w.querySelector('.gvb');v.querySelector('[data-x]').onclick=dong;
    v.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.go)return gvTK(b.dataset.go);
      if(b.dataset.kq!=null)return ketQua({...a[+b.dataset.kq],tkm:1});
      if(b.dataset.cl!=null)return chep(link(a[+b.dataset.cl].ma),b);
      if(b.dataset.xo!=null){const x=a[+b.dataset.xo];if(!confirm(tt(`Xóa bài “${x.ten}” và toàn bộ kết quả của học sinh? Không khôi phục được.`,`Delete “${x.ten}” and all student results? This cannot be undone.`,`删除“${x.ten}”及全部学生成绩？无法恢复。`)))return;
        try{await lopTK({lam:'xoa',ma:x.ma})}catch(er){v.querySelector('#lperr').textContent=er.message;return}tabDs();return}
      if(b.id==='gvnhan'){b.disabled=true;const con=[];let ok=0;for(const x of ds()){try{await gvGoi({lam:'bai_nhan',ma:x.ma,khoa:x.khoa});ok++}catch(er){if(er.status!==404)con.push(x)}}luu(con);
        if(con.length)alert(tt(`Đã chuyển ${ok} bài. ${con.length} bài chưa chuyển được, vẫn giữ trên máy này.`,`${ok} moved. ${con.length} could not be moved and stay on this device.`,`已移入 ${ok} 个，${con.length} 个未能移入。`));tabDs()}}}

  /* --- Ngân hàng câu hỏi --- */
  let loc={q:'',loai:'',muc:'',cd:'',kh:'',ch:'',bi:''},chon=new Set();
  const cauTom=c=>`<span class="gvtag t-${c.loai}">${LOAI()[c.loai]}</span><span class="gvtag">${MUC()[c.muc]||''}</span>${c.khoi?`<span class="gvtag">${tt('Lớp','Gr.','年级')} ${E(c.khoi)}</span>`:''}${c.chuong?`<span class="gvtag ch">${E(c.chuong)}</span>`:''}${c.bai?`<span class="gvtag bi">${E(c.bai)}</span>`:''}${c.chu_de?`<span class="gvtag cd">${E(c.chu_de)}</span>`:''}`;
  const locNH=a=>{const q=thuong(loc.q);return a.filter(c=>(!loc.loai||c.loai===loc.loai)&&(!loc.muc||c.muc===loc.muc)&&(!loc.cd||c.chu_de===loc.cd)&&(!loc.kh||c.khoi===loc.kh)&&(!loc.ch||c.chuong===loc.ch)&&(!loc.bi||c.bai===loc.bi)&&(!q||thuong(c.de+' '+c.chu_de+' '+(c.chuong||'')+' '+(c.bai||'')).includes(q)))};
  const xepCB=(a,b)=>String(a).localeCompare(String(b),'vi',{numeric:true});
  const boLoc=a=>{const cds=[...new Set(a.map(c=>c.chu_de).filter(Boolean))].sort();const khs=KHOI.filter(k=>a.some(c=>c.khoi===k));
    const a2=a.filter(c=>!loc.kh||c.khoi===loc.kh),chs=[...new Set(a2.map(c=>c.chuong).filter(Boolean))].sort(xepCB),bis=[...new Set(a2.filter(c=>!loc.ch||c.chuong===loc.ch).map(c=>c.bai).filter(Boolean))].sort(xepCB);
    const sel=(k,l,v)=>v.length?`<select data-l="${k}"><option value="">${l}</option>${v.map(x=>`<option${loc[k]===x?' selected':''}>${E(x)}</option>`).join('')}</select>`:'';
    return`<div class="gvloc"><input class="gvq" placeholder="${tt('Tìm trong đề, chủ đề…','Search…','搜索…')}" value="${E(loc.q)}"><select data-l="loai"><option value="">${tt('Mọi loại','All types','全部题型')}</option>${Object.entries(LOAI()).map(([k,v])=>`<option value="${k}"${loc.loai===k?' selected':''}>${v}</option>`).join('')}</select>
      <select data-l="muc"><option value="">${tt('Mọi mức độ','All levels','全部层次')}</option>${Object.entries(MUC()).map(([k,v])=>`<option value="${k}"${loc.muc===k?' selected':''}>${v}</option>`).join('')}</select>
      ${sel('kh',tt('Mọi lớp','All grades','全部年级'),khs)}${sel('ch',tt('Mọi chương','All chapters','全部章'),chs)}${sel('bi',tt('Mọi bài','All lessons','全部课'),bis)}
      <select data-l="cd"><option value="">${tt('Mọi chủ đề','All topics','全部主题')}</option>${cds.map(k=>`<option${loc.cd===k?' selected':''}>${E(k)}</option>`).join('')}</select></div>`};
  const ganLoc=(root,ve)=>{root.querySelectorAll('.gvloc select').forEach(s=>s.onchange=()=>{loc[s.dataset.l]=s.value;if(s.dataset.l==='kh'){loc.ch='';loc.bi=''}if(s.dataset.l==='ch')loc.bi='';ve()});
    const q=root.querySelector('.gvq');q.oninput=()=>{loc.q=q.value;clearTimeout(q._t);q._t=setTimeout(()=>{ve();const n=w.querySelector('.gvq');if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)}};
  async function tabNh(){khung('nh',`<p class="lopnote">${tt('Đang tải ngân hàng…','Loading…','加载中…')}</p>`);
    try{await napNH()}catch(x){if(het401(x))return;w.querySelector('.gvb').innerHTML=loiMang(x);return}veNh()}
  function veNh(){const a=NH,L=locNH(a);chon=new Set([...chon].filter(id=>a.some(c=>c.id===id)));
    khung('nh',`<div class="gvbar"><button class="bbtn go" data-a="them">+ ${tt('Thêm câu','Add question','添加题目')}</button><button class="bbtn" data-a="mau" title="${tt('Lấy một câu sinh từ các dạng bài có sẵn của ISA Calculator rồi sửa lại','Generate from ISA Calculator question types, then edit','从ISA题型生成后修改')}">${tt('Tạo từ mẫu ISA','From ISA templates','从ISA模板')}</button><button class="bbtn" data-a="nhap">${tt('Nhập file','Import','导入')}</button><button class="bbtn" data-a="xuat"${a.length?'':' disabled'}>${tt('Xuất file','Export','导出')}</button><span class="sp"></span><span class="gvdem">${a.length} ${tt('câu','questions','题')}</span></div>
      ${a.length?boLoc(a):''}
      ${chon.size?`<div class="gvchon"><b>${tt(`Đã chọn ${chon.size} câu`,`${chon.size} selected`,`已选 ${chon.size} 题`)}</b><button class="bbtn go" data-a="giao">${tt('Giao các câu đã chọn','Assign selected','布置所选')}</button><button class="bbtn" data-a="bochon">${tt('Bỏ chọn','Clear','取消')}</button><button class="bbtn" data-a="xoachon">${tt('Xóa các câu đã chọn','Delete selected','删除所选')}</button></div>`:''}
      ${a.length?(L.length?`<ul class="gvnh">${L.map(c=>`<li class="${chon.has(c.id)?'on':''}"><label class="gvck"><input type="checkbox" data-c="${c.id}"${chon.has(c.id)?' checked':''}></label><div class="gvnd"><div class="gvtags">${cauTom(c)}</div><div class="gvde">${tex(c.de.length>260?c.de.slice(0,260)+'…':c.de)}</div></div><div class="gvact"><button class="bbtn" data-s="${c.id}">${tt('Sửa','Edit','编辑')}</button><button class="bbtn" data-d="${c.id}" title="${tt('Xóa','Delete','删除')}">✕</button></div></li>`).join('')}</ul>`:`<p class="lopnote">${tt('Không có câu khớp bộ lọc.','No questions match.','没有匹配的题目。')}</p>`)
        :`<div class="gvtrong"><p>${tt('Ngân hàng chưa có câu nào. Thêm câu tự soạn, tạo từ mẫu ISA, hoặc nhập file CSV (mở bằng Excel) theo file mẫu.','Your bank is empty. Add questions, generate from ISA templates, or import a CSV file.','题库为空。可自编、从ISA模板生成或导入CSV。')}</p></div>`}
      <input type="file" id="gvfile" accept=".csv,.json,text/csv,application/json" hidden>
      <div class="exbra"><span class="sai" id="lperr"></span><button class="bbtn" data-x>${tt('Đóng','Close','关闭')}</button></div>`);
    const v=w.querySelector('.gvb');v.querySelector('[data-x]').onclick=dong;if(a.length)ganLoc(v,veNh);
    v.onchange=e=>{const c=e.target.dataset.c;if(c){e.target.checked?chon.add(c):chon.delete(c);veNh()}};
    v.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const er=v.querySelector('#lperr');
      if(b.dataset.s)return suaCau(NH.find(c=>c.id===b.dataset.s));
      if(b.dataset.d){const c=NH.find(x=>x.id===b.dataset.d);if(!confirm(tt('Xóa câu này khỏi ngân hàng? Bài đã giao trước đó không bị ảnh hưởng.','Delete this question? Existing assignments are not affected.','删除该题？已布置的作业不受影响。')))return;
        try{await gvGoi({lam:'nh_xoa',id:c.id});NH=NH.filter(x=>x.id!==c.id);veNh()}catch(x){er.textContent=x.message}return}
      const k=b.dataset.a;if(k==='them')return suaCau(null);if(k==='mau')return tuMau();
      if(k==='bochon'){chon.clear();return veNh()}
      if(k==='giao')return tabMoi([...chon]);
      if(k==='xoachon'){if(!confirm(tt(`Xóa ${chon.size} câu đã chọn?`,`Delete ${chon.size} questions?`,`删除 ${chon.size} 题？`)))return;try{await gvGoi({lam:'nh_xoa',id:[...chon]});NH=NH.filter(x=>!chon.has(x.id));chon.clear();veNh()}catch(x){er.textContent=x.message}return}
      if(k==='xuat')return xuat();
      if(k==='nhap')return nhapUI()}}

  /* trình soạn câu */
  function suaCau(c0,them){const c=c0?JSON.parse(JSON.stringify(c0)):{loai:'tn',de:'',lc:['','','',''],da:0,y:[{t:'',d:true},{t:'',d:false},{t:'',d:true},{t:'',d:false}],ds:'',muc:'th',khoi:'',chu_de:'',lg:'',bm:'',...(them||{})};
    c.lc=c.lc||['','','',''];c.y=c.y||[{t:'',d:true},{t:'',d:false},{t:'',d:true},{t:'',d:false}];if(c.da==null)c.da=0;
    const cds=[...new Set((NH||[]).map(x=>x.chu_de).filter(Boolean))].sort(),chl=[...new Set((NH||[]).map(x=>x.chuong).filter(Boolean))].sort(xepCB),bil=[...new Set((NH||[]).map(x=>x.bai).filter(Boolean))].sort(xepCB);
    const ve=()=>{khung('nh',`<div class="gved"><div class="gvedt"><b>${c0?tt('Sửa câu hỏi','Edit question','编辑题目'):tt('Thêm câu hỏi','New question','新题目')}</b><span class="lopnote">${tt('Viết công thức trong cặp dấu $, ví dụ $x^2-5x+6=0$, $\\frac{1}{2}$, $\\sqrt{3}$. Xem trước hiện bên dưới.','Write formulas between $ signs, e.g. $x^2-5x+6=0$.','公式写在$之间，例如 $x^2-5x+6=0$。')}</span></div>
        <div class="gvloai">${Object.entries(LOAI()).map(([k,l])=>`<label class="${c.loai===k?'on':''}"><input type="radio" name="gvl" value="${k}"${c.loai===k?' checked':''}> ${l}</label>`).join('')}</div>
        <label class="gvlb">${tt('Đề bài','Question','题干')}<textarea id="ede" rows="4" maxlength="3000">${E(c.de)}</textarea></label><div class="gvpv" id="epv"></div>
        ${c.loai==='tn'?`<div class="gvlb">${tt('Bốn phương án (bấm chọn đáp án đúng)','Four options (mark the correct one)','四个选项（选出正确答案）')}</div>${c.lc.map((x,j)=>`<div class="gvop"><label class="gvda${c.da===j?' on':''}"><input type="radio" name="eda" value="${j}"${c.da===j?' checked':''}>${'ABCD'[j]}</label><input data-lc="${j}" value="${E(x)}" maxlength="500" placeholder="${tt('Phương án','Option','选项')} ${'ABCD'[j]}"></div>`).join('')}`:''}
        ${c.loai==='ds'?`<div class="gvlb">${tt('Bốn ý a, b, c, d và đáp án Đúng/Sai từng ý','Four statements and their True/False keys','四个小题及对错答案')}</div>${c.y.map((x,j)=>`<div class="gvop"><span class="gvyl">${'abcd'[j]})</span><input data-y="${j}" value="${E(x.t)}" maxlength="500"><button type="button" class="gvds ${x.d?'d':'s'}" data-yd="${j}">${x.d?tt('Đúng','True','对'):tt('Sai','False','错')}</button></div>`).join('')}`:''}
        ${c.loai==='tl'?`<div class="lopr"><label>${tt('Đáp số','Answer','答案')}<input id="eds" value="${E(c.ds||'')}" maxlength="20" placeholder="2,35"></label><label>${tt('Sai số cho phép (không bắt buộc)','Tolerance (optional)','允许误差（可选）')}<input id="ess" value="${c.sai_so!=null?String(c.sai_so).replace('.',','):''}" maxlength="12" placeholder="${tt('để trống: chặt theo số chữ số','blank: by digits','留空：按位数')}"></label></div>
          <p class="lopnote">${tt('Đáp số là một số: 2,35 hoặc -12 hoặc 3/4. Để trống sai số thì chấm đúng khi lệch không quá nửa đơn vị chữ số cuối: đáp số 2,35 chấp nhận từ 2,345 đến 2,355. Muốn bắt buộc ghi đúng y như đáp số, đặt sai số 0.','A number: 2.35, -12 or 3/4. With no tolerance, answers within half a unit of the last digit are accepted. Set 0 to require an exact match.','答案为一个数。不填误差时，与最后一位相差不超过半个单位即算对；填0则须完全一致。')}</p>`:''}
        <div class="lopr"><label>${tt('Chủ đề','Topic','主题')}<input id="ecd" list="ecdl" value="${E(c.chu_de)}" maxlength="80" placeholder="${tt('Hàm số, Xác suất…','Functions…','函数…')}"><datalist id="ecdl">${cds.map(x=>`<option value="${E(x)}">`).join('')}</datalist></label>
          <label>${tt('Lớp','Grade','年级')}<select id="ekh"><option value="">–</option>${KHOI.map(k=>`<option${c.khoi===k?' selected':''}>${k}</option>`).join('')}</select></label>
          <label>${tt('Mức độ','Level','层次')}<select id="emu">${Object.entries(MUC()).map(([k,l])=>`<option value="${k}"${c.muc===k?' selected':''}>${l}</option>`).join('')}</select></label></div>
        <div class="lopr"><label>${tt('Chương','Chapter','章')}<input id="ech" list="echl" value="${E(c.chuong||'')}" maxlength="80" placeholder="${tt('Chương I. Ứng dụng đạo hàm','Chapter 1','第一章')}"><datalist id="echl">${chl.map(x=>`<option value="${E(x)}">`).join('')}</datalist></label>
          <label>${tt('Bài','Lesson','课')}<input id="ebi" list="ebil" value="${E(c.bai||'')}" maxlength="120" placeholder="${tt('Bài 1. Tính đơn điệu và cực trị','Lesson 1','第1课')}"><datalist id="ebil">${bil.map(x=>`<option value="${E(x)}">`).join('')}</datalist></label></div>
        <label class="gvlb">${tt('Lời giải (học sinh xem sau khi nộp, khi đã hết lượt làm)','Solution (shown after the last attempt)','解答（最后一次提交后显示）')}<textarea id="elg" rows="3" maxlength="3000">${E(c.lg)}</textarea></label>
        <label class="gvlb">${tt('Gợi ý bấm máy (không bắt buộc)','Calculator keystrokes (optional)','按键提示（可选）')}<textarea id="ebm" rows="2" maxlength="1000" placeholder="${tt('Ví dụ: MENU, Phương trình, bậc 2, nhập 1 = -5 = 6 =','e.g. MENU, Equation, degree 2…','例：MENU，方程…')}">${E(c.bm)}</textarea></label></div>
        <div class="exbra"><span class="sai" id="lperr"></span><button class="bbtn" data-a="huy">${tt('Quay lại','Back','返回')}</button>${c0?'':`<button class="bbtn" data-a="luuthem">${tt('Lưu và thêm câu mới','Save & new','保存并新建')}</button>`}<button class="bbtn go" data-a="luu">${tt('Lưu câu','Save','保存')}</button></div>`);
      const v=w.querySelector('.gvb'),pv=()=>{v.querySelector('#epv').innerHTML=c.de.trim()?tex(c.de):`<span class="lopnote">${tt('Xem trước đề','Preview','预览')}</span>`};pv();
      const doc=()=>{c.de=v.querySelector('#ede').value;c.chu_de=v.querySelector('#ecd').value;c.chuong=v.querySelector('#ech').value;c.bai=v.querySelector('#ebi').value;c.khoi=v.querySelector('#ekh').value;c.muc=v.querySelector('#emu').value;c.lg=v.querySelector('#elg').value;c.bm=v.querySelector('#ebm').value;
        v.querySelectorAll('[data-lc]').forEach(x=>c.lc[+x.dataset.lc]=x.value);v.querySelectorAll('[data-y]').forEach(x=>c.y[+x.dataset.y].t=x.value);
        const d=v.querySelector('#eds');if(d)c.ds=d.value;const s=v.querySelector('#ess');if(s)c.sai_so=s.value.trim()===''?null:s.value.trim().replace(',','.')};
      v.querySelector('#ede').oninput=()=>{c.de=v.querySelector('#ede').value;clearTimeout(v._t);v._t=setTimeout(pv,200)};
      v.querySelectorAll('[name=gvl]').forEach(r=>r.onchange=()=>{doc();c.loai=r.value;ve()});
      v.querySelectorAll('[name=eda]').forEach(r=>r.onchange=()=>{c.da=+r.value;v.querySelectorAll('.gvda').forEach((l,j)=>l.classList.toggle('on',j===c.da))});
      v.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
        if(b.dataset.yd!=null){const j=+b.dataset.yd;c.y[j].d=!c.y[j].d;b.className='gvds '+(c.y[j].d?'d':'s');b.textContent=c.y[j].d?tt('Đúng','True','对'):tt('Sai','False','错');return}
        const k=b.dataset.a;if(k==='huy')return veNh();if(!k)return;doc();const er=v.querySelector('#lperr');er.textContent='';b.disabled=true;
        try{const j=await gvGoi({lam:'nh_luu',cau:{...c,id:c0?c0.id:undefined}});NH=NH||[];const i=NH.findIndex(x=>x.id===j.cau.id);if(i>=0)NH[i]=j.cau;else NH.unshift(j.cau);
          if(k==='luuthem')return suaCau(null,{loai:c.loai,chu_de:c.chu_de,chuong:c.chuong,bai:c.bai,khoi:c.khoi,muc:c.muc});veNh()}catch(x){if(het401(x))return;er.textContent=x.message;b.disabled=false}}};
    ve()}

  /* tạo câu từ các dạng bài sinh số liệu của ISA Calculator */
  function tuMau(){const grp=[...document.querySelectorAll('#ltg optgroup')].map(g=>{const op=[...g.querySelectorAll('option')].filter(o=>o.value[0]!=='*'&&LT.G[o.value]);return op.length?`<optgroup label="${E(g.label)}">${op.map(o=>`<option value="${E(o.value)}">${E(o.textContent)}</option>`).join('')}</optgroup>`:''}).join('');
    khung('nh',`<div class="gved"><div class="gvedt"><b>${tt('Tạo câu từ mẫu ISA Calculator','From ISA Calculator templates','从ISA模板生成')}</b></div>
      <p class="lopnote">${tt('Chọn một dạng bài. Ứng dụng sinh một đề có số liệu cụ thể, kèm đáp số và lời giải; thầy cô sửa lại tùy ý rồi lưu vào ngân hàng. Câu lưu rồi là câu cố định, mọi em cùng một số liệu. Muốn mỗi em một số liệu khác nhau, chọn dạng bài ở phần “Dạng bài tự sinh” khi giao bài.','Pick a question type; the app generates a concrete question with answer and solution, which you can edit and save. Saved questions are fixed; for different numbers per student, use the auto-generated types when assigning.','选择题型，应用生成具体题目及答案和解答，可修改后保存。保存后题目固定；如需每人不同数据，请在布置时选择自动生成题型。')}</p>
      <div class="lopr"><label>${tt('Dạng bài','Question type','题型')}<select id="mdang">${grp}</select></label><label>${tt('Lưu thành','Save as','保存为')}<select id="mloai"><option value="tl">${LOAI().tl}</option><option value="tn">${LOAI().tn}</option></select></label></div>
      <div class="gvpv" id="mpv"></div></div>
      <div class="exbra"><button class="bbtn" data-a="huy">${tt('Quay lại','Back','返回')}</button><button class="bbtn" data-a="khac">${tt('Sinh đề khác','Another one','换一题')}</button><button class="bbtn go" data-a="dung">${tt('Dùng đề này, sửa tiếp','Use & edit','使用并编辑')}</button></div>`);
    const v=w.querySelector('.gvb');let p=null;
    const sinh=()=>{const k=v.querySelector('#mdang').value;try{p=LT.gen(k);p.key=k}catch(e){p=null}
      v.querySelector('#mpv').innerHTML=p?`${tex(p.q)}<p><b>${tt('Đáp số:','Answer:','答案：')}</b> ${E(LT.shown(p.a))}</p>`:`<p class="sai">${tt('Không sinh được đề dạng này.','Could not generate.','无法生成。')}</p>`};
    v.querySelector('#mdang').onchange=sinh;sinh();
    v.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.a;if(k==='huy')return veNh();if(k==='khac')return sinh();
      if(k==='dung'&&p){const loai=v.querySelector('#mloai').value,ten=v.querySelector('#mdang').selectedOptions[0].textContent,ans=LT.shown(p.a),sol=String(p.sol||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
        const base={de:String(p.q||'').replace(/<[^>]+>/g,' ').trim(),chu_de:ten.slice(0,80),lg:sol,muc:'vd'};
        if(loai==='tn'){let op=[];try{op=LT.mc(p).slice().sort(()=>Math.random()-.5)}catch(x){}if(!Array.isArray(op)||op.length!==4||!op.includes(ans)){alert(tt('Dạng này chưa tạo được 4 phương án, sẽ lưu thành câu trả lời ngắn.','Could not build 4 options; saving as short answer.','无法生成4个选项，改为填空题。'));return suaCau(null,{...base,loai:'tl',ds:ans})}
          return suaCau(null,{...base,loai:'tn',lc:op,da:op.indexOf(ans)})}
        return suaCau(null,{...base,loai:'tl',ds:ans})}}}

  /* nhập, xuất file: CSV mở bằng Excel (dấu ; ) hoặc JSON */
  const COT=['loai','de','A','B','C','D','dap_an','sai_so','chu_de','khoi','chuong','bai','muc','loi_giai','bam_may'];
  const MUCK={nb:'NB',th:'TH',vd:'VD',vdc:'VDC'},LOAIK={tn:'TN',ds:'DS',tl:'TL'};
  function csvDong(c){const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
    const r={loai:LOAIK[c.loai],de:c.de,chu_de:c.chu_de,khoi:c.khoi,chuong:c.chuong,bai:c.bai,muc:MUCK[c.muc],loi_giai:c.lg,bam_may:c.bm,sai_so:c.sai_so!=null?String(c.sai_so).replace('.',','):''};
    if(c.loai==='tn'){c.lc.forEach((x,j)=>r['ABCD'[j]]=x);r.dap_an='ABCD'[c.da]}
    if(c.loai==='ds'){c.y.forEach((x,j)=>r['ABCD'[j]]=x.t);r.dap_an=c.y.map(x=>x.d?'Đ':'S').join('')}
    if(c.loai==='tl')r.dap_an=c.ds;
    return COT.map(k=>q(r[k])).join(';')}
  function taiFile(ten,noi,kieu){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([noi],{type:kieu}));a.download=ten;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
  function xuat(){const L=chon.size?NH.filter(c=>chon.has(c.id)):locNH(NH);const d=new Date().toISOString().slice(0,10);
    taiFile(`ngan-hang-cau-hoi_${TK.u}_${d}.csv`,'﻿'+[COT.join(';'),...L.map(csvDong)].join('\r\n'),'text/csv;charset=utf-8')}
  function docCSV(t){t=t.replace(/^﻿/,'');const sep=(t.split('\n')[0].match(/;/g)||[]).length>=(t.split('\n')[0].match(/,/g)||[]).length?';':',';const R=[];let r=[],f='',q=false;
    for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=ch}else if(ch==='"')q=true;else if(ch===sep){r.push(f);f=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;r.push(f);f='';if(r.some(x=>x.trim()))R.push(r);r=[]}else f+=ch}
    r.push(f);if(r.some(x=>x.trim()))R.push(r);return R}
  function tuDong(o){const L={TN:'tn',DS:'ds',TL:'tl'}[String(o.loai||'').trim().toUpperCase()]||String(o.loai||'').trim().toLowerCase();const M={NB:'nb',TH:'th',VD:'vd',VDC:'vdc'}[String(o.muc||'').trim().toUpperCase()]||'th';
    const c={loai:L,de:o.de,chu_de:o.chu_de,khoi:o.khoi,chuong:o.chuong,bai:o.bai,muc:M,lg:o.loi_giai,bm:o.bam_may};const da=String(o.dap_an||'').trim();
    if(L==='tn'){c.lc=['A','B','C','D'].map(k=>o[k]);c.da='ABCD'.indexOf(da.toUpperCase())}
    if(L==='ds'){const k=thuong(da).replace(/[^ds]/g,'');c.y=['A','B','C','D'].map((x,j)=>({t:o[x],d:k[j]==='d'}))}
    if(L==='tl'){c.ds=da;if(String(o.sai_so||'').trim())c.sai_so=String(o.sai_so).trim()}
    return c}
  function nhapUI(){khung('nh',`<div class="gved"><div class="gvedt"><b>${tt('Nhập câu hỏi từ file','Import questions','导入题目')}</b></div>
      <p class="lopnote">${tt('Dùng file CSV (mở, sửa bằng Excel; lưu dạng CSV UTF-8). Mỗi dòng một câu, các cột:','Use a CSV file (UTF-8). One question per row, columns:','使用CSV（UTF-8），每行一题，列为：')}</p>
      <table class="gvcot"><tr><th>loai</th><td>${tt('TN (trắc nghiệm), DS (đúng sai), TL (trả lời ngắn)','TN, DS or TL','TN、DS、TL')}</td></tr><tr><th>de</th><td>${tt('Đề bài, công thức trong $...$','Question; formulas in $...$','题干，公式写在$…$')}</td></tr>
        <tr><th>A, B, C, D</th><td>${tt('TN: bốn phương án. DS: bốn ý a, b, c, d. TL: để trống','TN: options. DS: statements. TL: blank','TN：选项；DS：小题；TL：留空')}</td></tr>
        <tr><th>dap_an</th><td>${tt('TN: A, B, C hoặc D. DS: bốn chữ Đ/S, ví dụ ĐSĐS. TL: đáp số, ví dụ 2,35','TN: A–D. DS: e.g. ĐSĐS (T=Đ, F=S). TL: a number','TN：A–D；DS：如 ĐSĐS；TL：数值')}</td></tr>
        <tr><th>sai_so</th><td>${tt('TL: sai số cho phép, không bắt buộc','TL: tolerance, optional','TL：误差，可选')}</td></tr><tr><th>chu_de, khoi, muc</th><td>${tt('Chủ đề; lớp 6 đến 12 hoặc ĐH; mức NB, TH, VD, VDC','Topic; grade; level NB, TH, VD, VDC','主题；年级；层次')}</td></tr><tr><th>chuong, bai</th><td>${tt('Chương, bài theo SGK, ví dụ: Chương I. Ứng dụng đạo hàm; Bài 1. Tính đơn điệu (không bắt buộc)','Textbook chapter and lesson (optional)','课本章、课（可选）')}</td></tr>
        <tr><th>loi_giai, bam_may</th><td>${tt('Lời giải, gợi ý bấm máy (không bắt buộc)','Solution, keystrokes (optional)','解答、按键提示（可选）')}</td></tr></table>
      <div class="gvbar"><button class="bbtn" data-a="mau">${tt('Tải file mẫu CSV','Download sample CSV','下载CSV样例')}</button><button class="bbtn go" data-a="chon">${tt('Chọn file để nhập','Choose a file','选择文件')}</button></div><div id="nkq"></div></div>
      <input type="file" id="gvfile" accept=".csv,.json,text/csv,application/json" hidden>
      <div class="exbra"><button class="bbtn" data-a="huy">${tt('Quay lại','Back','返回')}</button></div>`);
    const v=w.querySelector('.gvb'),f=v.querySelector('#gvfile');
    v.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.a;if(k==='huy')return veNh();if(k==='chon'){f.value='';f.click();return}
      if(k==='mau')taiFile('mau-ngan-hang-cau-hoi.csv','﻿'+[COT.join(';'),csvDong({loai:'tn',de:'Tổng hai nghiệm của phương trình $x^2-5x+6=0$ bằng',lc:['5','6','-5','-6'],da:0,chu_de:'Phương trình bậc hai',khoi:'9',chuong:'Chương VI. Hàm số y = ax² (a ≠ 0). Phương trình bậc hai một ẩn',bai:'Định lí Viète và ứng dụng',muc:'nb',lg:'Theo định lí Vi-ét, $x_1+x_2=5$.',bm:''}),
        csvDong({loai:'ds',de:'Cho hàm số $f(x)=x^2-4x+3$.',y:[{t:'$f(1)=0$',d:true},{t:'Đồ thị có đỉnh $I(2;1)$',d:false},{t:'Hàm số nghịch biến trên $(-\\infty;2)$',d:true},{t:'$f(x)<0$ với mọi $x$',d:false}],chu_de:'Hàm số bậc hai',khoi:'10',muc:'th',lg:'Đỉnh $I(2;-1)$.',bm:''}),
        csvDong({loai:'tl',de:'Tính $\\sqrt{2}+\\sqrt{3}$ (làm tròn đến hàng phần trăm).',ds:'3,15',chu_de:'Căn bậc hai',khoi:'9',muc:'nb',lg:'$\\sqrt{2}+\\sqrt{3}\\approx 3,146$.',bm:'Bấm √2 + √3 ='})].join('\r\n'),'text/csv;charset=utf-8')};
    f.onchange=async()=>{const fl=f.files[0];if(!fl)return;const k=v.querySelector('#nkq');k.innerHTML=`<p class="lopnote">${tt('Đang đọc file…','Reading…','读取中…')}</p>`;
      try{const t=await fl.text();let list;
        if(/\.json$/i.test(fl.name)||/^\s*[\[{]/.test(t)){const j=JSON.parse(t);list=Array.isArray(j)?j:j.ds||[]}
        else{const R=docCSV(t),h=R.shift().map(x=>thuong(x).trim().replace(/\s+/g,'_'));list=R.map(r=>{const o={};h.forEach((k,i)=>o[k==='a'||k==='b'||k==='c'||k==='d'?k.toUpperCase():k]=r[i]);return tuDong(o)})}
        if(!list.length)throw new Error(tt('File không có câu nào.','No questions in the file.','文件中没有题目。'));
        let them=0,sai=[];for(let i=0;i<list.length;i+=200){const j=await gvGoi({lam:'nh_nhap',ds:list.slice(i,i+200)});them+=j.them;sai=sai.concat(j.sai.map(s=>({...s,dong:s.dong+i})))}
        await napNH(true);k.innerHTML=`<p class="dung">${tt(`Đã thêm ${them} câu.`,`${them} added.`,`已添加 ${them} 题。`)}</p>${sai.length?`<p class="sai">${tt(`${sai.length} dòng chưa nhập được:`,`${sai.length} rows skipped:`,`${sai.length} 行未导入：`)}</p><ul class="gverr">${sai.slice(0,30).map(s=>`<li>${tt('Dòng','Row','行')} ${s.dong+1}: ${E(s.loi)}</li>`).join('')}</ul>`:''}<button class="bbtn go" data-a="huy">${tt('Xem ngân hàng','Open bank','查看题库')}</button>`}
      catch(x){if(het401(x))return;k.innerHTML=loiMang(x)}}}

  /* --- Giao bài mới: câu từ ngân hàng + dạng bài tự sinh --- */
  let chonGiao=new Set();
  async function tabMoi(pre){if(pre)chonGiao=new Set(pre);khung('moi',`<p class="lopnote">${tt('Đang tải…','Loading…','加载中…')}</p>`);
    try{await napNH()}catch(x){if(het401(x))return;w.querySelector('.gvb').innerHTML=loiMang(x);return}
    const grp=[...document.querySelectorAll('#ltg optgroup')].map(g=>{const op=[...g.querySelectorAll('option')].filter(o=>o.value[0]!=='*');if(!op.length)return'';
      return`<fieldset><legend>${E(g.label)}</legend>${op.map(o=>`<label><input type="checkbox" value="${E(o.value)}"> ${E(o.textContent)}</label>`).join('')}</fieldset>`}).join('');
    khung('moi',`<div class="lopr"><label>${tt('Tên bài','Title','作业名称')}<input id="lpten" maxlength="80" placeholder="${tt('Ví dụ: Kiểm tra 15 phút chương 1','e.g. Chapter 1 quiz','例：第一章小测')}"></label><label>${tt('Lớp','Class','班级')}<input id="lplop" maxlength="40" placeholder="12A1"></label></div>
      <div class="lopr"><label>${tt('Thời gian (phút)','Time (min)','时间（分钟）')}<input id="lpph" type="number" min="5" max="180" value="45"></label><label>${tt('Hạn nộp','Due date','截止日期')}<input id="lphan" type="date"></label>
        <label>${tt('Số lần làm','Attempts','作答次数')}<select id="lplan"><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="0">${tt('Không giới hạn','Unlimited','不限')}</option></select></label>
        <label class="gvchk"><input type="checkbox" id="lptron" checked> ${tt('Trộn thứ tự câu','Shuffle questions','打乱题序')}</label></div>
      <section class="gvsec"><h4>${tt('1. Câu từ ngân hàng của thầy cô','1. From your question bank','1. 来自题库')} <span id="gvsl"></span></h4>
        ${NH.length?`${boLoc(NH)}<div class="gvpick" id="gvpick"></div>`:`<p class="lopnote">${tt('Ngân hàng chưa có câu. Có thể giao chỉ dạng bài tự sinh ở mục 2, hoặc','Your bank is empty. Use section 2, or','题库为空。可只用第2部分，或')} <button class="bbtn" data-go="nh">${tt('soạn câu trước','build the bank first','先建题库')}</button></p>`}</section>
      <section class="gvsec"><h4>${tt('2. Dạng bài tự sinh số liệu (mỗi em một số liệu khác nhau)','2. Auto-generated types (different numbers per student)','2. 自动生成题型（每人数据不同）')} <span id="lpdem"></span></h4>
        <div class="lopdh"><label>${tt('Số câu tự sinh','Generated questions','生成题数')}<input id="lpn" type="number" min="0" max="40" value="0"></label><input id="lploc" placeholder="${tt('Lọc dạng bài…','Filter…','筛选…')}"></div>
        <div class="lopds" id="lpds">${grp}</div></section>
      ${KHOA.form('3. ')}
      <p class="lopnote">${tt('Câu từ ngân hàng: mọi em cùng đề, máy chủ chấm theo đáp án của thầy cô, học sinh không xem được đáp án khi đang làm; đáp án, lời giải chỉ hiện khi em đã hết lượt làm. Dạng bài tự sinh: câu trả lời ngắn, chia đều cho các dạng đã chọn. Thang điểm 10, mỗi câu như nhau; câu đúng sai tính 0,1; 0,25; 0,5; 1 phần điểm của câu theo số ý đúng như đề tốt nghiệp THPT. Mã bài và kết quả giữ 180 ngày.','Bank questions: same for everyone, marked on the server; keys appear only after the last attempt. Generated types: short answers spread across the chosen types. Out of 10; True/False items score 0.1/0.25/0.5/1 of a question. Kept for 180 days.','题库题目：所有人相同，服务器评分，最后一次提交后才显示答案。自动生成：填空题平均分配。满分10分；判断题按答对个数计0.1/0.25/0.5/1。保留180天。')}</p>
      <div class="exbra"><span class="sai" id="lperr"></span><button class="bbtn" data-x>${tt('Đóng','Close','关闭')}</button><button class="bbtn go" id="lptao">${tt('Tạo mã giao bài','Create code','生成作业代码')}</button></div>`);
    const v=w.querySelector('.gvb');v.querySelector('[data-x]').onclick=dong;KHOA.gan(v);
    const veP=()=>{const p=v.querySelector('#gvpick');if(!p)return;const L=locNH(NH);
      p.innerHTML=L.length?L.map(c=>`<label class="gvpi${chonGiao.has(c.id)?' on':''}"><input type="checkbox" data-c="${c.id}"${chonGiao.has(c.id)?' checked':''}><span class="gvtags">${cauTom(c)}</span><span class="gvde">${tex(c.de.length>160?c.de.slice(0,160)+'…':c.de)}</span></label>`).join(''):`<p class="lopnote">${tt('Không có câu khớp bộ lọc.','No match.','无匹配。')}</p>`;
      const n={tn:0,ds:0,tl:0};NH.forEach(c=>{if(chonGiao.has(c.id))n[c.loai]++});
      v.querySelector('#gvsl').textContent=chonGiao.size?tt(`đã chọn ${chonGiao.size}: ${n.tn} trắc nghiệm, ${n.ds} đúng sai, ${n.tl} trả lời ngắn`,`${chonGiao.size} selected`,`已选 ${chonGiao.size}`):''};
    if(NH.length){ganLoc(v,()=>{v.querySelector('.gvq').value=loc.q;veP()});
      const sel=v.querySelector('.gvloc');sel.insertAdjacentHTML('beforeend',`<button class="bbtn" data-all="1">${tt('Chọn tất cả đang lọc','Select filtered','全选筛选结果')}</button><button class="bbtn" data-all="0">${tt('Bỏ chọn','Clear','取消')}</button>`);
      const q=v.querySelector('.gvq');q.oninput=()=>{loc.q=q.value;veP()};veP()}
    v.addEventListener('change',e=>{const c=e.target.dataset&&e.target.dataset.c;if(c){e.target.checked?chonGiao.add(c):chonGiao.delete(c);e.target.closest('label').classList.toggle('on',e.target.checked);veP()}
      if(e.target.closest('#lpds')){const n=v.querySelectorAll('#lpds input:checked').length;v.querySelector('#lpdem').textContent=n?tt(`đã chọn ${n} dạng`,`${n} types`,`已选 ${n} 种`):'';const s=v.querySelector('#lpn');if(n&&!+s.value)s.value=10;if(!n)s.value=0}});
    v.querySelector('#lploc').oninput=e=>{const q=thuong(e.target.value);v.querySelectorAll('#lpds label').forEach(l=>{l.hidden=q&&!thuong(l.textContent).includes(q)})};
    v.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.go)return gvTK(b.dataset.go);
      if(b.dataset.all!=null){locNH(NH).forEach(c=>b.dataset.all==='1'?chonGiao.add(c.id):chonGiao.delete(c.id));if(b.dataset.all==='0')chonGiao.clear();veP();return}
      if(b.id!=='lptao')return;const er=v.querySelector('#lperr');er.textContent='';
      const bai=[...v.querySelectorAll('#lpds input:checked')].map(x=>x.value),n=+v.querySelector('#lpn').value||0,cau=NH.filter(c=>chonGiao.has(c.id)).map(c=>c.id);
      if(!cau.length&&!(bai.length&&n)){er.textContent=tt('Chọn câu trong ngân hàng, hoặc chọn dạng bài và số câu tự sinh.','Pick bank questions, or types and a number of generated questions.','请选择题库题目，或选择题型和生成题数。');return}
      if(bai.length&&!n){er.textContent=tt('Nhập số câu tự sinh.','Enter the number of generated questions.','请输入生成题数。');return}
      const hv=v.querySelector('#lphan').value,han=hv?new Date(hv+'T23:59:59').getTime():0,thi=KHOA.doc(v);b.disabled=true;
      try{const j=await lopTK({lam:'tao',ten:v.querySelector('#lpten').value,lop:v.querySelector('#lplop').value,bai:n?bai:[],so_cau:n,cau,phut:+v.querySelector('#lpph').value,han,lan:+v.querySelector('#lplan').value,tron:v.querySelector('#lptron').checked,thi});
        chonGiao.clear();daTao(j,true,thi)}catch(x){if(het401(x))return;er.textContent=x.message;b.disabled=false}}}

  /* --- Tiến độ lớp: điểm từng em qua các bài --- */
  let tdLop=null;
  async function tabTd(lop){if(lop!=null)tdLop=lop;khung('td',`<p class="lopnote">${tt('Đang tổng hợp…','Loading…','汇总中…')}</p>`);let j;
    try{j=await gvGoi({lam:'tien_do',lop:tdLop||''})}catch(x){if(het401(x))return;w.querySelector('.gvb').innerHTML=loiMang(x);return}
    if(tdLop==null&&j.lop.length){tdLop=j.lop[0];return tabTd()}
    const B=j.bai,HS=j.hs.map(h=>{const v=B.map(b=>h.d[b.ma]?h.d[b.ma].diem:null),c=v.filter(x=>x!=null),tb=c.length?c.reduce((s,x)=>s+x,0)/c.length:null;
      const nua=Math.floor(c.length/2),xu=c.length>=4?(c.slice(nua).reduce((s,x)=>s+x,0)/(c.length-nua))-(c.slice(0,nua).reduce((s,x)=>s+x,0)/nua):null;return{...h,v,c:c.length,tb,xu}});
    const tbB=B.map((b,i)=>{const c=HS.map(h=>h.v[i]).filter(x=>x!=null);return c.length?c.reduce((s,x)=>s+x,0)/c.length:null});
    const oc=x=>x==null?'td0':x>=8?'td8':x>=6.5?'td6':x>=5?'td5':'td3';
    const canChu=HS.filter(h=>h.tb!=null&&(h.tb<5||(B.length>=2&&h.c<=B.length/2)||(h.xu!=null&&h.xu<=-1.5)));
    w.querySelector('.gvb').innerHTML=`<div class="gvloc"><label class="gvlop">${tt('Lớp','Class','班级')} <select id="tdlop"><option value="">${tt('Mọi bài (không lọc lớp)','All assignments','全部作业')}</option>${j.lop.map(l=>`<option${l===tdLop?' selected':''}>${E(l)}</option>`).join('')}</select></label><span class="sp"></span>${B.length?`<button class="bbtn" id="tdcsv">${tt('Tải bảng (CSV)','Download CSV','下载CSV')}</button>`:''}</div>
      ${!B.length?`<div class="gvtrong"><p>${tt('Chưa có bài nào của lớp này. Khi giao bài, ghi tên lớp (ví dụ 12A1) để theo dõi tiến độ theo lớp.','No assignments for this class yet. Enter the class name when assigning.','该班还没有作业。布置时填写班级名称。')}</p></div>`:`
      <div class="bstat lopst"><div><b>${HS.length}</b><span>${tt('học sinh','students','学生')}</span></div><div><b>${B.length}</b><span>${tt('bài','assignments','作业')}</span></div><div><b>${so(HS.filter(h=>h.tb!=null).reduce((s,h)=>s+h.tb,0)/(HS.length||1),2)}</b><span>${tt('điểm TB lớp','class average','班级平均')}</span></div><div><b>${canChu.length}</b><span>${tt('em cần chú ý','need attention','需关注')}</span></div></div>
      ${canChu.length?`<div class="gvcu"><span><b>${tt('Cần chú ý:','Attention:','需关注：')}</b> ${canChu.map(h=>`${E(h.ten)} <small>(${h.tb<5?tt('TB dưới 5','avg < 5','平均<5'):B.length>=2&&h.c<=B.length/2?tt(`làm ${h.c}/${B.length} bài`,'missed many','缺交多'):tt('điểm đang giảm','falling','下降')})</small>`).join(', ')}</span></div>`:''}
      <div class="tdwrap"><table class="lopt tdt"><thead><tr><th>${tt('Học sinh','Student','学生')}</th>${B.map((b,i)=>`<th title="${E(b.ten)}">${i+1}<small>${E(b.ten.length>14?b.ten.slice(0,13)+'…':b.ten)}</small><small>${ngay(b.tao)}</small></th>`).join('')}<th>${tt('Đã làm','Done','已做')}</th><th>TB</th><th>${tt('Xu hướng','Trend','趋势')}</th></tr></thead>
      <tbody>${HS.map(h=>`<tr><td>${E(h.ten)}</td>${h.v.map(x=>`<td class="${oc(x)}">${x==null?'–':so(x,2)}</td>`).join('')}<td>${h.c}/${B.length}</td><td><b>${h.tb==null?'–':so(h.tb,2)}</b></td><td class="${h.xu==null?'':h.xu>=1?'dung':h.xu<=-1?'sai':''}">${h.xu==null?'–':h.xu>=1?'↗ '+tt('tiến bộ','improving','进步'):h.xu<=-1?'↘ '+tt('giảm','falling','下降'):'→ '+tt('ổn định','steady','稳定')}</td></tr>`).join('')}
      <tr class="tdtb"><td>${tt('TB bài','Assignment avg','作业平均')}</td>${tbB.map(x=>`<td>${x==null?'–':so(x,2)}</td>`).join('')}<td></td><td></td><td></td></tr></tbody></table></div>
      <p class="lopnote">${tt('Ghép học sinh theo họ tên các em tự nhập (không phân biệt hoa thường, dấu). Em ghi tên khác nhau ở các bài sẽ thành hai dòng. Xu hướng so điểm TB nửa sau với nửa đầu các bài đã làm, cần từ 4 bài. Màu ô: xanh từ 8, xanh nhạt từ 6,5, vàng từ 5, đỏ dưới 5.','Students are matched by the name they typed. Trend compares the later half of attempts with the earlier half (4+ assignments).','按学生自填姓名匹配。趋势比较后半与前半的平均分（需4次以上）。')}</p>`}
      <div class="exbra"><button class="bbtn" data-x>${tt('Đóng','Close','关闭')}</button></div>`;
    const v=w.querySelector('.gvb');v.querySelector('[data-x]').onclick=dong;v.querySelector('#tdlop').onchange=e=>tabTd(e.target.value);
    const cs=v.querySelector('#tdcsv');if(cs)cs.onclick=()=>{const q=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
      taiFile(`tien-do_${(tdLop||'tat-ca').replace(/[^\w-]/g,'')}_${new Date().toISOString().slice(0,10)}.csv`,'\ufeff'+[[tt('Học sinh','Student','学生'),...B.map(b=>b.ten+' ('+ngay(b.tao)+')'),tt('Đã làm','Done','已做'),'TB'].map(q).join(';'),...HS.map(h=>[h.ten,...h.v.map(x=>x==null?'':so(x,2)),h.c+'/'+B.length,h.tb==null?'':so(h.tb,2)].map(q).join(';'))].join('\r\n'),'text/csv;charset=utf-8')}}

  /* --- Tài khoản --- */
  function tabTk(){khung('tk',`<section class="gvsec"><h4>${tt('Hồ sơ','Profile','资料')}</h4><div class="lopr"><label>${tt('Họ tên','Name','姓名')}<input id="tkten" maxlength="60" value="${E(TK.ten)}"></label><label>${tt('Trường','School','学校')}<input id="tktr" maxlength="100" value="${E(TK.truong||'')}"></label></div><div class="gvbar"><button class="bbtn" data-a="hs">${tt('Lưu hồ sơ','Save','保存')}</button><span class="dung" id="tkok1"></span></div></section>
    <section class="gvsec"><h4>${tt('Đổi mật khẩu','Change password','修改密码')}</h4><div class="lopr"><label>${tt('Mật khẩu hiện tại','Current password','当前密码')}<input id="tkm0" type="password" autocomplete="current-password"></label><label>${tt('Mật khẩu mới','New password','新密码')}<input id="tkm1" type="password" autocomplete="new-password"></label></div><div class="gvbar"><button class="bbtn" data-a="mk">${tt('Đổi mật khẩu','Change','修改')}</button><span class="dung" id="tkok2"></span></div></section>
    <p class="lopnote">${tt('Quên mật khẩu: nhờ quản trị ISA đặt lại (ứng dụng không thu email nên không gửi thư khôi phục được). Đăng xuất trên máy dùng chung sau khi làm việc.','Forgot your password? Ask the ISA admin to reset it. Sign out on shared computers.','忘记密码请联系ISA管理员。公用电脑请退出登录。')}</p>
    <div class="exbra"><span class="sai" id="lperr"></span><button class="bbtn" data-a="out">${tt('Đăng xuất','Sign out','退出登录')}</button><button class="bbtn" data-x>${tt('Đóng','Close','关闭')}</button></div>`);
    const v=w.querySelector('.gvb');v.querySelector('[data-x]').onclick=dong;
    v.onclick=async e=>{const b=e.target.closest('button');if(!b||!b.dataset.a)return;const er=v.querySelector('#lperr');er.textContent='';
      try{if(b.dataset.a==='hs'){const j=await gvGoi({lam:'sua_ho_so',ten:v.querySelector('#tkten').value,truong:v.querySelector('#tktr').value});setTK({...TK,ten:j.ten,truong:j.truong});v.querySelector('#tkok1').textContent=tt('Đã lưu','Saved','已保存');w.querySelector('.gvhd h3').textContent=j.ten}
        if(b.dataset.a==='mk'){await gvGoi({lam:'doi_mk',mk_cu:v.querySelector('#tkm0').value,mk:v.querySelector('#tkm1').value});v.querySelector('#tkm0').value=v.querySelector('#tkm1').value='';v.querySelector('#tkok2').textContent=tt('Đã đổi mật khẩu','Password changed','密码已修改')}
        if(b.dataset.a==='out'){try{await gvGoi({lam:'dang_xuat'})}catch(x){}setTK(null);NH=null;chon.clear();chonGiao.clear();dangNhap()}}
      catch(x){if(het401(x))return;er.textContent=x.message}}}

  /* ===== Giáo viên, kiểu cũ: mã + khóa lưu trên máy ===== */
  function gvCu(tab){mode='cu';const a=ds();tab=tab||(a.length?'ds':'moi');
    const tabs=`<nav class="loptab"><button data-t="moi" class="${tab==='moi'?'on':''}">${tt('Giao bài mới','New assignment','布置新作业')}</button><button data-t="ds" class="${tab==='ds'?'on':''}">${tt('Bài đã giao','My assignments','已布置的作业')} (${a.length})</button></nav>`;
    const head=`<header class="bhd"><div class="beye">${tt('Lớp học · giáo viên','Class · teacher','班级 · 教师')}</div><h3>${tt('Giao bài cho lớp','Assign work to a class','给班级布置作业')}</h3></header>`;
    if(tab==='moi'){
      const grp=[...document.querySelectorAll('#ltg optgroup')].map(g=>{const op=[...g.querySelectorAll('option')].filter(o=>o.value[0]!=='*');if(!op.length)return'';
        return`<fieldset><legend>${E(g.label)}</legend>${op.map(o=>`<label><input type="checkbox" value="${E(o.value)}"> ${E(o.textContent)}</label>`).join('')}</fieldset>`}).join('');
      mo(`${head}${tabs}<div class="lopf">
        <div class="lopr"><label>${tt('Tên bài','Title','作业名称')}<input id="lpten" maxlength="80" placeholder="${tt('Ví dụ: Ôn HSG tuần 1','e.g. Week 1 review','例：第1周复习')}"></label><label>${tt('Lớp','Class','班级')}<input id="lplop" maxlength="40" placeholder="12A1"></label></div>
        <div class="lopr"><label>${tt('Số câu','Questions','题数')}<input id="lpn" type="number" min="1" max="40" value="10"></label><label>${tt('Thời gian (phút)','Time (min)','时间（分钟）')}<input id="lpph" type="number" min="5" max="180" value="45"></label><label>${tt('Hạn nộp','Due date','截止日期')}<input id="lphan" type="date"></label></div>
        <div class="lopdh"><b>${tt('Chọn dạng bài','Question types','选择题型')}</b><span id="lpdem"></span><input id="lploc" placeholder="${tt('Lọc theo tên…','Filter…','筛选…')}"></div>
        <div class="lopds" id="lpds">${grp}</div>
        ${KHOA.form('')}
        <p class="lopnote">${tt('Câu hỏi chia đều cho các dạng đã chọn. Mỗi em có số liệu riêng, máy tự chấm. Mã bài và kết quả giữ 180 ngày.','Questions are spread evenly over the chosen types. Each student gets different numbers; marking is automatic. Codes and results are kept for 180 days.','题目平均分配到所选题型。每位学生数据不同，自动评分。代码和成绩保存180天。')}</p>
        <div class="exbra"><span class="sai" id="lperr"></span><button class="bbtn" data-x>${tt('Đóng','Close','关闭')}</button><button class="bbtn go" id="lptao">${tt('Tạo mã giao bài','Create code','生成作业代码')}</button></div></div>`);
      const dem=()=>{const n=w.querySelectorAll('#lpds input:checked').length;w.querySelector('#lpdem').textContent=n?tt(`đã chọn ${n}`,`${n} selected`,`已选 ${n}`):''};
      w.querySelector('#lpds').onchange=dem;KHOA.gan(w);
      w.querySelector('#lploc').oninput=e=>{const q=e.target.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');w.querySelectorAll('#lpds label').forEach(l=>{l.hidden=q&&!l.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').includes(q)})};
      w.querySelector('#lptao').onclick=async e=>{const bai=[...w.querySelectorAll('#lpds input:checked')].map(x=>x.value),er=w.querySelector('#lperr');er.textContent='';
        if(!bai.length){er.textContent=tt('Chọn ít nhất một dạng bài.','Choose at least one type.','至少选择一种题型。');return}
        const hv=w.querySelector('#lphan').value,han=hv?new Date(hv+'T23:59:59').getTime():0,thi=KHOA.doc(w);
        e.target.disabled=true;try{const j=await goi({lam:'tao',ten:w.querySelector('#lpten').value,lop:w.querySelector('#lplop').value,bai,so_cau:+w.querySelector('#lpn').value,phut:+w.querySelector('#lpph').value,han,thi});
          const a=ds();a.unshift({ma:j.ma,khoa:j.khoa,ten:j.ten,lop:j.lop,tao:j.tao,so_cau:j.so_cau,phut:j.phut,han:j.han,...(j.thi?{thi:j.thi}:{})});luu(a);daTao(j,false,thi)}catch(x){er.textContent=x.message;e.target.disabled=false}};
    }else{
      mo(`${head}${tabs}<div class="lopf">${a.length?`<ul class="lopl">${a.map((b,i)=>`<li><div><b>${E(b.ten)}</b><span>${b.lop?tt('Lớp','Class','班级')+' '+E(b.lop)+' · ':''}${b.so_cau} ${tt('câu','q.','题')} · ${b.phut} ${tt('phút','min','分钟')} · ${tt('mã','code','代码')} <code>${b.ma}</code>${b.han?' · '+tt('hạn','due','截止')+' '+ngay(b.han):''}${b.thi?' · '+KHOA.nhan(b):''}</span></div><div class="lopla"><button class="bbtn go" data-kq="${i}">${tt('Kết quả','Results','成绩')}</button><button class="bbtn" data-cl="${i}">${tt('Chép link','Copy link','复制链接')}</button><button class="bbtn" data-xo="${i}" title="${tt('Xóa bài và kết quả trên máy chủ','Delete the assignment and its results','删除作业及成绩')}">${tt('Xóa','Delete','删除')}</button></div></li>`).join('')}</ul>`:`<p class="lopnote">${tt('Chưa có bài nào trên máy này.','No assignments on this device yet.','此设备上还没有作业。')}</p>`}
        <details class="lopim"><summary>${tt('Thêm bài đã giao từ máy khác','Add an assignment from another device','添加其他设备上的作业')}</summary><div class="lopr"><input id="lpimp" placeholder="${tt('Dán dòng “mã khóa” đã chép','Paste the copied “code key” line','粘贴复制的“代码 密钥”')}"><button class="bbtn" id="lpimb">${tt('Thêm','Add','添加')}</button></div><span class="sai" id="lperr"></span></details>
        <div class="exbra"><button class="bbtn" data-x>${tt('Đóng','Close','关闭')}</button></div></div>`);
      w.querySelector('.lopf').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const a=ds();
        if(b.dataset.kq!=null)return ketQua(a[+b.dataset.kq]);
        if(b.dataset.cl!=null)return chep(link(a[+b.dataset.cl].ma),b);
        if(b.dataset.xo!=null){const x=a[+b.dataset.xo];if(!confirm(tt(`Xóa bài “${x.ten}” và toàn bộ kết quả của học sinh? Không khôi phục được.`,`Delete “${x.ten}” and all student results? This cannot be undone.`,`删除“${x.ten}”及全部学生成绩？无法恢复。`)))return;
          try{await goi({lam:'xoa',ma:x.ma,khoa:x.khoa})}catch(er){if(!/Không tìm thấy/.test(er.message)&&!confirm(er.message+'\n'+tt('Vẫn bỏ khỏi danh sách trên máy này?','Remove it from this device anyway?','仍从本设备移除？')))return}
          luu(a.filter(y=>y.ma!==x.ma));gvCu('ds');return}
        if(b.id==='lpimb'){const v=w.querySelector('#lpimp').value.trim().split(/\s+/),er=w.querySelector('#lperr');try{const j=await goi({lam:'thong_ke',ma:v[0],khoa:v[1]});if(!a.some(y=>y.ma===j.ma)){a.unshift({ma:j.ma,khoa:v[1],ten:j.ten,lop:j.lop,tao:j.tao,so_cau:j.so_cau,phut:j.phut,han:j.han});luu(a)}gv('ds')}catch(x){er.textContent=x.message}}};
    }
    w.querySelector('.loptab').onclick=e=>{const t=e.target.closest('button');if(t)gvCu(t.dataset.t)};
    w.querySelectorAll('[data-x]').forEach(b=>b.onclick=dong)}
  function daTao(j,tkm,thi){mo(`<header class="bhd"><div class="beye">${tt('Đã tạo bài','Assignment created','作业已生成')}</div><h3>${E(j.ten)}</h3><p>${tt('Gửi mã hoặc link cho học sinh. Học sinh bấm Vào bài, nhập mã và họ tên.','Send the code or link to students. They press Join, then enter the code and their name.','把代码或链接发给学生。学生点“进入作业”，输入代码和姓名。')}</p></header>
      <div class="lopma">${j.ma}</div><div class="lopr lopc"><code>${link(j.ma)}</code><button class="bbtn" id="lpcl">${tt('Chép link','Copy link','复制链接')}</button></div>
${j.thi&&j.thi.khoa?`<p class="lopnote" id="ktdatao">${KHOA.nhan(j)} ${tt('Chế độ thi đang bật (khóa mềm + ghi nhận, không phải chống gian lận tuyệt đối). Học sinh được báo trước khi bắt đầu; kết quả có thêm cột Rời bài.','Exam mode is on (soft lock + logging, not absolute cheating prevention). Students are told before they start; results get a “Left exam” column.','考试模式已开启（软锁定＋记录，并非绝对防作弊）。学生开始前会被告知；成绩表增加“离开”一栏。')}</p>`:thi?`<p class="sai" id="ktdatao">${tt('Máy chủ chưa hỗ trợ chế độ thi (khóa): bài này đã tạo nhưng KHÔNG khóa. Báo quản trị ISA cập nhật máy chủ rồi giao lại.','The server does not support exam mode yet: this assignment was created WITHOUT the lock. Ask the ISA admin to update the server, then assign again.','服务器尚不支持考试模式：本作业已创建但未锁定。请联系ISA管理员更新服务器后重新布置。')}</p>`:''}
${tkm?`<p class="lopnote">${tt('Bài đã lưu vào tài khoản. Xem kết quả trong mục Bài đã giao, trên bất kỳ máy nào.','Saved to your account. See results under Assignments on any device.','已保存到账号，可在任何设备的“已布置”中查看。')}</p>`:`<p class="lopnote">${tt('Máy này đã lưu khóa giáo viên để xem kết quả. Muốn xem trên máy khác, chép dòng dưới và dán vào mục “Thêm bài đã giao từ máy khác”. Không gửi dòng này cho học sinh.','This device has saved the teacher key for viewing results. To view on another device, copy the line below and paste it under “Add an assignment from another device”. Do not send this line to students.','本设备已保存教师密钥。若要在其他设备查看，复制下面一行并粘贴到“添加其他设备上的作业”。不要发给学生。')}</p>
      <div class="lopr lopc"><code>${j.ma} ${E(j.khoa)}</code><button class="bbtn" id="lpck">${tt('Chép mã + khóa','Copy code + key','复制代码和密钥')}</button></div>`}
      <div class="exbra"><button class="bbtn" id="lpds2">${tt('Bài đã giao','My assignments','已布置的作业')}</button><button class="bbtn go" data-x>${tt('Xong','Done','完成')}</button></div>`);
    w.querySelector('#lpcl').onclick=e=>chep(link(j.ma),e.target);const ck=w.querySelector('#lpck');if(ck)ck.onclick=e=>chep(j.ma+' '+j.khoa,e.target);
    w.querySelector('#lpds2').onclick=()=>veDs();w.querySelector('[data-x]').onclick=dong}
  function cauSec(j,kq){const C=j.cau||[];if(!C.length)return'';const n=kq.length;
    const L=C.map((c,i)=>{let t=0;kq.forEach(x=>{t+=x.cq&&x.cq[c.id]!=null?x.cq[c.id]:0});return{c,i,p:n?t/n:null}}).sort((x,y)=>(x.p??2)-(y.p??2));
    return`<div class="lopsec"><h4>${tt('Câu tự soạn: tỉ lệ làm đúng từng câu (câu khó ở trên)','Bank questions: correct rate (hardest first)','题库题目正确率（难题在上）')}</h4><ul class="gvkq">${L.map(x=>`<li><div class="gvkqh"><b>${tt('Câu','Q','题')} ${x.i+1}</b><span class="gvtag t-${x.c.loai}">${LOAI()[x.c.loai]}</span>${x.c.chu_de?`<span class="gvtag cd">${E(x.c.chu_de)}</span>`:''}<span class="sp"></span><b class="${x.p==null?'':x.p>=.7?'dung':x.p<.4?'sai':''}">${x.p==null?'–':Math.round(x.p*100)+'%'}</b></div><div class="lbb"><i style="width:${x.p==null?0:x.p*100}%"></i></div><div class="gvde">${tex(x.c.de.length>200?x.c.de.slice(0,200)+'…':x.c.de)}</div></li>`).join('')}</ul></div>`}
  async function ketQua(b){mo(`<p class="lopnote">${tt('Đang tải kết quả…','Loading results…','正在加载成绩…')}</p>`);let j;
    try{j=b.tkm?await lopTK({lam:'thong_ke',ma:b.ma}):await goi({lam:'thong_ke',ma:b.ma,khoa:b.khoa})}catch(e){mo(`<p class="sai">${E(e.message)}</p><div class="exbra"><button class="bbtn" id="lpbk">${tt('Quay lại','Back','返回')}</button></div>`);w.querySelector('#lpbk').onclick=()=>veDs();return}
    const kq=j.kq||[],n=kq.length,d=kq.map(x=>x.diem),tb=n?d.reduce((s,x)=>s+x,0)/n:0;
    const dang=j.bai.map(k=>{let a=0,t=0;kq.forEach(x=>{const c=x.ct&&x.ct[k];if(c){a+=c[0];t+=c[1]}});return{k,a,t,p:t?a/t:null}}).sort((x,y)=>(x.p??2)-(y.p??2));
    const mu=[[0,5],[5,6.5],[6.5,8],[8,10.01]].map(([l,h])=>kq.filter(x=>x.diem>=l&&x.diem<h).length);
    const tile=(v,l)=>`<div><b>${v}</b><span>${l}</span></div>`,kt=!!KHOA.ccCua(j);
    mo(`<header class="bhd"><div class="beye">${tt('Kết quả','Results','成绩')} · ${tt('mã','code','代码')} ${j.ma}${j.lop?' · '+tt('lớp','class','班级')+' '+E(j.lop):''}</div><h3>${E(j.ten)} ${KHOA.nhan(j)}</h3><p>${j.so_cau} ${tt('câu','questions','题')} · ${j.phut} ${tt('phút','min','分钟')}${j.han?' · '+tt('hạn','due','截止')+' '+ngay(j.han):''} · ${tt('giao ngày','set on','布置于')} ${ngay(j.tao)}</p></header>
      <div class="bstat lopst">${tile(n,tt('em đã nộp','submitted','已提交'))}${tile(n?so(tb,2):'–',tt('điểm trung bình','mean score','平均分'))}${tile(n?so(Math.max(...d),2):'–',tt('cao nhất','highest','最高'))}${tile(n?so(Math.min(...d),2):'–',tt('thấp nhất','lowest','最低'))}</div>
      ${n?`<div class="lopsec"><h4>${tt('Phổ điểm','Score bands','分数段')}</h4><div class="lopmu">${[tt('dưới 5','below 5','5以下'),'5 – 6,5','6,5 – 8',tt('từ 8','8 and up','8以上')].map((l,i)=>`<div title="${mu[i]} ${tt('em','students','人')}"><i style="height:${n?Math.max(mu[i]?6:0,mu[i]/Math.max(...mu)*64):0}px"></i><b>${mu[i]}</b><span>${l}</span></div>`).join('')}</div></div>
      <div class="lopsec"><h4>${tt('Tỉ lệ đúng theo dạng bài (dạng yếu ở trên)','Correct rate by question type (weakest first)','各题型正确率（弱项在上）')}</h4><ul class="lopbar">${dang.map(x=>`<li><span class="lbn">${E(tenDang(x.k))}</span><span class="lbb"><i style="width:${x.p==null?0:x.p*100}%"></i></span><span class="lbv">${x.p==null?'–':Math.round(x.p*100)+'%'} <small>${x.a}/${x.t}</small></span></li>`).join('')}</ul></div>
      ${cauSec(j,kq)}<div class="lopsec"><h4>${tt('Bảng điểm','Score table','成绩表')}</h4><div class="loptw"><table class="lopt"><thead><tr><th>#</th><th>${tt('Họ tên','Name','姓名')}</th><th>${tt('Điểm','Score','分数')}</th><th>${tt('Đúng','Correct','正确')}</th><th>${tt('Thời gian','Time','用时')}</th><th>${tt('Số lần','Attempts','次数')}</th><th>${tt('Nộp lúc','Submitted','提交时间')}</th>${kt?`<th>${tt('Rời bài','Left exam','离开')}</th>`:''}</tr></thead><tbody>${kq.map((x,i)=>`<tr><td>${i+1}</td><td>${E(x.hs)}</td><td><b>${so(x.diem,2)}</b></td><td>${so(x.dung,2)}/${x.tong}</td><td>${x.giay<60?"< 1":Math.round(x.giay/60)} ${tt('phút','min','分')}</td><td>${x.lan||1}${x.lan>1?` <small>(${tt('lần cuối','last','最后')} ${so(x.cuoi,2)})</small>`:''}</td><td>${gio(x.luc_cuoi||x.luc)}</td>${kt?KHOA.oRoi(x,i):''}</tr>`).join('')}</tbody></table></div><p class="lopnote">${tt('Mỗi em giữ điểm cao nhất trong các lần nộp.','Each student keeps their best attempt.','每位学生保留最高分。')}${kt?' '+tt('Cột Rời bài: số lần và tổng thời gian em rời khỏi bài (chuyển tab, ứng dụng, cửa sổ mất tiêu điểm), kèm tình trạng toàn màn hình; đi theo lần nộp giữ điểm. Đây là khóa mềm + ghi nhận do máy học sinh tự báo, không phải bằng chứng gian lận: thông báo, cuộc gọi cũng làm tăng số lần. Ứng dụng không chụp màn hình, không dùng camera, micro.','“Left exam”: how often and how long the student left (tab or app switch, window losing focus), plus full-screen status, for the attempt that is kept. This is a soft lock with self-reported logging, not proof of cheating: notifications and calls also count. No screenshots, camera or microphone are used.','“离开”一栏：学生离开的次数和总时长（切换标签页、应用，窗口失焦）及全屏状态，对应保留成绩的那次提交。这是软锁定＋设备自行上报的记录，不是作弊证据：通知、来电也会计入。不截屏，不使用摄像头、麦克风。'):''}</p></div>`:`<p class="lopnote">${tt('Chưa có em nào nộp bài.','No submissions yet.','还没有学生提交。')}</p>`}
      <div class="exbra"><button class="bbtn" id="lpbk">${tt('Quay lại','Back','返回')}</button>${n?`<button class="bbtn" id="lpcsv">${tt('Tải bảng điểm (CSV)','Download CSV','下载CSV')}</button>`:''}<button class="bbtn go" id="lprf">${tt('Làm mới','Refresh','刷新')}</button></div>`,'lopwide');
    w.querySelector('#lpbk').onclick=()=>veDs();w.querySelector('#lprf').onclick=()=>ketQua(b);
    if(kt){const tb=w.querySelector('.lopt');if(tb)tb.addEventListener('click',e=>{const bt=e.target.closest('[data-roi]');if(!bt)return;const tr=bt.closest('tr'),nx=tr.nextElementSibling;if(nx&&nx.classList.contains('ktct')){nx.remove();return}tr.insertAdjacentHTML('afterend',KHOA.ctRoi(kq[+bt.dataset.roi],tr.children.length))})}
    const cv=w.querySelector('#lpcsv');if(cv)cv.onclick=()=>{const q=v=>'"'+String(v).replace(/"/g,'""')+'"';
      const rows=[['STT','Họ tên','Điểm','Số câu đúng','Tổng số câu','Thời gian (phút)','Số lần nộp','Nộp lúc',...(kt?['Số lần rời bài','Tổng thời gian rời (giây)','Số lần thoát toàn màn hình','Số lần vào lại','Toàn màn hình']:[]),...j.bai.map(tenDang),...(j.cau||[]).map((c,i)=>'Câu '+(i+1)+' ('+LOAI()[c.loai]+')')].map(q).join(';')]
        .concat(kq.map((x,i)=>[i+1,x.hs,so(x.diem,2),x.dung,x.tong,Math.round(x.giay/60),x.lan||1,gio(x.luc_cuoi||x.luc),...(kt?(x.roi?[x.roi.n,Math.round(x.roi.ms/1000),x.roi.tm,x.roi.vl,KHOA.FS_TEN()[x.roi.fs]||'']:['','','','','không có số liệu']):[]),...j.bai.map(k=>x.ct&&x.ct[k]?x.ct[k][0]+'/'+x.ct[k][1]:''),...(j.cau||[]).map(c=>x.cq&&x.cq[c.id]!=null?so(x.cq[c.id],2):'')].map(q).join(';')));
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download=`ket-qua_${j.ma}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}}

  /* ===== Chế độ thi: khóa mềm + ghi nhận rời bài (10/12/2026) =====
     Trình duyệt không khóa được thiết bị. Phần này chỉ: xin toàn màn hình, chặn lối vào công cụ không cho phép,
     đếm số lần và thời gian rời bài (visibilitychange, blur cửa sổ, thoát toàn màn hình), gửi các số đếm kèm bài nộp.
     Không chụp màn hình, không camera, micro, không ghi phím. Bài không bật khóa (b.thi rỗng): không chạy gì ở đây. */
  const KHOA=(()=>{
    const CC=['cas','dt','cn','ai','lg'],KL='mtct-khoa-thi';
    const TEN=()=>({cas:tt('CAS (máy ISACAL 990VN PLUS)','CAS (ISACAL 990VN PLUS)','CAS（ISACAL 990VN PLUS）'),dt:tt('Đồ thị hàm số','Function graphing','函数图像'),cn:tt('Cẩm nang công thức','Formula handbook','公式手册'),ai:tt('AI giải toán (gồm ảnh đề, viết tay)','AI solver (photo, handwriting)','AI解题（含拍照、手写）'),lg:tt('Hướng dẫn bấm máy, lời giải từng bước','Key-by-key guide, step-by-step solutions','逐键指导、分步解答')});
    const NGAN=()=>({cas:'CAS',dt:tt('Đồ thị','Graph','图像'),cn:tt('Cẩm nang','Handbook','手册'),ai:tt('AI giải','AI solver','AI解题'),lg:tt('Lời giải từng bước','Step-by-step','分步解答')});
    const LOAI_ROI=()=>[tt('chuyển tab hoặc ứng dụng khác','switched tab or app','切换标签页或应用'),tt('cửa sổ mất tiêu điểm (bấm ra ngoài trang)','window lost focus','窗口失去焦点'),tt('thoát toàn màn hình','left full screen','退出全屏')];
    const tg=ms=>{const s=Math.round(ms/1000);return s<60?tt(`${s} giây`,`${s} s`,`${s} 秒`):tt(`${Math.floor(s/60)} ph ${s%60} giây`,`${Math.floor(s/60)} min ${s%60} s`,`${Math.floor(s/60)} 分 ${s%60} 秒`)};
    const mmss=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(Math.round(s)%60).padStart(2,'0')}`;
    const ccCua=b=>b&&b.thi&&b.thi.khoa?CC.filter(k=>(b.thi.cc||[]).includes(k)):null;
    const kTen=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,' ').trim();
    const root=()=>document.documentElement;
    const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
    const fsHoTro=()=>!!(root().requestFullscreen||root().webkitRequestFullscreen);
    const fsXin=()=>{const r=root(),f=r.requestFullscreen||r.webkitRequestFullscreen;if(!f)return Promise.reject(new Error('khong ho tro'));try{const p=f.call(r);return p&&p.then?p:Promise.resolve()}catch(e){return Promise.reject(e)}};
    let st=null,cssOk=false,ob=null;
    const dang=()=>!!st&&!st.xong;
    function css(){if(cssOk)return;cssOk=true;const s=document.createElement('style');s.id='ktcss';s.textContent=`
#ktbar{flex:none;display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;padding:5px 12px;background:#7c2d12;color:#fff;font:600 13px/1.3 var(--font,system-ui,sans-serif);z-index:6}
#ktbar .sp{flex:1}#ktbar .ktlk{display:inline-flex;align-items:center;gap:6px}#ktbar .ktlk svg{width:15px;height:15px;flex:none}
#ktbar .kttm b{font-variant-numeric:tabular-nums}
#ktbar .ktroi{padding:2px 9px;border-radius:99px;background:rgba(255,255,255,.16)}#ktbar .ktroi.co{background:#fde68a;color:#7c2d12}
#ktbar .ktfs{font-weight:500}
#ktbar button{font:600 12.5px/1 var(--font,system-ui,sans-serif);padding:5px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.6);background:transparent;color:#fff;cursor:pointer}
#ktbar button:hover{background:rgba(255,255,255,.18)}#ktbar button.nb{background:#fff;color:#7c2d12;border-color:#fff}
#ktbar.xong{background:#334155}
body.khoa-thi .srch{visibility:hidden}
body.thi.kt-ai #aic:not([hidden]){display:flex!important}
#ktcb{position:fixed;inset:0;z-index:9700;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(69,10,10,.62)}
#ktcb .ktcbb{width:min(460px,100%);background:#fff;color:#1e293b;border-radius:14px;border-top:6px solid #b91c1c;padding:18px 20px 16px;box-shadow:0 24px 60px rgba(0,0,0,.4);font:15px/1.5 var(--font,system-ui,sans-serif)}
#ktcb h3{margin:0 0 6px;font-size:18px;color:#991b1b}#ktcb p{margin:6px 0}#ktcb .ktso{font-weight:700}
#ktcb .exbra{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:12px}
.ktbao{position:fixed;left:50%;top:78px;transform:translateX(-50%);z-index:9800;max-width:min(92vw,520px);background:#1e293b;color:#fff;padding:9px 14px;border-radius:10px;font:600 13.5px/1.35 var(--font,system-ui,sans-serif);box-shadow:0 8px 24px rgba(0,0,0,.3)}
.ktnote{border:1px solid #fed7aa;background:#fff7ed;color:#7c2d12;border-radius:12px;padding:10px 14px;margin:10px 0;font-size:13.5px;line-height:1.5}
.ktnote h4{margin:0 0 4px;font-size:14.5px}.ktnote ul{margin:4px 0 0;padding-left:18px}.ktnote li{margin:2px 0}
.ktsec .ktccl{display:grid;gap:4px;margin:6px 0}.ktsec .ktccl label{display:flex;flex-direction:row;align-items:center;gap:6px;font-weight:400}
.ktsec details{margin-top:6px;font-size:13px;color:#475569}.ktsec summary{cursor:pointer;font-weight:600;color:#334155}.ktsec details ul{margin:6px 0;padding-left:18px}.ktsec details li{margin:3px 0}
.ktbadge{display:inline-block;padding:1px 7px;border-radius:99px;background:#ffedd5;color:#9a3412;font-size:12px;font-weight:700;white-space:nowrap}
.lopt td.ktc small{display:block;color:#64748b}.lopt td.ktc .ktn0{color:#15803d;font-weight:700}.lopt td.ktc .ktn1{color:#b45309;font-weight:700}.lopt td.ktc .ktn2{color:#b91c1c;font-weight:700}
.lopt td.ktc button{font:600 12px/1 var(--font,system-ui,sans-serif);padding:3px 7px;margin-top:3px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;color:#334155;cursor:pointer}
.lopt tr.ktct td{background:#fffbeb;font-size:13px;text-align:left}.lopt tr.ktct ol{margin:4px 0;padding-left:22px}
@media(max-width:640px){#ktbar{padding:4px 8px;font-size:12px;gap:4px 8px}#ktbar button{padding:4px 7px;font-size:11.5px}.ktbao{top:96px}}`;document.head.appendChild(s)}
    const O_KHOA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    let baoT=null;
    function bao(t){css();let o=document.querySelector('.ktbao');if(!o){o=document.createElement('div');o.className='ktbao';o.setAttribute('role','alert');document.body.appendChild(o)}o.textContent=t;clearTimeout(baoT);baoT=setTimeout(()=>o.remove(),2600)}
    /* --- cổng chặn: các hàm mở công cụ trong tệp chính và mod gọi vào đây --- */
    function cam(k,im){if(!dang()||st.cc.has(k))return false;if(!im)bao(tt(`Đang thi ở chế độ khóa: ${NGAN()[k]} không dùng được trong bài này.`,`Exam mode: ${NGAN()[k]} is locked for this assignment.`,`考试模式：本次作业不能使用${NGAN()[k]}。`));return true}
    function camMay(id){if(!dang())return false;const m=typeof MODELS!=='undefined'&&MODELS.find(x=>x.id===id);if(!m||!m.noexam)return false;if(m.cas&&!m.g9&&st.cc.has('cas'))return false;
      bao(tt('Đang thi ở chế độ khóa: không đổi sang máy này được.','Exam mode: this calculator model is locked.','考试模式：不能切换到该机型。'));return true}
    const mayDuoc=b=>{const c=ccCua(b);return!!(c&&c.includes('cas')&&typeof S!=='undefined'&&S.model&&S.model.cas&&!S.model.g9)};
    /* --- lưu tạm: thoát giữa chừng hoặc tải lại trang rồi vào lại thì số đếm cũ vẫn còn, cộng thêm một lần "vào lại" --- */
    const docTam=()=>{try{return JSON.parse(localStorage.getItem(KL)||'null')}catch(e){return null}};
    const luuTam=()=>{if(!st)return;try{localStorage.setItem(KL,JSON.stringify({ma:st.ma,hs:kTen(st.hs),t0:st.t0,roi:st.roi.slice(0,200),tm:st.tm,vl:st.vl,fsCo:st.fsCo}))}catch(e){}};
    const xoaTam=()=>{try{localStorage.removeItem(KL)}catch(e){}};
    const demRoi=()=>st.roi.filter(r=>r.k!==2);
    function tomTat(){if(!st)return;const a=demRoi();
      return{n:a.length,ms:a.reduce((s,r)=>s+r.d,0),tm:st.tm,vl:st.vl,fs:!st.fsCo?0:st.tm?2:1,ct:st.roi.slice(0,40).map(r=>[Math.round(r.t/1000),Math.round(r.d/1000),r.k])}}
    /* --- ghi nhận rời bài --- */
    function ra(k){if(!dang())return;if(st.cur){if(k===0)st.cur.k=0;return}st.cur={t:Date.now(),k}}
    function ve(){if(!st||!st.cur)return;const c=st.cur,d=Date.now()-c.t;st.cur=null;if(c.k===1&&d<400)return; /* mất tiêu điểm chớp nhoáng (hộp thoại của trình duyệt): bỏ qua */
      st.roi.push({t:c.t-st.t0,d,k:c.k});luuTam();veBar();
      canhBao(tt('Em vừa rời bài thi','You left the exam','你刚才离开了考试'),tt(`Em đã rời bài ${tg(d)} (${LOAI_ROI()[c.k]}).`,`You were away for ${tg(d)} (${LOAI_ROI()[c.k]}).`,`你离开了 ${tg(d)}（${LOAI_ROI()[c.k]}）。`))}
    const onVis=()=>{if(document.hidden)ra(0);else if(document.hasFocus())ve()};
    const onBlur=e=>{if(e.target!==window)return;ra(1)};
    const onFocus=e=>{if(e.target!==window)return;if(!document.hidden)ve()};
    function fsDong(){if(st&&st.fsCur){const c=st.fsCur;st.fsCur=null;st.roi.push({t:c.t-st.t0,d:Date.now()-c.t,k:2});luuTam()}}
    function onFs(){if(!st)return;if(fsEl()){st.fsCo=true;fsDong();luuTam();const o=document.getElementById('ktcb');if(o&&o.dataset.fs)o.remove()}
      else if(st.fsCo&&dang()&&!st.fsCur&&Date.now()<(st.hopDen||0))bao(tt('Hộp thoại của trình duyệt làm thoát toàn màn hình (không tính là rời bài). Bấm “Bật toàn màn hình” để trở lại.','A browser dialog ended full screen (not counted). Press “Enter full screen” to return.','浏览器对话框导致退出全屏（不计入）。请点“进入全屏”返回。'));
      else if(st.fsCo&&dang()&&!st.fsCur){st.tm++;st.fsCur={t:Date.now()};luuTam();
        canhBao(tt('Em đã thoát toàn màn hình','You left full screen','你退出了全屏'),tt(`Lần thoát toàn màn hình thứ ${st.tm} đã được ghi nhận.`,`Full-screen exit no. ${st.tm} has been recorded.`,`第 ${st.tm} 次退出全屏已记录。`),true)}
      veBar()}
    function vaoFs(){fsXin().catch(()=>{}).then(()=>setTimeout(veBar,700))}
    const onKey=e=>{if(!dang())return;if(e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.key==='q'||e.key==='Q')){e.preventDefault();e.stopImmediatePropagation()}};
    const onUnload=e=>{if(!dang())return;e.preventDefault();e.returnValue=''};
    /* Nộp bài, Thoát phòng thi có hộp xác nhận của trình duyệt: hộp này có thể làm cửa sổ mất tiêu điểm hoặc thoát toàn màn hình.
       Không tính các sự kiện đó là rời bài: ghi lúc bấm (pha bắt), sau khi hộp đóng (pha nổi) bỏ lần mất tiêu điểm vừa mở và miễn 1,5 giây cho sự kiện thoát toàn màn hình. */
    let bamT=0;
    const onBamC=e=>{if(dang()&&e.target&&e.target.closest&&e.target.closest('#ltsub,#ltx'))bamT=Date.now()};
    const onBamB=()=>{if(!bamT)return;if(st){if(st.cur&&st.cur.k===1&&st.cur.t>=bamT)st.cur=null;st.hopDen=Date.now()+1500}bamT=0};
    function canhBao(h,p,fs){css();let o=document.getElementById('ktcb');if(o)o.remove();if(!st)return;o=document.createElement('div');o.id='ktcb';o.setAttribute('role','alertdialog');o.setAttribute('aria-modal','true');if(fs)o.dataset.fs='1';
      const a=demRoi(),canFs=fsHoTro()&&!fsEl();
      o.innerHTML=`<div class="ktcbb"><h3>${E(h)}</h3><p>${E(p)}</p><p class="ktso">${tt(`Tổng cộng: rời bài ${a.length} lần, ${tg(a.reduce((s,r)=>s+r.d,0))}`,`So far: left ${a.length} time(s), ${tg(a.reduce((s,r)=>s+r.d,0))}`,`累计：离开 ${a.length} 次，${tg(a.reduce((s,r)=>s+r.d,0))}`)}${st.tm?tt(`; thoát toàn màn hình ${st.tm} lần`,`; left full screen ${st.tm} time(s)`,`；退出全屏 ${st.tm} 次`):''}.</p>
        <p>${tt('Các số này được gửi cho thầy cô khi em nộp bài. Đồng hồ vẫn chạy.','These numbers go to your teacher when you submit. The clock is still running.','交卷时这些数字会发给老师。计时仍在继续。')}</p>
        <div class="exbra">${canFs?`<button class="bbtn" data-k="x">${tt('Tiếp tục, không toàn màn hình','Continue without full screen','不全屏继续')}</button><button class="bbtn go" data-k="fs">${tt('Trở lại toàn màn hình','Back to full screen','回到全屏')}</button>`:`<button class="bbtn go" data-k="x">${tt('Em hiểu, làm bài tiếp','I understand, continue','我明白，继续答题')}</button>`}</div></div>`;
      document.body.appendChild(o);o.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k==='fs')vaoFs();o.remove()};setTimeout(()=>{const b=o.querySelector('.bbtn.go');b&&b.focus()},30)}
    /* --- dải trạng thái --- */
    function veBar(){if(!st)return;css();let b=document.getElementById('ktbar');if(!b){b=document.createElement('div');b.id='ktbar';b.setAttribute('role','status');document.body.prepend(b);
        b.onclick=e=>{const x=e.target.closest('button');if(!x)return;const k=x.dataset.k;if(k==='fs')return vaoFs();if(k==='dt')return GR.open();if(k==='ai')return AI.open();if(k==='cn')return MOD.run('cn',()=>CN.open())}}
      const a=demRoi(),n=a.length,ms=a.reduce((s,r)=>s+r.d,0);b.classList.toggle('xong',!!st.xong);
      const fs=!fsHoTro()?`<span class="ktfs" id="ktfs">${tt('Thiết bị không hỗ trợ toàn màn hình (đã ghi nhận)','Full screen not supported on this device (noted)','本设备不支持全屏（已记录）')}</span>`:fsEl()||st.xong?'':`<span class="ktfs" id="ktfs">${tt('Chưa toàn màn hình','Not in full screen','未全屏')}</span><button class="nb" data-k="fs">${tt('Bật toàn màn hình','Enter full screen','进入全屏')}</button>`;
      const cc=st.xong?'':['cas','lg'].filter(k=>st.cc.has(k)).map(k=>`<span class="ktccb">${NGAN()[k]}</span>`).join('')+['dt','cn','ai'].filter(k=>st.cc.has(k)).map(k=>`<button data-k="${k}">${NGAN()[k]}</button>`).join('');
      b.innerHTML=`<span class="ktlk">${O_KHOA}<b>${st.xong?tt('Đã nộp bài (chế độ khóa)','Submitted (exam mode)','已交卷（考试模式）'):tt('Đang thi: chế độ khóa','Exam in progress: locked mode','考试中：锁定模式')}</b></span>${st.xong?'':`<span class="kttm" title="${tt('Thời gian còn lại','Time remaining','剩余时间')}"><b id="kttm"></b></span>`}
        <span class="ktroi${n?' co':''}" id="ktroi">${tt(`Rời bài: ${n} lần`,`Left: ${n}`,`离开：${n} 次`)}${n?' · '+tg(ms):''}${st.tm?' · '+tt(`thoát toàn màn hình ${st.tm}`,`full-screen exits ${st.tm}`,`退出全屏 ${st.tm}`):''}${st.vl?' · '+tt(`vào lại ${st.vl}`,`re-entries ${st.vl}`,`重新进入 ${st.vl}`):''}</span>${fs}<span class="sp"></span>${cc?`<span class="ktccb">${tt('Được dùng:','Allowed:','可用：')}</span>${cc}`:''}`;dongHo()}
    function dongHo(){const e=document.getElementById('kttm');if(!e||!st||!st.ex)return;const s=Math.max(0,Math.round((st.ex.end-Date.now())/1000));e.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
    function nghe(on){const f=on?'addEventListener':'removeEventListener';document[f]('visibilitychange',onVis);window[f]('blur',onBlur);window[f]('focus',onFocus);
      document[f]('fullscreenchange',onFs);document[f]('webkitfullscreenchange',onFs);window[f]('keydown',onKey,true);window[f]('beforeunload',onUnload);window[f]('click',onBamC,true);window[f]('click',onBamB)}
    /* --- vòng đời --- */
    function batDau(ex){const b=ex&&ex.gv&&ex.gv.b,c=ccCua(b);if(st)dung(true);if(!c)return;css();
      st={ma:b.ma,hs:ex.gv.hs,cc:new Set(c),t0:Date.now(),roi:[],cur:null,fsCur:null,tm:0,vl:0,fsCo:false,xong:false,ex};
      const cu=docTam();if(cu&&cu.ma===st.ma&&cu.hs===kTen(st.hs)&&Date.now()-cu.t0<12*3600e3){st.t0=cu.t0;st.roi=Array.isArray(cu.roi)?cu.roi:[];st.tm=+cu.tm||0;st.vl=(+cu.vl||0)+1}
      luuTam();const bd=document.body;bd.classList.add('khoa-thi');CC.forEach(k=>bd.classList.toggle('kt-'+k,st.cc.has(k)));
      /* đóng công cụ đang mở mà bài không cho phép; xóa lịch sử phép tính trước giờ thi */
      const an=(k,q)=>{if(!st.cc.has(k)){const e=document.querySelector(q);if(e&&!e.hidden)e.hidden=true}};an('ai','#aic');an('dt','#gph');an('cn','#cnp');if(!st.cc.has('dt')&&typeof DT3!=='undefined')DT3.close();if(!st.cc.has('dt')&&typeof ISAV!=='undefined')ISAV.close();
      document.querySelectorAll('.cntog.on,#gtog.on').forEach(x=>{if(!st.cc.has(x.id==='gtog'?'dt':'cn'))x.classList.remove('on')});
      try{if(typeof S!=='undefined'&&S.hist){S.hist.length=0;S.hidx=-1;document.dispatchEvent(new Event('calchist'))}}catch(e){}
      nghe(true);if(fsEl())st.fsCo=true;else if(fsHoTro())fsXin().catch(()=>{}).then(()=>setTimeout(veBar,700));
      if(document.hidden)ra(0);
      if(!ob){ob=new MutationObserver(()=>{if(st&&!document.body.classList.contains('thi'))dung()});ob.observe(document.body,{attributes:true,attributeFilter:['class']})}
      clearInterval(batDau.t);batDau.t=setInterval(()=>{if(!st){clearInterval(batDau.t);return}dongHo()},1000);veBar()}
    /* nộp bài: chốt số đếm, trả tóm tắt để gửi kèm; công cụ vẫn ẩn tới khi thoát phòng thi */
    function nop(ex){if(!st||st.ex!==ex)return ex&&ex.gv&&ex.gv.roi;if(st.xong)return st.kq;if(st.cur){const c=st.cur;st.cur=null;st.roi.push({t:c.t-st.t0,d:Date.now()-c.t,k:c.k})}fsDong();
      st.kq=tomTat();st.xong=true;nghe(false);xoaTam();const o=document.getElementById('ktcb');if(o)o.remove();veBar();return st.kq}
    /* thoát phòng thi: gỡ khóa. Chưa nộp thì giữ bản lưu tạm để lần vào lại cộng dồn */
    function dung(im){if(!st)return;if(!st.xong){if(st.cur){const c=st.cur;st.cur=null;st.roi.push({t:c.t-st.t0,d:Date.now()-c.t,k:c.k})}fsDong();luuTam()}
      nghe(false);clearInterval(batDau.t);st=null;const bd=document.body;bd.classList.remove('khoa-thi');CC.forEach(k=>bd.classList.remove('kt-'+k));
      ['ktbar','ktcb'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove()})}
    /* --- thông báo cho học sinh trước khi bắt đầu (chèn vào bảng "Trước giờ thi") --- */
    function thongBao(b){const c=ccCua(b);if(!c)return'';css();const N=NGAN(),duoc=c.map(k=>N[k]),khoa=CC.filter(k=>!c.includes(k)).map(k=>N[k]);
      return`<section class="ktnote" id="ktnote"><h4>${tt('Bài này bật chế độ thi (khóa mềm + ghi nhận)','This assignment uses exam mode (soft lock + logging)','本次作业开启考试模式（软锁定＋记录）')}</h4><ul>
        <li>${tt('Khi bắt đầu, ứng dụng xin chuyển toàn màn hình. Thiết bị không hỗ trợ (ví dụ iPhone) vẫn làm bài được; thầy cô sẽ thấy ghi chú “không toàn màn hình”.','When you start, the app asks for full screen. Devices without it (e.g. iPhone) can still take the exam; your teacher will see “no full screen”.','开始时应用会请求全屏。不支持的设备（如 iPhone）仍可作答，老师会看到“未全屏”。')}</li>
        <li>${tt('Được dùng: máy tính khoa học, giấy nháp','Allowed: scientific calculator, scratch paper','可用：科学计算器、草稿纸')}${duoc.length?', '+duoc.map(E).join(', '):''}. ${khoa.length?tt('Bị khóa trong lúc làm bài: ','Locked during the exam: ','考试中锁定：')+khoa.map(E).join(', ')+'.':''} ${tt('Lịch sử phép tính trên máy được xóa khi bắt đầu.','The calculator history is cleared at the start.','开始时清空计算器历史记录。')}</li>
        <li>${tt('Ứng dụng đếm số lần và thời gian em rời bài (chuyển tab, chuyển ứng dụng, bấm ra ngoài cửa sổ, thoát toàn màn hình, thoát ra rồi vào lại) và gửi các số đếm này cho thầy cô khi em nộp bài.','The app counts how many times and how long you leave the exam (switching tab or app, clicking outside the window, leaving full screen, leaving and re-entering) and sends these counts to your teacher when you submit.','应用会统计你离开考试的次数和时长（切换标签页或应用、点击窗口外、退出全屏、退出后重新进入），交卷时把这些数字发给老师。')}</li>
        <li>${tt('Ứng dụng không chụp màn hình, không bật camera hay micro, không ghi lại phím bấm, không thu thêm thông tin cá nhân nào ngoài các số đếm trên.','The app takes no screenshots, does not use the camera or microphone, does not record keystrokes and collects no personal data beyond these counts.','应用不截屏，不开启摄像头或麦克风，不记录按键，除上述数字外不收集任何个人信息。')}</li></ul></section>`}
    /* --- giáo viên: mục chọn khi giao bài, trợ giúp, cột Rời bài --- */
    const troGiup=()=>`<ul>
      <li><b>${tt('Đây là khóa mềm + ghi nhận, không phải chống gian lận tuyệt đối.','This is a soft lock plus logging, not absolute cheating prevention.','这是“软锁定＋记录”，不是绝对防作弊。')}</b> ${tt('Trình duyệt không khóa được thiết bị: không chặn được máy thứ hai, điện thoại, sách vở, người ngồi cạnh; học sinh vẫn thoát ra được.','A browser cannot lock the device: it cannot stop a second device, a phone, books or a neighbour, and students can still leave.','浏览器无法锁定设备：挡不住第二台设备、手机、书本或旁人，学生仍可退出。')}</li>
      <li>${tt('Ứng dụng làm ba việc: xin toàn màn hình khi bắt đầu; ẩn, khóa mọi lối vào các công cụ thầy cô không cho phép (nút, phím tắt, ô tìm lệnh, lịch sử phép tính); đếm số lần và thời gian học sinh rời bài (chuyển tab hoặc ứng dụng, cửa sổ mất tiêu điểm, thoát toàn màn hình, thoát ra rồi vào lại).','The app does three things: asks for full screen at the start; hides and blocks every way into the tools you did not allow (buttons, shortcuts, command search, calculation history); counts how often and how long a student leaves (tab or app switch, window losing focus, leaving full screen, leaving and re-entering).','应用做三件事：开始时请求全屏；隐藏并封锁未允许工具的所有入口（按钮、快捷键、命令搜索、计算历史）；统计学生离开的次数和时长（切换标签页或应用、窗口失焦、退出全屏、退出后重新进入）。')}</li>
      <li>${tt('Kết quả có cột “Rời bài”: số lần, tổng thời gian, có toàn màn hình hay không, bấm “Chi tiết” để xem từng lần (thời điểm, thời lượng, loại).','Results get a “Left exam” column: count, total time, full screen or not; press “Details” for each event (when, how long, kind).','成绩表有“离开”一栏：次数、总时长、是否全屏；点“详情”查看每次（时间、时长、类型）。')}</li>
      <li>${tt('Không chụp màn hình, không bật camera, micro, không ghi phím bấm, không thu thêm dữ liệu cá nhân. Máy chủ chỉ nhận các số đếm nói trên kèm bài nộp. Học sinh được báo rõ điều này trước khi bắt đầu.','No screenshots, no camera or microphone, no keystroke logging, no extra personal data. The server only receives the counts above with the submission. Students are told this before they start.','不截屏，不开摄像头、麦克风，不记录按键，不收集额外个人信息。服务器只随答卷接收上述数字。开始前会明确告知学生。')}</li>
      <li>${tt('iPhone (Safari) không hỗ trợ toàn màn hình: học sinh vẫn làm bài, cột Rời bài ghi “không toàn màn hình”.','iPhone (Safari) has no full screen: students can still take the exam and the column shows “no full screen”.','iPhone（Safari）不支持全屏：学生仍可作答，该栏显示“未全屏”。')}</li>
      <li>${tt('Số lần rời có thể do thông báo, cuộc gọi, hộp thoại của trình duyệt, mạng chập chờn. Nên dùng số liệu để hỏi lại học sinh, không tự động kết luận gian lận. Số liệu do máy học sinh tự báo, người rành kỹ thuật có thể sửa hoặc xóa.','Leaving can be caused by notifications, calls, browser dialogs or a flaky network. Use the numbers to start a conversation, not as proof of cheating. The numbers are self-reported by the student’s device and can be altered by a technically skilled user.','离开可能由通知、来电、浏览器对话框或网络不稳引起。请把数据作为与学生沟通的依据，而非作弊的证明。数据由学生设备自行上报，懂技术的人可以修改。')}</li>
      <li>${tt('Cho phép CAS nghĩa là học sinh được chọn máy ISACAL 990VN PLUS (có sẵn đồ thị và bảng tính của máy đó). Sau khi nộp, lời giải của đề vẫn hiện như bài thường.','Allowing CAS lets students pick the ISACAL 990VN PLUS (including its own graphing and spreadsheet). After submitting, solutions appear as usual.','允许CAS即学生可选用 ISACAL 990VN PLUS（含其自带的图像和表格）。交卷后照常显示解答。')}</li></ul>`;
    const form=so=>{css();return`<section class="gvsec ktsec"><h4>${so}${tt('Chế độ thi (khóa mềm + ghi nhận)','Exam mode (soft lock + logging)','考试模式（软锁定＋记录）')}</h4>
      <label class="gvchk"><input type="checkbox" id="ktbat"> ${tt('Bật chế độ thi (khóa) cho bài này','Turn on exam mode (lock) for this assignment','为本次作业开启考试模式（锁定）')}</label>
      <div id="ktopt" hidden><div class="ktccl"><b>${tt('Công cụ học sinh được dùng trong lúc làm bài','Tools students may use during the exam','考试中学生可用的工具')}</b>
        <label><input type="checkbox" checked disabled> ${tt('Máy tính khoa học cơ bản và giấy nháp (luôn có)','Basic scientific calculator and scratch paper (always)','基础科学计算器和草稿纸（始终可用）')}</label>
        ${CC.map(k=>`<label><input type="checkbox" data-kt="${k}"> ${TEN()[k]}</label>`).join('')}</div>
        <p class="lopnote">${tt('Mặc định khi khóa: chỉ máy tính khoa học cơ bản; CAS, đồ thị, cẩm nang, AI giải, lời giải từng bước đều tắt. Đánh dấu công cụ nào thì công cụ đó mở trong lúc làm bài. Khóa mềm: học sinh vẫn có thể rời bài, ứng dụng ghi nhận và báo lại cho thầy cô.','Default when locked: basic scientific calculator only; CAS, graphing, handbook, AI solver and step-by-step solutions are off. Tick a tool to allow it. Soft lock: students can still leave; the app logs it and reports to you.','锁定时默认：仅基础科学计算器；CAS、图像、手册、AI解题、分步解答全部关闭。勾选即允许使用。软锁定：学生仍可离开，应用会记录并报告给老师。')}</p></div>
      <details class="ktgt"><summary>${tt('Trợ giúp: chế độ thi làm được gì, không làm được gì','Help: what exam mode does and does not do','帮助：考试模式能做什么、不能做什么')}</summary>${troGiup()}</details></section>`};
    const gan=r=>{const c=r.querySelector('#ktbat'),o=r.querySelector('#ktopt');if(c)c.addEventListener('change',()=>{o.hidden=!c.checked})};
    const doc=r=>{const c=r.querySelector('#ktbat');if(!c||!c.checked)return;return{khoa:true,cc:[...r.querySelectorAll('[data-kt]:checked')].map(x=>x.dataset.kt)}};
    const nhan=b=>{const c=ccCua(b);return c?`<span class="ktbadge" title="${tt('Chế độ thi: khóa mềm + ghi nhận','Exam mode: soft lock + logging','考试模式：软锁定＋记录')}">${tt('khóa','locked','锁定')}${c.length?' + '+c.map(k=>NGAN()[k]).join(', '):''}</span>`:''};
    const FS_TEN=()=>[tt('không toàn màn hình','no full screen','未全屏'),tt('toàn màn hình suốt bài','full screen throughout','全程全屏'),tt('có toàn màn hình, đã thoát','full screen, then left','曾全屏后退出')];
    /* ô "Rời bài" trong bảng điểm của giáo viên */
    function oRoi(x,i){const r=x.roi;if(!r)return`<td class="ktc" title="${tt('Máy học sinh không gửi số liệu (bản ứng dụng cũ hoặc nộp ngoài chế độ khóa)','No data from the student device (old app version or submitted outside exam mode)','学生设备未发送数据（应用版本旧或未在考试模式下提交）')}"><small>${tt('không có số liệu','no data','无数据')}</small></td>`;
      const c=r.n>=3||r.ms>=60e3?2:r.n||r.tm||r.vl?1:0,rc=x.roi_cuoi&&x.lan>1&&x.cuoi!==x.diem?x.roi_cuoi:null;
      return`<td class="ktc"><span class="ktn${c}">${tt(`${r.n} lần`,`${r.n}×`,`${r.n} 次`)}</span>${r.n?' · '+tg(r.ms):''}<small>${FS_TEN()[r.fs]||''}${r.tm?' · '+tt(`thoát ${r.tm} lần`,`${r.tm} exit(s)`,`退出 ${r.tm} 次`):''}${r.vl?' · '+tt(`vào lại ${r.vl} lần`,`${r.vl} re-entr.`,`重进 ${r.vl} 次`):''}</small>${rc?`<small>${tt('lần nộp cuối','last attempt','最后一次')}: ${tt(`${rc.n} lần`,`${rc.n}×`,`${rc.n} 次`)}${rc.n?' · '+tg(rc.ms):''}</small>`:''}${r.ct&&r.ct.length?`<button data-roi="${i}">${tt('Chi tiết','Details','详情')}</button>`:''}</td>`}
    const ctRoi=(x,cot)=>`<tr class="ktct"><td colspan="${cot}"><b>${E(x.hs)}</b>: ${tt('từng lần rời bài (thời điểm tính từ lúc bắt đầu làm)','each time away (time counted from the start)','每次离开（从开始作答起计时）')}<ol>${x.roi.ct.map(c=>`<li>${tt('phút','at','第')} ${mmss(c[0])} · ${tt('rời','away','离开')} ${tg(c[1]*1000)} · ${LOAI_ROI()[c[2]]||''}</li>`).join('')}</ol>${x.roi.n+x.roi.tm>x.roi.ct.length?`<small>${tt('Chỉ lưu chi tiết 40 lần đầu.','Only the first 40 events are kept in detail.','仅保留前40次的详情。')}</small>`:''}</td></tr>`;
    document.addEventListener('isa-lang',()=>{if(st)veBar()});
    return{CC,dang,cam,camMay,mayDuoc,batDau,nop,dung,thongBao,tomTat,form,gan,doc,nhan,oRoi,ctRoi,FS_TEN,ccCua,tg,bao}})();
  window.ISA_KHOA=KHOA;

  /* ===== Học sinh ===== */
  function hs(ma){let ten='';try{ten=localStorage.getItem('mtct-hs-ten')||''}catch(e){}
    mo(`<header class="bhd"><div class="beye">${tt('Lớp học · học sinh','Class · student','班级 · 学生')}</div><h3>${tt('Vào bài thầy cô giao','Join an assignment','进入老师布置的作业')}</h3></header>
      <div class="lopf"><div class="lopr"><label>${tt('Mã bài (6 ký tự)','Code (6 characters)','作业代码（6位）')}<input id="hsma" maxlength="7" autocomplete="off" value="${E(ma||'')}" style="text-transform:uppercase;letter-spacing:.15em;font-weight:700"></label><label>${tt('Họ tên','Your name','姓名')}<input id="hsten" maxlength="60" autocomplete="name" value="${E(ten)}" placeholder="${tt('Ví dụ: Nguyễn Văn An 01','e.g. An Nguyen 01','例：阮文安 01')}"></label></div>
      <p class="lopnote">${tt('Ghi họ tên và số thứ tự trong lớp. Không ghi số điện thoại, ngày sinh, địa chỉ.','Write your name and class number only. No phone number, birthday or address.','只填姓名和学号，不填电话、生日、地址。')}</p>
      <div id="hsinfo"></div>
      <div class="exbra"><span class="sai" id="hserr"></span><button class="bbtn" data-x>${tt('Đóng','Close','关闭')}</button><button class="bbtn go" id="hsgo">${tt('Xem bài','Open','查看作业')}</button></div></div>`);
    w.querySelector('[data-x]').onclick=dong;let bai=null;
    const go=w.querySelector('#hsgo'),er=w.querySelector('#hserr');
    w.querySelector('#hsma').oninput=()=>{bai=null;w.querySelector('#hsinfo').innerHTML='';go.textContent=tt('Xem bài','Open','查看作业')};
    go.onclick=async()=>{er.textContent='';const t=w.querySelector('#hsten').value.trim().replace(/\s+/g,' ');
      if(!bai){go.disabled=true;try{bai=await goi({lam:'xem',ma:w.querySelector('#hsma').value});
          const thieu=bai.bai.filter(k=>!LT.G[k]).length,qua=bai.han&&Date.now()>bai.han;
          w.querySelector('#hsinfo').innerHTML=`<div class="lopinfo"><b>${E(bai.ten)}</b><span>${bai.lop?tt('Lớp','Class','班级')+' '+E(bai.lop)+' · ':''}${bai.so_cau} ${tt('câu','questions','题')}${bai.gv_ten?' · '+tt('GV','Teacher','老师')+' '+E(bai.gv_ten):''}${bai.lan?' · '+tt(`làm tối đa ${bai.lan} lần`,`max ${bai.lan} attempt(s)`,`最多 ${bai.lan} 次`):''} · ${bai.phut} ${tt('phút','min','分钟')}${bai.han?' · '+tt('hạn','due','截止')+' '+ngay(bai.han):''}</span><span>${bai.bai.map(k=>E(tenDang(k))).join('; ')}</span>${KHOA.ccCua(bai)?`<span id="hskt">${KHOA.nhan(bai)} ${tt('Bài bật chế độ thi: ứng dụng xin toàn màn hình, khóa công cụ không cho phép và đếm số lần em rời bài. Chi tiết ở bước tiếp theo.','Exam mode: the app asks for full screen, locks tools that are not allowed and counts how often you leave. Details on the next step.','考试模式：应用会请求全屏、锁定未允许的工具并统计离开次数。详情见下一步。')}</span>`:''}${qua?`<span class="sai">${tt('Đã quá hạn nộp.','Past the due date.','已过截止日期。')}</span>`:''}${thieu?`<span class="sai">${tt('Có dạng bài trang này chưa có, hãy tải lại trang.','Some types are missing here; reload the page.','部分题型缺失，请刷新页面。')}</span>`:''}</div>`;
          go.textContent=tt('Tiếp tục','Continue','继续')}catch(x){er.textContent=x.message;bai=null}go.disabled=false;return}
      if(t.length<2){er.textContent=tt('Nhập họ tên.','Enter your name.','请输入姓名。');return}
      try{localStorage.setItem('mtct-hs-ten',t)}catch(e){}
      dong();LT.brief(()=>LT.examGV(bai,t),bai)}}

  function init(){const a=$('#lopgv'),b=$('#lophs');if(a)a.onclick=()=>gv();if(b)b.onclick=()=>hs();
    try{const m=new URLSearchParams(location.search).get('lop');if(m)setTimeout(()=>hs(m.toUpperCase()),400)}catch(e){}}
  return{init,gv,hs,KHOA}})();
LOP.init();
