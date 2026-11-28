export type RoleCode =
  | 'LECTURER_ADMIN'
  | 'STUDENT_SANDBOX'
  | 'HEAD_PURCHASING'
  | 'PURCHASING_LEGAL'
  | 'COMMITTEE_MEMBER'
  | 'DIRECTOR'
  | 'SUPPLIER';

export type Department =
  | 'Purchasing'
  | 'QA'
  | 'Planning'
  | 'Engineering'
  | 'Finance'
  | 'Legal'
  | 'Board'
  | 'Academic'
  | 'External';

export type KraljicClass = 'STRATEGIC' | 'LEVERAGE' | 'ROUTINE';
export type EvaluationDepth = 'FULL_ONSITE_AUDIT' | 'STANDARD_DESK_AUDIT' | 'LIGHTWEIGHT_CHECK';
export type ScreeningStatus = 'PENDING' | 'PASSED' | 'FAILED_EXCLUDED';
export type EvalType = 'FIRST_TIME' | 'PERIODIC' | 'SANDBOX';
export type CycleStatus =
  | 'DRAFT'
  | 'STEP1_CLASSIFIED'
  | 'STEP2_COMMITTEE'
  | 'STEP3_SCREENING'
  | 'STEP4_AHP_LOCKED'
  | 'STEP5_DATA_COLLECT'
  | 'STEP6_SCORED'
  | 'STEP7_APPROVED'
  | 'STEP8_MONITORING';

export type SupplierGrade = 'A' | 'B' | 'C' | 'D';
export type AvlStatus = 'PREFERRED_LONG_TERM' | 'APPROVED_ACTIVE' | 'CONDITIONAL_CAPA' | 'SUSPENDED' | 'REMOVED';
export type CapaStatus = 'OPEN' | 'IN_PROGRESS' | 'SUBMITTED' | 'VERIFIED_CLOSED' | 'OVERDUE';
export type WeightSourceMode = 1 | 2 | 3;

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  department: Department;
  role: RoleCode;
  role_name_vi: string;
  supplier_id?: string | null;
}

// ============================================================
// AHP TYPES (FR-CALC-01 .. FR-CALC-04)
// ============================================================
export interface AhpCriterion {
  code: string;
  name: string;
}

export interface AhpExpertMatrixInput {
  expert_id: string;
  expert_name?: string;
  /** Keys formatted as "C1-C2" or "0-1" for i < j */
  upper_triangle: Record<string, number>;
}

export interface AhpCalculateInput {
  criteria: AhpCriterion[];
  expert_matrices: AhpExpertMatrixInput[];
}

export interface AhpInconsistentPairHint {
  i: number;
  j: number;
  pair: string;
  criterion_i: string;
  criterion_j: string;
  entered_value: number;
  implied_ratio: number;
  linear_deviation: number;
  symmetric_ratio: number;
  suggestion_text: string;
}

export interface AhpPriorityWeight {
  code: string;
  name: string;
  weight: number;
  weight_pct: number;
}

export interface AhpCalculateResult {
  n_criteria: number;
  criteria: AhpCriterion[];
  expert_count: number;
  consensus_matrix: number[][];
  column_sums: number[];
  normalized_matrix: number[][];
  priority_weights: AhpPriorityWeight[];
  weights_vector: number[];
  wsv: number[];
  cv: number[];
  lambda_max: number;
  ci: number;
  ri: number;
  cr: number;
  cr_pct: number;
  is_consistent: boolean;
  status: 'CONSISTENT' | 'INCONSISTENT';
  status_label: string;
  can_lock: boolean;
  inconsistent_pairs_hint: AhpInconsistentPairHint[];
  advisory_warnings: string[];
}

