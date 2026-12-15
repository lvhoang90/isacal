# ISA Calculator · ISACAL 990VN PLUS

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25082346.svg)](https://doi.org/10.5281/zenodo.25082346)

[English](README.md) · **Tiếng Việt**

Máy tính cầm tay giả lập và máy tính đại số (CAS) chạy ngay trên trình duyệt, không cần cài đặt.
Bản đang chạy: <https://cal.isavietnam.app> · Giới thiệu ISACAL 990VN PLUS: <https://cal.isavietnam.app/isacal-990>

Tác giả: **Lương Việt Hoàng**. Phần mềm tự do theo giấy phép **GNU GPL phiên bản 3 hoặc mới hơn** (GPL-3.0-or-later), xem [LICENSE](LICENSE).
Thư viện, phông chữ của bên thứ ba giữ giấy phép riêng, xem [NOTICE.vi.md](NOTICE.vi.md).

## Có gì trong ứng dụng

- 18 mẫu máy tính cầm tay bấm phím như máy thật, trong đó có **ISACAL 990VN PLUS**: máy CAS cho đại học và nghiên cứu (tính ký hiệu, số chính xác cao đến 1000 chữ số, nhận dạng hằng số, phương trình vi phân, biến đổi Laplace, đồ thị 2D và 3D).
- **Lõi mở rộng SymPy** cho ISACAL (mặc định tắt): khi người dùng bật, trình duyệt tải Pyodide và SymPy để giải các bài lõi ISACAL chưa giải được.
- Giấy nháp toán học, cẩm nang công thức Toán, Lý, Hóa, Sinh, ngân hàng dạng bài luyện tập, thi thử, lớp học.
- Cân bằng phương trình hóa học với hệ số nguyên đúng (hiện hệ phương trình bảo toàn nguyên tố; báo rõ khi phương trình không cân bằng được hoặc cân bằng được theo nhiều cách độc lập).
- Chia sẻ đồ thị, phương trình đã cân bằng, lời giải AI bằng liên kết hoặc mã QR (tải được ảnh mã QR để in).
- Giao diện tiếng Việt, tiếng Anh, tiếng Trung và một số ngôn ngữ khác.

## Chạy trên máy

Đây là một trang web tĩnh. Mở bằng một máy chủ web tĩnh bất kỳ, ví dụ:

```sh
python3 -m http.server 8000
# rồi mở http://localhost:8000
```

Mở thẳng `index.html` bằng `file://` thì máy CAS không nạp được thư viện (trình duyệt chặn Web Worker), nên cần chạy qua `http`.

Ngân hàng câu hỏi ISACAL (`ngan-hang/`) và các trang thư viện câu hỏi là nội dung, không phải mã nguồn, nên **không có trong kho này**; tính năng gợi ý bài học sẽ báo không nạp được ngân hàng. Các tính năng cần máy chủ riêng cũng **không có trong kho này**: AI giải toán (`/api/giai`), lớp học và tài khoản (`/api/lop`, `/api/gv`), trang quản trị. Thiếu máy chủ thì các tính năng đó báo lỗi kết nối, phần còn lại vẫn chạy.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Ứng dụng chính (giao diện, các mẫu máy, lõi CAS của ISACAL) |
| `mod/` | Mô-đun nạp khi cần: lõi mạnh ISACAL, cẩm nang, đồ thị 3D, fx-9860GIII, lớp học, luyện tập, gợi ý bài học (`goi-y.js`), cân bằng phương trình hóa học (`can-bang-hoa.js`), chia sẻ bằng liên kết và mã QR (`chia-se.js`), cầu nối SymPy (`loi-sympy.py`) |
| `kiem-thu/cas-990/loi-manh/` | **Mã nguồn** của `mod/loi-manh.js` và bộ kiểm thử. `node dong-goi.js` đóng gói lại thành `mod/loi-manh.js`; chạy từng `*.test.js` bằng `node` để kiểm thử |
| `kiem-thu/cas-990/` | `bai-bay.js`: 189 bài khó của ISACAL 990, đáp án đối chiếu mpmath/SymPy (`node kiem-thu/cas-990/bai-bay.js`) |
| `kiem-thu/thiet-bi/` | Kiểm thử giao diện trên trình duyệt (Playwright, Chromium) |
| `vendor/` | Thư viện bên thứ ba (nerdamer, math.js, Compute Engine) kèm giấy phép |
| `i18n/` | Bản dịch giao diện |
| `*.html` (trừ `index.html`), `en/`, `anh-isacal-990/` | Trang giới thiệu, hướng dẫn (tiếng Việt và tiếng Anh) |
| `tao_*.py` | Công cụ sinh các trang giới thiệu, hướng dẫn và `sitemap.xml` |
| `sw.js`, `manifest.webmanifest`, `icons/` | Ứng dụng web cài được, chạy khi mất mạng |

## Kiểm thử tự động

`.github/workflows/kiem-thu.yml` chạy mỗi lần đẩy mã lên `main` và mỗi pull request: kiểm `mod/loi-manh.js` đúng là bản đóng gói từ các tệp nguồn, kiểm kiểu các mô-đun có chú thích JSDoc (`tsc -p kiem-thu/cas-990/loi-manh`), chạy kiểm thử từng mô-đun lõi, 189 bài khó và hai kịch bản giao diện. Bộ đầy đủ (thêm mọi kịch bản giao diện) chạy hằng đêm.

## Ủng hộ

Bản công khai để trống thông tin tài khoản nhận ủng hộ (`const TK` trong `index.html`). Ủng hộ tác giả tại <https://cal.isavietnam.app>.

## Trích dẫn

Nếu dùng ISA Calculator trong nghiên cứu, xin trích dẫn theo [CITATION.cff](CITATION.cff) (nút *Cite this repository* trên GitHub).
DOI chung cho mọi phiên bản (luôn trỏ bản mới nhất): [10.5281/zenodo.25082346](https://doi.org/10.5281/zenodo.25082346). Phiên bản v1.5.0: [10.5281/zenodo.25184008](https://doi.org/10.5281/zenodo.25184008). Phiên bản v1.0.0: [10.5281/zenodo.25082347](https://doi.org/10.5281/zenodo.25082347).

## Liên hệ

Tác giả: Lương Việt Hoàng, email <luongviethoang.hcm@gmail.com>. Báo lỗi, góp ý: mở *Issue* trên GitHub.
