import type {
  TopsisItemResult,
  TopsisRankReversalReport,
  TopsisRunInput,
  TopsisRunResult
} from '../types';

/**
 * Full 6-step TOPSIS algorithm (Hwang & Yoon, 1981) + 2-tier Rank Reversal detector (FR-CALC-07..09).
 */
export function runTopsis(input: TopsisRunInput): TopsisRunResult {
  const { criteria, alternatives } = input;
  const n = criteria.length;
  const m = alternatives.length;

  if (n < 1) throw new Error('Cần ít nhất 1 tiêu chí cho TOPSIS.');
  if (m < 2) throw new Error('Cần ít nhất 2 nhà cung cấp (m >= 2) để xếp hạng TOPSIS.');

  const weightSum = criteria.reduce((acc, c) => acc + c.weight, 0);
  if (Math.abs(weightSum - 1) > 1e-6) {
    throw new Error(`Tổng trọng số TOPSIS phải bằng 1.00 (hiện tại = ${weightSum.toFixed(6)}).`);
  }
  for (const c of criteria) {
    if (!Number.isFinite(c.weight) || c.weight < 0) {
      throw new Error(`Trọng số tiêu chí "${c.name}" phải >= 0.`);
    }
    if (c.type !== 'Benefit' && c.type !== 'Cost') {
      throw new Error(`Loại tiêu chí "${c.name}" phải là Benefit hoặc Cost.`);
    }
  }
  for (const alt of alternatives) {
    if (alt.values.length !== n) {
      throw new Error(`NCC "${alt.label}" có ${alt.values.length} giá trị nhưng cần đúng ${n} tiêu chí.`);
    }
    for (let j = 0; j < n; j++) {
      const v = alt.values[j];
      if (!Number.isFinite(v) || v < 0) {
        throw new Error(`Giá trị [${alt.label}, ${criteria[j].name}] phải là số thực không âm (>= 0).`);
      }
    }
  }

  // Step 2: Column Euclidean norms Norm_j & normalized matrix R
  const columnNorms: number[] = Array<number>(n).fill(0);
  for (let j = 0; j < n; j++) {
    let sumSq = 0;
    for (let i = 0; i < m; i++) {
      sumSq += alternatives[i].values[j] ** 2;
    }
    columnNorms[j] = Math.sqrt(sumSq);
  }

  const normalizedMatrix: number[][] = Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      columnNorms[j] > 0 ? alternatives[i].values[j] / columnNorms[j] : 0
    )
  );

  // Step 3: Weighted normalized matrix V
  const weightedMatrix: number[][] = Array.from({ length: m }, (_, i) =>
    Array.from({ length: n }, (_, j) => normalizedMatrix[i][j] * criteria[j].weight)
  );

  // Step 4: Positive Ideal (A+) & Negative Ideal (A-)
  const idealPositive: number[] = Array<number>(n).fill(0);
  const idealNegative: number[] = Array<number>(n).fill(0);

  for (let j = 0; j < n; j++) {
    let minV = Infinity;
    let maxV = -Infinity;
    for (let i = 0; i < m; i++) {
      const v = weightedMatrix[i][j];
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }
    if (criteria[j].type === 'Benefit') {
      idealPositive[j] = maxV;
      idealNegative[j] = minV;
    } else {
      idealPositive[j] = minV;
      idealNegative[j] = maxV;
    }
  }

  // Highest weighted criterion index for tie-breaker
  let maxWeightIdx = 0;
  for (let j = 1; j < n; j++) {
    if (criteria[j].weight > criteria[maxWeightIdx].weight) maxWeightIdx = j;
  }

  // Step 5 & 6: Distances D+, D- and Closeness Ci
  let zeroDispersion = true;
  const items: TopsisItemResult[] = alternatives.map((alt, i) => {
    let sumPlus = 0;
    let sumMinus = 0;
    for (let j = 0; j < n; j++) {
      sumPlus += (weightedMatrix[i][j] - idealPositive[j]) ** 2;
      sumMinus += (weightedMatrix[i][j] - idealNegative[j]) ** 2;
    }
    const dPlus = Math.sqrt(sumPlus);
    const dMinus = Math.sqrt(sumMinus);
    const denom = dPlus + dMinus;
    if (denom > 1e-12) zeroDispersion = false;
    const ci = denom > 1e-12 ? dMinus / denom : 0.5;
    const tieVal =
      criteria[maxWeightIdx].type === 'Benefit'
        ? alt.values[maxWeightIdx]
        : -alt.values[maxWeightIdx];

    return {
      index: i,
      label: alt.label,
      raw_values: [...alt.values],
      normalized_values: normalizedMatrix[i],
      weighted_values: weightedMatrix[i],
      d_plus: dPlus,
      d_minus: dMinus,
      ci,
      rank: 1,
      tie_breaker_value: tieVal
    };
  });

  // Excel RANK(..., 0) behavior: exact ties within 1e-9 share the same rank
  const sorted = [...items].sort(
    (a, b) =>
      Math.abs(b.ci - a.ci) > 1e-9
        ? b.ci - a.ci
        : b.tie_breaker_value - a.tie_breaker_value || a.index - b.index
  );

  for (let k = 0; k < sorted.length; k++) {
    if (k > 0 && Math.abs(sorted[k].ci - sorted[k - 1].ci) <= 1e-9) {
      sorted[k].rank = sorted[k - 1].rank;
    } else {
      sorted[k].rank = k + 1;
    }
  }

  const advisoryWarnings: string[] = [];
  if (m < 5) {
    advisoryWarnings.push(
      `Số lượng NCC hiện tại (m = ${m}) < 5: Theo khuyến nghị quy trình (BR-09), TOPSIS phát huy tốt nhất khi so sánh từ >= 5 NCC.`
    );
  }
  if (zeroDispersion) {
    advisoryWarnings.push(
      'Không có độ phân tán giữa các nhà cung cấp (A+ trùng A-): hệ thống gán C_i = 0.5000 và đồng hạng 1.'
    );
  }

  // 2-tier Rank Reversal Detection (FR-CALC-08 + TC-10 fix)
  const rankReversal = detectRankReversal(
    sorted,
    idealPositive,
    idealNegative,
    input.previous_ranking,
    input.previous_ideal_positive,
    input.previous_ideal_negative
  );

  return {
    run_name: input.run_name ?? 'TOPSIS Ranking',
    criteria,
    column_norms: columnNorms,
    normalized_matrix: normalizedMatrix,
    weighted_matrix: weightedMatrix,
    ideal_positive: idealPositive,
    ideal_negative: idealNegative,
    results: sorted,
    results_by_original_order: items,
    best_supplier: sorted[0].label,
    zero_dispersion: zeroDispersion,
    advisory_warnings: advisoryWarnings,
    rank_reversal: rankReversal
  };
}

