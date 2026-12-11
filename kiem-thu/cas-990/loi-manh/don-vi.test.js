// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Kiểm thử don-vi.js — chạy: node don-vi.test.js
 * In số ca đạt/tổng; thoát mã 1 nếu có ca trượt.
 *
 * NGUỒN ĐỐI CHIẾU của đáp số (ghi ở cột cuối mỗi ca):
 *   PY   = tính tay bằng Python `fractions.Fraction` (phân số đúng) hoặc mpmath 50 chữ số, hệ số gõ độc lập
 *          theo SI Brochure 9 / NIST SP 811 (không lấy từ mô-đun).
 *   GU   = GNU units 2.23 (`units -t ...`), khớp tới số chữ số GNU in ra (8 chữ số).
 *   QC   = Qalculate! 4.9.0 (`qalc -t ...`), khớp tới 10 chữ số.
 *   NIST = bảng CODATA 2022 của NIST (physics.nist.gov/cuu/Constants/Table/allascii.txt), tải ngày 2026-12-10;
 *          đã đối chiếu tự động 41/41 hằng số (giá trị, sai số chuẩn, cờ đúng/đo).
 *   QT   = quy tắc/định nghĩa của mô-đun (cú pháp, thông báo lỗi, quy ước nhiệt độ), không có đáp số ngoài.
 * Phần cuối tệp còn đối chiếu TRỰC TIẾP 55 hệ số đổi với lệnh `units` nếu máy có cài (không có thì bỏ qua,
 * không tính vào số ca).
 */
const path = require('path');
const math = require(path.join(__dirname, '../../../vendor/mathjs-15.3.0.min.js'));
const loiDonVi = require('./don-vi.js');
const D = loiDonVi(math);

let dat = 0, tong = 0, cham = { ten: '', ms: 0 };
const truot = [];
function ca(ten, ham, nguon){
  tong++;
  const t0 = Date.now();
  let loiCa = null;
  try { const r = ham(); if (r !== true) loiCa = 'nhận được: ' + JSON.stringify(r); } catch (e) { loiCa = 'ném lỗi: ' + e.message; }
  const ms = Date.now() - t0;
  if (ms > cham.ms) cham = { ten: ten, ms: ms };
  if (loiCa === null) dat++; else truot.push('[' + nguon + '] ' + ten + ' → ' + loiCa);
}
// So một trường của kết quả với đáp số; trả true hoặc giá trị thực tế (để in khi trượt).
function bang(thucTe, mongDoi){ return thucTe === mongDoi ? true : thucTe; }
function T(chuoi, truong, mongDoi, nguon, chuSo){ ca('tinh("' + chuoi + '").' + truong, function () { return bang(D.tinh(chuoi, chuSo)[truong], mongDoi); }, nguon); }
function Đ(chuoi, dich, truong, mongDoi, nguon, chuSo){ ca('doi("' + chuoi + '","' + dich + '").' + truong, function () { return bang(D.doi(chuoi, dich, chuSo)[truong], mongDoi); }, nguon); }
function L(ten, ham, mau, nguon){        // ca phải ném lỗi tiếng Việt khớp mẫu
  ca('lỗi: ' + ten, function () {
    try { const r = ham(); return 'không ném lỗi, trả ' + JSON.stringify(r && r.s !== undefined ? r.s : r); }
    catch (e) { return (e.name === 'LoiDonVi' && mau.test(e.message)) ? true : e.name + ': ' + e.message; }
  }, nguon || 'QT');
}

