-- ============================================================================
-- Migration 0002: Comprehensive Production & Academic Seed Data
-- Demo Password for all seeded accounts: "demo1234"
-- ============================================================================

INSERT OR IGNORE INTO roles (id, code, name_vi, description_vi, permissions_json) VALUES
  ('role-lecturer', 'LECTURER_ADMIN', 'Giảng viên / Quản trị Học thuật (ACT-01)', 'Quản trị toàn hệ thống, biên tập Cổng học liệu, kiểm duyệt Sandbox và giám sát quy trình.', '["*"]'),
  ('role-student', 'STUDENT_SANDBOX', 'Sinh viên / Học viên Thực hành (ACT-02)', 'Truy cập Cổng học liệu, thực hành AHP/Scorecard/TOPSIS/DEA trong Sandbox (cô lập khỏi dữ liệu thật).', '["academic:read","sandbox:*","excel:*"]'),
  ('role-head', 'HEAD_PURCHASING', 'Trưởng phòng Mua hàng (ACT-03)', 'Khởi tạo kỳ đánh giá, thành lập Hội đồng (>=3 thành viên), khóa trọng số AHP, ký duyệt Cấp 2.', '["cycles:*","committee:*","ahp:*","weights:*","approve:l2","avl:read","capa:*"]'),
  ('role-purchasing', 'PURCHASING_LEGAL', 'Chuyên viên Mua hàng / Pháp chế (ACT-04)', 'Phân loại Bước 1, chấm sàng lọc Bước 3 Pass/Fail, tải minh chứng Bước 5, ghi nhận KPI Bước 8.', '["cycles:create","screening:*","evidences:*","monitoring:*","capa:read"]'),
  ('role-committee', 'COMMITTEE_MEMBER', 'Thành viên Hội đồng Đánh giá (ACT-05)', 'Nhập ma trận so sánh cặp AHP Bước 4, chấm điểm Scorecard Bước 6, ký xác nhận Cấp 1.', '["ahp:calculate","scorecard:*","topsis:*","dea:*","approve:l1"]'),
  ('role-director', 'DIRECTOR', 'Ban Giám đốc / Quản lý cấp cao (ACT-06)', 'Phê duyệt Cấp 3 đưa NCC vào sổ AVL chính thức, phê chuẩn ngừng hợp tác Hạng D, xem Dashboard.', '["dashboard:read","avl:*","approve:l3","audit:read"]'),
  ('role-supplier', 'SUPPLIER', 'Nhà cung cấp — Cổng Đối tác (ACT-07)', 'Xem kết quả xếp hạng của chính mình, nộp minh chứng khắc phục CAPA và hồ sơ tái đánh giá.', '["portal:self","capa:submit"]');

INSERT OR IGNORE INTO suppliers (id, supplier_code, name, tax_code, industry, item_category, kraljic_class, contact_name, contact_email, contact_phone, address, status) VALUES
  ('sup-roastery-x', 'SUP-ROAST-X', 'Roastery X (Coffee Beans)', '0109823411', 'F&B — Xưởng rang xay cà phê', 'Hạt cà phê rang (Roasted coffee beans)', 'STRATEGIC', 'Nguyễn Minh Khôi', 'sales@roasteryx.vn', '024-3856-9911', 'KCN Quang Minh, Mê Linh, Hà Nội', 'ACTIVE_AVL'),
  ('sup-highland', 'SUP-HIGH-01', 'Highland Arabica Specialty Co.', '0314567890', 'F&B — Xưởng rang xay cà phê', 'Hạt Arabica Cầu Đất đặc sản', 'STRATEGIC', 'Trần Quỳnh Anh', 'b2b@highlandarabica.vn', '0263-3821-445', 'TP. Đà Lạt, Lâm Đồng', 'ACTIVE_AVL'),
  ('sup-mekong', 'SUP-MEKG-02', 'Mekong Coffee Beans JSC', '0309988776', 'F&B — Xưởng rang xay cà phê', 'Hạt Robusta phối trộn', 'LEVERAGE', 'Lê Hoàng Nam', 'supplier@mekongbeans.vn', '028-3912-6677', 'KCN Tân Bình, TP. Hồ Chí Minh', 'CONDITIONAL'),
  ('sup-delta-pack', 'SUP-DELT-03', 'Delta Eco Packaging Ltd.', '0107766554', 'Bao bì & Vật tư tiêu hao', 'Bao bì giấy kraft có van 1 chiều', 'LEVERAGE', 'Phạm Thu Hà', 'contact@deltaecopack.vn', '024-3771-2233', 'Long Biên, Hà Nội', 'PROSPECT'),
  ('sup-saigon-fail', 'SUP-SGRW-04', 'Saigon Roast Works (Failed Screening)', '0311223344', 'F&B — Xưởng rang xay cà phê', 'Hạt cà phê rang phổ thông', 'ROUTINE', 'Võ Văn Bình', 'info@saigonroast.vn', '028-3888-1199', 'Bình Chánh, TP. Hồ Chí Minh', 'DISQUALIFIED');

