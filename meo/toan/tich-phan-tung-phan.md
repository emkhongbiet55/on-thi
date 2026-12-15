---
tieuDe: Tích phân từng phần — chọn u thế nào cho đúng
chuDe: Nguyên hàm, tích phân
tomTat: Quy tắc "nhất log, nhì đa, tam lượng, tứ mũ" và cách dùng bảng để làm nhanh khi đa thức bậc cao.
tags: [Toán 12, tích phân, nguyên hàm]
ngay: 2026-12-16
---

## Công thức

$$
\int_a^b u \, dv = \big[\, u v \,\big]_a^b - \int_a^b v \, du
$$

## Chọn $u$: nhất log, nhì đa, tam lượng, tứ mũ

Ưu tiên đặt $u$ theo thứ tự:

1. **log** — $\ln x$, $\log_a x$
2. **đa** — đa thức $x$, $x^2$, …
3. **lượng** — $\sin x$, $\cos x$
4. **mũ** — $e^x$, $a^x$

Phần còn lại là $dv$.

**Ví dụ:** $\displaystyle\int x e^x \, dx$ — có "đa" và "mũ" → đặt $u = x$, $dv = e^x dx$:

$$
\int x e^x \, dx = x e^x - \int e^x \, dx = (x - 1)e^x + C
$$

## Đa thức bậc cao: dùng bảng

Với $\int P(x) e^{x} dx$ hay $\int P(x) \sin x \, dx$, viết hai cột: cột trái đạo hàm $P$ đến khi bằng 0, cột phải nguyên hàm liên tiếp; nhân chéo với dấu $+, -, +, \dots$

| Dấu | Đạo hàm của $x^2$ | Nguyên hàm của $e^x$ |
|---|---|---|
| $+$ | $x^2$ | $e^x$ |
| $-$ | $2x$ | $e^x$ |
| $+$ | $2$ | $e^x$ |
| | $0$ | |

$$
\int x^2 e^x dx = (x^2 - 2x + 2)e^x + C
$$

## Kiểm tra nhanh

Đạo hàm ngược kết quả để xem có ra biểu thức ban đầu không — hoặc bấm máy tích phân xác định trên một đoạn bất kỳ và so với kết quả của bạn.
