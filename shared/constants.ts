import type {
  AhpCriterion,
  DeaDmuInput,
  DeaVariableDef,
  SubCriterionDefinition,
  TopsisAlternativeInput,
  TopsisCriterionInput
} from './types';

// Saaty (1980) Random Index table (n = 1 .. 10)
export const SAATY_RI_TABLE: Record<number, number> = {
  1: 0.0,
  2: 0.0,
  3: 0.58,
  4: 0.9,
  5: 1.12,
  6: 1.24,
  7: 1.32,
  8: 1.41,
  9: 1.45,
  10: 1.49
};

export const SAATY_SCALE_OPTIONS = [
  { value: 1 / 9, label: '1/9', desc_vi: 'Cực kỳ kém quan trọng hơn' },
  { value: 1 / 8, label: '1/8', desc_vi: 'Trung gian (1/7 – 1/9)' },
  { value: 1 / 7, label: '1/7', desc_vi: 'Rất kém quan trọng hơn' },
  { value: 1 / 6, label: '1/6', desc_vi: 'Trung gian (1/5 – 1/7)' },
  { value: 1 / 5, label: '1/5', desc_vi: 'Kém quan trọng hơn rõ rệt' },
  { value: 1 / 4, label: '1/4', desc_vi: 'Trung gian (1/3 – 1/5)' },
  { value: 1 / 3, label: '1/3', desc_vi: 'Kém quan trọng hơn vừa phải' },
  { value: 1 / 2, label: '1/2', desc_vi: 'Trung gian (1 – 1/3)' },
  { value: 1, label: '1', desc_vi: 'Quan trọng ngang nhau (Equal)' },
  { value: 2, label: '2', desc_vi: 'Trung gian (1 – 3)' },
  { value: 3, label: '3', desc_vi: 'Quan trọng hơn vừa phải (Moderate)' },
  { value: 4, label: '4', desc_vi: 'Trung gian (3 – 5)' },
  { value: 5, label: '5', desc_vi: 'Quan trọng hơn rõ rệt (Strong)' },
  { value: 6, label: '6', desc_vi: 'Trung gian (5 – 7)' },
  { value: 7, label: '7', desc_vi: 'Rất quan trọng (Very strong)' },
  { value: 8, label: '8', desc_vi: 'Trung gian (7 – 9)' },
  { value: 9, label: '9', desc_vi: 'Cực kỳ quan trọng (Extreme)' }
] as const;

export const DEFAULT_CRITERIA_GROUPS: Array<{
  code: string;
  name: string;
  name_vi: string;
  excel_label: string;
  proposed_weight: number;
  proposed_points: number;
}> = [
  { code: 'C1', name: 'Quality', name_vi: 'Chất lượng', excel_label: 'C1 Quality', proposed_weight: 0.3, proposed_points: 30 },
  { code: 'C2', name: 'Delivery', name_vi: 'Giao hàng', excel_label: 'C2 Delivery', proposed_weight: 0.2, proposed_points: 20 },
  { code: 'C3', name: 'Price & Cost', name_vi: 'Giá & Chi phí', excel_label: 'C3 Price & Cost', proposed_weight: 0.2, proposed_points: 20 },
  { code: 'C4', name: 'Service & Support', name_vi: 'Dịch vụ & Hỗ trợ', excel_label: 'C4 Service & Support', proposed_weight: 0.1, proposed_points: 10 },
  { code: 'C5', name: 'Capability & Financial', name_vi: 'Năng lực & Tài chính', excel_label: 'C5 Capability & Financial', proposed_weight: 0.1, proposed_points: 10 },
  { code: 'C6', name: 'Sustainability & Risk', name_vi: 'Bền vững & Rủi ro', excel_label: 'C6 Sustainability & Risk', proposed_weight: 0.1, proposed_points: 10 }
];

const DEFAULT_RUBRIC: Record<1 | 2 | 3 | 4 | 5, string> = {
  5: 'Xuất sắc (Excellent) — Vượt chuẩn cam kết SLA, ổn định lâu dài',
  4: 'Tốt / Đạt yêu cầu (Good) — Đáp ứng đầy đủ tiêu chuẩn vận hành',
  3: 'Trung bình (Average) — Chấp nhận được nhưng có điểm yếu cần cải thiện',
  2: 'Yếu (Weak) — Thường xuyên không đạt yêu cầu, rủi ro cao',
  1: 'Kém (Poor) — Không đạt yêu cầu nghiêm trọng'
};