INSERT OR IGNORE INTO users (id, email, password_hash, full_name, department, role_id, supplier_id) VALUES
  ('u-lecturer-01', 'lecturer@vnuis.edu.vn', 'pbkdf2$766e7569732d6731362d736565642d73616c742d32303236$fcab169efcf9b8a0caee9c6695423efd02072d5e4fa7ccf903156b9a743276e0', 'TS. Hồ Nguyên Như Ý', 'Academic', 'role-lecturer', NULL),
  ('u-student-01', 'student@vnuis.edu.vn', 'pbkdf2$766e7569732d6731362d736565642d73616c742d32303236$fcab169efcf9b8a0caee9c6695423efd02072d5e4fa7ccf903156b9a743276e0', 'Lưu Bảo Châu (Nhóm 16)', 'Academic', 'role-student', NULL),
  ('u-head-01', 'head.purchasing@company.vn', 'pbkdf2$766e7569732d6731362d736565642d73616c742d32303236$fcab169efcf9b8a0caee9c6695423efd02072d5e4fa7ccf903156b9a743276e0', 'Nguyễn Đức Minh (Head of Purchasing)', 'Purchasing', 'role-head', NULL),
  ('u-purchasing-01', 'purchasing.legal@company.vn', 'pbkdf2$766e7569732d6731362d736565642d73616c742d32303236$fcab169efcf9b8a0caee9c6695423efd02072d5e4fa7ccf903156b9a743276e0', 'Trần Hà Anh (Purchasing / Legal)', 'Legal', 'role-purchasing', NULL),
  ('u-committee-qa', 'qa.committee@company.vn', 'pbkdf2$766e7569732d6731362d736565642d73616c742d32303236$fcab169efcf9b8a0caee9c6695423efd02072d5e4fa7ccf903156b9a743276e0', 'Vũ Thị Ngọc Huyền (QA Lead)', 'QA', 'role-committee', NULL),
  ('u-committee-fin', 'finance.committee@company.vn', 'pbkdf2$766e7569732d6731362d736565642d73616c742d32303236$fcab169efcf9b8a0caee9c6695423efd02072d5e4fa7ccf903156b9a743276e0', 'Giá Thị Hoài Ngọc (Finance Analyst)', 'Finance', 'role-committee', NULL),
  ('u-committee-plan', 'planning.committee@company.vn', 'pbkdf2$766e7569732d6731362d736565642d73616c742d32303236$fcab169efcf9b8a0caee9c6695423efd02072d5e4fa7ccf903156b9a743276e0', 'Tống Thị Thanh Tuyền (Supply Planning)', 'Planning', 'role-committee', NULL),
  ('u-director-01', 'director@company.vn', 'pbkdf2$766e7569732d6731362d736565642d73616c742d32303236$fcab169efcf9b8a0caee9c6695423efd02072d5e4fa7ccf903156b9a743276e0', 'Lê Quang Vinh (Operations Director)', 'Board', 'role-director', NULL),
  ('u-supplier-01', 'supplier@mekongbeans.vn', 'pbkdf2$766e7569732d6731362d736565642d73616c742d32303236$fcab169efcf9b8a0caee9c6695423efd02072d5e4fa7ccf903156b9a743276e0', 'Lê Hoàng Nam (Mekong Coffee Beans)', 'External', 'role-supplier', 'sup-mekong');

INSERT OR IGNORE INTO criteria_templates (id, code, name_vi, name_en, industry, description_vi, is_system_preset, created_by) VALUES
  ('tpl-general', 'GENERAL_STANDARD', 'Mẫu Chuẩn Tổng quát (Bảng 15 — 14 tiêu chí)', 'General Standard Form (Table 15)', 'Đa ngành (Sản xuất & Thương mại)', 'Bộ 6 nhóm – 14 tiêu chí tổng 100 điểm chuẩn hóa theo báo cáo Nhóm 16 & Sheet SubCriteria_Weights.', 1, 'u-lecturer-01'),
  ('tpl-coffee', 'COFFEE_ROASTERY', 'Mẫu Ngành Quán Cà phê / Xưởng rang xay (Bảng 18–19)', 'Coffee-Shop & Roastery Form (Tables 18–19)', 'F&B — Chuỗi Quán Cà phê / Xưởng rang xay', 'Bộ tiêu chí tùy biến ngành cà phê (Case Study Roastery X): độ tươi ngày rang, thử nếm cupping, VSATTP, giao gấp giờ cao điểm.', 1, 'u-lecturer-01');

INSERT OR IGNORE INTO criteria_groups (id, template_id, code, name_en, name_vi, proposed_weight, display_order) VALUES
  ('grp-gen-c1', 'tpl-general', 'C1', 'Quality', 'Chất lượng', 0.30, 1),
  ('grp-gen-c2', 'tpl-general', 'C2', 'Delivery', 'Giao hàng', 0.20, 2),
  ('grp-gen-c3', 'tpl-general', 'C3', 'Price & Cost', 'Giá & Chi phí', 0.20, 3),
  ('grp-gen-c4', 'tpl-general', 'C4', 'Service & Support', 'Dịch vụ & Hỗ trợ', 0.10, 4),
  ('grp-gen-c5', 'tpl-general', 'C5', 'Capability & Financial', 'Năng lực & Tài chính', 0.10, 5),
  ('grp-gen-c6', 'tpl-general', 'C6', 'Sustainability & Risk', 'Bền vững & Rủi ro', 0.10, 6),
  ('grp-cof-c1', 'tpl-coffee', 'C1', 'Quality', 'Chất lượng', 0.30, 1),
  ('grp-cof-c2', 'tpl-coffee', 'C2', 'Delivery', 'Giao hàng', 0.20, 2),
  ('grp-cof-c3', 'tpl-coffee', 'C3', 'Price & Cost', 'Giá & Chi phí', 0.20, 3),
  ('grp-cof-c4', 'tpl-coffee', 'C4', 'Service & Support', 'Dịch vụ & Hỗ trợ', 0.10, 4),
  ('grp-cof-c5', 'tpl-coffee', 'C5', 'Capability & Financial', 'Năng lực & Tài chính', 0.10, 5),
  ('grp-cof-c6', 'tpl-coffee', 'C6', 'Sustainability & Risk', 'Bền vững & Rủi ro', 0.10, 6);

