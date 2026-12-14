// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
// dai-so.test.js — kiểm thử mô-đun dai-so.js (chạy: node dai-so.test.js)
// Mọi đáp số trong RUT_GON đã được đối chiếu bằng SymPy 1.14: minimal_polynomial(đề − đáp, x) == x
// (tức hiệu đúng bằng 0 về mặt ký hiệu), kèm kiểm số 120 chữ số. Quy ước căn: số thực âm với bậc lẻ → căn thực.
const math = require('/home/user/insa_internal/07_chuyen_doi_so/may-tinh-cam-tay-gia-lap/vendor/mathjs-15.3.0.min.js');
const D = require('./dai-so.js')(math);

// [đề, đáp số chuẩn hóa mong đợi]
const RUT_GON = [
  ["(sqrt(5)+2)^(1/3)-(sqrt(5)-2)^(1/3)", "1"],
  ["sqrt(10+2*sqrt(6)+2*sqrt(10)+2*sqrt(15))", "sqrt(2)+sqrt(3)+sqrt(5)"],
  ["sqrt(3+2*sqrt(2))", "1+sqrt(2)"],
  ["sqrt(5+2*sqrt(6))", "sqrt(2)+sqrt(3)"],
  ["sqrt(2+sqrt(3))", "(sqrt(2)+sqrt(6))/2"],
  ["(7+5*sqrt(2))^(1/3)", "1+sqrt(2)"],
  ["(2+sqrt(5))^(1/3)+(2-sqrt(5))^(1/3)", "1"],
  ["(26+15*sqrt(3))^(1/3)+(26-15*sqrt(3))^(1/3)", "4"],
  ["sin(pi/10)", "(sqrt(5)-1)/4"],
  ["cos(pi/5)", "(1+sqrt(5))/4"],
  ["cos(pi/12)", "(sqrt(2)+sqrt(6))/4"],
  ["cos(2*pi/7)+cos(4*pi/7)+cos(6*pi/7)", "-1/2"],
  ["sin(pi/7)*sin(2*pi/7)*sin(3*pi/7)", "sqrt(7)/8"],
  ["tan(pi/9)*tan(2*pi/9)*tan(4*pi/9)", "sqrt(3)"],
  ["cos(pi/9)*cos(2*pi/9)*cos(4*pi/9)", "1/8"],
  ["16*sin(pi/15)*sin(2*pi/15)*sin(4*pi/15)*sin(7*pi/15)", "1"],
  ["tan(pi/20)^2+tan(3*pi/20)^2+tan(5*pi/20)^2+tan(7*pi/20)^2+tan(9*pi/20)^2", "45"],
  ["tan(pi/7)^2+tan(2*pi/7)^2+tan(3*pi/7)^2", "21"],
  ["(-119+120*i)^(1/4)", "3+2*i"],
  ["sqrt(-3+4*i)", "1+2*i"],
  ["(1+i)^10", "32*i"],
  ["((1+sqrt(3)*i)/2)^2027", "(1-sqrt(3)*i)/2"],
  ["(2+i)^5/(1-i)^3", "(-3-79*i)/4"],
  ["sqrt(2)*sqrt(3)-sqrt(6)", "0"],
  ["1/(sqrt(3)-sqrt(2))", "sqrt(2)+sqrt(3)"],
  ["sqrt(2)+sqrt(3)", "sqrt(2)+sqrt(3)"],
  ["2^(1/3)+3^(1/2)", "sqrt(3)+2^(1/3)"],
  ["2^(1/3)-1", "2^(1/3)-1"],
  ["1/(1+2^(1/3)+4^(1/3))", "2^(1/3)-1"],
  ["1/(1+2^(1/3))", "(1-2^(1/3)+2^(2/3))/3"],
  ["6^(1/3)*12^(1/3)", "2*3^(2/3)"],
  ["sqrt(sqrt(2))", "2^(1/4)"],
  ["2^(1/4)*8^(1/4)", "2"],
  ["(-8)^(1/3)", "-2"],
  ["(-8)^(2/3)", "4"],
  ["sqrt(-4)", "2*i"],
  ["(-4)^(1/4)", "1+i"],
  ["0.05+1/20", "1/10"],
  ["sqrt(0.25)", "1/2"],
  ["2^0.5", "sqrt(2)"],
  ["sqrt(8)", "2*sqrt(2)"],
  ["sqrt(1/2)", "sqrt(2)/2"],
  ["abs(3-4*i)", "5"],
  ["abs(sqrt(2)-sqrt(3))", "sqrt(3)-sqrt(2)"],
  ["asin(1/2)*6/pi", "1"],
  ["acos(-1/2)/pi", "2/3"],
  ["atan(1)*4/pi", "1"],
  ["atan(2-sqrt(3))*12/pi", "1"],
  ["exp(i*pi)", "-1"],
  ["e^(i*pi/3)", "(1+sqrt(3)*i)/2"],
  ["e^(2*i*pi/3)+e^(-2*i*pi/3)", "-1"],
  ["sqrt(i)", "(sqrt(2)+sqrt(2)*i)/2"],
  ["(8*i)^(1/3)", "sqrt(3)+i"],
  ["(2+11*i)^(1/3)", "2+i"],
  ["i^(1/3)", "(sqrt(3)+i)/2"],
  ["sqrt(21+14*sqrt(2))", "sqrt(7)+sqrt(14)"],
  ["sqrt(10+2*sqrt(21))", "sqrt(3)+sqrt(7)"],
  ["sqrt(30+2*sqrt(209))", "sqrt(11)+sqrt(19)"],
  ["sqrt(30-2*sqrt(209))", "sqrt(19)-sqrt(11)"],
  ["sqrt(4+sqrt(15))", "(sqrt(6)+sqrt(10))/2"],
  ["sqrt(sqrt(2)-1)*sqrt(sqrt(2)+1)", "1"],
  ["sqrt(2+sqrt(2))*sqrt(2-sqrt(2))", "sqrt(2)"],
  ["sqrt(17-12*sqrt(2))", "3-2*sqrt(2)"],
  ["(9+4*sqrt(5))^(1/3)", "(3+sqrt(5))/2"],
  ["sqrt(2+2*sqrt(2))/sqrt(1+sqrt(2))", "sqrt(2)"],
  ["sqrt(1+sqrt(2))", "sqrt(1+sqrt(2))"],
  ["(sqrt(2)+sqrt(3)+sqrt(5)+sqrt(7))^2", "17+2*sqrt(6)+2*sqrt(10)+2*sqrt(14)+2*sqrt(15)+2*sqrt(21)+2*sqrt(35)"],
  ["sin(pi/12)*cos(pi/12)", "1/4"],
  ["tan(pi/8)", "sqrt(2)-1"],
  ["tan(pi/12)", "2-sqrt(3)"],
  ["cos(pi/8)", "sqrt(2+sqrt(2))/2"],
  ["sin(pi/5)", "sqrt(10-2*sqrt(5))/4"],
  ["cos(pi/5)*cos(2*pi/5)", "1/4"],
  ["cos(pi/7)-cos(2*pi/7)+cos(3*pi/7)", "1/2"],
  ["2*sin(pi/7)*cos(pi/7)", "sin(2*pi/7)"],
  ["sqrt((cos(5*pi/9))^2)", "sin(pi/18)"],
  ["cos(2*pi/7)", "cos(2*pi/7)"],
  ["cos(pi/17)", "cos(pi/17)"],
  ["5!/nCr(5,2)+nPr(4,2)", "24"],
  ["log(1000)", "3"],
  ["ln(1)", "0"],
  ["ln(e)", "1"],
  ["(1+sqrt(5))^10/2^10", "(123+55*sqrt(5))/2"],
  ["sqrt(10^60+2*10^30+1)", "1000000000000000000000000000001"],
  ["sqrt(10^60+1)-10^30", "sqrt(1000000000000000000000000000000000000000000000000000000000001)-1000000000000000000000000000000"],
  ["(1+10^-40)-1", "1/10000000000000000000000000000000000000000"],
  ["sin(pi/5)^2+cos(pi/5)^2", "1"],
  ["sin(2*pi/5)/sin(pi/5)-2*cos(pi/5)", "0"],
  ["(sqrt(3)+i)^12", "4096"],
  ["sqrt(-5-12*i)", "2-3*i"],
  ["(1+2*i)/(3-4*i)", "(-1+2*i)/5"],
  ["sqrt(2*i)", "1+i"],
  ["(-1)^(1/2)", "i"],
  ["(-27)^(1/3)+(-1)^(2/3)", "-2"],
  ["cos(pi/15)-cos(2*pi/15)-cos(4*pi/15)+cos(7*pi/15)", "-1/2"],
  ["sin(pi/18)*sin(5*pi/18)*sin(7*pi/18)", "1/8"],
  ["1/(1+sqrt(2)+sqrt(3))", "(2+sqrt(2)-sqrt(6))/4"],
  ["(3+2*sqrt(2))^(1/2)-(3-2*sqrt(2))^(1/2)", "2"],
  ["(sqrt(5)+1)/(sqrt(5)-1)-sqrt(5)/2", "3/2"],
  ["(5*sqrt(2)+7)^(1/3)-(5*sqrt(2)-7)^(1/3)", "2"],
  ["(20+14*sqrt(2))^(1/3)+(20-14*sqrt(2))^(1/3)", "4"],
  ["sqrt(6+2*sqrt(5))-sqrt(6-2*sqrt(5))", "2"],
  ["(99+70*sqrt(2))^(1/4)", "sqrt(7+5*sqrt(2))"],
  ["sqrt(97+56*sqrt(3))^(1/2)", "2+sqrt(3)"],
  ["cos(pi/7)*cos(2*pi/7)*cos(3*pi/7)", "1/8"],
  ["8*cos(pi/7)^3-4*cos(pi/7)^2-4*cos(pi/7)", "-1"],
  ["tan(3*pi/8)-tan(pi/8)", "2"],
  ["(cos(pi/12)+i*sin(pi/12))^6", "i"],
  ["abs(1+i)^2", "2"],
  ["(1/2+sqrt(3)/2*i)^3", "-1"]
];
// chế độ góc theo độ: [đề, đáp]  (sin 18° = (√5−1)/4, cos36°·cos72° = 1/4, asin(1/2) = 30°, tan 15° = 2−√3, cos 20° không có dạng căn bậc hai)
const RUT_GON_DO = [
  ['sin(18)', '(sqrt(5)-1)/4'],
  ['cos(36)*cos(72)', '1/4'],
  ['asin(1/2)', '30'],
  ['tan(15)', '2-sqrt(3)'],
  ['cos(20)*cos(40)*cos(80)', '1/8'],
  ['cos(20)', 'cos(20)'],
];
// phải trả null (ngoài phạm vi đại số, không xác định, hoặc cú pháp lạ)
const NULL = ['pi+1', 'e', 'ln(2)', 'sin(1)', 'pi', 'exp(1)', 'e^2', '2^sqrt(2)', 'i^i', 'asin(1/3)', '1/0', 'tan(pi/2)',
  'x+1', '', '2**3', 'log(7)', '0^0', 'sqrt(2)^pi', 'cos(pi/1000)+pi'];