// Template 1: General Standard Form (Table 15 PDF / Table 3.1 SRS / SubCriteria_Weights Sheet)
export const GENERAL_SUB_CRITERIA: SubCriterionDefinition[] = [
  {
    code: 'SC1_1', template_code: 'C1.1', group_code: 'C1', group_name: 'C1 Quality', group_name_vi: '1. Chất lượng',
    name_vi: 'Tỷ lệ lô hàng đạt kiểm tra đầu vào',
    name_en: 'Share of lots passing incoming inspection',
    default_points: 15, local_weight: 15 / 30,
    data_source_vi: 'Hồ sơ kiểm tra chất lượng (QA records)', data_source_en: 'QA records',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC1_2', template_code: 'C1.2', group_code: 'C1', group_name: 'C1 Quality', group_name_vi: '1. Chất lượng',
    name_vi: 'Hệ thống quản lý chất lượng & chứng nhận (VD: ISO 9001)',
    name_en: 'Quality management system and certification (e.g. ISO 9001)',
    default_points: 8, local_weight: 8 / 30,
    data_source_vi: 'Tài liệu chứng nhận, đánh giá tại chỗ', data_source_en: 'Documents, on-site audit',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC1_3', template_code: 'C1.3', group_code: 'C1', group_name: 'C1 Quality', group_name_vi: '1. Chất lượng',
    name_vi: 'Xử lý khiếu nại & hành động khắc phục',
    name_en: 'Complaint handling and corrective action',
    default_points: 7, local_weight: 7 / 30,
    data_source_vi: 'Hồ sơ khiếu nại (Complaint records)', data_source_en: 'Complaint records',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC2_1', template_code: 'C2.1', group_code: 'C2', group_name: 'C2 Delivery', group_name_vi: '2. Giao hàng',
    name_vi: 'Tỷ lệ giao hàng đúng hạn, đủ số lượng (OTIF)',
    name_en: 'On-time, in-full delivery rate',
    default_points: 12, local_weight: 12 / 20,
    data_source_vi: 'Dữ liệu đơn hàng (Order data)', data_source_en: 'Order data',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC2_2', template_code: 'C2.2', group_code: 'C2', group_name: 'C2 Delivery', group_name_vi: '2. Giao hàng',
    name_vi: 'Tính linh hoạt với đơn hàng gấp & thay đổi số lượng',
    name_en: 'Flexibility for urgent orders and quantity changes',
    default_points: 8, local_weight: 8 / 20,
    data_source_vi: 'Phản hồi từ bộ phận Kế hoạch (Planning feedback)', data_source_en: 'Planning feedback',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC3_1', template_code: 'C3.1', group_code: 'C3', group_name: 'C3 Price & Cost', group_name_vi: '3. Giá & Chi phí',
    name_vi: 'Giá chào so với mặt bằng thị trường',
    name_en: 'Price versus market',
    default_points: 10, local_weight: 10 / 20,
    data_source_vi: 'Bảng báo giá so sánh (Comparative quotes)', data_source_en: 'Comparative quotes',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC3_2', template_code: 'C3.2', group_code: 'C3', group_name: 'C3 Price & Cost', group_name_vi: '3. Giá & Chi phí',
    name_vi: 'Điều khoản thanh toán',
    name_en: 'Payment terms',
    default_points: 5, local_weight: 5 / 20,
    data_source_vi: 'Hợp đồng (Contract)', data_source_en: 'Contract',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC3_3', template_code: 'C3.3', group_code: 'C3', group_name: 'C3 Price & Cost', group_name_vi: '3. Giá & Chi phí',
    name_vi: 'Tổng chi phí sở hữu (vận chuyển, hàng lỗi, bảo hành)',
    name_en: 'Total cost of ownership (transport, defects, warranty)',
    default_points: 5, local_weight: 5 / 20,
    data_source_vi: 'Kế toán, Mua hàng (Accounting, Purchasing)', data_source_en: 'Accounting, Purchasing',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC4_1', template_code: 'C4.1', group_code: 'C4', group_name: 'C4 Service & Support', group_name_vi: '4. Dịch vụ & Hỗ trợ',
    name_vi: 'Tốc độ phản hồi và tinh thần hợp tác',
    name_en: 'Responsiveness and cooperation',
    default_points: 5, local_weight: 5 / 10,
    data_source_vi: 'Bộ phận Mua hàng (Purchasing)', data_source_en: 'Purchasing',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC4_2', template_code: 'C4.2', group_code: 'C4', group_name: 'C4 Service & Support', group_name_vi: '4. Dịch vụ & Hỗ trợ',
    name_vi: 'Bảo hành và hỗ trợ sau bán hàng',
    name_en: 'Warranty and after-sales support',
    default_points: 5, local_weight: 5 / 10,
    data_source_vi: 'Hợp đồng, phản hồi sử dụng', data_source_en: 'Contract, feedback',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC5_1', template_code: 'C5.1', group_code: 'C5', group_name: 'C5 Capability & Financial', group_name_vi: '5. Năng lực & Tài chính',
    name_vi: 'Năng lực sản xuất và công nghệ',
    name_en: 'Production capacity and technology',
    default_points: 5, local_weight: 5 / 10,
    data_source_vi: 'Đánh giá tại chỗ, hồ sơ năng lực', data_source_en: 'On-site audit, capability profile',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC5_2', template_code: 'C5.2', group_code: 'C5', group_name: 'C5 Capability & Financial', group_name_vi: '5. Năng lực & Tài chính',
    name_vi: 'Tình hình tài chính',
    name_en: 'Financial condition',
    default_points: 5, local_weight: 5 / 10,
    data_source_vi: 'Báo cáo tài chính (Financial statements)', data_source_en: 'Financial statements',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC6_1', template_code: 'C6.1', group_code: 'C6', group_name: 'C6 Sustainability & Risk', group_name_vi: '6. Bền vững & Rủi ro',
    name_vi: 'Tuân thủ môi trường và lao động',
    name_en: 'Environmental and labour compliance',
    default_points: 6, local_weight: 6 / 10,
    data_source_vi: 'Chứng chỉ, đánh giá tại chỗ', data_source_en: 'Certificates, on-site audit',
    rubric: DEFAULT_RUBRIC
  },
  {
    code: 'SC6_2', template_code: 'C6.2', group_code: 'C6', group_name: 'C6 Sustainability & Risk', group_name_vi: '6. Bền vững & Rủi ro',
    name_vi: 'Quản trị rủi ro và kế hoạch duy trì kinh doanh liên tục',
    name_en: 'Risk management and business continuity plan',
    default_points: 4, local_weight: 4 / 10,
    data_source_vi: 'Phiếu khảo sát rủi ro (Questionnaire)', data_source_en: 'Questionnaire',
    rubric: DEFAULT_RUBRIC
  }
];

