// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
/*
 * vi-phan.test.js — kiểm thử mô-đun vi-phan.js (chạy: node vi-phan.test.js)
 *
 * Mọi đáp số trong bảng DU_LIEU đã được đối chiếu bằng Python (SymPy 1.14, mpmath 1.3):
 *  - phương trình vi phân: checkodesol(phương trình, nghiệm) = (True, 0); ca checkodesol không kết luận được
 *    (nghiệm ẩn, nghiệm có abs, dạng y^m = ...) thì thế nghiệm vào phương trình ở độ chính xác 30 chữ số;
 *    nghiệm tổng quát còn được kiểm định thức Jacobi theo các hằng C khác 0 (đủ số hằng độc lập);
 *  - Laplace thuận: so với laplace_transform tại 3 điểm s (giá trị SymPy ghi trong trường gt);
 *  - Laplace ngược: laplace_transform(kết quả) = F và so với inverse_laplace_transform tại 4 điểm t (trường gt);
 *  - hệ phương trình: thế nghiệm vào hệ bằng SymPy, simplify = 0.
 * Ngoài việc so chuỗi với đáp số đã kiểm, tệp này còn TỰ kiểm độc lập bằng math.js
 * (math.derivative + tính số), không dùng mã đạo hàm của mô-đun.
 */
const DUONG_DAN='/home/user/insa_internal/07_chuyen_doi_so/may-tinh-cam-tay-gia-lap/vendor/';
const math=require(DUONG_DAN+'mathjs-15.3.0.min.js');
const nerdamer=require(DUONG_DAN+'nerdamer-2.1.0.min.js');
const loiViPhan=require('./vi-phan.js');
const M=loiViPhan(math,nerdamer);