/* ---------- A. Các ví dụ trong đề bài ---------- */
T('72 km/h + 5 m/s', 's', '25 m/s', 'PY');
T('72 km/h + 5 m/s', 'thuNguyen', 'L·T⁻¹', 'QT');
T('72 km/h + 5 m/s', 'dung', true, 'QT');
T('2 kg * 9.81 m/s^2', 's', '19.62 N', 'PY');
T('2 kg * 9.81 m/s^2', 'si', '19.62 kg·m·s⁻²', 'PY');
T('(3 N*m)/(2 s)', 's', '1.5 W', 'PY');
T('_h*_c/(550 nm)', 's', '3.61171974027e-19 J', 'PY');            // 19864458571489287/55·10^-33
T('sqrt(2*10 m*_g)', 's', '14.0047491945 m/s', 'PY+QC');           // mpmath 14.004749194469710…
T('sqrt(2*10 m*_g)', 'dung', false, 'QT');
T('5 km / (25 min)', 'giaTri', '10/3', 'PY');
T('5 km / (25 min)', 's', '3.33333333333 m/s', 'PY');
Đ('72 km/h', 'm/s', 's', '20 m/s', 'PY+GU+QC');
Đ('72 km/h', 'm/s', 'dung', true, 'QT');
Đ('1 atm', 'Torr', 'giaTri', '760', 'PY+GU');
Đ('1 atm', 'mmHg', 'thapPhan', '759.999891726', 'PY');             // 965000000000/1269737023; mmHg quy ước ≠ Torr
Đ('100 °F', '°C', 'giaTri', '340/9', 'PY');
Đ('100 °F', '°C', 'thapPhan', '37.7777777778', 'PY+GU+QC');
Đ('25 °C', 'K', 'giaTri', '298.15', 'PY+QC');
Đ('1 kWh', 'J', 'giaTri', '3600000', 'PY+QC');
Đ('1 mile', 'km', 'giaTri', '1.609344', 'PY+QC');
Đ('60 mph', 'km/h', 'giaTri', '96.56064', 'PY+GU+QC');
Đ('1 ly', 'km', 'giaTri', '9460730472580.8', 'PY+QC');
Đ('5 ft 7 in', 'cm', 'giaTri', '170.18', 'PY+GU+QC');
ca('phanTich("N*m")', function () { const r = D.phanTich('N*m'); return bang(r.donViSI + '|' + r.thuNguyen + '|' + r.donViCoTen, 'kg·m²·s⁻²|M·L²·T⁻²|J'); }, 'QT');
ca('phanTich("V/A") → Ω', function () { return bang(D.phanTich('V/A').donViCoTen, 'Ω'); }, 'QT');
ca('kiemThuNguyen("J","kg*m^2/s^2")', function () { return bang(D.kiemThuNguyen('J', 'kg*m^2/s^2'), true); }, 'QT');

/* ---------- B. Số học đúng, định dạng ---------- */
T('0.1 + 0.2', 'giaTri', '0.3', 'PY');
T('1/3 + 1/6', 'giaTri', '0.5', 'PY');
T('(1/3) m', 's', '0.33333 m', 'PY', 5);
T('(2/3) m', 's', '0.66667 m', 'PY', 5);                          // làm tròn lên
T('(1/3) m', 'giaTri', '1/3', 'PY');
T('1/2 s', 's', '0.5 s⁻¹', 'QT');                                   // nhân ngầm ưu tiên hơn "/": 1/(2 s)
T('5 km / 25 min', 'giaTri', '10/3', 'QT');                        // = (5 km)/(25 min)
T('2 m^2', 's', '2 m²', 'QT');
T('(4 m^2)^(1/2)', 's', '2 m', 'PY');
T('(8 m^3)^(1/3)', 's', '2 m', 'PY');
T('sqrt(4 m)', 's', '2 m^(1/2)', 'QT');
T('2^0.5', 'thapPhan', '1.4142135623730950488', 'PY', 20);
T('2^10', 'giaTri', '1024', 'PY');
T('-2^2', 'giaTri', '-4', 'QT');
T('2^-3', 'giaTri', '0.125', 'PY');
T('1.5e3 m', 's', '1500 m', 'QT');
T('_c', 's', '299792458 m/s', 'NIST');
T('1e-9 m', 'thapPhan', '1e-9', 'QT');
T('123456789012345 m', 'thapPhan', '1.23456789012e14', 'QT');      // không in số 0 giả khi vượt chuSo
T('123456789012345 m', 'giaTri', '123456789012345', 'QT');

