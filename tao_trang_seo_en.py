# Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
# -*- coding: utf-8 -*-
"""English versions of the static SEO pages for ISA Calculator, https://cal.isavietnam.app.

Run: python tao_trang_seo_en.py
Output: 6 .html files in en/ (same slugs as the Vietnamese pages made by tao_trang_seo.py).
This script does not write sitemap.xml or robots.txt; tao_trang_seo.py lists the en/ pages in the sitemap.
Deploy: copy en/ into the root of the Vercel deployment folder. With cleanUrls on,
/en/gia-lap-may-tinh-580vn-x serves en/gia-lap-may-tinh-580vn-x.html.

Content is a translation of tao_trang_seo.py (figures counted on the app on 9 December 2026).
The FAQ shown on the page and in the JSON-LD come from the same list.
"""
import json, html, os, re

GOC = 'https://cal.isavietnam.app'
NGAY = '2026-12-09'
NGAY_EN = '9 December 2026'
TAC_GIA = 'Luong Viet Hoang'
DON_VI = 'ISA Institute'
DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(DIR, 'en')

TRANG = []  # registered pages
# Hand-written page, not generated here, but listed in the menu, footer and related pages
NGOAI = [dict(slug='isacal-990', menu='ISACAL 990VN PLUS', ngay='2026-12-11',
              mo_ta='The ISA Institute\'s emulated CAS calculator for university and research: symbolic computation, 1000 digits, constant recognition, improper integrals, infinite series, 2D and 3D graphs.')]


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
/* Buttons that open the app with a model chosen: the app reads the model from localStorage 'mtct-model' (same domain) and the interface language from 'isa-lang'. */
document.addEventListener('click',function(ev){var a=ev.target.closest('a[data-may],a[href="/"],a[href^="/?"]');if(!a)return;try{var m=a.getAttribute('data-may');if(m)localStorage.setItem('mtct-model',m);localStorage.setItem('isa-lang','en')}catch(x){}});
</script>"""


def trang(slug, menu, tieu_de, mo_ta, h1, mo_dau, nhan, noi_dung, hoi_dap, nut_app, tu_khoa=''):
    """Register a page; files are written once the list is complete (so the menu has every page)."""
    TRANG.append(dict(slug=slug, menu=menu, tieu_de=tieu_de, mo_ta=mo_ta, h1=h1, mo_dau=mo_dau, nhan=nhan,
                      noi_dung=noi_dung, hoi_dap=hoi_dap, nut_app=nut_app, tu_khoa=tu_khoa))


def nut(app):
    href, chu, may = app
    dm = f' data-may="{may}"' if may else ''
    return f'<a class="nut" href="{href}"{dm}>{chu} <span aria-hidden="true">→</span></a>'


def ghi_trang(t):
    url = f'{GOC}/en/{t["slug"]}'
    url_vi = f'{GOC}/{t["slug"]}'
    menu = ''.join(
        f'<a href="/en/{x["slug"]}"{" aria-current=\"page\"" if x is t else ""}>{e(x["menu"])}</a>' for x in TRANG + NGOAI)
    faq_html = ''.join(f'<details><summary>{e(q)}</summary><p>{a}</p></details>' for q, a in t['hoi_dap'])
    lien_quan = ''.join(
        f'<li><a href="/en/{x["slug"]}">{e(x["menu"])}<small>{e(x["mo_ta"][:96].rsplit(" ", 1)[0])}…</small></a></li>'
        for x in TRANG + NGOAI if x is not t)
    ld = [
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": bo_the(a)}} for q, a in t['hoi_dap']]},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "ISA Calculator", "item": GOC + '/'},
            {"@type": "ListItem", "position": 2, "name": t['menu'], "item": url}]},
        {"@context": "https://schema.org", "@type": "WebPage", "name": t['tieu_de'], "url": url, "description": t['mo_ta'],
         "inLanguage": "en", "dateModified": NGAY,
         "isPartOf": {"@type": "WebSite", "name": "ISA Calculator", "url": GOC + '/'},
         "about": {"@type": "WebApplication", "name": "ISA Calculator", "url": GOC + '/', "applicationCategory": "EducationalApplication",
                   "operatingSystem": "Web browser", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "VND"}},
         "author": {"@type": "Person", "name": TAC_GIA, "jobTitle": "MSc, PhD candidate", "affiliation": {"@type": "Organization", "name": DON_VI}}}]
    ld_html = '\n'.join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False) + '</script>' for x in ld)
    nhan = ''.join(f'<span>{e(x)}</span>' for x in t['nhan'])
    co_may = 'data-may=' in nut(t['nut_app']) or 'data-may=' in t['noi_dung']
    doc = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(t['tieu_de'])}</title>
<meta name="description" content="{e(t['mo_ta'])}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="{TAC_GIA}, {DON_VI}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="vi" href="{url_vi}">
<link rel="alternate" hreflang="en" href="{url}">
<link rel="alternate" hreflang="x-default" href="{url_vi}">
<meta name="theme-color" content="#1f5fae">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/icons/app.svg">
<link rel="apple-touch-icon" href="/icons/app-180.png">
<meta property="og:type" content="article">
<meta property="og:locale" content="en_US">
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
<div class="thanh"><a class="logo" href="/">{LOGO}ISA Calculator</a><nav class="menu" aria-label="Information pages">{menu}<a href="/{t['slug']}" hreflang="vi" lang="vi">Tiếng Việt</a></nav></div>
<div class="bia">
<nav class="vet" aria-label="Breadcrumb"><a href="/">ISA Calculator</a> › {e(t['menu'])}</nav>
<h1>{e(t['h1'])}</h1>
<p class="mo">{t['mo_dau']}</p>
{nut(t['nut_app'])}
<div class="nhan">{nhan}</div>
</div>
</header>
<main>
{t['noi_dung']}
<section id="hoi-dap"><h2>Frequently asked questions</h2>{faq_html}</section>
<section class="keu"><p>ISA Calculator runs right in your browser, with nothing to install.</p>{nut(t['nut_app'])}</section>
<section><h2>Related pages</h2><ul class="lienquan">{lien_quan}</ul></section>
<p class="cn">Page content checked against the app on {NGAY_EN}. Where it says “not verified”, there is no source yet or it has not been tried on a real calculator.</p>
</main>
<footer class="chan"><div class="trong">
<div><b>ISA Calculator</b><br>Emulated handheld calculators, scratch paper, formula handbook, exam practice.<br>Author: {TAC_GIA}, {DON_VI}.<br>Free, no ads. <a href="/">cal.isavietnam.app</a><br>Open source (GPL-3.0): <a href="https://github.com/lvhoang90/isacal" rel="noopener">GitHub</a></div>
<div><b>Pages</b><ul>{''.join(f'<li><a href="/en/{x["slug"]}">{e(x["menu"])}</a></li>' for x in TRANG + NGOAI)}</ul></div>
</div></footer>
{JS_MAY}
</body>
</html>
"""
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, t['slug'] + '.html'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(doc)


