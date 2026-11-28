import type { DeaDmuResult, DeaModelType, DeaOrientation, DeaPeerRef, DeaRunInput, DeaRunResult } from '../types';

const EPS = 1e-9;
const MAX_PIVOTS = 5000;

interface LpResult {
  status: 'OPTIMAL' | 'UNBOUNDED' | 'INFEASIBLE';
  objective: number;
  x: number[];
}

/**
 * Two-Phase Simplex LP Solver for standard form:
 *   minimize   c^T x
 *   subject to A x = b  (b >= 0)
 *              x >= 0
 * Uses Bland's anti-cycling rule for guaranteed termination on degenerate DEA LPs.
 */
function solveLpMin(c: number[], A: number[][], b: number[]): LpResult {
  const numRows = A.length;
  const numVars = c.length;

  // Ensure RHS b >= 0
  const A2 = A.map((row, i) => (b[i] < 0 ? row.map((v) => -v) : [...row]));
  const b2 = b.map((v) => (v < 0 ? -v : v));

  // Phase 1: Introduce artificial variables a_0 .. a_{numRows-1}
  // Minimize sum(a_i)
  const totalColsP1 = numVars + numRows;
  // Tableau rows: 0..numRows-1 are constraints, row numRows is objective row
  // Stored as [row][col], last col (totalColsP1) is RHS
  const tab: number[][] = Array.from({ length: numRows + 1 }, () =>
    Array<number>(totalColsP1 + 1).fill(0)
  );
  const basis: number[] = Array<number>(numRows).fill(0);

  for (let i = 0; i < numRows; i++) {
    for (let j = 0; j < numVars; j++) tab[i][j] = A2[i][j];
    tab[i][numVars + i] = 1;
    tab[i][totalColsP1] = b2[i];
    basis[i] = numVars + i;
  }

  // Objective row for Phase 1: min sum(artificial) -> reduced costs = c_j - c_B^T B^{-1} A_j
  // Initially c_B = 1 for all rows, c_j = 0 for original vars, c_j = 1 for artificial
  for (let j = 0; j < numVars; j++) {
    let colSum = 0;
    for (let i = 0; i < numRows; i++) colSum += tab[i][j];
    tab[numRows][j] = -colSum;
  }
  let rhsSum = 0;
  for (let i = 0; i < numRows; i++) rhsSum += tab[i][totalColsP1];
  tab[numRows][totalColsP1] = -rhsSum;

  const p1Status = runSimplexLoop(tab, basis, numRows, totalColsP1);
  if (p1Status !== 'OPTIMAL') {
    return { status: 'INFEASIBLE', objective: NaN, x: [] };
  }

  // In this sign convention, tab[numRows][rhs] = -objective
  const p1Obj = -tab[numRows][totalColsP1];
  if (p1Obj > 1e-6) {
    return { status: 'INFEASIBLE', objective: NaN, x: [] };
  }

  // Pivot out any remaining artificial variables in basis (with value 0)
  for (let i = 0; i < numRows; i++) {
    if (basis[i] >= numVars) {
      let pivotCol = -1;
      for (let j = 0; j < numVars; j++) {
        if (Math.abs(tab[i][j]) > EPS) {
          pivotCol = j;
          break;
        }
      }
      if (pivotCol !== -1) {
        pivot(tab, basis, i, pivotCol, numRows, totalColsP1);
      }
    }
  }

  // Build Phase 2 tableau dropping artificial columns (and redundant zero rows if any)
  const activeRows: number[] = [];
  for (let i = 0; i < numRows; i++) {
    if (basis[i] < numVars) {
      activeRows.push(i);
    }
  }
  const m2 = activeRows.length;
  const tab2: number[][] = Array.from({ length: m2 + 1 }, () =>
    Array<number>(numVars + 1).fill(0)
  );
  const basis2: number[] = Array<number>(m2).fill(0);

  for (let r = 0; r < m2; r++) {
    const oldR = activeRows[r];
    basis2[r] = basis[oldR];
    for (let j = 0; j < numVars; j++) tab2[r][j] = tab[oldR][j];
    tab2[r][numVars] = tab[oldR][totalColsP1];
  }

  // Set Phase 2 objective row: reduced costs = c_j - sum_r c_{basis2[r]} * tab2[r][j]
  for (let j = 0; j < numVars; j++) {
    let rc = c[j];
    for (let r = 0; r < m2; r++) {
      rc -= c[basis2[r]] * tab2[r][j];
    }
    tab2[m2][j] = rc;
  }
  let rhs2 = 0;
  for (let r = 0; r < m2; r++) {
    rhs2 -= c[basis2[r]] * tab2[r][numVars];
  }
  tab2[m2][numVars] = rhs2;

  const p2Status = runSimplexLoop(tab2, basis2, m2, numVars);
  if (p2Status !== 'OPTIMAL') {
    return { status: p2Status, objective: NaN, x: [] };
  }

  const x = Array<number>(numVars).fill(0);
  for (let r = 0; r < m2; r++) {
    x[basis2[r]] = Math.max(0, tab2[r][numVars]);
  }
  const obj = -tab2[m2][numVars];
  return { status: 'OPTIMAL', objective: obj, x };
}

