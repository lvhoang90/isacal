# Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
# -*- coding: utf-8 -*-
"""Sinh các trang nội dung tĩnh (SEO) cho ISA Calculator, https://cal.isavietnam.app.

Chạy: python tao_trang_seo.py
Kết quả: 6 tệp .html, sitemap.xml, robots.txt nằm cùng thư mục này.
Triển khai: chép các tệp đó vào gốc thư mục triển khai Vercel (cùng index.html).
Vercel bật cleanUrls nên /gia-lap-may-tinh-580vn-x trả về gia-lap-may-tinh-580vn-x.html.

Số liệu lấy từ app (2026-12_may-tinh-cam-tay-gia-lap_v1.html), README.md và kiem-thu/BAO-CAO-*.md,
đếm lại trên app ngày 09/12/2026. Câu hỏi thường gặp hiện trên trang và trong JSON-LD lấy từ cùng một danh sách.
"""
import json, html, os, re
from datetime import date

GOC = 'https://cal.isavietnam.app'
NGAY = '2026-12-09'
NGAY_VN = '09/12/2026'
TAC_GIA = 'NCS. ThS. Lương Việt Hoàng'
DON_VI = 'Viện ISA'
DIR = os.path.dirname(os.path.abspath(__file__))
# Trang đích từng công cụ (14/12/2026): sinh bởi tao_trang_cong_cu.py; ở đây chỉ lấy danh sách để ghi sitemap và liên kết liên quan
from tao_trang_cong_cu import DS as _DS_CC, LIEN_QUAN_GT as LIEN_QUAN_CC
CONG_CU = {x['slug']: x for x in _DS_CC}

TRANG = []  # (slug, nhãn menu)
# Trang viết tay, không sinh từ tệp này nhưng có trong menu, chân trang, trang liên quan, sitemap (11/12/2026)
NGOAI = [dict(slug='isacal-990', menu='ISACAL 990VN PLUS', ngay='2026-12-11',
              mo_ta='Máy tính CAS giả lập của Viện ISA cho đại học và nghiên cứu: tính ký hiệu, 1000 chữ số, nhận dạng hằng số, tích phân suy rộng, chuỗi vô hạn, đồ thị 2D và 3D.'),
         # sinh bởi tao_thu_vien_cau_hoi.py (14/12/2026); các trang câu nằm trong sitemap-cau-hoi.xml
         dict(slug='thu-vien-cau-hoi', menu='Thư viện câu hỏi', ngay='2026-12-14',
              mo_ta='2.400 câu hỏi Toán, Vật lí, Hóa học, Sinh học lớp 10 đến 12 do Viện ISA biên soạn theo Chương trình 2018, mỗi câu có đáp án, lời giải và làm thử trong ứng dụng.')]
NGOAI_SITEMAP = ['en/isacal-990', 'giai-dau-2026', 'giai-dau-2026-h3', 'giai-dau-2026-de-thi-h1-h2', 'giai-dau-2026-de-thi-h3', 'giai-dau-2026-h8', 'giai-dau-2026-de-thi-h8', 'giai-dau-2026-h4', 'giai-dau-2026-de-thi-h4', 'giai-dau-2026-h6', 'giai-dau-2026-de-thi-h6', 'giai-dau-2026-h5', 'giai-dau-2026-h7', 'giai-dau-2026-h9', 'giai-dau-2026-h10', 'giai-dau-2026-h11', 'giai-dau-2026-h12', 'giai-dau-2026-all-stars', 'giai-dau-2026-tong-sap']  # bản tiếng Anh, chỉ thêm vào sitemap


def e(s):
    return html.escape(s, quote=True)


def bo_the(s):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', s)).strip()


CSS = r"""
:root{--xanh:#1f5fae;--la:#2e8b57;--cam:#d9822b;--chu:#1c2430;--nhat:#5b6676;--vien:#d6dce4;--nen:#f5f7fa}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;color:var(--chu);background:#fff;font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
a{color:var(--xanh)}
.dau{background:linear-gradient(120deg,#1f5fae,#2e8b57);color:#fff}
.thanh{max-width:1120px;margin:0 auto;padding:10px 20px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.logo{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:700;font-size:19px}
.logo svg{width:32px;height:32px}
.menu{display:flex;gap:4px;flex-wrap:wrap;margin-left:auto}
.menu a{color:#fff;text-decoration:none;font-size:14px;padding:6px 10px;border-radius:6px;opacity:.92}
.menu a:hover,.menu a[aria-current]{background:rgba(255,255,255,.18);opacity:1}
.bia{max-width:1120px;margin:0 auto;padding:34px 20px 40px}
.bia h1{font-size:clamp(28px,4vw,42px);line-height:1.2;margin:6px 0 14px}
.bia p.mo{font-size:19px;max-width:820px;margin:0 0 22px;opacity:.96}
.vet{font-size:14px;opacity:.9}
.vet a{color:#fff}
.nut{display:inline-flex;align-items:center;gap:8px;background:var(--cam);color:#fff;text-decoration:none;font-weight:700;padding:13px 22px;border-radius:10px;font-size:17px;box-shadow:0 3px 10px rgba(0,0,0,.18)}
.nut:hover{background:#c46f1c}
.nut.phu{background:rgba(255,255,255,.16);box-shadow:none;border:1px solid rgba(255,255,255,.6)}
.nhan{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0 0}
.nhan span{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.4);border-radius:99px;padding:3px 12px;font-size:14px}
main{max-width:1120px;margin:0 auto;padding:10px 20px 40px}
section{margin:38px 0}
h2{font-size:27px;line-height:1.25;margin:0 0 14px;color:var(--xanh)}
h3{font-size:19px;margin:0 0 6px}
.luoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.the{border:1px solid var(--vien);border-radius:12px;padding:16px 18px;background:#fff}
.the p{margin:0}
.the.la{border-left:4px solid var(--la)}
.buoc{counter-reset:b;list-style:none;padding:0;margin:0}
.buoc li{counter-increment:b;position:relative;padding:4px 0 12px 48px}
.buoc li::before{content:counter(b);position:absolute;left:0;top:2px;width:34px;height:34px;border-radius:50%;background:var(--xanh);color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center}
table{border-collapse:collapse;width:100%;font-size:16px}
th,td{border:1px solid var(--vien);padding:8px 12px;text-align:left;vertical-align:top}
th{background:var(--nen);width:32%;font-weight:600}
.bang{overflow-x:auto}
details{border:1px solid var(--vien);border-radius:10px;padding:0 16px;margin:0 0 10px;background:#fff}
summary{cursor:pointer;font-weight:600;padding:12px 0;list-style-position:outside}
details p{margin:0 0 14px}
.luu{background:#fff8ef;border:1px solid #f0d2ad;border-radius:10px;padding:12px 16px}
.luu p{margin:4px 0}
.keu{background:var(--nen);border-radius:14px;padding:24px;display:flex;gap:18px;align-items:center;flex-wrap:wrap;justify-content:space-between}
.keu p{margin:0;font-size:18px;font-weight:600}
.lienquan{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;padding:0;list-style:none}
.lienquan a{display:block;border:1px solid var(--vien);border-radius:10px;padding:12px 14px;text-decoration:none;font-weight:600;height:100%}
.lienquan a:hover{border-color:var(--xanh);background:var(--nen)}
.lienquan small{display:block;color:var(--nhat);font-weight:400}
kbd{font:14px ui-monospace,Consolas,monospace;border:1px solid var(--vien);border-bottom-width:2px;border-radius:5px;padding:1px 6px;background:var(--nen)}
.chan{background:#14243b;color:#cfd8e3;font-size:15px}
.chan .trong{max-width:1120px;margin:0 auto;padding:26px 20px;display:flex;gap:30px;flex-wrap:wrap;justify-content:space-between}
.chan a{color:#fff}
.chan ul{list-style:none;padding:0;margin:6px 0 0}
.chan li{margin:3px 0}
.cn{color:var(--nhat);font-size:15px}
@media (max-width:640px){body{font-size:16px}.menu{margin-left:0}.bia{padding:24px 18px 30px}h2{font-size:23px}th{width:40%}}
"""

LOGO = ('<svg viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#fff" fill-opacity=".18"/>'
        '<rect x="136" y="72" width="240" height="368" rx="36" fill="#fff"/><rect x="164" y="104" width="184" height="80" rx="12" fill="#1f5fae"/>'
        '<g fill="#2e8b57"><circle cx="190" cy="236" r="20"/><circle cx="256" cy="236" r="20"/><circle cx="322" cy="236" r="20"/>'
        '<circle cx="190" cy="300" r="20"/><circle cx="256" cy="300" r="20"/><circle cx="322" cy="300" r="20"/>'
        '<circle cx="190" cy="364" r="20"/><circle cx="256" cy="364" r="20"/></g><rect x="302" y="344" width="40" height="40" rx="10" fill="#d9822b"/></svg>')

JS_MAY = """<script>
/* Nút mở app chọn sẵn dòng máy: app đọc dòng máy từ localStorage 'mtct-model' (cùng tên miền). */
document.addEventListener('click',function(ev){var a=ev.target.closest('a[data-may]');if(!a)return;try{localStorage.setItem('mtct-model',a.getAttribute('data-may'))}catch(x){}});
</script>"""


def trang(slug, menu, tieu_de, mo_ta, h1, mo_dau, nhan, noi_dung, hoi_dap, nut_app, tu_khoa='', **kw):
    """Đăng ký một trang; ghi tệp sau khi đủ danh sách (để menu có mọi trang)."""
    TRANG.append(dict(slug=slug, menu=menu, tieu_de=tieu_de, mo_ta=mo_ta, h1=h1, mo_dau=mo_dau, nhan=nhan,
                      noi_dung=noi_dung, hoi_dap=hoi_dap, nut_app=nut_app, tu_khoa=tu_khoa, **kw))  # kw: ngay, ngay_vn, en (có bản tiếng Anh)


def nut(app):
    href, chu, may = app
    dm = f' data-may="{may}"' if may else ''
    return f'<a class="nut" href="{href}"{dm}>{chu} <span aria-hidden="true">→</span></a>'


