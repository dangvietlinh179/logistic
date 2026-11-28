import { Hono } from 'hono';
import { z } from 'zod';
import { GENERAL_SUB_CRITERIA } from '../../shared/constants';
import { calculateAhp } from '../../shared/math/ahp';
import { runDea } from '../../shared/math/dea';
import { calculateScorecard, calculateSubCriteriaWeights } from '../../shared/math/scorecard';
import { runTopsis } from '../../shared/math/topsis';
import type { SubCriterionDefinition, WeightSourceMode } from '../../shared/types';
import { writeAuditLog } from '../lib/audit';
import { generateUuid } from '../lib/crypto';
import { requireAuth, requireRoles, type AppEnv } from '../middleware/auth';

const calcRoutes = new Hono<AppEnv>();

const ahpBodySchema = z.object({
  criteria: z
    .array(z.object({ code: z.string().min(1), name: z.string().min(1) }))
    .min(1)
    .max(10),
  expert_matrices: z
    .array(
      z.object({
        expert_id: z.string().min(1),
        expert_name: z.string().optional(),
        upper_triangle: z.record(z.string(), z.number().positive())
      })
    )
    .min(1),
  scope: z.enum(['PRODUCTION', 'SANDBOX', 'LEVEL2_SUB']).optional(),
  parent_group_code: z.string().optional()
});

// Guest / Sandbox AHP calculation (no login required for UI-06 / UI-04 sandbox!)
calcRoutes.post('/sandbox/ahp/calculate', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = ahpBodySchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'ERR_VALIDATION', message: 'Dữ liệu ma trận AHP không hợp lệ.', details: parsed.error.flatten() }, 400);
  }
  try {
    const result = calculateAhp({
      criteria: parsed.data.criteria,
      expert_matrices: parsed.data.expert_matrices
    });
    return c.json(result);
  } catch (err) {
    return c.json({ error: 'ERR_AHP_CALC', message: err instanceof Error ? err.message : String(err) }, 422);
  }
});