INSERT OR IGNORE INTO sub_criteria (id, template_id, group_id, code, template_code, name_vi, name_en, default_points, local_weight, data_source_vi, data_source_en, rubric_json, display_order) VALUES
  ('sc-gen-01', 'tpl-general', 'grp-gen-c1', 'SC1_1', 'C1.1', 'Tỷ lệ lô hàng đạt kiểm tra đầu vào', 'Share of lots passing incoming inspection', 15, 0.50000000, 'Hồ sơ kiểm tra chất lượng (QA records)', 'QA records', '{"5":"Xuất sắc (>=99%)","4":"Tốt (96-99%)","3":"Trung bình (92-96%)","2":"Yếu (85-92%)","1":"Kém (<85%)"}', 1),
  ('sc-gen-02', 'tpl-general', 'grp-gen-c1', 'SC1_2', 'C1.2', 'Hệ thống quản lý chất lượng & chứng nhận (VD: ISO 9001)', 'Quality management system and certification (e.g. ISO 9001)', 8, 0.26666667, 'Tài liệu chứng nhận, đánh giá tại chỗ', 'Documents, on-site audit', '{"5":"ISO 9001 hiệu lực","4":"Đạt chuẩn","3":"QMS nội bộ","2":"Thiếu kiểm soát","1":"Không có QMS"}', 2),
  ('sc-gen-03', 'tpl-general', 'grp-gen-c1', 'SC1_3', 'C1.3', 'Xử lý khiếu nại & hành động khắc phục', 'Complaint handling and corrective action', 7, 0.23333333, 'Hồ sơ khiếu nại', 'Complaint records', '{"5":"Phản hồi <24h","4":"Đúng SLA","3":"Chậm đôi lúc","2":"Lặp lại lỗi","1":"Không hợp tác"}', 3),
  ('sc-gen-04', 'tpl-general', 'grp-gen-c2', 'SC2_1', 'C2.1', 'Tỷ lệ giao hàng đúng hạn, đủ số lượng (OTIF)', 'On-time, in-full delivery rate', 12, 0.60000000, 'Dữ liệu đơn hàng', 'Order data', '{"5":"OTIF >= 98%","4":"OTIF 94-98%","3":"OTIF 88-94%","2":"OTIF 80-88%","1":"OTIF < 80%"}', 4),
  ('sc-gen-05', 'tpl-general', 'grp-gen-c2', 'SC2_2', 'C2.2', 'Tính linh hoạt với đơn hàng gấp & thay đổi số lượng', 'Flexibility for urgent orders and quantity changes', 8, 0.40000000, 'Phản hồi bộ phận Kế hoạch', 'Planning feedback', '{"5":"Rất nhanh","4":"Tốt","3":"Báo trước dài","2":"Ít linh hoạt","1":"Không đáp ứng"}', 5),
  ('sc-gen-06', 'tpl-general', 'grp-gen-c3', 'SC3_1', 'C3.1', 'Giá chào so với mặt bằng thị trường', 'Price versus market', 10, 0.50000000, 'Bảng báo giá so sánh', 'Comparative quotes', '{"5":"Tốt nhất","4":"Cạnh tranh","3":"Ngang/hơi cao","2":"Cao rõ rệt","1":"Bất hợp lý"}', 6),
  ('sc-gen-07', 'tpl-general', 'grp-gen-c3', 'SC3_2', 'C3.2', 'Điều khoản thanh toán', 'Payment terms', 5, 0.25000000, 'Hợp đồng', 'Contract', '{"5":"Công nợ 60 ngày","4":"30-45 ngày","3":"15 ngày","2":"Trả trước 1 phần","1":"Trả trước 100%"}', 7),
  ('sc-gen-08', 'tpl-general', 'grp-gen-c3', 'SC3_3', 'C3.3', 'Tổng chi phí sở hữu (vận chuyển, hàng lỗi, bảo hành)', 'Total cost of ownership (transport, defects, warranty)', 5, 0.25000000, 'Kế toán, Mua hàng', 'Accounting, Purchasing', '{"5":"TCO tối ưu","4":"Thấp","3":"Trung bình","2":"Cao","1":"Đội giá lớn"}', 8),
  ('sc-gen-09', 'tpl-general', 'grp-gen-c4', 'SC4_1', 'C4.1', 'Tốc độ phản hồi và tinh thần hợp tác', 'Responsiveness and cooperation', 5, 0.50000000, 'Bộ phận Mua hàng', 'Purchasing', '{"5":"24/7","4":"Trong ngày","3":"Bình thường","2":"Chậm","1":"Thiếu hợp tác"}', 9),
  ('sc-gen-10', 'tpl-general', 'grp-gen-c4', 'SC4_2', 'C4.2', 'Bảo hành và hỗ trợ sau bán hàng', 'Warranty and after-sales support', 5, 0.50000000, 'Hợp đồng, phản hồi sử dụng', 'Contract, feedback', '{"5":"Toàn diện","4":"Đầy đủ","3":"Cơ bản","2":"Khó khăn","1":"Không hỗ trợ"}', 10),
  ('sc-gen-11', 'tpl-general', 'grp-gen-c5', 'SC5_1', 'C5.1', 'Năng lực sản xuất và công nghệ', 'Production capacity and technology', 5, 0.50000000, 'Đánh giá tại chỗ, hồ sơ năng lực', 'On-site audit, capability profile', '{"5":"Hiện đại","4":"Ổn định","3":"Vừa đủ","2":"Cũ","1":"Không đủ"}', 11),
  ('sc-gen-12', 'tpl-general', 'grp-gen-c5', 'SC5_2', 'C5.2', 'Tình hình tài chính', 'Financial condition', 5, 0.50000000, 'Báo cáo tài chính', 'Financial statements', '{"5":"Mạnh","4":"Ổn định","3":"Biên mỏng","2":"Nợ cao","1":"Rủi ro vỡ nợ"}', 12),
  ('sc-gen-13', 'tpl-general', 'grp-gen-c6', 'SC6_1', 'C6.1', 'Tuân thủ môi trường và lao động', 'Environmental and labour compliance', 6, 0.60000000, 'Chứng chỉ, đánh giá tại chỗ', 'Certificates, on-site audit', '{"5":"ESG/ISO14001","4":"Đầy đủ","3":"Tối thiểu","2":"Cần khắc phục","1":"Vi phạm"}', 13),
  ('sc-gen-14', 'tpl-general', 'grp-gen-c6', 'SC6_2', 'C6.2', 'Quản trị rủi ro và kế hoạch duy trì kinh doanh liên tục', 'Risk management and business continuity plan', 4, 0.40000000, 'Phiếu khảo sát rủi ro', 'Questionnaire', '{"5":"BCP diễn tập","4":"Rõ ràng","3":"Sơ bộ","2":"Chưa rõ","1":"Không có"}', 14),
  ('sc-cof-01', 'tpl-coffee', 'grp-cof-c1', 'SC1_1', 'CF1.1', 'Độ tươi (ngày rang) và kết quả thử nếm hương vị mẫu thử', 'Freshness (roast date) and passing flavour sample tests', 15, 0.50000000, 'Ngày rang bao bì, biên bản cupping', 'Roast date, cupping logs', '{"5":"Rang <7 ngày","4":"Đạt độ tươi","3":"Chênh lệch mẻ","2":"Không đều","1":"Không đạt"}', 1),
  ('sc-cof-02', 'tpl-coffee', 'grp-cof-c1', 'SC1_2', 'CF1.2', 'Chứng nhận An toàn vệ sinh thực phẩm', 'Food hygiene and safety certificate', 8, 0.26666667, 'Giấy chứng nhận ATTP / HACCP / ISO 22000', 'Food safety / HACCP certificate', '{"5":"HACCP/ISO22000","4":"VSATTP chuẩn","3":"Cơ bản","2":"Sắp hết hạn","1":"Không có"}', 2),
  ('sc-cof-03', 'tpl-coffee', 'grp-cof-c1', 'SC1_3', 'CF1.3', 'Xử lý khiếu nại và đổi trả lô hạt lỗi', 'Complaint handling, replacement of defective lots', 7, 0.23333333, 'Nhật ký khiếu nại & đổi trả lô lỗi', 'Complaint & replacement logs', '{"5":"24h miễn phí","4":"48h","3":"3-5 ngày","2":"Phức tạp","1":"Từ chối"}', 3),
  ('sc-cof-04', 'tpl-coffee', 'grp-cof-c2', 'SC2_1', 'CF2.1', 'Tỷ lệ giao hàng đúng hạn, đủ số lượng (OTIF)', 'On-time, in-full delivery rate', 12, 0.60000000, 'Dữ liệu đơn hàng cửa hàng', 'Store order delivery logs', '{"5":"OTIF >= 98%","4":"94-98%","3":"88-94%","2":"80-88%","1":"< 80%"}', 4),
  ('sc-cof-05', 'tpl-coffee', 'grp-cof-c2', 'SC2_2', 'CF2.2', 'Tính linh hoạt xử lý đơn hàng gấp vào giờ cao điểm', 'Flexibility for urgent orders at peak hours', 8, 0.40000000, 'Phản hồi vận hành quán', 'Operations feedback', '{"5":"Trong 4h","4":"Trong ngày","3":"Khó cuối tuần","2":"Chậm","1":"Không hỗ trợ"}', 5),
  ('sc-cof-06', 'tpl-coffee', 'grp-cof-c3', 'SC3_1', 'CF3.1', 'Giá bán so với mặt bằng thị trường', 'Price versus market', 10, 0.50000000, 'Bảng so sánh báo giá xưởng rang', 'Roastery market quotes', '{"5":"Tối ưu","4":"Cạnh tranh","3":"Ngang/nhỉnh hơn","2":"Cao","1":"Quá cao"}', 6),
  ('sc-cof-07', 'tpl-coffee', 'grp-cof-c3', 'SC3_2', 'CF3.2', 'Điều khoản thanh toán và hạn mức công nợ', 'Payment terms and credit', 5, 0.25000000, 'Hợp đồng & hạn mức công nợ', 'Contract & credit limit', '{"5":"45-60 ngày","4":"30 ngày","3":"15 ngày","2":"Trả ngay","1":"Cọc 100%"}', 7),
  ('sc-cof-08', 'tpl-coffee', 'grp-cof-c3', 'SC3_3', 'CF3.3', 'Tổng chi phí: vận chuyển, hao hụt', 'Total cost: transport, wastage', 5, 0.25000000, 'Kế toán & báo cáo hao hụt', 'Accounting & wastage logs', '{"5":"Hao hụt <1%","4":"Thấp","3":"Trung bình","2":"Cao","1":"Rất cao"}', 8),
  ('sc-cof-09', 'tpl-coffee', 'grp-cof-c4', 'SC4_1', 'CF4.1', 'Tư vấn công thức pha chế và hỗ trợ kỹ thuật', 'Brewing recipe advice and technical support', 5, 0.50000000, 'Phản hồi Barista & kỹ thuật', 'Barista & technical support logs', '{"5":"R&D định kỳ","4":"Hỗ trợ tốt","3":"Theo yêu cầu","2":"Ít","1":"Không"}', 9),
  ('sc-cof-10', 'tpl-coffee', 'grp-cof-c4', 'SC4_2', 'CF4.2', 'Cung cấp mẫu thử và đào tạo nhân viên pha chế', 'Sample supply and staff training', 5, 0.50000000, 'Biên bản cấp mẫu & đào tạo', 'Sample & training logs', '{"5":"Định kỳ","4":"Đầy đủ","3":"Hạn chế","2":"Chậm","1":"Không"}', 10),
  ('sc-cof-11', 'tpl-coffee', 'grp-cof-c5', 'SC5_1', 'CF5.1', 'Công suất rang xay và nguồn cung hạt ổn định', 'Roasting capacity and stable bean supply', 5, 0.50000000, 'Audit xưởng rang & kho hạt nhân', 'On-site roastery audit', '{"5":"Dự trữ >3 tháng","4":"Ổn định","3":"Vừa đủ","2":"Căng thẳng","1":"Thiếu ổn định"}', 11),
  ('sc-cof-12', 'tpl-coffee', 'grp-cof-c5', 'SC5_2', 'CF5.2', 'Tình hình tài chính', 'Financial condition', 5, 0.50000000, 'Báo cáo tài chính', 'Financial statements', '{"5":"Vững mạnh","4":"Ổn định","3":"Biên hẹp","2":"Rủi ro","1":"Yếu kém"}', 12),
  ('sc-cof-13', 'tpl-coffee', 'grp-cof-c6', 'SC6_1', 'CF6.1', 'Truy xuất nguồn gốc hạt và thu mua có trách nhiệm', 'Traceability and responsible sourcing', 6, 0.60000000, 'Hồ sơ nông trại, chứng nhận UTZ/Rainforest', 'Origin & sustainability docs', '{"5":"100% nông trại","4":"Rõ vùng trồng","3":"Cơ bản","2":"Thiếu hồ sơ","1":"Không rõ"}', 13),
  ('sc-cof-14', 'tpl-coffee', 'grp-cof-c6', 'SC6_2', 'CF6.2', 'Phương án dự phòng khi thiếu hụt nguồn cung', 'Contingency plan for shortages', 4, 0.40000000, 'Kế hoạch dự phòng mùa vụ', 'Shortage contingency plan', '{"5":"2 vùng thay thế","4":"Kế hoạch rõ","3":"Ngắn hạn","2":"Chưa rõ","1":"Không có"}', 14);

