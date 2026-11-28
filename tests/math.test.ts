import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  COFFEE_ROASTERY_SUB_CRITERIA,
  DEA_DEFAULT_INPUTS,
  DEA_DEFAULT_OUTPUTS,
  DEMO_1_AHP_CRITERIA,
  DEMO_1_AHP_UPPER_TRIANGLE,
  DEMO_2_ROASTERY_X_SCORES,
  DEMO_3_DEA_12_DMUS,
  DEMO_3_DEA_8_DMUS,
  DEMO_3_TOPSIS_ALTERNATIVES,
  DEMO_3_TOPSIS_CRITERIA,
  DEMO_3_TOPSIS_DECOY_E
} from '../shared/constants';
import { exportExcelWorkbook, importExcelWorkbook } from '../shared/excel/workbook';
import { calculateAhp } from '../shared/math/ahp';
import { runDea } from '../shared/math/dea';
import { calculateScorecard, calculateSubCriteriaWeights } from '../shared/math/scorecard';
import { rebalanceWeights, runTopsis } from '../shared/math/topsis';

describe('Phase 1 Math Engine — SRS UAT Verification (TC-03 .. TC-11, TC-14)', () => {
  it('TC-03: AHP 6x6 matches G16 - Purchasing management.xlsx Sheet 1 (AHP_CR) within 1e-6', () => {
    const res = calculateAhp({
      criteria: DEMO_1_AHP_CRITERIA,
      expert_matrices: [{ expert_id: 'u1', upper_triangle: DEMO_1_AHP_UPPER_TRIANGLE }]
    });

    const expectedColSums = [3, 5.5, 5.5, 10, 10, 10];
    res.column_sums.forEach((v, idx) => expect(v).toBeCloseTo(expectedColSums[idx], 9));
    expect(res.weights_vector[0]).toBeCloseTo(0.32676768, 6);
    expect(res.weights_vector[1]).toBeCloseTo(0.18838384, 6);
    expect(res.weights_vector[2]).toBeCloseTo(0.18838384, 6);
    expect(res.weights_vector[3]).toBeCloseTo(0.09882155, 6);
    expect(res.lambda_max).toBeCloseTo(6.01381083, 6);
    expect(res.ci).toBeCloseTo(0.00276217, 6);
    expect(res.ri).toBe(1.24);
    expect(res.cr).toBeCloseTo(0.00222755, 6);
    expect(res.is_consistent).toBe(true);
    expect(res.can_lock).toBe(true);
  });

  it('TC-04: AHP multi-expert geometric mean (1, 2, 4 -> 2.0) and edge n=2 (RI=0 -> CR=0)', () => {
    const base = { ...DEMO_1_AHP_UPPER_TRIANGLE };
    const multi = calculateAhp({
      criteria: DEMO_1_AHP_CRITERIA,
      expert_matrices: [
        { expert_id: 'e1', upper_triangle: { ...base, 'C1-C2': 1 } },
        { expert_id: 'e2', upper_triangle: { ...base, 'C1-C2': 2 } },
        { expert_id: 'e3', upper_triangle: { ...base, 'C1-C2': 4 } }
      ]
    });
    expect(multi.consensus_matrix[0][1]).toBeCloseTo(2.0, 9);
    expect(multi.consensus_matrix[1][0]).toBeCloseTo(0.5, 9);

    const n2 = calculateAhp({
      criteria: [
        { code: 'C1', name: 'Quality' },
        { code: 'C2', name: 'Delivery' }
      ],
      expert_matrices: [{ expert_id: 'e1', upper_triangle: { 'C1-C2': 3 } }]
    });
    expect(n2.weights_vector[0]).toBeCloseTo(0.75, 9);
    expect(n2.weights_vector[1]).toBeCloseTo(0.25, 9);
    expect(n2.ri).toBe(0);
    expect(n2.cr).toBe(0);
    expect(n2.is_consistent).toBe(true);
  });

  it('TC-05: Inconsistent AHP (CR >= 0.10) locks weights and identifies C2-C3 & C1-C2 deviations', () => {
    const bad = {
      ...DEMO_1_AHP_UPPER_TRIANGLE,
      'C1-C2': 5,
      'C2-C3': 5,
      'C1-C3': 0.2
    };
    const res = calculateAhp({
      criteria: DEMO_1_AHP_CRITERIA,
      expert_matrices: [{ expert_id: 'e1', upper_triangle: bad }]
    });

    expect(res.lambda_max).toBeCloseTo(7.812667, 5);
    expect(res.ci).toBeCloseTo(0.362533, 5);
    expect(res.cr).toBeCloseTo(0.292366, 5);
    expect(res.is_consistent).toBe(false);
    expect(res.can_lock).toBe(false);
    expect(res.inconsistent_pairs_hint[0].pair).toBe('C2-C3');
    expect(res.inconsistent_pairs_hint[0].linear_deviation).toBeCloseTo(4.0298, 3);
    expect(res.inconsistent_pairs_hint[1].pair).toBe('C1-C2');
    expect(res.inconsistent_pairs_hint[1].linear_deviation).toBeCloseTo(3.7817, 3);
  });

  it('TC-06 & TC-07: SubCriteria_Weights B3=1 (Proposed) and B3=2 (AHP Sheet 1)', () => {
    const ahp = calculateAhp({
      criteria: DEMO_1_AHP_CRITERIA,
      expert_matrices: [{ expert_id: 'e1', upper_triangle: DEMO_1_AHP_UPPER_TRIANGLE }]
    });
    const ahpMap = Object.fromEntries(ahp.priority_weights.map((p) => [p.code, p.weight]));

    const mode1 = calculateSubCriteriaWeights({ mode: 1, ahp_group_weights: ahpMap });
    const expectedProposed = [15, 8, 7, 12, 8, 10, 5, 5, 5, 5, 5, 5, 6, 4];
    mode1.sub_criteria.forEach((r, idx) => expect(r.global_points).toBeCloseTo(expectedProposed[idx], 9));
    expect(mode1.total_global_points).toBeCloseTo(100, 9);
    expect(mode1.total_difference).toBeCloseTo(0, 9);

    const mode2 = calculateSubCriteriaWeights({ mode: 2, ahp_group_weights: ahpMap });
    const expectedPts = [16.34, 8.71, 7.62, 11.3, 7.54, 9.42, 4.71, 4.71, 4.94, 4.94, 4.94, 4.94, 5.93, 3.95];
    mode2.sub_criteria.forEach((row, i) => {
      expect(Number(row.global_points.toFixed(2))).toBeCloseTo(expectedPts[i], 2);
    });
    expect(mode2.total_global_points).toBeCloseTo(100, 9);
  });

  it('TC-08: Case Study Roastery X scores exactly 75.80/100 (Grade B) with 5 weak criteria', () => {
    const weights = calculateSubCriteriaWeights({
      mode: 1,
      sub_criteria: COFFEE_ROASTERY_SUB_CRITERIA
    });
    const items = Object.entries(DEMO_2_ROASTERY_X_SCORES).map(([code, raw_score]) => ({
      sub_criterion_code: code,
      raw_score
    }));
    const sc = calculateScorecard(weights.sub_criteria, items);

    expect(sc.total_score).toBeCloseTo(75.8, 6);
    expect(sc.grade).toBe('B');
    expect(sc.capa_required).toBe(false);
    expect(sc.group_subtotals.map((g) => Number(g.achieved.toFixed(2)))).toEqual([24.2, 14.4, 14.0, 9.0, 7.0, 7.2]);
    expect(sc.gap_ranking[0].group_code).toBe('C3'); // gap 6.0
    expect(sc.gap_ranking[1].group_code).toBe('C1'); // gap 5.8
    expect(sc.gap_ranking[2].group_code).toBe('C2'); // gap 5.6
    expect(sc.weak_criteria_le_3).toEqual(['SC1_3', 'SC2_2', 'SC3_1', 'SC5_2', 'SC6_2']);
  });

  it('TC-09 & TC-10: TOPSIS 4 Suppliers, Weight Sensitivity (Price=0.45), Ideal-Shift & True Rank Reversal', () => {
    const base = runTopsis({
      criteria: DEMO_3_TOPSIS_CRITERIA,
      alternatives: DEMO_3_TOPSIS_ALTERNATIVES
    });

    expect(base.best_supplier).toBe('Supplier B');
    expect(base.results.map((r) => r.label)).toEqual(['Supplier B', 'Supplier A', 'Supplier C', 'Supplier D']);
    expect(base.results[0].ci).toBeCloseTo(0.660789, 5);
    expect(base.results[1].ci).toBeCloseTo(0.555936, 5);
    expect(base.results[2].ci).toBeCloseTo(0.504852, 5);
    expect(base.results[3].ci).toBeCloseTo(0.348807, 5);

    // TC-10 Part 1: Weight Price = 0.45 -> [0.25, 0.20, 0.45, 0.10]
    const sensCriteria = DEMO_3_TOPSIS_CRITERIA.map((c, idx) => ({
      ...c,
      weight: [0.25, 0.2, 0.45, 0.1][idx]
    }));
    const sens = runTopsis({ criteria: sensCriteria, alternatives: DEMO_3_TOPSIS_ALTERNATIVES });
    expect(sens.results.map((r) => r.label)).toEqual(['Supplier C', 'Supplier D', 'Supplier A', 'Supplier B']);
    expect(sens.results[0].ci).toBeCloseTo(0.6696, 3);

    // TC-10 Part 2a: Removing Supplier D triggers AMBER_IDEAL_SHIFT with exact Ci values
    const noD = runTopsis({
      criteria: DEMO_3_TOPSIS_CRITERIA,
      alternatives: DEMO_3_TOPSIS_ALTERNATIVES.slice(0, 3),
      previous_ranking: base.results.map((r) => ({ label: r.label, rank: r.rank, ci: r.ci })),
      previous_ideal_positive: base.ideal_positive,
      previous_ideal_negative: base.ideal_negative
    });
    expect(noD.results[0].ci).toBeCloseTo(0.624, 3);
    expect(noD.results[1].ci).toBeCloseTo(0.4656, 3);
    expect(noD.results[2].ci).toBeCloseTo(0.4299, 3);
    expect(noD.rank_reversal.banner_level).toBe('AMBER_IDEAL_SHIFT');

    // TC-10 Part 2b: Adding Decoy Supplier E triggers RED_RANK_REVERSAL (true pairwise flip!)
    const withE = runTopsis({
      criteria: DEMO_3_TOPSIS_CRITERIA,
      alternatives: [...DEMO_3_TOPSIS_ALTERNATIVES, DEMO_3_TOPSIS_DECOY_E],
      previous_ranking: base.results.map((r) => ({ label: r.label, rank: r.rank, ci: r.ci })),
      previous_ideal_positive: base.ideal_positive,
      previous_ideal_negative: base.ideal_negative
    });
    expect(withE.rank_reversal.true_rank_reversal).toBe(true);
    expect(withE.rank_reversal.banner_level).toBe('RED_RANK_REVERSAL');
    expect(withE.rank_reversal.inverted_pairs.length).toBeGreaterThan(0);

    // Weight slider rebalance stays sum = 1
    const rebalanced = rebalanceWeights([0.4, 0.3, 0.2, 0.1], 2, 0.5);
    expect(rebalanced.reduce((a, b) => a + b, 0)).toBeCloseTo(1.0, 9);
  });

  it('TC-11: DEA LP Solver matches SRS 2-DMU exact vector, 8-DMU warning, and 12-DMU CCR/BCC + Scale Efficiency', () => {
    // SRS L1557-1576 exact JSON verification
    const srs2 = runDea({
      model_type: 'CCR',
      orientation: 'INPUT',
      inputs: DEA_DEFAULT_INPUTS,
      outputs: DEA_DEFAULT_OUTPUTS,
      dmus: [
        { label: 'DMU-01', inputs: [50, 8], outputs: [98, 95] },
        { label: 'DMU-02', inputs: [65, 10], outputs: [99, 97] }
      ]
    });
    expect(srs2.sample_size_warning).toBe(true);
    expect(srs2.min_recommended_dmu).toBe(12);
    expect(srs2.results[0].theta).toBeCloseTo(1.0, 6);
    expect(srs2.results[1].theta).toBeCloseTo(0.816842, 5);
    expect(srs2.results[1].peers[0].lambda).toBeCloseTo(1.021053, 5);
    expect(srs2.results[1].slacks.inputs[0]).toBeCloseTo(2.042105, 4);
    expect(srs2.results[1].slacks.outputs[0]).toBeCloseTo(1.063158, 4);

    // 8 DMUs -> triggers sample size warning
    const run8 = runDea({
      model_type: 'CCR',
      orientation: 'INPUT',
      inputs: DEA_DEFAULT_INPUTS,
      outputs: DEA_DEFAULT_OUTPUTS,
      dmus: DEMO_3_DEA_8_DMUS
    });
    expect(run8.sample_size_warning).toBe(true);

    // 12 DMUs -> no warning, CCR <= BCC for all DMUs, mix of efficient & inefficient
    const run12 = runDea({
      model_type: 'CCR',
      orientation: 'INPUT',
      inputs: DEA_DEFAULT_INPUTS,
      outputs: DEA_DEFAULT_OUTPUTS,
      dmus: DEMO_3_DEA_12_DMUS,
      compute_scale_efficiency: true
    });
    expect(run12.sample_size_warning).toBe(false);
    expect(run12.efficient_count).toBeGreaterThanOrEqual(2);
    expect(run12.inefficient_count).toBeGreaterThanOrEqual(4);
    for (const r of run12.results) {
      expect(r.theta).toBeGreaterThan(0);
      expect(r.theta).toBeLessThanOrEqual(1 + 1e-6);
      expect(r.theta_ccr!).toBeLessThanOrEqual(r.theta_bcc! + 1e-5);
    }

    // Output-oriented BCC also solves cleanly
    const outBcc = runDea({
      model_type: 'BCC',
      orientation: 'OUTPUT',
      inputs: DEA_DEFAULT_INPUTS,
      outputs: DEA_DEFAULT_OUTPUTS,
      dmus: DEMO_3_DEA_12_DMUS
    });
    for (const r of outBcc.results) {
      expect(r.theta).toBeGreaterThan(0);
      expect(r.theta).toBeLessThanOrEqual(1 + 1e-6);
      expect(r.phi!).toBeGreaterThanOrEqual(1 - 1e-6);
    }
  });

  it('TC-14: Import real G16 - Purchasing management.xlsx, switch B3=2, export & re-import with live formulas', () => {
    const xlsxPath = resolve(process.cwd(), 'G16 - Purchasing management.xlsx');
    const rawBytes = new Uint8Array(readFileSync(xlsxPath));
    const parsed = importExcelWorkbook(rawBytes);

    expect(parsed.validation_status).toBe('VALID');
    expect(parsed.detected_sheets).toEqual(['AHP_CR', 'SubCriteria_Weights', 'TOPSIS_Example']);
    expect(parsed.parsed_summary.ahp_n).toBe(6);
    expect(parsed.parsed_summary.ahp_cr).toBeCloseTo(0.00222755, 6);
    expect(parsed.parsed_summary.subcriteria_switch_b3).toBe(1);
    expect(parsed.parsed_summary.topsis_best).toBe('Supplier B');

    // Export with B3 = 2 and re-import to validate complete round-trip
    const exported = exportExcelWorkbook({
      ahpCriteria: parsed.ahp?.criteria,
      ahpUpperTriangle: parsed.ahp?.upper_triangle,
      weightSourceMode: 2,
      topsisCriteria: parsed.topsis?.criteria,
      topsisAlternatives: parsed.topsis?.alternatives
    });
    const reParsed = importExcelWorkbook(exported);
    expect(reParsed.validation_status).toBe('VALID');
    expect(reParsed.parsed_summary.subcriteria_switch_b3).toBe(2);
    expect(reParsed.parsed_summary.ahp_cr).toBeCloseTo(0.00222755, 6);
    expect(reParsed.parsed_summary.topsis_best).toBe('Supplier B');
    expect(reParsed.sub_criteria?.result.sub_criteria[0].global_points).toBeCloseTo(16.3384, 3);
  });
});