// Template 2: Coffee-Shop / Roastery Industry (Table 18-19 PDF / Table 3.2 SRS)
export const COFFEE_ROASTERY_SUB_CRITERIA: SubCriterionDefinition[] = [
  {
    ...GENERAL_SUB_CRITERIA[0],
    template_code: 'CF1.1',
    name_vi: 'Độ tươi (ngày rang) và kết quả thử nếm hương vị mẫu thử',
    name_en: 'Freshness (roast date) and passing flavour sample tests',
    data_source_vi: 'Ngày rang trên bao bì, biên bản cupping/thử nếm mẫu',
    data_source_en: 'Roast date on packaging, cupping records'
  },
  {
    ...GENERAL_SUB_CRITERIA[1],
    template_code: 'CF1.2',
    name_vi: 'Chứng nhận An toàn vệ sinh thực phẩm',
    name_en: 'Food hygiene and safety certificate',
    data_source_vi: 'Giấy chứng nhận ATTP / HACCP / ISO 22000',
    data_source_en: 'Food safety / HACCP / ISO 22000 certificate'
  },
  {
    ...GENERAL_SUB_CRITERIA[2],
    template_code: 'CF1.3',
    name_vi: 'Xử lý khiếu nại và đổi trả lô hạt lỗi',
    name_en: 'Complaint handling, replacement of defective lots',
    data_source_vi: 'Nhật ký khiếu nại & tốc độ đổi trả lô lỗi',
    data_source_en: 'Complaint logs & defective batch replacement SLA'
  },
  {
    ...GENERAL_SUB_CRITERIA[3],
    template_code: 'CF2.1',
    name_vi: 'Tỷ lệ giao hàng đúng hạn, đủ số lượng (OTIF)',
    name_en: 'On-time, in-full delivery rate',
    data_source_vi: 'Dữ liệu giao nhận đơn hàng định kỳ',
    data_source_en: 'Periodic delivery order logs'
  },
  {
    ...GENERAL_SUB_CRITERIA[4],
    template_code: 'CF2.2',
    name_vi: 'Tính linh hoạt xử lý đơn hàng gấp vào giờ cao điểm',
    name_en: 'Flexibility for urgent orders at peak hours',
    data_source_vi: 'Phản hồi từ vận hành quán / kế hoạch đặt hàng',
    data_source_en: 'Store operations & planning feedback'
  },
  {
    ...GENERAL_SUB_CRITERIA[5],
    template_code: 'CF3.1',
    name_vi: 'Giá bán so với mặt bằng thị trường',
    name_en: 'Price versus market',
    data_source_vi: 'So sánh báo giá các xưởng rang cùng phân khúc',
    data_source_en: 'Comparative quotes from peer roasteries'
  },
  {
    ...GENERAL_SUB_CRITERIA[6],
    template_code: 'CF3.2',
    name_vi: 'Điều khoản thanh toán và hạn mức công nợ',
    name_en: 'Payment terms and credit',
    data_source_vi: 'Hợp đồng khung & thời hạn công nợ',
    data_source_en: 'Master contract & credit terms'
  },
  {
    ...GENERAL_SUB_CRITERIA[7],
    template_code: 'CF3.3',
    name_vi: 'Tổng chi phí: vận chuyển, hao hụt',
    name_en: 'Total cost: transport, wastage',
    data_source_vi: 'Chi phí giao vận & tỷ lệ hao hụt pha chế',
    data_source_en: 'Logistics cost & brewing wastage rate'
  },
  {
    ...GENERAL_SUB_CRITERIA[8],
    template_code: 'CF4.1',
    name_vi: 'Tư vấn công thức pha chế và hỗ trợ kỹ thuật',
    name_en: 'Brewing recipe advice and technical support',
    data_source_vi: 'Tài liệu hướng dẫn chiết xuất, hỗ trợ hiệu chỉnh máy xay/pha',
    data_source_en: 'Extraction guide & equipment calibration support'
  },
  {
    ...GENERAL_SUB_CRITERIA[9],
    template_code: 'CF4.2',
    name_vi: 'Cung cấp mẫu thử và đào tạo nhân viên pha chế',
    name_en: 'Sample supply and staff training',
    data_source_vi: 'Lịch sử cấp mẫu test mới & buổi training Barista',
    data_source_en: 'Sample supply logs & barista training sessions'
  },
  {
    ...GENERAL_SUB_CRITERIA[10],
    template_code: 'CF5.1',
    name_vi: 'Công suất rang xay và nguồn cung hạt ổn định',
    name_en: 'Roasting capacity and stable bean supply',
    data_source_vi: 'Công suất mẻ rang, nguồn hạt nhân dự trữ',
    data_source_en: 'Roasting batch capacity & green bean inventory'
  },
  {
    ...GENERAL_SUB_CRITERIA[11],
    template_code: 'CF5.2',
    name_vi: 'Tình hình tài chính',
    name_en: 'Financial condition',
    data_source_vi: 'Năng lực tài chính duy trì nguồn nguyên liệu',
    data_source_en: 'Financial stability statements'
  },
  {
    ...GENERAL_SUB_CRITERIA[12],
    template_code: 'CF6.1',
    name_vi: 'Truy xuất nguồn gốc hạt và thu mua có trách nhiệm',
    name_en: 'Traceability and responsible sourcing',
    data_source_vi: 'Hồ sơ vùng trồng, nông trại, chứng nhận bền vững',
    data_source_en: 'Farm origin records & sustainability certificates'
  },
  {
    ...GENERAL_SUB_CRITERIA[13],
    template_code: 'CF6.2',
    name_vi: 'Phương án dự phòng khi thiếu hụt nguồn cung',
    name_en: 'Contingency plan for shortages',
    data_source_vi: 'Kế hoạch dự phòng mùa vụ / nhà rang thay thế',
    data_source_en: 'Seasonal shortage & backup roaster plan'
  }
];

export const MANDATORY_SCREENING_CONDITIONS = [
  {
    key: 'cond1_valid_license',
    code: 'ĐK 1',
    title_vi: 'Giấy phép kinh doanh & tư cách pháp nhân hợp lệ',
    title_en: 'Holds a valid business licence and legal status',
    evidence_hint: 'Giấy chứng nhận ĐKKD, mã số thuế đang hoạt động'
  },
  {
    key: 'cond2_no_violations_3y',
    code: 'ĐK 2',
    title_vi: 'Không có vi phạm pháp luật nghiêm trọng (thuế, lao động, môi trường) trong 3 năm gần nhất',
    title_en: 'No serious legal violations (tax, labour, environment) in the last 3 years',
    evidence_hint: 'Xác nhận hoàn thành nghĩa vụ thuế, hồ sơ pháp chế/thanh tra'
  },
  {
    key: 'cond3_industry_standards',
    code: 'ĐK 3',
    title_vi: 'Sản phẩm đáp ứng các quy chuẩn, tiêu chuẩn bắt buộc của ngành',
    title_en: 'Products meet mandatory industry regulations and standards',
    evidence_hint: 'Chứng nhận ATTP, ISO 9001, công bố hợp quy sản phẩm'
  },
  {
    key: 'cond4_nda_coc',
    code: 'ĐK 4',
    title_vi: 'Cam kết bảo mật thông tin và tuân thủ Bộ quy tắc ứng xử Nhà cung cấp',
    title_en: "Commits to confidentiality and to the company's supplier code of conduct",
    evidence_hint: 'Bản ký NDA & Supplier Code of Conduct'
  }
] as const;

