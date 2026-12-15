/* ===== CBH: cân bằng phương trình hóa học (14/12/2026) =====
   Nạp lười qua MOD 'cb'. Cách làm: đặt hệ số chưa biết cho mỗi chất, lập phương trình bảo toàn từng nguyên tố
   (và bảo toàn điện tích nếu có ion), giải hệ thuần nhất bằng phân số chính xác (BigInt), lấy nghiệm nguyên dương nhỏ nhất.
   Không đoán: hệ vô nghiệm, nhiều nghiệm độc lập hoặc nghiệm có hệ số âm, bằng 0 đều báo rõ, không đưa hệ số.
   Điện tích viết sau dấu ^: Fe^3+, SO4^2-, H^+. Gõ không có ^ cũng được: Cu2+, Fe3+, SO42-, NH4+ (điện tích 1+), MnO4- (điện tích 1−). */
const CBH=(()=>{
  const $=q=>document.querySelector(q);
  const LG=()=>(window.ISA_LANG&&ISA_LANG.get())||'vi';
  const tt=(v,e,z)=>{const L=LG();return L==='en'&&e!=null?e:L==='zh'&&z!=null?z:v};
  const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const NT=new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' '));
  const SUBD='₀₁₂₃₄₅₆₇₈₉',SUPD='⁰¹²³⁴⁵⁶⁷⁸⁹';
  class Loi extends Error{}

  /* ---- đọc phương trình ---- */
  function chuan(s){s=String(s||'');
    s=s.replace(/[₀-₉]/g,c=>SUBD.indexOf(c)).replace(/([⁰-⁹¹²³]*)([⁺⁻])/g,(m,d,g)=>'^'+[...d].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')+(g==='⁺'?'+':'-'));
    s=s.replace(/[−–]/g,'-').replace(/\s*(<=>|<->|⇌|⇄|⟷|->|=>|→|⟶|⇒|=)\s*/g,' = ').replace(/[↑↓]/g,'').replace(/\((?:s|l|g|aq|r|k|dd|đ)\)/g,'') /* không dùng cờ i: (S), (K) là lưu huỳnh, kali (15/12/2026) */;
    return s.trim()}
  function tachVe(s){const v=s.split(' = ');if(v.length!==2)throw new Loi(tt('Cần đúng một dấu "=" (hoặc →) ngăn hai vế.','Use exactly one "=" (or →) between the two sides.','两边之间需要且仅需要一个 "="（或 →）。'));
    return v.map(x=>tachChat(x))}
  /* tách các chất trong một vế: dấu + là dấu ngăn, trừ khi nó là điện tích (sau ^, trong {…}, hoặc dính liền chữ và theo sau là khoảng trắng rồi +, =, hết chuỗi) */
  function tachChat(v){const out=[];let cur='',sau=false,ngoac=0;
    for(let i=0;i<v.length;i++){const ch=v[i];
      if(ch==='{'){ngoac++;cur+=ch;continue}if(ch==='}'){ngoac--;cur+=ch;continue}
      if(ch==='^'){sau=true;cur+=ch;continue}
      if(ch==='+'){const r=v.slice(i+1);const laDT=ngoac>0||sau||(cur.trim()&&!/\s$/.test(cur)&&(/^\s*(\+|$)/.test(r)||/^\s*$/.test(r)));
        if(laDT){cur+=ch;sau=false;continue}out.push(cur.trim());cur='';sau=false;continue}
      if(ch===' '&&sau&&/[+\-]$/.test(cur))sau=false;
      cur+=ch}
    out.push(cur.trim());if(out.some(x=>!x))throw new Loi(tt('Có chỗ thừa dấu +.','There is an extra "+".','有多余的 "+"。'));return out}
  /* một chất -> {ten, nt:{X:n}, q, hs (hệ số người dùng gõ sẵn)} */
  function docChat(raw){let s=raw.replace(/\s+/g,'');let hs=null;const m0=/^(\d+)(?=[A-Z(\[e])/.exec(s);if(m0){hs=+m0[1];s=s.slice(m0[1].length)}
    let q=0,than=null;const mq=/\^\{?(\d*)([+-])\}?$/.exec(s);
    if(mq){q=(mq[1]?+mq[1]:1)*(mq[2]==='+'?1:-1);s=s.slice(0,s.length-mq[0].length)}
    else if(/[+-]$/.test(s)&&s.length>1){/* ion gõ không có ^ (15/12/2026): Cu2+, Fe3+ (một nguyên tố + một chữ số: chữ số là điện tích); SO42-, Cr2O72-, Hg22+ (từ hai chữ số: chữ số cuối là điện tích);
        [Cu(NH3)4]2+ (sau ngoặc vuông: điện tích); NH4+, MnO4-, NO3- (nhóm nhiều nguyên tố + một chữ số: chỉ số, điện tích 1) */
      const dau=s.slice(-1)==='+'?1:-1;let b=s.slice(0,-1);const md=/(\d+)$/.exec(b);let k=1;
      if(md&&!/^\d+$/.test(b)){const ds=md[1],pre=b.slice(0,-ds.length);
        if(/^[A-Z][a-z]?$/.test(pre)&&ds.length===1){k=+ds;b=pre}else if(/\]$/.test(pre)){k=+ds;b=pre}else if(ds.length>=2){k=+ds.slice(-1);b=pre+ds.slice(0,-1)}}
      if(k===0)k=1;q=k*dau;s=b;than=b}
    if(/^e$/.test(s))return{ten:raw,nt:{},q:q||-1,hs,e:1};
    if(/[\^{}]/.test(s))throw new Loi(tt(`Không đọc được điện tích của “${raw}”. Viết như Fe^3+, SO4^2-.`,`Cannot read the charge of “${raw}”. Write e.g. Fe^3+, SO4^2-.`,`无法读取“${raw}”的电荷，请写成 Fe^3+、SO4^2-。`));
    const phan=s.split(/[·•.*]/);const nt={};
    phan.forEach((p,k)=>{let he=1;if(k>0){const m=/^(\d+)/.exec(p);if(m){he=+m[1];p=p.slice(m[1].length)}}cong(nt,nhom(p,raw),he)});
    if(!Object.keys(nt).length)throw new Loi(tt(`“${raw}” không có nguyên tố nào.`,`“${raw}” has no element.`,`“${raw}”中没有元素。`));
    return{ten:raw,nt,q,hs,than}}
  function cong(a,b,k){for(const x in b)a[x]=(a[x]||0)+b[x]*k}
  function nhom(s,raw){let i=0;
    const doc=()=>{const nt={};while(i<s.length){const ch=s[i];
        if(ch==='('||ch==='['){i++;const t=doc();const d=s[i];if((d===')'||d===']')&&d!==(ch==='('?')':']'))throw new Loi(tt(`Ngoặc mở “${ch}” lại đóng bằng “${d}” trong “${raw}”: hai dấu ngoặc phải cùng loại.`,`Bracket “${ch}” is closed by “${d}” in “${raw}”: brackets must match.`,`“${raw}”中“${ch}”被“${d}”闭合：括号必须配对。`));if(d!==(ch==='('?')':']'))throw new Loi(tt(`Thiếu dấu đóng ngoặc trong “${raw}”.`,`Missing closing bracket in “${raw}”.`,`“${raw}”缺少右括号。`));i++;cong(nt,t,so());continue}
        if(ch===')'||ch===']')return nt;
        const m=/^[A-Z][a-z]?/.exec(s.slice(i));if(!m)throw new Loi(tt(`Không đọc được “${s.slice(i)}” trong “${raw}”. Kí hiệu nguyên tố viết hoa chữ đầu: Fe, Cl, O.`,`Cannot read “${s.slice(i)}” in “${raw}”. Element symbols start with a capital: Fe, Cl, O.`,`无法读取“${raw}”中的“${s.slice(i)}”。元素符号首字母大写：Fe、Cl、O。`));
        let x=m[0];if(!NT.has(x)&&x.length===2&&NT.has(x[0]))x=x[0];if(!NT.has(x))throw new Loi(tt(`Không có nguyên tố “${x}” (trong “${raw}”).`,`No element “${x}” (in “${raw}”).`,`不存在元素“${x}”（在“${raw}”中）。`));
        i+=x.length;nt[x]=(nt[x]||0)+so()}return nt};
    const so=()=>{const m=/^\d+/.exec(s.slice(i));if(!m)return 1;i+=m[0].length;return +m[0]};
    const r=doc();if(i<s.length)throw new Loi(tt(`Thừa dấu đóng ngoặc trong “${raw}”.`,`Extra closing bracket in “${raw}”.`,`“${raw}”中有多余的右括号。`));return r}

  /* ---- phân số BigInt ---- */
  const ab=x=>x<0n?-x:x,gcd=(a,b)=>{a=ab(a);b=ab(b);while(b){[a,b]=[b,a%b]}return a},lcm=(a,b)=>a/gcd(a,b)*b;
  const F=(n,d=1n)=>{if(d<0n){n=-n;d=-d}const g=gcd(n,d)||1n;return[n/g,d/g]};
  const sub=(a,b)=>F(a[0]*b[1]-b[0]*a[1],a[1]*b[1]),mul=(a,b)=>F(a[0]*b[0],a[1]*b[1]),div=(a,b)=>F(a[0]*b[1],a[1]*b[0]);
  /* nghiệm cơ sở của M·x = 0 */
  function nhanKhong(M,n){const A=M.map(r=>r.map(v=>F(BigInt(v))));const piv=[];let h=0;
    for(let c=0;c<n&&h<A.length;c++){let p=-1;for(let r=h;r<A.length;r++)if(A[r][c][0]!==0n){p=r;break}if(p<0)continue;[A[h],A[p]]=[A[p],A[h]];
      const v=A[h][c];A[h]=A[h].map(x=>div(x,v));for(let r=0;r<A.length;r++)if(r!==h&&A[r][c][0]!==0n){const k=A[r][c];A[r]=A[r].map((x,j)=>sub(x,mul(k,A[h][j])))}piv.push(c);h++}
    const tu=[...Array(n).keys()].filter(c=>!piv.includes(c));
    return tu.map(f=>{const x=Array(n).fill(F(0n));x[f]=F(1n);piv.forEach((c,r)=>{x[c]=F(-A[r][f][0],A[r][f][1])});return x})}

  /* ---- cân bằng ---- */
  function canBang(chuoi){const s=chuan(chuoi);if(!s)throw new Loi(tt('Nhập phương trình, ví dụ: Fe + O2 = Fe3O4','Enter an equation, e.g. Fe + O2 = Fe3O4','请输入方程式，例如：Fe + O2 = Fe3O4'));
    const [T,P]=tachVe(s);const C=[...T.map(x=>({...docChat(x),ve:0})),...P.map(x=>({...docChat(x),ve:1}))];
    const nt=[];C.forEach(c=>Object.keys(c.nt).forEach(x=>{if(!nt.includes(x))nt.push(x)}));
    const coQ=C.some(c=>c.q);const hang=[...nt,...(coQ?['q']:[])];
    const M=hang.map(x=>C.map(c=>(x==='q'?c.q:(c.nt[x]||0))*(c.ve?-1:1)));
    for(const x of nt){const t=C.some(c=>!c.ve&&c.nt[x]),p=C.some(c=>c.ve&&c.nt[x]);if(t!==p)throw new Loi(tt(`Nguyên tố ${x} chỉ có ở ${t?'vế trái':'vế phải'}: kiểm tra lại các chất.`,`Element ${x} appears only on the ${t?'left':'right'} side: check the formulas.`,`元素 ${x} 只出现在${t?'左':'右'}边，请检查化学式。`))}
    const B=nhanKhong(M,C.length);
    if(!B.length)throw new Loi(tt('Phương trình này không cân bằng được: kiểm tra lại công thức các chất hoặc chất còn thiếu.','This equation cannot be balanced: check the formulas or missing species.','该方程式无法配平：请检查化学式或缺少的物质。'));
    if(B.length>1){const e=new Loi(tt(`Phương trình có ${B.length} cách cân bằng độc lập (thường do gộp nhiều phản ứng, ví dụ sản phẩm khử có hai khí). Hệ số không xác định duy nhất; cần thêm dữ kiện như tỉ lệ mol hai sản phẩm.`,`There are ${B.length} independent ways to balance it (usually several reactions combined). Coefficients are not unique; you need extra data such as a mole ratio.`,`该方程式有 ${B.length} 种独立的配平方式（通常是多个反应合并），系数不唯一，需要补充条件（如两种产物的物质的量之比）。`));e.nhieu=B.length;throw e}
    let x=B[0];const L=x.reduce((a,v)=>lcm(a,v[1]),1n);let k=x.map(v=>v[0]*(L/v[1]));const G=k.reduce((a,v)=>gcd(a,v),0n);k=k.map(v=>v/G);
    if(k.every(v=>v<=0n))k=k.map(v=>-v);
    const am=C.filter((c,i)=>k[i]<=0n);
    if(am.length)throw new Loi(am.some((c,i)=>k[C.indexOf(c)]===0n)?tt(`Chất ${am.map(c=>c.ten).join(', ')} không tham gia phản ứng (hệ số 0): bỏ chất này hoặc kiểm tra lại.`,`${am.map(c=>c.ten).join(', ')} does not take part (coefficient 0).`,`${am.map(c=>c.ten).join('、')} 不参与反应（系数为 0）。`)
      :tt(`Không có hệ số dương cho mọi chất: có lẽ ${am.map(c=>c.ten).join(', ')} phải nằm ở vế kia.`,`No all-positive solution: ${am.map(c=>c.ten).join(', ')} may belong on the other side.`,`没有全为正的系数：${am.map(c=>c.ten).join('、')} 可能应在另一边。`));
    const hs=k.map(Number);
    const kiem=hang.map(x=>{const v=[0,1].map(ve=>C.reduce((s,c,i)=>s+(c.ve===ve?hs[i]*(x==='q'?c.q:(c.nt[x]||0)):0),0));return{x,trai:v[0],phai:v[1],ok:v[0]===v[1]}});
    return{chat:C,hs,kiem,nt,coQ}}

  /* ---- hiển thị ---- */
  function congThuc(c){if(c.e)return'e<sup>−</sup>';let s=E(c.than!=null?c.than:c.ten.replace(/^\d+(?=[A-Z(\[e])/,'').replace(/\^\{?\d*[+-]\}?$/,'').replace(/(?<=[A-Za-z)\]\d])[+-]$/,''));
    s=s.replace(/([·•.*])(\d+)/g,'·$2').replace(/(?<=[A-Za-z)\]])(\d+)/g,'<sub>$1</sub>');
    if(c.q)s+=`<sup>${Math.abs(c.q)>1?Math.abs(c.q):''}${c.q>0?'+':'−'}</sup>`;return s}
  function chu(c){if(c.e)return'e⁻';let s=(c.than!=null?c.than:c.ten.replace(/^\d+(?=[A-Z(\[e])/,'').replace(/\^\{?\d*[+-]\}?$/,'').replace(/(?<=[A-Za-z)\]\d])[+-]$/,'')).replace(/\s+/g,'');
    s=s.replace(/([·•.*])(\d+)/g,'·$2').replace(/(?<=[A-Za-z)\]])(\d+)/g,m=>[...m].map(d=>SUBD[d]).join(''));
    if(c.q)s+=(Math.abs(c.q)>1?[...String(Math.abs(c.q))].map(d=>SUPD[d]).join(''):'')+(c.q>0?'⁺':'⁻');return s}
  const pt=(r,f,sep)=>[0,1].map(ve=>r.chat.map((c,i)=>c.ve===ve?(r.hs[i]>1?r.hs[i]+(sep||''):'')+f(c):null).filter(x=>x!=null).join(' + ')).join(' → ');
  const chuPT=r=>pt(r,chu);
  const CHU='abcdefghijklmnopqrstuvwxyz';
  function heHTML(r){return r.kiem.map(k=>{const v=[0,1].map(ve=>r.chat.map((c,i)=>{if(c.ve!==ve)return null;const n=k.x==='q'?c.q:(c.nt[k.x]||0);if(!n)return null;return(n===1?'':n===-1?'−':n)+CHU[i]}).filter(Boolean).join(' + ').replace(/\+ −/g,'− ')||'0');
      return`<li><b>${k.x==='q'?tt('Điện tích','Charge','电荷'):k.x}</b>: ${v[0]} = ${v[1]}</li>`}).join('')}

  const VD=['Fe + O2 = Fe3O4','C3H8 + O2 = CO2 + H2O','Al + HNO3 = Al(NO3)3 + NO + H2O','KMnO4 + HCl = KCl + MnCl2 + Cl2 + H2O','Cu + HNO3 = Cu(NO3)2 + NO2 + H2O','FeS2 + O2 = Fe2O3 + SO2','MnO4^- + Fe^2+ + H^+ = Mn^2+ + Fe^3+ + H2O','CuSO4·5H2O = CuSO4 + H2O'];
  let w=null;const dong=()=>{if(w){w.remove();w=null;document.removeEventListener('keydown',esc)}};const esc=e=>{if(e.key==='Escape')dong()};
  function mo(dau){dong();w=document.createElement('div');w.className='exbr';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','cbht');
    w.innerHTML=`<div class="exbrb cbw"><header class="bhd"><div class="beye">${tt('Công cụ Hóa học','Chemistry tool','化学工具')}</div><h3 id="cbht">${tt('Cân bằng phương trình hóa học','Balance a chemical equation','配平化学方程式')}</h3>
      <p>${tt('Gõ phương trình, các chất cách nhau dấu +, hai vế cách nhau dấu = hoặc →. Ion: Fe^3+, SO4^2-. Ngậm nước: CuSO4·5H2O.','Type the equation: species separated by +, sides by = or →. Ions: Fe^3+, SO4^2-. Hydrates: CuSO4·5H2O.','输入方程式：物质之间用 +，两边用 = 或 →。离子：Fe^3+、SO4^2-。结晶水：CuSO4·5H2O。')}</p></header>
      <div class="cbin"><input id="cbpt" class="exbrm" autocomplete="off" spellcheck="false" aria-label="${tt('Phương trình','Equation','方程式')}" placeholder="Al + HNO3 = Al(NO3)3 + NO + H2O"><button class="bbtn go" id="cbgo">${tt('Cân bằng','Balance','配平')}</button></div>
      <div class="cbvd"><span>${tt('Ví dụ:','Examples:','示例：')}</span>${VD.map(v=>`<button class="cbch" type="button">${E(v)}</button>`).join('')}</div>
      <div id="cbkq" aria-live="polite"></div>
      <div class="exbra"><button class="bbtn" data-x>${tt('Đóng','Close','关闭')}</button></div></div>`;
    document.body.appendChild(w);w.onclick=e=>{if(e.target===w)dong()};document.addEventListener('keydown',esc);
    const ip=w.querySelector('#cbpt');w.querySelector('[data-x]').onclick=dong;w.querySelector('#cbgo').onclick=()=>chay(ip.value);ip.onkeydown=e=>{if(e.key==='Enter')chay(ip.value)};
    w.querySelectorAll('.cbch').forEach(b=>b.onclick=()=>{ip.value=b.textContent;chay(ip.value)});
    if(dau){ip.value=dau;chay(dau)}else setTimeout(()=>ip.focus(),30)}
  function chay(s){const k=w&&w.querySelector('#cbkq');if(!k)return;let r;
    try{r=canBang(s)}catch(e){if(!(e instanceof Loi))throw e;k.innerHTML=`<p class="cbloi">${E(e.message)}</p>`;return}
    const lk=location.origin+location.pathname+'?pthh='+encodeURIComponent(s.trim());
    k.innerHTML=`<p class="cbpt">${pt(r,congThuc,' ')}</p>
      <div class="cbbt"><button class="bbtn" data-cp>${tt('Chép phương trình','Copy equation','复制方程式')}</button><button class="bbtn" data-lk>${tt('Chia sẻ, QR','Share, QR','分享、二维码')}</button><span class="dung" data-tb></span></div>
      <h4>${tt('Kiểm tra số nguyên tử','Atom count check','原子数核对')}</h4>
      <table class="cbkt"><thead><tr><th>${tt('Nguyên tố','Element','元素')}</th><th>${tt('Vế trái','Left','左边')}</th><th>${tt('Vế phải','Right','右边')}</th><th></th></tr></thead><tbody>${r.kiem.map(x=>`<tr><td>${x.x==='q'?tt('Điện tích','Charge','电荷'):x.x}</td><td>${x.trai}</td><td>${x.phai}</td><td>${x.ok?'✓':'✗'}</td></tr>`).join('')}</tbody></table>
      <details class="cbcach"><summary>${tt('Cách tính (phương pháp đại số)','How it is computed (algebraic method)','计算方法（代数法）')}</summary>
      <p>${tt('Đặt hệ số','Let the coefficients be','设系数为')} ${r.chat.map((c,i)=>`<b>${CHU[i]}</b> ${tt('cho','for','对应')} ${congThuc(c)}`).join(', ')}. ${tt('Bảo toàn từng nguyên tố','Conserve each element','各元素守恒')}${r.coQ?tt(' và điện tích',' and charge','及电荷'):''}:</p>
      <ul>${heHTML(r)}</ul><p>${tt('Giải hệ bằng phân số chính xác, lấy nghiệm nguyên dương nhỏ nhất:','Solve exactly with fractions and take the smallest positive integers:','用精确分数求解，取最小正整数解：')} ${r.hs.map((v,i)=>`${CHU[i]} = ${v}`).join(', ')}.</p></details>`;
    const tb=k.querySelector('[data-tb]');const chep=t=>{(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{tb.textContent=tt('Đã chép','Copied','已复制')},()=>{tb.textContent=t})};
    k.querySelector('[data-cp]').onclick=()=>chep(chuPT(r));k.querySelector('[data-lk]').onclick=()=>{if(typeof MOD!=='undefined')MOD.run('cs',()=>CHIASE.mo({url:lk,tieu_de:tt('Chia sẻ phương trình đã cân bằng','Share balanced equation','分享已配平的方程式'),mo_ta:chuPT(r),ten_tep:'pthh-qr'})).catch(()=>chep(lk));else chep(lk)}}

  function init(){const b=$('#cbtog');if(b)b.onclick=()=>mo()}
  return{init,mo,canBang,chuPT,Loi}})();
CBH.init();
