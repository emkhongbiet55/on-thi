---
tieuDe: Khí lí tưởng — một phương trình giải gần hết bài
chuDe: Khí lí tưởng
tomTat: Phương trình trạng thái, ba đẳng quá trình và bài khinh khí cầu — kèm những lỗi đơn vị hay gặp nhất.
tags: [Vật lý 12, khí lí tưởng, nhiệt]
ngay: 2026-12-16
---

## Phương trình trạng thái

$$
pV = nRT \qquad\text{hay}\qquad \frac{p_1 V_1}{T_1} = \frac{p_2 V_2}{T_2}
$$

với $R = 8{,}31 \ \text{J/(mol·K)}$, $n = \dfrac{m}{M}$.

> **Luôn đổi nhiệt độ sang kelvin:** $T = t\,(^\circ\text{C}) + 273$. Quên bước này là lỗi mất điểm số 1.

## Ba đẳng quá trình

| Quá trình | Giữ không đổi | Định luật |
|---|---|---|
| Đẳng nhiệt | $T$ | $p_1 V_1 = p_2 V_2$ (Boyle) |
| Đẳng áp | $p$ | $\dfrac{V_1}{T_1} = \dfrac{V_2}{T_2}$ (Charles) |
| Đẳng tích | $V$ | $\dfrac{p_1}{T_1} = \dfrac{p_2}{T_2}$ (Gay-Lussac) |

Tên định luật theo sách chương trình 2018; một số tài liệu cũ gọi hai tên này ngược lại — cứ nhớ theo **đại lượng giữ không đổi** là không nhầm.

## Bài khinh khí cầu

Khí cầu hở miệng: áp suất trong bằng áp suất ngoài $p_0$, thể tích $V$ cố định. Đốt nóng → khí thoát ra → khối lượng khí trong khí cầu giảm.

Khối lượng riêng của khí tỉ lệ nghịch với nhiệt độ (cùng áp suất):

$$
\rho = \frac{pM}{RT} \quad\Rightarrow\quad \frac{\rho_{\text{trong}}}{\rho_{\text{ngoài}}} = \frac{T_{\text{ngoài}}}{T_{\text{trong}}}
$$

Điều kiện bay lên: lực đẩy Archimedes lớn hơn tổng trọng lượng

$$
\rho_{\text{ngoài}} V g \;\ge\; \rho_{\text{trong}} V g + m_{\text{vỏ + tải}}\, g
$$

→ giải ra $T_{\text{trong}}$ tối thiểu.

## Đơn vị hay nhầm

- $1 \ \text{atm} \approx 1{,}013 \cdot 10^5 \ \text{Pa}$
- $1 \ \text{L} = 10^{-3} \ \text{m}^3$, $1 \ \text{cm}^3 = 10^{-6} \ \text{m}^3$
- Khối lượng mol phải đổi sang kg/mol khi dùng với $R = 8{,}31$.
