// chạy danh sách lệnh qua lõi CAS, in JSON {input: {s}|{err}}
const r=require('./core.js');const cases=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));const o={};
for(const c of cases){const t=Date.now();try{const v=r(c);o[c]={s:v.s,ghi:v.ghi||"",fam:v.fam||null,iv:v.iv||null,lg:v.lg||null,nh:(v.tl&&v.tl.nhieu)||null,ms:Date.now()-t}}catch(e){o[c]={err:String(e.message||e),ms:Date.now()-t}}}
process.stdout.write(JSON.stringify(o));