def bang(rows):
    return '<div class="bang"><table>' + ''.join(f'<tr><th>{a}</th><td>{b}</td></tr>' for a, b in rows) + '</table></div>'


def the(items, cls=''):
    return '<div class="luoi">' + ''.join(f'<div class="the {cls}"><h3>{a}</h3><p>{b}</p></div>' for a, b in items) + '</div>'


def buoc(items):
    return '<ol class="buoc">' + ''.join(f'<li>{x}</li>' for x in items) + '</ol>'


def muc(id_, h, body):
    return f'<section id="{id_}"><h2>{h}</h2>{body}</section>'


PHONG_THI = ('Circular 24/2024/TT-BGDĐT (regulations for the national high-school graduation exam), Article 21, clause 4, point b, only allows handheld calculators '
             '“with no text-editing function and no memory card”. The regulations contain no list of models.')

# ---------------------------------------------------------------- 1. fx-580VN X
trang(
    'gia-lap-may-tinh-580vn-x', '580VN X emulator',
    'Free online 580VN X calculator emulator - ISA Calculator',
    'Free online Casio fx-580VN X calculator emulator: Vietnamese MENU, OPTN, equations, inequalities, matrices, vectors, statistics. '
    'Key-by-key guides, nothing to install.',
    'Online 580VN X calculator emulator',
    'ISA Calculator emulates the ClassWiz fx-580VN X handheld calculator in your browser. '
    'You press keys as on the real calculator, with scratch paper alongside and a mode that shows students which key to press, one key at a time.',
    ['Free', 'No ads', 'Nothing to install', 'Works on phones and computers'],
    muc('gioi-thieu', 'What the fx-580VN X offers on ISA Calculator',
        '<p>The fx-580VN X is a ClassWiz model named in official letter 1986/BGDĐT-CNTT of the Ministry of Education and Training (17 May 2021) on handheld calculators allowed in exam rooms. '
        'The emulator in ISA Calculator rebuilds the calculator\'s keyboard, natural display and menu system, '
        'with the MENU order following Casio\'s user\'s guide and the BITEX (2018) product introduction document.</p>'
        + the([
            ('12-mode MENU', 'Calculate, Complex, Base-N, Matrix, Vector, Statistics, Distribution, Table, Equation, Inequality, Verify, Ratio.'),
            ('Equations and inequalities', 'Systems with 2 to 4 unknowns, polynomials of degree 2 to 4; for cubics the coordinates of the maximum and minimum are also shown. Inequalities of degree 2 to 4, with results laid out along the number line.'),
            ('Matrices and vectors', 'MatA to MatD, VctA to VctD; determinant, inverse, transpose, dot product, cross product, angle between two vectors.'),
            ('Statistics and distributions', 'One-variable and two-variable statistics, regression types; normal, binomial and Poisson distributions; the P( Q( R( ▶t functions.'),
            ('Arithmetic and display', 'Exact fractions, roots and π; recurring decimals; division with remainder ÷R; degrees-minutes-seconds; Fix, Sci, Norm, ENG and 11 engineering symbols (k, M, m, μ…).'),
            ('Constants and unit conversion', '47 scientific constants in 6 categories (CONST) and unit conversion commands in 9 categories (CONV), following the tables in the user\'s guide.'),
            ('Base-N', '32-bit binary grouped in blocks of 4 digits as on the real calculator; Neg, Not, and, or, xor, xnor; prefixes d, h, b, o.'),
            ('Calculus', 'CALC, SOLVE, integral ∫, derivative d/dx, sum Σ, product Π, STO, RCL, Ans, PreAns.'),
        ]))
    + muc('huong-dan', 'How to use the 580VN X emulator',
          buoc([
              'Open <a href="/" data-may="c580vnx">cal.isavietnam.app</a>. In the <b>Model</b> box (Home tab) choose <b>CASIO fx-580VN X</b>. The app remembers your choice for next time.',
              'Press keys with the mouse, by touch or on a laptop keyboard: <kbd>0</kbd>-<kbd>9</kbd>, <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> <kbd>/</kbd>, <kbd>Enter</kbd> is =, <kbd>Backspace</kbd> is DEL, <kbd>Esc</kbd> is AC.',
              'Press <b>MENU</b> to choose a mode. You can also tap an icon on the screen to select it; the real calculator has no touch screen, so this is an extra of the emulator.',
              'The <b>↧ Paper</b> button next to the model name writes the calculation and result onto the scratch paper on the right.',
              'To learn the key sequence: open the <b>Practice</b> tab, choose a problem type, press <b>New problem</b> and then <b>Key by key</b>. The next key to press lights up orange on the calculator; if you press a wrong key, the app tells you the right one.',
          ]))
    + muc('do-chinh-xac', 'Accuracy and key-sequence tests',
          '<p>Two automated test suites come with the app\'s source code:</p>'
          + the([
              ('Against reference mathematical answers', '226 cases (arithmetic, trigonometry, logarithms, integrals, derivatives, complex numbers, polynomial roots, systems of equations, statistics, distributions) compared with answers computed with the mpmath library to 30 digits: 226/226 passed. An extended round of 169 cases (inequalities, fraction recognition, roots, π, unit conversion, constants, Base-N) also passed.'),
              ('Against the screens in Casio\'s user\'s guide', '163 examples from Casio\'s Vietnamese web edition of the fx-580VN X user\'s guide were keyed in. Of the 318 steps with figures to compare, 302 match the real calculator\'s screen. 16 steps still differ: 8 because of random numbers and message language (the app defaults to Vietnamese), 2 because the user\'s guide lacks data, and 6 for which there is not yet enough data to fix them.'),
          ], 'la')
          + '<div class="luu" style="margin-top:14px"><p><b>Limits.</b> The emulator does not use the manufacturer\'s ROM, so it is not an exact copy. '
            'The app computes with 64-bit floating-point numbers, rounds to 15 digits and displays 10 digits; calculations close to the limits may differ in the last digit. '
            'When an equation has several solutions, SOLVE may find a different one from the one the real calculator picks. '
            'Not verified: the order of cubic roots, and how two solution intervals of an inequality are written on one line.</p></div>')
    + muc('thong-so', 'Emulator specifications',
          bang([
              ('Model', 'Casio ClassWiz fx-580VN X'),
              ('Display', 'Natural display (fractions, roots and powers as in textbooks), 10 digits'),
              ('Computation', '64-bit floating point, rounded to 15 significant digits'),
              ('Modes (MENU)', '12: Calculate, Complex, Base-N, Matrix, Vector, Statistics, Distribution, Table, Equation, Inequality, Verify, Ratio'),
              ('SETUP', '3 pages: Input/Output, Angle Unit, Number Format, Engineer Symbol, Fraction Result, Complex, Statistics, Equation/Func, Table, Recurring Dec'),
              ('Constants, unit conversion', '47 constants (CONST), 9 unit conversion categories (CONV)'),
              ('Laptop keyboard', 'Yes: digits, operators, ^, ( ), Enter, Backspace, Esc, arrow keys, x, p (π), s c t (sin cos tan), r (square root)'),
              ('Devices', 'Browser on computers, tablets and phones; can be installed as an app (PWA) and works offline after the first visit'),
              ('Price', 'Free, no ads'),
              ('Exam rooms', 'Named in CV 1986/BGDĐT-CNTT (2021) and CV 2318/BGDĐT-CNTT (2022), official letters of the Ministry of Education and Training. The web emulator is for study only and is not for use in the exam room'),
          ]))
    + muc('cac-may-khac', 'Other calculators in ISA Calculator',
          '<p>Besides the fx-580VN X, the app has 17 other models: Casio fx-500MS, fx-570MS, fx-570ES PLUS, fx-570VN PLUS, '
          '<a href="/en/gia-lap-may-tinh-880btg">fx-880BTG</a>, fx-880BTG PLUS, fx-9860GIII; VinaCal 500MS, 570MS, 570ES PLUS II, 570EX PLUS, '
          '680EX PLUS, 680EX PLUS III; Thiên Long Flexio FX590VN, FX680VN, FX799VN; <a href="/en/isacal-990">ISACAL 990VN PLUS</a> (ISA\'s calculator for university, not for exams). '
          'The VinaCal and Flexio models are built from the manufacturers\' photos and have not been checked against the real calculators.</p>'),
    [
        ('Does the 580VN X emulator on ISA Calculator cost anything?', 'No. ISA Calculator is free, has no ads and needs no account to use the calculators. The one exception is the AI math solver for problems you type in yourself, which can be used free once.'),
        ('Do I need to install anything?', 'No. Open cal.isavietnam.app in a browser and it works. You can add it to your home screen like an app; after the first visit, the calculator and scratch paper work without an internet connection.'),
        ('Is the emulator 100% identical to a real fx-580VN X?', 'No. The emulator does not contain the manufacturer\'s ROM. Of the 318 steps with figures to compare against Casio\'s user\'s guide, 302 match the real calculator\'s screen. The last digit of calculations close to the limits, and the SOLVE result when an equation has several solutions, may differ from the real calculator.'),
        ('Can I use a laptop keyboard?', 'Yes. Digit keys, + - * /, ^, brackets, Enter (=), Backspace (DEL), Esc (AC), arrow keys, x, p (π), s c t (sin cos tan), r (square root). While you are typing text on the scratch paper, keystrokes go into the text box.'),
        ('Can the fx-580VN X be taken into an exam room?', 'The fx-580VN X is named in CV 1986/BGDĐT-CNTT (17 May 2021) and CV 2318/BGDĐT-CNTT (3 June 2022), official letters of the Ministry of Education and Training. The regulations for Vietnam\'s national high-school graduation exam (TT 24/2024/TT-BGDĐT) only set criteria: no text editing and no memory card. Students should check the regulations for the current year\'s exam.'),
        ('Are there key-by-key guides for each problem type?', 'Yes. The Practice tab has 95 problem types. In the types that have Key by key mode, the next key to press lights up orange on the emulator, and the Show me how button presses the keys one by one for the student to watch.'),
    ],
    ('/', 'Open the fx-580VN X emulator', 'c580vnx'))

