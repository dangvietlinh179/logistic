import { DEFAULT_CRITERIA_GROUPS, GENERAL_SUB_CRITERIA } from '../constants';
import type {
  ScorecardGroupSubtotal,
  ScorecardItemInput,
  ScorecardItemResult,
  ScorecardResult,
  SubCriteriaWeightRow,
  SubCriteriaWeightsResult,
  SubCriterionDefinition,
  SupplierGrade,
  WeightSourceMode
} from '../types';

export interface SubCriteriaWeightsInput {
  mode: WeightSourceMode;
  sub_criteria?: SubCriterionDefinition[];
  /** Group weights from AHP (C1..C6), required when mode === 2 (or optional for mode === 3) */
  ahp_group_weights?: Record<string, number>;
  /** Custom group weights if overridden in mode 3 */
  custom_group_weights?: Record<string, number>;
  /** Custom local weights keyed by canonical code (SC1_1..SC6_2) when mode === 3 */
  custom_local_weights?: Record<string, number>;
}

/**
 * Computes 14 sub-criteria global weights & global points (Sheet 2: SubCriteria_Weights, FR-CALC-05).
 */
export function calculateSubCriteriaWeights(input: SubCriteriaWeightsInput): SubCriteriaWeightsResult {
  const defs = input.sub_criteria ?? GENERAL_SUB_CRITERIA;
  const mode = input.mode;

  const proposedGroupMap: Record<string, number> = {};
  for (const g of DEFAULT_CRITERIA_GROUPS) {
    proposedGroupMap[g.code] = g.proposed_weight;
  }

  // Fallback AHP group weights to proposed if not provided
  const ahpGroupMap: Record<string, number> = {};
  for (const g of DEFAULT_CRITERIA_GROUPS) {
    ahpGroupMap[g.code] = input.ahp_group_weights?.[g.code] ?? g.proposed_weight;
  }

  const activeGroupMap: Record<string, number> = {};
  for (const g of DEFAULT_CRITERIA_GROUPS) {
    if (mode === 1) {
      activeGroupMap[g.code] = proposedGroupMap[g.code];
    } else if (mode === 2) {
      activeGroupMap[g.code] = ahpGroupMap[g.code];
    } else {
      activeGroupMap[g.code] =
        input.custom_group_weights?.[g.code] ??
        input.ahp_group_weights?.[g.code] ??
        proposedGroupMap[g.code];
    }
  }

  // Validate sum of active group weights == 1.0 (BR-05)
  const groupSum = Object.values(activeGroupMap).reduce((acc, v) => acc + v, 0);
  if (Math.abs(groupSum - 1) > 1e-5) {
    throw new Error(`Tổng trọng số 6 nhóm tiêu chí phải bằng 100% (hiện tại = ${(groupSum * 100).toFixed(4)}%).`);
  }

  // Resolve local weights per sub-criterion and check per-group SUMIF = 1.0 (BR-CALC-02)
  const groupLocalSums: Record<string, number> = {};
  const resolvedLocals: Record<string, number> = {};

  for (const sc of defs) {
    const local =
      mode === 3 && input.custom_local_weights?.[sc.code] !== undefined
        ? input.custom_local_weights[sc.code]
        : sc.local_weight;
    if (!Number.isFinite(local) || local < 0 || local > 1) {
      throw new Error(`Trọng số nội bộ (local_weight) của ${sc.code} không hợp lệ: ${local}.`);
    }
    resolvedLocals[sc.code] = local;
    groupLocalSums[sc.group_code] = (groupLocalSums[sc.group_code] ?? 0) + local;
  }

  for (const [gCode, sum] of Object.entries(groupLocalSums)) {
    if (Math.abs(sum - 1) > 1e-5) {
      throw new Error(
        `BR-CALC-02: Tổng trọng số nội bộ trong nhóm ${gCode} bắt buộc bằng 100% (hiện tại = ${(sum * 100).toFixed(4)}%).`
      );
    }
  }

  const rows: SubCriteriaWeightRow[] = [];
  let totalGlobalWeight = 0;
  let totalGlobalPoints = 0;
  let totalProposedPoints = 0;
  let totalDiff = 0;

  for (const sc of defs) {
    const groupW = activeGroupMap[sc.group_code];
    const localW = resolvedLocals[sc.code];
    const globalW = groupW * localW;
    const globalPts = globalW * 100;
    const diff = globalPts - sc.default_points;

    totalGlobalWeight += globalW;
    totalGlobalPoints += globalPts;
    totalProposedPoints += sc.default_points;
    totalDiff += diff;

    rows.push({
      code: sc.code,
      template_code: sc.template_code,
      group_code: sc.group_code,
      group_name: sc.group_name,
      name_vi: sc.name_vi,
      name_en: sc.name_en,
      local_weight: localW,
      global_weight: globalW,
      global_points: globalPts,
      proposed_points: sc.default_points,
      difference: diff,
      group_local_sum: groupLocalSums[sc.group_code]
    });
  }

  const modeLabel =
    mode === 1 ? 'PROPOSED_FORM' : mode === 2 ? 'AHP_WEIGHTS_SHEET1' : 'CUSTOM_LOCAL_AHP';

  return {
    weight_source_mode: mode,
    mode_label: modeLabel,
    active_group_weights: activeGroupMap,
    group_summary: DEFAULT_CRITERIA_GROUPS.map((g) => ({
      group_code: g.code,
      group_name: g.excel_label,
      proposed_weight: proposedGroupMap[g.code],
      ahp_weight: ahpGroupMap[g.code],
      active_weight: activeGroupMap[g.code],
      local_sum_check: groupLocalSums[g.code] ?? 0
    })),
    sub_criteria: rows,
    total_global_weight: totalGlobalWeight,
    total_global_points: totalGlobalPoints,
    total_proposed_points: totalProposedPoints,
    total_difference: totalDiff
  };
}