INSERT OR IGNORE INTO evaluation_cycles (id, name, eval_type, item_category, kraljic_class, evaluation_depth, template_id, status, is_sandbox, created_by) VALUES
  ('cyc-q4-2026', 'Đánh giá NCC Hạt Cà phê Rang — Quý 4/2026', 'FIRST_TIME', 'Hạt cà phê rang (Roasted coffee beans)', 'STRATEGIC', 'FULL_ONSITE_AUDIT', 'tpl-coffee', 'STEP8_MONITORING', 0, 'u-head-01');

INSERT OR IGNORE INTO committee_members (id, cycle_id, user_id, department, is_chair) VALUES
  ('cm-01', 'cyc-q4-2026', 'u-head-01', 'Purchasing', 1),
  ('cm-02', 'cyc-q4-2026', 'u-committee-qa', 'QA', 0),
  ('cm-03', 'cyc-q4-2026', 'u-committee-fin', 'Finance', 0),
  ('cm-04', 'cyc-q4-2026', 'u-committee-plan', 'Planning', 0);

INSERT OR IGNORE INTO supplier_evaluations (id, cycle_id, supplier_id, screening_status, evidence_complete, onsite_audit_done) VALUES
  ('eval-roastery-x', 'cyc-q4-2026', 'sup-roastery-x', 'PASSED', 1, 1),
  ('eval-highland', 'cyc-q4-2026', 'sup-highland', 'PASSED', 1, 1),
  ('eval-mekong', 'cyc-q4-2026', 'sup-mekong', 'PASSED', 1, 1),
  ('eval-delta', 'cyc-q4-2026', 'sup-delta-pack', 'PENDING', 0, 0),
  ('eval-saigon-fail', 'cyc-q4-2026', 'sup-saigon-fail', 'FAILED_EXCLUDED', 0, 0);