# ---------------------------------------------------------------- 2. fx-880BTG
trang(
    'gia-lap-may-tinh-880btg', '880BTG emulator',
    'Free online 880BTG calculator emulator - ISA Calculator',
    'Free online Casio fx-880BTG (ClassWiz CW) calculator emulator: HOME, CATALOG, TOOLS, spreadsheet, Math Box. '
    'Press keys as on the real calculator, with scratch paper and practice.',
    'Online 880BTG calculator emulator',
    'ISA Calculator emulates the Casio fx-880BTG handheld calculator, ClassWiz CW series, in your browser. '
    'The key layout and SHIFT functions follow Casio\'s fx-880BTG user\'s guide.',
    ['Free', 'No ads', 'fx-880BTG PLUS included', 'Nothing to install'],
    muc('gioi-thieu', 'What the fx-880BTG offers on ISA Calculator',
        '<p>The fx-880BTG is named in official letter 2318/BGDĐT-CNTT of the Ministry of Education and Training (3 June 2022). It belongs to the ClassWiz CW series, which organizes its keys differently from the fx-580VN X: '
        'a HOME screen, the SETTINGS, VARIABLE, FUNCTION, CATALOG, TOOLS and FORMAT keys, and an EXE key. '
        'The emulator follows Casio\'s fx-880BTG user\'s guide; the order of the HOME screen follows pages 18 to 20 of the guide.</p>'
        + the([
            ('HOME with 13 apps', 'Calculate, Statistics, Distribution, Spreadsheet, Table, Equation, Inequality, Complex, Base-N, Matrix, Vector, Ratio, Math Box.'),
            ('CATALOG as on the real calculator', '∫, d/dx, Σ, nPr, nCr, eˣ, 10ˣ are in CATALOG, where the fx-880BTG puts them.'),
            ('Spreadsheet', 'Spreadsheet A1:E45, following the Spreadsheet section of the user\'s guide.'),
            ('Math Box', 'The Math Box app of the ClassWiz CW series.'),
            ('fx-880BTG PLUS', 'The key layout matches the product photo on casio.com/vn; according to the manufacturer\'s specification page, its calculation functions are the same as the fx-880BTG. Four case colors to choose from: black, green, pink, white.'),
            ('Works with the scratch paper', 'The ↧ Paper button writes the calculation and result onto the A4 sheet alongside; draw graphs and look up the handbook within the app.'),
        ]))
    + muc('huong-dan', 'How to use the 880BTG emulator',
          buoc([
              'Open <a href="/" data-may="c880btg">cal.isavietnam.app</a>. In the <b>Model</b> box choose <b>CASIO fx-880BTG</b> (or fx-880BTG PLUS).',
              'Press <b>HOME</b> to open the apps screen, use the arrow keys and then <b>OK</b>, or tap an icon on the screen directly.',
              'For integrals, derivatives, sums and combinations: open <b>CATALOG</b> and choose the command, as on the real calculator.',
              'Finish a calculation with the <b>EXE</b> key (or <kbd>Enter</kbd> on a laptop keyboard).',
              'Practice by problem type: <b>Practice</b> tab, choose a type, press <b>Key by key</b>; the guided key sequence changes with the selected model.',
          ]))
    + muc('kiem-thu', 'Testing and limits',
          '<p>The key-by-key guides were tested by having the emulator press the keys itself on 4 models, including the fx-880BTG, and comparing the result on the screen with the answer computed by the program. '
          'This is a check against the emulator; the sequences have not yet been tried on the real calculator.</p>'
          '<div class="luu"><p><b>Not verified on the real calculator:</b> the order of menu items and the empty-cell values of the Spreadsheet; some CATALOG items; secondary key labels. '
          'The automated comparison against the screens in the user\'s guide has so far only been done for the fx-580VN X. No document has been found that allows the fx-880BTG PLUS model by name in exam rooms.</p></div>')
    + muc('thong-so', 'Emulator specifications',
          bang([
              ('Model', 'Casio ClassWiz CW fx-880BTG; fx-880BTG PLUS also included'),
              ('Navigation keys', 'HOME, SETTINGS, VARIABLE, FUNCTION, CATALOG, TOOLS, FORMAT, EXE'),
              ('Apps (HOME)', '13: Calculate, Statistics, Distribution, Spreadsheet, Table, Equation, Inequality, Complex, Base-N, Matrix, Vector, Ratio, Math Box'),
              ('Spreadsheet', 'A1:E45'),
              ('Computation', '64-bit floating point, rounded to 15 digits, 10 digits displayed'),
              ('Devices', 'Browser on computers, tablets and phones; can be installed as an app (PWA)'),
              ('Price', 'Free, no ads'),
              ('Exam rooms', 'The fx-880BTG is named in CV 2318/BGDĐT-CNTT (2022). fx-880BTG PLUS: not verified. The web emulator is for study only'),
          ]))
    + muc('so-sanh', 'fx-880BTG or fx-580VN X?',
          '<p>Both calculators are in the ClassWiz family. The fx-580VN X uses an icon MENU and the OPTN key; the fx-880BTG uses HOME, CATALOG and TOOLS. '
          'Students should practice on the exact model they will use in the exam. See also the <a href="/en/gia-lap-may-tinh-580vn-x">580VN X emulator</a>.</p>'),
    [
        ('Is the fx-880BTG emulator free?', 'Yes. ISA Calculator is free, has no ads and needs no account to use the calculators.'),
        ('Where are integrals and derivatives on the fx-880BTG?', 'In CATALOG, as on the real calculator: ∫, d/dx, Σ, nPr, nCr, eˣ, 10ˣ. Press CATALOG, choose the group and then the command.'),
        ('How does the fx-880BTG PLUS differ from the fx-880BTG?', 'According to the specification page on casio.com/vn (viewed 9 December 2026), the calculation functions are the same; they differ in power supply (the PLUS runs on AAA batteries only). In ISA Calculator both have the same key layout, and the PLUS comes in 4 case colors to choose from.'),
        ('Can the fx-880BTG be taken into an exam room?', 'The fx-880BTG is named in CV 2318/BGDĐT-CNTT (3 June 2022), an official letter of the Ministry of Education and Training. The regulations for Vietnam\'s national high-school graduation exam (TT 24/2024/TT-BGDĐT) only set criteria: no text editing and no memory card. For the fx-880BTG PLUS, a document naming it specifically has not been verified.'),
        ('Is the emulator completely identical to the real calculator?', 'No. The key layout follows Casio\'s user\'s guide, but some CATALOG items, the Spreadsheet menu and secondary key labels have not been checked against the real calculator. The app does not use the manufacturer\'s ROM.'),
        ('Can I use it on a phone?', 'Yes. On narrow screens the app switches to a single column, with a button to switch between Calculator and Scratch paper.'),
    ],
    ('/', 'Open the fx-880BTG emulator', 'c880btg'))

