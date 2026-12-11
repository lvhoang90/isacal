// Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later
// so-cao.test.js — kiểm thử mô-đun so-cao.js (chạy: node so-cao.test.js)
// Đáp số chuẩn trong REF đã được tính bằng mpmath 1.3 (mp.dps = 130; pi ở mp.dps = 1030; các tổng 10^6 số hạng
// ở mp.dps = 45; tổng đan dấu C(365,k) ở mp.dps = 420) rồi chép vào đây dưới dạng hằng. Không có ca nào so với chính mô-đun.
'use strict';
const path=require('path');
let math=null;
try{ math=require(path.join(__dirname,'..','..','..','vendor','mathjs-15.3.0.min.js')); }catch(e){ math=null; }
const L=require(path.join(__dirname,'so-cao.js'))(math);

const REF={
 "t01": "-8.5220084976718880177270589375302936826176215041004e-1",
 "t02": "2.718281828459043876219373241831290696784888478579",
 "t03": "6.8153491441822353230193416340481235267679110860352e-1",
 "t04": "4.99999999999999999999999999999875e-16",
 "t05": "3.3333333333333333333333333333333333333333333333333e-16",
 "t06": {
  "re": "-9.9567476288327305944995928755636320635451216840597e-1",
  "im": "8.9781893120845685700672206617827528660841958448063e-1"
 },
 "t07": "-9.0907921885851611391426680147988326879174684332487e-1",
 "t08": "9.9999999999999999999999999999999999999996666666667e+19",
 "t09": "4.9999999999999999583333333333333334722222222222222e-1",
 "t10": "9.9999999999999999999999995e-26",
 "t11": {
  "re": "2.0787957635076190854695561983497877003387784163177e-1",
  "im": "0"
 },
 "t12": "2.6789385347077476336556929409746776441286893779573",
 "t13": {
  "re": "3.0069461726065581621738946383521044023067596416919e-1",
  "im": "-4.2496787943312381260984964025740597047348422233406e-1"
 },
 "t14": {
  "re": "1.5707963267948966192313216916397514420985846996876",
  "im": "-1.3169578969248167086250463473079684440269819714675"
 },
 "t15": {
  "re": "1.0172219678978513677227889615504829220635608769868",
  "im": "4.0235947810852509365018983330654690988140033856713e-1"
 },
 "t16": "1.9700711140170469938888793522433231253169379853238e+434",
 "t17": "8.8622692545275801364908374167057259139877472806119e-1",
 "t18": "2.6253741264076874399999999999925007259719818568888e+17",
 "t19": "8.2639316883312400623766461031726662911353479789639e+5565708",
 "t20": {
  "re": "1.0",
  "im": "1.7320508075688772935274463415058723669428052538104"
 },
 "t21": "-9.2808190507465534345619464377695592818318207643905e-1",
 "t22": "2.7008820585226910892162552127103164690248372664722e-1",
 "t23": {
  "re": "3.5355337954473151459487958838493573249296874201195e-4",
  "im": "-1.4142136065672654202915321496662518750173254940675"
 },
 "t24": {
  "re": "2.3124383412727526202535623413644143836582450726466",
  "im": "-1.5707963267948966192313216916397514420985846996876"
 },
 "t25": "3.0102999566398119521373889472449302676818988146211e-1",
 "t26": "3.141592653589793238462643383279502884197169399375105820974944592307816406286208998628034825342117067982148086513282306647093844609550582231725359408128481117450284102701938521105559644622948954930381964428810975665933446128475648233786783165271201909145648566923460348610454326648213393607260249141273724587006606315588174881520920962829254091715364367892590360011330530548820466521384146951941511609433057270365759591953092186117381932611793105118548074462379962749567351885752724891227938183011949129833673362440656643086021394946395224737190702179860943702770539217176293176752384674818467669405132000568127145263560827785771342757789609173637178721468440901224953430146549585371050792279689258923542019956112129021960864034418159813629774771309960518707211349999998372978049951059731732816096318595024459455346908302642522308253344685035261931188171010003137838752886587533208381420617177669147303598253490428755468731159562863882353787593751957781857780532171226806613001927876611195909216420198938095257201",
 "t27": "4.3333333333333333333333333333333333333333333333333e-1",
 "t28": "-3.3333320000005396823209877429533070320771459561134e-10",
 "t29": "1.413125e+2",
 "t30": {
  "re": "-1.125899906842624e+15",
  "im": "0"
 },
 "s01": "1.9287498479639177830173428165270125747528326512303e-22",
 "s02": "1.7123209303595204969098854538697094395386817274859e-12",
 "s03": "1.070795294441892344626876203420384462086",
 "s04": "1.000000999999000000999999000000999999e+6",
 "s05": "1.644924066898226269805748503312691855648",
 "s06": "3.241377400488950447183214081631412506752e-1",
 "s07": "2.7182818284590452353602874713526624977572470937",
 "s08": "9.9009900990099009900990099009900990099009900990099e-3",
 "s09": {
  "re": "5.4030230586813971740093660744297660373231042061792e-1",
  "im": "8.4147098480789650665250232163029899962256306079837e-1"
 },
 "n01": "2.6051795043151410887967670972863372841326360369731e-2",
 "n02": "1.4142135623730950488016887242096980785696718753769",
 "n03": "7.3908513321516064165531208767387340401341175890076e-1",
 "n04": "5.6714329040978387299996866221035554975381578718651e-1",
 "n05": "3.5972850235404175054976522517822860691355430548866",
 "n06": "4.49340945790906417530788092728032208221558387229",
 "n07": "1.1512925464970228420089957273421821038005507443144e+2",
 "n08": "3.8523554580317278316429980868448961849654079001587",
 "n09": "2.0945514815423265914823865405793029638573061056282",
 "d01": "6.772588722239781237668928485832706272302000537441",
 "d02": "5.4030230586813971740093660744297660373231042061792e-1",
 "d03": "1.63096909707542714121617248281159749865434825622e+1",
 "d04": "-8.3333327777777926587299382716070259472899601868525e-5",
 "d05": "7.5e-1",
 "d06": "-5.8670865777006511228627054927428594944943970350749",
 "d07": "1.6154969393303070548775153645682898786958270527012e+1",
 "d08": "-8.6231887228768393410193851395084253551008400853551e+3",
 "d09": "5.8041290846073137850006939719557682657786413873227e-4",
 "d10": "1.6666675000002500000555555654761919642859071869709e-1",
 "i01": "2.7219826128795026631258611227970174341732296254616e-1",
 "i02": "3.550659331517735635275848333539748107810500987932e-1",
 "i03": "7.8343051071213440705926438652697546940768199014693e-1",
 "i04": "6.1277788245267201102076284432523219394196894931135",
 "i05": "1.8519370519824661703610533701579913633458097289812",
 "i06": "8.8622692545275801364908374167057259139877472806119e-1",
 "i07": "1.7724538509055160272981674833411451827975494561224",
 "i08": "1.5707963267948966192313216916397514420985846996876",
 "i09": "2.2214414690791831235079404950303468493073108446878",
 "i10": "1.6449340668482264364724151666460251892189499012068",
 "i11": "-1.0887930451518010652503444491188069736692918501846",
 "i12": "9.1596559417721901505460351493238411077414937428167e-1",
 "i13": "2.1089385292076490543811872626855676877299076553965",
 "i14": "1.1184248145496991880323334781531082300195006343027",
 "i15": "-1.9440914205719825108201149838690609026891533319269",
 "i16": "1.8921661407343660298827066276463593156246759094762",
 "i17": "1.7724538509055160272981674833411451827975494561224",
 "i18": "1.0e+1",
 "i19": "3.1395926542564595051295957640096617961739275302666e+3",
 "g01": "1.2458791713770623995401317577033036448054049179458",
 "g02": "4.0342879349273512260838718054338827960589989735713e+2",
 "g03": "-5.7721566490153286060651209008240243104215933593992e-1",
 "g04": "6.9314718055994530941723212145817656807550013436026e-1",
 "g05": "6.0653065971263342360379953499118045344191813548719e-1",
 "g06": "1.5707963267948966192313216916397514420985846996876",
 "p01": "1.1673039782614186842560458998548421807205603715255",
 "p02_0": "-4.6680063430894262471115086567168771925793011089362e-1",
 "p02_1": "7.6210323148710504469215135280136222891537251190118e-1",
 "p02_2": "1.2046974028218375800189995128703254903425575989924",
 "p03_0": {
  "re": "-7.6488443360058472602982318770854173032899665194737e-1",
  "im": "-3.5247154603172624931794709140258105439420648082425e-1"
 },
 "p03_1": {
  "re": "-7.6488443360058472602982318770854173032899665194737e-1",
  "im": "3.5247154603172624931794709140258105439420648082425e-1"
 },
 "p03_2": {
  "re": "1.8123244446987538390180023778112063996871646618462e-1",
  "im": "-1.0839541013177106684303444929807665742736402431551"
 },
 "p03_3": {
  "re": "1.8123244446987538390180023778112063996871646618462e-1",
  "im": "1.0839541013177106684303444929807665742736402431551"
 },
 "p03_4": {
  "re": "1.1673039782614186842560458998548421807205603715255",
  "im": "0"
 },
 "p04": "1.4142135623730950488016887242096980785696718753769",
 "p05a": "3.8196601125010515179541316563436188227969082019424e-1",
 "p05b": "2.6180339887498948482045868343656381177203091798058",
 "p06": [
  "-8.0049740183293423846702013969432524201605506496797e-1",
  "8.8245934633707542242993430639665247601719849846768e-1",
  "2.9986244781014975024295576542971153054528456017754"
 ],
 "k01": "8.1649658092772603273242802490196379732198249355222e-3",
 "k02": "1.0e-2",
 "k03": "2.1380899352993950774764278470380281724320113187307",
 "k04": "1.57254424680619569081190021018593321466094655347"
};