// bangNhau: [a, b, mong đợi]
const BANG = [
  ['sqrt(10^60+1)-10^30', '0', false],                    // bẫy: ≈ 5·10^-31
  ['1+10^-40', '1', false],                               // bẫy: lệch 10^-40
  ['sqrt(10^60+1)', '10^30+1/(2*10^30)', false],          // bẫy: lệch ≈ 1,25·10^-91
  ['(1+sqrt(2))^50', '(1+sqrt(2))^50+10^-30', false],
  ['cos(pi/7)', '0.9009688679024191262361023195074', false], // đúng tới 31 chữ số nhưng khác
  ['2^(1/3)', '1.2599210498948731647672106072782', false],
  ['355/113', 'pi', false],
  ['sin(pi/7)', 'sqrt(7)/6', false],
  ['sqrt(2)*sqrt(3)', 'sqrt(6)', true],
  ['sqrt(2)+sqrt(3)', 'sqrt(5+2*sqrt(6))', true],
  ['2^(1/3)*4^(1/3)', '2', true],
  ['sqrt(1+sqrt(2))^2', '1+sqrt(2)', true],
  ['(1+2^(1/3))^3', '3+3*2^(1/3)+3*4^(1/3)', true],
  ['e^(i*pi)+1', '0', true],
  ['pi', 'pi', true],
  ['2*pi/2', 'pi', true],
  ['asin(1/2)', 'pi/6', true],
  ['cos(pi/5)-cos(2*pi/5)', '1/2', true],
  ['sin(pi/10)', '(sqrt(5)-1)/4', true],
  ['sqrt(10^60+2*10^30+1)', '10^30+1', true],
  ['(sqrt(5)+2)^(1/3)-(sqrt(5)-2)^(1/3)', '1', true],
  ['sqrt(3+2*sqrt(2))', '1+sqrt(2)+10^-35', false],
  ['cos(1)', 'cos(1)', null],                             // ngoài phạm vi: không quyết định
  ['exp(1)', '2.718281828459045', null],
];
// bangNhau không được trả false (giới hạn đã biết: có thể null)
const BANG_KHONG_SAI = [
  ['sqrt(1+2*2^(1/3)+4^(1/3))', '1+2^(1/3)'],
];
// laHuuTi: [đề, mong đợi]
const HUU_TI = [
  ['0.125', '1/8'], ['cos(pi/3)', '1/2'], ['2^(1/3)*4^(1/3)/3', '2/3'], ['sqrt(1+sqrt(2))^4-2*sqrt(2)', '3'],
  ['(2+sqrt(5))^(1/3)+(2-sqrt(5))^(1/3)', '1'], ['sqrt(10^60+2*10^30+1)', '1000000000000000000000000000001'],
  ['tan(pi/7)^2+tan(2*pi/7)^2+tan(3*pi/7)^2', '21'], ['6*asin(1/2)/pi', '1'], ['0', '0'],
  ['sqrt(2)', false], ['2^(1/3)', false], ['sqrt(1+sqrt(2))', false], ['pi', false], ['e', false],
  ['sqrt(10^60+1)', false], ['cos(pi/7)', false], ['1+i', false], ['2^(1/3)+3^(1/2)', false],
  ['sin(1)', null], ['ln(2)', null],
];