/* ---------- C. Tiền tố SI và nhị phân ---------- */
Đ('1 km', 'm', 'giaTri', '1000', 'PY');
Đ('1 µm', 'm', 'giaTri', '0.000001', 'PY+GU');
Đ('1 um', 'nm', 'giaTri', '1000', 'PY');                           // "u" thay cho µ
Đ('1 dam', 'm', 'giaTri', '10', 'PY');
Đ('1 daN', 'N', 'giaTri', '10', 'PY');
Đ('1 Qg', 'kg', 'giaTri', '1e27', 'PY');
Đ('1 qm', 'm', 'giaTri', '1e-30', 'PY');
Đ('1 Mt', 'kg', 'giaTri', '1000000000', 'PY');
Đ('1 mL', 'cm^3', 'giaTri', '1', 'PY+GU');
Đ('3 MΩ', 'kohm', 'giaTri', '3000', 'PY');
Đ('1 GiB', 'MB', 'giaTri', '1073.741824', 'PY+QC');
Đ('1 kB', 'bit', 'giaTri', '8000', 'PY');
T('1 MiB + 1 kB', 'giaTri', '1.00095367431640625', 'PY');           // 131197/131072 MiB, theo số hạng đầu
T('5 µF * 12 V', 's', '0.00006 C', 'PY');
T('10 kΩ * 2 mA', 's', '20 V', 'PY');
Đ('1 MeV', 'J', 'giaTri', '1.602176634e-13', 'NIST');
Đ('1 kcal', 'J', 'giaTri', '4184', 'PY+GU');
Đ('1 hPa', 'mbar', 'giaTri', '1', 'PY');

/* ---------- D. Đơn vị ngoài SI (hệ số đúng) ---------- */
Đ('1 in', 'm', 'giaTri', '0.0254', 'PY+GU');
Đ('1 ft', 'm', 'giaTri', '0.3048', 'PY+GU');
Đ('1 yd', 'm', 'giaTri', '0.9144', 'PY+GU');
Đ('1 nmi', 'm', 'giaTri', '1852', 'PY+GU');
Đ('1 au', 'm', 'giaTri', '149597870700', 'PY+GU');
Đ('1 pc', 'm', 'thapPhan', '30856775814913672.78913937957796471610732', 'PY', 40);   // 648000/π au (IAU 2015), mpmath
Đ('1 pc', 'au', 'dangDung', '648000/π', 'QT');
Đ('1 pc', 'ly', 'thapPhan', '3.26156377717', 'PY');
Đ('1 lb', 'kg', 'giaTri', '0.45359237', 'PY+GU');
Đ('1 oz', 'g', 'giaTri', '28.349523125', 'PY+GU');
Đ('1 tấn + 2 tạ', 'kg', 'giaTri', '1200', 'PY');
Đ('3 lạng + 2 yến', 'g', 'giaTri', '20300', 'PY');
Đ('1 ha', 'm^2', 'giaTri', '10000', 'PY+GU');
Đ('1 gal', 'L', 'giaTri', '3.785411784', 'PY+GU');
Đ('1 psi', 'Pa', 'thapPhan', '6894.75729316836', 'PY+GU', 15);     // 8896443230521/1290320000
Đ('1 atm', 'psi', 'thapPhan', '14.6959487755', 'PY+GU+QC');
Đ('1 bar', 'Pa', 'giaTri', '100000', 'PY+GU');
Đ('1 hp', 'W', 'giaTri', '745.69987158227022', 'PY+GU');           // mã lực cơ học 550 ft·lbf/s
Đ('1 cv', 'W', 'giaTri', '735.49875', 'PY+GU');                    // mã lực mét 75 kgf·m/s
Đ('1 BTU', 'J', 'giaTri', '1055.05585262', 'PY+GU');
Đ('1 kWh', 'kcal', 'giaTri', '450000/523', 'PY+GU');
Đ('1 J', 'eV', 'thapPhan', '6.24150907446e18', 'PY');
Đ('1 knot', 'km/h', 'giaTri', '1.852', 'PY+GU');
Đ('1 yr', 'd', 'giaTri', '365.25', 'PY');
Đ('1 wk', 'h', 'giaTri', '168', 'PY');
Đ('1 u', 'MeV/_c^2', 'thapPhan', '931.494103719', 'PY');           // u, c, e theo CODATA 2022
Đ('1 eV*_NA', 'kJ/mol', 'giaTri', '96.4853321233100184', 'PY');
Đ('2 h 15 min', 'min', 'giaTri', '135', 'PY');
Đ('170.18 cm', 'ft;in', 's', '5 ft 7 in', 'PY');
Đ('3661 s', 'h;min;s', 's', '1 h 1 min 1 s', 'PY');
T('1 h 30 min', 's', '1.5 h', 'PY');
T('5 km + 300 m', 's', '5.3 km', 'PY');
T('72 kph + 5 m/s', 's', '90 kph', 'PY');

