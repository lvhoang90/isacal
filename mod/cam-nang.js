/* Copyright (C) 2026 Lương Việt Hoàng. SPDX-License-Identifier: GPL-3.0-or-later */
/* ISA Calculator, Cẩm nang công thức, bảng tuần hoàn (CN). Tách khỏi tệp chính ngày 10/12/2026 để trang mở nhẹ hơn; nạp lười qua MOD.load.
   Dùng chung phạm vi toàn cục với tệp chính (S, $, render, ...). */
const CN_SRC={};
CN_SRC.toan=String.raw`
# Mệnh đề, tập hợp | 10
## Mệnh đề kéo theo, tương đương | 10
$P \Rightarrow Q$: "Nếu P thì Q"; P là điều kiện đủ để có Q, Q là điều kiện cần để có P.
$P \Leftrightarrow Q$: P là điều kiện cần và đủ để có Q.
Phủ định: $\overline{\forall x \in X, P(x)}$ là $\exists x \in X, \overline{P(x)}$; $\overline{\exists x \in X, P(x)}$ là $\forall x \in X, \overline{P(x)}$.
> SGK trình bày phép phủ định mệnh đề chứa $\forall$, $\exists$ qua ví dụ (Toán 10 T1, tr.10).
## Các phép toán tập hợp | 10
$A \cap B = \{x \mid x \in A \text{ và } x \in B\}$
$A \cup B = \{x \mid x \in A \text{ hoặc } x \in B\}$
$A \setminus B = \{x \mid x \in A \text{ và } x \notin B\}$
Nếu $A \subset E$ thì phần bù $C_E A = E \setminus A$.
## Các tập con của ℝ | 10
Khoảng: $(a;b) = \{x \in \mathbb{R} \mid a < x < b\}$, $(a;+\infty) = \{x \in \mathbb{R} \mid x > a\}$, $(-\infty;b) = \{x \in \mathbb{R} \mid x < b\}$, $(-\infty;+\infty) = \mathbb{R}$
Đoạn: $[a;b] = \{x \in \mathbb{R} \mid a \le x \le b\}$
Nửa khoảng: $[a;b) = \{x \in \mathbb{R} \mid a \le x < b\}$, $(a;b] = \{x \in \mathbb{R} \mid a < x \le b\}$
$[a;+\infty) = \{x \in \mathbb{R} \mid x \ge a\}$, $(-\infty;b] = \{x \in \mathbb{R} \mid x \le b\}$
> Theo SGK Toán 10 T1, tr.16.

# Hàm số bậc hai, tam thức | 10
## Hàm số bậc hai | 10
$y = ax^2 + bx + c \; (a \ne 0)$, $\Delta = b^2 - 4ac$
Đỉnh $I\left(-\frac{b}{2a}; -\frac{\Delta}{4a}\right)$, trục đối xứng $x = -\frac{b}{2a}$.
$a > 0$: đồ thị quay bề lõm lên, nghịch biến trên $\left(-\infty; -\frac{b}{2a}\right)$, đồng biến trên $\left(-\frac{b}{2a}; +\infty\right)$, giá trị nhỏ nhất $-\frac{\Delta}{4a}$.
$a < 0$: ngược lại, giá trị lớn nhất $-\frac{\Delta}{4a}$.
## Công thức nghiệm phương trình bậc hai | 10
$ax^2 + bx + c = 0 \; (a \ne 0)$, $\Delta = b^2 - 4ac$
$\Delta > 0$: hai nghiệm phân biệt $x_{1,2} = \frac{-b \pm \sqrt{\Delta}}{2a}$
$\Delta = 0$: nghiệm kép $x = -\frac{b}{2a}$; $\Delta < 0$: vô nghiệm.
Khi $b = 2b'$: $\Delta' = b'^2 - ac$, $x_{1,2} = \frac{-b' \pm \sqrt{\Delta'}}{a}$
> Kiến thức lớp 9 (ôn lại). SGK Toán 10 chỉ gọi $\Delta$, $\Delta'$ là biệt thức và biệt thức thu gọn của tam thức (T2, tr.19).
## Định lí Viète | 10
Nếu $x_1, x_2$ là nghiệm của $ax^2 + bx + c = 0$ thì
$x_1 + x_2 = -\frac{b}{a}, \quad x_1 x_2 = \frac{c}{a}$
$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$
> Nếu $a + b + c = 0$ thì $x_1 = 1$, $x_2 = \frac{c}{a}$; nếu $a - b + c = 0$ thì $x_1 = -1$, $x_2 = -\frac{c}{a}$.
> Kiến thức lớp 9 (ôn lại), SGK Toán 10 không nhắc lại.
## Dấu của tam thức bậc hai | 10
$f(x) = ax^2 + bx + c \; (a \ne 0)$
$\Delta < 0$: $f(x)$ cùng dấu với $a$ với mọi $x \in \mathbb{R}$.
$\Delta = 0$: $f(x)$ cùng dấu với $a$ với mọi $x \ne -\frac{b}{2a}$ và $f\left(-\frac{b}{2a}\right) = 0$.
$\Delta > 0$: $f(x)$ có hai nghiệm $x_1 < x_2$; cùng dấu với $a$ với mọi $x \in (-\infty; x_1) \cup (x_2; +\infty)$, trái dấu với $a$ với mọi $x \in (x_1; x_2)$.
> Có thể thay $\Delta$ bởi $\Delta'$ (SGK Toán 10 T2, tr.21).
## Phương trình quy về bậc hai | 10
Dạng $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$ và $\sqrt{ax^2 + bx + c} = dx + e$:
Bình phương hai vế, giải phương trình nhận được, thử lại các nghiệm vào phương trình ban đầu rồi kết luận.
> Cách viết tương đương (mở rộng, ngoài SGK): $\sqrt{f(x)} = \sqrt{g(x)} \Leftrightarrow \begin{cases} f(x) = g(x) \\ f(x) \ge 0 \end{cases}$; $\sqrt{f(x)} = g(x) \Leftrightarrow \begin{cases} g(x) \ge 0 \\ f(x) = g(x)^2 \end{cases}$
## Bất phương trình bậc nhất hai ẩn | 10
$ax + by \le c$ (hoặc $<, \ge, >$), $a, b$ không đồng thời bằng 0.
Miền nghiệm: vẽ đường thẳng $ax + by = c$, lấy điểm $M(x_0; y_0)$ không thuộc đường thẳng; nếu $ax_0 + by_0 < c$ thì nửa mặt phẳng chứa $M$ là miền nghiệm của $ax + by < c$.
> Giá trị lớn nhất, nhỏ nhất của $F = ax + by$ trên miền đa giác đạt tại một đỉnh của đa giác.

# Hệ thức lượng trong tam giác | 10
## Giá trị lượng giác góc 0° đến 180° | 10
$\tan\alpha = \frac{\sin\alpha}{\cos\alpha} \; (\alpha \ne 90^\circ)$, $\cot\alpha = \frac{\cos\alpha}{\sin\alpha} \; (\alpha \ne 0^\circ, \alpha \ne 180^\circ)$
$\sin(180^\circ - \alpha) = \sin\alpha$, $\cos(180^\circ - \alpha) = -\cos\alpha$
$\tan(180^\circ - \alpha) = -\tan\alpha \; (\alpha \ne 90^\circ)$, $\cot(180^\circ - \alpha) = -\cot\alpha \; (0^\circ < \alpha < 180^\circ)$
$\sin(90^\circ - \alpha) = \cos\alpha$, $\cos(90^\circ - \alpha) = \sin\alpha$
> Góc phụ $90^\circ - \alpha$: SGK nêu ở Luyện tập 2 (Toán 10 T1, tr.36).
## Định lí côsin | 10
Tam giác ABC, $a = BC$, $b = CA$, $c = AB$:
$a^2 = b^2 + c^2 - 2bc\cos A$
$\cos A = \frac{b^2 + c^2 - a^2}{2bc}$
## Định lí sin | 10
$\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R$
> $R$ là bán kính đường tròn ngoại tiếp tam giác.
## Diện tích tam giác | 10
$S = \frac{1}{2} a h_a = \frac{1}{2} bc\sin A = \frac{abc}{4R} = pr$
Công thức Heron: $S = \sqrt{p(p-a)(p-b)(p-c)}$, với $p = \frac{a+b+c}{2}$
> $r$ là bán kính đường tròn nội tiếp, $p$ là nửa chu vi.
## Độ dài đường trung tuyến | 10
$m_a^2 = \frac{2(b^2 + c^2) - a^2}{4}$
> Không có trong SGK Toán 10; là hệ quả của định lí côsin.

# Vectơ trong mặt phẳng | 10
## Tổng, hiệu hai vectơ | 10
Quy tắc ba điểm: $\overrightarrow{AB} + \overrightarrow{BC} = \overrightarrow{AC}$
Quy tắc hình bình hành ABCD: $\overrightarrow{AB} + \overrightarrow{AD} = \overrightarrow{AC}$
Hiệu: $\overrightarrow{MN} = \overrightarrow{ON} - \overrightarrow{OM}$ với mọi điểm $O$
Nhân với số: $k(\vec{a} + \vec{b}) = k\vec{a} + k\vec{b}$, $(k + t)\vec{a} = k\vec{a} + t\vec{a}$
## Trung điểm, trọng tâm | 10
$I$ là trung điểm $AB$: $\overrightarrow{IA} + \overrightarrow{IB} = \vec{0}$, $\overrightarrow{OA} + \overrightarrow{OB} = 2\overrightarrow{OI}$ với mọi điểm $O$
$G$ là trọng tâm tam giác ABC: $\overrightarrow{GA} + \overrightarrow{GB} + \overrightarrow{GC} = \vec{0}$, $\overrightarrow{OA} + \overrightarrow{OB} + \overrightarrow{OC} = 3\overrightarrow{OG}$
## Tích vô hướng | 10
$\vec{a} \cdot \vec{b} = |\vec{a}| \cdot |\vec{b}| \cos(\vec{a}, \vec{b})$
$\vec{a} \perp \vec{b} \Leftrightarrow \vec{a} \cdot \vec{b} = 0$; $\vec{a}^2 = |\vec{a}|^2$
$(\vec{a} + \vec{b})^2 = \vec{a}^2 + 2\vec{a} \cdot \vec{b} + \vec{b}^2$, $(\vec{a} + \vec{b})(\vec{a} - \vec{b}) = \vec{a}^2 - \vec{b}^2$
Tọa độ $\vec{a} = (x_1; y_1)$, $\vec{b} = (x_2; y_2)$: $\vec{a} \cdot \vec{b} = x_1x_2 + y_1y_2$
Nếu $\vec{a} \ne \vec{0}$ và $\vec{b} \ne \vec{0}$: $\cos(\vec{a}, \vec{b}) = \frac{x_1x_2 + y_1y_2}{\sqrt{x_1^2 + y_1^2} \cdot \sqrt{x_2^2 + y_2^2}}$
## Tọa độ vectơ, điểm | 10
$\vec{a} = (x; y)$: $|\vec{a}| = \sqrt{x^2 + y^2}$
$\overrightarrow{AB} = (x_B - x_A; y_B - y_A)$, $AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$
Trung điểm $I\left(\frac{x_A + x_B}{2}; \frac{y_A + y_B}{2}\right)$
Trọng tâm $G\left(\frac{x_A + x_B + x_C}{3}; \frac{y_A + y_B + y_C}{3}\right)$
$\vec{v} = (x'; y')$ cùng phương $\vec{u} = (x; y) \ne \vec{0}$ khi và chỉ khi có số $k$ để $x' = kx$, $y' = ky$
> Cách thử nhanh (ngoài SGK): cùng phương khi $xy' - x'y = 0$.

# Tọa độ trong mặt phẳng | 10
## Phương trình đường thẳng | 10
Tổng quát: $ax + by + c = 0$ ($a$, $b$ không đồng thời bằng 0), vectơ pháp tuyến $\vec{n} = (a; b)$
Qua $M(x_0;y_0)$, pháp tuyến $\vec{n} = (a;b)$: $a(x - x_0) + b(y - y_0) = 0$
Tham số: $\begin{cases} x = x_0 + u_1 t \\ y = y_0 + u_2 t \end{cases}$, vectơ chỉ phương $\vec{u} = (u_1; u_2) \ne \vec{0}$
> $\vec{u} = (u_1;u_2)$ là vectơ chỉ phương thì $\vec{n} = (u_2; -u_1)$ là vectơ pháp tuyến. Nếu $b \ne 0$, đưa được về $y = -\frac{a}{b}x - \frac{c}{b}$.
## Góc, khoảng cách | 10
Góc $\varphi$ giữa $\Delta_1, \Delta_2$ có pháp tuyến $\vec{n_1}, \vec{n_2}$: $\cos\varphi = |\cos(\vec{n_1}, \vec{n_2})| = \frac{|a_1a_2 + b_1b_2|}{\sqrt{a_1^2 + b_1^2} \cdot \sqrt{a_2^2 + b_2^2}}$
$\Delta_1 \perp \Delta_2 \Leftrightarrow a_1a_2 + b_1b_2 = 0$
Khoảng cách từ $M(x_0;y_0)$ đến $\Delta: ax + by + c = 0$:
$d(M, \Delta) = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$
## Đường tròn | 10
Tâm $I(a;b)$, bán kính $R$: $(x - a)^2 + (y - b)^2 = R^2$
Dạng $x^2 + y^2 - 2ax - 2by + c = 0$ với $a^2 + b^2 - c > 0$: tâm $I(a;b)$, $R = \sqrt{a^2 + b^2 - c}$
Tiếp tuyến tại $M(x_0;y_0)$: $(a - x_0)(x - x_0) + (b - y_0)(y - y_0) = 0$
## Ba đường conic | 10
Elip: $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1 \; (a > b > 0)$, $c = \sqrt{a^2 - b^2}$, tiêu điểm $F_1(-c;0)$, $F_2(c;0)$, tiêu cự $2c$, $MF_1 + MF_2 = 2a$
Hypebol: $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1 \; (a, b > 0)$, $c = \sqrt{a^2 + b^2}$, tiêu điểm $F_1(-c;0)$, $F_2(c;0)$, $|MF_1 - MF_2| = 2a$
Parabol: $y^2 = 2px \; (p > 0)$, tiêu điểm $F\left(\frac{p}{2}; 0\right)$, đường chuẩn $x = -\frac{p}{2}$

# Đại số tổ hợp, xác suất | 10
## Hoán vị, chỉnh hợp, tổ hợp | 10
$P_n = n! = n(n-1)\cdots 2 \cdot 1$, quy ước $0! = 1$
$A_n^k = \frac{n!}{(n-k)!} \; (1 \le k \le n)$, $P_n = A_n^n$
$C_n^k = \frac{n!}{k!(n-k)!} = \frac{A_n^k}{k!} \; (0 \le k \le n)$
> Mở rộng (ngoài SGK 10): $C_n^k = C_n^{n-k}$, $C_{n-1}^{k-1} + C_{n-1}^{k} = C_n^k$.
> Bấm máy: nPr, nCr (SHIFT ×, SHIFT ÷ trên nhiều dòng Casio).
## Nhị thức Newton | 10
$(a+b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$
$(a+b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5$
> SGK Toán 10 chỉ học với $n \in \{4; 5\}$ (T2, tr.74). Dạng tổng quát $(a+b)^n = \sum_{k=0}^{n} C_n^k a^{n-k} b^k$ là mở rộng.
## Xác suất cổ điển | 10
$P(A) = \frac{n(A)}{n(\Omega)}$, $0 \le P(A) \le 1$, $P(\Omega) = 1$, $P(\varnothing) = 0$
$P(\overline{A}) = 1 - P(A)$
## Công thức cộng, nhân xác suất | 11
$P(A \cup B) = P(A) + P(B) - P(AB)$
$A, B$ xung khắc: $P(A \cup B) = P(A) + P(B)$
$A, B$ độc lập: $P(AB) = P(A) \cdot P(B)$
> SGK viết $P(AB)$ cho xác suất của biến cố giao $A \cap B$.
## Xác suất có điều kiện | 12
$P(A \mid B) = \frac{P(AB)}{P(B)} \; (P(B) > 0)$
Công thức nhân: $P(AB) = P(B) \cdot P(A \mid B)$
## Xác suất toàn phần, Bayes | 12
Toàn phần: $P(B) = P(A) \cdot P(B \mid A) + P(\overline{A}) \cdot P(B \mid \overline{A})$
Bayes ($P(B) > 0$): $P(A \mid B) = \frac{P(A) \cdot P(B \mid A)}{P(B)} = \frac{P(A) \cdot P(B \mid A)}{P(A) \cdot P(B \mid A) + P(\overline{A}) \cdot P(B \mid \overline{A})}$

# Thống kê | 10
## Số trung bình, trung vị, mốt | 10
$\bar{x} = \frac{x_1 + x_2 + \cdots + x_n}{n}$; có tần số: $\bar{x} = \frac{m_1x_1 + \cdots + m_kx_k}{n}$
Trung vị $M_e$: sắp xếp theo thứ tự không giảm; $n$ lẻ lấy số chính giữa, $n$ chẵn lấy trung bình hai số chính giữa.
Mốt: giá trị có tần số lớn nhất.
## Phương sai, độ lệch chuẩn | 10
$s^2 = \frac{1}{n}\left[(x_1 - \bar{x})^2 + \cdots + (x_n - \bar{x})^2\right]$, $s = \sqrt{s^2}$
Phương sai hiệu chỉnh: $\hat{s}^2 = \frac{1}{n - 1}\left[(x_1 - \bar{x})^2 + \cdots + (x_n - \bar{x})^2\right]$
Khoảng biến thiên $R = x_{max} - x_{min}$; khoảng tứ phân vị $\Delta_Q = Q_3 - Q_1$
> Giá trị bất thường: lớn hơn $Q_3 + 1{,}5\Delta_Q$ hoặc bé hơn $Q_1 - 1{,}5\Delta_Q$.
> Biến đổi tương đương (ngoài SGK): $s^2 = \frac{1}{n}(x_1^2 + \cdots + x_n^2) - \bar{x}^2$.
## Mẫu số liệu ghép nhóm | 11
Giá trị đại diện nhóm $[a_i; a_{i+1})$: $x_i = \frac{a_i + a_{i+1}}{2}$, $\bar{x} = \frac{m_1x_1 + \cdots + m_kx_k}{n}$, $n = m_1 + \cdots + m_k$
Trung vị: $M_e = a_p + \frac{\frac{n}{2} - (m_1 + \cdots + m_{p-1})}{m_p} \cdot (a_{p+1} - a_p)$
Tứ phân vị: $Q_1$, $Q_3$ tính như trung vị, thay $\frac{n}{2}$ bằng $\frac{n}{4}$, $\frac{3n}{4}$ và dùng nhóm chứa $Q_1$, $Q_3$.
Mốt: $M_o = a_j + \frac{m_j - m_{j-1}}{(m_j - m_{j-1}) + (m_j - m_{j+1})} \cdot h$
> $[a_p; a_{p+1})$ là nhóm chứa trung vị, $m_p$ là tần số nhóm đó; với $p = 1$ lấy $m_1 + \cdots + m_{p-1} = 0$. $[a_j;a_{j+1})$ là nhóm có tần số lớn nhất, $h$ là độ dài nhóm, quy ước $m_0 = m_{k+1} = 0$.
## Phương sai mẫu ghép nhóm | 12
$s^2 = \frac{1}{n}\left[m_1(x_1 - \bar{x})^2 + \cdots + m_k(x_k - \bar{x})^2\right]$, $s = \sqrt{s^2}$
Tính nhanh: $s^2 = \frac{1}{n}(m_1x_1^2 + \cdots + m_kx_k^2) - \bar{x}^2$
Khoảng biến thiên $R = a_{k+1} - a_1$; khoảng tứ phân vị $\Delta_Q = Q_3 - Q_1$
> $x_i$ là giá trị đại diện, $m_i$ là tần số của nhóm thứ $i$ (SGK Toán 12 T1, tr.80).

# Lượng giác | 11
## Đơn vị đo góc | 11
$180^\circ = \pi \text{ rad}$, $1^\circ = \frac{\pi}{180} \text{ rad}$, $1 \text{ rad} = \left(\frac{180}{\pi}\right)^\circ$
Độ dài cung: $l = R\alpha$ ($\alpha$ tính bằng rad)
Hệ thức Chasles: $\text{sđ}(Ou, Ov) + \text{sđ}(Ov, Ow) = \text{sđ}(Ou, Ow) + k360^\circ \; (k \in \mathbb{Z})$
## Hệ thức cơ bản | 11
$\sin^2\alpha + \cos^2\alpha = 1$
$\tan\alpha = \frac{\sin\alpha}{\cos\alpha}$, $\cot\alpha = \frac{\cos\alpha}{\sin\alpha}$
$1 + \tan^2\alpha = \frac{1}{\cos^2\alpha} \; \left(\alpha \ne \frac{\pi}{2} + k\pi\right)$
$1 + \cot^2\alpha = \frac{1}{\sin^2\alpha} \; (\alpha \ne k\pi)$
$\tan\alpha \cdot \cot\alpha = 1 \; \left(\alpha \ne \frac{k\pi}{2}\right)$, $k \in \mathbb{Z}$
## Giá trị lượng giác đặc biệt | 11
$\sin 0 = 0$, $\sin\frac{\pi}{6} = \frac{1}{2}$, $\sin\frac{\pi}{4} = \frac{\sqrt{2}}{2}$, $\sin\frac{\pi}{3} = \frac{\sqrt{3}}{2}$, $\sin\frac{\pi}{2} = 1$
$\cos 0 = 1$, $\cos\frac{\pi}{6} = \frac{\sqrt{3}}{2}$, $\cos\frac{\pi}{4} = \frac{\sqrt{2}}{2}$, $\cos\frac{\pi}{3} = \frac{1}{2}$, $\cos\frac{\pi}{2} = 0$
$\tan\frac{\pi}{6} = \frac{1}{\sqrt{3}}$, $\tan\frac{\pi}{4} = 1$, $\tan\frac{\pi}{3} = \sqrt{3}$
## Góc liên quan đặc biệt | 11
Đối: $\cos(-\alpha) = \cos\alpha$, $\sin(-\alpha) = -\sin\alpha$, $\tan(-\alpha) = -\tan\alpha$
Bù: $\sin(\pi - \alpha) = \sin\alpha$, $\cos(\pi - \alpha) = -\cos\alpha$, $\tan(\pi - \alpha) = -\tan\alpha$
Hơn kém $\pi$: $\sin(\pi + \alpha) = -\sin\alpha$, $\cos(\pi + \alpha) = -\cos\alpha$, $\tan(\pi + \alpha) = \tan\alpha$
Phụ: $\sin\left(\frac{\pi}{2} - \alpha\right) = \cos\alpha$, $\cos\left(\frac{\pi}{2} - \alpha\right) = \sin\alpha$, $\tan\left(\frac{\pi}{2} - \alpha\right) = \cot\alpha$
Chu kì: $\sin(\alpha + k2\pi) = \sin\alpha$, $\cos(\alpha + k2\pi) = \cos\alpha \; (k \in \mathbb{Z})$
> Mẹo nhớ (ngoài SGK): cos đối, sin bù, phụ chéo, hơn kém π tang côtang.
## Công thức cộng | 11
$\cos(a \pm b) = \cos a\cos b \mp \sin a\sin b$
$\sin(a \pm b) = \sin a\cos b \pm \cos a\sin b$
$\tan(a \pm b) = \frac{\tan a \pm \tan b}{1 \mp \tan a\tan b}$
> Giả thiết các biểu thức đều có nghĩa.
## Công thức nhân đôi, hạ bậc | 11
$\sin 2a = 2\sin a\cos a$
$\cos 2a = \cos^2 a - \sin^2 a = 2\cos^2 a - 1 = 1 - 2\sin^2 a$
$\tan 2a = \frac{2\tan a}{1 - \tan^2 a}$
$\cos^2 a = \frac{1 + \cos 2a}{2}$, $\sin^2 a = \frac{1 - \cos 2a}{2}$
## Biến đổi tích thành tổng | 11
$\cos a\cos b = \frac{1}{2}[\cos(a - b) + \cos(a + b)]$
$\sin a\sin b = \frac{1}{2}[\cos(a - b) - \cos(a + b)]$
$\sin a\cos b = \frac{1}{2}[\sin(a - b) + \sin(a + b)]$
## Biến đổi tổng thành tích | 11
$\cos u + \cos v = 2\cos\frac{u + v}{2}\cos\frac{u - v}{2}$
$\cos u - \cos v = -2\sin\frac{u + v}{2}\sin\frac{u - v}{2}$
$\sin u + \sin v = 2\sin\frac{u + v}{2}\cos\frac{u - v}{2}$
$\sin u - \sin v = 2\cos\frac{u + v}{2}\sin\frac{u - v}{2}$
## Phương trình lượng giác cơ bản | 11
$\sin x = m$ có nghiệm khi và chỉ khi $|m| \le 1$; $\cos x = m$ cũng vậy.
$\sin x = \sin\alpha \Leftrightarrow x = \alpha + k2\pi$ hoặc $x = \pi - \alpha + k2\pi \; (k \in \mathbb{Z})$
$\cos x = \cos\alpha \Leftrightarrow x = \alpha + k2\pi$ hoặc $x = -\alpha + k2\pi \; (k \in \mathbb{Z})$
$\tan x = \tan\alpha \Leftrightarrow x = \alpha + k\pi$; $\cot x = \cot\alpha \Leftrightarrow x = \alpha + k\pi$ $(k \in \mathbb{Z})$
Đặc biệt: $\sin x = 0 \Leftrightarrow x = k\pi$, $\cos x = 0 \Leftrightarrow x = \frac{\pi}{2} + k\pi$, $\sin x = 1 \Leftrightarrow x = \frac{\pi}{2} + k2\pi$, $\cos x = 1 \Leftrightarrow x = k2\pi$
## Hàm số lượng giác | 11
$y = \sin x$, $y = \cos x$: tập xác định $\mathbb{R}$, tập giá trị $[-1; 1]$, chu kì $2\pi$
$y = \tan x$: $x \ne \frac{\pi}{2} + k\pi$, chu kì $\pi$; $y = \cot x$: $x \ne k\pi$, chu kì $\pi$
$y = \sin x$, $\tan x$, $\cot x$ là hàm số lẻ; $y = \cos x$ là hàm số chẵn.

# Dãy số, giới hạn | 11
## Cấp số cộng | 11
$u_n = u_{n-1} + d \; (n \ge 2)$, $u_n = u_1 + (n-1)d$
$S_n = \frac{n(u_1 + u_n)}{2} = \frac{n[2u_1 + (n-1)d]}{2}$
> Tính chất (ngoài SGK): $u_k = \frac{u_{k-1} + u_{k+1}}{2} \; (k \ge 2)$.
## Cấp số nhân | 11
$u_n = u_{n-1} \cdot q \; (n \ge 2)$, $u_n = u_1 q^{n-1}$
$S_n = u_1 \frac{1 - q^n}{1 - q} \; (q \ne 1)$
> Tính chất (ngoài SGK): $u_k^2 = u_{k-1} \cdot u_{k+1} \; (k \ge 2)$.
## Giới hạn dãy số | 11
$\lim_{n \to +\infty} \frac{1}{n^k} = 0 \; (k \in \mathbb{N}^*)$, $\lim_{n \to +\infty} q^n = 0 \; (|q| < 1)$, $\lim_{n \to +\infty} c = c$
Cấp số nhân lùi vô hạn ($|q| < 1$): $S = u_1 + u_1q + u_1q^2 + \cdots = \frac{u_1}{1 - q}$
## Giới hạn hàm số | 11
$\lim_{x \to x_0} x = x_0$, $\lim_{x \to x_0} c = c$
$\lim_{x \to +\infty} \frac{1}{x^k} = 0$, $\lim_{x \to -\infty} \frac{1}{x^k} = 0$ ($k$ nguyên dương)
$\lim_{x \to +\infty} x^k = +\infty$; $\lim_{x \to -\infty} x^k = +\infty$ ($k$ chẵn), $-\infty$ ($k$ lẻ)
$\lim_{x \to 0^+} \frac{1}{x} = +\infty$, $\lim_{x \to 0^-} \frac{1}{x} = -\infty$
Hàm số $f$ xác định trên khoảng $(a; b)$ chứa $x_0$ liên tục tại $x_0$ khi $\lim_{x \to x_0} f(x) = f(x_0)$.
> Dạng $\frac{0}{0}$: phân tích nhân tử hoặc nhân liên hợp rồi rút gọn. Hai giới hạn $\frac{1}{x}$ khi $x \to 0^\pm$ suy từ quy tắc giới hạn của thương.

# Mũ, lôgarit | 11
## Lũy thừa | 11
$a^m \cdot a^n = a^{m+n}$, $\frac{a^m}{a^n} = a^{m-n}$, $(a^m)^n = a^{mn}$, $(ab)^n = a^n b^n$, $a^{-n} = \frac{1}{a^n}$
> Với số mũ nguyên: $a \ne 0$, $b \ne 0$. Với số mũ hữu tỉ, thực: $a > 0$, $b > 0$.
$a^{\frac{m}{n}} = \sqrt[n]{a^m} \; (a > 0)$
## Lôgarit | 11
$\log_a b = \alpha \Leftrightarrow a^\alpha = b \; (0 < a \ne 1, b > 0)$
$\log_a 1 = 0$, $\log_a a = 1$, $a^{\log_a b} = b$, $\log_a a^\alpha = \alpha$
$\log_a(bc) = \log_a b + \log_a c$, $\log_a\frac{b}{c} = \log_a b - \log_a c$, $\log_a b^\alpha = \alpha\log_a b$, $\log_{a^\alpha} b = \frac{1}{\alpha}\log_a b$
Đổi cơ số ($0 < a \ne 1$, $0 < c \ne 1$, $b > 0$): $\log_a b = \frac{\log_c b}{\log_c a}$; với $0 < b \ne 1$: $\log_a b = \frac{1}{\log_b a}$
> Lôgarit thập phân viết $\log b$ (hoặc $\lg b$), lôgarit tự nhiên $\ln b = \log_e b$, $e \approx 2{,}7183$.
## Hàm số mũ, lôgarit | 11
$y = a^x$: tập xác định $\mathbb{R}$, tập giá trị $(0;+\infty)$; đồng biến khi $a > 1$, nghịch biến khi $0 < a < 1$.
$y = \log_a x$: tập xác định $(0;+\infty)$, tập giá trị $\mathbb{R}$; đồng biến khi $a > 1$, nghịch biến khi $0 < a < 1$.
## Phương trình, bất phương trình mũ, lôgarit | 11
$a^x = b \; (0 < a \ne 1)$: $b > 0$ thì $x = \log_a b$; $b \le 0$ thì vô nghiệm.
$\log_a x = b \; (0 < a \ne 1) \Leftrightarrow x = a^b$
$a > 1$: $a^{f(x)} > a^{g(x)} \Leftrightarrow f(x) > g(x)$; $0 < a < 1$: đổi chiều bất phương trình.
$a > 1$: $\log_a u > \log_a v \Leftrightarrow u > v > 0$; $0 < a < 1$: $\log_a u > \log_a v \Leftrightarrow 0 < u < v$
## Lãi kép, tăng trưởng | 11
Lãi kép: $A = P(1 + r)^n$
> $P$ vốn ban đầu, $r$ lãi suất mỗi kì, $n$ số kì.
Lãi kép liên tục, tăng trưởng mũ: $A = Pe^{rt}$
> Ở công thức này $r$ là lãi suất hằng năm, $t$ là số năm (SGK Toán 11 T2, tr.13).

# Đạo hàm | 11
## Định nghĩa, ý nghĩa | 11
$f'(x_0) = \lim_{x \to x_0} \frac{f(x) - f(x_0)}{x - x_0}$
Tiếp tuyến tại $M(x_0; y_0)$, $y_0 = f(x_0)$: $y - y_0 = f'(x_0)(x - x_0)$
Vận tốc tức thời $v(t) = s'(t)$, gia tốc $a(t) = v'(t) = s''(t)$
## Bảng đạo hàm | 11
$(c)' = 0$, $(x^n)' = nx^{n-1} \; (n \in \mathbb{N}^*)$, $\left(\frac{1}{x}\right)' = -\frac{1}{x^2}$, $(\sqrt{x})' = \frac{1}{2\sqrt{x}}$
$(\sin x)' = \cos x$, $(\cos x)' = -\sin x$, $(\tan x)' = \frac{1}{\cos^2 x}$, $(\cot x)' = -\frac{1}{\sin^2 x}$
$(e^x)' = e^x$, $(a^x)' = a^x\ln a$, $(\ln x)' = \frac{1}{x}$, $(\log_a x)' = \frac{1}{x\ln a}$
> Giới hạn đặc biệt: $\lim_{x \to 0} (1 + x)^{\frac{1}{x}} = e$, $\lim_{x \to 0} \frac{\ln(1 + x)}{x} = 1$, $\lim_{x \to 0} \frac{e^x - 1}{x} = 1$.
## Quy tắc tính đạo hàm | 11
$(u \pm v)' = u' \pm v'$, $(uv)' = u'v + uv'$, $(ku)' = ku'$
$\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}$
Hàm hợp: $(u^n)' = nu^{n-1}u'$, $\left(\frac{1}{u}\right)' = -\frac{u'}{u^2}$, $(\sqrt{u})' = \frac{u'}{2\sqrt{u}}$
$(\sin u)' = u'\cos u$, $(\cos u)' = -u'\sin u$, $(\tan u)' = \frac{u'}{\cos^2 u}$, $(\cot u)' = -\frac{u'}{\sin^2 u}$
$(e^u)' = u'e^u$, $(a^u)' = u'a^u\ln a$, $(\ln u)' = \frac{u'}{u}$, $(\log_a u)' = \frac{u'}{u\ln a}$

# Ứng dụng đạo hàm | 12
## Tính đơn điệu, cực trị | 12
$f'(x) \ge 0$ (hoặc $\le 0$) trên $K$ và $f'(x) = 0$ chỉ tại hữu hạn điểm thì $f$ đồng biến (nghịch biến) trên $K$.
$f$ liên tục trên $(a; b)$ chứa $x_0$, có đạo hàm trên $(a; x_0)$ và $(x_0; b)$: $f'$ đổi dấu từ $+$ sang $-$ khi qua $x_0$ thì $x_0$ là điểm cực đại; từ $-$ sang $+$ thì là điểm cực tiểu.
## Giá trị lớn nhất, nhỏ nhất trên đoạn | 12
$f$ liên tục trên $[a;b]$: tìm các điểm $x_i \in (a;b)$ mà $f'(x_i)$ bằng 0 hoặc không tồn tại; so sánh $f(a)$, $f(b)$, $f(x_i)$.
## Đường tiệm cận | 12
Tiệm cận ngang $y = y_0$: $\lim_{x \to +\infty} f(x) = y_0$ hoặc $\lim_{x \to -\infty} f(x) = y_0$
Tiệm cận đứng $x = x_0$: $\lim_{x \to x_0^+} f(x) = \pm\infty$ hoặc $\lim_{x \to x_0^-} f(x) = \pm\infty$
Tiệm cận xiên $y = ax + b \; (a \ne 0)$: $\lim [f(x) - (ax + b)] = 0$ khi $x \to +\infty$ hoặc $x \to -\infty$; tính $a = \lim \frac{f(x)}{x}$, $b = \lim [f(x) - ax]$
> Nếu $a = 0$ thì đó là tiệm cận ngang.
Hàm $y = \frac{ax + b}{cx + d}$ ($c \ne 0$, $ad - bc \ne 0$): tiệm cận đứng $x = -\frac{d}{c}$, tiệm cận ngang $y = \frac{a}{c}$
> Dòng trên suy từ định nghĩa; SGK khảo sát hàm này qua ví dụ (Toán 12 T1, tr.28-29).

# Nguyên hàm, tích phân | 12
## Bảng nguyên hàm | 12
$\int x^\alpha dx = \frac{x^{\alpha+1}}{\alpha+1} + C \; (\alpha \ne -1)$, $\int \frac{1}{x} dx = \ln|x| + C$
$\int e^x dx = e^x + C$, $\int a^x dx = \frac{a^x}{\ln a} + C \; (0 < a \ne 1)$
$\int \sin x\, dx = -\cos x + C$, $\int \cos x\, dx = \sin x + C$
$\int \frac{1}{\cos^2 x} dx = \tan x + C$, $\int \frac{1}{\sin^2 x} dx = -\cot x + C$
## Tính chất nguyên hàm, tích phân | 12
$\int kf(x)dx = k\int f(x)dx \; (k \ne 0)$, $\int [f(x) \pm g(x)]dx = \int f(x)dx \pm \int g(x)dx$
Định nghĩa tích phân ($F$ là một nguyên hàm của $f$): $\int_a^b f(x)dx = F(b) - F(a)$
$\int_a^a f(x)dx = 0$, $\int_a^b f(x)dx = -\int_b^a f(x)dx$
$\int_a^b f(x)dx = \int_a^c f(x)dx + \int_c^b f(x)dx \; (a < c < b)$
> Công thức $F(b) - F(a)$ thường gọi là công thức Newton - Leibniz; SGK 12 dùng nó làm định nghĩa tích phân (T2, tr.14).
## Diện tích hình phẳng | 12
$f$ liên tục trên $[a;b]$: $S = \int_a^b |f(x)| dx$
Giữa hai đồ thị ($f$, $g$ liên tục trên $[a;b]$): $S = \int_a^b |f(x) - g(x)| dx$
> Nếu $f(x) - g(x)$ không đổi dấu trên $[a;b]$ thì $\int_a^b |f(x) - g(x)| dx = \left|\int_a^b [f(x) - g(x)] dx\right|$.
## Thể tích | 12
Vật thể có diện tích thiết diện $S(x)$: $V = \int_a^b S(x) dx$
Khối tròn xoay quanh $Ox$ ($f$ liên tục, không âm trên $[a;b]$): $V = \pi\int_a^b f^2(x) dx$
## Quãng đường từ vận tốc | 12
$s = \int_a^b v(t) dt$ (khi $v(t) \ge 0$)
> Suy từ ý nghĩa tích phân và $v(t) = s'(t)$; SGK minh họa qua ví dụ (Toán 12 T2, tr.7, 16).

# Hình học không gian | 11
## Thể tích khối chóp, lăng trụ | 11
Khối chóp: $V = \frac{1}{3}Sh$; khối lăng trụ: $V = Sh$
Khối chóp cụt đều: $V = \frac{1}{3}h(S + S' + \sqrt{SS'})$ ($S$ đáy lớn, $S'$ đáy bé)
> Ôn lại (không nêu riêng trong SGK 11): khối hộp chữ nhật $V = abc$, khối lập phương $V = a^3$.
## Góc, khoảng cách | 11
Góc giữa đường thẳng $a$ và mặt phẳng $(P)$: nếu $a \perp (P)$ thì bằng $90^\circ$; nếu không, là góc giữa $a$ và hình chiếu $a'$ của nó trên $(P)$; góc này từ $0^\circ$ đến $90^\circ$.
Đường thẳng vuông góc với mặt phẳng khi vuông góc với hai đường thẳng cắt nhau trong mặt phẳng đó.
Định lí ba đường vuông góc: $a$ không vuông góc với $(P)$, $a'$ là hình chiếu của $a$ trên $(P)$, $b \subset (P)$; $b \perp a \Leftrightarrow b \perp a'$.
Khoảng cách từ điểm $M$ đến mặt phẳng $(P)$ là $MH$, $H$ là hình chiếu của $M$ trên $(P)$.
Khoảng cách giữa hai đường thẳng chéo nhau là độ dài đoạn vuông góc chung.
> Góc nhị diện, khoảng cách trong không gian: SGK Toán 11 T2, Bài 25 (tr.44), Bài 26 (tr.54).
## Khối tròn xoay |
Hình trụ: $S_{xq} = 2\pi rh$, $V = \pi r^2 h$
Hình nón: $S_{xq} = \pi rl$, $V = \frac{1}{3}\pi r^2 h$, $l^2 = r^2 + h^2$
Hình cầu: $S = 4\pi R^2$, $V = \frac{4}{3}\pi R^3$
> Kiến thức THCS (ôn lại). SGK Toán 12 chỉ dựng lại thể tích khối cầu, khối nón bằng tích phân (T2, tr.25).

# Tọa độ trong không gian | 12
## Vectơ, tọa độ trong không gian | 12
$\vec{a} = (a_1;a_2;a_3)$, $\vec{b} = (b_1;b_2;b_3)$: $\vec{a} \cdot \vec{b} = a_1b_1 + a_2b_2 + a_3b_3$; $\vec{a} \perp \vec{b} \Leftrightarrow a_1b_1 + a_2b_2 + a_3b_3 = 0$
$|\vec{a}| = \sqrt{a_1^2 + a_2^2 + a_3^2}$, $AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2 + (z_B - z_A)^2}$
Nếu $\vec{a}, \vec{b} \ne \vec{0}$: $\cos(\vec{a}, \vec{b}) = \frac{\vec{a} \cdot \vec{b}}{|\vec{a}| \cdot |\vec{b}|}$
Trung điểm $I\left(\frac{x_A + x_B}{2}; \frac{y_A + y_B}{2}; \frac{z_A + z_B}{2}\right)$, trọng tâm $G\left(\frac{x_A + x_B + x_C}{3}; \frac{y_A + y_B + y_C}{3}; \frac{z_A + z_B + z_C}{3}\right)$
## Tích có hướng | 12
$[\vec{a}, \vec{b}] = (a_2b_3 - a_3b_2; \; a_3b_1 - a_1b_3; \; a_1b_2 - a_2b_1)$
$[\vec{a}, \vec{b}]$ vuông góc với cả $\vec{a}$ và $\vec{b}$; $[\vec{a}, \vec{b}] = \vec{0}$ khi và chỉ khi $\vec{a}$, $\vec{b}$ cùng phương.
Mặt phẳng có cặp vectơ chỉ phương $\vec{a}$, $\vec{b}$ thì nhận $\vec{n} = [\vec{a}, \vec{b}]$ làm vectơ pháp tuyến; qua ba điểm $A, B, C$: $\vec{n} = [\overrightarrow{AB}, \overrightarrow{AC}]$.
> SGK Toán 12 T2, Bài 14 (tr.30-31, 34).
## Phương trình mặt phẳng | 12
Qua $M(x_0;y_0;z_0)$, pháp tuyến $\vec{n} = (A;B;C) \ne \vec{0}$: $A(x - x_0) + B(y - y_0) + C(z - z_0) = 0$
Tổng quát: $Ax + By + Cz + D = 0$ ($A$, $B$, $C$ không đồng thời bằng 0)
Theo đoạn chắn (qua $(a;0;0)$, $(0;b;0)$, $(0;0;c)$, $a, b, c \ne 0$): $\frac{x}{a} + \frac{y}{b} + \frac{z}{c} = 1$
Hai mặt phẳng vuông góc: $AA' + BB' + CC' = 0$
Khoảng cách: $d(M,(P)) = \frac{|Ax_0 + By_0 + Cz_0 + D|}{\sqrt{A^2 + B^2 + C^2}}$
## Phương trình đường thẳng | 12
Tham số: $\begin{cases} x = x_0 + at \\ y = y_0 + bt \\ z = z_0 + ct \end{cases}$ $(t \in \mathbb{R})$, vectơ chỉ phương $\vec{u} = (a;b;c) \ne \vec{0}$
Chính tắc: $\frac{x - x_0}{a} = \frac{y - y_0}{b} = \frac{z - z_0}{c}$ ($a, b, c$ khác 0)
## Góc trong không gian | 12
Giữa hai đường thẳng: $\cos(\Delta, \Delta') = |\cos(\vec{u}, \vec{u'})| = \frac{|\vec{u} \cdot \vec{u'}|}{|\vec{u}| \cdot |\vec{u'}|}$
Giữa đường thẳng và mặt phẳng: $\sin(\Delta, (P)) = \frac{|\vec{u} \cdot \vec{n}|}{|\vec{u}| \cdot |\vec{n}|}$
Giữa hai mặt phẳng: $\cos((P), (Q)) = \frac{|\vec{n_1} \cdot \vec{n_2}|}{|\vec{n_1}| \cdot |\vec{n_2}|}$
## Mặt cầu | 12
Tâm $I(a;b;c)$, bán kính $R$: $(x - a)^2 + (y - b)^2 + (z - c)^2 = R^2$
$x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$ với $a^2 + b^2 + c^2 - d > 0$: $R = \sqrt{a^2 + b^2 + c^2 - d}$
Điểm $M$: $IM < R$ thì nằm trong mặt cầu, $IM = R$ thì nằm trên, $IM > R$ thì nằm ngoài.
`;
CN_SRC.ly=String.raw`
# Động học | 10
## Tốc độ, vận tốc | 10
Tốc độ trung bình: $v = \frac{s}{t}$; vận tốc trung bình: $\vec{v} = \frac{\vec{d}}{t}$
Cộng vận tốc: $\vec{v}_{1,3} = \vec{v}_{1,2} + \vec{v}_{2,3}$
> $s$ quãng đường, $d$ độ dịch chuyển; đơn vị m/s. Đổi đơn vị: 1 m/s = 3,6 km/h (ngoài SGK). Theo SGK Vật lí 10, Bài 5, tr.26-29.
## Chuyển động thẳng biến đổi đều | 10
$a = \frac{v_t - v_0}{t - t_0}$
$v_t = v_0 + at$
$d = v_0 t + \frac{1}{2}at^2$
$v_t^2 - v_0^2 = 2ad$
> Theo SGK Vật lí 10, Bài 8 tr.38, Bài 9 tr.42-43.
## Rơi tự do | 10
$v_t = gt$, $s = \frac{1}{2}gt^2$, $v_t^2 = 2gs$
> SGK: "thường lấy $g = 9{,}8 \text{ m/s}^2$"; bài tập có thể lấy $10 \text{ m/s}^2$ (Vật lí 10, Bài 10, tr.46).
## Ném ngang | 10
$x = v_0 t$, $y = \frac{1}{2}gt^2$
Thời gian rơi $t = \sqrt{\frac{2H}{g}}$, tầm xa $L = v_0\sqrt{\frac{2H}{g}}$ ($H$ là độ cao ném)
## Ném xiên | 10
$v_{0x} = v_0\cos\alpha$, $v_{0y} = v_0\sin\alpha$
Tầm cao $H = \frac{v_0^2\sin^2\alpha}{2g}$, tầm xa $L = \frac{v_0^2\sin 2\alpha}{g}$ (ném từ mặt đất)
> Điều kiện: lực cản không khí không đáng kể (Vật lí 10, Bài 12, tr.52-53).

# Động lực học | 10
## Ba định luật Newton | 10
Định luật I: $\vec{F}_{hl} = \vec{0} \Rightarrow \vec{v}$ không đổi.
Định luật II: $\vec{a} = \frac{\vec{F}}{m}$, hay $\vec{F} = m\vec{a}$
Định luật III: $\vec{F}_{AB} = -\vec{F}_{BA}$
## Trọng lực, lực ma sát | 10
Trọng lực $P = mg$
Lực ma sát trượt $F_{ms} = \mu N$ ($N$ là áp lực)
Trên mặt phẳng ngang: $N = mg$; trên mặt phẳng nghiêng góc $\alpha$: $N = mg\cos\alpha$
## Khối lượng riêng, áp suất | 10
$\rho = \frac{m}{V}$, $p = \frac{F_N}{S}$
Áp suất chất lỏng: $p = p_a + \rho gh$, chênh lệch $\Delta p = \rho g\Delta h$
> Lực đẩy Archimedes $F_A = \rho gV$: ôn lại lớp 8, SGK Vật lí 10 không nêu công thức (tr.134).
## Moment lực, cân bằng | 10
$M = Fd$
Quy tắc moment: $\sum M_{\text{thuận}} = \sum M_{\text{ngược}}$ (chọn chiều dương thì $\sum M = 0$)
Ngẫu lực: $M = F(d_1 + d_2) = Fd$ ($d$ là khoảng cách giữa hai giá)
Điều kiện cân bằng: $\vec{F}_{hl} = \vec{0}$ và tổng moment bằng 0.

# Năng lượng, công, công suất | 10
## Công, công suất, hiệu suất | 10
$A = Fs\cos\alpha$
Công suất: $𝒫 = \frac{A}{t} = Fv$; công suất tức thời $𝒫_t = Fv_t$
$H = \frac{W_{ci}}{W_{tp}} \cdot 100\% = \frac{𝒫_{ci}}{𝒫_{tp}} \cdot 100\%$
> Theo SGK Vật lí 10, Bài 24 tr.97-98, Bài 27 tr.107-108.
## Động năng, thế năng, cơ năng | 10
$W_d = \frac{1}{2}mv^2$, $W_t = mgh$
$W = W_d + W_t$; chỉ có trọng lực (lực thế) thực hiện công thì $W$ được bảo toàn.
Định lí động năng: $A_{AB} = W_{dB} - W_{dA}$

# Động lượng | 10
## Động lượng, xung lượng | 10
$\vec{p} = m\vec{v}$
$\vec{F}\Delta t = \Delta\vec{p}$
## Bảo toàn động lượng | 10
Hệ kín: $\vec{p} = \vec{p}_1 + \vec{p}_2$ không đổi, $m_1\vec{v}_1 + m_2\vec{v}_2 = m_1\vec{v}_1' + m_2\vec{v}_2'$
Va chạm mềm: $m_1\vec{v}_1 + m_2\vec{v}_2 = (m_1 + m_2)\vec{v}$
> Công thức va chạm mềm suy từ bảo toàn động lượng, SGK chỉ trình bày qua thí nghiệm (tr.114). Va chạm đàn hồi: bảo toàn cả động lượng và động năng.

# Chuyển động tròn | 10
## Chuyển động tròn đều | 10
$\omega = \frac{\theta}{t} = \frac{2\pi}{T} = 2\pi f$, $T = \frac{1}{f}$, $v = \omega r$
Gia tốc hướng tâm $a_{ht} = \frac{v^2}{r} = \omega^2 r$
Lực hướng tâm $F_{ht} = ma_{ht} = \frac{mv^2}{r} = m\omega^2 r$

# Biến dạng của vật rắn | 10
## Lực đàn hồi, định luật Hooke | 10
$F_{dh} = k|\Delta l|$
> $k$ độ cứng (N/m), $\Delta l$ độ biến dạng (m). SGK Vật lí 10, Bài 33, tr.129-130.
## Biến dạng của vật rắn | 10
Biến dạng kéo, biến dạng nén; giới hạn đàn hồi; độ cứng lò xo.
> Ứng suất, suất Young không có trong SGK Vật lí 10 (thuộc chuyên đề).

# Dao động | 11
## Dao động điều hòa | 11
$x = A\cos(\omega t + \varphi)$
$v = -\omega A\sin(\omega t + \varphi)$, $v_{max} = \omega A$
$a = -\omega^2 x$, $a_{max} = \omega^2 A$
$T = \frac{2\pi}{\omega}$, $f = \frac{1}{T}$
Liên hệ $v$ và $x$: $v = \pm\omega\sqrt{A^2 - x^2}$
> Dạng $A^2 = x^2 + \frac{v^2}{\omega^2}$ là biến đổi tương đương.
## Năng lượng dao động | 11
$W = W_d + W_t = \frac{1}{2}m\omega^2 A^2$
$W_t = \frac{1}{2}m\omega^2 x^2$, $W_d = \frac{1}{2}mv^2$
## Con lắc lò xo, con lắc đơn | 11
Con lắc lò xo: $\omega = \sqrt{\frac{k}{m}}$, $T = 2\pi\sqrt{\frac{m}{k}}$
Con lắc đơn ($\alpha \le 10^\circ$): $\omega = \sqrt{\frac{g}{l}}$, $T = 2\pi\sqrt{\frac{l}{g}}$

# Sóng | 11
## Bước sóng, tốc độ truyền | 11
$\lambda = vT = \frac{v}{f}$
Cường độ sóng: $I = \frac{E}{S\Delta t}$ (W/m²)
> Độ lệch pha $\Delta\varphi = \frac{2\pi d}{\lambda}$: ngoài SGK; SGK chỉ nêu ví dụ điểm cách $\frac{\lambda}{4}$ trễ pha $\frac{\pi}{2}$ (tr.33).
## Giao thoa sóng | 11
Cực đại: $d_2 - d_1 = k\lambda$; cực tiểu: $d_2 - d_1 = \left(k + \frac{1}{2}\right)\lambda$ (hai nguồn cùng pha, $k = 0, \pm 1, \pm 2, \ldots$)
Giao thoa ánh sáng Young: khoảng vân $i = \frac{\lambda D}{a}$, $\lambda = \frac{ia}{D}$
Vân sáng $x_s = ki$; vân tối $x_t = \left(k + \frac{1}{2}\right)\frac{\lambda D}{a}$
## Sóng dừng | 11
Hai đầu cố định: $L = n\frac{\lambda}{2}$ ($n = 1, 2, 3, \ldots$)
Một đầu cố định, một đầu tự do: $L = (2n + 1)\frac{\lambda}{4}$ ($n = 0, 1, 2, \ldots$)
## Sóng điện từ | 11
$c = \lambda f \approx 3 \cdot 10^8 \text{ m/s}$ (trong chân không)

# Điện trường | 11
## Định luật Coulomb | 11
$F = k\frac{|q_1q_2|}{r^2} = \frac{|q_1q_2|}{4\pi\varepsilon_0 r^2}$ (trong chân không)
$k = \frac{1}{4\pi\varepsilon_0} = 9 \cdot 10^9 \text{ N·m}^2/\text{C}^2$, $\varepsilon_0 = 8{,}85 \cdot 10^{-12} \text{ C}^2/(\text{N·m}^2)$
> Trong điện môi: chia thêm cho hằng số điện môi $\varepsilon$ (mục "Em có biết", Vật lí 11, tr.63).
## Cường độ điện trường | 11
$\vec{E} = \frac{\vec{F}}{q}$; điện tích điểm: $E = \frac{|Q|}{4\pi\varepsilon_0 r^2} = k\frac{|Q|}{r^2}$ (chân không hoặc không khí)
Điện trường đều: $E = \frac{U_{MN}}{d_{MN}}$
Nguyên lí chồng chất: $\vec{E} = \vec{E}_1 + \vec{E}_2 + \cdots$
## Điện thế, hiệu điện thế | 11
Thế năng điện trong điện trường đều: $W_M = qEd$; $W_M = A_{M\infty}$
$V_M = \frac{W_M}{q}$, $U_{MN} = V_M - V_N$
Công lực điện: $A_{MN} = qU_{MN} = q(V_M - V_N)$
## Tụ điện | 11
$C = \frac{Q}{U}$
Ghép nối tiếp: $\frac{1}{C} = \frac{1}{C_1} + \frac{1}{C_2} + \cdots$, $Q = Q_1 = Q_2$, $U = U_1 + U_2$
Ghép song song: $C = C_1 + C_2 + \cdots$, $U = U_1 = U_2$, $Q = Q_1 + Q_2$
Năng lượng: $W = \frac{1}{2}CU^2 = \frac{Q^2}{2C}$

# Dòng điện, mạch điện | 11
## Cường độ dòng điện | 11
$I = \frac{\Delta q}{\Delta t}$, $I = Snve$
## Điện trở, định luật Ohm | 11
$I = \frac{U}{R}$
Điện trở suất phụ thuộc nhiệt độ: $\rho = \rho_0[1 + \alpha(t - t_0)]$ (mục "Em có biết", tr.98)
> $R = \rho\frac{l}{S}$: ôn lại, không có trong SGK Vật lí 11.
## Ghép điện trở | 11
Nối tiếp: $R = R_1 + R_2 + \cdots$, $I$ như nhau, $U = U_1 + U_2$
Song song: $\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2} + \cdots$, $U$ như nhau, $I = I_1 + I_2$
> Ôn lại: SGK Vật lí 11 không nêu công thức, chỉ dùng trong bài tập (tr.105, 109).
## Nguồn điện | 11
Suất điện động $ℰ = \frac{A}{q}$
$U = ℰ - Ir$, $I = \frac{ℰ}{R + r}$
> Vật lí 11, Bài 24, tr.103-105. Ký hiệu ℰ để khỏi trùng với cường độ điện trường $E$.
## Năng lượng, công suất điện | 11
$A = qU = UIt$, $𝒫 = UI = I^2R = \frac{U^2}{R}$
Nhiệt lượng (Joule - Lenz): $Q = RI^2t$
Năng lượng nguồn: $A_{ng} = ℰIt$, công suất nguồn $𝒫_{ng} = ℰI$
> 1 kW·h = $3{,}6 \cdot 10^6$ J (tr.107).

# Vật lí nhiệt | 12
## Thang nhiệt độ | 12
$T(\text{K}) = t(^\circ\text{C}) + 273$
> SGK dùng 273; giá trị chính xác 273,15 là ngoài SGK.
## Định luật I nhiệt động lực học | 12
$\Delta U = A + Q$
> $A > 0$: hệ nhận công; $Q > 0$: hệ nhận nhiệt.
## Nhiệt lượng | 12
$Q = mc\Delta T$
Nóng chảy: $Q = \lambda m$; hóa hơi: $Q = Lm$
> $c$ nhiệt dung riêng (J/kg·K), $\lambda$ nhiệt nóng chảy riêng (J/kg), $L$ nhiệt hóa hơi riêng (J/kg).

# Khí lí tưởng | 12
## Các định luật chất khí | 12
Boyle (T không đổi): $pV = \text{hằng số}$, $p_1V_1 = p_2V_2$
Charles (p không đổi): $\frac{V}{T} = \text{hằng số}$
Đẳng tích (suy từ phương trình trạng thái): $\frac{p}{T} = \text{hằng số}$
## Phương trình trạng thái | 12
$\frac{pV}{T} = \text{hằng số}$, $\frac{p_1V_1}{T_1} = \frac{p_2V_2}{T_2}$
Clapeyron: $pV = nRT$, $n = \frac{m}{M}$, $R = 8{,}31 \text{ J/(mol·K)}$
## Mô hình động học phân tử | 12
$p = \frac{1}{3}\mu m\overline{v^2} = \frac{2}{3}\mu\overline{E}_{\text{đ}}$ ($\mu$ là mật độ phân tử)
Động năng trung bình phân tử: $\overline{E}_{\text{đ}} = \frac{3}{2}kT$, $k = \frac{R}{N_A} = 1{,}38 \cdot 10^{-23} \text{ J/K}$

# Từ trường | 12
## Lực từ, cảm ứng từ | 12
Lực từ lên dây dẫn: $F = BIL\sin\alpha$
$B = \frac{F}{IL\sin\alpha}$ (đơn vị tesla, T)
> Lực Lorentz $f = |q|vB\sin\alpha$: ngoài SGK Vật lí 12.
## Từ thông, cảm ứng điện từ | 12
$\Phi = BS\cos\alpha$ (đơn vị Wb)
Định luật Faraday: $e_c = -\frac{\Delta\Phi}{\Delta t}$; cuộn dây $N$ vòng: $e_c = -N\frac{\Delta\Phi}{\Delta t}$
> Định luật Lenz: dòng điện cảm ứng có chiều chống lại sự biến thiên từ thông sinh ra nó.
## Dòng điện xoay chiều | 12
$i = I_0\cos(\omega t + \varphi_i)$, $u = U_0\cos(\omega t + \varphi_u)$
Giá trị hiệu dụng: $I = \frac{I_0}{\sqrt{2}}$, $U = \frac{U_0}{\sqrt{2}}$
Máy biến áp lí tưởng: $\frac{U_1}{U_2} = \frac{N_1}{N_2}$

# Vật lí hạt nhân | 12
## Cấu tạo hạt nhân | 12
Hạt nhân $^{A}_{Z}X$: $Z$ proton, $N = A - Z$ neutron.
Bán kính gần đúng: $R \approx 1{,}2 \cdot 10^{-15} A^{1/3}$ m (tốt hơn khi $A > 12$)
## Năng lượng liên kết | 12
Hệ thức Einstein: $E = mc^2$
Độ hụt khối: $\Delta m = Zm_p + (A - Z)m_n - m_X$
$E_{lk} = \Delta m c^2$, năng lượng liên kết riêng $E_{lkr} = \frac{E_{lk}}{A}$
> 1 amu $\approx 1{,}66054 \cdot 10^{-27}$ kg (SGK). 1 amu $\approx 931{,}5 \text{ MeV}/c^2$ và 1 MeV $= 1{,}6 \cdot 10^{-13}$ J: SGK không cho sẵn (tr.100 để học sinh tự tìm).
## Phóng xạ | 12
$N_t = N_0 \cdot 2^{-\frac{t}{T}} = N_0e^{-\lambda t}$
$\lambda = \frac{\ln 2}{T}$
Độ phóng xạ: $H_t = \lambda N_t = H_0e^{-\lambda t}$ (đơn vị Bq = 1 phân rã/s; 1 Ci = $3{,}7 \cdot 10^{10}$ Bq)
Liều hiệu dụng $D_{hd} = DW$, đơn vị Sv
## Năng lượng phản ứng hạt nhân | 12
Bảo toàn số khối và điện tích: $A_1 + A_2 = A_3 + A_4$, $Z_1 + Z_2 = Z_3 + Z_4$
> $E = (m_{\text{trước}} - m_{\text{sau}})c^2$, $E > 0$ tỏa năng lượng: ngoài SGK; SGK chỉ nêu ví dụ phân hạch khoảng 200 MeV, nhiệt hạch khoảng 4 MeV.

# Hằng số vật lí |
## Hằng số thường dùng |
Gia tốc rơi tự do: $g \approx 9{,}8 \text{ m/s}^2$
Tốc độ ánh sáng: $c = 3 \cdot 10^8$ m/s (chính xác $299\,792\,458$ m/s)
Điện tích nguyên tố: $e = 1{,}6 \cdot 10^{-19}$ C
Khối lượng electron: $m_e = 9{,}1 \cdot 10^{-31}$ kg
Khối lượng proton: $m_p = 1{,}6726 \cdot 10^{-27}$ kg $= 1{,}00728$ amu
Khối lượng neutron: $m_n = 1{,}6749 \cdot 10^{-27}$ kg $= 1{,}00866$ amu
Hằng số Coulomb: $k = 9 \cdot 10^9 \text{ N·m}^2/\text{C}^2$
Số Avogadro: $N_A = 6{,}02 \cdot 10^{23} \text{ mol}^{-1}$
Hằng số khí: $R = 8{,}31$ J/(mol·K); Boltzmann: $k = 1{,}38 \cdot 10^{-23}$ J/K
Hằng số Planck: $h \approx 6{,}626 \cdot 10^{-34}$ J·s (ngoài SGK 10-12)
> Máy tính fx-580VN X, fx-880BTG có sẵn hằng số trong CONST.
`;
CN_SRC.hoa=String.raw`
# Tính toán cơ bản |
## Số mol |
$n = \frac{m}{M}$, $n = \frac{N}{N_A}$, $N_A = 6{,}022 \cdot 10^{23} \text{ mol}^{-1}$
Chất khí ở điều kiện chuẩn (25 °C, 1 bar): thể tích mol 24,79 L/mol, $n = \frac{V}{24{,}79}$
> Điều kiện chuẩn theo SGK Hóa 10 (tr.83): áp suất 1 bar, 25 °C (298 K), dung dịch 1 mol/L. Phép chia cho 24,79, dạng cũ $\frac{V}{22{,}4}$ (0 °C, 1 atm) và $pV = nRT$ ($R = 0{,}082$ L·atm/(mol·K) $= 8{,}314$ J/(mol·K)) là ngoài SGK 10-12.
## Nồng độ dung dịch |
$C\% = \frac{m_{ct}}{m_{dd}} \cdot 100\%$
$C_M = \frac{n}{V}$ (mol/L)
$C_M = \frac{10 \cdot D \cdot C\%}{M}$ ($D$ là khối lượng riêng, g/mL)
$m_{dd} = D \cdot V$
> Ôn lại lớp 8-9, SGK Hóa 10-12 không nêu lại.
## Tỉ khối, hiệu suất |
$d_{A/B} = \frac{M_A}{M_B}$, $d_{A/kk} = \frac{M_A}{29}$
$H = \frac{\text{lượng thực tế}}{\text{lượng lí thuyết}} \cdot 100\%$
> Ôn lại lớp 8-9, SGK Hóa 10-12 không nêu lại.
## Định luật bảo toàn |
Bảo toàn khối lượng: $\sum m_{\text{trước}} = \sum m_{\text{sau}}$
Bảo toàn nguyên tố: số mol nguyên tử mỗi nguyên tố không đổi.
Bảo toàn electron (phản ứng oxi hóa - khử): $\sum n_{e \text{ nhường}} = \sum n_{e \text{ nhận}}$
Bảo toàn điện tích (dung dịch): $\sum n_{\text{điện tích dương}} = \sum n_{\text{điện tích âm}}$
> Phương pháp giải bài tập, ngoài SGK 10-12 (bảo toàn khối lượng là ôn lại lớp 8).

# Cấu tạo nguyên tử | 10
## Thành phần nguyên tử | 10
Số khối $A = Z + N$; nguyên tử trung hòa: số proton = số electron = $Z$.
Kí hiệu nguyên tử: $^{A}_{Z}X$
$m_p \approx m_n \approx 1$ amu, $m_e \approx 0{,}00055$ amu; 1 amu $= 1{,}661 \cdot 10^{-27}$ kg
## Nguyên tử khối trung bình | 10
$\bar{A} = \frac{X \cdot a + Y \cdot b}{100}$ ($X$, $Y$ là số khối; $a$, $b$ là % số nguyên tử đồng vị)
## Cấu hình electron | 10
Thứ tự năng lượng (đến Z = 20 theo SGK Hóa 10): 1s 2s 2p 3s 3p 4s 3d
Số electron tối đa: phân lớp s: 2, p: 6, d: 10, f: 14; mỗi lớp $n$ có $n^2$ AO ($n \le 4$)
> Thứ tự đầy đủ 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p và số electron tối đa lớp $n$ là $2n^2$: ngoài SGK. Ngoại lệ Cr [Ar]3d⁵4s¹, Cu [Ar]3d¹⁰4s¹: SGK Hóa 12, Bài 27, tr.129.
## Bảng tuần hoàn | 10
Số thứ tự ô = $Z$; số thứ tự chu kì = số lớp electron.
Nhóm A: số thứ tự nhóm = số electron lớp ngoài cùng (nguyên tố s, p).
Trong một chu kì, theo chiều $Z$ tăng: bán kính giảm, độ âm điện tăng, tính kim loại giảm.
Trong một nhóm A, từ trên xuống: bán kính tăng, độ âm điện giảm, tính kim loại tăng.
## Liên kết hóa học | 10
Hiệu độ âm điện $\Delta\chi$ (thang Pauling):
$0 \le \Delta\chi < 0{,}4$: cộng hóa trị không phân cực; $0{,}4 \le \Delta\chi < 1{,}7$: cộng hóa trị phân cực; $\Delta\chi \ge 1{,}7$: liên kết ion.
> Mốc phân loại theo SGK Hóa 10, Bảng 12.1 (tr.59); có ngoại lệ, ví dụ HF, MnI₂.

# Phản ứng oxi hóa - khử | 10
## Số oxi hóa | 10
Đơn chất: 0; H thường $+1$; O thường $-2$.
Kim loại nhóm IA: $+1$; IIA: $+2$; Al: $+3$; tổng số oxi hóa trong phân tử bằng 0, trong ion bằng điện tích ion.
> Ngoại lệ hydride kim loại (H $-1$), peroxide (O $-1$), OF₂ (O $+2$): ngoài SGK.
## Cân bằng theo thăng bằng electron | 10
1. Xác định số oxi hóa, tìm chất khử, chất oxi hóa.
2. Viết quá trình oxi hóa (nhường e), quá trình khử (nhận e).
3. Nhân hệ số để tổng e nhường bằng tổng e nhận.
4. Đặt hệ số, cân bằng các nguyên tố còn lại.
> Chất khử nhường electron (số oxi hóa tăng), chất oxi hóa nhận electron (số oxi hóa giảm): "khử cho, o nhận".
## Ví dụ phản ứng oxi hóa - khử | 10
\ce{2KMnO4 + 16HCl(đặc) -> 2KCl + 2MnCl2 + 5Cl2 + 8H2O}
\ce{Fe2O3 + 3CO ->[t^o] 2Fe + 3CO2}
\ce{Cu + 2H2SO4(đặc) ->[t^o] CuSO4 + SO2 + 2H2O}
> Cu với HNO₃ loãng (tạo NO) và đặc (tạo NO₂): ngoài SGK.

# Năng lượng, tốc độ phản ứng | 10
## Enthalpy phản ứng | 10
Theo enthalpy tạo thành: $\Delta_rH^\circ_{298} = \sum \Delta_fH^\circ_{298}(\text{sp}) - \sum \Delta_fH^\circ_{298}(\text{cđ})$
Theo năng lượng liên kết (chất khí): $\Delta_rH^\circ_{298} = \sum E_b(\text{cđ}) - \sum E_b(\text{sp})$
Phương trình nhiệt hóa học, ví dụ: \ce{N2 + O2 <=> 2NO}, $\Delta_rH^\circ_{298} = +180{,}6$ kJ
> $\Delta_rH < 0$: phản ứng tỏa nhiệt; $\Delta_rH > 0$: thu nhiệt. Đơn chất bền có $\Delta_fH^\circ_{298} = 0$.
## Tốc độ phản ứng | 10
Phản ứng $aA + bB \to cC + dD$: $\bar{v} = -\frac{1}{a} \cdot \frac{\Delta C_A}{\Delta t} = \frac{1}{d} \cdot \frac{\Delta C_D}{\Delta t}$
Định luật tác dụng khối lượng (phản ứng đơn giản): $v = k \cdot C_A^a \cdot C_B^b$
Quy tắc Van't Hoff: $\frac{v_{T+10}}{v_T} = \gamma$ ($\gamma$ là hệ số nhiệt độ, từ 2 đến 4)
> Dạng mở rộng $\frac{v_{T_2}}{v_{T_1}} = \gamma^{\frac{T_2 - T_1}{10}}$: ngoài SGK.

# Halogen | 10
## Tính chất halogen | 10
\ce{Cl2 + H2 ->[as hoặc t^o] 2HCl}
\ce{2Fe + 3Cl2 ->[t^o] 2FeCl3}
\ce{Cl2 + 2NaOH -> NaCl + NaClO + H2O}
\ce{Cl2 + 2NaBr -> 2NaCl + Br2}
Tính oxi hóa giảm dần: F₂ > Cl₂ > Br₂ > I₂
## Điều chế chlorine | 10
\ce{MnO2 + 4HCl(đặc) ->[t^o] MnCl2 + Cl2 + 2H2O}
\ce{2KMnO4 + 16HCl(đặc) -> 2KCl + 2MnCl2 + 5Cl2 + 8H2O}
Công nghiệp: \ce{2NaCl + 2H2O ->[đpdd, có màng ngăn] 2NaOH + H2 + Cl2}
## Hydrogen halide, ion halide | 10
Nhận biết: \ce{AgNO3 + NaCl -> AgCl v + NaNO3} (kết tủa trắng)
Tính acid: HF < HCl < HBr < HI
> AgBr vàng nhạt, AgI vàng, AgF tan: ngoài lời văn SGK.

# Cân bằng hóa học, pH | 11
## Hằng số cân bằng | 11
$aA + bB \rightleftharpoons cC + dD$: $K_C = \frac{[C]^c[D]^d}{[A]^a[B]^b}$
> Nồng độ chất rắn không có mặt trong biểu thức $K_C$ (Hóa 11, tr.10).
Nguyên lí Le Chatelier: cân bằng chuyển dịch theo chiều làm giảm tác động bên ngoài.
## pH | 11
$pH = -\lg[H^+]$, $[H^+] = 10^{-pH}$
$K_w = [H^+][OH^-] = 10^{-14}$ (25 °C, mục "Em có biết")
$pH < 7$: môi trường acid; $pH = 7$: trung tính; $pH > 7$: base.
> $pOH$, $pH + pOH = 14$: ngoài SGK.
## Thuyết Brønsted - Lowry | 11
Acid là chất cho proton (H⁺), base là chất nhận proton.
\ce{NH3 + H2O <=> NH4^+ + OH^-}
\ce{CH3COOH + H2O <=> CH3COO^- + H3O^+}

# Nitrogen, sulfur | 11
## Nitrogen và hợp chất | 11
\ce{N2 + 3H2 <=>[t^o, xt, p] 2NH3}
\ce{N2 + O2 <=>[t^o] 2NO}
\ce{4NH3 + 5O2 ->[t^o, Pt] 4NO + 6H2O}
\ce{NH4Cl + NaOH ->[t^o] NaCl + NH3 + H2O}
## Sulfur và hợp chất | 11
\ce{S + O2 ->[t^o] SO2}
\ce{2SO2 + O2 <=>[t^o, V2O5] 2SO3} (khoảng 450 °C, 1-2 bar)
Hấp thụ SO₃ bằng H₂SO₄ đặc: \ce{H2SO4 + nSO3 -> H2SO4.nSO3} (oleum), pha loãng oleum bằng nước được H₂SO₄
\ce{Cu + 2H2SO4 -> CuSO4 + SO2 + 2H2O} (H₂SO₄ đặc, nóng)
Nhận biết sulfate: \ce{BaCl2 + Na2SO4 -> BaSO4 v + 2NaCl}

# Hóa hữu cơ đại cương | 11
## Công thức phân tử | 11
Công thức đơn giản nhất: $x : y : z = \frac{\%C}{12{,}0} : \frac{\%H}{1{,}0} : \frac{\%O}{16{,}0} = p : q : r$
Công thức phân tử $C_xH_yO_z = (C_pH_qO_r)_n$; phân tử khối lấy từ peak ion phân tử $M^+$ của phổ khối
> Độ bất bão hòa $k = \frac{2x + 2 + t - y - u}{2}$ (của $C_xH_yO_zN_tX_u$) và $\%C = \frac{12x}{M} \cdot 100\%$: ngoài SGK.
## Phân tích nguyên tố | 11
$n_C = n_{CO_2}$, $n_H = 2n_{H_2O}$, $m_O = m_{\text{hchc}} - m_C - m_H - m_N$
> Cách tính theo sản phẩm đốt cháy: ngoài SGK; SGK lập công thức từ % khối lượng nguyên tố (Hóa 11, tr.70-72).
## Hydrocarbon | 11
Alkane $C_nH_{2n+2}$, alkene $C_nH_{2n} \; (n \ge 2)$, alkyne $C_nH_{2n-2} \; (n \ge 2)$, arene (dãy benzene) $C_nH_{2n-6} \; (n \ge 6)$
\ce{CH4 + 2O2 ->[t^o] CO2 + 2H2O}
\ce{CH4 + Cl2 ->[as] CH3Cl + HCl}
\ce{CH2=CH2 + Br2 -> CH2Br-CH2Br}
\ce{CH2=CH2 + H2O ->[H3PO4, t^o] CH3CH2OH}
## Alcohol, phenol | 11
Alcohol no, đơn chức, mạch hở: $C_nH_{2n+1}OH \; (n \ge 1)$
\ce{2C2H5OH + 2Na -> 2C2H5ONa + H2}
\ce{C2H5OH ->[H2SO4 đặc, 180 °C] CH2=CH2 + H2O}
Cháy: $C_nH_{2n+1}OH + \frac{3n}{2}O_2 \to nCO_2 + (n + 1)H_2O$
\ce{C6H5OH + NaOH -> C6H5ONa + H2O}
> Ở 140 °C, ethanol tách nước tạo ether. Glycerol hòa tan Cu(OH)₂ tạo dung dịch xanh lam đậm (nhận biết polyalcohol có các nhóm OH kề nhau).
## Aldehyde, carboxylic acid | 11
\ce{CH3CHO + 2[Ag(NH3)2]OH ->[t^o] CH3COONH4 + 2Ag + 3NH3 + H2O}
\ce{RCHO + 2Cu(OH)2 + NaOH ->[t^o] RCOONa + Cu2O v + 3H2O}
\ce{2CH3COOH + CaCO3 -> (CH3COO)2Ca + CO2 + H2O}
\ce{CH3COOH + C2H5OH <=>[H2SO4 đặc, t^o] CH3COOC2H5 + H2O}

# Hóa hữu cơ lớp 12 | 12
## Ester, lipid | 12
Thủy phân trong base (xà phòng hóa): \ce{RCOOR' + NaOH ->[t^o] RCOONa + R'OH}
Chất béo: \ce{(RCOO)3C3H5 + 3NaOH ->[t^o] 3RCOONa + C3H5(OH)3}
> Công thức chung ester no, đơn chức $C_nH_{2n}O_2 \; (n \ge 2)$: ngoài SGK. Phản ứng của chất béo với NaOH SGK mô tả bằng lời (tr.15).
## Carbohydrate | 12
Glucose, fructose: $C_6H_{12}O_6$; saccharose, maltose: $C_{12}H_{22}O_{11}$; tinh bột, cellulose: $(C_6H_{10}O_5)_n$
\ce{C6H12O6 ->[enzyme] 2C2H5OH + 2CO2}
\ce{(C6H10O5)_n + nH2O ->[H^+, t^o hoặc enzyme] nC6H12O6}
\ce{2C6H12O6 + Cu(OH)2 -> (C6H11O6)2Cu + 2H2O}
> Trang ghi công thức phân tử saccharose, tinh bột: chưa xác minh.
## Amine, amino acid, protein | 12
Amino acid lưỡng tính: \ce{H2NCH2COOH + HCl -> ClH3NCH2COOH}
\ce{H2NCH2COOH + NaOH -> H2NCH2COONa + H2O}
> Protein tạo màu tím với Cu(OH)₂ trong môi trường base (phản ứng biuret). Công thức chung amine no, đơn chức $C_nH_{2n+3}N$: ngoài SGK.
## Polymer | 12
\ce{nCH2=CH2 ->[t^o, p, xt] (-CH2-CH2-)_n}
> Hệ số polymer hóa $n = \frac{M_{\text{polymer}}}{M_{\text{mắt xích}}}$: ngoài SGK.

# Điện hóa, kim loại | 12
## Pin điện hóa | 12
$E^\circ_{pin} = E^\circ_{(+)} - E^\circ_{(-)} = E^\circ_{\text{cathode}} - E^\circ_{\text{anode}}$
Pin Zn - Cu: $E^\circ_{pin} = 0{,}340 - (-0{,}762) = 1{,}102$ V
Dãy điện hóa (tính khử giảm dần): K, Ca, Na, Mg, Al, Zn, Fe, Ni, Sn, Pb, H₂, Cu, Ag, Au
> Kim loại có $E^\circ(M^{n+}/M) < 0$ đẩy được H₂ khỏi HCl, H₂SO₄ loãng; $E^\circ < -0{,}414$ V đẩy được H₂ khỏi nước (Hóa 12, tr.92-93).
## Điện phân | 12
\ce{2NaCl ->[đpnc] 2Na + Cl2}
\ce{2Al2O3 ->[đpnc, cryolite] 4Al + 3O2}
\ce{CuSO4 + H2O ->[đpdd] Cu + H2SO4 + 1/2O2}
> Thứ tự điện phân: ở cathode, cation có tính oxi hóa mạnh hơn bị khử trước; ở anode, anion có tính khử mạnh hơn bị oxi hóa trước (Hóa 12, tr.81). Định luật Faraday $m = \frac{AIt}{nF}$, $n_e = \frac{It}{F}$, $F = 96\,485$ C/mol: ngoài SGK (nâng cao).
## Kim loại | 12
\ce{2Na + 2H2O -> 2NaOH + H2}
\ce{Cu + 2AgNO3 -> Cu(NO3)2 + 2Ag}
\ce{Fe + H2SO4(loãng) -> FeSO4 + H2}
Fe: $[Ar]3d^64s^2$; \ce{Fe -> Fe^{2+} + 2e} ($[Ar]3d^6$), \ce{Fe -> Fe^{3+} + 3e} ($[Ar]3d^5$)
> Al, Fe, Cr thụ động trong HNO₃ đặc, nguội và H₂SO₄ đặc, nguội. Phản ứng Al với dung dịch NaOH tạo Na[Al(OH)₄]: ngoài SGK.
## Nước cứng | 12
Nước cứng tạm thời (chứa $Ca(HCO_3)_2$, $Mg(HCO_3)_2$), vĩnh cửu, toàn phần.
\ce{CaCO3 + CO2 + H2O <=> Ca(HCO3)2}
Nhiệt phân muối nhóm IIA: \ce{MCO3 ->[t^o] MO + CO2}; \ce{M(NO3)2 ->[t^o] MO + 2NO2 + 1/2O2}
Làm mềm: làm giảm nồng độ Ca²⁺, Mg²⁺.
> Đun sôi \ce{Ca(HCO3)2 ->[t^o] CaCO3 v + CO2 + H2O} và làm mềm bằng Na₂CO₃ (\ce{Ca^{2+} + CO3^{2-} -> CaCO3 v}): chưa xác minh trang SGK (Hóa 12, tr.124).
## Nhận biết ion | 12
Fe³⁺: \ce{Fe^{3+} + 3OH^- -> Fe(OH)3 v} (nâu đỏ)
Cu²⁺: Cu(OH)₂ xanh nhạt; NH₄⁺ (lớp 11): đun với OH⁻ có khí mùi khai
SO₄²⁻ (lớp 11): BaSO₄ trắng; CO₃²⁻: khí CO₂ với acid
> Fe(OH)₂ trắng xanh, AgCl trắng: ngoài lời văn SGK.
`;
CN_SRC.sinh=String.raw`# Tế bào, phân bào | 10
## Nguyên phân | 10
1 tế bào nguyên phân tạo 2 tế bào con có bộ NST giống tế bào mẹ ($2n$).
1 tế bào nguyên phân $k$ lần liên tiếp tạo $2^k$ tế bào con; $a$ tế bào: $a \cdot 2^k$ tế bào con.
Số NST môi trường cung cấp: $a \cdot 2n(2^k - 1)$
Số NST trong một tế bào: kì trung gian (sau nhân đôi), kì đầu, kì giữa: $2n$ kép; kì sau: $4n$ đơn; kì cuối (mỗi tế bào con): $2n$ đơn.
> SGK Sinh 10, Bài 16 (tr.97-100) chỉ mô tả diễn biến các kì; các công thức $2^k$, $a \cdot 2n(2^k - 1)$ và số NST từng kì là suy ra, SGK không nêu.
## Giảm phân | 10
1 tinh bào sơ cấp $\to$ 4 tinh trùng ($n$); 1 noãn sơ cấp $\to$ 1 trứng + 3 thể cực.
Số NST: giảm phân I tạo 2 tế bào $n$ kép; giảm phân II tạo 4 tế bào $n$ đơn.
Số loại giao tử tối đa (không trao đổi chéo): $2^n$
> Sinh 10, Bài 17, tr.104-106. Công thức $2^n$ là suy ra, SGK không nêu.
## Sinh trưởng vi sinh vật | 10
$N_t = N_0 \cdot 2^{t/g} = N_0 \cdot 2^n$
Thời gian thế hệ: $g = \frac{t}{n}$
> $N_0$ số tế bào ban đầu, $n$ số lần phân chia trong thời gian $t$. Ví dụ E. coli: $g = 20$ phút (Sinh 10, Bài 21, tr.124).

# Năng lượng, trao đổi chất | 10
## Hô hấp tế bào | 10, 11
Lớp 11: \ce{C6H12O6 + 6O2 -> 6CO2 + 6H2O} + năng lượng (nhiệt + ATP)
Lớp 10: \ce{C6H12O6 + 2ATP + 6O2 -> 6CO2 + 6H2O} + 30-32 ATP + nhiệt năng
Đường phân: 1 glucose $\to$ 2 pyruvate + 2 NADH + 2 ATP
Mỗi acetyl-CoA qua chu trình Krebs: 2 CO₂, 3 NADH, 1 FADH₂, 1 ATP
> Điều kiện tối ưu 36-38 ATP; lên men tạo 2 ATP (Sinh 10, tr.86-87; Sinh 11, tr.38-39).
## Quang hợp | 10, 11
Lớp 11: \ce{6CO2 + 12H2O ->[ánh sáng][lục lạp] C6H12O6 + 6O2 + 6H2O}
Lớp 10: \ce{6H2O + 6CO2 ->[ánh sáng, hệ sắc tố, enzyme] C6H12O6 + 6O2}
> O₂ giải phóng có nguồn gốc từ H₂O (quang phân li nước). Sinh 11, tr.26; Sinh 10, tr.89-90.

# Vật chất di truyền | 12
## Cấu trúc ADN | 10, 12
DNA: $A = T$, $G = C$; $N = 2A + 2G = 2T + 2C$
$\%A + \%G = 50\%$
Số liên kết hydrogen: $H = 2A + 3G$ (A – T 2 liên kết, G – C 3 liên kết)
Mỗi cặp nucleotide dài 0,34 nm (3,4 Å); mỗi chu kì xoắn 3,4 nm; đường kính 2 nm
Chiều dài: $L = \frac{N}{2} \cdot 3{,}4$ Å $= \frac{N}{2} \cdot 0{,}34$ nm
Số liên kết phosphodiester (cộng hóa trị giữa các nucleotide): $N - 2$
> Sinh 10, Bài 5 (tr.36-37); Sinh 12, Bài 1, Hình 1.1 (tr.6). Các công thức $N$, $L$, $H$, $N - 2$ là suy ra; khối lượng $M = N \cdot 300$ đvC: ngoài SGK.
## Nhân đôi ADN | 12
1 phân tử DNA nhân đôi $k$ lần tạo $2^k$ phân tử con.
Số nucleotide môi trường cung cấp: $N(2^k - 1)$
Số phân tử con chứa hoàn toàn nguyên liệu mới: $2^k - 2$
> SGK Sinh 12, Bài 1 (tr.6-8) nêu nguyên tắc bán bảo toàn và bổ sung; các công thức trên là suy ra.
## Phiên mã, dịch mã | 12
Nguyên tắc bổ sung khi phiên mã: A – U, T – A, G – C, C – G
Mã di truyền có 64 bộ ba: 61 bộ ba mã hóa amino acid, 3 bộ ba kết thúc (UAA, UAG, UGA); AUG là bộ ba mở đầu, mã hóa Met.
Số nucleotide của mRNA: $rN = \frac{N}{2}$, $rA = T_{\text{mạch gốc}}$, $rU = A_{\text{mạch gốc}}$
Số bộ ba (codon) trên mRNA: $\frac{N}{6}$ (gồm cả bộ ba kết thúc); số bộ ba mã hóa amino acid: $\frac{N}{6} - 1$
Số amino acid môi trường cung cấp cho 1 chuỗi polypeptide: $\frac{N}{6} - 1$
Số amino acid trong chuỗi polypeptide hoàn chỉnh: $\frac{N}{6} - 2$
> Tính cho gene không phân mảnh; amino acid mở đầu bị cắt bỏ (ở sinh vật nhân sơ là formylmethionine). Các công thức theo $N$ là suy ra, SGK không nêu (Sinh 12, Bài 2, tr.10-16).
## Đột biến gene | 12
Ba dạng: thay thế, thêm, mất một cặp nucleotide.
Mất hoặc thêm 1 cặp nucleotide: $N$ giảm hoặc tăng 2, $L$ giảm hoặc tăng 3,4 Å.
Thay cặp A – T bằng G – C: $H$ tăng 1; thay G – C bằng A – T: $H$ giảm 1.
> Ví dụ 5-BU gây thay A – T bằng G – C (Sinh 12, tr.24). Các phép tính $N$, $L$, $H$ là suy ra.
## Đột biến số lượng NST | 12
Lệch bội: thể một $2n - 1$; thể ba $2n + 1$; thể không $2n - 2$
Tự đa bội: $3n$, $4n$, $5n$; song lưỡng bội $2n_A + 2n_B$; lúa mì là lục bội $6n$
Lệch bội NST giới tính ở người: XXY (Klinefelter), XO (Turner); XXX kiểu hình bình thường, hữu thụ
> Sinh 12, Bài 12, tr.63-64. Thể bốn $2n + 2$ và "số loại thể một tối đa $n$": ngoài SGK.

# Quy luật di truyền | 12
## Lai một cặp tính trạng | 12
P: AA × aa $\to$ F₁: Aa; F₁ × F₁ $\to$ F₂: 1AA : 2Aa : 1aa
Trội hoàn toàn: kiểu hình F₂ 75% trội : 25% lặn (3 : 1); lai phân tích 1 : 1
## Lai nhiều cặp tính trạng (phân li độc lập) | 12
Hai cặp gene: 4 loại giao tử, 16 tổ hợp, kiểu hình F₂ 9 : 3 : 3 : 1
Dị hợp $n$ cặp gene: số loại giao tử $2^n$; số kiểu gene ở F₂ $3^n$; số kiểu hình (trội hoàn toàn) $2^n$; tỉ lệ kiểu hình $(3:1)^n$
> SGK chỉ trình bày ví dụ hai cặp (Sinh 12, tr.43-44); dạng tổng quát theo $n$ là suy ra.
## Liên kết gene, hoán vị gene | 12
Tần số hoán vị: $f = \frac{\text{số giao tử tái tổ hợp}}{\text{tổng số giao tử}} \cdot 100\%$, $0 < f \le 50\%$
Giao tử hoán vị: $\frac{f}{2}$ mỗi loại; giao tử liên kết: $\frac{1 - f}{2}$ mỗi loại.
> Trong phép lai phân tích, $f$ bằng tổng tỉ lệ các kiểu hình tái tổ hợp ở Fa (Hình 11.2: 8,5% + 8,5% = 17%). Khoảng cách gene tính thông qua tần số hoán vị (tr.58); quy ước 1% = 1 cM: ngoài SGK.
## Di truyền liên kết giới tính | 12
Kiểu XX – XY (người, thú, ruồi giấm): XX cái, XY đực. Gene trên X không có allele trên Y di truyền chéo.
Gene trên Y không có allele trên X di truyền thẳng (bố cho con trai).
> Kiểu ZZ – ZW (chim, một số loài cá, một số loài côn trùng): ZZ đực, ZW cái; kiểu XX – XO (châu chấu): XO đực (Sinh 12, Bảng 10.1, tr.51-52).

# Di truyền quần thể | 12
## Tần số allele | 12
$p(A) = \frac{2 \cdot AA + Aa}{2N}$, $q(a) = 1 - p$
Theo tỉ lệ kiểu gene $x$AA : $y$Aa : $z$aa: $p = x + \frac{y}{2}$, $q = z + \frac{y}{2}$
## Định luật Hardy - Weinberg | 12
Quần thể cân bằng: $p^2$AA : $2pq$Aa : $q^2$aa, $(p + q)^2 = p^2 + 2pq + q^2 = 1$
Dấu hiệu quần thể cân bằng (suy ra): $x \cdot z = \left(\frac{y}{2}\right)^2$
Điều kiện nghiệm đúng: ngẫu phối, kích thước lớn, không đột biến, các cá thể sinh sản như nhau, cách li với quần thể khác.
> Sinh 12, Bài 18, tr.92-93.
## Quần thể tự thụ phấn | 12
Sau $n$ thế hệ tự phối, từ $y$Aa:
Aa $= y\left(\frac{1}{2}\right)^n$; AA tăng thêm (aa tăng thêm) $= \frac{y - y\left(\frac{1}{2}\right)^n}{2}$
> Bảng 18.2 (tr.94) tính từ quần thể toàn Aa: Aa $= \left(\frac{1}{2}\right)^n$, AA = aa $= \frac{1 - \left(\frac{1}{2}\right)^n}{2}$.

# Sinh thái học | 12
## Kích thước, mật độ quần thể | 12
Mật độ: số cá thể trên đơn vị diện tích hoặc thể tích, $d = \frac{N}{S}$ (hoặc $\frac{N}{V}$)
$N_t = N_0 + B - D + I - E$
> $B$ sinh sản, $D$ tử vong, $I$ nhập cư, $E$ xuất cư (Hình 24.8, tr.133). Công thức $N_t$ là suy ra.
## Tăng trưởng quần thể | 12
Môi trường không giới hạn (tiềm năng sinh học): tăng theo cấp số mũ, đường cong chữ J.
Môi trường có giới hạn: đường cong chữ S, dao động quanh sức chứa môi trường.
> Sinh 12, tr.131, 133. Dạng $N_t = N_0e^{rt}$, $r = b - d$: ngoài SGK.
## Hiệu suất sinh thái | 12
$H = \frac{E_{n+1}}{E_n} \cdot 100\%$
> Tỉ lệ phần trăm chuyển hóa năng lượng giữa các bậc dinh dưỡng: lí thuyết khoảng 10%, thực tế 5-20%. Ba loại tháp sinh thái: số lượng, sinh khối, năng lượng (Sinh 12, tr.158-159).
`;
/* Bảng tuần hoàn: kí hiệu|tên IUPAC (tên quen dùng)|nguyên tử khối; [..] là số khối đồng vị bền nhất */
const BTH_SRC='H|hydrogen|1,008;He|helium|4,003;Li|lithium|6,94;Be|beryllium|9,012;B|boron|10,81;C|carbon|12,011;N|nitrogen|14,007;O|oxygen|15,999;F|fluorine|18,998;Ne|neon|20,180;'+
'Na|sodium (natri)|22,990;Mg|magnesium|24,305;Al|aluminium (nhôm)|26,982;Si|silicon|28,085;P|phosphorus|30,974;S|sulfur (lưu huỳnh)|32,06;Cl|chlorine|35,45;Ar|argon|39,95;'+
'K|potassium (kali)|39,098;Ca|calcium|40,08;Sc|scandium|44,956;Ti|titanium|47,867;V|vanadium|50,942;Cr|chromium|51,996;Mn|manganese|54,938;Fe|iron (sắt)|55,845;Co|cobalt|58,933;Ni|nickel|58,693;Cu|copper (đồng)|63,546;Zn|zinc (kẽm)|65,38;Ga|gallium|69,723;Ge|germanium|72,630;As|arsenic|74,922;Se|selenium|78,971;Br|bromine|79,904;Kr|krypton|83,798;'+
'Rb|rubidium|85,468;Sr|strontium|87,62;Y|yttrium|88,906;Zr|zirconium|91,224;Nb|niobium|92,906;Mo|molybdenum|95,95;Tc|technetium|[98];Ru|ruthenium|101,07;Rh|rhodium|102,91;Pd|palladium|106,42;Ag|silver (bạc)|107,87;Cd|cadmium|112,41;In|indium|114,82;Sn|tin (thiếc)|118,71;Sb|antimony|121,76;Te|tellurium|127,60;I|iodine|126,90;Xe|xenon|131,29;'+
'Cs|caesium|132,91;Ba|barium|137,33;La|lanthanum|138,91;Ce|cerium|140,12;Pr|praseodymium|140,91;Nd|neodymium|144,24;Pm|promethium|[145];Sm|samarium|150,36;Eu|europium|151,96;Gd|gadolinium|157,25;Tb|terbium|158,93;Dy|dysprosium|162,50;Ho|holmium|164,93;Er|erbium|167,26;Tm|thulium|168,93;Yb|ytterbium|173,05;Lu|lutetium|174,97;'+
'Hf|hafnium|178,49;Ta|tantalum|180,95;W|tungsten|183,84;Re|rhenium|186,21;Os|osmium|190,23;Ir|iridium|192,22;Pt|platinum (bạch kim)|195,08;Au|gold (vàng)|196,97;Hg|mercury (thủy ngân)|200,59;Tl|thallium|204,38;Pb|lead (chì)|207,2;Bi|bismuth|208,98;Po|polonium|[209];At|astatine|[210];Rn|radon|[222];'+
'Fr|francium|[223];Ra|radium|[226];Ac|actinium|[227];Th|thorium|232,04;Pa|protactinium|231,04;U|uranium|238,03;Np|neptunium|[237];Pu|plutonium|[244];Am|americium|[243];Cm|curium|[247];Bk|berkelium|[247];Cf|californium|[251];Es|einsteinium|[252];Fm|fermium|[257];Md|mendelevium|[258];No|nobelium|[259];Lr|lawrencium|[266];'+
'Rf|rutherfordium|[267];Db|dubnium|[268];Sg|seaborgium|[269];Bh|bohrium|[270];Hs|hassium|[269];Mt|meitnerium|[278];Ds|darmstadtium|[281];Rg|roentgenium|[282];Cn|copernicium|[285];Nh|nihonium|[286];Fl|flerovium|[289];Mc|moscovium|[290];Lv|livermorium|[293];Ts|tennessine|[294];Og|oganesson|[294]';
/* độ âm điện Pauling (bảng thông dụng) */
const BTH_EN={1:2.20,3:.98,4:1.57,5:2.04,6:2.55,7:3.04,8:3.44,9:3.98,11:.93,12:1.31,13:1.61,14:1.90,15:2.19,16:2.58,17:3.16,19:.82,20:1.00,21:1.36,22:1.54,23:1.63,24:1.66,25:1.55,26:1.83,27:1.88,28:1.91,29:1.90,30:1.65,31:1.81,32:2.01,33:2.18,34:2.55,35:2.96,36:3.00,
  37:.82,38:.95,39:1.22,40:1.33,41:1.6,42:2.16,43:1.9,44:2.2,45:2.28,46:2.20,47:1.93,48:1.69,49:1.78,50:1.96,51:2.05,52:2.1,53:2.66,54:2.6,55:.79,56:.89,78:2.28,79:2.54,80:2.00,81:1.62,82:2.33,83:2.02,84:2.00,85:2.20};
/* ================= CẨM NANG TOÁN, LÝ, HÓA, SINH ================= */
/* Hình minh họa cho cẩm nang: sơ đồ SVG tự vẽ (không chép hình sách), khóa theo "môn|tên mục" */
const CN_I18N={en:{},zh:{}};
/*CN_I18N_DATA*/
CN_I18N.en.toan=String.raw`
# Propositions and sets | 10
## Implication and equivalence | 10
$P \Rightarrow Q$: "If P then Q"; P is a sufficient condition for Q, Q is a necessary condition for P.
$P \Leftrightarrow Q$: P is a necessary and sufficient condition for Q.
Negation: $\overline{\forall x \in X, P(x)}$ is $\exists x \in X, \overline{P(x)}$; $\overline{\exists x \in X, P(x)}$ is $\forall x \in X, \overline{P(x)}$.
> The textbook presents the negation of propositions containing $\forall$, $\exists$ through examples (Vietnamese textbook Math 10, Vol. 1, p. 10).
## Set operations | 10
$A \cap B = \{x \mid x \in A \text{ and } x \in B\}$
$A \cup B = \{x \mid x \in A \text{ or } x \in B\}$
$A \setminus B = \{x \mid x \in A \text{ and } x \notin B\}$
If $A \subset E$, the complement is $C_E A = E \setminus A$.
## Subsets of ℝ | 10
Open intervals: $(a;b) = \{x \in \mathbb{R} \mid a < x < b\}$, $(a;+\infty) = \{x \in \mathbb{R} \mid x > a\}$, $(-\infty;b) = \{x \in \mathbb{R} \mid x < b\}$, $(-\infty;+\infty) = \mathbb{R}$
Closed interval: $[a;b] = \{x \in \mathbb{R} \mid a \le x \le b\}$
Half-open intervals: $[a;b) = \{x \in \mathbb{R} \mid a \le x < b\}$, $(a;b] = \{x \in \mathbb{R} \mid a < x \le b\}$
$[a;+\infty) = \{x \in \mathbb{R} \mid x \ge a\}$, $(-\infty;b] = \{x \in \mathbb{R} \mid x \le b\}$
> Per Vietnamese textbook Math 10, Vol. 1, p. 16.

# Quadratic functions and trinomials | 10
## Quadratic function | 10
$y = ax^2 + bx + c \; (a \ne 0)$, $\Delta = b^2 - 4ac$
Vertex $I\left(-\frac{b}{2a}; -\frac{\Delta}{4a}\right)$, axis of symmetry $x = -\frac{b}{2a}$.
$a > 0$: the graph opens upward, decreasing on $\left(-\infty; -\frac{b}{2a}\right)$, increasing on $\left(-\frac{b}{2a}; +\infty\right)$, minimum value $-\frac{\Delta}{4a}$.
$a < 0$: the reverse, maximum value $-\frac{\Delta}{4a}$.
## Quadratic formula | 10
$ax^2 + bx + c = 0 \; (a \ne 0)$, $\Delta = b^2 - 4ac$
$\Delta > 0$: two distinct roots $x_{1,2} = \frac{-b \pm \sqrt{\Delta}}{2a}$
$\Delta = 0$: double root $x = -\frac{b}{2a}$; $\Delta < 0$: no real roots.
When $b = 2b'$: $\Delta' = b'^2 - ac$, $x_{1,2} = \frac{-b' \pm \sqrt{\Delta'}}{a}$
> Grade 9 content (review). Vietnamese textbook Math 10 only calls $\Delta$, $\Delta'$ the discriminant and reduced discriminant of the trinomial (Vol. 2, p. 19).
## Vieta's theorem | 10
If $x_1, x_2$ are the roots of $ax^2 + bx + c = 0$, then
$x_1 + x_2 = -\frac{b}{a}, \quad x_1 x_2 = \frac{c}{a}$
$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$
> If $a + b + c = 0$ then $x_1 = 1$, $x_2 = \frac{c}{a}$; if $a - b + c = 0$ then $x_1 = -1$, $x_2 = -\frac{c}{a}$.
> Grade 9 content (review), not restated in Vietnamese textbook Math 10.
## Sign of a quadratic trinomial | 10
$f(x) = ax^2 + bx + c \; (a \ne 0)$
$\Delta < 0$: $f(x)$ has the same sign as $a$ for all $x \in \mathbb{R}$.
$\Delta = 0$: $f(x)$ has the same sign as $a$ for all $x \ne -\frac{b}{2a}$, and $f\left(-\frac{b}{2a}\right) = 0$.
$\Delta > 0$: $f(x)$ has two roots $x_1 < x_2$; same sign as $a$ for all $x \in (-\infty; x_1) \cup (x_2; +\infty)$, opposite sign to $a$ for all $x \in (x_1; x_2)$.
> $\Delta$ may be replaced by $\Delta'$ (Vietnamese textbook Math 10, Vol. 2, p. 21).
## Equations reducible to quadratics | 10
Forms $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$ and $\sqrt{ax^2 + bx + c} = dx + e$:
Square both sides, solve the resulting equation, check the roots in the original equation, then conclude.
> Equivalent form (extension, beyond the textbook): $\sqrt{f(x)} = \sqrt{g(x)} \Leftrightarrow \begin{cases} f(x) = g(x) \\ f(x) \ge 0 \end{cases}$; $\sqrt{f(x)} = g(x) \Leftrightarrow \begin{cases} g(x) \ge 0 \\ f(x) = g(x)^2 \end{cases}$
## Linear inequalities in two variables | 10
$ax + by \le c$ (or $<, \ge, >$), $a, b$ not both zero.
Solution region: draw the line $ax + by = c$, take a point $M(x_0; y_0)$ not on the line; if $ax_0 + by_0 < c$, the half-plane containing $M$ is the solution region of $ax + by < c$.
> The maximum and minimum of $F = ax + by$ over a polygonal region are attained at a vertex of the polygon.

# Trigonometric relations in a triangle | 10
## Trigonometric values of angles from 0° to 180° | 10
$\tan\alpha = \frac{\sin\alpha}{\cos\alpha} \; (\alpha \ne 90^\circ)$, $\cot\alpha = \frac{\cos\alpha}{\sin\alpha} \; (\alpha \ne 0^\circ, \alpha \ne 180^\circ)$
$\sin(180^\circ - \alpha) = \sin\alpha$, $\cos(180^\circ - \alpha) = -\cos\alpha$
$\tan(180^\circ - \alpha) = -\tan\alpha \; (\alpha \ne 90^\circ)$, $\cot(180^\circ - \alpha) = -\cot\alpha \; (0^\circ < \alpha < 180^\circ)$
$\sin(90^\circ - \alpha) = \cos\alpha$, $\cos(90^\circ - \alpha) = \sin\alpha$
> Complementary angle $90^\circ - \alpha$: given in Practice 2 (Vietnamese textbook Math 10, Vol. 1, p. 36).
## Law of cosines | 10
Triangle ABC, $a = BC$, $b = CA$, $c = AB$:
$a^2 = b^2 + c^2 - 2bc\cos A$
$\cos A = \frac{b^2 + c^2 - a^2}{2bc}$
## Law of sines | 10
$\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R$
> $R$ is the circumradius of the triangle.
## Area of a triangle | 10
$S = \frac{1}{2} a h_a = \frac{1}{2} bc\sin A = \frac{abc}{4R} = pr$
Heron's formula: $S = \sqrt{p(p-a)(p-b)(p-c)}$, where $p = \frac{a+b+c}{2}$
> $r$ is the inradius, $p$ is the semi-perimeter.
## Length of a median | 10
$m_a^2 = \frac{2(b^2 + c^2) - a^2}{4}$
> Not in Vietnamese textbook Math 10; a corollary of the law of cosines.

# Vectors in the plane | 10
## Sum and difference of vectors | 10
Triangle rule: $\overrightarrow{AB} + \overrightarrow{BC} = \overrightarrow{AC}$
Parallelogram rule for ABCD: $\overrightarrow{AB} + \overrightarrow{AD} = \overrightarrow{AC}$
Difference: $\overrightarrow{MN} = \overrightarrow{ON} - \overrightarrow{OM}$ for any point $O$
Scalar multiplication: $k(\vec{a} + \vec{b}) = k\vec{a} + k\vec{b}$, $(k + t)\vec{a} = k\vec{a} + t\vec{a}$
## Midpoint and centroid | 10
$I$ is the midpoint of $AB$: $\overrightarrow{IA} + \overrightarrow{IB} = \vec{0}$, $\overrightarrow{OA} + \overrightarrow{OB} = 2\overrightarrow{OI}$ for any point $O$
$G$ is the centroid of triangle ABC: $\overrightarrow{GA} + \overrightarrow{GB} + \overrightarrow{GC} = \vec{0}$, $\overrightarrow{OA} + \overrightarrow{OB} + \overrightarrow{OC} = 3\overrightarrow{OG}$
## Dot product | 10
$\vec{a} \cdot \vec{b} = |\vec{a}| \cdot |\vec{b}| \cos(\vec{a}, \vec{b})$
$\vec{a} \perp \vec{b} \Leftrightarrow \vec{a} \cdot \vec{b} = 0$; $\vec{a}^2 = |\vec{a}|^2$
$(\vec{a} + \vec{b})^2 = \vec{a}^2 + 2\vec{a} \cdot \vec{b} + \vec{b}^2$, $(\vec{a} + \vec{b})(\vec{a} - \vec{b}) = \vec{a}^2 - \vec{b}^2$
Coordinates $\vec{a} = (x_1; y_1)$, $\vec{b} = (x_2; y_2)$: $\vec{a} \cdot \vec{b} = x_1x_2 + y_1y_2$
If $\vec{a} \ne \vec{0}$ and $\vec{b} \ne \vec{0}$: $\cos(\vec{a}, \vec{b}) = \frac{x_1x_2 + y_1y_2}{\sqrt{x_1^2 + y_1^2} \cdot \sqrt{x_2^2 + y_2^2}}$
## Coordinates of vectors and points | 10
$\vec{a} = (x; y)$: $|\vec{a}| = \sqrt{x^2 + y^2}$
$\overrightarrow{AB} = (x_B - x_A; y_B - y_A)$, $AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$
Midpoint $I\left(\frac{x_A + x_B}{2}; \frac{y_A + y_B}{2}\right)$
Centroid $G\left(\frac{x_A + x_B + x_C}{3}; \frac{y_A + y_B + y_C}{3}\right)$
$\vec{v} = (x'; y')$ is collinear with $\vec{u} = (x; y) \ne \vec{0}$ if and only if there is a number $k$ such that $x' = kx$, $y' = ky$
> Quick test (beyond the textbook): collinear when $xy' - x'y = 0$.

# Coordinates in the plane | 10
## Equation of a line | 10
General form: $ax + by + c = 0$ ($a$, $b$ not both zero), normal vector $\vec{n} = (a; b)$
Through $M(x_0;y_0)$ with normal $\vec{n} = (a;b)$: $a(x - x_0) + b(y - y_0) = 0$
Parametric: $\begin{cases} x = x_0 + u_1 t \\ y = y_0 + u_2 t \end{cases}$, direction vector $\vec{u} = (u_1; u_2) \ne \vec{0}$
> If $\vec{u} = (u_1;u_2)$ is a direction vector, then $\vec{n} = (u_2; -u_1)$ is a normal vector. If $b \ne 0$, it can be written as $y = -\frac{a}{b}x - \frac{c}{b}$.
## Angles and distances | 10
Angle $\varphi$ between $\Delta_1, \Delta_2$ with normals $\vec{n_1}, \vec{n_2}$: $\cos\varphi = |\cos(\vec{n_1}, \vec{n_2})| = \frac{|a_1a_2 + b_1b_2|}{\sqrt{a_1^2 + b_1^2} \cdot \sqrt{a_2^2 + b_2^2}}$
$\Delta_1 \perp \Delta_2 \Leftrightarrow a_1a_2 + b_1b_2 = 0$
Distance from $M(x_0;y_0)$ to $\Delta: ax + by + c = 0$:
$d(M, \Delta) = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$
## Circle | 10
Center $I(a;b)$, radius $R$: $(x - a)^2 + (y - b)^2 = R^2$
Form $x^2 + y^2 - 2ax - 2by + c = 0$ with $a^2 + b^2 - c > 0$: center $I(a;b)$, $R = \sqrt{a^2 + b^2 - c}$
Tangent line at $M(x_0;y_0)$: $(a - x_0)(x - x_0) + (b - y_0)(y - y_0) = 0$
## The three conics | 10
Ellipse: $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1 \; (a > b > 0)$, $c = \sqrt{a^2 - b^2}$, foci $F_1(-c;0)$, $F_2(c;0)$, focal distance $2c$, $MF_1 + MF_2 = 2a$
Hyperbola: $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1 \; (a, b > 0)$, $c = \sqrt{a^2 + b^2}$, foci $F_1(-c;0)$, $F_2(c;0)$, $|MF_1 - MF_2| = 2a$
Parabola: $y^2 = 2px \; (p > 0)$, focus $F\left(\frac{p}{2}; 0\right)$, directrix $x = -\frac{p}{2}$

# Combinatorics and probability | 10
## Permutations, arrangements, combinations | 10
$P_n = n! = n(n-1)\cdots 2 \cdot 1$, by convention $0! = 1$
$A_n^k = \frac{n!}{(n-k)!} \; (1 \le k \le n)$, $P_n = A_n^n$
$C_n^k = \frac{n!}{k!(n-k)!} = \frac{A_n^k}{k!} \; (0 \le k \le n)$
> Extension (beyond the Math 10 textbook): $C_n^k = C_n^{n-k}$, $C_{n-1}^{k-1} + C_{n-1}^{k} = C_n^k$.
> On the calculator: nPr, nCr (SHIFT ×, SHIFT ÷ on many Casio models).
## Binomial theorem | 10
$(a+b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$
$(a+b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5$
> Vietnamese textbook Math 10 only covers $n \in \{4; 5\}$ (Vol. 2, p. 74). The general form $(a+b)^n = \sum_{k=0}^{n} C_n^k a^{n-k} b^k$ is an extension.
## Classical probability | 10
$P(A) = \frac{n(A)}{n(\Omega)}$, $0 \le P(A) \le 1$, $P(\Omega) = 1$, $P(\varnothing) = 0$
$P(\overline{A}) = 1 - P(A)$
## Addition and multiplication rules | 11
$P(A \cup B) = P(A) + P(B) - P(AB)$
$A, B$ mutually exclusive: $P(A \cup B) = P(A) + P(B)$
$A, B$ independent: $P(AB) = P(A) \cdot P(B)$
> The textbook writes $P(AB)$ for the probability of the intersection event $A \cap B$.
## Conditional probability | 12
$P(A \mid B) = \frac{P(AB)}{P(B)} \; (P(B) > 0)$
Multiplication rule: $P(AB) = P(B) \cdot P(A \mid B)$
## Total probability, Bayes | 12
Total probability: $P(B) = P(A) \cdot P(B \mid A) + P(\overline{A}) \cdot P(B \mid \overline{A})$
Bayes ($P(B) > 0$): $P(A \mid B) = \frac{P(A) \cdot P(B \mid A)}{P(B)} = \frac{P(A) \cdot P(B \mid A)}{P(A) \cdot P(B \mid A) + P(\overline{A}) \cdot P(B \mid \overline{A})}$

# Statistics | 10
## Mean, median, mode | 10
$\bar{x} = \frac{x_1 + x_2 + \cdots + x_n}{n}$; with frequencies: $\bar{x} = \frac{m_1x_1 + \cdots + m_kx_k}{n}$
Median $M_e$: sort in non-decreasing order; if $n$ is odd take the middle value, if $n$ is even take the mean of the two middle values.
Mode: the value with the highest frequency.
## Variance and standard deviation | 10
$s^2 = \frac{1}{n}\left[(x_1 - \bar{x})^2 + \cdots + (x_n - \bar{x})^2\right]$, $s = \sqrt{s^2}$
Corrected (sample) variance: $\hat{s}^2 = \frac{1}{n - 1}\left[(x_1 - \bar{x})^2 + \cdots + (x_n - \bar{x})^2\right]$
Range $R = x_{max} - x_{min}$; interquartile range $\Delta_Q = Q_3 - Q_1$
> Outliers: greater than $Q_3 + 1{,}5\Delta_Q$ or less than $Q_1 - 1{,}5\Delta_Q$.
> Equivalent form (beyond the textbook): $s^2 = \frac{1}{n}(x_1^2 + \cdots + x_n^2) - \bar{x}^2$.
## Grouped data | 11
Class midpoint of $[a_i; a_{i+1})$: $x_i = \frac{a_i + a_{i+1}}{2}$, $\bar{x} = \frac{m_1x_1 + \cdots + m_kx_k}{n}$, $n = m_1 + \cdots + m_k$
Median: $M_e = a_p + \frac{\frac{n}{2} - (m_1 + \cdots + m_{p-1})}{m_p} \cdot (a_{p+1} - a_p)$
Quartiles: $Q_1$, $Q_3$ are computed like the median, replacing $\frac{n}{2}$ with $\frac{n}{4}$, $\frac{3n}{4}$ and using the class containing $Q_1$, $Q_3$.
Mode: $M_o = a_j + \frac{m_j - m_{j-1}}{(m_j - m_{j-1}) + (m_j - m_{j+1})} \cdot h$
> $[a_p; a_{p+1})$ is the median class, $m_p$ its frequency; for $p = 1$ take $m_1 + \cdots + m_{p-1} = 0$. $[a_j;a_{j+1})$ is the class with the highest frequency, $h$ is the class width, with the convention $m_0 = m_{k+1} = 0$.
## Variance of grouped data | 12
$s^2 = \frac{1}{n}\left[m_1(x_1 - \bar{x})^2 + \cdots + m_k(x_k - \bar{x})^2\right]$, $s = \sqrt{s^2}$
Shortcut: $s^2 = \frac{1}{n}(m_1x_1^2 + \cdots + m_kx_k^2) - \bar{x}^2$
Range $R = a_{k+1} - a_1$; interquartile range $\Delta_Q = Q_3 - Q_1$
> $x_i$ is the class midpoint and $m_i$ the frequency of class $i$ (Vietnamese textbook Math 12, Vol. 1, p. 80).

# Trigonometry | 11
## Angle units | 11
$180^\circ = \pi \text{ rad}$, $1^\circ = \frac{\pi}{180} \text{ rad}$, $1 \text{ rad} = \left(\frac{180}{\pi}\right)^\circ$
Arc length: $l = R\alpha$ ($\alpha$ in radians)
Chasles' relation: $\text{meas}(Ou, Ov) + \text{meas}(Ov, Ow) = \text{meas}(Ou, Ow) + k360^\circ \; (k \in \mathbb{Z})$
## Basic identities | 11
$\sin^2\alpha + \cos^2\alpha = 1$
$\tan\alpha = \frac{\sin\alpha}{\cos\alpha}$, $\cot\alpha = \frac{\cos\alpha}{\sin\alpha}$
$1 + \tan^2\alpha = \frac{1}{\cos^2\alpha} \; \left(\alpha \ne \frac{\pi}{2} + k\pi\right)$
$1 + \cot^2\alpha = \frac{1}{\sin^2\alpha} \; (\alpha \ne k\pi)$
$\tan\alpha \cdot \cot\alpha = 1 \; \left(\alpha \ne \frac{k\pi}{2}\right)$, $k \in \mathbb{Z}$
## Special trigonometric values | 11
$\sin 0 = 0$, $\sin\frac{\pi}{6} = \frac{1}{2}$, $\sin\frac{\pi}{4} = \frac{\sqrt{2}}{2}$, $\sin\frac{\pi}{3} = \frac{\sqrt{3}}{2}$, $\sin\frac{\pi}{2} = 1$
$\cos 0 = 1$, $\cos\frac{\pi}{6} = \frac{\sqrt{3}}{2}$, $\cos\frac{\pi}{4} = \frac{\sqrt{2}}{2}$, $\cos\frac{\pi}{3} = \frac{1}{2}$, $\cos\frac{\pi}{2} = 0$
$\tan\frac{\pi}{6} = \frac{1}{\sqrt{3}}$, $\tan\frac{\pi}{4} = 1$, $\tan\frac{\pi}{3} = \sqrt{3}$
## Related angles | 11
Opposite: $\cos(-\alpha) = \cos\alpha$, $\sin(-\alpha) = -\sin\alpha$, $\tan(-\alpha) = -\tan\alpha$
Supplementary: $\sin(\pi - \alpha) = \sin\alpha$, $\cos(\pi - \alpha) = -\cos\alpha$, $\tan(\pi - \alpha) = -\tan\alpha$
Differing by $\pi$: $\sin(\pi + \alpha) = -\sin\alpha$, $\cos(\pi + \alpha) = -\cos\alpha$, $\tan(\pi + \alpha) = \tan\alpha$
Complementary: $\sin\left(\frac{\pi}{2} - \alpha\right) = \cos\alpha$, $\cos\left(\frac{\pi}{2} - \alpha\right) = \sin\alpha$, $\tan\left(\frac{\pi}{2} - \alpha\right) = \cot\alpha$
Periodicity: $\sin(\alpha + k2\pi) = \sin\alpha$, $\cos(\alpha + k2\pi) = \cos\alpha \; (k \in \mathbb{Z})$
> Memory aid (beyond the textbook): opposite angles keep cos, supplementary angles keep sin, complementary angles swap functions, angles differing by π keep tan and cot.
## Sum and difference formulas | 11
$\cos(a \pm b) = \cos a\cos b \mp \sin a\sin b$
$\sin(a \pm b) = \sin a\cos b \pm \cos a\sin b$
$\tan(a \pm b) = \frac{\tan a \pm \tan b}{1 \mp \tan a\tan b}$
> Assuming all expressions are defined.
## Double-angle and power-reduction formulas | 11
$\sin 2a = 2\sin a\cos a$
$\cos 2a = \cos^2 a - \sin^2 a = 2\cos^2 a - 1 = 1 - 2\sin^2 a$
$\tan 2a = \frac{2\tan a}{1 - \tan^2 a}$
$\cos^2 a = \frac{1 + \cos 2a}{2}$, $\sin^2 a = \frac{1 - \cos 2a}{2}$
## Product-to-sum formulas | 11
$\cos a\cos b = \frac{1}{2}[\cos(a - b) + \cos(a + b)]$
$\sin a\sin b = \frac{1}{2}[\cos(a - b) - \cos(a + b)]$
$\sin a\cos b = \frac{1}{2}[\sin(a - b) + \sin(a + b)]$
## Sum-to-product formulas | 11
$\cos u + \cos v = 2\cos\frac{u + v}{2}\cos\frac{u - v}{2}$
$\cos u - \cos v = -2\sin\frac{u + v}{2}\sin\frac{u - v}{2}$
$\sin u + \sin v = 2\sin\frac{u + v}{2}\cos\frac{u - v}{2}$
$\sin u - \sin v = 2\cos\frac{u + v}{2}\sin\frac{u - v}{2}$
## Basic trigonometric equations | 11
$\sin x = m$ has solutions if and only if $|m| \le 1$; the same holds for $\cos x = m$.
$\sin x = \sin\alpha \Leftrightarrow x = \alpha + k2\pi$ or $x = \pi - \alpha + k2\pi \; (k \in \mathbb{Z})$
$\cos x = \cos\alpha \Leftrightarrow x = \alpha + k2\pi$ or $x = -\alpha + k2\pi \; (k \in \mathbb{Z})$
$\tan x = \tan\alpha \Leftrightarrow x = \alpha + k\pi$; $\cot x = \cot\alpha \Leftrightarrow x = \alpha + k\pi$ $(k \in \mathbb{Z})$
Special cases: $\sin x = 0 \Leftrightarrow x = k\pi$, $\cos x = 0 \Leftrightarrow x = \frac{\pi}{2} + k\pi$, $\sin x = 1 \Leftrightarrow x = \frac{\pi}{2} + k2\pi$, $\cos x = 1 \Leftrightarrow x = k2\pi$
## Trigonometric functions | 11
$y = \sin x$, $y = \cos x$: domain $\mathbb{R}$, range $[-1; 1]$, period $2\pi$
$y = \tan x$: $x \ne \frac{\pi}{2} + k\pi$, period $\pi$; $y = \cot x$: $x \ne k\pi$, period $\pi$
$y = \sin x$, $\tan x$, $\cot x$ are odd functions; $y = \cos x$ is an even function.

# Sequences and limits | 11
## Arithmetic sequence | 11
$u_n = u_{n-1} + d \; (n \ge 2)$, $u_n = u_1 + (n-1)d$
$S_n = \frac{n(u_1 + u_n)}{2} = \frac{n[2u_1 + (n-1)d]}{2}$
> Property (beyond the textbook): $u_k = \frac{u_{k-1} + u_{k+1}}{2} \; (k \ge 2)$.
## Geometric sequence | 11
$u_n = u_{n-1} \cdot q \; (n \ge 2)$, $u_n = u_1 q^{n-1}$
$S_n = u_1 \frac{1 - q^n}{1 - q} \; (q \ne 1)$
> Property (beyond the textbook): $u_k^2 = u_{k-1} \cdot u_{k+1} \; (k \ge 2)$.
## Limits of sequences | 11
$\lim_{n \to +\infty} \frac{1}{n^k} = 0 \; (k \in \mathbb{N}^*)$, $\lim_{n \to +\infty} q^n = 0 \; (|q| < 1)$, $\lim_{n \to +\infty} c = c$
Infinite geometric series ($|q| < 1$): $S = u_1 + u_1q + u_1q^2 + \cdots = \frac{u_1}{1 - q}$
## Limits of functions | 11
$\lim_{x \to x_0} x = x_0$, $\lim_{x \to x_0} c = c$
$\lim_{x \to +\infty} \frac{1}{x^k} = 0$, $\lim_{x \to -\infty} \frac{1}{x^k} = 0$ ($k$ a positive integer)
$\lim_{x \to +\infty} x^k = +\infty$; $\lim_{x \to -\infty} x^k = +\infty$ ($k$ even), $-\infty$ ($k$ odd)
$\lim_{x \to 0^+} \frac{1}{x} = +\infty$, $\lim_{x \to 0^-} \frac{1}{x} = -\infty$
A function $f$ defined on an interval $(a; b)$ containing $x_0$ is continuous at $x_0$ if $\lim_{x \to x_0} f(x) = f(x_0)$.
> Form $\frac{0}{0}$: factor or multiply by the conjugate, then simplify. The two limits of $\frac{1}{x}$ as $x \to 0^\pm$ follow from the quotient rule for limits.

# Exponents and logarithms | 11
## Powers | 11
$a^m \cdot a^n = a^{m+n}$, $\frac{a^m}{a^n} = a^{m-n}$, $(a^m)^n = a^{mn}$, $(ab)^n = a^n b^n$, $a^{-n} = \frac{1}{a^n}$
> For integer exponents: $a \ne 0$, $b \ne 0$. For rational and real exponents: $a > 0$, $b > 0$.
$a^{\frac{m}{n}} = \sqrt[n]{a^m} \; (a > 0)$
## Logarithms | 11
$\log_a b = \alpha \Leftrightarrow a^\alpha = b \; (0 < a \ne 1, b > 0)$
$\log_a 1 = 0$, $\log_a a = 1$, $a^{\log_a b} = b$, $\log_a a^\alpha = \alpha$
$\log_a(bc) = \log_a b + \log_a c$, $\log_a\frac{b}{c} = \log_a b - \log_a c$, $\log_a b^\alpha = \alpha\log_a b$, $\log_{a^\alpha} b = \frac{1}{\alpha}\log_a b$
Change of base ($0 < a \ne 1$, $0 < c \ne 1$, $b > 0$): $\log_a b = \frac{\log_c b}{\log_c a}$; for $0 < b \ne 1$: $\log_a b = \frac{1}{\log_b a}$
> The common logarithm is written $\log b$ (or $\lg b$), the natural logarithm $\ln b = \log_e b$, $e \approx 2{,}7183$.
## Exponential and logarithmic functions | 11
$y = a^x$: domain $\mathbb{R}$, range $(0;+\infty)$; increasing if $a > 1$, decreasing if $0 < a < 1$.
$y = \log_a x$: domain $(0;+\infty)$, range $\mathbb{R}$; increasing if $a > 1$, decreasing if $0 < a < 1$.
## Exponential and logarithmic equations and inequalities | 11
$a^x = b \; (0 < a \ne 1)$: if $b > 0$ then $x = \log_a b$; if $b \le 0$ there is no solution.
$\log_a x = b \; (0 < a \ne 1) \Leftrightarrow x = a^b$
$a > 1$: $a^{f(x)} > a^{g(x)} \Leftrightarrow f(x) > g(x)$; $0 < a < 1$: reverse the inequality.
$a > 1$: $\log_a u > \log_a v \Leftrightarrow u > v > 0$; $0 < a < 1$: $\log_a u > \log_a v \Leftrightarrow 0 < u < v$
## Compound interest and growth | 11
Compound interest: $A = P(1 + r)^n$
> $P$ is the principal, $r$ the interest rate per period, $n$ the number of periods.
Continuous compounding, exponential growth: $A = Pe^{rt}$
> In this formula $r$ is the annual interest rate and $t$ the number of years (Vietnamese textbook Math 11, Vol. 2, p. 13).

# Derivatives | 11
## Definition and meaning | 11
$f'(x_0) = \lim_{x \to x_0} \frac{f(x) - f(x_0)}{x - x_0}$
Tangent line at $M(x_0; y_0)$, $y_0 = f(x_0)$: $y - y_0 = f'(x_0)(x - x_0)$
Instantaneous velocity $v(t) = s'(t)$, acceleration $a(t) = v'(t) = s''(t)$
## Table of derivatives | 11
$(c)' = 0$, $(x^n)' = nx^{n-1} \; (n \in \mathbb{N}^*)$, $\left(\frac{1}{x}\right)' = -\frac{1}{x^2}$, $(\sqrt{x})' = \frac{1}{2\sqrt{x}}$
$(\sin x)' = \cos x$, $(\cos x)' = -\sin x$, $(\tan x)' = \frac{1}{\cos^2 x}$, $(\cot x)' = -\frac{1}{\sin^2 x}$
$(e^x)' = e^x$, $(a^x)' = a^x\ln a$, $(\ln x)' = \frac{1}{x}$, $(\log_a x)' = \frac{1}{x\ln a}$
> Special limits: $\lim_{x \to 0} (1 + x)^{\frac{1}{x}} = e$, $\lim_{x \to 0} \frac{\ln(1 + x)}{x} = 1$, $\lim_{x \to 0} \frac{e^x - 1}{x} = 1$.
## Differentiation rules | 11
$(u \pm v)' = u' \pm v'$, $(uv)' = u'v + uv'$, $(ku)' = ku'$
$\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}$
Composite functions: $(u^n)' = nu^{n-1}u'$, $\left(\frac{1}{u}\right)' = -\frac{u'}{u^2}$, $(\sqrt{u})' = \frac{u'}{2\sqrt{u}}$
$(\sin u)' = u'\cos u$, $(\cos u)' = -u'\sin u$, $(\tan u)' = \frac{u'}{\cos^2 u}$, $(\cot u)' = -\frac{u'}{\sin^2 u}$
$(e^u)' = u'e^u$, $(a^u)' = u'a^u\ln a$, $(\ln u)' = \frac{u'}{u}$, $(\log_a u)' = \frac{u'}{u\ln a}$

# Applications of derivatives | 12
## Monotonicity and extrema | 12
If $f'(x) \ge 0$ (or $\le 0$) on $K$ and $f'(x) = 0$ at only finitely many points, then $f$ is increasing (decreasing) on $K$.
$f$ continuous on $(a; b)$ containing $x_0$, differentiable on $(a; x_0)$ and $(x_0; b)$: if $f'$ changes sign from $+$ to $-$ through $x_0$, then $x_0$ is a local maximum point; from $-$ to $+$, a local minimum point.
## Maximum and minimum on a closed interval | 12
$f$ continuous on $[a;b]$: find the points $x_i \in (a;b)$ where $f'(x_i)$ is 0 or undefined; compare $f(a)$, $f(b)$, $f(x_i)$.
## Asymptotes | 12
Horizontal asymptote $y = y_0$: $\lim_{x \to +\infty} f(x) = y_0$ or $\lim_{x \to -\infty} f(x) = y_0$
Vertical asymptote $x = x_0$: $\lim_{x \to x_0^+} f(x) = \pm\infty$ or $\lim_{x \to x_0^-} f(x) = \pm\infty$
Oblique asymptote $y = ax + b \; (a \ne 0)$: $\lim [f(x) - (ax + b)] = 0$ as $x \to +\infty$ or $x \to -\infty$; compute $a = \lim \frac{f(x)}{x}$, $b = \lim [f(x) - ax]$
> If $a = 0$, it is a horizontal asymptote.
Function $y = \frac{ax + b}{cx + d}$ ($c \ne 0$, $ad - bc \ne 0$): vertical asymptote $x = -\frac{d}{c}$, horizontal asymptote $y = \frac{a}{c}$
> The line above follows from the definition; the textbook studies this function through examples (Vietnamese textbook Math 12, Vol. 1, pp. 28-29).

# Antiderivatives and integrals | 12
## Table of antiderivatives | 12
$\int x^\alpha dx = \frac{x^{\alpha+1}}{\alpha+1} + C \; (\alpha \ne -1)$, $\int \frac{1}{x} dx = \ln|x| + C$
$\int e^x dx = e^x + C$, $\int a^x dx = \frac{a^x}{\ln a} + C \; (0 < a \ne 1)$
$\int \sin x\, dx = -\cos x + C$, $\int \cos x\, dx = \sin x + C$
$\int \frac{1}{\cos^2 x} dx = \tan x + C$, $\int \frac{1}{\sin^2 x} dx = -\cot x + C$
## Properties of antiderivatives and integrals | 12
$\int kf(x)dx = k\int f(x)dx \; (k \ne 0)$, $\int [f(x) \pm g(x)]dx = \int f(x)dx \pm \int g(x)dx$
Definition of the definite integral ($F$ is an antiderivative of $f$): $\int_a^b f(x)dx = F(b) - F(a)$
$\int_a^a f(x)dx = 0$, $\int_a^b f(x)dx = -\int_b^a f(x)dx$
$\int_a^b f(x)dx = \int_a^c f(x)dx + \int_c^b f(x)dx \; (a < c < b)$
> The formula $F(b) - F(a)$ is usually called the Newton - Leibniz formula; the Math 12 textbook uses it as the definition of the integral (Vol. 2, p. 14).
## Area of a plane region | 12
$f$ continuous on $[a;b]$: $S = \int_a^b |f(x)| dx$
Between two graphs ($f$, $g$ continuous on $[a;b]$): $S = \int_a^b |f(x) - g(x)| dx$
> If $f(x) - g(x)$ does not change sign on $[a;b]$, then $\int_a^b |f(x) - g(x)| dx = \left|\int_a^b [f(x) - g(x)] dx\right|$.
## Volume | 12
Solid with cross-sectional area $S(x)$: $V = \int_a^b S(x) dx$
Solid of revolution about $Ox$ ($f$ continuous and non-negative on $[a;b]$): $V = \pi\int_a^b f^2(x) dx$
## Distance from velocity | 12
$s = \int_a^b v(t) dt$ (when $v(t) \ge 0$)
> Follows from the meaning of the integral and $v(t) = s'(t)$; the textbook illustrates it with examples (Vietnamese textbook Math 12, Vol. 2, pp. 7, 16).

# Solid geometry | 11
## Volume of pyramids and prisms | 11
Pyramid: $V = \frac{1}{3}Sh$; prism: $V = Sh$
Regular frustum: $V = \frac{1}{3}h(S + S' + \sqrt{SS'})$ ($S$ larger base, $S'$ smaller base)
> Review (not stated separately in the Math 11 textbook): rectangular box $V = abc$, cube $V = a^3$.
## Angles and distances | 11
Angle between line $a$ and plane $(P)$: if $a \perp (P)$ it equals $90^\circ$; otherwise it is the angle between $a$ and its projection $a'$ onto $(P)$; this angle ranges from $0^\circ$ to $90^\circ$.
A line is perpendicular to a plane if it is perpendicular to two intersecting lines in that plane.
Three perpendiculars theorem: $a$ not perpendicular to $(P)$, $a'$ the projection of $a$ onto $(P)$, $b \subset (P)$; $b \perp a \Leftrightarrow b \perp a'$.
The distance from a point $M$ to a plane $(P)$ is $MH$, where $H$ is the projection of $M$ onto $(P)$.
The distance between two skew lines is the length of their common perpendicular segment.
> Dihedral angles and distances in space: Vietnamese textbook Math 11, Vol. 2, Lesson 25 (p. 44), Lesson 26 (p. 54).
## Solids of revolution |
Cylinder: $S_{xq} = 2\pi rh$, $V = \pi r^2 h$
Cone: $S_{xq} = \pi rl$, $V = \frac{1}{3}\pi r^2 h$, $l^2 = r^2 + h^2$
Sphere: $S = 4\pi R^2$, $V = \frac{4}{3}\pi R^3$
> Lower-secondary content (review). Vietnamese textbook Math 12 only re-derives the volumes of the sphere and cone by integration (Vol. 2, p. 25).

# Coordinates in space | 12
## Vectors and coordinates in space | 12
$\vec{a} = (a_1;a_2;a_3)$, $\vec{b} = (b_1;b_2;b_3)$: $\vec{a} \cdot \vec{b} = a_1b_1 + a_2b_2 + a_3b_3$; $\vec{a} \perp \vec{b} \Leftrightarrow a_1b_1 + a_2b_2 + a_3b_3 = 0$
$|\vec{a}| = \sqrt{a_1^2 + a_2^2 + a_3^2}$, $AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2 + (z_B - z_A)^2}$
If $\vec{a}, \vec{b} \ne \vec{0}$: $\cos(\vec{a}, \vec{b}) = \frac{\vec{a} \cdot \vec{b}}{|\vec{a}| \cdot |\vec{b}|}$
Midpoint $I\left(\frac{x_A + x_B}{2}; \frac{y_A + y_B}{2}; \frac{z_A + z_B}{2}\right)$, centroid $G\left(\frac{x_A + x_B + x_C}{3}; \frac{y_A + y_B + y_C}{3}; \frac{z_A + z_B + z_C}{3}\right)$
## Cross product | 12
$[\vec{a}, \vec{b}] = (a_2b_3 - a_3b_2; \; a_3b_1 - a_1b_3; \; a_1b_2 - a_2b_1)$
$[\vec{a}, \vec{b}]$ is perpendicular to both $\vec{a}$ and $\vec{b}$; $[\vec{a}, \vec{b}] = \vec{0}$ if and only if $\vec{a}$, $\vec{b}$ are collinear.
A plane with a pair of direction vectors $\vec{a}$, $\vec{b}$ has normal vector $\vec{n} = [\vec{a}, \vec{b}]$; through three points $A, B, C$: $\vec{n} = [\overrightarrow{AB}, \overrightarrow{AC}]$.
> Vietnamese textbook Math 12, Vol. 2, Lesson 14 (pp. 30-31, 34).
## Equation of a plane | 12
Through $M(x_0;y_0;z_0)$ with normal $\vec{n} = (A;B;C) \ne \vec{0}$: $A(x - x_0) + B(y - y_0) + C(z - z_0) = 0$
General form: $Ax + By + Cz + D = 0$ ($A$, $B$, $C$ not all zero)
Intercept form (through $(a;0;0)$, $(0;b;0)$, $(0;0;c)$, $a, b, c \ne 0$): $\frac{x}{a} + \frac{y}{b} + \frac{z}{c} = 1$
Perpendicular planes: $AA' + BB' + CC' = 0$
Distance: $d(M,(P)) = \frac{|Ax_0 + By_0 + Cz_0 + D|}{\sqrt{A^2 + B^2 + C^2}}$
## Equation of a line | 12
Parametric: $\begin{cases} x = x_0 + at \\ y = y_0 + bt \\ z = z_0 + ct \end{cases}$ $(t \in \mathbb{R})$, direction vector $\vec{u} = (a;b;c) \ne \vec{0}$
Symmetric form: $\frac{x - x_0}{a} = \frac{y - y_0}{b} = \frac{z - z_0}{c}$ ($a, b, c$ nonzero)
## Angles in space | 12
Between two lines: $\cos(\Delta, \Delta') = |\cos(\vec{u}, \vec{u'})| = \frac{|\vec{u} \cdot \vec{u'}|}{|\vec{u}| \cdot |\vec{u'}|}$
Between a line and a plane: $\sin(\Delta, (P)) = \frac{|\vec{u} \cdot \vec{n}|}{|\vec{u}| \cdot |\vec{n}|}$
Between two planes: $\cos((P), (Q)) = \frac{|\vec{n_1} \cdot \vec{n_2}|}{|\vec{n_1}| \cdot |\vec{n_2}|}$
## Sphere | 12
Center $I(a;b;c)$, radius $R$: $(x - a)^2 + (y - b)^2 + (z - c)^2 = R^2$
$x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$ with $a^2 + b^2 + c^2 - d > 0$: $R = \sqrt{a^2 + b^2 + c^2 - d}$
Point $M$: if $IM < R$ it lies inside the sphere, if $IM = R$ on it, if $IM > R$ outside.
`;
CN_I18N.en.ly=String.raw`
# Kinematics | 10
## Speed, velocity | 10
Average speed: $v = \frac{s}{t}$; average velocity: $\vec{v} = \frac{\vec{d}}{t}$
Addition of velocities: $\vec{v}_{1,3} = \vec{v}_{1,2} + \vec{v}_{2,3}$
> $s$ distance, $d$ displacement; unit m/s. Unit conversion: 1 m/s = 3.6 km/h (beyond the textbook). Vietnamese textbook Physics 10, Lesson 5, pp. 26-29.
## Uniformly accelerated linear motion | 10
$a = \frac{v_t - v_0}{t - t_0}$
$v_t = v_0 + at$
$d = v_0 t + \frac{1}{2}at^2$
$v_t^2 - v_0^2 = 2ad$
> Vietnamese textbook Physics 10, Lesson 8 p. 38, Lesson 9 pp. 42-43.
## Free fall | 10
$v_t = gt$, $s = \frac{1}{2}gt^2$, $v_t^2 = 2gs$
> Textbook: "usually take $g = 9{,}8 \text{ m/s}^2$"; exercises may use $10 \text{ m/s}^2$ (Physics 10, Lesson 10, p. 46).
## Horizontal projectile | 10
$x = v_0 t$, $y = \frac{1}{2}gt^2$
Time of fall $t = \sqrt{\frac{2H}{g}}$, horizontal range $L = v_0\sqrt{\frac{2H}{g}}$ ($H$ is the launch height)
## Oblique projectile | 10
$v_{0x} = v_0\cos\alpha$, $v_{0y} = v_0\sin\alpha$
Maximum height $H = \frac{v_0^2\sin^2\alpha}{2g}$, range $L = \frac{v_0^2\sin 2\alpha}{g}$ (launched from ground level)
> Condition: air resistance is negligible (Physics 10, Lesson 12, pp. 52-53).

# Dynamics | 10
## Newton's three laws | 10
First law: $\vec{F}_{hl} = \vec{0} \Rightarrow \vec{v}$ is constant.
Second law: $\vec{a} = \frac{\vec{F}}{m}$, or $\vec{F} = m\vec{a}$
Third law: $\vec{F}_{AB} = -\vec{F}_{BA}$
## Weight, friction | 10
Weight $P = mg$
Kinetic friction $F_{ms} = \mu N$ ($N$ is the normal force)
On a horizontal surface: $N = mg$; on an incline of angle $\alpha$: $N = mg\cos\alpha$
## Density, pressure | 10
$\rho = \frac{m}{V}$, $p = \frac{F_N}{S}$
Liquid pressure: $p = p_a + \rho gh$, difference $\Delta p = \rho g\Delta h$
> Archimedes' buoyant force $F_A = \rho gV$: review from grade 8; Vietnamese textbook Physics 10 does not state the formula (p. 134).
## Moment of force, equilibrium | 10
$M = Fd$
Moment rule: $\sum M_{\text{clockwise}} = \sum M_{\text{counterclockwise}}$ (with a chosen positive direction, $\sum M = 0$)
Couple: $M = F(d_1 + d_2) = Fd$ ($d$ is the distance between the two lines of action)
Equilibrium conditions: $\vec{F}_{hl} = \vec{0}$ and the net moment is zero.

# Energy, work, power | 10
## Work, power, efficiency | 10
$A = Fs\cos\alpha$
Power: $𝒫 = \frac{A}{t} = Fv$; instantaneous power $𝒫_t = Fv_t$
$H = \frac{W_{ci}}{W_{tp}} \cdot 100\% = \frac{𝒫_{ci}}{𝒫_{tp}} \cdot 100\%$
> Vietnamese textbook Physics 10, Lesson 24 pp. 97-98, Lesson 27 pp. 107-108.
## Kinetic energy, potential energy, mechanical energy | 10
$W_d = \frac{1}{2}mv^2$, $W_t = mgh$
$W = W_d + W_t$; if only gravity (a conservative force) does work, $W$ is conserved.
Work-energy theorem: $A_{AB} = W_{dB} - W_{dA}$

# Momentum | 10
## Momentum, impulse | 10
$\vec{p} = m\vec{v}$
$\vec{F}\Delta t = \Delta\vec{p}$
## Conservation of momentum | 10
Isolated system: $\vec{p} = \vec{p}_1 + \vec{p}_2$ is constant, $m_1\vec{v}_1 + m_2\vec{v}_2 = m_1\vec{v}_1' + m_2\vec{v}_2'$
Perfectly inelastic collision: $m_1\vec{v}_1 + m_2\vec{v}_2 = (m_1 + m_2)\vec{v}$
> The perfectly inelastic collision formula follows from conservation of momentum; the textbook only presents it through an experiment (p. 114). Elastic collision: both momentum and kinetic energy are conserved.

# Circular motion | 10
## Uniform circular motion | 10
$\omega = \frac{\theta}{t} = \frac{2\pi}{T} = 2\pi f$, $T = \frac{1}{f}$, $v = \omega r$
Centripetal acceleration $a_{ht} = \frac{v^2}{r} = \omega^2 r$
Centripetal force $F_{ht} = ma_{ht} = \frac{mv^2}{r} = m\omega^2 r$

# Deformation of solids | 10
## Elastic force, Hooke's law | 10
$F_{dh} = k|\Delta l|$
> $k$ stiffness (N/m), $\Delta l$ deformation (m). Vietnamese textbook Physics 10, Lesson 33, pp. 129-130.
## Deformation of solids | 10
Tensile deformation, compressive deformation; elastic limit; spring constant.
> Stress and Young's modulus are not in Vietnamese textbook Physics 10 (covered in the elective topics).

# Oscillations | 11
## Simple harmonic motion | 11
$x = A\cos(\omega t + \varphi)$
$v = -\omega A\sin(\omega t + \varphi)$, $v_{max} = \omega A$
$a = -\omega^2 x$, $a_{max} = \omega^2 A$
$T = \frac{2\pi}{\omega}$, $f = \frac{1}{T}$
Relation between $v$ and $x$: $v = \pm\omega\sqrt{A^2 - x^2}$
> The form $A^2 = x^2 + \frac{v^2}{\omega^2}$ is an equivalent rearrangement.
## Energy of oscillation | 11
$W = W_d + W_t = \frac{1}{2}m\omega^2 A^2$
$W_t = \frac{1}{2}m\omega^2 x^2$, $W_d = \frac{1}{2}mv^2$
## Spring pendulum, simple pendulum | 11
Spring pendulum: $\omega = \sqrt{\frac{k}{m}}$, $T = 2\pi\sqrt{\frac{m}{k}}$
Simple pendulum ($\alpha \le 10^\circ$): $\omega = \sqrt{\frac{g}{l}}$, $T = 2\pi\sqrt{\frac{l}{g}}$

# Waves | 11
## Wavelength, wave speed | 11
$\lambda = vT = \frac{v}{f}$
Wave intensity: $I = \frac{E}{S\Delta t}$ (W/m²)
> Phase difference $\Delta\varphi = \frac{2\pi d}{\lambda}$: beyond the textbook; the textbook only gives the example of a point $\frac{\lambda}{4}$ away lagging in phase by $\frac{\pi}{2}$ (p. 33).
## Wave interference | 11
Maxima: $d_2 - d_1 = k\lambda$; minima: $d_2 - d_1 = \left(k + \frac{1}{2}\right)\lambda$ (two in-phase sources, $k = 0, \pm 1, \pm 2, \ldots$)
Young's double-slit interference: fringe spacing $i = \frac{\lambda D}{a}$, $\lambda = \frac{ia}{D}$
Bright fringes $x_s = ki$; dark fringes $x_t = \left(k + \frac{1}{2}\right)\frac{\lambda D}{a}$
## Standing waves | 11
Both ends fixed: $L = n\frac{\lambda}{2}$ ($n = 1, 2, 3, \ldots$)
One end fixed, one end free: $L = (2n + 1)\frac{\lambda}{4}$ ($n = 0, 1, 2, \ldots$)
## Electromagnetic waves | 11
$c = \lambda f \approx 3 \cdot 10^8 \text{ m/s}$ (in vacuum)

# Electric field | 11
## Coulomb's law | 11
$F = k\frac{|q_1q_2|}{r^2} = \frac{|q_1q_2|}{4\pi\varepsilon_0 r^2}$ (in vacuum)
$k = \frac{1}{4\pi\varepsilon_0} = 9 \cdot 10^9 \text{ N·m}^2/\text{C}^2$, $\varepsilon_0 = 8{,}85 \cdot 10^{-12} \text{ C}^2/(\text{N·m}^2)$
> In a dielectric: also divide by the dielectric constant $\varepsilon$ ("Did you know" box, Physics 11, p. 63).
## Electric field strength | 11
$\vec{E} = \frac{\vec{F}}{q}$; point charge: $E = \frac{|Q|}{4\pi\varepsilon_0 r^2} = k\frac{|Q|}{r^2}$ (vacuum or air)
Uniform electric field: $E = \frac{U_{MN}}{d_{MN}}$
Superposition principle: $\vec{E} = \vec{E}_1 + \vec{E}_2 + \cdots$
## Electric potential, potential difference | 11
Electric potential energy in a uniform field: $W_M = qEd$; $W_M = A_{M\infty}$
$V_M = \frac{W_M}{q}$, $U_{MN} = V_M - V_N$
Work done by the electric force: $A_{MN} = qU_{MN} = q(V_M - V_N)$
## Capacitors | 11
$C = \frac{Q}{U}$
In series: $\frac{1}{C} = \frac{1}{C_1} + \frac{1}{C_2} + \cdots$, $Q = Q_1 = Q_2$, $U = U_1 + U_2$
In parallel: $C = C_1 + C_2 + \cdots$, $U = U_1 = U_2$, $Q = Q_1 + Q_2$
Energy: $W = \frac{1}{2}CU^2 = \frac{Q^2}{2C}$

# Electric current, circuits | 11
## Electric current | 11
$I = \frac{\Delta q}{\Delta t}$, $I = Snve$
## Resistance, Ohm's law | 11
$I = \frac{U}{R}$
Temperature dependence of resistivity: $\rho = \rho_0[1 + \alpha(t - t_0)]$ ("Did you know" box, p. 98)
> $R = \rho\frac{l}{S}$: review; not in Vietnamese textbook Physics 11.
## Combining resistors | 11
Series: $R = R_1 + R_2 + \cdots$, same $I$, $U = U_1 + U_2$
Parallel: $\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2} + \cdots$, same $U$, $I = I_1 + I_2$
> Review: Vietnamese textbook Physics 11 does not state the formulas, only uses them in exercises (pp. 105, 109).
## Power sources | 11
Electromotive force $ℰ = \frac{A}{q}$
$U = ℰ - Ir$, $I = \frac{ℰ}{R + r}$
> Physics 11, Lesson 24, pp. 103-105. The symbol ℰ avoids confusion with electric field strength $E$.
## Electrical energy, electrical power | 11
$A = qU = UIt$, $𝒫 = UI = I^2R = \frac{U^2}{R}$
Heat (Joule - Lenz): $Q = RI^2t$
Energy of the source: $A_{ng} = ℰIt$, power of the source $𝒫_{ng} = ℰI$
> 1 kW·h = $3{,}6 \cdot 10^6$ J (p. 107).

# Thermal physics | 12
## Temperature scales | 12
$T(\text{K}) = t(^\circ\text{C}) + 273$
> The textbook uses 273; the exact value 273.15 is beyond the textbook.
## First law of thermodynamics | 12
$\Delta U = A + Q$
> $A > 0$: work is done on the system; $Q > 0$: the system receives heat.
## Heat | 12
$Q = mc\Delta T$
Melting: $Q = \lambda m$; vaporization: $Q = Lm$
> $c$ specific heat capacity (J/kg·K), $\lambda$ specific latent heat of fusion (J/kg), $L$ specific latent heat of vaporization (J/kg).

# Ideal gas | 12
## Gas laws | 12
Boyle (T constant): $pV = \text{constant}$, $p_1V_1 = p_2V_2$
Charles (p constant): $\frac{V}{T} = \text{constant}$
Isochoric (derived from the equation of state): $\frac{p}{T} = \text{constant}$
## Equation of state | 12
$\frac{pV}{T} = \text{constant}$, $\frac{p_1V_1}{T_1} = \frac{p_2V_2}{T_2}$
Clapeyron: $pV = nRT$, $n = \frac{m}{M}$, $R = 8{,}31 \text{ J/(mol·K)}$
## Kinetic molecular model | 12
$p = \frac{1}{3}\mu m\overline{v^2} = \frac{2}{3}\mu\overline{E}_{\text{k}}$ ($\mu$ is the number density of molecules)
Average kinetic energy of a molecule: $\overline{E}_{\text{k}} = \frac{3}{2}kT$, $k = \frac{R}{N_A} = 1{,}38 \cdot 10^{-23} \text{ J/K}$

# Magnetic field | 12
## Magnetic force, magnetic flux density | 12
Magnetic force on a wire: $F = BIL\sin\alpha$
$B = \frac{F}{IL\sin\alpha}$ (unit tesla, T)
> Lorentz force $f = |q|vB\sin\alpha$: beyond Vietnamese textbook Physics 12.
## Magnetic flux, electromagnetic induction | 12
$\Phi = BS\cos\alpha$ (unit Wb)
Faraday's law: $e_c = -\frac{\Delta\Phi}{\Delta t}$; coil of $N$ turns: $e_c = -N\frac{\Delta\Phi}{\Delta t}$
> Lenz's law: the induced current flows in a direction that opposes the change in magnetic flux producing it.
## Alternating current | 12
$i = I_0\cos(\omega t + \varphi_i)$, $u = U_0\cos(\omega t + \varphi_u)$
RMS values: $I = \frac{I_0}{\sqrt{2}}$, $U = \frac{U_0}{\sqrt{2}}$
Ideal transformer: $\frac{U_1}{U_2} = \frac{N_1}{N_2}$

# Nuclear physics | 12
## Structure of the nucleus | 12
Nucleus $^{A}_{Z}X$: $Z$ protons, $N = A - Z$ neutrons.
Approximate radius: $R \approx 1{,}2 \cdot 10^{-15} A^{1/3}$ m (better for $A > 12$)
## Binding energy | 12
Einstein's relation: $E = mc^2$
Mass defect: $\Delta m = Zm_p + (A - Z)m_n - m_X$
$E_{lk} = \Delta m c^2$, binding energy per nucleon $E_{lkr} = \frac{E_{lk}}{A}$
> 1 amu $\approx 1{,}66054 \cdot 10^{-27}$ kg (textbook). 1 amu $\approx 931{,}5 \text{ MeV}/c^2$ and 1 MeV $= 1{,}6 \cdot 10^{-13}$ J: not given in the textbook (p. 100 leaves students to look them up).
## Radioactivity | 12
$N_t = N_0 \cdot 2^{-\frac{t}{T}} = N_0e^{-\lambda t}$
$\lambda = \frac{\ln 2}{T}$
Activity: $H_t = \lambda N_t = H_0e^{-\lambda t}$ (unit Bq = 1 decay/s; 1 Ci = $3{,}7 \cdot 10^{10}$ Bq)
Effective dose $D_{hd} = DW$, unit Sv
## Energy of nuclear reactions | 12
Conservation of mass number and charge: $A_1 + A_2 = A_3 + A_4$, $Z_1 + Z_2 = Z_3 + Z_4$
> $E = (m_{\text{before}} - m_{\text{after}})c^2$, $E > 0$ means energy is released: beyond the textbook; the textbook only gives examples of fission about 200 MeV, fusion about 4 MeV.

# Physical constants |
## Common constants |
Free-fall acceleration: $g \approx 9{,}8 \text{ m/s}^2$
Speed of light: $c = 3 \cdot 10^8$ m/s (exact $299\,792\,458$ m/s)
Elementary charge: $e = 1{,}6 \cdot 10^{-19}$ C
Electron mass: $m_e = 9{,}1 \cdot 10^{-31}$ kg
Proton mass: $m_p = 1{,}6726 \cdot 10^{-27}$ kg $= 1{,}00728$ amu
Neutron mass: $m_n = 1{,}6749 \cdot 10^{-27}$ kg $= 1{,}00866$ amu
Coulomb constant: $k = 9 \cdot 10^9 \text{ N·m}^2/\text{C}^2$
Avogadro constant: $N_A = 6{,}02 \cdot 10^{23} \text{ mol}^{-1}$
Gas constant: $R = 8{,}31$ J/(mol·K); Boltzmann: $k = 1{,}38 \cdot 10^{-23}$ J/K
Planck constant: $h \approx 6{,}626 \cdot 10^{-34}$ J·s (beyond textbooks 10-12)
> The fx-580VN X and fx-880BTG calculators have built-in constants under CONST.
`;
CN_I18N.en.hoa=String.raw`
# Basic calculations |
## Amount of substance (moles) |
$n = \frac{m}{M}$, $n = \frac{N}{N_A}$, $N_A = 6{,}022 \cdot 10^{23} \text{ mol}^{-1}$
Gases at standard conditions (25 °C, 1 bar): molar volume 24.79 L/mol, $n = \frac{V}{24{,}79}$
> Standard conditions per Vietnamese textbook Chemistry 10 (p. 83): pressure 1 bar, 25 °C (298 K), solution concentration 1 mol/L. Dividing by 24.79, the older form $\frac{V}{22{,}4}$ (0 °C, 1 atm) and $pV = nRT$ ($R = 0{,}082$ L·atm/(mol·K) $= 8{,}314$ J/(mol·K)) are beyond the textbook (grades 10-12).
## Solution concentration |
$C\% = \frac{m_{ct}}{m_{dd}} \cdot 100\%$
$C_M = \frac{n}{V}$ (mol/L)
$C_M = \frac{10 \cdot D \cdot C\%}{M}$ ($D$ is density, g/mL)
$m_{dd} = D \cdot V$
> Review of grades 8-9; Vietnamese textbooks Chemistry 10-12 do not restate it.
## Relative density, yield |
$d_{A/B} = \frac{M_A}{M_B}$, $d_{A/kk} = \frac{M_A}{29}$
$H = \frac{\text{actual amount}}{\text{theoretical amount}} \cdot 100\%$
> Review of grades 8-9; Vietnamese textbooks Chemistry 10-12 do not restate it.
## Conservation laws |
Conservation of mass: $\sum m_{\text{before}} = \sum m_{\text{after}}$
Conservation of elements: the number of moles of atoms of each element stays constant.
Conservation of electrons (redox reactions): $\sum n_{e \text{ lost}} = \sum n_{e \text{ gained}}$
Conservation of charge (solutions): $\sum n_{\text{positive charge}} = \sum n_{\text{negative charge}}$
> Problem-solving methods, beyond the textbook (grades 10-12) (conservation of mass is grade 8 review).

# Atomic structure | 10
## Atomic composition | 10
Mass number $A = Z + N$; neutral atom: number of protons = number of electrons = $Z$.
Atomic symbol: $^{A}_{Z}X$
$m_p \approx m_n \approx 1$ amu, $m_e \approx 0{,}00055$ amu; 1 amu $= 1{,}661 \cdot 10^{-27}$ kg
## Average atomic mass | 10
$\bar{A} = \frac{X \cdot a + Y \cdot b}{100}$ ($X$, $Y$ are mass numbers; $a$, $b$ are isotope abundances in % of atoms)
## Electron configuration | 10
Energy order (up to Z = 20 per Vietnamese textbook Chemistry 10): 1s 2s 2p 3s 3p 4s 3d
Maximum electrons: subshell s: 2, p: 6, d: 10, f: 14; each shell $n$ has $n^2$ orbitals ($n \le 4$)
> The full order 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p and the maximum of $2n^2$ electrons in shell $n$: beyond the textbook. Exceptions Cr [Ar]3d⁵4s¹, Cu [Ar]3d¹⁰4s¹: Vietnamese textbook Chemistry 12, Lesson 27, p. 129.
## Periodic table | 10
Cell number = $Z$; period number = number of electron shells.
Group A: group number = number of outer-shell electrons (s- and p-block elements).
Across a period, as $Z$ increases: atomic radius decreases, electronegativity increases, metallic character decreases.
Down a group A: atomic radius increases, electronegativity decreases, metallic character increases.
## Chemical bonding | 10
Electronegativity difference $\Delta\chi$ (Pauling scale):
$0 \le \Delta\chi < 0{,}4$: nonpolar covalent; $0{,}4 \le \Delta\chi < 1{,}7$: polar covalent; $\Delta\chi \ge 1{,}7$: ionic bond.
> Classification thresholds per Vietnamese textbook Chemistry 10, Table 12.1 (p. 59); exceptions exist, e.g. HF, MnI₂.

# Redox reactions | 10
## Oxidation number | 10
Elements: 0; H usually $+1$; O usually $-2$.
Group IA metals: $+1$; IIA: $+2$; Al: $+3$; the sum of oxidation numbers is 0 in a molecule and equals the ion charge in an ion.
> Exceptions: metal hydrides (H $-1$), peroxides (O $-1$), OF₂ (O $+2$): beyond the textbook.
## Balancing by the electron-transfer method | 10
1. Determine oxidation numbers; identify the reducing agent and the oxidizing agent.
2. Write the oxidation half (electrons lost) and the reduction half (electrons gained).
3. Multiply so that total electrons lost equal total electrons gained.
4. Insert coefficients, then balance the remaining elements.
> The reducing agent loses electrons (oxidation number increases), the oxidizing agent gains electrons (oxidation number decreases): "reducer gives, oxidizer takes".
## Redox reaction examples | 10
\ce{2KMnO4 + 16HCl(đặc) -> 2KCl + 2MnCl2 + 5Cl2 + 8H2O}
\ce{Fe2O3 + 3CO ->[t^o] 2Fe + 3CO2}
\ce{Cu + 2H2SO4(đặc) ->[t^o] CuSO4 + SO2 + 2H2O}
> Cu with dilute HNO₃ (forms NO) and concentrated HNO₃ (forms NO₂): beyond the textbook.

# Energy, reaction rate | 10
## Reaction enthalpy | 10
From enthalpies of formation: $\Delta_rH^\circ_{298} = \sum \Delta_fH^\circ_{298}(\text{products}) - \sum \Delta_fH^\circ_{298}(\text{reactants})$
From bond energies (gases): $\Delta_rH^\circ_{298} = \sum E_b(\text{reactants}) - \sum E_b(\text{products})$
Thermochemical equation, e.g.: \ce{N2 + O2 <=> 2NO}, $\Delta_rH^\circ_{298} = +180{,}6$ kJ
> $\Delta_rH < 0$: exothermic reaction; $\Delta_rH > 0$: endothermic. Stable elements have $\Delta_fH^\circ_{298} = 0$.
## Reaction rate | 10
Reaction $aA + bB \to cC + dD$: $\bar{v} = -\frac{1}{a} \cdot \frac{\Delta C_A}{\Delta t} = \frac{1}{d} \cdot \frac{\Delta C_D}{\Delta t}$
Law of mass action (elementary reactions): $v = k \cdot C_A^a \cdot C_B^b$
Van't Hoff rule: $\frac{v_{T+10}}{v_T} = \gamma$ ($\gamma$ is the temperature coefficient, 2 to 4)
> Extended form $\frac{v_{T_2}}{v_{T_1}} = \gamma^{\frac{T_2 - T_1}{10}}$: beyond the textbook.

# Halogens | 10
## Properties of halogens | 10
\ce{Cl2 + H2 ->[as hoặc t^o] 2HCl}
\ce{2Fe + 3Cl2 ->[t^o] 2FeCl3}
\ce{Cl2 + 2NaOH -> NaCl + NaClO + H2O}
\ce{Cl2 + 2NaBr -> 2NaCl + Br2}
Oxidizing power decreases: F₂ > Cl₂ > Br₂ > I₂
## Preparation of chlorine | 10
\ce{MnO2 + 4HCl(đặc) ->[t^o] MnCl2 + Cl2 + 2H2O}
\ce{2KMnO4 + 16HCl(đặc) -> 2KCl + 2MnCl2 + 5Cl2 + 8H2O}
Industrial: \ce{2NaCl + 2H2O ->[đpdd, có màng ngăn] 2NaOH + H2 + Cl2}
## Hydrogen halides, halide ions | 10
Test: \ce{AgNO3 + NaCl -> AgCl v + NaNO3} (white precipitate)
Acid strength: HF < HCl < HBr < HI
> AgBr pale yellow, AgI yellow, AgF soluble: not stated in the textbook text.

# Chemical equilibrium, pH | 11
## Equilibrium constant | 11
$aA + bB \rightleftharpoons cC + dD$: $K_C = \frac{[C]^c[D]^d}{[A]^a[B]^b}$
> Concentrations of solids do not appear in the $K_C$ expression (Chemistry 11, p. 10).
Le Chatelier's principle: the equilibrium shifts in the direction that counteracts the external change.
## pH | 11
$pH = -\lg[H^+]$, $[H^+] = 10^{-pH}$
$K_w = [H^+][OH^-] = 10^{-14}$ (25 °C, "Did you know?" box)
$pH < 7$: acidic; $pH = 7$: neutral; $pH > 7$: basic.
> $pOH$, $pH + pOH = 14$: beyond the textbook.
## Brønsted - Lowry theory | 11
An acid is a proton (H⁺) donor; a base is a proton acceptor.
\ce{NH3 + H2O <=> NH4^+ + OH^-}
\ce{CH3COOH + H2O <=> CH3COO^- + H3O^+}

# Nitrogen, sulfur | 11
## Nitrogen and its compounds | 11
\ce{N2 + 3H2 <=>[t^o, xt, p] 2NH3}
\ce{N2 + O2 <=>[t^o] 2NO}
\ce{4NH3 + 5O2 ->[t^o, Pt] 4NO + 6H2O}
\ce{NH4Cl + NaOH ->[t^o] NaCl + NH3 + H2O}
## Sulfur and its compounds | 11
\ce{S + O2 ->[t^o] SO2}
\ce{2SO2 + O2 <=>[t^o, V2O5] 2SO3} (about 450 °C, 1-2 bar)
SO₃ is absorbed in concentrated H₂SO₄: \ce{H2SO4 + nSO3 -> H2SO4.nSO3} (oleum); diluting oleum with water gives H₂SO₄
\ce{Cu + 2H2SO4 -> CuSO4 + SO2 + 2H2O} (concentrated, hot H₂SO₄)
Sulfate test: \ce{BaCl2 + Na2SO4 -> BaSO4 v + 2NaCl}

# General organic chemistry | 11
## Molecular formula | 11
Empirical formula: $x : y : z = \frac{\%C}{12{,}0} : \frac{\%H}{1{,}0} : \frac{\%O}{16{,}0} = p : q : r$
Molecular formula $C_xH_yO_z = (C_pH_qO_r)_n$; molecular mass taken from the molecular ion peak $M^+$ of the mass spectrum
> Degree of unsaturation $k = \frac{2x + 2 + t - y - u}{2}$ (of $C_xH_yO_zN_tX_u$) and $\%C = \frac{12x}{M} \cdot 100\%$: beyond the textbook.
## Elemental analysis | 11
$n_C = n_{CO_2}$, $n_H = 2n_{H_2O}$, $m_O = m_{\text{organic}} - m_C - m_H - m_N$
> Calculation from combustion products: beyond the textbook; the textbook derives formulas from element mass percentages (Chemistry 11, pp. 70-72).
## Hydrocarbons | 11
Alkane $C_nH_{2n+2}$, alkene $C_nH_{2n} \; (n \ge 2)$, alkyne $C_nH_{2n-2} \; (n \ge 2)$, arene (benzene series) $C_nH_{2n-6} \; (n \ge 6)$
\ce{CH4 + 2O2 ->[t^o] CO2 + 2H2O}
\ce{CH4 + Cl2 ->[as] CH3Cl + HCl}
\ce{CH2=CH2 + Br2 -> CH2Br-CH2Br}
\ce{CH2=CH2 + H2O ->[H3PO4, t^o] CH3CH2OH}
## Alcohols, phenol | 11
Saturated, monohydric, acyclic alcohols: $C_nH_{2n+1}OH \; (n \ge 1)$
\ce{2C2H5OH + 2Na -> 2C2H5ONa + H2}
\ce{C2H5OH ->[H2SO4 đặc, 180 °C] CH2=CH2 + H2O}
Combustion: $C_nH_{2n+1}OH + \frac{3n}{2}O_2 \to nCO_2 + (n + 1)H_2O$
\ce{C6H5OH + NaOH -> C6H5ONa + H2O}
> At 140 °C, ethanol dehydrates to form an ether. Glycerol dissolves Cu(OH)₂ giving a deep blue solution (test for polyols with adjacent OH groups).
## Aldehydes, carboxylic acids | 11
\ce{CH3CHO + 2[Ag(NH3)2]OH ->[t^o] CH3COONH4 + 2Ag + 3NH3 + H2O}
\ce{RCHO + 2Cu(OH)2 + NaOH ->[t^o] RCOONa + Cu2O v + 3H2O}
\ce{2CH3COOH + CaCO3 -> (CH3COO)2Ca + CO2 + H2O}
\ce{CH3COOH + C2H5OH <=>[H2SO4 đặc, t^o] CH3COOC2H5 + H2O}

# Grade 12 organic chemistry | 12
## Esters, lipids | 12
Hydrolysis in base (saponification): \ce{RCOOR' + NaOH ->[t^o] RCOONa + R'OH}
Fats: \ce{(RCOO)3C3H5 + 3NaOH ->[t^o] 3RCOONa + C3H5(OH)3}
> General formula of saturated monofunctional esters $C_nH_{2n}O_2 \; (n \ge 2)$: beyond the textbook. The textbook describes the reaction of fats with NaOH in words (p. 15).
## Carbohydrates | 12
Glucose, fructose: $C_6H_{12}O_6$; sucrose, maltose: $C_{12}H_{22}O_{11}$; starch, cellulose: $(C_6H_{10}O_5)_n$
\ce{C6H12O6 ->[enzyme] 2C2H5OH + 2CO2}
\ce{(C6H10O5)_n + nH2O ->[H^+, t^o hoặc enzyme] nC6H12O6}
\ce{2C6H12O6 + Cu(OH)2 -> (C6H11O6)2Cu + 2H2O}
> Page giving the molecular formulas of sucrose and starch: not verified.
## Amines, amino acids, proteins | 12
Amino acids are amphoteric: \ce{H2NCH2COOH + HCl -> ClH3NCH2COOH}
\ce{H2NCH2COOH + NaOH -> H2NCH2COONa + H2O}
> Proteins give a violet color with Cu(OH)₂ in basic medium (biuret reaction). General formula of saturated monofunctional amines $C_nH_{2n+3}N$: beyond the textbook.
## Polymers | 12
\ce{nCH2=CH2 ->[t^o, p, xt] (-CH2-CH2-)_n}
> Degree of polymerization $n = \frac{M_{\text{polymer}}}{M_{\text{repeat unit}}}$: beyond the textbook.

# Electrochemistry, metals | 12
## Galvanic cells | 12
$E^\circ_{pin} = E^\circ_{(+)} - E^\circ_{(-)} = E^\circ_{\text{cathode}} - E^\circ_{\text{anode}}$
Zn - Cu cell: $E^\circ_{pin} = 0{,}340 - (-0{,}762) = 1{,}102$ V
Electrochemical series (decreasing reducing power): K, Ca, Na, Mg, Al, Zn, Fe, Ni, Sn, Pb, H₂, Cu, Ag, Au
> Metals with $E^\circ(M^{n+}/M) < 0$ displace H₂ from HCl and dilute H₂SO₄; those with $E^\circ < -0{,}414$ V displace H₂ from water (Chemistry 12, pp. 92-93).
## Electrolysis | 12
\ce{2NaCl ->[đpnc] 2Na + Cl2}
\ce{2Al2O3 ->[đpnc, cryolite] 4Al + 3O2}
\ce{CuSO4 + H2O ->[đpdd] Cu + H2SO4 + 1/2O2}
> Discharge order: at the cathode, the cation with stronger oxidizing power is reduced first; at the anode, the anion with stronger reducing power is oxidized first (Chemistry 12, p. 81). Faraday's law $m = \frac{AIt}{nF}$, $n_e = \frac{It}{F}$, $F = 96\,485$ C/mol: beyond the textbook (advanced).
## Metals | 12
\ce{2Na + 2H2O -> 2NaOH + H2}
\ce{Cu + 2AgNO3 -> Cu(NO3)2 + 2Ag}
\ce{Fe + H2SO4(loãng) -> FeSO4 + H2}
Fe: $[Ar]3d^64s^2$; \ce{Fe -> Fe^{2+} + 2e} ($[Ar]3d^6$), \ce{Fe -> Fe^{3+} + 3e} ($[Ar]3d^5$)
> Al, Fe, Cr are passivated in cold concentrated HNO₃ and cold concentrated H₂SO₄. Reaction of Al with NaOH solution forming Na[Al(OH)₄]: beyond the textbook.
## Hard water | 12
Temporary hardness (contains $Ca(HCO_3)_2$, $Mg(HCO_3)_2$), permanent hardness, total hardness.
\ce{CaCO3 + CO2 + H2O <=> Ca(HCO3)2}
Thermal decomposition of group IIA salts: \ce{MCO3 ->[t^o] MO + CO2}; \ce{M(NO3)2 ->[t^o] MO + 2NO2 + 1/2O2}
Softening: lowering the concentration of Ca²⁺, Mg²⁺.
> Boiling \ce{Ca(HCO3)2 ->[t^o] CaCO3 v + CO2 + H2O} and softening with Na₂CO₃ (\ce{Ca^{2+} + CO3^{2-} -> CaCO3 v}): textbook page not verified (Chemistry 12, p. 124).
## Ion tests | 12
Fe³⁺: \ce{Fe^{3+} + 3OH^- -> Fe(OH)3 v} (reddish-brown)
Cu²⁺: pale blue Cu(OH)₂; NH₄⁺ (grade 11): heating with OH⁻ releases a pungent-smelling gas
SO₄²⁻ (grade 11): white BaSO₄; CO₃²⁻: CO₂ gas with acid
> Fe(OH)₂ greenish-white, AgCl white: not stated in the textbook text.
`;
CN_I18N.en.sinh=String.raw`# Cells, cell division | 10
## Mitosis | 10
1 cell undergoing mitosis produces 2 daughter cells with the same chromosome set as the parent cell ($2n$).
1 cell dividing by mitosis $k$ consecutive times produces $2^k$ daughter cells; $a$ cells: $a \cdot 2^k$ daughter cells.
Chromosomes supplied by the environment: $a \cdot 2n(2^k - 1)$
Chromosomes per cell: interphase (after replication), prophase, metaphase: $2n$ duplicated; anaphase: $4n$ single; telophase (each daughter cell): $2n$ single.
> Vietnamese textbook Biology 10, Lesson 16 (pp. 97-100) only describes the events of each phase; the formulas $2^k$, $a \cdot 2n(2^k - 1)$ and the chromosome counts per phase are derived, not stated in the textbook.
## Meiosis | 10
1 primary spermatocyte $\to$ 4 sperm ($n$); 1 primary oocyte $\to$ 1 egg + 3 polar bodies.
Chromosome number: meiosis I produces 2 cells with $n$ duplicated chromosomes; meiosis II produces 4 cells with $n$ single chromosomes.
Maximum number of gamete types (no crossing over): $2^n$
> Biology 10, Lesson 17, pp. 104-106. The formula $2^n$ is derived, not stated in the textbook.
## Microbial growth | 10
$N_t = N_0 \cdot 2^{t/g} = N_0 \cdot 2^n$
Generation time: $g = \frac{t}{n}$
> $N_0$ initial number of cells, $n$ number of divisions in time $t$. Example E. coli: $g = 20$ min (Biology 10, Lesson 21, p. 124).

# Energy, metabolism | 10
## Cellular respiration | 10, 11
Grade 11: \ce{C6H12O6 + 6O2 -> 6CO2 + 6H2O} + energy (heat + ATP)
Grade 10: \ce{C6H12O6 + 2ATP + 6O2 -> 6CO2 + 6H2O} + 30-32 ATP + heat energy
Glycolysis: 1 glucose $\to$ 2 pyruvate + 2 NADH + 2 ATP
Each acetyl-CoA through the Krebs cycle: 2 CO₂, 3 NADH, 1 FADH₂, 1 ATP
> Under optimal conditions 36-38 ATP; fermentation yields 2 ATP (Biology 10, pp. 86-87; Biology 11, pp. 38-39).
## Photosynthesis | 10, 11
Grade 11: \ce{6CO2 + 12H2O ->[ánh sáng][lục lạp] C6H12O6 + 6O2 + 6H2O}
Grade 10: \ce{6H2O + 6CO2 ->[ánh sáng, hệ sắc tố, enzyme] C6H12O6 + 6O2}
> The O₂ released comes from H₂O (photolysis of water). Biology 11, p. 26; Biology 10, pp. 89-90.

# Genetic material | 12
## DNA structure | 10, 12
DNA: $A = T$, $G = C$; $N = 2A + 2G = 2T + 2C$
$\%A + \%G = 50\%$
Number of hydrogen bonds: $H = 2A + 3G$ (A – T 2 bonds, G – C 3 bonds)
Each nucleotide pair is 0.34 nm (3.4 Å) long; each helical turn 3.4 nm; diameter 2 nm
Length: $L = \frac{N}{2} \cdot 3{,}4$ Å $= \frac{N}{2} \cdot 0{,}34$ nm
Number of phosphodiester bonds (covalent bonds between nucleotides): $N - 2$
> Biology 10, Lesson 5 (pp. 36-37); Biology 12, Lesson 1, Figure 1.1 (p. 6). The formulas $N$, $L$, $H$, $N - 2$ are derived; mass $M = N \cdot 300$ amu: beyond the textbook.
## DNA replication | 12
1 DNA molecule replicating $k$ times produces $2^k$ daughter molecules.
Nucleotides supplied by the environment: $N(2^k - 1)$
Daughter molecules made entirely of new material: $2^k - 2$
> Vietnamese textbook Biology 12, Lesson 1 (pp. 6-8) states the semi-conservative and complementary base-pairing principles; the formulas above are derived.
## Transcription, translation | 12
Complementary base pairing in transcription: A – U, T – A, G – C, C – G
The genetic code has 64 triplets: 61 code for amino acids, 3 are stop codons (UAA, UAG, UGA); AUG is the start codon, coding for Met.
Number of mRNA nucleotides: $rN = \frac{N}{2}$, $rA = T_{\text{template strand}}$, $rU = A_{\text{template strand}}$
Number of codons on mRNA: $\frac{N}{6}$ (including the stop codon); number of amino-acid-coding codons: $\frac{N}{6} - 1$
Amino acids supplied by the environment for 1 polypeptide chain: $\frac{N}{6} - 1$
Amino acids in the mature polypeptide chain: $\frac{N}{6} - 2$
> For genes without introns; the initiating amino acid is removed (formylmethionine in prokaryotes). The formulas in terms of $N$ are derived, not stated in the textbook (Biology 12, Lesson 2, pp. 10-16).
## Gene mutations | 12
Three types: substitution, addition, deletion of one nucleotide pair.
Deletion or addition of 1 nucleotide pair: $N$ decreases or increases by 2, $L$ decreases or increases by 3.4 Å.
Replacing an A – T pair with G – C: $H$ increases by 1; replacing G – C with A – T: $H$ decreases by 1.
> Example: 5-BU causes substitution of A – T by G – C (Biology 12, p. 24). The calculations of $N$, $L$, $H$ are derived.
## Chromosome number mutations | 12
Aneuploidy: monosomy $2n - 1$; trisomy $2n + 1$; nullisomy $2n - 2$
Autopolyploidy: $3n$, $4n$, $5n$; allotetraploid $2n_A + 2n_B$; wheat is hexaploid $6n$
Sex chromosome aneuploidy in humans: XXY (Klinefelter), XO (Turner); XXX has a normal phenotype and is fertile
> Biology 12, Lesson 12, pp. 63-64. Tetrasomy $2n + 2$ and "maximum number of monosomic types is $n$": beyond the textbook.

# Laws of inheritance | 12
## Monohybrid cross | 12
P: AA × aa $\to$ F₁: Aa; F₁ × F₁ $\to$ F₂: 1AA : 2Aa : 1aa
Complete dominance: F₂ phenotypes 75% dominant : 25% recessive (3 : 1); test cross 1 : 1
## Dihybrid and multi-trait crosses (independent assortment) | 12
Two gene pairs: 4 gamete types, 16 combinations, F₂ phenotypes 9 : 3 : 3 : 1
Heterozygous for $n$ gene pairs: gamete types $2^n$; F₂ genotypes $3^n$; phenotypes (complete dominance) $2^n$; phenotypic ratio $(3:1)^n$
> The textbook only presents the two-pair example (Biology 12, pp. 43-44); the general form in $n$ is derived.
## Gene linkage, crossing over | 12
Recombination frequency: $f = \frac{\text{recombinant gametes}}{\text{total gametes}} \cdot 100\%$, $0 < f \le 50\%$
Recombinant gametes: $\frac{f}{2}$ each type; parental (linked) gametes: $\frac{1 - f}{2}$ each type.
> In a test cross, $f$ equals the sum of the recombinant phenotype proportions in Fa (Figure 11.2: 8.5% + 8.5% = 17%). Gene distance is calculated from the recombination frequency (p. 58); the convention 1% = 1 cM: beyond the textbook.
## Sex-linked inheritance | 12
XX – XY type (humans, mammals, fruit flies): XX female, XY male. X-linked genes with no allele on Y show criss-cross inheritance.
Y-linked genes with no allele on X show direct (holandric) inheritance (father to son).
> ZZ – ZW type (birds, some fish, some insects): ZZ male, ZW female; XX – XO type (grasshoppers): XO male (Biology 12, Table 10.1, pp. 51-52).

# Population genetics | 12
## Allele frequencies | 12
$p(A) = \frac{2 \cdot AA + Aa}{2N}$, $q(a) = 1 - p$
From genotype proportions $x$AA : $y$Aa : $z$aa: $p = x + \frac{y}{2}$, $q = z + \frac{y}{2}$
## Hardy - Weinberg law | 12
Population at equilibrium: $p^2$AA : $2pq$Aa : $q^2$aa, $(p + q)^2 = p^2 + 2pq + q^2 = 1$
Test for equilibrium (derived): $x \cdot z = \left(\frac{y}{2}\right)^2$
Conditions: random mating, large population size, no mutation, equal reproductive success of all individuals, isolation from other populations.
> Biology 12, Lesson 18, pp. 92-93.
## Self-pollinating populations | 12
After $n$ generations of selfing, starting from $y$Aa:
Aa $= y\left(\frac{1}{2}\right)^n$; increase in AA (= increase in aa) $= \frac{y - y\left(\frac{1}{2}\right)^n}{2}$
> Table 18.2 (p. 94) starts from an all-Aa population: Aa $= \left(\frac{1}{2}\right)^n$, AA = aa $= \frac{1 - \left(\frac{1}{2}\right)^n}{2}$.

# Ecology | 12
## Population size, density | 12
Density: number of individuals per unit area or volume, $d = \frac{N}{S}$ (or $\frac{N}{V}$)
$N_t = N_0 + B - D + I - E$
> $B$ births, $D$ deaths, $I$ immigration, $E$ emigration (Figure 24.8, p. 133). The formula for $N_t$ is derived.
## Population growth | 12
Unlimited environment (biotic potential): exponential growth, J-shaped curve.
Limited environment: S-shaped curve, fluctuating around the carrying capacity.
> Biology 12, pp. 131, 133. The form $N_t = N_0e^{rt}$, $r = b - d$: beyond the textbook.
## Ecological efficiency | 12
$H = \frac{E_{n+1}}{E_n} \cdot 100\%$
> Percentage of energy transferred between trophic levels: about 10% in theory, 5-20% in practice. Three types of ecological pyramids: numbers, biomass, energy (Biology 12, pp. 158-159).
`;
CN_I18N.zh.toan=String.raw`
# 命题与集合 | 10
## 充分条件、必要条件与充要条件 | 10
$P \Rightarrow Q$：“若 P，则 Q”；P 是 Q 的充分条件，Q 是 P 的必要条件。
$P \Leftrightarrow Q$：P 是 Q 的充要条件。
否定：$\overline{\forall x \in X, P(x)}$ 即 $\exists x \in X, \overline{P(x)}$；$\overline{\exists x \in X, P(x)}$ 即 $\forall x \in X, \overline{P(x)}$。
> 教科书通过例题介绍含 $\forall$、$\exists$ 的命题的否定（越南教科书《数学10》第1册第10页）。
## 集合的运算 | 10
$A \cap B = \{x \mid x \in A \text{ 且 } x \in B\}$
$A \cup B = \{x \mid x \in A \text{ 或 } x \in B\}$
$A \setminus B = \{x \mid x \in A \text{ 且 } x \notin B\}$
若 $A \subset E$，则补集 $C_E A = E \setminus A$。
## ℝ 的子集（区间） | 10
开区间：$(a;b) = \{x \in \mathbb{R} \mid a < x < b\}$，$(a;+\infty) = \{x \in \mathbb{R} \mid x > a\}$，$(-\infty;b) = \{x \in \mathbb{R} \mid x < b\}$，$(-\infty;+\infty) = \mathbb{R}$
闭区间：$[a;b] = \{x \in \mathbb{R} \mid a \le x \le b\}$
半开半闭区间：$[a;b) = \{x \in \mathbb{R} \mid a \le x < b\}$，$(a;b] = \{x \in \mathbb{R} \mid a < x \le b\}$
$[a;+\infty) = \{x \in \mathbb{R} \mid x \ge a\}$，$(-\infty;b] = \{x \in \mathbb{R} \mid x \le b\}$
> 依据越南教科书《数学10》第1册第16页。

# 二次函数与二次三项式 | 10
## 二次函数 | 10
$y = ax^2 + bx + c \; (a \ne 0)$，$\Delta = b^2 - 4ac$
顶点 $I\left(-\frac{b}{2a}; -\frac{\Delta}{4a}\right)$，对称轴 $x = -\frac{b}{2a}$。
$a > 0$：图象开口向上，在 $\left(-\infty; -\frac{b}{2a}\right)$ 上单调递减，在 $\left(-\frac{b}{2a}; +\infty\right)$ 上单调递增，最小值为 $-\frac{\Delta}{4a}$。
$a < 0$：情况相反，最大值为 $-\frac{\Delta}{4a}$。
## 一元二次方程求根公式 | 10
$ax^2 + bx + c = 0 \; (a \ne 0)$，$\Delta = b^2 - 4ac$
$\Delta > 0$：两个不相等的实根 $x_{1,2} = \frac{-b \pm \sqrt{\Delta}}{2a}$
$\Delta = 0$：两个相等的实根 $x = -\frac{b}{2a}$；$\Delta < 0$：无实根。
当 $b = 2b'$ 时：$\Delta' = b'^2 - ac$，$x_{1,2} = \frac{-b' \pm \sqrt{\Delta'}}{a}$
> 九年级知识（复习）。越南教科书《数学10》只将 $\Delta$、$\Delta'$ 称为三项式的判别式与简化判别式（第2册第19页）。
## 韦达定理 | 10
若 $x_1, x_2$ 是 $ax^2 + bx + c = 0$ 的根，则
$x_1 + x_2 = -\frac{b}{a}, \quad x_1 x_2 = \frac{c}{a}$
$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$
> 若 $a + b + c = 0$，则 $x_1 = 1$，$x_2 = \frac{c}{a}$；若 $a - b + c = 0$，则 $x_1 = -1$，$x_2 = -\frac{c}{a}$。
> 九年级知识（复习），越南教科书《数学10》未再列出。
## 二次三项式的符号 | 10
$f(x) = ax^2 + bx + c \; (a \ne 0)$
$\Delta < 0$：对一切 $x \in \mathbb{R}$，$f(x)$ 与 $a$ 同号。
$\Delta = 0$：对一切 $x \ne -\frac{b}{2a}$，$f(x)$ 与 $a$ 同号，且 $f\left(-\frac{b}{2a}\right) = 0$。
$\Delta > 0$：$f(x)$ 有两个根 $x_1 < x_2$；当 $x \in (-\infty; x_1) \cup (x_2; +\infty)$ 时与 $a$ 同号，当 $x \in (x_1; x_2)$ 时与 $a$ 异号。
> 可用 $\Delta'$ 代替 $\Delta$（越南教科书《数学10》第2册第21页）。
## 可化为二次方程的方程 | 10
形如 $\sqrt{ax^2 + bx + c} = \sqrt{dx^2 + ex + f}$ 与 $\sqrt{ax^2 + bx + c} = dx + e$ 的方程：
两边平方，解所得方程，将各根代入原方程检验后得出结论。
> 等价写法（教科书外拓展）：$\sqrt{f(x)} = \sqrt{g(x)} \Leftrightarrow \begin{cases} f(x) = g(x) \\ f(x) \ge 0 \end{cases}$；$\sqrt{f(x)} = g(x) \Leftrightarrow \begin{cases} g(x) \ge 0 \\ f(x) = g(x)^2 \end{cases}$
## 二元一次不等式 | 10
$ax + by \le c$（或 $<, \ge, >$），$a, b$ 不同时为 0。
解集区域：画直线 $ax + by = c$，取不在直线上的点 $M(x_0; y_0)$；若 $ax_0 + by_0 < c$，则含 $M$ 的半平面为 $ax + by < c$ 的解集区域。
> $F = ax + by$ 在多边形区域上的最大值、最小值在多边形的某个顶点处取得。

# 解三角形 | 10
## 0° 到 180° 角的三角函数值 | 10
$\tan\alpha = \frac{\sin\alpha}{\cos\alpha} \; (\alpha \ne 90^\circ)$，$\cot\alpha = \frac{\cos\alpha}{\sin\alpha} \; (\alpha \ne 0^\circ, \alpha \ne 180^\circ)$
$\sin(180^\circ - \alpha) = \sin\alpha$，$\cos(180^\circ - \alpha) = -\cos\alpha$
$\tan(180^\circ - \alpha) = -\tan\alpha \; (\alpha \ne 90^\circ)$，$\cot(180^\circ - \alpha) = -\cot\alpha \; (0^\circ < \alpha < 180^\circ)$
$\sin(90^\circ - \alpha) = \cos\alpha$，$\cos(90^\circ - \alpha) = \sin\alpha$
> 余角 $90^\circ - \alpha$：教科书在练习2中给出（越南教科书《数学10》第1册第36页）。
## 余弦定理 | 10
三角形 ABC，$a = BC$，$b = CA$，$c = AB$：
$a^2 = b^2 + c^2 - 2bc\cos A$
$\cos A = \frac{b^2 + c^2 - a^2}{2bc}$
## 正弦定理 | 10
$\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R$
> $R$ 为三角形外接圆半径。
## 三角形面积 | 10
$S = \frac{1}{2} a h_a = \frac{1}{2} bc\sin A = \frac{abc}{4R} = pr$
海伦公式：$S = \sqrt{p(p-a)(p-b)(p-c)}$，其中 $p = \frac{a+b+c}{2}$
> $r$ 为内切圆半径，$p$ 为半周长。
## 中线长 | 10
$m_a^2 = \frac{2(b^2 + c^2) - a^2}{4}$
> 越南教科书《数学10》中没有；是余弦定理的推论。

# 平面向量 | 10
## 向量的加法与减法 | 10
三角形法则：$\overrightarrow{AB} + \overrightarrow{BC} = \overrightarrow{AC}$
平行四边形 ABCD 法则：$\overrightarrow{AB} + \overrightarrow{AD} = \overrightarrow{AC}$
减法：对任意点 $O$，$\overrightarrow{MN} = \overrightarrow{ON} - \overrightarrow{OM}$
数乘向量：$k(\vec{a} + \vec{b}) = k\vec{a} + k\vec{b}$，$(k + t)\vec{a} = k\vec{a} + t\vec{a}$
## 中点与重心 | 10
$I$ 是 $AB$ 的中点：$\overrightarrow{IA} + \overrightarrow{IB} = \vec{0}$，对任意点 $O$ 有 $\overrightarrow{OA} + \overrightarrow{OB} = 2\overrightarrow{OI}$
$G$ 是三角形 ABC 的重心：$\overrightarrow{GA} + \overrightarrow{GB} + \overrightarrow{GC} = \vec{0}$，$\overrightarrow{OA} + \overrightarrow{OB} + \overrightarrow{OC} = 3\overrightarrow{OG}$
## 数量积 | 10
$\vec{a} \cdot \vec{b} = |\vec{a}| \cdot |\vec{b}| \cos(\vec{a}, \vec{b})$
$\vec{a} \perp \vec{b} \Leftrightarrow \vec{a} \cdot \vec{b} = 0$；$\vec{a}^2 = |\vec{a}|^2$
$(\vec{a} + \vec{b})^2 = \vec{a}^2 + 2\vec{a} \cdot \vec{b} + \vec{b}^2$，$(\vec{a} + \vec{b})(\vec{a} - \vec{b}) = \vec{a}^2 - \vec{b}^2$
坐标 $\vec{a} = (x_1; y_1)$，$\vec{b} = (x_2; y_2)$：$\vec{a} \cdot \vec{b} = x_1x_2 + y_1y_2$
若 $\vec{a} \ne \vec{0}$ 且 $\vec{b} \ne \vec{0}$：$\cos(\vec{a}, \vec{b}) = \frac{x_1x_2 + y_1y_2}{\sqrt{x_1^2 + y_1^2} \cdot \sqrt{x_2^2 + y_2^2}}$
## 向量与点的坐标 | 10
$\vec{a} = (x; y)$：$|\vec{a}| = \sqrt{x^2 + y^2}$
$\overrightarrow{AB} = (x_B - x_A; y_B - y_A)$，$AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$
中点 $I\left(\frac{x_A + x_B}{2}; \frac{y_A + y_B}{2}\right)$
重心 $G\left(\frac{x_A + x_B + x_C}{3}; \frac{y_A + y_B + y_C}{3}\right)$
$\vec{v} = (x'; y')$ 与 $\vec{u} = (x; y) \ne \vec{0}$ 共线的充要条件是存在实数 $k$ 使 $x' = kx$，$y' = ky$
> 快速判断（教科书外拓展）：$xy' - x'y = 0$ 时共线。

# 平面直角坐标系 | 10
## 直线的方程 | 10
一般式：$ax + by + c = 0$（$a$、$b$ 不同时为 0），法向量 $\vec{n} = (a; b)$
过 $M(x_0;y_0)$，法向量 $\vec{n} = (a;b)$：$a(x - x_0) + b(y - y_0) = 0$
参数方程：$\begin{cases} x = x_0 + u_1 t \\ y = y_0 + u_2 t \end{cases}$，方向向量 $\vec{u} = (u_1; u_2) \ne \vec{0}$
> 若 $\vec{u} = (u_1;u_2)$ 是方向向量，则 $\vec{n} = (u_2; -u_1)$ 是法向量。若 $b \ne 0$，可化为 $y = -\frac{a}{b}x - \frac{c}{b}$。
## 夹角与距离 | 10
法向量为 $\vec{n_1}, \vec{n_2}$ 的直线 $\Delta_1, \Delta_2$ 的夹角 $\varphi$：$\cos\varphi = |\cos(\vec{n_1}, \vec{n_2})| = \frac{|a_1a_2 + b_1b_2|}{\sqrt{a_1^2 + b_1^2} \cdot \sqrt{a_2^2 + b_2^2}}$
$\Delta_1 \perp \Delta_2 \Leftrightarrow a_1a_2 + b_1b_2 = 0$
点 $M(x_0;y_0)$ 到直线 $\Delta: ax + by + c = 0$ 的距离：
$d(M, \Delta) = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$
## 圆 | 10
圆心 $I(a;b)$，半径 $R$：$(x - a)^2 + (y - b)^2 = R^2$
形如 $x^2 + y^2 - 2ax - 2by + c = 0$ 且 $a^2 + b^2 - c > 0$：圆心 $I(a;b)$，$R = \sqrt{a^2 + b^2 - c}$
在点 $M(x_0;y_0)$ 处的切线：$(a - x_0)(x - x_0) + (b - y_0)(y - y_0) = 0$
## 三种圆锥曲线 | 10
椭圆：$\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1 \; (a > b > 0)$，$c = \sqrt{a^2 - b^2}$，焦点 $F_1(-c;0)$，$F_2(c;0)$，焦距 $2c$，$MF_1 + MF_2 = 2a$
双曲线：$\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1 \; (a, b > 0)$，$c = \sqrt{a^2 + b^2}$，焦点 $F_1(-c;0)$，$F_2(c;0)$，$|MF_1 - MF_2| = 2a$
抛物线：$y^2 = 2px \; (p > 0)$，焦点 $F\left(\frac{p}{2}; 0\right)$，准线 $x = -\frac{p}{2}$

# 计数原理与概率 | 10
## 全排列、排列、组合 | 10
$P_n = n! = n(n-1)\cdots 2 \cdot 1$，规定 $0! = 1$
$A_n^k = \frac{n!}{(n-k)!} \; (1 \le k \le n)$，$P_n = A_n^n$
$C_n^k = \frac{n!}{k!(n-k)!} = \frac{A_n^k}{k!} \; (0 \le k \le n)$
> 《数学10》教科书外拓展：$C_n^k = C_n^{n-k}$，$C_{n-1}^{k-1} + C_{n-1}^{k} = C_n^k$。
> 计算器操作：nPr、nCr（多数卡西欧机型为 SHIFT ×、SHIFT ÷）。
## 二项式定理 | 10
$(a+b)^4 = a^4 + 4a^3b + 6a^2b^2 + 4ab^3 + b^4$
$(a+b)^5 = a^5 + 5a^4b + 10a^3b^2 + 10a^2b^3 + 5ab^4 + b^5$
> 越南教科书《数学10》只学习 $n \in \{4; 5\}$ 的情形（第2册第74页）。一般形式 $(a+b)^n = \sum_{k=0}^{n} C_n^k a^{n-k} b^k$ 属于拓展。
## 古典概型 | 10
$P(A) = \frac{n(A)}{n(\Omega)}$，$0 \le P(A) \le 1$，$P(\Omega) = 1$，$P(\varnothing) = 0$
$P(\overline{A}) = 1 - P(A)$
## 概率的加法公式与乘法公式 | 11
$P(A \cup B) = P(A) + P(B) - P(AB)$
$A, B$ 互斥：$P(A \cup B) = P(A) + P(B)$
$A, B$ 相互独立：$P(AB) = P(A) \cdot P(B)$
> 教科书用 $P(AB)$ 表示积事件 $A \cap B$ 的概率。
## 条件概率 | 12
$P(A \mid B) = \frac{P(AB)}{P(B)} \; (P(B) > 0)$
乘法公式：$P(AB) = P(B) \cdot P(A \mid B)$
## 全概率公式与贝叶斯公式 | 12
全概率公式：$P(B) = P(A) \cdot P(B \mid A) + P(\overline{A}) \cdot P(B \mid \overline{A})$
贝叶斯公式（$P(B) > 0$）：$P(A \mid B) = \frac{P(A) \cdot P(B \mid A)}{P(B)} = \frac{P(A) \cdot P(B \mid A)}{P(A) \cdot P(B \mid A) + P(\overline{A}) \cdot P(B \mid \overline{A})}$

# 统计 | 10
## 平均数、中位数、众数 | 10
$\bar{x} = \frac{x_1 + x_2 + \cdots + x_n}{n}$；含频数：$\bar{x} = \frac{m_1x_1 + \cdots + m_kx_k}{n}$
中位数 $M_e$：按从小到大（不减）排列；$n$ 为奇数时取正中间的数，$n$ 为偶数时取中间两数的平均数。
众数：频数最大的值。
## 方差与标准差 | 10
$s^2 = \frac{1}{n}\left[(x_1 - \bar{x})^2 + \cdots + (x_n - \bar{x})^2\right]$，$s = \sqrt{s^2}$
修正方差（样本方差）：$\hat{s}^2 = \frac{1}{n - 1}\left[(x_1 - \bar{x})^2 + \cdots + (x_n - \bar{x})^2\right]$
极差 $R = x_{max} - x_{min}$；四分位距 $\Delta_Q = Q_3 - Q_1$
> 异常值：大于 $Q_3 + 1{,}5\Delta_Q$ 或小于 $Q_1 - 1{,}5\Delta_Q$。
> 等价变形（教科书外拓展）：$s^2 = \frac{1}{n}(x_1^2 + \cdots + x_n^2) - \bar{x}^2$。
## 分组数据 | 11
组 $[a_i; a_{i+1})$ 的组中值：$x_i = \frac{a_i + a_{i+1}}{2}$，$\bar{x} = \frac{m_1x_1 + \cdots + m_kx_k}{n}$，$n = m_1 + \cdots + m_k$
中位数：$M_e = a_p + \frac{\frac{n}{2} - (m_1 + \cdots + m_{p-1})}{m_p} \cdot (a_{p+1} - a_p)$
四分位数：$Q_1$、$Q_3$ 的算法同中位数，将 $\frac{n}{2}$ 换成 $\frac{n}{4}$、$\frac{3n}{4}$，并使用含 $Q_1$、$Q_3$ 的组。
众数：$M_o = a_j + \frac{m_j - m_{j-1}}{(m_j - m_{j-1}) + (m_j - m_{j+1})} \cdot h$
> $[a_p; a_{p+1})$ 为中位数所在组，$m_p$ 为该组频数；$p = 1$ 时取 $m_1 + \cdots + m_{p-1} = 0$。$[a_j;a_{j+1})$ 为频数最大的组，$h$ 为组距，规定 $m_0 = m_{k+1} = 0$。
## 分组数据的方差 | 12
$s^2 = \frac{1}{n}\left[m_1(x_1 - \bar{x})^2 + \cdots + m_k(x_k - \bar{x})^2\right]$，$s = \sqrt{s^2}$
简便算法：$s^2 = \frac{1}{n}(m_1x_1^2 + \cdots + m_kx_k^2) - \bar{x}^2$
极差 $R = a_{k+1} - a_1$；四分位距 $\Delta_Q = Q_3 - Q_1$
> $x_i$ 为第 $i$ 组的组中值，$m_i$ 为其频数（越南教科书《数学12》第1册第80页）。

# 三角函数 | 11
## 角的度量单位 | 11
$180^\circ = \pi \text{ rad}$，$1^\circ = \frac{\pi}{180} \text{ rad}$，$1 \text{ rad} = \left(\frac{180}{\pi}\right)^\circ$
弧长：$l = R\alpha$（$\alpha$ 以弧度为单位）
沙勒关系式：$\text{meas}(Ou, Ov) + \text{meas}(Ov, Ow) = \text{meas}(Ou, Ow) + k360^\circ \; (k \in \mathbb{Z})$
## 同角三角函数基本关系 | 11
$\sin^2\alpha + \cos^2\alpha = 1$
$\tan\alpha = \frac{\sin\alpha}{\cos\alpha}$，$\cot\alpha = \frac{\cos\alpha}{\sin\alpha}$
$1 + \tan^2\alpha = \frac{1}{\cos^2\alpha} \; \left(\alpha \ne \frac{\pi}{2} + k\pi\right)$
$1 + \cot^2\alpha = \frac{1}{\sin^2\alpha} \; (\alpha \ne k\pi)$
$\tan\alpha \cdot \cot\alpha = 1 \; \left(\alpha \ne \frac{k\pi}{2}\right)$，$k \in \mathbb{Z}$
## 特殊角的三角函数值 | 11
$\sin 0 = 0$，$\sin\frac{\pi}{6} = \frac{1}{2}$，$\sin\frac{\pi}{4} = \frac{\sqrt{2}}{2}$，$\sin\frac{\pi}{3} = \frac{\sqrt{3}}{2}$，$\sin\frac{\pi}{2} = 1$
$\cos 0 = 1$，$\cos\frac{\pi}{6} = \frac{\sqrt{3}}{2}$，$\cos\frac{\pi}{4} = \frac{\sqrt{2}}{2}$，$\cos\frac{\pi}{3} = \frac{1}{2}$，$\cos\frac{\pi}{2} = 0$
$\tan\frac{\pi}{6} = \frac{1}{\sqrt{3}}$，$\tan\frac{\pi}{4} = 1$，$\tan\frac{\pi}{3} = \sqrt{3}$
## 诱导公式 | 11
相反角：$\cos(-\alpha) = \cos\alpha$，$\sin(-\alpha) = -\sin\alpha$，$\tan(-\alpha) = -\tan\alpha$
互补角：$\sin(\pi - \alpha) = \sin\alpha$，$\cos(\pi - \alpha) = -\cos\alpha$，$\tan(\pi - \alpha) = -\tan\alpha$
相差 $\pi$：$\sin(\pi + \alpha) = -\sin\alpha$，$\cos(\pi + \alpha) = -\cos\alpha$，$\tan(\pi + \alpha) = \tan\alpha$
互余角：$\sin\left(\frac{\pi}{2} - \alpha\right) = \cos\alpha$，$\cos\left(\frac{\pi}{2} - \alpha\right) = \sin\alpha$，$\tan\left(\frac{\pi}{2} - \alpha\right) = \cot\alpha$
周期性：$\sin(\alpha + k2\pi) = \sin\alpha$，$\cos(\alpha + k2\pi) = \cos\alpha \; (k \in \mathbb{Z})$
> 记忆口诀（教科书外拓展）：相反角余弦相等，互补角正弦相等，互余角正余互换，相差 π 正切、余切相等。
## 两角和与差的公式 | 11
$\cos(a \pm b) = \cos a\cos b \mp \sin a\sin b$
$\sin(a \pm b) = \sin a\cos b \pm \cos a\sin b$
$\tan(a \pm b) = \frac{\tan a \pm \tan b}{1 \mp \tan a\tan b}$
> 假定各式均有意义。
## 二倍角公式与降幂公式 | 11
$\sin 2a = 2\sin a\cos a$
$\cos 2a = \cos^2 a - \sin^2 a = 2\cos^2 a - 1 = 1 - 2\sin^2 a$
$\tan 2a = \frac{2\tan a}{1 - \tan^2 a}$
$\cos^2 a = \frac{1 + \cos 2a}{2}$，$\sin^2 a = \frac{1 - \cos 2a}{2}$
## 积化和差公式 | 11
$\cos a\cos b = \frac{1}{2}[\cos(a - b) + \cos(a + b)]$
$\sin a\sin b = \frac{1}{2}[\cos(a - b) - \cos(a + b)]$
$\sin a\cos b = \frac{1}{2}[\sin(a - b) + \sin(a + b)]$
## 和差化积公式 | 11
$\cos u + \cos v = 2\cos\frac{u + v}{2}\cos\frac{u - v}{2}$
$\cos u - \cos v = -2\sin\frac{u + v}{2}\sin\frac{u - v}{2}$
$\sin u + \sin v = 2\sin\frac{u + v}{2}\cos\frac{u - v}{2}$
$\sin u - \sin v = 2\cos\frac{u + v}{2}\sin\frac{u - v}{2}$
## 简单三角方程 | 11
$\sin x = m$ 有解的充要条件是 $|m| \le 1$；$\cos x = m$ 也是如此。
$\sin x = \sin\alpha \Leftrightarrow x = \alpha + k2\pi$ 或 $x = \pi - \alpha + k2\pi \; (k \in \mathbb{Z})$
$\cos x = \cos\alpha \Leftrightarrow x = \alpha + k2\pi$ 或 $x = -\alpha + k2\pi \; (k \in \mathbb{Z})$
$\tan x = \tan\alpha \Leftrightarrow x = \alpha + k\pi$；$\cot x = \cot\alpha \Leftrightarrow x = \alpha + k\pi$ $(k \in \mathbb{Z})$
特殊情形：$\sin x = 0 \Leftrightarrow x = k\pi$，$\cos x = 0 \Leftrightarrow x = \frac{\pi}{2} + k\pi$，$\sin x = 1 \Leftrightarrow x = \frac{\pi}{2} + k2\pi$，$\cos x = 1 \Leftrightarrow x = k2\pi$
## 三角函数的性质 | 11
$y = \sin x$，$y = \cos x$：定义域 $\mathbb{R}$，值域 $[-1; 1]$，周期 $2\pi$
$y = \tan x$：$x \ne \frac{\pi}{2} + k\pi$，周期 $\pi$；$y = \cot x$：$x \ne k\pi$，周期 $\pi$
$y = \sin x$、$\tan x$、$\cot x$ 是奇函数；$y = \cos x$ 是偶函数。

# 数列与极限 | 11
## 等差数列 | 11
$u_n = u_{n-1} + d \; (n \ge 2)$，$u_n = u_1 + (n-1)d$
$S_n = \frac{n(u_1 + u_n)}{2} = \frac{n[2u_1 + (n-1)d]}{2}$
> 性质（教科书外拓展）：$u_k = \frac{u_{k-1} + u_{k+1}}{2} \; (k \ge 2)$。
## 等比数列 | 11
$u_n = u_{n-1} \cdot q \; (n \ge 2)$，$u_n = u_1 q^{n-1}$
$S_n = u_1 \frac{1 - q^n}{1 - q} \; (q \ne 1)$
> 性质（教科书外拓展）：$u_k^2 = u_{k-1} \cdot u_{k+1} \; (k \ge 2)$。
## 数列的极限 | 11
$\lim_{n \to +\infty} \frac{1}{n^k} = 0 \; (k \in \mathbb{N}^*)$，$\lim_{n \to +\infty} q^n = 0 \; (|q| < 1)$，$\lim_{n \to +\infty} c = c$
无穷递缩等比数列（$|q| < 1$）：$S = u_1 + u_1q + u_1q^2 + \cdots = \frac{u_1}{1 - q}$
## 函数的极限 | 11
$\lim_{x \to x_0} x = x_0$，$\lim_{x \to x_0} c = c$
$\lim_{x \to +\infty} \frac{1}{x^k} = 0$，$\lim_{x \to -\infty} \frac{1}{x^k} = 0$（$k$ 为正整数）
$\lim_{x \to +\infty} x^k = +\infty$；$\lim_{x \to -\infty} x^k = +\infty$（$k$ 为偶数），$-\infty$（$k$ 为奇数）
$\lim_{x \to 0^+} \frac{1}{x} = +\infty$，$\lim_{x \to 0^-} \frac{1}{x} = -\infty$
函数 $f$ 在含 $x_0$ 的区间 $(a; b)$ 上有定义，若 $\lim_{x \to x_0} f(x) = f(x_0)$，则它在 $x_0$ 处连续。
> $\frac{0}{0}$ 型：因式分解或乘以共轭式（有理化）后约简。$x \to 0^\pm$ 时 $\frac{1}{x}$ 的两个极限由商的极限法则得到。

# 指数与对数 | 11
## 幂 | 11
$a^m \cdot a^n = a^{m+n}$，$\frac{a^m}{a^n} = a^{m-n}$，$(a^m)^n = a^{mn}$，$(ab)^n = a^n b^n$，$a^{-n} = \frac{1}{a^n}$
> 整数指数：$a \ne 0$，$b \ne 0$。有理数指数、实数指数：$a > 0$，$b > 0$。
$a^{\frac{m}{n}} = \sqrt[n]{a^m} \; (a > 0)$
## 对数 | 11
$\log_a b = \alpha \Leftrightarrow a^\alpha = b \; (0 < a \ne 1, b > 0)$
$\log_a 1 = 0$，$\log_a a = 1$，$a^{\log_a b} = b$，$\log_a a^\alpha = \alpha$
$\log_a(bc) = \log_a b + \log_a c$，$\log_a\frac{b}{c} = \log_a b - \log_a c$，$\log_a b^\alpha = \alpha\log_a b$，$\log_{a^\alpha} b = \frac{1}{\alpha}\log_a b$
换底公式（$0 < a \ne 1$，$0 < c \ne 1$，$b > 0$）：$\log_a b = \frac{\log_c b}{\log_c a}$；当 $0 < b \ne 1$ 时：$\log_a b = \frac{1}{\log_b a}$
> 常用对数记作 $\log b$（或 $\lg b$），自然对数 $\ln b = \log_e b$，$e \approx 2{,}7183$。
## 指数函数与对数函数 | 11
$y = a^x$：定义域 $\mathbb{R}$，值域 $(0;+\infty)$；$a > 1$ 时单调递增，$0 < a < 1$ 时单调递减。
$y = \log_a x$：定义域 $(0;+\infty)$，值域 $\mathbb{R}$；$a > 1$ 时单调递增，$0 < a < 1$ 时单调递减。
## 指数、对数方程与不等式 | 11
$a^x = b \; (0 < a \ne 1)$：$b > 0$ 时 $x = \log_a b$；$b \le 0$ 时无解。
$\log_a x = b \; (0 < a \ne 1) \Leftrightarrow x = a^b$
$a > 1$：$a^{f(x)} > a^{g(x)} \Leftrightarrow f(x) > g(x)$；$0 < a < 1$：不等号改变方向。
$a > 1$：$\log_a u > \log_a v \Leftrightarrow u > v > 0$；$0 < a < 1$：$\log_a u > \log_a v \Leftrightarrow 0 < u < v$
## 复利与增长 | 11
复利：$A = P(1 + r)^n$
> $P$ 为本金，$r$ 为每期利率，$n$ 为期数。
连续复利、指数增长：$A = Pe^{rt}$
> 此公式中 $r$ 为年利率，$t$ 为年数（越南教科书《数学11》第2册第13页）。

# 导数 | 11
## 定义与意义 | 11
$f'(x_0) = \lim_{x \to x_0} \frac{f(x) - f(x_0)}{x - x_0}$
在点 $M(x_0; y_0)$ 处的切线，$y_0 = f(x_0)$：$y - y_0 = f'(x_0)(x - x_0)$
瞬时速度 $v(t) = s'(t)$，加速度 $a(t) = v'(t) = s''(t)$
## 导数表 | 11
$(c)' = 0$，$(x^n)' = nx^{n-1} \; (n \in \mathbb{N}^*)$，$\left(\frac{1}{x}\right)' = -\frac{1}{x^2}$，$(\sqrt{x})' = \frac{1}{2\sqrt{x}}$
$(\sin x)' = \cos x$，$(\cos x)' = -\sin x$，$(\tan x)' = \frac{1}{\cos^2 x}$，$(\cot x)' = -\frac{1}{\sin^2 x}$
$(e^x)' = e^x$，$(a^x)' = a^x\ln a$，$(\ln x)' = \frac{1}{x}$，$(\log_a x)' = \frac{1}{x\ln a}$
> 特殊极限：$\lim_{x \to 0} (1 + x)^{\frac{1}{x}} = e$，$\lim_{x \to 0} \frac{\ln(1 + x)}{x} = 1$，$\lim_{x \to 0} \frac{e^x - 1}{x} = 1$。
## 求导法则 | 11
$(u \pm v)' = u' \pm v'$，$(uv)' = u'v + uv'$，$(ku)' = ku'$
$\left(\frac{u}{v}\right)' = \frac{u'v - uv'}{v^2}$
复合函数：$(u^n)' = nu^{n-1}u'$，$\left(\frac{1}{u}\right)' = -\frac{u'}{u^2}$，$(\sqrt{u})' = \frac{u'}{2\sqrt{u}}$
$(\sin u)' = u'\cos u$，$(\cos u)' = -u'\sin u$，$(\tan u)' = \frac{u'}{\cos^2 u}$，$(\cot u)' = -\frac{u'}{\sin^2 u}$
$(e^u)' = u'e^u$，$(a^u)' = u'a^u\ln a$，$(\ln u)' = \frac{u'}{u}$，$(\log_a u)' = \frac{u'}{u\ln a}$

# 导数的应用 | 12
## 单调性与极值 | 12
若在 $K$ 上 $f'(x) \ge 0$（或 $\le 0$），且 $f'(x) = 0$ 只在有限个点处成立，则 $f$ 在 $K$ 上单调递增（单调递减）。
$f$ 在含 $x_0$ 的 $(a; b)$ 上连续，在 $(a; x_0)$ 和 $(x_0; b)$ 上可导：经过 $x_0$ 时 $f'$ 由 $+$ 变 $-$，则 $x_0$ 为极大值点；由 $-$ 变 $+$，则为极小值点。
## 闭区间上的最大值与最小值 | 12
$f$ 在 $[a;b]$ 上连续：求出 $f'(x_i)$ 等于 0 或不存在的点 $x_i \in (a;b)$；比较 $f(a)$、$f(b)$、$f(x_i)$。
## 渐近线 | 12
水平渐近线 $y = y_0$：$\lim_{x \to +\infty} f(x) = y_0$ 或 $\lim_{x \to -\infty} f(x) = y_0$
竖直渐近线 $x = x_0$：$\lim_{x \to x_0^+} f(x) = \pm\infty$ 或 $\lim_{x \to x_0^-} f(x) = \pm\infty$
斜渐近线 $y = ax + b \; (a \ne 0)$：当 $x \to +\infty$ 或 $x \to -\infty$ 时 $\lim [f(x) - (ax + b)] = 0$；计算 $a = \lim \frac{f(x)}{x}$，$b = \lim [f(x) - ax]$
> 若 $a = 0$，则为水平渐近线。
函数 $y = \frac{ax + b}{cx + d}$（$c \ne 0$，$ad - bc \ne 0$）：竖直渐近线 $x = -\frac{d}{c}$，水平渐近线 $y = \frac{a}{c}$
> 上一行由定义推出；教科书通过例题研究此函数（越南教科书《数学12》第1册第28-29页）。

# 原函数与积分 | 12
## 原函数表 | 12
$\int x^\alpha dx = \frac{x^{\alpha+1}}{\alpha+1} + C \; (\alpha \ne -1)$，$\int \frac{1}{x} dx = \ln|x| + C$
$\int e^x dx = e^x + C$，$\int a^x dx = \frac{a^x}{\ln a} + C \; (0 < a \ne 1)$
$\int \sin x\, dx = -\cos x + C$，$\int \cos x\, dx = \sin x + C$
$\int \frac{1}{\cos^2 x} dx = \tan x + C$，$\int \frac{1}{\sin^2 x} dx = -\cot x + C$
## 原函数与积分的性质 | 12
$\int kf(x)dx = k\int f(x)dx \; (k \ne 0)$，$\int [f(x) \pm g(x)]dx = \int f(x)dx \pm \int g(x)dx$
定积分的定义（$F$ 是 $f$ 的一个原函数）：$\int_a^b f(x)dx = F(b) - F(a)$
$\int_a^a f(x)dx = 0$，$\int_a^b f(x)dx = -\int_b^a f(x)dx$
$\int_a^b f(x)dx = \int_a^c f(x)dx + \int_c^b f(x)dx \; (a < c < b)$
> 公式 $F(b) - F(a)$ 通常称为牛顿 - 莱布尼茨公式；越南教科书《数学12》以它作为积分的定义（第2册第14页）。
## 平面图形的面积 | 12
$f$ 在 $[a;b]$ 上连续：$S = \int_a^b |f(x)| dx$
两图象之间（$f$、$g$ 在 $[a;b]$ 上连续）：$S = \int_a^b |f(x) - g(x)| dx$
> 若 $f(x) - g(x)$ 在 $[a;b]$ 上不变号，则 $\int_a^b |f(x) - g(x)| dx = \left|\int_a^b [f(x) - g(x)] dx\right|$。
## 体积 | 12
截面面积为 $S(x)$ 的立体：$V = \int_a^b S(x) dx$
绕 $Ox$ 轴旋转所得旋转体（$f$ 在 $[a;b]$ 上连续且非负）：$V = \pi\int_a^b f^2(x) dx$
## 由速度求路程 | 12
$s = \int_a^b v(t) dt$（当 $v(t) \ge 0$ 时）
> 由积分的意义及 $v(t) = s'(t)$ 推出；教科书通过例题说明（越南教科书《数学12》第2册第7、16页）。

# 立体几何 | 11
## 棱锥、棱柱的体积 | 11
棱锥：$V = \frac{1}{3}Sh$；棱柱：$V = Sh$
正棱台：$V = \frac{1}{3}h(S + S' + \sqrt{SS'})$（$S$ 为下底面积，$S'$ 为上底面积）
> 复习（《数学11》教科书未单独列出）：长方体 $V = abc$，正方体 $V = a^3$。
## 角与距离 | 11
直线 $a$ 与平面 $(P)$ 所成的角：若 $a \perp (P)$，则为 $90^\circ$；否则为 $a$ 与它在 $(P)$ 上的射影 $a'$ 所成的角；此角的范围为 $0^\circ$ 到 $90^\circ$。
一条直线与平面内两条相交直线都垂直，则该直线与此平面垂直。
三垂线定理：$a$ 不垂直于 $(P)$，$a'$ 是 $a$ 在 $(P)$ 上的射影，$b \subset (P)$；$b \perp a \Leftrightarrow b \perp a'$。
点 $M$ 到平面 $(P)$ 的距离为 $MH$，$H$ 是 $M$ 在 $(P)$ 上的射影。
两条异面直线之间的距离是它们的公垂线段的长度。
> 二面角、空间中的距离：越南教科书《数学11》第2册第25课（第44页）、第26课（第54页）。
## 旋转体 |
圆柱：$S_{xq} = 2\pi rh$，$V = \pi r^2 h$
圆锥：$S_{xq} = \pi rl$，$V = \frac{1}{3}\pi r^2 h$，$l^2 = r^2 + h^2$
球：$S = 4\pi R^2$，$V = \frac{4}{3}\pi R^3$
> 初中知识（复习）。越南教科书《数学12》只用积分重新推导球和圆锥的体积（第2册第25页）。

# 空间直角坐标系 | 12
## 空间向量与坐标 | 12
$\vec{a} = (a_1;a_2;a_3)$，$\vec{b} = (b_1;b_2;b_3)$：$\vec{a} \cdot \vec{b} = a_1b_1 + a_2b_2 + a_3b_3$；$\vec{a} \perp \vec{b} \Leftrightarrow a_1b_1 + a_2b_2 + a_3b_3 = 0$
$|\vec{a}| = \sqrt{a_1^2 + a_2^2 + a_3^2}$，$AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2 + (z_B - z_A)^2}$
若 $\vec{a}, \vec{b} \ne \vec{0}$：$\cos(\vec{a}, \vec{b}) = \frac{\vec{a} \cdot \vec{b}}{|\vec{a}| \cdot |\vec{b}|}$
中点 $I\left(\frac{x_A + x_B}{2}; \frac{y_A + y_B}{2}; \frac{z_A + z_B}{2}\right)$，重心 $G\left(\frac{x_A + x_B + x_C}{3}; \frac{y_A + y_B + y_C}{3}; \frac{z_A + z_B + z_C}{3}\right)$
## 向量积 | 12
$[\vec{a}, \vec{b}] = (a_2b_3 - a_3b_2; \; a_3b_1 - a_1b_3; \; a_1b_2 - a_2b_1)$
$[\vec{a}, \vec{b}]$ 同时垂直于 $\vec{a}$ 和 $\vec{b}$；$[\vec{a}, \vec{b}] = \vec{0}$ 的充要条件是 $\vec{a}$、$\vec{b}$ 共线。
以 $\vec{a}$、$\vec{b}$ 为一对方向向量的平面，以 $\vec{n} = [\vec{a}, \vec{b}]$ 为法向量；过三点 $A, B, C$：$\vec{n} = [\overrightarrow{AB}, \overrightarrow{AC}]$。
> 越南教科书《数学12》第2册第14课（第30-31、34页）。
## 平面的方程 | 12
过 $M(x_0;y_0;z_0)$，法向量 $\vec{n} = (A;B;C) \ne \vec{0}$：$A(x - x_0) + B(y - y_0) + C(z - z_0) = 0$
一般式：$Ax + By + Cz + D = 0$（$A$、$B$、$C$ 不同时为 0）
截距式（过 $(a;0;0)$、$(0;b;0)$、$(0;0;c)$，$a, b, c \ne 0$）：$\frac{x}{a} + \frac{y}{b} + \frac{z}{c} = 1$
两平面垂直：$AA' + BB' + CC' = 0$
距离：$d(M,(P)) = \frac{|Ax_0 + By_0 + Cz_0 + D|}{\sqrt{A^2 + B^2 + C^2}}$
## 直线的方程 | 12
参数方程：$\begin{cases} x = x_0 + at \\ y = y_0 + bt \\ z = z_0 + ct \end{cases}$ $(t \in \mathbb{R})$，方向向量 $\vec{u} = (a;b;c) \ne \vec{0}$
对称式（点向式）：$\frac{x - x_0}{a} = \frac{y - y_0}{b} = \frac{z - z_0}{c}$（$a, b, c$ 均不为 0）
## 空间中的角 | 12
两直线所成的角：$\cos(\Delta, \Delta') = |\cos(\vec{u}, \vec{u'})| = \frac{|\vec{u} \cdot \vec{u'}|}{|\vec{u}| \cdot |\vec{u'}|}$
直线与平面所成的角：$\sin(\Delta, (P)) = \frac{|\vec{u} \cdot \vec{n}|}{|\vec{u}| \cdot |\vec{n}|}$
两平面所成的角：$\cos((P), (Q)) = \frac{|\vec{n_1} \cdot \vec{n_2}|}{|\vec{n_1}| \cdot |\vec{n_2}|}$
## 球面 | 12
球心 $I(a;b;c)$，半径 $R$：$(x - a)^2 + (y - b)^2 + (z - c)^2 = R^2$
$x^2 + y^2 + z^2 - 2ax - 2by - 2cz + d = 0$ 且 $a^2 + b^2 + c^2 - d > 0$：$R = \sqrt{a^2 + b^2 + c^2 - d}$
点 $M$：$IM < R$ 时在球内，$IM = R$ 时在球面上，$IM > R$ 时在球外。
`;
CN_I18N.zh.ly=String.raw`
# 运动学 | 10
## 速率、速度 | 10
平均速率：$v = \frac{s}{t}$；平均速度：$\vec{v} = \frac{\vec{d}}{t}$
速度合成：$\vec{v}_{1,3} = \vec{v}_{1,2} + \vec{v}_{2,3}$
> $s$ 为路程，$d$ 为位移；单位 m/s。单位换算：1 m/s = 3.6 km/h（教科书外拓展）。见越南教科书《物理10》第5课，第26-29页。
## 匀变速直线运动 | 10
$a = \frac{v_t - v_0}{t - t_0}$
$v_t = v_0 + at$
$d = v_0 t + \frac{1}{2}at^2$
$v_t^2 - v_0^2 = 2ad$
> 见越南教科书《物理10》第8课第38页，第9课第42-43页。
## 自由落体 | 10
$v_t = gt$, $s = \frac{1}{2}gt^2$, $v_t^2 = 2gs$
> 教科书："通常取 $g = 9{,}8 \text{ m/s}^2$"；习题中可取 $10 \text{ m/s}^2$（《物理10》第10课，第46页）。
## 平抛运动 | 10
$x = v_0 t$, $y = \frac{1}{2}gt^2$
下落时间 $t = \sqrt{\frac{2H}{g}}$，水平射程 $L = v_0\sqrt{\frac{2H}{g}}$（$H$ 为抛出高度）
## 斜抛运动 | 10
$v_{0x} = v_0\cos\alpha$, $v_{0y} = v_0\sin\alpha$
射高 $H = \frac{v_0^2\sin^2\alpha}{2g}$，射程 $L = \frac{v_0^2\sin 2\alpha}{g}$（从地面抛出）
> 条件：空气阻力可忽略（《物理10》第12课，第52-53页）。

# 动力学 | 10
## 牛顿三大定律 | 10
第一定律：$\vec{F}_{hl} = \vec{0} \Rightarrow \vec{v}$ 不变。
第二定律：$\vec{a} = \frac{\vec{F}}{m}$，即 $\vec{F} = m\vec{a}$
第三定律：$\vec{F}_{AB} = -\vec{F}_{BA}$
## 重力、摩擦力 | 10
重力 $P = mg$
滑动摩擦力 $F_{ms} = \mu N$（$N$ 为压力）
水平面上：$N = mg$；倾角为 $\alpha$ 的斜面上：$N = mg\cos\alpha$
## 密度、压强 | 10
$\rho = \frac{m}{V}$, $p = \frac{F_N}{S}$
液体压强：$p = p_a + \rho gh$，压强差 $\Delta p = \rho g\Delta h$
> 阿基米德浮力 $F_A = \rho gV$：复习8年级内容，越南教科书《物理10》未给出公式（第134页）。
## 力矩、平衡 | 10
$M = Fd$
力矩规则：$\sum M_{\text{顺时针}} = \sum M_{\text{逆时针}}$（规定正方向后 $\sum M = 0$）
力偶：$M = F(d_1 + d_2) = Fd$（$d$ 为两力作用线间的距离）
平衡条件：$\vec{F}_{hl} = \vec{0}$ 且合力矩为零。

# 能量、功、功率 | 10
## 功、功率、效率 | 10
$A = Fs\cos\alpha$
功率：$𝒫 = \frac{A}{t} = Fv$；瞬时功率 $𝒫_t = Fv_t$
$H = \frac{W_{ci}}{W_{tp}} \cdot 100\% = \frac{𝒫_{ci}}{𝒫_{tp}} \cdot 100\%$
> 见越南教科书《物理10》第24课第97-98页，第27课第107-108页。
## 动能、势能、机械能 | 10
$W_d = \frac{1}{2}mv^2$, $W_t = mgh$
$W = W_d + W_t$；只有重力（保守力）做功时，$W$ 守恒。
动能定理：$A_{AB} = W_{dB} - W_{dA}$

# 动量 | 10
## 动量、冲量 | 10
$\vec{p} = m\vec{v}$
$\vec{F}\Delta t = \Delta\vec{p}$
## 动量守恒 | 10
孤立系统：$\vec{p} = \vec{p}_1 + \vec{p}_2$ 不变，$m_1\vec{v}_1 + m_2\vec{v}_2 = m_1\vec{v}_1' + m_2\vec{v}_2'$
完全非弹性碰撞：$m_1\vec{v}_1 + m_2\vec{v}_2 = (m_1 + m_2)\vec{v}$
> 完全非弹性碰撞公式由动量守恒推出，教科书仅通过实验呈现（第114页）。弹性碰撞：动量和动能均守恒。

# 圆周运动 | 10
## 匀速圆周运动 | 10
$\omega = \frac{\theta}{t} = \frac{2\pi}{T} = 2\pi f$, $T = \frac{1}{f}$, $v = \omega r$
向心加速度 $a_{ht} = \frac{v^2}{r} = \omega^2 r$
向心力 $F_{ht} = ma_{ht} = \frac{mv^2}{r} = m\omega^2 r$

# 固体的形变 | 10
## 弹力、胡克定律 | 10
$F_{dh} = k|\Delta l|$
> $k$ 为劲度系数（N/m），$\Delta l$ 为形变量（m）。越南教科书《物理10》第33课，第129-130页。
## 固体的形变 | 10
拉伸形变、压缩形变；弹性限度；弹簧劲度系数。
> 应力、杨氏模量不在越南教科书《物理10》中（属于专题内容）。

# 振动 | 11
## 简谐运动 | 11
$x = A\cos(\omega t + \varphi)$
$v = -\omega A\sin(\omega t + \varphi)$, $v_{max} = \omega A$
$a = -\omega^2 x$, $a_{max} = \omega^2 A$
$T = \frac{2\pi}{\omega}$, $f = \frac{1}{T}$
$v$ 与 $x$ 的关系：$v = \pm\omega\sqrt{A^2 - x^2}$
> 形式 $A^2 = x^2 + \frac{v^2}{\omega^2}$ 是等价变形。
## 振动的能量 | 11
$W = W_d + W_t = \frac{1}{2}m\omega^2 A^2$
$W_t = \frac{1}{2}m\omega^2 x^2$, $W_d = \frac{1}{2}mv^2$
## 弹簧振子、单摆 | 11
弹簧振子：$\omega = \sqrt{\frac{k}{m}}$, $T = 2\pi\sqrt{\frac{m}{k}}$
单摆（$\alpha \le 10^\circ$）：$\omega = \sqrt{\frac{g}{l}}$, $T = 2\pi\sqrt{\frac{l}{g}}$

# 波 | 11
## 波长、波速 | 11
$\lambda = vT = \frac{v}{f}$
波的强度：$I = \frac{E}{S\Delta t}$（W/m²）
> 相位差 $\Delta\varphi = \frac{2\pi d}{\lambda}$：教科书外拓展；教科书仅举例说明相距 $\frac{\lambda}{4}$ 的点相位落后 $\frac{\pi}{2}$（第33页）。
## 波的干涉 | 11
加强点：$d_2 - d_1 = k\lambda$；减弱点：$d_2 - d_1 = \left(k + \frac{1}{2}\right)\lambda$（两同相波源，$k = 0, \pm 1, \pm 2, \ldots$）
杨氏双缝干涉：条纹间距 $i = \frac{\lambda D}{a}$, $\lambda = \frac{ia}{D}$
亮条纹 $x_s = ki$；暗条纹 $x_t = \left(k + \frac{1}{2}\right)\frac{\lambda D}{a}$
## 驻波 | 11
两端固定：$L = n\frac{\lambda}{2}$（$n = 1, 2, 3, \ldots$）
一端固定、一端自由：$L = (2n + 1)\frac{\lambda}{4}$（$n = 0, 1, 2, \ldots$）
## 电磁波 | 11
$c = \lambda f \approx 3 \cdot 10^8 \text{ m/s}$（真空中）

# 电场 | 11
## 库仑定律 | 11
$F = k\frac{|q_1q_2|}{r^2} = \frac{|q_1q_2|}{4\pi\varepsilon_0 r^2}$（真空中）
$k = \frac{1}{4\pi\varepsilon_0} = 9 \cdot 10^9 \text{ N·m}^2/\text{C}^2$, $\varepsilon_0 = 8{,}85 \cdot 10^{-12} \text{ C}^2/(\text{N·m}^2)$
> 在电介质中：再除以介电常数 $\varepsilon$（"你知道吗"栏目，《物理11》第63页）。
## 电场强度 | 11
$\vec{E} = \frac{\vec{F}}{q}$；点电荷：$E = \frac{|Q|}{4\pi\varepsilon_0 r^2} = k\frac{|Q|}{r^2}$（真空或空气中）
匀强电场：$E = \frac{U_{MN}}{d_{MN}}$
叠加原理：$\vec{E} = \vec{E}_1 + \vec{E}_2 + \cdots$
## 电势、电势差 | 11
匀强电场中的电势能：$W_M = qEd$；$W_M = A_{M\infty}$
$V_M = \frac{W_M}{q}$, $U_{MN} = V_M - V_N$
电场力做功：$A_{MN} = qU_{MN} = q(V_M - V_N)$
## 电容器 | 11
$C = \frac{Q}{U}$
串联：$\frac{1}{C} = \frac{1}{C_1} + \frac{1}{C_2} + \cdots$, $Q = Q_1 = Q_2$, $U = U_1 + U_2$
并联：$C = C_1 + C_2 + \cdots$, $U = U_1 = U_2$, $Q = Q_1 + Q_2$
能量：$W = \frac{1}{2}CU^2 = \frac{Q^2}{2C}$

# 电流、电路 | 11
## 电流 | 11
$I = \frac{\Delta q}{\Delta t}$, $I = Snve$
## 电阻、欧姆定律 | 11
$I = \frac{U}{R}$
电阻率随温度变化：$\rho = \rho_0[1 + \alpha(t - t_0)]$（"你知道吗"栏目，第98页）
> $R = \rho\frac{l}{S}$：复习内容，越南教科书《物理11》中没有。
## 电阻的连接 | 11
串联：$R = R_1 + R_2 + \cdots$，$I$ 相同，$U = U_1 + U_2$
并联：$\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2} + \cdots$，$U$ 相同，$I = I_1 + I_2$
> 复习：越南教科书《物理11》未给出公式，仅在习题中使用（第105、109页）。
## 电源 | 11
电动势 $ℰ = \frac{A}{q}$
$U = ℰ - Ir$, $I = \frac{ℰ}{R + r}$
> 《物理11》第24课，第103-105页。用符号 ℰ 以免与电场强度 $E$ 混淆。
## 电能、电功率 | 11
$A = qU = UIt$, $𝒫 = UI = I^2R = \frac{U^2}{R}$
热量（焦耳-楞次定律）：$Q = RI^2t$
电源的能量：$A_{ng} = ℰIt$，电源的功率 $𝒫_{ng} = ℰI$
> 1 kW·h = $3{,}6 \cdot 10^6$ J（第107页）。

# 热学 | 12
## 温标 | 12
$T(\text{K}) = t(^\circ\text{C}) + 273$
> 教科书取 273；精确值 273.15 为教科书外拓展。
## 热力学第一定律 | 12
$\Delta U = A + Q$
> $A > 0$：系统接受做功；$Q > 0$：系统吸收热量。
## 热量 | 12
$Q = mc\Delta T$
熔化：$Q = \lambda m$；汽化：$Q = Lm$
> $c$ 为比热容（J/kg·K），$\lambda$ 为比熔化热（J/kg），$L$ 为比汽化热（J/kg）。

# 理想气体 | 12
## 气体实验定律 | 12
玻意耳定律（T 不变）：$pV = \text{常量}$, $p_1V_1 = p_2V_2$
查理定律（p 不变）：$\frac{V}{T} = \text{常量}$
等容过程（由状态方程推出）：$\frac{p}{T} = \text{常量}$
## 状态方程 | 12
$\frac{pV}{T} = \text{常量}$, $\frac{p_1V_1}{T_1} = \frac{p_2V_2}{T_2}$
克拉珀龙方程：$pV = nRT$, $n = \frac{m}{M}$, $R = 8{,}31 \text{ J/(mol·K)}$
## 分子动理论模型 | 12
$p = \frac{1}{3}\mu m\overline{v^2} = \frac{2}{3}\mu\overline{E}_{\text{k}}$（$\mu$ 为分子数密度）
分子平均动能：$\overline{E}_{\text{k}} = \frac{3}{2}kT$, $k = \frac{R}{N_A} = 1{,}38 \cdot 10^{-23} \text{ J/K}$

# 磁场 | 12
## 磁场力、磁感应强度 | 12
导线所受安培力：$F = BIL\sin\alpha$
$B = \frac{F}{IL\sin\alpha}$（单位特斯拉，T）
> 洛伦兹力 $f = |q|vB\sin\alpha$：越南教科书《物理12》外拓展。
## 磁通量、电磁感应 | 12
$\Phi = BS\cos\alpha$（单位 Wb）
法拉第定律：$e_c = -\frac{\Delta\Phi}{\Delta t}$；$N$ 匝线圈：$e_c = -N\frac{\Delta\Phi}{\Delta t}$
> 楞次定律：感应电流的方向总是阻碍引起它的磁通量的变化。
## 交变电流 | 12
$i = I_0\cos(\omega t + \varphi_i)$, $u = U_0\cos(\omega t + \varphi_u)$
有效值：$I = \frac{I_0}{\sqrt{2}}$, $U = \frac{U_0}{\sqrt{2}}$
理想变压器：$\frac{U_1}{U_2} = \frac{N_1}{N_2}$

# 原子核物理 | 12
## 原子核的组成 | 12
原子核 $^{A}_{Z}X$：$Z$ 个质子，$N = A - Z$ 个中子。
近似半径：$R \approx 1{,}2 \cdot 10^{-15} A^{1/3}$ m（$A > 12$ 时更准确）
## 结合能 | 12
爱因斯坦质能方程：$E = mc^2$
质量亏损：$\Delta m = Zm_p + (A - Z)m_n - m_X$
$E_{lk} = \Delta m c^2$，比结合能 $E_{lkr} = \frac{E_{lk}}{A}$
> 1 amu $\approx 1{,}66054 \cdot 10^{-27}$ kg（教科书）。1 amu $\approx 931{,}5 \text{ MeV}/c^2$ 和 1 MeV $= 1{,}6 \cdot 10^{-13}$ J：教科书未直接给出（第100页留给学生自行查找）。
## 放射性 | 12
$N_t = N_0 \cdot 2^{-\frac{t}{T}} = N_0e^{-\lambda t}$
$\lambda = \frac{\ln 2}{T}$
放射性活度：$H_t = \lambda N_t = H_0e^{-\lambda t}$（单位 Bq = 1 次衰变/s；1 Ci = $3{,}7 \cdot 10^{10}$ Bq）
有效剂量 $D_{hd} = DW$，单位 Sv
## 核反应的能量 | 12
质量数守恒和电荷数守恒：$A_1 + A_2 = A_3 + A_4$, $Z_1 + Z_2 = Z_3 + Z_4$
> $E = (m_{\text{前}} - m_{\text{后}})c^2$，$E > 0$ 时放出能量：教科书外拓展；教科书仅举例裂变约 200 MeV，聚变约 4 MeV。

# 物理常量 |
## 常用常量 |
重力加速度：$g \approx 9{,}8 \text{ m/s}^2$
光速：$c = 3 \cdot 10^8$ m/s（精确值 $299\,792\,458$ m/s）
元电荷：$e = 1{,}6 \cdot 10^{-19}$ C
电子质量：$m_e = 9{,}1 \cdot 10^{-31}$ kg
质子质量：$m_p = 1{,}6726 \cdot 10^{-27}$ kg $= 1{,}00728$ amu
中子质量：$m_n = 1{,}6749 \cdot 10^{-27}$ kg $= 1{,}00866$ amu
库仑常量：$k = 9 \cdot 10^9 \text{ N·m}^2/\text{C}^2$
阿伏加德罗常数：$N_A = 6{,}02 \cdot 10^{23} \text{ mol}^{-1}$
摩尔气体常量：$R = 8{,}31$ J/(mol·K)；玻尔兹曼常量：$k = 1{,}38 \cdot 10^{-23}$ J/K
普朗克常量：$h \approx 6{,}626 \cdot 10^{-34}$ J·s（10-12年级教科书外拓展）
> fx-580VN X、fx-880BTG 计算器的 CONST 中内置常量。
`;
CN_I18N.zh.hoa=String.raw`
# 基本计算 |
## 物质的量 |
$n = \frac{m}{M}$，$n = \frac{N}{N_A}$，$N_A = 6{,}022 \cdot 10^{23} \text{ mol}^{-1}$
标准条件下的气体（25 °C，1 bar）：气体摩尔体积 24.79 L/mol，$n = \frac{V}{24{,}79}$
> 标准条件依据越南教科书《化学10》第83页：压强 1 bar，25 °C（298 K），溶液浓度 1 mol/L。除以 24.79 的算法、旧式 $\frac{V}{22{,}4}$（0 °C，1 atm）以及 $pV = nRT$（$R = 0{,}082$ L·atm/(mol·K) $= 8{,}314$ J/(mol·K)）均为教科书外拓展（10-12年级）。
## 溶液浓度 |
$C\% = \frac{m_{ct}}{m_{dd}} \cdot 100\%$
$C_M = \frac{n}{V}$（mol/L）
$C_M = \frac{10 \cdot D \cdot C\%}{M}$（$D$ 为密度，g/mL）
$m_{dd} = D \cdot V$
> 8-9年级复习内容，越南教科书《化学10-12》未再列出。
## 相对密度、产率 |
$d_{A/B} = \frac{M_A}{M_B}$，$d_{A/kk} = \frac{M_A}{29}$
$H = \frac{\text{实际量}}{\text{理论量}} \cdot 100\%$
> 8-9年级复习内容，越南教科书《化学10-12》未再列出。
## 守恒定律 |
质量守恒：$\sum m_{\text{反应前}} = \sum m_{\text{反应后}}$
元素守恒：每种元素原子的物质的量保持不变。
电子守恒（氧化还原反应）：$\sum n_{e \text{ 失}} = \sum n_{e \text{ 得}}$
电荷守恒（溶液）：$\sum n_{\text{正电荷}} = \sum n_{\text{负电荷}}$
> 解题方法，教科书外拓展（10-12年级）（质量守恒为8年级复习内容）。

# 原子结构 | 10
## 原子的组成 | 10
质量数 $A = Z + N$；中性原子：质子数 = 电子数 = $Z$。
原子符号：$^{A}_{Z}X$
$m_p \approx m_n \approx 1$ amu，$m_e \approx 0{,}00055$ amu；1 amu $= 1{,}661 \cdot 10^{-27}$ kg
## 平均相对原子质量 | 10
$\bar{A} = \frac{X \cdot a + Y \cdot b}{100}$（$X$、$Y$ 为质量数；$a$、$b$ 为各同位素原子数百分比）
## 核外电子排布 | 10
能量顺序（至 Z = 20，依据越南教科书《化学10》）：1s 2s 2p 3s 3p 4s 3d
最多容纳电子数：s 能级 2，p 6，d 10，f 14；第 $n$ 层有 $n^2$ 个原子轨道（$n \le 4$）
> 完整顺序 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p 及第 $n$ 层最多容纳 $2n^2$ 个电子：教科书外拓展。例外 Cr [Ar]3d⁵4s¹、Cu [Ar]3d¹⁰4s¹：越南教科书《化学12》第27课，第129页。
## 元素周期表 | 10
原子序数 = $Z$；周期序数 = 电子层数。
A族：族序数 = 最外层电子数（s区、p区元素）。
同一周期，随 $Z$ 增大：原子半径减小，电负性增大，金属性减弱。
同一A族，从上到下：原子半径增大，电负性减小，金属性增强。
## 化学键 | 10
电负性差 $\Delta\chi$（鲍林标度）：
$0 \le \Delta\chi < 0{,}4$：非极性共价键；$0{,}4 \le \Delta\chi < 1{,}7$：极性共价键；$\Delta\chi \ge 1{,}7$：离子键。
> 分类界限依据越南教科书《化学10》表12.1（第59页）；存在例外，如 HF、MnI₂。

# 氧化还原反应 | 10
## 氧化数 | 10
单质：0；H 通常为 $+1$；O 通常为 $-2$。
IA族金属：$+1$；IIA族：$+2$；Al：$+3$；分子中各元素氧化数之和为 0，离子中等于离子电荷。
> 例外：金属氢化物（H $-1$）、过氧化物（O $-1$）、OF₂（O $+2$）：教科书外拓展。
## 电子得失守恒法配平 | 10
1. 标出氧化数，找出还原剂和氧化剂。
2. 写出氧化过程（失电子）和还原过程（得电子）。
3. 乘以适当系数，使失电子总数等于得电子总数。
4. 填入系数，再配平其余元素。
> 还原剂失电子（氧化数升高），氧化剂得电子（氧化数降低）：“还原剂给出，氧化剂接受”。
## 氧化还原反应实例 | 10
\ce{2KMnO4 + 16HCl(đặc) -> 2KCl + 2MnCl2 + 5Cl2 + 8H2O}
\ce{Fe2O3 + 3CO ->[t^o] 2Fe + 3CO2}
\ce{Cu + 2H2SO4(đặc) ->[t^o] CuSO4 + SO2 + 2H2O}
> Cu 与稀 HNO₃（生成 NO）及浓 HNO₃（生成 NO₂）的反应：教科书外拓展。

# 能量、化学反应速率 | 10
## 反应焓变 | 10
由标准摩尔生成焓计算：$\Delta_rH^\circ_{298} = \sum \Delta_fH^\circ_{298}(\text{生成物}) - \sum \Delta_fH^\circ_{298}(\text{反应物})$
由键能计算（气态物质）：$\Delta_rH^\circ_{298} = \sum E_b(\text{反应物}) - \sum E_b(\text{生成物})$
热化学方程式，例如：\ce{N2 + O2 <=> 2NO}，$\Delta_rH^\circ_{298} = +180{,}6$ kJ
> $\Delta_rH < 0$：放热反应；$\Delta_rH > 0$：吸热反应。稳定单质的 $\Delta_fH^\circ_{298} = 0$。
## 化学反应速率 | 10
反应 $aA + bB \to cC + dD$：$\bar{v} = -\frac{1}{a} \cdot \frac{\Delta C_A}{\Delta t} = \frac{1}{d} \cdot \frac{\Delta C_D}{\Delta t}$
质量作用定律（基元反应）：$v = k \cdot C_A^a \cdot C_B^b$
范特霍夫规则：$\frac{v_{T+10}}{v_T} = \gamma$（$\gamma$ 为温度系数，取 2 到 4）
> 扩展式 $\frac{v_{T_2}}{v_{T_1}} = \gamma^{\frac{T_2 - T_1}{10}}$：教科书外拓展。

# 卤素 | 10
## 卤素的性质 | 10
\ce{Cl2 + H2 ->[as hoặc t^o] 2HCl}
\ce{2Fe + 3Cl2 ->[t^o] 2FeCl3}
\ce{Cl2 + 2NaOH -> NaCl + NaClO + H2O}
\ce{Cl2 + 2NaBr -> 2NaCl + Br2}
氧化性依次减弱：F₂ > Cl₂ > Br₂ > I₂
## 氯气的制备 | 10
\ce{MnO2 + 4HCl(đặc) ->[t^o] MnCl2 + Cl2 + 2H2O}
\ce{2KMnO4 + 16HCl(đặc) -> 2KCl + 2MnCl2 + 5Cl2 + 8H2O}
工业制法：\ce{2NaCl + 2H2O ->[đpdd, có màng ngăn] 2NaOH + H2 + Cl2}
## 卤化氢、卤离子 | 10
检验：\ce{AgNO3 + NaCl -> AgCl v + NaNO3}（白色沉淀）
酸性：HF < HCl < HBr < HI
> AgBr 浅黄色，AgI 黄色，AgF 可溶：教科书正文未明确表述。

# 化学平衡、pH | 11
## 平衡常数 | 11
$aA + bB \rightleftharpoons cC + dD$：$K_C = \frac{[C]^c[D]^d}{[A]^a[B]^b}$
> 固体的浓度不出现在 $K_C$ 表达式中（《化学11》第10页）。
勒夏特列原理：平衡向减弱外界条件改变的方向移动。
## pH | 11
$pH = -\lg[H^+]$，$[H^+] = 10^{-pH}$
$K_w = [H^+][OH^-] = 10^{-14}$（25 °C，“你知道吗”栏目）
$pH < 7$：酸性；$pH = 7$：中性；$pH > 7$：碱性。
> $pOH$、$pH + pOH = 14$：教科书外拓展。
## 布朗斯特 - 劳里酸碱质子理论 | 11
酸是给出质子（H⁺）的物质，碱是接受质子的物质。
\ce{NH3 + H2O <=> NH4^+ + OH^-}
\ce{CH3COOH + H2O <=> CH3COO^- + H3O^+}

# 氮、硫 | 11
## 氮及其化合物 | 11
\ce{N2 + 3H2 <=>[t^o, xt, p] 2NH3}
\ce{N2 + O2 <=>[t^o] 2NO}
\ce{4NH3 + 5O2 ->[t^o, Pt] 4NO + 6H2O}
\ce{NH4Cl + NaOH ->[t^o] NaCl + NH3 + H2O}
## 硫及其化合物 | 11
\ce{S + O2 ->[t^o] SO2}
\ce{2SO2 + O2 <=>[t^o, V2O5] 2SO3}（约 450 °C，1-2 bar）
用浓 H₂SO₄ 吸收 SO₃：\ce{H2SO4 + nSO3 -> H2SO4.nSO3}（发烟硫酸），用水稀释发烟硫酸得到 H₂SO₄
\ce{Cu + 2H2SO4 -> CuSO4 + SO2 + 2H2O}（浓、热 H₂SO₄）
硫酸根检验：\ce{BaCl2 + Na2SO4 -> BaSO4 v + 2NaCl}

# 有机化学基础 | 11
## 分子式 | 11
最简式（实验式）：$x : y : z = \frac{\%C}{12{,}0} : \frac{\%H}{1{,}0} : \frac{\%O}{16{,}0} = p : q : r$
分子式 $C_xH_yO_z = (C_pH_qO_r)_n$；相对分子质量取自质谱图中分子离子峰 $M^+$
> 不饱和度 $k = \frac{2x + 2 + t - y - u}{2}$（对 $C_xH_yO_zN_tX_u$）及 $\%C = \frac{12x}{M} \cdot 100\%$：教科书外拓展。
## 元素分析 | 11
$n_C = n_{CO_2}$，$n_H = 2n_{H_2O}$，$m_O = m_{\text{有机物}} - m_C - m_H - m_N$
> 按燃烧产物计算：教科书外拓展；教科书由元素质量分数确定分子式（《化学11》第70-72页）。
## 烃 | 11
烷烃 $C_nH_{2n+2}$，烯烃 $C_nH_{2n} \; (n \ge 2)$，炔烃 $C_nH_{2n-2} \; (n \ge 2)$，芳香烃（苯的同系物）$C_nH_{2n-6} \; (n \ge 6)$
\ce{CH4 + 2O2 ->[t^o] CO2 + 2H2O}
\ce{CH4 + Cl2 ->[as] CH3Cl + HCl}
\ce{CH2=CH2 + Br2 -> CH2Br-CH2Br}
\ce{CH2=CH2 + H2O ->[H3PO4, t^o] CH3CH2OH}
## 醇、酚 | 11
饱和一元链状醇：$C_nH_{2n+1}OH \; (n \ge 1)$
\ce{2C2H5OH + 2Na -> 2C2H5ONa + H2}
\ce{C2H5OH ->[H2SO4 đặc, 180 °C] CH2=CH2 + H2O}
燃烧：$C_nH_{2n+1}OH + \frac{3n}{2}O_2 \to nCO_2 + (n + 1)H_2O$
\ce{C6H5OH + NaOH -> C6H5ONa + H2O}
> 140 °C 时乙醇分子间脱水生成醚。甘油溶解 Cu(OH)₂ 形成绛蓝色溶液（用于检验含相邻羟基的多元醇）。
## 醛、羧酸 | 11
\ce{CH3CHO + 2[Ag(NH3)2]OH ->[t^o] CH3COONH4 + 2Ag + 3NH3 + H2O}
\ce{RCHO + 2Cu(OH)2 + NaOH ->[t^o] RCOONa + Cu2O v + 3H2O}
\ce{2CH3COOH + CaCO3 -> (CH3COO)2Ca + CO2 + H2O}
\ce{CH3COOH + C2H5OH <=>[H2SO4 đặc, t^o] CH3COOC2H5 + H2O}

# 12年级有机化学 | 12
## 酯、脂质 | 12
碱性条件下水解（皂化反应）：\ce{RCOOR' + NaOH ->[t^o] RCOONa + R'OH}
油脂：\ce{(RCOO)3C3H5 + 3NaOH ->[t^o] 3RCOONa + C3H5(OH)3}
> 饱和一元酯通式 $C_nH_{2n}O_2 \; (n \ge 2)$：教科书外拓展。油脂与 NaOH 的反应教科书以文字描述（第15页）。
## 糖类 | 12
葡萄糖、果糖：$C_6H_{12}O_6$；蔗糖、麦芽糖：$C_{12}H_{22}O_{11}$；淀粉、纤维素：$(C_6H_{10}O_5)_n$
\ce{C6H12O6 ->[enzyme] 2C2H5OH + 2CO2}
\ce{(C6H10O5)_n + nH2O ->[H^+, t^o hoặc enzyme] nC6H12O6}
\ce{2C6H12O6 + Cu(OH)2 -> (C6H11O6)2Cu + 2H2O}
> 蔗糖、淀粉分子式所在页码：未核实。
## 胺、氨基酸、蛋白质 | 12
氨基酸具有两性：\ce{H2NCH2COOH + HCl -> ClH3NCH2COOH}
\ce{H2NCH2COOH + NaOH -> H2NCH2COONa + H2O}
> 蛋白质在碱性条件下与 Cu(OH)₂ 作用显紫色（双缩脲反应）。饱和一元胺通式 $C_nH_{2n+3}N$：教科书外拓展。
## 聚合物 | 12
\ce{nCH2=CH2 ->[t^o, p, xt] (-CH2-CH2-)_n}
> 聚合度 $n = \frac{M_{\text{聚合物}}}{M_{\text{链节}}}$：教科书外拓展。

# 电化学、金属 | 12
## 原电池 | 12
$E^\circ_{pin} = E^\circ_{(+)} - E^\circ_{(-)} = E^\circ_{\text{正极}} - E^\circ_{\text{负极}}$
Zn - Cu 原电池：$E^\circ_{pin} = 0{,}340 - (-0{,}762) = 1{,}102$ V
金属活动性顺序（还原性依次减弱）：K、Ca、Na、Mg、Al、Zn、Fe、Ni、Sn、Pb、H₂、Cu、Ag、Au
> $E^\circ(M^{n+}/M) < 0$ 的金属能从 HCl、稀 H₂SO₄ 中置换出 H₂；$E^\circ < -0{,}414$ V 的金属能从水中置换出 H₂（《化学12》第92-93页）。
## 电解 | 12
\ce{2NaCl ->[đpnc] 2Na + Cl2}
\ce{2Al2O3 ->[đpnc, cryolite] 4Al + 3O2}
\ce{CuSO4 + H2O ->[đpdd] Cu + H2SO4 + 1/2O2}
> 放电顺序：阴极上氧化性较强的阳离子先被还原；阳极上还原性较强的阴离子先被氧化（《化学12》第81页）。法拉第定律 $m = \frac{AIt}{nF}$，$n_e = \frac{It}{F}$，$F = 96\,485$ C/mol：教科书外拓展（提高）。
## 金属 | 12
\ce{2Na + 2H2O -> 2NaOH + H2}
\ce{Cu + 2AgNO3 -> Cu(NO3)2 + 2Ag}
\ce{Fe + H2SO4(loãng) -> FeSO4 + H2}
Fe：$[Ar]3d^64s^2$；\ce{Fe -> Fe^{2+} + 2e}（$[Ar]3d^6$），\ce{Fe -> Fe^{3+} + 3e}（$[Ar]3d^5$）
> Al、Fe、Cr 在冷的浓 HNO₃ 和冷的浓 H₂SO₄ 中钝化。Al 与 NaOH 溶液反应生成 Na[Al(OH)₄]：教科书外拓展。
## 硬水 | 12
暂时硬度（含 $Ca(HCO_3)_2$、$Mg(HCO_3)_2$）、永久硬度、总硬度。
\ce{CaCO3 + CO2 + H2O <=> Ca(HCO3)2}
IIA族盐的热分解：\ce{MCO3 ->[t^o] MO + CO2}；\ce{M(NO3)2 ->[t^o] MO + 2NO2 + 1/2O2}
软化：降低 Ca²⁺、Mg²⁺ 的浓度。
> 煮沸 \ce{Ca(HCO3)2 ->[t^o] CaCO3 v + CO2 + H2O} 及用 Na₂CO₃ 软化（\ce{Ca^{2+} + CO3^{2-} -> CaCO3 v}）：教科书页码未核实（《化学12》第124页）。
## 离子检验 | 12
Fe³⁺：\ce{Fe^{3+} + 3OH^- -> Fe(OH)3 v}（红褐色）
Cu²⁺：Cu(OH)₂ 浅蓝色；NH₄⁺（11年级）：与 OH⁻ 共热放出有刺激性气味的气体
SO₄²⁻（11年级）：BaSO₄ 白色；CO₃²⁻：遇酸放出 CO₂ 气体
> Fe(OH)₂ 白色略带绿色，AgCl 白色：教科书正文未明确表述。
`;
CN_I18N.zh.sinh=String.raw`# 细胞、细胞分裂 | 10
## 有丝分裂 | 10
1 个细胞经有丝分裂产生 2 个子细胞，其染色体组成与母细胞相同（$2n$）。
1 个细胞连续有丝分裂 $k$ 次产生 $2^k$ 个子细胞；$a$ 个细胞：$a \cdot 2^k$ 个子细胞。
环境提供的染色体数：$a \cdot 2n(2^k - 1)$
每个细胞中的染色体数：间期（复制后）、前期、中期：$2n$ 条（含姐妹染色单体）；后期：$4n$ 条（无染色单体）；末期（每个子细胞）：$2n$ 条（无染色单体）。
> 越南教科书《生物10》第16课（第97-100页）仅描述各时期的变化；公式 $2^k$、$a \cdot 2n(2^k - 1)$ 及各时期染色体数均为推导所得，教科书未列出。
## 减数分裂 | 10
1 个初级精母细胞 $\to$ 4 个精子（$n$）；1 个初级卵母细胞 $\to$ 1 个卵细胞 + 3 个极体。
染色体数：减数第一次分裂产生 2 个含 $n$ 条染色体（含姐妹染色单体）的细胞；减数第二次分裂产生 4 个含 $n$ 条染色体（无染色单体）的细胞。
配子种类最多数（无交叉互换）：$2^n$
> 《生物10》第17课，第104-106页。公式 $2^n$ 为推导所得，教科书未列出。
## 微生物的生长 | 10
$N_t = N_0 \cdot 2^{t/g} = N_0 \cdot 2^n$
代时：$g = \frac{t}{n}$
> $N_0$ 为初始细胞数，$n$ 为时间 $t$ 内的分裂次数。例如大肠杆菌：$g = 20$ 分钟（《生物10》第21课，第124页）。

# 能量、物质代谢 | 10
## 细胞呼吸 | 10, 11
11年级：\ce{C6H12O6 + 6O2 -> 6CO2 + 6H2O} + 能量（热能 + ATP）
10年级：\ce{C6H12O6 + 2ATP + 6O2 -> 6CO2 + 6H2O} + 30-32 ATP + 热能
糖酵解：1 葡萄糖 $\to$ 2 丙酮酸 + 2 NADH + 2 ATP
每个乙酰辅酶A经三羧酸循环：2 CO₂、3 NADH、1 FADH₂、1 ATP
> 最适条件下 36-38 ATP；发酵产生 2 ATP（《生物10》第86-87页；《生物11》第38-39页）。
## 光合作用 | 10, 11
11年级：\ce{6CO2 + 12H2O ->[ánh sáng][lục lạp] C6H12O6 + 6O2 + 6H2O}
10年级：\ce{6H2O + 6CO2 ->[ánh sáng, hệ sắc tố, enzyme] C6H12O6 + 6O2}
> 释放的 O₂ 来自 H₂O（水的光解）。《生物11》第26页；《生物10》第89-90页。

# 遗传物质 | 12
## DNA 的结构 | 10, 12
DNA：$A = T$，$G = C$；$N = 2A + 2G = 2T + 2C$
$\%A + \%G = 50\%$
氢键数：$H = 2A + 3G$（A – T 之间 2 个氢键，G – C 之间 3 个氢键）
每个碱基对长 0.34 nm（3.4 Å）；每个螺旋周期 3.4 nm；直径 2 nm
长度：$L = \frac{N}{2} \cdot 3{,}4$ Å $= \frac{N}{2} \cdot 0{,}34$ nm
磷酸二酯键数（核苷酸之间的共价键）：$N - 2$
> 《生物10》第5课（第36-37页）；《生物12》第1课，图1.1（第6页）。公式 $N$、$L$、$H$、$N - 2$ 为推导所得；质量 $M = N \cdot 300$ 道尔顿：教科书外拓展。
## DNA 的复制 | 12
1 个 DNA 分子复制 $k$ 次产生 $2^k$ 个子代分子。
环境提供的核苷酸数：$N(2^k - 1)$
完全由新原料构成的子代分子数：$2^k - 2$
> 越南教科书《生物12》第1课（第6-8页）阐述半保留复制和碱基互补配对原则；上述公式为推导所得。
## 转录、翻译 | 12
转录时的碱基互补配对：A – U、T – A、G – C、C – G
遗传密码共 64 个三联体：61 个编码氨基酸，3 个为终止密码子（UAA、UAG、UGA）；AUG 为起始密码子，编码 Met。
mRNA 的核苷酸数：$rN = \frac{N}{2}$，$rA = T_{\text{模板链}}$，$rU = A_{\text{模板链}}$
mRNA 上的密码子数：$\frac{N}{6}$（含终止密码子）；编码氨基酸的密码子数：$\frac{N}{6} - 1$
合成 1 条多肽链环境提供的氨基酸数：$\frac{N}{6} - 1$
成熟多肽链中的氨基酸数：$\frac{N}{6} - 2$
> 适用于无内含子的基因；起始氨基酸被切除（原核生物中为甲酰甲硫氨酸）。以 $N$ 表示的公式为推导所得，教科书未列出（《生物12》第2课，第10-16页）。
## 基因突变 | 12
三种类型：一对核苷酸的替换、增添、缺失。
缺失或增添 1 对核苷酸：$N$ 减少或增加 2，$L$ 减少或增加 3.4 Å。
A – T 对替换为 G – C：$H$ 增加 1；G – C 替换为 A – T：$H$ 减少 1。
> 例如 5-BU 引起 A – T 替换为 G – C（《生物12》第24页）。$N$、$L$、$H$ 的计算为推导所得。
## 染色体数目变异 | 12
非整倍体：单体 $2n - 1$；三体 $2n + 1$；缺体 $2n - 2$
同源多倍体：$3n$、$4n$、$5n$；异源四倍体 $2n_A + 2n_B$；小麦为六倍体 $6n$
人类性染色体非整倍体：XXY（克兰费尔特综合征），XO（特纳综合征）；XXX 表型正常，可育
> 《生物12》第12课，第63-64页。四体 $2n + 2$ 及“单体类型最多 $n$ 种”：教科书外拓展。

# 遗传规律 | 12
## 一对相对性状的杂交 | 12
P：AA × aa $\to$ F₁：Aa；F₁ × F₁ $\to$ F₂：1AA : 2Aa : 1aa
完全显性：F₂ 表型 75% 显性 : 25% 隐性（3 : 1）；测交 1 : 1
## 多对相对性状的杂交（自由组合） | 12
两对基因：4 种配子，16 种组合，F₂ 表型 9 : 3 : 3 : 1
$n$ 对基因杂合：配子种类 $2^n$；F₂ 基因型种类 $3^n$；表型种类（完全显性）$2^n$；表型比 $(3:1)^n$
> 教科书仅给出两对基因的例子（《生物12》第43-44页）；以 $n$ 表示的一般形式为推导所得。
## 基因连锁、交叉互换 | 12
交换值（重组频率）：$f = \frac{\text{重组配子数}}{\text{配子总数}} \cdot 100\%$，$0 < f \le 50\%$
重组配子：每种 $\frac{f}{2}$；亲本型（连锁）配子：每种 $\frac{1 - f}{2}$。
> 测交中，$f$ 等于 Fa 中各重组表型比例之和（图11.2：8.5% + 8.5% = 17%）。基因间距离通过交换值计算（第58页）；约定 1% = 1 cM：教科书外拓展。
## 伴性遗传 | 12
XX – XY 型（人、哺乳动物、果蝇）：XX 为雌性，XY 为雄性。X 上的基因在 Y 上无等位基因时表现为交叉遗传。
Y 上的基因在 X 上无等位基因时表现为限雄遗传（父传子）。
> ZZ – ZW 型（鸟类、部分鱼类、部分昆虫）：ZZ 为雄性，ZW 为雌性；XX – XO 型（蝗虫）：XO 为雄性（《生物12》表10.1，第51-52页）。

# 种群遗传学 | 12
## 等位基因频率 | 12
$p(A) = \frac{2 \cdot AA + Aa}{2N}$，$q(a) = 1 - p$
按基因型比例 $x$AA : $y$Aa : $z$aa：$p = x + \frac{y}{2}$，$q = z + \frac{y}{2}$
## 哈迪 - 温伯格定律 | 12
平衡种群：$p^2$AA : $2pq$Aa : $q^2$aa，$(p + q)^2 = p^2 + 2pq + q^2 = 1$
种群平衡的判断（推导所得）：$x \cdot z = \left(\frac{y}{2}\right)^2$
成立条件：随机交配，种群足够大，无突变，各个体繁殖能力相同，与其他种群隔离。
> 《生物12》第18课，第92-93页。
## 自花传粉种群 | 12
由 $y$Aa 开始，连续自交 $n$ 代后：
Aa $= y\left(\frac{1}{2}\right)^n$；AA 增加量（= aa 增加量）$= \frac{y - y\left(\frac{1}{2}\right)^n}{2}$
> 表18.2（第94页）以全为 Aa 的种群计算：Aa $= \left(\frac{1}{2}\right)^n$，AA = aa $= \frac{1 - \left(\frac{1}{2}\right)^n}{2}$。

# 生态学 | 12
## 种群数量、种群密度 | 12
密度：单位面积或单位体积内的个体数，$d = \frac{N}{S}$（或 $\frac{N}{V}$）
$N_t = N_0 + B - D + I - E$
> $B$ 出生，$D$ 死亡，$I$ 迁入，$E$ 迁出（图24.8，第133页）。公式 $N_t$ 为推导所得。
## 种群增长 | 12
无限环境（生物潜能）：指数增长，J 形曲线。
有限环境：S 形曲线，在环境容纳量附近波动。
> 《生物12》第131、133页。形式 $N_t = N_0e^{rt}$，$r = b - d$：教科书外拓展。
## 生态效率 | 12
$H = \frac{E_{n+1}}{E_n} \cdot 100\%$
> 营养级之间能量传递的百分比：理论上约 10%，实际为 5-20%。生态金字塔的三种类型：数量、生物量、能量（《生物12》第158-159页）。
`;
/*CN_I18N_END*/
const CN_FIG=(()=>{
  const K='#1f3b70',B='#1f5fbf',O='#e67e22',G='#2e8b57',Gr='#9aa6b5',F='#e8effc',FO='#fdebd6';
  const n=v=>Math.round(v*10)/10;
  const S=(w,h,b)=>`<svg class="cnsvg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" font-family="LM Math,Times New Roman,serif" font-size="13">${b}</svg>`;
  const L=(x1,y1,x2,y2,c,w,d)=>`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${c||K}" stroke-width="${w||1.4}"${d?' stroke-dasharray="4 3"':''}/>`;
  const AH=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),l=7,s=.42;return`<path d="M${n(x2)},${n(y2)} L${n(x2-l*Math.cos(a-s))},${n(y2-l*Math.sin(a-s))} L${n(x2-l*Math.cos(a+s))},${n(y2-l*Math.sin(a+s))} Z" fill="${c||K}"/>`};
  const A=(x1,y1,x2,y2,c,w)=>L(x1,y1,x2,y2,c,w)+AH(x1,y1,x2,y2,c);
  const T=(x,y,t,o)=>{o=o||{};return`<text x="${n(x)}" y="${n(y)}" stroke="#fcfdff" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke" fill="${o.c||K}"${o.it===0?'':' font-style="italic"'}${o.a?` text-anchor="${o.a}"`:''}${o.s?` font-size="${o.s}"`:''}${o.sf?' font-family="Segoe UI,system-ui,sans-serif"':''}>${t}</text>`};
  const Tv=(x,y,t,o)=>T(x,y,t,Object.assign({it:0,sf:1,s:11},o||{}));
  const P=(d,c,w,f,dash)=>`<path d="${d}" stroke="${c||K}" stroke-width="${w||1.4}" fill="${f||'none'}"${dash?' stroke-dasharray="4 3"':''}/>`;
  const C=(x,y,r,c,f,w,dash)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" stroke="${c||K}" stroke-width="${w||1.4}" fill="${f||'none'}"${dash?' stroke-dasharray="4 3"':''}/>`;
  const D=(x,y,c)=>`<circle cx="${n(x)}" cy="${n(y)}" r="2.6" fill="${c||K}"/>`;
  /* trục tọa độ: gốc (ox,oy), khung [x0,x1]x[y0,y1] (px) */
  const AX=(ox,oy,x0,x1,y0,y1)=>A(x0,oy,x1,oy)+A(ox,y1,ox,y0)+T(x1-4,oy+15,'x',{a:'end'})+T(ox+7,y0+10,'y')+T(ox-5,oy+14,'O',{a:'end',s:12});
  /* đường cong y=f(x) trong tọa độ toán, tỉ lệ k px/đơn vị */
  const CV=(f,a,b,ox,oy,kx,ky,c,w,dash)=>{let d='',pen=false;for(let i=0;i<=160;i++){const x=a+(b-a)*i/160,y=f(x);if(!isFinite(y)||Math.abs(y*ky)>400){pen=false;continue}
      d+=(pen?'L':'M')+n(ox+x*kx)+','+n(oy-y*ky)+' ';pen=true}return P(d,c||B,w||2,null,dash)};
  const arc=(cx,cy,r,a0,a1,c,w)=>{const p=a=>[cx+r*Math.cos(a),cy-r*Math.sin(a)],[x0,y0]=p(a0),[x1,y1]=p(a1);return P(`M${n(x0)},${n(y0)} A${r},${r} 0 ${Math.abs(a1-a0)>Math.PI?1:0} 0 ${n(x1)},${n(y1)}`,c||O,w||1.3)};
  const tri=(pts,f)=>`<polygon points="${pts.map(p=>n(p[0])+','+n(p[1])).join(' ')}" fill="${f||'none'}" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const R=Math.PI/180;
  const FIG={};
  /* ---------- TOÁN ---------- */
  FIG['toan|Hàm số bậc hai']=S(280,200,AX(60,120,10,270,8,162)+CV(x=>.45*(x-2.5)**2-1.2,-.6,5.6,60,120,30,30)+L(135,12,135,160,O,1.2,1)+D(135,156)+
    T(142,158,'I',{c:O})+T(140,26,'x = −',{c:O,s:12})+T(178,22,'b',{c:O,s:10})+L(176,25,186,25,O,.8)+T(176,36,'2a',{c:O,s:10})+
    Tv(10,182,'Đỉnh I(−b/2a; −Δ/4a), trục đối xứng x = −b/2a',{c:O})+Tv(10,196,'a > 0: bề lõm hướng lên',{c:Gr}));
  FIG['toan|Dấu của tam thức bậc hai']=S(280,164,A(10,90,270,90)+T(262,105,'x',{a:'end'})+CV(x=>.5*(x-1)*(x-4),-1,6,40,90,30,22)+D(70,90,O)+D(160,90,O)+
    T(66,106,'x₁',{a:'end',c:O})+T(166,106,'x₂',{c:O})+Tv(36,70,'f(x) > 0',{c:G})+Tv(206,70,'f(x) > 0',{c:G})+Tv(92,134,'f(x) < 0',{c:'#c0392b'})+Tv(10,158,'a > 0, Δ > 0: "trong trái, ngoài cùng"',{c:Gr}));
  FIG['toan|Giá trị lượng giác góc 0° đến 180°']=S(260,150,A(10,120,250,120)+A(130,145,130,8)+arc(130,120,95,0,Math.PI,K,1.3)+(()=>{const a=55*R,x=130+95*Math.cos(a),y=120-95*Math.sin(a);
    return L(130,120,x,y,B,1.8)+D(x,y,B)+L(x,y,x,120,Gr,1,1)+L(x,y,130,y,Gr,1,1)+T(x+5,y-4,'M(x₀; y₀)',{c:B,s:12})+arc(130,120,22,0,a,O)+T(156,112,'α',{c:O})+
    T(x,135,'cos α',{a:'middle',s:11,c:G})+T(126,y+4,'sin α',{a:'end',s:11,c:G})})()+T(228,135,'1',{s:11})+T(24,135,'−1',{s:11})+T(136,22,'1',{s:11}));
  const triABC=(extra)=>{const Ap=[70,20],Bp=[20,130],Cp=[240,130];return tri([Ap,Bp,Cp],F)+T(66,15,'A',{it:0})+T(8,142,'B',{it:0})+T(244,142,'C',{it:0})+extra};
  FIG['toan|Định lí côsin']=S(260,168,triABC(T(130,145,'a',{a:'middle',c:B})+T(160,70,'b',{c:B})+T(36,72,'c',{c:B})+arc(70,20,18,-114.4*R,-32.9*R,O)+
    Tv(10,162,'a² = b² + c² − 2bc·cos A',{c:K,s:11.5})));
  FIG['toan|Định lí sin']=(()=>{const cx=130,cy=88,r=68,p=a=>[cx+r*Math.cos(a*R),cy-r*Math.sin(a*R)],Ap=p(100),Bp=p(215),Cp=p(325);
    return S(260,165,C(cx,cy,r,Gr)+tri([Ap,Bp,Cp],F)+D(cx,cy)+T(cx+4,cy-4,'O',{it:0,s:11})+L(cx,cy,Cp[0],Cp[1],O,1.2,1)+T(cx+28,cy+10,'R',{c:O})+
      T(Ap[0]-4,Ap[1]-6,'A',{it:0})+T(Bp[0]-14,Bp[1]+12,'B',{it:0})+T(Cp[0]+4,Cp[1]+12,'C',{it:0})+T(cx,Bp[1]+28,'a',{a:'middle',c:B}))})();
  FIG['toan|Diện tích tam giác']=S(260,150,triABC(L(70,20,70,130,O,1.3,1)+P('M70,122 L78,122 L78,130',O,1)+T(76,84,'h',{c:O})+T(84,88,'a',{c:O,s:9})+T(130,145,'a',{a:'middle',c:B})+
    Tv(150,40,'S = ½·a·hₐ',{s:12})+Tv(150,56,'= ½·b·c·sin A',{s:12})));
  FIG['toan|Độ dài đường trung tuyến']=S(260,150,triABC(L(70,20,130,130,O,1.6)+D(130,130,O)+T(126,145,'M',{it:0,c:O})+T(104,76,'m',{c:O})+T(113,80,'a',{c:O,s:9})+
    Tv(150,40,'M là trung điểm BC',{c:Gr})));
  FIG['toan|Tổng, hiệu hai vectơ']=S(260,158,`<polygon points="30,120 180,120 230,30 80,30" fill="${F}" stroke="none"/>`+A(30,120,180,120,B,1.8)+A(30,120,80,30,G,1.8)+L(180,120,230,30,Gr,1,1)+L(80,30,230,30,Gr,1,1)+A(30,120,230,30,O,2)+
    T(16,130,'A',{it:0})+T(184,134,'B',{it:0})+T(236,30,'C',{it:0})+T(70,24,'D',{it:0})+Tv(10,154,'quy tắc hình bình hành: AB + AD = AC (vectơ)',{c:Gr}));
  FIG['toan|Tích vô hướng']=S(260,130,A(30,110,220,110,B,1.8)+A(30,110,140,25,G,1.8)+arc(30,110,34,0,38*R,O)+T(70,96,'α',{c:O})+T(200,126,'a',{c:B})+T(130,22,'b',{c:G})+L(140,25,140,110,Gr,1,1)+
    Tv(150,60,'a·b = |a|·|b|·cos α',{s:12}));
  FIG['toan|Đường tròn']=S(260,160,AX(40,140,10,250,8,158)+C(150,70,48,B,null,2)+D(150,70)+L(150,70,184,36,O,1.4)+T(170,62,'R',{c:O})+T(140,86,'I(a; b)',{it:0,s:12})+
    L(150,70,150,140,Gr,1,1)+L(40,70,150,70,Gr,1,1)+T(150,154,'a',{a:'middle',s:11})+T(34,74,'b',{a:'end',s:11}));
  FIG['toan|Ba đường conic']=S(280,166,A(10,75,270,75)+A(140,145,140,6)+`<ellipse cx="140" cy="75" rx="110" ry="58" fill="none" stroke="${B}" stroke-width="2"/>`+D(55,75,O)+D(225,75,O)+T(48,92,'F₁',{c:O})+T(222,92,'F₂',{c:O})+
    T(196,70,'a',{c:G})+L(140,72,250,72,G,1,1)+T(144,48,'b',{c:G})+L(143,75,143,17,G,1,1)+Tv(14,162,'Elip: MF₁ + MF₂ = 2a, c² = a² − b²',{c:Gr}));
  FIG['toan|Hệ thức cơ bản']=S(220,186,A(10,90,210,90)+A(105,165,105,6)+C(105,90,70,K)+(()=>{const a=40*R,x=105+70*Math.cos(a),y=90-70*Math.sin(a);return L(105,90,x,y,B,1.8)+D(x,y,B)+
    L(x,y,x,90,G,1.4)+L(x,y,105,y,G,1,1)+arc(105,90,20,0,a,O)+T(130,84,'α',{c:O})+T(x+4,y-4,'M',{it:0,c:B})+T(x+3,104,'cos α',{s:11,c:G})+T(100,y+4,'sin α',{a:'end',s:11,c:G})})()+
    Tv(10,182,'sin²α + cos²α = 1',{c:K,s:12}));
  FIG['toan|Hàm số lượng giác']=S(300,170,AX(80,70,6,296,6,134)+CV(Math.sin,-Math.PI,2*Math.PI,80,70,22,40,B)+CV(Math.cos,-Math.PI,2*Math.PI,80,70,22,40,O,1.6,1)+
    T(80+Math.PI*22,88,'π',{a:'middle',s:11})+T(80+2*Math.PI*22,88,'2π',{a:'middle',s:11})+T(80-Math.PI*22,88,'−π',{a:'middle',s:11})+T(76,34,'1',{a:'end',s:11})+T(76,114,'−1',{a:'end',s:11})+Tv(10,152,'y = sin x (liền)',{c:B})+Tv(10,166,'y = cos x (nét đứt), chu kì 2π',{c:O}));
  FIG['toan|Hàm số mũ, lôgarit']=S(240,180,AX(70,130,8,232,6,176)+CV(x=>2**x,-2.2,2.1,70,130,28,28,B)+CV(x=>Math.log2(x),.06,5.5,70,130,28,28,O)+CV(x=>x,-2.2,4,70,130,28,28,Gr,1,1)+
    Tv(132,20,'y = aˣ (a > 1)',{c:B})+Tv(150,124,'y = logₐx',{c:O})+Tv(170,60,'y = x',{c:Gr}));
  FIG['toan|Đường tiệm cận']=S(260,188,AX(60,110,8,252,6,166)+L(120,6,120,166,O,1.2,1)+L(8,70,252,70,O,1.2,1)+CV(x=>1.3+.9/(x-2),2.04,6.4,60,110,30,30,B)+CV(x=>1.3+.9/(x-2),-1.8,1.72,60,110,30,30,B)+
    T(124,160,'x = x₀',{c:O,s:11})+T(250,86,'y = y₀',{c:O,s:11,a:'end'})+Tv(8,184,'tiệm cận đứng x = x₀, tiệm cận ngang y = y₀',{c:Gr}));
  FIG['toan|Diện tích hình phẳng']=(()=>{const f=x=>.18*x*x+.6,ox=30,oy=130,k=30,a=1,b=5;let d=`M${ox+a*k},${oy} `;for(let i=0;i<=40;i++){const x=a+(b-a)*i/40;d+=`L${n(ox+x*k)},${n(oy-f(x)*k)} `}d+=`L${ox+b*k},${oy} Z`;
    return S(260,150,`<path d="${d}" fill="${FO}" stroke="none"/>`+AX(ox,oy,8,252,6,146)+CV(f,-.5,6.8,ox,oy,k,k,B)+L(ox+a*k,oy,ox+a*k,oy-f(a)*k,O,1.2,1)+L(ox+b*k,oy,ox+b*k,oy-f(b)*k,O,1.2,1)+
      T(ox+a*k,oy+15,'a',{a:'middle'})+T(ox+b*k,oy+15,'b',{a:'middle'})+T(108,112,'S',{c:O})+Tv(60,24,'S = ∫ₐᵇ |f(x)| dx',{s:12})+T(232,40,'y = f(x)',{c:B,s:12,a:'end'}))})();
  FIG['toan|Định nghĩa, ý nghĩa']=S(260,176,AX(40,130,8,252,6,156)+CV(x=>.12*x*x*x-.6*x*x+1.2*x+1.2,-.5,6.4,40,130,30,22,B)+(()=>{const x0=4.5,f=x=>.12*x**3-.6*x*x+1.2*x+1.2,df=x=>.36*x*x-1.2*x+1.2,y0=f(x0),m=df(x0)*22/30;
    const px=40+x0*30,py=130-y0*22;return L(px-55,py+55*m,px+50,py-50*m,O,1.4)+D(px,py,O)+T(px+7,py+18,'M₀',{c:O})+L(px,py,px,130,Gr,1,1)+T(px,144,'x₀',{a:'middle',s:11})})()+
    Tv(10,172,"hệ số góc tiếp tuyến tại M₀ là f′(x₀)",{c:Gr}));
  FIG['toan|Tính đơn điệu, cực trị']=S(260,190,AX(40,95,8,252,6,156)+CV(x=>.25*(x**3)-1.6*x+.0,-2.9,2.9,130,95,28,22,B)+(()=>{const xc=-Math.sqrt(1.6/.75),yc=.25*xc**3-1.6*xc;const P1=[130+xc*28,95-yc*22],P2=[130-xc*28,95+yc*22];
    return D(P1[0],P1[1],O)+D(P2[0],P2[1],O)+Tv(P1[0]-14,P1[1]-8,'CĐ',{c:O})+Tv(P2[0]-8,P2[1]+16,'CT',{c:O})})()+Tv(10,172,"f′ đổi dấu + → −: cực đại",{c:Gr,s:10.5})+Tv(10,186,"f′ đổi dấu − → +: cực tiểu",{c:Gr,s:10.5}));
  FIG['toan|Thể tích khối chóp, lăng trụ']=S(300,160,(()=>{const A=[40,130],Bq=[150,130],Cq=[190,100],Dq=[80,100],Sq=[115,18],H=[115,115];
    return `<polygon points="${[A,Bq,Cq,Dq].map(p=>p.join(',')).join(' ')}" fill="${F}" stroke="none"/>`+L(...A,...Bq)+L(...Bq,...Cq)+L(...Cq,...Dq,K,1.2,1)+L(...Dq,...A,K,1.2,1)+L(...Sq,...A)+L(...Sq,...Bq)+L(...Sq,...Cq)+L(...Sq,...Dq,K,1.2,1)+
      L(...Sq,...H,O,1.3,1)+D(...H,O)+T(120,72,'h',{c:O})+T(110,12,'S',{it:0})+T(80,122,'B',{c:B,s:11})+Tv(200,60,'V = ⅓·B·h',{s:12})+Tv(200,78,'(lăng trụ: V = B·h)',{c:Gr,s:10.5})})());
  FIG['toan|Khối tròn xoay']=S(300,150,`<ellipse cx="55" cy="120" rx="40" ry="11" fill="${F}" stroke="${K}" stroke-width="1.4"/>`+L(15,120,55,22)+L(95,120,55,22)+L(55,22,55,120,O,1.2,1)+L(55,120,95,120,O,1.2)+T(59,76,'h',{c:O})+T(74,116,'r',{c:O})+Tv(30,146,'nón',{c:Gr})+
    `<ellipse cx="150" cy="30" rx="38" ry="10" fill="${F}" stroke="${K}" stroke-width="1.4"/><ellipse cx="150" cy="120" rx="38" ry="10" fill="none" stroke="${K}" stroke-width="1.4"/>`+L(112,30,112,120)+L(188,30,188,120)+L(150,30,188,30,O,1.2)+T(166,24,'r',{c:O})+T(192,80,'h',{c:O})+Tv(130,146,'trụ',{c:Gr})+
    C(250,75,42,K,F)+`<ellipse cx="250" cy="75" rx="42" ry="11" fill="none" stroke="${K}" stroke-width="1" stroke-dasharray="4 3"/>`+D(250,75)+L(250,75,292,75,O,1.3)+T(270,61,'R',{c:O})+Tv(236,146,'cầu',{c:Gr}));
  /* ---------- VẬT LÝ ---------- */
  FIG['ly|Ném ngang']=S(280,160,L(20,30,20,140,K,2)+L(10,140,270,140,K,1.6)+A(20,30,70,30,O,1.8)+T(46,24,'v₀',{c:O})+CV(x=>-2.525*x*x,0,6.6,20,30,34,1,B,2,1)+D(20,30,B)+
    L(8,30,8,140,Gr,1)+T(14,96,'H',{a:'middle'})+L(20,152,244,152,Gr,1)+T(130,150,'L',{a:'middle'})+Tv(40,102,'x = v₀t,  y = ½gt²',{s:11.5})+Tv(40,120,'L = v₀·√(2H/g)',{s:11.5}));
  FIG['ly|Ném xiên']=S(280,150,L(10,130,270,130,K,1.6)+CV(x=>x*1.2-x*x*.2,0,6,24,130,40,30,B,2)+A(24,130,74,70,O,1.8)+arc(24,130,24,0,50*R,O)+T(52,122,'α',{c:O})+T(60,80,'v₀',{c:O})+
    L(144,130,144,130-1.8*30,Gr,1,1)+T(150,100,'H',{})+L(24,142,264,142,Gr,1)+T(144,140,'L',{a:'middle'})+Tv(176,40,'H = v₀²sin²α / 2g',{s:11})+Tv(176,56,'L = v₀²sin 2α / g',{s:11}));
  FIG['ly|Moment lực, cân bằng']=S(260,130,`<polygon points="70,92 58,118 82,118" fill="${F}" stroke="${K}" stroke-width="1.4"/>`+L(20,86,240,86,K,4)+D(70,86,O)+T(64,78,'O',{it:0,c:O})+A(210,86,210,30,B,2)+T(216,40,'F',{c:B})+
    L(70,100,210,100,O,1,1)+T(140,114,'d',{c:O,a:'middle'})+Tv(120,26,'M = F·d',{s:12})+Tv(14,128,'d: khoảng cách từ trục quay đến giá của lực',{c:Gr,s:10.5}));
  FIG['ly|Dao động điều hòa']=S(290,150,AX(30,75,8,284,6,146)+CV(t=>Math.cos(t),0,4*Math.PI,30,75,19.5,50,B)+L(30,25,280,25,Gr,1,1)+L(30,125,280,125,Gr,1,1)+T(24,29,'A',{a:'end',s:12})+T(24,129,'−A',{a:'end',s:12})+
    L(30,140,30+2*Math.PI*19.5,140,O,1.2)+T(30+Math.PI*19.5,138,'T',{c:O,a:'middle'})+Tv(160,145,'x = A·cos(ωt + φ)',{s:11}));
  FIG['ly|Con lắc lò xo, con lắc đơn']=S(280,160,L(20,10,120,10,K,2.5)+L(70,10,40,110,K,1.4)+L(70,10,70,120,Gr,1,1)+arc(70,10,30,-Math.PI/2,-Math.PI/2-17*R,O)+T(56,50,'α',{c:O})+C(40,110,9,K,F)+T(46,70,'l',{})+
    L(160,14,270,14,K,2.5)+P('M215,14 l0,8 l-9,5 l18,8 l-18,8 l18,8 l-18,8 l18,8 l-9,5 l0,8',K,1.4)+`<rect x="200" y="88" width="30" height="22" fill="${F}" stroke="${K}" stroke-width="1.4"/>`+T(236,104,'m',{})+T(226,56,'k',{})+
    Tv(14,150,'T = 2π√(l/g)',{s:11.5})+Tv(170,150,'T = 2π√(m/k)',{s:11.5}));
  FIG['ly|Bước sóng, tốc độ truyền']=S(290,120,A(10,60,284,60)+CV(x=>Math.sin(x),0,5*Math.PI,20,60,16.5,32,B)+L(20+Math.PI/2*16.5,22,20+2.5*Math.PI*16.5,22,O,1.3)+AH(60,22,20+Math.PI/2*16.5,22,O)+AH(60,22,20+2.5*Math.PI*16.5,22,O)+
    T(20+1.5*Math.PI*16.5,16,'λ',{c:O,a:'middle'})+Tv(160,112,'λ = v·T = v / f',{s:12}));
  FIG['ly|Sóng dừng']=S(290,120,L(16,20,16,100,K,3)+L(274,20,274,100,K,3)+CV(x=>Math.sin(x),0,4*Math.PI,16,60,20.6,34,B)+CV(x=>-Math.sin(x),0,4*Math.PI,16,60,20.6,34,B,1.4,1)+
    [0,1,2,3,4].map(k=>D(16+k*Math.PI*20.6,60,O)).join('')+T(16+Math.PI*20.6,78,'N',{c:O,a:'middle',it:0})+T(16+Math.PI/2*20.6,20,'B',{c:G,a:'middle',it:0})+
    L(16,112,16+Math.PI*20.6,112,O,1)+T(16+Math.PI/2*20.6,110,'λ/2',{c:O,a:'middle',s:11})+Tv(150,116,'hai đầu cố định: L = n·λ/2',{s:11}));
  FIG['ly|Ghép điện trở']=S(290,110,'<g transform="translate(0,12)">'+(()=>{const Rz=(x,y,t)=>`<rect x="${x}" y="${y-7}" width="34" height="14" fill="${F}" stroke="${K}" stroke-width="1.4"/>`+T(x+17,y-11,t,{a:'middle',s:11});
    return L(10,30,40,30)+Rz(40,30,'R₁')+L(74,30,94,30)+Rz(94,30,'R₂')+L(128,30,150,30)+Tv(14,58,'nối tiếp: R = R₁ + R₂',{s:11})+
      L(170,30,190,30)+L(190,14,190,46)+L(190,14,206,14)+Rz(206,14,'R₁')+L(240,14,256,14)+L(190,46,206,46)+Rz(206,46,'R₂')+L(240,46,256,46)+L(256,14,256,46)+L(256,30,280,30)+
      Tv(120,84,'song song: 1/R = 1/R₁ + 1/R₂',{s:11})+D(190,30)+D(256,30)})()+'</g>');
  FIG['ly|Chuyển động tròn đều']=S(240,160,C(110,80,60,K)+D(110,80)+T(104,76,'O',{it:0,a:'end',s:11})+(()=>{const a=60*R,x=110+60*Math.cos(a),y=80-60*Math.sin(a);return L(110,80,x,y,Gr,1,1)+D(x,y,B)+
    A(x,y,x+50*Math.sin(a),y+50*Math.cos(a),B,1.8)+T(x+50*Math.sin(a)+4,y+50*Math.cos(a),'v',{c:B})+A(x,y,x-30*Math.cos(a),y+30*Math.sin(a),O,1.8)+T(x-26,y+20,'aₕₜ',{c:O,a:'end'})+T(132,66,'r',{})})()+
    Tv(14,156,'aₕₜ = v²/r = ω²r, hướng vào tâm',{s:11}));
  FIG['ly|Lực từ, cảm ứng từ']=S(260,140,`<rect x="20" y="20" width="220" height="100" fill="${F}" stroke="none"/>`+[40,80,120,160,200].map(x=>[40,80].map(y=>`<text x="${x}" y="${y+18}" fill="${Gr}" font-size="14" text-anchor="middle">×</text>`).join('')).join('')+
    A(20,70,236,70,O,2.2)+T(228,62,'I',{c:O})+A(130,70,130,26,B,2)+T(136,34,'F',{c:B})+Tv(24,136,'B hướng vào trong (×); F = B·I·L·sin α',{s:11}));
  /* ---------- HÓA ---------- */
  FIG['hoa|Thành phần nguyên tử']=S(240,150,C(120,75,62,Gr,null,1,1)+C(120,75,36,Gr,null,1,1)+`<circle cx="120" cy="75" r="13" fill="${FO}" stroke="${O}" stroke-width="1.4"/>`+Tv(120,79,'p, n',{a:'middle',c:O,s:10})+
    D(120,39,B)+D(84,75,B)+D(173,43,B)+D(62,100,B)+D(160,123,B)+Tv(170,140,'electron (−)',{c:B})+Tv(4,14,'hạt nhân: proton (+), neutron',{c:O}));
  FIG['hoa|Pin điện hóa']=S(290,160,`<path d="M20,70 L20,140 L110,140 L110,70" fill="#eef6ff" stroke="${K}" stroke-width="1.4"/><path d="M180,70 L180,140 L270,140 L270,70" fill="#eef6ff" stroke="${K}" stroke-width="1.4"/>`+
    `<rect x="50" y="50" width="14" height="76" fill="#b8bfc8" stroke="${K}"/><rect x="226" y="50" width="14" height="76" fill="#d68a4c" stroke="${K}"/>`+P('M96,84 L96,62 L194,62 L194,84',K,6,null)+P('M96,84 L96,62 L194,62 L194,84','#fff',3.6,null)+
    L(57,50,57,22)+L(233,50,233,22)+L(57,22,233,22)+A(110,22,180,22,B,1.6)+T(145,16,'e',{c:B,a:'middle'})+T(42,46,'Zn',{it:0,a:'end',s:12})+T(248,46,'Cu',{it:0,s:12})+
    Tv(28,156,'anode (−)',{c:K})+Tv(190,156,'cathode (+)',{c:K})+Tv(117,80,'cầu muối',{c:Gr,s:10})+Tv(26,104,'Zn²⁺',{s:10})+Tv(190,104,'Cu²⁺',{s:10}));
  FIG['hoa|Điện phân']=S(260,164,`<path d="M40,50 L40,140 L220,140 L220,50" fill="#eef6ff" stroke="${K}" stroke-width="1.4"/>`+`<rect x="76" y="36" width="12" height="80" fill="#9aa6b5" stroke="${K}"/><rect x="172" y="36" width="12" height="80" fill="#9aa6b5" stroke="${K}"/>`+
    L(82,36,82,14)+L(178,36,178,14)+L(82,14,118,14)+L(142,14,178,14)+L(118,6,118,22,K,2)+L(142,10,142,18,K,2)+T(110,10,'−',{it:0,a:'end'})+T(150,10,'+',{it:0})+
    Tv(54,132,'cathode: khử',{s:10})+Tv(152,132,'anode: oxi hóa',{s:10})+Tv(40,160,'m = A·I·t / (n·F)',{s:11}));
  FIG['hoa|Liên kết hóa học']=S(280,110,C(50,50,22,B,'#eef6ff')+T(50,55,'Na⁺',{it:0,a:'middle',s:12})+C(120,50,26,G,'#eaf7ef')+T(120,55,'Cl⁻',{it:0,a:'middle',s:12})+Tv(40,100,'liên kết ion',{c:Gr})+
    `<ellipse cx="215" cy="50" rx="50" ry="26" fill="#fff8ef" stroke="${O}" stroke-width="1.2"/>`+T(186,55,'H',{it:0,a:'middle'})+T(244,55,'Cl',{it:0,a:'middle'})+D(210,48,K)+D(218,48,K)+Tv(176,100,'cộng hóa trị',{c:Gr}));
  /* ---------- SINH ---------- */
  FIG['sinh|Cấu trúc ADN']=S(290,130,(()=>{let s='';const pr=[['A','T'],['G','C'],['T','A'],['C','G'],['A','T'],['G','C']];
    s+=L(20,30,270,30,B,3)+L(20,100,270,100,G,3);pr.forEach((p,i)=>{const x=40+i*42;s+=L(x,30,x,100,Gr,1.2)+`<rect x="${x-11}" y="38" width="22" height="18" rx="3" fill="#eef6ff" stroke="${B}"/>`+`<rect x="${x-11}" y="74" width="22" height="18" rx="3" fill="#eaf7ef" stroke="${G}"/>`+
      T(x,51,p[0],{it:0,a:'middle',s:12})+T(x,87,p[1],{it:0,a:'middle',s:12})+T(x,67,p[0]+p[1]==='AT'||p[0]+p[1]==='TA'?'=':'≡',{it:0,a:'middle',s:11,c:O})});
    return s+T(272,26,"3′",{it:0,s:10})+T(4,26,"5′",{it:0,s:10})+T(272,114,"5′",{it:0,s:10})+T(4,114,"3′",{it:0,s:10})+Tv(20,126,'A = T (2 liên kết H), G ≡ C (3 liên kết H)',{c:Gr,s:10.5})})());
  FIG['sinh|Nguyên phân']=S(280,124,(()=>{const cell=(x,y,r)=>C(x,y,r,B,'#eef6ff');return cell(30,55,20)+A(54,55,80,55,O)+cell(100,35,15)+cell(100,75,15)+A(120,55,144,55,O)+
    [20,45,65,90].map(y=>cell(166,y,10)).join('')+A(184,55,206,55,O)+Tv(214,60,'2ᵏ tế bào',{c:K,s:12})+Tv(14,120,'mỗi lần nguyên phân: 1 → 2 (2n → 2n)',{c:Gr,s:10.5})})());
  FIG['sinh|Lai một cặp tính trạng']=S(220,172,(()=>{let s='';const x0=70,y0=30,w=60;s+=`<rect x="${x0}" y="${y0}" width="${2*w}" height="${2*w}" fill="#fff" stroke="${K}" stroke-width="1.4"/>`+L(x0+w,y0,x0+w,y0+2*w)+L(x0,y0+w,x0+2*w,y0+w);
    s+=T(x0+w/2,y0-8,'A',{a:'middle',it:0})+T(x0+1.5*w,y0-8,'a',{a:'middle',it:0})+T(x0-10,y0+w/2+4,'A',{a:'end',it:0})+T(x0-10,y0+1.5*w+4,'a',{a:'end',it:0});
    [['AA',0,0],['Aa',1,0],['Aa',0,1],['aa',1,1]].forEach(([g,i,j])=>{s+=`<rect x="${x0+i*w+3}" y="${y0+j*w+3}" width="${w-6}" height="${w-6}" fill="${g==='aa'?'#eaf7ef':FO}" stroke="none"/>`+T(x0+i*w+w/2,y0+j*w+w/2+5,g,{a:'middle',it:0,s:14})});
    return s+Tv(8,168,'F₁ × F₁: 1AA : 2Aa : 1aa',{s:11})})());
  FIG['sinh|Hiệu suất sinh thái']=S(260,150,(()=>{const lv=[['Sinh vật tiêu thụ bậc 2',60,'#fdebd6'],['Sinh vật tiêu thụ bậc 1',120,'#eaf7ef'],['Sinh vật sản xuất',190,'#eef6ff']];let s='';
    lv.forEach(([t,w,f],i)=>{const y=20+i*38;s+=`<rect x="${130-w/2}" y="${y}" width="${w}" height="32" fill="${f}" stroke="${K}" stroke-width="1.2"/>`+Tv(130,y+20,t,{a:'middle',s:10})});
    return s+Tv(220,64,'~10%',{c:O,s:11})+A(212,92,212,58,O,1.4)+Tv(12,146,'năng lượng giảm dần qua mỗi bậc dinh dưỡng',{c:Gr,s:10.5})})());
  return FIG})();

const CN=(()=>{
  const $=s=>document.querySelector(s),E=s=>TEX.esc(String(s==null?'':s));
  const SUB=[{k:'toan',t:'Toán'},{k:'ly',t:'Vật lý'},{k:'hoa',t:'Hóa học'},{k:'sinh',t:'Sinh học'},{k:'luu',t:'★ Đã lưu'}];
  const KEY='mtct-camnang';let S={sub:'toan',lop:'',saved:[],open:{},bth:false};
  try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
  const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify({sub:S.sub,lop:S.lop,saved:S.saved,open:S.open,pos:S.pos}))}catch(e){}};
  const bo=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
  const slug=s=>bo(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  /* đọc dữ liệu: # chủ đề | lớp, ## mục | lớp, dòng công thức, > ghi chú */
  /* bản dịch (CN_I18N) khớp từng dòng với bản tiếng Việt; id, hình, mục đã lưu luôn theo bản tiếng Việt */
  const DC={},lg=()=>(window.ISA_LANG&&ISA_LANG.get())||'vi';
  const TR=v=>{const L=lg();if(L==='vi'||!window.ISA_LANG)return v;const r=ISA_LANG.tr(v);return r==null?v:r};
  function load(){const L=lg();if(DC[L])return DC[L];const D={};
    for(const k in CN_SRC){const V=CN_SRC[k].split('\n'),Tr=L!=='vi'&&typeof CN_I18N!=='undefined'&&CN_I18N[L]&&CN_I18N[L][k]?CN_I18N[L][k].split('\n'):null,ok=!!Tr&&Tr.length===V.length;
      const TT=[];let t=null,it=null;
      V.forEach((raw,i)=>{const l=raw.trim();if(!l)return;const x=ok?Tr[i].trim():l;
        let m=/^#\s+(.+?)\s*\|\s*(\d*)$/.exec(l);if(m&&!l.startsWith('##')){const mx=/^#\s+(.+?)\s*\|/.exec(x);t={t:mx?mx[1]:m[1],tv:m[1],lop:m[2],id:k+'/'+slug(m[1]),items:[]};TT.push(t);return}
        m=/^##\s+(.+?)\s*\|\s*([\d, ]*)$/.exec(l);if(m){const mx=/^##\s+(.+?)\s*\|/.exec(x);it={t:mx?mx[1]:m[1],tv:m[1],lop:m[2].trim()||t.lop,id:k+'/'+slug(t.tv)+'/'+slug(m[1]),sub:k,top:t.t,L:[]};t.items.push(it);return}
        if(it)it.L.push(x)});
      D[k]=TT}
    return DC[L]=D}
  const lopOk=x=>!S.lop||!x||String(x).split(/\s*,\s*/).includes(S.lop);
  /* nhãn hình minh họa và chữ trên mũi tên phương trình hóa học theo ngôn ngữ giao diện (góp ý 08/12/2026) */
  const FIG_TR={"Đỉnh I(−b/2a; −Δ/4a), trục đối xứng x = −b/2a": ["Vertex I(−b/2a; −Δ/4a), axis of symmetry x = −b/2a", "顶点 I(−b/2a; −Δ/4a)，对称轴 x = −b/2a"], "a > 0: bề lõm hướng lên": ["a > 0: opens upward", "a > 0：开口向上"], "a > 0, Δ > 0: \"trong trái, ngoài cùng\"": ["a > 0, Δ > 0: opposite sign between the roots, same sign outside", "a > 0, Δ > 0：两根之间异号，两根之外同号"], "M là trung điểm BC": ["M is the midpoint of BC", "M 是 BC 的中点"], "quy tắc hình bình hành: AB + AD = AC (vectơ)": ["parallelogram rule: AB + AD = AC (vectors)", "平行四边形法则：AB + AD = AC（向量）"], "y = sin x (liền)": ["y = sin x (solid)", "y = sin x（实线）"], "y = cos x (nét đứt), chu kì 2π": ["y = cos x (dashed), period 2π", "y = cos x（虚线），周期 2π"], "tiệm cận đứng x = x₀, tiệm cận ngang y = y₀": ["vertical asymptote x = x₀, horizontal asymptote y = y₀", "竖直渐近线 x = x₀，水平渐近线 y = y₀"], "hệ số góc tiếp tuyến tại M₀ là f′(x₀)": ["slope of the tangent at M₀ is f′(x₀)", "M₀ 处切线的斜率为 f′(x₀)"], "CĐ": ["max", "极大"], "f′ đổi dấu + → −: cực đại": ["f′ changes sign + → −: maximum", "f′ 由 + 变 −：极大值"], "f′ đổi dấu − → +: cực tiểu": ["f′ changes sign − → +: minimum", "f′ 由 − 变 +：极小值"], "(lăng trụ: V = B·h)": ["(prism: V = B·h)", "（棱柱：V = B·h）"], "nón": ["cone", "圆锥"], "trụ": ["cylinder", "圆柱"], "cầu": ["sphere", "球"], "d: khoảng cách từ trục quay đến giá của lực": ["d: distance from the axis to the line of action", "d：转轴到力的作用线的距离"], "hai đầu cố định: L = n·λ/2": ["both ends fixed: L = n·λ/2", "两端固定：L = n·λ/2"], "nối tiếp: R = R₁ + R₂": ["series: R = R₁ + R₂", "串联：R = R₁ + R₂"], "song song: 1/R = 1/R₁ + 1/R₂": ["parallel: 1/R = 1/R₁ + 1/R₂", "并联：1/R = 1/R₁ + 1/R₂"], "aₕₜ = v²/r = ω²r, hướng vào tâm": ["a꜀ = v²/r = ω²r, toward the centre", "aₙ = v²/r = ω²r，指向圆心"], "B hướng vào trong (×); F = B·I·L·sin α": ["B points into the page (×); F = B·I·L·sin α", "B 垂直纸面向里（×）；F = B·I·L·sin α"], "hạt nhân: proton (+), neutron": ["nucleus: protons (+), neutrons", "原子核：质子（+）、中子"], "cầu muối": ["salt bridge", "盐桥"], "cathode: khử": ["cathode: reduction", "阴极：还原"], "anode: oxi hóa": ["anode: oxidation", "阳极：氧化"], "liên kết ion": ["ionic bond", "离子键"], "cộng hóa trị": ["covalent", "共价键"], "A = T (2 liên kết H), G ≡ C (3 liên kết H)": ["A = T (2 H-bonds), G ≡ C (3 H-bonds)", "A = T（2 个氢键），G ≡ C（3 个氢键）"], "2ᵏ tế bào": ["2ᵏ cells", "2ᵏ 个细胞"], "mỗi lần nguyên phân: 1 → 2 (2n → 2n)": ["each mitosis: 1 → 2 (2n → 2n)", "每次有丝分裂：1 → 2（2n → 2n）"], "Sinh vật tiêu thụ bậc 2": ["Secondary consumers", "次级消费者"], "Sinh vật tiêu thụ bậc 1": ["Primary consumers", "初级消费者"], "Sinh vật sản xuất": ["Producers", "生产者"], "năng lượng giảm dần qua mỗi bậc dinh dưỡng": ["energy decreases at each trophic level", "能量沿营养级逐级递减"], "Elip: MF₁ + MF₂ = 2a, c² = a² − b²": ["Ellipse: MF₁ + MF₂ = 2a, c² = a² − b²", "椭圆：MF₁ + MF₂ = 2a，c² = a² − b²"]},CE_TR=[["có màng ngăn", "with membrane", "有隔膜"], ["hệ sắc tố", "pigments", "色素系统"], ["ánh sáng", "light", "光照"], ["lục lạp", "chloroplast", "叶绿体"], ["đpnc", "molten electrolysis", "熔融电解"], ["đpdd", "solution electrolysis", "溶液电解"], ["đặc", "conc.", "浓"], ["hoặc", "or", "或"], ["xt", "cat.", "催化剂"], ["as", "light", "光照"], ["trên", "above", "上"], ["dưới", "below", "下"]];
  const LNG=()=>(window.ISA_LANG&&ISA_LANG.get())||'vi';
  const figL=svg=>{const k=LNG()==='en'?0:LNG()==='zh'?1:-1;if(k<0)return svg;return svg.replace(/(<text[^>]*>)([^<]*)(<\/text>)/g,(m,a,t,b)=>{const x=FIG_TR[t];return a+(x?x[k]:t)+b})};
  const ceL=l=>{const k=LNG()==='en'?1:LNG()==='zh'?2:0;if(!k||!/\\ce\{/.test(l))return l;return l.replace(/(->|<=>|<-)((?:\[[^\]]*\]){1,2})/g,(m,a,lb)=>a+lb.replace(/[^\[\]]+/g,seg=>{let o=seg;for(const r of CE_TR)o=o.replace(new RegExp('(^|[^\\p{L}])'+r[0]+'(?![\\p{L}])','gu'),(_,p)=>p+r[k]);return o})).replace(/\((đặc|loãng)\)/g,(m,w)=>'('+(w==='đặc'?(k===1?'conc.':'浓'):(k===1?'dil.':'稀'))+')')};
  function line(l){l=ceL(l);if(l.startsWith('> '))return`<div class="cnn">${TEX.doc(l.slice(2))}</div>`;
    const formula=/^\$[^$]*\$(,?\s*\$[^$]*\$)*$/.test(l)||/^\\ce\{/.test(l);
    return`<div class="${formula?'cnf':'cnl'}">${TEX.doc(l)}</div>`}
  const plainOf=it=>it.t+'\n'+it.L.map(l=>l.replace(/^> /,'')).join('\n');
  function card(it,showTop){const sv=S.saved.includes(it.id);
    return`<div class="cnc" data-id="${E(it.id)}"><div class="cnh"><b>${E(it.t)}</b>${it.lop?`<span class="cnlop">${E(TR('Lớp'))} ${it.lop}</span>`:''}${showTop?`<span class="cntp">${E(TR(SUB.find(s=>s.k===it.sub).t))} · ${E(it.top)}</span>`:''}<span class="sp"></span>
      <button class="cnb" data-copy="${E(it.id)}" title="${E(TR('Chép (dán vào ô chữ trên giấy vẫn giữ công thức)'))}">⧉</button><button class="cnb" data-paper="${E(it.id)}" title="${E(TR('Đưa lên tờ giấy'))}">↧</button><button class="cnb cnst${sv?' on':''}" data-star="${E(it.id)}" title="${sv?'Bỏ lưu':'Lưu để xem lại'}">${sv?'★':'☆'}</button></div>
      <div class="cnbd">${CN_FIG[it.sub+'|'+it.tv]?`<figure class="cnfig">${figL(CN_FIG[it.sub+'|'+it.tv])}</figure>`:''}${it.L.map(line).join('')}</div></div>`}
  const all=()=>{const D=load(),o=[];for(const k in D)D[k].forEach(t=>t.items.forEach(i=>o.push(i)));return o};
  const byId=id=>all().find(i=>i.id===id);
  const SC={toan:'#1f5fbf',ly:'#d9661c',hoa:'#2e8b57',sinh:'#7b4fc0',luu:'#c99400'};
  const SGKN={toan:'Đã đối chiếu SGK Toán 10, 11, 12 (bộ thống nhất, 08/12/2026). Dòng ghi "ngoài SGK" là mở rộng.',ly:'Đã đối chiếu SGK Vật lí 10, 11, 12 (bộ thống nhất, 08/12/2026). Dòng ghi "ngoài SGK" là mở rộng.',hoa:'Đã đối chiếu SGK Hóa học 10, 11, 12 (bộ thống nhất, 08/12/2026). Dòng ghi "ngoài SGK" là mở rộng, "chưa xác minh" là chưa tìm thấy trang.',sinh:'Đã đối chiếu SGK Sinh học 10, 11, 12 (bộ thống nhất, 08/12/2026). Dòng ghi "suy ra" hoặc "ngoài SGK" là mở rộng.'};
  const grid=R=>`<div class="cngrid">${R.join('')}</div>`;
  function body(){const q=$('#cnq').value.trim(),B=$('#cnbody');box.style.setProperty('--cs',SC[S.sub]||SC.toan);
    if(q){const w=bo(q).split(/\s+/).filter(Boolean),R=all().filter(i=>lopOk(i.lop)&&w.every(x=>bo(i.t+' '+i.top+' '+i.L.join(' ')).includes(x)));
      B.innerHTML=R.length?`<div class="cncnt">${R.length} ${E(TR('mục khớp'))} "${E(q)}"</div>`+grid(R.slice(0,60).map(i=>card(i,true))):`<div class="cnempty">${E(TR('Không tìm thấy'))} "${E(q)}". ${E(TR('Thử: đạo hàm, Viète, pH, Ohm, ADN.'))}</div>`;toc();return}
    if(S.sub==='luu'){const R=S.saved.map(byId).filter(Boolean);B.innerHTML=R.length?grid(R.map(i=>card(i,true))):`<div class="cnempty">${E(TR('Chưa lưu mục nào. Bấm ☆ trên một công thức để lưu.'))}</div>`;toc();return}
    if(S.sub==='hoa'&&S.bth){B.innerHTML=bth();toc();return}
    const T=load()[S.sub]||[];let h=`<div class="cnsn">${E(TR(SGKN[S.sub]||''))}</div>`;
    h+=T.map(t=>{const its=t.items.filter(i=>lopOk(i.lop));if(!its.length)return'';
      return`<section class="cnsec" id="cns-${E(slug(t.id))}"><h3>${E(t.t)}${t.lop?`<span class="cnlop">${E(TR('Lớp'))} ${t.lop}</span>`:''}<span class="cnct">${its.length} ${E(TR('mục'))}</span></h3>${grid(its.map(i=>card(i)))}</section>`}).join('');
    B.innerHTML=T.some(t=>t.items.some(i=>lopOk(i.lop)))?h:`<div class="cnempty">${E(TR('Không có mục nào cho lớp đã chọn.'))}</div>`;toc()}
  function toc(){const el=$('#cntoc');if(!el)return;const q=$('#cnq').value.trim();
    if(q||S.sub==='luu'){el.innerHTML='';return}
    const T=load()[S.sub]||[];
    el.innerHTML=(S.sub==='hoa'?`<button data-bth="${S.bth?0:1}" class="${S.bth?'on':''}">⚛ Bảng tuần hoàn</button>`:'')+T.filter(t=>t.items.some(i=>lopOk(i.lop))).map(t=>`<button data-go="${E(slug(t.id))}">${E(t.t)}</button>`).join('');spy()}
  function spy(){const B=$('#cnbody'),el=$('#cntoc');if(!el||S.bth)return;const secs=[...B.querySelectorAll('.cnsec')];let cur=secs[0];
    for(const x of secs){if(x.offsetTop-B.offsetTop-40<=B.scrollTop)cur=x}
    el.querySelectorAll('[data-go]').forEach(b=>b.classList.toggle('on',!!cur&&'cns-'+b.dataset.go===cur.id))}
  function tabs(){const D=load();
    $('#cntabs').innerHTML=SUB.map(x=>{const n=x.k==='luu'?S.saved.length:(D[x.k]||[]).reduce((a,t)=>a+t.items.length,0);
      return`<button data-sub="${x.k}" class="${S.sub===x.k?'on':''}" style="--c:${SC[x.k]}"><i></i>${x.k==='luu'?'Đã lưu':x.t}<span>${n}</span></button>`}).join('');
    $('#cnlops').innerHTML=['','10','11','12'].map(l=>`<button data-lop="${l}" class="${S.lop===l?'on':''}">${l||'Tất cả'}</button>`).join('')}
  /* --- bảng tuần hoàn --- */
  let EL=null,selZ=null;
  window.ISA_BTH={elements:()=>elements(),get CAT(){return CAT}};
  const CAT={kiem:['Kim loại kiềm','#ffb3a7'],kiemtho:['Kim loại kiềm thổ','#ffd59a'],ct:['Kim loại chuyển tiếp','#f7e6a6'],kl:['Kim loại khác','#cfe3c3'],ak:['Á kim','#bfe0d8'],pk:['Phi kim','#bcd8ff'],hal:['Halogen','#d8c8ff'],kh:['Khí hiếm','#f3c6e8'],la:['Họ lanthanide','#e5d3b8'],ac:['Họ actinide','#ead0c7']};
  function elements(){if(EL)return EL;EL=BTH_SRC.split(';').map((s,i)=>{const [sym,name,m]=s.split('|'),Z=i+1;let r,c;
      if(Z===1){r=1;c=1}else if(Z===2){r=1;c=18}else if(Z<=10){r=2;c=Z<=4?Z-2:Z+8}else if(Z<=18){r=3;c=Z<=12?Z-10:Z}else if(Z<=36){r=4;c=Z-18}else if(Z<=54){r=5;c=Z-36}
      else if(Z<=56){r=6;c=Z-54}else if(Z<=71){r=9;c=Z-54}else if(Z<=86){r=6;c=Z-68}else if(Z<=88){r=7;c=Z-86}else if(Z<=103){r=10;c=Z-86}else{r=7;c=Z-100}
      const per=r===9?6:r===10?7:r,grp=r>=9?3:c;
      const cat=Z>=57&&Z<=71?'la':Z>=89&&Z<=103?'ac':[2,10,18,36,54,86,118].includes(Z)?'kh':[9,17,35,53,85,117].includes(Z)?'hal':[1,6,7,8,15,16,34].includes(Z)?'pk':[5,14,32,33,51,52].includes(Z)?'ak':grp===1?'kiem':grp===2?'kiemtho':grp>=3&&grp<=12?'ct':'kl';
      return{Z,sym,name,m,r,c,per,grp,cat}});return EL}
  const RN={1:'IA',2:'IIA',3:'IIIB',4:'IVB',5:'VB',6:'VIB',7:'VIIB',8:'VIIIB',9:'VIIIB',10:'VIIIB',11:'IB',12:'IIB',13:'IIIA',14:'IVA',15:'VA',16:'VIA',17:'VIIA',18:'VIIIA'};
  const SUPD='⁰¹²³⁴⁵⁶⁷⁸⁹',sup=n=>String(n).split('').map(d=>SUPD[d]).join('');
  const EXC={24:'[Ar]3d5 4s1',29:'[Ar]3d10 4s1',41:'[Kr]4d4 5s1',42:'[Kr]4d5 5s1',44:'[Kr]4d7 5s1',45:'[Kr]4d8 5s1',46:'[Kr]4d10',47:'[Kr]4d10 5s1',57:'[Xe]5d1 6s2',58:'[Xe]4f1 5d1 6s2',64:'[Xe]4f7 5d1 6s2',78:'[Xe]4f14 5d9 6s1',79:'[Xe]4f14 5d10 6s1',89:'[Rn]6d1 7s2',90:'[Rn]6d2 7s2',91:'[Rn]5f2 6d1 7s2',92:'[Rn]5f3 6d1 7s2',93:'[Rn]5f4 6d1 7s2',96:'[Rn]5f7 6d1 7s2',103:'[Rn]5f14 7s2 7p1'};
  function config(Z){if(Z>103)return null;const fmt=s=>s.replace(/([spdf])(\d+)/g,(m,l,n)=>l+sup(n));if(EXC[Z])return fmt(EXC[Z]);
    const O=['1s','2s','2p','3s','3p','4s','3d','4p','5s','4d','5p','6s','4f','5d','6p','7s','5f','6d','7p'],cap={s:2,p:6,d:10,f:14};let e=Z;const fill=[];for(const o of O){if(e<=0)break;const n=Math.min(cap[o[1]],e);fill.push([o,n]);e-=n}
    const G=[[2,'He'],[10,'Ne'],[18,'Ar'],[36,'Kr'],[54,'Xe'],[86,'Rn']].filter(g=>g[0]<Z).pop();let rest=fill,core='';
    if(G){let k=G[0];rest=[];for(const f of fill){if(k>0){k-=f[1];continue}rest.push(f)}core='['+G[1]+']'}
    const ord=o=>+o[0]*10+'spdf'.indexOf(o[1]);rest.sort((a,b)=>ord(a[0])-ord(b[0]));
    return core+rest.map(([o,n])=>o+sup(n)).join(' ')}
  function bth(){const L=elements(),cell=e=>`<button class="el${selZ===e.Z?' sel':''}" data-z="${e.Z}" style="grid-row:${e.r};grid-column:${e.c};background:${CAT[e.cat][1]}" title="${e.Z}. ${E(e.name)}"><i>${e.Z}</i><b>${e.sym}</b><s>${e.m}</s></button>`;
    const e=selZ?L[selZ-1]:null,cf=e&&config(e.Z),en=e&&BTH_EN[e.Z];
    return`<div class="cnbtht"><button class="btn lk" data-bth="0">← Về Hóa học</button><span class="ltsc">Bấm vào một ô để xem chi tiết</span></div>
      ${e?`<div class="eld"><div class="elbig" style="background:${CAT[e.cat][1]}"><i>${e.Z}</i><b>${e.sym}</b><s>${e.m}</s></div><div><div class="elnm">${E(e.name)}</div>
        <div>Số hiệu nguyên tử Z = ${e.Z} · Chu kì ${e.per} · ${e.cat==='la'||e.cat==='ac'?CAT[e.cat][0]+' (nhóm IIIB)':'Nhóm '+RN[e.grp]+' (cột '+e.grp+')'}</div>
        <div>Nguyên tử khối: ${e.m}${/\[/.test(e.m)?' (số khối đồng vị bền nhất)':''} · Loại: ${CAT[e.cat][0]}</div>
        ${cf?`<div>Cấu hình electron: <b>${cf}</b></div>`:'<div>Cấu hình electron: chưa xác định bằng thực nghiệm</div>'}${en?`<div>Độ âm điện (Pauling): ${String(en).replace('.',',')}</div>`:''}</div></div>`:''}
      <div class="ptw"><div class="pt">${L.map(cell).join('')}<div class="ptlab" style="grid-row:6;grid-column:3">57-71</div><div class="ptlab" style="grid-row:7;grid-column:3">89-103</div><div class="ptgap" style="grid-row:8;grid-column:1/19"></div></div></div>
      <div class="ptlg">${Object.values(CAT).map(([t,c])=>`<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>
      <div class="cnn">Nguyên tử khối theo bảng IUPAC (làm tròn); số trong [ ] là số khối của đồng vị bền nhất, các bảng khác nhau có thể ghi khác. Độ âm điện thang Pauling: nhóm A theo SGK Hóa học 10, Bảng 6.2 (tr.37); kim loại chuyển tiếp lấy theo bảng Pauling thông dụng, ngoài SGK. Tên nguyên tố theo IUPAC như SGK Hóa học 10 (CT 2018), kèm tên quen dùng.</div>`}
  /* --- khung --- */
  let box=null;
  function make(){box=document.createElement('div');box.className='cnp';box.id='cnp';box.hidden=true;
    box.innerHTML=`<div class="cnbox" role="dialog" aria-label="Cẩm nang"><div class="cnhd"><b>Cẩm nang</b><span class="cnsub">Toán, Lý, Hóa, Sinh THPT</span><input id="cnq" type="search" placeholder="Tìm: đạo hàm, Viète, pH, Ohm, ADN..." autocomplete="off"><select class="langsel2" title="Ngôn ngữ · Language · 语言" aria-label="Ngôn ngữ"><option value="vi">VI</option><option value="en">EN</option><option value="zh">中文</option><option value="ja">日本語</option><option value="ko">한국어</option><option value="hi">हिन्दी</option><option value="th">ไทย</option><option value="fil">Filipino</option><option value="es">Español</option><option value="fr">Français</option><option value="pt">Português</option><option value="ru">Русский</option><option value="ar">العربية</option></select><button class="lx" id="cnx" title="Đóng (Esc)">×</button></div>
      <div class="cnmain"><nav class="cnside"><div class="cntabs" id="cntabs"></div><div class="cnlab">Lớp</div><div class="cnlops" id="cnlops"></div><div class="cnlab">Chủ đề</div><div class="cntoc" id="cntoc"></div></nav>
      <div class="cnbody" id="cnbody"></div></div>
      <div class="cnft">Hình minh họa là sơ đồ tự vẽ, không theo tỉ lệ.</div></div>`;
    document.body.appendChild(box);
    $('#cnq').addEventListener('input',body);$('#cnbody').addEventListener('scroll',spy,{passive:true});
    box.addEventListener('pointerdown',e=>{if(e.target===box)close()});
    box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
    box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
      if(b.id==='cnx')return close();
      if(d.sub){S.sub=d.sub;S.bth=false;$('#cnq').value='';keep();tabs();body();$('#cnbody').scrollTop=0;return}
      if(d.lop!=null){S.lop=d.lop;keep();tabs();body();return}
      if(d.go){const x=document.getElementById('cns-'+d.go);if(x){const B=$('#cnbody');B.scrollTo({top:x.offsetTop-B.offsetTop-4,behavior:'smooth'})}return}
      if(d.bth){S.bth=d.bth==='1';selZ=null;body();$('#cnbody').scrollTop=0;return}
      if(d.z){selZ=+d.z;body();$('#cnbody').scrollTop=0;return}
      if(d.star){const i=S.saved.indexOf(d.star);if(i>=0)S.saved.splice(i,1);else S.saved.push(d.star);keep();tabs();const sc=$('#cnbody').scrollTop;body();$('#cnbody').scrollTop=sc;return}
      if(d.copy){const it=byId(d.copy);if(!it)return;const t=plainOf(it);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>flash(b,'✓')).catch(()=>flash(b,'!'));return}
      if(d.paper){const it=byId(d.paper);if(!it)return;NB.addText(plainOf(it));flash(b,'✓');return}})}
  function flash(b,t){const o=b.textContent;b.textContent=t;setTimeout(()=>{b.textContent=o},900)}
  function open(){if(window.ISA_KHOA&&ISA_KHOA.cam('cn'))return; /* chế độ thi (khóa): cẩm nang chỉ mở khi giáo viên cho phép */
    if(!box)make();box.hidden=false;document.querySelectorAll('.cntog').forEach(b=>b.classList.add('on'));tabs();body();/* màn cảm ứng: không tự đặt con trỏ vào ô tìm, tránh bàn phím ảo bật lên che nội dung (góp ý 15/12/2026) */if(!window.ISA_TUMO&&!matchMedia('(pointer:coarse)').matches)setTimeout(()=>$('#cnq').focus({preventScroll:true}),30)}
  function close(){box.hidden=true;document.querySelectorAll('.cntog').forEach(b=>b.classList.remove('on'))}
  function init(){document.querySelectorAll('.cntog').forEach(b=>b.onclick=()=>box&&!box.hidden?close():open());
    document.addEventListener('isa-lang',()=>{if(box&&!box.hidden){const sc=$('#cnbody').scrollTop;tabs();body();$('#cnbody').scrollTop=sc}})}
  return{init,open,load,config,elements}
})();
CN.init();
