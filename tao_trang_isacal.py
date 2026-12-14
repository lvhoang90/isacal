# Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
# -*- coding: utf-8 -*-
"""Sinh trang giới thiệu ISACAL 990VN PLUS, bản tiếng Việt (/isacal-990) và tiếng Anh (/en/isacal-990).
Chạy: python3 tao_trang_isacal.py  (11/12/2026). Ảnh ở anh-isacal-990/, chụp từ bản đang chạy trên cal.isavietnam.app."""
import os, html
DIR = os.path.dirname(os.path.abspath(__file__))
GOC = 'https://cal.isavietnam.app'
from tao_trang_cong_cu import DS as _DS_CC
CONG_CU = {x['slug']: x for x in _DS_CC}
CC_ISA = ['giai-phuong-trinh-online', 'giai-he-phuong-trinh-online', 'tinh-dao-ham-online', 'tinh-tich-phan-online', 'tinh-gioi-han-online',
          'tinh-ma-tran-online', 'phan-tich-thua-so-nguyen-to', 'doi-don-vi-online', 've-do-thi-ham-so-online']

ANH = ['tich-phan-zeta', 'tich-phan-gauss', 'lemniscate', 'chuoi-basel', 'chuoi-giai-thua',
       'chuoi-cham', 'phan-ky', 'bpt-luong-giac', 'luy-thua-tang', 'mordell']