/* ---------- E. Góc và hàm ---------- */
T('sin(30 deg)', 'giaTri', '0.5', 'PY');
T('sin(30 deg)', 'dung', true, 'QT');
T('cos(60°)', 'giaTri', '0.5', 'PY');
T('tan(45 deg)', 'giaTri', '1', 'PY');
T('sin(20 deg)', 'thapPhan', '0.342020143326', 'PY');
T('sin(1)', 'thapPhan', '0.84147098480789650665', 'PY', 20);
T('asin(0.5)', 'thapPhan', '0.523598775598', 'PY');
Đ('asin(0.5)', 'deg', 'thapPhan', '30', 'PY');
Đ('180 deg', 'rad', 'dangDung', 'π', 'QT');
Đ('1 rev', 'deg', 'giaTri', '360', 'PY');
Đ('90 ° + 30 ′', '°', 'giaTri', '90.5', 'PY');
Đ('100 grad', 'deg', 'giaTri', '90', 'PY');
T('exp(1)', 'thapPhan', '2.71828182846', 'PY');
T('ln(2)', 'thapPhan', '0.69314718055994530942', 'PY', 20);
T('log(1000)', 'giaTri', '3', 'PY');
T('ln(100)/ln(10)', 'thapPhan', '2', 'PY');
T('abs(-3 N)', 's', '3 N', 'QT');
T('2*pi*sqrt(1 m/_g)', 's', '2.00640929259 s', 'PY');             // chu kỳ con lắc đơn dài 1 m

/* ---------- F. Nhiệt độ ---------- */
T('25 °C', 's', '25 °C', 'QT');
T('25 °C', 'si', '298.15 K', 'PY');
T('-5 °C', 'si', '268.15 K', 'PY');
T('100 °C - 25 °C', 's', '75 K', 'QT');                            // hiệu hai nhiệt độ là khoảng
T('25 °C + 10 K', 's', '35 °C', 'QT');
T('300 K - 25 °C', 's', '1.85 K', 'PY');
Đ('37 °C', '°F', 'giaTri', '98.6', 'PY+GU');
Đ('98.6 °F', '°C', 'giaTri', '37', 'PY');
Đ('-40 °F', '°C', 'giaTri', '-40', 'PY');
Đ('0 K', '°C', 'giaTri', '-273.15', 'PY');
Đ('0 K', '°F', 'giaTri', '-459.67', 'PY');
Đ('100 °C - 25 °C', '°F', 'giaTri', '135', 'PY');                  // khoảng: chỉ đổi tỉ lệ 9/5
Đ('25 degC', 'K', 'giaTri', '298.15', 'QT');
Đ('4200 J/(kg·°C)', 'kJ/(kg*K)', 'giaTri', '4.2', 'PY');           // °C trong thương là khoảng (= K)
T('2 kg * 4200 J/(kg·°C) * 20 K', 's', '168000 J', 'PY');
Đ('1 BTU/(lb*°F)', 'J/(kg*K)', 'giaTri', '4186.8', 'PY');          // °F trong thương là khoảng 5/9 K
L('°C có số trong phép nhân', function () { return D.tinh('2 kg * 4200 J/(kg·°C) * 20 °C'); }, /không rõ nghĩa.*293\.15 K.*20 K/);
L('°C có số trong phép chia', function () { return D.tinh('5 °C/min'); }, /không rõ nghĩa/);
L('cộng hai nhiệt độ có điểm gốc', function () { return D.tinh('20 °C + 5 °C'); }, /Không cộng được hai nhiệt độ/);
L('đổi độ dài sang °C', function () { return D.doi('1 m', '°C'); }, /Không đổi được/);