// ---- so sánh chuỗi thập phân bằng BigInt (không dùng số máy) ----
function docSo(s){                               // "1.5e-3" -> {n: BigInt, mu} với giá trị = n·10^mu
  const m=/^([+-]?)(\d*)\.?(\d*)(?:[eE]([+-]?\d+))?$/.exec(String(s).trim());
  if(!m) throw new Error('không đọc được số: '+s);
  let n=BigInt((m[2]+m[3])||'0'); if(m[1]==='-') n=-n;
  return {n:n,mu:(m[4]?parseInt(m[4],10):0)-m[3].length};
}
// a khớp ref tới cs chữ số có nghĩa (sai lệch <= heSo đơn vị ở chữ số thứ cs của ref)
function gan(a,ref,cs,heSo){
  if(typeof a!=='string') return false;
  const A=docSo(a), R=docSo(ref);
  if(R.n===0n) return A.n===0n;
  const mu=Math.min(A.mu,R.mu);
  const an=A.n*10n**BigInt(A.mu-mu), rn=R.n*10n**BigInt(R.mu-mu);
  let d=an-rn; if(d<0n) d=-d;
  const rAbs=rn<0n?-rn:rn, soCs=rAbs.toString().length;      // chữ số đầu của ref ở vị trí 10^(soCs-1) (đơn vị 10^mu)
  // ngưỡng = heSo·10^(soCs-cs) ; nhân 100 để dùng heSo thập phân
  const h=BigInt(Math.round((heSo||0.6)*100));
  const k=soCs-cs;
  return k>=0? d*100n<=h*10n**BigInt(k) : d*100n*10n**BigInt(-k)<=h;
}
function ganPhuc(a,ref,cs){ return !!a&&typeof a==='object'&&gan(a.re,ref.re,cs)&&gan(a.im,ref.im,cs); }