VI = dict(
    lang='vi', locale='vi_VN', path='/isacal-990', other='/en/isacal-990', other_lab='English', other_code='en',
    title='ISACAL 990VN PLUS: máy tính CAS giả lập cho đại học và nghiên cứu - ISA Calculator',
    desc='ISACAL 990VN PLUS của Viện ISA: tính toán ký hiệu (CAS), số chính xác đến 1000 chữ số, nhận dạng hằng số, tích phân suy rộng, chuỗi vô hạn, số học số lớn, đồ thị 2D, hình không gian 3D, lời giải từng bước. Miễn phí trên trình duyệt.',
    author='NCS. ThS. Lương Việt Hoàng, Viện ISA',
    nav=[('#tinh-nang', 'Tính năng'), ('#anh', 'Ảnh chụp'), ('#tin-cay', 'Độ tin cậy'), ('#thong-so', 'Thông số')],
    open='Mở máy',
    eyebrow='Viện ISA · máy giả lập cho đại học và nghiên cứu',
    h1='ISACAL 990VN PLUS',
    lead='Máy tính cầm tay giả lập có hệ đại số máy tính (CAS) đầy đủ. Bố cục phím theo dòng ClassWiz; bên trong là lõi tính ký hiệu, số chính xác đến 1000 chữ số, nhận dạng hằng số, tích phân suy rộng, chuỗi vô hạn và số học số lớn. Chạy trên trình duyệt, miễn phí.',
    cta='Dùng ISACAL 990VN PLUS', cta2='Xem ảnh chụp',
    note='Máy giả lập, không phải sản phẩm bán trên thị trường. Dùng để học và nghiên cứu, không dùng trong phòng thi.',
    hero_alt='Máy ISACAL 990VN PLUS hiện kết quả tích phân x·ln(sin x) từ 0 đến π/2 bằng 7ζ(3)/16 − π²ln2/8',
    hero_cap='Ảnh chụp màn hình trên cal.isavietnam.app, 11/12/2026',
    h_feat='Tính năng',
    feat_intro='Máy cầm tay thông thường cho ra số thập phân. ISACAL 990VN PLUS cho ra dạng đúng, kèm lời giải từng bước, và ghi rõ kết quả nào đã chứng minh, kết quả nào mới là nhận dạng.',
    feats=[
        ('Đại số ký hiệu', 'Rút gọn, khai triển, phân tích nhân tử; giải phương trình, hệ và bất phương trình kèm điều kiện xác định và thử lại nghiệm; đạo hàm, nguyên hàm, tích phân, giới hạn một phía, Taylor đến bậc 150, ma trận, trị riêng dạng đúng.', 'sin(x)>1/2'),
        ('Nhận dạng hằng số', 'Tìm dạng đúng của một số thập phân dài theo ζ(3), ζ(5), hằng số Catalan, ϖ, Li₄(1/2), ln 2, ln 3, √2, √3, √5, γ… bằng thuật toán LLL và PSLQ. Chỉ nhận khi còn dư ít nhất 15 chữ số kiểm chứng.', 'nhandang(…)'),
        ('Tích phân suy rộng', 'Cận vô cực, điểm kỳ dị, hàm dao động, đỉnh nhọn hẹp, hàm Dirac δ. Tích phân có trị tuyệt đối tự tách đoạn tại nghiệm; sinᵐx·cosⁿx trên [0, π/2] ra dạng đúng. Tích phân không tồn tại thì báo phân kỳ.', 'tp(sin(x)/x,0,inf)'),
        ('Chuỗi vô hạn', 'Euler–Maclaurin, chuỗi đan dấu, chuỗi có giai thừa, chuỗi chứa số điều hòa, chuỗi hội tụ rất chậm; có tiêu chuẩn phân kỳ.', 'sum(1/n!,n,0,inf)'),
        ('Số học số lớn', 'Số nguyên không giới hạn độ dài, lũy thừa tầng theo môđun, ƯCLN, BCNN, phi Euler, phân tích thừa số (Fermat, ECM, sàng bậc hai), phương trình Pell x² − D·y² = N, điểm nguyên trên đường cong elliptic, phương trình Mordell kèm chứng minh vô nghiệm bằng đồng dư khi được.', 'mordell(17)'),
        ('Phương trình vi phân', 'Phương trình và hệ phương trình vi phân, biến đổi Laplace và Laplace ngược, đạo hàm hàm ẩn, đạo hàm tại điểm có xét hai phía.', 'dhd(x^(1/3),x,-8)'),
        ('Đồ thị 2D và hình 3D', 'Đồ thị hàm, phương trình ẩn, tham số, tọa độ cực; tìm nghiệm, cực trị, giao điểm; vẽ miền nghiệm. Hình không gian: khoảng cách, góc, thể tích.', 'vemien(x+y<=4; x>=0; y>=0)'),
        ('Lời giải từng bước', 'Dựng từ CAS, không dùng AI: tích phân, Taylor, tổng, ƯCLN, BCNN… Chép hoặc xuất ra Word.', 'buoc(…)'),
        ('AI giải toán', 'Gõ hoặc chụp ảnh đề, chọn một trong 4 cách học: giải đầy đủ, gợi ý từng bước, hướng dẫn hỏi đáp, kiểm tra bài làm của em. Đáp án của AI được lõi CAS đối chiếu ngay trên máy: Khớp, Lệch hoặc Chưa kiểm được.', ''),
        ('Đơn vị và hằng số', 'Đổi đơn vị theo quy ước Việt Nam hoặc quốc tế, hằng số khoa học, bảng tuần hoàn.', 'doi(…)'),
    ],
    h_shots='Ảnh chụp màn hình',
    shots_intro='Màn hình máy sau khi gõ đề vào chế độ CAS và bấm EXE, chụp trên bản đang chạy ngày 11/12/2026. Giữ nguyên kết quả và nhãn của máy.',
    shots=[('Tích phân ra dạng ζ(3)', '∫₀^{π/2} x·ln(sin x) dx, nhận dạng bằng PSLQ'),
           ('Tích phân Gauss', '∫₀^∞ e^(−x²) dx = √π/2'),
           ('Hằng số lemniscate ϖ', '∫₀¹ dx/√(1−x⁴) = ϖ/2'),
           ('Bài toán Basel', 'Σ 1/k² = π²/6'),
           ('Chuỗi có giai thừa', 'Σ n²/n! = 2e'),
           ('Chuỗi hội tụ rất chậm', 'Σ 1/(n ln²n), 25 chữ số tin được'),
           ('Tích phân phân kỳ', '∫₋₁² dx/x², hàm không bị chặn tại x = 0'),
           ('Bất phương trình lượng giác', 'sin x > 1/2, nghiệm tổng quát'),
           ('Lũy thừa tầng theo môđun', '7^(7^(7^7)) mod 10⁶'),
           ('Phương trình Mordell', 'y² = x³ + 17: 8 cặp nghiệm với |x| ≤ 10⁶ (dòng kết quả dài bị cắt trên màn hình)')],
    shot_alt='ISACAL 990VN PLUS giải: ',
    shots_note='',
    hero_aw=('ISA CALC Championship 2026', (('g','4 vàng','4 huy chương vàng: H3, H5, H8, H9'),('s','5 bạc','5 huy chương bạc: H2, H4, H6, H10, H11'),('b','2 đồng','2 huy chương đồng: H1, H12'))),
    aw_kick='ISA CALC Championship 2026 · Mùa giải đầu tiên', aw_h='Huy chương tại giải vô địch quốc tế', aw_p='Ở bảng W gồm 12 hạng mục, ISACAL 990VN PLUS xếp thứ hai toàn đoàn với 4 vàng (H3, H5, H8, H9), 5 bạc và 2 đồng, sau SymPy là đội giành vàng cả 12 hạng mục. Cả bốn tấm vàng đều là đồng hạng nhất với SymPy. Ở trận All-Stars cuối mùa, ISACAL đạt 940/1200 điểm, xếp thứ ba và nhận danh hiệu Master of the Calc 2026.', aw_r=(('ribbon-h3-vang-isacal-990', 'Vàng', 'H3 Giải toán'), ('ribbon-h8-vang-isacal-990', 'Vàng', 'H8 Matrix Master'), ('ribbon-h2-bac-isacal-990', 'Bạc', 'H2 Chính xác'), ('ribbon-h4-bac-isacal-990', 'Bạc', 'H4 Giải tích'), ('ribbon-h6-bac-isacal-990', 'Bạc', 'H6 Số học'), ('ribbon-h1-dong-isacal-990', 'Đồng', 'H1 Tốc độ')), aw_note='Giải do Viện\u00a0ISA, đơn\u00a0vị phát\u00a0triển ISACAL, tổ\u00a0chức; đề và đáp\u00a0án do trọng\u00a0tài độc\u00a0lập soạn, chấm\u00a0mù.', aw_kq='Kết quả từng hạng mục', aw_as=('ribbon-all-stars-isacal-990', 'Master of the Calc 2026', 'All-Stars · hạng 3 · 940/1200'), aw_link4=('/giai-dau-2026-tong-sap', 'Tổng sắp, All-Stars'),
    h_src='Mã nguồn và trích dẫn', src_lic='Phần mềm tự do theo giấy phép GPL-3.0-or-later, tác giả Lương Việt Hoàng.', src_code='Mã nguồn', src_doi='DOI (Zenodo, chung mọi phiên bản)', src_cite='Trích dẫn (APA 7)', cite_txt=('Lương, V. H. (2026). ', 'ISA Calculator (ISACAL 990VN PLUS)', ' (Phiên bản v1.5.0) [Phần mềm máy tính]. Zenodo. '),
    h_trust='Độ tin cậy',
    trust_intro='Lõi tính chỉ trả kết quả đã chứng minh hoặc đã tự kiểm; không bảo đảm được thì nói rõ.',
    trust=[('Nhãn kết quả', '“Tính đúng” khi có chứng minh; “nhận dạng, chưa chứng minh” khi dạng đúng tìm bằng PSLQ; kết quả số ghi số chữ số tin được.'),
           ('Tự đối chiếu', 'Dạng đúng chỉ được nhận khi khớp với giá trị số máy tự tính ở độ chính xác cao, kể cả kết quả từ thư viện hỗ trợ.'),
           ('Giới hạn', 'Hết giờ hoặc không chắc thì báo chưa giải được, không trả vô nghiệm. Phân tích thừa số quá lâu thì trả phần đã tách và ghi rõ hợp số còn lại; điểm nguyên chỉ khẳng định trong phạm vi đã quét.'),
           ('Kiểm thử', 'Hơn 3.000 ca kiểm thử tự động cho các mô-đun của lõi tính, đối chiếu SymPy và mpmath; bộ hồi quy trên đề công khai của mùa giải 2026 chạy lại sau mỗi lần sửa lõi.')],
    h_cmp='Sau mùa giải',
    cmp='Sau ISA CALC Championship 2026, lõi được nâng cấp theo những câu máy làm sai. Đo lại ngày 13/12/2026 trên đề đã công khai, dùng đúng bộ chạy, giới hạn giờ và bộ chấm của giải: All-Stars từ 52 lên 58/60 câu, H7 Giải phương trình từ 16 lên 30/30, H11 Nhận dạng hằng số từ 14 lên 30/30. Đây là số đo nội bộ, chỉ chạy lại ISACAL; các đội khác không chạy lại nên không dùng để so sánh. Kết quả chính thức của giải giữ nguyên.',
    h_spec='Thông số',
    spec=[('Dòng máy', 'ISACAL 990VN PLUS, máy giả lập của Viện ISA, bố cục phím theo dòng ClassWiz CW'),
          ('Chế độ', 'Các chế độ tính của ClassWiz, thêm Bảng tính, CAS, Đồ thị 2D, Hình không gian 3D'),
          ('Độ chính xác', 'Số thực 64 bit; số thập phân chính xác cao đến 1000 chữ số; số nguyên, phân số không giới hạn độ dài'),
          ('Ma trận, phương trình', 'Ma trận đến 30×30; hệ đến 30 ẩn; đa thức đến bậc 30'),
          ('Thống kê', 'Đến 100 000 dòng, dán dữ liệu từ Excel'),
          ('Lõi tính', 'Mô-đun riêng của Viện ISA trên nền nerdamer 2.1.0 và math.js 15.3.0 (Apache-2.0), Compute Engine 0.215.0 (MIT), chạy trong Web Worker'),
          ('Nền tảng', 'Trình duyệt trên máy tính, điện thoại, máy tính bảng; cài như ứng dụng (PWA); dùng ngoại tuyến sau lần mở đầu, trừ AI giải toán'),
          ('Thi cử', 'Mặc định không dùng để thi: ứng dụng khóa Thi thử và Vào bài khi chọn máy này. Riêng bài giao mà thầy cô bật Chế độ thi và cho phép CAS thì học sinh được dùng máy này'),
          ('Chi phí', 'Miễn phí, không quảng cáo')],
    end='Mở ứng dụng với ISACAL 990VN PLUS chọn sẵn. Bấm MENU, chọn CAS rồi gõ bài.',
    foot_org='Viện ISA', foot_author='Tác giả: NCS. ThS. Lương Việt Hoàng', gh=('https://github.com/lvhoang90/isacal/blob/main/README.vi.md', 'Mã nguồn mở trên GitHub'),
    foot_links=[('/lenh-isacal-990', 'Tài liệu lệnh'), ('/gia-lap-may-tinh-580vn-x', 'Giả lập 580VN X'), ('/gia-lap-may-tinh-880btg', 'Giả lập 880BTG'),
                ('/giay-nhap-toan-hoc-truc-tuyen', 'Giấy nháp toán học'), ('/cong-cu-day-hoc-toan-cho-giao-vien', 'Công cụ cho giáo viên'),
                ('/cam-nang-cong-thuc-toan-ly-hoa-sinh', 'Cẩm nang công thức'), ('/huong-dan-giao-bai-kiem-tra-truc-tuyen', 'Giao bài, kiểm tra')]
    # trang công cụ (tao_trang_cong_cu.py, 14/12/2026)
    + [('/' + s, CONG_CU[s]['menu']) for s in CC_ISA],
    checked='Nội dung đối chiếu với ứng dụng ngày 14/12/2026.',
    set_lang='',
)

