/* ISA Calculator: Service Worker cho chạy ngoại tuyến (PWA).
   Từ 10/12/2026 các khối nặng nằm ở /mod/*.js (Luyện tập, Lớp học, Cẩm nang, fx-9860GIII): lưu sẵn khi cài để chạy ngoại tuyến,
   lấy theo mạng trước như trang để không lệch phiên bản với trang.
   Từ v4: lưu sẵn cả thư viện CAS (/vendor/nerdamer, /vendor/mathjs, khoảng 290 KB nén) để ISACAL 990VN PLUS chạy được khi mất mạng
   dù chưa từng mở lúc có mạng (kiểm 10/12/2026: v3 báo "Không nạp được thư viện CAS" trong trường hợp này).
   Trang: mạng trước, mất mạng thì dùng bản đã lưu. Tài nguyên tĩnh: bản lưu trước, cập nhật ngầm.
   Không đụng tới /api (AI giải toán, thống kê) và mọi yêu cầu không phải GET. */
/* v6 (10/12/2026): ISACAL 990 có trợ lực Compute Engine (/vendor/compute-engine-0.215.0, ~1,9 MB nén): không lưu sẵn, chỉ tải và lưu khi dùng lần đầu */
/* v7 (10/12/2026, theo yêu cầu thầy): lưu sẵn cả Compute Engine (tệp chính và 25 mảnh con nó nạp) để đủ 3 lõi CAS chạy ngoại tuyến
   ngay từ lần mở đầu. Lần cài đầu tải thêm khoảng 1,8 MB nén. */