INSERT OR IGNORE INTO mandatory_screenings (id, supplier_eval_id, cond1_valid_license, cond2_no_violations_3y, cond3_industry_standards, cond4_nda_coc, overall_pass, fail_reason, screened_by) VALUES
  ('scr-roastery-x', 'eval-roastery-x', 1, 1, 1, 1, 1, NULL, 'u-purchasing-01'),
  ('scr-highland', 'eval-highland', 1, 1, 1, 1, 1, NULL, 'u-purchasing-01'),
  ('scr-mekong', 'eval-mekong', 1, 1, 1, 1, 1, NULL, 'u-purchasing-01'),
  ('scr-saigon-fail', 'eval-saigon-fail', 1, 0, 1, 1, 0, 'Vi phạm xả thải môi trường chưa khắc phục trong năm 2025 (Không đạt ĐK 2 — Bảng 14).', 'u-purchasing-01');

INSERT OR IGNORE INTO ahp_sessions (id, cycle_id, scope, n_criteria, criteria_json, consensus_matrix_json, normalized_matrix_json, priority_weights_json, wsv_json, cv_json, lambda_max, ci_value, ri_value, cr_value, is_consistent, is_locked, locked_by, locked_at, created_by) VALUES
  (
    'ahp-q4-2026', 'cyc-q4-2026', 'PRODUCTION', 6,
    '[{"code":"C1","name":"Quality"},{"code":"C2","name":"Delivery"},{"code":"C3","name":"Price & Cost"},{"code":"C4","name":"Service & Support"},{"code":"C5","name":"Capability & Financial"},{"code":"C6","name":"Sustainability & Risk"}]',
    '[[1,2,2,3,3,3],[0.5,1,1,2,2,2],[0.5,1,1,2,2,2],[0.33333333,0.5,0.5,1,1,1],[0.33333333,0.5,0.5,1,1,1],[0.33333333,0.5,0.5,1,1,1]]',
    '[[0.33333333,0.36363636,0.36363636,0.3,0.3,0.3],[0.16666667,0.18181818,0.18181818,0.2,0.2,0.2],[0.16666667,0.18181818,0.18181818,0.2,0.2,0.2],[0.11111111,0.09090909,0.09090909,0.1,0.1,0.1],[0.11111111,0.09090909,0.09090909,0.1,0.1,0.1],[0.11111111,0.09090909,0.09090909,0.1,0.1,0.1]]',
    '[{"code":"C1","name":"Quality","weight":0.32676768,"weight_pct":32.68},{"code":"C2","name":"Delivery","weight":0.18838384,"weight_pct":18.84},{"code":"C3","name":"Price & Cost","weight":0.18838384,"weight_pct":18.84},{"code":"C4","name":"Service & Support","weight":0.09882155,"weight_pct":9.88},{"code":"C5","name":"Capability & Financial","weight":0.09882155,"weight_pct":9.88},{"code":"C6","name":"Sustainability & Risk","weight":0.09882155,"weight_pct":9.88}]',
    '[1.96969697,1.13308081,1.13308081,0.59377104,0.59377104,0.59377104]',
    '[6.02782071,6.01474531,6.01474531,6.00851789,6.00851789,6.00851789]',
    6.01381083, 0.00276217, 1.24, 0.00222755, 1, 1, 'u-head-01', '2026-10-15T09:00:00.000Z', 'u-head-01'
  );