const DU_LIEU={
 vp:[
  {"pt":"y' + 2*y = e^x","dk":[],"y":"y","x":"x","s":"y = C1*e^(-2*x) + e^x/3"},
  {"pt":"y' - y = x","dk":[],"y":"y","x":"x","s":"y = C1*e^x - x - 1"},
  {"pt":"y' + y = sin(x)","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x) - cos(x)/2 + sin(x)/2"},
  {"pt":"y' = 3*y","dk":[],"y":"y","x":"x","s":"y = C1*e^(3*x)"},
  {"pt":"2*y' + 4*y = 8","dk":[],"y":"y","x":"x","s":"y = C1*e^(-2*x) + 2"},
  {"pt":"y' + 0.5*y = 1","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x/2) + 2"},
  {"pt":"y' = x*y","dk":[],"y":"y","x":"x","s":"y = C1*e^(x^2/2)"},
  {"pt":"y' = y^2","dk":[],"y":"y","x":"x","s":"y = 1/(C1 - x)"},
  {"pt":"y' = 1 + y^2","dk":[],"y":"y","x":"x","s":"y = tan(C1 + x)"},
  {"pt":"y' = e^(x-y)","dk":[],"y":"y","x":"x","s":"y = ln(C1 + e^x)"},
  {"pt":"y' = x/y","dk":[],"y":"y","x":"x","s":"y^2 = C1 + x^2"},
  {"pt":"y' = y*(1-y)","dk":[],"y":"y","x":"x","s":"y = 1/(1 - C1*e^(-x))"},
  {"pt":"y' = (y-1)*(x+1)","dk":[],"y":"y","x":"x","s":"y = C1*e^(x^2/2 + x) + 1"},
  {"pt":"y' = x^2*y^2 + x^2","dk":[],"y":"y","x":"x","s":"y = tan(C1 + x^3/3)"},
  {"pt":"y' = sqrt(y)","dk":[],"y":"y","x":"x","s":"sqrt(y) = C1 + x/2"},
  {"pt":"x*y' = y","dk":[],"y":"y","x":"x","s":"y = C1*x"},
  {"pt":"y' = cos(x)*y","dk":[],"y":"y","x":"x","s":"y = C1*e^(sin(x))"},
  {"pt":"y' = -x/y","dk":[],"y":"y","x":"x","s":"y^2 = C1 - x^2"},
  {"pt":"y' = x*e^(-y)","dk":[],"y":"y","x":"x","s":"y = ln(C1 + x^2/2)"},
  {"pt":"(1+x^2)*y' = x*y","dk":[],"y":"y","x":"x","s":"y = C1*sqrt(x^2 + 1)"},
  {"pt":"y' = y*ln(y)/x","dk":[],"y":"y","x":"x","s":"y = e^(C1*x)"},
  {"pt":"y' = 2*x*(1+y^2)","dk":[],"y":"y","x":"x","s":"y = tan(C1 + x^2)"},
  {"pt":"x*y' + y = x^2","dk":[],"y":"y","x":"x","s":"y = C1/x + x^2/3"},
  {"pt":"y' + y*tan(x) = cos(x)","dk":[],"y":"y","x":"x","s":"y = C1*cos(x) + x*cos(x)"},
  {"pt":"y' + 2*x*y = x","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x^2) + 1/2"},
  {"pt":"y' - y/x = x*e^x","dk":[],"y":"y","x":"x","s":"y = C1*x + x*e^x"},
  {"pt":"y' + y/x = sin(x)/x","dk":[],"y":"y","x":"x","s":"y = C1/x - cos(x)/x"},
  {"pt":"x*y' - 2*y = x^3","dk":[],"y":"y","x":"x","s":"y = C1*x^2 + x^3"},
  {"pt":"y' + y*cos(x) = cos(x)","dk":[],"y":"y","x":"x","s":"y = C1*e^(-sin(x)) + 1"},
  {"pt":"(x+1)*y' - y = (x+1)^2","dk":[],"y":"y","x":"x","s":"y = C1*(x + 1) + x^2 + x"},
  {"pt":"y' + 3*x^2*y = x^2","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x^3) + 1/3"},
  {"pt":"y' - 2*y/x = x^2*cos(x)","dk":[],"y":"y","x":"x","s":"y = C1*x^2 + x^2*sin(x)"},
  {"pt":"y' + y/x = x*y^2","dk":[],"y":"y","x":"x","s":"y = 1/(C1*x - x^2)"},
  {"pt":"y' - y = x*y^3","dk":[],"y":"y","x":"x","s":"y^2 = 2/(2*C1*e^(-2*x) - 2*x + 1)"},
  {"pt":"y' + y = y^2","dk":[],"y":"y","x":"x","s":"y = 1/(1 - C1*e^x)"},
  {"pt":"y' = (x^2+y^2)/(x*y)","dk":[],"y":"y","x":"x","s":"y^2 = C1*x^2 + 2*x^2*ln(x)"},
  {"pt":"x*y' + y = y^2*ln(x)","dk":[],"y":"y","x":"x","s":"y = 1/(C1*x + ln(x) + 1)"},
  {"pt":"y' - y/x = -y^2/x","dk":[],"y":"y","x":"x","s":"y = 1/(1 - C1/x)"},
  {"pt":"y' + y = x*sqrt(y)","dk":[],"y":"y","x":"x","s":"sqrt(y) = C1*e^(-x/2) + x - 2"},
  {"pt":"y' = (x+y)/x","dk":[],"y":"y","x":"x","s":"y = C1*x + x*ln(x)"},
  {"pt":"y' = y/x + tan(y/x)","dk":[],"y":"y","x":"x","s":"y = x*asin(C1*x)"},
  {"pt":"y' = (x-y)/(x+y)","dk":[],"y":"y","x":"x","s":"2*x*y - x^2 + y^2 = C1"},
  {"pt":"y' = y/x + (y/x)^2","dk":[],"y":"y","x":"x","s":"y = x/(C1 - ln(x))"},
  {"pt":"x*y' = y + sqrt(x^2+y^2)","dk":[],"y":"y","x":"x","s":"ln(y/x + sqrt(y^2/x^2 + 1)) - ln(x) = C1"},
  {"pt":"y' = (y^2 + x*y)/x^2","dk":[],"y":"y","x":"x","s":"y = x/(C1 - ln(x))"},
  {"pt":"y' = y/x + e^(y/x)","dk":[],"y":"y","x":"x","s":"y = -x*ln(C1 - ln(x))"},
  {"pt":"(2*x*y+1) + (x^2+2*y)*y' = 0","dk":[],"y":"y","x":"x","s":"x^2*y + y^2 + x = C1"},
  {"pt":"(x+y)*dx + (x-y)*dy = 0","dk":[],"y":"y","x":"x","s":"x^2 + 2*x*y - y^2 = C1"},
  {"pt":"(2*x + y*cos(x*y))*dx + x*cos(x*y)*dy = 0","dk":[],"y":"y","x":"x","s":"x^2 + sin(x*y) = C1"},
  {"pt":"(y*e^x + 2*x)*dx + (e^x + 3*y^2)*dy = 0","dk":[],"y":"y","x":"x","s":"y*e^x + y^3 + x^2 = C1"},
  {"pt":"(3*x^2*y + 2)*dx + (x^3 + cos(y))*dy = 0","dk":[],"y":"y","x":"x","s":"x^3*y + 2*x + sin(y) = C1"},
  {"pt":"y' = -(2*x + y)/(x + 2*y)","dk":[],"y":"y","x":"x","s":"x^2 + x*y + y^2 = C1"},
  {"pt":"y'' - 3*y' + 2*y = 0","dk":[],"y":"y","x":"x","s":"y = C1*e^x + C2*e^(2*x)"},
  {"pt":"y'' + 4*y = 0","dk":[],"y":"y","x":"x","s":"y = C1*cos(2*x) + C2*sin(2*x)"},
  {"pt":"y'' - 4*y' + 4*y = 0","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*x)*e^(2*x)"},
  {"pt":"y'' + 2*y' + 5*y = 0","dk":[],"y":"y","x":"x","s":"y = e^(-x)*(C1*cos(2*x) + C2*sin(2*x))"},
  {"pt":"y'' + y' + y = 0","dk":[],"y":"y","x":"x","s":"y = e^(-x/2)*(C1*cos(sqrt(3)*x/2) + C2*sin(sqrt(3)*x/2))"},
  {"pt":"y'' - 2*y = 0","dk":[],"y":"y","x":"x","s":"y = C1*e^(sqrt(2)*x) + C2*e^(-sqrt(2)*x)"},
  {"pt":"y'' - 2*y' - y = 0","dk":[],"y":"y","x":"x","s":"y = C1*e^((1 + sqrt(2))*x) + C2*e^((1 - sqrt(2))*x)"},
  {"pt":"y''' - y = 0","dk":[],"y":"y","x":"x","s":"y = C1*e^x + e^(-x/2)*(C2*cos(sqrt(3)*x/2) + C3*sin(sqrt(3)*x/2))"},
  {"pt":"y''' - 3*y'' + 3*y' - y = 0","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*x + C3*x^2)*e^x"},
  {"pt":"y'''' - 16*y = 0","dk":[],"y":"y","x":"x","s":"y = C1*e^(-2*x) + C2*e^(2*x) + C3*cos(2*x) + C4*sin(2*x)"},
  {"pt":"y'''' + 2*y'' + y = 0","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*x)*cos(x) + (C3 + C4*x)*sin(x)"},
  {"pt":"y'''' + 4*y = 0","dk":[],"y":"y","x":"x","s":"y = e^(-x)*(C1*cos(x) + C2*sin(x)) + e^x*(C3*cos(x) + C4*sin(x))"},
  {"pt":"y''' + y' = 0","dk":[],"y":"y","x":"x","s":"y = C1 + C2*cos(x) + C3*sin(x)"},
  {"pt":"y'' = 0","dk":[],"y":"y","x":"x","s":"y = C1 + C2*x"},
  {"pt":"2*y'' + 3*y' + y = 0","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x) + C2*e^(-x/2)"},
  {"pt":"y'''' - 5*y'' + 6*y = 0","dk":[],"y":"y","x":"x","s":"y = C1*e^(sqrt(3)*x) + C2*e^(-sqrt(3)*x) + C3*e^(sqrt(2)*x) + C4*e^(-sqrt(2)*x)"},
  {"pt":"y'' - 3*y' + 2*y = x*e^x","dk":[],"y":"y","x":"x","s":"y = C1*e^x + C2*e^(2*x) - (x^2/2 + x)*e^x"},
  {"pt":"y'' + y = sin(x)","dk":[],"y":"y","x":"x","s":"y = C1*cos(x) + C2*sin(x) - x*cos(x)/2"},
  {"pt":"y'' - 2*y' + y = e^x","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*x)*e^x + x^2*e^x/2"},
  {"pt":"y'' + y = x^2","dk":[],"y":"y","x":"x","s":"y = C1*cos(x) + C2*sin(x) + x^2 - 2"},
  {"pt":"y'' - y = e^x*cos(x)","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x) + C2*e^x + e^x*(2*sin(x)/5 - cos(x)/5)"},
  {"pt":"y'' + 4*y = x*sin(2*x)","dk":[],"y":"y","x":"x","s":"y = C1*cos(2*x) + C2*sin(2*x) + x*sin(2*x)/16 - x^2*cos(2*x)/8"},
  {"pt":"y'' + 2*y' + 5*y = e^(-x)*sin(2*x)","dk":[],"y":"y","x":"x","s":"y = e^(-x)*(C1*cos(2*x) + C2*sin(2*x)) - x*e^(-x)*cos(2*x)/4"},
  {"pt":"y'' - 4*y = sinh(2*x)","dk":[],"y":"y","x":"x","s":"y = C1*e^(-2*x) + C2*e^(2*x) + x*e^(2*x)/8 + x*e^(-2*x)/8"},
  {"pt":"y'' + y' = x^2 + 1","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x) + C2 + x^3/3 - x^2 + 3*x"},
  {"pt":"y'' + 9*y = cos(3*x) + e^x","dk":[],"y":"y","x":"x","s":"y = C1*cos(3*x) + C2*sin(3*x) + x*sin(3*x)/6 + e^x/10"},
  {"pt":"y''' - y' = x + e^x","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x) + C2 + C3*e^x - x^2/2 + x*e^x/2"},
  {"pt":"y'' - 5*y' + 6*y = 2*e^(2*x) + 3*x","dk":[],"y":"y","x":"x","s":"y = C1*e^(2*x) + C2*e^(3*x) - 2*x*e^(2*x) + x/2 + 5/12"},
  {"pt":"y'' + y = sin(x)^2","dk":[],"y":"y","x":"x","s":"y = C1*cos(x) + C2*sin(x) + cos(2*x)/6 + 1/2"},
  {"pt":"y'''' - y = x^2*e^x","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x) + C2*e^x + C3*cos(x) + C4*sin(x) + (x^3/12 - 3*x^2/8 + 5*x/8)*e^x"},
  {"pt":"y'' + 2*y' + y = x*e^(-x)*cos(x)","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*x)*e^(-x) + e^(-x)*(2*sin(x) - x*cos(x))"},
  {"pt":"y'' + y = x*cos(x)","dk":[],"y":"y","x":"x","s":"y = C1*cos(x) + C2*sin(x) + x*cos(x)/4 + x^2*sin(x)/4"},
  {"pt":"y'' + y = 1/cos(x)","dk":[],"y":"y","x":"x","s":"y = C1*cos(x) + C2*sin(x) + cos(x)*ln(abs(cos(x))) + x*sin(x)"},
  {"pt":"y'' + y = tan(x)","dk":[],"y":"y","x":"x","s":"y = C1*cos(x) + C2*sin(x) + cos(x)*ln(abs(sin(x) - 1))/2 - cos(x)*ln(abs(sin(x) + 1))/2"},
  {"pt":"y'' - 2*y' + y = e^x/x","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*x)*e^x + x*e^x*ln(abs(x)) - x*e^x"},
  {"pt":"y'' + 3*y' + 2*y = 1/(1+e^x)","dk":[],"y":"y","x":"x","s":"y = C1*e^(-2*x) + C2*e^(-x) + e^(-2*x)*ln(abs(e^x + 1)) - e^(-x) + e^(-x)*ln(abs(e^x + 1))"},
  {"pt":"y'' + y = 1/sin(x)","dk":[],"y":"y","x":"x","s":"y = C1*cos(x) + C2*sin(x) + sin(x)*ln(abs(sin(x))) - x*cos(x)"},
  {"pt":"y'' + 4*y = 1/cos(2*x)","dk":[],"y":"y","x":"x","s":"y = C1*cos(2*x) + C2*sin(2*x) + cos(2*x)*ln(abs(cos(2*x)))/4 + x*sin(2*x)/2"},
  {"pt":"y'' - y = 1/(1+e^x)","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x) + C2*e^x + e^x*ln(abs(e^x + 1))/2 - e^(-x)*ln(abs(e^x + 1))/2 - x*e^x/2 - 1/2"},
  {"pt":"y'' + 2*y' + y = e^(-x)*ln(x)","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*x)*e^(-x) + x^2*e^(-x)*ln(x)/2 - 3*x^2*e^(-x)/4"},
  {"pt":"y'' + y = 1/cos(x)^3","dk":[],"y":"y","x":"x","s":"y = C1*cos(x) + C2*sin(x) + sin(x)*tan(x) - 1/(2*cos(x))"},
  {"pt":"x^2*y'' - 2*x*y' + 2*y = 0","dk":[],"y":"y","x":"x","s":"y = C1*x + C2*x^2"},
  {"pt":"x^2*y'' + x*y' + y = 0","dk":[],"y":"y","x":"x","s":"y = C1*cos(ln(x)) + C2*sin(ln(x))"},
  {"pt":"x^2*y'' - x*y' + y = 0","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*ln(x))*x"},
  {"pt":"x^2*y'' + 3*x*y' + y = 0","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*ln(x))/x"},
  {"pt":"x^2*y'' - x*y' + y = x","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*ln(x))*x + x*ln(x)^2/2"},
  {"pt":"x^2*y'' - 2*y = x^3","dk":[],"y":"y","x":"x","s":"y = C1/x + C2*x^2 + x^3/4"},
  {"pt":"x^2*y'' + x*y' - y = ln(x)","dk":[],"y":"y","x":"x","s":"y = C1/x + C2*x - ln(x)"},
  {"pt":"x^2*y'' + 5*x*y' + 13*y = 0","dk":[],"y":"y","x":"x","s":"y = (C1*cos(3*ln(x)) + C2*sin(3*ln(x)))/x^2"},
  {"pt":"x^3*y''' + x*y' - y = 0","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*ln(x) + C3*ln(x)^2)*x"},
  {"pt":"x^2*y'' - 3*x*y' + 4*y = x^2","dk":[],"y":"y","x":"x","s":"y = (C1 + C2*ln(x))*x^2 + x^2*ln(x)^2/2"},
  {"pt":"y'' + y'/x - y/x^2 = 0","dk":[],"y":"y","x":"x","s":"y = C1/x + C2*x"},
  {"pt":"y'' + 4*y = 0","dk":["y(0)=1","y'(0)=2"],"y":"y","x":"x","s":"y = cos(2*x) + sin(2*x)"},
  {"pt":"y' = y","dk":["y(1)=2"],"y":"y","x":"x","s":"y = 2*e^(x - 1)"},
  {"pt":"y' = x*y","dk":["y(0)=3"],"y":"y","x":"x","s":"y = 3*e^(x^2/2)"},
  {"pt":"y' = y^2","dk":["y(0)=1"],"y":"y","x":"x","s":"y = 1/(1 - x)"},
  {"pt":"y'' - 3*y' + 2*y = x*e^x","dk":["y(0)=0","y'(0)=0"],"y":"y","x":"x","s":"y = e^(2*x) - e^x - (x^2 + 2*x)*e^x/2"},
  {"pt":"y'' + y = sin(x)","dk":["y(0)=1","y'(0)=0"],"y":"y","x":"x","s":"y = cos(x) + sin(x)/2 - x*cos(x)/2"},
  {"pt":"y'' - y = 0","dk":["y(1)=1","y'(1)=0"],"y":"y","x":"x","s":"y = e^(1 - x)/2 + e^(x - 1)/2"},
  {"pt":"x*y' - y = x^2*e^x","dk":["y(1)=0"],"y":"y","x":"x","s":"y = x*e^x - x*e"},
  {"pt":"y' = (y-1)*(x+1)","dk":["y(0)=3"],"y":"y","x":"x","s":"y = 2*e^(x^2/2 + x) + 1"},
  {"pt":"y' + y/x = x*y^2","dk":["y(1)=1"],"y":"y","x":"x","s":"y = 1/(2*x - x^2)"},
  {"pt":"y'' + 2*y' + 5*y = 0","dk":["y(0)=1","y'(0)=-1"],"y":"y","x":"x","s":"y = e^(-x)*cos(2*x)"},
  {"pt":"y' = 1 + y^2","dk":["y(0)=1"],"y":"y","x":"x","s":"y = tan(x + pi/4)"},
  {"pt":"y''' - y' = 0","dk":["y(0)=1","y'(0)=0","y''(0)=1"],"y":"y","x":"x","s":"y = e^(-x)/2 + e^x/2"},
  {"pt":"x^2*y'' - 2*x*y' + 2*y = 0","dk":["y(1)=1","y'(1)=3"],"y":"y","x":"x","s":"y = 2*x^2 - x"},
  {"pt":"(2*x*y+1) + (x^2+2*y)*y' = 0","dk":["y(0)=1"],"y":"y","x":"x","s":"x^2*y + y^2 + x = 1"},
  {"pt":"y' = x/y","dk":["y(0)=-2"],"y":"y","x":"x","s":"y^2 = x^2 + 4"},
  {"pt":"y'' + y' + y = 0","dk":["y(0)=1","y'(0)=0"],"y":"y","x":"x","s":"y = (3*cos(sqrt(3)*x/2) + sqrt(3)*sin(sqrt(3)*x/2))*e^(-x/2)/3"},
  {"pt":"y' = y*(1-y)","dk":["y(0)=1/2"],"y":"y","x":"x","s":"y = 1/(e^(-x) + 1)"},
  {"pt":"y'' + y = 0","dk":["y(pi/2)=1","y'(pi/2)=2"],"y":"y","x":"x","s":"y = sin(x) - 2*cos(x)"},
  {"pt":"y' + 2*y = e^x","dk":["y(0)=1"],"y":"y","x":"x","s":"y = 2*e^(-2*x)/3 + e^x/3"},
  {"pt":"y' = e^(x-y)","dk":["y(0)=0"],"y":"y","x":"x","s":"y = x"},
  {"pt":"y' = (x+y)/x","dk":["y(1)=2"],"y":"y","x":"x","s":"y = 2*x + x*ln(x)"},
  {"pt":"y' = (x^2 + 1)/(y^2 + 1)","dk":[],"y":"y","x":"x","s":"y^3 - x^3 + 3*y - 3*x = C1"},
  {"pt":"y' = y - y^3","dk":[],"y":"y","x":"x","s":"ln(abs(y + 1)) - 2*ln(abs(y)) + ln(abs(y - 1)) + 2*x = C1"},
  {"pt":"y' = (x + 2*y)/(2*x - y)","dk":[],"y":"y","x":"x","s":"4*atan(y/x) - ln(y^2/x^2 + 1) - 2*ln(x) = C1"},
  {"pt":"y' = (y/x)^2 + 1","dk":[],"y":"y","x":"x","s":"y = x*(sqrt(3)*tan(C1 + sqrt(3)*ln(x)/2) + 1)/2"},
  {"pt":"y'' + 2*y' + 2*y = e^(-x)/cos(x)","dk":[],"y":"y","x":"x","s":"y = e^(-x)*(C1*cos(x) + C2*sin(x)) + e^(-x)*cos(x)*ln(abs(cos(x))) + x*e^(-x)*sin(x)"},
  {"pt":"y' = 3*x^2*e^(-y)","dk":["y(0)=0"],"y":"y","x":"x","s":"y = ln(x^3 + 1)"},
  {"pt":"y' = y^3","dk":[],"y":"y","x":"x","s":"y^2 = 1/(C1 - 2*x)"},
  {"pt":"y' = (x^2 + 1)/(y^2 + 1)","dk":["y(0)=1"],"y":"y","x":"x","s":"y^3 - x^3 + 3*y - 3*x = 4"},
  {"pt":"y'' + y = x","dk":["y(0)=0","y(pi)=0"],"y":"y","x":"x","s":null},
  {"pt":"y' = (x + y)^2","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y' + y = e^(-x)/x","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x) + e^(-x)*ln(x)"},
  {"pt":"y' + y = x*sqrt(y)","dk":["y(0)=4"],"y":"y","x":"x","s":"sqrt(y) = 4*e^(-x/2) + x - 2"},
  {"pt":"x*y' = y","dk":["y(1)=-2"],"y":"y","x":"x","s":"y = -2*x"},
  {"pt":"y' = y/x + (y/x)^2","dk":["y(1)=1"],"y":"y","x":"x","s":"y = x/(1 - ln(x))"},
  {"pt":"y' = x^2 + y^2","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y'' + x*y = 0","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y' = sin(x*y)","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y'' + y = e^(x^2)","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y''' + y' + y = 0","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y'' + sin(y) = 0","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y' + y = 1/x","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y'*y'' = 1","dk":[],"y":"y","x":"x","s":null},
  {"pt":"x*y'' + y' + x*y = 0","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y' = ","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y = x","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y'' + y = 0","dk":["y(0)=1"],"y":"y","x":"x","s":null},
  {"pt":"y' = e^(-x^2)","dk":[],"y":"y","x":"x","s":null},
  {"pt":"y'' + pi*y = 0","dk":[],"y":"y","x":"x","s":null},
  {"pt":"x'' + 4*x = cos(t)","dk":[],"y":"x","x":"t","s":"x = C1*cos(2*t) + C2*sin(2*t) + cos(t)/3"},
  {"pt":"diff(y,x,2) + diff(y,x) = 0","dk":[],"y":"y","x":"x","s":"y = C1*e^(-x) + C2"},
  {"pt":"dy/dx = 2*y","dk":[],"y":"y","x":"x","s":"y = C1*e^(2*x)"},
  {"pt":"u' = -3*u + 6","dk":["u(0)=0"],"y":"u","x":"t","s":"u = 2 - 2*e^(-3*t)"},
  {"pt":"y''(x) + y(x) = 0","dk":[],"y":"y","x":"x","s":"y = C1*cos(x) + C2*sin(x)"}
 ],
 lap:[
  {"f":"1","s":"1/s","gt":[0.43478260869565216,0.2702702702702703,0.16393442622950818]},
  {"f":"t","s":"1/s^2","gt":[0.1890359168241966,0.07304601899196493,0.026874496103198066]},
  {"f":"t^3","s":"6/s^4","gt":[0.21440746709738745,0.03201432534344702,0.004333431244804848]},
  {"f":"e^(2*t)","s":"1/(s - 2)","gt":[3.3333333333333335,0.5882352941176471,0.24390243902439024]},
  {"f":"e^(-3*t)","s":"1/(s + 3)","gt":[0.18867924528301888,0.14925373134328357,0.10989010989010989]},
  {"f":"sin(3*t)","s":"3/(s^2 + 9)","gt":[0.2099370188943317,0.13221683561040107,0.06492101276779917]},
  {"f":"cos(3*t)","s":"s/(s^2 + 9)","gt":[0.1609517144856543,0.1630674305861613,0.132006059294525]},
  {"f":"sinh(2*t)","s":"2/((s - 2)*(s + 2))","gt":[1.550387596899225,0.20639834881320948,0.06022282445046673]},
  {"f":"cosh(t)","s":"s/((s - 1)*(s + 1))","gt":[0.5361305361305362,0.2915681639085894,0.16846175089754212]},
  {"f":"t^2*e^(3*t)","s":"2/(s - 3)^3","gt":[-5.830903790087463,5.830903790087463,0.06713436944043503]},
  {"f":"t*sin(2*t)","s":"4*s/(s^2 + 4)^2","gt":[0.10659980232688829,0.04729400027673381,0.014367612198832914]},
  {"f":"t*cos(t)","s":"(s^2 - 1)/(s^2 + 1)^2","gt":[0.10843163372855695,0.05880551131368917,0.024801300215526793]},
  {"f":"e^(-t)*cos(2*t)","s":"(s + 1)/(s^2 + 2*s + 5)","gt":[0.2216252518468771,0.18014564967420468,0.13049071861790112]},
  {"f":"e^(2*t)*sin(3*t)","s":"3/(s^2 - 4*s + 13)","gt":[0.33003300330033003,0.2523128679562658,0.1162340178225494]},
  {"f":"t^2*sin(t)","s":"2*(3*s^2 - 1)/(s^2 + 1)^3","gt":[0.11950581220375271,0.025280400548445388,0.0039661742901551545]},
  {"f":"1+t","s":"(s + 1)/s^2","gt":[0.6238185255198487,0.34331628926223523,0.19080892233270627]},
  {"f":"3*t-5*e^(-t)+2*cos(4*t)","s":"-(3*s^4 - 5*s^3 + 77*s^2 - 48*s - 48)/(s^2*(s + 1)*(s^2 + 16))","gt":[-0.7319798849231715,-0.5954495611776492,-0.39432165331633123]},
  {"f":"sin(t)^2","s":"2/(s*(s^2 + 4))","gt":[0.09360228389572706,0.03055627702320749,0.00795605077551605]},
  {"f":"cos(t)^2","s":"(s^2 + 2)/(s*(s^2 + 4))","gt":[0.3411803247999251,0.23971399324706277,0.15597837545399215]},
  {"f":"sin(t)*cos(t)","s":"1/(s^2 + 4)","gt":[0.10764262648008611,0.05652911249293386,0.02426595486532395]},
  {"f":"t*e^(-t)*sin(t)","s":"2*(s + 1)/(s^2 + 2*s + 2)^2","gt":[0.046685307779965074,0.017631123509583922,0.00537270674809319]},
  {"f":"heaviside(t-2)","s":"e^(-2*s)/s","gt":[0.004370363367231992,0.00016520344895393853,8.24664853624827e-7]},
  {"f":"(t-2)*heaviside(t-2)","s":"e^(-2*s)/s^2","gt":[0.00190015798575304,0.00004464958079836176,1.3519095961062737e-7]},
  {"f":"sin(t)*heaviside(t-pi)","s":"-e^(-pi*s)/(s^2 + 1)","gt":[-0.00011568678200646416,-6.092361920980676e-7,-1.2448791806884632e-10]},
  {"f":"dirac(t-3)","s":"e^(-3*s)","gt":[0.0010077854290485107,0.000015112323819855028,1.1282646495496613e-8]},
  {"f":"dirac(t)","s":"1"},
  {"f":"e^(-2*(t-1))*heaviside(t-1)","s":"e^(-s)/(s + 2)","gt":[0.02331601016809389,0.004337460784270069,0.00027689724931923487]},
  {"f":"t^2*heaviside(t-1)","s":"e^(-s)*(s^2 + 2*s + 2)/s^3","gt":[0.09797630080250977,0.011270136540780143,0.0005079977154861645]},
  {"f":"(heaviside(t-1)-heaviside(t-2))*t","s":"e^(-s)*(s + 1)/s^2 - e^(-2*s)*(2*s + 1)/s^2","gt":[0.05190243934126735,0.008112932886567328,0.00042617465182304023]},
  {"f":"cos(2*t)*heaviside(t-pi)","s":"e^(-pi*s)*s/(s^2 + 4)","gt":[0.00018015507807185328,0.0000018718945590224007,7.040953271391596e-10]},
  {"f":"t*dirac(t-2)","s":"2*e^(-2*s)","gt":[0.020103671489267165,0.001222505522259145,0.000010060911214222888]},
  {"f":"e^t*dirac(t-1)","s":null},
  {"f":"0.5*t^2","s":"1/s^3","gt":[0.08218952905399853,0.019742167295125658,0.0044056550988849285]},
  {"f":"(t-1)^2","s":"(s^2 - 2*s + 2)/s^3","gt":[0.22108983315525602,0.16366256687659173,0.11899674422088193]},
  {"f":"sin(t+pi/2)","s":"s/(s^2 + 1)","gt":[0.3656597774244833,0.2518720217835262,0.1596440722323999]},
  {"f":"t^3*e^(-t)*cos(2*t)","s":"6*(s^4 + 4*s^3 - 18*s^2 - 44*s - 7)/(s^2 + 2*s + 5)^4","gt":[-0.015473257585800714,-0.0003391735194664423,0.000922379653296432]},
  {"f":"2*heaviside(t-1)*heaviside(t-3)","s":"2*e^(-3*s)/s","gt":[0.0008763351556943572,0.000008168823686408123,3.699228359179217e-9]},
  {"f":"sinh(t)*cos(t)","s":"(s^2 - 2)/((s^2 - 2*s + 2)*(s^2 + 2*s + 2))","gt":[0.10286361035639584,0.06107114291849014,0.025356764491254076]},
  {"f":"ln(t)","s":null},
  {"f":"sqrt(t)","s":null},
  {"f":"e^(t^2)","s":null},
  {"f":"1/t","s":null},
  {"f":"sin(t)/t","s":null},
  {"f":"tan(t)","s":null},
  {"f":"abs(t-1)","s":null}
 ],
 ilap:[
  {"f":"1/s","s":"1","gt":[1,1,1,1]},
  {"f":"1/s^4","s":"t^3/6","gt":[0.010666666666666666,0.36616666666666664,3.2805,9.8865]},
  {"f":"1/(s-2)","s":"e^(2*t)","gt":[2.2255409284924674,13.46373803500169,221.40641620418708,2440.601977624499]},
  {"f":"1/(s^2+1)","s":"sin(t)","gt":[0.38941834230865047,0.963558185417193,0.42737988023382995,-0.6877661591839738]},
  {"f":"s/(s^2+4)","s":"cos(2*t)","gt":[0.6967067093471654,-0.8568887533689472,0.6346928759426343,0.05395542056264957]},
  {"f":"1/(s-2)^3","s":"t^2*e^(2*t)/2","gt":[0.1780432742793974,11.376858639576428,807.0263870642619,18560.778039834317]},
  {"f":"(s+1)/(s^2+2*s+5)","s":"e^(-t)*cos(2*t)","gt":[0.4670164734829307,-0.233529428386319,0.042654860159991134,0.0010921608450502858]},
  {"f":"1/(s*(s+1))","s":"1 - e^(-t)","gt":[0.3296799539643607,0.7274682069659874,0.9327944872602503,0.9797580885541957]},
  {"f":"1/(s^2*(s^2+1))","s":"t - sin(t)","gt":[0.010581657691349508,0.33644181458280703,2.27262011976617,4.587766159183974]},
  {"f":"e^(-2*s)/s^2","s":"(t - 2)*heaviside(t - 2)","gt":[0,0,0.7,1.9]},
  {"f":"1/(s^2+1)^2","s":"sin(t)/2 - t*cos(t)/2","gt":[0.010496972353748229,0.30790485410261464,1.4341873318399476,1.0716849135982864]},
  {"f":"s/(s^2+1)^2","s":"t*sin(t)/2","gt":[0.0778836684617301,0.6263128205211754,0.5769628383156704,-1.3411440104087489]},
  {"f":"1/(s^2+s+1)","s":"2*sqrt(3)*e^(-t/2)*sin(sqrt(3)*t/2)/3","gt":[0.3209816421865764,0.5441091338760349,0.21542892905164499,-0.03839716651663894]},
  {"f":"1/(s^2-2)","s":"sqrt(2)*e^(sqrt(2)*t)/4 - sqrt(2)*e^(-sqrt(2)*t)/4","gt":[0.4216772788936582,2.16654000277787,16.08960383769192,87.85572041482445]},
  {"f":"(3*s+7)/(s^2-2*s-3)","s":"4*e^(3*t) - e^(-t)","gt":[12.610147644910551,197.3372646290867,13177.805095622625,482286.83970389096]},
  {"f":"e^(-pi*s)/(s^2+1)","s":"sin(t - pi)*heaviside(t - pi)","gt":[0,0,0,0.6877661591839738]},
  {"f":"1","s":"dirac(t)"},
  {"f":"s/(s+1)","s":"dirac(t) - e^(-t)"},
  {"f":"(s^2+1)/(s^3-s)","s":"e^(-t) - 1 + e^t","gt":[1.1621447436769097,2.941828460653257,13.946937237612584,48.422691016975975]},
  {"f":"1/(s^4+4)","s":"e^(-t)*(cos(t)/8 + sin(t)/8) + e^t*(sin(t)/8 - cos(t)/8)","gt":[0.010665366366018482,0.36119380671352574,2.4724515684700576,0.23211063470106866]},
  {"f":"(1-e^(-s))/s","s":"1 - heaviside(t - 1)","gt":[1,0,0,0]},
  {"f":"2/(s^2+2*s+3)","s":"sqrt(2)*e^(-t)*sin(sqrt(2)*t)","gt":[0.50810984895095,0.3716921739507069,-0.05952435975973651,-0.019881594978228244]},
  {"f":"1/((s+1)*(s^2+1)^2)","s":"e^(-t)/4 - (t/4 + 1/4)*cos(t) - (t/4 - 1/2)*sin(t)","gt":[0.0009760005313602429,0.08294380424737416,0.7782766305097988,1.2210164761190103]},
  {"f":"(2*s+3)/(s^2+4*s+13)","s":"e^(-2*t)*(2*cos(3*t) - sin(3*t)/3)","gt":[0.18603828324622054,-0.09080756167620048,-0.0036601690455946518,0.0006347561869914683]},
  {"f":"s^2/(s^2+1)^2","s":"t*cos(t)/2 + sin(t)/2","gt":[0.3789213699549023,0.6556533313145783,-1.0068074516061176,-1.75945107278226]},
  {"f":"1/(s^3*(s-1))","s":"e^t - t^2/2 - t - 1","gt":[0.011824697641270318,0.5242966676192442,7.5347317248728345,36.89744910553017]},
  {"f":"e^(-s)*s/(s^2+9)","s":"cos(3*(t - 1))*heaviside(t - 1)","gt":[0,0.6216099682706645,0.37797774271298057,-0.7486466455973991]},
  {"f":"(s+2)/(s^2-4*s+4)","s":"(4*t + 1)*e^(2*t)","gt":[5.786406414080416,83.47517581701048,2612.5957112094075,40513.99282856668]},
  {"f":"6/(s^4-1)","s":"3*e^t/2 - 3*e^(-t)/2 - 3*sin(t)","gt":[0.06400195048249505,2.2044727556262687,20.936649677498135,76.13660926867847]},
  {"f":"1/(s*(s^2+4))","s":"1/4 - cos(2*t)/4","gt":[0.07582332266320864,0.46422218834223683,0.09132678101434141,0.2365111448593376]},
  {"f":"e^(-3*s)/(s+2)","s":"e^(-2*(t - 3))*heaviside(t - 3)","gt":[0,0,0,0.16529888822158653]},
  {"f":"(s-1)/((s+1)*(s+2)*(s+3))","s":"3*e^(-2*t) - 2*e^(-3*t) - e^(-t)","gt":[0.07527842249162128,-0.09019488128261974,-0.05426284818806949,-0.019029294147186543]},
  {"f":"1/(s^2+0.25)","s":"2*sin(t/2)","gt":[0.39733866159012243,1.210372811472079,1.9514467156533182,1.8579194300077386]},
  {"f":"s/(s^2-9)","s":"e^(-3*t)/2 + e^(3*t)/2","gt":[1.8106555673243747,24.711345508487987,1647.2341894114898,60285.85749737221]},
  {"f":"(e^(-s)+e^(-2*s))/s","s":"heaviside(t - 1) + heaviside(t - 2)","gt":[0,1,2,2]},
  {"f":"1/(2*s+1)","s":"e^(-t/2)/2","gt":[0.4093653765389909,0.261022888380508,0.12962013032294575,0.07113703579325678]},
  {"f":"s^3/(s^4+5*s^2+4)","s":"4*cos(2*t)/3 - cos(t)/3","gt":[0.6219219477952589,-1.2316846140334587,1.1476145485958662,0.31391799548357946]},
  {"f":"1/(s^2+1)^3","s":"-(t^2/8 - 3/8)*sin(t) - 3*t*cos(t)/8","gt":[0.00008436241913816213,0.027376973907578987,0.6861905830168831,2.111379095347245]},
  {"f":"1/(s^3+s+1)","s":null},
  {"f":"s^2","s":null},
  {"f":"1/sqrt(s)","s":null},
  {"f":"e^(s)/s","s":null},
  {"f":"ln(s)","s":null},
  {"f":"atan(1/s)","s":null},
  {"f":"1/(s^5+s+1)","s":null}
 ],
 he:[
  {"pt":["x' = 3*x + 4*y","y' = 4*x - 3*y"],"ham":["x","y"],"dk":[],"s":["x = C1*e^(-5*t) + 2*C2*e^(5*t)","y = C2*e^(5*t) - 2*C1*e^(-5*t)"]},
  {"pt":["x' = y","y' = -x"],"ham":["x","y"],"dk":[],"s":["x = C1*cos(t) + C2*sin(t)","y = C2*cos(t) - C1*sin(t)"]},
  {"pt":["x' = x - y","y' = x + 3*y"],"ham":["x","y"],"dk":[],"s":["x = C1*e^(2*t) + C2*t*e^(2*t)","y = -C1*e^(2*t) - C2*(t + 1)*e^(2*t)"]},
  {"pt":["x' = 2*x","y' = 2*y"],"ham":["x","y"],"dk":[],"s":["x = C1*e^(2*t)","y = C2*e^(2*t)"]},
  {"pt":["x' = x + 2*y + e^t","y' = 2*x + y"],"ham":["x","y"],"dk":[],"s":["x = C1*e^(-t) + C2*e^(3*t)","y = C2*e^(3*t) - C1*e^(-t) - e^t/2"]},
  {"pt":["x' = y + 1","y' = -x + t"],"ham":["x","y"],"dk":["x(0)=1","y(0)=0"],"s":["x = cos(t) + t","y = -sin(t)"]},
  {"pt":["x' = -x + y","y' = -x - y"],"ham":["x","y"],"dk":["x(0)=1","y(0)=2"],"s":["x = e^(-t)*cos(t) + 2*e^(-t)*sin(t)","y = 2*e^(-t)*cos(t) - e^(-t)*sin(t)"]},
  {"pt":["x' = y","y' = z","z' = x"],"ham":["x","y","z"],"dk":[],"s":["x = C1*e^t + 2*C2*e^(-t/2)*cos(sqrt(3)*t/2) + 2*C3*e^(-t/2)*sin(sqrt(3)*t/2)","y = C1*e^t - C2*(cos(sqrt(3)*t/2) + sqrt(3)*sin(sqrt(3)*t/2))*e^(-t/2) + C3*(sqrt(3)*cos(sqrt(3)*t/2) - sin(sqrt(3)*t/2))*e^(-t/2)","z = C1*e^t + C2*(sqrt(3)*sin(sqrt(3)*t/2) - cos(sqrt(3)*t/2))*e^(-t/2) - C3*(sqrt(3)*cos(sqrt(3)*t/2) + sin(sqrt(3)*t/2))*e^(-t/2)"]},
  {"pt":["x' = x + y","y' = y + z","z' = z"],"ham":["x","y","z"],"dk":[],"s":["x = C1*e^t + C2*t*e^t + C3*t^2*e^t","y = C2*e^t + 2*C3*t*e^t","z = 2*C3*e^t"]},
  {"pt":["x' = 4*x + y","y' = 3*x + 2*y"],"ham":["x","y"],"dk":["x(0)=1","y(0)=1"],"s":["x = e^(5*t)","y = e^(5*t)"]},
  {"pt":["x' = x + y","y' = x - y"],"ham":["x","y"],"dk":[],"s":["x = C1*e^(sqrt(2)*t) + C2*e^(-sqrt(2)*t)","y = C1*(sqrt(2) - 1)*e^(sqrt(2)*t) - C2*(sqrt(2) + 1)*e^(-sqrt(2)*t)"]},
  {"pt":["x' = 2*x + y + e^(2*t)","y' = 2*y"],"ham":["x","y"],"dk":[],"s":["x = C1*e^(2*t) + C2*t*e^(2*t)","y = C2*e^(2*t) - e^(2*t)"]},
  {"pt":["x' = -y + sin(t)","y' = x"],"ham":["x","y"],"dk":[],"s":["x = C1*cos(t) + C2*sin(t) - cos(t)/2 + t*sin(t)/2","y = C1*sin(t) - C2*cos(t) - t*cos(t)/2"]},
  {"pt":["x' = x + 2*y","y' = 3*x + 2*y"],"ham":["x","y"],"dk":[],"s":["x = C1*e^(-t) + 2*C2*e^(4*t)","y = 3*C2*e^(4*t) - C1*e^(-t)"]},
  {"pt":["x' = 2*x - 5*y","y' = x - 2*y"],"ham":["x","y"],"dk":[],"s":["x = 5*C1*cos(t) + 5*C2*sin(t)","y = C1*(2*cos(t) + sin(t)) + C2*(2*sin(t) - cos(t))"]},
  {"pt":["x' = x + y + 1","y' = x + y - 1"],"ham":["x","y"],"dk":[],"s":["x = C1 + C2*e^(2*t) + t","y = C2*e^(2*t) - C1 - t"]},
  {"pt":["x' = 2*x + y","y' = x + 2*y","z' = 3*z"],"ham":["x","y","z"],"dk":[],"s":["x = C1*e^t + C2*e^(3*t)","y = C2*e^(3*t) - C1*e^t","z = C3*e^(3*t)"]},
  {"pt":["x' = y + z","y' = x + z","z' = x + y"],"ham":["x","y","z"],"dk":["x(0)=1","y(0)=0","z(0)=0"],"s":["x = 2*e^(-t)/3 + e^(2*t)/3","y = e^(2*t)/3 - e^(-t)/3","z = e^(2*t)/3 - e^(-t)/3"]},
  {"pt":["u' = -2*u + v","v' = u - 2*v"],"ham":["u","v"],"dk":["u(0)=2","v(0)=0"],"s":["u = e^(-3*t) + e^(-t)","v = e^(-t) - e^(-3*t)"]},
  {"pt":["x' + y' = x","x' - y' = y"],"ham":["x","y"],"dk":[],"s":["x = C1*e^(sqrt(2)*t/2) + C2*e^(-sqrt(2)*t/2)","y = C1*(sqrt(2) - 1)*e^(sqrt(2)*t/2) - C2*(sqrt(2) + 1)*e^(-sqrt(2)*t/2)"]},
  {"pt":["x' = 3*x - 2*y","y' = 2*x - y"],"ham":["x","y"],"dk":["x(0)=1","y(0)=0"],"s":["x = e^t + 2*t*e^t","y = e^t + (2*t - 1)*e^t"]},
  {"pt":["x' = x - 2*y + 2*e^(-t)","y' = 3*x - 4*y + e^(-t)"],"ham":["x","y"],"dk":[],"s":["x = 2*C1*e^(-2*t) + C2*e^(-t) + (4*t + 1)*e^(-t)","y = 3*C1*e^(-2*t) + C2*e^(-t) + 4*t*e^(-t)"]},
  {"pt":["x' = x*y","y' = x"],"ham":["x","y"],"dk":[],"s":null},
  {"pt":["x' = t*x","y' = y"],"ham":["x","y"],"dk":[],"s":null},
  {"pt":["x'' = y","y' = x"],"ham":["x","y"],"dk":[],"s":null},
  {"pt":["x' = y","y' = z","z' = -x - y"],"ham":["x","y","z"],"dk":[],"s":null}
 ]
};

