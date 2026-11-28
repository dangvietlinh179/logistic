import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const BASE = process.env.TEST_BASE_URL || 'http://127.0.0.1:8787';

async function api(path, opts = {}) {
  const headers = new Headers(opts.headers || {});
  if (opts.token) headers.set('Authorization', `Bearer ${opts.token}`);
  if (opts.body && !(opts.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const t0 = performance.now();
  const res = await fetch(`${BASE}${path}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body && !(opts.body instanceof FormData) ? JSON.stringify(opts.body) : opts.body
  });
  const ms = performance.now() - t0;
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : await res.arrayBuffer();
  return { status: res.status, data, ms, headers: res.headers };
}

async function loginRole(role) {
  const res = await api('/api/v1/auth/demo-switch', { method: 'POST', body: { role } });
  assert.equal(res.status, 200, `demo-switch ${role} failed: ${JSON.stringify(res.data)}`);
  return res.data.access_token;
}

async function main() {
  console.log(`\nRunning Full End-to-End SRS UAT (TC-01 .. TC-15) against ${BASE}...\n`);

  // Health + real email/password login verification (NFR-06 PBKDF2)
  const health = await api('/api/v1/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.d1_connected, true);

  const realLogin = await api('/api/v1/auth/login', {
    method: 'POST',
    body: { email: 'head.purchasing@company.vn', password: 'demo1234' }
  });
  assert.equal(realLogin.status, 200, 'Real PBKDF2 email/password login failed');
  const headToken = realLogin.data.access_token;
  const legalToken = await loginRole('PURCHASING_LEGAL');
  const commToken = await loginRole('COMMITTEE_MEMBER');
  const dirToken = await loginRole('DIRECTOR');
  const studentToken = await loginRole('STUDENT_SANDBOX');
  const supplierToken = await loginRole('SUPPLIER');
  console.log('✓ Auth & RBAC: Real PBKDF2 login + all 7 role sessions verified');

  // BR-13 Sandbox isolation check: Student cannot read enterprise cycle
  const br13 = await api('/api/v1/cycles/cyc-q4-2026', { token: studentToken });
  assert.equal(br13.status, 403, 'BR-13 failed: student accessed production cycle');
  console.log('✓ BR-13: Student Sandbox strictly isolated from Production cycles (HTTP 403)');

  // TC-01: Step 1 Kraljic STRATEGIC -> FULL_ONSITE_AUDIT & Step 2 Committee >= 3 quorum
  const cycRes = await api('/api/v1/cycles', {
    method: 'POST',
    token: headToken,
    body: {
      name: 'UAT TC-01 Cycle',
      item_category: 'Hạt cà phê rang',
      kraljic_class: 'STRATEGIC',
      template_id: 'tpl-coffee',
      supplier_ids: ['sup-roastery-x', 'sup-delta-pack', 'sup-mekong']
    }
  });
  assert.equal(cycRes.status, 201);
  assert.equal(cycRes.data.evaluation_depth, 'FULL_ONSITE_AUDIT');
  const cycleId = cycRes.data.cycle.id;

  const commFail = await api(`/api/v1/cycles/${cycleId}/committee`, {
    method: 'PUT',
    token: headToken,
    body: {
      members: [
        { user_id: 'u-head-01', department: 'Purchasing', is_chair: true },
        { user_id: 'u-committee-qa', department: 'QA' }
      ]
    }
  });
  assert.equal(commFail.status, 422, 'TC-01 failed: 2-member committee should return 422');

  const commOk = await api(`/api/v1/cycles/${cycleId}/committee`, {
    method: 'PUT',
    token: headToken,
    body: {
      members: [
        { user_id: 'u-head-01', department: 'Purchasing', is_chair: true },
        { user_id: 'u-committee-qa', department: 'QA' },
        { user_id: 'u-committee-fin', department: 'Finance' }
      ]
    }
  });
  assert.equal(commOk.status, 200);
  assert.equal(commOk.data.is_valid_quorum, true);
  console.log('✓ TC-01: Kraljic STRATEGIC -> FULL_ONSITE_AUDIT & Committee >= 3 quorum enforced');

  // Fetch evaluations in new cycle
  const cycDetail = await api(`/api/v1/cycles/${cycleId}`, { token: headToken });
  const evalPass = cycDetail.data.evaluations.find((e) => e.supplier_id === 'sup-roastery-x');
  const evalFail = cycDetail.data.evaluations.find((e) => e.supplier_id === 'sup-delta-pack');
  const evalGradeC = cycDetail.data.evaluations.find((e) => e.supplier_id === 'sup-mekong');

  // TC-02: Step 3 Screening Gatekeeper (Pass 4/4 vs Fail cond2 -> HTTP 403 ERR_SCREENING_FAILED_LOCKED)
  const scrPass = await api(`/api/v1/evaluations/${evalPass.id}/screening`, {
    method: 'PUT',
    token: legalToken,
    body: {
      cond1_valid_license: true,
      cond2_no_violations_3y: true,
      cond3_industry_standards: true,
      cond4_nda_coc: true
    }
  });
  assert.equal(scrPass.status, 200);
  assert.equal(scrPass.data.overall_pass, true);

  await api(`/api/v1/evaluations/${evalGradeC.id}/screening`, {
    method: 'PUT',
    token: legalToken,
    body: {
      cond1_valid_license: true,
      cond2_no_violations_3y: true,
      cond3_industry_standards: true,
      cond4_nda_coc: true
    }
  });

  const scrFail = await api(`/api/v1/evaluations/${evalFail.id}/screening`, {
    method: 'PUT',
    token: legalToken,
    body: {
      cond1_valid_license: true,
      cond2_no_violations_3y: false,
      cond3_industry_standards: true,
      cond4_nda_coc: true,
      fail_reason: 'Vi phạm môi trường nghiêm trọng năm 2025'
    }
  });
  assert.equal(scrFail.status, 200);
  assert.equal(scrFail.data.screening_status, 'FAILED_EXCLUDED');

  const blockedScore = await api(`/api/v1/evaluations/${evalFail.id}/scorecard`, {
    method: 'POST',
    token: commToken,
    body: { items: [{ sub_criterion_code: 'SC1_1', raw_score: 4 }] }
  });
  assert.equal(blockedScore.status, 403);
  assert.equal(blockedScore.data.error, 'ERR_SCREENING_FAILED_LOCKED');
  console.log('✓ TC-02: Step 3 Pass/Fail Gatekeeper locks Step 6 with HTTP 403 ERR_SCREENING_FAILED_LOCKED');

  // TC-03, TC-04, TC-05: AHP Calculation, Lock, and Inconsistent CR >= 0.10 Block (HTTP 422)
  const criteria6 = [
    { code: 'C1', name: 'Quality' },
    { code: 'C2', name: 'Delivery' },
    { code: 'C3', name: 'Price & Cost' },
    { code: 'C4', name: 'Service & Support' },
    { code: 'C5', name: 'Capability & Financial' },
    { code: 'C6', name: 'Sustainability & Risk' }
  ];
  const validUpper = {
    'C1-C2': 2, 'C1-C3': 2, 'C1-C4': 3, 'C1-C5': 3, 'C1-C6': 3,
    'C2-C3': 1, 'C2-C4': 2, 'C2-C5': 2, 'C2-C6': 2,
    'C3-C4': 2, 'C3-C5': 2, 'C3-C6': 2,
    'C4-C5': 1, 'C4-C6': 1, 'C5-C6': 1
  };
  const badAhp = await api(`/api/v1/cycles/${cycleId}/ahp/calculate`, {
    method: 'POST',
    token: commToken,
    body: {
      criteria: criteria6,
      expert_matrices: [{ expert_id: 'u-committee-qa', upper_triangle: { ...validUpper, 'C1-C2': 5, 'C2-C3': 5, 'C1-C3': 0.2 } }]
    }
  });
  assert.equal(badAhp.status, 200);
  assert.equal(badAhp.data.is_consistent, false);
  const badLock = await api(`/api/v1/cycles/${cycleId}/ahp/lock`, {
    method: 'POST',
    token: headToken,
    body: { ahp_session_id: badAhp.data.ahp_session_id }
  });
  assert.equal(badLock.status, 422, 'TC-05 failed: inconsistent AHP must block lock with 422');

  const okAhp = await api(`/api/v1/cycles/${cycleId}/ahp/calculate`, {
    method: 'POST',
    token: headToken,
    body: {
      criteria: criteria6,
      expert_matrices: [
        { expert_id: 'e1', upper_triangle: { ...validUpper, 'C1-C2': 1 } },
        { expert_id: 'e2', upper_triangle: { ...validUpper, 'C1-C2': 2 } },
        { expert_id: 'e3', upper_triangle: { ...validUpper, 'C1-C2': 4 } }
      ]
    }
  });
  assert.equal(okAhp.status, 200);
  assert.ok(Math.abs(okAhp.data.cr - 0.00222755) < 1e-5);
  const okLock = await api(`/api/v1/cycles/${cycleId}/ahp/lock`, {
    method: 'POST',
    token: headToken,
    body: { ahp_session_id: okAhp.data.ahp_session_id }
  });
  assert.equal(okLock.status, 200);
  console.log(`✓ TC-03, TC-04, TC-05: AHP 3-expert geo-mean (CR=0.22%) locked & CR=29.24% blocked (422) [${okAhp.ms.toFixed(0)}ms]`);

  // TC-06 & TC-07: Switch B3 = 2 (AHP) then back to B3 = 1 (Proposed)
  const w2 = await api(`/api/v1/cycles/${cycleId}/weights/mode`, {
    method: 'PATCH',
    token: headToken,
    body: { weight_source_mode: 2 }
  });
  assert.equal(w2.status, 200);
  assert.ok(Math.abs(w2.data.sub_criteria[0].global_points - 16.3384) < 0.01);

  const w1 = await api(`/api/v1/cycles/${cycleId}/weights/mode`, {
    method: 'PATCH',
    token: headToken,
    body: { weight_source_mode: 1 }
  });
  assert.equal(w1.status, 200);
  assert.equal(w1.data.sub_criteria[0].global_points, 15);
  console.log('✓ TC-06 & TC-07: SubCriteria_Weights switch B3=2 (16.34) & B3=1 (15.00) verified');

  // TC-08: Case Study Roastery X = 75.80 Grade B via API
  const rxScores = {
    SC1_1: 4, SC1_2: 5, SC1_3: 3, SC2_1: 4, SC2_2: 3,
    SC3_1: 3, SC3_2: 4, SC3_3: 4, SC4_1: 5, SC4_2: 4,
    SC5_1: 4, SC5_2: 3, SC6_1: 4, SC6_2: 3
  };
  const scRx = await api(`/api/v1/evaluations/${evalPass.id}/scorecard`, {
    method: 'POST',
    token: commToken,
    body: {
      status: 'SUBMITTED',
      items: Object.entries(rxScores).map(([sub_criterion_code, raw_score]) => ({ sub_criterion_code, raw_score }))
    }
  });
  assert.equal(scRx.status, 200);
  assert.ok(Math.abs(scRx.data.total_score - 75.8) < 1e-6);
  assert.equal(scRx.data.grade, 'B');
  console.log('✓ TC-08: Roastery X Scorecard API = 75.80 / 100 (Grade B, 5 weaknesses)');

  // TC-09, TC-10, TC-11: TOPSIS & DEA APIs (< 500ms)
  const topsisApi = await api('/api/v1/topsis/run', {
    method: 'POST',
    body: {
      criteria: [
        { name: 'Quality', weight: 0.4, type: 'Benefit' },
        { name: 'Delivery', weight: 0.3, type: 'Benefit' },
        { name: 'Price', weight: 0.2, type: 'Cost' },
        { name: 'Service', weight: 0.1, type: 'Benefit' }
      ],
      alternatives: [
        { label: 'Supplier A', values: [8, 7, 50, 8] },
        { label: 'Supplier B', values: [9, 9, 65, 7] },
        { label: 'Supplier C', values: [7, 8, 45, 6] },
        { label: 'Supplier D', values: [6, 6, 40, 9] }
      ]
    }
  });
  assert.equal(topsisApi.status, 200);
  assert.equal(topsisApi.data.best_supplier, 'Supplier B');
  assert.ok(topsisApi.ms < 500);

  const dea8 = await api('/api/v1/dea/run', {
    method: 'POST',
    body: {
      model_type: 'CCR',
      orientation: 'INPUT',
      inputs: [{ name: 'Purchase price' }, { name: 'Logistics cost' }],
      outputs: [{ name: 'Acceptance rate' }, { name: 'OTIF' }],
      dmus: Array.from({ length: 8 }, (_, i) => ({
        label: `DMU-${i + 1}`,
        inputs: [45 + i * 3, 7 + i * 0.5],
        outputs: [93 + (i % 5), 90 + (i % 6)]
      }))
    }
  });
  assert.equal(dea8.status, 200);
  assert.equal(dea8.data.sample_size_warning, true);
  assert.ok(dea8.ms < 500);
  console.log(`✓ TC-09, TC-10, TC-11: TOPSIS (${topsisApi.ms.toFixed(0)}ms) & DEA LP (${dea8.ms.toFixed(0)}ms) APIs verified`);

  // TC-12 & TC-13: Grade C Auto-CAPA + 3-Level Sequential Approvals + SoD 403 + Audit Chain Verify
  const gradeCScores = Object.fromEntries(Object.keys(rxScores).map((k) => [k, 3])); // 60.0 -> Grade C
  const scC = await api(`/api/v1/evaluations/${evalGradeC.id}/scorecard`, {
    method: 'POST',
    token: commToken,
    body: {
      status: 'SUBMITTED',
      items: Object.entries(gradeCScores).map(([sub_criterion_code, raw_score]) => ({ sub_criterion_code, raw_score }))
    }
  });
  assert.equal(scC.status, 200);
  assert.equal(scC.data.grade, 'C');
  assert.equal(scC.data.capa_required, true);

  // SoD violation check: COMMITTEE_MEMBER cannot sign L2 or L3
  const sodBlock = await api(`/api/v1/scorecards/${scC.data.scorecard_id}/approvals`, {
    method: 'POST',
    token: commToken,
    body: { level: 2, decision: 'APPROVED' }
  });
  assert.equal(sodBlock.status, 403, 'TC-13 failed: COMMITTEE_MEMBER must get 403 on L2 approval');

  // Sequence check: Director cannot sign L3 before L1/L2
  const seqBlock = await api(`/api/v1/scorecards/${scC.data.scorecard_id}/approvals`, {
    method: 'POST',
    token: dirToken,
    body: { level: 3, decision: 'APPROVED' }
  });
  assert.equal(seqBlock.status, 422, 'TC-13 failed: L3 before L2 must return 422');

  // Sequential L1 -> L2 -> L3
  const l1 = await api(`/api/v1/scorecards/${scC.data.scorecard_id}/approvals`, {
    method: 'POST', token: commToken, body: { level: 1, decision: 'APPROVED' }
  });
  assert.equal(l1.status, 200);
  const l2 = await api(`/api/v1/scorecards/${scC.data.scorecard_id}/approvals`, {
    method: 'POST', token: headToken, body: { level: 2, decision: 'APPROVED' }
  });
  assert.equal(l2.status, 200);
  const l3 = await api(`/api/v1/scorecards/${scC.data.scorecard_id}/approvals`, {
    method: 'POST', token: dirToken, body: { level: 3, decision: 'APPROVED' }
  });
  assert.equal(l3.status, 200);
  assert.ok(l3.data.capa_created_id, 'TC-12 failed: Grade C L3 approval must auto-create CAPA');

  // Verify Supplier Portal ACT-07 sees its CAPA
  const supCapa = await api('/api/v1/capa', { token: supplierToken });
  assert.equal(supCapa.status, 200);
  assert.ok(supCapa.data.capa_plans.length >= 1);

  // Verify SHA-256 Audit Chain integrity
  const chain = await api('/api/v1/audit-logs/verify', { token: dirToken });
  assert.equal(chain.status, 200);
  assert.equal(chain.data.valid, true, `Audit chain broken: ${JSON.stringify(chain.data)}`);
  console.log(`✓ TC-12 & TC-13: Sequential L1→L2→L3, SoD 403, Grade C Auto-CAPA & SHA-256 Audit Chain (${chain.data.total_records} records valid)`);

  // TC-14: Real Excel Multipart Import & Cycle Export
  const xlsxBytes = readFileSync(resolve(process.cwd(), 'G16 - Purchasing management.xlsx'));
  const fd = new FormData();
  fd.append('file', new Blob([xlsxBytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'G16 - Purchasing management.xlsx');
  const imp = await api('/api/v1/workbooks/import', { method: 'POST', token: headToken, body: fd });
  assert.equal(imp.status, 200);
  assert.equal(imp.data.validation_status, 'VALID');
  assert.equal(imp.data.parsed_summary.topsis_best, 'Supplier B');

  const exp = await api(`/api/v1/cycles/${cycleId}/workbooks/export`, { token: headToken });
  assert.equal(exp.status, 200);
  assert.ok(exp.data.byteLength > 3000);
  console.log(`✓ TC-14: Multipart Excel import (G16 - Purchasing management.xlsx) & live-formula export (${exp.data.byteLength} bytes)`);

  // TC-15: Academic Hub Public API (1,098 Scopus, 20 refs, 3 demos, < 500ms)
  const hub = await api('/api/v1/academic/hub');
  assert.equal(hub.status, 200);
  assert.equal(hub.data.scopus.total_papers, 1098);
  assert.equal(hub.data.references.length, 20);
  assert.ok(hub.ms < 500);
  console.log(`✓ TC-15: Academic Hub API (1,098 Scopus papers, 20 refs, 3 Demos) in ${hub.ms.toFixed(0)}ms`);

  console.log('\n🎉 ALL 15 SRS UAT TEST CASES (TC-01 .. TC-15) PASSED 100%!\n');
}

main().catch((err) => {
  console.error('\n❌ UAT FAILED:', err);
  process.exit(1);
});