/* ---------- G. Hằng số và bài toán vật lý ---------- */
Đ('_h*_c/(550 nm)', 'eV', 'thapPhan', '2.25425815333', 'PY+GU+QC');   // năng lượng photon 550 nm
Đ('_h/(_me*1e6 m/s)', 'nm', 'thapPhan', '0.727389509335', 'PY+GU');   // bước sóng de Broglie của êlectron 10^6 m/s
T('_h/(_me*1e6 m/s)', 'dung', false, 'QT');                           // có hằng số đo ⇒ không "đúng"
Đ('_h/sqrt(2*_mp*1 keV)', 'pm', 'thapPhan', '0.905079945366', 'PY');  // de Broglie của prôtôn 1 keV
T('_G*5.972e24 kg*70 kg/(6371 km)^2', 's', '687.398139836 N', 'PY+GU');   // lực hấp dẫn Trái Đất–người 70 kg
T('sqrt(2*_G*5.972e24 kg/(6371 km))', 's', '11185.9778918 m/s', 'PY');   // vận tốc vũ trụ cấp II
Đ('1 mol*_R*273.15 K/(1 atm)', 'L', 'thapPhan', '22.413969545014137735', 'PY', 20);   // pV = nRT → V; 378515910691426251/16887500000000000
Đ('1 mol*_R*273.15 K/(1 atm)', 'L', 'dung', true, 'QT');
Đ('2 mol*_R*300 K/(2 atm)', 'L', 'thapPhan', '24.6172098243', 'PY+GU');
Đ('1 mol*_R*298.15 K/(1 bar)', 'L', 'thapPhan', '24.789570296', 'PY');          // đkc SGK Hóa 2018: 24.79 L
Đ('_Vm', 'L/mol', 'thapPhan', '22.413969545', 'NIST');
Đ('_Vdkc', 'L/mol', 'thapPhan', '24.789570296', 'PY');
T('_k*_NA', 'giaTri', '8.31446261815324', 'NIST');
Đ('_NA*_e', 'C/mol', 'giaTri', '96485.3321233100184', 'NIST');
T('1 g*_c^2', 's', '8.98755178737e13 J', 'PY');                      // E = mc², 12 chữ số có nghĩa (không in số 0 giả)
T('1 g*_c^2', 'giaTri', '89875517873681.764', 'PY');
T('1500 kg*(72 km/h)^2/2', 's', '300000 J', 'PY');
T('2 kg*_g*10 m', 's', '196.133 J', 'PY');
Đ('_k*300 K', 'eV', 'thapPhan', '0.0258519997864', 'PY');
Đ('_Rinf*_h*_c', 'eV', 'thapPhan', '13.605693123', 'PY');            // năng lượng ion hóa hiđrô
T('_ke*_e^2/(1 Å)^2', 's', '2.30707755078e-8 N', 'PY');              // lực Coulomb hai êlectron cách 1 Å
T('_sigma*(300 K)^4*1 m^2', 's', '459.300327954 W', 'PY');
T('_eps0*1 cm^2/(1 mm)', 's', '8.8541878188e-13 F', 'PY');
T('_c/(100 MHz)', 's', '2.99792458 m', 'PY');
T('_c/(550 nm)', 'goiY', 'Hz', 'QT');
Đ('3.7 V*2600 mA*h', 'Wh', 'giaTri', '9.62', 'PY');
ca('hangSo("_c")', function () { const h = D.hangSo('_c'); return bang(h.giaTri + '|' + h.donVi + '|' + h.loai + '|' + h.saiSo, '299792458|m/s|dung|null'); }, 'NIST');
ca('hangSo("G") (không cần gạch dưới)', function () { const h = D.hangSo('G'); return bang(h.giaTri + '|' + h.loai + '|' + h.saiSo + '|' + h.dung, '6.6743e-11|do|1.5e-15|false'); }, 'NIST');
ca('hangSo("_me")', function () { const h = D.hangSo('_me'); return bang(h.giaTri + '|' + h.saiSo, '9.1093837139e-31|2.8e-40'); }, 'NIST');
ca('hangSo("_sigma") 40 chữ số', function () { return bang(D.hangSo('_sigma').giaTri, '5.67037441918442945397099673188923087584e-8'); }, 'PY+NIST');
ca('hangSo("_hbar") 40 chữ số', function () { return bang(D.hangSo('_hbar').giaTri, '1.054571817646156391262428003302280744723e-34'); }, 'PY+NIST');
ca('hangSo("_b") Wien khớp NIST 2.897771955…e-3', function () { return bang(D.hangSo('_b').giaTri.slice(0, 13), '0.00289777195'); }, 'NIST');
ca('hangSo không có → null', function () { return bang(D.hangSo('khong_co'), null); }, 'QT');