EN = dict(
    lang='en', locale='en_US', path='/en/isacal-990', other='/isacal-990', other_lab='Tiếng Việt', other_code='vi',
    title='ISACAL 990VN PLUS: a free online CAS calculator for university and research - ISA Calculator',
    desc='ISACAL 990VN PLUS by the ISA Institute: symbolic computation (CAS), arithmetic to 1000 digits, constant recognition, improper integrals, infinite series, big-number arithmetic, 2D graphs, 3D geometry and step-by-step solutions. Free in your browser.',
    author='Luong Viet Hoang, ISA Institute',
    nav=[('#tinh-nang', 'Features'), ('#anh', 'Screenshots'), ('#tin-cay', 'Reliability'), ('#thong-so', 'Specs')],
    open='Open',
    eyebrow='ISA Institute · calculator for university and research',
    h1='ISACAL 990VN PLUS',
    lead='A software calculator with a full computer algebra system (CAS). The keys follow the ClassWiz layout; inside is a symbolic engine with arithmetic to 1000 digits, constant recognition, improper integrals, infinite series and big-number arithmetic. It runs in your browser, for free.',
    cta='Try ISACAL 990VN PLUS', cta2='See screenshots',
    note='A software calculator, not a product on sale. Made for learning and research, not for exams.',
    hero_alt='ISACAL 990VN PLUS showing the integral of x·ln(sin x) from 0 to π/2 equal to 7ζ(3)/16 − π²ln2/8',
    hero_cap='Screenshot from cal.isavietnam.app, 11 December 2026',
    h_feat='Features',
    feat_intro='An ordinary handheld gives you decimals. ISACAL 990VN PLUS gives exact forms with step-by-step solutions, and states which results are proven and which are only recognized.',
    feats=[
        ('Computer algebra', 'Simplify, expand, factor; solve equations, systems and inequalities with domain conditions and a check of every root; derivatives, antiderivatives, integrals, one-sided limits, Taylor series up to order 150, matrices, exact eigenvalues.', 'sin(x)>1/2'),
        ('Constant recognition', 'Finds an exact form for a long decimal in terms of ζ(3), ζ(5), Catalan\'s constant, ϖ, Li₄(1/2), ln 2, ln 3, √2, √3, √5, γ… using the LLL and PSLQ algorithms. A form is accepted only with at least 15 spare digits of agreement.', 'nhandang(…)'),
        ('Improper integrals', 'Infinite limits, singularities, oscillating integrands, narrow spikes, the Dirac δ. Integrals with absolute values are split at the roots; sinᵐx·cosⁿx on [0, π/2] comes out in exact form. Reports divergence when an integral does not exist.', 'tp(sin(x)/x,0,inf)'),
        ('Infinite series', 'Euler–Maclaurin, alternating series, factorial series, series with harmonic numbers, very slowly converging series; divergence tests included.', 'sum(1/n!,n,0,inf)'),
        ('Big-number arithmetic', 'Integers of any length, power towers modulo m, GCD, LCM, Euler\'s phi, factorisation (Fermat, ECM, quadratic sieve), Pell equations x² − D·y² = N, integer points on elliptic curves, Mordell equations with a congruence proof of no solutions where one exists.', 'mordell(17)'),
        ('Differential equations', 'Differential equations and systems, Laplace and inverse Laplace transforms, implicit derivatives, derivatives at a point checked from both sides.', 'dhd(x^(1/3),x,-8)'),
        ('2D graphs and 3D solids', 'Functions, implicit, parametric and polar curves; roots, extrema, intersections; solution regions of inequalities. 3D solids: distances, angles, volumes.', 'vemien(x+y<=4; x>=0; y>=0)'),
        ('Step-by-step solutions', 'Built from the CAS, no AI involved: integrals, Taylor series, sums, GCD, LCM… Copy them or export to Word.', 'buoc(…)'),
        ('AI solver', 'Type or photograph a problem and pick one of 4 ways to learn: full solution, step-by-step hints, guided questions, or checking your own work. The CAS engine checks the AI\'s answer on your device: Match, Mismatch or Not checked.', ''),
        ('Units and constants', 'Unit conversion under Vietnamese or international conventions, scientific constants, a periodic table.', 'doi(…)'),
    ],
    h_shots='Screenshots',
    shots_intro='The calculator screen after typing each problem in CAS mode and pressing EXE, captured from the live app on 11 December 2026. Results and labels are unedited.',
    shots=[('An integral with a ζ(3) form', '∫₀^{π/2} x·ln(sin x) dx, recognized with PSLQ'),
           ('Gaussian integral', '∫₀^∞ e^(−x²) dx = √π/2'),
           ('Lemniscate constant ϖ', '∫₀¹ dx/√(1−x⁴) = ϖ/2'),
           ('Basel problem', 'Σ 1/k² = π²/6'),
           ('Factorial series', 'Σ n²/n! = 2e'),
           ('Very slowly converging series', 'Σ 1/(n ln²n), 25 reliable digits'),
           ('Divergent integral', '∫₋₁² dx/x², unbounded at x = 0'),
           ('Trigonometric inequality', 'sin x > 1/2, general solution'),
           ('Power tower modulo m', '7^(7^(7^7)) mod 10⁶'),
           ('Mordell equation', 'y² = x³ + 17: 8 solution pairs for |x| ≤ 10⁶ (the long result line is cut off on screen)')],
    shot_alt='ISACAL 990VN PLUS solving: ',
    shots_note='The explanation lines under each result are currently in Vietnamese. “NHẬN DẠNG, chưa chứng minh” means “recognized, not proven”.',
    hero_aw=('ISA CALC Championship 2026', (('g','4 gold','4 gold medals: H3, H5, H8, H9'),('s','5 silver','5 silver medals: H2, H4, H6, H10, H11'),('b','2 bronze','2 bronze medals: H1, H12'))),
    aw_kick='ISA CALC Championship 2026 · The 1st Edition', aw_h='Medals at the international championship', aw_p='Across the 12 categories of Division W, ISACAL 990VN PLUS finished second in the medal table with 4 gold (H3, H5, H8, H9), 5 silver and 2 bronze, behind SymPy, which won gold in all 12. All four golds were shared first places with SymPy. In the season-ending All-Stars, ISACAL scored 940/1200, placed third and earned the title Master of the Calc 2026.', aw_r=(('ribbon-h3-vang-isacal-990', 'Gold', 'H3 Problem Solving'), ('ribbon-h8-vang-isacal-990', 'Gold', 'H8 Matrix Master'), ('ribbon-h2-bac-isacal-990', 'Silver', 'H2 Precision'), ('ribbon-h4-bac-isacal-990', 'Silver', 'H4 King of Calculus'), ('ribbon-h6-bac-isacal-990', 'Silver', 'H6 King of Numbers'), ('ribbon-h1-dong-isacal-990', 'Bronze', 'H1 Lightning')), aw_note='The championship is organised by the ISA Institute, which also develops ISACAL; problems and answers were set by independent referees and graded blind.', aw_kq='Results by category (in Vietnamese)', aw_as=('ribbon-all-stars-isacal-990', 'Master of the Calc 2026', 'All-Stars · 3rd place · 940/1200'), aw_link4=('/giai-dau-2026-tong-sap', 'Medal table, All-Stars (in Vietnamese)'),
    h_src='Source code and citation', src_lic='Free software under the GPL-3.0-or-later licence, by Lương Việt Hoàng.', src_code='Source code', src_doi='DOI (Zenodo, all versions)', src_cite='Cite as (APA 7)', cite_txt=('Lương, V. H. (2026). ', 'ISA Calculator (ISACAL 990VN PLUS)', ' (Version v1.5.0) [Computer software]. Zenodo. '),
    h_trust='Reliability',
    trust_intro='The engine returns only results that are proven or self-checked, and says so when it cannot guarantee one.',
    trust=[('Result labels', '“Exact” when proven; “recognized, not proven” when the exact form comes from PSLQ; numerical results state how many digits are reliable.'),
           ('Self-checking', 'An exact form is accepted only if it matches the calculator\'s own high-precision value, including results from helper libraries.'),
           ('Stated limits', 'On a timeout or when unsure it says it could not solve the problem, never “no solution”. If factorisation takes too long, it returns the factors found and names the composite left; integer points are claimed only within the searched range.'),
           ('Testing', 'More than 3,000 automated test cases for the engine modules, checked against SymPy and mpmath; a regression suite on the published 2026 season problems runs after every engine change.')],
    h_cmp='After the season',
    cmp='After the ISA CALC Championship 2026 the engine was upgraded on the problems it had missed. Re-measured on 13 December 2026 on the published problems, with the tournament\'s own runner, time limits and scorer: All-Stars rose from 52 to 58 of 60, H7 Equation Solver from 16 to 30 of 30, H11 Constant Recognition from 14 to 30 of 30. This is an internal measurement of ISACAL only; the other entrants were not re-run, so it is not a comparison. The official results stand.',
    h_spec='Specifications',
    spec=[('Model', 'ISACAL 990VN PLUS, a software calculator by the ISA Institute, keys after the ClassWiz CW series'),
          ('Modes', 'ClassWiz calculation modes plus Spreadsheet, CAS, 2D Graph, 3D Geometry'),
          ('Precision', '64-bit floats; high-precision decimals up to 1000 digits; integers and fractions of unlimited length'),
          ('Matrices, equations', 'Matrices up to 30×30; systems up to 30 unknowns; polynomials up to degree 30'),
          ('Statistics', 'Up to 100,000 rows, paste from Excel'),
          ('Engine', 'ISA Institute modules on nerdamer 2.1.0 and math.js 15.3.0 (Apache-2.0), Compute Engine 0.215.0 (MIT), in a Web Worker'),
          ('Platforms', 'Any browser on computers, phones and tablets; installable (PWA); works offline after the first visit, except the AI solver'),
          ('Exams', 'Not for exams by default: mock tests and assignments are locked when this model is selected. The exception is an assignment where the teacher turns on Exam mode and allows CAS'),
          ('Price', 'Free, no ads')],
    end='Open the app with ISACAL 990VN PLUS selected. Press MENU, choose CAS and type a problem.',
    foot_org='ISA Institute', foot_author='Author: Luong Viet Hoang', gh=('https://github.com/lvhoang90/isacal', 'Open source on GitHub'),
    foot_links=[('/en/isacal-990-commands', 'Command reference')] + [('/en/' + s, CONG_CU[s]['menu_en']) for s in CC_ISA],
    checked='Content checked against the app on 14 December 2026.',
    set_lang="localStorage.setItem('isa-lang','en');",
)

