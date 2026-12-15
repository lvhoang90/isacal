// Đóng gói các mô-đun lõi mạnh thành một tệp nạp trong Web Worker của ISACAL 990: mod/loi-manh.js
// Chạy: node kiem-thu/cas-990/loi-manh/dong-goi.js          (mỗi khi sửa một mô-đun)
//       node kiem-thu/cas-990/loi-manh/dong-goi.js --kiem   (chỉ kiểm: mod/loi-manh.js có đúng là gói từ các tệp nguồn không; CI dùng)
// Các tệp nguồn ở thư mục này là bản gốc: sửa ở đây rồi đóng gói, không sửa tay mod/loi-manh.js.
const fs = require('fs'), path = require('path');
const DS = ['so-hoc', 'so-cao', 'chuoi', 'dai-so', 'da-thuc', 'vi-phan', 'don-vi', 'nhan-dang', 'dao-dong', 'nang-cao', 'gan'];
let o = '/* Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later */\n/* ISA Calculator — lõi mạnh của ISACAL 990 (tệp sinh tự động bởi kiem-thu/cas-990/loi-manh/dong-goi.js; đừng sửa tay).\n   Nguồn và kiểm thử: kiem-thu/cas-990/loi-manh/*.js */\n(function(G){\n';
for (const t of DS) o += '\n/* ===== ' + t + '.js ===== */\n' + fs.readFileSync(path.join(__dirname, t + '.js'), 'utf8').replace(/\n\s*if\s*\(\s*typeof module\s*!==?\s*['"]undefined['"][^\n]*\n?\s*$/, '\n');
o += "\nG.LOI_MANH={gan:loiManhGan,soHoc:loiSoHoc,phienBan:'2026-12-10'};\n})(typeof self!=='undefined'?self:globalThis);\n";
const dich = path.join(__dirname, '..', '..', '..', 'mod', 'loi-manh.js');
if (process.argv.includes('--kiem')) {
  const cu = fs.existsSync(dich) ? fs.readFileSync(dich, 'utf8') : '';
  if (cu === o) { console.log('mod/loi-manh.js khớp các tệp nguồn (' + DS.length + ' mô-đun)'); }
  else { const a = cu.split('\n'), b = o.split('\n'); let i = 0; while (i < a.length && a[i] === b[i]) i++;
    console.error('mod/loi-manh.js KHÁC bản đóng gói từ tệp nguồn, lệch từ dòng ' + (i + 1) + '. Sửa ở tệp nguồn rồi chạy lại dong-goi.js.'); process.exit(1); }
} else { fs.writeFileSync(dich, o); console.log('ghi', dich, o.length, 'byte'); }