/* ---------- H. Lỗi thứ nguyên, cú pháp ---------- */
L('cộng khác thứ nguyên', function () { return D.tinh('5 m + 3 s'); }, /^Không cộng được 5 m với 3 s/);
L('trừ khác thứ nguyên', function () { return D.tinh('5 J - 3 W'); }, /^Không trừ được 5 J với 3 W/);
L('đổi sai thứ nguyên', function () { return D.doi('72 km/h', 'kg'); }, /Không đổi được "72 km\/h" \(thứ nguyên L·T⁻¹\) sang "kg" \(thứ nguyên M\)/);
L('exp có thứ nguyên', function () { return D.tinh('exp(2 m)'); }, /Hàm exp cần đối số không thứ nguyên/);
L('ln có thứ nguyên', function () { return D.tinh('ln(3 kg)'); }, /Hàm ln cần đối số không thứ nguyên/);
L('sin có thứ nguyên', function () { return D.tinh('sin(2 m)'); }, /Hàm sin cần đối số không thứ nguyên hoặc góc/);
L('số mũ có thứ nguyên', function () { return D.tinh('2^(3 m)'); }, /Số mũ phải không thứ nguyên/);
L('số mũ vô tỉ của đại lượng', function () { return D.tinh('(2 m)^pi'); }, /hữu tỉ/);
L('đơn vị lạ', function () { return D.tinh('3 xyz'); }, /Không biết đơn vị "xyz"/);
L('sai hoa thường', function () { return D.tinh('5 KM'); }, /có phải ý bạn là "km"/);
L('m2 thay cho m^2', function () { return D.tinh('3 m2'); }, /m\^2/);
L('dB không phải decibyte', function () { return D.tinh('3 dB'); }, /Không biết đơn vị/);
L('hằng số lạ', function () { return D.tinh('_xyz'); }, /Không biết hằng số/);
L('dấu phẩy thập phân', function () { return D.tinh('1,5 m'); }, /dấu chấm/);
L('chia cho 0', function () { return D.tinh('5 m / 0 s'); }, /Chia cho 0/);
L('căn số âm', function () { return D.tinh('sqrt(-4)'); }, /số âm/);
L('ln số âm', function () { return D.tinh('ln(-1)'); }, /số dương/);
L('tan(90°)', function () { return D.tinh('tan(90 deg)'); }, /không xác định/);
L('thiếu ngoặc', function () { return D.tinh('(2 m'); }, /Thiếu dấu ngoặc đóng/);
L('thừa ngoặc', function () { return D.tinh('2 m)'); }, /Thừa dấu ngoặc đóng/);
L('chuỗi rỗng', function () { return D.tinh(''); }, /rỗng/);
L('thiếu toán hạng', function () { return D.tinh('2 +'); }, /kết thúc đột ngột/);
L('không phải chuỗi', function () { return D.tinh(42); }, /chuỗi/);
L('số quá lớn 9^9^9 (dừng ngay, không treo máy)', function () { return D.tinh('9^9^9'); }, /vượt ngoài tầm tính/);
L('chuSo sai', function () { return D.tinh('1 m', 0); }, /chữ số/);
L('đơn vị hỗn hợp khác thứ nguyên', function () { return D.tinh('5 kg 2 m'); }, /Không cộng được/);
L('tách hỗn hợp sai thứ tự', function () { return D.doi('100 s', 's;min'); }, /từ lớn đến nhỏ/);
ca('kiemThuNguyen("N","kg*m/s") = false', function () { return bang(D.kiemThuNguyen('N', 'kg*m/s'), false); }, 'QT');
ca('kiemThuNguyen: p = F/S', function () { return bang(D.kiemThuNguyen('Pa', 'N/m^2'), true); }, 'QT');
ca('kiemThuNguyen: T = 2π√(l/g)', function () { return bang(D.kiemThuNguyen('s', 'sqrt(m/(m/s^2))'), true); }, 'QT');
ca('kiemThuNguyen: Wb = V·s = T·m²', function () { return bang(D.kiemThuNguyen('V*s', 'T*m^2') && D.kiemThuNguyen('Wb', 'V*s'), true); }, 'QT');
ca('kiemThuNguyen: F·Ω = s; H/Ω = s', function () { return bang(D.kiemThuNguyen('F*ohm', 's') && D.kiemThuNguyen('H/Ω', 's'), true); }, 'QT');
ca('kiemThuNguyen: eV và kWh cùng thứ nguyên J', function () { return bang(D.kiemThuNguyen('eV', 'kWh') && D.kiemThuNguyen('cal', 'N·m'), true); }, 'QT');

