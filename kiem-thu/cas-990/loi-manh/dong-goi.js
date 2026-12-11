// Đóng gói các mô-đun lõi mạnh thành một tệp nạp trong Web Worker của ISACAL 990: mod/loi-manh.js
// Chạy: node kiem-thu/cas-990/loi-manh/dong-goi.js   (mỗi khi sửa một mô-đun)
const fs = require('fs'), path = require('path');
const DS = ['so-hoc', 'so-cao', 'chuoi', 'dai-so', 'da-thuc', 'vi-phan', 'don-vi', 'nhan-dang', 'dao-dong', 'gan'];
let o = '/* Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later */\n/* ISA Calculator — lõi mạnh của ISACAL 990 (tệp sinh tự động bởi kiem-thu/cas-990/loi-manh/dong-goi.js; đừng sửa tay).\n   Nguồn và kiểm thử: kiem-thu/cas-990/loi-manh/*.js */\n(function(G){\n';
for (const t of DS) o += '\n/* ===== ' + t + '.js ===== */\n' + fs.readFileSync(path.join(__dirname, t + '.js'), 'utf8').replace(/\n\s*if\s*\(\s*typeof module\s*!==?\s*['"]undefined['"][^\n]*\n?\s*$/, '\n');
o += "\nG.LOI_MANH={gan:loiManhGan,soHoc:loiSoHoc,phienBan:'2026-12-10'};\n})(typeof self!=='undefined'?self:globalThis);\n";
const dich = path.join(__dirname, '..', '..', '..', 'mod', 'loi-manh.js');
fs.writeFileSync(dich, o); console.log('ghi', dich, o.length, 'byte');