let dat=0, tongCa=0;
const cham=[], truot=[];
function ca(ten,ham,kiem){
  tongCa++;
  const t0=Date.now();
  let kq, loi=null;
  try{ kq=ham(); }catch(e){ loi=e; }
  const ms=Date.now()-t0;
  let ok=false;
  try{ ok=!loi&&!!kiem(kq); }catch(e){ ok=false; }
  if(ok) dat++; else truot.push(ten+' -> '+(loi?('NÉM LỖI: '+loi.message):JSON.stringify(kq)));
  if(ms>=250) cham.push([ten,ms]);
}
const bang=function(x){ return function(kq){ return kq===x; }; };
const laNull=function(kq){ return kq===null; };
const T=function(bt,bien,cs){ return function(){ return L.tinh(bt,bien,cs); }; };

// ================= 1. tinh / bienDich =================
ca('tinh: sin(10^22)',T('sin(10^22)'),function(k){ return gan(k,REF.t01,30); });
ca('tinh: (1+10^-15)^(10^15)',T('(1+10^-15)^(10^15)'),function(k){ return gan(k,REF.t02,30); });
ca('tinh: e^pi - pi^e',T('e^pi-pi^e'),function(k){ return gan(k,REF.t03,30); });
ca('tinh: sqrt(10^30+1)-10^15',T('sqrt(10^30+1)-10^15'),function(k){ return gan(k,REF.t04,30); });
ca('tinh: 1/3-0.333333333333333',T('1/3-0.333333333333333'),function(k){ return gan(k,REF.t05,30); });
ca('tinh: sin(10^20+i) phức',T('sin(10^20+i)'),function(k){ return ganPhuc(k,REF.t06,30); });
ca('tinh: cos(355/113*10^10)',T('cos(355/113*10^10)'),function(k){ return gan(k,REF.t07,30); });
ca('tinh: tan(pi/2-10^-20)',T('tan(pi/2-10^-20)'),function(k){ return gan(k,REF.t08,30); });
ca('tinh: (1-cos(10^-8))/10^-16',T('(1-cos(10^-8))/10^-16'),function(k){ return gan(k,REF.t09,30); });
ca('tinh: ln(1+10^-25)',T('ln(1+10^-25)'),function(k){ return gan(k,REF.t10,30); });
ca('tinh: i^i (thực)',T('i^i'),function(k){ return gan(k,REF.t11.re,30); });
ca('tinh: gamma(1/3)',T('gamma(1/3)'),function(k){ return gan(k,REF.t12,30); });
ca('tinh: gamma(0.5+i)',T('gamma(0.5+i)'),function(k){ return ganPhuc(k,REF.t13,30); });
ca('tinh: asin(2) nhánh chính',T('asin(2)'),function(k){ return ganPhuc(k,REF.t14,30); });
ca('tinh: atan(1+i)',T('atan(1+i)'),function(k){ return ganPhuc(k,REF.t15,30); });
ca('tinh: exp(1000) dạng khoa học',T('exp(1000)'),function(k){ return gan(k,REF.t16,30); });
ca('tinh: 0.5! = gamma(1.5)',T('0.5!'),function(k){ return gan(k,REF.t17,30); });
ca('tinh: e^(pi*sqrt(163)) 50 chữ số',T('e^(pi*sqrt(163))',null,50),function(k){ return gan(k,REF.t18,50); });
ca('tinh: (10^6)! số mũ khổng lồ',T('(10^6)!'),function(k){ return gan(k,REF.t19,30); });
ca('tinh: (-8)^(1/3) nhánh chính phức',T('(-8)^(1/3)'),function(k){ return ganPhuc(k,REF.t20,30); });
ca('tinh: cos(10^100)',T('cos(10^100)'),function(k){ return gan(k,REF.t21,30); });
ca('tinh: gamma(-3.5) phản xạ',T('gamma(-3.5)'),function(k){ return gan(k,REF.t22,30); });
ca('tinh: sqrt(-2-0.001i) sát lát cắt',T('sqrt(-2-0.001*i)'),function(k){ return ganPhuc(k,REF.t23,30); });
ca('tinh: acosh(-5i)',T('acosh(-5*i)'),function(k){ return ganPhuc(k,REF.t24,30); });
ca('tinh: log là cơ số 10',T('log(2)'),function(k){ return gan(k,REF.t25,30); });
ca('tinh: pi 1000 chữ số',T('pi',null,1000),function(k){ return gan(k,REF.t26,1000); });
ca('tinh: 1/3+0.1 (0.1 là phân số đúng)',T('1/3+0.1'),function(k){ return gan(k,REF.t27,30); });
ca('tinh: tanh(1/1000)-1/1000 triệt tiêu',T('tanh(1/1000)-1/1000'),function(k){ return gan(k,REF.t28,30); });
ca('tinh: nCr(10.5,3) qua gamma',T('nCr(10.5,3)'),function(k){ return gan(k,REF.t29,30); });
ca('tinh: (1+i)^100 = -2^50 đúng tuyệt đối (thực)',T('(1+i)^100'),bang('-1125899906842624'));
ca('tinh: 2^100 nguyên đúng',T('2^100'),bang('1267650600228229401496703205376'));
ca('tinh: 0.1+0.2-0.3 = 0 đúng',T('0.1+0.2-0.3'),bang('0'));
ca('tinh: 1/3-1/3 = 0 đúng',T('1/3-1/3'),bang('0'));
ca('tinh: (1+10^-5000)-1 đúng',T('(1+10^-5000)-1'),bang('1e-5000'));
ca('tinh: nCr(50,25)',T('nCr(50,25)'),bang('126410606437752'));
ca('tinh: nPr(20,5)',T('nPr(20,5)'),bang('1860480'));
ca('tinh: cbrt(-8) = -2',T('cbrt(-8)'),bang('-2'));
ca('tinh: (8/27)^(2/3) khai căn đúng',T('(8/27)^(2/3)'),function(k){ return gan(k,'0.44444444444444444444444444444444444',30); });
ca('tinh: log(1000) = 3',T('log(1000)'),bang('3'));
ca('tinh: sqrt(-4) = 2i',T('sqrt(-4)'),function(k){ return k&&k.re==='0'&&k.im==='2'; });
ca('tinh: e^(i*pi) = -1 (phần ảo cỡ nhiễu, có cờ gan0)',T('e^(i*pi)'),function(k){ return k&&k.re==='-1'&&k.im==='0'&&k.gan0==='im'; });
ca('tinh: nhân ngầm 1/2x = (1/2)x như math.js',T('1/2x',{x:3}),bang('1.5'));
ca('tinh: -2^2 = -4, 2^-3^2, 2^3!',function(){ return [L.tinh('-2^2'),L.tinh('2^-3^2'),L.tinh('2^3!')]; },function(k){ return k[0]==='-4'&&k[1]==='0.001953125'&&k[2]==='64'; });
ca('tinh: biến là chuỗi/số/phức',function(){ return [L.tinh('x^2+y',{x:'1/3',y:0.1}),L.tinh('z^2',{z:{re:1,im:1}})]; },function(k){ return gan(k[0],'0.21111111111111111111111111111111111',30)&&k[1].re==='0'&&k[1].im==='2'; });
ca('bienDich: dùng lại nhiều lần',function(){ const b=L.bienDich('a*x^2+1',['x']); return [b.bien.join(','),b.tinh({x:2,a:3}),b.tinh({x:'1/2',a:4}),b.tinh({x:2})]; },function(k){ return k[0]==='x,a'&&k[1]==='13'&&k[2]==='2'&&k[3]===null; });
ca('tinh: sin(pi) không chứng minh được = 0 -> null',T('sin(pi)'),laNull);
ca('tinh: sqrt(2)^2-2 -> null (không đoán 0)',T('sqrt(2)^2-2'),laNull);
ca('tinh: 1/0 -> null',T('1/0'),laNull);
ca('tinh: ln(0) -> null',T('ln(0)'),laNull);
ca('tinh: gamma(-1) cực điểm -> null',T('gamma(-1)'),laNull);
ca('tinh: (-3)! -> null',T('(-3)!'),laNull);
ca('tinh: cú pháp sai -> null',T('2+*3'),laNull);
ca('tinh: hàm lạ -> null',T('foo(2)'),laNull);
ca('tinh: thiếu biến -> null',T('x+1'),laNull);
ca('tinh: exp(10^15) tràn -> null',T('exp(10^15)'),laNull);
ca('bienDich: cú pháp sai thì ném lỗi tiếng Việt',function(){ try{ L.bienDich('(1+2'); return 'không ném'; }catch(e){ return e.loai; } },bang('cuPhap'));

