# TÀI LIỆU ĐẶC TẢ YÊU CẦU PHẦN MỀM (SRS)
## Hệ thống Web Hỗ trợ Đánh giá & Lựa chọn Nhà cung cấp kết hợp Cổng Học liệu Tương tác (*Supplier Evaluation DSS & Academic Knowledge Hub*)

---

## Thông tin Dự án & Học phần

| Thuộc tính | Thông tin chi tiết |
| :--- | :--- |
| **Tên hệ thống** | Hệ thống Web Hỗ trợ Đánh giá & Lựa chọn Nhà cung cấp kết hợp Cổng Học liệu Tương tác (*Supplier Evaluation DSS & Academic Knowledge Hub*) |
| **Chuẩn tài liệu** | IEEE Std 830-1998 & ISO/IEC/IEEE 29148:2018 |
| **Đơn vị đào tạo** | Trường Quốc tế – Đại học Quốc gia Hà Nội (VNU-IS) |
| **Học phần** | *Purchasing Management* (Quản trị Mua hàng) |
| **Giảng viên hướng dẫn** | TS. Hồ Nguyên Như Ý (*PhD. Ho Nguyen Nhu Y*) |
| **Nhóm thực hiện** | **Nhóm 16**: Lưu Bảo Châu (23070252), Trần Hà Anh (23070526), Vũ Thị Ngọc Huyền (23070334), Giá Thị Hoài Ngọc (23070298), Tống Thị Thanh Tuyền (23070002) |
| **Nguồn dữ liệu chuẩn** | `Group 16 - Midterm.pdf` (43 trang, 10/2026) & `G16 - Purchasing management.xlsx` (3 sheet: `AHP_CR`, `SubCriteria_Weights`, `TOPSIS_Example`) |
| **Phiên bản tài liệu** | `v1.0` (Final Integrated Release) |

## Bảng Kiểm soát Phiên bản Tài liệu (Document Version Control)

| Phiên bản | Ngày | Người thực hiện / Vai trò | Mô tả thay đổi | Trạng thái |
| :---: | :---: | :--- | :--- | :---: |
| **0.1** | 10/2026 | Nhóm 16 – VNU-IS | Xây dựng báo cáo nghiên cứu học thuật (`Group 16 - Midterm.pdf`) và mô hình bảng tính Excel (`G16 - Purchasing management.xlsx`). | Nguồn gốc |
| **0.9** | 27/11/2026 | Nhóm Chuyên gia Đặc tả (`spec-process`, `spec-math`, `spec-arch`) | Biên soạn chi tiết 3 phần đặc tả: Chương 1–3 (`FR-BP-01`–`07`, `BR-01`–`13`), Chương 4 (`FR-CALC-01`–`12`), Chương 5–8 (Kiến trúc, ERD, API, `UI-01`–`06`, `NFR-01`–`14`, RTM, `TC-01`–`15`). | Đã kiểm định |
| **1.0** | 27/11/2026 | Biên tập viên Hợp nhất (`integrator`) & Kiểm định viên (`verifier`) | Hợp nhất toàn văn Chương 1–8, chuẩn hóa cấp tiêu đề, đồng bộ số hiệu Bảng/Hình và mã truy xuất, bổ sung Trang thông tin & Mục lục hoàn chỉnh. | **Phát hành chính thức** |

---

## Mục lục (Table of Contents)

