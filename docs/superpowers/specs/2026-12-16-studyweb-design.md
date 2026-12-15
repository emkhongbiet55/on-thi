# Studyweb — Thiết kế

Ngày: 2026-12-16 · Trạng thái: chờ duyệt (bản 2 — bỏ phiếu tô/chấm điểm, phong cách hiện đại)

## 1. Mục đích

Website cá nhân để **ôn thi**: lưu đề ĐGNL V-ACT (ĐHQG-HCM) và đề THPT môn Toán, Lý, Anh; lưu mẹo và phương pháp làm bài; **bấm giờ** làm thử đúng thời lượng từng kỳ thi. Dùng tốt trên cả điện thoại lẫn máy tính, giao diện hiện đại, sang, mượt như các web đang nổi trên TikTok. Sẽ còn thêm tính năng về sau, nên cấu trúc dễ mở rộng.

Người dùng chính: chủ repo, tự ôn thi.

**Thành công là:** mở web trên điện thoại → chọn đề → bấm giờ → làm bài ra giấy với đồng hồ chạy → hết giờ được báo. Thêm đề mới chỉ cần kéo file PDF vào GitHub.

## 2. Mục tiêu / Không làm / Tránh

**Mục tiêu**
- Kho đề: V-ACT, THPT Toán, Lý, Anh; lọc theo kỳ thi/môn/năm; tìm theo tên; xem đề và xem đáp án (nếu có file PDF đáp án).
- Bấm giờ: khi đang xem đề (thời lượng tự đặt theo kỳ thi) hoặc bấm giờ tự do (mốc 150 / 90 / 50 phút + tự đặt).
- Mẹo & phương pháp: bài viết theo môn/chủ đề, có công thức toán, tìm kiếm.
- Trang chủ: đếm ngược tới ngày thi (tự đặt), đề xem gần đây.
- Responsive điện thoại ↔ máy tính; cài lên màn hình chính (PWA).

**Không làm**
- Phiếu tô đáp án, chấm điểm, lịch sử điểm.
- Đăng nhập, đồng bộ; tải đề lên ngay trên web.

**Tránh**
- Đồng hồ sai khi khoá màn hình/chuyển tab; mất giờ đang chạy khi tải lại trang.
- PDF không hiện trên điện thoại (iframe PDF hỏng trên Android/iOS).
- Hiệu ứng làm web giật, chậm trên điện thoại tầm trung.

## 3. Ràng buộc

- GitHub Pages, repo công khai, web tĩnh — không máy chủ, không CSDL.
- Tiếng Việt đầy đủ dấu.
- Thời lượng mặc định: V-ACT 150 phút · THPT Toán 90 phút · THPT Lý 50 phút · THPT Anh 50 phút. Đề khác thời lượng thì ghi trong file `.json` của đề.

## 4. Các cách đã cân nhắc

1. **Đề nằm trong repo, web tĩnh trên GitHub Pages** — *được chọn.* Miễn phí, không thêm tài khoản, máy nào cũng thấy cùng kho đề. Đánh đổi: repo công khai.
2. GitHub + Vercel + Supabase — tải đề trên web, đồng bộ; phức tạp hơn. Để dành nâng cấp sau.
3. Chỉ lưu trong trình duyệt — loại, đề không theo sang máy khác.

## 5. Nội dung được lưu thế nào

### Đề thi
```
de-thi/
  vact/        2025-de-minh-hoa.pdf   2025-de-minh-hoa.json (tuỳ chọn)
  thpt-toan/   2025-chinh-thuc-ma-101.pdf   2025-chinh-thuc-ma-101-dap-an.pdf
  thpt-ly/
  thpt-anh/
```
- Kỳ thi/môn lấy từ tên thư mục; năm lấy từ 4 số đầu tên file; tên hiển thị mặc định = tên file, `-` đổi thành khoảng trắng.
- File `.json` cùng tên (tuỳ chọn): `ten` (tên có dấu), `nam`, `nguon`, `thoiGian`.
- File `...-dap-an.pdf` đi kèm → hiện nút "Xem đáp án".
- Khi build, script quét `de-thi/` tạo danh sách đề; json sai → build báo rõ file nào. GitHub Actions build lại sau mỗi thay đổi, web cập nhật sau ~1–2 phút.
- Trong web có trang **Hướng dẫn thêm đề** với link mở thẳng thư mục tải lên trên GitHub.

### Mẹo & phương pháp
`meo/toan|ly|anh|chung/*.md` — Markdown, đầu file ghi `tieuDe`, `chuDe`, `tags`; công thức `$...$` (KaTeX). Viết/sửa trực tiếp trên github.com.

### Dữ liệu cá nhân (trong trình duyệt)
- Đồng hồ đang chạy: **thời điểm kết thúc** + đề đang làm (không lưu "số giây còn lại").
- Đề xem gần đây, cài đặt (kỳ thi + ngày thi, sáng/tối, âm báo).

## 6. Các màn hình

Điều hướng: điện thoại → thanh tab nổi dạng viên thuốc (glass) dưới đáy: Trang chủ · Đề thi · Mẹo · Bấm giờ. Máy tính → thanh điều hướng nổi trên cùng.