// ================= 2. tong =================
ca('tong: Σ(-50)^k/k!, k=0..300 (triệt tiêu 10^20 -> 10^-22)',function(){ return L.tong('(-50)^k/k!','k',0,300,25); },function(k){ return k&&k.chuSoTin>=20&&gan(k.s,REF.s01,k.chuSoTin,1.1); });
ca('tong: Σ(-1)^k C(365,k)(1-k/365)^1000',function(){ return L.tong('(-1)^k*nCr(365,k)*(1-k/365)^1000','k',0,365,25); },function(k){ return k&&k.chuSoTin>=20&&gan(k.s,REF.s02,k.chuSoTin,1.1); });
ca('tong: Σ sin(k)/k, 10^6 số hạng (>= 15 chữ số)',function(){ return L.tong('sin(k)/k','k',1,1000000,20); },function(k){ return k&&k.chuSoTin>=15&&gan(k.s,REF.s03,k.chuSoTin,1.1); });
ca('tong: Σ sqrt(1+1/k²+1/(k+1)²), 10^6 số hạng (>= 15 chữ số)',function(){ return L.tong('sqrt(1+1/k^2+1/(k+1)^2)','k',1,'10^6',20); },function(k){ return k&&k.chuSoTin>=15&&gan(k.s,REF.s04,k.chuSoTin,1.1); });
ca('tong: Σ 1/k², 10^5 số hạng, 30 chữ số',function(){ return L.tong('1/k^2','k',1,100000,30); },function(k){ return k&&k.chuSoTin===30&&gan(k.s,REF.s05,30,1.1); });
ca('tong: Σ cos(k)/k², 3·10^5 số hạng',function(){ return L.tong('cos(k)/k^2','k',1,300000,22); },function(k){ return k&&k.chuSoTin>=15&&gan(k.s,REF.s06,k.chuSoTin,1.1); });
ca('tong: Σ 1/k!, 40 chữ số',function(){ return L.tong('1/k!','k',0,200,40); },function(k){ return k&&gan(k.s,REF.s07,40,1.1); });
ca('tong: Σ(-1)^k C(100,k)/(k+1) = 1/101 (hữu tỉ đúng)',function(){ return L.tong('nCr(100,k)*(-1)^k/(k+1)','k',0,100,30); },function(k){ return k&&gan(k.s,REF.s08,30); });
ca('tong: Σ k²/2^k = 6 tới 30 chữ số',function(){ return L.tong('k^2/2^k','k',0,2000,30); },function(k){ return k&&k.s==='6'; });
ca('tong: số hạng phức Σ i^k/k!',function(){ return L.tong('i^k/k!','k',0,60,30); },function(k){ return k&&ganPhuc(k.s,REF.s09,30); });
ca('tong: hết hạn 300 ms -> null, dừng đúng hạn',function(){ const t=Date.now(); const k=L.tong('sin(k)/k','k',1,1000000,20,300); return [k,Date.now()-t]; },function(k){ return k[0]===null&&k[1]<1500; });
ca('tong: cận rỗng -> 0',function(){ return L.tong('k','k',5,4); },function(k){ return k&&k.s==='0'; });
ca('tong: số hạng không xác định (1/k tại 0) -> null',function(){ return L.tong('1/k','k',0,10); },laNull);
ca('tong: cận không nguyên -> null',function(){ return L.tong('k','k',0,'2.5'); },laNull);