def ghi_trang(t):
    url = f'{GOC}/{t["slug"]}'
    menu = ''.join(
        f'<a href="/{x["slug"]}"{" aria-current=\"page\"" if x is t else ""}>{e(x["menu"])}</a>' for x in TRANG + NGOAI)
    faq_html = ''.join(f'<details><summary>{e(q)}</summary><p>{a}</p></details>' for q, a in t['hoi_dap'])
    lien_quan = ''.join(
        f'<li><a href="/{x["slug"]}">{e(x["menu"])}<small>{e(x["mo_ta"][:96].rsplit(" ", 1)[0])}…</small></a></li>'
        for x in TRANG + NGOAI if x is not t)
    # trang công cụ liên quan (tao_trang_cong_cu.py, 14/12/2026)
    lien_quan += ''.join(f'<li><a href="/{s}">{e(CONG_CU[s]["menu"])}<small>{e(CONG_CU[s]["mo_ta"])}</small></a></li>'
                         for s in LIEN_QUAN_CC.get(t['slug'], []))
    ld = [
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": bo_the(a)}} for q, a in t['hoi_dap']]},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "ISA Calculator", "item": GOC + '/'},
            {"@type": "ListItem", "position": 2, "name": t['menu'], "item": url}]},
        {"@context": "https://schema.org", "@type": "WebPage", "name": t['tieu_de'], "url": url, "description": t['mo_ta'],
         "inLanguage": "vi", "dateModified": t.get('ngay', NGAY),
         "isPartOf": {"@type": "WebSite", "name": "ISA Calculator", "url": GOC + '/'},
         "about": {"@type": "WebApplication", "name": "ISA Calculator", "url": GOC + '/', "applicationCategory": "EducationalApplication",
                   "operatingSystem": "Trình duyệt web", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "VND"}},
         "author": {"@type": "Person", "name": "Lương Việt Hoàng", "jobTitle": "NCS. ThS.", "affiliation": {"@type": "Organization", "name": DON_VI}}}]
    hl = (f'<link rel="alternate" hreflang="vi" href="{url}">\n<link rel="alternate" hreflang="en" href="{GOC}/en/{t["slug"]}">\n'
          f'<link rel="alternate" hreflang="x-default" href="{url}">') if t.get('en', True) else ''
    ld_html = '\n'.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False) + '</script>' for x in ld)
    nhan = ''.join(f'<span>{e(x)}</span>' for x in t['nhan'])
    co_may = 'data-may=' in nut(t['nut_app']) or 'data-may=' in t['noi_dung']
    doc = f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(t['tieu_de'])}</title>