function runSimplexLoop(
  tab: number[][],
  basis: number[],
  numRows: number,
  numCols: number
): 'OPTIMAL' | 'UNBOUNDED' {
  for (let iter = 0; iter < MAX_PIVOTS; iter++) {
    // Entering column: choose most negative first, fall back to Bland's rule after half iterations
    let enterCol = -1;
    if (iter < 200) {
      let minRc = -EPS;
      for (let j = 0; j < numCols; j++) {
        if (tab[numRows][j] < minRc) {
          minRc = tab[numRows][j];
          enterCol = j;
        }
      }
    } else {
      // Bland's rule: lowest index with negative reduced cost
      for (let j = 0; j < numCols; j++) {
        if (tab[numRows][j] < -EPS) {
          enterCol = j;
          break;
        }
      }
    }

    if (enterCol === -1) return 'OPTIMAL';

    // Leaving row: minimum ratio test (tie-break by lowest basis index - Bland)
    let leaveRow = -1;
    let minRatio = Infinity;
    for (let i = 0; i < numRows; i++) {
      const a = tab[i][enterCol];
      if (a > EPS) {
        const rhs = Math.max(0, tab[i][numCols]);
        const ratio = rhs / a;
        if (
          ratio < minRatio - 1e-12 ||
          (Math.abs(ratio - minRatio) <= 1e-12 &&
            (leaveRow === -1 || basis[i] < basis[leaveRow]))
        ) {
          minRatio = ratio;
          leaveRow = i;
        }
      }
    }

    if (leaveRow === -1) return 'UNBOUNDED';
    pivot(tab, basis, leaveRow, enterCol, numRows, numCols);
  }
  return 'OPTIMAL';
}

function pivot(
  tab: number[][],
  basis: number[],
  leaveRow: number,
  enterCol: number,
  numRows: number,
  numCols: number
): void {
  const pivVal = tab[leaveRow][enterCol];
  const rowL = tab[leaveRow];
  for (let j = 0; j <= numCols; j++) {
    rowL[j] /= pivVal;
  }

  for (let i = 0; i <= numRows; i++) {
    if (i === leaveRow) continue;
    const factor = tab[i][enterCol];
    if (Math.abs(factor) < 1e-15) continue;
    const rowI = tab[i];
    for (let j = 0; j <= numCols; j++) {
      rowI[j] -= factor * rowL[j];
    }
    rowI[enterCol] = 0;
  }
  basis[leaveRow] = enterCol;
}

/**
 * Solves single-DMU Two-Phase DEA (CCR or BCC, Input or Output oriented).
 */