**Trang chủ** (bento grid)
```
┌──────────────────────────────────────────┐
│  187  ngày nữa đến V-ACT                 │ ← số khổng lồ, chữ gradient, ánh sáng aurora phía sau
├───────────────────┬──────────────────────┤
│ Bấm giờ nhanh     │ Đề xem gần đây       │
│ [150] [90] [50]   │ ▸ THPT Toán 2025     │
├─────────┬─────────┼──────────┬───────────┤
│ V-ACT   │ Toán    │ Lý       │ Anh       │ ← ô môn, số lượng đề
│ 12 đề   │ 20 đề   │ 15 đề    │ 18 đề     │
├─────────┴─────────┴──────────┴───────────┤
│ Mẹo mới nhất                             │
└──────────────────────────────────────────┘
```
Điện thoại: các ô xếp thành 1–2 cột.

**Đề thi** — thanh lọc dạng chip cuộn ngang, ô tìm kiếm, danh sách thẻ đề (tên · năm · thời lượng · dấu "có đáp án"). Bấm → trang xem đề.

**Xem đề**
- Đề vẽ bằng pdf.js (chạy trên mọi điện thoại), cuộn dọc, phóng to/thu nhỏ.
- Nút **Bấm giờ** (mặc định thời lượng của đề) → đồng hồ hiện thành **viên đồng hồ nổi** kiểu Dynamic Island trên đầu màn hình: thu gọn chỉ còn `01:47:32`; chạm để mở rộng ra tạm dừng / tiếp / dừng / +5 phút.
- Còn 5 phút: viên đồng hồ đổi sang sắc đỏ-hồng và nhịp nhẹ. Hết giờ: rung + âm báo + thông báo lớn "Hết giờ".
- Giữ màn hình sáng khi đồng hồ chạy (Wake Lock, nếu máy hỗ trợ).
- Tải lại trang/quay lại sau → đồng hồ vẫn đúng.
- Nút "Xem đáp án" mở PDF đáp án (nếu có).

**Bấm giờ tự do** — vòng tròn tiến độ lớn với số đếm ở giữa; chọn mốc 150/90/50 hoặc tự đặt; chế độ toàn màn hình; dùng chung cơ chế với đồng hồ khi xem đề (chỉ một đồng hồ chạy tại một thời điểm).

**Mẹo** — lọc theo môn, tìm kiếm, thẻ bài; trang đọc thoải mái (dòng ≤ 70 ký tự, KaTeX).

## 7. Hướng thiết kế giao diện

Phong cách: **dark mode sang trọng, kiểu web đang nổi trên TikTok** — nền tối sâu, ánh sáng "aurora" mờ phía sau, thẻ kính mờ (glassmorphism), bento grid, chữ to đậm, chuyển động mượt.

- Màu (tối, mặc định):
  - Nền đêm `#07070C`, bề mặt kính `rgba(255,255,255,0.05)` + viền `rgba(255,255,255,0.08)`
  - Chữ `#F4F4F8`, chữ phụ `#9A9AB0`
  - Gradient chủ đạo: tím điện `#7C5CFF` → xanh băng `#22D3EE`
  - Nhấn ấm: hồng `#FF4D8D` (cảnh báo giờ, điểm nhấn hiếm)
  - Mỗi kỳ thi/môn có một sắc riêng trong dải gradient để nhận ra nhanh.
- Có chế độ sáng (nền trắng ngà lạnh, aurora nhạt hơn).
- Chữ: **Be Vietnam Pro** (dấu tiếng Việt đẹp), tiêu đề rất to, đậm, khoảng cách chữ khít; số đồng hồ dạng tabular.
- Chuyển động (theo nguyên tắc Emil Kowalski): phản hồi nhấn (scale 0.97), viên đồng hồ co giãn bằng spring, chuyển trang mượt, số đếm lật mượt; một màn mở đầu có chủ đích trên trang chủ (aurora + số ngày hiện dần). Mọi thứ chạy bằng `transform`/`opacity` để mượt trên điện thoại; tôn trọng "giảm chuyển động".
- Vùng chạm ≥ 44px, focus bàn phím rõ, tương phản đạt WCAG AA.

## 8. Kỹ thuật (lựa chọn của Claude)

- **Astro** (web tĩnh, hợp nội dung markdown) + **React** cho phần tương tác (đồng hồ, bộ lọc, xem PDF), **Motion** cho chuyển động.
- `pdfjs-dist` hiển thị đề; KaTeX; `localStorage` cho dữ liệu cá nhân.
- Tailwind CSS v4 với các biến màu/chữ ở trên.
- PWA: cài lên màn hình chính.
- GitHub Actions build và đăng lên GitHub Pages mỗi khi đẩy lên nhánh `main`.
- Kiểm thử: Vitest cho đồng hồ và script đọc danh sách đề; Playwright chụp/kiểm tra giao diện cỡ điện thoại và máy tính.
- Kèm vài đề mẫu (đề minh hoạ công khai) + vài bài mẹo mẫu.

## 9. Để lại cho người xây

Bố cục chi tiết, chữ trên nút, trạng thái trống, cách dựng component.

## 10. Về sau có thể thêm

Phiếu tô + chấm điểm; đồng bộ qua Supabase; tải đề trên web; thống kê thời gian ôn; thêm môn.