// Production / Cycle AHP calculation (Step 4)
calcRoutes.post(
  '/cycles/:cycleId/ahp/calculate',
  requireRoles('HEAD_PURCHASING', 'COMMITTEE_MEMBER', 'LECTURER_ADMIN', 'STUDENT_SANDBOX'),
  async (c) => {
    const cycleId = c.req.param('cycleId');
    const user = c.get('user')!;
    const cycle = await c.env.DB.prepare('SELECT id, is_sandbox FROM evaluation_cycles WHERE id = ?')
      .bind(cycleId)
      .first<{ id: string; is_sandbox: number }>();

    if (!cycle) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy kỳ đánh giá.' }, 404);
    if (user.role === 'STUDENT_SANDBOX' && !cycle.is_sandbox) {
      return c.json({ error: 'ERR_SANDBOX_ONLY', message: 'BR-13: Sinh viên chỉ được lưu AHP trong kỳ Sandbox.' }, 403);
    }

    const body = await c.req.json().catch(() => null);
    const parsed = ahpBodySchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'ERR_VALIDATION', message: 'Dữ liệu AHP không hợp lệ.', details: parsed.error.flatten() }, 400);
    }

    let result;
    try {
      result = calculateAhp({
        criteria: parsed.data.criteria,
        expert_matrices: parsed.data.expert_matrices
      });
    } catch (err) {
      return c.json({ error: 'ERR_AHP_CALC', message: err instanceof Error ? err.message : String(err) }, 422);
    }

    const sessionId = generateUuid();
    const scope = cycle.is_sandbox ? 'SANDBOX' : parsed.data.scope ?? 'PRODUCTION';

    await c.env.DB.prepare(
      `INSERT INTO ahp_sessions (
         id, cycle_id, scope, parent_group_code, n_criteria, criteria_json,
         consensus_matrix_json, normalized_matrix_json, priority_weights_json,
         wsv_json, cv_json, lambda_max, ci_value, ri_value, cr_value,
         is_consistent, is_locked, created_by
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
    )
      .bind(
        sessionId,
        cycleId,
        scope,
        parsed.data.parent_group_code ?? null,
        result.n_criteria,
        JSON.stringify(result.criteria),
        JSON.stringify(result.consensus_matrix),
        JSON.stringify(result.normalized_matrix),
        JSON.stringify(result.priority_weights),
        JSON.stringify(result.wsv),
        JSON.stringify(result.cv),
        result.lambda_max,
        result.ci,
        result.ri,
        result.cr,
        result.is_consistent ? 1 : 0,
        user.id
      )
      .run();

    for (const em of parsed.data.expert_matrices) {
      await c.env.DB.prepare(
        `INSERT INTO ahp_expert_matrices (id, ahp_session_id, expert_id, expert_name, upper_triangle_json)
         VALUES (?, ?, ?, ?, ?)`
      )
        .bind(generateUuid(), sessionId, em.expert_id, em.expert_name ?? null, JSON.stringify(em.upper_triangle))
        .run();
    }

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: 'AHP_CALCULATED',
      entityType: 'ahp_sessions',
      entityId: sessionId,
      payloadDiff: { cycle_id: cycleId, cr: result.cr, is_consistent: result.is_consistent }
    });

    return c.json({ ahp_session_id: sessionId, ...result });
  }
);

// Step 4: Lock AHP Weights — strictly blocks CR >= 0.10 (BR-04, TC-05)
calcRoutes.post(
  '/cycles/:cycleId/ahp/lock',
  requireRoles('HEAD_PURCHASING', 'COMMITTEE_MEMBER', 'LECTURER_ADMIN'),
  async (c) => {
    const cycleId = c.req.param('cycleId');
    const body = (await c.req.json().catch(() => ({}))) as { ahp_session_id?: string };
    const session = body.ahp_session_id
      ? await c.env.DB.prepare('SELECT * FROM ahp_sessions WHERE id = ? AND cycle_id = ?')
          .bind(body.ahp_session_id, cycleId)
          .first<{ id: string; cr_value: number; is_consistent: number }>()
      : await c.env.DB.prepare('SELECT * FROM ahp_sessions WHERE cycle_id = ? ORDER BY created_at DESC LIMIT 1')
          .bind(cycleId)
          .first<{ id: string; cr_value: number; is_consistent: number }>();

    if (!session) {
      return c.json({ error: 'ERR_NOT_FOUND', message: 'Chưa có phiên tính toán AHP cho kỳ đánh giá này.' }, 404);
    }
    if (!session.is_consistent || session.cr_value >= 0.1) {
      return c.json(
        {
          error: 'ERR_AHP_INCONSISTENT',
          message: `BR-04: Không thể khóa trọng số khi CR = ${(session.cr_value * 100).toFixed(2)}% >= 10%. Vui lòng điều chỉnh các cặp mâu thuẫn.`
        },
        422
      );
    }

    const user = c.get('user')!;
    const now = new Date().toISOString();
    await c.env.DB.prepare('UPDATE ahp_sessions SET is_locked = 1, locked_by = ?, locked_at = ? WHERE id = ?')
      .bind(user.id, now, session.id)
      .run();

    await c.env.DB.prepare(
      `UPDATE evaluation_cycles SET status = CASE WHEN status IN ('DRAFT','STEP1_CLASSIFIED','STEP2_COMMITTEE','STEP3_SCREENING') THEN 'STEP4_AHP_LOCKED' ELSE status END WHERE id = ?`
    )
      .bind(cycleId)
      .run();

    await c.env.DB.prepare('UPDATE weight_configurations SET ahp_session_id = ?, updated_by = ?, updated_at = ? WHERE cycle_id = ?')
      .bind(session.id, user.id, now, cycleId)
      .run();

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: 'AHP_LOCKED',
      entityType: 'ahp_sessions',
      entityId: session.id,
      payloadDiff: { cycle_id: cycleId, cr_value: session.cr_value }
    });

    return c.json({ ok: true, ahp_session_id: session.id, is_locked: true, locked_at: now });
  }
);

// Sheet 2 Switch B3 = 1 / 2 / 3 (TC-06, TC-07)
const weightsModeSchema = z.object({
  weight_source_mode: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  custom_group_weights: z.record(z.string(), z.number().min(0).max(1)).optional(),
  custom_local_weights: z.record(z.string(), z.number().min(0).max(1)).optional()
});

calcRoutes.patch(
  '/cycles/:cycleId/weights/mode',
  requireRoles('HEAD_PURCHASING', 'COMMITTEE_MEMBER', 'LECTURER_ADMIN', 'STUDENT_SANDBOX'),
  async (c) => {
    const cycleId = c.req.param('cycleId');
    const user = c.get('user')!;
    const cycle = await c.env.DB.prepare('SELECT id, template_id, is_sandbox FROM evaluation_cycles WHERE id = ?')
      .bind(cycleId)
      .first<{ id: string; template_id: string; is_sandbox: number }>();

    if (!cycle) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy kỳ đánh giá.' }, 404);
    if (user.role === 'STUDENT_SANDBOX' && !cycle.is_sandbox) {
      return c.json({ error: 'ERR_SANDBOX_ONLY', message: 'BR-13: Sinh viên chỉ được đổi trọng số trong Sandbox.' }, 403);
    }

    const body = await c.req.json().catch(() => null);
    const parsed = weightsModeSchema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: 'ERR_VALIDATION', message: 'weight_source_mode phải là 1, 2 hoặc 3.' }, 400);
    }

    const ahpSession = await c.env.DB.prepare(
      'SELECT id, priority_weights_json, is_consistent FROM ahp_sessions WHERE cycle_id = ? ORDER BY is_locked DESC, created_at DESC LIMIT 1'
    )
      .bind(cycleId)
      .first<{ id: string; priority_weights_json: string; is_consistent: number }>();

    if (parsed.data.weight_source_mode === 2 && (!ahpSession || !ahpSession.is_consistent)) {
      return c.json(
        { error: 'ERR_AHP_REQUIRED', message: 'Chế độ B3 = 2 yêu cầu đã có phiên AHP nhất quán (CR < 10%).' },
        422
      );
    }

    const ahpGroupWeights: Record<string, number> = {};
    if (ahpSession) {
      const pws = JSON.parse(ahpSession.priority_weights_json) as Array<{ code: string; weight: number }>;
      for (const pw of pws) ahpGroupWeights[pw.code] = pw.weight;
    }

    const { results: dbSubs } = await c.env.DB.prepare(
      `SELECT sc.code, sc.template_code, cg.code AS group_code, cg.name_en AS group_name_en, cg.name_vi AS group_name_vi,
              sc.name_vi, sc.name_en, sc.default_points, sc.local_weight, sc.data_source_vi, sc.data_source_en, sc.rubric_json
       FROM sub_criteria sc JOIN criteria_groups cg ON sc.group_id = cg.id
       WHERE sc.template_id = ? ORDER BY sc.display_order ASC`
    )
      .bind(cycle.template_id)
      .all<{
        code: string;
        template_code: string;
        group_code: string;
        group_name_en: string;
        group_name_vi: string;
        name_vi: string;
        name_en: string;
        default_points: number;
        local_weight: number;
        data_source_vi: string;
        data_source_en: string;
        rubric_json: string;
      }>();

    const defs: SubCriterionDefinition[] =
      dbSubs.length > 0
        ? dbSubs.map((r) => ({
            code: r.code,
            template_code: r.template_code,
            group_code: r.group_code,
            group_name: `${r.group_code} ${r.group_name_en}`,
            group_name_vi: r.group_name_vi,
            name_vi: r.name_vi,
            name_en: r.name_en,
            default_points: r.default_points,
            local_weight: r.local_weight,
            data_source_vi: r.data_source_vi,
            data_source_en: r.data_source_en,
            rubric: JSON.parse(r.rubric_json)
          }))
        : GENERAL_SUB_CRITERIA;

    let computed;
    try {
      computed = calculateSubCriteriaWeights({
        mode: parsed.data.weight_source_mode as WeightSourceMode,
        sub_criteria: defs,
        ahp_group_weights: ahpGroupWeights,
        custom_group_weights: parsed.data.custom_group_weights,
        custom_local_weights: parsed.data.custom_local_weights
      });
    } catch (err) {
      return c.json({ error: 'ERR_WEIGHTS_INVALID', message: err instanceof Error ? err.message : String(err) }, 422);
    }

    const now = new Date().toISOString();
    const existingCfg = await c.env.DB.prepare('SELECT id FROM weight_configurations WHERE cycle_id = ?')
      .bind(cycleId)
      .first<{ id: string }>();

    const cfgId = existingCfg?.id ?? generateUuid();
    if (existingCfg) {
      await c.env.DB.prepare(
        `UPDATE weight_configurations SET ahp_session_id = ?, weight_source_mode = ?, active_group_weights_json = ?, updated_by = ?, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          ahpSession?.id ?? null,
          computed.weight_source_mode,
          JSON.stringify(computed.active_group_weights),
          user.id,
          now,
          cfgId
        )
        .run();
      await c.env.DB.prepare('DELETE FROM sub_criteria_weights WHERE weight_config_id = ?').bind(cfgId).run();
    } else {
      await c.env.DB.prepare(
        `INSERT INTO weight_configurations (id, cycle_id, ahp_session_id, weight_source_mode, active_group_weights_json, updated_by, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          cfgId,
          cycleId,
          ahpSession?.id ?? null,
          computed.weight_source_mode,
          JSON.stringify(computed.active_group_weights),
          user.id,
          now
        )
        .run();
    }

    for (const row of computed.sub_criteria) {
      await c.env.DB.prepare(
        `INSERT INTO sub_criteria_weights (id, weight_config_id, sub_criterion_code, group_code, local_weight, global_weight, global_points, diff_from_proposed)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          generateUuid(),
          cfgId,
          row.code,
          row.group_code,
          row.local_weight,
          row.global_weight,
          row.global_points,
          row.difference
        )
        .run();
    }

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: 'WEIGHTS_MODE_CHANGED',
      entityType: 'weight_configurations',
      entityId: cfgId,
      payloadDiff: { cycle_id: cycleId, weight_source_mode: computed.weight_source_mode }
    });

    return c.json({ weight_config_id: cfgId, ...computed });
  }
);

