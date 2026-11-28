# Supplier Evaluation DSS & Academic Knowledge Hub (VNU-IS — Group 16)

Hệ thống Web Hỗ trợ Đánh giá & Lựa chọn Nhà cung cấp kết hợp Cổng Học liệu Tương tác (*Purchasing Management* — Trường Quốc tế, ĐHQGHN / VNU-IS, GVHD: TS. Hồ Nguyên Như Ý), xây dựng trên **Cloudflare Workers + Hono + React 19 + Vite + Cloudflare D1 + Cloudflare R2**.

## Kiến trúc & Tài nguyên Cloudflare đã khởi tạo

| Tài nguyên | Định danh | Vùng |
| :--- | :--- | :---: |
| **Workers Subdomain** | `https://supplier-dss.vnuis-dss.workers.dev` | Global Edge |
| **Cloudflare D1 Database** | `supplier-dss-db` (`6e334808-3f9b-4bd7-8863-4e7c2c5b85e4`) — Đã chạy migration 22 bảng & seed dữ liệu | APAC |
| **Cloudflare R2 Bucket** | `supplier-dss-evidences` | APAC |
| **Cron Trigger** | `0 1 * * *` (08:00 AM GMT+7 hàng ngày — nhắc tái đánh giá & CAPA quá hạn) | Edge |

## Chạy cục bộ (Local Development)

```powershell
# 1. Cài đặt phụ thuộc & đồng bộ kiểu Cloudflare Env
npm install
npm run cf-typegen

# 2. Áp dụng migration & seed dữ liệu lên D1 cục bộ
npm run db:migrate:local

# 3. Khởi chạy chế độ phát triển (Vite + Cloudflare Workers runtime)
npm run dev
```

## Kiểm thử & Nghiệm thu (UAT `TC-01` – `TC-15`)

```powershell
npm run typecheck   # Kiểm tra TypeScript (Client + Worker + Shared)
npm test            # Kiểm thử lõi toán học AHP / Scorecard / TOPSIS / DEA & Excel .xlsx (TC-03..11, TC-14)
npm run build       # Build Production Worker + Client SPA
```

## Triển khai chính thức lên Cloudflare Workers

D1 Production (`supplier-dss-db`), R2 (`supplier-dss-evidences`) và subdomain `vnuis-dss.workers.dev` đã được khởi tạo và nạp sẵn dữ liệu. Để đẩy mã nguồn Worker + giao diện lên `https://supplier-dss.vnuis-dss.workers.dev`, chạy 1 lần trên terminal:

```powershell
# 1. Đăng nhập Wrangler (mở trình duyệt xác nhận OAuth 1 lần)
npx wrangler login

# 2. Thiết lập biến bí mật JWT trên Cloudflare Workers (nhập chuỗi ngẫu nhiên >= 32 ký tự)
npx wrangler secret put JWT_SECRET
npx wrangler secret put REFRESH_SECRET

# 3. Triển khai bản build chính thức
npm run deploy
```

## Tài khoản Demo (7 vai trò RBAC — mật khẩu chung: `demo1234`)

Ngoài đăng nhập bằng form, hệ thống tích hợp **Quick Demo Role Switcher** ngay trên thanh tiêu đề để chuyển nhanh 7 vai trò khi thuyết trình:

| Mã tác nhân | Vai trò | Email |
| :---: | :--- | :--- |
| `ACT-01` | Giảng viên / Admin Học thuật (CMS & Audit) | `lecturer@vnuis.edu.vn` |
| `ACT-02` | Sinh viên (Sandbox cô lập `BR-13`) | `student@vnuis.edu.vn` |
| `ACT-03` | Trưởng phòng Mua hàng (Bước 1, 2, 4, Ký Cấp 2) | `head.purchasing@company.vn` |
| `ACT-04` | Chuyên viên Mua hàng / Pháp chế (Sàng lọc Bước 3, Minh chứng Bước 5, KPI Bước 8) | `purchasing.legal@company.vn` |
| `ACT-05` | Thành viên Hội đồng QA (Chấm điểm Bước 6, Ký Cấp 1) | `qa.committee@company.vn` |
| `ACT-06` | Ban Giám đốc (Ký Cấp 3 → cập nhật AVL, Dashboard) | `director@company.vn` |
| `ACT-07` | Nhà cung cấp — Cổng Đối tác (Nộp minh chứng CAPA) | `supplier@mekongbeans.vn` |