/* v8 (10/12/2026): thêm /mod/do-thi-3d.js (đồ thị màn hình lớn 2D, 3D có thanh trượt tham số) vào danh sách lưu sẵn */
/* v9 (10/12/2026): thêm /mod/loi-manh.js (lõi mạnh của ISACAL 990) vào danh sách lưu sẵn */
/* v58 (14/12/2026): lịch sử phiên bản gộp còn 1.0, 1.1, 1.3, 1.5 */
/* v59 (15/12/2026): đợt 1 theo góp ý (LCD ISACAL cuộn, Về câu hỏi, Chưa làm, nút Thư viện, đồ thị tham số) */
/* v60 (15/12/2026): đợt 2 (thanh nút dưới kết quả, giáo viên xem thử ngân hàng ISACAL, tìm kiếm thư viện câu hỏi) */
// v61 (15/12/2026): chế độ Đơn giản, ISACAL 990 thân rộng và cụm phím mới, tối ưu điện thoại, 11 trang công cụ, tài liệu lệnh
// v62 (15/12/2026): ISACAL 990 màn hình xám tràn viền, màu vỏ giữ dáng, công cụ gắn cạnh máy ở chế độ Đơn giản.
// v63 (15/12/2026): thân ISACAL 990 hẹp lại ở màn 1366 cho công cụ gắn cạnh, điện thoại dọc máy lấp đủ bề ngang.
// v64 (15/12/2026): điện thoại: Loại máy trên thanh tiêu đề, phím AI mở đúng khung, không tự bật bàn phím; ISACAL 990 phím COPY.
// v65 (15/12/2026): ISACAL 990 phông màn hình rõ nét cho số; tiêu đề khung AI không xuống dòng từng chữ.
// v66 (15/12/2026): ISACAL 990 tự đóng ngoặc còn thiếu ở cuối.
// v67 (15/12/2026): thư viện bấm máy, chế độ nhập Công thức cho ISACAL 990
// v68 (15/12/2026): bố cục ba cột chế độ Đơn giản, lệnh nghiemphuc (nghiệm phức), dán biểu thức kiểu sách, chỉ số căn bậc n.
// v69 (15/12/2026): sửa lõi ISACAL 990 (giới hạn ở vô cực, tập nghiệm dạng khoảng, đồng nhất thức, tích phân), 5 lỗi máy Casio, log và đồng nhất thức ở lõi SymPy.
// v70 (15/12/2026): sửa lỗi lõi ISACAL 990 theo các báo cáo kiểm thử vòng 5–16 (gtnn/gtln có tiệm cận và biên miền, ĐK nghiệm, bất phương trình mẫu tự triệt tiêu, tích phân trên ℝ, đạo hàm cấp cao, N, taylor, csolve, powmod…), máy Casio (giải phương trình bậc 2 hệ số rất lớn hoặc rất nhỏ), fx-9860GIII, cân bằng hóa học, lõi SymPy.
// v71 (15/12/2026): Thư viện bấm máy sang cột trái cùng Cẩm nang, tay kéo ẩn/hiện hai bên, nút đóng lên đầu hộp thoại; N(…) tính được sum(…) lồng bên trong, N(zeta(n)) đủ số chữ số, N(∫₀^∞ cos(x^p) dx)
// v72 (15/12/2026): ISACAL 990 thêm lệnh grad, div, curl, laplacian, jacobian, hessian, cuctri, groebner, rref, nullspace, expm, pinv, svd; giaivp hạ cấp và giải số
// v73 (15/12/2026): chế độ Đơn giản, cột Học thêm Cẩm nang, Bấm máy, Hướng dẫn, Cách dùng 990, Danh sách lệnh, Phiên bản
// v74 (15/12/2026): ISACAL 990 sửa sum biến chạy i, N(zeta) tại số nguyên ≤ 1, N(∫₀^∞ cos(x^p)) đủ chữ số, tổng kép trong N
// v75 (15/12/2026): chế độ Đơn giản hết giật bố cục khi mở trang trên laptop; simplify ghi điều kiện xác định, ln(x²) = 2ln|x|; bấm D/R/G đổi nhanh đơn vị góc; phiên bản 1.5.1
// v76 (15/12/2026): tiêu đề, mô tả trang chủ và trang máy tính khoa học có cụm "máy tính khoa học giả lập"
// v77 (15/12/2026): bản chạy trên cal.isavietnam.app gắn mã đo lượt truy cập isavn.edu.vn; bản mã nguồn này không gắn
// v78 (15/12/2026): như v77, cho các trang phụ; bản mã nguồn này không gắn
// v79 (15/12/2026): ISACAL 990 1.5.2: simplify ghi đủ ĐK khi mẫu là căn, kết luận tập xác định rỗng; chia sẻ kèm ĐK
// v80 (15/12/2026): ISACAL 990 1.5.3: gộp điều kiện xác định thành khoảng, bỏ điều kiện luôn đúng; liên kết chia sẻ ghi phiên bản
const BAN = 'isa-cal-v80';
const CE = ["/vendor/compute-engine-0.215.0/compute-engine.js", "/vendor/compute-engine-0.215.0/chunks/chunk-3EGM3YF7.js", "/vendor/compute-engine-0.215.0/chunks/chunk-42L3M4HH.js", "/vendor/compute-engine-0.215.0/chunks/chunk-4NWHJ6BJ.js", "/vendor/compute-engine-0.215.0/chunks/chunk-5WQ5HIWG.js", "/vendor/compute-engine-0.215.0/chunks/chunk-7WPA77TX.js", "/vendor/compute-engine-0.215.0/chunks/chunk-C7ZLCL2R.js", "/vendor/compute-engine-0.215.0/chunks/chunk-CZR46IMU.js", "/vendor/compute-engine-0.215.0/chunks/chunk-FW5EHDDW.js", "/vendor/compute-engine-0.215.0/chunks/chunk-JF25KBVW.js", "/vendor/compute-engine-0.215.0/chunks/chunk-JTJRKTHD.js", "/vendor/compute-engine-0.215.0/chunks/chunk-K33HPLDP.js", "/vendor/compute-engine-0.215.0/chunks/chunk-KCD4HZVN.js", "/vendor/compute-engine-0.215.0/chunks/chunk-KEKOPVOW.js", "/vendor/compute-engine-0.215.0/chunks/chunk-KJFPSPQP.js", "/vendor/compute-engine-0.215.0/chunks/chunk-LW5GWGUW.js", "/vendor/compute-engine-0.215.0/chunks/chunk-ONRJPLNC.js", "/vendor/compute-engine-0.215.0/chunks/chunk-P774XAX4.js", "/vendor/compute-engine-0.215.0/chunks/chunk-PCNOIZYR.js", "/vendor/compute-engine-0.215.0/chunks/chunk-RAV6JCR4.js", "/vendor/compute-engine-0.215.0/chunks/chunk-UETY3VO6.js", "/vendor/compute-engine-0.215.0/chunks/chunk-UZOET6A3.js", "/vendor/compute-engine-0.215.0/chunks/chunk-WXLLQ3Q4.js", "/vendor/compute-engine-0.215.0/chunks/chunk-Z5ZATN7R.js", "/vendor/compute-engine-0.215.0/chunks/chunk-Z6SLHT5I.js", "/vendor/compute-engine-0.215.0/chunks/chunk-ZJ3LSHGJ.js"];
/* v51 (14/12/2026): thêm /mod/goi-y.js (gợi ý bài theo tuần) */
/* v57 (14/12/2026): bản 1.5 (Việt hóa lỗi thư viện nền, biểu tượng Cân bằng PTHH) */
/* v56 (14/12/2026): thêm /mod/chia-se.js và /vendor/qrcode-generator-1.4.4.js (chia sẻ bằng liên kết, mã QR) */
/* v55 (14/12/2026): thêm /mod/can-bang-hoa.js (cân bằng phương trình hóa học) */
const LUU_SAN = ['/', '/manifest.webmanifest', '/icons/app-180.png', '/icons/app-192.png', '/icons/app-512.png', '/icons/app-32.png', '/favicon.ico', '/mod/luyen-tap.js', '/mod/lop-hoc.js', '/mod/goi-y.js', '/mod/can-bang-hoa.js', '/mod/chia-se.js', '/vendor/qrcode-generator-1.4.4.js', '/mod/cam-nang.js', '/mod/bam-may.js', '/mod/fx-9860giii.js', '/mod/do-thi-3d.js', '/mod/loi-manh.js', '/vendor/nerdamer-2.1.0.min.js', '/vendor/mathjs-15.3.0.min.js', ...CE];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(BAN).then(c => Promise.all(LUU_SAN.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('isa-cal-') && k !== BAN).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api') || u.pathname.startsWith('/quan-tri')) return;
  if (u.pathname.startsWith('/mod/')) {
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(BAN).then(ca => ca.put(u.pathname, c)) } return res }).catch(() => caches.match(u.pathname)));
    return;
  }
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      if (res.ok && (u.pathname === '/' || u.pathname === '/index.html')) { const c = res.clone(); caches.open(BAN).then(ca => ca.put('/', c)) }
      return res;
    }).catch(() => caches.match('/', { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(BAN).then(ca => ca.put(r, c)) } return res }).catch(() => hit);
    return hit || net;
  }));
});