# ---------------------------------------------------------------- 3. Scratch paper
trang(
    'giay-nhap-toan-hoc-truc-tuyen', 'Math scratch paper',
    'Online math scratch paper: type formulas, draw figures - ISA Calculator',
    'Free online math scratch paper: A4 sheets, pens, ruler, set squares, compass, protractor, formula typing, function graphs, PDF and Word export. '
    'Use it alongside the emulated handheld calculator.',
    'Online math scratch paper',
    'An A4 sheet beside the emulated handheld calculator. Write by hand, type formulas, rule lines, draw with a compass, plot function graphs, then save as PDF or Word.',
    ['Free', 'Saved on your device', 'LaTeX-style formula typing', 'Works with a stylus'],
    muc('dung-cu', 'Tools on the scratch paper',
        the([
            ('Three pens, three ink colors', 'Fountain pen (the stroke gets thicker or thinner with speed and responds to stylus pressure), ballpoint, pencil; blue, purple and black ink.'),
            ('Eraser and correction pen', 'The eraser only removes pencil and compass strokes, like a real eraser. The correction pen paints white over ink strokes.'),
            ('Ruler, set squares, protractor', '15 cm ruler, 30° - 60° set square, 45° set square, 180° protractor. Drag to move, drag the orange dot to rotate (snaps every 15°). Hold the pen against an edge and the stroke runs straight along it, including the inner edges of the set squares and both arcs of the protractor.'),
            ('Compass', 'Click the center, drag out the radius; the radius is shown in cm.'),
            ('Formula typing', 'Type <kbd>^</kbd> for an exponent, <kbd>_</kbd> for a subscript, <kbd>/</kbd> for a fraction, <kbd>-&gt;</kbd> for an arrow; &lt;=, &gt;=, != turn into ≤ ≥ ≠ automatically. The LaTeX-style formula font comes from KaTeX.'),
            ('Templates by subject', 'Math, Physics, Chemistry, Biology: fractions, roots, absolute value, vectors, systems of equations, integrals, sums, limits, logarithms, chemical equations with reaction conditions.'),
            ('Math keypad', 'Type formulas with the mouse or by touch, with pages for digits, letters and Greek letters, and a column of functions. On phones, the device\'s on-screen keyboard does not pop up.'),
            ('Function graphs', 'Plot up to 5 functions at once; intercepts with the axes, maxima and minima are marked automatically. The Draw on paper button copies the graph onto the sheet as a drawing 9 cm wide.'),
            ('Copy and paste formulas', 'Formulas are copied with their LaTeX code; paste LaTeX from Word, Overleaf, or web pages that use MathML, KaTeX or MathJax. Pasting into Word or Zalo gives readable text such as x², √x.'),
        ]))
    + muc('huong-dan', 'How to use the scratch paper',
          buoc([
              'Open <a href="/">cal.isavietnam.app</a>. The calculator is on the left and the A4 sheet on the right. On a phone, use the <b>Calculator</b> and <b>Scratch paper</b> buttons at the top of the page to switch.',
              'The <b>Type</b> tool is on when the app opens: click on the paper and type. To write by hand, choose Fountain pen, Ballpoint or Pencil in the <b>Pen</b> tab.',
              'Open the <b>Rulers</b> tab to place the ruler, set squares and protractor on the paper; click again to put them away.',
              'Use <b>Move</b> to drag graphs, formulas and strokes; drag over an empty area to select several items. <kbd>Delete</kbd> removes the selection.',
              'Zoom in and out with <kbd>Ctrl</kbd> + mouse wheel, a two-finger pinch or the slider in the bottom corner (50% to 400%). Hold <kbd>Space</kbd> and drag to move the sheet.',
              '<b>Page</b> tab, File group: Save file .calisa (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd>), Export PDF, Export Word (.docx), Print. Reopen with the Open button or by dragging the file onto the paper.',
          ]))
    + muc('thong-so', 'Specifications',
          bang([
              ('Paper size', 'White A4, 21 × 29.7 cm, multiple sheets, scrolls vertically on short screens'),
              ('Zoom', '50% to 400%'),
              ('Rulers', '15 cm ruler, 30° - 60° set square, 45° set square, 180° protractor; sizes use the browser\'s centimetre (1 cm = 37.8 px), which may differ from a real centimetre depending on the screen'),
              ('Undo', '<kbd>Ctrl</kbd>+<kbd>Z</kbd>, redo <kbd>Ctrl</kbd>+<kbd>Y</kbd>; clearing a sheet can also be undone'),
              ('Saving', 'Saved automatically in the browser after every stroke; <kbd>Ctrl</kbd>+<kbd>S</kbd> saves at once. Clearing the browser\'s data deletes it'),
              ('File formats', '.calisa (sheet data, compressed and encrypted so that only ISA Calculator can read it), PDF, Word .docx (one image page per sheet, with data for reopening)'),
              ('Privacy', 'The scratch paper is stored on the device you are using and is not sent anywhere'),
              ('Price', 'Free, no ads'),
          ]))
    + '<div class="luu"><p><b>Note for real exams.</b> TT 24/2024/TT-BGDĐT bans bringing “carbon paper, correction pens” into the exam room. '
      'The correction pen tool in the app is for practice only. A Word file that Word has saved over may lose the data needed to reopen it.</p></div>',
    [
        ('Does the scratch paper save automatically?', 'Yes. Strokes and text are saved in the browser of the device you are using after every stroke. To move to another device, save a .calisa file or export PDF or Word, then reopen it with the Open button.'),
        ('How do I type fractions and exponents on the scratch paper?', 'Choose Type and click on the paper. Type ^ for an exponent, _ for a subscript, / for a fraction. The Formulas tab has templates for fractions, roots, systems, integrals and chemical equations; the Math keypad lets you type with the mouse or by touch.'),
        ('Can I draw with a ruler and compass?', 'Yes. The Rulers tab has a 15 cm ruler, two set squares and a 180° protractor; hold the pen against an edge and the stroke runs straight along it. Compass: click the center, then drag out the radius.'),
        ('Can I put function graphs on the paper?', 'Yes. The Graph button plots up to 5 functions and marks intersections and extrema. The Draw on paper button copies the current view onto the sheet as a drawing.'),
        ('Can I export the scratch paper to PDF or Word?', 'Yes. The Page tab, File group, has Export PDF, Export Word (.docx) and Print. Each sheet becomes one page; the file includes the data, so it can be reopened in ISA Calculator.'),
        ('Can I copy formulas from ChatGPT or Word into the scratch paper?', 'Yes. Paste LaTeX code, or MathML, KaTeX or MathJax formulas, into a text box on the paper and you get fractions, roots and exponents as when typing. If plain text arrives with broken lines, the app tries to rebuild the formula; it may guess wrong, so check the result.'),
    ],
    ('/', 'Open the scratch paper', None))

