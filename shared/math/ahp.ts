import { SAATY_RI_TABLE } from '../constants';
import type {
  AhpCalculateInput,
  AhpCalculateResult,
  AhpInconsistentPairHint
} from '../types';

const MIN_SAATY = 1 / 9 - 1e-6;
const MAX_SAATY = 9 + 1e-6;

export function calculateAhp(input: AhpCalculateInput): AhpCalculateResult {
  const { criteria, expert_matrices } = input;
  const n = criteria.length;

  if (n < 1 || n > 10) {
    throw new Error(`Số lượng tiêu chí AHP phải nằm trong khoảng [1, 10] (hiện nhận n = ${n}).`);
  }
  if (!expert_matrices || expert_matrices.length < 1) {
    throw new Error('Cần ít nhất 1 ma trận đánh giá chuyên gia (K >= 1).');
  }

  const K = expert_matrices.length;
  const consensus: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(1));

  // Step 1: Aggregate K expert upper-triangle judgments via Geometric Mean (FR-CALC-01)
  for (let i = 0; i < n; i++) {
    consensus[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      const keyCode = `${criteria[i].code}-${criteria[j].code}`;
      const keyIdx = `${i}-${j}`;
      let product = 1;

      for (let k = 0; k < K; k++) {
        const ut = expert_matrices[k].upper_triangle;
        const val = ut[keyCode] ?? ut[keyIdx];
        if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
          throw new Error(
            `Thiếu hoặc sai giá trị cặp (${criteria[i].code}, ${criteria[j].code}) của chuyên gia #${k + 1}.`
          );
        }
        if (val < MIN_SAATY || val > MAX_SAATY) {
          throw new Error(
            `Giá trị cặp (${criteria[i].code}, ${criteria[j].code}) = ${val} nằm ngoài thang Saaty [1/9, 9].`
          );
        }
        product *= val;
      }

      const geoMean = K === 1 ? product : Math.pow(product, 1 / K);
      consensus[i][j] = geoMean;
      consensus[j][i] = 1 / geoMean;
    }
  }

  // Step 2: Column sums S_j (FR-CALC-02)
  const columnSums: number[] = Array<number>(n).fill(0);
  for (let j = 0; j < n; j++) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      sum += consensus[i][j];
    }
    columnSums[j] = sum;
  }

  // Step 3: Normalized matrix N and Priority Weights w_i (Row average of N)
  const normalized: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0));
  const weights: number[] = Array<number>(n).fill(0);

  for (let i = 0; i < n; i++) {
    let rowSum = 0;
    for (let j = 0; j < n; j++) {
      const nij = consensus[i][j] / columnSums[j];
      normalized[i][j] = nij;
      rowSum += nij;
    }
    weights[i] = rowSum / n;
  }

  // Step 4: WSV_i, CV_i, lambda_max, CI, RI, CR (FR-CALC-03)
  const wsv: number[] = Array<number>(n).fill(0);
  const cv: number[] = Array<number>(n).fill(0);
  let cvSum = 0;

  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = 0; j < n; j++) {
      s += consensus[i][j] * weights[j];
    }
    wsv[i] = s;
    cv[i] = s / weights[i];
    cvSum += cv[i];
  }

  const lambdaMax = cvSum / n;
  const ci = n <= 1 ? 0 : Math.max(0, (lambdaMax - n) / (n - 1));
  const ri = SAATY_RI_TABLE[n] ?? 1.49;
  const cr = n <= 2 ? 0 : ci / ri;
  const isConsistent = cr < 0.1;

  // Step 5: Compute deviation hints for all upper-triangle pairs
  const allPairs: AhpInconsistentPairHint[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const aij = consensus[i][j];
      const implied = weights[i] / weights[j];
      const linearDev = Math.abs(aij - implied);
      const symRatio = Math.max(aij / implied, implied / aij);
      allPairs.push({
        i,
        j,
        pair: `${criteria[i].code}-${criteria[j].code}`,
        criterion_i: `${criteria[i].code} ${criteria[i].name}`,
        criterion_j: `${criteria[j].code} ${criteria[j].name}`,
        entered_value: aij,
        implied_ratio: implied,
        linear_deviation: linearDev,
        symmetric_ratio: symRatio,
        suggestion_text: `Cặp ${criteria[i].code}–${criteria[j].code}: đang nhập ${formatNum(aij, 2)} trong khi tỷ lệ trọng số gợi ý w_i/w_j ≈ ${formatNum(implied, 2)} (|Δ| = ${formatNum(linearDev, 4)}, tỷ số đối xứng ${formatNum(symRatio, 2)}×).`
      });
    }
  }

  // Primary sort by SRS linear deviation |a_ij - w_i/w_j| descending (exact TC-05 match)
  allPairs.sort((a, b) => b.linear_deviation - a.linear_deviation || b.symmetric_ratio - a.symmetric_ratio);

  const inconsistentHints = isConsistent ? [] : allPairs.slice(0, 3);
  const advisoryWarnings: string[] = [];
  if (K === 1) {
    advisoryWarnings.push(
      'Đang ở chế độ 1 chuyên gia (K = 1). Trong quy trình doanh nghiệp chính thức, Hội đồng cần >= 3 chuyên gia tổng hợp bằng Trung bình nhân.'
    );
  }
  if (n <= 2) {
    advisoryWarnings.push(
      `Ma trận bậc n = ${n} có RI = 0.00 và luôn nhất quán tuyệt đối theo toán học (CR = 0.0000).`
    );
  }

  return {
    n_criteria: n,
    criteria,
    expert_count: K,
    consensus_matrix: consensus,
    column_sums: columnSums,
    normalized_matrix: normalized,
    priority_weights: criteria.map((c, idx) => ({
      code: c.code,
      name: c.name,
      weight: weights[idx],
      weight_pct: Number((weights[idx] * 100).toFixed(2))
    })),
    weights_vector: weights,
    wsv,
    cv,
    lambda_max: lambdaMax,
    ci,
    ri,
    cr,
    cr_pct: Number((cr * 100).toFixed(2)),
    is_consistent: isConsistent,
    status: isConsistent ? 'CONSISTENT' : 'INCONSISTENT',
    status_label: isConsistent ? 'CONSISTENT (CR < 10%)' : 'INCONSISTENT - revise judgments',
    can_lock: isConsistent,
    inconsistent_pairs_hint: inconsistentHints,
    advisory_warnings: advisoryWarnings
  };
}

function formatNum(v: number, digits: number): string {
  return Number.isFinite(v) ? v.toFixed(digits) : '0';
}