INSERT OR IGNORE INTO ahp_expert_matrices (id, ahp_session_id, expert_id, expert_name, upper_triangle_json) VALUES
  ('ahp-em-01', 'ahp-q4-2026', 'u-head-01', 'Hội đồng Nhóm 16 (Đồng thuận)', '{"C1-C2":2,"C1-C3":2,"C1-C4":3,"C1-C5":3,"C1-C6":3,"C2-C3":1,"C2-C4":2,"C2-C5":2,"C2-C6":2,"C3-C4":2,"C3-C5":2,"C3-C6":2,"C4-C5":1,"C4-C6":1,"C5-C6":1}');

INSERT OR IGNORE INTO weight_configurations (id, cycle_id, ahp_session_id, weight_source_mode, active_group_weights_json, updated_by) VALUES
  ('wcfg-q4-2026', 'cyc-q4-2026', 'ahp-q4-2026', 1, '{"C1":0.3,"C2":0.2,"C3":0.2,"C4":0.1,"C5":0.1,"C6":0.1}', 'u-head-01');

INSERT OR IGNORE INTO sub_criteria_weights (id, weight_config_id, sub_criterion_code, group_code, local_weight, global_weight, global_points, diff_from_proposed) VALUES
  ('scw-01','wcfg-q4-2026','SC1_1','C1',0.50000000,0.15,15,0),
  ('scw-02','wcfg-q4-2026','SC1_2','C1',0.26666667,0.08,8,0),
  ('scw-03','wcfg-q4-2026','SC1_3','C1',0.23333333,0.07,7,0),
  ('scw-04','wcfg-q4-2026','SC2_1','C2',0.60000000,0.12,12,0),
  ('scw-05','wcfg-q4-2026','SC2_2','C2',0.40000000,0.08,8,0),
  ('scw-06','wcfg-q4-2026','SC3_1','C3',0.50000000,0.10,10,0),
  ('scw-07','wcfg-q4-2026','SC3_2','C3',0.25000000,0.05,5,0),
  ('scw-08','wcfg-q4-2026','SC3_3','C3',0.25000000,0.05,5,0),
  ('scw-09','wcfg-q4-2026','SC4_1','C4',0.50000000,0.05,5,0),
  ('scw-10','wcfg-q4-2026','SC4_2','C4',0.50000000,0.05,5,0),
  ('scw-11','wcfg-q4-2026','SC5_1','C5',0.50000000,0.05,5,0),
  ('scw-12','wcfg-q4-2026','SC5_2','C5',0.50000000,0.05,5,0),
  ('scw-13','wcfg-q4-2026','SC6_1','C6',0.60000000,0.06,6,0),
  ('scw-14','wcfg-q4-2026','SC6_2','C6',0.40000000,0.04,4,0);