let dat=0, tong=0, cham=0; const truot=[];
function ca(ten,ok,ghiChu){ tong++; if(ok) dat++; else truot.push(ten+(ghiChu?'  ['+ghiChu+']':'')); }
function doGio(f){ const t0=Date.now(), r=f(), dt=Date.now()-t0; if(dt>cham) cham=dt; return [r,dt]; }

// ---- công cụ kiểm độc lập bằng math.js ----
// đổi cú pháp máy tính (ln tự nhiên, log cơ số 10) sang math.js (log tự nhiên, log(x,10))
function doiNut(nut){
  return nut.transform(n=>{
    if(n.type==='FunctionNode'&&n.fn.name==='ln') return new math.FunctionNode(new math.SymbolNode('log'),n.args.map(doiNut));
    if(n.type==='FunctionNode'&&n.fn.name==='log'&&n.args.length===1) return new math.FunctionNode(new math.SymbolNode('log'),[doiNut(n.args[0]),new math.ConstantNode(10)]);
    return n;
  });
}
function sangMathjs(chuoi){ return doiNut(math.parse(chuoi)); }
const PHAM_VI={heaviside:x=>x>=0?1:0,dirac:x=>0};
function giaTri(nut,env){ try{ const v=nut.evaluate(Object.assign({},PHAM_VI,env)); return typeof v==='number'?v:NaN; }catch(e){ return NaN; } }
function chuanDH(s,y,x){
  s=s.replace(new RegExp('\\bdiff\\(\\s*'+y+'\\s*,\\s*'+x+'\\s*(?:,\\s*(\\d+)\\s*)?\\)','g'),(m,k)=>y+'_d'+(k||1));
  s=s.replace(new RegExp('\\bd'+y+'\\s*/\\s*d'+x+'\\b','g'),y+'_d1');
  s=s.replace(new RegExp('\\b'+y+"('*)\\s*\\(\\s*"+x+'\\s*\\)','g'),(m,q)=>y+q);
  return s.replace(new RegExp('\\b'+y+"('+)",'g'),(m,q)=>y+'_d'+q.length);
}
// vế trái - vế phải của phương trình (hàm ys, biến x) dưới dạng hàm số của môi trường
function soDu(pt,ys,x){
  let s=pt; for(const y of ys) s=chuanDH(s,y,x);
  const ve=s.split('='), a=sangMathjs(ve[0]), b=sangMathjs(ve[1]);
  return env=>{ const e=Object.assign({},env); if(('d'+x) in e===false){ e['d'+x]=1; for(const y of ys) e['d'+y]=e[y+'_d1']; } return [giaTri(a,e),giaTri(b,e)]; };
}
const DIEM=[0.37,0.83,1.21,1.63,2.3,3.1,0.11,4.7,-0.7,-1.4];
let hat=987654321; function rnd(){ hat=(hat*1103515245+12345)%2147483648; return hat/2147483648; }
function cacHang(s){ return [...new Set(s.match(/\bC\d+\b/g)||[])]; }
// kiểm nghiệm hiện y = Y(x, C...) : thế vào phương trình tại nhiều điểm, nhiều bộ hằng
function kiemHien(pt,y,x,veP,cap,duong){
  const D=[sangMathjs(veP)]; for(let k=1;k<=cap;k++) D.push(math.derivative(D[k-1],x));
  const f=soDu(pt,[y],x), Cs=cacHang(veP), dg=duong?sangMathjs(duong):null; let dem=0;
  for(let lan=0;lan<80&&dem<5;lan++){
    const env={}; env[x]=DIEM[lan%DIEM.length]*(0.85+0.3*rnd()); Cs.forEach(c=>{ env[c]=(lan%3===2?-1:1)*(0.3+2*rnd()); });
    if(dg&&!(giaTri(dg,env)>0)) continue;
    const v=D.map(d=>giaTri(d,env)); if(v.some(z=>!Number.isFinite(z))) continue;
    v.forEach((z,k)=>{ env[k?y+'_d'+k:y]=z; });
    const [a,b]=f(env); if(!Number.isFinite(a)||!Number.isFinite(b)) continue;
    if(Math.abs(a-b)>1e-7*(1+Math.abs(a)+Math.abs(b)+v.reduce((s,z)=>s+Math.abs(z),0))) return false;
    dem++;
  }
  return dem>=3;
}
// kiểm nghiệm ẩn F(x,y) = hằng của phương trình cấp 1 (tuyến tính theo y'): F_x + F_y*y' = 0
function kiemAn(pt,y,x,veT){
  const F=sangMathjs(veT), Fx=math.derivative(F,x), Fy=math.derivative(F,y), f=soDu(pt,[y],x); let dem=0, khac0=false;
  for(let lan=0;lan<120&&dem<5;lan++){
    const env={}; env[x]=DIEM[lan%6]*(0.85+0.3*rnd()); env[y]=DIEM[(lan*5+3)%6]*(0.85+0.3*rnd());
    env[y+'_d1']=0; const e0=f(env); env[y+'_d1']=1; const e1=f(env);
    const B=e0[0]-e0[1], A=(e1[0]-e1[1])-B, dy=-B/A, a=giaTri(Fx,env), b=giaTri(Fy,env);
    if(![dy,a,b].every(Number.isFinite)) continue;
    if(Math.abs(a+b*dy)>1e-7*(1+Math.abs(a)+Math.abs(b*dy))) return false;
    if(Math.abs(b)>1e-9) khac0=true; dem++;
  }
  return dem>=3&&khac0;
}