# ---------------------------------------------------------------- 4. Tools for teachers
trang(
    'cong-cu-day-hoc-toan-cho-giao-vien', 'Tools for teachers',
    'Math teaching tools for teachers: assignments, question bank - ISA Calculator',
    'Free math teaching tools for teachers: a question bank with multiple-choice, true/false and short-answer questions; assign work with a 6-character code; '
    'automatic marking, result statistics, class progress.',
    'Math teaching tools for teachers',
    'ISA Calculator helps teachers build a question bank, assign work to a class with a 6-character code, let the app do the marking and see results by student, by problem type and by class.',
    ['Free', 'No email or phone number collected', 'Automatic marking', 'Download marks as CSV'],
    muc('tinh-nang', 'What teachers can do',
        the([
            ('Question bank', 'Three question types, as in Vietnam\'s national high-school graduation exam: multiple choice with 4 options, true/false with 4 statements, short answer. Tag each question with a topic, grade 6 to 12 or university, a level (recognition, comprehension, application, advanced application), and the chapter and lesson in the textbook. Filter and search by question text and topic.'),
            ('Questions with formulas', 'Write formulas between $ signs, for example $x^2-5x+6=0$; a preview appears right below. Add a solution and calculator hints for students to see after they submit.'),
            ('Create questions from ISA templates', 'Choose a ready-made problem type and the app generates a question with concrete numbers, the answer and a solution; edit it and save.'),
            ('Import from Excel', 'Import many questions from a CSV file (open and edit it in Excel, save as CSV UTF-8) following the template file you can download in the app.'),
            ('95 auto-generated problem types', 'When you assign an auto-generated problem type, each student gets a different set of numbers and the app marks the answers. Covers Math grades 6 to 12, Natural Science grades 8 and 9, Physics, Chemistry and Biology following the textbooks, and problem types from handheld-calculator competitions for gifted students.'),
            ('Assign with a code', 'Set the assignment name, class, time limit, deadline, number of attempts, and whether to shuffle the question order. The app creates a 6-character code and a link to send to students.'),
            ('Assignment results', 'Number of students who have submitted, average mark, lowest mark, mark distribution, percentage correct by problem type (weakest types first), percentage correct for each question you wrote (hardest first), marks table downloadable as CSV.'),
            ('Class progress', 'Groups the assignments of one class: class average, students who need attention (average below 5 or falling marks), and whether marks are improving or falling once 4 assignments have been done.'),
            ('Classroom tools', 'Project the emulated handheld calculator to show key sequences one key at a time, plot graphs, look up the formula handbook, or have the whole class sit a 22-question, 90-minute mock exam.'),
        ]))
    + muc('cach-cham', 'How marking works',
          '<p>Marks are out of 10, with every question worth the same. A true/false question earns 0.1, 0.25, 0.5 or 1 of its points depending on the number of correct statements, as in the national high-school graduation exam. '
          'Short-answer questions: the answer is a number (2.35 or −12 or 3/4); if the tolerance is left blank, an answer counts as correct when it is off by no more than half a unit in the last digit '
          '(an answer of 2.35 accepts 2.345 to 2.355); set the tolerance to 0 to require exactly the answer given. '
          'Questions from the bank are marked by the server against the teacher\'s answer key; students cannot see the answers while they work. '
          'Each student keeps their highest mark across submissions. Assignment codes and results are kept for 180 days.</p>')
    + muc('bat-dau', 'Get started in 4 steps',
          buoc([
              'Press <a href="/?vaitro=gv">Open the Class tab</a>: the app selects the Teacher role and opens the <b>Class</b> tab (New assignment, Assignments, Question bank, Class progress). Alternatively, go to the <b>Practice</b> tab and press <b>Assign</b>.',
              'Create a teacher account: username, password, full name, school (optional). You can also press “Continue without an account”; your assignments can then only be seen on the device you are using.',
              'Write questions in the <b>Question bank</b> section, or skip this and use auto-generated problem types.',
              'In the <b>New assignment</b> section: choose questions, choose problem types, set the time limit and deadline, then press <b>Create code</b>. See the details in the <a href="/en/huong-dan-giao-bai-kiem-tra-truc-tuyen">guide to assigning work and running online tests</a>.',
          ]))
    + muc('thong-so', 'Specifications',
          bang([
              ('Question types', 'Multiple choice with 4 options, true/false with 4 statements, short answer'),
              ('Question tagging', 'Topic; grade 6 to 12, university; level: recognition, comprehension, application, advanced application; chapter and lesson in the textbook'),
              ('Auto-generated problem types', '95 types, a different set of numbers for each student'),
              ('Assignment code', '6 characters; link in the form cal.isavietnam.app/?lop=CODE'),
              ('Assignment options', 'Name, class, time limit (minutes), deadline, number of attempts (or unlimited), shuffled question order'),
              ('Data export', 'Marks table and class progress table as CSV'),
              ('Storage', 'Assignment codes and results are kept for 180 days'),
              ('Teacher data', 'The server stores only the username, full name, school and a hash of the password; no email or phone number is collected. If you forget your password, ask an ISA administrator to reset it'),
              ('Price', 'Free'),
          ])),
    [
        ('Do teachers have to pay to use ISA Calculator?', 'No. The teacher account, question bank, assigning work and viewing results are all free.'),
        ('Do I need an email address to create a teacher account?', 'No. You only need a username (4 to 24 characters) and a password of at least 8 characters with both letters and digits. Your full name and school are shown on assignments. If you forget your password, ask an ISA administrator to reset it.'),
        ('Does every student get the same test?', 'Questions taken from the bank are the same for every student. Questions from auto-generated problem types give each student a different set of numbers, and the app marks them against the computed answer.'),
        ('Can I import questions I already have in Excel?', 'Yes. Save the sheet as CSV UTF-8 following the template file you can download in the app: one question per row, with columns for question type, question text, options, answer, tolerance, topic, grade, level, chapter and lesson, and solution.'),
        ('How are true/false questions marked?', 'By the number of correct statements: 0.1, 0.25, 0.5 or 1 of the question\'s points, as in the national high-school graduation exam.'),
        ('How long are results kept?', 'Assignment codes and results are kept for 180 days. Teachers should download the CSV marks table to keep them longer.'),
    ],
    ('/?vaitro=gv', 'Open the Class tab for teachers', None))

