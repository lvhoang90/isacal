/* Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later */
/* ISA Calculator, máy CASIO fx-9860GIII (G9). Tách khỏi tệp chính ngày 10/12/2026 để trang mở nhẹ hơn; nạp lười qua MOD.load.
   Dùng chung phạm vi toàn cục với tệp chính (S, $, render, ...). */
/* CASIO fx-9860GIII, bước 1 (09/12/2026): module riêng, không sửa lõi tính các máy khác.
   Nguồn: fx-9860GIII Software User's Guide (Casio, bản trên education.casio.co.uk, xem 09/12/2026):
   - Key Table trang 1-1 (nhãn phím chính, SHIFT vàng, ALPHA đỏ);
   - trang 1-4: màn hình chữ 21 cột × 8 dòng, dòng cuối là menu phím F; màn hình đồ thị 127 × 63 điểm;
   - trang 1-31: Xdot = (Xmax − Xmin)/126; trang 2-x: Norm 1 đổi sang dạng mũ khi |x| < 0,01 hoặc |x| ≥ 10^10, hiện tối đa 10 chữ số;
   - chương 5: GRAPH (SEL, DEL, TYPE, STYL, DRAW; SHIFT F1 TRCE, F2 ZOOM: BOX FACT IN OUT AUTO, ORIG; SHIFT F3 V-WIN: INIT TRIG STD; SHIFT F6 G↔T),
     TABLE (SEL, DEL, TYPE, STYL, SET, TABL; bảng: G·CON, G·PLT; Start, End, Step; ô tối đa 6 ký tự).
   Chưa xác minh (ghi rõ để sửa khi có máy thật): số/chữ ở góc từng biểu tượng menu chính; giá trị mặc định Start/End/Step (đang để 1, 5, 1);
   giá trị V-Window INIT (−6,3; 6,3; 1; −3,1; 3,1; 1, suy từ Xdot 0,1 với 126 điểm), TRIG, STD; đơn vị góc mặc định (đang Rad);
   hệ số zoom (đang 2); nhãn F5 của danh sách GRAPH; nhãn SHIFT của phím "," và "→" (biểu tượng trên HDSD không đọc rõ).
   RUN-MAT ở bước 1 chỉ có kiểu nhập, hiện một dòng (Linear), chưa có hiển thị tự nhiên (Math), chưa có ma trận, danh sách.
   Bước 2 (09/12/2026): G-Solv và Zoom theo HDSD tr. 5-5, 5-31 đến 5-33; tên lỗi theo Error Message Table (Ma ERROR, Non-Real ERROR).
   Chưa xác minh ở bước 2: chữ "Not Found" khi không có nghiệm; cách vẽ con trỏ chọn đồ thị; Zoom RND (chưa làm, để trống nhãn); (−8)^(1⌟3) = −2.
   Bước 3 (09/12/2026): Math I/O (tr. 1-12 đến 1-14; dạng căn, π tr. 2-4, 2-5), TYPE đồ thị (tr. 5-6), EQUA (chương 4), STAT (chương 6; Q1, Q3 kiểu Std tr. 6-6).
   Chưa làm ở bước 3: TABLE chỉ lấy hàm Y=.
   Bước 6 (09/12/2026): STAT TEST, INTR, DIST theo HDSD tr. 6-23 đến 6-57; thứ tự ô nhập theo cú pháp lệnh tr. 8-32 đến 8-37.    Bước 28 (09/12/2026): dY/dX khi Trace đặt căn phải trên dòng X, Y theo hình tr. 5-31; bảng số đặt tiêu đề cột đạo hàm Y'1 và hiện dy/dx ở góc trên khi con trỏ ở cột đạo hàm (hình tr. 5-18); Trace đồ thị cực hiện dr/dθ, đồ thị tham số hiện dY/dX = (dY/dT)/(dX/dT).
   Chưa xác minh ở bước 28: HDSD không có hình Trace đạo hàm cho đồ thị cực, tham số (nhãn dr/dθ, vị trí dòng là của em); dr/dθ tính theo đơn vị góc đang đặt; dòng dy/dx đè lên tiêu đề cột X vì màn hình giả lập chưa tách dòng tiêu đề.
   Bước 27 (09/12/2026): SETUP thêm Derivative (mặc định Off) và Coord (mặc định On) ở GRAPH, TABLE, RECUR (tr. 1-31); Coord Off thì Trace, con trỏ không hiện tọa độ (tr. 5-30); Derivative On thì Trace đồ thị Y= hiện dY/dX (tr. 5-30) và bảng số TABLE thêm cột đạo hàm Y1', Y2'… sau mỗi cột Y (tr. 5-22); màn hình SETUP cuộn khi quá 7 dòng.
   Chưa xác minh ở bước 27: chỗ hiện dY/dX trên màn hình Trace; tiêu đề cột đạo hàm trong bảng (HDSD chỉ ghi dòng trên cùng hiện dy/dx khi con trỏ ở ô đạo hàm, chưa làm); đạo hàm tính bằng sai phân trung tâm, làm tròn 10 chữ số; đồ thị cực, tham số chưa hiện đạo hàm.
   Bước 26 (09/12/2026): SETUP thêm Grid (mặc định Off) và Axes (mặc định On) ở GRAPH, TABLE, RECUR (tr. 1-31); Grid On chấm tại các bội của Xscale, Yscale; Axes Off bỏ trục và nhãn (tr. 5-9); TVM không có hai dòng này vì đồ thị TVM luôn tắt Grid, Axes (tr. 7-1).
   Chưa xác minh ở bước 26: Grid có hiện khi số chấm quá dày (đang bỏ khi quá 127 cột hoặc 63 dòng); TVM SETUP có hiện dòng Grid, Axes hay không.
   Bước 25 (09/12/2026): SETUP thêm Label On/Off (tr. 1-31) ở GRAPH, TABLE, RECUR, TVM; Label On thì đồ thị GRAPH, WEB ghi X, Y cạnh trục (tr. 5-9), đồ thị TVM ghi CASH cho trục đứng, TIME cho trục ngang (tr. 7-1).
   Chưa xác minh ở bước 25: vị trí, cỡ chữ và chữ hoa hay thường của nhãn; mục Label có ở SETUP của STAT, CONICS, DYNA hay không.
   Bước 24 (09/12/2026): màn hình ListAns (tr. 1-18, hình ở tr. 2-25): chế độ Line mọi kết quả List mở ListAns, chế độ Math chỉ List quá 20 phần tử (dòng kết quả ghi ListAns); tiêu đề Ans, cột đánh số, ▲▼ cuộn, giá trị ô chọn ở góc dưới phải, EXIT về RUN·MAT.
   Chưa xác minh ở bước 24: dòng lịch sử ở chế độ Line sau khi thoát ListAns (đang ghi {…}); khung ngoặc vuông hai bên cột (đang dùng khung lưới như MatAns).
   Bước 23 (09/12/2026): các chỗ chọn số List (SETUP Resid List, STAT SET, dòng List của biểu mẫu TEST, INTR…, ô Csh và F6 LIST của TVM) dùng chung hộp "List No: 1 to 26": gõ 1 hoặc 2 chữ số rồi EXE; số ngoài 1 đến 26 bị xóa để gõ lại; nút LIST trên thanh phím mở hộp này.
   Chưa xác minh ở bước 23: hình dạng hộp hỏi và cách máy thật báo khi gõ số ngoài 1 đến 26; bấm thẳng phím số trên dòng List có mở hộp như vậy không.
   Bước 22 (09/12/2026): đồ thị TVM (GRPH, có từ bước 12) thêm con trỏ nhấp nháy ở đầu cột đang Trace (SHIFT F1, ◀▶) (tr. 7-2, 7-6); đã thử lại CASH đủ NPV, IRR, PBP, NFV, GRPH, Trace.
   Chưa xác minh ở bước 22: dòng chữ khi Trace trên đồ thị CASH (đang hiện CFk=giá trị); nhãn CASH, TIME khi Label On (máy giả lập chưa có mục Label).
   Bước 21 (09/12/2026): List→Mat(List a, List b, …) ở OPTN > LIST > L→M, mỗi List thành một cột, kết quả vào MatAns (tr. 3-6); List 1 đến 26 trong RUN·MAT, chương trình và bảng List của STAT (cuộn ngang tới LIST 26).
   Chưa xác minh ở bước 21: các hộp hỏi số List bằng một phím số (Resid List, TVM F6 LIST, thiết lập STAT) vẫn chỉ nhận List 1 đến 6; tiêu đề cột LIST 10 trở đi trên bảng STAT hơi sát nhau.
   Bước 20 (09/12/2026): TVM CASH thêm F5 'LIST (mở bảng List để nhập dòng tiền, EXIT về Cash Flow) và F6 LIST (chọn List cho Csh, hỏi List No: 1 to 6) (tr. 7-6).
   Chưa xác minh ở bước 20: hình dạng bảng List mở từ TVM (đang dùng bảng List của STAT, thanh phím để trống); lời hỏi khi bấm F6 LIST.
   Bước 19 (09/12/2026): Seq(biểu thức, biến, đầu, cuối, bước) → ListAns (tr. 3-7); Fill(v, List n); n→Dim List k tạo n số 0 (tr. 3-6); % (tr. 3-9); Median(List dữ liệu, List tần số) (tr. 3-8); SortA(, SortD( tối đa 6 List liên kết, dùng ở RUN·MAT và trong chương trình (tr. 8-50), soạn chương trình F4 MENU > LIST > Srt-A, Srt-D; STAT ▷ TOOL > SRT·A, SRT·D với lời hỏi How Many Lists?, Select List (tr. 3-4, 3-5).
   Chưa xác minh ở bước 19: kết quả hiện ra sau Fill, SortA, SortD (đang hiện List sau khi đổi); lời hỏi List thứ ba trở đi (Third, Fourth…); các mục khác của F4 MENU trong trình soạn (STAT, MAT, GRPH…) chưa làm; Seq bước sai chiều báo Range ERROR.
   Bước 18 (09/12/2026): List trong RUN·MAT (HDSD chương 3): nhập {…}, phép tính trên List n, List Ans; gán →List n, →List n[i]; OPTN > LIST: List, Dim, Min, Max, Mean, Median, Augment, Sum, Prod, Cuml, ΔList.
   Chưa xác minh ở bước 18: Sum, Prod, Cuml, ΔList, Dim chỉ áp vào List n đứng ngay sau (theo cách máy thật nhận đối số không ngoặc); lỗi khi gán List vượt số dòng.
   Bước 17 (09/12/2026): RECUR SETUP Σ Display On/Off (tr. 1-31): bảng số thêm cột Σaₙ, Σbₙ, Σcₙ xen sau từng dãy (tr. 5-24); G·CON, G·PLT vẽ được cột Σ; PHAS khi Σ On: hai dãy chọn an hoặc Σan, ba dãy chọn a·b, b·c, a·c, Σa·b, Σb·c, Σa·c (tr. 5-26). Trace (SHIFT F1) trên WEB: con trỏ chạy trên y = f(x), ◀▶ di chuyển, ▲▼ đổi dãy.
   Chưa xác minh ở bước 17: tên dòng SETUP (HDSD bản chữ chỉ ghi "Display"); Σ cộng dồn từ dòng n = Start; tiêu đề cột Σan; Trace trên WEB (HDSD không mô tả riêng).
   Bước 16 (09/12/2026): PRGM SRC ở danh sách (tìm tên theo chữ đầu, không có thì Not Found; tr. 8-5) và trong trình soạn (tìm từ vị trí con trỏ, EXE hoặc F1 tìm tiếp; tr. 8-4, 8-5); List trong chương trình: List 1 đến List 6 của STAT, {…}, List n[i], gán → List n, → List n[i] (i tới độ dài + 1), ClrList.
   Chưa làm ở bước 16: List Ans, List 7 trở lên, ?→List, List trong RUN·MAT; hàm List như Sum, Dim, Seq trong chương trình.
   Chưa xác minh ở bước 16: chữ "Search For Program", "Search For Text" và vị trí ô tìm; cách hiện danh sách khi ◢ hoặc hết chương trình (ở đây {1,2,3}); List n[i] vượt độ dài báo Ma ERROR (máy thật có thể báo lỗi khác); gán List n[độ dài + 1] để nối thêm phần tử.
   Bước 15 (09/12/2026): RECUR PHAS (đồ thị pha từ hai dãy, ba dãy thì chọn a·b, b·c, a·c; tr. 5-25, 5-26), WEB (y = f(x) với aₙ₊₁ = y, aₙ = x, đường y = x, mỗi EXE thêm một đoạn, ▲▼ chọn dãy; tr. 5-27), SET thêm anStr, bnStr, cnStr, màn hình SET cuộn được.
   Chưa làm ở bước 15: chọn kiểu nét cho WEB.
   Chưa xác minh ở bước 15: điểm bắt đầu của WEB là (anStr, 0) và thứ tự đoạn đứng rồi ngang; giá trị mặc định anStr = 0; PHAS vẽ nối hay chấm theo Draw Type; khi vẽ y = f(x) của WEB, n lấy bằng Start; nhãn aₙ₊₁ ở góc trên; vị trí PHAS F3, WEB F4 (theo HDSD).
   Bước 14 (09/12/2026): PRGM Menu (2 đến 9 mục, sai số mục báo Argument ERROR; tr. 8-15), Getkey (mã phím theo hình bàn phím tr. 8-18; khi chương trình đang chạy, phím bấm chỉ ghi mã, AC vẫn dừng), REN đổi tên, trùng tên báo Already Exists (tr. 8-6).
   Chưa xác minh ở bước 14: màn hình Menu (tiêu đề dòng đầu, mục đánh số 1:, chọn bằng phím số hoặc mũi tên rồi EXE); Getkey đặt lại 0 sau mỗi lần đọc; vị trí REN ở F2 trang hai.
   Bước 13 (09/12/2026): PRGM theo HDSD chương 8 (tr. 8-1 đến 8-20): danh sách chương trình (EXE, EDIT, NEW, DEL, DEL·A), đặt tên 8 ký tự, trình soạn tuyến tính (TOP, BTM, menu SHIFT VARS: COM, CTL, JUMP, ?, ◢, CLR Text, REL, I/O Locate, :), bộ chạy lệnh; lỗi Go ERROR, Nesting ERROR; AC dừng chương trình (Break). Đã thử ví dụ OCTA tr. 8-1.
   Chưa làm ở bước 13: SV·AS, LOAD, BASE, mật khẩu, CHAR, A↔a, MENU trong trình soạn; Send/Receive, DISP, ClrGraph/ClrList/ClrMat/ClrVct, STR; gán vào Mat bằng →; Prog "..." từ RUN·MAT; chú thích '.
   Chưa xác minh ở bước 13: bố cục màn hình danh sách, đặt tên, trình soạn (dòng ====TÊN====, ký hiệu xuống dòng không hiện); vị trí nhãn F trong các trang menu PRGM; số byte bên phải tên chương trình (chưa hiện); cách hiện dấu ? và dòng nhập; chữ "- Disp -"; NEW trùng tên báo Already Exists (HDSD chỉ nêu cho REN); lệnh Prog trong vòng lặp (HDSD tr. 8-13 ghi là thoát vòng lặp, ở đây giữ vòng lặp); Locate ngoài phạm vi báo Ma ERROR; kết thúc chương trình không hiện Done.
   Bước 12 (09/12/2026): TVM DEPR (SL, FP, I% của FP, SYD, DB, bảng TABL; tr. 7-12, 7-13), BOND (PRC, INT, CST, YLD, MEMO; Periods/YR. Annu/Semi; tr. 7-14, 7-15), GRPH và Trace cho SMPL, CMPD, CASH, AMT, DEPR, BOND (tr. 7-2).
   Chưa xác minh ở bước 12: hình dạng đồ thị TVM (ở đây vẽ sơ đồ dòng tiền dạng cột) và giá trị Trace hiện ra; vị trí phím TABL, MEMO, GRPH; công thức I% của FP (ở đây (1-(FV/PV)^(1/n))×100); số ngày D của kỳ trả lãi ở chế độ 365 (ở đây số ngày thực giữa hai kỳ); cách lùi ngày trả lãi khi ngày đáo hạn là cuối tháng.
   Bước 11 (09/12/2026): RECUR (HDSD tr. 5-23 đến 5-25): nhập công thức, TYPE, n.aₙ, SET, TABL, vẽ G·CON, G·PLT; TVM (tr. 7-1 đến 7-11): SMPL, CMPD, CASH, AMT, CNVT, COST, DAYS, SETUP Payment BGN/END, Date Mode 365/360.
   Chưa làm ở bước 11: RECUR: tổng Σaₙ (Display On), vẽ nhiều dãy cùng lúc (ở đây vẽ dãy ở cột đang chọn); TVM: 'LIST.
   Chưa xác minh ở bước 11: màn hình đầu TVM (Financial 1, 2); cách hiện kết quả TVM; nhãn phím n.aₙ theo từng kiểu; kiểu công thức dùng chung cho a, b, c; dòng SET khi có nhiều dãy; mặc định P/Y, C/Y = 12.
   Bước 10 (09/12/2026): Resid List trong SETUP khi mở từ STAT (tr. 1-29, 6-14), lưu phần dư sau mọi hồi quy và LinearReg tTest (tr. 6-29); CNTRB của χ² GOF (tr. 6-30).
   Chưa xác minh ở bước 10: vị trí dòng Resid List trên màn hình SETUP và hộp nhập số list; dòng CNTRB trên màn hình kết quả GOF; phần dư Sin, Logistic phụ thuộc hệ số máy giả lập tìm được.
   Bước 9 (09/12/2026): Save Res cho TEST, INTR, ANOVA (tr. 6-25 đến 6-36); DIST với Data: List cho mọi phân phối, kết quả dạng list (tr. 6-40 đến 6-51).
   Chưa xác minh ở bước 9: máy giả lập chỉ có List 1 đến 6 nên Save Res chỉ chọn List 1 đến 6 (ANOVA từ List 1 đến 2); thứ tự giá trị Save Res lưu vào list; dòng nào có Save Res; tên dòng khi Data: List (Lower, Upper của C.D đều là list); màn hình kết quả dạng list; cột F, p của ANOVA bỏ ô trống của dòng ERR.
   Bước 8 (09/12/2026): R·OP trong ô ma trận (Swap, ×Rw, ×Rw+, Rw+; tr. 2-41, 2-42); vector Vct A đến Vct Z, VctAns, lệnh Vct, DotP, CrossP, Angle, UnitV, Norm (tr. 2-52 đến 2-56).
   Chưa xác minh ở bước 8: nhãn phím F6 chuyển trình soạn ma trận, vector (ở đây ghi M⇔V); khung nhập tham số R·OP; Norm của ma trận tính theo chuẩn Frobenius.
   Bước 7 (09/12/2026): ANOVA (tr. 6-32 đến 6-36), DRAW cho kiểm định Z, t, χ², F và phân phối P.D, C.D, P-CAL (tr. 6-24 đến 6-31, 6-40, 6-41), đồ thị tương tác ANOVA hai nhân tố có Trace.
   Chưa xác minh ở bước 7: vùng hiển thị (V-Window) máy thật tự chọn cho từng đồ thị; cách tô vùng p của kiểm định F hai phía; chữ hiện trên đồ thị P.D, C.D; ANOVA hai nhân tố khi số lần lặp mỗi ô không bằng nhau (ở đây báo Ma ERROR).
   Chưa xác minh ở bước 6: giá trị mặc định của các ô; nhãn thanh phím của GEO, H.GEO; cách hiện dòng điều kiện; số chữ số hiện ở kết quả.
   Bước 5 (09/12/2026): ma trận theo HDSD tr. 1-13, 1-18, 2-38 đến 2-51. Chưa làm: R·OP, EDIT, CSV, M→L, vector, m×n, ma trận số phức.
   Chưa xác minh ở bước 5: cách máy thật trình bày Ref (ở đây khử Gauss có chọn trụ lớn nhất, đưa trụ về 1); thông báo lỗi khi gọi ma trận chưa tạo; dòng kết quả ở chế độ Line sau phép tính ma trận; Fill hiện gì sau khi chạy.
   Bước 4 (09/12/2026): Trace cho r=, Parm, X= (tr. 5-46); d²/dx², Σ(, hỗn số (tr. 1-12 đến 1-14); hồi quy Med-Med, Sin, Lgst (tr. 6-12 đến 6-14); thanh REG 3 trang theo tr. 6-17.
   Chưa xác minh ở bước 4: cách chia 3 nhóm của Med-Med; thuật toán lặp của Sin, Lgst trên máy thật (ở đây dùng Levenberg-Marquardt); cách hiện θ, r, T khi Trace; thứ tự ô của Σ(. */
const G9=(()=>{
  const W=128,H=64,DS=3,P=new Uint8Array(W*H);let cv=null,cx=null,blinkOn=true,timer=0,mp=null,bound=false;
  const on=()=>typeof S!=='undefined'&&S.model&&S.model.id==='c9860g3';
  /* ---------- trạng thái ---------- */
  const st={app:'menu',sel:0,shift:false,alpha:false,alock:false,off:false,pop:null,
    run:{ed:null,hist:[],rec:-1},angle:'Rad',draw:'Con',vars:{},ans:0,
    fns:Array.from({length:20},()=>({t:[],on:true})),
    gl:{row:0,top:0,ed:null},tl:{row:0,top:0,ed:null},
    vw:{xmin:-6.3,xmax:6.3,xscl:1,ymin:-3.1,ymax:3.1,yscl:1},vw0:null,
    gv:{trace:null,zm:0,fi:0,pts:null,back:'graph'},vwin:{row:0,top:0,ed:null,back:'graph'},
    tset:{row:0,ed:null},tr:{start:1,end:5,step:1},zf:{x:2,y:2},zfs:{row:0,ed:null,back:'gview'},vwPrev:[],tv:{r:0,c:0,top:0,left:0,rows:[],fx:[]},su:{row:0,back:'menu'}};
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(c=>st.vars[c]=0);st.vars.r=0;st.vars.theta=0;
  /* ---------- menu chính: thứ tự biểu tượng theo HDSD trang 1-2, 1-3; số/chữ góc biểu tượng chưa xác minh ---------- */
  const APPS=[['RUN·MAT','run'],['STAT'],['e·ACT'],['S·SHT'],['GRAPH','graph'],['DYNA'],['TABLE','table'],['RECUR'],['CONICS'],['EQUA'],['PRGM'],['TVM'],['E-CON3'],['LINK'],['MEMORY'],['SYSTEM'],['PYTHON'],['DIST']];
  const AKEY='123456789ABCDEFGHI';
  /* ---------- phông điểm: vẽ chữ lớn rồi lấy mẫu xuống lưới điểm ---------- */
  const FC={};
  /* chữ nhỏ 3×5 điểm vẽ tay (nhãn menu F, biểu tượng menu, ô bảng) */
  const F35={'A':'010101111101101','B':'110101110101110','C':'011100100100011','D':'110101101101110','E':'111100110100111','F':'111100110100100','G':'011100101101011','H':'101101111101101','I':'111010010010111','J':'001001001101010','K':'101101110101101','L':'100100100100111','M':'101111111101101','N':'110101101101101','O':'010101101101010','P':'110101110100100','Q':'010101101110011','R':'110101110101101','S':'011100010001110','T':'111010010010010','U':'101101101101111','V':'101101101101010','W':'101101111111101','X':'101101010101101','Y':'101101010010010','Z':'111001010100111','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001110','-':'000000111000000','.':'000000000000010','·':'000000010000000','e':'000010111100011','▷':'100110111110100','=':'000111000111000','+':'000010111010000','?':'110001010000010',':':'000010000010000','':'000000000000000'};F35['ᴇ']=F35.E;F35['⁻']=F35['-'];
  /* chữ thường 5×7 điểm vẽ tay kiểu màn hình ma trận điểm (09/12/2026): thay cách ép phông Consolas xuống 5×7 làm chữ méo, khó đọc.
     Mỗi ký tự 7 dòng, mỗi dòng 5 bit ghi bằng một chữ số cơ số 32. Hình từng chữ là của em vẽ, chưa đối chiếu điểm-điểm với máy thật. */
  const F57={" ":"0000000","!":"4444404","\"":"aaa0000","#":"aavavaa","$":"4fke5u4","%":"op248j3","&":"cik8lid","'":"4480000","(":"2488842",")":"8422248","*":"04lel40","+":"044v440",",":"0000c48","-":"000v000",".":"00000cc","/":"01248g0","0":"ehjlphe","1":"4c4444e","2":"eh1248v","3":"v2421he","4":"26aiv22","5":"vgu11he","6":"68guhhe","7":"v124888","8":"ehhehhe","9":"ehhf12c",":":"0cc0cc0",";":"0cc0c48","<":"248g842","=":"00v0v00",">":"8421248","?":"eh12404","@":"eh1dlle","A":"ehhvhhh","B":"uhhuhhu","C":"ehggghe","D":"sihhhis","E":"vgguggv","F":"vgguggg","G":"ehgnhhf","H":"hhhvhhh","I":"e44444e","J":"72222ic","K":"hikokih","L":"ggggggv","M":"hrllhhh","N":"hhpljhh","O":"ehhhhhe","P":"uhhuggg","Q":"ehhhlid","R":"uhhukih","S":"fgge11u","T":"v444444","U":"hhhhhhe","V":"hhhhha4","W":"hhhllla","X":"hha4ahh","Y":"hha4444","Z":"v1248gv","[":"e88888e","\\":"0g84210","]":"e22222e","^":"4ah0000","_":"000000v","`":"8420000","a":"00e1fhf","b":"ggmphhu","c":"00egghe","d":"11djhhf","e":"00ehvge","f":"698s888","g":"0fhhf1e","h":"ggmphhh","i":"40c444e","j":"20622ic","k":"ggikoki","l":"c44444e","m":"00qllhh","n":"00mphhh","o":"00ehhhe","p":"00uhugg","q":"00djf11","r":"00mpggg","s":"00ege1u","t":"88s8896","u":"00hhhjd","v":"00hhha4","w":"00hhlla","x":"00ha4ah","y":"00hhf1e","z":"00v248v","{":"688g886","|":"4444444","}":"c22122c","~":"008l200","×":"0ha4ah0","÷":"040v040","−":"000v000","→":"042v240","θ":"ehhvhhe","π":"0vaaaa9","°":"ciic000","²":"c24e000","√":"7444kc4","±":"44v440v","≤":"248420v","≥":"842480v","≠":"12v4v8g","Σ":"v84248v","▶":"8cefec8","◀":"26eue62","▲":"04ev000","▼":"0ve4000","⁻":"00e0000"};
  function glyph(ch,small){const k=(small?'s':'n')+ch;if(FC[k])return FC[k];
    if(!small&&F57[ch]){const b=new Uint8Array(48),r=F57[ch];for(let y=0;y<7;y++){const v=parseInt(r[y],32);for(let x=0;x<5;x++)b[y*6+x]=(v>>(4-x))&1}return FC[k]={w:6,h:8,b}}
    if(small&&ch==='·'){const b=new Uint8Array(12);b[2*2]=1;return FC[k]={w:2,h:6,b}}
    const f35=small&&(F35[ch]||F35[ch.toUpperCase()]);if(f35){const b=new Uint8Array(24);for(let i=0;i<15;i++)b[Math.floor(i/3)*4+i%3]=+f35[i];return FC[k]={w:4,h:6,b}}
    const cw=small?4:6,chh=small?6:8,gw=small?3:5,gh=small?5:7,SS=8;const c=document.createElement('canvas');c.width=cw*SS;c.height=chh*SS;const g=c.getContext('2d',{willReadFrequently:true});
    g.fillStyle='#000';g.textBaseline='alphabetic';g.font=(small?'700 ':'600 ')+(small?6.6:9.2)*SS+'px Consolas,"Lucida Console","Courier New",monospace';
    const w=g.measureText(ch).width||1,sx=Math.min(1,gw*SS/w);g.setTransform(sx,0,0,1,Math.max(0,(gw*SS-w*sx)/2),0);g.fillText(ch,0,gh*SS-(small?0:SS*0.15));
    const d=g.getImageData(0,0,c.width,c.height).data,b=new Uint8Array(cw*chh);
    for(let y=0;y<chh;y++)for(let x=0;x<cw;x++){let s=0;for(let j=0;j<SS;j++)for(let i=0;i<SS;i++)s+=d[((y*SS+j)*c.width+x*SS+i)*4+3];b[y*cw+x]=s/(SS*SS*255)>(small?.34:.4)?1:0}
    return FC[k]={w:cw,h:chh,b}}
  const cls=()=>P.fill(0),px=(x,y,v=1)=>{if(DRY)return;if(x>=0&&x<W&&y>=0&&y<H)P[y*W+x]=v};
  function txt(x,y,s,o={}){const sm=!!o.small;for(const ch of String(s)){const G=glyph(ch,sm);for(let j=0;j<G.h;j++)for(let i=0;i<G.w;i++){const v=G.b[j*G.w+i];if(o.inv)px(x+i,y+j,v?0:1);else if(v)px(x+i,y+j,1);else if(o.clr)px(x+i,y+j,0)}x+=G.w}return x}
  const T=(c,r,s,o)=>txt(c*6,r*8,s,o);
  const fill=(x,y,w,h,v=1)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,v)};
  const rect=(x,y,w,h)=>{for(let i=0;i<w;i++){px(x+i,y);px(x+i,y+h-1)}for(let j=0;j<h;j++){px(x,y+j);px(x+w-1,y+j)}};
  function line(x0,y0,x1,y1){const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy,n=0;for(;;){px(x0,y0);if(x0===x1&&y0===y1||n++>400)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
  function fbar(labels){for(let i=0;i<6;i++){const l=labels[i];if(!l)continue;const x=i*21+1;fill(x,56,20,8);const w=[...l].reduce((n,c)=>n+(c==='·'?2:4),0);txt(x+Math.max(0,Math.floor((20-w)/2)),57,/^[A-Z][a-z]+$/.test(l)?l.toUpperCase():l,{small:true,inv:true});}}
  /* ---------- trình soạn biểu thức (token: d hiển thị, m chuỗi cho math.js) ---------- */
  const TK={sq:['²','^2'],pow:['^','^'],inv:['⁻¹','^(-1)'],sqrt:['√(','sqrt('],cbrt:['³√(','cbrt('],log:['log(','log10('],ln:['ln(','log('],tenx:['10^(','10^('],ex:['e^(',' e^('],
    sin:['sin(','_sin('],cos:['cos(','_cos('],tan:['tan(','_tan('],asin:['sin⁻¹(','_asin('],acos:['cos⁻¹(','_acos('],atan:['tan⁻¹(','_atan('],
    lp:['(','('],rp:[')',')'],comma:[',',','],add:['+','+'],sub:['-','-'],mul:['×','*'],div:['÷','/'],neg:['⁻','-'],dot:['.','.'],exp:['ᴇ','e'],frac:['⌟','/'],
    pi:['π',' pi '],i:['i',' i '],ans:['Ans',' _ans '],X:['X',' X '],sto:['→',null]};
  for(let d=0;d<10;d++)TK['d'+d]=[''+d,''+d];
  const tok=a=>{if(TK[a])return{d:TK[a][0],m:TK[a][1],k:a};const m=/^ch:(.+)$/.exec(a);if(m){const c=m[1];if(c==='θ')return{d:'θ',m:' theta ',k:a};if(/^[A-Zr]$/.test(c))return{d:c,m:' '+c+' ',k:a}}return null};
  const ED=(t=[])=>({t:t.slice(),cur:t.length});
  const edStr=e=>e.t.map(x=>x.d).join(''),edCur=e=>e.t.slice(0,e.cur).map(x=>x.d).join('').length;
  function edKey(e,a){if(a==='left'){if(e.cur>0)e.cur--;return true}if(a==='right'){if(e.cur<e.t.length)e.cur++;return true}
    if(a==='del'){if(e.cur>0){e.t.splice(e.cur-1,1);e.cur--}return true}const t=tok(a);if(t){e.t.splice(e.cur,0,t);e.cur++;return true}return false}
  /* ---------- tính toán: math.js (vendor/mathjs-15.3.0.min.js, đã có trong app) ---------- */
  function needMath(){if(window.math&&window.math.evaluate)return Promise.resolve(window.math);
    if(!mp)mp=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/mathjs-15.3.0.min.js';s.onload=()=>ok(window.math);s.onerror=()=>{mp=null;no(new Error('math.js'))};document.head.appendChild(s)});return mp}
  /* có math.js rồi thì chạy ngay (phím bấm liên tiếp giữ đúng thứ tự), chưa có thì tải xong mới chạy */
  const withMath=(ok,no)=>window.math&&window.math.evaluate?ok():needMath().then(ok,no||(()=>{}));
  const AF=()=>st.angle==='Deg'?Math.PI/180:st.angle==='Gra'?Math.PI/200:1;
  const scope=()=>{const f=AF();return Object.assign({},st.vars,{_ans:st.ans,_sin:x=>Math.sin(x*f),_cos:x=>Math.cos(x*f),_tan:x=>{const r=Math.tan(x*f);if(st.angle!=='Rad'&&Math.abs(Math.cos(x*f))<1e-12)throw Error('math');return r},_asin:x=>Math.asin(x)/f,_acos:x=>Math.acos(x)/f,_atan:x=>Math.atan(x)/f},EXS)};
  function toM(ts){ts.forEach((x,i)=>{const p=ts[i-1];if(x.k==='neg'&&p&&(/^d\d$|^dot$|^rp$|^X$|^pi$|^ans$|^ch:|^sq$|^inv$/.test(p.k)))throw{g9:'Syntax'}});let s=ts.map(x=>x.m).join('');const o=(s.match(/\(/g)||[]).length-(s.match(/\)/g)||[]).length;if(o<0)throw{g9:'Syntax'};return s+')'.repeat(o)}
  /* bản math.js riêng của máy này: a^b với a < 0, b = p/q (q lẻ) cho số thực, ví dụ (−8)^(1⌟3) = −2 */
  let MI=null;function MM(){if(MI)return MI;const M=window.math.create(window.math.all),pw=M.pow;
    const rp=(a,b)=>{if(a<0&&!Number.isInteger(b))for(let q=3;q<100;q+=2){const p=Math.round(b*q);if(Math.abs(b*q-p)<1e-9)return(p%2?-1:1)*Math.pow(-a,b)}return pw(a,b)};
    M.import({pow:M.typed('pow',{'number, number':rp,'any, any':(a,b)=>pw(a,b)})},{override:true});return MI=M}
  const CC={};function compile(s){if(!CC[s]){const keys=Object.keys(CC);if(keys.length>200)delete CC[keys[0]];CC[s]=MM().compile(s)}return CC[s]}
  function num(v){if(typeof v==='number')return v;if(v&&typeof v==='object'&&'re'in v){if(Math.abs(v.im)>1e-12*Math.max(1,Math.abs(v.re)))throw{g9:'NonReal'};return v.re}if(typeof v==='boolean')return+v;throw{g9:'Syntax'}}
  function evalT(ts,sc){if(!ts.length)throw{g9:'Syntax'};let v;try{v=num(compile(TOM(ts)).evaluate(sc||scope()))}catch(e){if(e&&e.g9)throw e;throw{g9:/Unexpected|expected|Parenthesis|Undefined symbol|SyntaxError|Too few|Too many|not a function/i.test(String(e&&e.message))?'Syntax':'Ma'}}if(!isFinite(v))throw{g9:'Ma'};return v}
  function fnOf(ts){if(!ts.length)return null;let code;try{code=compile(TOM(ts))}catch(e){return null}const sc=scope();return x=>{sc.X=x;try{const v=num(code.evaluate(sc));return isFinite(v)?v:NaN}catch(e){return NaN}}}
  /* ---------- định dạng số: Norm 1, 10 chữ số ---------- */
  function fmt(v,sig=10){if(v===0||Object.is(v,-0))return'0';const a=Math.abs(v);
    if(a>=1e10||a<1e-2){let[m,e]=v.toExponential(sig-1).split('e');if(m.includes('.'))m=m.replace(/0+$/,'').replace(/\.$/,'');return m+'ᴇ'+(e[0]==='-'?'-':'+')+e.replace(/^[+-]/,'').padStart(2,'0')}
    let s=String(+v.toPrecision(sig));if(/e/.test(s))s=v.toFixed(Math.max(0,sig-1-Math.floor(Math.log10(a)))).replace(/\.?0+$/,'');return s}
  function fmtN(v,n){if(!isFinite(v))return'ERROR';for(let g=10;g>=1;g--){const s=fmt(v,g);if(s.length<=n)return s}return fmt(v,1)}
  function fracStr(v){if(!isFinite(v))return null;const sg=v<0?'-':'';v=Math.abs(v);for(let d=1;d<10000;d++){const n=Math.round(v*d);if(Math.abs(v*d-n)<1e-9*d&&n<1e10)return d===1?sg+n:sg+n+'⌟'+d}return null}
  /* ---------- vẽ từng màn hình ---------- */
  function cursorAt(x,y){if(!blinkOn)return;if(st.shift||st.alpha){fill(x,y,6,8);txt(x,y,st.shift?'S':'A',{inv:true})}else for(let j=0;j<8;j++)px(x,y+j)}
  function wrapRows(s,n=21){const r=[];for(let i=0;i<s.length||!r.length;i+=n)r.push(s.slice(i,i+n));return r}
  function drawRun(){if(st.io==='Math')return drawRunM();const R=st.run,L=[];
    for(const h of R.hist){wrapRows(h.in).forEach(t=>L.push({t}));L.push({t:h.out,right:true})}
    const s=edStr(R.ed),c=edCur(R.ed),rows=wrapRows(s.length===c&&s.length%21===0&&s.length?s+' ':s),base=L.length;rows.forEach(t=>L.push({t}));
    const top=Math.max(0,L.length-7);for(let i=top;i<L.length;i++){const l=L[i],y=(i-top)*8;if(l.right)txt(W-[...l.t].length*6,y,l.t);else txt(0,y,l.t)}
    const cr=base+Math.floor(c/21),cc=c%21;if(cr>=top)cursorAt(cc*6,(cr-top)*8);runFbar()}
  /* hình nhỏ trên biểu tượng menu: tự vẽ đơn giản để gợi chức năng, không chép hình của Casio */
  function icon(k,x,y,c){const P_=(i,j)=>px(x+i,y+j,c),L_=(a,b,d,e)=>{const dx=Math.abs(d-a),dy=-Math.abs(e-b),sx=a<d?1:-1,sy=b<e?1:-1;let er=dx+dy;for(let n=0;n<60;n++){P_(a,b);if(a===d&&b===e)break;const e2=2*er;if(e2>=dy){er+=dy;a+=sx}if(e2<=dx){er+=dx;b+=sy}}},
      B_=(a,b,w,h)=>{L_(a,b,a+w-1,b);L_(a,b+h-1,a+w-1,b+h-1);L_(a,b,a,b+h-1);L_(a+w-1,b,a+w-1,b+h-1)},T_=s=>{let xx=x+Math.floor((18-[...s].length*4)/2);for(const ch of s){const G=glyph(ch,true);for(let j=0;j<G.h;j++)for(let i=0;i<G.w;i++)if(G.b[j*G.w+i])px(xx+i,y+2+j,c);xx+=G.w}};
    switch(APPS[k][0]){
      case'RUN·MAT':B_(1,0,16,9);T_('1+2');break;
      case'STAT':L_(1,8,16,8);for(const[i,h]of[[3,3],[6,6],[9,4],[12,7]]){B_(i,8-h,3,h+1)}break;
      case'e·ACT':B_(3,0,12,9);for(let j=2;j<8;j+=2)L_(5,j,12,j);break;
      case'S·SHT':B_(1,0,16,9);L_(1,3,16,3);L_(1,6,16,6);L_(6,0,6,8);L_(11,0,11,8);break;
      case'GRAPH':L_(1,6,16,6);L_(8,0,8,8);for(let i=1;i<=16;i++)P_(i,Math.round(6-5*Math.exp(-(((i-9)/3)**2))));break;
      case'DYNA':L_(1,6,16,6);L_(8,0,8,8);for(let i=1;i<=16;i++){P_(i,Math.round(4-3*Math.sin(i/2.5)))}L_(13,1,16,1);P_(15,0);P_(15,2);break;
      case'TABLE':B_(1,0,16,9);L_(1,3,16,3);L_(6,0,6,8);L_(11,0,11,8);break;
      case'RECUR':T_('AN');P_(15,1);P_(16,1);P_(15,0);break;
      case'CONICS':for(let t=0;t<40;t++){P_(Math.round(9+7*Math.cos(t/40*2*Math.PI)),Math.round(4+3.6*Math.sin(t/40*2*Math.PI)))}break;
      case'EQUA':T_('X=?');break;
      case'PRGM':B_(3,0,12,9);T_('>');L_(9,4,13,4);break;
      case'TVM':T_('%');L_(2,8,16,8);break;
      case'E-CON3':B_(2,2,6,5);L_(8,4,15,4);L_(15,1,15,7);break;
      case'LINK':L_(2,2,15,2);P_(14,1);P_(14,3);L_(3,6,16,6);P_(4,5);P_(4,7);break;
      case'MEMORY':B_(4,1,10,7);for(let i=5;i<14;i+=2){P_(i,0);P_(i,8)}break;
      case'SYSTEM':for(let t=0;t<24;t++){P_(Math.round(9+4*Math.cos(t/24*2*Math.PI)),Math.round(4+4*Math.sin(t/24*2*Math.PI)))}P_(9,4);L_(9,0,9,1);L_(9,7,9,8);break;
      case'PYTHON':T_('>>>');break;
      case'DIST':L_(1,8,16,8);for(let i=1;i<=16;i++)P_(i,Math.round(8-7*Math.exp(-(((i-8.5)/3)**2))));break}}
  function drawMenu(){const top=Math.floor(st.sel/4)<3?0:Math.floor(st.sel/4)-2;
    for(let i=0;i<12;i++){const k=top*4+i;if(k>=APPS.length)break;const x=(i%4)*31,y=Math.floor(i/4)*21+1,sel=k===st.sel;
      if(sel)fill(x+1,y,29,20);else rect(x+1,y,29,20);const nm=APPS[k][0],w=[...nm].reduce((n,c)=>n+(c==='·'?2:4),0);
      txt(x+2+Math.max(0,Math.floor((27-w)/2)),y+12,nm,{small:true,inv:sel});txt(x+3,y+2,AKEY[k],{small:true,inv:sel});
      icon(k,x+6,y+2,sel?0:1)}
    const rows=Math.ceil(APPS.length/4);if(rows>3){const h=Math.max(6,Math.floor(63*3/rows)),y0=Math.floor(top*(63-h)/(rows-3));for(let j=0;j<64;j+=2)px(126,j);fill(125,y0,3,h)}}
  const xdot=()=>(st.vw.xmax-st.vw.xmin)/126,ydot=()=>(st.vw.ymax-st.vw.ymin)/62;
  const X2P=x=>Math.round((x-st.vw.xmin)/xdot()),Y2P=y=>Math.round((st.vw.ymax-y)/ydot());
  function axes(){const V=st.vw,ax=X2P(0),ay=Y2P(0);if(ay>=0&&ay<=62)for(let i=0;i<=126;i++)px(i,ay);if(ax>=0&&ax<=126)for(let j=0;j<=62;j++)px(ax,j);
    const tick=(s,a,b,f)=>{if(!(s>0)||(b-a)/s>64)return;for(let k=Math.ceil(a/s);k*s<=b;k++)if(k)f(k*s)};
    if(ay>=0&&ay<=62)tick(V.xscl,V.xmin,V.xmax,x=>{const p=X2P(x);px(p,ay-1);px(p,ay+1)});
    if(ax>=0&&ax<=126)tick(V.yscl,V.ymin,V.ymax,y=>{const p=Y2P(y);px(ax-1,p);px(ax+1,p)})}
  const drawnFns=()=>st.fns.map((f,i)=>({f,i})).filter(o=>o.f.on&&o.f.t.length&&(!o.f.ty||o.f.ty==='Y'));
  /* Lõi lấy mẫu dùng chung (10/12/2026): màn hình 127×63 gọi với n = 126; màn hình lớn (mod/do-thi-3d.js) gọi với n theo bề rộng khung vẽ. */
  function gxY(fn,V,n){const dx=(V.xmax-V.xmin)/n,a=new Array(n+1);for(let p=0;p<=n;p++)a[p]=fn(V.xmin+p*dx);return a}
  function plot(fn){const ys=gxY(fn,st.vw,126);let prev=null;for(let p=0;p<=126;p++){const y=ys[p];if(!isFinite(y)){prev=null;continue}let q=Y2P(y);
      if(q<-300||q>360){prev=null;continue}if(st.draw==='Plot'||!prev)px(p,q);else line(prev[0],prev[1],p,q);prev=[p,q]}}
  const P2X=p=>st.vw.xmin+p*xdot(),P2Y=q=>st.vw.ymax-q*ydot();
  function cross(p,q){if(!blinkOn)return;for(let d=-2;d<=2;d++){px(p+d,q,1);px(p,q+d,1)}px(p,q,0)}
  function bottomXY(x,y){fill(0,56,W,8,0);txt(0,56,'X='+fmtN(x,8));const ys='Y='+(isFinite(y)?fmtN(y,8):'ERROR');txt(W-ys.length*6,56,ys)}
  function topFn(o){const s='Y'+(o.i+1)+'='+o.f.t.map(t=>t.d).join('');fill(0,0,W,8,0);txt(0,0,s.length>21?s.slice(0,20)+'▸':s)}
  function drawGraph(){axes();const G=st.gv,L=drawnFns();
    if(G.gs&&G.gs.ix){const fn=fnOf(L[G.gs.f1].f.t),a=Math.min(G.gs.lo,G.gs.hi),b=Math.max(G.gs.lo,G.gs.hi),ay=Math.max(0,Math.min(62,Y2P(0)));
      for(let p=Math.max(0,Math.ceil((a-st.vw.xmin)/xdot()));p<=Math.min(126,Math.floor((b-st.vw.xmin)/xdot()));p++){const y=fn(P2X(p));if(!isFinite(y))continue;const q=Math.max(0,Math.min(62,Y2P(y)));for(let j=Math.min(q,ay);j<=Math.max(q,ay);j++)px(p,j)}}
    if(G.pts){let prev=null;for(const[x,y]of G.pts){if(!isFinite(y)){prev=null;continue}const p=[X2P(x),Y2P(y)];if(G.pts.mode==='plot'){fill(p[0]-1,p[1]-1,3,3)}else{if(prev)line(prev[0],prev[1],p[0],p[1]);else px(p[0],p[1])}prev=p}}
    else{L.forEach(o=>{const fn=fnOf(o.f.t);if(fn)plot(fn)});plotOther()}
    if(G.trace&&!G.pts)drawTrace2();
    if(G.ptr){cross(G.ptr.p,G.ptr.q);if(G.ptr.box){const[a,b]=G.ptr.box;const x0=Math.min(a,G.ptr.p),x1=Math.max(a,G.ptr.p),y0=Math.min(b,G.ptr.q),y1=Math.max(b,G.ptr.q);for(let i=x0;i<=x1;i++){px(i,y0);px(i,y1)}for(let j=y0;j<=y1;j++){px(x0,j);px(x1,j)}}
      bottomXY(P2X(G.ptr.p),P2Y(G.ptr.q))}
    if(G.gs)drawGs(L);
    if(G.zm===1){fill(0,56,W,8,0);fbar(['BOX','FACT','IN','OUT','AUTO','▷'])}else if(G.zm===2){fill(0,56,W,8,0);fbar(['ORIG','SQR','','INTG','PRE',''])}
    else if(G.gm===1){fill(0,56,W,8,0);fbar(['ROOT','MAX','MIN','Y-ICPT','ISCT','▷'])}else if(G.gm===2){fill(0,56,W,8,0);fbar(['Y-CAL','X-CAL','∫dx','','',''])}}
  /* G-Solv (HDSD tr. 5-31 đến 5-33): chọn đồ thị bằng ▲▼, EXE; nhiều kết quả thì ◀▶ */
  function drawGs(L){const g=st.gv.gs,o=L[g.st==='sel2'?g.f2:g.f1];if(!o)return;topFn(o);
    if(g.st==='sel'||g.st==='sel2'){const fn=fnOf(o.f.t),p=63,y=fn?fn(P2X(p)):NaN;if(isFinite(y)){const q=Y2P(y);if(q>=0&&q<=62&&blinkOn){fill(p-1,q-1,3,3);px(p,q,0)}}return}
    if(g.st==='inp'){fill(0,56,W,8,0);const x=txt(0,56,g.ask+':'),s=edStr(g.ed);txt(x,56,s.slice(-17));cursorAt(x+Math.min(s.length,17)*6,56);return}
    if(g.st==='lo'||g.st==='hi'){const fn=fnOf(o.f.t),x=g.st==='lo'?g.lo:g.hi,y=fn?fn(x):NaN,q=Y2P(y);if(isFinite(y)&&q>=0&&q<=62)cross(X2P(x),q);
      if(g.ed){fill(0,56,W,8,0);const t=txt(0,56,(g.st==='lo'?'Lower':'Upper')+':'),s=edStr(g.ed);txt(t,56,s.slice(-14));cursorAt(t+Math.min(s.length,14)*6,56)}else bottomXY(x,y);return}
    if(g.st==='res'){if(g.ix){fill(0,56,W,8,0);txt(0,56,'∫dx='+fmtN(g.val,16));return}const r=g.res[g.k];if(!r)return;const q=Y2P(r.y),p=X2P(r.x);if(q>=0&&q<=62&&p>=0&&p<=126)cross(p,q);bottomXY(r.x,r.y)}}
  /* ---------- tính số cho G-Solv ---------- */
  function bis(h,a,b){let fa=h(a);for(let i=0;i<80;i++){const m=(a+b)/2,fm=h(m);if(fm===0)return m;if((fa<0)===(fm<0)){a=m;fa=fm}else b=m}return(a+b)/2}
  function roots(h){const V=st.vw,N=504,dx=(V.xmax-V.xmin)/N,out=[];let xp=V.xmin,hp=h(xp);
    for(let i=1;i<=N;i++){const x=V.xmin+i*dx,hx=h(x);if(isFinite(hp)&&isFinite(hx)){if(hp===0)out.push(xp);else if((hp<0)!==(hx<0)){const r=bis(h,xp,x),s=Math.abs(h(r));if(s<1e-6*Math.max(1,Math.abs(hp),Math.abs(hx)))out.push(r)}}xp=x;hp=hx}
    if(isFinite(hp)&&hp===0)out.push(xp);return out.filter((x,i)=>!i||Math.abs(x-out[i-1])>dx/2)}
  function gold(f,a,b,sg){const r=(Math.sqrt(5)-1)/2;let c=b-r*(b-a),d=a+r*(b-a);for(let i=0;i<90;i++){if(sg*f(c)>sg*f(d))b=d;else a=c;c=b-r*(b-a);d=a+r*(b-a)}return(a+b)/2}
  function extrema(fn,sg){const V=st.vw,N=504,dx=(V.xmax-V.xmin)/N,v=[];for(let i=0;i<=N;i++)v.push(sg*fn(V.xmin+i*dx));const out=[];
    for(let i=1;i<N;i++)if(isFinite(v[i-1])&&isFinite(v[i])&&isFinite(v[i+1])&&v[i]>=v[i-1]&&v[i]>v[i+1]){const x=gold(fn,V.xmin+(i-1)*dx,V.xmin+(i+1)*dx,sg);out.push({x,y:fn(x)})}return out}
  function simpson(f,a,b){const S0=(a,b,fa,fm,fb)=>(b-a)/6*(fa+4*fm+fb);const rec=(a,b,fa,fm,fb,whole,d)=>{const m=(a+b)/2,lm=(a+m)/2,rm=(m+b)/2,flm=f(lm),frm=f(rm),l=S0(a,m,fa,flm,fm),r=S0(m,b,fm,frm,fb);
      /* 15/12/2026: giá trị không hữu hạn thì dừng ngay (trước đây đệ quy tới 2^40 nhánh, treo trang); chia tối thiểu 3 tầng (sin²(2x) trên [0; 2π) có 5 điểm mẫu đều bằng 0); trần 22 tầng */
      if(!isFinite(l)||!isFinite(r))return NaN;if(d>22||(d>=3&&Math.abs(l+r-whole)<=1e-12*Math.max(1,Math.abs(l+r))))return l+r+(l+r-whole)/15;return rec(a,m,fa,flm,fm,l,d+1)+rec(m,b,fm,frm,fb,r,d+1)};
    const fa=f(a),fb=f(b),fm=f((a+b)/2);return rec(a,b,fa,fm,fb,S0(a,b,fa,fm,fb),0)}
  function gsStart(kind){const L=drawnFns();st.gv.gm=0;st.gv.trace=null;if(!L.length)return;if(kind==='isct'&&L.length<2){pop(['Not Found','','Press:[EXIT]'],'err');return}
    st.gv.gs={kind,f1:0,f2:1,st:L.length>1?'sel':'go',res:[],k:0};if(st.gv.gs.st==='go')gsNext()}
  function gsNext(){const g=st.gv.gs,L=drawnFns(),fn=fnOf(L[g.f1].f.t);if(!fn)return;
    if(g.kind==='isct'&&g.st==='sel'){g.st='sel2';g.f2=g.f1===0?1:0;return}
    if(g.kind==='ycal'||g.kind==='xcal'){g.st='inp';g.ask=g.kind==='ycal'?'X':'Y';g.ed=ED();return}
    if(g.kind==='ix'){g.st='lo';g.lo=P2X(63);g.hi=g.lo;g.ed=null;return}
    let res=[];if(g.kind==='root')res=roots(fn).map(x=>({x,y:0}));else if(g.kind==='max')res=extrema(fn,1);else if(g.kind==='min')res=extrema(fn,-1);
    else if(g.kind==='yicpt'){const y=fn(0);if(isFinite(y))res=[{x:0,y}]}else if(g.kind==='isct'){const f2=fnOf(L[g.f2].f.t);res=roots(x=>fn(x)-f2(x)).map(x=>({x,y:fn(x)}))}
    gsShow(res)}
  function gsShow(res){const g=st.gv.gs;res=res.filter(r=>isFinite(r.x)&&isFinite(r.y));if(!res.length){st.gv.gs=null;pop(['Not Found','','Press:[EXIT]'],'err');return}g.res=res.map(r=>({x:Math.abs(r.x)<1e-12?0:r.x,y:Math.abs(r.y)<1e-12?0:r.y}));g.k=0;g.st='res'}
  function gsKey(a){const g=st.gv.gs,L=drawnFns();
    if(a==='exit'||a==='ac'||a==='gsolv'){st.gv.gs=null;if(a==='gsolv')st.gv.gm=1;return}
    if(g.st==='sel'||g.st==='sel2'){const k=g.st==='sel'?'f1':'f2',n=L.length;if(a==='down'||a==='up'){do{g[k]=(g[k]+(a==='down'?1:n-1))%n}while(g.st==='sel2'&&g[k]===g.f1);return}if(a==='exe'){if(g.st==='sel2'){const r=roots(x=>fnOf(L[g.f1].f.t)(x)-fnOf(L[g.f2].f.t)(x)),f=fnOf(L[g.f1].f.t);gsShow(r.map(x=>({x,y:f(x)})));return}if(g.kind==='isct'){g.st='sel2';g.f2=g.f1===0?1:0;return}gsNext()}return}
    if(g.st==='inp'){if(a==='exe'){withMath(()=>{try{const v=evalT(g.ed.t),fn=fnOf(L[g.f1].f.t);if(g.kind==='ycal')gsShow([{x:v,y:fn(v)}]);else gsShow(roots(x=>fn(x)-v).map(x=>({x,y:v})))}catch(e){pop([ERRS[e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()});return}edKey(g.ed,a);return}
    if(g.st==='lo'||g.st==='hi'){const k=g.st;if(g.ed){if(a==='exe'){const ed=g.ed;withMath(()=>{try{g[k]=evalT(ed.t);g.ed=null;gsLim()}catch(e){pop([ERRS[e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()});return}edKey(g.ed,a);return}
      if(a==='left'||a==='right'){const p=Math.max(0,Math.min(126,X2P(g[k])+(a==='left'?-1:1)));if(k==='hi'&&a==='left'&&P2X(p)<g.lo)return;g[k]=P2X(p);return}
      if(a==='exe')return gsLim();const t=tok(a);if(t&&!/^ch:|^X$/.test(a)){g.ed=ED();edKey(g.ed,a)}return}
    if(g.st==='res'){if(a==='right'&&g.k<g.res.length-1)g.k++;if(a==='left'&&g.k>0)g.k--}}
  function gsLim(){const g=st.gv.gs;if(g.st==='lo'){g.st='hi';if(g.hi<g.lo)g.hi=g.lo;return}
    if(g.hi<=g.lo){pop(['Range ERROR','','Press:[EXIT]'],'err');g.st='lo';return}const fn=fnOf(drawnFns()[g.f1].f.t),v=simpson(fn,g.lo,g.hi);
    if(!isFinite(v)){st.gv.gs=null;pop(['Ma ERROR','','Press:[EXIT]'],'err');return}g.val=Math.abs(v)<1e-13?0:+v.toPrecision(12);g.ix=true;g.st='res'}
  /* ---------- Zoom (HDSD tr. 5-5): BOX, FACT, IN/OUT quanh con trỏ, AUTO, ORIG, SQR, INTG, PRE ---------- */
  function pushVw(){if(!st.vw0)st.vw0=Object.assign({},st.vw);(st.vwPrev=st.vwPrev||[]).push(Object.assign({},st.vw));if(st.vwPrev.length>20)st.vwPrev.shift()}
  function zoomAt(x,y,fx,fy){const V=st.vw;pushVw();const hx=(V.xmax-V.xmin)/2/fx,hy=(V.ymax-V.ymin)/2/fy;Object.assign(V,{xmin:x-hx,xmax:x+hx,ymin:y-hy,ymax:y+hy})}
  function autoZoom(){const L=drawnFns();if(!L.length)return;const fn=fnOf(L[0].f.t);if(!fn)return;let lo=Infinity,hi=-Infinity;for(let p=0;p<=126;p++){const y=fn(P2X(p));if(isFinite(y)){lo=Math.min(lo,y);hi=Math.max(hi,y)}}
    if(!isFinite(lo))return;pushVw();if(hi-lo<1e-9){lo-=1;hi+=1}const pad=(hi-lo)*.05;st.vw.ymin=lo-pad;st.vw.ymax=hi+pad}
  const ctr=()=>{const G=st.gv;if(G.trace){const r=trCur();if(r&&isFinite(r.x)&&isFinite(r.y))return{p:Math.max(0,Math.min(126,X2P(r.x))),q:Math.max(0,Math.min(62,Y2P(r.y)))}}return{p:63,q:31}};
  function ptrKey(a){const G=st.gv,P0=G.ptr;if(a==='exit'||a==='ac'){G.ptr=null;return}
    const mv={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[a];if(mv){P0.p=Math.max(0,Math.min(126,P0.p+mv[0]));P0.q=Math.max(0,Math.min(62,P0.q+mv[1]));return}
    if(a!=='exe')return;const x=P2X(P0.p),y=P2Y(P0.q);
    if(P0.mode==='box'){if(!P0.box){P0.box=[P0.p,P0.q];return}const[a0,b0]=P0.box;if(a0===P0.p||b0===P0.q)return;pushVw();
      Object.assign(st.vw,{xmin:Math.min(P2X(a0),x),xmax:Math.max(P2X(a0),x),ymin:Math.min(P2Y(b0),y),ymax:Math.max(P2Y(b0),y)});G.ptr=null;return}
    const f=st.zf;if(P0.mode==='in')zoomAt(x,y,f.x,f.y);else zoomAt(x,y,1/f.x,1/f.y);G.ptr=null}
  function gviewKey(a){const G=st.gv;
    if(G.ptr)return ptrKey(a);if(G.gs)return gsKey(a);
    if(G.zm===1){if(a==='F1'){G.ptr=Object.assign(ctr(),{mode:'box'})}else if(a==='F2'){st.zfs.back='gview';st.zfs.row=0;st.zfs.ed=null;st.app='zfact'}else if(a==='F3'||a==='F4'){G.ptr=Object.assign(ctr(),{mode:a==='F3'?'in':'out'})}else if(a==='F5')autoZoom();else if(a==='F6'){G.zm=2;return}else if(a!=='exit')return;G.zm=0;G.trace=null;return}
    if(G.zm===2){const V=st.vw;if(a==='F1'&&st.vw0){Object.assign(V,st.vw0);st.vw0=null;st.vwPrev=[]}
      else if(a==='F2'){pushVw();const c=(V.xmin+V.xmax)/2,h=ydot()*63;V.xmin=c-h;V.xmax=c+h}
      else if(a==='F4'){const c=ctr(),x=Math.round(P2X(c.p)),y=Math.round(P2Y(c.q));pushVw();Object.assign(V,{xmin:x-63,xmax:x+63,ymin:y-31,ymax:y+31})}
      else if(a==='F5'){const p=(st.vwPrev||[]).pop();if(p)Object.assign(V,p)}else if(a!=='exit')return;G.zm=0;G.trace=null;return}
    if(G.gm===1){const k={F1:'root',F2:'max',F3:'min',F4:'yicpt',F5:'isct'}[a];if(k){gsStart(k);return}if(a==='F6'){G.gm=2;return}if(a==='exit'){G.gm=0}return}
    if(G.gm===2){const k={F1:'ycal',F2:'xcal',F3:'ix'}[a];if(k){gsStart(k);return}if(a==='exit'){G.gm=0}return}
    if(a==='trace'){if(G.pts)return;G.trace=G.trace?null:{p:63,q:31,k:null};G.fi=0;return}
    if(a==='zoom'){G.zm=1;return}if(a==='vwin'){openVwin('gview');return}if(a==='gsolv'){if(!G.pts)G.gm=1;return}
    if(a==='gt'||a==='exit'||a==='ac'){if(G.trace&&a==='exit'){G.trace=null;return}st.app=G.back==='tview'?'tview':G.back;G.pts=null;G.trace=null;return}
    if(G.trace)return traceKey(a);}
  const ZFR=[['Xfact','x'],['Yfact','y']];
  function drawZfact(){const V=st.zfs;T(0,0,'Factor');ZFR.forEach(([lab,key],k)=>{const y=(k+1)*8;txt(0,y,lab);const x=txt(36,y,':');if(k===V.row&&V.ed){const s=edStr(V.ed);txt(x,y,s.slice(-14));cursorAt(x+Math.min(s.length,13)*6,y)}else{txt(x,y,fmtN(st.zf[key],13));if(k===V.row)for(let j=0;j<8;j++)for(let q=x;q<W;q++)P[(y+j)*W+q]^=1}})}
  function zfactKey(a){const V=st.zfs,key=ZFR[V.row][1];if(numEdKey(V,a,v=>{if(v>0)st.zf[key]=v;else throw{g9:'Ma'}},1))return;
    if(a==='up')V.row=0;else if(a==='down')V.row=1;else if(a==='exit'||a==='exe'){st.app=V.back;st.gv.zm=0}}
  const VWR=[['Xmin','xmin'],[' max','xmax'],[' scale','xscl'],[' dot','dot'],['Ymin','ymin'],[' max','ymax'],[' scale','yscl']];
  function drawVwin(){const V=st.vwin;T(0,0,'View Window');if(V.row<V.top)V.top=V.row;if(V.row>=V.top+6)V.top=V.row-5;
    for(let i=0;i<6;i++){const k=V.top+i;if(k>=VWR.length)break;const y=(i+1)*8,[lab,key]=VWR[k];txt(0,y,lab);const x=txt(42,y,':');
      if(k===V.row&&V.ed){const s=edStr(V.ed);txt(x,y,s.slice(-14));cursorAt(x+Math.min(s.length,13)*6,y)}else{txt(x,y,fmtN(key==='dot'?xdot():st.vw[key],13));if(k===V.row)for(let j=0;j<8;j++)for(let q=x;q<W;q++)P[(y+j)*W+q]^=1}}
    fbar(['INIT','TRIG','STD','','',''])}
  const TSR=[['Start','start'],['End','end'],['Step','step']];
  function drawTset(){const V=st.tset;T(0,0,'Table Setting');T(0,1,'X');
    TSR.forEach(([lab,key],k)=>{const y=(k+2)*8;txt(0,y,lab);const x=txt(36,y,':');if(k===V.row&&V.ed){const s=edStr(V.ed);txt(x,y,s.slice(-14));cursorAt(x+Math.min(s.length,13)*6,y)}else{txt(x,y,fmtN(st.tr[key],13));if(k===V.row)for(let j=0;j<8;j++)for(let q=x;q<W;q++)P[(y+j)*W+q]^=1}})}
  function drawTview(){const V=st.tv,nc=V.fx.length+1,vis=Math.min(3,nc-1);if(V.c>0&&V.c-1<V.left)V.left=V.c-1;
    const cols=[0];for(let i=0;i<vis;i++)cols.push(1+Math.min(Math.max(0,V.left),Math.max(0,nc-1-vis))+i);
    if(V.c>0&&!cols.includes(V.c)){V.left=V.c-vis;return drawTview()}
    const cw=32;cols.forEach((c,ci)=>{const h=c===0?'X':(V.fx[c-1].dv?"Y'":'Y')+(V.fx[c-1].i+1);txt(ci*cw+Math.floor((cw-[...h].length*6)/2),0,h)});
    if(V.r<V.top)V.top=V.r;if(V.r>=V.top+5)V.top=V.r-4;
    for(let i=0;i<5;i++){const r=V.top+i;if(r>=V.rows.length)break;const y=(i+1)*8;cols.forEach((c,ci)=>{const v=V.rows[r][c],s=fmtN(v,6),x=ci*cw+cw-1-[...s].length*4;txt(x,y+1,s,{small:true});if(r===V.r&&c===V.c)for(let j=0;j<8;j++)for(let q=ci*cw;q<ci*cw+cw-1;q++)P[(y+j)*W+q]^=1})}
    for(let ci=1;ci<cols.length;ci++)for(let j=0;j<48;j++)if(j%2===0)px(ci*cw-1,j);
    const cur=V.rows[V.r]?V.rows[V.r][V.c]:NaN,s=isFinite(cur)?fmt(cur):'ERROR';txt(W-[...s].length*6,48,s);fbar(['','','','','G·CON','G·PLT'])}
  function drawSetupOld(){T(0,0,'Angle       :'+st.angle,st.su.row===0?{}:{});T(0,1,'Draw Type   :'+st.draw);
    for(let j=0;j<8;j++)for(let q=0;q<W;q++)P[(st.su.row*8+j)*W+q]^=1;fbar(st.su.row===0?['Deg','Rad','Gra','','','']:['Con','Plot','','','',''])}
  function drawPop(){const p=st.pop,L=p.lines,h=L.length*9+9,y0=Math.max(0,Math.floor((H-h)/2));fill(6,y0,116,h,0);rect(7,y0,114,h);rect(9,y0+2,110,h-4);L.forEach((s,i)=>txt(64-[...s].length*3,y0+5+i*9,s))}
  function draw(){if(!cv||!on())return;cls();if(!st.off){({menu:drawMenu,run:drawRun,graph:()=>drawList(st.gl,'Graph Func  :Y=',['SEL','DEL','TYPE','STYL','','DRAW']),table:()=>drawList(st.tl,'Table Func  :Y=',['SEL','DEL','TYPE','STYL','SET','TABL']),
      gview:drawGraph,vwin:drawVwin,tset:drawTset,tview:drawTview,setup:drawSetup2,zfact:drawZfact,equa:drawEqua,stat:drawStat,mated:drawMated,matcell:drawMatcell,sgraph:drawSgraph,recur:drawRecur,rset:drawRset,rtab:drawRtab,tvm:drawTvm,prgm:drawPrgm,rweb:drawRweb,lans:drawLans}[st.app]||XD[st.app]||drawMenu)();if(st.pop)drawPop()}blit();slotTag()}
  /* vẽ theo đúng số điểm ảnh thật của màn hình (devicePixelRatio): mỗi điểm LCD là một ô vuông đều, không nhòe, không lưới nền */
  function blit(){const c=cx,dpr=window.devicePixelRatio||1,cw=Math.round((cv.clientWidth||W*DS)*dpr);if(cw>=W&&cv.width!==cw){cv.width=cw;cv.height=Math.round(cw*H/W)}
    /* hình lấp đầy màn hình; tỉ lệ lẻ thì vẽ chấm ở tọa độ thực (cạnh làm mịn) cho các chấm to đều, không chừa viền trống */const sx=cv.width/W,sy=cv.height/H,ox=0,oy=0,ev=Math.abs(sx-Math.round(sx))>.01;c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.fillStyle=st.off?'#aeb8a5':g9bg();c.fillRect(0,0,cv.width,cv.height);if(st.off)return;
    const g=sx>=4?Math.max(0,Math.round(sx*.08)):0;c.fillStyle=g9ink();
    if(ev){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(P[y*W+x])c.fillRect(x*sx,y*sy,sx-g,sy-g);return}
    for(let y=0;y<H;y++){const y0=Math.round(y*sy),y1=Math.round((y+1)*sy);for(let x=0;x<W;x++)if(P[y*W+x]){const x0=Math.round(x*sx),x1=Math.round((x+1)*sx);c.fillRect(x0,y0,x1-x0-g,y1-y0-g)}}}
  /* ---------- xử lý phím ---------- */
  function pop(lines,kind){st.pop={lines,kind}}
  /* tên lỗi theo Error Message Table của HDSD: Syntax ERROR, Ma ERROR, Non-Real ERROR, Range ERROR */
  const ERRS={Syntax:'Syntax ERROR',Ma:'Ma ERROR',NonReal:'Non-Real ERROR'};
  function openApp(k){const a=APPS[k];st.sel=k;if(!a[1]){pop([a[0],'Not available','Press:[EXIT]'],'info');return}st.app=a[1];
    if(a[1]==='run'&&!st.run.ed)st.run.ed=ED();if(a[1]==='equa'){st.eq.scr='top';st.eq.bar=null}if(a[1]==='stat'){st.sd.scr='list';st.sd.bar=0}if(a[0]==='DIST')st.sd.bar='dist';if(a[1]==='tvm'){st.tvm.scr='top';st.tvm.pg=0;st.tvm.dt=null}if(a[1]==='recur'){st.rc.bar=0;st.rc.ed=null}st.gv.trace=null;st.gv.zm=0;st.gv.pts=null}
  function exeRun(){const R=st.run;if(!R.ed.t.length){if(R.hist.length){R.ed=ED(R.hist[R.hist.length-1].tk)}return}
    const ts=R.ed.t,si=ts.findIndex(t=>t.k==='sto');let tgt=null,ex=ts;
    if(si>=0){const rest=ts.slice(si+1);if(rest.length!==1||!/^ch:[A-Zrθ]$/.test(rest[0].k)&&rest[0].k!=='X')return pop([ERRS.Syntax,'','Press:[EXIT]'],'err');tgt=rest[0].k==='X'?'X':rest[0].k.slice(3).replace('θ','theta');ex=ts.slice(0,si)}
    const ed=R.ed;R.ed=ED();
    withMath(()=>{try{const v=evalT(ex);if(tgt)st.vars[tgt]=v;st.ans=v;R.hist.push({in:edStr(ed),out:fmt(v),v,frac:false,tk:ed.t.slice()});if(R.hist.length>30)R.hist.shift();R.rec=-1}
      catch(e){if(!R.ed.t.length)R.ed=ed;pop([ERRS[e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()},()=>{R.ed=ed;pop(['Cannot load','math.js','Press:[EXIT]'],'err');draw()})}
  function startDraw(back){st.app='gview';st.gv.back=back;st.gv.trace=null;st.gv.zm=0;st.gv.pts=null;if(!st.vw0)st.vw0=null;needMath().then(draw,()=>{})}
  function makeTable(){const fx=drawnFns();if(!fx.length){pop(['No Function','','Press:[EXIT]'],'err');return}const R=st.tr;
    if(!(R.step>0)&&!(R.step<0)||(R.end-R.start)/R.step<0){pop(['Range ERROR','','Press:[EXIT]'],'err');return}
    const n=Math.floor((R.end-R.start)/R.step+1e-9)+1;if(n>999){pop(['Range ERROR','','Press:[EXIT]'],'err');return}
    withMath(()=>{const fs=fx.map(o=>fnOf(o.f.t));const rows=[];for(let k=0;k<n;k++){const x=+(R.start+k*R.step).toPrecision(12);rows.push([x,...fs.map(f=>f?f(x):NaN)])}
      Object.assign(st.tv,{rows,fx,r:0,c:0,top:0,left:0});st.app='tview';draw()})}
  function openVwin(back){st.vwin.back=back;st.vwin.ed=null;st.app='vwin'}
  function numEdKey(V,a,commit,last){if(V.ed){if(a==='exe'){const ed=V.ed;withMath(()=>{try{commit(evalT(ed.t));V.ed=null;V.row=Math.min(last,V.row+1)}catch(e){pop([ERRS[e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()});return true}
      if(a==='exit'||a==='ac'){V.ed=null;return true}if(a==='up'||a==='down'){V.ed=null;return false}if(edKey(V.ed,a))return true}
    const t=tok(a);if(t&&!/^ch:|^X$/.test(a)){V.ed=ED();edKey(V.ed,a);return true}return false}
  function vwinKey(a){const V=st.vwin,key=VWR[V.row][1];
    if(numEdKey(V,a,v=>{if(key==='dot'){if(v>0)st.vw.xmax=st.vw.xmin+126*v}else st.vw[key]=v;st.vw0=null},VWR.length-1))return;
    if(a==='up')V.row=Math.max(0,V.row-1);else if(a==='down')V.row=Math.min(VWR.length-1,V.row+1);
    else if(a==='F1')Object.assign(st.vw,{xmin:-6.3,xmax:6.3,xscl:1,ymin:-3.1,ymax:3.1,yscl:1},tInit());
    else if(a==='F2'){const r=st.angle==='Deg'?540:st.angle==='Gra'?600:3*Math.PI;Object.assign(st.vw,{xmin:-r,xmax:r,xscl:r/6,ymin:-1.6,ymax:1.6,yscl:.5})}
    else if(a==='F3')Object.assign(st.vw,{xmin:-10,xmax:10,xscl:1,ymin:-10,ymax:10,yscl:1});
    else if(a==='exit'||a==='exe'||a==='quit'){st.app=V.back}if(a.startsWith('F'))st.vw0=null}
  function tsetKey(a){const V=st.tset,key=TSR[V.row][1];if(numEdKey(V,a,v=>{st.tr[key]=v},2))return;
    if(a==='up')V.row=Math.max(0,V.row-1);else if(a==='down')V.row=Math.min(2,V.row+1);else if(a==='exit'||a==='exe')st.app='table'}
  function tviewKey(a){const V=st.tv,nc=V.fx.length+1;
    if(a==='up')V.r=Math.max(0,V.r-1);else if(a==='down')V.r=Math.min(V.rows.length-1,V.r+1);else if(a==='left')V.c=Math.max(0,V.c-1);else if(a==='right')V.c=Math.min(nc-1,V.c+1);
    else if(a==='F5'||a==='F6'){const c=Math.max(1,V.c),pts=V.rows.map(r=>[r[0],r[c]]);pts.mode=a==='F6'?'plot':'con';st.app='gview';Object.assign(st.gv,{pts,back:'tview',trace:null,zm:0})}
    else if(a==='exit'||a==='ac')st.app='table'}
  function setupKeyOld(a){const U=st.su;if(a==='up'||a==='down'){U.row=U.row?0:1;return}if(U.row===0){const m={F1:'Deg',F2:'Rad',F3:'Gra'}[a];if(m)st.angle=m}else{const m={F1:'Con',F2:'Plot'}[a];if(m)st.draw=m}
    if(a==='exit'||a==='exe'||a==='quit')st.app=U.back}
  function act(a){if(!a)return;
    if(st.off){if(a==='ac'){st.off=false}return}
    if(a==='off'){st.off=true;return}
    if(st.pop){const p=st.pop;if(p.yes){if(a==='F1'){st.pop=null;p.yes()}else if(a==='F6'||a==='exit')st.pop=null;return}if(p.kind==='del'){if(a==='F1'){const L=st.app==='table'?st.tl:st.gl;st.fns[L.row]={t:[],on:true};L.sub=0;st.pop=null}else if(a==='F6'||a==='exit')st.pop=null;return}
      if(a==='exit'||a==='ac'||a==='exe'||a==='left'||a==='right')st.pop=null;if(a==='menu'){st.pop=null;st.app='menu'}return}
    if(a==='menu'){st.app='menu';return}
    if(a==='setup'){if(st.app!=='setup'){st.su.back=st.app;st.app='setup'}return}
    switch(st.app){
      case'menu':{if(a==='left')st.sel=(st.sel+APPS.length-1)%APPS.length;else if(a==='right')st.sel=(st.sel+1)%APPS.length;else if(a==='up')st.sel=Math.max(0,st.sel-4);else if(a==='down')st.sel=Math.min(APPS.length-1,st.sel+4);
        else if(a==='exe')openApp(st.sel);else{const d=/^d([1-9])$/.exec(a);if(d)openApp(+d[1]-1);else{const c=/^ch:([A-I])$/.exec(a)||(LETTER[a]&&[0,LETTER[a]]);if(c&&AKEY.indexOf(c[1])>=9)openApp(AKEY.indexOf(c[1]))}}return}
      case'run':{if(runBar(a))return;if(st.io==='Math')return runKeyM(a);const R=st.run;if(a==='exe')return exeRun();if(a==='ac'){R.ed=ED();R.rec=-1;return}if(a==='quit'){R.ed=ED();return}
        if(a==='up'&&R.hist.length){R.rec=R.rec<0?R.hist.length-1:Math.max(0,R.rec-1);R.ed=ED(R.hist[R.rec].tk);return}
        if(a==='down'&&R.rec>=0){R.rec++;if(R.rec>=R.hist.length){R.rec=-1;R.ed=ED()}else R.ed=ED(R.hist[R.rec].tk);return}
        if(a==='sd'){const h=R.hist[R.hist.length-1];if(h&&!R.ed.t.length){h.frac=!h.frac;h.out=h.frac?(fracStr(h.v)||fmt(h.v)):fmt(h.v)}return}
        if(['add','sub','mul','div','pow','sq','inv','frac','sto'].includes(a)&&!R.ed.t.length&&R.hist.length){R.ed.t.push(ansTok());R.ed.cur=1}
        edKey(R.ed,a);return}
      case'graph':if(a==='vwin')return openVwin('graph');if(a==='gt'){if(!st.gl.ed)startDraw('graph');return}if(a==='quit'){st.gl.ed=null;return}return listKey(st.gl,a,false);
      case'table':if(a==='vwin')return openVwin('table');if(a==='quit'){st.tl.ed=null;return}return listKey(st.tl,a,true);
      case'gview':return gviewKey(a);case'vwin':return vwinKey(a);case'tset':return tsetKey(a);case'tview':return tviewKey(a);case'setup':return setupKey2(a);case'zfact':return zfactKey(a);case'equa':return eqKey(a);case'stat':return statKey(a);case'mated':return matedKey(a);case'matcell':return matcellKey(a);case'sgraph':return sgKey(a);case'recur':return recurKey(a);case'rset':return rsetKey(a);case'rtab':return rtabKey(a);case'tvm':return tvmKey(a);case'prgm':return prgmKey(a);case'rweb':return rwebKey(a);case'lans':return lansKey(a);default:if(XK[st.app])return XK[st.app](a)}}
  const LETTER={};
  /* ---------- bàn phím: theo Key Table, HDSD trang 1-1 ---------- */
  // [hành động chính, nhãn, SHIFT (hành động, nhãn), ALPHA (chữ), lớp]
  const K=(m,l,s,sl,al,c)=>({m,l,s,sl:sl||'',al:al||'',c:c||''});
  const KF=[K('F1','F1','trace','Trace'),K('F2','F2','zoom','Zoom'),K('F3','F3','vwin','V-Window'),K('F4','F4','sketch','Sketch'),K('F5','F5','gsolv','G-Solv'),K('F6','F6','gt','G↔T')];
  const KT1=[K('shift','SHIFT',null,'','','sh'),K('optn','OPTN'),K('vars','VARS','prgm','PRGM'),K('menu','MENU','setup','SET UP')];
  const KT2=[K('alpha','ALPHA','alock','A-LOCK','','al'),K('sq','x²','sqrt','√','r'),K('pow','^','xrt','ˣ√','θ'),K('exit','EXIT','quit','QUIT')];
  const KR1=[K('X','X,θ,T','angle','∠','A'),K('log','log','tenx','10ˣ','B'),K('ln','ln','ex','eˣ','C'),K('sin','sin','asin','sin⁻¹','D'),K('cos','cos','acos','cos⁻¹','E'),K('tan','tan','atan','tan⁻¹','F')];
  const KR2=[K('frac','▭⁄▭','mixed','▭▭⁄▭','G'),K('sd','S↔D','abc','a b/c↔d/c','H'),K('lp','(','cbrt','∛','I'),K('rp',')','inv','x⁻¹','J'),K('comma',',',null,'','K'),K('sto','→',null,'','L')];
  const KN=[[K('d7','7','capture','CAPTURE','M'),K('d8','8','clip','CLIP','N'),K('d9','9','paste','PASTE','O'),K('del','DEL','ins','INS UNDO','','del'),K('ac','AC/ON','off','OFF','','del')],
    [K('d4','4','catalog','CATALOG','P'),K('d5','5',null,'','Q'),K('d6','6',null,'','R'),K('mul','×','{','{','S'),K('div','÷','}','}','T')],
    [K('d1','1','list','List','U'),K('d2','2','mat','Mat','V'),K('d3','3',null,'','W'),K('add','+','[','[','X'),K('sub','−',']',']','Y')],
    [K('d0','0','i','i','Z'),K('dot','.','=','=','SPACE'),K('exp','×10ˣ','pi','π','"'),K('neg','(−)','ans','Ans'),K('exe','EXE','nl','↵','','exe')]];
  let KEYS=[];
  function kbtn(k,extra=''){const id=KEYS.push(k)-1;const lab=k.l.replace(/&/g,'&amp;').replace(/</g,'&lt;');
    return `<div class="g9k ${extra}"><div class="g9l${((k.sl||'')+(k.al||'')).replace(/<[^>]*>/g,'').length>=10?' dai':''}"><span class="s">${k.sl}</span><span class="a">${k.al==='SPACE'?'SPACE':k.al}</span></div><button data-g9="${id}" class="${k.c}${k.l.length>4?' sm':''}" aria-label="${k.l}">${lab}</button></div>`}
  function keys(){KEYS=[];KF.concat(KT1,KT2,KR1,KR2,...KN).forEach(k=>{if(k.al&&k.al.length===1)LETTER[k.m]=k.al});
    let h='<div class="g9g c6 g9fk">'+KF.map(k=>kbtn(k)).join('')+'</div>';
    h+='<div class="g9g c6" style="grid-template-rows:auto auto">'+KT1.map((k,i)=>`<div style="grid-column:${i+1};grid-row:1">${kbtn(k)}</div>`).join('')+KT2.map((k,i)=>`<div style="grid-column:${i+1};grid-row:2">${kbtn(k)}</div>`).join('')+
      '<div class="g9pad"><button class="u" data-g9a="up" aria-label="lên">▲</button><button class="d" data-g9a="down" aria-label="xuống">▼</button><button class="l" data-g9a="left" aria-label="trái">◀</button><button class="r" data-g9a="right" aria-label="phải">▶</button></div></div>';
    h+='<div class="g9g c6">'+KR1.map(k=>kbtn(k)).join('')+'</div><div class="g9g c6">'+KR2.map(k=>kbtn(k)).join('')+'</div><div class="g9sep"></div>';
    for(const r of KN)h+='<div class="g9g c5 g9n">'+r.map(k=>kbtn(k)).join('')+'</div>';
    const kb=document.getElementById('keys');kb.innerHTML=h;bind()}
  function press(k){if(!k)return;let a=k.m;
    if(a==='shift'){st.shift=!st.shift;st.alpha=st.alock&&!st.shift?st.alpha:false;return fin()}
    if(a==='alpha'){if(st.shift){st.shift=false;st.alock=true;st.alpha=true}else if(st.alpha){st.alpha=false;st.alock=false}else st.alpha=true;return fin()}
    if(st.shift){a=k.s;st.shift=false}else if(st.alpha){a=k.al?(k.al==='SPACE'?'sp':k.al==='"'?'quot':'ch:'+k.al):['exe','del','ac','exit','menu','optn','vars','F1','F2','F3','F4','F5','F6'].includes(k.m)?k.m:null;if(!st.alock)st.alpha=false}
    act(a);fin()}
  function fin(){const c=document.getElementById('calc');if(c){c.classList.toggle('g9-s',st.shift);c.classList.toggle('g9-a',st.alpha)}blinkOn=true;draw()}
  function hit(el){if(!el)return;el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),100)}
  function bind(){if(bound)return;bound=true;const kb=document.getElementById('keys');addEventListener('resize',()=>{if(on())setTimeout(draw,150)});
    kb.addEventListener('pointerdown',e=>{if(!on())return;const b=e.target.closest('button[data-g9],button[data-g9a]');if(!b)return;e.preventDefault();hit(b);
      if(b.dataset.g9a){st.shift=false;if(!st.alock)st.alpha=false;act(b.dataset.g9a);fin()}else press(KEYS[+b.dataset.g9])});
    document.addEventListener('keydown',e=>{if(!on())return;const tg=e.target,tn=tg&&tg.tagName||'';
      if(tn==='TEXTAREA'||tn==='INPUT'||tn==='SELECT'||(tg&&tg.isContentEditable)||e.ctrlKey||e.metaKey||e.altKey)return;
      if(tg&&tg!==document.body&&tg!==document.documentElement&&!(tg.closest&&tg.closest('#calc')))return;
      if(document.querySelector('.g9dlg'))return;
      if(e.key&&e.key.length===1&&TXA()){e.preventDefault();e.stopPropagation();st.shift=false;if(!st.alock)st.alpha=false;act('tx:'+e.key);fin();return}
      const km={Enter:'exe','=':'exe',Backspace:'del',Escape:'exit',Delete:'ac',Home:'menu',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',
        '+':'add','-':'sub','*':'mul','/':'div','.':'dot',',':'comma','(':'lp',')':'rp','^':'pow',x:'X',X:'X',p:'pi',s:'sin',c:'cos',t:'tan',r:'sqrt',l:'ln',e:'exp',
        F1:'F1',F2:'F2',F3:'F3',F4:'F4',F5:'F5',F6:'F6'};
      if(e.key==='Shift'){e.preventDefault();e.stopPropagation();press(KEYS.find(k=>k.m==='shift'));return}
      const nd=/^Numpad(\d)$/.exec(e.code||'');const np={NumpadDecimal:'dot',NumpadAdd:'add',NumpadSubtract:'sub',NumpadMultiply:'mul',NumpadDivide:'div',NumpadEnter:'exe'};
      const a=nd?'d'+nd[1]:np[e.code]||(/^\d$/.test(e.key)?'d'+e.key:km[e.key]);if(!a)return;e.preventDefault();e.stopPropagation();if(e.key.length===1&&!/[0-9a-z]/i.test(e.key))st.shift=false;
      const k=KEYS.find(k=>k.m===a);if(k){hit(document.querySelector(`#keys [data-g9="${KEYS.indexOf(k)}"]`));press(k)}else{hit(document.querySelector(`#keys [data-g9a="${a}"]`));st.shift=false;act(a);fin()}},true);
    timer=setInterval(()=>{if(!on()||document.hidden)return;const need=['run','graph','table','vwin','tset','gview','zfact','equa','stat','mated','matcell','sgraph','recur','rset','tvm','prgm'].includes(st.app)||XBLINK.has(st.app);if(!need)return;blinkOn=!blinkOn;draw()},530)}
  /* ---------- gắn vào khung máy chung ---------- */
  function render(){const scr=document.getElementById('scr'),ind=document.getElementById('ind');if(ind)ind.innerHTML='';
    if(!cv||!scr.contains(cv)){scr.innerHTML='';cv=document.createElement('canvas');cv.className='g9cv';cv.width=W*DS;cv.height=H*DS;cv.setAttribute('role','img');cv.setAttribute('aria-label','Màn hình fx-9860GIII');scr.appendChild(cv);cx=cv.getContext('2d')}
    draw();needMath().catch(()=>{});bigBtn()}
  /* nút "Lớn" trên thanh tên máy (10/12/2026): mở GRAPH, DYNA, CONICS đang có trên màn hình lớn có thanh trượt (mod/do-thi-3d.js); chỉ hiện khi đang chọn fx-9860GIII */
  function bigBtn(){if(document.getElementById('g9big'))return;const w=document.querySelector('#calc .brand');if(!w||typeof MOD==='undefined')return;
    const s=document.createElement('style');s.textContent='#g9big{display:none;margin-left:2px;margin-right:0}.mdl-c9860g3 #g9big{display:inline-block}';document.head.appendChild(s);
    const b=document.createElement('button');b.id='g9big';b.className='ranhap';b.type='button';
    const lab=()=>{b.textContent='⤢ '+U3('Lớn','Big','大屏');b.title=U3('Mở đồ thị của máy (GRAPH, DYNA, CONICS) trên màn hình lớn có thanh trượt tham số; có thêm đồ thị 3D','Open the calculator graphs (GRAPH, DYNA, CONICS) on the big screen with parameter sliders; 3D graphs included','在大屏幕上打开计算器的图像（GRAPH、DYNA、CONICS），带参数滑块；另有三维图像');b.setAttribute('aria-label',b.title)};lab();document.addEventListener('isa-lang',lab);
    b.onclick=()=>MOD.run('dt',()=>DT3.open({g9:st.app})).catch(()=>{});(document.getElementById('ranhap')||w.firstElementChild).after(b)}
  /* nhãn Tử số / Mẫu số khi gõ phân số ở RUN-MAT, Math: dò dấu mở @o, ngăn @s, đóng @e trước con trỏ (09/12/2026) */
  function slotAt(e){const S_=[];for(let j=0;j<e.cur&&j<e.t.length;j++){const k=e.t[j].k;if(k==='@o')S_.push({ty:e.t[j].ty,sl:0});else if(k==='@s'){if(S_.length)S_[S_.length-1].sl++}else if(k==='@e')S_.pop()}
    for(let j=S_.length-1;j>=0;j--)if(S_[j].ty==='frac')return S_[j].sl===0?U3('Tử số','Numerator','分子'):U3('Mẫu số','Denominator','分母');return null}
  const hasFr=t=>t.some(x=>x.k==='@o'&&x.ty==='frac');
  function slotTag(){const w=document.querySelector('#calc .lcdwrap');if(!w)return;let g=document.getElementById('g9slot');
    const R=st.run,ed=!st.off&&st.app==='run'&&st.io==='Math'&&!st.pop&&R&&R.ed?R.ed:null,v=ed?slotAt(ed):null,now=Date.now();let h='',c='slchip g9slot';
    if(v){slotTag.in=1;slotTag.out=0;h='▸ '+v}
    else{if(slotTag.in&&ed&&hasFr(ed.t)){slotTag.out=now;setTimeout(()=>{if(slotTag.out&&Date.now()-slotTag.out>=2400)slotTag()},2500)}else if(!ed||!hasFr(ed.t))slotTag.out=0;slotTag.in=0;
      if(slotTag.out&&now-slotTag.out<2400){h=U3('Đã ra ngoài phân số','Outside the fraction','已移出分数');c+=' out'}}
    if(!h){if(g)g.remove();return}if(!g){g=document.createElement('span');g.id='g9slot';g.setAttribute('role','status');w.appendChild(g)}g.className=c;g.textContent=h}

  function noExam(){const w=document.createElement('div');w.className='g9dlg';
    w.innerHTML=`<div><h3>fx-9860GIII: chưa dùng để thi</h3><p>Chưa xác minh văn bản cho phép mang máy tính vẽ đồ thị CASIO fx-9860GIII vào phòng thi ở Việt Nam. Vì vậy ứng dụng khóa Thi thử và Vào bài khi chọn máy này.</p><p>Muốn thi thử hoặc làm bài, hãy chọn máy được phép, ví dụ CASIO fx-580VN X.</p><div class="b"><button class="p" data-x="sw">Đổi sang CASIO fx-580VN X</button><button data-x="cl">Đóng</button></div></div>`;
    const close=()=>w.remove();w.onclick=e=>{const b=e.target.closest('button');if(e.target===w||b&&b.dataset.x==='cl')close();else if(b&&b.dataset.x==='sw'){close();setModel('c580vnx')}};document.body.appendChild(w)}
  /* ================= Bước 3 (09/12/2026): hiển thị Math (HDSD tr. 1-12 đến 1-14, 2-4, 2-5), TYPE đồ thị (tr. 5-6), EQUA (chương 4), STAT (chương 6) ================= */
  let DRY=false,CUR=-1,CP=null;
  Object.assign(st,{io:'Math'});st.run.mb=0;
  Object.assign(st.vw,{tmin:0,tmax:2*Math.PI,tptch:2*Math.PI/100});
  APPS[1]=['STAT','stat'];APPS[9]=['EQUA','equa'];
  TK['=']=['=','=='];ERRS.Dim='Dimension ERROR';ERRS.Range='Range ERROR';
  const invR=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&i<W&&j>=0&&j<H)P[j*W+i]^=1};
  /* ---------- mẫu nhập tự nhiên: token đánh dấu @o (mở, kèm loại), @s (ngăn ô), @e (đóng) ---------- */
  const TPN={frac:2,sqrt:1,root:2,pow:1,abs:1,logab:2,ddx:2,intg:3};
  const mkT=(ty,pre)=>{const r=[{k:'@o',ty,d:'',m:''}];if(TPN[ty]===1&&pre)r.push(...pre);for(let i=1;i<TPN[ty];i++){if(pre&&i===1)r.push(...pre);r.push({k:'@s',d:'',m:''})}r.push({k:'@e',d:'',m:''});return r};
  function insT(e,arr,off){e.t.splice(e.cur,0,...arr);e.cur+=off}
  function encl(t,cur){let dep=0;for(let j=cur-1;j>=0;j--){const x=t[j];if(x.k==='@e')dep++;else if(x.k==='@o'){if(dep===0)return j;dep--}}return-1}
  function tplRange(t,o){const seps=[];let dep=0,end=t.length;for(let j=o+1;j<t.length;j++){const x=t[j];if(x.k==='@o')dep++;else if(x.k==='@e'){if(dep===0){end=j;break}dep--}else if(x.k==='@s'&&dep===0)seps.push(j)}return{seps,end}}
  function edNav(e,a){const t=e.t;let o=encl(t,e.cur);
    while(o>=0){const ty=t[o].ty,{seps,end}=tplRange(t,o),s0=[o+1,...seps.map(s=>s+1)],e0=[...seps,end];let b=0;for(let k=0;k<s0.length;k++)if(e.cur>=s0[k]&&e.cur<=e0[k])b=k;
      let nb=-1;if(ty==='frac'){if(a==='down'&&b===0)nb=1;if(a==='up'&&b===1)nb=0}else if(ty==='intg'||ty==='sumx'){if(a==='up'&&b===1)nb=2;if(a==='down'&&b===2)nb=1}else if(ty==='mixed'){if(a==='down'&&b===1)nb=2;if(a==='up'&&b===2)nb=1}else if(ty==='mat'){const c=t[o].c;if(a==='down'&&b+c<s0.length)nb=b+c;if(a==='up'&&b-c>=0)nb=b-c}
      if(nb>=0){e.cur=(ty==='frac'||ty==='mixed'||ty==='mat')&&a==='up'?e0[nb]:s0[nb];return true}o=encl(t,o)}return false}
  function edKeyM(e,a){const t=e.t;
    if(a==='frac'||a==='sqrt'||a==='pow'||a==='xrt'||a==='abs'||a==='logab'||a==='ddx'||a==='intg'||a==='d2x'||a==='sumx'||a==='mixed'){insT(e,mkT(a==='xrt'?'root':a),1);return true}
    if(a==='cbrt'){insT(e,mkT('root',[tok('d3')]),3);return true}if(a==='mixed'){insT(e,mkT('mixed'),1);return true}
    if(a==='tenx'){insT(e,[{d:'10',m:'10',k:'ten'}].concat(mkT('pow')),2);return true}
    if(a==='ex'){insT(e,[{d:'e',m:' e ',k:'ee'}].concat(mkT('pow')),2);return true}
    if(a==='del'){if(e.cur<=0)return true;const p=t[e.cur-1];
      if(p.k==='@s'||p.k==='@e'){e.cur--;return true}
      if(p.k==='@o'){const i=e.cur-1,{seps,end}=tplRange(t,i),rm=[i,...seps,end].filter(j=>j<t.length).sort((x,y)=>y-x);rm.forEach(j=>t.splice(j,1));e.cur--;return true}
      t.splice(e.cur-1,1);e.cur--;return true}
    if(a==='up'||a==='down')return edNav(e,a);
    return edKey(e,a)}
  function parseT(t){let i=0;
    function box(){const s=i,items=[];while(i<t.length){const x=t[i];if(x.k==='@s'||x.k==='@e')break;
        if(x.k==='@o'){const at=i;i++;const bs=[];for(let b=0;b<(x.n||TPN[x.ty]||1);b++){bs.push(box());if(i<t.length)i++}items.push({ty:x.ty,bs,i:at,r:x.r,c:x.c});continue}
        items.push({tk:x,i});i++}return{items,s,e:i}}
    const top=box();while(i<t.length){i++;const more=box();top.items.push(...more.items);top.e=i}return top}
  const OPND=/^d\d$|^dot$|^rp$|^X$|^pi$|^ans$|^ch:|^sq$|^inv$|^ten$|^ee$/;
  function mBox(b){if(!b.items.length)throw{g9:'Syntax'};let s='';
    b.items.forEach((it,k)=>{const p=b.items[k-1];
      if(it.tk){if(it.tk.k==='neg'&&p&&(p.ty||OPND.test(p.tk.k)))throw{g9:'Syntax'};if(it.tk.m==null)throw{g9:'Syntax'};s+=it.tk.m;return}
      const B=it.bs.map(mBox);
      switch(it.ty){case'frac':s+='(('+B[0]+')/('+B[1]+'))';break;case'sqrt':s+='sqrt('+B[0]+')';break;case'root':s+='_root('+B[0]+','+B[1]+')';break;
        case'pow':s+='^('+B[0]+')';break;case'abs':s+='abs('+B[0]+')';break;case'logab':s+='(log('+B[1]+')/log('+B[0]+'))';break;
        case'ddx':s+='_ddx('+JSON.stringify(B[0])+','+B[1]+')';break;case'd2x':s+='_d2x('+JSON.stringify(B[0])+','+B[1]+')';break;case'sumx':s+='_sum('+JSON.stringify(B[0])+','+B[1]+','+B[2]+')';break;case'mixed':s+='_mix('+B[0]+','+B[1]+','+B[2]+')';break;case'intg':s+='_intg('+JSON.stringify(B[0])+','+B[1]+','+B[2]+')';break;
        case'mat':{const rows=[];for(let q=0;q<B.length;q+=it.c)rows.push('['+B.slice(q,q+it.c).join(',')+']');s+='['+rows.join(',')+']';break}}});
    const o=(s.match(/\(/g)||[]).length-(s.match(/\)/g)||[]).length;if(o<0)throw{g9:'Syntax'};return s+')'.repeat(o)}
  const toMM=ts=>mBox(parseT(ts));
  const TOM=ts=>ts.some(x=>x.k&&x.k[0]==='@')?toMM(ts):toM(ts);
  function strFn(s){const c=compile(s),sc=scope();return x=>{sc.X=x;const v=num(c.evaluate(sc));if(!isFinite(v))throw{g9:'Ma'};return v}}
  const EXS={_root:(n,x)=>{if(x<0){if(Number.isInteger(n)&&Math.abs(n)%2===1)return-Math.pow(-x,1/n);throw{g9:'NonReal'}}return Math.pow(x,1/n)},
    _ddx:(s,a)=>{const f=strFn(s),h=1e-3*Math.max(1,Math.abs(a));return(f(a-2*h)-8*f(a-h)+8*f(a+h)-f(a+2*h))/(12*h)},
    _intg:(s,a,b)=>{const f=strFn(s);return a===b?0:simpson(f,a,b)}};
  /* ---------- dựng hình 2D trên lưới điểm: hộp {w, u (số hàng trên đường giữa), d (từ đường giữa xuống), p(x, m)} ---------- */
  const GH=sm=>sm?3:4;
  function gB(s,sm){let w=0;for(const c of s)w+=glyph(c,sm).w;const h=GH(sm);return{w,u:h,d:h,p(x,m){txt(x,m-h,s,{small:sm})}}}
  function rowB(bs){let w=0,u=0,d=0;bs.forEach(b=>{w+=b.w;u=Math.max(u,b.u);d=Math.max(d,b.d)});return{w,u,d,p(x,m){for(const b of bs){b.p(x,m);x+=b.w}}}}
  function supB(c,sm){const o=sm?3:4;return{w:c.w,u:o+c.u,d:Math.max(0,c.d-o),p(x,m){c.p(x,m-o)}}}
  function subB(c,sm){const o=sm?2:3;return{w:c.w,u:Math.max(0,c.u-o),d:o+c.d,p(x,m){c.p(x,m+o)}}}
  function fracB(n,dn){const w=Math.max(n.w,dn.w)+2;return{w,u:n.u+n.d+1,d:dn.u+dn.d+1,p(x,m){for(let i=0;i<w;i++)px(x+i,m-1);n.p(x+Math.floor((w-n.w)/2),m-1-n.d);dn.p(x+Math.floor((w-dn.w)/2),m+1+dn.u)}}}
  function sqrtB(c,idx){const iw=idx?Math.max(0,idx.w-2):0,u=Math.max(c.u+2,idx?idx.u+idx.d+1:0);
    return{w:iw+c.w+6,u,d:c.d,p(x,m){if(idx)idx.p(x,m-1-idx.d);const X0=x+iw,top=m-c.u-2,bot=m+c.d-1;line(X0,m,X0+2,bot);line(X0+2,bot,X0+4,top);for(let i=X0+4;i<=X0+5+c.w;i++)px(i,top);c.p(X0+5,m)}}}
  function absB(c){return{w:c.w+4,u:c.u,d:c.d,p(x,m){for(let j=m-c.u;j<m+c.d;j++){px(x+1,j);px(x+c.w+2,j)}c.p(x+2,m)}}}
  function intB(b,lo,hi){const lw=Math.max(lo.w,hi.w),dx=gB('dx',false),u=Math.max(b.u,hi.u+hi.d+1),d=Math.max(b.d,lo.u+lo.d+1);
    return{w:5+lw+1+b.w+dx.w,u,d,p(x,m){const t=m-u,bt=m+d-1;for(let j=t+1;j<bt;j++)px(x+2,j);px(x+3,t);px(x+4,t);px(x+1,bt);px(x,bt);hi.p(x+5,t+hi.u);lo.p(x+5,bt-lo.d+1);b.p(x+6+lw,m);dx.p(x+6+lw+b.w,m)}}}
  function seqL(bx,sm,top){const h=GH(sm);
    if(!bx.items.length){if(top)return{w:0,u:h,d:h,p(x,m){if(CUR===bx.s)CP={x,m,sm}}};const w=sm?5:6;
      return{w,u:h,d:h,p(x,m){if(CUR===bx.s)CP={x,m,sm};for(let j=m-h+1;j<m+h-1;j++)for(let i=x;i<x+w-1;i++)if((i===x||i===x+w-2||j===m-h+1||j===m+h-2)&&(i+j)%2===0)px(i,j)}}}
    const parts=bx.items.map(it=>{let B;if(it.tk){const k=it.tk.k;B=k==='sq'?supB(gB('2',true),sm):k==='inv'?supB(gB('-1',true),sm):gB(it.tk.d,sm)}else B=tplB(it,sm);return{B,i:it.i}});
    let w=0,u=h,d=h;parts.forEach(q=>{w+=q.B.w;u=Math.max(u,q.B.u);d=Math.max(d,q.B.d)});
    return{w,u,d,p(x,m){for(const q of parts){if(CUR===q.i)CP={x,m,sm};q.B.p(x,m);x+=q.B.w}if(CUR===bx.e)CP={x,m,sm}}}}
  function tplB(it,sm){const L=(k,s)=>seqL(it.bs[k],s);
    switch(it.ty){case'frac':return fracB(L(0,sm),L(1,sm));case'sqrt':return sqrtB(L(0,sm));case'root':return sqrtB(L(1,sm),L(0,true));
      case'pow':return supB(L(0,true),sm);case'abs':return absB(L(0,sm));case'logab':return rowB([gB('log',sm),subB(L(0,true),sm),gB('(',sm),L(1,sm),gB(')',sm)]);
      case'ddx':{const b=L(0,sm),a=L(1,true),bar={w:3,u:Math.max(b.u,4),d:Math.max(b.d,4)+2,p(x,m){for(let j=m-this.u;j<m+this.d;j++)px(x+1,j)}};return rowB([fracB(gB('d',sm),gB('dx',sm)),gB('(',sm),b,gB(')',sm),bar,subB(rowB([gB('x=',true),a]),sm)])}
      case'intg':return intB(L(0,sm),L(1,true),L(2,true));case'mat':return matB(it.bs.map(b=>seqL(b,sm)),it.r,it.c);case'sumx':return sumB(L(0,sm),L(1,true),L(2,true));case'mixed':return rowB([L(0,sm),fracB(L(1,sm),L(2,sm))]);
      case'd2x':{const b=L(0,sm),a=L(1,true),bar={w:3,u:Math.max(b.u,4),d:Math.max(b.d,4)+2,p(x,m){for(let j=m-this.u;j<m+this.d;j++)px(x+1,j)}};return rowB([d2B(sm),gB('(',sm),b,gB(')',sm),bar,subB(rowB([gB('x=',true),a]),sm)])}}return gB('?',sm)}
  function mCur(){if(!CP||!blinkOn)return;const h=CP.sm?3:4;if((st.shift||st.alpha)&&!CP.sm){fill(CP.x,CP.m-4,6,8);txt(CP.x,CP.m-4,st.shift?'S':'A',{inv:true});return}for(let j=CP.m-h;j<CP.m+h;j++)px(CP.x,j)}
  /* ---------- kết quả dạng phân số, căn, π (HDSD tr. 2-4, 2-5); kiểm tra số bằng sai số rất nhỏ ---------- */
  const SQF=[];for(let b=2;b<1000;b++){let ok=true;for(let q=2;q*q<=b;q++)if(b%(q*q)===0){ok=false;break}if(ok)SQF.push([b,Math.sqrt(b)])}
  function ratOf(v,maxD=999,tl=1e-11){if(!isFinite(v))return null;const a=Math.abs(v);for(let d=1;d<=maxD;d++){const n=Math.round(a*d);if(Math.abs(a*d-n)<=tl*Math.max(1,a*d))return{n:v<0?-n:n,d}}return null}
  const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
  const okDig=r=>{const n=Math.abs(r.n),w=Math.floor(n/r.d),m=n%r.d;return(w?String(w).length:0)+String(m).length+String(r.d).length<=9&&String(r.d).length<=3};
  function exact(v,fl){if(!isFinite(v)||Math.abs(v)>=1e10)return null;const r=ratOf(v);if(r&&r.d===1)return null;if(r&&okDig(r))return{k:'q',n:r.n,d:r.d};
    if(fl.sqrt)for(let C=1;C<100;C++){const vc=v*C,tl=1e-13*Math.max(1,Math.abs(vc));for(const[b,s]of SQF)for(let A=1;A<100;A++){const As=A*s;for(const sg of[1,-1]){const D=vc-sg*As,Dr=Math.round(D);if(Math.abs(D-Dr)<=tl&&Math.abs(Dr)<1e4){const g=gcd(gcd(Dr,A),C);return{k:'r',D:Dr/g,A:sg*A/g,b,C:C/g}}}}}
    if(fl.pi){const q=ratOf(v/Math.PI,999);if(q&&Math.abs(q.n)<1e6)return{k:'p',n:q.n,d:q.d}}return null}
  function exB(x){if(x.k==='q'){const f=fracB(gB(String(Math.abs(x.n))),gB(String(x.d)));return x.n<0?rowB([gB('-'),f]):f}
    if(x.k==='p'){const s=(Math.abs(x.n)===1?'':String(Math.abs(x.n)))+'π',b=x.d===1?gB(s):fracB(gB(s),gB(String(x.d)));return x.n<0?rowB([gB('-'),b]):b}
    const rad=[];if(Math.abs(x.A)!==1)rad.push(gB(String(Math.abs(x.A))));rad.push(sqrtB(gB(String(x.b))));
    let neg=false,numB;if(x.D===0){neg=x.A<0;numB=rowB(rad)}else numB=rowB([gB(String(x.D)+(x.A<0?'-':'+')),...rad]);
    const b=x.C===1?numB:fracB(numB,gB(String(x.C)));return neg?rowB([gB('-'),b]):b}
  /* ---------- RUN·MAT ở chế độ Math ---------- */
  function exeRunM(){const R=st.run;if(!R.ed.t.length)return;
    const ts=R.ed.t,si=ts.findIndex(t=>t.k==='sto');let tgt=null,ex=ts;
    if(si>=0){const rest=ts.slice(si+1);if(rest.length!==1||!/^ch:[A-Zrθ]$/.test(rest[0].k)&&rest[0].k!=='X')return pop([ERRS.Syntax,'','Press:[EXIT]'],'err');tgt=rest[0].k==='X'?'X':rest[0].k.slice(3).replace('θ','theta');ex=ts.slice(0,si)}
    const ed=R.ed;R.ed=ED();R.mb=0;
    withMath(()=>{try{const v=evalT(ex);if(tgt)st.vars[tgt]=v;st.ans=v;const ans=ex.some(t=>t.k==='ans');
        const fl={sqrt:ans||ex.some(t=>t.k==='sqrt'||t.k==='cbrt'||t.ty==='sqrt'||t.ty==='root'||t.ty==='pow'),pi:ans||ex.some(t=>t.k==='pi'||/^a(sin|cos|tan)$/.test(t.k))};
        const xd=exact(v,fl);R.hist.push({m:true,tk:ed.t.slice(),v,ex:xd,dec:false});if(R.hist.length>30)R.hist.shift()}
      catch(e){if(!R.ed.t.length)R.ed=ed;pop([ERRS[e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()},()=>{R.ed=ed;pop(['Cannot load','math.js','Press:[EXIT]'],'err');draw()})}
  const MBAR={0:['','','','MATH','',''],1:['','logab','Abs','d/dx','d²/dx²','▷'],2:['∫dx','Σ(','','','','▷']};
  function runKeyM(a){const R=st.run;
    if(R.mb){if(a==='exit'){R.mb=0;return}const m={1:{F2:'logab',F3:'abs',F4:'ddx',F5:'d2x'},2:{F1:'intg',F2:'sumx'}}[R.mb][a];if(m){edKeyM(R.ed,m);R.mb=0;return}if(a==='F6'){R.mb=R.mb===1?2:1;return}}
    else if(a==='F4'){R.mb=1;return}
    if(a==='exe')return exeRunM();if(a==='ac'){R.ed=ED();R.mb=0;return}if(a==='quit'){R.ed=ED();return}
    if(a==='sd'){const h=R.hist[R.hist.length-1];if(h&&h.ex&&!R.ed.t.length)h.dec=!h.dec;return}
    if(['add','sub','mul','div','pow','sq','inv','sto'].includes(a)&&!R.ed.t.length&&R.hist.length){R.ed.t.push(ansTok());R.ed.cur=1}
    edKeyM(R.ed,a)}
  function drawRunM(){const R=st.run,items=[];
    CUR=-1;for(const h of R.hist){if(!h.m)continue;items.push({b:seqL(parseT(h.tk),false,true),al:'l'});items.push({b:h.mat?(h.mat.length>6||h.mat[0].length>6?gB('MatAns'):matRB(h.mat)):h.list?gB(h.out):h.dec||!h.ex?gB(fmt(h.v)):exB(h.ex),al:'r'})}
    CUR=R.ed.cur;CP=null;items.push({b:seqL(parseT(R.ed.t),false,true),al:'l',ed:true});
    const HH=56,hs=items.map(o=>o.b.u+o.b.d+1),tot=hs.reduce((a,b)=>a+b,0);let y=tot<=HH?0:HH-tot;
    items.forEach((o,k)=>{const yy=y;y+=hs[k];if(yy+hs[k]<=0)return;const m=yy+o.b.u;
      if(o.ed){let off=0;if(o.b.w>W-2){DRY=true;CP=null;o.b.p(0,m);DRY=false;const cx=CP?CP.x:0;off=Math.max(0,Math.min(cx-(W-8),o.b.w-W+2));CP=null}o.b.p(-off,m)}
      else o.b.p(o.al==='r'?W-1-o.b.w:0,m)});
    CUR=-1;mCur();runFbar()}
  /* ---------- SET UP ---------- */
  const SUR=[['Input/Output','io',['Math','Line']],['Angle','angle',['Deg','Rad','Gra']],['Draw Type','draw',['Con','Plot']]];
  const LBLB=['graph','gview','vwin','table','tview','recur','rtab','rset','rweb','tvm'],SURx=()=>{const s=SURx0();return LBLB.includes(st.su.back)?s.concat(st.su.back==='tvm'?[]:[['Derivative','deriv',['On','Off']],['Coord','coord',['On','Off']],['Grid','grid',['On','Off']],['Axes','axes',['On','Off']]],[['Label','label',['On','Off']]]):s},SURx0=()=>st.su.back==='stat'?SUR.concat([['Resid List','resid',['None','LIST']]]):st.su.back==='tvm'?SUR.concat([['Payment','pay',['BGN','END']],['Date Mode','dmode',['365','360']],['Periods/YR.','pyr',['Annu','Semi']]]):['recur','rtab','rset','rweb'].includes(st.su.back)?SUR.concat([['Σ Display','rsig',['On','Off']]]):SUR;
  function drawSetup2(){const S_=SURx();if(st.su.row>=S_.length)st.su.row=0;const tp=Math.max(0,st.su.row-6);S_.forEach(([l,k],i)=>{const y=(i-tp)*8;if(y<0||y>48)return;txt(0,y,l);txt(72,y,':'+(k==='resid'?(st.resid<0?'None':'List'+(st.resid+1)):st[k]));if(i===st.su.row)invR(0,y,W,8)});
    const r=S_[st.su.row];fbar(r[1]==='resid'&&st.su.lp?['','','','','','']:r[2].concat(['','','','','','']).slice(0,6));if(st.su.lp){fill(14,20,100,18,0);rect(14,20,100,18);txt(18,25,'List No: 1 to 6')}}
  function setupKey2(a){const U=st.su,SUR=SURx();
    if(U.lp){const d=/^d([1-6])$/.exec(a);if(d){st.resid=+d[1]-1;U.lp=false}else if(a==='exit')U.lp=false;return}
    if(a==='up'){U.row=(U.row+SUR.length-1)%SUR.length;return}if(a==='down'){U.row=(U.row+1)%SUR.length;return}
    if(SUR[U.row][1]==='resid'){if(a==='F1')st.resid=-1;else if(a==='F2')lqOpen('',n=>{st.resid=n});if(!(a==='exit'||a==='exe'||a==='quit'))return}
    const r=SUR[U.row],i=/^F([1-6])$/.exec(a);if(i&&r[2][+i[1]-1]){const v=r[2][+i[1]-1];if(r[1]==='io'&&st.io!==v){st.run.hist=[];st.run.ed=ED();st.run.mb=0}st[r[1]]=v}
    if(a==='exit'||a==='exe'||a==='quit')st.app=U.back}
  /* ---------- GRAPH: TYPE Y=, r=, Parm, X= (HDSD tr. 5-6) ---------- */
  const TYL={Y:'Y=',r:'r=',P:'Parm',X:'X='},VK={r:'ch:θ',P:'ch:T',X:'ch:Y'};
  function listRows(){const r=[];st.fns.forEach((f,k)=>{const ty=f.ty||'Y';if(ty==='P'){r.push({k,sub:0,lab:'Xt'+(k+1)});r.push({k,sub:1,lab:'Yt'+(k+1)})}else r.push({k,sub:0,lab:{Y:'Y',r:'r',X:'X'}[ty]+(k+1)})});return r}
  function listCi(L,rows){let ci=rows.findIndex(r=>r.k===L.row&&r.sub===(L.sub||0));if(ci<0){ci=rows.findIndex(r=>r.k===L.row);L.sub=0}return Math.max(0,ci)}
  function drawList(L,title,bar){const f0=st.fns[L.row];T(0,0,title.replace(/:.*$/,':')+TYL[f0.ty||'Y']);const rows=listRows(),ci=listCi(L,rows),n=6;
    if(ci<L.top)L.top=ci;if(ci>=L.top+n)L.top=ci-n+1;
    for(let i=0;i<n;i++){const R=rows[L.top+i];if(!R)break;const f=st.fns[R.k],y=(i+1)*8,cur=L.top+i===ci,ts=(R.sub?f.t2:f.t)||[];let x=txt(0,y,R.lab);
      const eq=f.on&&f.t.length&&(f.ty!=='P'||(f.t2&&f.t2.length));x=txt(x,y,'=',{inv:eq,clr:true});
      if(cur&&L.ed){const s=edStr(L.ed),c=edCur(L.ed),room=Math.floor((W-x)/6),off=Math.max(0,c-room+1);txt(x,y,s.slice(off,off+room));cursorAt(x+(c-off)*6,y)}
      else{const s=ts.map(t=>t.d).join(''),room=Math.floor((W-x)/6);txt(x,y,s.length>room?s.slice(0,room-1)+'▸':s);if(cur)invR(0,y,W,8)}}
    fbar(L.tm?['Y=','r=','Parm','X=','','']:bar)}
  function mvList(L,d){const rows=listRows(),ci=listCi(L,rows),ni=Math.max(0,Math.min(rows.length-1,ci+d));L.row=rows[ni].k;L.sub=rows[ni].sub}
  function listKey(L,a,isTable){const f=st.fns[L.row],ty=f.ty||'Y',fld=(L.sub&&ty==='P')?'t2':'t';
    if(L.tm){L.tm=0;const m={F1:'Y',F2:'r',F3:'P',F4:'X'}[a];if(m){f.ty=m;if(m==='P')f.t2=f.t2||[];L.sub=0}return}
    const commit=()=>{f[fld]=L.ed.t.slice();if(f.t.length)f.on=true;L.ed=null};
    if(L.ed&&/^F\d$/.test(a))commit();
    if(L.ed){if(a==='exe'||a==='down'||a==='up'){commit();mvList(L,a==='up'?-1:1);return}if(a==='exit'||a==='ac'){L.ed=null;return}
      if(a==='X'&&ty!=='Y'){edKey(L.ed,VK[ty]);return}if(edKey(L.ed,a))return}
    if(a==='up'){mvList(L,-1);return}if(a==='down'){mvList(L,1);return}
    if(a==='left'||a==='right'){L.ed=ED(f[fld]||[]);if(a==='left')L.ed.cur=0;return}
    if(a==='F1'){f.on=!f.on;return}if(a==='F2'){if(f.t.length||(f.t2&&f.t2.length))pop(['Delete Function?','','Yes:[F1]  No:[F6]'],'del');return}
    if(a==='F3'){L.tm=1;return}if(a==='del')return;
    if(!isTable&&(a==='F6'||a==='exe'))return startDraw('graph');
    if(isTable&&a==='F5'){st.app='tset';st.tset.row=0;st.tset.ed=null;return}
    if(isTable&&(a==='F6'||a==='exe'))return makeTable();
    const t=tok(a);if(t){L.ed=ED();edKey(L.ed,a==='X'&&ty!=='Y'?VK[ty]:a)}}
  function fnV(ts,v){if(!ts||!ts.length)return null;let code;try{code=compile(TOM(ts))}catch(e){return null}const sc=scope();return x=>{sc[v]=x;try{const r=num(code.evaluate(sc));return isFinite(r)?r:NaN}catch(e){return NaN}}}
  /* dãy điểm [x, y] của đồ thị kiểu X=, r=, Parm; dùng chung cho màn hình 127×63 (ny = 62) và màn hình lớn */
  function gxPts(f,V,ny){const ty=f.ty||'Y';
    if(ty==='X'){const fn=fnV(f.t,'Y');if(!fn)return null;const dy=(V.ymax-V.ymin)/ny,a=[];for(let q=0;q<=ny;q++){const y=V.ymax-q*dy;a.push([fn(y),y])}return a}
    let fx,fy;if(ty==='r'){const fr=fnV(f.t,'theta');if(!fr)return null;const k=AF();fx=t=>fr(t)*Math.cos(t*k);fy=t=>fr(t)*Math.sin(t*k)}
    else{if(!f.t2||!f.t2.length)return null;fx=fnV(f.t,'T');fy=fnV(f.t2,'T');if(!fx||!fy)return null}
    const s=V.tptch;if(!s||!isFinite(s)||(V.tmax-V.tmin)/s<0)return null;const n=Math.min(5000,Math.floor((V.tmax-V.tmin)/s+1e-9)),a=[];
    for(let i=0;i<=n;i++){const t=V.tmin+i*s;a.push([fx(t),fy(t)])}return a}
  function plotOther(){const V=st.vw;st.fns.forEach(f=>{const ty=f.ty||'Y';if(ty==='Y'||!f.on||!f.t.length)return;const a=gxPts(f,V,62);if(!a)return;
    if(ty==='X'){let prev=null;for(let q=0;q<=62;q++){const x=a[q][0];if(!isFinite(x)){prev=null;continue}const p=X2P(x);if(p<-300||p>430){prev=null;continue}if(st.draw==='Plot'||!prev)px(p,q);else line(prev[0],prev[1],p,q);prev=[p,q]}return}
    let prev=null;
    for(const[x,y]of a){if(!isFinite(x)||!isFinite(y)){prev=null;continue}const p=X2P(x),q=Y2P(y);if(Math.abs(p)>2000||Math.abs(q)>2000){prev=null;continue}if(st.draw==='Plot'||!prev)px(p,q);else line(prev[0],prev[1],p,q);prev=[p,q]}})}
  VWR.push(['Tθmin','tmin'],[' max','tmax'],[' ptch','tptch']);
  const tInit=()=>{const r=st.angle==='Deg'?360:st.angle==='Gra'?400:2*Math.PI;return{tmin:0,tmax:r,tptch:r/100}};
  /* ---------- lưới ô số dùng chung cho EQUA, STAT ---------- */
  function drawGrid(V,o){if(V.r<V.top)V.top=V.r;if(V.r>=V.top+o.vr)V.top=V.r-o.vr+1;if(V.c<V.left)V.left=V.c;if(V.c>=V.left+o.vc)V.left=V.c-o.vc+1;
    for(let ri=0;ri<o.vr;ri++){const r=V.top+ri;if(r>=o.nr)break;const s=o.idx(r);txt(o.iw-2-[...s].length*4,o.y0+ri*8+1,s,{small:true})}
    for(let ci=0;ci<o.vc;ci++){const c=V.left+ci;if(c>=o.nc)break;const x=o.iw+ci*o.cw;
      o.hdr(c).forEach((h,hi)=>{const w=[...h].reduce((n,ch)=>n+glyph(ch,o.hsm).w,0);txt(x+Math.max(0,Math.floor((o.cw-w)/2)),hi*8+(o.hsm?1:0),h,{small:o.hsm})});
      for(let ri=0;ri<o.vr;ri++){const r=V.top+ri,y=o.y0+ri*8;if(r>=o.nr)break;const v=o.get(r,c);if(v!==undefined){const s=fmtN(v,7);txt(x+o.cw-2-[...s].length*4,y+1,s,{small:true})}if(r===V.r&&c===V.c&&!V.ed)invR(x,y,o.cw-1,8)}
      for(let j=0;j<o.y0+o.vr*8;j+=2)px(x-1,j)}}
  function gBottom(V,v){if(V.ed){const s=edStr(V.ed),c=edCur(V.ed),off=Math.max(0,c-20);txt(0,48,s.slice(off,off+21));cursorAt((c-off)*6,48)}else if(v!==undefined&&v!==null&&isFinite(v)){const s=fmt(v);txt(W-[...s].length*6,48,s)}}
  function cellEd(V,a,commit,adv){
    if(V.ed){if(a==='exe'){const ed=V.ed;withMath(()=>{try{commit(evalT(ed.t));V.ed=null;adv()}catch(e){pop([ERRS[e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()});return true}
      if(a==='exit'||a==='ac'){V.ed=null;return true}if(a==='up'||a==='down'){V.ed=null;return false}edKey(V.ed,a);return true}
    const t=tok(a);if(t&&a!=='sto'&&a!=='='){V.ed=ED();edKey(V.ed,a);return true}return false}
  const cl=x=>{if(!isFinite(x))return x;const r=+x.toPrecision(12);return Math.abs(r)<1e-13?0:r};
  /* 15/12/2026: mỗi hàng chia cho lũy thừa của 2 gần phần tử lớn nhất của nó (không sinh sai số làm tròn; hệ có hàng lệch thang 1e6 và 1e-8), ngưỡng pivot theo độ lớn từng cột */
  function solveLin(A){const n=A.length,M=A.map(r=>{const m=Math.max(...r.slice(0,n).map(Math.abs)),q=m?2**Math.round(Math.log2(m)):1;return r.map(v=>v/q)});let mx=0;M.forEach(r=>r.slice(0,n).forEach(v=>mx=Math.max(mx,Math.abs(v))));if(!mx)return null;
    const cm=[];for(let j=0;j<n;j++)cm[j]=Math.max(...M.map(r=>Math.abs(r[j])));
    for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(M[k][i])>Math.abs(M[p][i]))p=k;if(!(Math.abs(M[p][i])>1e-12*cm[i]))return null;[M[p],M[i]]=[M[i],M[p]];
      for(let k=0;k<n;k++)if(k!==i){const f=M[k][i]/M[i][i];if(f)for(let j=i;j<=n;j++)M[k][j]-=f*M[i][j]}}return M.map((r,i)=>r[n]/r[i])}
  function lbl(x,y,s){if(s[0]==='ˆ'){const e=txt(x,y,s.slice(1));px(x+1,y+1);px(x+2,y);px(x+3,y+1);return e}if(s[0]==='‾'){txt(x,y,s.slice(1));for(let i=0;i<5;i++)px(x+i,y+1);return x+6*(s.length-1)}return txt(x,y,s)}
  function drawRes(V,title,rows,bar){let y=0;if(title){txt(0,0,title);y=8}const vis=(bar?7:8)-(title?1:0);V.rt=Math.max(0,Math.min(V.rt||0,rows.length-vis));
    for(let i=0;i<vis;i++){const R=rows[V.rt+i];if(!R)break;const yy=y+i*8;lbl(0,yy,R[0]);if(R[1]===null)continue;const x=txt(36,yy,'=');if(R[2]){R[2].p(x,yy+4);continue}const s=typeof R[1]==='string'?R[1]:fmtN(R[1],14);txt(x,yy,s)}
    if(bar)fbar(bar)}
  const NA=n=>pop([n,'Not available','Press:[EXIT]'],'info');
  /* ---------- EQUA (HDSD chương 4): SIML 2 đến 6 ẩn, POLY bậc 2 đến 6, SOLV ---------- */
  const EQ={scr:'top',bar:null,kind:null,n:2,A:[[0,0,0],[0,0,0]],r:0,c:0,top:0,left:0,ed:null,res:[],rt:0,
    sv:{t:[],ed:null,row:0,top:0,lo:-9e99,hi:9e99,res:null}};st.eq=EQ;const SV=EQ.sv;
  const COLS='abcdefg';
  function eqInit(kind,n){const R=kind==='siml'?n:1;EQ.kind=kind;EQ.n=n;EQ.A=Array.from({length:R},()=>Array(n+1).fill(0));Object.assign(EQ,{r:0,c:0,top:0,left:0,ed:null,scr:'mat'})}
  /* 15/12/2026: chia mọi hệ số cho lũy thừa của 2 gần hệ số lớn nhất (chính xác, không làm tròn) để b² − 4ac không tràn (1e200) hay tụt (1e-200) */
  function polyR(c){while(c.length>1&&c[0]===0)c=c.slice(1);{const m=Math.max(...c.map(Math.abs));if(m>0&&isFinite(m)){const q=2**Math.round(Math.log2(m));c=c.map(v=>v/q)}}const n=c.length-1;if(n<1)return null;
    if(n===1)return[{re:-c[1]/c[0],im:0}];
    if(n===2){const[a,b,d]=c,D=b*b-4*a*d;if(D>=0){const s=Math.sqrt(D),q=-(b+(b>=0?s:-s))/2;let x1=q/a,x2=q!==0?d/q:0;if(D===0)x1=x2=-b/(2*a);return[x1,x2].sort((u,v)=>v-u).map(re=>({re,im:0}))}
      const re=-b/(2*a),im=Math.sqrt(-D)/(2*Math.abs(a));return[{re,im},{re,im:-im}]}
    const p=c.map(x=>x/c[0]),R=1+Math.max(...p.slice(1).map(Math.abs));let z=[...Array(n)].map((_,k)=>{const t=2*Math.PI*k/n+.4;return[R*.5*Math.cos(t),R*.5*Math.sin(t)]});
    const ev=(zr,zi)=>{let r=0,i=0;for(const k of p){const nr=r*zr-i*zi+k;i=r*zi+i*zr;r=nr}return[r,i]};
    for(let it=0;it<3000;it++){let mx=0;z=z.map(([zr,zi],j)=>{let dr=1,di=0;z.forEach(([wr,wi],k)=>{if(k!==j){const ar=zr-wr,ai=zi-wi,nr=dr*ar-di*ai;di=dr*ai+di*ar;dr=nr}});const[fr,fi]=ev(zr,zi),den=dr*dr+di*di||1e-300,qr=(fr*dr+fi*di)/den,qi=(fi*dr-fr*di)/den;mx=Math.max(mx,Math.hypot(qr,qi));return[zr-qr,zi-qi]});if(mx<1e-15)break}
    const pv=x=>p.reduce((s,k)=>s*x+k,0),sc=x=>p.reduce((s,k)=>s*Math.abs(x)+Math.abs(k),0);
    const out=z.map(([re,im])=>{if(Math.abs(im)<1e-3*Math.max(1,Math.abs(re))){const q=ratOf(re,100,1e-4);if(q){const v=q.n/q.d;if(Math.abs(pv(v))<=1e-13*sc(v))return{re:v,im:0}}}if(Math.abs(im)<1e-7*Math.max(1,Math.abs(re))){im=0;for(let k=0;k<50;k++){const h=1e-7*Math.max(1,Math.abs(re)),d=(pv(re+h)-pv(re-h))/(2*h);if(!d)break;const nx=re-pv(re)/d;if(Math.abs(nx-re)<1e-15*Math.max(1,Math.abs(re))){re=nx;break}re=nx}
        const q=ratOf(re,100,1e-5);if(q){const v=q.n/q.d;if(Math.abs(pv(v))<=1e-13*sc(v))re=v}}return{re,im}});
    return out}
  const cStr=z=>{const re=cl(z.re),im=cl(z.im);if(!im)return null;const a=Math.abs(im),is=(a===1?'':fmt(a))+'i';return re?fmt(re)+(im<0?'-':'+')+is:(im<0?'-':'')+is};
  function eqSolve(){const E=EQ;let xs;
    if(E.kind==='siml'){const r=solveLin(E.A);if(!r||!r.every(isFinite))return pop(['Ma ERROR','','Press:[EXIT]'],'err');xs=r.map(v=>({re:cl(v),im:0}))}
    else{if(!E.A[0][0])return pop(['Ma ERROR','','Press:[EXIT]'],'err');const r=polyR(E.A[0].slice());if(!r)return pop(['Ma ERROR','','Press:[EXIT]'],'err');xs=r.map(z=>({re:z.re,im:cl(z.im)})).sort((u,v)=>(u.im!==0)-(v.im!==0)||cl(v.re)-cl(u.re)||v.im-u.im)}
    E.res=xs.map((z,i)=>{const lab='X'+(i+1),cs=cStr(z);if(cs)return[lab,cs];const x=st.io==='Math'?exact(z.re,{sqrt:E.kind==='poly',pi:false}):null;return[lab,cl(z.re),x?exB(x):null]});E.rt=0;E.scr='res'}
  function drawEqua(){const E=EQ;
    if(E.scr==='top'){txt(0,8,'Simultaneous');txt(0,16,'Polynomial');txt(0,24,'Solver');
      if(E.bar){txt(0,40,E.bar==='siml'?'Number Of Unknowns?':'Polynomial Degree?');fbar(['2','3','4','5','6',''])}else fbar(['SIML','POLY','SOLV','','',''])}
    else if(E.scr==='mat'){const nc=E.A[0].length;drawGrid(E,{nr:E.A.length,nc,vc:4,vr:5,iw:10,cw:29,y0:8,hdr:c=>[COLS[c]],hsm:false,get:(r,c)=>E.A[r][c],idx:r=>String(r+1)});gBottom(E,E.A[E.r][E.c]);fbar(['SOLV','','CLR','','',''])}
    else if(E.scr==='res'){const rows=E.res.map(r=>r[2]?[r[0],r[1],r[2]]:r);let y=0;E.rt=Math.max(0,Math.min(E.rt,rows.length-1));
      for(let i=E.rt;i<rows.length;i++){const R=rows[i],h=R[2]?Math.max(8,R[2].u+R[2].d+1):8;if(y+h>56)break;const m=y+(R[2]?R[2].u:4);txt(0,m-4,R[0]);if(R[2])R[2].p(W-1-R[2].w,m);else{const s=typeof R[1]==='string'?R[1]:fmt(R[1]);txt(W-[...s].length*6,m-4,s.length>17?s.slice(0,17):s)}y+=h}
      fbar(['REPT','','','','',''])}
    else if(E.scr==='solv')drawSolv();else if(E.scr==='svres'){const r=SV.res;drawRes({rt:0},'',[[r.v,r.x],['Lft',r.l],['Rgt',r.r]],['REPT','','','','',''])}}
  function eqKey(a){const E=EQ;
    if(E.scr==='top'){if(E.bar){const n={F1:2,F2:3,F3:4,F4:5,F5:6}[a];if(n){const k=E.bar;E.bar=null;if(E.kind===k&&E.n===n)E.scr='mat';else eqInit(k,n);E.r=E.c=0;return}if(a==='exit')E.bar=null;return}
      if(a==='F1')E.bar='siml';else if(a==='F2')E.bar='poly';else if(a==='F3'){E.scr='solv';SV.row=0;SV.ed=null}return}
    if(E.scr==='mat'){const nr=E.A.length,nc=E.A[0].length;
      if(cellEd(E,a,v=>{E.A[E.r][E.c]=v},()=>{if(E.c<nc-1)E.c++;else if(E.r<nr-1){E.r++;E.c=0}}))return;
      if(a==='up')E.r=Math.max(0,E.r-1);else if(a==='down')E.r=Math.min(nr-1,E.r+1);else if(a==='left')E.c=Math.max(0,E.c-1);else if(a==='right')E.c=Math.min(nc-1,E.c+1);
      else if(a==='F1'||a==='exe')eqSolve();else if(a==='F3')E.A.forEach(r=>r.fill(0));else if(a==='exit'){E.scr='top';E.bar=null}return}
    if(E.scr==='res'){if(a==='up')E.rt=Math.max(0,E.rt-1);else if(a==='down')E.rt=Math.min(E.res.length-1,E.rt+1);else if(a==='F1'||a==='exit')E.scr='mat';return}
    if(E.scr==='solv')return svKey(a);
    if(E.scr==='svres'){if(a==='F1'||a==='exit'||a==='exe')E.scr='solv'}}
  /* SOLV: Eq, bảng biến, Lower, Upper; giải bằng Newton (HDSD tr. 4-4) */
  function svVars(){const s=new Set();SV.t.forEach(t=>{if(t.k==='X')s.add('X');const m=/^ch:([A-Z])$/.exec(t.k);if(m)s.add(m[1])});return[...s].sort()}
  function svRows(){return[{k:'eq'},...svVars().map(v=>({k:'v',v})),{k:'lo'},{k:'hi'}]}
  function drawSolv(){const rows=svRows();SV.row=Math.min(SV.row,rows.length-1);const vis=7;if(SV.row<SV.top)SV.top=SV.row;if(SV.row>=SV.top+vis)SV.top=SV.row-vis+1;
    for(let i=0;i<vis;i++){const R=rows[SV.top+i];if(!R)break;const y=i*8,cur=SV.top+i===SV.row;
      const lab=R.k==='eq'?'Eq:':R.k==='v'?R.v+'=':R.k==='lo'?'Lower=':'Upper=';const x=txt(0,y,lab);
      if(cur&&SV.ed){const s=edStr(SV.ed),c=edCur(SV.ed),room=Math.floor((W-x)/6),off=Math.max(0,c-room+1);txt(x,y,s.slice(off,off+room));cursorAt(x+(c-off)*6,y);continue}
      const s=R.k==='eq'?edStr({t:SV.t}):fmt(R.k==='v'?st.vars[R.v]:R.k==='lo'?SV.lo:SV.hi),room=Math.floor((W-x)/6);txt(x,y,s.length>room?s.slice(0,room-1)+'▸':s);if(cur)invR(0,y,W,8)}
    fbar(['','','','','','SOLV'])}
  function svKey(a){const rows=svRows(),R=rows[Math.min(SV.row,rows.length-1)];
    if(R.k==='eq'){if(SV.ed){if(a==='exe'||a==='down'||a==='up'){SV.t=SV.ed.t.slice();SV.ed=null;if(a!=='up')SV.row=Math.min(1,svRows().length-1);return}if(a==='exit'||a==='ac'){SV.ed=null;return}if(/^F\d$/.test(a)){SV.t=SV.ed.t.slice();SV.ed=null}else{edKey(SV.ed,a);return}}
      else{if(a==='left'||a==='right'){SV.ed=ED(SV.t);if(a==='left')SV.ed.cur=0;return}const t=tok(a);if(t&&a!=='sto'){SV.ed=ED();edKey(SV.ed,a);return}}}
    else if(cellEd(SV,a,v=>{if(R.k==='v')st.vars[R.v]=v;else if(R.k==='lo')SV.lo=v;else SV.hi=v},()=>{SV.row=Math.min(SV.row+1,rows.length-1)}))return;
    if(a==='up')SV.row=Math.max(0,SV.row-1);else if(a==='down')SV.row=Math.min(rows.length-1,SV.row+1);
    else if(a==='exit'){EQ.scr='top';EQ.bar=null}else if(a==='F6'&&R.k==='v')withMath(()=>{svSolve(R.v);draw()})}
  function svSolve(v){const ix=SV.t.map((t,i)=>t.k==='='?i:-1).filter(i=>i>=0);if(ix.length>1||!SV.t.length)return pop(['Syntax ERROR','','Press:[EXIT]'],'err');
    const Lt=ix.length?SV.t.slice(0,ix[0]):SV.t,Rt=ix.length?SV.t.slice(ix[0]+1):[{d:'0',m:'0',k:'d0'}];
    let cL,cR;try{cL=compile(TOM(Lt));cR=compile(TOM(Rt))}catch(e){return pop([ERRS[e&&e.g9]||'Syntax ERROR','','Press:[EXIT]'],'err')}
    const sc=scope(),side=(c,x)=>{sc[v]=x;try{return num(c.evaluate(sc))}catch(e){return NaN}},f=x=>side(cL,x)-side(cR,x);
    const x=newton(f,st.vars[v]||0,SV.lo,SV.hi);if(!isFinite(x))return pop(['Ma ERROR','','Press:[EXIT]'],'err');if(x<SV.lo||x>SV.hi)return pop(['Range ERROR','','Press:[EXIT]'],'err');
    const xr=cl(x);st.vars[v]=xr;SV.res={v,x:xr,l:cl(side(cL,xr)),r:cl(side(cR,xr))};EQ.scr='svres'}
  function newton(f,x0,lo,hi){let x=x0;
    for(let i=0;i<200;i++){const fx=f(x);if(!isFinite(fx))break;if(fx===0)return x;const h=1e-6*Math.max(1,Math.abs(x)),d=(f(x+h)-f(x-h))/(2*h);if(!isFinite(d)||d===0)break;
      const nx=x-fx/d;if(Math.abs(nx-x)<=1e-14*Math.max(1,Math.abs(x))){if(Math.abs(f(nx))<1e-9*Math.max(1,Math.abs(f(x0))))return nx;break}x=nx}
    for(let R=1;R<=1e7;R*=4){const a=Math.max(lo,x0-R),b=Math.min(hi,x0+R),N=80;let pa=a,fa=f(a);for(let k=1;k<=N;k++){const xb=a+(b-a)*k/N,fb=f(xb);if(isFinite(fa)&&isFinite(fb)){if(fa===0)return pa;if((fa<0)!==(fb<0)){const r=bis(f,pa,xb);if(Math.abs(f(r))<1e-6*Math.max(1,Math.abs(fa),Math.abs(fb)))return r}}pa=xb;fa=fb}}
    return NaN}
  /* ---------- STAT (HDSD chương 6): List 1 đến List 6, 1VAR, 2VAR, hồi quy, đồ thị phân tán ---------- */
  const SD={L:Array.from({length:6},()=>[]),r:0,c:0,top:0,left:0,ed:null,bar:0,scr:'list',res:[],rt:0,title:'',set:{x1:0,f1:-1,x2:0,y2:1,f2:-1},srow:0};st.sd=SD;
  const SBAR={0:['GRPH','CALC','TEST','INTR','DIST','▷'],1:['','','DEL','DEL-A','INS','▷'],calc:['1VAR','2VAR','REG','','','SET'],reg1:['X','Med','X^2','X^3','X^4','▷'],reg2:['Log','ae^bx','ab^x','Pwr','Sin','▷'],reg3:['Lgst','','','','','▷'],regx:['ax+b','a+bx','','','',''],rexp:['ae^bx','ab^x','','','',''],grph:['GPH1','','','','','']};
  const SSR=[['1Var XList','x1',0],['1Var Freq','f1',1],['2Var XList','x2',0],['2Var YList','y2',0],['2Var Freq','f2',1]];
  function d2(xk,yk,fk){const s=SD.set,x=SD.L[s[xk]],y=yk?SD.L[s[yk]]:null,f=s[fk]<0?null:SD.L[s[fk]];
    if(!x.length||(y&&y.length!==x.length)||(f&&f.length!==x.length))throw{g9:'Dim'};const w=f||x.map(()=>1);if(w.some(v=>v<0))throw{g9:'Ma'};return{x,y,w,n:w.reduce((a,b)=>a+b,0)}}
  const mean=(a,w,n)=>a.reduce((s,v,i)=>s+v*w[i],0)/n;
  function sums(a,w,n){let S=0,S2=0;a.forEach((v,i)=>{S+=v*w[i];S2+=v*v*w[i]});const m=S/n;let ss=0;a.forEach((v,i)=>ss+=w[i]*(v-m)**2);return{m,S,S2,sg:Math.sqrt(ss/n),s:n>1?Math.sqrt(ss/(n-1)):NaN}}
  function oneVar(){const{x,w,n}=d2('x1',null,'f1');if(!(n>0))throw{g9:'Ma'};const A=sums(x,w,n);
    const med=a=>{const k=a.length;return k%2?a[(k-1)/2]:(a[k/2-1]+a[k/2])/2};let Q1=NaN,Md=NaN,Q3=NaN;
    if(w.every(Number.isInteger)&&n<=1e5){const e=[];x.forEach((v,i)=>{for(let k=0;k<w[i];k++)e.push(v)});e.sort((a,b)=>a-b);if(e.length===1)Q1=Md=Q3=e[0];else{Md=med(e);const h=Math.floor(e.length/2);Q1=med(e.slice(0,h));Q3=med(e.slice(e.length-h))}}
    const fq=new Map();x.forEach((v,i)=>fq.set(v,(fq.get(v)||0)+w[i]));const mf=Math.max(...fq.values()),mods=[...fq].filter(p=>p[1]===mf).map(p=>p[0]).sort((a,b)=>a-b);
    const xs=x.filter((v,i)=>w[i]>0);
    return[['‾x',A.m],['Σx',A.S],['Σx²',A.S2],['σx',A.sg],['sx',A.s],['n',n],['minX',Math.min(...xs)],['Q1',Q1],['Med',Md],['Q3',Q3],['maxX',Math.max(...xs)],...mods.map(v=>['Mod',v]),['Mod:n',mods.length],['Mod:F',mf]]}
  function twoVar(){const{x,y,w,n}=d2('x2','y2','f2');if(!(n>0))throw{g9:'Ma'};const A=sums(x,w,n),B=sums(y,w,n);let Sxy=0;x.forEach((v,i)=>Sxy+=v*y[i]*w[i]);
    const xs=x.filter((v,i)=>w[i]>0),ys=y.filter((v,i)=>w[i]>0);
    return[['‾x',A.m],['Σx',A.S],['Σx²',A.S2],['σx',A.sg],['sx',A.s],['n',n],['‾y',B.m],['Σy',B.S],['Σy²',B.S2],['σy',B.sg],['sy',B.s],['Σxy',Sxy],['minX',Math.min(...xs)],['maxX',Math.max(...xs)],['minY',Math.min(...ys)],['maxY',Math.max(...ys)]]}
  function lin(X,Y,w,n){const mx=mean(X,w,n),my=mean(Y,w,n);let Sxx=0,Sxy=0,Syy=0;X.forEach((v,i)=>{Sxx+=w[i]*(v-mx)**2;Sxy+=w[i]*(v-mx)*(Y[i]-my);Syy+=w[i]*(Y[i]-my)**2});if(!Sxx)throw{g9:'Ma'};const b=Sxy/Sxx;return{b,a:my-b*mx,r:Sxx&&Syy?Sxy/Math.sqrt(Sxx*Syy):NaN}}
  const REGT={lin1:'LinearReg(ax+b)',lin2:'LinearReg(a+bx)',p2:'QuadReg',p3:'CubicReg',p4:'QuartReg',log:'LogarithmicReg',aebx:'ExpReg',abx:'ExpReg',pwr:'PowerReg'};
  function reg(k){const{x,y,w,n}=d2('x2','y2','f2');const ln=a=>a.map(v=>{if(!(v>0))throw{g9:'Ma'};return Math.log(v)});const SE=(g,dg)=>w.reduce((s,wi,i)=>s+wi*(g(i))**2,0)/(n-dg);
    if(k==='lin1'||k==='lin2'){const L=lin(x,y,w,n),mse=SE(i=>y[i]-(L.b*x[i]+L.a),2);return k==='lin1'?[['a',L.b],['b',L.a],['r',L.r],['r²',L.r*L.r],['MSe',mse]]:[['a',L.a],['b',L.b],['r',L.r],['r²',L.r*L.r],['MSe',mse]]}
    if(k==='log'){const X=ln(x),L=lin(X,y,w,n);return[['a',L.a],['b',L.b],['r',L.r],['r²',L.r*L.r],['MSe',SE(i=>y[i]-(L.a+L.b*X[i]),2)]]}
    if(k==='aebx'||k==='abx'){const Y=ln(y),L=lin(x,Y,w,n),a=Math.exp(L.a),b=k==='aebx'?L.b:Math.exp(L.b);return[['a',a],['b',b],['r',L.r],['r²',L.r*L.r],['MSe',SE(i=>Y[i]-(L.a+L.b*x[i]),2)]]}
    if(k==='pwr'){const X=ln(x),Y=ln(y),L=lin(X,Y,w,n);return[['a',Math.exp(L.a)],['b',L.b],['r',L.r],['r²',L.r*L.r],['MSe',SE(i=>Y[i]-(L.a+L.b*X[i]),2)]]}
    const d=+k[1];if(x.length<=d)throw{g9:'Dim'};const M=[];for(let i=0;i<=d;i++){const row=[];for(let j=0;j<=d;j++)row.push(x.reduce((s,v,q)=>s+w[q]*v**(i+j),0));row.push(x.reduce((s,v,q)=>s+w[q]*y[q]*v**i,0));M.push(row)}
    const cf=solveLin(M);if(!cf)throw{g9:'Ma'};const pf=v=>cf.reduce((s,c,i)=>s+c*v**i,0),my=mean(y,w,n),sst=w.reduce((s,wi,i)=>s+wi*(y[i]-my)**2,0),sse=w.reduce((s,wi,i)=>s+wi*(y[i]-pf(x[i]))**2,0);
    return[...cf.slice().reverse().map((c,i)=>['abcde'[i],c]),['r²',sst?1-sse/sst:NaN],['MSe',sse/(n-d-1)]]}
  function sRes(title,fn){try{SD.res=fn();SD.title=title;SD.rt=0;SD.scr='res'}catch(e){pop([ERRS[e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}}
  function gph1(){const x=SD.L[0],y=SD.L[1];if(!x.length||x.length!==y.length)return pop(['Dimension ERROR','','Press:[EXIT]'],'err');
    const pts=x.map((v,i)=>[v,y[i]]);pts.mode='plot';const ax=Math.min(...x),bx=Math.max(...x),ay=Math.min(...y),by=Math.max(...y),dx=(bx-ax)||1,dy=(by-ay)||1;
    pushVw();Object.assign(st.vw,{xmin:ax-dx*.1,xmax:bx+dx*.1,ymin:ay-dy*.1,ymax:by+dy*.1});st.app='gview';Object.assign(st.gv,{pts,back:'stat',trace:null,zm:0,gm:0,gs:null,ptr:null})}
  function drawStat(){if(SD.scr==='form')return drawForm();if(SD.scr==='atab')return drawAtab();
    if(SD.scr==='res')return drawRes(SD,SD.title,SD.res,null);
    if(SD.scr==='set'){SSR.forEach(([l,k],i)=>{const y=i*8,v=SD.set[k];txt(0,y,l);txt(66,y,':'+(v<0?'1':'List'+(v+1)));if(i===SD.srow)invR(0,y,W,8)});fbar(SSR[SD.srow][2]?['1','LIST','','','','']:['LIST','','','','','']);return}
    const nr=Math.min(999,Math.max(...SD.L.map(l=>l.length))+1);
    drawGrid(SD,{nr,nc:SD.L.length,vc:4,vr:4,iw:13,cw:28,y0:16,hdr:c=>['LIST '+(c+1)],hsm:true,get:(r,c)=>SD.L[c][r],idx:r=>String(r+1)});txt(0,9,'SUB',{small:true});
    gBottom(SD,SD.L[SD.c][SD.r]);fbar(SBAR[SD.bar])}
  function statKey(a){if(statKey6(a))return;
    if(SD.scr==='res'){if(a==='up')SD.rt=Math.max(0,SD.rt-1);else if(a==='down')SD.rt++;else if(a==='exit'||a==='ac'||a==='exe')SD.scr='list';return}
    if(SD.scr==='set'){const R=SSR[SD.srow];if(a==='up')SD.srow=(SD.srow+SSR.length-1)%SSR.length;else if(a==='down')SD.srow=(SD.srow+1)%SSR.length;
      else if(a==='F1'&&R[2])SD.set[R[1]]=-1;else if((a==='F2'&&R[2])||(a==='F1'&&!R[2])){const k=R[1];lqOpen('',n=>{SD.set[k]=n})}else{const d=/^d(\d)$/.exec(a);if(d){const k=R[1];lqOpen(d[1],n=>{SD.set[k]=n})}else if(a==='exit'||a==='exe'||a==='quit')SD.scr='list'}return}
    const col=SD.L[SD.c];
    if(cellEd(SD,a,v=>{if(SD.r>=col.length)col.push(v);else col[SD.r]=v},()=>{SD.r=Math.min(SD.r+1,SD.L[SD.c].length,998)}))return;
    if(a==='up'){SD.r=Math.max(0,SD.r-1);return}if(a==='down'){SD.r=Math.min(col.length,SD.r+1,998);return}
    if(a==='left'||a==='right'){SD.c=Math.max(0,Math.min(SD.L.length-1,SD.c+(a==='left'?-1:1)));SD.r=Math.min(SD.r,SD.L[SD.c].length);return}
    if(a==='exit'){SD.bar={regx:'reg1',rexp:'reg2',reg1:'calc',reg2:'calc',reg3:'calc'}[SD.bar]||0;return}
    const b=SD.bar,F=a;
    if(b===0){if(F==='F1')SD.bar='grph';else if(F==='F2')SD.bar='calc';else if(F==='F3')NA('TEST');else if(F==='F4')NA('INTR');else if(F==='F5')NA('DIST');else if(F==='F6')SD.bar=1;return}
    if(b===1){if(F==='F3'){if(SD.r<col.length)col.splice(SD.r,1)}else if(F==='F4')pop(['Delete All Data?','','Yes:[F1]  No:[F6]'],'yn'),st.pop.yes=()=>{col.length=0;SD.r=0};else if(F==='F5'){if(SD.r<col.length)col.splice(SD.r,0,0)}else if(F==='F6')SD.bar=0;return}
    if(b==='calc'){if(F==='F1')sRes('1-Variable',oneVar);else if(F==='F2')sRes('2-Variable',twoVar);else if(F==='F3')SD.bar='reg1';else if(F==='F6'){SD.scr='set';SD.srow=0}return}
    if(b==='reg1'){const k={F1:'regx',F3:'p2',F4:'p3',F5:'p4'}[F];if(k==='regx')SD.bar='regx';else if(k)sRes(REGT[k],()=>reg(k));else if(F==='F2')sRes('Med-MedLine',()=>regX('med'));else if(F==='F6')SD.bar='reg2';return}
    if(b==='reg2'){if(F==='F1')sRes(REGT.log,()=>reg('log'));else if(F==='F2')sRes(REGT.aebx+'(a·e^bx)',()=>reg('aebx'));else if(F==='F3')sRes(REGT.abx+'(a·b^x)',()=>reg('abx'));else if(F==='F4')sRes(REGT.pwr,()=>reg('pwr'));else if(F==='F5')sRes('SinReg',()=>regX('sin'));else if(F==='F6')SD.bar='reg3';return}
    if(b==='reg3'){if(F==='F1')sRes('LogisticReg',()=>regX('lgst'));else if(F==='F6')SD.bar='reg1';return}
    if(b==='regx'){if(F==='F1')sRes(REGT.lin1,()=>reg('lin1'));else if(F==='F2')sRes(REGT.lin2,()=>reg('lin2'));return}
    if(b==='rexp'){if(F==='F1')sRes(REGT.aebx+'(a·e^bx)',()=>reg('aebx'));else if(F==='F2')sRes(REGT.abx+'(a·b^x)',()=>reg('abx'));return}
    if(b==='grph'){if(F==='F1')gph1();return}}
  /* ================= Bước 4 (09/12/2026): Trace cho r=, Parm, X= (HDSD tr. 5-46); d²/dx², Σ(, hỗn số (tr. 1-12 đến 1-14); hồi quy Med-Med, Sin, Lgst (tr. 6-12 đến 6-14) ================= */
  const trFns=()=>st.fns.map((f,i)=>({f,i})).filter(o=>o.f.on&&o.f.t.length&&((o.f.ty||'Y')!=='P'||(o.f.t2&&o.f.t2.length)));
  function trCur(){const G=st.gv,L=trFns();if(!L.length||!G.trace)return null;const o=L[G.fi%L.length],f=o.f,ty=f.ty||'Y',V=st.vw,T0=G.trace;
    if(ty==='Y'){const fn=fnOf(f.t),x=P2X(T0.p);return{o,ty,x,y:fn?fn(x):NaN}}
    if(ty==='X'){const fn=fnV(f.t,'Y'),y=P2Y(T0.q);return{o,ty,x:fn?fn(y):NaN,y}}
    const n=V.tptch?Math.max(0,Math.floor((V.tmax-V.tmin)/V.tptch+1e-9)):0;if(T0.k==null||T0.k>n)T0.k=0;const t=V.tmin+T0.k*V.tptch;
    if(ty==='r'){const fr=fnV(f.t,'theta'),r=fr?fr(t):NaN,k=AF();return{o,ty,t,r,n,x:r*Math.cos(t*k),y:r*Math.sin(t*k)}}
    const fx=fnV(f.t,'T'),fy=fnV(f.t2,'T');return{o,ty,t,n,x:fx?fx(t):NaN,y:fy?fy(t):NaN}}
  function topFn2(o){const f=o.f,ty=f.ty||'Y',lab=ty==='P'?'Xt':ty;const s=lab+(o.i+1)+'='+f.t.map(t=>t.d).join('');fill(0,0,W,8,0);txt(0,0,s.length>21?s.slice(0,20)+'▸':s)}
  function drawTrace2(){const r=trCur();if(!r)return;const p=X2P(r.x),q=Y2P(r.y);if(isFinite(r.x)&&isFinite(r.y)&&p>=0&&p<=126&&q>=0&&q<=62)cross(p,q);topFn2(r.o);bottomXY(r.x,r.y);
    if(r.ty==='r'||r.ty==='P'){fill(0,48,W,8,0);txt(0,48,(r.ty==='r'?'θ=':'T=')+fmtN(r.t,8));if(r.ty==='r'){const b='r='+(isFinite(r.r)?fmtN(r.r,8):'ERROR');txt(W-b.length*6,48,b)}}}
  function traceKey(a){const G=st.gv,T0=G.trace,r=trCur();if(!r)return;const n=trFns().length||1;
    if(a==='down'){G.fi=(G.fi+1)%n;return}if(a==='up'){G.fi=(G.fi+n-1)%n;return}const d=a==='left'?-1:a==='right'?1:0;if(!d)return;
    if(r.ty==='Y')T0.p=Math.max(0,Math.min(126,T0.p+d));else if(r.ty==='X')T0.q=Math.max(0,Math.min(62,T0.q-d));else T0.k=Math.max(0,Math.min(r.n,T0.k+d))}
  /* d²/dx², Σ(, hỗn số */
  Object.assign(TPN,{d2x:2,sumx:3,mixed:3});
  EXS._d2x=(s,a)=>{const f=strFn(s),h=1e-3*Math.max(1,Math.abs(a));return(-f(a+2*h)+16*f(a+h)-30*f(a)+16*f(a-h)-f(a-2*h))/(12*h*h)};
  EXS._sum=(s,a,b)=>{if(!Number.isInteger(a)||!Number.isInteger(b)||b<a||b-a>1e5)throw{g9:'Ma'};const f=strFn(s);let t=0;for(let k=a;k<=b;k++)t+=f(k);return t};
  EXS._mix=(w,n,d)=>{if(!d)throw{g9:'Ma'};return w<0?w-n/d:w+n/d};
  function sumB(b,lo,hi){const L=rowB([gB('x=',true),lo]),cw=Math.max(6,hi.w,L.w),u=Math.max(b.u,5+hi.u+hi.d),d=Math.max(b.d,4+L.u+L.d);
    return{w:cw+1+b.w,u,d,p(x,m){txt(x+Math.floor((cw-6)/2),m-4,'Σ');hi.p(x+Math.floor((cw-hi.w)/2),m-5-hi.d);L.p(x+Math.floor((cw-L.w)/2),m+4+L.u);b.p(x+cw+1,m)}}}
  const d2B=sm=>fracB(rowB([gB('d',sm),supB(gB('2',true),sm)]),rowB([gB('dx',sm),supB(gB('2',true),sm)]));
  /* hồi quy lặp: Levenberg-Marquardt có trọng số tần số */
  function lmFit(f,p,x,y,w){let lam=1e-3;const sse=q=>x.reduce((s,v,i)=>s+w[i]*(y[i]-f(v,q))**2,0);let E=sse(p);
    for(let it=0;it<300;it++){const m=p.length,J=x.map(v=>p.map((_,j)=>{const h=1e-7*Math.max(1,Math.abs(p[j])),q=p.slice();q[j]+=h;return(f(v,q)-f(v,p))/h})),r=x.map((v,i)=>y[i]-f(v,p));
      const A=[];for(let a=0;a<m;a++){const row=[];for(let b=0;b<m;b++)row.push(J.reduce((s,Ji,i)=>s+w[i]*Ji[a]*Ji[b],0));row.push(J.reduce((s,Ji,i)=>s+w[i]*Ji[a]*r[i],0));A.push(row)}
      let ok=false;for(let t=0;t<20&&!ok;t++){const B=A.map((row,a)=>row.map((v,b)=>a===b?v*(1+lam):v)),dp=solveLin(B);if(!dp){lam*=10;continue}const q=p.map((v,j)=>v+dp[j]),Eq=sse(q);
        if(isFinite(Eq)&&Eq<=E){const done=Math.abs(E-Eq)<=1e-15*Math.max(1,E);p=q;E=Eq;lam=Math.max(1e-12,lam/10);ok=true;if(done)return p}else lam*=10}if(!ok)break}return p}
  function regX(k){const{x,y,w,n}=d2('x2','y2','f2');
    if(k==='med'){if(!w.every(v=>Number.isInteger(v)&&v>0))throw{g9:'Ma'};const P=[];x.forEach((v,i)=>{for(let q=0;q<w[i];q++)P.push([v,y[i]])});P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const N=P.length;if(N<3)throw{g9:'Dim'};
      const r=N%3,g=Math.floor(N/3),n1=r===2?g+1:g,n2=r===1?g+1:g,G=[P.slice(0,n1),P.slice(n1,n1+n2),P.slice(n1+n2)];
      const md=a=>{a=a.slice().sort((u,v)=>u-v);const k=a.length;return k%2?a[(k-1)/2]:(a[k/2-1]+a[k/2])/2};const M=G.map(g=>[md(g.map(p=>p[0])),md(g.map(p=>p[1]))]);
      if(M[2][0]===M[0][0])throw{g9:'Ma'};const a=(M[2][1]-M[0][1])/(M[2][0]-M[0][0]),b=M.reduce((s,m)=>s+m[1]-a*m[0],0)/3;return[['a',a],['b',b]]}
    if(k==='sin'){if(x.length<4)throw{g9:'Dim'};const my=mean(y,w,n),xs=x.slice().sort((a,b)=>a-b),span=xs[xs.length-1]-xs[0];let dmin=Infinity;for(let i=1;i<xs.length;i++)if(xs[i]>xs[i-1])dmin=Math.min(dmin,xs[i]-xs[i-1]);if(!(span>0))throw{g9:'Ma'};
      let best=null;const b0=Math.PI/span,b1=Math.PI/dmin;for(let s=0;s<=1200;s++){const b=b0*Math.pow(b1/b0,s/1200),M=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];
        x.forEach((v,i)=>{const r=[Math.sin(b*v),Math.cos(b*v),1];for(let a=0;a<3;a++){for(let c=0;c<3;c++)M[a][c]+=w[i]*r[a]*r[c];M[a][3]+=w[i]*r[a]*y[i]}});const c=solveLin(M);if(!c)continue;
        const e=x.reduce((S,v,i)=>S+w[i]*(y[i]-c[0]*Math.sin(b*v)-c[1]*Math.cos(b*v)-c[2])**2,0);if(!best||e<best.e)best={e,b,c}}
      if(!best)throw{g9:'Ma'};let p=[Math.hypot(best.c[0],best.c[1]),best.b,Math.atan2(best.c[1],best.c[0]),best.c[2]];p=lmFit((v,q)=>q[0]*Math.sin(q[1]*v+q[2])+q[3],p,x,y,w);
      if(p[0]<0){p[0]=-p[0];p[2]+=Math.PI}p[2]=Math.atan2(Math.sin(p[2]),Math.cos(p[2]));const f=v=>p[0]*Math.sin(p[1]*v+p[2])+p[3];
      return[['a',p[0]],['b',p[1]],['c',p[2]],['d',p[3]],['MSe',x.reduce((s,v,i)=>s+w[i]*(y[i]-f(v))**2,0)/(n-2)]]}
    if(k==='lgst'){if(x.length<3||y.some(v=>!(v>0)))throw{g9:'Ma'};const c0=Math.max(...y)*1.05,L=lin(x,y.map(v=>Math.log(c0/v-1)),w,n);
      let p=[Math.exp(L.a),-L.b,c0];p=lmFit((v,q)=>q[2]/(1+q[0]*Math.exp(-q[1]*v)),p,x,y,w);const f=v=>p[2]/(1+p[0]*Math.exp(-p[1]*v));if(!p.every(isFinite))throw{g9:'Ma'};
      return[['a',p[0]],['b',p[1]],['c',p[2]],['MSe',x.reduce((s,v,i)=>s+w[i]*(y[i]-f(v))**2,0)/(n-2)]]}}
  /* ================= Bước 5 (09/12/2026): ma trận (HDSD tr. 1-13, 1-18, 2-38 đến 2-51) ================= */
  const MLET='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').concat(['Ans']);
  st.mats={};MLET.forEach(k=>st.mats[k]=null);
  st.me={row:0,top:0,dim:null,back:'run'};st.mc={k:'A',r:0,c:0,top:0,left:0,ed:null,bar:0,back:'mated'};st.run.ob=0;
  Object.assign(TK,{mat:['Mat ',null],'[':['[','['],']':[']',']'],fdet:['Det ',' det('],ftrn:['Trn ',' transpose('],fiden:['Identity ',' identity('],fdim:['Dim ',' size('],
    ffill:['Fill(',' _fill('],faug:['Augment(',' concat('],fref:['Ref ',' _ref('],frref:['Rref ',' _rref(']});
  TPN.mat=4;
  const matTok=k=>({d:'Mat '+k,m:' MAT_'+k,k:'matv',mk:k});
  const ansTok=()=>{const h=st.run.hist[st.run.hist.length-1];return h&&h.mat?matTok('Ans'):{d:'Ans',m:' _ans ',k:'ans'}};
  /* Mat A → một token; Det, Trn, Ref, Rref, Identity đứng ngay trước Mat X (hoặc số) chỉ áp vào đối số đó */
  function matFix(ts){const o=[];for(let i=0;i<ts.length;i++){const t=ts[i],n=ts[i+1];
      if(t.k==='mat'||t.k==='vct'){if(n&&(/^ch:[A-Z]$/.test(n.k)||n.k==='ans')){const L=n.k==='ans'?'Ans':n.k.slice(3);o.push(t.k==='mat'?matTok(L):{d:'Vct '+L,m:' VCT_'+L,k:'matv'});i++;continue}throw{g9:'Syntax'}}o.push(t)}
    for(let i=0;i<o.length-1;i++){const t=o[i];if(!/^f(det|trn|ref|rref|iden)$/.test(t.k))continue;
      if(o[i+1].k==='matv'){o.splice(i,2,{d:'',m:TK[t.k][1]+o[i+1].m+')',k:'matv'});continue}
      if(t.k==='fiden'){let j=i+1;while(j<o.length&&/^d\d$/.test(o[j].k))j++;if(j>i+1)o.splice(i,j-i,{d:'',m:TK[t.k][1]+o.slice(i+1,j).map(x=>x.m).join('')+')',k:'rp'})}}
    return o}
  /* 15/12/2026: ngưỡng tương đối (trước đây so cứng với 1e-12 nên ma trận khả nghịch phần tử nhỏ như [[1e-14,0],[0,1e-14]] bị xóa thành 0):
     mỗi hàng chia cho lũy thừa của 2 gần phần tử lớn nhất của nó, pivot so với 1e-12 lần độ lớn của cột */
  function rrefA(a,red){a=a.map(r=>{const q0=Math.max(...r.map(Math.abs)),q=q0?2**Math.round(Math.log2(q0)):1;return r.map(v=>v/q)});const m=a.length,n=a[0].length;let r=0;
    const cm=[];for(let j=0;j<n;j++)cm[j]=Math.max(...a.map(q=>Math.abs(q[j])));
    for(let c=0;c<n&&r<m;c++){let p=r;for(let i=r+1;i<m;i++)if(Math.abs(a[i][c])>Math.abs(a[p][c]))p=i;if(!(Math.abs(a[p][c])>1e-12*cm[c]))continue;[a[p],a[r]]=[a[r],a[p]];
      const pv=a[r][c];a[r]=a[r].map(v=>v/pv);for(let i=red?0:r+1;i<m;i++)if(i!==r){const f=a[i][c];if(f)a[i]=a[i].map((v,j)=>v-f*a[r][j])}r++}
    return a.map(row=>row.map(v=>Math.abs(v)<1e-12?0:v))}
  const toA=M=>M&&M.toArray?M.toArray():M;
  Object.assign(EXS,{_fill:(n,M)=>MM().matrix(toA(M).map(r=>r.map(()=>n))),_ref:M=>MM().matrix(rrefA(toA(M),false)),_rref:M=>MM().matrix(rrefA(toA(M),true))});
  /* tính một biểu thức có thể ra số, ma trận hoặc danh sách (Dim) */
  function evalV(ts){if(!ts.length)throw{g9:'Syntax'};let r;
    try{const sc=scope();for(const k of MLET){if(st.mats[k])sc['MAT_'+k]=MM().matrix(st.mats[k].map(x=>x.slice()));if(st.vcts&&st.vcts[k])sc['VCT_'+k]=MM().matrix(st.vcts[k].map(x=>x.slice()))}
      r=compile(TOM(matFix(ts)).replace(/\]\s*\[/g,'],[')).evaluate(sc)}
    catch(e){if(e&&e.g9)throw e;const m=String(e&&e.message);
      throw{g9:/MAT_|VCT_/.test(m)||/imension|must be square|Matrix must|size/i.test(m)?'Dim':/Unexpected|expected|Parenthesis|Undefined symbol|SyntaxError|Too few|Too many|not a function/i.test(m)?'Syntax':'Ma'}}
    if(r&&(r.isMatrix||Array.isArray(r))){let a=toA(r);if(!a.length)throw{g9:'Dim'};if(!Array.isArray(a[0]))return{list:a.map(v=>num(v))};
      a=a.map(row=>row.map(v=>{const x=num(v);if(!isFinite(x))throw{g9:'Ma'};return Math.abs(x)<1e-13?0:x}));return{mat:a}}
    const v=num(r);if(!isFinite(v))throw{g9:'Ma'};return{v}}
  /* vế sau dấu →: biến, Mat X, hoặc ô Mat X[m,n] */
  /* Fill(n,Mat X) ghi thẳng vào Mat X, không đổi MatAns (tr. 2-47) */
  function stoP(ts){const P0=stoP0(ts);if(P0&&P0.ex[0]&&P0.ex[0].k==='ffill'){const i=P0.ex.findIndex(t=>t.k==='mat');if(i>0&&P0.ex[i+1]&&/^ch:[A-Z]$/.test(P0.ex[i+1].k))P0.fill=P0.ex[i+1].k.slice(3)}return P0}
  function stoP0(ts){const si=ts.findIndex(t=>t.k==='sto');if(si<0)return{ex:ts};const R=ts.slice(si+1),ex=ts.slice(0,si);
    if(R.length===1&&(/^ch:[A-Zrθ]$/.test(R[0].k)||R[0].k==='X'))return{ex,tgt:R[0].k==='X'?'X':R[0].k.slice(3).replace('θ','theta')};
    if(R.length===2&&R[0].k==='vct'&&/^ch:[A-Z]$/.test(R[1].k))return{ex,vt:R[1].k.slice(3)};
    if(R.length>=2&&R[0].k==='mat'&&/^ch:[A-Z]$/.test(R[1].k)){const k=R[1].k.slice(3);if(R.length===2)return{ex,mt:k};
      if(R[2].k==='['&&R[R.length-1].k===']'){const inner=R.slice(3,-1),ci=inner.findIndex(t=>t.k==='comma');if(ci>0)return{ex,cell:{k,i:inner.slice(0,ci),j:inner.slice(ci+1)}}}}
    return null}
  function runRes(r,P0,h){
    if(P0.cell){if(r.v===undefined)throw{g9:'Dim'};const M=st.mats[P0.cell.k],i=evalT(P0.cell.i),j=evalT(P0.cell.j);
      if(!M||!Number.isInteger(i)||!Number.isInteger(j)||i<1||j<1||i>M.length||j>M[0].length)throw{g9:'Dim'};M[i-1][j-1]=r.v}
    if(r.mat&&P0.fill){st.mats[P0.fill]=r.mat.map(x=>x.slice());h.mat=r.mat;h.out='';return}
    if(P0.vt){if(!r.mat||!isVec(r.mat))throw{g9:'Dim'};st.vcts[P0.vt]=r.mat.map(x=>x.slice())}
    if(r.mat&&isVec(r.mat))st.vcts.Ans=r.mat.map(x=>x.slice());
    if(r.mat){st.mats.Ans=r.mat.map(x=>x.slice());if(P0.mt)st.mats[P0.mt]=r.mat.map(x=>x.slice());h.mat=r.mat;h.out='';return}
    if(P0.mt)throw{g9:'Dim'};if(r.list){h.list=r.list;h.out='{'+r.list.map(v=>fmt(v)).join(',')+'}';return}
    const v=r.v;if(P0.tgt)st.vars[P0.tgt]=v;st.ans=v;h.v=v;h.out=fmt(v);h.frac=false}
  const errPop=e=>pop([ERRS[e&&e.g9]||'Ma ERROR','','Press:[EXIT]'],'err');
  /* EXE ở RUN·MAT, chế độ Line: kết quả ma trận hiện ở màn hình MatAns (HDSD tr. 1-18) */
  function exeRun2(){const R=st.run;if(!R.ed.t.length){if(R.hist.length)R.ed=ED(R.hist[R.hist.length-1].tk);return}
    const P0=stoP(R.ed.t);if(!P0)return pop([ERRS.Syntax,'','Press:[EXIT]'],'err');const ed=R.ed;R.ed=ED();
    withMath(()=>{try{const h={in:edStr(ed),tk:ed.t.slice()};runRes(evalV(P0.ex),P0,h);R.hist.push(h);if(R.hist.length>30)R.hist.shift();R.rec=-1;if(h.mat)openMC('Ans','run')}
      catch(e){if(!R.ed.t.length)R.ed=ed;errPop(e)}draw()},()=>{R.ed=ed;pop(['Cannot load','math.js','Press:[EXIT]'],'err');draw()})}
  /* EXE ở chế độ Math: ma trận đến 6×6 hiện dạng sách, lớn hơn thì mở MatAns */
  function exeRunM2(){const R=st.run;if(!R.ed.t.length)return;const P0=stoP(R.ed.t);if(!P0)return pop([ERRS.Syntax,'','Press:[EXIT]'],'err');const ed=R.ed,ex=P0.ex;R.ed=ED();R.mb=0;
    withMath(()=>{try{const r=evalV(ex),h={m:true,tk:ed.t.slice(),dec:false};runRes(r,P0,h);
        if(r.v!==undefined){const ans=ex.some(t=>t.k==='ans');h.ex=exact(r.v,{sqrt:ans||ex.some(t=>t.k==='sqrt'||t.k==='cbrt'||t.ty==='sqrt'||t.ty==='root'||t.ty==='pow'),pi:ans||ex.some(t=>t.k==='pi'||/^a(sin|cos|tan)$/.test(t.k))})}
        R.hist.push(h);if(R.hist.length>30)R.hist.shift();if(h.mat&&(h.mat.length>6||h.mat[0].length>6))openMC('Ans','run')}
      catch(e){if(!R.ed.t.length)R.ed=ed;errPop(e)}draw()},()=>{R.ed=ed;pop(['Cannot load','math.js','Press:[EXIT]'],'err');draw()})}
  /* hộp ma trận dạng sách: ngoặc vuông hai bên, cột căn phải */
  function cellB(v){const q=ratOf(v);if(q&&q.d>1&&okDig(q))return exB({k:'q',n:q.n,d:q.d});return gB(fmt(v))}
  function matB(cells,r,c){const cw=[...Array(c)].map((_,j)=>Math.max(5,...[...Array(r)].map((_,i)=>cells[i*c+j].w))),
      rh=[...Array(r)].map((_,i)=>{let u=0,d=0;for(let j=0;j<c;j++){u=Math.max(u,cells[i*c+j].u);d=Math.max(d,cells[i*c+j].d)}return{u,d}});
    const Ht=rh.reduce((s,x)=>s+x.u+x.d+1,0)+1,w=cw.reduce((s,x)=>s+x,0)+4*(c-1)+8,u=Math.ceil(Ht/2),d=Ht-u;
    return{w,u,d,p(x,m){const top=m-u,bot=m+d-1;for(let j=top;j<=bot;j++){px(x+1,j);px(x+w-2,j)}px(x+2,top);px(x+2,bot);px(x+w-3,top);px(x+w-3,bot);
      let y=top+1;rh.forEach((R,i)=>{let xx=x+4;for(let j=0;j<c;j++){const b=cells[i*c+j];b.p(xx+cw[j]-b.w,y+R.u);xx+=cw[j]+4}y+=R.u+R.d+1})}}}
  const matRB=a=>matB(a.flat().map(cellB),a.length,a[0].length);
  /* mẫu nhập ma trận (MATH > MAT, HDSD tr. 1-13) */
  function mkMat(r,c){const t=[{k:'@o',ty:'mat',d:'',m:'',r,c,n:r*c}];for(let i=1;i<r*c;i++)t.push({k:'@s',d:'',m:''});t.push({k:'@e',d:'',m:''});return t}
  /* thanh phím RUN·MAT: F1 'MAT (tr. 2-38); OPTN > MAT (tr. 2-44 đến 2-50); MATH > MAT (tr. 1-13) */
  const OBAR={o:['LIST','MAT','CPLX','CALC','STAT','▷'],m1:['Mat','M→L','Det','Trn','Aug','▷'],m2:['Iden','Dim','Fill','Ref','Rref','▷'],mt1:['2×2','3×3','m×n','2×1','3×1','▷'],mt2:['1×2','1×3','','','','▷']};
  function runFbar(){const R=st.run;fill(0,56,W,8,0);if(R.ob)return fbar(OBAR[R.ob]);if(st.io!=='Math')return fbar(['\'MAT','','','','','']);
    if(R.mb==='mt1'||R.mb==='mt2')return fbar(OBAR[R.mb]);fbar(R.mb?MBAR[R.mb]:['\'MAT','','','MATH','',''])}
  function runBar(a){const R=st.run,ed=R.ed,ins=k=>{(st.io==='Math'?edKeyM:edKey)(ed,k)},NAx=()=>pop(['Not available','','Press:[EXIT]'],'info');
    if(a==='exe'){if(st.io==='Math')exeRunM2();else exeRun2();return true}
    if(a==='optn'){R.ob='o';R.mb=0;return true}
    if(R.ob){if(a==='exit'){R.ob=R.ob==='o'?0:'o';return true}if(!/^F\d$/.test(a))return false;
      if(R.ob==='o'){if(a==='F2')R.ob='m1';else if(a!=='F6')NAx();return true}
      if(R.ob==='m1'){const k={F1:'mat',F3:'fdet',F4:'ftrn',F5:'faug'}[a];if(k)ins(k);else if(a==='F6')R.ob='m2';else NAx();return true}
      if(R.ob==='m3'){const k={F1:'vct',F2:'fdot',F3:'fcrs',F4:'fang',F5:'funit'}[a];if(k)ins(k);else if(a==='F6')R.ob='m4';return true}
      if(R.ob==='m4'){if(a==='F1')ins('fnorm');else if(a==='F6')R.ob='m1';return true}
      const k={F1:'fiden',F2:'fdim',F3:'ffill',F4:'fref',F5:'frref'}[a];if(k)ins(k);else if(a==='F6')R.ob='m3';return true}
    if(st.io==='Math'&&(R.mb==='mt1'||R.mb==='mt2')){if(a==='exit'){R.mb=1;return true}if(!/^F\d$/.test(a))return false;
      const d={mt1:{F1:[2,2],F2:[3,3],F4:[2,1],F5:[3,1]},mt2:{F1:[1,2],F2:[1,3]}}[R.mb][a];
      if(d){insT(ed,mkMat(d[0],d[1]),1);R.mb=0}else if(a==='F6')R.mb=R.mb==='mt1'?'mt2':'mt1';else if(a==='F3')NAx();return true}
    if(st.io==='Math'&&R.mb===1&&a==='F1'){R.mb='mt1';return true}
    if(!R.mb&&a==='F1'){st.me.back='run';st.me.dim=null;st.me.v=false;st.app='mated';return true}
    return false}
  /* Matrix Editor (tr. 2-39, 2-40): Mat A đến Mat Z, MatAns */
  function drawMated(){const E=st.me;
    if(E.dim){const D=E.dim;txt(0,0,MN()+D.k);[['m','m'],['n','n']].forEach(([l,k],i)=>{const y=(i+2)*8;let x=txt(6,y,l+' :');
        if(i===D.row&&D.ed){const s=edStr(D.ed);txt(x,y,s.slice(-14));cursorAt(x+Math.min(s.length,14)*6,y)}else{txt(x,y,D[k]?String(D[k]):'');if(i===D.row)invR(0,y,W,8)}});return}
    const vis=7;if(E.row<E.top)E.top=E.row;if(E.row>=E.top+vis)E.top=E.row-vis+1;
    for(let i=0;i<vis;i++){const k=MLET[E.top+i];if(!k)break;const y=i*8,M=MS()[k];txt(0,y,MN()+k);txt(54,y,':'+(M?M.length+'×'+M[0].length:'None'));if(E.top+i===E.row)invR(0,y,W,8)}
    fbar(['DEL','DEL·A','DIM','','','M⇔V'])}
  function openMC(k,back){Object.assign(st.mc,{k,r:0,c:0,top:0,left:0,ed:null,bar:0,back,rop:null});if(back==='run')st.me.v=false;st.app='matcell'}
  function matedKey(a){const E=st.me;
    if(E.dim){const D=E.dim,key=D.row?'n':'m';
      if(numEdKey(D,a,v=>{if(!Number.isInteger(v)||v<1||v>999)throw{g9:'Dim'};D[key]=v},1))return;
      if(a==='up')D.row=0;else if(a==='down')D.row=1;else if(a==='exit')E.dim=null;
      else if(a==='exe'&&D.m&&D.n){if(st.me.v&&D.m!==1&&D.n!==1){pop([ERRS.Dim,'','Press:[EXIT]'],'err');return}MS()[D.k]=Array.from({length:D.m},()=>Array(D.n).fill(0));E.dim=null;openMC(D.k,'mated')}return}
    const k=MLET[E.row];
    if(a==='up'){E.row=Math.max(0,E.row-1);return}if(a==='down'){E.row=Math.min(MLET.length-1,E.row+1);return}
    const L=/^ch:([A-Z])$/.exec(a);if(L){E.row=MLET.indexOf(L[1]);return}if(a==='ans'){E.row=MLET.length-1;return}
    if(a==='F1'){if(MS()[k]){pop([st.me.v?'Delete Vector?':'Delete Matrix?','','Yes:[F1]  No:[F6]'],'yn');st.pop.yes=()=>{MS()[k]=null}}return}
    if(a==='F2'){pop(['Delete All',st.me.v?'Vectors?':'Matrices?','Yes:[F1]  No:[F6]'],'yn');st.pop.yes=()=>MLET.forEach(x=>MS()[x]=null);return}
    if(a==='F3'||(/^d\d$/.test(a)&&!MS()[k])){if(k==='Ans')return;const M=MS()[k];E.dim={k,row:0,ed:null,m:M?M.length:0,n:M?M[0].length:0};if(/^d\d$/.test(a))numEdKey(E.dim,a,()=>{},1);return}
    if(a==='exe'){if(MS()[k])openMC(k,'mated');else if(k!=='Ans')E.dim={k,row:0,ed:null,m:0,n:0};return}
    if(a==='F6'){E.v=!E.v;E.row=0;E.top=0;return}
    if(a==='exit'||a==='quit')st.app=E.back||'run'}
  /* ô ma trận (tr. 2-40 đến 2-43): sửa số, ROW, COL (DEL, INS, ADD) */
  const MCBAR={rop:['Swap','×Rw','×Rw+','Rw+','',''],row:['DEL','INS','ADD','','',''],col:['DEL','INS','ADD','','','']};
  function drawMatcell(){const V=st.mc,M=MS()[V.k];if(!M){st.app='mated';return drawMated()}
    drawGrid(V,{nr:M.length,nc:M[0].length,vc:3,vr:5,iw:11,cw:38,y0:8,hdr:c=>[String(c+1)],hsm:true,get:(r,c)=>M[r][c],idx:r=>String(r+1)});
    fill(0,0,11,8,0);txt(0,1,V.k==='Ans'?'Ans':V.k,{small:true});gBottom(V,M[V.r][V.c]);if(V.rop)drawRop(V);else fbar(V.bar?MCBAR[V.bar]:st.me.v?(M[0].length===1?['','ROW','','','','']:['','','COL','','','']):['R·OP','ROW','COL','','',''])}
  function matcellKey(a){const V=st.mc,M=MS()[V.k];if(!M){st.app='mated';return}const m=M.length,n=M[0].length;
    if(V.rop)return ropKey(V,M,a);
    if(V.bar==='rop'){const i={F1:0,F2:1,F3:2,F4:3}[a];if(i!==undefined){const o=ROPS[i];V.rop={op:o[0],labs:o[1],vals:[],i:0,ed:null}}else if(a==='exit')V.bar=0;return}
    if(V.bar){const f={F1:'del',F2:'ins',F3:'add'}[a];
      if(f){if(V.bar==='row'){if(f==='del'){if(m>1){M.splice(V.r,1);V.r=Math.min(V.r,M.length-1)}}else{M.splice(f==='ins'?V.r:V.r+1,0,Array(n).fill(0));if(f==='add')V.r++}}
        else{if(f==='del'){if(n>1){M.forEach(r=>r.splice(V.c,1));V.c=Math.min(V.c,n-2)}}else{M.forEach(r=>r.splice(f==='ins'?V.c:V.c+1,0,0));if(f==='add')V.c++}}return}
      if(a==='exit'){V.bar=0;return}if(/^F\d$/.test(a))return}
    if(cellEd(V,a,v=>{M[V.r][V.c]=v},()=>{if(V.c<n-1)V.c++;else if(V.r<m-1){V.r++;V.c=0}}))return;
    if(a==='up')V.r=Math.max(0,V.r-1);else if(a==='down')V.r=Math.min(m-1,V.r+1);else if(a==='left')V.c=Math.max(0,V.c-1);else if(a==='right')V.c=Math.min(n-1,V.c+1);
    else if(a==='F1'&&!st.me.v)V.bar='rop';else if(a==='F2'&&!(st.me.v&&n!==1))V.bar='row';else if(a==='F3'&&!(st.me.v&&m!==1))V.bar='col';else if(a==='exit'||a==='quit')st.app=V.back==='run'?'run':'mated'}
  /* Vct A đến Vct Z, VctAns (tr. 2-52 đến 2-56); dùng chung trình soạn với ma trận, F6 (M⇔V) chuyển qua lại */
  const MS=()=>st.me.v?st.vcts:st.mats,MN=()=>st.me.v?'Vct ':'Mat ';
  /* R·OP (tr. 2-41, 2-42): đổi hàng, nhân hàng với số, cộng bội của hàng vào hàng khác, cộng hai hàng */
  const ROPS=[['Swap',['m1','m2']],['×Rw',['k','m']],['×Rw+',['k','m1','m2']],['Rw+',['m1','m2']]];
  function drawRop(V){const R=V.rop,h=R.labs.length*8+12;fill(10,4,108,h,0);rect(10,4,108,h);txt(14,6,R.op);
    R.labs.forEach((l,i)=>{const y=14+i*8;let x=txt(14,y,l+':');if(i===R.i&&R.ed){const s=edStr(R.ed);txt(x,y,s.slice(-12));cursorAt(x+Math.min(s.length,12)*6,y)}else if(R.vals[i]!==undefined)txt(x,y,fmtN(R.vals[i],10))})}
  function ropKey(V,M,a){const R=V.rop,m=M.length;
    if(a==='exit'){V.rop=null;return}
    if(R.ed){if(a==='exe'){const ed=R.ed;withMath(()=>{try{R.vals[R.i]=evalT(ed.t);R.ed=null;R.i++}catch(e){pop([ERRS[e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()});return}edKey(R.ed,a);return}
    if(a==='exe'&&R.i>=R.labs.length){const v=R.vals,row=x=>{if(!Number.isInteger(x)||x<1||x>m)throw{g9:'Dim'};return x-1};
      try{if(R.op==='Swap'){const i=row(v[0]),j=row(v[1]);[M[i],M[j]]=[M[j],M[i]]}
        else if(R.op==='×Rw'){const i=row(v[1]);M[i]=M[i].map(q=>q*v[0])}
        else if(R.op==='×Rw+'){const i=row(v[1]),j=row(v[2]);M[j]=M[j].map((q,c)=>q+v[0]*M[i][c])}
        else{const i=row(v[0]),j=row(v[1]);M[j]=M[j].map((q,c)=>q+M[i][c])}V.rop=null;V.bar=0}
      catch(e){pop([ERRS[e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}return}
    const t=tok(a);if(t&&R.i<R.labs.length){R.ed=ED();edKey(R.ed,a)}}
  /* lệnh vector (OPTN > MAT trang 3, 4; tr. 2-53 đến 2-56) */
  const vec=M=>{const a=toA(M);if(!Array.isArray(a[0]))return{f:a,r:1};const r=a.length,c=a[0].length;if(r!==1&&c!==1)throw{g9:'Dim'};return{f:a.flat(),r,c}};
  const vsame=(A,B)=>{const a=toA(A),b=toA(B);if(a.length!==b.length||(a[0]||[]).length!==(b[0]||[]).length)throw{g9:'Dim'}};
  const reshape=(f,like)=>{const a=toA(like);return MM().matrix(a.length===1?[f]:f.map(x=>[x]))};
  Object.assign(EXS,{_dot:(A,B)=>{vsame(A,B);const a=vec(A).f,b=vec(B).f;return a.reduce((s,x,i)=>s+x*b[i],0)},
    _crs:(A,B)=>{vsame(A,B);const a=vec(A).f,b=vec(B).f;if(a.length<2||a.length>3)throw{g9:'Dim'};const[x1,y1,z1=0]=a,[x2,y2,z2=0]=b;return reshape([y1*z2-z1*y2,z1*x2-x1*z2,x1*y2-y1*x2],A)},
    _ang:(A,B)=>{vsame(A,B);const a=vec(A).f,b=vec(B).f,d=a.reduce((s,x,i)=>s+x*b[i],0),na=Math.hypot(...a),nb=Math.hypot(...b);if(!na||!nb)throw{g9:'Ma'};return Math.acos(Math.max(-1,Math.min(1,d/(na*nb))))/AF()},
    _unit:A=>{const a=vec(A).f,n=Math.hypot(...a);if(!n)throw{g9:'Ma'};return reshape(a.map(x=>x/n),A)},
    _norm:A=>{const a=toA(A);return Math.sqrt((Array.isArray(a[0])?a.flat():a).reduce((s,x)=>s+x*x,0))}});
  Object.assign(TK,{vct:['Vct ',null],fdot:['DotP(',' _dot('],fcrs:['CrossP(',' _crs('],fang:['Angle(',' _ang('],funit:['UnitV(',' _unit('],fnorm:['Norm(',' _norm(']});
  Object.assign(OBAR,{m3:['Vct','DotP','CrsP','Angle','UntV','▷'],m4:['Norm','','','','','▷']});
  st.vcts={};MLET.forEach(k=>st.vcts[k]=null);st.me.v=false;
  const isVec=a=>a.length===1||a[0].length===1;
  MBAR[1][0]='MAT';
  /* ================= Bước 6 (09/12/2026): STAT TEST, INTR, DIST (HDSD tr. 6-23 đến 6-57; thứ tự tham số theo cú pháp lệnh tr. 8-32 đến 8-37) ================= */
  /* ---------- hàm đặc biệt: log Gamma (Lanczos), Gamma không đầy đủ, Beta không đầy đủ (phân số liên tục) ---------- */
  const LZ=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  function lgam(x){if(x<0.5)return Math.log(Math.PI/Math.abs(Math.sin(Math.PI*x)))-lgam(1-x);x-=1;let a=LZ[0];const t=x+7.5;for(let i=1;i<9;i++)a+=LZ[i]/(x+i);return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a)}
  function gser(a,x){let s=1/a,d=s,ap=a;for(let n=0;n<1000;n++){ap++;d*=x/ap;s+=d;if(Math.abs(d)<Math.abs(s)*1e-16)break}return s*Math.exp(-x+a*Math.log(x)-lgam(a))}
  function gcfQ(a,x){let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<1000;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const e=d*c;h*=e;if(Math.abs(e-1)<1e-16)break}return Math.exp(-x+a*Math.log(x)-lgam(a))*h}
  const gP=(a,x)=>x<=0?0:x<a+1?gser(a,x):1-gcfQ(a,x),gQ=(a,x)=>x<=0?1:x<a+1?1-gser(a,x):gcfQ(a,x);
  function bcf(a,b,x){let c=1,d=1-(a+b)*x/(a+1);if(Math.abs(d)<1e-300)d=1e-300;d=1/d;let h=d;
    for(let m=1;m<1000;m++){const m2=2*m;let aa=m*(b-m)*x/((a+m2-1)*(a+m2));d=1+aa*d;if(Math.abs(d)<1e-300)d=1e-300;c=1+aa/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;h*=d*c;
      aa=-(a+m)*(a+b+m)*x/((a+m2)*(a+m2+1));d=1+aa*d;if(Math.abs(d)<1e-300)d=1e-300;c=1+aa/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const e=d*c;h*=e;if(Math.abs(e-1)<1e-16)break}return h}
  function betai(a,b,x){if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(lgam(a+b)-lgam(a)-lgam(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*bcf(a,b,x)/a:1-bt*bcf(b,a,1-x)/b}
  /* chuẩn: đuôi trên Q(z) = erfc(z/√2)/2 tính qua Gamma không đầy đủ để giữ chữ số ở đuôi */
  const nQ=z=>z>=0?0.5*gQ(0.5,z*z/2):1-0.5*gQ(0.5,z*z/2),nPhi=z=>1-nQ(z);
  const nArea=(L,U)=>L>=0?nQ(L)-nQ(U):U<=0?nQ(-U)-nQ(-L):1-nQ(U)-nQ(-L);
  function nInv(p){if(p<=0)return-Infinity;if(p>=1)return Infinity;const a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],
      b=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],c=[-0.007784894002430293,-0.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],d=[0.007784695709041462,0.3224671290700398,2.445134137142996,3.754408661907416];
    let x;if(p<0.02425){const q=Math.sqrt(-2*Math.log(p));x=(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}
    else if(p>1-0.02425){const q=Math.sqrt(-2*Math.log(1-p));x=-(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1)}
    else{const q=p-0.5,r=q*q;x=(((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1)}
    for(let i=0;i<3;i++){const e=p<0.5?nPhi(x)-p:(1-p)-nQ(x),u=e*Math.sqrt(2*Math.PI)*Math.exp(x*x/2);x=x-u/(1+x*u/2)}return x}
  const nPd=(x,s,m)=>Math.exp(-((x-m)**2)/(2*s*s))/(Math.sqrt(2*Math.PI)*s);
  const tUp=(t,v)=>{const tl=0.5*betai(v/2,0.5,v/(v+t*t));return t>=0?tl:1-tl},tPd=(t,v)=>Math.exp(lgam((v+1)/2)-lgam(v/2)-0.5*Math.log(v*Math.PI)-(v+1)/2*Math.log(1+t*t/v));
  const cUp=(x,v)=>gQ(v/2,x/2),cPd=(x,v)=>x<0?0:x===0?(v===2?0.5:v<2?Infinity:0):Math.exp((v/2-1)*Math.log(x)-x/2-(v/2)*Math.LN2-lgam(v/2));
  const fUp=(x,n,d)=>x<=0?1:1-betai(n/2,d/2,n*x/(n*x+d)),fPd=(x,n,d)=>x<0?0:x===0?(n===2?1:n<2?Infinity:0):Math.exp(lgam((n+d)/2)-lgam(n/2)-lgam(d/2)+(n/2)*Math.log(n/d)+(n/2-1)*Math.log(x)-((n+d)/2)*Math.log(1+n*x/d));
  /* nghịch đảo đuôi trên bằng chia đôi (hàm đơn điệu giảm) */
  function upInv(up,p,lo,hi){if(!(p>0&&p<1))throw{g9:'Ma'};while(up(hi)>p&&hi<1e15)hi*=2;while(up(lo)<p&&lo>-1e15)lo=lo<0?lo*2:lo-1;
    for(let i=0;i<300;i++){const m=(lo+hi)/2;if(up(m)>p)lo=m;else hi=m;if(hi-lo<=1e-15*Math.max(1,Math.abs(m)))break}return(lo+hi)/2}
  const lC=(n,k)=>lgam(n+1)-lgam(k+1)-lgam(n-k+1);
  const bPd=(x,n,p)=>x<0||x>n||!Number.isInteger(x)?0:p===0?+(x===0):p===1?+(x===n):Math.exp(lC(n,x)+x*Math.log(p)+(n-x)*Math.log(1-p));
  const pPd=(x,m)=>x<0||!Number.isInteger(x)?0:m===0?+(x===0)/* μ = 0: P(X = 0) = 1 (trước đây 0·ln 0 ra NaN, 15/12/2026) */:Math.exp(-m+x*Math.log(m)-lgam(x+1));
  const gPd=(x,p)=>x<1||!Number.isInteger(x)?0:p*Math.pow(1-p,x-1);
  const hPd=(x,n,M,N)=>x<Math.max(0,n-(N-M))||x>Math.min(n,M)||!Number.isInteger(x)?0:Math.exp(lC(M,x)+lC(N-M,n-x)-lC(N,n));
  const sumTo=(f,a,X)=>{let s=0;for(let k=a;k<=X&&k<=1e6;k++)s+=f(k);return Math.min(1,s)};
  const invDisc=(f,a,A,max)=>{if(!(A>=0&&A<=1))throw{g9:'Ma'};let s=0;for(let k=a;k<=max;k++){s+=f(k);if(s>=A-1e-10)return k}return max};
  const chkI=(v,lo)=>{if(!Number.isInteger(v)||v<lo)throw{g9:'Ma'};return v};
  const chkP=p=>{if(!(p>=0&&p<=1))throw{g9:'Ma'};return p};
  const pos=v=>{if(!(v>0))throw{g9:'Ma'};return v};
  /* p-value theo điều kiện: 0 ≠, 1 <, 2 > ; up = hàm đuôi trên */
  const pv=(c,s,up,sym)=>c===0?(sym?2*up(Math.abs(s)):2*Math.min(up(s),1-up(s))):c===1?1-up(s):up(s);
  const CL=v=>{const c=v>1&&v<100?v/100:v;if(!(c>=0&&c<1))throw{g9:'Ma'};return c};
  /* số liệu từ List (mẫu, tần số) */
  function lsData(li,fi){const x=SD.L[li],f=fi<0?null:SD.L[fi];if(!x.length||(f&&f.length!==x.length))throw{g9:'Dim'};const w=f||x.map(()=>1);if(w.some(v=>v<0))throw{g9:'Ma'};const n=w.reduce((a,b)=>a+b,0);if(!(n>0))throw{g9:'Ma'};const A=sums(x,w,n);return{m:A.m,s:A.s,n}}
  /* ---------- màn hình tham số dùng chung (HDSD tr. 6-24, 6-37, 6-40: chọn Execute rồi CALC) ---------- */
  const CND={mu:['≠μ0','<μ0','>μ0'],mu1:['≠μ2','<μ2','>μ2'],prop:['≠p0','<p0','>p0'],p1:['≠p2','<p2','>p2'],sg1:['≠σ2','<σ2','>σ2'],br:['≠0','<0','>0']};
  const R_=(l,k,t,o)=>({l,k,t,o}),DATA=R_('Data','data','o',['List','Variable']),EXEC=R_('Execute','','x');
  const lsRows=(two)=>two?[R_('List(1)','l1','L'),R_('List(2)','l2','L'),R_('Freq(1)','f1','F'),R_('Freq(2)','f2','F')]:[R_('List','l1','L'),R_('Freq','f1','F')];
  const dt=v=>v.data===1;
  function s1(v){return dt(v)?{m:v.xb,s:v.sx,n:chkI(v.n,1)}:lsData(v.l1,v.f1)}
  function s2(v){return dt(v)?[{m:v.xb1,s:v.sx1,n:chkI(v.n1,1)},{m:v.xb2,s:v.sx2,n:chkI(v.n2,1)}]:[lsData(v.l1,v.f1),lsData(v.l2,v.f2)]}
  const cond=(lab,set,i,val)=>[lab+(val===undefined?set[i]:set[i][0]+fmt(val)),null];
  const FORMS={
    z1:{t:'1-Sample ZTest',rows:v=>[DATA,R_('μ','c','o',CND.mu),R_('μ0','mu0','n'),R_('σ','sg','n'),...(dt(v)?[R_('‾x','xb','n'),R_('n','n','n')]:lsRows(false)),EXEC],
      calc:v=>{const d=s1(v),z=(d.m-v.mu0)/(pos(v.sg)/Math.sqrt(d.n));return[cond('μ',CND.mu,v.c,v.mu0),['z',z],['p',pv(v.c,z,nQ,true)],['‾x',d.m],...(dt(v)?[]:[['sx',d.s]]),['n',d.n]]}},
    z2:{t:'2-Sample ZTest',rows:v=>[DATA,R_('μ1','c','o',CND.mu1),R_('σ1','sg1','n'),R_('σ2','sg2','n'),...(dt(v)?[R_('‾x1','xb1','n'),R_('n1','n1','n'),R_('‾x2','xb2','n'),R_('n2','n2','n')]:lsRows(true)),EXEC],
      calc:v=>{const[a,b]=s2(v),z=(a.m-b.m)/Math.sqrt(pos(v.sg1)**2/a.n+pos(v.sg2)**2/b.n);return[cond('μ1',CND.mu1,v.c),['z',z],['p',pv(v.c,z,nQ,true)],['‾x1',a.m],['‾x2',b.m],...(dt(v)?[]:[['sx1',a.s],['sx2',b.s]]),['n1',a.n],['n2',b.n]]}},
    p1:{t:'1-Prop ZTest',rows:()=>[R_('Prop','c','o',CND.prop),R_('p0','p0','n'),R_('x','x','n'),R_('n','n','n'),EXEC],
      calc:v=>{const n=chkI(v.n,1),x=chkI(v.x,0),p0=v.p0;if(!(p0>0&&p0<1))throw{g9:'Ma'};const ph=x/n,z=(ph-p0)/Math.sqrt(p0*(1-p0)/n);return[cond('Prop',CND.prop,v.c,v.p0),['z',z],['p',pv(v.c,z,nQ,true)],['ˆp',ph],['n',n]]}},
    p2:{t:'2-Prop ZTest',rows:()=>[R_('p1','c','o',CND.p1),R_('x1','x1','n'),R_('n1','n1','n'),R_('x2','x2','n'),R_('n2','n2','n'),EXEC],
      calc:v=>{const n1=chkI(v.n1,1),n2=chkI(v.n2,1),x1=chkI(v.x1,0),x2=chkI(v.x2,0),a=x1/n1,b=x2/n2,ph=(x1+x2)/(n1+n2),se=Math.sqrt(ph*(1-ph)*(1/n1+1/n2));if(!(se>0))throw{g9:'Ma'};const z=(a-b)/se;
        return[cond('p1',CND.p1,v.c),['z',z],['p',pv(v.c,z,nQ,true)],['ˆp1',a],['ˆp2',b],['ˆp',ph],['n1',n1],['n2',n2]]}},
    t1:{t:'1-Sample tTest',rows:v=>[DATA,R_('μ','c','o',CND.mu),R_('μ0','mu0','n'),...(dt(v)?[R_('‾x','xb','n'),R_('sx','sx','n'),R_('n','n','n')]:lsRows(false)),EXEC],
      calc:v=>{const d=s1(v);if(d.n<2)throw{g9:'Ma'};const t=(d.m-v.mu0)/(pos(d.s)/Math.sqrt(d.n)),df=d.n-1;return[cond('μ',CND.mu,v.c,v.mu0),['t',t],['p',pv(v.c,t,x=>tUp(x,df),true)],['‾x',d.m],['sx',d.s],['n',d.n]]}},
    t2:{t:'2-Sample tTest',rows:v=>[DATA,R_('μ1','c','o',CND.mu1),...(dt(v)?[R_('‾x1','xb1','n'),R_('sx1','sx1','n'),R_('n1','n1','n'),R_('‾x2','xb2','n'),R_('sx2','sx2','n'),R_('n2','n2','n')]:lsRows(true)),R_('Pooled','pool','o',['On','Off']),EXEC],
      calc:v=>{const r=t2core(v),t=r.d/r.se;return[cond('μ1',CND.mu1,v.c),['t',t],['p',pv(v.c,t,x=>tUp(x,r.df),true)],['df',r.df],['‾x1',r.a.m],['‾x2',r.b.m],['sx1',r.a.s],['sx2',r.b.s],...(r.sp!==undefined?[['sp',r.sp]]:[]),['n1',r.a.n],['n2',r.b.n]]}},
    treg:{t:'LinearReg tTest',rows:()=>[R_('β & ρ','c','o',CND.br),R_('XList','l1','L'),R_('YList','l2','L'),R_('Freq','f1','F'),EXEC],
      calc:v=>{const x=SD.L[v.l1],y=SD.L[v.l2],f=v.f1<0?null:SD.L[v.f1];if(!x.length||x.length!==y.length||(f&&f.length!==x.length))throw{g9:'Dim'};const w=f||x.map(()=>1),n=w.reduce((a,b)=>a+b,0);if(n<3)throw{g9:'Ma'};
        const L=lin(x,y,w,n),b=L.b,a=L.a,r=L.r,df=n-2,sse=w.reduce((s,wi,i)=>s+wi*(y[i]-a-b*x[i])**2,0),se=Math.sqrt(sse/df),t=r*Math.sqrt(df/(1-r*r));
        return[['β'+CND.br[v.c]+' & ρ'+CND.br[v.c],null],['t',t],['p',pv(v.c,t,q=>tUp(q,df),true)],['df',df],['a',a],['b',b],['s',se],['r',r],['r²',r*r]]}},
    gof:{t:'χ² GOF Test',rows:()=>[R_('Observed','l1','L'),R_('Expected','l2','L'),R_('df','df','n'),EXEC],
      calc:v=>{const O=SD.L[v.l1],E=SD.L[v.l2];if(!O.length||O.length!==E.length)throw{g9:'Dim'};const df=chkI(v.df,1);let c=0;O.forEach((o,i)=>{if(!(E[i]>0))throw{g9:'Ma'};c+=(o-E[i])**2/E[i]});return[['χ²',c],['p',cUp(c,df)],['df',df]]}},
    two:{t:'χ² Test',rows:()=>[R_('Observed','mo','M'),R_('Expected','me','M'),EXEC],
      calc:v=>{const O=st.mats[v.mo];if(!O||O.length<2||O[0].length<2)throw{g9:'Dim'};const R=O.map(r=>r.reduce((a,b)=>a+b,0)),C=O[0].map((_,j)=>O.reduce((s,r)=>s+r[j],0)),T=R.reduce((a,b)=>a+b,0);if(!(T>0))throw{g9:'Ma'};
        const E=O.map((r,i)=>r.map((_,j)=>R[i]*C[j]/T));let c=0;O.forEach((r,i)=>r.forEach((o,j)=>{if(!(E[i][j]>0))throw{g9:'Ma'};c+=(o-E[i][j])**2/E[i][j]}));st.mats[v.me]=E;const df=(O.length-1)*(O[0].length-1);return[['χ²',c],['p',cUp(c,df)],['df',df]]}},
    f2:{t:'2-Sample FTest',rows:v=>[DATA,R_('σ1','c','o',CND.sg1),...(dt(v)?[R_('sx1','sx1','n'),R_('n1','n1','n'),R_('sx2','sx2','n'),R_('n2','n2','n')]:lsRows(true)),EXEC],
      calc:v=>{const[a,b]=dt(v)?[{s:v.sx1,n:chkI(v.n1,2)},{s:v.sx2,n:chkI(v.n2,2)}]:s2(v),F=pos(a.s)**2/pos(b.s)**2,d1=a.n-1,d2=b.n-1;if(!(d1>0&&d2>0))throw{g9:'Ma'};
        return[cond('σ1',CND.sg1,v.c),['F',F],['p',pv(v.c,F,x=>fUp(x,d1,d2),false)],...(dt(v)?[]:[['‾x1',a.m],['‾x2',b.m]]),['sx1',a.s],['sx2',b.s],['n1',a.n],['n2',b.n]]}},
    iz1:{t:'1-Sample ZInterval',rows:v=>[DATA,R_('C-Level','cl','n'),R_('σ','sg','n'),...(dt(v)?[R_('‾x','xb','n'),R_('n','n','n')]:lsRows(false)),EXEC],
      calc:v=>{const d=s1(v),z=nInv(1-(1-CL(v.cl))/2),e=z*pos(v.sg)/Math.sqrt(d.n);return[['Left',d.m-e],['Right',d.m+e],['‾x',d.m],...(dt(v)?[]:[['sx',d.s]]),['n',d.n]]}},
    iz2:{t:'2-Sample ZInterval',rows:v=>[DATA,R_('C-Level','cl','n'),R_('σ1','sg1','n'),R_('σ2','sg2','n'),...(dt(v)?[R_('‾x1','xb1','n'),R_('n1','n1','n'),R_('‾x2','xb2','n'),R_('n2','n2','n')]:lsRows(true)),EXEC],
      calc:v=>{const[a,b]=s2(v),z=nInv(1-(1-CL(v.cl))/2),e=z*Math.sqrt(pos(v.sg1)**2/a.n+pos(v.sg2)**2/b.n),d=a.m-b.m;return[['Left',d-e],['Right',d+e],['‾x1',a.m],['‾x2',b.m],...(dt(v)?[]:[['sx1',a.s],['sx2',b.s]]),['n1',a.n],['n2',b.n]]}},
    ip1:{t:'1-Prop ZInterval',rows:()=>[R_('C-Level','cl','n'),R_('x','x','n'),R_('n','n','n'),EXEC],
      calc:v=>{const n=chkI(v.n,1),x=chkI(v.x,0),ph=x/n,z=nInv(1-(1-CL(v.cl))/2),e=z*Math.sqrt(ph*(1-ph)/n);return[['Left',ph-e],['Right',ph+e],['ˆp',ph],['n',n]]}},
    ip2:{t:'2-Prop ZInterval',rows:()=>[R_('C-Level','cl','n'),R_('x1','x1','n'),R_('n1','n1','n'),R_('x2','x2','n'),R_('n2','n2','n'),EXEC],
      calc:v=>{const n1=chkI(v.n1,1),n2=chkI(v.n2,1),a=chkI(v.x1,0)/n1,b=chkI(v.x2,0)/n2,z=nInv(1-(1-CL(v.cl))/2),e=z*Math.sqrt(a*(1-a)/n1+b*(1-b)/n2);return[['Left',a-b-e],['Right',a-b+e],['ˆp1',a],['ˆp2',b],['n1',n1],['n2',n2]]}},
    it1:{t:'1-Sample tInterval',rows:v=>[DATA,R_('C-Level','cl','n'),...(dt(v)?[R_('‾x','xb','n'),R_('sx','sx','n'),R_('n','n','n')]:lsRows(false)),EXEC],
      calc:v=>{const d=s1(v);if(d.n<2)throw{g9:'Ma'};const df=d.n-1,t=upInv(x=>tUp(x,df),(1-CL(v.cl))/2,0,10),e=t*pos(d.s)/Math.sqrt(d.n);return[['Left',d.m-e],['Right',d.m+e],['‾x',d.m],['sx',d.s],['n',d.n]]}},
    it2:{t:'2-Sample tInterval',rows:v=>[DATA,R_('C-Level','cl','n'),...(dt(v)?[R_('‾x1','xb1','n'),R_('sx1','sx1','n'),R_('n1','n1','n'),R_('‾x2','xb2','n'),R_('sx2','sx2','n'),R_('n2','n2','n')]:lsRows(true)),R_('Pooled','pool','o',['On','Off']),EXEC],
      calc:v=>{const r=t2core(v),t=upInv(x=>tUp(x,r.df),(1-CL(v.cl))/2,0,10),e=t*r.se;return[['Left',r.d-e],['Right',r.d+e],['df',r.df],['‾x1',r.a.m],['‾x2',r.b.m],['sx1',r.a.s],['sx2',r.b.s],...(r.sp!==undefined?[['sp',r.sp]]:[]),['n1',r.a.n],['n2',r.b.n]]}},
    /* phân phối (Data: Variable) */
    Npd:{t:'Normal P.D',rows:()=>[R_('x','x','n'),R_('σ','sg','n'),R_('μ','mu','n'),EXEC],calc:v=>[['p',nPd(v.x,pos(v.sg),v.mu)]]},
    Ncd:{t:'Normal C.D',rows:()=>[R_('Lower','lo','n'),R_('Upper','up','n'),R_('σ','sg','n'),R_('μ','mu','n'),EXEC],
      calc:v=>{const s=pos(v.sg),a=(v.lo-v.mu)/s,b=(v.up-v.mu)/s;return[['p',a<=b?nArea(a,b):-nArea(b,a)],['z:Low',a],['z:Up',b]]}},
    InvN:{t:'Inverse Normal',rows:()=>[R_('Tail','tail','o',['Left','Right','Central']),R_('Area','ar','n'),R_('σ','sg','n'),R_('μ','mu','n'),EXEC],
      calc:v=>{const s=pos(v.sg),A=v.ar;if(!(A>0&&A<1))throw{g9:'Ma'};if(v.tail===0)return[['x1InvN',v.mu+s*nInv(A)]];if(v.tail===1)return[['x1InvN',v.mu-s*nInv(A)]];
        const z=nInv((1+A)/2);return[['x1InvN',v.mu-s*z],['x2InvN',v.mu+s*z]]}},
    tpd:{t:'Student-t P.D',rows:()=>[R_('x','x','n'),R_('df','df','n'),EXEC],calc:v=>[['p',tPd(v.x,pos(v.df))]]},
    tcd:{t:'Student-t C.D',rows:()=>[R_('Lower','lo','n'),R_('Upper','up','n'),R_('df','df','n'),EXEC],calc:v=>{const df=pos(v.df);return[['p',tUp(v.lo,df)-tUp(v.up,df)],['t:Low',v.lo],['t:Up',v.up]]}},
    Invt:{t:'Inverse Student-t',rows:()=>[R_('Area','ar','n'),R_('df','df','n'),EXEC],calc:v=>{const df=pos(v.df);return[['xInv',upInv(x=>tUp(x,df),v.ar,-10,10)]]}},
    Cpd:{t:'χ² P.D',rows:()=>[R_('x','x','n'),R_('df','df','n'),EXEC],calc:v=>[['p',cPd(v.x,chkI(v.df,1))]]},
    Ccd:{t:'χ² C.D',rows:()=>[R_('Lower','lo','n'),R_('Upper','up','n'),R_('df','df','n'),EXEC],calc:v=>{const df=chkI(v.df,1),u=x=>x<=0?1:cUp(x,df);return[['p',u(v.lo)-u(v.up)]]}},
    InvC:{t:'Inverse χ²',rows:()=>[R_('Area','ar','n'),R_('df','df','n'),EXEC],calc:v=>{const df=chkI(v.df,1);return[['xInv',upInv(x=>x<=0?1:cUp(x,df),v.ar,0,df+10)]]}},
    Fpd:{t:'F P.D',rows:()=>[R_('x','x','n'),R_('n:df','nd','n'),R_('d:df','dd','n'),EXEC],calc:v=>[['p',fPd(v.x,chkI(v.nd,1),chkI(v.dd,1))]]},
    Fcd:{t:'F C.D',rows:()=>[R_('Lower','lo','n'),R_('Upper','up','n'),R_('n:df','nd','n'),R_('d:df','dd','n'),EXEC],calc:v=>{const n=chkI(v.nd,1),d=chkI(v.dd,1);return[['p',fUp(v.lo,n,d)-fUp(v.up,n,d)]]}},
    InvF:{t:'Inverse F',rows:()=>[R_('Area','ar','n'),R_('n:df','nd','n'),R_('d:df','dd','n'),EXEC],calc:v=>{const n=chkI(v.nd,1),d=chkI(v.dd,1);return[['xInv',upInv(x=>fUp(x,n,d),v.ar,0,10)]]}},
    Bpd:{t:'Binomial P.D',rows:()=>[R_('x','x','n'),R_('Numtrial','nt','n'),R_('p','pp','n'),EXEC],calc:v=>[['p',bPd(v.x,chkI(v.nt,0),chkP(v.pp))]]},
    Bcd:{t:'Binomial C.D',rows:()=>[R_('x','x','n'),R_('Numtrial','nt','n'),R_('p','pp','n'),EXEC],calc:v=>{const n=chkI(v.nt,0),p=chkP(v.pp);return[['p',sumTo(k=>bPd(k,n,p),0,Math.min(n,Math.floor(v.x)))]]}},
    InvB:{t:'Inverse Binomial',rows:()=>[R_('Area','ar','n'),R_('Numtrial','nt','n'),R_('p','pp','n'),EXEC],calc:v=>{const n=chkI(v.nt,0),p=chkP(v.pp);return[['xInv',invDisc(k=>bPd(k,n,p),0,v.ar,n)]]}},
    Ppd:{t:'Poisson P.D',rows:()=>[R_('x','x','n'),R_('μ','mu','n'),EXEC],calc:v=>[['p',pPd(v.x,pos(v.mu))]]},
    Pcd:{t:'Poisson C.D',rows:()=>[R_('x','x','n'),R_('μ','mu','n'),EXEC],calc:v=>{const m=pos(v.mu);return[['p',sumTo(k=>pPd(k,m),0,Math.floor(v.x))]]}},
    InvP:{t:'Inverse Poisson',rows:()=>[R_('Area','ar','n'),R_('μ','mu','n'),EXEC],calc:v=>{const m=pos(v.mu);return[['xInv',invDisc(k=>pPd(k,m),0,v.ar,1e6)]]}},
    Gpd:{t:'Geometric P.D',rows:()=>[R_('x','x','n'),R_('p','pp','n'),EXEC],calc:v=>[['p',gPd(v.x,chkP(v.pp))]]},
    Gcd:{t:'Geometric C.D',rows:()=>[R_('x','x','n'),R_('p','pp','n'),EXEC],calc:v=>{const p=chkP(v.pp),X=Math.floor(v.x);return[['p',X<1?0:1-Math.pow(1-p,X)]]}},
    InvG:{t:'Inverse Geometric',rows:()=>[R_('Area','ar','n'),R_('p','pp','n'),EXEC],calc:v=>{const p=chkP(v.pp);if(!(p>0))throw{g9:'Ma'};return[['xInv',invDisc(k=>gPd(k,p),1,v.ar,1e6)]]}},
    Hpd:{t:'Hypergeometric P.D',rows:()=>[R_('x','x','n'),R_('n','hn','n'),R_('M','hm','n'),R_('N','hN','n'),EXEC],calc:v=>{hChk(v);return[['p',hPd(v.x,v.hn,v.hm,v.hN)]]}},
    Hcd:{t:'Hypergeometric C.D',rows:()=>[R_('x','x','n'),R_('n','hn','n'),R_('M','hm','n'),R_('N','hN','n'),EXEC],calc:v=>{hChk(v);return[['p',sumTo(k=>hPd(k,v.hn,v.hm,v.hN),0,Math.floor(v.x))]]}},
    InvH:{t:'Inverse Hypergeometric',rows:()=>[R_('Area','ar','n'),R_('n','hn','n'),R_('M','hm','n'),R_('N','hN','n'),EXEC],calc:v=>{hChk(v);return[['xInv',invDisc(k=>hPd(k,v.hn,v.hm,v.hN),0,v.ar,v.hn)]]}}};
  function hChk(v){chkI(v.hn,0);chkI(v.hm,0);chkI(v.hN,1);if(v.hn>v.hN||v.hm>v.hN)throw{g9:'Ma'}}
  function t2core(v){const[a,b]=s2(v);if(a.n<2||b.n<2)throw{g9:'Ma'};const v1=pos(a.s)**2/a.n,v2=pos(b.s)**2/b.n,d=a.m-b.m;
    if(v.pool===0){const df=a.n+b.n-2,sp=Math.sqrt(((a.n-1)*a.s**2+(b.n-1)*b.s**2)/df);return{a,b,d,df,sp,se:sp*Math.sqrt(1/a.n+1/b.n)}}
    const C=v1/(v1+v2),df=1/(C*C/(a.n-1)+(1-C)**2/(b.n-1));return{a,b,d,df,se:Math.sqrt(v1+v2)}}
  /* giá trị mặc định của ô (chưa xác minh với máy thật) */
  const FDEF={data:0,c:0,mu0:0,sg:1,sg1:1,sg2:1,xb:0,n:1,xb1:0,xb2:0,n1:1,n2:1,sx:1,sx1:1,sx2:1,l1:0,l2:1,f1:-1,f2:-1,p0:0.5,x:0,x1:0,x2:0,pool:1,df:1,mo:'A',me:'B',
    cl:0.95,mu:0,lo:-1,up:1,tail:0,ar:0.5,nd:1,dd:1,nt:1,pp:0.5,hn:1,hm:1,hN:1};
  SD.fv={};SD.fm=null;SD.fromForm=false;
  function openForm(k){SD.fv[k]=SD.fv[k]||Object.assign({},FDEF);SD.fm={k,row:0,top:0,ed:null};SD.scr='form'}
  function fRows(){const F=FORMS[SD.fm.k];return F.rows(SD.fv[SD.fm.k])}
  function fVal(r,v){const x=v[r.k];if(r.t==='o')return r.o[x];if(r.t==='L')return'List'+(x+1);if(r.t==='F')return x<0?'1':'List'+(x+1);if(r.t==='S')return x<0?'None':'List'+(x+1);if(r.t==='M')return'Mat '+x;return fmtN(x,11)}
  function drawForm(){const M=SD.fm,v=SD.fv[M.k],R=fRows();M.row=Math.min(M.row,R.length-1);const vis=7;if(M.row<M.top)M.top=M.row;if(M.row>=M.top+vis)M.top=M.row-vis+1;
    for(let i=0;i<vis;i++){const r=R[M.top+i];if(!r)break;const y=i*8,cur=M.top+i===M.row;lbl(0,y,r.l);if(r.t==='x'){if(cur)invR(0,y,W,8);continue}
      const x=txt(54,y,':');if(cur&&M.ed){const s=edStr(M.ed),c=edCur(M.ed),off=Math.max(0,c-11);txt(x,y,s.slice(off,off+12));cursorAt(x+(c-off)*6,y)}else{txt(x,y,fVal(r,v));if(cur)invR(0,y,W,8)}}
    const r=R[M.row];fbar(r.t==='x'?['CALC','','','','','DRAW']:r.t==='o'?r.o.map(s=>/^[≠<>]/.test(s)?s[0]:{Variable:'Var',Central:'CNTR'}[s]||s).concat(['','','','','','']).slice(0,6):r.t==='F'?['1','LIST','','','','']:r.t==='S'?['None','LIST','','','','']:r.t==='L'?['LIST','','','','','']:['','','','','',''])}
  function formKey(a){const M=SD.fm,v=SD.fv[M.k],R=fRows();M.row=Math.max(0,Math.min(M.row,R.length-1));const r=R[M.row];
    if(r.t==='n'&&numEdKey(M,a,x=>{v[r.k]=x},R.length-1))return;
    if(a==='up'){M.row=Math.max(0,M.row-1);return}if(a==='down'){M.row=Math.min(R.length-1,M.row+1);return}
    if(a==='exit'||a==='quit'){SD.scr='list';SD.fm=null;return}
    const f=/^F([1-6])$/.exec(a),fi=f?+f[1]-1:-1;
    if(r.t==='x'&&formExec(a))return;
    if(r.t==='x'){if(a==='F1'||a==='exe'){const F=FORMS[M.k];withMath(()=>{sRes(F.t,()=>F.calc(v).map(q=>q[1]===null||typeof q[1]==='string'?q:[q[0],chkF(q[1])]));if(SD.scr==='res'){SD.fromForm=true;saveRes(v,SD.res)}draw()})}else if(a==='F6')NA('DRAW');return}
    if(r.t==='o'){if(fi>=0&&fi<r.o.length)v[r.k]=fi;return}
    if(r.t==='L'||r.t==='F'||r.t==='S'){const d=/^d(\d)$/.exec(a);if(d){const k=r.k;lqOpen(d[1],n=>{v[k]=n})}else if(a==='F1'){if(r.t==='L'){const k=r.k;lqOpen('',n=>{v[k]=n})}else v[r.k]=-1}return}
    if(r.t==='M'){const L=/^ch:([A-Z])$/.exec(a);if(L)v[r.k]=L[1];return}}
  const chkF=x=>{if(!isFinite(x))throw{g9:'Ma'};return x};
  Object.assign(SBAR,{test:['Z','t','CHI','F','ANOV',''],tz:['1-S','2-S','1-P','2-P','',''],tt:['1-S','2-S','REG','','',''],tchi:['GOF','2WAY','','','',''],
    intr:['Z','t','','','',''],iz:['1-S','2-S','1-P','2-P','',''],it:['1-S','2-S','','','',''],
    dist:['NORM','t','CHI','F','BINM','▷'],dist2:['POISN','GEO','H.GEO','','','▷'],dn:['Npd','Ncd','InvN','','',''],dt:['tpd','tcd','Invt','','',''],dc:['Cpd','Ccd','InvC','','',''],df:['Fpd','Fcd','InvF','','',''],
    db:['Bpd','Bcd','InvB','','',''],dp:['Ppd','Pcd','InvP','','',''],dg:['Gpd','Gcd','InvG','','',''],dh:['Hpd','Hcd','InvH','','','']});
  const SUBF={tz:['z1','z2','p1','p2'],tt:['t1','t2','treg'],tchi:['gof','two'],iz:['iz1','iz2','ip1','ip2'],it:['it1','it2'],
    dn:['Npd','Ncd','InvN'],dt:['tpd','tcd','Invt'],dc:['Cpd','Ccd','InvC'],df:['Fpd','Fcd','InvF'],db:['Bpd','Bcd','InvB'],dp:['Ppd','Pcd','InvP'],dg:['Gpd','Gcd','InvG'],dh:['Hpd','Hcd','InvH']};
  const UPB={test:0,intr:0,dist:0,dist2:0,tz:'test',tt:'test',tchi:'test',iz:'intr',it:'intr',dn:'dist',dt:'dist',dc:'dist',df:'dist',db:'dist',dp:'dist2',dg:'dist2',dh:'dist2'};
  /* trả true nếu đã xử lý phím */
  function statKey6(a){
    if(SD.scr==='form'){formKey(a);return true}if(SD.scr==='atab'){atabKey(a);return true}
    if(SD.scr==='res'&&SD.fromForm){if(a==='exit'||a==='ac'||a==='exe'){SD.scr='form';SD.fromForm=false;return true}return false}
    if(SD.scr!=='list'||SD.ed)return false;const b=SD.bar,f=/^F([1-6])$/.exec(a),i=f?+f[1]-1:-1;
    if(b===0&&(a==='F3'||a==='F4'||a==='F5')){SD.bar={F3:'test',F4:'intr',F5:'dist'}[a];return true}
    if(!(b in UPB))return false;
    if(a==='exit'){SD.bar=UPB[b];return true}if(i<0)return false;
    if(b==='test'){const nb=['tz','tt','tchi'][i];if(nb)SD.bar=nb;else if(i===3)openForm('f2');else if(i===4)openForm('anov');return true}
    if(b==='intr'){const nb=['iz','it'][i];if(nb)SD.bar=nb;return true}
    if(b==='dist'){const nb=['dn','dt','dc','df','db'][i];if(nb)SD.bar=nb;else if(i===5)SD.bar='dist2';return true}
    if(b==='dist2'){const nb=['dp','dg','dh'][i];if(nb)SD.bar=nb;else if(i===5)SD.bar='dist';return true}
    const k=SUBF[b]&&SUBF[b][i];if(k)openForm(k);return true}
  /* ================= Bước 7 (09/12/2026): ANOVA (HDSD tr. 6-32 đến 6-36); vẽ đồ thị kiểm định, phân phối, P-CAL (tr. 6-24, 6-25, 6-40, 6-41) ================= */
  Object.assign(FDEF,{hm2:0,fa:0,fb:1,dep:1});
  /* ANOVA: dữ liệu theo nhãn nhân tố; hai nhân tố cần thiết kế cân bằng (mỗi ô cùng số lần lặp) */
  function lvls(a){return[...new Set(a)].sort((x,y)=>x-y)}
  function anova(v){const y=SD.L[v.dep],A=SD.L[v.fa];if(!y.length||A.length!==y.length)throw{g9:'Dim'};const N=y.length,gm=y.reduce((s,q)=>s+q,0)/N;
    const T=(df,ss)=>({df,ss,ms:ss/df});
    if(v.hm2===0){const L=lvls(A),k=L.length;if(k<2||N<=k)throw{g9:'Ma'};let ssa=0,sse=0;
      for(const l of L){const g=y.filter((q,i)=>A[i]===l),m=g.reduce((s,q)=>s+q,0)/g.length;ssa+=g.length*(m-gm)**2;g.forEach(q=>sse+=(q-m)**2)}
      const a=T(k-1,ssa),e=T(N-k,sse);a.F=a.ms/e.ms;a.p=fUp(a.F,a.df,e.df);return{rows:[['A',a],['ERR',e]]}}
    const B=SD.L[v.fb];if(B.length!==N)throw{g9:'Dim'};const La=lvls(A),Lb=lvls(B),na=La.length,nb=Lb.length;if(na<2||nb<2)throw{g9:'Ma'};
    const cell=La.map(a=>Lb.map(b=>y.filter((q,i)=>A[i]===a&&B[i]===b))),r=cell[0][0].length;if(!r||cell.some(row=>row.some(c=>c.length!==r)))throw{g9:'Ma'};
    const av=g=>g.reduce((s,q)=>s+q,0)/g.length,cm=cell.map(row=>row.map(av)),am=cm.map(row=>row.reduce((s,q)=>s+q,0)/nb),bm=Lb.map((_,j)=>cm.reduce((s,row)=>s+row[j],0)/na);
    const ssa=nb*r*am.reduce((s,m)=>s+(m-gm)**2,0),ssb=na*r*bm.reduce((s,m)=>s+(m-gm)**2,0);let ssab=0,sse=0;
    cell.forEach((row,i)=>row.forEach((c,j)=>{ssab+=r*(cm[i][j]-am[i]-bm[j]+gm)**2;c.forEach(q=>sse+=(q-cm[i][j])**2)}));
    const a=T(na-1,ssa),b=T(nb-1,ssb),ab=T((na-1)*(nb-1),ssab),e=r>1?T(na*nb*(r-1),sse):ab,rows=[['A',a],['B',b]];if(r>1)rows.push(['AB',ab]);
    for(const[,q]of rows){q.F=q.ms/e.ms;q.p=fUp(q.F,q.df,e.df)}rows.push(['ERR',e]);return{rows,La,Lb,cm}}
  FORMS.anov={t:'ANOVA',rows:v=>[R_('How Many','hm2','o',['1','2']),R_('Factor A','fa','L'),...(v.hm2===1?[R_('Factor B','fb','L')]:[]),R_('Dependnt','dep','L'),EXEC],calc:null};
  /* bảng kết quả ANOVA (tr. 6-34): df, SS, MS, F, p */
  SD.at={r:0,c:0,top:0,left:0,rows:[]};
  function drawAtab(){const V=SD.at,R=V.rows,K=V.K||['df','ss','ms','F','p'],H=V.H||['df','SS','MS','F','p'],vr=V.K?Math.min(6,R.length):Math.min(4,R.length);
    drawGrid(V,{nr:R.length,nc:K.length,vc:Math.min(3,K.length),vr,iw:15,cw:37,y0:8,hdr:c=>[H[c]],hsm:true,get:(r,c)=>R[r][1][K[c]],idx:r=>R[r][0]});
    gBottom(V,R[V.r][1][K[V.c]])}
  function atabKey(a){const V=SD.at,n=V.rows.length;if(a==='up')V.r=Math.max(0,V.r-1);else if(a==='down')V.r=Math.min(n-1,V.r+1);else if(a==='left')V.c=Math.max(0,V.c-1);else if(a==='right')V.c=Math.min((V.K?V.K.length:5)-1,V.c+1);
    else if(a==='exit'||a==='ac'||a==='exe')SD.scr='form'}
  /* ---------- màn hình đồ thị của STAT ---------- */
  const SG={};
  function sgOpen(o){Object.keys(SG).forEach(k=>delete SG[k]);Object.assign(SG,{info:null,ptr:null,pin:null,ti:null},o);
    if(!SG.pts){let mx=0;for(let i=1;i<=126;i++){const x=SG.x0+(SG.x1-SG.x0)*i/126,y=SG.f(x);if(isFinite(y)&&y>mx)mx=y}SG.y1=mx*1.1||1;SG.y0=-SG.y1*0.05}st.app='sgraph'}
  const sgP=x=>Math.round((x-SG.x0)/(SG.x1-SG.x0)*126),sgQ=y=>Math.round((SG.y1-y)/(SG.y1-SG.y0)*47);
  function drawSgraph(){const ay=sgQ(0);if(ay>=0&&ay<=47)for(let i=0;i<=126;i++)px(i,ay);const ax=sgP(0);if(ax>=0&&ax<=126)for(let j=0;j<=47;j++)px(ax,j);
    if(SG.pts){SG.pts.forEach(ln=>{let pv=null;ln.forEach(([x,y])=>{const p=[sgP(x),sgQ(y)];fill(p[0]-1,p[1]-1,3,3);if(pv)line(pv[0],pv[1],p[0],p[1]);pv=p})})}
    else{let pv=null;for(let i=0;i<=126;i++){const x=SG.x0+(SG.x1-SG.x0)*i/126,y=SG.f(x);if(!isFinite(y)){pv=null;continue}const q=Math.max(-5,Math.min(70,sgQ(y)));
        if(SG.shade&&SG.shade.some(([a,b])=>x>=a&&x<=b))for(let j=Math.min(q,ay);j<=ay;j++)px(i,j);if(pv!==null)line(i-1,pv,i,q);else px(i,q);pv=q}}
    if(SG.top)SG.top.forEach((s,k)=>txt(0,k*8,s,{clr:true}));
    if(SG.ptr)SG.ptr.forEach(([x,y])=>{const p=sgP(x),q=sgQ(y);for(let d=-2;d<=2;d++){px(p+d,q,P[q*W+p+d]?0:1);if(d)px(p,q+d,P[(q+d)*W+p]?0:1)}});
    if(SG.pin){fill(0,32,W,16,0);rect(0,32,W,16);txt(2,36,'x:');const s=edStr(SG.pin),c=edCur(SG.pin);txt(14,36,s.slice(-18));cursorAt(14+Math.min(c,18)*6,36);return}
    if(SG.info){const y0=56-8*SG.info.length;fill(0,y0,W,56-y0,0);SG.info.forEach((s,k)=>txt(0,y0+k*8,s))}
    fbar(SG.bar==='g'?['P-CAL','','','','','']:SG.keys||['','','','','',''])}
  function sgKey(a){
    if(SG.pin){const e=SG.pin;if(a==='exe'){withMath(()=>{try{const x=evalT(e.t),p=SG.f(x);SG.pin=null;SG.bar=0;st.vars.X=x;st.vars.P=p;SG.ptr=[[x,p]];SG.info=['x='+fmtN(x,13),'p='+fmtN(p,13)]}catch(er){pop([ERRS[er.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()});return}
      if(a==='exit'){SG.pin=null;return}edKey(e,a);return}
    if(SG.bar==='g'){if(a==='F1'){SG.pin=ED();return}if(a==='exit'){SG.bar=0;return}}
    if(SG.ti!=null){const L=SG.pts;if(a==='left')SG.ti.i=Math.max(0,SG.ti.i-1);else if(a==='right')SG.ti.i=Math.min(L[SG.ti.g].length-1,SG.ti.i+1);else if(a==='up')SG.ti.g=(SG.ti.g+L.length-1)%L.length;else if(a==='down')SG.ti.g=(SG.ti.g+1)%L.length;
      else if(a==='exit'){SG.ti=null;SG.ptr=null;SG.info=null;return}else return sgDone(a);const[x,y]=L[SG.ti.g][SG.ti.i];st.vars.A=x;st.vars.M=y;SG.ptr=[[x,y]];SG.info=['A='+fmtN(x,8)+'   M='+fmtN(y,10)];return}
    sgDone(a)}
  function sgDone(a){
    if(SG.pcal&&a==='gsolv'){SG.bar='g';return}
    if(SG.pts&&(a==='F1'||a==='trace')){SG.ti={g:0,i:0};const[x,y]=SG.pts[0][0];st.vars.A=x;st.vars.M=y;SG.ptr=[[x,y]];SG.info=['A='+fmtN(x,8)+'   M='+fmtN(y,10)];return}
    if(SG.stat!=null&&a==='F1'){const s=SG.stat;st.vars[SG.vn]=s;SG.ptr=(SG.two?[s,SG.sym?-s:s]:[s]).map(x=>[x,SG.f(x)]);SG.info=[SG.sn+'='+fmtN(s,13)];return}
    if(SG.stat!=null&&a==='F2'){st.vars.P=SG.p;SG.ptr=null;SG.info=['p='+fmtN(SG.p,13)];return}
    if(a==='exit'||a==='ac'||a==='quit'){if(SG.ptr||SG.info){SG.ptr=null;SG.info=null;return}st.app='stat';SD.scr='form'}}
  /* đồ thị theo từng loại (vùng hiển thị tự chọn; cách chọn của máy thật chưa xác minh) */
  function sgSym(lim,s){const m=Math.max(lim,isFinite(s)?Math.abs(s)*1.1:0);return[-m,m]}
  function formDraw(k,v){const res=FORMS[k].calc?FORMS[k].calc(v):null,g=n=>{const r=res.find(q=>q[0]===n);return r?r[1]:NaN};
    const test=(f,sn,vn,keys,s,p,sym,rng,c)=>{const sh=c===0?(sym?[[-Infinity,-Math.abs(s)],[Math.abs(s),Infinity]]:[[s,Infinity]]):c===1?[[-Infinity,s]]:[[s,Infinity]];
      sgOpen({f,x0:rng[0],x1:rng[1],shade:sh,stat:s,p,sn,vn,keys,sym,two:c===0&&sym})};
    const cs=x=>Math.max(0,x),cP=x=>x>1e-9?x:1e-9;
    switch(k){
      case'z1':case'z2':case'p1':case'p2':return test(x=>nPd(x,1,0),'z','Z',['Z','P','','','',''],g('z'),g('p'),true,sgSym(3.2,g('z')),v.c);
      case't1':case't2':{const df=k==='t1'?g('n')-1:g('df');return test(x=>tPd(x,df),'t','T',['T','P','','','',''],g('t'),g('p'),true,sgSym(3.2,g('t')),v.c)}
      case'gof':case'two':{const df=g('df'),s=g('χ²');return test(x=>cPd(cP(x),df),'χ²','C',['CHI','P','','','',''],s,g('p'),false,[0,Math.max(df+4*Math.sqrt(2*df),s*1.1)],2)}
      case'f2':{const d1=g('n1')-1,d2=g('n2')-1,s=g('F');return test(x=>fPd(cP(x),d1,d2),'F','F',['F','P','','','',''],s,g('p'),false,[0,Math.max(4,s*1.1)],v.c===0?(fUp(s,d1,d2)<0.5?2:1):v.c)}
      case'anov':{if(v.hm2!==1)throw{g9:'NoGraph'};const A=anova(v),pts=A.Lb.map((_,j)=>A.La.map((a,i)=>[i+1,A.cm[i][j]])),ys=pts.flat().map(q=>q[1]),lo=Math.min(...ys),hi=Math.max(...ys),d=(hi-lo)||1;
        sgOpen({pts,x0:0,x1:A.La.length+1,y0:lo-d*.2,y1:hi+d*.2,keys:['Trace','','','','','']});return}
      case'Npd':case'Ncd':{const s=pos(v.sg),m=v.mu,f=x=>nPd(x,s,m),r=[m-3.2*s,m+3.2*s];if(k==='Npd'){const p=f(v.x);st.vars.P=p;sgOpen({f,x0:Math.min(r[0],v.x),x1:Math.max(r[1],v.x),ptr:[[v.x,p]],top:['p='+fmtN(p,12)],pcal:true})}
        else{const p=nArea((v.lo-m)/s,(v.up-m)/s);sgOpen({f,x0:r[0],x1:r[1],shade:[[v.lo,v.up]],top:['p='+fmtN(p,12)],pcal:true})}return}
      case'tpd':case'tcd':{const df=pos(v.df),f=x=>tPd(x,df);if(k==='tpd')sgOpen({f,x0:-3.2,x1:3.2,top:['p='+fmtN(f(v.x),12)],pcal:true});else sgOpen({f,x0:-3.2,x1:3.2,shade:[[v.lo,v.up]],top:['p='+fmtN(tUp(v.lo,df)-tUp(v.up,df),12)],pcal:true});return}
      case'Cpd':case'Ccd':{const df=chkI(v.df,1),f=x=>cPd(cP(x),df),x1=df+4*Math.sqrt(2*df);if(k==='Cpd')sgOpen({f,x0:0,x1,top:['p='+fmtN(cPd(v.x,df),12)],pcal:true});else{const u=x=>x<=0?1:cUp(x,df);sgOpen({f,x0:0,x1,shade:[[v.lo,v.up]],top:['p='+fmtN(u(v.lo)-u(v.up),12)],pcal:true})}return}
      case'Fpd':case'Fcd':{const n=chkI(v.nd,1),d=chkI(v.dd,1),f=x=>fPd(cP(x),n,d);if(k==='Fpd')sgOpen({f,x0:0,x1:4,top:['p='+fmtN(fPd(v.x,n,d),12)],pcal:true});else sgOpen({f,x0:0,x1:4,shade:[[v.lo,v.up]],top:['p='+fmtN(fUp(v.lo,n,d)-fUp(v.up,n,d),12)],pcal:true});return}}
    throw{g9:'NoGraph'}}
  /* CALC của ANOVA mở bảng; DRAW vẽ đồ thị (chỉ loại có đồ thị theo HDSD) */
  function formExec(a){const M=SD.fm,v=SD.fv[M.k];
    if(a==='F6'&&DLK.has(M.k)&&v.dl===0)return true;
    if(a==='F6'){withMath(()=>{try{formDraw(M.k,v)}catch(e){if(e&&e.g9==='NoGraph')NA('DRAW');else pop([ERRS[e&&e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()});return true}
    if(DLK.has(M.k)&&v.dl===0){if(a==='F1'||a==='exe')withMath(()=>{try{distList(M.k,v)}catch(e){pop([ERRS[e&&e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()});return true}
    if(M.k==='anov'&&(a==='F1'||a==='exe')){try{const A=anova(v);anovSave(v,A.rows);Object.assign(SD.at,{r:0,c:0,top:0,left:0,rows:A.rows,K:null,H:null});SD.scr='atab'}catch(e){pop([ERRS[e&&e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}return true}
    return false}
  /* ================= Bước 9 (09/12/2026): Save Res (HDSD tr. 6-25 đến 6-36), DIST với Data: List (tr. 6-40 đến 6-51) ================= */
  /* máy giả lập chỉ có List 1 đến List 6 (máy thật List 1 đến 26) */
  Object.assign(FDEF,{sr:-1,dl:1,dlx:0,dlo:0,dup:1});
  const SRES=R_('Save Res','sr','S');
  const withSR=k=>{const r0=FORMS[k].rows;FORMS[k].rows=v=>{const R=r0(v);R.splice(R.length-1,0,SRES);return R}};
  ['tz','tt','tchi','iz','it'].forEach(b=>SUBF[b].forEach(withSR));withSR('anov');
  /* Save Res: các giá trị kết quả theo thứ tự trên màn hình, bỏ dòng điều kiện (tr. 6-25: "does not save the ... condition in line 2") */
  function saveRes(v,res){if(!(v.sr>=0))return;SD.L[v.sr]=res.filter(q=>typeof q[1]==='number').map(q=>q[1])}
  /* ANOVA: mỗi cột của bảng vào một list, cột trái nhất vào list đã chọn (tr. 6-33) */
  function anovSave(v,rows){if(!(v.sr>=0))return;if(v.sr+4>5)throw{g9:'Dim'};['df','ss','ms','F','p'].forEach((c,i)=>{SD.L[v.sr+i]=rows.filter(r=>r[1][c]!==undefined).map(r=>r[1][c])})}
  /* DIST Data: List: tính cho từng phần tử của list, kết quả hiện dạng list (tr. 6-41: "displayed in list form") */
  const DLK=new Set(['dn','dt','dc','df','db','dp','dg','dh'].flatMap(b=>SUBF[b]));
  const DMAP={x:R_('List','dlx','L'),ar:R_('List','dlx','L'),lo:R_('Lower','dlo','L'),up:R_('Upper','dup','L')};
  DLK.forEach(k=>{const r0=FORMS[k].rows;FORMS[k].rows0=r0;FORMS[k].rows=v=>{const R=r0(v).map(r=>v.dl===0&&DMAP[r.k]?DMAP[r.k]:r);if(v.dl===0)R.splice(R.length-1,0,SRES);return[R_('Data','dl','o',['List','Variable']),...R]}});
  function distList(k,v){const F=FORMS[k],ks=F.rows0(v).map(r=>r.k).filter(x=>DMAP[x]),src={x:'dlx',ar:'dlx',lo:'dlo',up:'dup'},Ls=ks.map(x=>SD.L[v[src[x]]]),n=Ls[0].length;
    if(!n||Ls.some(L=>L.length!==n))throw{g9:'Dim'};let H=null;const out=[];
    for(let i=0;i<n;i++){const w=Object.assign({},v);ks.forEach((x,j)=>w[x]=Ls[j][i]);const r=F.calc(w).filter(q=>typeof q[1]==='number');const take=(k==='InvN'&&v.tail===2)?r:r.slice(0,1);if(!H)H=take.map(q=>q[0]);const o={};take.forEach((q,j)=>o['c'+j]=chkF(q[1]));out.push([String(i+1),o])}
    if(v.sr>=0){if(v.sr+H.length-1>5)throw{g9:'Dim'};H.forEach((_,j)=>SD.L[v.sr+j]=out.map(r=>r[1]['c'+j]))}
    Object.assign(SD.at,{r:0,c:0,top:0,left:0,rows:out,K:H.map((_,j)=>'c'+j),H});SD.scr='atab'}
  /* ================= Bước 10 (09/12/2026): Resid List (SETUP, HDSD tr. 1-29, 6-14, 6-29), CNTRB của χ² GOF (tr. 6-30) ================= */
  st.resid=-1;st.su.lp=false;
  /* phần dư y - f(x) của từng điểm, lưu theo thứ tự dữ liệu (tr. 6-14) */
  function residPred(k,res){const g=n=>{const r=res.find(q=>q[0]===n);return r?r[1]:NaN},a=g('a'),b=g('b'),c=g('c'),d=g('d');
    switch(k){case'lin1':case'med':return x=>a*x+b;case'lin2':return x=>a+b*x;case'log':return x=>a+b*Math.log(x);case'aebx':return x=>a*Math.exp(b*x);case'abx':return x=>a*Math.pow(b,x);case'pwr':return x=>a*Math.pow(x,b);
      case'sin':return x=>a*Math.sin(b*x+c)+d;case'lgst':return x=>c/(1+a*Math.exp(-b*x));
      case'p2':case'p3':case'p4':{const cf=res.filter(q=>/^[a-e]$/.test(q[0])).map(q=>q[1]);return x=>cf.reduce((s,q)=>s*x+q,0)}}return null}
  function residSave(k,res,X,Y){if(!(st.resid>=0))return;const f=residPred(k,res);if(!f)return;const x=X||SD.L[SD.set.x2],y=Y||SD.L[SD.set.y2];SD.L[st.resid]=x.map((v,i)=>y[i]-f(v))}
  {const r0=reg,x0=regX;reg=k=>{const r=r0(k);residSave(k,r);return r};regX=k=>{const r=x0(k);residSave(k,r);return r}}
  /* LinearReg tTest: phần dư theo y = a + bx; khi Save Res trùng Resid List thì chỉ lưu Resid (tr. 6-29) */
  {const c0=FORMS.treg.calc;FORMS.treg.calc=v=>{const r=c0(v);residSave('lin2',r,SD.L[v.l1],SD.L[v.l2]);return r}}
  {const s0=saveRes;saveRes=(v,res)=>{if(SD.fm&&SD.fm.k==='treg'&&st.resid>=0&&v.sr===st.resid)return;s0(v,res)}}
  /* χ² GOF: CNTRB = (O - E)²/E của từng ô, lưu vào list đã chọn */
  Object.assign(FDEF,{cn:2});
  {const r0=FORMS.gof.rows;FORMS.gof.rows=v=>{const R=r0(v),i=R.findIndex(r=>r.k==='df');R.splice(i+1,0,R_('CNTRB','cn','L'));return R};
   const c0=FORMS.gof.calc;FORMS.gof.calc=v=>{const r=c0(v),O=SD.L[v.l1],E=SD.L[v.l2];if(v.cn==null)v.cn=2;const C=O.map((o,i)=>(o-E[i])**2/E[i]);SD.L[v.cn]=C;return r.concat([['CNTRB','List'+(v.cn+1)]])}}
  /* ================= Bước 11 (09/12/2026): RECUR (HDSD tr. 5-23 đến 5-25), TVM (tr. 7-1 đến 7-11) ================= */
  /* ---------- RECUR: ba công thức a, b, c; kiểu aₙ, aₙ₊₁, aₙ₊₂ dùng chung; bảng và đồ thị ---------- */
  const RLET=['a','b','c'],RSUB=['ₙ','ₙ₊₁','ₙ₊₂'];
  RLET.forEach(L=>{TK['r'+L+'0']=[L+'ₙ',' R'+L.toUpperCase()+'0 '];TK['r'+L+'1']=[L+'ₙ₊₁',' R'+L.toUpperCase()+'1 ']});TK.rn=['n',' RN '];
  st.rc={ty:1,f:RLET.map(()=>({t:[],on:true})),row:0,ed:null,bar:0,k0:1,start:1,end:5,init:{a:[0,0],b:[0,0],c:[0,0]},set:{row:0,ed:null},tab:{r:0,c:0,top:0,left:0,rows:[],cols:[]}};
  const RNA={0:['rn','','','','',''],1:['rn','ra0','rb0','rc0','',''],2:['rn','ra0','ra1','rb0','rb1','ncp']},RNA2=['rc0','rc1','','','','ncp'],rna=R=>R.bar===3?RNA2:RNA[R.ty];
  /* chỉ số dưới vẽ bằng phông nhỏ (phông 6×8 không có ₙ₊₁) */
  const RSB={'ₙ':'n','ₙ₊₁':'n+1','ₙ₊₂':'n+2'};
  function rTokW(t){const m=/^([abc])(ₙ(?:₊[12])?)$/.exec(t.d);return m?6+RSB[m[2]].length*4:[...t.d].length*6}
  function rTokD(x,y,t){const m=/^([abc])(ₙ(?:₊[12])?)$/.exec(t.d);if(!m)return txt(x,y,t.d);txt(x,y,m[1]);txt(x+6,y+2,RSB[m[2]],{small:true});return x+rTokW(t)}
  function rLine(x,y,ts,cur){const room=W-x;let w=0,off=0;if(cur!=null){const cw=ts.slice(0,cur).reduce((s,t)=>s+rTokW(t),0);while(cw-ts.slice(0,off).reduce((s,t)=>s+rTokW(t),0)>room-6)off++}
    let cx=x,cpx=null;for(let i=off;i<ts.length;i++){if(i===cur)cpx=cx;if(cx+rTokW(ts[i])>W){if(cur==null)txt(W-6,y,'▸');break}cx=rTokD(cx,y,ts[i])}if(cur!=null)cursorAt(cpx==null?cx:cpx,y)}
  function drawRecur(){const R=st.rc;txt(0,0,'Recursion');
    R.f.forEach((f,i)=>{const y=(i+1)*8,cur=i===R.row;let x=rTokD(0,y,{d:RLET[i]+RSUB[R.ty]});x=txt(x,y,'=',{inv:f.on&&f.t.length>0,clr:true});
      if(cur&&R.ed)rLine(x,y,R.ed.t,R.ed.cur);else{rLine(x,y,f.t,null);if(cur)invR(0,y,W,8)}});
    const FL={rn:'n',ra0:'an',ra1:'an+1',rb0:'bn',rb1:'bn+1',rc0:'cn',rc1:'cn+1',ncp:'▷'};
    if(R.bar==='ty')return fbar(['an','an+1','an+2','','','']);
    if(R.bar)return fbar(rna(R).map(k=>FL[k]||''));
    fbar(['SEL+S','DEL','TYPE','n.an','SET','TABL'])}
  function recurKey(a){const R=st.rc,f=R.f[R.row];
    if(R.bar==='ty'){const t={F1:0,F2:1,F3:2}[a];if(t!==undefined){R.ty=t;R.bar=0}else if(a==='exit')R.bar=0;return}
    if(R.bar){const k=rna(R)[+(/^F(\d)$/.exec(a)||[0,0])[1]-1];
      if(k==='ncp'){R.bar=R.bar===3?1:3;return}if(k){if(!R.ed)R.ed=ED(f.t);edKey(R.ed,k);R.bar=0;return}if(a==='exit'){R.bar=0;return}if(/^F\d$/.test(a))return}
    const commit=()=>{f.t=R.ed.t.slice();if(f.t.length)f.on=true;R.ed=null};
    if(R.ed){if(a==='exe'||a==='up'||a==='down'){commit();R.row=Math.max(0,Math.min(2,R.row+(a==='up'?-1:1)));return}if(a==='exit'||a==='ac'){R.ed=null;return}
      if(a==='F4'){R.bar=1;return}if(/^F\d$/.test(a))commit();else{edKey(R.ed,a==='X'?'rn':a);return}}
    if(a==='up'){R.row=Math.max(0,R.row-1);return}if(a==='down'){R.row=Math.min(2,R.row+1);return}
    if(a==='left'||a==='right'){R.ed=ED(f.t);if(a==='left')R.ed.cur=0;return}
    if(a==='F1'){f.on=!f.on;return}if(a==='F2'){if(f.t.length){pop(['Delete Recursion?','','Yes:[F1]  No:[F6]'],'yn');st.pop.yes=()=>{f.t=[];f.on=true}}return}
    if(a==='F3'){R.bar='ty';return}if(a==='F4'){R.bar=1;return}if(a==='F5'){R.set.row=0;R.set.ed=null;st.app='rset';return}
    if(a==='F6'){recurTable();return}
    if(a==='exit'||a==='quit'){st.app='menu';return}
    if(a==='X'||tok(a)){R.ed=ED();edKey(R.ed,a==='X'?'rn':a)}}
  /* SET (tr. 5-24): Start, End của n; số hạng đầu a0 hoặc a1 (F1, F2) */
  function rsetRows(){const R=st.rc,rows=[['Start','start'],['End','end']];if(R.ty>0)RLET.forEach((L,i)=>{if(!R.f[i].t.length)return;for(let j=0;j<R.ty;j++)rows.push([L+(R.k0+j),L+j])});return rows}
  function rsetVal(k){const R=st.rc;if(k==='start'||k==='end')return R[k];if(k[1]==='s')return R.str[k[0]];return R.init[k[0]][+k[1]]}
  function drawRset(){const R=st.rc,S_=R.set,rows=rsetRows();txt(0,0,'Table Setting');txt(0,8,'n');
    const tp=Math.max(0,S_.row-4);rows.forEach(([l,k],i)=>{const y=(i-tp+2)*8;if(i<tp||y>48)return;txt(0,y,l);const x=txt(36,y,':');if(i===S_.row&&S_.ed){const s=edStr(S_.ed);txt(x,y,s.slice(-14));cursorAt(x+Math.min(s.length,13)*6,y)}else{txt(x,y,fmtN(rsetVal(k),13));if(i===S_.row)invR(x,y,W-x,8)}});
    fbar(R.ty>0?['a0','a1','','','','']:['','','','','',''])}
  function rsetKey(a){const R=st.rc,S_=R.set,rows=rsetRows(),k=rows[S_.row][1];
    if(numEdKey(S_,a,v=>{if(k==='start'||k==='end'){if(!Number.isInteger(v)||v<0||v>999)throw{g9:'Range'};R[k]=v}else if(k[1]==='s')R.str[k[0]]=v;else R.init[k[0]][+k[1]]=v},rows.length-1))return;
    if(a==='up')S_.row=Math.max(0,S_.row-1);else if(a==='down')S_.row=Math.min(rows.length-1,S_.row+1);
    else if(R.ty>0&&(a==='F1'||a==='F2'))R.k0=a==='F1'?0:1;else if(a==='exit'||a==='exe'||a==='quit')st.app='recur'}
  /* bảng số (tr. 5-24): tính các dãy cùng lúc từ số hạng đầu đến End */
  function recurTable(){const R=st.rc,idx=R.f.map((f,i)=>i).filter(i=>R.f[i].on&&R.f[i].t.length);if(!idx.length){pop(['No Function','','Press:[EXIT]'],'err');return}
    if(R.end<R.start||R.end-R.start>998||(R.ty>0&&R.start<R.k0)){pop([ERRS.Range,'','Press:[EXIT]'],'err');return}
    withMath(()=>{try{const code=R.f.map(f=>f.t.length?compile(TOM(f.t)):null),sc=scope(),seq=RLET.map(()=>[]);const n0=R.ty===0?R.start:R.k0;
        const put=(n)=>{RLET.forEach((L,i)=>{const s=seq[i];sc['R'+L.toUpperCase()+'0']=s[n];sc['R'+L.toUpperCase()+'1']=s[n+1]})};
        if(R.ty>0)RLET.forEach((L,i)=>{for(let j=0;j<R.ty;j++)seq[i][R.k0+j]=R.init[L][j]});
        for(let n=n0;n<=R.end;n++){sc.RN=n;
          if(R.ty===0){code.forEach((c,i)=>{if(c)seq[i][n]=num(c.evaluate(sc))});continue}
          const m=n+R.ty;if(m>R.end)continue;put(n);const nx=code.map((c,i)=>c?num(c.evaluate(sc)):NaN);nx.forEach((v,i)=>seq[i][m]=v)}
        const rows=[];for(let n=R.start;n<=R.end;n++)rows.push([String(n),Object.fromEntries(idx.map(i=>[i,seq[i][n]]))]);
        Object.assign(R.tab,{r:0,c:0,top:0,left:0,rows,cols:idx,ex:null});st.app='rtab';recurExact(R,idx,n0)}catch(e){pop([ERRS[e&&e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()})}
  /* Nối RECUR với lõi tính đúng (10/12/2026): công thức hữu tỉ (chỉ + − × ÷, lũy thừa nguyên, số trong bộ nhớ A–Z) thì tính lại cả dãy bằng phân số BigInt
     (mod/loi-manh.js, nạp khi cần). Ô trong bảng lấy giá trị làm tròn đúng từ phân số, không còn sai số dồn của số thực (dãy hỗn loạn, triệt tiêu);
     dòng dưới hiện phân số đúng khi vừa 21 ký tự. Công thức có sin, ln, √… thì giữ cách tính số thực như máy thật. Đây là phần thêm của ứng dụng, máy thật không có. */
  let lmP=null;const needLM=()=>window.LOI_MANH&&window.LOI_MANH.soHoc?Promise.resolve(window.LOI_MANH):(lmP=lmP||new Promise((ok,no)=>{const s=document.createElement('script');s.src='mod/loi-manh.js';s.onload=()=>window.LOI_MANH&&window.LOI_MANH.soHoc?ok(window.LOI_MANH):no(new Error('loi-manh'));s.onerror=()=>{lmP=null;no(new Error('loi-manh'))};document.head.appendChild(s)}));
  let SHQ=null;
  const qNum=(L,q)=>{if(q.tu===0n)return 0;const am=q.tu<0n,t=am?-q.tu:q.tu,d=q.mau;const k=20-(t.toString().length-d.toString().length);const v=k>=0?t*10n**BigInt(k)/d:t/(d*10n**BigInt(-k));const r=parseFloat(v.toString()+'e'+(-k));return am?-r:r};
  function recurExact(R,idx,n0){const T_=R.tab;needLM().then(LM=>{if(T_!==R.tab||st.app!=='rtab')return;const L=SHQ||(SHQ=LM.soHoc(window.math));
      const BIEN=['RA0','RA1','RB0','RB1','RC0','RC1','RN'],mem=Object.keys(st.vars).filter(k=>/^[A-Z]$/.test(k)&&typeof st.vars[k]==='number'&&isFinite(st.vars[k]));
      const ten=BIEN.concat(mem),memQ=mem.map(k=>L.Q.tu(String(st.vars[k])));
      const code=R.f.map((f,i)=>f.t.length&&idx.includes(i)?L.bienDichQ(TOM(f.t),ten):null);if(!idx.every(i=>code[i]&&code[i].hopLe))return;
      const seq=RLET.map(()=>[]),t0=Date.now();
      if(R.ty>0)for(const i of idx){const L_=RLET[i];for(let j=0;j<R.ty;j++)seq[i][R.k0+j]=L.Q.tu(String(R.init[L_][j]))}
      const env=n=>{const g=(i,o)=>seq[i]&&seq[i][n+o]!==undefined?seq[i][n+o]:L.Q.tu(0);return[g(0,0),g(0,1),g(1,0),g(1,1),g(2,0),g(2,1),L.Q.tu(n)].concat(memQ)};
      /* phân số phình quá lớn (vd. dãy hỗn loạn hệ số thập phân) hoặc quá 3 giây thì dừng: các số hạng đã tính đúng vẫn được dùng, phần sau giữ số thực */
      for(let n=n0;n<=R.end;n++){if(Date.now()-t0>3000)break;
        if(R.ty===0){const v=idx.map(i=>code[i](...env(n)));if(v.some(q=>!q))break;idx.forEach((i,j)=>seq[i][n]=v[j]);continue}
        const m=n+R.ty;if(m>R.end)continue;const e=env(n),nx=idx.map(i=>code[i](...e));if(nx.some(v=>!v))break;
        if(nx.some(v=>v.tu.toString().length+v.mau.toString().length>20000))break;idx.forEach((i,j)=>seq[i][m]=nx[j])}
      const ex={};T_.rows.forEach(r=>{const n=+r[0];idx.forEach(i=>{const q=seq[i][n];if(!q)return;r[1][i]=qNum(L,q);const s=L.Q.chuoi(q);if(s.length<=21)(ex[n]=ex[n]||{})[i]=s})});
      T_.ex=ex;draw()}).catch(()=>{})}
  function drawRtab(){const T_=st.rc.tab,R=T_.rows;
    drawGrid(T_,{nr:R.length,nc:T_.cols.length,vc:Math.min(3,T_.cols.length),vr:5,iw:17,cw:36,y0:8,hdr:c=>[(T_.cols[c]>2?'Σ':'')+RLET[T_.cols[c]%3]+'n'],hsm:true,get:(r,c)=>R[r][1][T_.cols[c]],idx:r=>R[r][0]});
    txt(0,0,'n',{small:true});{const ex=T_.ex&&T_.ex[R[T_.r][0]],q=ex&&ex[T_.cols[T_.c]];if(q&&(q.includes('/')||q.replace('-','').length>10))txt(W-[...q].length*6,48,q);else gBottom(T_,R[T_.r][1][T_.cols[T_.c]])}fbar(['FORM','','','','G·CON','G·PLT'])}
  function rtabKey(a){const T_=st.rc.tab,n=T_.rows.length;
    if(a==='up')T_.r=Math.max(0,T_.r-1);else if(a==='down')T_.r=Math.min(n-1,T_.r+1);else if(a==='left')T_.c=Math.max(0,T_.c-1);else if(a==='right')T_.c=Math.min(T_.cols.length-1,T_.c+1);
    else if(a==='F5'||a==='F6'){const c=T_.cols[T_.c],pts=T_.rows.map(r=>[+r[0],r[1][c]]).filter(p=>isFinite(p[1]));pts.mode=a==='F6'?'plot':'con';st.app='gview';Object.assign(st.gv,{pts,back:'rtab',trace:null,zm:0})}
    else if(a==='F1'||a==='exit'||a==='ac')st.app='recur'}
  /* ---------- TVM (tr. 7-1 đến 7-11): SMPL, CMPD, CASH, AMT, CNVT, COST, DAYS ---------- */
  st.fin={n:0,ip:0,pv:0,pmt:0,fv:0,py:12,cy:12,pm1:1,pm2:1,csh:0,cst:0,sel:0,mrg:0,d1:{m:1,d:1,y:2026},d2:{m:1,d:1,y:2026},dd:0,cn:0,cip:0,sn:0,sip:0,spv:0};
  st.pay='END';st.dmode='365';
  const FIN=st.fin,TV={scr:'top',pg:0,k:null,row:0,top:0,ed:null,res:null,rt:0,dt:null};st.tvm=TV;
  const TVF={
    SMPL:{t:'Simple Interest',rows:[['n','sn'],['I%','sip'],['PV','spv']],bar:['SI','SFV','','','','']},
    CMPD:{t:'Compound Interest',rows:[['n','n'],['I%','ip'],['PV','pv'],['PMT','pmt'],['FV','fv'],['P/Y','py'],['C/Y','cy']],bar:['n','I%','PV','PMT','FV','AMT']},
    CASH:{t:'Cash Flow',rows:[['I%','cip'],['Csh','csh','L']],bar:['NPV','IRR','PBP','NFV','','']},
    AMT:{t:'Amortization',rows:[['PM1','pm1'],['PM2','pm2'],['n','n'],['I%','ip'],['PV','pv'],['PMT','pmt'],['FV','fv'],['P/Y','py'],['C/Y','cy']],bar:['BAL','INT','PRN','ΣINT','ΣPRN','CMPD']},
    CNVT:{t:'Conversion',rows:[['n','cn'],['I%','cnip']],bar:['▶EFF','▶APR','','','','']},
    COST:{t:'Cost/Sel/Margin',rows:[['Cst','cst'],['Sel','sel'],['Mrg','mrg']],bar:['COST','SEL','MRG','','','']},
    DAYS:{t:'Days Calculation',rows:[['d1','d1','D'],['d2','d2','D'],['D','dd']],bar:['PRD','d1+D','d1-D','','','']}};
  FIN.cnip=0;
  const TOPB=[['SMPL','CMPD','CASH','AMT','CNVT','▷'],['COST','DAYS','DEPR','BOND','','▷']];
  /* lãi suất kỳ trả góp từ I% danh nghĩa (tr. 7-3, 7-8) */
  const iEff=()=>{const py=FIN.py,cy=FIN.cy;if(!(py>0&&cy>0))throw{g9:'Ma'};return Math.pow(1+FIN.ip/(100*cy),cy/py)-1};
  const iToPct=i=>(Math.pow(1+i,FIN.py/FIN.cy)-1)*FIN.cy*100;
  function cmpdF(i){const S=st.pay==='BGN'?1:0,n=FIN.n;if(i===0)return FIN.pv+n*FIN.pmt+FIN.fv;const b=Math.pow(1+i,-n),al=(1+i*S)*(1-b)/i;return FIN.pv+al*FIN.pmt+b*FIN.fv}
  function cmpdSolve(k){const S=st.pay==='BGN'?1:0;
    if(k==='ip'){let lo=-0.999999,hi=10,flo=cmpdF(lo),fhi=cmpdF(hi);if(!(flo*fhi<0)){let x=0.01;for(let t=0;t<100;t++){const f=cmpdF(x),d=(cmpdF(x+1e-7)-f)/1e-7;if(!d)break;const nx=x-f/d;if(Math.abs(nx-x)<1e-14){x=nx;break}x=nx}if(!isFinite(x)||Math.abs(cmpdF(x))>1e-6*(Math.abs(FIN.pv)+Math.abs(FIN.fv)+1))throw{g9:'Ma'};return iToPct(x)}
      for(let t=0;t<300;t++){const m=(lo+hi)/2,fm=cmpdF(m);if(fm*flo<=0){hi=m;fhi=fm}else{lo=m;flo=fm}}return iToPct((lo+hi)/2)}
    const i=iEff(),n=FIN.n;
    if(i===0){if(k==='pv')return-(n*FIN.pmt+FIN.fv);if(k==='fv')return-(n*FIN.pmt+FIN.pv);if(k==='pmt'){if(!n)throw{g9:'Ma'};return-(FIN.pv+FIN.fv)/n}if(!FIN.pmt)throw{g9:'Ma'};return-(FIN.pv+FIN.fv)/FIN.pmt}
    const b=Math.pow(1+i,-n),al=(1+i*S)*(1-b)/i;
    if(k==='pv')return-(al*FIN.pmt+b*FIN.fv);if(k==='fv')return-(FIN.pv+al*FIN.pmt)/b;if(k==='pmt')return-(FIN.pv+b*FIN.fv)/al;
    const u=((1+i*S)*FIN.pmt-FIN.fv*i)/((1+i*S)*FIN.pmt+FIN.pv*i);if(!(u>0))throw{g9:'Ma'};return Math.log(u)/Math.log(1+i)}
  /* dư nợ theo từng kỳ (tr. 7-8): BAL0 = PV; kỳ đầu trả đầu kỳ thì INT1 = 0 */
  function amtRun(){const i=iEff(),pm1=FIN.pm1,pm2=FIN.pm2;if(!(Number.isInteger(pm1)&&Number.isInteger(pm2)&&pm1>=1&&pm2>=pm1&&pm2<=Math.max(1,FIN.n)))throw{g9:'Ma'};
    const sg=FIN.pmt<0?-1:1,bgn=st.pay==='BGN';let bal=FIN.pv,sI=0,sP=0,I1=0,P1=0;
    for(let k=1;k<=pm2;k++){const it=bgn&&k===1?0:sg*Math.abs(bal*i),pr=bgn&&k===1?FIN.pmt:FIN.pmt+bal*i;bal=bal+pr;if(k===pm1){I1=it;P1=pr}if(k>=pm1){sI+=it;sP+=pr}}
    return{BAL:bal,INT:I1,PRN:P1,SINT:sI,SPRN:sP}}
  function npvN(cf,i,n){let s=0;for(let k=0;k<=n;k++)s+=cf[k]/Math.pow(1+i,k);return s}
  /* ngày (tr. 7-10, 7-11): 365 ngày theo lịch; 360 ngày theo quy tắc ngày 31 */
  const dOK=D=>{const t=new Date(Date.UTC(D.y,D.m-1,D.d));return D.y>=1901&&D.y<=2099&&t.getUTCMonth()===D.m-1&&t.getUTCDate()===D.d};
  const dNum=D=>Date.UTC(D.y,D.m-1,D.d)/864e5;
  const dStr=D=>String(D.m).padStart(2,'0')+'/'+String(D.d).padStart(2,'0')+'/'+D.y;
  function dDiff(a,b){if(!dOK(a)||!dOK(b))throw{g9:'Ma'};if(st.dmode==='365')return dNum(b)-dNum(a);
    let d1=a.d,d2=b.d,m2=b.m,y2=b.y;if(d1===31)d1=30;if(d2===31&&d1!==30){d2=1;m2++;if(m2>12){m2=1;y2++}}return(y2-a.y)*360+(m2-a.m)*30+(d2-d1)}
  function tvmCalc(K,a){const F=FIN,i=+(/^F(\d)$/.exec(a)||[0,0])[1];
    if(K==='SMPL'){if(i>2)return null;const d=st.dmode==='365'?365:360,s1=F.sn/d*F.spv*F.sip/100;return i===1?[['SI',-s1]]:[['SFV',-(F.spv+s1)]]}
    if(K==='CMPD'){if(i===6)return'AMT';const k=[null,'n','ip','pv','pmt','fv'][i];if(!k)return null;const v=cmpdSolve(k);if(!isFinite(v))throw{g9:'Ma'};F[k]=v;return[[['n','I%','PV','PMT','FV'][i-1],v]]}
    if(K==='CASH'){if(i>4)return null;const cf=SD.L[F.csh];if(cf.length<2)throw{g9:'Ma'};const r=F.cip/100,n=cf.length-1;
      if(i===1)return[['NPV',npvN(cf,r,n)]];if(i===4)return[['NFV',npvN(cf,r,n)*Math.pow(1+r,n)]];
      if(i===2){let lo=-0.99,hi=10;const f=x=>npvN(cf,x,n);if(f(lo)*f(hi)>0)throw{g9:'Ma'};for(let t=0;t<300;t++){const m=(lo+hi)/2;if(f(m)*f(lo)<=0)hi=m;else lo=m}return[['IRR',(lo+hi)/2*100]]}
      if(cf[0]>0)return[['PBP',0]];for(let k=0;k<n;k++){const a0=npvN(cf,r,k),a1=npvN(cf,r,k+1);if(a0<0&&a1>=0)return[['PBP',k-a0/(a1-a0)]]}throw{g9:'Ma'}}
    if(K==='AMT'){if(i===6)return'CMPD';const A=amtRun();return[[null,['BAL',A.BAL],['INT',A.INT],['PRN',A.PRN],['ΣINT',A.SINT],['ΣPRN',A.SPRN]][i]]}
    if(K==='CNVT'){if(i>2)return null;const n=F.cn;if(!(n>0))throw{g9:'Ma'};if(i===1)return[['EFF',(Math.pow(1+F.cnip/100/n,n)-1)*100]];return[['APR',(Math.pow(1+F.cnip/100,1/n)-1)*n*100]]}
    if(K==='COST'){if(i>3)return null;if(i===1){F.cst=F.sel*(1-F.mrg/100);return[['Cst',F.cst]]}if(i===2){if(F.mrg===100)throw{g9:'Ma'};F.sel=F.cst/(1-F.mrg/100);return[['Sel',F.sel]]}if(!F.sel)throw{g9:'Ma'};F.mrg=(1-F.cst/F.sel)*100;return[['Mrg',F.mrg]]}
    if(K==='DAYS'){if(i>3)return null;if(i===1){F.dd=dDiff(F.d1,F.d2);return[['PRD',F.dd]]}if(st.dmode==='360'||!Number.isInteger(F.dd)||!dOK(F.d1))throw{g9:'Ma'};
      const t=new Date((dNum(F.d1)+(i===2?F.dd:-F.dd))*864e5),D={m:t.getUTCMonth()+1,d:t.getUTCDate(),y:t.getUTCFullYear()};if(!dOK(D))throw{g9:'Ma'};return[[i===2?'d1+D':'d1-D',dStr(D)]]}
    return null}
  function drawTvm(){const T_=st.tvm;
    if(T_.scr==='top'){txt(0,0,T_.pg?'Financial 2':'Financial 1');(T_.pg?['COST :Cost/Sel/Margin','DAYS :Days Calc','DEPR :Depreciation','BOND :Bond Calc']:['SMPL :Simple Int','CMPD :Compound Int','CASH :Cash Flow','AMT  :Amortization','CNVT :Conversion']).forEach((s,i)=>txt(0,(i+1)*8,s));return fbar(TOPB[T_.pg])}
    const D=TVF[T_.k];
    if(T_.scr==='res'){const rows=T_.res.map(([l,v])=>[l,v]);txt(0,0,D.t);rows.forEach(([l,v],i)=>{const y=(i+2)*8,s=typeof v==='string'?v:fmt(v);txt(0,y,l+'=');txt(W-[...s].length*6,y+8,s)});return fbar(['REPT',T_.k==='CMPD'?'AMT':T_.k==='AMT'?'CMPD':'','','','',''])}
    const R=D.rows,vis=6;if(T_.row<T_.top)T_.top=T_.row;if(T_.row>=T_.top+vis)T_.top=T_.row-vis+1;txt(0,0,D.t);
    for(let j=0;j<vis;j++){const r=R[T_.top+j];if(!r)break;const y=(j+1)*8,cur=T_.top+j===T_.row;txt(0,y,r[0]);const x=txt(24,y,'=');
      if(cur&&T_.ed){const s=edStr(T_.ed),c=edCur(T_.ed),off=Math.max(0,c-15);txt(x,y,s.slice(off,off+16));cursorAt(x+(c-off)*6,y)}
      else{const v=FIN[r[1]];txt(x,y,r[2]==='L'?'List'+(v+1):r[2]==='D'?dStr(v):fmtN(v,16));if(cur)invR(0,y,W,8)}}
    if(T_.dt){const Q=T_.dt;fill(14,10,100,36,0);rect(14,10,100,36);['Month','Day','Year'].forEach((l,i)=>{const y=13+i*10;txt(18,y,l);const x=txt(54,y,':');if(i===Q.row&&Q.ed){const s=edStr(Q.ed);txt(x,y,s.slice(-6));cursorAt(x+Math.min(s.length,6)*6,y)}else txt(x,y,String(Q.v[['m','d','y'][i]]))});return fbar(['','','','','',''])}
    fbar(D.bar)}
  function tvmKey(a){const T_=st.tvm;
    if(T_.scr==='top'){const i=+(/^F(\d)$/.exec(a)||[0,0])[1];if(i===6){T_.pg^=1;return}if(i){const k=TOPB[T_.pg][i-1];if(TVF[k]){Object.assign(T_,{k,scr:'form',row:0,top:0,ed:null});return}if(k)NA(k);return}if(a==='exit'||a==='quit')st.app='menu';return}
    if(T_.scr==='res'){if(a==='F1'||a==='exit'||a==='exe'){T_.scr='form';return}if(a==='F2'&&(T_.k==='CMPD'||T_.k==='AMT')){T_.k=T_.k==='CMPD'?'AMT':'CMPD';T_.scr='form';T_.row=0;T_.top=0}return}
    const D=TVF[T_.k],r=D.rows[T_.row];
    if(T_.dt){const Q=T_.dt,w0=Q.row,e0=!!Q.ed;if(numEdKey(Q,a,v=>{Q.v[['m','d','y'][Q.row]]=v},2)){if(e0&&w0===2&&!Q.ed&&a==='exe'){if(!dOK(Q.v))pop(['Ma ERROR','','Press:[EXIT]'],'err');else FIN[Q.k]=Object.assign({},Q.v);T_.dt=null}return}
      if(a==='up')Q.row=Math.max(0,Q.row-1);else if(a==='down')Q.row=Math.min(2,Q.row+1);else if(a==='exit')T_.dt=null;else if(a==='exe'&&Q.row<2)Q.row++;else if(a==='exe'&&Q.row===2){if(dOK(Q.v)){FIN[Q.k]=Object.assign({},Q.v);T_.dt=null}else pop(['Ma ERROR','','Press:[EXIT]'],'err')}return}
    if(r[2]==='D'&&!T_.ed&&/^d\d$/.test(a)){T_.dt={k:r[1],row:0,ed:null,v:Object.assign({},FIN[r[1]])};numEdKey(T_.dt,a,()=>{},2);return}
    if(r[2]==='L'){const d=/^d(\d)$/.exec(a);if(d){lqOpen(d[1],n=>{FIN.csh=n});return}}
    else if(r[2]!=='D'&&numEdKey(T_,a,v=>{FIN[r[1]]=v},D.rows.length-1))return;
    if(a==='up'){T_.row=Math.max(0,T_.row-1);return}if(a==='down'){T_.row=Math.min(D.rows.length-1,T_.row+1);return}
    if(a==='exit'||a==='quit'){T_.scr='top';return}
    if(/^F\d$/.test(a)){try{const res=tvmCalc(T_.k,a);if(res==='CMPD'||res==='AMT'){Object.assign(T_,{k:res,row:0,top:0,ed:null});return}if(res){T_.res=res;T_.scr='res'}}catch(e){pop([ERRS[e&&e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}}}
  APPS[7]=['RECUR','recur'];APPS[11]=['TVM','tvm'];
  /* ================= Bước 12 (09/12/2026): TVM DEPR, BOND, GRPH (HDSD tr. 7-1, 7-2, 7-12 đến 7-15) ================= */
  st.pyr='Annu';
  Object.assign(FIN,{dn:5,dip:0,dpv:0,dfv:0,dj:1,dy1:12,brdv:100,bcpn:0,bprc:0,byld:0,bd1:{m:1,d:1,y:2026},bd2:{m:1,d:1,y:2031}});
  TVF.DEPR={t:'Depreciation',rows:[['n','dn'],['I%','dip'],['PV','dpv'],['FV','dfv'],['j','dj'],['Y-1','dy1']],bar:['SL','FP','SYD','DB','','']};
  TVF.BOND={t:'Bond Calculation',rows:[['d1','bd1','D'],['d2','bd2','D'],['RDV','brdv'],['CPN','bcpn'],['PRC','bprc'],['YLD','byld']],bar:['PRC','YLD','','','','']};
  /* khấu hao từng năm (tr. 7-12, 7-13); năm n+1 chỉ có khi Y-1 khác 12 */
  function deprTab(m){const F=FIN,n=F.dn,y=F.dy1,I=F.dip,PV=F.dpv,FV=F.dfv;if(!(Number.isInteger(n)&&n>=1&&n<=999&&y>=1&&y<=12&&Number.isInteger(y)))throw{g9:'Ma'};
    const last=y===12?n:n+1,out=[];let rdv=PV-FV;
    if(m==='SL'){const b=(PV-FV)/n;for(let j=1;j<=last;j++){const d=j===1?b*y/12:j===n+1?b*(12-y)/12:b;rdv-=d;out.push([d,rdv])}}
    else if(m==='FP'||m==='DB'){const r=m==='FP'?I/100:I/(100*n);for(let j=1;j<=last;j++){const d=j===1?PV*r*y/12:j===n+1?rdv:(rdv+FV)*r;rdv=j===n+1?0:rdv-d;out.push([d,rdv])}}
    else{const Z=n*(n+1)/2,np=n-y/12,ip=Math.floor(np),fp=np-ip,Zp=(ip+1)*(ip+2*fp)/2,s1=n/Z*y/12*(PV-FV);
      for(let j=1;j<=last;j++){const d=j===1?s1:j===n+1?(np-(n+1)+2)/Zp*(PV-FV-s1)*(12-y)/12:(np-j+2)/Zp*(PV-FV-s1);rdv-=d;out.push([d,rdv])}}
    const z=Math.abs(PV)*1e-10;return out.map(r=>r.map(v=>Math.abs(v)<z?0:v))}
  /* trái phiếu (tr. 7-14, 7-15): ngày trả lãi tính lùi từ ngày đáo hạn d2 */
  function addMon(D,k){let m=D.m-1+k,y=D.y+Math.floor(m/12);m=((m%12)+12)%12;const dim=new Date(Date.UTC(y,m+1,0)).getUTCDate();return{m:m+1,d:Math.min(D.d,dim),y}}
  function bondMemo(){const F=FIN,M=st.pyr==='Semi'?2:1,d1=F.bd1,d2=F.bd2;if(!dOK(d1)||!dOK(d2)||dNum(d2)<=dNum(d1))throw{g9:'Ma'};
    let N=0,nx=d2;for(let k=1;;k++){const c=addMon(d2,-k*12/M);N++;if(dNum(c)<=dNum(d1)){const pv=c;const A=dDiff(pv,d1),D=st.dmode==='360'?360/M:dDiff(pv,nx);return{PRD:dDiff(d1,d2),N,A,B:D-A,D,M}}nx=c;if(k>2000)throw{g9:'Ma'}}}
  function bondPrc(y){const F=FIN,m=bondMemo(),{N,A,B,D,M}=m,c=F.bcpn/M,r=y/100/M,ai=A/D*c;let p;
    if(N<=1)p=-(F.brdv+c)/(1+B/D*r)+ai;else{p=-F.brdv/Math.pow(1+r,N-1+B/D);for(let k=1;k<=N;k++)p-=c/Math.pow(1+r,k-1+B/D);p+=ai}
    return{PRC:p,INT:-ai,CST:p-ai,m}}
  {const c0=tvmCalc;tvmCalc=(K,a)=>{const F=FIN,i=+(/^F(\d)$/.exec(a)||[0,0])[1];
    if(K==='DEPR'){const m=[null,'SL','FP','SYD','DB'][i];if(!m)return null;
      const T=deprTab(m),j=F.dj;if(!(Number.isInteger(j)&&j>=1&&j<=T.length))throw{g9:'Ma'};st.tvm.dm=m;st.tvm.dtab=T;return[[m,T[j-1][0]],['RDV',T[j-1][1]]]}
    if(K==='BOND'){if(i===1){const r=bondPrc(F.byld);F.bprc=r.PRC;st.tvm.memo=r.m;return[['PRC',r.PRC],['INT',r.INT],['CST',r.CST]]}
      if(i===2){const f=y=>bondPrc(y).PRC-F.bprc;let lo=-99,hi=1000;if(f(lo)*f(hi)>0)throw{g9:'Ma'};for(let t=0;t<300;t++){const m=(lo+hi)/2;if(f(m)*f(lo)<=0)hi=m;else lo=m}F.byld=(lo+hi)/2;st.tvm.memo=bondMemo();return[['YLD',F.byld]]}return null}
    return c0(K,a)}}
  /* ---------- GRPH: sơ đồ dòng tiền dạng cột (hình dạng máy thật chưa xác minh) ---------- */
  function tvmBars(){const T_=st.tvm,F=FIN,K=T_.k;
    if(K==='SMPL'){const d=st.dmode==='365'?365:360,si=F.sn/d*F.spv*F.sip/100;return{b:[[0,F.spv],[1,-(F.spv+si)]],tr:[['PV',F.spv],['SI',-si],['SFV',-(F.spv+si)]].map(q=>[q])}}
    if(K==='CMPD'){const n=Math.min(Math.round(F.n),400),S=st.pay==='BGN'?0:1,b=[[0,F.pv]];for(let k=0;k<n;k++)b.push([k+S,F.pmt]);b.push([n,F.fv]);return{b,tr:[[['PV',F.pv]],[['PMT',F.pmt]],[['FV',F.fv]]]}}
    if(K==='CASH'){const cf=SD.L[F.csh];return{b:cf.map((v,k)=>[k,v]),tr:cf.map((v,k)=>[['CF'+k,v]])}}
    if(K==='AMT'){const i=iEff(),bgn=st.pay==='BGN',sg=F.pmt<0?-1:1,n=Math.min(Math.round(F.n),400);let bal=F.pv;const b=[],tr=[];
      for(let k=1;k<=n;k++){const it=bgn&&k===1?0:sg*Math.abs(bal*i),pr=bgn&&k===1?F.pmt:F.pmt+bal*i;bal+=pr;b.push([k,pr]);tr.push([['n',k],['INT',it],['PRN',pr]])}return{b,tr}}
    if(K==='DEPR'){const T=T_.dtab||[];return{b:T.map((r,k)=>[k+1,r[0]]),tr:T.map((r,k)=>[['j',k+1],[T_.dm,r[0]],['RDV',r[1]]])}}
    if(K==='BOND'){const m=T_.memo||bondMemo(),c=F.bcpn/m.M,b=[[0,F.bprc]];for(let k=1;k<=m.N;k++)b.push([k,c+(k===m.N?F.brdv:0)]);return{b,tr:[[['PRC',F.bprc]],[['CPN',c]],[['RDV',F.brdv]]]}}
    return null}
  function drawTgr(){const G=st.tvm.gr,b=G.b,xs=b.map(q=>q[0]),x0=Math.min(...xs),x1=Math.max(...xs),m=Math.max(1e-300,...b.map(q=>Math.abs(q[1]))),y0=28;
    for(let x=0;x<W;x++)px(x,y0);const sx=v=>4+Math.round((v-x0)/((x1-x0)||1)*118);
    b.forEach(([x,v])=>{const p=sx(x),h=Math.round(Math.abs(v)/m*24);if(!h)return;const ys=v>0?y0-h:y0,ye=v>0?y0:y0+h;for(let y=ys;y<=ye;y++)px(p,y);if(v>0){px(p-1,ys+1);px(p+1,ys+1)}else{px(p-1,ye-1);px(p+1,ye-1)}});
    if(G.ti!=null){const L=G.tr[G.ti];fill(0,48,W,8,0);let x=0;L.forEach(([l,v])=>{x=txt(x,48,l+'='+fmtN(v,L.length>1?7:14))+4})}}
  {const d0=drawTvm;drawTvm=()=>{const T_=st.tvm;
    if(T_.scr==='gr')return drawTgr();
    if(T_.scr==='tab'){const R=T_.dtab,V=T_.tv;drawGrid(V,{nr:R.length,nc:2,vc:2,vr:5,iw:17,cw:54,y0:8,hdr:c=>[[T_.dm,'RDV'][c]],hsm:true,get:(r,c)=>R[r][c],idx:r=>String(r+1)});gBottom(V,R[V.r][V.c]);return}
    if(T_.scr==='memo'){const m=T_.memo;txt(0,0,'Bond Calc Memo');[['PRD',m.PRD],['N',m.N],['A',m.A],['B',m.B],['D',m.D]].forEach(([l,v],i)=>{txt(0,(i+1)*8,l);txt(30,(i+1)*8,'='+fmt(v))});return}
    if(T_.scr==='res'){txt(0,0,TVF[T_.k].t);T_.res.forEach(([l,v],i)=>{const y=(i+1)*8+(T_.res.length>1?0:8),s_=typeof v==='string'?v:fmtN(v,T_.res.length>1?16:20);if(T_.res.length>1){txt(0,y,l);txt(W-[...s_].length*6,y,s_)}else{txt(0,y,l+'=');txt(W-[...s_].length*6,y+8,s_)}});
      fbar(T_.k==='DEPR'?['REPT','TABL','','','','GRPH']:T_.k==='BOND'?['REPT','MEMO','','','','GRPH']:['REPT',T_.k==='CMPD'?'AMT':T_.k==='AMT'?'CMPD':'','','','',['SMPL','CMPD','CASH','AMT'].includes(T_.k)?'GRPH':''])}
    else{d0();if(T_.scr==='form'&&T_.sub==='FP'){fill(0,56,W,8,0);fbar(['FP','I%','','','',''])}}}}
  {const k0=tvmKey;tvmKey=a=>{const T_=st.tvm,F=FIN;
    if(T_.scr==='gr'){if(a==='F1'||a==='trace'){T_.gr.ti=T_.gr.ti==null?0:T_.gr.ti;return}if(T_.gr.ti!=null&&(a==='right'||a==='left')){const n=T_.gr.tr.length;T_.gr.ti=(T_.gr.ti+(a==='right'?1:n-1))%n;return}
      if(a==='exit'||a==='ac'){if(T_.gr.ti!=null&&a==='exit'){T_.gr.ti=null;return}T_.scr='form'}return}
    if(T_.scr==='tab'){const V=T_.tv;if(a==='up')V.r=Math.max(0,V.r-1);else if(a==='down')V.r=Math.min(T_.dtab.length-1,V.r+1);else if(a==='left')V.c=0;else if(a==='right')V.c=1;else if(a==='exit'||a==='F1')T_.scr='res';return}
    if(T_.scr==='memo'){if(a==='exit'||a==='exe'||a==='F1')T_.scr='res';return}
    if(T_.scr==='res'&&a==='F6'){try{const g=tvmBars();if(g&&g.b.length){T_.gr=Object.assign(g,{ti:null});T_.scr='gr'}}catch(e){pop([ERRS[e&&e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}return}
    if(T_.scr==='res'&&a==='F2'&&T_.k==='DEPR'){T_.tv={r:Math.max(0,F.dj-1),c:0,top:0,left:0};T_.scr='tab';return}
    if(T_.scr==='res'&&a==='F2'&&T_.k==='BOND'){if(T_.memo)T_.scr='memo';return}
    if(T_.scr==='form'&&T_.sub==='FP'){T_.sub=null;if(a==='F1'){k0('F2');return}if(a==='F2'){const r=FIN.dpv>0&&FIN.dfv>0&&FIN.dn>0?(1-Math.pow(FIN.dfv/FIN.dpv,1/FIN.dn))*100:NaN;if(!isFinite(r)){pop(['Ma ERROR','','Press:[EXIT]'],'err');return}FIN.dip=r;T_.res=[['I%',r]];T_.scr='res';return}return}
    if(T_.scr==='form'&&T_.k==='DEPR'&&a==='F2'){T_.sub='FP';return}
    k0(a)}}
  TOPB[1]=['COST','DAYS','DEPR','BOND','','▷'];
  /* ================= Bước 13 (09/12/2026): PRGM (HDSD chương 8, tr. 8-1 đến 8-20) ================= */
  APPS[10]=['PRGM','prgm'];/* 10/12/2026: ô DIST ở menu chính vào thẳng menu DIST của STAT (NORM, t, CHI, F, BINM, POISN, GEO, H.GEO); giao diện riêng của ứng dụng Distribution trên máy thật chưa đối chiếu */APPS[17]=['DIST','stat'];ERRS.Go='Go ERROR';ERRS.Nest='Nesting ERROR';
  /* token riêng của chương trình: [chữ hiện, chuỗi cho math.js] */
  const PT={nl:[''],disp:['◢'],colon:[':'],quot:['"'],sp:[' '],qm:['?'],imp:['⇒'],
    'c:If':['If '],'c:Then':['Then '],'c:Else':['Else '],'c:IfEnd':['IfEnd'],'c:For':['For '],'c:To':[' To '],'c:Step':[' Step '],'c:Next':['Next'],
    'c:While':['While '],'c:WhileEnd':['WhileEnd'],'c:Do':['Do'],'c:LpWhile':['LpWhile '],'c:Prog':['Prog '],'c:Return':['Return'],'c:Break':['Break'],'c:Stop':['Stop'],
    'c:Lbl':['Lbl '],'c:Goto':['Goto '],'c:Isz':['Isz '],'c:Dsz':['Dsz '],'c:ClrText':['ClrText'],'c:Locate':['Locate '],
    re:['=','=='],rn:['≠','!='],rg:['>','>'],rl:['<','<'],rge:['≥','>='],rle:['≤','<=']};
  const ptok=k=>PT[k]?{d:PT[k][0],m:PT[k][1]||null,k}:tok(k);
  /* chương trình lưu trên trình duyệt của máy này (localStorage), không gửi đi đâu */
  const PKEY='g9-prgm',PRG={};try{const o=JSON.parse(localStorage.getItem(PKEY)||'{}');for(const n in o)PRG[n]=o[n].map(ptok).filter(Boolean)}catch(e){}
  const psave=()=>{try{const o={};for(const n in PRG)o[n]=PRG[n].map(t=>t.k);localStorage.setItem(PKEY,JSON.stringify(o))}catch(e){}};
  const pnames=()=>Object.keys(PRG).sort();
  const PG={scr:'list',sel:0,top:0,pg:0,name:'',ed:null,etop:0,pm:null,R:null};st.pg=PG;
  {const o0=openApp;openApp=k=>{o0(k);if(st.app==='prgm'){PG.scr='list';PG.pm=null;PG.pg=0}}}
  /* ---------- danh sách chương trình (tr. 8-2, 8-5) ---------- */
  function drawPlist(){const N=pnames();PG.sel=Math.max(0,Math.min(PG.sel,N.length-1));if(PG.sel<PG.top)PG.top=PG.sel;if(PG.sel>PG.top+5)PG.top=PG.sel-5;
    txt(0,0,'Program List');N.slice(PG.top,PG.top+6).forEach((n,i)=>{const y=8+i*8,s=PG.top+i===PG.sel;if(s)fill(0,y,W,8);txt(0,y,n,{inv:s})});
    fbar(!N.length?['','','NEW','','','']:PG.pg?['SRC','REN','SV·AS','LOAD','','▷']:['EXE','EDIT','NEW','DEL','DEL·A','▷'])}
  function plistKey(a){const N=pnames(),n=N[PG.sel];
    if(a==='up')PG.sel=Math.max(0,PG.sel-1);else if(a==='down')PG.sel=Math.min(N.length-1,PG.sel+1);
    else if(a==='F6'&&N.length)PG.pg^=1;
    else if(a==='F3'&&(!PG.pg||!N.length)){PG.name='';PG.scr='name';st.alpha=st.alock=true}
    else if(!N.length)return;
    else if(PG.pg){const l=['SRC','REN','SV·AS','LOAD'][+a.slice(1)-1];if(/^F[1-4]$/.test(a))NA(l)}
    else if(a==='F1'||a==='exe')prStart(n);else if(a==='F2')openEd(n);
    else if(a==='F4'){pop(['Delete Program?','Yes:[F1]  No:[F6]'],'yn');st.pop.yes=()=>{delete PRG[n];psave()}}
    else if(a==='F5'){pop(['Delete All','Programs?','Yes:[F1]  No:[F6]'],'yn');st.pop.yes=()=>{for(const k in PRG)delete PRG[k];psave()}}}
  /* ---------- đặt tên chương trình: tối đa 8 ký tự (tr. 8-1) ---------- */
  function drawPname(){txt(0,8,'Program Name');txt(0,24,'['+PG.name.padEnd(8,' ')+']');cursorAt(6+[...PG.name].length*6,24);fbar(['RUN','BASE','','','',''])}
  function pnameKey(a){if(a==='exit'){PG.scr='list';st.alpha=st.alock=false;return}if(a==='del'){PG.name=[...PG.name].slice(0,-1).join('');return}if(a==='ac'){PG.name='';return}
    if(a==='exe'){if(!PG.name.trim())return;if(PRG[PG.name]){pop(['Already Exists','','Press:[EXIT]'],'err');return}PRG[PG.name]=[];psave();st.alpha=st.alock=false;openEd(PG.name);return}
    if(a==='F2'){NA('BASE');return}
    const m=/^ch:(.)$/.exec(a),c=m?m[1]:/^d\d$/.test(a)?a[1]:{sp:' ',dot:'.',add:'+',sub:'-',mul:'×',div:'÷',quot:'"'}[a];if(c&&[...PG.name].length<8)PG.name+=c}
  /* ---------- trình soạn chương trình (tr. 8-2 đến 8-4): luôn nhập tuyến tính, 21 ký tự một dòng ---------- */
  function openEd(n){PG.name=n;PG.ed={t:PRG[n],cur:0};PG.etop=0;PG.pm=null;PG.scr='edit'}
  function playout(e){const L=[[]],pos=[];let col=0;const nl=()=>{L.push([]);col=0};
    e.t.forEach((t,i)=>{if(col>=21)nl();pos[i]={l:L.length-1,c:col};if(t.k==='nl'){nl();return}for(const ch of t.d){if(col>=21)nl();L[L.length-1].push(ch);col++}});
    if(col>=21)nl();pos[e.t.length]={l:L.length-1,c:col};return{L,pos}}
  const PM={top:[['COM','CTL','JUMP','?','◢','▷'],['CLR','DISP','REL','I/O',':','▷'],['STR','','','','','▷']],
    COM:[['If','Then','Else','I-End','For','▷'],['To','Step','Next','Whle','WEnd','▷'],['Do','Lp-W','','','','▷']],
    CTL:[['Prog','Rtrn','Brk','Stop','','']],JUMP:[['Lbl','Goto','⇒','Isz','Dsz','Menu']],CLR:[['Text','GRPH','List','Mat','Vct','']],
    DISP:[['Stat','Grph','Dyna','F-Tbl','R-Tbl','']],REL:[['=','≠','>','<','≥','≤']],'I/O':[['Lcte','Gtky','Send','Recv','S38k','R38k']]};
  const PMK={'?':'qm','◢':'disp',':':'colon',If:'c:If',Then:'c:Then',Else:'c:Else','I-End':'c:IfEnd',For:'c:For',To:'c:To',Step:'c:Step',Next:'c:Next',Whle:'c:While',WEnd:'c:WhileEnd',
    Do:'c:Do','Lp-W':'c:LpWhile',Prog:'c:Prog',Rtrn:'c:Return',Brk:'c:Break',Stop:'c:Stop',Lbl:'c:Lbl',Goto:'c:Goto','⇒':'imp',Isz:'c:Isz',Dsz:'c:Dsz',Text:'c:ClrText',Lcte:'c:Locate',
    '=':'re','≠':'rn','>':'rg','<':'rl','≥':'rge','≤':'rle'};
  const pmBar=()=>{const p=PM[PG.pm.m];return p[PG.pm.p%p.length]};
  function pins(k){const e=PG.ed,t=ptok(k);if(!t)return;e.t.splice(e.cur,0,t);e.cur++;psave()}
  function pmKey(a){const Q=PG.pm,p=PM[Q.m];if(a==='exit'){PG.pm=Q.m==='top'?null:{m:'top',p:0};return true}
    const i=+(/^F(\d)$/.exec(a)||[0,0])[1];if(!i)return false;const l=p[Q.p%p.length][i-1];if(!l)return true;
    if(l==='▷')Q.p=(Q.p+1)%p.length;else if(Q.m==='top'&&PM[l])PG.pm={m:l,p:0};else if(PMK[l])pins(PMK[l]);else NA(l);return true}
  function drawPed(){const e=PG.ed,{L,pos}=playout(e),cp=pos[e.cur];if(cp.l<PG.etop)PG.etop=cp.l;if(cp.l>PG.etop+5)PG.etop=cp.l-5;
    const hd='===='+PG.name+'====';txt(Math.max(0,64-[...hd].length*3),0,hd);
    for(let i=0;i<6;i++){const l=L[PG.etop+i];if(l)txt(0,8+i*8,l.join(''))}
    cursorAt(Math.min(cp.c,20)*6,8+(cp.l-PG.etop)*8);fbar(PG.pm?pmBar():['TOP','BTM','SRC','MENU','A↔a','CHAR'])}
  function pedKey(a){const e=PG.ed;
    if(a==='prgm'){PG.pm={m:'top',p:0};return}if(PG.pm&&pmKey(a))return;
    if(a==='exit'||a==='quit'){psave();PG.scr='list';PG.sel=Math.max(0,pnames().indexOf(PG.name));return}
    if(a==='F1'){e.cur=0;return}if(a==='F2'){e.cur=e.t.length;return}if(/^F[3-6]$/.test(a)){NA(['SRC','MENU','A↔a','CHAR'][+a[1]-3]);return}
    if(a==='up'||a==='down'){const{pos}=playout(e),c=pos[e.cur],tl=c.l+(a==='up'?-1:1);let b=-1;for(let i=0;i<=e.t.length;i++)if(pos[i].l===tl&&(b<0||pos[i].c<=c.c))b=i;if(b>=0)e.cur=b;return}
    if(a==='exe'||a==='nl'){pins('nl');return}if(a==='='){pins('re');return}if(a==='sp'||a==='quot'){pins(a);return}
    if(edKey(e,a))psave()}
  /* ---------- chạy chương trình (tr. 8-10 đến 8-20) ---------- */
  function psplit(ts){const S=[];let cur=[],q=false,i0=0;
    ts.forEach((t,i)=>{if(t.k==='quot')q=!q;if((!q&&(t.k==='colon'||t.k==='disp'))||t.k==='nl'){S.push({t:cur,sep:t.k,i0});cur=[];q=false;i0=i+1;return}cur.push(t)});
    S.push({t:cur,sep:'end',i0});return S}
  const pvar=ts=>{if(ts.length===1&&(/^ch:[A-Zrθ]$/.test(ts[0].k)||ts[0].k==='X'))return ts[0].k==='X'?'X':ts[0].k.slice(3).replace('θ','theta');throw{g9:'Syntax'}};
  const plbl=ts=>{if(ts.length===1&&/^d\d$|^ch:[A-Zrθ]$/.test(ts[0].k))return ts[0].k;throw{g9:'Syntax'}};
  /* chuỗi "...": trả null nếu không phải một chuỗi trọn vẹn */
  function pstr(ts){if(!ts.length||ts[0].k!=='quot')return null;const j=ts.findIndex((t,i)=>i>0&&t.k==='quot');if(j>=0&&j<ts.length-1)return null;return ts.slice(1,j<0?ts.length:j).map(t=>t.d).join('')}
  function psplitc(ts){const P=[[]];let d=0,q=false;for(const t of ts){if(t.k==='quot')q=!q;if(!q&&/\($/.test(t.d))d++;if(!q&&t.k==='rp')d--;if(!q&&!d&&t.k==='comma')P.push([]);else P[P.length-1].push(t)}return P}
  /* tìm lệnh đóng tương ứng (bỏ qua các khối lồng nhau cùng loại) */
  function pfind(F,from,op,cl,els){let d=0;for(let i=from;i<F.S.length;i++){let tt=F.S[i].t;while(tt[0]&&tt[0].k==='c:Then')tt=tt.slice(1);const k=tt[0]&&tt[0].k;if(k===op)d++;else if(k===cl){if(!d)return{i,k};d--}else if(els&&!d&&k==='c:Else')return{i,k}}throw{g9:'Syntax'}}
  const TS=()=>Array.from({length:7},()=>Array(21).fill(' '));
  function prow(R){if(R.row>=7){R.scr.shift();R.scr.push(Array(21).fill(' '));R.row=6}return R.row++}
  function ptext(R,s){const c=[...s];do{const r=prow(R);R.scr[r]=c.splice(0,21).concat(Array(21).fill(' ')).slice(0,21)}while(c.length)}
  function pnum(R,v){const s=[...fmt(v)].slice(-21);R.scr[prow(R)]=Array(21-s.length).fill(' ').concat(s)}
  function pcall(n){const R=PG.R;if(!PRG[n])throw{g9:'Go'};if(R.fr.length>=11)throw{g9:'Nest'};R.fr.push({n,S:psplit(PRG[n]),pc:0,lp:[]})}
  function prStart(n){withMath(()=>{PG.R={fr:[],scr:TS(),row:0,wait:null,end:false,lv:null,brk:false};PG.scr='run';try{pcall(n);prGo()}catch(e){prErr(e)}draw()},()=>{pop(['Cannot load','math.js','Press:[EXIT]'],'err');draw()})}
  function prEnd(){const R=PG.R;if(R.end)return;R.end=true;if(R.lv!=null)pnum(R,R.lv)}
  function prErr(e){const R=PG.R;R.end=true;R.wait=null;const g=e&&e.g9;
    if(g==='Brk'){pop(['Break','','Press:[EXIT]'],'err');return}
    const F=R.fr[R.fr.length-1];if(F){const s=F.S[Math.max(0,F.pc-1)];openEd(F.n);PG.ed.cur=s?s.i0:0}pop([ERRS[g]||'Ma ERROR','','Press:[EXIT]'],'err')}
  function prGo(){const R=PG.R;let n=0;
    try{while(!R.end&&!R.wait){if(st.app!=='prgm'||PG.scr!=='run'||PG.R!==R){R.end=true;return}if(R.brk)throw{g9:'Brk'};
        const F=R.fr[R.fr.length-1];if(F.pc>=F.S.length){R.fr.pop();if(!R.fr.length)prEnd();continue}
        const s=F.S[F.pc++];R.lv=null;pstmt(R,F,s,s.t);
        if(++n>4000){setTimeout(()=>{if(PG.R===R&&!R.end&&!R.wait){prGo();draw()}},0);return}}}
    catch(e){prErr(e)}}
  function pstmt(R,F,s,t){const k0=t[0]&&t[0].k,dsp=s.sep==='disp';
    switch(k0){
      case undefined:if(dsp)R.wait={k:'disp'};return;
      case'c:Then':return pstmt(R,F,s,t.slice(1));
      case'c:If':if(!evalT(t.slice(1))){const j=pfind(F,F.pc,'c:If','c:IfEnd',true);F.pc=j.i+1;if(j.k==='c:Else'){const s2=F.S[j.i];pstmt(R,F,s2,s2.t.slice(1))}}return;
      case'c:Else':F.pc=pfind(F,F.pc,'c:If','c:IfEnd').i+1;return;
      case'c:IfEnd':case'c:Lbl':return;
      case'c:For':{const ti=t.findIndex(x=>x.k==='c:To'),si=t.findIndex(x=>x.k==='sto'),pi=t.findIndex(x=>x.k==='c:Step');if(ti<0||si<0||si>ti)throw{g9:'Syntax'};
        const vn=pvar(t.slice(si+1,ti)),a0=evalT(t.slice(1,si)),b=evalT(t.slice(ti+1,pi<0?t.length:pi)),d=pi<0?1:evalT(t.slice(pi+1));
        st.vars[vn]=a0;if(d>=0?a0>b:a0<b){F.pc=pfind(F,F.pc,'c:For','c:Next').i+1;return}F.lp.push({k:'for',pc:F.pc,vn,b,d});return}
      case'c:Next':{const L=F.lp[F.lp.length-1];if(!L||L.k!=='for')throw{g9:'Syntax'};const v=+(st.vars[L.vn]+L.d).toPrecision(15);st.vars[L.vn]=v;if(L.d>=0?v<=L.b:v>=L.b)F.pc=L.pc;else F.lp.pop();return}
      case'c:While':if(!evalT(t.slice(1))){F.pc=pfind(F,F.pc,'c:While','c:WhileEnd').i+1;return}F.lp.push({k:'wh',pc:F.pc-1});return;
      case'c:WhileEnd':{const L=F.lp.pop();if(!L||L.k!=='wh')throw{g9:'Syntax'};F.pc=L.pc;return}
      case'c:Do':F.lp.push({k:'do',pc:F.pc});return;
      case'c:LpWhile':{const L=F.lp[F.lp.length-1];if(!L||L.k!=='do')throw{g9:'Syntax'};if(evalT(t.slice(1)))F.pc=L.pc;else F.lp.pop();return}
      case'c:Break':{const L=F.lp.pop();if(!L)return;const m={for:['c:For','c:Next'],wh:['c:While','c:WhileEnd'],do:['c:Do','c:LpWhile']}[L.k];F.pc=pfind(F,F.pc,m[0],m[1]).i+1;return}
      case'c:Goto':{const lb=plbl(t.slice(1)),j=F.S.findIndex(x=>x.t[0]&&x.t[0].k==='c:Lbl'&&x.t.length===2&&x.t[1].k===lb);if(j<0)throw{g9:'Go'};F.pc=j+1;F.lp=[];return}
      case'c:Isz':case'c:Dsz':{const vn=pvar(t.slice(1)),v=+((st.vars[vn]||0)+(k0==='c:Isz'?1:-1)).toPrecision(15);st.vars[vn]=v;if(v===0)F.pc++;return}
      case'c:Prog':{const nm=pstr(t.slice(1));if(nm==null)throw{g9:'Syntax'};pcall(nm);return}
      case'c:Return':R.fr.pop();if(!R.fr.length)prEnd();return;
      case'c:Stop':prEnd();return;
      case'c:ClrText':R.scr=TS();R.row=0;return;
      case'c:Locate':{const P=psplitc(t.slice(1));if(P.length!==3)throw{g9:'Syntax'};const c=Math.round(evalT(P[0])),l=Math.round(evalT(P[1]));if(!(c>=1&&c<=21&&l>=1&&l<=7))throw{g9:'Ma'};
        const sv=pstr(P[2]),ch=[...(sv!=null?sv:fmt(evalT(P[2])))];ch.forEach((x,i)=>{if(c-1+i<21)R.scr[l-1][c-1+i]=x});return}}
    const ii=t.findIndex(x=>x.k==='imp');if(ii>=0){if(evalT(t.slice(0,ii)))pstmt(R,F,s,t.slice(ii+1));return}
    const qi=t.findIndex(x=>x.k==='qm');
    if(qi>=0){const pr=qi?pstr(t.slice(0,qi)):'';const r=t.slice(qi+1);if(pr==null||!r.length||r[0].k!=='sto')throw{g9:'Syntax'};const vn=pvar(r.slice(1));ptext(R,pr+'?');R.wait={k:'in',vn,ed:ED()};return}
    if(k0==='quot'){const sv=pstr(t);if(sv==null)throw{g9:'Syntax'};ptext(R,sv);if(dsp)R.wait={k:'disp'};return}
    const si=t.findIndex(x=>x.k==='sto');let ex=t,vn=null;if(si>=0){ex=t.slice(0,si);vn=pvar(t.slice(si+1))}
    const v=evalT(ex);if(vn)st.vars[vn]=v;st.ans=v;R.lv=v;if(dsp){pnum(R,v);R.lv=null;R.wait={k:'disp'}}}
  function drawPrun(){const R=PG.R;R.scr.forEach((r,i)=>txt(0,i*8,r.join('')));const w=R.wait;
    if(w&&w.k==='in'){const y=Math.min(R.row,6)*8,s=edStr(w.ed);if(R.row>=7){fill(0,48,W,8,0)}fill(0,y,W,8,0);txt(0,y,s.slice(-21));cursorAt(Math.min(edCur(w.ed),20)*6,y)}
    if(w&&w.k==='disp')txt(W-48,56,'- Disp -')}
  function prunKey(a){const R=PG.R,w=R.wait;
    if(w&&w.k==='in'){if(a==='exe'){withMath(()=>{try{const v=evalT(w.ed.t);st.vars[w.vn]=v;R.wait=null;ptext(R,edStr(w.ed));prGo()}catch(e){if(e&&e.g9==='Brk')return;pop([ERRS[e&&e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}draw()});return}
      if(a==='exit'){R.end=true;R.wait=null;PG.scr='list';return}if(a==='ac'){w.ed=ED();return}edKey(w.ed,a);return}
    if(w&&w.k==='disp'){if(a==='exe'){R.wait=null;prGo()}else if(a==='exit'||a==='ac'){R.end=true;R.wait=null;PG.scr='list'}return}
    if(!R.end){if(a==='ac')R.brk=true;return}
    if(a==='exe'||a==='exit')PG.scr='list'}
  function drawPrgm(){({list:drawPlist,name:drawPname,edit:drawPed,run:drawPrun}[PG.scr]||drawPlist)()}
  function prgmKey(a){({list:plistKey,name:pnameKey,edit:pedKey,run:prunKey}[PG.scr]||plistKey)(a)}
  /* ================= Bước 14 (09/12/2026): PRGM Menu, Getkey (tr. 8-15, 8-18), REN (tr. 8-6) ================= */
  ERRS.Arg='Argument ERROR';
  PT['c:Menu']=['Menu '];PT['c:Getkey']=['Getkey',' _gk() '];PMK.Menu='c:Menu';PMK.Gtky='c:Getkey';
  try{const o=JSON.parse(localStorage.getItem(PKEY)||'{}');for(const n in o)PRG[n]=o[n].map(ptok).filter(Boolean)}catch(e){}
  /* mã phím của Getkey theo hình bàn phím HDSD tr. 8-18; AC/ON không có mã */
  const GKC={F1:79,F2:69,F3:59,F4:49,F5:39,F6:29,shift:78,optn:68,vars:58,menu:48,alpha:77,sq:67,pow:57,exit:47,up:28,left:38,right:27,down:37,
    X:76,log:66,ln:56,sin:46,cos:36,tan:26,frac:75,sd:65,lp:55,rp:45,comma:35,sto:25,d7:74,d8:64,d9:54,del:44,
    d4:73,d5:63,d6:53,mul:43,div:33,d1:72,d2:62,d3:52,add:42,sub:32,d0:71,dot:61,exp:51,neg:41,exe:31};
  /* Getkey trả mã phím bấm gần nhất rồi đặt lại 0 (đặt lại sau khi đọc: chưa xác minh) */
  EXS._gk=()=>{const R=PG.R;if(!R||R.end)return 0;const v=R.gk||0;R.gk=0;return v};
  const prBusy=()=>st.app==='prgm'&&PG.scr==='run'&&PG.R&&!PG.R.end&&!PG.R.wait&&!st.pop;
  {const p0=press;press=k=>{if(k&&prBusy()){if(k.m==='ac'){p0(k);return}PG.R.gk=GKC[k.m]||0;st.shift=false;if(!st.alock)st.alpha=false;fin();return}p0(k)}}
  {const a0=act;act=a=>{if(prBusy()&&['up','down','left','right'].includes(a)){PG.R.gk=GKC[a];return}a0(a)}}
  /* Menu "tiêu đề","mục 1",nhãn 1,...: 2 đến 9 mục, chọn mục thì nhảy tới Lbl tương ứng */
  {const s0=pstmt;pstmt=(R,F,s,t)=>{if(!(t[0]&&t[0].k==='c:Menu'))return s0(R,F,s,t);
    const A=psplitc(t.slice(1)),ti=pstr(A[0]||[]);if(ti==null)throw{g9:'Syntax'};const n=(A.length-1)/2;if(!Number.isInteger(n)||n<2||n>9)throw{g9:'Arg'};
    const it=[];for(let i=0;i<n;i++){const nm=pstr(A[1+2*i]),lb=plbl(A[2+2*i]);if(nm==null)throw{g9:'Syntax'};it.push({nm,lb})}
    R.wait={k:'menu',ti,it,sel:0}}}
  function pmenuGo(R,lb){const F=R.fr[R.fr.length-1],j=F.S.findIndex(x=>x.t[0]&&x.t[0].k==='c:Lbl'&&x.t.length===2&&x.t[1].k===lb);R.wait=null;if(j<0){prErr({g9:'Go'});return}F.pc=j+1;F.lp=[];prGo()}
  {const d0=drawPrun;drawPrun=()=>{const w=PG.R.wait;if(!(w&&w.k==='menu'))return d0();
    txt(0,0,w.ti.slice(0,21));const top=Math.max(0,w.sel-5);
    w.it.slice(top,top+6).forEach((x,i)=>{const y=8+i*8,s=top+i===w.sel,l=(top+i+1)+':'+x.nm;if(s)fill(0,y,W,8);txt(0,y,l.slice(0,21),{inv:s})})}}
  {const k0=prunKey;prunKey=a=>{const R=PG.R,w=R.wait;if(!(w&&w.k==='menu'))return k0(a);
    if(a==='up')w.sel=(w.sel+w.it.length-1)%w.it.length;else if(a==='down')w.sel=(w.sel+1)%w.it.length;
    else if(a==='exe')pmenuGo(R,w.it[w.sel].lb);else if(a==='exit'||a==='ac'){R.end=true;R.wait=null;PG.scr='list'}
    else{const d=/^d([1-9])$/.exec(a);if(d&&+d[1]<=w.it.length)pmenuGo(R,w.it[+d[1]-1].lb)}}}
  /* REN: đổi tên chương trình; trùng tên thì báo Already Exists (tr. 8-6) */
  {const l0=plistKey;plistKey=a=>{const N=pnames();if(PG.pg&&a==='F2'&&N.length){PG.ren=N[PG.sel];PG.name=PG.ren;PG.scr='name';st.alpha=st.alock=true;return}l0(a)}}
  {const n0=pnameKey;pnameKey=a=>{if(!PG.ren){n0(a);return}
    if(a==='exit'){PG.ren=null;PG.scr='list';st.alpha=st.alock=false;return}
    if(a==='exe'){const nm=PG.name;if(!nm.trim())return;if(nm!==PG.ren){if(PRG[nm]){pop(['Already Exists','','Press:[EXIT]'],'err');return}PRG[nm]=PRG[PG.ren];delete PRG[PG.ren];psave()}
      PG.ren=null;PG.scr='list';PG.pg=0;PG.sel=Math.max(0,pnames().indexOf(nm));st.alpha=st.alock=false;return}
    if(a==='F1'||a==='F2')return;n0(a)}}
  {const o1=openApp;openApp=k=>{o1(k);if(st.app==='prgm')PG.ren=null}}
  /* ================= Bước 15 (09/12/2026): RECUR PHAS, WEB (HDSD tr. 5-25 đến 5-27) ================= */
  st.rc.str={a:0,b:0,c:0};
  /* SET thêm anStr, bnStr, cnStr (điểm bắt đầu con trỏ của WEB) cho kiểu aₙ₊₁ */
  {const r0=rsetRows;rsetRows=()=>{const R=st.rc,rows=r0();if(R.ty===1)RLET.forEach((L,i)=>{if(R.f[i].t.length)rows.push([L+'nStr',L+'s'])});return rows}}
  /* PHAS: dãy đứng trước theo thứ tự chữ cái làm trục ngang, dãy sau làm trục đứng */
  function rPhas(i,j){const T_=st.rc.tab,pts=T_.rows.map(r=>[r[1][i],r[1][j]]).filter(p=>isFinite(p[0])&&isFinite(p[1]));pts.mode=st.draw==='Plot'?'plot':'con';
    st.app='gview';Object.assign(st.gv,{pts,back:'rtab',trace:null,zm:0})}
  /* WEB: vẽ y = f(x) với aₙ₊₁ = y, aₙ = x, đường y = x; mỗi lần EXE thêm một đoạn của mạng nhện */
  const RW={sel:0,ix:[],web:{}};st.rw=RW;
  function rwFn(i){const R=st.rc,code=compile(TOM(R.f[i].t)),sc=scope();RLET.forEach(L=>{sc['R'+L.toUpperCase()+'0']=0;sc['R'+L.toUpperCase()+'1']=0});sc.RN=R.start;const K='R'+RLET[i].toUpperCase()+'0';
    return x=>{sc[K]=x;try{const v=num(code.evaluate(sc));return isFinite(v)?v:NaN}catch(e){return NaN}}}
  function drawRweb(){axes();RW.ix.forEach(i=>plot(rwFn(i)));plot(x=>x);
    RW.ix.forEach(i=>{const P=RW.web[i];for(let k=1;k<P.length;k++)line(X2P(P[k-1][0]),Y2P(P[k-1][1]),X2P(P[k][0]),Y2P(P[k][1]))});
    const P=RW.web[RW.ix[RW.sel]];if(P.length){const[x,y]=P[P.length-1];cross(X2P(x),Y2P(y));bottomXY(x,y)}
    txt(0,0,RLET[RW.ix[RW.sel]]+'n+1',{small:true})}
  function rwebKey(a){const i=RW.ix[RW.sel],P=RW.web[i];
    if(a==='exe'){if(!P.length){P.push([st.rc.str[RLET[i]],0]);return}const[x,y]=P[P.length-1],f=rwFn(i);P.push(P.length%2?[x,f(x)]:[y,y]);return}
    if(a==='up'||a==='down'){RW.sel=(RW.sel+(a==='up'?RW.ix.length-1:1))%RW.ix.length;return}
    if(a==='vwin')return openVwin('rweb');if(a==='exit'||a==='ac'||a==='gt')st.app='rtab'}
  {const d0=drawRtab;drawRtab=()=>{d0();fill(0,56,W,8,0);fbar(['FORM','',st.rc.tab.ph?'':'PHAS',st.rc.tab.ph?'':'WEB','G·CON','G·PLT']);if(st.rc.tab.ph){fill(0,56,W,8,0);fbar(['a·b','b·c','a·c','','',''])}}}
  {const k0=rtabKey;rtabKey=a=>{const R=st.rc,T_=R.tab,C=T_.cols;
    if(T_.ph){if(a==='exit'){T_.ph=0;return}const m={F1:[0,1],F2:[1,2],F3:[0,2]}[a];if(m){T_.ph=0;rPhas(m[0],m[1])}return}
    if(a==='vwin')return openVwin('rtab');
    if(a==='F3'){if(C.length<2){NA('PHAS');return}if(C.length===2)return rPhas(C[0],C[1]);T_.ph=1;return}
    if(a==='F4'){if(R.ty!==1){NA('WEB');return}RW.ix=C.slice();RW.sel=0;RW.web={};C.forEach(i=>RW.web[i]=[]);st.app='rweb';return}
    k0(a)}}
  /* ================= Bước 16 (09/12/2026): PRGM SRC (tr. 8-4 đến 8-6), List trong chương trình (List 1 đến List 6 của STAT) ================= */
  Object.assign(PT,{list:['List '],'{':['{','['],'}':['}',']'],'c:ClrList':['ClrList']});PMK.List='c:ClrList';
  try{const o=JSON.parse(localStorage.getItem(PKEY)||'{}');for(const n in o)PRG[n]=o[n].map(ptok).filter(Boolean)}catch(e){}
  /* List n trong biểu thức: tên LST_n trong scope (getter, lấy bản sao mới mỗi lần tính) */
  for(let i=0;i<SD.L.length;i++)Object.defineProperty(EXS,'LST_'+(i+1),{get:()=>SD.L[i].slice(),enumerable:true,configurable:true});
  function plNum(ts,i){let j=i,s='';while(j<ts.length&&/^d\d$/.test(ts[j].k)){s+=ts[j].k[1];j++}const n=+s;if(!s||n<1||n>SD.L.length)throw{g9:'Dim'};return{n,j}}
  function plFix(ts){const o=[];for(let i=0;i<ts.length;i++){const t=ts[i];if(t.k!=='list'){o.push(t);continue}const{n,j}=plNum(ts,i+1);o.push({d:'',m:' LST_'+n,k:'lstv'});i=j-1}return o}
  {const e0=evalT;evalT=(ts,sc)=>e0(ts.some(t=>t.k==='list')?plFix(ts):ts,sc)}
  const pfmtL=L=>'{'+L.map(v=>fmt(v)).join(',')+'}';
  /* câu lệnh có List hoặc { }: tính ra số hoặc danh sách; → List n, → List n[i] */
  {const s0=pstmt;pstmt=(R,F,s,t)=>{const k0=t[0]&&t[0].k;
    if(k0==='c:ClrList'){if(t.length===1)SD.L.forEach(L=>L.length=0);else{const{n,j}=plNum(t,1);if(j!==t.length)throw{g9:'Syntax'};SD.L[n-1].length=0}return}
    if(!t.some(x=>x.k==='list'||x.k==='{')||(k0&&(k0.startsWith('c:')||k0==='quot'))||t.some(x=>x.k==='imp'||x.k==='qm'))return s0(R,F,s,t);
    const si=t.findIndex(x=>x.k==='sto'),ex=si<0?t:t.slice(0,si),tg=si<0?null:t.slice(si+1);
    const r=evalV(plFix(ex));R.lv=null;
    if(tg){if(tg[0]&&tg[0].k==='list'){const{n,j}=plNum(tg,1),L=SD.L[n-1];
        if(j===tg.length){if(!r.list)throw{g9:'Dim'};SD.L[n-1]=r.list.slice()}
        else{if(tg[j].k!=='['||tg[tg.length-1].k!==']'||r.v===undefined)throw{g9:'Syntax'};const i=evalT(tg.slice(j+1,-1));if(!Number.isInteger(i)||i<1||i>L.length+1)throw{g9:'Dim'};L[i-1]=r.v}}
      else{if(r.v===undefined)throw{g9:'Dim'};st.vars[pvar(tg)]=r.v}}
    if(r.v!==undefined){st.ans=r.v;R.lv=r.v}
    const out=r.list?pfmtL(r.list):null;
    if(s.sep==='disp'){if(out)ptext(R,out);else if(r.v!==undefined)pnum(R,r.v);R.lv=null;R.wait={k:'disp'}}else if(out)R.ll=out}}
  /* hết chương trình mà câu cuối ra danh sách thì hiện danh sách (cách hiện chưa xác minh) */
  {const e1=prEnd;prEnd=()=>{const R=PG.R;if(!R.end&&R.ll&&R.lv==null)ptext(R,R.ll);e1()}}
  {const s1=pstmt;pstmt=(R,F,s,t)=>{R.ll=null;return s1(R,F,s,t)}}
  /* ---------- SRC ---------- */
  /* danh sách: tìm tên bắt đầu bằng các chữ đã nhập (tr. 8-5) */
  {const l1=plistKey;plistKey=a=>{const N=pnames();if(PG.pg&&a==='F1'&&N.length){PG.src=true;PG.name='';PG.scr='name';st.alpha=st.alock=true;return}l1(a)}}
  {const n1=pnameKey;pnameKey=a=>{if(!PG.src){n1(a);return}
    if(a==='exit'){PG.src=false;PG.scr='list';st.alpha=st.alock=false;return}
    if(a==='exe'){const N=pnames(),i=N.findIndex(n=>n.startsWith(PG.name));if(!PG.name||i<0){pop(['Not Found','','Press:[EXIT]'],'err');return}PG.src=false;PG.sel=i;PG.pg=0;PG.scr='list';st.alpha=st.alock=false;return}
    if(/^F\d$/.test(a))return;n1(a)}}
  {const d1=drawPname;drawPname=()=>{if(!PG.src)return d1();txt(0,8,'Search For Program');txt(0,24,'['+PG.name.padEnd(8,' ')+']');cursorAt(6+[...PG.name].length*6,24)}}
  {const o2=openApp;openApp=k=>{o2(k);if(st.app==='prgm'){PG.src=false;PG.es=null}}}
  /* trình soạn: tìm dữ liệu từ vị trí con trỏ; EXE hoặc F1 tìm tiếp (tr. 8-4, 8-5) */
  const pmatch=(t,q,from)=>{for(let i=from;i+q.length<=t.length;i++)if(q.every((x,j)=>t[i+j].k===x.k))return i;return-1};
  {const k1=pedKey;pedKey=a=>{const e=PG.ed,S_=PG.es;
    if(S_&&S_.inp){if(a==='exit'){PG.es=null;return}
      if(a==='exe'){if(!S_.ed.t.length)return;const i=pmatch(e.t,S_.ed.t,e.cur);if(i<0){PG.es=null;pop(['Not Found','','Press:[EXIT]'],'err');return}S_.q=S_.ed.t.slice();S_.inp=false;e.cur=i;return}
      if(['list','{','}','sp','quot'].includes(a)){const t=ptok(a);S_.ed.t.splice(S_.ed.cur++,0,t);return}if(a==='='){S_.ed.t.splice(S_.ed.cur++,0,ptok('re'));return}edKey(S_.ed,a);return}
    if(S_&&(a==='exe'||a==='F1')){const i=pmatch(e.t,S_.q,e.cur+1);if(i<0){PG.es=null;return}e.cur=i;return}
    PG.es=null;
    if(a==='F3'&&!PG.pm){PG.es={inp:true,ed:ED(),q:null};return}
    if(['list','{','}'].includes(a)){pins(a);return}
    k1(a)}}
  {const d2=drawPed;drawPed=()=>{d2();const S_=PG.es;if(!S_)return;
    if(S_.inp){fill(0,40,W,24,0);txt(0,40,'Search For Text');const s=edStr(S_.ed);txt(0,48,s.slice(-21));cursorAt(Math.min(edCur(S_.ed),20)*6,48)}
    else{fill(0,56,W,8,0);fbar(['SRC','','','','',''])}}}
  /* ================= Bước 17 (09/12/2026): RECUR Σ Display (tr. 1-31, 5-24, 5-26), Trace trên WEB ================= */
  st.rsig='Off';
  /* cột Σ: khóa 3, 4, 5 ứng với Σa, Σb, Σc; cộng dồn từ dòng n = Start (chưa xác minh) */
  function rSig(T_){const has=T_.cols.some(c=>c>2),on=st.rsig==='On';if(on===has)return;
    if(!on){T_.cols=T_.cols.filter(c=>c<3);T_.c=Math.min(T_.c,T_.cols.length-1);return}
    const b=T_.cols.slice();b.forEach(i=>{let s=0;T_.rows.forEach(r=>{const v=r[1][i];s=isFinite(s)&&isFinite(v)?s+v:NaN;r[1][i+3]=s})});T_.cols=b.flatMap(i=>[i,i+3])}
  {const d0=drawRtab;drawRtab=()=>{const T_=st.rc.tab;rSig(T_);d0();
    if(T_.ph===2){fill(0,56,W,8,0);fbar(['an','','','','','Σan'])}else if(T_.ph===3){fill(0,56,W,8,0);fbar(['a·b','b·c','a·c','Σa·b','Σb·c','Σa·c'])}}}
  {const k0=rtabKey;rtabKey=a=>{const T_=st.rc.tab;rSig(T_);const B=T_.cols.filter(c=>c<3);
    if(T_.ph===2||T_.ph===3){if(a==='exit'){T_.ph=0;return}
      const m=T_.ph===2?{F1:[B[0],B[1]],F6:[B[0]+3,B[1]+3]}[a]:{F1:[0,1],F2:[1,2],F3:[0,2],F4:[3,4],F5:[4,5],F6:[3,5]}[a];if(m){T_.ph=0;rPhas(m[0],m[1])}return}
    if(a==='F3'&&st.rsig==='On'&&!T_.ph){if(B.length<2){NA('PHAS');return}T_.ph=B.length===2?2:3;return}
    if(a==='F4'&&!T_.ph){const c=T_.cols;T_.cols=B;k0(a);T_.cols=c;return}
    k0(a)}}
  /* Trace trên WEB: con trỏ chạy trên y = f(x) của dãy đang chọn; ◀▶ di chuyển, ▲▼ đổi dãy, EXIT thoát Trace */
  {const d1=drawRweb;drawRweb=()=>{d1();if(RW.tr==null)return;const f=rwFn(RW.ix[RW.sel]),x=P2X(RW.tr),y=f(x);fill(0,56,W,8,0);
    if(isFinite(y)){const q=Y2P(y);if(q>=0&&q<=62)cross(RW.tr,q);bottomXY(x,y)}}}
  {const k1=rwebKey;rwebKey=a=>{if(a==='trace'){RW.tr=RW.tr==null?63:null;return}
    if(RW.tr!=null){if(a==='left')RW.tr=Math.max(0,RW.tr-1);else if(a==='right')RW.tr=Math.min(126,RW.tr+1);else if(a==='up'||a==='down')RW.sel=(RW.sel+(a==='up'?RW.ix.length-1:1))%RW.ix.length;else if(a==='exit')RW.tr=null;else if(a==='exe')return;return}
    k1(a)}}
  {const k2=rtabKey;rtabKey=a=>{if(a==='F4')RW.tr=null;k2(a)}}
  /* ================= Bước 18 (09/12/2026): List trong RUN·MAT (HDSD chương 3, OPTN > LIST) ================= */
  Object.assign(TK,{list:['List ',null],'{':['{','['],'}':['}',']'],
    lsum:['Sum ',' _lsum('],lprod:['Prod ',' _lprod('],lcuml:['Cuml ',' _lcuml('],ldel:['ΔList ',' _ldel('],
    lmin:['Min(',' _lmin('],lmax:['Max(',' _lmax('],lmean:['Mean(',' _lmean('],lmed:['Median(',' _lmed(']});
  st.lans=[];Object.defineProperty(EXS,'LST_Ans',{get:()=>st.lans.slice(),enumerable:true,configurable:true});
  const LA=x=>{const a=toA(x);if(!Array.isArray(a)||Array.isArray(a[0]))throw{g9:'Dim'};return a};
  const LM=(f,a,b)=>b===undefined?f(...LA(a)):LA(a).map((v,i)=>{const w=LA(b);if(w.length!==LA(a).length)throw{g9:'Dim'};return f(v,w[i])});
  Object.assign(EXS,{_lsum:a=>LA(a).reduce((s,v)=>s+v,0),_lprod:a=>LA(a).reduce((s,v)=>s*v,1),_lcuml:a=>{let s=0;return LA(a).map(v=>s+=v)},
    _ldel:a=>{const L=LA(a);if(L.length<2)throw{g9:'Dim'};return L.slice(1).map((v,i)=>v-L[i])},_ldim:a=>LA(a).length,
    _lmin:(a,b)=>LM(Math.min,a,b),_lmax:(a,b)=>LM(Math.max,a,b),_lmean:a=>{const L=LA(a);if(!L.length)throw{g9:'Dim'};return L.reduce((s,v)=>s+v,0)/L.length},
    _lmed:a=>{const L=LA(a).slice().sort((x,y)=>x-y),n=L.length;if(!n)throw{g9:'Dim'};return n%2?L[(n-1)/2]:(L[n/2-1]+L[n/2])/2}});
  /* List n, List Ans thành tên trong scope; Sum, Prod, Cuml, ΔList, Dim đứng trước List n chỉ áp vào list đó */
  {const f0=plFix;plFix=ts=>{const o=[];for(let i=0;i<ts.length;i++){const t=ts[i];if(t.k==='list'&&ts[i+1]&&ts[i+1].k==='ans'){o.push({d:'',m:' LST_Ans',k:'lstv'});i++;continue}o.push(t)}
    const r=f0(o);for(let i=0;i<r.length-1;i++){const t=r[i];if(/^l(sum|prod|cuml|del|pct)$|^fdim$/.test(t.k)&&r[i+1].k==='lstv'){r.splice(i,2,{d:'',m:(t.k==='fdim'?' _ldim(':TK[t.k][1])+r[i+1].m+')',k:'rp'})}}return r}}
  {const v0=evalV;evalV=ts=>v0(ts.some(t=>t.k==='list'||/^l(sum|prod|cuml|del|pct)$/.test(t.k))?plFix(ts):ts)}
  {const t0=evalT;evalT=(ts,sc)=>t0(ts.some(t=>/^l(sum|prod|cuml|del|pct)$/.test(t.k))?plFix(ts):ts,sc)}
  /* vế sau →: List n hoặc List n[i] */
  {const p0=stoP0;stoP0=ts=>{const si=ts.findIndex(t=>t.k==='sto');if(si<0)return p0(ts);const R=ts.slice(si+1),ex=ts.slice(0,si);if(!R[0]||R[0].k!=='list')return p0(ts);
    let n,j;try{({n,j}=plNum(R,1))}catch(e){return null}if(j===R.length)return{ex,lt:n};if(R[j].k==='['&&R[R.length-1].k===']')return{ex,lcell:{n,i:R.slice(j+1,-1)}};return null}}
  {const r0=runRes;runRes=(r,P0,h)=>{
    if(P0.lt){if(!r.list)throw{g9:'Dim'};SD.L[P0.lt-1]=r.list.slice()}
    if(P0.lcell){if(r.v===undefined)throw{g9:'Dim'};const L=SD.L[P0.lcell.n-1],i=evalT(P0.lcell.i);if(!Number.isInteger(i)||i<1||i>L.length+1)throw{g9:'Dim'};L[i-1]=r.v}
    if(r.list)st.lans=r.list.slice();r0(r,P0,h)}}
  /* OPTN > LIST (tr. 3-8 đến 3-15): ba trang; L→M, Fill, Seq, % chưa làm */
  OBAR.l1=['List','L→M','Dim','Fill','Seq','▷'];OBAR.l2=['Min','Max','Mean','Med','Aug','▷'];OBAR.l3=['Sum','Prod','Cuml','%','ΔList','▷'];
  {const b0=runBar;runBar=a=>{const R=st.run;
    if(R.ob==='o'&&a==='F1'){R.ob='l1';return true}
    if(/^l[123]$/.test(R.ob)){if(a==='exit'){R.ob='o';return true}if(!/^F\d$/.test(a))return false;
      if(a==='F6'){R.ob={l1:'l2',l2:'l3',l3:'l1'}[R.ob];return true}
      const k={l1:{F1:'list',F2:'ltm',F3:'fdim',F4:'ffill',F5:'lseq'},l2:{F1:'lmin',F2:'lmax',F3:'lmean',F4:'lmed',F5:'faug'},l3:{F1:'lsum',F2:'lprod',F3:'lcuml',F4:'lpct',F5:'ldel'}}[R.ob][a];
      if(k)edIns(k);else NA(OBAR[R.ob][+a[1]-1]);return true}
    return b0(a)}}
  function edIns(k){(st.io==='Math'?edKeyM:edKey)(st.run.ed,k)}
  /* ================= Bước 19 (09/12/2026): Seq, Fill, n→Dim List, %, Median có tần số, SortA, SortD (HDSD tr. 3-4 đến 3-9, 8-50) ================= */
  Object.assign(TK,{lseq:['Seq(',' _lseq('],lpct:['% ',' _lpct('],lsorta:['SortA(',null],lsortd:['SortD(',null]});
  EXS._lpct=a=>{const L=LA(a),s=L.reduce((x,v)=>x+v,0);if(!s)throw{g9:'Ma'};return L.map(v=>v/s*100)};
  /* Median(List dữ liệu, List tần số) (tr. 3-8) */
  {const m0=EXS._lmed;EXS._lmed=(a,b)=>{if(b===undefined)return m0(a);const L=LA(a),F=LA(b);if(L.length!==F.length||!L.length)throw{g9:'Dim'};
    if(F.some(f=>f<0||!Number.isInteger(f)))throw{g9:'Arg'};const P=L.map((v,i)=>[v,F[i]]).filter(p=>p[1]>0).sort((x,y)=>x[0]-y[0]),N=P.reduce((s,p)=>s+p[1],0);if(!N)throw{g9:'Dim'};
    const at=k=>{let c=0;for(const p of P){c+=p[1];if(c>=k)return p[0]}};return N%2?at((N+1)/2):(at(N/2)+at(N/2+1))/2}}
  const pdep=t=>{const m=t.m||'';return(m.match(/\(/g)||[]).length-(m.match(/\)/g)||[]).length};
  /* tách đối số ở mức ngoài cùng; ts bắt đầu sau dấu mở ngoặc của hàm, trả về {args, end} */
  function pargs(ts,i){const A=[[]];let d=0;for(;i<ts.length;i++){const t=ts[i];if(d===0&&t.k==='rp')return{args:A,end:i+1};if(d===0&&t.k==='comma'){A.push([]);continue}d+=pdep(t);A[A.length-1].push(t)}return{args:A,end:i}}
  const ltok=a=>{if(a.length<2||a[0].k!=='list')throw{g9:'Syntax'};const{n,j}=plNum(a,1);if(j!==a.length)throw{g9:'Syntax'};return n};
  /* Seq(biểu thức, biến, đầu, cuối, bước) → ListAns (tr. 3-7) */
  let sqN=0;
  function pseq(ts){let i;while((i=ts.findIndex(t=>t.k==='lseq'))>=0){const{args:A,end}=pargs(ts,i+1);if(A.length!==5)throw{g9:'Syntax'};
      const v=A[1];if(v.length!==1||!(v[0].k==='X'||/^ch:[A-Zrθ]$/.test(v[0].k)))throw{g9:'Syntax'};const nm=v[0].k==='X'?'X':v[0].k.slice(3).replace('θ','theta');
      const a=evalT(A[2]),b=evalT(A[3]),s=evalT(A[4]);if(!s||(b-a)*s<0)throw{g9:'Range'};const n=Math.floor((b-a)/s+1e-10)+1;if(n>999)throw{g9:'Dim'};
      const sc=scope(),L=[];for(let k=0;k<n;k++){sc[nm]=a+k*s;L.push(evalT(A[0],sc))}
      const key='LST_SQ'+(sqN++%50);Object.defineProperty(EXS,key,{value:L,configurable:true,enumerable:true,writable:true});ts=ts.slice(0,i).concat([{d:'',m:' '+key+' ',k:'lstv'}],ts.slice(end))}
    return ts}
  {const v0=evalV;evalV=ts=>v0(ts.some(t=>t.k==='lseq')?pseq(ts):ts)}
  {const t0=evalT;evalT=(ts,sc)=>t0(ts.some(t=>t.k==='lseq')?pseq(ts):ts,sc)}
  /* lệnh làm thay đổi List: Fill(v, List n); n→Dim List k; SortA(…), SortD(…). Trả null nếu không phải */
  function lsort(ns,desc){const Ls=ns.map(n=>SD.L[n-1]),m=Ls[0].length;if(Ls.some(L=>L.length!==m))throw{g9:'Dim'};
    const ix=[...Array(m).keys()].sort((i,j)=>desc?Ls[0][j]-Ls[0][i]:Ls[0][i]-Ls[0][j]);Ls.forEach(L=>{const c=ix.map(i=>L[i]);L.splice(0,m,...c)});return Ls[0].slice()}
  function lcmd(ts){const k0=ts[0]&&ts[0].k;
    if(k0==='lsorta'||k0==='lsortd'){const{args:A}=pargs(ts,1);if(A.length>6)throw{g9:'Arg'};return{list:lsort(A.map(ltok),k0==='lsortd')}}
    if(k0==='ffill'&&ts.some(t=>t.k==='list')){const{args:A,end}=pargs(ts,1);if(A.length!==2||end!==ts.length)throw{g9:'Syntax'};const n=ltok(A[1]),v=evalT(A[0]);SD.L[n-1]=SD.L[n-1].map(()=>v);return{list:SD.L[n-1].slice()}}
    const si=ts.findIndex(t=>t.k==='sto');if(si>0&&ts[si+1]&&ts[si+1].k==='fdim'){const n=ltok(ts.slice(si+2)),v=evalT(ts.slice(0,si));if(!Number.isInteger(v)||v<1||v>999)throw{g9:'Dim'};SD.L[n-1]=Array(v).fill(0);return{v}}
    return null}
  function lcmdRun(orig){const R=st.run,ed=R.ed;let isL=false;try{isL=['lsorta','lsortd','ffill'].includes(ed.t[0]&&ed.t[0].k)||ed.t.some((t,i)=>t.k==='sto'&&ed.t[i+1]&&ed.t[i+1].k==='fdim')}catch(e){}
    if(!isL)return orig();
    withMath(()=>{try{const r=lcmd(ed.t);if(r===null)return orig();R.ed=ED();R.mb=0;const h=st.io==='Math'?{m:true,tk:ed.t.slice(),dec:true}:{in:edStr(ed),tk:ed.t.slice()};
        if(r.list){h.list=r.list;h.out='{'+r.list.map(v=>fmt(v)).join(',')+'}';st.lans=r.list.slice();if(st.io!=='Math'||r.list.length>20){if(st.io==='Math')h.out='ListAns';lansOpen(r.list)}}else{h.v=r.v;h.out=fmt(r.v);st.ans=r.v}
        R.hist.push(h);if(R.hist.length>30)R.hist.shift();R.rec=-1}catch(e){errPop(e)}draw()},()=>{pop(['Cannot load','math.js','Press:[EXIT]'],'err');draw()})}
  {const a0=exeRun2;exeRun2=()=>lcmdRun(a0)}{const a1=exeRunM2;exeRunM2=()=>lcmdRun(a1)}
  /* trong chương trình */
  {const s2=pstmt;pstmt=(R,F,s,t)=>{const r=lcmd(t);if(r===null)return s2(R,F,s,t);R.ll=null;
    if(r.list)st.lans=r.list.slice();else{st.ans=r.v;R.lv=r.v}
    if(s.sep==='disp'){if(r.list)ptext(R,pfmtL(r.list));else pnum(R,r.v);R.lv=null;R.wait={k:'disp'}}else if(r.list)R.ll=pfmtL(r.list)}}
  /* trình soạn chương trình: F4 MENU > LIST > Srt-A, Srt-D (bảng lệnh PRGM tr. 8-50); các mục khác của MENU chưa làm */
  PM.MENU=[['STAT','MAT','LIST','GRPH','DYNA','▷'],['TABL','RECR','','','','▷']];PM.LIST=[['Srt-A','Srt-D','','','','']];Object.assign(PMK,{'Srt-A':'lsorta','Srt-D':'lsortd'});
  {const k0=pedKey;pedKey=a=>{if(!PG.pm&&a==='F4'){PG.pm={m:'MENU',p:0};return}k0(a)}}
  {const k1=pmKey;pmKey=a=>{const Q=PG.pm;if(Q.m==='MENU'||Q.m==='LIST'){if(a==='exit'){PG.pm=Q.m==='LIST'?{m:'MENU',p:0}:null;return true}
      if(Q.m==='MENU'&&a==='F3'&&Q.p%2===0){PG.pm={m:'LIST',p:0};return true}}return k1(a)}}
  /* STAT, bảng List: ▷ TOOL > SRT·A, SRT·D, hỏi "How Many Lists?:" rồi số List (tr. 3-4, 3-5) */
  SBAR[1][0]='TOOL';SBAR.tool=['SRT·A','SRT·D','','','',''];
  const ORD=['Base','Second','Third','Fourth','Fifth','Sixth'];
  {const d0=drawStat;drawStat=()=>{d0();const Q=SD.srt;if(!Q||SD.scr!=='list')return;
    const l1=Q.n?(Q.n===1?'Select List':'Select '+ORD[Q.ls.length]+' List'):'How Many Lists?:',l2=Q.n?'List No:'+Q.inp:Q.inp;
    fill(2,14,124,28,0);rect(2,14,124,28);txt(6,18,l1);txt(6,28,l2);cursorAt(6+[...l2].length*6,28)}}
  {const k0=statKey;statKey=a=>{const Q=SD.srt;
    if(Q&&SD.scr==='list'){const d=/^d(\d)$/.exec(a);if(d){if(Q.inp.length<2)Q.inp+=d[1];return}if(a==='del'){Q.inp=Q.inp.slice(0,-1);return}if(a==='exit'||a==='ac'){SD.srt=null;return}
      if(a==='exe'){const v=+Q.inp;Q.inp='';if(!Q.n){if(v>=1&&v<=6)Q.n=v;return}if(v<1||v>SD.L.length)return;Q.ls.push(v);
        if(Q.ls.length===Q.n){SD.srt=null;try{lsort(Q.ls,Q.d)}catch(e){errPop(e)}}}return}
    if(SD.scr==='list'&&SD.bar==='tool'){if(a==='F1'||a==='F2'){SD.srt={d:a==='F2',n:0,ls:[],inp:''};SD.bar=1}else if(a==='exit')SD.bar=1;return}
    if(SD.scr==='list'&&SD.bar===1&&a==='F1'&&!SD.ed){SD.bar='tool';return}
    k0(a)}}
  /* ================= Bước 20 (09/12/2026): TVM CASH 'LIST, LIST (HDSD tr. 7-6) ================= */
  TVF.CASH.bar=['NPV','IRR','PBP','NFV','\'LIST','LIST'];
  /* F5 'LIST: mở bảng List (dùng chung bảng STAT), EXIT về màn hình Cash Flow; F6 LIST: hỏi số List cho Csh */
  {const d0=drawTvm;drawTvm=()=>{d0();const T_=st.tvm;if(T_.scr==='form'&&T_.k==='CASH'&&T_.lp){fill(14,20,100,18,0);rect(14,20,100,18);txt(18,25,'List No: 1 to 6');fbar(['','','','','',''])}}}
  {const k0=tvmKey;tvmKey=a=>{const T_=st.tvm;if(T_.scr!=='form'||T_.k!=='CASH'||T_.ed||T_.dt)return k0(a);
    if(T_.lp){const d=/^d([1-6])$/.exec(a);if(d){FIN.csh=+d[1]-1;T_.lp=false}else if(a==='exit')T_.lp=false;return}
    if(a==='F5'){Object.assign(SD,{scr:'list',bar:0,c:FIN.csh,r:0,ed:null,back:'tvm'});st.app='stat';return}
    if(a==='F6'){lqOpen('',n=>{FIN.csh=n});return}
    k0(a)}}
  {const d1=drawStat;drawStat=()=>{d1();if(SD.back==='tvm'&&SD.scr==='list'&&!SD.srt)fbar(['','','','','',''])}}
  {const k1=statKey;statKey=a=>{if(SD.back!=='tvm')return k1(a);
    if(a==='exit'&&!SD.ed||a==='quit'){SD.back=null;st.app='tvm';return}
    if(/^F\d$/.test(a)&&!SD.ed)return;k1(a)}}
  {const m0=act;act=a=>{if(a==='menu'&&SD.back)SD.back=null;return m0(a)}}
  /* ================= Bước 21 (09/12/2026): List→Mat (OPTN > LIST > L→M, tr. 3-6), List 1 đến 26 (tr. 3-1) ================= */
  while(SD.L.length<26)SD.L.push([]);
  for(let i=6;i<26;i++)Object.defineProperty(EXS,'LST_'+(i+1),{get:()=>SD.L[i].slice(),enumerable:true,configurable:true});
  TK.ltm=['List→Mat(',' _ltm('];
  /* mỗi List thành một cột của ma trận, kết quả vào MatAns; các List phải cùng số phần tử */
  EXS._ltm=(...a)=>{const Ls=a.map(LA),m=Ls[0]&&Ls[0].length;if(!m||Ls.some(L=>L.length!==m))throw{g9:'Dim'};return MM().matrix([...Array(m)].map((_,i)=>Ls.map(L=>L[i])))};
  /* ================= Bước 22 (09/12/2026): GRPH, Trace trên đồ thị TVM (tr. 7-2, 7-6): con trỏ ở đầu cột đang Trace ================= */
  {const d0=drawTgr;drawTgr=()=>{d0();const G=st.tvm.gr;if(G.ti==null)return;const b=G.b,xs=b.map(q=>q[0]),x0=Math.min(...xs),x1=Math.max(...xs),m=Math.max(1e-300,...b.map(q=>Math.abs(q[1]))),y0=28;
    /* cột ứng với điểm Trace: CASH, AMT, DEPR theo thứ tự; SMPL, CMPD, BOND theo đầu, giữa, cuối */
    const n=G.tr.length,k=n===b.length?G.ti:G.ti===0?0:G.ti===n-1?b.length-1:Math.min(1,b.length-1),q=b[k];if(!q)return;
    const p=4+Math.round((q[0]-x0)/((x1-x0)||1)*118),h=Math.round(Math.abs(q[1])/m*24),y=Math.min(46,q[1]>0?y0-h:y0+h);cross(p,y)}}
  /* ================= Bước 23 (09/12/2026): hộp hỏi số List nhận 1 đến 26 (gõ số, EXE) ================= */
  st.lq=null;
  /* mở hộp; s là chữ số đã bấm (nếu có), f(n) nhận chỉ số List bắt đầu từ 0 */
  function lqOpen(s,f){st.lq={inp:s||'',f}}
  function lqDraw(){const Q=st.lq;if(!Q)return;fill(10,16,108,26,0);rect(10,16,108,26);txt(14,19,'List No: 1 to 26');const s=':'+Q.inp;txt(14,30,s);cursorAt(14+[...s].length*6,30);fill(0,56,W,8,0);fbar(['','','','','',''])}
  {const d0=drawSetup2;drawSetup2=()=>{d0();lqDraw()}}{const d1=drawStat;drawStat=()=>{d1();lqDraw()}}{const d2=drawTvm;drawTvm=()=>{d2();lqDraw()}}
  {const a0=act;act=a=>{const Q=st.lq;if(!Q)return a0(a);
    const d=/^d(\d)$/.exec(a);if(d){if(Q.inp.length<2)Q.inp+=d[1];return}
    if(a==='del'){Q.inp=Q.inp.slice(0,-1);return}
    if(a==='exe'){const n=+Q.inp;if(Q.inp&&Number.isInteger(n)&&n>=1&&n<=SD.L.length){st.lq=null;Q.f(n-1)}else Q.inp='';return}
    if(a==='exit'||a==='ac'){st.lq=null;return}
    if(a==='menu'){st.lq=null;return a0(a)}}}
  /* ================= Bước 24 (09/12/2026): màn hình ListAns (tr. 1-18, hình ở tr. 2-25) ================= */
  /* Line: mọi kết quả List mở ListAns; Math: List quá 20 phần tử mở ListAns, còn lại hiện {…} ngay trên dòng */
  st.la=null;
  function lansOpen(L){st.la={L:L.slice(),r:0,c:0,top:0,left:0};st.app='lans'}
  function drawLans(){const V=st.la,L=V.L;
    drawGrid(V,{nr:L.length,nc:1,vc:1,vr:6,iw:11,cw:50,y0:8,hdr:()=>[''],hsm:true,get:r=>L[r],idx:r=>String(r+1)});
    fill(0,0,W,8,0);txt(0,1,'Ans',{small:true});gBottom(V,L[V.r]);fbar(['','','','','',''])}
  function lansKey(a){const V=st.la,n=V.L.length;
    if(a==='up')V.r=Math.max(0,V.r-1);else if(a==='down')V.r=Math.min(n-1,V.r+1);else if(a==='exit'||a==='ac'||a==='exe'||a==='quit'){st.app='run';st.la=null}}
  {const r0=runRes;runRes=(r,P0,h)=>{r0(r,P0,h);if(r.list&&!P0.mt&&(st.io!=='Math'||r.list.length>20)){if(st.io==='Math')h.out='ListAns';lansOpen(r.list)}}}
  /* ================= Bước 25 (09/12/2026): SETUP Label On/Off (tr. 1-31, 5-9); nhãn CASH, TIME trên đồ thị TVM (tr. 7-1) ================= */
  st.label='Off';
  /* trục có nhãn: GRAPH ghi X, Y; TVM ghi CASH (trục đứng), TIME (trục ngang); vị trí chữ chưa xác minh */
  {const a0=axes;axes=()=>{a0();if(st.label!=='On')return;const ax=X2P(0),ay=Y2P(0);
    if(ax>=0&&ax<=126)txt(Math.min(ax+2,120),0,'Y',{small:true});if(ay>=0&&ay<=62)txt(122,ay>6?ay-6:ay+2,'X',{small:true})}}
  {const d0=drawTgr;drawTgr=()=>{d0();if(st.label!=='On')return;txt(1,0,'CASH',{small:true});txt(110,30,'TIME',{small:true})}}
  /* ================= Bước 26 (09/12/2026): SETUP Grid, Axes (tr. 1-31, 5-9) ================= */
  st.grid='Off';st.axes='On';
  /* Grid On: chấm tại các giao điểm bội của Xscale, Yscale; Axes Off: bỏ trục (và nhãn) */
  {const a0=axes;axes=()=>{const V=st.vw;
    if(st.grid==='On'&&V.xscl>0&&V.yscl>0&&(V.xmax-V.xmin)/V.xscl<=127&&(V.ymax-V.ymin)/V.yscl<=63){
      for(let i=Math.ceil(V.xmin/V.xscl);i*V.xscl<=V.xmax;i++)for(let j=Math.ceil(V.ymin/V.yscl);j*V.yscl<=V.ymax;j++){const p=X2P(i*V.xscl),q=Y2P(j*V.yscl);if(p>=0&&p<=126&&q>=0&&q<=62)px(p,q)}}
    if(st.axes!=='Off')a0()}}
  /* ================= Bước 27 (09/12/2026): SETUP Coord, Derivative (tr. 1-31, 5-22, 5-30) ================= */
  st.coord='On';st.deriv='Off';
  /* đạo hàm số tại x (sai phân trung tâm) */
  const dnum=(f,x)=>{const h=1e-5*(Math.abs(x)+1),a=f(x+h),b=f(x-h);return isFinite(a)&&isFinite(b)?+((a-b)/(2*h)).toPrecision(10):NaN};
  /* Coord Off: không hiện tọa độ con trỏ */
  {const b0=bottomXY;bottomXY=(x,y)=>{if(st.coord==='Off'){fill(0,56,W,8,0);return}b0(x,y)}}
  /* Derivative On: Trace hiện dY/dX (đồ thị Y=) */
  /* Bước 28: dY/dX căn phải trên dòng X, Y (hình tr. 5-31); đồ thị cực hiện dr/dθ, tham số hiện dY/dX = (dY/dT)/(dX/dT) */
  {const d0=drawTrace2;drawTrace2=()=>{d0();if(st.deriv!=='On')return;const r=trCur();if(!r)return;const ty=r.ty||'Y';let lab,d;
    if(ty==='Y'){const f=fnOf(r.o.f.t);if(!f)return;lab='dY/dX=';d=dnum(f,r.x)}
    else if(ty==='r'){const f=fnV(r.o.f.t,'theta');if(!f)return;lab='dr/dθ=';d=dnum(f,r.t)}
    else if(ty==='P'){const fx=fnV(r.o.f.t,'T'),fy=fnV(r.o.f.t2,'T');if(!fx||!fy)return;const a=dnum(fx,r.t),b=dnum(fy,r.t);lab='dY/dX=';d=a?+(b/a).toPrecision(10):NaN}
    else return;
    const s=lab+(isFinite(d)?fmtN(d,8):'ERROR'),y=ty==='Y'?48:40;fill(W-[...s].length*6,y,[...s].length*6,8,0);txt(W-[...s].length*6,y,s)}}
  /* Derivative On: bảng số thêm cột đạo hàm ngay sau mỗi cột Y */
  {const t0=drawTview;drawTview=()=>{const V=st.tv;if(st.deriv==='On'&&V.dvRows!==V.rows&&V.fx.length){
      const fs=V.fx.map(o=>fnOf(o.f.t)),fx=[],rows=V.rows.map(r=>{const o=[r[0]];fs.forEach((f,i)=>{o.push(r[i+1],f?dnum(f,r[0]):NaN)});return o});
      V.fx.forEach(o=>{fx.push(o,Object.assign({},o,{dv:true}))});V.fx=fx;V.rows=rows;V.dvRows=rows}
    t0();const c=V.fx[V.c-1];if(c&&c.dv){fill(0,0,31,8,0);txt(0,0,'dy/dx')}}}
  /* ---------- PYTHON (10/12/2026): bộ dịch một phần ngôn ngữ Python sang JavaScript, chạy ngay trên trình duyệt.
     Có: số nguyên lớn tùy ý (BigInt), số thực, chuỗi, list, tuple, dict, range; if/elif/else, while, for, def (tham số mặc định), return, break, continue, pass,
     try/except, global, import math, random, casioplot; print, input, len, int, float, str, abs, round, min, max, sum, sorted, list, range, enumerate, zip, divmod, pow, chr, ord, bool, type;
     list comprehension, f-string; phương thức chuỗi, list, dict thông dụng.
     Chưa có: class, lambda, with, yield, set, số phức, slice gán, nhiều vế for trong list comprehension. Câu báo lỗi theo kiểu MicroPython nhưng chưa đối chiếu chữ với máy thật. */
  const PY=(()=>{
    class PyErr{constructor(t,m){this.t=t;this.m=m}}
    const E=(t,m)=>new PyErr(t,m);
    const KW=new Set(['False','None','True','and','as','assert','break','class','continue','def','del','elif','else','except','finally','for','from','global','if','import','in','is','lambda','nonlocal','not','or','pass','raise','return','try','while','with','yield']);
    /* ---- tách từ ---- */
    function lex(src){const T=[],ind=[0];let i=0,ln=1,depth=0,bol=true;const n=src.length;
      const push=(t,v)=>T.push({t,v,ln});
      while(i<n){
        if(bol&&depth===0){let c=0,j=i;while(j<n&&(src[j]===' '||src[j]==='\t')){c+=src[j]==='\t'?4:1;j++}
          if(j>=n)break;if(src[j]==='\n'||src[j]==='#'||src[j]==='\r'){while(j<n&&src[j]!=='\n')j++;i=j+1;ln++;continue}
          i=j;bol=false;if(c>ind[ind.length-1]){ind.push(c);push('INDENT')}else{while(c<ind[ind.length-1]){ind.pop();push('DEDENT')}if(c!==ind[ind.length-1])throw Object.assign(E('IndentationError','unindent does not match any outer indentation level'),{ln})}}
        const ch=src[i];
        if(ch==='\n'){if(depth===0){push('NL');bol=true}i++;ln++;continue}
        if(ch===' '||ch==='\t'||ch==='\r'){i++;continue}
        if(ch==='#'){while(i<n&&src[i]!=='\n')i++;continue}
        if(ch==='\\'&&src[i+1]==='\n'){i+=2;ln++;continue}
        let m;
        if((m=/^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?)/.exec(src.slice(i,i+400)))&&m[0]){const s=m[0].replace(/_/g,'');
          if(/^0[xXbBoO]/.test(s))push('INT',BigInt(s));else if(/[.eE]/.test(s))push('FLT',parseFloat(s));else push('INT',BigInt(s));i+=m[0].length;continue}
        if((m=/^([rRfFbBuU]{0,2})('''|"""|'|")/.exec(src.slice(i,i+6)))&&(m[1]===''||/^[A-Za-z]+$/.test(m[1]))){
          const pre=m[1].toLowerCase(),q=m[2];let j=i+m[0].length,s='';
          for(;;){if(j>=n)throw Object.assign(E('SyntaxError','unterminated string'),{ln});if(src.startsWith(q,j)){j+=q.length;break}
            let c=src[j];if(c==='\n'){if(q.length===1)throw Object.assign(E('SyntaxError','unterminated string'),{ln});ln++}
            if(c==='\\'&&!pre.includes('r')){const d=src[j+1];j+=2;s+=({n:'\n',t:'\t','\\':'\\',"'":"'",'"':'"',r:'\r','0':'\0','\n':''})[d]??('\\'+d);continue}
            s+=c;j++}
          push(pre.includes('f')?'FSTR':'STR',s);i=j;continue}
        if((m=/^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i,i+80)))){push(KW.has(m[0])?'KW':'NAME',m[0]);i+=m[0].length;continue}
        m=/^(\*\*=|\/\/=|>>=|<<=|\*\*|\/\/|==|!=|<=|>=|<<|>>|->|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|[-+*\/%<>=()\[\]{},:.;@&|^~])/.exec(src.slice(i,i+4));
        if(!m)throw Object.assign(E('SyntaxError','invalid syntax'),{ln});
        if('([{'.includes(m[0]))depth++;if(')]}'.includes(m[0]))depth=Math.max(0,depth-1);push('OP',m[0]);i+=m[0].length}
      if(!bol)push('NL');while(ind.length>1){ind.pop();push('DEDENT')}push('EOF');return T}
    /* ---- phân tích cú pháp ---- */
    function parse(src){const T=lex(src);let p=0;
      const pk=(o=0)=>T[p+o],nx=()=>T[p++],is=(t,v)=>{const k=T[p];return k.t===t&&(v===undefined||k.v===v)},
        isop=v=>is('OP',v),iskw=v=>is('KW',v),
        need=(t,v)=>{if(!is(t,v))throw Object.assign(E('SyntaxError','invalid syntax'),{ln:T[p].ln});return nx()};
      function block(){need('OP',':');if(is('NL')){nx();need('INDENT');const b=[];while(!is('DEDENT')&&!is('EOF'))b.push(...stmt());need('DEDENT');return b}return simpleLine()}
      function simpleLine(){const b=[simple()];while(isop(';')){nx();if(is('NL'))break;b.push(simple())}need('NL');return b}
      function stmt(){const t=pk(),ln=t.ln;
        if(t.t==='KW'){
          if(t.v==='if'){nx();const br=[[expr(),block()]];let els=null;for(;;){if(iskw('elif')){nx();br.push([expr(),block()]);continue}if(iskw('else')){nx();els=block()}break}return[{k:'if',br,els,ln}]}
          if(t.v==='while'){nx();const c=expr(),b=block();if(iskw('else')){nx();block()}return[{k:'while',c,b,ln}]}
          if(t.v==='for'){nx();const tg=targetList();need('KW','in');const it=exprList(),b=block();if(iskw('else')){nx();block()}return[{k:'for',tg,it,b,ln}]}
          if(t.v==='def'){nx();const name=need('NAME').v;need('OP','(');const ps=[];let star=null;
            while(!isop(')')){if(isop('*')){nx();star=need('NAME').v}else{const pn=need('NAME').v;let d=null;if(isop(':')){nx();expr()}if(isop('=')){nx();d=expr()}ps.push({n:pn,d})}if(!isop(')'))need('OP',',')}
            nx();if(isop('->')){nx();expr()}return[{k:'def',name,ps,star,b:block(),ln}]}
          if(t.v==='try'){nx();const b=block(),hs=[];let fin=null,els=null;
            while(iskw('except')){nx();let ty=null,as=null;if(!isop(':')){ty=expr();if(iskw('as')){nx();as=need('NAME').v}}hs.push({ty,as,b:block()})}
            if(iskw('else')){nx();els=block()}if(iskw('finally')){nx();fin=block()}return[{k:'try',b,hs,els,fin,ln}]}
          if(t.v==='class'||t.v==='with'||t.v==='lambda'||t.v==='yield'||t.v==='nonlocal')throw Object.assign(E('SyntaxError',"'"+t.v+"' not supported"),{ln})}
        return simpleLine().map(s=>Object.assign(s,{ln:s.ln||ln}))}
      function simple(){const t=pk(),ln=t.ln;
        if(t.t==='KW'){
          if(t.v==='pass'){nx();return{k:'pass',ln}}if(t.v==='break'){nx();return{k:'break',ln}}if(t.v==='continue'){nx();return{k:'cont',ln}}
          if(t.v==='return'){nx();return{k:'ret',v:is('NL')||isop(';')?null:exprList(),ln}}
          if(t.v==='global'){nx();const ns=[need('NAME').v];while(isop(',')){nx();ns.push(need('NAME').v)}return{k:'global',ns,ln}}
          if(t.v==='del'){nx();return{k:'del',tg:exprList(),ln}}
          if(t.v==='raise'){nx();return{k:'raise',v:is('NL')?null:expr(),ln}}
          if(t.v==='assert'){nx();const c=expr();let m=null;if(isop(',')){nx();m=expr()}return{k:'assert',c,m,ln}}
          if(t.v==='import'){nx();const ms=[];do{if(ms.length)nx();let n=need('NAME').v;while(isop('.')){nx();n+='.'+need('NAME').v}let as=n;if(iskw('as')){nx();as=need('NAME').v}ms.push({n,as})}while(isop(','));return{k:'import',ms,ln}}
          if(t.v==='from'){nx();let n=need('NAME').v;while(isop('.')){nx();n+='.'+need('NAME').v}need('KW','import');if(isop('*')){nx();return{k:'from',n,all:true,ln}}
            const par=isop('(');if(par)nx();const ns=[];do{if(ns.length)nx();if(par&&isop(')'))break;const a=need('NAME').v;let as=a;if(iskw('as')){nx();as=need('NAME').v}ns.push({n:a,as})}while(isop(','));if(par)need('OP',')');return{k:'from',n,ns,ln}}}
        const e=exprList();
        if(isop('=')){const tgs=[e];let v;for(;;){nx();v=exprList();if(isop('='))tgs.push(v);else break}tgs.forEach(chkTarget);return{k:'asg',tgs,v,ln}}
        const aug=pk();if(aug.t==='OP'&&/^(\+|-|\*|\/|\/\/|%|\*\*|&|\||\^|<<|>>)=$/.test(aug.v)){nx();chkTarget(e);return{k:'aug',op:aug.v.slice(0,-1),tg:e,v:exprList(),ln}}
        return{k:'expr',e,ln}}
      function chkTarget(e){if(e.k==='name'||e.k==='idx'||e.k==='attr')return;if(e.k==='tuple'||e.k==='list'){e.items.forEach(chkTarget);return}throw Object.assign(E('SyntaxError',"can't assign to expression"),{ln:pk().ln})}
      function targetList(){const a=[orExpr0()];while(isop(',')){nx();if(iskw('in'))break;a.push(orExpr0())}return a.length===1?a[0]:{k:'tuple',items:a}}
      function orExpr0(){return bitor()}
      function exprList(){const e=expr();if(!isop(','))return e;const a=[e];while(isop(',')){nx();if(is('NL')||isop('=')||isop(')')||isop(';')||is('KW')&&pk().v!=='not'&&pk().v!=='None'&&pk().v!=='True'&&pk().v!=='False'&&pk().v!=='lambda')break;a.push(expr())}return{k:'tuple',items:a}}
      function expr(){const a=orE();if(iskw('if')&&!inComp){nx();const c=orE();need('KW','else');const b=expr();return{k:'ifx',c,a,b}}return a}
      let inComp=0;
      function orE(){let a=andE();while(iskw('or')){nx();a={k:'or',a,b:andE()}}return a}
      function andE(){let a=notE();while(iskw('and')){nx();a={k:'and',a,b:notE()}}return a}
      function notE(){if(iskw('not')){nx();return{k:'not',a:notE()}}return cmpE()}
      function cmpE(){const a=bitor(),ops=[],xs=[a];for(;;){const t=pk();let op=null;
          if(t.t==='OP'&&['<','>','==','!=','<=','>='].includes(t.v)){nx();op=t.v}
          else if(t.t==='KW'&&t.v==='in'){nx();op='in'}else if(t.t==='KW'&&t.v==='not'&&pk(1).t==='KW'&&pk(1).v==='in'){nx();nx();op='not in'}
          else if(t.t==='KW'&&t.v==='is'){nx();if(iskw('not')){nx();op='is not'}else op='is'}
          if(!op)break;ops.push(op);xs.push(bitor())}
        return ops.length?{k:'cmp',ops,xs}:a}
      const bin=(next,ops)=>()=>{let a=next();while(pk().t==='OP'&&ops.includes(pk().v)){const op=nx().v;a={k:'bin',op,a,b:next()}}return a};
      const unary=()=>{if(pk().t==='OP'&&['-','+','~'].includes(pk().v)){const op=nx().v;return{k:'un',op,a:unary()}}return power()};
      const term=bin(unary,['*','/','//','%','@']),arith=bin(term,['+','-']),shift=bin(arith,['<<','>>']),band=bin(shift,['&']),bxor=bin(band,['^']),bitor=bin(bxor,['|']);
      function power(){const a=postfix();if(isop('**')){nx();return{k:'bin',op:'**',a,b:unary()}}return a}
      function postfix(){let a=atom();for(;;){
          if(isop('(')){nx();const args=[],kw=[];let star=null;while(!isop(')')){if(isop('*')){nx();star=expr()}else if(is('NAME')&&pk(1).t==='OP'&&pk(1).v==='='){const n=nx().v;nx();kw.push([n,expr()])}else{const e=expr();if(iskw('for')){args.push(comp(e,')'));break}args.push(e)}if(!isop(')'))need('OP',',')}nx();a={k:'call',f:a,args,kw,star};continue}
          if(isop('[')){nx();const sub=[];let one=true;do{if(sub.length)nx();if(isop(']'))break;let lo=null,hi=null,st=null,sl=false;if(!isop(':'))lo=expr();if(isop(':')){sl=true;nx();if(!isop(']')&&!isop(':')&&!isop(','))hi=expr();if(isop(':')){nx();if(!isop(']')&&!isop(','))st=expr()}}sub.push(sl?{k:'slice',lo,hi,st}:lo)}while(isop(','));if(sub.length>1)one=false;need('OP',']');
            a={k:'idx',o:a,i:one?sub[0]:{k:'tuple',items:sub}};continue}
          if(isop('.')){nx();a={k:'attr',o:a,n:need('NAME').v};continue}
          return a}}
      function comp(e,close){inComp++;need('KW','for');const tg=targetList();need('KW','in');const it=orE();let c=null;if(iskw('if')){nx();c=orE()}inComp--;
        if(iskw('for'))throw Object.assign(E('SyntaxError','nested comprehension not supported'),{ln:pk().ln});return{k:'comp',e,tg,it,c}}
      function atom(){const t=nx();
        if(t.t==='INT')return{k:'int',v:t.v};if(t.t==='FLT')return{k:'flt',v:t.v};
        if(t.t==='STR'||t.t==='FSTR'){const parts=[];let cur=t;for(;;){parts.push(cur.t==='FSTR'?fparse(cur.v,cur.ln):{k:'str',v:cur.v});if(is('STR')||is('FSTR'))cur=nx();else break}
          if(parts.length===1)return parts[0];return{k:'cat',parts}}
        if(t.t==='NAME')return{k:'name',n:t.v};
        if(t.t==='KW'){if(t.v==='True')return{k:'const',v:true};if(t.v==='False')return{k:'const',v:false};if(t.v==='None')return{k:'const',v:null};
          if(t.v==='lambda')throw Object.assign(E('SyntaxError',"'lambda' not supported"),{ln:t.ln})}
        if(t.t==='OP'){
          if(t.v==='('){if(isop(')')){nx();return{k:'tuple',items:[]}}const e=expr();if(iskw('for')){const c=comp(e,')');need('OP',')');c.gen=true;return c}
            if(isop(')')){nx();return e}const items=[e];while(isop(',')){nx();if(isop(')'))break;items.push(expr())}need('OP',')');return{k:'tuple',items}}
          if(t.v==='['){if(isop(']')){nx();return{k:'list',items:[]}}const e=expr();if(iskw('for')){const c=comp(e,']');need('OP',']');return c}const items=[e];while(isop(',')){nx();if(isop(']'))break;items.push(expr())}need('OP',']');return{k:'list',items}}
          if(t.v==='{'){const items=[];if(isop('}')){nx();return{k:'dict',items}}do{if(items.length)nx();if(isop('}'))break;const k=expr();if(!isop(':'))throw Object.assign(E('SyntaxError','set not supported'),{ln:t.ln});nx();items.push([k,expr()])}while(isop(','));need('OP','}');return{k:'dict',items}}}
        throw Object.assign(E('SyntaxError','invalid syntax'),{ln:t.ln})}
      function fparse(s,ln){const parts=[];let i=0,lit='';while(i<s.length){const c=s[i];
          if(c==='{'&&s[i+1]==='{'){lit+='{';i+=2;continue}if(c==='}'&&s[i+1]==='}'){lit+='}';i+=2;continue}
          if(c==='{'){if(lit)parts.push({k:'str',v:lit});lit='';let d=1,j=i+1;while(j<s.length&&d){if(s[j]==='{')d++;else if(s[j]==='}')d--;if(d)j++}
            let inner=s.slice(i+1,j),spec='';const ci=inner.search(/:(?![^[(]*[\])])/);if(ci>=0){spec=inner.slice(ci+1);inner=inner.slice(0,ci)}
            const sub=parse(inner.trim()+'\n');if(sub.length!==1||sub[0].k!=='expr')throw Object.assign(E('SyntaxError','bad f-string'),{ln});parts.push({k:'fmt',e:sub[0].e,spec});i=j+1;continue}
          lit+=c;i++}if(lit)parts.push({k:'str',v:lit});return{k:'cat',parts}}
      const prog=[];while(!is('EOF')){if(is('NL')){nx();continue}prog.push(...stmt())}return prog}
    /* ---- sinh mã JavaScript ---- */
    function gen(prog){let tmp=0;const scopes=[];
      const J=JSON.stringify,id=n=>'L_'+n;
      function assigned(body,set,glob){for(const s of body){switch(s.k){
          case'asg':s.tgs.forEach(t=>tnames(t,set));break;case'aug':tnames(s.tg,set);break;case'for':tnames(s.tg,set);assigned(s.b,set,glob);break;
          case'if':s.br.forEach(b=>assigned(b[1],set,glob));if(s.els)assigned(s.els,set,glob);break;case'while':assigned(s.b,set,glob);break;
          case'try':assigned(s.b,set,glob);s.hs.forEach(h=>{if(h.as)set.add(h.as);assigned(h.b,set,glob)});if(s.els)assigned(s.els,set,glob);if(s.fin)assigned(s.fin,set,glob);break;
          case'def':set.add(s.name);break;case'import':s.ms.forEach(m=>set.add(m.as.split('.')[0]));break;case'from':if(s.ns)s.ns.forEach(m=>set.add(m.as));break;case'global':s.ns.forEach(n=>glob.add(n));break}}}
      function tnames(t,set){if(t.k==='name')set.add(t.n);else if(t.k==='tuple'||t.k==='list')t.items.forEach(x=>tnames(x,set))}
      const isLocal=n=>{for(let i=scopes.length-1;i>=0;i--)if(scopes[i].has(n))return true;return false};
      const rd=n=>isLocal(n)?`$.chk(${id(n)},${J(n)})`:`$.gv(G,${J(n)})`;
      const wr=(n,v)=>isLocal(n)?`${id(n)}=${v}`:`G[${J(n)}]=${v}`;
      function asg(t,v){if(t.k==='name')return wr(t.n,v)+';';if(t.k==='idx')return`$.si(${ex(t.o)},${ex(t.i)},${v});`;if(t.k==='attr')return`$.sa(${ex(t.o)},${J(t.n)},${v});`;
        const u='_u'+(tmp++);return`{const ${u}=$.unpack(${v},${t.items.length});`+t.items.map((x,i)=>asg(x,`${u}[${i}]`)).join('')+'}'}
      function ex(e){switch(e.k){
          case'int':return e.v+'n';case'flt':return'('+(Object.is(e.v,Infinity)?'Infinity':String(e.v))+')';case'str':return J(e.v);case'const':return J(e.v);
          case'cat':return'('+e.parts.map(x=>x.k==='fmt'?`$.fmt(${ex(x.e)},${J(x.spec)})`:ex(x)).join('+')+')';
          case'name':return rd(e.n);
          case'tuple':return`$.tup([${e.items.map(ex).join(',')}])`;case'list':return`[${e.items.map(ex).join(',')}]`;
          case'dict':return`$.dict([${e.items.map(([k,v])=>`[${ex(k)},${ex(v)}]`).join(',')}])`;
          case'bin':return`$.b(${J(e.op)},${ex(e.a)},${ex(e.b)})`;case'un':return`$.u(${J(e.op)},${ex(e.a)})`;
          case'not':return`!$.t(${ex(e.a)})`;case'and':return`((_)=>$.t(_)?(${ex(e.b)}):_)(${ex(e.a)})`;case'or':return`((_)=>$.t(_)?_:(${ex(e.b)}))(${ex(e.a)})`;
          case'ifx':return`($.t(${ex(e.c)})?(${ex(e.a)}):(${ex(e.b)}))`;
          case'cmp':{if(e.ops.length===1)return`$.c(${J(e.ops[0])},${ex(e.xs[0])},${ex(e.xs[1])})`;const vs=e.xs.map((_,i)=>'_c'+i);
            return`((${vs.join(',')})=>${e.ops.map((o,i)=>`$.c(${J(o)},${vs[i]},${vs[i+1]})`).join('&&')})(${e.xs.map(ex).join(',')})`}
          case'call':return`$.call(${ex(e.f)},[${e.args.map(ex).join(',')}${e.star?(e.args.length?',':'')+'...$.it('+ex(e.star)+')':''}],${e.kw.length?'{'+e.kw.map(([k,v])=>J(k)+':'+ex(v)).join(',')+'}':'null'})`;
          case'idx':return e.i&&e.i.k==='slice'?`$.sl(${ex(e.o)},${e.i.lo?ex(e.i.lo):'null'},${e.i.hi?ex(e.i.hi):'null'},${e.i.st?ex(e.i.st):'null'})`:`$.gi(${ex(e.o)},${ex(e.i)})`;
          case'attr':return`$.ga(${ex(e.o)},${J(e.n)})`;
          case'comp':{const s=new Set();tnames(e.tg,s);scopes.push(s);const r='_r'+(tmp++),v='_v'+(tmp++);
            const code=`(()=>{let ${[...s].map(id).join(',')};const ${r}=[];for(const ${v} of $.it(${ex(e.it)})){$.tick();${asg(e.tg,v)}${e.c?`if($.t(${ex(e.c)}))`:''}${r}.push(${ex(e.e)})}return ${r}})()`;scopes.pop();return code}
          case'slice':throw E('SyntaxError','invalid syntax')}
        throw E('SyntaxError','invalid syntax')}
      function st(s){const L=`$.ln=${s.ln};`;switch(s.k){
          case'pass':return L;case'break':return L+'break;';case'cont':return L+'continue;';
          case'expr':return L+`$.ev(${ex(s.e)});`;
          case'asg':{const v='_a'+(tmp++);return L+`{const ${v}=${ex(s.v)};`+s.tgs.map(t=>asg(t,v)).join('')+'}'}
          case'aug':{if(s.tg.k==='idx'){const o='_o'+(tmp++),i='_i'+(tmp++);return L+`{const ${o}=${ex(s.tg.o)},${i}=${ex(s.tg.i)};$.si(${o},${i},$.b(${J(s.op)},$.gi(${o},${i}),${ex(s.v)}))}`}
            return L+asg(s.tg,`$.b(${J(s.op)},${ex(s.tg)},${ex(s.v)},1)`)}
          case'if':return L+s.br.map(([c,b],i)=>(i?'else ':'')+`if($.t(${ex(c)})){${blk(b)}}`).join('')+(s.els?`else{${blk(s.els)}}`:'');
          case'while':return L+`while($.t(${ex(s.c)})){$.tick();${blk(s.b)}}`;
          case'for':{const v='_f'+(tmp++);return L+`for(const ${v} of $.it(${ex(s.it)})){$.tick();${asg(s.tg,v)}${blk(s.b)}}`}
          case'ret':return L+`return ${s.v?ex(s.v):'null'};`;
          case'global':return L;
          case'del':{const t=s.tg;if(t.k==='idx')return L+`$.di(${ex(t.o)},${ex(t.i)});`;if(t.k==='name')return L+(isLocal(t.n)?`${id(t.n)}=undefined;`:`$.dg(G,${J(t.n)});`);throw E('SyntaxError','invalid syntax')}
          case'raise':return L+`throw $.raise(${s.v?ex(s.v):'null'});`;
          case'assert':return L+`if(!$.t(${ex(s.c)}))throw $.err("AssertionError",${s.m?`$.str(${ex(s.m)})`:'""'});`;
          case'import':return L+s.ms.map(m=>wr(m.as.split('.')[0],`$.mod(${J(m.n)})`)+';').join('');
          case'from':return L+(s.all?`Object.assign(${scopes.length?'{}':'G'},$.mod(${J(s.n)}).d);`:s.ns.map(m=>wr(m.as,`$.ga($.mod(${J(s.n)}),${J(m.n)})`)+';').join(''));
          case'def':{const loc=new Set(s.ps.map(p=>p.n)),glob=new Set();if(s.star)loc.add(s.star);assigned(s.b,loc,glob);glob.forEach(g=>loc.delete(g));
            const dflt=s.ps.map(p=>p.d?ex(p.d):'undefined');scopes.push(loc);
            const others=[...loc].filter(n=>!s.ps.some(p=>p.n===n)&&n!==s.star);
            const body=`function(${s.ps.map(p=>id(p.n)).concat(s.star?[id(s.star)]:[]).join(',')}){${others.length?'let '+others.map(id).join(',')+';':''}${blk(s.b)}return null}`;scopes.pop();
            return L+wr(s.name,`$.def(${J(s.name)},${J(s.ps.map(p=>p.n))},[${dflt.join(',')}],${s.star?1:0},${body})`)+';'}
          case'try':{const ev='_e'+(tmp++);let h='';s.hs.forEach((x,i)=>{h+=(i?'else ':'')+(x.ty?`if($.match(${ev},${ex(x.ty)}))`:'')+`{${x.as?wr(x.as,ev)+';':''}${blk(x.b)}}`});
            if(s.hs.length)h+=(s.hs.every(x=>x.ty)?`else throw ${ev};`:'');
            return L+`try{${blk(s.b)}${s.els?blk(s.els):''}}`+(s.hs.length?`catch(${ev}){${ev}=$.wrap(${ev});${h}}`:'')+(s.fin?`finally{${blk(s.fin)}}`:(s.hs.length?'':'finally{}'))}}
        throw E('SyntaxError','invalid syntax')}
      const blk=b=>b.map(st).join('\n');
      return blk(prog)}
    /* ---- thư viện chạy ---- */
    const isInt=v=>typeof v==='bigint',isF=v=>typeof v==='number',isNum=v=>isInt(v)||isF(v)||typeof v==='boolean';
    const N=v=>typeof v==='boolean'?(v?1n:0n):v;
    class Tup extends Array{}class Dict{constructor(){this.m=new Map()}}class Rng{constructor(a,b,c){this.a=a;this.b=b;this.c=c}*[Symbol.iterator](){const{a,b,c}=this;if(c>0n)for(let i=a;i<b;i+=c)yield i;else for(let i=a;i>b;i+=c)yield i}get length(){const{a,b,c}=this;const n=c>0n?(b-a+c-1n)/c:(a-b-c-1n)/(-c);return n>0n?n:0n}}
    class Mod{constructor(n,d){this.n=n;this.d=d}}
    const typeName=v=>v===null?'NoneType':typeof v==='boolean'?'bool':isInt(v)?'int':isF(v)?'float':typeof v==='string'?'str':v instanceof Tup?'tuple':Array.isArray(v)?'list':v instanceof Dict?'dict':v instanceof Rng?'range':typeof v==='function'?'function':v instanceof Mod?'module':'object';
    const hkey=k=>{if(k===null)return'N';if(typeof k==='boolean')return'i'+(k?1:0);if(isInt(k))return'i'+k;if(isF(k))return Number.isInteger(k)?'i'+k:'f'+k;if(typeof k==='string')return's'+k;if(k instanceof Tup)return't'+k.map(hkey).join('\u0001');throw E('TypeError',"unhashable type: '"+typeName(k)+"'")};
    function frepr(x){if(isNaN(x))return'nan';if(!isFinite(x))return x>0?'inf':'-inf';if(Object.is(x,-0))return'-0.0';if(Number.isInteger(x)&&Math.abs(x)<1e16)return x.toFixed(1);
      let s=String(x);if(/e/.test(s)){let[m,e]=s.split('e');const sg=e[0]==='-'?'-':'+';e=e.replace(/^[+-]/,'');return m+'e'+sg+e.padStart(2,'0')}
      if(Math.abs(x)>=1e16){const t=x.toExponential();let[m,e]=t.split('e');return m+'e+'+e.replace(/^[+-]/,'').padStart(2,'0')}return s}
    function repr(v,d=0){if(d>20)return'...';if(v===null||v===undefined)return'None';if(v===true)return'True';if(v===false)return'False';if(isInt(v))return v.toString();if(isF(v))return frepr(v);
      if(typeof v==='string'){const q=v.includes("'")&&!v.includes('"')?'"':"'";return q+v.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/\t/g,'\\t').replace(new RegExp(q,'g'),'\\'+q)+q}
      if(v instanceof Tup)return'('+v.map(x=>repr(x,d+1)).join(', ')+(v.length===1?',':'')+')';if(Array.isArray(v))return'['+v.map(x=>repr(x,d+1)).join(', ')+']';
      if(v instanceof Dict)return'{'+[...v.m.values()].map(([k,x])=>repr(k,d+1)+': '+repr(x,d+1)).join(', ')+'}';
      if(v instanceof Rng)return'range('+v.a+', '+v.b+(v.c!==1n?', '+v.c:'')+')';if(v instanceof Mod)return"<module '"+v.n+"'>";
      if(typeof v==='function')return'<function '+(v.pyName||'')+'>';if(v instanceof PyErr)return v.t+"('"+v.m+"')";return String(v)}
    const str=v=>typeof v==='string'?v:v instanceof PyErr?v.m:repr(v);
    function truth(v){if(v===null||v===false||v===undefined)return false;if(v===true)return true;if(isInt(v))return v!==0n;if(isF(v))return v!==0;if(typeof v==='string'||Array.isArray(v))return v.length>0;if(v instanceof Dict)return v.m.size>0;if(v instanceof Rng)return v.length>0n;return true}
    function eq(a,b){a=N(a);b=N(b);if(isNum(a)&&isNum(b))return isInt(a)&&isInt(b)?a===b:Number(a)===Number(b);if(typeof a==='string'||typeof b==='string')return a===b;
      if(Array.isArray(a)&&Array.isArray(b)){if((a instanceof Tup)!==(b instanceof Tup)||a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(!eq(a[i],b[i]))return false;return true}
      if(a instanceof Dict&&b instanceof Dict){if(a.m.size!==b.m.size)return false;for(const[k,[,v]]of a.m){const o=b.m.get(k);if(!o||!eq(v,o[1]))return false}return true}return a===b}
    function lt(a,b){a=N(a);b=N(b);if(isNum(a)&&isNum(b))return a<b;if(typeof a==='string'&&typeof b==='string')return a<b;
      if(Array.isArray(a)&&Array.isArray(b)){for(let i=0;i<Math.min(a.length,b.length);i++){if(!eq(a[i],b[i]))return lt(a[i],b[i])}return a.length<b.length}
      throw E('TypeError',"unsupported types for <: '"+typeName(a)+"', '"+typeName(b)+"'")}
    const toF=v=>{v=N(v);if(isInt(v))return Number(v);if(isF(v))return v;throw E('TypeError',"can't convert "+typeName(v)+' to float')};
    const toI=v=>{v=N(v);if(isInt(v))return v;throw E('TypeError',"'"+typeName(v)+"' object cannot be interpreted as an integer")};
    function binop(op,a,b){const A=N(a),B=N(b),ty=()=>E('TypeError',"unsupported types for "+op+": '"+typeName(a)+"', '"+typeName(b)+"'");
      if(isNum(A)&&isNum(B)){
        if(isInt(A)&&isInt(B)){switch(op){case'+':return A+B;case'-':return A-B;case'*':return A*B;
            case'/':if(B===0n)throw E('ZeroDivisionError','division by zero');return Number(A)/Number(B);
            case'//':{if(B===0n)throw E('ZeroDivisionError','division by zero');const q=A/B;return(A%B!==0n&&((A<0n)!==(B<0n)))?q-1n:q}
            case'%':{if(B===0n)throw E('ZeroDivisionError','division by zero');const r=A%B;return r!==0n&&((r<0n)!==(B<0n))?r+B:r}
            case'**':if(B<0n)return Math.pow(Number(A),Number(B));if(B>100000n||(A!==0n&&A!==1n&&A!==-1n&&B*BigInt(A.toString(2).length)>400000n))throw E('MemoryError','');return A**B;
            case'&':return A&B;case'|':return A|B;case'^':return A^B;case'<<':return A<<B;case'>>':return A>>B}}
        const x=toF(A),y=toF(B);switch(op){case'+':return x+y;case'-':return x-y;case'*':return x*y;
          case'/':if(y===0)throw E('ZeroDivisionError','division by zero');return x/y;
          case'//':if(y===0)throw E('ZeroDivisionError','division by zero');return Math.floor(x/y);
          case'%':if(y===0)throw E('ZeroDivisionError','division by zero');{const r=x-y*Math.floor(x/y);return r}
          case'**':{if(x===0&&y<0)throw E('ZeroDivisionError','0.0 to a negative power');const r=Math.pow(x,y);if(isNaN(r)&&!isNaN(x)&&!isNaN(y))throw E('ValueError','math domain error');return r}}
        throw ty()}
      if(op==='+'){if(typeof A==='string'&&typeof B==='string')return A+B;if(A instanceof Tup&&B instanceof Tup)return Tup.from([...A,...B]);if(Array.isArray(A)&&Array.isArray(B)&&!(A instanceof Tup)&&!(B instanceof Tup))return[...A,...B]}
      if(op==='*'){const rep=(s,n)=>{n=Number(toI(n));if(n<=0)return typeof s==='string'?'':s instanceof Tup?new Tup():[];if(s.length*n>1e6)throw E('MemoryError','');if(typeof s==='string')return s.repeat(n);const r=s instanceof Tup?new Tup():[];for(let i=0;i<n;i++)r.push(...s);return r};
        if((typeof A==='string'||Array.isArray(A))&&isInt(B))return rep(A,B);if((typeof B==='string'||Array.isArray(B))&&isInt(A))return rep(B,A)}
      if(op==='%'&&typeof A==='string'){const xs=B instanceof Tup?[...B]:[B];let k=0;return A.replace(/%([-+ 0#]*\d*(?:\.\d+)?)([sdifgxr%])/g,(m,f,c)=>c==='%'?'%':fmtSpec(xs[k++],f+(c==='s'||c==='r'?'':c==='i'?'d':c),c==='r'))}
      throw ty()}
    function fmtSpec(v,spec,r){if(r)return repr(v);const m=/^([<>^=]?)([+ -]?)(0?)(\d*)(,?)(?:\.(\d+))?([dfFeEgGxXobs%n]?)$/.exec(spec||'');if(!m)throw E('ValueError','invalid format specifier');
      let[,al,sg,z,w,cm,pr,ty]=m;let s;
      if(ty==='d'||ty==='n')s=String(toI(typeof v==='boolean'?N(v):isF(v)?BigInt(Math.trunc(v)):v));
      else if('fF'.includes(ty)&&ty)s=toF(v).toFixed(pr===undefined?6:+pr);else if('eE'.includes(ty)&&ty){s=toF(v).toExponential(pr===undefined?6:+pr).replace(/e([+-])(\d)$/,'e$10$2');if(ty==='E')s=s.toUpperCase()}
      else if(ty==='g'||ty==='G'){s=String(+toF(v).toPrecision(pr===undefined?6:Math.max(1,+pr)))}
      else if(ty==='%')s=(toF(v)*100).toFixed(pr===undefined?6:+pr)+'%';else if(ty==='x'||ty==='X'||ty==='o'||ty==='b'){s=toI(v).toString({x:16,X:16,o:8,b:2}[ty]);if(ty==='X')s=s.toUpperCase()}
      else if(pr!==undefined&&isNum(v))s=String(+toF(v).toFixed(+pr));else s=str(v);
      if(cm){const[ip,fp]=s.split('.');s=ip.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(fp!==undefined?'.'+fp:'')}
      if(sg==='+'&&isNum(v)&&!s.startsWith('-'))s='+'+s;else if(sg===' '&&isNum(v)&&!s.startsWith('-'))s=' '+s;
      const W_=+w||0;if(s.length<W_){if(z&&!al){const neg=/^[+-]/.test(s)?s[0]:'';s=neg+s.slice(neg.length).padStart(W_-neg.length,'0')}else{const a=al||(isNum(v)?'>':'<'),d=W_-s.length;s=a==='>'?' '.repeat(d)+s:a==='^'?' '.repeat(d>>1)+s+' '.repeat(d-(d>>1)):s+' '.repeat(d)}}return s}
    function cmp(op,a,b){switch(op){case'==':return eq(a,b);case'!=':return!eq(a,b);case'<':return lt(a,b);case'>':return lt(b,a);case'<=':return!lt(b,a);case'>=':return!lt(a,b);
        case'in':return contains(b,a);case'not in':return!contains(b,a);case'is':return a===b||(a===null&&b===null);case'is not':return!(a===b)}}
    function contains(c,x){if(typeof c==='string'){if(typeof x!=='string')throw E('TypeError',"'in <string>' requires string as left operand");return c.includes(x)}
      if(Array.isArray(c))return c.some(y=>eq(x,y));if(c instanceof Dict)return c.m.has(hkey(x));if(c instanceof Rng){x=N(x);if(!isInt(x))return false;for(const y of c)if(y===x)return true;return false}throw E('TypeError',"argument of type '"+typeName(c)+"' is not iterable")}
    function iter(v){if(Array.isArray(v)||v instanceof Rng)return v;if(typeof v==='string')return[...v];if(v instanceof Dict)return[...v.m.values()].map(x=>x[0]);throw E('TypeError',"'"+typeName(v)+"' object is not iterable")}
    const ix=(o,i)=>{i=N(i);if(!isInt(i))throw E('TypeError',typeName(o)+' indices must be integers');let k=Number(i);const n=o.length;if(k<0)k+=n;if(k<0||k>=n)throw E('IndexError',typeName(o)+' index out of range');return k};
    function getItem(o,i){if(Array.isArray(o))return o[ix(o,i)];if(typeof o==='string')return o[ix(o,i)];if(o instanceof Dict){const e=o.m.get(hkey(i));if(!e)throw E('KeyError',repr(i));return e[1]}
      if(o instanceof Rng)return[...o][ix([...o],i)];throw E('TypeError',"'"+typeName(o)+"' object isn't subscriptable")}
    function setItem(o,i,v){if(o instanceof Tup||typeof o==='string')throw E('TypeError',"'"+typeName(o)+"' object doesn't support item assignment");if(Array.isArray(o)){o[ix(o,i)]=v;return}if(o instanceof Dict){o.m.set(hkey(i),[i,v]);return}throw E('TypeError',"'"+typeName(o)+"' object doesn't support item assignment")}
    function slice(o,a,b,c){const s=o instanceof Rng?[...o]:o;const n=s.length;c=c===null?1:Number(toI(c));if(c===0)throw E('ValueError','slice step cannot be zero');
      const norm=(x,d)=>{if(x===null)return d;x=Number(toI(x));if(x<0)x+=n;return c>0?Math.max(0,Math.min(n,x)):Math.max(-1,Math.min(n-1,x))};
      const lo=norm(a,c>0?0:n-1),hi=norm(b,c>0?n:-1),r=[];if(c>0)for(let i=lo;i<hi;i+=c)r.push(s[i]);else for(let i=lo;i>hi;i+=c)r.push(s[i]);
      return typeof o==='string'?r.join(''):o instanceof Tup?Tup.from(r):r}
    /* ---- hàm dựng sẵn ---- */
    let OUT=null,INP=null,steps=0,PLOT=null;
    const def=(name,ps,dflt,star,f)=>{const g=(args,kw)=>{const a=new Array(ps.length);let extra=[];
        for(let i=0;i<args.length;i++){if(i<ps.length)a[i]=args[i];else if(star)extra.push(args[i]);else throw E('TypeError',`function takes ${ps.length} positional arguments but ${args.length} were given`)}
        if(kw)for(const k in kw){const j=ps.indexOf(k);if(j<0)throw E('TypeError',"unexpected keyword argument '"+k+"'");a[j]=kw[k]}
        for(let i=0;i<ps.length;i++)if(a[i]===undefined){if(dflt[i]===undefined)throw E('TypeError',`function missing required positional argument`);a[i]=dflt[i]}
        if(star)a.push(Tup.from(extra));return f(...a)};g.pyName=name;g.py=true;return g};
    const B=(name,f)=>{const g=(args,kw)=>f(args,kw||{});g.pyName=name;return g};
    const num1=f=>B('',a=>{if(a.length!==1)throw E('TypeError','function takes 1 positional argument');return f(toF(a[0]))});
    const minmax=sg=>B(sg>0?'max':'min',(a,kw)=>{let xs=a.length===1?[...iter(a[0])]:a;if(!xs.length){if('default'in kw)return kw.default;throw E('ValueError','arg is an empty sequence')}const key=kw.key?x=>call(kw.key,[x]):x=>x;let b=xs[0],bk=key(b);for(const x of xs.slice(1)){const k=key(x);if(sg>0?lt(bk,k):lt(k,bk)){b=x;bk=k}}return b});
    function sortList(xs,kw){const key=kw&&kw.key?x=>call(kw.key,[x]):x=>x;const ks=xs.map((x,i)=>[key(x),i,x]);ks.sort((p,q)=>lt(p[0],q[0])?-1:lt(q[0],p[0])?1:p[1]-q[1]);if(kw&&truth(kw.reverse))ks.reverse();return ks.map(x=>x[2])}
    function toInt(v,base){v=N(v);if(isInt(v))return v;if(isF(v)){if(!isFinite(v))throw E(isNaN(v)?'ValueError':'OverflowError',"can't convert float to int");return BigInt(Math.trunc(v))}
      if(typeof v==='string'){const s=v.trim().replace(/_/g,'');const b=base===undefined?10:Number(base);const rx=b===10?/^[+-]?\d+$/:b===16?/^[+-]?(0x)?[0-9a-f]+$/i:b===2?/^[+-]?(0b)?[01]+$/i:b===8?/^[+-]?(0o)?[0-7]+$/i:null;
        if(!rx||!rx.test(s))throw E('ValueError',"invalid syntax for integer with base "+b+": "+repr(v));const neg=s[0]==='-';const t=s.replace(/^[+-]/,'').replace(/^0[xbo]/i,'');const r=BigInt(({10:'',16:'0x',2:'0b',8:'0o'})[b]+t);return neg?-r:r}
      throw E('TypeError',"can't convert "+typeName(v)+' to int')}
    function rnd(a){const x=a[0];if(a.length<2||a[1]===null){if(isInt(N(x)))return N(x);const v=toF(x);if(!isFinite(v))throw E('OverflowError','cannot convert float infinity to integer');const f=Math.floor(v),d=v-f;let r=d>.5?f+1:d<.5?f:(f%2===0?f:f+1);return BigInt(r)}
      const n=Number(toI(a[1]));if(isInt(N(x))){if(n>=0)return N(x);const p=10n**BigInt(-n),v=N(x);const q=v/p,r=v%p;let res=q;if(2n*(r<0n?-r:r)>p||2n*(r<0n?-r:r)===p&&q%2n!==0n)res+=v<0n?-1n:1n;return res*p}
      const v=toF(x),m=Math.pow(10,n);let y=v*m;const f=Math.floor(y),d=y-f;y=Math.abs(d-.5)<1e-9?(f%2===0?f:f+1):Math.round(y);return y/m}
    const BI={
      print:B('print',(a,kw)=>{const sep=kw.sep===undefined||kw.sep===null?' ':str(kw.sep),end=kw.end===undefined||kw.end===null?'\n':str(kw.end);OUT(a.map(str).join(sep)+end);return null}),
      input:B('input',a=>{if(a.length)OUT(str(a[0]));const r=INP?INP(a.length?str(a[0]):''):null;if(r===null||r===undefined)throw E('KeyboardInterrupt','');OUT(r+'\n');return String(r)}),
      len:B('len',a=>{const v=a[0];if(typeof v==='string'||Array.isArray(v))return BigInt(v.length);if(v instanceof Dict)return BigInt(v.m.size);if(v instanceof Rng)return v.length;throw E('TypeError',"object of type '"+typeName(v)+"' has no len()")}),
      int:B('int',a=>a.length?toInt(a[0],a[1]):0n),
      float:B('float',a=>{if(!a.length)return 0;const v=a[0];if(typeof v==='string'){const s=v.trim().toLowerCase();if(/^[+-]?(inf|infinity)$/.test(s))return s[0]==='-'?-Infinity:Infinity;if(s==='nan')return NaN;if(!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(s))throw E('ValueError','could not convert string to float: '+repr(v));return parseFloat(s)}return toF(v)}),
      str:B('str',a=>a.length?str(a[0]):''),repr:B('repr',a=>repr(a[0])),bool:B('bool',a=>a.length?truth(a[0]):false),
      abs:B('abs',a=>{const v=N(a[0]);if(isInt(v))return v<0n?-v:v;return Math.abs(toF(v))}),
      round:B('round',rnd),min:minmax(-1),max:minmax(1),
      sum:B('sum',a=>{let s=a.length>1?a[1]:0n;for(const x of iter(a[0]))s=binop('+',s,x);return s}),
      sorted:B('sorted',(a,kw)=>sortList([...iter(a[0])],kw)),reversed:B('reversed',a=>[...iter(a[0])].reverse()),
      list:B('list',a=>a.length?[...iter(a[0])]:[]),tuple:B('tuple',a=>Tup.from(a.length?[...iter(a[0])]:[])),
      dict:B('dict',(a,kw)=>{const d=new Dict();if(a.length){if(a[0]instanceof Dict)for(const[k,v]of a[0].m.values())d.m.set(hkey(k),[k,v]);else for(const p of iter(a[0])){const q=[...iter(p)];d.m.set(hkey(q[0]),[q[0],q[1]])}}for(const k in kw)d.m.set(hkey(k),[k,kw[k]]);return d}),
      range:B('range',a=>{const v=a.map(toI);if(!v.length)throw E('TypeError','range expected 1 argument');const[s,e,c]=v.length===1?[0n,v[0],1n]:[v[0],v[1],v[2]===undefined?1n:v[2]];if(c===0n)throw E('ValueError','range() arg 3 must not be zero');return new Rng(s,e,c)}),
      enumerate:B('enumerate',a=>{const s=a.length>1?toI(a[1]):0n;return[...iter(a[0])].map((x,i)=>Tup.from([s+BigInt(i),x]))}),
      zip:B('zip',a=>{const ls=a.map(x=>[...iter(x)]);const n=ls.length?Math.min(...ls.map(l=>l.length)):0;const r=[];for(let i=0;i<n;i++)r.push(Tup.from(ls.map(l=>l[i])));return r}),
      divmod:B('divmod',a=>Tup.from([binop('//',a[0],a[1]),binop('%',a[0],a[1])])),
      pow:B('pow',a=>{if(a.length===3){let b=toI(a[0]),e=toI(a[1]),m=toI(a[2]),r=1n;b%=m;while(e>0n){if(e&1n)r=r*b%m;b=b*b%m;e>>=1n}return(r+m)%m}return binop('**',a[0],a[1])}),
      chr:B('chr',a=>String.fromCodePoint(Number(toI(a[0])))),ord:B('ord',a=>BigInt(str(a[0]).codePointAt(0))),
      hex:B('hex',a=>{const v=toI(a[0]);return(v<0n?'-0x':'0x')+(v<0n?-v:v).toString(16)}),bin:B('bin',a=>{const v=toI(a[0]);return(v<0n?'-0b':'0b')+(v<0n?-v:v).toString(2)}),oct:B('oct',a=>{const v=toI(a[0]);return(v<0n?'-0o':'0o')+(v<0n?-v:v).toString(8)}),
      type:B('type',a=>"<class '"+typeName(a[0])+"'>"),
      isinstance:B('isinstance',a=>{const ts=a[1]instanceof Tup?[...a[1]]:[a[1]];return ts.some(t=>t&&t.pyName&&(t.pyName===typeName(a[0])||(t.pyName==='int'&&typeof a[0]==='boolean')))}),
      all:B('all',a=>[...iter(a[0])].every(truth)),any:B('any',a=>[...iter(a[0])].some(truth)),
      map:B('map',a=>{const ls=a.slice(1).map(x=>[...iter(x)]);const n=Math.min(...ls.map(l=>l.length));const r=[];for(let i=0;i<n;i++)r.push(call(a[0],ls.map(l=>l[i])));return r}),
      filter:B('filter',a=>[...iter(a[1])].filter(x=>a[0]===null?truth(x):truth(call(a[0],[x])))),
      locals:B('locals',()=>new Dict()),globals:B('globals',()=>new Dict())};
    for(const k in BI)BI[k].pyName=k;
    const ERRT=['Exception','ValueError','TypeError','ZeroDivisionError','IndexError','KeyError','NameError','AttributeError','RuntimeError','AssertionError','OverflowError','MemoryError','KeyboardInterrupt','StopIteration','ImportError','RecursionError','ArithmeticError','LookupError'];
    ERRT.forEach(t=>{BI[t]=B(t,a=>E(t,a.length?str(a[0]):''));BI[t].pyName=t;BI[t].errT=t});
    const SUB={ZeroDivisionError:'ArithmeticError',OverflowError:'ArithmeticError',IndexError:'LookupError',KeyError:'LookupError',RecursionError:'RuntimeError'};
    /* ---- mô-đun ---- */
    function mathMod(){const M={pi:Math.PI,e:Math.E,tau:2*Math.PI,inf:Infinity,nan:NaN},dom=(f,ok)=>num1(x=>{if(!ok(x))throw E('ValueError','math domain error');return f(x)});
      Object.assign(M,{sqrt:dom(Math.sqrt,x=>x>=0),exp:num1(x=>{const r=Math.exp(x);if(!isFinite(r))throw E('OverflowError','math range error');return r}),
        log:B('log',a=>{const x=toF(a[0]);if(x<=0)throw E('ValueError','math domain error');if(a.length>1){const b=toF(a[1]);if(b<=0||b===1)throw E('ValueError','math domain error');return Math.log(x)/Math.log(b)}return Math.log(x)}),
        log10:dom(Math.log10,x=>x>0),log2:dom(Math.log2,x=>x>0),sin:num1(Math.sin),cos:num1(Math.cos),tan:num1(Math.tan),asin:dom(Math.asin,x=>x>=-1&&x<=1),acos:dom(Math.acos,x=>x>=-1&&x<=1),atan:num1(Math.atan),
        atan2:B('atan2',a=>Math.atan2(toF(a[0]),toF(a[1]))),sinh:num1(Math.sinh),cosh:num1(Math.cosh),tanh:num1(Math.tanh),fabs:num1(Math.abs),
        floor:B('floor',a=>{const v=N(a[0]);return isInt(v)?v:toInt(Math.floor(toF(v)))}),ceil:B('ceil',a=>{const v=N(a[0]);return isInt(v)?v:toInt(Math.ceil(toF(v)))}),trunc:B('trunc',a=>toInt(a[0])),
        factorial:B('factorial',a=>{const n=toI(a[0]);if(n<0n)throw E('ValueError','factorial() not defined for negative values');if(n>3000n)throw E('MemoryError','');let r=1n;for(let i=2n;i<=n;i++)r*=i;return r}),
        gcd:B('gcd',a=>{let r=0n;for(const v of a){let x=toI(v),y=r;x=x<0n?-x:x;while(x){[y,x]=[x,y%x]}r=y}return r}),
        degrees:num1(x=>x*180/Math.PI),radians:num1(x=>x*Math.PI/180),hypot:B('hypot',a=>Math.hypot(...a.map(toF))),fmod:B('fmod',a=>toF(a[0])%toF(a[1])),pow:B('pow',a=>Math.pow(toF(a[0]),toF(a[1]))),
        isclose:B('isclose',(a,kw)=>{const x=toF(a[0]),y=toF(a[1]),rt=kw.rel_tol!==undefined?toF(kw.rel_tol):1e-9,at=kw.abs_tol!==undefined?toF(kw.abs_tol):0;return Math.abs(x-y)<=Math.max(rt*Math.max(Math.abs(x),Math.abs(y)),at)}),
        isfinite:num1(isFinite),isnan:num1(isNaN),isinf:num1(x=>!isFinite(x)&&!isNaN(x)),copysign:B('copysign',a=>Math.sign(toF(a[1])||1/toF(a[1]))*Math.abs(toF(a[0]))),
        comb:B('comb',a=>{const n=toI(a[0]);let k=toI(a[1]);if(k<0n||k>n)return 0n;if(k>n-k)k=n-k;let r=1n;for(let i=1n;i<=k;i++)r=r*(n-k+i)/i;return r}),
        perm:B('perm',a=>{const n=toI(a[0]),k=a.length>1?toI(a[1]):n;if(k<0n||k>n)return 0n;let r=1n;for(let i=n-k+1n;i<=n;i++)r*=i;return r})});
      for(const k in M)if(typeof M[k]==='function')M[k].pyName=k;return M}
    function randMod(){const R={random:B('random',()=>Math.random()),
        randint:B('randint',a=>{const lo=toI(a[0]),hi=toI(a[1]);if(hi<lo)throw E('ValueError','empty range');return lo+BigInt(Math.floor(Math.random()*Number(hi-lo+1n)))}),
        randrange:B('randrange',a=>{const r=BI.range(a);const n=Number(r.length);if(!n)throw E('ValueError','empty range');return r.a+r.c*BigInt(Math.floor(Math.random()*n))}),
        uniform:B('uniform',a=>{const x=toF(a[0]),y=toF(a[1]);return x+(y-x)*Math.random()}),
        choice:B('choice',a=>{const s=[...iter(a[0])];if(!s.length)throw E('IndexError','empty sequence');return s[Math.floor(Math.random()*s.length)]}),
        shuffle:B('shuffle',a=>{const s=a[0];for(let i=s.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s[i],s[j]]=[s[j],s[i]]}return null}),
        seed:B('seed',()=>null),getrandbits:B('getrandbits',a=>{let r=0n;for(let i=0;i<Number(toI(a[0]));i++)r=r*2n+(Math.random()<.5?1n:0n);return r})};
      for(const k in R)R[k].pyName=k;return R}
    /* casioplot (màn hình 128 × 64 điểm): set_pixel, get_pixel, clear_screen, show_screen, draw_string. Màu nhận (r,g,b): khác trắng là đen. */
    function plotMod(){const C={set_pixel:B('set_pixel',a=>{const x=Number(toI(a[0])),y=Number(toI(a[1]));let on=1;if(a.length>2&&a[2]!==null){const c=[...iter(a[2])].map(toF);on=c.every(v=>v>=200)?0:1}if(PLOT&&x>=0&&x<128&&y>=0&&y<64)PLOT.px[y*128+x]=on;if(PLOT)PLOT.used=true;return null}),
        get_pixel:B('get_pixel',a=>{const x=Number(toI(a[0])),y=Number(toI(a[1]));if(!PLOT||x<0||x>=128||y<0||y>=64)return null;const v=PLOT.px[y*128+x]?0n:255n;return Tup.from([v,v,v])}),
        clear_screen:B('clear_screen',()=>{if(PLOT){PLOT.px.fill(0);PLOT.used=true}return null}),
        show_screen:B('show_screen',()=>{if(PLOT){PLOT.used=true;PLOT.shown=true}return null}),
        draw_string:B('draw_string',a=>{if(PLOT){PLOT.used=true;PLOT.str.push([Number(toI(a[0])),Number(toI(a[1])),str(a[2]),a.length>4?str(a[4]):'medium'])}return null})};
      for(const k in C)C[k].pyName=k;return C}
    const MODS={math:mathMod,random:randMod,casioplot:plotMod};const modCache={};
    function mod(n){if(!MODS[n])throw E('ImportError',"no module named '"+n+"'");return modCache[n]||(modCache[n]=new Mod(n,MODS[n]()))}
    /* ---- phương thức ---- */
    const meth=(o,n)=>{const m=(f)=>{const g=(a,kw)=>f(a,kw||{});g.pyName=n;return g};
      if(typeof o==='string'){const s=o;switch(n){
          case'upper':return m(()=>s.toUpperCase());case'lower':return m(()=>s.toLowerCase());case'strip':return m(a=>a.length&&a[0]!==null?s.replace(new RegExp('^['+esc(a[0])+']+|['+esc(a[0])+']+$','g'),''):s.trim());
          case'lstrip':return m(()=>s.replace(/^\s+/,''));case'rstrip':return m(()=>s.replace(/\s+$/,''));
          case'split':return m(a=>{if(!a.length||a[0]===null)return s.trim()?s.trim().split(/\s+/):[];if(a[0]==='')throw E('ValueError','empty separator');return s.split(a[0])});
          case'join':return m(a=>[...iter(a[0])].map(x=>{if(typeof x!=='string')throw E('TypeError','join expects a list of str');return x}).join(s));
          case'replace':return m(a=>s.split(str(a[0])).join(str(a[1])));case'find':return m(a=>BigInt(s.indexOf(str(a[0]))));
          case'index':return m(a=>{const i=s.indexOf(str(a[0]));if(i<0)throw E('ValueError','substring not found');return BigInt(i)});
          case'count':return m(a=>BigInt(a[0]===''?s.length+1:s.split(str(a[0])).length-1));case'startswith':return m(a=>s.startsWith(str(a[0])));case'endswith':return m(a=>s.endsWith(str(a[0])));
          case'isdigit':return m(()=>/^\d+$/.test(s));case'isalpha':return m(()=>/^[A-Za-z]+$/.test(s));case'isupper':return m(()=>/[A-Z]/.test(s)&&s===s.toUpperCase());case'islower':return m(()=>/[a-z]/.test(s)&&s===s.toLowerCase());
          case'isspace':return m(()=>/^\s+$/.test(s));case'capitalize':return m(()=>s.charAt(0).toUpperCase()+s.slice(1).toLowerCase());case'title':return m(()=>s.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()));
          case'center':return m(a=>{const w=Number(toI(a[0])),d=w-s.length;return d>0?' '.repeat(d>>1)+s+' '.repeat(d-(d>>1)):s});case'zfill':return m(a=>s.padStart(Number(toI(a[0])),'0'));
          case'format':return m((a,kw)=>{let k=0;return s.replace(/\{\{|\}\}|\{([^{}]*)\}/g,(x,f)=>{if(x==='{{')return'{';if(x==='}}')return'}';let[nm,sp]=(f||'').split(':');const v=nm===''?a[k++]:/^\d+$/.test(nm)?a[+nm]:kw[nm];return fmtSpec(v,sp||'')})})}}
      if(o instanceof Dict){const d=o;switch(n){case'keys':return m(()=>[...d.m.values()].map(x=>x[0]));case'values':return m(()=>[...d.m.values()].map(x=>x[1]));case'items':return m(()=>[...d.m.values()].map(x=>Tup.from(x)));
          case'get':return m(a=>{const e=d.m.get(hkey(a[0]));return e?e[1]:(a.length>1?a[1]:null)});case'pop':return m(a=>{const k=hkey(a[0]),e=d.m.get(k);if(!e){if(a.length>1)return a[1];throw E('KeyError',repr(a[0]))}d.m.delete(k);return e[1]});
          case'update':return m(a=>{for(const[k,v]of a[0].m.values())d.m.set(hkey(k),[k,v]);return null});case'clear':return m(()=>{d.m.clear();return null});
          case'setdefault':return m(a=>{const k=hkey(a[0]);if(!d.m.has(k))d.m.set(k,[a[0],a.length>1?a[1]:null]);return d.m.get(k)[1]});case'copy':return m(()=>{const c=new Dict();for(const[k,v]of d.m)c.m.set(k,v.slice());return c})}}
      if(Array.isArray(o)){const l=o,ro=o instanceof Tup;switch(n){
          case'index':return m(a=>{const i=l.findIndex(x=>eq(x,a[0]));if(i<0)throw E('ValueError','object not in sequence');return BigInt(i)});case'count':return m(a=>BigInt(l.filter(x=>eq(x,a[0])).length))}
        if(!ro)switch(n){case'append':return m(a=>{l.push(a[0]);return null});case'extend':return m(a=>{l.push(...iter(a[0]));return null});
          case'pop':return m(a=>{if(!l.length)throw E('IndexError','pop from empty list');const i=a.length?ix(l,a[0]):l.length-1;return l.splice(i,1)[0]});
          case'insert':return m(a=>{let i=Number(toI(a[0]));if(i<0)i=Math.max(0,i+l.length);l.splice(Math.min(i,l.length),0,a[1]);return null});
          case'remove':return m(a=>{const i=l.findIndex(x=>eq(x,a[0]));if(i<0)throw E('ValueError','object not in sequence');l.splice(i,1);return null});
          case'sort':return m((a,kw)=>{const r=sortList(l,kw);l.length=0;l.push(...r);return null});case'reverse':return m(()=>{l.reverse();return null});
          case'clear':return m(()=>{l.length=0;return null});case'copy':return m(()=>l.slice())}}
      if(o instanceof Mod){if(n in o.d)return o.d[n];throw E('AttributeError',"'module' object has no attribute '"+n+"'")}
      if(o instanceof PyErr&&n==='args')return Tup.from([o.m]);
      throw E('AttributeError',"'"+typeName(o)+"' object has no attribute '"+n+"'")};
    const esc=s=>String(s).replace(/[\]\\^-]/g,'\\$&');
    function call(f,args,kw){if(typeof f!=='function')throw E('TypeError',"'"+typeName(f)+"' object isn't callable");return f(args,kw)}
    const RT={ln:0,
      b:binop,u:(op,a)=>{const v=N(a);if(op==='-'){if(isInt(v))return-v;if(isF(v))return-v}if(op==='+'&&isNum(v))return v;if(op==='~'&&isInt(v))return~v;throw E('TypeError',"unsupported type for "+op+": '"+typeName(a)+"'")},
      t:truth,c:cmp,str,tup:a=>Tup.from(a),dict:ps=>{const d=new Dict();for(const[k,v]of ps)d.m.set(hkey(k),[k,v]);return d},
      gv:(G,n)=>{if(n in G)return G[n];if(n in BI)return BI[n];throw E('NameError',"name '"+n+"' isn't defined")},
      chk:(v,n)=>{if(v===undefined)throw E('NameError',"local variable '"+n+"' referenced before assignment");return v},
      dg:(G,n)=>{if(!(n in G))throw E('NameError',"name '"+n+"' isn't defined");delete G[n]},
      gi:getItem,si:setItem,sl:slice,ga:meth,sa:(o,n)=>{throw E('AttributeError',"can't set attribute '"+n+"'")},
      di:(o,i)=>{if(o instanceof Dict){if(!o.m.delete(hkey(i)))throw E('KeyError',repr(i));return}if(Array.isArray(o)&&!(o instanceof Tup)){o.splice(ix(o,i),1);return}throw E('TypeError',"object doesn't support item deletion")},
      it:iter,call,def,mod,
      unpack:(v,n)=>{const a=[...iter(v)];if(a.length!==n)throw E('ValueError',a.length>n?'too many values to unpack (expected '+n+')':'need more than '+a.length+' values to unpack');return a},
      fmt:(v,spec)=>spec?fmtSpec(v,spec):str(v),
      tick:()=>{if(++steps>3e6)throw E('KeyboardInterrupt','')},
      ev:v=>{if(RT.repl&&v!==null&&v!==undefined)OUT(repr(v)+'\n')},
      err:(t,m)=>E(t,m),
      raise:v=>{if(v instanceof PyErr)return v;if(typeof v==='function'&&v.errT)return E(v.errT,'');if(v===null)return E('RuntimeError','No active exception to reraise');throw E('TypeError','exceptions must derive from BaseException')},
      wrap:e=>{if(e instanceof PyErr)return e;if(e instanceof RangeError)return E(/stack/i.test(e.message)?'RecursionError':'MemoryError',/stack/i.test(e.message)?'maximum recursion depth exceeded':'');return E('RuntimeError',String(e&&e.message||e))},
      match:(e,ty)=>{const ts=ty instanceof Tup?[...ty]:[ty];return ts.some(t=>{const n=t&&t.errT;if(!n)return false;if(n==='Exception')return e.t!=='KeyboardInterrupt';let x=e.t;while(x){if(x===n)return true;x=SUB[x]}return false})}};
    /* chạy mã: out(chuỗi) nhận phần in ra; trả về null khi xong, hoặc chuỗi báo lỗi kiểu Traceback */
    function run(src,G,o){OUT=o.out;INP=o.inp||null;PLOT=o.plot||null;steps=0;RT.repl=!!o.repl;RT.ln=0;let code;
      try{const pr=parse(src.replace(/\r/g,'')+'\n');if(o.repl&&pr.length===1&&pr[0].k==='expr')RT.repl=true;else RT.repl=false;code=gen(pr)}
      catch(e){const ln=e&&e.ln||1;if(e instanceof PyErr)return{err:e.t+': '+e.m,ln,syntax:true};return{err:'SyntaxError: invalid syntax',ln,syntax:true}}
      let f;try{f=new Function('$','G',code)}catch(e){return{err:'SyntaxError: invalid syntax',ln:1,syntax:true}}
      try{f(RT,G);return null}catch(e){const w=RT.wrap(e);return{err:w.t+(w.m?': '+w.m:''),ln:RT.ln}}}
    return{run,repr,str,parse,gen}})();
  /* ================= 10/12/2026: các ứng dụng còn lại của menu chính: e·ACT, S·SHT, DYNA, CONICS, E-CON3, LINK, MEMORY, SYSTEM, PYTHON =================
     Làm theo chức năng chính mô tả trong fx-9860GIII Software User's Guide (eActivity, Spreadsheet, Dynamic Graph, Conic Sections, Memory Manager, System Manager,
     Data Communication, Python). Bố cục màn hình, nhãn phím F và câu chữ là của em, CHƯA ĐỐI CHIẾU điểm-điểm với máy thật.
     E-CON3 cần bộ ghi dữ liệu và cảm biến gắn ngoài nên giả lập chỉ báo rõ là không có thiết bị. LINK dùng tệp thay cho cáp: TRAN tải tệp dữ liệu về máy, RECV nạp lại.
     Dữ liệu (tệp Python, eActivity, bảng tính) lưu trên trình duyệt (localStorage), không gửi đi đâu. */
  const XD={},XK={},XBLINK=new Set();
  const ls={get:(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  const invRow=(y,x0=0)=>invR(x0,y,W-x0,8);
  const clip=(s,n)=>[...s].length>n?[...s].slice(0,n-1).join('')+'▸':s;
  /* ô chọn chung (danh sách lệnh, ký hiệu): ▲▼ chọn, EXE chèn, EXIT bỏ */
  let PK=null;
  function picker(title,items,cb){PK={title,items,sel:0,top:0,cb}}
  function drawPicker(){fill(0,0,W,64,0);T(0,0,title1(PK.title));const n=6;if(PK.sel<PK.top)PK.top=PK.sel;if(PK.sel>=PK.top+n)PK.top=PK.sel-n+1;
    for(let i=0;i<n;i++){const k=PK.top+i;if(k>=PK.items.length)break;const y=(i+1)*8,it=PK.items[k];txt(0,y,clip((k<9?(k+1)+':':'  ')+(Array.isArray(it)?it[0]:it),21));if(k===PK.sel)invRow(y)}
    if(PK.items.length>n){const h=Math.max(4,Math.floor(48*n/PK.items.length)),y0=8+Math.floor((48-h)*PK.top/Math.max(1,PK.items.length-n));fill(126,y0,2,h)}}
  const title1=s=>clip(s,21);
  function pickerKey(a){const P_=PK;if(a==='up'){P_.sel=(P_.sel+P_.items.length-1)%P_.items.length;return}if(a==='down'){P_.sel=(P_.sel+1)%P_.items.length;return}
    if(a==='exit'||a==='ac'){PK=null;return}const d=/^d([1-9])$/.exec(a);if(d&&+d[1]<=P_.items.length){P_.sel=+d[1]-1;a='exe'}
    if(a==='exe'){const it=P_.items[P_.sel];PK=null;P_.cb(Array.isArray(it)?it[1]:it)}}
  /* ---------- soạn văn bản nhiều dòng (Python, eActivity, ô bảng tính) ---------- */
  const TE=(s='')=>({L:String(s).split('\n'),r:0,c:0,top:0,left:0});
  const teText=e=>e.L.join('\n');
  function teIns(e,s,ind){for(const ch of s){if(ch==='\n'){const L=e.L[e.r],pre=ind?(/^ */.exec(L)[0]+(/:\s*$/.test(L.slice(0,e.c))?'  ':'')):'';e.L.splice(e.r+1,0,pre+L.slice(e.c));e.L[e.r]=L.slice(0,e.c);e.r++;e.c=pre.length}
      else{const L=e.L[e.r];e.L[e.r]=L.slice(0,e.c)+ch+L.slice(e.c);e.c++}}}
  function teDel(e){if(e.c>0){const L=e.L[e.r];const sp=/^ +$/.test(L.slice(0,e.c))&&e.c%2===0&&e.c>=2?2:1;e.L[e.r]=L.slice(0,e.c-sp)+L.slice(e.c);e.c-=sp}else if(e.r>0){const p=e.L[e.r-1];e.L[e.r-1]=p+e.L[e.r];e.L.splice(e.r,1);e.r--;e.c=p.length}}
  /* phím → chữ khi soạn văn bản. low: chữ thường (A⇔a); py: cú pháp Python */
  function kTxt(a,low,py){const m=/^tx:([\s\S])$/.exec(a);if(m)return m[1];const c=/^ch:([A-Z])$/.exec(a);if(c)return low?c[1].toLowerCase():c[1];
    const d=/^d(\d)$/.exec(a);if(d)return d[1];
    const M={dot:'.',add:'+',sub:'-',mul:'*',div:'/',lp:'(',rp:')',comma:',',neg:'-',sp:' ',quot:'"','=':'=','{':'{','}':'}','[':'[',']':']',
      pow:py?'**':'^',sq:py?'**2':'^2',sqrt:'sqrt(',cbrt:py?'**(1/3)':'cbrt(',sin:'sin(',cos:'cos(',tan:'tan(',asin:'asin(',acos:'acos(',atan:'atan(',
      log:py?'log10(':'log(',ln:py?'log(':'ln(',ex:py?'exp(':'e^(',tenx:py?'10**':'10^(',pi:'pi',X:low?'x':'X','ch:θ':'θ',sto:py?'=':'→',frac:'/',inv:py?'**-1':'^-1',exp:'e',i:py?'j':'i',ans:py?'':'Ans'};
    return a in M?M[a]:null}
  function teKey(e,a,o={}){if(a==='left'){if(e.c>0)e.c--;else if(e.r>0&&!o.one){e.r--;e.c=e.L[e.r].length}return true}
    if(a==='right'){if(e.c<e.L[e.r].length)e.c++;else if(e.r<e.L.length-1&&!o.one){e.r++;e.c=0}return true}
    if(a==='up'&&!o.one){if(e.r>0){e.r--;e.c=Math.min(e.c,e.L[e.r].length)}return true}if(a==='down'&&!o.one){if(e.r<e.L.length-1){e.r++;e.c=Math.min(e.c,e.L[e.r].length)}return true}
    if(a==='del'){teDel(e);return true}if(a==='exe'&&!o.one){teIns(e,'\n',o.py);return true}
    const s=kTxt(a,o.low,o.py);if(s!==null&&s!==undefined){teIns(e,s);return true}return false}
  /* vẽ vùng soạn: y0 dòng đầu, n số dòng; cuộn ngang theo con trỏ */
  function teDraw(e,y0,n,cols=21,x0=0){if(e.r<e.top)e.top=e.r;if(e.r>=e.top+n)e.top=e.r-n+1;if(e.c<e.left)e.left=e.c;if(e.c>=e.left+cols)e.left=e.c-cols+1;if(e.left&&e.c<e.left+2)e.left=Math.max(0,e.c-2);
    for(let i=0;i<n;i++){const k=e.top+i;if(k>=e.L.length)break;txt(x0,y0+i*8,e.L[k].slice(e.left,e.left+cols));if(e.left&&e.L[k].length)px(x0,y0+i*8+7)}
    cursorAt(x0+(e.c-e.left)*6,y0+(e.r-e.top)*8)}
  const KEEP=new Set(['menu','setup','off']);
  /* ================= PYTHON ================= */
  const PYK='g9-python',PYF=ls.get(PYK,{});const pySave=()=>ls.set(PYK,PYF);
  const PYS={scr:'list',sel:0,top:0,name:null,ed:null,low:true,sh:{out:[''],in:TE(),hist:[],hk:-1,top:0},G:{},plot:null,nm:null};st.py=PYS;
  const pyNames=()=>Object.keys(PYF).sort();
  function pyOut(s){const o=PYS.sh.out;for(const ch of s){if(ch==='\n')o.push('');else o[o.length-1]+=ch}if(o.length>200)o.splice(0,o.length-200)}
  function pyRun(src,repl){PYS.plot={px:new Uint8Array(128*64),str:[],used:false,shown:false};
    const r=PY.run(src,PYS.G,{out:pyOut,repl,plot:PYS.plot,inp:q=>{try{return window.prompt(q||'input')}catch(e){return null}}});
    if(r){if(PYS.sh.out[PYS.sh.out.length-1]!=='')pyOut('\n');if(!repl||!r.syntax||PYS.name){pyOut('Traceback (most recent call last):\n');pyOut('  File "'+(repl?'<stdin>':PYS.name+'.py')+'", line '+r.ln+'\n')}pyOut(r.err+'\n')}
    if(PYS.plot.used){PYS.scr='plot'}}
  function pyRunFile(n){PYS.name=n;PYS.G={};PYS.sh.out=[''];PYS.scr='shell';pyRun(PYF[n],false);if(PYS.scr==='shell')PYS.sh.top=-1}
  XBLINK.add('py');
  XD.py=()=>{if(PK)return drawPicker();const S=PYS;
    if(S.scr==='list'){T(0,0,'Python');const ns=pyNames();if(!ns.length)txt(6,24,'No Data');if(S.sel>=ns.length)S.sel=Math.max(0,ns.length-1);if(S.sel<S.top)S.top=S.sel;if(S.sel>=S.top+5)S.top=S.sel-4;
      for(let i=0;i<5;i++){const k=S.top+i;if(k>=ns.length)break;const y=(i+1)*8+2;txt(6,y,ns[k]+'.py');const b=String(new Blob([PYF[ns[k]]]).size);txt(W-b.length*6,y,b);if(k===S.sel)invRow(y)}
      fbar(['RUN','OPEN','NEW','SHELL','DEL',''])}
    else if(S.scr==='new'){T(0,0,'New File');T(0,2,'File Name?');txt(0,32,'[');const s=S.nm.L[0];txt(6,32,s);txt(6+Math.max(8,s.length)*6,32,'].py');cursorAt(6+S.nm.c*6,32);fbar(['','','','','CASE',''])}
    else if(S.scr==='edit'){fill(0,0,W,8);txt(0,0,clip(S.name+'.py',15),{inv:true});const p=S.ed.r+1+':'+(S.ed.c+1);txt(W-p.length*6,0,p,{inv:true});teDraw(S.ed,8,6);fbar(['FILE','RUN','SYMB','CMD','CASE','CHAR'])}
    else if(S.scr==='shell'){const o=S.sh.out,inl='>>> '+S.sh.in.L[0];const rows=[];o.forEach((l,i)=>{if(i===o.length-1&&l==='')return;wrapRows(l).forEach(r=>rows.push(r))});
      const inRows=wrapRows(inl.length%21===0?inl+' ':inl);const all=rows.concat(inRows);const top=Math.max(0,all.length-7);
      for(let i=top;i<all.length;i++)txt(0,(i-top)*8,all[i]);const cpos=4+S.sh.in.c,cr=rows.length+Math.floor(cpos/21);if(cr>=top)cursorAt((cpos%21)*6,(cr-top)*8);
      fbar(['RUN','','SYMB','CMD','CASE','CHAR'])}
    else if(S.scr==='plot'){const p=S.plot;for(let i=0;i<128*64;i++)if(p.px[i])P[i]=1;p.str.forEach(([x,y,s,z])=>txt(x,y,s,{small:z==='small'}))}};
  const SYMB=['(',')','[',']','{','}',':',';',',','.','#','"',"'",'=','==','!=','<','>','<=','>=','+','-','*','/','//','%','**','_','&','|','^','~','\\','@'];
  const CMD=[['if :','if '],['elif :','elif '],['else:','else:\n'],['for in range():','for i in range():'],['while :','while '],['def ():','def '],['return','return '],['break','break'],['continue','continue'],['pass','pass'],
    ['print()','print('],['input()','input('],['import math','import math\n'],['from math import *','from math import *\n'],['import random','import random\n'],['from random import *','from random import *\n'],['from casioplot import *','from casioplot import *\n'],
    ['and',' and '],['or',' or '],['not','not '],['in',' in '],['True','True'],['False','False'],['None','None'],['range()','range('],['len()','len('],['int()','int('],['float()','float('],['str()','str('],['abs()','abs('],['round()','round('],
    ['list()','list('],['append()','.append('],['try: except:','try:\n'],['except:','except:\n'],['set_pixel()','set_pixel('],['show_screen()','show_screen()'],['clear_screen()','clear_screen()'],['draw_string()','draw_string(']];
  const CHAR=['!','?','$','`','°','θ','π','√','±','×','÷','²','≤','≥','≠'];
  function pyIns(s){const S=PYS;if(S.scr==='edit'){teIns(S.ed,s,true);pySave1()}else if(S.scr==='shell'){teIns(S.sh.in,s.replace(/\n/g,''))}else if(S.scr==='new')teIns(S.nm,s.replace(/[^A-Za-z0-9_]/g,''))}
  function pySave1(){PYF[PYS.name]=teText(PYS.ed);pySave()}
  XK.py=a=>{if(PK)return pickerKey(a);const S=PYS;
    if(S.scr==='list'){const ns=pyNames(),n=ns[S.sel];
      if(a==='up'){if(S.sel>0)S.sel--;return}if(a==='down'){if(S.sel<ns.length-1)S.sel++;return}
      if(a==='F1'&&n)return pyRunFile(n);if((a==='F2'||a==='exe')&&n){S.name=n;S.ed=TE(PYF[n]);S.scr='edit';return}
      if(a==='F3'){S.nm=TE();S.scr='new';return}if(a==='F4'){S.scr='shell';S.name=null;return}
      if(a==='F5'&&n){pop(['Delete '+clip(n,10)+'.py?','Yes:[F1]  No:[F6]'],'yn');st.pop.yes=()=>{delete PYF[n];pySave()};return}return}
    if(S.scr==='new'){const e=S.nm;if(a==='exit'||a==='ac'){S.scr='list';return}if(a==='F5'){S.low=!S.low;return}
      if(a==='exe'){const n=e.L[0];if(!n)return;if(!/^[A-Za-z_]/.test(n))return pop(['Invalid Name','','Press:[EXIT]'],'err');if(PYF[n]!==undefined)return pop(['Already Exists','','Press:[EXIT]'],'err');PYF[n]='';pySave();S.name=n;S.ed=TE('');S.scr='edit';return}
      if(a==='del'){teDel(e);return}if(a==='left'||a==='right')return teKey(e,a,{one:true});const s=kTxt(a,S.low,true);if(s&&e.L[0].length<8)teIns(e,s.replace(/[^A-Za-z0-9_]/g,'').slice(0,8-e.L[0].length));return}
    if(S.scr==='edit'){if(a==='exit'||a==='F1'){pySave1();S.scr='list';return}if(a==='F2'){pySave1();return pyRunFile(S.name)}
      if(a==='F3')return picker('SYMBOL',SYMB,pyIns);if(a==='F4')return picker('COMMAND',CMD,pyIns);if(a==='F5'){S.low=!S.low;return}if(a==='F6')return picker('CHAR',CHAR,pyIns);
      if(a==='ac'){return}if(teKey(S.ed,a,{low:S.low,py:true}))pySave1();return}
    if(S.scr==='shell'){const sh=S.sh,e=sh.in;if(a==='exit'){S.scr='list';return}
      if(a==='F3')return picker('SYMBOL',SYMB,pyIns);if(a==='F4')return picker('COMMAND',CMD,pyIns);if(a==='F5'){S.low=!S.low;return}if(a==='F6')return picker('CHAR',CHAR,pyIns);
      if(a==='F1'&&S.name&&PYF[S.name]!==undefined)return pyRunFile(S.name);
      if(a==='ac'){e.L[0]='';e.c=0;return}
      if(a==='up'&&sh.hist.length){sh.hk=sh.hk<0?sh.hist.length-1:Math.max(0,sh.hk-1);e.L[0]=sh.hist[sh.hk];e.c=e.L[0].length;return}
      if(a==='down'){if(sh.hk>=0){sh.hk++;if(sh.hk>=sh.hist.length){sh.hk=-1;e.L[0]=''}else e.L[0]=sh.hist[sh.hk];e.c=e.L[0].length}return}
      if(a==='exe'){const line=e.L[0];pyOut('>>> '+line+'\n');e.L[0]='';e.c=0;sh.hk=-1;if(line.trim()){sh.hist.push(line);if(sh.hist.length>30)sh.hist.shift();pyRun(line,true)}return}
      teKey(e,a,{one:true,low:S.low,py:true});return}
    if(S.scr==='plot'){if(a==='exit'||a==='ac'||a==='exe')S.scr='shell'}};
  {const o=openApp;openApp=k=>{o(k);if(st.app==='py'){PYS.scr='list';PK=null}}}
  /* ================= e·ACT: tệp gồm dòng chữ và dòng tính ================= */
  const EAK='g9-eact',EAF=ls.get(EAK,{});const eaSave=()=>ls.set(EAK,EAF);
  const EA={scr:'list',sel:0,top:0,name:null,rows:null,r:0,c:0,left:0,ttop:0,low:false,nm:null};st.ea=EA;
  function eaCalc(s){const M=MM(),sc=scope();Object.assign(sc,{sin:sc._sin,cos:sc._cos,tan:sc._tan,asin:sc._asin,acos:sc._acos,atan:sc._atan,ln:x=>Math.log(x),Ans:st.ans});
    let e=s.replace(/×/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/√\(/g,'sqrt(').replace(/(\d)\s*e\s*(?=[-+]?\d)/g,'$1e');const si=e.lastIndexOf('→');let tgt=null;
    if(si>=0){tgt=e.slice(si+1).trim();if(!/^[A-Z]$/.test(tgt))throw{g9:'Syntax'};e=e.slice(0,si)}
    let v;try{v=num(M.evaluate(e,sc))}catch(x){if(x&&x.g9)throw x;throw{g9:/Unexpected|expected|Parenthesis|Undefined|SyntaxError|Too few|Too many|not a function/i.test(String(x&&x.message))?'Syntax':'Ma'}}
    if(!isFinite(v))throw{g9:'Ma'};if(tgt)st.vars[tgt]=v;st.ans=v;return v}
  function eaLines(){const L=[];EA.rows.forEach((r,i)=>{L.push({i,t:r.t,s:r.s});if(r.t==='calc'&&r.out!=null)L.push({i,out:r.out})});return L}
  XBLINK.add('eact');
  XD.eact=()=>{if(PK)return drawPicker();
    if(EA.scr==='list'){T(0,0,'eActivity');const ns=Object.keys(EAF).sort();if(!ns.length)txt(6,24,'No Data');if(EA.sel>=ns.length)EA.sel=Math.max(0,ns.length-1);if(EA.sel<EA.top)EA.top=EA.sel;if(EA.sel>=EA.top+5)EA.top=EA.sel-4;
      for(let i=0;i<5;i++){const k=EA.top+i;if(k>=ns.length)break;const y=(i+1)*8+2;txt(6,y,ns[k]);if(k===EA.sel)invRow(y)}fbar(['OPEN','NEW','DEL','','',''])}
    else if(EA.scr==='new'){T(0,0,'New File');T(0,2,'File Name?');const s=EA.nm.L[0];txt(0,32,'['+s+']');cursorAt(6+EA.nm.c*6,32)}
    else{const L=eaLines();let cl=L.findIndex(l=>l.i===EA.r&&l.out===undefined);if(cl<EA.ttop)EA.ttop=cl;const nxt=L[cl+1]&&L[cl+1].out!==undefined?1:0;if(cl+nxt>=EA.ttop+7)EA.ttop=cl+nxt-6;
      const row=EA.rows[EA.r],cols=row.t==='calc'?20:21;if(EA.c<EA.left)EA.left=EA.c;if(EA.c>=EA.left+cols)EA.left=EA.c-cols+1;
      for(let k=0;k<7;k++){const l=L[EA.ttop+k];if(!l)break;const y=k*8;if(l.out!==undefined){txt(W-[...l.out].length*6,y,l.out);continue}
        const off=l.i===EA.r?EA.left:0;if(l.t==='calc'){fill(0,y+1,3,6);txt(6,y,l.s.slice(off,off+20))}else txt(0,y,l.s.slice(off,off+21))}
      cursorAt((row.t==='calc'?6:0)+(EA.c-EA.left)*6,(cl-EA.ttop)*8);
      fbar(['FILE',row.t==='calc'?'TEXT':'MATH','INS','DEL','CASE','CHAR'])}};
  const eaSave1=()=>{EAF[EA.name]=EA.rows.map(r=>({t:r.t,s:r.s,out:r.out==null?null:r.out}));eaSave()};
  XK.eact=a=>{if(PK)return pickerKey(a);
    if(EA.scr==='list'){const ns=Object.keys(EAF).sort(),n=ns[EA.sel];if(a==='up'){if(EA.sel>0)EA.sel--;return}if(a==='down'){if(EA.sel<ns.length-1)EA.sel++;return}
      if((a==='F1'||a==='exe')&&n){EA.name=n;EA.rows=EAF[n].map(r=>Object.assign({},r));if(!EA.rows.length)EA.rows=[{t:'text',s:''}];Object.assign(EA,{scr:'edit',r:0,c:0,left:0,ttop:0});return}
      if(a==='F2'){EA.nm=TE();EA.scr='new';return}if(a==='F3'&&n){pop(['Delete '+clip(n,10)+'?','Yes:[F1]  No:[F6]'],'yn');st.pop.yes=()=>{delete EAF[n];eaSave()}}return}
    if(EA.scr==='new'){const e=EA.nm;if(a==='exit'||a==='ac'){EA.scr='list';return}if(a==='exe'){const n=e.L[0];if(!n)return;if(EAF[n])return pop(['Already Exists','','Press:[EXIT]'],'err');EAF[n]=[{t:'text',s:''}];eaSave();EA.name=n;EA.rows=[{t:'text',s:''}];Object.assign(EA,{scr:'edit',r:0,c:0,left:0,ttop:0});return}
      if(a==='del'){teDel(e);return}const s=kTxt(a,false,false);if(s&&e.L[0].length<8)teIns(e,s.replace(/[^A-Za-z0-9_]/g,''));return}
    const R=EA.rows,row=R[EA.r];
    if(a==='exit'||a==='F1'){eaSave1();EA.scr='list';return}
    if(a==='F2'){row.t=row.t==='calc'?'text':'calc';row.out=null;eaSave1();return}
    if(a==='F3'){R.splice(EA.r,0,{t:row.t,s:''});EA.c=0;eaSave1();return}
    if(a==='F4'){if(R.length>1){R.splice(EA.r,1);EA.r=Math.min(EA.r,R.length-1)}else{row.s='';row.out=null}EA.c=0;eaSave1();return}
    if(a==='F5'){EA.low=!EA.low;return}if(a==='F6')return picker('CHAR',CHAR.concat(['→']),s=>{row.s=row.s.slice(0,EA.c)+s+row.s.slice(EA.c);EA.c+=s.length;eaSave1()});
    if(a==='up'){if(EA.r>0){EA.r--;EA.c=Math.min(EA.c,R[EA.r].s.length)}return}if(a==='down'){if(EA.r<R.length-1){EA.r++;EA.c=Math.min(EA.c,R[EA.r].s.length)}return}
    if(a==='left'){if(EA.c>0)EA.c--;return}if(a==='right'){if(EA.c<row.s.length)EA.c++;return}
    if(a==='ac'){row.s='';row.out=null;EA.c=0;eaSave1();return}
    if(a==='del'){if(EA.c>0){row.s=row.s.slice(0,EA.c-1)+row.s.slice(EA.c);EA.c--;row.out=null}else if(EA.r>0&&!row.s){R.splice(EA.r,1);EA.r--;EA.c=R[EA.r].s.length}eaSave1();return}
    if(a==='exe'){if(row.t==='calc'){if(!row.s.trim())return;withMath(()=>{try{row.out=fmt(eaCalc(row.s))}catch(e){row.out=ERRS[e.g9]||'Ma ERROR'}
          if(EA.r===R.length-1)R.push({t:'calc',s:''});EA.r++;EA.c=0;EA.left=0;eaSave1();draw()});return}
      R.splice(EA.r+1,0,{t:'text',s:row.s.slice(EA.c)});row.s=row.s.slice(0,EA.c);EA.r++;EA.c=0;EA.left=0;eaSave1();return}
    const s=kTxt(a,EA.low,false);if(s!=null&&s!==''){row.s=row.s.slice(0,EA.c)+s+row.s.slice(EA.c);EA.c+=s.length;row.out=null;eaSave1()}};
  {const o=openApp;openApp=k=>{o(k);if(st.app==='eact'){EA.scr='list';PK=null}}}
  /* ================= S·SHT: bảng tính A đến Z, dòng 1 đến 999; công thức bắt đầu bằng "=" ================= */
  const SSK='g9-ssht',SS={cells:ls.get(SSK,{}),r:0,c:0,top:0,left:0,ed:null,cache:null,low:false};st.ss=SS;
  const ssSave=()=>{SS.cache=null;ls.set(SSK,SS.cells)};
  const cid=(c,r)=>String.fromCharCode(65+c)+(r+1);
  function ssVal(id,stk=[]){if(!SS.cache)SS.cache={};if(id in SS.cache)return SS.cache[id];const raw=SS.cells[id];let v;
    if(raw==null||raw==='')v=null;else if(raw[0]!=='='){const n=Number(raw);v=raw.trim()!==''&&isFinite(n)?n:raw}
    else{if(stk.includes(id))v={err:'Circular ERROR'};else{try{v=ssEval(raw.slice(1),stk.concat([id]))}catch(e){v={err:e&&e.g9?(ERRS[e.g9]||'Ma ERROR'):'Syntax ERROR'}}}}
    return SS.cache[id]=v}
  function ssEval(f,stk){const M=MM(),sc=scope();const nv=v=>v&&v.err?(()=>{throw{g9:'Ma'}})():typeof v==='number'?v:0;
    const rng=(a,b)=>{const p=x=>[x.charCodeAt(0)-65,+x.slice(1)-1],[c1,r1]=p(a),[c2,r2]=p(b),o=[];for(let c=Math.min(c1,c2);c<=Math.max(c1,c2);c++)for(let r=Math.min(r1,r2);r<=Math.max(r1,r2);r++){const v=ssVal(cid(c,r),stk);if(typeof v==='number')o.push(v);else if(v&&v.err)throw{g9:'Ma'}}return'['+o.join(',')+']'};
    let e=f.replace(/\$/g,'').replace(/\b([A-Z])([0-9]{1,3})\s*:\s*([A-Z])([0-9]{1,3})\b/g,(m,a,b,c,d)=>rng(a+b,c+d)).replace(/\b([A-Z])([0-9]{1,3})\b/g,(m,a,b)=>'('+nv(ssVal(a+b,stk))+')');
    e=e.replace(/×/g,'*').replace(/÷/g,'/').replace(/\bCell(Sum|Mean|Median|Min|Max|Prod)\(/g,(m,n)=>n.toLowerCase()+'(').replace(/\b(Sum|Mean|Median|Min|Max|Prod)\(/g,(m,n)=>n.toLowerCase()+'(');
    Object.assign(sc,{sin:sc._sin,cos:sc._cos,tan:sc._tan,ln:x=>Math.log(x),sum:(...a)=>a.flat(9).reduce((s,x)=>s+x,0),prod:(...a)=>a.flat(9).reduce((s,x)=>s*x,1),mean:(...a)=>{const x=a.flat(9);if(!x.length)throw{g9:'Ma'};return x.reduce((s,y)=>s+y,0)/x.length},
      min:(...a)=>{const x=a.flat(9);if(!x.length)throw{g9:'Ma'};return Math.min(...x)},max:(...a)=>{const x=a.flat(9);if(!x.length)throw{g9:'Ma'};return Math.max(...x)},median:(...a)=>{const x=a.flat(9).sort((p,q)=>p-q);if(!x.length)throw{g9:'Ma'};const m=x.length>>1;return x.length%2?x[m]:(x[m-1]+x[m])/2}});
    for(const k of ['sum','prod','mean','min','max','median']){const f0=sc[k];sc[k]=(...a)=>f0(...a.map(x=>x&&x.toArray?x.toArray():x))}
    let v;try{v=M.evaluate(e,sc)}catch(x){if(x&&x.g9)throw x;throw{g9:'Syntax'}}v=num(v&&v.toArray?NaN:v);if(!isFinite(v))throw{g9:'Ma'};return v}
  const ssShow=(v,n)=>v==null?'':v.err?'ERROR':typeof v==='number'?fmtN(v,n):clip(v,n);
  XBLINK.add('ssht');
  XD.ssht=()=>{const V=SS,vc=4,vr=5,cw=27,x0=20;if(V.c<V.left)V.left=V.c;if(V.c>=V.left+vc)V.left=V.c-vc+1;if(V.r<V.top)V.top=V.r;if(V.r>=V.top+vr)V.top=V.r-vr+1;
    txt(0,1,'SHT',{small:true});for(let i=0;i<vc;i++){const c=V.left+i,h=String.fromCharCode(65+c);txt(x0+i*cw+Math.floor((cw-4)/2),1,h,{small:true})}
    for(let j=0;j<vr;j++){const r=V.top+j,y=8+j*8;const rs=String(r+1);txt(18-rs.length*4,y+1,rs,{small:true});
      for(let i=0;i<vc;i++){const c=V.left+i,id=cid(c,r),v=ssVal(id),s=ssShow(v,6);const xx=typeof v==='number'?x0+i*cw+cw-2-[...s].length*4:x0+i*cw+1;txt(xx,y+1,s,{small:true});if(r===V.r&&c===V.c)invR(x0+i*cw,y,cw-1,8)}}
    for(let i=0;i<=vc;i++)for(let j=0;j<48;j+=2)px(x0-1+i*cw,j);
    const id=cid(V.c,V.r);if(V.ed){const s=V.ed.L[0],off=Math.max(0,V.ed.c-16);txt(0,48,id+':');const xs=(id.length+1)*6;txt(xs,48,s.slice(off,off+21-id.length-1));cursorAt(xs+(V.ed.c-off)*6,48);fbar(['','','','','',''])}
    else{const raw=SS.cells[id]||'',v=ssVal(id);txt(0,48,clip(raw[0]==='='?raw:(v&&v.err?v.err:raw),21));fbar(['','EDIT','DEL','JUMP','CLR',''])}};
  XK.ssht=a=>{const V=SS,id=cid(V.c,V.r);
    if(V.ed){const e=V.ed;if(a==='exe'){const s=e.L[0].trim();if(s)SS.cells[id]=s;else delete SS.cells[id];V.ed=null;ssSave();if(V.r<998)V.r++;return}
      if(a==='exit'||a==='ac'){V.ed=null;return}if(a==='up'||a==='down'){V.ed=null;return XK.ssht(a)}teKey(e,a,{one:true,low:V.low});return}
    if(a==='up'){V.r=Math.max(0,V.r-1);return}if(a==='down'){V.r=Math.min(998,V.r+1);return}if(a==='left'){V.c=Math.max(0,V.c-1);return}if(a==='right'){V.c=Math.min(25,V.c+1);return}
    if(a==='F2'){V.ed=TE(SS.cells[id]||'');V.ed.c=V.ed.L[0].length;return}if(a==='F3'||a==='del'){delete SS.cells[id];ssSave();return}
    if(a==='F4'){V.r=0;V.c=0;return}
    if(a==='F5'){pop(['Clear All Cells?','Yes:[F1]  No:[F6]'],'yn');st.pop.yes=()=>{SS.cells={};ssSave()};return}
    if(a==='exe'){V.r=Math.min(998,V.r+1);return}
    const s=kTxt(a,V.low,false);if(s!=null&&s!==''){V.ed=TE('');teIns(V.ed,s)}};
  {const o=openApp;openApp=k=>{o(k);if(st.app==='ssht'){SS.ed=null;SS.cache=null}}}
  /* ================= DYNA: đồ thị động, một hệ số chạy từ Start đến End theo Pitch ================= */
  const DY={scr:'list',row:0,ed:null,fns:Array.from({length:6},()=>[]),sel:0,v:'A',start:1,end:5,pitch:1,vrow:0,rrow:0,red:null,timer:null,cur:0,dir:1};st.dy=DY;
  DY.fns[0]=['ch:A','X','add','ch:B'].map(tok);
  const dyLetters=()=>{const s=new Set();(DY.fns[DY.sel]||[]).forEach(t=>{const m=/^ch:([A-Z])$/.exec(t.k);if(m)s.add(m[1])});return[...s].sort()};
  function dyStop(){if(DY.timer){clearInterval(DY.timer);DY.timer=null}}
  XBLINK.add('dyna');
  XD.dyna=()=>{const D=DY;
    if(D.scr==='list'){T(0,0,'Dynamic Func :Y=');for(let i=0;i<6;i++){const y=(i+1)*8,sel=i===D.sel&&D.fns[i].length;const x=txt(0,y,'Y'+(i+1));if(sel){fill(x,y,6,8);txt(x,y,'=',{inv:true})}else txt(x,y,'=');
        if(i===D.row&&D.ed){const s=edStr(D.ed),c=edCur(D.ed),off=Math.max(0,c-17);txt(x+6,y,s.slice(off,off+18));cursorAt(x+6+(c-off)*6,y)}
        else{txt(x+6,y,clip(D.fns[i].map(t=>t.d).join(''),18));if(i===D.row)invR(0,y,W,8)}}fbar(['SEL','DEL','','VAR','','DYNA'])}
    else if(D.scr==='var'){const ls_=dyLetters();T(0,0,'Dynamic Var :'+D.v);if(D.vrow>=ls_.length)D.vrow=Math.max(0,ls_.length-1);
      ls_.forEach((c,i)=>{if(i>5)return;const y=(i+1)*8;txt(0,y,c);const x=txt(12,y,'=');if(i===D.vrow&&D.ed){const s=edStr(D.ed);txt(x,y,s.slice(-16));cursorAt(x+Math.min(s.length,16)*6,y)}else{txt(x,y,fmtN(st.vars[c],16));if(i===D.vrow)invR(x,y,W-x,8)}});
      if(!ls_.length)txt(0,16,'No Variable');fbar(['SEL','RANG','','','',''])}
    else if(D.scr==='rang'){T(0,0,'Dynamic Var :'+D.v);[['Start','start'],['End','end'],['Pitch','pitch']].forEach(([l,k],i)=>{const y=(i+1)*8;txt(0,y,l);const x=txt(36,y,':');if(i===D.rrow&&D.ed){const s=edStr(D.ed);txt(x,y,s.slice(-14));cursorAt(x+Math.min(s.length,14)*6,y)}else{txt(x,y,fmtN(D[k],13));if(i===D.rrow)invR(x,y,W-x,8)}})}
    else if(D.scr==='view'){axes();const f=fnOf(D.fns[D.sel]);if(f)plot(f);const s=D.v+'='+fmtN(st.vars[D.v],10);fill(0,0,[...s].length*6,8,0);txt(0,0,s)}};
  function dyGo(){const D=DY;if(!D.fns[D.sel].length)return pop(['No Function','','Press:[EXIT]'],'err');if(!dyLetters().includes(D.v)){const l=dyLetters();if(!l.length)return pop(['No Variable','','Press:[EXIT]'],'err');D.v=l[0]}
    if(!(D.pitch>0)||D.end===D.start)return pop(['Range ERROR','','Press:[EXIT]'],'err');D.save=st.vars[D.v];D.cur=Math.min(D.start,D.end);D.dir=1;st.vars[D.v]=D.cur;D.scr='view';
    needMath().then(()=>{draw();dyStop();D.timer=setInterval(()=>{if(st.app!=='dyna'||D.scr!=='view'||!on()){dyStop();return}const lo=Math.min(D.start,D.end),hi=Math.max(D.start,D.end);
        let n=+(D.cur+D.dir*D.pitch).toPrecision(12);if(n>hi+1e-12){D.dir=-1;n=+(D.cur-D.pitch).toPrecision(12)}if(n<lo-1e-12){D.dir=1;n=+(D.cur+D.pitch).toPrecision(12)}D.cur=Math.max(lo,Math.min(hi,n));st.vars[D.v]=D.cur;draw()},450)},()=>{})}
  XK.dyna=a=>{const D=DY;
    if(D.scr==='view'){if(a==='exit'||a==='ac'||a==='exe'){dyStop();st.vars[D.v]=D.save;D.scr='list'}else if(a==='vwin'){dyStop();st.vars[D.v]=D.save;D.scr='list';openVwin('dyna')}return}
    if(D.scr==='list'){if(D.ed){if(a==='exe'){D.fns[D.row]=D.ed.t.slice();D.ed=null;if(D.fns[D.row].length&&!D.fns[D.sel].length)D.sel=D.row;return}if(a==='exit'||a==='ac'){D.ed=null;return}if(a==='up'||a==='down'){D.ed=null}else{edKey(D.ed,a);return}}
      if(a==='up'){D.row=Math.max(0,D.row-1);return}if(a==='down'){D.row=Math.min(5,D.row+1);return}if(a==='F1'){D.sel=D.row;return}if(a==='F2'){D.fns[D.row]=[];return}
      if(a==='F4'){D.scr='var';D.ed=null;return}if(a==='F6')return dyGo();if(a==='vwin')return openVwin('dyna');
      if(a==='exe'||a==='right'||a==='left'){D.ed=ED(D.fns[D.row]);return}const t=tok(a);if(t){D.ed=ED();edKey(D.ed,a)}return}
    if(D.scr==='var'){const L=dyLetters();const V={get ed(){return D.ed},set ed(v){D.ed=v},get row(){return D.vrow},set row(v){D.vrow=v}};if(L.length&&numEdKey(V,a,v=>{st.vars[L[D.vrow]]=v},L.length-1))return;
      if(a==='up'){D.vrow=Math.max(0,D.vrow-1);return}if(a==='down'){D.vrow=Math.min(L.length-1,D.vrow+1);return}if(a==='F1'&&L.length){D.v=L[D.vrow];return}if(a==='F2'){D.scr='rang';D.rrow=0;D.ed=null;return}
      if(a==='exit'){D.scr='list';D.ed=null}return}
    if(D.scr==='rang'){const K_=['start','end','pitch'];const V={get ed(){return D.ed},set ed(v){D.ed=v},get row(){return D.rrow},set row(v){D.rrow=v}};if(numEdKey(V,a,v=>{D[K_[D.rrow]]=v},2))return;
      if(a==='up'){D.rrow=Math.max(0,D.rrow-1);return}if(a==='down'){D.rrow=Math.min(2,D.rrow+1);return}if(a==='exit'||a==='exe'){D.scr='var';D.ed=null}}};
  {const o=openApp;openApp=k=>{o(k);if(st.app==='dyna'){DY.scr='list';DY.ed=null;dyStop()}}}
  /* ================= CONICS: chọn dạng phương trình bậc hai, nhập hệ số, vẽ ================= */
  const CF=[['Y=A(X-H)²+K','AHK'],['Y=AX²+BX+C','ABC'],['X=A(Y-K)²+H','AHK'],['X=AY²+BY+C','ABC'],['(X-H)²+(Y-K)²=R²','HKR'],['X²+Y²+AX+BY+C=0','ABC'],
    ['(X-H)²/A²+(Y-K)²/B²=1','ABHK'],['(X-H)²/A²-(Y-K)²/B²=1','ABHK'],['(Y-K)²/A²-(X-H)²/B²=1','ABHK']];
  const CN={scr:'list',sel:0,top:0,row:0,ed:null,co:{A:1,B:1,C:0,H:0,K:0,R:1}};st.cn=CN;
  function cnCurves(){const f=CN.sel,c=CN.co,A=c.A,B=c.B,C=c.C,Hh=c.H,K=c.K,R=c.R,V=st.vw,out=[],seg=(F,t0,t1,n=360)=>{const a=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;a.push(F(t))}out.push(a)};
    const xs=[V.xmin,V.xmax],ys=[V.ymin,V.ymax];
    if(f===0){if(!A)throw{g9:'Ma'};seg(x=>[x,A*(x-Hh)**2+K],...xs)}else if(f===1){if(!A)throw{g9:'Ma'};seg(x=>[x,A*x*x+B*x+C],...xs)}
    else if(f===2){if(!A)throw{g9:'Ma'};seg(y=>[A*(y-K)**2+Hh,y],...ys)}else if(f===3){if(!A)throw{g9:'Ma'};seg(y=>[A*y*y+B*y+C,y],...ys)}
    else if(f===4){if(!(R>0))throw{g9:'Ma'};seg(t=>[Hh+R*Math.cos(t),K+R*Math.sin(t)],0,2*Math.PI)}
    else if(f===5){const r2=(A*A+B*B)/4-C;if(!(r2>0))throw{g9:'Ma'};const r=Math.sqrt(r2);seg(t=>[-A/2+r*Math.cos(t),-B/2+r*Math.sin(t)],0,2*Math.PI)}
    else if(f===6){if(!A||!B)throw{g9:'Ma'};seg(t=>[Hh+Math.abs(A)*Math.cos(t),K+Math.abs(B)*Math.sin(t)],0,2*Math.PI)}
    else{if(!A||!B)throw{g9:'Ma'};const a=Math.abs(A),b=Math.abs(B),T_=Math.asinh(Math.max(V.xmax-V.xmin,V.ymax-V.ymin)*2/Math.min(a,b))+1;
      if(f===7){seg(t=>[Hh+a*Math.cosh(t),K+b*Math.sinh(t)],-T_,T_);seg(t=>[Hh-a*Math.cosh(t),K+b*Math.sinh(t)],-T_,T_)}
      else{seg(t=>[Hh+b*Math.sinh(t),K+a*Math.cosh(t)],-T_,T_);seg(t=>[Hh+b*Math.sinh(t),K-a*Math.cosh(t)],-T_,T_)}}
    return out}
  XBLINK.add('conics');
  XD.conics=()=>{const C=CN;
    if(C.scr==='list'){T(0,0,'Conics');if(C.sel<C.top)C.top=C.sel;if(C.sel>=C.top+6)C.top=C.sel-5;for(let i=0;i<6;i++){const k=C.top+i;if(k>=CF.length)break;const y=(i+1)*8;txt(0,y,clip(CF[k][0],21));if(k===C.sel)invRow(y)}}
    else if(C.scr==='coef'){const f=CF[C.sel];txt(0,0,clip(f[0],21));[...f[1]].forEach((l,i)=>{const y=(i+1)*8;txt(0,y,l);const x=txt(6,y,'=');if(i===C.row&&C.ed){const s=edStr(C.ed);txt(x,y,s.slice(-18));cursorAt(x+Math.min(s.length,18)*6,y)}else{txt(x,y,fmtN(C.co[l],18));if(i===C.row)invR(x,y,W-x,8)}});fbar(['','','','','','DRAW'])}
    else if(C.scr==='view'){axes();try{for(const a of cnCurves()){let p=null;for(const[x,y]of a){if(!isFinite(x)||!isFinite(y)){p=null;continue}const q=[X2P(x),Y2P(y)];if(Math.abs(q[0])>2000||Math.abs(q[1])>2000){p=null;continue}if(p)line(p[0],p[1],q[0],q[1]);else px(q[0],q[1]);p=q}}}catch(e){}}};
  XK.conics=a=>{const C=CN;
    if(C.scr==='list'){if(a==='up'){C.sel=Math.max(0,C.sel-1);return}if(a==='down'){C.sel=Math.min(CF.length-1,C.sel+1);return}if(a==='exe'){C.scr='coef';C.row=0;C.ed=null}if(a==='vwin')openVwin('conics');return}
    if(C.scr==='coef'){const L=[...CF[C.sel][1]],V={get ed(){return C.ed},set ed(v){C.ed=v},get row(){return C.row},set row(v){C.row=v}};
      if(numEdKey(V,a,v=>{C.co[L[C.row]]=v},L.length-1))return;if(a==='up'){C.row=Math.max(0,C.row-1);return}if(a==='down'){C.row=Math.min(L.length-1,C.row+1);return}
      if(a==='F6'){try{cnCurves();C.scr='view';needMath().then(draw,()=>{})}catch(e){pop([ERRS[e.g9]||'Ma ERROR','','Press:[EXIT]'],'err')}return}
      if(a==='exit'){C.scr='list';C.ed=null}if(a==='vwin')openVwin('conics');return}
    if(C.scr==='view'){if(a==='exit'||a==='ac')C.scr='coef';else if(a==='vwin')openVwin('conics')}};
  {const o=openApp;openApp=k=>{o(k);if(st.app==='conics'){CN.scr='list';CN.ed=null}}}
  /* ================= E-CON3: cần bộ ghi dữ liệu và cảm biến thật ================= */
  XD.econ=()=>{T(0,0,'E-CON3');txt(0,16,'Needs an external');txt(0,24,'data logger and');txt(0,32,'sensor. None is');txt(0,40,'connected in this');txt(0,48,'emulator.')};
  XK.econ=a=>{};
  /* ================= LINK: TRAN tải tệp dữ liệu, RECV nạp tệp (thay cho cáp) ================= */
  const LK={msg:null};
  function lkPack(){const lists=SD.L.map(l=>l.slice()),mats={};for(const k in st.mats)if(st.mats[k]&&k!=='Ans')mats[k]=st.mats[k].map(r=>r.slice());const prg={};for(const n in PRG)prg[n]=PRG[n].map(t=>t.k);
    const vars={};'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(c=>{if(st.vars[c])vars[c]=st.vars[c]});
    return{format:'isa-g9-link',version:1,saved:new Date().toISOString(),vars,lists,mats,programs:prg,python:Object.assign({},PYF),eact:JSON.parse(JSON.stringify(EAF)),ssht:Object.assign({},SS.cells)}}
  function lkTran(){try{const b=new Blob([JSON.stringify(lkPack(),null,1)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='fx-9860giii-data.g9.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);LK.msg='Complete!'}catch(e){LK.msg='Transmit ERROR'}}
  function lkLoad(o){if(!o||o.format!=='isa-g9-link')throw 0;const fin_=v=>typeof v==='number'&&isFinite(v);
    if(o.vars)for(const c in o.vars)if(/^[A-Z]$/.test(c)&&fin_(o.vars[c]))st.vars[c]=o.vars[c];
    if(Array.isArray(o.lists))o.lists.forEach((l,i)=>{if(i<SD.L.length&&Array.isArray(l)&&l.every(fin_))SD.L[i]=l.slice(0,999)});
    if(o.mats)for(const k in o.mats){const m=o.mats[k];if(/^[A-Z]$/.test(k)&&Array.isArray(m)&&m.length&&m.length<=99&&m.every(r=>Array.isArray(r)&&r.length===m[0].length&&r.every(fin_)))st.mats[k]=m.map(r=>r.slice())}
    if(o.programs)for(const n in o.programs){const p=o.programs[n];if(/^[A-Z0-9 ~."{}\[\]'+\-*\/]{1,8}$/.test(n)&&Array.isArray(p)&&p.every(x=>typeof x==='string')){const ts=p.map(ptok).filter(Boolean);if(ts.length===p.length)PRG[n]=ts}}psave();
    if(o.python)for(const n in o.python)if(/^[A-Za-z_][A-Za-z0-9_]{0,7}$/.test(n)&&typeof o.python[n]==='string')PYF[n]=o.python[n].slice(0,60000);pySave();
    if(o.eact)for(const n in o.eact){const r=o.eact[n];if(/^[A-Za-z0-9_]{1,8}$/.test(n)&&Array.isArray(r))EAF[n]=r.filter(x=>x&&typeof x.s==='string').map(x=>({t:x.t==='calc'?'calc':'text',s:x.s.slice(0,500),out:typeof x.out==='string'?x.out.slice(0,40):null}))}eaSave();
    if(o.ssht&&typeof o.ssht==='object'){for(const id in o.ssht)if(/^[A-Z][0-9]{1,3}$/.test(id)&&typeof o.ssht[id]==='string')SS.cells[id]=o.ssht[id].slice(0,200);ssSave()}}
  function lkRecv(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files&&i.files[0];if(!f)return;if(f.size>5e6){LK.msg='Receive ERROR';draw();return}
      f.text().then(t=>{try{lkLoad(JSON.parse(t));LK.msg='Complete!'}catch(e){LK.msg='Receive ERROR'}draw()})};i.click()}
  XD.link=()=>{T(0,0,'Communication');txt(0,16,'Cable Type :File');txt(0,24,'TRAN: save a data');txt(0,32,'file to this device');txt(0,40,'RECV: load a file');if(LK.msg){fill(0,48,W,8,0);txt(0,48,LK.msg)}fbar(['TRAN','RECV','','','',''])};
  XK.link=a=>{LK.msg=null;if(a==='F1')lkTran();else if(a==='F2')lkRecv()};
  /* ================= MEMORY: xem và xóa dữ liệu trong bộ nhớ chính ================= */
  const MEM={sel:0,top:0,mark:new Set()};
  function memItems(){const it=[];const nv='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(c=>st.vars[c]).length;if(nv)it.push({n:'ALPHA MEM',d:nv+' var',del:()=>{'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(c=>st.vars[c]=0)}});
    SD.L.forEach((l,i)=>{if(l.length)it.push({n:'LIST '+(i+1),d:l.length+' el',del:()=>{SD.L[i]=[]}})});
    for(const k in st.mats)if(st.mats[k])it.push({n:'MAT '+k,d:st.mats[k].length+'×'+st.mats[k][0].length,del:()=>{st.mats[k]=null}});
    pnames().forEach(n=>it.push({n:'PROG '+n,d:'',del:()=>{delete PRG[n];psave()}}));
    pyNames().forEach(n=>it.push({n:n+'.py',d:'',del:()=>{delete PYF[n];pySave()}}));
    Object.keys(EAF).sort().forEach(n=>it.push({n:'eACT '+n,d:'',del:()=>{delete EAF[n];eaSave()}}));
    const nc=Object.keys(SS.cells).length;if(nc)it.push({n:'SHEET',d:nc+' cell',del:()=>{SS.cells={};ssSave()}});
    const nf=st.fns.filter(f=>f.t.length).length;if(nf)it.push({n:'Y=DATA',d:nf+' fn',del:()=>{st.fns.forEach((f,i)=>st.fns[i]={t:[],on:true})}});return it}
  XD.mem=()=>{const it=memItems();T(0,0,'Main Memory');if(!it.length)txt(6,24,'No Data');if(MEM.sel>=it.length)MEM.sel=Math.max(0,it.length-1);if(MEM.sel<MEM.top)MEM.top=MEM.sel;if(MEM.sel>=MEM.top+6)MEM.top=MEM.sel-5;
    for(let i=0;i<6;i++){const k=MEM.top+i;if(k>=it.length)break;const y=(i+1)*8,o=it[k];if(MEM.mark.has(o.n))txt(0,y,'▶');txt(6,y,clip(o.n,12));txt(W-[...o.d].length*6,y,o.d);if(k===MEM.sel)invR(6,y,W-6,8)}
    fbar(['SEL','DEL','','','',''])};
  XK.mem=a=>{const it=memItems();if(a==='up'){MEM.sel=Math.max(0,MEM.sel-1);return}if(a==='down'){MEM.sel=Math.min(it.length-1,MEM.sel+1);return}
    if(a==='F1'&&it[MEM.sel]){const n=it[MEM.sel].n;MEM.mark.has(n)?MEM.mark.delete(n):MEM.mark.add(n);return}
    if(a==='F2'&&it.length){const sel=it.filter(o=>MEM.mark.has(o.n)),go=sel.length?sel:[it[MEM.sel]];pop([go.length>1?'Delete '+go.length+' Items?':'Delete '+clip(go[0].n,10)+'?','Yes:[F1]  No:[F6]'],'yn');st.pop.yes=()=>{go.forEach(o=>o.del());MEM.mark.clear()}}};
  {const o=openApp;openApp=k=>{o(k);if(st.app==='mem'){MEM.sel=0;MEM.top=0;MEM.mark.clear()}}}
  /* ================= SYSTEM: độ tương phản, tự tắt máy, ngôn ngữ, phiên bản, đặt lại ================= */
  const SYS={scr:'top',lang:0};st.contrast=ls.get('g9-contrast',0);st.apo=ls.get('g9-apo',10);let lastKey=Date.now();
  const SU0={};for(const k in st){const v=st[k];if((typeof v==='string'||typeof v==='number')&&!['app','sel','ans','contrast','apo'].includes(k))SU0[k]=v}
  XD.sys=()=>{const S=SYS;
    if(S.scr==='top'){T(0,0,'System Manager');[['☼','Contrast'],['PWR','Power Properties'],['LANG','System Language'],['VER','Version'],['RSET','Reset']].forEach(([a,b],i)=>{txt(0,(i+1)*8+2,a);txt(30,(i+1)*8+2,':'+b)});fbar(['☼','PWR','LANG','VER','RSET',''])}
    else if(S.scr==='con'){T(0,0,'Contrast');txt(0,16,'LIGHT');txt(W-24,16,'DARK');rect(4,28,120,8);const x=4+Math.round((st.contrast+5)/10*112);fill(x,29,8,6);txt(0,48,'◀/▶ : adjust')}
    else if(S.scr==='pwr'){T(0,0,'Power Properties');txt(0,16,'Auto Power Off');txt(0,24,':'+st.apo+' Min');fbar(['10Min','60Min','','','',''])}
    else if(S.scr==='lang'){T(0,0,'System Language');txt(6,16,'English');invR(6,16,W-6,8);txt(0,32,'Other languages are');txt(0,40,'not emulated.')}
    else if(S.scr==='ver'){T(0,0,'Version');txt(0,16,'ISA Calculator');txt(0,24,'fx-9860GIII mode');txt(0,32,'(emulator, not');txt(0,40,'Casio OS)')}
    else if(S.scr==='rset'){T(0,0,'Reset');txt(0,16,'STUP:Setup Data');txt(0,24,'MAIN:Main Memories');txt(0,32,'PY  :Python Files');txt(0,40,'ALL :All');fbar(['STUP','MAIN','PY','','','ALL'])}};
  function resetSetup(){Object.assign(st,SU0)}
  function resetMain(){'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(c=>st.vars[c]=0);st.ans=0;SD.L.forEach((l,i)=>SD.L[i]=[]);for(const k in st.mats)st.mats[k]=null;if(st.vcts)for(const k in st.vcts)st.vcts[k]=null;
    for(const n in PRG)delete PRG[n];psave();st.fns.forEach((f,i)=>st.fns[i]={t:[],on:true});for(const n in EAF)delete EAF[n];eaSave();SS.cells={};ssSave();st.run.hist=[];st.run.ed=ED()}
  XK.sys=a=>{const S=SYS;
    if(S.scr==='top'){const m={F1:'con',F2:'pwr',F3:'lang',F4:'ver',F5:'rset'}[a];if(m)S.scr=m;return}
    if(a==='exit'){S.scr='top';return}
    if(S.scr==='con'){if(a==='left'||a==='right'){st.contrast=Math.max(-5,Math.min(5,st.contrast+(a==='left'?-1:1)));ls.set('g9-contrast',st.contrast)}return}
    if(S.scr==='pwr'){if(a==='F1'||a==='F2'){st.apo=a==='F1'?10:60;ls.set('g9-apo',st.apo)}return}
    if(S.scr==='rset'){const ask=(q,f)=>{pop([q,'Yes:[F1]  No:[F6]'],'yn');st.pop.yes=()=>{f();pop(['Complete!','','Press:[EXIT]'],'info')}};
      if(a==='F1')ask('Reset Setup Data?',resetSetup);else if(a==='F2')ask('Reset Main Memories?',resetMain);else if(a==='F3')ask('Delete Python Files?',()=>{for(const n in PYF)delete PYF[n];pySave()});
      else if(a==='F6')ask('Reset All?',()=>{resetSetup();resetMain();for(const n in PYF)delete PYF[n];pySave();st.contrast=0;ls.set('g9-contrast',0)})}};
  {const o=openApp;openApp=k=>{o(k);if(st.app==='sys')SYS.scr='top'}}
  /* độ tương phản: màu điểm sáng/tối theo st.contrast; tự tắt máy sau st.apo phút không bấm phím */
  function g9bg(){const t=Math.max(0,(st.contrast||0)/5);const k=1-t*.18;return`rgb(${Math.round(188*k)},${Math.round(199*k)},${Math.round(179*k)})`}
  function g9ink(){const t=(st.contrast||0)/5;const mix=(a,b,k)=>Math.round(a+(b-a)*k);const k=t<0?-t*.55:0;return`rgb(${mix(22,150,k)},${mix(28,160,k)},${mix(18,140,k)})`}
  {const a0=act;act=a=>{lastKey=Date.now();a0(a)}}
  setInterval(()=>{if(on()&&!st.off&&Date.now()-lastKey>st.apo*60000){st.off=true;draw()}},20000);
  /* gắn các ứng dụng vào menu chính */
  APPS[2]=['e·ACT','eact'];APPS[3]=['S·SHT','ssht'];APPS[5]=['DYNA','dyna'];APPS[8]=['CONICS','conics'];APPS[12]=['E-CON3','econ'];APPS[13]=['LINK','link'];APPS[14]=['MEMORY','mem'];APPS[15]=['SYSTEM','sys'];APPS[16]=['PYTHON','py'];
  /* ô chữ nhận phím chữ của bàn phím máy tính khi đang soạn văn bản */
  function TXA(){if(st.pop||PK)return false;return st.app==='py'&&['edit','shell','new'].includes(PYS.scr)||st.app==='eact'&&EA.scr!=='list'||st.app==='ssht'}
  return{keys,render,noExam,act:a=>{act(a);fin()},press:seq=>{for(const a of seq){const k=KEYS.find(k=>k.m===a);if(k)press(k);else{act(a);fin()}}},state:st,get pixels(){return P},
    /* lõi đồ thị dùng chung với màn hình lớn (mod/do-thi-3d.js): cùng token, cùng bộ dịch math.js, cùng bộ nhớ A đến Z, cùng V-Window, cùng G-Solv, CONICS, DYNA */
    gx:{TK,tok,TOM,compile,scope,num,evalT,fnOf,fnV,gxY,gxPts,roots,extrema,simpson,cnCurves,CF,fmt,fmtN,needMath,tInit,vwinKey,dyStop,draw}}})();
if(typeof S!=='undefined'&&S.model&&S.model.id==='c9860g3'){buildKeys();render();fitCalc()}