function solveSingleDmu(
  dmuIdx: number,
  X: number[][], // n x m
  Y: number[][], // n x s
  modelType: DeaModelType,
  orientation: DeaOrientation
): {
  theta: number;
  phi?: number;
  lambdas: number[];
  sMinus: number[];
  sPlus: number[];
} {
  const n = X.length;
  const m = X[0].length;
  const s = Y[0].length;
  const isBcc = modelType === 'BCC';

  // Scale rows for numerical conditioning (divide each input i by X[dmuIdx][i], each output r by Y[dmuIdx][r])
  const xScale = X[dmuIdx];
  const yScale = Y[dmuIdx];

  // Variables for Phase 1:
  // [theta_or_phi (0), lambda_0..lambda_{n-1} (1..n), sMinus_0..sMinus_{m-1}, sPlus_0..sPlus_{s-1}]
  const idxRad = 0;
  const idxLam = 1;
  const idxSMinus = 1 + n;
  const idxSPlus = 1 + n + m;
  const numVarsP1 = 1 + n + m + s;

  const A1: number[][] = [];
  const b1: number[] = [];

  if (orientation === 'INPUT') {
    // sum_j (X[j][i]/x0[i]) * lam_j + sMinus_i - theta = 0   (i=0..m-1)
    for (let i = 0; i < m; i++) {
      const row = Array<number>(numVarsP1).fill(0);
      row[idxRad] = -1;
      for (let j = 0; j < n; j++) row[idxLam + j] = X[j][i] / xScale[i];
      row[idxSMinus + i] = 1;
      A1.push(row);
      b1.push(0);
    }
    // sum_j (Y[j][r]/y0[r]) * lam_j - sPlus_r = 1   (r=0..s-1)
    for (let r = 0; r < s; r++) {
      const row = Array<number>(numVarsP1).fill(0);
      for (let j = 0; j < n; j++) row[idxLam + j] = Y[j][r] / yScale[r];
      row[idxSPlus + r] = -1;
      A1.push(row);
      b1.push(1);
    }
  } else {
    // OUTPUT oriented: max phi  <=>  min (-phi)
    // sum_j (X[j][i]/x0[i]) * lam_j + sMinus_i = 1
    for (let i = 0; i < m; i++) {
      const row = Array<number>(numVarsP1).fill(0);
      for (let j = 0; j < n; j++) row[idxLam + j] = X[j][i] / xScale[i];
      row[idxSMinus + i] = 1;
      A1.push(row);
      b1.push(1);
    }
    // sum_j (Y[j][r]/y0[r]) * lam_j - sPlus_r - phi = 0
    for (let r = 0; r < s; r++) {
      const row = Array<number>(numVarsP1).fill(0);
      row[idxRad] = -1;
      for (let j = 0; j < n; j++) row[idxLam + j] = Y[j][r] / yScale[r];
      row[idxSPlus + r] = -1;
      A1.push(row);
      b1.push(0);
    }
  }

  if (isBcc) {
    const row = Array<number>(numVarsP1).fill(0);
    for (let j = 0; j < n; j++) row[idxLam + j] = 1;
    A1.push(row);
    b1.push(1);
  }

  const c1 = Array<number>(numVarsP1).fill(0);
  c1[idxRad] = orientation === 'INPUT' ? 1 : -1;

  const res1 = solveLpMin(c1, A1, b1);
  if (res1.status !== 'OPTIMAL') {
    // Fallback self-envelopment
    const lambdas = Array<number>(n).fill(0);
    lambdas[dmuIdx] = 1;
    return {
      theta: 1,
      phi: orientation === 'OUTPUT' ? 1 : undefined,
      lambdas,
      sMinus: Array<number>(m).fill(0),
      sPlus: Array<number>(s).fill(0)
    };
  }

  const radialVal = orientation === 'INPUT' ? Math.min(1, Math.max(EPS, res1.x[idxRad])) : Math.max(1, res1.x[idxRad]);

  // Phase 2: Fix radialVal, maximize sum(unscaled sMinus_i + unscaled sPlus_r)
  // Variables: [lambda_0..lambda_{n-1}, sMinus_0..sMinus_{m-1}, sPlus_0..sPlus_{s-1}]
  const numVarsP2 = n + m + s;
  const A2: number[][] = [];
  const b2: number[] = [];

  if (orientation === 'INPUT') {
    // sum_j (X[j][i]/x0[i]) * lam_j + sMinus_scaled_i = radialVal
    for (let i = 0; i < m; i++) {
      const row = Array<number>(numVarsP2).fill(0);
      for (let j = 0; j < n; j++) row[j] = X[j][i] / xScale[i];
      row[n + i] = 1;
      A2.push(row);
      b2.push(radialVal);
    }
    // sum_j (Y[j][r]/y0[r]) * lam_j - sPlus_scaled_r = 1
    for (let r = 0; r < s; r++) {
      const row = Array<number>(numVarsP2).fill(0);
      for (let j = 0; j < n; j++) row[j] = Y[j][r] / yScale[r];
      row[n + m + r] = -1;
      A2.push(row);
      b2.push(1);
    }
  } else {
    // OUTPUT oriented:
    // sum_j (X[j][i]/x0[i]) * lam_j + sMinus_scaled_i = 1
    for (let i = 0; i < m; i++) {
      const row = Array<number>(numVarsP2).fill(0);
      for (let j = 0; j < n; j++) row[j] = X[j][i] / xScale[i];
      row[n + i] = 1;
      A2.push(row);
      b2.push(1);
    }
    // sum_j (Y[j][r]/y0[r]) * lam_j - sPlus_scaled_r = radialVal
    for (let r = 0; r < s; r++) {
      const row = Array<number>(numVarsP2).fill(0);
      for (let j = 0; j < n; j++) row[j] = Y[j][r] / yScale[r];
      row[n + m + r] = -1;
      A2.push(row);
      b2.push(radialVal);
    }
  }

  if (isBcc) {
    const row = Array<number>(numVarsP2).fill(0);
    for (let j = 0; j < n; j++) row[j] = 1;
    A2.push(row);
    b2.push(1);
  }

  // Minimize -(sum xScale[i] * sMinus_scaled_i + sum yScale[r] * sPlus_scaled_r)
  const c2 = Array<number>(numVarsP2).fill(0);
  for (let i = 0; i < m; i++) c2[n + i] = -xScale[i];
  for (let r = 0; r < s; r++) c2[n + m + r] = -yScale[r];

  const res2 = solveLpMin(c2, A2, b2);
  let lambdas: number[];
  let sMinus: number[];
  let sPlus: number[];

  if (res2.status === 'OPTIMAL') {
    lambdas = res2.x.slice(0, n);
    sMinus = res2.x.slice(n, n + m).map((v, i) => (v > 1e-8 ? v * xScale[i] : 0));
    sPlus = res2.x.slice(n + m, n + m + s).map((v, r) => (v > 1e-8 ? v * yScale[r] : 0));
  } else {
    lambdas = res1.x.slice(idxLam, idxLam + n);
    sMinus = res1.x.slice(idxSMinus, idxSMinus + m).map((v, i) => (v > 1e-8 ? v * xScale[i] : 0));
    sPlus = res1.x.slice(idxSPlus, idxSPlus + s).map((v, r) => (v > 1e-8 ? v * yScale[r] : 0));
  }

  const theta = orientation === 'INPUT' ? radialVal : 1 / radialVal;
  return {
    theta: Math.abs(1 - theta) < 1e-7 ? 1 : theta,
    phi: orientation === 'OUTPUT' ? (Math.abs(1 - radialVal) < 1e-7 ? 1 : radialVal) : undefined,
    lambdas,
    sMinus,
    sPlus
  };
}