# ---------------------------------------------------------------- 5. Formula handbook
TOAN = 'Propositions, sets; Quadratic functions, quadratic trinomials; Metric relations in triangles; Vectors in the plane; Coordinates in the plane; Combinatorics, probability; Statistics; Trigonometry; Sequences, limits; Exponents, logarithms; Derivatives; Applications of derivatives; Antiderivatives, integrals; Solid geometry; Coordinates in space'
LY = 'Kinematics; Dynamics; Energy, work, power; Momentum; Circular motion; Deformation of solids; Oscillations; Waves; Electric fields; Electric current, circuits; Thermal physics; Ideal gases; Magnetic fields; Nuclear physics; Physical constants'
HOA = 'Basic calculations; Atomic structure; Redox reactions; Energy, reaction rates; Halogens; Chemical equilibrium, pH; Nitrogen, sulfur; General organic chemistry; Grade 12 organic chemistry; Electrochemistry, metals'
SINH = 'Cells, cell division; Energy, metabolism; Genetic material; Laws of inheritance; Population genetics; Ecology'
trang(
    'cam-nang-cong-thuc-toan-ly-hoa-sinh', 'Formula handbook',
    'Math, Physics, Chemistry, Biology formula handbook for grades 10, 11, 12 - ISA Calculator',
    'Math, Physics, Chemistry and Biology formula handbook for grades 10, 11, 12: 173 entries, 46 topics, a periodic table of 118 elements. '
    'Checked against the textbooks, search without diacritics, free.',
    'Math, Physics, Chemistry and Biology formula handbook',
    'Look up grade 10, 11 and 12 formulas by subject and by grade, and search without typing Vietnamese diacritics. Every formula can be copied with its LaTeX code or placed straight onto the scratch paper.',
    ['173 entries', '46 topics', 'Periodic table of 118 elements', 'Checked against textbooks'],
    muc('noi-dung', 'What the handbook contains',
        bang([
            ('Math (15 topics, 71 entries)', TOAN),
            ('Physics (15 topics, 46 entries)', LY),
            ('Chemistry (10 topics, 36 entries)', HOA + '. Includes a periodic table of 118 elements.'),
            ('Biology (6 topics, 20 entries)', SINH),
        ])
        + '<p class="cn">Topic and entry counts taken from the app on ' + NGAY_EN + '.</p>')
    + muc('doi-chieu', 'Checked against the textbooks',
          '<p>All four subjects were checked entry by entry against the grade 10, 11 and 12 textbooks of the unified textbook set (Kết nối tri thức với cuộc sống content, “Connecting knowledge with life”) on 8 December 2026. '
          'After the check, the handbook added conditions, changed notation to match the textbooks (for example ℰ, 𝒫, DNA, allele) and added formulas that the textbooks contain. '
          'Lines that go beyond the textbooks are labelled “outside the textbook” or “derived”; grade 9 knowledge that needs recalling is labelled “review”.</p>'
          '<div class="luu"><p>The illustrations in the handbook are diagrams drawn for the app, not to scale and not taken from the textbooks. '
          'The periodic table has IUPAC names and commonly used names, atomic masses, electron configurations up to Z = 103, and Pauling electronegativity for common elements.</p></div>')
    + muc('tinh-nang', 'How to use the handbook',
          the([
              ('Filter by subject and grade', 'Choose Math, Physics, Chemistry or Biology; filter by grade 10, 11, 12. The topic list follows the part you are reading.'),
              ('Search without diacritics', 'Typing “tich phan” still finds “tích phân” (integral). The Search commands box (Alt+Q) in the title bar also searches the handbook.'),
              ('Copy with LaTeX', 'The copy button puts the formula on the clipboard with its LaTeX code; pasting into the scratch paper gives back fractions and roots; pasting into Word or Zalo gives readable text.'),
              ('Onto the paper', 'Place a formula straight onto the scratch paper to carry on working.'),
              ('Save entries you use often', 'Press ☆ to save; the ★ Saved tab collects the saved entries.'),
              ('Use with the calculator', 'After looking up a formula, work it out right away on the emulated fx-580VN X, fx-880BTG or another calculator on the same screen.'),
          ]))
    + muc('huong-dan', 'Opening the handbook',
          buoc([
              'Open <a href="/">cal.isavietnam.app</a>.',
              'Press the <b>Handbook</b> button in the Home, Formulas or Practice tab.',
              'Choose a subject in the left column, filter by grade, or type in the search box.',
              'For Chemistry, press <b>⚛ Periodic table</b> to see the 118 elements.',
          ])),
    [
        ('How many formulas does the handbook have?', '173 entries in 46 topics: Math 71 entries, Physics 46, Chemistry 36, Biology 20 (counted on 9 December 2026). Each entry may contain several lines of formulas.'),
        ('Do the formulas match the textbooks?', 'All four subjects were checked entry by entry against the grade 10, 11 and 12 textbooks of the unified set (Kết nối tri thức content) on 8 December 2026 and corrected to match. Lines that go beyond the textbooks are clearly labelled “outside the textbook” or “derived”.'),
        ('Is there a periodic table?', 'Yes, with 118 elements, including IUPAC names and commonly used names, atomic masses, electron configurations up to Z = 103, and Pauling electronegativity for common elements.'),
        ('Do I need an internet connection to use the handbook?', 'No. The handbook is built into the app; after the first visit it works offline.'),
        ('Can I copy formulas into Word?', 'Yes. The copy button includes the LaTeX code; pasting into Word or Zalo gives readable text such as x², √x; pasting back into the ISA Calculator scratch paper keeps fractions and roots as they were.'),
        ('Where do the illustrations come from?', 'They are diagrams drawn in SVG for the app, not to scale and not taken from the textbooks.'),
    ],
    ('/', 'Open the handbook', None))