// ================= 1. Phương trình vi phân =================
for(const c of DU_LIEU.vp){
  const ten='giaiVP("'+c.pt+'"'+(c.dk.length?', '+JSON.stringify(c.dk):'')+')';
  const [r,dt]=doGio(()=>M.giaiVP(c.pt,c.y,c.x,c.dk));
  if(c.s===null){ ca(ten+' phải trả null',r===null,r&&r.s); continue; }
  if(!r){ ca(ten,false,'trả null, chờ '+c.s); continue; }
  ca(ten+' = '+c.s,r.s===c.s,'nhận '+r.s);
  ca(ten+' có loai/buoc, dưới 3 giây',typeof r.loai==='string'&&r.loai.length>0&&Array.isArray(r.buoc)&&r.buoc.length>0&&r.buoc.every(b=>typeof b==='string')&&dt<3000,dt+'ms');
  // kiểm độc lập trên chính chuỗi trả về
  const i=r.s.indexOf(' = '), veT=r.s.slice(0,i), veP=r.s.slice(i+3); let ok;
  const cap=Math.max(1,...[1,2,3,4,5,6].filter(k=>chuanDH(c.pt,c.y,c.x).indexOf(c.y+'_d'+k)>=0));
  const mm=new RegExp('^(?:sqrt\\('+c.y+'\\)|'+c.y+'\\^(\\d+))$').exec(veT);
  if(veT===c.y) ok=kiemHien(c.pt,c.y,c.x,veP,cap);
  else if(mm) ok=kiemHien(c.pt,c.y,c.x,'('+veP+')^(1/'+(mm[1]||'(1/2)')+')',cap,veP);
  else ok=kiemAn(c.pt,c.y,c.x,veT);
  ca(ten+' thoả phương trình (kiểm độc lập bằng math.js)',ok);
  if(!c.dk.length) ca(ten+' có đủ '+cap+' hằng số tuỳ ý',cacHang(r.s).length===cap,r.s);
  else {
    let okDK=cacHang(r.s).length===0;
    for(const d of c.dk){
      const m=new RegExp('^\\s*'+c.y+"('*)\\s*\\((.*)\\)\\s*=(.*)$").exec(d), x0=giaTri(sangMathjs(m[2]),{}), v=giaTri(sangMathjs(m[3]),{}), env={}; env[c.x]=x0;
      if(veT===c.y){ let D=sangMathjs(veP); for(let k=0;k<m[1].length;k++) D=math.derivative(D,c.x); if(!(Math.abs(giaTri(D,env)-v)<1e-9*(1+Math.abs(v)))) okDK=false; }
      else if(mm){ if(!(Math.abs(giaTri(sangMathjs(veP),env)-Math.pow(v,mm[1]?parseInt(mm[1],10):0.5))<1e-9*(1+Math.abs(v)))) okDK=false; }
      else { env[c.y]=v; if(!(Math.abs(giaTri(sangMathjs(veT),env)-giaTri(sangMathjs(veP),env))<1e-9)) okDK=false; }
    }
    ca(ten+' thoả điều kiện đầu',okDK,r.s);
  }
}

