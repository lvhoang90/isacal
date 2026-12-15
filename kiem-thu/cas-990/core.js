// nạp lõi CAS từ tệp HTML để chạy trong Node (không cần trình duyệt)
const fs=require('fs');const D=require('path').join(__dirname,'..','..')+'/';
/* thư mục ứng dụng (insa_internal) có tệp chính tên dài; kho mã nguồn isacal gọi là index.html */
const h=fs.readFileSync(D+['2026-12_may-tinh-cam-tay-gia-lap_v1.html','index.html'].find(f=>fs.existsSync(D+f)),'utf8');
const a=h.indexOf('  function casCore(nerdamer,math){');const b=h.indexOf('\n  function boot(){',a);
const src=h.slice(a,b);
const nerdamer=require(process.env.NERDAMER||(D+'vendor/nerdamer-2.1.0.min.js'));const math=require(D+'vendor/mathjs-15.3.0.min.js');
// lõi mạnh: nạp gói mod/loi-manh.js như trong Web Worker (đặt LOI_MANH=0 để chạy lõi cũ khi cần so sánh)
if(process.env.LOI_MANH!=='0'){new Function(fs.readFileSync(D+'mod/loi-manh.js','utf8'))();if(process.env.ISA_VUNG)globalThis.ISA_VUNG=process.env.ISA_VUNG}
const casCore=new Function('return '+src.trim())();
module.exports=casCore(nerdamer,math);