// ============================================================
// 1-CLICK DEMO DATASETS (Exact match to Excel & PDF)
// ============================================================
export const DEMO_1_AHP_CRITERIA: AhpCriterion[] = DEFAULT_CRITERIA_GROUPS.map((g) => ({
  code: g.code,
  name: g.name
}));

export const DEMO_1_AHP_UPPER_TRIANGLE: Record<string, number> = {
  'C1-C2': 2, 'C1-C3': 2, 'C1-C4': 3, 'C1-C5': 3, 'C1-C6': 3,
  'C2-C3': 1, 'C2-C4': 2, 'C2-C5': 2, 'C2-C6': 2,
  'C3-C4': 2, 'C3-C5': 2, 'C3-C6': 2,
  'C4-C5': 1, 'C4-C6': 1,
  'C5-C6': 1
};

export const DEMO_2_ROASTERY_X_SCORES: Record<string, number> = {
  SC1_1: 4, SC1_2: 5, SC1_3: 3,
  SC2_1: 4, SC2_2: 3,
  SC3_1: 3, SC3_2: 4, SC3_3: 4,
  SC4_1: 5, SC4_2: 4,
  SC5_1: 4, SC5_2: 3,
  SC6_1: 4, SC6_2: 3
};

export const DEMO_3_TOPSIS_CRITERIA: TopsisCriterionInput[] = [
  { name: 'Quality', weight: 0.4, type: 'Benefit', unit: 'score 1-10' },
  { name: 'Delivery', weight: 0.3, type: 'Benefit', unit: 'score 1-10' },
  { name: 'Price', weight: 0.2, type: 'Cost', unit: 'million VND' },
  { name: 'Service', weight: 0.1, type: 'Benefit', unit: 'score 1-10' }
];

export const DEMO_3_TOPSIS_ALTERNATIVES: TopsisAlternativeInput[] = [
  { label: 'Supplier A', values: [8, 7, 50, 8] },
  { label: 'Supplier B', values: [9, 9, 65, 7] },
  { label: 'Supplier C', values: [7, 8, 45, 6] },
  { label: 'Supplier D', values: [6, 6, 40, 9] }
];

/**
 * Decoy Supplier E engineered to genuinely trigger a textbook pairwise Rank Reversal:
 * Even though E ranks LAST (#5, Ci = 0.4377), adding E = [8, 2, 15, 8] to {A, B, C, D}
 * flips Supplier C from #3 (0.5049) all the way to #1 (0.6143), overtaking both B and A!
 * (Verified mathematically in tests/math.test.ts)
 */
export const DEMO_3_TOPSIS_DECOY_E: TopsisAlternativeInput = {
  label: 'Supplier E (Decoy)',
  values: [8, 2, 15, 8]
};

export const PROJECT_METADATA = {
  title_vi: 'Hệ thống Web Hỗ trợ Đánh giá & Lựa chọn Nhà cung cấp kết hợp Cổng Học liệu Tương tác',
  title_en: 'Supplier Evaluation DSS & Academic Knowledge Hub',
  university_vi: 'Trường Quốc tế – Đại học Quốc gia Hà Nội (VNU-IS)',
  course: 'Purchasing Management (Quản trị Mua hàng)',
  lecturer: 'TS. Hồ Nguyên Như Ý (PhD. Ho Nguyen Nhu Y)',
  group_name: 'Nhóm 16 (Group 16)',
  report_date: 'Hà Nội, 10/2026',
  members: [
    { name: 'Lưu Bảo Châu', student_id: '23070252' },
    { name: 'Trần Hà Anh', student_id: '23070526' },
    { name: 'Vũ Thị Ngọc Huyền', student_id: '23070334' },
    { name: 'Giá Thị Hoài Ngọc', student_id: '23070298' },
    { name: 'Tống Thị Thanh Tuyền', student_id: '23070002' }
  ]
};

export const EIGHT_STEP_PROCESS = [
  { step: 1, row: 1, title_vi: 'Phân loại NCC & Mặt hàng', short_en: '1. Classify', owner: 'Purchasing', summary: 'Phân nhóm Strategic / Leverage / Routine theo giá trị & rủi ro (Kraljic).', is_model_step: false },
  { step: 2, row: 1, title_vi: 'Thành lập Hội đồng', short_en: '2. Form committee', owner: 'Head of Purchasing', summary: 'Tối thiểu 3 thành viên đa phòng ban (Purchasing, QA, Planning, Engineering, Finance).', is_model_step: false },
  { step: 3, row: 1, title_vi: 'Sàng lọc Bắt buộc', short_en: '3. Screening', owner: 'Purchasing, Legal', summary: '4 điều kiện Pass/Fail; rớt >= 1 điều kiện loại ngay và khóa cứng Bước 6.', is_model_step: false },
  { step: 4, row: 1, title_vi: 'Thiết lập Trọng số (AHP)', short_en: '4. Set weights', owner: 'Committee', summary: 'So sánh cặp thang Saaty 1–9, tính trọng số w_i và kiểm định CR < 0.10.', is_model_step: true },
  { step: 5, row: 2, title_vi: 'Thu thập Minh chứng', short_en: '5. Collect data', owner: 'QA, Purchasing', summary: 'Hồ sơ năng lực, mẫu thử, BCTC, audit tại chỗ (bắt buộc với nhóm Strategic).', is_model_step: false },
  { step: 6, row: 2, title_vi: 'Chấm điểm & Xếp hạng', short_en: '6. Score & rank', owner: 'Committee', summary: 'Thẻ điểm 100 điểm (1–5), bổ trợ TOPSIS (>= 5 NCC) & kiểm toán DEA định kỳ.', is_model_step: true },
  { step: 7, row: 2, title_vi: 'Phân hạng & Duyệt AVL', short_en: '7. Approve AVL', owner: 'Director (3 levels)', summary: 'Phân hạng A/B/C/D, ký duyệt tuần tự 3 cấp, cập nhật AVL & sinh CAPA cho Hạng C.', is_model_step: false },
  { step: 8, row: 2, title_vi: 'Giám sát & Tái đánh giá', short_en: '8. Monitor & CAPA', owner: 'QA, Purchasing', summary: 'Theo dõi QA%, OTIF%, khiếu nại hàng tháng, CAPA và nhắc tái đánh giá 6–12 tháng.', is_model_step: false }
] as const;