// ================= 2. Biến đổi Laplace =================
for(const c of DU_LIEU.lap){
  const ten='laplace("'+c.f+'")', [r]=doGio(()=>M.laplace(c.f));
  if(c.s===null){ ca(ten+' phải trả null',r===null,String(r)); continue; }
  ca(ten+' = '+c.s,r===c.s,'nhận '+r);
  if(r&&c.gt){ const F=sangMathjs(r); ca(ten+' khớp giá trị SymPy tại s = 2.3; 3.7; 6.1',[2.3,3.7,6.1].every((s,i)=>Math.abs(giaTri(F,{s:s})-c.gt[i])<=1e-10*(1+Math.abs(c.gt[i])))); }
}
for(const c of DU_LIEU.ilap){
  const ten='laplaceNguoc("'+c.f+'")', [r]=doGio(()=>M.laplaceNguoc(c.f));
  if(c.s===null){ ca(ten+' phải trả null',r===null,String(r)); continue; }
  ca(ten+' = '+c.s,r===c.s,'nhận '+r);
  if(r&&c.gt){ const f=sangMathjs(r); ca(ten+' khớp inverse_laplace_transform của SymPy tại t = 0.4; 1.3; 2.7; 3.9',[0.4,1.3,2.7,3.9].every((t,i)=>Math.abs(giaTri(f,{t:t})-c.gt[i])<=1e-10*(1+Math.abs(c.gt[i])))); }
  // vòng kín: laplace(laplaceNguoc(F)) = F (khi kết quả nằm trong lớp hàm của laplace)
  if(r&&!/sqrt/.test(r)){
    const F2=M.laplace(r), A=sangMathjs(c.f), B=F2&&sangMathjs(F2);
    ca(ten+' vòng kín laplace(laplaceNguoc(F)) = F',!!B&&[4.3,5.7,9.1].every(s=>Math.abs(giaTri(A,{s:s})-giaTri(B,{s:s}))<=1e-10*(1+Math.abs(giaTri(A,{s:s})))),String(F2));
  }
}

