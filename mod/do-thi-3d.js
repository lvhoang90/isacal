/* Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later */
/* ISA Calculator, Đồ thị màn hình lớn 2D và 3D có thanh trượt tham số (DT3). Thêm ngày 10/12/2026; nạp lười qua MOD.load('dt'), sau mod/fx-9860giii.js.
   Dùng chung phạm vi toàn cục với tệp chính (MOD, ISA_LANG, ...).

   PHẦN 2D là "màn hình lớn" của chính GRAPH, DYNA, CONICS trên máy fx-9860GIII, KHÔNG có lõi tính riêng:
   - Danh sách hàm là G9.state.fns (Y1 đến Y20, kiểu Y=, r=, Parm, X=); tham số là bộ nhớ A đến Z của máy (G9.state.vars);
     khung nhìn là V-Window của máy (G9.state.vw, kể cả Tθmin, max, ptch); đơn vị góc là G9.state.angle.
     Sửa ở đây thì máy thấy ngay, và ngược lại (nút "⤢ Lớn" trên máy).
   - Dịch và tính biểu thức: G9.gx.tok, TOM, compile, scope, evalT, fnOf, fnV (math.js riêng của máy).
   - Lấy mẫu đường cong: G9.gx.gxY (Y=) và G9.gx.gxPts (X=, r=, Parm), chính là hai hàm màn hình 127×63 đang gọi.
   - G-Solv (ROOT, MAX, MIN, Y-ICPT, ISCT, ∫dx): G9.gx.roots, extrema, simpson. CONICS: G9.gx.cnCurves, CF và G9.state.cn.
   - V-Window INIT, TRIG, STD: G9.gx.vwinKey. DYNA: Start, End, Pitch của G9.state.dy tương ứng min, max, bước của thanh trượt.
   Viết mới ở tệp này: bộ đổi chữ gõ bàn phím sang token của máy (lex), khung vẽ Canvas phân giải cao, thanh trượt, miền bất phương trình Y>, Y<, Y≥, Y≤
   (máy giả lập chưa có kiểu này, trên máy chỉ thấy đường bờ), điểm chạy (Parm không chứa T), xuất PNG, liên kết, lưu trạng thái.

   PHẦN 3D là mới hoàn toàn (fx-9860GIII không có 3D): mặt Z = f(X, Y), đường cong (x(T); y(T); z(T)), mặt tham số (U, V), điểm.
   Vẫn dùng chung bộ dịch biểu thức và bộ nhớ A đến Z của máy. Vẽ bằng Canvas 2D, khử mặt khuất theo thuật toán họa sĩ (xếp mảnh từ xa đến gần),
   lưới thích ứng: giảm số ô khi đang kéo, tăng lại khi dừng. Không dùng thư viện ngoài. */