// ============================================================
// STEP 6: SCORECARD 100 (BR-03 Gatekeeper Lock + TC-02, TC-08, TC-12)
// ============================================================
calcRoutes.get('/evaluations/:evalId/scorecard', requireAuth, async (c) => {
  const evalId = c.req.param('evalId');
  const evalRow = await c.env.DB.prepare(
    `SELECT se.*, s.name AS supplier_name, s.supplier_code, ec.name AS cycle_name, ec.template_id, ec.kraljic_class, ec.is_sandbox
     FROM supplier_evaluations se
     JOIN suppliers s ON se.supplier_id = s.id
     JOIN evaluation_cycles ec ON se.cycle_id = ec.id
     WHERE se.id = ?`
  )
    .bind(evalId)
    .first();

  if (!evalRow) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy hồ sơ đánh giá.' }, 404);

  const scorecard = await c.env.DB.prepare('SELECT * FROM scorecards WHERE supplier_eval_id = ?')
    .bind(evalId)
    .first<{ id: string }>();

  let items: unknown[] = [];
  let approvals: unknown[] = [];
  if (scorecard) {
    const [itRes, apRes] = await Promise.all([
      c.env.DB.prepare('SELECT * FROM scorecard_items WHERE scorecard_id = ?').bind(scorecard.id).all(),
      c.env.DB.prepare(
        `SELECT aw.*, u.full_name AS approver_name
         FROM approval_workflows aw JOIN users u ON aw.approver_id = u.id
         WHERE aw.scorecard_id = ? ORDER BY aw.level ASC`
      )
        .bind(scorecard.id)
        .all()
    ]);
    items = itRes.results;
    approvals = apRes.results;
  }

  return c.json({ evaluation: evalRow, scorecard, items, approvals });
});

