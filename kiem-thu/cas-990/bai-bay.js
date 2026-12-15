/* Bộ bài "bẫy" từ báo cáo kiểm thử thầy chuyển (15/12/2026): mỗi bài chạy trong tiến trình riêng, quá 30 giây là trượt.
   Đáp án đúng ghi theo toán học (đã đối chiếu mpmath), không theo kết quả máy.
   Chạy: node kiem-thu/cas-990/bai-bay.js   (từ thư mục ứng dụng) */
const {execFileSync}=require('child_process');const fs=require('fs');const os=require('os');const path=require('path');
const B=[
 ['limit((1+1/x)^(x^2)/e^x, x, oo)',/^e\^\(-1\/2\)$/],['limit((1+2^x)^(1/x), x, oo)',/^2$/],['limit(ln(x)/x^0.001, x, oo)',/^0$/],
 ['limit((1+1/x)^x,x,oo)',/^e$/],['limit(sin(x)/x,x,oo)',/^0$/],['limit(x^2,x,oo)',/^∞$/],['limit((2x+1)/(x-3),x,-oo)',/^2$/],
 ['solve(abs(x-1)+abs(x-3)=2, x)',/^x ∈ \[1; 3\]$/],['solve(abs(x)=x, x)',/^x ∈ \[0; \+∞\)$/],['solve(sqrt(x^2)=-x, x)',/^x ∈ \(−∞; 0\]$/],
 ['solve(sqrt(x+3-4*sqrt(x-1))+sqrt(x+8-6*sqrt(x-1))=1, x)',/^x ∈ \[5; 10\]$/],['solve(cos(x)=1-x^2/2, x)',/^x ≈ 0$/],
 ['solve(sin(x)^2+cos(x)^2=1, x)',/^x ∈ ℝ$/],['solve(sqrt(x^2-2*x+1)=1-x, x)',/^x ∈ \(−∞; 1\]$/],['solve(floor(x)=1,x)',/^x ∈ \[1; 2\)$/],
 ['solve(abs(x-1)+abs(x-3)=4,x)',/^x ∈ \{0, 4\}$/],['solve(abs(x-1)+abs(x-3)=1,x)',/^x ∈ ∅$/],['x^2-5x+6=0',/^x ∈ \{2, 3\}$/],['solve(cos(x)=x,x)',/^x ≈ 0\.739085/],
 ['integrate(sin(1000*x)^2, x, 0, pi)',/^\(1\/2\)\*pi$/],['integrate(ln(x)/(1+x^2), x, 0, oo)',/^0$/],['integrate(sin(x^2), x, 0, oo)',/^\(1\/4\)\*2\^\(1\/2\)\*pi\^\(1\/2\)$/],
 ['integrate(cos(2*x^2), x, 0, oo)',/^\(1\/4\)\*pi\^\(1\/2\)$/],['integrate(sqrt(1+cos(2*x)), x, 0, pi)',/^2\*2\^\(1\/2\)$/],['integrate(1/x,x,-1,1)',/Phân kỳ/],
 ['integrate(1/(1+x^2),x,0,oo)',/^\(1\/2\)\*pi$/],['integrate(abs(sin(x)),x,0,10*pi)',/^20$/],
 ['simplify(sqrt(3+2*sqrt(2)))',/^2\^\(1\/2\)\+1$/],['simplify(sqrt(5-2*sqrt(6)))',/^-2\^\(1\/2\)\+3\^\(1\/2\)$/],['simplify(atan(1/2)+atan(1/3))',/^\(1\/4\)\*pi$/],
 ['simplify(4*atan(1/5)-atan(1/239))',/^\(1\/4\)\*pi$/],['simplify(atan(1/2)+atan(1/5))',/^atan\(7\/9\)$/],
 ['hept(x+y=1, 2*x+2*y=3)',/^Hệ vô nghiệm/],['hept(x+y=1, 2*x+2*y=2)',/^x = 1-y, y = y$/],['hept(x+y=3, x-y=1)',/^x = 2, y = 1$/],
 // gtnn, gtln đạt trên cả một đoạn: gom thành đoạn (15/12/2026)
 ['gtnn(abs(x-2)+abs(x-5),0,10)',/^GTNN = 3 tại mọi x ∈ \[2; 5\]$/],['gtln(-abs(x-2)-abs(x-5),0,10)',/^GTLN = -3 tại mọi x ∈ \[2; 5\]$/],['gtnn(abs(x-2)+abs(x-5))',/^GTNN = 3 tại mọi x ∈ \[2; 5\]$/],
 ['gtnn(abs(x-1/3)+abs(x-7/2),-5,5)',/^GTNN = 19\/6 tại mọi x ∈ \[1\/3; 7\/2\]$/],['gtnn((x-1)^10,0,3)',/^GTNN = 0 tại x = 1$/],['gtnn(abs(x),-1,1)',/^GTNN = 0 tại x = 0$/],['gtnn(abs(x-sqrt(2))+abs(x-3),0,5)',/^GTNN ≈ 1\.5857864376/],
 // lô vòng 5–8 (15/12/2026): miền asin, phương trình suy biến, mũ lớn, Stirling, King, tích phân suy rộng, bangnhau, nt/ptnt, ln|…|, truy hồi, tích phân lặp, Pell N = 0, simplify
 ['sin(asin(2))',/đối số ngoài \[−1; 1\]/],['sin(asin(1/2))',/^1\/2$/],['solve(0*x=0,x)',/^x ∈ ℝ$/],['solve(0*x=3,x)',/^x ∈ ∅$/],
 ['solve(sin(x)^2024+cos(x)^2024=1,x)',/^x = kπ\/2/],['limit(n!/(sqrt(2*pi*n)*(n/e)^n),n,oo)',/^1$/],['limit(n!/n^n,n,oo)',/^0$/],
 ['integrate(1/(1+e^x),x,-1,1)',/^1$/],['integrate(x^2/(1+e^x),x,-1,1)',/^1\/3$/],['integrate(1/(x*ln(x)),x,0,1/2)',/^-∞$/],
 ['integrate(1/sqrt(x),x,0,1)',/^2$/],['integrate(ln(x),x,0,1)',/^-1$/],['integrate(1/(x-1),x,0,2)',/Phân kỳ/],['integrate(cos(x^3),x,0,oo)',/^\(1\/2\)·3\^\(1\/2\)·Γ\(4\/3\)$/],
 ['bangnhau(sin(x)^2,1-cos(x)^2)',/^Bằng nhau \(đã chứng minh\)$/],['bangnhau(x^3,x^2)',/^Khác nhau \(phản ví dụ/],['bangnhau(cos(x)^4-sin(x)^4-cos(2*x),0)',/^Bằng nhau \(đã chứng minh\)$/],
 ['nt(1)',/^Không phải số nguyên tố, cũng không phải hợp số$/],['nt(0)',/^Không phải số nguyên tố/],['ptnt(-12)',/^-1·2\^2·3$/],
 ['integrate(1/(x+10),x)',/^ln\(abs\(10\+x\)\) \+ C$/],['truyhoi(1/(u-1),2,5)',/u₃ không tính được/],['truyhoi(1/(u-1),3,5)',/^-3\/4$/],
 ['integrate(integrate(x*y,y,0,1),x,0,1)',/^1\/4$/],['integrate(integrate(1,y,0,x),x,0,1)',/^1\/2$/],['diemnguyen(x^2-5*y^2=0)',/^\(x; y\) = \(0; 0\)$/],
 ['simplify(sqrt(5+2*sqrt(6))+sqrt(5-2*sqrt(6)))',/^2\*3\^\(1\/2\)$/],['simplify(sin(x)^6+cos(x)^6+3*sin(x)^2*cos(x)^2)',/^1$/],['simplify(cbrt(2+sqrt(5))+cbrt(2-sqrt(5)))',/^1$/],
 // vòng 9 (15/12/2026): nsolve vô nghiệm, miền xác định một điểm, N thích ứng, taylor hàm không khả vi, csolve đồng nhất thức và nghiệm bội, powmod, rút gọn phụ
 ['nsolve(1/x=0,x,1)',/Không tìm được nghiệm/],['nsolve(e^(-x)=0,x,1)',/Không tìm được nghiệm/],['nsolve(x^2=2,x,1)',/^x ≈ 1\.414213562373095048/],['nsolve((x-1)^3=0,x,3)',/^x = 1 \(nghiệm bội 3/],
 ['solve(sqrt(x-1)+sqrt(1-x)=0,x)',/^x = 1$/],['solve(x/x=1,x)',/^x ∈ ℝ \\ \{0\}$/],['N((1+10^(-80))^(10^80),20)',/^2\.7182818284590452354$/],['N(sin(10^100),20)',/^-0\.37237612366127668826$/],
 ['taylor(abs(x),x,4,0)',/Không có khai triển Taylor bậc 4/],['taylor(abs(x)^3,x,4,0)',/Chỉ khai triển được đến bậc 2/],['taylor(sin(x),x,7,0)',/^x-x\^3\/6\+x\^5\/120-x\^7\/5040$/],
 ['csolve(0*x=0,x)',/^x ∈ ℂ$/],['csolve((x^2+1)^3=0,x)',/^x ∈ \{-i, i\}$/],['csolve(x^2+2*i*x-1=0,x)',/^x ∈ \{-i\}$/],['csolve(x^4-4*x^3+6*x^2-4*x+1=0,x)',/^x ∈ \{1\}$/],
 ['powmod(2,10,1)',/^0$/],['powmod(-2,3,5)',/^2$/],['powmod(0,0,5)',/^1$/],['powmod(2,-1,7)',/^4$/],['powmod(7,10^18,13)',/^9$/],
 ['simplify(e^(ln(x)))',/^x$/],['simplify(sinh(x)^2-cosh(x)^2)',/^-1$/],
 // vòng 11 (15/12/2026): ∫ từ −∞ đến +∞ dạng (−∞) + (+∞), chuỗi số hạng dao động, phương trình có tham số
 ['integrate(x,x,-oo,oo)',/^Phân kỳ$/],['integrate(x^3,x,-oo,oo)',/^Phân kỳ$/],['integrate(1,x,-oo,oo)',/^∞$/],['integrate(x,x,0,oo)',/^∞$/],['integrate(1/(1+x^2),x,-oo,oo)',/^pi$/],
 ['sum(sin(n),n,1,oo)',/^Phân kỳ$/],['sum(cos(n),n,1,oo)',/^Phân kỳ$/],['sum((-1)^n,n,1,oo)',/^Phân kỳ$/],
 ['solve(a*x+b=0,x)',/^x ∈ \{-b\*a\^-1\}$/],
 // vòng 14 (15/12/2026): tiệm cận đứng trong đoạn khi tìm gtnn, gtln; cơ số logarit 0
 ['gtnn(1/x,-1,1)',/^Không có giá trị nhỏ nhất$/],['gtln(1/x^2,-1,1)',/^Không có giá trị lớn nhất$/],['gtnn(tan(x),0,3)',/^Không có giá trị nhỏ nhất$/],['gtnn(1/(x^2-2),0,3)',/^Không có giá trị nhỏ nhất$/],['gtln(1/x,0,1)',/^Không có giá trị lớn nhất$/],
 ['gtnn(1/x^2,-1,1)',/^GTNN = 1 tại x = -1 và x = 1$/],['gtnn(x+1/x,0.1,5)',/^GTNN = 2 tại x = 1$/],['gtnn(1/x,1,2)',/^GTNN = 1\/2 tại x = 2$/],
 ['log(0,5)',/^Không xác định: cơ số logarit phải dương và khác 1/],['log(1,5)',/^Không xác định: cơ số logarit phải dương và khác 1/],['log(2,8)',/^3$/],
 ['gtnn(ln(abs(x)),-1,2)',/^Không có giá trị nhỏ nhất$/],
 // vòng 15 (15/12/2026): biên miền xác định, đầu mút kỳ dị, dao động không bị chặn; nghiệm vi phạm ĐK; mẫu tự triệt tiêu; ∫ trên ℝ của hàm chẵn, lẻ
 ['gtnn(sqrt(x),-5,5)',/^GTNN = 0 tại x = 0$/],['gtnn(sqrt(1-x^2),-2,2)',/^GTNN = 0 tại x = -1 và x = 1$/],['gtnn(sqrt(3*x-1)+1,0,2)',/^GTNN = 1 tại x = 1\/3$/],
 ['gtnn(ln(x),0,1)',/^Không có giá trị nhỏ nhất$/],['gtln(1/(1-x),0,1)',/^Không có giá trị lớn nhất$/],['gtnn(x*sin(x))',/^Không có giá trị nhỏ nhất$/],['gtnn(x^4/100-cos(x))',/^GTNN = -1 tại x = 0$/],
 ['solve(log(x,5)=0,x)',/^x ∈ ∅$/],['solve(log(x,8)=3,x)',/^x ∈ \{2\}$/],
 ['(x-1)/(x-1)>0',/^x ∈ ℝ \\ \{1\}$/],['(x-1)/(x-1)<0',/^x ∈ ∅$/],
 ['integrate(sin(x)/x,x,-oo,oo)',/^pi$/],['integrate(x/(1+x^4),x,-oo,oo)',/^0$/],['integrate(cos(x)/(1+x^2),x,-oo,oo)',/^pi\*e\^-1$/],['integrate(exp(-x^2),x,-oo,oo)',/^sqrt\(pi\)$/],
 // vòng 16 (15/12/2026): đạo hàm cấp cao của hàm có trị tuyệt đối; điểm cô lập của miền xác định; ptdt hằng
 ['dhd(x^3*abs(x),x,0,4)',/^Không tồn tại$/],['dhd(x^3*abs(x),x,0,3)',/^0$/],['dhd(x*abs(x),x,0,2)',/^Không tồn tại$/],['dhd(abs(x)^(5/2),x,0,2)',/^0$/],['dhd(sqrt(x^2+1),x,0,2)',/^1$/],
 ['solve(sqrt(x)=sqrt(-x),x)',/^x = 0$/],['solve(sqrt(x-1)+sqrt(1-x)=0,x)',/^x = 1$/],['ptdt(0,x)',/^0$/],['ptdt(x^2-1,x)',/^\(x-1\)\*\(x\+1\)$/],
 // hệ và bất phương trình kép có mẫu tự triệt tiêu (thầy yêu cầu 15/12/2026)
 ['(x-1)/(x-1)>0; x<3',/^x ∈ \(-∞; 1\) ∪ \(1; 3\)$/],['x/x>0, x>-2',/^x ∈ \(-2; 0\) ∪ \(0; \+∞\)$/],['0<(x-1)/(x-1)<2',/^x ∈ \(-∞; 1\) ∪ \(1; \+∞\)$/],
 ['(x-2)/(x-2)>=1; x>=2',/^x ∈ \(2; \+∞\)$/],['x*(x-1)/(x-1)>=0',/^x ∈ \[0; 1\) ∪ \(1; \+∞\)$/],['x^2-1>0; x<5',/^x ∈ \(-∞; -1\) ∪ \(1; 5\)$/],
 // N với tổng lồng bên trong, zeta(n) chính xác cao (báo cáo kiểm thử M09, 15/12/2026)
 ['N(9801/(2*sqrt(2)*sum((4*k)!*(1103+26390*k)/((k!)^4*396^(4*k)), k, 0, 2)), 25)',/^3\.141592653589793238462649$/],['N(sum(1/k^2,k,1,10),20)',/^1\.5497677311665406904$/],
 ['N(zeta(3),30)',/^1\.20205690315959428539973816151$/],['N(zeta(5),20)',/^1\.0369277551433699263$/],['N(sum(1/k^3,k,1,oo),20)',/^1\.2020569031595942854$/],['N(zeta(2.5),10)',/không nguyên chưa tính được/],
 /* N(∫₀^∞ cos(x^p)) lồng: kết quả dạng Γ(…)·… đổi về cú pháp tính được */
 ['N(integrate(cos(x^3),x,0,oo),20)',/^0\.77334294207798985020$/],['N(integrate(sin(x^3),x,0,oo),20)',/^0\.44648975578462460561$/],
 /* lệnh mới 15/12/2026 (thầy giao): giải tích vectơ, cực trị, Gröbner, ma trận, phương trình vi phân; đáp án đối chiếu sympy/mpmath */
 ['grad(x^2*y+z^3, [x, y, z])',/^\[2\*x\*y, x\^2, 3\*z\^2\]$/],['div([x^2, y^2, z^2], [x, y, z])',/^2\*\(x\+y\+z\)$/],['div(7,2)',/^\[7\/2, 0\]$/],['curl([-y, x, 0], [x, y, z])',/^\[0, 0, 2\]$/],
 ['laplacian(ln(x^2+y^2), [x, y])',/^0$/],['jacobian([r*cos(t), r*sin(t)], [r, t])',/^matrix\(\[cos\(t\), -r\*sin\(t\)\], \[sin\(t\), r\*cos\(t\)\]\)$/],['hessian(x^3+y^3-3*x*y, [x, y])',/^matrix\(\[6\*x, -3\], \[-3, 6\*y\]\)$/],
 ['cuctri(x*y*(1-x-y))',/^\(0, 0\): điểm yên ngựa; \(0, 1\): điểm yên ngựa; \(1\/3, 1\/3\): cực đại, f = 1\/27; \(1, 0\): điểm yên ngựa$/],['cuctri(x^4+y^4-4*x*y+1)',/^\(-1, -1\): cực tiểu, f = -1; \(0, 0\): điểm yên ngựa; \(1, 1\): cực tiểu, f = -1$/],
 ['cuctri(exp(-x^2-y^2))',/^\(0, 0\): cực đại, f = 1$/],['cuctri(x^3)',/không phải cực trị/],
 ['groebner([x^2+y^2+z^2-1, x^2+z^2-y, x-z], [x, y, z])',/^\[x - z, y - 2\*z\^2, z\^4 \+ 1\/2\*z\^2 - 1\/4\]$/],['groebner([x^2 - 2xy, xy - 2y^2 + x], [x,y], grlex)',/^\[x\^2, x\*y, y\^2 - 1\/2\*x\]$/],['groebner([x+y, x+y+1])',/^\[1\]$/],
 ['rref(matrix([1,a,2],[2,1,b]))',/^matrix\(\[1, 0, \(-2\+a\*b\)\/\(-1\+2\*a\)\], \[0, 1, \(-4\+b\)\/\(1-2\*a\)\]\)$/],['rref(matrix([0.5,1],[2,3]))',/^matrix\(\[1, 0\], \[0, 1\]\)$/],['nullspace(matrix([1,2,3],[4,5,6]))',/^\[\[1, -2, 1\]\]$/],
 ['expm(matrix([2,0,0],[0,3,4],[0,0,3]), t)',/^matrix\(\[e\^\(2\*t\), 0, 0\], \[0, e\^\(3\*t\), 4\*t\*e\^\(3\*t\)\], \[0, 0, e\^\(3\*t\)\]\)$/],['pinv(matrix([1,2],[3,4],[5,6]))',/^matrix\(\[-4\/3, -1\/3, 2\/3\], \[13\/12, 1\/3, -5\/12\]\)$/],['svd(matrix([3,0],[4,5]))',/^σ = 3\*sqrt\(5\); sqrt\(5\)$/],
 ["giaivp(y''-3y'+2y=0)",/^y = C1\*e\^x \+ C2\*e\^\(2\*x\)$/],["giaivp(y''=y'^2, y(0)=0, y'(0)=1)",/^y = -ln\(1-x\)$/],["giaivp(y'=x^2+y^2, y(0)=0)",/^y\(1\) ≈ 0\.3502318/],["giaivp(y''+x*y=0, y(0)=1, y'(0)=0)",/^y\(1\) ≈ 0\.838812310/],
 ["giaivp(y'=y^2, y(0)=1, x=2)",/vô cực gần x ≈ 1/],["giaivp(y''+y=0, y(0)=1, y'(0)=0, x=pi)",/^y\(pi\) = -1$/],["giaivp(y''=2*y*y', y(0)=0, y'(0)=1)",/^y\(1\) ≈ 1\.5574077/],
 /* báo cáo kiểm thử 15/12/2026 (sau đợt 15): biến chạy i, zeta tại số nguyên ≤ 1, ∫₀^∞ cos(x^p) khi cos(π/(2p)) không ra căn, tổng kép trong N */
 ['sum(1/(i*j), i, 1, 3)',/^\(11\/6\)\*j\^-1$/],['N(zeta(-1), 20)',/^-0\.08333333333333333333/],['N(zeta(-2), 20)',/^0$/],['N(zeta(-3), 20)',/^0\.008333333333333333333/],
 ['N(zeta(-11), 20)',/^0\.021092796092796092796/],['N(zeta(1), 20)',/cực điểm/],['N(zeta(3/2), 20)',/không nguyên chưa tính được/],
 ['N(integrate(cos(x^4), x, 0, oo), 20)',/^0\.83740669676908648308$/],['N(integrate(cos(x^5), x, 0, oo), 25)',/^0\.8732303655178185897151642$/],
 ['N(sum(sum(1/(k*m), k, 1, 3), m, 1, 3), 20)',/^3\.36111111111111111111?$/],
 /* góp ý 15/12/2026 (bản nhận xét thầy chuyển): simplify ghi điều kiện xác định; phần tử thứ ba kiểm dòng ghi chú */
 ['simplify(x/x)',/^1$/,/ĐK: x ≠ 0/],['simplify((x^2-1)/(x-1))',/^1\+x$/,/ĐK: x ≠ 1/],['simplify(ln(x^2))',/^2\*ln\(abs\(x\)\)$/,/ĐK: x ≠ 0/],['simplify(ln(x^3))',/^3\*ln\(x\)$/,/ĐK: x > 0/],
 ['simplify(sqrt(x^2))',/^abs\(x\)$/,/^$/],['simplify(sqrt(x^4))',/^x\^2$/,/^$/],['simplify(sin(x)/sin(x))',/^1$/,/ĐK: x ≠ kπ/],['solve(sqrt(x)=x-2)',/^x ∈ \{4\}$/],['integrate(1/x)',/^ln\(abs\(x\)\) \+ C$/],
 /* góp ý 15/12/2026: mẫu là căn cũng phải ≠ 0; tập xác định rỗng thì kết luận không xác định */
 ['simplify(sqrt(-x^2)/sqrt(-x^2))',/^Không xác định$/,/x ≠ 0.*tập xác định rỗng/],['simplify(sqrt(-(x-2)^2)/sqrt(-(x-2)^2))',/^Không xác định$/,/tập xác định rỗng/],['simplify(sqrt(-x^2-1)/sqrt(-x^2-1))',/^Không xác định$/,/tập xác định rỗng/],['simplify(sqrt(-1*x^2)/sqrt(-1*x^2))',/^Không xác định$/,/tập xác định rỗng/],
 ['simplify(sqrt(0.0001-x^2)/sqrt(0.0001-x^2))',/^1$/,/^(?!.*rỗng)/],['simplify(sqrt(x-100)/sqrt(x-100))',/^1$/,/^ĐK: x > 100$/],['simplify(sqrt(-x^2))',/^\(-x\^2\)\^\(1\/2\)$/,/^ĐK: x = 0$/],
 /* đợt 22: gộp điều kiện thành khoảng, bỏ điều kiện luôn đúng */
 ['simplify(sqrt(x)/sqrt(x))',/^1$/,/^ĐK: x > 0$/],['simplify(sqrt(1-x^2)/sqrt(1-x^2))',/^1$/,/^ĐK: -1 < x < 1$/],['simplify(sqrt(x^2+1)/sqrt(x^2+1))',/^1$/,/^$/],['simplify(sqrt(x^2-4)/(x-3))',/./,/^ĐK: x ≤ -2 hoặc x ≥ 2; x ≠ 3$/],['simplify(sqrt(x)/(x-1))',/./,/^ĐK: x ≥ 0; x ≠ 1$/],['simplify(sqrt(x*(x-1)*(x-2)))',/./,/^ĐK: 0 ≤ x ≤ 1 hoặc x ≥ 2$/],['simplify(sqrt(-x^4)/sqrt(-x^4))',/^Không xác định$/,/tập xác định rỗng/]];
const tam=path.join(os.tmpdir(),'bai-bay-'+process.pid+'.json');let dat=0,truot=0;
for(const[c,re,rg]of B){fs.writeFileSync(tam,JSON.stringify([c]));let kq;
  let gh='';try{const o=JSON.parse(execFileSync('node',[path.join(__dirname,'chay.js'),tam],{timeout:30000,encoding:'utf8'}))[c];kq=o.s||o.err||'';gh=o.ghi||''}catch(e){kq='QUÁ 30 GIÂY hoặc lỗi'}
  const ok=re.test(kq)&&(!rg||rg.test(gh));if(rg)kq+='  ['+gh+']';ok?dat++:truot++;console.log((ok?'ĐẠT  ':'TRƯỢT ')+c+'  →  '+kq.slice(0,120))}
fs.unlinkSync(tam);console.log(`== ${dat} đạt, ${truot} trượt`);process.exit(truot?1:0);