// ============================================================
// SUB-CRITERIA WEIGHTS & SCORECARD 100 (FR-CALC-05 .. 06)
// ============================================================
export interface SubCriterionDefinition {
  code: string; // Canonical: SC1_1 .. SC6_2
  template_code: string; // Display: C1.1 / CF1.1
  group_code: string; // C1 .. C6
  group_name: string;
  group_name_vi: string;
  name_vi: string;
  name_en: string;
  default_points: number; // e.g., 15, 8, 7...
  local_weight: number; // e.g., 15/30 = 0.5
  data_source_vi: string;
  data_source_en: string;
  rubric: Record<1 | 2 | 3 | 4 | 5, string>;
}

export interface SubCriteriaWeightRow {
  code: string;
  template_code: string;
  group_code: string;
  group_name: string;
  name_vi: string;
  name_en: string;
  local_weight: number;
  global_weight: number;
  global_points: number;
  proposed_points: number;
  difference: number;
  group_local_sum: number;
}

export interface SubCriteriaWeightsResult {
  weight_source_mode: WeightSourceMode;
  mode_label: 'PROPOSED_FORM' | 'AHP_WEIGHTS_SHEET1' | 'CUSTOM_LOCAL_AHP';
  active_group_weights: Record<string, number>;
  group_summary: Array<{
    group_code: string;
    group_name: string;
    proposed_weight: number;
    ahp_weight: number;
    active_weight: number;
    local_sum_check: number;
  }>;
  sub_criteria: SubCriteriaWeightRow[];
  total_global_weight: number;
  total_global_points: number;
  total_proposed_points: number;
  total_difference: number;
}

export interface ScorecardItemInput {
  sub_criterion_code: string;
  raw_score: number; // 1..5
  note?: string;
}

export interface ScorecardItemResult {
  sub_criterion_code: string;
  template_code: string;
  group_code: string;
  group_name: string;
  name_vi: string;
  name_en: string;
  global_points: number;
  raw_score: number;
  weighted_score: number;
  gap: number;
  is_weak: boolean; // raw_score <= 3
  note?: string;
}

export interface ScorecardGroupSubtotal {
  group_code: string;
  group: string;
  group_vi: string;
  achieved: number;
  max_points: number;
  gap: number;
  pct_achieved: number;
}

export interface ScorecardResult {
  total_score: number;
  max_score: number;
  total_gap: number;
  grade: SupplierGrade;
  grade_label_vi: string;
  recommended_action: string;
  capa_required: boolean;
  avl_eligible: boolean;
  review_interval_months: number | null;
  items: ScorecardItemResult[];
  group_subtotals: ScorecardGroupSubtotal[];
  gap_ranking: ScorecardGroupSubtotal[];
  weak_criteria_le_3: string[];
  weak_items: ScorecardItemResult[];
}

// ============================================================
// TOPSIS TYPES (FR-CALC-07 .. FR-CALC-09)
// ============================================================
export type TopsisCriterionType = 'Benefit' | 'Cost';

export interface TopsisCriterionInput {
  name: string;
  weight: number;
  type: TopsisCriterionType;
  unit?: string;
}

export interface TopsisAlternativeInput {
  id?: string;
  label: string;
  values: number[];
}

export interface TopsisRunInput {
  run_name?: string;
  criteria: TopsisCriterionInput[];
  alternatives: TopsisAlternativeInput[];
  previous_ranking?: Array<{ label: string; rank: number; ci: number }>;
  previous_ideal_positive?: number[];
  previous_ideal_negative?: number[];
}

export interface TopsisItemResult {
  index: number;
  label: string;
  raw_values: number[];
  normalized_values: number[];
  weighted_values: number[];
  d_plus: number;
  d_minus: number;
  ci: number;
  rank: number;
  tie_breaker_value: number;
}

export interface TopsisRankReversalReport {
  has_comparison: boolean;
  alternatives_changed: boolean;
  ideal_shifted: boolean;
  true_rank_reversal: boolean;
  inverted_pairs: Array<{
    a: string;
    b: string;
    prev_order: string;
    curr_order: string;
  }>;
  ci_deltas: Array<{
    label: string;
    prev_ci: number;
    curr_ci: number;
    delta: number;
    prev_rank: number;
    curr_rank: number;
  }>;
  banner_level: 'NONE' | 'AMBER_IDEAL_SHIFT' | 'RED_RANK_REVERSAL';
  message_vi: string;
}