CSS = '''
:root{--ink:#1c2430;--mute:#5b6676;--line:#e3e7ed;--soft:#f6f8fa;--blue:#1f5fae}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;color:var(--ink);background:#fff;font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
a{color:var(--blue)}
.w{max-width:1040px;margin:0 auto;padding:0 22px}
code{font:14px/1.5 ui-monospace,Consolas,monospace;color:#334155;background:var(--soft);border:1px solid var(--line);border-radius:5px;padding:1px 6px;white-space:nowrap}
h1,h2,h3{text-wrap:balance}p,dd,td,li,figcaption{text-wrap:pretty}
header{border-bottom:1px solid var(--line);position:sticky;top:0;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);z-index:5}
header .w{display:flex;align-items:center;gap:18px;height:56px}
.brand{font-weight:650;color:var(--ink);text-decoration:none}
header nav{margin-left:auto;display:flex;gap:2px;align-items:center}
header nav a{color:var(--mute);text-decoration:none;font-size:15px;padding:6px 10px;border-radius:6px}
header nav a:hover{color:var(--ink);background:var(--soft)}
header nav a.go{color:#fff;background:var(--blue);margin-left:6px}
@media(max-width:720px){header nav a.sec{display:none}}
.hero{padding:56px 0 40px}
.hero .w{display:grid;grid-template-columns:1fr 300px;gap:56px;align-items:center}
@media(max-width:820px){.hero .w{grid-template-columns:1fr}.hero{padding:36px 0 24px}}
.eyebrow{font-size:14px;color:var(--mute);margin:0 0 10px}
h1{font-size:clamp(34px,5vw,50px);line-height:1.1;letter-spacing:-.5px;margin:0 0 16px;font-weight:700}
.lead{font-size:18.5px;color:#334155;margin:0 0 24px;max-width:560px}
.btns{display:flex;gap:10px;flex-wrap:wrap}
.btn{display:inline-block;text-decoration:none;font-weight:600;padding:11px 18px;border-radius:8px;font-size:16px}
.btn.p{background:var(--blue);color:#fff}.btn.p:hover{background:#184d8f}
.btn.s{border:1px solid var(--line);color:var(--ink)}.btn.s:hover{background:var(--soft)}
.note{font-size:14px;color:var(--mute);margin:16px 0 0;max-width:520px}
figure{margin:0}
.hero figure{text-align:center}
.hero img{width:100%;max-width:300px;height:auto}
.hero figcaption{font-size:13px;color:var(--mute);margin-top:8px}
section{padding:44px 0;border-top:1px solid var(--line)}
h2{font-size:28px;line-height:1.2;margin:0 0 10px;font-weight:700;letter-spacing:-.3px}
.intro{color:var(--mute);max-width:680px;margin:0 0 26px}
.feats{display:grid;grid-template-columns:1fr 1fr;gap:0 48px;margin:0}
@media(max-width:760px){.feats{grid-template-columns:1fr}}
.feats div{padding:16px 0;border-top:1px solid var(--line)}
.feats dt{font-weight:650;margin:0 0 4px}
.feats dd{margin:0;color:#334155;font-size:16px}
.feats dd code{display:inline-block;margin-top:8px}
.shots{display:grid;grid-template-columns:repeat(2,1fr);gap:28px 24px}
@media(max-width:700px){.shots{grid-template-columns:1fr}}
.shots img{display:block;width:100%;height:auto;border-radius:10px;background:#0b1220}
.shots figcaption{margin-top:8px;font-size:15px}
.shots figcaption b{display:block;font-weight:600}
.shots figcaption span{color:var(--mute);font-size:14.5px}
.small{font-size:14px;color:var(--mute);margin:22px 0 0}
.trust{display:grid;grid-template-columns:repeat(2,1fr);gap:0 48px;margin:0}
@media(max-width:760px){.trust{grid-template-columns:1fr}}
.trust div{padding:14px 0;border-top:1px solid var(--line)}
.trust dt{font-weight:650}.trust dd{margin:2px 0 0;color:#334155;font-size:16px}
.trust dd a{overflow-wrap:anywhere}
.cmp{max-width:760px;margin:0;color:#334155}
.aw{background:radial-gradient(900px 400px at 80% 0%,#1d3a6e 0%,rgba(29,58,110,0) 70%),linear-gradient(160deg,#0a1630,#0b1a3a);color:#e8edf7;padding:40px 0}
.aw .w{display:grid;grid-template-columns:1fr auto;gap:28px 48px;align-items:center}
@media(max-width:820px){.aw .w{grid-template-columns:1fr}}
.aw .k{font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:#f2b84b;font-weight:650;margin:0 0 8px}
.aw h2{color:#fff;font-size:clamp(24px,3.4vw,32px);margin:0 0 12px}
.aw p.t{color:#c9d6f0;margin:0 0 14px;max-width:560px}
.aw p.n{color:#8fa3c8;font-size:14px;margin:0 0 16px;max-width:560px}
.aw a.l{color:#fff;font-weight:600;text-decoration:none;border-bottom:2px solid #f2b84b;padding-bottom:2px}
.aw .r{display:flex;gap:26px;align-items:center;justify-content:center}
.aw .ls{display:flex;flex-wrap:wrap;gap:14px 24px}
.aw a.l{white-space:nowrap}.aw .k span{white-space:nowrap}.aw figcaption b,.aw figcaption span{white-space:nowrap}
.aw figure{display:flex;flex-direction:column;align-items:center;text-align:center}
@media(max-width:820px){.aw .r{order:-1}}
.awp{display:inline-flex;flex-wrap:wrap;align-items:center;gap:6px 16px;text-decoration:none;font-size:13.5px;line-height:1.3;color:#1e293b;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:8px 14px;margin:0 0 16px;box-shadow:0 1px 2px rgba(15,23,42,.05);transition:border-color .15s,box-shadow .15s}
.awp:hover{border-color:#cbd5e1;box-shadow:0 2px 8px rgba(15,23,42,.08)}
.awp .awt{font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#0f2b5b;padding-right:16px;border-right:1px solid #e2e8f0}
.awp .awi{display:inline-flex;align-items:center;gap:7px;font-weight:600;white-space:nowrap}
.awp .m{width:10px;height:10px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}
.awp .m.g{background:radial-gradient(circle at 35% 30%,#fff3c4,#d4a017 60%,#a07400)}
.awp .m.s{background:radial-gradient(circle at 35% 30%,#ffffff,#b8c0cc 60%,#7d8794)}
.awp .m.b{background:radial-gradient(circle at 35% 30%,#ffe0c2,#c27a3e 60%,#8a4f1f)}
@media(max-width:480px){.awp .awt{flex-basis:100%;border-right:0;padding-right:0}}
.aw img{display:block;width:auto;max-width:100%;border-radius:6px;filter:drop-shadow(0 10px 18px rgba(0,0,0,.45))}
.aw .as img{height:340px;filter:drop-shadow(0 18px 34px rgba(0,0,0,.6)) drop-shadow(0 0 22px rgba(242,184,75,.18))}
.aw .nho{display:grid;grid-template-columns:repeat(3,96px);gap:16px 10px}
.aw .nho img{height:150px}
.aw figcaption{margin-top:10px;line-height:1.3}
.aw figcaption b{display:block;font-size:13.5px;color:#f6e7c1}.aw figcaption span{display:block;font-size:12px;color:#a9bbdc}
.aw .as figcaption{margin-top:14px}.aw .as figcaption b{font-size:17px;color:#f2b84b}.aw .as figcaption span{font-size:13px}
.aw .ls{margin:0 0 12px}
.aw .kq{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0;font-size:14px;color:#8fa3c8}
.aw .kq span{flex-basis:100%;margin-bottom:2px}
.aw .kq a{color:#e8edf7;text-decoration:none;border:1px solid rgba(242,184,75,.45);border-radius:999px;padding:3px 12px;font-weight:600;white-space:nowrap}
.aw .kq a:hover{background:rgba(242,184,75,.15)}
@media(max-width:520px){.aw .r{flex-direction:column;gap:22px}.aw .as img{height:320px}.aw .nho{grid-template-columns:repeat(3,1fr);gap:16px 8px;width:100%}.aw .nho img{height:auto;width:62%;margin:0 auto}.aw .nho figcaption span{white-space:normal}}
table{border-collapse:collapse;width:100%;font-size:16px}
th,td{padding:10px 0;border-top:1px solid var(--line);text-align:left;vertical-align:top}
th{width:30%;font-weight:600;padding-right:20px}
td{color:#334155}
.end{display:flex;gap:16px 24px;align-items:center;flex-wrap:wrap;justify-content:space-between;background:var(--soft);border-radius:10px;padding:22px 24px}
.end p{margin:0;font-weight:600}
footer{border-top:1px solid var(--line);padding:24px 0 40px;font-size:14px;color:var(--mute)}
footer .w{display:flex;flex-wrap:wrap;gap:10px 28px;justify-content:space-between}
footer a{color:var(--mute)}
'''