// ================= 3. Hệ phương trình vi phân =================
for(const c of DU_LIEU.he){
  const ten='heVP('+JSON.stringify(c.pt)+(c.dk.length?', '+JSON.stringify(c.dk):'')+')', [r,dt]=doGio(()=>M.heVP(c.pt,c.ham,'t',c.dk));
  if(c.s===null){ ca(ten+' phải trả null',r===null,r&&r.s.join('; ')); continue; }
  if(!r){ ca(ten,false,'trả null'); continue; }
  ca(ten+' = '+c.s.join('; '),JSON.stringify(r.s)===JSON.stringify(c.s)&&dt<3000,'nhận '+r.s.join('; '));
  // kiểm độc lập: thế vào hệ
  const X={}, dX={}; let Cs=[];
  for(const z of r.s){ const i=z.indexOf(' = '), h=z.slice(0,i); X[h]=sangMathjs(z.slice(i+3)); dX[h]=math.derivative(X[h],'t'); Cs=Cs.concat(cacHang(z)); }
  Cs=[...new Set(Cs)];
  const fs=c.pt.map(p=>soDu(p,c.ham,'t')); let dem=0, ok=true;
  for(let lan=0;lan<40&&dem<5&&ok;lan++){
    const env={t:DIEM[lan%DIEM.length]*(0.85+0.3*rnd())}; Cs.forEach(k=>{ env[k]=(lan%3===2?-1:1)*(0.3+2*rnd()); });
    const e2=Object.assign({},env); let thang=0;
    for(const h of c.ham){ e2[h]=giaTri(X[h],env); e2[h+'_d1']=giaTri(dX[h],env); thang+=Math.abs(e2[h])+Math.abs(e2[h+'_d1']); }
    if(!Number.isFinite(thang)) continue;
    e2.dt=0; // tránh nhầm dạng vi phân
    for(const f of fs){ const [a,b]=f(e2); if(!(Math.abs(a-b)<=1e-7*(1+thang))) ok=false; }
    dem++;
  }
  ca(ten+' thoả hệ (kiểm độc lập bằng math.js)',ok&&dem>=3);
  if(c.dk.length){
    let okDK=Cs.length===0;
    for(const d of c.dk){ const m=/^\s*(\w+)\s*\((.*)\)\s*=(.*)$/.exec(d); if(!(Math.abs(giaTri(X[m[1]],{t:giaTri(sangMathjs(m[2]),{})})-giaTri(sangMathjs(m[3]),{}))<1e-9)) okDK=false; }
    ca(ten+' thoả điều kiện đầu',okDK);
  } else ca(ten+' có đủ '+c.ham.length+' hằng số',Cs.length===c.ham.length);
}