<meta name="description" content="{e(t['mo_ta'])}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="{TAC_GIA}, {DON_VI}">
<link rel="canonical" href="{url}">
{hl}
<meta name="theme-color" content="#1f5fae">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/icons/app.svg">
<link rel="apple-touch-icon" href="/icons/app-180.png">
<meta property="og:type" content="article">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="ISA Calculator">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(t['tieu_de'])}">
<meta property="og:description" content="{e(t['mo_ta'])}">
<meta property="og:image" content="{GOC}/og.jpg?v=5">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(t['tieu_de'])}">
<meta name="twitter:description" content="{e(t['mo_ta'])}">
<meta name="twitter:image" content="{GOC}/og.jpg?v=5">
{ld_html}
<style>{CSS.strip()}</style>
</head>
<body>
<header class="dau">
<div class="thanh"><a class="logo" href="/">{LOGO}ISA Calculator</a><nav class="menu" aria-label="Các trang giới thiệu">{menu}{f'<a href="/en/{t["slug"]}" hreflang="en" lang="en">English</a>' if t.get('en', True) else ''}</nav></div>
<div class="bia">
<nav class="vet" aria-label="Đường dẫn"><a href="/">ISA Calculator</a> › {e(t['menu'])}</nav>
<h1>{e(t['h1'])}</h1>
<p class="mo">{t['mo_dau']}</p>
{nut(t['nut_app'])}
<div class="nhan">{nhan}</div>
</div>
</header>
<main>
{t['noi_dung']}
<section id="hoi-dap"><h2>Câu hỏi thường gặp</h2>{faq_html}</section>
<section class="keu"><p>ISA Calculator chạy ngay trên trình duyệt, không cần cài đặt.</p>{nut(t['nut_app'])}</section>
<section><h2>Trang liên quan</h2><ul class="lienquan">{lien_quan}</ul></section>
<p class="cn">Nội dung trang đối chiếu với ứng dụng ngày {t.get('ngay_vn', NGAY_VN)}. Chỗ ghi “chưa xác minh” là chưa có nguồn hoặc chưa thử trên máy thật.</p>
</main>
<footer class="chan"><div class="trong">
<div><b>ISA Calculator</b><br>Máy tính cầm tay giả lập, giấy nháp, cẩm nang công thức, luyện thi.<br>Tác giả: {TAC_GIA}, {DON_VI}.<br>Miễn phí, không quảng cáo. <a href="/">cal.isavietnam.app</a><br>Mã nguồn mở (GPL-3.0): <a href="https://github.com/lvhoang90/isacal/blob/main/README.vi.md" rel="noopener">GitHub</a><br><small>Casio, ClassWiz là nhãn hiệu của Casio Computer Co., Ltd. ISA Calculator là phần mềm giả lập độc lập, không liên kết với hãng, không dùng ROM của hãng.</small></div>
<div><b>Các trang</b><ul>{''.join(f'<li><a href="/{x["slug"]}">{e(x["menu"])}</a></li>' for x in TRANG + NGOAI)}</ul></div>
</div></footer>
{JS_MAY if co_may else ''}
</body>
</html>
"""
    with open(os.path.join(DIR, t['slug'] + '.html'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(doc)


def bang(rows):
    return '<div class="bang"><table>' + ''.join(f'<tr><th>{a}</th><td>{b}</td></tr>' for a, b in rows) + '</table></div>'


def the(items, cls=''):
    return '<div class="luoi">' + ''.join(f'<div class="the {cls}"><h3>{a}</h3><p>{b}</p></div>' for a, b in items) + '</div>'


def buoc(items):
    return '<ol class="buoc">' + ''.join(f'<li>{x}</li>' for x in items) + '</ol>'


def muc(id_, h, body):
    return f'<section id="{id_}"><h2>{h}</h2>{body}</section>'


PHONG_THI = ('Thông tư 24/2024/TT-BGDĐT (Quy chế thi tốt nghiệp THPT), Điều 21 khoản 4 điểm b chỉ cho mang máy tính cầm tay '
             '“không có chức năng soạn thảo văn bản, không có thẻ nhớ”. Quy chế không có danh sách mẫu máy.')

# ---------------------------------------------------------------- 1. fx-580VN X
trang(
    'gia-lap-may-tinh-580vn-x', 'Giả lập 580VN X',
    'Giả lập máy tính Casio fx-580VN X online miễn phí | ISA Calculator',
    'Giả lập máy tính Casio fx-580VN X online miễn phí: MENU tiếng Việt, OPTN, phương trình, bất phương trình, ma trận, vectơ, thống kê. '
    'Hướng dẫn bấm từng phím, không cần cài đặt.',
    'Giả lập máy tính Casio fx-580VN X online',
    'ISA Calculator giả lập máy tính cầm tay dòng ClassWiz fx-580VN X ngay trên trình duyệt. '
    'Bấm phím như máy thật, có giấy nháp bên cạnh và chế độ chỉ cách bấm từng phím cho học sinh.',
    ['Miễn phí', 'Không quảng cáo', 'Không cần cài đặt', 'Chạy trên điện thoại, máy tính'],
    muc('gioi-thieu', 'fx-580VN X trên ISA Calculator có gì',
        '<p>fx-580VN X là mẫu máy dòng ClassWiz, có tên trong Công văn 1986/BGDĐT-CNTT (17/5/2021) về máy tính cầm tay được mang vào phòng thi. '
        'Bản giả lập trong ISA Calculator dựng lại bàn phím, màn hình hiển thị tự nhiên và hệ thống menu của máy, '
        'thứ tự MENU theo hướng dẫn sử dụng (HDSD) của Casio và tài liệu giới thiệu máy của BITEX (2018).</p>'
        + the([
            ('MENU 12 chế độ', 'Tính toán, Số phức, Cơ số N, Ma trận, Vectơ, Thống kê, Phân phối, Bảng giá trị, Phương trình, Bất phương trình, Kiểm tra (Verify), Tỉ lệ.'),
            ('Phương trình, bất phương trình', 'Hệ 2 đến 4 ẩn, đa thức bậc 2 đến 4; bậc ba hiện thêm tọa độ cực đại, cực tiểu. Bất phương trình bậc 2 đến 4, kết quả xếp theo trục số.'),
            ('Ma trận, vectơ', 'MatA đến MatD, VctA đến VctD; định thức, nghịch đảo, chuyển vị, tích vô hướng, tích có hướng, góc giữa hai vectơ.'),
            ('Thống kê, phân phối', 'Thống kê 1 biến, 2 biến, các dạng hồi quy; phân phối chuẩn, nhị thức, Poisson; hàm P( Q( R( ▶t.'),
            ('Số học, hiển thị', 'Phân số, căn, π dạng đúng; số thập phân tuần hoàn; chia có dư ÷R; độ-phút-giây; Fix, Sci, Norm, ENG và 11 ký hiệu kỹ thuật (k, M, m, μ…).'),
            ('Hằng số, đổi đơn vị', '47 hằng số khoa học chia 6 danh mục (CONST) và các lệnh đổi đơn vị 9 danh mục (CONV) theo bảng trong HDSD.'),
            ('Cơ số N', 'Nhị phân 32 bit chia nhóm 4 chữ số như máy thật; Neg, Not, and, or, xor, xnor; tiền tố d, h, b, o.'),
            ('Giải tích', 'CALC, SOLVE, tích phân ∫, đạo hàm d/dx, tổng Σ, tích Π, STO, RCL, Ans, PreAns.'),
        ]))
    + muc('huong-dan', 'Cách dùng giả lập 580VN X',
          buoc([
              'Mở <a href="/" data-may="c580vnx">cal.isavietnam.app</a>. Ở ô <b>Loại máy</b> (thẻ Trang chủ) chọn <b>CASIO fx-580VN X</b>. Ứng dụng nhớ máy đã chọn cho lần sau.',
              'Bấm phím bằng chuột, chạm màn hình hoặc bàn phím laptop: <kbd>0</kbd>-<kbd>9</kbd>, <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd>, <kbd>Enter</kbd> là =, <kbd>Backspace</kbd> là DEL, <kbd>Esc</kbd> là AC.',
              'Bấm <b>MENU</b> để vào chế độ. Có thể chạm thẳng vào biểu tượng trên màn hình để chọn; máy thật không có màn hình cảm ứng, đây là tiện ích riêng của bản giả lập.',
              'Nút <b>↧ Nháp</b> cạnh tên máy ghi phép tính và kết quả xuống tờ giấy nháp bên phải.',
              'Muốn học cách bấm: vào thẻ <b>Luyện tập</b>, chọn dạng bài, bấm <b>Bài mới</b> rồi <b>Bấm từng phím</b>. Phím cần bấm tiếp theo sáng màu cam trên máy; bấm sai thì ứng dụng nhắc phím đúng.',
          ]))
    + muc('do-chinh-xac', 'Kiểm thử độ chính xác và thao tác',
          '<p>Hai bộ kiểm thử tự động đi kèm mã nguồn ứng dụng:</p>'
          + the([
              ('So với đáp số toán học chuẩn', '226 ca (số học, lượng giác, log, tích phân, đạo hàm, số phức, nghiệm đa thức, hệ phương trình, thống kê, phân phối) so với đáp số tính bằng thư viện mpmath 30 chữ số: đạt 226/226. Đợt mở rộng 169 ca (bất phương trình, nhận dạng phân số, căn, π, đổi đơn vị, hằng số, cơ số N) cũng đạt.'),
              ('So với màn hình trong HDSD Casio', 'Bấm 163 ví dụ trong HDSD fx-580VN X bản web tiếng Việt của Casio. Trong 318 bước có số liệu để so, 302 bước khớp màn hình máy thật. 16 bước còn lệch: 8 bước do số ngẫu nhiên và ngôn ngữ thông báo (app mặc định tiếng Việt), 2 bước do HDSD thiếu dữ liệu, 6 bước chưa đủ dữ liệu để sửa.'),
          ], 'la')
          + '<div class="luu" style="margin-top:14px"><p><b>Giới hạn.</b> Bản giả lập không dùng ROM của hãng nên không giống tuyệt đối. '
            'Ứng dụng tính bằng số thực 64 bit, làm tròn 15 chữ số, hiển thị 10 chữ số; phép tính sát giới hạn có thể khác chữ số cuối. '
            'Khi phương trình có nhiều nghiệm, SOLVE có thể tìm ra nghiệm khác nghiệm máy thật chọn. '
            'Chưa xác minh: thứ tự nghiệm bậc ba, cách ghi hai khoảng nghiệm bất phương trình trên một dòng.</p></div>')
    + muc('thong-so', 'Thông số của bản giả lập',
          bang([
              ('Dòng máy', 'Casio ClassWiz fx-580VN X'),
              ('Hiển thị', 'Hiển thị tự nhiên (phân số, căn, mũ như sách), 10 chữ số'),
              ('Tính toán', 'Số thực 64 bit, làm tròn 15 chữ số có nghĩa'),
              ('Chế độ (MENU)', '12: Tính toán, Số phức, Cơ số N, Ma trận, Vectơ, Thống kê, Phân phối, Bảng giá trị, Phương trình, Bất PT, Kiểm tra, Tỉ lệ'),
              ('Cài đặt SETUP', '3 trang: Input/Output, Angle Unit, Number Format, Engineer Symbol, Fraction Result, Complex, Statistics, Equation/Func, Table, Recurring Dec'),
              ('Hằng số, đổi đơn vị', '47 hằng số (CONST), 9 danh mục đổi đơn vị (CONV)'),
              ('Bàn phím laptop', 'Có: số, phép tính, ^, ( ), Enter, Backspace, Esc, mũi tên, x, p (π), s c t (sin cos tan), r (căn)'),
              ('Thiết bị', 'Trình duyệt trên máy tính, máy tính bảng, điện thoại; cài được như ứng dụng (PWA), chạy không cần mạng sau lần mở đầu'),
              ('Giá', 'Miễn phí, không quảng cáo'),
              ('Phòng thi', 'Có tên trong CV 1986/BGDĐT-CNTT (2021) và CV 2318/BGDĐT-CNTT (2022). Bản giả lập trên web chỉ để học, không mang vào phòng thi'),
          ]))
    + muc('cac-may-khac', 'Các máy khác trong ISA Calculator',
          '<p>Ngoài fx-580VN X, ứng dụng có 17 mẫu khác: Casio fx-500MS, fx-570MS, fx-570ES PLUS, fx-570VN PLUS, '
          '<a href="/gia-lap-may-tinh-880btg">fx-880BTG</a>, fx-880BTG PLUS, fx-9860GIII; VinaCal 500MS, 570MS, 570ES PLUS II, 570EX PLUS, '
          '680EX PLUS, 680EX PLUS III; Thiên Long Flexio FX590VN, FX680VN, FX799VN; <a href="/isacal-990">ISACAL 990VN PLUS</a> (máy của ISA cho đại học, không dùng thi). '
          'Máy VinaCal, Flexio dựng theo ảnh của hãng, chưa đối chiếu máy thật.</p>'),
    [
        ('Giả lập 580VN X trên ISA Calculator có mất phí không?', 'Không. ISA Calculator miễn phí, không quảng cáo, không cần tạo tài khoản để bấm máy. Riêng AI giải toán với đề tự nhập được dùng miễn phí 1 lần.'),
        ('Có cần cài đặt gì không?', 'Không. Mở cal.isavietnam.app trên trình duyệt là dùng được. Có thể cài lên màn hình chính như một ứng dụng; sau lần mở đầu, máy tính và giấy nháp chạy được khi không có mạng.'),
        ('Bản giả lập có giống máy fx-580VN X thật 100% không?', 'Không. Bản giả lập không có ROM của hãng. Trong 318 bước có số liệu để so với HDSD của Casio, 302 bước khớp màn hình máy thật. Chữ số cuối của phép tính sát giới hạn và nghiệm SOLVE khi phương trình có nhiều nghiệm có thể khác máy thật.'),
        ('Có dùng bàn phím laptop được không?', 'Có. Phím số, + - * /, ^, ngoặc, Enter (=), Backspace (DEL), Esc (AC), mũi tên, x, p (π), s c t (sin cos tan), r (căn). Khi đang gõ chữ trên giấy nháp thì phím đi vào ô chữ.'),
        ('Máy fx-580VN X có được mang vào phòng thi không?', 'fx-580VN X có tên trong CV 1986/BGDĐT-CNTT (17/5/2021) và CV 2318/BGDĐT-CNTT (03/6/2022). Quy chế thi tốt nghiệp THPT (TT 24/2024/TT-BGDĐT) chỉ nêu tiêu chí: không soạn thảo văn bản, không có thẻ nhớ. Học sinh nên xem quy chế của kỳ thi năm hiện hành.'),
        ('Có hướng dẫn bấm máy cho từng dạng bài không?', 'Có. Thẻ Luyện tập có 95 dạng bài. Ở các dạng có chế độ Bấm từng phím, phím cần bấm sáng màu cam trên máy giả lập, nút Bấm mẫu tự bấm lần lượt cho học sinh xem.'),
    ],
    ('/', 'Mở giả lập fx-580VN X', 'c580vnx'))

# ---------------------------------------------------------------- 2. fx-880BTG
trang(
    'gia-lap-may-tinh-880btg', 'Giả lập 880BTG',
    'Giả lập máy tính Casio fx-880BTG online miễn phí | ISA Calculator',
    'Giả lập máy tính Casio fx-880BTG (ClassWiz CW) online miễn phí: HOME, CATALOG, TOOLS, bảng tính, Math Box. '
    'Bấm phím như máy thật, kèm giấy nháp và luyện tập.',
    'Giả lập máy tính Casio fx-880BTG online',
    'ISA Calculator giả lập máy tính cầm tay Casio fx-880BTG, dòng ClassWiz CW, ngay trên trình duyệt. '
    'Bố cục phím và chức năng SHIFT theo hướng dẫn sử dụng fx-880BTG của Casio.',
    ['Miễn phí', 'Không quảng cáo', 'Có cả fx-880BTG PLUS', 'Không cần cài đặt'],
    muc('gioi-thieu', 'fx-880BTG trên ISA Calculator có gì',
        '<p>fx-880BTG có tên trong Công văn 2318/BGDĐT-CNTT (03/6/2022). Máy thuộc dòng ClassWiz CW, khác dòng fx-580VN X ở cách tổ chức phím: '
        'màn hình chính HOME, các phím SETTINGS, VARIABLE, FUNCTION, CATALOG, TOOLS, FORMAT và phím EXE. '
        'Bản giả lập dựng theo HDSD fx-880BTG của Casio; thứ tự màn hình HOME theo HDSD trang 18 đến 20.</p>'
        + the([
            ('HOME 13 ứng dụng', 'Tính toán, Thống kê, Phân phối, Bảng tính, Bảng giá trị, Phương trình, Bất phương trình, Số phức, Cơ số N, Ma trận, Vectơ, Tỉ lệ, Math Box.'),
            ('CATALOG như máy thật', '∫, d/dx, Σ, nPr, nCr, eˣ, 10ˣ nằm trong CATALOG, đúng cách máy fx-880BTG bố trí.'),
            ('Bảng tính', 'Bảng tính A1:E45 theo mục Bảng tính trong HDSD.'),
            ('Math Box', 'Ứng dụng Math Box của dòng ClassWiz CW.'),
            ('fx-880BTG PLUS', 'Bố cục phím khớp ảnh sản phẩm trên casio.com/vn; theo trang thông số của hãng, chức năng tính toán giống fx-880BTG. Chọn được 4 màu vỏ: đen, xanh lá, hồng, trắng.'),
            ('Dùng chung với giấy nháp', 'Nút ↧ Nháp ghi phép tính và kết quả xuống tờ giấy A4 bên cạnh; vẽ đồ thị, tra cẩm nang ngay trong ứng dụng.'),
        ]))
    + muc('huong-dan', 'Cách dùng giả lập 880BTG',
          buoc([
              'Mở <a href="/" data-may="c880btg">cal.isavietnam.app</a>. Ở ô <b>Loại máy</b> chọn <b>CASIO fx-880BTG</b> (hoặc fx-880BTG PLUS).',
              'Bấm <b>HOME</b> để mở màn hình ứng dụng, dùng phím mũi tên rồi <b>OK</b>, hoặc chạm thẳng vào biểu tượng trên màn hình.',
              'Phép tính tích phân, đạo hàm, tổng, tổ hợp: mở <b>CATALOG</b> rồi chọn lệnh, như trên máy thật.',
              'Kết thúc phép tính bằng phím <b>EXE</b> (hoặc <kbd>Enter</kbd> trên bàn phím laptop).',
              'Luyện tập theo dạng bài: thẻ <b>Luyện tập</b>, chọn dạng, bấm <b>Bấm từng phím</b>; dãy phím hướng dẫn đổi theo dòng máy đang chọn.',
          ]))
    + muc('kiem-thu', 'Kiểm thử và giới hạn',
          '<p>Hướng dẫn bấm từng phím đã cho máy giả lập tự bấm trên 4 dòng máy, trong đó có fx-880BTG, rồi so kết quả trên màn hình với đáp số chương trình tính. '
          'Đây là đối chiếu với máy giả lập, chưa bấm trên máy thật.</p>'
          '<div class="luu"><p><b>Chưa xác minh trên máy thật:</b> thứ tự mục menu và giá trị ô trống của Bảng tính; một số mục trong CATALOG; nhãn phím phụ. '
          'Bộ đối chiếu tự động với màn hình trong HDSD hiện mới làm cho fx-580VN X. Văn bản cho phép mang riêng mẫu fx-880BTG PLUS vào phòng thi chưa tìm thấy.</p></div>')
    + muc('thong-so', 'Thông số của bản giả lập',
          bang([
              ('Dòng máy', 'Casio ClassWiz CW fx-880BTG; có thêm fx-880BTG PLUS'),
              ('Phím điều hướng', 'HOME, SETTINGS, VARIABLE, FUNCTION, CATALOG, TOOLS, FORMAT, EXE'),
              ('Ứng dụng (HOME)', '13: Tính toán, Thống kê, Phân phối, Bảng tính, Bảng giá trị, Phương trình, Bất PT, Số phức, Cơ số N, Ma trận, Vectơ, Tỉ lệ, Math Box'),
              ('Bảng tính', 'A1:E45'),
              ('Tính toán', 'Số thực 64 bit, làm tròn 15 chữ số, hiển thị 10 chữ số'),
              ('Thiết bị', 'Trình duyệt trên máy tính, máy tính bảng, điện thoại; cài được như ứng dụng (PWA)'),
              ('Giá', 'Miễn phí, không quảng cáo'),
              ('Phòng thi', 'fx-880BTG có tên trong CV 2318/BGDĐT-CNTT (2022). fx-880BTG PLUS: chưa xác minh. Bản giả lập trên web chỉ để học'),
          ]))
    + muc('so-sanh', 'Chọn fx-880BTG hay fx-580VN X?',
          '<p>Hai máy đều thuộc họ ClassWiz. fx-580VN X dùng MENU biểu tượng và phím OPTN; fx-880BTG dùng HOME, CATALOG, TOOLS. '
          'Học sinh nên luyện trên đúng mẫu máy mình dùng khi thi. Xem thêm <a href="/gia-lap-may-tinh-580vn-x">giả lập 580VN X</a>.</p>'),
    [
        ('Giả lập fx-880BTG có miễn phí không?', 'Có. ISA Calculator miễn phí, không quảng cáo, không cần tài khoản để bấm máy.'),
        ('Tích phân, đạo hàm trên fx-880BTG nằm ở đâu?', 'Trong CATALOG, giống máy thật: ∫, d/dx, Σ, nPr, nCr, eˣ, 10ˣ. Bấm CATALOG, chọn nhóm rồi chọn lệnh.'),
        ('fx-880BTG PLUS khác fx-880BTG thế nào?', 'Theo trang thông số trên casio.com/vn (xem 09/12/2026), chức năng tính toán giống nhau; khác ở nguồn điện (PLUS chỉ dùng pin AAA). Trong ISA Calculator hai máy có cùng bố cục phím, bản PLUS chọn được 4 màu vỏ.'),
        ('fx-880BTG có được mang vào phòng thi không?', 'fx-880BTG có tên trong CV 2318/BGDĐT-CNTT (03/6/2022). Quy chế thi tốt nghiệp THPT (TT 24/2024/TT-BGDĐT) chỉ nêu tiêu chí: không soạn thảo văn bản, không có thẻ nhớ. Với fx-880BTG PLUS, văn bản nêu tên riêng chưa xác minh.'),
        ('Bản giả lập có giống máy thật hoàn toàn không?', 'Không. Bố cục phím theo HDSD của Casio, nhưng một số mục CATALOG, menu Bảng tính và nhãn phím phụ chưa đối chiếu máy thật. Ứng dụng không dùng ROM của hãng.'),
        ('Có dùng trên điện thoại được không?', 'Có. Trên màn hình hẹp, ứng dụng chuyển sang một cột, có nút chuyển giữa Máy tính và Giấy nháp.'),
    ],
    ('/', 'Mở giả lập fx-880BTG', 'c880btg'))

# ---------------------------------------------------------------- 3. Giấy nháp
trang(
    'giay-nhap-toan-hoc-truc-tuyen', 'Giấy nháp toán học',
    'Giấy nháp toán học trực tuyến: gõ công thức, vẽ hình - ISA Calculator',
    'Giấy nháp toán học trực tuyến miễn phí: tờ A4, bút, thước, ê ke, com-pa, thước đo độ, gõ công thức, vẽ đồ thị, xuất PDF, Word. '
    'Dùng kèm máy tính cầm tay giả lập.',
    'Giấy nháp toán học trực tuyến',
    'Tờ giấy A4 nằm cạnh máy tính cầm tay giả lập. Viết tay, gõ công thức, kẻ thước, vẽ com-pa, vẽ đồ thị hàm số rồi lưu thành PDF hoặc Word.',
    ['Miễn phí', 'Tự lưu trên máy', 'Gõ công thức kiểu LaTeX', 'Dùng bút cảm ứng'],
    muc('dung-cu', 'Dụng cụ trên giấy nháp',
        the([
            ('Ba loại bút, ba màu mực', 'Bút mực (nét đậm nhạt theo tốc độ, nhận lực nhấn của bút cảm ứng), bút bi, bút chì; mực xanh, tím, đen.'),
            ('Tẩy và bút xóa', 'Tẩy chỉ xóa nét bút chì và nét com-pa, như tẩy thật. Bút xóa phủ trắng lên nét mực.'),
            ('Thước, ê ke, thước đo độ', 'Thước kẻ 15 cm, ê ke 30° - 60°, ê ke 45°, thước đo độ 180°. Kéo để dời, kéo chấm cam để xoay (hít mỗi 15°). Đặt bút sát cạnh thì nét chạy thẳng theo cạnh, cả cạnh trong của ê ke và hai cung của thước đo độ.'),
            ('Com-pa', 'Bấm vào tâm, kéo ra bán kính; bán kính hiện theo cm.'),
            ('Gõ công thức', 'Gõ <kbd>^</kbd> ra số mũ, <kbd>_</kbd> ra chỉ số, <kbd>/</kbd> ra phân số, <kbd>-&gt;</kbd> ra mũi tên; &lt;=, &gt;=, != tự đổi thành ≤ ≥ ≠. Phông công thức kiểu LaTeX lấy từ KaTeX.'),
            ('Bảng mẫu theo môn', 'Toán, Vật lý, Hóa học, Sinh học: phân số, căn, trị tuyệt đối, vectơ, hệ phương trình, tích phân, tổng, giới hạn, log, phương trình hóa học có điều kiện phản ứng.'),
            ('Bảng phím toán', 'Gõ công thức bằng chuột hoặc chạm, có trang số, chữ cái, chữ Hy Lạp và cột hàm số. Trên điện thoại, bàn phím ảo của máy không bật lên.'),
            ('Đồ thị hàm số', 'Vẽ tối đa 5 hàm cùng lúc; tự đánh dấu giao với trục, cực đại, cực tiểu. Nút Vẽ lên giấy chép đồ thị thành hình vẽ rộng 9 cm trên tờ giấy.'),
            ('Chép, dán công thức', 'Chép công thức kèm mã LaTeX; dán LaTeX từ Word, Overleaf, trang web có MathML, KaTeX, MathJax. Dán ra Word, Zalo được chữ đọc được như x², √x.'),
        ]))
    + muc('huong-dan', 'Cách dùng giấy nháp',
          buoc([
              'Mở <a href="/">cal.isavietnam.app</a>. Máy tính ở bên trái, tờ giấy A4 ở bên phải. Trên điện thoại, dùng hai nút <b>Máy tính</b> và <b>Giấy nháp</b> ở đầu trang để chuyển.',
              'Công cụ <b>Gõ chữ</b> bật sẵn khi mở ứng dụng: bấm vào giấy rồi gõ. Muốn viết tay, chọn Bút mực, Bút bi hoặc Bút chì ở thẻ <b>Bút</b>.',
              'Mở thẻ <b>Thước</b> để đặt thước, ê ke, thước đo độ lên giấy; bấm lần nữa để cất.',
              'Dùng <b>Di chuyển</b> để kéo đồ thị, công thức, nét viết; kéo trên chỗ trống để khoanh nhiều thứ. <kbd>Delete</kbd> xóa phần đã chọn.',
              'Phóng to, thu nhỏ bằng <kbd>Ctrl</kbd> + lăn chuột, chụm hai ngón hoặc thanh trượt góc dưới (50% đến 400%). Giữ <kbd>Space</kbd> rồi kéo để dời tờ giấy.',
              'Thẻ <b>Trang</b>, nhóm Tệp: Lưu file .calisa (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd>), Xuất PDF, Xuất Word (.docx), In. Mở lại bằng nút Mở file hoặc kéo thả vào giấy.',
          ]))
    + muc('thong-so', 'Thông số',
          bang([
              ('Khổ giấy', 'A4 trắng 21 × 29,7 cm, nhiều tờ, cuộn dọc khi màn hình thấp'),
              ('Thu phóng', '50% đến 400%'),
              ('Thước', 'Thước kẻ 15 cm, ê ke 30° - 60°, ê ke 45°, thước đo độ 180°; kích thước theo cm của trình duyệt (1 cm = 37,8 px), có thể lệch với cm thật tùy màn hình'),
              ('Hoàn tác', '<kbd>Ctrl</kbd>+<kbd>Z</kbd>, làm lại <kbd>Ctrl</kbd>+<kbd>Y</kbd>; xóa tờ cũng hoàn tác được'),
              ('Lưu', 'Tự lưu trong trình duyệt sau mỗi nét; <kbd>Ctrl</kbd>+<kbd>S</kbd> lưu ngay. Xóa dữ liệu trình duyệt thì mất'),
              ('Định dạng tệp', '.calisa (dữ liệu các tờ, nén và mã hóa để chỉ ISA Calculator đọc), PDF, Word .docx (mỗi tờ một trang ảnh, kèm dữ liệu để mở lại)'),
              ('Quyền riêng tư', 'Giấy nháp lưu trên máy đang dùng, không gửi đi đâu'),
              ('Giá', 'Miễn phí, không quảng cáo'),
          ]))
    + '<div class="luu"><p><b>Lưu ý khi thi thật.</b> TT 24/2024/TT-BGDĐT cấm mang “giấy than, bút xóa” vào phòng thi. '
      'Công cụ bút xóa trong ứng dụng chỉ để luyện tập. Tệp Word đã bị Word lưu đè có thể mất phần dữ liệu để mở lại.</p></div>',
    [
        ('Giấy nháp có tự lưu không?', 'Có. Nét viết và chữ tự lưu trong trình duyệt của máy đang dùng sau mỗi nét. Muốn mang sang máy khác, lưu file .calisa hoặc xuất PDF, Word rồi mở lại bằng nút Mở file.'),
        ('Gõ phân số, số mũ trên giấy nháp thế nào?', 'Chọn Gõ chữ, bấm vào giấy. Gõ ^ ra số mũ, _ ra chỉ số, / ra phân số. Thẻ Công thức có bảng mẫu phân số, căn, hệ, tích phân, phương trình hóa học; Bảng phím toán cho phép gõ bằng chuột hoặc chạm.'),
        ('Có vẽ hình bằng thước, com-pa được không?', 'Có. Thẻ Thước có thước kẻ 15 cm, hai ê ke, thước đo độ 180°; đặt bút sát cạnh thì nét chạy thẳng theo cạnh. Com-pa: bấm vào tâm rồi kéo ra bán kính.'),
        ('Có đưa đồ thị hàm số lên giấy được không?', 'Có. Nút Đồ thị vẽ tối đa 5 hàm, đánh dấu giao điểm, cực trị. Nút Vẽ lên giấy chép khung đang xem thành hình vẽ trên tờ giấy.'),
        ('Xuất giấy nháp ra PDF, Word được không?', 'Được. Thẻ Trang, nhóm Tệp có Xuất PDF, Xuất Word (.docx), In. Mỗi tờ thành một trang; tệp kèm dữ liệu nên mở lại được trong ISA Calculator.'),
        ('Chép công thức từ ChatGPT, Word vào giấy nháp được không?', 'Được. Dán mã LaTeX hoặc công thức MathML, KaTeX, MathJax vào ô chữ trên giấy thì ra phân số, căn, mũ như khi gõ. Chữ trơn bị vỡ dòng thì ứng dụng đoán lại, có thể đoán sai, cần xem lại.'),
    ],
    ('/', 'Mở giấy nháp', None))

# ---------------------------------------------------------------- 4. Công cụ cho giáo viên
trang(
    'cong-cu-day-hoc-toan-cho-giao-vien', 'Công cụ cho giáo viên',
    'Công cụ dạy học toán cho giáo viên: giao bài, ngân hàng câu hỏi - ISA Calculator',
    'Công cụ dạy học toán miễn phí cho giáo viên: ngân hàng câu hỏi trắc nghiệm, đúng sai, trả lời ngắn; giao bài bằng mã 6 ký tự; '
    'máy tự chấm, thống kê kết quả, tiến độ lớp.',
    'Công cụ dạy học toán dành cho giáo viên',
    'ISA Calculator giúp thầy cô soạn ngân hàng câu hỏi, giao bài cho lớp bằng mã 6 ký tự, để máy chấm và xem kết quả từng em, từng dạng bài, từng lớp.',
    ['Miễn phí', 'Không thu email, số điện thoại', 'Máy tự chấm', 'Tải bảng điểm CSV'],
    muc('tinh-nang', 'Thầy cô làm được gì',
        the([
            ('Ngân hàng câu hỏi', 'Ba loại câu như đề tốt nghiệp THPT: trắc nghiệm 4 phương án, đúng sai 4 ý, trả lời ngắn. Gắn chủ đề, lớp 6 đến 12 hoặc đại học, mức Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao, chương và bài theo SGK. Lọc, tìm theo đề và chủ đề.'),
            ('Soạn câu có công thức', 'Viết công thức trong cặp dấu $, ví dụ $x^2-5x+6=0$; xem trước ngay bên dưới. Thêm lời giải và gợi ý bấm máy cho học sinh xem sau khi nộp.'),
            ('Tạo câu từ mẫu ISA', 'Chọn một dạng bài có sẵn, ứng dụng sinh đề có số liệu cụ thể kèm đáp số, lời giải; thầy cô sửa lại rồi lưu.'),
            ('Nhập từ Excel', 'Nhập nhiều câu bằng file CSV (mở, sửa bằng Excel, lưu CSV UTF-8) theo file mẫu tải trong ứng dụng.'),
            ('95 dạng bài tự sinh', 'Giao dạng bài tự sinh thì mỗi em nhận một bộ số liệu khác nhau, máy tự chấm. Có Toán 6 đến 12, KHTN 8, 9, Vật lí, Hóa học, Sinh học theo SGK và các dạng thi học sinh giỏi máy tính cầm tay.'),
            ('Giao bài bằng mã', 'Đặt tên bài, lớp, thời gian, hạn nộp, số lần làm, trộn thứ tự câu. Ứng dụng tạo mã 6 ký tự và đường link để gửi cho học sinh.'),
            ('Kết quả bài làm', 'Số em đã nộp, điểm trung bình, điểm thấp nhất, phổ điểm, tỉ lệ đúng theo dạng bài (dạng yếu ở trên), tỉ lệ đúng từng câu tự soạn (câu khó ở trên), bảng điểm tải về CSV.'),
            ('Tiến độ lớp', 'Gom các bài của một lớp: điểm trung bình lớp, em cần chú ý (trung bình dưới 5 hoặc điểm đang giảm), xu hướng tiến bộ hay giảm khi đã làm từ 4 bài.'),
            ('Công cụ trên lớp', 'Chiếu máy tính cầm tay giả lập để chỉ cách bấm từng phím, vẽ đồ thị, tra cẩm nang công thức, cho cả lớp thi thử 22 câu 90 phút.'),
        ]))
    + muc('cach-cham', 'Cách chấm điểm',
          '<p>Thang điểm 10, mỗi câu như nhau. Câu đúng sai tính 0,1; 0,25; 0,5; 1 phần điểm của câu theo số ý đúng, như đề thi tốt nghiệp THPT. '
          'Câu trả lời ngắn: đáp số là một số (2,35 hoặc −12 hoặc 3/4); để trống sai số thì chấm đúng khi lệch không quá nửa đơn vị chữ số cuối '
          '(đáp số 2,35 chấp nhận từ 2,345 đến 2,355), đặt sai số 0 nếu muốn bắt ghi đúng y đáp số. '
          'Câu từ ngân hàng do máy chủ chấm theo đáp án của thầy cô; học sinh không xem được đáp án khi đang làm. '
          'Mỗi em giữ điểm cao nhất trong các lần nộp. Mã bài và kết quả giữ 180 ngày.</p>')
    + muc('bat-dau', 'Bắt đầu trong 4 bước',
          buoc([
              'Bấm <a href="/?vaitro=gv">Mở thẻ Lớp học</a>: ứng dụng chọn sẵn vai trò Giáo viên và mở thẻ <b>Lớp học</b> (có Giao bài mới, Bài đã giao, Ngân hàng câu hỏi, Tiến độ lớp). Cách khác: vào thẻ <b>Luyện tập</b>, bấm <b>Giao bài</b>.',
              'Tạo tài khoản giáo viên: tên đăng nhập, mật khẩu, họ tên, trường (không bắt buộc). Có thể bấm “Dùng không cần tài khoản”, khi đó bài giao chỉ xem được trên máy đang dùng.',
              'Soạn câu ở mục <b>Ngân hàng câu hỏi</b>, hoặc bỏ qua và dùng dạng bài tự sinh.',
              'Mục <b>Giao bài mới</b>: chọn câu, chọn dạng bài, đặt thời gian, hạn nộp, bấm <b>Tạo mã giao bài</b>. Xem chi tiết ở <a href="/huong-dan-giao-bai-kiem-tra-truc-tuyen">hướng dẫn giao bài và kiểm tra trực tuyến</a>.',
          ]))
    + muc('thong-so', 'Thông số',
          bang([
              ('Loại câu', 'Trắc nghiệm 4 phương án, đúng sai 4 ý, trả lời ngắn'),
              ('Phân loại câu', 'Chủ đề; lớp 6 đến 12, đại học; mức NB, TH, VD, VDC; chương, bài theo SGK'),
              ('Dạng bài tự sinh', '95 dạng, mỗi em một bộ số liệu'),
              ('Mã bài', '6 ký tự; link dạng cal.isavietnam.app/?lop=MÃ'),
              ('Tùy chọn bài', 'Tên bài, lớp, thời gian (phút), hạn nộp, số lần làm (hoặc không giới hạn), trộn thứ tự câu'),
              ('Xuất dữ liệu', 'Bảng điểm và bảng tiến độ lớp dạng CSV'),
              ('Lưu trữ', 'Mã bài và kết quả giữ 180 ngày'),
              ('Dữ liệu giáo viên', 'Máy chủ chỉ lưu tên đăng nhập, họ tên, trường và bản băm mật khẩu; không thu email, số điện thoại. Quên mật khẩu thì nhờ quản trị ISA đặt lại'),
              ('Giá', 'Miễn phí'),
          ])),
    [
        ('Giáo viên dùng ISA Calculator có mất phí không?', 'Không. Tài khoản giáo viên, ngân hàng câu hỏi, giao bài và xem kết quả đều miễn phí.'),
        ('Có cần email để tạo tài khoản giáo viên không?', 'Không. Chỉ cần tên đăng nhập (4 đến 24 ký tự) và mật khẩu từ 8 ký tự có cả chữ và số. Họ tên, trường để hiện trên bài giao. Quên mật khẩu thì nhờ quản trị ISA đặt lại.'),
        ('Mỗi học sinh có làm cùng một đề không?', 'Câu lấy từ ngân hàng thì mọi em cùng đề. Câu thuộc dạng bài tự sinh thì mỗi em một bộ số liệu khác nhau, máy tự chấm theo đáp số tính được.'),
        ('Nhập câu hỏi có sẵn trong Excel được không?', 'Được. Lưu bảng dạng CSV UTF-8 theo file mẫu tải trong ứng dụng: mỗi dòng một câu, có cột loại câu, đề bài, phương án, đáp án, sai số, chủ đề, lớp, mức độ, chương bài, lời giải.'),
        ('Câu đúng sai được chấm thế nào?', 'Theo số ý đúng, tính 0,1; 0,25; 0,5 hoặc 1 phần điểm của câu, như cách chấm đề thi tốt nghiệp THPT.'),
        ('Kết quả lưu bao lâu?', 'Mã bài và kết quả giữ 180 ngày. Thầy cô nên tải bảng điểm CSV về máy để lưu lâu hơn.'),
    ],
    ('/?vaitro=gv', 'Mở thẻ Lớp học cho giáo viên', None))

# ---------------------------------------------------------------- 5. Cẩm nang
TOAN = 'Mệnh đề, tập hợp; Hàm số bậc hai, tam thức; Hệ thức lượng trong tam giác; Vectơ trong mặt phẳng; Tọa độ trong mặt phẳng; Đại số tổ hợp, xác suất; Thống kê; Lượng giác; Dãy số, giới hạn; Mũ, lôgarit; Đạo hàm; Ứng dụng đạo hàm; Nguyên hàm, tích phân; Hình học không gian; Tọa độ trong không gian'
LY = 'Động học; Động lực học; Năng lượng, công, công suất; Động lượng; Chuyển động tròn; Biến dạng của vật rắn; Dao động; Sóng; Điện trường; Dòng điện, mạch điện; Vật lí nhiệt; Khí lí tưởng; Từ trường; Vật lí hạt nhân; Hằng số vật lí'
HOA = 'Tính toán cơ bản; Cấu tạo nguyên tử; Phản ứng oxi hóa - khử; Năng lượng, tốc độ phản ứng; Halogen; Cân bằng hóa học, pH; Nitrogen, sulfur; Hóa hữu cơ đại cương; Hóa hữu cơ lớp 12; Điện hóa, kim loại'
SINH = 'Tế bào, phân bào; Năng lượng, trao đổi chất; Vật chất di truyền; Quy luật di truyền; Di truyền quần thể; Sinh thái học'
trang(
    'cam-nang-cong-thuc-toan-ly-hoa-sinh', 'Cẩm nang công thức',
    'Cẩm nang công thức Toán, Lý, Hóa, Sinh lớp 10, 11, 12 - ISA Calculator',
    'Cẩm nang công thức Toán, Vật lý, Hóa học, Sinh học lớp 10, 11, 12: 173 mục, 46 chủ đề, bảng tuần hoàn 118 nguyên tố. '
    'Đối chiếu SGK, tìm không cần dấu, miễn phí.',
    'Cẩm nang công thức Toán, Lý, Hóa, Sinh',
    'Tra công thức lớp 10, 11, 12 theo môn, theo lớp, tìm không cần gõ dấu. Mỗi công thức chép được kèm mã LaTeX hoặc đặt thẳng lên giấy nháp.',
    ['173 mục', '46 chủ đề', 'Bảng tuần hoàn 118 nguyên tố', 'Đối chiếu SGK'],
    muc('noi-dung', 'Nội dung cẩm nang',
        bang([
            ('Toán (15 chủ đề, 71 mục)', TOAN),
            ('Vật lý (15 chủ đề, 46 mục)', LY),
            ('Hóa học (10 chủ đề, 36 mục)', HOA + '. Kèm bảng tuần hoàn 118 nguyên tố.'),
            ('Sinh học (6 chủ đề, 20 mục)', SINH),
        ])
        + '<p class="cn">Số chủ đề, số mục đếm trên ứng dụng ngày ' + NGAY_VN + '.</p>')
    + muc('doi-chieu', 'Đối chiếu sách giáo khoa',
          '<p>Cả bốn môn đã đối chiếu từng mục với SGK lớp 10, 11, 12 bộ sách thống nhất (nội dung Kết nối tri thức với cuộc sống) ngày 08/12/2026. '
          'Sau đối chiếu, cẩm nang đã thêm điều kiện, đổi ký hiệu theo sách (ví dụ ℰ, 𝒫, DNA, allele), bổ sung công thức sách có. '
          'Dòng nào ngoài SGK thì ghi “ngoài SGK” hoặc “suy ra”; kiến thức lớp 9 cần nhắc lại ghi “ôn lại”.</p>'
          '<div class="luu"><p>Hình minh họa trong cẩm nang là sơ đồ tự vẽ, không theo tỉ lệ, không lấy từ SGK. '
          'Bảng tuần hoàn có tên IUPAC và tên quen dùng, nguyên tử khối, cấu hình electron đến Z = 103, độ âm điện Pauling của các nguyên tố thường gặp.</p></div>')
    + muc('tinh-nang', 'Dùng cẩm nang thế nào',
          the([
              ('Lọc theo môn, lớp', 'Chọn Toán, Vật lý, Hóa học, Sinh học; lọc lớp 10, 11, 12. Mục lục chủ đề bám theo chỗ đang đọc.'),
              ('Tìm không cần dấu', 'Gõ “tich phan” vẫn ra “tích phân”. Ô Tìm lệnh (Alt+Q) trên thanh tiêu đề cũng tra được trong cẩm nang.'),
              ('Chép kèm LaTeX', 'Nút chép đưa công thức vào bộ nhớ tạm kèm mã LaTeX; dán vào giấy nháp ra lại phân số, căn; dán ra Word, Zalo được chữ đọc được.'),
              ('Lên giấy', 'Đặt công thức thẳng lên tờ giấy nháp để làm bài tiếp.'),
              ('Lưu mục hay dùng', 'Bấm ☆ để lưu; thẻ ★ Đã lưu gom các mục đã lưu.'),
              ('Dùng cùng máy tính', 'Tra công thức xong bấm ngay trên máy giả lập fx-580VN X, fx-880BTG hoặc máy khác ở cùng màn hình.'),
          ]))
    + muc('huong-dan', 'Mở cẩm nang',
          buoc([
              'Mở <a href="/">cal.isavietnam.app</a>.',
              'Bấm nút <b>Cẩm nang</b> ở thẻ Trang chủ, Công thức hoặc Luyện tập.',
              'Chọn môn ở cột trái, lọc lớp, hoặc gõ vào ô tìm.',
              'Với Hóa học, bấm <b>⚛ Bảng tuần hoàn</b> để xem 118 nguyên tố.',
          ])),
    [
        ('Cẩm nang có bao nhiêu công thức?', '173 mục trong 46 chủ đề: Toán 71 mục, Vật lý 46, Hóa học 36, Sinh học 20 (đếm ngày 09/12/2026). Mỗi mục có thể gồm nhiều dòng công thức.'),
        ('Công thức có đúng sách giáo khoa không?', 'Cả bốn môn đã đối chiếu từng mục với SGK lớp 10, 11, 12 bộ thống nhất (nội dung Kết nối tri thức) ngày 08/12/2026 và sửa theo sách. Dòng ngoài SGK được ghi rõ “ngoài SGK” hoặc “suy ra”.'),
        ('Có bảng tuần hoàn không?', 'Có, 118 nguyên tố, gồm tên IUPAC và tên quen dùng, nguyên tử khối, cấu hình electron đến Z = 103, độ âm điện Pauling của các nguyên tố thường gặp.'),
        ('Có cần mạng để tra cẩm nang không?', 'Không. Cẩm nang nằm sẵn trong ứng dụng; sau lần mở đầu tra được khi không có mạng.'),
        ('Chép công thức sang Word được không?', 'Được. Nút chép kèm mã LaTeX; dán vào Word, Zalo được chữ đọc được như x², √x; dán lại vào giấy nháp ISA Calculator thì giữ nguyên phân số, căn.'),
        ('Hình minh họa lấy từ đâu?', 'Là sơ đồ tự vẽ bằng SVG, không theo tỉ lệ, không lấy từ sách giáo khoa.'),
    ],
    ('/', 'Mở cẩm nang', None))

# ---------------------------------------------------------------- 6. Hướng dẫn giao bài
trang(
    'huong-dan-giao-bai-kiem-tra-truc-tuyen', 'Giao bài, kiểm tra',
    'Hướng dẫn giao bài và tổ chức kiểm tra trực tuyến - ISA Calculator',
    'Hướng dẫn giáo viên giao bài, tổ chức kiểm tra trực tuyến bằng ISA Calculator: tạo mã 6 ký tự, đặt thời gian, hạn nộp, '
    'học sinh vào bài, máy chấm, xem kết quả.',
    'Hướng dẫn giao bài và tổ chức kiểm tra trực tuyến',
    'Từng bước để giao một bài luyện tập hay một bài kiểm tra cho lớp: soạn câu, tạo mã, gửi cho học sinh, theo dõi kết quả.',
    ['Mã 6 ký tự', 'Máy tính và giấy nháp trong bài làm', 'Máy tự chấm', 'Miễn phí'],
    muc('giao-vien', 'Phần giáo viên',
        buoc([
            '<b>Mở thẻ Lớp học.</b> Bấm <a href="/?vaitro=gv">mở thẻ Lớp học</a>, hoặc vào <a href="/">cal.isavietnam.app</a>, chọn vai trò <b>Giáo viên</b> (nút vai trò trên thanh tiêu đề) rồi vào thẻ <b>Lớp học</b>. Cách khác: thẻ <b>Luyện tập</b>, bấm <b>Giao bài</b>. Đăng nhập hoặc tạo tài khoản giáo viên.',
            '<b>Chuẩn bị câu hỏi.</b> Ở mục <b>Ngân hàng câu hỏi</b>: thêm câu tự soạn, <b>Tạo từ mẫu ISA</b>, hoặc nhập file CSV. Có thể bỏ qua nếu chỉ giao dạng bài tự sinh.',
            '<b>Tạo bài.</b> Mục <b>Giao bài mới</b>: ghi tên bài (ví dụ “Kiểm tra 15 phút chương 1”), tên lớp (ví dụ 12A1), thời gian (phút), hạn nộp, số lần làm, chọn có trộn thứ tự câu hay không.',
            '<b>Chọn nội dung.</b> Phần 1: chọn câu trong ngân hàng (mọi em cùng đề). Phần 2: chọn dạng bài tự sinh và số câu (mỗi em một bộ số liệu).',
            '<b>Lấy mã.</b> Bấm <b>Tạo mã giao bài</b>. Gửi mã 6 ký tự hoặc đường link cho học sinh qua Zalo, nhóm lớp.',
            '<b>Theo dõi.</b> Mục <b>Bài đã giao</b> → <b>Kết quả</b>: điểm trung bình, thấp nhất, phổ điểm, tỉ lệ đúng theo dạng, bảng điểm. Mục <b>Tiến độ lớp</b> gom các bài của một lớp.',
        ]))
    + muc('hoc-sinh', 'Phần học sinh',
          buoc([
              'Mở đường link thầy cô gửi, hoặc vào <a href="/">cal.isavietnam.app</a>, bấm <b>Vào bài</b> ở thẻ Luyện tập và nhập mã 6 ký tự.',
              'Ghi họ tên và số thứ tự trong lớp, ví dụ “Nguyễn Văn An 01”. Không ghi số điện thoại, ngày sinh, địa chỉ.',
              'Làm bài trong phòng thi toàn màn hình: đề ở bên trái, máy tính cầm tay giả lập ở giữa, giấy nháp bên phải; đồng hồ đếm ngược ở trên.',
              'Bấm <b>Nộp bài</b>. Đáp án và lời giải của câu từ ngân hàng chỉ hiện khi em đã hết lượt làm.',
          ]))
    + muc('to-chuc', 'Gợi ý tổ chức kiểm tra',
          the([
              ('Bài luyện ở nhà', 'Dùng dạng bài tự sinh, cho làm nhiều lần, không đặt thời gian ngắn. Mỗi em giữ điểm cao nhất, em yếu có thể làm lại.'),
              ('Kiểm tra 15 phút', 'Đặt thời gian 15 phút, số lần làm là 1, bật trộn thứ tự câu, đặt hạn nộp ngay sau giờ học.'),
              ('Theo cấu trúc đề tốt nghiệp', 'Trộn câu trắc nghiệm, đúng sai, trả lời ngắn trong ngân hàng; câu đúng sai chấm theo số ý đúng như đề thi.'),
              ('Thi thử học sinh giỏi máy tính cầm tay', 'Chọn các dạng học sinh giỏi (số dư, liên phân số, dãy truy hồi…) ở phần dạng bài tự sinh.'),
              ('Máy được dùng', 'Bài làm dùng máy giả lập học sinh chọn. Mặc định, máy ISACAL 990VN PLUS và fx-9860GIII (không thuộc danh sách máy dùng trong phòng thi ở Việt Nam) bị khóa khi làm bài giao và thi thử. Muốn cho dùng CAS, khi giao bài thầy cô bật <b>Chế độ thi</b> và đánh dấu <b>CAS (máy ISACAL 990VN PLUS)</b>; học sinh khi đó được chọn ISACAL 990VN PLUS. Máy fx-9860GIII vẫn khóa; thi thử học sinh tự làm vẫn khóa cả hai máy.'),
              ('Theo dõi em yếu', 'Ghi tên lớp khi giao bài để mục Tiến độ lớp đánh dấu em có trung bình dưới 5 hoặc điểm đang giảm.'),
          ])
          + '<div class="luu" style="margin-top:14px"><p>Ứng dụng ghép học sinh theo họ tên các em tự nhập (không phân biệt hoa thường, dấu). '
            'Em ghi tên khác nhau ở các bài sẽ thành hai dòng, nên thầy cô dặn lớp ghi tên thống nhất. '
            'Kiểm tra lấy điểm chính thức nên tổ chức có giám sát tại lớp.</p></div>')
    + muc('thong-so', 'Thông số',
          bang([
              ('Mã bài', '6 ký tự; link cal.isavietnam.app/?lop=MÃ mở thẳng màn hình vào bài'),
              ('Thời gian, hạn nộp', 'Thầy cô đặt; quá hạn thì học sinh không vào được'),
              ('Số lần làm', 'Từ 1 lần đến không giới hạn; giữ điểm cao nhất'),
              ('Thang điểm', '10, mỗi câu như nhau; câu đúng sai tính 0,1; 0,25; 0,5; 1 phần điểm theo số ý đúng'),
              ('Thông tin học sinh', 'Chỉ họ tên kèm số thứ tự do em tự nhập; không cần tài khoản'),
              ('Lưu trữ', '180 ngày; tải bảng điểm CSV'),
          ])),
    [
        ('Học sinh có cần tài khoản để làm bài không?', 'Không. Học sinh nhập mã 6 ký tự và họ tên kèm số thứ tự, rồi làm bài.'),
        ('Học sinh làm bài trên điện thoại được không?', 'Được. Trên điện thoại tờ đề nằm phía trên giấy nháp, máy tính cầm tay giả lập dùng được như trên máy tính.'),
        ('Có giới hạn thời gian và số lần làm không?', 'Có. Thầy cô đặt thời gian theo phút, hạn nộp và số lần làm (hoặc không giới hạn). Mỗi em giữ điểm cao nhất.'),
        ('Học sinh có xem được đáp án khi đang làm không?', 'Không. Câu từ ngân hàng được máy chủ chấm theo đáp án của thầy cô; đáp án, lời giải chỉ hiện khi em đã hết lượt làm.'),
        ('Xem kết quả trên máy khác được không?', 'Được, nếu thầy cô dùng tài khoản giáo viên: đăng nhập trên máy nào cũng thấy bài đã giao và kết quả. Nếu giao bài không dùng tài khoản, chép dòng “mã + khóa” để thêm bài trên máy khác.'),
        ('Tải bảng điểm về Excel được không?', 'Được. Bảng điểm và bảng tiến độ lớp tải dạng CSV, mở bằng Excel.'),
    ],
    ('/', 'Mở ISA Calculator để giao bài', None))


# ---------------------------------------------------------------- cân bằng phương trình hóa học (14/12/2026)
# Ví dụ trên trang được tính lại độc lập bằng SymPy (nhân không gian của ma trận bảo toàn nguyên tố),
# không lấy từ mod/can-bang-hoa.js; kiểm thử thiết bị đối chiếu hai cách tính.
def _cbh(pt):
    import sympy
    from urllib.parse import quote

    def nhom(s):
        out, i = {}, 0
        def doc():
            nonlocal i
            nt = {}
            while i < len(s):
                c = s[i]
                if c in '([':
                    i += 1; t = doc(); i += 1; k = so()
                    for x in t: nt[x] = nt.get(x, 0) + t[x] * k
                elif c in ')]':
                    return nt
                else:
                    m = re.match(r'[A-Z][a-z]?', s[i:]); x = m.group(); i += len(x); k = so(); nt[x] = nt.get(x, 0) + k
            return nt
        def so():
            nonlocal i
            m = re.match(r'\d+', s[i:])
            if not m: return 1
            i += len(m.group()); return int(m.group())
        return doc()

    def chat(c):
        q = 0
        m = re.search(r'\^(\d*)([+-])$', c)
        if m:
            q = (int(m.group(1)) if m.group(1) else 1) * (1 if m.group(2) == '+' else -1); c = c[:m.start()]
        nt = {}
        for k, p_ in enumerate(c.split('·')):
            he = 1
            if k:
                m2 = re.match(r'\d+', p_)
                if m2: he = int(m2.group()); p_ = p_[len(m2.group()):]
            for x, v in nhom(p_).items(): nt[x] = nt.get(x, 0) + v * he
        return c, nt, q

    trai, phai = [[chat(x.strip()) for x in re.split(r' \+ ', v)] for v in pt.split(' = ')]
    ds = [(c, 1) for c in trai] + [(c, -1) for c in phai]
    nt = sorted({x for (c, n, q), _ in ds for x in n})
    hang = [[n.get(x, 0) * d for (c, n, q), d in ds] for x in nt]
    if any(q for (c, n, q), _ in ds): hang.append([q * d for (c, n, q), d in ds])
    ns = sympy.Matrix(hang).nullspace()
    assert len(ns) == 1, pt
    v = ns[0]; L = sympy.ilcm(*[x.q for x in v]); v = [int(x * L) for x in v]
    g = 0
    for x in v: g = sympy.igcd(g, x)
    v = [x // g for x in v]
    if v[0] < 0: v = [-x for x in v]
    assert all(x > 0 for x in v), pt

    def hien(c, q):
        h = re.sub(r'(?<=[A-Za-z)\]])(\d+)', r'<sub>\1</sub>', e(c))
        if q: h += f'<sup>{abs(q) if abs(q) > 1 else ""}{"+" if q > 0 else "−"}</sup>'
        return h
    vt = lambda lst, hs: ' + '.join((str(k) if k > 1 else '') + hien(c, q) for (c, n, q), k in zip(lst, hs))
    return (f'<a href="/?pthh={quote(pt)}">{e(pt)}</a>', vt(trai, v[:len(trai)]) + ' → ' + vt(phai, v[len(trai):]))


CBH_VD = [_cbh(x) for x in [
    'Fe + O2 = Fe3O4', 'C3H8 + O2 = CO2 + H2O', 'Al + HNO3 = Al(NO3)3 + NO + H2O', 'Cu + HNO3 = Cu(NO3)2 + NO2 + H2O',
    'KMnO4 + HCl = KCl + MnCl2 + Cl2 + H2O', 'FeS2 + O2 = Fe2O3 + SO2', 'Fe3O4 + HNO3 = Fe(NO3)3 + NO + H2O',
    'MnO4^- + Fe^2+ + H^+ = Mn^2+ + Fe^3+ + H2O', 'Cr2O7^2- + I^- + H^+ = Cr^3+ + I2 + H2O', 'CuSO4·5H2O = CuSO4 + H2O',
    'K4[Fe(CN)6] + KMnO4 + H2SO4 = KHSO4 + Fe2(SO4)3 + MnSO4 + HNO3 + CO2 + H2O']]

trang(
    'can-bang-phuong-trinh-hoa-hoc', 'Cân bằng PTHH',
    'Cân bằng phương trình hóa học trực tuyến, có cách tính - ISA Calculator',
    'Cân bằng phương trình hóa học miễn phí: phản ứng oxi hóa khử, ion (Fe^3+, SO4^2-), muối ngậm nước. '
    'Ra hệ số nguyên nhỏ nhất, bảng kiểm số nguyên tử và hệ phương trình bảo toàn.',
    'Cân bằng phương trình hóa học',
    'Gõ phương trình, ISA Calculator tìm hệ số nguyên dương nhỏ nhất, kèm bảng kiểm số nguyên tử từng nguyên tố '
    'và hệ phương trình bảo toàn để học sinh tự kiểm lại.',
    ['Phân số chính xác, không làm tròn', 'Ion và electron', 'Có cách tính', 'Miễn phí'],
    muc('cach-dung', 'Cách dùng',
        buoc([
            'Mở <a href="/">ISA Calculator</a>, ở nhóm <b>Công cụ</b> bấm <b>Cân bằng PTHH</b>. Hoặc bấm một ví dụ bên dưới để mở thẳng.',
            'Gõ phương trình: các chất cách nhau dấu <kbd>+</kbd>, hai vế cách nhau <kbd>=</kbd> hoặc <kbd>→</kbd>. Ví dụ: <code>Al + HNO3 = Al(NO3)3 + NO + H2O</code>.',
            'Bấm <b>Cân bằng</b> (hoặc phím <kbd>Enter</kbd>). Kết quả có phương trình đã cân bằng, bảng kiểm số nguyên tử hai vế và mục <b>Cách tính</b>.',
            'Bấm <b>Chép phương trình</b> để dán vào bài, hoặc <b>Chép liên kết</b> để gửi cho bạn, cho lớp: người nhận mở liên kết là thấy đúng phương trình đó.',
        ]))
    + muc('vi-du', 'Ví dụ đã cân bằng',
          '<p>Bấm phương trình ở cột trái để mở trong ứng dụng. Hệ số ở cột phải được tính lại độc lập khi sinh trang.</p>'
          + '<div class="bang"><table><tr><th>Phương trình gõ vào</th><td><b>Sau khi cân bằng</b></td></tr>'
          + ''.join(f'<tr><th>{a}</th><td>{b}</td></tr>' for a, b in CBH_VD) + '</table></div>')
    + muc('quy-uoc', 'Cách gõ',
          bang([
              ('Chỉ số', 'Gõ số liền sau kí hiệu: <code>H2SO4</code>, <code>Fe2(SO4)3</code>, <code>K4[Fe(CN)6]</code>'),
              ('Kí hiệu nguyên tố', 'Chữ đầu viết hoa: <code>Co</code> là coban, <code>CO</code> là cacbon monoxit'),
              ('Ion', 'Điện tích sau dấu ^: <code>Fe^3+</code>, <code>SO4^2-</code>, <code>H^+</code>; electron gõ <code>e</code>'),
              ('Muối ngậm nước', 'Dấu chấm giữa: <code>CuSO4·5H2O</code> (gõ <code>CuSO4.5H2O</code> cũng được)'),
              ('Mũi tên', '<code>=</code>, <code>-&gt;</code>, <code>→</code>, <code>⇌</code> đều được hiểu là ngăn hai vế'),
              ('Trạng thái', '<code>(s)</code>, <code>(l)</code>, <code>(g)</code>, <code>(aq)</code>, <code>↑</code>, <code>↓</code> được bỏ qua khi tính'),
          ]))
    + muc('cach-tinh', 'Cách tính (phương pháp đại số)',
          '<p>Đặt hệ số chưa biết cho mỗi chất, ví dụ <i>a</i>Fe + <i>b</i>O<sub>2</sub> → <i>c</i>Fe<sub>3</sub>O<sub>4</sub>. '
          'Mỗi nguyên tố cho một phương trình bảo toàn: Fe: <i>a</i> = 3<i>c</i>; O: 2<i>b</i> = 4<i>c</i>. '
          'Phản ứng có ion thì thêm phương trình bảo toàn điện tích. Hệ này luôn có nghiệm 0; ứng dụng giải bằng phân số chính xác '
          '(không làm tròn), lấy họ nghiệm khác 0 rồi quy về số nguyên dương nhỏ nhất: <i>a</i> = 3, <i>b</i> = 2, <i>c</i> = 1.</p>'
          + '<div class="luu"><p><b>Ứng dụng báo rõ, không đoán hệ số</b> khi:</p>'
          '<p>• hệ chỉ có nghiệm 0 (thiếu chất, sai công thức);</p>'
          '<p>• có nhiều cách cân bằng độc lập, thường do gộp hai phản ứng, ví dụ kim loại tác dụng HNO<sub>3</sub> sinh cả NO và N<sub>2</sub>O: cần thêm tỉ lệ mol hai khí;</p>'
          '<p>• có chất nhận hệ số 0 hoặc âm (chất không tham gia, hoặc đặt nhầm vế).</p>'
          '<p>Công cụ chỉ kiểm bảo toàn nguyên tố và điện tích; nó không cho biết phản ứng có xảy ra trong thực tế hay không.</p></div>'),
    [
        ('Cân bằng phản ứng oxi hóa khử được không?', 'Được. Phương pháp đại số cho cùng hệ số với phương pháp thăng bằng electron khi phương trình có một cách cân bằng duy nhất, ví dụ Al + HNO<sub>3</sub> → Al(NO<sub>3</sub>)<sub>3</sub> + NO + H<sub>2</sub>O ra 1, 4, 1, 1, 2.'),
        ('Phương trình ion thu gọn có cân bằng được không?', 'Được. Gõ điện tích sau dấu ^, ví dụ MnO4^- + Fe^2+ + H^+ = Mn^2+ + Fe^3+ + H2O. Ứng dụng thêm phương trình bảo toàn điện tích.'),
        ('Vì sao có phương trình báo "nhiều cách cân bằng"?', 'Vì phương trình đó là tổng của hai phản ứng độc lập, nên hệ số phụ thuộc tỉ lệ giữa hai phản ứng. Đề bài thường cho thêm tỉ lệ mol sản phẩm; khi đó tách thành hai phương trình để cân bằng.'),
        ('Có dùng được khi làm bài thi không?', 'Không. Trong phòng thi chỉ được dùng máy tính cầm tay theo quy chế. Công cụ này dùng khi học, tự kiểm tra bài làm.'),
    ],
    ('/?pthh=Al%20%2B%20HNO3%20%3D%20Al(NO3)3%20%2B%20NO%20%2B%20H2O', 'Mở công cụ cân bằng', None),
    ngay='2026-12-14', ngay_vn='14/12/2026', en=False)


for t in TRANG:
    ghi_trang(t)

# ---------------------------------------------------------------- sitemap, robots
urls = [(GOC + '/', '1.0', NGAY)] + [(f'{GOC}/{t["slug"]}', '0.8', t.get('ngay', NGAY)) for t in TRANG]
sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
urls = urls + [(f'{GOC}/{x["slug"]}', '0.8', x['ngay']) for x in NGOAI] + [(f'{GOC}/{s}', '0.8', '2026-12-14') for s in CONG_CU] + [(f'{GOC}/{u}', '0.7', '2026-12-11') for u in NGOAI_SITEMAP + [f'en/{t["slug"]}' for t in TRANG if t.get('en', True)]]
urls += [(f'{GOC}/en/{s}', '0.7', '2026-12-14') for s in CONG_CU]
for u, p, ng in urls:
    sm.append(f'  <url><loc>{u}</loc><lastmod>{ng}</lastmod><changefreq>weekly</changefreq><priority>{p}</priority></url>')
sm.append('</urlset>')
with open(os.path.join(DIR, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('\n'.join(sm) + '\n')
with open(os.path.join(DIR, 'robots.txt'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('User-agent: *\nAllow: /\nDisallow: /quan-tri\nDisallow: /api/\n\nSitemap: https://cal.isavietnam.app/sitemap.xml\nSitemap: https://cal.isavietnam.app/sitemap-cau-hoi.xml\n')

print('Đã sinh', len(TRANG), 'trang:', ', '.join(t['slug'] for t in TRANG))