# ---------------------------------------------------------------- 6. Assignment guide
trang(
    'huong-dan-giao-bai-kiem-tra-truc-tuyen', 'Assignments, tests',
    'Guide to assigning work and running online tests - ISA Calculator',
    'How teachers assign work and run online tests with ISA Calculator: create a 6-character code, set a time limit and deadline, '
    'students join, the app marks, view the results.',
    'Guide to assigning work and running online tests',
    'Step by step, how to give a class a practice assignment or a test: write questions, create a code, send it to students, follow the results.',
    ['6-character code', 'Calculator and scratch paper during the test', 'Automatic marking', 'Free'],
    muc('giao-vien', 'For teachers',
        buoc([
            '<b>Open the Class tab.</b> Press <a href="/?vaitro=gv">open the Class tab</a>, or go to <a href="/">cal.isavietnam.app</a>, choose the <b>Teacher</b> role (role button in the title bar) and open the <b>Class</b> tab. Alternatively: <b>Practice</b> tab, press <b>Assign</b>. Sign in or create a teacher account.',
            '<b>Prepare questions.</b> In the <b>Question bank</b> section: add your own questions, use <b>From ISA templates</b>, or import a CSV file. You can skip this if you only assign auto-generated problem types.',
            '<b>Create the assignment.</b> In the <b>New assignment</b> section: enter the assignment name (for example “15-minute test, chapter 1”), class name (for example 12A1), time limit (minutes), deadline, number of attempts, and whether to shuffle the question order.',
            '<b>Choose the content.</b> Part 1: choose questions from the bank (the same test for every student). Part 2: choose auto-generated problem types and the number of questions (a different set of numbers for each student).',
            '<b>Get the code.</b> Press <b>Create code</b>. Send the 6-character code or the link to students on Zalo or in the class group.',
            '<b>Follow up.</b> <b>Assignments</b> section → <b>Results</b>: average, lowest mark, mark distribution, percentage correct by problem type, marks table. The <b>Class progress</b> section groups the assignments of one class.',
        ]))
    + muc('hoc-sinh', 'For students',
          buoc([
              'Open the link your teacher sent, or go to <a href="/">cal.isavietnam.app</a>, press <b>Join</b> in the Practice tab and enter the 6-character code.',
              'Enter your full name and your number in the class list, for example “Nguyễn Văn An 01”. Do not enter a phone number, date of birth or address.',
              'Do the test in the full-screen exam room: the questions on the left, the emulated handheld calculator in the middle, the scratch paper on the right; a countdown timer at the top.',
              'Press <b>Submit</b>. The answers and solutions for questions from the bank only appear once you have used up your attempts.',
          ]))
    + muc('to-chuc', 'Suggestions for organizing tests',
          the([
              ('Homework practice', 'Use auto-generated problem types, allow several attempts, do not set a short time limit. Each student keeps their highest mark, so weaker students can try again.'),
              ('15-minute test', 'Set the time to 15 minutes and the number of attempts to 1, turn on question shuffling, and set the deadline just after the lesson.'),
              ('Following the graduation exam format', 'Mix multiple-choice, true/false and short-answer questions from the bank; true/false questions are marked by the number of correct statements, as in the exam.'),
              ('Mock handheld-calculator competition for gifted students', 'Choose the gifted-student problem types (remainders, continued fractions, recurrence sequences…) in the auto-generated problem types section.'),
              ('Calculators allowed', 'Students work with the emulated calculator they choose. By default, the ISACAL 990VN PLUS and fx-9860GIII (not on the list of calculators used in exam rooms in Vietnam) are locked during assignments and mock exams. To allow CAS, turn on <b>Exam mode</b> when creating the assignment and tick <b>CAS (ISACAL 990VN PLUS)</b>; students can then choose the ISACAL 990VN PLUS. The fx-9860GIII stays locked, and self-practice mock exams keep both locked.'),
              ('Keeping an eye on weaker students', 'Enter the class name when you assign work, so that Class progress flags students with an average below 5 or falling marks.'),
          ])
          + '<div class="luu" style="margin-top:14px"><p>The app matches students by the full names they type themselves (ignoring upper and lower case and diacritics). '
            'A student who writes their name differently in different assignments will appear as two rows, so tell the class to write their names the same way each time. '
            'Tests that count towards official marks should be held under supervision in class.</p></div>')
    + muc('thong-so', 'Specifications',
          bang([
              ('Assignment code', '6 characters; the link cal.isavietnam.app/?lop=CODE opens the join screen directly'),
              ('Time limit, deadline', 'Set by the teacher; after the deadline students cannot join'),
              ('Number of attempts', 'From 1 to unlimited; the highest mark is kept'),
              ('Marking scale', '10, every question worth the same; a true/false question earns 0.1, 0.25, 0.5 or 1 of its points by the number of correct statements'),
              ('Student information', 'Only the full name and class-list number that the student enters; no account needed'),
              ('Storage', '180 days; marks table downloadable as CSV'),
          ])),
    [
        ('Do students need an account to do an assignment?', 'No. Students enter the 6-character code and their full name with their class-list number, then start.'),
        ('Can students do the work on a phone?', 'Yes. On a phone the question sheet sits above the scratch paper, and the emulated handheld calculator works as it does on a computer.'),
        ('Are there limits on time and number of attempts?', 'Yes. Teachers set the time in minutes, the deadline and the number of attempts (or unlimited). Each student keeps their highest mark.'),
        ('Can students see the answers while they work?', 'No. Questions from the bank are marked by the server against the teacher\'s answer key; answers and solutions only appear once the student has used up their attempts.'),
        ('Can I see the results on another device?', 'Yes, if you use a teacher account: sign in on any device to see your assignments and results. If you assigned work without an account, copy the “code + key” line to add the assignment on another device.'),
        ('Can I download the marks table to Excel?', 'Yes. The marks table and the class progress table download as CSV and open in Excel.'),
    ],
    ('/', 'Open ISA Calculator to assign work', None))


for t in TRANG:
    ghi_trang(t)

print('Wrote', len(TRANG), 'English pages to en/:', ', '.join(t['slug'] for t in TRANG))
