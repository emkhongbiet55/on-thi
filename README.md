# Ôn thi — đề, mẹo và bấm giờ

Web ôn thi cá nhân: kho đề **ĐGNL V-ACT** và **THPT Toán · Vật lý · Tiếng Anh**, mẹo làm bài, và đồng hồ bấm giờ đúng thời lượng từng kỳ thi. Dùng tốt trên điện thoại lẫn máy tính, cài được lên màn hình chính như một ứng dụng.

## Thêm đề

Tải file PDF lên đúng thư mục trên GitHub (làm được cả trên điện thoại), web tự cập nhật sau 1–2 phút:

| Kỳ thi | Thư mục | Thời gian mặc định |
|---|---|---|
| ĐGNL V-ACT | `public/de-thi/vact/` | 150 phút |
| THPT Toán | `public/de-thi/thpt-toan/` | 90 phút |
| THPT Vật lý | `public/de-thi/thpt-ly/` | 50 phút |
| THPT Tiếng Anh | `public/de-thi/thpt-anh/` | 50 phút |

- Tên file không dấu, bắt đầu bằng năm: `2026-minh-hoa-bo-gd.pdf`.
- Đáp án riêng (nếu có): `2026-minh-hoa-bo-gd-dap-an.pdf`.
- Tên có dấu, mô tả, thời gian khác mặc định: thêm `2026-minh-hoa-bo-gd.json`

```json
{ "ten": "Đề minh họa 2026 – Bộ GD&ĐT", "nguon": "Bộ GD&ĐT", "moTa": "Có đáp án ở cuối.", "coDapAn": true, "thoiGian": 90 }
```

- Đề dạng ảnh: tạo thư mục (vd `2025-de-thu/`) chứa `1.jpg`, `2.jpg`, …

## Viết mẹo

Tạo file `.md` trong `meo/toan`, `meo/ly`, `meo/anh` hoặc `meo/chung`:

```md
---
tieuDe: Tên bài
chuDe: Chủ đề
tomTat: Một câu tóm tắt
tags: [Toán 12]
ngay: 2027-01-05
---

Nội dung, công thức trong $...$ hoặc $$...$$
```

## Đưa lên mạng (một lần)

Vào **Settings → Pages → Build and deployment → Source: GitHub Actions**. Mỗi lần đẩy lên nhánh `main`, web tự build và đăng.

## Chạy trên máy

```bash
npm install
npm run dev      # http://localhost:4321
npm test         # kiểm thử đơn vị
npm run e2e      # build + kiểm thử giao diện (điện thoại và máy tính)
```

Công nghệ: Astro, React, Tailwind CSS, pdf.js, KaTeX. Thiết kế và kế hoạch: `docs/superpowers/`.

## Thêm bảng công thức

Bỏ file PDF vào `public/cong-thuc/<môn>/` (môn: `toan`, `ly`, `anh`, `chung`). Có thể thêm file `.json` cùng tên để ghi tên đẹp, mô tả và số trang:

```json
{ "ten": "Công thức Vật lý 12", "moTa": "Tóm tắt toàn bộ công thức", "trang": 5 }
```
