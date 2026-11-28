# TÀI LIỆU HƯỚNG DẪN SỬ DỤNG WEBSITE (USER MANUAL)
## Hệ thống Web Hỗ trợ Đánh giá & Lựa chọn Nhà cung cấp kết hợp Cổng Học liệu Tương tác (*Supplier Evaluation DSS & Academic Knowledge Hub*)

---

| Thông tin | Chi tiết |
| :--- | :--- |
| **Đơn vị đào tạo** | Trường Quốc tế – Đại học Quốc gia Hà Nội (VNU-IS) |
| **Học phần** | *Purchasing Management* (Quản trị Mua hàng) — GVHD: TS. Hồ Nguyên Như Ý |
| **Nhóm phát triển** | Nhóm 16 (Lưu Bảo Châu, Trần Hà Anh, Vũ Thị Ngọc Huyền, Giá Thị Hoài Ngọc, Tống Thị Thanh Tuyền) |
| **Nền tảng vận hành** | Cloudflare Workers + Cloudflare D1 + Cloudflare R2 + React 19 + Vite + Hono |
| **Phiên bản tài liệu** | `v1.0` — Đồng bộ 100% với đặc tả [SRS_He_Thong_Danh_Gia_Nha_Cung_Cap.md](file:///d:/dev/logistic/SRS_He_Thong_Danh_Gia_Nha_Cung_Cap.md) |

---

## Mục lục

1. [Tổng quan Hệ thống & Kiến trúc 2 Trụ cột](#1-tổng-quan-hệ-thống--kiến-trúc-2-trụ-cột)
2. [Truy cập Website, Đăng nhập & 7 Vai trò Phân quyền (RBAC)](#2-truy-cập-website-đăng-nhập--7-vai-trò-phân-quyền-rbac)
3. [Làm quen Giao diện & Thanh Điều hướng Chung](#3-làm-quen-giao-diện--thanh-điều-hướng-chung)
4. [Hướng dẫn Trụ cột 2 — Cổng Học liệu & Phòng Thí nghiệm Mô phỏng](#4-hướng-dẫn-trụ-cột-2--cổng-học-liệu--phòng-thí-nghiệm-mô-phỏng)
   - [4.1. Cổng Học liệu Tương tác (`Học liệu` — `UI-01`)](#41-cổng-học-liệu-tương-tác-học-liệu--ui-01)
   - [4.2. Mô-đun Trọng số AHP & 14 Tiêu chí phụ (`AHP & Trọng số` — `UI-04`)](#42-mô-đun-trọng-số-ahp--14-tiêu-chí-phụ-ahp--trọng-số--ui-04)
   - [4.3. Phòng Thí nghiệm Mô phỏng (`Mô phỏng Lab` — `UI-06`)](#43-phòng-thí-nghiệm-mô-phỏng-mô-phỏng-lab--ui-06)
5. [Hướng dẫn Trụ cột 1 — Quy trình Đánh giá Nhà cung cấp 8 Bước](#5-hướng-dẫn-trụ-cột-1--quy-trình-đánh-giá-nhà-cung-cấp-8-bước)
   - [5.1. Dashboard Điều hành & Sổ AVL (`Dashboard & AVL` — `UI-02`)](#51-dashboard-điều-hành--sổ-avl-dashboard--avl--ui-02)
   - [5.2. Quản lý Kỳ Đánh giá, Hội đồng, Sàng lọc & Minh chứng (`Quy trình 8 Bước` — `UI-03`)](#52-quản-lý-kỳ-đánh-giá-hội-đồng-sàng-lọc--minh-chứng-quy-trình-8-bước--ui-03)
   - [5.3. Thẻ điểm 100 Điểm & Phê duyệt Tuần tự 3 Cấp (`Scorecard & Duyệt` — `UI-05`)](#53-thẻ-điểm-100-điểm--phê-duyệt-tuần-tự-3-cấp-scorecard--duyệt--ui-05)
   - [5.4. Giám sát KPI Định kỳ, CAPA & Cổng Nhà cung cấp (`Giám sát & CAPA`)](#54-giám-sát-kpi-định-kỳ-capa--cổng-nhà-cung-cấp-giám-sát--capa)
   - [5.5. Nhật ký Kiểm toán Bất biến (`Kiểm toán`)](#55-nhật-ký-kiểm-toán-bất-biến-kiểm-toán)
6. [Hướng dẫn Nhập/Xuất Excel `.xlsx` & In Báo cáo PDF Khổ A4](#6-hướng-dẫn-nhậpxuất-excel-xlsx--in-báo-cáo-pdf-khổ-a4)
7. [Kịch bản Demo Thuyết trình Chuẩn 5 Phút](#7-kịch-bản-demo-thuyết-trình-chuẩn-5-phút)
8. [Xử lý Lỗi Thường gặp & Giải thích Mã lỗi Hệ thống](#8-xử-lý-lỗi-thường-gặp--giải-thích-mã-lỗi-hệ-thống)

---

## 1. Tổng quan Hệ thống & Kiến trúc 2 Trụ cột

Website được thiết kế gồm **2 trụ cột tích hợp** dùng chung lõi tính toán toán học chuẩn xác (sai số $< 10^{-6}$ so với file Excel gốc `G16 - Purchasing management.xlsx`), nhưng tách biệt hoàn toàn dữ liệu thực hành đào tạo (Sandbox) và dữ liệu vận hành doanh nghiệp (Production):

- **Trụ cột 2 — Cổng Học liệu Tương tác & Phòng Thí nghiệm Mô phỏng (`UI-01`, `UI-04`, `UI-06`):**
  - Mở truy cập tự do (không cần đăng nhập) để Giảng viên, Sinh viên và Khách tham quan khám phá tổng quan thư mục **Scopus (1.098 bài báo)**, đối chiếu **AHP – TOPSIS – DEA**, tra cứu từ điển công thức **KaTeX**, và chạy tức thì **3 kịch bản `1-Click Demo`** (AHP, *Roastery X* `75.80đ`, TOPSIS/DEA).
- **Trụ cột 1 — Hệ thống Hỗ trợ Ra quyết định Đánh giá NCC 8 Bước (`UI-02`, `UI-03`, `UI-05`, Bước 8 & Kiểm toán):**
  - Số hóa khép kín quy trình mua hàng doanh nghiệp từ phân loại Kraljic (Bước 1), lập Hội đồng $\ge 3$ thành viên (Bước 2), sàng lọc Pass/Fail khóa cứng (Bước 3), khóa trọng số AHP (Bước 4), lưu trữ minh chứng trên **Cloudflare R2** (Bước 5), chấm Thẻ điểm 100 điểm (Bước 6), ký duyệt tuần tự 3 cấp vào sổ **AVL** (Bước 7), đến giám sát KPI hàng tháng, **CAPA** và Cổng Nhà cung cấp (Bước 8).

---

## 2. Truy cập Website, Đăng nhập & 7 Vai trò Phân quyền (RBAC)

### 2.1. Địa chỉ truy cập
- **Môi trường phát triển cục bộ:** Chạy `npm run dev` tại thư mục dự án, sau đó mở trình duyệt tại địa chỉ Vite hiển thị (mặc định `http://localhost:5173`).
- **Môi trường trực tuyến (sau khi deploy):** `https://supplier-dss.vnuis-dss.workers.dev`.
- **Trình duyệt & màn hình khuyến nghị:** Chrome, Edge, Safari hoặc Firefox phiên bản mới; hiển thị chuẩn trên **Desktop** ($\ge 1280 \times 720$) và **Tablet** ($\ge 768 \times 1024$).

### 2.2. Hai cách đăng nhập
1. **Chuyển nhanh vai trò thuyết trình (*Quick Demo Role Switcher*):**
   - Nhấp vào nút **Khách (Sandbox) / Tên vai trò** ở góc trên bên phải thanh tiêu đề.
   - Chọn bất kỳ vai trò nào trong danh sách 7 vai trò (`ACT-01` → `ACT-07`) để hệ thống cấp JWT thật và chuyển vai trò tức thì mà không cần gõ lại mật khẩu.
2. **Đăng nhập bằng Email & Mật khẩu (`/login`):**
   - Nhấp **Form đăng nhập** trong menu người dùng (hoặc truy cập `/login`).
   - Nhập Email tương ứng ở bảng dưới đây với mật khẩu chung cho mọi tài khoản demo là **`demo1234`** (hoặc nhấp vào 1 trong 7 thẻ đăng nhập nhanh bên phải form).

### 2.3. Bảng 7 Vai trò RBAC & Quyền hạn

| Mã | Vai trò | Tài khoản Email Demo | Quyền hạn Chính trong Hệ thống |
| :---: | :--- | :--- | :--- |
| **`ACT-01`** | Giảng viên / Admin Học thuật | `lecturer@vnuis.edu.vn` | Toàn quyền hệ thống, biên tập bài học liệu **CMS** tại `UI-01`, xem & kiểm định chuỗi **Audit Log**. |
| **`ACT-02`** | Sinh viên / Học viên Thực hành | `student@vnuis.edu.vn` | Tự do thực hành AHP, Scorecard, TOPSIS, DEA trong **Sandbox**; bị chặn truy cập dữ liệu doanh nghiệp thật (`BR-13`). |
| **`ACT-03`** | Trưởng phòng Mua hàng | `head.purchasing@company.vn` | Tạo kỳ đánh giá (Bước 1), chốt Hội đồng $\ge 3$ người (Bước 2), khóa trọng số AHP (Bước 4), đổi công tắc `B3`, **ký duyệt Cấp 2**, quản lý CAPA & Audit Log. |
| **`ACT-04`** | Chuyên viên Mua hàng / Pháp chế | `purchasing.legal@company.vn` | Tạo kỳ (Bước 1), chấm **Sàng lọc 4 điều kiện Pass/Fail** (Bước 3), tải minh chứng R2 (Bước 5), ghi nhận **KPI hàng tháng** (Bước 8). |
| **`ACT-05`** | Thành viên Hội đồng (QA Lead) | `qa.committee@company.vn` | Tính AHP (Bước 4), chấm **Phiếu 100 điểm** (Bước 6), **ký xác nhận Cấp 1** (bị chặn tự ký Cấp 2/3 theo nguyên tắc SoD `BR-11`). |
| **`ACT-06`** | Ban Giám đốc | `director@company.vn` | Xem Dashboard & AVL (`UI-02`), **ký duyệt Cấp 3** đưa NCC vào sổ AVL chính thức (hoặc chặn Hạng D), kiểm định Audit Log. |
| **`ACT-07`** | Nhà cung cấp — Cổng Đối tác | `supplier@mekongbeans.vn` | Chỉ xem hồ sơ & **CAPA** của chính doanh nghiệp mình (`Mekong Coffee Beans JSC`), tải minh chứng khắc phục CAPA lên Cloudflare R2. |

> **Lưu ý về dữ liệu khởi tạo:** Tên giảng viên, 5 thành viên Nhóm 16, số liệu Scopus, công thức 3 sheet Excel và Case Study **Roastery X (`75.80/100` — Hạng B)** lấy đúng từ tài liệu gốc của Nhóm 16. Các tên nhân sự công ty demo (*Nguyễn Đức Minh, Lê Quang Vinh...*), các NCC bổ sung (*Highland Arabica, Mekong Coffee Beans, Delta Eco Packaging, Saigon Roast Works*) và bộ **12 DMU DEA** là dữ liệu mẫu giả lập phục vụ kiểm thử đủ các trạng thái A/B/C/D, CAPA và đường biên hiệu quả.

---

## 3. Làm quen Giao diện & Thanh Điều hướng Chung

Thanh tiêu đề màu xanh navy VNU-IS ở đầu trang luôn hiển thị (tự ẩn khi in báo cáo PDF A4):

| Mục Menu | Đường dẫn | Phân hệ / Màn hình | Yêu cầu Đăng nhập |
| :--- | :---: | :--- | :---: |
| **Học liệu** | `/` | `UI-01` — Cổng Học liệu Scopus, Ma trận 9 chiều, KaTeX, 20 Tài liệu tham khảo | Không (Khách xem tự do) |
| **Mô phỏng Lab** | `/simulation` | `UI-06` — 1-Click Demo, TOPSIS (Sliders & Rank Reversal), DEA & Roastery X | Không (Khách xem tự do) |
| **AHP & Trọng số** | `/ahp-weights` | `UI-04` — Ma trận AHP màu Excel, Gauge CR, Công tắc `B3`, Import/Export `.xlsx` | Không (Đăng nhập nếu khóa vào Kỳ D1) |
| **Dashboard & AVL** | `/dashboard` | `UI-02` — 4 thẻ KPI, biểu đồ Donut lọc bảng AVL, cảnh báo SLA | Có |
| **Quy trình 8 Bước** | `/workflow` | `UI-03` — Stepper hình rắn 2 hàng, Bước 1–2–3–5 & kho minh chứng R2 | Có |
| **Scorecard & Duyệt** | `/scorecard` | `UI-05` — Phiếu chấm 100 điểm (Auto-save 30s), Radar Chart & Ký duyệt 3 cấp | Có |
| **Giám sát & CAPA** | `/monitoring` | Bước 8 — Biểu đồ KPI tháng, theo dõi CAPA & Cổng Nhà cung cấp `ACT-07` | Có |
| **Kiểm toán** | `/audit` | Nhật ký kiểm toán bất biến & nút kiểm định chuỗi băm SHA-256 (`NFR-08`) | Có (`ACT-01`, `ACT-03`, `ACT-06`) |

- **Biểu tượng Chuông thông báo** (bên cạnh bộ chuyển vai trò): Hiển thị số lượng thông báo chưa đọc (nhắc sàng lọc Bước 3, hạn tái đánh giá 30 ngày / 7 ngày / quá hạn từ Cron hàng ngày, cảnh báo CAPA và suy giảm SLA). Nhấp vào từng dòng để đánh dấu đã đọc và đi thẳng tới trang xử lý.
- Trên **Tablet / Mobile**, menu điều hướng thu gọn vào nút `☰` ở góc trên bên phải.

---

## 4. Hướng dẫn Trụ cột 2 — Cổng Học liệu & Phòng Thí nghiệm Mô phỏng

### 4.1. Cổng Học liệu Tương tác (`Học liệu` — `UI-01`)
1. **Khởi chạy nhanh 3 Demo ở phần Hero:** Nhấp 1 trong 3 nút nổi bật (`Demo 1: AHP 6×6 → Sheet 2`, `Demo 2: Case Study Roastery X`, `Demo 3: TOPSIS 4 NCC & DEA 12 DMU`) để nhảy ngay sang bài toán tương ứng.
2. **Tổng quan Thư mục Scopus:**
   - Nhấp biểu tượng **Sao chép (Copy)** ở góc phải khung mã màu đen để copy nguyên văn câu truy vấn Scopus.
   - Di chuột lên các cột biểu đồ để xem chi tiết tần suất **1.098 bài báo**: AHP (`160` — `14,57%`), DEA (`122` — `11,11%`), TOPSIS (`101` — `9,20%`).
3. **Ma trận So sánh 9 Chiều (AHP – TOPSIS – DEA):**
   - Nhấp các nút lọc bối cảnh (`Tất cả 9 chiều`, `DN nhỏ / Quán Cà phê`, `Nhiều NCC (>= 5)`, `Kiểm toán định kỳ (DEA)`) để thu gọn bảng theo tình huống thực tế.
4. **Từ điển Thuật ngữ & Công thức KaTeX:**
   - Gõ từ khóa vào ô tìm kiếm (VD: `CR`, `TOPSIS`, `OTIF`, `CAPA`, `θ*`) hoặc lọc theo nhóm (`Model`, `AHP`, `TOPSIS`, `DEA`, `Operations`).
5. **Danh mục 20 Tài liệu Tham khảo:** Nhấp **Xem đủ 20 tài liệu** để mở rộng toàn bộ danh sách `[1]`–`[20]` từ báo cáo Nhóm 16.
6. **Chỉnh sửa CMS (riêng Giảng viên `ACT-01`):** Khi đăng nhập vai trò `ACT-01`, nút **Chỉnh sửa nội dung học liệu (CMS Giảng viên)** sẽ xuất hiện ở phần Hero và khung khuyến nghị SME; nhấp để sửa tiêu đề/nội dung và lưu trực tiếp lên Cloudflare D1.

---

### 4.2. Mô-đun Trọng số AHP & 14 Tiêu chí phụ (`AHP & Trọng số` — `UI-04`)

Giao diện giữ nguyên **quy ước màu chuẩn Excel** từ tệp `G16 - Purchasing management.xlsx`:
- **Nền vàng nhạt / chữ xanh dương (`#FFF2CC` / `#0000FF`):** Ô nhập liệu có thể chỉnh sửa.
- **Nền xanh lá nhạt (`#E2EFDA`):** Kết quả trọng tâm (trọng số $w_i$, tỷ số $CR$, điểm toàn cục `/100`).
- **Chữ xanh lá đậm (`#008000`):** Giá trị liên kết chéo từ Sheet 1 (`AHP_CR`) sang Sheet 2 (`SubCriteria_Weights`).

**Các bước thao tác:**
1. **Nạp nhanh hoặc nhập tay Ma trận AHP (Khối A):**
   - Nhấp **`Demo 1 (0.22%)`** để nạp đúng 15 ô tam giác trên của Sheet `AHP_CR` → hệ thống tính tức thì trọng số `32.68%; 18.84%; 18.84%; 9.88%; 9.88%; 9.88%`, $\lambda_{\max} = 6.013811$, $CR = 0.002228$ (`0.22% < 10%`).
   - Hoặc nhấp trực tiếp vào từng ô màu vàng ở tam giác trên để chọn mức Saaty từ `1/9` đến `9`; tam giác dưới tự động tính nghịch đảo $1 / a_{ij}$.
2. **Chế độ Đa chuyên gia ($K$ chuyên gia):**
   - Nhấp **`+ Thêm chuyên gia`** để tạo thêm tab đánh giá riêng cho từng thành viên Hội đồng. Hệ thống tự động tổng hợp ma trận đồng thuận bằng **Trung bình nhân** $a_{ij} = \left(\prod_{k=1}^K a_{ij}^{(k)}\right)^{1/K}$.
3. **Kiểm định Nhất quán CR & Sửa mâu thuẫn (Khối B):**
   - Quan sát **Đồng hồ bán nguyệt CR Gauge**: vùng **Xanh lá** ($CR < 10\%$) cho phép khóa; vùng **Đỏ** ($CR \ge 10\%$) sẽ **vô hiệu hóa nút `Khóa Trọng số`** theo `BR-04`.
   - Thử nhấp **`Test CR lỗi (TC-05)`**: $CR$ nhảy lên `29.24%`, các ô mâu thuẫn hàng đầu (`C2-C3`, `C1-C2`) nhấp nháy khung đỏ kèm danh sách gợi ý giá trị tiệm cận $w_i / w_j$.
4. **Chuyển nguồn trọng số cho 14 Tiêu chí phụ (Khối C — Công tắc `B3`):**
   - Chọn 1 trong 3 chế độ trên thanh công tắc:
     - **`B3 = 1: Proposed (30/20/20/10/10/10)`:** Dùng bộ trọng số đề xuất (`15, 8, 7, 12, 8, 10, 5, 5, 5, 5, 5, 5, 6, 4 = 100 điểm`).
     - **`B3 = 2: AHP Sheet 1`:** Kéo trực tiếp trọng số 6 nhóm từ Khối A (`16.34; 8.71; 7.62; ... = 100 điểm`) và hiển thị cột chênh lệch `Difference`.
     - **`B3 = 3: Tùy chỉnh Local`:** Cho phép chỉnh trực tiếp cột `Local Weight` từng tiêu chí phụ (hệ thống kiểm tra nghiêm ngặt tổng `SUMIF` trong từng nhóm phải bằng `100%`).
5. **Khóa Trọng số vào Kỳ đánh giá (D1):** Chọn 1 kỳ đánh giá ở menu thả xuống góc dưới Khối B (yêu cầu đăng nhập `ACT-03`/`ACT-05`/`ACT-01`) rồi nhấn **`Khóa Trọng số`**.

---

### 4.3. Phòng Thí nghiệm Mô phỏng (`Mô phỏng Lab` — `UI-06`)

Thanh **1-Click Demo** trên cùng giúp chuyển nhanh giữa 3 bài toán mô phỏng độc lập (có gắn nhãn **SANDBOX CÔ LẬP `BR-13`** — mọi thử nghiệm không ghi đè dữ liệu doanh nghiệp):

#### A. Tab `Demo 3A: TOPSIS A–D`
1. **Chỉnh sửa dữ liệu trực tiếp:** Sửa số liệu trong các ô màu vàng của Ma trận Quyết định $X$ hoặc xóa bớt dòng NCC (tối thiểu còn 2 NCC).
2. **Phân tích độ nhạy trọng số thời gian thực (`< 100 ms`):**
   - Kéo bất kỳ thanh trượt nào (`Quality`, `Delivery`, `Price`, `Service`); các trọng số còn lại tự động cân bằng tỷ lệ để tổng luôn giữ đúng `100.0%`, biểu đồ và bảng xếp hạng nhảy ngay lập tức.
   - Nhấn **`Kịch bản Giá = 45% (TC-10)`** để đặt nhanh `[0.25, 0.20, 0.45, 0.10]` → quan sát **`Supplier C` vươn lên Hạng 1 (`0.6696`)**, đẩy `Supplier B` xuống Hạng 4 (`0.3638`).
3. **Minh họa Hiện tượng Đảo ngược Thứ hạng (*Rank Reversal* — 2 cấp cảnh báo):**
   - Nhấn **`Ẩn Supplier D (TC-10)`**: xuất hiện **Biểu ngữ Vàng (Cảnh báo dịch chuyển $A^+/A^-$)** cho thấy $C_i$ của `B, A, C` thay đổi (`0.6240; 0.4656; 0.4299`).
   - Nhấn **`Thêm NCC mồi E (Đảo hạng thật!)`**: dù `Supplier E` đứng **cuối bảng (#5)**, việc thêm nó làm xuất hiện **Biểu ngữ Đỏ (Đảo ngược thứ hạng thật)** vì **`Supplier C` nhảy từ #3 lên #1**, vượt cả `Supplier B` và `Supplier A`!
4. Nhấn **`Xem chi tiết Norm_j, A+ và A-`** để đối chiếu các bước tính trung gian.

#### B. Tab `Demo 3B: DEA 12 DMU`
1. **Chọn mô hình & hướng tối ưu:** Chuyển đổi giữa **`CCR (CRS)`** vs **`BCC (VRS — Σλ = 1)`** và **`Input-Oriented (Min θ)`** vs **`Output-Oriented (Max φ)`**.
2. **Kiểm chứng Quy tắc cỡ mẫu Cooper et al. (2007):**
   - Nhấn **`Nạp 8 DMU (Test cảnh báo TC-11)`**: hệ thống bật banner vàng cảnh báo $n = 8 < \max\{2 \times 2, 3(2+2)\} = 12$.
   - Nhấn **`Nạp 12 DMU chuẩn (≥ n_min)`**: banner biến mất; xem biểu đồ phân tán **Đường biên hiệu quả** (chấm xanh lá $\theta^* = 100\%$ vs chấm vàng $\theta^* < 100\%$) cùng bảng chi tiết **Scale Efficiency**, **Peers tham chiếu ($\lambda^*$)** và **Slacks ($s^-, s^+$)**.

#### C. Tab `Demo 2: Roastery X (75.8đ)`
- Nạp sẵn bộ 14 tiêu chí ngành Quán Cà phê / Xưởng rang xay với điểm gốc của *Roastery X* (`75.80 / 100` — Hạng B, tô sáng 5 tiêu chí đạt 3 điểm).
- Nhấn vào các nút số `1..5` để thử kịch bản *"Nếu cải thiện 1 tiêu chí từ 3 lên 4 thì tổng điểm tăng bao nhiêu?"* — biểu đồ **Radar 6 trục** và bảng **Gap Analysis** cập nhật tức thì.
- Hỗ trợ nút **`Khôi phục 75.80đ`**, **`In / Xuất PDF A4`** và **`Xuất Excel`**.

---

## 5. Hướng dẫn Trụ cột 1 — Quy trình Đánh giá Nhà cung cấp 8 Bước

### 5.1. Dashboard Điều hành & Sổ AVL (`Dashboard & AVL` — `UI-02`)
- **4 Thẻ KPI tổng quan:** Hiển thị số NCC đang hiệu lực trong AVL, số NCC sắp đến hạn tái đánh giá ($\le 30$ ngày), số kế hoạch CAPA đang mở và số phiếu điểm chờ ký duyệt 3 cấp.
- **Lọc tương tác bằng Biểu đồ Donut:** Nhấp trực tiếp vào từng lát cắt (**Hạng A**, **Hạng B**, **Hạng C**, **Hạng D**) trên biểu đồ Donut để lọc nhanh danh sách bảng AVL bên phải; nhấp lại lần nữa (hoặc bấm **Bỏ lọc**) để xem tất cả.
- **Khu vực cảnh báo phía dưới:** Liệt kê các tháng có dấu hiệu suy giảm SLA (QA `< 95%`, OTIF `< 90%`, khiếu nại $\ge 3$) và 5 thông báo mới nhất cần xử lý.

---

### 5.2. Quản lý Kỳ Đánh giá, Hội đồng, Sàng lọc & Minh chứng (`Quy trình 8 Bước` — `UI-03`)

1. **Chọn kỳ đánh giá hoặc Khởi tạo Kỳ mới (Bước 1 — Kraljic):**
   - Chọn kỳ hiện có ở ô chọn trên cùng (mặc định có sẵn *Đánh giá NCC Hạt Cà phê Rang — Quý 4/2026*), hoặc nhấn **`+ Tạo Kỳ mới (Bước 1)`** (vai trò `ACT-03`, `ACT-04`, `ACT-01`).
   - Điền tên kỳ, nhóm mặt hàng, chọn phân loại **Kraljic** (`Strategic` $\rightarrow$ bắt buộc `FULL_ONSITE_AUDIT`; `Leverage` $\rightarrow$ `STANDARD_DESK_AUDIT`; `Routine` $\rightarrow$ `LIGHTWEIGHT_CHECK`) và bộ mẫu tiêu chí rồi nhấn **`Khởi tạo Kỳ đánh giá`**.
2. **Xem tiến độ trên Sơ đồ Hình rắn 8 Bước:**
   - Hàng 1 chạy từ trái sang phải (Bước 1 → 4); Hàng 2 chạy từ phải sang trái (Bước 5 → 8). Hai bước có khung xanh dương là Bước 4 (AHP) và Bước 6 (Scorecard/TOPSIS/DEA).
   - Có đường dẫn nhanh **`Mở Bước 4 (AHP) →`** và **`Mở Bước 6–7 (Scorecard) →`**.
3. **Thành lập Hội đồng Đánh giá (Bước 2 — `BR-02`):**
   - Ở khung trái **Bước 2: Hội đồng Đánh giá**, tích chọn thành viên từ các phòng ban khác nhau rồi nhấn **`Chốt Hội đồng`**.
   - Nếu chọn ít hơn **3 thành viên**, hệ thống sẽ chặn và báo lỗi `BR-02` (`HTTP 422`).
4. **Thêm NCC & Chấm Sàng lọc 4 Điều kiện Pass/Fail (Bước 3 — `BR-03`):**
   - Dùng ô **`+ Thêm NCC vào kỳ...`** + nút **`Thêm`** để đưa NCC vào danh sách đánh giá.
   - Nhấn nút **`Sàng lọc B3`** ở dòng NCC muốn kiểm tra để mở hộp thoại 4 điều kiện bắt buộc (ĐK 1 Pháp nhân, ĐK 2 Không vi phạm 3 năm, ĐK 3 Quy chuẩn ngành, ĐK 4 NDA/CoC).
   - Chọn **Pass/Fail** từng dòng:
     - Đạt cả 4/4 $\rightarrow$ trạng thái **`PASSED (4/4)`**, nút **`Chấm B6 →`** được mở khóa.
     - Rớt $\ge 1$ điều kiện $\rightarrow$ bắt buộc nhập **Lý do loại** ($\ge 5$ ký tự) $\rightarrow$ trạng thái chuyển **`FAILED_EXCLUDED`** và nút Bước 6 bị khóa cứng (**`Đã khóa B6`**).
5. **Quản lý Minh chứng trên Cloudflare R2 (Bước 5):**
   - Nhấn nút số tệp ở cột **Minh chứng R2** (VD: `0 tệp`) để mở kho minh chứng.
   - Chọn loại tài liệu (`ON_SITE_AUDIT`, `DOCUMENT`, `SAMPLE_TEST`, `FINANCIAL_STMT`, `QA_RECORD`), nhập tiêu đề, chọn tệp `.pdf / .jpg / .png / .xlsx` ($\le 10\text{ MB}$) và nhấn **`Tải lên Cloudflare R2`**.
   - Các tệp đã lưu có nút **`Tải về`** tải trực tiếp từ Cloudflare R2.
6. Nhấn **`Export Excel Kỳ`** ở góc trên phải để tải toàn bộ Workbook `.xlsx` sống của kỳ đang chọn.

---

### 5.3. Thẻ điểm 100 Điểm & Phê duyệt Tuần tự 3 Cấp (`Scorecard & Duyệt` — `UI-05`)

1. **Chọn Kỳ và Nhà cung cấp:** Chọn từ 2 ô thả xuống ở đầu trang (hoặc đi thẳng từ nút **`Chấm B6 →`** bên `UI-03`). Nếu chọn nhầm NCC chưa đạt Bước 3, banner đỏ **`ERR_SCREENING_FAILED_LOCKED`** sẽ hiển thị và vô hiệu hóa toàn bộ bảng chấm điểm.
2. **Chấm điểm 14 tiêu chí (Bước 6):**
   - Nhấn chọn điểm nguyên `1` đến `5` cho từng tiêu chí; tổng điểm `/100`, **Xếp hạng A / B / C / D**, cờ cảnh báo điểm yếu **`≤ 3`** và **Biểu đồ Radar 6 trục** cập nhật theo thời gian thực.
   - Khi phiếu đang ở trạng thái `DRAFT`, hệ thống **tự động lưu nháp mỗi 30 giây** (hiển thị mốc giờ *Tự động lưu nháp lúc...*).
   - Nhập nhận xét tổng hợp rồi nhấn **`Lưu nháp`** (nếu chưa xong) hoặc **`Nộp Phiếu điểm`** (`SUBMITTED`) để chuyển sang Bước 7.
3. **Ký duyệt Tuần tự 3 Cấp & Tách biệt Nhiệm vụ — SoD (Bước 7 — `BR-11`, `BR-12`):**
   - Nhập ý kiến chỉ đạo (nếu có) ở khung **Bước 7: Phê duyệt Tuần tự 3 Cấp**.
   - Ký đúng thứ tự từng cấp (có thể đổi nhanh vai trò bằng **Quick Demo Role Switcher** ở góc trên phải):
     1. **Cấp 1 (`Ký Cấp 1`):** Đăng nhập vai trò `ACT-05` (*Thành viên Hội đồng*).
     2. **Cấp 2 (`Ký Cấp 2`):** Chuyển sang `ACT-03` (*Trưởng phòng Mua hàng*). *(Nếu người chấm tự bấm Ký Cấp 2 sẽ bị chặn `403 ERR_SOD_VIOLATION`.)*
     3. **Cấp 3 (`Ký Cấp 3`):** Chuyển sang `ACT-06` (*Ban Giám đốc*). Khi ký Cấp 3 hoàn tất:
        - **Hạng A (`>= 85`) / Hạng B (`70 – <85`):** Tự động ghi nhận vào sổ **AVL** với hạn tái đánh giá `+12 tháng`.
        - **Hạng C (`55 – <70`):** Đưa vào AVL trạng thái `CONDITIONAL_CAPA` (`+6 tháng`) và **tự động sinh kế hoạch CAPA** chứa danh sách các tiêu chí $\le 3$ điểm.
        - **Hạng D (`< 55`):** **Chặn không cho vào AVL** (`BLOCKED_GRADE_D_DISQUALIFIED`) và gắn trạng thái ngừng hợp tác.
   - Mỗi cấp ký đều lưu **mã băm chữ ký điện tử SHA-256** và ghi vào nhật ký kiểm toán.

---

### 5.4. Giám sát KPI Định kỳ, CAPA & Cổng Nhà cung cấp (`Giám sát & CAPA`)

Trang này tự động thay đổi giao diện theo vai trò đăng nhập:

- **Đối với nhân sự nội bộ (`ACT-03`, `ACT-04`, `ACT-05`, `ACT-06`, `ACT-01`):**
  1. Chọn NCC ở góc trên phải để xem **Biểu đồ Diễn biến KPI Hàng tháng** (đường `QA Lot Acceptance %` kèm đường ngưỡng đỏ `95%`, và đường `OTIF %` kèm đường ngưỡng cam `90%`).
  2. Điền biểu mẫu **Ghi nhận KPI Tháng mới** (`Tháng`, `Số khiếu nại`, `Tỷ lệ lô đạt QA %`, `Tỷ lệ OTIF %`, `Ghi chú`) và nhấn **`Lưu KPI & Kiểm tra Ngưỡng SLA`**. Nếu QA `< 95%` hoặc OTIF `< 90%` hoặc khiếu nại $\ge 3$, hệ thống tự phát cảnh báo suy giảm SLA.
  3. Ở phần **Kế hoạch Khắc phục & Phòng ngừa — CAPA**, kiểm tra minh chứng NCC đã nộp và nhấn **`Xác minh & Đóng CAPA (VERIFIED_CLOSED)`** khi đạt yêu cầu.
- **Đối với Nhà cung cấp (`ACT-07` — `supplier@mekongbeans.vn`):**
  1. Chỉ nhìn thấy lịch sử KPI và các kế hoạch **CAPA** của riêng doanh nghiệp mình (được cô lập dữ liệu hoàn toàn).
  2. Nhập ghi chú khắc phục vào ô **Ghi chú khắc phục của NCC...** và nhấn **`Nộp minh chứng CAPA (R2)`** để tải tệp bằng chứng khắc phục lên Cloudflare R2; trạng thái CAPA tự chuyển sang **`SUBMITTED`** chờ QA xác minh.

---

### 5.5. Nhật ký Kiểm toán Bất biến (`Kiểm toán`)
- Dành cho `ACT-01` (Giảng viên/Admin), `ACT-03` (Trưởng phòng Mua hàng) và `ACT-06` (Ban Giám đốc).
- Hiển thị danh sách toàn bộ thao tác trọng yếu (đăng nhập, tạo kỳ, chốt hội đồng, sàng lọc, khóa AHP, đổi `B3`, nộp Scorecard, ký duyệt 3 cấp, upload minh chứng, CAPA) kèm mã băm **`SHA-256 Record Hash`**.
- Nhấn nút **`Kiểm định Toàn vẹn Chuỗi SHA-256`** để máy chủ quét lại toàn bộ liên kết `prev_hash → record_hash` từ bản ghi đầu tiên đến cuối cùng và xác nhận không có dấu hiệu sửa/xóa dữ liệu.

---

## 6. Hướng dẫn Nhập/Xuất Excel `.xlsx` & In Báo cáo PDF Khổ A4

### 6.1. Nhập / Xuất Workbook Excel `.xlsx` (`FR-CALC-12`)
- **Import `.xlsx`:** Tại trang **`AHP & Trọng số` (`UI-04`)**, nhấn **`Import .xlsx`** và chọn tệp `G16 - Purchasing management.xlsx` (hoặc tệp `.xlsx` đã chỉnh sửa đúng cấu trúc 3 sheet, dung lượng $\le 10\text{ MB}$). Hệ thống kiểm tra từng tọa độ ô (nếu sai thang Saaty sẽ báo chính xác tọa độ như `AHP_CR!D7`), tự động tính lại $CR$, công tắc `B3` và nạp lên giao diện.
- **Export `.xlsx`:**
  - Tại `UI-04`, `UI-06` hoặc `UI-03` (`Export Excel Kỳ`), nhấn nút **Export Excel**.
  - Tệp tải về mở trực tiếp trên Microsoft Excel / LibreOffice / Google Sheets với **đầy đủ công thức sống** (`=1/...`, `=AVERAGE(...)`, `=INDEX/MATCH`, `=CHOOSE($B$3,...)`, `=SUMIF(...)`, `=SQRT(SUMSQ(...))`, `=SQRT(SUMXMY2(...))`, `=RANK(...)`) và giữ nguyên màu ô chuẩn Excel.

### 6.2. In / Xuất Báo cáo PDF Khổ A4 (`NFR-05`)
- Nhấn nút **`In Báo cáo A4`** tại trang **`Scorecard & Duyệt` (`UI-05`)** hoặc **`In / Xuất PDF A4`** tại Tab *Roastery X* của **`Mô phỏng Lab` (`UI-06`)**.
- Trong hộp thoại in của trình duyệt, chọn máy in **`Save as PDF` (Lưu dưới dạng PDF)**, khổ giấy **A4**, bật tùy chọn **Background graphics (Đồ họa nền)** để giữ nguyên màu nhận diện VNU-IS, biểu đồ Radar và khung chữ ký phê duyệt 3 cấp.

---

## 7. Kịch bản Demo Thuyết trình Chuẩn 5 Phút

Gợi ý trình tự trình bày mượt mà nhất trước Hội đồng / Giảng viên:

1. **Phút 1 — Tổng quan Học thuật (`Học liệu` `/`):** Giới thiệu logo VNU-IS & nhóm thực hiện, chỉ ra biểu đồ **1.098 bài báo Scopus** (`AHP 14,57%`, `DEA 11,11%`, `TOPSIS 9,20%`), lọc nhanh Ma trận 9 chiều và gõ thử `CR` vào Từ điển KaTeX.
2. **Phút 2 — AHP & Công tắc `B3` (`AHP & Trọng số` `/ahp-weights`):**
   - Nhấn **`Demo 1 (0.22%)`** → chỉ ra đồng hồ Gauge xanh `0.22%`, bấm qua lại **`B3 = 1`** và **`B3 = 2`** cho thấy 14 tiêu chí tự đổi điểm tức thì.
   - Nhấn **`Test CR lỗi (TC-05)`** → cho thấy đồng hồ đỏ `29.24%`, ô mâu thuẫn nhấp nháy và nút **`Khóa Trọng số`** tự khóa.
   - Nhấn **`Export .xlsx`** (hoặc **`Import .xlsx`** file gốc) để chứng minh tương thích công thức sống.
3. **Phút 3 — Mô phỏng TOPSIS, Rank Reversal & DEA (`Mô phỏng Lab` `/simulation`):**
   - Tại Tab **TOPSIS**, kéo thanh trượt hoặc nhấn **`Kịch bản Giá = 45%`** (`Supplier C` vươn lên #1).
   - Nhấn **`Thêm NCC mồi E (Đảo hạng thật!)`** để trình diễn **Biểu ngữ Đỏ** (NCC mồi xếp #5 nhưng làm `C` từ #3 nhảy lên #1 vượt cả `B` và `A`).
   - Chuyển Tab **DEA**, bấm **`Nạp 8 DMU`** (hiện cảnh báo cỡ mẫu `< 12`) rồi bấm **`Nạp 12 DMU chuẩn`** (xem đường biên hiệu quả & Peers $\lambda^*$).
   - Chuyển Tab **Roastery X** chỉ ra đúng **`75.80 / 100` (Hạng B)** và 5 điểm yếu $\le 3$ điểm.
4. **Phút 4 — Quy trình 8 Bước & Sàng lọc khóa cứng (`Quy trình 8 Bước` `/workflow`):**
   - Dùng **Quick Demo Role Switcher** chọn **`ACT-03` (Trưởng phòng Mua hàng)**.
   - Chỉ ra **Sơ đồ Hình rắn 8 bước**, NCC `Saigon Roast Works` bị **`FAILED_EXCLUDED` — `Đã khóa B6`**, và thử mở **Sàng lọc B3** cho `Delta Eco Packaging`.
5. **Phút 5 — Ký duyệt 3 Cấp SoD, Cổng NCC & Chuỗi Audit (`Scorecard`, `Giám sát & CAPA`, `Kiểm toán`):**
   - Mở `UI-05` xem *Roastery X* đã đủ 3 chữ ký SHA-256; mở `Dashboard & AVL` nhấp vào lát cắt Donut lọc Hạng A/B/C.
   - Đổi vai trò sang **`ACT-07` (Nhà cung cấp)** vào `Giám sát & CAPA` cho thấy NCC chỉ xem được CAPA của chính mình.
   - Đổi sang **`ACT-01` (Giảng viên)** vào `Kiểm toán` nhấn **`Kiểm định Toàn vẹn Chuỗi SHA-256`** chốt bài thuyết trình!

---

## 8. Xử lý Lỗi Thường gặp & Giải thích Mã lỗi Hệ thống

| Thông báo / Mã lỗi | Nguyên nhân | Cách xử lý |
| :--- | :--- | :--- |
| **`401 ERR_UNAUTHORIZED`** | Chưa đăng nhập hoặc phiên JWT (30 phút) đã hết hạn. | Chọn 1 vai trò trên **Quick Demo Role Switcher** ở góc trên phải hoặc đăng nhập lại tại `/login`. |
| **`403 ERR_FORBIDDEN_RBAC`** | Vai trò hiện tại không có quyền thao tác (VD: Sinh viên vào Kỳ thật, hoặc Pháp chế ký Cấp 3). | Đổi sang đúng vai trò phụ trách bước đó theo Bảng 2.3. |
| **`403 ERR_SCREENING_FAILED_LOCKED`** | NCC chưa vượt qua 4/4 điều kiện Sàng lọc Bước 3 (`BR-03`). | Vào `Quy trình 8 Bước` → nhấn **`Sàng lọc B3`** và đảm bảo đạt cả 4 điều kiện Pass. |
| **`403 ERR_SOD_VIOLATION`** | Người chấm phiếu điểm Bước 6 cố tự ký duyệt Cấp 2 hoặc Cấp 3 (`BR-11`). | Đổi sang tài khoản **`ACT-03`** (Ký Cấp 2) hoặc **`ACT-06`** (Ký Cấp 3). |
| **`422 ERR_COMMITTEE_QUORUM`** | Hội đồng Bước 2 có ít hơn 3 thành viên (`BR-02`). | Tích chọn tối thiểu **3 thành viên** trước khi bấm `Chốt Hội đồng`. |
| **`422 ERR_AHP_INCONSISTENT`** | Tỷ số nhất quán $CR \ge 10\%$ (`BR-04`). | Điều chỉnh các ô nhấp nháy đỏ theo gợi ý tỷ số $w_i/w_j$ ở Khối B cho đến khi $CR < 10\%$. |
| **`422 ERR_SEQUENCE`** | Ký duyệt sai thứ tự (VD: Giám đốc bấm Ký Cấp 3 khi chưa có Cấp 2). | Ký lần lượt đúng trình tự **Cấp 1 → Cấp 2 → Cấp 3**. |
| **`413 ERR_FILE_TOO_LARGE`** hoặc **`ERR_FILE_TYPE`** | Tệp tải lên vượt quá `10 MB` hoặc sai định dạng cho phép (`NFR-05`). | Nén tệp $\le 10\text{ MB}$ và chỉ dùng `.pdf`, `.jpg`, `.jpeg`, `.png`, `.xlsx`. |