let dat = 0, tong = 0, cham = 0, chamNhat = ['', 0];
function kiem(ten, thuc, mong, ms){
  tong++;
  if(ms > chamNhat[1]) chamNhat = [ten, ms];
  if(ms > 2000) cham++;
  if(thuc === mong) dat++;
  else console.log('TRƯỢT: ' + ten + '\n   mong: ' + JSON.stringify(mong) + '\n   được: ' + JSON.stringify(thuc));
}
function do_(f){ const t = Date.now(); let r; try{ r = f(); } catch(e){ r = 'NÉM LỖI: ' + e.message; } return [r, Date.now() - t]; }

for(const [de, dap] of RUT_GON){ const [r, ms] = do_(() => D.rutGon(de)); kiem('rutGon(' + de + ')', r && r.s !== undefined ? r.s : r, dap, ms);
  if(r && (typeof r.cach !== 'string' || !r.cach)){ tong++; console.log('TRƯỢT: thiếu mô tả cách chứng minh: ' + de); } }
for(const [de, dap] of RUT_GON_DO){ const [r, ms] = do_(() => D.rutGon(de, { gocDo: true })); kiem('rutGon[độ](' + de + ')', r && r.s !== undefined ? r.s : r, dap, ms); }
for(const de of NULL){ const [r, ms] = do_(() => D.rutGon(de)); kiem('rutGon(' + de + ') phải null', r, null, ms); }
for(const [a, b, mong] of BANG){ const [r, ms] = do_(() => D.bangNhau(a, b)); kiem('bangNhau(' + a + ' ; ' + b + ')', r, mong, ms); }
for(const [a, b] of BANG_KHONG_SAI){ const [r, ms] = do_(() => D.bangNhau(a, b)); kiem('bangNhau(' + a + ' ; ' + b + ') không được false', r === false ? false : 'ok', 'ok', ms); }
for(const [de, mong] of HUU_TI){ const [r, ms] = do_(() => D.laHuuTi(de)); kiem('laHuuTi(' + de + ')', r, mong, ms); }
// tính nhất quán: kết quả rút gọn phải được bangNhau xác nhận bằng đề
for(const [de, dap] of RUT_GON){ const [r, ms] = do_(() => D.bangNhau(de, dap)); kiem('bangNhau(đề, đáp) ' + de, r, true, ms); }
// hạn thời gian: hanMs rất nhỏ phải trả null hoặc kết quả đúng, không treo
{ const [r, ms] = do_(() => D.rutGon('((2^(1/6)-tan(2*pi/7)+144)*(sqrt(11)-sqrt(7)^(1/3)))/(sqrt(210)*(6^(1/3)-5^(1/4)))', { hanMs: 30 })); kiem('hanMs=30 dừng sớm', r === null && ms < 1500, true, ms); }

console.log('Đạt ' + dat + '/' + tong + ' ca; ca chậm nhất: ' + chamNhat[1] + ' ms (' + chamNhat[0].slice(0, 70) + '); số ca quá 2 giây: ' + cham);
if(dat !== tong || cham > 0) process.exit(1);