/**
 * Full DEA Engine (FR-CALC-10 & FR-CALC-11): CCR/BCC, Input/Output-oriented,
 * Scale Efficiency, Two-Phase Slacks, Cooper et al. sample-size check, and >3σ outlier flags.
 */
export function runDea(input: DeaRunInput): DeaRunResult {
  const { model_type, orientation, inputs, outputs, dmus } = input;
  const m = inputs.length;
  const s = outputs.length;
  const n = dmus.length;

  if (m < 1 || s < 1) {
    throw new Error('Mô hình DEA yêu cầu ít nhất 1 biến Input (m >= 1) và 1 biến Output (s >= 1).');
  }
  if (n < 2) {
    throw new Error('Mô hình DEA yêu cầu ít nhất 2 nhà cung cấp (DMU >= 2).');
  }

  const X: number[][] = [];
  const Y: number[][] = [];

  for (const dmu of dmus) {
    if (dmu.inputs.length !== m || dmu.outputs.length !== s) {
      throw new Error(`DMU "${dmu.label}" không khớp số chiều biến (${m} Input, ${s} Output).`);
    }
    for (let i = 0; i < m; i++) {
      if (!Number.isFinite(dmu.inputs[i]) || dmu.inputs[i] <= 0) {
        throw new Error(
          `FR-CALC-11: Giá trị Input "${inputs[i].name}" của "${dmu.label}" phải dương chặt (> 0), hiện nhận ${dmu.inputs[i]}.`
        );
      }
    }
    for (let r = 0; r < s; r++) {
      if (!Number.isFinite(dmu.outputs[r]) || dmu.outputs[r] <= 0) {
        throw new Error(
          `FR-CALC-11: Giá trị Output "${outputs[r].name}" của "${dmu.label}" phải dương chặt (> 0), hiện nhận ${dmu.outputs[r]}.`
        );
      }
    }
    X.push([...dmu.inputs]);
    Y.push([...dmu.outputs]);
  }

  // Rule of thumb sample-size check: n_min = max{m * s, 3 * (m + s)} (BR-CALC-03)
  const minRecommended = Math.max(m * s, 3 * (m + s));
  const sampleSizeWarning = n < minRecommended;
  const warningMessage = sampleSizeWarning
    ? `Cảnh báo cỡ mẫu: Với m=${m} input và s=${s} output, cần tối thiểu max{${m}×${s}, 3(${m}+${s})} = ${minRecommended} DMU để đảm bảo khả năng phân tách (Cooper et al., 2007). Hiện có n = ${n} DMU.`
    : null;

  // Outlier detection (> 3σ from median, FR-CALC-11)
  const outlierWarnings: DeaRunResult['outlier_warnings'] = [];
  const dmuOutlierMap = new Map<number, string[]>();

  const checkOutliers = (matrix: number[][], vars: { name: string }[], prefix: string) => {
    for (let col = 0; col < vars.length; col++) {
      const vals = matrix.map((row) => row[col]);
      const sorted = [...vals].sort((a, b) => a - b);
      const median =
        sorted.length % 2 === 1
          ? sorted[Math.floor(sorted.length / 2)]
          : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const variance = vals.reduce((acc, v) => acc + (v - mean) ** 2, 0) / vals.length;
      const sd = Math.sqrt(variance);
      if (sd <= 1e-12) continue;

      for (let i = 0; i < vals.length; i++) {
        const z = Math.abs(vals[i] - median) / sd;
        if (z > 3.0) {
          const msg = `${prefix} "${vars[col].name}" = ${vals[i]} (lệch ${z.toFixed(2)}σ so với trung vị)`;
          outlierWarnings.push({
            dmu: dmus[i].label,
            variable: vars[col].name,
            value: vals[i],
            z_score: z
          });
          const list = dmuOutlierMap.get(i) ?? [];
          list.push(msg);
          dmuOutlierMap.set(i, list);
        }
      }
    }
  };
  checkOutliers(X, inputs, 'Input');
  checkOutliers(Y, outputs, 'Output');

  const computeSE = Boolean(input.compute_scale_efficiency);
  const results: DeaDmuResult[] = [];
  let efficientCount = 0;
  let weaklyEfficientCount = 0;
  let inefficientCount = 0;
  let thetaSum = 0;

  for (let o = 0; o < n; o++) {
    const solved = solveSingleDmu(o, X, Y, model_type, orientation);
    let thetaCcr: number | undefined;
    let thetaBcc: number | undefined;
    let scaleEff: number | undefined;

    if (computeSE) {
      if (model_type === 'CCR') {
        thetaCcr = solved.theta;
        thetaBcc = solveSingleDmu(o, X, Y, 'BCC', orientation).theta;
      } else {
        thetaBcc = solved.theta;
        thetaCcr = solveSingleDmu(o, X, Y, 'CCR', orientation).theta;
      }
      scaleEff = thetaBcc > 1e-12 ? Math.min(1, thetaCcr / thetaBcc) : 1;
    }

    const totalSlack =
      solved.sMinus.reduce((a, b) => a + b, 0) + solved.sPlus.reduce((a, b) => a + b, 0);
    const isRadialEff = Math.abs(1 - solved.theta) <= 1e-6;
    const isStrongEff = isRadialEff && totalSlack <= 1e-5;

    let status: DeaDmuResult['efficiency_status'];
    if (isStrongEff) {
      status = 'EFFICIENT';
      efficientCount++;
    } else if (isRadialEff) {
      status = 'WEAKLY_EFFICIENT';
      weaklyEfficientCount++;
    } else {
      status = 'INEFFICIENT';
      inefficientCount++;
    }

    const peers: DeaPeerRef[] = [];
    for (let j = 0; j < n; j++) {
      if (solved.lambdas[j] > 1e-6) {
        peers.push({ index: j, label: dmus[j].label, lambda: solved.lambdas[j] });
      }
    }
    if (isStrongEff && peers.length === 0) {
      peers.push({ index: o, label: dmus[o].label, lambda: 1 });
    }

    const targetInputs =
      orientation === 'INPUT'
        ? X[o].map((v, i) => Math.max(0, solved.theta * v - solved.sMinus[i]))
        : X[o].map((v, i) => Math.max(0, v - solved.sMinus[i]));

    const phiVal = solved.phi ?? 1;
    const targetOutputs =
      orientation === 'INPUT'
        ? Y[o].map((v, r) => v + solved.sPlus[r])
        : Y[o].map((v, r) => phiVal * v + solved.sPlus[r]);

    thetaSum += solved.theta;

    results.push({
      index: o,
      label: dmus[o].label,
      theta: solved.theta,
      phi: solved.phi,
      efficiency_status: status,
      is_efficient: isStrongEff,
      is_radial_efficient: isRadialEff,
      peers,
      slacks: {
        inputs: solved.sMinus,
        outputs: solved.sPlus
      },
      targets: {
        inputs: targetInputs,
        outputs: targetOutputs
      },
      input_reduction_potential_pct: Number(((1 - solved.theta) * 100).toFixed(2)),
      scale_efficiency: scaleEff,
      theta_ccr: thetaCcr,
      theta_bcc: thetaBcc,
      outlier_flags: dmuOutlierMap.get(o) ?? []
    });
  }

  return {
    model_type,
    orientation,
    inputs,
    outputs,
    dmu_count: n,
    min_recommended_dmu: minRecommended,
    sample_size_warning: sampleSizeWarning,
    warning_message: warningMessage,
    efficient_count: efficientCount,
    weakly_efficient_count: weaklyEfficientCount,
    inefficient_count: inefficientCount,
    avg_efficiency: thetaSum / n,
    outlier_warnings: outlierWarnings,
    results
  };
}
