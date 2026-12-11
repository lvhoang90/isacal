# ISA Calculator · ISACAL 990VN PLUS

Máy tính cầm tay giả lập và máy tính đại số (CAS) chạy ngay trên trình duyệt, không cần cài đặt.
Bản đang chạy: <https://cal.isavietnam.app> · Giới thiệu ISACAL 990VN PLUS: <https://cal.isavietnam.app/isacal-990>

Tác giả: **Lương Việt Hoàng**. Phần mềm tự do theo giấy phép **GNU GPL phiên bản 3 hoặc mới hơn** (GPL-3.0-or-later), xem [LICENSE](LICENSE).
Thư viện, phông chữ của bên thứ ba giữ giấy phép riêng, xem [NOTICE.md](NOTICE.md).

## Có gì trong ứng dụng

- 18 mẫu máy tính cầm tay bấm phím như máy thật, trong đó có **ISACAL 990VN PLUS**: máy CAS cho đại học và nghiên cứu (tính ký hiệu, số chính xác cao đến 1000 chữ số, nhận dạng hằng số, phương trình vi phân, biến đổi Laplace, đồ thị 2D và 3D).
- **Lõi mở rộng SymPy** cho ISACAL (mặc định tắt): khi người dùng bật, trình duyệt tải Pyodide và SymPy để giải các bài lõi ISACAL chưa giải được.
- Giấy nháp toán học, cẩm nang công thức Toán, Lý, Hóa, Sinh, ngân hàng dạng bài luyện tập, thi thử, lớp học.
- Giao diện tiếng Việt, tiếng Anh, tiếng Trung và một số ngôn ngữ khác.

## Chạy trên máy

Đây là một trang web tĩnh. Mở bằng một máy chủ web tĩnh bất kỳ, ví dụ:

```sh
python3 -m http.server 8000
# rồi mở http://localhost:8000
```

Mở thẳng `index.html` bằng `file://` thì máy CAS không nạp được thư viện (trình duyệt chặn Web Worker), nên cần chạy qua `http`.

Các tính năng cần máy chủ riêng **không có trong kho này**: AI giải toán (`/api/giai`), lớp học và tài khoản (`/api/lop`, `/api/gv`), trang quản trị. Thiếu máy chủ thì các tính năng đó báo lỗi kết nối, phần còn lại vẫn chạy.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Ứng dụng chính (giao diện, các mẫu máy, lõi CAS của ISACAL) |
| `mod/` | Mô-đun nạp khi cần: lõi mạnh ISACAL, cẩm nang, đồ thị 3D, fx-9860GIII, lớp học, luyện tập, cầu nối SymPy (`loi-sympy.py`) |
| `kiem-thu/cas-990/loi-manh/` | **Mã nguồn** của `mod/loi-manh.js` và bộ kiểm thử. `node dong-goi.js` đóng gói lại thành `mod/loi-manh.js`; chạy từng `*.test.js` bằng `node` để kiểm thử |
| `vendor/` | Thư viện bên thứ ba (nerdamer, math.js, Compute Engine) kèm giấy phép |
| `i18n/` | Bản dịch giao diện |
| `*.html` (trừ `index.html`), `en/`, `anh-isacal-990/` | Trang giới thiệu, hướng dẫn (tiếng Việt và tiếng Anh) |
| `tao_*.py` | Công cụ sinh các trang giới thiệu, hướng dẫn và `sitemap.xml` |
| `sw.js`, `manifest.webmanifest`, `icons/` | Ứng dụng web cài được, chạy khi mất mạng |

## Ủng hộ

Bản công khai để trống thông tin tài khoản nhận ủng hộ (`const TK` trong `index.html`). Ủng hộ tác giả tại <https://cal.isavietnam.app>.

## Liên hệ

Tác giả: Lương Việt Hoàng, email <luongviethoang.hcm@gmail.com>. Báo lỗi, góp ý: mở *Issue* trên GitHub.

---

## English

ISA Calculator is a set of handheld-calculator emulators and a computer algebra system (ISACAL 990VN PLUS) that runs in the browser.
Author: Lương Việt Hoàng. Licensed under the GNU General Public License v3.0 or later (see [LICENSE](LICENSE)); third-party components keep their own licences (see [NOTICE.md](NOTICE.md)).
Serve the folder with any static web server (for example `python3 -m http.server`) and open it in a browser. The AI solver, classroom and admin back ends are not part of this repository.
Contact: <luongviethoang.hcm@gmail.com>, or open an issue on GitHub.