INSERT OR IGNORE INTO scorecards (id, supplier_eval_id, weight_config_id, total_score, grade, gap_analysis_json, weak_criteria_json, status, evaluator_id, comment, submitted_at) VALUES
  ('sc-roastery-x', 'eval-roastery-x', 'wcfg-q4-2026', 75.80, 'B', '[{"group_code":"C3","group":"C3 Price & Cost","achieved":14.0,"max_points":20,"gap":6.0},{"group_code":"C1","group":"C1 Quality","achieved":24.2,"max_points":30,"gap":5.8},{"group_code":"C2","group":"C2 Delivery","achieved":14.4,"max_points":20,"gap":5.6}]', '["SC1_3","SC2_2","SC3_1","SC5_2","SC6_2"]', 'APPROVED', 'u-committee-qa', 'Case Study chuẩn Bảng 19 PDF: Roastery X đạt 75.80/100 (Hạng B).', '2026-10-18T10:00:00.000Z'),
  ('sc-highland', 'eval-highland', 'wcfg-q4-2026', 89.40, 'A', '[{"group_code":"C3","group":"C3 Price & Cost","achieved":16.0,"max_points":20,"gap":4.0}]', '[]', 'APPROVED', 'u-committee-qa', 'Highland Arabica đạt 89.40/100 (Hạng A — Ưu tiên).', '2026-10-18T11:00:00.000Z'),
  ('sc-mekong', 'eval-mekong', 'wcfg-q4-2026', 62.40, 'C', '[{"group_code":"C1","group":"C1 Quality","achieved":17.8,"max_points":30,"gap":12.2}]', '["SC1_1","SC1_3","SC2_1","SC2_2","SC6_1","SC6_2"]', 'APPROVED', 'u-committee-plan', 'Mekong Coffee Beans đạt 62.40/100 (Hạng C — Hợp tác có điều kiện).', '2026-10-19T08:30:00.000Z');

INSERT OR IGNORE INTO scorecard_items (id, scorecard_id, sub_criterion_code, raw_score, global_points, weighted_score, is_weakness, note) VALUES
  ('sci-rx-01','sc-roastery-x','SC1_1',4,15,12.0,0,'Độ tươi tốt, cupping đạt chuẩn'),
  ('sci-rx-02','sc-roastery-x','SC1_2',5,8,8.0,0,'Đầy đủ HACCP & VSATTP'),
  ('sci-rx-03','sc-roastery-x','SC1_3',3,7,4.2,1,'Tốc độ đổi trả lô lỗi cần rút ngắn <= 48h'),
  ('sci-rx-04','sc-roastery-x','SC2_1',4,12,9.6,0,'OTIF đạt 95%'),
  ('sci-rx-05','sc-roastery-x','SC2_2',3,8,4.8,1,'Khó đáp ứng đơn gấp cuối tuần'),
  ('sci-rx-06','sc-roastery-x','SC3_1',3,10,6.0,1,'Giá nhỉnh hơn mặt bằng 4%'),
  ('sci-rx-07','sc-roastery-x','SC3_2',4,5,4.0,0,'Công nợ 30 ngày'),
  ('sci-rx-08','sc-roastery-x','SC3_3',4,5,4.0,0,'Hao hụt kiểm soát tốt'),
  ('sci-rx-09','sc-roastery-x','SC4_1',5,5,5.0,0,'Hỗ trợ kỹ thuật nhiệt tình'),
  ('sci-rx-10','sc-roastery-x','SC4_2',4,5,4.0,0,'Cấp mẫu thử đầy đủ'),
  ('sci-rx-11','sc-roastery-x','SC5_1',4,5,4.0,0,'Công suất rang ổn định'),
  ('sci-rx-12','sc-roastery-x','SC5_2',3,5,3.0,1,'Vốn lưu động trung bình'),
  ('sci-rx-13','sc-roastery-x','SC6_1',4,6,4.8,0,'Truy xuất nguồn gốc rõ nông trại'),
  ('sci-rx-14','sc-roastery-x','SC6_2',3,4,2.4,1,'Cần hoàn thiện kế hoạch dự phòng mùa vụ');

INSERT OR IGNORE INTO approval_workflows (id, scorecard_id, level, approver_id, approver_role, decision, signature_hash, comment, signed_at) VALUES
  ('apv-rx-l1','sc-roastery-x',1,'u-committee-qa','COMMITTEE_MEMBER','APPROVED','sig-l1-roasteryx-9a1b2c3d','Xác nhận điểm đánh giá QA & Cupping chính xác.','2026-10-18T10:15:00.000Z'),
  ('apv-rx-l2','sc-roastery-x',2,'u-head-01','HEAD_PURCHASING','APPROVED','sig-l2-roasteryx-4e5f6a7b','Đồng ý kết quả 75.80/100 (Hạng B), trình Giám đốc duyệt AVL.','2026-10-18T14:20:00.000Z'),
  ('apv-rx-l3','sc-roastery-x',3,'u-director-01','DIRECTOR','APPROVED','sig-l3-roasteryx-8c9d0e1f','Phê duyệt đưa Roastery X vào sổ AVL chính thức (tái đánh giá 12 tháng).','2026-10-19T09:00:00.000Z');

INSERT OR IGNORE INTO approved_vendor_list (id, supplier_id, latest_eval_id, latest_score, current_grade, avl_status, next_review_date, approved_at) VALUES
  ('avl-highland','sup-highland','eval-highland',89.40,'A','PREFERRED_LONG_TERM','2027-10-19','2026-10-19T09:00:00.000Z'),
  ('avl-roastery-x','sup-roastery-x','eval-roastery-x',75.80,'B','APPROVED_ACTIVE','2027-10-19','2026-10-19T09:00:00.000Z'),
  ('avl-mekong','sup-mekong','eval-mekong',62.40,'C','CONDITIONAL_CAPA','2027-04-19','2026-10-20T09:00:00.000Z');