const scorecardBodySchema = z.object({
  items: z
    .array(
      z.object({
        sub_criterion_code: z.string().min(2),
        raw_score: z.number().int().min(1).max(5),
        note: z.string().optional()
      })
    )
    .min(1),
  status: z.enum(['DRAFT', 'SUBMITTED']).default('SUBMITTED'),
  comment: z.string().optional()
});

calcRoutes.post(
  '/evaluations/:evalId/scorecard',
  requireRoles('COMMITTEE_MEMBER', 'HEAD_PURCHASING', 'LECTURER_ADMIN', 'STUDENT_SANDBOX'),
  async (c) => {
    const evalId = c.req.param('evalId');
    const user = c.get('user')!;

    const evalRow = await c.env.DB.prepare(
      `SELECT se.id, se.cycle_id, se.supplier_id, se.screening_status, ec.template_id, ec.is_sandbox
       FROM supplier_evaluations se JOIN evaluation_cycles ec ON se.cycle_id = ec.id
       WHERE se.id = ?`
    )
      .bind(evalId)
      .first<{
        id: string;
        cycle_id: string;
        supplier_id: string;
        screening_status: string;
        template_id: string;
        is_sandbox: number;
      }>();

    if (!evalRow) return c.json({ error: 'ERR_NOT_FOUND', message: 'Không tìm thấy hồ sơ đánh giá.' }, 404);
    if (user.role === 'STUDENT_SANDBOX' && !evalRow.is_sandbox) {
      return c.json({ error: 'ERR_SANDBOX_ONLY', message: 'BR-13: Sinh viên chỉ được chấm điểm trong Sandbox.' }, 403);
    }

    if (evalRow.screening_status !== 'PASSED') {
      return c.json(
        {
          error: 'ERR_SCREENING_FAILED_LOCKED',
          message:
            evalRow.screening_status === 'FAILED_EXCLUDED'
              ? 'BR-03: Nhà cung cấp đã KHÔNG ĐẠT Sàng lọc bắt buộc Bước 3 (FAILED_EXCLUDED) nên bị khóa hoàn toàn chức năng chấm điểm Bước 6.'
              : 'BR-03: Cần hoàn tất đạt 4/4 điều kiện Sàng lọc Bước 3 trước khi chấm điểm Bước 6.'
        },
        403
      );
    }

    const body = await c.req.json().catch(() => null);
    const parsed = scorecardBodySchema.safeParse(body);
    if (!parsed.success) {
      return c.json(
        { error: 'ERR_VALIDATION', message: 'Điểm thô các tiêu chí phải là số nguyên 1..5.', details: parsed.error.flatten() },
        400
      );
    }

    const weightCfg = await c.env.DB.prepare('SELECT id FROM weight_configurations WHERE cycle_id = ?')
      .bind(evalRow.cycle_id)
      .first<{ id: string }>();

    const { results: dbWeightRows } = weightCfg
      ? await c.env.DB.prepare(
          `SELECT scw.*, sc.template_code, sc.name_vi, sc.name_en, sc.default_points, cg.name_en AS group_name_en
           FROM sub_criteria_weights scw
           JOIN sub_criteria sc ON sc.code = scw.sub_criterion_code AND sc.template_id = ?
           JOIN criteria_groups cg ON sc.group_id = cg.id
           WHERE scw.weight_config_id = ? ORDER BY sc.display_order ASC`
        )
          .bind(evalRow.template_id, weightCfg.id)
          .all<{
            sub_criterion_code: string;
            template_code: string;
            group_code: string;
            group_name_en: string;
            name_vi: string;
            name_en: string;
            local_weight: number;
            global_weight: number;
            global_points: number;
            default_points: number;
            diff_from_proposed: number;
          }>()
      : { results: [] };

    const weightRows =
      dbWeightRows.length > 0
        ? dbWeightRows.map((r) => ({
            code: r.sub_criterion_code,
            template_code: r.template_code,
            group_code: r.group_code,
            group_name: `${r.group_code} ${r.group_name_en}`,
            name_vi: r.name_vi,
            name_en: r.name_en,
            local_weight: r.local_weight,
            global_weight: r.global_weight,
            global_points: r.global_points,
            proposed_points: r.default_points,
            difference: r.diff_from_proposed,
            group_local_sum: 1
          }))
        : calculateSubCriteriaWeights({ mode: 1 }).sub_criteria;

    let result;
    try {
      result = calculateScorecard(weightRows, parsed.data.items);
    } catch (err) {
      return c.json({ error: 'ERR_SCORECARD_CALC', message: err instanceof Error ? err.message : String(err) }, 422);
    }

    const existing = await c.env.DB.prepare('SELECT id FROM scorecards WHERE supplier_eval_id = ?')
      .bind(evalId)
      .first<{ id: string }>();
    const scorecardId = existing?.id ?? generateUuid();
    const now = new Date().toISOString();

    if (existing) {
      await c.env.DB.prepare(
        `UPDATE scorecards
         SET weight_config_id = ?, total_score = ?, grade = ?, gap_analysis_json = ?, weak_criteria_json = ?,
             status = ?, evaluator_id = ?, comment = ?, submitted_at = CASE WHEN ? = 'SUBMITTED' THEN ? ELSE submitted_at END, updated_at = ?
         WHERE id = ?`
      )
        .bind(
          weightCfg?.id ?? null,
          result.total_score,
          result.grade,
          JSON.stringify(result.gap_ranking),
          JSON.stringify(result.weak_criteria_le_3),
          parsed.data.status,
          user.id,
          parsed.data.comment ?? null,
          parsed.data.status,
          now,
          now,
          scorecardId
        )
        .run();
      await c.env.DB.prepare('DELETE FROM scorecard_items WHERE scorecard_id = ?').bind(scorecardId).run();
    } else {
      await c.env.DB.prepare(
        `INSERT INTO scorecards (id, supplier_eval_id, weight_config_id, total_score, grade, gap_analysis_json, weak_criteria_json, status, evaluator_id, comment, submitted_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          scorecardId,
          evalId,
          weightCfg?.id ?? null,
          result.total_score,
          result.grade,
          JSON.stringify(result.gap_ranking),
          JSON.stringify(result.weak_criteria_le_3),
          parsed.data.status,
          user.id,
          parsed.data.comment ?? null,
          parsed.data.status === 'SUBMITTED' ? now : null,
          now
        )
        .run();
    }

    for (const item of result.items) {
      await c.env.DB.prepare(
        `INSERT INTO scorecard_items (id, scorecard_id, sub_criterion_code, raw_score, global_points, weighted_score, is_weakness, note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          generateUuid(),
          scorecardId,
          item.sub_criterion_code,
          item.raw_score,
          item.global_points,
          item.weighted_score,
          item.is_weak ? 1 : 0,
          item.note ?? null
        )
        .run();
    }

    if (parsed.data.status === 'SUBMITTED') {
      await c.env.DB.prepare(
        `UPDATE evaluation_cycles SET status = CASE WHEN status NOT IN ('STEP7_APPROVED','STEP8_MONITORING') THEN 'STEP6_SCORED' ELSE status END WHERE id = ?`
      )
        .bind(evalRow.cycle_id)
        .run();
    }

    await writeAuditLog(c.env.DB, {
      actor: user,
      action: parsed.data.status === 'SUBMITTED' ? 'SCORECARD_SUBMITTED' : 'SCORECARD_SAVED_DRAFT',
      entityType: 'scorecards',
      entityId: scorecardId,
      payloadDiff: { eval_id: evalId, total_score: result.total_score, grade: result.grade, capa_required: result.capa_required }
    });

    return c.json({ scorecard_id: scorecardId, status: parsed.data.status, ...result });
  }
);

// ============================================================
// TOPSIS RUN (Production & Guest/Sandbox — FR-CALC-07..09, TC-09..10)
// ============================================================
const topsisSchema = z.object({
  cycle_id: z.string().optional(),
  is_sandbox: z.boolean().default(true),
  run_name: z.string().optional(),
  criteria: z
    .array(
      z.object({
        name: z.string().min(1),
        weight: z.number().min(0).max(1),
        type: z.enum(['Benefit', 'Cost']),
        unit: z.string().optional()
      })
    )
    .min(1),
  alternatives: z
    .array(
      z.object({
        id: z.string().optional(),
        label: z.string().min(1),
        values: z.array(z.number().min(0)).min(1)
      })
    )
    .min(2),
  previous_ranking: z.array(z.object({ label: z.string(), rank: z.number(), ci: z.number() })).optional(),
  previous_ideal_positive: z.array(z.number()).optional(),
  previous_ideal_negative: z.array(z.number()).optional()
});

calcRoutes.post('/topsis/run', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = topsisSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'ERR_VALIDATION', message: 'Dữ liệu đầu vào TOPSIS không hợp lệ.', details: parsed.error.flatten() }, 400);
  }

  let result;
  try {
    result = runTopsis(parsed.data);
  } catch (err) {
    return c.json({ error: 'ERR_TOPSIS_CALC', message: err instanceof Error ? err.message : String(err) }, 422);
  }

  const user = c.get('user');
  let runId: string | null = null;
  if (user && parsed.data.cycle_id && !parsed.data.is_sandbox) {
    runId = generateUuid();
    await c.env.DB.prepare(
      `INSERT INTO topsis_runs (id, cycle_id, is_sandbox, run_name, criteria_config_json, ideal_positive_json, ideal_negative_json, rank_reversal_warning, created_by)
       VALUES (?, ?, 0, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        runId,
        parsed.data.cycle_id,
        result.run_name,
        JSON.stringify(result.criteria),
        JSON.stringify(result.ideal_positive),
        JSON.stringify(result.ideal_negative),
        result.rank_reversal.banner_level !== 'NONE' ? 1 : 0,
        user.id
      )
      .run();

    for (const r of result.results) {
      await c.env.DB.prepare(
        `INSERT INTO topsis_results (id, topsis_run_id, supplier_label, raw_values_json, d_plus, d_minus, closeness_ci, rank_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(generateUuid(), runId, r.label, JSON.stringify(r.raw_values), r.d_plus, r.d_minus, r.ci, r.rank)
        .run();
    }
  }

  return c.json({ topsis_run_id: runId, ...result });
});