/* ---------- I. Ký hiệu Unicode, bảng tra ---------- */
T('3 m²·kg/s³', 's', '3 W', 'QT');
T('2 kg×9.81 m/s²', 's', '19.62 N', 'QT');
T('3 m⁻¹', 's', '3 m⁻¹', 'QT');
T('5 N·m', 's', '5 J', 'QT');
T('10 − 4', 'giaTri', '6', 'QT');
T('2 π', 'dangDung', '2π', 'QT');
T('2*π*50 Hz', 'thapPhan', '314.159265359', 'PY');
ca('phanTich("km/h")', function () { const r = D.phanTich('km/h'); return bang(r.heSoSI + '|' + r.donViSIGon + '|' + r.daiLuong, '5/18|m/s|vận tốc'); }, 'PY');
ca('phanTich("J/(kg*K)")', function () { const r = D.phanTich('J/(kg*K)'); return bang(r.donViSI + '|' + r.daiLuong, 'm²·s⁻²·K⁻¹|nhiệt dung riêng'); }, 'QT');
ca('phanTich("kWh")', function () { const r = D.phanTich('kWh'); return bang(r.heSoSI + '|' + r.donViCoTen, '3600000|J'); }, 'PY');
ca('danhSach(): mọi ký hiệu và tên khác đều tính được', function () {
  const ds = D.danhSach(), hong = [];
  ds.donVi.forEach(function (u) { [u.kyHieu].concat(u.kyHieuKhac).forEach(function (k) { try { D.phanTich(k); } catch (e) { hong.push(k); } }); });
  ds.hangSo.forEach(function (h) { try { D.tinh(h.ten); } catch (e) { hong.push(h.ten); } });
  return hong.length === 0 && ds.donVi.length >= 85 && ds.hangSo.length >= 40 ? true : hong;
}, 'QT');
ca('danhSach(): tiền tố + đơn vị chỉ trùng ký hiệu có sẵn ở "kg" (cùng giá trị) và "PS" (mã lực mét, không phải peta-simen)', function () {
  const ds = D.danhSach(), co = {}, trung = [];
  ds.donVi.forEach(function (u) { [u.kyHieu].concat(u.kyHieuKhac).forEach(function (k) { co[k] = 1; }); });
  ds.donVi.forEach(function (u) { [u.kyHieu].concat(u.kyHieuKhac).forEach(function (k) { u.tienTo.forEach(function (t) { if (co[t + k]) trung.push(t + k); }); }); });
  return bang(trung.sort().join(','), 'PS,kg');
}, 'QT');
ca('danhSach(): tạ, yến, lạng có ghi chú nguồn', function () {
  const m = {}; D.danhSach().donVi.forEach(function (u) { m[u.kyHieu] = u; });
  return bang(m['tạ'].heSoSI + '|' + m['yến'].heSoSI + '|' + m['lạng'].heSoSI + '|' + /chưa xác minh/.test(m['tạ'].ghiChu), '100|10|0.1|true');
}, 'QT');
ca('mô-đun không để lại biến toàn cục', function () { return bang(typeof globalThis.loiDonVi === 'undefined' && typeof globalThis.D === 'undefined', true); }, 'QT');