// ================= 3. nghiem =================
ca('nghiem: sin x - x + x³/6 = 10^-10 trên [0.01,0.1]',function(){ return L.nghiem('sin(x)-x+x^3/6-10^-10','x',null,'0.01','0.1'); },function(k){ return gan(k,REF.n01,30); });
ca('nghiem: x²-2 từ x0=1 (không cho khoảng)',function(){ return L.nghiem('x^2-2','x',1); },function(k){ return gan(k,REF.n02,30); });
ca('nghiem: cos x = x',function(){ return L.nghiem('cos(x)-x','x',0,0,1); },function(k){ return gan(k,REF.n03,30); });
ca('nghiem: x e^x = 1 (hằng Omega)',function(){ return L.nghiem('x*exp(x)-1','x',null,0,1); },function(k){ return gan(k,REF.n04,30); });
ca('nghiem: x^x = 100',function(){ return L.nghiem('x^x-100','x',null,3,4); },function(k){ return gan(k,REF.n05,30); });
ca('nghiem: tan x = x gần cực điểm',function(){ return L.nghiem('tan(x)-x','x',null,'4.4','4.7'); },function(k){ return gan(k,REF.n06,30); });
ca('nghiem: e^x = 10^50',function(){ return L.nghiem('exp(x)-10^50','x',null,0,200); },function(k){ return gan(k,REF.n07,30); });
ca('nghiem: gamma(x) = 5',function(){ return L.nghiem('gamma(x)-5','x',null,3,4); },function(k){ return gan(k,REF.n08,30); });
ca('nghiem: x³-2x-5 (Newton từ x0)',function(){ return L.nghiem('x^3-2x-5','x',2); },function(k){ return gan(k,REF.n09,30); });
ca('nghiem: hai nghiệm cách 10^-8, khoảng chứa nghiệm trái',function(){ return L.nghiem('(x-1)*(x-1.00000001)','x',null,'0.5','1.000000005'); },bang('1'));
ca('nghiem: hai nghiệm cách 10^-8, khoảng chứa nghiệm phải',function(){ return L.nghiem('(x-1)*(x-1.00000001)','x',null,'1.000000005',2); },bang('1.00000001'));
ca('nghiem: hai nghiệm sát nhau, khoảng chứa cả hai, chọn gần x0',function(){ return L.nghiem('(x-1)*(x-1.00000001)','x','1.1',0,3); },bang('1.00000001'));
ca('nghiem: 40 chữ số',function(){ return L.nghiem('x^2-2','x',null,1,2,40); },function(k){ return gan(k,REF.n02,40); });
ca('nghiem: nghiệm đúng bằng 0',function(){ return L.nghiem('sin(x)','x',null,-1,2); },bang('0'));
ca('nghiem: nghiệm bội ba (x-1)^3',function(){ return L.nghiem('(x-1)^3','x',null,0,3); },bang('1'));
ca('nghiem: tan x trên [1,2] chỉ có cực điểm -> null',function(){ return L.nghiem('tan(x)','x',null,1,2); },laNull);
ca('nghiem: 1/x đổi dấu qua cực điểm -> null',function(){ return L.nghiem('1/x','x',null,-1,1); },laNull);
ca('nghiem: x²+1 vô nghiệm thực -> null',function(){ return L.nghiem('x^2+1','x',1); },laNull);
ca('nghiem: khoảng không chứa nghiệm -> null',function(){ return L.nghiem('x^2-2','x',null,2,3); },laNull);