// ============================================================
// DEA RUN (Production & Guest/Sandbox — FR-CALC-10..11, TC-11)
// ============================================================
const deaSchema = z.object({
  cycle_id: z.string().optional(),
  is_sandbox: z.boolean().default(true),
  model_type: z.enum(['CCR', 'BCC']).default('CCR'),
  orientation: z.enum(['INPUT', 'OUTPUT']).default('INPUT'),
  inputs: z.array(z.object({ name: z.string().min(1), unit: z.string().optional() })).min(1),
  outputs: z.array(z.object({ name: z.string().min(1), unit: z.string().optional() })).min(1),
  dmus: z
    .array(
      z.object({
        id: z.string().optional(),
        label: z.string().min(1),
        inputs: z.array(z.number().positive()).min(1),
        outputs: z.array(z.number().positive()).min(1)
      })
    )
    .min(2),
  compute_scale_efficiency: z.boolean().optional()
});

calcRoutes.post('/dea/run', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = deaSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      { error: 'ERR_VALIDATION', message: 'Dữ liệu đầu vào DEA không hợp lệ (mọi Input/Output phải dương chặt > 0).', details: parsed.error.flatten() },
      400
    );
  }

  let result;
  try {
    result = runDea(parsed.data);
  } catch (err) {
    return c.json({ error: 'ERR_DEA_CALC', message: err instanceof Error ? err.message : String(err) }, 422);
  }

  const user = c.get('user');
  let runId: string | null = null;
  if (user && parsed.data.cycle_id && !parsed.data.is_sandbox) {
    runId = generateUuid();
    await c.env.DB.prepare(
      `INSERT INTO dea_runs (id, cycle_id, is_sandbox, model_type, orientation, input_vars_json, output_vars_json, dmu_count, sample_size_warning, created_by)
       VALUES (?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        runId,
        parsed.data.cycle_id,
        result.model_type,
        result.orientation,
        JSON.stringify(result.inputs),
        JSON.stringify(result.outputs),
        result.dmu_count,
        result.sample_size_warning ? 1 : 0,
        user.id
      )
      .run();

    for (const r of result.results) {
      await c.env.DB.prepare(
        `INSERT INTO dea_results (id, dea_run_id, dmu_label, efficiency_theta, efficiency_status, is_efficient, peers_lambda_json, slacks_json, targets_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          generateUuid(),
          runId,
          r.label,
          r.theta,
          r.efficiency_status,
          r.is_efficient ? 1 : 0,
          JSON.stringify(r.peers),
          JSON.stringify(r.slacks),
          JSON.stringify(r.targets)
        )
        .run();
    }
  }

  return c.json({ dea_run_id: runId, ...result });
});

export default calcRoutes;