export const DEA_DEFAULT_INPUTS: DeaVariableDef[] = [
  { name: 'Purchase price', unit: 'million VND/ton' },
  { name: 'Logistics cost', unit: 'million VND/ton' }
];

export const DEA_DEFAULT_OUTPUTS: DeaVariableDef[] = [
  { name: 'Acceptance rate', unit: '%' },
  { name: 'OTIF rate', unit: '%' }
];

// 12-DMU Coffee & Procurement Supplier Benchmark Dataset (m=2, s=2 -> n_min=12)
// Carefully structured to yield clear CCR/BCC efficient frontier, weakly efficient, and inefficient DMUs.
export const DEMO_3_DEA_12_DMUS: DeaDmuInput[] = [
  { label: 'DMU-01 (Highland Arabica)', inputs: [48, 7.5], outputs: [98.5, 96.0] },
  { label: 'DMU-02 (Dalat Roastery)', inputs: [52, 8.2], outputs: [99.2, 98.5] },
  { label: 'DMU-03 (BanMe Beans)', inputs: [44, 6.8], outputs: [94.0, 91.5] },
  { label: 'DMU-04 (Roastery X)', inputs: [58, 9.5], outputs: [96.0, 92.0] },
  { label: 'DMU-05 (Mekong Roast)', inputs: [62, 10.4], outputs: [95.0, 90.0] },
  { label: 'DMU-06 (Saigon Specialty)', inputs: [55, 8.0], outputs: [97.5, 96.5] },
  { label: 'DMU-07 (GiaLai Direct)', inputs: [42, 7.2], outputs: [92.5, 89.0] },
  { label: 'DMU-08 (Hanoi Artisan)', inputs: [66, 11.0], outputs: [98.0, 94.0] },
  { label: 'DMU-09 (CauDat Select)', inputs: [50, 7.0], outputs: [97.0, 95.5] },
  { label: 'DMU-10 (Central Coffee Co)', inputs: [54, 9.0], outputs: [91.0, 88.5] },
  { label: 'DMU-11 (SonLa Organic)', inputs: [60, 8.8], outputs: [96.5, 93.0] },
  { label: 'DMU-12 (Delta Bulk Roast)', inputs: [46, 8.5], outputs: [93.0, 90.5] }
];

export const DEMO_3_DEA_8_DMUS: DeaDmuInput[] = DEMO_3_DEA_12_DMUS.slice(0, 8);

// ============================================================
// ACADEMIC KNOWLEDGE HUB CONTENT (UI-01)
// ============================================================
export const SCOPUS_QUERY_STRING = `TITLE-ABS-KEY ( "supplier evaluation" OR "supplier selection" )
AND TITLE-ABS-KEY ( AHP OR TOPSIS OR DEA )
AND DOCTYPE ( re OR ar )`;

export const SCOPUS_BIBLIOMETRICS = {
  total_papers: 1098,
  period: '1990–2020',
  fuzzy_corpus: 339,
  dea_corpus: 161,
  models: [
    { model: 'AHP', count: 160, pct: 14.57, color: '#1B365D' },
    { model: 'DEA', count: 122, pct: 11.11, color: '#0D9488' },
    { model: 'TOPSIS', count: 101, pct: 9.2, color: '#C9A227' }
  ],
  reviews: [
    {
      source: 'Tronnebati, El Yadari & Jawab (2022) [4], [5]',
      scope: 'Tổng hợp 10 bài review về lựa chọn NCC xanh giai đoạn 1990–2020 (1.098 bài báo)',
      findings: 'AHP: 160 bài (14,57%) • DEA: 122 bài (11,11%) • TOPSIS: 101 bài (9,20%)',
      note: 'Tần suất xuất hiện trong kho 1.098 bài (không phải thị phần loại trừ nhau); khẳng định 3 mô hình là trụ cột hàng đầu.'
    },
    {
      source: 'Keshavarz Ghorabaee et al. (2017) [2]',
      scope: 'Đánh giá & lựa chọn NCC trong môi trường mờ giai đoạn 2001–2016 (339 ấn phẩm)',
      findings: 'Fuzzy AHP và Fuzzy TOPSIS thuộc nhóm phương pháp phổ biến nhất',
      note: 'Khẳng định sức mạnh kết hợp AHP (trọng số) + TOPSIS (xếp hạng) khi xử lý đánh giá định tính.'
    },
    {
      source: 'Khodadadzadeh & Sadjadi (2013) [3]',
      scope: 'Tổng quan bài toán lựa chọn NCC giai đoạn 2000–2012',
      findings: 'DEA được báo cáo nhiều nhất, tiếp theo là TOPSIS và AHP',
      note: 'Nhấn mạnh vai trò của DEA khi đánh giá hiệu quả định lượng từ dữ liệu đầu vào/đầu ra.'
    },
    {
      source: 'Dutta, Jaikumar & Arora (2022) [6]',
      scope: 'Tổng quan ứng dụng DEA trong lựa chọn NCC trên Scopus giai đoạn 2000–2020 (161 bài báo)',
      findings: 'Phân tích chuyên sâu 161 nghiên cứu DEA trong chuỗi cung ứng',
      note: 'Cơ sở chuẩn hóa biến đầu vào (giá, chi phí logistics) và đầu ra (chất lượng, OTIF).'
    }
  ]
};