// ================= 4. Hành vi API =================
{
  const M0=loiViPhan(math,null);   // không có nerdamer: các lớp chính vẫn phải chạy
  const r=M0.giaiVP("y'' - 3*y' + 2*y = x*e^x");
  ca('không có nerdamer vẫn giải hệ số bất định',!!r&&r.s==='y = C1*e^x + C2*e^(2*x) - (x^2/2 + x)*e^x',r&&r.s);
  ca('không có nerdamer: laplace',M0.laplace('t*sin(2*t)')==='4*s/(s^2 + 4)^2');
  ca('mặc định tên hàm y, biến x',(M.giaiVP("y' = 3*y")||{}).s==='y = C1*e^(3*x)');
  ca('đầu vào rỗng trả null',M.giaiVP('')===null&&M.laplace('')===null&&M.laplaceNguoc('')===null&&M.heVP([],[])===null);
  ca('cú pháp sai trả null',M.giaiVP("y' = = 2")===null&&M.giaiVP("y' = foo(x)*y")===null&&M.laplace('t +* 2')===null);
  ca('điều kiện sai cú pháp trả null',M.giaiVP("y' = y",'y','x',['z(0)=1'])===null);
  ca('số thập phân hiểu là phân số đúng',(M.giaiVP("y' + 0.05*y = 0")||{}).s==='y = C1*e^(-x/20)');
  ca('laplace với tên biến khác',M.laplace('e^(-2*x)','x','p')==='1/(p + 2)');
  ca('laplaceNguoc với tên biến khác',M.laplaceNguoc('1/(p^2 + 4)','p','x')==='sin(2*x)/2');
  ca('hanMs được chấp nhận',(M.giaiVP("y' = x*y",'y','x',[],500)||{}).s==='y = C1*e^(x^2/2)');
  const b=M.giaiVP("y'' + y = sin(x)");
  ca('bước giải có nêu cộng hưởng',!!b&&b.buoc.some(z=>/cộng hưởng/.test(z)),b&&b.buoc.join(' | '));
  ca('loai tiếng Việt',!!b&&/Tuyến tính cấp 2 hệ số hằng/.test(b.loai));
}

console.log('vi-phan.test.js: đạt '+dat+'/'+tong+' ca; lời gọi chậm nhất '+cham+' ms');
if(truot.length){ console.log('CÁC CA TRƯỢT:'); truot.forEach(t=>console.log('  - '+t)); process.exit(1); }
