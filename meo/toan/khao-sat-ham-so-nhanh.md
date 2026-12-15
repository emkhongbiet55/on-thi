---
tieuDe: Khảo sát hàm số — các công thức dùng mãi
chuDe: Hàm số
tomTat: Cực trị hàm bậc ba, tiệm cận hàm phân thức và vài cách bấm máy kiểm tra nhanh.
tags: [Toán 12, hàm số, cực trị, tiệm cận]
ngay: 2026-12-16
---

## Cực trị hàm bậc ba

Với $y = ax^3 + bx^2 + cx + d \ (a \ne 0)$ thì $y' = 3ax^2 + 2bx + c$.

- Có **hai cực trị** $\iff y' = 0$ có hai nghiệm phân biệt $\iff b^2 - 3ac > 0$.
- **Không có cực trị** $\iff b^2 - 3ac \le 0$.
- Hai điểm cực trị nằm về hai phía trục $Oy$ $\iff ac < 0$.

## Tiệm cận của hàm phân thức bậc nhất

Với $y = \dfrac{ax + b}{cx + d}$ ($c \ne 0$, $ad - bc \ne 0$):

$$
\text{TCĐ: } x = -\frac{d}{c}, \qquad \text{TCN: } y = \frac{a}{c}
$$

Hàm **đồng biến** trên từng khoảng xác định khi $ad - bc > 0$, **nghịch biến** khi $ad - bc < 0$.

## Đọc đồ thị trong 10 giây

1. Nhìn **nhánh cuối bên phải**: đi lên → $a > 0$, đi xuống → $a < 0$.
2. Giao với trục $Oy$ tại $y = d$ → dấu của $d$.
3. Hai điểm cực trị: tổng hoành độ $x_1 + x_2 = -\dfrac{2b}{3a}$, tích $x_1 x_2 = \dfrac{c}{3a}$ → suy ra dấu của $b$ và $c$.

## Bấm máy kiểm tra

- **Đạo hàm tại một điểm:** dùng phím $\frac{d}{dx}$ để thử dấu $y'$ ở hai bên điểm nghi là cực trị.
- **Giới hạn để tìm tiệm cận:** thay $x = 10^{10}$ (hoặc $-10^{10}$) bằng phím CALC để xem $y$ tiến về đâu; thay $x$ sát điểm làm mẫu bằng 0 (ví dụ $-\frac{d}{c} + 10^{-8}$) để kiểm tra tiệm cận đứng.