export const MODEL_COMPARISON_MATRIX = [
  {
    dimension: 'Mục đích chính',
    ahp: 'Xác định trọng số tiêu chí và, nếu cần, đánh giá xếp hạng phương án.',
    topsis: 'Xếp hạng nhà cung cấp dựa trên khoảng cách tới giải pháp lý tưởng dương (A+) và âm (A-).',
    dea: 'Đánh giá hiệu quả hoạt động tương đối giữa các NCC (DMU) có thể so sánh được.',
    tags: ['all', 'small', 'many', 'periodic']
  },
  {
    dimension: 'Phương pháp nền tảng',
    ahp: 'Phân rã cấu trúc thứ bậc và so sánh cặp đôi của chuyên gia (thang Saaty 1–9).',
    topsis: 'Xếp hạng đa tiêu chí dựa trên chuẩn hóa vector và khoảng cách Euclid.',
    dea: 'Quy hoạch tuyến tính (Linear Programming) và đường biên hiệu quả thực nghiệm.',
    tags: ['all']
  },
  {
    dimension: 'Dữ liệu đầu vào yêu cầu',
    ahp: 'Phán đoán chuyên gia; các ma trận so sánh cặp đôi (tổng hợp bằng trung bình nhân).',
    topsis: 'Ma trận hiệu suất phương án × tiêu chí; bộ trọng số tiêu chí cho trước.',
    dea: 'Các biến định lượng dương đầu vào (Inputs) và đầu ra (Outputs) chuẩn hóa.',
    tags: ['all', 'small', 'many', 'periodic']
  },
  {
    dimension: 'Cách xác định trọng số',
    ahp: 'Suy diễn toán học từ ma trận so sánh cặp đôi.',
    topsis: 'Phải cung cấp từ bên ngoài (từ AHP Bước 4 hoặc thống nhất chuyên gia).',
    dea: 'Tối ưu hóa nội sinh (endogenously) bởi mô hình LP dưới các ràng buộc.',
    tags: ['all', 'small', 'many']
  },
  {
    dimension: 'Đầu ra của mô hình',
    ahp: 'Trọng số ưu tiên (w_i), điểm ưu tiên và Tỷ số nhất quán (CR).',
    topsis: 'Hệ số gần tương đối (C_i ∈ [0,1]) và thứ hạng hoàn chỉnh.',
    dea: 'Điểm hiệu quả (θ*), tập NCC chuẩn tham chiếu (peers λ*) và mục tiêu cải thiện (slacks).',
    tags: ['all']
  },
  {
    dimension: 'Ưu điểm nổi bật',
    ahp: 'Xử lý tốt cả định tính & định lượng; có cơ chế kiểm định tính logic (CR < 0.10).',
    topsis: 'Xếp hạng minh bạch, tính toán nhanh; xử lý tự nhiên tiêu chí Benefit & Cost.',
    dea: 'Đánh giá đồng thời nhiều Input/Output; không cần áp đặt trọng số chủ quan; chỉ rõ mục tiêu cải thiện.',
    tags: ['all', 'small', 'many', 'periodic']
  },
  {
    dimension: 'Hạn chế cần lưu ý',
    ahp: 'Mang tính chủ quan chuyên gia; số cặp n(n-1)/2 tăng nhanh khi n lớn.',
    topsis: 'Phụ thuộc trọng số đầu vào; có thể xảy ra Đảo ngược thứ hạng (Rank Reversal) khi thêm/bớt NCC.',
    dea: 'Nhạy cảm với ngoại lai (outliers); suy giảm khả năng phân biệt nếu cỡ mẫu n < max{m×s, 3(m+s)}.',
    tags: ['all', 'many', 'periodic']
  },
  {
    dimension: 'Phù hợp nhất với',
    ahp: 'Thiết lập hệ thống tiêu chí và mức độ quan trọng tương đối (kể cả DN nhỏ / Quán cà phê).',
    topsis: 'So sánh, xếp hạng các NCC đủ điều kiện sau khi đã khóa trọng số (tốt nhất >= 5 NCC).',
    dea: 'Kiểm toán định kỳ hiệu quả sử dụng nguồn lực trên tập NCC lớn (>= 12 DMU cho 2×2).',
    tags: ['all', 'small', 'many', 'periodic']
  },
  {
    dimension: 'Vai trò trong Quy trình 8 bước',
    ahp: 'Tính trọng số tại Bước 4 (khóa cứng trước khi chấm điểm).',
    topsis: 'Xếp hạng tùy chọn tại Bước 6 (khuyến nghị khi >= 5 NCC).',
    dea: 'Đối sánh bổ trợ tại Bước 6 / Đánh giá định kỳ Bước 8.',
    tags: ['all', 'small', 'many', 'periodic']
  }
];