export interface TopsisRunResult {
  run_name: string;
  criteria: TopsisCriterionInput[];
  column_norms: number[];
  normalized_matrix: number[][];
  weighted_matrix: number[][];
  ideal_positive: number[];
  ideal_negative: number[];
  results: TopsisItemResult[];
  results_by_original_order: TopsisItemResult[];
  best_supplier: string;
  zero_dispersion: boolean;
  advisory_warnings: string[];
  rank_reversal: TopsisRankReversalReport;
}

// ============================================================
// DEA TYPES (FR-CALC-10 .. FR-CALC-11)
// ============================================================
export type DeaModelType = 'CCR' | 'BCC';
export type DeaOrientation = 'INPUT' | 'OUTPUT';

export interface DeaVariableDef {
  name: string;
  unit?: string;
}

export interface DeaDmuInput {
  id?: string;
  label: string;
  inputs: number[];
  outputs: number[];
}

export interface DeaRunInput {
  model_type: DeaModelType;
  orientation: DeaOrientation;
  inputs: DeaVariableDef[];
  outputs: DeaVariableDef[];
  dmus: DeaDmuInput[];
  compute_scale_efficiency?: boolean;
  force_run_below_threshold?: boolean;
}

export interface DeaPeerRef {
  index: number;
  label: string;
  lambda: number;
}

export interface DeaDmuResult {
  index: number;
  label: string;
  theta: number; // Always normalized in (0, 1]
  phi?: number; // For output-oriented >= 1
  efficiency_status: 'EFFICIENT' | 'WEAKLY_EFFICIENT' | 'INEFFICIENT';
  is_efficient: boolean; // Pareto-Koopmans strong efficiency
  is_radial_efficient: boolean; // theta == 1
  peers: DeaPeerRef[];
  slacks: {
    inputs: number[];
    outputs: number[];
  };
  targets: {
    inputs: number[];
    outputs: number[];
  };
  input_reduction_potential_pct: number;
  scale_efficiency?: number;
  theta_ccr?: number;
  theta_bcc?: number;
  outlier_flags: string[];
}

export interface DeaRunResult {
  model_type: DeaModelType;
  orientation: DeaOrientation;
  inputs: DeaVariableDef[];
  outputs: DeaVariableDef[];
  dmu_count: number;
  min_recommended_dmu: number;
  sample_size_warning: boolean;
  warning_message: string | null;
  efficient_count: number;
  weakly_efficient_count: number;
  inefficient_count: number;
  avg_efficiency: number;
  outlier_warnings: Array<{ dmu: string; variable: string; value: number; z_score: number }>;
  results: DeaDmuResult[];
}

// ============================================================
// EXCEL WORKBOOK TYPES (FR-CALC-12)
// ============================================================
export interface ParsedWorkbookSummary {
  detected_sheets: string[];
  validation_status: 'VALID' | 'INVALID';
  errors: string[];
  ahp?: {
    criteria: AhpCriterion[];
    upper_triangle: Record<string, number>;
    result: AhpCalculateResult;
  };
  sub_criteria?: {
    weight_source_mode: WeightSourceMode;
    proposed_group_weights: number[];
    local_weights: number[];
    result: SubCriteriaWeightsResult;
  };
  topsis?: {
    criteria: TopsisCriterionInput[];
    alternatives: TopsisAlternativeInput[];
    result: TopsisRunResult;
  };
  parsed_summary: {
    ahp_n?: number;
    ahp_cr?: number;
    subcriteria_switch_b3?: number;
    subcriteria_total_points?: number;
    topsis_suppliers_count?: number;
    topsis_best?: string;
  };
}