- **[Chương 1: Giới thiệu Tổng quan](#chương-1-giới-thiệu-tổng-quan)**
  - [1.1. Mục đích tài liệu](#11-mục-đích-tài-liệu)
  - [1.2. Bối cảnh và Động lực thực tiễn](#12-bối-cảnh-và-động-lực-thực-tiễn)
  - [1.3. Phạm vi Hệ thống](#13-phạm-vi-hệ-thống)
  - [1.4. Bảng Thuật ngữ, Từ viết tắt & Ký hiệu](#14-bảng-thuật-ngữ-từ-viết-tắt--ký-hiệu)
  - [1.5. Tài liệu Tham chiếu](#15-tài-liệu-tham-chiếu)
- **[Chương 2: Tác nhân Hệ thống, Ma trận Phân quyền & Tổng quan Quy trình](#chương-2-tác-nhân-hệ-thống-ma-trận-phân-quyền--tổng-quan-quy-trình)**
  - [2.1. Đặc tả Tác nhân Hệ thống (System Actors)](#21-đặc-tả-tác-nhân-hệ-thống-system-actors)
  - [2.2. Ma trận Phân quyền theo Vai trò (RBAC Matrix)](#22-ma-trận-phân-quyền-theo-vai-trò-rbac-matrix)
  - [2.3. Tổng quan Quy trình Nghiệp vụ 8 Bước](#23-tổng-quan-quy-trình-nghiệp-vụ-8-bước)
- **[Chương 3: Đặc tả Yêu cầu Chức năng Nghiệp vụ & Quy tắc Nghiệp vụ](#chương-3-đặc-tả-yêu-cầu-chức-năng-nghiệp-vụ--quy-tắc-nghiệp-vụ)**
  - [3.1. Bước 1 – Phân loại mặt hàng & nhà cung cấp (`FR-BP-01`)](#31-bước-1--phân-loại-mặt-hàng--nhà-cung-cấp-fr-bp-01)
  - [3.2. Bước 2 – Thành lập Hội đồng đánh giá (`FR-BP-02`)](#32-bước-2--thành-lập-hội-đồng-đánh-giá-fr-bp-02)
  - [3.3. Bước 3 – Sàng lọc điều kiện bắt buộc Pass/Fail (`FR-BP-03`)](#33-bước-3--sàng-lọc-điều-kiện-bắt-buộc-passfail-fr-bp-03)
  - [3.4. Bước 5 – Thu thập dữ liệu, minh chứng & Quản lý Template đa ngành (`FR-BP-04`)](#34-bước-5--thu-thập-dữ-liệu-minh-chứng--quản-lý-template-đa-ngành-fr-bp-04)
  - [3.5. Bước 7 – Phân hạng Nhà cung cấp, Phê duyệt 3 cấp & Quản lý AVL (`FR-BP-05`)](#35-bước-7--phân-hạng-nhà-cung-cấp-phê-duyệt-3-cấp--quản-lý-avl-fr-bp-05)
  - [3.6. Bước 8 – Giám sát định kỳ & Theo dõi CAPA (`FR-BP-06`)](#36-bước-8--giám-sát-định-kỳ--theo-dõi-capa-fr-bp-06)
  - [3.7. Phân hệ Cổng Học liệu & Thực hành Mô phỏng – Academic Showcase (`FR-BP-07`)](#37-phân-hệ-cổng-học-liệu--thực-hành-mô-phỏng--academic-showcase-fr-bp-07)
  - [3.8. Bảng Tổng hợp Quy tắc Nghiệp vụ (`BR-xx`)](#38-bảng-tổng-hợp-quy-tắc-nghiệp-vụ-br-xx)
- **[Chương 4: Đặc tả Chi tiết Bộ Máy Tính Toán & Thuật toán (`FR-CALC-xx`)](#chương-4-đặc-tả-chi-tiết-bộ-máy-tính-toán--thuật-toán-fr-calc-xx)**
  - [4.1. Mô-đun Trọng số AHP & Kiểm định Nhất quán CR (`FR-CALC-01` – `FR-CALC-04`)](#41-mô-đun-trọng-số-ahp--kiểm-định-nhất-quán-cr-fr-calc-01--fr-calc-04)
  - [4.2. Mô-đun Trọng số Toàn cục 14 Tiêu chí Phụ & Chấm điểm Scorecard 100 Điểm (`FR-CALC-05` – `FR-CALC-06`)](#42-mô-đun-trọng-số-toàn-cục-14-tiêu-chí-phụ--chấm-điểm-scorecard-100-điểm-fr-calc-05--fr-calc-06)
  - [4.3. Mô-đun Xếp hạng TOPSIS (`FR-CALC-07` – `FR-CALC-09`)](#43-mô-đun-xếp-hạng-topsis-fr-calc-07--fr-calc-09)
  - [4.4. Mô-đun Đánh giá Hiệu quả Tương đối DEA (`FR-CALC-10` – `FR-CALC-11`)](#44-mô-đun-đánh-giá-hiệu-quả-tương-đối-dea-fr-calc-10--fr-calc-11)
  - [4.5. Đặc tả Xuất/Nhập Workbook Excel `.xlsx` (`FR-CALC-12`)](#45-đặc-tả-xuấtnhập-workbook-excel-xlsx-fr-calc-12)
- **[Chương 5: Kiến trúc Hệ thống, Thiết kế CSDL (ERD) & Đặc tả API](#chương-5-kiến-trúc-hệ-thống-thiết-kế-csdl-erd--đặc-tả-api)**
  - [5.1. Kiến trúc Công nghệ Đề xuất (Technology Stack)](#51-kiến-trúc-công-nghệ-đề-xuất-technology-stack)
  - [5.2. Sơ đồ Kiến trúc Tổng thể Hệ thống](#52-sơ-đồ-kiến-trúc-tổng-thể-hệ-thống)
  - [5.3. Thiết kế Cơ sở dữ liệu Quan hệ (ERD)](#53-thiết-kế-cơ-sở-dữ-liệu-quan-hệ-erd)
  - [5.4. Đặc tả RESTful API Endpoints Chính](#54-đặc-tả-restful-api-endpoints-chính)
- **[Chương 6: Đặc tả Giao diện Người dùng (UI/UX Screen Specifications & User Flows)](#chương-6-đặc-tả-giao-diện-người-dùng-uiux-screen-specifications--user-flows)**
  - [6.1. Sơ đồ Điều hướng Luồng Người dùng Tổng thể (User Flow)](#61-sơ-đồ-điều-hướng-luồng-người-dùng-tổng-thể-user-flow)
  - [6.2. Đặc tả Chi tiết 6 Phân khu Màn hình](#62-đặc-tả-chi-tiết-6-phân-khu-màn-hình)
- **[Chương 7: Yêu cầu Phi chức năng (`NFR-xx`)](#chương-7-yêu-cầu-phi-chức-năng-nfr-xx)**
- **[Chương 8: Ma trận Truy xuất Nguồn gốc Yêu cầu (RTM) & Kịch bản Kiểm thử Nghiệm thu (UAT)](#chương-8-ma-trận-truy-xuất-nguồn-gốc-yêu-cầu-rtm--kịch-bản-kiểm-thử-nghiệm-thu-uat)**
  - [8.1. Ma trận Truy xuất Nguồn gốc Yêu cầu (Requirements Traceability Matrix – RTM)](#81-ma-trận-truy-xuất-nguồn-gốc-yêu-cầu-requirements-traceability-matrix--rtm)
  - [8.2. Danh sách 15 Kịch bản Kiểm thử Nghiệm thu (UAT Test Cases: `TC-01` – `TC-15`)](#82-danh-sách-15-kịch-bản-kiểm-thử-nghiệm-thu-uat-test-cases-tc-01--tc-15)

---

# Chương 1: Giới thiệu Tổng quan

## 1.1. Mục đích tài liệu

Tài liệu Đặc tả Yêu cầu Phần mềm (Software Requirements Specification – SRS) này được biên soạn theo chuẩn **IEEE Std 830-1998** và **ISO/IEC/IEEE 29148:2018**, nhằm xác định đầy đủ, chính xác và có thể kiểm chứng các yêu cầu nghiệp vụ, quy trình vận hành, mô hình toán học ra quyết định, kiến trúc kỹ thuật, thiết kế cơ sở dữ liệu, giao diện người dùng (UI/UX), yêu cầu phi chức năng và tiêu chí kiểm thử nghiệm thu (UAT) cho **Hệ thống Web Hỗ trợ Đánh giá & Lựa chọn Nhà cung cấp kết hợp Cổng Học liệu Tương tác (Supplier Evaluation DSS & Academic Knowledge Hub)**.

Tài liệu đóng vai trò hợp đồng kỹ thuật thống nhất giữa các bên liên quan gồm: Nhóm nghiên cứu học phần *Purchasing Management* (Trường Quốc tế – ĐHQGHN), Giảng viên hướng dẫn, Sinh viên thực hành, Đội ngũ kỹ sư phát triển phần mềm, Kiến trúc sư hệ thống và Chuyên viên kiểm thử QA. Mọi mã yêu cầu (`FR-BP-xx`, `FR-CALC-xx`, `BR-xx`, `NFR-xx`, `TC-xx`) đều được đánh số xuyên suốt để phục vụ truy xuất nguồn gốc (RTM) từ tài liệu học thuật và mô hình bảng tính gốc sang sản phẩm phần mềm hoàn chỉnh.

## 1.2. Bối cảnh và Động lực thực tiễn

Trong quản trị chuỗi cung ứng hiện đại, đánh giá và lựa chọn nhà cung cấp (NCC) là quyết định chiến lược ảnh hưởng trực tiếp đến chất lượng sản phẩm, cấu trúc tổng chi phí, hiệu quả vận hành và độ tin cậy giao hàng của doanh nghiệp. Xu hướng mua hàng hiện nay đã dịch chuyển từ mua hàng giao dịch ngắn hạn (chỉ dựa trên đơn giá thấp nhất) sang xây dựng quan hệ đối tác chiến lược dài hạn, đòi hỏi doanh nghiệp phải cân bằng đồng thời nhiều nhóm tiêu chí định lượng và định tính—từ chất lượng, tiến độ giao hàng, chi phí sở hữu toàn phần ($TCO$) đến năng lực tài chính, tính bền vững môi trường và quản trị rủi ro.

Tài liệu SRS này được xây dựng trên nền tảng công trình nghiên cứu học thuật của học phần **Purchasing Management** (*Quản trị Mua hàng*):

- **Đơn vị đào tạo:** Trường Quốc tế – Đại học Quốc gia Hà Nội (International School – Vietnam National University, Hanoi / VNU-IS).
- **Đề tài gốc:** *"Search for academic literature on Scopus, select three supplier evaluator models, and compare them. Based on this comparison, develop a supplier evaluation process and design a customized supplier evaluation form."*
- **Giảng viên hướng dẫn (GVHD):** TS. Hồ Nguyên Như Ý (PhD. Ho Nguyen Nhu Y).
- **Nhóm thực hiện:** Nhóm 16 gồm 05 thành viên:
  1. Lưu Bảo Châu (MSSV: 23070252)
  2. Trần Hà Anh (MSSV: 23070526)
  3. Vũ Thị Ngọc Huyền (MSSV: 23070334)
  4. Giá Thị Hoài Ngọc (MSSV: 23070298)
  5. Tống Thị Thanh Tuyền (MSSV: 23070002)
- **Thời điểm báo cáo nguồn:** Hà Nội, tháng 10/2026 (`Group 16 - Midterm.pdf` và `G16 - Purchasing management.xlsx`).

Về mặt thực tiễn, dù kho tàng học thuật có rất nhiều phương pháp ra quyết định đa tiêu chí (MCDM), quy hoạch toán học (MP) và trí tuệ nhân tạo (AI), người làm công tác mua hàng thực tế vẫn gặp khó khăn lớn trong việc xác định **dùng mô hình nào, ở bước nào và kết nối thành quy trình lặp lại hàng năm ra sao**. Việc số hóa khung lý thuyết của Nhóm 16 thành một nền tảng Web trực quan sẽ giải quyết triệt để khoảng trống giữa lý thuyết mô hình toán học và vận hành nghiệp vụ mua hàng.

## 1.3. Phạm vi Hệ thống

Hệ thống Web được thiết kế theo kiến trúc tích hợp **02 trụ cột song hành**, dùng chung lõi tính toán toán học nhưng tách biệt rõ dữ liệu vận hành thực tế (Production) và dữ liệu thực hành đào tạo (Academic Sandbox):

1. **Trụ cột 1 – Hệ thống Hỗ trợ Ra quyết định Đánh giá & Lựa chọn Nhà cung cấp (Supplier Evaluation & Selection DSS):**
   - Số hóa khép kín **Quy trình đánh giá 8 bước** từ phân loại danh mục mặt hàng/NCC (Strategic, Leverage, Routine), thành lập Hội đồng đánh giá đa phòng ban, sàng lọc điều kiện bắt buộc (Pass/Fail 4 tiêu chí), thiết lập trọng số bằng **AHP** (kiểm định $CR < 0.10$), thu thập minh chứng theo bộ tiêu chí đa ngành (Tổng quát & Quán Cà phê/Xưởng rang xay), chấm điểm **Thẻ điểm 100 điểm** (thang 1–5) kết hợp xếp hạng **TOPSIS** và phân tích hiệu quả tương đối **DEA (CCR/BCC)**, phê duyệt 3 cấp vào sổ **Approved Vendor List (AVL)** và giám sát KPI định kỳ / theo dõi **CAPA**.
   - Hỗ trợ đọc/xuất tương thích 100% cấu trúc Workbook Excel chuẩn (`AHP_CR`, `SubCriteria_Weights`, `TOPSIS_Example`) phục vụ kiểm toán số liệu.

2. **Trụ cột 2 – Cổng Học liệu Tương tác & Phòng Thí nghiệm Mô phỏng (Academic Knowledge Hub & Simulation Lab):**
   - Cung cấp không gian học thuật cho Giảng viên và Sinh viên ngành Logistics/Quản trị Chuỗi cung ứng khám phá tổng quan thư mục **Scopus** (câu truy vấn chuẩn và thống kê **1.098 bài báo** từ tổng quan của Tronnebati et al., 2022), bảng đối chiếu chuyên sâu **AHP – TOPSIS – DEA**, từ điển thuật ngữ/ký hiệu và công thức toán học hiển thị chuẩn LaTeX.
   - Tích hợp phòng thí nghiệm tương tác (Simulation Lab) với chế độ **"1-Click Demo"** nạp nhanh 3 kịch bản mẫu (gồm mô hình AHP 6 nhóm tiêu chí, Case Study *Roastery X* đạt 75,8/100 điểm – Hạng B, và bài toán TOPSIS 4 NCC A–D kết hợp DEA), cho phép chỉnh sửa ma trận, kéo thanh trượt độ nhạy trọng số và quan sát hiện tượng đảo ngược thứ hạng (*Rank Reversal*) theo thời gian thực mà không làm ảnh hưởng đến dữ liệu doanh nghiệp.

**Ngoài phạm vi phiên bản 1.0 (Out of Scope):** Tích hợp trực tiếp hạch toán kế toán ERP/SAP (chỉ dừng ở nhập/xuất `.xlsx` và REST API chuẩn hóa), đấu thầu điện tử công khai (e-Bidding), ký số pháp lý HSM bên thứ ba (hệ thống lưu chữ ký phê duyệt điện tử nội bộ kèm Audit Trail).

## 1.4. Bảng Thuật ngữ, Từ viết tắt & Ký hiệu

Bảng tổng hợp dưới đây chuẩn hóa toàn bộ thuật ngữ, từ viết tắt và ký hiệu toán học từ mục *Nomenclature* và *Glossary* của báo cáo Nhóm 16 (trang 6–8 tài liệu gốc):

| Ký hiệu / Thuật ngữ | Tên đầy đủ (Tiếng Anh) | Diễn giải & Ý nghĩa trong Hệ thống (Tiếng Việt) | Đơn vị / Ngưỡng chuẩn |
| :--- | :--- | :--- | :--- |
| **MCDM** | Multi-Criteria Decision-Making | Phương pháp Ra quyết định Đa tiêu chí: nhánh vận trù học giải quyết các bài toán lựa chọn phức tạp có nhiều tiêu chí xung đột nhau (giá, chất lượng, tiến độ, bền vững). | Phương pháp luận |
| **AHP** | Analytic Hierarchy Process | Quy trình Phân tích Thứ bậc (Saaty, 1980): kỹ thuật MCDM phân rã mục tiêu thành cấu trúc phân tầng, dùng so sánh cặp đôi (thang 1–9) và vector riêng để tính trọng số ưu tiên. | Trọng số $\sum w_i = 1$ |
| **TOPSIS** | Technique for Order Preference by Similarity to Ideal Solution | Kỹ thuật Xếp hạng Theo mức độ Tương đồng với Giải pháp Lý tưởng (Hwang & Yoon, 1981): xếp hạng các phương án dựa trên khoảng cách Euclid tới điểm lý tưởng dương và âm. | $0 \le C_i \le 1$ |
| **DEA** | Data Envelopment Analysis | Phân tích Bao dữ liệu: phương pháp quy hoạch tuyến tính phi tham số đo lường hiệu quả kỹ thuật tương đối của các đơn vị ra quyết định (DMU) dựa trên đường biên hiệu quả thực nghiệm. | $0 < \theta \le 1$ |
| **DMU** | Decision-Making Unit | Đơn vị Ra quyết định: từng nhà cung cấp được đưa vào đánh giá trong mô hình quy hoạch tuyến tính DEA. | Thực thể NCC |
| **TCO** | Total Cost of Ownership | Tổng Chi phí Sở hữu: khung đo lường toàn bộ chi phí trực tiếp và gián tiếp trong vòng đời mua hàng (giá mua, vận chuyển, phế phẩm/hàng lỗi, bảo hành, chi phí quản lý). | VND / đơn vị chuẩn |
| **OTIF** | On-Time, In-Full | Giao hàng Đúng hạn, Đủ số lượng: chỉ số KPI cốt lõi đo lường độ tin cậy giao nhận của nhà cung cấp. | Tỷ lệ phần trăm ($\%$) |
| **PPM** | Parts Per Million | Số phần lỗi trên một triệu đơn vị: chỉ số đo lường tỷ lệ sản phẩm không đạt quy chuẩn trên mỗi triệu đơn vị sản xuất/giao nhận. | Số lỗi / $10^6$ đơn vị |
| **SLA** | Service Level Agreement | Thỏa thuận Mức độ Dịch vụ: cam kết hợp đồng xác định chuẩn hiệu suất, thời gian phản hồi và xử lý sự cố kỳ vọng từ nhà cung cấp. | Hợp đồng / Chỉ số |
| **CAPA** | Corrective Action and Preventive Action | Kế hoạch Hành động Khắc phục và Phòng ngừa: kế hoạch cải thiện có hệ thống bắt buộc áp dụng đối với NCC Hạng C nhằm xử lý các tiêu chí yếu kém. | Kế hoạch / Hạn mức |
| **AVL** | Approved Vendor List | Danh sách Nhà cung cấp Được phê duyệt: sổ đăng ký chính thức các NCC đã vượt qua sàng lọc bắt buộc và đạt chuẩn đánh giá, đủ điều kiện ký hợp đồng mua hàng. | Sổ danh mục chuẩn |
| **CCR** | Charnes, Cooper, and Rhodes Model | Mô hình DEA cơ bản (1978) giả định Hiệu suất Không đổi theo Quy mô (*Constant Returns to Scale* – CRS). | Mô hình LP (CRS) |
| **BCC** | Banker, Charnes, and Cooper Model | Mô hình DEA mở rộng (1984) giả định Hiệu suất Thay đổi theo Quy mô (*Variable Returns to Scale* – VRS, bổ sung ràng buộc lồi $\sum \lambda_j = 1$). | Mô hình LP (VRS) |
| **CI** | Consistency Index | Chỉ số Nhất quán trong AHP: đo lường mức độ sai lệch của các phán đoán so sánh cặp so với tính nhất quán bắc cầu hoàn hảo ($CI = \frac{\lambda_{\max} - n}{n - 1}$). | Số thực $\ge 0$ |
| **CR** | Consistency Ratio | Tỷ số Nhất quán trong AHP: tỷ lệ kiểm định độ logic phán đoán chuyên gia ($CR = CI / RI$). Trọng số chỉ được chấp nhận khi $CR < 0.10$ ($10\%$). | Ngưỡng $< 0.10$ |
| **RI** | Random Index | Chỉ số Ngẫu nhiên: giá trị $CI$ trung bình của 500 ma trận nghịch đảo sinh ngẫu nhiên bậc $n$ theo bảng chuẩn Saaty (ví dụ: $n=6 \Rightarrow RI = 1.24$). | Bảng hằng số Saaty |
| **$\lambda_{\max}$** | Principal Eigenvalue | Giá trị riêng lớn nhất của ma trận so sánh cặp $A$ trong AHP, dùng để tính chỉ số $CI$ (ma trận nhất quán hoàn hảo có $\lambda_{\max} = n$). | Số thực $\ge n$ |
| **$A^+$** | Positive Ideal Solution | Giải pháp Lý tưởng Dương trong TOPSIS: phương án tổng hợp lý thuyết đạt giá trị có trọng số tốt nhất trên mọi tiêu chí (lớn nhất với Benefit, nhỏ nhất với Cost). | Vector $v^+$ |
| **$A^-$** | Negative Ideal Solution | Giải pháp Lý tưởng Âm trong TOPSIS: phương án tổng hợp lý thuyết có giá trị có trọng số kém nhất trên mọi tiêu chí (nhỏ nhất với Benefit, lớn nhất với Cost). | Vector $v^-$ |
| **$C_i$** | Relative Closeness Coefficient | Hệ số Gần tương đối của NCC $i$ tới giải pháp lý tưởng trong TOPSIS ($C_i = \frac{D_i^-}{D_i^+ + D_i^-}$); giá trị càng tiến gần $1$ thì thứ hạng càng cao. | $0 \le C_i \le 1$ |
| **$\theta$** | Technical Efficiency Score | Điểm Hiệu quả Kỹ thuật trong DEA: $\theta = 1$ (cùng slack bằng 0) biểu thị NCC nằm trên đường biên hiệu quả Pareto; $\theta < 1$ biểu thị chưa hiệu quả tương đối. | $0 < \theta \le 1$ |
| **$W_j$** | Criterion Weight | Trọng số chuẩn hóa biểu thị mức độ quan trọng tương đối của tiêu chí $j$ ($\sum W_j = 1.00$ hay $100\%$). | Số thực $[0, 1]$ |
| **$S_j$** | Raw Score | Điểm thô đánh giá hiệu suất của nhà cung cấp ở tiêu chí $j$ trên thang điểm chuẩn từ 1 đến 5. | Thang $1$–$5$ |
| **Pairwise Comparison** | So sánh cặp đôi | Quá trình so sánh lần lượt từng cặp hai tiêu chí (hoặc hai phương án) theo thang đo cơ bản 1–9 của Saaty để suy ra trọng số ưu tiên toán học. | Thang $1/9$ – $9$ |
| **Mandatory Pass/Fail Screening** | Sàng lọc Bắt buộc (Đạt/Không đạt) | Giai đoạn tiền kiểm tra tại Bước 3, nơi ứng viên phải đáp ứng 100% các chuẩn mực pháp lý, quy chuẩn ngành và đạo đức kinh doanh trước khi được chấm điểm. | Pass / Fail |
| **Weighted Scoring Scorecard** | Thẻ điểm Trọng số 100 điểm | Ma trận quyết định kết hợp trọng số tiêu chí ($W_j$) và điểm đánh giá thô ($S_j$) theo công thức $\text{Weight} \times S_j / 5$ để tính tổng điểm trên thang 100. | Thang $0$–$100$ điểm |

## 1.5. Tài liệu Tham chiếu

1. IEEE Std 830-1998 – *IEEE Recommended Practice for Software Requirements Specifications*.
2. ISO/IEC/IEEE 29148:2018 – *Systems and software engineering — Life cycle processes — Requirements engineering*.
3. Báo cáo học phần Purchasing Management – Nhóm 16 VNU-IS (`Group 16 - Midterm.pdf`, tháng 10/2026) và Workbook tính toán đi kèm (`G16 - Purchasing management.xlsx`).
4. Các tài liệu học thuật nền tảng trích dẫn từ Nhóm 16: Saaty (1980) [14]; Hwang & Yoon (1981) [15]; Charnes, Cooper & Rhodes (1978) [16]; Banker, Charnes & Cooper (1984) [20]; Cooper, Seiford & Tone (2007) [17]; Dickson (1966) [19]; Weber, Current & Benton (1991) [18]; Ho, Xu & Dey (2010) [1]; Keshavarz Ghorabaee et al. (2017) [2]; Khodadadzadeh & Sadjadi (2013) [3]; Tronnebati, El Yadari & Jawab (2022) [4]; Dutta, Jaikumar & Arora (2022) [6].

---

# Chương 2: Tác nhân Hệ thống, Ma trận Phân quyền & Tổng quan Quy trình

## 2.1. Đặc tả Tác nhân Hệ thống (System Actors)

Hệ thống phục vụ đồng thời hai nhóm người dùng chính: nhóm **Học thuật & Thực hành** (Trụ cột 2) và nhóm **Nghiệp vụ Mua hàng Doanh nghiệp** (Trụ cột 1). Bảy (07) tác nhân được định danh rõ ràng như sau:

**Bảng 2.1: Danh mục 07 Tác nhân Hệ thống (System Actors)**

| Mã tác nhân | Tên tác nhân | Mô tả vai trò & Trách nhiệm chính | Phạm vi truy cập |
| :--- | :--- | :--- | :--- |
| **ACT-01** | **Giảng viên / Admin học phần** (`Lecturer / Course Admin`) | Quản trị nội dung Cổng Học liệu (Scopus, bảng so sánh mô hình, từ điển), quản lý kịch bản mẫu "1-Click Demo", giao bài tập mô phỏng, theo dõi kết quả thực hành của sinh viên và cấu hình tham số mặc định hệ thống. | Toàn quyền trên Trụ cột 2 & Cấu hình tham số; quyền xem/audit hệ thống. |
| **ACT-02** | **Sinh viên thực hành Sandbox** (`Student / Sandbox Learner`) | Khám phá tài liệu Scopus và lý thuyết AHP/TOPSIS/DEA; sử dụng chế độ "1-Click Demo" hoặc tự nhập ma trận so sánh cặp AHP, bật/tắt công tắc trọng số 14 tiêu chí, chấm thử thẻ điểm *Roastery X*, thử nghiệm thanh trượt độ nhạy TOPSIS và chạy bài toán DEA trên dữ liệu giả lập cá nhân. | Trụ cột 2 & Không gian Sandbox riêng biệt (cấm ghi vào Production DB). |
| **ACT-03** | **Trưởng phòng Mua hàng** (`Head of Purchasing`) | Chủ trì **Bước 2** (thành lập Hội đồng đánh giá $\ge 3$ thành viên), điều phối tiến độ kỳ đánh giá, duyệt đề xuất phân loại mặt hàng, rà soát bảng trọng số AHP và thực hiện ký duyệt **Cấp 2** trong quy trình phê duyệt 3 cấp AVL (Bước 7); giám sát báo cáo tổng hợp CAPA. | Trụ cột 1 (Quản trị kỳ đánh giá, Hội đồng, Ký duyệt Cấp 2, AVL, Báo cáo). |
| **ACT-04** | **Chuyên viên Mua hàng & Pháp chế** (`Purchasing / Legal Specialist`) | Thực hiện **Bước 1** (phân loại Strategic / Leverage / Routine), chủ trì **Bước 3** (kiểm tra hồ sơ pháp lý và ghi nhận Pass/Fail 4 điều kiện bắt buộc), phối hợp **Bước 5** (thu thập báo giá so sánh, hợp đồng, hồ sơ năng lực, BCTC), đồng thời là **Người đánh giá** ký xác nhận Cấp 1 cho hồ sơ mình phụ trách. | Trụ cột 1 (Bước 1, Bước 3, Bước 5, Ký Cấp 1, Theo dõi CAPA). |
| **ACT-05** | **Thành viên Hội đồng đánh giá đa phòng ban** (`Cross-Functional Committee Member`: QA, Planning, Engineering, Finance) | Tham gia **Bước 4** (nhập phán đoán so sánh cặp đôi AHP độc lập theo thang 1–9), phối hợp **Bước 5** (QA kiểm định lô hàng & audit tại chỗ; Planning đánh giá độ linh hoạt đơn gấp; Engineering đánh giá công nghệ/năng lực sản xuất; Finance thẩm định BCTC), thực hiện chấm điểm thang 1–5 tại **Bước 6** và ký xác nhận Cấp 1 (`Evaluator`). | Trụ cột 1 (Bước 4 AHP, Bước 5 minh chứng chuyên môn, Bước 6 chấm điểm, Ký Cấp 1). |
| **ACT-06** | **Giám đốc phê duyệt** (`Director`) | Thực hiện ký duyệt **Cấp 3 (cấp cuối cùng)** ở **Bước 7**, ra quyết định chính thức công nhận Hạng A/B/C/D, đưa NCC vào sổ **Approved Vendor List (AVL)** hoặc ra quyết định ngừng hợp tác (Hạng D); xem Dashboard KPI toàn diện và lịch sử Audit Trail. | Trụ cột 1 (Dashboard điều hành, Ký duyệt Cấp 3, AVL, Nhật ký kiểm toán). |
| **ACT-07** | **Nhà cung cấp** (`Supplier`) | Đăng tải hồ sơ năng lực, giấy phép kinh doanh, chứng nhận quy chuẩn (ISO 9001, ATTP...), bản cam kết bảo mật & Bộ quy tắc ứng xử cho **Bước 3 & Bước 5**; nhận thông báo kết quả xếp hạng, phản hồi và cập nhật tiến độ/minh chứng khắc phục **CAPA** (nếu đạt Hạng C). | Cổng thông tin NCC giới hạn (Nộp hồ sơ, Xem kết quả được chia sẻ, Cập nhật CAPA). |

## 2.2. Ma trận Phân quyền theo Vai trò (RBAC Matrix)

Ký hiệu quyền: **C** (*Create* – Tạo mới), **R** (*Read* – Xem), **U** (*Update* – Cập nhật/Chấm điểm), **D** (*Delete* – Xóa), **A** (*Approve/Sign* – Phê duyệt/Ký xác nhận), **—** (Không có quyền).

**Bảng 2.2: Ma trận Phân quyền theo Vai trò (RBAC Matrix)**

| Phân hệ / Chức năng nghiệp vụ | ACT-01 Giảng viên / Admin | ACT-02 Sinh viên Sandbox | ACT-03 Trưởng phòng Mua hàng | ACT-04 Mua hàng & Pháp chế | ACT-05 Hội đồng (QA/Plan/Eng/Fin) | ACT-06 Giám đốc | ACT-07 Nhà cung cấp |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Cổng Học liệu (Scopus, Bảng so sánh, Từ điển) | C, R, U, D | R | R | R | R | R | — |
| Phòng Thí nghiệm Mô phỏng & "1-Click Demo" (Sandbox) | C, R, U, D | C, R, U | R | R | R | R | — |
| Bước 1: Phân loại mặt hàng & NCC (Strategic/Leverage/Routine) | R (Mẫu) | R (Sandbox) | R, A | C, R, U | R | R | — |
| Bước 2: Thành lập & Quản lý Hội đồng đánh giá ($\ge 3$ người) | R (Mẫu) | R (Sandbox) | C, R, U, A | R | R | R | — |
| Bước 3: Sàng lọc điều kiện bắt buộc (Pass/Fail 4 tiêu chí) | R (Mẫu) | R (Sandbox) | R | C, R, U | R | R | U (Nộp minh chứng) |
| Bước 4: So sánh cặp AHP & Kiểm định $CR < 0.10$ | R (Mẫu) | C, R, U (Sandbox) | R, U, A (Khóa) | R, U | R, U (Phiếu riêng) | R | — |
| Bước 5: Thu thập minh chứng & Quản lý Template đa ngành | C, R, U, D | R, U (Sandbox) | C, R, U | C, R, U | R, U (Theo mảng) | R | U (Nộp hồ sơ) |
| Bước 6: Chấm điểm 100đ, Chạy TOPSIS & DEA | R (Mẫu) | C, R, U (Sandbox) | R, U | R, U | C, R, U | R | — |
| Bước 7: Ký duyệt 3 cấp & Cập nhật sổ AVL | — | — | A (Cấp 2) | A (Cấp 1 - nếu là Evaluator) | A (Cấp 1) | A (Cấp 3), R | R (Kết quả công bố) |
| Bước 8: Theo dõi KPI hàng tháng & Xử lý CAPA | — | — | R, A (Đóng CAPA) | C, R, U | C, R, U (QA/Eng) | R | R, U (Báo cáo CAPA) |
| Nhập / Xuất Workbook Excel (`.xlsx`) | C, R | C, R (Sandbox) | C, R | C, R | R | R | — |
| Quản trị Tài khoản, RBAC & Audit Trail bất biến | C, R, U | — | R (Nhật ký) | — | — | R (Nhật ký) | — |

## 2.3. Tổng quan Quy trình Nghiệp vụ 8 Bước

Theo Mục 5 (Bảng 12 và Hình 8, trang 22–24 báo cáo gốc Nhóm 16), quy trình đánh giá và lựa chọn nhà cung cấp được chuẩn hóa thành **08 bước tuần tự có cổng kiểm soát chất lượng**. Trong đó, các mô hình toán học được phân vai rõ ràng theo nguyên tắc kiến trúc phân lớp (*layered design*): **AHP** đảm nhiệm xác định trọng số tại Bước 4, **Thẻ điểm 100 điểm** hoặc **TOPSIS** đảm nhiệm chấm điểm và xếp hạng tại Bước 6, và **DEA** đóng vai trò phân tích bổ trợ hiệu quả tương đối tại Bước 6 / đánh giá định kỳ.

**Bảng 2.3: Tổng quan Quy trình Nghiệp vụ 8 Bước**

| Bước | Tên bước | Nội dung nghiệp vụ cốt lõi | Vai trò phụ trách | Đầu ra chính | Công cụ / Mô hình áp dụng |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Phân loại mặt hàng & NCC** (`Classify suppliers`) | Phân nhóm mặt hàng/NCC theo giá trị mua và rủi ro cung ứng: *Strategic* (Chiến lược), *Leverage* (Đòn bẩy), *Routine* (Thông thường). Nhóm càng trọng yếu thì mức độ đánh giá càng sâu. | Chuyên viên Mua hàng | Danh sách NCC theo nhóm phân loại | Ma trận Giá trị – Rủi ro |
| **2** | **Thành lập Hội đồng đánh giá** (`Form the committee`) | Chỉ định đại diện các phòng ban: Purchasing, QA, Planning, Engineering, Finance; bắt buộc tối thiểu $\ge 3$ thành viên. | Trưởng phòng Mua hàng | Quyết định thành lập Hội đồng | Quy tắc kiểm tra số lượng $\ge 3$ |
| **3** | **Sàng lọc điều kiện bắt buộc** (`Screen mandatory conditions`) | Kiểm tra Đạt/Không đạt (Pass/Fail) 4 điều kiện pháp lý & quy chuẩn tối thiểu. Rớt 1 điều kiện $\rightarrow$ loại ngay lập tức. | Mua hàng & Pháp chế | Danh sách NCC đủ điều kiện (Eligible list) | Gatekeeper Pass/Fail (Bảng 14) |
| **4** | **Thiết lập trọng số tiêu chí** (`Set criteria weights`) | Hội đồng so sánh cặp đôi 6 nhóm tiêu chí theo thang Saaty 1–9, tổng hợp bằng trung bình nhân, tính trọng số và kiểm định $CR < 0.10$; nếu $CR \ge 0.10$ phải làm lại. | Hội đồng đánh giá | Bảng trọng số tiêu chí đã khóa | Mô hình **AHP** (Sheet `AHP_CR` & `SubCriteria_Weights`) |
| **5** | **Thu thập dữ liệu & minh chứng** (`Collect data`) | Thu thập phiếu khảo sát NCC, hồ sơ năng lực, mẫu thử, BCTC, biên bản audit tại chỗ (cho nhóm trọng yếu), dữ liệu lịch sử đơn hàng & QA theo Template ngành. | QA, Mua hàng (cùng Planning/Eng/Fin) | Hồ sơ đánh giá đầy đủ cho từng NCC | Template Bảng 15 / Bảng 18–19 |
| **6** | **Chấm điểm & Xếp hạng** (`Score and rank`) | Chấm điểm từng tiêu chí trên thang 1–5 và tính điểm có trọng số (tổng /100). Khi có từ 5 NCC trở lên, có thể chạy thêm **TOPSIS** để xếp hạng; với nhóm NCC đủ lớn ($\ge 12$ DMU cho mô hình $2\times 2$), chạy **DEA** hàng năm để đo hiệu quả tương đối. | Hội đồng đánh giá | Bảng điểm chi tiết & Bảng xếp hạng NCC | Thẻ điểm 100đ, **TOPSIS**, **DEA** |
| **7** | **Phê duyệt & Phân hạng** (`Approve and grade`) | Phân hạng A, B, C hoặc D dựa trên tổng điểm; thực hiện luồng ký duyệt 3 cấp (Evaluator $\rightarrow$ Trưởng bộ phận $\rightarrow$ Giám đốc) để đưa vào AVL, hợp tác có điều kiện hoặc loại bỏ. | Evaluator $\rightarrow$ Trưởng phòng $\rightarrow$ Giám đốc | Sổ **Approved Vendor List (AVL)** & Quyết định phê duyệt | Thang hạng A/B/C/D (Bảng 16–17) |
| **8** | **Giám sát & Tái đánh giá định kỳ** (`Monitor and re-evaluate`) | Theo dõi KPI hàng tháng (chất lượng QA, giao hàng OTIF, khiếu nại); nhắc lịch tái đánh giá theo quý / 6 tháng (Hạng C) / năm (Hạng A, B); theo dõi khắc phục CAPA (Hạng C) hoặc ngừng hợp tác (Hạng D). | QA, Mua hàng | Báo cáo KPI định kỳ & Kế hoạch cải thiện (CAPA) | Dashboard giám sát & Nhật ký CAPA |

### Hình 2.1: Sơ đồ luồng tổng thể Quy trình 8 bước

```mermaid
flowchart TD
    S1["Bước 1: Phân loại mặt hàng và NCC - Strategic, Leverage, Routine (Purchasing)"]
    S2["Bước 2: Thành lập Hội đồng đánh giá - Tối thiểu 3 thành viên (Head of Purchasing)"]
    S3["Bước 3: Sàng lọc 4 điều kiện bắt buộc - Pass hoặc Fail (Purchasing và Legal)"]
    G3{"Đạt cả 4 điều kiện?"}
    EXCL["Loại ngay lập tức - Khóa hoàn toàn chức năng chấm điểm Bước 6"]
    S4["Bước 4: Thiết lập trọng số bằng AHP - So sánh cặp 6 nhóm tiêu chí (Hội đồng)"]
    G4{"Kiểm định CR nhỏ hơn 0.10?"}
    REDO4["Cảnh báo cặp mâu thuẫn - Yêu cầu Hội đồng đánh giá lại ma trận AHP"]
    S5["Bước 5: Thu thập dữ liệu và minh chứng - Chọn Template ngành và Audit (QA và Purchasing)"]
    S6["Bước 6: Chấm điểm 100đ thang 1-5 - Tùy chọn TOPSIS hoặc DEA bổ trợ (Hội đồng)"]
    S7["Bước 7: Phân hạng A, B, C, D và Ký duyệt 3 cấp - Cập nhật sổ AVL (Director)"]
    G7{"Kết quả phân hạng?"}
    GRADE_AB["Hạng A từ 85đ hoặc Hạng B 70 đến dưới 85đ - Đưa vào AVL và hợp tác"]
    GRADE_C["Hạng C 55 đến dưới 70đ - Bắt buộc lập CAPA và tái đánh giá sau 6 tháng"]
    GRADE_D["Hạng D dưới 55đ - Ngừng hợp tác và không đưa vào AVL"]
    S8["Bước 8: Giám sát KPI hàng tháng và Theo dõi CAPA - Tái đánh giá định kỳ (QA và Purchasing)"]

    S1 --> S2
    S2 --> S3
    S3 --> G3
    G3 -->|"Fail ít nhất 1 trong 4"| EXCL
    G3 -->|"Pass cả 4 điều kiện"| S4
    S4 --> G4
    G4 -->|"CR lớn hơn hoặc bằng 0.10"| REDO4
    REDO4 --> S4
    G4 -->|"CR nhỏ hơn 0.10"| S5
    S5 --> S6
    S6 --> S7
    S7 --> G7
    G7 -->|"Hạng A hoặc B"| GRADE_AB
    G7 -->|"Hạng C"| GRADE_C
    G7 -->|"Hạng D"| GRADE_D
    GRADE_AB --> S8
    GRADE_C --> S8
    S8 -->|"Đến kỳ tái đánh giá"| S5
```

---

# Chương 3: Đặc tả Yêu cầu Chức năng Nghiệp vụ & Quy tắc Nghiệp vụ

> **Lưu ý cấu trúc SRS:** Các yêu cầu chức năng nghiệp vụ quy trình (`FR-BP-xx`) và quy tắc nghiệp vụ (`BR-xx`) được đặc tả chi tiết trong chương này. Các thuật toán toán học chuyên sâu tại Bước 4 (AHP), cơ chế công tắc 14 tiêu chí phụ (`SubCriteria_Weights`) và Bước 6 (Scorecard 100 điểm, TOPSIS, DEA CCR/BCC) được tách sang **Chương 4 (`FR-CALC-xx`)** để bảo đảm tính mô-đun và truy xuất chính xác tới từng ô Excel.

## 3.1. Bước 1 – Phân loại mặt hàng & nhà cung cấp (`FR-BP-01`)

| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Mã yêu cầu** | `FR-BP-01` |
| **Tên chức năng** | Khởi tạo Kỳ đánh giá & Phân loại Mặt hàng / Nhà cung cấp (Bước 1) |
| **Mô tả** | Cho phép bộ phận Mua hàng tạo mới một kỳ đánh giá, khai báo thông tin chung (tương ứng Bảng 13 PDF: Tên NCC, Nhóm mặt hàng, Kỳ đánh giá, Người đánh giá & ngày, Loại đánh giá: *Đánh giá lần đầu* hoặc *Tái đánh giá định kỳ*) và phân loại NCC/mặt hàng thành 3 nhóm dựa trên **giá trị mua** và **mức độ rủi ro cung ứng**: **Strategic** (Chiến lược), **Leverage** (Đòn bẩy), **Routine** (Thông thường) nhằm xác định độ sâu đánh giá. |
| **Tác nhân** | Chuyên viên Mua hàng (`ACT-04`), Trưởng phòng Mua hàng (`ACT-03`). |
| **Tiền điều kiện** | Người dùng đăng nhập thành công với vai trò Mua hàng; danh mục mặt hàng và hồ sơ sơ bộ NCC đã tồn tại trên hệ thống. |
| **Luồng sự kiện chính** | 1. Người dùng chọn **Tạo kỳ đánh giá mới** và nhập các trường thông tin chung (Bảng 13): Nhóm mặt hàng, Kỳ đánh giá (Quý/Năm), Loại đánh giá (`First evaluation` / `Periodic re-evaluation`).<br>2. Người dùng thêm danh sách NCC ứng viên tham gia kỳ đánh giá.<br>3. Đối với từng nhóm mặt hàng/NCC, người dùng nhập mức **Giá trị mua hàng năm** (Thấp/Trung bình/Cao) và **Rủi ro nguồn cung** (Thấp/Trung bình/Cao) hoặc chọn trực tiếp phân loại: `Strategic`, `Leverage`, `Routine`.<br>4. Hệ thống tự động áp cấu hình **Độ sâu đánh giá (`Evaluation Depth`)** tương ứng theo `BR-01` (ví dụ: `Strategic` bắt buộc tick yêu cầu *On-site Audit* tại Bước 5; `Leverage` khuyến nghị chạy *TOPSIS* nếu $\ge 5$ NCC; `Routine` áp dụng đánh giá hồ sơ tiêu chuẩn).<br>5. Trưởng phòng Mua hàng xác nhận danh sách phân loại và chuyển kỳ đánh giá sang **Bước 2**. |
| **Luồng ngoại lệ** | - **E1:** Thiếu thông tin bắt buộc (tên kỳ đánh giá, loại đánh giá hoặc chưa gán nhóm phân loại cho NCC) $\rightarrow$ Hệ thống chặn chuyển bước và đánh dấu đỏ trường thiếu.<br>- **E2:** Trùng mã kỳ đánh giá trong cùng năm và cùng nhóm mặt hàng $\rightarrow$ Hệ thống cảnh báo và yêu cầu đặt mã phiên bản khác hoặc mở lại kỳ hiện có. |
| **Hậu điều kiện** | Kỳ đánh giá được lưu ở trạng thái `STEP_1_CLASSIFIED`; danh sách NCC theo nhóm phân loại (`Supplier list by group`) được xuất làm đầu vào cho Bước 2 và Bước 5. |
| **Tiêu chí nghiệm thu** | - Tạo thành công kỳ đánh giá với đầy đủ 4 trường thông tin Bảng 13 và phân loại đủ 3 nhóm `Strategic`, `Leverage`, `Routine`.<br>- Khi chọn nhóm `Strategic`, hệ thống tự động bật cờ `require_onsite_audit = true` ở Bước 5. |

## 3.2. Bước 2 – Thành lập Hội đồng đánh giá (`FR-BP-02`)

| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Mã yêu cầu** | `FR-BP-02` |
| **Tên chức năng** | Thành lập & Phân công Hội đồng Đánh giá Đa phòng ban (Bước 2) |
| **Mô tả** | Cho phép Trưởng phòng Mua hàng chỉ định các thành viên tham gia Hội đồng đánh giá từ các phòng ban chuyên môn (**Purchasing**, **QA**, **Planning**, **Engineering**, **Finance**), phân vai trò chuyên trách cho từng bước (Bước 4 AHP, Bước 5 thu thập minh chứng, Bước 6 chấm điểm) và khóa quyết định thành lập Hội đồng. |
| **Tác nhân** | Trưởng phòng Mua hàng (`ACT-03`). |
| **Tiền điều kiện** | Kỳ đánh giá đang ở trạng thái hoàn tất Bước 1 (`STEP_1_CLASSIFIED`). |
| **Luồng sự kiện chính** | 1. Trưởng phòng Mua hàng mở màn hình **Thành lập Hội đồng** của kỳ đánh giá.<br>2. Hệ thống hiển thị danh sách nhân sự nội bộ được lọc theo 5 phòng ban chuẩn: `Purchasing`, `QA`, `Planning`, `Engineering`, `Finance`.<br>3. Trưởng phòng chọn tối thiểu **03 thành viên** (`BR-02`), gán phòng ban đại diện và quyền hạn từng người (ví dụ: ai phụ trách nhập phiếu so sánh AHP ở Bước 4, ai phụ trách nhập minh chứng kỹ thuật/QA/tài chính ở Bước 5, ai là Evaluator ký Cấp 1 ở Bước 7).<br>4. Hệ thống kiểm tra quy tắc số lượng tối thiểu $\ge 3$ thành viên và kiểm tra không có sự trùng lặp người dùng.<br>5. Trưởng phòng nhấn **Ban hành Quyết định Hội đồng**; hệ thống gửi thông báo tự động đến toàn bộ thành viên được chỉ định và chuyển kỳ đánh giá sang **Bước 3**. |
| **Luồng ngoại lệ** | - **E1:** Số lượng thành viên được chọn $< 3$ người $\rightarrow$ Hệ thống vô hiệu hóa nút xác nhận và hiển thị cảnh báo cứng theo `BR-02`: *"Hội đồng đánh giá bắt buộc có tối thiểu 03 thành viên"*.<br>- **E2:** Thay đổi thành viên giữa chừng sau khi Bước 4 đã khóa trọng số $\rightarrow$ Chỉ Trưởng phòng Mua hàng được phép thay thế thành viên mới và phải ghi rõ lý do vào Audit Log. |
| **Hậu điều kiện** | Quyết định thành lập Hội đồng (`Committee decision`) được lưu bất biến cùng danh sách thành viên; kỳ đánh giá chuyển sang `STEP_2_COMMITTEE_FORMED`. |
| **Tiêu chí nghiệm thu** | - Không thể lưu/ban hành Hội đồng nếu chỉ chọn 1 hoặc 2 thành viên.<br>- Khi chọn $\ge 3$ thành viên (ví dụ: Purchasing + QA + Finance), hệ thống lưu thành công và cấp quyền truy cập kỳ đánh giá cho đúng các thành viên đó. |

## 3.3. Bước 3 – Sàng lọc điều kiện bắt buộc Pass/Fail (`FR-BP-03`)

| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Mã yêu cầu** | `FR-BP-03` |
| **Tên chức năng** | Sàng lọc Điều kiện Bắt buộc – Pass/Fail Gatekeeper (Bước 3 – Bảng 14) |
| **Mô tả** | Thực hiện thẩm định sơ bộ (Pass/Fail) đối với từng NCC ứng viên trên **04 điều kiện bắt buộc** về tư cách pháp lý, tuân thủ pháp luật, quy chuẩn ngành và cam kết đạo đức/bảo mật. Hệ thống áp dụng quy tắc cổng chặn cứng (`Gatekeeper`): chỉ cần **Fail 01 trong 04 điều kiện** là loại ngay lập tức và **khóa hoàn toàn chức năng chấm điểm tại Bước 6**. |
| **Tác nhân** | Chuyên viên Mua hàng & Pháp chế (`ACT-04`), Nhà cung cấp (`ACT-07` – nộp hồ sơ minh chứng). |
| **Tiền điều kiện** | Kỳ đánh giá đã hoàn tất Bước 2; NCC đã tải lên (hoặc chuyên viên đã nhận) bộ hồ sơ pháp lý sơ bộ. |
| **Luồng sự kiện chính** | 1. Chuyên viên Mua hàng & Pháp chế chọn từng NCC trong kỳ đánh giá để mở bảng **Sàng lọc Điều kiện Bắt buộc (Phần B – Bảng 14)**. Bảng gồm đúng 04 điều kiện:<br>   - **ĐK 1:** Có Giấy phép kinh doanh & tư cách pháp nhân hợp lệ (*Holds a valid business licence and legal status*).<br>   - **ĐK 2:** Không có vi phạm pháp luật nghiêm trọng về thuế, lao động hoặc môi trường trong **03 năm gần nhất** (*No serious legal violations (tax, labour, environment) in the last 3 years*).<br>   - **ĐK 3:** Sản phẩm đáp ứng các quy chuẩn, tiêu chuẩn bắt buộc của ngành (*Products meet mandatory industry regulations and standards*).<br>   - **ĐK 4:** Cam kết bảo mật thông tin và tuân thủ Bộ quy tắc ứng xử Nhà cung cấp của công ty (*Commits to confidentiality and to the company's supplier code of conduct*).<br>2. Với mỗi điều kiện, chuyên viên đính kèm/liên kết tệp minh chứng (PDF/ảnh), ghi chú thẩm định và chọn trạng thái `Pass` hoặc `Fail`.<br>3. Hệ thống tự động tính kết quả tổng hợp (`BR-03`):<br>   - Nếu **cả 4/4 điều kiện đều `Pass`**: NCC chuyển trạng thái `ELIGIBLE` (Đủ điều kiện), được phép đi tiếp vào Bước 5 và mở khóa chấm điểm Bước 6.<br>   - Nếu **tồn tại $\ge 1$ điều kiện `Fail`**: NCC lập tức chuyển trạng thái `EXCLUDED_AT_SCREENING` (Loại tại sàng lọc), hệ thống tự động **khóa hoàn toàn mọi nút/màn hình chấm điểm Bước 6** (cả Scorecard 100 điểm, TOPSIS và DEA) đối với NCC này.<br>4. Hệ thống kết xuất **Danh sách NCC đủ điều kiện** (`List of eligible suppliers`) và biên bản loại các NCC không đạt (nếu có). |
| **Luồng ngoại lệ** | - **E1:** Còn bất kỳ điều kiện nào trong 4 điều kiện chưa chọn `Pass`/`Fail` hoặc thiếu lý do khi chọn `Fail` $\rightarrow$ Không cho phép chốt kết quả sàng lọc của NCC đó.<br>- **E2:** Tất cả NCC trong kỳ đánh giá đều bị `Fail` $\rightarrow$ Hệ thống cảnh báo kỳ đánh giá không còn ứng viên hợp lệ và đề nghị bổ sung NCC mới hoặc đóng kỳ đánh giá.<br>- **E3:** Người dùng cố tình gọi API hoặc truy cập URL chấm điểm Bước 6 cho NCC có trạng thái `EXCLUDED_AT_SCREENING` $\rightarrow$ Backend trả lỗi `403/409` (`BR-03: Supplier failed mandatory screening`). |
| **Hậu điều kiện** | Trạng thái sàng lọc từng NCC được ghi nhận vào Audit Log; chỉ các NCC `ELIGIBLE` xuất hiện trong danh sách chấm điểm Bước 6. |
| **Tiêu chí nghiệm thu** | - Hiển thị đủ và chính xác 4 điều kiện bắt buộc theo Bảng 14 PDF.<br>- Thử nghiệm gán 3 điều kiện `Pass` và 1 điều kiện `Fail` cho một NCC $\rightarrow$ NCC bị đánh dấu `EXCLUDED_AT_SCREENING`, giao diện chấm điểm Bước 6 bị khóa hoàn toàn (cả trên UI và API). |

## 3.4. Bước 5 – Thu thập dữ liệu, minh chứng & Quản lý Template đa ngành (`FR-BP-04`)

> **Ghi chú trình tự quy trình:** Sau Bước 3, Hội đồng thực hiện **Bước 4 – Thiết lập trọng số tiêu chí bằng AHP** (được đặc tả thuật toán chi tiết tại **Mục 4.1 (`FR-CALC-01`–`FR-CALC-04`)** và **Mục 4.2 (`FR-CALC-05`–`FR-CALC-06`)** trong Chương 4) trước khi chuyển sang Bước 5 để bảo đảm trọng số được khóa cố định trước khi thu thập và chấm dữ liệu.

| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Mã yêu cầu** | `FR-BP-04` |
| **Tên chức năng** | Thu thập Dữ liệu, Minh chứng & Quản lý Bộ Tiêu chí Template Đa ngành (Bước 5 – Bảng 15, 18, 19) |
| **Mô tả** | Cung cấp kho lưu trữ minh chứng đánh giá theo từng NCC (hồ sơ năng lực, báo cáo tài chính, kết quả kiểm nghiệm mẫu thử, biên bản đánh giá tại chỗ *on-site audit*, dữ liệu lịch sử đơn hàng & QA) gắn trực tiếp với từng tiêu chí phụ. Hệ thống hỗ trợ sẵn **02 bộ Template chuẩn** (Bộ tiêu chí chuẩn chung – Bảng 15; Bộ tiêu chí ngành Quán Cà phê / Xưởng rang xay – Bảng 18–19) và cho phép **tạo mới/tùy biến Template ngành khác** trên cấu trúc 6 nhóm tiêu chí. |
| **Tác nhân** | Chuyên viên QA & Mua hàng (`ACT-04`, `ACT-05`), thành viên Planning/Engineering/Finance (`ACT-05`), Trưởng phòng Mua hàng (`ACT-03`), Nhà cung cấp (`ACT-07`). |
| **Tiền điều kiện** | NCC đạt trạng thái `ELIGIBLE` tại Bước 3; trọng số Bước 4 đã được xác lập (chọn từ chế độ Proposed hoặc AHP). |
| **Luồng sự kiện chính** | 1. Khi thiết lập bộ biểu mẫu cho kỳ đánh giá, người quản trị chọn một Template sẵn có hoặc khởi tạo Template mới:<br>   - **Template 1 – Bộ tiêu chí Chuẩn chung (`General Form` – Bảng 15):** Gồm 6 nhóm, 14 tiêu chí phụ (chi tiết tại Bảng 3.1 bên dưới).<br>   - **Template 2 – Bộ tiêu chí Ngành Quán Cà phê / Xưởng rang xay (`Coffee-Shop Industry` – Bảng 18–19):** Giữ nguyên khung 6 nhóm và 100 điểm nhưng tùy biến nội dung 14 tiêu chí cho chuỗi cà phê/nhà rang xay (chi tiết tại Bảng 3.2 bên dưới).<br>   - **Tạo Template ngành mới:** Người dùng nhân bản từ Template chuẩn, đổi tên ngành, thêm/sửa mô tả tiêu chí phụ và nguồn dữ liệu minh chứng trong 6 nhóm; hệ thống kiểm tra tổng tỷ trọng phải bằng $100\%$ (`BR-05`).<br>2. Đối với từng NCC đủ điều kiện, hệ thống mở hồ sơ thu thập dữ liệu (`Evaluation file per supplier`) phân chia theo các đầu mục minh chứng của Template đã chọn (Hồ sơ năng lực, BCTC, Mẫu thử, Biên bản on-site audit, Dữ liệu đơn hàng/QA, Bảng hỏi rủi ro).<br>3. Nếu NCC thuộc nhóm **Strategic** (từ Bước 1), hệ thống đánh dấu **Bắt buộc tải lên Biên bản On-site Audit** trước khi cho phép chốt hồ sơ Bước 5.<br>4. Các phòng ban chuyên môn tải lên tệp minh chứng hoặc nhập số liệu định lượng (tỷ lệ lô đạt QA, tỷ lệ OTIF, giá chào so với thị trường, TCO...).<br>5. Khi đủ minh chứng tối thiểu, Mua hàng/QA nhấn **Hoàn tất hồ sơ minh chứng** để mở khóa Bước 6. |
| **Luồng ngoại lệ** | - **E1:** NCC nhóm `Strategic` nhưng chưa đính kèm Biên bản *On-site Audit* $\rightarrow$ Hệ thống cảnh báo và chặn chuyển sang trạng thái hoàn tất Bước 5 (hoặc yêu cầu Trưởng phòng Mua hàng phê duyệt ngoại lệ có lý do).<br>- **E2:** Tạo Template ngành mới có tổng trọng số các nhóm hoặc tổng điểm các tiêu chí phụ $\ne 100$ $\rightarrow$ Hệ thống từ chối lưu và hiển thị độ lệch hiện tại.<br>- **E3:** Tệp minh chứng vượt quá dung lượng cho phép hoặc sai định dạng (chỉ nhận PDF, XLSX, CSV, DOCX, PNG, JPG) $\rightarrow$ Báo lỗi định dạng rõ ràng. |
| **Hậu điều kiện** | Mỗi NCC có một hồ sơ minh chứng gắn mã tiêu chí (`Evaluation file per supplier`) sẵn sàng cho Hội đồng đối chiếu khi chấm điểm Bước 6. |
| **Tiêu chí nghiệm thu** | - Hệ thống hiển thị chính xác 100% cả 2 bộ Template (Bảng 15 và Bảng 18–19) với đủ 6 nhóm, 14 tiêu chí phụ, trọng số và nguồn dữ liệu.<br>- Tạo được Template ngành mới (ví dụ: *Ngành Bao bì* hoặc *Ngành Dược phẩm*), ràng buộc tổng trọng số $= 100\%$. |

#### Bảng 3.1: Bộ Tiêu chí Đánh giá Chuẩn chung (Tham chiếu Bảng 15 PDF & Sheet `SubCriteria_Weights`)

| Nhóm tiêu chí (Trọng số đề xuất) | Mã | Tiêu chí phụ (Sub-criterion) | Trọng số (%) | Trọng số nội bộ (Local) | Nguồn dữ liệu minh chứng (Data Source) |
| :--- | :---: | :--- | :---: | :---: | :--- |
| **1. Chất lượng – Quality (30%)** | `C1.1` | Tỷ lệ lô hàng đạt kiểm tra đầu vào (*Share of lots passing incoming inspection*) | 15 | 50,0% | Hồ sơ kiểm tra chất lượng (QA records) |
| | `C1.2` | Hệ thống quản lý chất lượng & chứng nhận, ví dụ ISO 9001 (*Quality management system and certification*) | 8 | 26,67% | Tài liệu chứng nhận, đánh giá tại chỗ (*Documents, on-site audit*) |
| | `C1.3` | Xử lý khiếu nại & hành động khắc phục (*Complaint handling and corrective action*) | 7 | 23,33% | Hồ sơ khiếu nại (*Complaint records*) |
| **2. Giao hàng – Delivery (20%)** | `C2.1` | Tỷ lệ giao hàng đúng hạn, đủ số lượng (*On-time, in-full delivery rate – OTIF*) | 12 | 60,0% | Dữ liệu đơn hàng (*Order data*) |
| | `C2.2` | Tính linh hoạt với đơn hàng gấp & thay đổi số lượng (*Flexibility for urgent orders and quantity changes*) | 8 | 40,0% | Phản hồi từ bộ phận Kế hoạch (*Planning feedback*) |
| **3. Giá & Chi phí – Price & Cost (20%)** | `C3.1` | Giá chào so với mặt bằng thị trường (*Price versus market*) | 10 | 50,0% | Bảng báo giá so sánh (*Comparative quotes*) |
| | `C3.2` | Điều khoản thanh toán (*Payment terms*) | 5 | 25,0% | Hợp đồng (*Contract*) |
| | `C3.3` | Tổng chi phí sở hữu: vận chuyển, hàng lỗi, bảo hành (*Total cost of ownership: transport, defects, warranty*) | 5 | 25,0% | Kế toán, Mua hàng (*Accounting, Purchasing*) |
| **4. Dịch vụ & Hỗ trợ – Service & Support (10%)** | `C4.1` | Tốc độ phản hồi và tinh thần hợp tác (*Responsiveness and cooperation*) | 5 | 50,0% | Bộ phận Mua hàng (*Purchasing*) |
| | `C4.2` | Bảo hành và hỗ trợ sau bán hàng (*Warranty and after-sales support*) | 5 | 50,0% | Hợp đồng, phản hồi sử dụng (*Contract, feedback*) |
| **5. Năng lực & Tài chính – Capability & Financial (10%)** | `C5.1` | Năng lực sản xuất và công nghệ (*Production capacity and technology*) | 5 | 50,0% | Đánh giá tại chỗ, hồ sơ năng lực (*On-site audit, capability profile*) |
| | `C5.2` | Tình hình tài chính (*Financial condition*) | 5 | 50,0% | Báo cáo tài chính (*Financial statements*) |
| **6. Bền vững & Rủi ro – Sustainability & Risk (10%)** | `C6.1` | Tuân thủ môi trường và lao động (*Environmental and labour compliance*) | 6 | 60,0% | Chứng chỉ, đánh giá tại chỗ (*Certificates, on-site audit*) |
| | `C6.2` | Quản trị rủi ro và kế hoạch duy trì kinh doanh liên tục (*Risk management and business continuity plan*) | 4 | 40,0% | Phiếu khảo sát rủi ro (*Questionnaire*) |
| **Tổng cộng** | **14** | **Toàn bộ 14 tiêu chí phụ** | **100** | — | — |

#### Bảng 3.2: Bộ Tiêu chí Tùy biến Ngành Quán Cà phê / Xưởng rang xay (Tham chiếu Bảng 18–19 PDF)

| Nhóm tiêu chí (Trọng số) | Mã | Tiêu chí chuyên biệt ngành Quán Cà phê / Xưởng rang xay | Trọng số (%) | Minh chứng / Cách đo lường đặc thù |
| :--- | :---: | :--- | :---: | :--- |
| **1. Chất lượng (30%)** | `CF1.1` | Độ tươi (ngày rang) và kết quả thử nếm hương vị mẫu thử (*Freshness - roast date and passing flavour sample tests*) | 15 | Ngày rang trên bao bì, biên bản cupping/thử nếm mẫu |
| | `CF1.2` | Chứng nhận An toàn vệ sinh thực phẩm (*Food hygiene and safety certificate*) | 8 | Giấy chứng nhận ATTP / HACCP / ISO 22000 |
| | `CF1.3` | Xử lý khiếu nại và đổi trả lô hạt lỗi (*Complaint handling, replacement of defective lots*) | 7 | Nhật ký khiếu nại & tốc độ đổi trả lô lỗi |
| **2. Giao hàng (20%)** | `CF2.1` | Tỷ lệ giao hàng đúng hạn, đủ số lượng (*On-time, in-full delivery rate*) | 12 | Dữ liệu giao nhận đơn hàng định kỳ |
| | `CF2.2` | Tính linh hoạt xử lý đơn hàng gấp vào giờ cao điểm (*Flexibility for urgent orders at peak hours*) | 8 | Phản hồi từ vận hành quán/kế hoạch đặt hàng |
| **3. Giá & Chi phí (20%)** | `CF3.1` | Giá bán so với mặt bằng thị trường (*Price versus market*) | 10 | So sánh báo giá các xưởng rang cùng phân khúc |
| | `CF3.2` | Điều khoản thanh toán và hạn mức công nợ (*Payment terms and credit*) | 5 | Hợp đồng khung & thời hạn công nợ |
| | `CF3.3` | Tổng chi phí: vận chuyển, hao hụt (*Total cost: transport, wastage*) | 5 | Chi phí giao vận & tỷ lệ hao hụt pha chế |
| **4. Dịch vụ & Hỗ trợ (10%)** | `CF4.1` | Tư vấn công thức pha chế và hỗ trợ kỹ thuật (*Brewing recipe advice and technical support*) | 5 | Tài liệu hướng dẫn chiết xuất, hỗ trợ hiệu chỉnh máy xay/pha |
| | `CF4.2` | Cung cấp mẫu thử và đào tạo nhân viên pha chế (*Sample supply and staff training*) | 5 | Lịch sử cấp mẫu test mới & buổi training Barista |
| **5. Năng lực (10%)** | `CF5.1` | Công suất rang xay và nguồn cung hạt ổn định (*Roasting capacity and stable bean supply*) | 5 | Công suất mẻ rang, nguồn hạt nhân dự trữ |
| | `CF5.2` | Tình hình tài chính (*Financial condition*) | 5 | Năng lực tài chính duy trì nguồn nguyên liệu |
| **6. Bền vững & Rủi ro (10%)** | `CF6.1` | Truy xuất nguồn gốc hạt và thu mua có trách nhiệm (*Traceability and responsible sourcing*) | 6 | Hồ sơ vùng trồng, nông trại, chứng nhận bền vững |
| | `CF6.2` | Phương án dự phòng khi thiếu hụt nguồn cung (*Contingency plan for shortages*) | 4 | Kế hoạch dự phòng mùa vụ / nhà rang thay thế |
| **Tổng cộng** | **14** | **Áp dụng cho mặt hàng Hạt cà phê rang (*Roasted coffee beans*)** | **100** | **Kiểm chứng trên Case Study *Roastery X* = 75,8/100đ** |

## 3.5. Bước 7 – Phân hạng Nhà cung cấp, Phê duyệt 3 cấp & Quản lý AVL (`FR-BP-05`)

| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Mã yêu cầu** | `FR-BP-05` |
| **Tên chức năng** | Phân hạng Nhà cung cấp, Quy trình Ký duyệt 3 Cấp & Quản lý Danh sách AVL (Bước 7 – Bảng 16–17) |
| **Mô tả** | Tự động phân hạng nhà cung cấp (**A, B, C, D**) dựa trên tổng điểm Thẻ điểm 100 điểm từ Bước 6, áp dụng khuyến nghị hành động chuẩn (Bảng 16), điều phối quy trình **chữ ký phê duyệt 3 cấp** tuần tự (Bảng 17) và cập nhật chính thức **Sổ Danh sách Nhà cung cấp Được phê duyệt (AVL)**. |
| **Tác nhân** | Người đánh giá (`ACT-04` / `ACT-05`), Trưởng phòng Mua hàng (`ACT-03`), Giám đốc (`ACT-06`). |
| **Tiền điều kiện** | Bước 6 đã hoàn tất chấm điểm 100 điểm cho NCC (và có kết quả xếp hạng TOPSIS nếu bật). |
| **Luồng sự kiện chính** | 1. Hệ thống tự động quy đổi tổng điểm trên thang 100 thành **Hạng (Grade)** và **Hành động khuyến nghị** theo Bảng 16 (`BR-08`):<br>   - **Hạng A ($\ge 85$ điểm):** *Nhà cung cấp ưu tiên (Preferred supplier)* — Xem xét ký hợp đồng dài hạn; đủ điều kiện đưa vào AVL.<br>   - **Hạng B ($70$ đến $< 85$ điểm):** *Đạt yêu cầu (Acceptable)* — Tiếp tục hợp tác, tái đánh giá hằng năm; đủ điều kiện đưa vào AVL.<br>   - **Hạng C ($55$ đến $< 70$ điểm):** *Hợp tác có điều kiện (Conditional cooperation)* — **Bắt buộc lập Kế hoạch Khắc phục & Phòng ngừa (CAPA)** và **tái đánh giá sau 6 tháng**; gắn cờ `CONDITIONAL` trong AVL.<br>   - **Hạng D ($< 55$ điểm):** *Không đạt* — Ngừng hợp tác hoặc không đưa vào danh sách AVL.<br>2. Khởi tạo **Biểu mẫu Kết quả & Phê duyệt (Bảng 17)** gồm: Tổng điểm, Hạng, Nhận xét & Khuyến nghị (`Comments and recommendations`), và 3 cấp ký duyệt tuần tự (`BR-11`):<br>   - **Cấp 1 – Người đánh giá (`Evaluator`):** Nhập nhận xét chi tiết (đặc biệt các tiêu chí điểm $\le 3$) và ký xác nhận điện tử.<br>   - **Cấp 2 – Trưởng bộ phận (`Department head` / `Head of Purchasing`):** Rà soát sự khớp nối giữa điểm số, minh chứng và đề xuất hành động; ký duyệt hoặc trả lại Cấp 1 nếu thiếu sót.<br>   - **Cấp 3 – Giám đốc (`Director`):** Phê duyệt cuối cùng (`APPROVE` hoặc `REJECT`).<br>3. Khi Giám đốc nhấn `APPROVE`:<br>   - Hạng A/B: Tự động ghi nhận hoặc gia hạn hiệu lực trên sổ **AVL** với chu kỳ tái đánh giá 12 tháng.<br>   - Hạng C: Tự động sinh bản ghi **CAPA bắt buộc** tại Bước 8 và đặt lịch tái đánh giá **+6 tháng**; trạng thái AVL là `AVL_CONDITIONAL`.<br>   - Hạng D: Tự động chuyển trạng thái NCC sang `DISQUALIFIED / SUSPENDED` và thu hồi khỏi AVL hiệu lực (nếu đang nằm trong AVL từ kỳ trước). |
| **Luồng ngoại lệ** | - **E1:** Cấp sau (Trưởng bộ phận hoặc Giám đốc) cố tình ký trước khi Cấp trước hoàn tất $\rightarrow$ Hệ thống khóa nút ký và hiển thị trạng thái chờ cấp trước.<br>- **E2:** NCC Hạng C được Giám đốc phê duyệt nhưng chưa gắn mục tiêu CAPA ban đầu $\rightarrow$ Hệ thống tự động tạo khung CAPA gồm toàn bộ tiêu chí đạt điểm $\le 3$ và yêu cầu Mua hàng hoàn thiện hạn mức trong 07 ngày.<br>- **E3:** Giám đốc chọn `REJECT` (Từ chối phê duyệt) $\rightarrow$ Yêu cầu nhập lý do bắt buộc, trả hồ sơ về Bước 6/Cấp 1 để thẩm định lại và lưu vết Audit Trail. |
| **Hậu điều kiện** | Hồ sơ đánh giá được khóa chỉnh sửa điểm; danh sách AVL chính thức cập nhật trạng thái hiệu lực, thời điểm tái đánh giá kế tiếp và lưu trữ lịch sử chữ ký 3 cấp bất biến. |
| **Tiêu chí nghiệm thu** | - Kiểm chứng ranh giới chính xác các mốc: `85.0` $\rightarrow$ Hạng A; `84.99` và `70.0` $\rightarrow$ Hạng B; `69.99` và `55.0` $\rightarrow$ Hạng C; `54.99` $\rightarrow$ Hạng D.<br>- Không thể thực hiện chữ ký Cấp 3 khi Cấp 1 hoặc Cấp 2 chưa ký.<br>- Phê duyệt Hạng C tự động tạo bản ghi CAPA và lịch tái đánh giá đúng sau 6 tháng; Phê duyệt Hạng D không xuất hiện trong danh sách AVL hoạt động. |

## 3.6. Bước 8 – Giám sát định kỳ & Theo dõi CAPA (`FR-BP-06`)

| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Mã yêu cầu** | `FR-BP-06` |
| **Tên chức năng** | Giám sát KPI Hàng tháng, Nhắc lịch Tái đánh giá & Theo dõi Khắc phục CAPA (Bước 8) |
| **Mô tả** | Vận hành vòng lặp giám sát sau phê duyệt: ghi nhận chỉ số vận hành hàng tháng của các NCC trong AVL (tỷ lệ lô đạt QA, tỷ lệ OTIF, số lượng/mức độ khiếu nại), tự động gửi cảnh báo lịch tái đánh giá (Quý / 6 tháng / Năm) và quản lý tiến độ khắc phục các tiêu chí điểm thấp ($\le 3$) qua quy trình CAPA. |
| **Tác nhân** | Chuyên viên QA & Mua hàng (`ACT-04`, `ACT-05`), Trưởng phòng Mua hàng (`ACT-03`), Nhà cung cấp (`ACT-07`), Giám đốc (`ACT-06` – xem báo cáo). |
| **Tiền điều kiện** | NCC đã hoàn tất Bước 7 (thuộc danh sách AVL hoặc AVL có điều kiện Hạng C). |
| **Luồng sự kiện chính** | 1. **Giám sát KPI hàng tháng:** Định kỳ hàng tháng, QA và Mua hàng nhập (hoặc import từ Excel) 3 chỉ số vận hành thực tế cho từng NCC hoạt động: `Tỷ lệ lô đạt QA (%)`, `Tỷ lệ giao hàng OTIF (%)`, và `Số khiếu nại / Tỷ lệ xử lý đúng hạn`.<br>2. **Cảnh báo suy giảm hiệu suất:** Nếu KPI hàng tháng rớt dưới ngưỡng SLA cấu hình (ví dụ: OTIF $< 90\%$ hoặc lô đạt QA giảm liên tiếp 2 tháng), hệ thống gắn cờ cảnh báo sớm trên Dashboard cho Trưởng phòng Mua hàng.<br>3. **Quản lý CAPA (bắt buộc cho Hạng C, khuyến nghị cho tiêu chí $\le 3$ điểm ở Hạng B):**<br>   - Hệ thống tự động liệt kê các tiêu chí phụ có điểm thô $S_j \le 3$ trong kỳ đánh giá gần nhất.<br>   - Mua hàng/QA phân công hành động khắc phục, thời hạn hoàn thành (Deadline) và gửi yêu cầu tới Cổng NCC (`ACT-07`).<br>   - NCC tải lên bằng chứng khắc phục; QA/Mua hàng nghiệm thu từng hạng mục (`OPEN` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `SUBMITTED` $\rightarrow$ `VERIFIED_CLOSED`).<br>4. **Nhắc lịch tái đánh giá:** Hệ thống quét lịch hằng ngày để gửi thông báo trước 30 ngày / 7 ngày / quá hạn đối với chu kỳ: **6 tháng** (bắt buộc cho Hạng C), **12 tháng** (Hạng A, B) hoặc **theo Quý** (nếu được cấu hình riêng cho mặt hàng `Strategic`). Khi đến hạn, hệ thống hỗ trợ tạo nhanh kỳ tái đánh giá (`Periodic re-evaluation`) kế thừa danh mục tiêu chí kỳ trước. |
| **Luồng ngoại lệ** | - **E1:** NCC Hạng C quá hạn đóng CAPA hoặc đến hạn tái đánh giá sau 6 tháng mà điểm vẫn $< 55$ (hoặc không cải thiện) $\rightarrow$ Hệ thống đề xuất hạ xuống Hạng D để ngừng hợp tác và loại khỏi AVL.<br>- **E2:** Dữ liệu KPI nhập sai miền giá trị (ví dụ: OTIF $> 100\%$ hoặc $< 0\%$) $\rightarrow$ Hệ thống từ chối lưu và yêu cầu nhập trong đoạn $[0, 100]$. |
| **Hậu điều kiện** | Báo cáo KPI định kỳ (`Periodic report`) và nhật ký tiến độ CAPA (`Improvement plan`) được lưu lịch sử làm dữ liệu đầu vào khách quan cho Bước 5 của chu kỳ tái đánh giá tiếp theo. |
| **Tiêu chí nghiệm thu** | - Tự động trích xuất đúng danh sách các tiêu chí đạt điểm $\le 3$ khi khởi tạo CAPA.<br>- Hệ thống gửi thông báo nhắc lịch tái đánh giá đúng mốc 6 tháng đối với NCC Hạng C và 12 tháng đối với NCC Hạng A/B. |

## 3.7. Phân hệ Cổng Học liệu & Thực hành Mô phỏng – Academic Showcase (`FR-BP-07`)

| Thuộc tính | Nội dung đặc tả |
| :--- | :--- |
| **Mã yêu cầu** | `FR-BP-07` |
| **Tên chức năng** | Cổng Học liệu Tương tác Scopus, Đối chiếu Mô hình & Phòng Thí nghiệm "1-Click Demo" |
| **Mô tả** | Cung cấp không gian học thuật trực quan hóa kết quả tổng quan tài liệu khoa học trên Scopus (Nhóm 16), bảng so sánh chuyên sâu ba mô hình **AHP – TOPSIS – DEA**, và tính năng **"1-Click Demo"** nạp tức thì 03 kịch bản dữ liệu mẫu vào môi trường Sandbox để Giảng viên giảng dạy và Sinh viên thực hành. |
| **Tác nhân** | Giảng viên / Admin học phần (`ACT-01`), Sinh viên thực hành Sandbox (`ACT-02`), Khách truy cập nội bộ (`ACT-03`..`ACT-06`). |
| **Tiền điều kiện** | Người dùng truy cập phân hệ Cổng Học liệu & Simulation Lab (không yêu cầu đang mở kỳ đánh giá thực tế). |
| **Luồng sự kiện chính** | 1. **Trang Tổng quan Nghiên cứu Scopus:** Hiển thị đầy đủ giao thức tìm kiếm chuẩn (Mục 1.3 PDF), thống kê tần suất xuất hiện của 3 mô hình trong tập **1.098 bài báo** tổng hợp bởi Tronnebati et al. (2022) cùng các bài tổng quan bổ trợ (Bảng 3.3 bên dưới) dưới dạng biểu đồ cột/tròn tương tác.<br>2. **Bảng So sánh Chuyên sâu AHP – TOPSIS – DEA (Bảng 10 PDF):** Hiển thị ma trận đối chiếu 9 chiều giữa 3 mô hình (Bảng 3.4 bên dưới), kèm nút nhảy nhanh sang màn hình mô phỏng từng mô hình.<br>3. **Tính năng "1-Click Demo" (Nạp nhanh 03 kịch bản mẫu):** Trên giao diện Simulation Lab, người dùng chọn một trong 3 nút nạp nhanh:<br>   - **Demo 1 – AHP Weighted Calibration (`Sheet AHP_CR` & `SubCriteria_Weights`):** Nạp ma trận $6 \times 6$ chuẩn (C1 trội 2 so với C2, C3 và trội 3 so với C4, C5, C6; C2=C3 trội 2 so với C4, C5, C6; C4=C5=C6), trả về $\lambda_{\max} = 6.013811$, $CI = 0.002762$, $RI = 1.24$, $CR = 0.002228 \approx 0.22\%$ và trọng số `32.68%; 18.84%; 18.84%; 9.88%; 9.88%; 9.88%`; cho phép bật công tắc `1 = Proposed (30/20/20/10/10/10)` vs `2 = AHP`.<br>   - **Demo 2 – Case Study Ngành Cà phê: *Roastery X* (Bảng 18–19 PDF):** Nạp đầy đủ 4 điều kiện Pass (Đạt cả 4), điểm thô 14 tiêu chí của *Roastery X*, tự động tính tổng điểm **75,8 / 100 – Hạng B**, hiển thị bảng điểm từng nhóm (`Chất lượng 24,2/30`, `Giao hàng 14,4/20`, `Giá & Chi phí 14,0/20`, `Dịch vụ 9,0/10`, `Năng lực 7,0/10`, `Bền vững & Rủi ro 7,2/10`), phân tích khoảng hụt lớn nhất (`Giá & Chi phí -6,0đ`, `Chất lượng -5,8đ`, `Giao hàng -5,6đ`) và làm nổi bật **5 tiêu chí yếu đạt 3 điểm** (Bảng 3.5 bên dưới).<br>   - **Demo 3 – Multi-Supplier Ranking & Efficiency (`Sheet TOPSIS_Example` + DEA):** Nạp ma trận 4 NCC A–D (`Quality, Delivery, Price, Service` với trọng số `0.40, 0.30, 0.20, 0.10`), ra kết quả xếp hạng (`Supplier B` #1 $C_B = 0.6608$; `Supplier A` #2 $C_A = 0.5559$; `Supplier C` #3 $C_C = 0.5049$; `Supplier D` #4 $C_D = 0.3488$), đồng thời cho phép nạp bộ dữ liệu DEA mẫu (2 Input: Giá mua, Chi phí Logistics; 2 Output: Tỷ lệ đạt chuẩn %, OTIF %) để thử nghiệm cả trường hợp thiếu cỡ mẫu ($n < 12$) và đủ cỡ mẫu ($n \ge 12$).<br>4. Sinh viên có thể tự do thay đổi số liệu trên Sandbox, nhấn **Reset về mặc định Demo** bất cứ lúc nào mà không ảnh hưởng đến CSDL Production. |
| **Luồng ngoại lệ** | - **E1:** Sinh viên cố thực hiện thao tác "Lưu vào AVL chính thức" từ phiên Sandbox $\rightarrow$ Nút này bị ẩn/khóa hoàn toàn theo `BR-13`. |
| **Hậu điều kiện** | Phiên thực hành Sandbox chạy trên bộ nhớ phiên (hoặc bảng Sandbox tách biệt); Giảng viên có thể xem thống kê số lượt thực hành (nếu tích hợp lớp học). |
| **Tiêu chí nghiệm thu** | - Trang Học liệu hiển thị đúng câu truy vấn Scopus mục 1.3 và chính xác các số liệu: `1.098` bài báo, AHP `160 (14,57%)`, DEA `122 (11,11%)`, TOPSIS `101 (9,20%)`.<br>- Nút **"1-Click Demo 2 (Roastery X)"** hiển thị đúng `75,8/100`, Hạng B, tổng 6 nhóm `24.2 / 14.4 / 14.0 / 9.0 / 7.0 / 7.2` và đánh dấu đúng 5 tiêu chí đạt 3 điểm. |

#### Bảng 3.3: Thống kê Thư mục Học thuật Scopus trên Cổng Học liệu (Mục 1.3, 2.3 & Bảng 11 PDF)

- **Câu truy vấn chuẩn trên cơ sở dữ liệu Scopus (Mục 1.3 PDF):**

```text
TITLE-ABS-KEY ( "supplier evaluation" OR "supplier selection" )
AND TITLE-ABS-KEY ( AHP OR TOPSIS OR DEA )
AND DOCTYPE ( re OR ar )
```

- **Tổng hợp tần suất mô hình từ các nghiên cứu tổng quan (Tronnebati et al., 2022 & các nguồn đối chứng):**

| Nguồn tổng quan tài liệu | Phạm vi & Số lượng bài | Kết quả thống kê mô hình chính | Diễn giải học thuật trên hệ thống |
| :--- | :--- | :--- | :--- |
| **Tronnebati, El Yadari & Jawab (2022)** [4], [5] | Tổng hợp 10 bài review về lựa chọn NCC xanh giai đoạn 1990–2020 (**1.098 bài báo**) | - **AHP:** 160 bài (**14,57%**)<br>- **DEA:** 122 bài (**11,11%**)<br>- **TOPSIS:** 101 bài (**9,20%**) | Phản ánh tần suất xuất hiện trong kho 1.098 bài (không phải thị phần loại trừ lẫn nhau); khẳng định 3 mô hình đều là trụ cột hàng đầu. |
| **Keshavarz Ghorabaee et al. (2017)** [2] | Đánh giá & lựa chọn NCC trong môi trường mờ giai đoạn 2001–2016 (**339 ấn phẩm**) | **AHP** (Fuzzy AHP) và **TOPSIS** (Fuzzy TOPSIS) nằm trong nhóm phương pháp phổ biến nhất | Cho thấy ưu thế kết hợp giữa AHP (gán trọng số) và TOPSIS (xếp hạng) khi xử lý đánh giá định tính của chuyên gia. |
| **Khodadadzadeh & Sadjadi (2013)** [3] | Tổng quan bài toán lựa chọn NCC giai đoạn 2000–2012 | **DEA** là phương pháp được báo cáo nhiều nhất, tiếp theo là **TOPSIS** và **AHP** | Nhấn mạnh vai trò mạnh mẽ của DEA khi đánh giá hiệu quả định lượng dựa trên dữ liệu đầu vào/đầu ra. |
| **Dutta, Jaikumar & Arora (2022)** [6] | Tổng quan ứng dụng DEA trong lựa chọn NCC trên Scopus giai đoạn 2000–2020 (**161 bài báo**) | Phân tích chuyên sâu **161 nghiên cứu** ứng dụng DEA | Cung cấp cơ sở chuẩn hóa các biến đầu vào (giá, chi phí logistics) và đầu ra (chất lượng, OTIF) cho mô-đun DEA của hệ thống. |

#### Bảng 3.4: Bảng So sánh Chuyên sâu Ba Mô hình AHP – TOPSIS – DEA (Bảng 10 PDF)

| Tiêu chí so sánh | AHP (*Analytic Hierarchy Process*) | TOPSIS (*Similarity to Ideal Solution*) | DEA (*Data Envelopment Analysis*) |
| :--- | :--- | :--- | :--- |
| **Mục đích chính** | Xác định trọng số tiêu chí và, nếu cần, đánh giá xếp hạng các phương án. | Xếp hạng nhà cung cấp dựa trên khoảng cách tới giải pháp lý tưởng dương ($A^+$) và lý tưởng âm ($A^-$). | Đánh giá hiệu quả hoạt động tương đối giữa các NCC (DMU) có thể so sánh được. |
| **Phương pháp nền tảng** | Phân rã cấu trúc thứ bậc và so sánh cặp đôi của chuyên gia. | Xếp hạng đa tiêu chí dựa trên khoảng cách Euclid. | Quy hoạch tuyến tính (LP) và đường biên hiệu quả thực nghiệm. |
| **Dữ liệu đầu vào yêu cầu** | Phán đoán của chuyên gia; các ma trận so sánh cặp đôi (thang 1–9). | Ma trận hiệu suất phương án $\times$ tiêu chí; bộ trọng số tiêu chí cho trước. | Các biến định lượng đầu vào (Inputs) và đầu ra (Outputs) chuẩn hóa. |
| **Cách xác định trọng số** | Suy diễn toán học từ ma trận so sánh cặp đôi. | Phải cung cấp từ bên ngoài (từ AHP hoặc thống nhất chuyên gia). | Tối ưu hóa nội sinh (*endogenously*) bởi mô hình LP dưới các ràng buộc. |
| **Đầu ra của mô hình** | Trọng số ưu tiên ($w_i$), điểm ưu tiên và Tỷ số nhất quán ($CR$). | Hệ số gần tương đối ($C_i$) và thứ hạng hoàn chỉnh. | Điểm hiệu quả ($\theta$), các NCC chuẩn tham chiếu (*peers*) và mục tiêu cải thiện (*slacks*). |
| **Ưu điểm nổi bật** | Xử lý tốt cả phán đoán định tính và định lượng; có cơ chế kiểm định tính logic ($CR < 0.10$). | Xếp hạng minh bạch, tính toán nhanh; xử lý nhiều phương án và trộn lẫn tiêu chí Benefit/Cost tự nhiên. | Đánh giá đồng thời nhiều đầu vào/đầu ra; không cần áp đặt bộ trọng số chủ quan; chỉ ra ngưỡng cải thiện định lượng. |
| **Hạn chế cần lưu ý** | Mang tính chủ quan của chuyên gia; số phép so sánh $n(n-1)/2$ tăng nhanh khi số tiêu chí lớn. | Phụ thuộc vào bộ trọng số đầu vào và phương pháp chuẩn hóa; có thể gặp hiện tượng đảo ngược thứ hạng (*Rank Reversal*) khi thêm/bớt NCC. | Đòi hỏi dữ liệu định lượng đồng nhất; nhạy cảm với giá trị ngoại lai (*outliers*); dễ bị nhiều NCC cùng đạt $\theta = 1$ nếu cỡ mẫu nhỏ. |
| **Phù hợp nhất với** | Thiết lập hệ thống tiêu chí và mức độ quan trọng tương đối. | So sánh, xếp hạng các NCC đủ điều kiện sau khi đã có bộ trọng số. | Phân tích định kỳ về hiệu quả sử dụng nguồn lực trên tập NCC lớn. |
| **Vai trò trong Quy trình 8 bước** | **Tính trọng số tại Bước 4**. | **Xếp hạng tùy chọn tại Bước 6** (khuyến nghị khi có $\ge 5$ NCC). | **Đối sánh bổ trợ tại Bước 6 / Đánh giá định kỳ** (khi đủ cỡ mẫu). |

#### Bảng 3.5: Dữ liệu Mẫu Case Study *Roastery X* trong "1-Click Demo 2" (Bảng 18–19 PDF)

- **Thông tin chung (Bảng 18):** Nhà cung cấp: *Roastery X (giả định)* | Nhóm mặt hàng: *Hạt cà phê rang (Roasted coffee beans)* | Kỳ đánh giá: *Quý gần nhất* | Sàng lọc Bước 3: *Đạt cả 4 điều kiện, tiếp tục chấm điểm*.
- **Chi tiết chấm điểm 14 tiêu chí (Bảng 19):**

| Nhóm tiêu chí | Tiêu chí ngành Quán Cà phê / Xưởng rang xay | Trọng số (%) | Điểm thô (1–5) | Điểm có trọng số | Ghi chú phân tích & Điểm yếu ($\le 3$) |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **1. Chất lượng (30đ)** | Độ tươi (ngày rang) và thử nếm hương vị mẫu thử | 15 | 4 | 12,0 | Đạt yêu cầu |
| | Chứng nhận An toàn vệ sinh thực phẩm | 8 | 5 | 8,0 | Xuất sắc |
| | Xử lý khiếu nại và đổi trả lô hạt lỗi | 7 | **3** | **4,2** | **Điểm yếu cần trao đổi (Score = 3)** |
| *Tổng nhóm 1* | | *30* | — | ***24,2 / 30*** | *Khoảng hụt (Shortfall): 5,8 điểm* |
| **2. Giao hàng (20đ)** | Tỷ lệ giao hàng đúng hạn, đủ số lượng (OTIF) | 12 | 4 | 9,6 | Đạt yêu cầu |
| | Linh hoạt xử lý đơn hàng gấp giờ cao điểm | 8 | **3** | **4,8** | **Điểm yếu cần trao đổi (Score = 3)** |
| *Tổng nhóm 2* | | *20* | — | ***14,4 / 20*** | *Khoảng hụt (Shortfall): 5,6 điểm* |
| **3. Giá & Chi phí (20đ)** | Giá bán so với mặt bằng thị trường | 10 | **3** | **6,0** | **Điểm yếu cần trao đổi (Score = 3)** |
| | Điều khoản thanh toán và hạn mức công nợ | 5 | 4 | 4,0 | Đạt yêu cầu |
| | Tổng chi phí (vận chuyển, hao hụt) | 5 | 4 | 4,0 | Đạt yêu cầu |
| *Tổng nhóm 3* | | *20* | — | ***14,0 / 20*** | *Khoảng hụt (Shortfall): 6,0 điểm* |
| **4. Dịch vụ & Hỗ trợ (10đ)** | Tư vấn công thức pha chế và hỗ trợ kỹ thuật | 5 | 5 | 5,0 | Xuất sắc |
| | Cung cấp mẫu thử và đào tạo nhân viên | 5 | 4 | 4,0 | Đạt yêu cầu |
| *Tổng nhóm 4* | | *10* | — | ***9,0 / 10*** | *Khoảng hụt (Shortfall): 1,0 điểm* |
| **5. Năng lực (10đ)** | Công suất rang xay và nguồn cung hạt ổn định | 5 | 4 | 4,0 | Đạt yêu cầu |
| | Tình hình tài chính | 5 | **3** | **3,0** | **Điểm yếu cần trao đổi (Score = 3)** |
| *Tổng nhóm 5* | | *10* | — | ***7,0 / 10*** | *Khoảng hụt (Shortfall): 3,0 điểm* |
| **6. Bền vững & Rủi ro (10đ)** | Truy xuất nguồn gốc hạt và thu mua có trách nhiệm | 6 | 4 | 4,8 | Đạt yêu cầu |
| | Phương án dự phòng khi thiếu hụt nguồn cung | 4 | **3** | **2,4** | **Điểm yếu cần trao đổi (Score = 3)** |
| *Tổng nhóm 6* | | *10* | — | ***7,2 / 10*** | *Khoảng hụt (Shortfall): 2,8 điểm* |
| **TỔNG CỘNG** | **Xếp hạng: Hạng B ($70 \le 75,8 < 85$)** | **100** | — | **75,8 / 100** | **5 tiêu chí yếu đạt 3 điểm; ưu tiên cải thiện Nhóm 3 (-6,0), Nhóm 1 (-5,8) và Nhóm 2 (-5,6)** |

## 3.8. Bảng Tổng hợp Quy tắc Nghiệp vụ (`BR-xx`)

**Bảng 3.6: Tổng hợp Quy tắc Nghiệp vụ Hệ thống (`BR-01` – `BR-13`)**

| Mã quy tắc | Tên quy tắc | Phát biểu quy tắc ràng buộc trong Hệ thống | Áp dụng tại |
| :--- | :--- | :--- | :--- |
| **BR-01** | **Độ sâu đánh giá theo phân loại mặt hàng** | NCC nhóm `Strategic` bắt buộc yêu cầu biên bản đánh giá tại chỗ (*on-site audit*) tại Bước 5; nhóm `Leverage` và `Routine` được phép dùng hồ sơ năng lực, mẫu thử và dữ liệu đơn hàng theo mức độ cấu hình. | Bước 1, Bước 5 (`FR-BP-01`, `FR-BP-04`) |
| **BR-02** | **Quy mô tối thiểu Hội đồng đánh giá** | Hội đồng đánh giá phải gồm tối thiểu **03 thành viên** ($\ge 3$) từ các phòng ban chức năng (`Purchasing`, `QA`, `Planning`, `Engineering`, `Finance`). Không cho phép ban hành Hội đồng nếu ít hơn 3 người. | Bước 2 (`FR-BP-02`) |
| **BR-03** | **Cổng chặn cứng Sàng lọc Bắt buộc (Pass/Fail Gatekeeper)** | NCC phải đạt (`Pass`) toàn bộ **04 điều kiện bắt buộc** (Bảng 14). Nếu `Fail` dù chỉ **01 điều kiện**, NCC bị loại ngay lập tức (`EXCLUDED_AT_SCREENING`) và hệ thống **khóa hoàn toàn** mọi chức năng chấm điểm Bước 6 (Scorecard, TOPSIS, DEA). | Bước 3, Bước 6 (`FR-BP-03`) |
| **BR-04** | **Kiểm định Nhất quán AHP ($CR < 0.10$)** | Trong Bước 4, trọng số AHP chỉ hợp lệ và được phép khóa khi Tỷ số nhất quán $CR < 0.10$ ($10\%$). Nếu $CR \ge 0.10$, hệ thống chặn bước tiếp theo và đánh dấu các cặp có độ lệch $|a_{ij} - w_i/w_j|$ lớn nhất để Hội đồng chấm lại. Với ma trận $n \le 2$, quy ước $CR = 0$. | Bước 4 (`FR-CALC-01`–`FR-CALC-03`) |
| **BR-05** | **Bảo toàn tổng trọng số 100%** | Tổng trọng số của 6 nhóm tiêu chí chính phải bằng đúng $1.00$ ($100\%$), và tổng trọng số toàn cục (*Global Points*) của 14 tiêu chí phụ phải bằng đúng $100$ điểm trên mọi chế độ công tắc (`Proposed` hay `AHP`) và mọi Template ngành tự tạo. | Bước 4, Bước 5 (`FR-BP-04`, `FR-CALC-05`) |
| **BR-06** | **Cố định trọng số trước khi chấm điểm** | Bộ trọng số tiêu chí (từ Bước 4) phải được khóa trước khi Hội đồng tiến hành chấm điểm tại Bước 6, tránh thiên vị điều chỉnh trọng số theo kết quả của một NCC cụ thể (như bài học từ ví dụ TOPSIS nơi NCC B thắng nhờ trọng số Chất lượng & Giao hàng cao). | Bước 4 $\rightarrow$ Bước 6 (`FR-CALC-05`, `FR-CALC-06`, `FR-CALC-07`) |
| **BR-07** | **Thang điểm thô và Công thức Thẻ điểm 100** | Điểm thô $S_j$ của từng tiêu chí chỉ nhận giá trị trong thang **1 đến 5** ($1$ = Kém, $2$ = Yếu, $3$ = Trung bình, $4$ = Tốt/Đạt yêu cầu, $5$ = Xuất sắc). Điểm có trọng số từng tiêu chí bằng $\text{Weight}_j \times S_j / 5$. | Bước 6 (`FR-CALC-06`) |
| **BR-08** | **Ngưỡng Phân hạng A, B, C, D** | Tổng điểm $T \in [0, 100]$ phân hạng duy nhất: **Hạng A** ($T \ge 85$); **Hạng B** ($70 \le T < 85$); **Hạng C** ($55 \le T < 70$); **Hạng D** ($T < 55$). | Bước 7 (`FR-BP-05`) |
| **BR-09** | **Kích hoạt TOPSIS bổ trợ** | Hệ thống tự động khuyến nghị kích hoạt mô-đun **TOPSIS** tại Bước 6 khi số lượng NCC đủ điều kiện trong kỳ $\ge 5$ (cho phép bật thủ công khi có $\ge 2$ NCC để phân tích so sánh hoặc giảng dạy). Khi thêm/bớt NCC, hệ thống phải cảnh báo nguy cơ *Rank Reversal*. | Bước 6 (`FR-CALC-07`, `FR-CALC-08`) |
| **BR-10** | **Quy tắc cỡ mẫu tối thiểu DEA** | Khi chạy mô hình DEA với $m$ đầu vào và $s$ đầu ra trên $n$ NCC (DMU), hệ thống kiểm tra điều kiện $n \ge \max\{m \times s,\; 3(m+s)\}$. Với mô hình chuẩn 2 đầu vào – 2 đầu ra (Bảng 9), nếu $n < 12$ DMU, hệ thống hiển thị cảnh báo giảm khả năng phân biệt (*discriminatory power*). | Bước 6, Bước 8 (`FR-CALC-10`, `FR-CALC-11`) |
| **BR-11** | **Phê duyệt 3 cấp tuần tự & AVL** | Kết quả Bước 7 bắt buộc qua 3 chữ ký tuần tự: Cấp 1 (*Evaluator*) $\rightarrow$ Cấp 2 (*Trưởng bộ phận*) $\rightarrow$ Cấp 3 (*Giám đốc*). Chỉ khi Cấp 3 phê duyệt, trạng thái AVL mới chính thức có hiệu lực. | Bước 7 (`FR-BP-05`) |
| **BR-12** | **Bắt buộc CAPA đối với Hạng C & Loại bỏ Hạng D** | NCC **Hạng C** ($55 \le T < 70$) bắt buộc phải có Kế hoạch **CAPA** (tập trung các tiêu chí đạt điểm $\le 3$) và lịch tái đánh giá sau **06 tháng**. NCC **Hạng D** ($T < 55$) bị từ chối đưa vào AVL (hoặc thu hồi khỏi AVL) và ngừng hợp tác. | Bước 7, Bước 8 (`FR-BP-05`, `FR-BP-06`) |
| **BR-13** | **Cô lập dữ liệu Học thuật (Sandbox) và Doanh nghiệp (Production)** | Mọi thao tác trong Cổng Học liệu và tính năng "1-Click Demo" của Sinh viên (`ACT-02`) chỉ được phép ghi vào phân vùng Sandbox riêng biệt, tuyệt đối không tạo hay sửa dữ liệu sổ AVL, CAPA hoặc hồ sơ NCC thật. | Toàn hệ thống (`FR-BP-07`) |

---

# Chương 4: Đặc tả Chi tiết Bộ Máy Tính Toán & Thuật toán (`FR-CALC-xx`)

Chương này đặc tả toàn bộ bộ máy tính toán (Calculation Engine) phục vụ Quy trình Đánh giá & Lựa chọn Nhà cung cấp 8 bước và Phòng Thí nghiệm Mô phỏng (Simulation Lab). Mọi công thức, tham chiếu ô và bộ dữ liệu kiểm thử chuẩn (Test Vector) được đối chiếu trực tiếp từ tệp bảng tính gốc `G16 - Purchasing management.xlsx` (3 sheet: `AHP_CR`, `SubCriteria_Weights`, `TOPSIS_Example`) và tài liệu báo cáo `Group 16 - Midterm.pdf` (các Mục 3.1, 3.2, 3.3, 4, 6.2 và Phụ lục hình ảnh).

---

## 4.1. Mô-đun Trọng số AHP & Kiểm định Nhất quán CR (`FR-CALC-01` – `FR-CALC-04`)

Mô-đun AHP thực hiện **Bước 4 (Thiết lập trọng số tiêu chí)** của quy trình 8 bước và tương ứng với **Sheet 1 (`AHP_CR`)** trong bảng tính chuẩn, áp dụng phương pháp Analytic Hierarchy Process của Saaty (1980).

### 4.1.1. `FR-CALC-01`: Thang đo Saaty 1–9 & Tổng hợp Đa chuyên gia

- **Mã yêu cầu:** `FR-CALC-01`
- **Mô tả:** Cho phép nhập đánh giá so sánh cặp của $K$ thành viên Hội đồng đánh giá theo thang đo cơ bản 1–9 của Saaty và tổng hợp thành ma trận đồng thuận nhóm bằng trung bình nhân (Geometric Mean).
- **Tác nhân:** Hội đồng đánh giá (Purchasing, QA, Planning, Engineering, Finance), Sinh viên/Giảng viên (Sandbox).
- **Tiền điều kiện:** Danh sách $n$ tiêu chí cấp đang xét đã được xác định ($2 \le n \le 10$; mặc định $n = 6$ nhóm tiêu chí chính `C1`–`C6`); số lượng chuyên gia $K \ge 1$ (trong quy trình thực tế $K \ge 3$ theo quy tắc thành lập Hội đồng).
- **Quy tắc thang đo Saaty 1–9 (Bảng 1 PDF):**

| Cường độ ($a_{ij}$) | Định nghĩa mức độ quan trọng | Ý nghĩa trong bối cảnh Đánh giá Nhà cung cấp |
| :---: | :--- | :--- |
| **1** | Quan trọng ngang nhau (*Equal importance*) | Tiêu chí $i$ và $j$ đóng góp ngang nhau vào mục tiêu lựa chọn nhà cung cấp |
| **3** | Quan trọng hơn vừa phải (*Moderate importance*) | Kinh nghiệm và đánh giá hơi nghiêng về tiêu chí $i$ so với $j$ |
| **5** | Quan trọng hơn rõ rệt (*Strong importance*) | Kinh nghiệm và đánh giá ưu tiên mạnh mẽ tiêu chí $i$ hơn $j$ |
| **7** | Rất quan trọng (*Very strong importance*) | Tiêu chí $i$ vượt trội rất mạnh so với $j$, thể hiện rõ trong thực tế |
| **9** | Cực kỳ quan trọng (*Extreme importance*) | Bằng chứng khẳng định ưu thế của tiêu chí $i$ so với $j$ ở mức cao nhất |
| **2, 4, 6, 8** | Giá trị trung gian (*Intermediate values*) | Dùng khi cần dung hòa giữa hai mức lẻ liền kề (hoặc các giá trị thập phân như $1.5; 2.5$ khi đồng thuận nhóm) |
| **$1 / a_{ij}$** | Giá trị nghịch đảo (*Reciprocal values*) | Nếu tiêu chí $i$ quan trọng gấp $a_{ij}$ lần tiêu chí $j$, thì tiêu chí $j$ có cường độ $a_{ji} = 1/a_{ij}$ so với $i$ |

- **Công thức tổng hợp đa chuyên gia (Trung bình nhân – Geometric Mean):**
  Với $K$ chuyên gia đánh giá độc lập cặp $(i, j)$ cho giá trị $a_{ij}^{(k)} \in \{1/9, \dots, 1/2, 1, 2, \dots, 9\}$ ($k = 1, \dots, K$), giá trị đồng thuận của nhóm là:

$$a_{ij} = \left(\prod_{k=1}^{K} a_{ij}^{(k)}\right)^{\frac{1}{K}} = \sqrt[K]{a_{ij}^{(1)} \times a_{ij}^{(2)} \times \dots \times a_{ij}^{(K)}}$$

- **Cấu trúc ma trận nghịch đảo $A_{n \times n}$:**
  - Người dùng chỉ nhập đúng $\frac{n(n-1)}{2}$ phần tử thuộc **tam giác trên** ($1 \le i < j \le n$; với $n = 6$ gồm $15$ cặp so sánh).
  - Các phần tử trên đường chéo chính cố định $a_{ii} = 1$ ($\forall i = 1, \dots, n$).
  - Các phần tử **tam giác dưới** ($i > j$) được hệ thống tự động tính theo tiên đề nghịch đảo:

$$A = [a_{ij}]_{n \times n}, \quad a_{ii} = 1, \quad a_{ij} > 0, \quad a_{ji} = \frac{1}{a_{ij}} \quad (\forall i, j = 1, \dots, n)$$

- **Trường hợp biên & Ngoại lệ:**
  - Nếu người dùng nhập $a_{ij} \le 0$ hoặc không thuộc miền $[1/9, 9]$: từ chối lưu và hiển thị thông báo lỗi hợp lệ hóa.
  - Nếu chỉ có $K = 1$ chuyên gia (chế độ minh họa/nhập trực tiếp ma trận đồng thuận): $a_{ij} = a_{ij}^{(1)}$ (lưu cảnh báo trên UI nếu đang ở quy trình doanh nghiệp chính thức).
- **Hậu điều kiện:** Ma trận $A_{n \times n}$ đầy đủ, đối xứng nghịch đảo được lưu và kích hoạt tính toán ngay `FR-CALC-02`.
- **Tiêu chí nghiệm thu:** Với $K$ đầu vào bất kỳ thỏa mãn $a_{ij}^{(k)} > 0$, tích chất nghịch đảo của trung bình nhân được bảo toàn: $a_{ji} = \left(\prod_{k=1}^K \frac{1}{a_{ij}^{(k)}}\right)^{1/K} = \frac{1}{a_{ij}}$.

---

### 4.1.2. `FR-CALC-02`: Chuẩn hóa Tổng cột & Trích xuất Trọng số Ưu tiên ($w_i$)

- **Mã yêu cầu:** `FR-CALC-02`
- **Mô tả:** Tính vectơ trọng số ưu tiên $W = [w_1, w_2, \dots, w_n]^T$ từ ma trận so sánh cặp $A$ bằng phương pháp Chuẩn hóa Tổng cột (Row Average of Normalized Columns – xấp xỉ vectơ riêng chính phải $AW = \lambda_{\max} W$, khớp tuyệt đối với bảng tính Excel `AHP_CR`).
- **Tác nhân:** Hệ thống (tự động kích hoạt sau `FR-CALC-01`).
- **Tiền điều kiện:** Ma trận nghịch đảo $A_{n \times n}$ hợp lệ, không chứa giá trị khuyết hoặc $\le 0$.
- **Luồng tính toán 3 bước:**
  1. **Tổng cột ($S_j$):** Với mỗi cột $j = 1, \dots, n$:

$$S_j = \sum_{i=1}^{n} a_{ij}$$

  2. **Ma trận chuẩn hóa ($N = [n_{ij}]_{n \times n}$):** Chia từng phần tử $a_{ij}$ cho tổng cột tương ứng $S_j$:

$$n_{ij} = \frac{a_{ij}}{S_j}, \quad \text{bảo đảm } \sum_{i=1}^{n} n_{ij} = 1 \quad (\forall j = 1, \dots, n)$$

  3. **Vectơ trọng số ưu tiên ($w_i$):** Tính trung bình cộng theo từng hàng $i$ của ma trận chuẩn hóa $N$:

$$w_i = \frac{1}{n} \sum_{j=1}^{n} n_{ij}, \quad \text{bảo đảm } \sum_{i=1}^{n} w_i = 1 \text{ (hay } 100\%\text{)}$$

- **Trường hợp biên:** Kiểm tra hậu kiểm $\left|\sum_{i=1}^n w_i - 1\right| \le 10^{-9}$ ở độ chính xác dấu phẩy động IEEE 754 (double precision); chỉ làm tròn khi hiển thị (4 chữ số thập phân hoặc 2 chữ số phần trăm), **không** làm tròn giá trị trung gian trước khi truyền sang bước tính $CR$ và `SubCriteria_Weights`.
- **Tiêu chí nghiệm thu:** Khi nạp ma trận mẫu `AHP_CR`, kết quả phải khớp chính xác $S_j = [3.0; 5.5; 5.5; 10.0; 10.0; 10.0]$ và $w_i = [32.68\%; 18.84\%; 18.84\%; 9.88\%; 9.88\%; 9.88\%]$.

---

### 4.1.3. `FR-CALC-03`: Kiểm định Tỷ số Nhất quán ($CR$) & Cơ chế Gợi ý Sửa mâu thuẫn

- **Mã yêu cầu:** `FR-CALC-03`
- **Mô tả:** Tính vectơ tổng có trọng số ($WSV$), vectơ nhất quán ($CV$), trị riêng lớn nhất ($\lambda_{\max}$), chỉ số nhất quán ($CI$), tra bảng hằng số ngẫu nhiên Saaty ($RI$) và tính tỷ số nhất quán ($CR$) để kiểm soát tính logic của đánh giá chuyên gia.
- **Tác nhân:** Hệ thống, Hội đồng đánh giá.
- **Tiền điều kiện:** Có sẵn ma trận $A_{n \times n}$ và vectơ trọng số $W = [w_1, \dots, w_n]^T$ từ `FR-CALC-02`.
- **Luồng tính toán 5 bước:**
  1. **Vectơ tổng có trọng số ($WSV_i$):** Nhân ma trận gốc $A$ với vectơ trọng số $W$:

$$WSV_i = \sum_{j=1}^{n} a_{ij} \cdot w_j \quad (i = 1, \dots, n)$$

  2. **Vectơ nhất quán ($CV_i$):**

$$CV_i = \frac{WSV_i}{w_i} \quad (i = 1, \dots, n)$$

  3. **Trị riêng lớn nhất ($\lambda_{\max}$):**

$$\lambda_{\max} = \frac{1}{n} \sum_{i=1}^{n} CV_i$$

  4. **Chỉ số nhất quán ($CI$):**

$$CI = \begin{cases} 0 & \text{nếu } n \le 1 \\ \dfrac{\lambda_{\max} - n}{n - 1} & \text{nếu } n \ge 2 \end{cases}$$

  5. **Tra cứu Chỉ số Ngẫu nhiên ($RI$) & Tính Tỷ số Nhất quán ($CR$):**
     Hằng số $RI$ theo Saaty (1980) cho $n = 1 \dots 10$:

| Số tiêu chí ($n$) | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Random Index ($RI$)** | `0.00` | `0.00` | `0.58` | `0.90` | `1.12` | `1.24` | `1.32` | `1.41` | `1.45` | `1.49` |

$$CR = \begin{cases} 0 & \text{nếu } n \le 2 \text{ (tránh chia cho } RI = 0\text{)} \\ \dfrac{CI}{RI(n)} & \text{nếu } n \ge 3 \end{cases}$$

- **Quy tắc kiểm soát & Xử lý mâu thuẫn (`BR-CALC-01`):**
  - **Nếu $CR < 0.10$ ($CR < 10\%$):** Trạng thái = `CONSISTENT (CR < 10%)`. Hệ thống cho phép người dùng nhấn **Khóa trọng số (Lock Weights)** để đồng bộ sang Mô-đun `SubCriteria_Weights` (chế độ AHP) và Bước 6.
  - **Nếu $CR \ge 0.10$ ($CR \ge 10\%$):** Trạng thái = `INCONSISTENT - revise judgments`. Hệ thống:
    1. **Chặn hoàn toàn** thao tác Khóa trọng số và không cho phép đưa bộ trọng số lỗi sang Bước 6 ở quy trình chính thức.
    2. Tính ma trận độ lệch nhất quán cho mọi cặp tam giác trên ($1 \le i < j \le n$):

$$\Delta_{ij} = \left| a_{ij} - \frac{w_i}{w_j} \right|$$

    3. Xếp hạng các cặp $(i, j)$ theo $\Delta_{ij}$ giảm dần và tô sáng (highlight) Top 3 cặp có độ lệch lớn nhất kèm giá trị gợi ý tiệm cận $\hat{a}_{ij} \approx w_i / w_j$ để Hội đồng xem xét điều chỉnh lại ma trận $A$.
- **Xử lý trường hợp biên:**
  - Với $n = 1$ hoặc $n = 2$: ma trận $2 \times 2$ nghịch đảo luôn nhất quán tuyệt đối về mặt toán học ($\lambda_{\max} = 2, CI = 0$); do $RI = 0$, hệ thống bắt buộc xử lý nhánh $n \le 2 \Rightarrow CR = 0$ (hợp lệ), không được thực hiện phép chia `CI / RI`.
  - Với $n > 10$: không thuộc bảng Saaty chuẩn; hệ thống giới hạn tối đa $n = 10$ tiêu chí trong một cấp phân cấp AHP (theo tiên đề đồng nhất của Saaty).
- **Tiêu chí nghiệm thu:** Khi nhập một ma trận mâu thuẫn bắc cầu mạnh (xem Test Case âm tính ở Mục 4.1.5), hệ thống trả $CR \ge 0.10$, khóa nút "Lock Weights" và liệt kê đúng cặp có $\Delta_{ij}$ lớn nhất.

---

### 4.1.4. `FR-CALC-04`: Ánh xạ Công thức Excel Sheet `AHP_CR` & Đối chiếu PDF vs Excel

Bảng sau ánh xạ chính xác từng khối ô trong tệp `G16 - Purchasing management.xlsx` (sheet `AHP_CR`, vùng `A1:J39`) sang logic của bộ máy tính toán:

| Bước tính toán | Vùng ô trong `AHP_CR` | Công thức Excel gốc (`data_only=False`) | Giá trị mẫu (`data_only=True`) | Ghi chú đối chiếu với Mục 3.1.3 & Bảng 5 PDF |
| :--- | :---: | :--- | :--- | :--- |
| Nhập tam giác trên $a_{ij}$ | `C6:G6`, `D7:G7`, `E8:G8`, `F9:G9`, `G10` | Giá trị nhập trực tiếp ($1 \dots 9$) | `2, 2, 3, 3, 3; 1, 2, 2, 2; ...` | PDF Bảng 5 ghi nhầm vùng `C6:H11`; thực tế Excel & Hình 2 là `B6:G11` |
| Đường chéo chính $a_{ii}$ | `B6, C7, D8, E9, F10, G11` | `1` | `1` | Khớp Hình 2 PDF |
| Tam giác dưới $a_{ji}$ | `B7:B11`, `C8:C11`, ..., `F11` | `=1/C6`, `=1/D6`, ... | `0.5; 0.333333...` | Khớp Hình 2 PDF |
| Tổng cột $S_j$ | `B12:G12` | `=SUM(B6:B11)` | `3; 5.5; 5.5; 10; 10; 10` | PDF Bảng 5 ghi nhầm `C12:H12` |
| Chuẩn hóa $n_{ij}$ | `B16:G21` | `=B6/B$12` (kéo ngang & dọc) | Ma trận $6 \times 6$ tổng cột $= 1$ | PDF Bảng 5 ghi nhầm `C16:H21` |
| Trọng số $w_i$ | `H16:H21` | `=AVERAGE(B16:G16)` | `0.326768; 0.188384; ...` | PDF Bảng 5 ghi nhầm `I16:I21` |
| Kiểm tổng $\sum w_i$ | `H22` | `=SUM(H16:H21)` | `1` (`100.00%`) | Khớp Hình 3 PDF |
| Tổng có trọng số $WSV_i$ | `I16:I21` | `=B6*$H$16+C6*$H$17+D6*$H$18+E6*$H$19+F6*$H$20+G6*$H$21` | `1.969697; 1.133081; ...` | PDF Bảng 5 ghi nhầm `K16:K21` |
| Vectơ nhất quán $CV_i$ | `J16:J21` | `=I16/H16` | `6.027821; 6.014745; ...` | PDF Bảng 5 ghi nhầm `L16:L21` |
| Số tiêu chí $n$ | `B25` | `=COUNTA(A6:A11)` | `6` | PDF Bảng 5 ghi nhầm `C26` |
| Trị riêng $\lambda_{\max}$ | `B26` | `=AVERAGE(J16:J21)` | `6.013811` | PDF Bảng 5 ghi nhầm `C27` và `6.0144` |
| Chỉ số $CI$ | `B27` | `=(B26-B25)/(B25-1)` | `0.002762` | PDF Bảng 5 ghi nhầm `C28` |
| Tra cứu $RI$ | `B28` | `=INDEX(E25:E34,MATCH(B25,D25:D34,0))` | `1.24` (bảng `D25:E34`) | PDF Bảng 5 ghi nhầm `=VLOOKUP(C26,H26:I35,2,FALSE)` |
| Tỷ số $CR$ | `B29` | `=B27/B28` | `0.002228` ($\approx 0.22\%$) | PDF Bảng 5 ghi nhầm `0.00288 / 1.24 = 0.23%` |
| Kết luận kiểm định | `B30` | `=IF(B29<0.1,"CONSISTENT (CR < 10%)","INCONSISTENT - revise judgments")` | `CONSISTENT (CR < 10%)` | Khớp Hình 4 PDF |

> **Ghi chú đối chiếu minh bạch (PDF vs Excel thực tế):**
> Đoạn văn giải thích ở cuối trang 20–22 của `Group 16 - Midterm.pdf` (mục *"How Sheet 1, Sheet 2, and Sheet 3 in the Excel File Connect to the Group's Scorecard"* và *Bảng 5*) còn lưu lại một số dấu vết bản nháp cũ trước khi nhóm hoàn thiện file bảng tính cuối cùng:
> 1. Tên tệp/sheet nháp cũ (`AHP_Excel_Model.xlsx`, `1_AHP_Standard_Saaty_Scale`, `2_AHP_Exact_30_20_20_Match`, `3_SubCriteria_AHP_Breakdown`) khác với tệp chính thức `G16 - Purchasing management.xlsx` gồm 3 sheet `AHP_CR`, `SubCriteria_Weights`, `TOPSIS_Example`.
> 2. Đoạn nháp trang 20 PDF ghi trọng số `35.37%, 20.19%, 20.19%, 10.09%, 10.09%, 10.09%` (cộng lại bằng `107.02% > 100%` – lỗi số học nháp), trong khi **Hình 2, Hình 3, Hình 4, Bảng 3, Bảng 4** trong PDF và **Sheet `AHP_CR`** của Excel đều thống nhất kết quả đúng là **`32.68%; 18.84%; 18.84%; 9.88%; 9.88%; 9.88%`** ($\lambda_{\max} = 6.013811$, $CI = 0.002762$, $RI = 1.24$, $CR = 0.002228 \approx 0.22\%$).
> 3. Bảng 5 trang 21–22 PDF dùng tọa độ cột `C6:H11` và hàm `VLOOKUP`, còn Excel `AHP_CR` thực tế đặt ma trận tại `B6:G11` và tra $RI$ bằng `INDEX/MATCH`. **Hệ thống phần mềm sử dụng `G16 - Purchasing management.xlsx` làm nguồn chuẩn xác (Single Source of Truth)** cho toàn bộ công thức và test vector.

---

### 4.1.5. Bộ Test Vector Chuẩn cho Mô-đun AHP

#### Test Vector 1 (Dương tính – Dữ liệu gốc Sheet `AHP_CR`, $CR < 0.10$)

- **Đầu vào ($n = 6$, tam giác trên):**
  - Hàng C1 (`C1 Quality`): $[1,\; 2,\; 2,\; 3,\; 3,\; 3]$
  - Hàng C2 (`C2 Delivery`): $[\_,\; 1,\; 1,\; 2,\; 2,\; 2]$
  - Hàng C3 (`C3 Price & Cost`): $[\_,\; \_,\; 1,\; 2,\; 2,\; 2]$
  - Hàng C4 (`C4 Service & Support`): $[\_,\; \_,\; \_,\; 1,\; 1,\; 1]$
  - Hàng C5 (`C5 Capability & Financial`): $[\_,\; \_,\; \_,\; \_,\; 1,\; 1]$
  - Hàng C6 (`C6 Sustainability & Risk`): $[\_,\; \_,\; \_,\; \_,\; \_,\; 1]$
- **Kết quả kỳ vọng:**

| Tiêu chí | Tổng cột $S_j$ | Trọng số chính xác ($w_i$) | Hiển thị (%) | $WSV_i$ | $CV_i$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `C1 Quality` | `3.0000` | `0.326768` | `32.68%` | `1.969697` | `6.027821` |
| `C2 Delivery` | `5.5000` | `0.188384` | `18.84%` | `1.133081` | `6.014745` |
| `C3 Price & Cost` | `5.5000` | `0.188384` | `18.84%` | `1.133081` | `6.014745` |
| `C4 Service & Support` | `10.0000` | `0.098822` | `9.88%` | `0.593771` | `6.008518` |
| `C5 Capability & Financial` | `10.0000` | `0.098822` | `9.88%` | `0.593771` | `6.008518` |
| `C6 Sustainability & Risk` | `10.0000` | `0.098822` | `9.88%` | `0.593771` | `6.008518` |
| **Tổng / Kiểm định** | — | **`1.000000`** | **`100.00%`** | — | **$\lambda_{\max} = 6.013811$** |

- **Chỉ số nhất quán:** $CI = 0.002762$, $RI(6) = 1.24$, $CR = 0.002228 \approx 0.22\% < 10\% \Rightarrow$ Trạng thái `CONSISTENT (CR < 10%)`, mở khóa lưu trọng số. (Các cặp có độ lệch lớn nhất là `C1–C4`, `C1–C5`, `C1–C6` với $\Delta_{ij} = |3 - 3.3066| = 0.3066$, nhưng không cần sửa vì $CR \ll 0.10$).

#### Test Vector 2 (Âm tính – Mâu thuẫn bắc cầu, $CR \ge 0.10$)

- **Đầu vào ($n = 3$):** $a_{12} = 5$ (C1 > C2), $a_{23} = 5$ (C2 > C3), nhưng nhập mâu thuẫn $a_{13} = 1/5$ (C3 > C1).
- **Kết quả kỳ vọng:** $CR > 0.10$ (cụ thể ma trận mâu thuẫn tuần hoàn cấp 3 này cho $\lambda_{\max} > 3.116$, $CR > 0.10$); trạng thái `INCONSISTENT - revise judgments`; nút **Khóa trọng số bị vô hiệu hóa**; cặp `(C1, C3)` được xếp hạng đầu tiên để tô sáng gợi ý sửa đổi.

#### Test Vector 3 (Biên – $n = 2$)

- **Đầu vào ($n = 2$):** $a_{12} = 3$.
- **Kết quả kỳ vọng:** $w_1 = 0.75, w_2 = 0.25$, $\lambda_{\max} = 2.0$, $CI = 0$, $RI(2) = 0$, hệ thống xử lý biên trả $CR = 0.0000$ (không phát sinh lỗi chia cho 0), trạng thái `CONSISTENT`.

---

## 4.2. Mô-đun Trọng số Toàn cục 14 Tiêu chí Phụ & Chấm điểm Scorecard 100 Điểm (`FR-CALC-05` – `FR-CALC-06`)

Mô-đun này hiện thực hóa **Sheet 2 (`SubCriteria_Weights`)** và **Mục 6 (Proposed evaluation form & illustrative application)** trong PDF.

### 4.2.1. `FR-CALC-05`: Công tắc Chọn Nguồn Trọng số & Phân bổ Trọng số Toàn cục 14 Tiêu chí Phụ

- **Mã yêu cầu:** `FR-CALC-05`
- **Mô tả:** Quản lý 3 chế độ chọn nguồn trọng số nhóm (`Weight Mode Switch`, tương ứng ô `B3` hàm `CHOOSE` trong Sheet `SubCriteria_Weights`), tính trọng số toàn cục (*Global Weight*), quy đổi điểm chuẩn hóa thang 100 (*Global Points*) và độ chênh lệch so với biểu mẫu đề xuất (*Difference*).
- **Tác nhân:** Hội đồng đánh giá, Trưởng phòng Mua hàng, Sinh viên/Giảng viên (Sandbox).
- **Tiền điều kiện:** Trọng số AHP (nếu chọn Chế độ 2) đã vượt qua kiểm định $CR < 0.10$ tại `FR-CALC-03`.
- **Cơ chế công tắc chọn nguồn trọng số (tương ứng ô `B3`):**
  - **Chế độ 1 (`mode = 1` – Mặc định theo Biểu mẫu đề xuất):** Sử dụng bộ trọng số nhóm đề xuất `30% / 20% / 20% / 10% / 10% / 10%` và bộ `Local Weight` mặc định của biểu mẫu.
  - **Chế độ 2 (`mode = 2` – Trọng số AHP Bước 4):** Tự động lấy vectơ trọng số nhóm $W^{\text{group}}$ từ `AHP_CR` (`32.68% / 18.84% / 18.84% / 9.88% / 9.88% / 9.88%` với dữ liệu mẫu) thông qua ánh xạ tương đương `=CHOOSE($B$3, B6, C6)`.
  - **Chế độ 3 mở rộng (`mode = 3` – AHP cấp 2 cho tiêu chí phụ / Tùy chỉnh Local Weight):** Dựa trên Ghi chú 1 tại ô `A33` của `SubCriteria_Weights` (*"In a real application they come from a small AHP matrix inside each group"*), cho phép:
    - Chạy ma trận AHP con (cỡ $2 \times 2$ hoặc $3 \times 3$) bên trong từng nhóm tiêu chí (áp dụng đầy đủ `FR-CALC-01`–`FR-CALC-03` kiểm định $CR < 0.10$ đối với nhóm có 3 tiêu chí phụ là `C1 Quality` và `C3 Price & Cost`), **HOẶC** nhập trực tiếp `Local Weight` tùy chỉnh.
    - **Ràng buộc cứng (`BR-CALC-02`):** Tổng trọng số cục bộ trong mỗi nhóm $g$ bắt buộc bằng đúng $100\%$ (`1.0000`), kiểm chứng tương đương hàm `=SUMIF($A$16:$A$29, Group_g, $C$16:$C$29) = 1.0`. Nếu $\left|\sum_{j \in G_g} w^{\text{local}}_{g,j} - 1\right| > 10^{-6}$, chặn lưu cấu hình.
- **Công thức tính toán cho từng tiêu chí phụ $j$ thuộc nhóm $g$ ($j = 1, \dots, 14$):**

$$w^{\text{local}}_{g,j} = \frac{\text{Proposed Points}_{g,j}}{\text{Proposed Group Total}_g} \quad \text{(ở Chế độ 1 và 2)}$$

$$W^{\text{global}}_{g,j} = W^{\text{group}}_g \times w^{\text{local}}_{g,j}$$

$$\text{Global Points}_{g,j} = W^{\text{global}}_{g,j} \times 100$$

$$\text{Difference}_{g,j} = \text{Global Points}_{g,j} - \text{Proposed Form Points}_{g,j}$$

- **Bảng đối chiếu đầy đủ 14 tiêu chí phụ ở cả `B3 = 1` và `B3 = 2` (theo `SubCriteria_Weights`):**

| STT | Nhóm tiêu chí ($g$) | Tiêu chí phụ ($j$) | Local Weight ($w^{\text{local}}$) | `B3=1`: Global Weight | `B3=1`: Global Points (Form) | `B3=2`: Global Weight (AHP) | `B3=2`: Global Points (AHP) | `B3=2`: Difference |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | `C1 Quality` | Tỷ lệ lô đạt kiểm tra đầu vào (*Share of lots passing incoming inspection*) | `50.00%` (`15/30`) | `15.00%` | `15.00` | `16.34%` | `16.3384` | `+1.3384` |
| 2 | `C1 Quality` | Hệ thống quản lý chất lượng & chứng nhận (*QMS & ISO 9001 / ATTP*) | `26.67%` (`8/30`) | `8.00%` | `8.00` | `8.71%` | `8.7138` | `+0.7138` |
| 3 | `C1 Quality` | Xử lý khiếu nại và hành động khắc phục (*Complaint handling & CAPA*) | `23.33%` (`7/30`) | `7.00%` | `7.00` | `7.62%` | `7.6246` | `+0.6246` |
| 4 | `C2 Delivery` | Tỷ lệ giao hàng đúng hạn, đủ lượng (*OTIF delivery rate*) | `60.00%` (`12/20`) | `12.00%` | `12.00` | `11.30%` | `11.3030` | `-0.6970` |
| 5 | `C2 Delivery` | Linh hoạt đơn hàng gấp & thay đổi số lượng (*Urgent orders & flexibility*) | `40.00%` (`8/20`) | `8.00%` | `8.00` | `7.54%` | `7.5354` | `-0.4646` |
| 6 | `C3 Price & Cost` | Giá so với mặt bằng thị trường (*Price versus market*) | `50.00%` (`10/20`) | `10.00%` | `10.00` | `9.42%` | `9.4192` | `-0.5808` |
| 7 | `C3 Price & Cost` | Điều khoản thanh toán (*Payment terms*) | `25.00%` (`5/20`) | `5.00%` | `5.00` | `4.71%` | `4.7096` | `-0.2904` |
| 8 | `C3 Price & Cost` | Tổng chi phí sở hữu (*TCO: transport, defects, warranty*) | `25.00%` (`5/20`) | `5.00%` | `5.00` | `4.71%` | `4.7096` | `-0.2904` |
| 9 | `C4 Service & Support` | Tốc độ phản hồi và hợp tác (*Responsiveness & cooperation*) | `50.00%` (`5/10`) | `5.00%` | `5.00` | `4.94%` | `4.9411` | `-0.0589` |
| 10 | `C4 Service & Support` | Bảo hành và hỗ trợ sau bán hàng (*Warranty & after-sales support*) | `50.00%` (`5/10`) | `5.00%` | `5.00` | `4.94%` | `4.9411` | `-0.0589` |
| 11 | `C5 Capability & Financial` | Năng lực sản xuất và công nghệ (*Production capacity & technology*) | `50.00%` (`5/10`) | `5.00%` | `5.00` | `4.94%` | `4.9411` | `-0.0589` |
| 12 | `C5 Capability & Financial` | Tình hình tài chính (*Financial condition*) | `50.00%` (`5/10`) | `5.00%` | `5.00` | `4.94%` | `4.9411` | `-0.0589` |
| 13 | `C6 Sustainability & Risk` | Tuân thủ môi trường và lao động (*Environmental & labour compliance*) | `60.00%` (`6/10`) | `6.00%` | `6.00` | `5.93%` | `5.9293` | `-0.0707` |
| 14 | `C6 Sustainability & Risk` | Quản trị rủi ro và kế hoạch duy trì liên tục (*Risk & BCP*) | `40.00%` (`4/10`) | `4.00%` | `4.00` | `3.95%` | `3.9529` | `-0.0471` |
| **Tổng** | **6 nhóm** | **14 tiêu chí phụ** | **6 nhóm $\times$ 100%** | **`100.00%`** | **`100.00`** | **`100.00%`** | **`100.0000`** | **`0.0000`** |

- **Ánh xạ công thức Excel Sheet `SubCriteria_Weights` (`A1:H35`):**
  - Ô `B3`: công tắc nguồn trọng số (`1` hoặc `2`).
  - `C6:C11`: `=AHP_CR!H16` $\dots$ `=AHP_CR!H21`.
  - `D6:D11`: `=CHOOSE($B$3, B6, C6)` $\dots$ `=CHOOSE($B$3, B11, C11)`.
  - `D16:D29`: `=INDEX($D$6:$D$11, MATCH(A16, $A$6:$A$11, 0)) * C16` (nhân `Group weight used` với `Local weight`).
  - `E16:E29`: `=D16*100`, tổng `E30` `=SUM(E16:E29)` $= 100$.
  - `G16:G29`: `=E16-F16`, tổng `G30` `=SUM(G16:G29)` $= 0$.
  - `H16, H19, H21, H24, H26, H28`: `=SUMIF($A$16:$A$29, A16, $C$16:$C$29)` $= 1$.
- **Lưu ý vận hành (Ghi chú `A35` Excel):** Khi chuyển từ `B3 = 1` sang `B3 = 2`, hệ thống phải tự động cập nhật bộ điểm tối đa (`Global Points`) trên biểu mẫu chấm điểm Scorecard trước khi Hội đồng chấm điểm để đảm bảo đồng bộ tuyệt đối với trọng số AHP đã chốt ở Bước 4.

---

### 4.2.2. `FR-CALC-06`: Chấm điểm Scorecard 100 Điểm Thang 1–5 & Phân tích Khoảng hụt Nhóm

- **Mã yêu cầu:** `FR-CALC-06`
- **Mô tả:** Quy đổi điểm thô $S_j$ (thang 1–5) của từng tiêu chí phụ thành điểm có trọng số, tính tổng điểm /100, xác định xếp hạng A/B/C/D và tính khoảng hụt điểm (*Point Gap*) theo từng nhóm tiêu chí để phục vụ phản hồi cải tiến (CAPA).
- **Tác nhân:** Hội đồng đánh giá, Trưởng phòng Mua hàng, Giám đốc.
- **Tiền điều kiện:**
  - Nhà cung cấp đã **Đạt (Pass) cả 4/4 điều kiện bắt buộc** ở Bước 3 (nếu Fail bất kỳ điều kiện nào, chức năng chấm điểm bị khóa hoàn toàn).
  - Bộ `Global Points` (tổng $= 100$) đã được chốt từ `FR-CALC-05`.
- **Thang điểm thô (Raw Score $S_j$):**
  $S_j \in \{1, 2, 3, 4, 5\}$ (theo Bảng 15C PDF): `5 = Xuất sắc (Excellent)`, `4 = Tốt / Đạt yêu cầu (Good)`, `3 = Trung bình (Average)`, `2 = Yếu (Weak)`, `1 = Kém (Poor)`.
- **Công thức tính điểm Scorecard:**
  - Điểm có trọng số của tiêu chí phụ $j$:

$$\text{Weighted Score}_j = \text{Global Points}_j \times \frac{S_j}{5}$$

  - Tổng điểm toàn biểu mẫu (thang 100):

$$\text{Total Score} = \sum_{j=1}^{14} \text{Weighted Score}_j \in [20.0,\; 100.0]$$

  - Điểm thực đạt, điểm tối đa và khoảng hụt (*Gap*) của nhóm $g \in \{1, \dots, 6\}$:

$$\text{Group Score}_g = \sum_{j \in G_g} \text{Weighted Score}_j, \quad \text{Group Max}_g = \sum_{j \in G_g} \text{Global Points}_j, \quad \text{Gap}_g = \text{Group Max}_g - \text{Group Score}_g$$

- **Quy tắc phân hạng A/B/C/D (Bảng 16 PDF):**
  - $\text{Total Score} \ge 85.0 \Rightarrow$ **Hạng A** (Nhà cung cấp ưu tiên; xem xét hợp đồng dài hạn).
  - $70.0 \le \text{Total Score} < 85.0 \Rightarrow$ **Hạng B** (Đạt yêu cầu; tiếp tục hợp tác, tái đánh giá hàng năm).
  - $55.0 \le \text{Total Score} < 70.0 \Rightarrow$ **Hạng C** (Hợp tác có điều kiện; bắt buộc lập kế hoạch khắc phục CAPA, tái đánh giá sau 6 tháng).
  - $\text{Total Score} < 55.0 \Rightarrow$ **Hạng D** (Chấm dứt hợp tác hoặc không đưa vào AVL).
- **Kiểm chứng trên Case Study *Roastery X* (Ngành Quán Cà phê – Bảng 18 & 19 PDF, dùng `B3 = 1`):**

| Nhóm ($g$) | Tiêu chí ngành Quán Cà phê ($j$) | Global Points | Score $S_j$ (1–5) | Weighted Score | Tổng nhóm / Tối đa | Khoảng hụt ($\text{Gap}_g$) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **1. Quality** | Độ tươi (ngày rang) & đạt thử nếm hương vị | `15` | `4` | `12.0` | **`24.2 / 30.0`** | **`5.8`** |
| 1. Quality | Chứng nhận vệ sinh an toàn thực phẩm | `8` | `5` | `8.0` | | |
| 1. Quality | Xử lý khiếu nại, đổi trả lô hàng lỗi | `7` | `3` | `4.2` | | |
| **2. Delivery** | Tỷ lệ giao hàng đúng hạn, đủ lượng (OTIF) | `12` | `4` | `9.6` | **`14.4 / 20.0`** | **`5.6`** |
| 2. Delivery | Linh hoạt đơn hàng gấp vào giờ cao điểm | `8` | `3` | `4.8` | | |
| **3. Price & Cost** | Giá so với mặt bằng thị trường | `10` | `3` | `6.0` | **`14.0 / 20.0`** | **`6.0`** |
| 3. Price & Cost | Điều khoản thanh toán và công nợ | `5` | `4` | `4.0` | | |
| 3. Price & Cost | Tổng chi phí sở hữu (vận chuyển, hao hụt) | `5` | `4` | `4.0` | | |
| **4. Service** | Tư vấn công thức pha chế & hỗ trợ kỹ thuật | `5` | `5` | `5.0` | **`9.0 / 10.0`** | **`1.0`** |
| 4. Service | Cung cấp mẫu thử và đào tạo nhân viên | `5` | `4` | `4.0` | | |
| **5. Capability** | Năng lực rang xay & ổn định nguồn hạt | `5` | `4` | `4.0` | **`7.0 / 10.0`** | **`3.0`** |
| 5. Capability | Tình hình tài chính | `5` | `3` | `3.0` | | |
| **6. Sustainability** | Truy xuất nguồn gốc & thu mua có trách nhiệm | `6` | `4` | `4.8` | **`7.2 / 10.0`** | **`2.8`** |
| 6. Sustainability | Kế hoạch dự phòng khi thiếu hụt nguồn cung | `4` | `3` | `2.4` | | |
| **TỔNG CỘNG** | **14 tiêu chí** | **`100`** | — | **`75.8`** | **`75.8 / 100.0`** | **`24.2`** |

- **Kết luận kiểm chứng *Roastery X*:** Tổng điểm = **`75.8 / 100`** $\Rightarrow$ **Hạng B**. Ba nhóm có khoảng hụt lớn nhất cần ưu tiên đàm phán/cải thiện là `Price & Cost` (hụt `6.0` điểm), `Quality` (hụt `5.8` điểm) và `Delivery` (hụt `5.6` điểm), tương ứng các tiêu chí đạt điểm `3` gồm: xử lý khiếu nại, đơn hàng gấp giờ cao điểm, giá thị trường, tình hình tài chính và kế hoạch dự phòng.

---

## 4.3. Mô-đun Xếp hạng TOPSIS (`FR-CALC-07` – `FR-CALC-09`)

Mô-đun TOPSIS (*Technique for Order Preference by Similarity to Ideal Solution*, Hwang & Yoon 1981) thực hiện **Bước 6 (Xếp hạng đa tiêu chí bổ trợ)** và tương ứng với **Sheet 3 (`TOPSIS_Example`)**.

### 4.3.1. `FR-CALC-07`: Thuật toán TOPSIS 6 Bước & Xử lý Trường hợp Biên

- **Mã yêu cầu:** `FR-CALC-07`
- **Mô tả:** Xếp hạng $m$ nhà cung cấp đủ điều kiện theo $n$ tiêu chí hỗn hợp (`Benefit` – càng cao càng tốt, `Cost` – càng thấp càng tốt) dựa trên khoảng cách Euclid tới Giải pháp Lý tưởng Dương ($A^+$) và Giải pháp Lý tưởng Âm ($A^-$).
- **Tác nhân:** Hội đồng đánh giá, Chuyên viên Mua hàng, Sinh viên/Giảng viên (Sandbox).
- **Tiền điều kiện:**
  - Số nhà cung cấp đủ điều kiện $m \ge 2$ (theo quy tắc nghiệp vụ, hệ thống **gợi ý kích hoạt TOPSIS tự động khi $m \ge 5$**, nhưng **cho phép bật thủ công từ $m \ge 2$**).
  - Bộ trọng số $W = [w_1, \dots, w_n]$ từ Bước 4 (AHP hoặc trọng số nhóm đã chốt) thỏa mãn $w_j \ge 0$ và $\sum_{j=1}^n w_j = 1$ (dung sai $\pm 10^{-6}$).
  - Mỗi tiêu chí $j$ được gán loại `Benefit` hoặc `Cost`, và ma trận dữ liệu $X = [x_{ij}]_{m \times n}$ có đầy đủ giá trị số thực không âm ($x_{ij} \ge 0$).
- **Quy trình thuật toán 6 bước:**
  1. **Bước 1 – Ma trận quyết định ($X = [x_{ij}]_{m \times n}$):** Tổng hợp $m$ nhà cung cấp (hàng $i$) trên $n$ tiêu chí (cột $j$). Cho phép cấu hình đơn vị tiền tệ linh hoạt cho tiêu chí giá/chi phí (ví dụ: `million VND`, `thousand VND per unit`, `USD`) nhờ tính bất biến đơn vị sau chuẩn hóa vector ở Bước 2.
  2. **Bước 2 – Chuẩn hóa vector Euclid ($R = [r_{ij}]_{m \times n}$):**

$$\text{Norm}_j = \sqrt{\sum_{i=1}^{m} x_{ij}^2}, \qquad r_{ij} = \begin{cases} \dfrac{x_{ij}}{\text{Norm}_j} & \text{nếu } \text{Norm}_j > 0 \\ 0 & \text{nếu } \text{Norm}_j = 0 \end{cases}$$

  3. **Bước 3 – Ma trận chuẩn hóa có trọng số ($V = [v_{ij}]_{m \times n}$):**

$$v_{ij} = w_j \cdot r_{ij} \quad (\forall i = 1,\dots,m;\; j = 1,\dots,n)$$

  4. **Bước 4 – Xác định Giải pháp Lý tưởng Dương ($A^+$) và Lý tưởng Âm ($A^-$):**

$$v_j^+ = \begin{cases} \max\limits_{1 \le i \le m} v_{ij} & \text{nếu tiêu chí } j \text{ là } \texttt{Benefit} \\ \min\limits_{1 \le i \le m} v_{ij} & \text{nếu tiêu chí } j \text{ là } \texttt{Cost} \end{cases}, \qquad v_j^- = \begin{cases} \min\limits_{1 \le i \le m} v_{ij} & \text{nếu tiêu chí } j \text{ là } \texttt{Benefit} \\ \max\limits_{1 \le i \le m} v_{ij} & \text{nếu tiêu chí } j \text{ là } \texttt{Cost} \end{cases}$$

  5. **Bước 5 – Khoảng cách Euclid tới $A^+$ và $A^-$:**

$$D_i^+ = \sqrt{\sum_{j=1}^{n} \left(v_{ij} - v_j^+\right)^2}, \qquad D_i^- = \sqrt{\sum_{j=1}^{n} \left(v_{ij} - v_j^-\right)^2}$$

  6. **Bước 6 – Hệ số gần tương đối ($C_i$) và Xếp hạng:**

$$C_i = \begin{cases} \dfrac{D_i^-}{D_i^+ + D_i^-} & \text{nếu } D_i^+ + D_i^- > 0 \\ 0.5 & \text{nếu } D_i^+ + D_i^- = 0 \end{cases}, \qquad C_i \in [0, 1]$$

     Sắp xếp các nhà cung cấp theo thứ tự $C_i$ giảm dần; nhà cung cấp có $C_i$ lớn nhất đạt `Rank = 1`.
- **Xử lý trường hợp biên:**
  - **Mẫu số $\text{Norm}_j = 0$:** Khi mọi NCC có $x_{ij} = 0$ ở tiêu chí $j$, gán $r_{ij} = 0, v_{ij} = 0$ (không làm sập công thức).
  - **Mẫu số $D_i^+ + D_i^- = 0$:** Xảy ra khi tất cả NCC có điểm số giống hệt nhau trên mọi tiêu chí ($A^+ \equiv A^-$); hệ thống gán $C_i = 0.5$, đồng hạng 1 và gắn cờ cảnh báo *"Không có độ phân tán giữa các nhà cung cấp"*.
  - **Đồng hạng ($|C_a - C_b| < 10^{-9}$):** Hiển thị cùng thứ hạng theo chuẩn hàm `RANK(..., 0)` của Excel; đồng thời cung cấp cột *Tiêu chí phân thắng bại (Tie-breaker)* ưu tiên theo tiêu chí có trọng số $w_j$ lớn nhất, sau đó tới tổng điểm Scorecard 100 điểm.
  - **Sai lệch tổng trọng số:** Nếu $\left|\sum_{j=1}^n w_j - 1\right| > 10^{-6}$, chặn tính toán và yêu cầu chuẩn hóa lại vectơ trọng số.

---

### 4.3.2. `FR-CALC-08`: Phân tích Độ nhạy Trọng số & Cảnh báo Rank Reversal

- **Mã yêu cầu:** `FR-CALC-08`
- **Mô tả:** Cung cấp công cụ mô phỏng độ nhạy trọng số (What-if Sensitivity Analysis) và cơ chế phát hiện, cảnh báo hiện tượng **đảo ngược thứ hạng (Rank Reversal)** khi tập nhà cung cấp thay đổi.
- **Tác nhân:** Hội đồng đánh giá, Giảng viên/Sinh viên (Sandbox).
- **Quy tắc xử lý:**
  1. **Thanh trượt Phân tích Độ nhạy (Sensitivity Sliders):**
     - Cho phép kéo điều chỉnh trọng số $w_j$ của từng tiêu chí; khi thay đổi một $w_k$, các trọng số còn lại được tự động co giãn tỷ lệ để luôn giữ $\sum_{j=1}^n w_j = 1$ (hoặc hiển thị bộ trọng số chuẩn hóa $w'_j = w_j / \sum w$).
     - Tính lại tức thời bảng $C_i$ và thứ hạng (Latency $< 100\text{ ms}$), vẽ biểu đồ đường phản ánh sự dịch chuyển hạng của từng NCC khi trọng số tiêu chí trọng tâm biến thiên từ $0\%$ đến $100\%$.
     - Chế độ Sandbox không ghi đè trọng số chính thức đã khóa từ Bước 4.
  2. **Cảnh báo Rank Reversal (Đảo ngược thứ hạng):**
     - Do TOPSIS chuẩn hóa theo $\text{Norm}_j = \sqrt{\sum_{i=1}^m x_{ij}^2}$ và xác định $A^+, A^-$ theo $\max/\min$ của tập NCC hiện hữu, việc **thêm hoặc xóa một NCC** có thể làm thay đổi thứ tự tương đối giữa các NCC còn lại.
     - **Cơ chế phát hiện:** Mỗi lần tập NCC đầu vào thay đổi (thêm NCC mới hoặc loại NCC cũ), hệ thống tự động chạy phép so sánh thứ tự cặp giữa bảng xếp hạng trước đó ($R_{\text{prev}}$) và bảng xếp hạng hiện tại ($R_{\text{curr}}$) trên giao tập NCC chung $S_{\text{common}}$. Nếu tồn tại cặp $(a, b) \in S_{\text{common}}$ mà $(R_{\text{prev}}(a) - R_{\text{prev}}(b)) \cdot (R_{\text{curr}}(a) - R_{\text{curr}}(b)) < 0$, hệ thống bật **Cảnh báo Rank Reversal** nổi bật, chỉ rõ cặp NCC bị đảo hạng và nguyên nhân dịch chuyển $A^+ / A^-$.

---

### 4.3.3. `FR-CALC-09`: Ánh xạ Công thức Sheet `TOPSIS_Example`, Đối chiếu Đơn vị & Test Vector 4 NCC

| Bước TOPSIS | Vùng ô trong `TOPSIS_Example` | Công thức Excel gốc (`data_only=False`) | Kết quả / Diễn giải |
| :--- | :---: | :--- | :--- |
| Trọng số $w_j$ & kiểm tổng | `B5:E5`, `F5` | `0.4; 0.3; 0.2; 0.1`, `F5: =SUM(B5:E5)` | Tổng $= 1.00$ |
| Loại tiêu chí | `B6:E6` | `Benefit`, `Benefit`, `Cost`, `Benefit` | Phân biệt chiều tối ưu |
| Ma trận quyết định $X$ | `B8:E11` | Dữ liệu 4 NCC `A, B, C, D` | Hàng `8..11`, cột `B..E` |
| Chuẩn vector $\text{Norm}_j$ | `B12:E12` | `=SQRT(SUMSQ(B8:B11))` | `15.165751; 15.165751; 101.734950; 15.165751` |
| Ma trận chuẩn hóa $R$ | `B16:E19` | `=B8/B$12` | $r_{ij} = x_{ij} / \text{Norm}_j$ |
| Ma trận có trọng số $V$ | `B23:E26` | `=B16*B$5` | $v_{ij} = w_j \cdot r_{ij}$ |
| Lý tưởng dương $A^+$ | `B30:E30` | `=IF(B$6="Benefit",MAX(B23:B26),MIN(B23:B26))` | `(0.237377, 0.178033, 0.078636, 0.059344)` |
| Lý tưởng âm $A^-$ | `B31:E31` | `=IF(B$6="Benefit",MIN(B23:B26),MAX(B23:B26))` | `(0.158251, 0.118688, 0.127783, 0.039563)` |
| Khoảng cách $D_i^+$ | `B35:B38` | `=SQRT(SUMXMY2(B23:E23,$B$30:$E$30))` | Euclid tới $A^+$ |
| Khoảng cách $D_i^-$ | `C35:C38` | `=SQRT(SUMXMY2(B23:E23,$B$31:$E$31))` | Euclid tới $A^-$ |
| Độ gần $C_i$ | `D35:D38` | `=C35/(B35+C35)` | $D_i^- / (D_i^+ + D_i^-)$ |
| Xếp hạng `Rank` | `E35:E38` | `=RANK(D35,$D$35:$D$38,0)` | `2, 1, 3, 4` |
| NCC tốt nhất | `B40` | `=INDEX(A35:A38,MATCH(1,E35:E38,0))` | `Supplier B` |

> **Ghi chú đối chiếu đơn vị giá (PDF vs Excel thực tế):**
> Tại trang 24 của `Group 16 - Midterm.pdf` (Mục 3.2.3), phần lời văn mô tả cột Giá là **`Price (thousand VND per unit)`**, trong khi **Hình 5 của chính PDF** và **Sheet 3 `TOPSIS_Example` (ô `A2`, `D4`)** đều ghi rõ **`Price (million VND)`** với giá trị `[50, 65, 45, 40]`. Do chuẩn hóa vector của TOPSIS khử hoàn toàn tỷ lệ đơn vị ($r_{ij}$ bất biến với phép nhân hằng số dương trên cột $j$), thứ hạng và $C_i$ không bị ảnh hưởng; tuy nhiên hệ thống phần mềm hỗ trợ trường cấu hình đơn vị tiền tệ (`million VND`, `thousand VND/unit`, `USD`, v.v.) và mặc định nhãn `Price (million VND)` khi nạp dữ liệu mẫu `TOPSIS_Example`.

#### Bộ Test Vector Chuẩn 4 Nhà cung cấp A–D (`TOPSIS_Example`)

- **Đầu vào:** Trọng số $W = [0.40,\; 0.30,\; 0.20,\; 0.10]$; Loại = `[Benefit, Benefit, Cost, Benefit]`.
  - `Supplier A`: `[8, 7, 50, 8]`
  - `Supplier B`: `[9, 9, 65, 7]`
  - `Supplier C`: `[7, 8, 45, 6]`
  - `Supplier D`: `[6, 6, 40, 9]`
- **Chuẩn cột ($\text{Norm}_j$):** Quality `15.165751`, Delivery `15.165751`, Price `101.734950`, Service `15.165751`.
- **Kết quả đầu ra kỳ vọng:**

| Nhà cung cấp | $v_{i1}$ (Quality) | $v_{i2}$ (Delivery) | $v_{i3}$ (Price) | $v_{i4}$ (Service) | $D_i^+$ | $D_i^-$ | $C_i$ (chính xác / 4 lẻ) | Rank |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Supplier A** | `0.211002` | `0.138470` | `0.098295` | `0.052750` | `0.051873` | `0.064941` | `0.555936` (**`0.5559`**) | **2** |
| **Supplier B** | `0.237377` | `0.178033` | `0.127783` | `0.046157` | `0.050886` | `0.099127` | `0.660789` (**`0.6608`**) | **1** |
| **Supplier C** | `0.184627` | `0.158251` | `0.088465` | `0.039563` | `0.060513` | `0.061699` | `0.504852` (**`0.5049`**) | **3** |
| **Supplier D** | `0.158251` | `0.118688` | `0.078636` | `0.059344` | `0.098907` | `0.052979` | `0.348807` (**`0.3488`**) | **4** |
| *$A^+$ / $A^-$* | *`0.237377` / `0.158251`* | *`0.178033` / `0.118688`* | *`0.078636` / `0.127783`* | *`0.059344` / `0.039563`* | — | — | **Best:** `Supplier B` | — |

---

## 4.4. Mô-đun Đánh giá Hiệu quả Tương đối DEA (`FR-CALC-10` – `FR-CALC-11`)

Mô-đun DEA (*Data Envelopment Analysis*) thực hiện **đánh giá bổ trợ ở Bước 6 và kiểm toán hiệu quả định kỳ** (Mục 3.3 & 4.4 PDF), sử dụng Quy hoạch tuyến tính (Linear Programming – LP) trên tập $n$ nhà cung cấp (mỗi nhà cung cấp là một Đơn vị Ra quyết định – `DMU`) với $m$ biến đầu vào ($x_{ij} > 0$) và $s$ biến đầu ra ($y_{rj} > 0$).

### 4.4.1. `FR-CALC-10`: Bộ Giải LP cho Mô hình CCR (CRS) và BCC (VRS)

- **Mã yêu cầu:** `FR-CALC-10`
- **Mô tả:** Giải bài toán Quy hoạch tuyến tính đối với từng $\text{DMU}_o$ ($o = 1, \dots, n$) theo mô hình **CCR** (Charnes, Cooper & Rhodes, 1978 – Hiệu quả không đổi theo quy mô, *Constant Returns to Scale – CRS*) hoặc **BCC** (Banker, Charnes & Cooper, 1984 – Hiệu quả biến đổi theo quy mô, *Variable Returns to Scale – VRS*), hỗ trợ cả **định hướng đầu vào (Input-oriented)** và **định hướng đầu ra (Output-oriented)**.
- **Tác nhân:** Chuyên viên Mua hàng / QA, Trưởng phòng Mua hàng, Giảng viên/Sinh viên (Sandbox).
- **Tiền điều kiện:**
  - Tập DMU thuộc cùng nhóm ngành hàng tương đồng để đảm bảo tính so sánh được (comparability).
  - Các chỉ tiêu đầu vào $x_{ij} > 0$ và đầu ra $y_{rj} > 0$ được thu thập đồng bộ trong cùng kỳ báo cáo và chuẩn hóa đơn vị đo.
- **Công thức toán học:**
  1. **Dạng phân thức gốc (Input-oriented CCR – Charnes, Cooper & Rhodes, 1978):**

$$\max \; \theta_o = \frac{\sum_{r=1}^{s} u_r y_{ro}}{\sum_{i=1}^{m} v_i x_{io}} \quad \text{s.t.} \quad \frac{\sum_{r=1}^{s} u_r y_{rj}}{\sum_{i=1}^{m} v_i x_{ij}} \le 1 \; (j = 1, \dots, n), \quad u_r, v_i \ge 0$$

  2. **Bài toán LP bao (Envelopment Form) – Định hướng Đầu vào (Input-oriented):**
     Tìm điểm hiệu quả hướng tâm $\theta^*$ (mức co giảm tỷ lệ tối đa của các đầu vào trong khi giữ nguyên mức đầu ra hiện tại):

$$\min \; \theta \quad \text{s.t.} \quad \sum_{j=1}^{n} \lambda_j x_{ij} + s_i^- = \theta x_{io} \; (i = 1, \dots, m), \quad \sum_{j=1}^{n} \lambda_j y_{rj} - s_r^+ = y_{ro} \; (r = 1, \dots, s)$$

$$\lambda_j \ge 0 \; (\forall j = 1, \dots, n), \quad s_i^- \ge 0, \quad s_r^+ \ge 0, \quad 0 < \theta^* \le 1$$

  3. **Bài toán LP bao – Định hướng Đầu ra (Output-oriented):**
     Tìm hệ số mở rộng tối đa $\phi^*$ cho các đầu ra trong khi giữ nguyên đầu vào hiện tại:

$$\max \; \phi \quad \text{s.t.} \quad \sum_{j=1}^{n} \lambda_j x_{ij} + s_i^- = x_{io} \; (i = 1, \dots, m), \quad \sum_{j=1}^{n} \lambda_j y_{rj} - s_r^+ = \phi y_{ro} \; (r = 1, \dots, s)$$

$$\lambda_j \ge 0 \; (\forall j = 1, \dots, n), \quad s_i^- \ge 0, \quad s_r^+ \ge 0, \quad \theta_o^{\text{out}} = \frac{1}{\phi^*} \in (0, 1]$$

  4. **Chuyển đổi giữa CCR (CRS) và BCC (VRS):**
     - **CCR (CRS):** Không có ràng buộc tổng $\lambda_j$.
     - **BCC (VRS):** Bổ sung ràng buộc lồi (*convexity constraint*):

$$\sum_{j=1}^{n} \lambda_j = 1$$

     - Khi người dùng chạy đồng thời cả hai mô hình, hệ thống tính thêm **Hiệu quả quy mô (*Scale Efficiency*)**: $SE_o = \frac{\theta_{o,\text{CCR}}^*}{\theta_{o,\text{BCC}}^*}$.
  5. **Giải LP 2 pha (Two-phase DEA) để trích xuất chính xác phần dư (Slacks):**
     - *Pha 1:* Giải bài toán LP chính tìm $\theta^*$ (hoặc $\phi^*$).
     - *Pha 2:* Cố định $\theta = \theta^*$ (hoặc $\phi = \phi^*$), giải bài toán tối đa hóa tổng phần dư:

$$\max \; \sum_{i=1}^{m} s_i^- + \sum_{r=1}^{s} s_r^+$$

     - $\text{DMU}_o$ đạt **hiệu quả Pareto-Koopmans (hiệu quả mạnh)** khi và chỉ khi $\theta^* = 1$ (hoặc $\phi^* = 1$) **và** mọi $s_i^{-*} = 0,\; s_r^{+*} = 0$. Nếu $\theta^* = 1$ nhưng tồn tại phần dư $> 0$, gắn nhãn **Hiệu quả yếu (*Weakly Efficient*)**.
- **Cấu hình biến mặc định (Bảng 9 PDF) & Khả năng mở rộng (Bảng 8 PDF):**

| Vai trò | Biến mặc định (Bảng 9 PDF) | Đơn vị đo | Chiều tối ưu | Biến mở rộng tùy chọn (Bảng 8 PDF) |
| :--- | :--- | :---: | :---: | :--- |
| **Input 1 ($x_1$)** | Giá mua (*Purchase price*) | `VND / đơn vị chuẩn hóa` | Càng thấp càng tốt | Thời gian giao hàng (*Lead time*), Tỷ lệ lỗi (PPM), Điểm rủi ro |
| **Input 2 ($x_2$)** | Chi phí Logistics (*Logistics cost*) | `VND / đơn vị chuẩn hóa` | Càng thấp càng tốt | — |
| **Output 1 ($y_1$)** | Tỷ lệ lô hàng đạt chuẩn (*Product acceptance rate*) | `%` | Càng cao càng tốt | Điểm chất lượng, Điểm dịch vụ, Điểm bền vững |
| **Output 2 ($y_2$)** | Tỷ lệ giao hàng đúng hạn & đủ lượng (*OTIF rate*) | `%` | Càng cao càng tốt | — |

- **Trích xuất đầu ra cho từng DMU:**
  - Điểm hiệu quả kỹ thuật $\theta^*$ (CCR / BCC).
  - **Tập Peer tham chiếu (Reference Set):** $E_o = \{ \text{DMU}_j \mid \lambda_j^* > 10^{-6} \}$ kèm trọng số $\lambda_j^*$.
  - **Phần dư (*Slacks*):** $s_i^{-*}$ (lượng đầu vào dư thừa cần cắt giảm thêm) và $s_r^{+*}$ (lượng đầu ra thiếu hụt cần tăng thêm).
  - **Mục tiêu cải thiện (*Projection Targets*):**
    - Định hướng đầu vào: $\hat{x}_{io} = \theta^* x_{io} - s_i^{-*}$, $\quad \hat{y}_{ro} = y_{ro} + s_r^{+*}$.
    - Định hướng đầu ra: $\hat{x}_{io} = x_{io} - s_i^{-*}$, $\quad \hat{y}_{ro} = \phi^* y_{ro} + s_r^{+*}$.
  - *Lưu ý diễn giải (Mục 3.3.4 PDF):* Điểm $\theta^* = 0.85$ ở định hướng đầu vào hàm ý tiềm năng giảm tỷ lệ đầu vào khoảng $15\%$ theo mô hình để giữ nguyên đầu ra, dùng làm tham chiếu đàm phán và phát triển nhà cung cấp (không phải cam kết tiết kiệm tài chính tự động).

---

### 4.4.2. `FR-CALC-11`: Quy tắc Cảnh báo Cỡ mẫu & Kiểm soát Chất lượng Dữ liệu DEA

- **Mã yêu cầu:** `FR-CALC-11`
- **Mô tả:** Kiểm tra quy tắc kinh nghiệm về số lượng DMU tối thiểu so với số biến đầu vào/đầu ra (Cooper, Seiford & Tone, 2007) và xử lý ngoại lệ dữ liệu đầu vào cho DEA.
- **Quy tắc cảnh báo cỡ mẫu (`BR-CALC-03`):**
  Hệ thống tính ngưỡng tối thiểu khuyến nghị:

$$n_{\min} = \max\{m \times s,\; 3(m + s)\}$$

  - Với cấu hình mặc định $m = 2$ đầu vào và $s = 2$ đầu ra:

$$n_{\min} = \max\{2 \times 2,\; 3(2 + 2)\} = \max\{4,\; 12\} = 12 \text{ DMU}$$

  - **Nếu $n < n_{\min}$** (ví dụ $n < 12$ ở mô hình $2 \times 2$):
    - Hệ thống hiển thị **Cảnh báo suy giảm khả năng phân biệt (*Low Discriminatory Power Warning*)**: *"Số lượng nhà cung cấp hiện tại ($n$) nhỏ hơn ngưỡng khuyến nghị ($n_{\min} = 12$). Mô hình DEA có thể xếp quá nhiều nhà cung cấp đạt hiệu quả $\theta^* = 1$."*
    - **Không chặn cứng** ở chế độ Sandbox/Học thuật (giảng viên và sinh viên vẫn chạy được mô phỏng trên tập nhỏ); ở quy trình doanh nghiệp chính thức, hiển thị nhãn khuyến cáo không dùng DEA làm tiêu chí quyết định duy nhất.
- **Trường hợp biên & Ngoại lệ:**
  - Nếu tồn tại $x_{ij} \le 0$ hoặc $y_{rj} \le 0$: chặn giải LP và yêu cầu dữ liệu dương chặt (hoặc áp dụng phép dịch tịnh tiến cho mô hình BCC nếu được cấu hình), vì tiêu chuẩn DEA yêu cầu biến dương.
  - Nếu có giá trị ngoại lai (outlier) chênh lệch $> 3\sigma$ so với trung vị nhóm: đánh dấu cảnh báo *Sensitivity to Outliers* bên cạnh kết quả DMU đó vì đường biên hiệu quả DEA rất nhạy cảm với nhiễu đo lường.

---

## 4.5. Đặc tả Xuất/Nhập Workbook Excel `.xlsx` (`FR-CALC-12`)

- **Mã yêu cầu:** `FR-CALC-12`
- **Mô tả:** Cho phép nhập (Import) dữ liệu từ tệp `.xlsx` có cấu trúc tương thích với `G16 - Purchasing management.xlsx` và xuất (Export) lại tệp `.xlsx` chứa đầy đủ công thức sống (live Excel formulas), định dạng trực quan và báo cáo tổng hợp đánh giá.
- **Tác nhân:** Chuyên viên Mua hàng, Trưởng phòng Mua hàng, Giảng viên, Sinh viên.
- **Luồng Nhập (Import `.xlsx`):**
  1. Kiểm tra định dạng tệp (`.xlsx`, dung lượng tối đa quy định ở Phi chức năng) và kiểm tra sự tồn tại của 1 trong 3 hoặc cả 3 sheet chuẩn: `AHP_CR`, `SubCriteria_Weights`, `TOPSIS_Example`.
  2. Đọc giá trị ô đầu vào (theo tọa độ chuẩn của từng sheet đã ánh xạ ở các mục `4.1.4`, `4.2.1`, `4.3.3`):
     - `AHP_CR`: Đọc nhãn tiêu chí `A6:A11` và tam giác trên `C6:G6`, `D7:G7`, `E8:G8`, `F9:G9`, `G10`.
     - `SubCriteria_Weights`: Đọc công tắc `B3`, trọng số đề xuất `B6:B11`, tên 14 tiêu chí `B16:B29`, điểm biểu mẫu `F16:F29` và tỷ lệ cục bộ `C16:C29`.
     - `TOPSIS_Example`: Đọc tên tiêu chí `B4:E4`, trọng số `B5:E5`, loại tiêu chí `B6:E6`, tên NCC và ma trận `A8:E11` (hỗ trợ mở rộng động số hàng $m$ và số cột $n$).
  3. Chạy xác thực toán học (giá trị $> 0$, $a_{ij} \in [1/9, 9]$, $\sum w_j = 1$, `Benefit`/`Cost` hợp lệ). Nếu lỗi, trả danh sách tọa độ ô vi phạm chính xác (ví dụ: `AHP_CR!D7: Giá trị phải thuộc [1/9, 9]`).
  4. Tự động tính lại trên Engine của hệ thống (không phụ thuộc vào giá trị cached của file Excel) và đối chiếu nếu có sai lệch.
- **Luồng Xuất (Export `.xlsx`):**
  1. Tạo workbook mới tái lập nguyên vẹn 3 sheet chuẩn với **công thức Excel động** (không dán cứng giá trị chết), đúng tọa độ và hàm tương thích Excel/LibreOffice:
     - `AHP_CR`: Công thức `=1/...`, `=SUM(...)`, `=B6/B$12`, `=AVERAGE(...)`, `=I16/H16`, `=INDEX(E25:E34,MATCH(B25,D25:D34,0))`, `=IF(B29<0.1,...)`.
     - `SubCriteria_Weights`: Công thức liên kết chéo `=AHP_CR!H16`, `=CHOOSE($B$3,B6,C6)`, `=INDEX(...MATCH(...))`, `=SUMIF(...)`.
     - `TOPSIS_Example`: Công thức `=SQRT(SUMSQ(...))`, `=IF(B$6="Benefit",MAX(...),MIN(...))`, `=SQRT(SUMXMY2(...))`, `=RANK(...,0)`, `=INDEX(...MATCH(1,...,0))`.
  2. Áp dụng quy ước màu sắc chuẩn của bảng tính gốc: chữ xanh dương trên nền vàng nhạt cho các ô người dùng có thể sửa (*input*), chữ đen cho công thức (*formula*), chữ xanh lá cho ô liên kết từ sheet khác (*cross-sheet link*).
  3. Bổ sung 2 sheet báo cáo mở rộng (nếu phiên đánh giá có dữ liệu):
     - `Scorecard_Report`: Thông tin chung, kết quả 4 điều kiện Pass/Fail, bảng chấm điểm 14 tiêu chí thang 1–5, tổng điểm `/100`, khoảng hụt theo nhóm và xếp hạng A/B/C/D.
     - `DEA_Benchmark`: Dữ liệu đầu vào/đầu ra của các DMU, kết quả $\theta^*$ (CCR/BCC), tập Peer $\lambda_j^* > 0$, slacks, mục tiêu cải thiện và ghi chú ngưỡng cỡ mẫu $n_{\min}$.
- **Tiêu chí nghiệm thu:** Tệp `.xlsx` xuất ra khi mở bằng Microsoft Excel / `openpyxl` phải tính ra đúng giá trị khớp 100% với Engine web (sai số $< 10^{-9}$) và không có bất kỳ lỗi công thức nào (`#DIV/0!`, `#VALUE!`, `#REF!`, `#N/A`).

---


# Chương 5: Kiến trúc Hệ thống, Thiết kế CSDL (ERD) & Đặc tả API

## 5.1. Kiến trúc Công nghệ Đề xuất (Technology Stack)

Hệ thống được thiết kế theo mô hình **Web Application hiện đại tách biệt tầng giao diện và tầng xử lý nghiệp vụ – toán học (Decoupled Client–Server Architecture)** nhằm đáp ứng đồng thời hai trụ cột: (1) *Hệ thống Hỗ trợ Ra quyết định (DSS) đánh giá nhà cung cấp theo Quy trình 8 bước* cho doanh nghiệp và (2) *Cổng Học liệu & Phòng Thí nghiệm Mô phỏng (Academic Knowledge Hub & Simulation Lab)* cho giảng viên và sinh viên học phần *Purchasing Management*.

| Tầng kiến trúc | Công nghệ lựa chọn | Lý do lựa chọn & Vai trò kỹ thuật |
| :--- | :--- | :--- |
| **Frontend (Client SPA/SSR)** | **Next.js 15 (React 19) + TypeScript** | Hỗ trợ SSR cho trang Cổng Học liệu (SEO/tốc độ tải nhanh) và CSR tương tác mượt mà cho ma trận AHP, thanh trượt độ nhạy TOPSIS và Sandbox. TypeScript đảm bảo an toàn kiểu dữ liệu cho cấu trúc ma trận và kết quả tính toán. |
| **UI & Styling** | **Tailwind CSS + shadcn/ui** | Xây dựng giao diện nhất quán, hỗ trợ Responsive trên Desktop ($\ge 1280\text{px}$) và Tablet ($\ge 768\text{px}$), tích hợp các component truy cập chuẩn (Stepper 8 bước, Data Grid, Dialog xác nhận, Switch công tắc). |
| **Biểu đồ & Toán học UI** | **Apache ECharts / Recharts + KaTeX** | ECharts/Recharts vẽ Radar Chart 6 nhóm tiêu chí, biểu đồ khoảng cách $D^+/D^-$, đồng hồ đo $CR$ (Gauge), đường biên hiệu quả DEA và phân bố Hạng A/B/C/D. KaTeX kết xuất công thức LaTeX ($\lambda_{\max}, CI, CR, A^+, A^-, \theta^*$) nhanh tại trình duyệt. |
| **Quản lý Trạng thái & Form** | **TanStack Query + React Hook Form + Zod** | Quản lý cache API, đồng bộ trạng thái tức thì khi kéo thanh trượt độ nhạy, kiểm tra hợp lệ đầu vào (thang Saaty $1\text{–}9$, điểm $1\text{–}5$) ngay tại client. |
| **Backend API & Math Engine** | **FastAPI (Python 3.12+)** | Hiệu năng cao (ASGI/Uvicorn), tài liệu OpenAPI/Swagger tự động, và **hệ sinh thái toán học/Excel bản địa**: `NumPy` xử lý đại số tuyến tính (AHP, TOPSIS), `SciPy` (`scipy.optimize.linprog` / `PuLP`) giải bài toán Quy hoạch tuyến tính (LP) cho DEA CCR/BCC, và `openpyxl` đọc/ghi tệp `.xlsx` bảo toàn công thức. |
| **Cơ sở dữ liệu (Database)** | **PostgreSQL 16** | Hệ quản trị CSDL quan hệ chuẩn ACID cho dữ liệu giao dịch, phê duyệt 3 cấp AVL và Audit Trail bất biến; hỗ trợ `NUMERIC(18,8)` tránh sai số dấu phẩy động và `JSONB` lưu linh hoạt bộ mẫu tiêu chí đa ngành. |
| **Bộ nhớ đệm & Tác vụ nền** | **Redis (tùy chọn mở rộng)** | Lưu phiên đăng nhập, giới hạn tốc độ (Rate Limiting) và bộ nhớ đệm cho các phiên mô phỏng TOPSIS/DEA cỡ lớn. |
| **Lưu trữ Tệp & Xuất Báo cáo** | **MinIO / S3 + WeasyPrint** | Lưu trữ hồ sơ minh chứng Bước 5 (giấy phép kinh doanh, ISO 9001, ATTP, báo cáo tài chính, biên bản audit) và xuất báo cáo đánh giá PDF chuẩn A4 bên cạnh tệp `.xlsx`. |

## 5.2. Sơ đồ Kiến trúc Tổng thể Hệ thống

**Hình 5.1: Sơ đồ Kiến trúc Tổng thể Hệ thống Web DSS & Academic Lab**

```mermaid
flowchart TB
    subgraph ClientLayer["Tầng Người dùng & Trình duyệt (Next.js + TypeScript)"]
        UI_Portal["Cổng Học liệu & So sánh Mô hình (Scopus / Từ điển)"]
        UI_DSS["Giao diện Quy trình 8 Bước & AVL Dashboard"]
        UI_Lab["Phòng Thí nghiệm AHP / TOPSIS / DEA & 1-Click Demo"]
        UI_Viz["Bộ kết xuất Biểu đồ (ECharts) & Công thức (KaTeX)"]
    end

    subgraph GatewayLayer["Tầng Cổng API & Bảo mật"]
        Auth["Xác thực JWT / OAuth2 & Kiểm soát RBAC (7 vai trò)"]
        Router["FastAPI RESTful API Router (/api/v1)"]
    end

    subgraph ServiceLayer["Tầng Nghiệp vụ & Bộ Máy Tính Toán (Python 3.12)"]
        Svc_Workflow["Dịch vụ Quy trình 8 Bước, Gatekeeper & CAPA"]
        Svc_AHP["Mô-đun AHP (NumPy: Trung bình nhân, WSV, CV, CR)"]
        Svc_Weights["Mô-đun Trọng số 14 Tiêu chí & Scorecard 100 điểm"]
        Svc_TOPSIS["Mô-đun TOPSIS (Chuẩn hóa Vector, A+/A-, Rank Reversal)"]
        Svc_DEA["Mô-đun DEA LP Solver (SciPy/PuLP: CCR/BCC, Slack, Peer)"]
        Svc_Excel["Bộ đọc/ghi Excel (.xlsx via openpyxl) & Xuất PDF"]
    end

    subgraph DataLayer["Tầng Lưu trữ Bền vững"]
        DB[("PostgreSQL 16 (Dữ liệu nghiệp vụ, AVL, Audit Trail)")]
        ObjStore[("Object Storage S3/MinIO (Hồ sơ minh chứng, File xuất)")]
    end

    UI_Portal --> Router
    UI_DSS --> Router
    UI_Lab --> Router
    UI_Viz -.-> UI_Portal
    UI_Viz -.-> UI_Lab

    Router --> Auth
    Auth --> Svc_Workflow
    Auth --> Svc_AHP
    Auth --> Svc_Weights
    Auth --> Svc_TOPSIS
    Auth --> Svc_DEA
    Auth --> Svc_Excel

    Svc_AHP --> Svc_Weights
    Svc_Weights --> Svc_Workflow
    Svc_TOPSIS --> Svc_Workflow
    Svc_DEA --> Svc_Workflow

    Svc_Workflow --> DB
    Svc_AHP --> DB
    Svc_Weights --> DB
    Svc_TOPSIS --> DB
    Svc_DEA --> DB
    Svc_Excel --> DB
    Svc_Excel --> ObjStore
    Svc_Workflow --> ObjStore
```

## 5.3. Thiết kế Cơ sở dữ liệu Quan hệ (ERD)

### 5.3.1. Sơ đồ Thực thể – Liên kết (`erDiagram`)

**Hình 5.2: Sơ đồ Thực thể – Liên kết Cơ sở dữ liệu (ERD)**

```mermaid
erDiagram
    ROLES ||--o{ USERS : "gán vai trò"
    USERS ||--o{ EVALUATION_CYCLES : "tạo kỳ đánh giá"
    CRITERIA_TEMPLATES ||--o{ EVALUATION_CYCLES : "áp dụng mẫu"
    CRITERIA_TEMPLATES ||--|{ CRITERIA_GROUPS : "gồm 6 nhóm"
    CRITERIA_GROUPS ||--|{ SUB_CRITERIA : "gồm 14 tiêu chí"

    EVALUATION_CYCLES ||--|{ EVALUATION_COMMITTEES : "thành lập hội đồng"
    EVALUATION_COMMITTEES ||--|{ COMMITTEE_MEMBERS : "có >= 3 thành viên"
    USERS ||--o{ COMMITTEE_MEMBERS : "tham gia"

    EVALUATION_CYCLES ||--o{ SUPPLIER_EVALUATIONS : "đánh giá trong kỳ"
    SUPPLIERS ||--o{ SUPPLIER_EVALUATIONS : "được đánh giá"
    SUPPLIER_EVALUATIONS ||--|| MANDATORY_SCREENINGS : "sàng lọc Bước 3"
    SUPPLIER_EVALUATIONS ||--o{ SUPPLIER_EVIDENCES : "đính kèm Bước 5"

    EVALUATION_CYCLES ||--o| AHP_SESSIONS : "phiên AHP Bước 4"
    AHP_SESSIONS ||--|{ AHP_EXPERT_MATRICES : "ma trận chuyên gia"
    USERS ||--o{ AHP_EXPERT_MATRICES : "chấm cặp"
    AHP_SESSIONS ||--|| WEIGHT_CONFIGURATIONS : "công tắc B3 (1 vs 2)"
    WEIGHT_CONFIGURATIONS ||--|{ SUB_CRITERIA_WEIGHTS : "trọng số 14 tiêu chí"
    SUB_CRITERIA ||--o{ SUB_CRITERIA_WEIGHTS : "tham chiếu"

    SUPPLIER_EVALUATIONS ||--o| SCORECARDS : "phiếu 100 điểm Bước 6"
    SCORECARDS ||--|{ SCORECARD_ITEMS : "điểm 14 tiêu chí"
    SUB_CRITERIA ||--o{ SCORECARD_ITEMS : "chấm theo"

    EVALUATION_CYCLES ||--o{ TOPSIS_RUNS : "phiên TOPSIS Bước 6"
    TOPSIS_RUNS ||--|{ TOPSIS_ITEMS : "kết quả Ci và Rank"
    SUPPLIERS ||--o{ TOPSIS_ITEMS : "xếp hạng"

    EVALUATION_CYCLES ||--o{ DEA_RUNS : "phiên DEA định kỳ"
    DEA_RUNS ||--|{ DEA_ITEMS : "hiệu quả theta và Peer"
    SUPPLIERS ||--o{ DEA_ITEMS : "DMU"

    SCORECARDS ||--|{ APPROVAL_WORKFLOWS : "phê duyệt 3 cấp Bước 7"
    USERS ||--o{ APPROVAL_WORKFLOWS : "ký duyệt"
    SUPPLIER_EVALUATIONS ||--o| APPROVED_VENDOR_LIST : "cập nhật AVL"
    SUPPLIER_EVALUATIONS ||--o{ CAPA_PLANS : "CAPA bắt buộc Hạng C"
    SUPPLIER_EVALUATIONS ||--o{ MONITORING_LOGS : "giám sát Bước 8"
    USERS ||--o{ AUDIT_LOGS : "ghi vết bất biến"
```

### 5.3.2. Đặc tả Chi tiết Bảng & Trường dữ liệu (Data Dictionary)

Để đảm bảo toàn vẹn dữ liệu và truy vết lịch sử, tất cả bảng đều có cột `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ` và khóa chính kiểu `UUID` (trừ bảng tra cứu tĩnh).

#### Nhóm 1: Người dùng, Vai trò & Hội đồng (Bước 2)

1. **`roles` & `users`**:

| Bảng | Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `roles` | `id` | `SMALLSERIAL` | `PK` | Mã vai trò (`1..7`) |
| `roles` | `code` | `VARCHAR(30)` | `UNIQUE, NOT NULL` | `LECTURER_ADMIN`, `STUDENT_SANDBOX`, `HEAD_PURCHASING`, `PURCHASING_LEGAL`, `COMMITTEE_MEMBER`, `DIRECTOR`, `SUPPLIER` |
| `roles` | `name_vi` | `VARCHAR(100)` | `NOT NULL` | Tên vai trò hiển thị tiếng Việt |
| `users` | `id` | `UUID` | `PK` | Định danh người dùng |
| `users` | `email` | `VARCHAR(150)` | `UNIQUE, NOT NULL` | Email đăng nhập |
| `users` | `full_name` | `VARCHAR(150)` | `NOT NULL` | Họ và tên đầy đủ |
| `users` | `department` | `VARCHAR(50)` | `NOT NULL` | Phòng ban (`Purchasing`, `QA`, `Planning`, `Engineering`, `Finance`, `Legal`, `Board`, `Academic`, `External`) |
| `users` | `role_id` | `SMALLINT` | `FK -> roles(id)` | Vai trò chính trên hệ thống |
| `users` | `password_hash` | `TEXT` | `NOT NULL` | Mật khẩu băm (Argon2id/bcrypt) |
| `users` | `is_active` | `BOOLEAN` | `DEFAULT TRUE` | Trạng thái hoạt động |

2. **`evaluation_committees` & `committee_members`**:

| Bảng | Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `evaluation_committees` | `id` | `UUID` | `PK` | Mã hội đồng đánh giá |
| `evaluation_committees` | `cycle_id` | `UUID` | `FK -> evaluation_cycles(id), UNIQUE` | Gắn với 1 kỳ đánh giá |
| `evaluation_committees` | `decision_code` | `VARCHAR(50)` | `NOT NULL` | Số quyết định thành lập hội đồng |
| `evaluation_committees` | `created_by` | `UUID` | `FK -> users(id)` | Trưởng phòng Mua hàng phê duyệt thành lập |
| `evaluation_committees` | `is_valid_quorum` | `BOOLEAN` | `NOT NULL` | Tự động kiểm tra tổng thành viên $\ge 3$ |
| `committee_members` | `id` | `UUID` | `PK` | Định danh thành viên trong hội đồng |
| `committee_members` | `committee_id` | `UUID` | `FK -> evaluation_committees(id)` | Tham chiếu hội đồng |
| `committee_members` | `user_id` | `UUID` | `FK -> users(id)` | Người tham gia |
| `committee_members` | `dept_role` | `VARCHAR(40)` | `NOT NULL` | Đại diện phòng ban (`PURCHASING`, `QA`, `PLANNING`, `ENGINEERING`, `FINANCE`) |
| `committee_members` | `voting_weight` | `NUMERIC(5,4)` | `DEFAULT 1.0000` | Trọng số chuyên gia (dùng cho tổng hợp AHP nếu cần) |

#### Nhóm 2: Kỳ đánh giá, Bộ mẫu Tiêu chí đa ngành & Nhà cung cấp (Bước 1, 3, 5)

3. **`criteria_templates`, `criteria_groups` & `sub_criteria`**:

| Bảng | Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `criteria_templates` | `id` | `UUID` | `PK` | Mã bộ mẫu tiêu chí |
| `criteria_templates` | `code` | `VARCHAR(40)` | `UNIQUE, NOT NULL` | VD: `GENERAL_STANDARD`, `COFFEE_ROASTERY`, `CUSTOM_xxx` |
| `criteria_templates` | `name` | `VARCHAR(150)` | `NOT NULL` | Tên bộ mẫu (VD: *Bộ tiêu chí Chuẩn chung*, *Ngành Quán Cà phê / Xưởng rang xay*) |
| `criteria_templates` | `industry` | `VARCHAR(100)` | `NOT NULL` | Ngành áp dụng |
| `criteria_templates` | `is_system_preset` | `BOOLEAN` | `DEFAULT FALSE` | Mẫu chuẩn khóa khung hay mẫu doanh nghiệp tự tạo |
| `criteria_groups` | `id` | `UUID` | `PK` | Mã nhóm tiêu chí |
| `criteria_groups` | `template_id` | `UUID` | `FK -> criteria_templates(id)` | Thuộc bộ mẫu nào |
| `criteria_groups` | `code` | `VARCHAR(10)` | `NOT NULL` | `C1`..`C6` |
| `criteria_groups` | `name` | `VARCHAR(120)` | `NOT NULL` | Quality, Delivery, Price & Cost, Service & Support, Capability & Financial, Sustainability & Risk |
| `criteria_groups` | `proposed_weight` | `NUMERIC(6,4)` | `NOT NULL` | Trọng số đề xuất (`0.3000, 0.2000, 0.2000, 0.1000, 0.1000, 0.1000`) |
| `criteria_groups` | `display_order` | `SMALLINT` | `NOT NULL` | Thứ tự hiển thị `1..6` |
| `sub_criteria` | `id` | `UUID` | `PK` | Mã tiêu chí phụ |
| `sub_criteria` | `group_id` | `UUID` | `FK -> criteria_groups(id)` | Thuộc nhóm nào (`C1..C6`) |
| `sub_criteria` | `code` | `VARCHAR(15)` | `NOT NULL` | `SC1_1`..`SC6_2` |
| `sub_criteria` | `name` | `VARCHAR(250)` | `NOT NULL` | Tên tiêu chí phụ (14 tiêu chí) |
| `sub_criteria` | `default_points` | `NUMERIC(5,2)` | `NOT NULL` | Điểm đề xuất (`15, 8, 7, 12, 8, 10, 5, 5, 5, 5, 5, 5, 6, 4`) |
| `sub_criteria` | `data_source` | `VARCHAR(150)` | `NOT NULL` | Nguồn dữ liệu minh chứng (VD: `QA records`, `Order data`, `Comparative quotes`) |
| `sub_criteria` | `rubric_json` | `JSONB` | `NOT NULL` | Mô tả thang điểm `1..5` phục vụ tooltip chấm điểm |

4. **`evaluation_cycles`, `suppliers`, `supplier_evaluations`, `mandatory_screenings` & `supplier_evidences`**:

| Bảng | Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `evaluation_cycles` | `id` | `UUID` | `PK` | Mã kỳ đánh giá |
| `evaluation_cycles` | `title` | `VARCHAR(200)` | `NOT NULL` | Tên kỳ (VD: *Đánh giá NCC Cà phê Quý 4/2026*) |
| `evaluation_cycles` | `eval_type` | `VARCHAR(20)` | `NOT NULL` | `FIRST_TIME` (Lần đầu) / `PERIODIC` (Định kỳ) / `SANDBOX` (Mô phỏng học tập) |
| `evaluation_cycles` | `template_id` | `UUID` | `FK -> criteria_templates(id)` | Bộ mẫu tiêu chí áp dụng |
| `evaluation_cycles` | `status` | `VARCHAR(30)` | `NOT NULL` | `DRAFT`, `STEP1_CLASSIFIED`, `STEP2_COMMITTEE`, `STEP3_SCREENING`, `STEP4_AHP_LOCKED`, `STEP5_DATA_COLLECT`, `STEP6_SCORED`, `STEP7_APPROVED`, `STEP8_MONITORING` |
| `suppliers` | `id` | `UUID` | `PK` | Mã định danh nhà cung cấp |
| `suppliers` | `supplier_code` | `VARCHAR(40)` | `UNIQUE, NOT NULL` | Mã NCC nội bộ (VD: `SUP-ROAST-X`) |
| `suppliers` | `name` | `VARCHAR(200)` | `NOT NULL` | Tên doanh nghiệp / xưởng cung ứng |
| `suppliers` | `tax_code` | `VARCHAR(30)` | `NULL` | Mã số thuế / pháp nhân |
| `suppliers` | `item_category` | `VARCHAR(150)` | `NOT NULL` | Nhóm mặt hàng cung cấp (VD: *Roasted coffee beans*) |
| `suppliers` | `is_demo_sample` | `BOOLEAN` | `DEFAULT FALSE` | Cờ phân biệt dữ liệu mẫu Sandbox (*Roastery X*, *Supplier A–D*) |
| `supplier_evaluations` | `id` | `UUID` | `PK` | Hồ sơ đánh giá 1 NCC trong 1 kỳ |
| `supplier_evaluations` | `cycle_id` | `UUID` | `FK -> evaluation_cycles(id)` | Kỳ đánh giá |
| `supplier_evaluations` | `supplier_id` | `UUID` | `FK -> suppliers(id)` | Nhà cung cấp |
| `supplier_evaluations` | `kraljic_class` | `VARCHAR(20)` | `NOT NULL` | Phân loại Bước 1: `STRATEGIC`, `LEVERAGE`, `ROUTINE` |
| `supplier_evaluations` | `evaluation_depth` | `VARCHAR(30)` | `NOT NULL` | Độ sâu đánh giá: `FULL_ONSITE_AUDIT`, `STANDARD_DESK_AUDIT`, `LIGHTWEIGHT_CHECK` |
| `supplier_evaluations` | `screening_status` | `VARCHAR(20)` | `DEFAULT 'PENDING'` | `PENDING`, `PASSED`, `FAILED_EXCLUDED` (Khóa cứng Bước 6 nếu `FAILED_EXCLUDED`) |
| `mandatory_screenings` | `id` | `UUID` | `PK` | Bản ghi sàng lọc Bước 3 (Bảng 14) |
| `mandatory_screenings` | `supplier_eval_id` | `UUID` | `FK -> supplier_evaluations(id), UNIQUE` | Tham chiếu hồ sơ đánh giá |
| `mandatory_screenings` | `cond1_valid_license` | `BOOLEAN` | `NOT NULL` | ĐK1: Giấy phép kinh doanh & tư cách pháp nhân hợp lệ |
| `mandatory_screenings` | `cond2_no_violations_3y` | `BOOLEAN` | `NOT NULL` | ĐK2: Không vi phạm nghiêm trọng thuế/lao động/môi trường 3 năm |
| `mandatory_screenings` | `cond3_industry_standards` | `BOOLEAN` | `NOT NULL` | ĐK3: Sản phẩm đạt quy chuẩn bắt buộc ngành |
| `mandatory_screenings` | `cond4_nda_coc` | `BOOLEAN` | `NOT NULL` | ĐK4: Cam kết bảo mật & Bộ quy tắc ứng xử NCC |
| `mandatory_screenings` | `overall_pass` | `BOOLEAN` | `NOT NULL` | `TRUE` khi và chỉ khi cả 4 điều kiện đều `TRUE` |
| `mandatory_screenings` | `screened_by` | `UUID` | `FK -> users(id)` | Chuyên viên Purchasing/Legal kiểm tra |
| `mandatory_screenings` | `rejection_reason` | `TEXT` | `NULL` | Lý do chi tiết nếu Fail |
| `supplier_evidences` | `id` | `UUID` | `PK` | Hồ sơ minh chứng Bước 5 |
| `supplier_evidences` | `supplier_eval_id` | `UUID` | `FK -> supplier_evaluations(id)` | Tham chiếu hồ sơ NCC |
| `supplier_evidences` | `evidence_type` | `VARCHAR(50)` | `NOT NULL` | `QUESTIONNAIRE`, `CAPABILITY_PROFILE`, `SAMPLE_TEST`, `FINANCIAL_STMT`, `ONSITE_AUDIT`, `ORDER_QA_DATA`, `SCREENING_DOC` |
| `supplier_evidences` | `file_uri` | `TEXT` | `NOT NULL` | Đường dẫn S3/MinIO |
| `supplier_evidences` | `uploaded_by` | `UUID` | `FK -> users(id)` | Người tải lên |

#### Nhóm 3: Phiên AHP, Trọng số 14 Tiêu chí & Phiếu Chấm điểm 100 Điểm (Bước 4 & Bước 6)

5. **`ahp_sessions`, `ahp_expert_matrices`, `weight_configurations` & `sub_criteria_weights`**:

| Bảng | Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `ahp_sessions` | `id` | `UUID` | `PK` | Phiên tính toán AHP Bước 4 |
| `ahp_sessions` | `cycle_id` | `UUID` | `FK -> evaluation_cycles(id), UNIQUE` | Kỳ đánh giá |
| `ahp_sessions` | `n_criteria` | `SMALLINT` | `NOT NULL DEFAULT 6` | Số lượng nhóm tiêu chí ($n = 6$ mặc định) |
| `ahp_sessions` | `consensus_matrix_json` | `JSONB` | `NOT NULL` | Ma trận tổng hợp $A_{n \times n}$ tính bằng trung bình nhân |
| `ahp_sessions` | `normalized_matrix_json` | `JSONB` | `NOT NULL` | Ma trận chuẩn hóa $N = [n_{ij}]$ |
| `ahp_sessions` | `priority_weights_json` | `JSONB` | `NOT NULL` | Vector trọng số $w_i$ (VD: `[0.32676768, 0.18838384, ...]`) |
| `ahp_sessions` | `wsv_json` | `JSONB` | `NOT NULL` | Vector tổng có trọng số $WSV_i$ |
| `ahp_sessions` | `cv_json` | `JSONB` | `NOT NULL` | Vector nhất quán $CV_i$ |
| `ahp_sessions` | `lambda_max` | `NUMERIC(12,8)` | `NOT NULL` | Giá trị riêng chính $\lambda_{\max}$ |
| `ahp_sessions` | `ci_value` | `NUMERIC(12,8)` | `NOT NULL` | Chỉ số nhất quán $CI$ |
| `ahp_sessions` | `ri_value` | `NUMERIC(6,4)` | `NOT NULL` | Chỉ số ngẫu nhiên $RI$ theo Saaty ($1.24$ cho $n=6$) |
| `ahp_sessions` | `cr_value` | `NUMERIC(12,8)` | `NOT NULL` | Tỷ số nhất quán $CR = CI/RI$ |
| `ahp_sessions` | `is_consistent` | `BOOLEAN` | `NOT NULL` | `TRUE` nếu $CR < 0.10$ |
| `ahp_sessions` | `is_locked` | `BOOLEAN` | `DEFAULT FALSE` | Khóa trọng số vào Scorecard (chặn nếu `is_consistent = FALSE`) |
| `ahp_expert_matrices` | `id` | `UUID` | `PK` | Phiếu so sánh cặp của từng chuyên gia |
| `ahp_expert_matrices` | `ahp_session_id` | `UUID` | `FK -> ahp_sessions(id)` | Thuộc phiên AHP nào |
| `ahp_expert_matrices` | `expert_id` | `UUID` | `FK -> users(id)` | Thành viên Hội đồng chấm |
| `ahp_expert_matrices` | `upper_triangle_json` | `JSONB` | `NOT NULL` | $n(n-1)/2 = 15$ cặp tam giác trên (thang Saaty $1/9..9$) |
| `weight_configurations` | `id` | `UUID` | `PK` | Cấu hình nguồn trọng số (tương ứng Sheet 2 `SubCriteria_Weights`) |
| `weight_configurations` | `ahp_session_id` | `UUID` | `FK -> ahp_sessions(id), UNIQUE` | Liên kết kết quả AHP |
| `weight_configurations` | `weight_source_mode` | `SMALLINT` | `NOT NULL CHECK (weight_source_mode IN (1, 2, 3))` | Công tắc `B3`: `1 = PROPOSED (30/20/20/10/10/10)`, `2 = AHP (Sheet 1)`, `3 = CUSTOM_LOCAL_AHP` |
| `weight_configurations` | `active_group_weights_json` | `JSONB` | `NOT NULL` | Bộ 6 trọng số nhóm đang kích hoạt |
| `sub_criteria_weights` | `id` | `UUID` | `PK` | Bảng phân bổ 14 tiêu chí phụ |
| `sub_criteria_weights` | `weight_config_id` | `UUID` | `FK -> weight_configurations(id)` | Cấu hình cha |
| `sub_criteria_weights` | `sub_criterion_id` | `UUID` | `FK -> sub_criteria(id)` | Tiêu chí phụ |
| `sub_criteria_weights` | `local_weight` | `NUMERIC(10,8)` | `NOT NULL` | Tỷ trọng nội bộ nhóm (tổng trong nhóm $= 1.0000$) |
| `sub_criteria_weights` | `global_weight` | `NUMERIC(10,8)` | `NOT NULL` | `Group Weight * Local Weight` (tổng 14 dòng $= 1.0000$) |
| `sub_criteria_weights` | `global_points` | `NUMERIC(8,4)` | `NOT NULL` | `Global Weight * 100` (tổng $= 100.00$) |
| `sub_criteria_weights` | `diff_from_proposed` | `NUMERIC(8,4)` | `NOT NULL` | `global_points - proposed_form_points` |

6. **`scorecards` & `scorecard_items`**:

| Bảng | Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `scorecards` | `id` | `UUID` | `PK` | Phiếu chấm điểm 100 điểm |
| `scorecards` | `supplier_eval_id` | `UUID` | `FK -> supplier_evaluations(id), UNIQUE` | Gắn hồ sơ NCC |
| `scorecards` | `weight_config_id` | `UUID` | `FK -> weight_configurations(id)` | Bộ trọng số đã chốt tại thời điểm chấm |
| `scorecards` | `total_score` | `NUMERIC(6,2)` | `NOT NULL` | Tổng điểm quy đổi trên thang 100 (VD: `75.80`) |
| `scorecards` | `grade` | `CHAR(1)` | `NOT NULL CHECK (grade IN ('A','B','C','D'))` | `A` ($\ge 85$), `B` ($70\text{–}<85$), `C` ($55\text{–}<70$), `D` ($< 55$) |
| `scorecards` | `group_subtotals_json` | `JSONB` | `NOT NULL` | Điểm đạt được & điểm tối đa từng nhóm `C1..C6` phục vụ Radar & Gap Analysis |
| `scorecards` | `evaluator_comments` | `TEXT` | `NULL` | Nhận xét & khuyến nghị của Hội đồng |
| `scorecards` | `status` | `VARCHAR(30)` | `NOT NULL` | `DRAFT`, `SUBMITTED`, `L1_EVALUATOR_SIGNED`, `L2_HEAD_APPROVED`, `L3_DIRECTOR_APPROVED`, `REJECTED` |
| `scorecard_items` | `id` | `UUID` | `PK` | Điểm từng tiêu chí trong phiếu |
| `scorecard_items` | `scorecard_id` | `UUID` | `FK -> scorecards(id)` | Thuộc phiếu chấm |
| `scorecard_items` | `sub_criterion_id` | `UUID` | `FK -> sub_criteria(id)` | Tiêu chí được chấm |
| `scorecard_items` | `raw_score` | `NUMERIC(3,1)` | `NOT NULL CHECK (raw_score >= 1 AND raw_score <= 5)` | Điểm thô thang $1\text{–}5$ |
| `scorecard_items` | `applied_global_points` | `NUMERIC(8,4)` | `NOT NULL` | Trọng số điểm tối đa của tiêu chí tại kỳ đó |
| `scorecard_items` | `weighted_score` | `NUMERIC(8,4)` | `NOT NULL` | $\text{applied\_global\_points} \times \text{raw\_score} / 5$ |
| `scorecard_items` | `is_weakness` | `BOOLEAN` | `NOT NULL` | `TRUE` nếu `raw_score <= 3` (phục vụ cảnh báo & CAPA) |

#### Nhóm 4: Phiên chạy TOPSIS & DEA (Bước 6 & Định kỳ)

7. **`topsis_runs` & `topsis_items`**:

| Bảng | Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `topsis_runs` | `id` | `UUID` | `PK` | Phiên mô phỏng/xếp hạng TOPSIS |
| `topsis_runs` | `cycle_id` | `UUID` | `FK -> evaluation_cycles(id), NULL` | Kỳ đánh giá (có thể `NULL` nếu chạy Sandbox độc lập) |
| `topsis_runs` | `run_name` | `VARCHAR(150)` | `NOT NULL` | Tên phiên chạy (VD: *TOPSIS 4 NCC A–D*) |
| `topsis_runs` | `criteria_meta_json` | `JSONB` | `NOT NULL` | Tên tiêu chí, trọng số $w_j$ ($\sum w_j = 1$), loại `Benefit`/`Cost`, đơn vị (`million VND`, `thousand VND`, điểm `1–10`) |
| `topsis_runs` | `decision_matrix_json` | `JSONB` | `NOT NULL` | Ma trận gốc $X_{m \times n}$, chuẩn hóa vector $R$, có trọng số $V$ |
| `topsis_runs` | `ideal_solutions_json` | `JSONB` | `NOT NULL` | Vector lý tưởng dương $A^+$ và âm $A^-$ |
| `topsis_runs` | `rank_reversal_warning` | `BOOLEAN` | `DEFAULT FALSE` | Cảnh báo khi danh sách NCC thay đổi so với phiên trước |
| `topsis_runs` | `created_by` | `UUID` | `FK -> users(id)` | Người chạy mô hình |
| `topsis_items` | `id` | `UUID` | `PK` | Kết quả TOPSIS cho từng NCC |
| `topsis_items` | `topsis_run_id` | `UUID` | `FK -> topsis_runs(id)` | Phiên TOPSIS |
| `topsis_items` | `supplier_id` | `UUID` | `FK -> suppliers(id), NULL` | NCC thực (hoặc `NULL` nếu dùng `alternative_label` trong Sandbox) |
| `topsis_items` | `alternative_label` | `VARCHAR(100)` | `NOT NULL` | Tên phương án (VD: `Supplier B`) |
| `topsis_items` | `dist_positive` | `NUMERIC(14,8)` | `NOT NULL` | Khoảng cách Euclid $D_i^+$ tới $A^+$ |
| `topsis_items` | `dist_negative` | `NUMERIC(14,8)` | `NOT NULL` | Khoảng cách Euclid $D_i^-$ tới $A^-$ |
| `topsis_items` | `closeness_ci` | `NUMERIC(14,8)` | `NOT NULL` | Độ gần tương đối $C_i = D_i^- / (D_i^+ + D_i^-)$ |
| `topsis_items` | `rank_position` | `INTEGER` | `NOT NULL` | Thứ hạng (`1` là cao nhất) |

8. **`dea_runs` & `dea_items`**:

| Bảng | Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `dea_runs` | `id` | `UUID` | `PK` | Phiên phân tích hiệu quả DEA |
| `dea_runs` | `cycle_id` | `UUID` | `FK -> evaluation_cycles(id), NULL` | Kỳ đánh giá định kỳ |
| `dea_runs` | `model_type` | `VARCHAR(10)` | `NOT NULL CHECK (model_type IN ('CCR','BCC'))` | `CCR` (CRS) hoặc `BCC` (VRS: $\sum \lambda_j = 1$) |
| `dea_runs` | `orientation` | `VARCHAR(10)` | `NOT NULL CHECK (orientation IN ('INPUT','OUTPUT'))` | Định hướng tối thiểu hóa Input hoặc tối đa hóa Output |
| `dea_runs` | `inputs_meta_json` | `JSONB` | `NOT NULL` | Danh sách biến Input ($m$ biến, mặc định: *Purchase price*, *Logistics cost*) |
| `dea_runs` | `outputs_meta_json` | `JSONB` | `NOT NULL` | Danh sách biến Output ($s$ biến, mặc định: *Product acceptance rate %*, *OTIF rate %*) |
| `dea_runs` | `dmu_count` | `INTEGER` | `NOT NULL` | Tổng số DMU ($n$) |
| `dea_runs` | `min_recommended_dmu` | `INTEGER` | `NOT NULL` | Ngưỡng khuyến nghị $\max\{m \times s, 3(m+s)\}$ (bằng `12` với $2 \times 2$) |
| `dea_runs` | `sample_size_warning` | `BOOLEAN` | `NOT NULL` | `TRUE` nếu `dmu_count < min_recommended_dmu` |
| `dea_items` | `id` | `UUID` | `PK` | Kết quả từng DMU trong DEA |
| `dea_items` | `dea_run_id` | `UUID` | `FK -> dea_runs(id)` | Phiên DEA |
| `dea_items` | `supplier_id` | `UUID` | `FK -> suppliers(id), NULL` | NCC thực |
| `dea_items` | `dmu_label` | `VARCHAR(100)` | `NOT NULL` | Tên DMU |
| `dea_items` | `theta_score` | `NUMERIC(12,8)` | `NOT NULL` | Điểm hiệu quả kỹ thuật $\theta^*$ ($0 < \theta^* \le 1$ với Input-oriented) |
| `dea_items` | `is_efficient` | `BOOLEAN` | `NOT NULL` | `TRUE` nếu $\theta^* = 1$ và tổng slack $= 0$ (Pareto-efficient) |
| `dea_items` | `peers_lambda_json` | `JSONB` | `NOT NULL` | Tập DMU chuẩn tham chiếu và hệ số $\lambda_j^* > 0$ |
| `dea_items` | `slacks_targets_json` | `JSONB` | `NOT NULL` | Phần dư Input/Output ($s_i^-, s_r^+$) và mục tiêu cải thiện định lượng |

#### Nhóm 5: Phê duyệt 3 Cấp, Sổ AVL, CAPA, Giám sát Bước 8 & Nhật ký Kiểm toán

9. **`approval_workflows`, `approved_vendor_list`, `capa_plans`, `monitoring_logs` & `audit_logs`**:

| Bảng | Tên trường | Kiểu dữ liệu | Ràng buộc | Mô tả |
| :--- | :--- | :--- | :--- | :--- |
| `approval_workflows` | `id` | `UUID` | `PK` | Lịch sử ký duyệt 3 cấp (Bảng 17) |
| `approval_workflows` | `scorecard_id` | `UUID` | `FK -> scorecards(id)` | Phiếu chấm điểm được duyệt |
| `approval_workflows` | `approval_level` | `SMALLINT` | `NOT NULL CHECK (approval_level IN (1, 2, 3))` | `1 = Evaluator`, `2 = Department Head`, `3 = Director` |
| `approval_workflows` | `approver_id` | `UUID` | `FK -> users(id)` | Người ký duyệt |
| `approval_workflows` | `decision` | `VARCHAR(20)` | `NOT NULL` | `APPROVED`, `CONDITIONAL_CAPA`, `REJECTED` |
| `approval_workflows` | `signature_hash` | `VARCHAR(128)` | `NOT NULL` | Mã băm chữ ký điện tử & nội dung phiếu |
| `approval_workflows` | `comment` | `TEXT` | `NULL` | Ý kiến chỉ đạo |
| `approval_workflows` | `signed_at` | `TIMESTAMPTZ` | `NOT NULL` | Thời điểm ký duyệt |
| `approved_vendor_list` | `id` | `UUID` | `PK` | Danh sách Nhà cung cấp Được phê duyệt (AVL) |
| `approved_vendor_list` | `supplier_id` | `UUID` | `FK -> suppliers(id)` | Nhà cung cấp |
| `approved_vendor_list` | `latest_eval_id` | `UUID` | `FK -> supplier_evaluations(id)` | Kỳ đánh giá gần nhất |
| `approved_vendor_list` | `current_grade` | `CHAR(1)` | `NOT NULL CHECK (current_grade IN ('A','B','C'))` | Chỉ Hạng A, B, C (có điều kiện) nằm trong AVL; Hạng D bị loại |
| `approved_vendor_list` | `avl_status` | `VARCHAR(30)` | `NOT NULL` | `PREFERRED_LONG_TERM` (A), `APPROVED_ACTIVE` (B), `CONDITIONAL_CAPA` (C), `SUSPENDED` / `REMOVED` (D) |
| `approved_vendor_list` | `next_review_date` | `DATE` | `NOT NULL` | Hạn tái đánh giá (`+12 tháng` cho B, `+6 tháng` cho C) |
| `capa_plans` | `id` | `UUID` | `PK` | Kế hoạch Hành động Khắc phục & Phòng ngừa (CAPA) |
| `capa_plans` | `supplier_eval_id` | `UUID` | `FK -> supplier_evaluations(id)` | Hồ sơ NCC (bắt buộc cho Hạng C) |
| `capa_plans` | `weak_criteria_json` | `JSONB` | `NOT NULL` | Danh sách tiêu chí đạt $\le 3$ điểm cần khắc phục |
| `capa_plans` | `action_items_json` | `JSONB` | `NOT NULL` | Hành động, người phụ trách, hạn hoàn thành |
| `capa_plans` | `due_date` | `DATE` | `NOT NULL` | Hạn chót hoàn thành (tối đa 6 tháng trước tái đánh giá) |
| `capa_plans` | `status` | `VARCHAR(25)` | `NOT NULL` | `OPEN`, `IN_PROGRESS`, `VERIFIED_CLOSED`, `OVERDUE` |
| `monitoring_logs` | `id` | `UUID` | `PK` | Nhật ký giám sát định kỳ Bước 8 (hàng tháng) |
| `monitoring_logs` | `supplier_id` | `UUID` | `FK -> suppliers(id)` | NCC được theo dõi |
| `monitoring_logs` | `monitor_month` | `DATE` | `NOT NULL` | Tháng ghi nhận KPI |
| `monitoring_logs` | `lot_acceptance_pct` | `NUMERIC(5,2)` | `NOT NULL` | Tỷ lệ lô đạt QA (%) |
| `monitoring_logs` | `otif_pct` | `NUMERIC(5,2)` | `NOT NULL` | Tỷ lệ giao hàng đúng hạn & đủ lượng OTIF (%) |
| `monitoring_logs` | `complaint_count` | `INTEGER` | `DEFAULT 0` | Số khiếu nại phát sinh trong tháng |
| `monitoring_logs` | `recorded_by` | `UUID` | `FK -> users(id)` | Nhân sự QA/Purchasing ghi nhận |
| `audit_logs` | `id` | `BIGSERIAL` | `PK` | Nhật ký kiểm toán bất biến (Append-only) |
| `audit_logs` | `actor_id` | `UUID` | `FK -> users(id)` | Người thực hiện |
| `audit_logs` | `action` | `VARCHAR(60)` | `NOT NULL` | VD: `AHP_LOCKED`, `SCREENING_FAILED`, `AVL_APPROVED_L3`, `CAPA_CREATED` |
| `audit_logs` | `entity_type` | `VARCHAR(50)` | `NOT NULL` | Tên thực thể tác động |
| `audit_logs` | `entity_id` | `UUID` | `NOT NULL` | Mã bản ghi |
| `audit_logs` | `payload_diff` | `JSONB` | `NOT NULL` | Giá trị trước/sau thay đổi |
| `audit_logs` | `prev_hash` | `VARCHAR(64)` | `NOT NULL` | Mã băm SHA-256 liên kết bản ghi liền trước (chống sửa xóa) |

---

## 5.4. Đặc tả RESTful API Endpoints Chính

Tất cả API sử dụng tiền tố `/api/v1`, chuẩn giao tiếp `application/json` (trừ upload/export tệp `.xlsx` sử dụng `multipart/form-data` và `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`), xác thực qua Bearer JWT Token.

### 5.4.1. Bảng Tổng hợp các Nhóm API

| Nhóm | Method | Endpoint | Vai trò được phép | Mô tả ngắn gọn |
| :--- | :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/v1/auth/login` | Tất cả | Đăng nhập, cấp JWT & quyền RBAC |
| **Workflow** | `POST` | `/api/v1/cycles` | Head of Purchasing, Lecturer | Khởi tạo kỳ đánh giá & gắn bộ mẫu tiêu chí |
| **Step 2** | `PUT` | `/api/v1/cycles/{cycleId}/committee` | Head of Purchasing | Thiết lập Hội đồng ($\ge 3$ thành viên đa phòng ban) |
| **Step 3** | `PUT` | `/api/v1/evaluations/{evalId}/screening` | Purchasing / Legal | Chấm Pass/Fail 4 điều kiện bắt buộc; rớt $\ge 1 \Rightarrow$ khóa Bước 6 |
| **Step 4** | `POST` | `/api/v1/cycles/{cycleId}/ahp/calculate` | Committee, Student, Lecturer | Tổng hợp ma trận, tính trọng số $w_i$, $\lambda_{\max}, CI, CR$ & gợi ý cặp mâu thuẫn |
| **Step 4** | `POST` | `/api/v1/cycles/{cycleId}/ahp/lock` | Head of Purchasing, Committee | Khóa trọng số AHP (chỉ thành công khi $CR < 0.10$) |
| **Weights** | `PATCH` | `/api/v1/cycles/{cycleId}/weights/mode` | Head of Purchasing, Student | Công tắc chuyển nguồn trọng số (`1 = PROPOSED`, `2 = AHP`, `3 = CUSTOM`) |
| **Step 6** | `POST` | `/api/v1/evaluations/{evalId}/scorecard` | Committee Member | Nộp phiếu chấm 100 điểm (thang $1\text{–}5$); tự động tính hạng A/B/C/D & khoảng hụt |
| **TOPSIS** | `POST` | `/api/v1/topsis/run` | Committee, Student, Lecturer | Chạy mô hình TOPSIS ($R, V, A^+, A^-, D^+, D^-, C_i$, Rank) & kiểm tra Rank Reversal |
| **DEA** | `POST` | `/api/v1/dea/run` | Purchasing, Lecturer, Student | Giải LP DEA CCR/BCC, trả về $\theta^*$, Peer $\lambda_j^*$, Slacks & cảnh báo DMU $< 12$ |
| **Step 7** | `POST` | `/api/v1/scorecards/{scorecardId}/approvals` | Committee / Head / Director | Ký duyệt tuần tự 3 cấp, cập nhật sổ AVL & sinh CAPA nếu Hạng C |
| **Step 8** | `GET / POST` | `/api/v1/avl`, `/api/v1/suppliers/{id}/monitoring` | Purchasing, QA, Director | Tra cứu AVL, quản lý CAPA & ghi nhận KPI hàng tháng |
| **Excel** | `POST / GET` | `/api/v1/workbooks/import`, `/api/v1/cycles/{id}/workbooks/export` | Tất cả vai trò nội bộ/học thuật | Nhập/Xuất tệp `.xlsx` tương thích 3 sheet gốc (`AHP_CR`, `SubCriteria_Weights`, `TOPSIS_Example`) |

### 5.4.2. Đặc tả Request / Response JSON Mẫu cho các API Trọng tâm

#### 1. API Tính toán & Kiểm định AHP (`POST /api/v1/cycles/{cycleId}/ahp/calculate`)

* **Request Body**:
```json
{
  "criteria_codes": ["C1", "C2", "C3", "C4", "C5", "C6"],
  "expert_matrices": [
    {
      "expert_id": "u-purchasing-01",
      "upper_triangle": {
        "C1-C2": 2, "C1-C3": 2, "C1-C4": 3, "C1-C5": 3, "C1-C6": 3,
        "C2-C3": 1, "C2-C4": 2, "C2-C5": 2, "C2-C6": 2,
        "C3-C4": 2, "C3-C5": 2, "C3-C6": 2,
        "C4-C5": 1, "C4-C6": 1,
        "C5-C6": 1
      }
    }
  ]
}
```

* **Response (`200 OK`)**:
```json
{
  "ahp_session_id": "ahp-2026-001",
  "n_criteria": 6,
  "column_sums": [3.0, 5.5, 5.5, 10.0, 10.0, 10.0],
  "priority_weights": [
    {"code": "C1", "name": "Quality", "weight": 0.32676768, "weight_pct": 32.68},
    {"code": "C2", "name": "Delivery", "weight": 0.18838384, "weight_pct": 18.84},
    {"code": "C3", "name": "Price & Cost", "weight": 0.18838384, "weight_pct": 18.84},
    {"code": "C4", "name": "Service & Support", "weight": 0.09882155, "weight_pct": 9.88},
    {"code": "C5", "name": "Capability & Financial", "weight": 0.09882155, "weight_pct": 9.88},
    {"code": "C6", "name": "Sustainability & Risk", "weight": 0.09882155, "weight_pct": 9.88}
  ],
  "wsv": [1.96969697, 1.13308081, 1.13308081, 0.59377104, 0.59377104, 0.59377104],
  "cv": [6.02782071, 6.01474531, 6.01474531, 6.00851789, 6.00851789, 6.00851789],
  "lambda_max": 6.01381083,
  "ci": 0.00276217,
  "ri": 1.24,
  "cr": 0.00222755,
  "cr_pct": 0.22,
  "status": "CONSISTENT",
  "can_lock": true,
  "inconsistent_pairs_hint": []
}
```
*(Nếu $CR \ge 0.10$, `status` trả về `"INCONSISTENT"`, `can_lock: false`, và `inconsistent_pairs_hint` trả về top cặp có $|a_{ij} - w_i/w_j|$ lớn nhất; gọi `/ahp/lock` lúc này sẽ trả về HTTP `422 Unprocessable Entity`.)*

#### 2. API Công tắc Trọng số 14 Tiêu chí Phụ (`PATCH /api/v1/cycles/{cycleId}/weights/mode`)

* **Request Body**:
```json
{
  "weight_source_mode": 2,
  "custom_local_weights": null
}
```
*(Giá trị `weight_source_mode`: `1` = Trọng số đề xuất 30/20/20/10/10/10; `2` = Trọng số AHP từ Bước 4; `3` = Tùy chỉnh local weights.)*

* **Response (`200 OK`)**:
```json
{
  "weight_source_mode": 2,
  "mode_label": "AHP_WEIGHTS_SHEET1",
  "total_global_points": 100.00,
  "sub_criteria": [
    {"code": "SC1_1", "group": "C1", "local_weight": 0.5000, "global_weight": 0.16338384, "global_points": 16.34, "proposed_points": 15.00, "difference": 1.34},
    {"code": "SC1_2", "group": "C1", "local_weight": 0.26666667, "global_weight": 0.08713805, "global_points": 8.71, "proposed_points": 8.00, "difference": 0.71},
    {"code": "SC6_2", "group": "C6", "local_weight": 0.4000, "global_weight": 0.03952862, "global_points": 3.95, "proposed_points": 4.00, "difference": -0.05}
  ]
}
```

#### 3. API Nộp Phiếu Chấm điểm 100 Điểm (`POST /api/v1/evaluations/{evalId}/scorecard`)

* **Request Body**:
```json
{
  "template_code": "COFFEE_ROASTERY",
  "items": [
    {"sub_criterion_code": "SC1_1", "raw_score": 4},
    {"sub_criterion_code": "SC1_2", "raw_score": 5},
    {"sub_criterion_code": "SC1_3", "raw_score": 3},
    {"sub_criterion_code": "SC2_1", "raw_score": 4},
    {"sub_criterion_code": "SC2_2", "raw_score": 3},
    {"sub_criterion_code": "SC3_1", "raw_score": 3},
    {"sub_criterion_code": "SC3_2", "raw_score": 4},
    {"sub_criterion_code": "SC3_3", "raw_score": 4},
    {"sub_criterion_code": "SC4_1", "raw_score": 5},
    {"sub_criterion_code": "SC4_2", "raw_score": 4},
    {"sub_criterion_code": "SC5_1", "raw_score": 4},
    {"sub_criterion_code": "SC5_2", "raw_score": 3},
    {"sub_criterion_code": "SC6_1", "raw_score": 4},
    {"sub_criterion_code": "SC6_2", "raw_score": 3}
  ],
  "comments": "Tiếp tục hợp tác, đề nghị cải thiện xử lý khiếu nại và giao gấp giờ cao điểm."
}
```

* **Response (`201 Created`)** *(nếu rớt Bước 3, trả về `403 Forbidden` với mã lỗi `ERR_SCREENING_FAILED_LOCKED`)*:
```json
{
  "scorecard_id": "sc-roastery-x",
  "supplier_name": "Roastery X (hypothetical)",
  "total_score": 75.80,
  "grade": "B",
  "recommended_action": "Chấp nhận; tiếp tục hợp tác, tái đánh giá hàng năm",
  "capa_required": false,
  "group_subtotals": [
    {"group": "C1 Quality", "achieved": 24.20, "max_points": 30.00, "gap": 5.80},
    {"group": "C2 Delivery", "achieved": 14.40, "max_points": 20.00, "gap": 5.60},
    {"group": "C3 Price & Cost", "achieved": 14.00, "max_points": 20.00, "gap": 6.00},
    {"group": "C4 Service & Support", "achieved": 9.00, "max_points": 10.00, "gap": 1.00},
    {"group": "C5 Capability & Financial", "achieved": 7.00, "max_points": 10.00, "gap": 3.00},
    {"group": "C6 Sustainability & Risk", "achieved": 7.20, "max_points": 10.00, "gap": 2.80}
  ],
  "weak_criteria_le_3": ["SC1_3", "SC2_2", "SC3_1", "SC5_2", "SC6_2"]
}
```

#### 4. API Chạy Mô hình TOPSIS (`POST /api/v1/topsis/run`)

* **Request Body**:
```json
{
  "run_name": "TOPSIS Example 4 Suppliers",
  "criteria": [
    {"name": "Quality", "weight": 0.40, "type": "Benefit", "unit": "score_1_10"},
    {"name": "Delivery", "weight": 0.30, "type": "Benefit", "unit": "score_1_10"},
    {"name": "Price", "weight": 0.20, "type": "Cost", "unit": "million VND"},
    {"name": "Service", "weight": 0.10, "type": "Benefit", "unit": "score_1_10"}
  ],
  "alternatives": [
    {"label": "Supplier A", "values": [8, 7, 50, 8]},
    {"label": "Supplier B", "values": [9, 9, 65, 7]},
    {"label": "Supplier C", "values": [7, 8, 45, 6]},
    {"label": "Supplier D", "values": [6, 6, 40, 9]}
  ]
}
```

* **Response (`200 OK`)**:
```json
{
  "topsis_run_id": "top-2026-001",
  "column_norms": [15.16575089, 15.16575089, 101.73494975, 15.16575089],
  "ideal_positive": [0.23737697, 0.17803273, 0.07863571, 0.05934424],
  "ideal_negative": [0.15825131, 0.11868849, 0.12778303, 0.03956283],
  "results": [
    {"label": "Supplier B", "d_plus": 0.05088587, "d_minus": 0.09912662, "ci": 0.66078910, "rank": 1},
    {"label": "Supplier A", "d_plus": 0.05187313, "d_minus": 0.06494145, "ci": 0.55593617, "rank": 2},
    {"label": "Supplier C", "d_plus": 0.06051310, "d_minus": 0.06169897, "ci": 0.50485169, "rank": 3},
    {"label": "Supplier D", "d_plus": 0.09890707, "d_minus": 0.05297889, "ci": 0.34880704, "rank": 4}
  ],
  "best_supplier": "Supplier B",
  "advisory_warnings": [
    "Số lượng NCC < 5: Theo khuyến nghị quy trình (Mục 4.4), TOPSIS phát huy tốt nhất từ >= 5 NCC."
  ]
}
```

#### 5. API Chạy Mô hình DEA (`POST /api/v1/dea/run`)

* **Request Body**:
```json
{
  "model_type": "CCR",
  "orientation": "INPUT",
  "inputs": [{"name": "Purchase price", "unit": "VND/unit"}, {"name": "Logistics cost", "unit": "VND/unit"}],
  "outputs": [{"name": "Acceptance rate", "unit": "%"}, {"name": "OTIF rate", "unit": "%"}],
  "dmus": [
    {"label": "DMU-01", "inputs": [50, 8], "outputs": [98, 95]},
    {"label": "DMU-02", "inputs": [65, 10], "outputs": [99, 97]}
  ],
  "force_run_below_threshold": true
}
```

* **Response (`200 OK`)**:
```json
{
  "dea_run_id": "dea-2026-001",
  "dmu_count": 2,
  "min_recommended_dmu": 12,
  "sample_size_warning": true,
  "warning_message": "Cảnh báo cỡ mẫu: Với m=2 input và s=2 output, cần tối thiểu max{2x2, 3(2+2)} = 12 DMU để đảm bảo khả năng phân tách (Cooper et al., 2007).",
  "results": [
    {"label": "DMU-01", "theta": 1.000000, "is_efficient": true, "peers": [{"label": "DMU-01", "lambda": 1.0}], "slacks": {"inputs": [0, 0], "outputs": [0, 0]}},
    {"label": "DMU-02", "theta": 0.816842, "is_efficient": false, "peers": [{"label": "DMU-01", "lambda": 1.021053}], "slacks": {"inputs": [2.042105, 0], "outputs": [1.063158, 0]}}
  ]
}
```

#### 6. API Phê duyệt 3 cấp & Danh sách AVL (`POST /api/v1/scorecards/{scorecardId}/approvals`)

* **Request Body**:
```json
{
  "approval_level": 3,
  "decision": "APPROVED",
  "comment": "Đồng ý đưa Roastery X vào AVL với chu kỳ tái đánh giá 12 tháng."
}
```

* **Response (`200 OK`)**:
```json
{
  "scorecard_id": "sc-roastery-x",
  "approval_level": 3,
  "workflow_status": "L3_DIRECTOR_APPROVED",
  "avl_entry": {
    "supplier_id": "sup-roast-x",
    "grade": "B",
    "avl_status": "APPROVED_ACTIVE",
    "next_review_date": "2027-10-15"
  },
  "capa_plan_id": null,
  "audit_log_id": 10482
}
```

#### 7. API Nhập/Xuất Workbook Excel `.xlsx` (`POST /api/v1/workbooks/import` & `GET /api/v1/cycles/{cycleId}/workbooks/export`)

* **`POST /api/v1/workbooks/import`** (`multipart/form-data`, trường `file=@G16 - Purchasing management.xlsx`):
```json
{
  "import_id": "imp-2026-088",
  "detected_sheets": ["AHP_CR", "SubCriteria_Weights", "TOPSIS_Example"],
  "validation_status": "VALID",
  "parsed_summary": {
    "ahp_n": 6,
    "ahp_cr": 0.00222755,
    "subcriteria_switch_b3": 1,
    "subcriteria_total_points": 100.0,
    "topsis_suppliers_count": 4,
    "topsis_best": "Supplier B"
  }
}
```
* **`GET /api/v1/cycles/{cycleId}/workbooks/export?include_scorecard=true`**: Trả về HTTP `200 OK` với header `Content-Disposition: attachment; filename="Supplier_Evaluation_Export.xlsx"`, chứa nguyên vẹn 3 sheet công thức Excel động (`AHP_CR`, `SubCriteria_Weights`, `TOPSIS_Example`) cùng sheet tổng hợp `Scorecard_Report` và `AVL_Summary`.

---

# Chương 6: Đặc tả Giao diện Người dùng (UI/UX Screen Specifications & User Flows)

## 6.1. Sơ đồ Điều hướng Luồng Người dùng Tổng thể (User Flow)

Hệ thống tổ chức thanh điều hướng bên trái (Sidebar) theo 2 nhóm chức năng rõ rệt: **Cổng Học liệu & Mô phỏng (Academic Lab)** và **Không gian Quản trị Đánh giá Nhà cung cấp (Enterprise DSS)**.

**Hình 6.1: Sơ đồ Điều hướng Luồng Người dùng Tổng thể (User Flow)**

```mermaid
flowchart LR
    Login["Đăng nhập / Chọn chế độ Sandbox"] --> Home["UI-01: Trang chủ Học liệu & So sánh Mô hình"]
    Login --> Dash["UI-02: Dashboard Mua hàng & Sổ AVL"]

    Home -->|"1-Click Demo"| Lab["UI-06: Phòng Thí nghiệm TOPSIS & DEA"]
    Home -->|"Khởi tạo bài tập AHP"| AHP["UI-04: Ma trận AHP & 14 Tiêu chí"]

    Dash -->|"Tạo kỳ đánh giá mới"| Flow["UI-03: Điều phối 8 Bước & Sàng lọc Bước 3"]
    Flow -->|"Đạt 4/4 điều kiện Bước 3"| AHP
    Flow -->|"Rớt >= 1 điều kiện"| Exclude["Loại NCC & Khóa Bước 6"]

    AHP -->|"CR < 0.10 & Khóa trọng số"| Score["UI-05: Phiếu 100 điểm & Gap Analysis"]
    Score -->|"Tùy chọn >= 5 NCC"| Lab
    Score -->|"Ký duyệt 3 cấp Bước 7"| Dash
    Dash -->|"Hạng C: Lập CAPA / Bước 8"| Flow
```

---

## 6.2. Đặc tả Chi tiết 6 Phân khu Màn hình

### 6.2.1. `UI-01`: Trang chủ Học liệu & So sánh Mô hình AHP–TOPSIS–DEA

* **Mục đích & Đối tượng**: Cung cấp nền tảng lý thuyết, bằng chứng thư mục học thuật từ Scopus và hướng dẫn chọn mô hình cho Giảng viên, Sinh viên và Chuyên viên Mua hàng mới.
* **Bố cục màn hình**:
  * *Khu vực 1 (Hero Banner & Câu truy vấn Scopus)*: Hiển thị tiêu đề đề tài học phần *Purchasing Management* (VNU-IS, Nhóm 16), khối mã truy vấn Scopus chuẩn (Mục 1.3 PDF: `TITLE-ABS-KEY("supplier evaluation" OR "supplier selection") AND TITLE-ABS-KEY(AHP OR TOPSIS OR DEA) AND DOCTYPE(re OR ar)`) kèm nút "Sao chép truy vấn" và nút **"1-Click Demo"** màu nổi bật để mở ngay Phòng thí nghiệm.
  * *Khu vực 2 (Thống kê Nghiên cứu Scopus – Tronnebati et al., 2022)*: 3 thẻ KPI (Tổng 1.098 bài báo giai đoạn 1990–2020; Fuzzy corpus 339 bài; DEA corpus 161 bài) bên cạnh **Biểu đồ cột ngang (Horizontal Bar Chart)** thể hiện tần suất: **AHP (160 bài – 14,57%)**, **DEA (122 bài – 11,11%)**, **TOPSIS (101 bài – 9,20%)**.
  * *Khu vực 3 (Bảng Đối chiếu Chuyên sâu AHP – TOPSIS – DEA)*: Bảng so sánh 9 tiêu chí (Mục đích chính, Phương pháp cốt lõi, Dữ liệu đầu vào, Cách xác định trọng số, Đầu ra, Ưu điểm, Hạn chế, Phù hợp nhất với, Vai trò trong Quy trình 8 bước – khớp Bảng 10 PDF) có bộ lọc theo tình huống thực tế ("Ít nhà cung cấp / Quán cà phê", "Nhiều NCC cần xếp hạng", "Đánh giá hiệu suất định kỳ $\ge 12$ DMU").
  * *Khu vực 4 (Từ điển Thuật ngữ & Ký hiệu)*: Thanh tìm kiếm tức thì cho toàn bộ thuật ngữ Nomenclature & Glossary ($\lambda_{\max}, CI, CR, RI, A^+, A^-, C_i, \theta$, TCO, OTIF, CAPA, AVL) kết xuất công thức bằng **KaTeX**.
* **Trạng thái rỗng/lỗi**: Nếu từ khóa tìm kiếm trong Từ điển không khớp, hiển thị gợi ý các thuật ngữ gần đúng (fuzzy search) và nút đặt lại bộ lọc.

### 6.2.2. `UI-02`: Dashboard Quản trị Mua hàng & Danh sách AVL

* **Mục đích & Đối tượng**: Trung tâm điều hành cho Trưởng phòng Mua hàng, Giám đốc, Chuyên viên Mua hàng và QA để giám sát sức khỏe mạng lưới nhà cung cấp.
* **Bố cục màn hình**:
  * *Hàng 1 (4 Thẻ KPI tổng hợp)*: Tổng số NCC đang quản lý; Tỷ lệ NCC đạt chuẩn trên AVL (Hạng A + B); Số kế hoạch CAPA đang mở / sắp quá hạn (Hạng C); Số NCC đến hạn tái đánh giá trong 30 ngày tới.
  * *Hàng 2 (2 Biểu đồ trực quan)*:
    * Bên trái: **Biểu đồ Donut phân bố Hạng A/B/C/D** (Xanh đậm = Hạng A $\ge 85$; Xanh dương = Hạng B $70\text{–}<85$; Vàng cam = Hạng C $55\text{–}<70$; Đỏ = Hạng D $< 55$ / bị loại Bước 3). Nhấn vào từng lát cắt sẽ lọc bảng bên dưới.
    * Bên phải: **Lịch nhắc Tái đánh giá & Cảnh báo CAPA** (Timeline/Alert List hiển thị các NCC Hạng C cần tái đánh giá sau 6 tháng, Hạng B sau 12 tháng và cảnh báo KPI Bước 8 sụt giảm OTIF hoặc QA).
  * *Hàng 3 (Bảng Sổ Danh sách Nhà cung cấp Được phê duyệt – AVL)*: Các cột: Mã NCC, Tên NCC, Mặt hàng, Phân loại Bước 1 (`Strategic`/`Leverage`/`Routine`), Điểm gần nhất (`/100`), Hạng (`A/B/C`), Trạng thái AVL, Trạng thái chữ ký 3 cấp, Hạn tái đánh giá, Hành động nhanh (`Xem phiếu`, `Ghi KPI Bước 8`, `Mở CAPA`, `Xuất PDF/Excel`).
* **Trạng thái rỗng/lỗi**: Khi chưa có kỳ đánh giá nào được duyệt vào AVL, hiển thị trạng thái rỗng kèm nút **"Tạo kỳ đánh giá đầu tiên"** hoặc **"Nạp dữ liệu mẫu Roastery X"**.

### 6.2.3. `UI-03`: Màn hình Điều phối Quy trình 8 Bước & Cổng Sàng lọc Pass/Fail 4 Điều kiện

* **Mục đích & Đối tượng**: Điều phối xuyên suốt Quy trình 8 bước cho một kỳ đánh giá cụ thể; thực thi Cổng sàng lọc bắt buộc Bước 3.
* **Bố cục màn hình**:
  * *Phần trên (Thanh tiến trình Stepper 8 Bước)*: Thiết kế 2 hàng mô phỏng trực quan Hình 8 PDF (Bước 1 $\rightarrow$ 4 trên hàng 1, Bước 5 $\rightarrow$ 8 trên hàng 2). **Bước 4 (AHP)** và **Bước 6 (Scorecard / TOPSIS)** được tô nền xanh lam nổi bật để nhấn mạnh các bước sử dụng mô hình toán học.
  * *Phần giữa (Không gian thao tác theo Bước đang chọn)*:
    * Tại **Bước 1**: Form phân loại `Strategic` / `Leverage` / `Routine` tự động gợi ý độ sâu đánh giá (VD: `Strategic` bắt buộc audit tại chỗ Bước 5).
    * Tại **Bước 2**: Bảng chọn thành viên Hội đồng từ 5 phòng ban (`Purchasing`, `QA`, `Planning`, `Engineering`, `Finance`), có thanh đếm động (`Đã chọn 2/3 tối thiểu`) — vô hiệu hóa nút "Chốt Hội đồng" nếu $< 3$ người.
    * Tại **Bước 3 (Cổng Sàng lọc Pass/Fail – Bảng 14)**: Bảng 4 dòng điều kiện bắt buộc: (1) Giấy phép kinh doanh & tư cách pháp nhân; (2) Không vi phạm nghiêm trọng thuế/lao động/môi trường 3 năm; (3) Sản phẩm đạt quy chuẩn bắt buộc ngành; (4) Cam kết bảo mật & Bộ quy tắc ứng xử NCC. Mỗi dòng có công tắc `Pass` / `Fail`, ô tải minh chứng đính kèm và ô ghi chú.
* **Trạng thái lỗi & Quy tắc khóa cứng**: Ngay khi **bất kỳ 1 trong 4 điều kiện** được đánh dấu `Fail`, hệ thống hiển thị **Banner cảnh báo đỏ toàn chiều rộng** (`"NCC bị loại ngay lập tức theo quy tắc Bước 3 — Khóa hoàn toàn chức năng chấm điểm Bước 6"`), tự động chuyển trạng thái NCC sang `FAILED_EXCLUDED` và vô hiệu hóa mọi liên kết chấm điểm Scorecard/TOPSIS cho NCC đó.

### 6.2.4. `UI-04`: Bảng Ma trận Tương tác AHP & Phân bổ 14 Tiêu chí

* **Mục đích & Đối tượng**: Mô phỏng trung thực và nâng cấp trực quan hóa của Sheet 1 (`AHP_CR`) và Sheet 2 (`SubCriteria_Weights`) cho Hội đồng đánh giá và Sinh viên.
* **Bố cục màn hình**:
  * *Thanh công cụ trên cùng*: Chọn chế độ nhập (`1 chuyên gia` hoặc `Hội đồng K chuyên gia – Tổng hợp Trung bình nhân`), nút **"Nạp ví dụ Sheet 1 (`G16 - Purchasing management.xlsx`)"**, nút **"Nhập/Xuất `.xlsx`"**.
  * *Khối A – Ma trận So sánh Cặp $A_{n \times n}$*:
    * Ô đường chéo chính khóa cứng giá trị `1.00` (nền xám).
    * **15 ô tam giác trên** (nền vàng nhạt, chữ xanh lam theo quy ước Excel Sheet 1) cho phép chọn nhanh trên thanh kéo/dropdown thang Saaty (`1/9` đến `9`, bao gồm các mức trung gian `2, 4, 6, 8` hoặc giá trị thập phân khi tổng hợp trung bình nhân).
    * **15 ô tam giác dưới** tự động tính và hiển thị tức thì giá trị nghịch đảo $1/a_{ij}$ (chỉ đọc, chữ đen).
  * *Khối B – Bảng Chuẩn hóa & Đồng hồ Kiểm định Nhất quán ($CR$)*:
    * Hiển thị bảng ma trận chuẩn hóa $N$, vector trọng số $w_i$ (%), $WSV_i$, $CV_i$, $\lambda_{\max}$, $CI$, $RI$ và **Đồng hồ đo bán nguyệt (Gauge Chart) cho $CR$**: vùng xanh lục ($0\% \text{–} 9.99\%$) hiển thị `"CONSISTENT (CR < 10%)"`, vùng đỏ ($\ge 10\%$) hiển thị `"INCONSISTENT"`.
    * **Cơ chế tô sáng lỗi**: Khi $CR \ge 0.10$, các ô cặp $(i, j)$ có độ lệch $|a_{ij} - w_i/w_j|$ lớn nhất được tô viền đỏ nhấp nháy kèm bảng gợi ý điều chỉnh (`"Cặp C2–C3 đang có độ lệch cao nhất: nhập 5.00 trong khi tỷ lệ trọng số gợi ý 0.97"`); nút **"Khóa Trọng số sang Bước 6"** bị vô hiệu hóa hoàn toàn.
  * *Khối C – Công tắc Trọng số & Bảng 14 Tiêu chí Phụ (Sheet 2)*:
    * Điều khiển **Segmented Switch nổi bật** mô phỏng ô `B3`: `[ 1: Trọng số Đề xuất (30/20/20/10/10/10) ]` vs `[ 2: Trọng số AHP từ Ma trận trên ]` vs `[ 3: Tùy chỉnh Local Weight ]`.
    * Bảng 14 tiêu chí hiển thị đủ các cột: Nhóm tiêu chí, Tiêu chí phụ, Trọng số nội bộ (`Local weight`), Trọng số toàn cục (`Global weight`), Điểm quy đổi (`Global points / 100`), Điểm đề xuất (`Form points`), và Chênh lệch (`Difference` tô xanh/đỏ trực quan). Tổng cuối bảng luôn kiểm tra bằng `100.00`.

### 6.2.5. `UI-05`: Phiếu chấm điểm 100 Điểm & Báo cáo Phân tích Khoảng hụt

* **Mục đích & Đối tượng**: Giao diện chấm điểm chi tiết Bước 6 và đọc kết quả phân tích điểm yếu (tương ứng Bảng 15–19 PDF và Case Study *Roastery X*).
* **Bố cục màn hình**:
  * *Cột trái (60% chiều rộng) – Phiếu chấm điểm 14 Tiêu chí*:
    * Header chọn Bộ mẫu tiêu chí (`Chuẩn chung` / `Quán Cà phê – Xưởng rang xay` / `Mẫu tùy biến`), hiển thị nguồn trọng số đang dùng (`Proposed` hay `AHP`) và liên kết minh chứng Bước 5 đã tải lên.
    * Danh sách 6 nhóm – 14 tiêu chí: mỗi dòng hiển thị Tên tiêu chí, Nguồn dữ liệu minh chứng, Điểm tối đa nhóm (`Global points`), Bộ chọn điểm thô **1 đến 5** (kèm tooltip giải thích: `5 = Xuất sắc`, `4 = Tốt`, `3 = Trung bình`, `2 = Yếu`, `1 = Kém`), và Điểm có trọng số tự tính theo thời gian thực ($\text{Weight} \times \text{Score} / 5$). Các dòng có điểm $\le 3$ tự động gắn nhãn màu cam `"Cần cải thiện"`.
  * *Cột phải (40% chiều rộng) – Bảng Tổng kết, Radar Chart & Phê duyệt 3 cấp*:
    * Thẻ Tổng điểm lớn (VD: **`75.8 / 100`**) kèm Huy hiệu Hạng (**`Hạng B`**) và Khuyến nghị hành động tự động (Bảng 16). Nếu **Hạng C**, hiện nút bắt buộc **"Khởi tạo Kế hoạch CAPA"**; nếu **Hạng D**, hiện cảnh báo không đưa vào AVL.
    * **Biểu đồ Radar 6 trục (Radar Chart)** chồng hai lớp: vùng đường viền nét đứt = *Điểm tối đa của 6 nhóm (30/20/20/10/10/10)* và vùng tô màu = *Điểm đạt được của NCC* (VD *Roastery X*: `24.2; 14.4; 14.0; 9.0; 7.0; 7.2`).
    * **Bảng Phân tích Khoảng hụt (Gap Analysis)**: Sắp xếp 6 nhóm theo mức độ thiếu hụt giảm dần (VD với *Roastery X*: `Price & Cost` thiếu 6,0 điểm, `Quality` thiếu 5,8 điểm, `Delivery` thiếu 5,6 điểm) và liệt kê 5 tiêu chí đạt $\le 3$ điểm.
    * **Khu vực Ký duyệt 3 cấp (Bảng 17)**: 3 thẻ trạng thái tuần tự (`1. Người đánh giá` $\rightarrow$ `2. Trưởng bộ phận` $\rightarrow$ `3. Giám đốc`) kèm nút ký xác nhận theo đúng quyền RBAC.

### 6.2.6. `UI-06`: Phòng Thí nghiệm Mô phỏng TOPSIS & DEA

* **Mục đích & Đối tượng**: Không gian phân tích đa phương án (khi so sánh $\ge 5$ NCC hoặc học tập mô phỏng) và đánh giá hiệu quả biên DEA.
* **Bố cục màn hình**:
  * *Thanh "1-Click Demo" trên đầu trang*: Cho phép nạp tức thì 1 trong 3 kịch bản mẫu chuẩn:
    1. **Kịch bản 1 – AHP & Phân bổ 14 tiêu chí (`Sheet 1–2`)** (mở tại `UI-04` hoặc đồng bộ trọng số sang TOPSIS);
    2. **Kịch bản 2 – Case Study *Roastery X* (`75,8/100 – Hạng B`)** (nạp đầy đủ dữ liệu ngành Quán Cà phê vào `UI-05`);
    3. **Kịch bản 3 – TOPSIS 4 NCC A–D (`Sheet 3`)** (nạp ma trận $4 \times 4$, trọng số `0.40/0.30/0.20/0.10`, đơn vị `million VND`).
  * *Tab 1 – Mô phỏng TOPSIS*:
    * Bảng nhập ma trận quyết định $X$, hàng cấu hình trọng số $w_j$ (tự chuẩn hóa hoặc đồng bộ từ AHP), loại tiêu chí (`Benefit` / `Cost`) và đơn vị đo cấu hình được (`million VND`, `thousand VND`, `score 1-10`, `%`).
    * **Thanh trượt Phân tích Độ nhạy Trọng số (Sensitivity Analysis Sliders)**: Cho phép kéo thay đổi $w_j$ theo thời gian thực (tự động điều chỉnh tỷ lệ các trọng số còn lại để giữ $\sum w_j = 1$) và quan sát thứ hạng thay đổi tức thì.
    * **Cơ chế Cảnh báo Rank Reversal**: Nút "+ Thêm NCC giả lập" / "Ẩn bớt NCC" đi kèm banner thông báo nếu việc thay đổi tập phương án làm đảo thứ hạng giữa các NCC còn lại do $A^+$ và $A^-$ dịch chuyển.
    * **Biểu đồ trực quan**: (1) Biểu đồ cột nhóm so sánh khoảng cách $D_i^+$ (ngắn hơn là tốt) và $D_i^-$ (dài hơn là tốt); (2) Biểu đồ xếp hạng $C_i \in [0, 1]$ kèm bảng chi tiết các bước trung gian $R, V, A^+, A^-$ có thể mở rộng.
  * *Tab 2 – Mô phỏng DEA (CCR & BCC)*:
    * Bộ chọn mô hình (`CCR – Constant Returns to Scale` / `BCC – Variable Returns to Scale`) và định hướng (`Input-Oriented` / `Output-Oriented`).
    * Bảng cấu hình biến Input (mặc định: *Purchase price*, *Logistics cost*) và Output (mặc định: *Product acceptance rate %*, *OTIF rate %*) cùng bảng nhập giá trị các DMU.
    * **Cảnh báo cỡ mẫu DMU**: Tự động tính $n_{\min} = \max\{m \times s, 3(m+s)\}$. Nếu $n < n_{\min}$ (VD: $n < 12$ với mô hình $2 \times 2$), hiển thị hộp cảnh báo màu vàng cam giải thích nguy cơ quá nhiều DMU đạt $\theta = 1$ (giảm khả năng phân tách), chỉ chạy khi người dùng xác nhận chế độ mô phỏng.
    * **Biểu đồ Đường biên Hiệu quả DEA (DEA Efficiency Frontier & Score Chart)**: Trực quan hóa điểm $\theta^*$ của từng DMU, đánh dấu các DMU nằm trên đường biên ($\theta^* = 1$, ví dụ trên biểu đồ phân tán tỷ lệ Input/Output chuẩn hóa), kèm bảng **Peer tham chiếu ($\lambda_j^*$)** và **Mục tiêu cải thiện / Slacks** cho các NCC chưa đạt hiệu quả ($\theta^* < 1$).

---

# Chương 7: Yêu cầu Phi chức năng (`NFR-xx`)

Các yêu cầu phi chức năng được định nghĩa rõ ràng, đo lường được và là tiêu chuẩn bắt buộc khi kiểm định hệ thống:

| Mã NFR | Danh mục | Tiêu chuẩn & Chỉ số đo lường cụ thể |
| :--- | :--- | :--- |
| **`NFR-01`** | **Độ chính xác toán học** | Toàn bộ phép tính ma trận AHP ($w_i, \lambda_{\max}, CI, CR$), trọng số toàn cục 14 tiêu chí, điểm Scorecard 100, chuẩn hóa vector/khoảng cách Euclid TOPSIS ($R, V, D^+, D^-, C_i$) và bài toán LP DEA ($\theta^*, \lambda_j^*$, slacks) phải sử dụng số thực độ chính xác kép (`IEEE 754 float64` trên Python/NumPy và `NUMERIC(18,8)` trong PostgreSQL), đảm bảo **sai số tuyệt đối $< 10^{-6}$** so với kết quả tham chiếu từ Microsoft Excel (`G16 - Purchasing management.xlsx`). |
| **`NFR-02`** | **Cấu hình làm tròn hiển thị** | Giá trị lưu trữ nội bộ giữ tối thiểu 6–8 chữ số thập phân; giao diện cho phép người dùng cấu hình độ chính xác hiển thị (mặc định: trọng số `%` hiển thị `2` chữ số thập phân như `32.68%`; chỉ số `CI, CR, Ci, theta` hiển thị `4` hoặc `6` chữ số thập phân như `0.002228` hoặc `0.6608`). Phép cộng tổng điểm 14 tiêu chí phải kiểm soát sai số làm tròn hiển thị để tổng luôn khớp `100.00`. |
| **`NFR-03`** | **Hiệu năng tính toán mô hình** | Thời gian xử lý phía máy chủ (API latency P95) phải **$< 500\text{ ms}$** cho các tác vụ: tính toán ma trận AHP ($n \le 15$), cập nhật công tắc trọng số 14 tiêu chí, tính xếp hạng TOPSIS ($m \le 100$ NCC, $n \le 20$ tiêu chí) và giải bộ bài toán LP DEA CCR/BCC ($m \le 200$ DMU, tổng biến Input+Output $\le 10$). |
| **`NFR-04`** | **Hiệu năng tải trang & Độ trễ UI** | Thời gian tải trang đầu tiên (First Contentful Paint) của Cổng Học liệu và Dashboard **$< 2.0\text{ giây}$** trên mạng băng thông tiêu chuẩn. Phản hồi giao diện khi kéo thanh trượt phân tích độ nhạy TOPSIS hoặc chuyển công tắc `B3` phải **$< 100\text{ ms}$**. |
| **`NFR-05`** | **Hiệu năng Xuất/Nhập tệp** | Quá trình phân tích cú pháp tệp `.xlsx` nhập vào ($\le 10\text{ MB}$) và sinh tệp báo cáo `.xlsx` hoặc PDF A4 xuất ra phải hoàn thành trong **$< 3.0\text{ giây}$**. |
| **`NFR-06`** | **Bảo mật xác thực & Truyền tải** | Mọi kết nối Client–Server bắt buộc mã hóa HTTPS (TLS 1.3); mật khẩu băm bằng Argon2id hoặc bcrypt (cost $\ge 12$); phiên làm việc sử dụng JWT có thời hạn (`Access Token` $\le 30$ phút, `Refresh Token` quay vòng). |
| **`NFR-07`** | **Kiểm soát truy cập (RBAC)** | Thực thi chặt chẽ ma trận phân quyền cho 7 vai trò tại tầng API Backend (không chỉ ẩn nút trên Frontend). Nghiêm cấm leo thang đặc quyền: Sinh viên Sandbox không được truy cập dữ liệu doanh nghiệp thật; Người chấm điểm (Evaluator) không thể tự ký duyệt cấp Trưởng bộ phận hoặc Giám đốc (Separation of Duties – SoD). |
| **`NFR-08`** | **Audit Trail bất biến** | Mọi thao tác trọng yếu (thay đổi kết quả sàng lọc Bước 3, khóa trọng số AHP Bước 4, nộp/sửa Scorecard, ký duyệt 3 cấp AVL Bước 7, đóng/mở CAPA Bước 8) phải ghi vào bảng `audit_logs` dạng chỉ-thêm (`append-only`), không cho phép `UPDATE/DELETE` qua ứng dụng, có chuỗi băm SHA-256 (`prev_hash`) để phát hiện giả mạo dữ liệu lịch sử. |
| **`NFR-09`** | **Toàn vẹn dữ liệu & Ngăn chặn vượt cấp** | Áp dụng ràng buộc giao dịch ACID ở CSDL: không thể tạo hoặc nộp Scorecard Bước 6 nếu Bước 3 có bất kỳ điều kiện nào `Fail`; không thể chuyển lên AVL nếu chưa đủ 3 cấp phê duyệt hoặc điểm `< 55` (Hạng D). |
| **`NFR-10`** | **Ngôn ngữ & Thuật ngữ chuẩn hóa** | Giao diện sử dụng tiếng Việt chuẩn mực hành chính – chuỗi cung ứng, giữ nguyên các thuật ngữ chuyên ngành tiếng Anh đã chuẩn hóa trong báo cáo gốc (AHP, TOPSIS, DEA, DMU, OTIF, TCO, CAPA, AVL, CCR, BCC, CR, Rank Reversal) kèm chú giải tooltip song ngữ khi di chuột. |
| **`NFR-11`** | **Khả năng tương thích trình duyệt & Thiết bị** | Tương thích tốt trên 2 phiên bản mới nhất của Chrome, Edge, Firefox và Safari. Giao diện Responsive hỗ trợ màn hình Desktop ($\ge 1280 \times 720$) và Tablet ($\ge 768 \times 1024$) cho kịch bản kiểm tra đánh giá tại xưởng (on-site audit). |
| **`NFR-12`** | **Tương thích Microsoft Excel `.xlsx`** | Tệp `.xlsx` xuất ra phải mở được bình thường không lỗi định dạng/công thức trên Microsoft Excel 2016 trở lên, LibreOffice Calc và Google Sheets; bảo toàn đúng cấu trúc 3 sheet gốc (`AHP_CR`, `SubCriteria_Weights`, `TOPSIS_Example`) và công thức động. |
| **`NFR-13`** | **Khả dụng & Trải nghiệm người dùng (Usability)** | Hỗ trợ tự động lưu bản nháp (Auto-save) sau mỗi 30 giây khi đang chấm điểm phiếu 100 điểm hoặc nhập ma trận AHP lớn; thông báo lỗi phải chỉ rõ nguyên nhân và hướng khắc phục (VD: chỉ đích danh cặp tiêu chí mâu thuẫn khi $CR \ge 0.10$). Đạt tiêu chuẩn tương phản màu sắc tối thiểu WCAG 2.1 Level AA. |
| **`NFR-14`** | **Sao lưu & Khả năng sẵn sàng** | Thời gian hoạt động cam kết (Uptime) $\ge 99.5\%$ trong giờ làm việc/học tập; sao lưu tự động CSDL hàng ngày với mục tiêu khôi phục RPO $\le 1\text{ giờ}$ và RTO $\le 4\text{ giờ}$. |

---

# Chương 8: Ma trận Truy xuất Nguồn gốc Yêu cầu (RTM) & Kịch bản Kiểm thử Nghiệm thu (UAT)

## 8.1. Ma trận Truy xuất Nguồn gốc Yêu cầu (Requirements Traceability Matrix – RTM)

Bảng RTM dưới đây ánh xạ đầy đủ từng thành phần trong tài liệu nguồn (`Group 16 - Midterm.pdf` và `G16 - Purchasing management.xlsx`) sang các mô-đun chức năng (`FR-BP`, `FR-CALC`), quy tắc nghiệp vụ (`BR`), màn hình (`UI`), yêu cầu phi chức năng (`NFR`) và kịch bản kiểm thử (`TC`).

### 8.1.1. Truy xuất từ Tài liệu Nghiên cứu (`Group 16 - Midterm.pdf`)

| Nguồn trong `Group 16 - Midterm.pdf` | Nội dung cốt lõi cần số hóa | Mã Yêu cầu Chức năng / Quy tắc | Màn hình & NFR liên quan | Mã Test Case |
| :--- | :--- | :--- | :--- | :--- |
| **Mục 1.3 & 2.3; Bảng 11** (tr. 1, 3, 21) | Câu truy vấn Scopus; thống kê 1.098 bài báo (AHP 160 – 14,57%, DEA 122 – 11,11%, TOPSIS 101 – 9,20%), 339 bài Fuzzy, 161 bài DEA | `FR-BP-07` (Cổng Học liệu Scopus & Thống kê nghiên cứu) | `UI-01`, `NFR-10` | `TC-15` |
| **Nomenclature & Glossary** (tr. 6–8) | Từ điển ký hiệu ($\lambda_{\max}, CI, CR, RI, A^+, A^-, C_i, \theta, W_j, S_j$) & thuật ngữ (MCDM, OTIF, TCO, CAPA, AVL, CCR, BCC) | `FR-BP-07` (Từ điển thuật ngữ tương tác KaTeX) | `UI-01`, `NFR-10` | `TC-15` |
| **Mục 3.1; Bảng 1–5; Hình 1–4** (tr. 3–13) | Phương pháp AHP: thang 1–9 Saaty, tổng hợp $K$ chuyên gia bằng trung bình nhân, chuẩn hóa cột, $WSV_i, CV_i, \lambda_{\max}, CI, RI$ ($n=1..10$), $CR < 0.10$, gợi ý cặp mâu thuẫn | `FR-CALC-01`, `FR-CALC-02`, `FR-CALC-03`, `FR-CALC-04`, `BR-04`, `BR-05`, `BR-06` | `UI-04`, `NFR-01`, `NFR-03` | `TC-03`, `TC-04`, `TC-05` |
| **Mục 3.2; Bảng 6–7; Hình 5–7** (tr. 14–16) | Phương pháp TOPSIS: 6 bước ($X, R, V, A^+, A^-, D^+, D^-, C_i$, Rank), Benefit vs Cost, ví dụ 4 NCC A–D, lưu ý đơn vị tiền tệ & Rank Reversal | `FR-CALC-07`, `FR-CALC-08`, `FR-CALC-09`, `BR-09` | `UI-06`, `NFR-01`, `NFR-03` | `TC-09`, `TC-10` |
| **Mục 3.3; Bảng 8–9** (tr. 16–20) | Phương pháp DEA: mô hình LP CCR (CRS) & BCC (VRS, $\sum \lambda_j = 1$), Input/Output định hướng, 2 Input – 2 Output mặc định, quy tắc cỡ mẫu $n \ge \max\{m \times s, 3(m+s)\}$ | `FR-CALC-10`, `FR-CALC-11`, `BR-10` | `UI-06`, `NFR-01`, `NFR-03` | `TC-11` |
| **Mục 4; Bảng 10** (tr. 20–22) | Bảng so sánh AHP – TOPSIS – DEA; phân vai trò theo lớp (AHP $\rightarrow$ Bước 4, Scorecard/TOPSIS $\rightarrow$ Bước 6 với gợi ý $\ge 5$ NCC, DEA $\rightarrow$ định kỳ) | `FR-BP-07`, `BR-09`, `BR-10` | `UI-01`, `UI-06` | `TC-15` |
| **Mục 5; Bảng 12; Hình 8** (tr. 22–24) | Quy trình 8 bước từ phân loại NCC (Bước 1), lập Hội đồng $\ge 3$ người (Bước 2) đến giám sát định kỳ (Bước 8) | `FR-BP-01`, `FR-BP-02`, `FR-BP-06`, `BR-01`, `BR-02` | `UI-03`, `NFR-07`, `NFR-09` | `TC-01` |
| **Mục 6.1; Bảng 13–14** (tr. 24–25) | Thông tin chung phiếu đánh giá & 4 điều kiện bắt buộc Pass/Fail (rớt 1 $\rightarrow$ loại thẳng, khóa chấm điểm) | `FR-BP-03`, `BR-03` | `UI-03`, `NFR-09` | `TC-02` |
| **Mục 6.1; Bảng 15–17** (tr. 25–28) | Bộ tiêu chí chuẩn 6 nhóm – 14 tiêu chí (100 điểm), thang chấm 1–5, công thức $\text{Weight}\times\text{Score}/5$, phân hạng A/B/C/D, CAPA cho C, ký duyệt 3 cấp & AVL | `FR-BP-04`, `FR-BP-05`, `FR-BP-06`, `FR-CALC-06`, `BR-07`, `BR-08`, `BR-11`, `BR-12` | `UI-02`, `UI-05`, `NFR-07`, `NFR-08` | `TC-08`, `TC-12`, `TC-13` |
| **Mục 6.2; Hình 9–10** (tr. 28–29) | Liên kết trọng số nhóm sang 14 tiêu chí phụ (`Global = Group * Local`), công tắc chuyển giữa Proposed và AHP | `FR-CALC-05`, `BR-05` | `UI-04`, `NFR-01` | `TC-06`, `TC-07` |
| **Mục 6.3; Bảng 18–19** (tr. 29–31) | Tùy biến ngành Quán Cà phê / Xưởng rang xay & Case Study *Roastery X* (`75,8/100` – Hạng B, điểm nhóm `24.2; 14.4; 14.0; 9.0; 7.0; 7.2`, 5 tiêu chí yếu đạt 3 điểm) | `FR-BP-04`, `FR-BP-07`, `FR-CALC-06` | `UI-05`, `UI-06` | `TC-08`, `TC-15` |
| **Mục 7–8** (tr. 31–32) | Đề xuất phân lớp mô hình cho doanh nghiệp vừa/nhỏ vs lớn, lưu ý dữ liệu giả lập & cô lập Sandbox vs Dữ liệu thật | `FR-BP-07`, `BR-13` | `UI-01`, `UI-06`, `NFR-10` | `TC-10`, `TC-15` |

### 8.1.2. Truy xuất từ Workbook Mô hình (`G16 - Purchasing management.xlsx`)

| Sheet & Khối ô trong Excel | Công thức & Logic thực tế trong Workbook | Đối chiếu sai biệt PDF (nếu có) | Yêu cầu / Module Hệ thống | Mã Test Case |
| :--- | :--- | :--- | :--- | :--- |
| **Sheet 1: `AHP_CR`** (Khối A: `A5:G12`) | Ma trận $6 \times 6$ (`B6:G11`), nhập 15 ô tam giác trên, đường chéo `=1`, tam giác dưới `=1/...`, tổng cột `=SUM(B6:B11)` (`3; 5.5; 5.5; 10; 10; 10`) | PDF Bảng 5 ghi nháp `C6:H11` nhưng Hình 2 & Excel thực tế dùng `B6:G11` | `FR-CALC-01`, `FR-CALC-04`, `FR-CALC-12` | `TC-03`, `TC-14` |
| **Sheet 1: `AHP_CR`** (Khối B: `A14:J22`) | Chuẩn hóa `=B6/B$12`, trọng số `=AVERAGE(B16:G16)` (`32.68%; 18.84%; 18.84%; 9.88%; 9.88%; 9.88%`), $WSV_i$, $CV_i = I16/H16$ | Lời văn nháp trang 20 PDF ghi nhầm `35.37%` ở tên sheet nháp cũ; hệ thống chuẩn hóa theo Excel & Hình 3 (`32.68%`) | `FR-CALC-02`, `FR-CALC-04` | `TC-03`, `TC-14` |
| **Sheet 1: `AHP_CR`** (Khối C: `A24:E34`) | `n = COUNTA(A6:A11) = 6`, $\lambda_{\max} = \text{AVERAGE}(J16:J21) = 6.013811$, $CI = 0.002762$, `RI = INDEX(E25:E34,MATCH(B25,D25:D34,0)) = 1.24`, $CR = 0.002228 \approx 0.22\% < 10\%$ | PDF Bảng 5 ghi `VLOOKUP` và `6.0144`; hệ thống dùng `INDEX/MATCH` đúng Excel cho `6.013811` & `CR = 0.002228` | `FR-CALC-03`, `FR-CALC-04`, `BR-04`, `NFR-01` | `TC-03`, `TC-05`, `TC-14` |
| **Sheet 2: `SubCriteria_Weights`** (Khối công tắc `B3` & `A5:D12`) | `B3` nhận giá trị `1` (Proposed) hoặc `2` (AHP từ `AHP_CR!H16:H21`), hàm `=CHOOSE($B$3,B6,C6)` | Khớp hoàn toàn Hình 9 PDF | `FR-CALC-05`, `FR-CALC-12`, `UI-04` | `TC-06`, `TC-07`, `TC-14` |
| **Sheet 2: `SubCriteria_Weights`** (Khối 14 dòng `A14:H30`) | `Local weight` (`15/30..4/10`), `Global weight = INDEX(...) * Local`, `Global points = D16*100`, `Difference = E16-F16`, `SUMIF` kiểm tra tổng nội bộ nhóm `=100%` | Khớp hoàn toàn Hình 10 PDF (`15,8,7,12,8,10,5,5,5,5,5,5,6,4 = 100`) | `FR-CALC-05`, `FR-CALC-06`, `BR-05`, `FR-CALC-12` | `TC-06`, `TC-07`, `TC-14` |
| **Sheet 3: `TOPSIS_Example`** (Bước 1–6: `A4:G40`) | `SQRT(SUMSQ(...))`, $r_{ij}$, $v_{ij} = w_j \times r_{ij}$, $A^+/A^-$ phân biệt `Benefit/Cost`, `SQRT(SUMXMY2(...))` tính $D^+, D^-$, $C_i$, `RANK`, `INDEX/MATCH` (`Supplier B` #1 `0.6608`) | Excel ghi `Price (million VND)` còn lời văn PDF tr.24 ghi `thousand VND`; hệ thống hỗ trợ cấu hình đơn vị tiền tệ linh hoạt | `FR-CALC-07`, `FR-CALC-08`, `FR-CALC-09`, `FR-CALC-12`, `UI-06`, `NFR-01` | `TC-09`, `TC-10`, `TC-14` |

---

## 8.2. Danh sách 15 Kịch bản Kiểm thử Nghiệm thu (UAT Test Cases: `TC-01` – `TC-15`)

| Mã TC | Tên kịch bản & Phạm vi | Điều kiện tiên quyết & Dữ liệu đầu vào cụ thể | Các bước thực hiện | Kết quả kỳ vọng chính xác |
| :--- | :--- | :--- | :--- | :--- |
| **`TC-01`** | **Phân loại Bước 1 & Ràng buộc Hội đồng $\ge 3$ thành viên (Bước 2)** | Tài khoản `HEAD_PURCHASING` đăng nhập; tạo kỳ đánh giá mới cho NCC mặt hàng *Hạt cà phê rang* (giá trị lớn, rủi ro nguồn cung cao). | 1. Chọn phân loại `Strategic` ở Bước 1.<br>2. Chuyển sang Bước 2, chỉ chọn `2` thành viên (`Purchasing`, `QA`) và nhấn `Chốt Hội đồng`.<br>3. Thêm thành viên thứ 3 (`Finance`) và nhấn `Chốt Hội đồng`. | - Bước 1 gán độ sâu `FULL_ONSITE_AUDIT`.<br>- Khi chỉ có 2 thành viên: hệ thống chặn và báo lỗi `"Hội đồng phải có tối thiểu 3 thành viên"`.<br>- Khi đủ 3 thành viên: lưu thành công, `is_valid_quorum = true`, mở khóa Bước 3. |
| **`TC-02`** | **Cổng sàng lọc bắt buộc Bước 3 (Pass/Fail Gatekeeper)** | Có 2 NCC: `NCC-Pass` đạt cả 4 điều kiện Bảng 14; `NCC-Fail` đạt ĐK 1, 3, 4 nhưng **Fail ĐK 2** (vi phạm nghiêm trọng môi trường trong 3 năm gần nhất). | 1. Với `NCC-Pass`: chọn `Pass` cả 4 ô và lưu.<br>2. Với `NCC-Fail`: chọn `Fail` ở ĐK 2, nhập lý do và lưu.<br>3. Thử truy cập màn hình `UI-05` (hoặc gọi API `POST .../scorecard`) cho `NCC-Fail`. | - `NCC-Pass` có `overall_pass = true`, nút chấm điểm Bước 6 được mở.<br>- `NCC-Fail` bị chuyển ngay sang trạng thái `FAILED_EXCLUDED`.<br>- Nút chấm điểm Bước 6 trên UI bị vô hiệu hóa; gọi API trực tiếp trả về HTTP `403` (`ERR_SCREENING_FAILED_LOCKED`). |
| **`TC-03`** | **Tính toán AHP chuẩn khớp 100% Sheet 1 (`AHP_CR`)** | Mở `UI-04` với $n = 6$ nhóm (`C1..C6`). Nhập đúng 15 ô tam giác trên từ `AHP_CR!B6:G11`: `C1` vs `(C2,C3,C4,C5,C6)` = `(2,2,3,3,3)`; `C2` vs `(C3,C4,C5,C6)` = `(1,2,2,2)`; `C3` vs `(C4,C5,C6)` = `(2,2,2)`; `C4` vs `(C5,C6)` = `(1,1)`; `C5` vs `C6` = `1`. | 1. Nhập 15 giá trị tam giác trên.<br>2. Nhấn `Tính toán & Kiểm định CR`.<br>3. Nhấn `Khóa Trọng số`. | - Tam giác dưới tự điền nghịch đảo (`0.5000, 0.3333...`).<br>- Tổng cột $S_j$: `3.0000; 5.5000; 5.5000; 10.0000; 10.0000; 10.0000`.<br>- Trọng số $w_i$: **`32.68%; 18.84%; 18.84%; 9.88%; 9.88%; 9.88%`** (`0.326768; 0.188384; 0.188384; 0.098822; 0.098822; 0.098822`).<br>- $\lambda_{\max} = \mathbf{6.013811}$; $CI = \mathbf{0.002762}$; $RI = \mathbf{1.24}$; $CR = \mathbf{0.002228}$ (`0.22% < 10%`).<br>- Trạng thái `CONSISTENT`, khóa trọng số thành công. |
| **`TC-04`** | **AHP tổng hợp đa chuyên gia (Trung bình nhân) & Biên $n=2$** | Chế độ Hội đồng $K = 3$ chuyên gia; riêng cặp `C1-C2` chuyên gia 1 chấm `1`, chuyên gia 2 chấm `2`, chuyên gia 3 chấm `4`. Ngoài ra test ma trận nhỏ $n=2$ (`RI = 0`). | 1. Gửi 3 ma trận chuyên gia lên `/ahp/calculate`.<br>2. Tạo phiên Sandbox $n = 2$ tiêu chí với cặp `C1-C2 = 3`. | - Giá trị đồng thuận `C1-C2` tính đúng $(1 \times 2 \times 4)^{1/3} = \mathbf{2.000000}$.<br>- Với trường hợp $n = 2$ ($RI = 0.00$), hệ thống không bị lỗi chia cho `0`, trả về `CR = 0.0000` và `CONSISTENT`. |
| **`TC-05`** | **AHP không nhất quán ($CR \ge 0.10$) bị chặn khóa & gợi ý cặp mâu thuẫn** | Nhập ma trận $6 \times 6$ có mâu thuẫn tuần hoàn mạnh: `C1-C2 = 5`, `C2-C3 = 5`, `C1-C3 = 1/5` (`0.2`); các cặp với `C4,C5,C6` giữ nguyên như `TC-03` (`C1` với `C4..C6` = `3`, `C2..C3` với `C4..C6` = `2`, `C4..C6` với nhau = `1`). | 1. Nhấn `Tính toán & Kiểm định CR`.<br>2. Quan sát UI và thử nhấn/gọi API `Khóa Trọng số`. | - $\lambda_{\max} = \mathbf{7.812667}$, $CI = \mathbf{0.362533}$, $RI = 1.24$, $CR = \mathbf{0.292366}$ (`29.24% >= 10%`).<br>- Đồng hồ đo chuyển đỏ, trạng thái `INCONSISTENT`.<br>- Tô sáng gợi ý cặp mâu thuẫn hàng đầu: `C2-C3` ($|a_{23}-w_2/w_3| = 4.0298$) và `C1-C2` ($3.7817$).<br>- Nút `Khóa Trọng số` bị chặn; gọi API trả về HTTP `422`. |
| **`TC-06`** | **Công tắc `SubCriteria_Weights` chế độ `B3 = 1` (Proposed)** | Phiên AHP từ `TC-03` đã tính xong. Tại Khối C màn hình `UI-04`, đặt công tắc nguồn trọng số ở chế độ **`1 = Proposed`**. | 1. Chọn chế độ `1`.<br>2. Kiểm tra bảng 14 tiêu chí phụ. | - Trọng số nhóm sử dụng: `30%, 20%, 20%, 10%, 10%, 10%`.<br>- 14 điểm toàn cục (`Global points`) xuất ra chính xác từng số: **`15, 8, 7, 12, 8, 10, 5, 5, 5, 5, 5, 5, 6, 4`**, tổng $= \mathbf{100.00}$.<br>- Tất cả cột `Difference = 0.00`. |
| **`TC-07`** | **Công tắc `SubCriteria_Weights` chuyển sang `B3 = 2` (AHP Sheet 1)** | Tiếp nối `TC-06`, gạt công tắc sang chế độ **`2 = AHP (Sheet 1)`** (trọng số `32.68%; 18.84%; 18.84%; 9.88%; 9.88%; 9.88%`). | 1. Chọn chế độ `2` (hoặc gọi `PATCH .../weights/mode` với `weight_source_mode: 2`).<br>2. Đối chiếu bảng 14 dòng. | - 14 điểm toàn cục cập nhật tức thì thành: **`16.34; 8.71; 7.62; 11.30; 7.54; 9.42; 4.71; 4.71; 4.94; 4.94; 4.94; 4.94; 5.93; 3.95`**, tổng $= \mathbf{100.00}$.<br>- Cột `Difference` hiển thị đúng: `+1.34; +0.71; +0.62; -0.70; -0.46; -0.58; -0.29; -0.29; -0.06; -0.06; -0.06; -0.06; -0.07; -0.05`. |
| **`TC-08`** | **Case Study *Roastery X* trên Phiếu 100 điểm & Phân tích Khoảng hụt (`UI-05`)** | Chọn mẫu `Ngành Quán Cà phê / Xưởng rang xay`, nguồn trọng số `B3 = 1` (`100` điểm). Nhập 14 điểm thô của *Roastery X* (Bảng 19 PDF): `C1: (4, 5, 3)`, `C2: (4, 3)`, `C3: (3, 4, 4)`, `C4: (5, 4)`, `C5: (4, 3)`, `C6: (4, 3)`. | 1. Nhập đủ 14 điểm thô.<br>2. Nhấn `Lưu & Tính kết quả`. | - Tổng điểm từng nhóm: `C1 = 24.2/30` (gap `5.8`), `C2 = 14.4/20` (gap `5.6`), `C3 = 14.0/20` (gap `6.0`), `C4 = 9.0/10` (gap `1.0`), `C5 = 7.0/10` (gap `3.0`), `C6 = 7.2/10` (gap `2.8`).<br>- Tổng điểm chung = **`75.80 / 100`** $\rightarrow$ **Hạng B** (*Chấp nhận, tái đánh giá hàng năm*).<br>- Bảng điểm yếu liệt kê đúng 5 tiêu chí đạt 3 điểm (`Khiếu nại`, `Giao gấp giờ cao điểm`, `Giá so với thị trường`, `Tài chính`, `Dự phòng thiếu hụt`). |
| **`TC-09`** | **Xếp hạng TOPSIS 4 NCC A–D chuẩn Sheet 3 (`TOPSIS_Example`)** | Mở `UI-06` Tab TOPSIS. Trọng số `[0.40, 0.30, 0.20, 0.10]`, loại `[Benefit, Benefit, Cost, Benefit]`. Ma trận $X$: `A=[8,7,50,8]`, `B=[9,9,65,7]`, `C=[7,8,45,6]`, `D=[6,6,40,9]`. | 1. Nhấn `Chạy TOPSIS` (hoặc nạp từ nút `1-Click Demo`).<br>2. Kiểm tra $A^+, A^-, D^+, D^-, C_i$ và Rank. | - Vector norm: `[15.1658, 15.1658, 101.7349, 15.1658]`.<br>- $A^+ = (0.2374, 0.1780, 0.0786, 0.0593)$; $A^- = (0.1583, 0.1187, 0.1278, 0.0396)$.<br>- Kết quả xếp hạng chính xác:<br>  * **#1 `Supplier B`**: $D^+=0.0509, D^-=0.0991, C_i = \mathbf{0.6608}$<br>  * **#2 `Supplier A`**: $D^+=0.0519, D^-=0.0649, C_i = \mathbf{0.5559}$<br>  * **#3 `Supplier C`**: $D^+=0.0605, D^-=0.0617, C_i = \mathbf{0.5049}$<br>  * **#4 `Supplier D`**: $D^+=0.0989, D^-=0.0530, C_i = \mathbf{0.3488}$ |
| **`TC-10`** | **Phân tích độ nhạy trọng số TOPSIS & Cảnh báo Rank Reversal** | Từ kết quả `TC-09` (tổng trọng số luôn $= 1.00$). | 1. Kéo thanh trượt trọng số `Price` lên `0.45` (đặt bộ `[0.25, 0.20, 0.45, 0.10]`).<br>2. Khôi phục trọng số gốc và bấm `Ẩn/Xóa Supplier D` hoặc thêm phương án mới. | - Khi trọng số Price $= 0.45$: **`Supplier C` vươn lên Hạng 1 (`0.6696`)**, `Supplier D` Hạng 2 (`0.6395`), `Supplier A` Hạng 3 (`0.5838`), `Supplier B` xuống Hạng 4 (`0.3638`).<br>- Khi thay đổi tập NCC, hệ thống hiển thị cảnh báo **Rank Reversal** giải thích sự dịch chuyển của $A^+/A^-$ và tính lại `Ci` (`Supplier B = 0.6240`, `A = 0.4656`, `C = 0.4299` khi bỏ `D`). |
| **`TC-11`** | **Cảnh báo cỡ mẫu DEA $< 12$ ($2 \times 2$) & Giải LP CCR/BCC** | Mở `UI-06` Tab DEA với 2 Input (*Purchase price, Logistics cost*) và 2 Output (*Acceptance rate %, OTIF %*). | 1. Nạp danh sách `8` DMU ($< 12$) và bấm `Chạy DEA CCR`.<br>2. Bổ sung đủ `12` DMU và chạy lại cả chế độ `CCR` và `BCC`. | - Với 8 DMU: Hệ thống bật banner cảnh báo cỡ mẫu $n = 8 < \max\{2 \times 2, 3(2+2)\} = 12$.<br>- Với 12 DMU: Không còn cảnh báo cỡ mẫu; bộ giải LP trả về $\theta^* \in (0, 1]$, danh sách Peer $\lambda_j^* > 0$, Slacks cho mọi DMU không đạt chuẩn và thời gian API $< 500\text{ ms}$. |
| **`TC-12`** | **Phân hạng C bắt buộc tạo CAPA & Hạng D bị chặn khỏi AVL** | Hai NCC đã qua Bước 3: `NCC-C` có điểm tổng kết `62.0/100` (có 3 tiêu chí $\le 3$ điểm); `NCC-D` có điểm tổng kết `50.0/100`. | 1. Lưu Scorecard `NCC-C` và tiến hành phê duyệt đưa vào AVL.<br>2. Lưu Scorecard `NCC-D` và thử thêm vào AVL. | - `NCC-C` gán **Hạng C** (*Hợp tác có điều kiện*), hệ thống **bắt buộc tạo bản ghi CAPA** chứa 3 tiêu chí yếu và đặt `next_review_date = +6 tháng` mới cho phép vào AVL trạng thái `CONDITIONAL_CAPA`.<br>- `NCC-D` gán **Hạng D**, hệ thống khóa chức năng thêm vào AVL và gắn đề xuất `Ngừng hợp tác`. |
| **`TC-13`** | **Phê duyệt 3 cấp AVL, RBAC Separation of Duties & Audit Trail** | Phiếu chấm điểm *Roastery X* (`75.8/100` – Hạng B) ở trạng thái `SUBMITTED`. | 1. Dùng tài khoản `COMMITTEE_MEMBER` (người chấm) thử gọi API ký duyệt Cấp 2 & Cấp 3.<br>2. Thực hiện ký tuần tự đúng vai trò: Cấp 1 (`Evaluator`) $\rightarrow$ Cấp 2 (`Head of Purchasing`) $\rightarrow$ Cấp 3 (`Director`).<br>3. Kiểm tra bảng `audit_logs` và `approved_vendor_list`. | - Bước 1 bị từ chối với HTTP `403 Forbidden` (vi phạm RBAC / SoD).<br>- Bước 2 không thể ký Cấp 3 trước khi Cấp 2 hoàn tất.<br>- Sau khi đủ 3 cấp ký duyệt: *Roastery X* xuất hiện trên AVL (`UI-02`) với Hạng B (`next_review_date = +12 tháng`), `audit_logs` lưu đủ 3 bản ghi bất biến kèm `signature_hash` và `prev_hash`. |
| **`TC-14`** | **Nhập/Xuất tệp `.xlsx` bảo toàn công thức 3 sheet gốc** | Tệp nguồn `D:\dev\logistic\G16 - Purchasing management.xlsx` trên máy người dùng. | 1. Upload tệp lên `POST /api/v1/workbooks/import`.<br>2. Chỉnh công tắc `B3 = 2` trên hệ thống và gọi `GET .../workbooks/export`.<br>3. Mở tệp tải về bằng Excel/`openpyxl`. | - Import thành công, đọc đúng 3 sheet (`AHP_CR`, `SubCriteria_Weights`, `TOPSIS_Example`) với `CR = 0.002228` và `Supplier B Ci = 0.6608`.<br>- Tệp export giữ nguyên công thức Excel sống (`=1/...`, `=AVERAGE(...)`, `=CHOOSE($B$3,...)`, `=SQRT(SUMXMY2(...))`) và giá trị ô `B3 = 2` cập nhật chuẩn xác. |
| **`TC-15`** | **Cổng Học liệu Scopus, 1-Click Demo, Hiệu năng & Responsive** | Môi trường trình duyệt Desktop ($1440 \times 900$) và Tablet ($768 \times 1024$). | 1. Truy cập `UI-01`, kiểm tra số liệu Scopus và thử tìm kiếm từ điển.<br>2. Nhấn lần lượt 3 nút `1-Click Demo`.<br>3. Đo thời gian phản hồi API AHP/TOPSIS/DEA và kiểm tra layout trên Tablet. | - `UI-01` hiển thị đúng 1.098 bài (AHP 160 – 14,57%, DEA 122 – 11,11%, TOPSIS 101 – 9,20%), KaTeX render không lỗi.<br>- 3 kịch bản `1-Click Demo` nạp trọn vẹn trong $< 1\text{ s}$.<br>- API tính toán $< 500\text{ ms}$; giao diện trên Tablet không vỡ khung hay tràn ngang. |