export function classifyGrade(totalScore: number): {
  grade: SupplierGrade;
  label_vi: string;
  action: string;
  capa_required: boolean;
  avl_eligible: boolean;
  review_interval_months: number | null;
} {
  // Handle tiny float representation noise around boundaries (e.g. 84.99999999999 -> 85.0 only at 1e-9)
  const s = Math.round(totalScore * 1e6) / 1e6;
  if (s >= 85.0) {
    return {
      grade: 'A',
      label_vi: 'Hạng A — Nhà cung cấp ưu tiên (Preferred)',
      action: 'Nhà cung cấp ưu tiên; xem xét ký hợp đồng dài hạn, đưa vào AVL (tái đánh giá 12 tháng)',
      capa_required: false,
      avl_eligible: true,
      review_interval_months: 12
    };
  }
  if (s >= 70.0) {
    return {
      grade: 'B',
      label_vi: 'Hạng B — Đạt yêu cầu (Acceptable)',
      action: 'Chấp nhận; tiếp tục hợp tác, tái đánh giá hàng năm (12 tháng)',
      capa_required: false,
      avl_eligible: true,
      review_interval_months: 12
    };
  }
  if (s >= 55.0) {
    return {
      grade: 'C',
      label_vi: 'Hạng C — Hợp tác có điều kiện (Conditional)',
      action: 'Hợp tác có điều kiện; bắt buộc lập Kế hoạch CAPA khắc phục tiêu chí <= 3 điểm và tái đánh giá sau 6 tháng',
      capa_required: true,
      avl_eligible: true,
      review_interval_months: 6
    };
  }
  return {
    grade: 'D',
    label_vi: 'Hạng D — Không đạt (Disqualified)',
    action: 'Ngừng hợp tác / Không đưa vào Danh sách Nhà cung cấp Được phê duyệt (AVL)',
    capa_required: false,
    avl_eligible: false,
    review_interval_months: null
  };
}

/**
 * Calculates 100-point Scorecard, Grade A/B/C/D, Weaknesses <= 3, and 6-group Gap Analysis (FR-CALC-06).
 */
export function calculateScorecard(
  weightRows: SubCriteriaWeightRow[],
  scoreInputs: ScorecardItemInput[]
): ScorecardResult {
  const inputMap = new Map<string, ScorecardItemInput>();
  for (const item of scoreInputs) {
    inputMap.set(item.sub_criterion_code, item);
  }

  const items: ScorecardItemResult[] = [];
  const groupAcc = new Map<string, { achieved: number; max: number }>();

  let totalScore = 0;
  let maxScore = 0;

  for (const wRow of weightRows) {
    const inp = inputMap.get(wRow.code);
    if (!inp) {
      throw new Error(`Thiếu điểm thô cho tiêu chí ${wRow.code} (${wRow.name_vi}).`);
    }
    const raw = inp.raw_score;
    if (!Number.isFinite(raw) || raw < 1 || raw > 5 || !Number.isInteger(raw)) {
      throw new Error(`BR-07: Điểm thô S_j của ${wRow.code} phải là số nguyên từ 1 đến 5 (nhận ${raw}).`);
    }

    const weighted = (wRow.global_points * raw) / 5;
    const gap = wRow.global_points - weighted;
    const isWeak = raw <= 3;

    totalScore += weighted;
    maxScore += wRow.global_points;

    const gPrev = groupAcc.get(wRow.group_code) ?? { achieved: 0, max: 0 };
    groupAcc.set(wRow.group_code, {
      achieved: gPrev.achieved + weighted,
      max: gPrev.max + wRow.global_points
    });

    items.push({
      sub_criterion_code: wRow.code,
      template_code: wRow.template_code,
      group_code: wRow.group_code,
      group_name: wRow.group_name,
      name_vi: wRow.name_vi,
      name_en: wRow.name_en,
      global_points: wRow.global_points,
      raw_score: raw,
      weighted_score: weighted,
      gap,
      is_weak: isWeak,
      note: inp.note
    });
  }

  const groupSubtotals: ScorecardGroupSubtotal[] = DEFAULT_CRITERIA_GROUPS.map((g) => {
    const acc = groupAcc.get(g.code) ?? { achieved: 0, max: 0 };
    const gap = acc.max - acc.achieved;
    return {
      group_code: g.code,
      group: g.excel_label,
      group_vi: g.name_vi,
      achieved: acc.achieved,
      max_points: acc.max,
      gap,
      pct_achieved: acc.max > 0 ? (acc.achieved / acc.max) * 100 : 0
    };
  });

  const gapRanking = [...groupSubtotals].sort((a, b) => b.gap - a.gap);
  const weakItems = items.filter((it) => it.is_weak);
  const gradeInfo = classifyGrade(totalScore);

  return {
    total_score: totalScore,
    max_score: maxScore,
    total_gap: maxScore - totalScore,
    grade: gradeInfo.grade,
    grade_label_vi: gradeInfo.label_vi,
    recommended_action: gradeInfo.action,
    capa_required: gradeInfo.capa_required,
    avl_eligible: gradeInfo.avl_eligible,
    review_interval_months: gradeInfo.review_interval_months,
    items,
    group_subtotals: groupSubtotals,
    gap_ranking: gapRanking,
    weak_criteria_le_3: weakItems.map((w) => w.sub_criterion_code),
    weak_items: weakItems
  };
}