// ================= 4. daoHam =================
ca('daoHam: x^x tại 2',function(){ return L.daoHam('x^x','x',2); },function(k){ return gan(k,REF.d01,30); });
ca('daoHam: sin tại 1',function(){ return L.daoHam('sin(x)','x',1); },function(k){ return gan(k,REF.d02,30); });
ca('daoHam: bậc 2 của exp(x²) tại 1',function(){ return L.daoHam('exp(x^2)','x',1,2); },function(k){ return gan(k,REF.d03,30); });
ca('daoHam: (1-cos x)/x² tại 10^-3 (triệt tiêu)',function(){ return L.daoHam('(1-cos(x))/x^2','x','10^-3'); },function(k){ return gan(k,REF.d04,30); });
ca('daoHam: bậc 5 của ln tại 2 = 3/4',function(){ return L.daoHam('ln(x)','x',2,5); },function(k){ return gan(k,REF.d05,30); });
ca('daoHam: x^x tại 0.001',function(){ return L.daoHam('x^x','x','0.001'); },function(k){ return gan(k,REF.d06,30); });
ca('daoHam: gamma tại 4.5',function(){ return L.daoHam('gamma(x)','x','4.5'); },function(k){ return gan(k,REF.d07,30); });
ca('daoHam: sin(1/x) tại 0.01 (dao động nhanh)',function(){ return L.daoHam('sin(1/x)','x','0.01'); },function(k){ return gan(k,REF.d08,30); });
ca('daoHam: bậc 3 của atan tại 10',function(){ return L.daoHam('atan(x)','x',10,3); },function(k){ return gan(k,REF.d09,30); });
ca('daoHam: (e^x-1-x)/x² tại 10^-6',function(){ return L.daoHam('(e^x-1-x)/x^2','x','10^-6'); },function(k){ return gan(k,REF.d10,30); });
ca('daoHam: đa thức cho kết quả đúng',function(){ return [L.daoHam('x^3','x',2),L.daoHam('x^7','x',1,7)]; },function(k){ return k[0]==='12'&&k[1]==='5040'; });
ca('daoHam: hệ số vô tỉ π·x',function(){ return L.daoHam('pi*x','x',1); },function(k){ return gan(k,REF.t26,30); });
ca('daoHam: đạo hàm bằng 0 (cos tại 0, hằng số, sin²+cos²)',function(){ return [L.daoHam('cos(x)','x',0),L.daoHam('pi','x',3),L.daoHam('sin(x)^2+cos(x)^2','x','0.7')]; },function(k){ return k[0]==='0'&&k[1]==='0'&&k[2]==='0'; });
ca('daoHam: đạo hàm rất nhỏ nhưng khác 0 không bị coi là 0',function(){ return L.daoHam('cos(x)+10^-50*x','x',0); },bang('1e-50'));
ca('daoHam: bậc 2 của x|x| tại 0 không tồn tại -> null',function(){ return L.daoHam('x*abs(x)','x',0,2); },laNull);
ca('daoHam: |x| tại 0 không khả vi -> null',function(){ return L.daoHam('abs(x)','x',0); },laNull);
ca('daoHam: sqrt(x) tại 0 -> null',function(){ return L.daoHam('sqrt(x)','x',0); },laNull);

