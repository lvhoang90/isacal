# Thành phần của bên thứ ba

[English](NOTICE.md) · **Tiếng Việt**

ISA Calculator · ISACAL 990VN PLUS — Copyright (C) 2026 Lương Việt Hoàng, GPL-3.0-or-later.
Các thành phần dưới đây không do tác giả viết và giữ giấy phép riêng của chúng. Tất cả đều tương thích để phân phối cùng chương trình theo GPL-3.0.

## Đóng gói sẵn trong kho

| Thành phần | Phiên bản | Giấy phép | Vị trí |
|---|---|---|---|
| nerdamer | 2.1.0 | Apache-2.0 | `vendor/nerdamer-2.1.0.min.js`, giấy phép `vendor/LICENSE-nerdamer.md` |
| math.js | 15.3.0 | Apache-2.0 | `vendor/mathjs-15.3.0.min.js`, giấy phép `vendor/LICENSE-mathjs.txt` |
| Compute Engine (CortexJS) | 0.215.0 | MIT | `vendor/compute-engine-0.215.0/`, giấy phép `vendor/compute-engine-0.215.0/LICENSE` |
| qrcode-generator (Kazuhiko Arase) | 1.4.4 | MIT | `vendor/qrcode-generator-1.4.4.js`, giấy phép `vendor/LICENSE-qrcode-generator.txt` |
| Phông KaTeX (KaTeX_Main, KaTeX_Math) | 0.16.22 | MIT | nhúng trong `index.html` với tên phông "LM Math"; <https://github.com/KaTeX/KaTeX/blob/main/LICENSE> |

## Tải về trình duyệt khi người dùng bật "Lõi mở rộng" (không có trong kho)

| Thành phần | Phiên bản | Giấy phép | Nguồn |
|---|---|---|---|
| Pyodide | 0.29.5 | MPL-2.0 | <https://cdn.jsdelivr.net/pyodide/v0.29.5/full/> |
| SymPy | 1.13.3 | BSD-3-Clause | gói của Pyodide |
| mpmath | 1.3.0 | BSD-3-Clause | gói của Pyodide (SymPy cần) |

## Dịch vụ bên ngoài ứng dụng có gọi tới

- `img.vietqr.io`: tạo mã QR chuyển khoản trong hộp Ủng hộ (chỉ khi đã điền tài khoản).
- `accounts.google.com`: đăng nhập Google tùy chọn.
- `cal.isavietnam.app/api/...`: AI giải toán, lớp học (máy chủ không thuộc kho này).

Apache-2.0, MIT, BSD-3-Clause và MPL-2.0 đều cho phép phân phối cùng một chương trình theo GPL-3.0.
Phần chú thích này chỉ để tiện tra cứu; điều khoản ràng buộc là văn bản giấy phép gốc của từng thành phần.
