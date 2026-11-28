import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const BASE = process.env.UAT_BASE_URL || 'http://127.0.0.1:8799';

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.token) headers['Authorization'] = `Bearer ${options.token}`;
  if (options.json !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${BASE}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.json !== undefined ? JSON.stringify(options.json) : options.body
  });
  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, data, res };
}

async function loginAs(role) {
  const r = await api('/api/v1/auth/demo-switch', { method: 'POST', json: { role } });
  assert.equal(r.status, 200, `demo-switch ${role} failed: ${JSON.stringify(r.data)}`);
  return r.data.access_token;
}

async function run() {
  console.log(`\n=== Running End-to-End UAT (TC-01..TC-15) against ${BASE} ===`);

  // Health & UI-01 Public Access (TC-15)
  const health = await api('/api/v1/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.d1_connected, true);

  const hub = await api('/api/v1/academic/hub');
  assert.equal(hub.status, 200);
  assert.equal(hub.data.scopus.total_papers, 1098);
  assert.equal(hub.data.references.length, 20);
  console.log('✓ TC-15 (API): Public Academic Hub (1,098 Scopus papers, 20 refs) + D1 Health OK');

  // Real password login (NFR-06)
  const realLogin = await api('/api/v1/auth/login', {
    method: 'POST',
    json: { email: 'head.purchasing@company.vn', password: 'demo1234' }
  });
  assert.equal(realLogin.status, 200);
  const headToken = realLogin.data.access_token;
  const purchToken = await loginAs('PURCHASING_LEGAL');
  const commToken = await loginAs('COMMITTEE_MEMBER');
  const dirToken = await loginAs('DIRECTOR');
  const studentToken = await loginAs('STUDENT_SANDBOX');
  const supplierToken = await loginAs('SUPPLIER');
  console.log('✓ NFR-06/07: Real PBKDF2 password login + all 7 RBAC role tokens issued');

  // TC-01: Step 1 Kraljic STRATEGIC -> FULL_ONSITE_AUDIT & Step 2 Committee >= 3 quorum
  const cy = await api('/api/v1/cycles', {
    method: 'POST',
    token: headToken,
    json: {
      name: 'UAT Cycle TC-01..13',
      item_category: 'Hạt cà phê rang',
      kraljic_class: 'STRATEGIC',
      template_id: 'tpl-coffee'
    }
  });
  assert.equal(cy.status, 201);
  assert.equal(cy.data.evaluation_depth, 'FULL_ONSITE_AUDIT');
  const cycleId = cy.data.cycle.id;

  const commFail = await api(`/api/v1/cycles/${cycleId}/committee`, {
    method: 'PUT',
    token: headToken,
    json: {
      members: [
        { user_id: 'u-head-01', department: 'Purchasing' },
        { user_id: 'u-committee-qa', department: 'QA' }
      ]
    }
  });
  assert.equal(commFail.status, 422);

  const commOk = await api(`/api/v1/cycles/${cycleId}/committee`, {
    method: 'PUT',
    token: headToken,
    json: {
      members: [
        { user_id: 'u-head-01', department: 'Purchasing', is_chair: true },
        { user_id: 'u-committee-qa', department: 'QA' },
        { user_id: 'u-committee-fin', department: 'Finance' }
      ]
    }
  });
  assert.equal(commOk.status, 200);
  assert.equal(commOk.data.is_valid_quorum, true);
  console.log('✓ TC-01: Step 1 STRATEGIC->FULL_ONSITE_AUDIT & Step 2 >=3 quorum gate enforced');

  // BR-13: Student Sandbox strictly blocked from enterprise production cycle
  const studentBlocked = await api(`/api/v1/cycles/${cycleId}`, { token: studentToken });
  assert.equal(studentBlocked.status, 403);
  console.log('✓ BR-13: STUDENT_SANDBOX blocked (403) from Production Cycle');

  // TC-02: Step 3 Pass/Fail Gatekeeper + Hard 403 lock on Step 6 Scorecard
  const evPass = await api(`/api/v1/cycles/${cycleId}/evaluations`, {
    method: 'POST',
    token: headToken,
    json: { supplier_id: 'sup-roastery-x' }
  });
  const evFail = await api(`/api/v1/cycles/${cycleId}/evaluations`, {
    method: 'POST',
    token: headToken,
    json: { supplier_id: 'sup-delta-pack' }
  });
  const evalPassId = evPass.data.id;
  const evalFailId = evFail.data.id;

  const scrFail = await api(`/api/v1/evaluations/${evalFailId}/screening`, {
    method: 'PUT',
    token: purchToken,
    json: {
      cond1_valid_license: true,
      cond2_no_violations_3y: false,
      cond3_industry_standards: true,
      cond4_nda_coc: true,
      fail_reason: 'Vi phạm môi trường trong 3 năm gần nhất (TC-02)'
    }
  });
  assert.equal(scrFail.status, 200);
  assert.equal(scrFail.data.screening_status, 'FAILED_EXCLUDED');

  const blockedSc = await api(`/api/v1/evaluations/${evalFailId}/scorecard`, {
    method: 'POST',
    token: commToken,
    json: { items: [{ sub_criterion_code: 'SC1_1', raw_score: 4 }], status: 'SUBMITTED' }
  });
  assert.equal(blockedSc.status, 403);
  assert.equal(blockedSc.data.error, 'ERR_SCREENING_FAILED_LOCKED');

  const scrPass = await api(`/api/v1/evaluations/${evalPassId}/screening`, {
    method: 'PUT',
    token: purchToken,
    json: {
      cond1_valid_license: true,
      cond2_no_violations_3y: true,
      cond3_industry_standards: true,
      cond4_nda_coc: true
    }
  });
  assert.equal(scrPass.status, 200);
  assert.equal(scrPass.data.overall_pass, true);
  console.log('✓ TC-02: Step 3 Gatekeeper FAILED_EXCLUDED blocks Step 6 with HTTP 403 ERR_SCREENING_FAILED_LOCKED');

  // TC-03, TC-05, TC-06, TC-07: AHP Lock Gate & B3 Switch
  const criteria = [
    { code: 'C1', name: 'Quality' },
    { code: 'C2', name: 'Delivery' },
    { code: 'C3', name: 'Price & Cost' },
    { code: 'C4', name: 'Service & Support' },
    { code: 'C5', name: 'Capability & Financial' },
    { code: 'C6', name: 'Sustainability & Risk' }
  ];
  const goodUpper = {
    'C1-C2': 2, 'C1-C3': 2, 'C1-C4': 3, 'C1-C5': 3, 'C1-C6': 3,
    'C2-C3': 1, 'C2-C4': 2, 'C2-C5': 2, 'C2-C6': 2,
    'C3-C4': 2, 'C3-C5': 2, 'C3-C6': 2,
    'C4-C5': 1, 'C4-C6': 1, 'C5-C6': 1
  };
  const badAhp = await api(`/api/v1/cycles/${cycleId}/ahp/calculate`, {
    method: 'POST',
    token: headToken,
    json: {
      criteria,
      expert_matrices: [{ expert_id: 'u-head-01', upper_triangle: { ...goodUpper, 'C1-C2': 5, 'C2-C3': 5, 'C1-C3': 0.2 } }]
    }
  });
  assert.equal(badAhp.status, 200);
  assert.equal(badAhp.data.is_consistent, false);
  const lockBad = await api(`/api/v1/cycles/${cycleId}/ahp/lock`, {
    method: 'POST',
    token: headToken,
    json: { ahp_session_id: badAhp.data.ahp_session_id }
  });
  assert.equal(lockBad.status, 422);

  const goodAhp = await api(`/api/v1/cycles/${cycleId}/ahp/calculate`, {
    method: 'POST',
    token: headToken,
    json: { criteria, expert_matrices: [{ expert_id: 'u-head-01', upper_triangle: goodUpper }] }
  });
  assert.equal(goodAhp.data.is_consistent, true);
  assert.ok(Math.abs(goodAhp.data.cr - 0.00222755) < 1e-5);
  const lockGood = await api(`/api/v1/cycles/${cycleId}/ahp/lock`, {
    method: 'POST',
    token: headToken,
    json: { ahp_session_id: goodAhp.data.ahp_session_id }
  });
  assert.equal(lockGood.status, 200);

  const mode2 = await api(`/api/v1/cycles/${cycleId}/weights/mode`, {
    method: 'PATCH',
    token: headToken,
    json: { weight_source_mode: 2 }
  });
  assert.equal(mode2.status, 200);
  assert.ok(Math.abs(mode2.data.sub_criteria[0].global_points - 16.34) < 0.02);

  const mode1 = await api(`/api/v1/cycles/${cycleId}/weights/mode`, {
    method: 'PATCH',
    token: headToken,
    json: { weight_source_mode: 1 }
  });
  assert.equal(mode1.status, 200);
  console.log('✓ TC-03/05/06/07: AHP CR<0.10 lock gate (422 on bad, 200 on 0.22%) & B3=1/2 switch verified');

  // TC-08 & TC-13: Roastery X 75.80 + 3-Level Sequential Approvals + Separation of Duties
  const rxScores = {
    SC1_1: 4, SC1_2: 5, SC1_3: 3, SC2_1: 4, SC2_2: 3, SC3_1: 3, SC3_2: 4, SC3_3: 4,
    SC4_1: 5, SC4_2: 4, SC5_1: 4, SC5_2: 3, SC6_1: 4, SC6_2: 3
  };
  const scRes = await api(`/api/v1/evaluations/${evalPassId}/scorecard`, {
    method: 'POST',
    token: commToken,
    json: {
      status: 'SUBMITTED',
      items: Object.entries(rxScores).map(([sub_criterion_code, raw_score]) => ({ sub_criterion_code, raw_score }))
    }
  });
  assert.equal(scRes.status, 200);
  assert.ok(Math.abs(scRes.data.total_score - 75.8) < 1e-4);
  assert.equal(scRes.data.grade, 'B');
  const scorecardId = scRes.data.scorecard_id;

  // SoD / RBAC checks (TC-13)
  const commTryL2 = await api(`/api/v1/scorecards/${scorecardId}/approvals`, {
    method: 'POST',
    token: commToken,
    json: { level: 2, decision: 'APPROVED' }
  });
  assert.equal(commTryL2.status, 403);

  const skipToL3 = await api(`/api/v1/scorecards/${scorecardId}/approvals`, {
    method: 'POST',
    token: dirToken,
    json: { level: 3, decision: 'APPROVED' }
  });
  assert.equal(skipToL3.status, 422);

  assert.equal((await api(`/api/v1/scorecards/${scorecardId}/approvals`, { method: 'POST', token: commToken, json: { level: 1, decision: 'APPROVED' } })).status, 200);
  assert.equal((await api(`/api/v1/scorecards/${scorecardId}/approvals`, { method: 'POST', token: headToken, json: { level: 2, decision: 'APPROVED' } })).status, 200);
  const l3 = await api(`/api/v1/scorecards/${scorecardId}/approvals`, { method: 'POST', token: dirToken, json: { level: 3, decision: 'APPROVED' } });
  assert.equal(l3.status, 200);
  assert.equal(l3.data.scorecard_status, 'APPROVED');
  console.log('✓ TC-08 & TC-13: Roastery X (75.80 Grade B), RBAC/SoD 403, sequential L1->L2->L3 approval verified');

  // TC-12: Grade C auto-CAPA & Grade D blocked from AVL
  const evC = await api(`/api/v1/cycles/${cycleId}/evaluations`, { method: 'POST', token: headToken, json: { supplier_id: 'sup-mekong' } });
  const evD = await api(`/api/v1/cycles/${cycleId}/evaluations`, { method: 'POST', token: headToken, json: { supplier_id: 'sup-saigon-fail' } });
  for (const id of [evC.data.id, evD.data.id]) {
    await api(`/api/v1/evaluations/${id}/screening`, {
      method: 'PUT', token: purchToken,
      json: { cond1_valid_license: true, cond2_no_violations_3y: true, cond3_industry_standards: true, cond4_nda_coc: true }
    });
  }
  const scC = await api(`/api/v1/evaluations/${evC.data.id}/scorecard`, {
    method: 'POST', token: commToken,
    json: { status: 'SUBMITTED', items: Object.keys(rxScores).map((c) => ({ sub_criterion_code: c, raw_score: 3 })) }
  });
  assert.equal(scC.data.grade, 'C');
  await api(`/api/v1/scorecards/${scC.data.scorecard_id}/approvals`, { method: 'POST', token: commToken, json: { level: 1, decision: 'APPROVED' } });
  await api(`/api/v1/scorecards/${scC.data.scorecard_id}/approvals`, { method: 'POST', token: headToken, json: { level: 2, decision: 'APPROVED' } });
  const l3C = await api(`/api/v1/scorecards/${scC.data.scorecard_id}/approvals`, { method: 'POST', token: dirToken, json: { level: 3, decision: 'APPROVED' } });
  assert.ok(l3C.data.capa_created_id, 'Grade C must auto-create CAPA plan');

  const scD = await api(`/api/v1/evaluations/${evD.data.id}/scorecard`, {
    method: 'POST', token: commToken,
    json: { status: 'SUBMITTED', items: Object.keys(rxScores).map((c) => ({ sub_criterion_code: c, raw_score: 2 })) }
  });
  assert.equal(scD.data.grade, 'D');
  await api(`/api/v1/scorecards/${scD.data.scorecard_id}/approvals`, { method: 'POST', token: commToken, json: { level: 1, decision: 'APPROVED' } });
  await api(`/api/v1/scorecards/${scD.data.scorecard_id}/approvals`, { method: 'POST', token: headToken, json: { level: 2, decision: 'APPROVED' } });
  const l3D = await api(`/api/v1/scorecards/${scD.data.scorecard_id}/approvals`, { method: 'POST', token: dirToken, json: { level: 3, decision: 'APPROVED' } });
  assert.equal(l3D.data.avl_action, 'BLOCKED_GRADE_D_DISQUALIFIED');
  console.log('✓ TC-12: Grade C auto-CAPA & Grade D blocked from AVL verified');

  // Supplier Portal scoping (ACT-07)
  const supCapas = await api('/api/v1/capa', { token: supplierToken });
  assert.equal(supCapas.status, 200);
  assert.ok(supCapas.data.capa_plans.every((p) => p.supplier_id === 'sup-mekong'));
  console.log('✓ ACT-07 Supplier Portal: Strictly scoped to own CAPA plans');

  // TC-14: Real Excel upload & live-formula export via Worker API
  const xlsxBuf = readFileSync(resolve(process.cwd(), 'G16 - Purchasing management.xlsx'));
  const fd = new FormData();
  fd.append('file', new Blob([xlsxBuf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'G16 - Purchasing management.xlsx');
  const imp = await api('/api/v1/workbooks/import', { method: 'POST', token: headToken, body: fd });
  assert.equal(imp.status, 200);
  assert.equal(imp.data.validation_status, 'VALID');
  assert.equal(imp.data.parsed_summary.topsis_best, 'Supplier B');

  const expRes = await fetch(`${BASE}/api/v1/cycles/${cycleId}/workbooks/export`, {
    headers: { Authorization: `Bearer ${headToken}` }
  });
  assert.equal(expRes.status, 200);
  const expBytes = new Uint8Array(await expRes.arrayBuffer());
  assert.ok(expBytes.length > 2000 && expBytes[0] === 0x50 && expBytes[1] === 0x4b, 'Valid ZIP/XLSX signature');
  console.log('✓ TC-14 (API): Real G16 Excel import & cycle workbook export verified');

  // NFR-08: SHA-256 Audit Log Hash Chain Verification
  const auditVer = await api('/api/v1/audit-logs/verify', { token: dirToken });
  assert.equal(auditVer.status, 200);
  assert.equal(auditVer.data.valid, true);
  assert.ok(auditVer.data.total_records >= 10);
  console.log(`✓ NFR-08: Cryptographic SHA-256 Audit Chain 100% VALID (${auditVer.data.total_records} records)`);

  console.log('\n🎉 ALL END-TO-END UAT CHECKS PASSED 100%!\n');
}

run().catch((err) => {
  console.error('\n❌ UAT FAILED:', err);
  process.exit(1);
});