// ================= 5. tichPhan =================
function tp(f,a,b,cs,han){ return function(){ return L.tichPhan(f,'x',a,b,cs,han); }; }
ca('tichPhan: ∫0^1 ln(1+x)/(1+x²) = π ln2/8',tp('ln(1+x)/(1+x^2)',0,1),function(k){ return k&&k.chuSoTin>=25&&gan(k.s,REF.i01,k.chuSoTin,1.1); });
ca('tichPhan: ∫0^1 ln x·ln(1-x) = 2-π²/6',tp('ln(x)*ln(1-x)',0,1),function(k){ return k&&k.chuSoTin>=25&&gan(k.s,REF.i02,k.chuSoTin,1.1); });
ca('tichPhan: ∫0^1 x^x',tp('x^x',0,1),function(k){ return k&&k.chuSoTin>=25&&gan(k.s,REF.i03,k.chuSoTin,1.1); });
ca('tichPhan: elliptic K, k = sin 89.5° (>= 15 chữ số)',tp('1/sqrt((1-x^2)*(1-sin(89.5*pi/180)^2*x^2))',0,1),function(k){ return k&&k.chuSoTin>=15&&gan(k.s,REF.i04,k.chuSoTin,1.1); });
ca('tichPhan: ∫0^π sin(x)/x = Si(π)',tp('sin(x)/x',0,'pi'),function(k){ return k&&k.chuSoTin>=25&&gan(k.s,REF.i05,k.chuSoTin,1.1); });
ca('tichPhan: ∫0^inf exp(-x²) = √π/2',tp('exp(-x^2)',0,'inf'),function(k){ return k&&k.chuSoTin>=25&&gan(k.s,REF.i06,k.chuSoTin,1.1); });
ca('tichPhan: ∫-inf^inf exp(-x²) = √π',tp('exp(-x^2)','-inf','inf'),function(k){ return k&&gan(k.s,REF.i07,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫0^1 1/sqrt(1-x²) = π/2 (kỳ dị đầu mút)',tp('1/sqrt(1-x^2)',0,1),function(k){ return k&&gan(k.s,REF.i08,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫-inf^inf 1/(1+x⁴) = π/√2',tp('1/(1+x^4)','-inf','inf'),function(k){ return k&&gan(k.s,REF.i09,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫0^inf x/(e^x-1) = π²/6',tp('x/(exp(x)-1)',0,'inf'),function(k){ return k&&gan(k.s,REF.i10,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫0^(π/2) ln(sin x) = -π ln2/2',tp('ln(sin(x))',0,'pi/2'),function(k){ return k&&gan(k.s,REF.i11,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫0^1 atan(x)/x = Catalan',tp('atan(x)/x',0,1),function(k){ return k&&gan(k.s,REF.i12,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫-inf^1 exp(-x²/2)',tp('exp(-x^2/2)','-inf',1),function(k){ return k&&gan(k.s,REF.i13,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫2^3 1/ln x',tp('1/ln(x)',2,3),function(k){ return k&&gan(k.s,REF.i14,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫0^3 e^x cos(10x)',tp('exp(x)*cos(10x)',0,3),function(k){ return k&&gan(k.s,REF.i15,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫-1^1 sin(x)/x (điểm giữa 0/0, tự tách)',tp('sin(x)/x',-1,1),function(k){ return k&&gan(k.s,REF.i16,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫0^inf e^-x/√x = √π',tp('exp(-x)/sqrt(x)',0,'inf'),function(k){ return k&&gan(k.s,REF.i17,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: ∫0^1 x^-0.9 = 10 (kỳ dị mạnh tại 0)',tp('x^(-0.9)',0,1),function(k){ return k&&gan(k.s,REF.i18,k.chuSoTin,1.1)&&k.chuSoTin>=25; });
ca('tichPhan: đảo cận đổi dấu, đa thức',tp('x^2',3,0),function(k){ return k&&k.s==='-9'; });
ca('tichPhan: đỉnh nhọn 1/(x²+10^-6): số chữ số tin được phải trung thực',tp('1/(x^2+10^-6)',-1,1,30,2500),function(k){ return k===null||(k.chuSoTin<30&&gan(k.s,REF.i19,k.chuSoTin,1.1)); });
ca('tichPhan: ∫0^1 1/x phân kỳ -> null',tp('1/x',0,1),laNull);
ca('tichPhan: ∫0^1 1/x² phân kỳ -> null',tp('1/x^2',0,1),laNull);
ca('tichPhan: ∫0^inf sin(x)/x dao động (không hội tụ số) -> null',tp('sin(x)/x',0,'inf',20,2000),laNull);

// ================= 6. gioiHan =================
function gh(f,x0,cs){ return function(){ return L.gioiHan(f,'x',x0,cs); }; }
ca('gioiHan: ((1+x)^(1/x)-e+ex/2)/x² -> 11e/24',gh('((1+x)^(1/x)-e+e*x/2)/x^2',0),function(k){ return k&&k.chuSoTin>=20&&k.haiPhiaKhop===true&&gan(k.s,REF.g01,k.chuSoTin,1.1); });
ca('gioiHan: (tan x - sin x)/x³ -> 1/2',gh('(tan(x)-sin(x))/x^3',0),function(k){ return k&&k.chuSoTin>=20&&k.haiPhiaKhop&&gan(k.s,'0.5',k.chuSoTin,1.1); });
ca('gioiHan: (e^x-1-x-x²/2-x³/6)/x⁴ -> 1/24',gh('(e^x-1-x-x^2/2-x^3/6)/x^4',0),function(k){ return k&&k.chuSoTin>=20&&k.haiPhiaKhop&&gan(k.s,'0.041666666666666666666666666666666666666666',k.chuSoTin,1.1); });
ca('gioiHan: (1+1/x)^x tại inf -> e',gh('(1+1/x)^x','inf'),function(k){ return k&&k.chuSoTin>=20&&gan(k.s,'2.71828182845904523536028747135266249775724709',k.chuSoTin,1.1); });
ca('gioiHan: x(sqrt(x²+1)-x) tại inf -> 1/2',gh('x*(sqrt(x^2+1)-x)','inf'),function(k){ return k&&k.chuSoTin>=20&&gan(k.s,'0.5',k.chuSoTin,1.1); });
ca('gioiHan: (1+2/x)^(3x) -> e^6',gh('(1+2/x)^(3x)','inf'),function(k){ return k&&k.chuSoTin>=20&&gan(k.s,REF.g02,k.chuSoTin,1.1); });
ca('gioiHan: gamma(x)-1/x -> -γ',gh('gamma(x)-1/x',0),function(k){ return k&&k.chuSoTin>=20&&k.haiPhiaKhop&&gan(k.s,REF.g03,k.chuSoTin,1.1); });
ca('gioiHan: (2^x-1)/x -> ln 2, 30 chữ số',gh('(2^x-1)/x',0,30),function(k){ return k&&k.chuSoTin===30&&gan(k.s,REF.g04,30,1.1); });
ca('gioiHan: cos(x)^(1/x²) -> e^(-1/2)',gh('cos(x)^(1/x^2)',0),function(k){ return k&&k.chuSoTin>=20&&gan(k.s,REF.g05,k.chuSoTin,1.1); });
ca('gioiHan: atan x tại -inf -> -π/2',gh('atan(x)','-inf'),function(k){ return k&&k.chuSoTin>=20&&gan(k.s,'-'+REF.g06,k.chuSoTin,1.1); });
ca('gioiHan: x^x tại 0 chỉ có phía phải',gh('x^x',0),function(k){ return k&&k.s==='1'&&k.haiPhiaKhop===false&&k.trai===null; });
ca('gioiHan: x·sin x -> 0',gh('x*sin(x)',0),function(k){ return k&&k.s==='0'&&k.haiPhiaKhop===true; });
ca('gioiHan: giới hạn khác 0 rất nhỏ (x+10^-40) không bị coi là 0',gh('x+10^-40',0),function(k){ return k&&k.s==='1e-40'; });
ca('gioiHan: |x|/x hai phía khác nhau',gh('abs(x)/x',0),function(k){ return k&&k.s===null&&k.haiPhiaKhop===false&&k.phai==='1'&&k.trai==='-1'; });
ca('gioiHan: 1/x tại 0 -> null',gh('1/x',0),laNull);
ca('gioiHan: sin(1/x) tại 0 -> null',gh('sin(1/x)',0),laNull);
ca('gioiHan: sin x tại inf -> null',gh('sin(x)','inf'),laNull);
ca('gioiHan: 1/ln x tại inf hội tụ quá chậm -> null',gh('1/ln(x)','inf'),laNull);

// ================= 7. nghiemDaThuc / nghiemPhuc =================
ca('nghiemDaThuc: x²-2',function(){ return L.nghiemDaThuc([1,0,-2]); },function(k){ return k.length===2&&gan(k[0].x,'-'+REF.p04,30)&&gan(k[1].x,REF.p04,30)&&k[0].boi===1; });
ca('nghiemDaThuc: hai nghiệm cách 10^-8',function(){ return L.nghiemDaThuc(['1','-2.00000001','1.00000001']); },function(k){ return k.length===2&&k[0].x==='1'&&k[1].x==='1.00000001'; });
ca('nghiemDaThuc: bội (x-1)²(x-2)',function(){ return L.nghiemDaThuc([1,-4,5,-2]); },function(k){ return k.length===2&&k[0].x==='1'&&k[0].boi===2&&k[1].x==='2'&&k[1].boi===1; });
ca('nghiemDaThuc: Wilkinson bậc 20',function(){ let p=[1n]; for(let k=1;k<=20;k++){ const q=new Array(p.length+1).fill(0n); for(let i=0;i<p.length;i++){ q[i]+=p[i]; q[i+1]-=p[i]*BigInt(k); } p=q; } return L.nghiemDaThuc(p.map(String)); },function(k){ return k.length===20&&k.every(function(o,i){ return o.x===String(i+1)&&o.boi===1; }); });
ca('nghiemDaThuc: x⁵-x-1',function(){ return L.nghiemDaThuc([1,0,0,0,-1,-1]); },function(k){ return k.length===1&&gan(k[0].x,REF.p01,30); });
ca('nghiemDaThuc: hệ số phân số "p/q"',function(){ return L.nghiemDaThuc(['1/3','-1/2','0','1/7']); },function(k){ return k.length===3&&gan(k[0].x,REF.p02_0,30)&&gan(k[1].x,REF.p02_1,30)&&gan(k[2].x,REF.p02_2,30); });
ca('nghiemDaThuc: x³(x²-2)² (bội 3 tại 0, bội 2 vô tỉ)',function(){ return L.nghiemDaThuc([1,0,-4,0,4,0,0,0]); },function(k){ return k.length===3&&k[1].x==='0'&&k[1].boi===3&&k[0].boi===2&&gan(k[2].x,REF.p04,30); });
ca('nghiemDaThuc: x²-3x+1, 60 chữ số',function(){ return L.nghiemDaThuc([1,-3,1],60); },function(k){ return k.length===2&&gan(k[0].x,REF.p05a,48)&&gan(k[1].x,REF.p05b,48); });
ca('nghiemDaThuc: x⁷-3x⁶+1',function(){ return L.nghiemDaThuc([1,-3,0,0,0,0,0,1]); },function(k){ return k.length===REF.p06.length&&k.every(function(o,i){ return gan(o.x,REF.p06[i],30); }); });
ca('nghiemDaThuc: (x-1/3)(x-1/3-10^-12) hữu tỉ sát nhau',function(){ return L.nghiemDaThuc(['1','-2/3-1/1000000000000'.replace('-2/3-1/1000000000000','-2000000000003/3000000000000'),'1000000000003/9000000000000']); },function(k){ return k.length===2&&gan(k[0].x,'0.33333333333333333333333333333333333333',30)&&gan(k[1].x,'0.33333333333433333333333333333333333333',30); });
ca('nghiemDaThuc: x²+1 không có nghiệm thực -> []',function(){ return L.nghiemDaThuc([1,0,1]); },function(k){ return Array.isArray(k)&&k.length===0; });
ca('nghiemDaThuc: đa thức 0 -> null',function(){ return L.nghiemDaThuc([0,0]); },laNull);
ca('nghiemDaThuc: hệ số hỏng -> null',function(){ return L.nghiemDaThuc(['1','abc']); },laNull);
ca('nghiemPhuc: x²+1',function(){ return L.nghiemPhuc([1,0,1]); },function(k){ return k.length===2&&k[0].re==='0'&&k[0].im==='-1'&&k[1].im==='1'; });
ca('nghiemPhuc: x⁵-x-1 (5 nghiệm, 1 thực)',function(){ return L.nghiemPhuc([1,0,0,0,-1,-1]); },function(k){ return k.length===5&&[0,1,2,3,4].every(function(j){ return ganPhuc(k[j],REF['p03_'+j],30); })&&k[4].im==='0'; });
ca('nghiemPhuc: (x²+1)²(x-2) có bội',function(){ return L.nghiemPhuc([1,-2,2,-4,1,-2]); },function(k){ return k.length===3&&k[0].boi===2&&k[1].boi===2&&k[2].re==='2'&&k[2].boi===1&&k[0].im==='-1'; });

// ================= 8. doLechChuan =================
ca('doLechChuan: số lớn sát nhau (tổng thể)',function(){ return L.doLechChuan(['123456789012.42','123456789012.43','123456789012.44']); },function(k){ return gan(k,REF.k01,30); });
ca('doLechChuan: số lớn sát nhau (mẫu) = 0.01',function(){ return L.doLechChuan(['123456789012.42','123456789012.43','123456789012.44'],true); },bang('0.01'));
ca('doLechChuan: mẫu, kết quả vô tỉ',function(){ return L.doLechChuan([2,4,4,4,5,5,7,9],true); },function(k){ return gan(k,REF.k03,30); });
ca('doLechChuan: tổng thể = 2 đúng',function(){ return L.doLechChuan([2,4,4,4,5,5,7,9]); },bang('2'));
ca('doLechChuan: phân số và thập phân lẫn lộn',function(){ return L.doLechChuan(['1/3','0.5','2/7',4]); },function(k){ return gan(k,REF.k04,30); });
ca('doLechChuan: một phần tử, mẫu -> null',function(){ return L.doLechChuan([5],true); },laNull);
ca('doLechChuan: rỗng -> null',function(){ return L.doLechChuan([]); },laNull);

// ================= Báo cáo =================
console.log('so-cao.test.js: '+dat+'/'+tongCa+' ca đạt');
if(cham.length){
  console.log('Ca chạy từ 250 ms trở lên:');
  cham.sort(function(a,b){ return b[1]-a[1]; }).forEach(function(c){ console.log('  '+String(c[1]).padStart(5)+' ms  '+c[0]); });
}
if(truot.length){
  console.log('CA TRƯỢT:');
  truot.forEach(function(t){ console.log('  '+t); });
  process.exit(1);
}