function detectRankReversal(
  currSorted: TopsisItemResult[],
  currIdealPos: number[],
  currIdealNeg: number[],
  prevRanking?: Array<{ label: string; rank: number; ci: number }>,
  prevIdealPos?: number[],
  prevIdealNeg?: number[]
): TopsisRankReversalReport {
  if (!prevRanking || prevRanking.length === 0) {
    return {
      has_comparison: false,
      alternatives_changed: false,
      ideal_shifted: false,
      true_rank_reversal: false,
      inverted_pairs: [],
      ci_deltas: [],
      banner_level: 'NONE',
      message_vi: ''
    };
  }

  const prevMap = new Map(prevRanking.map((r) => [r.label, r]));
  const currMap = new Map(currSorted.map((r) => [r.label, r]));
  const commonLabels = currSorted.map((r) => r.label).filter((lbl) => prevMap.has(lbl));

  const alternativesChanged =
    prevRanking.length !== currSorted.length || commonLabels.length !== prevRanking.length;

  const ciDeltas = commonLabels.map((label) => {
    const p = prevMap.get(label)!;
    const c = currMap.get(label)!;
    return {
      label,
      prev_ci: p.ci,
      curr_ci: c.ci,
      delta: c.ci - p.ci,
      prev_rank: p.rank,
      curr_rank: c.rank
    };
  });

  let idealShifted = false;
  if (prevIdealPos && prevIdealNeg && prevIdealPos.length === currIdealPos.length) {
    for (let j = 0; j < currIdealPos.length; j++) {
      if (
        Math.abs(currIdealPos[j] - prevIdealPos[j]) > 1e-6 ||
        Math.abs(currIdealNeg[j] - prevIdealNeg[j]) > 1e-6
      ) {
        idealShifted = true;
        break;
      }
    }
  } else if (ciDeltas.some((d) => Math.abs(d.delta) > 1e-6)) {
    idealShifted = true;
  }

  const invertedPairs: TopsisRankReversalReport['inverted_pairs'] = [];
  for (let i = 0; i < commonLabels.length; i++) {
    for (let j = i + 1; j < commonLabels.length; j++) {
      const a = commonLabels[i];
      const b = commonLabels[j];
      const prevDiff = prevMap.get(a)!.rank - prevMap.get(b)!.rank;
      const currDiff = currMap.get(a)!.rank - currMap.get(b)!.rank;
      if (prevDiff * currDiff < 0) {
        invertedPairs.push({
          a,
          b,
          prev_order: prevDiff < 0 ? `${a} > ${b}` : `${b} > ${a}`,
          curr_order: currDiff < 0 ? `${a} > ${b}` : `${b} > ${a}`
        });
      }
    }
  }

  const trueRankReversal = invertedPairs.length > 0;

  if (trueRankReversal) {
    const pairList = invertedPairs.map((p) => `${p.a} ↔ ${p.b} (${p.prev_order} đổi thành ${p.curr_order})`).join('; ');
    return {
      has_comparison: true,
      alternatives_changed: alternativesChanged,
      ideal_shifted: idealShifted,
      true_rank_reversal: true,
      inverted_pairs: invertedPairs,
      ci_deltas: ciDeltas,
      banner_level: 'RED_RANK_REVERSAL',
      message_vi: `Phát hiện Đảo ngược Thứ hạng (Rank Reversal)! Sự thay đổi tập NCC làm dịch chuyển chuẩn vector và điểm lý tưởng A+/A-, đảo ngược cặp: ${pairList}.`
    };
  }

  if (alternativesChanged && idealShifted) {
    return {
      has_comparison: true,
      alternatives_changed: true,
      ideal_shifted: true,
      true_rank_reversal: false,
      inverted_pairs: [],
      ci_deltas: ciDeltas,
      banner_level: 'AMBER_IDEAL_SHIFT',
      message_vi:
        'Cảnh báo dịch chuyển A+/A- (Nguy cơ Rank Reversal): Việc thêm/bớt NCC đã làm thay đổi chuẩn vector Norm_j, điểm lý tưởng A+/A- và hệ số C_i của các NCC còn lại (dù thứ tự cặp hiện tại chưa đảo ngược).'
    };
  }

  return {
    has_comparison: true,
    alternatives_changed: alternativesChanged,
    ideal_shifted: idealShifted,
    true_rank_reversal: false,
    inverted_pairs: [],
    ci_deltas: ciDeltas,
    banner_level: 'NONE',
    message_vi: ''
  };
}

/**
 * Rebalances weight array proportionally when slider adjusts weight[changedIdx] so sum stays 1.0.
 */
export function rebalanceWeights(weights: number[], changedIdx: number, newVal: number): number[] {
  const clamped = Math.max(0, Math.min(1, newVal));
  const next = [...weights];
  const remainingTarget = 1 - clamped;
  const otherIndices = weights.map((_, idx) => idx).filter((idx) => idx !== changedIdx);
  const otherSum = otherIndices.reduce((acc, idx) => acc + weights[idx], 0);

  next[changedIdx] = clamped;
  if (otherIndices.length === 0) return [1];

  if (otherSum <= 1e-12) {
    const equalShare = remainingTarget / otherIndices.length;
    for (const idx of otherIndices) next[idx] = equalShare;
  } else {
    for (const idx of otherIndices) {
      next[idx] = (weights[idx] / otherSum) * remainingTarget;
    }
  }
  return next;
}