/* ---------- K. Đối chiếu trực tiếp với GNU units (nếu có) ---------- */
// [đơn vị của mô-đun, biểu thức GNU units, đơn vị SI]. Không gồm pc (GNU dùng au/tan(1″), lệch 7.8e-12 so với
// định nghĩa IAU 2015) và u (GNU 2.23 dùng CODATA 2018).
const GU = [['min', 'min', 's'], ['h', 'hour', 's'], ['d', 'day', 's'], ['wk', 'week', 's'], ['yr', 'julianyear', 's'], ['in', 'inch', 'm'], ['ft', 'ft', 'm'],
  ['yd', 'yard', 'm'], ['mi', 'mile', 'm'], ['nmi', 'nauticalmile', 'm'], ['Å', 'angstrom', 'm'], ['au', 'au', 'm'], ['ly', 'lightyear', 'm'], ['t', 'tonne', 'kg'],
  ['lb', 'lb', 'kg'], ['oz', 'oz', 'kg'], ['ct', 'carat', 'kg'], ['a', 'are', 'm^2'], ['ha', 'hectare', 'm^2'], ['L', 'liter', 'm^3'], ['gal', 'gallon', 'm^3'],
  ['kph', 'km/hour', 'm/s'], ['mph', 'mph', 'm/s'], ['kn', 'knot', 'm/s'], ['kgf', 'kgf', 'N'], ['lbf', 'lbf', 'N'], ['dyn', 'dyne', 'N'], ['bar', 'bar', 'Pa'],
  ['atm', 'atm', 'Pa'], ['mmHg', 'mmHg', 'Pa'], ['Torr', 'torr', 'Pa'], ['psi', 'psi', 'Pa'], ['cal', 'cal', 'J'], ['cal_IT', 'cal_IT', 'J'], ['eV', 'eV', 'J'],
  ['Wh', 'W hour', 'J'], ['BTU', 'btu', 'J'], ['erg', 'erg', 'J'], ['hp', 'hp', 'W'], ['cv', 'metrichorsepower', 'W'], ['°', 'degree', 'radian'],
  ['′', 'arcmin', 'radian'], ['″', 'arcsec', 'radian'], ['gon', 'grade', 'radian'], ['rev', 'revolution', 'radian'], ['Ci', 'curie', 'Bq'], ['B', 'byte', 'bit'],
  ['KiB', 'kibibyte', 'bit'], ['M', 'mol/liter', 'mol/m^3'], ['kWh', 'kW hour', 'J'], ['MeV', 'MeV', 'J'], ['mL', 'mL', 'm^3'], ['µm', 'micron', 'm'],
  ['GiB', 'gibibyte', 'bit'], ['ppm', 'ppm', '1']];
let guDat = 0, guTong = 0, guCo = true;
try {
  const cp = require('child_process');
  cp.execFileSync('units', ['--version']);
  GU.forEach(function (r) {
    guTong++;
    const gnu = Number(cp.execFileSync('units', ['-t', '-d', '15', r[1], r[2]]).toString().trim());
    const ta = Number(D.doi('1 ' + r[0], r[2] === 'radian' ? 'rad' : r[2], 15).thapPhan);
    if (Math.abs(gnu - ta) <= 5e-14 * Math.abs(gnu)) guDat++; else truot.push('[GU trực tiếp] ' + r[0] + ': GNU ' + gnu + ' ≠ ' + ta);
  });
} catch (e) { guCo = false; }

/* ---------- Kết quả ---------- */
truot.forEach(function (s) { console.log('TRƯỢT ' + s); });
console.log('don-vi: ' + dat + '/' + tong + ' ca đạt; ca chậm nhất ' + cham.ms + ' ms (' + cham.ten + ')');
console.log(guCo ? 'Đối chiếu trực tiếp GNU units: ' + guDat + '/' + guTong + ' hệ số khớp (15 chữ số)' : 'Không có lệnh `units`: bỏ qua đối chiếu trực tiếp');
process.exit(dat === tong && guDat === guTong ? 0 : 1);