export interface GlossaryEntry {
  symbol: string;
  latex?: string;
  full_en: string;
  desc_vi: string;
  threshold: string;
  category: 'Model' | 'AHP' | 'TOPSIS' | 'DEA' | 'Operations';
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  { symbol: 'MCDM', full_en: 'Multi-Criteria Decision-Making', desc_vi: 'Phương pháp Ra quyết định Đa tiêu chí giải quyết bài toán có nhiều tiêu chí xung đột (giá, chất lượng, tiến độ, bền vững).', threshold: 'Phương pháp luận', category: 'Model' },
  { symbol: 'AHP', latex: '\\sum w_i = 1', full_en: 'Analytic Hierarchy Process', desc_vi: 'Quy trình Phân tích Thứ bậc (Saaty, 1980): dùng so sánh cặp đôi (thang 1–9) để suy ra trọng số ưu tiên.', threshold: 'Tổng w_i = 1', category: 'AHP' },
  { symbol: 'TOPSIS', latex: '0 \\le C_i \\le 1', full_en: 'Technique for Order Preference by Similarity to Ideal Solution', desc_vi: 'Xếp hạng phương án dựa trên khoảng cách Euclid tới giải pháp lý tưởng dương và âm (Hwang & Yoon, 1981).', threshold: '0 ≤ C_i ≤ 1', category: 'TOPSIS' },
  { symbol: 'DEA', latex: '0 < \\theta^* \\le 1', full_en: 'Data Envelopment Analysis', desc_vi: 'Phân tích Bao dữ liệu: quy hoạch tuyến tính phi tham số đo lường hiệu quả kỹ thuật tương đối của các DMU.', threshold: '0 < θ ≤ 1', category: 'DEA' },
  { symbol: 'DMU', full_en: 'Decision-Making Unit', desc_vi: 'Đơn vị Ra quyết định: từng nhà cung cấp được đưa vào mô hình quy hoạch tuyến tính DEA.', threshold: 'n ≥ 12 (2×2)', category: 'DEA' },
  { symbol: 'CCR', full_en: 'Charnes, Cooper & Rhodes Model (1978)', desc_vi: 'Mô hình DEA cơ bản giả định Hiệu suất Không đổi theo Quy mô (Constant Returns to Scale – CRS).', threshold: 'Mô hình CRS', category: 'DEA' },
  { symbol: 'BCC', latex: '\\sum_{j=1}^n \\lambda_j = 1', full_en: 'Banker, Charnes & Cooper Model (1984)', desc_vi: 'Mô hình DEA mở rộng giả định Hiệu suất Thay đổi theo Quy mô (VRS) bằng ràng buộc lồi tổng λ = 1.', threshold: 'Mô hình VRS', category: 'DEA' },
  { symbol: 'λmax', latex: '\\lambda_{\\max} = \\frac{1}{n}\\sum_{i=1}^n CV_i', full_en: 'Principal Eigenvalue', desc_vi: 'Giá trị riêng lớn nhất của ma trận so sánh cặp A trong AHP; ma trận nhất quán hoàn hảo có λmax = n.', threshold: 'λmax ≥ n', category: 'AHP' },
  { symbol: 'CI', latex: 'CI = \\frac{\\lambda_{\\max} - n}{n - 1}', full_en: 'Consistency Index', desc_vi: 'Chỉ số Nhất quán trong AHP đo lường sai lệch so với tính nhất quán bắc cầu hoàn hảo.', threshold: 'CI ≥ 0', category: 'AHP' },
  { symbol: 'RI', full_en: 'Random Index', desc_vi: 'Chỉ số Ngẫu nhiên tra từ bảng chuẩn Saaty (500 ma trận ngẫu nhiên bậc n; n=6 ⇒ RI=1.24).', threshold: 'Bảng Saaty 1..10', category: 'AHP' },
  { symbol: 'CR', latex: 'CR = \\frac{CI}{RI}', full_en: 'Consistency Ratio', desc_vi: 'Tỷ số Nhất quán AHP. Trọng số chỉ hợp lệ và được phép khóa khi CR < 0.10 (10%).', threshold: 'CR < 0.10 (10%)', category: 'AHP' },
  { symbol: 'A+', latex: 'A^+ = (v_1^+, \\dots, v_n^+)', full_en: 'Positive Ideal Solution', desc_vi: 'Giải pháp Lý tưởng Dương trong TOPSIS: đạt giá trị có trọng số tốt nhất trên mọi tiêu chí (max Benefit, min Cost).', threshold: 'Vector lý tưởng dương', category: 'TOPSIS' },
  { symbol: 'A-', latex: 'A^- = (v_1^-, \\dots, v_n^-)', full_en: 'Negative Ideal Solution', desc_vi: 'Giải pháp Lý tưởng Âm trong TOPSIS: đạt giá trị kém nhất trên mọi tiêu chí (min Benefit, max Cost).', threshold: 'Vector lý tưởng âm', category: 'TOPSIS' },
  { symbol: 'Ci', latex: 'C_i = \\frac{D_i^-}{D_i^+ + D_i^-}', full_en: 'Relative Closeness Coefficient', desc_vi: 'Hệ số gần tương đối tới giải pháp lý tưởng trong TOPSIS; càng tiến gần 1 thì thứ hạng càng cao.', threshold: '0 ≤ C_i ≤ 1', category: 'TOPSIS' },
  { symbol: 'θ*', latex: '\\hat{x}_{io} = \\theta^* x_{io} - s_i^{-*}', full_en: 'Technical Efficiency Score', desc_vi: 'Điểm hiệu quả kỹ thuật trong DEA: θ* = 1 kèm mọi slack = 0 là hiệu quả mạnh Pareto-Koopmans.', threshold: '0 < θ* ≤ 1', category: 'DEA' },
  { symbol: 'TCO', full_en: 'Total Cost of Ownership', desc_vi: 'Tổng Chi phí Sở hữu: toàn bộ chi phí trực tiếp và gián tiếp (giá mua, vận chuyển, hàng lỗi, bảo hành).', threshold: 'VND / đơn vị', category: 'Operations' },
  { symbol: 'OTIF', full_en: 'On-Time, In-Full', desc_vi: 'Tỷ lệ giao hàng Đúng hạn và Đủ số lượng — KPI cốt lõi đo lường độ tin cậy giao nhận.', threshold: 'Tỷ lệ % (SLA ≥ 90%)', category: 'Operations' },
  { symbol: 'PPM', full_en: 'Parts Per Million', desc_vi: 'Số phần lỗi trên một triệu đơn vị sản phẩm giao nhận.', threshold: 'Lỗi / 10^6 đơn vị', category: 'Operations' },
  { symbol: 'SLA', full_en: 'Service Level Agreement', desc_vi: 'Thỏa thuận Mức độ Dịch vụ xác định chuẩn hiệu suất, thời gian phản hồi và xử lý sự cố.', threshold: 'Hợp đồng KPI', category: 'Operations' },
  { symbol: 'CAPA', full_en: 'Corrective Action and Preventive Action', desc_vi: 'Kế hoạch Hành động Khắc phục & Phòng ngừa bắt buộc cho NCC Hạng C để xử lý tiêu chí ≤ 3 điểm.', threshold: 'Tái đánh giá sau 6 tháng', category: 'Operations' },
  { symbol: 'AVL', full_en: 'Approved Vendor List', desc_vi: 'Sổ Danh sách Nhà cung cấp Được phê duyệt sau khi đạt sàng lọc Bước 3 và đủ 3 cấp ký duyệt Bước 7.', threshold: 'Hạng A, B, C (có ĐK)', category: 'Operations' },
  { symbol: 'Scorecard 100', latex: '\\text{Score} = \\sum_{j=1}^{14} W_j \\cdot \\frac{S_j}{5}', full_en: 'Weighted Scoring Scorecard', desc_vi: 'Thẻ điểm 100 điểm kết hợp trọng số toàn cục 14 tiêu chí phụ và điểm thô thang 1–5.', threshold: 'A≥85, B≥70, C≥55, D<55', category: 'Operations' }
];