KQ = (('/giai-dau-2026', 'H1, H2'), ('/giai-dau-2026-h3', 'H3'), ('/giai-dau-2026-h4', 'H4'), ('/giai-dau-2026-h5', 'H5'), ('/giai-dau-2026-h6', 'H6'), ('/giai-dau-2026-h7', 'H7'), ('/giai-dau-2026-h8', 'H8'), ('/giai-dau-2026-h9', 'H9'), ('/giai-dau-2026-h10', 'H10'), ('/giai-dau-2026-h11', 'H11'), ('/giai-dau-2026-h12', 'H12'), ('/giai-dau-2026-all-stars', 'All-Stars'))

def e(s):
    return html.escape(s, quote=True)


def nb(s):
    """Dính từ cuối với từ trước để không rớt một chữ xuống dòng."""
    s = e(s)
    i = s.rfind(' ')
    return s if i < 0 or len(s) - i > 14 else s[:i] + '&nbsp;' + s[i + 1:]


def trang(L):
    url = GOC + L['path']
    alt = ''.join(f'<link rel="alternate" hreflang="{h}" href="{GOC}{p}">\n' for h, p in
                  (('vi', '/isacal-990'), ('en', '/en/isacal-990'), ('x-default', '/isacal-990')))
    nav = ''.join(f'<a class="sec" href="{h}">{e(t)}</a>' for h, t in L['nav'])
    nav += f'<a class="sec" href="{L["other"]}" hreflang="{L["other_code"]}" lang="{L["other_code"]}">{e(L["other_lab"])}</a>'
    nav += f'<a class="go" href="/" data-may="isa990">{e(L["open"])}</a>'
    feats = ''.join(f'<div><dt>{e(t)}</dt><dd>{nb(d)}' + (f'<br><code>{e(c)}</code>' if c else '') + '</dd></div>'
                    for t, d, c in L['feats'])
    shots = ''.join(f'<figure><img src="/anh-isacal-990/{n}.webp" width="706" height="416" loading="lazy" alt="{e(L["shot_alt"] + t)}">'
                    f'<figcaption><b>{e(t)}</b><span>{nb(c)}</span></figcaption></figure>'
                    for n, (t, c) in zip(ANH, L['shots']))
    trust = ''.join(f'<div><dt>{e(t)}</dt><dd>{nb(d)}</dd></div>' for t, d in L['trust'])
    D0, D1 = '10.5281/zenodo.25082346', '10.5281/zenodo.25184008'
    c = L['cite_txt']
    src = (f'<section id="ma-nguon"><h2>{e(L["h_src"])}</h2><p class="intro">{nb(L["src_lic"])}</p><dl class="trust">'
           f'<div><dt>{e(L["src_code"])}</dt><dd><a href="{L["gh"][0]}" rel="noopener">github.com/lvhoang90/isacal</a></dd></div>'
           f'<div><dt>{e(L["src_doi"])}</dt><dd><a href="https://doi.org/{D0}" rel="noopener">{D0}</a></dd></div>'
           f'<div style="grid-column:1/-1"><dt>{e(L["src_cite"])}</dt><dd>{e(c[0])}<i>{e(c[1])}</i>{e(c[2])}<a href="https://doi.org/{D1}" rel="noopener">https://doi.org/{D1}</a></dd></div></dl></section>')
    spec = ''.join(f'<tr><th>{e(a)}</th><td>{nb(b)}</td></tr>' for a, b in L['spec'])
    links = ''.join(f' · <a href="{h}">{e(t)}</a>' for h, t in L['foot_links'])
    links += f' · <a href="{L["other"]}" lang="{L["other_code"]}">{e(L["other_lab"])}</a>'
    note2 = f'<p class="small">{nb(L["shots_note"])}</p>' if L['shots_note'] else ''
    return f'''<!doctype html>
<html lang="{L['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(L['title'])}</title>
<meta name="description" content="{e(L['desc'])}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="{e(L['author'])}">
<link rel="canonical" href="{url}">
{alt}<meta name="theme-color" content="#1f5fae">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/icons/app.svg">
<link rel="apple-touch-icon" href="/icons/app-180.png">
<meta property="og:type" content="article">
<meta property="og:locale" content="{L['locale']}">
<meta property="og:site_name" content="ISA Calculator">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(L['title'])}">
<meta property="og:description" content="{e(L['desc'])}">
<meta property="og:image" content="{GOC}/og.jpg?v=5">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" as="image" href="/anh-isacal-990/may.webp">
<style>{CSS}</style>
</head>
<body>
<header><div class="w"><a class="brand" href="/">ISA Calculator</a><nav aria-label="Menu">{nav}</nav></div></header>
<div class="hero"><div class="w">
<div>
<a class="awp" href="#huy-chuong"><span class="awt">{e(L['hero_aw'][0])}</span>{''.join(f'<span class="awi" title="{e(t)}"><i class="m {c}"></i>{e(n)}</span>' for c, n, t in L['hero_aw'][1])}</a>
<p class="eyebrow">{e(L['eyebrow'])}</p>
<h1>{e(L['h1'])}</h1>
<p class="lead">{nb(L['lead'])}</p>
<div class="btns"><a class="btn p" href="/" data-may="isa990">{e(L['cta'])}</a><a class="btn s" href="#anh">{e(L['cta2'])}</a></div>
<p class="note">{nb(L['note'])}</p>
</div>
<figure><img src="/anh-isacal-990/may.webp" width="500" height="1031" alt="{e(L['hero_alt'])}" fetchpriority="high"></figure>
</div></div>
<section class="aw" id="huy-chuong"><div class="w"><div><p class="k">{' · '.join(f'<span>{e(x)}</span>' for x in L['aw_kick'].split(' · '))}</p><h2>{e(L['aw_h'])}</h2><p class="t">{nb(L['aw_p'])}</p><p class="n">{nb(L['aw_note'])}</p><p class="ls"><a class="l" href="{L['aw_link4'][0]}">{e(L['aw_link4'][1])} →</a></p><p class="kq"><span>{e(L['aw_kq'])}</span>{''.join(f'<a href="{u}">{t}</a>' for u, t in KQ)}</p></div>
<div class="r"><figure class="as"><img src="/anh-giai-dau-2026/{L['aw_as'][0]}.webp" width="560" height="1160" alt="{e(L['aw_as'][1] + ' · ' + L['aw_as'][2])}" loading="lazy"><figcaption><b>{e(L['aw_as'][1])}</b><span>{e(L['aw_as'][2])}</span></figcaption></figure><div class="nho">{''.join(f'<figure><img src="/anh-giai-dau-2026/{f}.webp" width="560" height="1160" alt="{e(t1 + ' · ' + t2)}" loading="lazy"><figcaption><b>{e(t1)}</b><span>{e(t2)}</span></figcaption></figure>' for f, t1, t2 in L['aw_r'])}</div></div></div></section>
<main class="w">
<section id="tinh-nang"><h2>{e(L['h_feat'])}</h2><p class="intro">{nb(L['feat_intro'])}</p><dl class="feats">{feats}</dl></section>
<section id="anh"><h2>{e(L['h_shots'])}</h2><p class="intro">{nb(L['shots_intro'])}</p><div class="shots">{shots}</div>{note2}</section>
<section id="tin-cay"><h2>{e(L['h_trust'])}</h2><p class="intro">{nb(L['trust_intro'])}</p><dl class="trust">{trust}</dl></section>
<section><h2>{e(L['h_cmp'])}</h2><p class="cmp">{nb(L['cmp'])}</p></section>
<section id="thong-so"><h2>{e(L['h_spec'])}</h2><table>{spec}</table></section>
{src}
<section><div class="end"><p>{nb(L['end'])}</p><a class="btn p" href="/" data-may="isa990">{e(L['cta'])}</a></div></section>
</main>
<footer><div class="w"><div>ISA Calculator · {e(L['foot_org'])}<br>{e(L['foot_author'])}</div>
<div><a href="/">cal.isavietnam.app</a>{links} · <a href="{L['gh'][0]}" rel="noopener">{e(L['gh'][1])}</a></div><div>{e(L['checked'])}</div></div></footer>
<script>
document.addEventListener('click',function(ev){{var a=ev.target.closest('a[data-may],a[href="/"]');if(!a)return;try{{var m=a.getAttribute('data-may');if(m)localStorage.setItem('mtct-model',m);{L['set_lang']}}}catch(x){{}}}});
</script>
</body>
</html>
'''


for L, ra in ((VI, 'isacal-990.html'), (EN, os.path.join('en', 'isacal-990.html'))):
    p = os.path.join(DIR, ra)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8', newline='\n') as f:
        f.write(trang(L))
    print('Đã sinh', ra)