const DT3=(()=>{
  const LG=()=>(window.ISA_LANG&&ISA_LANG.get())||'vi';
  const tt=(v,e,z)=>{const L=LG();return L==='en'&&e!=null?e:L==='zh'&&z!=null?z:v};
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const KEY='mtct-dothi3d',COL=['#2f6fdf','#e8741c','#1f9e5a','#8a4fd8','#d23c3c','#1a9aa8','#b8860b','#d6459a'];
  const g=()=>G9.gx,st=()=>G9.state;
  const clamp=(v,a,b)=>v<a?a:v>b?b:v;
  /* ---------- trạng thái riêng của màn hình lớn (phần 2D nằm trong G9.state) ---------- */
  const D3_0=()=>({rows:[{ty:'Z',s:['Asin(X)cos(Y)'],on:true}],x0:-5,x1:5,y0:-5,y1:5,z0:-5,z1:5,za:true,t0:0,t1:6.283185307,u0:0,u1:6.283185307,v0:0,v1:3.141592654,yaw:-0.6,pit:0.45,zm:1,mesh:true,cm:'tu',box:true});
  const U={tab:'2',sq:true,sl:{},slc:{},cn:false,grid:true,d3:D3_0()};
  let box=null,cv=null,cx=null,W=0,H=0,dpr=1,first=true,RAW={},SHOW=new Set(),ERR={},ERR3={},sel=null,gs=null,dirty=false,raf=0,slKey='',lastT=0,fast=false,fastTm=0,saveTm=0;
  const PLAY=new Map(),STAT={n:0,ms:0,t0:0,fps:0,last:0};
  const msg=(s,ms)=>{const m=box&&box.querySelector('.d3msg');if(!m)return;m.textContent=s||'';clearTimeout(msg.t);if(s&&ms!==0)msg.t=setTimeout(()=>{m.textContent=''},ms||3500)};

  /* ---------- đổi chữ gõ bàn phím sang token của máy (G9.gx.tok). xk: token ứng với chữ x (X; θ cho r=; T cho Parm; Y cho X=) ---------- */
  function tkInit(){const T=g().TK;if(T.fabs)return;Object.assign(T,{fabs:['Abs(','abs('],fsinh:['sinh(','sinh('],fcosh:['cosh(','cosh('],ftanh:['tanh(','tanh('],ee:['e',' e ']})}
  const NM=[['sin⁻¹(','asin',0],['cos⁻¹(','acos',0],['tan⁻¹(','atan',0],['arcsin','asin',1],['arccos','acos',1],['arctan','atan',1],['asin','asin',1],['acos','acos',1],['atan','atan',1],
    ['sinh','fsinh',1],['cosh','fcosh',1],['tanh','ftanh',1],['sin','sin',1],['cos','cos',1],['tan','tan',1],['sqrt','sqrt',1],['cbrt','cbrt',1],['³√','cbrt',1],['√','sqrt',1],
    ['log','log',1],['ln','ln',1],['abs','fabs',1],['exp','ex',1],['e^(','ex',0],['theta','ch:θ',2],['pi','pi',2]];
  const OPS={'+':'add','-':'sub','−':'sub','–':'sub','*':'mul','×':'mul','·':'mul','/':'div','÷':'div',':':'div','⌟':'frac','^':'pow','(':'lp',')':'rp','²':'sq',';':'comma',',':'comma','π':'pi','θ':'ch:θ','ᴇ':'exp'};
  function lex(src,xk){const G=g(),out=[];const s=String(src).trim();let i=0,bar=0;
    const last=()=>out[out.length-1],opnd=()=>{const p=last();return!!p&&/^d\d$|^dot$|^rp$|^X$|^pi$|^ch:|^sq$|^inv$|^ee$/.test(p.k)};
    const push=k=>{const t=G.tok(k);if(!t)throw Error('Syntax ERROR');if(k==='lp'){const p=last();if(p&&/^X$|^pi$|^ch:|^ee$/.test(p.k))out.push(G.tok('mul'))}out.push(t)};
    while(i<s.length){const c=s[i],low=s.slice(i,i+7).replace(/^Abs/,'abs');/* tên hàm viết thường; chữ hoa là biến, nên Asin(BX) là A·sin(BX) như trên máy */
      if(/\s/.test(c)){i++;continue}
      if(/\d/.test(c)){push('d'+c);i++;continue}
      if(c==='.'||(c===','&&/\d/.test(s[i-1]||'')&&/\d/.test(s[i+1]||''))){push('dot');i++;continue}
      const nm=NM.find(n=>low.startsWith(n[0]));
      if(nm){i+=nm[0].length;if(nm[2]===1&&s[i]==='(')i++;push(nm[1]);continue}
      if(c==='e'){push('ee');i++;continue}
      if(c==='⁻'){if(s[i+1]==='¹'){push('inv');i+=2}else{push('sub');i++}continue}
      if(c==='³'){push('pow');push('d3');i++;continue}
      if(c==='|'){if(bar>0&&opnd()){push('rp');bar--}else{push('fabs');bar++}i++;continue}
      if(/[a-zA-Z]/.test(c)){const u=c.toUpperCase();push(u==='X'?xk:'ch:'+u);i++;continue}
      if(OPS[c]){push(OPS[c]);i++;continue}
      throw Error(tt('Ký tự lạ: ','Unknown character: ','未知字符：')+c)}
    return out}
  const show=ts=>(ts||[]).map(t=>t.d).join('');
  /* kiểm cú pháp bằng chính evalT của máy: chỉ báo Syntax ERROR; lỗi miền xác định (Ma ERROR) là chuyện của từng điểm */
  function synErr(ts){if(!ts||!ts.length)return'';try{g().evalT(ts)}catch(e){if(e&&e.g9==='Syntax')return'Syntax ERROR: '+tt('kiểm lại biểu thức','check the expression','请检查表达式')}return''}
  const letters=(ts,skip)=>{const o=[];(ts||[]).forEach(t=>{const m=/^ch:([A-Z])$/.exec(t.k);if(m&&!skip.includes(m[1])&&!o.includes(m[1]))o.push(m[1])});return o};
  /* hàm nhiều biến cho 3D: cùng bộ dịch, cùng bộ nhớ A đến Z; gán sc.X, sc.Y (hoặc T, U, V) rồi gọi ev() */
  function fnN(ts){if(!ts||!ts.length)return null;const G=g();let code;try{code=G.compile(G.TOM(ts))}catch(e){return null}const sc=G.scope();
    return{sc,ev(){try{const v=G.num(code.evaluate(sc));return isFinite(v)?v:NaN}catch(e){return NaN}}}}

  /* ---------- 2D: hàng hàm số = G9.state.fns ---------- */
  const TYS=[['Y','Y='],['r','r='],['P','Parm'],['X','X='],['Y>','Y>'],['Y<','Y<'],['Y≥','Y≥'],['Y≤','Y≤']];
  const VK={Y:'X',r:'ch:θ',P:'ch:T',X:'ch:Y'},VL={Y:[],r:[],P:['T'],X:['Y']};
  const fty=f=>f.ty||'Y',used=f=>!!(f.t&&f.t.length||f.t2&&f.t2.length);
  const lab2=(f,k,sub)=>{const ty=fty(f),n=k+1;return ty==='P'?(sub?'Yt':'Xt')+n:ty==='r'?'r'+n:ty==='X'?'X'+n:'Y'+n};
  const isPt=f=>fty(f)==='P'&&!letters((f.t||[]).concat(f.t2||[]),[]).includes('T');
  function setRow(k,fld,text){const f=st().fns[k];let ty=fty(f),s=text,ch=false;
    let m=/^\s*(?:y\d*|f\s*\(\s*x\s*\))\s*(>=|<=|≥|≤|=|>|<)/i.exec(s);
    if(m){s=s.slice(m[0].length);const q={'>=':'≥','<=':'≤','=':''}[m[1]]??m[1];if(ty!=='Y'||(f.iq||'')!==q){f.ty='Y';f.iq=q;ty='Y';ch=true}}
    else if((m=/^\s*r\d*\s*=/.exec(s))){s=s.slice(m[0].length);if(ty!=='r'){f.ty=ty='r';delete f.iq;ch=true}}
    else if(ty!=='P'&&(m=/^\s*x\d*\s*=/i.exec(s))){s=s.slice(m[0].length);if(ty!=='X'){f.ty=ty='X';delete f.iq;ch=true}}
    RAW[k+fld]=ch?s:text;const id=k+fld;ERR[id]='';
    try{const ts=lex(s,VK[ty]);f[fld]=ts;if(f.t.length)f.on=true;ERR[id]=synErr(ts)}catch(e){f[fld]=[];ERR[id]=String(e.message)}
    return ch}
  function params2(){const o=[];st().fns.forEach(f=>{if(!f.on||!used(f))return;const sk=VL[fty(f)];letters(f.t,sk).concat(fty(f)==='P'?letters(f.t2,sk):[]).forEach(c=>{if(!o.includes(c))o.push(c)})});return o.sort()}
  const cnL=()=>[...g().CF[st().cn.sel][1]];
  /* ---------- 3D: hàng riêng của màn hình lớn ---------- */
  const T3=[['Z','z ='],['P',()=>tt('Đường cong (T)','Curve (T)','曲线 (T)')],['S',()=>tt('Mặt tham số (U, V)','Surface (U, V)','参数曲面 (U, V)')]];
  const VL3={Z:['Y'],P:['T'],S:['U','V']};
  function comp3(r){r.t=[];r.e='';const n=r.ty==='Z'?1:3;for(let i=0;i<n;i++){const s=r.s[i]||'';if(!s.trim()){r.t[i]=[];continue}
      try{let q=s;if(r.ty==='Z')q=q.replace(/^\s*(z|f\s*\(\s*x\s*[,;]\s*y\s*\))\s*=/i,'');else q=q.replace(/^\s*[xyz]\s*=/i,'');r.t[i]=lex(q,'X');const er=synErr(r.t[i]);if(er)r.e=er}catch(e){r.t[i]=[];r.e=String(e.message)}}
    r.ok=!r.e&&r.t.length===n&&r.t.every(t=>t.length);r.pt=r.ty==='P'&&r.ok&&!letters(r.t.flat(),[]).includes('T')}
  function params3(){const o=[];U.d3.rows.forEach(r=>{if(!r.on||!r.t)return;letters(r.t.flat(),VL3[r.ty]).forEach(c=>{if(!o.includes(c))o.push(c)})});return o.sort()}
  const nSurf=()=>U.d3.rows.filter(r=>r.ty!=='P').length;

  /* ---------- thanh trượt: dạng hiện đại của DYNA (Start, End, Pitch của DYNA là min, max, bước) ---------- */
  const dec=s=>{const m=/\.(\d+)/.exec(String(s));return m?Math.min(6,m[1].length):/e-(\d+)/.test(String(s))?6:0};
  const rnd=(v,stp)=>+(+v).toFixed(Math.max(dec(stp),0));
  function meta(id){const cn=id[0]==='c',L=id.slice(2),M=cn?U.slc:U.sl,o=cn?st().cn.co:st().vars;
    if(!M[L]){if(!cn&&o[L]===0)o[L]=1;M[L]={min:-5,max:5,step:.1}}const m=M[L],v=o[L];
    if(!(m.step>0))m.step=.1;if(!(m.max>m.min))m.max=m.min+1;if(isFinite(v)){if(v<m.min)m.min=Math.floor(v);if(v>m.max)m.max=Math.ceil(v)}return m}
  const getV=id=>(id[0]==='c'?st().cn.co:st().vars)[id.slice(2)];
  function setV(id,v){(id[0]==='c'?st().cn.co:st().vars)[id.slice(2)]=v;pv++;need()}
  function slIds(){const a=(U.tab==='2'?params2():params3()).map(c=>'v:'+c);if(U.tab==='2'&&U.cn)cnL().forEach(c=>a.push('c:'+c));return a}
  function sliders(force){const w=box.querySelector('.d3sls'),ids=slIds(),key=U.tab+ids.join();if(!force&&key===slKey)return;slKey=key;
    for(const id of[...PLAY.keys()])if(!ids.includes(id))PLAY.delete(id);
    w.innerHTML=ids.length?ids.map(id=>{const m=meta(id),L=id.slice(2),nm=id[0]==='c'?'CONICS '+L:L,v=rnd(getV(id),m.step),on=PLAY.has(id);
      return`<div class="d3sl" data-sl="${id}"><div class="d3s1"><b>${L}</b><span>=</span><input class="d3v" type="number" step="${m.step}" value="${v}" aria-label="${tt('Giá trị','Value','数值')} ${nm}">${id[0]==='c'?'<i>CONICS</i>':''}<span class="sp"></span><button class="d3bt d3play${on?' on':''}" type="button" aria-pressed="${on}" title="${tt('Cho tham số tự chạy (như DYNA)','Animate this parameter (like DYNA)','让参数自动变化（同 DYNA）')}" aria-label="${tt('Phát','Play','播放')} ${nm}">${on?'❚❚':'▶'}</button></div>
        <input class="d3r" type="range" min="${m.min}" max="${m.max}" step="${m.step}" value="${v}" aria-label="${tt('Tham số','Parameter','参数')} ${nm}">
        <div class="d3s2"><label>min<input type="number" data-m="min" value="${m.min}" aria-label="min ${nm}"></label><label>max<input type="number" data-m="max" value="${m.max}" aria-label="max ${nm}"></label><label>${tt('bước','step','步长')}<input type="number" data-m="step" value="${m.step}" min="0" aria-label="${tt('bước','step','步长')} ${nm}"></label></div></div>`}).join('')
      :`<p class="d3no">${tt('Chữ cái A đến Z trong biểu thức là tham số, tự có thanh trượt ở đây. Ví dụ: Asin(BX)+C.','Letters A to Z in an expression are parameters and get a slider here. Example: Asin(BX)+C.','表达式中的字母 A 到 Z 是参数，会在这里自动生成滑块。例如：Asin(BX)+C。')}</p>`}
  function slSync(id){const el=box.querySelector(`.d3sl[data-sl="${id}"]`);if(!el)return;const m=meta(id),v=rnd(getV(id),m.step);el.querySelector('.d3r').value=v;const n=el.querySelector('.d3v');if(document.activeElement!==n)n.value=v}
  function dyPush(id){const D=st().dy;if(id==='v:'+D.v){const m=meta(id);D.start=m.min;D.end=m.max;D.pitch=m.step}}
  function play(id,on){if(on){const m=meta(id);PLAY.set(id,{dir:1,pos:clamp(getV(id),m.min,m.max)})}else PLAY.delete(id);
    const b=box.querySelector(`.d3sl[data-sl="${id}"] .d3play`);if(b){b.classList.toggle('on',!!on);b.setAttribute('aria-pressed',!!on);b.textContent=on?'❚❚':'▶'}need()}
  function tick(dt){for(const[id,p]of PLAY){const m=meta(id),span=m.max-m.min;p.pos+=p.dir*span*Math.min(dt,100)/4000;if(p.pos>=m.max){p.pos=m.max;p.dir=-1}else if(p.pos<=m.min){p.pos=m.min;p.dir=1}
      const v=clamp(rnd(m.min+Math.round((p.pos-m.min)/m.step)*m.step,m.step),m.min,m.max);if(v!==getV(id)){(id[0]==='c'?st().cn.co:st().vars)[id.slice(2)]=v;pv++;slSync(id)}}}

  /* ---------- lịch vẽ ---------- */
  let pv=0;/* số lần đổi tham số, công thức: để biết khi nào phải tính lại lưới 3D */
  function need(){dirty=true;if(!raf)raf=requestAnimationFrame(frame)}
  function quick(){fast=true;clearTimeout(fastTm);fastTm=setTimeout(()=>{fast=false;need()},220)}
  function frame(ts){raf=0;if(!box||box.hidden)return;const dt=lastT?ts-lastT:16;lastT=ts;
    if(PLAY.size){tick(dt);dirty=true}
    if(dirty){dirty=false;const t0=performance.now();try{U.tab==='2'?draw2():draw3()}catch(e){console.error(e)}const ms=performance.now()-t0;STAT.last=ms;STAT.n++;STAT.ms+=ms;if(!STAT.t0)STAT.t0=ts;if(ts-STAT.t0>=1000){STAT.fps=Math.round(STAT.n*1000/(ts-STAT.t0));STAT.n=0;STAT.ms=0;STAT.t0=ts}
      if(U.tab==='2')g().draw();keep()}
    if(PLAY.size)raf=requestAnimationFrame(frame);else lastT=0}
  function size(){const r=cv.parentNode.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=Math.max(50,Math.round(r.width));H=Math.max(50,Math.round(r.height));
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}cx.setTransform(dpr,0,0,dpr,0,0)}

  /* ================= VẼ 2D ================= */
  const nice=r=>{const e=Math.pow(10,Math.floor(Math.log10(r))),m=r/e;return(m<1.5?1:m<3.5?2:m<7.5?5:10)*e};
  const tf=(u,stp)=>{const v=Math.abs(u)<stp*1e-6?0:u;return String(+v.toPrecision(10)).replace('-','−')};
  const nf=v=>isFinite(v)?g().fmt(Math.abs(v)<1e-12?0:v,6).replace('-','−'):'?';
  /* Zoom SQR theo khung vẽ: giữ khoảng Y, chỉnh khoảng X cho hai trục cùng tỉ lệ (như ZOOM > SQR của máy, nhưng theo tỉ lệ khung lớn) */
  function square(){const V=st().vw,c=(V.xmin+V.xmax)/2,hx=(V.ymax-V.ymin)/H*W/2;if(isFinite(hx)&&hx>0){V.xmin=c-hx;V.xmax=c+hx}}
  function zoom2(k,px,py){const V=st().vw;if(px==null){px=W/2;py=H/2}const ux=V.xmin+px/W*(V.xmax-V.xmin),uy=V.ymax-py/H*(V.ymax-V.ymin);
    if((V.xmax-V.xmin)/k<1e-9||(V.xmax-V.xmin)/k>1e9)return;V.xmin=ux+(V.xmin-ux)/k;V.xmax=ux+(V.xmax-ux)/k;V.ymin=uy+(V.ymin-uy)/k;V.ymax=uy+(V.ymax-uy)/k;vwShow();need()}
  function pan2(dx,dy){const V=st().vw,ax=(V.xmax-V.xmin)/W*dx,ay=(V.ymax-V.ymin)/H*dy;V.xmin-=ax;V.xmax-=ax;V.ymin+=ay;V.ymax+=ay;vwShow();need()}
  function poly(c,pts,X,Y){let pen=false,pq=0;c.beginPath();for(const p of pts){const x=p[0],y=p[1];if(!isFinite(x)||!isFinite(y)){pen=false;continue}const a=X(x),b=clamp(Y(y),-1e4,1e4);
      if(pen&&((pq<-H&&b>2*H)||(pq>2*H&&b<-H)))pen=false;if(pen)c.lineTo(a,b);else c.moveTo(a,b);pen=true;pq=b}c.stroke()}
  const gsFns=()=>st().fns.map((f,i)=>({f,i})).filter(o=>o.f.on&&o.f.t.length&&fty(o.f)==='Y'&&!o.f.iq);
  function gsCalc(){if(!gs)return;const G=g(),L=gsFns(),o1=L.find(o=>o.i===gs.f1)||L[0];gs.res=[];gs.val=null;if(!o1){gs.none=true;return}gs.f1=o1.i;const fn=G.fnOf(o1.f.t);if(!fn)return;const k=gs.kind;
    if(k==='root')gs.res=G.roots(fn).map(x=>({x,y:0}));else if(k==='max')gs.res=G.extrema(fn,1);else if(k==='min')gs.res=G.extrema(fn,-1);
    else if(k==='yicpt'){const y=fn(0);if(isFinite(y))gs.res=[{x:0,y}]}
    else if(k==='isct'){const o2=L.find(o=>o.i===gs.f2&&o.i!==o1.i)||L.find(o=>o.i!==o1.i);if(o2){gs.f2=o2.i;const f2=G.fnOf(o2.f.t);if(f2)gs.res=G.roots(x=>fn(x)-f2(x)).map(x=>({x,y:fn(x)}))}}
    else if(k==='ix'){if(gs.hi>gs.lo){const v=G.simpson(fn,gs.lo,gs.hi);gs.val=isFinite(v)?(Math.abs(v)<1e-13?0:+v.toPrecision(12)):NaN}}
    gs.res=gs.res.filter(r=>isFinite(r.x)&&isFinite(r.y)).slice(0,40);gs.none=k==='ix'?!(gs.val!=null&&isFinite(gs.val)):!gs.res.length}
  function gsText(){const el=box.querySelector('.d3gsr');if(!el)return;if(!gs){el.textContent='';return}const nm={root:'ROOT',max:'MAX',min:'MIN',yicpt:'Y-ICPT',isct:'ISCT',ix:'∫dx'}[gs.kind];
    el.textContent=gs.none?nm+': Not Found':gs.kind==='ix'?`∫dx [${nf(gs.lo)}; ${nf(gs.hi)}] = ${nf(gs.val)}`:nm+' Y'+(gs.f1+1)+(gs.kind==='isct'?', Y'+(gs.f2+1):'')+': '+gs.res.map(r=>'('+nf(r.x)+'; '+nf(r.y)+')').join('  ')}
  function draw2(c=cx,noSize){if(!noSize)size();const G=g(),S=st(),V=S.vw;if(!(V.xmax>V.xmin)||!(V.ymax>V.ymin))return;
    const X=x=>(x-V.xmin)/(V.xmax-V.xmin)*W,Y=y=>(V.ymax-y)/(V.ymax-V.ymin)*H;
    c.fillStyle='#fff';c.fillRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';
    const sx=nice((V.xmax-V.xmin)/(W/72)),sy=nice((V.ymax-V.ymin)/(H/52)),ax=clamp(X(0),0,W),ay=clamp(Y(0),0,H);
    if(U.grid){c.lineWidth=1;for(const[stp,k]of[[sx/5,'#f1f4f8'],[sx,'#dde3ec']]){c.strokeStyle=k;c.beginPath();for(let u=Math.ceil(V.xmin/stp)*stp;u<=V.xmax;u+=stp){const p=Math.round(X(u))+.5;c.moveTo(p,0);c.lineTo(p,H)}c.stroke()}
      for(const[stp,k]of[[sy/5,'#f1f4f8'],[sy,'#dde3ec']]){c.strokeStyle=k;c.beginPath();for(let u=Math.ceil(V.ymin/stp)*stp;u<=V.ymax;u+=stp){const p=Math.round(Y(u))+.5;c.moveTo(0,p);c.lineTo(W,p)}c.stroke()}}
    c.strokeStyle='#44526a';c.fillStyle='#44526a';c.lineWidth=1.3;c.beginPath();c.moveTo(0,ay);c.lineTo(W,ay);c.moveTo(ax,0);c.lineTo(ax,H);c.stroke();
    c.beginPath();c.moveTo(W,ay);c.lineTo(W-9,ay-4);c.lineTo(W-9,ay+4);c.fill();c.beginPath();c.moveTo(ax,0);c.lineTo(ax-4,9);c.lineTo(ax+4,9);c.fill();
    c.font='12px system-ui,"Segoe UI",sans-serif';c.fillStyle='#55606f';c.textBaseline='top';c.textAlign='center';
    for(let u=Math.ceil(V.xmin/sx)*sx;u<=V.xmax;u+=sx){if(Math.abs(u)<sx/2)continue;const p=X(u);if(p<14||p>W-18)continue;c.fillText(tf(u,sx),p,Math.min(H-15,ay+4))}
    c.textBaseline='middle';const left=ax>W-40;c.textAlign=left?'right':'left';
    for(let u=Math.ceil(V.ymin/sy)*sy;u<=V.ymax;u+=sy){if(Math.abs(u)<sy/2)continue;const p=Y(u);if(p<14||p>H-10)continue;c.fillText(tf(u,sy),left?ax-6:ax+6,p)}
    c.font='italic 15px "Times New Roman",serif';c.fillStyle='#1c2430';c.textAlign='right';c.textBaseline='bottom';c.fillText('x',W-5,ay-5>16?ay-5:ay+20);c.textAlign='left';c.textBaseline='top';c.fillText('y',ax+8<W-12?ax+8:ax-14,3);
    if(X(0)>12&&X(0)<W-4&&Y(0)>4&&Y(0)<H-16){c.textAlign='right';c.fillText('O',ax-5,ay+3)}
    const n=Math.max(60,Math.round(W)),pts=[];
    S.fns.forEach((f,k)=>{if(!f.on||!f.t||!f.t.length)return;const ty=fty(f),col=COL[k%COL.length];c.strokeStyle=col;c.fillStyle=col;c.lineWidth=2.2;c.setLineDash([]);
      if(ty==='Y'){const fn=G.fnOf(f.t);if(!fn)return;const ys=G.gxY(fn,V,n),dx=(V.xmax-V.xmin)/n;
        if(f.iq){const up=f.iq==='>'||f.iq==='≥';c.globalAlpha=.16;c.beginPath();let pen=false;const edge=up?-2:H+2;
          for(let p=0;p<=n;p++){const y=ys[p];if(!isFinite(y)){if(pen){c.lineTo(X(V.xmin+(p-1)*dx),edge);c.closePath();pen=false}continue}const a=X(V.xmin+p*dx),b=clamp(Y(y),-50,H+50);if(!pen){c.moveTo(a,edge);pen=true}c.lineTo(a,b)}
          if(pen){c.lineTo(W,edge);c.closePath()}c.fill();c.globalAlpha=1;if(f.iq==='>'||f.iq==='<')c.setLineDash([7,5])}
        const a=new Array(n+1);for(let p=0;p<=n;p++)a[p]=[V.xmin+p*dx,ys[p]];poly(c,a,X,Y);c.setLineDash([]);return}
      if(ty==='X'){const a=G.gxPts(f,V,Math.max(60,Math.round(H)));if(a)poly(c,a,X,Y);return}
      if(isPt(f)){const a=G.gxPts(f,{tmin:V.tmin,tmax:V.tmin,tptch:1},0);if(a&&a[0]&&isFinite(a[0][0])&&isFinite(a[0][1]))pts.push({x:a[0][0],y:a[0][1],col,t:'('+nf(a[0][0])+'; '+nf(a[0][1])+')'});return}
      /* r=, Parm: cùng Tθmin, max của V-Window; bước lấy mẫu chia nhỏ ptch cho đường cong mịn trên khung lớn */
      const span=V.tmax-V.tmin,q=Math.max(1,Math.ceil(Math.abs(span/(V.tptch||1))>=600?1:600/Math.max(1,Math.abs(span/(V.tptch||1)))));
      const a=G.gxPts(f,{tmin:V.tmin,tmax:V.tmax,tptch:V.tptch/q},0);if(a)poly(c,a,X,Y)});
    if(U.cn){c.strokeStyle=c.fillStyle='#111827';c.lineWidth=2.2;try{for(const a of G.cnCurves())poly(c,a,X,Y)}catch(e){}}
    const dot=(p,lbl)=>{const a=X(p.x),b=Y(p.y);if(a<-20||a>W+20||b<-20||b>H+20)return;c.beginPath();c.arc(a,b,5,0,7);c.fillStyle=p.col;c.fill();c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke();
      if(lbl){c.font='12.5px system-ui,"Segoe UI",sans-serif';const w=c.measureText(lbl).width+10,lx=clamp(a+9,2,W-w-2),ly=clamp(b-26,2,H-22);c.fillStyle='rgba(255,255,255,.92)';c.strokeStyle=p.col;c.lineWidth=1;c.beginPath();c.rect(lx+.5,ly+.5,w,20);c.fill();c.stroke();c.fillStyle='#1c2430';c.textAlign='left';c.textBaseline='middle';c.fillText(lbl,lx+5,ly+11)}};
    pts.forEach(p=>dot(p,p.t));
    if(gs){gsCalc();const col=COL[gs.f1%COL.length];
      if(gs.kind==='ix'&&gs.hi>gs.lo){const o=S.fns[gs.f1],fn=o&&G.fnOf(o.t);if(fn){c.fillStyle=col;c.globalAlpha=.22;c.beginPath();const a=Math.max(gs.lo,V.xmin),b=Math.min(gs.hi,V.xmax);c.moveTo(X(a),Y(0));for(let i=0;i<=200;i++){const x=a+(b-a)*i/200,y=fn(x);c.lineTo(X(x),clamp(Y(isFinite(y)?y:0),-50,H+50))}c.lineTo(X(b),Y(0));c.closePath();c.fill();c.globalAlpha=1}}
      gs.res.forEach(r=>dot({x:r.x,y:r.y,col},gs.res.length<=6?'('+nf(r.x)+'; '+nf(r.y)+')':''));gsText()}
    if(sel){const f=S.fns[sel.k],fn=f&&f.on&&fty(f)==='Y'&&G.fnOf(f.t),y=fn?fn(sel.x):NaN;if(isFinite(y))dot({x:sel.x,y,col:COL[sel.k%COL.length]},'Y'+(sel.k+1)+': ('+nf(sel.x)+'; '+nf(y)+')');else sel=null}}
  function pick2(px,py){const G=g(),V=st().vw,x=V.xmin+px/W*(V.xmax-V.xmin);let best=null;
    st().fns.forEach((f,k)=>{if(!f.on||!f.t.length||fty(f)!=='Y')return;const fn=G.fnOf(f.t),y=fn?fn(x):NaN;if(!isFinite(y))return;const d=Math.abs((V.ymax-y)/(V.ymax-V.ymin)*H-py);if(d<16&&(!best||d<best.d))best={d,k,x}});sel=best;need()}

  /* ================= VẼ 3D ================= */
  const ZS=.72,DIST=6,MAXV=24000,MAXP=24000;
  const VX=new Float32Array(MAXV),VY=new Float32Array(MAXV),VD=new Float32Array(MAXV),PA=new Int32Array(MAXP),PB=new Int32Array(MAXP),PC=new Int32Array(MAXP),PD=new Int32Array(MAXP),PK=new Int32Array(MAXP),PT=new Uint8Array(MAXP),PZ=new Float32Array(MAXP);
  let ORD=new Uint32Array(MAXP),MC={},NH=48,NL=20,fitZ=true,hiMs=0;
  const VIR=[[68,1,84],[59,82,139],[33,145,140],[94,201,98],[253,231,37]];
  const LUT={};function lut(mode,col){const key=mode+col;if(LUT[key])return LUT[key];const a=[],hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),b=hex(col||'#000000');
    for(let i=0;i<64;i++){const t=i/63;let r;if(mode==='cao'){const q=t*4,j=Math.min(3,Math.floor(q)),f=q-j;r=VIR[j].map((v,k)=>v+(VIR[j+1][k]-v)*f)}else{const dk=.5+.5*t,wt=.12+.4*t;r=b.map(v=>v*dk*(1-wt)+255*wt)}
      for(let s=0;s<4;s++){const k=.74+.26*s/3;a.push(`rgb(${Math.round(r[0]*k)},${Math.round(r[1]*k)},${Math.round(r[2]*k)})`)}}return LUT[key]=a}
  /* lưới điểm của một hàng: tính lại chỉ khi công thức, tham số, miền hoặc số ô đổi (xoay hình không tính lại) */
  function mesh(r,k,N){const D=U.d3,key=k+'|'+N+'|'+pv+'|'+[D.x0,D.x1,D.y0,D.y1,D.t0,D.t1,D.u0,D.u1,D.v0,D.v1].join();if(MC[k]&&MC[k].key===key)return MC[k];
    const F=r.t.map(fnN);if(F.some(f=>!f))return MC[k]={key,n:0};let m;
    if(r.ty==='P'){const n=r.pt?0:N,x=new Float32Array(n+1),y=new Float32Array(n+1),z=new Float32Array(n+1);for(let i=0;i<=n;i++){const t=D.t0+(D.t1-D.t0)*(n?i/n:0);for(const f of F)f.sc.T=t;x[i]=F[0].ev();y[i]=F[1].ev();z[i]=F[2].ev()}m={key,ty:'P',n,x,y,z}}
    else{const M=(N+1)*(N+1),x=new Float32Array(M),y=new Float32Array(M),z=new Float32Array(M);let q=0;
      if(r.ty==='Z'){const f=F[0],sc=f.sc;for(let j=0;j<=N;j++){const yy=D.y0+(D.y1-D.y0)*j/N;sc.Y=yy;for(let i=0;i<=N;i++){const xx=D.x0+(D.x1-D.x0)*i/N;sc.X=xx;x[q]=xx;y[q]=yy;z[q++]=f.ev()}}}
      else for(let j=0;j<=N;j++){const v=D.v0+(D.v1-D.v0)*j/N;for(let i=0;i<=N;i++){const u=D.u0+(D.u1-D.u0)*i/N;for(const f of F){f.sc.U=u;f.sc.V=v}x[q]=F[0].ev();y[q]=F[1].ev();z[q++]=F[2].ev()}}
      m={key,ty:r.ty,n:N,x,y,z}}
    return MC[k]=m}
  function zfit(ms){const a=[];ms.forEach(m=>{if(!m||!m.n&&m.ty!=='P')return;const z=m.z,stp=Math.max(1,Math.floor(z.length/3000));for(let i=0;i<z.length;i+=stp)if(isFinite(z[i]))a.push(z[i])});const D=U.d3;if(!a.length){D.z0=-5;D.z1=5;return}
    a.sort((p,q)=>p-q);let lo=a[Math.floor(a.length*.02)],hi=a[Math.ceil(a.length*.98)-1];if(a[a.length-1]-a[0]<=(hi-lo)*3||!(hi>lo)){lo=a[0];hi=a[a.length-1]}if(hi-lo<1e-9){lo-=1;hi+=1}
    const s=nice((hi-lo)/4);D.z0=+(Math.floor(lo/s+1e-9)*s).toPrecision(10);D.z1=+(Math.ceil(hi/s-1e-9)*s).toPrecision(10);domShow()}
  function draw3(c=cx,noSize){if(!noSize)size();const D=U.d3,rows=D.rows.map((r,k)=>({r,k})).filter(o=>o.r.on&&o.r.ok);
    const ns=rows.filter(o=>o.r.ty!=='P').length,hi=Math.max(16,Math.min(NH,ns>2?36:ns>1?40:48)),moving=fast||PLAY.size>0,useLo=moving&&hiMs>12,N=useLo?Math.min(NL,hi):hi;
    const ms=rows.map(o=>mesh(o.r,o.k,o.r.ty==='P'?(useLo?120:360):N));
    if(D.za&&fitZ){zfit(ms);fitZ=false}
    c.fillStyle='#fff';c.fillRect(0,0,W,H);
    const xc=(D.x0+D.x1)/2,xh=(D.x1-D.x0)/2||1,yc=(D.y0+D.y1)/2,yh=(D.y1-D.y0)/2||1,zc=(D.z0+D.z1)/2,zh=(D.z1-D.z0)/2||1;
    const cy=Math.cos(D.yaw),sy=Math.sin(D.yaw),cp=Math.cos(D.pit),sp=Math.sin(D.pit),R=Math.min(W,H)*.30*D.zm*DIST,ox=W/2,oy=H/2+H*.02;
    let nv=0,np=0;
    const proj=(nx,ny,nz)=>{const xr=nx*cy-ny*sy,yr=nx*sy+ny*cy,dep=yr*cp-nz*sp,up=yr*sp+nz*cp,s=R/(DIST+dep);VX[nv]=ox+xr*s;VY[nv]=oy-up*s;VD[nv]=dep;return nv++};
    const P3=(x,y,z)=>proj(clamp((x-xc)/xh,-1,1),clamp((y-yc)/yh,-1,1),clamp((z-zc)/zh,-1,1)*ZS);
    /* hộp bao, lưới ba mặt sau, nhãn trục */
    const cor=[];for(let i=0;i<8;i++)cor.push(proj(i&1?1:-1,i&2?1:-1,(i&4?1:-1)*ZS));
    const seg=(a,b)=>{c.moveTo(VX[a],VY[a]);c.lineTo(VX[b],VY[b])};
    const fx=sy*cp>0?-1:1,fy=cy*cp>0?-1:1,fz=sp>0?1:-1;/* phía gần mắt của từng trục */
    const tk=(a,b)=>{const s=nice((b-a)/5),o=[];for(let u=Math.ceil(a/s-1e-9)*s;u<=b+s*1e-9;u+=s)o.push(Math.abs(u)<s*1e-6?0:+u.toPrecision(10));return o};
    const tx=tk(D.x0,D.x1),ty=tk(D.y0,D.y1),tz=tk(D.z0,D.z1),NX=x=>(x-xc)/xh,NY=y=>(y-yc)/yh,NZ=z=>(z-zc)/zh*ZS;
    const ln=(a,b)=>{const i=proj(a[0],a[1],a[2]),j=proj(b[0],b[1],b[2]);seg(i,j)};
    if(D.box){c.lineWidth=1;c.strokeStyle='#e3e8ef';c.beginPath();
      tx.forEach(x=>{ln([NX(x),-1,-fz*ZS],[NX(x),1,-fz*ZS]);ln([NX(x),-fy,-ZS],[NX(x),-fy,ZS])});ty.forEach(y=>{ln([-1,NY(y),-fz*ZS],[1,NY(y),-fz*ZS]);ln([-fx,NY(y),-ZS],[-fx,NY(y),ZS])});
      tz.forEach(z=>{ln([-fx,-1,NZ(z)],[-fx,1,NZ(z)]);ln([-1,-fy,NZ(z)],[1,-fy,NZ(z)])});c.stroke();
      c.strokeStyle='#9aa6b8';c.beginPath();const near=k=>(k&1?1:-1)===fx&&(k&2?1:-1)===fy&&(k&4?1:-1)===fz;for(let i=0;i<8;i++)for(const b of[1,2,4])if(!(i&b)&&!near(i)&&!near(i|b))seg(cor[i],cor[i|b]);c.stroke()}
    nv=8;
    /* mảnh mặt, đoạn đường cong, điểm, trục qua gốc: gom lại rồi xếp từ xa đến gần */
    const nsr=ns,cmode=D.cm==='tu'?(nsr>1?'mat':'cao'):D.cm,lx=.35,ly=-.45,lz=.82,pts=[];
    const addSeg=(a,b,kc)=>{if(np>=MAXP)return;PT[np]=1;PA[np]=a;PB[np]=b;PK[np]=kc;PZ[np]=(VD[a]+VD[b])/2-.012;np++};
    if(D.box){const A=(p,q,m)=>{let a=P3(p[0],p[1],p[2]);for(let i=1;i<=m;i++){const t=i/m,b=P3(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t);addSeg(a,b,-1);a=b}};
      const in0=(a,b)=>a<=0&&b>=0;if(in0(D.y0,D.y1)&&in0(D.z0,D.z1))A([D.x0,0,0],[D.x1,0,0],24);if(in0(D.x0,D.x1)&&in0(D.z0,D.z1))A([0,D.y0,0],[0,D.y1,0],24);if(in0(D.x0,D.x1)&&in0(D.y0,D.y1))A([0,0,D.z0],[0,0,D.z1],24)}
    const LUTS=[];
    rows.forEach((o,ri)=>{const m=ms[ri],col=COL[o.k%COL.length];LUTS[ri]=lut(o.r.ty==='P'?'mat':cmode,cmode==='cao'&&o.r.ty!=='P'?'':col);if(!m||(!m.n&&m.ty!=='P'))return;
      if(m.ty==='P'){if(o.r.pt){if(isFinite(m.x[0]+m.y[0]+m.z[0])){const a=P3(m.x[0],m.y[0],m.z[0]);pts.push({a,col,t:'('+nf(m.x[0])+'; '+nf(m.y[0])+'; '+nf(m.z[0])+')'});if(np<MAXP){PT[np]=2;PA[np]=a;PK[np]=o.k;PZ[np]=VD[a]-.03;np++}}return}
        let pa=-1;for(let i=0;i<=m.n;i++){const x=m.x[i],y=m.y[i],z=m.z[i];if(!isFinite(x+y+z)||Math.abs((x-xc)/xh)>1.001||Math.abs((y-yc)/yh)>1.001||Math.abs((z-zc)/zh)>1.001){pa=-1;continue}if(nv>=MAXV)break;const b=P3(x,y,z);if(pa>=0)addSeg(pa,b,o.k);pa=b}return}
      const n=m.n,n1=n+1,base=nv,x=m.x,y=m.y,z=m.z,L=LUTS[ri];if(nv+n1*n1>MAXV)return;
      for(let q=0;q<n1*n1;q++){if(isFinite(x[q]+y[q]+z[q]))P3(x[q],y[q],z[q]);else{VD[nv]=NaN;nv++}}
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*n1+i,a=base+q,b=a+1,d=a+n1,e=d+1;if(VD[a]!==VD[a]||VD[b]!==VD[b]||VD[d]!==VD[d]||VD[e]!==VD[e]||np>=MAXP)continue;
        const za=z[q],zb=z[q+1],zd=z[q+n1],ze=z[q+n1+1];if((za>D.z1&&zb>D.z1&&zd>D.z1&&ze>D.z1)||(za<D.z0&&zb<D.z0&&zd<D.z0&&ze<D.z0))continue;
        if(m.ty==='S'){const o1=v=>v>1.001||v<-1.001,ax=(x[q]-xc)/xh,ay=(y[q]-yc)/yh,ex=(x[q+n1+1]-xc)/xh,ey=(y[q+n1+1]-yc)/yh;if((o1(ax)||o1(ay))&&(o1(ex)||o1(ey)))continue}
        /* pháp tuyến từ hai đường chéo (tọa độ đã chuẩn hóa) để tô sáng tối nhẹ */
        const ux=(x[q+n1+1]-x[q])/xh,uy=(y[q+n1+1]-y[q])/yh,uz=(ze-za)/zh*ZS,wx=(x[q+n1]-x[q+1])/xh,wy=(y[q+n1]-y[q+1])/yh,wz=(zd-zb)/zh*ZS;
        let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const nl=Math.hypot(nx,ny,nz)||1,sh=Math.min(3,Math.floor(Math.abs((nx*lx+ny*ly+nz*lz)/nl)*4));
        const lv=clamp(Math.round(((za+zb+zd+ze)/4-D.z0)/(D.z1-D.z0)*63),0,63);
        const kc=(ri<<10)|(lv*4+sh),lo=Math.min(za,zb,zd,ze),hi2=Math.max(za,zb,zd,ze);
        if(lo>=D.z0&&hi2<=D.z1){PT[np]=0;PA[np]=a;PB[np]=b;PC[np]=e;PD[np]=d;PK[np]=kc;PZ[np]=(VD[a]+VD[b]+VD[d]+VD[e])/4;np++;continue}
        /* mảnh cắt ngang mặt trên hoặc mặt dưới của hộp: xén đa giác theo z (Sutherland-Hodgman) để mép cắt phẳng, không răng cưa */
        let Pg=[q,q+1,q+n1+1,q+n1].map(v=>[clamp((x[v]-xc)/xh,-1,1),clamp((y[v]-yc)/yh,-1,1),(z[v]-zc)/zh]);
        for(const sd of[1,-1]){const Q=[];for(let v=0;v<Pg.length;v++){const p=Pg[v],r2=Pg[(v+1)%Pg.length],ip=sd*p[2]<=1,ir=sd*r2[2]<=1;if(ip)Q.push(p);if(ip!==ir){const t=(sd-p[2])/(r2[2]-p[2]);Q.push([p[0]+(r2[0]-p[0])*t,p[1]+(r2[1]-p[1])*t,sd])}}Pg=Q}
        if(Pg.length<3||nv+Pg.length>MAXV)continue;const s0=nv;let dsum=0;for(const v of Pg){const iv=proj(v[0],v[1],v[2]*ZS);dsum+=VD[iv]}
        PT[np]=3;PA[np]=s0;PB[np]=Pg.length;PK[np]=kc;PZ[np]=dsum/Pg.length;np++}});
    if(ORD.length<np)ORD=new Uint32Array(MAXP);const ord=ORD.subarray(0,np);for(let i=0;i<np;i++)ord[i]=i;ord.sort((a,b)=>PZ[b]-PZ[a]);
    /* đang kéo với lưới thưa: chỉ tô, không viền (đỡ một nửa số lệnh vẽ); dừng tay thì vẽ đủ viền */
    const line=D.mesh,edge=!useLo;c.lineJoin='round';c.lineCap='round';
    for(let o=0;o<np;o++){const i=ord[o],t=PT[i];
      if(t===0){const a=PA[i],b=PB[i],e=PC[i],d=PD[i],k=PK[i],col=LUTS[k>>10][k&1023];c.beginPath();c.moveTo(VX[a],VY[a]);c.lineTo(VX[b],VY[b]);c.lineTo(VX[e],VY[e]);c.lineTo(VX[d],VY[d]);c.closePath();c.fillStyle=col;c.fill();
        if(edge){c.lineWidth=line?.6:.8;c.strokeStyle=line?'rgba(20,30,50,.28)':col;c.stroke()}}
      else if(t===3){const a=PA[i],m=PB[i],k=PK[i],col=LUTS[k>>10][k&1023];c.beginPath();c.moveTo(VX[a],VY[a]);for(let v=1;v<m;v++)c.lineTo(VX[a+v],VY[a+v]);c.closePath();c.fillStyle=col;c.fill();if(edge){c.lineWidth=line?.6:.8;c.strokeStyle=line?'rgba(20,30,50,.28)':col;c.stroke()}}
      else if(t===1){const k=PK[i];c.beginPath();c.moveTo(VX[PA[i]],VY[PA[i]]);c.lineTo(VX[PB[i]],VY[PB[i]]);c.lineWidth=k<0?1.2:2.6;c.strokeStyle=k<0?'#44526a':COL[k%COL.length];c.stroke()}
      else{const a=PA[i];c.beginPath();c.arc(VX[a],VY[a],5.5,0,7);c.fillStyle=COL[PK[i]%COL.length];c.fill();c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke()}}
    /* nhãn vạch chia trên ba cạnh gần mắt, tên trục */
    if(D.box){c.font='11.5px system-ui,"Segoe UI",sans-serif';c.fillStyle='#55606f';c.textAlign='center';c.textBaseline='middle';
      const lab=(p,txt,big)=>{const i=proj(p[0],p[1],p[2]);let dx=VX[i]-ox,dy=VY[i]-oy;const l=Math.hypot(dx,dy)||1,k=big?30:13;if(big){c.font='italic 16px "Times New Roman",serif';c.fillStyle='#1c2430'}c.fillText(txt,VX[i]+dx/l*k,VY[i]+dy/l*k*.8+(big?0:2));if(big){c.font='11.5px system-ui,"Segoe UI",sans-serif';c.fillStyle='#55606f'}};
      const bz=-fz*ZS;
      tx.forEach(x=>lab([NX(x),fy,bz],tf(x,1)));ty.forEach(y=>lab([fx,NY(y),bz],tf(y,1)));
      /* trục z: cạnh đứng nằm ngoài cùng bên trái màn hình */
      let zb=0,zmin=1e9;[[1,1],[1,-1],[-1,1],[-1,-1]].forEach((q,i)=>{const p=proj(q[0],q[1],0);if(VX[p]<zmin){zmin=VX[p];zb=i}});const zq=[[1,1],[1,-1],[-1,1],[-1,-1]][zb];
      tz.forEach(z=>lab([zq[0],zq[1],NZ(z)],tf(z,1)));
      lab([0,fy,bz],'x',1);lab([fx,0,bz],'y',1);lab([zq[0],zq[1],ZS*1.02],'z',1)}
    pts.forEach(p=>{c.font='12.5px system-ui,"Segoe UI",sans-serif';const w=c.measureText(p.t).width+10,lx2=clamp(VX[p.a]+9,2,W-w-2),ly2=clamp(VY[p.a]-26,2,H-22);c.fillStyle='rgba(255,255,255,.92)';c.strokeStyle=p.col;c.lineWidth=1;c.beginPath();c.rect(lx2+.5,ly2+.5,w,20);c.fill();c.stroke();c.fillStyle='#1c2430';c.textAlign='left';c.textBaseline='middle';c.fillText(p.t,lx2+5,ly2+11)});
    STAT.N=N;STAT.np=np;STAT.lo=useLo}
  /* đo thời gian vẽ để tự chỉnh số ô lưới: khung chi tiết chậm thì khi kéo dùng lưới thưa; lưới thưa vẫn chậm thì thưa thêm */
  function tune(ms){if(STAT.lo){if(ms>18&&NL>10)NL-=2;else if(ms<6&&NL<24)NL+=2}else{hiMs=hiMs?hiMs*.6+ms*.4:ms;if(ms>140&&NH>24)NH-=4}}

  /* ================= KHUNG GIAO DIỆN ================= */
  function css(){if(document.getElementById('d3css'))return;const s=document.createElement('style');s.id='d3css';s.textContent=`
.d3w{position:fixed;left:max(8px,2vw);top:max(8px,2vh);right:max(8px,2vw);bottom:max(8px,2vh);z-index:500;display:flex;flex-direction:column;background:#fff;border:1px solid #c9d0da;border-radius:12px;box-shadow:0 14px 44px rgba(20,35,60,.35);font:14px system-ui,"Segoe UI",sans-serif;color:#1c2430;overflow:hidden}
.d3w[hidden]{display:none}.d3w *{box-sizing:border-box}
.d3h{display:flex;align-items:center;gap:8px;padding:7px 10px;background:#eef2fb;border-bottom:1px solid #d8dfeb;flex-wrap:wrap}.d3h b.t{font-size:15px}.d3w .sp{flex:1}
.d3tabs{display:inline-flex;border:1px solid #b9c6dc;border-radius:8px;overflow:hidden}.d3tabs button{border:0;background:#fff;padding:5px 16px;font:600 14px system-ui,sans-serif;cursor:pointer;color:#33415a}.d3tabs button[aria-selected="true"]{background:#1f5fae;color:#fff}
.d3bt{font:13px system-ui,"Segoe UI",sans-serif;padding:5px 10px;border-radius:8px;border:1px solid #c3ccd9;background:#fff;color:#1c2430;cursor:pointer;white-space:nowrap}.d3bt:hover{background:#eef2f8}.d3bt.on{background:#e3f1ff;border-color:#1f5fae;color:#174a8a}.d3bt.x{border:0;background:none;font-size:20px;line-height:1;padding:2px 8px;color:#55606f}
.d3w button:focus-visible,.d3w input:focus-visible,.d3w select:focus-visible,.d3w canvas:focus-visible{outline:2px solid #6f93e0;outline-offset:1px}
.d3msg{font-size:12.5px;color:#1e6b3a}
.d3b{flex:1;display:flex;min-height:0}.d3side{width:min(380px,40%);border-right:1px solid #d8dfeb;overflow:auto;padding:8px 10px 14px}.d3main{flex:1;display:flex;flex-direction:column;min-width:0}
.d3cw{position:relative;flex:1;min-height:160px}.d3cw canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}.d3cw canvas:active{cursor:grabbing}
.d3tl{position:absolute;right:8px;top:8px;display:flex;flex-direction:column;gap:4px}.d3tl button{width:34px;height:34px;border:1px solid #c9d0da;border-radius:8px;background:#fff;font-size:17px;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.1)}.d3tl button:hover{background:#eef2f8}
.d3hint{position:absolute;left:8px;bottom:6px;max-width:calc(100% - 16px);padding:1px 6px;border-radius:6px;background:rgba(255,255,255,.85);font-size:11.5px;color:#6b7686;pointer-events:none;transition:opacity .4s}.d3hint.off{opacity:0}
.d3gs{display:flex;flex-wrap:wrap;align-items:center;gap:4px;padding:5px 8px;border-top:1px solid #eef0f4;font-size:12.5px}.d3gs .d3bt{padding:3px 8px;font-size:12px}.d3gs select,.d3gs input{font:12.5px system-ui,sans-serif;padding:2px 4px;border:1px solid #c3ccd9;border-radius:6px}.d3gs input{width:62px}.d3gsr{flex-basis:100%;min-height:16px;color:#33415a;font-family:Consolas,"Courier New",monospace;font-size:12.5px;overflow-wrap:anywhere}
.d3side h4{margin:12px 0 5px;font-size:12px;letter-spacing:.04em;text-transform:uppercase;color:#5b6b82;display:flex;align-items:center;gap:6px}.d3side h4:first-child{margin-top:2px}
.d3f{display:grid;grid-template-columns:18px auto 1fr 24px;align-items:center;gap:5px;margin-bottom:5px}.d3f .dot{width:16px;height:16px;border-radius:50%;border:2px solid;padding:0;cursor:pointer;background:currentColor}.d3f .dot[aria-pressed="false"]{background:#fff}
.d3f select{font:12.5px system-ui,sans-serif;padding:4px 2px;border:1px solid #c3ccd9;border-radius:6px;background:#fff;max-width:96px}
.d3f .ins{display:flex;flex-direction:column;gap:3px;min-width:0}.d3f .in{display:flex;align-items:center;gap:4px;min-width:0}.d3f .in span{font:italic 14px "Times New Roman",serif;white-space:nowrap;min-width:26px}
.d3f input[type=text]{flex:1;min-width:0;width:100%;font:15px Consolas,"Courier New",monospace;padding:5px 7px;border:1px solid #c3ccd9;border-radius:6px}
.d3f .del{border:0;background:none;font-size:18px;color:#8a94a3;cursor:pointer;padding:0}.d3er{grid-column:2/5;color:#b03a2e;font-size:12.5px}.d3er:empty{display:none}
.d3add{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 4px}.d3add .d3bt{font-size:12.5px;padding:3px 8px}
.d3sl{border:1px solid #e1e6ee;border-radius:8px;padding:6px 8px;margin-bottom:6px;background:#fafbfd}.d3s1{display:flex;align-items:center;gap:6px}.d3s1 b{font:italic 700 16px "Times New Roman",serif}.d3s1 i{font:11px system-ui;color:#7a8494}
.d3v{width:86px;font:14px Consolas,monospace;padding:3px 5px;border:1px solid #c3ccd9;border-radius:6px}.d3play{min-width:34px;padding:3px 8px}
.d3r{width:100%;margin:6px 0 2px;accent-color:#1f5fae;height:22px}.d3s2{display:flex;gap:8px;font-size:11.5px;color:#5b6b82}.d3s2 label{display:flex;align-items:center;gap:3px}.d3s2 input{width:58px;font:12px Consolas,monospace;padding:1px 3px;border:1px solid #d5dbe3;border-radius:5px}
.d3no{font-size:12.5px;color:#6b7686;margin:2px 0 10px}
.d3set{display:grid;grid-template-columns:repeat(4,auto 1fr);gap:4px 5px;align-items:center;font-size:12.5px}.d3set input[type=number]{width:100%;min-width:0;font:12.5px Consolas,monospace;padding:2px 4px;border:1px solid #c3ccd9;border-radius:6px}
.d3opt{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;font-size:12.5px;margin-top:6px}.d3opt select{font:12.5px system-ui;padding:2px 4px;border:1px solid #c3ccd9;border-radius:6px}.d3opt label{display:inline-flex;align-items:center;gap:4px}
.d3help{position:absolute;right:10px;top:46px;z-index:3;width:min(430px,calc(100% - 20px));max-height:calc(100% - 60px);overflow:auto;background:#fff;border:1px solid #c9d0da;border-radius:10px;box-shadow:0 10px 30px rgba(20,35,60,.25);padding:12px 14px;font-size:13px;line-height:1.5}.d3help[hidden]{display:none}.d3help h3{margin:0 0 6px;font-size:15px}.d3help ul{margin:4px 0;padding-left:18px}.d3help code{background:#f1f4f8;padding:0 4px;border-radius:4px;font-family:Consolas,monospace}
@media(max-width:760px){body.d3on>*:not(.d3w):not(.casdlg):not(.g9dlg){visibility:hidden}.d3w{left:0;top:0;right:0;bottom:0;border-radius:0;border:0}.d3b{flex-direction:column}.d3main{order:-1;flex:none;height:46%}.d3side{width:auto;flex:1;border-right:0;border-top:1px solid #d8dfeb}.d3h{gap:5px;padding:5px 6px}.d3h b.t{display:none}.d3hint{display:none}.d3bt{padding:5px 8px}.d3gs .d3bt{padding:4px 6px}}`;document.head.appendChild(s)}
  const inp=(v,ph,d,lab)=>`<input type="text" value="${E(v)}" placeholder="${E(ph)}" ${d} aria-label="${E(lab)}" spellcheck="false" autocomplete="off" autocapitalize="off">`;
  function rows2(){const S=st(),w=box.querySelector('.d3rows');const ks=[...SHOW].sort((a,b)=>a-b);
    w.innerHTML=ks.map(k=>{const f=S.fns[k],ty=fty(f),sv=ty==='Y'&&f.iq?'Y'+f.iq:ty,col=COL[k%COL.length],val=fld=>RAW[k+fld]??show(f[fld]);
      const one=(fld,sub)=>`<div class="in"><span>${lab2(f,k,sub)}${ty==='P'?' =':ty==='Y'&&f.iq?' '+f.iq:' ='}</span>${inp(val(fld),ty==='Y'?'Asin(BX)+C':ty==='r'?'2cos(3θ)':ty==='X'?'Y²-1':sub?'2sin(T)':'3cos(T)',`data-k="${k}" data-f="${fld}"`,lab2(f,k,sub))}</div>`;
      return`<div class="d3f"><button class="dot" type="button" style="color:${col}" data-on="${k}" aria-pressed="${!!f.on}" title="${tt('Bật, tắt đồ thị này (SEL)','Show or hide this graph (SEL)','显示或隐藏该图像 (SEL)')}" aria-label="SEL ${lab2(f,k)}"></button>
        <select data-ty="${k}" aria-label="TYPE ${lab2(f,k)}">${TYS.map(([v,l])=>`<option value="${v}"${v===sv?' selected':''}>${l}</option>`).join('')}</select>
        <div class="ins">${one('t',0)}${ty==='P'?one('t2',1):''}</div><button class="del" type="button" data-del="${k}" title="${tt('Xóa hàm này (DEL)','Delete this function (DEL)','删除该函数 (DEL)')}" aria-label="DEL ${lab2(f,k)}">×</button>
        <div class="d3er">${E(ERR[k+'t']||ERR[k+'t2']||'')}</div></div>`}).join('');
    const cw=box.querySelector('.d3cn');cw.innerHTML=U.cn?`<div class="d3f"><button class="dot" type="button" style="color:#111827" data-cnoff="1" aria-pressed="true" title="${tt('Tắt CONICS','Turn CONICS off','关闭 CONICS')}" aria-label="CONICS"></button><span style="font-size:12px;color:#5b6b82">CONICS</span><select data-cnsel="1" style="max-width:none;width:100%;font-family:Consolas,monospace" aria-label="${tt('Dạng phương trình CONICS','CONICS equation form','CONICS 方程形式')}">${g().CF.map((q,i)=>`<option value="${i}"${i===S.cn.sel?' selected':''}>${E(q[0])}</option>`).join('')}</select><span></span></div>`:'';
    gsBar()}
  function rows3(){const w=box.querySelector('.d3rows'),D=U.d3;
    w.innerHTML=D.rows.map((r,k)=>{const col=COL[k%COL.length],L=r.ty==='Z'?['z']:['x','y','z'],ph=r.ty==='Z'?['A(X²-Y²)']:r.ty==='P'?['cos(T)','sin(T)','T/4']:['sin(V)cos(U)','sin(V)sin(U)','cos(V)'];
      return`<div class="d3f"><button class="dot" type="button" style="color:${col}" data-on="${k}" aria-pressed="${!!r.on}" title="${tt('Bật, tắt','Show or hide','显示或隐藏')}" aria-label="${tt('Bật, tắt hàng','Toggle row','切换第')} ${k+1}"></button>
        <select data-ty="${k}" aria-label="${tt('Loại hàng','Row type','类型')} ${k+1}">${T3.map(([v,l])=>`<option value="${v}"${v===r.ty?' selected':''}>${typeof l==='function'?l():l}</option>`).join('')}</select>
        <div class="ins">${L.map((l,i)=>`<div class="in"><span>${l} =</span>${inp(r.s[i]||'',ph[i],`data-k="${k}" data-i="${i}"`,l+' '+(k+1))}</div>`).join('')}</div><button class="del" type="button" data-del="${k}" title="${tt('Xóa','Delete','删除')}" aria-label="${tt('Xóa hàng','Delete row','删除第')} ${k+1}">×</button>
        <div class="d3er">${E(r.e||'')}</div></div>`}).join('');
    box.querySelector('.d3cn').innerHTML=''}
  function gsBar(){const w=box.querySelector('.d3gs');if(!w)return;w.hidden=U.tab!=='2';if(U.tab!=='2')return;const L=gsFns(),opt=sel=>L.map(o=>`<option value="${o.i}"${o.i===sel?' selected':''}>Y${o.i+1}</option>`).join('');
    const B=[['root','ROOT',tt('Nghiệm (giao với trục hoành)','Roots','零点')],['max','MAX',tt('Cực đại','Local maximum','极大值')],['min','MIN',tt('Cực tiểu','Local minimum','极小值')],['yicpt','Y-ICPT',tt('Giao với trục tung','y-intercept','与 y 轴交点')],['isct','ISCT',tt('Giao điểm hai đồ thị','Intersection of two graphs','两图像交点')],['ix','∫dx',tt('Tích phân xác định','Definite integral','定积分')]];
    w.innerHTML=`<b>G-Solv</b><select data-gsf="1" aria-label="${tt('Đồ thị để G-Solv','Graph for G-Solv','G-Solv 所用图像')}"${L.length?'':' disabled'}>${opt(gs?gs.f1:L[0]&&L[0].i)}</select>`+B.map(b=>`<button class="d3bt${gs&&gs.kind===b[0]?' on':''}" type="button" data-gs="${b[0]}" title="${b[2]}" aria-pressed="${!!(gs&&gs.kind===b[0])}"${L.length?'':' disabled'}>${b[1]}</button>`).join('')+
      (gs&&gs.kind==='isct'?`<select data-gsf="2" aria-label="${tt('Đồ thị thứ hai','Second graph','第二个图像')}">${opt(gs.f2)}</select>`:'')+
      (gs&&gs.kind==='ix'?`<label>Lower <input type="number" data-gsl="lo" value="${gs.lo}" step="any"></label><label>Upper <input type="number" data-gsl="hi" value="${gs.hi}" step="any"></label>`:'')+`<div class="d3gsr" role="status" aria-live="polite"></div>`;gsText()}
  const num=(k,v,lab,stp)=>`<label for="d3n${k}">${lab}</label><input id="d3n${k}" type="number" step="${stp||'any'}" data-n="${k}" value="${+(+v).toPrecision(8)}">`;
  function vwShow(){if(!box||U.tab!=='2')return;const V=st().vw;box.querySelectorAll('.d3set input[data-n]').forEach(i=>{if(document.activeElement!==i&&i.dataset.n in V)i.value=+(+V[i.dataset.n]).toPrecision(6)})}
  function domShow(){if(!box||U.tab!=='3')return;const D=U.d3;box.querySelectorAll('.d3set input[data-n]').forEach(i=>{if(document.activeElement!==i)i.value=+(+D[i.dataset.n]).toPrecision(6)})}
  function setBox(){const w=box.querySelector('.d3setw');
    if(U.tab==='2'){const V=st().vw,S=st(),tp=S.fns.some(f=>f.on&&used(f)&&(fty(f)==='r'||fty(f)==='P'));
      w.innerHTML=`<h4>V-Window<span class="sp"></span><button class="d3bt" type="button" data-vw="F1" title="INIT">INIT</button><button class="d3bt" type="button" data-vw="F2" title="TRIG">TRIG</button><button class="d3bt" type="button" data-vw="F3" title="STD">STD</button></h4>
        <div class="d3set">${num('xmin',V.xmin,'Xmin')}${num('xmax',V.xmax,'max')}${num('ymin',V.ymin,'Ymin')}${num('ymax',V.ymax,'max')}${tp?num('tmin',V.tmin,'Tθmin')+num('tmax',V.tmax,'max')+num('tptch',V.tptch,'ptch'):''}</div>
        <div class="d3opt"><label><input type="checkbox" data-o="sq"${U.sq?' checked':''}>${tt('Hai trục cùng tỉ lệ (1:1)','Equal axis scale (1:1)','两轴等比例 (1:1)')}</label><label><input type="checkbox" data-o="grid"${U.grid?' checked':''}>${tt('Lưới','Grid','网格')}</label>
        <label>${tt('Góc','Angle','角度')} <select data-o="angle" aria-label="${tt('Đơn vị góc','Angle unit','角度单位')}">${['Rad','Deg','Gra'].map(a=>`<option${a===S.angle?' selected':''}>${a}</option>`).join('')}</select></label></div>`}
    else{const D=U.d3,hasP=D.rows.some(r=>r.ty==='P'),hasS=D.rows.some(r=>r.ty==='S');
      w.innerHTML=`<h4>${tt('Miền vẽ','Domain','绘图范围')}</h4><div class="d3set">${num('x0',D.x0,'x min')}${num('x1',D.x1,'max')}${num('y0',D.y0,'y min')}${num('y1',D.y1,'max')}${num('z0',D.z0,'z min')}${num('z1',D.z1,'max')}
        ${hasP?num('t0',D.t0,'T min')+num('t1',D.t1,'max'):''}${hasS?num('u0',D.u0,'U min')+num('u1',D.u1,'max')+num('v0',D.v0,'V min')+num('v1',D.v1,'max'):''}</div>
        <div class="d3opt"><label><input type="checkbox" data-o="za"${D.za?' checked':''}>${tt('Tự khớp trục z khi đổi công thức','Fit z range when formulas change','公式变化时自动适配 z 范围')}</label><label><input type="checkbox" data-o="mesh"${D.mesh?' checked':''}>${tt('Đường lưới','Mesh lines','网格线')}</label><label><input type="checkbox" data-o="box"${D.box?' checked':''}>${tt('Hộp bao và trục','Box and axes','边框和坐标轴')}</label>
        <label>${tt('Màu','Colour','颜色')} <select data-o="cm" aria-label="${tt('Cách tô màu','Colouring','着色方式')}"><option value="tu"${D.cm==='tu'?' selected':''}>${tt('Tự động','Auto','自动')}</option><option value="cao"${D.cm==='cao'?' selected':''}>${tt('Theo độ cao','By height','按高度')}</option><option value="mat"${D.cm==='mat'?' selected':''}>${tt('Theo từng mặt','Per surface','按曲面')}</option></select></label>
        <label>${tt('Góc','Angle','角度')} <select data-o="angle" aria-label="${tt('Đơn vị góc','Angle unit','角度单位')}">${['Rad','Deg','Gra'].map(a=>`<option${a===st().angle?' selected':''}>${a}</option>`).join('')}</select></label></div>`}}
  const HELP=()=>tt(`<h3>Đồ thị màn hình lớn</h3><ul>
<li><b>2D là màn hình lớn của máy fx-9860GIII</b>: cùng danh sách Y1, Y2…, cùng bộ nhớ A đến Z, cùng V-Window. Trên máy bấm <b>⤢ Lớn</b> để mang GRAPH, DYNA, CONICS sang đây.</li>
<li>Gõ như trên máy: <code>Asin(BX)+C</code>, <code>X²-2X</code>, <code>√(X)</code>, <code>|X|</code>, <code>e^(X)</code>, <code>log(X)</code>, <code>ln(X)</code>, <code>π</code>. Chữ thường cũng được.</li>
<li>Chọn kiểu ở ô TYPE: <code>Y=</code>, <code>r=</code> (biến θ, gõ x cũng ra θ), <code>Parm</code> (biến T), <code>X=</code> (biến Y), miền <code>Y&gt;</code>, <code>Y&lt;</code>, <code>Y≥</code>, <code>Y≤</code>. Parm không chứa T là một điểm, ví dụ Xt = A, Yt = A².</li>
<li><b>Thanh trượt</b>: mọi chữ A đến Z còn lại là tham số. Kéo để đổi, sửa min, max, bước; bấm ▶ để tự chạy (như DYNA).</li>
<li><b>G-Solv</b>: ROOT, MAX, MIN, Y-ICPT, ISCT, ∫dx tính trong khung đang nhìn, kết quả chạy theo thanh trượt. Bấm vào đường cong để xem tọa độ.</li>
<li><b>3D</b>: <code>z = A(X²-Y²)</code>; đường cong theo T; mặt tham số theo U, V; tối đa 3 mặt. Kéo để xoay, cuộn hoặc chụm hai ngón để thu phóng.</li>
<li>Bàn phím: bấm vào hình rồi dùng mũi tên (dời hoặc xoay), <code>+</code> <code>−</code> (thu phóng), <code>0</code> (về mặc định). Esc để đóng.</li>
<li>Lượng giác tính theo đơn vị góc đang chọn (Rad, Deg, Gra), như SET UP của máy.</li></ul>`,
`<h3>Big-screen graphs</h3><ul>
<li><b>2D is the big screen of the fx-9860GIII</b>: same Y1, Y2… list, same A to Z memories, same V-Window. On the calculator press <b>⤢ Big</b> to bring GRAPH, DYNA, CONICS here.</li>
<li>Type as on the calculator: <code>Asin(BX)+C</code>, <code>X²-2X</code>, <code>√(X)</code>, <code>|X|</code>, <code>e^(X)</code>, <code>log(X)</code>, <code>ln(X)</code>, <code>π</code>. Lower case works too.</li>
<li>Pick a TYPE: <code>Y=</code>, <code>r=</code> (variable θ; typing x gives θ), <code>Parm</code> (variable T), <code>X=</code> (variable Y), regions <code>Y&gt;</code>, <code>Y&lt;</code>, <code>Y≥</code>, <code>Y≤</code>. A Parm without T is a point, e.g. Xt = A, Yt = A².</li>
<li><b>Sliders</b>: every other letter A to Z is a parameter. Drag it, edit min, max, step; press ▶ to animate (like DYNA).</li>
<li><b>G-Solv</b>: ROOT, MAX, MIN, Y-ICPT, ISCT, ∫dx work on the visible window and follow the sliders. Click a curve to read coordinates.</li>
<li><b>3D</b>: <code>z = A(X²-Y²)</code>; curves in T; parametric surfaces in U, V; up to 3 surfaces. Drag to rotate, scroll or pinch to zoom.</li>
<li>Keyboard: focus the picture, then arrows (pan or rotate), <code>+</code> <code>−</code> (zoom), <code>0</code> (reset). Esc closes.</li>
<li>Trigonometry uses the selected angle unit (Rad, Deg, Gra), as in the calculator SET UP.</li></ul>`,
`<h3>大屏图像</h3><ul>
<li><b>2D 是 fx-9860GIII 的大屏幕</b>：同一个 Y1、Y2… 列表，同一组 A 到 Z 存储器，同一个 V-Window。在计算器上按 <b>⤢ 大屏</b> 可把 GRAPH、DYNA、CONICS 带到这里。</li>
<li>输入方式与计算器相同：<code>Asin(BX)+C</code>、<code>X²-2X</code>、<code>√(X)</code>、<code>|X|</code>、<code>e^(X)</code>、<code>log(X)</code>、<code>ln(X)</code>、<code>π</code>。小写也可以。</li>
<li>在 TYPE 中选择：<code>Y=</code>、<code>r=</code>（变量 θ，输入 x 即 θ）、<code>Parm</code>（变量 T）、<code>X=</code>（变量 Y）、区域 <code>Y&gt;</code>、<code>Y&lt;</code>、<code>Y≥</code>、<code>Y≤</code>。不含 T 的 Parm 是一个点，例如 Xt = A，Yt = A²。</li>
<li><b>滑块</b>：其余字母 A 到 Z 都是参数。拖动改变数值，可改 min、max、步长；按 ▶ 自动变化（同 DYNA）。</li>
<li><b>G-Solv</b>：ROOT、MAX、MIN、Y-ICPT、ISCT、∫dx 在当前窗口内计算，结果随滑块变化。点击曲线查看坐标。</li>
<li><b>3D</b>：<code>z = A(X²-Y²)</code>；以 T 为参数的曲线；以 U、V 为参数的曲面；最多 3 个曲面。拖动旋转，滚轮或双指缩放。</li>
<li>键盘：先聚焦图像，再用方向键（平移或旋转）、<code>+</code> <code>−</code>（缩放）、<code>0</code>（复位）。Esc 关闭。</li>
<li>三角函数按所选角度单位（Rad、Deg、Gra）计算，与计算器 SET UP 相同。</li></ul>`);
  function build(){const h=box.querySelector('.d3help'),ho=h&&!h.hidden;
    box.setAttribute('aria-label',tt('Đồ thị màn hình lớn 2D và 3D','Big-screen 2D and 3D graphs','二维和三维大屏图像'));
    box.innerHTML=`<div class="d3h"><b class="t">${tt('Đồ thị màn hình lớn','Big-screen graphs','大屏图像')}</b><div class="d3tabs" role="tablist"><button type="button" role="tab" data-tab="2" aria-selected="${U.tab==='2'}">2D</button><button type="button" role="tab" data-tab="3" aria-selected="${U.tab==='3'}">3D</button></div>
      <span class="d3msg" role="status" aria-live="polite"></span><span class="sp"></span>
      <button class="d3bt" type="button" data-a="giay" title="${tt('Đưa hình đang xem (kèm công thức, tham số) xuống giấy nháp; chọn, dời, xóa, in như nét bút','Put the current picture (with formulas and parameters) onto the scratch paper','把当前图像（含公式和参数）放到草稿纸上')}">${tt('Lên giấy nháp','To scratch paper','放到草稿纸')}</button><button class="d3bt" type="button" data-a="png" title="${tt('Tải hình đang xem về máy dạng PNG','Download the current picture as PNG','把当前图像下载为 PNG')}">PNG</button><button class="d3bt" type="button" data-a="link" title="${tt('Chia sẻ đồ thị này bằng liên kết hoặc mã QR; người nhận mở là thấy đúng đồ thị','Share this graph by link or QR code','用链接或二维码分享此图像')}">${tt('Chia sẻ, QR','Share, QR','分享、二维码')}</button>
      <button class="d3bt" type="button" data-a="help" aria-expanded="${!!ho}" title="${tt('Trợ giúp','Help','帮助')}" aria-label="${tt('Trợ giúp','Help','帮助')}">?</button><button class="d3bt x" type="button" data-a="close" title="${tt('Đóng (Esc)','Close (Esc)','关闭 (Esc)')}" aria-label="${tt('Đóng','Close','关闭')}">×</button></div>
      <div class="d3b"><div class="d3side"><h4>${U.tab==='2'?tt('Hàm số (GRAPH của fx-9860GIII)','Functions (fx-9860GIII GRAPH)','函数（fx-9860GIII 的 GRAPH）'):tt('Mặt, đường cong, điểm','Surfaces, curves, points','曲面、曲线、点')}</h4>
        <div class="d3rows"></div><div class="d3cn"></div>
        <div class="d3add"><button class="d3bt" type="button" data-a="add">+ ${U.tab==='2'?tt('Thêm hàm','Add function','添加函数'):tt('Thêm hàng','Add row','添加一行')}</button>${U.tab==='2'?`<button class="d3bt" type="button" data-a="cn">+ CONICS</button>`:''}
          ${(U.tab==='2'?[['Asin(BX)+C','Y'],['AX²+BX+C','Y'],['2cos(3θ)','r'],['Y²-1','X'],['X²-2','Y>']]:[['Asin(X)cos(Y)','Z'],['A(X²-Y²)','Z'],['√(25-X²-Y²)','Z'],[tt('lò xo','helix','螺旋线'),'P'],[tt('mặt cầu','sphere','球面'),'S']]).map(m=>`<button class="d3bt" type="button" data-mau="${E(m[0])}" data-mty="${m[1]}">${E(m[0])}</button>`).join('')}</div>
        <h4>${tt('Thanh trượt tham số','Parameter sliders','参数滑块')}</h4><div class="d3sls"></div><div class="d3setw"></div></div>
      <div class="d3main"><div class="d3cw"><canvas tabindex="0" role="img" aria-label="${tt('Hình vẽ đồ thị. Mũi tên để dời hoặc xoay, + − để thu phóng, 0 về mặc định.','Graph picture. Arrows pan or rotate, + − zoom, 0 resets.','图像。方向键平移或旋转，+ − 缩放，0 复位。')}"></canvas>
        <div class="d3tl"><button type="button" data-a="zin" title="${tt('Phóng to','Zoom in','放大')}" aria-label="${tt('Phóng to','Zoom in','放大')}">+</button><button type="button" data-a="zout" title="${tt('Thu nhỏ','Zoom out','缩小')}" aria-label="${tt('Thu nhỏ','Zoom out','缩小')}">−</button><button type="button" data-a="home" title="${tt('Về khung mặc định','Reset view','恢复默认视图')}" aria-label="${tt('Về khung mặc định','Reset view','恢复默认视图')}">⌂</button>${U.tab==='3'?`<button type="button" data-a="fitz" title="${tt('Khớp trục z với mặt đang vẽ','Fit z range to the surfaces','使 z 范围适配曲面')}" aria-label="${tt('Khớp trục z','Fit z','适配 z')}">⤢</button>`:''}</div>
        <div class="d3hint">${U.tab==='2'?tt('Kéo để dời · cuộn hoặc chụm hai ngón để thu phóng · bấm vào đường cong để xem tọa độ','Drag to pan · scroll or pinch to zoom · click a curve for coordinates','拖动平移 · 滚轮或双指缩放 · 点击曲线查看坐标'):tt('Kéo để xoay · cuộn hoặc chụm hai ngón để thu phóng','Drag to rotate · scroll or pinch to zoom','拖动旋转 · 滚轮或双指缩放')}</div></div>
        <div class="d3gs"></div></div></div><div class="d3help"${ho?'':' hidden'}>${HELP()}</div>`;
    cv=box.querySelector('canvas');cx=cv.getContext('2d');bindCv();new ResizeObserver(()=>{if(box.hidden)return;if(U.tab==='2'&&U.sq){size();square();vwShow()}need()}).observe(cv.parentNode);
    if(U.tab==='2'){if(![...SHOW].length){const S=st();S.fns.forEach((f,k)=>{if(used(f))SHOW.add(k)});if(!SHOW.size)SHOW.add(0)}rows2()}else{U.d3.rows.forEach(comp3);rows3();gsBar()}
    slKey='';sliders();setBox();need()}
  /* ---------- thao tác trên hình: kéo, chụm hai ngón, cuộn, bàn phím ---------- */
  function bindCv(){const P=new Map();let d=null;
    cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(x){}P.set(e.pointerId,[e.offsetX,e.offsetY]);d={x:e.offsetX,y:e.offsetY,mv:false,dist:null};const h=box.querySelector('.d3hint');if(h)h.classList.add('off')});
    cv.addEventListener('pointermove',e=>{if(!d||!P.has(e.pointerId))return;const o=P.get(e.pointerId);P.set(e.pointerId,[e.offsetX,e.offsetY]);
      if(P.size>1){const[a,b]=[...P.values()],di=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d.dist&&di>0){const k=di/d.dist;if(U.tab==='2')zoom2(k,(a[0]+b[0])/2,(a[1]+b[1])/2);else{U.d3.zm=clamp(U.d3.zm*k,.3,6);quick();need()}}d.dist=di;d.mv=true;return}
      const dx=e.offsetX-o[0],dy=e.offsetY-o[1];if(!d.mv&&Math.hypot(e.offsetX-d.x,e.offsetY-d.y)<4){P.set(e.pointerId,o);return}d.mv=true;
      if(U.tab==='2')pan2(dx,dy);else{U.d3.yaw+=dx*.01;U.d3.pit=clamp(U.d3.pit+dy*.01,-1.5,1.5);quick();need()}});
    const end=e=>{P.delete(e.pointerId);if(!d)return;if(!P.size){if(!d.mv&&U.tab==='2')pick2(e.offsetX,e.offsetY);d=null}else d.dist=null};
    cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
    cv.addEventListener('wheel',e=>{e.preventDefault();const k=Math.exp(-e.deltaY*.0015);if(U.tab==='2')zoom2(k,e.offsetX,e.offsetY);else{U.d3.zm=clamp(U.d3.zm*k,.3,6);quick();need()}},{passive:false});
}
  function cvKey(e){const k=e.key,m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];
    if(m){e.preventDefault();if(U.tab==='2')pan2(-m[0]*W*.08,-m[1]*H*.08);else{U.d3.yaw+=m[0]*.1;U.d3.pit=clamp(U.d3.pit+m[1]*.1,-1.5,1.5);quick();need()}return}
    if(k==='+'||k==='='){e.preventDefault();zoomBtn(1.25)}else if(k==='-'||k==='_'||k==='−'){e.preventDefault();zoomBtn(.8)}else if(k==='0'||k==='Home'){e.preventDefault();home()}}
  function zoomBtn(k){if(U.tab==='2')zoom2(k);else{U.d3.zm=clamp(U.d3.zm*k,.3,6);need()}}
  function home(){if(U.tab==='2'){g().vwinKey('F1');if(U.sq){size();square()}sel=null;vwShow()}else{Object.assign(U.d3,{yaw:-0.6,pit:0.45,zm:1})}need()}
  function refocus(q){const el=box.querySelector(q);if(el){el.focus();try{const n=el.value.length;el.setSelectionRange(n,n)}catch(e){}}}
  function addRow(text,ty){if(U.tab==='2'){const S=st();let k=S.fns.findIndex((f,i)=>!used(f)&&(text!=null||!SHOW.has(i)));if(k<0)return msg(tt('Đã đủ 20 hàm (Y1 đến Y20).','All 20 functions (Y1 to Y20) are in use.','20 个函数 (Y1 到 Y20) 已用完。'));
      const f=S.fns[k]={t:[],on:true};if(ty){if(ty.length>1){f.ty='Y';f.iq=ty[1]}else if(ty!=='Y'){f.ty=ty;if(ty==='P')f.t2=[]}}delete RAW[k+'t'];delete RAW[k+'t2'];SHOW.add(k);if(text!=null)setRow(k,'t',text);pv++;rows2();sliders();setBox();need();if(text==null)refocus(`.d3rows input[data-k="${k}"]`)}
    else{const D=U.d3;if(D.rows.length>=6)return msg(tt('Tối đa 6 hàng.','At most 6 rows.','最多 6 行。'));const t=ty||'Z';if(t!=='P'&&nSurf()>=3)return msg(tt('Tối đa 3 mặt cùng lúc.','At most 3 surfaces at a time.','最多同时 3 个曲面。'));
      const s=t==='P'?(text!=null?['4cos(3T)','4sin(3T)','T-3']:['','','']):t==='S'?(text!=null?['3sin(V)cos(U)','3sin(V)sin(U)','3cos(V)']:['','','']):[text||''];const r={ty:t,s,on:true};D.rows.push(r);comp3(r);pv++;fitZ=true;rows3();sliders();setBox();need();if(text==null)refocus(`.d3rows input[data-k="${D.rows.length-1}"]`)}}
  function bind(){
    box.addEventListener('input',e=>{const t=e.target,d=t.dataset;
      if(t.matches('.d3rows input[type=text]')){const k=+d.k;if(U.tab==='2'){const ch=setRow(k,d.f,t.value);pv++;if(ch){rows2();refocus(`.d3rows input[data-k="${k}"][data-f="${d.f}"]`)}else{const er=t.closest('.d3f').querySelector('.d3er');er.textContent=ERR[k+'t']||ERR[k+'t2']||'';gsBar()}}
        else{const r=U.d3.rows[k];r.s[+d.i]=t.value;comp3(r);pv++;fitZ=true;t.closest('.d3f').querySelector('.d3er').textContent=r.e||''}
        sliders();if(U.tab==='2'&&/^[rP]$/.test(fty(st().fns[k]))!==!!box.querySelector('#d3ntmin'))setBox();need();return}
      const sl=t.closest('.d3sl');if(sl){const id=sl.dataset.sl,m=meta(id);
        if(t.classList.contains('d3r')){const v=+t.value;if(PLAY.has(id))PLAY.get(id).pos=v;setV(id,v);const n=sl.querySelector('.d3v');n.value=v;quick();return}
        if(t.classList.contains('d3v')){const v=parseFloat(t.value);if(!isFinite(v))return;if(v<m.min){m.min=v;sl.querySelector('[data-m=min]').value=v;sl.querySelector('.d3r').min=v}if(v>m.max){m.max=v;sl.querySelector('[data-m=max]').value=v;sl.querySelector('.d3r').max=v}setV(id,v);sl.querySelector('.d3r').value=v;dyPush(id);return}
        if(d.m){const v=parseFloat(t.value);if(!isFinite(v)||(d.m==='step'&&!(v>0)))return;m[d.m]=v;if(m.max>m.min){const r=sl.querySelector('.d3r');r.min=m.min;r.max=m.max;r.step=m.step;sl.querySelector('.d3v').step=m.step;const c=clamp(getV(id),m.min,m.max);if(c!==getV(id))setV(id,c);r.value=getV(id);dyPush(id);keep()}return}}
      if(d.n){const v=parseFloat(t.value);if(!isFinite(v))return;if(U.tab==='2'){const V=st().vw,o=V[d.n];V[d.n]=v;if(!(V.xmax>V.xmin)||!(V.ymax>V.ymin)||(d.n==='tptch'&&!(v>0))){V[d.n]=o;return}if(/^[xy]/.test(d.n)&&U.sq){U.sq=false;const c=box.querySelector('[data-o=sq]');if(c)c.checked=false}}
        else{const D=U.d3,o=D[d.n];D[d.n]=v;if(!(D.x1>D.x0)||!(D.y1>D.y0)||!(D.z1>D.z0)||!(D.t1>D.t0)||!(D.u1>D.u0)||!(D.v1>D.v0)){D[d.n]=o;return}if(d.n[0]==='z'){if(D.za){D.za=false;const c=box.querySelector('[data-o=za]');if(c)c.checked=false}}else fitZ=true}
        need();return}
      if(d.gsl&&gs){const v=parseFloat(t.value);if(isFinite(v)){gs[d.gsl]=v;need()}}});
    box.addEventListener('change',e=>{const t=e.target,d=t.dataset;
      if(d.ty!=null){const k=+d.ty;if(U.tab==='2'){const f=st().fns[k],v=t.value;if(v.length>1){f.ty='Y';f.iq=v[1]}else{f.ty=v;delete f.iq;if(v==='P')f.t2=f.t2||[]}
          for(const fld of['t','t2']){const s=RAW[k+fld]??show(f[fld]);if(s&&(fld==='t'||v==='P'))setRow(k,fld,s.replace(/[θ]/g,'x'))}pv++;rows2();sliders();setBox();need()}
        else{const r=U.d3.rows[k],v=t.value;if(v!=='P'&&r.ty==='P'&&nSurf()>=3){t.value=r.ty;return msg(tt('Tối đa 3 mặt cùng lúc.','At most 3 surfaces at a time.','最多同时 3 个曲面。'))}r.ty=v;r.s=v==='Z'?[r.s[v==='Z'&&r.s.length>1?2:0]||'']:[r.s[0]||'',r.s[1]||'',r.s[2]||''];comp3(r);pv++;fitZ=true;rows3();sliders();setBox();need()}return}
      if(d.cnsel){st().cn.sel=+t.value;slKey='';sliders();need();return}
      if(d.gsf&&gs){gs[d.gsf==='1'?'f1':'f2']=+t.value;need();return}if(d.gsf){return}
      if(d.o){const D=U.d3;if(d.o==='angle'){st().angle=t.value;pv++;fitZ=true}else if(d.o==='sq'){U.sq=t.checked;if(U.sq){size();square();vwShow()}}else if(d.o==='grid')U.grid=t.checked;else if(d.o==='cm')D.cm=t.value;else{D[d.o]=t.checked;if(d.o==='za'&&t.checked)fitZ=true}need()}});
    box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
      if(d.tab){if(U.tab!==d.tab){U.tab=d.tab;PLAY.clear();build();box.querySelector(`[data-tab="${d.tab}"]`).focus()}return}
      if(d.a==='close')return close();if(d.a==='help'){const h=box.querySelector('.d3help');h.hidden=!h.hidden;b.setAttribute('aria-expanded',!h.hidden);return}
      if(d.a==='zin')return zoomBtn(1.25);if(d.a==='zout')return zoomBtn(.8);if(d.a==='home')return home();if(d.a==='fitz'){fitZ=true;const D=U.d3,za=D.za;D.za=true;size();draw3();D.za=za;return need()}
      if(d.a==='png')return png();if(d.a==='giay')return lenGiay();if(d.a==='link')return chiaSe();if(d.a==='add')return addRow();
      if(d.a==='cn'){U.cn=true;rows2();slKey='';sliders();need();return}if(d.cnoff){U.cn=false;rows2();slKey='';sliders();need();return}
      if(d.mau){if(U.tab==='2'){for(const c of['A','B'])if(d.mau.includes(c)&&!U.sl[c]&&st().vars[c]===0)st().vars[c]=1}return addRow(d.mau,d.mty)}
      if(d.on!=null){const k=+d.on,o=U.tab==='2'?st().fns[k]:U.d3.rows[k];o.on=!o.on;b.setAttribute('aria-pressed',!!o.on);pv++;fitZ=true;sliders();if(U.tab==='2'){gsBar();setBox()}need();return}
      if(d.del!=null){const k=+d.del;if(U.tab==='2'){st().fns[k]={t:[],on:true};delete RAW[k+'t'];delete RAW[k+'t2'];delete ERR[k+'t'];delete ERR[k+'t2'];SHOW.delete(k);if(!SHOW.size)SHOW.add(st().fns.findIndex(f=>!used(f)));if(sel&&sel.k===k)sel=null;rows2()}else{U.d3.rows.splice(k,1);MC={};fitZ=true;rows3()}pv++;sliders();setBox();need();return}
      if(d.vw){g().vwinKey(d.vw);if(U.sq&&d.vw!=='F2'){size();square()}else if(U.sq){U.sq=false}setBox();need();return}
      if(d.gs){if(gs&&gs.kind===d.gs)gs=null;else{const V=st().vw,L=gsFns();gs={kind:d.gs,f1:gs?gs.f1:(L[0]?L[0].i:0),f2:gs&&gs.f2!=null?gs.f2:(L[1]?L[1].i:0),res:[],lo:gs&&gs.lo!=null?gs.lo:Math.ceil(V.xmin+(V.xmax-V.xmin)*.3),hi:gs&&gs.hi!=null?gs.hi:Math.floor(V.xmin+(V.xmax-V.xmin)*.7)};if(!(gs.hi>gs.lo)){gs.lo=V.xmin;gs.hi=V.xmax}}gsBar();need();return}
      const p=b.closest('.d3sl');if(p&&b.classList.contains('d3play'))play(p.dataset.sl,!PLAY.has(p.dataset.sl))});
    /* bắt phím ở tầng cửa sổ, trước các bộ nghe phím của máy tính bên dưới: phím gõ trong khung này không lọt xuống máy; ô nhập, thanh trượt, nút vẫn nhận phím như thường */
    addEventListener('keydown',e=>{if(!box||box.hidden)return;const inside=box.contains(e.target);if(!inside&&e.target!==document.body&&e.target!==document.documentElement)return;
      if(e.key==='Escape'){if(document.querySelector('.casdlg,.g9dlg'))return;e.stopPropagation();e.preventDefault();const h=box.querySelector('.d3help');if(h&&!h.hidden){h.hidden=true;return}return close()}
      if(!inside||e.ctrlKey||e.metaKey||e.altKey)return;e.stopPropagation();if(e.target===cv)cvKey(e)},true);
    document.addEventListener('isa-lang',()=>{if(box&&!box.hidden)build()})}

  /* ---------- lưu trạng thái, liên kết, PNG ---------- */
  function snap(){const S=st(),fns=[];S.fns.forEach((f,k)=>{if(used(f)||RAW[k+'t'])fns.push({k,ty:fty(f),iq:f.iq||'',on:!!f.on,s:RAW[k+'t']??show(f.t),s2:fty(f)==='P'?(RAW[k+'t2']??show(f.t2)):''})});
    const vars={};new Set(params2().concat(params3())).forEach(c=>vars[c]=S.vars[c]);const V=S.vw,D=U.d3;
    return{v:1,tab:U.tab,fns,vars,vw:{xmin:V.xmin,xmax:V.xmax,ymin:V.ymin,ymax:V.ymax,tmin:V.tmin,tmax:V.tmax,tptch:V.tptch},angle:S.angle,sq:U.sq,grid:U.grid,sl:U.sl,slc:U.slc,cn:U.cn?{sel:S.cn.sel,co:S.cn.co}:null,d3:Object.assign({},D,{rows:D.rows.map(r=>({ty:r.ty,s:r.s,on:r.on}))})}}
  function load(o,all){if(!o||o.v!==1)return false;const S=st(),fin=v=>typeof v==='number'&&isFinite(v);
    if(o.sl)for(const c in o.sl)if(/^[A-Z]$/.test(c)&&o.sl[c]&&fin(o.sl[c].min)&&fin(o.sl[c].max)&&fin(o.sl[c].step))U.sl[c]={min:o.sl[c].min,max:o.sl[c].max,step:o.sl[c].step};
    if(o.slc)for(const c in o.slc)if(/^[ABCHKR]$/.test(c)&&o.slc[c]&&fin(o.slc[c].min)&&fin(o.slc[c].max)&&fin(o.slc[c].step))U.slc[c]={min:o.slc[c].min,max:o.slc[c].max,step:o.slc[c].step};
    if(o.d3&&Array.isArray(o.d3.rows)){const D=D3_0();for(const k in D)if(k!=='rows'&&typeof o.d3[k]===typeof D[k]&&(typeof D[k]!=='number'||fin(o.d3[k])))D[k]=o.d3[k];
      D.rows=o.d3.rows.slice(0,6).filter(r=>r&&/^[ZPS]$/.test(r.ty)&&Array.isArray(r.s)).map(r=>({ty:r.ty,s:r.s.slice(0,3).map(String),on:r.on!==false}));if(D.x1>D.x0&&D.y1>D.y0&&D.z1>D.z0&&D.t1>D.t0&&D.u1>D.u0&&D.v1>D.v0)U.d3=D}
    if(o.tab==='2'||o.tab==='3')U.tab=o.tab;U.grid=o.grid!==false;
    if(!all)return true;
    /* phần 2D ghi vào bộ nhớ của máy fx-9860GIII */
    if(o.vars)for(const c in o.vars)if(/^[A-Z]$/.test(c)&&fin(o.vars[c]))S.vars[c]=o.vars[c];
    if(['Rad','Deg','Gra'].includes(o.angle))S.angle=o.angle;
    if(o.vw&&['xmin','xmax','ymin','ymax','tmin','tmax','tptch'].every(k=>fin(o.vw[k]))&&o.vw.xmax>o.vw.xmin&&o.vw.ymax>o.vw.ymin)Object.assign(S.vw,o.vw);U.sq=!!o.sq;
    if(Array.isArray(o.fns)){S.fns.forEach((f,k)=>{S.fns[k]={t:[],on:true}});RAW={};ERR={};SHOW=new Set();
      o.fns.forEach(q=>{const k=q&&q.k;if(!(Number.isInteger(k)&&k>=0&&k<20))return;const f=S.fns[k];if(/^[rPX]$/.test(q.ty))f.ty=q.ty;if(q.ty==='P')f.t2=[];if(/^[<>≥≤]$/.test(q.iq||''))f.iq=q.iq;
        setRow(k,'t',String(q.s||''));if(q.ty==='P')setRow(k,'t2',String(q.s2||''));f.on=q.on!==false;SHOW.add(k)})}
    if(o.cn&&Number.isInteger(o.cn.sel)&&o.cn.sel>=0&&o.cn.sel<g().CF.length){U.cn=true;S.cn.sel=o.cn.sel;if(o.cn.co)for(const c of'ABCHKR')if(fin(o.cn.co[c]))S.cn.co[c]=o.cn.co[c]}else U.cn=false;
    return true}
  function keep(){clearTimeout(saveTm);saveTm=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(snap()))}catch(e){}},500)}
  const b64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),unb64=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
  /* 14/12/2026: liên kết đồ thị nén deflate (tiền tố z) cho ngắn, mã QR thưa, dễ quét; dạng cũ (JSON base64, bắt đầu bằng e) vẫn mở được */
  const ub=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),bb=a=>{let t='';for(let i=0;i<a.length;i+=8192)t+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  const nenDT=async o=>{const j=JSON.stringify(o);if(typeof CompressionStream==='undefined')return b64(j);try{return'z'+bb(new Uint8Array(await new Response(new Blob([new TextEncoder().encode(j)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()))}catch(e){return b64(j)}};
  const fromHash=async()=>{const m=/[#&]dt=([A-Za-z0-9_-]+)/.exec(location.hash);if(!m)return null;try{const v=m[1];if(v[0]!=='z')return JSON.parse(unb64(v));
    return JSON.parse(await new Response(new Blob([ub(v.slice(1))]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text())}catch(e){return null}};
  /* 14/12/2026: mở hộp chia sẻ dùng chung (liên kết, mã QR); không nạp được thì chép liên kết như cũ */
  async function chiaSe(){if(typeof MOD==='undefined')return link();const u=location.origin+location.pathname+'#dt='+await nenDT(snap());
    MOD.run('cs',()=>CHIASE.mo({url:u,tieu_de:U.tab==='2'?tt('Chia sẻ đồ thị 2D','Share 2D graph','分享二维图像'):tt('Chia sẻ đồ thị 3D','Share 3D graph','分享三维图像'),mo_ta:tt('Người nhận mở liên kết là thấy đúng các hàm, khung nhìn và giá trị thanh trượt đang có.','The recipient sees the same functions, view window and slider values.','对方打开即可看到相同的函数、视窗和滑块数值。'),ten_tep:'do-thi-qr'})).catch(()=>link())}
  function link(){const u=location.origin+location.pathname+'#dt='+b64(JSON.stringify(snap()));const ok=()=>msg(tt('Đã chép liên kết.','Link copied.','链接已复制。')),alt=()=>{const t=document.createElement('textarea');t.value=u;t.style.cssText='position:fixed;left:-999px';box.appendChild(t);t.select();let r=false;try{r=document.execCommand('copy')}catch(e){}t.remove();if(r)ok();else window.prompt(tt('Chép liên kết này:','Copy this link:','请复制此链接：'),u)};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,alt);else alt();return u}
  function anhCv(k){const c=document.createElement('canvas');c.width=W*k;c.height=H*k;const x=c.getContext('2d');x.setTransform(k,0,0,k,0,0);const sv=sel;try{U.tab==='2'?draw2(x,true):draw3(x,true)}catch(e){}sel=sv;
    /* chú giải: công thức và giá trị tham số */
    const L=[];if(U.tab==='2'){st().fns.forEach((f,i)=>{if(f.on&&f.t.length)L.push([COL[i%COL.length],fty(f)==='P'?`Xt${i+1} = ${show(f.t)};  Yt${i+1} = ${show(f.t2)}`:lab2(f,i)+' '+(f.iq||'=')+' '+show(f.t)])});if(U.cn)L.push(['#111827',g().CF[st().cn.sel][0]])}
    else U.d3.rows.forEach((r,i)=>{if(r.on&&r.ok)L.push([COL[i%COL.length],r.ty==='Z'?'z = '+show(r.t[0]):'('+r.t.map(show).join('; ')+')'])});
    const ps=slIds().map(id=>id.slice(2)+' = '+nf(getV(id))).join(',  ');if(ps)L.push(['#55606f',ps]);
    x.font='13px Consolas,"Courier New",monospace';x.textBaseline='middle';x.textAlign='left';const w=Math.min(W-16,Math.max(0,...L.map(l=>x.measureText(l[1]).width))+30);
    if(L.length){x.fillStyle='rgba(255,255,255,.9)';x.strokeStyle='#c9d0da';x.lineWidth=1;x.beginPath();x.rect(8.5,8.5,w,L.length*19+8);x.fill();x.stroke();L.forEach((l,i)=>{x.fillStyle=l[0];x.fillRect(15,17+i*19,10,10);x.fillStyle='#1c2430';x.fillText(l[1],31,22.5+i*19,w-36)})}
    x.font='11px system-ui,sans-serif';x.fillStyle='#9aa6b8';x.textAlign='right';x.textBaseline='bottom';x.fillText('ISA Calculator · cal.isavietnam.app',W-6,H-4);return c}
  /* 15/12/2026 (góp ý thầy Hoàng): đưa đồ thị 2D, 3D xuống giấy nháp thành một ảnh JPEG, hoàn tác một lần là bỏ */
  function lenGiay(){if(typeof NB==='undefined'||!NB.anh)return msg(tt('Chưa mở được giấy nháp.','Scratch paper is not available.','草稿纸不可用。'));
    const c=anhCv(1.5),u=c.toDataURL('image/jpeg',.86);try{if(window.ISA_CHEDO&&ISA_CHEDO.get()==='dg')ISA_CHEDO.giay(true)}catch(e){}
    const room=NB.anh(u,c.width,c.height);DT3.lastGiay=u.length;
    msg(room?tt('Đã đưa hình xuống giấy nháp. Hoàn tác (Ctrl+Z) nếu muốn bỏ.','Placed on the scratch paper. Undo (Ctrl+Z) to remove.','已放到草稿纸。撤销 (Ctrl+Z) 可删除。'):tt('Tờ đã kín nên hình đặt đè. Hoàn tác, thêm tờ mới rồi đưa lại.','The page is full, so the picture overlaps. Undo, add a page, then try again.','本页已满，图像重叠。撤销后加新页再放。'))}
  function png(){const c=anhCv(2);
    c.toBlob(b=>{if(!b)return;DT3.lastPng=b.size;const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=U.tab==='2'?'do-thi-2d.png':'do-thi-3d.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);msg(tt('Đã xuất ảnh PNG.','PNG exported.','已导出 PNG。'))},'image/png')}

  /* ---------- mở, đóng ---------- */
  function fromG9(app){const S=st();RAW={};ERR={};SHOW=new Set();U.sq=false;U.tab='2';gs=null;sel=null;
    if(app==='dyna'){const D=S.dy,ts=D.fns[D.sel]||[];if(D.scr==='view')G9.act('exit');
      if(ts.length){const s=show(ts);let k=S.fns.findIndex(f=>fty(f)==='Y'&&!f.iq&&show(f.t)===s);if(k<0){k=S.fns.findIndex(f=>!used(f));if(k>=0)S.fns[k]={t:ts.slice(),on:true}}else S.fns[k].on=true;
        if(letters(ts,[]).includes(D.v)&&D.pitch>0&&D.end!==D.start){U.sl[D.v]={min:Math.min(D.start,D.end),max:Math.max(D.start,D.end),step:D.pitch};fromG9.play='v:'+D.v}}}
    if(app==='conics')U.cn=true}
  function open(o){if(window.ISA_KHOA&&ISA_KHOA.cam('dt'))return;/* đang thi khóa mềm mà bài không cho đồ thị thì không mở (10/12/2026) */o=o||{};css();if(!box){box=document.createElement('div');box.className='d3w';box.setAttribute('role','dialog');box.hidden=true;document.body.appendChild(box);bind()}
    /* khổ điện thoại: khung phủ kín màn hình nên ẩn phần trang phía sau (trình duyệt khỏi vẽ lại nó mỗi khung hình) */
    box.hidden=false;document.body.classList.add('d3on');const b=document.getElementById('g3tog');if(b)b.classList.add('on');box.innerHTML=`<div class="d3h"><b class="t">${tt('Đang nạp…','Loading…','正在加载…')}</b></div>`;
    return g().needMath().then(()=>first?fromHash():null).then(hs=>{tkInit();const S=st();
      if(first){first=false;let sv=null;try{sv=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
        if(hs)load(hs,true);else if(sv)load(sv,!o.g9&&!S.fns.some(used));
        if(!hs&&!o.g9&&!o.fx&&!S.fns.some(used)){for(const c of['A','B'])if(S.vars[c]===0)S.vars[c]=1;SHOW.add(0);setRow(0,'t','Asin(BX)+C')}}
      if(o.g9)fromG9(o.g9);if(o.tab)U.tab=o.tab;
      /* o.fx: hàm có tham số chuyển từ khung đồ thị nhỏ (15/12/2026); tham số chưa có giá trị thì đặt 1 để thấy ngay đồ thị */
      build();if(U.tab==='2'&&U.sq){size();square();vwShow()}pv++;fitZ=true;need();
      if(fromG9.play){const id=fromG9.play;fromG9.play=null;sliders(true);play(id,true)}
      const c=box.querySelector('canvas');if(c&&!o.nofocus)c.focus({preventScroll:true});
      if(o.fx&&U.tab==='2')requestAnimationFrame(()=>{const S=st();for(const c of new Set(o.fx.match(/[A-WYZ]/g)||[]))if(S.vars[c]===0)S.vars[c]=1;addRow(o.fx,'Y')})},()=>{box.hidden=true;document.body.classList.remove('d3on');if(window.dlg)dlg('<h3>'+tt('Chưa tải được','Could not load','无法加载')+'</h3><p>math.js</p>',[[tt('Đóng','Close','关闭')]])})}
  function close(){if(!box)return;box.hidden=true;document.body.classList.remove('d3on');PLAY.clear();const b=document.getElementById('g3tog');if(b){b.classList.remove('on');b.focus()}try{localStorage.setItem(KEY,JSON.stringify(snap()))}catch(e){}g().draw()}
  function init(){const b=document.getElementById('g3tog');if(b)b.onclick=()=>box&&!box.hidden?close():open();if(/[#&]dt=/.test(location.hash))setTimeout(()=>open({nofocus:true}),300)}
  /* đo thời gian từng khung để chỉnh lưới 3D */
  {const d0=draw3;draw3=function(c,noSize){const t=performance.now();d0(c,noSize);if(!noSize)tune(performance.now()-t)}}
  return{init,open,close,lex,get stat(){return Object.assign({fast,NH,NL,hiMs},STAT)},get state(){return U},snap,link}})();
DT3.init();