export const ACADEMIC_REFERENCES: Array<{ id: number; citation: string; focus: string }> = [
  { id: 1, citation: 'Ho, W., Xu, X., & Dey, P. K. (2010). Multi-criteria decision making approaches for supplier evaluation and selection: A literature review. European Journal of Operational Research, 202(1), 16–24.', focus: 'Tổng quan MCDM lựa chọn NCC' },
  { id: 2, citation: 'Keshavarz Ghorabaee, M., Amiri, M., Zavadskas, E. K., & Antucheviciene, J. (2017). Supplier evaluation and selection in fuzzy environments: A review of MADM approaches. Economic Research, 30(1), 1073–1118.', focus: '339 ấn phẩm Fuzzy MCDM' },
  { id: 3, citation: 'Khodadadzadeh, T., & Sadjadi, S. J. (2013). A state-of-art review on supplier selection problem. Decision Science Letters, 2(2), 59–70.', focus: 'Tổng quan DEA, TOPSIS, AHP (2000–2012)' },
  { id: 4, citation: 'Tronnebati, I., El Yadari, M., & Jawab, F. (2022). A review of green supplier evaluation and selection issues using MCDM, MP and AI models. Sustainability, 14(24), 16714.', focus: 'Thống kê 1.098 bài báo Scopus (1990–2020)' },
  { id: 5, citation: 'Tronnebati, I., & Jawab, F. (2023). Green and sustainable supplier selection: Literature synthesis and taxonomy. Supply Chain Analytics.', focus: 'Phân loại tiêu chí bền vững' },
  { id: 6, citation: 'Dutta, P., Jaikumar, B., & Arora, M. S. (2022). Applications of data envelopment analysis in supplier selection between 2000 and 2020: A literature review. Annals of Operations Research, 315, 1399–1454.', focus: '161 bài báo ứng dụng DEA trên Scopus' },
  { id: 7, citation: 'Chai, J., Liu, J. N. K., & Ngai, E. W. T. (2013). Application of decision-making techniques in supplier selection: A systematic review of literature. Expert Systems with Applications, 40(10), 3872–3885.', focus: 'Hệ thống hóa kỹ thuật ra quyết định' },
  { id: 8, citation: 'De Boer, L., Labro, E., & Morlacchi, P. (2001). A review of methods supporting supplier selection. European Journal of Purchasing & Supply Management, 7(2), 75–89.', focus: 'Khung quy trình lựa chọn NCC' },
  { id: 9, citation: 'Kraljic, P. (1983). Purchasing must become supply management. Harvard Business Review, 61(5), 109–117.', focus: 'Ma trận phân loại Strategic / Leverage / Routine' },
  { id: 10, citation: 'Monczka, R. M., Handfield, R. B., Giunipero, L. C., & Patterson, J. L. (2020). Purchasing and Supply Chain Management (7th ed.). Cengage Learning.', focus: 'Quy trình đánh giá NCC & Scorecard' },
  { id: 11, citation: 'Junior, F. R. L., Osiro, L., & Carpinetti, L. C. R. (2014). A comparison between Fuzzy AHP and Fuzzy TOPSIS methods to supplier selection. Applied Soft Computing, 21, 194–209.', focus: 'So sánh thực nghiệm AHP & TOPSIS' },
  { id: 12, citation: 'Wang, Y.-M., & Luo, Y. (2009). On rank reversal in decision analysis. Mathematical and Computer Modelling, 49(5–6), 1221–1229.', focus: 'Hiện tượng Rank Reversal trong TOPSIS/AHP' },
  { id: 13, citation: 'García-Cascales, M. S., & Lamata, M. T. (2012). On rank reversal and TOPSIS method. Mathematical and Computer Modelling, 56(5–6), 123–132.', focus: 'Phân tích nguyên nhân dịch chuyển A+/A-' },
  { id: 14, citation: 'Saaty, T. L. (1980). The Analytic Hierarchy Process: Planning, Priority Setting, Resource Allocation. McGraw-Hill.', focus: 'Nền tảng toán học AHP, thang 1–9 và bảng RI' },
  { id: 15, citation: 'Hwang, C. L., & Yoon, K. (1981). Multiple Attribute Decision Making: Methods and Applications. Springer-Verlag.', focus: 'Nền tảng thuật toán TOPSIS 6 bước' },
  { id: 16, citation: 'Charnes, A., Cooper, W. W., & Rhodes, E. (1978). Measuring the efficiency of decision making units. European Journal of Operational Research, 2(6), 429–444.', focus: 'Mô hình DEA CCR (CRS)' },
  { id: 17, citation: 'Cooper, W. W., Seiford, L. M., & Tone, K. (2007). Data Envelopment Analysis: A Comprehensive Text with Models, Applications, References and DEA-Solver Software (2nd ed.). Springer.', focus: 'Quy tắc cỡ mẫu n ≥ max{m×s, 3(m+s)}' },
  { id: 18, citation: 'Weber, C. A., Current, J. R., & Benton, W. C. (1991). Vendor selection criteria and methods. European Journal of Operational Research, 50(1), 2–18.', focus: 'Hệ thống tiêu chí đánh giá NCC' },
  { id: 19, citation: 'Dickson, G. W. (1966). An analysis of vendor selection systems and decisions. Journal of Purchasing, 2(1), 5–17.', focus: '23 tiêu chí kinh điển lựa chọn NCC' },
  { id: 20, citation: 'Banker, R. D., Charnes, A., & Cooper, W. W. (1984). Some models for estimating technical and scale inefficiencies in data envelopment analysis. Management Science, 30(9), 1078–1092.', focus: 'Mô hình DEA BCC (VRS) & hiệu quả quy mô' }
];
