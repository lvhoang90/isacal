/* ===== CHIASE: hộp chia sẻ dùng chung, liên kết và mã QR (14/12/2026) =====
   Nạp lười qua MOD 'cs'. Dùng cho đồ thị 2D/3D, cân bằng PTHH, lời giải AI.
   Mã QR vẽ ngay trên máy bằng vendor/qrcode-generator-1.4.4.js (MIT, Kazuhiko Arase); không gửi liên kết đi đâu.
   Liên kết dài quá sức chứa của mã QR thì báo rõ, vẫn chép được liên kết. */
const CHIASE=(()=>{
  const LG=()=>(window.ISA_LANG&&ISA_LANG.get())||'vi';
  const tt=(v,e,z)=>{const L=LG();return L==='en'&&e!=null?e:L==='zh'&&z!=null?z:v};
  const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let nap=null;
  const napQR=()=>nap||(nap=new Promise((ok,loi)=>{if(typeof qrcode==='function')return ok();const s=document.createElement('script');s.src='vendor/qrcode-generator-1.4.4.js';
    s.onload=()=>ok();s.onerror=()=>{nap=null;s.remove();loi(new Error(tt('Không nạp được thư viện mã QR.','Could not load the QR library.','无法加载二维码库。')))};document.head.appendChild(s)}));
  /* ma trận QR: mức sửa lỗi M, dài quá thì hạ xuống L; quá sức chứa (khoảng 2.900 kí tự) thì trả null */
  function maTran(u){for(const muc of ['M','L']){try{const q=qrcode(0,muc);q.addData(u,'Byte');q.make();const n=q.getModuleCount();const m=[];for(let r=0;r<n;r++){m.push([]);for(let c=0;c<n;c++)m[r].push(q.isDark(r,c))}return{n,m,muc}}catch(e){}}return null}
  /* vẽ mã QR có lề trắng 4 ô (theo chuẩn), kèm dòng chữ dưới nếu cần (ảnh tải về để in) */
  function ve(cv,Q,o={}){const le=4,ca=o.cao||0,o1=Math.max(2,Math.floor((o.px||264)/(Q.n+2*le)));const S=o1*(Q.n+2*le);cv.width=S;cv.height=S+ca;const g=cv.getContext('2d');
    g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#000';for(let r=0;r<Q.n;r++)for(let c=0;c<Q.n;c++)if(Q.m[r][c])g.fillRect((c+le)*o1,(r+le)*o1,o1,o1);
    if(ca){g.fillStyle='#0f2b5b';g.textAlign='center';g.font=`600 ${Math.round(ca*.36)}px system-ui,Segoe UI,Arial,sans-serif`;g.fillText(o.chu1||'',S/2,S+ca*.42,S-16);
      g.fillStyle='#475569';g.font=`${Math.round(ca*.28)}px system-ui,Segoe UI,Arial,sans-serif`;g.fillText(o.chu2||'',S/2,S+ca*.82,S-16)}return cv}

  let w=null;const dong=()=>{if(w){w.remove();w=null;document.removeEventListener('keydown',esc)}};const esc=e=>{if(e.key==='Escape')dong()};
  async function mo(o){o=o||{};const u=String(o.url||'');if(!u)return;dong();
    w=document.createElement('div');w.className='exbr';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','csht');
    w.innerHTML=`<div class="exbrb csw"><header class="bhd"><div class="beye">${tt('Chia sẻ','Share','分享')}</div><h3 id="csht">${E(o.tieu_de||tt('Chia sẻ','Share','分享'))}</h3>${o.mo_ta?`<p>${E(o.mo_ta)}</p>`:''}</header>
      <div class="csg"><div class="csqr"><canvas aria-label="${tt('Mã QR của liên kết','QR code of the link','链接二维码')}" role="img"></canvas><p class="csnote" hidden></p></div>
      <div class="csr"><label class="csl" for="csu">${tt('Liên kết','Link','链接')}</label><input id="csu" class="exbrm" readonly value="${E(u)}">
        <div class="csbt"><button class="bbtn go" data-c="chep">${tt('Chép liên kết','Copy link','复制链接')}</button>${navigator.share?`<button class="bbtn" data-c="share">${tt('Gửi qua ứng dụng khác','Share via app','通过应用分享')}</button>`:''}<button class="bbtn" data-c="png" disabled>${tt('Tải ảnh mã QR','Download QR image','下载二维码图片')}</button></div>
        <p class="dung" data-tb aria-live="polite"></p>
        <p class="csgc">${tt('Người nhận quét mã bằng camera điện thoại hoặc mở liên kết là thấy đúng nội dung này. Nội dung nằm ngay trong liên kết, không lưu trên máy chủ.','Scanning the code or opening the link shows exactly this content. The content lives in the link itself and is not stored on a server.','扫码或打开链接即可看到相同内容。内容就在链接里，不保存在服务器上。')}</p></div></div>
      <div class="exbra"><button class="bbtn" data-x>${tt('Đóng','Close','关闭')}</button></div></div>`;
    document.body.appendChild(w);w.onclick=e=>{if(e.target===w)dong()};document.addEventListener('keydown',esc);
    const tb=w.querySelector('[data-tb]'),ip=w.querySelector('#csu');ip.onfocus=()=>ip.select();w.querySelector('[data-x]').onclick=dong;
    w.querySelector('[data-c="chep"]').onclick=()=>{const xong=()=>{tb.textContent=tt('Đã chép liên kết.','Link copied.','链接已复制。')},du=()=>{ip.focus();ip.select();let r=false;try{r=document.execCommand('copy')}catch(e){}tb.textContent=r?tt('Đã chép liên kết.','Link copied.','链接已复制。'):tt('Chọn sẵn liên kết, bấm Ctrl+C để chép.','Link selected: press Ctrl+C.','已选中链接，按 Ctrl+C 复制。')};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(xong,du);else du()};
    const sh=w.querySelector('[data-c="share"]');if(sh)sh.onclick=()=>navigator.share({title:o.tieu_de||'ISA Calculator',text:o.mo_ta||'',url:u}).catch(()=>{});
    const cv=w.querySelector('.csqr canvas'),note=w.querySelector('.csnote'),pb=w.querySelector('[data-c="png"]');
    try{await napQR()}catch(e){note.hidden=false;note.textContent=e.message;cv.hidden=true;return}
    if(!w)return;const Q=maTran(u);
    if(!Q){cv.hidden=true;note.hidden=false;note.textContent=tt(`Liên kết dài ${u.length} kí tự, quá sức chứa của mã QR. Hãy dùng nút Chép liên kết.`,`The link has ${u.length} characters, too long for a QR code. Use Copy link.`,`链接有 ${u.length} 个字符，超出二维码容量，请复制链接。`);return}
    ve(cv,Q,{px:Math.min(264,innerWidth-80)});cv.dataset.n=Q.n;cv.dataset.muc=Q.muc;
    if(Q.n>=73){note.hidden=false;note.textContent=tt('Mã khá dày vì liên kết dài; in to hoặc phóng to trên màn chiếu cho dễ quét.','Dense code (long link): print or project it large.','链接较长，码较密，请放大打印或投影。')}
    pb.disabled=false;pb.onclick=()=>{const c=ve(document.createElement('canvas'),Q,{px:720,cao:110,chu1:o.tieu_de||'ISA Calculator',chu2:'cal.isavietnam.app'});
      const a=document.createElement('a');a.download=(o.ten_tep||'ma-qr-isa-calculator')+'.png';a.href=c.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove()}}

  /* nén nội dung dài vào liên kết: deflate-raw + base64url (trình duyệt cũ không có CompressionStream thì để nguyên, tiền tố 'u') */
  const b64=b=>{let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  const unb64=s=>{const t=atob(s.replace(/-/g,'+').replace(/_/g,'/'));const b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);return b};
  async function nen(chuoi){const b=new TextEncoder().encode(chuoi);if(typeof CompressionStream==='undefined')return'u'+b64(b);
    const r=new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw')));return'z'+b64(new Uint8Array(await r.arrayBuffer()))}
  async function giaiNen(s){s=String(s||'');const b=unb64(s.slice(1));if(s[0]==='u')return new TextDecoder().decode(b);if(s[0]!=='z'||typeof DecompressionStream==='undefined')throw new Error('nén');
    const r=new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')));return new TextDecoder().decode(await r.arrayBuffer())}
  return{mo,dong,nen,giaiNen,maTran}})();