INSERT OR IGNORE INTO capa_plans (id, supplier_eval_id, supplier_id, weak_criteria_json, action_items_json, due_date, status, created_by) VALUES
  ('capa-mekong-01', 'eval-mekong', 'sup-mekong', '["SC1_1","SC1_3","SC2_1","SC2_2","SC6_1","SC6_2"]', '[{"id":"act-1","criterion":"SC1_1","action":"Chuẩn hóa quy trình kiểm tra độ ẩm & sàng lọc hạt lỗi trước đóng gói (mục tiêu QA >= 96%)","owner":"Mekong QA Manager","due":"2027-01-15","done":false},{"id":"act-2","criterion":"SC2_1","action":"Nâng tỷ lệ OTIF từ 88% lên >= 94% thông qua lịch giao cố định 2 chuyến/tuần","owner":"Mekong Logistics Lead","due":"2027-02-28","done":false},{"id":"act-3","criterion":"SC6_2","action":"Bổ sung hợp đồng kho dự phòng hạt nhân tối thiểu 45 ngày sản lượng","owner":"Mekong Director","due":"2027-03-31","done":false}]', '2027-04-15', 'IN_PROGRESS', 'u-head-01');

INSERT OR IGNORE INTO monitoring_logs (id, supplier_id, monitor_month, lot_acceptance_pct, otif_pct, complaint_count, sla_alert, note, recorded_by) VALUES
  ('mon-01','sup-highland','2026-09-01',99.2,98.5,0,0,'Ổn định xuất sắc','u-committee-qa'),
  ('mon-02','sup-highland','2026-10-01',99.4,99.0,0,0,'Vượt chuẩn SLA','u-committee-qa'),
  ('mon-03','sup-highland','2026-11-01',99.1,98.0,0,0,'Duy trì Hạng A','u-committee-qa'),
  ('mon-04','sup-roastery-x','2026-09-01',96.8,94.5,1,0,'1 góp ý nhỏ về bao bì','u-committee-qa'),
  ('mon-05','sup-roastery-x','2026-10-01',97.5,95.2,0,0,'Cải thiện giao hàng giờ cao điểm','u-committee-qa'),
  ('mon-06','sup-roastery-x','2026-11-01',97.2,96.0,0,0,'Đạt chuẩn SLA Hạng B','u-committee-qa'),
  ('mon-07','sup-mekong','2026-09-01',92.0,87.5,3,1,'Cảnh báo SLA: OTIF < 90% và 3 khiếu nại','u-committee-qa'),
  ('mon-08','sup-mekong','2026-10-01',93.5,89.0,2,1,'Đang cải thiện theo CAPA, OTIF vẫn dưới 90%','u-committee-qa'),
  ('mon-09','sup-mekong','2026-11-01',95.2,91.5,1,0,'Bắt đầu đạt ngưỡng SLA cơ bản','u-committee-qa');

INSERT OR IGNORE INTO in_app_notifications (id, target_role, severity, title, message, link_path, dedup_key) VALUES
  ('notif-01','HEAD_PURCHASING','WARNING','Cần hoàn tất Sàng lọc Bước 3: Delta Eco Packaging Ltd.','Hồ sơ đánh giá của Delta Eco Packaging Ltd. trong kỳ Quý 4/2026 đang chờ xác nhận 4 điều kiện bắt buộc Pass/Fail.','/workflow','seed-notif-delta'),
  ('notif-02','SUPPLIER','CRITICAL','Kế hoạch CAPA đang mở — Mekong Coffee Beans JSC','Bạn có 3 hạng mục khắc phục CAPA cần nộp minh chứng trước ngày 15/04/2027 để tái đánh giá Hạng C.','/monitoring','seed-notif-capa-mekong'),
  ('notif-03','DIRECTOR','INFO','Sổ AVL Quý 4/2026 đã cập nhật 3 Nhà cung cấp','Hiện có 1 NCC Hạng A (Highland Arabica), 1 NCC Hạng B (Roastery X — 75.80đ) và 1 NCC Hạng C có điều kiện (Mekong).','/dashboard','seed-notif-avl-summary');

INSERT OR IGNORE INTO academic_articles (slug, title_vi, section_type, body_markdown, updated_by) VALUES
  ('overview', 'Tổng quan Khung Đánh giá & Lựa chọn Nhà cung cấp (VNU-IS — Nhóm 16)', 'HERO_INTRO', 'Hệ thống số hóa công trình nghiên cứu học phần Purchasing Management (Trường Quốc tế – ĐHQGHN), kết nối liền mạch giữa tổng quan thư mục Scopus (1.098 bài báo), bộ ba mô hình toán học kinh điển AHP – TOPSIS – DEA và Quy trình vận hành 8 bước cùng Thẻ điểm 100 điểm.', 'u-lecturer-01'),
  ('sme-guidance', 'Khuyến nghị phân lớp áp dụng cho Doanh nghiệp SME vs Doanh nghiệp lớn', 'GUIDANCE', '- Doanh nghiệp vừa & nhỏ / Chuỗi quán Cà phê: Sử dụng đầy đủ Bước 1–8 với AHP (Bước 4) + Thẻ điểm 100 điểm (Bước 6) là đủ minh bạch, chi phí vận hành thấp.\n- Tổ chức có >= 5 NCC cạnh tranh: Kết hợp thêm TOPSIS tại Bước 6 để xếp hạng đồng thời tiêu chí Benefit/Cost và phân tích độ nhạy trọng số.\n- Doanh nghiệp lớn (>= 12 NCC cùng ngành hàng): Kích hoạt DEA (CCR/BCC) ở Bước 6/8 để kiểm toán hiệu quả biên đầu vào – đầu ra định kỳ.', 'u-lecturer-01');
